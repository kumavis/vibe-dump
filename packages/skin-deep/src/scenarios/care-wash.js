// src/scenarios/care-wash.js — WP6. Soap vs gentle cleanser (SPEC §4.1.1, skincare §1, §9.1).
// Z1 (x < 0): alkaline bar soap in hot water; Z2 (x > 0): pH 5.5 syndet, lukewarm. One wash at 0 s is followed in
// detail; then (fast-forward) 4 washes a day on days 1-5, then nothing until day 12. pH, waterOuter and tewl are
// impulse trains over the wash events (§4.1.1); the slower structural changes are smoothstep tracks through the
// table values. update() is pure (§5.10 rule 1); props (two pH indicator chips) live only in enter/pose/exit.

import { BoxGeometry, Mesh, MeshBasicMaterial, Color } from 'three'
import { MIN, HOUR, DAY } from '../core/timeline-math.js'
import { LOD, PARTICLE } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import {
  trk, logKernel, sumKernel, solveMonotone, setFields, addHalfZones, gauge, emitter, surfaceRegion,
  COMPARE_VIEW, SC_FACE_MAG, SPLIT_VIEW, EPIDERMIS_MAG, CARE_SECTION, magnifierToggle, registerLabels, pinRefs, releaseAll,
} from './care-shared.js'

// ---------------------------------------------------------------------------------------------
// Wash schedule (§4.1.1): one wash at 0 s, then 4/day on clock days 1-5 (clock 0 = 08:00; washes at 08, 12, 16,
// 20 h), stop. "Day 5 (after 4 washes/day)" is evaluated 1 h after the last wash; "day 12" is 6.5 d after it.
export const WASH_TIMES = Object.freeze([0, ...[1, 2, 3, 4, 5].flatMap((d) => [0, 4, 8, 12].map((h) => d * DAY + h * HOUR))])
export const T_DAY5 = 5 * DAY + 13 * HOUR
export const T_DAY12 = 12 * DAY
const T_WASH_END = 2 * MIN // lather on 0-2 min, rinsed by 2 min

const PH0 = val('surfacePh') // 4.9 (lambers2006)
const TEWL0 = val('tewlGPerM2H') // 6 g/m^2/h (pinnagoda1990)
const WATER0 = val('scWaterOuter') // 0.20 (caspers2001)

// Single-wash responses (added to the baseline per wash event). Values at 10 min / 30 min / 3 h are the §4.1.1 table;
// pH recovery 1-6 h (korting1987, unverified magnitude); waterOuter: soaked while lathered, over-dried after.
const PH_K = {
  Z1: logKernel([[0, 0], [2 * MIN, 1.8], [10 * MIN, 1.6], [30 * MIN, 1.1], [3 * HOUR, 0.1], [6 * HOUR, 0]]),
  Z2: logKernel([[0, 0], [2 * MIN, 0.4], [10 * MIN, 0.3], [3 * HOUR, 0], [6 * HOUR, 0]]),
}
const WATER_K = {
  Z1: logKernel([[0, 0], [MIN, 0.45], [2 * MIN, 0.45], [10 * MIN, -0.06], [3 * HOUR, -0.03], [DAY, 0]]),
  Z2: logKernel([[0, 0], [MIN, 0.35], [2 * MIN, 0.35], [10 * MIN, -0.02], [3 * HOUR, 0], [DAY, 0]]),
}

// TEWL = baseline + acute (per wash, gone within a day) + chronic residual barrier deficit (per wash).
// Acute: Z1 +4 at 10 min, +2 at 3 h; Z2 +0.6 at 10 min, 0 at 3 h (§4.1.1 table).
const ACUTE = {
  Z1: { amp: 4, k: logKernel([[0, 0], [10 * MIN, 1], [3 * HOUR, 0.5], [DAY, 0]]) },
  Z2: { amp: 0.6, k: logKernel([[0, 0], [10 * MIN, 1], [3 * HOUR, 0], [DAY, 0]]) },
}
// Chronic: the deficit a wash leaves once the acute phase is over (0 before 3 h, 1 at 24 h), repaired on the §2.8
// barrier-recovery course (55 % at 24 h, 90 % at 6 d, ghadially1995 -> 0.1 / 0.45 left at 6 d relative to 24 h),
// then an exponential tail whose time constant is solved so that day 12 reads the table's 6.5 g/m^2/h.
const R6 = (1 - val('barrierRecovery6d')) / (1 - val('barrierRecovery24h'))
const CHRONIC_HEAD = logKernel([[0, 0], [3 * HOUR, 0], [DAY, 1], [6 * DAY, R6]])
const chronicK = (tau) => (dt) => (dt <= 6 * DAY ? CHRONIC_HEAD(dt) : R6 * Math.exp(-(dt - 6 * DAY) / tau))

