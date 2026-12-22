// src/scenarios/cut-laceration.js — WP8. Deep laceration into fat (SPEC §4.3.3, wounds §2 C, §7 C).
// A 4.0 mm U-shaped cut along y = -1.5 crosses the skin and superficial fat.
// Its base meets superficial fascia and deeper fat. Both vascular plexuses bleed steadily (small vessels, no
// spurting); the cutaneous vein oozes where it crosses. Branch at 1 h: two 4-0 stitches (primary intention) or left
// open (secondary intention, with optional infection); sutured along-arm wounds may turn hypertrophic. The scar is
// hairless and flat and plateaus at 78 % strength.

import {
  Group, Mesh, MeshStandardMaterial, TubeGeometry, CatmullRomCurve3, Vector3, SphereGeometry, BoxGeometry,
} from 'three'
import {
  MIN, HOUR, DAY, WEEK, DIRECTION_VARIANT, isAlong, cutPath, cutFaceRef, cutFaceDir, view, applyTracks,
  derivedZone, woundBandMask, scarBandMask, raise, track, r4, REPAIR, tensileGauge, emitter, pushActive, PK, phase,
  registerLabels, removeAll, publishCutAnchors, PROP_COLOURS, bladeTransected, carryForward } from './cut-shared.js'
import { pulse } from '../core/timeline-math.js'
import { closestOnPath } from '../core/wound.js'
import { LOD } from '../core/contract.js'
import { getLayout } from '../core/layout.js'
import { layerStack } from '../core/layers.js'

const PATH_COORD = -1.5 // §4.3.3: path y = -1.5 (along-arm) / x = -1.5 (around-arm, SPEC-ERRATA WP8-3)
const DEPTH_MM = 4.0 // §4.3.3
const KERF_MM = 0 // blade kerf ~0; the visible width is gape (wounds §2 C)
const GAPE_MM = { 'along-arm': 3.0, 'around-arm': 1.0 } // §4.3.3 (wounds §2 C)
const SUTURED_GAPE_MM = 0.02 // §4.3.3 "gape -> 0.02 mm"
const HALO_EXTRA_MM = 6 // §4.3.3 "woundBand(6 mm)"
const SCAR_W_MM = { sutured: 1, open: 4 } // §4.3.3, 365 d
// hypertrophic scar confined to the original gaping wound (3 mm, SPEC-ERRATA WP8-5; wounds §7 "raised (1-3 mm), red,
// firm ridge confined to the wound line"). QC CUT-11: the ridge IS the scar (one zone, hairless, smooth, glossy, red,
// a rounded dome), not normal skin lifted into a mesa around a 1 mm scar.
const RIDGE_W_MM = 3
const STITCH_AT = [-2.2, 2.2] // §4.3.3: 2 stitches at x = -2.2 and 2.2
const BITE_MM = 2.5 // §4.3.3 bite from the edge
const SUTURE_LOOP_DEPTH_MM = 2.9 // design: a simple interrupted loop through the full dermis into the fat

const T = {
  s5: 5, m3: 3 * MIN, m10: 10 * MIN, m50: 50 * MIN, h1: HOUR, h24: 24 * HOUR, d1: DAY, d1h: 1.5 * DAY, d2: 2 * DAY,
  d3: 3 * DAY, d5: 5 * DAY, d8: 8 * DAY, d7: 7 * DAY, d10: 10 * DAY, d14: 14 * DAY, d21: 21 * DAY, w6: 6 * WEEK,
  w12: 12 * WEEK, d90: 90 * DAY, d365: 365 * DAY,
}
/** Infected branch (open only, §4.3.3): active day 2-7; the front stalls, so proliferation runs 5 days late. */
const INFECTION = { start: T.d2, end: T.d7 }

const gapeMmOf = (variants) => GAPE_MM[variants.direction] ?? GAPE_MM['along-arm']

function wound(variants) {
  return { kind: 'laceration', ...cutPath(variants, PATH_COORD), depthMm: DEPTH_MM, widthMm: KERF_MM, gapeMm: gapeMmOf(variants), profile: 'U' }
}

