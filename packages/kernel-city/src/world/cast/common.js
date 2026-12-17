// Shared dressing for the cast: the four inks, navy outlines, the one-bar
// mouth, the "on twos" set() wrapper, auto height calibration, the halftone
// dot puff (fork / exec / reap), ribbons (Tracy's tape, Gabby's diary ribbon),
// taut lines, and the hand-held ticket every figure can carry.
//
// Nothing here keeps a clock: every per-frame value comes from the o passed
// to set() (and o.t), so a frame is the same however you got to it.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { part, rbox, toon, toonRamp, textTexture, hash, POSES, FACES, INK } from '../rig.js'

export const PAL = {
  paper: '#F2E8D5',
  night: '#1B2140',
  navy: '#1F2A44',
  pink: '#FF4F7B',
  teal: '#0E9C9A',
  mustard: '#E7B03A',
  tealDeep: '#0A6E6C',
  navyLight: '#5B6684',
  pinkPale: '#FFC2D1',
  bedrock: '#2A2A33',
  strata: '#E9DCC2',
  white: '#FBF7EE',
}

// ---------------------------------------------------------------- extra poses and faces
// The rig reads POSES / FACES by key, so the cast adds its own vocabulary.
Object.assign(POSES, {
  // both hands resting forward on a counter (Pip in his kiosk)
  counter: { lsx: -0.7, lsz: 0.22, lst: -0.6, lex: -0.95, rsx: -0.7, rsz: -0.22, rst: 0.6, rex: -0.95, lean: 0.1, hx: 0.06 },
  // an armful held against the chest (Odette's pages, Rota's bale)
  carry: { lsx: -0.5, lsz: 0.16, lst: -1.1, lex: -1.55, rsx: -0.5, rsz: -0.16, rst: 1.1, rex: -1.55, hx: 0.08 },
  // right hand held out (a ticket, a handshake)
  offer: { lsz: 0.13, lex: -0.2, rsx: -1.15, rsz: -0.12, rex: -0.4, lean: 0.04, hx: 0.06 },
  // Sudo: the gloved hand out, palm up, a slight bow
  glove: { lsz: 0.1, lex: -0.15, rsx: -1.3, rsz: -0.2, rst: 0.9, rex: -0.55, lean: 0.07, hx: 0.16 },
  // touching the hat brim
  tiphat: { lsz: 0.13, lex: -0.2, rsx: -0.2, rsz: -2.85, rex: -0.45, hx: 0.15, hz: -0.14 },
  // leaning on a push broom standing at the right side
  lean: { lsz: 0.13, lex: -0.25, rsx: -0.35, rsz: -0.32, rex: -0.85, hz: -0.05 },
  // pushing a broom, both hands on the handle
  sweep: { lsx: -0.75, lsz: 0.05, lst: -0.4, lex: -0.9, rsx: -0.45, rsz: -0.15, rst: 0.4, rex: -0.7, lean: 0.12, hx: 0.12 },
  // writing with a pen in the right hand, low (Gabby's diary)
  write: { lsx: -0.6, lsz: -0.05, lex: -1.2, rsx: -0.75, rsz: 0.15, rst: 0.4, rex: -1.15, hx: 0.18, lean: 0.04 },
  // a rubber stamp raised (operators, concierges)
  stamp: { lsx: -0.6, lsz: 0.1, lex: -1.0, rsx: -1.0, rsz: -0.1, rex: -1.3, hx: 0.15, lean: 0.06 },
  // a lantern held out in the left hand
  lantern: { lsx: -0.75, lsz: 0.12, lex: -0.85, rsz: -0.13, rex: -0.18 },
  // asleep on his feet
  doze: { lsz: 0.1, rsz: -0.1, lex: -0.3, rex: -0.3, hx: 0.45, hz: 0.15, lean: 0.05 },
})
Object.assign(FACES, {
  sheepish: { bl: [0.03, -0.4], br: [0.03, -0.4], eye: 0.95, squint: 0.15, mouth: 'smile', smile: 0.3, side: 0.02 },
  sleepy: { bl: [-0.01, 0], br: [-0.01, 0], eye: 0.9, squint: 0.95, mouth: 'flat', smile: 0.1 },
  sad: { bl: [0.02, -0.5], br: [0.02, -0.5], eye: 0.95, squint: 0.1, mouth: 'frown', smile: -0.8 },
  chatty: { bl: [0.04, -0.05], br: [0.04, -0.05], eye: 1.12, squint: 0.1, mouth: 'smile', smile: 1 },
})
// The rig turns a brow by -tilt * side, which lifts the INNER end for a
// positive tilt — the opposite of its own comment ('+ = inner end down =
// cross'), so 'worried' drew angry and 'determined' drew worried. Flip every
// face once here, so the FACES table means what it says.
if (!FACES.__browsFlipped) {
  for (const f of Object.values(FACES)) {
    f.bl = [f.bl[0], -f.bl[1]]
    f.br = [f.br[0], -f.br[1]]
  }
  Object.defineProperty(FACES, '__browsFlipped', { value: true })
}

