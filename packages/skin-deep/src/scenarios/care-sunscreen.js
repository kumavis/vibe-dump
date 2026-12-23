// src/scenarios/care-sunscreen.js — WP6. Sunscreen: label dose vs real-world dose (SPEC §4.1.4, skincare §3d, §9.4).
// Z1 (x < 0): SPF 30 at the ISO test amount 2 mg/cm^2; Z2 (x > 0): the same bottle at the typical 0.75 mg/cm^2.
// Same sun as §4.1.3 (UVI 7). Film dries for 15 min, then sun 15-75 min. Variant `no-reapply`: sun 15-120 min, a
// swim 120-135 min strips 80 % of both films, then 60 more min of sun (135-195 min); dose arithmetic as in the
// medical review (0.47 MED left, 1.42 MED right). Transmitted erythemal UV = 1/SPF of the film present.

import { MIN, HOUR } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import {
  trk, setFields, addHalfZones, gauge, emitter, surfaceRegion, COMPARE_VIEW, SPLIT_VIEW, DIRS, view, EPIDERMIS_MAG, CARE_SECTION,
  magnifierToggle, sedPerSec, medOf, CPD_UNIT_SED, cpdRemaining, erythemaShape, sunburnShape,
  registerLabels, pinRefs, releaseAll, UV_LEGEND,
} from './care-shared.js'

// Films (§4.1.4): wet thickness = amount x 10 um per mg/cm^2 (sunscreenWetFilmUmPerMg, density 1).
export const FILM = Object.freeze({
  Z1: { mg: val('sunscreenTestMgPerCm2'), dryUm: 8, pooling: 0.5, spf: 30 }, // iso24444
  // linear (optimistic) SPF-vs-amount relation: SPF 30 -> 10 at 0.75 mg/cm^2 (faurschou2007 disputes it)
  Z2: { mg: val('sunscreenRealMgPerCm2'), dryUm: 3, pooling: 0.8, spf: 10 }, // bechthomsen1992, autier2001
})
const wetUm = (z) => FILM[z].mg * val('sunscreenWetFilmUmPerMg')

const T_DRY = 15 * MIN
const WASH_OFF_SEC = 8 * HOUR
const SWIM = Object.freeze({ start: 120 * MIN, end: 135 * MIN, left: 0.2 }) // "swim at 2 h removes 80 % of film"
/** Sun windows [from, to] (s) per variant. */
export const windowsOf = (swim) => (swim === 'no-reapply' ? [[T_DRY, SWIM.start], [SWIM.end, 195 * MIN]] : [[T_DRY, 75 * MIN]])
export const exposureEnd = (swim) => windowsOf(swim).at(-1)[1]

/** Fraction of each film left (1, or 0.2 after the swim). SPF scales with the amount left (linear relation). */
const filmLeft = (sec, swim) => (swim === 'no-reapply' ? trk(sec, [[SWIM.start, 1], [SWIM.end, SWIM.left]]) : 1)
export const spfAt = (z, sec, swim) => FILM[z].spf * filmLeft(sec, swim)

/** Erythemal dose received under zone z's film by `sec` (SED): sum over sun windows of time x rate / SPF. The film
 * does not change while the sun is on (the swim is between windows), so each window is exact. */
export function doseSed(z, sec, swim) {
  let d = 0
  for (const [a, b] of windowsOf(swim)) {
    const on = Math.min(sec, b) - a
    if (on > 0) d += (on * sedPerSec()) / spfAt(z, a, swim)
  }
  return d
}

/** CPD present: each window's damage accrues linearly (no repair during exposure, as in §4.1.3), then repairs with
 * the §2.8 kinetics from the end of that sun period; the unit is the CPD load of the unprotected 60 min (6.3 SED). */
export function cpdAt(z, sec, swim) {
  let c = 0
  for (const [a, b] of windowsOf(swim)) {
    const on = Math.min(sec, b) - a
    if (on <= 0) continue
    const load = (on * sedPerSec()) / spfAt(z, a, swim) / CPD_UNIT_SED
    c += sec <= b ? load : load * cpdRemaining(sec - b)
  }
  return c
}

// §4.1.3 +18 h peak: erythema 0.7 with lumen 1.6 and plexusDilation 1.5 (vessel coupling, LR-15)
const VESSEL_PEAK = Object.freeze({ erythema: 0.7, lumen: 1.6, plexusDilation: 1.5 })
const r4 = (v) => Math.round(v * 1e4) / 1e4

// Responses at +24 h after the last exposure (§4.1.4 table), scaled onto the §4.1.3 time courses.
const AT24 = {
  reapply: { Z1: { erythema: 0, sunburn: 0 }, Z2: { erythema: 0.05, sunburn: 1 } },
  'no-reapply': { Z1: { erythema: 0, sunburn: 0 }, Z2: { erythema: 0.45, sunburn: 10 } },
}