/** Plan-view point where the cutaneous vein VEIN0 (2.6 mm deep, above the 4 mm floor) crosses the path, or null. */
const VEIN_CUT = {}
function veinCut(variants) {
  const key = variants.direction
  if (key in VEIN_CUT) return VEIN_CUT[key]
  const path = getLayout().vein?.path ?? []
  const along = isAlong(variants)
  let hit = null
  for (let i = 1; i < path.length && !hit; i++) {
    const p = path[i - 1]
    const q = path[i]
    const s0 = (along ? p[1] : p[0]) - PATH_COORD
    const s1 = (along ? q[1] : q[0]) - PATH_COORD
    if (s0 === s1 || Math.sign(s0) === Math.sign(s1)) continue
    const t = s0 / (s0 - s1)
    const x = p[0] + t * (q[0] - p[0])
    const y = p[1] + t * (q[1] - p[1])
    const z = p[2] + t * (q[2] - p[2])
    if (Math.abs(x) <= 5 && Math.abs(y) <= 5 && -z < DEPTH_MM) hit = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, z]
  }
  VEIN_CUT[key] = hit
  return hit
}

/** Blade-transected follicles (cut-shared bladeTransected) whose orifice lies outside the scar band; fixed layout. */
const LOST = {}
function transectedOutside(variants, w, scarW) {
  const key = `${variants.direction}|${scarW}`
  if (!LOST[key]) {
    const L = getLayout()
    LOST[key] = bladeTransected(L, w).filter((id) => {
      const o = L.follicles.find((f) => f.id === id).orifice
      return closestOnPath(o[0], o[1], w).u >= scarW / 2
    })
  }
  return LOST[key]
}

/** Healing clock: the infected open wound's proliferation stalls during the infection (front frozen, §4.3.3). */
function healSec(sec, infected) {
  if (!infected || sec <= INFECTION.start) return sec
  if (sec <= INFECTION.end) return INFECTION.start
  return sec - (INFECTION.end - INFECTION.start)
}

const INFECTION_ON = [[0, 0], [T.d1h, 0], [T.d2, 1], [T.d7, 1], [T.d10, 0]]

function z0Tracks(sutured, gapeMm) {
  const closedGape = SUTURED_GAPE_MM / gapeMm
  return {
    // edges spring apart at 0 s; stitches at 1 h pull them to 0.02 mm (§4.3.3)
    'wound.gape': sutured ? [[0, 1], [T.m50, 1], [T.h1, closedGape]] : 1,
    'wound.bleed': [[0, 0], [T.s5, 1], [T.m3, 0.4], [T.m10, 0]], // stops in ~8 min with pressure (robbins)
    'wound.clot': [[0, 0], [T.s5, 0], [T.m3, 0.5], [T.m10, 1]],
    // A sutured seam's clot fills it regardless (core, INT-open a). An open wound's clot retracts at 10 min (§4.3.3) but
    // serum and fibrin keep the gap plugged to the surface: "at 1 h open: thick fibrin plug" (wounds §7 C). Retraction
    // pulls the clot in from the walls; it does not leave the plug 1 mm under an empty trench for two weeks (QC CUT-06).
    'wound.retract': sutured ? [[0, 0], [T.m3, 0], [T.m10, 0.3], [T.h1, 0.5]] : [[0, 0], [T.m3, 0], [T.m10, 0.3], [T.h1, 0.1], [T.h24, 0]],
    // the open wound's plug dries into a dark scab from day 1; the epithelium runs under it over the granulating bed,
    // and the scab is shed as re-epithelialisation completes (wounds §4.3, §7 C; QC CUT-06)
    ...(sutured ? {} : {
      'wound.crust': [[0, 0], [T.h1, 0], [T.h24, 1], [T.d14, 1], [T.d21, 0]],
      'wound.crustUm': [[0, 0], [T.h1, 0], [T.h24, 400]],
    }),
  }
}

