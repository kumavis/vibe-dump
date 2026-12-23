// src/scenarios/care-shared.js — WP6. Helpers shared by the six skin-care scenarios (SPEC §4.1, §5.10).
// Pure and Node-importable (§5.1): no window/document/WebGL at module level, no Math.random / Date.now. The only
// three.js use is inside enter()/pose() code paths of the scenario modules, never here.

import { kf, clamp, MIN, HOUR, DAY } from '../core/timeline-math.js'
import { addZone, setPath } from '../core/state.js'
import { val, DERIVED } from '../data/anatomy.js'
import { SCENARIO_LABELS } from '../data/labels.js'

export { MIN, HOUR, DAY }

// ---------------------------------------------------------------------------------------------
// Tracks and kernels

/** Smoothstep keyframe track (§4: "between keyframes interpolate with kf() smoothstep"). */
export const trk = (sec, pairs) => kf(sec, pairs)

/**
 * Response kernel over a time since an event, through the given [[dt, v], ...] nodes. Interpolation is linear in
 * s = ln(1 + dt / 60 s), which suits responses spanning minutes to days (fast early change, slow tails); node
 * values are hit exactly. Before the first node -> first value; after the last node -> last value.
 */
export function logKernel(pairs) {
  const s = pairs.map(([t]) => Math.log1p(t / 60))
  const v = pairs.map(([, y]) => y)
  return (dt) => {
    if (!(dt > pairs[0][0])) return v[0]
    const x = Math.log1p(dt / 60)
    for (let i = 1; i < s.length; i++) {
      if (x <= s[i]) return v[i - 1] + ((v[i] - v[i - 1]) * (x - s[i - 1])) / (s[i] - s[i - 1])
    }
    return v[v.length - 1]
  }
}

/** Sum of kernel(sec - t_i) over events t_i <= sec (the §4.1.1 impulse train, written allocation-free). */
export function sumKernel(sec, times, kernel) {
  let s = 0
  for (let i = 0; i < times.length; i++) if (times[i] <= sec) s += kernel(sec - times[i])
  return s
}

