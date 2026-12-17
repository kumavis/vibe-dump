// The Undercliff's workshop (helpers for under.js and its district files):
// local frames, the turning machinery (one merged "spinner" mesh for every
// gear, hand and governor in the kernel, turned in the vertex shader from
// U.uTime, so the whole district's clockwork is one draw call), the
// engine-house shell, iron-and-glass roof ribs, gas lanterns and enamel bosses.
//
// Everything is a pure function of t (U.uTime is written by city.update) and
// of the build; hash() only, never Math.random.
import * as THREE from 'three'
import { C, U, M, box, cyl, roof, gable, merge, gearGeo, FONTS, fit, enamel, hash, surfMat, mats } from './kit.js'

export const KC = {
  ...C,
  navyT: '#1B2A4A',
  brick: '#ffffff', // natural brick (the texture's own colour)
  brickRed: '#e8b8a0', // a warmer engine-house red
  brickDark: '#b49a8c',
  stone: '#d8d0bc',
  stoneDark: '#b8b0a0',
  bedrock: '#4a4650',
  oak: '#7a5232',
  oakDark: '#4a2e1c',
  soil: '#2a2018',
  leaf: '#4f6b3a',
  canvas: '#d9ccae',
  velvet: '#1d3a32',
  glassWarm: new THREE.Color(1.5, 1.05, 0.62), // a lit sash (HDR)
  glassDim: new THREE.Color(0.75, 0.52, 0.32),
  pink: '#FF4F7B', // PAL.pink (cast/common.js): story clue props only
}

// ---------------------------------------------------------------- frames
// A local frame at (x, y, z) turned ry about +Y; local +z is the front.
//   f(lx, ly, lz, lry, lrx, lrz, sx, sy, sz) -> Matrix4 (world)
//   f.p(lx, ly, lz) -> Vector3 (world)
export function frame(x, y, z, ry = 0) {
  const base = M(x, y, z, ry)
  const f = (lx = 0, ly = 0, lz = 0, lry = 0, lrx = 0, lrz = 0, sx = 1, sy = 1, sz = 1) => base.clone().multiply(M(lx, ly, lz, lry, lrx, lrz, sx, sy, sz))
  f.p = (lx = 0, ly = 0, lz = 0) => new THREE.Vector3(lx, ly, lz).applyMatrix4(base)
  f.ry = ry
  f.base = base
  return f
}

