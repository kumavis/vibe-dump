// src/core/timeline-math.js — pure keyframe and clock helpers for scenarios (SPEC §5.10 rule 7).
// No Date.now, no randomness, no state: every helper is a function of its arguments. Node-importable.

export const SEC = 1
export const MIN = 60
export const HOUR = 3600
export const DAY = 86400
export const WEEK = 7 * DAY
export const MONTH = 30.44 * DAY
export const YEAR = 365.25 * DAY

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

const EASE = {
  smooth: (t) => t * t * (3 - 2 * t),
  linear: (t) => t,
  step: () => 0,
}

function segment(sec, pairs) {
  if (sec <= pairs[0][0]) return { i: 0, t: 0, before: true }
  const n = pairs.length
  if (sec >= pairs[n - 1][0]) return { i: n - 1, t: 0, after: true }
  let i = 0
  while (i < n - 2 && sec >= pairs[i + 1][0]) i++
  const s0 = pairs[i][0]
  const s1 = pairs[i + 1][0]
  return { i, t: s1 > s0 ? (sec - s0) / (s1 - s0) : 1 }
}

/** kf(sec, [[s0, v0], [s1, v1], ...], ease = 'smooth'): value AT each keyframe time, eased between,
 * held before the first and after the last. 'step' holds the previous value until the next keyframe. */
export function kf(sec, pairs, ease = 'smooth') {
  if (!pairs.length) throw new Error('kf: empty keyframe list')
  const g = segment(sec, pairs)
  if (g.before || g.after) return pairs[g.i][1]
  const e = EASE[ease]
  if (!e) throw new Error(`kf: unknown ease '${ease}'`)
  return lerp(pairs[g.i][1], pairs[g.i + 1][1], e(g.t))
}

function lerpObj(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t)
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = {}
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in a)) o[k] = b[k]
      else if (!(k in b)) o[k] = a[k]
      else o[k] = lerpObj(a[k], b[k], t)
    }
    return o
  }
  return t < 1 ? a : b // non-numeric leaves step
}

/** kfObj(sec, [[s, obj], ...], ease): like kf for objects; numeric leaves interpolate, others step. Returns a
 * fresh object every call (safe to write into a state). */
export function kfObj(sec, pairs, ease = 'smooth') {
  if (!pairs.length) throw new Error('kfObj: empty keyframe list')
  const g = segment(sec, pairs)
  const clone = (v) => JSON.parse(JSON.stringify(v))
  if (g.before || g.after) return clone(pairs[g.i][1])
  const e = EASE[ease]
  return clone(lerpObj(pairs[g.i][1], pairs[g.i + 1][1], e(g.t)))
}

/** pulse(sec, start, rise, hold, fall): 0 -> 1 over `rise`, 1 for `hold`, 1 -> 0 over `fall` (smooth ramps). */
export function pulse(sec, start, rise, hold, fall) {
  const t = sec - start
  if (t <= 0) return 0
  if (t < rise) return smoothstep(0, rise, t)
  if (t <= rise + hold) return 1
  if (t < rise + hold + fall) return 1 - smoothstep(rise + hold, rise + hold + fall, t)
  return 0
}

/** decay(sec, t0, halfLifeSec): 1 before t0, then 0.5^((sec - t0) / halfLife). */
export function decay(sec, t0, halfLifeSec) {
  if (sec <= t0) return 1
  return Math.pow(0.5, (sec - t0) / halfLifeSec)
}

/** impulseTrain(sec, times, fn): sum over events t_i <= sec of fn(sec - t_i, i). Deterministic by construction. */
export function impulseTrain(sec, times, fn) {
  let s = 0
  for (let i = 0; i < times.length; i++) if (times[i] <= sec) s += fn(sec - times[i], i)
  return s
}

// ---------------------------------------------------------------------------------------------
// Clocks (§5.10 ClockSpec)

const two = (n) => String(n)

/** Human clock label for a time in seconds, e.g. '45 s', '12 min', '3 h 20 min', 'Day 3 · 14 h', 'Week 9 · day 2',
 * 'Month 7', 'Year 12.5'. Deterministic (pure arithmetic). */
