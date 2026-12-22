// src/scenarios/care-sun-unprotected.js — WP6. Sunburn and tan (SPEC §4.1.3, skincare §3, §9.3). Flagship.
// Z0. 60 min of midday sun at UV index 7, unprotected: 6.3 SED = 2.1 MED for this phototype (MED 3.0 SED).
// Times: "+X h" rows are X hours after the exposure ends (the photoproduct half-lives make this unambiguous:
// 6-4PP 0.33 -> 0.17 is one 3 h half-life); "+X d" rows are days from the start, matching the clock segments
// (3 d, 42 d). Photoproducts follow §2.8 kinetics; tissue responses are smoothstep tracks through the table.

import { MIN, HOUR, DAY } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import {
  trk, setFields, gauge, emitter, surfaceRegion, view, DIRS, EPIDERMIS_MAG, CARE_SECTION, scLayersFor,
  SUN_EXPOSURE_SEC, sedPerSec, medOf, cpdRemaining, pp64Remaining, sunErythemaAt, sunSunburnAt,
  registerLabels, pinRefs, releaseAll, UV_LEGEND,
} from './care-shared.js'

const E = SUN_EXPOSURE_SEC
const after = (h) => E + h * HOUR // "+h" rows
export const T = Object.freeze({ ipd: 15 * MIN, end: E, h3: after(3), h4: after(4), h18: after(18), h24: after(24), d3: 3 * DAY, d8: 8 * DAY, d42: 42 * DAY })

/** Cumulative erythemal dose (SED) and the fraction of the full exposure delivered by `sec`. */
export const doseSed = (sec) => sedPerSec() * Math.min(Math.max(sec, 0), E)

/** CPD in keratinocytes: forms linearly with dose during exposure (§4.1.3), then repairs (§2.8, biphasic). */
export const cpdAt = (sec) => (sec <= E ? Math.max(0, sec) / E : cpdRemaining(sec - E))
/** 6-4 photoproducts: a third of the CPD count as they form (cpdTo64ppRatio 3, mouret2006), 3 h half-life. */
export const pp64At = (sec) => (sec <= E ? cpdAt(sec) : 1) / val('cpdTo64ppRatio') * (sec <= E ? 1 : pp64Remaining(sec - E))
/** Extra "dark" CPD made in melanocytes by melanin chemiexcitation for darkCpdHours (3 h) after the sun is gone
 * (premi2015): +0.2 by +3 h, then repaired like other CPDs. No TissueState leaf carries a melanocyte-only value, so
 * it goes to state.props.melanocyteCpd (SPEC-ERRATA WP6-4). */
export const darkCpdAt = (sec) => {
  const tDark = after(val('darkCpdHours'))
  return sec <= tDark ? trk(sec, [[E, 0], [tDark, 0.2]]) : 0.2 * cpdRemaining(sec - tDark)
}

// Vascular response follows the redness: values at +4 h and +18 h are the table's; at +3 d they scale with the
// erythema still present (0.2 of the 0.7 peak, derived), and they are back to baseline with the erythema at +8 d.
const fade3d = 0.2 / 0.7
const ON = after(val('erythemaTimesH')[0] - 2)

