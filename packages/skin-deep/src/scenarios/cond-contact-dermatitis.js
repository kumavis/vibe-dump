// src/scenarios/cond-contact-dermatitis.js — WP7. Allergic contact dermatitis, poison-ivy streak (SPEC §4.2.2,
// diseases §2). Z1 = band (-5.5, -3.5) -> (5.5, 3.0), 3 mm wide, feather 0.6, 'dome'. The person is already
// sensitised. Acute branch: log clock 0-21 d (tau 6 h). Chronic branch (P1): repeated re-exposure plus months of
// scratching -> lichenification, lin 0-6 months. Values: §4.2.2 (bolognia, fitzpatrick9, weedon); readings of
// cells the table leaves empty (the "nearly normal" resolution) are logged in SPEC-ERRATA (WP7-2).
// Spongiotic vesicles are INTRAEPIDERMAL: nothing here lifts the dermis (elevDermal 0) or touches the BM.

import { HOUR, DAY, MONTH } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import {
  applyTracks, trackValue, addZoneFrom, setSc, setPigment, fillForward, monthLabel, gauge, registerLabels,
  releaseAll, pinTargets, showLabels, SC_UM, VIABLE_UM,
} from './cond-shared.js'
import { val } from '../data/anatomy.js'

const H = HOUR
const D = DAY
const TEWL0 = val('tewlGPerM2H') // 6 g/m^2/h
const STREAK = { kind: 'band', a: [-5.5, -3.5], b: [5.5, 3.0], w: 3 }

// §4.2.2 acute keyframes (Z1). Resolution to baseline by day 21 ("nearly normal") where the table is silent.
const ACUTE = {
  'epi.langerhans': [[0, 1], [12 * H, 0.7]],
  'dermis.infiltrate.lymph': [[0, 0], [12 * H, 0.2], [24 * H, 0.5], [21 * D, 0]],
  'surface.erythema': [[12 * H, 0], [24 * H, 0.35], [72 * H, 0.8], [10 * D, 0.3], [21 * D, 0.05]],
  'dermis.edema': [[12 * H, 0], [24 * H, 0.3], [10 * D, 0]], // "swelling clears first"
  'vessels.lumen': [[12 * H, 1], [24 * H, 1.4], [21 * D, 1]],
  'epi.spongiosis': [[24 * H, 0], [48 * H, 0.6], [72 * H, 0.9], [10 * D, 0.05], [21 * D, 0]],
  'epi.microvesiclesPerMm2': [[24 * H, 0], [48 * H, 15], [5 * D, 0]],
  'epi.microvesicleUm': [[24 * H, 0], [48 * H, 100], [5 * D, 100], [10 * D, 0]],
  'epi.lymphoExo': [[24 * H, 0], [48 * H, 300], [21 * D, 0]],
  'surface.vesiclesPerCm2': [[24 * H, 0], [72 * H, 40], [5 * D, 0]],
  'surface.vesicleMm': 1.5, // pinhead vesicles 1.5 mm (diseases §2.3)
  'dermis.infiltrate.eos': [[48 * H, 0], [72 * H, 0.2], [10 * D, 0]],
  'sc.tewl': [[24 * H, TEWL0], [72 * H, 18], [21 * D, TEWL0]],
  'surface.crustUm': [[72 * H, 0], [5 * D, 100], [10 * D, 0]],
  'sc.parakeratosis': [[72 * H, 0], [5 * D, 0.3], [21 * D, 0]],
  'epi.viableUm': [[72 * H, VIABLE_UM], [5 * D, 80], [21 * D, VIABLE_UM]],
  'dermis.infiltrate.neut': [[72 * H, 0], [5 * D, 0.3], [10 * D, 0]],
  'surface.scale': [[72 * H, 0], [10 * D, 0.3], [21 * D, 0]],
}
const ACUTE_PIH = [[10 * D, 0], [21 * D, 0.15]] // §4.2.2 'faint brown' (QC F25: contrast requested from WP2, see SPEC-ERRATA QC)

// §4.2.2 chronic branch: the 6-month values, reached from the baseline over the 6 months.
const M6 = 6 * MONTH
const CHRONIC = {
  'epi.viableUm': [[0, VIABLE_UM], [M6, 180]],
  'sc.thicknessUm': [[0, SC_UM], [M6, 50]],
  'sc.compaction': [[0, 0], [M6, 1]],
  'epi.granularLayers': [[0, val('granularLayers')], [M6, 4]],
  // irregular rete elongation (diseases §2 stage 4): the rete deepen in proportion to the ~3x acanthosis
  // (20 -> 60 um half-amplitude) while dej.regularity stays at the irregular baseline 0.3 -- unlike the regular,
  // club-shaped psoriatic rete (§7.3). Reading logged in SPEC-ERRATA WP7-R2.
  'dej.halfAmpUm': [[0, val('dejHalfAmplitudeUm')], [M6, val('dejHalfAmplitudeUm') * 3]],
  'dermis.verticalStreaks': [[0, 0], [M6, 1]],
  'surface.reliefDepth': [[0, 1], [M6, 2]],
  'dermis.infiltrate.lymph': [[0, 0], [M6, 0.2]],
}
const CHRONIC_PIH = [[0, 0], [M6, 0.3]]

// ---------------------------------------------------------------------------------------------

const VIEW = { target: 'face:-x:y=-3.2:d=0.12', dir: [-0.8, -0.32, 0.5], H: 1.65 }
const MAG_DIR = [-0.97, 0, 0.24]
const mag = (d, Hm) => ({ target: `face:-x:y=-3.2:d=${d}`, dir: MAG_DIR, H: Hm })

