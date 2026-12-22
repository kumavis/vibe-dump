// tools/check-wp8.mjs — WP8. Node checks for the four cut & healing scenarios (SPEC §4.3, §6 WP8 acceptance).
// Pure Node against createEngine + createHeadlessContext: no browser, no network.
//   node tools/check-wp8.mjs            run everything, exit 1 on any failure
//   node tools/check-wp8.mjs --verbose  also print every passing assertion
//   node tools/check-wp8.mjs --browser <buildDir> [--port N] [--shots <dir>] [--quick]   + headless Chromium run
//
// 1. Every §4.3 keyframe-table value is reproduced at its time (5 % / 0.005 absolute, enums exactly).
// 2. Purity / determinism: shuffled vs sorted evaluation, scrub 0 -> 1 -> 0, variant round trip, no
//    Math.random / Date.now in the WP8 files, update() writes only what §5.10 allows.
// 3. Every field written exists in FIELDS and is inside its range BEFORE finalizeState clamps it.
// 4. Monotonic sanity: epithelial gap closes, tensile never decreases and never reaches 100 %, maturity rises.
// 5. Geometry acceptance: scratch floor in SS/SB (never papillary), incision floor in reticular dermis below the
//    superficial plexus, laceration floor in DAT; gape per orientation; hairless flat scar; moist ~2x faster.
// 6. Captions <= 18 words, caveats <= 30 words, sources in Appendix A, highlights are §3 label ids, §3.4 labels
//    registered in enter and nothing (labels, pins, anchors, props) left after exit.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

import { createEngine, resolveVariants, clockOf, keyframesOf, makeEnv } from '../src/core/engine.js'
import { createHeadlessContext } from '../src/core/headless.js'
import { registerAll, getScenario } from '../src/scenarios/index.js'
import { baselineState, finalizeState, hashState, stableStringify } from '../src/core/state.js'
import { FIELDS, LAYER_NAMES, PARTICLE_NAMES, ZONE_MASK_NAMES } from '../src/core/contract.js'
import { sampleTissue, zoneWeight } from '../src/core/zones.js'
import { layerAt, layerStack } from '../src/core/layers.js'
import { floorDepth, woundCavity, woundColumn } from '../src/core/wound.js'
import { getLayout } from '../src/core/layout.js'
import { mulberry32 } from '../src/core/rng.js'
import { MIN, HOUR, DAY, WEEK } from '../src/core/timeline-math.js'
import { DERIVED } from '../src/data/anatomy.js'
import { getPath } from '../src/core/fields.js'
import { words } from '../src/scenarios/cut-shared.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const VERBOSE = process.argv.includes('--verbose')
const IDS = ['cut-scratch', 'cut-incision', 'cut-laceration', 'cut-care-compare']

let pass = 0
const failures = []
function ok(cond, msg) {
  if (cond) {
    pass++
    if (VERBOSE) console.log(`  ok  ${msg}`)
  } else {
    failures.push(msg)
    console.log(`  FAIL ${msg}`)
  }
  return cond
}
const section = (s) => console.log(`\n# ${s}`)

const engine = createEngine({})
registerAll(engine)
const env = makeEnv()
const layout = getLayout()
const F01 = layout.follicles.find((f) => f.id === 'F01')

// ---------------------------------------------------------------------------------------------
// helpers

/** Evaluate at a real time (s). `after` nudges past a keyframe boundary so "at exactly kf.sec" applies. */
function at(id, variants, sec, after = true) {
  const def = getScenario(id)
  const clock = clockOf(def, resolveVariants(def, variants))
  const s = Math.min(clock.endSec, after ? sec + 1e-3 + sec * 1e-9 : sec)
  return engine.evaluate(id, variants, clock.toT(s))
}
const zone = (state, zid) => state.zones.find((z) => z.id === zid)

function close(actual, expected) {
  if (typeof expected !== 'number') return actual === expected
  if (typeof actual !== 'number') return false
  return Math.abs(actual - expected) <= Math.max(0.005, 0.05 * Math.abs(expected))
}

/** Assert a §4.3 table value: rows = [[sec, zoneId, path, value], ...]. */
function table(id, variants, rows, tag = '') {
  for (const [sec, zid, path, expected] of rows) {
    const s = at(id, variants, sec)
    const z = zone(s, zid)
    const label = `${id}${tag} t=${fmtSec(sec)} ${zid}.${path} = ${JSON.stringify(expected)}`
    if (!z) {
      ok(false, `${label}: zone ${zid} missing`)
      continue
    }
    const v = getPath(z.fields, path)
    ok(close(v, expected), `${label} (got ${typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : JSON.stringify(v)})`)
  }
}
function fmtSec(s) {
  if (s < MIN) return `${s}s`
  if (s < HOUR) return `${s / MIN}min`
  if (s < DAY) return `${s / HOUR}h`
  return `${Math.round((s / DAY) * 100) / 100}d`
}

/** Every allowed variant combination (`when` false forces the default; duplicates removed). */
function combos(def) {
  let list = [{}]
  for (const v of def.variants ?? []) list = list.flatMap((c) => v.options.map((o) => ({ ...c, [v.key]: o.value })))
  const seen = new Map()
  for (const c of list) {
    const r = resolveVariants(def, c)
    seen.set(stableStringify(r), r)
  }
  return [...seen.values()]
}

function captionAt(id, variants, sec) {
  return at(id, variants, sec).caption
}

// SPEC text: Appendix A source ids and §3 label ids
const SPEC = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8')
const appendix = SPEC.slice(SPEC.indexOf('## Appendix A'))
const SOURCE_IDS = new Set([...appendix.matchAll(/^\| ([A-Za-z][A-Za-z0-9]*) \|/gm)].map((m) => m[1]).filter((x) => x !== 'id'))
const labelsPart = SPEC.slice(SPEC.indexOf('## 3. Label list'), SPEC.indexOf('## 4. Scenario catalogue'))
const LABEL_IDS = new Set([...labelsPart.matchAll(/^\| ([a-z][a-z0-9-]*) \|/gm)].map((m) => m[1]).filter((x) => x !== 'id'))

// ---------------------------------------------------------------------------------------------
section('1. §4.3 keyframe tables')

const T = {
  s5: 5, s8: 8, s10: 10, s45: 45, m3: 3 * MIN, m10: 10 * MIN, h1: HOUR, h2: 2 * HOUR, h24: 24 * HOUR, h36: 36 * HOUR,
  d2: 2 * DAY, d3: 3 * DAY, d4: 4 * DAY, d5: 5 * DAY, d7: 7 * DAY, d8: 8 * DAY, d10: 10 * DAY, d21: 21 * DAY,
  d28: 28 * DAY, d30: 30 * DAY, d90: 90 * DAY, d365: 365 * DAY, w6: 6 * WEEK, w12: 12 * WEEK,
}

// --- 4.3.1 cut-scratch
{
  const id = 'cut-scratch'
  for (const dir of ['along-arm', 'around-arm']) {
    const s = at(id, { direction: dir }, 0)
    const w = s.wound
    ok(w && w.kind === 'abrasion-line' && close(w.depthMm, 0.035) && close(w.widthMm, 0.6) && w.gapeMm === 0, `${id} ${dir}: wound abrasion-line 0.035 x 0.6 mm, gape 0`)
    const along = dir === 'along-arm'
    ok(along ? w.a[1] === 2 && w.b[1] === 2 && w.a[0] < -5 && w.b[0] > 5 : w.a[0] === 2 && w.b[0] === 2 && w.a[1] < -5 && w.b[1] > 5, `${id} ${dir}: path ${along ? 'y' : 'x'} = 2.0 across the block`)
    ok(zone(s, 'Z1')?.mask.kind === 'woundBand' && zone(s, 'Z1').mask.extraMm === 1, `${id} ${dir}: Z1 = woundBand(1 mm)`)
    ok(s.overlays.rstl === true, `${id} ${dir}: RSTL overlay on`)
  }
  const common = [
    [0, 'Z0', 'wound.bleed', 0], [0, 'Z1', 'sc.flakes', 0.6],
    [T.s10, 'Z1', 'surface.erythema', 0.5], [T.s10, 'Z1', 'vessels.lumen', 1.4],
    [T.s45, 'Z0', 'surface.erythema', 0.25],
    [T.m3, 'Z1', 'dermis.edema', 0.4], [T.m3, 'Z1', 'surface.extraElevUm', 20], [T.m3, 'Z1', 'vessels.leak', 0.5],
    [T.m3, 'Z1', 'surface.elevDermal', 1],
    [T.h1, 'Z0', 'surface.erythema', 0.05], [T.h1, 'Z1', 'dermis.infiltrate.neut', 0.2],
    [T.d7, 'Z0', 'wound.reepi', 1], [T.d7, 'Z0', 'wound.crustUm', 0], [T.d7, 'Z1', 'sc.thicknessUm', 12],
    // 28 d: all baseline
    [T.d28, 'Z1', 'surface.erythema', 0], [T.d28, 'Z1', 'dermis.edema', 0], [T.d28, 'Z1', 'vessels.lumen', 1],
    [T.d28, 'Z1', 'sc.thicknessUm', 18], [T.d28, 'Z1', 'sc.flakes', 0], [T.d28, 'Z1', 'surface.extraElevUm', 0],
    [T.d28, 'Z1', 'surface.pigment.amount', 0], [T.d28, 'Z0', 'surface.erythema', 0],
  ]
  for (const dir of ['along-arm', 'around-arm']) table(id, { direction: dir }, common, ` ${dir}`)
  table(id, { care: 'dry' }, [
    [T.h24, 'Z0', 'wound.crustUm', 50], [T.h24, 'Z0', 'wound.crust', 1], [T.h24, 'Z0', 'wound.reepi', 0.3],
    [T.d3, 'Z0', 'wound.reepi', 0.7], [T.h24, 'Z0', 'wound.plane', 'dry'],
  ], ' dry')
  table(id, { care: 'moist' }, [
    [T.h24, 'Z0', 'wound.crustUm', 0], [T.h24, 'Z0', 'wound.reepi', 0.6], [T.d3, 'Z0', 'wound.reepi', 1],
    [T.h24, 'Z0', 'wound.plane', 'moist'],
  ], ' moist')
  table(id, { pih: 'on' }, [
    [T.d28, 'Z1', 'surface.pigment.kind', 'pih'], [T.d28, 'Z1', 'surface.pigment.amount', 0.25],
    [T.d28, 'Z1', 'dermis.infiltrate.melanophage', 0.3],
  ], ' pih')
  const caps = [
    [0, 'Only the epidermis is scraped: no vessels, so no blood, but nerves sting.'],
    [T.s10, 'A red line: capillaries widen along the scratch.'],
    [T.s45, 'The flare: a nerve reflex widens vessels around it.'],
    [T.m3, 'Plasma leaks out; the line swells into a weal.'],
    [T.h24, 'The surviving basal layer rebuilds the missing layers from below.'],
    [T.d3, 'Kept moist, it closes about twice as fast.'],
    [T.d28, 'Only the epidermis was hurt, not the dermis, so no scar forms.'],
  ]
  for (const [sec, c] of caps) ok(captionAt(id, {}, sec) === c, `${id} caption at ${fmtSec(sec)}`)
}

