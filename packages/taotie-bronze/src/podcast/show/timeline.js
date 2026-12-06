// Deterministic time utilities for the show: easing, seeded noise, keyframe
// interpolation and time references. Nothing here keeps state between calls —
// every value is a pure function of (t, data, seed).

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const lerp = (a, b, k) => a + (b - a) * k
export const smooth = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}

export const EASE = {
  linear: (x) => x,
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) ** 3,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  smooth,
  back: (x) => {
    const c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
  },
  elastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  bounce: (x) => {
    const n = 7.5625, d = 2.75
    if (x < 1 / d) return n * x * x
    if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
    if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
    return n * (x -= 2.625 / d) * x + 0.984375
  },
  step: (x) => (x < 1 ? 0 : 1),
}
export const ease = (name, x) => (EASE[name] || EASE.inOut)(clamp(x))

// ------------------------------------------------------------------ noise
export function hash(n) {
  // integer → [0,1)
  let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
export const hash2 = (a, b) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663))
export function strSeed(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}

/** 1D value noise, smooth, in [-1, 1]. */
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i
  const a = hash2(i, seed) * 2 - 1, b = hash2(i + 1, seed) * 2 - 1
  return lerp(a, b, f * f * (3 - 2 * f))
}
/** fractal 1D noise in about [-1, 1] */
export function fbm1(x, seed = 0, oct = 3) {
  let s = 0, a = 0.5, n = 0
  for (let o = 0; o < oct; o++) {
    s += a * noise1(x, seed + o * 101)
    n += a
    x *= 2.03
    a *= 0.5
  }
  return s / n
}

// ---------------------------------------------------------- envelopes
/** 0→1→0 over u in [0,1] with given attack/release fractions. */
export function envAR(u, a = 0.2, r = 0.3) {
  if (u <= 0 || u >= 1) return 0
  if (u < a) return smooth(u / a)
  if (u > 1 - r) return smooth((1 - u) / r)
  return 1
}
export const bell = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2)
/** damped oscillation after a kick at u=0, frequency f cycles over [0,1] */
export const ring = (u, f = 2, damp = 4) => (u <= 0 || u >= 1 ? 0 : Math.sin(u * f * 2 * Math.PI) * Math.exp(-damp * u))

// --------------------------------------------------------- keyframes
/**
 * Sample a sorted keyframe list [{ t, ...values }] at time t. `get(k)` extracts
 * the value of a key; each key k>0 may carry `dur` (blend time, default 0 =
 * cut) and `ease`. Returns { a, b, k } where the value = mix(a, b, k).
 */
export function sampleKeys(keys, t) {
  if (!keys.length) return null
  let i = -1
  for (let j = 0; j < keys.length; j++) if (keys[j].t <= t) i = j
  if (i < 0) return { a: keys[0], b: keys[0], k: 0, i: 0 }
  const cur = keys[i]
  const prev = keys[i - 1]
  const dur = cur.dur ?? 0
  if (!prev || dur <= 0) return { a: cur, b: cur, k: 1, i }
  const k = ease(cur.ease || 'inOut', (t - cur.t) / dur)
  return { a: prev, b: cur, k, i }
}

// ------------------------------------------------------ time references
/**
 * A time in direction.json may be: a number (seconds); "L3", "L3@0.5",
 * "L3@end", "L3@0.5+0.2" / "L3@end-0.3" (line index, fraction through it,
 * offset s); or { line, at, offset }. `lines` are voice.json lines.
 */
export function resolveTime(ref, lines) {
  if (ref == null) return null
  if (typeof ref === 'number') return ref
  if (typeof ref === 'string') {
    const m = /^L(\d+)(?:@(end|start|[\d.]+))?([+-][\d.]+)?$/.exec(ref.trim())
    if (!m) {
      const n = Number(ref)
      if (Number.isFinite(n)) return n
      throw new Error(`bad time reference "${ref}"`)
    }
    const at = m[2] === 'end' ? 1 : m[2] === 'start' || !m[2] ? 0 : Number(m[2])
    return resolveTime({ line: +m[1], at, offset: m[3] ? Number(m[3]) : 0 }, lines)
  }
  if (typeof ref === 'object') {
    const L = lines.find((l) => l.i === ref.line) ?? lines[ref.line]
    if (!L) throw new Error(`time reference to missing line ${ref.line}`)
    const at = ref.at === 'end' ? 1 : (ref.at ?? 0)
    return L.start + (L.end - L.start) * at + (ref.offset ?? 0)
  }
  throw new Error('bad time reference ' + JSON.stringify(ref))
}