// ---------------------------------------------------------------- materials
const _nol = new Map()
function navyOutlineMat(w) {
  if (!_nol.has(w)) {
    const m = new THREE.MeshBasicMaterial({ color: PAL.navy, side: THREE.BackSide })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${w.toFixed(4)};`)
    }
    m.customProgramCacheKey = () => `navyoutline${w}`
    _nol.set(w, m)
  }
  return _nol.get(w)
}
const _basic = new Map()
export function basic(color, extra = {}) {
  const key = `${color}|${JSON.stringify(extra)}`
  if (!_basic.has(key)) _basic.set(key, new THREE.MeshBasicMaterial({ color, ...extra }))
  return _basic.get(key)
}
const INKHEX = new THREE.Color(INK).getHex()
// Recolour a built figure into the four inks: every outline becomes navy,
// every plain ink fill becomes navy, and any listed colour is swapped.
export function inkNavy(root, remap = {}) {
  const swaps = Object.fromEntries(Object.entries(remap).map(([k, v]) => [new THREE.Color(k).getHex(), v]))
  root.traverse((o) => {
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return
    const m = o.material
    if (o.name === 'outline') {
      const key = String(m.customProgramCacheKey?.() || '')
      if (key.startsWith('navyoutline')) return
      const w = parseFloat(key.replace('outline', '')) || 0.012
      o.material = navyOutlineMat(w)
      return
    }
    if (m.map || !m.color) return
    const hex = m.color.getHex()
    if (m.isMeshBasicMaterial && hex === INKHEX) o.material = basic(PAL.navy, m.side === THREE.DoubleSide ? { side: THREE.DoubleSide } : {})
    else if (swaps[hex] != null) o.material = m.isMeshBasicMaterial ? basic(swaps[hex]) : toon(swaps[hex])
  })
}
// swap a part's geometry, keeping its outline shell in step
export function regeo(mesh, geo) {
  mesh.geometry = geo
  for (const c of mesh.children) if (c.name === 'outline') c.geometry = geo
  return mesh
}
export const npart = (geo, color, opts) => part(geo, color, opts)

// ---------------------------------------------------------------- face
// DESIGN: "a one-bar mouth driven by audio RMS". The rig's open mouth becomes
// a rounded navy bar (the rig still scales it with talk); the tongue goes.
const _bar = (() => {
  const s = new THREE.Shape()
  const w = 0.15
  const h = 0.085
  const r = 0.03
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return new THREE.ShapeGeometry(s, 4)
})()
export function barMouth(fig) {
  const open = fig.parts.mouth.children.find((c) => c.isGroup)
  if (!open) return
  const [lip, tongue] = open.children
  lip.geometry = _bar
  if (tongue) open.remove(tongue)
}

// ---------------------------------------------------------------- utilities
export function shortLegs(fig, k) {
  // scale the legs and drop the whole rig so the feet still meet the ground
  const { legs, blob } = fig.parts
  legs.l.scale.setScalar(k)
  legs.r.scale.setScalar(k)
  const drop = 0.5 * (1 - k)
  fig.rig.position.y = -drop
  blob.position.y = 0.004 + drop
}
export function moveArms(fig, x, y, s = 1) {
  for (const side of ['l', 'r']) {
    const a = fig.parts.arms[side]
    a.s.position.set(x * (side === 'l' ? 1 : -1), y, 0)
    a.s.scale.setScalar(s)
  }
}
export function addOnSet(fig, fn) {
  const prev = fig.onSet
  fig.onSet = prev ? (o, t) => (prev(o, t), fn(o, t)) : fn
}
export const poseOf = (o) => (typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {})
const _box = new THREE.Box3()
const _bb = new THREE.Box3()
// height of a figure's rig at idle, skipping props marked noMeasure
export function measure(fig) {
  fig.set({ t: 0 })
  fig.root.updateMatrixWorld(true)
  _box.makeEmpty()
  const walk = (o) => {
    if (!o.visible || o.userData.noMeasure || o === fig.parts.blob || o.name === 'outline') return
    if (o.isMesh && o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      _bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
      _box.union(_bb)
    }
    for (const c of o.children) walk(c)
  }
  walk(fig.rig)
  return _box.max.y - fig.root.position.y
}
const _tex = new Map()
export function cachedText(key, make) {
  if (!_tex.has(key)) _tex.set(key, make())
  return _tex.get(key)
}
export const STENCIL = '800 80px "Courier New", ui-monospace, Menlo, monospace'
export const MONO = '700 64px ui-monospace, Menlo, "Courier New", monospace'
export const ROUND = '900 96px ui-rounded, system-ui, sans-serif'

// ---------------------------------------------------------------- dots
// Camera-facing halftone dots in one draw call: quads billboarded in the
// vertex shader, so they keep their size at any resolution.
const dotMat = new THREE.ShaderMaterial({
  vertexShader: /* glsl */ `
    attribute vec3 center; attribute vec2 corner; attribute float size; attribute vec3 tint;
    varying vec2 vUv; varying vec3 vC;
    void main() {
      vUv = corner; vC = tint;
      vec4 mv = modelViewMatrix * vec4(center, 1.0);
      mv.xy += corner * size;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv; varying vec3 vC;
    void main() {
      if (dot(vUv, vUv) > 1.0) discard;
      gl_FragColor = vec4(vC, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
const DOT_INKS = [PAL.navy, PAL.navy, PAL.pink, PAL.paper, PAL.navy, PAL.mustard].map((c) => new THREE.Color(c))
export class Dots {
  constructor(n, inks = DOT_INKS, seed = 0) {
    this.n = n
    const g = new THREE.BufferGeometry()
    const center = new Float32Array(n * 4 * 3)
    const corner = new Float32Array(n * 4 * 2)
    const size = new Float32Array(n * 4)
    const tint = new Float32Array(n * 4 * 3)
    const index = []
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    for (let i = 0; i < n; i++) {
      const c = inks[Math.floor(hash(i * 7.31 + seed) * inks.length) % inks.length]
      for (let k = 0; k < 4; k++) {
        corner.set(C[k], (i * 4 + k) * 2)
        tint.set([c.r, c.g, c.b], (i * 4 + k) * 3)
      }
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
    }
    g.setAttribute('position', new THREE.BufferAttribute(center, 3)) // for bounds only
    g.setAttribute('center', new THREE.BufferAttribute(center, 3))
    g.setAttribute('corner', new THREE.BufferAttribute(corner, 2))
    g.setAttribute('size', new THREE.BufferAttribute(size, 1))
    g.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
    g.setIndex(index)
    this.mesh = new THREE.Mesh(g, dotMat)
    this.mesh.frustumCulled = false
    this.mesh.userData.noMeasure = true
    this.mesh.userData.dynamic = true
    this.mesh.visible = false
    this._p = { x: 0, y: 0, z: 0, s: 0 }
  }
  // fn(i, p) fills p.{x,y,z,s} (s = radius in metres; 0 hides the dot)
  set(fn) {
    if (!fn) {
      this.mesh.visible = false
      return
    }
    this.mesh.visible = true
    const g = this.mesh.geometry
    const c = g.attributes.center.array
    const s = g.attributes.size.array
    const p = this._p
    for (let i = 0; i < this.n; i++) {
      p.x = p.y = p.z = 0
      p.s = 0
      fn(i, p)
      for (let k = 0; k < 4; k++) {
        c[(i * 4 + k) * 3] = p.x
        c[(i * 4 + k) * 3 + 1] = p.y
        c[(i * 4 + k) * 3 + 2] = p.z
        s[i * 4 + k] = Math.max(0, p.s)
      }
    }
    g.attributes.center.needsUpdate = true
    g.attributes.size.needsUpdate = true
  }
}

// ---------------------------------------------------------------- ribbons
// A flat strip through a list of points (in the owner's local space), its
// width laid horizontal across the path. U runs along the strip in metres.
export class Ribbon {
  constructor(n, width, material) {
    this.n = n
    this.w = width
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2 * 2), 2))
    const idx = []
    for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    g.setIndex(idx)
    this.mesh = new THREE.Mesh(g, material)
    this.mesh.frustumCulled = false
    this.mesh.userData.noMeasure = true
    this.mesh.userData.dynamic = true
    this.mesh.visible = false
    this._t = new THREE.Vector3()
    this._s = new THREE.Vector3()
    this._n = new THREE.Vector3()
  }
  // pts: Vector3[] (length n), uScale: texture repeats per metre, u0: offset
  set(pts, uScale = 1, u0 = 0) {
    if (!pts) {
      this.mesh.visible = false
      return
    }
    this.mesh.visible = true
    const g = this.mesh.geometry
    const P = g.attributes.position.array
    const N = g.attributes.normal.array
    const U = g.attributes.uv.array
    let len = 0
    for (let i = 0; i < this.n; i++) {
      const a = pts[Math.max(0, i - 1)]
      const b = pts[Math.min(this.n - 1, i + 1)]
      this._t.subVectors(b, a)
      if (i > 0) len += pts[i].distanceTo(pts[i - 1])
      // side: horizontal, across the path; on a vertical drop use local X
      this._s.set(this._t.z, 0, -this._t.x)
      if (this._s.lengthSq() < 1e-8) this._s.set(1, 0, 0)
      this._s.normalize().multiplyScalar(this.w / 2)
      this._n.crossVectors(this._t, this._s).normalize()
      if (this._n.y < 0) this._n.negate()
      const p = pts[i]
      P.set([p.x - this._s.x, p.y - this._s.y, p.z - this._s.z, p.x + this._s.x, p.y + this._s.y, p.z + this._s.z], i * 6)
      N.set([this._n.x, this._n.y, this._n.z, this._n.x, this._n.y, this._n.z], i * 6)
      U.set([len * uScale + u0, 0, len * uScale + u0, 1], i * 4)
    }
    g.attributes.position.needsUpdate = true
    g.attributes.normal.needsUpdate = true
    g.attributes.uv.needsUpdate = true
  }
}
export function ribbonMat(tex) {
  return new THREE.MeshToonMaterial({ map: tex, gradientMap: toonRamp(), side: THREE.DoubleSide })
}

// A taut straight line between two local points (a unit cylinder, stretched).
const _lineGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0)
const _Y = new THREE.Vector3(0, 1, 0)
export class Line {
  constructor(radius, color) {
    this.r = radius
    this.mesh = new THREE.Mesh(_lineGeo, basic(color))
    this.mesh.frustumCulled = false
    this.mesh.userData.noMeasure = true
    this.mesh.userData.dynamic = true
    this.mesh.visible = false
    this._d = new THREE.Vector3()
  }
  set(a, b) {
    if (!a || !b) {
      this.mesh.visible = false
      return
    }
    this._d.subVectors(b, a)
    const len = this._d.length()
    if (len < 1e-4) {
      this.mesh.visible = false
      return
    }
    this.mesh.visible = true
    this.mesh.position.copy(a)
    this.mesh.quaternion.setFromUnitVectors(_Y, this._d.divideScalar(len))
    this.mesh.scale.set(this.r, len, this.r)
  }
}

// ---------------------------------------------------------------- tickets
// A paper ticket or card in the right hand: set({ ticket: 'text' }) or
// set({ ticket: { text, ink, bg } }). Pink ink for anything starting '-'.
function ticketTex(text, ink, bg) {
  return cachedText(`ticket|${text}|${ink}|${bg}`, () => {
    const lines = String(text).split('\n')
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 160
    const g = c.getContext('2d')
    g.fillStyle = bg
    g.fillRect(0, 0, 256, 160)
    g.strokeStyle = PAL.navy
    g.lineWidth = 6
    g.setLineDash([10, 8])
    g.strokeRect(8, 8, 240, 144)
    g.setLineDash([])
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = lines.length > 1 ? 44 : 64
    g.font = `800 ${size}px "Courier New", ui-monospace, monospace`
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > 220 && size > 14) {
      size -= 4
      g.font = `800 ${size}px "Courier New", ui-monospace, monospace`
    }
    lines.forEach((l, i) => g.fillText(l, 128, 80 + (i - (lines.length - 1) / 2) * size * 1.05))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  })
}
export function addTicket(fig) {
  const g = new THREE.Group()
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.163), new THREE.MeshToonMaterial({ gradientMap: toonRamp(), side: THREE.DoubleSide }))
  g.add(card)
  g.position.set(0, -0.1, 0.07)
  g.rotation.set(-1.2, 0, 0)
  g.userData.noMeasure = true
  card.userData.dynamic = true
  g.visible = false
  fig.parts.hands.r.add(g)
  let cur = null
  addOnSet(fig, (o) => {
    const v = o.ticket
    g.visible = !!v
    if (!v) return
    const spec = typeof v === 'string' ? { text: v } : v
    const ink = spec.ink || (String(spec.text).trim().startsWith('-') ? PAL.pink : PAL.navy)
    const bg = spec.bg || PAL.white
    const key = `${spec.text}|${ink}|${bg}`
    if (key !== cur) {
      cur = key
      card.material.map = ticketTex(spec.text, ink, bg)
      card.material.needsUpdate = true
    }
  })
}

