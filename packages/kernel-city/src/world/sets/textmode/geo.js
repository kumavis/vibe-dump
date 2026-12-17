// Text Mode: a tiny merged-geometry builder. Every quad carries uv into a
// CellAtlas screen and a vertex shade (the light is baked as a per-face
// multiplier, so the palette stays flat and exact on lit faces).
import * as THREE from 'three'
import { glyph } from './cells.js'

const _v = new THREE.Vector3()
const _n = new THREE.Vector3()
const _a = new THREE.Vector3()
const _b = new THREE.Vector3()

export function shadeFor(n) {
  return Math.min(1, Math.max(0.38, 0.72 + 0.28 * n.y + 0.16 * n.z - 0.1 * n.x))
}

export class Geo {
  constructor() {
    this.p = []
    this.u = []
    this.c = []
    this.i = []
    this.m = new THREE.Matrix4()
    this.nm = new THREE.Matrix3()
  }
  at(x = 0, y = 0, z = 0, ry = 0) {
    this.m.makeRotationY(ry).setPosition(x, y, z)
    this.nm.getNormalMatrix(this.m)
    return this
  }
  reset() {
    return this.at()
  }
  // a, b, c, d: bottom-left, bottom-right, top-right, top-left as seen from the front
  quad(a, b, c, d, s, shade = null, uvr = null) {
    const base = this.p.length / 3
    const pts = [a, b, c, d].map((q) => _v.set(q[0], q[1], q[2]).applyMatrix4(this.m).toArray())
    for (const q of pts) this.p.push(q[0], q[1], q[2])
    if (s.solid) {
      const u = (s.u0 + s.u1) / 2
      const v = (s.v0 + s.v1) / 2
      this.u.push(u, v, u, v, u, v, u, v)
    } else {
      const r = uvr || [0, 0, 1, 1]
      const U = (f) => s.u0 + (s.u1 - s.u0) * f
      const V = (f) => s.v0 + (s.v1 - s.v0) * f
      this.u.push(U(r[0]), V(r[1]), U(r[2]), V(r[1]), U(r[2]), V(r[3]), U(r[0]), V(r[3]))
    }
    if (shade == null || typeof shade === 'number') {
      let k = shade
      if (k == null) {
        _a.fromArray(pts[1]).sub(_v.fromArray(pts[0]))
        _b.fromArray(pts[3]).sub(_v.fromArray(pts[0]))
        _n.crossVectors(_a, _b).normalize()
        k = shadeFor(_n)
      }
      for (let j = 0; j < 4; j++) this.c.push(k, k, k)
    } else for (let j = 0; j < 4; j++) this.c.push(shade[0], shade[1], shade[2])
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3)
    return this
  }
  // axis-aligned box in the current frame; f = { front, back, left, right, top, bottom, all } screens (null skips a face)
  box(x0, y0, z0, x1, y1, z1, f) {
    const g = (k) => (k in f ? f[k] : f.all)
    const sh = f.shade || {}
    if (g('front')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], g('front'), sh.front)
    if (g('back')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], g('back'), sh.back)
    if (g('right')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], g('right'), sh.right)
    if (g('left')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], g('left'), sh.left)
    if (g('top')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], g('top'), sh.top)
    if (g('bottom')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], g('bottom'), sh.bottom)
    return this
  }
  // centred-footprint box helper: x,z centre, y0 base
  cbox(x, y0, z, w, h, d, f) {
    return this.box(x - w / 2, y0, z - d / 2, x + w / 2, y0 + h, z + d / 2, f)
  }
  // a glyph extruded into voxels: (x, y) is the glyph's bottom-left, px the pixel size, depth along z
  voxText(str, x, y, z, px, depth, s, { py = px, back = true } = {}) {
    let cx = x
    for (const ch of str) {
      const m = glyph(ch)
      for (let j = 0; j < 16; j++) {
        let k = 0
        while (k < 8) {
          if (!m[j * 8 + k]) {
            k++
            continue
          }
          let e = k
          while (e < 8 && m[j * 8 + e]) e++
          const yy = y + (15 - j) * py
          this.box(cx + k * px, yy, z - depth, cx + e * px, yy + py, z, { all: s, back: back ? s : null })
          k = e
        }
      }
      cx += 8 * px
    }
    return this
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    g.setIndex(this.i)
    g.computeBoundingSphere()
    return g
  }
}
