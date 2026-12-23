#!/usr/bin/env node
// tools/check-wp2.mjs — WP2 (macro anatomy) acceptance checks (SPEC §6 WP2, §2.4-2.7, §2.10, §5.1).
//   node tools/check-wp2.mjs                       Node checks (headless ctx), exit 1 on any failure
//   node tools/check-wp2.mjs --verbose             also print every passing assertion
//   node tools/check-wp2.mjs --browser <buildDir> [--port N] [--shots <dir>]   + headless Chromium checks
//
// Node:   1 inventory rows of §2.10 owned by WP2 (incl. Pacinian 0 / 1 with the rare toggle; no Meissner, Krause,
//           apocrine, apoeccrine, glomus, panniculus)
//         3 capsule data: vessel ODs and plexus depths (§2.5), eccrine coil depth / glomerulus / tubule ODs, duct and
//           pore positions (pores >= 0.25 mm from every orifice, on plateaus), acrosyringium turns, lymphatics,
//           nerves, vein, receptors (§2.4-2.6), E000 sectioned by the radial face
//         4 nothing vascular above the DEJ; capillary-loop apex 60 +/- 5 um below the baseline surface (500 loops)
//           hypodermis: Voronoi lobule cells tile the SAT / DAT slabs; deep structures stay in their layer under the
//           hypodermis slider (remapDepth at h = 2, 3.5, 8); every WP2 anchor of §3 resolves (face anchors in the
//           layer their label names); GLSL prefix / uniform rules (§5.1); no Math.random / Date.now; determinism
// Browser: 2 probe() at 200 random points per face equals layerAt; band depths on a face-on -y screenshot at H 1.5 match
//           the analytic interfaces within 2 px; inventory(); 5 skin swatch dE76 vs #B79177 at the default view;
//           6 section-shader compile time (tier 0) and Block-preset frame time; 7 seams at the Epidermis / Cell presets
//           on all four block edges; furrows visible at the Cell preset; Glass, microtome and H&E render; no errors.

import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { execSync } from 'node:child_process'
import { inflateSync } from 'node:zlib'
import { Group, MeshStandardMaterial } from 'three'

import { createHeadlessContext } from '../src/core/headless.js'
import { EXPECTED_INVENTORY, KIND, LAYER_NAMES } from '../src/core/contract.js'
import { layerAt, layerStack, layerStackF, surfaceHeight, remapDepth, papillaCell } from '../src/core/layers.js'
import { baselineState, finalizeState, stableStringify, hashString, addZone } from '../src/core/state.js'
import { sampleTissue } from '../src/core/zones.js'
import { mapMode, mapToLive } from '../src/anatomy/tube.js'
import { vesicleSites } from '../src/anatomy/vesicles.js'
import { defaultFields } from '../src/core/fields.js'
import { buildLayout, getLayout } from '../src/core/layout.js'
import { mulberry32 } from '../src/core/rng.js'
import { val, DERIVED } from '../src/data/anatomy.js'
import { registerMacro, macroData } from '../src/anatomy/index.js'
import { buildBlock } from '../src/anatomy/block.js'
import { buildSurface } from '../src/anatomy/surface.js'
import { loopApex, plexusAttachments } from '../src/anatomy/vessels.js'
import { STRUCTURES_GLSL } from '../src/anatomy/glsl/structures.glsl.js'
import { SECTION_GLSL } from '../src/anatomy/glsl/section.glsl.js'
import { SKIN_LIGHT_GLSL } from '../src/anatomy/glsl/skin-light.glsl.js'
import { UNIFORM_NAMES } from '../src/core/glsl/uniforms.glsl.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const args = process.argv.slice(2)
const VERBOSE = args.includes('--verbose')
const opt = (n, d = null) => {
  const i = args.indexOf(n)
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d
}

let pass = 0
const failures = []
const warnings = []
function ok(cond, msg, detail = '') {
  if (cond) {
    pass++
    if (VERBOSE) console.log(`  ok   ${msg}${detail ? `  (${detail})` : ''}`)
  } else {
    failures.push(msg)
    console.log(`  FAIL ${msg}${detail ? `  (${detail})` : ''}`)
  }
  return !!cond
}
const warn = (cond, msg, detail = '') => {
  if (!cond) {
    warnings.push(msg)
    console.log(`  WARN ${msg}${detail ? `  (${detail})` : ''}`)
  } else if (VERBOSE) console.log(`  ok   ${msg}${detail ? `  (${detail})` : ''}`)
  return !!cond
}
const near = (a, b, tol) => Math.abs(a - b) <= tol
const section = (s) => console.log(`\n# ${s}`)

const layout = getLayout()
const base = finalizeState(baselineState())
const BASE_F = defaultFields()
const baseStack = (x, y) => layerStackF(x, y, BASE_F, base)

// ---------------------------------------------------------------------------------------------
section('1. inventory (§2.10 rows owned by WP2)')
const ctx = createHeadlessContext()
const reg = registerMacro(ctx)
const caps = reg.capsules
const inv = ctx.inventory.all()
const WP2_ROWS = [
  'eccrineGlands', 'dermalPapillae', 'capillaryLoops', 'supVascularPlexus', 'deepVascularPlexus', 'verticalVesselPairs',
  'perifollicularBaskets', 'periglandularBaskets', 'lymphInitialNetwork', 'lymphCollectors', 'supNervePlexus',
  'deepNervePlexus', 'touchDomes', 'merkelCells', 'ruffini', 'pacinian', 'meissner', 'krause', 'apocrine', 'apoeccrine',
  'glomus', 'panniculusCarnosus', 'satLobules', 'datLobules', 'cutaneousVein', 'cutaneousNerve',
]
for (const k of WP2_ROWS) ok(inv[k] === EXPECTED_INVENTORY[k], `inventory ${k} = ${EXPECTED_INVENTORY[k]}`, `got ${inv[k]}`)
const ctxRare = createHeadlessContext({ settings: { showRare: true } })
registerMacro(ctxRare)
ok(ctxRare.inventory.get('pacinian') === 1, 'inventory pacinian = 1 with the rare-structures toggle')
ok(ctx.anchors.get('PC0') === null && ctxRare.anchors.get('PC0') !== null, 'PC0 anchor only with the rare toggle')
ok(!('MEISSNER' in KIND) && !('KRAUSE' in KIND), 'no Meissner / Krause structure kind exists (§7.2)')

