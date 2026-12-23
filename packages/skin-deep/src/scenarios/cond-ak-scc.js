// src/scenarios/cond-ak-scc.js — WP7. Sun damage to skin cancer: actinic keratosis -> squamous cell carcinoma
// (SPEC §4.2.5, diseases §6). Z0 = photoaged background (solar elastosis under a 60 um grenz zone, lentigines,
// telangiectasia). Z1 = blob at (0.8, -1.2), radius 2.5 mm growing to 4 mm, irregularity 0.15, 'dome'.
// Atypia rises from the basal layer; the basement membrane (epi.bm) stays intact (1) through AK I-III and SCC in
// situ and tears only in invasive SCC, whose depth is measured from the granular layer of the ADJACENT normal
// epidermis (brantsch2008): deepest cell 0.018 + 2.5 = 2.52 mm below the surface plane, in the fat.
// Variant `path`: progress (years 0-8) | cryotherapy at year 2 (log clock over 21 days after freezing).
// Sources: criscione2009, werner2013, brantsch2008, weedon, thompson1993, darlington2003. Readings: SPEC-ERRATA WP7-5.

import { DAY, MIN, YEAR } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import {
  applyTracks, trackValue, addZoneFrom, setPigment, fillForward, relLabel, gauge, registerLabels, releaseAll,
  pinTargets, showLabels, makeFaceDepthLines, microtomeOf, pointBelow, getPath, lineWarmup, SC_UM, VIABLE_UM,
} from './cond-shared.js'
import { setPath } from '../core/fields.js'

const Y = YEAR
const D = DAY
const C = [0.8, -1.2]
const FREEZE = 2 * Y // cryotherapy at year 2
const FREEZE_SEC = 7 // "freezes the patch for about seven seconds" (diseases §6.3: 5-10 s spot freeze)
const THAW_SEC = 3 * MIN // design: the ice ball thaws within minutes
const MARGIN_MM = 1 // ice ball 1 mm beyond the lesion (diseases §6.3)
const HIGH_RISK_MM = 2 // > 2 mm thickness: high-risk SCC (brantsch2008)
const BLOB_SEED = 7501
const INVADE = 7.5 * Y // the membrane gives way (design: half a year of invasive growth to 2.5 mm by year 8)

// Photoaged background (§4.2.5 Z0): elastosis 0.7, grenzUm 60, collagen 0.75, 3 lentigines, telangiectasia 0.4;
// mottling 0.3 as the §4.1.5 photoaged start. Lentigines 1-3 mm (§4.1.6), placed clear of the lesion.
// Solar lentigines are clearly darker than the surrounding tan (diseases §6, macro-anatomy §8): drawn near full
// strength (amount 0.9-1) so the year-0 caption has something to point at (QC F13).
const LENTIGINES = [
  { c: [-3.1, 2.7], r: 0.75, kind: 'lentigo', amount: 1 },
  { c: [3.3, 3.2], r: 0.6, kind: 'lentigo', amount: 0.9 },
  { c: [-4.0, 1.0], r: 0.5, kind: 'lentigo', amount: 0.95 },
]
// The mottling only applies where a zone pigment amount is set (skin-light.glsl), so the photoaged background carries a
// faint lentigo-coloured wash (0.25) that the 0.3 mottling breaks up into the uneven tone of sun-damaged skin (QC F13).
const MOTTLE_AMOUNT = 0.25
function photoage(f) {
  f.dermis.elastosis = 0.7
  f.dermis.grenzUm = 60
  f.dermis.collagen = 0.75
  f.vessels.telangiectasia = 0.4
  setPigment(f, 'lentigo', MOTTLE_AMOUNT, { mottling: 0.3, spots: LENTIGINES })
}

