// src/scenarios/care-winter-moisturize.js — WP6. Winter dryness and moisturiser (SPEC §4.1.2, skincare §2, §7).
// Z0 only. Days 0-14 of dry indoor winter air (RH 25 %): desquamation stalls, so corneocytes shed in clumps. On day 14
// one application of the chosen product (1 mg/cm^2 -> 10 um wet film) is followed for 24 h, then days 15-28 of
// daily use restore single-cell shedding. update() is pure (§5.10 rule 1).

import { MIN, HOUR, DAY } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import { trk, logKernel, setFields, gauge, emitter, surfaceRegion, view, DIRS, CARE_SECTION, SC_MAG, SC_FACE_MAG, magnifierToggle, scLayersFor, pinRefs, releaseAll } from './care-shared.js'

let handles = []

export const T_APPLY = 14 * DAY // the application on day 14 ("day 14 + 0")
export const T_SPREAD = T_APPLY + 20 // cream spread over 20 s: the "+0" keyframe
const T_END = 28 * DAY
const at = (dt) => T_APPLY + dt

const TEWL0 = val('tewlGPerM2H') // 6 (pinnagoda1990)
const TEWL_DRY = 8 // §4.1.2 day 14 (rawlings2004: normal to mildly raised in xerosis)

// Film of one application (§4.1.2): 1 mg/cm^2 -> 10 um wet (sunscreenWetFilmUmPerMg: 10 um per mg/cm^2 at density 1).
// Lotions are mostly water: humectant / ceramide creams dry to ~3 um within 10 min; petrolatum is anhydrous and
// stays ~10 um. Rubbed off to 20 % by 24 h (§4.1.2 occlusive; an estimate, applied to every product), gone by 48 h.
const APPLIED_MG_PER_CM2 = 1 // skincare §2 typical use
const WET_UM = APPLIED_MG_PER_CM2 * val('sunscreenWetFilmUmPerMg')
const DRY_UM = { humectant: 3, occlusive: 10, ceramide: 3 }
const RUB = logKernel([[0, 1], [HOUR, 1], [DAY, 0.2], [2 * DAY, 0]])
// satin sheen at application, settling as the water leaves (design; petrolatum stays glossier)
const GLOSS = { humectant: logKernel([[20, 0.6], [10 * MIN, 0.3]]), occlusive: logKernel([[20, 0.6], [10 * MIN, 0.5]]), ceramide: logKernel([[20, 0.6], [10 * MIN, 0.3]]) }

// Occlusive TEWL (§4.1.2): petrolatum cuts water loss by petrolatumTewlReduction (98 %, ghadially1992): 8 -> 0.16.
export const TEWL_OCCLUDED = TEWL_DRY * (1 - val('petrolatumTewlReduction'))

/** Per-product tracks after application ([[sec, v], ...] through the §4.1.2 rows that name the product). */
function productTracks(p) {
  const H1 = at(HOUR)
  const H24 = at(DAY)
  const common = {
    // "ash gone, flakes lie flat" at +1 h applies to every product (humectant row gives scale 0.1)
    scale: [[T_APPLY, 0.6], [H1, 0.1], [T_END, 0.05]],
  }
  if (p === 'humectant') {
    return {
      ...common,
      swelling: [[T_APPLY, 1], [T_SPREAD, 1], [H1, 1.25], [H24, 1.1], [T_END, 1]], // 24 h: tracks the hydration fall (AU 45 -> 36), derived
      edgeCurl: [[T_APPLY, 0.8], [H1, 0.2], [T_END, 0.05]],
      au: [[T_APPLY, 30], [H1, 45], [H24, 36], [T_END, 48]],
      tewl: [[T_APPLY, TEWL_DRY], [H1, 7.5], [T_END, TEWL0]],
      lipid: [[T_APPLY, 0.7], [T_END, 1]],
    }
  }
  if (p === 'occlusive') {
    return {
      ...common,
      // water trapped under the film hydrates the outer cells too (AU 30 -> 42 at +1 h): a small swelling (QC SC-15)
      swelling: [[T_APPLY, 1], [T_SPREAD, 1], [H1, 1.1], [H24, 1.05], [T_END, 1]],
      edgeCurl: [[T_APPLY, 0.8], [H1, 0.3], [T_END, 0.05]],
      au: [[T_APPLY, 30], [H1, 42], [T_END, 48]],
      tewl: [[T_APPLY, TEWL_DRY], [T_SPREAD, TEWL_OCCLUDED], [H1, TEWL_OCCLUDED], [H24, 7], [T_END, TEWL0]],
      lipid: [[T_APPLY, 0.7], [T_END, 1]],
    }
  }
  return {
    ...common,
    swelling: [[T_APPLY, 1]],
    edgeCurl: [[T_APPLY, 0.8], [T_END, 0.05]],
    au: [[T_APPLY, 30], [T_END, 48]],
    tewl: [[T_APPLY, TEWL_DRY], [H1, 6.5], [T_END, TEWL0]],
    lipid: [[T_APPLY, 0.7], [H1, 0.8], [H24, 0.85], [T_END, 1]],
  }
}
const TRACKS = { humectant: productTracks('humectant'), occlusive: productTracks('occlusive'), ceramide: productTracks('ceramide') }

