// src/scenarios/cut-care-compare.js — WP8. Graze: dry scab vs moist dressing (SPEC §4.3.4, wounds §5, §6.1).
// One 4 mm wide, 0.10 mm deep graze across the block (through the epidermis into the papillary dermis: pinpoint
// bleeding from the capillary loops). Z1 (x < 0) is left to dry under a scab; Z2 (x > 0) gets petrolatum and a
// dressing. Fronts advance 0.25 vs 0.5 mm/day from both edges (winter1962, hinman1963), so the moist half closes
// the 2 mm half-width in 4 days and the dry half in 8; small islands grow from follicle openings and sweat ducts.

import {
  MIN, HOUR, DAY, DIRECTION_VARIANT, isAlong, cutPath, view, applyTracks, derivedZone, raise, track, r4, REPAIR,
  coverGauge, emitter, pushActive, PK, phase, registerLabels, removeAll, publishCutAnchors, carryForward } from './cut-shared.js'
import { clamp } from '../core/timeline-math.js'
import { getLayout } from '../core/layout.js'

const CENTRE = -1 // §4.3.4: band centred y = -1 (along-arm) / x = -1 (around-arm, SPEC-ERRATA WP8-3)
const WIDTH_MM = 4 // §4.3.4
const HALF_W_MM = WIDTH_MM / 2 // 2 mm: the distance each front must travel
const DEPTH_MM = 0.1 // §4.3.4: through the epidermis into the papillary dermis
const DRY_CRUST_UM = 150 // §4.3.4 Z1 crustUm 150 (amber-brown crust 0.15 mm)
const DRY_LOSS_UM = 40 // §4.3.4 Z1 depthLossUm 40 (surface dermis 30-50 um desiccated)
const OCCLUSIVE_FILM_UM = 10 // petrolatum film stays ~10 um (§4.1.2 occlusive dryUm 10)
// Islands (§4.3.4 "each island radius grows at the same rate"): with ~27 orifices and pores per half-band (§2.10
// densities) islands growing at the full front speed would close the dry half by day 4 and contradict the table
// (dry ~45 % at 4 d, 100 % at 8 d). They start at the re-epithelialisation onset and grow at 0.2 x the front speed:
// "small" at 2 d, larger when moist (SPEC-ERRATA WP8-2; design value).
const ISLAND_RATE_FRACTION = 0.2

const T = { m10: 10 * MIN, h24: 24 * HOUR, d2: 2 * DAY, d4: 4 * DAY, d8: 8 * DAY, d14: 14 * DAY, d21: 21 * DAY }

function wound(variants) {
  return { kind: 'abrasion-patch', ...cutPath(variants, CENTRE), depthMm: DEPTH_MM, widthMm: WIDTH_MM, gapeMm: 0, profile: 'flat' }
}

/** Z1 = the half that is left dry (x < 0, or y < 0 for an around-arm band), Z2 = the dressed half. */
function halfMask(variants, sign) {
  return { kind: 'half', axis: isAlong(variants) ? 'x' : 'y', sign, offset: 0 }
}

// Island seeds: follicle orifices and eccrine pores inside the band footprint (§5.3.4), per half; fixed layout.
const SEEDS = {}
function seeds(variants) {
  const key = variants.direction
  if (SEEDS[key]) return SEEDS[key]
  const L = getLayout()
  const along = isAlong(variants)
  const pts = [...L.follicles.map((f) => f.orifice), ...L.eccrine.map((e) => e.pore)]
    .map(([x, y]) => (along ? [x, y - CENTRE] : [y, x - CENTRE])) // (s along the band, u across it)
    .filter(([s, u]) => Math.abs(u) < HALF_W_MM && Math.abs(s) <= 5)
  SEEDS[key] = { dry: pts.filter(([s]) => s < 0), moist: pts.filter(([s]) => s > 0) }
  return SEEDS[key]
}

/**
 * Epithelial cover of one half-band (block part): the area covered by the two edge fronts (each advanced
 * reepi * halfWidth) united with the island discs, as a fraction of the half-band area. Sampled on a fixed 0.1 mm
 * grid (pure, deterministic). This is cover(t) = clamp(rate * days / halfWidth + islandTerm) of §4.3.4, with the
 * island term counted only where the fronts have not already arrived.
 */