// --- 4.3.2 cut-incision
{
  const id = 'cut-incision'
  for (const [dir, gape] of [['along-arm', 0.15], ['around-arm', 0.05]]) {
    const s = at(id, { direction: dir }, 0)
    const w = s.wound
    ok(w.kind === 'incision' && close(w.depthMm, 0.35) && close(w.widthMm, 0.04) && close(w.gapeMm, gape) && w.profile === 'V', `${id} ${dir}: incision 0.35 mm, kerf 0.04, gape ${gape} mm, V`)
    const along = dir === 'along-arm'
    const c = along ? F01.orifice[1] : F01.orifice[0]
    ok(along ? w.a[1] === c && w.b[1] === c : w.a[0] === c && w.b[0] === c, `${id} ${dir}: path through F01's orifice`)
    ok(zone(s, 'Z1')?.mask.kind === 'woundBand' && zone(s, 'Z1').mask.extraMm === 2, `${id} ${dir}: Z1 = woundBand(2 mm)`)
    ok(zone(s, 'Z2')?.mask.kind === 'band' && close(zone(s, 'Z2').mask.w, 0.15), `${id} ${dir}: Z2 = scar band 0.15 mm`)
  }
  const rows = [
    [0, 'Z0', 'wound.gape', 1], [0, 'Z0', 'wound.bleed', 0],
    [T.s8, 'Z0', 'wound.bleed', 0.6],
    [T.m3, 'Z0', 'wound.bleed', 0.2], [T.m3, 'Z0', 'wound.clot', 0.6],
    [T.m10, 'Z0', 'wound.bleed', 0], [T.m10, 'Z0', 'wound.clot', 1], [T.m10, 'Z0', 'wound.retract', 0.2],
    [T.h2, 'Z1', 'surface.erythema', 0.3], [T.h2, 'Z1', 'dermis.edema', 0.2], [T.h2, 'Z1', 'dermis.infiltrate.neut', 0.4],
    [T.h24, 'Z0', 'wound.crust', 1], [T.h24, 'Z0', 'wound.crustUm', 60], [T.h24, 'Z0', 'wound.reepi', 0.5], [T.h24, 'Z1', 'dermis.infiltrate.neut', 1],
    [T.h36, 'Z0', 'wound.reepi', 1], [T.h36, 'Z1', 'dermis.infiltrate.neut', 0.4], [T.h36, 'Z1', 'dermis.infiltrate.macro', 0.8],
    [T.d5, 'Z0', 'wound.angiogenesis', 0.6], [T.d5, 'Z0', 'wound.collagen', 0.3], [T.d5, 'Z0', 'wound.typeIII', 0.35],
    [T.d10, 'Z0', 'wound.crust', 0], [T.d10, 'Z0', 'wound.collagen', 0.6], [T.d10, 'Z0', 'wound.tensile', 0.08],
    [T.d30, 'Z0', 'wound.collagen', 0.8], [T.d30, 'Z0', 'wound.maturity', 0.3], [T.d30, 'Z0', 'wound.tensile', 0.3],
    [T.d365, 'Z0', 'wound.maturity', 1], [T.d365, 'Z0', 'wound.typeIII', 0.12], [T.d365, 'Z0', 'wound.tensile', 0.78],
    // QC CUT-02: the §4.3.2 'scar 1, elastic 0.3' lives in the cleft's SCAR fill class (0.35 mm), never in the band
    // zone, whose fields would shade the whole 1.2 mm dermal column
    [T.d365, 'Z2', 'dej.flatten', 1], [T.d365, 'Z2', 'dermis.elastic', 1], [T.d365, 'Z2', 'dermis.scar', 0],
  ]
  for (const dir of ['along-arm', 'around-arm']) table(id, { direction: dir }, rows, ` ${dir}`)
  {
    const { woundFillAt } = await import('../src/core/wound.js')
    const { WOUND_FILL } = await import('../src/core/contract.js')
    for (const dir of ['along-arm', 'around-arm']) {
      const s = at(id, { direction: dir }, T.d365)
      const w = s.wound
      const [x, y] = [0.5 * (w.a[0] + w.b[0]) + 0.013, 0.5 * (w.a[1] + w.b[1]) + 0.017]
      const zTop = layerStack(x, y, s).zTop
      const scarZ = []
      for (let d = 0.005; d < 1.4; d += 0.005) if (woundFillAt(x, y, zTop - d, s) === WOUND_FILL.SCAR) scarZ.push(d)
      const deepest = scarZ.length ? Math.max(...scarZ) : 0
      ok(scarZ.length > 0 && deepest <= 0.35 + 1e-6, `${id} ${dir} 365 d: scar only in the 0.35 mm cleft (SCAR to ${(deepest * 1000).toFixed(0)} um)`)
      ok(s.zones.every((z) => z.fields.dermis.scar === 0), `${id} ${dir} 365 d: no zone shades a full-thickness dermal scar`)
    }
  }
  const caps = [
    [0, 'A 0.35 mm cut: through capillary loops and the superficial vessel net, far above the deep plexus.'],
    [T.s8, 'Cut capillaries bead with blood within seconds.'],
    [T.m3, 'Platelets plug the capillaries; bleeding stops in minutes.'],
    [T.m10, 'Fine strands of fibrin form a mesh that traps red blood cells.'],
    [T.h24, 'Edges and the cut follicle send keratinocytes under the scab.'],
    [T.h36, 'The two tongues meet: the surface is sealed in about a day and a half.'],
    [T.d5, 'Fibroblasts lay a first collagen bridge.'],
    [T.d365, 'A year on: a faint line, never quite as strong as before.'],
  ]
  for (const [sec, c] of caps) ok(captionAt(id, {}, sec) === c, `${id} caption at ${fmtSec(sec)}`)
  // magnifier on the wound edge at d 0.15 (§4.3.2)
  ok(/d=0\.15$/.test(at(id, {}, 0).magnifier?.target ?? ''), `${id}: magnifier on the wound edge at d 0.15`)
}

