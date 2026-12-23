// src/scenarios/cond-psoriasis.js — WP7. Plaque psoriasis (SPEC §4.2.1, diseases §3).
// Z1 = half x < 1.0 (60 % plaque), feather 0.3 mm, 'plateau'. Weeks 0-8 development, weeks 8-14 chronic plaque
// with the transit "race", weeks 14-28 IL-17/IL-23 biologic (default) or the untreated plaque held.
// Values are the §4.2.1 keyframe values (lowes2007, weinstein1965, weinstein1984, weedon, bolognia,
// braverman1997); readings of cells the table leaves empty are logged in SPEC-ERRATA (WP7-1).

import { WEEK, DAY, clamp } from '../core/timeline-math.js'
import { PARTICLE } from '../core/contract.js'
import {
  applyTracks, trackValue, addZoneFrom, setSc, setPigment, fillForward, weekLabel, gauge, registerLabels, releaseAll,
  pinTargets, showLabels, pointBelow, SC_UM, VIABLE_UM, EPIDERMIS_UM,
} from './cond-shared.js'
import { val } from '../data/anatomy.js'

const W = WEEK
const TREAT_FROM = 14 * W // biologic starts week 12; its effects are first drawn at week 14 (§4.2.1)
// The race compares like with like: Weinstein & Van Scott 1965 measured basal-to-shed transit as 27-28 d in normal
// skin and 3-4 d in the plaque (diseases §0, §3.3, high). The 40 d of anatomy.js epidermalTurnoverDays is the total
// turnover of a different source (hoath2003, range 28-56) and is not the comparator of the 4 d (QC F23).
export const NORMAL_TRANSIT_D = 28
const PLAQUE_TRANSIT_D = 4 // §2.0 "Psoriasis transit 4 d" (weinstein1965)
const RACE_FROM = 9 * W // tagged basal cells released at week 9: the week-8 caption keeps the screen for a week
const SCALE_ELEV_PER_SCALE = 300 / 0.9 // week 8: scale 0.9 <-> extraElevUm 300 (silvery lamellar scale, 0.3 mm)
const SCRAPE = { c: [-2, 0], r: 1 } // Auspitz: 2 mm disc at (-2, 0)
const SCRAPED_SC_UM = 5 // scraped down to the glossy suprapapillary membrane (FIELDS minimum)

// §4.2.1 weeks 0-8 (Z1). Week 0 values are the baseline unless the table gives one.
const DEV = {
  'dermis.infiltrate.lymph': [[0, 0.2]],
  'vessels.lumen': [[0, 1], [1 * W, 1.6], [4 * W, 2.2], [8 * W, 3.3]],
  'surface.erythema': [[0, 0], [1 * W, 0.2], [8 * W, 0.75]],
  'epi.viableUm': [[0, VIABLE_UM], [4 * W, 110], [8 * W, 150]],
  'dej.halfAmpUm': [[0, val('dejHalfAmplitudeUm')], [4 * W, 60], [8 * W, 125]],
  'dej.regularity': [[0, 0.3], [4 * W, 0.6], [8 * W, 1.0]],
  'epi.granularLayers': [[0, val('granularLayers')], [4 * W, 1.5], [8 * W, 0]],
  'sc.parakeratosis': [[0, 0], [4 * W, 0.5], [8 * W, 1]],
  'sc.thicknessUm': [[0, SC_UM], [8 * W, 60]],
  'surface.scale': [[0, 0], [8 * W, 0.9]],
  'epi.neutroSC': [[0, 0], [4 * W, 8], [8 * W, 20]],
  'epi.kogoj': [[0, 0], [8 * W, 0.3]],
  'epi.transitDays': [[0, NORMAL_TRANSIT_D], [4 * W, 10], [8 * W, PLAQUE_TRANSIT_D]],
  'epi.mitosis': [[0, 1], [4 * W, 4], [8 * W, 10]],
  'epi.prolifLayers': [[0, 1], [4 * W, 2], [8 * W, 3]],
  'vessels.loopHeight': [[0, 1], [4 * W, 2.5], [8 * W, 5]],
}

