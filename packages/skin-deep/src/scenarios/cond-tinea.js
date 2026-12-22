// src/scenarios/cond-tinea.js — WP7. Ringworm, tinea corporis (SPEC §4.2.3, diseases §4).
// The block sits on the advancing edge of a ring centred 18 mm away at (-18, -8):
//   Z1 = ring, radius r(t) = 9 + 2 mm/week (estimate, diseases §4.3), width 3 mm, feather 0.8 (active edge)
//   Z2 = disc, radius r(t) - width/2 ("partly cleared centre")
// Hyphae (3 um) live in dead keratin only: every hypha field here is confined to the stratum corneum (the depth
// gauge reads the SC bottom), never the living epidermis or dermis. Variants: terbinafine from week 6 (ring
// frozen at 21 mm), steroid (tinea incognito: redness fades, fungus spreads, band 5 mm and blurred), none.
// Readings of cells the table leaves empty are logged in SPEC-ERRATA (WP7-3).

import { WEEK } from '../core/timeline-math.js'
import {
  applyTracks, trackValue, addZoneFrom, setPigment, fillForward, weekLabel, gauge, registerLabels, releaseAll,
  pinTargets, showLabels, CAPILLARY_APEX_UM,
} from './cond-shared.js'

const W = WEEK
const C = [-18, -8] // ring centre (mm)
const R0_MM = 9 // radius at week 0
const ADVANCE_MM_PER_WEEK = 2 // estimate (diseases §4.3)
const RING_W_MM = 3 // active edge width (diseases §4.3)
const TREAT_WEEK = 6
const SCALE_ELEV_PER_SCALE = 30 / 0.5 // weeks 3-6: scale 0.5 <-> extraElevUm 30 (fine scale on the edge)
const CORNER_MM = Math.hypot(-5 - -18, -5 - -8) // block corner (-5, -5) nearest the ring centre: 13.34 mm

/** Ring centre-line radius (mm) at sec for the treatment variant. */
export function ringRadiusMm(sec, treatment) {
  const w = sec / W
  return R0_MM + ADVANCE_MM_PER_WEEK * (treatment === 'antifungal' ? Math.min(w, TREAT_WEEK) : w)
}
const ringWidth = (sec, treatment) => (treatment === 'steroid' ? trackValue([[6 * W, RING_W_MM], [10 * W, 5]], sec) : RING_W_MM)
const ringFeather = (sec, treatment) => (treatment === 'steroid' ? trackValue([[6 * W, 0.8], [10 * W, 1.6]], sec) : 0.8)

// Z1 (active edge). Hyphae are the ring itself from week 0; the host reaction rises during week 2-3 (incubation
// shows "still nothing in block") and plateaus over weeks 3-6.
const EDGE_ONSET = {
  'microbes.hyphae': [[0, 1]],
  'epi.neutroSC': [[2 * W, 0], [3 * W, 6]],
  'epi.spongiosis': [[2 * W, 0], [3 * W, 0.2]],
  'surface.erythema': [[2 * W, 0], [3 * W, 0.55]],
  'surface.scale': [[2 * W, 0], [3 * W, 0.5]],
  'dermis.infiltrate.lymph': [[2 * W, 0], [3 * W, 0.3]],
}
const EDGE_AFTER = {
  antifungal: {
    'microbes.hyphae': [[6 * W, 1], [8 * W, 0.2], [10 * W, 0]],
    'surface.erythema': [[6 * W, 0.55], [8 * W, 0.2], [10 * W, 0.03]],
    'surface.scale': [[6 * W, 0.5], [8 * W, 0.2], [10 * W, 0]],
    'epi.neutroSC': [[6 * W, 6], [10 * W, 0]],
    'epi.spongiosis': [[6 * W, 0.2], [10 * W, 0]],
    'dermis.infiltrate.lymph': [[6 * W, 0.3], [10 * W, 0]],
  },
  // steroid week 6-10 values reached by week 8 and held; the immune reaction is suppressed with the redness
  steroid: {
    'microbes.hyphae': [[6 * W, 1], [8 * W, 1.5]],
    'surface.erythema': [[6 * W, 0.55], [8 * W, 0.2]],
    'surface.scale': [[6 * W, 0.5], [8 * W, 0.15]],
  },
  none: {},
}
// Z2 (partly cleared centre)
const CENTRE_ONSET = {
  'surface.erythema': [[2 * W, 0], [3 * W, 0.1]],
  'surface.scale': [[2 * W, 0], [3 * W, 0.1]],
}
const CENTRE_PIH = [[2 * W, 0], [3 * W, 0.1]]
const CENTRE_AFTER = {
  antifungal: { 'surface.erythema': [[6 * W, 0.1], [10 * W, 0.03]], 'surface.scale': [[6 * W, 0.1], [10 * W, 0]] },
  // tinea incognito: no central clearing; the fungus fills the centre as well
  steroid: { 'microbes.hyphae': [[6 * W, 0], [8 * W, 1.5]], 'surface.erythema': [[6 * W, 0.1], [8 * W, 0.2]], 'surface.scale': [[6 * W, 0.1], [8 * W, 0.15]] },
  none: {},
}
const SPORES = [[0, 0.2], [2 * W, 0]] // week 0: spores (4 um) land and germinate within 2 weeks

