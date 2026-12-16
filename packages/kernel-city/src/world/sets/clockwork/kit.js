// Brass & Pneumatics: geometry batching, procedural textures and the sign atlas.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const rnd = (i, a = 0, b = 1) => a + (b - a) * hash(i)

const _e = new THREE.Euler()
const _q = new THREE.Quaternion()
export function M(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
}

// ------------------------------------------------------------------ geometry
// box with UVs in world metres / tile, so brick and slate tile at real scale
export function box(w, h, d, tile = 0, seed = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  if (tile) {
    const uv = g.attributes.uv
    const sc = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
    const ou = hash(seed * 3.1 + 0.7) * 4
    const ov = hash(seed * 5.3 + 0.1) * 4
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k
        uv.setXY(i, uv.getX(i) * sc[f][0] / tile + ou, uv.getY(i) * sc[f][1] / tile + ov)
      }
  }
  return g
}
export function cyl(rt, rb, h, seg = 12, tile = 0, open = false) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open)
  if (tile) {
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (Math.PI * 2 * Math.max(rt, rb)) / tile, uv.getY(i) * h / tile)
  }
  return g
}
// gable prism: ridge along x, width w (x), height h, depth d (z), base at y=0
export function gable(w, h, d) {
  const s = new THREE.Shape()
  s.moveTo(-d / 2, 0)
  s.lineTo(d / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false })
  g.translate(0, 0, -w / 2)
  g.rotateY(Math.PI / 2)
  return g
}
// a pitched roof (two slate slabs), ridge along x, eaves over w x d with overhang
export function roof(w, h, d, t = 0.15, over = 0.3) {
  const a = Math.atan2(h, d / 2)
  const half = d / 2 + over
  const L = half / Math.cos(a)
  const out = []
  for (const s of [1, -1]) {
    const g = box(w + over * 2, t, L, 1.2, s)
    const zc = s * half / 2
    const yc = h - (half / 2) * Math.tan(a)
    g.applyMatrix4(M(0, yc + t / 2, zc, 0, s * a))
    out.push(g)
  }
  return out
}
export function tubeAlong(points, r, seg = 24, rs = 8, closed = false) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed, 'catmullrom', 0.2)
  return new THREE.TubeGeometry(c, seg, r, rs, closed)
}
export function catenary(a, b, sag, n = 16) {
  const A = new THREE.Vector3(...a)
  const B = new THREE.Vector3(...b)
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const p = A.clone().lerp(B, t)
    p.y -= sag * 4 * t * (1 - t)
    pts.push(p)
  }
  return pts
}
export function gearShape(r, teeth, depth = 0.12, hole = 0.25, spokes = 0) {
  const s = new THREE.Shape()
  const n = teeth * 4
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = i % 4
    const rr = k === 0 || k === 3 ? r : r * (1 + depth)
    const aa = a + (k === 1 ? 0.12 : k === 2 ? -0.12 : 0) * (Math.PI * 2 / teeth) / 4
    if (i === 0) s.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr)
    else s.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr)
  }
  if (spokes) {
    // windows between spokes
    const ri = r * 0.82
    const ro = r * 0.3
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2 + 0.16
      const a1 = ((k + 1) / spokes) * Math.PI * 2 - 0.16
      const h = new THREE.Path()
      h.moveTo(Math.cos(a0) * ro / Math.cos(0.3), Math.sin(a0) * ro / Math.cos(0.3))
      for (let j = 0; j <= 10; j++) {
        const a = a0 + (a1 - a0) * (j / 10)
        h.lineTo(Math.cos(a) * ri, Math.sin(a) * ri)
      }
      h.closePath()
      s.holes.push(h)
    }
  } else if (hole) {
    const h = new THREE.Path()
    h.absarc(0, 0, r * hole, 0, Math.PI * 2, true)
    s.holes.push(h)
  }
  return s
}
export function gearGeo(r, teeth, thick = 0.3, spokes = 6) {
  const g = new THREE.ExtrudeGeometry(gearShape(r, teeth, 0.1, 0.2, spokes), { depth: thick, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 6 })
  g.translate(0, 0, -thick / 2)
  const hub = new THREE.CylinderGeometry(r * 0.3, r * 0.3, thick * 1.6, 20)
  hub.rotateX(Math.PI / 2)
  return merge([g, hub])
}