// ---------------------------------------------------------------- the wrapper
// wrap(fig, { height }) calibrates the figure to its DESIGN height, and makes
// set():
//   - mark the figure as set this frame (cast.update hides the rest),
//   - default visible: true,
//   - put pose time on twos (12 fps) and the stride on 16 drawings a cycle,
//     unless set({ twos: false }),
//   - multiply set({ scale }) by the calibrated base scale,
//   - draw the generic extras: puff (fork/reap halftone burst, 0..1),
//     shimmer (exec band of dots sweeping up, 0..1), ticket (hand-held text).
export function wrap(fig, { height, kind }) {
  fig.kind = kind || fig.id
  addTicket(fig)
  const dots = new Dots(44, DOT_INKS, height * 3.1)
  fig.root.add(dots.mesh)
  const raw = fig.set
  fig.base = 1
  fig.height = height
  let H = height
  fig.touched = false
  fig.set = (o = {}) => {
    fig.touched = true
    const twos = o.twos ?? true
    const t = o.t ?? 0
    const tt = twos ? Math.floor(t * 12 + 1e-6) / 12 : t
    const walk = o.walk != null && twos ? Math.floor(o.walk * 16 + 1e-6) / 16 : o.walk
    const s = o.scale ?? 1
    raw({ ...o, t: tt, tRaw: t, walk, scale: s * fig.base, visible: o.visible ?? true })
    // dots
    const puff = o.puff ?? 0
    const shimmer = o.shimmer ?? 0
    const k = H * s
    if (puff > 0 && puff < 1) {
      const u = puff
      dots.set((i, p) => {
        const a = hash(i * 1.7 + 0.3) * Math.PI * 2
        const up = hash(i * 2.9 + 1.1) * 1.4 - 0.4
        const r = (0.15 + 0.85 * Math.pow(u, 0.6)) * (0.35 + hash(i * 5.3) * 0.5)
        p.x = Math.cos(a) * r * k * 0.7
        p.z = Math.sin(a) * r * k * 0.7
        p.y = k * 0.45 + up * r * k * 0.6 + u * k * 0.2
        p.s = k * 0.07 * (0.4 + hash(i * 3.7) * 0.9) * Math.pow(1 - u, 0.8) * Math.min(1, u * 8)
      })
    } else if (shimmer > 0 && shimmer < 1) {
      const u = shimmer
      const step = Math.floor(t * 12)
      dots.set((i, p) => {
        const a = (i / 44) * Math.PI * 2 + hash(i) * 0.3
        const yy = u * 1.1 - 0.05 + (hash(i * 9.1) - 0.5) * 0.12
        p.x = Math.cos(a) * k * 0.2
        p.z = Math.sin(a) * k * 0.2
        p.y = yy * k
        p.s = k * 0.03 * (0.5 + hash(i * 4.1 + step) * 0.9) * (yy > 0 && yy < 1.05 ? 1 : 0)
      })
    } else dots.set(null)
  }
  fig.calibrate = () => {
    fig.base = 1
    const h = measure(fig)
    fig.base = height / h
    H = height
    fig.set({ t: 0 })
    fig.touched = false
  }
  // world positions of named points, for the director (cards, strings, lines)
  const pts = (fig.points = fig.points || {})
  pts['hand.l'] = fig.parts.hands.l
  pts['hand.r'] = fig.parts.hands.r
  pts.head = fig.parts.head
  pts.chest = fig.parts.neck
  fig.point = (name, out = new THREE.Vector3()) => {
    if (name === 'crown') return out.copy(fig.crown)
    const o = pts[name]
    if (!o) throw new Error(`${fig.id}: no point '${name}' (have: crown, ${Object.keys(pts).join(', ')})`)
    fig.root.updateMatrixWorld(true)
    return o.getWorldPosition(out)
  }
  return fig
}

