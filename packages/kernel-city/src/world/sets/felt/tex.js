// Felt & Thread: every texture is drawn on a canvas at load, from a seeded
// generator (no Math.random): felt fibre, quilt prints, cross-stitch lettering
// on aida cloth, sashiko denim for the sea, craft-stick wood, yarn ply, and the
// ring-buffer ribbon.
import * as THREE from 'three'

export function mulberry(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const SANS = '"Verdana", "Avenir Next", "Helvetica Neue", Arial, sans-serif'
export const MONO = '"Menlo", "Courier New", monospace'

const cv = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const tex = (c, { repeat = false, srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

// draw fn at (x,y) and at the wrapped copies when near an edge (tileable)
function wrapped(size, x, y, m, fn) {
  const xs = [x]
  const ys = [y]
  if (x < m) xs.push(x + size)
  if (x > size - m) xs.push(x - size)
  if (y < m) ys.push(y + size)
  if (y > size - m) ys.push(y - size)
  for (const X of xs) for (const Y of ys) fn(X, Y)
}

// ------------------------------------------------------------ felt fibre
// near-white so the vertex colour carries the hue; fibres + mottling
export function fibreTexture(size = 512, seed = 11) {
  const c = cv(size, size)
  const g = c.getContext('2d')
  const r = mulberry(seed)
  g.fillStyle = 'rgb(232,232,232)'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) {
    const x = r() * size
    const y = r() * size
    const rad = 8 + r() * 46
    const v = Math.round(205 + r() * 50)
    wrapped(size, x, y, rad, (X, Y) => {
      const gr = g.createRadialGradient(X, Y, 0, X, Y, rad)
      gr.addColorStop(0, `rgba(${v},${v},${v},0.28)`)
      gr.addColorStop(1, `rgba(${v},${v},${v},0)`)
      g.fillStyle = gr
      g.fillRect(X - rad, Y - rad, rad * 2, rad * 2)
    })
  }
  g.lineCap = 'round'
  for (let i = 0; i < 30000; i++) {
    const x = r() * size
    const y = r() * size
    const a = r() * Math.PI * 2
    const L = 2 + r() * 10
    const bend = (r() - 0.5) * L * 0.8
    const lite = r() < 0.55
    g.strokeStyle = lite ? `rgba(255,255,255,${0.1 + r() * 0.28})` : `rgba(70,70,70,${0.06 + r() * 0.16})`
    g.lineWidth = 0.45 + r() * 0.8
    const dx = Math.cos(a) * L
    const dy = Math.sin(a) * L
    wrapped(size, x, y, 14, (X, Y) => {
      g.beginPath()
      g.moveTo(X, Y)
      g.quadraticCurveTo(X + dx / 2 - dy * bend * 0.05, Y + dy / 2 + dx * bend * 0.05, X + dx, Y + dy)
      g.stroke()
    })
  }
  return tex(c, { repeat: true })
}

// ------------------------------------------------------------ quilt prints atlas (4x4 tiles)
export const PRINT = {
  gingham: 0, dots: 1, floral: 2, stars: 3, sprig: 4, ticking: 5, wool: 6, lilac: 7,
  kNavyDot: 8, kTealGing: 9, kHerring: 10, kTealHatch: 11, kPinstripe: 12, kFloral: 13, kSlate: 14, kPlum: 15,
}
export function printsAtlas(seed = 5) {
  const T = 256
  const c = cv(T * 4, T * 4)
  const g = c.getContext('2d')
  const r = mulberry(seed)
  const tile = (i, fn) => {
    const x = (i % 4) * T
    const y = Math.floor(i / 4) * T
    g.save()
    g.beginPath()
    g.rect(x, y, T, T)
    g.clip()
    g.translate(x, y)
    fn()
    // a whisper of fibre over every print
    for (let k = 0; k < 2600; k++) {
      const px = r() * T
      const py = r() * T
      const a = r() * 6.28
      const L = 2 + r() * 6
      g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)'
      g.lineWidth = 0.6
      g.beginPath()
      g.moveTo(px, py)
      g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L)
      g.stroke()
    }
    g.restore()
  }
  const fill = (col) => {
    g.fillStyle = col
    g.fillRect(0, 0, T, T)
  }
  const dots = (bg, fg, n, rad, jitter = 0) => {
    fill(bg)
    g.fillStyle = fg
    const s = T / n
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const ox = (j % 2) * s * 0.5
        g.beginPath()
        g.arc(i * s + s / 2 + ox + (r() - 0.5) * jitter, j * s + s / 2 + (r() - 0.5) * jitter, rad, 0, 7)
        g.fill()
      }
  }
  const ging = (bg, fg, n) => {
    fill(bg)
    g.fillStyle = fg
    const s = T / n
    for (let i = 0; i < n; i += 2) {
      g.globalAlpha = 0.5
      g.fillRect(i * s, 0, s, T)
      g.fillRect(0, i * s, T, s)
    }
    g.globalAlpha = 1
  }
  const flowers = (bg, petal, centre, leaf, n) => {
    fill(bg)
    for (let k = 0; k < n; k++) {
      const x = r() * T
      const y = r() * T
      const s = 5 + r() * 4
      g.fillStyle = leaf
      g.beginPath()
      g.ellipse(x + s * 1.2, y + s * 0.8, s * 0.9, s * 0.4, 0.6, 0, 7)
      g.fill()
      g.fillStyle = petal
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * 6.28
        g.beginPath()
        g.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.5, 0, 7)
        g.fill()
      }
      g.fillStyle = centre
      g.beginPath()
      g.arc(x, y, s * 0.35, 0, 7)
      g.fill()
    }
  }
  const stripes = (bg, fg, w, gap, vertical = true) => {
    fill(bg)
    g.fillStyle = fg
    for (let i = 0; i < T; i += gap) vertical ? g.fillRect(i, 0, w, T) : g.fillRect(0, i, T, w)
  }
  tile(0, () => ging('#EEE6CF', '#8FAE7E', 16))
  tile(1, () => dots('#F1E4C2', '#D99A2B', 8, 6))
  tile(2, () => flowers('#D8A0A0', '#F6E9DC', '#E2B33F', '#7E9B6B', 46))
  tile(3, () => {
    fill('#A9C7DA')
    g.strokeStyle = '#F4F0E6'
    g.lineWidth = 3
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = i * 32 + 16 + (j % 2) * 16
        const y = j * 32 + 16
        g.beginPath()
        g.moveTo(x - 5, y - 5)
        g.lineTo(x + 5, y + 5)
        g.moveTo(x + 5, y - 5)
        g.lineTo(x - 5, y + 5)
        g.stroke()
      }
  })
  tile(4, () => flowers('#F2EAD8', '#C9796A', '#E8C25A', '#8FAE7E', 70))
  tile(5, () => stripes('#ECE3CC', '#9DB58E', 10, 32))
  tile(6, () => {
    fill('#D9A441')
    for (let k = 0; k < 900; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,0.25)' : 'rgba(120,70,10,0.18)'
      g.fillRect(r() * T, r() * T, 2, 2)
    }
  })
  tile(7, () => dots('#C9B6D6', '#F3EEF5', 10, 4))
  // kernel wools: deep, cool
  tile(8, () => dots('#2B3A5E', '#C9D3E6', 12, 2.6))
  tile(9, () => ging('#2C7D82', '#163F55', 12))
  tile(10, () => {
    fill('#4C5F7D')
    g.strokeStyle = 'rgba(20,30,50,0.45)'
    g.lineWidth = 3
    for (let x = -T; x < T * 2; x += 16)
      for (let y = 0; y < T; y += 32) {
        g.beginPath()
        g.moveTo(x + (y % 64 ? 8 : 0), y)
        g.lineTo(x + (y % 64 ? 0 : 8) + 8, y + 32)
        g.stroke()
      }
  })
  tile(11, () => {
    fill('#1F6670')
    g.strokeStyle = 'rgba(180,230,225,0.25)'
    g.lineWidth = 1.5
    for (let i = -T; i < T * 2; i += 20) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + T, T)
      g.moveTo(i + T, 0)
      g.lineTo(i, T)
      g.stroke()
    }
  })
  tile(12, () => stripes('#24304F', '#7E8DB0', 2, 22))
  tile(13, () => flowers('#2F5D6B', '#9FC9C4', '#E2B33F', '#1C3E4A', 50))
  tile(14, () => {
    fill('#5B6B86')
    for (let k = 0; k < 1400; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(220,230,245,0.18)' : 'rgba(10,20,40,0.2)'
      g.fillRect(r() * T, r() * T, 2, 2)
    }
  })
  tile(15, () => stripes('#4A3450', '#5F4566', 6, 12))
  const t = tex(c)
  return { tex: t, uv: (i) => {
    const pad = 6 / (T * 4)
    const u0 = (i % 4) / 4 + pad
    const v1 = 1 - Math.floor(i / 4) / 4 - pad
    return [u0, v1 - 0.25 + 2 * pad, u0 + 0.25 - 2 * pad, v1]
  } }
}

