// Motherboard Town: geometry buckets, materials, the label atlas, dot-matrix
// LCD and seven-segment canvases. Everything here is deterministic: no
// Math.random, every scatter comes from hash().
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b)

// ------------------------------------------------------------ geometry buckets
const KEEP = ['position', 'normal', 'uv']
function norm(g) {
  let n = g.index ? g.toNonIndexed() : g
  for (const k of Object.keys(n.attributes)) if (!KEEP.includes(k)) n.deleteAttribute(k)
  if (!n.attributes.normal) n.computeVertexNormals()
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((n.attributes.position.count) * 2), 2))
  n.clearGroups()
  return n
}
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
export function mat(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
}

export class Build {
  constructor() {
    this.b = new Map()
    this.base = new THREE.Matrix4()
    this.stack = []
  }
  // run fn with a local frame at (x,y,z) turned ry about +Y
  at(x, y, z, ry, fn) {
    this.stack.push(this.base.clone())
    this.base = this.base.clone().multiply(mat(x, y, z, ry))
    fn()
    this.base = this.stack.pop()
  }
  addM(key, geo, m) {
    const g = norm(geo.clone())
    g.applyMatrix4(_m.copy(this.base).multiply(m))
    if (!this.b.has(key)) this.b.set(key, [])
    this.b.get(key).push(g)
    return g
  }
  add(key, geo, x, y, z, ry, rx, rz, sx, sy, sz) {
    return this.addM(key, geo, mat(x, y, z, ry, rx, rz, sx, sy, sz))
  }
  // a box given by its centre and size
  box(key, cx, cy, cz, w, h, d, ry = 0) {
    return this.addM(key, G.box, mat(cx, cy, cz, ry, 0, 0, w, h, d))
  }
  // a box standing on y0
  blk(key, cx, y0, cz, w, h, d, ry = 0) {
    return this.box(key, cx, y0 + h / 2, cz, w, h, d, ry)
  }
  cyl(key, cx, y0, cz, r, h, seg = 24) {
    return this.addM(key, G.cyl(seg), mat(cx, y0 + h / 2, cz, 0, 0, 0, r, h, r))
  }
  meshes(M, { shadows = true } = {}) {
    const out = []
    for (const [key, list] of this.b) {
      const m = M[key]
      if (!m) throw new Error('no material ' + key)
      const geo = mergeGeometries(list, false)
      const mesh = new THREE.Mesh(geo, m)
      mesh.name = key
      const glow = m.userData.glow
      mesh.castShadow = shadows && !m.transparent && !glow
      mesh.receiveShadow = !glow
      out.push(mesh)
    }
    return out
  }
}

const _cyl = new Map()
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl(seg = 24) {
    if (!_cyl.has(seg)) _cyl.set(seg, new THREE.CylinderGeometry(1, 1, 1, seg))
    return _cyl.get(seg)
  },
  sphere: new THREE.SphereGeometry(1, 16, 10),
  hemi: new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  disc: new THREE.CircleGeometry(1, 14),
  rbox: (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)),
}

// a flat polyline ribbon (a copper trace under mask) with round joints
export function trace(b, key, pts, y, w, h = 0.14) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i]
    const [x1, z1] = pts[i + 1]
    const L = Math.hypot(x1 - x0, z1 - z0)
    if (L < 1e-4) continue
    b.addM(key, G.box, mat((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0), 0, 0, L, h, w))
  }
  for (const [x, z] of pts) b.addM(key, G.cyl(12), mat(x, y + h / 2, z, 0, 0, 0, w / 2, h, w / 2))
}
// offset a polyline sideways by d (miter joins; fine for 45 degree routing)
export function offsetLine(pts, d) {
  const out = []
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const a = pts[Math.max(0, i - 1)]
    const c = pts[Math.min(pts.length - 1, i + 1)]
    const n1 = i > 0 ? perp(a, p) : perp(p, c)
    const n2 = i < pts.length - 1 ? perp(p, c) : perp(a, p)
    let nx = n1[0] + n2[0]
    let nz = n1[1] + n2[1]
    const l = Math.hypot(nx, nz) || 1
    nx /= l
    nz /= l
    const k = 1 / Math.max(0.3, nx * n1[0] + nz * n1[1])
    out.push([p[0] + nx * d * k, p[1] + nz * d * k])
  }
  return out
}
function perp(a, b) {
  const dx = b[0] - a[0]
  const dz = b[1] - a[1]
  const l = Math.hypot(dx, dz) || 1
  return [-dz / l, dx / l]
}
export function polyLen(pts) {
  let s = 0
  for (let i = 0; i < pts.length - 1; i++) s += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
  return s
}
export function polyAt(pts, u) {
  const L = polyLen(pts)
  let s = ((u % 1) + 1) % 1 * L
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
    if (s <= l) {
      const k = s / l
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]
    }
    s -= l
  }
  const n = pts.length - 1
  return [pts[n][0], pts[n][1], 0]
}

