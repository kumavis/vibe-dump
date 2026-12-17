// Woodblock Harbour: the cutting kit. A Builder that merges every static block
// into one mesh per material (plus its key-block hull), a text atlas, and the
// carved primitives: boxes, tiled roofs, lanterns, pines, posts and ropes.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { computeONorm, placed } from '../../city/kit.js'
import { INK, C } from './print.js'

export { placed }
const _c = new THREE.Color()

export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// ---------------------------------------------------------------- Builder
export class Builder {
  constructor() {
    this.buckets = new Map()
  }
  // geo: any BufferGeometry; tint: colour (or keep a 'tint' attr already on geo)
  add(bucket, geo, tint, { ol = true, glow = 0, sway = 0, phase = 0, pivotY = null } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'tint'].includes(k)) g.deleteAttribute(k)
    if (!g.attributes.normal) g.computeVertexNormals()
    const n = g.attributes.position.count
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2))
    if (!g.attributes.tint || tint != null) {
      _c.set(tint ?? '#ffffff')
      const a = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        a[i * 3] = _c.r
        a[i * 3 + 1] = _c.g
        a[i * 3 + 2] = _c.b
      }
      g.setAttribute('tint', new THREE.BufferAttribute(a, 3))
    }
    if (ol) {
      computeONorm(g)
    } else g.setAttribute('onorm', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    const sw = new Float32Array(n * 3)
    const p = g.attributes.position
    for (let i = 0; i < n; i++) {
      sw[i * 3] = sway ? sway * (pivotY == null ? 1 : Math.max(0, pivotY - p.getY(i))) : 0
      sw[i * 3 + 1] = phase
      sw[i * 3 + 2] = glow
    }
    g.setAttribute('sw', new THREE.BufferAttribute(sw, 3))
    g.morphAttributes = {}
    g.clearGroups()
    const key = `${bucket}|${ol ? 1 : 0}`
    if (!this.buckets.has(key)) this.buckets.set(key, [])
    this.buckets.get(key).push(g)
    return g
  }
  build(mats, name = 'blocks') {
    const out = new THREE.Group()
    out.name = name
    for (const [key, list] of this.buckets) {
      const [bucket, ol] = key.split('|')
      const merged = mergeGeometries(list, false)
      if (!merged) throw new Error(`woodblock: merge failed for ${key}`)
      merged.computeBoundingSphere()
      const m = new THREE.Mesh(merged, mats[bucket])
      m.name = `${name}:${bucket}`
      out.add(m)
      if (ol === '1') {
        const o = new THREE.Mesh(merged, mats.ink)
        o.name = `${name}:${bucket}:ink`
        out.add(o)
      }
    }
    this.buckets.clear()
    return out
  }
}

// ---------------------------------------------------------------- shapes
// box with bottom at y; faces may carry their own tints [px, nx, py, ny, pz, nz]
export function boxG(w, h, d, faces = null) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed()
  g.translate(0, h / 2, 0)
  if (faces) {
    const a = new Float32Array(36 * 3)
    for (let f = 0; f < 6; f++) {
      _c.set(faces[f])
      for (let v = 0; v < 6; v++) {
        const i = (f * 6 + v) * 3
        a[i] = _c.r
        a[i + 1] = _c.g
        a[i + 2] = _c.b
      }
    }
    g.setAttribute('tint', new THREE.BufferAttribute(a, 3))
  }
  return g
}
export function cylG(r0, r1, h, seg = 10, open = false) {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg, 1, open)
  g.translate(0, h / 2, 0)
  return g
}
// a segment (tube) between two points
export function rodG(a, b, r, seg = 6) {
  const A = new THREE.Vector3(...a)
  const B = new THREE.Vector3(...b)
  const L = A.distanceTo(B)
  const g = new THREE.CylinderGeometry(r, r, L, seg, 1, false)
  g.translate(0, L / 2, 0)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())
  g.applyQuaternion(q)
  g.translate(A.x, A.y, A.z)
  return g
}
// sagging rope through points (catmull-rom), as a tube
export function ropeG(pts, r = 0.05, seg = 64) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal')
  return new THREE.TubeGeometry(curve, seg, r, 6, false)
}
export function catenary(a, b, sag, n = 6) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t])
  }
  return out
}

