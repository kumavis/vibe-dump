// Neon Deco Noir: the toolkit. A geometry Builder that merges everything static
// into one mesh per material (vertex colours carry the tint, and HDR values
// for anything that glows), a text atlas for every sign and neon tube, the
// facade texture (window grid with lit rooms, blinds, the odd silhouette) and
// small deterministic helpers. No Math.random anywhere: rng(seed).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const h1 = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const C = (hex) => new THREE.Color(hex)
// a glowing colour: linear rgb times k (bloom picks up anything over ~1)
export const G = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k)

const _e = new THREE.Euler()
const _q = new THREE.Quaternion()
export function M(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
}

function norm(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  g.morphAttributes = {}
  g.groups = []
  return g
}
// world-projected UVs (tri-planar by face normal): textures tile in metres
export function worldUV(g, s = 1 / 8) {
  const p = g.attributes.position
  const n = g.attributes.normal
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i))
    const ay = Math.abs(n.getY(i))
    const az = Math.abs(n.getZ(i))
    let u
    let v
    if (ay >= ax && ay >= az) {
      u = p.getX(i)
      v = p.getZ(i)
    } else if (ax >= az) {
      u = p.getZ(i)
      v = p.getY(i)
    } else {
      u = p.getX(i)
      v = p.getY(i)
    }
    uv.setXY(i, u * s, v * s)
  }
}

export class Builder {
  constructor() {
    this.buckets = new Map()
    this.stack = []
  }
  // a parent transform for everything added until pop()
  push(m) {
    const top = this.stack[this.stack.length - 1]
    this.stack.push(top ? top.clone().multiply(m) : m.clone())
  }
  pop() {
    this.stack.pop()
  }
  // add a geometry: matrix, colour (Color, may be HDR), uv: 'world' | 'keep' | fn(g)
  add(key, geo, color, m = null, { uv = 'world', s = 1 / 8 } = {}) {
    const g = norm(geo)
    const top = this.stack[this.stack.length - 1]
    const mm = top ? (m ? top.clone().multiply(m) : top) : m
    if (mm) g.applyMatrix4(mm)
    if (uv === 'world') worldUV(g, s)
    else if (typeof uv === 'function') uv(g)
    const c = color instanceof THREE.Color ? color : new THREE.Color(color)
    const n = g.attributes.position.count
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      a[i * 3] = c.r
      a[i * 3 + 1] = c.g
      a[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    if (!this.buckets.has(key)) this.buckets.set(key, [])
    this.buckets.get(key).push(g)
    return g
  }
  // box, bottom at y
  box(key, x, y, z, w, h, d, color, { ry = 0, rx = 0, rz = 0, uv, s } = {}) {
    const g = new THREE.BoxGeometry(w, h, d)
    g.translate(0, h / 2, 0)
    return this.add(key, g, color, M(x, y, z, ry, rx, rz), { uv, s })
  }
  // centred box (rotations about its centre)
  cbox(key, x, y, z, w, h, d, color, { ry = 0, rx = 0, rz = 0, uv, s } = {}) {
    return this.add(key, new THREE.BoxGeometry(w, h, d), color, M(x, y, z, ry, rx, rz), { uv, s })
  }
  cyl(key, x, y, z, rt, rb, h, seg, color, { ry = 0, rx = 0, rz = 0, open = false, sx = 1, sz = 1, uv, s, thetaStart = 0, thetaLength = Math.PI * 2 } = {}) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, thetaStart, thetaLength)
    g.translate(0, h / 2, 0)
    g.scale(sx, 1, sz)
    return this.add(key, g, color, M(x, y, z, ry, rx, rz), { uv, s })
  }
  sphere(key, x, y, z, r, color, seg = 12) {
    return this.add(key, new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1)), color, M(x, y, z))
  }
  // a tube along points
  tube(key, pts, r, color, seg = 64, radial = 6) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))))
    return this.add(key, new THREE.TubeGeometry(curve, seg, r, radial, false), color, null, { uv: 'keep' })
  }
  build(mats, flags = {}) {
    const out = new THREE.Group()
    for (const [key, list] of this.buckets) {
      if (!mats[key]) throw new Error(`no material ${key}`)
      const merged = mergeGeometries(list, false)
      if (!merged) throw new Error(`merge failed ${key}`)
      merged.computeBoundingSphere()
      const mesh = new THREE.Mesh(merged, mats[key])
      mesh.name = key
      mesh.matrixAutoUpdate = false
      const f = flags[key] || {}
      mesh.castShadow = !!f.cast
      mesh.receiveShadow = !!f.receive
      if (f.order != null) mesh.renderOrder = f.order
      out.add(mesh)
    }
    this.buckets.clear()
    return out
  }
}

