// src/scenarios/care-twenty-summers.js — WP6. Twenty summers, with and without daily sunscreen (SPEC §4.1.6,
// skincare §3e, §9.7). Z1 (x < 0): habitual unprotected sun; Z2 (x > 0): daily sunscreen. The person ages from 35 to
// 55 on both halves, so Z2's values are intrinsic ageing alone. Each summer (June-August) switches on collagen-
// cutting MMPs in Z1 (Z2 at 0.15x); the cumulative damage follows smoothstep tracks through the year-10 and
// year-20 rows. A 4 mm actinic keratosis patch (Z3) appears inside Z1 by year 20.

import { HOUR, DAY, YEAR } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import { addZone, cloneJson } from '../core/state.js'
import { trk, setFields, addHalfZones, gauge, emitter, view, DIRS, COMPARE_VIEW, SPLIT_VIEW, EPIDERMIS_MAG, CARE_SECTION, magnifierToggle, registerLabels, pinRefs, releaseAll } from './care-shared.js'

const Y10 = 10 * YEAR
const Y20 = 20 * YEAR
// Clock 0 = 1 January at age 35. Summer = 1 June (day 151) to 1 September (day 243).
const SUMMER = Object.freeze({ start: 151 * DAY, end: 243 * DAY })
export const SUMMERS = Object.freeze(Array.from({ length: 20 }, (_, k) => [k * YEAR + SUMMER.start, k * YEAR + SUMMER.end]))
/** The sunscreen half sees 0.15x the MMP induction (§4.1.6). */
export const Z2_MMP_FACTOR = 0.15
// Burns in the unprotected habit (design: two a summer, 20 June and 25 July); each dips procollagen synthesis to
// fibroActivity 0.2 for one day (§4.1.6; fisher1997 ~80 % procollagen loss at 24 h).
const BURN_DAYS = [171, 206]

/** MMP envelope of the current summer (0..1): induced within days of daily exposure, gone ~a week after it ends. */
export function mmpEnvelope(sec) {
  for (const [a, b] of SUMMERS) {
    if (sec > a && sec < b + 7 * DAY) return trk(sec, [[a, 0], [a + 3 * DAY, 1], [b, 1], [b + 7 * DAY, 0]])
  }
  return 0
}
function activeSummer(sec) {
  return SUMMERS.find(([a, b]) => sec > a && sec < b + 7 * DAY) ?? null
}
function burnDip(sec) {
  const k = Math.floor(sec / YEAR)
  if (k < 0 || k > 19) return 0
  let d = 0
  for (const day of BURN_DAYS) {
    const t0 = k * YEAR + day * DAY
    d = Math.max(d, trk(sec, [[t0, 0], [t0 + HOUR, 1], [t0 + 23 * HOUR, 1], [t0 + DAY, 0]]))
  }
  return d
}

// Solar spots in Z1 (global positions, inside x <= -0.3 and clear of the AK patch): lentigines 1-3 mm across,
// two by year 10 and a third by year 20, plus two white guttate spots by year 20.
const SPOTS = [
  { c: [-1.8, -2.8], r: 1.0, kind: 'lentigo', amount: [[3 * YEAR, 0], [Y10, 0.7], [Y20, 1]] },
  { c: [-3.9, -0.6], r: 0.6, kind: 'lentigo', amount: [[3 * YEAR, 0], [Y10, 0.7], [Y20, 1]] },
  { c: [-4.0, -3.6], r: 0.7, kind: 'lentigo', amount: [[Y10, 0], [Y20, 0.8]] },
  { c: [-1.2, -0.5], r: 0.6, kind: 'guttate', amount: [[Y10, 0], [Y20, 0.8]] },
  { c: [-1.0, 4.2], r: 0.5, kind: 'guttate', amount: [[Y10, 0], [Y20, 0.8]] },
]
export const AK = Object.freeze({ c: [-2.5, 2], r: 2 }) // 4 mm patch