const TEWL_DAY5 = { Z1: 18, Z2: 7 } // §4.1.1 day 5 (after 4 washes/day)
const acuteAt = (z, sec) => ACUTE[z].amp * sumKernel(sec, WASH_TIMES, ACUTE[z].k)
// Every wash is < 6 d old at T_DAY5, so the per-wash amplitude does not depend on the tail constant.
const C5 = sumKernel(T_DAY5, WASH_TIMES, CHRONIC_HEAD)
const DELTA = { Z1: (TEWL_DAY5.Z1 - TEWL0 - acuteAt('Z1', T_DAY5)) / C5, Z2: (TEWL_DAY5.Z2 - TEWL0 - acuteAt('Z2', T_DAY5)) / C5 }
export const CHRONIC_TAU = solveMonotone((tau) => TEWL0 + DELTA.Z1 * sumKernel(T_DAY12, WASH_TIMES, chronicK(tau)), 6.5, 0.05 * DAY, 30 * DAY)
const CHRONIC_K = chronicK(CHRONIC_TAU)

export const tewlAt = (z, sec) => TEWL0 + acuteAt(z, sec) + DELTA[z] * sumKernel(sec, WASH_TIMES, CHRONIC_K)
export const phAt = (z, sec) => PH0 + sumKernel(sec, WASH_TIMES, PH_K[z])
export const waterOuterAt = (z, sec) => Math.min(0.95, Math.max(0.02, WATER0 + sumKernel(sec, WASH_TIMES, WATER_K[z])))

// ---------------------------------------------------------------------------------------------

const SC_LAYERS = val('scLayers') // 16
const SC_GAP_UM = val('scThicknessUm') / SC_LAYERS - val('corneocyteThicknessUm') // 1.125 - 1.05 = 0.075 um of lipid per layer
/** SC thickness (um) when every corneocyte is `swelling` x its in-vivo thickness (FF-4); 18 um at swelling 1. */
export const scSwollenUm = (swelling) => Math.round(SC_LAYERS * (val('corneocyteThicknessUm') * swelling + SC_GAP_UM) * 1e4) / 1e4

const lather = (sec) => sec > 0 && sec < T_WASH_END
const LATHER_UM = [[0, 0], [20, 30], [90, 30], [T_WASH_END, 0]] // wetUm 30 (§4.1.1), lathered up over 20 s, rinsed 1.5-2 min