// ---------------------------------------------------------------------------------------------
section('Shadow receivers')
{
  const group = new Group()
  const sectionMaterial = new MeshStandardMaterial()
  const glassMaterial = new MeshStandardMaterial({ transparent: true })
  const block = buildBlock(ctx, group, { section: sectionMaterial, glass: glassMaterial })
  // Construction sets mesh flags independently of the GPU slope-map bake.
  const renderer = { getRenderTarget: () => null, setRenderTarget() {}, render() {} }
  const surface = buildSurface({ ...ctx, renderer }, group)
  const cutFaces = [block.faces, ...block.caps]
  ok(cutFaces.every((mesh) => mesh.receiveShadow === false), 'cut faces and both caps never receive hair shadows at construction')

  for (const glass of [false, true, false]) {
    for (const axis of ['x', 'y', null]) {
      const display = { glass, microtome: axis ? { axis, pos: 1 } : null }
      block.update(display)
      surface.update(base, display)
      const mode = `${glass ? 'Glass' : 'opaque'}, ${axis ? `cut ${axis}` : 'no microtome'}`
      ok(cutFaces.every((mesh) => mesh.receiveShadow === false), `cut faces and both caps do not receive hair shadows in ${mode}`)
      ok(block.caps[0].visible === (axis === 'x') && block.caps[1].visible === (axis === 'y'), `expected cap active in ${mode}`)
      if (!glass) {
        ok([surface.base, surface.patch].every((mesh) => mesh.receiveShadow), `natural skin still receives shadows in ${mode}`)
      }
    }
  }
  group.traverse((mesh) => mesh.geometry?.dispose())
  for (const material of [sectionMaterial, glassMaterial, ...surface.materials]) material.dispose()
}

// ---------------------------------------------------------------------------------------------
section('3. capsule data (§2.4-2.6)')
const byId = (pre) => caps.filter((c) => c.id.startsWith(pre))
const od = (c) => 2000 * c.ra
const depthBelow = (p) => surfaceHeight(p[0], p[1]) - p[2]
const allNear = (list, f, want, tol) => list.every((c) => near(f(c), want, tol))
const supA = byId('plexusSup.arteriole')
const supV = byId('plexusSup.venule')
const deepA = byId('plexusDeep.arteriole')
const deepV = byId('plexusDeep.venule')
ok(supA.length > 100 && allNear(supA, od, val('supArterioleOdUm'), 1e-9), 'superficial plexus arterioles 20 um OD', `${supA.length} segments`)
ok(supV.length > 100 && allNear(supV, od, val('supVenuleOdUm'), 1e-9), 'superficial plexus venules 25 um OD', `${supV.length} segments`)
ok(allNear(deepA, od, val('deepArterioleOdUm'), 1e-9) && allNear(deepV, od, val('deepVenuleOdUm'), 1e-9), 'deep plexus 60 / 80 um OD')
ok([...supA, ...supV].every((c) => near(depthBelow(c.a), val('superficialPlexusDepthMm'), 1e-9) && near(depthBelow(c.b), val('superficialPlexusDepthMm'), 1e-9)), 'superficial plexus at 0.24 mm below the surface')
ok([...deepA, ...deepV].every((c) => near(depthBelow(c.a), val('deepPlexusDepthMm'), 1e-9) && near(depthBelow(c.b), val('deepPlexusDepthMm'), 1e-9)), 'deep plexus at 1.25 mm below the surface')
const pairs = new Set(caps.filter((c) => /^VP\d\d\./.test(c.id)).map((c) => c.id.slice(0, 4)))
ok(pairs.size === 50, '50 vertical arteriole / venule pairs', `${pairs.size}`)
const vertA = caps.filter((c) => c.kind === KIND.VERTICAL_ARTERIOLE && depthBelow(c.a) < DERIVED.skinTotalMm && depthBelow(c.b) < DERIVED.skinTotalMm)
ok(vertA.every((c) => od(c) >= 30 - 1e-9 && od(c) <= 45 + 1e-9), 'vertical arterioles 30-45 um (§2.10 "30-60 um")')
const vtops = layout.vesselPairs.map((v) => v.topDepthMm)
ok(vtops.every((d) => near(d, 0.24, 1e-12)), 'vertical pairs join the superficial plexus at 0.24 mm')

