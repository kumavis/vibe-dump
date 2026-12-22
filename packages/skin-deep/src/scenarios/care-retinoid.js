// src/scenarios/care-retinoid.js — WP6. Tretinoin 0.05 % nightly for a year (SPEC §4.1.5, skincare §4, §9.5).
// Z0. Variant `start`: photoaged (default; elastosis, collagen loss, collapsed fibroblasts, flatter DEJ, lentigo
// mottling) or young (baseline). Retinoids thicken the living epidermis and compact the stratum corneum (they do
// not "thin the skin", §7.3), irritate for the first weeks, then lay down new papillary collagen in 6-12 months.

import { DAY, WEEK, MONTH, formatSec } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import { trk, setFields, gauge, emitter, surfaceRegion, view, DIRS, EPIDERMIS_MAG, CARE_SECTION, scLayersFor, pinRefs, releaseAll } from './care-shared.js'

let handles = []

export const T = Object.freeze({ d4: 4 * DAY, onset: 5 * DAY, w2: 2 * WEEK, w6: 6 * WEEK, m6: 6 * MONTH, m12: 365 * DAY })

/** §4.1.5 photoaged starting state (the `young` start is the baseline). */
export const PHOTOAGED = Object.freeze({ elastosis: 0.4, collagen: 0.8, fibroCollapse: 0.3, flatten: 0.2, mottling: 0.3 })
const START = {
  photoaged: PHOTOAGED,
  young: { elastosis: 0, collagen: 1, fibroCollapse: 0, flatten: 0, mottling: 0 },
}

function update(state, sec, env, variants) {
  const s0 = START[variants.start]
  const f = state.zones[0].fields
  const v0 = val('viableEpidermisUm')
  const sc0 = val('scThicknessUm')
  // Month 12 dermal targets are given for photodamaged skin (+80 % collagen formation, griffiths1993); a young start
  // keeps its baseline collagen and cannot lose elastosis or fibroblast collapse it does not have.
  const m12 = {
    collagen: variants.start === 'photoaged' ? 0.95 : s0.collagen,
    fibroCollapse: Math.min(s0.fibroCollapse, 0.1),
    elastosis: Math.min(s0.elastosis, 0.35),
  }
  const mottling = trk(sec, [[0, s0.mottling], [T.m6, Math.min(s0.mottling, 0.15)]])
  setFields(f, {
    // keratinocyte proliferation within 4 days (kang1995); doubled basal mitoses by month 6
    'epi.mitosis': trk(sec, [[0, 1], [T.d4, 1.5], [T.m6, 2]]),
    // retinoid dermatitis: onset ~5 d, peak at 2 weeks, accommodated by 6 weeks (weiss1988)
    'surface.erythema': trk(sec, [[T.onset, 0], [T.w2, 0.3], [T.w6, 0.05]]),
    'surface.scale': trk(sec, [[T.onset, 0], [T.w2, 0.4], [T.w6, 0.05]]),
    // §4.1.5 week 2 "pink, flaky ... surface scale lifts": the fine scale alone is drawn as a thin glaze over the pink
    // (QC SC-10), so the lifting is carried by sc.flakes (pale edges at the skin-line polygons; lifted corneocyte plates
    // at cell zoom). 0.15, under the winter day-7 value (0.2); gone with the accommodation by week 6 (FF-8)
    'sc.flakes': trk(sec, [[T.onset, 0], [T.w2, 0.15], [T.w6, 0]]),
    'sc.tewl': trk(sec, [[T.onset, val('tewlGPerM2H')], [T.w2, 11], [T.w6, 6.5]]),
    'vessels.lumen': trk(sec, [[T.onset, 1], [T.w2, 1.2], [T.w6, 1]]),
    // viable epidermis +30 % (57 -> 74 um, weiss1988, kang1995); one more granular row; SC thinner and compact
    'epi.viableUm': trk(sec, [[0, v0], [T.m6, 74]]),
    'epi.granularLayers': Math.round(trk(sec, [[0, val('granularLayers')], [T.m6, 4]])),
    'sc.thicknessUm': trk(sec, [[0, sc0], [T.m6, 14]]),
    'sc.compaction': trk(sec, [[0, 0], [T.m6, 0.8]]),
    'epi.melanin': trk(sec, [[0, 1], [T.m6, 0.75]]),
    'surface.pigment.kind': s0.mottling > 0 ? 'lentigo' : 'none',
    'surface.pigment.mottling': mottling,
    'surface.pigment.amount': mottling, // amount follows the mottling (SPEC-ERRATA WP6-5)
    // dermal remodelling from month 6 to month 12
    'dermis.fibroActivity': trk(sec, [[T.w6, 1], [T.m6, 1], [T.m12, 1.8]]),
    'dermis.fibroCollapse': trk(sec, [[T.m6, s0.fibroCollapse], [T.m12, m12.fibroCollapse]]),
    'dermis.collagen': trk(sec, [[T.m6, s0.collagen], [T.m12, m12.collagen]]),
    'dermis.elastosis': trk(sec, [[T.m6, s0.elastosis], [T.m12, m12.elastosis]]),
    'dej.flatten': s0.flatten,
  })
  f.sc.layers = scLayersFor(f.sc.thicknessUm)

  // water vapour at a rate proportional to TEWL, so the week-2 barrier dip shows as more vapour, not only a gauge (QC SC-20)
  state.particles.push(emitter(PARTICLE.WATER_VAPOUR, { zone: 'Z0', region: surfaceRegion('Z0'), rate: f.sc.tewl / val('tewlGPerM2H'), seed: 51, from: 0, to: T.m12 }))
  state.gauges.push(
    gauge('viable', 'Living epidermis', f.epi.viableUm, 'µm', 40, 90, { marks: [{ v: v0, label: 'start' }] }),
    gauge('tewl', 'Water loss (TEWL)', f.sc.tewl, 'g/m²/h', 0, 15, { marks: [{ v: val('tewlGPerM2H'), label: 'baseline' }] }),
    gauge('new-collagen', 'New collagen formation (relative)', f.dermis.fibroActivity, '×', 0, 2, { marks: [{ v: 1, label: 'before' }] }),
  )
}