// A gabled roof, ridge along x, over a w x d footprint, rise h, with eave
// overhang, upturned ends and tile ribs. Returns { slabs, ribs, ridge } geometries.
export function gableRoof(w, d, h, { over = 0.7, t = 0.22, rib = 0.42, lift = 0.25 } = {}) {
  const W = w + over * 2
  const half = d / 2 + over
  const run = Math.hypot(half, h)
  const ang = Math.atan2(h, half)
  const slabs = []
  const ribs = []
  for (const s of [1, -1]) {
    const g = new THREE.BoxGeometry(W, t, run, 6, 1, 1)
    // upturn the eave corners: lift vertices near x ends and the eave edge
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      const ex = Math.pow(Math.abs(x) / (W / 2), 3)
      const ez = (z / run + 0.5) // 0 ridge .. 1 eave
      p.setY(i, p.getY(i) + lift * ex * ez * 1.6 + lift * 0.4 * ez * ez)
    }
    g.computeVertexNormals()
    g.translate(0, t / 2, run / 2)
    g.rotateX(ang)
    if (s < 0) g.rotateY(Math.PI)
    g.translate(0, h, 0)
    slabs.push(g)
    // ribs: rounded tile rows down the slope
    const n = Math.floor(W / rib)
    for (let i = 0; i <= n; i++) {
      const x = -W / 2 + (i + 0.5) * (W / (n + 1))
      const ex = Math.pow(Math.abs(x) / (W / 2), 3)
      const r = new THREE.CylinderGeometry(0.085, 0.085, run, 4, 1, true)
      r.rotateX(Math.PI / 2)
      r.translate(x, t + 0.03, run / 2)
      // follow the upturn approximately at the eave
      const rp = r.attributes.position
      for (let k = 0; k < rp.count; k++) {
        const z = rp.getZ(k)
        const ez = z / run
        rp.setY(k, rp.getY(k) + lift * ex * ez * 1.6 + lift * 0.4 * ez * ez)
      }
      r.rotateX(ang)
      if (s < 0) r.rotateY(Math.PI)
      r.translate(0, h, 0)
      ribs.push(r)
    }
  }
  const ridge = new THREE.BoxGeometry(W + 0.2, 0.5, 0.55)
  ridge.translate(0, h + t + 0.18, 0)
  // ridge-end ornaments
  const ends = []
  for (const s of [1, -1]) {
    const e = new THREE.BoxGeometry(0.3, 0.5, 0.75)
    e.translate(s * (W / 2 + 0.05), h + t + 0.3, 0)
    ends.push(e)
  }
  return { slabs: mergeGeometries(slabs.map((g) => g.toNonIndexed())), ribs: mergeGeometries(ribs.map((g) => g.toNonIndexed())), ridge: mergeGeometries([ridge, ...ends].map((g) => g.toNonIndexed())) }
}