// ------------------------------------------------------------ textures
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
// the glass weave of the laminate, seen through the solder mask
export function weaveTexture() {
  const S = 256
  const c = canvas(S, S)
  const g = c.getContext('2d')
  g.fillStyle = '#eeeeee'
  g.fillRect(0, 0, S, S)
  const n = 4
  const cell = S / n
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const horiz = (i + j) % 2 === 0
      const x = i * cell
      const y = j * cell
      const grad = horiz ? g.createLinearGradient(0, y, 0, y + cell) : g.createLinearGradient(x, 0, x + cell, 0)
      grad.addColorStop(0, '#e4e4e4')
      grad.addColorStop(0.5, '#f6f6f6')
      grad.addColorStop(1, '#e4e4e4')
      g.fillStyle = grad
      g.fillRect(x + 2, y + 2, cell - 4, cell - 4)
      g.strokeStyle = 'rgba(0,0,0,0.03)'
      g.lineWidth = 1
      for (let k = 6; k < cell - 4; k += 5) {
        g.beginPath()
        if (horiz) {
          g.moveTo(x + 3, y + k)
          g.lineTo(x + cell - 3, y + k)
        } else {
          g.moveTo(x + k, y + 3)
          g.lineTo(x + k, y + cell - 3)
        }
        g.stroke()
      }
    }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
// the board's cut edge: mask, copper planes in the glass-epoxy core
// (canvas top row = the bottom of the board, see slab())
export function fr4Texture(mask) {
  const c = canvas(8, 256)
  const g = c.getContext('2d')
  g.fillStyle = '#76704a'
  g.fillRect(0, 0, 8, 256)
  for (let y = 0; y < 256; y += 3) {
    g.fillStyle = `rgba(80,70,30,${0.08 + 0.08 * hash(y)})`
    g.fillRect(0, y, 8, 1)
  }
  const band = (y0, h, col) => {
    g.fillStyle = col
    g.fillRect(0, y0, 8, h)
  }
  band(0, 14, mask)
  band(14, 6, '#b06a2c')
  band(84, 4, '#b8712f')
  band(168, 4, '#b8712f')
  band(236, 6, '#b06a2c')
  band(242, 14, mask)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// a board slab from a Shape (shape y = -world z), top in mask, sides in FR4
export function slab(shape, y0, depth, topMat, sideMat) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, y0, 0)
  const m = new THREE.Mesh(geo, [topMat, sideMat])
  m.receiveShadow = true
  m.castShadow = true
  return m
}
export function fr4Mat(mask, depth) {
  const t = fr4Texture(mask)
  t.repeat.set(0.2, 1 / depth)
  t.offset.set(0, 1 - 1 / depth)
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })
}