// ------------------------------------------------------------ label atlas (cross-stitch on aida)
export class LabelAtlas {
  constructor(size = 4096, height = 2048) {
    this.size = size
    this.H = height
    this.c = cv(size, height)
    this.g = this.c.getContext('2d')
    this.x = 0
    this.y = 0
    this.rowH = 0
    this.tex = tex(this.c)
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    if (this.x + w + 4 > this.size) {
      this.x = 0
      this.y += this.rowH + 4
      this.rowH = 0
    }
    if (this.y + h > this.H) throw new Error('label atlas full')
    const reg = { x: this.x, y: this.y, w, h }
    this.x += w + 4
    this.rowH = Math.max(this.rowH, h)
    const S = this.size
    const SH = this.H
    reg.uv = [reg.x / S, 1 - (reg.y + h) / SH, (reg.x + w) / S, 1 - reg.y / SH]
    reg.aspect = w / h
    return reg
  }
  draw(w, h, fn) {
    const reg = this.alloc(w, h)
    const g = this.g
    g.save()
    g.translate(reg.x, reg.y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    fn(g, w, h)
    g.restore()
    return reg
  }
  // text -> grid of cells -> X stitches on aida cloth
  stitch(text, { fg = '#2B2B3A', bg = '#F3EBDA', rows = 12, cell = 7, pad = 2, font = SANS, weight = 'bold', border = null, fg2 = null } = {}) {
    const lines = text.split('\n')
    const t = cv(16, 16).getContext('2d')
    t.font = `${weight} ${rows}px ${font}`
    const lw = Math.ceil(Math.max(...lines.map((l) => t.measureText(l).width))) + 2
    const lh = Math.round(rows * 1.18)
    const gw = lw
    const gh = lh * lines.length
    const tc = cv(gw, gh)
    const tg = tc.getContext('2d')
    tg.font = `${weight} ${rows}px ${font}`
    tg.fillStyle = '#000'
    tg.textBaseline = 'middle'
    tg.textAlign = 'center'
    lines.forEach((l, i) => tg.fillText(l, gw / 2, lh * i + lh / 2 + 0.5))
    const data = tg.getImageData(0, 0, gw, gh).data
    const cols = gw + pad * 2
    const rws = gh + pad * 2
    return this.draw(cols * cell, rws * cell, (g, W, H) => {
      aida(g, W, H, bg, cell)
      for (let y = 0; y < gh; y++)
        for (let x = 0; x < gw; x++) {
          const a = data[(y * gw + x) * 4 + 3]
          if (a < 105) continue
          const li = Math.floor(y / lh)
          xStitch(g, (x + pad) * cell, (y + pad) * cell, cell, li > 0 && fg2 ? fg2 : fg)
        }
      if (border) runBorder(g, W, H, cell, border)
    })
  }
}

export function aida(g, W, H, bg, cell) {
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(0,0,0,0.13)'
  for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) g.fillRect(x - 0.7, y - 0.7, 1.4, 1.4)
  g.strokeStyle = 'rgba(255,255,255,0.18)'
  g.lineWidth = 1
  for (let y = cell / 2; y < H; y += cell) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(W, y)
    g.stroke()
  }
}