/** Bisection on a monotone scalar function: x in [lo, hi] with f(x) = target (deterministic, 60 steps). */
export function solveMonotone(f, target, lo, hi) {
  const up = f(hi) > f(lo)
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if ((f(mid) < target) === up) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

// ---------------------------------------------------------------------------------------------
// Fields, zones

/** Write a { 'sc.pH': 5, ... } map of dotted paths into a TissueFields object. */
export function setFields(fields, map) {
  for (const k of Object.keys(map)) setPath(fields, k, map[k])
  return fields
}

/** Corneocyte layer count for an SC thickness at the constant in-vivo pitch (§2.9 corneocytePitchUm, §5.4:
 * scenarios set `thicknessUm` and `layers` consistently). */
export const scLayersFor = (thicknessUm) => Math.max(4, Math.round(thicknessUm / DERIVED.corneocytePitchUm))

/** Split-block comparison: Z1 = x < 0, Z2 = x > 0 (§4.1.1, §4.1.4, §4.1.6). Returns [Z1, Z2]. */
export function addHalfZones(state, z1Label, z2Label, feather = 0.15) {
  const z1 = addZone(state, { id: 'Z1', label: z1Label, mask: { kind: 'half', axis: 'x', sign: -1, offset: 0 }, feather })
  const z2 = addZone(state, { id: 'Z2', label: z2Label, mask: { kind: 'half', axis: 'x', sign: 1, offset: 0 }, feather })
  return [z1, z2]
}

// ---------------------------------------------------------------------------------------------
// State helpers (gauges, particles, views)

const r4 = (v) => Math.round(v * 1e4) / 1e4

/** §5.4 gauge { id, label, value, unit, zone?, min, max, marks? }; value rounded to 1e-4 for a stable hash. */
export function gauge(id, label, value, unit, min, max, extra = {}) {
  const g = { id, label, value: r4(clamp(value, min, max)), unit, min, max }
  if (extra.zone) g.zone = extra.zone
  if (extra.marks) g.marks = extra.marks
  return g
}

/** §5.8 emitter descriptor. Rates are visual; ratios between emitters are the physical ratios. */
export function emitter(kind, { zone, region, rate = 1, seed = 1, from = 0, to = 1e12 }) {
  const e = { kind, region, rate: r4(rate), seed, from, to }
  if (zone) e.zone = zone
  return e
}
export const surfaceRegion = (zone) => ({ kind: 'surface', zone })

/** Unit direction (target -> camera), rounded so views hash stably. */
export function dir(x, y, z) {
  const l = Math.hypot(x, y, z)
  return [r4(x / l), r4(y / l), r4(z / l)]
}
export const view = (target, d, H) => ({ target, dir: d, H })

/** Standard directions. COMPARE looks at the radial (-y) face frontally, so Z1 (x < 0) is on the left. */
export const DIRS = Object.freeze({
  DEFAULT: dir(-0.62, -0.55, 0.56), // §1.5 default view
  COMPARE: dir(0, -0.9, 0.44),
  FACE_ON: dir(0, -0.995, 0.1), // face-on to the -y face, a little elevation keeps the camera up vector stable
  SURF_OBLIQUE: dir(-0.3, -0.5, 0.8), // §4.0 stop 2 surface direction
})

/** The compare view used by the split-block scenarios (radial face frontal, both halves in frame). */
export const COMPARE_VIEW = { ...view('face:-y:x=0:d=1.5', DIRS.COMPARE, 9), minWidth: 9 }

/** Magnifier on the epidermis of the radial face (§4.1.3 `face:-y:x=0.5:d=0.05`, H 0.16). */
export const EPIDERMIS_MAG = (x = 0.5, d = 0.05, H = 0.16) => view(`face:-y:x=${x}:d=${d}`, DIRS.FACE_ON, H)

/** Magnifier on the stratum corneum from above (the "SC zoom", ~50 um field; skincare §10). Seen from above the SC is
 * a plane: rivets, lamellar bodies and the mortar lie inside it, so the scenarios use SC_FACE_MAG and keep this
 * only as an optional toggle (QC SC-09). */
export const SC_MAG = (x, y, H = 0.06) => view(`surf:${x},${y}`, DIRS.SURF_OBLIQUE, H)

/** Face-on SC magnifier on the radial face: the 18 um stack of corneocytes with their mortar, SG1 below, edge curl
 * and flakes in profile (QC SC-09). */
export const SC_FACE_MAG = (x, H = 0.06) => view(`face:-y:x=${x}:d=0.012`, DIRS.FACE_ON, H)

/** Close section on the radial face. Depth follows the local relief and
 * changing layer thickness, independently of the optional inset. */
export const CARE_SECTION = (x, d, H, minWidth = 0.82 * H) => ({
  ...view(`face:-y:x=${x}:d=${d}`, DIRS.FACE_ON, H),
  minWidth,
})

/** Keep fully treated tissue visible beyond both edges of the 0.15 mm
 * transition between halves, including on narrow portrait screens. */
export const SPLIT_VIEW = (d = 0.05, H = 0.45) => CARE_SECTION(0, d, H, Math.max(0.34, H))

/** Free-form prop the UI may offer as a magnifier toggle (SPEC-ERRATA WP6-1): JSON only. */
export const magnifierToggle = (options) => ({ options })

// ---------------------------------------------------------------------------------------------
// UV dose, photoproducts, erythema (§2.8). Shared by care-sun-unprotected and care-sunscreen.

/** UV ray colours (FF-2; design, not tissue colours): UVB a magenta-violet, UVA a sky blue, so the two bands differ
 * in HUE, not only in lightness. One source for the photon renderer (micro/particles.js) and the info-card key. */
export const UV_COLOURS = Object.freeze({ uvb: '#B42AD8', uva: '#2B9FEF' })
/** Info-card key rows for the UV rays (state.props.legend, rendered by ui/infocard.js). */
export const UV_LEGEND = Object.freeze([
  Object.freeze({ id: 'uv-b', colour: UV_COLOURS.uvb, text: 'UVB ray: most stop in the epidermis' }),
  Object.freeze({ id: 'uv-a', colour: UV_COLOURS.uva, text: 'UVA ray: half reach the dermis' }),
])

/** UV index of the midday sun in §4.1.3/§4.1.4 (scenario constant; src who2002). */
export const UVI = 7
/** Exposure of the unprotected scenario (§4.1.3; src fitzpatrick9 for the dose maths). */
export const SUN_EXPOSURE_SEC = 60 * MIN

/** Erythemally weighted dose rate at a UV index, in SED per second: UVI x 25 mW/m^2 = W/m^2, / 100 J/m^2 per SED. */
export const sedPerSec = (uvi = UVI) => (uvi * val('uviUnitMwPerM2')) / 1000 / val('sedJPerM2')
export const medOf = (sed) => sed / val('medSed')

/** CPD load of the full unprotected exposure (6.3 SED = 2.1 MED) is the CPD unit 1.0 (§4.1.3 "cpd 1.0"). */
export const CPD_UNIT_SED = sedPerSec() * SUN_EXPOSURE_SEC

const H_ = HOUR
/**
 * Fraction of CPDs left dt seconds after they formed: biphasic. Most repair with cpdHalfLifeH (30 h, bykov1999);
 * "some remain days" (skincare §3b), so a small slow fraction repairs with a 10-day half-life (design). The slow
 * fraction is solved so that the §4.1.3 "+8 d" value (cpd 0.02, a 2.1-MED dose formed by 60 min) is met.
 */
const CPD_SLOW_HALF_LIFE_SEC = 10 * DAY
const fastCpd = (dt) => Math.pow(0.5, dt / (val('cpdHalfLifeH') * H_))
const slowCpd = (dt) => Math.pow(0.5, dt / CPD_SLOW_HALF_LIFE_SEC)
export const CPD_SLOW_FRACTION = (() => {
  const dt = 8 * DAY - SUN_EXPOSURE_SEC
  return (0.02 - fastCpd(dt)) / (slowCpd(dt) - fastCpd(dt))
})()
export const cpdRemaining = (dt) => (dt <= 0 ? 1 : (1 - CPD_SLOW_FRACTION) * fastCpd(dt) + CPD_SLOW_FRACTION * slowCpd(dt))
/** 6-4 photoproducts left dt seconds after they formed (pp64HalfLifeH 3 h, bykov1999). */
export const pp64Remaining = (dt) => (dt <= 0 ? 1 : Math.pow(0.5, dt / (val('pp64HalfLifeH') * H_)))

/** Unprotected erythema after the 2.1-MED dose (§4.1.3), absolute scenario seconds. Onset/peak/fade times are
 * erythemaTimesH = [4, 18, 72] h after the exposure (fitzpatrick9); "+X d" rows are days from the start. */
export function sunErythemaAt(sec) {
  const [on, peak] = val('erythemaTimesH')
  const E = SUN_EXPOSURE_SEC
  return kf(sec, [[E + (on - 2) * H_, 0], [E + on * H_, 0.15], [E + peak * H_, 0.7], [3 * DAY, 0.2], [8 * DAY, 0]])
}
/** Sunburn cells per mm of section after the 2.1-MED dose (§4.1.3; peak sunburnCellsPeakH 24 h after). */
export function sunSunburnAt(sec) {
  const E = SUN_EXPOSURE_SEC
  // first sunburn cells at ~8 h, peak 24 h (skincare §3b): the ramp starts at +6 h, value 0 (QC SC-19; it rose from +1 h)
  return kf(sec, [[E + 6 * H_, 0], [E + val('sunburnCellsPeakH') * H_, val('sunburnCellsPerMm')], [3 * DAY, 2], [8 * DAY, 0]])
}
/** The same time courses as unit shapes of the time since a (smaller) exposure ended, = 1 at +24 h. Used to scale
 * the sub-burn responses of §4.1.4 to the values the table gives at +24 h. */
export const erythemaShape = (dtAfterEnd) => sunErythemaAt(SUN_EXPOSURE_SEC + dtAfterEnd) / sunErythemaAt(SUN_EXPOSURE_SEC + 24 * H_)
export const sunburnShape = (dtAfterEnd) => sunSunburnAt(SUN_EXPOSURE_SEC + dtAfterEnd) / sunSunburnAt(SUN_EXPOSURE_SEC + 24 * H_)

// ---------------------------------------------------------------------------------------------
// Labels (§3.4), brick pins and their release (§5.10 rule 5)

/** §3.4 rows used by WP6 (name, description, band). WP5's `SCENARIO_LABELS[id]` (data/labels.js) wins where present;
 * these keep registration working while that table is being written. */
const LABEL_ROWS = {
  'sunburn-cell': { text: 'Sunburn cell', description: 'A keratinocyte that killed itself after UV damaged its DNA.', band: 'cell', kind: 'cell' },
  cpd: { text: 'DNA damage marker', description: 'Yellow kinks mark UV-fused DNA bases inside nuclei. Marker size is symbolic, not physical.', band: 'cell', kind: 'cell' },
  'sunscreen-film': { text: 'Sunscreen film', description: 'A film of UV filters: about as thick as the stratum corneum when wet at the label dose, thinner once dry; pools in furrows.', band: 'cell', kind: 'surface' },
  micelle: { text: 'Surfactant micelle', description: 'Detergent clusters that lift oil and barrier lipids.', band: 'cell', kind: 'surface' },
  'solar-elastosis': { text: 'Solar elastosis', description: 'Tangled, degraded elastic material left by years of UV.', band: 'meso', kind: 'face' },
  'grenz-zone': { text: 'Grenz zone', description: 'A thin band of normal collagen spared above the sun damage.', band: 'meso', kind: 'face' },
}

/** Register §3.4 labels: list of { id, anchor }. Returns the handles (release with releaseAll). */
export function registerLabels(ctx, list, sources = []) {
  const out = []
  if (!ctx?.labels?.register) return out
  for (const { id, anchor, def } of list) {
    const row = SCENARIO_LABELS?.[id] ?? {}
    // def: a scenario-only label (text, description, band, kind) that no §3.4 row covers
    out.push(ctx.labels.register({ id, ...LABEL_ROWS[id], ...row, ...(def ?? {}), anchor, sources: row.sources ?? sources }))
  }
  return out
}

/** Approximate world point of an anchor ref without a live resolver (pins only need a centre within ~0.05 mm). */
function approxPoint(ref) {
  let m = /^face:-y:x=(-?[\d.]+):d=([\d.]+)$/.exec(ref)
  if (m) return [Number(m[1]), -5, -Number(m[2])]
  m = /^surf:(-?[\d.]+),(-?[\d.]+)$/.exec(ref)
  if (m) return [Number(m[1]), Number(m[2]), 0]
  return null
}

/** Pin the bricks around anchor refs so the magnifier always has live cells (WP4 `pinRegion`). */
export function pinRefs(ctx, refs, radius = 0.08, id = 'wp6') {
  const out = []
  if (!ctx?.micro?.pinRegion) return out
  for (const ref of refs) {
    let c = null
    try {
      c = ctx.anchors?.get?.(ref) ?? null
    } catch {
      c = null
    }
    c = c ?? approxPoint(ref)
    if (c) out.push(ctx.micro.pinRegion({ center: c, radius, id: `${id}:${ref}` }))
  }
  return out
}

/** Release label handles ({ remove }) and unpin/remove functions, emptying the array. */
export function releaseAll(handles) {
  for (const h of handles.splice(0)) {
    if (typeof h === 'function') h()
    else h?.remove?.()
  }
}
