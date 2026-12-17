// Many Hands — the shell as a many-armed, paper-printed octopus detective.
//
// Dee stands on a skirt of curling arms under one teardrop mantle. Every arm is
// ONE instanced draw (plus one for its ink outline): a static unit cylinder
// bent along a curve in the vertex shader from per-arm curl parameters,
// suckers printed on in the fragment shader. The same curve is integrated on
// the CPU to plant the legs, hang props (loupe, .bash_history roll, job tags,
// slips) and to stage the fork.
//
// The series mechanic IS the body:
//   cursor   her pupils are block cursors; waiting for input they blink
//            solid -> hollow frame at 2 Hz, in sync with the "$_" stamped on
//            her forehead.
//   fork     o.bud 0..1: an arm tip swells into a little bulb with eyes, the
//            bulb tears off the arm (fig.budTip is where the film spawns the
//            child), the arm curls back. o.reap 0..1 reverses it: her arm
//            touches the returning copy and a swell travels up into her.
//   jobs     o.jobs 0..3 background-job tags dangle from successive arms.
//   colour   chromatophores, one set of uniforms per figure: she pales when
//            startled or worried, deepens with navy bands when determined, and
//            a root (#) copy flushes pink dots.
//   ink      startled, she squirts round ink droplets from her siphon; they fly
//            (o.ink 0..1 is the burst phase) and settle into a puddle.
//   exec     a paper band wraps her mantle with the program's name.
//
// Print look: a hard 2-step toon ramp, navy screen-tone halftone in the shadow
// band, paper-fibre grain, a misregistered second outline on the head.
//
// Lab-only: under ?lab&still the URL's fork / ink / jobs / bud / reap are read
// as fallbacks for o.bud / o.reap / o.ink / o.jobs (the lab does not pass them).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { blinkAt, hash, ease } from '../../rig.js'

export const meta = {
  id: 'octopus',
  name: 'Many Hands',
  pitch:
    'A printed-paper octopus detective whose body is the shell: her pupils are blinking block cursors, every fork buds a little copy off an arm tip, background jobs dangle from her arms, she flushes pink under sudo and squirts ink when startled.',
  order: 27,
}

const COL = {
  navy: '#1F2A44',
  pink: '#FF4F7B',
  teal: '#0E9C9A',
  mustard: '#E7B03A',
  ridge: '#C98A1E',
  cream: '#F6EEDB',
  paper: '#FBF6EA',
}
const lin = (hex) => {
  const c = new THREE.Color(hex)
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`
}

// ---------------------------------------------------------------- lab fallbacks
const LABQ = (() => {
  try {
    const q = new URLSearchParams(globalThis.location?.search || '')
    return q.has('lab') && q.has('still') ? q : null
  } catch {
    return null
  }
})()
const labNum = (k) => (LABQ && LABQ.has(k) ? Number(LABQ.get(k)) : null)
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (a, b, x) => {
  const k = clamp01((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}

// ---------------------------------------------------------------- materials
let _ramp2
function ramp2() {
  if (!_ramp2) {
    _ramp2 = new THREE.DataTexture(new Uint8Array([150, 255]), 2, 1, THREE.RedFormat)
    _ramp2.minFilter = _ramp2.magFilter = THREE.NearestFilter
    _ramp2.needsUpdate = true
  }
  return _ramp2
}
const _mats = new Map()
function toon(color, extra = {}) {
  const key = `${color}|${JSON.stringify(extra)}`
  if (!_mats.has(key)) _mats.set(key, new THREE.MeshToonMaterial({ color, gradientMap: ramp2(), ...extra }))
  return _mats.get(key)
}
const _ol = new Map()
function olMat(w, off = null) {
  const k = `${w}|${off}`
  if (!_ol.has(k)) {
    const m = new THREE.MeshBasicMaterial({ color: COL.navy, side: THREE.BackSide })
    const o = off ? `+ vec3(${off.map((x) => x.toFixed(4)).join(',')})` : ''
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${w.toFixed(4)} ${o};`)
    }
    m.customProgramCacheKey = () => `octo-ol${k}`
    _ol.set(k, m)
  }
  return _ol.get(k)
}
function part(geo, mat, ol = 0.012) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat)
  m.castShadow = true
  if (ol) {
    const o = new THREE.Mesh(geo, olMat(ol))
    o.name = 'outline'
    m.add(o)
  }
  return m
}
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra })

// the print: grain, chromatophores, and (on the head) bands, back screen and
// the forehead stamp; then a navy halftone in the shadow band
const PRINT_PARS = /* glsl */ `
uniform float uPale;
uniform float uBand;
uniform float uPink;
varying vec3 vOP;
float kcH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float kcN(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(kcH(i), kcH(i + vec2(1, 0)), f.x), mix(kcH(i + vec2(0, 1)), kcH(i + vec2(1, 1)), f.x), f.y);
}
#ifdef KC_HEAD
uniform sampler2D uStamp;
uniform float uStampOn;
uniform vec4 uStampR;
#endif
`
const PRINT_COLOR = /* glsl */ `
  {
    float gr = kcN(vOP.xy * 95.0 + vOP.z * 41.0) * 0.55 + kcN(vec2(vOP.x * 17.0 + vOP.z * 11.0, vOP.y * 240.0)) * 0.45;
    diffuseColor.rgb *= 0.91 + 0.09 * gr;
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.cream)}, uPale * 0.55);
    diffuseColor.rgb *= 1.0 - 0.16 * uBand;
#ifdef KC_HEAD
    float ang = atan(vOP.x, vOP.z);
    // determined: navy banding over the back of the mantle
    float bandMask = smoothstep(0.5, 0.62, vOP.y) * smoothstep(0.75, 1.35, abs(ang));
    float st = step(0.58, fract(vOP.y * 10.0 + 0.5 * sin(ang * 2.0)));
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.navy)}, st * bandMask * uBand * 0.92);
    // the back screen: navy dots that swell toward the back of the mantle
    vec2 hp = vec2(ang * 0.30, vOP.y) / 0.042;
    hp.x += mod(floor(hp.y), 2.0) * 0.5;
    float back = smoothstep(1.5, 3.0, abs(ang)) * smoothstep(0.45, 0.66, vOP.y);
    float dd = length(fract(hp) - 0.5);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.navy)}, (1.0 - smoothstep(0.4 * back - 0.04, 0.4 * back, dd)) * step(0.05, back) * 0.38);
    // root: pink chromatophores flush in
    vec2 pc = vec2(ang * 0.30, vOP.y) / 0.036;
    pc.x += mod(floor(pc.y), 2.0) * 0.5;
    float face = smoothstep(0.75, 0.5, abs(ang)) * smoothstep(0.95, 0.86, vOP.y);
    float pr = 0.36 * uPink * smoothstep(0.35, 0.9, vOP.y) * (1.0 - face);
    float pdot = 1.0 - smoothstep(pr - 0.05, pr, length(fract(pc) - 0.5));
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.pink)}, pdot * step(0.04, pr));
    // the forehead stamp ($_, #_), projected straight on from the front
    vec2 suv = (vOP.xy - uStampR.xy) / uStampR.zw * 0.5 + 0.5;
    if (vOP.z > 0.05 && suv.x > 0.0 && suv.x < 1.0 && suv.y > 0.0 && suv.y < 1.0) {
      vec4 sc = texture2D(uStamp, suv);
      diffuseColor.rgb = mix(diffuseColor.rgb, sc.rgb, sc.a * uStampOn);
    }
#endif
  }
`
const PRINT_OUT = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
  {
    float nl = dot(normal, directionalLights[0].direction);
    float sh = smoothstep(0.08, -0.5, nl);
    vec2 fc = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / 4.5;
    float d = length(fract(fc) - 0.5);
    float rr = 0.46 * sqrt(sh);
    float dm = (1.0 - smoothstep(rr - 0.07, rr, d)) * step(0.02, sh);
    outgoingLight = mix(outgoingLight, ${lin(COL.navy)} * 0.9, dm * 0.5);
  }
#endif
`
function printMat(U, color, { head = false, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp2(), side })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U)
    if (head) sh.defines = { ...(sh.defines || {}), KC_HEAD: 1 }
    sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position;')
    sh.fragmentShader = PRINT_PARS + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + PRINT_COLOR)
      .replace('#include <opaque_fragment>', PRINT_OUT + '#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => `octo-print-${head}`
  return m
}

// ---------------------------------------------------------------- arms (GPU)
const SPINE = /* glsl */ `
attribute vec4 aP;   // p0 p1 p2 len
attribute vec4 aW;   // w0 w1 r0 rTip
attribute vec4 aX;   // suckerSide p3(s^4) . .
varying vec2 vSuck;
varying float vAlong;
vec3 octoDir(float p, float w) { return vec3(cos(p) * cos(w), sin(p), cos(p) * sin(w)); }
float octoP(float u) { float u2 = u * u; return aP.x + aP.y * u + aP.z * u2 + aX.y * u2 * u2; }
void octoSpine(float s, out vec3 C, out vec3 T, out vec3 Pn, out vec3 Sn) {
  C = vec3(0.0);
  float ds = s / 16.0;
  for (int i = 0; i < 16; i++) {
    float u = (float(i) + 0.5) * ds;
    C += octoDir(octoP(u), aW.x + aW.y * u) * ds;
  }
  C *= aP.w;
  float p = octoP(s), w = aW.x + aW.y * s;
  T = octoDir(p, w);
  Pn = vec3(-sin(p) * cos(w), cos(p), -sin(p) * sin(w));
  Sn = vec3(-sin(w), 0.0, cos(w));
}
float octoR(float s) { return mix(aW.z, aW.w, pow(s, 0.85)) * (1.0 + 0.3 * exp(-s * 10.0)); }
`
const ARM_BODY = /* glsl */ `
  float oS = position.y + 0.5;
  vec3 oC, oT, oPn, oSn;
  octoSpine(oS, oC, oT, oPn, oSn);
  float oR = octoR(oS);
  vec3 oN = normalize(normal.x * oSn + normal.y * oT + normal.z * oPn);
  vec3 oPos = oC + oR * (position.x * oSn + position.z * oPn);