function update(state, sec) {
  const [z1, z2] = addHalfZones(state, 'Alkaline bar soap, hot water (40 °C)', 'Syndet cleanser pH 5.5, lukewarm', 0.15)
  const on = lather(sec)
  const wetUm = trk(sec, LATHER_UM)

  setFields(z1.fields, {
    'surface.film.kind': on ? 'soap-lather' : 'none',
    'surface.film.wetUm': on ? wetUm : 0,
    'surface.film.wet': on ? 1 : 0,
    'sc.swelling': trk(sec, [[0, 1], [30, 1.8], [90, 1.8], [10 * MIN, 0.9], [3 * HOUR, 1]]),
    'sc.edgeCurl': trk(sec, [[T_WASH_END, 0], [10 * MIN, 0.4], [30 * MIN, 0.4], [3 * HOUR, 0]]),
    'sc.lipidIntegrity': trk(sec, [[0, 1], [T_WASH_END, 0.75], [10 * MIN, 0.75], [3 * HOUR, 0.8], [DAY, 0.85], [T_DAY5, 0.5], [T_DAY12, 0.95]]),
    'sc.nmf': trk(sec, [[T_WASH_END, 1], [10 * MIN, 0.7], [T_DAY12, 1]]),
    'sc.desmoRetention': trk(sec, [[10 * MIN, 0], [30 * MIN, -0.3], [T_DAY5, -0.3], [T_DAY12, 0]]),
    'sc.pH': phAt('Z1', sec),
    'sc.tewl': tewlAt('Z1', sec),
    'sc.waterOuter': waterOuterAt('Z1', sec),
    // chronic irritant dermatitis builds while washing resumes (day 1) and resolves after stopping
    'surface.erythema': trk(sec, [[DAY, 0], [T_DAY5, 0.25], [T_DAY12, 0]]),
    'surface.scale': trk(sec, [[DAY, 0], [T_DAY5, 0.3], [T_DAY12, 0.05]]),
    'epi.spongiosis': trk(sec, [[DAY, 0], [T_DAY5, 0.15], [T_DAY12, 0]]),
    'epi.lymphoExo': trk(sec, [[DAY, 0], [T_DAY5, 100], [T_DAY12, 0]]),
  })
  setFields(z2.fields, {
    'surface.film.kind': on ? 'syndet-lather' : 'none',
    'surface.film.wetUm': on ? wetUm : 0,
    'surface.film.wet': on ? 1 : 0,
    'sc.swelling': trk(sec, [[0, 1], [30, 1.2], [90, 1.2], [10 * MIN, 1]]),
    'sc.lipidIntegrity': trk(sec, [[0, 1], [T_WASH_END, 0.95], [10 * MIN, 0.95], [3 * HOUR, 1], [DAY, 1], [T_DAY5, 0.95], [T_DAY12, 1]]),
    'sc.pH': phAt('Z2', sec),
    'sc.tewl': tewlAt('Z2', sec),
    'sc.waterOuter': waterOuterAt('Z2', sec),
  })

  // FF-4: the swelling is a real thickness change of the section. sc.swelling scales each corneocyte's thickness
  // (corneocyteThicknessUm 1.05 um; the ~0.075 um lipid gap of the 1.125 um pitch does not swell), so the stratum
  // corneum is layers x (1.05 x swelling + 0.075) um: soap 1.8 -> ~31 um, syndet 1.2 -> ~21 um, over-dried 0.9 ->
  // ~16 um, baseline 18 um. The corneocyte count stays 16 (sc.layers); WP4 does not swell the plates twice.
  for (const z of [z1, z2]) {
    z.fields.sc.thicknessUm = scSwollenUm(z.fields.sc.swelling)
    z.fields.sc.layers = SC_LAYERS
  }

  const t1 = z1.fields.sc.tewl
  const t2 = z2.fields.sc.tewl
  state.particles.push(
    // micelles: soap binds and extracts far more (Z1 rate 2x Z2, §4.1.1); 0.005 mm spheres, symbolic size
    // from 1 s: nothing lathers or steams before the wash starts (QC SC-20; the lather film itself starts at sec > 0)
    emitter(PARTICLE.MICELLE, { zone: 'Z1', region: surfaceRegion('Z1'), rate: 2, seed: 11, from: 1, to: T_WASH_END }),
    emitter(PARTICLE.MICELLE, { zone: 'Z2', region: surfaceRegion('Z2'), rate: 1, seed: 12, from: 1, to: T_WASH_END }),
    emitter(PARTICLE.STEAM, { zone: 'Z1', region: surfaceRegion('Z1'), rate: 1, seed: 13, from: 1, to: T_WASH_END }),
    // water vapour: rate proportional to TEWL (the physical ratio between the halves)
    emitter(PARTICLE.WATER_VAPOUR, { zone: 'Z1', region: surfaceRegion('Z1'), rate: t1 / TEWL0, seed: 14, from: 0, to: T_DAY12 }),
    emitter(PARTICLE.WATER_VAPOUR, { zone: 'Z2', region: surfaceRegion('Z2'), rate: t2 / TEWL0, seed: 15, from: 0, to: T_DAY12 }),
    // lamellar-body release starts within ~15 min of the insult (menon1992); more on the soap side
    emitter(PARTICLE.LAMELLAR_RELEASE, { zone: 'Z1', region: surfaceRegion('Z1'), rate: 2, seed: 16, from: 15 * MIN, to: T_DAY12 }),
    emitter(PARTICLE.LAMELLAR_RELEASE, { zone: 'Z2', region: surfaceRegion('Z2'), rate: 1, seed: 17, from: 15 * MIN, to: T_DAY12 }),
  )

  const phMarks = [{ v: PH0, label: 'normal' }]
  const tewlMarks = [{ v: TEWL0, label: 'baseline' }]
  state.gauges.push(
    gauge('ph-Z1', 'Surface pH, soap side', z1.fields.sc.pH, 'pH', 3, 8, { zone: 'Z1', marks: phMarks }),
    gauge('ph-Z2', 'Surface pH, syndet side', z2.fields.sc.pH, 'pH', 3, 8, { zone: 'Z2', marks: phMarks }),
    gauge('tewl-Z1', 'Water loss (TEWL), soap side', t1, 'g/m²/h', 0, 25, { zone: 'Z1', marks: tewlMarks }),
    gauge('tewl-Z2', 'Water loss (TEWL), syndet side', t2, 'g/m²/h', 0, 25, { zone: 'Z2', marks: tewlMarks }),
  )

  // the magnifier side toggle (SPEC-ERRATA WP6-1); same zoom kind as the active keyframe's magnifier. The SC is seen
  // face-on in section (rivets, lamellar bodies, mortar are inside it, QC SC-09); a third 'from above' button crowded
  // the 300 px inset, so the top-down SC view is offered as a toggle in care-winter-moisturize only
  const epi = sec >= T_DAY5 && sec < T_DAY12
  state.props.magnifierToggle = magnifierToggle([
    { label: 'Soap side', zone: 'Z1', view: epi ? EPIDERMIS_MAG(-0.6) : SC_FACE_MAG(-0.6) },
    { label: 'Syndet side', zone: 'Z2', view: epi ? EPIDERMIS_MAG(0.6) : SC_FACE_MAG(0.6) },
  ])
}