const GRID = (() => {
  const g = []
  const n = 50
  const m = 40
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.push([-5 + (i + 0.5) * (5 / n), -HALF_W_MM + (j + 0.5) * (WIDTH_MM / m)])
  return g
})()
function cover(reepi, islandMm, pts, side) {
  const open = HALF_W_MM * (1 - reepi) // |u| below this is still uncovered by the fronts
  const r2 = islandMm * islandMm
  let covered = 0
  for (const [s0, u] of GRID) {
    if (Math.abs(u) >= open) {
      covered++
      continue
    }
    if (r2 <= 0) continue
    const s = side * s0 // GRID spans s in [-5, 0]; the moist half mirrors it
    for (const [ps, pu] of pts) {
      if ((ps - s) * (ps - s) + (pu - u) * (pu - u) < r2) {
        covered++
        break
      }
    }
  }
  return covered / GRID.length
}

/** Fronts from both edges at `rate` mm/day across the 2 mm half-width (§4.3.4 arithmetic: 4 vs 8 d). */
const edgeReepi = (rate, sec) => clamp((rate * sec) / DAY / HALF_W_MM, 0, 1)
/** Island radius: grows from the onset until that half has closed (then the islands have merged into the sheet). */
const islandRadius = (rate, sec) => {
  const closeSec = (HALF_W_MM / rate) * DAY
  return ISLAND_RATE_FRACTION * rate * Math.max(0, (Math.min(sec, closeSec) - REPAIR.reepiOnsetSec) / DAY)
}

const COMMON = {
  'wound.gape': 0,
  'wound.bleed': [[0, 0.3], [2 * MIN, 0.2], [T.m10, 0]], // pinpoint bleeding from cut papillary loops
  'surface.erythema': [[0, 0], [T.m10, 0.3], [T.h24, 0.3], [T.d4, 0.2], [T.d8, 0.15]],
  'dermis.edema': [[0, 0], [T.m10, 0.1], [T.h24, 0.3], [T.d4, 0.1], [T.d8, 0]],
  'dermis.infiltrate.neut': [[0, 0], [T.m10, 0.1], [T.h24, 0.6], [T.d4, 0.2], [T.d8, 0]],
  'dermis.infiltrate.macro': [[0, 0], [T.h24, 0.2], [REPAIR.macrophagePeakSec, 0.6], [T.d8, 0.2], [T.d21, 0]],
}
// nearly flush when the scab is shed at ~14 d (a 30 um pit was left under air before, QC CUT-10), fully by 21 d
const REGEN_DRY = [[0, 0], [T.d8, 0], [T.d14, 0.95], [T.d21, 1]]
const DRY = {
  'wound.plane': 'dry',
  // clotted dots at 10 min, then dried INTO the scab by 24 h: no red clot flecks are left on the new epithelium once the
  // scab is shed (QC CUT-10)
  'wound.clot': [[0, 0], [T.m10, 0.3], [T.h24, 0]],
  'wound.crust': [[0, 0], [T.m10, 0], [T.h24, 1], [T.d8, 1], [T.d14, 0]], // still attached at 8 d, shed by ~2 weeks
  'wound.crustUm': [[0, 0], [T.m10, 0], [T.h24, DRY_CRUST_UM]],
  'surface.crustKind': 'scab',
  'wound.depthLossUm': [[0, 0], [T.m10, 0], [T.h24, DRY_LOSS_UM], [T.d8, DRY_LOSS_UM], [T.d14, 0]],
  'surface.reliefDepth': [[0, 1], [T.d8, 1], [T.d21, 0.85]], // faint texture change at 21 d
  // LEAD RESOLUTION LR-2 (SPEC-ERRATA WP8-R3): after closure the regenerating epidermis and papillary dermis fill the
  // 0.10 mm defect (no scar: partial thickness). Dry: under the scab from closure at 8 d, flush by 21 d (design).
  'wound.regen': REGEN_DRY,
}
const DRY_ERYTHEMA_21D = [[0, 0], [T.d8, 0.15], [T.d21, 0.15]] // "slightly redder" at 21 d
const MOIST = {
  'wound.plane': 'moist',
  'wound.clot': [[0, 0], [T.m10, 0.3], [T.h24, 0]], // a glistening bed, no scab
  'wound.crust': 0,
  'wound.crustUm': 0,
  'surface.film.kind': (sec) => (sec >= T.m10 && sec < T.d8 ? 'occlusive' : 'none'), // petrolatum + dressing from 10 min
  'surface.film.dryUm': OCCLUSIVE_FILM_UM,
  'surface.film.wetUm': OCCLUSIVE_FILM_UM,
  'surface.film.wet': 0,
  'surface.gloss': [[0, 0], [T.m10, 0], [T.h24, 0.6], [T.d4, 0.4], [T.d8, 0]],
  'surface.erythema': [[0, 0], [T.m10, 0.3], [T.h24, 0.3], [T.d4, 0.15], [T.d8, 0.1], [T.d21, 0.05]], // near normal at 21 d
  // LR-2: closed at 4 d, then the defect fills: "pink, smooth" at 8 d, flush by 2 weeks (design)
  'wound.regen': [[0, 0], [T.d4, 0], [T.d8, 0.8], [T.d14, 1]],
}