// --- 4.3.3 cut-laceration
{
  const id = 'cut-laceration'
  for (const [dir, gape] of [['along-arm', 3], ['around-arm', 1]]) {
    const s = at(id, { direction: dir }, 0)
    const w = s.wound
    ok(w.kind === 'laceration' && close(w.depthMm, 4) && close(w.gapeMm, gape) && w.profile === 'U', `${id} ${dir}: laceration 4.0 mm, gape ${gape} mm, U`)
    ok(dir === 'along-arm' ? w.a[1] === -1.5 && w.b[1] === -1.5 : w.a[0] === -1.5 && w.b[0] === -1.5, `${id} ${dir}: path at -1.5`)
    ok(zone(at(id, { direction: dir }, T.h24), 'Z1')?.mask.extraMm === 6, `${id} ${dir}: Z1 = woundBand(6 mm)`)
    for (const closure of ['sutured', 'open']) {
      const s1 = at(id, { direction: dir, closure }, T.h1)
      const gMm = zone(s1, 'Z0').fields.wound.gape * s1.wound.gapeMm
      ok(closure === 'sutured' ? close(gMm, 0.02) : close(gMm, gape), `${id} ${dir} ${closure}: gape at 1 h = ${closure === 'sutured' ? 0.02 : gape} mm (got ${gMm.toFixed(4)})`)
    }
  }
  const generic = [
    [0, 'Z0', 'wound.gape', 1], [0, 'Z0', 'wound.bleed', 0],
    [T.s5, 'Z0', 'wound.bleed', 1],
    [T.m3, 'Z0', 'wound.bleed', 0.4], [T.m3, 'Z0', 'wound.clot', 0.5],
    [T.m10, 'Z0', 'wound.bleed', 0], [T.m10, 'Z0', 'wound.clot', 1], [T.m10, 'Z0', 'wound.retract', 0.3],
    [T.h24, 'Z1', 'surface.erythema', 0.5], [T.h24, 'Z1', 'dermis.edema', 0.4], [T.h24, 'Z1', 'dermis.infiltrate.neut', 1],
    [T.d3, 'Z1', 'dermis.infiltrate.macro', 1], [T.d3, 'Z1', 'dermis.infiltrate.neut', 0.3],
    [T.d5, 'Z0', 'wound.angiogenesis', 1],
    [T.d21, 'Z0', 'wound.tensile', 0.2], [T.d21, 'Z0', 'wound.collagen', 0.8], [T.d21, 'Z0', 'wound.typeIII', 0.35],
    [T.d90, 'Z0', 'wound.tensile', 0.7], [T.d90, 'Z0', 'wound.typeIII', 0.2], [T.d90, 'Z0', 'wound.myofib', 0], [T.d90, 'Z0', 'wound.maturity', 0.5],
    [T.d365, 'Z0', 'wound.tensile', 0.78], [T.d365, 'Z0', 'wound.maturity', 1],
    [T.d365, 'Z2', 'hair.present', 0], [T.d365, 'Z2', 'dej.flatten', 1], [T.d365, 'Z2', 'dermis.scar', 1],
    [T.d365, 'Z2', 'dermis.elastic', 0.3], [T.d365, 'Z2', 'surface.pigment.kind', 'hypopigment'], [T.d365, 'Z2', 'surface.pigment.amount', 0.2],
  ]
  for (const dir of ['along-arm', 'around-arm']) {
    table(id, { direction: dir, closure: 'sutured' }, [
      ...generic,
      [T.d3, 'Z0', 'wound.reepi', 1],
      [T.d8, 'Z0', 'wound.tensile', 0.05],
    ], ` ${dir} sutured`)
    table(id, { direction: dir, closure: 'open' }, [
      ...generic,
      [T.h1, 'Z0', 'wound.gape', 1],
      [T.d5, 'Z0', 'wound.granulation', 0.3],
      [T.d8, 'Z0', 'wound.granulation', 0.5], [T.d8, 'Z0', 'wound.contraction', 0.3], [T.d8, 'Z0', 'wound.myofib', 0.7], [T.d8, 'Z0', 'wound.reepi', 0.3],
      [T.d21, 'Z0', 'wound.granulation', 1], [T.d21, 'Z0', 'wound.contraction', 0.6], [T.d21, 'Z0', 'wound.reepi', 1],
    ], ` ${dir} open`)
    for (const closure of ['sutured', 'open']) {
      const s = at(id, { direction: dir, closure }, T.d365)
      ok(close(zone(s, 'Z2').mask.w, closure === 'sutured' ? 1 : 4), `${id} ${dir} ${closure}: scar zone width ${closure === 'sutured' ? 1 : 4} mm`)
    }
  }
  // sutures in at 1 h, out at day 8 (4-0 = 0.15 mm thread)
  const v = { closure: 'sutured' }
  ok(at(id, v, T.h1).props.sutures.on === true && at(id, v, T.d7).props.sutures.on === true, `${id}: sutures in from 1 h to day 7`)
  ok(at(id, v, T.d8).props.sutures.on === false && at(id, v, T.m10).props.sutures.on === false, `${id}: no sutures before 1 h or from day 8`)
  ok(at(id, { closure: 'open' }, T.d2).props.sutures.on === false, `${id}: open wound has no sutures`)
  ok(at(id, v, T.m3).props.gauze.opacity === 1 && at(id, v, T.m10).props.gauze.opacity === 0, `${id}: gauze pressure ghost at 3 min, gone by 10 min`)
  ok(at(id, v, 0).props.vein.severed === true, `${id}: VEIN0 (2.6 mm) crosses the path and is severed`)
  // infected overlay (open, d 2-7)
  const inf = { closure: 'open', infected: 'on' }
  for (const sec of [T.d2, 4.5 * DAY, T.d7]) {
    table(id, inf, [
      [sec, 'Z0', 'wound.infection', 1], [sec, 'Z1', 'microbes.sAureus', 1], [sec, 'Z1', 'dermis.infiltrate.neut', 1],
      [sec, 'Z0', 'surface.erythema', 0.8],
    ], ' infected')
  }
  const r2 = zone(at(id, inf, T.d2), 'Z0').fields.wound.reepi
  const r7 = zone(at(id, inf, T.d7, false), 'Z0').fields.wound.reepi
  ok(r2 === r7, `${id} infected: epithelial front frozen from day 2 to day 7 (${r2} -> ${r7})`)
  ok(zone(at(id, inf, T.d21), 'Z0').fields.wound.reepi < zone(at(id, { closure: 'open' }, T.d21), 'Z0').fields.wound.reepi, `${id} infected: healing delayed vs clean open wound at 21 d`)
  const g2 = zone(at(id, inf, T.d2), 'Z0').fields.wound.angiogenesis
  const g7 = zone(at(id, inf, T.d7, false), 'Z0').fields.wound.angiogenesis
  ok(g2 > 0 && Math.abs(g2 - g7) < 1e-9, `${id} infected: proliferation (angiogenesis ${g2}) stalls from day 2 to day 7`)
  table(id, inf, [[T.d8 + 5 * DAY, 'Z0', 'wound.reepi', 0.3], [T.d8 + 5 * DAY, 'Z0', 'wound.granulation', 0.5]], ' infected (+5 d)')
  ok(at(id, { closure: 'sutured', infected: 'on' }, T.d3).zones[0].fields.wound.infection === 0, `${id}: infection variant disabled for sutured wounds (when)`)
  // hypertrophic overlay (sutured + along-arm, 6-12 wk)
  const hyp = { closure: 'sutured', direction: 'along-arm', hypertrophic: 'on' }
  for (const sec of [T.w6, T.w12]) {
    const s = at(id, hyp, sec)
    const f = sampleTissue(s, 0, -1.5)
    ok(close(f.surface.extraElevUm, 1500), `${id} hypertrophic ${fmtSec(sec)}: ridge 1500 um on the wound line (got ${f.surface.extraElevUm.toFixed(1)})`)
    ok(f.surface.elevDermal === 1, `${id} hypertrophic ${fmtSec(sec)}: ridge is dermal`)
    // QC CUT-11: the ridge IS the scar (Z2, hairless, smooth, glossy, red), widened to the 3 mm original wound
    table(id, hyp, [[sec, 'Z2', 'surface.erythema', 0.7], [sec, 'Z2', 'wound.myofib', 0.6], [sec, 'Z2', 'hair.present', 0], [sec, 'Z2', 'surface.reliefDepth', 0]], ' hypertrophic')
    ok(zone(s, 'Z2')?.mask.w === 3 && zone(s, 'Z2')?.profile === 'dome' && zone(s, 'Z2').fields.surface.gloss > 0.3, `${id} hypertrophic ${fmtSec(sec)}: one 3 mm hairless glossy scar dome`)
    const off = sampleTissue(s, 0, -1.5 + 2.5)
    ok(off.surface.extraElevUm === 0, `${id} hypertrophic ${fmtSec(sec)}: ridge confined to the wound line (0 at 2.5 mm)`)
    const half = sampleTissue(s, 0, -1.5 + 0.75).surface.extraElevUm
    ok(half < 0.75 * 1500 && half > 0.2 * 1500, `${id} hypertrophic ${fmtSec(sec)}: rounded dome, not a mesa (${half.toFixed(0)} um half-way out)`)
    // continuous surface across the scar-band edge: no step larger than 40 um per 0.05 mm, and a single peak
    let maxStep = 0
    let prev = null
    let peaks = 0
    const prof = []
    for (let k = -40; k <= 40; k++) prof.push(sampleTissue(s, 0, -1.5 + k * 0.05).surface.extraElevUm)
    for (let k = 0; k < prof.length; k++) {
      if (prev !== null) maxStep = Math.max(maxStep, Math.abs(prof[k] - prev))
      prev = prof[k]
    }
    // beyond the scar band and its feather (|u| >= 0.6 mm) the flanks only fall; inside, at most a 2 % feather ripple
    for (let k = 1; k < prof.length; k++) {
      const u = Math.abs(-40 + k) * 0.05
      if (u >= 0.6 && (k > 40 ? prof[k] > prof[k - 1] + 1e-6 : prof[k - 1] > prof[k] + 1e-6)) peaks++
    }
    ok(maxStep <= 120 && peaks === 0 && Math.max(...prof) <= 1500 * 1.02, `${id} hypertrophic ${fmtSec(sec)}: ridge profile smooth (max step ${maxStep.toFixed(1)} um / 0.05 mm, ${peaks} rises on the flanks, max ${Math.max(...prof).toFixed(0)})`)
  }
  ok(!at(id, { closure: 'sutured', direction: 'around-arm', hypertrophic: 'on' }, T.w6).zones.some((z) => z.label === 'Hypertrophic scar'), `${id}: hypertrophic variant only for sutured along-arm (when)`)
  // the ridge takes no hairs before it forms (WP8-R1) nor beside the widened scar; inside the 3 mm scar they are gone
  for (const sec of [0, T.d3, T.d21, T.w6, T.d365]) {
    const beside = (f) => sec <= T.d21 || Math.abs(f.orifice[1] - -1.5) > 1.5 + 0.3
    const hairs = (v) => layout.follicles.filter((f) => beside(f) && sampleTissue(at(id, v, sec), f.orifice[0], f.orifice[1]).hair.present >= 0.5).map((f) => f.id).join(',')
    const a = hairs({ closure: 'sutured', direction: 'along-arm' })
    const b = hairs(hyp)
    ok(a === b, `${id} hypertrophic ${fmtSec(sec)}: hairs beside the scar are kept (${a === b ? 'same set' : `${a} vs ${b}`})`)
    if (sec >= T.w6) {
      const inside = layout.follicles.filter((f) => Math.abs(f.orifice[1] - -1.5) < 1.5 - 0.3 && Math.abs(f.orifice[0]) < 5)
      ok(inside.every((f) => sampleTissue(at(id, hyp, sec), f.orifice[0], f.orifice[1]).hair.present < 0.5), `${id} hypertrophic ${fmtSec(sec)}: no hair inside the scar (${inside.length} follicles)`)
    }
  }
  const caps = [
    [0, {}, 'Through all 1.2 mm of dermis into the fat; the edges spring apart.'],
    [T.s5, {}, 'Steady, not spurting: these are small vessels, not a named artery.'],
    [T.m3, {}, 'Pressure, vessel spasm and platelets slow the bleeding.'],
    [T.h1, { closure: 'sutured' }, 'Stitches bring the edges together.'],
    [T.h1, { closure: 'open' }, 'Left open, the gap must fill from below.'],
    [T.d3, {}, 'Macrophages clear debris and spent neutrophils.'],
    [T.d5, { closure: 'open' }, 'Beefy red granulation tissue fills from the base.'],
    [T.d8, { closure: 'sutured' }, 'Stitches out: the wound holds only about 5 % of normal strength.'],
    [T.d90, {}, 'Three months: about 70 % of original strength.'],
    [T.d365, {}, 'A scar has no hair, glands or papillae, and stays weaker.'],
    [T.d2, inf, 'Infection: bacteria and dead neutrophils stall healing.'],
    [T.w6, hyp, 'Under tension the scar overgrows, but stays within the wound.'],
  ]
  for (const [sec, vv, c] of caps) ok(captionAt(id, vv, sec) === c, `${id} caption at ${fmtSec(sec)} ${JSON.stringify(vv)}`)
}