function clean(g) {
  let x = g.index ? g.toNonIndexed() : g.clone()
  for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k)
  if (!x.attributes.uv) x.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2))
  if (!x.attributes.normal) x.computeVertexNormals()
  x.clearGroups()
  return x
}
export function merge(list) {
  return mergeGeometries(list.map(clean), false)
}

// Collects parts per material key, merged into one mesh per key.
export class Batch {
  constructor() {
    this.parts = new Map()
  }
  add(key, geo, m, color = 0xffffff) {
    const list = Array.isArray(geo) ? geo : [geo]
    const c = new THREE.Color(color)
    for (const g0 of list) {
      const g = clean(g0)
      if (m) g.applyMatrix4(m)
      const n = g.attributes.position.count
      const col = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        col[i * 3] = c.r
        col[i * 3 + 1] = c.g
        col[i * 3 + 2] = c.b
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      if (!this.parts.has(key)) this.parts.set(key, [])
      this.parts.get(key).push(g)
    }
  }
  build(mats, { shadow = {} } = {}) {
    const out = new THREE.Group()
    for (const [key, list] of this.parts) {
      const geo = mergeGeometries(list, false)
      const mesh = new THREE.Mesh(geo, mats[key])
      mesh.name = key
      const s = shadow[key] || [true, true]
      mesh.castShadow = s[0]
      mesh.receiveShadow = s[1]
      out.add(mesh)
    }
    return out
  }
}

