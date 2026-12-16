// The board's lens (?world=board; design/BOARD.md §3): Motherboard Town's
// macro photography, restrained. The scene in HDR with its depth; a gentle
// depth falloff on close-ups only; soft bloom on the LEDs only; a light
// vignette; almost no grain; ACES tone map. No chromatic aberration, no
// registration fringe. Wides read crisply.
//
//   buildPost(renderer, { enabled }) -> { enabled, uniforms, bloom, setSize(), render(scene, camera, reg), dispose() }
//   registrationAt(events, t) -> { x: 0, y: 0, k: 0, t }   (post.js's signature; the board has no fringe)
//
// The lens focuses itself: the depth pass reads the scene depth round the
// frame centre (the subject: the director frames it there) and opens the
// aperture only when that is close; only what lies behind the focus softens
// (nearer stays sharp). focus <= 9 m: full falloff (strength 0.9, at most 4 px
// of blur at 720p); 18 m and beyond (every wide and
// establishing shot): none, and the pass returns the frame untouched.
// scene.userData.boardLens = { focus, aperture } overrides it for a shot.
// Exposure: scene.userData.boardGrade?.exposure, else 1.15 (the pcb take's).
// Deterministic: the grain is seeded by the frame's t, never the wall clock.
import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export const LENS = { near: 9, far: 18, strength: 0.9, maxBlur: 4, bloom: 0.33, bloomRadius: 0.45, threshold: 5, vignette: 0.16, grain: 0.006, exposure: 1.15 }

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const DOF = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 res;
uniform float near, far, maxBlur, fNear, fFar, strength, fixFocus, fixAperture;
varying vec2 vUv;
float lin(float d) { float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  // autofocus: the nearest of five taps round the frame centre
  float focus = fixFocus;
  if (focus <= 0.0) {
    focus = lin(texture2D(tDepth, vec2(0.5)).x);
    focus = min(focus, lin(texture2D(tDepth, vec2(0.46, 0.5)).x));
    focus = min(focus, lin(texture2D(tDepth, vec2(0.54, 0.5)).x));
    focus = min(focus, lin(texture2D(tDepth, vec2(0.5, 0.44)).x));
    focus = min(focus, lin(texture2D(tDepth, vec2(0.5, 0.56)).x));
  }
  float aperture = fixAperture >= 0.0 ? fixAperture : strength * (1.0 - smoothstep(fNear, fFar, focus));
  vec4 base = texture2D(tColor, vUv);
  // one bad pixel (NaN, Inf) would bloom over the whole frame: keep the HDR finite
  base.rgb = clamp(base.rgb, 0.0, 64.0);
  if (any(isnan(base.rgb))) base.rgb = vec3(0.0);
  if (aperture < 0.01) { gl_FragColor = base; return; }
  float S = res.y / 720.0;
  float zc = lin(texture2D(tDepth, vUv).x);
  // circle of confusion in px: grows with the relative defocus BEHIND the focus,
  // capped at maxBlur. Nearer than the focus stays sharp: the subject the taps
  // missed (a figure off-centre, an over-the-shoulder speaker, a held card, a
  // sign in front of the street the centre lands on) is never the blurred thing.
  float cc = clamp(aperture * 6.0 * max(zc - focus, 0.0) / max(zc, 0.01), 0.0, maxBlur) * S;
  if (cc < 0.6) { gl_FragColor = base; return; }
  vec3 sum = base.rgb; float wsum = 1.0;
  float rot = h21(gl_FragCoord.xy) * 6.2831;
  const int N = 24;
  for (int i = 0; i < N; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / float(N)) * cc;
    float a = fi * 2.39996 + rot;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
    // never pull a sharp foreground over the blurred background
    float zs = lin(texture2D(tDepth, uv).x);
    float w = zs < zc - 0.5 ? 0.0 : 1.0;
    sum += clamp(texture2D(tColor, uv).rgb, 0.0, 64.0) * w; wsum += w;
  }
  vec3 o = sum / wsum;
  if (any(isnan(o))) o = base.rgb;
  gl_FragColor = vec4(o, 1.0);
}`

const FIN = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 res;
uniform float vignette, grain, seed;
varying vec2 vUv;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 d = vUv - 0.5;
  vec3 c = texture2D(tColor, vUv).rgb;
  float asp = res.x / res.y;
  c *= 1.0 - vignette * smoothstep(0.15, 0.85, length(d * vec2(asp, 1.0)) / asp * 1.6);
  vec2 px = floor(vUv * res);
  float n = h21(px + seed * 17.13) + h21(px * 1.7 + seed * 3.7) - 1.0;
  c *= 1.0 + n * grain;
  gl_FragColor = vec4(c, 1.0);
}`