// ---------------------------------------------------------------- the spinner
// Every turning part of the district, merged into one mesh. Each part turns
// about its own axis through its own pivot at `speed` turns per second (the
// pivot is where the part's matrix puts its local origin; the axis is its
// local +z, or +y with axis: 'y'). Brass, copper and iron share one metal.
export class Spinner {
  constructor() {
    this.parts = []
  }
  add(geo, m, color, { speed = 0.1, axis = 'z', phase = 0 } = {}) {
    const list = Array.isArray(geo) ? geo : [geo]
    const g = merge(list).applyMatrix4(m)
    const pivot = new THREE.Vector3().setFromMatrixPosition(m)
    const ax = (axis === 'y' ? new THREE.Vector3(0, 1, 0) : axis === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1)).transformDirection(m)
    this.parts.push({ g, pivot, ax, speed, phase, color: new THREE.Color(color) })
  }
  build(root, name = 'under:spin') {
    if (!this.parts.length) return null
    const list = this.parts.map(({ g, pivot, ax, speed, phase, color }) => {
      const n = g.attributes.position.count
      const P = new Float32Array(n * 3)
      const A = new Float32Array(n * 3)
      const S = new Float32Array(n * 2)
      const Cc = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        P.set([pivot.x, pivot.y, pivot.z], i * 3)
        A.set([ax.x, ax.y, ax.z], i * 3)
        S.set([speed, phase], i * 2)
        Cc.set([color.r, color.g, color.b], i * 3)
      }
      g.setAttribute('aPivot', new THREE.BufferAttribute(P, 3))
      g.setAttribute('aAxis', new THREE.BufferAttribute(A, 3))
      g.setAttribute('aSpin', new THREE.BufferAttribute(S, 2))
      g.setAttribute('color', new THREE.BufferAttribute(Cc, 3))
      return g
    })
    const geo = mergeAll(list)
    geo.computeBoundingSphere()
    geo.boundingSphere.radius += 6
    const mesh = new THREE.Mesh(geo, spinMat())
    mesh.name = name
    mesh.matrixAutoUpdate = false
    root.add(mesh)
    return mesh
  }
}
function mergeAll(list) {
  // mergeGeometries needs identical attribute sets: every part has them
  let n = 0
  for (const g of list) n += g.attributes.position.count
  const out = new THREE.BufferGeometry()
  for (const [k, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['aPivot', 3], ['aAxis', 3], ['aSpin', 2]]) {
    const arr = new Float32Array(n * size)
    let o = 0
    for (const g of list) {
      const a = g.attributes[k]
      arr.set(a.array.subarray(0, a.count * size), o)
      o += a.count * size
    }
    out.setAttribute(k, new THREE.BufferAttribute(arr, size))
  }
  return out
}
let _spinMat = null
// kernel-lit polished metal, vertex-coloured, turned about (aPivot, aAxis) by
// aSpin.x turns per second (+ aSpin.y turns of phase) at U.uTime
export function spinMat() {
  if (_spinMat) return _spinMat
  const m = surfMat({ kernel: true, metal: 0.85, rough: 0.32, env: 1.4 })
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r)
    sh.uniforms.uSpinT = U.uTime
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec3 aPivot;
attribute vec3 aAxis;
attribute vec2 aSpin;
uniform float uSpinT;
vec3 spinRot(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return v * c + cross(aAxis, v) * s + aAxis * dot(aAxis, v) * (1.0 - c);
}`,
      )
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat spinA = (aSpin.x * uSpinT + aSpin.y) * 6.28318530718;\nobjectNormal = spinRot(objectNormal, spinA);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = aPivot + spinRot(transformed - aPivot, spinA);')
  }
  const k = m.customProgramCacheKey()
  m.customProgramCacheKey = () => `${k}|spin`
  _spinMat = m
  return m
}

// ---------------------------------------------------------------- small parts
// an enamel boss on a spindle: a brass collar and a round enamel face naming
// the mechanism (green ground, gilt letters), facing the matrix's +z
export function boss(c, m, r, t1, t2 = '', { bg = C.enamelGreen, fg = C.gold, ppm = 220, depth = 0.3 } = {}) {
  c.add('brass', cyl(r * 1.08, r * 1.08, depth, 24).rotateX(Math.PI / 2), m.clone().multiply(M(0, 0, depth / 2)), C.brass)
  c.plate(
    r * 2,
    r * 2,
    (g, W, H) => {
      g.fillStyle = '#0d0b09'
      g.fillRect(0, 0, W, H)
      g.fillStyle = bg
      g.beginPath()
      g.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = fg
      g.lineWidth = W * 0.03
      g.beginPath()
      g.arc(W / 2, H / 2, W * 0.42, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      if (t2) {
        fit(g, t1, W / 2, H * 0.44, W * 0.66, H * 0.22, FONTS.didot, '700')
        fit(g, t2, W / 2, H * 0.65, W * 0.6, H * 0.12, FONTS.gill, '600')
      } else fit(g, t1, W / 2, H * 0.52, W * 0.66, H * 0.26, FONTS.didot, '700')
    },
    m.clone().multiply(M(0, 0, depth + 0.012)),
    { ppm, back: false, circle: true },
  )
}

// a gear on the spinner, with a fixed enamel boss on its spindle (every gear
// names its mechanism). m: the gear's centre, its face toward m's +z.
export function gear(c, spin, m, { r, teeth, thick = 0.3, spokes = 6, color = C.brass, speed = 0.1, phase = 0, label, sub = '', bossR = null, bossPpm = 220 }) {
  spin.add(gearGeo(r, teeth, thick, spokes), m, color, { speed, phase })
  if (label) boss(c, m.clone().multiply(M(0, 0, thick * 0.8)), bossR ?? Math.max(0.28, r * 0.32), label, sub, { ppm: bossPpm })
}

// a hanging or bracketed gas lantern: iron bracket, four glass sides lit (HDR)
export function lantern(c, out, x, y, z, { ry = 0, bracket = 0.6, s = 1 } = {}) {
  const m = M(x, y, z, ry)
  const T = (lx, ly, lz, a = 0) => m.clone().multiply(M(lx, ly, lz, a))
  if (bracket) {
    c.add('iron', box(0.06 * s, 0.06 * s, bracket), T(0, 0.42 * s, -bracket / 2), C.ironGreen)
    c.add('iron', box(0.04 * s, 0.5 * s, 0.04 * s), T(0, 0.15 * s, -bracket + 0.05, 0), C.ironGreen)
  }
  c.add('iron', cyl(0.1 * s, 0.14 * s, 0.1 * s, 4), T(0, -0.3 * s, 0, Math.PI / 4), C.ironGreen)
  c.add('glow', cyl(0.16 * s, 0.11 * s, 0.42 * s, 4), T(0, -0.04 * s, 0, Math.PI / 4), C.gas)
  c.add('iron', new THREE.ConeGeometry(0.27 * s, 0.24 * s, 4), T(0, 0.29 * s, 0, Math.PI / 4), C.ironGreen)
  out.lampsK.push(new THREE.Vector3(x, y, z))
}

// a cast-iron column (painted green) with base, brass band and capital
export function column(c, x, y0, z, h, r = 0.28) {
  c.add('iron', cyl(r * 1.9, r * 2.1, 0.45, 10), M(x, y0 + 0.22, z), C.ironGreen)
  c.add('iron', cyl(r, r * 1.15, h - 1.0, 10), M(x, y0 + 0.45 + (h - 1.0) / 2, z), C.ironGreen)
  c.add('brass', cyl(r * 1.25, r * 1.25, 0.12, 10), M(x, y0 + 1.3, z), C.brass)
  c.add('iron', cyl(r * 2.2, r * 1.1, 0.55, 10), M(x, y0 + h - 0.28, z), C.ironGreen)
}

// a run of iron railing between two points (posts, two rails, finials every 2)
export function railing(c, ax, az, bx, bz, y, { h = 1.05, step = 0.32, gaps = [] } = {}) {
  const len = Math.hypot(bx - ax, bz - az)
  const n = Math.max(1, Math.floor(len / step))
  const ang = Math.atan2(bx - ax, bz - az)
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n
    const z = az + ((bz - az) * i) / n
    if (gaps.some(([gx, gz, r]) => Math.hypot(x - gx, z - gz) < r)) continue
    c.add('iron', box(0.035, h, 0.035), M(x, y + h / 2, z), C.iron)
  }
  for (const yy of [0.16, h - 0.08]) c.add('iron', box(0.05, 0.05, len), M((ax + bx) / 2, y + yy, (az + bz) / 2, ang), C.iron)
}

// ---------------------------------------------------------------- engine house
// A brick engine house in the frame f (front = local +z, footprint w x d,
// walls h high): stone plinth, string course and cornice, pilasters per bay,
// tall round-headed lit windows on the front and sides, a slate roof.
//   o: { roof: 'x' | 'z' | 'flat' | 'none', rh, bays, back, door: { x, w, h } | false,
//        tint, winH, winY, lit (0..1), sides: true, clere }
export function engineHouse(c, f, w, d, h, o = {}) {
  const tint = o.tint ?? KC.brick
  const wk = o.wall ?? 'brick'
  const bays = o.bays ?? Math.max(1, Math.round(w / 4.2))
  const add = c.add
  add(wk, box(w, h, d), f(0, h / 2, 0), tint)
  // plinth, string course, cornice
  add('stone', box(w + 0.3, 0.7, d + 0.3), f(0, 0.35, 0), KC.stoneDark)
  const sc = o.stringY ?? Math.min(h - 1.2, 4.2)
  add('stone', box(w + 0.16, 0.22, d + 0.16), f(0, sc, 0), KC.stone)
  add('stone', box(w + 0.5, 0.35, d + 0.5), f(0, h - 0.05, 0), KC.stone)
  add('stone', box(w + 0.3, 0.2, d + 0.3), f(0, h - 0.32, 0), KC.stone)
  // pilasters on the front and back
  const bw = w / bays
  if (o.pilasters !== false)
    for (let i = 0; i <= bays; i++) {
      const x = -w / 2 + i * bw
      for (const s of o.back === false ? [1] : [1, -1]) add(wk, box(0.6, h - 0.8, 0.18), f(x, 0.7 + (h - 0.8) / 2 - 0.1, s * (d / 2 + 0.09)), o.pil ?? KC.brickDark)
    }
  // windows: tall round-headed sashes, one per bay (skipping the door bay)
  const winH = o.winH ?? Math.max(1.2, Math.min(h - 3.2, 4.6))
  const winY = o.winY ?? 1.6
  const winW = o.winW ?? Math.min(bw * 0.5, 1.8)
  const lit = o.lit ?? 0.8
  const door = o.door === false ? null : { x: 0, w: 2.2, h: 3.2, ...(o.door || {}) }
  // sashes stand WO proud of the brick: closer, they z-fight with the wall in
  // the wide shots (24-bit depth at 200 m resolves ~2.5 cm)
  const WO = 0.06
  const win = (lx, lz, ry, ww) => {
    const glow = hash(lx * 3.1 + lz * 7.7 + h) < lit ? KC.glassWarm : KC.glassDim
    add('window', new THREE.PlaneGeometry(ww, winH), f(lx, winY + winH / 2, lz, ry), glow)
    add('stone', new THREE.TorusGeometry(ww / 2 + 0.08, 0.1, 4, 10, Math.PI), f(lx, winY + winH, lz - Math.cos(ry) * 0.02 - Math.sin(ry) * 0.0, ry), KC.stone)
    add('stone', box(ww + 0.3, 0.12, 0.2), f(lx, winY - 0.06, lz, ry), KC.stone)
    add('window', new THREE.CircleGeometry(ww / 2, 10, 0, Math.PI), f(lx, winY + winH, lz, ry), glow)
  }
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + (i + 0.5) * bw
    if (door && Math.abs(x - door.x) < bw * 0.55) continue
    if (o.front !== false) win(x, d / 2 + WO, 0, winW)
    if (o.backWin) win(x, -d / 2 - WO, Math.PI, winW)
  }
  if (o.sides !== false) {
    const sb = Math.max(1, Math.round(d / 4.5))
    for (let i = 0; i < sb; i++) {
      const z = -d / 2 + (i + 0.5) * (d / sb)
      const ww = Math.min((d / sb) * 0.5, 1.6)
      win(w / 2 + WO, z, Math.PI / 2, ww)
      win(-w / 2 - WO, z, -Math.PI / 2, ww)
    }
  }
  // door: oak in a stone arch with a fanlight
  if (door) {
    add('stone', box(door.w + 0.7, door.h + 0.5, 0.2), f(door.x, (door.h + 0.5) / 2, d / 2 + 0.06), KC.stone)
    add('oak', box(door.w, door.h, 0.12), f(door.x, door.h / 2, d / 2 + 0.12), o.doorCol ?? C.greenDoor)
    add('window', new THREE.CircleGeometry(door.w / 2, 10, 0, Math.PI), f(door.x, door.h + 0.02, d / 2 + 0.12), KC.glassWarm)
    add('stone', new THREE.TorusGeometry(door.w / 2 + 0.12, 0.14, 4, 10, Math.PI), f(door.x, door.h + 0.02, d / 2 + 0.16), KC.stone)
    add('stone', box(door.w + 1.2, 0.18, 0.9), f(door.x, 0.09, d / 2 + 0.5), KC.stoneDark)
    add('brass', box(0.08, 0.08, 0.08), f(door.x + door.w * 0.3, door.h * 0.48, d / 2 + 0.2), C.brass)
  }
  // roof
  const rh = o.rh ?? Math.min(w, d) * 0.32
  if (o.roof === 'x') {
    add('slate', roof(w + 0.2, rh, d, 0.16, 0.35), f(0, h, 0), o.roofTint ?? '#ffffff')
    add(wk, gable(0.3, rh, d), f(w / 2 - 0.15, h, 0), tint)
    add(wk, gable(0.3, rh, d), f(-w / 2 + 0.15, h, 0), tint)
  } else if (o.roof === 'z') {
    add('slate', roof(d + 0.2, rh, w, 0.16, 0.35), f(0, h, 0, Math.PI / 2), o.roofTint ?? '#ffffff')
    add(wk, gable(0.3, rh, w), f(0, h, d / 2 - 0.15, Math.PI / 2), tint)
    add(wk, gable(0.3, rh, w), f(0, h, -d / 2 + 0.15, Math.PI / 2), tint)
  } else if (o.roof === 'flat') {
    add('stone', box(w + 0.2, 0.9, d + 0.2), f(0, h + 0.3, 0), KC.stone)
  }
  return { rh }
}

// ---------------------------------------------------------------- iron-and-glass shed
// A train-shed roof over a district, ribs across z (from zN to zS), bays
// along x from x0 to x1. Spring heights yN / yS, crown control yC. Columns
// stand at both ends of every rib; the north `glaze` fraction is glazed.
export function shed(c, { x0, x1, zN, zS, y0, yN, yS, yC, bay = 8, glaze = [0.08, 0.92], pendants = true, skip = null }) {
  const curve = (x) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, yN, zN), new THREE.Vector3(x, yC, (zN + zS) / 2), new THREE.Vector3(x, yS, zS))
  const xs = []
  for (let x = x0; x <= x1 + 1e-6; x += bay) xs.push(x)
  const ribPts = (x, off) => {
    const cu = curve(x)
    const pts = []
    for (let i = 0; i <= 20; i++) {
      const p = cu.getPoint(i / 20)
      const tn = cu.getTangent(i / 20)
      const nrm = new THREE.Vector3(0, -tn.z, tn.y).normalize() // inward (down)
      pts.push(p.clone().addScaledVector(nrm, -off))
    }
    return pts
  }
  for (const x of xs) {
    column(c, x, y0, zN, yN - y0, 0.3)
    column(c, x, y0, zS, yS - y0, 0.3)
    const outer = ribPts(x, 0)
    const inner = ribPts(x, -0.9)
    c.add('iron', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outer), 28, 0.17, 5), null, C.ironGreen)
    c.add('iron', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inner), 28, 0.11, 5), null, C.ironGreen)
    for (let i = 1; i < 20; i++) {
      const a = outer[i]
      const b = inner[i + (i % 2 ? 1 : -1)]
      const len = a.distanceTo(b)
      const mid = a.clone().add(b).multiplyScalar(0.5)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
      c.add('iron', new THREE.CylinderGeometry(0.045, 0.045, len, 4), new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)), C.ironGreen)
    }
  }
  // eaves girders along both colonnades
  const L = x1 - x0
  for (const [z, y] of [[zN, yN], [zS, yS]]) {
    c.add('iron', box(L + 0.8, 0.3, 0.4), M((x0 + x1) / 2, y - 0.1, z), C.ironGreen)
    c.add('iron', box(L + 0.8, 0.3, 0.4), M((x0 + x1) / 2, y - 1.3, z), C.ironGreen)
    for (let x = x0; x < x1 - 0.1; x += 1.6) c.add('iron', new THREE.BoxGeometry(0.1, 1.4, 0.1), M(x + 0.8, y - 0.7, z, 0, 0, (Math.round((x - x0) / 1.6) % 2 ? 1 : -1) * 0.75), C.ironGreen)
  }
  // purlins and glazing
  const cu0 = curve(0)
  const N = 14
  for (let i = 1; i < N; i++) {
    const p = cu0.getPoint(i / N)
    c.add('iron', cyl(0.06, 0.06, L, 4), M((x0 + x1) / 2, p.y + 0.12, p.z, 0, 0, Math.PI / 2), C.ironGreen)
  }
  const [u0, u1] = glaze
  const NG = 10
  for (let i = 0; i < NG; i++) {
    const a = cu0.getPoint(u0 + ((u1 - u0) * i) / NG)
    const b = cu0.getPoint(u0 + ((u1 - u0) * (i + 1)) / NG)
    const len = Math.hypot(b.y - a.y, b.z - a.z)
    const ang = Math.atan2(b.y - a.y, -(b.z - a.z))
    c.add('glass', new THREE.PlaneGeometry(L, len), M((x0 + x1) / 2, (a.y + b.y) / 2 + 0.2, (a.z + b.z) / 2, 0, -Math.PI / 2 + ang), 0xffffff)
    for (let x = x0; x <= x1 + 1e-6; x += 2) c.add('iron', box(0.05, 0.07, len), M(x, (a.y + b.y) / 2 + 0.18, (a.z + b.z) / 2, 0, ang), C.ironGreen)
  }
  // pendant gas lamps in the bays
  if (pendants)
    for (let i = 0; i < xs.length - 1; i++) {
      const x = (xs[i] + xs[i + 1]) / 2
      for (const u of [0.3, 0.68]) {
        if (skip && skip(x, u)) continue
        const p = cu0.getPoint(u)
        const y = y0 + 8.2
        c.add('iron', cyl(0.03, 0.03, p.y - y, 4), M(x, (p.y + y) / 2, p.z), C.iron)
        c.add('brass', cyl(0.5, 0.12, 0.3, 10), M(x, y + 0.1, p.z), C.brass)
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + x
          c.globe(x + Math.cos(a) * 0.42, y - 0.2, p.z + Math.sin(a) * 0.42, 0.14)
        }
        c.pool.push([x, y0 + 0.02, p.z, 7, 0.5])
      }
    }
  return { curve, xs }
}

// an enamel plate laid out by the kit's enamel painter, kernel-lit
export function plaque(c, w, h, lines, opts, m, both = false) {
  return c.sign(w, h, lines, opts, m, both)
}
export { enamel, mats }