/** Outer-SC water after the application tracks the capacitance reading (Corneometer AU measures SC hydration), linear
 * through the two §4.1.2 anchors day 14 (AU 30, waterOuter 0.08) and day 28 (AU 48, 0.18). So the humectant's +1 h
 * rise and +24 h fall show in the field WP4 reads, not only in the gauge (SPEC-ERRATA WP6-R3). */
const waterFromAu = (au) => 0.08 + ((au - 30) * (0.18 - 0.08)) / (48 - 30)

/** Dry phase then product phase, joined at T_APPLY (the dry tracks end there with the values the product tracks start from). */
const join = (dry, post) => [...dry.filter(([s]) => s < T_APPLY), ...post]

function update(state, sec, env, variants) {
  const p = variants.product
  const T = TRACKS[p]
  const f = state.zones[0].fields
  const applied = sec > T_APPLY
  const dt = sec - T_APPLY
  const rub = applied ? RUB(dt) : 0
  const filmOn = applied && rub > 0
  const au = trk(sec, join([[0, 50], [7 * DAY, 38], [T_APPLY, 30]], T.au))

  setFields(f, {
    'sc.waterOuter': applied ? waterFromAu(au) : trk(sec, [[0, val('scWaterOuter')], [7 * DAY, 0.12], [T_APPLY, 0.08]]),
    'sc.desmoRetention': trk(sec, [[0, 0], [7 * DAY, 0.6], [T_APPLY, 0.9], [T_END, 0.1]]),
    'sc.edgeCurl': trk(sec, join([[0, 0], [7 * DAY, 0.5], [T_APPLY, 0.8]], T.edgeCurl)),
    // NMF dims by day 7 (rawlings2004); restored with normal desquamation by day 28 (SPEC-ERRATA WP6-3)
    'sc.nmf': trk(sec, [[0, 1], [7 * DAY, 0.6], [T_APPLY, 0.6], [T_END, 1]]),
    // every product's emollient effect lays the lifted flakes flat within the hour ("ash gone, flakes lie flat", §4.1.2
    // +1 h); without reapplication some lift again by +24 h; daily use clears them by day 28 (QC SC-15)
    'sc.flakes': trk(sec, [[0, 0], [7 * DAY, 0.2], [T_APPLY, 0.35], [at(HOUR), 0.08], [at(DAY), 0.15], [T_END, 0]]),
    // winter lipid phase change and ceramide loss (skincare §7.4); 0.7 at day 14 is SPEC-ERRATA WP6-3
    'sc.lipidIntegrity': trk(sec, join([[0, 1], [T_APPLY, 0.7]], T.lipid)),
    'sc.swelling': trk(sec, T.swelling),
    'sc.tewl': trk(sec, join([[0, TEWL0], [T_APPLY, TEWL_DRY]], T.tewl)),
    'surface.scale': trk(sec, join([[0, 0], [7 * DAY, 0.35], [T_APPLY, 0.6]], T.scale)),
    // eczema craquelé: fissures through the SC only, ~25 um, no bleeding (skincare §7)
    'surface.fissures': trk(sec, [[0, 0], [T_APPLY, 0.15], [T_END, 0]]),
    'surface.film.kind': filmOn ? p : 'none',
    'surface.film.wetUm': filmOn ? WET_UM * Math.min(1, dt / 20) * rub : 0,
    'surface.film.dryUm': filmOn ? DRY_UM[p] * rub : 0,
    'surface.film.wet': filmOn ? trk(dt, [[20, 1], [10 * MIN, 0]]) : 0,
    'surface.gloss': filmOn ? GLOSS[p](dt) * rub : 0,
  })
  f.sc.layers = scLayersFor(f.sc.thicknessUm)

  state.particles.push(emitter(PARTICLE.WATER_VAPOUR, { zone: 'Z0', region: surfaceRegion('Z0'), rate: f.sc.tewl / TEWL0, seed: 21, from: 0, to: T_END }))
  if (p === 'humectant') state.particles.push(emitter(PARTICLE.HUMECTANT, { zone: 'Z0', region: surfaceRegion('Z0'), rate: 1, seed: 22, from: T_APPLY, to: at(DAY) }))
  if (p === 'ceramide') state.particles.push(emitter(PARTICLE.LIPID_BEAD, { zone: 'Z0', region: surfaceRegion('Z0'), rate: 1, seed: 23, from: T_APPLY, to: at(DAY) }))

  state.gauges.push(
    gauge('hydration', 'Skin hydration (Corneometer)', au, 'AU', 0, 100, { marks: [{ v: 30, label: 'dry' }, { v: 50, label: 'normal' }] }),
    gauge('tewl', 'Water loss (TEWL)', f.sc.tewl, 'g/m²/h', 0, 15, { marks: [{ v: TEWL0, label: 'baseline' }] }),
  )
  state.props.corneometerAu = Math.round(au * 100) / 100
  state.props.magnifierToggle = magnifierToggle([
    { label: 'In section', zone: 'Z0', view: SC_FACE_MAG(0.3) },
    { label: 'From above', zone: 'Z0', view: SC_MAG(0.3, 0.3) },
  ])
}

