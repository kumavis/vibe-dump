// src/core/glsl/uniforms.glsl.js — the ONLY place shared uniforms/samplers are declared (SPEC §5.1, §5.4, §5.16).
// Include order in any material: UNIFORMS_GLSL, HASH_GLSL, ZONES_GLSL, LAYERS_GLSL, WOUND_GLSL, TISSUE_GLSL,
// DITHER_GLSL, then WP4 chunks, then the material's own code. Values come from ctx.uniforms (WP1).

export const UNIFORMS_GLSL = /* glsl */ `
// ---- skin-deep shared uniforms (core/glsl/uniforms.glsl.js) ----
uniform highp sampler2D uStateTex;    // 28 x 6 RGBA32F TissueState pack (core/pack.js STATE_TEX_W)
uniform highp sampler2D uLayoutTex;   // RGBA32F follicle orifices / eccrine pores / follicle axes / deep relief
uniform highp sampler2D uCapsuleTex;  // capsule records (core/capsules.js)
uniform highp sampler2D uCapsuleGrid; // 32 x 32 x 6 depth-binned capsule lists
uniform float uTime;                  // scenario sec
uniform float uAnimT;                 // wall-clock loop time, 0 when frozen
uniform float uMmPerPx;
uniform float uViewH;
uniform int uPalette;                 // 0 living, 1 H&E
uniform int uGlass;
uniform int uTier;
uniform vec3 uCameraPosLocal;
`

/** Names of the shared uniforms (ctx.uniforms keys). */
export const UNIFORM_NAMES = Object.freeze([
  'uStateTex', 'uLayoutTex', 'uCapsuleTex', 'uCapsuleGrid', 'uTime', 'uAnimT', 'uMmPerPx', 'uViewH', 'uPalette', 'uGlass', 'uTier', 'uCameraPosLocal',
])