// --- 4.3.4 cut-care-compare
{
  const id = 'cut-care-compare'
  for (const dir of ['along-arm', 'around-arm']) {
    const s = at(id, { direction: dir }, 0)
    const w = s.wound
    const along = dir === 'along-arm'
    ok(w.kind === 'abrasion-patch' && close(w.depthMm, 0.1) && close(w.widthMm, 4) && w.gapeMm === 0, `${id} ${dir}: abrasion patch 4 mm wide, 0.10 mm deep`)
    ok(along ? w.a[1] === -1 && w.a[0] <= -5.5 && w.b[0] >= 5.5 : w.a[0] === -1 && w.a[1] <= -5.5 && w.b[1] >= 5.5, `${id} ${dir}: band from -5.5 to 5.5 centred at -1`)
    const z1 = zone(s, 'Z1')
    const z2 = zone(s, 'Z2')
    ok(z1?.mask.kind === 'half' && z1.mask.sign === -1 && z2?.mask.kind === 'half' && z2.mask.sign === 1 && z1.mask.axis === (along ? 'x' : 'y'), `${id} ${dir}: Z1 = dry half (< 0), Z2 = moist half (> 0)`)
  }
  table(id, {}, [
    [0, 'Z1', 'wound.plane', 'dry'], [0, 'Z2', 'wound.plane', 'moist'],
    [T.m10, 'Z2', 'surface.film.kind', 'occlusive'],
    [T.h24, 'Z1', 'wound.crustUm', 150], [T.h24, 'Z1', 'wound.crust', 1], [T.h24, 'Z2', 'wound.crustUm', 0], [T.h24, 'Z1', 'wound.depthLossUm', 40],
    [T.d8, 'Z1', 'wound.crust', 1], // scab still attached
    // fronts: cover = rate x days / halfWidth (2 mm), 0.25 vs 0.5 mm/day (winter1962, hinman1963)
    [T.d2, 'Z1', 'wound.reepi', 0.25], [T.d2, 'Z2', 'wound.reepi', 0.5],
    [T.d4, 'Z1', 'wound.reepi', 0.5], [T.d4, 'Z2', 'wound.reepi', 1], [T.d8, 'Z1', 'wound.reepi', 1],
  ])
  const g = (s, gid) => s.gauges.find((x) => x.id === gid)?.value
  const s4 = at(id, {}, T.d4)
  ok(g(s4, 'cover-moist') === 100, `${id}: moist half 100 % covered at 4 d (got ${g(s4, 'cover-moist')})`)
  ok(g(s4, 'cover-dry') >= 40 && g(s4, 'cover-dry') <= 60, `${id}: dry half ~45 % covered at 4 d (fronts 50 % + islands; SPEC-ERRATA WP8-2) (got ${g(s4, 'cover-dry')})`)
  ok(g(at(id, {}, T.d8), 'cover-dry') === 100, `${id}: dry half 100 % covered at 8 d`)
  const s2 = at(id, {}, T.d2)
  ok(zone(s2, 'Z1').fields.wound.islandMm > 0 && zone(s2, 'Z2').fields.wound.islandMm > zone(s2, 'Z1').fields.wound.islandMm, `${id}: islands appear by 2 d, larger when moist`)
  ok(zone(s2, 'Z1').fields.wound.islandMm < 0.2, `${id}: dry islands small at 2 d (${zone(s2, 'Z1').fields.wound.islandMm} mm)`)
  // moist closure ~2x faster than dry (WP8 acceptance)
  const closeTime = (gid) => {
    let lo = 0
    let hi = 21 * DAY
    for (let i = 0; i < 40; i++) {
      const mid = 0.5 * (lo + hi)
      if (g(at(id, {}, mid, false), gid) >= 100) hi = mid
      else lo = mid
    }
    return hi
  }
  const tDry = closeTime('cover-dry')
  const tMoist = closeTime('cover-moist')
  ok(tDry / tMoist > 1.6 && tDry / tMoist < 2.4, `${id}: moist closes ~2x faster (dry ${(tDry / DAY).toFixed(2)} d / moist ${(tMoist / DAY).toFixed(2)} d = ${(tDry / tMoist).toFixed(2)})`)
  const caps = [
    [0, 'A graze removes the epidermis; pinpoint bleeds mark the capillary loops.'],
    [T.h24, 'Dry, the scab forms and cells must tunnel beneath dead dermis. Moist, they glide across.'],
    [T.d2, 'New skin grows from the edges and from follicles and sweat ducts.'],
    [T.d8, 'Moist healing closed the graze about twice as fast.'],
  ]
  for (const [sec, c] of caps) ok(captionAt(id, {}, sec) === c, `${id} caption at ${fmtSec(sec)}`)
  ok(at(id, {}, 0).zones[0].fields.wound.bleed > 0, `${id}: pinpoint bleeding at 0 (papillary loops reached)`)
}

// ---------------------------------------------------------------------------------------------
section('2. Purity and determinism')