export function xStitch(g, x, y, s, col) {
  const m = s * 0.14
  g.lineCap = 'round'
  // under stroke, darker
  g.strokeStyle = shadeHex(col, 0.72)
  g.lineWidth = s * 0.36
  g.beginPath()
  g.moveTo(x + m, y + m)
  g.lineTo(x + s - m, y + s - m)
  g.stroke()
  g.strokeStyle = col
  g.beginPath()
  g.moveTo(x + m, y + s - m)
  g.lineTo(x + s - m, y + m)
  g.stroke()
  g.strokeStyle = 'rgba(255,255,255,0.28)'
  g.lineWidth = s * 0.1
  g.beginPath()
  g.moveTo(x + m + s * 0.08, y + s - m - s * 0.12)
  g.lineTo(x + s - m - s * 0.12, y + m + s * 0.08)
  g.stroke()
}

export function runBorder(g, W, H, cell, col) {
  g.strokeStyle = col
  g.lineWidth = cell * 0.4
  g.lineCap = 'round'
  g.setLineDash([cell * 1.2, cell * 0.8])
  const m = cell * 0.9
  g.strokeRect(m, m, W - 2 * m, H - 2 * m)
  g.setLineDash([])
}

export function shadeHex(hex, k) {
  const c = new THREE.Color(hex)
  return `rgb(${Math.round(c.r * 255 * k)},${Math.round(c.g * 255 * k)},${Math.round(c.b * 255 * k)})`
}

