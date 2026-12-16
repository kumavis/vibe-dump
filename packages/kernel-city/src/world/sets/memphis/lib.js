// Pop Memphis: small kit for building the take. Everything static is pushed into
// a Kit under a material key and merged into one mesh per key at the end, so
// the whole diorama is a few dozen draw calls. Patterned materials get world
// box-projected UVs so terrazzo, grids and squiggles keep one scale everywhere.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// ---------- palette ----------
export const C = {
  ink: '#161616',
  paper: '#fbf8f1',
  cream: '#f4ead6',
  pink: '#ff8fc0',
  blush: '#ffc4dc',
  mint: '#73dcbc',
  teal: '#12a99a',
  sky: '#76c3ff',
  cobalt: '#2848d8',
  yellow: '#ffcf1a',
  lilac: '#b39bff',
  peach: '#ffb072',
  lime: '#bfe35a',
  // the one reserved accent: deleted / error / privilege
  alarm: '#f2101c',
}

// seeded hash (no Math.random anywhere)
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const FONT = "'Futura', 'Avenir Next', 'Century Gothic', 'Helvetica Neue', Arial, sans-serif"
export const MONO = "'Menlo', 'SF Mono', 'Monaco', 'Courier New', monospace"

// ---------- canvas patterns ----------
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
function tex(c, rep = true) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

export function terrazzo(base, chips, seed = 1, n = 260, k = 1) {
  const [c, g] = canvas(512, 512)
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(seed * 1000 + i * 7.13 + k)
    const x = h(1) * 512
    const y = h(2) * 512
    const r = (2.5 + h(3) * h(3) * 14) * k
    g.fillStyle = chips[Math.floor(h(4) * chips.length)]
    const sides = 3 + Math.floor(h(5) * 3)
    const a0 = h(6) * 6.28
    // draw at wrapped positions so the tile is seamless
    for (const ox of [-512, 0, 512])
      for (const oy of [-512, 0, 512]) {
        if (x + ox < -30 || x + ox > 542 || y + oy < -30 || y + oy > 542) continue
        g.beginPath()
        for (let k = 0; k < sides; k++) {
          const a = a0 + (k / sides) * 6.28
          const rr = r * (0.6 + 0.4 * h(10 + k))
          g.lineTo(x + ox + Math.cos(a) * rr, y + oy + Math.sin(a) * rr)
        }
        g.closePath()
        g.fill()
      }
  }
  return tex(c)
}

export function gridTex(bg, line, cells = 4, lw = 5) {
  const [c, g] = canvas(256, 256)
  g.fillStyle = bg
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = line
  const s = 256 / cells
  for (let i = 0; i < cells; i++) {
    g.fillRect(i * s - lw / 2, 0, lw, 256)
    g.fillRect(0, i * s - lw / 2, 256, lw)
  }
  g.fillRect(256 - lw / 2, 0, lw, 256)
  g.fillRect(0, 256 - lw / 2, 256, lw)
  return tex(c)
}

export function stripeTex(a, b, n = 4, diag = true) {
  const [c, g] = canvas(256, 256)
  g.fillStyle = a
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = b
  const s = 256 / n
  for (let i = -n; i < 2 * n; i++) {
    g.beginPath()
    if (diag) {
      g.moveTo(i * s, 0)
      g.lineTo(i * s + s / 2, 0)
      g.lineTo(i * s + s / 2 + 256, 256)
      g.lineTo(i * s + 256, 256)
    } else {
      g.rect(i * s, 0, s / 2, 256)
    }
    g.fill()
  }
  return tex(c)
}

export function dotsTex(bg, dot, n = 4, r = 0.18) {
  const [c, g] = canvas(256, 256)
  g.fillStyle = bg
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = dot
  const s = 256 / n
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      g.beginPath()
      g.arc((i + 0.5 + (j % 2) * 0.5) * s, (j + 0.5) * s, s * r, 0, 6.29)
      g.arc((i + 0.5 + (j % 2) * 0.5) * s - 256, (j + 0.5) * s, s * r, 0, 6.29)
      g.fill()
    }
  return tex(c)
}