`
function armToonMat(U) {
  const m = new THREE.MeshToonMaterial({ color: COL.mustard, gradientMap: ramp2() })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = 'varying vec3 vOP;\n' + SPINE + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `${ARM_BODY}\n  vec3 objectNormal = oN;\n  vSuck = vec2(position.x, position.z * aX.x);\n  vAlong = oS * aP.w / (oR * 2.3 + 1e-3);\n  vOP = oPos * 0.6 + vec3(float(gl_InstanceID)) * 3.1;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = oPos;')
    sh.fragmentShader = PRINT_PARS + 'varying vec2 vSuck;\nvarying float vAlong;\n' + sh.fragmentShader
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
  {
    float ang = atan(vSuck.x, -vSuck.y);          // 0 on the sucker side
    float cell = floor(vAlong);
    float f = fract(vAlong) - 0.5;
    float stag = mod(cell, 2.0) < 1.0 ? -0.5 : 0.5;
    vec2 d = vec2(f, (ang - stag) / 2.3);
    float r = length(d);
    float on = step(1.2, vAlong);
    float dotm = (1.0 - smoothstep(0.25, 0.28, r)) * on;
    float ring = (smoothstep(0.24, 0.27, r) - smoothstep(0.31, 0.34, r)) * on;
    // determined: navy bands round the arms (not over the suckers)
    float band = step(0.62, fract(vAlong * 0.5 + 0.25)) * step(1.4, abs(ang)) * on;
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.navy)}, band * uBand * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(COL.cream)}, dotm);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${lin('#B37522')}, ring);
  }