// ---------------------------------------------------------------------------------------------
// Props: two pH indicator chips (1.2 x 0.8 x 0.05 mm, true size) lying on the skin near the radial edge, coloured
// by each half's surface pH, each labelled "pH strip: <value>" (FF-5). Materials are shared for the session (never disposed) so re-entering the scenario
// never compiles a new program; geometries are per enter.

const CHIP = { w: 1.2, h: 0.8, t: 0.05, y: -4.2, x: 2.5 }
// universal-indicator colours (design, not tissue colours): pH 3 .. 8
const PH_COLOURS = ['#D9452B', '#E8662E', '#F2A93B', '#D9D04A', '#7FB955', '#3F9B8F'].map((h) => new Color(h))
let MATERIALS = null
function propMaterials() {
  if (!MATERIALS) MATERIALS = [new MeshBasicMaterial({ color: 0xffffff }), new MeshBasicMaterial({ color: 0xffffff })]
  return MATERIALS
}
function phColour(pH, out) {
  const u = Math.min(PH_COLOURS.length - 1, Math.max(0, pH - 3))
  const i = Math.min(PH_COLOURS.length - 2, Math.floor(u))
  return out.copy(PH_COLOURS[i]).lerp(PH_COLOURS[i + 1], u - i)
}

const SOURCES = ['ananthapadmanabhan2004', 'hachem2003', 'ghadially1995', 'menon1992', 'tupker1997', 'lambers2006', 'korting1987']

let live = null // { chips: Mesh[], geometry, handles: [] } while entered (browser or headless)

