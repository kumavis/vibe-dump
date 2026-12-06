// tomb — procedural canvas textures: rammed earth (tamping layers + pestle pocks), decayed
// timber planks, the lacquered coffin side, bone name-tags, the scratched inventory tally and a
// mottled bronze patina for the props. All drawn at build time from seeded generators.
import { THREE, rng } from '../../set-kit.js'

const canvas = (w, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (c, { repeat = true, srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  return t
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`

/** rammed earth: horizontal tamping layers 9–14 cm thick, darker seams, pestle pocks along each lift */
export function earthTexture(seed = 'earth', size = 512, { plain = false } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  // layer boundaries that tile vertically
  const raw = []
  let acc = 0
  while (acc < 1) {
    const h = 0.05 + r() * 0.028
    raw.push(h)
    acc += h
  }
  const k = 1 / acc
  // each boundary wanders a little (periodic in x so the texture tiles)
  const tops = [0]
  for (const h0 of raw) tops.push(tops[tops.length - 1] + h0 * k * size)
  const waves = tops.map((_, i) => (i === tops.length - 1 ? null : [1 + Math.floor(r() * 3), r() * 6.28, 2 + Math.floor(r() * 4), r() * 6.28, 1.5 + r() * 3.5]))
  waves[waves.length - 1] = waves[0]
  const bound = (i, x) => {
    const [f1, p1, f2, p2, a] = waves[i]
    const u = (x / size) * Math.PI * 2
    return tops[i] + a * (0.65 * Math.sin(f1 * u + p1) + 0.35 * Math.sin(f2 * u + p2))
  }
  for (let i = 0; i < raw.length; i++) {
    const y = tops[i], h = tops[i + 1] - tops[i]
    const L = plain ? 38 + r() * 4 : 31 + r() * 17, H = 32 + r() * 8, S = 16 + r() * 12
    const grd = g.createLinearGradient(0, y, 0, y + h)
    grd.addColorStop(0, hsl(H, S, L + 9))
    grd.addColorStop(0.18, hsl(H, S, L + 3))
    grd.addColorStop(0.75, hsl(H, S, L))
    grd.addColorStop(1, hsl(H, S - 3, L - 10))
    g.fillStyle = grd
    for (const dy of [-size, 0, size]) {
      g.beginPath()
      for (let x = 0; x <= size; x += 8) g.lineTo(x, bound(i, x) + dy)
      for (let x = size; x >= 0; x -= 8) g.lineTo(x, bound(i + 1, x) + dy + 1)
      g.closePath()
      g.fill()
      // the seam between lifts: faint, broken
      if (plain) continue
      g.strokeStyle = hsl(26, 30, 10, 0.7)
      g.lineWidth = 2.2
      g.beginPath()
      for (let x = 0; x <= size; x += 8) (Math.sin(x * 0.05 + i * 3) > -0.3 ? g.lineTo : g.moveTo).call(g, x, bound(i + 1, x) + dy)
      g.stroke()
    }
    // pestle pocks: shallow round dents in the top of each lift (tamping marks)
    const n = 10 + Math.floor(r() * 10)
    for (let j = 0; j < n; j++) {
      const px = r() * size, py = bound(i, px) + 2 + r() * h * 0.4, pr = 3 + r() * 4
      for (const dx of [-size, 0, size]) {
        g.fillStyle = hsl(26, 28, 14, 0.55)
        g.beginPath()
        g.ellipse(px + dx, py, pr * 1.3, pr * 0.8, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = hsl(36, 30, 62, 0.3)
        g.beginPath()
        g.ellipse(px + dx + 1, py + pr * 0.5, pr * 1.1, pr * 0.35, 0, 0, Math.PI)
        g.fill()
      }
    }
  }
  // grit
  for (let i = 0; i < size * size * 0.05; i++) {
    const v = r()
    g.fillStyle = v < 0.5 ? `rgba(20,12,6,${0.08 + r() * 0.12})` : `rgba(230,200,150,${0.04 + r() * 0.08})`
    g.fillRect(r() * size, r() * size, 1 + r() * 1.5, 1 + r() * 1.5)
  }
  // broad damp / clay mottling so the lifts don't read as planks
  for (let i = 0; i < 70; i++) {
    const x = r() * size, yy = r() * size, rr = 20 + r() * 70
    g.fillStyle = r() < 0.5 ? `rgba(40,28,18,${0.05 + r() * 0.07})` : `rgba(200,175,130,${0.03 + r() * 0.05})`
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      g.beginPath()
      g.ellipse(x + dx, yy + dy, rr * 1.6, rr * 0.7, 0, 0, Math.PI * 2)
      g.fill()
    }
  }
  // a few hairline cracks
  g.strokeStyle = 'rgba(15,9,4,0.45)'
  g.lineWidth = 1
  for (let i = 0; i < 5; i++) {
    let x = r() * size, yy = r() * size
    g.beginPath()
    g.moveTo(x, yy)
    for (let s = 0; s < 8; s++) {
      x += (r() - 0.5) * 14
      yy += 6 + r() * 10
      g.lineTo(x, yy)
    }
    g.stroke()
  }
  return tex(c)
}

/** decayed timber: horizontal squared planks with grain, butt joints and seams */
export function timberTexture(seed = 'timber', size = 512) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  const planks = 7
  const ph = size / planks
  for (let p = 0; p < planks; p++) {
    const y = p * ph
    const L = 17 + r() * 8
    g.fillStyle = hsl(24 + r() * 6, 32, L)
    g.fillRect(0, y, size, ph)
    // grain
    for (let i = 0; i < 26; i++) {
      const gy = y + r() * ph
      g.strokeStyle = r() < 0.5 ? `rgba(10,5,2,${0.15 + r() * 0.2})` : `rgba(160,110,70,${0.06 + r() * 0.08})`
      g.lineWidth = 0.6 + r() * 1.2
      g.beginPath()
      g.moveTo(0, gy)
      for (let x = 0; x <= size; x += 32) g.lineTo(x, gy + Math.sin(x * 0.02 + i) * 1.5 + (r() - 0.5))
      g.stroke()
    }
    // seam
    g.fillStyle = 'rgba(5,3,1,0.85)'
    g.fillRect(0, y, size, 2.5)
    // butt joint
    const bx = r() * size
    g.fillRect(bx, y, 2.5, ph)
    // a trace of red lacquer / cinnabar on some planks
    if (r() < 0.35) {
      g.fillStyle = `rgba(120,30,18,${0.25 + r() * 0.2})`
      g.fillRect(r() * size, y + ph * 0.2, 30 + r() * 80, ph * (0.2 + r() * 0.5))
    }
  }
  return tex(c)
}

// --- archaic glyphs (oracle-bone flavoured), as polylines in a unit box ---------------
const ellipse = (cx, cy, rx, ry, n = 14) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)])
export const GLYPHS = {
  // 母 — a kneeling woman, arms folded, two dots
  mu: { lines: [[[0.58, 0.06], [0.42, 0.3], [0.34, 0.52], [0.38, 0.7], [0.74, 0.9]], [[0.38, 0.7], [0.28, 0.94]], [[0.16, 0.34], [0.84, 0.6]], [[0.24, 0.64], [0.76, 0.28]]], dots: [[0.5, 0.4], [0.56, 0.55]] },
  // 戊 — a broad axe on its shaft
  wu: { lines: [[[0.56, 0.04], [0.56, 0.96]], [[0.56, 0.28], [0.32, 0.3], [0.16, 0.5], [0.32, 0.7], [0.56, 0.72]], [[0.56, 0.12], [0.82, 0.05]], [[0.56, 0.42], [0.86, 0.36]]] },
  gu: { lines: [[[0.28, 0.05], [0.72, 0.05]], [[0.28, 0.05], [0.44, 0.4], [0.44, 0.62], [0.32, 0.95]], [[0.72, 0.05], [0.56, 0.4], [0.56, 0.62], [0.68, 0.95]], [[0.32, 0.95], [0.68, 0.95]]] },
  jue: { lines: [[[0.25, 0.28], [0.3, 0.6], [0.7, 0.6], [0.75, 0.28]], [[0.25, 0.28], [0.06, 0.2]], [[0.75, 0.28], [0.9, 0.24]], [[0.4, 0.28], [0.4, 0.1]], [[0.6, 0.28], [0.6, 0.1]], [[0.33, 0.6], [0.2, 0.95]], [[0.5, 0.6], [0.5, 0.95]], [[0.67, 0.6], [0.8, 0.95]]] },
  bei: { lines: [ellipse(0.5, 0.5, 0.3, 0.42), [[0.5, 0.16], [0.5, 0.84]], [[0.42, 0.3], [0.5, 0.3]], [[0.42, 0.45], [0.5, 0.45]], [[0.42, 0.6], [0.5, 0.6]], [[0.58, 0.38], [0.5, 0.38]], [[0.58, 0.53], [0.5, 0.53]], [[0.58, 0.68], [0.5, 0.68]]] },
  ding: { lines: [[[0.18, 0.3], [0.24, 0.62], [0.76, 0.62], [0.82, 0.3], [0.18, 0.3]], [[0.3, 0.3], [0.3, 0.1]], [[0.7, 0.3], [0.7, 0.1]], [[0.3, 0.62], [0.26, 0.94]], [[0.7, 0.62], [0.74, 0.94]], [[0.44, 0.44], [0.56, 0.44]]] },
  yi: { lines: [[[0.12, 0.36], [0.5, 0.1], [0.88, 0.36]], [[0.22, 0.36], [0.22, 0.92], [0.78, 0.92], [0.78, 0.36]], [[0.5, 0.1], [0.5, 0.0]], [[0.5, 0.36], [0.5, 0.92]]] },
  bi: { lines: [ellipse(0.5, 0.5, 0.42, 0.42, 18), ellipse(0.5, 0.5, 0.14, 0.14, 10)] },
}
export function drawGlyph(g, name, x, y, s, { color = '#000', width = 2, jitter = null } = {}) {
  const G = GLYPHS[name]
  g.strokeStyle = color
  g.fillStyle = color
  g.lineWidth = width
  g.lineCap = g.lineJoin = 'round'
  for (const line of G.lines) {
    g.beginPath()
    line.forEach(([u, v], i) => {
      const jx = jitter ? (jitter() - 0.5) * s * 0.03 : 0, jy = jitter ? (jitter() - 0.5) * s * 0.03 : 0
      i ? g.lineTo(x + u * s + jx, y + v * s + jy) : g.moveTo(x + u * s + jx, y + v * s + jy)
    })
    g.stroke()
  }
  for (const [u, v] of G.dots || []) {
    g.beginPath()
    g.arc(x + u * s, y + v * s, width * 0.9, 0, Math.PI * 2)
    g.fill()
  }
}

/** the owner's name, 母戊 "Mother Wu", in red on a little bone tag with a string hole */
export function tagTexture() {
  const [c, g] = canvas(64, 112)
  g.fillStyle = '#d6c7a6'
  g.beginPath()
  g.roundRect(2, 2, 60, 108, 10)
  g.fill()
  g.fillStyle = 'rgba(120,90,50,0.25)'
  g.fillRect(2, 80, 60, 30)
  g.fillStyle = '#2a1a10'
  g.beginPath()
  g.arc(32, 12, 4.5, 0, Math.PI * 2)
  g.fill()
  drawGlyph(g, 'mu', 12, 22, 40, { color: '#8e1c10', width: 3.4 })
  drawGlyph(g, 'wu', 12, 64, 40, { color: '#8e1c10', width: 3.4 })
  return tex(c, { repeat: false })
}

/** the lacquered coffin's side: black lacquer, cinnabar bands, painted scrolls, and the owner's name */
export function coffinTexture(seed = 'coffin') {
  const r = rng(seed)
  const W = 1024, H = 320
  const [c, g] = canvas(W, H)
  g.fillStyle = '#0d0907'
  g.fillRect(0, 0, W, H)
  // lacquer sheen variation
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(60,40,28,${0.04 + r() * 0.05})`
    g.fillRect(r() * W, 0, 10 + r() * 60, H)
  }
  g.fillStyle = '#a2381b'
  g.fillRect(0, 16, W, 18)
  g.fillRect(0, H - 34, W, 18)
  // painted register: a lozenge chain with hooked scrolls in the cells (cinnabar on black)
  g.strokeStyle = '#9c3419'
  g.lineCap = g.lineJoin = 'round'
  const top = 70, bot = 250, mid = (top + bot) / 2, cell = 120
  g.lineWidth = 7
  for (let x = 0; x < W + cell; x += cell) {
    g.beginPath()
    g.moveTo(x, mid)
    g.lineTo(x + cell / 2, top)
    g.lineTo(x + cell, mid)
    g.lineTo(x + cell / 2, bot)
    g.closePath()
    g.stroke()
    // a squared hook (leiwen-like) in each lozenge
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(x + cell / 2 - 22, mid + 18)
    g.lineTo(x + cell / 2 - 22, mid - 18)
    g.lineTo(x + cell / 2 + 22, mid - 18)
    g.lineTo(x + cell / 2 + 22, mid + 8)
    g.lineTo(x + cell / 2 - 6, mid + 8)
    g.lineTo(x + cell / 2 - 6, mid - 4)
    g.stroke()
    g.lineWidth = 7
  }
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(0, top - 12)
  g.lineTo(W, top - 12)
  g.moveTo(0, bot + 12)
  g.lineTo(W, bot + 12)
  g.stroke()
  // the owner's name, large, at the head end
  g.fillStyle = '#0d0907'
  g.fillRect(W - 230, 50, 200, 220)
  drawGlyph(g, 'mu', W - 220, 60, 100, { color: '#b0301a', width: 9 })
  drawGlyph(g, 'wu', W - 130, 64, 100, { color: '#b0301a', width: 9 })
  // wear
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.4})`
    g.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 2)
  }
  return tex(c, { repeat: false })
}

/**
 * The inventory tally scratched into the wall: pictograph + strokes per row. Rows: gu ×53,
 * jue ×40, cowries (row after row … then a weary flourish), ding ×1, yi ×1 — and, apart, one
 * cowrie circled: the tip. Transparent canvas, incised dark with a pale lower lip.
 */
export function tallyTexture(seed = 'tally') {
  const r = rng(seed)
  const W = 1024, H = 720
  const [c, g] = canvas(W, H)
  const cut = (fn) => {
    g.save()
    g.translate(1.5, 2)
    fn('rgba(240,214,170,0.9)', 2.6)
    g.restore()
    fn('rgba(14,8,4,0.95)', 3.8)
  }
  const marks = (x0, y0, n, h = 46, step = 11) => {
    let x = x0
    for (let i = 0; i < n; i++) {
      const gi = i % 5
      if (gi === 4) {
        // the fifth stroke crosses the four
        const xa = x - step * 4 - 4
        cut((col, w) => {
          g.strokeStyle = col
          g.lineWidth = w
          g.beginPath()
          g.moveTo(xa, y0 + h * 0.8)
          g.lineTo(x + 2, y0 + h * 0.15)
          g.stroke()
        })
        x += step * 1.8
      } else {
        const jx = (r() - 0.5) * 3
        cut((col, w) => {
          g.strokeStyle = col
          g.lineWidth = w
          g.beginPath()
          g.moveTo(x + jx, y0)
          g.lineTo(x - jx, y0 + h)
          g.stroke()
        })
        x += step
      }
      if (x > W - 40) return x
    }
    return x
  }
  const pict = (name, x, y, s = 62) => cut((col, w) => drawGlyph(g, name, x, y, s, { color: col, width: w + 0.4, jitter: r }))
  let y = 24
  pict('gu', 20, y)
  marks(110, y + 8, 53)
  y += 90
  pict('jue', 20, y)
  marks(110, y + 8, 40)
  y += 90
  pict('bei', 20, y)
  // cowries: three full rows of strokes and then it gives up into a long scrawl
  marks(110, y + 4, 60, 34, 9)
  y += 50
  marks(110, y + 4, 60, 34, 9)
  y += 50
  marks(110, y + 4, 40, 34, 9)
  cut((col, w) => {
    g.strokeStyle = col
    g.lineWidth = w
    g.beginPath()
    for (let x = 0; x < 300; x += 6) g.lineTo(560 + x, y + 20 + Math.sin(x * 0.18) * 10 - x * 0.04)
    g.stroke()
  })
  y += 90
  pict('ding', 20, y)
  marks(110, y + 8, 1)
  pict('yi', 220, y)
  marks(310, y + 8, 1)
  // the single cowrie, circled, off to one side: the tip
  pict('bei', 700, y - 6, 54)
  marks(780, y + 6, 1, 40)
  cut((col, w) => {
    g.strokeStyle = col
    g.lineWidth = w
    g.beginPath()
    g.ellipse(752, y + 22, 100, 52, -0.06, 0.2, Math.PI * 2.05)
    g.stroke()
  })
  return tex(c, { repeat: false })
}

/** a mottled bronze patina for the background vessels: grey-green with malachite blooms and brown */
export function patinaTexture(seed = 'patina', size = 256) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#6f7a62'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) {
    const x = r() * size, y = r() * size, rr = 3 + r() * 22
    const k = r()
    g.fillStyle = k < 0.45 ? `rgba(70,120,90,${0.15 + r() * 0.25})` : k < 0.75 ? `rgba(90,70,45,${0.15 + r() * 0.25})` : `rgba(150,160,130,${0.1 + r() * 0.2})`
    for (const dx of [-size, 0, size])
      for (const dy of [-size, 0, size]) {
        g.beginPath()
        g.arc(x + dx, y + dy, rr, 0, Math.PI * 2)
        g.fill()
      }
  }
  return tex(c)
}
