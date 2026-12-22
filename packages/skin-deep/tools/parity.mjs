#!/usr/bin/env node
// tools/parity.mjs — WP1 acceptance 1 (SPEC §6 WP1): Node checks of the pure contract core.
//   node tools/parity.mjs        rng golden values, §2 transcription + §2.9 DERIVED, FIELDS coverage and §4 ranges,
//                                layer / zone / wound invariants on 10,000 seeded points, layout (§2.10), packing,
//                                generated GLSL (string checks), engine evaluate over all 17 scenarios.
//   node tools/parity.mjs --gl   additionally compiles the GLSL twins in headless Chromium (WebGL2, Playwright) and
//                                compares 256 points of sd_surfaceHeight / sd_layers / sd_layerAt / sd_sampleZones /
//                                sd_follicleBumps / sd_woundCavity / sd_woundFill / sd_tissueToWorld with the JS twins
//                                (<= 1e-4 mm), plus pcg3d golden values on the GPU.
// Exit code 1 on any failure.

import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = (p) => new URL(`../src/${p}`, import.meta.url).href

const { A, val, DERIVED } = await import(src('data/anatomy.js'))
const contract = await import(src('core/contract.js'))
const { pcg3d, mulberry32, hash01, valueNoise2, SALT } = await import(src('core/rng.js'))
const { defaultFields, LEAVES, ERRATA_LEAVES } = await import(src('core/fields.js'))
const relief = await import(src('core/relief.js'))
const layers = await import(src('core/layers.js'))
const zones = await import(src('core/zones.js'))
const wound = await import(src('core/wound.js'))
const tissue = await import(src('core/tissue.js'))
const { buildLayout, getLayout } = await import(src('core/layout.js'))
const S = await import(src('core/state.js'))
const pack = await import(src('core/pack.js'))
const tm = await import(src('core/timeline-math.js'))
const engineMod = await import(src('core/engine.js'))
const { createHeadlessContext } = await import(src('core/headless.js'))
const { layoutInventory, compareInventory, createInventory } = await import(src('core/inventory.js'))
const { createAnchors } = await import(src('core/anchors.js'))
const { createCapsuleRegistry } = await import(src('core/capsules.js'))
const { createBus } = await import(src('core/bus.js'))
const { Group } = await import('three')
const { SCENARIOS, registerAll } = await import(src('scenarios/index.js'))
const GL = {
  ...(await import(src('core/glsl/uniforms.glsl.js'))),
  ...(await import(src('core/glsl/hash.glsl.js'))),
  ...(await import(src('core/glsl/zones.glsl.js'))),
  ...(await import(src('core/glsl/layers.glsl.js'))),
  ...(await import(src('core/glsl/wound.glsl.js'))),
  ...(await import(src('core/glsl/tissue.glsl.js'))),
  ...(await import(src('core/glsl/dither.glsl.js'))),
}

const { LAYER, WOUND_FILL, FIELDS, EXPECTED_INVENTORY, SCENARIO_IDS } = contract

// ---------------------------------------------------------------------------------------------
let failures = 0
let checks = 0
const section = (name) => console.log(`\n== ${name}`)
function ok(cond, msg, detail = '') {
  checks++
  if (!cond) {
    failures++
    console.log(`  FAIL ${msg}${detail ? ': ' + detail : ''}`)
  }
  return cond
}
const pass = (msg) => console.log(`  ok   ${msg}`)
const near = (a, b, tol) => Math.abs(a - b) <= tol
const rel = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b))
const SEEDED = mulberry32(0x5eed1234)
const rnd = (lo, hi) => lo + (hi - lo) * SEEDED()
const t0 = performance.now()

// ---------------------------------------------------------------------------------------------
section('rng golden values (pcg3d, mulberry32)')
{
  const golden = [
    [[0, 0, 0], [2611992518, 2833812075, 1058359340]],
    [[1, 2, 3], [4204755366, 1223881804, 1500469937]],
    [[20261221, 0, 0], [276647297, 3725764817, 2731611548]],
    [[0xffffffff, 0x80000000, 7], [2845072970, 4054249933, 1255343331]],
    [[-1, -5, 257], [27041122, 2724406128, 3912528269]],
    [[123456, 654321, 0x101], [118953649, 1696396292, 1511471366]],
  ]
  for (const [i, o] of golden) ok(JSON.stringify(pcg3d(...i)) === JSON.stringify(o), `pcg3d(${i})`, `${pcg3d(...i)} vs ${o}`)
  const g = mulberry32(1)
  const mv = [g(), g(), g()]
  ok(JSON.stringify(mv) === JSON.stringify([0.6270739405881613, 0.002735721180215478, 0.5274470399599522]), 'mulberry32(1) first three', mv.join(', '))
  const g2 = mulberry32(contract.GLOBAL_SEED)
  ok(g2() === 0.6260740668512881 && g2() === 0.6969475040677935, 'mulberry32(GLOBAL_SEED) first two')
  let vmin = 1
  let vmax = -1
  for (let i = 0; i < 20000; i++) {
    const v = valueNoise2(rnd(-50, 50), rnd(-50, 50), SALT.WARP_X)
    vmin = Math.min(vmin, v)
    vmax = Math.max(vmax, v)
  }
  ok(vmin >= -1 && vmax < 1, 'valueNoise2 in [-1, 1)', `${vmin} .. ${vmax}`)
  pass('golden values (Python reference implementation cross-checked when written)')
}

// ---------------------------------------------------------------------------------------------
section('§2 transcription (anatomy.js vs SPEC.md tables) and §2.9 DERIVED')
{
  const spec = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8').split('\n')
  const start = spec.findIndex((l) => l.startsWith('### 2.1 '))
  const end = spec.findIndex((l) => l.startsWith('### 2.9 '))
  let header = null
  let n = 0
  for (let i = start; i < end; i++) {
    const l = spec[i]
    if (!l.startsWith('|')) {
      if (!l.trim()) header = null
      continue
    }
    const cells = l.split('|').slice(1, -1).map((c) => c.trim())
    if (cells[0] === 'key') {
      header = cells
      continue
    }
    if (!header || cells[0].startsWith('---')) continue
    const key = cells[0]
    const v = Function(`return (${cells[header.indexOf('v')]})`)()
    n++
    ok(key in A, `anatomy has ${key}`)
    if (key in A) ok(JSON.stringify(A[key].v) === JSON.stringify(v), `anatomy ${key}.v verbatim`, `${JSON.stringify(A[key].v)} vs ${JSON.stringify(v)}`)
    if (!(key in A)) continue
    // every other column verbatim too (unit, conf, site, src ids, range, note prefix)
    const col = (h) => cells[header.indexOf(h)] ?? ''
    const a = A[key]
    ok(a.unit === col('unit') && a.conf === col('conf') && a.site === col('site'), `anatomy ${key} unit/conf/site verbatim`, `${a.unit}|${a.conf}|${a.site}`)
    const ids = col('src').split(/,\s*/).filter((x) => /^[a-z][A-Za-z0-9]*$/.test(x))
    ok(JSON.stringify(a.src) === JSON.stringify(ids), `anatomy ${key}.src ids verbatim`, `${JSON.stringify(a.src)} vs '${col('src')}'`)
    const rm = /^(-?[\d.]+)-(-?[\d.]+)$/.exec(col('range'))
    ok(rm ? JSON.stringify(a.range) === JSON.stringify([+rm[1], +rm[2]]) : a.range === col('range'), `anatomy ${key}.range verbatim`, `${JSON.stringify(a.range)} vs '${col('range')}'`)
    if (header.includes('note')) ok(a.note.startsWith(col('note')), `anatomy ${key}.note verbatim`)
  }
  ok(n === Object.keys(A).length, `anatomy row count equals SPEC rows`, `${Object.keys(A).length} vs ${n}`)
  const expect = {
    skinTotalMm: 1.275, papillaTipDepthUm: 55, reteTipDepthUm: 95, corneocytePitchUm: 1.125, viableSumUm: 57,
    bulbDepthMm: 1.319, bulgeDepthMm: 0.258, follicleSpacingMeanMm: 1.83, eccrineSpacingMeanMm: 0.96,
    melanocyteToBasal: 8.3, breslowToFatMm: 1.257,
  }
  for (const [k, e] of Object.entries(expect)) ok(rel(DERIVED[k], e, 0.01), `DERIVED.${k} ~ ${e} (1 %)`, String(DERIVED[k]))
  const bd = { scBot: 0.018, dejMid: 0.075, papBot: 0.225, dermBot: 1.275, satBot: 3.575, sfBot: 3.975, datBot: 4.775, dfBot: 5.475, bottom: 10 }
  for (const [k, e] of Object.entries(bd)) ok(near(DERIVED.boundaryDepthMm[k], e, 1e-9), `§2.1 boundary ${k} = ${e}`)
  ok(near(DERIVED.papillaHexSpacingUm, val('papillaSpacingUm'), 1), 'papilla spacing is the hex equivalent of 70 /mm^2')
  let thrown = false
  try {
    val('noSuchKey')
  } catch {
    thrown = true
  }
  ok(thrown, 'val() throws on unknown keys')
  pass(`${n} rows transcribed; DERIVED within 1 %`)
}

// ---------------------------------------------------------------------------------------------
section('FIELDS coverage, consumers, defaults, §4 value ranges')
{
  const leaves = []
  const walk = (o, p) => {
    for (const [k, v] of Object.entries(o)) {
      const path = p ? `${p}.${k}` : k
      if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, path)
      else leaves.push([path, v])
    }
  }
  walk(defaultFields(), '')
  const byPath = contract.FIELDS_BY_PATH
  // defaults compared with the SPEC §5.4 literal itself (not with another hand transcription); errata leaves aside
  {
    const spec = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8').split('\n')
    const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    const i = spec.findIndex((l) => l.startsWith('/** TissueFields (defaults) */'))
    let txt = strip(spec.slice(i + 1, i + 40).join('\n'))
    txt = txt.slice(0, txt.indexOf('\n}') + 2)
    const literal = Function(`return (${txt})`)()
    const mine = defaultFields()
    for (const path of Object.keys(ERRATA_LEAVES)) {
      const keys = path.split('.')
      let o = mine
      for (const k of keys.slice(0, -1)) o = o[k]
      ok(keys.at(-1) in o, `errata leaf ${path} (${ERRATA_LEAVES[path]}) present in defaultFields`)
      delete o[keys.at(-1)]
    }
    ok(S.stableStringify(literal) === S.stableStringify(mine), 'defaultFields() equals the SPEC §5.4 TissueFields literal (+ errata leaves)')
    const j = spec.findIndex((l) => l.startsWith('/** TissueState v1 */'))
    let t2 = strip(spec.slice(j + 1, j + 30).join('\n'))
    t2 = t2.slice(0, t2.indexOf('\n}') + 2)
    const lit2 = Function(`return (${t2})`)()
    const b = S.baselineState()
    ok(S.stableStringify({ ...lit2, zones: [] }) === S.stableStringify({ ...b, zones: [] }), 'baselineState() equals the SPEC §5.4 TissueState literal')
    ok(b.zones.length === 1 && b.zones[0].id === 'Z0' && b.zones[0].mask.kind === 'all', 'baseline zones = [Z0 all]')
    // PACK v0..v19 against the §5.4 "Field texels (per zone)" paragraph
    const k0 = spec.findIndex((l) => l.startsWith('- Field texels (per zone):'))
    const para = spec.slice(k0, k0 + 16).join(' ').replace(/\s+/g, ' ')
    const alias = {
      'filmUm (current)': '@filmUm', 'pigment.amount': 'surface.pigment.amount', pigmentKindIndex: 'surface.pigment.kind',
      tumourKindIndex: 'tumour.kind', infiltrateSum: '@infiltrateSum', 'wound.planeIndex': 'wound.plane',
      scaleKindIndex: 'surface.scaleKind', crustKindIndex: 'surface.crustKind', filmKindIndex: 'surface.film.kind',
      'film.spf': 'surface.film.spf', 'surface.extraElevUm (profiled)': 'surface.extraElevUm',
    }
    let slotsOk = 0
    for (let v = 0; v < 20; v++) {
      const m = new RegExp(`\\bv${v} \`([^\`]+)\``).exec(para)
      if (!ok(!!m, `§5.4 slot v${v} found in the SPEC text`)) continue
      const names = m[1].split(',').map((t) => t.trim()).map((t) => alias[t] ?? t)
      const packed = pack.PACK.filter(([, t]) => t === v).sort((a, c) => a[2] - c[2]).map(([pth]) => pth)
      if (ok(JSON.stringify(names) === JSON.stringify(packed), `PACK slot v${v} equals §5.4`, `${names} vs ${packed}`)) slotsOk++
    }
    pass(`SPEC literals: TissueFields, TissueState, ${slotsOk}/20 PACK slots`)
  }
  for (const [path, v] of leaves) {
    const f = byPath[path]
    if (!ok(!!f, `FIELDS row for ${path}`)) continue
    ok(JSON.stringify(f.default) === JSON.stringify(v), `FIELDS default ${path}`, `${JSON.stringify(f.default)} vs ${JSON.stringify(v)}`)
    ok(f.consumers.length > 0, `FIELDS ${path} has a consumer`)
    if (f.kind === 'num' && v !== null) ok(v >= f.min && v <= f.max, `default ${path} inside its range`)
  }
  for (const f of FIELDS) ok(f.derived || leaves.some(([p]) => p === f.path), `FIELDS row ${f.path} is a TissueFields leaf`)
  // §4 keyframe values (transcribed; extremes per field) must lie inside [min, max]
  const SPEC4 = [
    ['sc.thicknessUm', [12, 14, 21, 50, 60]], ['sc.swelling', [0.9, 1.2, 1.25, 1.8]], ['sc.edgeCurl', [0.05, 0.8]],
    ['sc.lipidIntegrity', [0.5, 0.95]], ['sc.nmf', [0.6, 0.7]], ['sc.pH', [4.9, 6.5]], ['sc.tewl', [0.16, 18, 11]],
    ['sc.desmoRetention', [-0.3, 0.9]], ['sc.waterOuter', [0.08, 0.18]], ['sc.flakes', [0.15, 0.6]],
    ['sc.parakeratosis', [0.2, 1]], ['sc.compaction', [0.8, 1]],
    ['epi.spongiosis', [0.05, 0.9]], ['epi.lymphoExo', [100, 300]], ['epi.cpd', [0.02, 1]], ['epi.pp64', [0.17, 0.33]],
    ['epi.ipd', [0.5]], ['epi.sunburnPerMm', [1, 20]], ['epi.langerhans', [0.4, 0.8]], ['epi.dendricity', [1.3]],
    ['epi.melanin', [0.75, 1.35]], ['epi.transfer', [1.5]], ['epi.viableUm', [50, 180]], ['epi.mitosis', [1.5, 10]],
    ['epi.granularLayers', [0, 1.5, 4]], ['epi.atypia', [0.33, 1]], ['epi.bm', [0.3]], ['epi.neutroSC', [6, 20]],
    ['epi.kogoj', [0.3]], ['epi.transitDays', [4, 25]], ['epi.prolifLayers', [2, 3]], ['epi.microvesiclesPerMm2', [15]],
    ['epi.microvesicleUm', [100]],
    ['dej.halfAmpUm', [40, 125]], ['dej.regularity', [0.6, 1]], ['dej.flatten', [0.1, 1]],
    ['dermis.edema', [0.15, 0.4]], ['dermis.elastosis', [0.05, 0.8]], ['dermis.collagen', [0.7, 0.97]],
    ['dermis.fibroCollapse', [0.1, 0.5]], ['dermis.fibroActivity', [0.2, 1.8]], ['dermis.grenzUm', [60, 80]],
    ['dermis.scar', [1]], ['dermis.elastic', [0.3]], ['dermis.verticalStreaks', [1]],
    ['dermis.infiltrate.lymph', [0.2, 0.6]], ['dermis.infiltrate.neut', [0.2, 1]], ['dermis.infiltrate.eos', [0.2]],
    ['dermis.infiltrate.macro', [0.8, 1]], ['dermis.infiltrate.melanophage', [0.3]],
    ['vessels.lumen', [1.2, 3.3]], ['vessels.plexusDilation', [1.2, 1.5]], ['vessels.leak', [0.2, 0.5]],
    ['vessels.loopHeight', [1.3, 5]], ['vessels.tortuosity', [1]], ['vessels.telangiectasia', [0.4]], ['vessels.auspitz', [1]],
    ['surface.erythema', [0.03, 0.8]], ['surface.extraElevUm', [30, 100, 150, 250, 300, 400, 1500]], ['surface.scale', [0.05, 0.9]],
    ['surface.crustUm', [80, 100]], ['surface.fissures', [0.15]], ['surface.pallor', [1]], ['surface.gloss', [0.6]],
    ['surface.reliefDepth', [2]], ['surface.vesiclesPerCm2', [40]], ['surface.vesicleMm', [1.5]],
    ['surface.film.wetUm', [7.5, 10, 20, 30]], ['surface.film.dryUm', [3, 8, 10]], ['surface.film.spf', [2, 6, 10, 30]],
    ['surface.film.pooling', [0.5, 0.8]], ['surface.film.wet', [0, 1]], ['surface.pigment.amount', [0.1, 0.6]],
    ['surface.pigment.mottling', [0.15, 0.8]],
    ['hair.apm', [0, 1]], ['hair.apmAmbient', [1]], ['hair.present', [0]],
    ['follicle.pustule', [0.2, 1]], ['follicle.halo', [0.6]],
    ['microbes.spores', [0.2]], ['microbes.hyphae', [0.2, 1, 1.5]], ['microbes.sAureus', [0.5, 1]],
    ['tumour.depthMm', [0.4, 0.6, 1.5, 2.5, 4.5]], ['tumour.radiusMm', [1, 4]], ['tumour.nests', [0.6, 1]], ['tumour.pearls', [1]],
    ['tumour.exoUm', [150, 200, 1500]], ['tumour.ulcer', [0.3, 1]], ['tumour.maturation', [0.5, 1]], ['tumour.pagetoid', [0.6]],
    ['tumour.mitoses', [1]],
    ['wound.gape', [0.02 / 3, 1]], ['wound.bleed', [0.2, 1]], ['wound.clot', [0.5, 1]], ['wound.retract', [0.2, 0.3]],
    ['wound.crust', [1]], ['wound.crustUm', [50, 60, 150]], ['wound.reepi', [0.3, 1]], ['wound.angiogenesis', [0.6, 1]],
    ['wound.collagen', [0.3, 0.8]], ['wound.typeIII', [0.12, 0.35]], ['wound.tensile', [0.05, 0.78]],
    ['wound.maturity', [0.3, 1]], ['wound.granulation', [0.3, 1]], ['wound.contraction', [0.3, 0.6]], ['wound.myofib', [0, 0.7]],
    ['wound.infection', [1]], ['wound.depthLossUm', [40]],
  ]
  for (const [path, vals] of SPEC4) {
    const f = byPath[path]
    if (!ok(!!f, `§4 field ${path} exists`)) continue
    for (const v of vals) ok(v >= f.min && v <= f.max, `§4 ${path} = ${v} inside [${f.min}, ${f.max}]`)
  }
  pass(`${leaves.length} leaves covered; ${SPEC4.length} §4 fields range-checked`)
}