// ------------------------------------------------------------ label atlas
export class Atlas {
  constructor(size = 4096) {
    this.size = size
    this.c = canvas(size, size)
    this.g = this.c.getContext('2d')
    this.x = 0
    this.y = 0
    this.row = 0
    this.tex = new THREE.CanvasTexture(this.c)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 16
  }
  alloc(w, h) {
    const P = 10
    w = Math.ceil(w)
    h = Math.ceil(h)
    if (this.x + w + P > this.size) {
      this.x = 0
      this.y += this.row + P
      this.row = 0
    }
    if (this.y + h > this.size) throw new Error('atlas full')
    const r = { x: this.x, y: this.y, w, h }
    this.x += w + P
    this.row = Math.max(this.row, h)
    return r
  }
  entry(r) {
    const S = this.size
    return { u0: r.x / S, u1: (r.x + r.w) / S, v0: 1 - (r.y + r.h) / S, v1: 1 - r.y / S, aspect: r.w / r.h }
  }
  // free drawing in a w x h cell
  draw(w, h, fn) {
    const r = this.alloc(w, h)
    const g = this.g
    g.save()
    g.translate(r.x, r.y)
    g.beginPath()
    g.rect(0, 0, r.w, r.h)
    g.clip()
    fn(g, r.w, r.h)
    g.restore()
    return this.entry(r)
  }
  // one line of text, tight box
  text(str, { px = 96, font = FONTS.silk, weight = 700, fg = '#f2f2ea', bg = null, padX = 0.18, padY = 0.12, border = 0, borderColor = fg, track = 0 } = {}) {
    const g = this.g
    g.font = `${weight} ${px}px ${font}`
    const tw = g.measureText(str).width + track * px * (str.length - 1)
    const w = tw + px * padX * 2
    const h = px * (1 + padY * 2)
    return this.draw(w, h, (g, W, H) => {
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, W, H)
      }
      if (border) {
        g.strokeStyle = borderColor
        g.lineWidth = border
        g.strokeRect(border / 2, border / 2, W - border, H - border)
      }
      g.font = `${weight} ${px}px ${font}`
      g.fillStyle = fg
      g.textBaseline = 'middle'
      if (track) {
        let x = px * padX
        for (const ch of str) {
          g.fillText(ch, x, H / 2 + px * 0.04)
          x += g.measureText(ch).width + track * px
        }
      } else g.fillText(str, px * padX, H / 2 + px * 0.04)
    })
  }
}
export const FONTS = {
  silk: "'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', 'Helvetica Neue', sans-serif",
  laser: "'DIN Alternate', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
  mono: "Menlo, 'SF Mono', Monaco, 'Courier New', monospace",
  paper: "'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
}
// a plane carrying an atlas entry. face: 'up' lies on a floor (text top to -z),
// 'wall' stands facing +z. Height h in metres.
export function decal(b, key, e, x, y, z, h, { ry = 0, face = 'up', w = null, tilt = 0 } = {}) {
  const W = w ?? h * e.aspect
  const g = new THREE.PlaneGeometry(W, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, e.u0 + uv.getX(i) * (e.u1 - e.u0), e.v0 + uv.getY(i) * (e.v1 - e.v0))
  const rx = face === 'up' ? -Math.PI / 2 + tilt : tilt
  b.addM(key, g, mat(x, y, z, ry, rx))
  return W
}