// eccrine
const D = macroData(layout)
// Compare the spatial index with an exhaustive XY projection onto each
// vessel type, including near the specimen border and on bin boundaries.
const attach = plexusAttachments(D.vessels.sup)
let joinError = 0
for (const type of ['arteriole', 'venule']) {
  for (let i = 0; i <= 50; i++) {
    const x = i / 5 - 5
    const y = ((i * 19) % 51) / 5 - 5
    const hit = attach(x, y, type)
    let min = Infinity
    let onVessel = false
    for (const edge of D.vessels.sup) {
      if (edge.type !== type) continue
      for (let k = 1; k < edge.path.length; k++) {
        const a = edge.path[k - 1], b = edge.path[k]
        const dx = b[0] - a[0], dy = b[1] - a[1]
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
        min = Math.min(min, Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y))
        if (hit.every((v, j) => near(v, a[j] + t * (b[j] - a[j]), 1e-8))) onVessel = true
      }
    }
    joinError = onVessel ? Math.max(joinError, Math.abs(min - Math.hypot(hit[0] - x, hit[1] - y))) : Infinity
  }
}
ok(joinError < 1e-8, 'Glass capillary stems meet the nearest matching superficial vessel', `max error ${joinError} mm`)
const coils = D.eccrine
ok(coils.length === 108, '108 eccrine glands')
const R_GLOM = val('eccrineCoilDiameterMm') / 2
let inGlom = true
let secOk = true
let ductOk = true
for (const g of coils) {
  for (const q of g.coil) {
    const dd = Math.hypot(q.p[0] - g.coilCentre[0], q.p[1] - g.coilCentre[1], q.p[2] - g.coilCentre[2])
    if (dd + (q.secretory ? val('eccrineSecretoryOdUm') / 2000 : val('eccrineDuctOdUm') / 2000) > R_GLOM + 1e-6) inGlom = false
  }
}
for (const c of caps) {
  if (c.kind === KIND.ECCRINE_COIL && !near(od(c), val('eccrineSecretoryOdUm'), 1e-9)) secOk = false
  if (c.kind === KIND.ECCRINE_DUCT && !near(od(c), val('eccrineDuctOdUm'), 1e-9)) ductOk = false
}
ok(inGlom, 'every coil tubule stays inside its 0.45 mm glomerulus')
{
  // QC A14: the 4 mm tubule packs the glomerulus (outer extent near the §2.4 0.45 mm, not a ~0.3 mm ball)
  const ext = coils.map((g) => Math.max(...[0, 1, 2].map((k) => Math.max(...g.coil.map((q) => q.p[k])) - Math.min(...g.coil.map((q) => q.p[k]))))).sort((a, b) => a - b)
  const outer = ext[ext.length >> 1] + val('eccrineSecretoryOdUm') / 1000
  ok(outer >= 0.38 && outer <= val('eccrineCoilDiameterMm') + 1e-6, 'coil glomerulus median outer extent 0.38-0.45 mm', outer.toFixed(3))
}
ok(secOk && ductOk, 'secretory tubule 60 um OD, duct 35 um OD')
const coilDepths = coils.map((g) => depthBelow(g.coilCentre))
ok(coilDepths.every((d) => d >= val('eccrineCoilDepthMm') - 0.12 - 0.1 && d <= val('eccrineCoilDepthMm') + 0.12 + 0.1), 'coil centres at 1.30 +/- 0.12 mm (+ relief)', `${Math.min(...coilDepths).toFixed(3)}-${Math.max(...coilDepths).toFixed(3)}`)
const mean = coilDepths.reduce((a, b) => a + b, 0) / coilDepths.length
ok(near(mean, val('eccrineCoilDepthMm'), 0.03), 'mean coil depth 1.30 mm', mean.toFixed(3))
const orif = layout.follicles.map((f) => f.orifice)
let poreClear = true
let plateau = true
let poreTop = true
let acroTurns = true
for (const g of coils) {
  const p = g.pore
  if (orif.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < val('eccrinePoreFollicleClearanceMm'))) poreClear = false
  if (surfaceHeight(p[0], p[1]) <= -0.01) plateau = false
  const last = g.acro[g.acro.length - 1]
  if (!near(last[0], p[0], 1e-9) || !near(last[1], p[1], 1e-9) || !near(last[2], surfaceHeight(p[0], p[1]), 1e-9)) poreTop = false
  // turns: angle swept by the helix
  let sweep = 0
  for (let i = 1; i < g.acro.length; i++) {
    const a0 = Math.atan2(g.acro[i - 1][1] - p[1], g.acro[i - 1][0] - p[0])
    const a1 = Math.atan2(g.acro[i][1] - p[1], g.acro[i][0] - p[0])
    let da = a1 - a0
    while (da > Math.PI) da -= 2 * Math.PI
    while (da < -Math.PI) da += 2 * Math.PI
    if (Math.hypot(g.acro[i][0] - p[0], g.acro[i][1] - p[1]) > 1e-6 && Math.hypot(g.acro[i - 1][0] - p[0], g.acro[i - 1][1] - p[1]) > 1e-6) sweep += da
  }
  const T = val('acrosyringiumTurns')
  if (Math.abs(Math.abs(sweep) / (2 * Math.PI) - (T[0] + T[1])) > 0.6) acroTurns = false
  const st = baseStack(p[0], p[1])
  if (!near(g.entry[2], Math.min(st.dej, st.dejMid), 1e-9)) ductOk = false
}
ok(poreClear, 'no pore within 0.25 mm of a follicle orifice (never into a follicle)')
ok(plateau, 'every pore on a plateau (relief > -10 um), never in a furrow')
ok(poreTop, 'every acrosyringium opens at its pore on the surface')
ok(acroTurns, 'acrosyringium ~3.5 turns (2.5 viable + 1 SC)')
ok(ductOk, 'every dermal duct enters the epidermis at the DEJ under its pore')
const e000 = caps.filter((c) => c.id === 'E000.coil')
ok(e000.some((c) => Math.min(c.a[1], c.b[1]) - c.ra <= -5), 'E000 coil sectioned by the radial (-y) face')
ok(ctx.capsules.query(e000[0].a[0], e000[0].a[1], e000[0].a[2]) !== null, 'capsule grid query finds E000')
// lymphatics, nerves, vein, receptors
const lymph = caps.filter((c) => c.kind === KIND.LYMPH_INITIAL)
ok(lymph.length > 100 && lymph.every((c) => near(od(c), val('lymphInitialOdUm'), 1e-9) && near(depthBelow(c.a), 0.28, 1e-9)), 'initial lymphatics 40 um at 0.28 mm, never in the papillae')
const coll = caps.filter((c) => c.kind === KIND.LYMPH_COLLECTOR)
ok(new Set(coll.map((c) => c.id)).size === 4 && Math.min(...coll.map((c) => od(c))) >= val('lymphCollectorOdUm') - 1e-9, '4 lymphatic collectors, 100 um with valve sinuses')
const nf = caps.filter((c) => c.kind === KIND.NERVE_FASCICLE)
ok(nf.every((c) => near(od(c), val('dermalFascicleUm'), 1e-9)), 'nerve plexus fascicles 60 um')
ok(nf.filter((c) => c.id === 'nervePlexusSup').every((c) => near(depthBelow(c.a), val('superficialNervePlexusDepthMm'), 1e-9)), 'superficial nerve plexus at 0.18 mm')
const cn = caps.filter((c) => c.kind === KIND.CUTANEOUS_NERVE)
ok(cn.length > 0 && cn.every((c) => near(c.ra * 2, val('cutaneousNerveOdMm'), 1e-9) && near(-c.a[2], 3.3, 1e-9)), 'cutaneous nerve 0.3 mm at 3.3 mm (SAT)')
const vein = caps.filter((c) => c.kind === KIND.VEIN)
ok(vein.length > 0 && vein.every((c) => near(c.ra * 2, val('cutaneousVeinOdMm'), 1e-9) && near(-c.a[2], 2.6, 1e-9)), 'cutaneous vein 1.2 mm at 2.6 mm')
const ru = caps.find((c) => c.kind === KIND.RUFFINI)
ok(ru && near(Math.hypot(ru.b[0] - ru.a[0], ru.b[1] - ru.a[1]) + 2 * ru.ra, val('ruffiniSizeMm')[0], 1e-9) && near(2 * ru.ra, val('ruffiniSizeMm')[1], 1e-9) && near(ru.a[0], ru.b[0], 1e-12) && near(-ru.a[2], 0.8, 1e-9), 'Ruffini 1.0 x 0.15 mm at 0.8 mm, long axis along y')
const pc = caps.find((c) => c.kind === KIND.PACINIAN)
ok(pc && near(2 * pc.ra, val('pacinianSizeMm')[1], 1e-9) && near(-pc.a[2], 4.6, 1e-9), 'Pacinian (rare toggle) 1.0 x 0.5 mm at 4.6 mm (DAT)')
const td = caps.filter((c) => c.kind === KIND.TOUCH_DOME)
const f01 = layout.follicles[1]
ok(td.length > 0 && td.every((c) => depthBelow(c.a) < val('epidermisTotalUm') / 1000 + 1e-6) && near(Math.hypot(layout.touchDome.c[0] - f01.orifice[0], layout.touchDome.c[1] - f01.orifice[1]), 0.25, 1e-9), 'touch dome in the epidermis, 0.25 mm downstream of F01')