function update(state, sec) {
  const [z1, z2] = addHalfZones(state, 'Habitual unprotected sun', 'Daily sunscreen', 0.15)
  const v0 = val('viableEpidermisUm')
  setFields(z1.fields, {
    'dermis.elastosis': trk(sec, [[0, 0], [Y10, 0.35], [Y20, 0.8]]),
    'dermis.grenzUm': trk(sec, [[Y10, 80], [Y20, 60]]),
    'dermis.collagen': trk(sec, [[0, 1], [Y10, 0.85], [Y20, 0.7]]),
    'dermis.fibroCollapse': trk(sec, [[0, 0], [Y20, 0.5]]),
    'dej.flatten': trk(sec, [[0, 0], [Y20, 0.35]]),
    'epi.viableUm': trk(sec, [[0, v0], [Y20, 50]]),
    'vessels.telangiectasia': trk(sec, [[0, 0], [Y20, 0.4]]),
    'dermis.mmp': mmpEnvelope(sec),
    'dermis.fibroActivity': 1 - 0.8 * burnDip(sec),
    'surface.pigment.spots': SPOTS.map((s) => ({ c: s.c, r: s.r, kind: s.kind, amount: Math.round(trk(sec, s.amount) * 1e4) / 1e4 })),
  })
  setFields(z2.fields, {
    'dermis.elastosis': trk(sec, [[0, 0], [Y10, 0.05], [Y20, 0.12]]),
    'dermis.collagen': trk(sec, [[0, 1], [Y10, 0.97], [Y20, 0.92]]),
    'dej.flatten': trk(sec, [[0, 0], [Y20, 0.1]]),
    'epi.viableUm': trk(sec, [[0, v0], [Y20, 55]]),
    'dermis.mmp': Z2_MMP_FACTOR * mmpEnvelope(sec),
  })

  // Z3: the actinic keratosis patch, inside Z1, so it carries Z1's dermis plus the AK epidermis (atypia in the lower
  // third, adherent yellow-white scale, §4.1.6; scale 0.5 as AK I in §4.2.5). It grows in over years 10-20.
  if (sec > Y10) {
    const g = trk(sec, [[Y10, 0], [Y20, 1]])
    const z3 = addZone(state, { id: 'Z3', label: 'Actinic keratosis', mask: { kind: 'disc', c: AK.c, r: AK.r }, feather: 0.3 })
    z3.fields = cloneJson(z1.fields)
    const atypia = 0.33 * g
    // An AK is a rough patch of adherent scale on an ERYTHEMATOUS base (§4.2.5 AK I: erythema 0.35); redness is dilated
    // vessels, coupled as in LR-15 (0.7 <-> lumen 1.6, plexus 1.5). Without it the patch read paler than the skin (QC SC-14).
    const ery = 0.35 * g
    setFields(z3.fields, {
      'surface.pigment.spots': [],
      'epi.atypia': atypia,
      'surface.scale': 0.5 * g,
      'surface.scaleKind': 'adherent',
      'surface.erythema': Math.max(z1.fields.surface.erythema, ery),
      'vessels.lumen': 1 + 0.6 * (ery / 0.7),
      'vessels.plexusDilation': 1 + 0.5 * (ery / 0.7),
      // no AK without atypical cells (same rule as cond-ak-scc): the kind switches on once the clone is visible
      'tumour.kind': atypia > 0.01 ? 'ak' : 'none',
      'tumour.radiusMm': atypia > 0.01 ? AK.r : 0,
    })
  }

  const summer = activeSummer(sec)
  if (summer) {
    // papillary + upper reticular dermis, ON the radial face (a 8 um slab straddling y = -5): inside the opaque block the
    // scissors were never seen (QC SC-16, SC-03)
    const box = (x0, x1) => ({ kind: 'box', min: [x0, -5.004, -0.45], max: [x1, -4.996, -0.07] })
    state.particles.push(
      emitter(PARTICLE.MMP_SCISSOR, { zone: 'Z1', region: box(-5, 0), rate: 1, seed: 61, from: summer[0], to: summer[1] + 7 * DAY }),
      emitter(PARTICLE.MMP_SCISSOR, { zone: 'Z2', region: box(0, 5), rate: Z2_MMP_FACTOR, seed: 62, from: summer[0], to: summer[1] + 7 * DAY }),
    )
  }

  state.gauges.push(
    gauge('years', 'Years', sec / YEAR, 'y', 0, 20),
    gauge('collagen-Z1', 'Collagen, unprotected', z1.fields.dermis.collagen, '×', 0, 1.2, { zone: 'Z1', marks: [{ v: 1, label: 'age 35' }] }),
    gauge('collagen-Z2', 'Collagen, daily sunscreen', z2.fields.dermis.collagen, '×', 0, 1.2, { zone: 'Z2', marks: [{ v: 1, label: 'age 35' }] }),
  )
  state.props.ageYears = Math.round((35 + sec / YEAR) * 10) / 10
  state.props.magnifierToggle = magnifierToggle([
    { label: 'Unprotected', zone: 'Z1', view: DERMIS_MAG(-1.5) },
    { label: 'Daily sunscreen', zone: 'Z2', view: DERMIS_MAG(1.5) },
  ])
}

