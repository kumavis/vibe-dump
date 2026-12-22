// src/scenarios/cut-incision.js — WP8. Paper-cut-depth incision (SPEC §4.3.2, wounds §2 B, §7 B).
// A 0.35 mm V cut (kerf 0.04 mm) along x through F01's orifice: epidermis, papillary dermis with its capillary
// loops, the superficial vascular plexus (0.24 mm) and the top of the reticular dermis. It beads with blood,
// clots, is bridged by epithelium in ~36 h and leaves a narrow scar that never regains full strength. F01 is split
// lengthwise above its bulge (not transected), so it keeps its hair.

import {
  MIN, HOUR, DAY, DIRECTION_VARIANT, isAlong, cutPath, cutFaceRef, cutFaceDir, view, applyTracks,
  derivedZone, woundBandMask, scarBandMask, raise, track, r4, REPAIR, tensileGauge, emitter, pushActive, PK, phase,
  registerLabels, removeAll, publishCutAnchors, cutFollicles, carryForward } from './cut-shared.js'
import { clamp } from '../core/timeline-math.js'
import { getLayout } from '../core/layout.js'
import { closestOnPath } from '../core/wound.js'

const LAYOUT = getLayout()
const F01 = LAYOUT.follicles.find((f) => f.id === 'F01')
const DEPTH_MM = 0.35 // §4.3.2
const KERF_MM = 0.04 // §4.3.2 (paper-cut kerf, wounds §2 B, conf. L)
const GAPE_MM = { 'along-arm': 0.15, 'around-arm': 0.05 } // §4.3.2 (wounds §2 B)
const HALO_EXTRA_MM = 2 // §4.3.2 "woundBand(2 mm)"
const SCAR_W_MM = 0.15 // §4.3.2 "scar band 0.15 mm"

const T = {
  s8: 8, m3: 3 * MIN, m10: 10 * MIN, h2: 2 * HOUR, h24: 24 * HOUR, h36: 36 * HOUR, d2: 2 * DAY, d5: 5 * DAY,
  d10: 10 * DAY, d30: 30 * DAY, d90: 90 * DAY, d365: 365 * DAY,
}

/** The path's fixed coordinate: along-arm y = F01.orifice.y; around-arm x = F01.orifice.x (SPEC-ERRATA WP8-3). */
const coordOf = (variants) => (isAlong(variants) ? F01.orifice[1] : F01.orifice[0])

function wound(variants) {
  return { kind: 'incision', ...cutPath(variants, coordOf(variants)), depthMm: DEPTH_MM, widthMm: KERF_MM, gapeMm: GAPE_MM[variants.direction] ?? GAPE_MM['along-arm'], profile: 'V' }
}

// Follicles the cut crosses below their bulge lose their hair permanently (WP8 acceptance). Pure geometry on the
// fixed layout; computed once per direction.
const TRANSECTED = {}
function transected(variants) {
  const key = variants.direction
  if (!TRANSECTED[key]) TRANSECTED[key] = cutFollicles(getLayout(), wound(variants)).filter((f) => f.transected).map((f) => f.id)
  return TRANSECTED[key]
}