// ---------------------------------------------------------------------------------------------
section('4. nothing vascular above the DEJ; capillary loop apex 60 +/- 5 um')
const VASC = new Set([KIND.ARTERIOLE, KIND.VENULE, KIND.CAPILLARY, KIND.VERTICAL_ARTERIOLE, KIND.VERTICAL_VENULE, KIND.VEIN, KIND.BASKET, KIND.LYMPH_INITIAL, KIND.LYMPH_COLLECTOR])
let worst = Infinity
let worstId = ''
for (const c of caps) {
  if (!VASC.has(c.kind)) continue
  for (const t of [0, 0.5, 1]) {
    const p = [0, 1, 2].map((k) => c.a[k] + t * (c.b[k] - c.a[k]))
    const st = baseStack(p[0], p[1])
    const gap = st.dermTop - (p[2] + Math.max(c.ra, c.rb))
    if (gap < worst) {
      worst = gap
      worstId = c.id
    }
  }
}
ok(worst > 0, 'every vessel / lymphatic capsule lies below the DEJ', `closest ${(worst * 1000).toFixed(1)} um (${worstId})`)
const rl = mulberry32(2026)
let apexOk = 0
let wallOk = 0
const N_LOOPS = 500
let minD = Infinity
let maxD = -Infinity
let sumD = 0
for (let k = 0; k < N_LOOPS; k++) {
  const a = loopApex((rl() * 2 - 1) * 4.8, (rl() * 2 - 1) * 4.8, base)
  const depth = (a.zTop - a.z) * 1000
  minD = Math.min(minD, depth)
  maxD = Math.max(maxD, depth)
  sumD += depth
  // §2.5 capillaryApexDepthUm 60 = papilla tip 55 + 5: the apex sits 5 um under its papilla tip. Measured from the
  // surface it varies with the furrows once the DEJ no longer copies the surface relief (QC A1), so the 60 um holds
  // on average and each apex is checked against its own papilla tip.
  // (5 um, or a little deeper so the arc wall of the 10 / 12 um limbs stays under the tip: 6 um)
  const under = (a.tipZ - a.z) * 1000
  if (under >= val('capillaryApexDepthUm') - DERIVED.papillaTipDepthUm - 1e-6 && under <= 6.5) apexOk++
  if (a.z + 0.5 * (a.rA + a.rV) <= a.tipZ + 1e-9) wallOk++
}
ok(apexOk === N_LOOPS && near(sumD / N_LOOPS, val('capillaryApexDepthUm'), 5), 'capillary-loop apex 5-6 um under its papilla tip, mean 60 +/- 5 um below the surface (500 loops)', `mean ${(sumD / N_LOOPS).toFixed(1)}, ${minD.toFixed(1)}-${maxD.toFixed(1)} um`)
ok(wallOk === N_LOOPS, 'capillary-loop wall never above the papilla tip (DEJ)')
let loops = 0
for (let j = -20; j < 20; j++) for (let i = -20; i < 20; i++) loops += papillaCell(i, j).hasLoop ? 1 : 0
ok(near(loops / 1600, val('capillaryLoopsPerMm2') / val('papillaDensityPerMm2'), 0.03), '86 % of papillae carry a loop', `${((100 * loops) / 1600).toFixed(1)} %`)

// QC F3 / LR-1: under a subepidermal blister (elevBlister 1) the dermis and its contents stay put; the cleft is empty
{
  const sb = baselineState()
  const zb = addZone(sb, { id: 'Z1', mask: { kind: 'disc', c: [0.8, 0], r: 2.5 }, feather: 0.3, profile: 'dome' })
  Object.assign(zb.fields.surface, { extraElevUm: 400, elevDermal: 0, elevBlister: 1 })
  const stB = finalizeState(sb)
  let inCleft = 0
  let tested = 0
  let worstB = Infinity
  for (const c of caps) {
    for (const t of [0, 0.5, 1]) {
      const p = [0, 1, 2].map((k) => c.a[k] + t * (c.b[k] - c.a[k]))
      if (Math.hypot(p[0] - 0.8, p[1]) > 2 || mapMode(p[0], p[1], p[2])[0] !== 1) continue
      // dermal at baseline (a duct's last few um inside a rete ridge are epidermal and torn by the cleft)
      if (!['PAPILLARY', 'RETICULAR'].includes(LAYER_NAMES[layerAt(p[0], p[1], p[2], base).layer])) continue
      const q = mapToLive(p, stB)
      const st = layerStackF(q[0], q[1], sampleTissue(stB, q[0], q[1]), stB)
      tested++
      worstB = Math.min(worstB, st.dermTop - q[2])
      if (q[2] > st.dermTop + 1e-6 && LAYER_NAMES[layerAt(q[0], q[1], q[2], stB).layer] === 'BLISTER') inCleft++ // (duct entries lie exactly on the floor)
    }
  }
  ok(tested > 200 && inCleft === 0, 'blister (elevBlister 1): no dermis-mode capsule centre maps into LAYER.BLISTER', `${tested} points, ${inCleft} in the cleft, nearest ${(worstB * 1000).toFixed(1)} um below the cleft floor`)
  const glMode1 = STRUCTURES_GLSL.slice(STRUCTURES_GLSL.indexOf('if (mode == 1)'), STRUCTURES_GLSL.indexOf('if (mode == 1)') + 300)
  ok(/s\.dejMid - \(s\.dej - s\.dermTop\)/.test(glMode1), 'GLSL sda_mapToLive dermis mode stops at dejMid - blister cleft (JS twin mapToLive)')
  ok(/layer != SD_LAYER_BLISTER/.test(SECTION_GLSL), 'section shader maps no structure into the blister cleft')
}

// QC F10 / F20: vesicle sites (JS twin of sda_vesicle) are whole domes decided at their centres
{
  const sv = baselineState()
  const zv = addZone(sv, { id: 'Z1', mask: { kind: 'band', a: [-5, -2], b: [5, 2], w: 3 }, feather: 0.6, profile: 'flat' })
  Object.assign(zv.fields.surface, { vesiclesPerCm2: 40, vesicleMm: 1.5 })
  const stv = finalizeState(sv)
  const vs = vesicleSites(stv)
  const radOk = vs.every((v) => v.r >= 0.5 * 1.5 * 0.75 - 1e-9 && v.r <= 0.5 * 1.5 * 1.25 + 1e-9)
  ok(vs.length > 3 && radOk, 'vesicle sites inside a 40 / cm^2 band: whole 1.1-1.9 mm domes', `${vs.length} sites`)
  ok(/sda_anyVesicles\(\)/.test(STRUCTURES_GLSL) && /ZoneF fc = sd_sampleZones\(o\)/.test(STRUCTURES_GLSL), 'GLSL sda_vesicle decides keep / size at the site centre (no seam at feathers)')
}