// §4.2.1 treated keyframes (weeks 14, 17, 22, 28). Each track holds its week-8 value until TREAT_FROM.
// sc.thicknessUm, surface.scale (-> 0 at week 22 "flat pink") and prolifLayers are WP7-1 readings.
const TREAT = {
  'epi.neutroSC': [[14 * W, 0]],
  'epi.kogoj': [[14 * W, 0]],
  'sc.parakeratosis': [[17 * W, 0.2]],
  'epi.granularLayers': [[17 * W, 2.5]],
  'surface.scale': [[17 * W, 0.3], [22 * W, 0]],
  'sc.thicknessUm': [[22 * W, SC_UM]],
  'epi.viableUm': [[22 * W, 75]],
  'dej.halfAmpUm': [[22 * W, 40]],
  'epi.transitDays': [[22 * W, 25]],
  'epi.mitosis': [[22 * W, 1.5]],
  'epi.prolifLayers': [[22 * W, 1]],
  'vessels.lumen': [[28 * W, 1.3]],
  'vessels.loopHeight': [[28 * W, 1.3]],
  'surface.erythema': [[28 * W, 0.15]],
}
const HYPOPIGMENT = [[22 * W, 0], [28 * W, 0.15]] // week 28 pigment{hypopigment, 0.15} (pale Woronoff ring)

function tracksFor(treated) {
  const out = {}
  for (const path of Object.keys(DEV)) {
    const dev = DEV[path]
    const tr = treated ? TREAT[path] : null
    // [TREAT_FROM, week-8 value] then the treated values: a value given AT week 14 (neutrophils) steps there
    out[path] = tr ? [...dev, [TREAT_FROM, dev[dev.length - 1][1]], ...tr] : dev
  }
  return out
}
const TRACKS = { untreated: tracksFor(false), treated: tracksFor(true) }

// Race emitters: one tagged basal cell per zone, beside the plaque edge on the radial face (§4.2.1 weeks 8-14).
// Centred ON the face plane (y = -5), so the cut face slices through each cell and the section shows it; 30 um
// behind the opaque face they were never seen (QC F6).
const RACE_Y = -5
const RACE_CELLS = [
  { zone: 'Z0', at: [1.35, RACE_Y], days: NORMAL_TRANSIT_D, seed: 701 },
  { zone: 'Z1', at: [0.65, RACE_Y], days: PLAQUE_TRANSIT_D, seed: 702 },
]
const RACE_HALF_BOX = 0.0005 // spawn box half size in x / y (mm): the cell stays on the face

// ---------------------------------------------------------------------------------------------
// Keyframes (§4.2.1 captions verbatim)

const DIR_FACE = [-0.35, -0.82, 0.45]
const VIEW = { target: 'face:-y:x=1:d=0.15', dir: DIR_FACE, H: 2 }
const MAG_DIR = [0, -0.97, 0.24]
const plaque = (d, H) => ({ target: `face:-y:x=0.55:d=${d}`, dir: [0, -0.9988, 0.05], H, minWidth: 0.65 })
const magPlaque = (d, H) => ({ target: `face:-y:x=-2:d=${d}`, dir: MAG_DIR, H })
// face-on to the radial face, nearly level, centred between the two cells and on the height they travel through (from
// the plaque's rete, ~0.2 mm below the baseline surface, to the top of its 0.3 mm scale)
const RACE_VIEW = { target: [1, -5, 0.04], dir: [0, -0.9988, 0.05], H: 0.7, minWidth: 1.05 }

const KF_DEV = [
  { sec: 0, label: 'Week 0', caption: 'Immune cells gather around vessels before anything shows.', view: VIEW, magnifier: magPlaque(0.15, 0.4), highlights: ['papillary-dermis'] },
  { sec: 1 * W, label: 'Week 1', caption: 'The earliest change: capillaries widen.', view: plaque(0.12, 0.76), magnifier: magPlaque(0.15, 0.4), highlights: ['capillary-loop'] },
  { sec: 4 * W, label: 'Week 4', caption: 'Cells are now pushed up too fast to mature.', view: plaque(0.15, 1.05), magnifier: magPlaque(0.2, 0.5), highlights: ['parakeratosis', 'dej'] },
  { sec: 8 * W, label: 'Week 8', caption: 'Regular, elongated rete ridges; capillaries reach to just below the scale.', magnifier: magPlaque(0.3, 0.8), highlights: ['parakeratosis', 'munro', 'capillary-loop'] },
  // the race view frames both tagged cells on the radial face, face-on (QC F6); the magnifier keeps the plaque one
  { sec: RACE_FROM, label: 'Race', caption: 'Same journey: 28 days in normal skin, 4 days in the plaque.', view: RACE_VIEW, magnifier: { target: 'face:-y:x=0.65:d=0.1', dir: MAG_DIR, H: 0.3 }, highlights: ['basal-cell', 'parakeratosis'] },
]
const KF_TREATED = [
  { sec: 14 * W, label: 'Week 14', caption: 'With treatment, neutrophils leave first...', view: plaque(0.15, 1.05), magnifier: magPlaque(0.3, 0.8), highlights: ['munro'] },
  { sec: 17 * W, label: 'Week 17', caption: '...then normal maturation and the granular layer return...', highlights: ['granular-cell', 'parakeratosis'] },
  { sec: 22 * W, label: 'Week 22', caption: '...then the thickening settles...', view: VIEW, magnifier: magPlaque(0.15, 0.5), highlights: ['dej'] },
  { sec: 28 * W, label: 'Week 28', caption: '...and widened capillaries normalise last.', highlights: ['capillary-loop'] },
]
// The untreated variant holds the week-8 plaque (§4.2.1); this caption ends the race caption at week 14.
const KF_UNTREATED = [{ sec: 14 * W, label: 'Week 14', caption: 'Untreated, a chronic plaque can persist for months or years.', view: VIEW, magnifier: magPlaque(0.3, 0.8), highlights: ['parakeratosis', 'munro'] }]