function update(state, sec) {
  const f = state.zones[0].fields
  const lang = 1 - val('langerhansDepletionAfter2Med') // 0.4 at +24 h (fitzpatrick9, estimate)
  setFields(f, {
    'epi.cpd': cpdAt(sec),
    'epi.pp64': pp64At(sec),
    // immediate pigment darkening of existing melanin (UVA): within minutes, holds during exposure, gone 60 min later
    'epi.ipd': trk(sec, [[0, 0], [T.ipd, 0.5], [E, 0.5], [after(1), 0]]),
    'surface.erythema': sunErythemaAt(sec),
    'vessels.lumen': trk(sec, [[ON, 1], [T.h4, 1.3], [T.h18, 1.6], [T.d3, 1 + 0.6 * fade3d], [T.d8, 1]]),
    'vessels.plexusDilation': trk(sec, [[ON, 1], [T.h4, 1.2], [T.h18, 1.5], [T.d3, 1 + 0.5 * fade3d], [T.d8, 1]]),
    'vessels.leak': trk(sec, [[T.h4, 0], [T.h18, 0.2], [T.d3, 0.2 * fade3d], [T.d8, 0]]),
    'dermis.edema': trk(sec, [[T.h4, 0], [T.h18, 0.15], [T.d3, 0.15 * fade3d], [T.d8, 0]]),
    'epi.sunburnPerMm': sunSunburnAt(sec),
    'epi.langerhans': trk(sec, [[E, 1], [T.h24, lang], [T.d8, 0.8], [T.d42, 1]]),
    // delayed tanning: melanocytes enlarge and branch by 3 d, transfer peaks with the tan (tanPeakDays 8, cui2007)
    'epi.dendricity': trk(sec, [[T.h24, 1], [T.d3, 1.3], [T.d8, 1.3], [T.d42, 1]]),
    'epi.melanin': trk(sec, [[T.h24, 1], [T.d3, 1.05], [val('tanPeakDays') * DAY, 1.35], [T.d42, 1.05]]),
    'epi.transfer': trk(sec, [[T.d3, 1], [T.d8, 1.5], [T.d42, 1]]),
    // single-dose thickening (estimate, unverified) and slight peeling, carried off by turnover within six weeks
    'epi.viableUm': trk(sec, [[T.d3, val('viableEpidermisUm')], [T.d8, 66], [T.d42, val('viableEpidermisUm')]]),
    'sc.thicknessUm': trk(sec, [[T.d3, val('scThicknessUm')], [T.d8, 21], [T.d42, val('scThicknessUm')]]),
    'sc.flakes': trk(sec, [[T.d3, 0], [T.d8, 0.15], [T.d42, 0]]),
  })
  f.sc.layers = scLayersFor(f.sc.thicknessUm)
  state.props.melanocyteCpd = Math.round((f.epi.cpd + darkCpdAt(sec)) * 1e4) / 1e4
  // the ray colours are keyed in the info card while the rays are drawn (FF-2)
  if (sec <= E) state.props.legend = UV_LEGEND

  // UV photons while the sun is on: UVB mostly stops in the epidermis (90 %, 15 % reach the basal layer), UVA 45 %
  // reaches the dermis (§2.8; WP4 samples the stop depths). Same incident rate for both bands (visual).
  state.particles.push(
    emitter(PARTICLE.UV_B, { zone: 'Z0', region: surfaceRegion('Z0'), rate: 1, seed: 31, from: 0, to: E }),
    emitter(PARTICLE.UV_A, { zone: 'Z0', region: surfaceRegion('Z0'), rate: 1, seed: 32, from: 0, to: E }),
  )

  const sed = doseSed(sec)
  state.gauges.push(
    gauge('uv-sed', 'UV dose', sed, 'SED', 0, 8, { marks: [{ v: val('medSed'), label: '1 MED' }] }),
    gauge('uv-med', 'UV dose (this skin)', medOf(sed), 'MED', 0, 3, { marks: [{ v: 1, label: 'burn threshold' }] }),
    // during the exposure CPDs are being formed; afterwards they are being repaired (QC SC-19)
    gauge('cpd', sec <= E ? 'DNA damage (CPD) formed so far, % of the day\u2019s total' : 'DNA damage (CPD) still unrepaired, % of the day\u2019s total', 100 * f.epi.cpd, '%', 0, 100),
    gauge('erythema', 'Erythema index', f.surface.erythema, '', 0, 1),
  )
}

// The same radial cut as the Anatomy pigment stop crosses a melanocyte.
// Stay over this site from UV exposure to the delayed pigment response.
const PIGMENT = CARE_SECTION(1.347, 0.052, 0.068)
const DAMAGE = CARE_SECTION(1.347, 0.035, 0.085)
const CAPILLARIES = CARE_SECTION(1.407, 0.082, 0.21, 0.23)
const MAIN = view([0.5, -3, -0.8], DIRS.DEFAULT, 6)
// (FF-V5) the two keyframes whose lesson is the DNA-damage marks: at the 160 um inset field a mark is ~1 px and the
// caption pointed at nothing; an 80 um field (nuclei ~16 px in the inset) shows the marks in the nuclei
const CPD_MAG = EPIDERMIS_MAG(0.5, 0.045, 0.08)
const SOURCES = ['bruls1984', 'mouret2006', 'bykov1999', 'premi2015', 'schreier2007', 'cui2007', 'sheehan1998', 'fitzpatrick9', 'who2002', 'cie']
let handles = []