// ------------------------------------------------------------------ textures
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
function tex(c, { repeat = true, srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  return t
}
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`

export function brickTex() {
  // 1 tile = 1.2 m: 18 courses x ~5.5 bricks
  const [c, g] = canvas(512, 512)
  const [cb, gb] = canvas(512, 512)
  g.fillStyle = '#6d6459'
  g.fillRect(0, 0, 512, 512)
  gb.fillStyle = '#000'
  gb.fillRect(0, 0, 512, 512)
  const rows = 18
  const rh = 512 / rows
  const bw = 512 / 5.5
  let s = 1
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * bw * 0.5
    for (let x = -bw; x < 512 + bw; x += bw) {
      s++
      const k = hash(s)
      const burnt = hash(s * 1.7) < 0.12
      const base = burnt ? [70, 38, 30] : [128 + k * 40, 58 + k * 22, 42 + k * 12]
      g.fillStyle = rgb(...base)
      g.fillRect(x + off + 2, r * rh + 2, bw - 4, rh - 4)
      // soot / weathering
      g.fillStyle = `rgba(20,14,12,${hash(s * 3.3) * 0.25})`
      g.fillRect(x + off + 2, r * rh + 2, bw - 4, (rh - 4) * hash(s * 2.1))
      gb.fillStyle = rgb(200 + k * 55, 200 + k * 55, 200 + k * 55)
      gb.fillRect(x + off + 2, r * rh + 2, bw - 4, rh - 4)
    }
  }
  // grime streaks
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(15,12,14,${0.05 + hash(i * 9.1) * 0.08})`
    g.fillRect(hash(i * 4.4) * 512, 0, 4 + hash(i * 1.3) * 18, 512)
  }
  return [tex(c), tex(cb, { srgb: false })]
}
export function stoneTex() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#4b463e'
  g.fillRect(0, 0, 512, 512)
  const rows = 6
  const rh = 512 / rows
  let s = 7
  for (let r = 0; r < rows; r++) {
    let x = -hash(r) * 200
    while (x < 512) {
      s++
      const w = 120 + hash(s) * 140
      const k = hash(s * 2.2)
      g.fillStyle = rgb(150 + k * 30, 138 + k * 28, 116 + k * 22)
      g.fillRect(x + 2, r * rh + 2, w - 4, rh - 4)
      for (let j = 0; j < 30; j++) {
        g.fillStyle = `rgba(${hash(s + j) < 0.5 ? '40,35,30' : '220,210,190'},0.08)`
        g.fillRect(x + hash(s * 3 + j) * w, r * rh + hash(s * 5 + j) * rh, 3 + hash(j) * 8, 2 + hash(j * 2) * 6)
      }
      x += w
    }
  }
  return tex(c)
}
export function flagTex() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#1e1d1c'
  g.fillRect(0, 0, 512, 512)
  let s = 31
  for (let r = 0; r < 4; r++) {
    let x = -hash(r * 7) * 100
    while (x < 512) {
      s++
      const w = 110 + hash(s) * 90
      const k = hash(s * 1.9)
      g.fillStyle = rgb(70 + k * 30, 68 + k * 26, 64 + k * 22)
      g.fillRect(x + 3, r * 128 + 3, w - 6, 122)
      g.fillStyle = `rgba(0,0,0,${0.1 + hash(s * 4) * 0.2})`
      g.beginPath()
      g.ellipse(x + w * hash(s * 6), r * 128 + 64, w * 0.4, 40, 0, 0, Math.PI * 2)
      g.fill()
      x += w
    }
  }
  return tex(c)
}
export function cobbleTex() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#121212'
  g.fillRect(0, 0, 512, 512)
  let s = 99
  const rows = 16
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 24
    for (let x = -48; x < 560; x += 48) {
      s++
      const k = hash(s)
      g.fillStyle = rgb(62 + k * 34, 60 + k * 30, 66 + k * 30)
      const y = r * 32
      g.beginPath()
      g.roundRect(x + off + 3, y + 3, 42, 26, 8)
      g.fill()
      g.fillStyle = 'rgba(255,255,255,0.06)'
      g.beginPath()
      g.roundRect(x + off + 8, y + 5, 24, 8, 4)
      g.fill()
    }
  }
  return tex(c)
}
export function slateTex() {
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#1a1d22'
  g.fillRect(0, 0, 256, 256)
  let s = 3
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 16
    for (let x = -32; x < 288; x += 32) {
      s++
      const k = hash(s)
      g.fillStyle = rgb(48 + k * 22, 54 + k * 22, 64 + k * 24)
      g.fillRect(x + off + 1, r * 32 + 1, 30, 30)
      g.fillStyle = 'rgba(0,0,0,0.35)'
      g.fillRect(x + off + 1, r * 32 + 26, 30, 5)
    }
  }
  return tex(c)
}
export function oakTex() {
  const [c, g] = canvas(256, 256)
  let s = 5
  for (let x = 0; x < 256; x += 32) {
    s++
    const k = hash(s)
    g.fillStyle = rgb(92 + k * 30, 58 + k * 18, 32 + k * 10)
    g.fillRect(x, 0, 32, 256)
    for (let j = 0; j < 14; j++) {
      g.strokeStyle = `rgba(40,22,10,${0.15 + hash(s * 9 + j) * 0.2})`
      g.lineWidth = 1
      g.beginPath()
      const xx = x + 3 + hash(s * 3 + j) * 26
      g.moveTo(xx, 0)
      g.bezierCurveTo(xx + 4, 80, xx - 4, 170, xx + 2, 256)
      g.stroke()
    }
    g.fillStyle = 'rgba(20,10,5,0.7)'
    g.fillRect(x, 0, 2, 256)
  }
  return tex(c)
}
// a gaslit sash window: 6 panes, curtains, warm gradient; grey-blue where unlit via vertex colour
export function windowTex() {
  const [c, g] = canvas(256, 512)
  const gr = g.createRadialGradient(128, 300, 20, 128, 300, 300)
  gr.addColorStop(0, '#ffe2a0')
  gr.addColorStop(0.5, '#f0a040')
  gr.addColorStop(1, '#7a3a14')
  g.fillStyle = gr
  g.fillRect(0, 0, 256, 512)
  // curtains
  g.fillStyle = 'rgba(110,30,20,0.75)'
  g.fillRect(14, 14, 50, 484)
  g.fillRect(192, 14, 50, 484)
  g.fillStyle = 'rgba(60,15,10,0.5)'
  for (let i = 0; i < 4; i++) {
    g.fillRect(20 + i * 11, 14, 4, 484)
    g.fillRect(198 + i * 11, 14, 4, 484)
  }
  // a silhouette shelf & lamp
  g.fillStyle = 'rgba(60,25,10,0.6)'
  g.fillRect(60, 360, 140, 10)
  // frame and glazing bars
  g.fillStyle = '#1c1a18'
  g.fillRect(0, 0, 256, 14)
  g.fillRect(0, 498, 256, 14)
  g.fillRect(0, 0, 14, 512)
  g.fillRect(242, 0, 14, 512)
  g.fillRect(0, 249, 256, 14)
  g.fillRect(122, 0, 12, 512)
  g.fillRect(0, 124, 256, 6)
  g.fillRect(0, 378, 256, 6)
  return tex(c, { repeat: false })
}
export function glowTex() {
  const [c, g] = canvas(128, 128)
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)')
  gr.addColorStop(0.6, 'rgba(255,255,255,0.1)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  return tex(c, { repeat: false })
}
export function puffTex() {
  const [c, g] = canvas(128, 128)
  for (let i = 0; i < 9; i++) {
    const x = 64 + (hash(i) - 0.5) * 50
    const y = 64 + (hash(i * 3) - 0.5) * 50
    const r = 22 + hash(i * 5) * 24
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, 'rgba(255,255,255,0.35)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, 128, 128)
  }
  return tex(c, { repeat: false })
}
export function waterNormalTex() {
  const N = 256
  const h = new Float32Array(N * N)
  for (let k = 0; k < 24; k++) {
    const fx = Math.round(hash(k * 1.1) * 8 + 1)
    const fy = Math.round(hash(k * 2.3) * 3 + 1)
    const ph = hash(k * 3.7) * 6.28
    const a = 1 / (fx + fy)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) h[y * N + x] += a * Math.sin(((x * fx + y * fy * (hash(k) < 0.5 ? 1 : -1)) / N) * Math.PI * 2 + ph)
  }
  const [c, g] = canvas(N, N)
  const img = g.createImageData(N, N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = h[y * N + ((x + 1) % N)] - h[y * N + ((x - 1 + N) % N)]
      const dy = h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x]
      const i = (y * N + x) * 4
      img.data[i] = 128 + dx * 60
      img.data[i + 1] = 128 + dy * 60
      img.data[i + 2] = 255
      img.data[i + 3] = 255
    }
  g.putImageData(img, 0, 0)
  return tex(c, { srgb: false })
}