const INTACT_MARGIN_MM = 0.5 // design: the dressing and the healed edge's redness reach a little past the band
const INTACT = {
  'surface.erythema': [[0, 0], [T.m10, 0.3], [T.h24, 0.3], [T.d4, 0.15], [T.d8, 0.05], [T.d14, 0]],
}

function update(state, sec, env, variants) {
  const w = wound(variants)
  state.wound = w
  state.overlays.rstl = true
  const z0 = state.zones[0]
  applyTracks(z0.fields, COMMON, sec)
  z0.fields.wound.reepi = r4(edgeReepi(REPAIR.reepiDryMmPerDay, sec)) // Z0 is covered by the two halves; keep it conservative
  z0.fields.wound.regen = r4(track(sec, REGEN_DRY)) // conservative too (LR-2)

  const s = seeds(variants)
  const halves = [
    { id: 'Z1', label: 'Left to dry, scab', sign: -1, rate: REPAIR.reepiDryMmPerDay, tracks: DRY, pts: s.dry, side: 1 },
    { id: 'Z2', label: 'Petrolatum + dressing', sign: 1, rate: REPAIR.reepiMoistMmPerDay, tracks: MOIST, pts: s.moist, side: -1 },
  ]
  const covers = {}
  for (const h of halves) {
    const z = derivedZone(state, { id: h.id, label: h.label, mask: halfMask(variants, h.sign), feather: 0.2 }, z0.fields)
    applyTracks(z.fields, h.tracks, sec)
    if (h.id === 'Z1') raise(z.fields, 'surface.erythema', track(sec, DRY_ERYTHEMA_21D))
    const reepi = r4(edgeReepi(h.rate, sec))
    const island = r4(Math.min(HALF_W_MM, islandRadius(h.rate, sec)))
    z.fields.wound.reepi = reepi
    z.fields.wound.islandMm = island
    covers[h.id] = cover(reepi, island, h.pts, h.side)
  }
  // Z3 / Z4: the unwounded skin on either side of the band (beyond a 0.5 mm margin). The halves above carry the
  // graze's own surface (scab, film, gloss, texture change, lingering redness); outside the band only the early
  // inflammatory halo shows, and it fades by 2 weeks (wounds §4.2: halo 2-10 mm). SPEC-ERRATA WP8-R2.
  const along = isAlong(variants)
  for (const [id, sign, offset] of [['Z3', -1, CENTRE - HALF_W_MM - INTACT_MARGIN_MM], ['Z4', 1, CENTRE + HALF_W_MM + INTACT_MARGIN_MM]]) {
    const z = derivedZone(state, { id, label: 'Unwounded skin', mask: { kind: 'half', axis: along ? 'y' : 'x', sign, offset }, feather: 0.4 }, z0.fields)
    applyTracks(z.fields, INTACT, sec)
  }

  state.gauges.push(coverGauge('cover-dry', 'Epithelial cover, dry scab', covers.Z1, 'Z1'))
  state.gauges.push(coverGauge('cover-moist', 'Epithelial cover, moist dressing', covers.Z2, 'Z2'))

  const p = state.particles
  pushActive(p, sec, emitter(PK.RBC_FLOW, { kind: 'wound' }, z0.fields.wound.bleed, 41, 0, T.m10))
  pushActive(p, sec, emitter(PK.NEUTROPHIL_CRAWL, { kind: 'wound' }, z0.fields.dermis.infiltrate.neut, 42, T.m10, T.d8))
  // migrating keratinocytes: rates in the physical 1 : 2 ratio of the front speeds
  if (covers.Z1 < 1) pushActive(p, sec, emitter(PK.KERATINOCYTE_CRAWL, { kind: 'wound' }, REPAIR.reepiDryMmPerDay, 43, REPAIR.reepiOnsetSec, T.d8, 'Z1'))
  if (covers.Z2 < 1) pushActive(p, sec, emitter(PK.KERATINOCYTE_CRAWL, { kind: 'wound' }, REPAIR.reepiMoistMmPerDay, 44, REPAIR.reepiOnsetSec, T.d8, 'Z2'))
  state.props = { cover: { Z1: r4(covers.Z1), Z2: r4(covers.Z2) } }
}