// ------------------------------------------------------------ dot-matrix LCD
const _glyphs = new Map()
// a few glyphs the font sampling mangles, drawn by hand (5x7, row by row)
const HAND = {
  '[': ['01110', '01000', '01000', '01000', '01000', '01000', '01110'],
  ']': ['01110', '00010', '00010', '00010', '00010', '00010', '01110'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
}
function glyph(ch) {
  if (_glyphs.has(ch)) return _glyphs.get(ch)
  if (HAND[ch]) {
    const bits = HAND[ch].join('').split('').map((c) => c === '1')
    _glyphs.set(ch, bits)
    return bits
  }
  const c = canvas(50, 70)
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 50, 70)
  g.fillStyle = '#fff'
  g.font = `bold 76px ${FONTS.mono}`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillText(ch, 25, 66)
  const d = g.getImageData(0, 0, 50, 70).data
  const bits = []
  for (let r = 0; r < 7; r++)
    for (let q = 0; q < 5; q++) {
      let s = 0
      for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < 10; xx++) s += d[((r * 10 + yy) * 50 + q * 10 + xx) * 4]
      bits.push(s / (100 * 255) > 0.33)
    }
  _glyphs.set(ch, bits)
  return bits
}
// rows of text as a 5x7 dot-matrix character LCD
export function lcdCanvas(rows, cols, { dot = 5, on = '#162008', off = 'rgba(22,32,8,0.10)', bg = '#b9d43a', glowBg = true } = {}) {
  const cw = 6 * dot
  const ch = 9 * dot
  const c = canvas(cols * cw + dot, rows.length * ch + dot)
  const g = c.getContext('2d')
  if (glowBg) {
    const grad = g.createLinearGradient(0, 0, 0, c.height)
    grad.addColorStop(0, bg)
    grad.addColorStop(1, '#a4c22c')
    g.fillStyle = grad
  } else g.fillStyle = bg
  g.fillRect(0, 0, c.width, c.height)
  rows.forEach((line, r) => {
    for (let i = 0; i < cols; i++) {
      const bits = glyph(line[i] || ' ')
      for (let k = 0; k < 35; k++) {
        const x = dot + i * cw + (k % 5) * dot
        const y = dot + r * ch + Math.floor(k / 5) * dot
        g.fillStyle = bits[k] ? on : off
        g.fillRect(x, y, dot * 0.86, dot * 0.86)
      }
    }
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// seven-segment digits (lit segments bright, unlit ghosted)
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '', G: 'acdef', P: 'abefg', '%': '' }
export function sevenSeg(str, { w = 90, h = 150, on = '#ff3045', off = 'rgba(255,40,60,0.09)', bg = '#120708' } = {}) {
  const n = str.length
  const c = canvas(n * w + 30, h + 30)
  const g = c.getContext('2d')
  g.fillStyle = bg
  g.fillRect(0, 0, c.width, c.height)
  const t = 14
  const seg = (x, y, s, lit) => {
    g.fillStyle = lit ? on : off
    const W = w - 26
    const H = (h - 3 * t) / 2
    const k = 0.1 // italic slant
    const P = {
      a: [x + t, y, W - t, t],
      d: [x + t, y + 2 * H + 2 * t, W - t, t],
      g: [x + t, y + H + t, W - t, t],
      f: [x, y + t, t, H],
      b: [x + W, y + t, t, H],
      e: [x, y + H + 2 * t, t, H],
      c: [x + W, y + H + 2 * t, t, H],
    }[s]
    g.save()
    g.transform(1, 0, -k, 1, k * (y + h), 0)
    g.beginPath()
    g.roundRect(P[0], P[1], P[2], P[3], t / 2)
    g.fill()
    g.restore()
  }
  for (let i = 0; i < n; i++) {
    const chr = str[i]
    const x = 18 + i * w
    const y = 15
    if (chr === '%') {
      g.fillStyle = on
      g.font = `bold ${h * 0.8}px ${FONTS.laser}`
      g.textBaseline = 'top'
      g.fillText('%', x, y + h * 0.1)
      continue
    }
    for (const s of 'abcdefg') seg(x, y, s, (SEG[chr] || '').includes(s))
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ------------------------------------------------------------ materials, studio, bench
// Motherboard Town's materials (moved here from index.js so ?world=board shares
// them: world/board/kit.js). Same values as before.
export function materials(weave) {
  const phys = (o) => new THREE.MeshPhysicalMaterial(o)
  const std = (o) => new THREE.MeshStandardMaterial(o)
  const glow = (c, o = {}) => {
    const m = new THREE.MeshBasicMaterial({ color: c, ...o })
    m.userData.glow = true
    return m
  }
  const M = {
    maskG: phys({ color: '#18603b', map: weave, roughness: 0.55, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.6, specularIntensity: 0.6 }),
    maskGT: phys({ color: '#3f8c48', roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.26, envMapIntensity: 1 }),
    maskB: phys({ color: '#0c2c6a', map: weave, roughness: 0.66, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 0.35, specularIntensity: 0.35 }),
    maskBT: phys({ color: '#183f82', roughness: 0.6, clearcoat: 0.7, clearcoatRoughness: 0.1, envMapIntensity: 0.4, specularIntensity: 0.4 }),
    anod: std({ color: '#7d8a9c', metalness: 0.9, roughness: 0.32 }),
    maskK: phys({ color: '#121416', map: weave, roughness: 0.55, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
    gold: std({ color: '#e7b25a', metalness: 1, roughness: 0.22 }),
    goldDS: std({ color: '#e7b25a', metalness: 1, roughness: 0.25, side: THREE.DoubleSide }),
    brass: std({ color: '#cfa54e', metalness: 1, roughness: 0.38 }),
    solder: std({ color: '#d6d9de', metalness: 1, roughness: 0.12 }),
    tin: std({ color: '#b5b1a8', metalness: 1, roughness: 0.3 }),
    nickel: std({ color: '#b4b8bd', metalness: 1, roughness: 0.3 }),
    nickelBrushed: std({ color: '#c3c6ca', metalness: 1, roughness: 0.42 }),
    epoxy: std({ color: '#141518', roughness: 0.45 }),
    epoxyMid: std({ color: '#26282c', roughness: 0.7 }),
    substrate: std({ color: '#3b3a20', roughness: 0.55 }),
    plastic: std({ color: '#18181a', roughness: 0.42 }),
    cream: std({ color: '#d8cdb0', roughness: 0.55 }),
    ceramic: std({ color: '#c9a777', roughness: 0.6 }),
    ferrite: std({ color: '#3a3b3f', roughness: 0.9 }),
    sleeve: phys({ color: '#1a2140', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
    sleeveBand: phys({ color: '#9aa4b4', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
    alu: std({ color: '#c9ccd0', metalness: 1, roughness: 0.28 }),
    rubber: std({ color: '#2a2a2a', roughness: 0.9 }),
    silk: std({ color: '#c9cac0', roughness: 0.85 }),
    paper: std({ color: '#efe9dc', roughness: 0.9, side: THREE.DoubleSide }),
    dark: std({ color: '#050506', roughness: 1 }),
    hole: new THREE.MeshBasicMaterial({ color: '#020203' }),
    copper: phys({ color: '#c96f32', metalness: 1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
    kapton: phys({ color: '#e0901a', roughness: 0.22, transparent: true, opacity: 0.82, clearcoat: 1, side: THREE.DoubleSide }),
    mat: std({ color: '#ffffff', roughness: 0.95 }),
    flux: new THREE.MeshStandardMaterial({ color: '#c98a2a', roughness: 0.15, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    cable: phys({ color: '#3c4652', roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
    plug: phys({ color: '#d8e0e6', roughness: 0.08, transmission: 0, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }),
    lcdBezel: std({ color: '#8c9096', metalness: 1, roughness: 0.35 }),
    glass: phys({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false }),
    // emitters
    warm: glow(lin(3.4, 2.0, 0.85)),
    warmSoft: glow(lin(0.75, 0.42, 0.17)),
    window: glow(lin(2.2, 1.15, 0.42)),
    red: glow(lin(3.2, 0.12, 0.18)),
    redSoft: glow(lin(1.6, 0.06, 0.09)),
    amber: glow(lin(5, 2.0, 0.25)),
    green: glow(lin(0.6, 4.5, 0.9)),
    pulse: glow(lin(5, 4, 2.4)),
  }
  return M
}

// the macro studio the metal reflects: dark, one big warm softbox where the
// key comes from, a cool strip behind for the rim, a faint green bounce below
export function studio() {
  const s = new THREE.Scene()
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; void main(){ float h = normalize(vP).y;
        vec3 c = mix(vec3(0.05,0.09,0.06), vec3(0.06,0.065,0.075), smoothstep(-0.3, 0.1, h));
        c = mix(c, vec3(0.025,0.03,0.04), smoothstep(0.1, 0.9, h));
        gl_FragColor = vec4(c, 1.0); }`,
    }),
  )
  s.add(dome)
  const box = (col, w, h, dir) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }))
    const p = new THREE.Vector3(...dir).normalize().multiplyScalar(40)
    m.position.copy(p)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  box(lin(4.2, 3.4, 2.6), 34, 22, [-60, 120, 130])
  box(lin(0.9, 1.4, 2.4), 40, 6, [110, 95, -120])
  box(lin(1.2, 1.1, 1.0), 14, 14, [20, 90, 40])
  box(lin(0.9, 0.75, 0.6), 30, 8, [40, 20, 120])
  return s
}

// the bench under the board: a dark cutting mat, a 10 mm grid with 50 mm majors
// (one tile = 50 m = 50 mm)
export function cuttingMat() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#0a0d0f'
  g.fillRect(0, 0, S, S)
  g.fillStyle = 'rgba(120,150,160,0.10)'
  for (let i = 1; i < 5; i++) {
    g.fillRect((i * S) / 5 - 1, 0, 2, S)
    g.fillRect(0, (i * S) / 5 - 1, S, 2)
  }
  g.fillStyle = 'rgba(150,180,190,0.22)'
  g.fillRect(0, 0, 4, S)
  g.fillRect(0, 0, S, 4)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}