/** Proliferation and remodelling tracks, evaluated on the healing clock. */
function healTracks(sutured) {
  const t = {
    'wound.angiogenesis': [[0, 0], [T.h24, 0], [REPAIR.angiogenesisPeakSec, 1], [T.d21, 0.4], [T.d90, 0.1], [T.d365, 0]],
    'wound.collagen': [[0, 0], [T.d3, 0], [T.d8, 0.4], [T.d21, 0.8], [T.d365, 1]],
    'wound.typeIII': [[0, REPAIR.collagenIIIAdult], [T.d3, REPAIR.collagenIIIAdult], [T.d8, REPAIR.collagenIIIEarly], [T.d21, 0.35], [T.d90, 0.2], [T.d365, REPAIR.collagenIIIAdult]],
    'wound.maturity': [[0, 0], [T.d21, 0], [T.d90, 0.5], [T.d365, 1]],
    // §4.3.3: 5 % at suture removal (day 8), 20 % / 70 % / 78 % at 21 / 90 / 365 d (robbins, levenson1965)
    'wound.tensile': [[0, 0], [REPAIR.suturesOutSec, 0.05], ...REPAIR.tensilePairs.slice(1)],
  }
  if (sutured) {
    t['wound.reepi'] = [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.d3, 1]] // sealed over the incision line by day 3
    // the 0.02 mm seam fills with fibroblasts and collagen by day 5-8 (wounds §4.5; SPEC-ERRATA WP8-4)
    t['wound.granulation'] = [[0, 0], [T.d3, 0], [T.d5, 0.5], [T.d8, 1]]
    t['wound.contraction'] = 0
    t['wound.myofib'] = [[0, 0], [T.d5, 0], [REPAIR.myofibroblastPeakSec, 0.3], [T.d90, 0]]
  } else {
    t['wound.reepi'] = [[0, 0], [T.d3, 0], [T.d8, 0.3], [T.d21, 1]]
    t['wound.granulation'] = [[0, 0], [T.d3, 0], [REPAIR.granulationOnsetSec, 0.05], [T.d5, 0.3], [T.d8, 0.5], [T.d21, 1]]
    t['wound.contraction'] = [[0, 0], [T.d5, 0], [T.d8, 0.3], [T.d21, 0.6]]
    t['wound.myofib'] = [[0, 0], [REPAIR.granulationOnsetSec, 0], [T.d8, 0.7], [REPAIR.myofibroblastPeakSec, 0.8], [T.d21, 0.5], [T.d90, 0]]
  }
  return t
}

const HALO_TRACKS = {
  'dermis.edema': [[0, 0], [T.h1, 0.1], [T.h24, 0.4], [T.d3, 0.3], [T.d8, 0.1], [T.d21, 0]],
  'vessels.leak': [[0, 0], [T.h1, 0.2], [T.h24, 0.4], [T.d3, 0.2], [T.d8, 0]],
  'dermis.infiltrate.neut': [[0, 0], [T.h1, 0.2], [T.h24, 1], [T.d3, 0.3], [T.d8, 0.1], [T.d21, 0]],
  'dermis.infiltrate.macro': [[0, 0], [T.h24, 0.3], [REPAIR.macrophagePeakSec, 1], [T.d8, 0.5], [T.d21, 0.2], [T.d90, 0]],
}
const HALO_ERYTHEMA = [[0, 0], [T.h1, 0.1], [T.h24, 0.5], [T.d3, 0.4], [T.d8, 0.2], [T.d21, 0.1], [T.d90, 0]]
const INFECTED_ERYTHEMA = [[0, 0], [T.d1, 0], [T.d2, 0.8], [T.d7, 0.8], [T.d10, 0.1], [T.d21, 0]] // beyond the block

const SCAR_TRACKS = {
  'hair.present': 0, // follicles in the cut line are destroyed and never regrow (wounds §6.5)
  'dej.flatten': [[0, 0], [T.d3, 0], [T.d21, 1]],
  'dermis.scar': [[0, 0], [T.d8, 0], [T.d21, 0.3], [T.d90, 0.7], [T.d365, 1]],
  'dermis.elastic': [[0, 1], [T.d8, 1], [T.d365, 0.3]],
  'surface.pigment.kind': 'hypopigment',
  'surface.pigment.amount': [[0, 0], [T.d90, 0], [T.d365, 0.2]],
}
const SCAR_ERYTHEMA = [[0, 0], [T.d5, 0.2], [T.d21, 0.5], [T.d90, 0.3], [T.d365, 0]] // red line -> pink -> pale
// sutured: a pink line at 5 d, a thin red line at 7-10 d, a raised red line at 21 d (wounds §7 C storyboard). The 1 mm
// band needs erythema 0.6-0.7 to read at the 9 mm block view (QC CUT-18); the young scar stands ~40 um proud.
const SUTURED_SCAR_ERYTHEMA = [[0, 0], [T.d3, 0.3], [T.d5, 0.6], [T.d10, 0.7], [T.d21, 0.65], [T.d90, 0.3], [T.d365, 0]]
const SUTURED_SCAR_ELEV = [[0, 0], [T.d10, 0], [T.d21, 40], [T.d90, 20], [T.d365, 0]]

