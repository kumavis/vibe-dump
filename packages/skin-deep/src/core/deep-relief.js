// A fixed height field in specimen coordinates, shared by JS and GLSL. Each
// sample stores four displacements in mm: dermis, superficial fascia centre,
// superficial fascia half-thickness and deep fascia. Bake once per layout.
import { valueNoise2 } from './rng.js'
import { getLayout } from './layout.js'
import { val, DERIVED } from '../data/anatomy.js'

export const GRID = 161 // 62.5 µm pitch, includes both cut edges and the origin
const cache = new WeakMap()

export function deepRelief(layout = getLayout()) {
  if (cache.has(layout)) return cache.get(layout)
  const data = new Float32Array(GRID * GRID * 4)
  const sum = [0, 0, 0, 0]
  const seeds = new Float64Array(layout.fatSeedsSat.length * 3)
  layout.fatSeedsSat.forEach(([x, y, z], i) => {
    seeds.set([x, y, (-z - DERIVED.skinTotalMm) / val('satMm')], i * 3)
  })
  for (let j = 0; j < GRID; j++) {
    const y = 10 * j / (GRID - 1) - 5
    for (let i = 0; i < GRID; i++) {
      const x = 10 * i / (GRID - 1) - 5
      // Soft envelopes of the upper and lower fat lobules. Nearby seeds
      // share a shoulder rather than meeting at a hard bisector.
      const u = x + 0.14 * valueNoise2(x * 2, y * 2, 710)
      const v = y + 0.14 * valueNoise2(x * 2, y * 2, 711)
      let upper = 0
      let lower = 0
      for (let n = 0; n < seeds.length; n += 3) {
        const r2 = (seeds[n] - u) ** 2 + (seeds[n + 1] - v) ** 2
        if (r2 > 4) continue
        const d = Math.exp(-2.8 * r2)
        const t = seeds[n + 2]
        upper += d * (1 - t)
        lower += d * t
      }
      // Long oblique folds carry the fascia around the specimen. The two
      // sides of a sheet share a centre but converge and part locally.
      const a = 0.8 * u + 0.6 * v
      const b = 0.8 * v - 0.6 * u
      const folds = valueNoise2(a / 2.9, b / 1.7, 712)
      const tuft = valueNoise2(a / 0.48, b / 0.31, 713)
      const k = 4 * (j * GRID + i)
      data[k] = 0.28 * (1 - Math.exp(-3 * upper)) + 0.09 * valueNoise2(a, b, 714) + 0.036 * tuft
      data[k + 1] = 0.32 * folds - 0.24 * (1 - Math.exp(-3 * lower)) + 0.098 * valueNoise2(a, b * 2, 715)
      data[k + 2] = 0.085 * valueNoise2(a / 1.4, b / 0.85, 716) + 0.035 * tuft
      data[k + 3] = 0.15 * folds + 0.30 * valueNoise2(u / 2.8, v / 1.1, 717) + 0.10 * valueNoise2(u, v * 3, 718)
      const w = (i === 0 || i === GRID - 1 ? 0.5 : 1) * (j === 0 || j === GRID - 1 ? 0.5 : 1)
      for (let c = 0; c < 4; c++) sum[c] += data[k + c] * w
    }
  }
  // Preserve the specified volume of each layer on the uncut block.
  for (let i = 0; i < data.length; i++) data[i] -= sum[i % 4] / (GRID - 1) ** 2
  // The central lesion scenario measures invasion against the nominal
  // dermis. Anchor that one landmark using a smooth, zero-volume correction.
  const mid = (GRID - 1) / 2
  const shift = data[4 * (mid * GRID + mid)]
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const r2 = ((i - mid) ** 2 + (j - mid) ** 2) / (mid / 6) ** 2
      if (r2 < 20) data[4 * (j * GRID + i)] -= shift * (1 - r2) * Math.exp(-r2)
    }
  }
  cache.set(layout, data)
  return data
}

// Manual bilinear interpolation matches texelFetch on devices without
// floating-point texture filtering. The edges extend beyond the specimen.
export function sampleDeep(x, y) {
  const data = deepRelief()
  const u = Math.max(0, Math.min(GRID - 1, (x + 5) * ((GRID - 1) / 10)))
  const v = Math.max(0, Math.min(GRID - 1, (y + 5) * ((GRID - 1) / 10)))
  const i = Math.min(GRID - 2, Math.floor(u))
  const j = Math.min(GRID - 2, Math.floor(v))
  const a = u - i
  const b = v - j
  const k = 4 * (j * GRID + i)
  const channel = (p) => (1 - b) * ((1 - a) * data[p] + a * data[p + 4])
    + b * ((1 - a) * data[p + GRID * 4] + a * data[p + GRID * 4 + 4])
  return [channel(k), channel(k + 1), channel(k + 2), channel(k + 3)]
}