function update(state, sec, env, variants) {
  const swim = variants.swim
  const zones = addHalfZones(state, 'SPF 30 at 2 mg/cm²', 'SPF 30 at 0.75 mg/cm²', 0.15)
  const end = exposureEnd(swim)
  const dtEnd = sec - end
  // after the last sun the films are washed or worn off by the evening (+8 h, design; QC SC-18): the +24 h and +48 h
  // frames compare redness and damage on bare skin. The dose arithmetic (spfAt) only reads the sun windows.
  const worn = trk(sec, [[end, 1], [end + WASH_OFF_SEC, 0]])
  for (const zone of zones) {
    const z = zone.id
    const left = filmLeft(sec, swim) * worn
    setFields(zone.fields, {
      'surface.film.kind': worn > 0 ? 'sunscreen' : 'none',
      'surface.film.wetUm': wetUm(z) * left,
      'surface.film.dryUm': FILM[z].dryUm * left,
      'surface.film.wet': trk(sec, [[0, 1], [T_DRY, 0]]),
      'surface.film.pooling': FILM[z].pooling,
      'surface.film.spf': spfAt(z, sec, swim) * worn,
      'epi.cpd': cpdAt(z, sec, swim),
      'surface.erythema': dtEnd > 0 ? AT24[swim][z].erythema * erythemaShape(dtEnd) : 0,
      'epi.sunburnPerMm': dtEnd > 0 ? AT24[swim][z].sunburn * sunburnShape(dtEnd) : 0,
    })
    // LEAD RESOLUTION LR-15 (SPEC-ERRATA WP6-R7): redness IS dilated vessels, so pink skin may not keep baseline
    // lumens. Coupled at the §4.1.3 peak pairing (erythema 0.7 <-> lumen 1.6, plexusDilation 1.5): Z2 no-reapply
    // erythema 0.45 -> lumen 1.39, plexus 1.32; reapply 0.05 -> 1.04 / 1.04; no redness -> baseline 1.
    const ery = zone.fields.surface.erythema
    zone.fields.vessels.lumen = r4(1 + (VESSEL_PEAK.lumen - 1) * (ery / VESSEL_PEAK.erythema))
    zone.fields.vessels.plexusDilation = r4(1 + (VESSEL_PEAK.plexusDilation - 1) * (ery / VESSEL_PEAK.erythema))
    const zz = z === 'Z1' ? 0 : 1
    for (const [i, [a, b]] of windowsOf(swim).entries()) {
      // incident photons are the same on both halves (same sun); the film's 1/SPF transmission is WP4's job
      state.particles.push(
        emitter(PARTICLE.UV_B, { zone: z, region: surfaceRegion(z), rate: 1, seed: 41 + 4 * i + zz, from: a, to: b }),
        emitter(PARTICLE.UV_A, { zone: z, region: surfaceRegion(z), rate: 1, seed: 43 + 4 * i + zz, from: a, to: b }),
      )
    }
    const side = z === 'Z1' ? 'label dose' : 'real-world dose'
    state.gauges.push(
      gauge(`spf-${z}`, `Effective SPF, ${side}`, zone.fields.surface.film.spf, 'SPF', 0, 30, { zone: z }),
      gauge(`med-${z}`, `UV dose received, ${side}`, medOf(doseSed(z, sec, swim)), 'MED', 0, 2, { zone: z, marks: [{ v: 1, label: 'burn threshold' }] }),
    )
  }
  // the ray colours are keyed in the info card while the sun is on (FF-2)
  if (windowsOf(swim).some(([a, b]) => sec >= a && sec <= b)) state.props.legend = UV_LEGEND
  // transmitted fraction of burning UV per side (1/SPF), for the info card and the photon renderer
  state.props.transmission = { Z1: 1 / spfAt('Z1', sec, swim), Z2: 1 / spfAt('Z2', sec, swim) }
  const late = sec >= end
  state.props.magnifierToggle = magnifierToggle([
    { label: 'Label dose', zone: 'Z1', view: late ? EPIDERMIS_MAG(-0.6) : FILM_MAG(-0.6) },
    { label: 'Real-world dose', zone: 'Z2', view: late ? EPIDERMIS_MAG(0.6) : FILM_MAG(0.6) },
  ])
}

/** Film zoom on the radial face: SC plus the film above it, face-on. */
const FILM_MAG = (x) => view(`face:-y:x=${x}:d=0.01`, DIRS.FACE_ON, 0.08)
const SOURCES = ['iso24444', 'faurschou2007', 'bechthomsen1992', 'autier2001', 'cole2016', 'green1999', 'green2011', 'hughes2013']
let handles = []