// ---------------------------------------------------------------------------------------------
// States used by the invariant checks: baseline, every scenario at t in {0, .25, .5, .75, 1} and at each keyframe,
// and synthetic stress states (psoriasis plaque, dermatitis, wounds, goosebumps, films, hypodermis 2 and 8).

function stressStates() {
  const out = []
  const st = (settings = {}) => S.baselineState(settings)
  {
    const s = st()
    const z = S.addZone(s, { id: 'Z1', mask: { kind: 'half', axis: 'x', sign: -1, offset: 1 }, feather: 0.3, profile: 'plateau' })
    Object.assign(z.fields.epi, { viableUm: 150, granularLayers: 0 })
    Object.assign(z.fields.dej, { halfAmpUm: 125, regularity: 1 })
    z.fields.sc.thicknessUm = 60
    z.fields.surface.extraElevUm = 300
    out.push(['psoriasis plaque', S.finalizeState(s)])
  }
  {
    const s = st({ hypodermisMm: 8 })
    const z = S.addZone(s, { id: 'Z1', mask: { kind: 'band', a: [-5.5, -3.5], b: [5.5, 3.0], w: 3 }, feather: 0.6, profile: 'dome' })
    Object.assign(z.fields.epi, { viableUm: 180, spongiosis: 0.9 })
    Object.assign(z.fields.dermis, { edema: 1 })
    z.fields.sc.thicknessUm = 50
    z.fields.surface.extraElevUm = 400
    z.fields.dej.flatten = 1
    out.push(['dermatitis band, h = 8', S.finalizeState(s)])
  }
  {
    const s = st({ hypodermisMm: 2 })
    const z1 = S.addZone(s, { id: 'Z1', mask: { kind: 'follicles', ids: ['F01', 'F02', 'F08', 'F11'], r: 1.5 }, feather: 0.2, profile: 'dome' })
    z1.fields.hair.apm = 1
    z1.fields.surface.extraElevUm = 250
    const z2 = S.addZone(s, { id: 'Z2', mask: { kind: 'blob', c: [0.8, -1.2], r: 2.5, irregularity: 0.15, seed: 7 }, feather: 0.4, profile: 'dome' })
    Object.assign(z2.fields.surface.film, { kind: 'sunscreen', wetUm: 20, dryUm: 8, wet: 0.5, pooling: 0.8 })
    z2.fields.dermis.papillaryUm = 60
    z2.fields.dej.halfAmpUm = 200
    const z3 = S.addZone(s, { id: 'Z3', mask: { kind: 'ring', c: [-18, -8], r: 19, w: 3 }, feather: 0.8, profile: 'dome' })
    z3.fields.surface.extraElevUm = 30
    z3.fields.sc.thicknessUm = 30
    s.zones[0].fields.hair.apm = 0.5
    out.push(['goosebumps + film + blob + ring, h = 2', S.finalizeState(s)])
  }
  {
    const s = st({ hypodermisMm: 6 })
    const z = S.addZone(s, { id: 'Z1', mask: { kind: 'band', a: [-6, 1], b: [6, -1], w: 2 }, feather: 0.5, profile: 'dome' })
    Object.assign(z.fields.surface, { extraElevUm: 1500, elevDermal: 1 }) // hypertrophic scar ridge (§4.3.3)
    z.fields.dermis.edema = 0.4
    const z2 = S.addZone(s, { id: 'Z2', mask: { kind: 'disc', c: [2, 2], r: 2 }, feather: 0.4, profile: 'dome' })
    Object.assign(z2.fields.surface, { extraElevUm: 300, elevDermal: 0.3 })
    s.zones[0].fields.hair.apm = 1
    out.push(['dermal elevation (scar ridge, partial wheal) + goosebumps, h = 6', S.finalizeState(s)])
  }
  {
    const s = st()
    const z = S.addZone(s, { id: 'Z1', mask: { kind: 'blob', c: [0.8, -1.2], r: 3.5, irregularity: 0.15, seed: 3 }, feather: 0.4, profile: 'dome' })
    Object.assign(z.fields.surface, { extraElevUm: 400, elevBlister: 1 }) // cryo blister (§4.2.5 +1 d, LR-1)
    Object.assign(z.fields.epi, { viableUm: 110, atypia: 0.8 })
    const z2 = S.addZone(s, { id: 'Z2', mask: { kind: 'disc', c: [-3, 3], r: 1.2 }, feather: 0.3, profile: 'dome' })
    Object.assign(z2.fields.surface, { extraElevUm: 300, elevDermal: 0.5, elevBlister: 0.8 }) // over-full shares: clamped
    out.push(['subepidermal blister (LR-1)', S.finalizeState(s)])
  }
  for (const [kind, profile, depthMm, widthMm, gapeMm, a, b] of [
    ['abrasion-line', 'flat', 0.035, 0.6, 0, [-5.5, 2], [5.5, 2]],
    ['incision', 'V', 0.35, 0.04, 0.15, [-5.5, 0.53], [5.5, 0.53]],
    ['laceration', 'U', 4.0, 0.1, 3.0, [-5.5, -1.5], [5.5, -1.5]],
    ['abrasion-patch', 'flat', 0.1, 4, 0, [-5.5, -1], [5.5, -1]],
  ]) {
    const s = st()
    s.wound = { kind, a, b, depthMm, widthMm, gapeMm, profile }
    const heal = { gape: 1, clot: 0.6, granulation: 0.3, reepi: 0.4, crust: 1, crustUm: 50, retract: 0.2 }
    Object.assign(s.zones[0].fields.wound, heal)
    const z = S.addZone(s, { id: 'Z1', mask: { kind: 'woundBand', extraMm: 1 }, feather: 0.3 })
    Object.assign(z.fields.wound, heal)
    Object.assign(z.fields.surface, { erythema: 0.5, extraElevUm: 100 })
    Object.assign(z.fields.wound, { gape: 0.5, plane: 'dry', depthLossUm: 40, islandMm: 0.3, reepi: 0.5, contraction: 0.3, regen: 0.4 })
    out.push([`wound ${kind}`, S.finalizeState(s)])
  }
  return out
}

function scenarioStates() {
  const out = []
  const env = engineMod.makeEnv()
  for (const def of SCENARIOS) {
    const vars = engineMod.resolveVariants(def, {})
    const clock = engineMod.clockOf(def, vars)
    const ts = new Set([0, 0.25, 0.5, 0.75, 1])
    for (const kf of engineMod.keyframesOf(def, vars)) ts.add(clock.toT(kf.sec))
    for (const t of ts) out.push([`${def.id} t=${t.toFixed(3)}`, engineMod.evaluateScenario(def, vars, t, { env })])
  }
  return out
}

const BASE = S.finalizeState(S.baselineState())
const STRESS = stressStates()
const SCEN = scenarioStates()