// a little stencilled label plate
export function label(text, w, h, { fg = PAL.navy, bg = PAL.white, font = STENCIL, cw = 256, ch = 96 } = {}) {
  const tex = cachedText(`label|${text}|${fg}|${bg}|${font}|${cw}x${ch}`, () => textTexture(text, { w: cw, h: ch, fg, bg, font, pad: 6 }))
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, gradientMap: toonRamp() }))
}
// a round badge (disc + glyph) facing +Z
export function badgeDisc(glyph, r, { disc = PAL.pink, fg = PAL.paper } = {}) {
  const g = new THREE.Group()
  const d = part(new THREE.CylinderGeometry(r, r, 0.012, 20).rotateX(Math.PI / 2), disc, { ol: 0.005, shadow: false })
  const tex = cachedText(`badge|${glyph}|${fg}`, () => textTexture(glyph, { w: 128, h: 128, fg, font: '900 104px "Courier New", ui-monospace, monospace' }))
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.6, r * 1.6), new THREE.MeshToonMaterial({ map: tex, gradientMap: toonRamp(), transparent: true, depthWrite: false }))
  gl.position.z = 0.007
  g.add(d, gl)
  return g
}
export { part, rbox, toon, hash }

// ---------------------------------------------------------------- baking
// Fewer draw calls: under every node, static sibling meshes that share a
// material merge into one mesh, and all their outline shells merge into one
// shell. Meshes marked userData.dynamic (visibility, material or transform
// changed per frame) and the face (blinks, brows, mouth) are left alone.
// Figures never cast real shadows: they have the rig's blob.
function strip(geo, m, keepUv) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone()
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(keepUv && k === 'uv')) g.deleteAttribute(k)
  if (keepUv && !g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  if (!g.attributes.normal) g.computeVertexNormals()
  g.applyMatrix4(m)
  g.clearGroups()
  return g
}
export function bake(fig) {
  const n = bakeTree(fig.root, [fig.parts.face, fig.parts.blob])
  fig.root.traverse((o) => {
    if (o.isMesh) o.castShadow = false
  })
  return n
}
export function bakeTree(root, skipList = []) {
  const skip = new Set(skipList)
  let saved = 0
  const visit = (node) => {
    if (skip.has(node)) return
    for (const c of node.children.slice()) visit(c)
    const cands = node.children.filter(
      (c) => c.isMesh && !skip.has(c) && !c.isSkinnedMesh && !c.userData.dynamic && !c.userData.noBake && c.visible && c.material && !Array.isArray(c.material) && c.children.every((k) => k.name === 'outline') && !(c.material.isShaderMaterial),
    )
    if (cands.length < 2) return
    for (const c of cands) c.updateMatrix()
    // outlines: one shell for all of them (the widest width wins)
    const ols = cands.filter((c) => c.children.length)
    if (ols.length >= 2) {
      const mat = ols[0].children[0].material
      const geo = mergeGeometries(ols.map((c) => strip(c.geometry, c.matrix, false)))
      if (geo) {
        for (const c of ols) {
          c.remove(c.children[0])
          saved++
        }
        const o = new THREE.Mesh(geo, mat)
        o.name = 'outline'
        o.userData.merged = true
        node.add(o)
        saved--
      }
    }
    // fills: by material
    const by = new Map()
    for (const c of cands) {
      if (!by.has(c.material)) by.set(c.material, [])
      by.get(c.material).push(c)
    }
    for (const [mat, list] of by) {
      if (list.length < 2) continue
      const uv = !!mat.map
      const geo = mergeGeometries(list.map((c) => strip(c.geometry, c.matrix, uv)))
      if (!geo) continue
      const m = new THREE.Mesh(geo, mat)
      m.userData.merged = true
      for (const c of list) node.remove(c)
      node.add(m)
      saved += list.length - 1
    }
  }
  visit(root)
  return saved
}