` + PRINT_COLOR,
      )
      .replace('#include <opaque_fragment>', PRINT_OUT + '#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'octo-arm2'
  return m
}
function armOutlineMat(w) {
  const m = new THREE.MeshBasicMaterial({ color: COL.navy, side: THREE.BackSide })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = SPINE + sh.vertexShader.replace('#include <begin_vertex>', `${ARM_BODY}\n  vec3 transformed = oPos + oN * ${w.toFixed(4)};\n  vSuck = vec2(0.0); vAlong = 0.0;`)
  }
  m.customProgramCacheKey = () => 'octo-arm-ol'
  return m
}
function armDepthMat() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = SPINE + sh.vertexShader.replace('#include <begin_vertex>', `${ARM_BODY}\n  vec3 transformed = oPos;\n  vSuck = vec2(0.0); vAlong = 0.0;`)
  }
  m.customProgramCacheKey = () => 'octo-arm-depth'
  return m
}
let _armShared
function armShared() {
  if (_armShared) return _armShared
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 12, 40, false)
  _armShared = { cyl, ol: armOutlineMat(0.011), depth: armDepthMat() }
  return _armShared
}

// the same curve on the CPU
function armP(a, u) {
  const u2 = u * u
  return a.p0 + a.p1 * u + a.p2 * u2 + a.p3 * u2 * u2
}
function spineAt(a, s, out, tan) {
  let x = 0
  let y = 0
  let z = 0
  const N = 16
  const ds = s / N
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) * ds
    const p = armP(a, u)
    const w = a.w0 + a.w1 * u
    x += Math.cos(p) * Math.cos(w) * ds
    y += Math.sin(p) * ds
    z += Math.cos(p) * Math.sin(w) * ds
  }
  out.set(x * a.len, y * a.len, z * a.len)
  if (tan) {
    const p = armP(a, s)
    const w = a.w0 + a.w1 * s
    tan.set(Math.cos(p) * Math.cos(w), Math.sin(p), Math.cos(p) * Math.sin(w))
  }
  return out
}

// ---------------------------------------------------------------- arm layout + poses
// azimuth (deg; 0 = front, + = her left)
const ARMS = [
  { id: 'FL', az: 30, side: 1 },
  { id: 'FR', az: -30, side: -1 },
  { id: 'SL', az: 72, side: 1 },
  { id: 'SR', az: -72, side: -1 },
  { id: 'BL', az: 114, side: 1 },
  { id: 'BR', az: -114, side: -1 },
  { id: 'TL', az: 156, side: 1 },
  { id: 'TR', az: -156, side: -1 },
]
const KEYS = ['p0', 'p1', 'p2', 'p3', 'w0', 'w1', 'len', 'r0', 'rt', 'plant']
// a planted leg: straight down, touches, curls up and in (a tight ~1.4 m stance)
const LEG = { p0: -1.5, p1: 0.4, p2: 0.6, p3: 3.4, w0: 0, w1: 0, len: 1, r0: 0.095, rt: 0.015, plant: 1 }
// w > 0 swings an arm toward her front (both sides)
const IDLE = {
  FL: { p0: -1.35, p1: 0.4, p2: 1.2, p3: 3.4, w0: 0.45, w1: 0.2, len: 0.7, r0: 0.078, rt: 0.013, plant: 0 },
  SL: { p0: -1.15, p1: 0.9, p2: 0.8, p3: 2.8, w0: 0.1, w1: 0.2, len: 0.72, r0: 0.082, rt: 0.013, plant: 0 },
  BL: { ...LEG, w0: -0.05 },
  TL: { ...LEG, p3: 3.6, w0: -0.1 },
}
IDLE.FR = { ...IDLE.FL }
IDLE.SR = { ...IDLE.SL, p1: 1.6, p2: 0.3, p3: 1.0, w0: 0.35, len: 0.6 }
IDLE.BR = { ...IDLE.BL }
IDLE.TR = { ...IDLE.TL }

// the fork: an arm tip lifts and swells into a bud; reap: it reaches out low
const BUDARM = { p0: 0.3, p1: 0.1, p2: -0.3, p3: 1.2, w0: -0.7, w1: 0.2, len: 0.75, plant: 0 }
const REAPARM = { p0: -0.5, p1: 0.0, p2: 0.2, p3: 0.5, w0: -0.55, w1: 0.3, len: 0.85, plant: 0 }

// body: h (arm-ring height), lean (+ forward), tilt (+ toward her left), yaw,
// stretch, ly/lp eye yaw/pitch (+lp = down), lid (extra upper-lid), brow1 (raise her right brow)
const BODY0 = { h: 0.9, lean: 0, tilt: 0, yaw: 0, stretch: 0, ly: 0, lp: 0, lid: 0, brow1: 0 }
const POSES = {
  idle: {},
  point: {
    // out to her right, up to eye height, then straight ahead (+Z), hooked tip;
    // the other side arm swings back for balance
    arms: {
      FR: { p0: 0.7, p1: -0.2, p2: -0.5, p3: 0.1, w0: -0.9, w1: 1.8, len: 1.0, r0: 0.085, rt: 0.02, plant: 0 },
      SL: { p0: 0.25, p1: 0.5, p2: 0.0, p3: 1.2, w0: -1.3, w1: -0.3, len: 0.62, plant: 0 },
    },
    body: { lean: 0.15, yaw: -0.3, tilt: -0.06, ly: -0.25, lp: 0.02 },
  },
  think: {
    arms: {
      FR: { p0: -0.3, p1: 3.2, p2: 0.6, p3: 1.2, w0: 1.0, w1: 0.2, len: 0.62, plant: 0 },
      FL: { p0: -0.9, p1: 2.0, p2: 0.6, p3: 0.6, w0: 1.0, w1: 0.6, len: 0.5, plant: 0 },
    },
    body: { tilt: 0.12, ly: 0.35, lp: -0.25 },
  },
  shrug: {
    arms: {
      FL: { p0: -0.5, p1: 1.5, p2: 0.6, p3: 1.5, w0: -0.25, w1: 0, len: 0.62, plant: 0 },
      FR: { p0: -0.5, p1: 1.5, p2: 0.6, p3: 1.5, w0: -0.25, w1: 0, len: 0.62, plant: 0 },
    },
    body: { h: 0.84, stretch: -0.06, tilt: 0.14 },
  },
  hips: {
    arms: {
      FL: { p0: -1.0, p1: 4.3, p2: 0.0, p3: 0.0, w0: -1.1, w1: 0.2, len: 0.78, plant: 0 },
      FR: { p0: -1.0, p1: 4.3, p2: 0.0, p3: 0.0, w0: -1.1, w1: 0.2, len: 0.78, plant: 0 },
      SL: { p0: -1.2, p1: 0.8, p2: 0.6, p3: 1.6, w0: -0.5, w1: 0, len: 0.7, plant: 0 },
      SR: { p0: -1.2, p1: 0.8, p2: 0.6, p3: 1.6, w0: -0.5, w1: 0, len: 0.7, plant: 0 },
    },
    body: { h: 0.95, stretch: 0.05, lean: -0.06 },
  },
  notebook: {
    // the roll held up in front in SL, the tape's free end pulled down in FR
    arms: {
      SL: { p0: 0.15, p1: 0.3, p2: -0.4, p3: 0.4, w0: 1.0, w1: 0.45, len: 0.62, plant: 0 },
      FR: { p0: -0.7, p1: 0.2, p2: 0.1, p3: 0.6, w0: 0.75, w1: 0.1, len: 0.5, plant: 0 },
    },
    body: { lean: 0.1, ly: 0.12, lp: 0.5, lid: 0.22, brow1: 0.05 },
  },
  type: {
    arms: {
      FL: { p0: -0.2, p1: -0.6, p2: -0.2, p3: -0.6, w0: 0.6, w1: 0, len: 0.72, plant: 0 },
      FR: { p0: -0.2, p1: -0.6, p2: -0.2, p3: -0.6, w0: 0.6, w1: 0, len: 0.72, plant: 0 },
      SL: { p0: -0.2, p1: -0.6, p2: -0.2, p3: -0.6, w0: 1.15, w1: 0, len: 0.82, plant: 0 },
      SR: { p0: -0.2, p1: -0.6, p2: -0.2, p3: -0.6, w0: 1.15, w1: 0, len: 0.82, plant: 0 },
    },
    body: { lean: 0.14, lp: 0.4 },
  },
  wave: {
    arms: { FR: { p0: 0.9, p1: 0.4, p2: 0.0, p3: 0.8, w0: -0.75, w1: 0, len: 0.85, plant: 0 } },
    body: { tilt: 0.1 },
  },
  knock: {
    arms: { FR: { p0: -0.1, p1: 0.6, p2: 0.4, p3: 6.0, w0: 0.6, w1: 0, len: 0.8, plant: 0 } },
    body: { lean: 0.08 },
  },
  arms: {
    arms: {
      FL: { p0: -0.6, p1: 1.0, p2: 0.0, p3: 0.0, w0: 1.45, w1: 0.6, len: 0.56, plant: 0 },
      FR: { p0: -0.45, p1: 0.9, p2: 0.0, p3: 0.0, w0: 1.45, w1: 0.6, len: 0.56, plant: 0 },
    },
    body: { lean: -0.08, stretch: 0.02, lid: 0.15 },
  },
  lookup: {
    arms: {},
    body: { lean: -0.32, lp: -0.6, stretch: 0.04 },
  },
  crouch: {
    arms: {
      FL: { p0: -0.9, p1: 0.2, p2: 1.4, p3: 2.6, w0: 0.55, len: 0.55, plant: 0 },
      FR: { p0: -0.9, p1: 0.2, p2: 1.4, p3: 2.6, w0: 0.55, len: 0.55, plant: 0 },
    },
    body: { h: 0.55, lean: 0.22, lp: 0.2, stretch: -0.04 },
  },
}

// ---------------------------------------------------------------- faces
// uL/uLo: upper/lower lid closure 0..1 per eye [l, r]; tilt: + = inner corner down (cross)
// brow: [raise, tilt] per eye; pup: [w, h] pupil scale; mouth shape; smile -1..1
// pale/band: chromatophores (pale toward cream; navy banding)
const FACES = {
  neutral: { uL: [0.08, 0.08], uLo: [0.05, 0.05], tilt: [0, 0], brow: [[0.03, -0.05], [0.03, -0.05]], pup: [1, 1], mouth: 'flat', smile: 0.25, blush: 0, ink: 0, stretch: 0, side: 0, pale: 0, band: 0 },
  happy: { uL: [0.06, 0.06], uLo: [0.5, 0.5], tilt: [-0.1, -0.1], brow: [[0.04, -0.15], [0.04, -0.15]], pup: [1.05, 1.05], mouth: 'grin', smile: 1, blush: 1, ink: 0, stretch: 0.04, side: 0, pale: 0, band: 0 },
  skeptical: { uL: [0.02, 0.42], uLo: [0.08, 0.26], tilt: [-0.1, 0.25], brow: [[0.08, -0.2], [-0.02, 0.4]], pup: [1.1, 0.7], mouth: 'skew', smile: -0.2, blush: 0, ink: 0, stretch: 0, side: 0.02, pale: 0, band: 0 },
  surprised: { uL: [-0.15, -0.15], uLo: [0, 0], tilt: [0, 0], brow: [[0.09, -0.1], [0.09, -0.1]], pup: [0.55, 0.55], mouth: 'o', smile: 0, blush: 0, ink: 1, stretch: 0.1, side: 0, pale: 1, band: 0 },
  worried: { uL: [0.16, 0.16], uLo: [0.12, 0.12], tilt: [-0.45, -0.45], brow: [[0.05, -0.55], [0.05, -0.55]], pup: [0.9, 1.1], mouth: 'wobble', smile: -0.5, blush: 0, ink: 0, stretch: -0.04, side: 0, pale: 0.6, band: 0 },
  determined: { uL: [0.36, 0.36], uLo: [0.2, 0.2], tilt: [0.4, 0.4], brow: [[-0.02, 0.55], [-0.02, 0.55]], pup: [1.35, 0.5], mouth: 'tight', smile: -0.15, blush: 0, ink: 0, stretch: 0.02, side: 0, pale: 0, band: 1 },
  smug: { uL: [0.55, 0.5], uLo: [0.32, 0.32], tilt: [-0.12, 0.05], brow: [[0.05, -0.1], [0.0, 0.15]], pup: [1, 0.85], mouth: 'smirk', smile: 0.6, blush: 0.5, ink: 0, stretch: 0.03, side: -0.025, pale: 0, band: 0 },
}
const SCAL = ['smile', 'blush', 'ink', 'stretch', 'side', 'pale', 'band']
function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const o = { uL: [0, 0], uLo: [0, 0], tilt: [0, 0], brow: [[0, 0], [0, 0]], pup: [0, 0], mouth: 'flat' }
  for (const k of SCAL) o[k] = 0
  let tot = 0
  let best = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACES[k]
    if (!f || !v) continue
    tot += v
    for (let i = 0; i < 2; i++) {
      o.uL[i] += f.uL[i] * v
      o.uLo[i] += f.uLo[i] * v
      o.tilt[i] += f.tilt[i] * v
      o.brow[i][0] += f.brow[i][0] * v
      o.brow[i][1] += f.brow[i][1] * v
      o.pup[i] += f.pup[i] * v
    }
    for (const kk of SCAL) o[kk] += f[kk] * v
    if (v > best) {
      best = v
      o.mouth = f.mouth
    }
  }
  if (!tot) return mixFace('neutral')
  for (let i = 0; i < 2; i++) {
    o.uL[i] /= tot
    o.uLo[i] /= tot
    o.tilt[i] /= tot
    o.brow[i][0] /= tot
    o.brow[i][1] /= tot
    o.pup[i] /= tot
  }
  for (const kk of SCAL) o[kk] /= tot
  o.ink = (w.surprised || 0) / Math.max(1, tot)
  return o
}

// ---------------------------------------------------------------- canvases (cached, shared)
const _tex = new Map()
function cachedTex(key, w, h, draw) {
  if (_tex.has(key)) return _tex.get(key)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  _tex.set(key, t)
  return t
}
const MONO = 'ui-monospace, Menlo, monospace'
// the lower-face patch: mouth + cheeks, drawn in face-patch UV space
const FACE_W = 512
const FACE_H = 288
function mouthTex(shape, smileQ, talkQ, blushQ) {
  return cachedTex(`m|${shape}|${smileQ}|${talkQ}|${blushQ}`, FACE_W, FACE_H, (g, W, H) => {
    const cx = W / 2
    const cy = H * 0.5
    g.lineCap = 'round'
    g.lineJoin = 'round'
    if (blushQ > 0) {
      g.fillStyle = `rgba(255,79,123,${0.16 * blushQ})`
      for (const s of [-1, 1]) {
        g.beginPath()
        g.ellipse(cx + s * 150, H * 0.2, 44, 22, 0, 0, Math.PI * 2)
        g.fill()
      }
      g.strokeStyle = `rgba(255,79,123,${0.35 * blushQ})`
      g.lineWidth = 5
      for (const s of [-1, 1])
        for (let i = -1; i <= 1; i++) {
          g.beginPath()
          g.moveTo(cx + s * 150 + i * 18 - 6, H * 0.2 + 8)
          g.lineTo(cx + s * 150 + i * 18 + 6, H * 0.2 - 8)
          g.stroke()
        }
    }
    const smile = smileQ / 4
    g.strokeStyle = COL.navy
    g.fillStyle = COL.navy
    g.lineWidth = 15
    if (talkQ > 0) {
      const open = talkQ / 5
      const w = 72 + Math.max(0, smile) * 22 - open * 6
      const top = cy - 12 - Math.max(0, smile) * 6
      const bot = cy + 10 + open * 92
      const lip = () => {
        g.beginPath()
        g.moveTo(cx - w, top + smile * -10)
        g.quadraticCurveTo(cx, top + 8 + smile * 12, cx + w, top + smile * -10)
        g.bezierCurveTo(cx + w * 0.95, bot, cx - w * 0.95, bot, cx - w, top + smile * -10)
        g.closePath()
      }
      lip()
      g.fill()
      g.save()
      g.clip()
      const low = top + (bot - top) * 0.78
      g.fillStyle = COL.pink
      g.beginPath()
      g.ellipse(cx + 8, low, w * 0.5, 8 + open * 16, 0, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = COL.paper
      g.fillRect(cx - w, top - 30, w * 2, 40 + open * 6)
      g.restore()
      lip()
      g.lineWidth = 10
      g.stroke()
      return
    }
    g.beginPath()
    if (shape === 'o') {
      g.lineWidth = 13
      g.ellipse(cx, cy + 6, 26, 36, 0, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = 'rgba(31,42,68,0.9)'
      g.beginPath()
      g.ellipse(cx, cy + 6, 19, 29, 0, 0, Math.PI * 2)
      g.fill()
    } else if (shape === 'grin') {
      const w = 86
      g.moveTo(cx - w, cy - 22)
      g.quadraticCurveTo(cx, cy - 6, cx + w, cy - 22)
      g.bezierCurveTo(cx + w * 0.8, cy + 62, cx - w * 0.8, cy + 62, cx - w, cy - 22)
      g.closePath()
      g.fill()
      g.save()
      g.clip()
      g.fillStyle = COL.pink
      g.beginPath()
      g.ellipse(cx, cy + 46, 46, 22, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
      g.lineWidth = 10
      g.stroke()
      g.lineWidth = 9
      for (const s of [-1, 1]) {
        g.beginPath()
        g.arc(cx + s * (w + 4), cy - 26, 14, s > 0 ? Math.PI * 0.6 : Math.PI * -0.6 + Math.PI, s > 0 ? Math.PI * 1.25 : Math.PI * -1.25 + Math.PI, s < 0)
        g.stroke()
      }
    } else if (shape === 'wobble') {
      const w = 64
      g.moveTo(cx - w, cy + 14)
      for (let i = 0; i <= 24; i++) {
        const x = -w + (2 * w * i) / 24
        g.lineTo(cx + x, cy + 4 + Math.sin(i * 0.9) * 9 + (x * x) / 400)
      }
      g.stroke()
    } else if (shape === 'tight') {
      g.moveTo(cx - 58, cy + 10)
      g.quadraticCurveTo(cx, cy - 2, cx + 58, cy + 10)
      g.stroke()
      g.lineWidth = 8
      for (const s of [-1, 1]) {
        g.beginPath()
        g.moveTo(cx + s * 66, cy + 2)
        g.lineTo(cx + s * 72, cy + 18)
        g.stroke()
      }
    } else if (shape === 'skew') {
      g.moveTo(cx - 62, cy + 14)
      g.quadraticCurveTo(cx + 10, cy + 10, cx + 60, cy - 8)
      g.stroke()
    } else if (shape === 'smirk') {
      g.moveTo(cx - 70, cy + 6)
      g.quadraticCurveTo(cx - 10, cy + 22, cx + 58, cy - 16)
      g.stroke()
      g.lineWidth = 9
      g.beginPath()
      g.arc(cx + 70, cy - 22, 12, Math.PI * 0.6, Math.PI * 1.35)
      g.stroke()
    } else {
      // flat, curved by smile: the attentive little "listening" mouth
      const w = 46
      g.moveTo(cx - w, cy - smile * 14)
      g.quadraticCurveTo(cx, cy + smile * 30, cx + w, cy - smile * 14)
      g.stroke()
    }
  })
}
// forehead stamp: "$_" (navy) or "#_" (pink); the underscore is the cursor
function stampTex(root, cur) {
  return cachedTex(`stamp|${root}|${cur}`, 256, 192, (g, W, H) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = root ? COL.pink : COL.navy
    g.font = `900 170px ${MONO}`
    g.fillText(root ? '#' : '$', W * 0.33, H * 0.5)
    if (cur) {
      g.fillStyle = COL.navy
      g.fillRect(W * 0.6, H * 0.72, W * 0.32, H * 0.13)
    }
  })
}
// exec band: the program's name, three times round the mantle
function bandTex(name, root) {
  return cachedTex(`band|${name}|${root}`, 1024, 128, (g, W, H) => {
    g.fillStyle = COL.paper
    g.fillRect(0, 0, W, H)
    g.fillStyle = root ? COL.pink : COL.navy
    g.fillRect(0, 0, W, 10)
    g.fillRect(0, H - 10, W, 10)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (let i = 0; i < 3; i++) {
      const cx = (i + 0.5) * (W / 3)
      const label = root ? `#${name}` : name
      let size = 104
      g.font = `900 ${size}px ${MONO}`
      while (g.measureText(label).width > W / 3 - 60 && size > 30) {
        size -= 4
        g.font = `900 ${size}px ${MONO}`
      }
      if (root) {
        const wn = g.measureText(label).width
        const wh = g.measureText('#').width
        g.fillStyle = COL.pink
        g.textAlign = 'left'
        g.fillText('#', cx - wn / 2, H / 2 + 4)
        g.fillStyle = COL.navy
        g.fillText(name, cx - wn / 2 + wh, H / 2 + 4)
        g.textAlign = 'center'
      } else {
        g.fillStyle = COL.navy
        g.fillText(label, cx, H / 2 + 4)
      }
      g.fillStyle = COL.navy
      g.beginPath()
      g.arc(i * (W / 3), H / 2, 7, 0, Math.PI * 2)
      g.fill()
    }
  })
}
function tapeTex() {
  return cachedTex('tape2', 128, 512, (g, W, H) => {
    g.fillStyle = COL.paper
    g.fillRect(0, 0, W, H)
    g.fillStyle = COL.navy
    g.font = `800 22px ${MONO}`
    g.fillText('history', 14, 30)
    g.fillRect(10, 40, W - 20, 4)
    for (let i = 0; i < 20; i++) {
      const y = 62 + i * 22
      g.fillStyle = i === 13 ? COL.pink : COL.navy
      g.fillRect(12, y, 12, 9)
      g.fillRect(30, y, 26 + ((i * 53) % 62), 9)
    }
    g.fillStyle = 'rgba(31,42,68,0.35)'
    for (let y = 8; y < H; y += 16) {
      g.fillRect(2, y, 3, 6)
      g.fillRect(W - 5, y, 3, 6)
    }
  })
}
function jobTex(n) {
  return cachedTex(`job2|${n}`, 128, 160, (g, W, H) => {
    g.fillStyle = COL.paper
    g.beginPath()
    g.moveTo(W * 0.5, 4)
    g.lineTo(W - 6, 34)
    g.lineTo(W - 6, H - 6)
    g.lineTo(6, H - 6)
    g.lineTo(6, 34)
    g.closePath()
    g.fill()
    g.strokeStyle = COL.navy
    g.lineWidth = 8
    g.stroke()
    g.fillStyle = COL.navy
    g.beginPath()
    g.arc(W * 0.5, 28, 9, 0, Math.PI * 2)
    g.fill()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `900 92px ${MONO}`
    g.fillText('&', W / 2, 88)
    g.font = `900 28px ${MONO}`
    g.fillText(`%${n}`, W / 2, 140)
  })
}
function slipTex() {
  return cachedTex('slip2', 96, 128, (g, W, H) => {
    g.fillStyle = COL.paper
    g.fillRect(0, 0, W, H)
    g.fillStyle = COL.navy
    g.fillRect(8, 10, W - 16, 12)
    for (let i = 0; i < 4; i++) g.fillRect(8, 36 + i * 22, 30 + ((i * 37) % 44), 11)
    g.fillStyle = 'rgba(31,42,68,0.5)'
    for (let x = 4; x < W; x += 10) g.fillRect(x, H - 5, 5, 5)
  })
}

