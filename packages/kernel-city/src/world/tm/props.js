// Text Mode film city: the director's own props through the console.
//
//   K.onSync(consoleProps(scene))   (tm/city.js)
//
// The director (direct/kit.js and the scenes) makes its props in the default
// film's paper language: cream cards with navy Courier (tickets, telegrams,
// the errno slips), pink and cream tapes, pink fd strings, scene canvases (the
// SigCgt sheet, the SIGNALS manual, Rota's 20 -> 31 board) and the
// not_its_name section tint (navy hatching on cream). Those files are not
// ours, so this restyles their output instead, in place, once per material:
//
//   · every material under 'director-props' with a colour or a map snaps its
//     base colour (after map and vertex colour) to the VGA palette: the
//     paper inks to their console partners, luminance kept (cream/white ->
//     W, navy -> k, pink -> R, mustard -> Y, teal -> c ...), no antialiasing
//     left between them, never tone mapped, at the cast's 0.86 gain so a
//     white card sits under the CRT bloom. Lighting still applies after, so
//     a lit prop keeps its faces;
//   · the section tint's quad prints the replay as a dim phosphor screen
//     (black / blue / cyan / bright cyan by luminance on a scanline, with
//     the pink and mustard still printing through as R and Y), and its inset
//     takes a console frame.
//
// The kit rewrites material.map / .color / .opacity every frame; none of that
// is touched, only the shader is patched, so it keeps working. Deterministic:
// no clock, no state of its own beyond the set of patched materials.
import * as THREE from 'three'
import { VGA } from './kit.js'

// paper ink -> console ink (sRGB hex -> VGA key)
const MAP = [
  ['#F2E8D5', 'W'], // paper
  ['#FBF7EE', 'W'], // white
  ['#E9DCC2', 'w'], // strata
  ['#FFC2D1', 'W'], // pink pale (tapes)
  ['#1F2A44', 'k'], // navy
  ['#1B2140', 'k'], // night
  ['#2A2A33', 'k'], // bedrock
  ['#5B6684', 'K'], // navy light
  ['#FF4F7B', 'R'], // pink
  ['#E7B03A', 'Y'], // mustard
  ['#0E9C9A', 'c'], // teal
  ['#0A6E6C', 'c'], // teal deep
  ['#FFFFFF', 'W'],
  ['#000000', 'k'],
  // the clockwork director palette (the hangup scene's cards, manual, errno slips)
  ['#B3161C', 'R'], // red: the circle round 4001, the 'caught' tick, underlines
  ['#1B2A4A', 'k'], // navy ink
  ['#ECE2C6', 'W'], // card
  ['#E2CF9A', 'w'], // buff
  ['#C8963E', 'y'], // brass
  ['#E6C27A', 'Y'], // gold
  ['#F2B24A', 'Y'], // highlight
  ['#163A2E', 'k'], // enamel green
  ['#4B5470', 'K'], // navy light
]
const N = MAP.length
// matched in sRGB (the diffuse colour is gamma-encoded in the shader first):
// in linear the dark inks crowd together and the reds fell to navy
const FROM = MAP.map(([h]) => new THREE.Color(h).convertLinearToSRGB())
const TO = MAP.map(([, k]) => VGA[k].clone())
// under the CRT post's bloom threshold (post-tm.js 0.92), as the cast's gain:
// a white card reads as paper, not a lamp
const GAIN = 0.86
const U = { uFromP: { value: FROM }, uToP: { value: TO } }

const QUANT = /* glsl */ `
  { float bd = 1e9; vec3 o = diffuseColor.rgb;
    vec3 lc = max(diffuseColor.rgb, vec3(0.0));
    vec3 sc = mix(lc * 12.92, 1.055 * pow(lc, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lc));
    for (int i = 0; i < ${N}; i++) { vec3 d = sc - uFromP[i]; float e = dot(d, d); if (e < bd) { bd = e; o = uToP[i]; } }
    diffuseColor.rgb = o * ${GAIN.toFixed(2)}; }`

function patch(m) {
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r)
    sh.uniforms.uFromP = U.uFromP
    sh.uniforms.uToP = U.uToP
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uFromP[${N}];\nuniform vec3 uToP[${N}];`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${QUANT}`)
  }
  const key = m.customProgramCacheKey?.bind(m)
  m.customProgramCacheKey = () => `tmProps2|${key ? key() : ''}`
  m.toneMapped = false
  m.needsUpdate = true
}

// ---------------------------------------------------------------- the section tint, as a phosphor replay
const TINT_TM = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 res;
varying vec2 vUv;
void main() {
  vec4 s = texture2D(tSrc, vUv);
  vec3 c = s.rgb * s.a;
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // one dark line in every 4 at 1080p: the replay is a dimmer, coarser screen
  float S = res.y / 1080.0;
  float line = step(0.75, fract(vUv.y * res.y / (4.0 * S)));
  vec3 col = L > 0.62 ? vec3(0.333, 1.0, 1.0) : L > 0.34 ? vec3(0.0, 0.667, 0.667) : L > 0.12 ? vec3(0.0, 0.0, 0.667) : vec3(0.0);
  // the pink plate and the mustard lamps print through, as the console's red and yellow
  float pk = clamp(((c.r - c.g) - max(0.0, c.g - c.b) * 0.9) / 0.5, 0.0, 1.0);
  float mu = clamp((min(c.r, c.g) - c.b - 0.22) * 3.0, 0.0, 1.0) * step(0.5, c.r);
  col = mix(col, vec3(1.0, 1.0, 0.333), step(0.5, mu));
  col = mix(col, vec3(1.0, 0.333, 0.333), step(0.5, pk));
  gl_FragColor = vec4(col * (1.0 - 0.45 * line), 1.0);
}`

function retint(m) {
  if (m.fragmentShader.includes('const vec3 CREAM')) {
    m.fragmentShader = TINT_TM
    m.needsUpdate = true
    return true
  }
  // the inset: a light-grey rule, a blue mat, no cream behind
  if (m.fragmentShader.includes('0.984, 0.969, 0.933')) {
    m.fragmentShader = m.fragmentShader
      .replace('vec4(0.1216, 0.1647, 0.2667, 1.0)', 'vec4(0.667, 0.667, 0.667, 1.0)')
      .replace('vec4(0.984, 0.969, 0.933, 1.0)', 'vec4(0.0, 0.0, 0.667, 1.0)')
      .replace('vec3(0.949, 0.910, 0.835)', 'vec3(0.0)')
    m.needsUpdate = true
    return true
  }
  return false
}

export function consoleProps(scene) {
  const seen = new WeakSet()
  let props = null
  const visit = (o) => {
    if (!(o.isMesh || o.isSprite)) return
    const list = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of list) {
      if (!m || seen.has(m)) continue
      seen.add(m)
      // a figure's own (vertex-coloured, mood) materials are the cast's, already VGA
      if (m.vertexColors || o.userData.ascii) continue
      if (m.isShaderMaterial) retint(m)
      else if (m.color) patch(m)
    }
  }
  return () => {
    props ||= scene.getObjectByName('director-props')
    if (props) props.traverse(visit)
  }
}