// ------------------------------------------------------------------ sign atlas
export const FONTS = {
  copper: '"Copperplate", "Didot", Georgia, serif',
  didot: '"Didot", "Bodoni 72", Georgia, serif',
  slab: '"Rockwell", "American Typewriter", Georgia, serif',
  type: '"American Typewriter", "Courier New", monospace',
  mono: '"Courier New", Courier, monospace',
  gill: '"Gill Sans", "Futura", "Helvetica Neue", sans-serif',
}
export class Atlas {
  constructor(size = 4096) {
    ;[this.canvas, this.g] = canvas(size, size)
    this.S = size
    this.x = 2
    this.y = 2
    this.row = 0
    this.g.fillStyle = '#888'
    this.g.fillRect(0, 0, size, size)
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    if (this.x + w + 2 > this.S) {
      this.x = 2
      this.y += this.row + 4
      this.row = 0
    }
    const r = { x: this.x, y: this.y, w, h }
    this.x += w + 4
    this.row = Math.max(this.row, h)
    if (this.y + h > this.S) console.warn('atlas full')
    return r
  }
  uv(r) {
    const S = this.S
    return [(r.x + 0.5) / S, 1 - (r.y + r.h - 0.5) / S, (r.x + r.w - 0.5) / S, 1 - (r.y + 0.5) / S]
  }
  texture() {
    const t = tex(this.canvas, { repeat: false, aniso: 16 })
    return t
  }
  // generic draw: fn(g, w, h) in a local frame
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
    return this.uv(r)
  }
}
export function fit(g, text, x, y, maxW, size, font, weight = '') {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > maxW && s > 6) {
    s -= 1
    g.font = `${weight} ${s}px ${font}`
  }
  g.fillText(text, x, y)
  return s
}
// enamel plate: rounded, inner keyline, lines of text
export function enamel(g, w, h, lines, { bg = '#14352b', fg = '#efe3c2', key = null, font = FONTS.copper, sizes = null, weight = '700', radius = 0.14, rivets = true } = {}) {
  const r = Math.min(w, h) * radius
  g.fillStyle = '#0d0b09'
  g.fillRect(0, 0, w, h)
  g.fillStyle = bg
  g.beginPath()
  g.roundRect(2, 2, w - 4, h - 4, r)
  g.fill()
  // gloss
  const gl = g.createLinearGradient(0, 0, 0, h)
  gl.addColorStop(0, 'rgba(255,255,255,0.12)')
  gl.addColorStop(0.5, 'rgba(255,255,255,0)')
  gl.addColorStop(1, 'rgba(0,0,0,0.15)')
  g.fillStyle = gl
  g.beginPath()
  g.roundRect(2, 2, w - 4, h - 4, r)
  g.fill()
  const m = Math.min(w, h) * 0.08
  g.strokeStyle = key || fg
  g.lineWidth = Math.max(2, Math.min(w, h) * 0.025)
  g.beginPath()
  g.roundRect(m, m, w - m * 2, h - m * 2, r * 0.7)
  g.stroke()
  if (rivets) {
    g.fillStyle = 'rgba(0,0,0,0.5)'
    for (const [x, y] of [[m * 0.55, h / 2], [w - m * 0.55, h / 2]]) {
      g.beginPath()
      g.arc(x, y, Math.max(2, m * 0.22), 0, Math.PI * 2)
      g.fill()
    }
  }
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const n = lines.length
  const sz = sizes || lines.map(() => (h - m * 3) / n * 0.78)
  const tot = sz.reduce((a, b) => a + b * 1.12, 0)
  let y = h / 2 - tot / 2
  lines.forEach((l, i) => {
    const s = sz[i]
    const txt = typeof l === 'string' ? l : l.t
    g.fillStyle = typeof l === 'string' ? fg : l.c || fg
    fit(g, txt, w / 2, y + s * 0.56, w - m * 3.2, s, typeof l === 'string' ? font : l.f || font, typeof l === 'string' ? weight : l.w || weight)
    y += s * 1.12
  })
}
// paper slip: ticket, telegram, tape
export function paper(g, w, h, fn, { bg = '#ece0c2', edge = '#b8a27a' } = {}) {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(120,90,50,${hash(i * 3.3) * 0.06})`
    g.fillRect(hash(i) * w, hash(i * 7.7) * h, 2 + hash(i * 1.9) * 6, 1 + hash(i * 2.9) * 3)
  }
  g.strokeStyle = edge
  g.lineWidth = 3
  g.strokeRect(1.5, 1.5, w - 3, h - 3)
  fn(g, w, h)
}
export function planeUV(w, h, uv) {
  const p = new THREE.PlaneGeometry(w, h)
  const a = p.attributes.uv
  for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1]))
  return p
}