// ---------------------------------------------------------------- the head: one teardrop
const FACE_R = 0.36
const FACE_Y = 0.36 // face-bulb centre above the arm ring
const MANT_Y = 0.72
const MANT_R = 0.285
const BEND_Y = 0.44
const BEND = 0.62
const HEAD_S = [1.04, 0.96, 0.94]
const EYE_R = 0.118
function headR(y) {
  const r1 = Math.sqrt(Math.max(0, FACE_R * FACE_R - (y - FACE_Y) ** 2))
  const r2 = Math.sqrt(Math.max(0, MANT_R * MANT_R - (y - MANT_Y) ** 2))
  if (y <= FACE_Y) return r1
  if (y >= MANT_Y) return r2
  const k = 0.14
  const h = Math.max(k - Math.abs(r1 - r2), 0) / k
  return Math.max(r1, r2) + h * h * k * 0.25
}
const headBend = (y) => BEND * Math.max(0, y - BEND_Y) ** 2
const headBendD = (y) => 2 * BEND * Math.max(0, y - BEND_Y)
const HEAD_TOP = MANT_Y + MANT_R
let _headGeo
function headGeo() {
  if (_headGeo) return _headGeo
  const pts = []
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2)
    pts.push(new THREE.Vector2(FACE_R * Math.sin(a), FACE_Y - FACE_R * Math.cos(a)))
  }
  for (let i = 1; i < 12; i++) {
    const y = FACE_Y + ((MANT_Y - FACE_Y) * i) / 12
    pts.push(new THREE.Vector2(headR(y), y))
  }
  for (let i = 0; i <= 14; i++) {
    const b = (i / 14) * (Math.PI / 2)
    pts.push(new THREE.Vector2(Math.max(1e-4, MANT_R * Math.cos(b)), MANT_Y + MANT_R * Math.sin(b)))
  }
  const g = new THREE.LatheGeometry(pts, 48)
  // bend the mantle back: z -= f(y); normals by the inverse-transpose
  const P = g.attributes.position
  const N = g.attributes.normal
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i)
    P.setZ(i, P.getZ(i) - headBend(y))
    const d = headBendD(y)
    const nx = N.getX(i)
    const ny = N.getY(i) + d * N.getZ(i)
    const nz = N.getZ(i)
    const l = Math.hypot(nx, ny, nz) || 1
    N.setXYZ(i, nx / l, ny / l, nz / l)
  }
  g.computeBoundingSphere()
  _headGeo = g
  return g
}