// A hip roof (four slopes) with upturned corners: eave rectangle w x d at y 0,
// ridge length w - d at height h. Returns one geometry.
export function hipRoof(w, d, h, { over = 1.0, lift = 0.6, t = 0.3 } = {}) {
  const W = w / 2 + over
  const D = d / 2 + over
  const R = Math.max(0.01, W - D)
  const corner = (sx, sz) => [sx * W, lift, sz * D]
  const mid = (sx, sz) => [sx * W * 0.5, lift * 0.12, sz * D]
  const midS = (sx, sz) => [sx * W, lift * 0.12, sz * D * 0.5]
  const r0 = [-R, h, 0]
  const r1 = [R, h, 0]
  const tris = []
  const T = (a, b, c) => tris.push(a, b, c)
  // front (z+): corner(-1,1) mid(-.5) mid(.5) corner(1,1) up to r0/r1
  for (const sz of [1, -1]) {
    const a = corner(-1, sz), b = mid(-1, sz), c = mid(1, sz), e = corner(1, sz)
    const flip = sz < 0
    const tri = (p, q, r) => (flip ? T(p, r, q) : T(p, q, r))
    tri(a, b, r0)
    tri(b, c, r0)
    tri(c, r1, r0)
    tri(c, e, r1)
  }
  for (const sx of [1, -1]) {
    const a = corner(sx, 1), b = midS(sx, 1), c = midS(sx, -1), e = corner(sx, -1)
    const r = sx > 0 ? r1 : r0
    const flip = sx > 0
    const tri = (p, q, s) => (flip ? T(p, s, q) : T(p, q, s))
    tri(a, r, b)
    tri(b, r, c)
    tri(c, r, e)
  }
  const pos = new Float32Array(tris.length * 3)
  tris.forEach((p, i) => pos.set(p, i * 3))
  const top = new THREE.BufferGeometry()
  top.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  top.computeVertexNormals()
  // underside: thickness, the same shell dropped by t and flipped
  const under = top.clone()
  under.translate(0, -t, 0)
  const up = under.attributes.position
  for (let i = 0; i < up.count; i += 3) {
    const x = up.getX(i + 1), y = up.getY(i + 1), z = up.getZ(i + 1)
    up.setXYZ(i + 1, up.getX(i + 2), up.getY(i + 2), up.getZ(i + 2))
    up.setXYZ(i + 2, x, y, z)
  }
  under.computeVertexNormals()
  return mergeGeometries([top, under])
}

// paper lantern: a lathe body (uv u around, v up) and dark caps
export function lanternG(r, h, seg = 14) {
  const pts = []
  const n = 10
  for (let i = 0; i <= n; i++) {
    const v = i / n
    const y = v * h
    const rr = r * (0.62 + 0.38 * Math.sin(Math.PI * v))
    pts.push(new THREE.Vector2(rr, y))
  }
  const body = new THREE.LatheGeometry(pts, seg)
  // lathe u starts at +z? rotate so the seam faces -x (u 0.25 faces the viewer at +z after rotation)
  const cap = (y) => {
    const c = new THREE.CylinderGeometry(r * 0.66, r * 0.66, h * 0.09, seg)
    c.translate(0, y, 0)
    return c
  }
  return { body, caps: mergeGeometries([cap(0), cap(h)].map((g) => g.toNonIndexed())) }
}

// map a geometry's uv (0..1) into an atlas rect [u0, v0, du, dv]
export function toRect(geo, rect) {
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, rect[0] + uv.getX(i) * rect[2], rect[1] + uv.getY(i) * rect[3])
  return geo
}
// a flat sign quad facing +z, centred, uv into rect
export function quadG(w, h, rect) {
  const g = new THREE.PlaneGeometry(w, h)
  if (rect) toRect(g, rect)
  return g
}

// a stylised pine: trunk with a lean and flat cloud pads of needles
export function pineParts(seed, s = 1) {
  const trunk = []
  const pads = []
  const lean = (hash(seed) - 0.5) * 0.5
  const H = (6 + hash(seed + 1) * 4) * s
  const segs = 4
  let x = 0, z = 0
  for (let i = 0; i < segs; i++) {
    const y0 = (i / segs) * H, y1 = ((i + 1) / segs) * H
    const nx = x + lean * (H / segs) * (0.6 + hash(seed + i) * 0.8)
    const nz = z + (hash(seed + i * 3) - 0.5) * 0.6 * s
    trunk.push(rodG([x, y0, z], [nx, y1, nz], (0.34 - i * 0.06) * s, 6))
    x = nx
    z = nz
  }
  const np = 4 + Math.floor(hash(seed + 7) * 3)
  for (let i = 0; i < np; i++) {
    const a = hash(seed + i * 11) * Math.PI * 2
    const yy = H * (0.45 + 0.55 * (i / (np - 1)))
    const rr = (2.6 - i * 0.3) * s * (0.8 + hash(seed + i * 5) * 0.4)
    const px = x * (yy / H) + Math.cos(a) * rr * 0.55
    const pz = z * (yy / H) + Math.sin(a) * rr * 0.4
    const p = new THREE.SphereGeometry(1, 10, 5)
    p.scale(rr, 0.55 * s, rr * 0.75)
    p.translate(px, yy, pz)
    pads.push(p)
    if (i > 0) trunk.push(rodG([x * (yy / H), yy - 0.8 * s, z * (yy / H)], [px, yy, pz], 0.1 * s, 4))
  }
  return { trunk: mergeGeometries(trunk.map((g) => g.toNonIndexed())), pads: mergeGeometries(pads.map((g) => g.toNonIndexed())) }
}