const Z0_TRACKS = {
  'wound.gape': 1,
  'wound.bleed': [[0, 0], [T.s8, 0.6], [REPAIR.bleedStopIncisionSec, 0.2], [T.m10, 0]], // stops in minutes (robbins)
  'wound.clot': [[0, 0], [T.s8, 0], [T.m3, 0.6], [T.m10, 1]],
  'wound.retract': [[0, 0], [T.m3, 0], [T.m10, 0.2], [T.h2, 0.4]], // retraction over 30 min - hours (wounds §4.1)
  'wound.crust': [[0, 0], [T.h2, 0], [T.h24, 1], [T.d5, 1], [T.d10, 0]], // hairline crust; lifting at 5 d, gone at 10 d
  'wound.crustUm': [[0, 0], [T.h2, 0], [T.h24, 60]],
  // epithelial tongues from both walls from ~18 h; bridge complete at 36 h (robbins: incisionBridgeH)
  'wound.reepi': [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.h24, 0.5], [REPAIR.bridgeSec, 1]],
  'wound.angiogenesis': [[0, 0], [T.h24, 0], [REPAIR.angiogenesisPeakSec, 0.6], [T.d10, 0.5], [T.d30, 0.2], [T.d365, 0]],
  // cells across the narrow gap from day 4-5 (robbins granulationOnsetD); minimal, but it is what fills the cleft until
  // the scar matures (SPEC-ERRATA WP8-4)
  'wound.granulation': [[0, 0], [3 * DAY, 0], [T.d5, 0.5], [T.d10, 1]],
  'wound.collagen': [[0, 0], [T.d2, 0], [T.d5, 0.3], [T.d10, 0.6], [T.d30, 0.8], [T.d365, 1]],
  'wound.typeIII': [[0, REPAIR.collagenIIIAdult], [T.d2, REPAIR.collagenIIIAdult], [T.d5, REPAIR.collagenIIIEarly], [T.d30, 0.25], [T.d365, REPAIR.collagenIIIAdult]],
  'wound.maturity': [[0, 0], [T.d10, 0], [T.d30, 0.3], [T.d365, 1]],
  // §4.3.2 points (10 d 0.08, 30 d 0.3, 365 d 0.78) on the §2.8 tensileStrength curve (7 d 0.05, 21 d 0.2, 90 d 0.7;
  // robbins, levenson1965), as cut-laceration uses it: without the 90 d point the smoothstep held 30-31 % from 30 to
  // 60 d and read 34 % at 3 months against the laceration's 70 % (QC CUT-05)
  'wound.tensile': [[0, 0], ...REPAIR.tensilePairs.filter(([t]) => t < T.d10), [T.d10, 0.08], ...REPAIR.tensilePairs.filter(([t]) => t > T.d10 && t < T.d30), [T.d30, 0.3], ...REPAIR.tensilePairs.filter(([t]) => t > T.d30 && t < T.d365), [T.d365, 0.78]],
}

const HALO_TRACKS = {
  'surface.erythema': [[0, 0], [T.m10, 0], [T.h2, 0.3], [T.h24, 0.3], [T.d5, 0.15], [T.d10, 0.05], [T.d30, 0]],
  'dermis.edema': [[0, 0], [T.m10, 0], [T.h2, 0.2], [T.h36, 0.2], [T.d5, 0]],
  'vessels.leak': [[0, 0], [T.m10, 0], [T.h2, 0.3], [T.h36, 0.2], [T.d5, 0]],
  'dermis.infiltrate.neut': [[0, 0], [T.m10, 0], [T.h2, 0.4], [T.h24, 1], [T.h36, 0.4], [T.d5, 0.1], [T.d10, 0]],
  'dermis.infiltrate.macro': [[0, 0], [T.h2, 0], [T.h24, 0.3], [T.h36, 0.8], [REPAIR.macrophagePeakSec, 1], [T.d10, 0.3], [T.d30, 0]],
}

// The scar of a 0.35 mm cut is the cleft itself: the wound model's SCAR fill class replaces the V cavity (papillary
// and upper reticular dermis, wounds §7 B "narrow scar band ... 0.1-0.2 mm wide"). The zone leaves dermis.scar and
// dermis.elastic shade the WHOLE dermal column of the band (1.2 mm, to the fat; zone fields have no depth), which drew
// a paper cut scarring the full dermis, 3.5 x too deep (QC CUT-02, true scale). So the band zone only flattens the
// rete over the scar and pales the surface line; the §4.3.2 'scar 1, elastic 0.3' lives in the cleft's SCAR class.
const SCAR_TRACKS = {
  'dej.flatten': [[0, 0], [T.d5, 0], [T.d30, 1]], // no papillae over the band from 30 d (§4.3.2)
  'surface.pallor': [[0, 0], [T.d90, 0], [T.d365, 0.1]], // "barely visible pale line" (wounds §4.4: whiter than skin)
}
const SCAR_ERYTHEMA = [[0, 0], [T.d5, 0], [T.d10, 0.4], [T.d30, 0.25], [T.d90, 0.1], [T.d365, 0]] // pink line, fading