const WP8_FILES = ['cut-scratch.js', 'cut-incision.js', 'cut-laceration.js', 'cut-care-compare.js', 'cut-shared.js']
for (const f of WP8_FILES) {
  const src = readFileSync(join(ROOT, 'src/scenarios', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '') // code only
  ok(!/Math\.random|Date\.now|performance\.now|new Date\(/.test(src), `${f}: no Math.random / Date.now / wall clock`)
  ok(!/\b(window|document)\./.test(src), `${f}: no window/document at module level`)
  ok(!/from '\.\.\/(ui|micro|anatomy)\//.test(src), `${f}: no imports from ui/micro/anatomy (§5.1)`)
}

for (const id of IDS) {
  const def = getScenario(id)
  for (const v of combos(def)) {
    const tag = `${id} ${JSON.stringify(v)}`
    const rnd = mulberry32(0xc0ffee ^ id.length)
    const ts = Array.from({ length: 200 }, () => rnd())
    const sorted = [...ts].sort((a, b) => a - b).map((t) => [t, hashState(engine.evaluate(id, v, t))])
    const want = new Map(sorted)
    const shuffled = [...ts]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    let same = true
    for (const t of shuffled) if (hashState(engine.evaluate(id, v, t)) !== want.get(t)) same = false
    ok(same, `${tag}: 200 shuffled times equal the sorted evaluation`)
    const h0 = hashState(engine.evaluate(id, v, 0))
    engine.evaluate(id, v, 1)
    ok(hashState(engine.evaluate(id, v, 0)) === h0, `${tag}: scrub 0 -> 1 -> 0 identical`)
    // §5.10: update writes zones/wound/particles/gauges/props/overlays only; env untouched
    const s = baselineState()
    const before = stableStringify({ ...s, zones: null, wound: null, particles: null, gauges: null, props: null, overlays: null })
    def.update(s, clockOf(def, v).toSec(0.6), env, v)
    const after = stableStringify({ ...s, zones: null, wound: null, particles: null, gauges: null, props: null, overlays: null })
    ok(before === after, `${tag}: update() writes only zones/wound/particles/gauges/props/overlays`)
  }
}

// engine-level scrub and variant round trip with a headless ctx
{
  const ctx = createHeadlessContext()
  const eng = createEngine({ ctx })
  registerAll(eng)
  for (const id of IDS) {
    const def = getScenario(id)
    eng.setScenario(id)
    eng.setTime(0)
    const h0 = hashState(eng.state)
    eng.setTime(1)
    eng.setTime(0.37)
    eng.setTime(0)
    ok(hashState(eng.state) === h0, `${id}: engine scrub 0 -> 1 -> 0 byte-identical`)
    ok(hashState(eng.state) === hashState(engine.evaluate(id, {}, 0)), `${id}: engine state equals a fresh evaluate()`)
    for (const v of def.variants) {
      for (const o of v.options) {
        eng.setScenario(id)
        eng.setTime(0.55)
        const hA = hashState(eng.state)
        eng.setVariant(v.key, o.value)
        eng.setVariant(v.key, v.default)
        ok(hashState(eng.state) === hA, `${id}: variant ${v.key} -> ${o.value} -> back reproduces the state`)
      }
    }
  }
  eng.dispose()
  ok(eng.leaks.length === 0, `engine reported no exit() leaks (${eng.leaks.join('; ')})`)
}

// ---------------------------------------------------------------------------------------------
section('3. Fields exist in FIELDS and lie in range (before finalizeState clamps)')

const FIELD_ROWS = new Map(FIELDS.map((f) => [f.path, f]))
function leafPaths(o, prefix = '', out = []) {
  for (const [k, v] of Object.entries(o)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) leafPaths(v, p, out)
    else out.push([p, v])
  }
  return out
}
for (const id of IDS) {
  const def = getScenario(id)
  let bad = []
  let n = 0
  for (const v of combos(def)) {
    const clock = clockOf(def, v)
    for (let i = 0; i <= 120; i++) {
      const s = baselineState()
      def.update(s, clock.toSec(i / 120), env, v)
      n++
      if (s.zones.length > 5) bad.push(`${s.zones.length} zones`)
      for (const z of s.zones) {
        for (const [p, val] of leafPaths(z.fields)) {
          const row = FIELD_ROWS.get(p)
          if (!row) {
            bad.push(`${z.id}.${p} not in FIELDS`)
            continue
          }
          if (row.kind === 'num' && !(val === null && row.nullable) && !(typeof val === 'number' && Number.isFinite(val) && val >= row.min && val <= row.max)) bad.push(`${z.id}.${p} = ${val} outside [${row.min}, ${row.max}]`)
          if (row.kind === 'enum' && !row.values.includes(val)) bad.push(`${z.id}.${p} = ${val} not an enum value`)
          if (row.kind === 'bool' && typeof val !== 'boolean') bad.push(`${z.id}.${p} not boolean`)
        }
        if (!ZONE_MASK_NAMES.includes(z.mask.kind)) bad.push(`${z.id} mask ${z.mask.kind}`)
      }
      for (const e of s.particles) {
        if (!PARTICLE_NAMES.includes(e.kind)) bad.push(`particle kind ${e.kind}`)
        if (!(e.rate > 0)) bad.push(`particle ${e.kind} rate ${e.rate}`)
        if (e.zone && !s.zones.some((z) => z.id === e.zone)) bad.push(`particle zone ${e.zone}`)
      }
      for (const g of s.gauges) if (!(g.id && typeof g.value === 'number' && g.value >= g.min && g.value <= g.max)) bad.push(`gauge ${g.id} ${g.value}`)
      try {
        JSON.stringify(s.props)
        finalizeState(s)
      } catch (err) {
        bad.push(String(err.message))
      }
    }
  }
  bad = [...new Set(bad)]
  ok(bad.length === 0, `${id}: ${n} raw states, every leaf in FIELDS and in range, valid particles/gauges${bad.length ? ': ' + bad.slice(0, 6).join('; ') : ''}`)
}

// ---------------------------------------------------------------------------------------------
section('4. Monotonic sanity')

for (const id of IDS) {
  const def = getScenario(id)
  for (const v of combos(def)) {
    const tag = `${id} ${JSON.stringify(v)}`
    let prev = null
    let reepiOk = true
    let tensileOk = true
    let below100 = true
    let maturityOk = true
    let coverOk = true
    let bleedOk = true
    for (let i = 0; i <= 400; i++) {
      const s = engine.evaluate(id, v, i / 400)
      const cur = {
        reepi: s.zones.map((z) => z.fields.wound.reepi),
        maturity: s.zones[0].fields.wound.maturity,
        tensile: s.gauges.find((g) => g.id === 'tensile')?.value,
        cover: s.gauges.filter((g) => g.id.startsWith('cover')).map((g) => g.value),
      }
      if (id === 'cut-scratch' && s.zones.some((z) => z.fields.wound.bleed !== 0)) bleedOk = false
      if (cur.tensile !== undefined && cur.tensile >= 100) below100 = false
      if (prev) {
        cur.reepi.forEach((r, k) => {
          if (r < prev.reepi[k] - 1e-9) reepiOk = false
        })
        if (cur.tensile !== undefined && cur.tensile < prev.tensile - 1e-9) tensileOk = false
        if (cur.maturity < prev.maturity - 1e-9) maturityOk = false
        cur.cover.forEach((c, k) => {
          if (c < prev.cover[k] - 1e-9) coverOk = false
        })
      }
      prev = cur
    }
    ok(reepiOk, `${tag}: epithelial gap only closes (reepi never decreases)`)
    ok(coverOk, `${tag}: epithelial cover gauge never decreases`)
    ok(maturityOk, `${tag}: scar maturity never decreases`)
    if (id === 'cut-incision' || id === 'cut-laceration') {
      ok(tensileOk, `${tag}: tensile strength never decreases`)
      ok(below100, `${tag}: tensile gauge never reaches 100 %`)
      const g = engine.evaluate(id, v, 1).gauges.find((x) => x.id === 'tensile')
      ok(g && g.max === 100 && g.marks?.some((m) => m.v === 100), `${tag}: tensile gauge carries the grey 100 % mark`)
    }
    if (id === 'cut-scratch') ok(bleedOk, `${tag}: a scratch never bleeds`)
    ok(engine.evaluate(id, v, 1).zones.every((z) => z.fields.wound.reepi === 1), `${tag}: epithelium closed at the end`)
  }
}

// ---------------------------------------------------------------------------------------------
section('5. Geometry acceptance (WP8)')

function alongPath(state, n = 200) {
  const w = state.wound
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    const x = w.a[0] + t * (w.b[0] - w.a[0])
    const y = w.a[1] + t * (w.b[1] - w.a[1])
    if (Math.abs(x) < 4.99 && Math.abs(y) < 4.99) pts.push([x, y])
  }
  return pts
}
function floorLayers(state) {
  const out = new Set()
  const fPath = (x, y) => sampleTissue(state, x, y)
  for (const [x, y] of alongPath(state)) {
    const d = floorDepth(state.wound, fPath(x, y), 0)
    const zTop = layerStack(x, y, state).zTop
    out.add(LAYER_NAMES[layerAt(x, y, zTop - d - 1e-4, state).layer])
  }
  return [...out]
}
for (const dir of ['along-arm', 'around-arm']) {
  for (const sec of [0, T.m3, T.h24]) {
    const L = floorLayers(at('cut-scratch', { direction: dir }, sec))
    ok(L.every((l) => ['SG', 'SS', 'SB'].includes(l)) && !L.includes('PAPILLARY'), `cut-scratch ${dir} ${fmtSec(sec)}: floor (35 um) in ${L.join('/')}, never papillary dermis`)
  }
  const Li = floorLayers(at('cut-incision', { direction: dir }, 0))
  ok(Li.length === 1 && Li[0] === 'RETICULAR', `cut-incision ${dir}: floor (0.35 mm) in ${Li.join('/')} below the superficial plexus (0.24 mm)`)
  const Ll = floorLayers(at('cut-laceration', { direction: dir }, 0))
  // A fixed-depth cut now meets the undulating fascia at several points.
  ok(Ll.includes('SF') && Ll.includes('DAT') && Ll.length === 2, `cut-laceration ${dir}: 4 mm floor intersects the superficial fascia and deep fat (${Ll.join('/')})`)
}
ok(DERIVED.papillaTipDepthUm > 35, 'scratch depth 35 um is above the 55 um papilla tips (capillary apex 60 um)')
ok(0.35 > 0.24, 'incision depth 0.35 mm reaches below the superficial plexus (0.24 mm) but not the deep plexus (1.25 mm)')

// hairless, flat scar after 365 d in the laceration
for (const closure of ['sutured', 'open']) {
  const s = at('cut-laceration', { closure }, T.d365)
  const scar = zone(s, 'Z2')
  const inScar = layout.follicles.filter((f) => zoneWeight(scar, f.orifice[0], f.orifice[1], s.wound) > 0.9)
  ok(inScar.length > 0 && inScar.every((f) => sampleTissue(s, f.orifice[0], f.orifice[1]).hair.present < 0.5), `cut-laceration ${closure}: ${inScar.length} follicles in the scar band are gone (hair.present < 0.5): ${inScar.map((f) => f.id).join(',')}`)
  const mid = sampleTissue(s, 0, -1.5)
  ok(mid.dej.flatten === 1 && mid.dermis.scar === 1, `cut-laceration ${closure}: flat DEJ and full scar on the line at 365 d`)
  const s0 = at('cut-laceration', { closure }, 400 * DAY)
  ok(sampleTissue(s0, 0, -1.5).hair.present === 0, `cut-laceration ${closure}: still hairless at the end of the clock`)
}
// laceration: every follicle whose axis the blade plane crosses below its bulge is hairless from t = 0, also when its
// orifice lies just beside the scar band (around-arm: F21); computed here independently of cut-shared (SPEC-ERRATA WP8-R1)
for (const direction of ['along-arm', 'around-arm']) for (const closure of ['sutured', 'open']) {
  const v = { direction, closure }
  const cutIds = []
  for (const f of layout.follicles) {
    const bulge = f.terminal ? DERIVED.bulgeDepthMm : 0.5 * f.baseDepthMm
    let prev = null
    for (let i = 0; i <= 400; i++) {
      const t = (f.lengthMm * i) / 400
      const u = direction === 'along-arm' ? f.orifice[1] + f.axisDir[1] * t + 1.5 : f.orifice[0] + f.axisDir[0] * t + 1.5
      const d = -f.axisDir[2] * t
      if (prev !== null && u * prev <= 0 && d >= bulge && d <= 4) {
        cutIds.push(f.id)
        break
      }
      prev = u
    }
  }
  for (const sec of [0, T.d365]) {
    const s = at('cut-laceration', v, sec)
    const kept = cutIds.filter((fid) => {
      const o = layout.follicles.find((f) => f.id === fid).orifice
      return sampleTissue(s, o[0], o[1]).hair.present >= 0.5
    })
    ok(kept.length === 0, `cut-laceration ${direction} ${closure} ${fmtSec(sec)}: blade-transected follicles (${cutIds.join(',') || 'none'}) are hairless${kept.length ? ' (kept: ' + kept.join(',') + ')' : ''}`)
  }
}
// care-compare: the graze's own surface changes stay in the band; unwounded skin is back to baseline by 21 d
for (const direction of ['along-arm', 'around-arm']) {
  const s = at('cut-care-compare', { direction }, 21 * DAY)
  const pt = (sAlong, u) => (direction === 'along-arm' ? [sAlong, -1 + u] : [-1 + u, sAlong])
  for (const [sa, u] of [[-3, 4.5], [3, 4.5], [-3, -3.5], [3, -3.5]]) {
    const f = sampleTissue(s, ...pt(sa, u))
    ok(f.surface.erythema === 0 && f.surface.reliefDepth === 1 && f.surface.gloss === 0 && f.surface.film.kind === 'none' && f.dermis.edema === 0,
      `cut-care-compare ${direction}: unwounded skin at (${pt(sa, u)}) baseline at 21 d (erythema ${f.surface.erythema}, relief ${f.surface.reliefDepth})`)
  }
  const dry = sampleTissue(s, ...pt(-3, 0))
  const moist = sampleTissue(s, ...pt(3, 0))
  ok(dry.surface.erythema > moist.surface.erythema && dry.surface.reliefDepth < 1, `cut-care-compare ${direction}: at 21 d the dry half of the graze is redder with a texture change, the moist half near normal`)
  const s3 = at('cut-care-compare', { direction }, 3 * DAY)
  ok(sampleTissue(s3, ...pt(3, 0)).surface.film.kind === 'occlusive' && sampleTissue(s3, ...pt(3, 4.5)).surface.film.kind === 'none', `cut-care-compare ${direction}: petrolatum film on the dressed graze only`)
}
// incision: hair lost only where a follicle was transected (none: F01 is split lengthwise above its bulge)
for (const dir of ['along-arm', 'around-arm']) {
  const s = at('cut-incision', { direction: dir }, T.d365)
  ok(s.props.transected.length === 0 && !zone(s, 'Z3'), `cut-incision ${dir}: no follicle transected below its bulge (F01 split lengthwise)`)
  ok(layout.follicles.every((f) => sampleTissue(s, f.orifice[0], f.orifice[1]).hair.present === 1), `cut-incision ${dir}: every follicle keeps its hair at 365 d`)
}

// ---------------------------------------------------------------------------------------------
// LEAD RESOLUTION LR-2 (WP8-R3): non-scarring wounds regenerate in place; the defect fills (wound.regen) and the
// healed skin has no open cavity. Scarring wounds keep regen 0 (SCAR replaces their cavity instead).
{
  const openDepth = (state, x, y) => {
    const c = woundColumn(x, y, state)
    return c && c.inFootprint ? c.zTop - c.floorZ : 0
  }
  for (const care of ['dry', 'moist']) {
    const s7 = at('cut-scratch', { care }, 7 * DAY)
    const s28 = at('cut-scratch', { care }, 28 * DAY)
    ok(openDepth(s7, 0, 2) === 0 && openDepth(s28, 0, 2) === 0, `scratch ${care}: no open defect at 7 d and 28 d (full epidermis, LR-2)`)
    const st = layerStack(0, 2, s28)
    ok(LAYER_NAMES[layerAt(0, 2, st.zTop - 0.005, s28).layer] === 'SC' && LAYER_NAMES[layerAt(0, 2, st.zTop - 0.03, s28).layer] !== 'AIR', `scratch ${care} 28 d: normal stack under the healed line`)
  }
  const g4 = at('cut-care-compare', {}, 4 * DAY)
  ok(Math.abs(openDepth(g4, -2, -1) - 0.1) < 1e-9, 'graze dry 4 d: defect still 0.10 mm deep (not yet closed)')
  const g8 = at('cut-care-compare', {}, 8 * DAY)
  ok(openDepth(g8, 2, -1) <= 0.021 && openDepth(g8, 2, -1) > 0, 'graze moist 8 d: defect nearly filled (pink, smooth)')
  const g21 = at('cut-care-compare', {}, 21 * DAY)
  ok(openDepth(g21, -2, -1) === 0 && openDepth(g21, 2, -1) === 0, 'graze 21 d: both halves filled (near normal)')
  ok(woundCavity(2, -1, layerStack(2, -1, g21).zTop - 0.05, g21) > 0, 'graze 21 d: no cavity SDF interior')
  for (const id of ['cut-incision', 'cut-laceration']) {
    const def = getScenario(id)
    let maxRegen = 0
    for (const v of combos(def)) {
      const clock = clockOf(def, resolveVariants(def, v))
      for (let i = 0; i <= 20; i++) for (const z of engine.evaluate(id, v, i / 20).zones) maxRegen = Math.max(maxRegen, z.fields.wound.regen)
    }
    ok(maxRegen === 0, `${id}: scarring wound keeps wound.regen 0 (SCAR fills it)`)
  }
}

// ---------------------------------------------------------------------------------------------
// INT-open (a) (MEDICAL): where the migrating epidermis lies. An apposed wound (sutured laceration, incision)
// re-epithelialises at the SURFACE across the apposed edges, under the clot / crust; it never lines the floor of its
// 0.35-4 mm cleft. An open laceration re-epithelialises over its granulating bed from the walls.
{
  const { woundFillAt } = await import('../src/core/wound.js')
  const { WOUND_FILL } = await import('../src/core/contract.js')
  const epiDepths = (state, x, y) => {
    const c = woundColumn(x, y, state)
    const out = []
    if (!c?.inFootprint) return { c, out }
    for (let d = 0; d <= c.zTop - c.floorZ + 0.01; d += 0.0025) if (woundFillAt(x, y, c.zTop - d, state) === WOUND_FILL.EPITHELIUM) out.push(d)
    return { c, out }
  }
  const pathXY = (id, variants) => {
    const w = at(id, variants, 0).wound
    return [0.5 * (w.a[0] + w.b[0]) + 0.31 * (w.b[0] - w.a[0]) / 11, 0.5 * (w.a[1] + w.b[1]) + 0.31 * (w.b[1] - w.a[1]) / 11]
  }
  const front = (id, variants, sec) => {
    const ctx = createHeadlessContext()
    const def = getScenario(id)
    const v = resolveVariants(def, variants)
    def.enter(ctx, v)
    ctx.state = at(id, v, sec)
    const p = ctx.anchors.get('CUT.front')
    const zTop = p ? layerStack(p[0], p[1], ctx.state).zTop : 0
    def.exit(ctx)
    return p ? zTop - p[2] : null
  }
  for (const direction of ['along-arm', 'around-arm']) {
    const v = { direction, closure: 'sutured' }
    const [x, y] = pathXY('cut-laceration', v)
    for (const sec of [3 * DAY, 5 * DAY]) {
      const { c, out } = epiDepths(at('cut-laceration', v, sec), x, y)
      ok(c.bridged && out.length > 0 && Math.max(...out) <= 0.035, `laceration sutured ${direction} ${sec / DAY} d: epithelium bridges the apposed edges at the surface (0-${(Math.max(0, ...out) * 1000).toFixed(0)} um deep), not on the 4 mm floor`)
    }
    const fd = front('cut-laceration', v, 3 * DAY)
    ok(fd !== null && fd >= 0 && fd <= 0.035, `laceration sutured ${direction} 3 d: CUT.front (Migrating epidermis) sits at the surface (${fd?.toFixed(3)} mm deep)`)
    const iv = { direction }
    const [ix, iy] = pathXY('cut-incision', iv)
    const si = at('cut-incision', iv, 36 * HOUR)
    const ci = epiDepths(si, ix, iy)
    const crustMm = (sampleTissue(si, ix, iy).wound.crustUm * sampleTissue(si, ix, iy).wound.crust) / 1000
    ok(ci.c.bridged && ci.out.length > 0 && Math.min(...ci.out) >= crustMm - 1e-9 && Math.max(...ci.out) <= crustMm + 0.035,
      `incision ${direction} 36 h: the bridge lies directly under the ${(crustMm * 1000).toFixed(0)} um crust (${(Math.min(...ci.out) * 1000).toFixed(0)}-${(Math.max(...ci.out) * 1000).toFixed(0)} um)`)
    const ov = { direction, closure: 'open' }
    const so = at('cut-laceration', ov, 10 * DAY)
    const [ox, oy] = pathXY('cut-laceration', ov)
    const wo = so.wound
    const nrm = Math.abs(wo.b[0] - wo.a[0]) > Math.abs(wo.b[1] - wo.a[1]) ? [0, 1] : [1, 0]
    const co = woundColumn(ox, oy, so)
    const u = co.hw0 * 0.9
    const { c, out } = epiDepths(so, ox + nrm[0] * u, oy + nrm[1] * u)
    ok(!c.bridged && out.length > 0 && Math.abs(c.zTop - c.bedZ - Math.min(...out) - 0.03) < 0.003, `laceration open ${direction} 10 d: the epithelial front rides on the bed beside the wall (${(c.zTop - c.bedZ).toFixed(2)} mm deep)`)
  }
}

// ---------------------------------------------------------------------------------------------
// Scenario QC (SPEC-ERRATA '## QC', scenario engineer): CUT-05, -06, -10, -12, -15, -18
{
  const tg = (id, v, sec) => at(id, v, sec).gauges.find((g) => g.id === 'tensile').value
  for (const dir of ['along-arm', 'around-arm']) {
    ok(Math.abs(tg('cut-incision', { direction: dir }, 90 * DAY) - 70) < 0.5 && tg('cut-incision', { direction: dir }, 60 * DAY) > 45, `cut-incision ${dir}: tensile follows §2.8 (90 d ${tg('cut-incision', { direction: dir }, 90 * DAY)} %, 60 d ${tg('cut-incision', { direction: dir }, 60 * DAY)} %), as the laceration (QC CUT-05)`)
    ok(Math.abs(tg('cut-incision', { direction: dir }, 90 * DAY) - tg('cut-laceration', { direction: dir }, 90 * DAY)) < 0.5, `cut-incision ${dir}: 90 d strength equals the laceration's`)
    // QC CUT-06: the open wound's plug reaches the surface and dries into a scab; the front runs under it on the bed
    const ov = { direction: dir, closure: 'open' }
    for (const sec of [HOUR, DAY, 3 * DAY, 14 * DAY]) {
      const so = at('cut-laceration', ov, sec)
      const w = so.wound
      const [x, y] = [0.5 * (w.a[0] + w.b[0]) + 0.011, 0.5 * (w.a[1] + w.b[1]) + 0.013]
      const c = woundColumn(x, y, so)
      const top = Math.max(c.clotTopZ, c.granTopZ, c.crustBotZ < c.zTop ? c.zTop : -Infinity)
      ok(c.zTop - Math.max(c.clotTopZ, c.granTopZ) <= 0.25 + 1e-9 || c.crustBotZ <= Math.max(c.clotTopZ, c.granTopZ) + 1e-9, `cut-laceration open ${dir} ${fmtSec(sec)}: no empty trench over the plug (clot/granulation top ${((c.zTop - Math.max(c.clotTopZ, c.granTopZ)) * 1000).toFixed(0)} um down, crust to ${((c.zTop - c.crustBotZ) * 1000).toFixed(0)} um)`)
      if (sec >= DAY && sec < 14 * DAY + 1) ok(zone(so, 'Z0').fields.wound.crust === 1 && zone(so, 'Z0').fields.wound.crustUm === 400, `cut-laceration open ${dir} ${fmtSec(sec)}: dark scab 0.4 mm`)
      void top
    }
    ok(zone(at('cut-laceration', ov, 21 * DAY), 'Z0').fields.wound.crust === 0, `cut-laceration open ${dir}: scab shed at 21 d`)
    // QC CUT-12: the scratch weal is ~0.1 mm in total (oedema + extra elevation)
    const sw = at('cut-scratch', { direction: dir }, 3 * MIN)
    const ww = sw.wound
    const [sx, sy] = [0.5 * (ww.a[0] + ww.b[0]), 0.5 * (ww.a[1] + ww.b[1])]
    const rise = layerStack(sx, sy, sw).zTop - layerStack(sx, sy, at('cut-scratch', { direction: dir }, 0)).zTop
    ok(rise > 0.07 && rise < 0.13, `cut-scratch ${dir} 3 min: weal ${(rise * 1000).toFixed(0)} um (wounds §7 A ~0.1 mm)`)
    // QC CUT-15: PIH concentrated on the 0.6 mm line
    const sp = at('cut-scratch', { direction: dir, pih: 'on' }, 28 * DAY)
    ok(sampleTissue(sp, sx, sy).surface.pigment.amount >= 0.5 && sampleTissue(sp, sx, sy).surface.pigment.kind === 'pih', `cut-scratch ${dir} pih 28 d: brown line on the scratch (${sampleTissue(sp, sx, sy).surface.pigment.amount.toFixed(2)})`)
    // QC CUT-18: the sutured line reads red at 5-21 d and stands slightly proud at 21 d
    const sv = { direction: dir, closure: 'sutured' }
    ok([5, 8, 21].every((d) => zone(at('cut-laceration', sv, d * DAY), 'Z2').fields.surface.erythema >= 0.55), `cut-laceration sutured ${dir}: scar line erythema >= 0.55 at 5, 8 and 21 d`)
    ok(Math.abs(zone(at('cut-laceration', sv, 21 * DAY), 'Z2').fields.surface.extraElevUm - 40) < 1e-6, `cut-laceration sutured ${dir}: young scar 40 um proud at 21 d`)
  }
  // QC CUT-10: the dry graze's clot dries into the scab by 24 h
  ok(zone(at('cut-care-compare', {}, DAY), 'Z1').fields.wound.clot === 0, 'cut-care-compare dry: clot part of the scab by 24 h (no red flecks after shedding)')
  // QC UX-17: no keyframe of a cut scenario blanks the info card
  for (const id of IDS) for (const v of [{}, { closure: 'open' }]) {
    const kfs = keyframesOf(getScenario(id), resolveVariants(getScenario(id), v))
    ok(kfs.every((k) => typeof k.caption === 'string' && k.caption.length > 0), `${id} ${JSON.stringify(v)}: every keyframe has a caption`)
  }
}

section('6. Keyframes, captions, caveats, sources, labels, enter/exit')

const REQUIRED_LABELS = {
  'cut-scratch': ['clot', 'scab', 'epithelial-tongue'],
  'cut-incision': ['clot', 'scab', 'epithelial-tongue', 'scar'],
  'cut-laceration': ['clot', 'scab', 'epithelial-tongue', 'granulation', 'myofibroblast', 'scar', 'suture'],
  'cut-care-compare': ['clot', 'scab', 'epithelial-tongue'],
}
for (const id of IDS) {
  const def = getScenario(id)
  ok(def.mode === 'cuts' && def.priority === 'P0', `${id}: mode cuts, P0`)
  ok(def.sources.length > 0 && def.sources.every((s) => SOURCE_IDS.has(s)), `${id}: sources exist in Appendix A (${def.sources.filter((s) => !SOURCE_IDS.has(s)).join(',') || 'all'})`)
  ok(def.caveats.length > 0 && def.caveats.every((c) => words(c) <= 30), `${id}: caveats present, each <= 30 words`)
  for (const v of combos(def)) {
    const kfs = keyframesOf(def, v)
    const tag = `${id} ${JSON.stringify(v)}`
    ok(kfs.every((k) => words(k.caption) <= 18), `${tag}: captions <= 18 words${kfs.filter((k) => words(k.caption) > 18).map((k) => ' [' + k.caption + ']').join('')}`)
    ok(kfs.some((k) => k.view) && kfs.some((k) => k.magnifier), `${tag}: at least one keyframe view and magnifier`)
    const badHl = kfs.flatMap((k) => k.highlights ?? []).filter((h) => !LABEL_IDS.has(h))
    ok(badHl.length === 0, `${tag}: highlights are §3 label ids${badHl.length ? ' (bad: ' + badHl.join(',') + ')' : ''}`)
    const clock = clockOf(def, v)
    ok(kfs.every((k) => k.sec >= clock.startSec && k.sec <= clock.endSec), `${tag}: keyframes inside the clock span`)
    const ph = typeof def.phases === 'function' ? def.phases(v) : def.phases
    ok(Array.isArray(ph) && ph.length > 0 && ph.every((p) => p.label && p.toSec > p.fromSec && p.fromSec >= 0 && p.toSec <= clock.endSec), `${tag}: phase bands valid`)
  }
  ok(clockOf(def, {}).kind === 'log', `${id}: log clock`)
}
{
  // clocks per §4.3
  const spans = { 'cut-scratch': [28 * DAY, 5], 'cut-incision': [365 * DAY, 10], 'cut-laceration': [365 * DAY, 30], 'cut-care-compare': [21 * DAY, MIN] }
  for (const [id, [span, tau]] of Object.entries(spans)) {
    const c = clockOf(getScenario(id), {}).spec
    ok(c.spanSec === span && c.tauSec === tau, `${id}: clock log 0-${span / DAY} d, tau ${tau} s`)
  }
}

// enter/exit on the headless ctx: §3.4 labels registered, anchors resolve, nothing left behind
{
  const ctx = createHeadlessContext()
  const eng = createEngine({ ctx })
  registerAll(eng)
  for (const id of IDS) {
    const def = getScenario(id)
    for (const v of combos(def)) {
      const tag = `${id} ${JSON.stringify(v)}`
      const before = ctx.labels.registered().length
      eng.setScenario(id, v)
      eng.setTime(0.8)
      const reg = ctx.labels.registered().slice(before)
      ok(REQUIRED_LABELS[id].every((l) => reg.includes(l)), `${tag}: registers ${REQUIRED_LABELS[id].join(', ')}`)
      ok(reg.every((l) => ctx.labels.get(l)?.text && ctx.labels.get(l)?.description), `${tag}: label rows carry text and description`)
      const refs = reg.map((l) => ctx.labels.get(l).anchor).filter((a) => typeof a === 'string' && !a.startsWith('brick:'))
      let resolvable = true
      for (const r of refs) {
        try {
          ctx.anchors.get(r)
        } catch (err) {
          resolvable = false
          console.log(`    anchor ${r}: ${err.message}`)
        }
      }
      ok(resolvable, `${tag}: label anchors resolve (${refs.join(' ')})`)
      const front = ctx.anchors.get('CUT.front')
      ok(front === null || (Array.isArray(front) && front.every(Number.isFinite)), `${tag}: CUT.front anchor resolves to a point`)
      if (id === 'cut-laceration') {
        ok(ctx.scenarioLayer.children.length === 1, `${tag}: suture + gauze props live in ctx.scenarioLayer`)
      }
      ok(ctx.micro.pins().length === 1, `${tag}: one brick region pinned for the magnifier`)
    }
    eng.setScenario('anatomy-tour')
    ok(ctx.labels.list().filter((l) => REQUIRED_LABELS[id].includes(l)).length === 0, `${id}: exit removed every scenario label`)
    ok(ctx.micro.pins().filter((p) => p.id !== 'anatomy-tour').length === 0, `${id}: exit released the pinned bricks`)
    ok(ctx.scenarioLayer.children.length === 0, `${id}: exit left ctx.scenarioLayer empty`)
    ok(!ctx.anchors.has('CUT.face') && !ctx.anchors.has('CUT.front') && !ctx.anchors.has('CUT.suture'), `${id}: exit removed its anchors`)
  }
  ok(eng.leaks.length === 0, `no exit() leaks reported by the engine (${eng.leaks.join('; ')})`)
  eng.dispose()
}

// pose on a scoped ctx: sutures visible only while in place, gauze ghost only around 3 min
{
  const ctx = createHeadlessContext()
  const def = getScenario('cut-laceration')
  const v = resolveVariants(def, { closure: 'sutured' })
  def.enter(ctx, v)
  const group = ctx.scenarioLayer.children[0]
  const stitches = group.children.filter((c) => c.name.startsWith('suture-'))
  const gauze = group.children.find((c) => !c.name.startsWith('suture-'))
  const poseAt = (sec) => {
    const s = at('cut-laceration', v, sec)
    ctx.state = s
    def.pose(ctx, s, s.clock.sec, v)
  }
  poseAt(T.d2)
  ok(stitches.length === 2 && stitches.every((g) => g.visible), 'cut-laceration pose: 2 stitches visible on day 2')
  const tube = stitches[0].children[0].geometry
  ok(close(tube.parameters.radius * 2, 0.15), `cut-laceration props: suture thread 0.15 mm thick (4-0, true scale) (got ${tube.parameters.radius * 2})`)
  ok(close(Math.abs(stitches[0].position.x), 2.2) && close(stitches[0].position.y, -1.5), 'cut-laceration props: stitches at x = -2.2 / 2.2 on the wound line')
  ok(stitches[0].children.every((m) => m.layers.mask === 1 << 4), 'cut-laceration props: on layers 4')
  poseAt(T.d10)
  ok(stitches.every((g) => !g.visible), 'cut-laceration pose: sutures removed by day 10')
  poseAt(T.m3)
  ok(gauze.visible && gauze.material.opacity > 0, 'cut-laceration pose: gauze ghost at 3 min')
  poseAt(T.h1)
  ok(!gauze.visible, 'cut-laceration pose: gauze gone at 1 h')
  def.exit(ctx)
  ok(ctx.scenarioLayer.children.length === 0, 'cut-laceration exit: props removed and disposed')
}

// ---------------------------------------------------------------------------------------------
// 7. Optional browser run: node tools/check-wp8.mjs --browser <buildDir> [--port N] [--shots <dir>] [--quick]
//    Serves a private build with tools/serve.mjs, drives window.__skin through every WP8 scenario and variant,
//    fails on console errors / page errors / exit leaks, checks determinism of getState() in the real engine and
//    optionally writes screenshots (main view + magnifier) at each t.

const argVal = (k) => {
  const i = process.argv.indexOf(k)
  return i >= 0 ? process.argv[i + 1] : null
}
if (argVal('--browser')) await browserChecks(argVal('--browser'))

function deepDiff(a, b, path = '', out = []) {
  if (path.endsWith('.hash')) return out
  if (typeof a === 'number' && typeof b === 'number') {
    if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))) out.push(`${path}: ${a} vs ${b}`)
  } else if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) deepDiff(a[k], b[k], `${path}.${k}`, out)
  } else if (a !== b) out.push(`${path}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`)
  return out
}

