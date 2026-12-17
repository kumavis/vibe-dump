// Big Face: the detective is one big, soft gumdrop of printed felt that is
// almost all face, on two stubby boots. No coat to sit in: her costume is
// sewn straight onto the felt (mustard lapels and belt, a turned-up collar
// flap at the back of her head, a short navy cape with a mustard lining that
// swings when she walks). The face is a puppet rig: it SLIDES round the felt
// to look at things while the body stays put; hemisphere lids slide and tilt
// over domed eyes with one heavy navy lash line; cursor-bar pupils dart and
// dilate; brows are tapered curves with inner / middle / outer control;
// cheek pads swell up into the eyes so a smile closes them into crescents; a
// wide navy viseme mouth drops the whole body on every syllable. Her prompt
// grows from her crown on a felt stalk that wilts when she worries, stands
// rigid when she's determined and bounces when she's pleased. exec lifts a
// felt flap on the copy's face to show the program's name stitched beneath,
// and swaps the "$" for a four-sided paper lantern with the name on it.
import * as THREE from 'three'
import { toonRamp, outline, hash, blinkAt } from '../../rig.js'

export const meta = {
  id: 'bigface',
  name: 'Big Face',
  pitch:
    'All face: a printed-felt gumdrop on two boots whose face slides round her body to look at things. Crescent-smiling cheek pads, tapered curve brows, cursor-bar pupils, a wide navy viseme mouth that bounces her whole body, and a "$" on a stalk that wilts, stiffens and bounces with her mood. exec lifts a flap on the copy\'s face to show the program name stitched underneath.',
  order: 25,
}

const C = {
  felt: '#F1DEB8',
  lid: '#E2C694',
  socket: '#D8BC8C',
  cheek0: '#F0D9AA',
  cheek1: '#F0CD86',
  mustard: '#E7B03A',
  mustardDark: '#C9962E',
  navy: '#1F2A44',
  navyHi: '#33466F',
  cream: '#F7EEDB',
  pink: '#FF4F7B',
  tongue: '#D9A23A',
}

// ---------------------------------------------------------------- materials
// printed felt: a fine halftone screen with a little fibre, like a felt sheet
// run through the same press as the city
let _felt
function feltTex() {
  if (_felt) return _felt
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#f4f4f4'
  g.fillRect(0, 0, 256, 256)
  const S = 8
  for (let j = 0; j < 256 / S; j++)
    for (let i = 0; i < 256 / S; i++) {
      const x = i * S + (j % 2) * (S / 2) + S / 4
      const y = j * S + S / 2
      const n = 0.5 + 0.5 * Math.sin(i * 0.39 + j * 0.21) * Math.cos(j * 0.33 - i * 0.12)
      g.fillStyle = `rgba(40,30,20,${0.06 + 0.05 * n})`
      g.beginPath()
      g.arc(x, y, 1.1 + 1.5 * n, 0, Math.PI * 2)
      g.fill()
    }
  g.lineWidth = 1
  for (let i = 0; i < 900; i++) {
    const x = hash(i * 1.13) * 256
    const y = hash(i * 2.71 + 5) * 256
    const a = hash(i * 3.3 + 1) * Math.PI * 2
    const l = 2 + hash(i * 4.1) * 5
    g.strokeStyle = hash(i * 5.7) > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.05)'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
  _felt = new THREE.CanvasTexture(c)
  _felt.wrapS = _felt.wrapT = THREE.RepeatWrapping
  _felt.colorSpace = THREE.SRGBColorSpace
  _felt.anisotropy = 4
  return _felt
}
const _mats = new Map()
function rimify(m, rim) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{ float fr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.4);
         outgoingLight += vec3(1.0, 0.94, 0.82) * fr * ${rim.toFixed(3)}; }
       #include <opaque_fragment>`,
    )
  }
  m.customProgramCacheKey = () => `bigface-felt-${rim}`
}
// toon felt: the city's toon ramp, the printed felt texture, a fuzzy rim
function felt(color, { rim = 0.3, map = true, side = THREE.FrontSide, repeat = 3 } = {}) {
  const key = `${color}|${rim}|${map}|${side}|${repeat}`
  if (_mats.has(key)) return _mats.get(key)
  let tex = null
  if (map) {
    tex = feltTex().clone()
    tex.repeat.set(repeat, repeat)
  }
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(), map: tex, side })
  if (rim) rimify(m, rim)
  _mats.set(key, m)
  return m
}
function mesh(geo, mat, ol = 0.01) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  if (ol) outline(m, ol)
  return m
}

// ---------------------------------------------------------------- body profile
// local y (0 = the bottom of the body, which sits BASE above the ground)
const BASE = 0.16
// the felt is pressed a little flatter front-to-back than it is wide, like a
// puppet's head
const DEPTH = 0.84
// squash and stretch pivot (body-local y): the belly and jaw do the work
const PIVOT = 0.6
// an upside-down teardrop: a huge round face on top, tapering to the boots
const RAW = [
  [0, 0], [0.2, 0.01], [0.3, 0.05], [0.36, 0.13], [0.4, 0.25], [0.45, 0.4], [0.5, 0.55], [0.545, 0.72], [0.568, 0.89],
  [0.57, 1.03], [0.55, 1.18], [0.505, 1.31], [0.435, 1.425], [0.335, 1.515], [0.2, 1.575], [0.08, 1.6], [0, 1.605],
]
const TOP = 1.605
const PROF = new THREE.SplineCurve(RAW.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(120)
PROF[0].set(0, 0)
PROF[PROF.length - 1].set(0, TOP)
const RT = [] // R(y) sampled every 5 mm
{
  let j = 0
  for (let i = 0; i <= 340; i++) {
    const y = i * 0.005
    while (j < PROF.length - 2 && PROF[j + 1].y < y) j++
    const a = PROF[j]
    const b = PROF[j + 1]
    const k = b.y > a.y ? Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))) : 0
    RT.push(Math.max(0, a.x + (b.x - a.x) * k))
  }
}
function R(y) {
  const f = Math.min(339.999, Math.max(0, y / 0.005))
  const i = Math.floor(f)
  return RT[i] + (RT[i + 1] - RT[i]) * (f - i)
}
const dR = (y) => (R(y + 0.02) - R(y - 0.02)) / 0.04
// a point on the body at angle th (0 = front, + toward her left) and height y,
// pushed out along the normal; n gets the normal
function surf(th, y, out = 0, p = new THREE.Vector3(), n = new THREE.Vector3()) {
  const r = R(y)
  n.set(Math.sin(th), -dR(y), Math.cos(th)).normalize()
  return p.set(r * Math.sin(th), y, r * Math.cos(th)).addScaledVector(n, out)
}
// x across the face (arc length, + her left) instead of an angle
const fsurf = (x, y, out, p, n) => surf(x / Math.max(0.05, R(y)), y, out, p, n)