// Hypertrophic scar (SPEC-ERRATA WP8-5; QC CUT-11). The scar band itself overgrows: from 21 d it widens from the 1 mm
// line to the 3 mm of the original gaping wound and rises as a rounded dome (cos^2 across the band) to 1500 um at 6-12
// wk, 1000 um at 365 d (partial regression, wounds §5). All of it is scar: hairless (the follicles it spreads over are
// replaced, those beside it keep their hair, wounds §8.7), no skin markings, red and shiny. Before 21 d the band is
// the ordinary 1 mm line.
const RIDGE_ELEV = [[0, 0], [T.d21, 0], [T.w6, 1500], [T.w12, 1500], [T.d365, 1000]]
const RIDGE_WIDTH = [[0, SCAR_W_MM.sutured], [T.d21, SCAR_W_MM.sutured], [T.w6, RIDGE_W_MM]]
const RIDGE_TRACKS = {
  'surface.elevDermal': 1, // a dermal collagen ridge (SPEC-ERRATA RV-2)
  'wound.myofib': [[0, 0], [T.d21, 0.2], [T.w6, 0.6], [T.w12, 0.6], [T.d365, 0.3]],
  'surface.reliefDepth': [[0, 1], [T.d21, 1], [T.w6, 0]], // smooth: no furrows over a hypertrophic scar
  'surface.gloss': [[0, 0], [T.d21, 0], [T.w6, 0.45]], // shiny
}
const RIDGE_ERYTHEMA = [[0, 0], [T.d21, 0.5], [T.w6, 0.7], [T.w12, 0.7], [T.d365, 0.4]]

function flags(variants) {
  const sutured = variants.closure !== 'open'
  return {
    sutured,
    infected: !sutured && variants.infected === 'on',
    hypertrophic: sutured && isAlong(variants) && variants.hypertrophic === 'on',
  }
}