export function squiggleTex(bg, ink, seed = 3, rows = 4, lw = 7, extra = null) {
  const [c, g] = canvas(512, 512)
  g.fillStyle = bg
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = ink
  g.lineWidth = lw
  g.lineCap = 'round'
  const s = 512 / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < rows; i++) {
      const h = (k) => hash(seed * 77 + j * 13 + i * 3.7 + k)
      const cx = (i + 0.5) * s + (h(1) - 0.5) * s * 0.3
      const cy = (j + 0.5) * s + (h(2) - 0.5) * s * 0.3
      const a = h(3) * 3.14
      const L = s * 0.55
      g.save()
      g.translate(cx, cy)
      g.rotate(a)
      g.beginPath()
      for (let k = 0; k <= 24; k++) {
        const x = -L / 2 + (k / 24) * L
        g.lineTo(x, Math.sin((k / 24) * Math.PI * 3) * s * 0.08)
      }
      g.stroke()
      g.restore()
      if (extra) {
        g.fillStyle = extra
        g.beginPath()
        g.arc(cx + s * 0.38, cy - s * 0.3, s * 0.06, 0, 6.29)
        g.fill()
      }
    }
  return tex(c)
}

export function waterTex() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#5fd6e6'
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = '#e9fdff'
  g.lineWidth = 9
  g.lineCap = 'round'
  for (let j = 0; j < 8; j++) {
    const y0 = j * 64 + 20
    const off = (j % 2) * 64
    for (let i = -1; i < 4; i++) {
      g.beginPath()
      for (let k = 0; k <= 16; k++) {
        const x = off + i * 128 + (k / 16) * 80
        g.lineTo(x, y0 + Math.sin((k / 16) * Math.PI * 2) * 8)
      }
      g.stroke()
    }
  }
  return tex(c)
}

// ---------- the kit ----------
export class Kit {
  constructor() {
    this.mats = new Map() // key -> { material, uv }
    this.geos = new Map()
    this.edgeKeys = new Set()
  }
  mat(key, material, { uv = 0, edges = true } = {}) {
    this.mats.set(key, { material, uv })
    if (edges) this.edgeKeys.add(key)
    return material
  }
  // geo is consumed. t = { p:[x,y,z], r:[x,y,z], s:[x,y,z] | number }
  add(key, geo, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    if (!this.mats.has(key)) throw new Error('no material ' + key)
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ')),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
    )
    return this.addM(key, geo, m)
  }
  addM(key, geo, m) {
    let g = geo.index ? geo.toNonIndexed() : geo
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a)
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
    g.applyMatrix4(m)
    const uvs = this.mats.get(key).uv
    if (uvs) worldUV(g, uvs)
    if (!this.geos.has(key)) this.geos.set(key, [])
    this.geos.get(key).push(g)
    return g
  }
  build(root, { edges = true, edgeColor = C.ink } = {}) {
    const edgeGeos = []
    const out = {}
    for (const [key, list] of this.geos) {
      const merged = mergeGeometries(list, false)
      const { material } = this.mats.get(key)
      const mesh = new THREE.Mesh(merged, material)
      mesh.castShadow = !material.userData.noCast
      mesh.receiveShadow = true
      mesh.name = key
      root.add(mesh)
      out[key] = mesh
      if (edges && this.edgeKeys.has(key)) edgeGeos.push(new THREE.EdgesGeometry(merged, 28))
    }
    if (edgeGeos.length) {
      const eg = mergeGeometries(edgeGeos, false)
      const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: edgeColor }))
      lines.name = 'edges'
      root.add(lines)
      out.edges = lines
    }
    return out
  }
}

// box projection: u,v from the two axes the normal is least aligned with
export function worldUV(g, scale) {
  const p = g.attributes.position
  const n = g.attributes.normal
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i))
    const ay = Math.abs(n.getY(i))
    const az = Math.abs(n.getZ(i))
    let u, v
    if (ay >= ax && ay >= az) {
      u = p.getX(i)
      v = -p.getZ(i)
    } else if (ax >= az) {
      u = p.getZ(i) * Math.sign(n.getX(i) || 1) * -1
      v = p.getY(i)
    } else {
      u = p.getX(i) * Math.sign(n.getZ(i) || 1)
      v = p.getY(i)
    }
    uv.setXY(i, u / scale, v / scale)
  }
  uv.needsUpdate = true
}

