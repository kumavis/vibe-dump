// Procedural canvas textures for the `dig` set: the trench section (loess strata, a
// rammed-earth band, pit cuts, context tags), the trowelled trench floor, find tags,
// the scale bar / ranging pole bands and the planning sheet on the clipboard.
// All drawn at build time from a seeded rng — no downloads, no fonts beyond the system's.
import { THREE, rng } from '../../set-kit.js'

const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (c, { repeat = false, srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  return t
}
const hex = (c) => new THREE.Color(c)
const rgb = (c, k = 1) => {
  const x = hex(c)
  return `rgb(${Math.round(Math.min(255, x.r * 255 * k))},${Math.round(Math.min(255, x.g * 255 * k))},${Math.round(Math.min(255, x.b * 255 * k))})`
}

// the stratigraphy, bottom → top (mm above the trench floor), as dug at Anyang
export const STRATA = [
  { top: 280, color: '#a3814c', name: 'natural loess', ctx: '107', grain: 0.10, nodules: 1 },
  { top: 470, color: '#5a432e', name: 'Shang occupation', ctx: '106', grain: 0.16, charcoal: 1, sherds: 1 },
  { top: 800, color: '#8c6b40', name: 'rammed earth', ctx: '105', grain: 0.09, rammed: 1 },
  { top: 1030, color: '#74583a', name: 'silt', ctx: '103', grain: 0.12 },
  { top: 1220, color: '#4e3c29', name: 'plough soil', ctx: '102', grain: 0.15, roots: 1 },
  { top: 1300, color: '#2a2016', name: 'turf', ctx: '101', grain: 0.2, roots: 2 },
]

/**
 * A section-wall texture: W × H mm drawn at `pxPerMm`. `pits`: [{ x0, x1, top, bottom, ash }] in mm
 * (x from the left edge). `depth` = trench depth (mm). Returns { map, bump }.
 */
export function sectionTexture({ W, depth, pxPerMm = 0.42, seed = 'section', pits = [], tags = true, repeat = false }) {
  const r = rng(seed)
  const ST = STRATA.map((s) => ({ ...s, top: (s.top * depth) / 1300 }))
  const w = Math.round(W * pxPerMm), h = Math.round(depth * pxPerMm)
  const [c, g] = canvas(w, h)
  const Y = (mm) => h - mm * pxPerMm
  const X = (mm) => mm * pxPerMm
  // wavy layer boundaries
  const waves = ST.map(() => [r() * 6.28, r() * 6.28, 8 + r() * 14, 4 + r() * 8])
  const boundary = (i, xmm) => {
    if (i >= ST.length - 1) return ST[i].top
    const [p1, p2, a1, a2] = waves[i]
    return ST[i].top + a1 * Math.sin(xmm / 900 + p1) + a2 * Math.sin(xmm / 260 + p2)
  }
  // fill layers top-down so lower ones paint over
  for (let i = ST.length - 1; i >= 0; i--) {
    g.fillStyle = ST[i].color
    g.beginPath()
    g.moveTo(0, h)
    for (let x = 0; x <= W; x += 40) g.lineTo(X(x), Y(boundary(i, x)))
    g.lineTo(w, h)
    g.closePath()
    g.fill()
  }
  // rammed-earth laminations (hangtu): thin courses ~8 cm with pounder dimples
  const L = ST[2], lo = ST[1].top
  for (let yy = lo + 70; yy < L.top - 20; yy += 70 + r() * 25) {
    g.strokeStyle = 'rgba(40,26,14,0.35)'
    g.lineWidth = Math.max(1, 2.5 * pxPerMm)
    g.beginPath()
    for (let x = 0; x <= W; x += 60) g.lineTo(X(x), Y(yy + 4 * Math.sin(x / 300 + yy)))
    g.stroke()
    g.fillStyle = 'rgba(255,228,170,0.10)'
    g.fillRect(0, Y(yy + 12), w, Math.max(1, 10 * pxPerMm))
    for (let x = r() * 120; x < W; x += 90 + r() * 80) {
      g.strokeStyle = 'rgba(40,26,14,0.28)'
      g.beginPath()
      g.arc(X(x), Y(yy) - 2, Math.max(2, 22 * pxPerMm), 0.15 * Math.PI, 0.85 * Math.PI)
      g.stroke()
    }
  }
  // pits cut through the layers: a U-shaped cut with darker, mottled fill and an ash lens;
  // the cut line is scored with a trowel point, as excavators do
  for (const p of pits) {
    const cxm = (p.x0 + p.x1) / 2, hw = (p.x1 - p.x0) / 2
    const path = () => {
      g.beginPath()
      g.moveTo(X(p.x0 - 30), Y(p.top))
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI * (k / 24)
        const xm = cxm - Math.cos(a) * hw
        const ym = p.top - (p.top - p.bottom) * Math.pow(Math.sin(a), 0.55)
        g.lineTo(X(xm), Y(ym))
      }
      g.lineTo(X(p.x1 + 30), Y(p.top))
      g.closePath()
    }
    path()
    g.fillStyle = '#4a3a2a'
    g.fill()
    g.save()
    path()
    g.clip()
    for (let k = 0; k < 220; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(25,18,12,0.35)' : 'rgba(150,120,80,0.22)'
      g.beginPath()
      g.ellipse(X(p.x0 + r() * (p.x1 - p.x0)), Y(p.bottom + r() * (p.top - p.bottom)), 3 + r() * 9, 2 + r() * 5, 0, 0, 6.28)
      g.fill()
    }
    if (p.ash) {
      g.fillStyle = 'rgba(120,116,108,0.75)'
      g.beginPath()
      g.ellipse(X(cxm), Y(p.bottom + (p.top - p.bottom) * 0.35), X(hw * 0.7), Math.max(2, 16 * pxPerMm), 0, 0, 6.28)
      g.fill()
    }
    g.restore()
    path()
    g.strokeStyle = 'rgba(22,14,8,0.9)'
    g.lineWidth = Math.max(1.5, 4 * pxPerMm)
    g.stroke()
  }
  // inclusions: calcium nodules, charcoal flecks, sherds, bone, roots
  for (let i = 0; i < ST.length; i++) {
    const S = ST[i], bot = i ? ST[i - 1].top : 0
    const n = Math.round((W / 1000) * (S.top - bot) * 0.25)
    for (let k = 0; k < n; k++) {
      const x = r() * W, y = bot + r() * (S.top - bot)
      if (S.nodules && r() < 0.5) { g.fillStyle = 'rgba(235,220,190,0.55)'; g.fillRect(X(x), Y(y), 2 + r() * 3, 2 + r() * 2) }
      if (S.charcoal && r() < 0.6) { g.fillStyle = 'rgba(10,8,6,0.8)'; g.fillRect(X(x), Y(y), 1 + r() * 3, 1 + r() * 2) }
      if (S.sherds && r() < 0.06) {
        g.fillStyle = r() < 0.5 ? '#6d5e52' : '#8a5b3c'
        g.save(); g.translate(X(x), Y(y)); g.rotate((r() - 0.5) * 0.6)
        g.fillRect(-6, -1.5, 9 + r() * 8, 3); g.restore()
      }
      if (S.sherds && r() < 0.03) { g.fillStyle = 'rgba(225,215,190,0.9)'; g.fillRect(X(x), Y(y), 7 + r() * 6, 2) } // bone
      if (S.roots && r() < 0.25 * S.roots) {
        g.strokeStyle = 'rgba(20,14,8,0.55)'
        g.lineWidth = 1
        g.beginPath(); g.moveTo(X(x), Y(y))
        let xx = x, yy = y
        for (let s = 0; s < 6; s++) { xx += (r() - 0.5) * 60; yy -= 20 + r() * 40; g.lineTo(X(xx), Y(yy)) }
        g.stroke()
      }
    }
  }
  // trowel scrape marks: faint vertical strokes all over (the section has been cleaned)
  for (let k = 0; k < (W / 1000) * 120; k++) {
    const x = r() * w, y0 = r() * h, len = 10 + r() * 40
    g.strokeStyle = r() < 0.5 ? 'rgba(255,240,210,0.05)' : 'rgba(0,0,0,0.06)'
    g.lineWidth = 2 + r() * 4
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 6, y0 + len); g.stroke()
  }
  // grain
  const img = g.getImageData(0, 0, w, h), D = img.data
  for (let i = 0; i < D.length; i += 4) {
    const n = (r() - 0.5) * 34
    D[i] += n; D[i + 1] += n * 0.92; D[i + 2] += n * 0.8
  }
  g.putImageData(img, 0, 0)
  // context tags: little white labels nailed to each layer near the left end
  const tagList = []
  if (tags) {
    for (let i = 0; i < ST.length - 1; i++) {
      const bot = i ? ST[i - 1].top : 0
      const xm = 260 + (i % 2) * 90, ym = (bot + ST[i].top) / 2
      const tw = 90 * pxPerMm, th = 55 * pxPerMm
      g.fillStyle = '#e8e2d2'
      g.fillRect(X(xm) - tw / 2, Y(ym) - th / 2, tw, th)
      g.fillStyle = '#1a1612'
      g.font = `bold ${Math.round(th * 0.6)}px sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(ST[i].ctx, X(xm), Y(ym) + 1)
      tagList.push([xm, ym])
    }
  }
  const map = tex(c, { repeat })
  // a grey copy for the bump map (darker = lower)
  const [c2, g2] = canvas(w, h)
  g2.filter = 'grayscale(1)'
  g2.drawImage(c, 0, 0)
  const bump = tex(c2, { repeat, srgb: false })
  return { map, bump, tags: tagList }
}

/** the trowelled trench floor, one tile = `size` mm */
export function floorTexture({ size = 2000, px = 1024, seed = 'floor' } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(px, px)
  const k = px / size
  g.fillStyle = '#93744a'
  g.fillRect(0, 0, px, px)
  // soft mottling
  for (let i = 0; i < 260; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(70,50,30,0.10)' : 'rgba(200,170,120,0.08)'
    g.beginPath(); g.ellipse(r() * px, r() * px, 20 + r() * 90, 15 + r() * 60, r() * 3, 0, 6.28); g.fill()
  }
  // a dark post-hole and a feature edge
  g.fillStyle = 'rgba(55,40,26,0.75)'
  g.beginPath(); g.ellipse(px * 0.72, px * 0.3, 120 * k, 110 * k, 0, 0, 6.28); g.fill()
  g.strokeStyle = 'rgba(30,20,12,0.7)'; g.lineWidth = 2
  g.stroke()
  // trowel arcs: overlapping crescent strokes
  for (let i = 0; i < 1400; i++) {
    const x = r() * px, y = r() * px, rad = (60 + r() * 60) * k
    g.strokeStyle = r() < 0.55 ? 'rgba(255,235,200,0.07)' : 'rgba(0,0,0,0.08)'
    g.lineWidth = 1 + r() * 2
    g.beginPath(); g.arc(x, y, rad, -0.4 + r(), 0.4 + r()); g.stroke()
  }
  // pebbles, nodules
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(225,205,165,0.5)' : 'rgba(30,22,14,0.55)'
    g.fillRect(r() * px, r() * px, 1 + r() * 3, 1 + r() * 3)
  }
  const img = g.getImageData(0, 0, px, px), D = img.data
  for (let i = 0; i < D.length; i += 4) {
    const n = (r() - 0.5) * 26
    D[i] += n; D[i + 1] += n * 0.92; D[i + 2] += n * 0.8
  }
  g.putImageData(img, 0, 0)
  return tex(c, { repeat: true })
}

/** a buff card find tag with a hand-written label */
export function tagTexture(line1, line2 = '') {
  const [c, g] = canvas(512, 256)
  g.fillStyle = '#d9cfb4'
  g.fillRect(0, 0, 512, 256)
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 250)
  g.fillStyle = '#6a5a40'
  g.beginPath(); g.arc(40, 128, 16, 0, 6.28); g.fill() // eyelet
  g.fillStyle = '#1b1f3a'
  g.textAlign = 'left'; g.textBaseline = 'middle'
  g.font = 'italic bold 64px "Bradley Hand", "Comic Sans MS", "Segoe Print", cursive'
  g.fillText(line1, 80, 100, 410)
  g.font = 'italic 40px "Bradley Hand", "Comic Sans MS", cursive'
  g.fillText(line2, 80, 186, 410)
  return tex(c)
}

/** alternating black / white bands along v (n bands); for the scale bar and ranging pole */
export function bandsTexture(n, a = '#111111', b = '#e8e4da') {
  const [c, g] = canvas(8, 64 * n)
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(0, i * 64, 8, 64) }
  const t = tex(c)
  t.magFilter = THREE.NearestFilter
  return t
}

/** the clipboard's planning sheet: graph paper, a sketch of a four-legged cauldron, a label */
export function planTexture() {
  const [c, g] = canvas(256, 352)
  g.fillStyle = '#e6e0cc'; g.fillRect(0, 0, 256, 352)
  g.strokeStyle = 'rgba(70,110,150,0.35)'; g.lineWidth = 1
  for (let x = 8; x < 256; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 352); g.stroke() }
  for (let y = 8; y < 352; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke() }
  g.strokeStyle = '#222'; g.lineWidth = 3
  g.strokeRect(58, 110, 140, 90) // body
  for (const x of [72, 108, 148, 184]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 262); g.stroke() }
  g.strokeRect(70, 78, 16, 32); g.strokeRect(170, 78, 16, 32) // handles
  g.beginPath(); g.arc(102, 145, 9, 0, 6.28); g.arc(154, 145, 9, 0, 6.28); g.stroke() // eyes
  g.fillStyle = '#222'; g.font = 'italic 22px cursive'; g.fillText('F1 — plan, 1:10', 40, 40)
  g.font = 'italic 16px cursive'; g.fillText('est. 830 kg (!)', 120, 300)
  return tex(c)
}
