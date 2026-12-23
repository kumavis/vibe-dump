// src/scenarios/cond-melanoma.js — WP7. Benign mole vs melanoma (SPEC §4.2.6, diseases §7).
// Z1 = blob at (0, 0): a symmetric naevus (clock: age 10-60 y) or an asymmetric melanoma (clock: 0-36 months).
// Breslow runs from the top of the granular layer OVER the lesion (from the ulcer base when ulcerated) to the
// deepest tumour cell; an exophytic nodule raises that granular layer by exoUm, so the deepest cell lies
// 0.018 + depthMm - exoUm/1000 mm below the baseline surface plane (§4.2.6 engine rule). The raised nodule is a
// second blob zone Z2 inside the lesion carrying the same fields plus extraElevUm = exoUm, elevDermal 1 (RV-7).
// The Breslow probe (3D ruler, scenario layer) drops from the granular-layer top to the deepest cell; reference
// lines at 0.8 / 1 / 2 / 4 mm sit on the radial face. Gauges: Breslow (mm) and AJCC 8th T category.
// Sources: gershenwald2017, pampena2017, tsao2003, abbasi2004, weedon, mckee. Readings: SPEC-ERRATA WP7-6.

import { YEAR, MONTH } from '../core/timeline-math.js'
import {
  applyTracks, trackValue, addZoneFrom, setPigment, fillForward, monthLabel, ageLabel, gauge, registerLabels,
  releaseAll, pinTargets, showLabels, makeSegments, makeFaceDepthLines, microtomeOf, pointBelow, ajccT, ajccOrdinal,
  lineWarmup,
} from './cond-shared.js'

const Y = YEAR
const MO = MONTH
const C = [0, 0]
const T_LINES_MM = [0.8, 1, 2, 4] // AJCC 8th Breslow thresholds (gershenwald2017)
const NAEVUS_SEED = 7601
const MELANOMA_SEED = 7602

// Naevus (§4.2.6), age in seconds. Kind switches midway between the keyframes that name it.
const NAEVUS = {
  'tumour.radiusMm': [[10 * Y, 1], [25 * Y, 2]],
  'tumour.nests': [[10 * Y, 0.6]],
  'tumour.depthMm': [[10 * Y, 0], [25 * Y, 0.4], [50 * Y, 0.6]],
  'tumour.maturation': [[10 * Y, 0], [25 * Y, 0.5], [50 * Y, 1]],
  'surface.extraElevUm': [[10 * Y, 0], [25 * Y, 150]], // compound naevus: dermal nests raise the skin (elevDermal 1)
}
// uniform medium brown, held through the compound years and fading only in the dermal decade (§4.2.6 age 50: 0.3;
// QC F25: smoothstep 25 -> 50 left the age-37 mole at 0.46, a faint smudge beside the melanoma)
const NAEVUS_PIGMENT = [[10 * Y, 0.6], [25 * Y, 0.6], [40 * Y, 0.6], [50 * Y, 0.3]]
const naevusKind = (sec) => (sec < 17.5 * Y ? 'naevus-j' : sec < 37.5 * Y ? 'naevus-c' : 'naevus-d')

// Melanoma (§4.2.6), months.
// The radial (in situ) phase holds depth 0 until MICROINVASION_MO, so the in-situ caption is never shown beside a
// Breslow depth or a T1 stage (QC F2); invasion then runs through the §4.2.6 values at months 12, 24 and 36.
const MICROINVASION_MO = 6
const MELANOMA = {
  'tumour.radiusMm': [[0, 3], [12 * MO, 4]],
  'tumour.depthMm': [[0, 0], [MICROINVASION_MO * MO, 0], [12 * MO, 0.6], [24 * MO, 1.5], [36 * MO, 4.5]],
  'tumour.pagetoid': [[0, 0.6]],
  'tumour.exoUm': [[12 * MO, 0], [24 * MO, 200], [36 * MO, 1500]],
  'tumour.mitoses': [[12 * MO, 0], [24 * MO, 1]],
  'tumour.ulcer': [[24 * MO, 0], [36 * MO, 1]],
}
const MELANOMA_PIGMENT = { amount: 0.8, mottling: 0.8 } // tan / dark brown / black, variegated (amount: WP7-6)
const NODULE_R = [[12 * MO, 1.0], [24 * MO, 1.5], [36 * MO, 2.5]] // design: the raised vertical-growth nodule

// ---------------------------------------------------------------------------------------------

