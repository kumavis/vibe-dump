// Variant: INK FACE. A walking placard: the detective is a big card on a
// paper spring, her face drawn on it.
//
// The card is the character (about 45% of her height): a thick pad of cream
// card with a navy back, a zig-zag navy fringe folded over its top edge, a
// paper fedora perched on it. Her face is DRAWN on the card, and built like a
// cardboard puppet: the eye whites are holes cut in the card, and real paper
// eyes slide behind them, so she can look anywhere without a redraw. Her
// mouth is a separate drawn layer. While she waits for input the mouth IS the
// prompt: a "$" in the corner and a mustard underscore that blinks into a
// hollow frame, in time with a little cursor block standing on her hat brim.
//
// Under the card, a small angular trench: broad pointed shoulders tapering to
// a narrow hem, a split back vent, a popped navy collar, and concertina paper
// springs for arms that stretch and jab like a puppet's. Cut-card hands.
//
// exec: a forked copy's card becomes a printed program card, its name in
// heavy slab letters across the top. sudo: a root child re-inks in pink, card,
// hat and cursor. Pink means root (or an error) and nothing else.
import * as THREE from 'three'
import { toonRamp, outline, blinkAt, hash, ease } from '../../rig.js'
import {
  mixEmote, cardTexture, mouthTexture, handTexture, stampTexture, fanTexture, slipTexture, pupilTexture, eyeballTexture,
  rimTexture, backTexture, paperTexture, markTexture, headMask, slot,
  NAVY, INKD, PINK, MUST, CREAM, FAN_ROWS, FRINGE, CARD_W, CARD_H, FW, FH, OUTLINE, LAYOUT, EYE_RX, EYE_RY,
  MW, MH, MOUTH_AT, MCOLS, MROWS, MARKS, CARDS, MOUTHS, clamp, sstep,
} from './inkface/draw.js'

export const meta = {
  id: 'inkface',
  order: 24,
  name: 'Ink Face',
  pitch:
    'A walking placard: a big ink-drawn face card on a paper spring over a small angular trench. The face is a cardboard puppet (eye holes with paper eyes sliding behind, a drawn mouth with visemes), and while she waits her mouth is the prompt, "$_" with a blinking mustard cursor. An exec\'d copy\'s card turns into a printed program card; root re-inks it pink.',
}

// ---------------------------------------------------------------- dimensions
const HIP = 0.34 // hip pivot height
const NECK0 = 0.45 // top of the coat, torso-local
const NECK_L = 0.09 // neck spring at rest
const THK = 0.045 // the card pad's thickness
const ZC = 0.03 // front of the card's curve, head-local
const NU = 20
const NV = 8
const NA = 8 // plates per arm spring
const NN = 7 // plates in the neck spring
const PXM = CARD_W / FW // card pixels to metres
const EYE_OFF = 0.016 // the paper eyes sit this far behind the card's face
const MU = 8 // mouth quad columns (it bends with the card)

const Y = new THREE.Vector3(0, 1, 0)
const _v = new THREE.Vector3()
const _w = new THREE.Vector3()
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _q2 = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _c = new THREE.Color()
const _tip = new THREE.Vector3()
const _ctl = new THREE.Vector3()
const _a0 = new THREE.Vector3()
const _tan = new THREE.Vector3()
const _look = new THREE.Vector3()
const _cam = new THREE.Vector3()
const _inv = new THREE.Matrix4()