const merge = (a, b) => {
  const o = {}
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = b[k] ? [...(a[k] ?? []), ...b[k]] : a[k]
  return o
}
const EDGE = Object.fromEntries(Object.keys(EDGE_AFTER).map((k) => [k, merge(EDGE_ONSET, EDGE_AFTER[k])]))
const CENTRE = Object.fromEntries(Object.keys(CENTRE_AFTER).map((k) => [k, merge(CENTRE_ONSET, CENTRE_AFTER[k])]))

// ---------------------------------------------------------------------------------------------

const VIEW = { target: 'surf:-4.6,-4.6', dir: [-0.3, -0.7, 0.65], H: 1.6 }
// From week 3 the camera frames the active edge where it crosses the block (QC UX-11), looking down steeply enough
// that the red scaly band, the paler cleared side and the untouched side read against each other. Targets lie on the
// ring centre-line: r 15 mm at week 3, r 21 mm at week 6 (antifungal: frozen there).
const DIR_EDGE = [-0.3, -0.42, 0.86]
const edgeView = (x, y, H = 7) => ({ target: `surf:${x},${y}`, dir: DIR_EDGE, H })
const MAG_DIR = [0, -0.97, 0.24]
/** Radial-face x where the ring centre-line crosses y = -5 at radius r (for magnifier targets). */
const faceX = (r) => C[0] + Math.sqrt(r * r - (-5 - C[1]) ** 2)
const magFace = (x, Hm = 0.12) => ({ target: `face:-y:x=${x.toFixed(2)}:d=0.03`, dir: MAG_DIR, H: Hm })

function keyframesFor(treatment) {
  const k = [
    { sec: 0, label: 'Week 0', caption: 'Fungal spores land on dead keratin and germinate.', view: VIEW, magnifier: { target: 'surf:-4.6,-4.6', dir: [-0.3, -0.3, 0.9], H: 0.06 }, highlights: ['corneocyte'] },
    { sec: 2 * W, label: 'Week 2', caption: "It's a fungus, not a worm, and it lives only in dead keratin.", view: magFace(-4.75, 0.68), magnifier: magFace(-4.8), highlights: ['hyphae', 'stratum-corneum'] },
    { sec: 3 * W, label: 'Week 3', caption: 'The ring grows outward; inflammation follows the living edge.', view: edgeView(-2.5, -2.6), magnifier: magFace(faceX(17)), highlights: ['hyphae', 'stratum-corneum', 'surface'] },
  ]
  if (treatment === 'antifungal') {
    k.push(
      { sec: 6 * W, label: 'Week 6', caption: 'Treatment stops the advance.', view: edgeView(1.2, 0), magnifier: magFace(faceX(21)), highlights: ['hyphae'] },
      // week 10 ("near normal") has no caption in §4.2.3: the week-8 caption stays to the end
      { sec: 8 * W, label: 'Week 8', caption: 'Dead fungus leaves as the stratum corneum is shed.', view: magFace(faceX(21), 0.52), highlights: ['stratum-corneum', 'corneocyte'] },
    )
  } else if (treatment === 'steroid') {
    k.push({ sec: 6 * W, label: 'Week 6', caption: 'A steroid hides the redness while the fungus spreads.', view: edgeView(1.2, 0, 8), magnifier: magFace(faceX(21)), highlights: ['hyphae'] })
  } else {
    k.push({ sec: 6 * W, label: 'Week 6', caption: 'Untreated, the ring keeps spreading about 2 mm a week.', view: edgeView(1.8, 0.8, 9), magnifier: magFace(faceX(21)), highlights: ['hyphae', 'surface'] })
  }
  return fillForward(k)
}
const KEYFRAMES = { antifungal: keyframesFor('antifungal'), steroid: keyframesFor('steroid'), none: keyframesFor('none') }

