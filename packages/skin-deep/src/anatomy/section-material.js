// src/anatomy/section-material.js — WP2. SectionMaterial: the analytic true cross-section on the block faces and the
// microtome cap (SPEC §5.7, render-tech §3.2). A MeshStandardMaterial (so the cut faces take the same lights,
// environment and tone mapping as everything else) whose colour and roughness come from sda_section() per fragment;
// it discards above the analytic zTop (+ crust + film), inside an open wound cavity and on the microtome's removed
// side, so the faces' top edge is pixel-exact with the surface. polygonOffset (-1, -1) makes faces win against
// interior meshes clipped exactly at the same plane (§5.7). The Glass variant is a fresnel-edged translucent shell
// (opacity 0.08 facing, 0.35 grazing) faintly tinted by the layer colour.

import { MeshStandardMaterial, ShaderMaterial, DoubleSide, Color, TextureLoader, DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { STYLE } from '../data/style.js'
import { prelude, bindUniforms, afterCommon } from './materials.js'
import { GRID_ROWS, binSatSeeds } from './fat-grid.js'
import { FAT_SEEDS } from './glsl/section.glsl.js'
import { remapDepth } from '../core/layers.js'
import { glf } from '../core/glsl/hash.glsl.js'
import { ROW5 } from '../core/pack.js'

/** Fat-lobule seed texture (uSdaFatTex): SAT seeds then DAT seeds, z remapped to the live hypodermis (LR-3 spirit:
 * baseline seeds, remapped at use). update(h) rewrites it on a slider change. */
export function createFatTexture(layout) {
  const seeds = [...layout.fatSeedsSat.map((p) => [...p, 0]), ...layout.fatSeedsDat.map((p) => [...p, 1])]
  if (seeds.length !== FAT_SEEDS) throw new Error(`section-material: expected ${FAT_SEEDS} fat seeds, got ${seeds.length}`)
  const data = new Float32Array(FAT_SEEDS * GRID_ROWS * 4)
  const tex = new DataTexture(data, FAT_SEEDS, GRID_ROWS, RGBAFormat, FloatType)
  tex.magFilter = NearestFilter
  tex.minFilter = NearestFilter
  tex.generateMipmaps = false
  let lastH = NaN
  function update(h = 3.5) {
    if (h === lastH) return
    lastH = h
    seeds.forEach((s, i) => data.set([s[0], s[1], remapDepth(s[2], h, s[0], s[1]), i], i * 4))
    binSatSeeds(data, FAT_SEEDS, layout.fatSeedsSat.length)
    tex.needsUpdate = true
  }
  update(3.5)
  return { texture: tex, uniform: { value: tex }, update, seeds }
}

const SECTION_FS_HEAD = /* glsl */ `
varying vec3 vSdaWorld;
`
const SECTION_FS_COLOR = /* glsl */ `
  float sdaPx = 0.5 * (length(dFdx(vSdaWorld)) + length(dFdy(vSdaWorld)));
  sdaFace = abs(normalize(cross(dFdx(vSdaWorld), dFdy(vSdaWorld))));
  SdaSec sdaSec = sda_section(vSdaWorld, sdaPx);
  if (sdaSec.keep < 0.5) discard;
  diffuseColor.rgb = sdaSec.col * (1.0 - ${glf(STYLE.section.depthFalloff)} * clamp(-vSdaWorld.z / 10.0, 0.0, 1.0));
`
const SECTION_FS_NORMAL = /* glsl */ `
  {
    // wet, slightly uneven cut: emboss the face by its own tone (lighter fibrous tissue stands proud), constant on screen
    float sdaTone = dot(sdaSec.col, vec3(0.3, 0.59, 0.11));
    vec2 sdaG = clamp(vec2(dFdx(sdaTone), dFdy(sdaTone)), -${glf(STYLE.section.embossMax)}, ${glf(STYLE.section.embossMax)});
    vec3 sdaPx = normalize(dFdx(vViewPosition));
    vec3 sdaPy = normalize(dFdy(vViewPosition));
    normal = normalize(normal + ${glf(STYLE.section.emboss)} * (sdaG.x * sdaPx + sdaG.y * sdaPy) * (uPalette == 1 ? 0.0 : 1.0));
  }
`

const SECTION_GLOW = STYLE.section.glow // design: subsurface glow of cut tissue (fraction of the albedo)

/** createSectionMaterial(ctx, { fat }) — faces and cap. Not clipped by ctx.clipPlanes (the side planes are coplanar
 * with the faces); the microtome is applied in the shader from uStateTex (same convention as clip plane 6). */
export function createSectionMaterial(ctx, { fat }) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: STYLE.section.roughness, metalness: 0, envMapIntensity: STYLE.section.envIntensity })
  m.polygonOffset = true
  m.polygonOffsetFactor = -1
  m.polygonOffsetUnits = -1
  // Luminance data, no colour conversion. Generated tiles from canine-atlas
  // (see its README): tissue.png top row, detail.png top left and
  // bottom right. Repacked as four 448px grayscale material maps.
  const ready = { value: false }
  const grain = new TextureLoader().load(new URL('./section-grain.jpg', import.meta.url).href, () => {
    ready.value = true
    ctx.loop.invalidate()
  })
  grain.flipY = false // tile row 0 is the top row of the JPEG
  m.addEventListener('dispose', () => grain.dispose())
  const fs = prelude({ stage: 'fragment', section: 'full' })
  m.onBeforeCompile = (shader) => {
    bindUniforms(shader, ctx, { uSdaFatTex: fat.uniform, uSdaSectionGrain: { value: grain }, uSdaSectionGrainReady: ready })
    shader.vertexShader = afterCommon(shader.vertexShader, `varying vec3 vSdaWorld;`).replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vSdaWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    )
    let f = afterCommon(shader.fragmentShader, `${fs}\n${SECTION_FS_HEAD}`)
    f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${SECTION_FS_COLOR}`)
    f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor = sdaSec.rough * ${glf(STYLE.section.roughnessScale)};`)
    f = f.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${SECTION_FS_NORMAL}`)
    // soft wet tissue (n ~ 1.4) reflects ~2.8 % at normal incidence, not the 4 % of the standard dielectric
    f = f.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n  material.specularColor *= ${glf(STYLE.section.specular)};`)
    // light scattered inside the translucent cut tissue re-emerges from the face (cheap subsurface term)
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * ${glf(SECTION_GLOW)};`)
    shader.fragmentShader = f
  }
  m.customProgramCacheKey = () => 'sdaSection|full'
  return m
}

/** createSectionGlassMaterial(ctx) — the Glass-mode shell for faces and cap (§5.7, render-tech §3.4). */
export function createSectionGlassMaterial(ctx) {
  const fs = prelude({ stage: 'fragment', section: 'lite' })
  const m = new ShaderMaterial({
    uniforms: {},
    vertexShader: /* glsl */ `