export default {
  id: 'care-sun-unprotected',
  mode: 'care',
  title: 'Sunburn and tan',
  subtitle: '60 minutes of midday sun at UV index 7, no protection',
  priority: 'P0',
  clock: { kind: 'piecewise', segments: [
    { t0: 0, t1: 0.25, s0: 0, s1: 60 * MIN, map: 'lin' },
    { t0: 0.25, t1: 0.55, s0: 60 * MIN, s1: 3 * DAY, map: 'log', tauSec: HOUR },
    { t0: 0.55, t1: 1, s0: 3 * DAY, s1: 42 * DAY, map: 'log', tauSec: 2 * DAY },
  ] },
  playSeconds: 45,
  variants: [],
  keyframes: [
    { sec: 0, label: 'Sun', caption: 'UVB stops mostly in the epidermis; UVA reaches the dermis.', view: CARE_SECTION(1.347, 0.095, 0.42), highlights: ['epidermis', 'cpd'] },
    { sec: T.ipd, label: '15 min', caption: 'Existing melanin darkens within minutes; no new pigment yet.', view: PIGMENT, highlights: ['melanin-cap'] },
    { sec: T.end, label: '60 min', caption: '6.3 standard erythema doses: about twice what burns this skin.', view: DAMAGE, highlights: ['cpd'], magnifier: CPD_MAG },
    // FF-3: the SPEC caption ("Melanocytes keep making DNA damage for hours after the sun is gone") is not drawn: the
    // section cannot read the melanocyte-only "dark CPD" (state.props.melanocyteCpd reaches only the 3D cells, which
    // the face hides), so the caption says what the marks show
    { sec: T.h3, label: '+3 h', caption: 'Hours later almost all the DNA damage is still unrepaired, most in the upper layers.', view: CAPILLARIES, highlights: ['cpd'], magnifier: CPD_MAG },
    { sec: T.h4, label: '+4 h', caption: 'Redness starts as capillary loops widen.', view: CAPILLARIES, highlights: ['capillary-loop'] },
    { sec: T.h18, label: '+18 h', caption: 'Peak redness at about 18 hours.', view: CAPILLARIES, highlights: ['capillary-loop', 'papillary-dermis'] },
    { sec: T.h24, label: '+24 h', caption: 'Sunburn cells: keratinocytes that killed themselves rather than keep damaged DNA.', view: CAPILLARIES, highlights: ['sunburn-cell', 'langerhans'] },
    { sec: T.d3, label: '+3 d', caption: 'Melanocytes enlarge and grow more branches.', view: PIGMENT, highlights: ['melanocyte'] },
    { sec: T.d8, label: '+8 d', caption: 'A tan gives protection worth only about SPF 3.', view: PIGMENT, highlights: ['melanin-cap', 'basal-cell'] },
    { sec: T.d42, label: '+42 d', caption: 'Six weeks later the tanned cells have been shed.', view: MAIN, highlights: ['stratum-corneum'] },
  ].map((k) => ({ magnifier: EPIDERMIS_MAG(), ...k })),
  sources: SOURCES,
  caveats: [
    'Sunburn-cell density, Langerhans depletion, tan magnitude and single-dose thickening are unverified estimates.',
    'CPD markers and photons are symbolic in size.',
  ],
  enter(ctx) {
    handles = [
      ...registerLabels(ctx, [{ id: 'sunburn-cell', anchor: 'brick:sunburnCell' }, { id: 'cpd', anchor: 'brick:spinous' }], SOURCES),
      ...pinRefs(ctx, ['face:-y:x=0.5:d=0.05']),
    ]
  },
  update,
  exit() {
    releaseAll(handles)
  },
}
