// src/core/selftest.js — WP1. __skin.selfTest() (SPEC §5.3, WP1 acceptance 2): the GLSL twins evaluated on the
// GPU at 256 points (render to an RGBA32F target + synchronous readRenderTargetPixels) and compared with the JS
// twins, <= 1e-4 mm, for sd_layers, sd_sampleZones, sd_woundCavity, sd_follicleBumps and sd_tissueToWorld.
// Uses its own rich test state (zones of every profile, film pooling, goosebumps, dermal elevation, a wound with
// fills) in private textures, so it never touches the live uStateTex. Without EXT_color_buffer_float the result
// is 'skipped', never 'passed'. Runs only on request (it compiles one extra program).

import {
  ShaderMaterial, Mesh, BufferGeometry, Float32BufferAttribute, Scene, OrthographicCamera, WebGLRenderTarget,
  FloatType, RGBAFormat, NearestFilter, DataTexture, Vector3,
} from 'three'
import { UNIFORMS_GLSL } from './glsl/uniforms.glsl.js'
import { HASH_GLSL, glf } from './glsl/hash.glsl.js'
import { ZONES_GLSL } from './glsl/zones.glsl.js'
import { LAYERS_GLSL } from './glsl/layers.glsl.js'
import { WOUND_GLSL } from './glsl/wound.glsl.js'
import { TISSUE_GLSL } from './glsl/tissue.glsl.js'
import { DITHER_GLSL } from './glsl/dither.glsl.js'
import { baselineState, addZone, finalizeState, packState } from './state.js'
import { STATE_TEX_W, STATE_TEX_H, LAYOUT_TEX_W, LAYOUT_TEX_H, ZONEF_SLOTS, ZONEF_FLOATS, PACK, texelSlot, packLayout } from './pack.js'
import { sampleTissue, sampleZonesPacked } from './zones.js'
import { layerStackF } from './layers.js'
import { woundCavity } from './wound.js'
import { follicleBumps, tissueToWorld } from './tissue.js'
import { mulberry32 } from './rng.js'
import { getLayout } from './layout.js'

const N = 256
const TOL_MM = 1e-4
const S_TEX = 0.37 // tissue s used for sd_tissueToWorld

function testState() {
  const s = baselineState({ hypodermisMm: 5 })
  s.wound = { kind: 'laceration', a: [-5.5, 0.3], b: [5.5, 1.1], depthMm: 1.2, widthMm: 0.3, gapeMm: 1.2, profile: 'U' }
  Object.assign(s.zones[0].fields.wound, { gape: 1, clot: 0.6, granulation: 0.3, reepi: 0.4, crust: 1, crustUm: 60, retract: 0.2, islandMm: 0.25 })
  s.zones[0].fields.hair.apm = 0.4
  const z1 = addZone(s, { id: 'Z1', mask: { kind: 'half', axis: 'x', sign: -1, offset: 0.5 }, feather: 0.3, profile: 'plateau' })
  Object.assign(z1.fields.epi, { viableUm: 110, granularLayers: 1.5 })
  Object.assign(z1.fields.dej, { halfAmpUm: 60, regularity: 0.6 })
  z1.fields.sc.thicknessUm = 30
  z1.fields.dermis.edema = 0.5
  Object.assign(z1.fields.surface.film, { kind: 'sunscreen', wetUm: 20, dryUm: 8, wet: 0.6, pooling: 0.7 })
  const z2 = addZone(s, { id: 'Z2', mask: { kind: 'blob', c: [2.5, 0.6], r: 1.6, irregularity: 0.3, seed: 11 }, feather: 0.4, profile: 'dome' })
  z2.fields.surface.extraElevUm = 200
  z2.fields.surface.elevDermal = 1
  z2.fields.dej.flatten = 0.5
  const z3 = addZone(s, { id: 'Z3', mask: { kind: 'follicles', ids: ['F01', 'F05', 'F12'], r: 1.2 }, feather: 0.3, profile: 'dome' })
  z3.fields.surface.extraElevUm = 150
  z3.fields.surface.elevDermal = 0.6
  z3.fields.hair.apm = 1
  // LR-1 subepidermal blister cleft (cryo blister) and LR-2 regeneration raising the wound floor
  const z4 = addZone(s, { id: 'Z4', mask: { kind: 'disc', c: [-2.6, -2.4], r: 1.5 }, feather: 0.4, profile: 'dome' })
  Object.assign(z4.fields.surface, { extraElevUm: 300, elevDermal: 0.2, elevBlister: 0.7 })
  z4.fields.wound.regen = 0.4
  return finalizeState(s)
}