// Scrape on (Auspitz): while the plaque builds (weeks 4 and 8 keyframes) the keyframes explain the scrape and cut
// through the scraped disc so the thin suprapapillary plate over each loop shows in section. From the race on,
// the race and treatment captions return and the cut is lifted: the y = 0 cut would remove the radial face the
// tagged cells ride on, and the week-14 "neutrophils leave first" caption must not be hidden (§7.6 order).
const SCRAPE_KF = {
  view: { target: pointBelow(...SCRAPE.c, -0.03), dir: MAG_DIR, H: 1.5, minWidth: 1.3 },
  caption: 'Scrape the scale: pinpoint bleeds mark each capillary loop.',
  magnifier: { target: pointBelow(SCRAPE.c[0], SCRAPE.c[1], -0.03), dir: MAG_DIR, H: 0.3 },
  overrides: { microtome: { axis: 'y', pos: SCRAPE.c[1] } },
  highlights: ['capillary-loop', 'dermal-papilla'],
}
const NO_CUT = { overrides: { microtome: null } }
const withScrape = (kfs) => fillForward(kfs.map((k) => {
  if (k.sec >= 4 * W && k.sec < RACE_FROM) return { ...k, ...SCRAPE_KF }
  if (k.sec >= RACE_FROM) return { ...NO_CUT, ...k }
  return k
}))
const BASE = {
  treated: [...KF_DEV, ...KF_TREATED],
  untreated: [...KF_DEV, ...KF_UNTREATED],
}
const KEYFRAMES = {
  treated: { off: fillForward(BASE.treated), on: withScrape(BASE.treated) },
  untreated: { off: fillForward(BASE.untreated), on: withScrape(BASE.untreated) },
}

// ---------------------------------------------------------------------------------------------

let handles = null
let pins = null

