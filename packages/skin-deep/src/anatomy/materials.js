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

// Glass is a cutaway. Limit the contrast of structures behind the focus
// plane, even when the camera is inside the block. Scale by field height
// so the main camera and magnifier get independent depth cues. During
// guided views, recede the surrounding systems one step further.
export function glassDepth(shader, ctx, key) {
  const sweat = key === 'eccrine' || key === 'eccrine-acro'
  const vessel = ['plexus-sup', 'plexus-deep', 'vertical', 'loops', 'nerve-plexus', 'lymph'].includes(key)
  shader.uniforms.uSdaRecede = {
    get value() {
      const h = ctx.state?.highlights
      if (key === 'muscle' || key === 'septa' || key === 'fascia' || key === 'interface') return 0
      if (h?.includes('arrector-pili')) return 0.75
      if (h?.includes('eccrine-coil')) return sweat ? 0 : 0.78
      if (h?.includes('vertical-vessels')) return vessel ? 0 : 0.68
      return 0
    },
  }
  shader.fragmentShader = afterCommon(shader.fragmentShader, 'uniform float uViewH, uSdaRecede;').replace('#include <opaque_fragment>', /* glsl */ `
    // At 35 degrees vertical FOV the target distance is H / (2 tan(17.5°)).
    float sdaBehind = vViewPosition.z / max(uViewH, 0.001) - 1.5858;
    float sdaFade = smoothstep(0.05, 0.68, sdaBehind) * (1.0 - smoothstep(6., 12., uViewH));
    float sdaGrey = dot(outgoingLight, vec3(0.23, 0.68, 0.09));
    outgoingLight = mix(outgoingLight, vec3(sdaGrey), 0.42 * uSdaRecede);
    outgoingLight = mix(vec3(0.014, 0.012, 0.011), outgoingLight, (1.0 - uSdaRecede) * (1.0 - 0.95 * sdaFade));
    #include <opaque_fragment>
  `)
}

// A clip plane exposes the back of a vessel. Project that fragment back
// along the view ray to the cut and estimate radius in the local normal
// plane, so the dark lumen is surrounded by a thin rim of vessel wall.
function vesselWall(shader) {
  shader.vertexShader = afterCommon(shader.vertexShader, 'varying vec3 vSdaRadial;')
    .replace('#include <project_vertex>', 'vSdaRadial = mat3(modelViewMatrix) * (transformed - sdaC);\n#include <project_vertex>')
  shader.fragmentShader = afterCommon(shader.fragmentShader, 'varying vec3 vSdaRadial;').replace('#include <opaque_fragment>', /* glsl */ `
    #if NUM_CLIPPING_PLANES > 0
    // The interpolated centre advances only along the local tube axis.
    vec3 centre = vViewPosition + vSdaRadial;
    vec3 da = dFdx(centre), db = dFdy(centre);
    if (!gl_FrontFacing) {
      float entry = 0.;
      for (int i = 0; i < NUM_CLIPPING_PLANES; i++) {
        vec4 clip = clippingPlanes[i];
        if (clip.w < 0.) entry = max(entry, clip.w / min(-0.00001, dot(vClipPosition, clip.xyz)));
      }
      vec3 ray = vViewPosition * (1. - min(entry, 1.));
      vec3 axis = dot(da, da) > dot(db, db) ? da : db;
      vec3 cut = vSdaRadial + ray - axis * (dot(ray, axis) / max(1e-16, dot(axis, axis)));
      float edge = length(cut) / max(0.0001, length(vSdaRadial));
      vec3 lumen = vec3(0.040, 0.001, 0.003) * (1.0 + 0.85 * min(edge, 1.));
      outgoingLight = mix(lumen, diffuseColor.rgb * 1.45, smoothstep(0.80, 0.95, edge));
    }
    #endif
    #include <opaque_fragment>
  `)
}

// Fine longitudinal fibres on the SAT vein and the exposed muscle
// floor. Anchor the pattern in block coordinates, including around the
// vessel where the wall curves away from the viewer.
function fibres(shader, vein) {
  shader.vertexShader = afterCommon(shader.vertexShader, 'varying vec3 vSdaFibre;')
    .replace('#include <project_vertex>', 'vSdaFibre = position;\n#include <project_vertex>')
  shader.fragmentShader = afterCommon(shader.fragmentShader, HASH_GLSL + '\nvarying vec3 vSdaFibre;')
    .replace('#include <color_fragment>', /* glsl */ `
    #include <color_fragment>
    vec2 axis = ${vein ? 'vec2(0.93969, 0.34202)' : 'vec2(1., 0.)'};
    float s = dot(axis, vSdaFibre.xy);
    float t = dot(vec2(-axis.y, axis.x), vSdaFibre.xy) + 0.65 * vSdaFibre.z;
    float wave = sd_valueNoise2(vec2(s * 1.1, t * 3.), 24u);
    t += 0.073 * wave;
    float strands = sd_valueNoise2(vec2(s * 5., t * 70.), 97u);
    float grain = sd_valueNoise2(vec2(s * 23., t * 140.), 61u);
    float detail = 1. - smoothstep(0.004, 0.022, fwidth(t));
    diffuseColor.rgb *= 0.94 + 0.17 * wave + detail * (0.22 * strands + 0.14 * grain);
    diffuseColor.rgb += vec3(0.085, 0.036, 0.027) * smoothstep(0.27, 1.0, strands + grain * 0.25) * detail;
    `)
}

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
  const blood = ['vein', 'vertical', 'plexus-sup', 'plexus-deep'].includes(key)
  const sd = side ?? (transparent || blood ? DoubleSide : null)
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
    if (blood) vesselWall(shader)
    if (key === 'vein' || key === 'muscle') fibres(shader, key === 'vein')
    glassDepth(shader, ctx, key)
  }
  m.customProgramCacheKey = () => {
    if (key === 'vein' || key === 'muscle') return 'sdaFibres|' + key
    return blood ? 'sdaVessel' : 'sdaTube'
  }
  m.name = `sdaTube|${key}`
  return m
}

/**
 * One Mesh per tile geometry (createTiledMesher), sharing a material; named name#i, on `layer`, hidden until Glass.
 * With `ctx`, a tile whose footprint lies farther than CULL_H x H (+ margin) from the rendering viewport's target is
 * drawn with an empty draw range (decided per camera in onBeforeRender, so the main view and the magnifier each keep
 * their own tiles; `visible` is never toggled for LOD, §5.6).
 */
const CULL_H = 1.35 // distant tiles disappear into the fog beyond the focus plane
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
          far = Math.hypot(dx, dy) > Math.max(CULL_H, 0.78 * camera.aspect) * vp.H + 0.35
          // Side-on Glass views otherwise draw every tile down the length
          // of the block. Skip tiles wholly beyond the contrast falloff.
          // Use only the fixed XY coordinates and allow for depth changes.
          if (!far && vp.H < 6 && vp.dir && Math.abs(vp.dir[2]) < 0.4) {
            const [x, y, z] = vp.dir
            const back = x * (vp.target[0] - (x > 0 ? bb.max.x : bb.min.x))
              + y * (vp.target[1] - (y > 0 ? bb.max.y : bb.min.y))
            far = back > 0.72 * vp.H + Math.abs(z) * 3.5 + 0.2
          }
        }
        g.setDrawRange(0, far ? 0 : Infinity)
      }
    }
    return m
  })
}