function update(state, sec, env, variants) {
  const { sutured, infected, hypertrophic } = flags(variants)
  const w = wound(variants)
  state.wound = w
  state.overlays.rstl = true
  const hs = healSec(sec, infected)

  const z0 = state.zones[0]
  applyTracks(z0.fields, z0Tracks(sutured, w.gapeMm), sec)
  applyTracks(z0.fields, healTracks(sutured), hs)
  z0.fields.wound.sutured = sutured && sec >= T.h1 && sec < REPAIR.suturesOutSec
  if (infected) {
    z0.fields.wound.infection = track(sec, INFECTION_ON)
    z0.fields.surface.erythema = track(sec, INFECTED_ERYTHEMA)
  }

  const halo = derivedZone(state, { id: 'Z1', label: 'Inflamed margin', mask: woundBandMask(HALO_EXTRA_MM), feather: 1.5 }, z0.fields)
  applyTracks(halo.fields, HALO_TRACKS, sec)
  raise(halo.fields, 'surface.erythema', track(sec, HALO_ERYTHEMA))
  if (infected) {
    raise(halo.fields, 'dermis.infiltrate.neut', track(sec, INFECTION_ON)) // pus: masses of dying neutrophils
    halo.fields.microbes.sAureus = track(sec, INFECTION_ON)
  }

  const scarW = SCAR_W_MM[sutured ? 'sutured' : 'open']
  const bandW = hypertrophic ? r4(track(sec, RIDGE_WIDTH)) : scarW
  const scar = derivedZone(state, { id: 'Z2', label: hypertrophic ? 'Hypertrophic scar' : 'Scar', mask: scarBandMask(w, bandW), feather: hypertrophic ? 0.3 : 0.2, profile: sutured ? 'dome' : 'flat' }, halo.fields)
  applyTracks(scar.fields, SCAR_TRACKS, sec)
  raise(scar.fields, 'surface.erythema', track(sec, sutured ? SUTURED_SCAR_ERYTHEMA : SCAR_ERYTHEMA))
  if (sutured) {
    scar.fields.surface.extraElevUm = track(sec, SUTURED_SCAR_ELEV) // a slightly raised young scar line
    scar.fields.surface.elevDermal = 1
  }
  if (hypertrophic) {
    applyTracks(scar.fields, RIDGE_TRACKS, sec)
    scar.fields.surface.extraElevUm = r4(Math.max(track(sec, RIDGE_ELEV), track(sec, SUTURED_SCAR_ELEV)))
    raise(scar.fields, 'surface.erythema', track(sec, RIDGE_ERYTHEMA))
  }

  // follicles the blade cut across below the bulge whose orifice lies beside the scar band lose their hair too
  // (the ones inside it already have); WP8 acceptance, wounds §6.5
  const lost = transectedOutside(variants, w, scarW)
  if (lost.length) {
    const z = derivedZone(state, { id: `Z${state.zones.length}`, label: 'Transected follicles', mask: { kind: 'follicles', ids: lost, r: 0.05 }, feather: 0.02 }, halo.fields)
    z.fields.hair.present = 0
  }

  state.gauges.push(tensileGauge(z0.fields.wound.tensile))

  const f = z0.fields.wound
  const vein = veinCut(variants)
  const p = state.particles
  pushActive(p, sec, emitter(PK.RBC_FLOW, { kind: 'wound' }, f.bleed, 31, 0, T.m10))
  if (vein) {
    // dark, steady venous ooze from the severed cutaneous vein (§4.3.3, 5 s)
    const box = { kind: 'box', min: [vein[0] - 0.6, vein[1] - 0.6, vein[2] - 0.6], max: [vein[0] + 0.6, vein[1] + 0.6, vein[2] + 0.6] }
    pushActive(p, sec, emitter(PK.RBC_FLOW, box, 0.5 * f.bleed, 32, 0, T.m10))
  }
  pushActive(p, sec, emitter(PK.PLATELET, { kind: 'wound' }, f.clot < 1 ? 1 - 0.5 * f.clot : 0, 33, T.s5, T.m10))
  pushActive(p, sec, emitter(PK.NEUTROPHIL_CRAWL, { kind: 'wound' }, halo.fields.dermis.infiltrate.neut, 34, T.h1, T.d21))
  pushActive(p, sec, emitter(PK.MACROPHAGE_CRAWL, { kind: 'wound' }, halo.fields.dermis.infiltrate.macro, 35, T.h24, T.d90))
  const stalled = infected && sec > INFECTION.start && sec < INFECTION.end
  pushActive(p, sec, emitter(PK.KERATINOCYTE_CRAWL, { kind: 'wound' }, f.reepi < 1 && !stalled ? REPAIR.reepiDryMmPerDay : 0, 36, REPAIR.reepiOnsetSec, T.d21 + (infected ? INFECTION.end - INFECTION.start : 0)))

  const gapMm = Math.round(f.gape * w.gapeMm * 1000) / 1000
  state.props = {
    sutures: { on: f.sutured, at: [...STITCH_AT], biteMm: BITE_MM, gapMm },
    gauze: { opacity: Math.round(pulse(sec, 60, 60, 300, 120) * 1000) / 1000 }, // pressure ~1-9 min (§4.3.3 3 min)
    vein: vein ? { severed: true, at: vein.slice(0, 2) } : { severed: false },
  }
}

