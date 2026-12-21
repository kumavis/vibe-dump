// src/micro/glsl/lattice.glsl.js — WP4. SCAFFOLD STUB (SPEC §5.1 scaffold commit): neutral sdm_cellMosaic (no cell edges).

/** vec4 sdm_cellMosaic(vec3 p, int layer, ZoneF f, float mmPerPx) -> (cellHash, edgeDistUm, nucleusMask, cellKindIndex). */
export const MOSAIC_GLSL = /* glsl */ `
vec4 sdm_cellMosaic(vec3 p, int layer, ZoneF f, float mmPerPx) {
  return vec4(0.0, 1000.0, 0.0, -1.0);
}
`