// ---------------------------------------------------------------- facades
// The window grid: 16 x 16 cells, one cell = a 2.4 m bay x 3.6 m storey.
export const BAY = 2.4
export const STOREY = 3.6
const N = 16
// Facade box: windows follow the building's own grid. oc/or offset into the
// texture so neighbours don't share a lit pattern.
export function facadeUV(cx, cz, w, d, y0, oc, or) {
  return (g) => {
    const p = g.attributes.position
    const n = g.attributes.normal
    const uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const nx = n.getX(i)
      const ny = n.getY(i)
      const nz = n.getZ(i)
      if (Math.abs(ny) > 0.5) {
        uv.setXY(i, 6 / 1024, 1 - 3 / 1024)
        continue
      }
      const x = p.getX(i)
      const z = p.getZ(i)
      let hh
      if (Math.abs(nz) > Math.abs(nx)) hh = nz > 0 ? x - (cx - w / 2) : cx + w / 2 - x
      else hh = nx > 0 ? cz + d / 2 - z : z - (cz - d / 2)
      uv.setXY(i, (hh / BAY + oc) / N, ((p.getY(i) - y0) / STOREY + or) / N)
    }
  }
}
export function facadeTextures(seed = 7, litFrac = 0.34) {
  const S = 1024
  const c = S / N
  const mk = () => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = S
    return [cv, cv.getContext('2d')]
  }
  const [ca, a] = mk()
  const [ce, e] = mk()
  const [cr, r] = mk()
  const R = rng(seed)
  a.fillStyle = '#c9c2b4'
  a.fillRect(0, 0, S, S)
  e.fillStyle = '#000'
  e.fillRect(0, 0, S, S)
  r.fillStyle = 'rgb(0,190,0)'
  r.fillRect(0, 0, S, S)
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = i * c
      const y = j * c
      // pilaster strip + spandrel: the deco vertical
      a.fillStyle = '#a9a294'
      a.fillRect(x, y, 5, c)
      a.fillRect(x + c - 4, y, 4, c)
      a.fillStyle = '#b5ad9e'
      a.fillRect(x + 12, y + 50, 40, 10)
      a.strokeStyle = '#9d9587'
      a.lineWidth = 1.5
      a.beginPath()
      for (let k = 0; k < 5; k++) {
        a.moveTo(x + 14 + k * 8, y + 59)
        a.lineTo(x + 18 + k * 8, y + 52)
        a.lineTo(x + 22 + k * 8, y + 59)
      }
      a.stroke()
      // the window
      const wx = x + 13
      const wy = y + 8
      const ww = 38
      const wh = 40
      a.fillStyle = '#20232b'
      a.fillRect(wx, wy, ww, wh)
      r.fillStyle = 'rgb(0,28,0)'
      r.fillRect(wx, wy, ww, wh)
      const lit = R()
      if (lit < litFrac) {
        const warm = R()
        const k = 0.45 + R() * 0.55
        const col = warm < 0.78 ? [255, 170 + R() * 40, 80 + R() * 40] : warm < 0.92 ? [255, 228, 180] : [150, 190, 255]
        const gr = e.createLinearGradient(0, wy, 0, wy + wh)
        gr.addColorStop(0, `rgba(${col[0] * k},${col[1] * k},${col[2] * k},1)`)
        gr.addColorStop(1, `rgba(${col[0] * k * 0.55},${col[1] * k * 0.5},${col[2] * k * 0.4},1)`)
        e.fillStyle = gr
        e.fillRect(wx, wy, ww, wh)
        const blinds = R()
        if (blinds < 0.45) {
          // venetian blinds: the noir window
          e.fillStyle = 'rgba(0,0,0,0.78)'
          const top = R() < 0.5 ? 0 : wh * 0.3
          for (let b = wy + top; b < wy + wh; b += 4) e.fillRect(wx, b, ww, 2)
        } else if (blinds < 0.53) {
          // a silhouette at the window
          e.fillStyle = '#000'
          const sx = wx + 8 + R() * 18
          e.beginPath()
          e.arc(sx + 5, wy + 20, 5, 0, Math.PI * 2)
          e.fill()
          e.fillRect(sx - 3, wy + 26, 17, 20)
          if (R() < 0.6) e.fillRect(sx - 2, wy + 13, 14, 3) // a hat brim
        } else if (blinds < 0.7) {
          e.fillStyle = 'rgba(0,0,0,0.9)'
          e.fillRect(wx + ww * (0.35 + R() * 0.3), wy, ww, wh) // half-drawn curtain
        }
      }
      // mullions and transom
      a.fillStyle = '#4d4842'
      a.fillRect(wx + ww / 2 - 1, wy, 2, wh)
      a.fillRect(wx, wy + 13, ww, 2)
      e.fillStyle = '#000'
      e.fillRect(wx + ww / 2 - 1, wy, 2, wh)
      e.fillRect(wx, wy + 13, ww, 2)
    }
  const tex = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    return t
  }
  return { map: tex(ca, true), emissive: tex(ce, true), rough: tex(cr, false) }
}