function keyframes(variants) {
  const { sutured, infected, hypertrophic } = flags(variants)
  const main = view(cutFaceRef(variants, PATH_COORD, 2.0), cutFaceDir(variants, 0.5, 0.45), 9)
  const top = view(cutFaceRef(variants, PATH_COORD, 0.3), cutFaceDir(variants, 1.0, 0.6), 7)
  // Look down the length of the seam so both stitches fit even in portrait.
  const stitchLine = isAlong(variants) ? [0, PATH_COORD, 0] : [PATH_COORD, 0, 0]
  const sutures = view(stitchLine, cutFaceDir(variants, 1.4, 0.17), 6.6, 6.8)
  const margin = view(cutFaceRef(variants, PATH_COORD, 0.66, -0.44 * gapeMmOf(variants)), cutFaceDir(variants, 0.3, 0.12), 1.9, 1.5)
  const cells = (d, H) => view(cutFaceRef(variants, PATH_COORD, d), cutFaceDir(variants, 0.25, 0.2), H)
  const infection = 'Infection: bacteria and dead neutrophils stall healing.'
  const kfs = [
    { sec: 0, label: '0 s', caption: 'Through all 1.2 mm of dermis into the fat; the edges spring apart.', view: main, magnifier: cells(1.25, 0.6), highlights: ['dermis', 'hypodermis', 'sup-plexus', 'deep-plexus', 'rstl'] },
    { sec: T.s5, label: '5 s', caption: 'Steady, not spurting: these are small vessels, not a named artery.', highlights: ['deep-plexus', 'vein'] },
    { sec: T.m3, label: '3 min', caption: 'Pressure, vessel spasm and platelets slow the bleeding.', view: margin, magnifier: cells(0.6, 0.2), highlights: ['clot'] },
    { sec: T.m10, label: '10 min', caption: 'A clot of fibrin and red cells plugs the wound.', highlights: ['clot'] },
    { sec: T.h1, label: '1 h', caption: sutured ? 'Stitches bring the edges together.' : 'Left open, the gap must fill from below.', view: sutured ? sutures : top, highlights: sutured ? ['suture'] : ['clot'] },
    { sec: T.h24, label: '24 h', caption: sutured ? 'Neutrophils flood the margins; the edges redden and swell.' : 'The plug dries into a dark scab; neutrophils flood the margins.', view: cells(0.45, sutured ? 1.85 : 4.8), magnifier: cells(0.5, 0.25), highlights: ['macrophage'] },
    { sec: T.d3, label: '3 d', caption: infected ? infection : 'Macrophages clear debris and spent neutrophils.', highlights: sutured ? ['macrophage', 'epithelial-tongue'] : ['macrophage'] },
    { sec: T.d5, label: '5 d', caption: infected ? infection : sutured ? 'Fibroblasts and new vessels fill the sealed seam.' : 'Beefy red granulation tissue fills from the base.', view: cells(0.6, sutured ? 3.2 : 5.8), magnifier: cells(0.5, 0.6), highlights: sutured ? ['fibroblast'] : ['granulation'] },
    { sec: T.d8, label: '8 d', caption: sutured ? 'Stitches out: the wound holds only about 5 % of normal strength.' : 'Myofibroblasts pull the edges in while the bed fills.', view: cells(0.55, sutured ? 3.2 : 5.8), highlights: sutured ? ['collagen'] : ['myofibroblast', 'epithelial-tongue'] },
    { sec: T.d21, label: '21 d', caption: sutured ? 'A raised red line: collagen is still being laid down.' : 'The scab is shed over new epidermis; the scar is still red.', view: cells(0.35, sutured ? 2.35 : 3.6), highlights: ['collagen'] },
    { sec: T.d90, label: '90 d', caption: 'Three months: about 70 % of original strength.', view: cells(0.55, 3.8), highlights: ['scar'] },
    { sec: T.d365, label: '365 d', caption: 'A scar has no hair, glands or papillae, and stays weaker.', view: top, magnifier: cells(0.3, 0.6), highlights: ['scar', 'hair-terminal'] },
  ]
  if (infected) kfs.push({ sec: T.d2, label: '2 d', caption: infection, highlights: ['clot'] })
  if (hypertrophic) kfs.push({ sec: T.w6, label: '6 wk', caption: 'Under tension the scar overgrows, but stays within the wound.', view: cells(0.55, 3.8), highlights: ['scar', 'myofibroblast'] })
  return kfs.sort((a, b) => a.sec - b.sec)
}

// ---------------------------------------------------------------------------------------------
// Props: two 4-0 stitches (true 0.15 mm thread) and the gauze pressure ghost. Built in enter, posed in pose.