// ---------------------------------------------------------------- ink: round drops with short tails
let _ink
function inkGeos() {
  if (_ink) return _ink
  const pts = []
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    pts.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a)), -Math.cos(a)))
  }
  for (let j = 1; j <= 8; j++) {
    const u = j / 8
    pts.push(new THREE.Vector2(Math.max(1e-4, Math.pow(1 - u, 1.6) * Math.cos(u * 0.6)), u * 1.7))
  }
  const drop = new THREE.LatheGeometry(pts, 14)
  // the settled puddle: a rounded blob with a few satellite droplets
  const s = new THREE.Shape()
  const N = 64
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const r = 1 + 0.16 * Math.sin(a * 3 + 0.6) + 0.1 * Math.sin(a * 5 + 2.1)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  const shapes = [s]
  for (let d = 0; d < 5; d++) {
    const a = d * 1.31 + 0.4
    const r = 1.45 + hash(d * 3.7) * 0.5
    const c = new THREE.Shape()
    const rr = 0.1 + hash(d + 9) * 0.12
    c.absellipse(Math.cos(a) * r, Math.sin(a) * r, rr, rr, 0, Math.PI * 2)
    shapes.push(c)
  }
  const puddle = new THREE.ShapeGeometry(shapes)
  _ink = { drop, puddle, bead: new THREE.SphereGeometry(1, 10, 8) }
  return _ink
}

// a paper-tear ring for the bud's neck
let _tear
function tearGeo() {
  if (_tear) return _tear
  const s = new THREE.Shape()
  const N = 22
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const r = i % 2 ? 1.0 : 1.32 + 0.15 * hash(i)
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  const h = new THREE.Path()
  h.absellipse(0, 0, 0.72, 0.72, 0, Math.PI * 2, true)
  s.holes.push(h)
  _tear = new THREE.ShapeGeometry(s)
  return _tear
}

// pupils: a solid block cursor and its hollow frame
let _pupils
function pupilGeos() {
  if (_pupils) return _pupils
  const solid = new RoundedBoxGeometry(2, 2, 2, 3, 0.55)
  const bars = []
  const T = 0.55
  for (const s of [-1, 1]) {
    bars.push(new THREE.BoxGeometry(2, T, 2).translate(0, s * (1 - T / 2), 0))
    bars.push(new THREE.BoxGeometry(T * 0.75, 2 - 2 * T, 2).translate(s * (1 - (T * 0.75) / 2), 0, 0))
  }
  _pupils = { solid, frame: mergeGeometries(bars) }
  return _pupils
}

// ---------------------------------------------------------------- the figure
const _v = new THREE.Vector3()
const _v2 = new THREE.Vector3()
const _v3 = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _s = new THREE.Vector3()
const _m = new THREE.Matrix4()
const _m2 = new THREE.Matrix4()
const Y = new THREE.Vector3(0, 1, 0)
const RING = 0.17

function frameOn(n) {
  const z = n.clone().normalize()
  const x = new THREE.Vector3().crossVectors(Y, z).normalize()
  const y = new THREE.Vector3().crossVectors(z, x)
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
}