export function registrationAt(events, t) {
  return { x: 0, y: 0, k: 0, t }
}

export function buildPost(renderer, { enabled = true } = {}) {
  // ?boardpost=nodof,nobloom (debug: skip a pass)
  const DBG = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('boardpost') || '' : ''
  const size = new THREE.Vector2()
  renderer.getDrawingBufferSize(size)
  const W = () => Math.max(1, size.x)
  const H = () => Math.max(1, size.y)
  const rtScene = new THREE.WebGLRenderTarget(W(), H(), { type: THREE.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? 4 : 0 })
  rtScene.depthTexture = new THREE.DepthTexture(W(), H())
  rtScene.depthTexture.type = THREE.UnsignedIntType
  const rtA = new THREE.WebGLRenderTarget(W(), H(), { type: THREE.HalfFloatType })
  const rtB = new THREE.WebGLRenderTarget(W(), H(), { type: THREE.HalfFloatType })
  const dof = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: rtScene.texture },
        tDepth: { value: rtScene.depthTexture },
        res: { value: new THREE.Vector2(W(), H()) },
        near: { value: 0.1 },
        far: { value: 4000 },
        maxBlur: { value: LENS.maxBlur },
        fNear: { value: LENS.near },
        fFar: { value: LENS.far },
        strength: { value: LENS.strength },
        fixFocus: { value: -1 },
        fixAperture: { value: -1 },
      },
      vertexShader: VERT,
      fragmentShader: DOF,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const uniforms = {
    tColor: { value: rtA.texture },
    res: { value: new THREE.Vector2(W(), H()) },
    vignette: { value: LENS.vignette },
    grain: { value: LENS.grain },
    seed: { value: 0 },
  }
  const fin = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FIN, depthTest: false, depthWrite: false }))
  // strength, radius, threshold (linear HDR): weld tips and the hottest LEDs; never the white
  // paper, and never the softbox's mirror image in the gold (at 1.8 the lift-head gangplanks
  // bloomed over the cast and their tickets: failed_save, newsstand)
  const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), LENS.bloom, LENS.bloomRadius, LENS.threshold)
  const copy = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tColor: { value: null } }, vertexShader: VERT, fragmentShader: 'uniform sampler2D tColor; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tColor, vUv); }', depthTest: false, depthWrite: false }))
  const output = new OutputPass()
  output.renderToScreen = true

  const api = {
    enabled,
    uniforms,
    dofUniforms: dof.material.uniforms,
    bloom,
    setSize() {
      renderer.getDrawingBufferSize(size)
      rtScene.setSize(W(), H())
      rtA.setSize(W(), H())
      rtB.setSize(W(), H())
      dof.material.uniforms.res.value.set(W(), H())
      uniforms.res.value.set(W(), H())
      bloom.setSize(W(), H())
      output.setSize(W(), H())
    },
    render(scene, camera, reg) {
      const exposure = scene.userData?.boardGrade?.exposure ?? LENS.exposure
      if (!api.enabled) {
        renderer.setRenderTarget(null)
        renderer.toneMappingExposure = exposure
        renderer.render(scene, camera)
        return
      }
      renderer.setRenderTarget(rtScene)
      renderer.clear()
      renderer.render(scene, camera)
      const u = dof.material.uniforms
      u.near.value = camera.near
      u.far.value = camera.far
      const lens = scene.userData?.boardLens
      u.fixFocus.value = lens?.focus ?? -1
      u.fixAperture.value = lens?.aperture ?? -1
      renderer.setRenderTarget(rtA)
      if (DBG.includes('nodof')) {
        renderer.setRenderTarget(null)
        copy.material.uniforms.tColor.value = rtScene.texture
        renderer.setRenderTarget(rtA)
        copy.render(renderer)
      } else dof.render(renderer)
      if (!DBG.includes('nobloom')) bloom.render(renderer, null, rtA, 0, false)
      uniforms.seed.value = Math.floor((reg?.t || 0) * 24) % 997
      renderer.setRenderTarget(rtB)
      fin.render(renderer)
      renderer.toneMappingExposure = exposure
      output.render(renderer, null, rtB)
      renderer.setRenderTarget(null)
    },
    dispose() {
      rtScene.dispose()
      rtA.dispose()
      rtB.dispose()
      bloom.dispose()
      output.dispose?.()
    },
  }
  return api
}