/** One simple interrupted stitch in local coords (x along the wound, y across, z up from the surface). */
function stitchCurve() {
  const b = BITE_MM
  const d = SUTURE_LOOP_DEPTH_MM
  const pts = [
    [0, -b, 0.02], [0, -b - 0.25, -0.8], [0, -b - 0.1, -1.8], [0, -1.6, -d + 0.3], [0, 0, -d], [0, 1.6, -d + 0.3],
    [0, b + 0.1, -1.8], [0, b + 0.25, -0.8], [0, b, 0.02], [0, b - 0.9, 0.32], [0, 0.6, 0.42], [0, -0.6, 0.42], [0, -b + 0.9, 0.32],
  ]
  return new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z)), true, 'centripetal')
}

const sutureMaterial = (ctx) => {
  const clip = Array.isArray(ctx?.clipPlanes) && ctx.clipPlanes.length ? ctx.clipPlanes : null
  return new MeshStandardMaterial({ color: PROP_COLOURS.suture, roughness: 0.35, metalness: 0, clippingPlanes: clip })
}
const gauzeMaterial = () => new MeshStandardMaterial({ color: PROP_COLOURS.gauze, roughness: 1, transparent: true, opacity: 0, depthWrite: false })

/** Boot warm-up (SPEC-ERRATA WP8-12 / WP1b-13, LEAD RESOLUTION LR-14): one tiny mesh per prop material variant, so
 * the first entry compiles nothing. The materials are kept (never disposed) so their programs stay cached. */
function warmup(ctx) {
  const g = new BoxGeometry(0.01, 0.01, 0.01)
  return [sutureMaterial(ctx), gauzeMaterial()].map((m) => {
    const mesh = new Mesh(g, m)
    mesh.layers.set(LOD.PROPS)
    return mesh
  })
}

function buildProps(ctx, variants) {
  const group = new Group()
  group.name = 'cut-laceration-props'
  const sutureMat = sutureMaterial(ctx)
  const r = REPAIR.sutureDiameterMm / 2
  const tube = new TubeGeometry(stitchCurve(), 200, r, 8, true)
  const knot = new SphereGeometry(0.22, 12, 8) // ~3 throws of 0.15 mm thread
  const along = isAlong(variants)
  const stitches = STITCH_AT.map((s, i) => {
    const g = new Group()
    g.name = `suture-${i}`
    const m = new Mesh(tube, sutureMat)
    const k = new Mesh(knot, sutureMat)
    k.position.set(0, 0.9, 0.42)
    for (const o of [m, k]) o.layers.set(LOD.PROPS)
    g.add(m, k)
    g.rotation.z = along ? 0 : -Math.PI / 2
    g.userData.at = along ? [s, PATH_COORD] : [PATH_COORD, s]
    g.visible = false
    group.add(g)
    return g
  })
  const gauzeMat = gauzeMaterial()
  const gauze = new Mesh(new BoxGeometry(11, 11, 1.2), gauzeMat) // folded gauze pad, larger than the block
  gauze.position.set(0, 0, 0.65)
  gauze.layers.set(LOD.PROPS)
  gauze.visible = false
  group.add(gauze)
  group.layers.set(LOD.PROPS)
  ctx.scenarioLayer?.add(group)
  return { group, stitches, gauze, geometries: [tube, knot, gauze.geometry], materials: [sutureMat, gauzeMat] }
}

/** Browser only (§5.10): props follow (state) alone — stitches while in place, the gauze ghost around 3 min. */
function pose(ctx, state) {
  const live = LIVE.get(ctx)
  if (!live?.props) return
  const { stitches, gauze } = live.props
  const s = state.props?.sutures
  for (const g of stitches) {
    g.visible = !!s?.on
    if (!g.visible) continue
    const [x, y] = g.userData.at
    g.position.set(x, y, layerStack(x, y, state).zTop)
  }
  const op = state.props?.gauze?.opacity ?? 0
  gauze.visible = op > 0
  gauze.material.opacity = 0.3 * op // a ghost: shows pressure without hiding the wound
}

const SOURCES = ['robbins', 'singer1999', 'gurtner2008', 'hinz2007', 'levenson1965', 'robson1973', 'borges1984', 'ito2005', 'rittie2013', 'weedon', 'wester1979', 'cines2014', 'odland1968', 'weisel2005', 'schubert1989']
const LIVE = new WeakMap()