// ---------------------------------------------------------------------------------------------
section('layer stack invariants (10,000 seeded points per distinct state)')
{
  const ORDER = ['zTop', 'scBot', 'dej', 'papBot', 'dermBot', 'satBot', 'sfBot', 'datBot', 'dfBot', 'zBottom']
  const seen = new Set()
  const states = [['baseline', BASE], ...STRESS, ...SCEN]
  let distinct = 0
  let points = 0
  for (const [name, state] of states) {
    const key = S.hashState({ zones: state.zones, wound: state.wound, settings: state.settings })
    if (seen.has(key)) continue
    seen.add(key)
    distinct++
    const g = mulberry32(0xc0ffee)
    let bad = 0
    let first = ''
    for (let i = 0; i < 10000; i++) {
      const x = -5 + 10 * g()
      const y = -5 + 10 * g()
      const f = zones.sampleTissue(state, x, y)
      const s = layers.layerStackF(x, y, f, state)
      points++
      let desc = true
      for (let k = 0; k < ORDER.length - 1; k++) if (!(s[ORDER[k]] > s[ORDER[k + 1]])) desc = false
      const A = (f.dej.halfAmpUm * (1 - f.dej.flatten)) / 1000
      const dejIn = s.dej >= s.dejMid - A - 1e-12 && s.dej <= s.dejMid + A + 1e-12
      const strata = s.scBot >= s.sgBot && s.sgBot >= s.sbTop && s.sbTop >= s.dej && s.filmTop >= s.zTop && s.dej >= s.dermTop && s.dermTop > s.papBot
      // Surface changes must preserve the local deep interfaces at fixed xy.
      const deep = layers.deepBoundaries(state.settings.hypodermisMm, x, y)
      const fixed = near(s.dermBot, -deep[0], 1e-12) && near(s.satBot, -deep[1], 1e-12) && near(s.sfBot, -deep[2], 1e-12) && near(s.datBot, -deep[3], 1e-12) && near(s.dfBot, -deep[4], 1e-12)
      if (!(desc && dejIn && strata && fixed)) {
        bad++
        if (!first) first = `(${x.toFixed(3)}, ${y.toFixed(3)}) desc=${desc} dej=${dejIn} strata=${strata} deepFixed=${fixed}`
      }
    }
    ok(bad === 0, `interfaces strictly descend, DEJ within dejMid +/- A, strata ordered, deep interfaces fixed: ${name}`, `${bad} bad, e.g. ${first}`)
  }
  pass(`${distinct} distinct states, ${points} points`)

  // papilla tips (QC A1): the offset is exactly +A at every lattice centre (the smooth-min distance is exactly 0 there);
  // measured from the surface, tips sit 55 um deep on average (75 - 20), deeper or shallower by the local difference
  // between the furrow and its broad DEJ trough
  let worst = 0
  let tipSum = 0
  for (let i = 0; i < 400; i++) {
    const c = relief.nearestPapilla(rnd(-4.5, 4.5), rnd(-4.5, 4.5))
    const s = layers.layerStack(c.x, c.y, BASE)
    worst = Math.max(worst, Math.abs((s.dej - s.dejMid) * 1000 - val('dejHalfAmplitudeUm')))
    tipSum += (s.zTop - s.dej) * 1000
  }
  ok(worst <= 1e-6, 'papilla tips: DEJ offset +20 um (+A) at every lattice centre', `worst deviation ${worst.toExponential(2)} um`)
  ok(Math.abs(tipSum / 400 - DERIVED.papillaTipDepthUm) <= 3, 'papilla tips 55 +/- 3 um below the surface on average (400 tips)', (tipSum / 400).toFixed(2))
  // rete tips 95 um, plateau surface, epidermis mean
  let sum = 0
  let sumH = 0
  let sumD = 0
  let flat = 0, dermMean = 0
  const g = mulberry32(7)
  for (let i = 0; i < 10000; i++) {
    const x = -5 + 10 * g()
    const y = -5 + 10 * g()
    const s = layers.layerStack(x, y, BASE)
    sum += (s.zTop - s.dejMid) * 1000
    sumH += relief.surfaceHeight(x, y)
    sumD += relief.dejRelief(x, y)
    flat = Math.max(flat, Math.abs(s.papBot + DERIVED.papillaryReticularMm))
    dermMean -= s.dermBot / 10000
  }
  ok(Math.abs(sum / 10000 - 75) <= 0.5, 'epidermis 75 +/- 0.5 um from the DEJ midline on area average (baseline)', (sum / 10000).toFixed(3))
  ok(Math.abs(sumD / 10000) < 0.002, 'mean DEJ trough relief ~ 0 (analytic mean subtracted)', `${((sumD / 10000) * 1000).toFixed(3)} um`)
  ok(flat < 1e-12, 'papillary/reticular border is flat at baseline', flat.toExponential(2))
  ok(near(dermMean, DERIVED.skinTotalMm, 0.005), 'area mean of the undulating dermis-fat interface within 5 µm', dermMean.toFixed(5))
  // TRUE SCALE of the undulating DEJ (§2.1 viable 57 / epidermis 75 are MEANS over the DEJ; §2.0 tips 55, rete 95):
  // the area-mean DEJ must sit on the midline (SPEC-ERRATA RV-1; the literal 0.55 transition gave 80.6 um).
  {
    const g2 = mulberry32(8)
    let sEpi = 0
    let sViable = 0
    let reteOff = 0
    let viableMin = Infinity
    let epiMax = 0
    let kink = 0
    const N = 20000
    for (let i = 0; i < N; i++) {
      const x = -4.8 + 9.6 * g2()
      const y = -4.8 + 9.6 * g2()
      const s = layers.layerStack(x, y, BASE)
      sEpi += (s.zTop - s.dej) * 1000
      sViable += (s.scBot - s.dej) * 1000
      reteOff = Math.max(reteOff, (s.dejMid - s.dej) * 1000)
      viableMin = Math.min(viableMin, (s.scBot - s.dej) * 1000)
      epiMax = Math.max(epiMax, (s.zTop - s.dej) * 1000)
      // no V cusps in the DEJ (sawtooth myth, cell-histology #8): second difference over 1 um steps
      if (i < 4000) {
        const a = g2() * Math.PI
        const h = 0.001
        const dx = Math.cos(a) * h
        const dy = Math.sin(a) * h
        const m = layers.layerStack(x - dx, y - dy, BASE).dej
        const p = layers.layerStack(x + dx, y + dy, BASE).dej
        kink = Math.max(kink, Math.abs(p - 2 * s.dej + m) * 1000)
      }
    }
    ok(Math.abs(sEpi / N - val('epidermisTotalUm')) <= 0.5, 'mean epidermis over the undulating DEJ = 75 +/- 0.5 um (true scale)', (sEpi / N).toFixed(2))
    ok(Math.abs(sViable / N - val('viableEpidermisUm')) <= 0.5, 'mean viable epidermis = 57 +/- 0.5 um', (sViable / N).toFixed(2))
    ok(Math.abs(reteOff - val('dejHalfAmplitudeUm')) <= 1, 'rete tips reach dejMid - A (20 +/- 1 um below the midline; 95 um from the plateau surface)', reteOff.toFixed(2))
    ok(viableMin >= 18, 'viable epidermis >= 18 um everywhere at baseline (DEJ trough under the furrows, QC A1)', viableMin.toFixed(2))
    ok(epiMax <= 140, 'epidermis <= 140 um everywhere at baseline (trough flanks beside furrow nodes)', epiMax.toFixed(2))
    ok(kink <= 0.5, 'DEJ has no V cusps at baseline: |second difference| over 1 um steps <= 0.5 um (a furrow V gives ~5)', kink.toFixed(4))
    for (const reg of [0, 0.3, 0.6, 1]) {
      const f = defaultFields()
      f.dej.regularity = reg
      let m = 0
      for (let i = 0; i < N; i++) m += relief.dejOffsetUm(-4.8 + 9.6 * g2(), -4.8 + 9.6 * g2(), f)
      ok(Math.abs(m / N) <= 0.5, `DEJ offset has zero area-mean at regularity ${reg} (|mean| <= 0.5 um)`, (m / N).toFixed(3))
    }
  }
  // Elevation layers (SPEC-ERRATA RV-2): a dermal elevation and the goosebump papule lift the dermis; the epidermis and
  // SC keep their true thickness on top. extraElevUm with elevDermal 0 stays stratum corneum (§5.3.3 literal).
  {
    const mk = (dermal) => {
      const st = S.baselineState()
      const z = S.addZone(st, { id: 'Z1', mask: { kind: 'disc', c: [0, 0], r: 1.5 }, feather: 0.4, profile: 'dome' })
      Object.assign(z.fields.surface, { extraElevUm: 400, elevDermal: dermal })
      return S.finalizeState(st)
    }
    const sc = layers.layerStack(0, 0, mk(0))
    const de = layers.layerStack(0, 0, mk(1))
    const b0 = layers.layerStack(0, 0, BASE)
    ok(near(sc.zTop, de.zTop, 1e-12) && near(de.zTop - b0.zTop, 0.4, 1e-9), 'zTop identical whatever the elevation layer (+400 um)')
    ok(near((de.zTop - de.scBot) * 1000, 18, 1e-9) && near(de.scBot - de.dejMid, b0.scBot - b0.dejMid, 1e-9), 'dermal elevation keeps SC 18 um and the viable epidermis')
    ok(near((de.dejMid - de.dermBot) - (b0.dejMid - b0.dermBot), 0.4, 1e-9) && near(de.dermBot, b0.dermBot, 1e-12), 'dermal elevation thickens the dermis; dermBot stays fixed')
    ok(near((sc.zTop - sc.scBot) * 1000, 418, 1e-9), 'elevDermal 0 keeps the §5.3.3 literal (elevation in the SC)')
    ok(layers.layerAt(0, 0, de.zTop - 0.1, mk(1)).layer !== LAYER.SC && layers.layerAt(0, 0, sc.zTop - 0.1, mk(0)).layer === LAYER.SC, 'a point 0.1 mm under a dermal wheal is not stratum corneum')
    // continuity of every interface across the feather (no step where elevDermal blends)
    const half = S.baselineState()
    const zh = S.addZone(half, { id: 'Z1', mask: { kind: 'half', axis: 'x', sign: 1, offset: 0 }, feather: 0.3 })
    Object.assign(zh.fields.surface, { extraElevUm: 300, elevDermal: 1 })
    S.finalizeState(half)
    let jump = 0
    for (let x = -0.3; x <= 0.3; x += 0.0005) {
      const p = layers.layerStack(x, 0.37, half)
      const q = layers.layerStack(x + 0.0005, 0.37, half)
      for (const k of ['zTop', 'scBot', 'dejMid', 'papBot']) jump = Math.max(jump, Math.abs(q[k] - p[k]))
    }
    ok(jump < 0.005, 'interfaces continuous across a blended elevDermal feather (< 5 um per 0.5 um step)', `${(jump * 1000).toFixed(3)} um`)
    // goosebump papule (hair.apm 1): 150 um at the orifice, carried by the dermis
    const gb = S.baselineState()
    gb.zones[0].fields.hair.apm = 1
    S.finalizeState(gb)
    const F1 = getLayout().follicles[1].orifice
    const pg = layers.layerStack(F1[0], F1[1], gb)
    const p0 = layers.layerStack(F1[0], F1[1], BASE)
    ok(near((pg.zTop - p0.zTop) * 1000, val('goosebumpPapuleMm')[1] * 1000, 1e-6), 'goosebump papule 0.15 mm high at the orifice')
    ok(near(pg.zTop - pg.scBot, p0.zTop - p0.scBot, 1e-12) && near(pg.scBot - pg.dejMid, p0.scBot - p0.dejMid, 1e-12), 'goosebump papule does not thicken SC or epidermis')
    // LR-1 subepidermal blister: the cleft carries the elevation; dermis, SC and viable epidermis keep their thickness
    const mkB = () => {
      const st = S.baselineState()
      const z = S.addZone(st, { id: 'Z1', mask: { kind: 'disc', c: [0, 0], r: 2.5 }, feather: 0.4, profile: 'dome' })
      Object.assign(z.fields.surface, { extraElevUm: 400, elevBlister: 1 })
      return S.finalizeState(st)
    }
    const bl = mkB()
    const sb = layers.layerStack(0, 0, bl)
    ok(near(sb.zTop - b0.zTop, 0.4, 1e-9), 'blister raises the surface by extraElevUm (400 um)')
    ok(near((sb.dej - sb.dermTop) * 1000, 400, 1e-6) && near(sb.dermTop - sb.papBot, b0.dej - b0.papBot, 1e-12), 'blister cleft 400 um at the centre; the dermis (papillae included) stays put')
    ok(near((sb.zTop - sb.scBot) * 1000, 18, 1e-9) && near(sb.scBot - sb.dejMid, b0.scBot - b0.dejMid, 1e-9), 'blister roof keeps SC 18 um and the viable epidermis')
    ok(layers.layerAt(0, 0, 0.5 * (sb.dej + sb.dermTop), bl).layer === LAYER.BLISTER, 'a point in the cleft is BLISTER')
    ok(layers.layerAt(0, 0, sb.dermTop - 0.01, bl).layer === LAYER.PAPILLARY && layers.layerAt(0, 0, sb.dej + 0.005, bl).layer === LAYER.SB, 'papillary dermis below the cleft, basal layer above it')
    const sbE = layers.layerStack(2.9, 0, bl)
    ok(near(sbE.dej, sbE.dermTop, 1e-12), 'no cleft outside the blister (dermTop == dej)')
    let gap = Infinity
    for (let i = 0; i < 2000; i++) {
      const s0 = layers.layerStack(rnd(-5, 5), rnd(-5, 5), BASE)
      gap = Math.min(gap, s0.dej === s0.dermTop ? Infinity : 0)
    }
    ok(gap === Infinity, 'baseline has no blister cleft anywhere')
  }
  ok(Math.abs(sumH / 10000) < 0.002, 'mean surface relief ~ 0 (analytic mean subtracted)', `${((sumH / 10000) * 1000).toFixed(3)} um`)
  ok(relief.SECONDARY_MASK_MEAN > 0.55 && relief.SECONDARY_MASK_MEAN < 0.65, 'secondary furrow mask covers ~60 %', relief.SECONDARY_MASK_MEAN.toFixed(3))
  // layerAt consistency with layerFromStack and named classes at known depths (baseline)
  const pts = [[0.05, LAYER.SC], [0.15, LAYER.PAPILLARY], [0.7, LAYER.RETICULAR], [2.4, LAYER.SAT], [3.78, LAYER.SF], [4.4, LAYER.DAT], [5.1, LAYER.DF], [7.5, LAYER.MUSCLE]]
  for (const [d, L] of pts) {
    const x = 0.21
    const y = -5
    const s = layers.layerStack(x, y, BASE)
    const z = d === 0.05 ? s.zTop - 0.009 : d > 1.275 ? -d : s.zTop - d
    ok(layers.layerAt(x, y, z, BASE).layer === L, `layerAt at depth ${d} mm is ${contract.LAYER_NAMES[L]}`)
  }
}

// ---------------------------------------------------------------------------------------------
section('hypodermis slider 2..8: muscle >= 0, remapDepth monotonic')
{
  for (let h = 2; h <= 8 + 1e-9; h += 0.25) {
    const b = layers.deepBoundaries(h)
    ok(b[5] - b[4] >= 0.025 - 1e-9, `muscle thickness >= 0 at h = ${h}`, `${(b[5] - b[4]).toFixed(4)} mm`)
    let prev = Infinity
    let mono = true
    for (let d = 0; d <= 10; d += 0.005) {
      const z = layers.remapDepth(-d, h)
      if (!(z < prev) && d > 0) mono = false
      prev = z
    }
    ok(mono, `remapDepth strictly monotonic at h = ${h}`)
    const base = layers.deepBoundaries(3.5)
    for (let k = 0; k < 6; k++) ok(near(layers.remapDepth(-base[k], h), -b[k], 1e-9), `remapDepth maps boundary ${k} at h = ${h}`)
  }
  ok(layers.remapDepth(-2.6, 3.5) === -2.6, 'remapDepth identity at h = 3.5')
  const s8 = S.finalizeState(S.baselineState({ hypodermisMm: 8 }))
  let minMuscle = Infinity
  for (let i = 0; i < 2000; i++) minMuscle = Math.min(minMuscle, layers.layerStack(rnd(-5, 5), rnd(-5, 5), s8).dfBot + 10)
  ok(minMuscle >= 0.025 - 1e-9, 'layerStack muscle >= 0.025 mm at h = 8 at every sampled point', minMuscle.toFixed(4))
  pass('slider rule SAT/DAT split checked')
}