export function formatSec(sec) {
  const s = Math.max(0, sec)
  if (s < MIN) return `${Math.round(s)} s`
  if (s < 10 * MIN) {
    const m = Math.floor(s / MIN)
    const r = Math.floor(s - m * MIN)
    return r ? `${m} min ${two(r)} s` : `${m} min`
  }
  if (s < HOUR) return `${Math.floor(s / MIN)} min`
  if (s < DAY) {
    const h = Math.floor(s / HOUR)
    const m = Math.floor((s - h * HOUR) / MIN)
    return m ? `${h} h ${m} min` : `${h} h`
  }
  if (s < 14 * DAY) {
    const d = Math.floor(s / DAY)
    const h = Math.floor((s - d * DAY) / HOUR)
    return `Day ${d} \u00b7 ${h} h`
  }
  if (s < 26 * WEEK) {
    const w = Math.floor(s / WEEK)
    const d = Math.floor((s - w * WEEK) / DAY)
    return d ? `Week ${w} \u00b7 day ${d}` : `Week ${w}`
  }
  if (s < 2 * YEAR) return `Month ${Math.floor(s / MONTH)}`
  return `Year ${(Math.floor((s / YEAR) * 10) / 10).toFixed(1)}`
}

function validateSegments(segs) {
  if (!segs.length) throw new Error('clock: piecewise needs segments')
  if (segs[0].t0 !== 0 || segs[segs.length - 1].t1 !== 1) throw new Error('clock: piecewise must span t = 0 .. 1')
  for (let i = 0; i < segs.length; i++) {
    const g = segs[i]
    if (!(g.t1 > g.t0)) throw new Error('clock: segment t1 must exceed t0')
    if (!(g.s1 >= g.s0)) throw new Error('clock: segment seconds must not decrease')
    if (i > 0 && (segs[i - 1].t1 !== g.t0 || segs[i - 1].s1 > g.s0)) throw new Error('clock: segments must be contiguous')
    if (g.map === 'log' && !(g.tauSec > 0)) throw new Error('clock: log segment needs tauSec > 0')
  }
}

const logMap = (u, s0, span, tau) => s0 + tau * (Math.pow(1 + span / tau, u) - 1)
const logInv = (sec, s0, span, tau) => (span <= 0 ? 0 : Math.log(1 + (sec - s0) / tau) / Math.log(1 + span / tau))

/** makeClock(spec) -> { spec, kind, startSec, endSec, toSec(t), toT(sec), format(sec, t), stop(sec) }. */
export function makeClock(spec) {
  const kind = spec.kind
  let toSec
  let toT
  let startSec = 0
  let endSec
  if (kind === 'linear') {
    const s0 = spec.s0Sec ?? 0
    startSec = s0
    endSec = s0 + spec.spanSec
    toSec = (t) => s0 + clamp(t, 0, 1) * spec.spanSec
    toT = (sec) => clamp((sec - s0) / spec.spanSec, 0, 1)
  } else if (kind === 'log') {
    const s0 = spec.s0Sec ?? 0
    startSec = s0
    endSec = s0 + spec.spanSec
    toSec = (t) => logMap(clamp(t, 0, 1), s0, spec.spanSec, spec.tauSec)
    toT = (sec) => clamp(logInv(clamp(sec, s0, endSec), s0, spec.spanSec, spec.tauSec), 0, 1)
  } else if (kind === 'stops') {
    endSec = spec.count
    toSec = (t) => clamp(t, 0, 1) * spec.count
    toT = (sec) => clamp(sec / spec.count, 0, 1)
  } else if (kind === 'piecewise') {
    const segs = spec.segments
    validateSegments(segs)
    startSec = segs[0].s0
    endSec = segs[segs.length - 1].s1
    toSec = (t) => {
      const tc = clamp(t, 0, 1)
      const g = segs.find((s) => tc <= s.t1) ?? segs[segs.length - 1]
      const u = (tc - g.t0) / (g.t1 - g.t0)
      return g.map === 'log' ? logMap(u, g.s0, g.s1 - g.s0, g.tauSec) : g.s0 + u * (g.s1 - g.s0)
    }
    toT = (sec) => {
      const sc = clamp(sec, startSec, endSec)
      const g = segs.find((s) => sc <= s.s1) ?? segs[segs.length - 1]
      const u = g.map === 'log' ? logInv(sc, g.s0, g.s1 - g.s0, g.tauSec) : g.s1 > g.s0 ? (sc - g.s0) / (g.s1 - g.s0) : 0
      return g.t0 + clamp(u, 0, 1) * (g.t1 - g.t0)
    }
  } else {
    throw new Error(`clock: unknown kind '${kind}'`)
  }
  const stop = (sec) => (kind === 'stops' ? Math.min(Math.floor(sec), spec.count - 1) : -1)
  const format = (sec) => {
    if (typeof spec.label === 'function') return spec.label(sec)
    if (kind === 'stops') return `Stop ${stop(sec) + 1} of ${spec.count}`
    return formatSec(sec)
  }
  return Object.freeze({ spec, kind, startSec, endSec, toSec, toT, format, stop })
}
