// The Text Mode film's one full-screen look (?world=textmode): the picture as
// a CRT shows it. Same signatures as post.js (buildPost, registrationAt), so
// film.js swaps one for the other.
//
//   1. the scene is drawn into a multisampled linear (half-float) target
//      (cast tone-mapped as in the default film; the city's palette exact);
//   2. phosphor bloom: three's UnrealBloomPass run on that target (glyphs and
//      the red accent glow; the take's 0.45 / 0.35 / threshold 1.0, so only
//      the boosted inks — cursors, the accent — bloom hard);
//   3. the tube: slight barrel curvature with a black bezel, a hair of
//      chromatic spread toward the edges, scanlines locked to the frame's
//      rows (1080p-relative, so stills match the film), a faint RGB phosphor
//      mask, vignette, then linear -> sRGB.
//
// The blinking cursors are the city's (world/tm/kit.js TU.uBlink, from
// state.t). The overlay's registration events (snaps/wipes, built from the
// script) become a CRT's equivalents: a wipe is a horizontal-hold roll that
// settles; a snap is a brief brightness "thump". Pure functions of t.
import * as THREE from 'three'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 res;       // drawing-buffer size, px
uniform float curve;    // barrel strength
uniform float scan;     // scanline depth
uniform float mask;     // phosphor mask depth
uniform float vignette;
uniform float roll;     // horizontal-hold roll, px at 1080p (from a wipe)
uniform float thump;    // brightness pulse (from a snap)
varying vec2 vUv;

vec3 toSRGB(vec3 c) {
  c = max(c, 0.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
void main() {
  float S = res.y / 1080.0;
  vec2 d = vUv - 0.5;
  // barrel: the tube bulges toward you; aspect-corrected
  vec2 da = d * vec2(res.x / res.y, 1.0);
  float r2 = dot(da, da);
  vec2 uv = 0.5 + d * (1.0 + curve * r2);
  // the roll: rows slide sideways, more at the top, as the hold catches
  uv.x += roll * S / res.x * (0.6 + 0.4 * sin(uv.y * 9.0));
  // the bezel
  vec2 e = smoothstep(vec2(0.0), vec2(1.5) / res, uv) * smoothstep(vec2(0.0), vec2(1.5) / res, 1.0 - uv);
  float inside = e.x * e.y;
  vec2 off = (uv - 0.5) * (0.0018 + 0.004 * r2);
  vec3 c;
  c.r = texture2D(tScene, uv + off).r;
  c.g = texture2D(tScene, uv).g;
  c.b = texture2D(tScene, uv - off).b;
  // scanlines: one dark gap every 3 px at 1080p
  float py = uv.y * res.y / S;
  float line = 0.5 + 0.5 * cos(py * 6.2831853 / 3.0);
  c *= mix(1.0, 0.8 + 0.2 * line, scan);
  // aperture-grille mask: faint RGB stripes, 3 px at 1080p
  float px = gl_FragCoord.x / max(S, 0.5);
  float k = mod(floor(px), 3.0);
  vec3 m = vec3(k == 0.0 ? 1.0 : 0.82, k == 1.0 ? 1.0 : 0.82, k == 2.0 ? 1.0 : 0.82);
  c *= mix(vec3(1.0), m, mask);
  c *= 1.0 + thump;
  // vignette into the glass
  c *= 1.0 - vignette * smoothstep(0.18, 0.62, r2);
  gl_FragColor = vec4(toSRGB(c) * inside, 1.0);
}`

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// { x: roll px, y: 0, k: thump } from the overlay's events at t
export function registrationAt(events, t) {
  let roll = 0
  let thump = 0
  for (const e of events || []) {
    if (e.kind === 'snap') {
      const u = (t - e.at) / 0.18
      if (u >= 0 && u < 1) thump = Math.max(thump, 0.22 * (1 - smooth(u)))
    } else if (e.kind === 'wipe') {
      const u = (t - e.at) / e.dur
      if (u >= 0 && u < 1) roll = (1 - smooth(u)) * 26 * (e.dir || 1) * Math.cos(u * 9.0)
    }
  }
  return { x: roll, y: 0, k: thump, t }
}

export function buildPost(renderer, { enabled = true } = {}) {
  const size = new THREE.Vector2()
  renderer.getDrawingBufferSize(size)
  const rt = new THREE.WebGLRenderTarget(Math.max(1, size.x), Math.max(1, size.y), {
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
    type: THREE.HalfFloatType,
    depthBuffer: true,
  })
  // Treat the target like the screen for tone mapping (as post.js does): the
  // toon-lit cast keeps film.js's filmic curve and lands in 0..1, while the
  // city's cell materials (toneMapped: false) keep the exact palette and their
  // HDR boosts (cursors x1.6, the red accent x4.6+) for the bloom to find.
  // The texture is linear-sRGB, so the target stays linear; the tube
  // pass encodes sRGB.
  rt.isXRRenderTarget = true
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace
  rt.texture.generateMipmaps = false
  rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter
  // the take's bloom (strength, radius, threshold)
  const bloom = new UnrealBloomPass(new THREE.Vector2(Math.max(1, size.x), Math.max(1, size.y)), 0.5, 0.35, 0.92)
  const uniforms = {
    tScene: { value: rt.texture },
    res: { value: new THREE.Vector2(size.x, size.y) },
    curve: { value: 0.035 },
    scan: { value: 0.85 },
    mask: { value: 0.35 },
    vignette: { value: 0.55 },
    roll: { value: 0 },
    thump: { value: 0 },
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
      rt.setSize(Math.max(1, size.x), Math.max(1, size.y))
      bloom.setSize(Math.max(1, size.x), Math.max(1, size.y))
      uniforms.res.value.set(size.x, size.y)
    },
    render(scene, camera, reg) {
      if (!api.enabled) {
        renderer.setRenderTarget(null)
        renderer.render(scene, camera)
        return
      }
      renderer.setRenderTarget(rt)
      renderer.clear()
      renderer.render(scene, camera)
      // phosphor bloom, added back into the scene target
      const auto = renderer.autoClear
      bloom.render(renderer, null, rt, 0, false)
      renderer.autoClear = auto
      uniforms.roll.value = reg?.x || 0
      uniforms.thump.value = reg?.k || 0
      renderer.setRenderTarget(null)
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