// §4.2.5 progress keyframes (Z1), years.
const PROGRESS = {
  'epi.atypia': [[0, 0], [2 * Y, 0.33], [5 * Y, 0.8], [7 * Y, 1]],
  'sc.parakeratosis': [[0, 0], [2 * Y, 0.7]], // alternating: spared over follicle openings (WP4 pathology)
  'surface.scale': [[0, 0], [2 * Y, 0.5], [5 * Y, 0.7]],
  'surface.erythema': [[0, 0], [2 * Y, 0.35]],
  'epi.viableUm': [[0, VIABLE_UM], [2 * Y, 75], [5 * Y, 110]],
  'dermis.infiltrate.lymph': [[0, 0], [2 * Y, 0.2], [8 * Y, 0.6]],
  'epi.mitosis': [[0, 1], [7 * Y, 5]],
  // invasion starts only at the INVADE keyframe, which carries its own caption: the in-situ caption of year 7 is
  // never shown over a breached membrane or a non-zero invasion gauge (QC F1)
  'epi.bm': [[INVADE, 1], [8 * Y, 0.3]],
  'tumour.depthMm': [[INVADE, 0], [8 * Y, 2.5]],
  'tumour.nests': [[INVADE, 0], [8 * Y, 1]],
  'tumour.pearls': [[INVADE, 0], [8 * Y, 1]],
  'tumour.exoUm': [[INVADE, 0], [8 * Y, 1500]],
  'tumour.ulcer': [[INVADE, 0], [8 * Y, 0.3]],
}
const RADIUS = [[2 * Y, 2.5], [7 * Y, 4]] // 5 mm patch -> 8 mm plaque

// Cryotherapy after FREEZE (sec): every lesion field heals back to the background between +1 d and +21 d.
const HEAL = [[FREEZE + 1 * D, 0], [FREEZE + 14 * D, 0.9], [FREEZE + 21 * D, 1]]
const PALLOR = [[FREEZE - 1, 0], [FREEZE, 1], [FREEZE + FREEZE_SEC, 1], [FREEZE + THAW_SEC, 0]]
// 5 mm blister, split at the DEJ: tense at +1 d, then it dries (diseases §6.3; QC F22): flat by day 6 under a crust that
// is shed by about two weeks, while the epidermis regrows beneath it from the edges and follicles (1-3 weeks).
const BLISTER = [[FREEZE + THAW_SEC, 0], [FREEZE + 1 * D, 400], [FREEZE + 3 * D, 300], [FREEZE + 6 * D, 0]]
const CRUST_UM = [[FREEZE + 3 * D, 0], [FREEZE + 6 * D, 120], [FREEZE + 12 * D, 100], [FREEZE + 17 * D, 0]]
const REGROW = FREEZE + 7 * D
// The blister is a subepidermal serous cleft: the whole elevation is the fluid gap between the dermis and the lifted
// epidermis (surface.elevBlister 1, LEAD RESOLUTION LR-1 resolving SPEC-ERRATA WP7-R5); the dermis stays in place.
const ERYTHEMA_Z1 = [[FREEZE, 0.35], [FREEZE + 1 * D, 0.6], [FREEZE + 21 * D, 0]]
const ERYTHEMA_Z2 = [[FREEZE, 0], [FREEZE + 1 * D, 0.6], [FREEZE + 21 * D, 0]]
const HYPOPIGMENT = [[FREEZE + 1 * D, 0], [FREEZE + 21 * D, 0.2]]
const HEALED_PATHS = ['epi.atypia', 'sc.parakeratosis', 'surface.scale', 'epi.viableUm', 'dermis.infiltrate.lymph', 'epi.mitosis']

// ---------------------------------------------------------------------------------------------

const CUT = { microtome: { axis: 'x', pos: C[0] } } // section through the lesion centre
const NO_CUT = { microtome: null }
const SUN_DAMAGE = { target: 'face:-x:y=-1.2:d=0.2', dir: [-0.97, 0, 0.24], H: 0.84 }
const VIEW_CUT = { target: [0.8, -1.2, -0.8], dir: [-0.96, -0.17, 0.22], H: 6.5, minWidth: 4.6 }
const MAG_DIR = [-0.97, 0, 0.24]
const MAG_ELASTOSIS = { target: 'face:-y:x=-3.5:d=0.2', dir: [0, -0.97, 0.24], H: 0.5 }
const magLesion = (depthMm, Hm) => ({ target: pointBelow(C[0], C[1], depthMm), dir: MAG_DIR, H: Hm })