function update(state, sec, env, variants) {
  const w = wound(variants)
  state.wound = w
  state.overlays.rstl = true
  const z0 = state.zones[0]
  applyTracks(z0.fields, Z0_TRACKS, sec)
  // F01's infundibulum (and any pore in the cleft) seeds an island from the reepi onset, growing at the under-crust
  // speed (wounds §4.3; winter1962), never wider than the cleft
  const hw0 = 0.5 * (w.widthMm + w.gapeMm)
  const days = Math.max(0, (sec - REPAIR.reepiOnsetSec) / DAY)
  z0.fields.wound.islandMm = r4(clamp(REPAIR.reepiDryMmPerDay * days, 0, hw0))

  const halo = derivedZone(state, { id: 'Z1', label: 'Inflamed margin', mask: woundBandMask(HALO_EXTRA_MM), feather: 0.6 }, z0.fields)
  applyTracks(halo.fields, HALO_TRACKS, sec)

  const scar = derivedZone(state, { id: 'Z2', label: 'Scar band', mask: scarBandMask(w, SCAR_W_MM), feather: 0.04 }, halo.fields)
  applyTracks(scar.fields, SCAR_TRACKS, sec)
  raise(scar.fields, 'surface.erythema', track(sec, SCAR_ERYTHEMA))

  const cut = transected(variants)
  if (cut.length) {
    // a slanted follicle cut below its bulge usually has its orifice beside the scar line, not on it: only its hair
    // goes, so a small orifice disc copies whatever zone the orifice sits in (margin or scar) and drops the hair
    const inScar = (id) => {
      const o = LAYOUT.follicles.find((f) => f.id === id).orifice
      return closestOnPath(o[0], o[1], w).u < SCAR_W_MM / 2
    }
    const groups = [[cut.filter((id) => !inScar(id)), halo.fields], [cut.filter(inScar), scar.fields]]
    let zi = 3
    for (const [ids, base] of groups) {
      if (!ids.length) continue
      const lost = derivedZone(state, { id: `Z${zi++}`, label: 'Transected follicles', mask: { kind: 'follicles', ids, r: 0.05 }, feather: 0.02 }, base)
      lost.fields.hair.present = 0
    }
  }

  state.gauges.push(tensileGauge(z0.fields.wound.tensile))

  const f = z0.fields.wound
  const p = state.particles
  pushActive(p, sec, emitter(PK.RBC_FLOW, { kind: 'wound' }, f.bleed, 21, 0, T.m10))
  pushActive(p, sec, emitter(PK.PLATELET, { kind: 'wound' }, f.bleed > 0 || f.clot < 1 ? 1 - f.clot * 0.5 : 0, 22, T.s8, T.m10))
  pushActive(p, sec, emitter(PK.NEUTROPHIL_CRAWL, { kind: 'wound' }, halo.fields.dermis.infiltrate.neut, 23, T.h2, T.d10))
  pushActive(p, sec, emitter(PK.MACROPHAGE_CRAWL, { kind: 'wound' }, halo.fields.dermis.infiltrate.macro, 24, T.h24, T.d30))
  pushActive(p, sec, emitter(PK.KERATINOCYTE_CRAWL, { kind: 'wound' }, f.reepi < 1 ? REPAIR.reepiDryMmPerDay : 0, 25, REPAIR.reepiOnsetSec, REPAIR.bridgeSec))
  state.props = { transected: [...cut], splitFollicle: 'F01' }
}