// ---------------------------------------------------------------- text atlas
export const FONTS = {
  serif: 'Palatino, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif',
  mono: '"Courier New", Courier, "Nimbus Mono L", monospace',
  sans: '"Gill Sans", "Avenir Next", "Helvetica Neue", Arial, sans-serif',
}
export class Atlas {
  constructor(w = 2048, h = 2048) {
    this.W = w
    this.H = h
    this.canvas = document.createElement('canvas')
    this.canvas.width = w
    this.canvas.height = h
    this.g = this.canvas.getContext('2d')
    this.g.fillStyle = '#ffffff'
    this.g.fillRect(0, 0, w, h)
    this.shelves = []
    this.tex = new THREE.CanvasTexture(this.canvas)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 8
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    const pad = 6
    let sh = null
    for (const s of this.shelves) if (s.h >= h && s.h <= h * 2 + 8 && s.x + w + pad <= this.W) {
      sh = s
      break
    }
    if (!sh) {
      const top0 = this.shelves.reduce((m, s) => Math.max(m, s.y + s.h + pad), 0)
      if (top0 + h > this.H) sh = this.shelves.find((s) => s.h >= h && s.x + w + pad <= this.W) || null
    }
    if (!sh) {
      const top = this.shelves.reduce((m, s) => Math.max(m, s.y + s.h + pad), 0)
      if (top + h > this.H) throw new Error(`woodblock atlas full (${top}+${h}) ` + this.shelves.map((s) => `${s.h}:${s.x}`).join(" "))
      sh = { y: top, h, x: 0 }
      this.shelves.push(sh)
    }
    const r = { x: sh.x, y: sh.y, w, h }
    sh.x += w + pad
    // inset half a texel against bleeding
    r.uv = [(r.x + 1) / this.W, 1 - (r.y + h - 1) / this.H, (w - 2) / this.W, (h - 2) / this.H]
    return r
  }
  draw(w, h, fn) {
    const r = this.alloc(w, h)
    const g = this.g
    g.save()
    g.translate(r.x, r.y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    fn(g, w, h)
    g.restore()
    return r.uv
  }
}

// fit text into width
export function fit(g, text, x, y, maxW, size, font, weight = 700) {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > maxW && s > 6) {
    s -= 1
    g.font = `${weight} ${s}px ${font}`
  }
  g.fillText(text, x, y)
  return s
}
// a carved signboard: wood ground, inked border, lines of text
export function board(g, w, h, lines, { bg = INK.woodPale, fg = INK.key, border = INK.key, font = FONTS.serif, sizes = null, weight = 700, grain = true, frame = true } = {}) {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  if (grain) {
    g.globalAlpha = 0.13
    g.strokeStyle = fg
    for (let i = 0; i < 18; i++) {
      const y = (i + 0.5) * (h / 18) + Math.sin(i * 7.3) * 3
      g.lineWidth = 1 + (i % 3)
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += w / 12) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 2.5)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  if (frame) {
    g.strokeStyle = border
    g.lineWidth = Math.max(4, Math.min(w, h) * 0.05)
    const i = g.lineWidth * 0.9
    g.strokeRect(i, i, w - 2 * i, h - 2 * i)
  }
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const n = lines.length
  for (let i = 0; i < n; i++) {
    const s = sizes ? sizes[i] : (h / (n + 0.4)) * 0.74
    const y = h * ((i + 0.7) / (n + 0.4))
    fit(g, lines[i], w / 2, y, w * 0.84, s, font, weight)
  }
}