const KF_EARLY = [
  { sec: 0, label: 'Year 0', caption: 'Decades of UV leave mutated cell clones and damaged dermis.', view: SUN_DAMAGE, magnifier: MAG_ELASTOSIS, overrides: NO_CUT, highlights: ['solar-elastosis', 'grenz-zone'] },
]
const kfAk1 = (sec, H) => ({ sec, label: 'Year 2', caption: 'Actinic keratosis: disordered cells in the lower third, basement membrane intact.', view: magLesion(0.07, H), magnifier: magLesion(0.06, 0.25), overrides: CUT, highlights: ['atypia', 'basement-membrane'] })
const KF_PROGRESS = fillForward([
  ...KF_EARLY,
  kfAk1(2 * Y, 0.46),
  { sec: 5 * Y, label: 'Year 5', caption: 'Most keratoses never progress; this one does.', view: magLesion(0.08, 0.78), magnifier: magLesion(0.08, 0.35), highlights: ['atypia'] },
  { sec: 7 * Y, label: 'Year 7', caption: 'Full-thickness disorder: carcinoma in situ, still above the membrane.', highlights: ['atypia', 'basement-membrane', 'mitosis'] },
  { sec: INVADE, label: 'Year 7.5', caption: 'The membrane gives way: tongues of tumour push down into the dermis.', view: magLesion(0.25, 2.25), magnifier: { target: pointBelow(C[0], C[1], 0.2), dir: MAG_DIR, H: 0.8 }, highlights: ['basement-membrane', 'atypia'] },
  { sec: 8 * Y, label: 'Year 8', caption: 'The basement membrane breached: invasive squamous cell carcinoma, 2.5 mm deep.', view: VIEW_CUT, magnifier: { target: [0.8, -1.2, -0.3], dir: MAG_DIR, H: 2.5 }, highlights: ['keratin-pearl', 'basement-membrane'] },
])
// In the cryotherapy branch the freeze happens AT year 2, so the AK caption appears half a year earlier.
const KF_CRYO = fillForward([
  ...KF_EARLY,
  kfAk1(1.5 * Y, 0.85),
  { sec: FREEZE, label: 'Freeze', caption: 'Liquid nitrogen freezes the patch for about seven seconds.', view: { target: 'surf:0.8,-1.2', dir: [-0.35, -0.35, 0.87], H: 6 }, magnifier: { target: pointBelow(C[0], C[1], 0.02), dir: [-0.3, -0.3, 0.9], H: 0.3 }, overrides: NO_CUT, highlights: ['surface'] },
  { sec: FREEZE + 1 * D, label: '+1 day', caption: 'A blister lifts the damaged epidermis away.', view: magLesion(-0.12, 1.6), magnifier: { target: [C[0], C[1], 0.15], dir: MAG_DIR, H: 0.8 }, overrides: CUT, highlights: ['dej', 'epidermis'] },
  { sec: FREEZE + 4 * D, label: '+4 days', caption: 'The blister dries into a crust over the frozen patch.', view: magLesion(0, 0.9), magnifier: magLesion(0.05, 0.3), highlights: ['epidermis'] },
  { sec: REGROW, label: '+7 days', caption: 'Under the crust, new epidermis grows in from the edges and follicles.', view: magLesion(0.04, 0.48), magnifier: magLesion(0.05, 0.25), highlights: ['infundibulum', 'epidermis'] },
  { sec: FREEZE + 21 * D, label: '+21 days', caption: 'New skin regrows from follicles and the edges.', view: magLesion(0.2, 2.5), magnifier: magLesion(0.05, 0.25), highlights: ['infundibulum', 'epidermis'] },
])

let handles = null
let pins = null
let line = null

/** Z1 tumour fields of a state (or null). */
const lesionOf = (state) => state?.zones?.find((z) => z.id === 'Z1')?.fields ?? null