const MACRO = view('surf:0,0', DIRS.SURF_OBLIQUE, 3.2)
// the SC magnifier looks at the stack face-on in section (QC SC-09); the view from above is a toggle option
const MAG = SC_FACE_MAG(0.3)
const ONE_HOUR_CAPTION = {
  humectant: 'Glycerin pulls water into the outer cells.',
  occlusive: 'Petrolatum cuts water loss by 98 %.',
  ceramide: 'Matched lipids rebuild the mortar.',
}

export default {
  id: 'care-winter-moisturize',
  mode: 'care',
  title: 'Winter dryness and moisturiser',
  subtitle: 'Dry indoor air, then humectant, occlusive or ceramide cream',
  priority: 'P0',
  clock: { kind: 'piecewise', segments: [
    { t0: 0, t1: 0.4, s0: 0, s1: 14 * DAY, map: 'log', tauSec: DAY },
    { t0: 0.4, t1: 0.7, s0: 14 * DAY, s1: 15 * DAY, map: 'log', tauSec: 2 * MIN },
    { t0: 0.7, t1: 1, s0: 15 * DAY, s1: 28 * DAY, map: 'lin' },
  ] },
  playSeconds: 45,
  variants: [
    { key: 'product', label: 'Product', options: [{ value: 'humectant', label: 'Humectant (glycerin 10 %)' }, { value: 'occlusive', label: 'Occlusive (petrolatum)' }, { value: 'ceramide', label: 'Ceramide cream' }], default: 'humectant' },
  ],
  keyframes: (v) => [
    { sec: 0, label: 'Day 0', caption: 'Indoor winter air at 25 % humidity starts drying the outer layers.', highlights: ['stratum-corneum'] },
    { sec: 7 * DAY, label: 'Day 7', caption: 'Dry cells cannot shed singly: their rivets fail to dissolve.', view: CARE_SECTION(0.3, 0.012, 0.076), highlights: ['corneodesmosome', 'corneocyte'] },
    { sec: T_APPLY, label: 'Day 14', caption: 'Flakes mean shedding failed, not that skin sheds too fast.', view: CARE_SECTION(0.3, 0.012, 0.076), highlights: ['corneocyte'] },
    { sec: T_SPREAD, label: 'Applied', caption: 'A cream film about as thick as half the stratum corneum.', view: CARE_SECTION(0.3, 0.012, 0.076), highlights: ['stratum-corneum'] },
    { sec: at(10 * MIN), label: '+10 min', caption: 'Most of a lotion is water that evaporates within minutes.', view: CARE_SECTION(0.3, 0.012, 0.076), highlights: ['stratum-corneum'] },
    { sec: at(HOUR), label: '+1 h', caption: ONE_HOUR_CAPTION[v.product], view: CARE_SECTION(0.3, 0.012, 0.045), highlights: v.product === 'ceramide' ? ['lipid-lamellae'] : ['corneocyte'] },
    { sec: at(DAY), label: '+24 h', caption: 'Without reapplication, much of the effect fades within a day.', view: CARE_SECTION(0.3, 0.012, 0.076), highlights: ['corneocyte'] },
    { sec: 21 * DAY, label: 'Day 21', caption: 'Watch the edges of the outer cells flatten as the skin retains more water.', view: CARE_SECTION(0.3, 0.012, 0.052), highlights: ['corneocyte', 'stratum-corneum'] },
    { sec: T_END, label: 'Day 28', caption: 'Two weeks of daily moisturiser: cells shed one by one again.', view: MACRO, highlights: ['corneocyte', 'corneodesmosome'] },
  ].map((k) => ({ view: MACRO, magnifier: MAG, ...k })),
  sources: ['rawlings2004', 'ghadially1992', 'man1993', 'fluhr1999', 'heinrich2003', 'caspers2001'],
  caveats: [
    'SC thickness change with ordinary moisturiser use is unverified; the occlusive rub-off time is an estimate.',
    'Topical hyaluronic acid does not reach the dermis. The cream adds no water: humectants draw it from deeper layers, occlusives slow its loss.',
    'Glycerin dots, lipid beads and vapour particles are symbolic in size.',
  ],
  enter(ctx) {
    handles = pinRefs(ctx, ['face:-y:x=0.3:d=0.012', 'surf:0.3,0.3'])
  },
  update,
  exit() {
    releaseAll(handles)
  },
}
