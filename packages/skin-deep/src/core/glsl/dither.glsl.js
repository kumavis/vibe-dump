// src/core/glsl/dither.glsl.js — DITHER_GLSL: ordered 4x4 Bayer threshold for dithered LOD fades (SPEC §5.6).
// `float sd_bayer4(vec2 fragCoord)` -> threshold in (0, 1); discard when fade < threshold.

/** Classic 4x4 Bayer index matrix, row-major (y * 4 + x). */
export const BAYER4 = Object.freeze([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5])

/** JS twin of sd_bayer4 for parity checks. */
export function bayer4(fx, fy) {
  const x = ((Math.floor(fx) % 4) + 4) % 4
  const y = ((Math.floor(fy) % 4) + 4) % 4
  return (BAYER4[y * 4 + x] + 0.5) / 16
}

export const DITHER_GLSL = /* glsl */ `
// ---- skin-deep dither (core/glsl/dither.glsl.js) ----
float sd_bayer4(vec2 fragCoord) {
  const int M[16] = int[16](${BAYER4.join(', ')});
  ivec2 p = ivec2(mod(floor(fragCoord), 4.0));
  return (float(M[p.y * 4 + p.x]) + 0.5) / 16.0;
}
`