export default {
  id: 'cut-laceration',
  mode: 'cuts',
  title: 'Deep laceration into fat',
  subtitle: 'Through all of the dermis into the fat',
  priority: 'P0',
  clock: { kind: 'log', spanSec: 365 * DAY, tauSec: 30 },
  playSeconds: 45,
  variants: [
    DIRECTION_VARIANT,
    { key: 'closure', label: 'Closure', options: [{ value: 'sutured', label: 'Two 4-0 sutures' }, { value: 'open', label: 'Left open' }], default: 'sutured' },
    { key: 'infected', label: 'Infection', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }], default: 'off', when: (v) => v.closure === 'open' },
    { key: 'hypertrophic', label: 'Hypertrophic scar', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }], default: 'off', when: (v) => v.closure === 'sutured' && v.direction === 'along-arm' },
  ],
  keyframes: (variants) => carryForward(keyframes(variants)),
  /** Timeline phase bands (SPEC-ERRATA WP8-1; overlapping, wounds §4). */
  phases: (variants) => {
    const { sutured, infected } = flags(variants)
    const delay = infected ? INFECTION.end - INFECTION.start : 0
    return [
      phase('haemostasis', 0, T.m10),
      phase('inflammation', T.m10, (sutured ? T.d7 : T.d10) + delay),
      phase('proliferation', REPAIR.reepiOnsetSec, T.d21 + delay),
      phase('remodelling', T.d21 + delay, T.d365),
    ]
  },
  sources: SOURCES,
  caveats: [
    'The sides vary along the cut. Local wall contours are illustrative, and the model does not predict tearing under load.',
    'Wound contraction rate and re-epithelialisation speed are mostly animal data.',
    'The forearm is a low-risk keloid site for this phototype, so keloid is not shown.',
    'The cutaneous vein is not present under every square centimetre; here it crosses the cut.',
    'The infected branch delays healing by five days for illustration; real courses vary.',
    'The model estimates immune cell densities. Blood cell counts and the spacing of fibrin strands are illustrative.',
  ],
  warmup,
  enter(ctx, variants) {
    const live = { labels: [], anchors: [], pins: [], props: null }
    live.anchors = publishCutAnchors(ctx, variants, PATH_COORD)
    const along = isAlong(variants)
    if (ctx.anchors?.set) {
      live.anchors.push(
        ctx.anchors.set('CUT.suture', (i) => {
          const s = ctx.state?.props?.sutures
          if (!s?.on) return null
          const at = STITCH_AT[Math.max(0, Math.min(STITCH_AT.length - 1, Number(i) || 0))]
          const [x, y] = along ? [at, PATH_COORD + 0.9] : [PATH_COORD + 0.9, at]
          return [x, y, layerStack(x, y, ctx.state).zTop + 0.42]
        }),
      )
    }
    live.labels = registerLabels(ctx, [
      { id: 'clot', anchor: 'CUT.face@0.6', kind: 'face' },
      { id: 'scab', anchor: 'CUT.crust', kind: 'face' },
      { id: 'epithelial-tongue', anchor: 'CUT.front', kind: 'face' },
      { id: 'granulation', anchor: 'CUT.face@3.2', kind: 'face' },
      { id: 'myofibroblast', anchor: 'brick:myofibroblast', kind: 'cell' },
      { id: 'scar', anchor: 'CUT.face@0.6', kind: 'face' },
      { id: 'suture', anchor: 'CUT.suture@0', kind: 'free' },
    ], SOURCES)
    if (ctx.micro?.pinRegion) live.pins.push(ctx.micro.pinRegion({ center: along ? [-4.9, PATH_COORD, -0.6] : [PATH_COORD, -4.9, -0.6], radius: 0.4, id: 'cut-laceration' }))
    live.props = buildProps(ctx, variants)
    LIVE.set(ctx, live)
  },
  update,
  pose,
  exit(ctx) {
    const live = LIVE.get(ctx)
    if (!live) return
    removeAll(live.labels)
    for (const rm of live.anchors.splice(0)) rm()
    for (const un of live.pins.splice(0)) un()
    if (live.props) {
      live.props.group.removeFromParent()
      for (const g of live.props.geometries) g.dispose()
      for (const m of live.props.materials) m.dispose()
      live.props = null
    }
    LIVE.delete(ctx)
  },
}