let handles = null
let pins = null

export default {
  id: 'cond-tinea',
  mode: 'conditions',
  title: 'Ringworm (tinea corporis)',
  subtitle: 'A fungus in dead keratin, advancing as a ring',
  priority: 'P0',
  clock: { kind: 'linear', spanSec: 10 * W, label: weekLabel },
  playSeconds: 45,
  variants: [
    { key: 'treatment', label: 'Treatment', options: [{ value: 'antifungal', label: 'Terbinafine from week 6' }, { value: 'steroid', label: 'Steroid cream (tinea incognito)' }, { value: 'none', label: 'None' }], default: 'antifungal' },
  ],
  keyframes: (v) => KEYFRAMES[v.treatment] ?? KEYFRAMES.antifungal,
  sources: ['weedon', 'bolognia'],
  caveats: [
    'The edge advance rate (2 mm a week) is an estimate; real rings vary from about 1 to 5 mm a week.',
    'Ringworm is a fungus, not a worm. Its hyphae stay in the dead stratum corneum and never reach living cells or vessels.',
    'Neutrophils and lymphocytes are a representative subsample; on darker skin the ring looks brown or grey rather than pink.',
  ],

  enter(ctx, variants) {
    handles = registerLabels(ctx, [{ id: 'hyphae', anchor: 'brick:hypha', kind: 'cell' }], this.sources)
    pins = pinTargets(ctx, this.id, this.keyframes(variants))
  },

  update(state, sec, env, variants) {
    const tr = variants.treatment
    const r = ringRadiusMm(sec, tr)
    const w = ringWidth(sec, tr)
    const feather = ringFeather(sec, tr)
    applyTracks(state.zones[0].fields, sec, { 'microbes.spores': SPORES })
    const base = state.zones[0].fields

    const z1 = addZoneFrom(state, { id: 'Z1', label: 'Active edge', mask: { kind: 'ring', c: C, r, w }, feather, profile: 'flat' }, base)
    const f = z1.fields
    applyTracks(f, sec, EDGE[tr] ?? EDGE.antifungal)
    if (tr === 'steroid' && sec > 6 * W) {
      // the steroid suppresses the immune reaction in step with the redness
      const k = f.surface.erythema / 0.55
      f.epi.neutroSC = 6 * k
      f.epi.spongiosis = 0.2 * k
      f.dermis.infiltrate.lymph = 0.3 * k
    }
    f.surface.extraElevUm = f.surface.scale * SCALE_ELEV_PER_SCALE // stratum-corneum scale (elevDermal 0, RV-2)

    const z2 = addZoneFrom(state, { id: 'Z2', label: 'Partly cleared centre', mask: { kind: 'disc', c: C, r: r - w / 2 }, feather, profile: 'flat' }, base)
    const g = z2.fields
    applyTracks(g, sec, CENTRE[tr] ?? CENTRE.antifungal)
    g.surface.extraElevUm = g.surface.scale * SCALE_ELEV_PER_SCALE
    setPigment(g, 'pih', trackValue(CENTRE_PIH, sec))

    // Hyphae never pass the granular layer: their deepest point is the bottom of the stratum corneum.
    const hyphaeUm = Math.max(f.microbes.hyphae > 0.01 ? f.sc.thicknessUm : 0, g.microbes.hyphae > 0.01 ? g.sc.thicknessUm : 0)
    state.gauges.push(
      gauge('hyphae-depth', 'Deepest hyphae below the surface', hyphaeUm, 'um', 0, 100, { marks: [{ v: CAPILLARY_APEX_UM, label: 'nearest capillary' }] }),
      gauge('ring-radius', 'Ring radius', r, 'mm', 0, 30, { marks: [{ v: CORNER_MM - RING_W_MM / 2, label: 'edge reaches the block' }] }),
    )
    state.props = { ring: { c: C, r, w } }
  },

  pose(ctx, state) {
    const z1 = state.zones.find((z) => z.id === 'Z1')?.fields
    const z2 = state.zones.find((z) => z.id === 'Z2')?.fields
    showLabels(handles, { hyphae: (z1?.microbes.hyphae ?? 0) > 0.05 || (z2?.microbes.hyphae ?? 0) > 0.05 })
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    handles = null
    pins = null
  },
}