export default {
  id: 'cond-ak-scc',
  mode: 'conditions',
  title: 'Sun damage to skin cancer',
  subtitle: 'Actinic keratosis progressing to squamous cell carcinoma',
  priority: 'P0',
  clock: (v) => (v.path === 'cryotherapy'
    ? { kind: 'piecewise', label: relLabel('Freeze', FREEZE), segments: [
      { t0: 0, t1: 0.3, s0: 0, s1: FREEZE, map: 'lin' },
      { t0: 0.3, t1: 1, s0: FREEZE, s1: FREEZE + 21 * D, map: 'log', tauSec: 3600 },
    ] }
    : { kind: 'piecewise', segments: [{ t0: 0, t1: 1, s0: 0, s1: 8 * Y, map: 'lin' }] }),
  playSeconds: 45,
  variants: [
    { key: 'path', label: 'Path', options: [{ value: 'progress', label: 'Untreated progression' }, { value: 'cryotherapy', label: 'Cryotherapy at year 2' }], default: 'progress' },
  ],
  keyframes: (v) => (v.path === 'cryotherapy' ? KF_CRYO : KF_PROGRESS),
  sources: ['criscione2009', 'werner2013', 'brantsch2008', 'weedon', 'thompson1993', 'darlington2003'],
  caveats: [
    'Progression is the exception: about 0.6 % of keratoses per lesion per year become cancer, and many regress.',
    'SCC thickness is measured from the granular layer of the neighbouring normal skin, so the raised part does not count.',
    'The basement membrane is far thinner than drawn at macro zoom; atypical and tumour cells are a representative subsample.',
    'Sun damage looks different on darker skin, which is also much less prone to these cancers.',
  ],

  /** Boot warm-up (LEAD RESOLUTION LR-14): the 2 mm face line's shared material. */
  warmup: () => lineWarmup([['#FFFFFF', true]]),

  enter(ctx, variants) {
    handles = registerLabels(ctx, [
      { id: 'solar-elastosis', anchor: 'face:-y:x=-3.5:d=0.25', kind: 'face' },
      { id: 'grenz-zone', anchor: 'face:-y:x=-3.2:d=0.105', kind: 'face' },
      { id: 'atypia', anchor: 'brick:atypicalKeratinocyte', kind: 'cell' },
      {
        id: 'keratin-pearl', kind: 'interior',
        anchor: () => {
          const t = lesionOf(ctx.state)?.tumour
          if (!t || t.pearls < 0.5) return null
          const top = t.exoUm / 1000 - SC_UM / 1000 // granular layer over the nodule
          const deepest = -(SC_UM / 1000 + t.depthMm)
          return [C[0], C[1], (top + deepest) / 2]
        },
      },
      {
        // the white line on the cut face carries its own chip (QC UX-15)
        // 'free': on the microtome cap the line floats 10 um in front of the cut, not on an analytic block face
        id: 'ak-2mm-line', kind: 'free', priority: 7,
        def: { text: '2 mm: high-risk depth', description: 'Squamous cell carcinomas thicker than 2 mm, measured from the neighbouring granular layer, recur and spread more often.', band: 'macro', minH: 1.5 },
        anchor: () => line?.pointOn(0, 0.75) ?? null,
      },
    ], this.sources)
    pins = pinTargets(ctx, this.id, this.keyframes(variants))
    line = makeFaceDepthLines([HIGH_RISK_MM], '#FFFFFF', 'cond-ak-scc:2mm-line')
    ctx.scenarioLayer?.add(line.obj)
    line.obj.visible = variants.path !== 'cryotherapy'
  },

  update(state, sec, env, variants) {
    const cryo = variants.path === 'cryotherapy'
    const z0 = state.zones[0].fields
    photoage(z0)
    const sp = cryo ? Math.min(sec, FREEZE) : sec // the lesion's own course stops at the freeze
    const r = trackValue(RADIUS, sp)

    if (cryo) {
      // the frozen disc (lesion + 1 mm) is authored BEFORE Z1 so the lesion fields win inside the lesion
      const z2 = addZoneFrom(state, { id: 'Z2', label: 'Frozen area', mask: { kind: 'disc', c: C, r: r + MARGIN_MM }, feather: 0.2, profile: 'flat' }, z0)
      const g = z2.fields
      g.surface.pallor = trackValue(PALLOR, sec)
      g.surface.erythema = trackValue(ERYTHEMA_Z2, sec)
      setPigment(g, 'hypopigment', trackValue(HYPOPIGMENT, sec))
      state.particles.push({ kind: PARTICLE.ICE, zone: 'Z2', region: { kind: 'surface', zone: 'Z2' }, rate: 1, seed: 751, from: FREEZE, to: FREEZE + FREEZE_SEC })
    }

    const z1 = addZoneFrom(state, { id: 'Z1', label: 'Sun-damaged patch', mask: { kind: 'blob', c: C, r, irregularity: 0.15, seed: BLOB_SEED }, feather: 0.3, profile: 'dome' }, z0)
    const f = z1.fields
    applyTracks(f, sp, PROGRESS)
    f.surface.scaleKind = 'adherent'
    f.surface.elevDermal = 1 // raised nodule / cryo blister lift the dermis (SPEC-ERRATA RV-2, RV-7)
    f.surface.extraElevUm = f.tumour.exoUm // RV-7: the exophytic nodule shows in the surface, faces and picking

    if (cryo && sec > FREEZE) {
      const h = trackValue(HEAL, sec)
      for (const p of HEALED_PATHS) {
        const v = getPath(f, p)
        setPath(f, p, v + (getPath(z0, p) - v) * h)
      }
      f.surface.pallor = trackValue(PALLOR, sec)
      f.surface.erythema = trackValue(ERYTHEMA_Z1, sec)
      f.surface.extraElevUm = trackValue(BLISTER, sec)
      f.surface.elevDermal = 0
      f.surface.elevBlister = 1
      f.surface.crustUm = trackValue(CRUST_UM, sec)
      f.surface.crustKind = 'serous' // the dried blister roof and its serum
      setPigment(f, 'hypopigment', trackValue(HYPOPIGMENT, sec))
    }
    if (cryo && sec <= FREEZE) f.surface.pallor = trackValue(PALLOR, sec)

    const t = f.tumour
    t.kind = f.epi.atypia <= 0.01 ? 'none' : sp >= 7 * Y ? 'scc' : 'ak' // full-thickness atypia = SCC in situ
    t.radiusMm = r
    const invasion = t.kind === 'scc' ? t.depthMm : 0
    state.gauges.push(gauge('invasion', 'Invasion depth below the granular layer', invasion, 'mm', 0, 3, { zone: 'Z1', marks: [{ v: HIGH_RISK_MM, label: 'high risk above 2 mm' }] }))
    state.props = {
      highRiskLineMm: HIGH_RISK_MM,
      // deepest tumour cell below the surface plane (mm): measured from the adjacent normal granular layer
      deepestCellMm: invasion > 0 ? SC_UM / 1000 + invasion : 0,
      basementMembraneIntact: f.epi.bm >= 1,
    }
  },

  pose(ctx, state, sec, variants) {
    const f = lesionOf(state)
    // §4.2.5: the 2 mm line goes on the cut face (the microtome cap through the lesion when a keyframe cuts). It is the
    // reference of the invasion-depth gauge, so it is drawn only once the lesion is a carcinoma (in situ from year 7,
    // invasive from 7.5) and always with its "2 mm: high-risk depth" chip: during the AK years it crossed the fat face
    // unlabelled (FF-7)
    const scc = f?.tumour.kind === 'scc'
    if (line) line.obj.visible = line.fit(microtomeOf(ctx, state), { preferCap: true }) && scc && variants?.path !== 'cryotherapy'
    if (f) showLabels(handles, { atypia: f.epi.atypia > 0.05, 'keratin-pearl': f.tumour.pearls > 0.5 })
    // the line's chip is shown (and highlighted) whenever the line is drawn
    const lineOn = !!line?.obj.visible
    showLabels(handles, { 'ak-2mm-line': lineOn })
    handles?.['ak-2mm-line']?.highlight?.(lineOn)
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    line?.dispose()
    handles = null
    pins = null
    line = null
  },
}