varying vec3 vSdaWorld;
varying vec3 vSdaN;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vSdaWorld = wp.xyz;
  vSdaN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,
    fragmentShader: /* glsl */ `
#include <common>
${fs}
uniform vec3 uSdaTint;
varying vec3 vSdaWorld;
varying vec3 vSdaN;
void main() {
  vec3 p = vSdaWorld;
  vec4 mt = texelFetch(uStateTex, ivec2(${ROW5.MICROTOME}, 5), 0);
  if (mt.z > 0.5 && (mt.x > 0.5 ? p.y : p.x) < mt.y - 2e-5) discard;
  ZoneF f = sd_sampleZones(p.xy);
  LayerStack s = sd_layers(p.xy, f);
  if (p.z > s.filmTop + sda_crustUm(p.xy, f) / 1000.0) discard;
  float px = 0.5 * (length(dFdx(p)) + length(dFdy(p)));
  float r;
  vec3 lc = sda_layerColour(sd_layerAt(p, s), p, s, f, px, r);
  vec3 v = normalize(cameraPosition - p);
  float fr = pow(1.0 - clamp(abs(dot(normalize(vSdaN), v)), 0.0, 1.0), ${glf(STYLE.glass.fresnelPower)});
  float a = mix(${glf(STYLE.glass.opacityFacing)}, ${glf(STYLE.glass.opacityGrazing)}, fr);
  gl_FragColor = vec4(mix(uSdaTint, lc, ${glf(STYLE.glass.layerTint)}), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  })
  bindUniforms(m, ctx, { uSdaTint: { value: new Color(STYLE.glass.tint) } })
  m.customProgramCacheKey = () => 'sdaSectionGlass'
  return m
}