// a soft tiling grain for stone and paving
export function grainTexture(seed = 3, base = 200, amp = 40, size = 256) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const g = cv.getContext('2d')
  const img = g.createImageData(size, size)
  const R = rng(seed)
  // value noise, two octaves, tileable
  const grid = (n) => Array.from({ length: n * n }, () => R())
  const o1 = grid(16)
  const o2 = grid(64)
  const smp = (o, n, x, y) => {
    const fx = (x / size) * n
    const fy = (y / size) * n
    const i = Math.floor(fx)
    const j = Math.floor(fy)
    const tx = fx - i
    const ty = fy - j
    const v = (a, b) => o[((b + n) % n) * n + ((a + n) % n)]
    const sx = tx * tx * (3 - 2 * tx)
    const sy = ty * ty * (3 - 2 * ty)
    return (v(i, j) * (1 - sx) + v(i + 1, j) * sx) * (1 - sy) + (v(i, j + 1) * (1 - sx) + v(i + 1, j + 1) * sx) * sy
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = base + amp * (smp(o1, 16, x, y) * 0.6 + smp(o2, 64, x, y) * 0.4 - 0.5) * 2
      const k = (y * size + x) * 4
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.max(0, Math.min(255, v))
      img.data[k + 3] = 255
    }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// paving: large flags with joints (albedo) + rough (puddles low)
export function pavingTextures(seed = 5) {
  const S = 512
  const mk = () => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = S
    return [cv, cv.getContext('2d')]
  }
  const [ca, a] = mk()
  const [cr, r] = mk()
  const R = rng(seed)
  a.fillStyle = '#8c8780'
  a.fillRect(0, 0, S, S)
  r.fillStyle = 'rgb(0,120,0)'
  r.fillRect(0, 0, S, S)
  const n = 4
  const c = S / n
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const v = 120 + R() * 40
      a.fillStyle = `rgb(${v},${v * 0.97},${v * 0.93})`
      a.fillRect(i * c + 3, j * c + 3, c - 6, c - 6)
      // puddle: low roughness blob
      if (R() < 0.45) {
        const gx = i * c + R() * c
        const gy = j * c + R() * c
        const rad = 20 + R() * 50
        const gr = r.createRadialGradient(gx, gy, 0, gx, gy, rad)
        gr.addColorStop(0, 'rgb(0,40,0)')
        gr.addColorStop(0.7, 'rgb(0,70,0)')
        gr.addColorStop(1, 'rgba(0,120,0,0)')
        r.fillStyle = gr
        r.fillRect(gx - rad, gy - rad, rad * 2, rad * 2)
        a.fillStyle = 'rgba(30,30,40,0.14)'
        a.beginPath()
        a.arc(gx, gy, rad * 0.8, 0, Math.PI * 2)
        a.fill()
      }
    }
  a.fillStyle = '#3a3734'
  for (let k = 0; k <= n; k++) {
    a.fillRect(k * c - 3, 0, 6, S)
    a.fillRect(0, k * c - 3, S, 6)
  }
  const tex = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    return t
  }
  return { map: tex(ca, true), rough: tex(cr, false) }
}