// ------------------------------------------------------------ denim sea with sashiko waves
export function denimTexture(seed = 3) {
  const S = 1024
  const r = mulberry(seed)
  // plain denim (twill + fades) on its own canvas, used as a fill pattern
  const dc = cv(S, S)
  const d = dc.getContext('2d')
  d.fillStyle = '#34507A'
  d.fillRect(0, 0, S, S)
  for (let i = -S; i < S * 2; i += 3) {
    d.strokeStyle = r() < 0.5 ? 'rgba(90,120,170,0.35)' : 'rgba(20,30,60,0.3)'
    d.lineWidth = 1.4
    d.beginPath()
    d.moveTo(i, 0)
    d.lineTo(i + S, S)
    d.stroke()
  }
  for (let k = 0; k < 60; k++) {
    const x = r() * S
    const y = r() * S
    const rad = 30 + r() * 120
    wrapped(S, x, y, rad, (X, Y) => {
      const gr = d.createRadialGradient(X, Y, 0, X, Y, rad)
      gr.addColorStop(0, 'rgba(150,175,210,0.16)')
      gr.addColorStop(1, 'rgba(150,175,210,0)')
      d.fillStyle = gr
      d.fillRect(X - rad, Y - rad, rad * 2, rad * 2)
    })
  }
  const c = cv(S, S)
  const g = c.getContext('2d')
  g.drawImage(dc, 0, 0)
  const pat = g.createPattern(dc, 'repeat')
  // seigaiha: each fan's upper half-disc is filled with denim first so later
  // rows hide the backs of earlier ones, then its rings are run-stitched
  g.lineCap = 'round'
  const R = 64
  for (let row = -4; row <= S / (R / 2) + 4; row++) {
    const y = row * (R / 2)
    const off = ((row % 2) + 2) % 2 ? R : 0
    for (let x = -R * 2 + off; x <= S + R * 2; x += R * 2) {
      g.fillStyle = pat
      g.beginPath()
      g.arc(x, y, R - 0.5, Math.PI, Math.PI * 2)
      g.closePath()
      g.fill()
      g.strokeStyle = 'rgba(246,240,226,0.92)'
      g.lineWidth = 3.4
      g.setLineDash([14, 6])
      for (const rr of [R * 0.9, R * 0.65, R * 0.4, R * 0.15]) {
        g.beginPath()
        g.arc(x, y, rr, Math.PI, Math.PI * 2)
        g.stroke()
      }
    }
  }
  g.setLineDash([])
  return tex(c, { repeat: true })
}