// ---------------------------------------------------------------- materials
const _mat = new Map()
function once(key, make) {
  if (!_mat.has(key)) _mat.set(key, make())
  return _mat.get(key)
}
const flat = (color, side = THREE.FrontSide) => once(`flat|${color}|${side}`, () => new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(), side }))
const printed = (map, extra = {}) => new THREE.MeshToonMaterial({ map, gradientMap: toonRamp(), emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.32, ...extra })
function olMat(w) {
  return once(`ol|${w}`, () => {
    const m = new THREE.MeshBasicMaterial({ color: INKD, side: THREE.BackSide })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${w.toFixed(4)};`)
    }
    m.customProgramCacheKey = () => `inkface-ol${w}`
    return m
  })
}
function handMat(shape) {
  return once(`hand|${shape}`, () => {
    const map = handTexture(shape)
    const m = printed(map, { alphaTest: 0.5, side: THREE.DoubleSide, emissiveIntensity: 0.35 })
    m.userData.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 })
    return m
  })
}
const pupilMat = (shine) => once(`pupil|${shine}`, () => printed(pupilTexture(shine), { alphaTest: 0.5 }))
// a round pupil: a disc cut from the square texture
const pupilGeo = once('pupilGeo', () => new THREE.CircleGeometry(0.5, 20))

// ---------------------------------------------------------------- geometry
function faceted(g) {
  const f = g.toNonIndexed()
  f.computeVertexNormals()
  return f
}
// A pleated ring stack: rings of 2N points alternating out/in, flat shaded so
// the pleats catch the light one face at a time. profile: [[y, r, pleatDepth,
// zScale, shoulderPoint]]; shoulderPoint pushes the points at the sides out.
function pleatGeo(profile, N, { cap = true, a0 = 0, capDy = 0.02, skip = null } = {}) {
  const rings = profile.map(([y, r, d, zr = 1, xr = 1]) => Array.from({ length: 2 * N }, (_, k) => {
    const a = (k / (2 * N)) * Math.PI * 2 + a0
    const rr = k % 2 ? r * d : r
    const sx = 1 + (xr - 1) * Math.abs(Math.sin(a)) ** 4
    return [Math.sin(a) * rr * sx, y, Math.cos(a) * rr * zr]
  }))
  const pos = []
  const push = (...ps) => ps.forEach((p) => pos.push(...p))
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i]
    const B = rings[i + 1]
    for (let k = 0; k < 2 * N; k++) {
      const k1 = (k + 1) % (2 * N)
      if (skip && skip(((k + 0.5) / (2 * N)) * Math.PI * 2 + a0)) continue
      push(A[k], A[k1], B[k1], A[k], B[k1], B[k])
    }
  }
  if (cap) {
    const T = rings[rings.length - 1]
    const c = [0, T[0][1] + capDy, 0]
    for (let k = 0; k < 2 * N; k++) push(T[k], T[(k + 1) % (2 * N)], c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

// the card: a grid bent round a vertical axis; updated in place
function sheetGeo() {
  const g = new THREE.BufferGeometry()
  const n = (NU + 1) * (NV + 1)
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
  const uv = []
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) uv.push(i / NU, j / NV)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  const idx = []
  for (let j = 0; j < NV; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i
      idx.push(a, a + 1, a + NU + 2, a, a + NU + 2, a + NU + 1)
    }
  g.setIndex(idx)
  return g
}
// a point on the card: u in [-0.5, 0.5], v in [0, 1]; off pushes it back
// into the pad along the card's normal (0 = the face, THK = the back)
function sheetAt(u, v, theta, bow, out, off = 0) {
  const R = CARD_W / theta
  const a = u * theta
  const r = R - off
  out.set(r * Math.sin(a), v * CARD_H, ZC - R + r * Math.cos(a) + bow * v * v)
  return out
}
// card pixels to sheet coordinates
const pu = (x) => x / FW - 0.5
const pv = (y) => 1 - y / FH
// the pad's edge: the outline extruded through its thickness
function rimGeo() {
  const N = OUTLINE.length
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3))
  const uv = []
  for (let i = 0; i < N; i++) uv.push(i / N, 1, i / N, 0)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  const idx = []
  for (let i = 0; i < N; i++) {
    const a = i * 2
    const b = ((i + 1) % N) * 2
    idx.push(a, b, b + 1, a, b + 1, a + 1)
  }
  g.setIndex(idx)
  return g
}
// the fringe: the top of the card folded forward and down, a zig-zag cut
function fringeGeo() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FRINGE.length * 2 * 3), 3))
  const idx = []
  for (let i = 0; i < FRINGE.length - 1; i++) {
    const tl = i * 2
    idx.push(tl, tl + 1, tl + 3, tl, tl + 3, tl + 2)
  }
  g.setIndex(idx)
  return g
}
// the mouth quad: a small grid that bends with the card both ways
const MV = 4
function mouthGeo() {
  const g = new THREE.BufferGeometry()
  const n = (MU + 1) * (MV + 1)
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
  const idx = []
  for (let k = 0; k < MV; k++)
    for (let i = 0; i < MU; i++) {
      // vertex (i, k) = k * (MU + 1) + i; k runs down the card
      const a = k * (MU + 1) + i
      const d = a + MU + 1
      idx.push(a, d, a + 1, a + 1, d, d + 1)
    }
  g.setIndex(idx)
  return g
}

// the hat: a paper fedora. A crown of eight flat facets with the top
// pinched in, a band, and a snap brim cut as a sixteen-sided ring, down at
// the front and up at the back. Navy paper, cream on the underside.
const HAT = { r: 0.24, h: 0.19, brim: 0.34 }
const OCT = Math.PI / 8
function crownGeo() {
  return pleatGeo([[0, HAT.r, 1], [HAT.h * 0.7, HAT.r * 0.93, 1], [HAT.h, HAT.r * 0.74, 1]], 4, { a0: OCT, capDy: -0.05 })
}
const brimY = (r, a) => -Math.cos(a) * 0.035 * (r / HAT.brim) ** 2 + Math.sin(a * 2) * 0.004
function brimGeo() {
  const n = 16
  const pos = []
  const ring = (r, k) => {
    const a = (k / n) * Math.PI * 2
    return [Math.sin(a) * r, brimY(r, a), Math.cos(a) * r * 0.92]
  }
  for (let k = 0; k < n; k++) {
    const a = ring(HAT.r * 0.98, k)
    const b = ring(HAT.r * 0.98, k + 1)
    const c = ring(HAT.brim, k + 1)
    const d = ring(HAT.brim, k)
    pos.push(...a, ...c, ...b, ...a, ...d, ...c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}
// the popped collar: open at the front, standing tall at the sides
function collarGeo() {
  const N = 9
  const pos = []
  const P = (k, top) => {
    const a = (k / (2 * N)) * Math.PI * 2
    const r = (top ? 0.25 : 0.16) * (k % 2 ? 0.86 : 1)
    const y = top ? 0.5 + 0.16 * Math.abs(Math.sin(a)) ** 1.5 : 0.39
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.78 - 0.09]
  }
  for (let k = 0; k < 2 * N; k++) {
    const am = ((k + 0.5) / (2 * N)) * Math.PI * 2
    if (Math.cos(am) > 0.3) continue
    const A = P(k, 0)
    const B = P(k + 1, 0)
    const C = P(k + 1, 1)
    const D = P(k, 1)
    pos.push(...A, ...B, ...C, ...A, ...C, ...D)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

// ---------------------------------------------------------------- poses
// Each pose is an intent for the paper body, in torso-local metres (origin
// at the hip pivot, +Z forward, the figure's left is +X): where each hand
// goes (r, l), where its spring bows through (rc, lc), the hand drawing (rs,
// ls) and which way the hand card faces (rf, lf); then the card's angles,
// lean, twist, crouch and neck (spring length factor).
const IDLE = {
  r: [-0.35, 0.0, 0.07], rc: [-0.38, 0.2, 0.03], rs: 'open', rf: [0, 0.1, 1],
  l: [0.35, 0.0, 0.07], lc: [0.38, 0.2, 0.03], ls: 'open', lf: [0, 0.1, 1],
  hx: 0, hy: 0, hz: 0, lean: 0, twist: 0, crouch: 0, neck: 1,
}
const POSES = {
  point: { r: [-0.3, 0.52, 0.84], rc: [-0.46, 0.44, 0.22], rs: 'point', rf: [-0.25, 1, 0.1], twist: -0.3, hx: 0.08, hy: 0.06, lean: 0.06, neck: 1.15 },
  think: { r: [-0.06, 0.56, 0.2], rc: [-0.42, 0.34, 0.24], rs: 'fist', rf: [0.3, 0, 1], l: [-0.04, 0.22, 0.24], lc: [0.36, 0.18, 0.2], ls: 'fist', lf: [0, 0.3, 1], hx: -0.1, hy: 0.14, hz: 0.18, neck: 1.15 },
  shrug: { r: [-0.6, 0.4, 0.18], rc: [-0.44, 0.26, 0.1], rs: 'spread', rf: [0, 0.6, 1], l: [0.6, 0.4, 0.18], lc: [0.44, 0.26, 0.1], ls: 'spread', lf: [0, 0.6, 1], hx: -0.04, hz: 0.2, neck: 0.45 },
  hips: { r: [-0.2, 0.14, 0.07], rc: [-0.54, 0.3, -0.02], rs: 'fist', rf: [0, 0, 1], l: [0.2, 0.14, 0.07], lc: [0.54, 0.3, -0.02], ls: 'fist', lf: [0, 0, 1], hx: -0.06, lean: -0.05, neck: 1.2 },
  notebook: { r: [-0.14, 0.3, 0.38], rc: [-0.36, 0.22, 0.22], rs: 'hold', rf: [0, 0.2, 1], l: [0.14, 0.3, 0.38], lc: [0.36, 0.22, 0.22], ls: 'hold', lf: [0, 0.2, 1], hx: 0.3, neck: 0.9 },
  type: { r: [-0.15, 0.2, 0.44], rc: [-0.36, 0.16, 0.22], rs: 'open', rf: [0, 1, 0.35], l: [0.15, 0.2, 0.44], lc: [0.36, 0.16, 0.22], ls: 'open', lf: [0, 1, 0.35], hx: 0.24, lean: 0.06 },
  wave: { r: [-0.68, 0.92, 0.12], rc: [-0.58, 0.5, 0.05], rs: 'spread', rf: [0, 0, 1], hz: -0.12, neck: 1.2 },
  knock: { r: [-0.2, 0.42, 0.58], rc: [-0.4, 0.32, 0.2], rs: 'fist', rf: [1, 0, 0.4], lean: 0.06 },
  arms: { r: [0.16, 0.24, 0.27], rc: [-0.32, 0.2, 0.28], rs: 'fist', rf: [0, 0.2, 1], l: [-0.16, 0.27, 0.29], lc: [0.32, 0.23, 0.3], ls: 'fist', lf: [0, 0.2, 1], hx: -0.06, lean: -0.03, neck: 0.85 },
  lookup: { r: [-0.38, 0.02, -0.04], l: [0.38, 0.02, -0.04], hx: -0.55, lean: -0.07, neck: 1.45 },
  crouch: { r: [-0.2, -0.14, 0.32], rc: [-0.38, 0.12, 0.26], rs: 'open', rf: [0, 0.5, 1], l: [0.2, -0.14, 0.32], lc: [0.38, 0.12, 0.26], ls: 'open', lf: [0, 0.5, 1], hx: 0.32, lean: 0.3, crouch: 1, neck: 0.7 },
}
const VEC = ['r', 'rc', 'rf', 'l', 'lc', 'lf']
const NUMS = ['hx', 'hy', 'hz', 'lean', 'twist', 'crouch', 'neck']
const WIGGLE = {
  wave: (t, P, w) => {
    P.r[0] += Math.sin(t * 9) * 0.07 * w
    P.rf[0] += Math.sin(t * 9) * 0.5 * w
  },
  knock: (t, P, w) => (P.r[2] += Math.max(0, Math.sin(t * 11)) * 0.09 * w),
  type: (t, P, w) => {
    P.r[1] += Math.max(0, Math.sin(t * 23)) * 0.03 * w
    P.l[1] += Math.max(0, Math.sin(t * 19 + 1)) * 0.03 * w
  },
  notebook: (t, P, w) => (P.r[1] += Math.sin(t * 2) * 0.01 * w),
}
// one pose buffer per figure, refilled each frame (no allocation)
function poseBuf() {
  const P = { rs: 'open', ls: 'open' }
  for (const k of VEC) P[k] = [0, 0, 0]
  return P
}
function poseAt(pose, t, P) {
  P.rs = IDLE.rs
  P.ls = IDLE.ls
  for (const k of VEC) for (let i = 0; i < 3; i++) P[k][i] = IDLE[k][i]
  for (const k of NUMS) P[k] = IDLE[k]
  let best = 0
  for (const name in pose) {
    const w = pose[name]
    const p = POSES[name]
    if (!p || !w) continue
    for (const k of VEC) if (p[k]) for (let i = 0; i < 3; i++) P[k][i] += (p[k][i] - IDLE[k][i]) * w
    for (const k of NUMS) if (p[k] != null) P[k] += (p[k] - IDLE[k]) * w
    if (w > 0.5 && w >= best) {
      best = w
      if (p.rs) P.rs = p.rs
      if (p.ls) P.ls = p.ls
    }
    WIGGLE[name]?.(t, P, w)
  }
  return P
}
const EMPTY = {}
const LEG_SIDES = [['l', 1], ['r', -1]]
const ARM_SIDES = [['r', -1, 0, 'rc', 'rf', 'rs'], ['l', 1, NA, 'lc', 'lf', 'ls']]

// ---------------------------------------------------------------- the figure
export function make({ seed = 1 } = {}) {
  const root = new THREE.Group()
  root.name = 'inkface'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  // ---- legs: navy paper straws, paper-boat shoes
  const legs = {}
  for (const side of [1, -1]) {
    const hip = new THREE.Group()
    hip.position.set(0.07 * side, HIP, 0)
    const shin = new THREE.Group()
    const leg = new THREE.Mesh(faceted(new THREE.CylinderGeometry(0.032, 0.024, HIP - 0.02, 4)), flat(NAVY))
    leg.position.y = -(HIP - 0.02) / 2
    leg.rotation.y = Math.PI / 4
    outline(leg, 0.008)
    const shoe = new THREE.Mesh(faceted(new THREE.ConeGeometry(0.06, 0.2, 4)), flat('#2b3658'))
    shoe.rotation.set(Math.PI / 2, Math.PI / 4, 0)
    shoe.scale.set(1, 1, 0.55)
    shoe.position.set(0, -HIP + 0.025, 0.06)
    outline(shoe, 0.008)
    shin.add(leg, shoe)
    hip.add(shin)
    rig.add(hip)
    legs[side > 0 ? 'l' : 'r'] = { hip, shin }
  }

  // ---- torso: a small angular trench, broad pointed shoulders to a narrow hem
  const torso = new THREE.Group()
  torso.position.y = HIP
  rig.add(torso)
  const PL = 9
  const coatProfile = [
    [-0.13, 0.15, 0.8, 0.86, 1],
    [0.06, 0.165, 0.82, 0.82, 1],
    [0.15, 0.16, 0.85, 0.8, 1],
    [0.29, 0.24, 0.86, 0.72, 1.12],
    [0.37, 0.27, 0.88, 0.68, 1.36],
    [0.42, 0.19, 0.9, 0.72, 1.15],
    [NECK0, 0.08, 0.95, 1, 1],
  ]
  const fine = []
  for (let i = 0; i < coatProfile.length - 1; i++) {
    const A = coatProfile[i]
    const B = coatProfile[i + 1]
    const n = Math.max(1, Math.round((B[0] - A[0]) / 0.02))
    for (let k = 0; k < n; k++) fine.push(A.map((x, m) => x + ((B[m] - x) * k) / n))
  }
  fine.push(coatProfile[coatProfile.length - 1])
  const coatGeo = pleatGeo(fine, PL)
  // the lapels: pleats in a V down the front folded cream side out; and a
  // split vent at the back of the hem showing the reverse
  {
    const P = coatGeo.attributes.position
    const col = []
    for (let i = 0; i < P.count; i += 3) {
      let x = 0
      let y = 0
      let z = 0
      for (let k = 0; k < 3; k++) {
        x += P.getX(i + k) / 3
        y += P.getY(i + k) / 3
        z += P.getZ(i + k) / 3
      }
      const a = Math.abs(Math.atan2(x, z))
      const lapel = y > 0.18 && y < NECK0 - 0.015 && a < Math.min(0.95, ((y - 0.18) / 0.22) * 0.95)
      const vent = y < 0.05 && Math.PI - a < 0.06 + ((0.05 - y) / 0.18) * 0.32
      _c.set(lapel || vent ? CREAM : MUST)
      for (let k = 0; k < 3; k++) col.push(_c.r, _c.g, _c.b)
    }
    coatGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  }
  const coat = new THREE.Mesh(coatGeo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp() }))
  const coatIn = new THREE.Mesh(coatGeo, flat(CREAM, THREE.BackSide))
  outline(coat, 0.01)
  torso.add(coat, coatIn)
  const hem = new THREE.Mesh(pleatGeo([[-0.132, 0.153, 0.8, 0.86], [-0.095, 0.155, 0.8, 0.85]], PL, { cap: false }), flat(CREAM))
  torso.add(hem)
  // the belt, a cream buckle, and its loose ends hanging at the back
  const belt = new THREE.Mesh(pleatGeo([[0.12, 0.168, 0.86, 0.82], [0.175, 0.17, 0.86, 0.81]], PL, { cap: false }), flat(NAVY))
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), flat(CREAM))
  buckle.position.set(0, 0.148, 0.14)
  outline(buckle, 0.006)
  torso.add(belt, buckle)
  for (const [x, z, rz, l] of [[0.07, -0.135, 0.12, 0.2], [0.11, -0.12, 0.3, 0.16]]) {
    const end = new THREE.Mesh(new THREE.BoxGeometry(0.04, l, 0.012).translate(0, -l / 2, 0), flat(NAVY))
    end.position.set(x, 0.15, z)
    end.rotation.set(-0.12, 0, rz)
    outline(end, 0.005)
    torso.add(end)
  }
  const cg = collarGeo()
  const collar = new THREE.Mesh(cg, flat(MUST, THREE.FrontSide))
  const collarIn = new THREE.Mesh(cg, flat(CREAM, THREE.BackSide))
  outline(collar, 0.007)
  torso.add(collar, collarIn)

  // ---- paper springs: arms (mustard / cream reverse) and neck (cream / navy)
  const plateGeo = new THREE.BoxGeometry(0.13, 1, 0.13)
  const NS = 2 * NA + NN
  const springs = new THREE.InstancedMesh(plateGeo, flat('#ffffff'), NS)
  const springsOl = new THREE.InstancedMesh(plateGeo, olMat(0.006), NS)
  springsOl.instanceMatrix = springs.instanceMatrix
  springsOl.name = 'outline'
  springs.frustumCulled = springsOl.frustumCulled = false
  for (let i = 0; i < 2 * NA; i++) springs.setColorAt(i, _c.set(i % 2 ? CREAM : MUST))
  for (let i = 0; i < NN; i++) springs.setColorAt(2 * NA + i, _c.set(i % 2 ? MUST : NAVY))
  torso.add(springs, springsOl)

  // ---- hands: cut cards
  const hands = {}
  const handGeo = new THREE.PlaneGeometry(0.2, 0.2).translate(0, 0.08, 0)
  for (const k of ['r', 'l']) {
    const g = new THREE.Group()
    const card = new THREE.Mesh(handGeo, handMat('open'))
    card.customDepthMaterial = card.material.userData.depth
    if (k === 'l') card.scale.x = -1
    g.add(card)
    torso.add(g)
    hands[k] = { g, card, shape: 'open' }
  }

  // ---- head: the card pad on the spring. head carries the pose, cheat
  // turns the card a little toward the camera so the face survives profile
  const neckTop = new THREE.Group()
  torso.add(neckTop)
  const head = new THREE.Group()
  neckTop.add(head)
  const cheat = new THREE.Group()
  head.add(cheat)
  const card = new THREE.Group() // everything that flips with the card
  cheat.add(card)

  const sheet = sheetGeo()
  const sheetBack = sheetGeo()
  const faceMat = printed(null, { alphaTest: 0.5 })
  const front = new THREE.Mesh(sheet, faceMat)
  front.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: headMask(), alphaTest: 0.5 })
  const back = new THREE.Mesh(sheetBack, new THREE.MeshToonMaterial({ map: backTexture(), alphaMap: headMask(), alphaTest: 0.5, side: THREE.BackSide, gradientMap: toonRamp() }))
  const rim = rimGeo()
  const rimMesh = new THREE.Mesh(rim, new THREE.MeshToonMaterial({ map: rimTexture(), side: THREE.DoubleSide, gradientMap: toonRamp() }))
  card.add(front, back, rimMesh)
  const fringe = fringeGeo()
  const fringeOut = new THREE.Mesh(fringe, flat(NAVY))
  const fringeIn = new THREE.Mesh(fringe, flat(CREAM, THREE.BackSide))
  card.add(fringeOut, fringeIn)

  // the paper eyes behind the holes
  const eyeballMat = printed(eyeballTexture())
  const eyes = [-1, 1].map((side) => {
    const g = new THREE.Group()
    const ball = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), eyeballMat)
    const pupil = new THREE.Mesh(pupilGeo, pupilMat(0))
    pupil.position.z = 0.005
    g.add(ball, pupil)
    card.add(g)
    return { side, g, ball, pupil, shine: 0 }
  })
  // the mouth layer
  const mgeo = mouthGeo()
  const mouthMat = printed(null, { alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const mouth = new THREE.Mesh(mgeo, mouthMat)
  mouth.castShadow = false
  card.add(mouth)

  // the hat, perched on the pad
  const hatG = new THREE.Group()
  card.add(hatG)
  const hatMat = new THREE.MeshToonMaterial({ color: NAVY, gradientMap: toonRamp() })
  const bandMat = new THREE.MeshToonMaterial({ color: CREAM, gradientMap: toonRamp() })
  const crown = new THREE.Mesh(crownGeo(), hatMat)
  outline(crown, 0.008)
  const band = new THREE.Mesh(pleatGeo([[0.004, HAT.r * 1.012, 1], [0.055, HAT.r * 0.99, 1]], 4, { cap: false, a0: OCT }), bandMat)
  const brimG = brimGeo()
  const brimTopMat = new THREE.MeshToonMaterial({ color: NAVY, gradientMap: toonRamp() })
  const brim = new THREE.Mesh(brimG, brimTopMat)
  const brimUnder = new THREE.Mesh(brimG, flat(CREAM, THREE.BackSide))
  outline(brim, 0.005)
  const stampMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), stampMat)
  const fr = HAT.r * Math.cos(OCT)
  stamp.position.set(0, 0.095, fr * 0.965 + 0.004)
  stamp.rotation.x = -Math.atan2(HAT.r * 0.07 * Math.cos(OCT), HAT.h * 0.7) - 0.02
  stamp.renderOrder = 2
  // the cursor: a mustard block standing on the brim, right of the stamp
  const cursorMat = new THREE.MeshBasicMaterial({ color: MUST, toneMapped: false })
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.03), cursorMat)
  {
    const a = 0.5
    const r = 0.29
    cursor.position.set(Math.sin(a) * r, brimY(r, a) + 0.06, Math.cos(a) * r * 0.92)
    cursor.rotation.y = a
  }
  outline(cursor, 0.007)
  hatG.add(crown, band, brim, brimUnder, stamp, cursor)
  hatG.rotation.set(0.08, 0, -0.13)
  hatG.scale.setScalar(1.22)

  // the emote mark: a paper cut-out by the card's corner
  const markMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false })
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), markMat)
  mark.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.4 })
  cheat.add(mark)
  let markKind = null

  // the page turn: a blank page lifting off the pad over the top edge (on
  // exec, or when the director turns to a new face)
  const page = new THREE.Group()
  const pageIn = new THREE.Group()
  pageIn.add(
    new THREE.Mesh(sheet, printed(paperTexture(), { alphaMap: headMask(), alphaTest: 0.5 })),
    new THREE.Mesh(sheet, new THREE.MeshToonMaterial({ color: NAVY, alphaMap: headMask(), alphaTest: 0.5, side: THREE.BackSide, gradientMap: toonRamp() })),
  )
  page.add(pageIn)
  cheat.add(page)

  // ---- props
  const fan = new THREE.Group()
  {
    const pos = []
    const uv = []
    const pw = 0.25
    const ph = 0.07
    let y = 0
    for (let i = 0; i < FAN_ROWS; i++) {
      const z0 = i % 2 ? 0.02 : 0
      const z1 = i % 2 ? 0 : 0.02
      const y1 = y - ph
      const v0 = 1 - i / FAN_ROWS
      const v1 = 1 - (i + 1) / FAN_ROWS
      pos.push(-pw / 2, y, z0, -pw / 2, y1, z1, pw / 2, y1, z1, -pw / 2, y, z0, pw / 2, y1, z1, pw / 2, y, z0)
      uv.push(0, v0, 0, v1, 1, v1, 0, v0, 1, v1, 1, v0)
      y = y1
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    fan.add(new THREE.Mesh(g, printed(fanTexture(), { side: THREE.DoubleSide, emissiveIntensity: 0.3 })))
  }
  fan.position.set(0, 0.3, 0.4)
  fan.rotation.x = -0.35
  torso.add(fan)
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.16).translate(0, -0.08, 0), printed(slipTexture(), { side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, emissiveIntensity: 0.3 }))
  slip.position.set(0.02, 0.12, 0.01)
  slip.rotation.z = 0.3
  hands.r.g.add(slip)

  // ---- caches of what was last built, so nothing is redone needlessly
  const last = { sheet: '', flap: '', hat: '', eyes: '', mouthPos: '', cell: -1 }
  let execName = null
  const P = poseBuf()
  const cardSlot = slot(CARDS)
  const mouthSlot = slot(MOUTHS)
  // this frame's drawing parameters (overwritten every set(), never summed),
  // and what they were built from, so an unchanged face costs nothing
  const F = {}
  const sig = { E: null, bq: -1, boil: -1, root: null, exec: undefined }
  let tier = 'hi'
  let lodFixed = null
  let flatGag = false

  function applyTex() {
    if (!sig.E) return
    const t1 = cardTexture(cardSlot, F, tier)
    if (faceMat.map !== t1) {
      const had = !!faceMat.map
      faceMat.map = faceMat.emissiveMap = t1
      if (!had) faceMat.needsUpdate = true
    }
    const t2 = mouthTexture(mouthSlot, F, tier)
    if (mouthMat.map !== t2) {
      const had = !!mouthMat.map
      mouthMat.map = mouthMat.emissiveMap = t2
      if (!had) mouthMat.needsUpdate = true
    }
  }

  // per render: cheat the card toward the camera, and pick the texture tier
  // from how big the card is on screen. Depends only on this frame's camera.
  function view(renderer, camera) {
    _cam.setFromMatrixPosition(camera.matrixWorld)
    const camPos = _w.copy(_cam)
    _inv.copy(head.matrixWorld).invert()
    _cam.applyMatrix4(_inv)
    const a = Math.atan2(_cam.x, _cam.z - ZC)
    const k = flatGag ? 0 : sstep(0.45, 1.35, Math.abs(a)) * (1 - sstep(1.9, 2.5, Math.abs(a)))
    const ch = Math.sign(a) * 0.6 * k
    if (Math.abs(ch - cheat.rotation.y) > 1e-4) {
      cheat.rotation.y = ch
      cheat.updateMatrixWorld(true)
    }
    let tr = lodFixed
    if (!tr) {
      if (camera.isPerspectiveCamera) {
        _v.set(0, CARD_H / 2, 0).applyMatrix4(head.matrixWorld)
        const dist = Math.max(0.05, _v.distanceTo(camPos))
        const ws = head.matrixWorld.getMaxScaleOnAxis()
        const px = ((CARD_H * ws) / (2 * dist * Math.tan((camera.fov * Math.PI) / 360))) * renderer.domElement.height
        tr = px > 300 ? 'hi' : 'lo'
      } else tr = 'hi'
    }
    if (tr !== tier) {
      tier = tr
      applyTex()
    }
  }
  const hook = (renderer, scene, camera) => view(renderer, camera)

  function buildSheet(theta, bow) {
    const key = `${theta.toFixed(3)}|${bow.toFixed(3)}`
    if (key === last.sheet) return false
    last.sheet = key
    for (const [g, off] of [[sheet, 0], [sheetBack, THK]]) {
      const p = g.attributes.position
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          sheetAt(i / NU - 0.5, j / NV, theta, bow, _v, off)
          p.setXYZ(j * (NU + 1) + i, _v.x, _v.y, _v.z)
        }
      p.needsUpdate = true
      g.computeVertexNormals()
      g.computeBoundingSphere()
    }
    const rp = rim.attributes.position
    OUTLINE.forEach(([x, y], i) => {
      sheetAt(pu(x), pv(y), theta, bow, _v, -0.001)
      rp.setXYZ(i * 2, _v.x, _v.y, _v.z)
      sheetAt(pu(x), pv(y), theta, bow, _v, THK)
      rp.setXYZ(i * 2 + 1, _v.x, _v.y, _v.z)
    })
    rp.needsUpdate = true
    rim.computeVertexNormals()
    rim.computeBoundingSphere()
    last.flap = ''
    last.eyes = ''
    last.mouthPos = ''
    return true
  }
  function buildFringe(theta, bow, flapA) {
    const key = `${last.sheet}|${flapA.toFixed(3)}`
    if (key === last.flap) return
    last.flap = key
    const p = fringe.attributes.position
    const ca = Math.cos(flapA)
    const sa = Math.sin(flapA)
    FRINGE.forEach(([u, d], i) => {
      sheetAt(u, 1, theta, bow, _v)
      const a = u * theta
      const nx = Math.sin(a)
      const nz = Math.cos(a)
      const tx = _v.x + nx * 0.007
      const tz = _v.z + nz * 0.007
      p.setXYZ(i * 2, tx, _v.y + 0.004, tz)
      p.setXYZ(i * 2 + 1, tx + nx * sa * d, _v.y - ca * d, tz + nz * sa * d)
    })
    p.needsUpdate = true
    fringe.computeVertexNormals()
    fringe.computeBoundingSphere()
  }
  function placeMouth(theta, bow, L) {
    const key = `${last.sheet}|${L === LAYOUT.exec}`
    if (key === last.mouthPos) return
    last.mouthPos = key
    const p = mgeo.attributes.position
    const w = MW * L.ms
    const h = MH * L.ms
    const y0 = L.my - MOUTH_AT * h
    for (let k = 0; k <= MV; k++)
      for (let i = 0; i <= MU; i++) {
        sheetAt(pu(FW / 2 - w / 2 + (w * i) / MU), pv(y0 + (h * k) / MV), theta, bow, _v, -0.0025)
        p.setXYZ(k * (MU + 1) + i, _v.x, _v.y, _v.z)
      }
    p.needsUpdate = true
    mgeo.computeVertexNormals()
    mgeo.computeBoundingSphere()
  }
  function mouthCell(col, row) {
    const cell = row * MCOLS + col
    if (cell === last.cell) return
    last.cell = cell
    const uv = mgeo.attributes.uv
    const e = 0.002
    for (let k = 0; k <= MV; k++)
      for (let i = 0; i <= MU; i++) uv.setXY(k * (MU + 1) + i, (col + e + ((1 - 2 * e) * i) / MU) / MCOLS, 1 - (row + e + ((1 - 2 * e) * k) / MV) / MROWS)
    uv.needsUpdate = true
  }

  // ---- springs: plates along a quadratic bezier
  const _p0 = new THREE.Vector3()
  const _p1 = new THREE.Vector3()
  const _p2 = new THREE.Vector3()
  const bez = (t, out) => {
    const a = (1 - t) * (1 - t)
    const b = 2 * (1 - t) * t
    const c = t * t
    return out.set(a * _p0.x + b * _p1.x + c * _p2.x, a * _p0.y + b * _p1.y + c * _p2.y, a * _p0.z + b * _p1.z + c * _p2.z)
  }
  const bezT = (t, out) => out.set(
    2 * (1 - t) * (_p1.x - _p0.x) + 2 * t * (_p2.x - _p1.x),
    2 * (1 - t) * (_p1.y - _p0.y) + 2 * t * (_p2.y - _p1.y),
    2 * (1 - t) * (_p1.z - _p0.z) + 2 * t * (_p2.z - _p1.z),
  ).normalize()
  function spring(i0, n, p0, p1, p2, girth = 1, thin = 0.72) {
    _p0.copy(p0)
    _p1.copy(p1)
    _p2.copy(p2)
    let len = 0
    bez(0, _w)
    for (let k = 1; k <= 8; k++) {
      bez(k / 8, _v)
      len += _v.distanceTo(_w)
      _w.copy(_v)
    }
    const seg = len / n
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n
      bez(t, _v)
      bezT(t, _w)
      _q.setFromUnitVectors(Y, _w)
      _q2.setFromAxisAngle(Y, k % 2 ? Math.PI / 4 : 0)
      _q.multiply(_q2)
      const g = girth * (k % 2 ? thin : 1)
      _s.set(g, seg * (k % 2 ? 1.0 : 0.62), g)
      _m.compose(_v, _q, _s)
      springs.setMatrixAt(i0 + k, _m)
    }
  }

  // hand card: wrist at the end of the spring, fingers along it, facing f
  const _up = new THREE.Vector3()
  const _n = new THREE.Vector3()
  const _x = new THREE.Vector3()
  function placeHand(h, pos, tan, f, shape) {
    h.g.position.copy(pos)
    _up.copy(tan).normalize()
    _n.set(f[0], f[1], f[2]).normalize()
    _n.addScaledVector(_up, -_n.dot(_up))
    if (_n.lengthSq() < 1e-4) _n.set(0, 0, 1).addScaledVector(_up, -_up.z)
    _n.normalize()
    _x.crossVectors(_up, _n)
    _m.makeBasis(_x, _up, _n)
    h.g.quaternion.setFromRotationMatrix(_m)
    if (h.shape !== shape) {
      h.shape = shape
      h.card.material = handMat(shape)
      h.card.customDepthMaterial = h.card.material.userData.depth
    }
  }

  const fig = {
    id: 'inkface',
    root,
    rig,
    crown: new THREE.Vector3(),
    parts: { torso, head, card, hands, neckTop },
    exec(name) {
      execName = name || null
    },
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      rig.scale.setScalar(o.scale ?? 1)
      lodFixed = o.lod === 'hi' || o.lod === 'lo' ? o.lod : null
      flatGag = !!o.flat

      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || EMPTY
      poseAt(pose, t + seed, P)
      const E = mixEmote(o.emote)
      const talk = clamp(o.talk || 0, 0, 1)

      // ---- walk
      const walking = o.walk != null
      const ph = walking ? o.walk * Math.PI * 2 : 0
      const swing = walking ? Math.sin(ph) : 0
      const bob = walking ? Math.abs(Math.cos(ph)) * 0.035 : 0
      if (walking) {
        const free = 1 - (pose.point || 0) - (pose.notebook || 0) - (pose.arms || 0)
        P.r[2] += swing * 0.14 * Math.max(0, free)
        P.l[2] -= swing * 0.14 * Math.max(0, 1 - (pose.notebook || 0) - (pose.arms || 0))
        P.lean += 0.06
      }
      const crouch = P.crouch
      const hipY = HIP + bob - crouch * 0.13
      torso.position.y = hipY
      const breathe = Math.sin(t * 2.1 + seed) * 0.5 + 0.5
      torso.scale.set(1 + breathe * 0.01, 1 + breathe * 0.015, 1 + breathe * 0.01)
      torso.rotation.set(P.lean, P.twist + swing * 0.06, swing * 0.03)
      for (const [k, s] of LEG_SIDES) {
        const L = legs[k]
        L.hip.position.y = hipY
        L.hip.rotation.x = walking ? swing * 0.5 * (k === 'l' ? 1 : -1) : 0
        L.hip.rotation.z = crouch * 0.35 * s
        L.shin.scale.y = hipY / HIP / Math.cos(crouch * 0.35)
      }

      // ---- neck spring and the card
      const pop = E.stretch > 1.02 ? Math.abs(Math.sin(t * 5 + seed)) : 0
      const bounce = pop * 0.25 + (walking ? Math.cos(ph * 2) * 0.18 : 0)
      const neckL = NECK_L * Math.max(0.3, E.neck * P.neck + bounce)
      neckTop.position.set(0, NECK0 + neckL, 0)
      let yaw = P.hy + E.hy + Math.sin(t * 0.43 + seed) * 0.04
      let pitch = P.hx + E.hx + talk * 0.05 - Math.sin(t * 7.5) * talk * 0.04
      const tilt = P.hz + E.hz + Math.sin(t * 0.7 + seed * 2) * 0.03 + swing * 0.04
      let gx = E.gx
      let gy = E.gy
      if (o.look) {
        root.updateMatrixWorld(true)
        torso.localToWorld(_v.set(0, NECK0 + 0.45, 0))
        const d = _look.copy(o.look).sub(_v)
        const fy = root.rotation.y + torso.rotation.y
        const lx = Math.cos(fy) * d.x - Math.sin(fy) * d.z
        const lz = Math.sin(fy) * d.x + Math.cos(fy) * d.z
        const wy = Math.atan2(lx, lz)
        const wp = -Math.atan2(d.y, Math.hypot(lx, lz))
        const lw = o.lookWeight ?? 1
        yaw += clamp(wy, -0.9, 0.9) * lw * 0.7
        pitch += clamp(wp, -0.5, 0.45) * lw * 0.6
        gx = clamp(gx + clamp(wy, -1, 1) * 0.9 * lw, -1, 1)
        gy = clamp(gy - clamp(wp, -1, 1) * 1.2 * lw, -1, 1)
      }
      head.rotation.set(pitch, yaw, tilt, 'YXZ')
      const st = E.stretch * (1 + talk * 0.04)
      head.scale.set(1 / Math.sqrt(st), st, 1)

      // ---- the card bends with the mood; the fringe flips up in surprise
      const theta = Math.round(E.theta * 50) / 50
      const bow = Math.round(E.bow * 200) / 200
      buildSheet(theta, bow)
      fringeOut.visible = fringeIn.visible = !execName
      if (!execName) buildFringe(theta, bow, Math.round(E.flap * 40) / 40)
      const L = execName ? LAYOUT.exec : LAYOUT.self

      // ---- the page turn
      const t0 = o.execT ?? o.emoteT
      const fk = o.flip != null ? o.flip : t0 != null ? clamp((t - t0) / 0.35, 0, 1) : 1
      page.visible = fk > 0 && fk < 1
      if (page.visible) {
        sheetAt(0, 1, theta, bow, _v)
        page.position.set(0, _v.y, _v.z - (THK * ease(fk)))
        pageIn.position.set(0, -_v.y, -_v.z + 0.004)
        page.rotation.x = -Math.PI * 2 * ease(fk)
      }

      // ---- the drawing
      const isRoot = !!o.root
      const b = Math.max(blinkAt(t, seed), o.blink || 0)
      const bq = b > 0.7 ? 1 : b > 0.25 ? 0.55 : 0
      const cursorOn = Math.floor(t * 2) % 2 === 0
      const boil = Math.floor(t * 6) % 3
      if (E !== sig.E || bq !== sig.bq || boil !== sig.boil || isRoot !== sig.root || execName !== sig.exec) {
        sig.E = E
        sig.bq = bq
        sig.boil = boil
        sig.root = isRoot
        sig.exec = execName
        Object.assign(F, E)
        F.lidT = E.lidT + (1 - E.lidT) * bq
        F.boil = boil
        F.flapLift = E.flap > 0.5 ? 1 : 0
        F.root = isRoot
        F.exec = execName
        applyTex()
      }

      // ---- the paper eyes: placed behind each hole, the pupil slid for gaze
      const ek = `${last.sheet}|${L === LAYOUT.exec}|${E.eye.toFixed(2)}`
      if (ek !== last.eyes) {
        last.eyes = ek
        for (const e of eyes) {
          const u = pu(FW / 2 + e.side * L.edx)
          const v = pv(L.ey)
          sheetAt(u, v, theta, bow, _v, EYE_OFF)
          e.g.position.copy(_v)
          // tilt with the card's forward curl, so the eye stays behind the face
          e.g.rotation.set(Math.atan((2 * bow * v) / CARD_H), u * theta, 0, 'YXZ')
          e.ball.scale.set(2 * EYE_RX * 1.35 * L.es * Math.max(1, E.eye) * PXM, 2 * EYE_RY * 1.35 * L.es * Math.max(1, E.eye) * PXM, 1)
        }
      }
      const shine = E.shine > 0.5 ? 1 : 0
      const eyesOpen = F.lidT < 0.92 && !(F.lidB > 0.3 && F.lidT > 0.6)
      for (const e of eyes) {
        e.g.visible = eyesOpen
        if (e.shine !== shine) {
          e.shine = shine
          e.pupil.material = pupilMat(shine)
        }
        const rx = EYE_RX * E.eye * L.es
        const ry = EYE_RY * E.eye * L.es
        const pr = 38 * E.pup * Math.min(1.12, E.eye) * L.es
        const px = gx * rx * 0.44
        const py = gy * ry * 0.34 + Math.max(0, F.lidT - 0.1) * ry * 0.3
        e.pupil.position.set(px * PXM, -py * PXM, 0.005)
        e.pupil.scale.set(2 * pr * PXM, 2 * pr * 1.1 * PXM, 1)
      }

      // ---- the mouth: an atlas cell for this frame's shape
      placeMouth(theta, bow, L)
      const waiting = !!o.cursor && talk < 0.05
      if (talk > 0.06) {
        const row = clamp(Math.round(talk / 0.25), 1, 4)
        const vis = Math.floor(hash(Math.floor(t * 7) + seed * 3.1) * 3)
        mouthCell(vis, row)
      } else if (waiting && E.oh < 0.12) mouthCell(cursorOn ? 0 : 1, MROWS - 1)
      else mouthCell(0, 0)

      // ---- hat: paper, stamp, cursor
      const hk = `${execName}|${isRoot}`
      if (hk !== last.hat) {
        last.hat = hk
        stampMat.map = stampTexture(execName || '$', isRoot)
        stampMat.needsUpdate = true
        hatMat.color.set(isRoot ? PINK : execName ? '#e9e0c8' : NAVY)
        brimTopMat.color.set(isRoot ? PINK : execName ? '#e9e0c8' : NAVY)
        bandMat.color.set(isRoot ? NAVY : execName ? NAVY : CREAM)
        cursorMat.color.set(isRoot ? PINK : MUST)
        stamp.scale.setScalar(isRoot && !execName ? 1.25 : 1)
      }
      sheetAt(0, 1, theta, bow, _v)
      hatG.position.set(0.0, _v.y - 0.025, _v.z - THK / 2)
      cursor.visible = waiting && cursorOn

      // ---- the mark for the strongest emote
      let mk = null
      let mw = 0.45
      if (typeof o.emote === 'string') {
        mk = MARKS[o.emote] || null
        mw = 1
      } else if (o.emote) {
        for (const k in o.emote) if (MARKS[k] && o.emote[k] > mw) {
          mk = MARKS[k]
          mw = o.emote[k]
        }
      }
      mark.visible = !!mk
      if (mk) {
        if (mk !== markKind) {
          markKind = mk
          markMat.map = markTexture(mk)
          markMat.needsUpdate = true
          mark.customDepthMaterial.map = markMat.map
          mark.customDepthMaterial.needsUpdate = true
        }
        sheetAt(-0.5, 0.9, theta, bow, _v)
        const k = 0.8 + 0.2 * Math.min(1, (mw - 0.45) / 0.4)
        mark.position.set(_v.x - 0.13, _v.y + 0.02 + Math.sin(t * 3 + seed) * 0.015, _v.z + 0.06)
        mark.rotation.z = 0.2 + Math.sin(t * 2.3) * 0.08
        mark.scale.setScalar(k * (mk === '!' ? 1.15 : 1))
      }

      // ---- springs: arms from the shoulder points
      for (const [k, s, i0, kc, kf, ks] of ARM_SIDES) {
        _a0.set(s * 0.31, 0.365, 0)
        _tip.fromArray(P[k])
        _ctl.fromArray(P[kc])
        // a bunched arm bows out to the side, away from the chest
        if (_tip.distanceTo(_a0) < 0.3) _ctl.x = s * (Math.abs(_ctl.x) + 0.12)
        spring(i0, NA, _a0, _ctl, _tip)
        _tan.copy(_tip).sub(bez(0.8, _v))
        placeHand(hands[k], _tip, _tan, P[kf], P[ks])
      }
      // the neck: a fat cream-and-navy spring with a little sideways give
      _a0.set(0, NECK0 - 0.03, 0)
      _ctl.set(0.03 * Math.sin(t * 5 + seed) * Math.min(1, pop + (walking ? 0.6 : 0)), NECK0 + neckL * 0.5, 0)
      _tip.set(0, NECK0 + neckL + 0.01, 0)
      spring(2 * NA, NN, _a0, _ctl, _tip, 1.25, 0.8)
      springs.instanceMatrix.needsUpdate = true

      // ---- props
      const nb = o.notebook ?? pose.notebook ?? 0
      fan.visible = nb > 0.35
      fan.scale.set(1, clamp((nb - 0.35) / 0.5, 0.15, 1), 1)
      slip.visible = (o.slip ?? 0) > 0.5

      // ---- crown
      root.updateMatrixWorld(true)
      hatG.localToWorld(fig.crown.set(0, HAT.h + 0.05, 0))
    },
  }
  cheat.traverse((m) => {
    if (m.isMesh) m.onBeforeRender = hook
  })
  fig.set({ t: 0 })
  return fig
}
