// src/scenarios/cond-folliculitis.js — WP7. Bacterial (S. aureus) folliculitis (SPEC §4.2.4, diseases §5).
// Z1 = follicles {F01, F02, F08, F11}, r 1.5 mm, 'dome': the 3 mm disc around each orifice is the pink halo; the
// cos^2 dome of extraElevUm 250 um has its half height at 0.75 mm, i.e. a 1.5 mm pustule centred on the hair.
// Superficial folliculitis: only the infundibulum fills with neutrophils; the deeper follicle, the bulb and the
// hair are untouched (hair.present stays 1). Log clock 0-10 d, tau 3 h. Readings: SPEC-ERRATA WP7-4.

import { HOUR, DAY } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import {
  applyTracks, trackValue, addZoneFrom, setPigment, fillForward, registerLabels, releaseAll, pinTargets,
  showLabels, orifice, alongFollicle,
} from './cond-shared.js'
import { val } from '../data/anatomy.js'

const H = HOUR
const D = DAY
const IDS = Object.freeze(['F01', 'F02', 'F08', 'F11'])
const PUSTULE_ELEV_UM = 250 // §4.2.4 48 h: extraElevUm 250 (dome)
const ELEV_DERMAL = 0.5 // intra-infundibular pustule roofed by SC, lifted half by perifollicular oedema (RV-2 allows 0.5)
const HALO_PER_ERYTHEMA = 0.6 / 0.4 // 18 h: halo 0.6 with erythema 0.4; the halo fades with the redness

const TRACKS = {
  'microbes.sAureus': [[0, 0.5], [10 * D, 0]],
  'surface.erythema': [[0, 0], [18 * H, 0.4], [6 * D, 0.2], [10 * D, 0]],
  'dermis.infiltrate.neut': [[0, 0], [18 * H, 0.5], [48 * H, 1], [10 * D, 0]],
  'follicle.pustule': [[18 * H, 0], [48 * H, 1], [6 * D, 0.2], [10 * D, 0]],
  'surface.crustUm': [[48 * H, 0], [6 * D, 80], [10 * D, 0]],
}
const PIH = [[6 * D, 0], [10 * D, 0.15]]

// ---------------------------------------------------------------------------------------------

const F01 = orifice('F01')
const VIEW = { target: 'F01.orifice', dir: [-0.45, -0.62, 0.64], H: 1.9 }
const MAG = { target: 'F01.infundibulum', dir: [-0.05, -0.97, 0.24], H: 0.4 }
const CUT = { microtome: { axis: 'y', pos: F01[1] } } // section through F01's orifice, along its canal

const KEYFRAMES = fillForward([
  { sec: 0, label: '0 h', caption: 'Bacteria slip into four hair openings.', view: VIEW, magnifier: MAG, overrides: CUT, highlights: ['infundibulum'] },
  { sec: 18 * H, label: '18 h', caption: 'Neutrophils swarm to the upper follicle.', view: { ...MAG, H: 0.8 }, highlights: ['infundibulum', 'sup-plexus'] },
  { sec: 48 * H, label: '48 h', caption: 'A pustule: hundreds of thousands of neutrophils, centred on the hair.', view: { target: VIEW.target, dir: MAG.dir, H: 1, minWidth: 0.75 }, highlights: ['pustule', 'hair-terminal'] },
  { sec: 6 * D, label: 'Day 6', caption: 'The pustules dry and crust over.', view: VIEW, highlights: ['pustule'] },
  { sec: 10 * D, label: 'Day 10', caption: 'The follicles survive; only faint marks remain.', highlights: ['follicle-anagen', 'hair-terminal'] },
])

let handles = null
let pins = null

export default {
  id: 'cond-folliculitis',
  mode: 'conditions',
  title: 'Bacterial folliculitis',
  subtitle: 'Pustules centred on four hair follicles',
  priority: 'P1',
  clock: { kind: 'log', spanSec: 10 * D, tauSec: 3 * H },
  playSeconds: 45,
  variants: [],
  keyframes: KEYFRAMES,
  sources: ['bolognia', 'weedon', 'ross', 'miro2012'],
  caveats: [
    'The image represents cell crowding with a sample of the neutrophils and a change in fluid opacity.',
    'A deep infection (furuncle, boil) is not shown.',
    'Real pustules hold about 100,000 to 1,000,000 neutrophils; they are rendered as a representative subsample at true size.',
    'On darker skin the halo looks less red and the marks left behind are browner and last longer.',
  ],

  enter(ctx) {
    const top = alongFollicle('F01', val('infundibulumLengthUm') / 4000) // upper infundibulum of F01
    handles = registerLabels(ctx, [{ id: 'pustule', anchor: () => top, kind: 'interior' }], this.sources)
    pins = pinTargets(ctx, this.id, KEYFRAMES)
  },

  update(state, sec) {
    const z1 = addZoneFrom(state, { id: 'Z1', label: 'Infected follicles', mask: { kind: 'follicles', ids: [...IDS], r: 1.5 }, feather: 0.3, profile: 'dome' })
    const f = z1.fields
    applyTracks(f, sec, TRACKS)
    f.follicle.ids = [...IDS]
    f.follicle.halo = Math.min(1, f.surface.erythema * HALO_PER_ERYTHEMA)
    f.surface.extraElevUm = PUSTULE_ELEV_UM * f.follicle.pustule // dries down with the pustule
    f.surface.elevDermal = ELEV_DERMAL
    f.surface.crustKind = 'serous'
    setPigment(f, 'pih', trackValue(PIH, sec))
    IDS.forEach((id, i) => {
      state.particles.push({ kind: PARTICLE.NEUTROPHIL_CRAWL, zone: 'Z1', region: { kind: 'follicle', id }, rate: 1, seed: 741 + i, from: 6 * H, to: 6 * D })
    })
  },

  pose(ctx, state) {
    const z1 = state.zones.find((z) => z.id === 'Z1')?.fields
    if (z1) showLabels(handles, { pustule: z1.follicle.pustule > 0.3 })
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    handles = null
    pins = null
  },
}
