// 3D ASCII kit: geometry. Cards (one glyph quad each) laid out like a page
// wrapped round surfaces of revolution, the navy cores under them, and the
// panel rules that dress a shell (belt, buttons, lapels, seams, pockets,
// stripes, a printed text band).
//
//   new Batch(n, mat, name)       an instanced card batch; put(i, card), hide(i), dirty()
//   revolve(profile, { az, ex, lift, dx, dy, s0 })
//       cards over a profile [[r, y], ...] (top to bottom) swept round +Y, each
//       cross-section the superellipse |x/r|^ex + |z/(r az)|^ex = 1. Rows dy
//       apart down the profile, columns dx apart round it, column 0 in front,
//       counting to the figure's left (+X). -> [{ p, n, row, col }]
//   coreGeo(profile, { az, ex, inset, seg })    the matching solid, inset
//   surfaceOf(profile, { az, ex }) -> (x, y) => { z, n }   the front surface
//   ring, arcPts, rAt, spow                     shape helpers
//   rules: decorate(points, [rule...]) -> Map(point -> card overrides), first
//   rule that answers wins:
//     belt(y, { col, buckle, glyph })      a row of '=' with a [|] buckle in front
//     buttons(spots, { glyph, col })       the nearest front card to each spot
//     lapels({ y0, y1, x0, x1, col })      '/ \' lines opening up to the collar
//     seam({ x, below, back, glyph, col }) a vertical seam ('|') below a height
//     pocket({ y, x, w, glyph, col })      flaps either side
//     stripe({ y, glyph, col })            any row: a ring of one glyph
//     printBand(text, { y, back, col })    text across the back (or front)
import * as THREE from 'three'
import { FAM } from './shader.js'

export const DX = 0.045
export const DY = 0.0675
export const spow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p)
const _c = new THREE.Color()

const QUAD = new THREE.PlaneGeometry(1, 1)
const setV = (a, i, v, x, y, z) => (v == null ? a.setXYZ(i, x, y, z) : v.isVector3 ? a.setXYZ(i, v.x, v.y, v.z) : a.setXYZ(i, v[0], v[1], v[2]))

export class Batch {
  constructor(n, mat, name = 'glyphs') {
    this.n = n
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = QUAD.index
    geo.setAttribute('position', QUAD.getAttribute('position'))
    geo.setAttribute('uv', QUAD.getAttribute('uv'))
    const A = (nm, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * size), size)
      a.setUsage(THREE.DynamicDrawUsage)
      geo.setAttribute(nm, a)
      return a
    }
    this.pos = A('aPos', 3)
    this.nrm = A('aNrm', 3)
    this.up = A('aUp', 3)
    this.col = A('aCol', 4)
    this.g = A('aG', 4)
    this.mode = A('aMode', 1)
    this.bone = A('aBone', 3)
    geo.instanceCount = n
    this.geo = geo
    const m = new THREE.Mesh(geo, mat)
    m.frustumCulled = false
    m.castShadow = false
    Object.defineProperty(m, 'castShadow', { get: () => false, set: () => {} })
    Object.assign(m.userData, { ascii: true, ascii3d: true, noMeasure: true, dynamic: true, noBake: true })
    m.name = name
    m.userData.batch = this
    this.mesh = m
  }
  // card: { p, n, up, col, fam, g, w, h, roll, mode, slot, bone, bone2, w2 }
  put(i, { p, n, up, col = '#fff1d2', fam = FAM.SHELL, g = -1, w = 0.05, h = 0.075, roll = 0, mode = 0, slot = 0, bone = 0, bone2 = 0, w2 = 0 }) {
    setV(this.pos, i, p, 0, 0, 0)
    setV(this.nrm, i, n, 0, 0, 1)
    setV(this.up, i, up, 0, 1, 0)
    const c = col.isColor ? col : _c.set(col)
    this.col.setXYZW(i, c.r, c.g, c.b, fam)
    this.g.setXYZW(i, g, w, h, roll)
    this.mode.setX(i, mode + 4 * slot)
    this.bone.setXYZ(i, bone, bone2, w2)
  }
  hide(i) {
    this.g.setXYZW(i, 0, 0, 0, 0)
  }
  dirty() {
    for (const a of [this.pos, this.nrm, this.up, this.col, this.g, this.mode, this.bone]) a.needsUpdate = true
  }
  // the number of cards that are drawn (width > 0)
  live() {
    let k = 0
    for (let i = 0; i < this.n; i++) if (this.g.getY(i) > 0) k++
    return k
  }
}