/** Upper dermis on the radial face: epidermis, grenz zone and the elastotic band in one field. */
const DERMIS_MAG = (x) => EPIDERMIS_MAG(x, 0.22, 0.45)
const PAPILLARY_MAG = (x) => EPIDERMIS_MAG(x, 0.12, 0.25)
const SOURCES = ['fisher1996', 'fisher1997', 'griffiths1993', 'hughes2013', 'varani2006', 'weedon', 'mckee']
let handles = []
let akLabel = null

export default {
  id: 'care-twenty-summers',
  mode: 'care',
  title: 'Twenty summers, with and without daily sunscreen',
  subtitle: 'Same arm, two habits, twenty years',
  priority: 'P1',
  clock: { kind: 'linear', spanSec: 20 * YEAR },
  playSeconds: 45,
  variants: [],
  keyframes: [
    { sec: 0, label: 'Year 0', caption: 'Same arm, two habits, twenty years.', view: SPLIT_VIEW(0.17, 0.54), highlights: ['dermis'] },
    // two weeks into the first summer the MMP envelope is fully on (it is 0 on 1 June itself, QC SC-16); the inset
    // looks at the papillary dermis where the enzymes cut
    { sec: SUMMERS[0][0] + 14 * DAY, label: 'Summer', caption: 'Even sun that never burns switches on collagen-cutting enzymes for days.', view: SPLIT_VIEW(0.17, 0.54), magnifier: PAPILLARY_MAG(-1.5), highlights: ['collagen', 'papillary-dermis'] },
    { sec: 4 * YEAR, label: 'Year 4', caption: 'On the unprotected side, look at the collagen fibres beneath the epidermis.', view: CARE_SECTION(-1.5, 0.345, 0.16), highlights: ['fibroblast', 'collagen'] },
    { sec: 7 * YEAR, label: 'Year 7', caption: 'At the same depth on the sunscreen side, more of the collagen remains.', view: CARE_SECTION(1.5, 0.345, 0.16), highlights: ['collagen'] },
    { sec: Y10, label: 'Year 10', caption: 'Damaged elastic material builds up beneath a spared band.', view: SPLIT_VIEW(0.24, 0.65), highlights: ['solar-elastosis', 'grenz-zone'] },
    { sec: 14 * YEAR, label: 'Year 14', caption: 'Look just below the epidermis on the unprotected side for the pale band above the damaged fibres.', view: CARE_SECTION(-2.5, 0.19, 0.39), highlights: ['solar-elastosis', 'grenz-zone'] },
    { sec: 17 * YEAR, label: 'Year 17', caption: 'A rough, scaly patch appears on the sun-exposed side.', view: { ...view(`surf:${AK.c[0]},${AK.c[1]}`, DIRS.SURF_OBLIQUE, 5.4), minWidth: 5.2 }, highlights: ['surface'] },
    { sec: Y20, label: 'Year 20', caption: 'Unprotected: sagging collagen, mottled pigment, a precancer. Protected: close to its age.', view: COMPARE_VIEW, highlights: ['solar-elastosis', 'surface'] },
  ].map((k) => ({ magnifier: DERMIS_MAG(-1.5), ...k })),
  sources: SOURCES,
  caveats: [
    'Collagen loss of 20-50 % and the epidermal thinning magnitudes are unverified.',
    'The protected side follows Hughes 2013 (no detectable increase in photoaging over 4.5 years), extrapolated.',
    'MMP "scissors" are symbolic markers of enzyme activity, not molecules drawn to scale.',
  ],
  enter(ctx) {
    const labels = registerLabels(ctx, [
        { id: 'solar-elastosis', anchor: 'face:-y:x=-2.5:d=0.3' }, { id: 'grenz-zone', anchor: 'face:-y:x=-2.5:d=0.1' },
        // the AK patch carries its own chip once it has formed (QC SC-14)
        { id: 'tw-ak', anchor: `surf:${AK.c[0]},${AK.c[1]}`, def: { text: 'Actinic keratosis', description: 'A rough, red, scaly precancerous patch: atypical basal keratinocytes under adherent scale.', band: 'macro', kind: 'surface', priority: 8 } },
      ], SOURCES)
    akLabel = labels[2] ?? null
    handles = [
      ...labels,
      ...pinRefs(ctx, ['face:-y:x=-1.5:d=0.22', 'face:-y:x=1.5:d=0.22', 'face:-y:x=-1.5:d=0.12'], 0.12),
      ...pinRefs(ctx, ['face:-y:x=0:d=0.15'], 0.3, 'wp6-split'),
    ]
  },
  update,
  pose(ctx, state) {
    const ak = state.zones.find((z) => z.id === 'Z3')
    const on = !!ak && ak.fields.epi.atypia > 0.25 // from about year 17
    akLabel?.setVisible?.(on)
    akLabel?.highlight?.(on)
  },
  exit() {
    releaseAll(handles)
    akLabel = null
  },
}
