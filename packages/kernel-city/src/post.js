// The grade (design/CLOCKWORK.md §7): the scene is drawn linear and unclipped
// (HDR, half float, multisampled), the gas lamps, lit windows, enamel glow and
// the moon bloom, and one full-screen pass finishes the frame: ACES tone map
// at the look's exposure, a cool-shadow / warm-highlight split, a gentle
// vignette, fine film grain, and a faint lens fringe that "settles" at the
// reveal beats (the old pink plate's registration events now drive it).
//
//   buildPost(renderer, { enabled }) -> { enabled, uniforms, setSize(), render(scene, camera, reg), dispose() }
//   registrationAt(events, t) -> { x, y, k, t }   (unchanged signature; t is passed through for the grain)
//
// The look's exposure comes from scene.userData.grade.exposure (the city's
// sky.update writes it); otherwise 1.15. Everything is a pure function of the
// frame's state: the grain is seeded by state.t, never by the wall clock.
import * as THREE from 'three'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

const FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 res;        // drawing-buffer size, px
uniform vec2 fringe;     // lens fringe offset, px (from registrationAt)
uniform float exposure;
uniform float vignette;
uniform float grain;
uniform float seed;
uniform vec3 shadowTint;
uniform vec3 lightTint;
varying vec2 vUv;

vec3 gradeRRT(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 gradeACES(vec3 color) {
  const mat3 ACESInputMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 ACESOutputMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  color *= exposure / 0.6;
  color = ACESInputMat * color;
  color = gradeRRT(color);
  color = ACESOutputMat * color;
  return clamp(color, 0.0, 1.0);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), vec3(greaterThan(c, vec3(0.0031308))));
}
float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 d = vUv - 0.5;
  // the fringe grows toward the frame edge, red out and blue in
  vec2 f = fringe / res * (0.35 + 1.3 * dot(d, d));
  vec3 hdr;
  hdr.r = texture2D(tScene, vUv + f).r;
  hdr.g = texture2D(tScene, vUv).g;
  hdr.b = texture2D(tScene, vUv - f).b;
  vec3 col = gradeACES(hdr);
  // split tone in display space: cool the shadows, warm the highlights
  float L = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, col * shadowTint, (1.0 - smoothstep(0.0, 0.45, L)) * 0.5);
  col = mix(col, col * lightTint, smoothstep(0.5, 1.0, L) * 0.35);
  col = toSRGB(col);
  // vignette
  vec2 v = d * vec2(1.2, 1.0);
  col *= mix(1.0 - 0.38 * vignette, 1.0, smoothstep(0.85, 0.25, length(v)));
  // grain: fine, luminance-weighted, a new pattern every film frame
  vec2 px = floor(vUv * res);
  float n = h21(px + seed * 17.13) + h21(px * 1.7 + seed * 3.7) - 1.0;
  col += n * grain * (0.6 + 0.4 * (1.0 - L));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

// ------------------------------------------------------------------ registration
// Kept from the print era, the same events and the same curve: a slow 1-2 px
// drift, snapped into register at the reveal beats ('registration snap'), and
// wiped in from a long offset ('registration wipe'). The grade turns it into
// a faint chromatic fringe (scaled by FRINGE): the lens settling on the clue.
//   { kind: 'snap', at, until }    snaps to 0 at `at`, holds to `until`, drifts back
//   { kind: 'wipe', at, dur, until, dir }
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const RELEASE = 2.5
const FRINGE = 0.35

function snapK(e, t) {
  if (t < e.at - 0.35) return null
  if (t < e.at) return 1 + 0.9 * smooth((t - (e.at - 0.35)) / 0.35)
  if (t < e.at + 0.06) return 1.9 * (1 - (t - e.at) / 0.06) - 0.3 * ((t - e.at) / 0.06)
  if (t < e.at + 0.13) return -0.3 * (1 - (t - e.at - 0.06) / 0.07)
  if (t < e.until) return 0
  if (t < e.until + RELEASE) return smooth((t - e.until) / RELEASE)
  return null
}

export function registrationAt(events, t) {
  const a = 0.6 + 0.9 * Math.sin(t * 0.083) + 0.35 * Math.sin(t * 0.21 + 1.7)
  const len = 1.5 + 0.5 * Math.sin(t * 0.37 + 0.4)
  let k = 1
  let sx = 0
  let sy = 0
  for (const e of events || []) {
    if (e.kind === 'snap') {
      const v = snapK(e, t)
      if (v != null) k = v
    } else if (e.kind === 'wipe') {
      if (t < e.at || t > e.until + RELEASE) continue
      const u = (t - e.at) / e.dur
      if (u < 1) {
        const s = (1 - smooth(u)) * 14
        sx = s * (e.dir || 1)
        sy = s * 0.35
        k = 0
      } else k = t < e.until ? 0 : smooth((t - e.until) / RELEASE)
    }
  }
  return { x: Math.cos(a) * len * k + sx, y: Math.sin(a) * len * k + sy, k, t }
}

// ------------------------------------------------------------------ the pass
export function buildPost(renderer, { enabled = true } = {}) {
  const size = new THREE.Vector2()
  renderer.getDrawingBufferSize(size)
  const W = () => Math.max(1, size.x)
  const H = () => Math.max(1, size.y)
  const rt = new THREE.WebGLRenderTarget(W(), H(), {
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
    type: THREE.HalfFloatType,
    depthBuffer: true,
  })
  rt.texture.generateMipmaps = false
  rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter
  // strength, radius, threshold (linear HDR, above paper white): gas, lit glass, glowing enamel, the moon
  const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.5, 0.5, 1.05)

  const uniforms = {
    tScene: { value: rt.texture },
    res: { value: new THREE.Vector2(W(), H()) },
    fringe: { value: new THREE.Vector2() },
    exposure: { value: 1.15 },
    vignette: { value: 1 },
    grain: { value: 0.022 },
    seed: { value: 0 },
    shadowTint: { value: new THREE.Vector3(0.86, 0.94, 1.12) },
    lightTint: { value: new THREE.Vector3(1.08, 1.0, 0.88) },
  }
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false, toneMapped: false })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  const post = new THREE.Scene()
  post.add(quad)
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const api = {
    enabled,
    uniforms,
    bloom,
    setSize() {
      renderer.getDrawingBufferSize(size)
      rt.setSize(W(), H())
      bloom.setSize(W(), H())
      uniforms.res.value.set(W(), H())
    },
    // reg: registrationAt(...) (its x, y in px at 1080p and its t)
    render(scene, camera, reg) {
      if (!api.enabled) {
        renderer.setRenderTarget(null)
        renderer.toneMappingExposure = scene.userData?.grade?.exposure ?? 1.15
        renderer.render(scene, camera)
        return
      }
      renderer.setRenderTarget(rt)
      renderer.clear()
      renderer.render(scene, camera)
      // bloom adds itself onto the scene target
      const auto = renderer.autoClear
      renderer.autoClear = false
      bloom.render(renderer, null, rt, 0, false)
      renderer.autoClear = auto
      renderer.setRenderTarget(null)
      const S = size.y / 1080
      uniforms.fringe.value.set((reg?.x || 0) * S * FRINGE, (reg?.y || 0) * S * FRINGE)
      uniforms.exposure.value = scene.userData?.grade?.exposure ?? 1.15
      uniforms.seed.value = Math.floor((reg?.t || 0) * 24) % 997
      renderer.render(post, cam)
    },
    dispose() {
      rt.dispose()
      bloom.dispose()
      mat.dispose()
      quad.geometry.dispose()
    },
  }
  return api
}