export function make({ seed = 1 } = {}) {
  const root = new THREE.Group()
  root.name = 'octopus'
  const rig = new THREE.Group()
  root.add(rig)

  // per-figure chromatophores (shared by every printed material on her)
  const U = {
    uPale: { value: 0 },
    uBand: { value: 0 },
    uPink: { value: 0 },
    uStamp: { value: stampTex(false, true) },
    uStampOn: { value: 1 },
    uStampR: { value: new THREE.Vector4(0.012, 0.8, 0.1, 0.075) },
  }
  const skin = printMat(U, COL.mustard)
  const skin2 = printMat(U, COL.mustard, { side: THREE.DoubleSide })
  const ridgeMat = printMat(U, COL.ridge)
  const headMat = printMat(U, COL.mustard, { head: true })

  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 28),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false }),
  )
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  // ---- arms: one instanced mesh, one outline
  const A = armShared()
  const geo = new THREE.BufferGeometry()
  for (const k of ['position', 'normal', 'uv']) geo.setAttribute(k, A.cyl.getAttribute(k))
  geo.setIndex(A.cyl.getIndex())
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(32), 4)
  const aW = new THREE.InstancedBufferAttribute(new Float32Array(32), 4)
  const aX = new THREE.InstancedBufferAttribute(new Float32Array(32), 4)
  for (const a of [aP, aW, aX]) a.setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('aP', aP)
  geo.setAttribute('aW', aW)
  geo.setAttribute('aX', aX)
  const arms = new THREE.InstancedMesh(geo, armToonMat(U), 8)
  arms.customDepthMaterial = A.depth
  arms.frustumCulled = false
  arms.castShadow = true
  const armsOl = new THREE.InstancedMesh(geo, A.ol, 8)
  armsOl.name = 'outline'
  armsOl.instanceMatrix = arms.instanceMatrix
  armsOl.frustumCulled = false
  rig.add(arms, armsOl)

  // ---- body: arm ring -> head (one teardrop: face bulb + mantle)
  const body = new THREE.Group()
  rig.add(body)
  const head = new THREE.Group() // squash/stretch lives here
  body.add(head)
  const web = part(new THREE.SphereGeometry(0.25, 24, 14), skin, 0.01)
  web.scale.set(1, 0.55, 1)
  web.position.y = 0.04
  head.add(web)
  const HG = headGeo()
  const headMesh = new THREE.Mesh(HG, headMat)
  headMesh.castShadow = true
  headMesh.scale.set(...HEAD_S)
  head.add(headMesh)
  const hol = new THREE.Mesh(HG, olMat(0.013))
  hol.name = 'outline'
  headMesh.add(hol)
  // the press slipped: a second navy hull, offset down and to her left
  const hmis = new THREE.Mesh(HG, olMat(0.006, [0.016, -0.012, 0.0]))
  hmis.name = 'outline'
  headMesh.add(hmis)

  // ---- lower face: mouth + cheeks on a patch of the face bulb
  const FPHI = 1.5
  const mouthMat = new THREE.MeshBasicMaterial({ map: mouthTex('flat', 1, 0, 0), transparent: true, depthWrite: false, toneMapped: false })
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(FACE_R * 1.004, 24, 12, Math.PI / 2 - FPHI / 2, FPHI, 1.38, 0.8), mouthMat)
  mouth.position.y = FACE_Y
  mouth.renderOrder = 2
  headMesh.add(mouth)

  // ---- exec band: a paper band round the mantle, the program's name on it
  const BY = 0.72
  const BH = 0.17
  const bandMat = new THREE.MeshToonMaterial({ map: bandTex('ps', false), gradientMap: ramp2(), side: THREE.DoubleSide })
  const band = new THREE.Mesh(new THREE.CylinderGeometry(headR(BY + BH / 2) + 0.016, headR(BY - BH / 2) + 0.016, BH, 48, 1, true), bandMat)
  band.position.set(0, BY, -headBend(BY))
  band.rotation.x = -Math.atan(headBendD(BY))
  band.visible = false
  headMesh.add(band)

  // ---- eyes: sclera, cursor-block pupil (solid / hollow), two lids, a brow ridge
  const PG = pupilGeos()
  const eyes = []
  for (const side of [1, -1]) {
    const n = new THREE.Vector3(0.43 * side, 0.4, 0.81).normalize()
    const g = new THREE.Group()
    g.position.set(n.x * FACE_R * HEAD_S[0] * 0.86, FACE_Y * HEAD_S[1] + n.y * FACE_R * HEAD_S[1] * 0.86, n.z * FACE_R * HEAD_S[2] * 0.86)
    g.quaternion.copy(frameOn(new THREE.Vector3(0.3 * side, 0.12, 1)))
    head.add(g)
    const ball = part(new THREE.SphereGeometry(EYE_R, 28, 20), COL.cream, 0.01)
    g.add(ball)
    const look = new THREE.Group()
    g.add(look)
    const pupilG = new THREE.Group()
    pupilG.position.z = EYE_R * 0.9
    const pupil = new THREE.Mesh(PG.solid, basic(COL.navy))
    const frame = new THREE.Mesh(PG.frame, basic(COL.navy))
    pupilG.add(pupil, frame)
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), basic('#ffffff'))
    glint.position.set(0.014, 0.02, 0.03)
    pupilG.add(glint)
    look.add(pupilG)
    const lidGeoU = new THREE.SphereGeometry(EYE_R * 1.1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    const lidGeoL = new THREE.SphereGeometry(EYE_R * 1.08, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
    const mkLid = (lg, lash) => {
      const tilt = new THREE.Group()
      const swing = new THREE.Group()
      const lid = new THREE.Mesh(lg, skin2)
      lid.castShadow = true
      swing.add(lid)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(lg.parameters.radius, lash, 6, 36), basic(COL.navy))
      rim.rotation.x = Math.PI / 2
      swing.add(rim)
      tilt.add(swing)
      g.add(tilt)
      return { tilt, swing }
    }
    const up = mkLid(lidGeoU, 0.013)
    const lo = mkLid(lidGeoL, 0.006)
    const browG = new THREE.Group()
    browG.position.set(0, EYE_R * 0.9, EYE_R * 0.35)
    const ridge = part(new THREE.TorusGeometry(EYE_R * 0.95, 0.036, 10, 20, Math.PI * 0.7), ridgeMat, 0.009)
    ridge.rotation.z = Math.PI * 0.15
    ridge.position.y = -EYE_R * 0.72
    ridge.scale.set(1, 1, 0.7)
    browG.add(ridge)
    g.add(browG)
    eyes.push({ side, g, look, pupilG, pupil, frame, glint, up, lo, browG })
  }

  // ---- the trench: four flared panels (back vent between the middle two),
  // gaps where the arms come out, pointed lapels at the open front, a belt
  const coat = new THREE.Group()
  body.add(coat)
  const coatMat = toon(COL.navy, { side: THREE.DoubleSide })
  const capeProf = [[0.26, 0.1], [0.31, 0.06], [0.39, -0.03], [0.46, -0.14], [0.52, -0.22], [0.5, -0.235]].map(([r, y]) => new THREE.Vector2(r, y))
  for (const [a, b] of [[0.95, 2.02], [2.2, 3.1], [3.18, 4.08], [4.26, 5.33]]) coat.add(part(new THREE.LatheGeometry(capeProf, 14, a, b - a), coatMat, 0.008))
  const beltProf = [[0.392, -0.05], [0.405, -0.02], [0.405, 0.01], [0.392, 0.03]].map(([r, y]) => new THREE.Vector2(r, y))
  const belt = part(new THREE.LatheGeometry(beltProf, 40, 0.95, Math.PI * 2 - 1.9), toon(COL.ridge, { side: THREE.DoubleSide }), 0.006)
  belt.position.y = -0.02
  coat.add(belt)
  // the knot and its two tails, at her left front edge
  {
    const a = 1.02
    const knot = part(new THREE.SphereGeometry(0.035, 10, 8), COL.ridge, 0.006)
    knot.position.set(Math.sin(a) * 0.42, -0.035, Math.cos(a) * 0.42)
    knot.scale.set(1, 0.8, 0.6)
    coat.add(knot)
    for (const [dx, rz] of [[-0.012, 0.18], [0.02, -0.22]]) {
      const tail = part(new THREE.BoxGeometry(0.03, 0.12, 0.012).translate(0, -0.06, 0), COL.ridge, 0.005)
      tail.position.set(Math.sin(a) * 0.43 + dx, -0.05, Math.cos(a) * 0.43)
      tail.rotation.set(0, a, rz)
      coat.add(tail)
    }
  }
  const collarMat = coatMat
  for (const [a, b] of [[0.85, 3.08], [3.2, 5.43]]) {
    const c = part(new THREE.CylinderGeometry(0.42, 0.3, 0.19, 24, 1, true, a, b - a), collarMat, 0.008)
    c.position.y = 0.15
    c.rotation.x = -0.18
    coat.add(c)
  }
  const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.42, 0.035, 32, 1, true, 0.85, Math.PI * 2 - 1.7), basic(COL.mustard, { side: THREE.DoubleSide }))
  collarBand.position.set(0, 0.15 + 0.095 * Math.cos(0.18), 0.095 * Math.sin(0.18))
  collarBand.rotation.x = -0.18
  coat.add(collarBand)
  // lapels: pointed flaps folded out at the open front
  for (const side of [1, -1]) {
    const a0 = 0.95 * side
    const a1 = 1.32 * side
    const P = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r]
    const v = [...P(0.3, 0.09, a0), ...P(0.44, -0.12, a0 * 0.92), ...P(0.4, 0.03, a1)]
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    lg.computeVertexNormals()
    const lap = new THREE.Mesh(lg, coatMat)
    lap.scale.setScalar(1.04)
    coat.add(lap)
    const edge = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...P(0.3, 0.09, a0)), new THREE.Vector3(...P(0.44, -0.12, a0 * 0.92)), new THREE.Vector3(...P(0.4, 0.03, a1))].map((p) => p.multiplyScalar(1.04))), 8, 0.006, 4),
      basic(COL.mustard),
    )
    coat.add(edge)
    for (const y of [-0.1, -0.17]) {
      const btn = part(new THREE.SphereGeometry(0.022, 10, 8), COL.mustard, 0.005)
      btn.position.set(...P(0.47 + (y + 0.1) * -0.6, y, 1.12 * side))
      coat.add(btn)
    }
  }

  // ---- ink: drops (instanced), their cream highlight notches, a puddle
  const IG = inkGeos()
  const NDROP = 14
  const inkMat = basic(COL.navy)
  const drops = new THREE.InstancedMesh(IG.drop, inkMat, NDROP)
  const notches = new THREE.InstancedMesh(IG.bead, basic(COL.cream), NDROP)
  for (const m of [drops, notches]) {
    m.frustumCulled = false
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }
  const puddle = new THREE.Mesh(IG.puddle, inkMat)
  puddle.rotation.x = -Math.PI / 2
  const puddleHi = new THREE.Mesh(new THREE.CircleGeometry(1, 16), basic(COL.cream))
  puddleHi.rotation.x = -Math.PI / 2
  const ink = new THREE.Group()
  ink.add(drops, notches, puddle, puddleHi)
  rig.add(ink)
  const DROPS = []
  for (let i = 0; i < NDROP; i++) {
    const a = 0.35 + (i / (NDROP - 1)) * 2.0 + (hash(i * 3.1 + seed) - 0.5) * 0.35 // from her left round to the back
    const sp = 1.1 + hash(i * 1.7 + seed) * 1.0
    DROPS.push({ vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, vy: 1.4 + hash(i * 5.3 + seed) * 1.3, r: 0.05 + hash(i * 7.7) * 0.045, d: hash(i * 2.9) * 0.15 })
  }

  // ---- the bud (fork): a swelling arm tip with eyes, a paper-tear neck
  const bud = new THREE.Group()
  {
    const bulb = part(new THREE.SphereGeometry(1, 20, 14), skin, 0.08)
    bulb.scale.set(1, 1.08, 1)
    bud.add(bulb)
    for (const s of [1, -1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), basic(COL.cream))
      e.position.set(0.36 * s, 0.2, 0.8)
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.1), basic(COL.navy))
      p.position.set(0.36 * s, 0.2, 1.1)
      bud.add(e, p)
    }
  }
  bud.visible = false
  rig.add(bud)
  const tear = new THREE.Mesh(tearGeo(), basic(COL.navy, { side: THREE.DoubleSide }))
  tear.visible = false
  rig.add(tear)
  const swell = part(new THREE.SphereGeometry(1, 16, 12), skin, 0.1) // reap: a gulp up the arm
  swell.visible = false
  rig.add(swell)

  // ---- props
  const loupe = new THREE.Group()
  {
    const rimG = part(new THREE.TorusGeometry(0.085, 0.017, 10, 32), COL.mustard, 0.008)
    rimG.position.y = 0.2
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.085, 28), new THREE.MeshBasicMaterial({ color: '#dff4ef', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }))
    lens.position.y = 0.2
    const shine = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.062, 16, 1, 0.5, 1.0), basic('#ffffff', { side: THREE.DoubleSide }))
    shine.position.set(0, 0.2, 0.003)
    const handle = part(new THREE.CylinderGeometry(0.016, 0.02, 0.13, 10), COL.navy, 0.006)
    handle.position.y = 0.06
    loupe.add(rimG, lens, shine, handle)
  }
  rig.add(loupe)
  const roll = new THREE.Group()
  {
    const drum = part(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 18), COL.paper, 0.007)
    drum.rotation.z = Math.PI / 2
    const caps = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.17, 12), basic(COL.navy))
    caps.rotation.z = Math.PI / 2
    roll.add(drum, caps)
  }
  rig.add(roll)
  // the unspooled tape: a strip rebuilt each frame between the roll and the free end
  const TSEG = 16
  const tapeGeo = new THREE.PlaneGeometry(1, 1, 1, TSEG)
  tapeGeo.attributes.position.setUsage(THREE.DynamicDrawUsage)
  const tape = new THREE.Mesh(tapeGeo, new THREE.MeshBasicMaterial({ map: tapeTex(), side: THREE.DoubleSide, toneMapped: false }))
  tape.frustumCulled = false
  rig.add(tape)
  // background jobs: tags on threads, hung from successive arms
  const JOBS = [
    [3, 0.5],
    [2, 0.42],
    [1, 0.5],
  ].map(([arm, s], i) => {
    const g = new THREE.Group()
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 4).translate(0, -0.065, 0), basic(COL.navy))
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25).translate(0, -0.25, 0), new THREE.MeshBasicMaterial({ map: jobTex(i + 1), transparent: true, side: THREE.DoubleSide, toneMapped: false }))
    g.add(thread, tag)
    rig.add(g)
    return { g, arm, s }
  })
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2).translate(0, -0.09, 0), new THREE.MeshBasicMaterial({ map: slipTex(), side: THREE.DoubleSide, toneMapped: false }))
  rig.add(slip)

  // ---------------------------------------------------------------- state
  let execName = null
  let bandKey = ''
  let stampKey = ''
  const cur = {}
  for (const a of ARMS) cur[a.id] = {}
  const armM = []
  for (let i = 0; i < 8; i++) armM.push(new THREE.Matrix4())
  const tip = new THREE.Vector3()
  const tan = new THREE.Vector3()

  function tipOf(i, s, outPos, outTan) {
    spineAt(cur[ARMS[i].id], s, outPos, outTan)
    outPos.applyMatrix4(armM[i])
    if (outTan) outTan.transformDirection(armM[i])
    return outPos
  }
  function propAt(obj, i, s, up = 'tan') {
    tipOf(i, s, tip, tan)
    obj.position.copy(tip)
    if (up === 'tan') obj.quaternion.setFromUnitVectors(Y, tan)
    else obj.quaternion.identity()
  }

  const fig = {
    id: 'octopus',
    root,
    rig,
    crown: new THREE.Vector3(),
    budTip: new THREE.Vector3(),
    parts: { body, head, headMesh, eyes, arms, loupe, roll, tape, slip, ink, bud },
    exec(name) {
      execName = name || null
    },
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      const scl = o.scale ?? 1
      rig.scale.setScalar(scl)
      const sd = seed * 1.37
      const grown = scl > 0.85 // lab fallbacks only drive the full-size parent

      // ---- pose blend
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      const B = { ...BODY0 }
      for (const a of ARMS) Object.assign(cur[a.id], IDLE[a.id])
      let poseW = 0
      for (const [k, w] of Object.entries(pose)) {
        const P = POSES[k]
        if (!P || !w) continue
        if (k !== 'idle') poseW += w
        for (const [bk, bv] of Object.entries(P.body || {})) B[bk] += (bv - BODY0[bk]) * w
        for (const [id, pv] of Object.entries(P.arms || {})) {
          const c = cur[id]
          for (const kk of KEYS) if (pv[kk] != null) c[kk] += (pv[kk] - IDLE[id][kk]) * w
        }
      }
      const idleW = clamp01(1 - poseW)
      const F = mixFace(o.emote)
      B.stretch += F.stretch

      // ---- fork bud / reap (FL arm)
      const labFork = grown ? labNum('fork') : null
      let budU = o.bud ?? labNum('bud') ?? (labFork != null ? clamp01(labFork / 0.55) : 0)
      let reapU = o.reap ?? labNum('reap') ?? (labFork != null && labFork > 3.95 ? clamp01((labFork - 3.95) / 0.6) : 0)
      if (!grown) budU = reapU = 0
      // arm weight: lift 0..0.4, hold to 0.7, curl back and settle by 1
      const budArmW = budU <= 0 || budU >= 1 ? 0 : budU < 0.4 ? ease(budU / 0.4) : budU < 0.7 ? 1 : 1 - ease((budU - 0.7) / 0.3)
      const reapArmW = reapU <= 0 || reapU >= 1 ? 0 : reapU < 0.35 ? ease(reapU / 0.35) : reapU < 0.75 ? 1 : 1 - ease((reapU - 0.75) / 0.25)
      for (const [W, P] of [[budArmW, BUDARM], [reapArmW, REAPARM]]) {
        if (!W) continue
        const c = cur.FL
        for (const kk of KEYS) if (P[kk] != null) c[kk] += (P[kk] - c[kk]) * W
      }
      if (budU > 0.45 && budU < 1) cur.FL.p3 += Math.sin(Math.PI * clamp01((budU - 0.45) / 0.55)) * 2.4 // the torn tip curls back
      if (budArmW) {
        B.ly += 0.45 * budArmW
        B.lp -= 0.25 * budArmW
        B.tilt -= 0.06 * budArmW
      }
      if (reapArmW) {
        B.ly += 0.4 * reapArmW
        B.lp += 0.2 * reapArmW
      }

      // ---- life: breathing, arm-tip curling, pose wiggles, an idle fidget
      const breathe = Math.sin(t * 2.0 + sd) * 0.5 + 0.5
      for (let i = 0; i < 8; i++) {
        const c = cur[ARMS[i].id]
        const ph = t * 1.3 + i * 1.7 + sd
        c.p3 += Math.sin(ph) * 0.35
        c.w1 += Math.sin(ph * 0.7 + 1) * 0.12
      }
      cur.SL.p3 += Math.sin(t * 0.8 + sd) * 1.1 * idleW
      cur.SL.w1 += Math.sin(t * 0.55 + sd * 2) * 0.3 * idleW
      cur.SL.p1 += Math.sin(t * 0.45 + sd) * 0.25 * idleW
      const pw = (k) => pose[k] || 0
      if (pw('wave')) {
        cur.FR.w0 += Math.sin(t * 7) * 0.45 * pw('wave')
        cur.FR.p2 += Math.sin(t * 7 - 1.2) * 0.9 * pw('wave')
      }
      if (pw('knock')) cur.FR.p0 += Math.max(0, Math.sin(t * 10)) * 0.4 * pw('knock')
      if (pw('type')) {
        for (const [id, f, off] of [['FL', 23, 0], ['FR', 19, 1], ['SL', 21, 2], ['SR', 17, 3]]) cur[id].p3 += Math.sin(t * f + off) * 0.7 * pw('type')
      }
      if (pw('think')) cur.FR.p3 += Math.sin(t * 6) * 0.25 * pw('think')
      if (pw('point')) cur.FR.p3 -= Math.sin(t * 1.3 + 1 * 1.7 + sd) * 0.3 * pw('point') // keep the pointer steady
      B.ly += Math.sin(t * 0.7 + sd) * 0.04
      B.lp += Math.sin(t * 0.53 + sd * 1.3) * 0.025
      B.tilt += Math.sin(t * 0.7 + sd * 2) * 0.025

      // ---- walk: a scuttle on the six lower arms
      const walking = o.walk != null
      let bob = 0
      const lift = {}
      if (walking) {
        const ph = o.walk * Math.PI * 2
        bob = Math.abs(Math.cos(ph)) * 0.05
        B.lean += 0.12
        B.tilt += Math.sin(ph) * 0.05
        const legs = [['BL', 0], ['TR', 0], ['BR', Math.PI], ['TL', Math.PI], ['SL', Math.PI * 0.5], ['SR', Math.PI * 1.5]]
        for (const [id, off] of legs) {
          const c = cur[id]
          if (!c.plant) continue
          c.w0 += Math.cos(ph + off) * 0.35
          lift[id] = Math.max(0, Math.sin(ph + off)) * 0.16
          c.p3 += Math.max(0, Math.sin(ph + off)) * 0.8
        }
        cur.FL.w0 += Math.sin(ph) * 0.25 * (1 - pw('point') - pw('notebook'))
        cur.FR.w0 -= Math.sin(ph) * 0.25 * (1 - pw('point'))
      }

      // ---- look target (eyes, and a little body yaw)
      let lookYaw = B.ly
      let lookPitch = B.lp
      if (o.look) {
        root.updateMatrixWorld(true)
        const eyeW = _v.set(0, B.h + FACE_Y + 0.12, 0.2)
        rig.localToWorld(eyeW)
        const d = _v2.copy(o.look).sub(eyeW)
        const fy = root.rotation.y
        const lx = Math.cos(fy) * d.x - Math.sin(fy) * d.z
        const lz = Math.sin(fy) * d.x + Math.cos(fy) * d.z
        const wy = THREE.MathUtils.clamp(Math.atan2(lx, lz), -1.3, 1.3)
        const wp = THREE.MathUtils.clamp(Math.atan2(d.y, Math.hypot(lx, lz)), -0.7, 0.6)
        const lw = o.lookWeight ?? 1
        B.yaw += wy * 0.45 * lw
        lookYaw += wy * 0.55 * lw
        lookPitch -= wp * lw
      }

      // ---- body transform
      body.position.set(0, B.h + bob + breathe * 0.008, 0)
      body.rotation.set(B.lean, B.yaw, -B.tilt, 'YXZ')
      const st = 1 + B.stretch + breathe * 0.012 + (o.talk || 0) * 0.015
      head.scale.set(1 / Math.sqrt(st), st, 1 / Math.sqrt(st))
      body.updateMatrix()

      // ---- arms
      for (let i = 0; i < 8; i++) {
        const A0 = ARMS[i]
        const c = cur[A0.id]
        const az = THREE.MathUtils.degToRad(A0.az)
        _m.makeRotationY(az - Math.PI / 2)
        _m.setPosition(Math.sin(az) * RING, 0, Math.cos(az) * RING)
        armM[i].multiplyMatrices(body.matrix, _m)
        c.w0 *= A0.side
        c.w1 *= A0.side
        if (c.plant > 0.5) {
          const e = armM[i].elements
          const unit = { ...c, len: 1 }
          let lo = 0
          for (let k = 1; k <= 16; k++) {
            spineAt(unit, k / 16, _v)
            lo = Math.min(lo, e[1] * _v.x + e[5] * _v.y + e[9] * _v.z)
          }
          const want = (lift[A0.id] || 0) - e[13]
          if (lo < -1e-3) c.len = THREE.MathUtils.clamp(want / lo, 0.4, 1.8)
        }
        aP.setXYZW(i, c.p0, c.p1, c.p2, c.len)
        aW.setXYZW(i, c.w0, c.w1, c.r0, c.rt)
        aX.setXYZW(i, 1, c.p3, 0, 0)
        arms.setMatrixAt(i, armM[i])
      }
      aP.needsUpdate = aW.needsUpdate = aX.needsUpdate = true
      arms.instanceMatrix.needsUpdate = true

      // ---- bud / tear / swell
      tipOf(0, 1, tip, tan)
      bud.visible = budU > 0 && budU < 0.72
      tear.visible = budU > 0.4 && budU < 0.78
      if (bud.visible || tear.visible) {
        const grow = ease(clamp01(budU / 0.4))
        const pinch = clamp01((budU - 0.4) / 0.3)
        const r = 0.035 + 0.09 * grow
        // the bulb rides out along the arm's tangent as it pinches off
        _v.copy(tan).multiplyScalar(r * 0.8 + 0.09 * ease(pinch))
        bud.position.copy(tip).add(_v)
        bud.scale.setScalar(r)
        bud.quaternion.setFromEuler(_e.set(0, B.yaw + 0.25, 0))
        fig.budTip.copy(bud.position)
        if (tear.visible) {
          const tk = clamp01((budU - 0.4) / 0.38)
          tear.position.copy(tip).add(_v.copy(tan).multiplyScalar(0.03 + 0.05 * tk))
          tear.quaternion.setFromUnitVectors(_v2.set(0, 0, 1), tan)
          tear.scale.setScalar(0.03 + 0.03 * Math.sin(Math.PI * tk))
        }
      } else {
        _v.copy(tan).multiplyScalar(0.08)
        fig.budTip.copy(tip).add(_v)
      }
      swell.visible = reapU > 0.35 && reapU < 0.92
      if (swell.visible) {
        const k = clamp01((reapU - 0.35) / 0.55)
        tipOf(0, 1 - ease(k), _v3)
        swell.position.copy(_v3)
        swell.scale.setScalar(0.06 + 0.035 * Math.sin(Math.PI * k))
      }

      // ---- props
      const nb = clamp01(o.notebook ?? pw('notebook'))
      propAt(loupe, 3, 0.93)
      loupe.visible = !execName
      propAt(roll, 2, 0.95, 'none')
      roll.rotation.set(0, B.yaw, 0)
      roll.visible = !execName
      tape.visible = nb > 0.3 && !execName
      if (tape.visible) {
        const a = _v.copy(roll.position).add(_v3.set(0, -0.04, 0.02))
        tipOf(1, 0.96, _v2)
        const k = ease((nb - 0.3) / 0.7)
        const bEnd = _v2.lerp(a, 1 - k)
        const fwd = _v3.set(Math.sin(B.yaw), 0, Math.cos(B.yaw))
        const dir = new THREE.Vector3().subVectors(bEnd, a)
        const len = dir.length()
        dir.normalize()
        const wv = new THREE.Vector3().crossVectors(dir, fwd).normalize().multiplyScalar(0.08)
        const P = tapeGeo.attributes.position
        for (let j = 0; j <= TSEG; j++) {
          const u = j / TSEG
          const bow = Math.sin(Math.PI * u)
          const cx = a.x + (bEnd.x - a.x) * u + fwd.x * bow * 0.09 * len
          const cy = a.y + (bEnd.y - a.y) * u - bow * 0.07 * len
          const cz = a.z + (bEnd.z - a.z) * u + fwd.z * bow * 0.09 * len
          // a little twist so it reads as a curling strip
          const tw = Math.cos(u * 1.2)
          P.setXYZ(j * 2, cx - wv.x * tw, cy - wv.y * tw, cz - wv.z * tw)
          P.setXYZ(j * 2 + 1, cx + wv.x * tw, cy + wv.y * tw, cz + wv.z * tw)
        }
        P.needsUpdate = true
      }
      const nJobs = execName ? 0 : Math.round(THREE.MathUtils.clamp(o.jobs ?? (grown ? labNum('jobs') : null) ?? 1, 0, 3))
      JOBS.forEach((J, i) => {
        J.g.visible = i < nJobs
        if (!J.g.visible) return
        propAt(J.g, J.arm, J.s, 'none')
        J.g.rotation.set(Math.sin(t * 1.9 + sd + i) * 0.12, B.yaw + (i === 0 ? -0.5 : i === 1 ? 0.5 : -0.2), Math.sin(t * 2.3 + sd + i * 2) * 0.1)
      })
      slip.visible = (o.slip ?? 0) > 0.5
      if (slip.visible) {
        propAt(slip, 1, 0.97, 'none')
        slip.rotation.set(0, B.yaw - 0.3, 0)
      }

      // ---- cursor: pupils blink solid / hollow; the stamp's underscore with them
      const hollow = !!o.cursor && !execName && Math.floor(t * 2) % 2 === 1
      const sk = `${!!o.root}|${!hollow}`
      if (sk !== stampKey) {
        stampKey = sk
        U.uStamp.value = stampTex(!!o.root, !hollow)
        collarBand.material.color.set(o.root ? COL.pink : COL.mustard)
      }
      U.uStampOn.value = execName ? 0 : 1
      band.visible = !!execName
      if (execName) {
        const bk = `${execName}|${!!o.root}`
        if (bk !== bandKey) {
          bandKey = bk
          bandMat.map = bandTex(execName, !!o.root)
          bandMat.needsUpdate = true
        }
      }

      // ---- chromatophores
      U.uPale.value = F.pale
      U.uBand.value = F.band
      U.uPink.value = o.root ? 1 : 0

      // ---- face
      const blink = Math.max(blinkAt(t, seed), o.blink || 0)
      for (const E of eyes) {
        const k = E.side > 0 ? 0 : 1
        const uL = Math.max(F.uL[k] + B.lid, blink)
        const uLo = F.uLo[k] + blink * 0.15
        E.up.tilt.rotation.z = F.tilt[k] * E.side
        E.lo.tilt.rotation.z = -F.tilt[k] * E.side * 0.4
        E.up.swing.rotation.x = THREE.MathUtils.lerp(-1.25, Math.PI / 2 + 0.05, THREE.MathUtils.clamp(uL, -0.2, 1))
        E.lo.swing.rotation.x = THREE.MathUtils.lerp(1.15, -Math.PI / 2 * 0.62, THREE.MathUtils.clamp(uLo, 0, 1))
        const [raise, btilt] = F.brow[k]
        E.browG.position.y = EYE_R * 0.9 + raise + (k === 1 ? B.brow1 : 0) + (uL - 0.1) * -0.015
        E.browG.rotation.z = btilt * E.side * 0.8
        // centred on her front: cancel the eye socket's outward turn
        E.look.rotation.set(
          THREE.MathUtils.clamp(lookPitch + 0.1, -0.6, 0.7) * 0.9,
          THREE.MathUtils.clamp(lookYaw - 0.27 * E.side, -0.8, 0.8),
          0,
          'YXZ',
        )
        E.pupil.scale.set(0.038 * F.pup[0], 0.054 * F.pup[1], 0.014)
        E.frame.scale.copy(E.pupil.scale)
        E.pupil.visible = !hollow
        E.frame.visible = hollow
        E.glint.visible = !hollow
      }
      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
      const talkQ = talk > 0.08 ? Math.max(1, Math.round(talk * 5)) : 0
      const smileQ = Math.round(THREE.MathUtils.clamp(F.smile, -1, 1) * 4)
      const blushQ = Math.round(F.blush * 3)
      const mt = mouthTex(F.mouth, smileQ, talkQ, blushQ)
      if (mouthMat.map !== mt) mouthMat.map = mt
      mouth.rotation.y = F.side * 2

      // ---- ink: drops squirt from her siphon, fly, and settle into a puddle
      const inkU = clamp01(o.ink ?? (grown ? labNum('ink') : null) ?? F.ink)
      ink.visible = inkU > 0.02
      if (ink.visible) {
        const sip = _v3.set(0.3, 0.1, -0.1).applyMatrix4(body.matrix)
        const T = inkU * 1.15
        const G = 6.5
        DROPS.forEach((D, i) => {
          const tt = Math.max(0, T - D.d)
          // when does it hit the floor?
          const tl = (D.vy + Math.sqrt(D.vy * D.vy + 2 * G * sip.y)) / G
          const landed = tt >= tl
          const tc = Math.min(tt, tl)
          const px = sip.x + D.vx * tc
          const pz = sip.z + D.vz * tc
          const py = Math.max(0.006, sip.y + D.vy * tc - 0.5 * G * tc * tc)
          const r = D.r * (tt > 0 ? 1 : 0)
          if (!landed) {
            _v.set(D.vx, D.vy - G * tc, D.vz).normalize().negate()
            _q.setFromUnitVectors(Y, _v)
            const sq = 1 + Math.min(0.8, _v2.set(D.vx, D.vy - G * tc, D.vz).length() * 0.12)
            drops.setMatrixAt(i, _m2.compose(_v2.set(px, py, pz), _q, _s.set(r / sq ** 0.5, r * sq, r / sq ** 0.5)))
            notches.setMatrixAt(i, _m2.compose(_v2.set(px + r * 0.3, py + r * 0.35, pz + r * 0.6), _q.identity(), _s.setScalar(r * 0.28)))
          } else {
            const sp = 1 + Math.min(1, (tt - tl) * 6) * 0.9
            _q.identity()
            drops.setMatrixAt(i, _m2.compose(_v2.set(px, 0.006, pz), _q, _s.set(r * 1.5 * sp, r * 0.16, r * 1.5 * sp)))
            notches.setMatrixAt(i, _m2.compose(_v2.set(px + r * 0.5, 0.012, pz + r * 0.5), _q, _s.set(r * 0.45, r * 0.06, r * 0.28)))
          }
        })
        drops.instanceMatrix.needsUpdate = true
        notches.instanceMatrix.needsUpdate = true
        const pk = ease(clamp01((inkU - 0.45) / 0.55))
        puddle.visible = puddleHi.visible = pk > 0.01
        puddle.position.set(sip.x + 0.38, 0.005, sip.z - 0.12)
        puddle.scale.setScalar(0.26 * pk)
        puddle.rotation.z = seed
        puddleHi.position.set(puddle.position.x + 0.06 * pk, 0.008, puddle.position.z - 0.07 * pk)
        puddleHi.scale.set(0.05 * pk, 0.025 * pk, 1)
      }

      // ---- crown
      root.updateMatrixWorld(true)
      rig.localToWorld(fig.budTip)
      headMesh.localToWorld(fig.crown.set(0, HEAD_TOP, -headBend(HEAD_TOP)))
      fig.crown.y += 0.05
    },
  }
  fig.set({ t: 0 })
  return fig
}