// ---------- shapes (all built with their base at y=0) ----------
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0)
export const cyl = (rt, rb, h, seg = 32, open = false, t0 = 0, tl = Math.PI * 2) =>
  new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, t0, tl).translate(0, h / 2, 0)
export const cone = (r, h, seg = 32) => new THREE.ConeGeometry(r, h, seg).translate(0, h / 2, 0)
export const sphere = (r, seg = 24) => new THREE.SphereGeometry(r, seg, Math.max(8, seg >> 1))

function extrude(shape, depth) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 })
  g.translate(0, 0, -depth / 2)
  return g
}
// an arch: w wide, h tall to the crown, opening ow wide, d deep; faces +z
export function arch(w, h, ow, d, legH = null) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, h)
  s.lineTo(-w / 2, h)
  s.lineTo(-w / 2, 0)
  const r = ow / 2
  const lh = legH ?? h - r - Math.min(1, h * 0.12)
  const hole = new THREE.Path()
  hole.moveTo(-r, 0)
  hole.lineTo(-r, lh)
  hole.absarc(0, lh, r, Math.PI, 0, true)
  hole.lineTo(r, 0)
  hole.lineTo(-r, 0)
  s.holes.push(hole)
  return extrude(s, d)
}
// a round-topped arch slab with the round top (rainbow): outer r, inner r
export function rainbow(R, r, d, seg = 32) {
  const s = new THREE.Shape()
  s.moveTo(R, 0)
  s.absarc(0, 0, R, 0, Math.PI, false)
  s.lineTo(-r, 0)
  s.absarc(0, 0, r, Math.PI, 0, true)
  s.lineTo(R, 0)
  return extrude(s, d)
}
// a wedge (right triangle prism): w along x, h up, d deep; the slope falls toward +x
export function wedge(w, h, d) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(-w / 2, h)
  s.lineTo(-w / 2, 0)
  return extrude(s, d)
}
// a gable prism (house roof): w wide, h tall, d deep, ridge along z
export function gable(w, h, d) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(0, h)
  s.lineTo(-w / 2, 0)
  return extrude(s, d)
}
// an extruded polygon from 2d points (x,y), depth along z, centred
export function poly(pts, d) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  return extrude(s, d)
}
// a zigzag (sawtooth) parapet strip: n teeth over width w
export function zigzag(w, h, d, n) {
  const pts = [[-w / 2, 0]]
  for (let i = 0; i < n; i++) {
    pts.push([-w / 2 + ((i + 0.5) / n) * w, h])
    pts.push([-w / 2 + ((i + 1) / n) * w, 0])
  }
  return poly(pts, d)
}
// a tube along a squiggle in the xy plane
export function squiggleTube(len, amp, waves, r, seg = 80) {
  const pts = []
  for (let i = 0; i <= seg; i++) {
    const u = i / seg
    pts.push(new THREE.Vector3(-len / 2 + u * len, Math.sin(u * Math.PI * 2 * waves) * amp, 0))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg * 2, r, 10, false)
}