// ---------------------------------------------------------------- text atlas
export const FONT = {
  deco: '"Futura", "Avenir Next", "Century Gothic", "Trebuchet MS", sans-serif',
  cond: '"Avenir Next Condensed", "Futura", "Arial Narrow", sans-serif',
  script: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive',
  serif: '"Didot", "Bodoni 72", "Bodoni MT", Georgia, serif',
  mono: '"American Typewriter", "Courier New", Courier, monospace',
  type: '"Courier New", Courier, monospace',
}
export class Atlas {
  constructor(W = 4096, H = 4096) {
    this.W = W
    this.H = H
    this.cv = document.createElement('canvas')
    this.cv.width = W
    this.cv.height = H
    this.g = this.cv.getContext('2d')
    this.g.fillStyle = '#000'
    this.g.fillRect(0, 0, W, H)
    this.shelves = []
    this.tex = new THREE.CanvasTexture(this.cv)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 8
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    const pad = 6
    let sh = null
    for (const s of this.shelves)
      if (s.h >= h && s.h <= h * 1.4 + 10 && s.x + w + pad <= this.W) {
        sh = s
        break
      }
    if (!sh) {
      const top = this.shelves.reduce((m, s) => Math.max(m, s.y + s.h + pad), 0)
      if (top + h > this.H) throw new Error(`atlas full (${top}+${h})`)
      sh = { y: top, h, x: 0 }
      this.shelves.push(sh)
    }
    const r = { x: sh.x, y: sh.y, w, h }
    sh.x += w + pad
    return r
  }
  // draw(g, w, h) in a local box; returns uv rect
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
    r.u0 = r.x / this.W
    r.u1 = (r.x + w) / this.W
    r.v0 = 1 - (r.y + h) / this.H
    r.v1 = 1 - r.y / this.H
    return r
  }
}
// a plane carrying an atlas rect, w x h metres, facing +z at matrix m
export function quad(B, key, rect, w, h, m, color = 0xffffff) {
  const g = new THREE.PlaneGeometry(w, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, rect.u0 + uv.getX(i) * (rect.u1 - rect.u0), rect.v0 + uv.getY(i) * (rect.v1 - rect.v0))
  return B.add(key, g, color, m, { uv: 'keep' })
}

export function fit(g, text, maxW, size, font, weight = 700) {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > maxW && s > 6) {
    s -= 2
    g.font = `${weight} ${s}px ${font}`
  }
  return s
}
// neon on black (additive): glow + bright core. mode 'tube' strokes the
// letter outlines (big signs), 'fill' fills them (script, small text)
export function neon(g, text, x, y, maxW, size, { color = '#3ff2ff', core = '#eaffff', font = FONT.deco, weight = 700, mode = 'fill', align = 'center', glow = 1 } = {}) {
  const s = fit(g, text, maxW, size, font, weight)
  g.textAlign = align
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.shadowColor = color
  if (mode === 'tube') {
    g.strokeStyle = color
    g.lineWidth = Math.max(2, s * 0.085)
    g.shadowBlur = s * 0.45 * glow
    g.strokeText(text, x, y)
    g.shadowBlur = s * 0.2 * glow
    g.strokeText(text, x, y)
    g.shadowBlur = 0
    g.strokeStyle = core
    g.lineWidth = Math.max(1, s * 0.03)
    g.strokeText(text, x, y)
  } else {
    g.fillStyle = color
    g.shadowBlur = s * 0.5 * glow
    g.fillText(text, x, y)
    g.shadowBlur = s * 0.18 * glow
    g.fillText(text, x, y)
    g.shadowBlur = 0
    g.strokeStyle = core
    g.lineWidth = Math.max(1, s * 0.035)
    g.strokeText(text, x, y)
  }
  g.shadowBlur = 0
  return s
}
// a deco plaque: background, inset rule, stepped corners, lines of text
export function plaque(g, w, h, lines, { bg = '#14161c', fg = '#e9d9a8', rule = '#b8924a', font = FONT.cond, weight = 700, sizes = null, gap = 1.15, align = 'center', inset = 0.06 } = {}) {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  if (rule) {
    const p = Math.min(w, h) * inset
    g.strokeStyle = rule
    g.lineWidth = Math.max(2, Math.min(w, h) * 0.025)
    g.strokeRect(p, p, w - 2 * p, h - 2 * p)
    // stepped deco corners
    const k = p * 1.6
    g.fillStyle = rule
    for (const [cx, cy, sx, sy] of [[p, p, 1, 1], [w - p, p, -1, 1], [p, h - p, 1, -1], [w - p, h - p, -1, -1]]) {
      g.fillRect(cx, cy, sx * k, sy * g.lineWidth * 1.5)
      g.fillRect(cx, cy, sx * g.lineWidth * 1.5, sy * k)
    }
  }
  const sz = sizes || lines.map(() => h / (lines.length + 1.2))
  const total = sz.reduce((a, b) => a + b * gap, 0)
  let y = (h - total) / 2
  g.textBaseline = 'middle'
  g.textAlign = align
  lines.forEach((t, i) => {
    const s = sz[i]
    const col = Array.isArray(t) ? t[1] : fg
    const txt = Array.isArray(t) ? t[0] : t
    const f = Array.isArray(t) && t[2] ? t[2] : font
    g.fillStyle = col
    fit(g, txt, w * 0.86, s, f, weight)
    g.fillText(txt, align === 'center' ? w / 2 : w * 0.08, y + (s * gap) / 2)
    y += s * gap
  })
}

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z)
