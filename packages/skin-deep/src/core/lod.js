// src/core/lod.js — WP1. LOD bands per viewport (§5.6), the dithered-fade helper and the minimum-coverage line
// helper (§1.2). Bands are keyed to the visible height H at the orbit target. Before each viewport render the
// renderer calls lod.applyViewport(vp): it sets every registered band's shared `uFade` uniform and the
// viewport camera's `layers` mask (L0 = 0, L1 = 1, L2 = 2, L3 = 3, scenario props = 4, magnifier-only = 5).
// Objects are never toggled with `visible` for LOD (that would leak between viewports).

import { Material } from 'three'
import { LOD, LOD_BANDS, EVENTS } from './contract.js'
import { DITHER_GLSL } from './glsl/dither.glsl.js'

const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Band weight at visible height H (§5.6): L0 always 1; w = smoothstep(lo/k, lo, H) * (1 - smoothstep(hi, hi*k, H)). */
export function bandWeight(band, H) {
  if (band === 0) return 1
  const [lo, hi, k] = LOD_BANDS[band]
  const rise = lo > 0 ? ss(lo / k, lo, H) : 1
  return rise * (1 - ss(hi, hi * k, H))
}

// ---------------------------------------------------------------------------------------------
// onBeforeCompile helpers. Each sets customProgramCacheKey (§5.6): r160 otherwise keys programs on the
// onBeforeCompile source text, and two materials with different injected code could share the wrong program.