const CUT = { microtome: { axis: 'x', pos: C[0] } } // section through the lesion centre, beside the radial face
// Follow the advancing front without losing the surface reference for Breslow depth.
const section = (depth, H) => ({ target: pointBelow(...C, depth), dir: [-0.97, -0.16, 0.22], H, minWidth: 0.66 * H })
const MAG_DIR = [-0.97, 0, 0.24]
const mag = (depthMm, Hm) => ({ target: pointBelow(C[0], C[1], depthMm), dir: MAG_DIR, H: Hm })

const KF_NAEVUS = fillForward([
  { sec: 10 * Y, label: 'Age 10', caption: 'A mole starts as tidy nests at the junction.', view: section(0.09, 0.48), magnifier: mag(0.07, 0.15), overrides: CUT, highlights: ['naevus-nest', 'dej'] },
  { sec: 25 * Y, label: 'Age 25', caption: 'Cells drop into the dermis and get smaller as they go deeper.', view: section(0.22, 1.3), magnifier: mag(0.15, 0.6), highlights: ['naevus-nest', 'papillary-dermis'] },
  { sec: 50 * Y, label: 'Age 50', caption: 'Older moles fade; benign cells mature with depth.', view: section(0.3, 3.3), magnifier: mag(0.3, 0.8), highlights: ['naevus-nest', 'hair-terminal'] },
])
/** Time (sec, within [a, b]) at which a monotone track first reaches `v` (bisection; deterministic). */
function crossing(track, v, a, b) {
  let lo = a
  let hi = b
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if (trackValue(track, mid) < v) lo = mid
    else hi = mid
  }
  return hi
}
// Keyframes at every AJCC T change of the live gauge, so a persistent caption never names a stage the gauges have
// left (§5.10 rule 3; QC UX-3, F2). Breslow is recorded to 0.1 mm (ajccT), so T1b starts at 0.75 mm, T2 at 1.05 mm,
// T3 at 2.05 mm, T4 at 4.05 mm; the ulcer passes 0.5 (the 'b' suffix) at month 30.
const DEPTH = MELANOMA['tumour.depthMm']
const ULCER_SEC = crossing(MELANOMA['tumour.ulcer'], 0.5, 24 * MO, 36 * MO)
export const MELANOMA_T_TIMES = Object.freeze({
  T1b: crossing(DEPTH, 0.75, 12 * MO, 24 * MO),
  T2a: crossing(DEPTH, 1.05, 12 * MO, 24 * MO),
  T3a: crossing(DEPTH, 2.05, 24 * MO, 36 * MO),
  T3b: ULCER_SEC,
  T4b: crossing(DEPTH, 4.05, 24 * MO, 36 * MO),
})
const TT = MELANOMA_T_TIMES
const moLabel = (sec) => `Month ${Math.round(sec / MO)}`
const KF_MELANOMA = fillForward([
  { sec: 0, label: 'Month 0', caption: 'Melanoma in situ: single cells climbing upward, above the membrane.', view: section(0.06, 0.36), magnifier: mag(0.06, 0.15), overrides: CUT, highlights: ['pagetoid', 'basement-membrane'] },
  { sec: MICROINVASION_MO * MO, label: `Month ${MICROINVASION_MO}`, caption: 'Microinvasion: a few cells cross the membrane into the papillary dermis.', view: section(0.17, 0.85), magnifier: mag(0.1, 0.3), highlights: ['breslow', 'basement-membrane'] },
  { sec: 12 * MO, label: 'Month 12', caption: 'Breslow 0.6 mm: thin melanoma, T1a.', view: section(0.38, 1.65), magnifier: mag(0.35, 0.8), highlights: ['breslow', 'reticular-dermis'] },
  { sec: TT.T1b, label: moLabel(TT.T1b), caption: 'Past 0.8 mm the thin melanoma is staged T1b.', view: section(0.5, 2), highlights: ['breslow', 'reticular-dermis'] },
  { sec: TT.T2a, label: moLabel(TT.T2a), caption: 'Deeper than 1 mm: now T2a. The tumour grows down, not just out.', view: section(0.7, 2.6), magnifier: mag(0.5, 1.4), highlights: ['breslow', 'reticular-dermis'] },
  { sec: 24 * MO, label: 'Month 24', caption: '1.5 mm, T2a: on this thin skin it already touches the fat.', view: section(0.85, 3.5), magnifier: mag(0.6, 1.8), highlights: ['breslow', 'hypodermis'] },
  { sec: TT.T3a, label: moLabel(TT.T3a), caption: 'Past 2 mm: T3a. A raised nodule grows in the vertical phase.', view: section(1, 4.9), highlights: ['breslow', 'hypodermis'] },
  { sec: TT.T3b, label: moLabel(TT.T3b), caption: 'The skin over the nodule breaks down: ulceration makes it T3b.', view: section(1.3, 6.5), magnifier: mag(0.8, 3), highlights: ['breslow', 'hypodermis'] },
  { sec: TT.T4b, label: moLabel(TT.T4b), caption: 'Past 4 mm and ulcerated: T4b, the highest T category.', view: section(1.5, 8.5), magnifier: mag(1.0, 4), highlights: ['breslow', 'hypodermis', 'lymphatic'] },
  { sec: 36 * MO, label: 'Month 36', caption: '4.5 mm and ulcerated: T4b. Depth decides prognosis.', view: section(1.6, 9.5), magnifier: mag(1.0, 4), highlights: ['breslow', 'hypodermis', 'lymphatic'] },
])