export default {
  id: 'cond-psoriasis',
  mode: 'conditions',
  title: 'Plaque psoriasis',
  subtitle: 'A plaque forms, then clears with a biologic',
  priority: 'P0',
  clock: { kind: 'piecewise', label: weekLabel, segments: [
    { t0: 0, t1: 0.35, s0: 0, s1: 8 * W, map: 'lin' },
    { t0: 0.35, t1: 0.65, s0: 8 * W, s1: 14 * W, map: 'lin' },
    { t0: 0.65, t1: 1, s0: 14 * W, s1: 28 * W, map: 'lin' },
  ] },
  playSeconds: 45,
  variants: [
    { key: 'course', label: 'Course', options: [{ value: 'untreated', label: 'Untreated' }, { value: 'treated', label: 'Biologic from week 12' }], default: 'treated' },
    { key: 'scrape', label: 'Scrape the scale', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On (Auspitz sign)' }], default: 'off' },
  ],
  keyframes: (v) => (KEYFRAMES[v.course] ?? KEYFRAMES.treated)[v.scrape === 'on' ? 'on' : 'off'],
  sources: ['lowes2007', 'weinstein1965', 'weinstein1984', 'weedon', 'bolognia', 'braverman1997', 'man2023'],
  caveats: [
    'The spacing of bends in the enlarged capillaries is illustrative.',
    'Epidermal thickness, papilla height and capillary loop lumen are medium- to low-confidence morphometry.',
    '"4 days" is the transit time from basal layer to surface, not the cell-cycle time (about 37 h versus 311 h).',
    'The number and arrangement of neutrophils in each small cluster are model estimates.',
    'The same plaque looks different on darker skin: less pink, more violet or brown, with more lasting pigment change.',
  ],

  enter(ctx, variants) {
    handles = registerLabels(ctx, [
      { id: 'munro', anchor: 'brick:neutrophil', kind: 'cell' },
      { id: 'parakeratosis', anchor: 'brick:corneocyte', kind: 'cell' },
    ], this.sources)
    pins = pinTargets(ctx, this.id, this.keyframes(variants))
  },

  update(state, sec, env, variants) {
    const treated = variants.course !== 'untreated'
    const z1 = addZoneFrom(state, { id: 'Z1', label: 'Psoriatic plaque', mask: { kind: 'half', axis: 'x', sign: -1, offset: 1.0 }, feather: 0.3, profile: 'plateau' })
    const f = z1.fields
    applyTracks(f, sec, TRACKS[treated ? 'treated' : 'untreated'])
    setSc(f, f.sc.thicknessUm)
    f.surface.scaleKind = 'silvery'
    f.surface.extraElevUm = f.surface.scale * SCALE_ELEV_PER_SCALE // the scale really is SC: elevDermal stays 0 (RV-2)
    f.vessels.tortuosity = clamp((f.vessels.loopHeight - 1) / 4, 0, 1) // follows loop elongation: 1 at loopHeight 5 (week 8)
    if (treated) setPigment(f, 'hypopigment', trackValue(HYPOPIGMENT, sec))

    if (variants.scrape === 'on') {
      // Auspitz (§4.2.1): scale lifted over a 2 mm disc "at the current time". The effect scales with how far the
      // suprapapillary plate has thinned (p = 1 for the week-8 plaque, 0 for normal skin).
      const p = clamp((f.epi.viableUm - VIABLE_UM) / (150 - VIABLE_UM), 0, 1)
      const z2 = addZoneFrom(state, { id: 'Z2', label: 'Scraped (Auspitz sign)', mask: { kind: 'disc', c: SCRAPE.c, r: SCRAPE.r }, feather: 0.1, profile: 'flat' }, f)
      const g = z2.fields
      g.surface.scale = 0
      g.surface.extraElevUm = 0
      setSc(g, f.sc.thicknessUm + (SCRAPED_SC_UM - f.sc.thicknessUm) * p)
      g.surface.gloss = 0.8 * p // glossy red film
      g.vessels.auspitz = p
    }

    state.zones[0].fields.epi.transitDays = NORMAL_TRANSIT_D // the race's normal comparator (QC F23)
    const tz = f.epi.transitDays
    state.gauges.push(
      gauge('transit', 'Transit time, basal layer to surface', tz, 'days', 0, 45, { zone: 'Z1', marks: [{ v: NORMAL_TRANSIT_D, label: 'normal skin' }, { v: PLAQUE_TRANSIT_D, label: 'chronic plaque' }] }),
      gauge('epidermis', 'Epidermal thickness (living + dead layers)', f.epi.viableUm + f.sc.thicknessUm, 'um', 0, 250, { zone: 'Z1', marks: [{ v: EPIDERMIS_UM, label: 'normal skin' }] }),
    )

    for (const c of RACE_CELLS) {
      state.particles.push({
        kind: PARTICLE.TAGGED_CELL, zone: c.zone,
        region: { kind: 'box', min: [c.at[0] - RACE_HALF_BOX, c.at[1] - RACE_HALF_BOX, -0.4], max: [c.at[0] + RACE_HALF_BOX, c.at[1] + RACE_HALF_BOX, 0.5] },
        rate: 1, seed: c.seed, from: RACE_FROM, to: RACE_FROM + c.days * DAY,
      })
    }
    // race counters (QC F6): how far each tagged cell is on its journey, so the set piece is read, not only told
    if (sec >= RACE_FROM) {
      for (const c of RACE_CELLS) {
        const d = Math.min(c.days, (sec - RACE_FROM) / DAY)
        const where = c.zone === 'Z1' ? 'plaque' : 'normal skin'
        state.gauges.push(gauge(`race-${c.zone}`, `Tagged cell, ${where}: days into its ${c.days}-day trip`, d, 'days', 0, c.days, { zone: c.zone, marks: [{ v: c.days, label: 'surface' }] }))
      }
    }
    state.props = { race: { from: RACE_FROM, cells: RACE_CELLS.map((c) => ({ zone: c.zone, at: c.at, days: c.days })) }, scrape: variants.scrape === 'on' ? { ...SCRAPE } : null }
  },

  pose(ctx, state) {
    const z1 = state.zones.find((z) => z.id === 'Z1')?.fields
    if (!z1) return
    showLabels(handles, { munro: z1.epi.neutroSC > 0.5, parakeratosis: z1.sc.parakeratosis > 0.1 })
  },

  exit() {
    releaseAll(handles)
    releaseAll(pins)
    handles = null
    pins = null
  },
}