const VS = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`
const FS = /* glsl */ `
precision highp float;
precision highp int;
${UNIFORMS_GLSL}
${HASH_GLSL}
${ZONES_GLSL}
${LAYERS_GLSL}
${WOUND_GLSL}
${TISSUE_GLSL}
${DITHER_GLSL}
uniform highp sampler2D uPoints;
uniform int uMode;
uniform int uSlot;
void main() {
  int i = int(gl_FragCoord.x);
  vec4 P = texelFetch(uPoints, ivec2(i, 0), 0);
  vec3 p = P.xyz;
  if (uMode == 1) { gl_FragColor = vec4(sd_surfaceHeight(p.xy), sd_follicleBumps(p.xy), sd_layers(p.xy, sd_sampleZones(p.xy)).dermTop, 0.0); return; }
  ZoneF f = sd_sampleZones(p.xy);
  if (uMode == 7) { gl_FragColor = f.v[uSlot]; return; }
  LayerStack s = sd_layers(p.xy, f);
  if (uMode == 2) gl_FragColor = vec4(s.zTop, s.filmTop, s.scBot, s.sgBot);
  else if (uMode == 3) gl_FragColor = vec4(s.sbTop, s.dej, s.dejMid, s.papBot);
  else if (uMode == 4) gl_FragColor = vec4(s.dermBot, s.satBot, s.sfBot, s.datBot);
  else if (uMode == 5) gl_FragColor = vec4(s.dfBot, float(sd_layerAt(p, s)), sd_woundCavity(p, sd_woundPathFields(p.xy)), float(sd_woundFill(p, f)));
  else gl_FragColor = vec4(sd_tissueToWorld(vec3(p.xy, ${glf(S_TEX)}), int(P.w + 0.5), f), 0.0);
}
`

function tex(data, w, h) {
  const t = new DataTexture(data, w, h, RGBAFormat, FloatType)
  t.minFilter = t.magFilter = NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

/** runSelfTest(renderer) -> { status: 'passed'|'failed'|'skipped', n, tol, worst: {name: mm}, reason? } */
export function runSelfTest(renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return { status: 'skipped', reason: 'EXT_color_buffer_float missing', n: 0, tol: TOL_MM }
  const state = testState()
  const layout = getLayout()
  const packed = packState(state)
  const g = mulberry32(4242)
  const pts = new Float32Array(N * 4)
  const list = []
  for (let i = 0; i < N; i++) {
    let x
    let y
    if (i < N / 2) {
      x = -5 + 10 * g()
      y = -5 + 10 * g()
    } else if (i < (3 * N) / 4) {
      const f = layout.follicles[i % 30]
      x = f.orifice[0] + (g() - 0.5) * 1.2
      y = f.orifice[1] + (g() - 0.5) * 1.2
    } else {
      x = -4.9 + 9.8 * g()
      y = 0.3 + 0.8 * ((x + 5.5) / 11) + (g() - 0.5) * 1.6 // around the wound path
    }
    const st = layerStackF(x, y, sampleTissue(state, x, y), state)
    const z = st.zTop + 0.02 - g() * (i % 3 === 0 ? 9 : 1.4)
    const layer = 2 + (i % 12) // SC .. BLISTER
    pts.set([x, y, z, layer], i * 4)
    list.push([x, y, z, layer])
  }
  const uniforms = {
    uStateTex: { value: tex(packed, STATE_TEX_W, STATE_TEX_H) },
    uLayoutTex: { value: tex(packLayout(layout), LAYOUT_TEX_W, LAYOUT_TEX_H) },
    uCapsuleTex: { value: tex(new Float32Array(4), 1, 1) },
    uCapsuleGrid: { value: tex(new Float32Array([-1, -1, -1, -1]), 1, 1) },
    uTime: { value: 0 }, uAnimT: { value: 0 }, uMmPerPx: { value: 0.01 }, uViewH: { value: 1 },
    uPalette: { value: 0 }, uGlass: { value: 0 }, uTier: { value: 0 }, uCameraPosLocal: { value: new Vector3() },
    uPoints: { value: tex(pts, N, 1) }, uMode: { value: 1 }, uSlot: { value: 0 },
  }
  const mat = new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms, depthTest: false, depthWrite: false, toneMapped: false })
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const mesh = new Mesh(geo, mat)
  mesh.frustumCulled = false
  const scene = new Scene()
  scene.add(mesh)
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const rt = new WebGLRenderTarget(N, 1, { type: FloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false })
  const prevRT = renderer.getRenderTarget()
  const prevScissor = renderer.getScissorTest()
  const out = {}
  const run = (mode, slot = 0) => {
    uniforms.uMode.value = mode
    uniforms.uSlot.value = slot
    renderer.setRenderTarget(rt)
    renderer.setScissorTest(false)
    renderer.render(scene, cam)
    const px = new Float32Array(N * 4)
    renderer.readRenderTargetPixels(rt, 0, 0, N, 1, px)
    return px
  }
  try {
    for (const m of [1, 2, 3, 4, 5, 6]) out[m] = run(m)
    out.slots = []
    for (let k = 0; k < ZONEF_SLOTS; k++) out.slots.push(run(7, k))
  } finally {
    renderer.setRenderTarget(prevRT)
    renderer.setScissorTest(prevScissor)
    rt.dispose()
    mat.dispose()
    geo.dispose()
    for (const k of ['uStateTex', 'uLayoutTex', 'uCapsuleTex', 'uCapsuleGrid', 'uPoints']) uniforms[k].value.dispose()
  }
  const worst = {}
  const note = (k, e) => (worst[k] = Math.max(worst[k] ?? 0, Number.isFinite(e) ? e : Infinity))
  const zf = new Float32Array(ZONEF_FLOATS)
  const packedF32 = packState(state)
  for (let i = 0; i < N; i++) {
    const [x, y, z, layer] = list[i]
    const f = sampleTissue(state, x, y)
    const st = layerStackF(x, y, f, state)
    const q = (m, c) => out[m][i * 4 + c]
    note('sd_follicleBumps', Math.abs(q(1, 1) - follicleBumps(x, y, state)) / 1000)
    ;[[2, ['zTop', 'filmTop', 'scBot', 'sgBot']], [3, ['sbTop', 'dej', 'dejMid', 'papBot']], [4, ['dermBot', 'satBot', 'sfBot', 'datBot']]].forEach(([m, ks]) =>
      ks.forEach((k, c) => note('sd_layers', Math.abs(q(m, c) - st[k]))),
    )
    note('sd_layers', Math.abs(q(5, 0) - st.dfBot))
    note('sd_layers', Math.abs(q(1, 2) - st.dermTop))
    note('sd_woundCavity', Math.abs(q(5, 2) - woundCavity(x, y, z, state)))
    note('sd_tissueToWorld', Math.abs(q(6, 2) - tissueToWorld([x, y, S_TEX], layer, f, state)[2]))
    sampleZonesPacked(packedF32, x, y, zf)
    for (const [path, texel, c] of PACK) {
      const k = texelSlot(texel)
      const scale = /Um$/.test(path) ? 1000 : 1 // um slots compared in mm, fractions as fractions
      note('sd_sampleZones', Math.abs(out.slots[k][i * 4 + c] - zf[k * 4 + c]) / scale)
    }
  }
  const max = Math.max(...Object.values(worst))
  return { status: max <= TOL_MM ? 'passed' : 'failed', n: N, tol: TOL_MM, worst, maxErrorMm: max }
}