let handles = null
let pins = null
let probe = null
let tLines = null

const fieldsOf = (state, id) => state?.zones?.find((z) => z.id === id)?.fields ?? null

export default {
  id: 'cond-melanoma',
  mode: 'conditions',
  title: 'Benign mole vs melanoma',
  subtitle: 'Breslow depth decides prognosis',
  priority: 'P0',
  clock: (v) => (v.lesion === 'naevus'
    ? { kind: 'linear', spanSec: 50 * Y, s0Sec: 10 * Y, label: ageLabel }
    : { kind: 'linear', spanSec: 36 * MO, label: monthLabel }),
  playSeconds: 45,
  variants: [
    { key: 'lesion', label: 'Lesion', options: [{ value: 'naevus', label: 'Benign mole (naevus)' }, { value: 'melanoma', label: 'Melanoma' }], default: 'melanoma' },
  ],
  keyframes: (v) => (v.lesion === 'naevus' ? KF_NAEVUS : KF_MELANOMA),
  sources: ['gershenwald2017', 'pampena2017', 'tsao2003', 'abbasi2004', 'weedon', 'mckee'],
  caveats: [
    'About 70 % of melanomas arise on their own, not from a mole, and a given mole very rarely turns into melanoma.',
    'Pink (amelanotic) melanomas exist and matter in fair, red-haired skin like this; melanoma is not always black.',
    'Breslow is measured from the granular layer over the lesion (or the ulcer base), so a raised nodule counts.',
    'Tumour and naevus cells are a representative subsample at true size; moles look darker on darker skin.',
  ],

  /** Boot warm-up (LEAD RESOLUTION LR-14): the x-ray probe and the face lines (shared line materials). */
  warmup: () => lineWarmup([['#FFFFFF', false], ['#FFFFFF', true]]),

  enter(ctx, variants) {
    const melanoma = variants.lesion !== 'naevus'
    handles = registerLabels(ctx, melanoma
      ? [
        { id: 'pagetoid', anchor: 'brick:melanomaCell', kind: 'cell' },
        {
          // the x-ray probe is drawn at block zoom too, so its chip may show up to the H 9 main view (QC UX-15)
          id: 'breslow', kind: 'interior', def: { maxH: 12 },
          anchor: () => {
            const b = ctx.state?.props?.breslow
            return b && b.depthMm > 0 ? [b.c[0], b.c[1], (b.topZ + b.bottomZ) / 2] : null
          },
        },
        {
          // the four AJCC lines on the radial face carry their own chip (QC UX-15)
          id: 'mel-t-lines', kind: 'face', priority: 7,
          def: { text: 'Lines at 0.8, 1, 2 and 4 mm: AJCC T limits', description: 'Breslow depth thresholds of the AJCC 8th T categories, measured from the granular layer.', band: 'macro', minH: 1.5 },
          anchor: () => tLines?.pointOn(2, 0.93) ?? null,
        },
      ]
      : [{ id: 'naevus-nest', anchor: 'brick:naevusCell', kind: 'cell' }], this.sources)
    pins = pinTargets(ctx, this.id, this.keyframes(variants))
    if (melanoma) {
      probe = makeSegments(3, '#FFFFFF', 'cond-melanoma:breslow-probe') // shaft + top and bottom bars
      tLines = makeFaceDepthLines(T_LINES_MM, '#FFFFFF', 'cond-melanoma:breslow-lines')
      ctx.scenarioLayer?.add(probe.obj, tLines.obj)
      probe.obj.visible = false
    }
  },

  update(state, sec, env, variants) {
    if (variants.lesion === 'naevus') {
      const r = trackValue(NAEVUS['tumour.radiusMm'], sec)
      const z1 = addZoneFrom(state, { id: 'Z1', label: 'Mole', mask: { kind: 'blob', c: C, r, irregularity: 0.03, seed: NAEVUS_SEED }, feather: 0.1, profile: 'dome' })
      const f = z1.fields
      applyTracks(f, sec, NAEVUS)
      f.tumour.kind = naevusKind(sec)
      f.surface.elevDermal = 1 // dermal nests carry the dome (SPEC-ERRATA RV-2)
      setPigment(f, 'naevus', trackValue(NAEVUS_PIGMENT, sec))
      state.gauges.push(gauge('naevus-depth', 'Depth of mole cells (benign, not staged)', f.tumour.depthMm, 'mm', 0, 5))
      state.props = { breslow: null }
      return
    }

    const z1 = addZoneFrom(state, { id: 'Z1', label: 'Melanoma', mask: { kind: 'blob', c: C, r: trackValue(MELANOMA['tumour.radiusMm'], sec), irregularity: 0.25, seed: MELANOMA_SEED }, feather: 0.25, profile: 'flat' })
    const f = z1.fields
    applyTracks(f, sec, MELANOMA)
    f.tumour.kind = 'melanoma'
    setPigment(f, 'melanoma', MELANOMA_PIGMENT.amount, { mottling: MELANOMA_PIGMENT.mottling })
    // Z2: the raised nodule (same fields; the surface over it rises by exoUm, carried by the dermis)
    const z2 = addZoneFrom(state, { id: 'Z2', label: 'Raised nodule', mask: { kind: 'blob', c: C, r: trackValue(NODULE_R, sec), irregularity: 0.1, seed: MELANOMA_SEED + 1 }, feather: 0.2, profile: 'dome' }, f)
    z2.fields.surface.extraElevUm = f.tumour.exoUm
    z2.fields.surface.elevDermal = 1

    const depth = f.tumour.depthMm
    const ulcerated = f.tumour.ulcer >= 0.5
    const T = ajccT(depth, ulcerated)
    // probe top: the granular-layer top (SC bottom) over the lesion centre, from the live layer stack
    const topZ = env.layerStack(C[0], C[1], state).scBot
    state.props = { breslow: { c: C, topZ, bottomZ: topZ - depth, depthMm: depth, ulcerated, tCategory: T } }
    state.gauges.push(
      gauge('breslow', 'Breslow thickness', depth, 'mm', 0, 5, { zone: 'Z1', marks: T_LINES_MM.map((v) => ({ v, label: `${v} mm` })) }),
      gauge('ajcc-t', 'AJCC T category', ajccOrdinal(T), '', 0, 4, { zone: 'Z1', text: T, marks: [{ v: 1, label: 'T1' }, { v: 2, label: 'T2' }, { v: 3, label: 'T3' }, { v: 4, label: 'T4' }] }),
    )
  },

  pose(ctx, state) {
    const b = state.props?.breslow
    if (probe) {
      probe.obj.visible = !!b && b.depthMm > 0
      if (b) {
        const [x, y] = b.c
        const w = 0.1 // half width of the bars, mm
        probe.set(0, [x, y, b.topZ], [x, y, b.bottomZ])
        probe.set(1, [x, y - w, b.topZ], [x, y + w, b.topZ])
        probe.set(2, [x, y - w, b.bottomZ], [x, y + w, b.bottomZ])
      }
    }
    if (tLines) tLines.obj.visible = tLines.fit(microtomeOf(ctx, state)) // radial face, trimmed to the kept half
    const f = fieldsOf(state, 'Z1')
    if (f) showLabels(handles, { pagetoid: f.tumour.pagetoid > 0.1, breslow: !!b && b.depthMm > 0, 'naevus-nest': f.tumour.nests > 0.1, 'mel-t-lines': !!tLines?.obj.visible })
    handles?.['mel-t-lines']?.highlight?.(!!tLines?.obj.visible)
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    probe?.dispose()
    tLines?.dispose()
    handles = null
    pins = null
    probe = null
    tLines = null
  },
}

