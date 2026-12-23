// src/core/rng.js — deterministic integer hashing and noise (SPEC §5.3, render-tech §1.1).
// All integer arithmetic uses Math.imul and >>> 0 so it matches GLSL `uint` bit for bit (twin: glsl/hash.glsl.js).
// Pure, Node-importable.

import { GLOBAL_SEED } from './contract.js'

/** Salts for the independent hash streams. Shared with the GLSL twins (inlined as literals). */
export const SALT = Object.freeze({
  FURROW_PHASE: 0x0101,
  WARP_X: 0x0102,
  WARP_Y: 0x0103,
  SECONDARY_MASK: 0x0104,
  SECONDARY_PHASE: 0x0105,
  PLATEAU: 0x0108,
  PAPILLA: 0x0201,
  PAPILLA_LOOP: 0x0202,
  BLOB: 0x0301,
  LAY: 0x0401,
  FOLLICLE: 0x0402,
  ECCRINE: 0x0501,
  VESSEL: 0x0601,
  PLEXUS: 0x0602,
  LYMPH: 0x0603,
  NERVE: 0x0604,
  FAT: 0x0701,
  BACTERIA: 0x0801,
  MISC: 0x0901,
})

/** PCG3D (Jarzynski & Olano 2020): uint32 x3 -> uint32 x3. Inputs may be any integers (taken mod 2^32). */
export function pcg3d(x, y, z) {
  x = (Math.imul(x >>> 0, 1664525) + 1013904223) >>> 0
  y = (Math.imul(y >>> 0, 1664525) + 1013904223) >>> 0
  z = (Math.imul(z >>> 0, 1664525) + 1013904223) >>> 0
  x = (x + Math.imul(y, z)) >>> 0
  y = (y + Math.imul(z, x)) >>> 0
  z = (z + Math.imul(x, y)) >>> 0
  x = (x ^ (x >>> 16)) >>> 0
  y = (y ^ (y >>> 16)) >>> 0
  z = (z ^ (z >>> 16)) >>> 0
  x = (x + Math.imul(y, z)) >>> 0
  y = (y + Math.imul(z, x)) >>> 0
  z = (z + Math.imul(x, y)) >>> 0
  return [x, y, z]
}

/** First component of pcg3d; GLSL `sd_hash(uvec3)`. */
export function hashU(x, y, z) {
  return pcg3d(x, y, z)[0]
}

/** pcg3d -> [0, 1) using the top 24 bits (exact in float32); GLSL `sd_hash01(uvec3)`. */
export function hash01(x, y, z) {
  return (pcg3d(x, y, z)[0] >>> 8) / 16777216
}

/** General-purpose uint32 hash of up to four integers (d defaults to GLOBAL_SEED). */
export function hash32(a, b = 0, c = 0, d = GLOBAL_SEED) {
  return pcg3d(a, b, (c ^ Math.imul(d >>> 0, 0x9e3779b1)) >>> 0)[0]
}

/** mulberry32 PRNG: returns () => float in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const fade = (t) => t * t * (3 - 2 * t)

/** 2D value noise in [-1, 1) on the integer lattice hashed with pcg3d(ix, iy, seed ^ salt).
 * GLSL twin `sd_valueNoise2(vec2 p, uint salt)` (seed = GLOBAL_SEED inlined). */
export function valueNoise2(x, y, salt, seed = GLOBAL_SEED) {
  const fx0 = Math.floor(x)
  const fy0 = Math.floor(y)
  const ix = fx0 | 0
  const iy = fy0 | 0
  const fx = x - fx0
  const fy = y - fy0
  const s = (seed ^ salt) >>> 0
  const v00 = hash01(ix, iy, s)
  const v10 = hash01(ix + 1, iy, s)
  const v01 = hash01(ix, iy + 1, s)
  const v11 = hash01(ix + 1, iy + 1, s)
  const u = fade(fx)
  const v = fade(fy)
  const a = v00 + (v10 - v00) * u
  const b = v01 + (v11 - v01) * u
  return 2 * (a + (b - a) * v) - 1
}

/** Radius (lattice units) of the circle on which blob outlines sample 2D value noise: ~8 lattice cells per turn. */
export const BLOB_NOISE_RADIUS = 8 / (2 * Math.PI)

/** Periodic noise in [-1, 1) over the DIRECTION of (dx, dy) from a blob centre (used by blob zone masks):
 * 2D value noise sampled on a circle, so no atan is needed. GLSL atan/cos precision is unspecified (SwiftShader
 * already showed ~1e-4 mm of mask error from them), whereas +, *, / and sqrt are exact enough for the
 * 1e-4 mm selfTest on any GPU. GLSL twin `sd_blobNoise(vec2 dv, uint seed)`. */
export function blobNoise(dx, dy, seed) {
  const d = Math.sqrt(dx * dx + dy * dy)
  if (!(d > 1e-9)) return 0
  return valueNoise2((dx / d) * BLOB_NOISE_RADIUS, (dy / d) * BLOB_NOISE_RADIUS, SALT.BLOB, seed >>> 0)
}

/** Dome height factor for t = r / R in [0, 1]: 1 at the centre, 0 at the rim, flat at both ends. A cos^2(pi t / 2)
 * shape (within 0.02) written as a polynomial so the JS and GLSL twins agree to float32 rounding (GLSL cos
 * precision is unspecified). Used by 'dome' zone profiles and goosebump papules. GLSL `sd_dome(float)`. */
export function domeProfile(t) {
  const c = Math.min(1, Math.max(0, t))
  return 1 - c * c * (3 - 2 * c)
}

/** Float32 rounding helper (keeps JS twins on the same inputs the GPU sees). */
export const f32 = Math.fround