// ------------------------------------------------------------ craft-stick wood (near-white, tinted per vertex)
export function woodTexture(seed = 9) {
  const S = 256
  const c = cv(S, S)
  const g = c.getContext('2d')
  const r = mulberry(seed)
  g.fillStyle = '#e8e8e8'
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 120; i++) {
    const y = r() * S
    g.strokeStyle = r() < 0.6 ? `rgba(120,90,60,${0.08 + r() * 0.16})` : 'rgba(255,255,255,0.2)'
    g.lineWidth = 0.6 + r() * 2
    g.beginPath()
    for (let x = 0; x <= S; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2.5)
    g.stroke()
  }
  return tex(c, { repeat: true })
}

// ------------------------------------------------------------ yarn ply (twist) texture
export function plyTexture() {
  const W = 64
  const H = 64
  const c = cv(W, H)
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, W, H)
  for (let i = -H; i < W + H; i += 16) {
    const gr = g.createLinearGradient(i, 0, i + 16, 0)
    gr.addColorStop(0, 'rgba(0,0,0,0.32)')
    gr.addColorStop(0.5, 'rgba(255,255,255,0.0)')
    gr.addColorStop(1, 'rgba(0,0,0,0.32)')
    g.fillStyle = gr
    g.beginPath()
    g.moveTo(i, 0)
    g.lineTo(i + 16, 0)
    g.lineTo(i + 16 + H * 0.7, H)
    g.lineTo(i + H * 0.7, H)
    g.fill()
  }
  return tex(c, { repeat: true })
}

// ------------------------------------------------------------ wound thread (spools)
export function woundTexture(bands, seed = 4) {
  const W = 64
  const H = 1024
  const c = cv(W, H)
  const g = c.getContext('2d')
  const r = mulberry(seed)
  let y = 0
  for (const [col, frac] of bands) {
    const h = frac * H
    g.fillStyle = col
    g.fillRect(0, y, W, h + 1)
    y += h
  }
  for (let yy = 0; yy < H; yy += 2.2) {
    g.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.18)'
    g.lineWidth = 0.9
    g.beginPath()
    g.moveTo(0, yy)
    g.lineTo(W, yy + 1.2)
    g.stroke()
  }
  const t = tex(c)
  t.wrapS = THREE.RepeatWrapping
  return t
}

// ------------------------------------------------------------ the ring buffer ribbon: dmesg in cross stitch, a closed loop
export function ribbonTexture(text, { cell = 6, rows = 11 } = {}) {
  const t = cv(16, 16).getContext('2d')
  t.font = `bold ${rows}px ${MONO}`
  const gw = Math.ceil(t.measureText(text).width) + 4
  const gh = Math.round(rows * 1.25)
  const tc = cv(gw, gh)
  const tg = tc.getContext('2d')
  tg.font = `bold ${rows}px ${MONO}`
  tg.textBaseline = 'middle'
  tg.fillText(text, 2, gh / 2 + 0.5)
  const d = tg.getImageData(0, 0, gw, gh).data
  const pad = 3
  const W = gw * cell
  const H = (gh + pad * 2) * cell
  const c = cv(W, H)
  const g = c.getContext('2d')
  aida(g, W, H, '#F4ECD8', cell)
  // selvedge stripes
  g.fillStyle = '#2C7D82'
  g.fillRect(0, 0, W, cell * 1.1)
  g.fillRect(0, H - cell * 1.1, W, cell * 1.1)
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) if (d[(y * gw + x) * 4 + 3] > 105) xStitch(g, x * cell, (y + pad) * cell, cell, text[Math.floor(x / (gw / text.length))] === undefined ? '#24304F' : '#24304F')
  const tx = tex(c)
  tx.wrapS = THREE.RepeatWrapping
  return { tex: tx, aspect: W / H }
}
