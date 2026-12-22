// src/micro/colors.js — WP4. Palette helpers for the cell, particle, film and section-overlay shaders.
// Colours come only from data/palette.js (§2.11, Living + H&E); shaders receive linear-sRGB values (three's working
// colour space). Pure.

import { LIVING, HE, hexToRgb, srgbToLinear } from '../data/palette.js'
import { glf } from '../core/glsl/hash.glsl.js'

/** '#RRGGBB' -> linear [r, g, b]. */
export const linHex = (hex) => hexToRgb(hex).map(srgbToLinear)
/** Living palette key (or [key, index] for list rows) -> linear rgb. */
export function lin(key) {
  if (Array.isArray(key)) return linHex(LIVING[key[0]].hex[key[1]])
  const row = LIVING[key]
  if (!row) throw new Error(`micro/colors: unknown palette key '${key}'`)
  return linHex(row.hex)
}
/** H&E palette key -> linear rgb. */
export const linHe = (key) => {
  if (!HE[key]) throw new Error(`micro/colors: unknown H&E key '${key}'`)
  return linHex(HE[key])
}
/** GLSL vec3 literal of a linear colour. */
export const v3 = (c) => `vec3(${glf(c[0])}, ${glf(c[1])}, ${glf(c[2])})`
/** GLSL vec3 literal of a Living key. */
export const gl = (key) => v3(lin(key))
/** GLSL vec3 literal of an H&E key. */
export const glHe = (key) => v3(linHe(key))
/** Mix two linear colours (for documented in-family shades, e.g. eu/pheo melanin of a II-III phenotype). */
export const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
/** Alpha of a Living row (number, or the midpoint of a [lo, hi] range). */
export function alphaOf(key, fallback = 1) {
  const a = LIVING[key]?.alpha
  if (typeof a === 'number') return a
  if (Array.isArray(a)) return (a[0] + a[1]) / 2
  return fallback
}
