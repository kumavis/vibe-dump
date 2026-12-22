// src/anatomy/materials.js — WP2. Shared material plumbing for the macro anatomy:
//   prelude(opts)          the GLSL include chain of SPEC §5.1 (UNIFORMS, HASH, ZONES, LAYERS, WOUND, TISSUE, DITHER,
//                          WP4 MOSAIC + PATHOLOGY, then WP2 STRUCTURES [+ SECTION] [+ SKIN_LIGHT])
//   bindUniforms(shader, ctx, own) every material references ctx.uniforms' exact objects (§5.16)
//   tubeMaterial(ctx, ...) interior structures: MeshStandardMaterial whose vertex shader maps the baseline geometry
//                          (layout.js, h = 3.5) onto the live layer stack (sda_mapToLive) and dilates vessels from the
//                          TissueState fields; clipped by the shared 6 planes (§5.7)
// Every onBeforeCompile helper sets customProgramCacheKey (§5.6).

import { Mesh, MeshStandardMaterial, DoubleSide, Color } from 'three'
import { UNIFORMS_GLSL, UNIFORM_NAMES } from '../core/glsl/uniforms.glsl.js'
import { HASH_GLSL } from '../core/glsl/hash.glsl.js'
import { ZONES_GLSL } from '../core/glsl/zones.glsl.js'
import { LAYERS_GLSL } from '../core/glsl/layers.glsl.js'
import { WOUND_GLSL } from '../core/glsl/wound.glsl.js'
import { TISSUE_GLSL } from '../core/glsl/tissue.glsl.js'
import { DITHER_GLSL } from '../core/glsl/dither.glsl.js'
import { MOSAIC_GLSL } from '../micro/glsl/lattice.glsl.js'
import { PATHOLOGY_GLSL } from '../micro/glsl/pathology.glsl.js'
import { STRUCTURES_GLSL } from './glsl/structures.glsl.js'
import { SECTION_GLSL } from './glsl/section.glsl.js'
import { SKIN_LIGHT_GLSL } from './glsl/skin-light.glsl.js'
import { STYLE } from '../data/style.js'

/** GLSL prelude in the §5.1 include order. stage 'vertex' leaves out the WP4 chunks and SECTION_GLSL (they may use
 * derivatives, which vertex shaders cannot); section: null | 'full' | 'lite' (fragment only); skin: SKIN_LIGHT_GLSL. */
export function prelude({ stage = 'fragment', section = null, skin = false } = {}) {
  const parts = [UNIFORMS_GLSL, HASH_GLSL, ZONES_GLSL, LAYERS_GLSL, WOUND_GLSL, TISSUE_GLSL, DITHER_GLSL]
  if (stage === 'fragment') parts.push(MOSAIC_GLSL, PATHOLOGY_GLSL)
  parts.push(STRUCTURES_GLSL)
  if (stage === 'fragment' && section) {
    if (section === 'lite') parts.push('#define SDA_SECTION_LITE')
    parts.push(SECTION_GLSL)
  }
  if (skin) parts.push(SKIN_LIGHT_GLSL)
  return parts.join('\n')
}

/** Shared uniforms (exact ctx.uniforms objects) plus a material's own uniforms. */
export function bindUniforms(shader, ctx, own = {}) {
  for (const k of UNIFORM_NAMES) shader.uniforms[k] = ctx.uniforms[k]
  Object.assign(shader.uniforms, own)
}

/** Insert text after the first `#include <common>` of a shader stage. */
export const afterCommon = (src, text) => src.replace('#include <common>', `#include <common>\n${text}\n`)