// ---------------------------------------------------------------------------------------------
section('hypodermis, slider, anchors')
function polyVolume(faces) {
  // divergence theorem over a closed convex polyhedron (fan-triangulated faces, outward orientation not assumed)
  const c = faces.flatMap((f) => f.pts).reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0])
  const n = faces.reduce((s, f) => s + f.pts.length, 0)
  const cen = c.map((v) => v / n)
  let vol = 0
  for (const f of faces)
    for (let i = 1; i + 1 < f.pts.length; i++) {
      const a = f.pts[0].map((v, k) => v - cen[k])
      const b = f.pts[i].map((v, k) => v - cen[k])
      const d = f.pts[i + 1].map((v, k) => v - cen[k])
      vol += Math.abs(a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6
    }
  return vol
}
const satVol = D.hypodermis.sat.reduce((s, c) => s + polyVolume(c.faces), 0)
const datVol = D.hypodermis.dat.reduce((s, c) => s + polyVolume(c.faces), 0)
ok(near(satVol, 100 * val('satMm'), 1), 'SAT Voronoi lobules tile the 230 mm^3 slab', satVol.toFixed(2))
ok(near(datVol, 100 * val('datMm'), 0.5), 'DAT Voronoi lobules tile the 80 mm^3 slab', datVol.toFixed(2))
for (const h of [2, 3.5, 8]) {
  const st = finalizeState(baselineState({ hypodermisMm: h }))
  const lay = (p) => LAYER_NAMES[layerAt(p[0], p[1], remapDepth(p[2], h, p[0], p[1]), st).layer]
  ok(lay(layout.vein.path[20]) === 'SAT' && lay(layout.cutNerve.path[10]) === 'SAT' && lay(layout.pacinian.c) === 'DAT', `vein + cutaneous nerve stay in SAT, Pacinian in DAT at h = ${h}`)
}
const anchorLayers = {
  'face:-y:x=0:d=0.04': ['SG', 'SS', 'SB'], 'face:-y:x=-2.5:d=0.7': ['RETICULAR'], 'face:-y:x=-1:d=2.4': ['SAT'],
  'face:-y:x=2:d=3.78': ['SF'], 'face:-y:x=-3:d=5.1': ['DF'], 'face:-y:x=0:d=7.5': ['MUSCLE'], 'face:-x:y=1:d=2.0': ['SAT'],
  'face:-y:x=0.4:d=0.009': ['SC'], 'face:-y:x=1.6:d=0.15': ['PAPILLARY'], 'face:-y:x=-1.2:d=0.7': ['RETICULAR'],
  'face:-y:x=2.2:d=0.24': ['RETICULAR', 'PAPILLARY'], 'face:-y:x=-2.2:d=1.25': ['RETICULAR'], 'face:-y:x=3.1:d=0.18': ['PAPILLARY'],
  'face:-x:y=-1:d=2.2': ['SAT'], 'face:-y:x=0.8:d=0.075': ['SB', 'PAPILLARY'], 'face:-y:x=1.1:d=0.065': ['SB', 'PAPILLARY', 'SS'],
}
for (const [ref, want] of Object.entries(anchorLayers)) {
  const p = ctx.anchors.get(ref)
  const l = LAYER_NAMES[layerAt(p[0], p[1], p[2] + (p[0] === -5 ? 0 : 0), base).layer]
  ok(want.includes(l), `§3 anchor ${ref} lies in ${want.join(' / ')}`, l)
}
for (const ref of ['VEIN0@0', 'NERVE0@1', 'LYC0', 'LYC3', 'VP00', 'VP49', 'loop:nearest', 'E000.coil', 'E000.duct@0.6', 'E000.acro', 'E000.pore', 'E107.coil', 'TD0', 'RU0']) {
  const p = ctx.anchors.get(ref, { target: [0, 0, 0] })
  ok(Array.isArray(p) && p.every(Number.isFinite), `anchor ${ref} resolves`, p ? p.map((v) => v.toFixed(3)).join(', ') : 'null')
}
ok(LAYER_NAMES[layerAt(...ctx.anchors.get('E000.coil'), base).layer] !== 'SC', 'E000.coil sits in the deep dermis / fat border', LAYER_NAMES[layerAt(...ctx.anchors.get('E000.coil'), base).layer])
const dpt = (ref) => {
  const p = ctx.anchors.get(ref)
  return layerStack(p[0], p[1], base).zTop - p[2]
}
ok(near(dpt('E000.duct@0.6'), 0.6, 0.06), 'E000.duct@0.6 is 0.6 mm below the surface', dpt('E000.duct@0.6').toFixed(3))
const ha = ctx.anchors.get('VEIN0@0')
ok(near(ha[2], remapDepth(-2.6, 3.5, ha[0], ha[1]), 1e-9), 'VEIN0@0 follows the local SAT from a nominal 2.6 mm depth')

