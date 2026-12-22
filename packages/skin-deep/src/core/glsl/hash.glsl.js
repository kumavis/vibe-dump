// src/core/glsl/hash.glsl.js — GLSL twin of core/rng.js (pcg3d, hash01, value noise). Integer arithmetic on
// `uint` wraps mod 2^32 exactly like the JS Math.imul / >>> 0 code, so hashes agree bit for bit.

import { GLOBAL_SEED } from '../contract.js'
import { SALT, BLOB_NOISE_RADIUS } from '../rng.js'

/** Format a JS number as a GLSL float literal (float32 round-trip precision). */
export function glf(x) {
  if (!Number.isFinite(x)) throw new Error(`glf: non-finite ${x}`)
  let s = Number.isInteger(x) && Math.abs(x) < 1e7 ? `${x}.0` : Math.fround(x).toPrecision(9)
  if (!/[.e]/.test(s)) s += '.0'
  return x < 0 ? `(${s})` : s
}
/** Format a non-negative integer as a GLSL uint literal. */
export const glu = (n) => `${n >>> 0}u`

const saltDefines = Object.entries(SALT)
  .map(([k, v]) => `#define SD_SALT_${k} ${glu(v)}`)
  .join('\n')

export const HASH_GLSL = /* glsl */ `
// ---- skin-deep hashing (core/glsl/hash.glsl.js) ----
#define SD_GLOBAL_SEED ${glu(GLOBAL_SEED)}
${saltDefines}
#define SD_PI 3.14159265358979
#define SD_HALF_PI 1.57079632679490

uvec3 sd_pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}
uint sd_hash(uvec3 v) { return sd_pcg3d(v).x; }
float sd_hash01(uvec3 v) { return float(sd_pcg3d(v).x >> 8u) * (1.0 / 16777216.0); }
float sd_fade(float t) { return t * t * (3.0 - 2.0 * t); }

// 2D value noise in [-1, 1), lattice hashed with pcg3d(ix, iy, s) (rng.js valueNoise2 with s = seed ^ salt)
float sd_valueNoise2s(vec2 p, uint s) {
  vec2 fl = floor(p);
  ivec2 i = ivec2(fl);
  vec2 f = p - fl;
  float v00 = sd_hash01(uvec3(uint(i.x), uint(i.y), s));
  float v10 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y), s));
  float v01 = sd_hash01(uvec3(uint(i.x), uint(i.y + 1), s));
  float v11 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y + 1), s));
  float u = sd_fade(f.x);
  float v = sd_fade(f.y);
  float a = v00 + (v10 - v00) * u;
  float b = v01 + (v11 - v01) * u;
  return 2.0 * (a + (b - a) * v) - 1.0;
}
float sd_valueNoise2(vec2 p, uint salt) { return sd_valueNoise2s(p, SD_GLOBAL_SEED ^ salt); }

// noise over the direction of dv from a blob centre (rng.js blobNoise): value noise on a circle, no atan
float sd_blobNoise(vec2 dv, uint seed) {
  float d = length(dv);
  if (!(d > 1e-9)) return 0.0;
  return sd_valueNoise2s(dv / d * ${glf(BLOB_NOISE_RADIUS)}, seed ^ SD_SALT_BLOB);
}

// dome height factor, t = r / R (rng.js domeProfile): cos^2-shaped polynomial, exact twin
float sd_dome(float t) {
  float c = clamp(t, 0.0, 1.0);
  return 1.0 - c * c * (3.0 - 2.0 * c);
}
`