// ---------- label atlas ----------
// One canvas, shelf-packed. label() draws a card and returns a plane geometry
// (w x h metres, facing +z) whose UVs point at it.
export class Atlas {
  constructor(size = 4096) {
    ;[this.c, this.g] = canvas(size, size)
    this.size = size
    this.x = 0
    this.y = 0
    this.rowH = 0
    this.tex = tex(this.c, false)
    this.tex.anisotropy = 8
    this.tex.generateMipmaps = true
  }
  alloc(pw, ph) {
    pw = Math.ceil(pw) + 4
    ph = Math.ceil(ph) + 4
    if (this.x + pw > this.size) {
      this.x = 0
      this.y += this.rowH
      this.rowH = 0
    }
    if (this.y + ph > this.size) throw new Error('atlas full')
    const r = { x: this.x + 2, y: this.y + 2, w: pw - 4, h: ph - 4 }
    this.x += pw
    this.rowH = Math.max(this.rowH, ph)
    return r
  }
  // draw(g, w, h) draws into a local box of w x h pixels
  card(wm, hm, ppm, draw) {
    const pw = Math.min(1400, Math.round(wm * ppm))
    const ph = Math.min(1400, Math.round(hm * ppm))
    const r = this.alloc(pw, ph)
    const g = this.g
    g.save()
    g.translate(r.x, r.y)
    g.beginPath()
    g.rect(0, 0, r.w, r.h)
    g.clip()
    draw(g, r.w, r.h)
    g.restore()
    const geo = new THREE.PlaneGeometry(wm, hm)
    const uv = geo.attributes.uv
    const S = this.size
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i)
      const v = uv.getY(i)
      uv.setXY(i, (r.x + u * r.w) / S, 1 - (r.y + (1 - v) * r.h) / S)
    }
    return geo
  }
  // a text card: lines = [{ t, size (0..1 of h), color?, font?, weight? }], or a string
  text(wm, hm, lines, { ppm = 96, bg = C.paper, fg = C.ink, border = 0, radius = 0, font = FONT, align = 'center', pad = 0.06, shape = 'rect' } = {}) {
    if (typeof lines === 'string') lines = [{ t: lines, size: 0.62 }]
    return this.card(wm, hm, ppm, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      if (bg) {
        g.fillStyle = bg
        g.beginPath()
        if (shape === 'circle') g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 6.29)
        else if (radius) g.roundRect(0, 0, w, h, radius * Math.min(w, h))
        else g.rect(0, 0, w, h)
        g.fill()
        if (border) {
          g.lineWidth = border * Math.min(w, h)
          g.strokeStyle = fg
          const b = g.lineWidth / 2
          g.beginPath()
          if (shape === 'circle') g.ellipse(w / 2, h / 2, w / 2 - b, h / 2 - b, 0, 0, 6.29)
          else if (radius) g.roundRect(b, b, w - 2 * b, h - 2 * b, radius * Math.min(w, h))
          else g.rect(b, b, w - 2 * b, h - 2 * b)
          g.stroke()
        }
      }
      const total = lines.reduce((a, l) => a + l.size, 0)
      let y = (h - total * h) / 2
      for (const l of lines) {
        const px = l.size * h
        let size = px * 0.82
        const f = (s) => `${l.weight || 800} ${s}px ${l.font || font}`
        g.font = f(size)
        const maxW = w * (1 - 2 * pad)
        while (g.measureText(l.t).width > maxW && size > 6) {
          size *= 0.94
          g.font = f(size)
        }
        g.fillStyle = l.color || fg
        g.textBaseline = 'middle'
        g.textAlign = l.align || align
        const x = (l.align || align) === 'left' ? w * pad : (l.align || align) === 'right' ? w * (1 - pad) : w / 2
        g.fillText(l.t, x, y + px / 2 + px * 0.04)
        y += px
      }
    })
  }
}

// a long strip texture of repeated text (for scrolling ticker tapes)
export function tapeTex(text, { w = 2048, h = 96, bg = C.paper, fg = C.ink, font = MONO, accent = null, accentWord = null } = {}) {
  const [c, g] = canvas(w, h)
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.font = `700 ${Math.round(h * 0.5)}px ${font}`
  g.textBaseline = 'middle'
  let x = 16
  while (x < w) {
    if (accentWord && text.includes(accentWord)) {
      const [a, b] = text.split(accentWord)
      g.fillStyle = fg
      g.fillText(a, x, h / 2)
      x += g.measureText(a).width
      g.fillStyle = accent
      g.fillText(accentWord, x, h / 2)
      x += g.measureText(accentWord).width
      g.fillStyle = fg
      g.fillText(b + '   ●   ', x, h / 2)
      x += g.measureText(b + '   ●   ').width
    } else {
      g.fillStyle = fg
      g.fillText(text + '   ●   ', x, h / 2)
      x += g.measureText(text + '   ●   ').width
    }
  }
  // perforation dots top and bottom
  g.fillStyle = 'rgba(0,0,0,0.18)'
  for (let i = 8; i < w; i += 24) {
    g.beginPath()
    g.arc(i, 7, 3, 0, 6.29)
    g.arc(i, h - 7, 3, 0, 6.29)
    g.fill()
  }
  const t = tex(c)
  t.wrapT = THREE.ClampToEdgeWrapping
  return t
}