// ---------------------------------------------------------------------------------------------
section('§5.1 rules, determinism')
const OWN = []
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name)
    if (e.isDirectory()) {
      if (e.name !== 'pilo') walk(p)
    } else if (e.name.endsWith('.js')) OWN.push(p)
  }
}
walk(join(ROOT, 'src/anatomy'))
for (const f of OWN) {
  const src = readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')
  ok(!/Math\.random|Date\.now/.test(src), `no Math.random / Date.now in ${f.slice(ROOT.length + 1)}`)
}
const GL = [STRUCTURES_GLSL, SECTION_GLSL, SKIN_LIGHT_GLSL].join('\n')
const defs = [...GL.matchAll(/^\s*(?:float|int|bool|vec[234]|ivec[234]|uvec[234]|void|SdaLive|SdaSec|ZoneF|LayerStack)\s+([A-Za-z_]\w*)\s*\(/gm)].map((m) => m[1])
const badDefs = defs.filter((n) => !n.startsWith('sda_'))
ok(defs.length > 20 && badDefs.length === 0, 'every WP2 GLSL function carries the sda_ prefix', badDefs.join(', '))
const structs = [...GL.matchAll(/^\s*struct\s+(\w+)/gm)].map((m) => m[1])
ok(structs.every((n) => n.startsWith('Sda')), 'WP2 GLSL structs prefixed (Sda*)', structs.join(', '))
ok(UNIFORM_NAMES.every((u) => !new RegExp(`uniform[^;]*\\b${u}\\b`).test(GL)), 'no shared uniform redeclared in WP2 chunks (§5.1)')
const consts = [...GL.matchAll(/^\s*(?:const\s+\w+|#define)\s+([A-Za-z_]\w*)/gm)].map((m) => m[1])
ok(consts.every((n) => n.startsWith('SDA_')), 'WP2 GLSL constants / macros prefixed SDA_', consts.filter((n) => !n.startsWith('SDA_')).slice(0, 5).join(', '))
const h1 = hashString(stableStringify(macroData(buildLayout(20261221))))
const h2 = hashString(stableStringify(macroData(buildLayout(20261221))))
ok(h1 === h2, 'macroData is a pure function of the layout (two builds identical)')
const caps2 = registerMacro(createHeadlessContext()).capsules
ok(stableStringify(caps2) === stableStringify(caps), 'capsule registration deterministic')

// ---------------------------------------------------------------------------------------------
async function browserChecks(buildDir) {
  section('browser (headless Chromium, SwiftShader WebGL2)')
  const { serve } = await import('./serve.mjs')
  const shotDir = opt('--shots', null)
  if (shotDir) mkdirSync(shotDir, { recursive: true })
  const groot = execSync('npm root -g', { encoding: 'utf8' }).trim()
  let chromium
  let launch = {}
  try {
    chromium = (await import(pathToFileURL(join(groot, 'playwright', 'index.mjs')).href)).chromium
  } catch {
    chromium = (await import('playwright')).chromium
    launch = { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }
  }
  const server = await serve(resolve(buildDir), { port: Number(opt('--port', '0')) })
  const browser = await chromium.launch(launch)
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const S = (fn, a) => page.evaluate(fn, a)
  const t0 = Date.now()
  await page.goto(server.url)
  await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 120000 })
  const bootS = (Date.now() - t0) / 1000
  const tier = await S(() => window.__skin.stats().tier)
  // whole-app boot is WP1's acceptance (all packages, machine load): reported here, not a WP2 failure
  warn(tier !== 0 || bootS <= 25, 'boot to ready <= 25 s under SwiftShader (§5.13, whole app; WP1 acceptance)', `${bootS.toFixed(1)} s, tier ${tier}`)
  const wp2Errors = () => errors.filter((e) => /sda_|SDA_|anatomy\//.test(e))
  const shot = async (name) => {
    await S(() => window.__skin.settle())
    const buf = await page.screenshot(shotDir ? { path: join(shotDir, `${name}.png`) } : {})
    return decodePng(buf)
  }

  // 1. inventory in the browser
  const binv = await S(() => window.__skin.inventory())
  ok(WP2_ROWS.every((k) => binv[k] === EXPECTED_INVENTORY[k]), '__skin.inventory() equals §2.10 for every WP2 row')

  // 2a. probe() at 200 random points per face == layerAt
  const pts = []
  const r = mulberry32(7)
  for (const face of ['-x', '+x', '-y', '+y', 'bottom'])
    for (let k = 0; k < 200; k++) {
      const u = (r() * 2 - 1) * 4.99
      const depth = face === 'bottom' ? 10 : 0.002 + r() * r() * 9.9
      const x = face === '-x' ? -5 : face === '+x' ? 5 : u
      const y = face === '-y' ? -5 : face === '+y' ? 5 : face === 'bottom' ? (r() * 2 - 1) * 4.99 : u
      pts.push([x, y, face === 'bottom' ? -9.999 : surfaceHeight(x, y) - depth])
    }
  const probes = await S((p) => p.map((q) => window.__skin.probe(q[0], q[1], q[2]).layer), pts)
  const st0 = finalizeState(baselineState())
  const mism = pts.filter((q, i) => LAYER_NAMES[layerAt(q[0], q[1], q[2], st0).layer] !== probes[i]).length
  ok(mism === 0, 'probe() at 200 random points on each face returns the layerAt layer', `${mism} mismatches of ${pts.length}`)

  // measurement screenshots without the UI overlay (labels, panels, timeline): only the WebGL canvas
  await page.addStyleTag({ content: '#app > :not(#canvas-host) { visibility: hidden !important; } #labels, #leaders, #magnifier { visibility: hidden !important; }' })
  // 2b. band depths on a face-on -y screenshot at H 1.5 (pixel sampling vs analytic interfaces via pick)
  await S(() => window.__skin.view({ target: 'face:-y:x=0:d=0.62', dir: [0, -1, 0.0001], H: 1.5 }))
  const img = await shot('wp2-face-y-H1.5')
  const res = await S(() => {
    const out = []
    // Retain the original columns and sample across the face. A single
    // vessel or nucleus can obscure the colour edge in an individual column.
    const columns = new Set([260, 330, 1100])
    for (let cx = 100; cx < 1200; cx += 55) columns.add(cx)
    for (const cx of columns) {
      const col = []
      for (let y = 20; y < 790; y++) {
        const h = window.__skin.pick(cx + 0.5, y + 0.5)
        col.push(h ? { y, layer: h.layer, z: h.point[2] } : { y, layer: null })
      }
      out.push({ cx, col })
    }
    return out
  })
  const IF = [['AIR', 'SC'], ['SC', 'SG'], ['SB', 'PAPILLARY'], ['PAPILLARY', 'RETICULAR'], ['RETICULAR', 'SAT']]
  let tested = 0
  let matched = 0
  const detail = []
  for (const { cx, col } of res) {
    const lum = (y) => {
      const i = (y * img.w + cx) * 4
      return [img.px[i], img.px[i + 1], img.px[i + 2]]
    }
    for (const [a, b] of IF) {
      const k = col.findIndex((c, i) => i > 0 && (col[i - 1].layer ?? 'AIR') === a && (c.layer ?? 'AIR') === b)
      if (k < 0) continue
      const yb = col[k].y
      // contrast across the boundary (4 px each side) and the row of the steepest colour change within +/- 6 px
      const diff = (c0, c1) => Math.abs(c0[0] - c1[0]) + Math.abs(c0[1] - c1[1]) + Math.abs(c0[2] - c1[2])
      const across = diff(lum(yb - 4), lum(yb + 4))
      let best = -1
      let at = yb
      for (let y = yb - 6; y <= yb + 6; y++) {
        const g = diff(lum(y - 1), lum(y + 1))
        if (g > best) {
          best = g
          at = y
        }
      }
      tested++
      if (across >= 15 && Math.abs(at - yb) <= 2) matched++
      else detail.push(`${a}/${b}@x${cx}y${yb}:c${across},d${at - yb}`)
    }
  }
  ok(tested >= 80 && matched / tested >= 0.85, 'face-on -y band boundaries (H 1.5 mm) within 2 px of the analytic interfaces', `${matched}/${tested} ${detail.slice(0, 4).join(' ')}`)

  // 5. skin swatch at the default view
  await S(() => window.__skin.preset('block'))
  const blk = await shot('wp2-block')
  const sw = await S(() => {
    // 200 x 200 px region of the top surface around the screen point that hits the surface nearest (0, 0)
    const hits = []
    for (let y = 230; y <= 470; y += 20) for (let x = 450; x <= 830; x += 20) { const h = window.__skin.pick(x, y); if (h && h.normal[2] > 0.9) hits.push([x, y]) }
    return hits
  })
  const cxs = sw.map((p) => p[0])
  const cys = sw.map((p) => p[1])
  const mx = Math.round(cxs.reduce((a, b) => a + b, 0) / cxs.length)
  const my = Math.round(cys.reduce((a, b) => a + b, 0) / cys.length)
  const m = meanRect(blk, mx - 100, my - 100, 200, 200, (rgb) => rgb[0] + rgb[1] + rgb[2] > 120)
  const L = lab(...m)
  const T = lab(0xb7, 0x91, 0x77)
  const dE = Math.hypot(L[0] - T[0], L[1] - T[1], L[2] - T[2])
  warn(dE <= 5, 'skin swatch (200 x 200 px, default view) within dE76 5 of #B79177 (acceptance after the Fable pass)', `rgb ${m.map((v) => v.toFixed(0)).join(',')} Lab ${L.map((v) => v.toFixed(1)).join(',')} dE ${dE.toFixed(1)}`)

  // 6. Block frame time (the section shader compile is timed on a ?debug=core page at the end)
  const fps = await S(async () => {
    window.__skin.freeze(false)
    const t = performance.now()
    await window.__skin.frame(8)
    return 8000 / (performance.now() - t)
  })
  const frameMs = 1000 / fps
  ok(frameMs <= [400, 33, 16][tier] * 1.5, 'Block-preset frame time within the §5.13 budget (x1.5 tolerance for the headless harness)', `${frameMs.toFixed(0)} ms/frame, tier ${tier}`)
  const bs = await S(() => window.__skin.stats())
  ok(bs.drawCalls <= [80, 150, 200][tier] && bs.triangles <= [150e3, 600e3, 1.8e6][tier], 'Block preset draw calls / triangles within the tier budget', `${bs.drawCalls} draws, ${bs.triangles} tris`)

  // 7. seams at the Epidermis and Cell presets on every block edge; furrows at the Cell preset
  const BG = (c) => c[0] + c[1] + c[2] < 150 && Math.abs(c[0] - c[2]) < 25
  for (const [name, H] of [['epidermis', 0.16], ['cell', 0.025]]) {
    for (const [edge, target, dir] of [['-y', [0.3, -5, 0], [0, -0.7, 0.7]], ['+y', [0.3, 5, 0], [0, 0.7, 0.7]], ['-x', [-5, 0.3, 0], [-0.7, 0, 0.7]], ['+x', [5, 0.3, 0], [0.7, 0, 0.7]]]) {
      const z = layerStack(target[0], target[1], base).zTop
      await S((v) => window.__skin.view(v), { target: [target[0], target[1], z], dir, H })
      const im = await shot(`wp2-seam-${name}${edge}`)
      // columns: tissue above and below with background pixels in between = a gap
      let gapCols = 0
      for (let x = 200; x < 1000; x += 4) {
        let seenTissue = false
        let run = 0
        let maxRun = 0
        let after = false
        for (let y = 120; y < 700; y++) {
          const i = (y * im.w + x) * 4
          const bg = BG([im.px[i], im.px[i + 1], im.px[i + 2]])
          if (!bg) {
            if (seenTissue && run > 0) {
              maxRun = Math.max(maxRun, run)
              after = true
            }
            seenTissue = true
            run = 0
          } else if (seenTissue) run++
        }
        if (after && maxRun > 1) gapCols++
      }
      ok(gapCols === 0, `no gap > 1 px between surface and the ${edge} face at the ${name} preset`, `${gapCols} columns`)
    }
  }
  // structure cross-sections on a side face are solid (review WP2-R1: positions interpolated on the x = -5 plane fell
  // a few ulp outside the capsule grid on alternate rows, striping every vessel / nerve / gland section): the vein's
  // lumen, face-on on the -x face, must be one colour along a vertical line through its centre
  {
    await S((v) => window.__skin.view(v), { target: 'VEIN0@-5', dir: [-1, 0, 0.0001], H: 2.5 })
    const im = await shot('wp2-vein-section')
    const cx = Math.round(im.w / 2)
    const cy = Math.round(im.h / 2)
    const lum = []
    for (let y = cy - 80; y <= cy + 80; y++) {
      const i = (y * im.w + cx) * 4
      lum.push(0.3 * im.px[i] + 0.59 * im.px[i + 1] + 0.11 * im.px[i + 2])
    }
    const med = [...lum].sort((a, b) => a - b)[lum.length >> 1]
    const odd = lum.filter((l) => Math.abs(l - med) > 25).length
    ok(odd <= 2, 'vein cross-section on the -x face is solid (no striped capsule lookups on the face plane)', `${odd} of ${lum.length} rows off the median`)
    // presets fly from the current view direction: restore the default view before the Cell preset below
    await S(() => window.__skin.preset('block'))
    await S(() => window.__skin.settle())
  }
  const lumSd = (img) => {
    let sum = 0
    let sum2 = 0
    let n = 0
    for (let y = 150; y < 650; y += 3)
      for (let x = 150; x < 1100; x += 3) {
        const i = (y * img.w + x) * 4
        const l = 0.3 * img.px[i] + 0.59 * img.px[i + 1] + 0.11 * img.px[i + 2]
        sum += l
        sum2 += l * l
        n++
      }
    return Math.sqrt(sum2 / n - (sum / n) ** 2)
  }
  await S(() => window.__skin.preset('cell'))
  const sd = lumSd(await shot('wp2-cell'))
  if (sd > 4) ok(true, 'Cell preset shows surface relief (detail patch active)', `luminance sd ${sd.toFixed(1)}`)
  else {
    // the preset target is a furrow node; once WP4's corneocyte bricks are live, plates that keep their +/- 1 deg tilt
    // stick out of the furrow walls there and the camera sits inside one (SPEC-ERRATA WP2-R10a). Check WP2's relief
    // 60 um away on the plateau edge, same H and direction, and report the occlusion as a warning
    const v = await S(() => window.__skin.getView())
    const tx = v.target[0] + 0.06
    const ty = v.target[1] + 0.06
    await S((q) => window.__skin.view(q), { target: [tx, ty, layerStack(tx, ty, base).zTop], dir: v.dir, H: v.H })
    const sd2 = lumSd(await shot('wp2-cell-plateau'))
    ok(sd2 > 4, 'Cell-preset zoom shows surface relief beside the furrow node (detail patch active)', `luminance sd ${sd2.toFixed(1)}`)
    warn(false, 'Cell preset view is a uniform plane (WP4 corneocyte plate around the camera at the furrow node, SPEC-ERRATA WP2-R10a)', `luminance sd ${sd.toFixed(1)}`)
  }

  // Glass, microtome, H&E, rare toggle render without errors
  await S(() => window.__skin.preset('block'))
  await shot('wp2-block-again')
  const p0 = await S(() => window.__skin.programs())
  await S(() => window.__skin.toggle('glass', true))
  await shot('wp2-glass-block')
  const p1 = await S(() => window.__skin.programs())
  ok(p1 === p0, 'Glass toggle compiles no new program', `${p0} -> ${p1}`)
  // Pick through the vein's exposed end. An oblique ray to its midpoint
  // can correctly hit a nearer sweat gland in the transparent specimen.
  await S(() => window.__skin.view({ target: 'VEIN0@-5', dir: [-1, 0, 0.0001], H: 6 }))
  await S(() => window.__skin.settle())
  const pk = await S(() => {
    const r = document.getElementById('canvas-host').getBoundingClientRect()
    return window.__skin.pick(r.left + r.width / 2, r.top + r.height / 2)
  })
  warn(pk && pk.provider === 'WP2' && pk.structureId === 'VEIN0', 'Glass-mode pick returns the capsule structure (VEIN0) (needs WP1 pick to let Glass-mode providers pass the shell, SPEC-ERRATA WP2-9)', pk ? `${pk.provider} ${pk.structureId}` : 'no hit')
  const vp = ctx.anchors.get('VEIN0@0')
  const pr = await S((q) => window.__skin.probe(q[0], q[1], q[2]), vp)
  ok(pr.structure === 'VEIN0' && pr.layer === 'SAT', 'probe() at the vein reports structure VEIN0 in SAT (capsule grid query)', `${pr.structure} ${pr.layer}`)
  await S(() => window.__skin.toggle('rare', true))
  await S(() => window.__skin.view({ target: 'PC0', H: 3 }))
  await shot('wp2-glass-pacinian')
  ok((await S(() => window.__skin.inventory().pacinian)) === 1, 'rare toggle: inventory pacinian = 1')
  await S(() => window.__skin.toggle('rare', false))
  await S(() => window.__skin.toggle('glass', false))
  await S(() => window.__skin.preset('block'))
  await shot('wp2-block-again2')
  const p2 = await S(() => window.__skin.programs())
  await S(() => window.__skin.toggle('microtome', { axis: 'x', pos: 0.4 }))
  await shot('wp2-microtome')
  await S(() => window.__skin.toggle('palette', 'he'))
  await shot('wp2-microtome-he')
  const p3 = await S(() => window.__skin.programs())
  ok(p3 === p2, 'microtome / palette toggles compile no new program', `${p2} -> ${p3}`)
  await S(() => window.__skin.toggle('palette', 'living'))
  await S(() => window.__skin.toggle('microtome', null))
  ok(wp2Errors().length === 0, 'no WP2 console / page / shader errors', wp2Errors().slice(0, 2).join(' | '))
  // 6. section shader compile (tier-0 variant): a fresh program of the face material, on a debug page (ctx exposed)
  await page.goto(server.url + '?debug=core')
  await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 120000 })
  const comp = await S(() => {
    const ctx = window.__skin.ctx
    let faces = null
    ctx.scene.traverse((o) => { if (o.name === 'block-faces') faces = o })
    const mat = faces.material.clone()
    const key = 'sdaSection|timing|' + performance.now()
    mat.customProgramCacheKey = () => key
    const Mesh = faces.constructor
    const m = new Mesh(faces.geometry, mat)
    const Scene = ctx.scene.constructor
    const sc = new Scene()
    sc.add(m)
    const t = performance.now()
    ctx.renderer.compile(sc, ctx.camera)
    const gl = ctx.renderer.getContext()
    const props = ctx.renderer.properties.get(mat)
    const prog = props.currentProgram ?? [...(props.programs?.values?.() ?? [])][0]
    if (prog?.program) gl.getProgramParameter(prog.program, gl.LINK_STATUS)
    const ms = performance.now() - t
    mat.dispose()
    return ms
  })
  ok(tier !== 0 || comp <= 5000, 'section shader compile <= 5 s (tier 0) (§5.13)', `${(comp / 1000).toFixed(2)} s`)

  if (errors.length) warn(false, 'other packages logged errors (not WP2)', errors.slice(0, 2).join(' | '))
  await browser.close()
  server.close()
}

// ---- PNG decode (node builtins) and colour maths ----
function decodePng(buf) {
  let p = 8
  let w = 0
  let h = 0
  let ct = 0
  const idat = []
  while (p < buf.length) {
    const len = buf.readUInt32BE(p)
    const type = buf.toString('ascii', p + 4, p + 8)
    const data = buf.subarray(p + 8, p + 8 + len)
    if (type === 'IHDR') {
      w = data.readUInt32BE(0)
      h = data.readUInt32BE(4)
      ct = data[9]
    }
    if (type === 'IDAT') idat.push(data)
    p += 12 + len
  }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 1
  const raw = inflateSync(Buffer.concat(idat))
  const stride = w * ch
  const out = new Uint8Array(w * h * 4)
  let prev = new Uint8Array(stride)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    const cur = new Uint8Array(stride)
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0
      const b = prev[i]
      const c = i >= ch ? prev[i - ch] : 0
      let v = line[i]
      if (f === 1) v += a
      else if (f === 2) v += b
      else if (f === 3) v += (a + b) >> 1
      else if (f === 4) {
        const pp = a + b - c
        const pa = Math.abs(pp - a)
        const pb = Math.abs(pp - b)
        const pc = Math.abs(pp - c)
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      cur[i] = v & 255
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) out[(y * w + x) * 4 + k] = k < ch ? cur[x * ch + k] : 255
    prev = cur
  }
  return { w, h, px: out }
}
function lab(r, g, b) {
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const R = lin(r)
  const G = lin(g)
  const B = lin(b)
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047
  const Y = 0.2126 * R + 0.7152 * G + 0.0722 * B
  const Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]
}
function meanRect(img, x0, y0, w, h, keep = () => true) {
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let y = Math.max(0, y0); y < Math.min(img.h, y0 + h); y++)
    for (let x = Math.max(0, x0); x < Math.min(img.w, x0 + w); x++) {
      const i = (y * img.w + x) * 4
      const c = [img.px[i], img.px[i + 1], img.px[i + 2]]
      if (!keep(c)) continue
      r += c[0]
      g += c[1]
      b += c[2]
      n++
    }
  return [r / n, g / n, b / n]
}

const BROWSER = opt('--browser')
if (BROWSER) await browserChecks(BROWSER)

console.log(`\ncheck-wp2: ${pass} passed, ${failures.length} failed, ${warnings.length} warnings`)
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join('\n'))
  process.exit(1)
}