export default {
  id: 'care-sunscreen',
  mode: 'care',
  title: 'Sunscreen: label dose vs real-world dose',
  subtitle: 'SPF 30 at 2 mg/cm² vs 0.75 mg/cm²',
  priority: 'P0',
  clock: (v) => {
    const expEnd = v.swim === 'no-reapply' ? 195 * MIN : 75 * MIN
    return { kind: 'piecewise', segments: [
      { t0: 0, t1: 0.15, s0: 0, s1: 15 * MIN, map: 'lin' },
      { t0: 0.15, t1: 0.5, s0: 15 * MIN, s1: expEnd, map: 'lin' },
      { t0: 0.5, t1: 1, s0: expEnd, s1: 48 * HOUR, map: 'log', tauSec: HOUR },
    ] }
  },
  playSeconds: 45,
  variants: [
    { key: 'swim', label: 'Swim', options: [{ value: 'reapply', label: 'Film intact (reapplied)' }, { value: 'no-reapply', label: 'Swim, no reapplication' }], default: 'reapply' },
  ],
  keyframes: (v) => {
    const end = exposureEnd(v.swim)
    // The first three beats share a field. At the faster swim clock,
    // only 0.44 s separates the end of drying and the first UV rays.
    const split = SPLIT_VIEW(0.035, 0.23)
    const swimming = v.swim === 'no-reapply'
    const kfs = [
      { sec: 0, label: 'Applied', caption: 'Same SPF 30 bottle: label amount on the left, typical amount on the right.', view: split, highlights: ['sunscreen-film'], magnifier: FILM_MAG(-0.6) },
      { sec: T_DRY, label: '15 min', caption: 'Real-world use is a third to a half of the tested amount.', view: split, highlights: ['sunscreen-film'], magnifier: FILM_MAG(0.6) },
      { sec: 20 * MIN, label: 'Sun', caption: 'Both sides receive the same sunlight. Compare the films at the surface.', view: split, highlights: ['sunscreen-film', 'cpd'], magnifier: FILM_MAG(0.6) },
      { sec: (swimming ? 80 : 45) * MIN, label: 'Thin film', caption: 'SPF 30 lets through 1 in 30 burning photons; thin film lets through more.', view: CARE_SECTION(0.36, 0.012, 0.078), highlights: ['sunscreen-film', 'cpd'], magnifier: FILM_MAG(0.6) },
    ]
    if (swimming) {
      kfs.push({ sec: SWIM.end, label: 'Swim', caption: 'A swim strips most of the film.', view: split, highlights: ['sunscreen-film'], magnifier: FILM_MAG(0.6) })
    }
    kfs.push(
      { sec: end + HOUR, label: '+1 h', caption: 'Look beneath the thinner film for signs of DNA damage in the epidermis.', view: CARE_SECTION(0.36, 0.044, 0.094), highlights: ['cpd'], magnifier: EPIDERMIS_MAG(0.6) },
      { sec: end + 8 * HOUR, label: '+8 h', caption: 'The film has worn off. Compare the two sides as the skin responds.', view: SPLIT_VIEW(0.08, 0.27), highlights: ['cpd', 'sunburn-cell'], magnifier: EPIDERMIS_MAG(0.6) },
      { sec: end + 24 * HOUR, label: '+24 h', caption: swimming ? 'Without reapplying, protection collapses.' : 'Neither half burned at this dose, but the thin half took three times the damage.', view: COMPARE_VIEW, highlights: ['sunburn-cell', 'cpd'], magnifier: EPIDERMIS_MAG(0.6) },
    )
    return kfs
  },
  sources: SOURCES,
  caveats: [
    'How SPF falls with thinner application is disputed; this uses the optimistic linear relation, so real protection on the right may be lower.',
    'Mineral filters mostly absorb UV (about 95 %); only about 1 in 20 photons is scattered.',
    'UV photons and DNA damage markers are symbolic in size.',
  ],
  enter(ctx) {
    handles = [
      ...registerLabels(ctx, [
        { id: 'sunscreen-film', anchor: 'surf:-0.6,-2' },
        { id: 'cpd', anchor: 'brick:spinous' },
        // §4.1.4 +24 h shows Z2 sunburn cells and highlights them, so the §3.4 row must exist here too (SPEC-ERRATA WP6-R2)
        { id: 'sunburn-cell', anchor: 'brick:sunburnCell' },
      ], SOURCES),
      ...pinRefs(ctx, ['face:-y:x=-0.6:d=0.01', 'face:-y:x=0.6:d=0.01', 'face:-y:x=0.6:d=0.05']),
      ...pinRefs(ctx, ['face:-y:x=0:d=0.04'], 0.3, 'wp6-split'), // the split main view (QC UX-9)
    ]
  },
  update,
  exit() {
    releaseAll(handles)
  },
}