// ---------------------------------------------------------------------------------------------
section('zone blending continuity (no jump > 1 % across 1 um; enum slots exempt)')
{
  const [, state] = STRESS[2]
  const numLeaves = LEAVES.filter((l) => l.kind === 'num' && !l.nullable)
  const span = new Map()
  for (const l of numLeaves) {
    const vals = state.zones.map((z) => l.get(z.fields)).filter((v) => typeof v === 'number')
    span.set(l.path, Math.max(...vals) - Math.min(...vals))
  }
  const g = mulberry32(99)
  let worst = 0
  let worstPath = ''
  for (let i = 0; i < 10000; i++) {
    const x = -5 + 10 * g()
    const y = -5 + 10 * g()
    const a = 2 * Math.PI * g()
    const f0 = zones.sampleTissue(state, x, y)
    const f1 = zones.sampleTissue(state, x + 0.001 * Math.cos(a), y + 0.001 * Math.sin(a))
    for (const l of numLeaves) {
      const sp = span.get(l.path)
      if (!(sp > 0)) continue
      const r = Math.abs(l.get(f1) - l.get(f0)) / sp
      if (r > worst) {
        worst = r
        worstPath = l.path
      }
    }
  }
  ok(worst <= 0.0101, 'max relative jump across 1 um <= 1 %', `${(worst * 100).toFixed(3)} % (${worstPath})`)
  // weights: Z0 always 1, feather 0 is a hard edge, authored order kept
  const s = S.baselineState()
  S.addZone(s, { id: 'Z2', mask: { kind: 'disc', c: [0, 0], r: 1 }, feather: 0 })
  S.addZone(s, { id: 'Z1', mask: { kind: 'disc', c: [0, 0], r: 2 }, feather: 0.2 })
  s.zones[1].fields.sc.thicknessUm = 30
  s.zones[2].fields.sc.thicknessUm = 40
  S.finalizeState(s)
  ok(s.zones.map((z) => z.id).join() === 'Z0,Z2,Z1', 'finalizeState keeps authored zone order')
  ok(zones.sampleTissue(s, 0, 0).sc.thicknessUm === 40, 'later zone wins where both weigh 1 (authored order)')
  pass(`worst ${(worst * 100).toFixed(3)} % on ${worstPath}`)
}

// ---------------------------------------------------------------------------------------------
section('sampleZonesPacked == sampleTissue (1e-6, relative) and PACK coverage')
{
  const out = new Float32Array(pack.ZONEF_FLOATS)
  let worst = 0
  let worstPath = ''
  let n = 0
  for (const [name, state] of [['baseline', BASE], ...STRESS]) {
    const packed = S.packState(state)
    const g = mulberry32(31)
    for (let i = 0; i < 2000; i++) {
      const x = -5.2 + 10.4 * g()
      const y = -5.2 + 10.4 * g()
      zones.sampleZonesPacked(packed, x, y, out)
      const ref = new Float64Array(pack.ZONEF_FLOATS)
      pack.packFields(zones.sampleTissue(state, x, y), ref)
      for (const [path, texel, ch, kind] of pack.PACK) {
        const k = pack.texelSlot(texel) * 4 + ch
        const a = out[k]
        const b = Math.fround(ref[k])
        const err = Math.abs(a - b) / Math.max(1, Math.abs(b))
        if (kind === 'enum') ok(a === b, `${name}: enum slot ${path} switched identically`)
        else if (err > worst) {
          worst = err
          worstPath = `${name} ${path}`
        }
      }
      n++
    }
  }
  ok(worst <= 1e-6, 'sampleZonesPacked agrees with sampleTissue', `${worst.toExponential(2)} at ${worstPath}`)
  // PACK sanity
  const texels = new Set(pack.PACK.map(([, t, c]) => `${t}.${c}`))
  ok(texels.size === pack.PACK.length, 'PACK has no duplicate (texel, channel)')
  ok(pack.PACK.length === pack.ZONEF_SLOTS * 4 - pack.ZONEF_SPARE, `PACK fills all ${pack.ZONEF_SLOTS} ZoneF slots except ${pack.ZONEF_SPARE} spare channels`)
  ok(pack.STATE_TEX_W === 28 && pack.slotTexel(20) === 23 && pack.slotTexel(24) === 27 && pack.texelSlot(27) === 24 && pack.texelSlot(22) === -1 && pack.texelSlot(28) === -1, 'ZoneF slots v20..v24 at texels 23..27 (errata WP1a-1, RV-2, RV-9, LR-1/LR-2)')
  for (const path of ['@elevBlisterUm', 'wound.regen']) ok(pack.PACK.some(([q]) => q === path), `LR leaf ${path} is packed (v24)`)
  // RV-9: leaves the SPEC says GPU consumers read per fragment / per cell must be packed
  for (const path of ['sc.swelling', 'sc.edgeCurl', 'surface.film.wet', 'sc.layers', 'surface.reliefDepth', 'vessels.leak', 'dermis.collagenIII', 'dermis.fibroCollapse', 'surface.pigment.mottling', 'epi.melanin', 'surface.film.kind'])
    ok(pack.PACK.some(([q]) => q === path), `GPU-read leaf ${path} is packed (§5.6 / §5.7 / §6.9)`)
  for (const [path, , , kind] of pack.PACK) if (!path.startsWith('@')) ok(!!contract.FIELDS_BY_PATH[path], `PACK path ${path} is a FIELDS leaf`, kind)
  const packed = S.packState(STRESS[2][1])
  const apm = tissue.follicleApm(STRESS[2][1])
  ok(apm.some((a) => a === 1) && apm.some((a) => a === 0.5), 'per-follicle papule amplitudes follow hair.apm at each orifice')
  ok(packed[(5 * pack.STATE_TEX_W + 14) * 4 + 1] === Math.fround(apm[1]), 'row 5 texel 14 holds follicle amplitudes')
  pass(`${n} points; worst relative error ${worst.toExponential(2)}`)
}

// ---------------------------------------------------------------------------------------------
section('wound SDF and fill')
{
  for (const [name, state] of STRESS.filter(([n]) => n.startsWith('wound'))) {
    const w = state.wound
    const dx = w.b[0] - w.a[0]
    const dy = w.b[1] - w.a[1]
    const L = Math.hypot(dx, dy)
    const nx = -dy / L
    const ny = dx / L
    const g = mulberry32(5)
    let worst = 0
    let inside = 0
    let agree = true
    for (let i = 0; i < 3000; i++) {
      const t = 0.1 + 0.8 * g()
      const u = (g() * 2 - 1) * (0.5 * (w.widthMm + w.gapeMm) + 0.3)
      const px = w.a[0] + dx * t
      const py = w.a[1] + dy * t
      const x1 = px + nx * u
      const y1 = py + ny * u
      const x2 = px - nx * u
      const y2 = py - ny * u
      if (Math.abs(x1) > 5 || Math.abs(y1) > 5 || Math.abs(x2) > 5 || Math.abs(y2) > 5) continue
      const d = g() * w.depthMm * 1.2 - 0.1 * w.depthMm
      const z1 = layers.layerStack(x1, y1, state).zTop - d
      const z2 = layers.layerStack(x2, y2, state).zTop - d
      const c1 = wound.woundCavity(x1, y1, z1, state)
      const c2 = wound.woundCavity(x2, y2, z2, state)
      worst = Math.max(worst, Math.abs(c1 - c2))
      const fill = wound.woundFillAt(x1, y1, z1, state)
      if (c1 < 0) inside++
      if (fill === WOUND_FILL.CAVITY && !(c1 <= 1e-12)) agree = false
    }
    const cut = w.kind === 'laceration' || w.kind === 'incision'
    ok(cut ? worst > 1e-4 : worst <= 1e-9, `${name}: ${cut ? 'independent cut walls' : 'symmetric abrasion'}`, worst.toExponential(2))
    ok(inside > 0, `${name}: cavity has interior points`)
    ok(agree, `${name}: CAVITY fill only inside the SDF`)
  }
  // depth semantics: scratch (35 um) stays in the epidermis; incision floor in reticular dermis below the plexus
  {
    const s = S.baselineState()
    s.wound = { kind: 'abrasion-line', a: [-5.5, 2], b: [5.5, 2], depthMm: 0.035, widthMm: 0.6, gapeMm: 0, profile: 'flat' }
    S.finalizeState(s)
    const x = 0.3
    const y = 2
    const st = layers.layerStack(x, y, s)
    const below = layers.layerAt(x, y, st.zTop - 0.036, s).layer
    ok(below === LAYER.SS || below === LAYER.SB || below === LAYER.SG, 'scratch floor (35 um) lies in the viable epidermis', contract.LAYER_NAMES[below])
  }
  {
    const s = STRESS.find(([n]) => n === 'wound incision')[1]
    const st = layers.layerStack(0, 0.53, s)
    const L = layers.layerAt(0, 0.53, st.zTop - 0.351, s).layer
    ok(L === LAYER.RETICULAR && 0.35 > val('superficialPlexusDepthMm'), 'incision floor (0.35 mm) in reticular dermis below the superficial plexus')
  }
  {
    const c = wound.woundColumn(0.2, -1.5, STRESS.find(([n]) => n === 'wound laceration')[1])
    ok(c.inFootprint && c.floorZ < c.granTopZ && c.granTopZ <= c.clotTopZ + 1e-12 && c.clotTopZ <= c.zTop, 'laceration column fills granulation < clot < surface')
  }
  // INT-open (a): an apposed (sutured, 0.02 mm) deep laceration re-epithelialises at the SURFACE (under the crust
  // when there is one), never on its 4 mm cleft floor; an open one keeps the sheet on its bed
  {
    const edge = wound.epithelialThickness(true, 0.025, 0.05, 0.5)
    const behind = wound.epithelialThickness(true, 0.04, 0.05, 0.5)
    ok(edge > 0 && edge < behind && behind < wound.EPITHELIUM_SHEET_MM, 'apposed epithelial front tapers')
    ok(wound.epithelialThickness(true, 0, 0.05, 1) === wound.EPITHELIUM_SHEET_MM, 'closed epithelial bridge is full thickness')
    ok(wound.epithelialThickness(false, 0.5, 1, 0.5) === wound.EPITHELIUM_SHEET_MM, 'open wound retains the bed sheet')
    const mk = (gape, crust) => {
      const s = S.baselineState()
      s.wound = { kind: 'laceration', a: [-5.5, -1.5], b: [5.5, -1.5], depthMm: 4, widthMm: 0, gapeMm: 3, profile: 'U' }
      Object.assign(s.zones[0].fields.wound, { gape, clot: 1, retract: 0.5, reepi: 1, granulation: 0, crust: crust ? 1 : 0, crustUm: crust ? 60 : 0 })
      return S.finalizeState(s)
    }
    for (const crust of [false, true]) {
      const s = mk(0.02 / 3, crust)
      const c = wound.woundColumn(0.3, -1.5, s)
      const epiZ = []
      for (let d = 0; d <= 4.05; d += 0.0025) if (wound.woundFillAt(0.3, -1.5, c.zTop - d, s) === WOUND_FILL.EPITHELIUM) epiZ.push(d)
      const top = crust ? 0.06 : 0
      ok(c.bridged && epiZ.length > 0 && Math.min(...epiZ) >= top - 1e-9 && Math.max(...epiZ) <= top + wound.EPITHELIUM_SHEET_MM + 1e-9,
        `sutured laceration (${crust ? 'crust' : 'no crust'}): the epithelial sheet bridges the cleft at the surface (${top * 1000}-${(top + 0.03) * 1000} um), not on the 4 mm floor`,
        epiZ.length ? `${Math.min(...epiZ).toFixed(4)}-${Math.max(...epiZ).toFixed(4)} mm` : 'none')
    }
    const cs = wound.woundColumn(0.3, -1.5, mk(0.02 / 3, false))
    ok(near(cs.clotTopZ, cs.zTop, 1e-12), 'sutured laceration: the fibrin seam fills the apposed cleft to the surface (no retraction void under the bridge)')
    const o = mk(1, false)
    const co = wound.woundColumn(1.4, -1.5, o)
    ok(!co.bridged && near(co.epiTopZ, co.bedZ + wound.EPITHELIUM_SHEET_MM, 1e-12) && co.zTop - co.bedZ > 1, 'open laceration: the sheet stays on the bed (re-epithelialises over the granulating bed)')
  }
  // LR-2 wound.regen: the floor rises (depth x (1 - regen)); regen 1 leaves no cavity and no fill classes
  {
    const mk = (regen) => {
      const s = S.baselineState()
      s.wound = { kind: 'abrasion-patch', a: [-5.5, -1], b: [5.5, -1], depthMm: 0.1, widthMm: 4, gapeMm: 0, profile: 'flat' }
      Object.assign(s.zones[0].fields.wound, { reepi: 1, regen })
      return S.finalizeState(s)
    }
    const c0 = wound.woundColumn(0.3, -1, mk(0))
    const c5 = wound.woundColumn(0.3, -1, mk(0.5))
    ok(near(c0.zTop - c0.floorZ, 0.1, 1e-9) && near(c5.zTop - c5.floorZ, 0.05, 1e-9), 'regen 0.5 halves the graze cavity depth (0.10 -> 0.05 mm)')
    const s1 = mk(1)
    const st1 = layers.layerStack(0.3, -1, s1)
    let any = false
    for (let d = 0; d <= 0.12; d += 0.002) {
      if (wound.woundFillAt(0.3, -1, st1.zTop - d, s1) !== WOUND_FILL.NONE) any = true
      if (wound.woundCavity(0.3, -1, st1.zTop - d, s1) < 0) any = true
    }
    ok(!any, 'regen 1: no open cavity, no fill classes (normal layer stack)')
    ok(layers.layerAt(0.3, -1, st1.zTop - 0.009, s1).layer === LAYER.SC, 'regen 1: the healed graze shows stratum corneum at the surface')
  }
  pass('symmetry, interior and fill ordering')
}

// ---------------------------------------------------------------------------------------------
section('tissue coordinates round trip')
{
  const state = STRESS[0][1]
  let worst = 0
  const g = mulberry32(17)
  for (let i = 0; i < 2000; i++) {
    const x = -5 + 10 * g()
    const y = -5 + 10 * g()
    const layer = 2 + Math.floor(g() * 11)
    const s = 0.02 + 0.96 * g()
    const p = tissue.tissueToWorld([x, y, s], layer, null, state)
    const back = tissue.worldToTissue(p[0], p[1], p[2], state)
    if (back.layer === layer) worst = Math.max(worst, Math.abs(back.s - s))
    else if (!(layer === LAYER.SG && state.zones.length)) worst = Math.max(worst, 1)
  }
  ok(worst < 1e-9, 'worldToTissue(tissueToWorld(p)) == p', String(worst))
}