const MAIN_RE = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/
const HAS_BAYER_RE = /float\s+sd_bayer4\s*\(/

/** Module-level dither mode, set once by createLod from the tier (MSAA tiers use alpha-to-coverage). */
const DITHER = { alphaToCoverage: false }

function chainHook(material, tag, variant, inject) {
  const prevHook = material.onBeforeCompile
  const hasOwnKey = material.customProgramCacheKey !== Material.prototype.customProgramCacheKey
  const prevKey = hasOwnKey ? material.customProgramCacheKey.bind(material) : () => prevHook.toString()
  material.onBeforeCompile = function (shader, renderer) {
    prevHook.call(this, shader, renderer)
    inject(shader)
  }
  material.customProgramCacheKey = () => `${tag}|${variant}|${prevKey()}`
  material.needsUpdate = true
}

const isBuiltin = (m) => !m.isShaderMaterial // built-in materials end their fragment with <dithering_fragment>

/**
 * withDitherFade(material, { uniform? }) -> material. Fragments are discarded where uFade < Bayer 4x4 threshold
 * (no blending, depth stays correct). On MSAA tiers built-in materials instead write alpha *= uFade with
 * alphaToCoverage. Idempotent. `uniform` (a {value} object) lets several materials share one fade.
 */
export function withDitherFade(material, { uniform = null } = {}) {
  if (!material || material.userData.sdDitherFade) {
    if (material && uniform) material.userData.sdFade = uniform
    return material
  }
  material.userData.sdDitherFade = true
  material.userData.sdFade = uniform ?? material.userData.sdFade ?? { value: 1 }
  const a2c = DITHER.alphaToCoverage && isBuiltin(material) && !material.transparent
  if (a2c) material.alphaToCoverage = true
  chainHook(material, 'withDitherFade', a2c ? 'a2c' : 'bayer', (shader) => {
    shader.uniforms.uFade = material.userData.sdFade
    let fs = shader.fragmentShader
    const decl = [/uniform\s+float\s+uFade\s*;/.test(fs) ? '' : 'uniform float uFade;', HAS_BAYER_RE.test(fs) ? '' : DITHER_GLSL].join('\n')
    fs = fs.replace(MAIN_RE, (m) => `${decl}\n${m}\n  if (uFade <= 0.0) discard;\n${a2c ? '' : '  if (uFade < 1.0 && uFade < sd_bayer4(gl_FragCoord.xy)) discard;\n'}`)
    if (a2c) fs = fs.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= clamp(uFade, 0.0, 1.0);')
    shader.fragmentShader = fs
  })
  return material
}

/** Uniforms of the min-coverage helper, updated per viewport by lod.applyViewport. */
export const LINE_UNIFORMS = Object.freeze({ uSdViewportPx: { value: 800 } })

/**
 * Screen width in device px of a linear structure `widthMm` wide seen `distMm` away in viewport `vp`
 * ({ camera, rect, pixelRatio }). Builders use it to decide whether the min-coverage rule is active (e.g. WP3
 * emits `truescale:notice` while any visible hair is drawn at < 1 px).
 */
export function minCoveragePx(widthMm, distMm, vp) {
  const fov = (vp.camera.fov * Math.PI) / 180
  const hPx = vp.rect.h * (vp.pixelRatio ?? 1)
  return (widthMm * hPx) / (2 * Math.max(1e-6, distMm) * Math.tan(fov / 2))
}

const LINE_VS_DECL = /* glsl */ `
attribute vec3 aLineCenter;
uniform float uSdViewportPx;
varying float vSdCoverage;
// §1.2 min-coverage rule: a tube narrower than 1 device px is widened to 1 px about its centreline, and the
// fragment keeps only trueWidthPx of the coverage (dithered), so the on-screen weight equals the true coverage.
vec3 sd_minCoverage(vec3 p, vec3 c) {
  vec4 cv = modelViewMatrix * vec4(c, 1.0);
  float depth = max(1e-6, -cv.z);
  float pxPerMm = projectionMatrix[1][1] * 0.5 * uSdViewportPx / depth;
  float rPx = length(p - c) * pxPerMm;
  vSdCoverage = clamp(2.0 * rPx, 0.0, 1.0);
  return rPx > 0.0 && rPx < 0.5 ? c + (p - c) * (0.5 / rPx) : p;
}
`

/**
 * minCoverageLine(material) -> material (§1.2). Requires a per-vertex attribute `aLineCenter` (the centreline
 * point the vertex was offset from). Built-in materials are patched at <project_vertex>; a ShaderMaterial gets
 * the same patch if it uses <project_vertex>, otherwise it must call `transformed = sd_minCoverage(transformed,
 * aLineCenter)` (or its own position variable) itself. Transparent built-ins multiply alpha by the coverage;
 * every other material dithers it. Idempotent.
 */
export function minCoverageLine(material) {
  if (!material || material.userData.sdMinCoverage) return material
  material.userData.sdMinCoverage = true
  const alpha = isBuiltin(material) && material.transparent
  chainHook(material, 'minCoverageLine', alpha ? 'alpha' : 'dither', (shader) => {
    shader.uniforms.uSdViewportPx = LINE_UNIFORMS.uSdViewportPx
    let vs = shader.vertexShader
    vs = vs.replace(MAIN_RE, (m) => `${LINE_VS_DECL}\n${m}\n  vSdCoverage = 1.0;\n`)
    vs = vs.replace('#include <project_vertex>', 'transformed = sd_minCoverage(transformed, aLineCenter);\n#include <project_vertex>')
    shader.vertexShader = vs
    let fs = shader.fragmentShader
    const decl = `varying float vSdCoverage;\n${HAS_BAYER_RE.test(fs) ? '' : DITHER_GLSL}`
    fs = fs.replace(MAIN_RE, (m) => `${decl}\n${m}\n${alpha ? '' : '  if (vSdCoverage < 1.0 && vSdCoverage < sd_bayer4(gl_FragCoord.xy + vec2(2.0, 1.0))) discard;\n'}`)
    if (alpha) fs = fs.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= vSdCoverage;')
    shader.fragmentShader = fs
  })
  return material
}

// ---------------------------------------------------------------------------------------------

/**
 * createLod(ctx) -> { register(material, band, host?), weight(viewportId, band), applyViewport(vp), fade(band),
 * materials(), hosts() }. `register` applies withDitherFade with the band's shared uFade uniform. `band` may be
 * null for a material that only needs the boot warm-up (Glass variants etc.); `host` (a Mesh) is the object
 * the material will be swapped onto, so the warm-up compiles the exact program variant (instancing, attributes).
 */
export function createLod(ctx) {
  DITHER.alphaToCoverage = !!ctx.quality?.caps?.msaa
  const fades = { 1: { value: 0 }, 2: { value: 0 }, 3: { value: 0 } }
  const registered = new Map() // material -> { band, host }
  const lastEmitted = { main: [NaN, NaN, NaN, NaN], magnifier: [NaN, NaN, NaN, NaN] } // viewport -> weight per band
  const BAND_LAYERS = [LOD.L0, LOD.L1, LOD.L2, LOD.L3]

  function weight(viewportId, band) {
    const vp = ctx.viewports?.[viewportId]
    if (!vp || !vp.active) return 0
    return bandWeight(band, vp.H)
  }

  return {
    register(material, band = null, host = null) {
      if (!material) throw new Error('lod.register: material required')
      if (band !== null && !(band in fades) && band !== 0) throw new Error(`lod.register: band must be 0-3 or null, got ${band}`)
      registered.set(material, { band, host })
      if (band >= 1) withDitherFade(material, { uniform: fades[band] })
      return material
    },
    weight,
    fade: (band) => fades[band],
    materials: () => [...registered.keys()],
    entries: () => [...registered.entries()].map(([material, e]) => ({ material, ...e })),
    /** sets band fades, the camera layers mask and the per-viewport shared uniforms for one viewport render */
    applyViewport(vp) {
      const cam = vp.camera
      cam.layers.disableAll()
      cam.layers.enable(LOD.L0)
      const last = lastEmitted[vp.id] ?? (lastEmitted[vp.id] = [NaN, NaN, NaN, NaN])
      for (let b = 1; b <= 3; b++) {
        // runs twice per frame (main + magnifier): no allocation unless a weight changes
        const w = bandWeight(b, vp.H)
        fades[b].value = w
        if (w > 0) cam.layers.enable(BAND_LAYERS[b])
        const prev = last[b]
        if (Number.isNaN(prev) || Math.abs(prev - w) >= 0.05 || ((w === 0 || w === 1) && prev !== w)) {
          last[b] = w
          ctx.bus?.emit(EVENTS.LOD_CHANGED, { viewport: vp.id, band: b, weight: w })
        }
      }
      cam.layers.enable(LOD.PROPS)
      if (vp.id === 'magnifier') cam.layers.enable(LOD.MAGNIFIER)
      const u = ctx.uniforms
      if (u?.uMmPerPx) {
        u.uMmPerPx.value = vp.mmPerPx
        u.uViewH.value = vp.H
        u.uCameraPosLocal.value.copy(cam.position)
      }
      LINE_UNIFORMS.uSdViewportPx.value = vp.rect.h * (vp.pixelRatio ?? 1)
    },
  }
}