export function ring(r, rz, ex, M = 160) {
  const P = []
  let L = 0
  for (let i = 0; i <= M; i++) {
    const f = (i / M) * Math.PI * 2
    const x = r * spow(Math.sin(f), 2 / ex)
    const z = rz * spow(Math.cos(f), 2 / ex)
    if (i) L += Math.hypot(x - P[i - 1].x, z - P[i - 1].z)
    P.push({ x, z, s: L })
  }
  return { P, L }
}

export function revolve(profile, { az = 1, ex = 2, lift = 0.012, dx = DX, dy = DY, s0 = dy / 2 } = {}) {
  const P = profile.map(([r, y]) => new THREE.Vector2(r, y))
  const cum = [0]
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]))
  const L = cum[cum.length - 1]
  const out = []
  let row = 0
  for (let s = s0; s < L; s += dy, row++) {
    let i = 1
    while (i < P.length - 1 && cum[i] < s) i++
    const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])
    const r = P[i - 1].x + (P[i].x - P[i - 1].x) * u
    const y = P[i - 1].y + (P[i].y - P[i - 1].y) * u
    const tl = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) || 1
    const nr = -(P[i].y - P[i - 1].y) / tl
    const ny = (P[i].x - P[i - 1].x) / tl
    if (r < dx * 0.4) {
      out.push({ p: new THREE.Vector3(0, y + Math.sign(ny) * lift, 0), n: new THREE.Vector3(0, Math.sign(ny) || 1, 0), row, col: 0 })
      continue
    }
    const rz = r * az
    const R = ring(r, rz, ex)
    const n = Math.max(1, Math.round(R.L / dx))
    let k = 1
    for (let j = 0; j < n; j++) {
      const sj = (j / n) * R.L
      while (k < R.P.length - 1 && R.P[k].s < sj) k++
      const a = R.P[k - 1]
      const b = R.P[k]
      const v = (sj - a.s) / Math.max(1e-9, b.s - a.s)
      const x = a.x + (b.x - a.x) * v
      const z = a.z + (b.z - a.z) * v
      let gx = (spow(x / r, ex - 1) / r) * ex
      let gz = (spow(z / rz, ex - 1) / rz) * ex
      const gl = Math.hypot(gx, gz) || 1
      gx /= gl
      gz /= gl
      const nn = new THREE.Vector3(nr * gx, ny, nr * gz).normalize()
      const p = new THREE.Vector3(x, y, z).addScaledVector(nn, lift)
      const col = j <= n / 2 ? j : j - n
      out.push({ p, n: nn, row, col })
    }
  }
  return out
}

export function coreGeo(profile, { az = 1, ex = 2, inset = 0.03, seg = 24 } = {}) {
  const ys = profile.map(([, y]) => y)
  const top = Math.max(...ys) - inset
  const bot = Math.min(...ys) + inset
  const pts = [new THREE.Vector2(0, bot)]
  for (let i = profile.length - 1; i >= 0; i--) {
    const [r, y] = profile[i]
    pts.push(new THREE.Vector2(Math.max(0.001, r - inset), Math.min(top, Math.max(bot, y))))
  }
  pts.push(new THREE.Vector2(0, top))
  const g = new THREE.LatheGeometry(pts, seg)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const r = Math.hypot(x, z)
    const f = Math.atan2(x, z)
    p.setXYZ(i, r * spow(Math.sin(f), 2 / ex), p.getY(i), r * az * spow(Math.cos(f), 2 / ex))
  }
  return g
}

export const arcPts = (cx, cy, rx, ry, a0, a1, k) => {
  const out = []
  for (let i = 0; i <= k; i++) {
    const a = a0 + ((a1 - a0) * i) / k
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}

// radius of a profile at height y (first crossing from the top)
export function rAt(profile, y) {
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1]
    const [r1, y1] = profile[i]
    if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1)
  }
  return 0
}

// the front surface of a revolved superellipse: z and normal at (x, y)
export function surfaceOf(profile, { az = 1, ex = 2 } = {}) {
  return (x, y) => {
    const r = rAt(profile, y) || 0.01
    const z = r * az * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / r), ex)), 1 / ex)
    const nx = (ex * spow(x / r, ex - 1)) / r
    const nz = (ex * Math.pow(Math.max(1e-4, z / (r * az)), ex - 1)) / (r * az)
    const nl = Math.hypot(nx, nz)
    return { z, n: [nx / nl, 0, nz / nl] }
  }
}