// ---------------------------------------------------------------------------------------------
// Interior tubes and sheets. Per-vertex attributes (anatomy/tube.js):
//   aLineCenter vec3  baseline centreline point the vertex was offset from (minCoverage-compatible name)
//   aMap        vec3  (mode, a, b) for sda_mapToLive: 0 deep, 1 dermis, 2 epidermis; 3 = deep boundary k = a
//   aDil        float 0 none, 1 capillary (lumen), 2 superficial plexus, 3 deep / vertical vessels
const TUBE_VS_HEAD = /* glsl */ `
attribute vec3 aLineCenter;
attribute vec3 aMap;
attribute float aDil;
`
const TUBE_VS_BODY = /* glsl */ `
  ZoneF sdaF = sd_sampleZones(aLineCenter.xy);
  vec3 sdaC;
  if (int(aMap.x + 0.5) == 3) {
    LayerStack deep;
    sd_deepLayers(aLineCenter.xy, sd_hypodermisMm(), deep);
    int k = int(aMap.y + 0.5);
    sdaC = vec3(aLineCenter.xy, k == 1 ? deep.satBot : k == 2 ? deep.sfBot : k == 3 ? deep.datBot : deep.dfBot);
  }
  else sdaC = sda_mapToLive(aLineCenter, aMap, sdaF);
  int sdaK = int(aDil + 0.5);
  float sdaDil = sdaK == 1 ? sda_capDilation(sdaF) : (sdaK == 2 ? sda_plexusDilation(sdaF, true) : (sdaK == 3 ? sda_plexusDilation(sdaF, false) : 1.0));
  transformed = sdaC + (transformed - aLineCenter) * sdaDil;
`

/**
 * tubeMaterial(ctx, { color, vertexColors, roughness, transparent, opacity, side, key, emissive }) ->
 * MeshStandardMaterial with the live mapping. `key` distinguishes program variants (cache key).
 */
export function tubeMaterial(ctx, { color = '#ffffff', vertexColors = false, roughness = 0.5, metalness = 0, transparent = false, opacity = 1, side = undefined, key = 'tube', depthWrite = undefined, emissive = null, emissiveIntensity = 0 } = {}) {
  const m = new MeshStandardMaterial({
    color: new Color(color),
    vertexColors,
    // look-dev: the interior tubes are moist tissue seen through tissue, not plastic pipes; the caller's value
    // orders them, the floor mattes them (translucent sleeves keep a softer floor)
    roughness: Math.max(roughness, transparent ? STYLE.glass.tubeRoughness - 0.2 : STYLE.glass.tubeRoughness + 0.1 * (roughness - 0.4)),
    metalness,
    transparent,
    opacity,
    clippingPlanes: ctx.clipPlanes,
    clipShadows: true,
  })
  const sd = side ?? (transparent ? DoubleSide : null)
  if (sd !== null) m.side = sd
  if (depthWrite !== undefined) m.depthWrite = depthWrite
  if (emissive) {
    m.emissive = new Color(emissive)
    m.emissiveIntensity = emissiveIntensity
  }
  const pre = prelude({ stage: 'vertex' })
  m.onBeforeCompile = (shader) => {
    bindUniforms(shader, ctx)
    shader.vertexShader = afterCommon(shader.vertexShader, `${pre}\n${TUBE_VS_HEAD}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${TUBE_VS_BODY}`)
  }
  m.customProgramCacheKey = () => 'sdaTube' // one program per three variant (opaque / transparent / side / LOD), whatever the key
  m.name = `sdaTube|${key}`
  return m
}

/**
 * One Mesh per tile geometry (createTiledMesher), sharing a material; named name#i, on `layer`, hidden until Glass.
 * With `ctx`, a tile whose footprint lies farther than CULL_H x H (+ margin) from the rendering viewport's target is
 * drawn with an empty draw range (decided per camera in onBeforeRender, so the main view and the magnifier each keep
 * their own tiles; `visible` is never toggled for LOD, §5.6).
 */
const CULL_H = 2.5 // design: keep tiles within 2.5 visible heights of the target
export function tileMeshes(geometries, material, name, layer, ctx = null) {
  return geometries.map((g, i) => {
    const m = new Mesh(g, material)
    m.name = `${name}#${i}`
    m.layers.set(layer)
    m.visible = false
    if (ctx && geometries.length > 1) {
      g.computeBoundingBox()
      const bb = g.boundingBox
      m.onBeforeRender = (renderer, scene, camera) => {
        const vp = ctx.viewports?.magnifier?.camera === camera ? ctx.viewports.magnifier : ctx.viewports?.main
        let far = false
        if (vp && vp.target) {
          const dx = Math.max(bb.min.x - vp.target[0], 0, vp.target[0] - bb.max.x)
          const dy = Math.max(bb.min.y - vp.target[1], 0, vp.target[1] - bb.max.y)
          far = Math.hypot(dx, dy) > CULL_H * vp.H + 0.5
        }
        g.setDrawRange(0, far ? 0 : Infinity)
      }
    }
    return m
  })
}