// ---------------------------------------------------------------------------------------------
section('layout (§2.10, §5.3.5)')
{
  const t1 = performance.now()
  const L1 = buildLayout()
  const ms = performance.now() - t1
  ok(ms < 200, 'buildLayout < 200 ms', `${ms.toFixed(1)} ms`)
  ok(S.stableStringify(L1) === S.stableStringify(buildLayout()), 'buildLayout is deterministic')
  const inv = layoutInventory(L1)
  const mism = compareInventory(inv, EXPECTED_INVENTORY)
  ok(mism.length === 0, 'layout counts equal §2.10', JSON.stringify(mism))
  ok(compareInventory(layoutInventory(L1, { showRare: true }), EXPECTED_INVENTORY, { showRare: true }).length === 0, 'rare toggle: 1 Pacinian')
  const F = L1.follicles
  ok(F.map((f) => f.id).join() === Array.from({ length: 30 }, (_, i) => `F${String(i).padStart(2, '0')}`).join(), 'follicle ids F00..F29')
  const roles = val('folliclePhaseCounts')
  for (const [r, n] of Object.entries(roles)) ok(F.filter((f) => f.role === r).length === n, `phase ${r} x ${n}`)
  ok(F.slice(0, 5).every((f) => f.role === 'anagenT') && F[5].role === 'catagenT' && F.slice(20, 23).every((f) => f.role === 'anagenV'), 'roles by id (F00-F04 anagen T, F05 catagen, F20-F22 anagen V)')
  let minD = Infinity
  for (let i = 0; i < 30; i++)
    for (let j = i + 1; j < 30; j++) {
      if (i === 28 && j === 29) continue
      minD = Math.min(minD, Math.hypot(F[i].orifice[0] - F[j].orifice[0], F[i].orifice[1] - F[j].orifice[1]))
    }
  ok(minD >= val('follicleMinSpacingMm') - 1e-9, 'follicle orifices >= 0.9 mm apart (except the pair)', minD.toFixed(3))
  const pairD = Math.hypot(F[28].orifice[0] - F[29].orifice[0], F[28].orifice[1] - F[29].orifice[1])
  ok(Math.abs(pairD - val('folliclePairSpacingMm')) <= 0.05, 'F28-F29 loose pair ~0.3 mm apart', pairD.toFixed(3))
  const nodes = relief.furrowNodes()
  const nearestNode = (x, y) => nodes.reduce((b, n) => (Math.hypot(n.x - x, n.y - y) < Math.hypot(b.x - x, b.y - y) ? n : b))
  ok(F.every((f) => nodes.some((n) => Math.hypot(n.x - f.orifice[0], n.y - f.orifice[1]) < 1e-9)), 'every orifice sits on a furrow node')
  const n01 = nearestNode(0.5, 0.5)
  ok(n01.x === F[1].orifice[0] && n01.y === F[1].orifice[1], 'F01 at the node nearest (0.5, 0.5)')
  const n00 = nearestNode(1.0, -4.6)
  ok(n00.x === F[0].orifice[0] && n00.y === F[0].orifice[1], 'F00 at the node nearest (1.0, -4.6)')
  ok(F[0].base[1] < -5 - val('follicleOuterUm') / 2000, 'F00 follicle sectioned by the -y face', F[0].base[1].toFixed(3))
  const lay = DERIVED.hairLay
  for (const f of F) {
    ok(f.layDir[0] * f.axisDir[0] + f.layDir[1] * f.axisDir[1] < 0, `${f.id} descends against the lay (sebaceous/APM on the +lay side)`)
    const ang = (Math.acos(Math.min(1, f.layDir[0] * lay[0] + f.layDir[1] * lay[1])) * 180) / Math.PI
    ok(ang <= 10 + 1e-9, `${f.id} lay within 10 deg of HAIR_LAY`, ang.toFixed(2))
    ok(near(f.tiltDeg, 35, 1e-9) && near(Math.asin(-f.axisDir[2]) * (180 / Math.PI), 35, 1e-9), `${f.id} tilt 35 deg`)
    ok(f.sebaceousSide === 1, `${f.id} sebaceous side +1`)
    if (f.terminal) ok(f.shaftLengthMm >= 7 && f.shaftLengthMm <= 14 && f.shaftUm === 45, `${f.id} terminal shaft 45 um, 7-14 mm`)
    else ok(f.shaftLengthMm >= 0.5 && f.shaftLengthMm <= 2 && f.shaftUm === 20, `${f.id} vellus shaft 20 um, 0.5-2 mm`)
  }
  const meanOf = (a) => a.reduce((p, q) => p + q, 0) / a.length
  ok(near(meanOf(F.filter((f) => f.terminal).map((f) => f.shaftLengthMm)), val('terminalLengthMm'), 0.05), 'terminal shafts average 10 mm in the block (§2.0 "10 mm mean")', meanOf(F.filter((f) => f.terminal).map((f) => f.shaftLengthMm)).toFixed(3))
  ok(near(meanOf(F.filter((f) => !f.terminal).map((f) => f.shaftLengthMm)), val('vellusLengthMm'), 0.05), 'vellus shafts average 1.5 mm in the block')
  const ph = val('folliclePhaseCounts')
  ok(F.filter((f) => f.terminal).length === ph.anagenT + ph.catagenT + ph.telogenT && F.filter((f) => f.terminal).length === val('visibleTerminalHairs'), '20 terminal hairs = anagen + catagen + telogen terminal')
  for (const [role, key] of [['catagenT', 'catagenBaseDepthMm'], ['telogenT', 'telogenBaseDepthMm'], ['anagenV', 'vellusBulbDepthMm'], ['telogenV', 'vellusTelogenBaseDepthMm']])
    ok(F.filter((f) => f.role === role).every((f) => near(f.baseDepthMm, DERIVED[key], 1e-9)), `${role} base depth ${DERIVED[key].toFixed(3)} mm (§2.10)`)
  ok(near(DERIVED.catagenBaseDepthMm, 0.8, 0.01) && near(DERIVED.telogenBaseDepthMm, 0.4, 0.005) && near(DERIVED.vellusBulbDepthMm, 0.46, 0.005) && near(DERIVED.vellusTelogenBaseDepthMm, 0.26, 0.01), '§2.10 phase depths 0.80 / 0.40 / 0.46 / 0.26 mm')
  ok(F.filter((f) => !f.terminal).every((f) => f.baseDepthMm < DERIVED.skinTotalMm), 'vellus follicles never reach the fat')
  {
    const shared = getLayout()
    let frozen = 0
    try {
      shared.follicles[0].orifice[0] = 99
    } catch {
      frozen++
    }
    try {
      shared.eccrine.sort(() => 0)
    } catch {
      frozen++
    }
    ok(frozen === 2 && shared.follicles[0].orifice[0] !== 99 && Object.isFrozen(createHeadlessContext().layout), 'shared layout is deep-frozen (builders and scenarios cannot re-place)')
  }
  const bulbs = F.filter((f) => f.role === 'anagenT').map((f) => f.baseDepthMm)
  ok(bulbs.every((d) => near(d, 1.319, 0.002)), 'anagen terminal bulbs 1.32 mm below the orifice')
  ok(F.filter((f) => f.role === 'anagenV').every((f) => f.baseDepthMm <= 0.5), 'vellus bulbs <= 0.5 mm (never in fat)')
  const E = L1.eccrine
  ok(E.length === 108, '108 eccrine glands')
  let minE = Infinity
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) minE = Math.min(minE, Math.hypot(E[i].pore[0] - E[j].pore[0], E[i].pore[1] - E[j].pore[1]))
  ok(minE >= val('eccrineMinSpacingMm') - 1e-9, 'pores >= 0.3 mm apart', minE.toFixed(3))
  let minClear = Infinity
  for (const e of E) for (const f of F) minClear = Math.min(minClear, Math.hypot(e.pore[0] - f.orifice[0], e.pore[1] - f.orifice[1]))
  ok(minClear >= val('eccrinePoreFollicleClearanceMm') - 1e-9, 'pores >= 0.25 mm from any orifice', minClear.toFixed(3))
  ok(E.every((e) => relief.surfaceHeight(e.pore[0], e.pore[1]) > -0.01), 'pores on plateaus (relief > -10 um)')
  ok(E.every((e) => Math.hypot(e.coilCentre[0] - e.pore[0], e.coilCentre[1] - e.pore[1]) <= 0.15 + 1e-9), 'duct lateral drift <= 0.15 mm')
  ok(E.every((e) => Math.abs(-e.coilCentre[2] - 1.3) <= 0.12 + 1e-9), 'coil centres 1.30 +/- 0.12 mm deep')
  ok(E[0].id === 'E000' && E[0].coilCentre[1] === -4.95, 'E000 coil centre at y = -4.95 (sectioned by the -y face)')
  const VP = L1.vesselPairs
  let minV = Infinity
  for (let i = 0; i < VP.length; i++) for (let j = i + 1; j < VP.length; j++) minV = Math.min(minV, Math.hypot(VP[i].x - VP[j].x, VP[i].y - VP[j].y))
  ok(VP.length === 50 && minV >= 1 - 1e-9, '50 vertical pairs, >= 1.0 mm apart', minV.toFixed(3))
  ok(VP.filter((v) => v.near).length === 30, '60 % of pairs within 0.3 mm of a follicle or coil')
  ok(L1.plexusSup.edges.length > 0 && L1.plexusDeep.edges.length > 0 && L1.lymphNet.edges.length > 0, 'plexus / lymph networks have edges')
  const inBlock = (net) => net.edges.every((e) => [net.nodes[e.a], net.nodes[e.b]].every((p) => Math.abs(p[0]) <= 5 + 1e-9 && Math.abs(p[1]) <= 5 + 1e-9))
  ok(inBlock(L1.plexusSup) && inBlock(L1.plexusDeep) && inBlock(L1.lymphNet), 'network edges clipped to the block')
  ok(L1.plexusSup.edges.every((e) => [20, 25].includes(e.odUm)) && L1.plexusDeep.edges.every((e) => [60, 80].includes(e.odUm)), 'plexus vessel diameters per §2.5')
  const meanCell = (net) => Math.sqrt(100 / net.nodes.length)
  ok(L1.plexusSup.nodes.length > 400, 'superficial plexus mesh ~0.35 mm', meanCell(L1.plexusSup).toFixed(3))
  ok(L1.ruffini.c.join() === '-2,2,-0.8' && L1.pacinian.c.join() === '2.5,-1.5,-4.6', 'Ruffini and Pacinian positions per §2.10')
  const td = L1.touchDome
  ok(near(Math.hypot(td.c[0] - F[1].orifice[0], td.c[1] - F[1].orifice[1]), 0.25, 1e-9) && (td.c[0] - F[1].orifice[0]) * F[1].layDir[0] + (td.c[1] - F[1].orifice[1]) * F[1].layDir[1] > 0, 'touch dome 0.25 mm downstream of F01')
  // vein and cutaneous nerve never intersect
  let minVN = Infinity
  for (const a of L1.vein.path) for (const b of L1.cutNerve.path) minVN = Math.min(minVN, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))
  ok(minVN > L1.vein.odMm / 2 + L1.cutNerve.odMm / 2, 'vein and cutaneous nerve do not intersect', minVN.toFixed(3))
  ok(L1.fatSeedsSat.every((p) => -p[2] >= 1.275 && -p[2] <= 3.575) && L1.fatSeedsDat.every((p) => -p[2] >= 3.975 && -p[2] <= 4.775), 'fat seeds in SAT / DAT')
  pass(`layout built in ${ms.toFixed(1)} ms`)
}

// ---------------------------------------------------------------------------------------------
section('state helpers: finalize clamps, diff, hash, props')
{
  const s = S.baselineState()
  s.zones[0].fields.vessels.lumen = 99
  s.zones[0].fields.epi.viableUm = 57
  S.finalizeState(s)
  ok(s.zones[0].fields.vessels.lumen === contract.FIELDS_BY_PATH['vessels.lumen'].max, 'finalizeState clamps to FIELDS range')
  ok(s.zones[0].fields.epi.spinousLayers === 4, 'spinousLayers derived = 4 at baseline')
  ok(typeof s.zones[0].hash === 'string' && s.zones[0].hash.length === 8, 'zone.hash computed')
  const a = S.finalizeState(S.baselineState())
  const b = S.finalizeState(S.baselineState())
  ok(S.stableStringify(a) === S.stableStringify(b), 'baseline states identical')
  const d0 = S.diffState(a, b)
  ok(!d0.any && d0.zones.length === 0, 'diffState(identical) is clean')
  const c = S.baselineState()
  c.zones[0].fields.hair.apm = 1
  S.finalizeState(c)
  const d1 = S.diffState(a, c)
  ok(d1.any && d1.hair && d1.zones.includes('Z0') && !d1.wound, 'diffState flags hair change only')
  let threw = false
  try {
    const bad = S.baselineState()
    for (let i = 1; i <= 5; i++) S.addZone(bad, { id: `Z${i}`, mask: { kind: 'all' } })
    S.finalizeState(bad)
  } catch {
    threw = true
  }
  ok(threw, 'finalizeState throws in dev for > 5 zones')
  threw = false
  try {
    const bad = S.baselineState()
    bad.props.obj = new Map()
    S.finalizeState(bad)
  } catch {
    threw = true
  }
  ok(threw, 'finalizeState rejects non-JSON props in dev')
  const keys = Object.keys(S.baselineState()).sort().join()
  ok(keys === 'caption,clock,gauges,highlights,keyframeIndex,magnifier,overlays,overrides,particles,props,settings,version,view,wound,zones', 'baselineState top-level shape (§5.4)')
  pass('ok')
}

// ---------------------------------------------------------------------------------------------
section('timeline-math')
{
  ok(tm.kf(5, [[0, 0], [10, 1]], 'linear') === 0.5 && tm.kf(-1, [[0, 2], [1, 3]]) === 2 && tm.kf(9, [[0, 2], [1, 3]]) === 3, 'kf hold/lerp')
  ok(tm.kf(10, [[0, 0], [10, 1], [20, 5]], 'step') === 1 && tm.kf(19.9, [[0, 0], [10, 1], [20, 5]], 'step') === 1, 'kf step holds previous value')
  ok(tm.pulse(0.75, 0, 1.5, 3, 7) === 0.5 && tm.pulse(3, 0, 1.5, 3, 7) === 1 && tm.pulse(20, 0, 1.5, 3, 7) === 0, 'pulse')
  ok(near(tm.decay(10, 0, 10), 0.5, 1e-12), 'decay half-life')
  ok(tm.impulseTrain(5, [0, 2, 9], (dt) => dt) === 8, 'impulseTrain')
  const o = tm.kfObj(5, [[0, { a: 0, k: 'x' }], [10, { a: 10, k: 'y' }]], 'linear')
  ok(o.a === 5 && o.k === 'x', 'kfObj')
  let worst = 0
  for (const def of SCENARIOS) {
    for (const v of variantCombos(def)) {
      const c = engineMod.clockOf(def, engineMod.resolveVariants(def, v))
      for (let t = 0; t <= 1.0000001; t += 0.01) worst = Math.max(worst, Math.abs(c.toT(c.toSec(t)) - Math.min(1, t)))
    }
  }
  ok(worst < 1e-9, 'every scenario clock: toT(toSec(t)) == t', worst.toExponential(2))
  const care = SCENARIOS.find((d) => d.id === 'care-wash')
  const cc = engineMod.clockOf(care, {})
  ok(near(cc.toSec(0.3), 30 * 60, 1e-6) && near(cc.toSec(0.55), 12 * 3600, 1e-6) && near(cc.toSec(1), 12 * 86400, 1e-6), 'care-wash piecewise clock boundaries (§4.1.1)')
  const mel = SCENARIOS.find((d) => d.id === 'cond-melanoma')
  ok(near(engineMod.clockOf(mel, { lesion: 'naevus' }).toSec(0), 10 * tm.YEAR, 1e-6), 'naevus clock starts at age 10 (s0Sec)')
}