function keyframes(variants) {
  const c = coordOf(variants)
  const hw = (d) => 0.5 * (KERF_MM + (GAPE_MM[variants.direction] ?? GAPE_MM['along-arm'])) * (1 - d / DEPTH_MM)
  const main = view(cutFaceRef(variants, c, 0.3), cutFaceDir(variants, 0.6, 0.4), 2.5)
  // §4.3.2: magnifier on the wound edge at d 0.15
  const edge = view(cutFaceRef(variants, c, 0.15, -hw(0.15)), cutFaceDir(variants, 0.3, 0.25), 0.4)
  const seam = (d, H) => view(cutFaceRef(variants, c, d), cutFaceDir(variants, 0.22, 0.12), H, H * 0.7)
  const surfaceEdge = view(cutFaceRef(variants, c, 0.06, -hw(0.06)), cutFaceDir(variants, 0.3, 0.25), 0.16)
  return [
    { sec: 0, label: '0 s', caption: 'A 0.35 mm cut: through capillary loops and the superficial vessel net, far above the deep plexus.', view: main, magnifier: edge, highlights: ['capillary-loop', 'sup-plexus', 'deep-plexus', 'rstl'] },
    { sec: T.s8, label: '8 s', caption: 'Cut capillaries bead with blood within seconds.', highlights: ['capillary-loop'] },
    { sec: T.m3, label: '3 min', caption: 'Platelets plug the capillaries; bleeding stops in minutes.', view: seam(0.15, 0.72), highlights: ['clot'] },
    { sec: T.m10, label: '10 min', caption: 'Fine strands of fibrin form a mesh that traps red blood cells.', view: seam(0.15, 0.10), highlights: ['clot'] },
    { sec: T.h2, label: '2 h', caption: 'Neutrophils move from nearby vessels into the swollen wound margin.', view: view(cutFaceRef(variants, c, 0.215, -0.10), cutFaceDir(variants, 0.22, 0.12), 0.29, 0.21), highlights: ['sup-plexus'] },
    { sec: T.h24, label: '24 h', caption: 'Edges and the cut follicle send keratinocytes under the scab.', view: seam(0.08, 0.42), magnifier: surfaceEdge, highlights: ['scab', 'epithelial-tongue', 'infundibulum'] },
    { sec: T.h36, label: '36 h', caption: 'The two tongues meet: the surface is sealed in about a day and a half.', highlights: ['epithelial-tongue', 'macrophage'] },
    { sec: T.d5, label: '5 d', caption: 'Fibroblasts lay a first collagen bridge.', view: seam(0.15, 0.62), magnifier: edge, highlights: ['fibroblast', 'collagen'] },
    { sec: T.d10, label: '10 d', caption: 'The crust is gone; new collagen keeps knitting the cleft.', highlights: ['collagen'] },
    { sec: T.d30, label: '30 d', caption: 'A pink line of young scar, still under a third as strong.', view: seam(0.15, 1.1), highlights: ['scar'] },
    { sec: T.d365, label: '365 d', caption: 'A year on: a faint line, never quite as strong as before.', view: main, highlights: ['scar', 'hair-terminal'] },
  ]
}

const SOURCES = ['robbins', 'singer1999', 'martin1997', 'levenson1965', 'wester1979', 'cines2014', 'odland1968', 'weisel2005', 'schubert1989']
const LIVE = new WeakMap()

export default {
  id: 'cut-incision',
  mode: 'cuts',
  title: 'Paper-cut-depth incision',
  subtitle: 'A 0.35 mm cut through the superficial vessel net',
  priority: 'P0',
  clock: { kind: 'log', spanSec: 365 * DAY, tauSec: 10 },
  playSeconds: 45,
  variants: [DIRECTION_VARIANT],
  keyframes: (variants) => carryForward(keyframes(variants)),
  /** Timeline phase bands (SPEC-ERRATA WP8-1; overlapping, wounds §4). */
  phases: () => [
    phase('haemostasis', 0, T.m10),
    phase('inflammation', T.m10, T.d10),
    phase('proliferation', REPAIR.reepiOnsetSec, 21 * DAY),
    phase('remodelling', 21 * DAY, T.d365),
  ],
  sources: SOURCES,
  caveats: [
    'The two walls curve independently. Their contours and the spacing of fibrin strands are visual estimates.',
    'The cut splits follicle F01 lengthwise above its bulge, so it keeps growing hair.',
    'Tensile-strength values partly come from rat data (Levenson 1965); timings vary with age and health.',
    'The model estimates recruitment near vessels. A thin section shows individual fibrin strands and representative red cells.',
  ],
  enter(ctx, variants) {
    const c = coordOf(variants)
    const along = isAlong(variants)
    const live = { labels: [], anchors: [], pins: [] }
    live.anchors = publishCutAnchors(ctx, variants, c)
    live.labels = registerLabels(ctx, [
      { id: 'clot', anchor: 'CUT.face@0.15', kind: 'face' },
      { id: 'scab', anchor: 'CUT.crust', kind: 'face' },
      { id: 'epithelial-tongue', anchor: 'CUT.front', kind: 'face' },
      { id: 'scar', anchor: 'CUT.face@0.1', kind: 'face' },
    ], SOURCES)
    if (ctx.micro?.pinRegion) live.pins.push(ctx.micro.pinRegion({ center: along ? [-4.9, c, -0.15] : [c, -4.9, -0.15], radius: 0.3, id: 'cut-incision' }))
    LIVE.set(ctx, live)
  },
  update,
  exit(ctx) {
    const live = LIVE.get(ctx)
    if (!live) return
    removeAll(live.labels)
    for (const rm of live.anchors.splice(0)) rm()
    for (const un of live.pins.splice(0)) un()
    LIVE.delete(ctx)
  },
}