// ---------------------------------------------------------------- dynamic tubes + grids
function makeTube(N, M, loop = false) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * M * 3), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * M * 3), 3))
  const idx = []
  const segs = loop ? N : N - 1
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < M; j++) {
      const i2 = (i + 1) % N
      const a = i * M + j
      const b = i * M + ((j + 1) % M)
      const c = i2 * M + j
      const d = i2 * M + ((j + 1) % M)
      idx.push(a, b, c, b, d, c)
    }
  g.setIndex(idx)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3)
  g.userData = { N, M, loop }
  return g
}
const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const _c = new THREE.Vector3()
const _tn = new THREE.Vector3()
function writeTube(g, Cs, Nn, W, H) {
  const { N, M, loop } = g.userData
  const P = g.attributes.position.array
  const Q = g.attributes.normal.array
  for (let i = 0; i < N; i++) {
    const ip = loop ? (i - 1 + N) % N : Math.max(0, i - 1)
    const inx = loop ? (i + 1) % N : Math.min(N - 1, i + 1)
    _tn.subVectors(Cs[inx], Cs[ip]).normalize()
    const n = Nn[i]
    _a.crossVectors(n, _tn).normalize()
    const w = Math.max(W[i], 1e-4)
    const h = Math.max(H[i], 1e-4)
    for (let j = 0; j < M; j++) {
      const ph = (j / M) * Math.PI * 2
      const cs = Math.cos(ph)
      const sn = Math.sin(ph)
      const o = (i * M + j) * 3
      P[o] = Cs[i].x + _a.x * cs * w + n.x * sn * h
      P[o + 1] = Cs[i].y + _a.y * cs * w + n.y * sn * h
      P[o + 2] = Cs[i].z + _a.z * cs * w + n.z * sn * h
      _b.copy(_a).multiplyScalar(cs / w).addScaledVector(n, sn / h).normalize()
      Q[o] = _b.x
      Q[o + 1] = _b.y
      Q[o + 2] = _b.z
    }
  }
  g.attributes.position.needsUpdate = true
  g.attributes.normal.needsUpdate = true
}
function makeGrid(cols, rows, uv = false) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cols * rows * 3), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(cols * rows * 3), 3))
  if (uv) {
    const U = new Float32Array(cols * rows * 2)
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) U.set([i / (cols - 1), j / (rows - 1)], (i * rows + j) * 2)
    g.setAttribute('uv', new THREE.BufferAttribute(U, 2))
  }
  const idx = []
  for (let i = 0; i < cols - 1; i++)
    for (let j = 0; j < rows - 1; j++) {
      const a = i * rows + j
      const b = a + 1
      const c = a + rows
      const d = c + 1
      idx.push(a, c, b, b, c, d)
    }
  g.setIndex(idx)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3)
  g.userData = { cols, rows }
  return g
}
// fn(s, v) -> [x, y] on the face (x arc length across, y up), wrapped onto the body
function writeGrid(g, fn, s0, s1, eps, off = null) {
  const { cols, rows } = g.userData
  const P = g.attributes.position.array
  const Q = g.attributes.normal.array
  for (let i = 0; i < cols; i++) {
    const s = s0 + ((s1 - s0) * i) / (cols - 1)
    for (let j = 0; j < rows; j++) {
      const [x, y] = fn(s, j / (rows - 1))
      fsurf(x, y, eps, _a, _c)
      if (off) _a.sub(off)
      const o = (i * rows + j) * 3
      P[o] = _a.x
      P[o + 1] = _a.y
      P[o + 2] = _a.z
      Q[o] = _c.x
      Q[o + 1] = _c.y
      Q[o + 2] = _c.z
    }
  }
  g.attributes.position.needsUpdate = true
  g.attributes.normal.needsUpdate = true
}
// a patch of felt standing off the body: th0..th1 round, y0..y1 up,
// out(u, v) how far off the surface (u round 0..1, v up 0..1)
function sheetGeo(th0, th1, y0, y1, out, cols = 28, rows = 8, top = null) {
  const pos = []
  const nrm = []
  const uv = []
  const idx = []
  for (let i = 0; i < cols; i++) {
    const u = i / (cols - 1)
    const th = lerp(th0, th1, u)
    const yt = top ? top(u) : y1
    for (let j = 0; j < rows; j++) {
      const v = j / (rows - 1)
      const y = lerp(y0, yt, v)
      const r = R(y) + out(u, v)
      pos.push(r * Math.sin(th), y, r * Math.cos(th))
      nrm.push(Math.sin(th), 0, Math.cos(th))
      uv.push(u, v)
    }
  }
  for (let i = 0; i < cols - 1; i++)
    for (let j = 0; j < rows - 1; j++) {
      const a = i * rows + j
      idx.push(a, a + rows, a + 1, a + 1, a + rows, a + rows + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

// ---------------------------------------------------------------- eyes: pupil map
// equirect map for the eye sphere: a cursor-bar pupil at the front (u .25)
let _pupil
function pupilMap() {
  if (_pupil) return _pupil
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#fbf6ea'
  g.fillRect(0, 0, 512, 256)
  const w = 46
  const h = 78
  g.fillStyle = C.navy
  g.beginPath()
  g.roundRect(128 - w / 2, 128 - h / 2, w, h, 14)
  g.fill()
  g.fillStyle = '#fffaf0'
  g.beginPath()
  g.arc(128 + 9, 128 - 21, 8, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.arc(128 - 8, 128 + 23, 3.5, 0, Math.PI * 2)
  g.fill()
  _pupil = new THREE.CanvasTexture(c)
  _pupil.colorSpace = THREE.SRGBColorSpace
  _pupil.wrapS = _pupil.wrapT = THREE.ClampToEdgeWrapping
  _pupil.anisotropy = 4
  return _pupil
}

// ---------------------------------------------------------------- faces
// per-side pairs are [her left, her right]. lidU: upper lid shut 0..1, lidT
// tilt (+ inner end down), lidL lower lid up 0..1, pad: cheek pad swelling up
// over the bottom of the eye 0..1; brows by height of the inner end, middle
// and outer end (m) and thickness; mouth: smile (corners), width, oU/oL
// opening up and down, pw shape (.5 round .. 1.3 slit), asym (her left corner
// up), shift; cheek colour; stretch of the whole body; pop of the eyes; roll;
// wob (a nervous tremble); stalk: droop (1 wilts, - stands rigid), bounce.
const FACE = {
  neutral: { lidU: [0.24, 0.24], lidT: [0, 0], lidL: [0.12, 0.12], pad: [0, 0], bI: [0.005, 0.005], bM: [0.016, 0.016], bO: [-0.004, -0.004], bTh: 1, pupil: 1, gaze: [0, 0], smile: 0.22, width: 0.86, oU: 0, oL: 0, pw: 1, asym: 0, shift: 0, cheek: [0.1, 0.1], teeth: 0, tongue: 0, stretch: 0, pop: 0, roll: 0, wob: 0, droop: 0.3, bounce: 0 },
  happy: { lidU: [0.36, 0.36], lidT: [-0.12, -0.12], lidL: [0, 0], pad: [1, 1], bI: [0.02, 0.02], bM: [0.05, 0.05], bO: [0.018, 0.018], bTh: 1, pupil: 1.15, gaze: [0, 0.05], smile: 1, width: 1.02, oU: 0.04, oL: 0.72, pw: 0.85, asym: 0, shift: 0, cheek: [1, 1], teeth: 1, tongue: 0.7, stretch: 0.07, pop: 0, roll: 0.03, wob: 0, droop: 0.05, bounce: 1 },
  skeptical: { lidU: [0.12, 0.58], lidT: [-0.05, 0.32], lidL: [0.1, 0.42], pad: [0, 0.25], bI: [0.035, -0.025], bM: [0.085, -0.018], bO: [0.035, -0.008], bTh: 1.05, pupil: 0.85, gaze: [0.5, 0.05], smile: -0.12, width: 0.72, oU: 0, oL: 0, pw: 1, asym: 0.8, shift: 0.05, cheek: [0.05, 0.4], teeth: 0, tongue: 0, stretch: 0.02, pop: -0.02, roll: 0.08, wob: 0, droop: 0.55, bounce: 0 },
  surprised: { lidU: [0, 0], lidT: [0, 0], lidL: [0, 0], pad: [0, 0], bI: [0.06, 0.06], bM: [0.085, 0.085], bO: [0.05, 0.05], bTh: 0.62, pupil: 0.5, gaze: [0, 0.05], smile: 0, width: 0.46, oU: 0.75, oL: 1.15, pw: 0.5, asym: 0, shift: 0, cheek: [0, 0], teeth: 0, tongue: 0.35, stretch: 0.13, pop: 0.15, roll: 0, wob: 0, droop: -0.4, bounce: 0 },
  worried: { lidU: [0.3, 0.3], lidT: [-0.6, -0.6], lidL: [0.15, 0.15], pad: [0, 0], bI: [0.085, 0.085], bM: [0.03, 0.03], bO: [-0.05, -0.05], bTh: 0.95, pupil: 0.76, gaze: [0, -0.12], smile: -0.8, width: 0.68, oU: 0.05, oL: 0.16, pw: 1, asym: 0, shift: 0, cheek: [0, 0], teeth: 0.5, tongue: 0, stretch: -0.09, pop: 0.06, roll: -0.05, wob: 1, droop: 1, bounce: 0 },
  determined: { lidU: [0.45, 0.45], lidT: [0.55, 0.55], lidL: [0.33, 0.33], pad: [0.15, 0.15], bI: [-0.045, -0.045], bM: [-0.01, -0.01], bO: [0.025, 0.025], bTh: 1.25, pupil: 0.8, gaze: [0, 0], smile: -0.3, width: 0.8, oU: 0, oL: 0.03, pw: 1.2, asym: 0, shift: 0, cheek: [0.15, 0.15], teeth: 0, tongue: 0, stretch: -0.035, pop: -0.05, roll: 0, wob: 0, droop: -0.4, bounce: 0 },
  smug: { lidU: [0.52, 0.58], lidT: [-0.1, 0.12], lidL: [0.28, 0.28], pad: [0.55, 0.15], bI: [0.02, -0.01], bM: [0.055, 0.004], bO: [0.028, 0.0], bTh: 1, pupil: 1.05, gaze: [-0.3, 0.05], smile: 0.65, width: 0.9, oU: 0, oL: 0, pw: 1, asym: 0.85, shift: 0.04, cheek: [0.9, 0.25], teeth: 0, tongue: 0, stretch: -0.03, pop: -0.03, roll: 0.06, wob: 0, droop: 0.15, bounce: 0.2 },
}
const FKEYS = Object.keys(FACE.neutral)
function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = {}
  for (const k of FKEYS) out[k] = Array.isArray(FACE.neutral[k]) ? [0, 0] : 0
  let tot = 0
  for (const [name, v] of Object.entries(w)) {
    const f = FACE[name]
    if (!f || !v) continue
    tot += v
    for (const k of FKEYS) {
      if (Array.isArray(f[k])) {
        out[k][0] += f[k][0] * v
        out[k][1] += f[k][1] * v
      } else out[k] += f[k] * v
    }
  }
  if (!tot) return mixFace('neutral')
  for (const k of FKEYS) {
    if (Array.isArray(out[k])) {
      out[k][0] /= tot
      out[k][1] /= tot
    } else out[k] /= tot
  }
  return out
}
// mouth shapes for speech; talk picks the opening, time picks the shape
const VIS = [
  { w: 1.0, u: 0.32, l: 0.85, p: 0.8 }, // ah
  { w: 0.55, u: 0.55, l: 0.62, p: 0.5 }, // oh
  { w: 1.12, u: 0.14, l: 0.4, p: 1.3 }, // ee
  { w: 0.45, u: 0.32, l: 0.36, p: 0.5 }, // oo
  { w: 0.95, u: 0.05, l: 0.1, p: 1.1 }, // mm
  { w: 0.85, u: 0.25, l: 0.62, p: 0.9 }, // eh
]

// ---------------------------------------------------------------- poses (intents)
// hand targets in body space (l = her left, +x); body lean (+ forward), roll,
// yaw; sq squash (+ stretch); gaze [x (+ her left), y (+ up)]; slide: the face
// sliding round the body (+ toward her left); lid: extra upper-lid shut; mo:
// mouth pulled to one side; pole: elbows out
const POSE = {
  idle: { l: [0.62, 0.22, 0.26], r: [-0.62, 0.22, 0.26] },
  point: { r: [-0.92, 1.02, 0.52], gaze: [-0.95, 0.15], lean: 0.14, yaw: -0.36, roll: -0.12, sq: 0.06, slide: -0.38, pole: 0.6 },
  think: { r: [-0.12, 0.72, 0.62], l: [0.16, 0.5, 0.58], gaze: [0.55, 0.65], roll: 0.14, lean: -0.03, slide: 0.12, mo: 0.6 },
  shrug: { l: [0.92, 0.72, 0.24], r: [-0.92, 0.72, 0.24], gaze: [0, 0.15], roll: 0.12, sq: -0.08, pole: 0.4 },
  hips: { l: [0.5, 0.38, 0.0], r: [-0.5, 0.38, 0.0], lean: -0.16, sq: 0.07, gaze: [0, 0.3], pole: 1.4 },
  notebook: { l: [0.17, 0.66, 0.64], r: [-0.17, 0.66, 0.64], gaze: [0, -0.72], lean: 0.17, sq: -0.03 },
  type: { l: [0.2, 0.5, 0.64], r: [-0.2, 0.5, 0.64], gaze: [0, -0.6], lean: 0.12 },
  wave: { r: [-0.88, 1.12, 0.22], roll: -0.1, sq: 0.03 },
  knock: { r: [-0.22, 0.76, 0.76], lean: 0.1, gaze: [-0.1, 0] },
  arms: { l: [-0.15, 0.45, 0.56], r: [0.15, 0.5, 0.58], lean: -0.06, sq: -0.15, gaze: [-0.3, -0.05], lid: 0.32, mo: -1, roll: -0.05 },
  lookup: { l: [0.68, 0.28, 0.12], r: [-0.68, 0.28, 0.12], gaze: [0, 1], lean: -0.3, sq: 0.05 },
  crouch: { l: [0.44, 0.12, 0.52], r: [-0.44, 0.12, 0.52], gaze: [0, -0.5], lean: 0.18, crouch: 1, sq: -0.2 },
}
const SH_Y = 0.6
const SH = [surf(1.45, SH_Y, -0.03), surf(-1.45, SH_Y, -0.03)] // shoulders, l / r
const ARM_A = 0.35
const ARM_B = 0.34

const Y = new THREE.Vector3(0, 1, 0)
const Zv = new THREE.Vector3(0, 0, 1)
const Xv = new THREE.Vector3(1, 0, 0)
const _d = new THREE.Vector3()
const _p = new THREE.Vector3()
const _e = new THREE.Vector3()
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const lerp = (a, b, k) => a + (b - a) * k
const clamp = THREE.MathUtils.clamp

function solveArm(S, T, pole, E) {
  _d.subVectors(T, S)
  let L = _d.length()
  _d.normalize()
  L = clamp(L, Math.abs(ARM_A - ARM_B) + 0.01, ARM_A + ARM_B - 0.002)
  T.copy(S).addScaledVector(_d, L)
  const x = (ARM_A * ARM_A - ARM_B * ARM_B + L * L) / (2 * L)
  const h = Math.sqrt(Math.max(0, ARM_A * ARM_A - x * x))
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize()
  E.copy(S).addScaledVector(_d, x).addScaledVector(_p, h)
}
function placeSeg(m, A, B) {
  m.position.addVectors(A, B).multiplyScalar(0.5)
  _d.subVectors(B, A).normalize()
  m.quaternion.setFromUnitVectors(Y, _d)
}

// ---------------------------------------------------------------- the prompt glyphs
function dollar(mat) {
  const g = new THREE.Group()
  const pts = [
    [0.08, 0.08], [0.045, 0.118], [-0.02, 0.122], [-0.07, 0.09], [-0.072, 0.04], [-0.03, 0.008], [0.03, -0.01], [0.072, -0.045],
    [0.068, -0.095], [0.02, -0.125], [-0.045, -0.118], [-0.082, -0.085],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0))
  const s = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.03, 8, false), mat, 0.01)
  const bar = mesh(new THREE.CapsuleGeometry(0.02, 0.3, 4, 8), mat, 0.008)
  for (const end of [0, pts.length - 1]) {
    const cap = mesh(new THREE.SphereGeometry(0.03, 10, 8), mat, 0)
    cap.position.copy(pts[end])
    g.add(cap)
  }
  g.add(s, bar)
  return g
}
function hashSign(mat) {
  const g = new THREE.Group()
  for (const x of [-0.045, 0.045]) {
    const v = mesh(new THREE.CapsuleGeometry(0.025, 0.24, 4, 8), mat, 0.008)
    v.position.x = x
    v.rotation.z = -0.2
    g.add(v)
  }
  for (const y of [-0.048, 0.052]) {
    const hz = mesh(new THREE.CapsuleGeometry(0.025, 0.21, 4, 8), mat, 0.008)
    hz.position.y = y
    hz.rotation.z = Math.PI / 2
    g.add(hz)
  }
  return g
}
// the program's name: a stitched felt label (for the face) and a paper lantern
// face (for the crown); both cached by name + privilege
const _labels = new Map()
function labelTex(name, root, kind) {
  const k = `${kind}|${name}|${root}`
  if (_labels.has(k)) return _labels.get(k)
  const c = document.createElement('canvas')
  const W = kind === 'face' ? 512 : 256
  const H = kind === 'face' ? 256 : 160
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const bg = kind === 'face' ? (root ? C.pink : C.navy) : root ? C.pink : C.cream
  const fg = kind === 'face' ? C.cream : root ? C.cream : C.navy
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  g.strokeStyle = fg
  g.lineWidth = kind === 'face' ? 7 : 5
  g.setLineDash(kind === 'face' ? [20, 13] : [12, 9])
  const m = kind === 'face' ? 22 : 12
  g.strokeRect(m, m, W - 2 * m, H - 2 * m)
  g.setLineDash([])
  g.fillStyle = fg
  let size = kind === 'face' ? 170 : 118
  g.font = `900 ${size}px ui-monospace, Menlo, monospace`
  while (g.measureText(name).width > W - 4 * m && size > 10) {
    size -= 6
    g.font = `900 ${size}px ui-monospace, Menlo, monospace`
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(name, W / 2, H / 2 + size * 0.06)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  _labels.set(k, t)
  return t
}
let _flapT
function flapTex() {
  if (_flapT) return _flapT
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')
  g.drawImage(feltTex().image, 0, 0, 256, 128)
  g.fillStyle = 'rgba(231,176,58,0.85)'
  g.fillRect(0, 0, 256, 128)
  g.strokeStyle = C.navy
  g.lineWidth = 5
  g.setLineDash([12, 9])
  g.strokeRect(10, 10, 236, 108)
  _flapT = new THREE.CanvasTexture(c)
  _flapT.colorSpace = THREE.SRGBColorSpace
  return _flapT
}
let _hist
function historyTex() {
  if (_hist) return _hist
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 160
  const g = c.getContext('2d')
  g.fillStyle = '#fbf5e8'
  g.fillRect(0, 0, 256, 160)
  g.fillStyle = 'rgba(31,42,68,0.25)'
  for (let y = 10; y < 160; y += 22) {
    g.beginPath()
    g.arc(10, y, 4, 0, Math.PI * 2)
    g.arc(246, y, 4, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = C.navy
  g.font = '700 15px ui-monospace, Menlo, monospace'
  const lines = ['$ ps aux', '$ ls -la /tmp', '$ cat log', '$ grep -r pid', '$ sudo kill', '$ history']
  lines.forEach((l, i) => g.fillText(l, 24, 24 + i * 23))
  _hist = new THREE.CanvasTexture(c)
  _hist.colorSpace = THREE.SRGBColorSpace
  return _hist
}
let _slipT
function slipTex() {
  if (_slipT) return _slipT
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#fbf6ea'
  g.fillRect(0, 0, 96, 128)
  g.fillStyle = C.navy
  for (let i = 0; i < 9; i++) g.fillRect(10, 12 + i * 12, 26 + ((i * 37) % 50), 4)
  _slipT = new THREE.CanvasTexture(c)
  _slipT.colorSpace = THREE.SRGBColorSpace
  return _slipT
}
let _pidT
function pidTex() {
  if (_pidT) return _pidT
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = C.mustard
  g.font = '900 78px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('PID 2048', 256, 66)
  _pidT = new THREE.CanvasTexture(c)
  _pidT.colorSpace = THREE.SRGBColorSpace
  return _pidT
}

// stitches: little navy dashes laid along a polyline on the body
function stitchLine(body, pts2, count, len = 0.03, face = null) {
  const st = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0055, len, 2, 5), felt(C.navy, { rim: 0, map: false }), count)
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const sc = new THREE.Vector3(1, 1, 1)
  const P = []
  for (const [th, y] of pts2) P.push(new THREE.Vector2(th, y))
  const curve = new THREE.SplineCurve(P)
  for (let k = 0; k < count; k++) {
    const u = (k + 0.5) / count
    const a = curve.getPoint(Math.max(0, u - 0.01))
    const b = curve.getPoint(Math.min(1, u + 0.01))
    const c = curve.getPoint(u)
    const n = new THREE.Vector3()
    const p = surf(c.x, c.y, 0.004, new THREE.Vector3(), n)
    const pa = surf(a.x, a.y, 0.004)
    const pb = surf(b.x, b.y, 0.004)
    _d.subVectors(pb, pa).normalize()
    q.setFromUnitVectors(Y, _d)
    st.setMatrixAt(k, m4.compose(p, q, sc))
  }
  ;(face || body).add(st)
  return st
}

// ---------------------------------------------------------------- make
export function make({ seed = 1 } = {}) {
  const root = new THREE.Group()
  root.name = 'bigface'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 28),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }),
  )
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  // ---- stubby legs and big soft boots
  const legs = {}
  const HIP = 0.27
  for (const side of [1, -1]) {
    const hip = new THREE.Group()
    hip.position.set(0.19 * side, HIP, 0)
    const leg = mesh(new THREE.CapsuleGeometry(0.075, 0.12, 4, 10), felt(C.navy, { repeat: 1, rim: 0.2 }))
    leg.position.y = -0.1
    const boot = mesh(new THREE.SphereGeometry(0.13, 18, 12), felt(C.navy, { rim: 0.22 }))
    boot.scale.set(0.85, 0.55, 1.25)
    boot.position.set(0.015 * side, -0.2, 0.06)
    hip.add(leg, boot)
    rig.add(hip)
    legs[side > 0 ? 'l' : 'r'] = hip
  }

  // ---- the head-body
  const body = new THREE.Group()
  body.position.y = BASE
  rig.add(body)
  const skin = mesh(new THREE.LatheGeometry(PROF, 60, Math.PI, Math.PI * 2), felt(C.felt, { rim: 0.32, repeat: 4 }), 0.014)
  body.add(skin)

  // the seam: a groove over the crown, side to side, with cross stitches
  {
    const pts = []
    const nrm = []
    const W = []
    const H = []
    const N = 64
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1)
      const ang = lerp(-Math.PI / 2 + 0.3, Math.PI / 2 - 0.3, u)
      const y = lerp(0.25, TOP, Math.cos(ang) ** 1.2)
      const th = ang > 0 ? Math.PI / 2 : -Math.PI / 2
      const n = new THREE.Vector3()
      const p = surf(th, y, 0.002, new THREE.Vector3(), n)
      if (Math.abs(ang) < 0.02) p.set(0, TOP + 0.002, 0)
      pts.push(p)
      nrm.push(n)
      W.push(0.006)
      H.push(0.004)
    }
    const groove = makeTube(N, 5)
    writeTube(groove, pts, nrm, W, H)
    body.add(new THREE.Mesh(groove, new THREE.MeshBasicMaterial({ color: '#9C7A44' })))
    const st = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0065, 0.04, 2, 6), felt(C.navy, { rim: 0, map: false }), 30)
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const sc = new THREE.Vector3(1, 1, 1)
    for (let k = 0; k < 30; k++) {
      const i = Math.round(1 + (k / 29) * (N - 3))
      _d.subVectors(pts[i + 1], pts[i - 1]).normalize()
      _e.crossVectors(nrm[i], _d).normalize()
      q.setFromUnitVectors(Y, _e)
      _p.copy(pts[i]).addScaledVector(nrm[i], 0.003)
      st.setMatrixAt(k, m4.compose(_p, q, sc))
    }
    body.add(st)
  }

  // ---- costume sewn onto the felt: belt, lapels, buttons
  const BELT = 0.3
  {
    const N = 64
    const pts = []
    const nrm = []
    for (let i = 0; i < N; i++) {
      const n = new THREE.Vector3()
      pts.push(surf((i / N) * Math.PI * 2, BELT, 0.004, new THREE.Vector3(), n))
      nrm.push(n)
    }
    const belt = makeTube(N, 6, true)
    writeTube(belt, pts, nrm, new Array(N).fill(0.042), new Array(N).fill(0.011))
    body.add(mesh(belt, felt(C.mustard, { rim: 0.2, repeat: 2 }), 0.006))
    stitchLine(body, [[-Math.PI, BELT + 0.033], [0, BELT + 0.033], [Math.PI, BELT + 0.033]], 70, 0.022).rotation.y = 0
    const n = new THREE.Vector3()
    const buckle = mesh(new THREE.TorusGeometry(0.052, 0.016, 6, 4), felt(C.navy, { rim: 0.1, map: false }), 0.004)
    buckle.position.copy(surf(0, BELT, 0.02, new THREE.Vector3(), n))
    buckle.quaternion.setFromUnitVectors(Zv, n)
    buckle.rotateZ(Math.PI / 4)
    buckle.scale.set(1.25, 1, 1)
    body.add(buckle)
    // lapels: two mustard felt triangles sewn up the front from the belt
    for (const side of [1, -1]) {
      const lap = makeGrid(10, 6)
      const tri = (s, v) => {
        // s 0..1 along the inner edge (bottom to top), v 0..1 across to the outer edge
        const y = lerp(BELT + 0.04, 0.66, s)
        const x0 = side * lerp(0.02, 0.06, s)
        const x1 = side * lerp(0.05, 0.27, s * s * 0.3 + s * 0.7)
        return [lerp(x0, x1, v), y - v * s * 0.08]
      }
      writeGrid(lap, tri, 0, 1, 0.006)
      const lm = new THREE.Mesh(lap, felt(C.mustardDark, { rim: 0.15, side: THREE.DoubleSide, repeat: 1 }))
      lm.castShadow = true
      body.add(lm)
      const edge = []
      for (let i = 0; i <= 6; i++) {
        const [x, y] = tri(i / 6, 1)
        edge.push([x / R(y), y])
      }
      stitchLine(body, edge, 9, 0.022)
    }
    for (const y of [0.42, 0.51]) {
      const b = mesh(new THREE.SphereGeometry(0.024, 10, 8), felt(C.navy, { rim: 0.1, map: false }), 0.004)
      b.position.copy(surf(0, y, 0.008, new THREE.Vector3(), n))
      b.scale.set(1, 1, 0.5)
      b.quaternion.setFromUnitVectors(Zv, n)
      body.add(b)
    }
  }

  // ---- the collar flap (back of the head only) and the cape hanging from it
  const CAPE_TOP = 0.96
  const capeHalf = 1.25
  {
    // PID 2048 stitched in mustard across her shoulders, on the cape
    const pid = new THREE.Mesh(
      sheetGeo(Math.PI - 0.5, Math.PI + 0.5, 0.79, 0.88, (u, v) => {
        const y = lerp(0.79, 0.88, v)
        const f = (1 - (y - 0.55) / 0.41) ** 2
        return R(0.9) - R(y) + 0.02 + f * 0.15 + 0.008
      }, 12, 2),
      new THREE.MeshBasicMaterial({ map: pidTex(), transparent: true, depthWrite: false }),
    )
    body.add(pid)
  }
  const capeGeo = makeGrid(41, 7)
  const capeOut = new THREE.Mesh(capeGeo, felt(C.navy, { rim: 0.22, side: THREE.FrontSide, repeat: 2 }))
  const capeIn = new THREE.Mesh(capeGeo, felt(C.mustard, { rim: 0.1, side: THREE.BackSide, repeat: 2 }))
  capeOut.castShadow = true
  capeOut.frustumCulled = capeIn.frustumCulled = false
  body.add(capeOut, capeIn)
  const capeP = capeGeo.attributes.position.array
  const capeN = capeGeo.attributes.normal.array
  // ---- face (a group that slides round the body)
  const face = new THREE.Group()
  body.add(face)

  // eyes
  const EY = 1.265
  const EX = 0.18
  const ER = [0.128, 0.16, 0.097]
  const eyes = {}
  const pmap = pupilMap()
  const capGeo = new THREE.SphereGeometry(1.1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2)
  const lashGeo = new THREE.TorusGeometry(1.1, 0.12, 6, 28, Math.PI)
  const lidMat = felt(C.lid, { rim: 0.3, repeat: 1 })
  const lashMat = felt(C.navyHi, { rim: 0.1, map: false })
  const cheekMat = new THREE.MeshToonMaterial({ color: C.cheek0, gradientMap: toonRamp(), map: (() => {
    const t = feltTex().clone()
    t.repeat.set(1, 1)
    return t
  })() })
  rimify(cheekMat, 0.3)
  const cheekC0 = new THREE.Color(C.cheek0)
  const cheekC1 = new THREE.Color(C.cheek1)
  const socketMat = felt(C.socket, { rim: 0.1, repeat: 1 })
  const sphere = new THREE.SphereGeometry(1, 32, 20)
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const g = new THREE.Group()
    face.add(g)
    const ball = new THREE.Group()
    ball.scale.set(...ER)
    g.add(ball)
    const tex = pmap.clone()
    tex.center.set(0.25, 0.5)
    const wmat = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: toonRamp(), map: tex })
    const white = new THREE.Mesh(sphere, wmat)
    ball.add(white)
    // a soft felt socket the eye sits in (contact shade, no ink ring)
    const socket = new THREE.Mesh(sphere, socketMat)
    socket.scale.set(ER[0] * 1.13, ER[1] * 1.1, ER[2] * 0.55)
    socket.position.z = -0.012
    g.add(socket)
    const mk = (lo) => {
      const piv = new THREE.Group()
      const rot = new THREE.Group()
      piv.add(rot)
      const cap = new THREE.Mesh(capGeo, lidMat)
      cap.castShadow = true
      rot.add(cap)
      if (!lo) {
        const lash = new THREE.Mesh(lashGeo, lashMat)
        lash.rotation.x = Math.PI / 2
        lash.scale.set(1.04, 1, 1)
        rot.add(lash)
      }
      if (lo) piv.rotation.z = Math.PI
      ball.add(piv)
      return { piv, rot }
    }
    // the cheek pad that swells up into the bottom of the eye
    const pad = mesh(sphere, cheekMat, 0)
    g.add(pad)
    eyes[k] = { g, ball, white, tex, up: mk(false), lo: mk(true), pad, side }
  }
  // nose: a small soft felt bump
  {
    const n = new THREE.Vector3()
    const nose = mesh(new THREE.SphereGeometry(0.048, 18, 12), felt(C.lid, { rim: 0.35, repeat: 1 }), 0.006)
    nose.position.copy(surf(0, 1.12, -0.006, new THREE.Vector3(), n))
    nose.quaternion.setFromUnitVectors(Zv, n)
    nose.scale.set(1.2, 0.85, 0.85)
    face.add(nose)
  }

  // brows (rebuilt per frame: 16 x 8 verts each)
  const BN = 16
  const brows = {}
  const browMat = felt('#2F4270', { rim: 0.2, map: false })
  for (const side of [1, -1]) {
    const geo = makeTube(BN, 8)
    const m = mesh(geo, browMat, 0)
    m.frustumCulled = false
    face.add(m)
    brows[side > 0 ? 'l' : 'r'] = {
      geo,
      side,
      C: Array.from({ length: BN }, () => new THREE.Vector3()),
      N: Array.from({ length: BN }, () => new THREE.Vector3()),
      W: new Array(BN).fill(0),
      H: new Array(BN).fill(0),
    }
  }

  // mouth: navy cavity, teeth, tongue grids and a thick felt lip round it
  const MY = 0.99
  const K = 29
  const cav = makeGrid(K, 4)
  const teeth = makeGrid(15, 2)
  const tongue = makeGrid(15, 3)
  const rimN = 2 * K - 2
  const rim = makeTube(rimN, 6, true)
  const mouth = new THREE.Group()
  face.add(mouth)
  const mouthMeshes = [
    new THREE.Mesh(cav, new THREE.MeshBasicMaterial({ color: '#18213A' })),
    new THREE.Mesh(teeth, felt(C.cream, { rim: 0, map: false })),
    new THREE.Mesh(tongue, felt(C.tongue, { rim: 0.1, map: false })),
    new THREE.Mesh(rim, felt(C.navyHi, { rim: 0.2, map: false })),
  ]
  for (const m of mouthMeshes) {
    m.frustumCulled = false
    mouth.add(m)
  }
  const rimC = Array.from({ length: rimN }, () => new THREE.Vector3())
  const rimNn = Array.from({ length: rimN }, () => new THREE.Vector3())
  const rimW = new Array(rimN).fill(0.015)
  const rimH = new Array(rimN).fill(0.012)

  // exec: the face flap lifts to show the program name stitched beneath
  const LBL = { x: 0.25, y0: MY - 0.12, y1: MY + 0.085 }
  const execFace = new THREE.Group()
  face.add(execFace)
  const labelGeo = makeGrid(16, 6, true)
  writeGrid(labelGeo, (s, v) => [lerp(-LBL.x, LBL.x, s), lerp(LBL.y0, LBL.y1, v)], 0, 1, 0.006)
  const labelMat = new THREE.MeshBasicMaterial({ map: null })
  const labelMesh = new THREE.Mesh(labelGeo, labelMat)
  execFace.add(labelMesh)
  const hinge = new THREE.Group()
  const hingeAt = fsurf(0, LBL.y0 - 0.012, 0.01)
  hinge.position.copy(hingeAt)
  execFace.add(hinge)
  {
    const fg = makeGrid(16, 6, true)
    writeGrid(fg, (s, v) => [lerp(-LBL.x - 0.02, LBL.x + 0.02, s), lerp(LBL.y0 - 0.012, LBL.y1 + 0.015, v)], 0, 1, 0.014, hingeAt)
    const fm = new THREE.Mesh(fg, new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: toonRamp(), map: flapTex(), side: THREE.DoubleSide }))
    fm.castShadow = true
    hinge.add(fm)
  }
  // the flap has dropped open below the label, like an unbuttoned pocket
  hinge.rotation.x = Math.PI - 0.42
  execFace.visible = false

  // ---- arms: navy felt noodles with cream felt mitts
  const sleeveMat = felt(C.navy, { rim: 0.22, repeat: 1 })
  const handMat = felt(C.felt, { rim: 0.3, repeat: 1 })
  const segGeoA = new THREE.CapsuleGeometry(0.042, ARM_A, 4, 10)
  const segGeoB = new THREE.CapsuleGeometry(0.04, ARM_B, 4, 10)
  const arms = {}
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const up = mesh(segGeoA, sleeveMat, 0.008)
    const fo = mesh(segGeoB, sleeveMat, 0.008)
    const cuff = mesh(new THREE.TorusGeometry(0.046, 0.018, 6, 16), felt(C.mustard, { rim: 0.2, map: false }), 0.005)
    const hand = new THREE.Group()
    const mitt = mesh(new THREE.SphereGeometry(0.078, 16, 12), handMat, 0.009)
    mitt.scale.set(0.95, 1.12, 0.75)
    mitt.position.y = 0.06
    const thumb = mesh(new THREE.SphereGeometry(0.033, 10, 8), handMat, 0.006)
    thumb.position.set(-0.062 * side, 0.035, 0.03)
    const finger = mesh(new THREE.ConeGeometry(0.03, 0.17, 10), handMat, 0.006)
    finger.position.set(0, 0.19, 0)
    hand.add(mitt, thumb, finger, cuff)
    cuff.rotation.x = Math.PI / 2
    body.add(up, fo, hand)
    arms[k] = { up, fo, hand, finger, S: SH[side > 0 ? 0 : 1], T: new THREE.Vector3(), E: new THREE.Vector3(), side }
  }

  // ---- props: the fanfold .bash_history printout, and a returned slip
  const history = new THREE.Group()
  {
    const mat = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: toonRamp(), map: historyTex(), side: THREE.DoubleSide })
    const pw = 0.27
    const ph = 0.17
    let at = new THREE.Vector3(0, 0, 0)
    let ang = -1.1
    for (let i = 0; i < 4; i++) {
      const piv = new THREE.Group()
      piv.position.copy(at)
      piv.rotation.x = ang
      const pg = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat)
      pg.position.y = -ph / 2
      pg.castShadow = true
      piv.add(pg)
      history.add(piv)
      const dir = new THREE.Vector3(0, -ph, 0).applyAxisAngle(Xv, ang)
      at = at.clone().add(dir)
      ang = i === 0 ? 0.35 : ang > 0 ? -0.3 : 0.3
    }
    history.children[0].children[0].position.y = ph / 2
    history.children[0].rotation.x = -0.75
  }
  body.add(history)
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.17), new THREE.MeshBasicMaterial({ map: slipTex(), side: THREE.DoubleSide }))
  body.add(slip)

  // ---- the prompt on a felt stalk from her crown
  const SN = 9
  const STALK = 0.11
  const stalkGeo = makeTube(SN, 6)
  const stalk = mesh(stalkGeo, felt(C.navy, { rim: 0.2, map: false }), 0.006)
  stalk.frustumCulled = false
  body.add(stalk)
  const stC = Array.from({ length: SN }, () => new THREE.Vector3())
  const stN = Array.from({ length: SN }, () => new THREE.Vector3())
  const stW = Array.from({ length: SN }, (_, i) => 0.03 - 0.012 * (i / (SN - 1)))
  const tip = new THREE.Group()
  body.add(tip)
  const dollarG = dollar(felt(C.navy, { rim: 0.2, map: false }))
  dollarG.position.y = 0.11
  dollarG.scale.setScalar(0.72)
  const hashG = hashSign(felt(C.pink, { rim: 0.2, map: false }))
  hashG.position.y = 0.11
  hashG.scale.setScalar(0.85)
  const block = mesh(new THREE.BoxGeometry(0.075, 0.13, 0.045), felt(C.navy, { rim: 0.15, map: false }), 0.008)
  block.position.set(0.11, 0.09, 0)
  const blockRoot = felt(C.pink, { rim: 0.15, map: false })
  const blockUser = block.material
  tip.add(dollarG, hashG, block)
  // exec lantern: four paper sides, the name on each
  const lanternSide = new THREE.MeshBasicMaterial({ map: null })
  const lanternCap = felt(C.navy, { rim: 0.1, map: false })
  const lantern = mesh(new THREE.BoxGeometry(0.44, 0.27, 0.44), [lanternSide, lanternSide, lanternCap, lanternCap, lanternSide, lanternSide], 0.01)
  lantern.position.y = 0.17
  lantern.visible = false
  tip.add(lantern)
  let execName = null
  let labelKey = ''

  const crownPt = new THREE.Vector3()
  const lookV = new THREE.Vector3()
  const pole = new THREE.Vector3()
  const tq = new THREE.Quaternion()
  const bendAxis = new THREE.Vector3()

  const fig = {
    id: 'bigface',
    root,
    rig,
    crown: new THREE.Vector3(),
    parts: { body, face, eyes, arms, legs },
    exec(name) {
      execName = name || null
    },
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      rig.scale.setScalar(o.scale ?? 1)
      const sd = seed * 1.7

      // ---- pose blend
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      const I = POSE.idle
      const P = { l: [...I.l], r: [...I.r], gaze: [0, 0], lean: 0, roll: 0, yaw: 0, sq: 0, crouch: 0, pole: 0, slide: 0, lid: 0, mo: 0 }
      for (const [name, w] of Object.entries(pose)) {
        const p = POSE[name]
        if (!p || !w || name === 'idle') continue
        for (const h of ['l', 'r']) if (p[h]) for (let i = 0; i < 3; i++) P[h][i] += (p[h][i] - I[h][i]) * w
        if (p.gaze) for (let i = 0; i < 2; i++) P.gaze[i] += p.gaze[i] * w
        for (const s of ['lean', 'roll', 'yaw', 'sq', 'crouch', 'pole', 'slide', 'lid', 'mo']) P[s] += (p[s] || 0) * w
      }
      const wv = pose.wave || 0
      P.r[0] += Math.sin(t * 9 + sd) * 0.1 * wv
      P.r[1] += Math.cos(t * 18 + sd) * 0.03 * wv
      const kn = pose.knock || 0
      P.r[2] += Math.max(0, Math.sin(t * 11)) * 0.1 * kn
      const ty = pose.type || 0
      P.l[1] += Math.sin(t * 23) * 0.025 * ty
      P.r[1] += Math.sin(t * 19 + 1) * 0.025 * ty
      // idle: arms hang slack and sway a little
      P.l[2] += Math.sin(t * 1.3 + sd) * 0.02
      P.r[2] += Math.sin(t * 1.3 + sd + 1) * 0.02

      // ---- walk
      const walking = o.walk != null
      let bob = 0
      let swing = 0
      if (walking) {
        const ph = o.walk * Math.PI * 2
        swing = Math.sin(ph)
        bob = Math.abs(Math.cos(ph)) * 0.06
        const free = 1 - Math.min(1, (pose.point || 0) + (pose.notebook || 0) + (pose.wave || 0))
        P.l[2] -= swing * 0.2 * free
        P.r[2] += swing * 0.2
        P.lean += 0.1
        P.roll += swing * 0.09
      }
      const crouch = P.crouch
      const hipY = HIP + bob - crouch * 0.1
      for (const [k, sgn] of [['l', 1], ['r', -1]]) {
        const h = legs[k]
        h.position.y = hipY
        h.scale.y = hipY / HIP
        h.rotation.x = walking ? swing * 0.75 * sgn : -crouch * 0.2
      }

      // ---- face mix
      const F = mixFace(o.emote)
      const talk = clamp(o.talk || 0, 0, 1)

      // ---- mouth shape first (its opening also bounces the body)
      const vk = t * 7 + seed * 3.1
      const vi = Math.floor(vk)
      const vf = smooth((vk - vi) * 1.6)
      const va = VIS[Math.floor(hash(vi * 1.31 + seed) * VIS.length)]
      const vb = VIS[Math.floor(hash((vi + 1) * 1.31 + seed) * VIS.length)]
      const V = { w: lerp(va.w, vb.w, vf), u: lerp(va.u, vb.u, vf), l: lerp(va.l, vb.l, vf), p: lerp(va.p, vb.p, vf) }
      const tk = clamp(talk * 1.4, 0, 1)
      const hw = 0.33 * lerp(F.width, V.w * (0.8 + 0.25 * Math.max(0, F.smile)), tk)
      const smile = F.smile * (1 - 0.45 * tk)
      const oUk = F.oU * (1 - tk) + V.u * tk * (0.4 + 0.6 * talk)
      const oLk = F.oL * (1 - tk) + V.l * tk * (0.4 + 0.6 * talk)
      const oU = oUk * 0.075
      const oL = oLk * 0.13

      // ---- body: squash & stretch, lean, look
      const breathe = Math.sin(t * 2.1 + sd) * 0.5 + 0.5
      const contact = walking ? Math.pow(Math.abs(Math.sin(o.walk * Math.PI * 2)), 6) : 0
      const giggle = Math.sin(t * 6.5 + sd) * 0.014 * smooth((F.cheek[0] - 0.7) / 0.3)
      const stretch = F.stretch + P.sq + talk * 0.04 + oLk * tk * 0.05 + breathe * 0.012 - contact * 0.06 + giggle
      const sy = 1 + stretch
      const sxz = 1 / Math.sqrt(Math.max(0.5, sy))
      body.scale.set(sxz, sy, sxz * DEPTH)
      body.position.y = BASE + bob - crouch * 0.1 - (sy - 1) * PIVOT
      let yaw = P.yaw + Math.sin(t * 0.43 + sd) * 0.03
      let pitch = P.lean
      let slide = P.slide
      let gx = P.gaze[0] + F.gaze[0]
      let gy = P.gaze[1] + F.gaze[1]
      if (o.look) {
        root.updateMatrixWorld(true)
        lookV.copy(o.look)
        root.worldToLocal(lookV)
        lookV.divideScalar(o.scale ?? 1)
        const dx = lookV.x
        const dy = lookV.y - (BASE + EY)
        const dz = lookV.z
        const wy = clamp(Math.atan2(dx, Math.max(0.05, dz)), -1.3, 1.3)
        const wp = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.8, 0.8)
        yaw += wy * 0.22
        slide += clamp(wy * 0.6, -0.6, 0.6)
        pitch -= wp * 0.15
        gx = wy * 0.9
        gy = wp * 1.1
      }
      body.rotation.set(pitch, yaw, P.roll + F.roll + Math.sin(t * 0.7 + sd) * 0.02, 'YXZ')
      face.rotation.y = slide + Math.sin(t * 0.37 + sd * 2) * 0.025

      // ---- eyes: darting gaze, dilation, lids, cheek pads
      const per = 0.9 - 0.45 * F.wob
      const kf = t / per + hash(seed)
      const k0 = Math.floor(kf)
      const sac = smooth(((kf - k0) * per) / 0.07)
      const jit = (k) => [(hash(k * 1.7 + seed) - 0.5) * (0.35 + 0.4 * F.wob), (hash(k * 2.3 + seed * 3) - 0.5) * 0.22]
      const j0 = jit(k0 - 1)
      const j1 = jit(k0)
      gx = clamp(gx + lerp(j0[0], j1[0], sac), -1, 1)
      gy = clamp(gy + lerp(j0[1], j1[1], sac), -1, 1)
      const dil = F.pupil * (1 + talk * 0.05) * (1 + 0.04 * Math.sin(t * 1.3 + sd))
      const blink = Math.max(blinkAt(t, seed), o.blink || 0)
      const waiting = !!o.cursor
      const beat = (t + 0.25) * 2
      const cursorOn = Math.floor(beat) % 2 === 0
      // waiting: a slow half-blink of the lids on the cursor's beat
      const waitLid = waiting ? 0.08 * smooth(Math.sin(beat * Math.PI) * -1.5 + 0.2) : 0
      const pop = 1 + Math.min(F.pop, 0.22)
      for (const k of ['l', 'r']) {
        const e = eyes[k]
        const i = k === 'l' ? 0 : 1
        const ex = e.side * (EX + (pop - 1) * 0.14)
        fsurf(ex, EY + (pop - 1) * 0.03, -0.3 * ER[2], e.g.position, _c)
        _c.addScaledVector(Zv, 0.7).normalize()
        e.g.quaternion.setFromUnitVectors(Zv, _c)
        e.ball.scale.set(ER[0] * pop, ER[1] * pop, ER[2] * pop)
        const kk = 1 / dil
        e.tex.repeat.set(kk, kk)
        e.tex.offset.set(-gx * 0.07 * kk, -gy * 0.1 * kk)
        const pad = clamp(F.pad[i] * (1 - talk * 0.25), 0, 1)
        const lowA = lerp(0.32, 1.75, clamp(F.lidL[i], 0, 1))
        const shut = Math.max(clamp(F.lidU[i] + P.lid + waitLid - gy * (gy < 0 ? 0.3 : 0.12), 0, 0.92), blink)
        const upA = lerp(0.3, Math.PI - lowA + 0.1, shut)
        e.up.rot.rotation.x = upA - Math.PI / 2
        e.up.piv.rotation.z = F.lidT[i] * e.side
        e.lo.rot.rotation.x = lowA - Math.PI / 2
        // cheek pad: low and tucked into the felt at rest, swelling up over
        // the bottom of the eye (rising toward the inner corner) on a smile
        const pc = smooth(pad)
        e.pad.position.set(e.side * ER[0] * lerp(0.6, 0.38, pc), -ER[1] * pop * lerp(1.45, 0.9, pc), lerp(-0.075, 0.03, pc))
        e.pad.scale.set(ER[0] * lerp(0.95, 1.12, pc), ER[1] * lerp(0.55, 0.78, pc), ER[2] * 0.95)
        e.pad.rotation.z = e.side * lerp(0.2, -0.38, pc)
      }
      const ck = Math.max(F.cheek[0], F.cheek[1])
      cheekMat.color.copy(cheekC0).lerp(cheekC1, smooth(ck))

      // ---- brows: tapered curves through inner / middle / outer heights
      for (const k of ['l', 'r']) {
        const b = brows[k]
        const i = k === 'l' ? 0 : 1
        const lift = talk * 0.01 * Math.sin(t * 5 + i) + (pop - 1) * ER[1] * 1.1 + (pop - 1) * 0.03
        const bI = F.bI[i]
        const bM = F.bM[i]
        const bO = F.bO[i]
        const ex = b.side * (EX + (pop - 1) * 0.14)
        for (let n = 0; n < BN; n++) {
          const s = -1 + (2 * n) / (BN - 1) // -1 inner .. 1 outer
          const env = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(s), 4)))
          const yq = bM + (s * (bO - bI)) / 2 + s * s * ((bO + bI) / 2 - bM)
          const y = EY + ER[1] + 0.045 + lift + yq + F.wob * 0.004 * Math.sin(t * 17 + s * 3)
          const x = ex + b.side * s * 0.125
          b.H[n] = 0.022 * F.bTh * (0.25 + 0.75 * env)
          b.W[n] = 0.036 * F.bTh * (0.2 + 0.8 * env)
          fsurf(x, y, b.H[n] * 0.7, b.C[n], b.N[n])
        }
        writeTube(b.geo, b.C, b.N, b.W, b.H)
      }

      // ---- mouth (or, under exec, the program's name)
      const ex = !!execName
      mouth.visible = !ex
      execFace.visible = ex
      if (!ex) {
        const pw = lerp(F.pw, V.p, tk)
        const asym = F.asym * (1 - 0.5 * tk)
        const mo = P.mo
        const shift = F.shift + mo * 0.06
        const wob = F.wob
        const mid = (s) => smile * 0.075 * s * s - smile * 0.018 + asym * 0.035 * (s + 1) * 0.5 * (s > 0 ? s : 0) + mo * 0.02 * s + wob * 0.005 * Math.sin(s * 9 + t * 21)
        const env = (s) => Math.pow(Math.max(0, 1 - s * s), pw)
        const hwm = hw * (1 - Math.abs(mo) * 0.25)
        const upY = (s) => MY + mid(s) + oU * env(s)
        const loY = (s) => Math.min(MY + mid(s) - oL * env(s), upY(s) - 0.008 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.0015)
        const X = (s) => hwm * s + shift
        writeGrid(cav, (s, v) => [X(s), lerp(loY(s), upY(s), v)], -1, 1, 0.003)
        const gap = (s) => upY(s) - loY(s)
        writeGrid(teeth, (s, v) => [X(s), upY(s) - 0.002 - (1 - v) * Math.min(0.03 * F.teeth, 0.4 * gap(s))], -0.62, 0.62, 0.0065)
        const tg = (s) => Math.sqrt(Math.max(0, 1 - (s / 0.72) ** 2))
        writeGrid(tongue, (s, v) => [X(s), loY(s) + 0.002 + v * Math.min((0.05 * F.tongue + 0.04 * tk) * tg(s), 0.5 * gap(s))], -0.7, 0.7, 0.006)
        for (let n = 0; n < rimN; n++) {
          let s
          let y
          if (n < K) {
            s = -1 + (2 * n) / (K - 1)
            y = upY(s)
          } else {
            s = 1 - (2 * (n - K + 1)) / (K - 1)
            y = loY(s)
          }
          fsurf(X(s), y, 0.009, rimC[n], rimNn[n])
          const mid01 = 1 - Math.abs(s)
          rimW[n] = 0.016 + 0.01 * mid01
          rimH[n] = 0.013 + 0.007 * mid01
        }
        writeTube(rim, rimC, rimNn, rimW, rimH)
      }

      // ---- arms
      for (const k of ['l', 'r']) {
        const a = arms[k]
        const tgt = P[k]
        a.T.set(tgt[0], tgt[1], tgt[2])
        pole.set(a.side * (1 + P.pole * 0.6), -0.6 + P.pole * 1.1, -0.35 + P.pole * 0.2)
        solveArm(a.S, a.T, pole, a.E)
        placeSeg(a.up, a.S, a.E)
        placeSeg(a.fo, a.E, a.T)
        a.hand.position.copy(a.T)
        _d.subVectors(a.T, a.E).normalize()
        a.hand.quaternion.setFromUnitVectors(Y, _d)
        a.finger.visible = k === 'r' && (pose.point || 0) > 0.5
      }

      // ---- cape: hangs from the collar, flares, the hem swings and lags
      {
        const { cols, rows } = capeGeo.userData
        const sw = walking ? swing : 0
        const lag = walking ? 0.07 : 0
        for (let i = 0; i < cols; i++) {
          const u = i / (cols - 1)
          const th = Math.PI - capeHalf + u * capeHalf * 2
          for (let j = 0; j < rows; j++) {
            const v = j / (rows - 1) // 0 hem .. 1 top
            const hem = 0.58 - 0.09 * Math.pow(Math.abs(Math.sin(u * Math.PI * 2.5)), 1.5)
            const y = lerp(hem, CAPE_TOP, v)
            const hang = 1 - v
            const flare = hang * hang
            // hangs straight below her widest girth, flaring toward the hem
            const r = R(Math.max(y, 0.9)) + 0.02 + flare * 0.15
            let x = r * Math.sin(th)
            let z = r * Math.cos(th)
            x += sw * 0.07 * flare + Math.sin(t * 1.7 + u * 3 + sd) * 0.008 * flare
            z -= lag * flare + 0.02 * flare
            const o = (i * rows + j) * 3
            capeP[o] = x
            capeP[o + 1] = y + flare * 0.01 * Math.sin(u * 14)
            capeP[o + 2] = z
            capeN[o] = Math.sin(th)
            capeN[o + 1] = 0
            capeN[o + 2] = Math.cos(th)
          }
        }
        capeGeo.attributes.position.needsUpdate = true
        capeGeo.attributes.normal.needsUpdate = true
      }

      // ---- props
      const nb = o.notebook ?? pose.notebook ?? 0
      history.visible = nb > 0.35
      if (history.visible) {
        history.position.addVectors(arms.l.T, arms.r.T).multiplyScalar(0.5)
        history.position.y += 0.08
        history.position.z += 0.04
      }
      slip.visible = (o.slip ?? 0) > 0.5
      if (slip.visible) {
        slip.position.copy(arms.r.T)
        slip.position.y += 0.13
        slip.position.z += 0.06
        slip.rotation.set(-0.25, 0.3, 0.1)
      }

      // ---- the stalk: wilts when worried, stands rigid when determined,
      // bounces when she's pleased; it bends toward her front-left
      const droop = F.droop + (pose.shrug || 0) * 0.3 - (pose.point || 0) * 0.3
      const bounce = F.bounce * Math.sin(t * 9 + sd) + (walking ? Math.sin(o.walk * Math.PI * 4) * 0.4 : 0)
      const bendTot = clamp(0.12 + droop * 1.7 + bounce * 0.35, -0.1, 2.3) + Math.sin(t * 2.3 + sd) * 0.05 * (1 + talk * 3)
      bendAxis.set(1, 0, -0.55).normalize() // bending about this tips her +Z / +x way
      stC[0].set(0, TOP - 0.02, 0)
      tq.identity()
      _e.set(0, 1, 0)
      for (let i = 1; i < SN; i++) {
        const k = i / (SN - 1)
        tq.setFromAxisAngle(bendAxis, bendTot * Math.pow(k, 1.3))
        _e.set(0, 1, 0).applyQuaternion(tq)
        stC[i].copy(stC[i - 1]).addScaledVector(_e, STALK / (SN - 1))
      }
      for (let i = 0; i < SN; i++) {
        const k = i / (SN - 1)
        tq.setFromAxisAngle(bendAxis, bendTot * Math.pow(k, 1.3))
        stN[i].set(0, 0, 1).applyQuaternion(tq)
      }
      writeTube(stalkGeo, stC, stN, stW, stW)
      tip.position.copy(stC[SN - 1])
      tip.quaternion.setFromAxisAngle(bendAxis, bendTot)
      tip.rotateZ(-body.rotation.z * 0.5)

      // ---- prompt / exec / root / cursor
      const isRoot = !!o.root
      lantern.visible = ex
      dollarG.visible = !ex && !isRoot
      hashG.visible = !ex && isRoot
      block.visible = !ex && (!waiting || cursorOn)
      block.material = isRoot ? blockRoot : blockUser
      if (ex) {
        const key = `${execName}|${isRoot}`
        if (key !== labelKey) {
          labelKey = key
          lanternSide.map = labelTex(execName, isRoot, 'lantern')
          lanternSide.needsUpdate = true
          labelMat.map = labelTex(execName, isRoot, 'face')
          labelMat.needsUpdate = true
        }
        lantern.rotation.y = Math.sin(t * 1.1 + sd) * 0.3
      }

      root.updateMatrixWorld(true)
      crownPt.set(0, ex ? 0.3 : 0.28, 0)
      fig.crown.copy(tip.localToWorld(crownPt))
    },
  }
  fig.set({ t: 0 })
  return fig
}
