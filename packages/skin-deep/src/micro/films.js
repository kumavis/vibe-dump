// src/micro/films.js — WP4. Surface films at SC zoom (SPEC §5.7: films are clearcoat on the skin material at L0/L1
// and geometry ONLY at cell zoom, so there is never a 3 um shell over the 10 mm block at macro distance).
// A translucent sheet at the live film top (`sd_layers().filmTop`: mix(dryUm, wetUm, wet) per zone, pooled thin on
// ridges and thick in furrows, §5.3.3) over a patch of 3 H around the main target, shaded by film.kind:
// soap / syndet lather (micro-bubbles), humectant cream (glycerin dots), occlusive (petrolatum, glossy), ceramide
// (lipid lamellae sheen), sunscreen (dense filter particles). True thickness (e.g. 20 um wet at 2 mg/cm^2).

import { ShaderMaterial, Mesh, PlaneGeometry, DoubleSide, Vector3 } from 'three'
import { LOD } from '../core/contract.js'
import { ZONEF_MACROS as M } from '../core/pack.js'
import { CORE_CHUNKS } from './material.js'
import { lin, v3, alphaOf } from './colors.js'

const VS = /* glsl */ `
uniform vec3 uFilmPatch; // centre x, y, side (mm)
varying float vFilm;     // local film thickness (um)
varying float vKind;
varying float vWet;
varying float vSpf;
varying vec2 vXY;
varying vec3 vN;
void main() {
  vec2 xy = clamp(uFilmPatch.xy + position.xy * uFilmPatch.z, vec2(-5.0), vec2(5.0));
  ZoneF f = sd_sampleZones(xy);
  LayerStack s = sd_layers(xy, f);
  vFilm = (s.filmTop - s.zTop) * 1000.0;
  vKind = ${M['surface.film.kind']}(f);
  vWet = ${M['surface.film.wet']}(f);
  vSpf = ${M['surface.film.spf']}(f);
  vXY = xy;
  // normal from neighbouring film heights (finite difference, 2 um)
  float e = 0.002;
  vec2 px = xy + vec2(e, 0.0);
  vec2 py = xy + vec2(0.0, e);
  float hx = sd_layers(px, sd_sampleZones(px)).filmTop;
  float hy = sd_layers(py, sd_sampleZones(py)).filmTop;
  vN = normalize(vec3(-(hx - s.filmTop) / e, -(hy - s.filmTop) / e, 1.0));
  vec3 world = vec3(xy, vFilm > 0.05 ? s.filmTop : s.zTop - 1.0);
  vec4 mvPosition = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}
`
const FS = /* glsl */ `
varying float vFilm;
varying float vKind;
varying float vWet;
varying float vSpf;
varying vec2 vXY;
varying vec3 vN;
float fh(vec2 q, uint salt) { ivec2 i = ivec2(floor(q)); return sd_hash01(uvec3(uint(i.x), uint(i.y), salt)); }
void main() {
  #include <clipping_planes_fragment>
  int kind = int(vKind + 0.5);
  if (kind == 0 || vFilm < 0.05) discard;
  vec3 col = ${v3(lin('filmLather'))};
  float a = ${alphaOf('filmLather')};
  if (kind == 3) { col = ${v3(lin('filmHumectant'))}; a = ${alphaOf('filmHumectant')}; }
  else if (kind == 4) { col = ${v3(lin('filmOcclusive'))}; a = ${alphaOf('filmOcclusive')}; }
  else if (kind == 5) { col = ${v3(lin('filmCeramide'))}; a = ${alphaOf('filmCeramide')}; }
  else if (kind == 6) { col = ${v3(lin('filmSunscreen'))}; a = ${alphaOf('filmSunscreen')}; }
  vec2 q = vXY * 1000.0; // um
  if (kind == 1 || kind == 2) {
    // lather: packed micro-bubbles (rims bright, centres clear), bubble size tracks the film thickness
    float bs = clamp(vFilm * 0.6, 4.0, 25.0);
    vec2 g = q / bs;
    vec2 c = floor(g) + 0.5 + (vec2(fh(floor(g), 61u), fh(floor(g), 62u)) - 0.5) * 0.5;
    float d = length(g - c);
    a = mix(0.12, 0.6, smoothstep(0.32, 0.45, d) * (1.0 - smoothstep(0.45, 0.55, d)));
  } else if (kind == 6) {
    // sunscreen: dense filter particles (mineral filters scatter ~1 in 20 photons, absorb most)
    // filter particles (round agglomerates, symbolic size); their load follows the SPF
    float sp = step(1.0 - clamp(0.06 + 0.006 * vSpf, 0.0, 0.7), fh(q / 1.2, 63u)) * (1.0 - smoothstep(0.28, 0.4, length(fract(q / 1.2) - 0.5)));
    col = mix(col, vec3(1.0), 0.5 * sp);
    a = clamp(a + 0.4 * sp + 0.02 * vFilm, 0.0, 0.85);
  } else if (kind == 3) {
    float dot1 = step(0.9, fh(q / 2.0, 64u)) * (1.0 - vWet);
    col = mix(col, vec3(1.0), 0.4 * dot1);
  }
  vec3 N = normalize(vN);
  vec3 L = normalize(vec3(0.62, 0.18, 0.76));
  float spec = pow(max(0.0, N.z), 30.0) * (0.15 + 0.5 * vWet);
  col = col * (0.55 + 0.45 * max(0.0, dot(N, L))) + spec;
  gl_FragColor = vec4(col, clamp(a, 0.05, 0.85));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createFilms(ctx) {
  const uPatch = { value: new Vector3(0, 0, 0.3) }
  const material = new ShaderMaterial({
    name: 'sdm-film',
    uniforms: { ...ctx.uniforms, uFilmPatch: uPatch },
    vertexShader: [...CORE_CHUNKS, '#include <common>', '#include <clipping_planes_pars_vertex>', VS].join('\n'),
    fragmentShader: [CORE_CHUNKS[0], CORE_CHUNKS[1], CORE_CHUNKS[6], '#include <common>', '#include <clipping_planes_pars_fragment>', FS].join('\n'),
    transparent: true,
    depthWrite: false,
    clipping: true,
    side: DoubleSide,
  })
  material.clippingPlanes = ctx.clipPlanes ?? null
  material.customProgramCacheKey = () => 'sdm-film|v1'
  ctx.lod.register(material, 2)
  const segs = ctx.tier >= 1 ? 128 : 64
  const mesh = new Mesh(new PlaneGeometry(1, 1, segs, segs), material)
  mesh.name = 'micro-film'
  mesh.frustumCulled = false
  mesh.renderOrder = 8
  mesh.layers.set(LOD.L2)
  // in the scene from boot at every tier, so the warm-up compiles its (small) program: a scenario that brings a film
  // must not compile anything (smoke: 0 recompiles on scenario change). Without a film it draws an empty range
  // (the program stays bound and cached; nothing is rasterised).
  ctx.scene.add(mesh)
  mesh.geometry.setDrawRange(0, 0)
  let anyFilm = false
  let lastCentre = [Infinity, Infinity, Infinity] // forces the first recentre
  const recentre = () => {
    const vp = ctx.viewports?.main
    if (!vp) return
    const t = vp.target
    const side = 3 * vp.H
    if (Math.abs(t[0] - lastCentre[0]) > 0.25 * vp.H || Math.abs(t[1] - lastCentre[1]) > 0.25 * vp.H || Math.abs(side - lastCentre[2]) > 0.2 * side) {
      uPatch.value.set(t[0], t[1], side)
      lastCentre = [t[0], t[1], side]
    }
  }
  return {
    update(state) {
      anyFilm = state.zones.some((z) => z.fields.surface.film.kind !== 'none')
      mesh.geometry.setDrawRange(0, anyFilm ? Infinity : 0)
    },
    onView: recentre,
    frame: recentre,
    mesh,
  }
}