function variantCombos(def) {
  let combos = [{}]
  for (const v of def.variants ?? []) {
    const next = []
    for (const c of combos) for (const o of v.options) next.push({ ...c, [v.key]: o.value })
    combos = next
  }
  const seen = new Set()
  return combos.filter((c) => {
    const r = engineMod.resolveVariants(def, c)
    const k = JSON.stringify(r)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

// ---------------------------------------------------------------------------------------------
section('engine: evaluate all 17 scenarios (Node, headless ctx)')
{
  ok(SCENARIOS.length === 17 && SCENARIOS.map((d) => d.id).join() === SCENARIO_IDS.join(), '17 scenario modules in §4 order')
  const ctx = createHeadlessContext()
  const bus = ctx.bus
  const engine = engineMod.createEngine({ env: ctx.env, bus, ctx })
  ctx.engine = engine
  registerAll(engine)
  ok(engine.list().length >= 17, 'registerAll registered every scenario')
  const appendix = new Set()
  {
    const spec = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8').split('\n')
    let on = false
    for (const l of spec) {
      if (l.startsWith('## Appendix A')) on = true
      else if (on && l.startsWith('## ')) on = false
      if (on && /^\| [a-zA-Z]/.test(l) && !l.startsWith('| id ')) appendix.add(l.split('|')[1].trim())
    }
  }
  let evals = 0
  const tEval = []
  for (const def of SCENARIOS) {
    ok(def.sources.every((id) => appendix.has(id)), `${def.id}: sources exist in Appendix A`, def.sources.filter((id) => !appendix.has(id)).join())
    for (const v of variantCombos(def)) {
      const a = S.stableStringify(engine.evaluate(def.id, v, 0))
      const t1 = performance.now()
      const mid = engine.evaluate(def.id, v, 0.5)
      tEval.push(performance.now() - t1)
      const one = engine.evaluate(def.id, v, 1)
      const b = S.stableStringify(engine.evaluate(def.id, v, 0))
      ok(a === b, `${def.id} ${JSON.stringify(v)}: 0 -> 1 -> 0 byte-identical`)
      ok(S.stableStringify(engine.evaluate(def.id, v, 0.5)) === S.stableStringify(mid), `${def.id}: same t twice identical`)
      ok(one.clock.t === 1 && mid.version === 1, `${def.id}: evaluate returns a TissueState`)
      evals += 4
    }
    // shuffled times equal sorted evaluation (purity)
    const ts = Array.from({ length: 20 }, (_, i) => i / 19)
    const sorted = ts.map((t) => S.stableStringify(engine.evaluate(def.id, {}, t)))
    const order = [...ts.keys()].sort((i, j) => hash01(i, j, 3) - hash01(j, i, 3))
    ok(order.every((i) => S.stableStringify(engine.evaluate(def.id, {}, ts[i])) === sorted[i]), `${def.id}: shuffled evaluation order is pure`)
  }
  tEval.sort((p, q) => p - q)
  ok(tEval[Math.floor(tEval.length / 2)] <= 2, 'state evaluation (update + finalize) median <= 2 ms (§5.13)', `${tEval[Math.floor(tEval.length / 2)].toFixed(3)} ms`)

  // live engine: scenario switch, variant switch and back, enter/exit leaks, events, playback
  const events = []
  for (const e of ['scenario:changed', 'state:changed', 'time:changed']) bus.on(e, (p) => events.push(e))
  engine.setScenario('cut-laceration')
  engine.setTime(0.4)
  const s1 = S.stableStringify(engine.state)
  engine.setVariant('closure', 'open')
  ok(engine.current.t === 0.4, 'variant switch keeps the normalised t')
  engine.setVariant('closure', 'sutured')
  ok(S.stableStringify(engine.state) === s1, 'variant switch + switch back identical')
  ok(engineMod.resolveVariants(engine.get('cut-laceration'), { closure: 'sutured', infected: 'on' }).infected === 'off', '`when` false forces the default')
  ok(events.includes('scenario:changed') && events.includes('state:changed') && events.includes('time:changed'), 'engine emits scenario/state/time events')
  bus.emit('mode:set', { mode: 'conditions' })
  ok(engine.current.id === 'cond-psoriasis', 'mode:set selects the first P0 scenario of the mode')
  bus.emit('play', { rate: 1 })
  engine.tick(45000 / 2)
  ok(near(engine.current.t, 0.5, 1e-9) && engine.current.playing, 'playback advances t by dt / playSeconds')
  engine.tick(60000)
  ok(engine.current.t === 1 && engine.current.playing, 'playback holds the final frame before advancing')
  engine.tick(1999)
  ok(engine.current.id === 'cond-psoriasis' && engine.current.t === 1, 'outgoing scenario remains during the hold')
  engine.tick(1)
  ok(engine.current.id === 'cond-contact-dermatitis' && engine.current.t === 0 && engine.current.playing, 'next scenario starts after two seconds')
  bus.emit('time:set', { t: 0.2 })
  ok(engine.current.t === 0.2 && !engine.current.playing, 'time:set scrubs and pauses')
  engine.setScenario('cut-care-compare')
  engine.play()
  engine.tick(60000)
  ok(engine.current.t === 1 && !engine.current.playing, 'playback pauses at the end of the last scenario')
  // leak detection on a synthetic leaky scenario
  const leaky = {
    id: 'test-leaky', mode: 'anatomy', title: 'leaky', priority: 'P2', clock: { kind: 'linear', spanSec: 10 }, keyframes: [], sources: [], caveats: [],
    enter(c) {
      c.labels.register({ id: 'sunburn-cell' })
      c.micro.pinRegion({ center: [0, 0, 0], radius: 0.1, id: 'x' })
    },
    update() {},
    exit() {},
  }
  engineMod.registerScenario(leaky)
  engine.setScenario('test-leaky')
  let leakThrown = false
  try {
    engine.setScenario('anatomy-tour')
  } catch {
    leakThrown = true
  }
  ok(leakThrown && engine.leaks.length === 1, 'exit() leaks (labels/pins) are detected')
  ok(ctx.labels.list().length === 0 && ctx.micro.pins().filter((p) => p.id !== 'anatomy-tour').length === 0, 'leaked handles are released after detection')
  // a prop left in ctx.scenarioLayer is detected AND detached, so the next scenario starts empty (rule 5)
  const leakyProp = {
    id: 'test-leaky-prop', mode: 'anatomy', title: 'leaky prop', priority: 'P2', clock: { kind: 'linear', spanSec: 10 }, keyframes: [], sources: [], caveats: [],
    enter(c) {
      c.scenarioLayer.add(new Group())
    },
    update() {},
    exit() {},
  }
  engineMod.registerScenario(leakyProp)
  engine.setScenario('test-leaky-prop')
  leakThrown = false
  try {
    engine.setScenario('anatomy-tour')
  } catch {
    leakThrown = true
  }
  ok(leakThrown && engine.leaks.length === 2 && ctx.scenarioLayer.children.length === 0, 'leaked scenarioLayer props are detected and detached')
  ok(ctx.engine === engine, 'createEngine installs ctx.engine')
  // keyframe caption lookup at boundaries
  const kfDef = {
    id: 'test-kf', mode: 'care', title: 'kf', priority: 'P2', clock: { kind: 'linear', spanSec: 100 }, sources: [], caveats: [],
    keyframes: [{ sec: 10, caption: 'a', highlights: ['x'] }, { sec: 50, caption: 'b', overrides: { glass: true } }],
    update(state, sec) {
      state.zones[0].fields.sc.tewl = 6 + sec / 10
    },
  }
  engineMod.registerScenario(kfDef)
  const at = (t) => engine.evaluate('test-kf', {}, t)
  ok(at(0.0999).caption === '' && at(0.1).caption === 'a' && at(0.4999).caption === 'a' && at(0.5).caption === 'b', 'caption of the last keyframe with kf.sec <= sec')
  ok(at(0.5).overrides.glass === true && at(0.2).overrides.glass === null && at(0.2).highlights[0] === 'x', 'keyframe overrides/highlights applied')
  engine.setScenario('test-kf')
  engine.setTime(0.6)
  const glassOn = ctx.display.glass === true
  engine.setTime(0.2)
  ok(glassOn && ctx.display.glass === false && ctx.display.palette === 'living', 'ctx.display = overrides ?? settings (§5.16)')
  // stops-clock camera blend: identical when scrubbed forward or backward
  const tourKf = {
    id: 'test-stops', mode: 'anatomy', title: 'stops', priority: 'P2', clock: { kind: 'stops', count: 3 }, sources: [], caveats: [],
    keyframes: [0, 1, 2].map((k) => ({ sec: k, caption: `s${k}`, view: { target: [k, 0, 0], H: 20 / (k + 1) } })),
    update() {},
  }
  engineMod.registerScenario(tourKf)
  const fwd = [0.1, 0.4, 0.45, 0.9].map((t) => JSON.stringify(engineMod.stopsCameraBlend(tourKf, {}, engineMod.clockOf(tourKf, {}).toSec(t))))
  const bwd = [0.9, 0.45, 0.4, 0.1].map((t) => JSON.stringify(engineMod.stopsCameraBlend(tourKf, {}, engineMod.clockOf(tourKf, {}).toSec(t)))).reverse()
  ok(fwd.join() === bwd.join(), 'stops-clock camera pose identical forward/backward')
  const mid = engineMod.stopsCameraBlend(tourKf, {}, 1.1)
  ok(mid.stop === 1 && mid.from.target[0] === 0 && mid.to.target[0] === 1 && mid.alpha > 0 && mid.alpha < 1, 'stops-clock blends from stop k-1 to k in the first 25 %')
  ok(engineMod.stopsCameraBlend(tourKf, {}, 1.5).alpha === 1, 'stops-clock holds after 25 % of the stop')
  // headless labels registry records ids for check scripts
  const h = ctx.labels.register({ id: 'cpd' })
  h.remove()
  ok(ctx.labels.registered().includes('cpd') && ctx.labels.list().length === 0, 'headless labels record registrations')
  engine.dispose()
  pass(`${evals} evaluations`)
}

// ---------------------------------------------------------------------------------------------
section('anchors, capsules, inventory, bus')
{
  const st = BASE
  const an = createAnchors({ getState: () => st })
  const p = an.get('face:-y:x=0:d=0.04')
  const s = layers.layerStack(0, -5, st)
  ok(p[1] === -5 && near(p[2], s.zTop - 0.04, 1e-12), 'face:-y anchor on the radial face at local depth')
  const pd = an.get('face:-x:y=1:d=2.0')
  ok(pd[0] === -5 && near(pd[2], layers.remapDepth(-2, 3.5, -5, 1), 1e-12), 'deep face anchor at local depth (h = 3.5)')
  const an8 = createAnchors({ getState: () => S.finalizeState(S.baselineState({ hypodermisMm: 8 })) })
  ok(near(an8.get('face:-y:x=0:d=7.5')[2], layers.remapDepth(-7.5, 8, 0, -5), 1e-12), 'deep face anchors move with remapDepth')
  ok(near(an.get('surf:-2.2,1.4')[2], layers.layerStack(-2.2, 1.4, st).zTop, 1e-12), 'surf: anchor on the live surface')
  const rm = an.set('F00.shaft', (mm) => [mm, 0, 0])
  ok(an.get('F00.shaft@3')[0] === 3, 'named anchor with @param')
  rm()
  let threw = false
  try {
    an.get('F00.shaft@3')
  } catch {
    threw = true
  }
  ok(threw, 'unknown anchor throws in dev')
  ok(an.get([1, 2, 3])[2] === 3, 'array refs pass through')
  const caps = createCapsuleRegistry({ tier: 0 })
  caps.add({ a: [0, 0, -0.5], b: [0, 0, -1.5], ra: 0.03, kind: 'ECCRINE_DUCT', id: 'E999.duct', priority: 3 })
  caps.add({ a: [-1, 0, -0.24], b: [1, 0, -0.24], ra: 0.01, kind: 'ARTERIOLE', id: 'plexus', priority: 6 })
  const packed = caps.pack()
  ok(packed.capsuleTex.image.width === 1024 && packed.capsuleGrid.image.height === 32 * 6, 'capsule textures packed')
  ok(caps.query(0, 0, -1.0) === 'E999.duct' && caps.query(0.5, 0, -0.24) === 'plexus' && caps.query(3, 3, -1) === null, 'capsule JS query mirror')
  // LR-3: capsules stay at baseline coordinates; lookup remaps endpoint z to the current h, radius unchanged
  caps.add({ a: [2, -3, -2.6], b: [2, 3, -2.6], ra: 0.6, kind: 'VEIN', id: 'VEIN.test', priority: 7 })
  caps.pack({ h: 8 })
  const veinMid = (h) => 0.5 * (layers.remapDepth(-2.6, h, 2, -3) + layers.remapDepth(-2.6, h, 2, 3))
  const zv8 = veinMid(8)
  ok(caps.query(2, 0, zv8, 8) === 'VEIN.test' && caps.query(2, 0, zv8 + 0.59, 8) === 'VEIN.test' && caps.query(2, 0, zv8 + 0.61, 8) === null, 'capsule follows remapDepth at h = 8 with its true radius (0.6 mm)')
  const zv2 = veinMid(2)
  ok(caps.query(2, 0, zv2 - 0.59, 2) === 'VEIN.test' && caps.query(2, 0, zv2 - 0.61, 2) === null, 'capsule follows remapDepth at h = 2 with its true radius')
  const inv = createInventory()
  inv.add('eccrineGlands', 108)
  ok(inv.get('eccrineGlands') === 108 && inv.all().eccrineGlands === 108, 'inventory add/get')
  const bus = createBus()
  let n = 0
  const off = bus.on('x', () => n++)
  bus.once('x', () => n++)
  bus.emit('x')
  bus.emit('x')
  off()
  bus.emit('x')
  ok(n === 3, 'bus on/once/off')
}

// ---------------------------------------------------------------------------------------------
section('generated GLSL (string checks)')
{
  const chunks = { UNIFORMS_GLSL: GL.UNIFORMS_GLSL, HASH_GLSL: GL.HASH_GLSL, ZONES_GLSL: GL.ZONES_GLSL, LAYERS_GLSL: GL.LAYERS_GLSL, WOUND_GLSL: GL.WOUND_GLSL, TISSUE_GLSL: GL.TISSUE_GLSL, DITHER_GLSL: GL.DITHER_GLSL }
  const all = Object.values(chunks).join('\n')
  for (const [path, texel, ch] of pack.PACK)
    ok(GL.ZONEF_GLSL.includes(`#define ${pack.ZONEF_MACROS[path]}(f) f.v[${pack.texelSlot(texel)}].${'xyzw'[ch]}`), `ZoneF macro for ${path}`)
  const defined = new Set([...GL.ZONEF_GLSL.matchAll(/#define (ZF_\w+)\(f\)/g)].map((m) => m[1]))
  ok(defined.size === pack.PACK.length, 'one ZF_ macro per PACK row', `${defined.size}`)
  const used = new Set([...all.matchAll(/\b(ZF_\w+)\(/g)].map((m) => m[1]))
  const undef = [...used].filter((u) => !defined.has(u))
  ok(undef.length === 0, 'every ZF_ accessor used is generated', undef.join())
  ok(GL.ZONEF_GLSL.includes(`struct ZoneF { vec4 v[${pack.ZONEF_SLOTS}]; };`), 'ZoneF struct generated')
  for (const [name, raw] of Object.entries(chunks)) {
    const c = raw.replace(/\/\/.*$/gm, '')
    let depth = 0
    let neg = false
    for (const ch of c) {
      if (ch === '{') depth++
      if (ch === '}') depth--
      if (depth < 0) neg = true
    }
    ok(depth === 0 && !neg, `${name}: balanced braces`)
    const parens = [...c].reduce((a, ch) => a + (ch === '(' ? 1 : ch === ')' ? -1 : 0), 0)
    ok(parens === 0, `${name}: balanced parentheses`)
    const fns = [...c.matchAll(/^\s*(?:float|int|vec[234]|uvec3|uint|bool|void|ZoneF|LayerStack|SdWound)\s+(\w+)\s*\(/gm)].map((m) => m[1])
    ok(fns.every((f) => f.startsWith('sd_')), `${name}: every function has the sd_ prefix`, fns.filter((f) => !f.startsWith('sd_')).join())
    ok(name === 'UNIFORMS_GLSL' || !/^\s*uniform\s/m.test(c), `${name}: declares no uniforms (UNIFORMS_GLSL only)`)
  }
  const fnsAll = [...all.matchAll(/^\s*(?:float|int|vec[234]|uvec3|uint|bool|void|ZoneF|LayerStack|SdWound)\s+(sd_\w+)\s*\(/gm)].map((m) => m[1])
  ok(new Set(fnsAll).size === fnsAll.length, 'no duplicate sd_ function definitions')
  for (const sig of ['float sd_surfaceHeight(vec2', 'ZoneF sd_sampleZones(vec2', 'LayerStack sd_layers(vec2 xy, ZoneF f)', 'int sd_layerAt(vec3 p, LayerStack s)', 'float sd_follicleBumps(vec2', 'float sd_woundCavity(vec3 p, ZoneF fPath)', 'int sd_woundFill(vec3 p, ZoneF f)', 'vec3 sd_tissueToWorld(vec3 xys, int layer, ZoneF f)', 'float sd_bayer4(vec2 fragCoord)', 'uint sd_hash(uvec3'])
    ok(all.includes(sig), `§5.17 signature present: ${sig}`)
  ok(!/\bfract\s*\(\s*sin/.test(all), 'no sine hash in GLSL (render-tech §1.1)')
  // the twins must not depend on GPU transcendental precision (unspecified in GLSL ES; atan/cos in the blob and dome
  // masks cost ~8e-5 of the 1e-4 mm selfTest budget on SwiftShader alone): only + - * / sqrt floor fract
  const twins = [GL.HASH_GLSL, GL.ZONES_GLSL, GL.LAYERS_GLSL, GL.WOUND_GLSL, GL.TISSUE_GLSL].join('\n').replace(/\/\/.*$/gm, '')
  const trans = [...twins.matchAll(/\b(sin|cos|tan|asin|acos|atan|pow|exp|exp2|log|log2)\s*\(/g)].map((m) => m[1])
  ok(trans.length === 0, 'GLSL twins use no transcendental functions (selfTest stays exact on any GPU)', trans.join())
  let b = 0
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) b += GL.bayer4(x, y)
  ok(near(b, 8, 1e-12), 'bayer4 thresholds average 0.5')
}

// ---------------------------------------------------------------------------------------------
section('purity: no Math.random / Date.now in Node-pure modules and scenarios')
{
  const files = [
    ...['contract', 'rng', 'layers', 'zones', 'wound', 'layout', 'state', 'pack', 'tissue', 'timeline-math', 'engine', 'headless', 'anchors', 'inventory', 'fields', 'relief', 'bumps', 'capsules', 'bus'].map((f) => `src/core/${f}.js`),
    ...readdirSync(join(ROOT, 'src/scenarios')).map((f) => `src/scenarios/${f}`),
    ...readdirSync(join(ROOT, 'src/data')).map((f) => `src/data/${f}`),
  ]
  for (const f of files) {
    const txt = readFileSync(join(ROOT, f), 'utf8').replace(/\/\/.*$/gm, '')
    ok(!/Math\.random|Date\.now|performance\.now/.test(txt), `${f}: no Math.random / Date.now`)
    ok(!/\b(window|document)\s*\./.test(txt.replace(/typeof (window|document)/g, '')), `${f}: no window/document access`)
  }
}

// ---------------------------------------------------------------------------------------------
if (process.argv.includes('--gl')) await glParity()

console.log(`\n${failures ? 'FAILED' : 'PASSED'}: ${checks - failures}/${checks} checks in ${((performance.now() - t0) / 1000).toFixed(1)} s`)
process.exit(failures ? 1 : 0)

// =============================================================================================
// --gl: compile the GLSL twins in headless Chromium (WebGL2) and compare with the JS twins.

async function glParity() {
  section('GLSL twins in WebGL2 (headless Chromium): compile + 256-point parity')
  // Resolve Playwright like tools/smoke.mjs (§5.15): the global install first (its browsers match the ones
  // pre-installed in /opt/pw-browsers), then the repo copy with CHROMIUM_PATH if set.
  let chromium
  let launchOpts = {}
  try {
    const { execSync } = await import('node:child_process')
    const { pathToFileURL } = await import('node:url')
    const groot = execSync('npm root -g', { encoding: 'utf8' }).trim()
    ;({ chromium } = await import(pathToFileURL(join(groot, 'playwright', 'index.mjs')).href))
  } catch {
    try {
      ;({ chromium } = await import('playwright'))
      if (process.env.CHROMIUM_PATH) launchOpts = { executablePath: process.env.CHROMIUM_PATH }
    } catch (e) {
      ok(false, 'playwright importable for --gl', e.message)
      return
    }
  }
  const N = 256
  // test state: several zone kinds, film pooling, goosebumps, wound with fills, hypodermis 5
  const s = S.baselineState({ hypodermisMm: 5 })
  s.wound = { kind: 'laceration', a: [-5.5, 0.3], b: [5.5, 1.1], depthMm: 1.2, widthMm: 0.3, gapeMm: 1.2, profile: 'U' }
  Object.assign(s.zones[0].fields.wound, { gape: 1, clot: 0.6, granulation: 0.3, reepi: 0.4, crust: 1, crustUm: 60, retract: 0.2, islandMm: 0.25 })
  s.zones[0].fields.hair.apm = 0.4
  const z1 = S.addZone(s, { id: 'Z1', mask: { kind: 'half', axis: 'x', sign: -1, offset: 0.5 }, feather: 0.3, profile: 'plateau' })
  Object.assign(z1.fields.epi, { viableUm: 110, granularLayers: 1.5 })
  Object.assign(z1.fields.dej, { halfAmpUm: 60, regularity: 0.6 })
  Object.assign(z1.fields.sc, { thicknessUm: 30 })
  Object.assign(z1.fields.dermis, { edema: 0.5 })
  Object.assign(z1.fields.surface.film, { kind: 'sunscreen', wetUm: 20, dryUm: 8, wet: 0.6, pooling: 0.7 })
  // the dry, crusted, granulating wound (x < 0.5; until INT-open (a) a dry woundBand zone Z4)
  Object.assign(z1.fields.wound, { gape: 0.5, clot: 0.6, granulation: 0.3, reepi: 0.4, crust: 1, crustUm: 60, retract: 0.2, islandMm: 0.25, contraction: 0.2, plane: 'dry', depthLossUm: 40 })
  z1.fields.surface.extraElevUm = 40
  const z2 = S.addZone(s, { id: 'Z2', mask: { kind: 'blob', c: [2.5, 0.6], r: 1.6, irregularity: 0.3, seed: 11 }, feather: 0.4, profile: 'dome' })
  z2.fields.surface.extraElevUm = 200
  z2.fields.surface.elevDermal = 1
  Object.assign(z2.fields.wound, { gape: 1, collagen: 0.4, maturity: 0.6, reepi: 0.5 })
  z2.fields.dej.flatten = 0.5
  z2.fields.hair.apm = 1
  // Z4: an APPOSED, moist, crusted stretch (x > ~3.2; hw0 0.078 mm) so the INT-open (a) surface-bridging sheet
  // branch is compared; authored after the scar blob Z2, which keeps x < 3.2
  const z4 = S.addZone(s, { id: 'Z4', mask: { kind: 'disc', c: [4.3, 1.05], r: 1.1 }, feather: 0.2 })
  Object.assign(z4.fields.wound, { gape: 0.01, clot: 1, granulation: 0.2, reepi: 0.6, crust: 1, crustUm: 40, retract: 0.5, islandMm: 0.25, contraction: 0.5 })
  const z3 = S.addZone(s, { id: 'Z3', mask: { kind: 'follicles', ids: ['F01', 'F05', 'F12'], r: 1.2 }, feather: 0.3, profile: 'dome' })
  z3.fields.surface.extraElevUm = 150
  z3.fields.surface.elevDermal = 0.6 // SPEC-ERRATA RV-2: part of the dome lifts the dermis
  z3.fields.surface.elevBlister = 0.3 // LR-1: and part of it is a subepidermal cleft
  z3.fields.hair.apm = 1
  z1.fields.wound.regen = 0.3 // LR-2: floor raised on the x < 0.5 half of the wound
  S.finalizeState(s)
  const state = s
  const packed = Array.from(S.packState(state))
  const layoutData = Array.from(pack.packLayout(getLayout()))

  // points: half uniform, half near features; z at a random depth; w = layer index for tissueToWorld
  const g = mulberry32(4242)
  const L = getLayout()
  const pts = []
  for (let i = 0; i < N; i++) {
    let x
    let y
    let wz = false
    if (i < (3 * N) / 8) {
      x = -5 + 10 * g()
      y = -5 + 10 * g()
    } else if (i < (5 * N) / 8) {
      const f = L.follicles[i % 30]
      x = f.orifice[0] + (g() - 0.5) * 1.2
      y = f.orifice[1] + (g() - 0.5) * 1.2
    } else {
      wz = true
      x = -4.9 + 9.8 * g()
      y = 0.3 + 0.8 * ((x + 5.5) / 11) + (g() - 0.5) * 1.6
    }
    const st = layers.layerStack(x, y, state)
    const r = g()
    let z = wz ? st.zTop + 0.02 - g() * 1.4 : r < 0.1 ? st.zTop + g() * 0.03 : r < 0.55 ? st.zTop - g() * 0.5 : st.zTop - g() * 9.5
    // every 2nd wound point is aimed at a thin fill band (DESICCATED under the dry crust, SCAR, EPITHELIUM, CRUST) so the
    // rare GLSL branches are compared too, not only compiled
    if (wz && i % 2 === 0) {
      const c = wound.woundColumn(x, y, state)
      if (c?.inFootprint) {
        const k = (i / 2) % 6
        z = k === 0 ? c.bedZ - 0.5 * (c.bedZ - c.desiccatedBotZ) : k === 1 ? 0.5 * (c.floorZ + c.zTop) : k === 2 ? c.epiTopZ - 0.015 : k === 3 ? c.floorZ + 0.5 * Math.max(0, c.granTopZ - c.floorZ) : k === 4 ? 0.5 * (c.crustBotZ + c.zTop) : c.epiTopZ - 0.005
      }
    }
    // INT-open (a): every 16th point goes onto the apposed stretch (Z4, x 3.4-4.8) in the 0.078 mm cleft footprint,
    // into the surface-bridging epithelial sheet (or the crust above it on odd ones)
    if (wz && i % 16 === 3) {
      x = 3.4 + (1.4 * (x + 4.9)) / 9.8
      y = 0.3 + 0.8 * ((x + 5.5) / 11) + (y - 0.3 - 0.8 * ((x + 5.5) / 11)) * 0.05
      const c = wound.woundColumn(x, y, state)
      if (c?.inFootprint) z = (i / 16) % 2 < 1 ? c.epiTopZ - 0.012 : c.epiTopZ + 0.01
    }
    // aim some points into the LR-1 blister cleft (thin, so random depths rarely hit it)
    if (!wz && i % 4 === 1 && st.dej - st.dermTop > 2e-4) z = 0.5 * (st.dej + st.dermTop)
    pts.push([x, y, z, 2 + (i % 12)]) // SC .. BLISTER
  }
  const sTex = 0.37 // tissue s used for sd_tissueToWorld

  const FS = `#version 300 es
precision highp float;
precision highp int;
${GL.UNIFORMS_GLSL}
${GL.HASH_GLSL}
${GL.ZONES_GLSL}
${GL.LAYERS_GLSL}
${GL.WOUND_GLSL}
${GL.TISSUE_GLSL}
${GL.DITHER_GLSL}
uniform highp sampler2D uPoints;
uniform int uMode;
uniform int uSlot;
out vec4 outColor;
void main() {
  int i = int(gl_FragCoord.x);
  vec4 P = texelFetch(uPoints, ivec2(i, 0), 0);
  vec3 p = P.xyz;
  if (uMode == 0) {
    uvec3 h = sd_pcg3d(uvec3(uint(int(P.x)), uint(int(P.y)), uint(int(P.z))));
    outColor = vec4(float(h.x >> 16u), float(h.x & 65535u), float(h.y >> 16u), float(h.y & 65535u));
    return;
  }
  if (uMode == 1) {
    outColor = vec4(sd_surfaceHeight(p.xy), sd_rawRelief(p.xy), sd_follicleBumps(p.xy), sd_bayer4(vec2(float(i), float(i / 4))));
    return;
  }
  ZoneF f = sd_sampleZones(p.xy);
  if (uMode == 7) { outColor = f.v[uSlot]; return; }
  LayerStack s = sd_layers(p.xy, f);
  if (uMode == 2) outColor = vec4(s.zTop, s.filmTop, s.scBot, s.sgBot);
  else if (uMode == 3) outColor = vec4(s.sbTop, s.dej, s.dejMid, s.papBot);
  else if (uMode == 4) outColor = vec4(s.dermBot, s.satBot, s.sfBot, s.datBot);
  else if (uMode == 5) outColor = vec4(s.dfBot, float(sd_layerAt(p, s)), sd_woundCavity(p, sd_woundPathFields(p.xy)), float(sd_woundFill(p, f)));
  else if (uMode == 6) outColor = vec4(sd_tissueToWorld(vec3(p.xy, ${GL.glf(sTex)}), int(P.w + 0.5), f), 0.0);
  else if (uMode == 8) outColor = vec4(s.dermTop, sd_remapDepth(p.z, 6.5, p.xy), float(sd_capsuleBin(max(0.0, -p.z), 6.5)), sd_remapDepth(p.z, 2.0, p.xy));
}
`
  // optional: WP4 chunks compile against ZoneF too
  let extra = ''
  try {
    const m = await import(src('micro/glsl/lattice.glsl.js'))
    const pth = await import(src('micro/glsl/pathology.glsl.js'))
    extra = `${m.MOSAIC_GLSL}\n${pth.PATHOLOGY_GLSL}`
  } catch {
    extra = ''
  }
  const FS2 = FS.replace('out vec4 outColor;', `${extra}\nout vec4 outColor;`).replace(
    'void main() {',
    'void main() {\n  if (uMode == 99) { ZoneF fz = sd_sampleZones(vec2(0.0)); outColor = sdm_cellMosaic(vec3(0.0), 0, fz, 0.01) + sdm_pathology(vec3(0.0), 0, fz); return; }',
  )
  const hashIn = [[0, 0, 0], [1, 2, 3], [16777215, 0, 1], [123456, 654321, 257], [7, 11, 13], [-1, -5, 257]] // |v| < 2^24: exact as float texels
  const browser = await chromium.launch(launchOpts)
  try {
    const page = await browser.newPage()
    await page.setContent('<canvas id="c" width="256" height="1"></canvas>')
    const res = await page.evaluate(
      ({ FS, FS2, extraOk, packed, layoutData, pts, N, hashIn, texW, layoutW, layoutH, nSlots }) => {
        const gl = document.getElementById('c').getContext('webgl2')
        if (!gl) return { error: 'no webgl2' }
        const ext = gl.getExtension('EXT_color_buffer_float')
        const info = gl.getParameter(gl.VERSION) + ' / ' + gl.getParameter(gl.SHADING_LANGUAGE_VERSION)
        const VS = '#version 300 es\nvoid main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }'
        const compile = (type, srcText) => {
          const sh = gl.createShader(type)
          gl.shaderSource(sh, srcText)
          gl.compileShader(sh)
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return { err: gl.getShaderInfoLog(sh) }
          return { sh }
        }
        const link = (fsText) => {
          const v = compile(gl.VERTEX_SHADER, VS)
          const f = compile(gl.FRAGMENT_SHADER, fsText)
          if (f.err || v.err) return { err: f.err || v.err }
          const prog = gl.createProgram()
          gl.attachShader(prog, v.sh)
          gl.attachShader(prog, f.sh)
          gl.linkProgram(prog)
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return { err: gl.getProgramInfoLog(prog) }
          return { prog }
        }
        const t0 = performance.now()
        const P = link(FS)
        const compileMs = performance.now() - t0
        if (P.err) return { error: 'compile: ' + P.err, info }
        const P2 = extraOk ? link(FS2) : { prog: null }
        const out = { info, compileMs, extraCompiled: extraOk ? !P2.err : null, extraErr: P2.err ?? null }
        if (!ext) return { ...out, skipped: 'EXT_color_buffer_float missing' }
        const tex = (unit, w, h, data) => {
          const t = gl.createTexture()
          gl.activeTexture(gl.TEXTURE0 + unit)
          gl.bindTexture(gl.TEXTURE_2D, t)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, new Float32Array(data))
          return t
        }
        tex(0, texW, 6, packed)
        tex(1, layoutW, layoutH, layoutData)
        tex(2, 1, 1, [0, 0, 0, 0])
        tex(3, 1, 1, [-1, -1, -1, -1])
        const target = gl.createTexture()
        gl.activeTexture(gl.TEXTURE5)
        gl.bindTexture(gl.TEXTURE_2D, target)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 1, 0, gl.RGBA, gl.FLOAT, null)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
        const fb = gl.createFramebuffer()
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0)
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return { ...out, skipped: 'float framebuffer incomplete' }
        gl.viewport(0, 0, N, 1)
        const run = (prog, mode, slot, points) => {
          tex(4, N, 1, points)
          gl.useProgram(prog)
          const u = (n) => gl.getUniformLocation(prog, n)
          gl.uniform1i(u('uStateTex'), 0)
          gl.uniform1i(u('uLayoutTex'), 1)
          gl.uniform1i(u('uCapsuleTex'), 2)
          gl.uniform1i(u('uCapsuleGrid'), 3)
          gl.uniform1i(u('uPoints'), 4)
          gl.uniform1i(u('uMode'), mode)
          gl.uniform1i(u('uSlot'), slot)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          const px = new Float32Array(N * 4)
          gl.readPixels(0, 0, N, 1, gl.RGBA, gl.FLOAT, px)
          return Array.from(px)
        }
        const flat = pts.flat()
        const hashPts = new Array(N * 4).fill(0)
        hashIn.forEach((h, i) => hashPts.splice(i * 4, 4, h[0], h[1], h[2], 0))
        out.hash = run(P.prog, 0, 0, hashPts).slice(0, hashIn.length * 4)
        for (const m of [1, 2, 3, 4, 5, 6, 8]) out['m' + m] = run(P.prog, m, 0, flat)
        out.slots = []
        for (let k = 0; k < nSlots; k++) out.slots.push(run(P.prog, 7, k, flat))
        if (P2.prog) out.m99 = run(P2.prog, 99, 0, flat).slice(0, 4)
        return out
      },
      { FS, FS2, extraOk: !!extra, packed, layoutData, pts, N, hashIn, texW: pack.STATE_TEX_W, layoutW: pack.LAYOUT_TEX_W, layoutH: pack.LAYOUT_TEX_H, nSlots: pack.ZONEF_SLOTS },
    )
    if (!ok(!res.error, 'GLSL twins compile and link (GLSL ES 3.00)', res.error)) return
    console.log(`  info ${res.info}; link ${res.compileMs.toFixed(0)} ms`)
    if (res.extraCompiled !== null) ok(res.extraCompiled, 'WP4 MOSAIC_GLSL / PATHOLOGY_GLSL compile against ZoneF', res.extraErr ?? '')
    if (res.skipped) {
      console.log(`  SKIPPED readback parity: ${res.skipped}`)
      return
    }
    // hash on the GPU
    hashIn.forEach((h, i) => {
      const [x, y] = pcg3d(...h)
      const o = res.hash.slice(i * 4, i * 4 + 4)
      ok(o[0] === x >>> 16 && o[1] === (x & 65535) && o[2] === y >>> 16 && o[3] === (y & 65535), `GPU pcg3d(${h}) bit-exact`)
    })
    const TOL = 1e-4
    const worst = {}
    const note = (k, e) => (worst[k] = Math.max(worst[k] ?? 0, e))
    let classMismatch = 0
    let classSkipped = 0
    let binMismatch = 0
    const capsMod = await import(src('core/capsules.js'))
    const zf = new Float32Array(pack.ZONEF_FLOATS)
    const packedF32 = S.packState(state)
    const slotWorst = {}
    const fillCounts = {}
    const layerCounts = {}
    let bridgedEpi = 0
    for (let i = 0; i < N; i++) {
      const [x, y, z, layerIdx] = pts[i]
      const f = zones.sampleTissue(state, x, y)
      const st = layers.layerStackF(x, y, f, state)
      const q = (m, c) => res['m' + m][i * 4 + c]
      note('sd_surfaceHeight', Math.abs(q(1, 0) - relief.surfaceHeight(x, y)))
      note('sd_rawRelief', Math.abs(q(1, 1) - relief.rawRelief(x, y)))
      note('sd_follicleBumps (um)', Math.abs(q(1, 2) - tissue.follicleBumps(x, y, state)) / 1000)
      note('sd_bayer4', Math.abs(q(1, 3) - GL.bayer4(i + 0.5, Math.floor(i / 4))))
      const keys = [[2, ['zTop', 'filmTop', 'scBot', 'sgBot']], [3, ['sbTop', 'dej', 'dejMid', 'papBot']], [4, ['dermBot', 'satBot', 'sfBot', 'datBot']]]
      for (const [m, ks] of keys) ks.forEach((k, c) => note(`sd_layers.${k}`, Math.abs(q(m, c) - st[k])))
      note('sd_layers.dfBot', Math.abs(q(5, 0) - st.dfBot))
      note('sd_layers.dermTop', Math.abs(q(8, 0) - st.dermTop))
      note('sd_remapDepth', Math.max(Math.abs(q(8, 1) - layers.remapDepth(z, 6.5, x, y)), Math.abs(q(8, 3) - layers.remapDepth(z, 2, x, y))))
      if (q(8, 2) !== capsMod.depthBin(Math.max(0, -z), 6.5)) binMismatch++
      // classes: compare unless the point is within 2e-5 mm of an interface (float32 boundary ties)
      const bounds = ['filmTop', 'zTop', 'scBot', 'sgBot', 'sbTop', 'dej', 'dermTop', 'papBot', 'dermBot', 'satBot', 'sfBot', 'datBot', 'dfBot'].map((k) => st[k])
      const nearB = bounds.some((b) => Math.abs(z - b) < 2e-5)
      if (q(5, 1) !== layers.layerFromStack(z, st)) {
        if (nearB) classSkipped++
        else classMismatch++
      }
      const cav = wound.woundCavity(x, y, z, state)
      note('sd_woundCavity', Math.abs(q(5, 2) - cav))
      const fill = wound.woundFillAt(x, y, z, state)
      fillCounts[fill] = (fillCounts[fill] ?? 0) + 1
      if (fill === WOUND_FILL.EPITHELIUM && wound.woundColumn(x, y, state).bridged) bridgedEpi++
      layerCounts[q(5, 1)] = (layerCounts[q(5, 1)] ?? 0) + 1
      if (q(5, 3) !== fill) {
        if (Math.abs(cav) < 2e-5 || nearB) classSkipped++
        else {
          classMismatch++
          if (classMismatch < 4) console.log(`    fill mismatch at (${x.toFixed(4)}, ${y.toFixed(4)}, ${z.toFixed(5)}): gpu ${q(5, 3)} js ${fill}`)
        }
      }
      const tw = tissue.tissueToWorld([x, y, sTex], layerIdx, f, state)
      note('sd_tissueToWorld', Math.abs(q(6, 2) - tw[2]))
      zones.sampleZonesPacked(packedF32, x, y, zf)
      for (const [path, texel, c] of pack.PACK) {
        const k = pack.texelSlot(texel)
        const a = res.slots[k][i * 4 + c]
        const b = zf[k * 4 + c]
        // lengths compared in mm (um slots / 1000); dimensionless slots compared as fractions of 1
        const scale = /Um$/.test(path) ? 1000 : 1
        const e = Math.abs(a - b) / scale
        note('sd_sampleZones', e)
        if (e > (slotWorst.e ?? 0)) Object.assign(slotWorst, { e, path, x, y })
      }
    }
    for (const [k, e] of Object.entries(worst)) ok(e <= TOL, `GLSL vs JS ${k} <= 1e-4 mm on ${N} points`, e.toExponential(2))
    // regression guard: with no transcendental functions the twins agree to float32 rounding (~1e-6 mm), far inside
    // the SPEC budget; a jump towards 1e-4 means an imprecise GPU path crept back in
    ok(Math.max(...Object.values(worst)) <= 1e-5, 'GLSL vs JS worst error <= 1e-5 mm (10x margin on the 1e-4 budget)', Math.max(...Object.values(worst)).toExponential(2))
    ok(classMismatch === 0, `sd_layerAt / sd_woundFill classes equal the JS twins on ${N} points`, `${classMismatch} mismatches (${classSkipped} boundary ties skipped)`)
    console.log(`  classes sampled: layers ${Object.entries(layerCounts).map(([k, n]) => `${contract.LAYER_NAMES[k]} ${n}`).join(', ')}; wound fills ${Object.entries(fillCounts).map(([k, n]) => `${contract.WOUND_FILL_NAMES[k]} ${n}`).join(', ')}`)
    console.log(`  worst sd_sampleZones slot: ${slotWorst.path} (${slotWorst.e?.toExponential(2)})`)
    console.log('  worst errors: ' + Object.entries(worst).map(([k, e]) => `${k} ${e.toExponential(1)}`).join(', '))
    if (res.m99) ok(res.m99.every((v) => Number.isFinite(v)), 'WP4 stub chunks return finite neutral values')
    ok(binMismatch === 0, 'sd_capsuleBin equals capsules.js depthBin at h = 6.5 (LR-3)', `${binMismatch} mismatches`)
    ok((layerCounts[LAYER.BLISTER] ?? 0) > 0, 'GPU parity sample covers the BLISTER layer (LR-1)')
    for (const cls of ['CAVITY', 'GRANULATION', 'CLOT', 'CRUST', 'DESICCATED', 'EPITHELIUM', 'SCAR'])
      ok((fillCounts[WOUND_FILL[cls]] ?? 0) > 0, `GPU parity sample covers wound fill ${cls}`)
    ok(bridgedEpi > 0, `GPU parity sample covers the apposed-wound surface sheet (INT-open a): ${bridgedEpi} point(s)`)
    ok(state.zones.some((z) => z.fields.surface.elevDermal > 0), 'GPU parity state includes a dermal elevation (RV-2)')
    ok(state.zones.some((z) => z.fields.surface.elevBlister > 0) && state.zones.some((z) => z.fields.wound.regen > 0), 'GPU parity state includes a blister cleft (LR-1) and wound regeneration (LR-2)')
  } finally {
    await browser.close()
  }
}