const KF_ACUTE = fillForward([
  { sec: 0, label: '0 h', caption: 'Plant oil crosses the barrier and binds skin proteins.', view: VIEW, magnifier: mag(0.04, 0.12), highlights: ['langerhans', 'stratum-corneum'] },
  { sec: 12 * H, label: '12 h', caption: 'Memory T cells recognise it; nothing shows yet.', view: mag(0.06, 0.3), highlights: ['langerhans', 't-cell'] },
  { sec: 24 * H, label: '24 h', caption: 'A day later the streak reddens and swells.', view: VIEW, magnifier: mag(0.12, 0.3), highlights: ['papillary-dermis', 'capillary-loop'] },
  { sec: 48 * H, label: '48 h', caption: 'Fluid pries keratinocytes apart and pools into blisters.', view: mag(0.05, 0.36), magnifier: mag(0.04, 0.15), highlights: ['spongiosis', 'desmosome'] },
  { sec: 72 * H, label: '72 h', caption: 'Blisters form inside the epidermis, not beneath it.', magnifier: mag(0.05, 0.25), highlights: ['spongiosis', 'epidermis'] },
  { sec: 5 * D, label: 'Day 5', caption: 'Broken blisters weep and dry into a yellow crust.', view: mag(0.03, 0.7), highlights: ['stratum-corneum'] },
  { sec: 10 * D, label: 'Day 10', caption: 'Swelling clears first; scale and pink linger.', view: VIEW, highlights: ['stratum-corneum'] },
  { sec: 21 * D, label: 'Day 21', caption: 'Three weeks after contact, only faint pigment remains.', highlights: ['melanocyte'] },
])
const KF_CHRONIC = fillForward([
  { sec: 0, label: 'Month 0', caption: 'One brush heals; only repeated contact plus months of scratching thickens skin.', view: VIEW, magnifier: mag(0.06, 0.2), highlights: ['epidermis'] },
  { sec: 3 * MONTH, label: 'Month 3', caption: 'Rubbing thickens the living layers and compacts the dead ones.', view: mag(0.1, 0.48), magnifier: mag(0.1, 0.35), highlights: ['spinous-cell', 'stratum-corneum'] },
  { sec: M6, label: 'Month 6', caption: 'Months of scratching thicken the skin into leather.', view: mag(0.1, 0.85), magnifier: mag(0.12, 0.45), highlights: ['epidermis', 'papillary-dermis'] },
])

let handles = null
let pins = null

export default {
  id: 'cond-contact-dermatitis',
  mode: 'conditions',
  title: 'Allergic contact dermatitis',
  subtitle: 'A poison-ivy streak: spongiosis, vesicles, crust, recovery',
  priority: 'P0',
  clock: (v) => (v.branch === 'chronic'
    ? { kind: 'linear', spanSec: M6, label: monthLabel }
    : { kind: 'log', spanSec: 21 * D, tauSec: 6 * H }),
  playSeconds: 45,
  variants: [
    { key: 'branch', label: 'Course', options: [{ value: 'acute', label: 'Single contact (acute)' }, { value: 'chronic', label: 'Repeated contact + scratching (chronic)' }], default: 'acute' },
  ],
  keyframes: (v) => (v.branch === 'chronic' ? KF_CHRONIC : KF_ACUTE),
  sources: ['bolognia', 'fitzpatrick9', 'weedon', 'palmer2006', 'totte2016', 'emanuel2013'],
  caveats: [
    'The section shows a sample of immune cells. The fluid pockets and cell clusters vary in real skin.',
    'Timings are typical: poison-ivy reactions can appear from 1 day to over a week after contact.',
    'A single poison-ivy contact resolves as in the acute course and never becomes chronic; lichenification needs repeated re-exposure plus months of scratching.',
    'A honey-coloured crust would mean secondary S. aureus infection (impetiginisation), which is not shown.',
    'S. aureus colonisation is a feature of atopic dermatitis, which this scenario does not model.',
    'Immune cells are a representative subsample at true size; on darker skin redness shows less and pigment change more.',
  ],

  enter(ctx, variants) {
    handles = registerLabels(ctx, [{ id: 'spongiosis', anchor: 'brick:spinous', kind: 'cell' }], this.sources)
    pins = pinTargets(ctx, this.id, this.keyframes(variants))
  },

  update(state, sec, env, variants) {
    const chronic = variants.branch === 'chronic'
    const z1 = addZoneFrom(state, { id: 'Z1', label: chronic ? 'Lichenified streak' : 'Poison-ivy streak', mask: STREAK, feather: 0.6, profile: 'dome' })
    const f = z1.fields
    if (chronic) {
      applyTracks(f, sec, CHRONIC)
      setSc(f, f.sc.thicknessUm)
      setPigment(f, 'pih', trackValue(CHRONIC_PIH, sec))
    } else {
      applyTracks(f, sec, ACUTE)
      f.surface.crustKind = 'serous' // yellowish serous crust, NOT honey-coloured (§4.2.2 day 5)
      setPigment(f, 'pih', trackValue(ACUTE_PIH, sec))
      // urushiol crossing the SC over the first hours (symbolic size)
      state.particles.push({ kind: PARTICLE.HAPTEN, zone: 'Z1', region: { kind: 'surface', zone: 'Z1' }, rate: 1, seed: 721, from: 0, to: 12 * H })
    }
    state.gauges.push(gauge('tewl', 'Water loss (TEWL), streak', f.sc.tewl, 'g/m\u00b2/h', 0, 30, { zone: 'Z1', marks: [{ v: TEWL0, label: 'normal skin' }] }))
  },

  pose(ctx, state) {
    const z1 = state.zones.find((z) => z.id === 'Z1')?.fields
    if (z1) showLabels(handles, { spongiosis: z1.epi.spongiosis > 0.1 })
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    handles = null
    pins = null
  },
}