export default {
  id: 'care-wash',
  mode: 'care',
  title: 'Soap vs gentle cleanser',
  subtitle: 'Alkaline bar soap and hot water vs a pH 5.5 syndet',
  priority: 'P0',
  clock: { kind: 'piecewise', segments: [
    { t0: 0, t1: 0.3, s0: 0, s1: 30 * MIN, map: 'lin' },
    { t0: 0.3, t1: 0.55, s0: 30 * MIN, s1: 12 * HOUR, map: 'log', tauSec: 10 * MIN },
    { t0: 0.55, t1: 1, s0: 12 * HOUR, s1: 12 * DAY, map: 'log', tauSec: DAY },
  ] },
  playSeconds: 45,
  variants: [],
  keyframes: [
    // Only 0.23 s of playback separates Start and Wash. Hold the same section
    // for the swelling, then pull back to include the pH strips at Dry.
    { sec: 0, label: 'Start', caption: 'Two halves of the same forearm, about to be washed.', highlights: ['stratum-corneum'], view: SPLIT_VIEW(0.035, 0.26) },
    { sec: 30, label: 'Wash', caption: 'Detergent micelles lift oil and barrier lipid; soap swells the dead cells far more.', view: SPLIT_VIEW(0.035, 0.26), highlights: ['micelle', 'corneocyte'] },
    { sec: 10 * MIN, label: 'Dry', caption: 'Soap left the surface alkaline (pH 6.5) and lets water escape faster.', view: COMPARE_VIEW, highlights: ['lipid-lamellae'] },
    { sec: 30 * MIN, label: '30 min', caption: 'An alkaline surface switches on enzymes that loosen cells too early.', view: CARE_SECTION(-0.6, 0.012, 0.052), highlights: ['corneodesmosome'] },
    { sec: 3 * HOUR, label: '3 h', caption: 'Repair: granular cells release lipid packets to rebuild the mortar.', view: SPLIT_VIEW(0.04, 0.22), highlights: ['lamellar-body', 'granular-cell'], magnifier: SC_FACE_MAG(-0.6, 0.08) },
    { sec: 2 * DAY, label: 'Day 2', caption: 'Repeated washes leave less time for the barrier on the soap side to recover.', view: CARE_SECTION(-0.6, 0.027, 0.095), highlights: ['lipid-lamellae', 'granular-cell'] },
    { sec: T_DAY5, label: 'Day 5', caption: 'Five days of hot soap: water loss tripled and early irritant dermatitis.', highlights: ['spinous-cell', 't-cell'], view: CARE_SECTION(-0.6, 0.056, 0.112), magnifier: EPIDERMIS_MAG(-0.6) },
    { sec: T_DAY12, label: 'Day 12', caption: 'A week after stopping, the barrier is about 90 % repaired.', view: SPLIT_VIEW(0.035, 0.24), highlights: ['lipid-lamellae'] },
  ].map((k) => ({ magnifier: SC_FACE_MAG(-0.6), ...k })),
  sources: SOURCES,
  caveats: [
    'Soap pH shift magnitude and recovery time are unverified for adult forearms.',
    'TEWL numbers come from exaggerated arm-wash studies on the volar forearm.',
    'Micelles are drawn as 0.005 mm spheres: symbolic size, not physical.',
  ],
  /** Optional warm-up hook (SPEC-ERRATA WP6-2, as WP8-12): meshes carrying every prop material, so a renderer
   * warm-up can compile them at boot. The caller owns (and disposes) the returned geometry. */
  warmup() {
    const g = new BoxGeometry(CHIP.w, CHIP.h, CHIP.t)
    return propMaterials().map((m) => {
      const mesh = new Mesh(g, m)
      mesh.layers.set(LOD.PROPS)
      return mesh
    })
  },
  enter(ctx) {
    const geometry = new BoxGeometry(CHIP.w, CHIP.h, CHIP.t)
    const [m1, m2] = propMaterials()
    const chips = [new Mesh(geometry, m1), new Mesh(geometry, m2)]
    chips.forEach((c, i) => {
      c.name = `care-wash:ph-chip-${i ? 'Z2' : 'Z1'}`
      c.layers.set(LOD.PROPS)
      c.position.set(i ? CHIP.x : -CHIP.x, CHIP.y, CHIP.t / 2)
      ctx.scenarioLayer?.add(c)
    })
    const handles = [
      ...registerLabels(ctx, [{ id: 'micelle', anchor: 'surf:-0.6,-2' }], SOURCES),
      ...pinRefs(ctx, ['face:-y:x=-0.6:d=0.012', 'face:-y:x=0.6:d=0.012', 'face:-y:x=-0.6:d=0.05', 'surf:-0.6,-2']),
      ...pinRefs(ctx, ['face:-y:x=0:d=0.05'], 0.3, 'wp6-split'), // the split main view (QC UX-9)
    ]
    live = { chips, geometry, handles, strip: [{ text: '', h: null }, { text: '', h: null }] }
  },
  update,
  pose(ctx, state) {
    if (!live) return
    const zs = [state.zones.find((z) => z.id === 'Z1'), state.zones.find((z) => z.id === 'Z2')]
    live.chips.forEach((c, i) => {
      phColour(zs[i].fields.sc.pH, c.material.color)
      const x = i ? CHIP.x : -CHIP.x
      // rest on the lather while it is there, else on the skin surface
      const st = ctx.env?.layerStack ? ctx.env.layerStack(x, CHIP.y, state) : null
      const zTop = st ? Math.max(st.zTop, st.filmTop ?? st.zTop) : 0
      c.position.set(x, CHIP.y, zTop + CHIP.t / 2)
      // FF-5: each chip carries its own chip label, "pH strip" and the pH it shows, so it reads as a deliberate test
      // strip at block zoom (not a rendering glitch); re-registered only when the shown value changes (0.1 steps)
      const pH = zs[i].fields.sc.pH
      const text = `pH strip: ${pH.toFixed(1)}`
      const sl = live.strip[i]
      if (text !== sl.text) {
        sl.h?.remove()
        const id = `ph-strip-${i ? 'Z2' : 'Z1'}`
        const chip = c
        ;[sl.h] = registerLabels(ctx, [{
          id, anchor: () => [chip.position.x, chip.position.y, chip.position.z + CHIP.t / 2], kind: 'free',
          def: {
            text, kind: 'free', band: 'macro', minH: 2, priority: 8,
            description: `Indicator strip on the ${i ? 'syndet' : 'soap'} side; its colour shows the surface pH: orange near 5, yellow near 6, green near 7.`,
          },
        }], SOURCES)
        sl.h?.highlight?.(true)
        sl.text = text
      }
    })
  },
  exit(ctx) {
    if (!live) return
    for (const c of live.chips) ctx.scenarioLayer?.remove(c)
    for (const st of live.strip) st.h?.remove()
    live.geometry.dispose()
    releaseAll(live.handles)
    live = null
  },
}
