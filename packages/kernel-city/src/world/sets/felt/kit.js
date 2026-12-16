// Felt & Thread kit: static geometry is merged per material ("bins", vertex
// coloured), every stitch is one instance of a rice-grain mesh, and a few felt
// shapes (stuffed boxes with blanket-stitched edges, gable roofs, windows,
// buttons, pompoms, pins) are built from those.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const _font = new FontLoader().parse(fontJson)

// matrix: translate, rotate (Y then X then Z), scale
export function M(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'))
  return m.compose(V(x, y, z), q, V(sx, sy, sz))
}

// box-projected UVs in world metres (felt fibre density stays constant)
function worldUV(g, s) {
  const p = g.attributes.position
  const n = p.count
  const uv = new Float32Array(n * 2)
  const a = V()
  const b = V()
  const c = V()
  const nn = V()
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i)
    b.fromBufferAttribute(p, i + 1)
    c.fromBufferAttribute(p, i + 2)
    nn.subVectors(c, b).cross(V().subVectors(a, b))
    const ax = Math.abs(nn.x)
    const ay = Math.abs(nn.y)
    const az = Math.abs(nn.z)
    for (let k = 0; k < 3; k++) {
      const v = [a, b, c][k]
      let u0, v0
      if (ax >= ay && ax >= az) (u0 = v.z), (v0 = v.y)
      else if (ay >= az) (u0 = v.x), (v0 = v.z)
      else (u0 = v.x), (v0 = v.y)
      uv[(i + k) * 2] = u0 * s
      uv[(i + k) * 2 + 1] = v0 * s
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

export class Bins {
  constructor() {
    this.bins = new Map()
  }
  // geo is consumed (cloned); color may exceed 1 for glow bins
  add(name, geo, { color = '#ffffff', m = null, uv = 0.45, keepUV = false, k = 1 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    if (m) g.applyMatrix4(m)
    for (const key of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(key)) g.deleteAttribute(key)
    if (!g.attributes.normal) g.computeVertexNormals()
    if (!keepUV || !g.attributes.uv) worldUV(g, uv)
    const col = color instanceof THREE.Color ? color : new THREE.Color(color)
    const n = g.attributes.position.count
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      arr[i * 3] = col.r * k
      arr[i * 3 + 1] = col.g * k
      arr[i * 3 + 2] = col.b * k
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    g.morphAttributes = {}
    if (!this.bins.has(name)) this.bins.set(name, [])
    this.bins.get(name).push(g)
    return g
  }
  build(mats, root, { shadows = {} } = {}) {
    const out = {}
    for (const [name, list] of this.bins) {
      const geo = mergeGeometries(list, false)
      for (const g of list) g.dispose()
      const mesh = new THREE.Mesh(geo, mats[name])
      const s = shadows[name] || { cast: true, receive: true }
      mesh.castShadow = s.cast
      mesh.receiveShadow = s.receive
      mesh.name = name
      root.add(mesh)
      out[name] = mesh
    }
    return out
  }
}

// ------------------------------------------------------------ stitches (instanced rice grains)
export class Stitches {
  constructor() {
    this.list = []
  }
  // one stitch from a to b lying on a surface with normal n
  seg(a, b, n, color, r = 0.035) {
    this.list.push({ a: a.clone(), b: b.clone(), n: n.clone(), c: color, r })
  }
  running(a, b, n, color, { dash = 0.34, gap = 0.2, r = 0.035, lift = 0.02 } = {}) {
    const d = V().subVectors(b, a)
    const L = d.length()
    d.normalize()
    const off = n.clone().multiplyScalar(lift)
    const step = dash + gap
    const cnt = Math.max(1, Math.floor((L + gap) / step))
    const start = (L - (cnt * step - gap)) / 2
    for (let i = 0; i < cnt; i++) {
      const s0 = start + i * step
      this.seg(a.clone().addScaledVector(d, s0).add(off), a.clone().addScaledVector(d, s0 + dash).add(off), n, color, r)
    }
  }
  // along a polyline
  runPath(pts, n, color, opt) {
    for (let i = 0; i < pts.length - 1; i++) this.running(pts[i], pts[i + 1], typeof n === 'function' ? n(i) : n, color, opt)
  }
  // blanket stitch along edge a→b; inward points into the face; n out of the face
  blanket(a, b, n, inward, color, { step = 0.36, depth = 0.3, r = 0.036, lift = 0.025 } = {}) {
    const d = V().subVectors(b, a)
    const L = d.length()
    d.normalize()
    const cnt = Math.max(1, Math.round(L / step))
    const off = n.clone().multiplyScalar(lift)
    let prev = null
    for (let i = 0; i <= cnt; i++) {
      const p = a.clone().addScaledVector(d, (i / cnt) * L).add(off)
      if (i > 0 && i < cnt) this.seg(p, p.clone().addScaledVector(inward, depth), n, color, r)
      if (prev) this.seg(prev, p, n, color, r)
      prev = p
    }
  }
  x(c, u, v, n, size, color, r = 0.04) {
    const h = size / 2
    const a = c.clone().addScaledVector(u, -h).addScaledVector(v, -h)
    const b = c.clone().addScaledVector(u, h).addScaledVector(v, h)
    const e = c.clone().addScaledVector(u, -h).addScaledVector(v, h)
    const f = c.clone().addScaledVector(u, h).addScaledVector(v, -h)
    this.seg(a, b, n, color, r)
    this.seg(e, f, n, color, r)
  }
  build(mat) {
    const geo = new THREE.SphereGeometry(0.5, 5, 3)
    const mesh = new THREE.InstancedMesh(geo, mat, this.list.length)
    const m = new THREE.Matrix4()
    const z = V()
    const y = V()
    const x = V()
    const col = new THREE.Color()
    const cache = new Map()
    this.list.forEach((s, i) => {
      z.subVectors(s.b, s.a)
      const L = z.length() + s.r * 1.2
      z.normalize()
      y.copy(s.n).addScaledVector(z, -s.n.dot(z))
      if (y.lengthSq() < 1e-6) y.set(0, 1, 0)
      y.normalize()
      x.crossVectors(y, z)
      m.makeBasis(x.multiplyScalar(s.r * 2), y.multiplyScalar(s.r * 1.25), z.multiplyScalar(L))
      m.setPosition((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2, (s.a.z + s.b.z) / 2)
      mesh.setMatrixAt(i, m)
      let c = cache.get(s.c)
      if (!c) cache.set(s.c, (c = new THREE.Color(s.c)))
      mesh.setColorAt(i, c)
    })
    mesh.castShadow = false
    mesh.receiveShadow = true
    return mesh
  }
}

// ------------------------------------------------------------ face frames
// a frame on a planar face: origin o (bottom centre on the surface), right r, up u, normal n
export function frame(o, r, u, n) {
  return {
    o, r, u, n,
    p(x, y, off = 0) {
      return o.clone().addScaledVector(r, x).addScaledVector(u, y).addScaledVector(n, off)
    },
    m(x, y, off = 0) {
      const p = this.p(x, y, off)
      return new THREE.Matrix4().makeBasis(r, u, n).setPosition(p)
    },
  }
}

const SIDES = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  east: [1, 0, 0],
  west: [-1, 0, 0],
}
// stuffed felt box (w along x, d along z before ry) with blanket-stitched vertical and top edges
export function feltBox(B, S, { x, y, z, w, h, d, ry = 0, color, thread = '#F4ECDA', r = 0.2, stitch = true, step = 0.38, bin = 'felt', top = true }) {
  B.add(bin, new RoundedBoxGeometry(w, h, d, 2, r), { color, m: M(x, y + h / 2, z, ry) })
  const rot = new THREE.Matrix4().makeRotationY(ry)
  const c = V(x, y, z)
  const faces = {}
  for (const [side, nn] of Object.entries(SIDES)) {
    const n = V(...nn).applyMatrix4(rot)
    const half = side === 'front' || side === 'back' ? d / 2 : w / 2
    const fw = side === 'front' || side === 'back' ? w : d
    const rr = V(0, 1, 0).cross(n) // right when facing the face
    const F = frame(c.clone().addScaledVector(n, half), rr, V(0, 1, 0), n)
    F.w = fw
    F.h = h
    faces[side] = F
    if (!stitch) continue
    const ins = r * 0.55
    const hw = fw / 2 - ins
    const L = F.p(-hw, ins * 0.6, 0.0)
    const R = F.p(hw, ins * 0.6, 0.0)
    const LT = F.p(-hw, h - ins, 0.0)
    const RT = F.p(hw, h - ins, 0.0)
    S.blanket(L, LT, n, rr, thread, { step })
    S.blanket(R, RT, n, rr.clone().negate(), thread, { step })
    if (top) S.blanket(LT, RT, n, V(0, -1, 0), thread, { step })
  }
  return faces
}

// gable roof over a box; ridge along the box's local x unless ridgeZ
export function gableRoof(B, S, { x, y, z, w, d, ry = 0, pitch = 2.4, over = 0.5, color, wall, thread = '#F4ECDA', ridgeZ = false }) {
  const span = ridgeZ ? w : d
  const len = ridgeZ ? d : w
  const half = span / 2 + over
  const slope = Math.hypot(half, pitch)
  const ang = Math.atan2(pitch, half)
  const t = 0.34
  const base = M(x, y, z, ry + (ridgeZ ? Math.PI / 2 : 0))
  for (const s of [-1, 1]) {
    const g = new RoundedBoxGeometry(len + over * 2, t, slope, 2, 0.12)
    const m = base.clone().multiply(M(0, pitch / 2 + t * 0.2, (s * half) / 2, 0, s * ang))
    B.add('felt', g, { color, m })
    // stitch along eave
    const e0 = V(-(len / 2 + over) + 0.2, t / 2 + 0.01, s * (slope / 2 - 0.18)).applyMatrix4(m)
    const e1 = V(len / 2 + over - 0.2, t / 2 + 0.01, s * (slope / 2 - 0.18)).applyMatrix4(m)
    const nrm = V(0, 1, 0).transformDirection(m)
    S.running(e0, e1, nrm, thread, { dash: 0.3, gap: 0.16 })
  }
  // gable infill
  const sh = new THREE.Shape()
  sh.moveTo(-span / 2, 0)
  sh.lineTo(span / 2, 0)
  sh.lineTo(0, pitch)
  sh.closePath()
  const gg = new THREE.ExtrudeGeometry(sh, { depth: len - 0.3, bevelEnabled: false })
  gg.translate(0, 0, -(len - 0.3) / 2)
  B.add('felt', gg, { color: wall, m: base.clone().multiply(M(0, 0, 0, Math.PI / 2)) })
}

// embroidered window: frame patch, glass patch, running-stitch mullions
export function windowOn(B, S, F, x, y, w, h, { frame: fc = '#F3E9D2', glass = '#8DB6CF', thread = '#5A4636', mull = true, blinds = false, k = 1 } = {}) {
  B.add('felt', new RoundedBoxGeometry(w + 0.32, h + 0.32, 0.12, 1, 0.05), { color: fc, m: F.m(x, y + h / 2, 0.03) })
  B.add(k > 1 ? 'glow' : 'felt', new RoundedBoxGeometry(w, h, 0.14, 1, 0.05), { color: glass, m: F.m(x, y + h / 2, 0.06), k })
  const off = 0.14
  if (mull) {
    S.running(F.p(x, y + 0.08, off), F.p(x, y + h - 0.08, off), F.n, thread, { dash: 0.16, gap: 0.08, r: 0.028 })
    S.running(F.p(x - w / 2 + 0.08, y + h / 2, off), F.p(x + w / 2 - 0.08, y + h / 2, off), F.n, thread, { dash: 0.16, gap: 0.08, r: 0.028 })
  }
  if (blinds) for (let yy = y + 0.16; yy < y + h - 0.05; yy += 0.18) S.seg(F.p(x - w / 2 + 0.06, yy, off), F.p(x + w / 2 - 0.06, yy, off), F.n, thread, 0.03)
}

// a four-hole button (flat disk, raised rim, holes, thread cross); axis = local z
export function button(B, S, m, { r = 0.5, t = 0.14, color = '#E8DCC0', thread = '#4A3A2E', bin = 'button', k = 1, holes = true } = {}) {
  const prof = [
    [0, -t / 2], [r * 0.98, -t / 2], [r, -t * 0.2], [r, t * 0.3], [r * 0.92, t / 2], [r * 0.8, t * 0.42], [r * 0.7, t * 0.12], [0, t * 0.1],
  ].map(([a, b]) => new THREE.Vector2(a, b))
  const g = new THREE.LatheGeometry(prof, 24)
  g.rotateX(Math.PI / 2)
  B.add(bin, g, { color, m, k })
  if (!holes) return
  const hr = r * 0.11
  const ho = r * 0.24
  const pts = [[-ho, -ho], [ho, ho], [ho, -ho], [-ho, ho]].map(([a, b]) => V(a, b, t * 0.12))
  for (const p of pts) {
    const hg = new THREE.CylinderGeometry(hr, hr, 0.02, 8)
    hg.rotateX(Math.PI / 2)
    B.add('felt', hg, { color: '#2A2420', m: m.clone().multiply(M(p.x, p.y, p.z + 0.005)) })
  }
  const n = V(0, 0, 1).transformDirection(m)
  const w = (p) => p.clone().applyMatrix4(m).addScaledVector(n, 0.02)
  S.seg(w(pts[0]), w(pts[1]), n, thread, r * 0.07)
  S.seg(w(pts[2]), w(pts[3]), n, thread, r * 0.07)
}

// pompom: a lumpy, fluffy sphere with smooth normals (welded before displacing)
export function pompom(B, m, r, color, seed = 1) {
  let g = new THREE.IcosahedronGeometry(r, 4)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  g = mergeVertices(g)
  const p = g.attributes.position
  const v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const q = v.clone().multiplyScalar(1 / r)
    const n = Math.sin(q.x * 6.1 + seed) * Math.sin(q.y * 5.3 + seed * 2) * Math.sin(q.z * 4.7 + seed * 3)
    const h = Math.sin(q.x * 13 + q.y * 11 + q.z * 9 + seed) * 0.5
    const f = Math.sin(q.x * 21 + seed * 5) * Math.sin(q.y * 23 + 1.3) * Math.sin(q.z * 22 + seed)
    v.multiplyScalar(1 + n * 0.08 + h * 0.035 + f * 0.03)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  B.add('felt', g, { color, m, uv: 0.9 })
}

// a proxy Bins/Stitches pair that applies matrix L to everything added (to lean a whole building)
export function leaned(B, S, L) {
  const LB = Object.create(B)
  LB.add = (name, geo, opts = {}) => B.add(name, geo, { ...opts, m: opts.m ? L.clone().multiply(opts.m) : L.clone() })
  const LS = Object.create(S)
  LS.seg = (a, b, n, c, r) => S.seg(a.clone().applyMatrix4(L), b.clone().applyMatrix4(L), n.clone().transformDirection(L), c, r)
  return { LB, LS }
}

// dressmaker's pin: steel shaft, pearl head; m places its tip at the origin pointing -y
export function pin(B, m, { len = 3, head = 0.28, headColor = '#F3EEE6', headBin = 'button' } = {}) {
  const sh = new THREE.CylinderGeometry(len * 0.012, len * 0.004, len, 8)
  sh.translate(0, len / 2, 0)
  B.add('metal', sh, { color: '#C9CDD2', m })
  const hd = new THREE.SphereGeometry(head, 16, 12)
  hd.translate(0, len + head * 0.8, 0)
  B.add(headBin, hd, { color: headColor, m })
}

// felt letters (helvetiker, softly bevelled), centred on x, baseline at y=0, facing +z
export function feltText(text, size, depth = 0.25, bevel = true) {
  const g = new TextGeometry(text, { font: _font, size, height: depth, curveSegments: 4, bevelEnabled: bevel, bevelThickness: depth * 0.35, bevelSize: size * 0.045, bevelSegments: 2 })
  g.computeBoundingBox()
  const bb = g.boundingBox
  g.translate(-(bb.min.x + bb.max.x) / 2, 0, 0)
  return g
}

// a label plane from an atlas region, width w (height from aspect), facing frame normal
export function labelPlane(B, reg, m, w, { bin = 'labels' } = {}) {
  const h = w / reg.aspect
  const g = new THREE.PlaneGeometry(w, h)
  const uv = g.attributes.uv
  const [u0, v0, u1, v1] = reg.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0))
  B.add(bin, g, { m, keepUV: true })
  return h
}

// a pillowy quilt patch (s × s, puff high), uv mapped to an atlas tile
export function patchGeo(sx, sz, puff, uvr, seg = 6) {
  const g = new THREE.PlaneGeometry(sx, sz, seg, seg)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  const uv = g.attributes.uv
  const [u0, v0, u1, v1] = uvr
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i)
    const v = uv.getY(i)
    p.setY(i, puff * Math.pow(Math.sin(Math.PI * u) * Math.sin(Math.PI * v), 0.6))
    uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0))
  }
  g.computeVertexNormals()
  return g
}