// ---------------------------------------------------------------- panel rules
const rowsOf = (pts) => {
  const rowY = {}
  for (const q of pts) if (!(q.row in rowY)) rowY[q.row] = q.p.y
  return rowY
}
export const nearRow = (pts, y) => {
  const rowY = rowsOf(pts)
  return +Object.keys(rowY).reduce((a, k) => (Math.abs(rowY[k] - y) < Math.abs(rowY[a] - y) ? k : a))
}
export function decorate(pts, rules) {
  const out = new Map()
  const ctx = { pts, rowY: rowsOf(pts) }
  for (const r of rules) r.prep?.(ctx)
  for (const q of pts) {
    for (const r of rules) {
      const o = r(q, ctx)
      if (o) {
        out.set(q, o)
        break
      }
    }
  }
  return out
}
const fixed = (ch, col, fam = FAM.PRINT) => ({ g: ch.charCodeAt(0) - 32, col, fam })

export function belt(y, { col = '#8a5a26', buckle = '#fff1d2', glyph = '=' } = {}) {
  let row = 0
  const r = (q) => q.row === row && (q.n.z > 0.85 && Math.abs(q.col) <= 1 && buckle ? fixed(q.col === 0 ? '|' : q.col > 0 ? ']' : '[', buckle) : fixed(glyph, col))
  r.prep = ({ pts }) => (row = nearRow(pts, y))
  return r
}
export function buttons(spots, { glyph = 'o', col = '#fff1d2', maxD = 0.05 } = {}) {
  const set = new Set()
  const r = (q) => set.has(q) && fixed(glyph, col)
  r.prep = ({ pts }) => {
    for (const [bx, by] of spots) {
      let best = null
      let bd = 1e9
      for (const q of pts) {
        if (q.n.z < 0.5) continue
        const d = Math.hypot(q.p.x - bx, q.p.y - by)
        if (d < bd) (bd = d), (best = q)
      }
      if (best && bd < maxD) set.add(best)
    }
  }
  return r
}
export function lapels({ y0 = 0.2, y1 = 0.52, x0 = 0.02, x1 = 0.14, tol = 0.024, col = '#fff1d2' } = {}) {
  return (q) => {
    if (q.n.z < 0.4 || q.p.y < y0 || q.p.y > y1) return null
    const lap = x0 + ((q.p.y - y0) / (y1 - y0)) * (x1 - x0)
    return Math.abs(Math.abs(q.p.x) - lap) < tol ? fixed(q.p.x > 0 ? '/' : '\\', col) : null
  }
}
export function seam({ x = 0, below = 0, back = false, glyph = '|', col = '#c98f2e', tol = 0.023 } = {}) {
  return (q) => ((back ? q.n.z < -0.75 : q.n.z > 0.75) && Math.abs(q.p.x - x) < tol && q.p.y < below ? fixed(glyph, col) : null)
}
export function pocket({ y, x = 0.19, w = 0.06, glyph = '_', col = '#c98f2e' }) {
  return (q) => (q.n.z > 0.3 && Math.abs(q.p.y - y) < 0.03 && Math.abs(Math.abs(q.p.x) - x) < w ? fixed(glyph, col) : null)
}
export function stripe({ y, glyph = '=', col = '#fff1d2', fam = FAM.PRINT }) {
  let row = 0
  const r = (q) => q.row === row && fixed(glyph, col, fam)
  r.prep = ({ pts }) => (row = nearRow(pts, y))
  return r
}
export function printBand(text, { y, back = true, col = '#fff8e8' }) {
  const lines = Array.isArray(text) ? text : [text]
  const rank = new Map()
  const rows = []
  const r = (q) => {
    const k = rows.indexOf(q.row)
    if (k < 0 || !rank.has(q)) return null
    const s = lines[k]
    const i = rank.get(q) + Math.floor((s.length - 1) / 2)
    return i >= 0 && i < s.length && s[i] !== ' ' ? fixed(s[i], col) : null
  }
  r.prep = ({ pts }) => {
    const ys = Array.isArray(y) ? y : [y]
    ys.forEach((yy, k) => {
      const row = nearRow(pts, yy)
      rows[k] = row
      const q = pts.filter((v) => v.row === row && (back ? v.n.z < -0.5 : v.n.z > 0.5)).sort((u, v) => (back ? v.p.x - u.p.x : u.p.x - v.p.x))
      let c0 = 0
      q.forEach((v, i) => Math.abs(v.p.x) < Math.abs(q[c0].p.x) && (c0 = i))
      q.forEach((v, i) => rank.set(v, i - c0))
    })
  }
  return r
}