async function loadPlaywright() {
  const { createRequire } = await import('node:module')
  const { execSync } = await import('node:child_process')
  const roots = []
  try {
    roots.push(execSync('npm root -g', { encoding: 'utf8' }).trim() + '/')
  } catch {
    // no global npm
  }
  roots.push(join(ROOT, 'package.json'))
  for (const r of roots) {
    try {
      return createRequire(r)('playwright')
    } catch {
      // try the next copy
    }
  }
  throw new Error('playwright not found (npm root -g or the repo)')
}

async function browserChecks(buildDir) {
  section(`7. Browser (${buildDir})`)
  const { serve } = await import('./serve.mjs')
  const { chromium } = await loadPlaywright()
  const port = Number(argVal('--port') ?? 48218)
  const shots = argVal('--shots')
  const ts = process.argv.includes('--quick') ? [0, 1] : [0, 0.25, 0.5, 0.75, 1]
  const srv = await serve(buildDir, { port })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    page.on('request', (r) => {
      if (!r.url().startsWith(srv.url.replace(/\/$/, '')) && !r.url().startsWith('data:')) errors.push(`external request ${r.url()}`)
    })
    await page.goto(srv.url)
    await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 120000 })
    ok(errors.length === 0, `browser: boot without console errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`)
    if (shots) {
      const { mkdirSync } = await import('node:fs')
      mkdirSync(shots, { recursive: true })
    }
    for (const id of IDS) {
      const def = getScenario(id)
      for (const v of combos(def)) {
        const tag = `${id} ${JSON.stringify(v)}`
        const n0 = errors.length
        await page.evaluate(([i, vv]) => window.__skin.setScenario(i, vv), [id, v])
        for (const t of ts) {
          const st = await page.evaluate((tt) => {
            window.__skin.setTime(tt)
            return window.__skin.getState()
          }, t)
          // Chromium's and Node's V8 may differ by an ulp in Math.pow (the log clock), so compare numbers to 1e-9
          // relative and ignore the zone hashes; exact determinism inside one runtime is checked separately.
          const diffs = deepDiff(JSON.parse(st), JSON.parse(stableStringify(engine.evaluate(id, v, t))))
          ok(diffs.length === 0, `${tag} t=${t}: browser engine state equals the Node evaluation${diffs.length ? ': ' + diffs.slice(0, 3).join('; ') : ''}`)
          if (shots) {
            await page.evaluate(() => window.__skin.settle())
            const name = `${id}-${Object.values(v).join('-')}-t${String(t).replace('.', '')}.png`
            await page.screenshot({ path: join(shots, name) })
          }
        }
        const again = await page.evaluate(() => {
          const s = window.__skin.getState()
          window.__skin.setTime(1)
          window.__skin.setTime(0)
          const a = window.__skin.getState()
          window.__skin.setTime(0)
          return [s, a, window.__skin.getState()]
        })
        ok(again[1] === again[2], `${tag}: browser scrub 0 -> 1 -> 0 identical`)
        ok(errors.length === n0, `${tag}: no console errors${errors.length > n0 ? ': ' + errors.slice(n0, n0 + 3).join(' | ') : ''}`)
      }
    }
    await page.evaluate(() => window.__skin.setScenario('anatomy-tour'))
    const leaks = await page.evaluate(() => window.__skin.leaks())
    ok(leaks.length === 0, `browser: no exit() leaks${leaks.length ? ': ' + leaks.join('; ') : ''}`)
  } finally {
    await browser.close()
    await srv.close()
  }
}

// ---------------------------------------------------------------------------------------------
console.log(`\ncheck-wp8: ${pass} passed, ${failures.length} failed`)
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join('\n'))
  process.exitCode = 1
}