function keyframes(variants) {
  const along = isAlong(variants)
  const surf = (a, b) => (along ? `surf:${a},${b}` : `surf:${b},${a}`)
  const dir = (x, y, z) => (along ? [x, y, z] : [y, x, z])
  const main = view(surf(0, CENTRE), dir(-0.3, -0.65, 0.7), 8, 6)
  // §4.3.4: magnifier on the boundary between the halves at the band edge
  const edge = view(surf(0, CENTRE - HALF_W_MM + 0.2), dir(-0.15, -0.55, 0.82), 1.2)
  const cells = view(surf(0, CENTRE - HALF_W_MM + 0.1), dir(-0.1, -0.7, 0.7), 0.25)
  return [
    { sec: 0, label: '0', caption: 'A graze removes the epidermis; pinpoint bleeds mark the capillary loops.', view: main, magnifier: edge, highlights: ['capillary-loop', 'papillary-dermis', 'rstl'] },
    { sec: T.m10, label: '10 min', caption: 'Plasma and platelets seal the raw surface within minutes.', view: view(surf(0, CENTRE - 0.9), dir(-0.12, -0.58, 0.8), 3.6, 3), highlights: ['clot'] },
    { sec: T.h24, label: '24 h', caption: 'Dry, the scab forms and cells must tunnel beneath dead dermis. Moist, they glide across.', view: view(surf(0, CENTRE - 1.6), dir(-0.1, -0.55, 0.83), 1.8, 2), magnifier: cells, highlights: ['scab', 'epithelial-tongue'] },
    { sec: T.d2, label: '2 d', caption: 'New skin grows from the edges and from follicles and sweat ducts.', magnifier: edge, highlights: ['infundibulum', 'sweat-pore', 'epithelial-tongue'] },
    { sec: T.d4, label: '4 d', caption: 'Moist, the new skin glides across; dry, it lags beneath the scab.', view: view(surf(0, CENTRE), dir(-0.15, -0.55, 0.82), 5.5, 4.5), highlights: ['epithelial-tongue'] },
    { sec: T.d8, label: '8 d', caption: 'Moist healing closed the graze about twice as fast.', view: main, highlights: ['scab'] },
    { sec: T.d21, label: '21 d', caption: 'Both halves healed without a scar; the dry side stays a little redder.', highlights: [] },
  ]
}

const SOURCES = ['winter1962', 'hinman1963', 'field1994', 'smack1996', 'rittie2013', 'ito2005', 'wester1979', 'weisel2005']
const LIVE = new WeakMap()

export default {
  id: 'cut-care-compare',
  mode: 'cuts',
  title: 'Graze: dry scab vs moist dressing',
  subtitle: 'The same graze healed two ways',
  priority: 'P0',
  clock: { kind: 'log', spanSec: 21 * DAY, tauSec: 60 },
  playSeconds: 45,
  variants: [DIRECTION_VARIANT],
  keyframes: (variants) => carryForward(keyframes(variants)),
  /** Timeline phase bands (SPEC-ERRATA WP8-1; overlapping, wounds §4). */
  phases: () => [
    phase('haemostasis', 0, T.m10),
    phase('inflammation', T.m10, T.d4),
    phase('proliferation', REPAIR.reepiOnsetSec, T.d8),
    phase('remodelling', T.d8, T.d21),
  ],
  sources: SOURCES,
  caveats: [
    'Speeds come from pig (Winter 1962) and human partial-thickness (Hinman & Maibach 1963) data and vary.',
    'Hydrogen peroxide and alcohol harm new skin cells and slow healing; rinse with water.',
    'Island growth from follicles and sweat ducts is illustrative; follicle data are partly from mice.',
    'Plain petrolatum keeps a clean graze moist about as well as antibiotic ointment.',
    'The model estimates immune cell density and shows representative blood cells.',
  ],
  enter(ctx, variants) {
    const along = isAlong(variants)
    const live = { labels: [], anchors: [], pins: [] }
    live.anchors = publishCutAnchors(ctx, variants, CENTRE)
    live.labels = registerLabels(ctx, [
      { id: 'clot', anchor: 'brick:fibrin', kind: 'cell' },
      { id: 'scab', anchor: along ? 'surf:-2.5,-1' : 'surf:-1,-2.5', kind: 'surface' },
      { id: 'epithelial-tongue', anchor: 'CUT.front', kind: 'face' },
    ], SOURCES)
    const c = along ? [0, CENTRE - HALF_W_MM + 0.1, -0.05] : [CENTRE - HALF_W_MM + 0.1, 0, -0.05]
    if (ctx.micro?.pinRegion) live.pins.push(ctx.micro.pinRegion({ center: c, radius: 0.3, id: 'cut-care-compare' }))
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