// At peak irritation, pull back to include the flaky surface and the cut
// edge. Return to the exact starting field to compare epidermal thickness.
const MAIN = view([0.5, -3, -0.5], DIRS.DEFAULT, 5)

export default {
  id: 'care-retinoid',
  mode: 'care',
  title: 'Tretinoin 0.05 % nightly',
  subtitle: 'A year of a prescription retinoid',
  priority: 'P1',
  // labels count months as twelfths of the 365-day year so the last frame reads 'Month 12'
  clock: { kind: 'log', spanSec: 365 * DAY, tauSec: 7 * DAY, label: (sec) => (sec < 26 * WEEK ? formatSec(sec) : `Month ${Math.floor((sec * 12) / (365 * DAY) + 1e-9)}`) },
  playSeconds: 45,
  variants: [
    { key: 'start', label: 'Starting skin', options: [{ value: 'photoaged', label: 'Photoaged' }, { value: 'young', label: 'Young' }], default: 'photoaged' },
  ],
  keyframes: [
    { sec: 0, label: 'Day 0', caption: 'Retinoic acid enters keratinocyte nuclei and switches on new genes.', view: CARE_SECTION(0.5, 0.045, 0.15), highlights: ['basal-cell', 'spinous-cell'] },
    { sec: T.d4, label: 'Day 4', caption: 'Within days, basal cells divide faster.', view: CARE_SECTION(0.5, 0.06, 0.078), highlights: ['mitosis', 'basal-cell'] },
    { sec: T.w2, label: 'Week 2', caption: 'It often gets worse before better: irritation peaks around two weeks.', view: MAIN, highlights: ['stratum-corneum', 'capillary-loop'] },
    { sec: T.w6, label: 'Week 6', caption: 'The skin accommodates.', view: CARE_SECTION(0.5, 0.045, 0.15), highlights: ['epidermis'] },
    { sec: T.m6, label: 'Month 6', caption: 'Living epidermis thicker by about 30 %; the dead layer thinner and tidier.', view: CARE_SECTION(0.5, 0.045, 0.15), highlights: ['spinous-cell', 'granular-cell', 'stratum-corneum'] },
    { sec: T.m12, label: 'Month 12', caption: 'New collagen formation rose about 80 % in photodamaged skin.', view: CARE_SECTION(0.5, 0.175, 0.225), highlights: ['fibroblast', 'collagen', 'papillary-dermis'], magnifier: EPIDERMIS_MAG(0.5, 0.12, 0.25) },
  ].map((k) => ({ magnifier: EPIDERMIS_MAG(), ...k })),
  sources: ['kang1995', 'weiss1988', 'griffiths1993', 'kafi2007', 'fisher1996'],
  caveats: [
    'Retinoids partly, not fully, repair photoaging.',
    'Data come from tretinoin 0.025-0.1 %; over-the-counter retinol is about 20 times weaker.',
  ],
  enter(ctx) {
    handles = pinRefs(ctx, ['face:-y:x=0.5:d=0.05', 'face:-y:x=0.5:d=0.12'])
  },
  update,
  exit() {
    releaseAll(handles)
  },
}
