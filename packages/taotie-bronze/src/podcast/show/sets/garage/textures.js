// Canvas textures for the garage set ("Bronze Valley"): the oracle-bone roadmap board, the banner,
// the street outside the door, the cracked MVP. Drawn once at build time from a seeded rng.
import { THREE, rng } from '../../set-kit.js'

const canvas = (w, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const srgb = (c) => {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** a burn-crack mark: the 卜 shape a hot rod leaves on a prepared bone */
function crack(g, x, y, s, r) {
  g.strokeStyle = 'rgba(40,24,14,0.85)'
  g.lineWidth = Math.max(1.2, s * 0.08)
  g.beginPath()
  g.moveTo(x, y - s * 0.5)
  g.lineTo(x + (r() - 0.5) * s * 0.1, y + s * 0.5)
  g.moveTo(x, y - s * 0.05)
  g.lineTo(x + (r() < 0.5 ? -1 : 1) * s * 0.4, y - s * 0.25 + (r() - 0.5) * s * 0.2)
  g.stroke()
}

/** scratched "glyphs": short incised strokes in little columns (no real text) */
function scratches(g, x, y, w, h, r, n = 8) {
  g.strokeStyle = 'rgba(60,40,26,0.7)'
  g.lineWidth = 1.4
  for (let k = 0; k < n; k++) {
    const gx = x + r() * w, gy = y + r() * h, s = 6 + r() * 6
    g.beginPath()
    if (r() < 0.5) { g.moveTo(gx, gy); g.lineTo(gx, gy + s); g.moveTo(gx - s / 2, gy + s / 2); g.lineTo(gx + s / 2, gy + s / 2) }
    else { g.moveTo(gx - s / 2, gy); g.lineTo(gx + s / 2, gy + s); g.moveTo(gx + s / 2, gy); g.lineTo(gx - s / 2, gy + s * 0.6) }
    g.stroke()
  }
}

/**
 * The whiteboard: plastrons and scapulae hung on a cord grid on a timber frame. Burn cracks,
 * scratched roadmap marks (ticks along a time line, boxes, arrows), and a hockey-stick growth curve
 * incised across the bones and rubbed with cinnabar. Returns { map, bump } for a plane of aspect w:h.
 */
export function oracleBoard({ seed = 'board', w = 1024, h = 512, cols = 6, rows = 3 } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(w, h)
  // dark plank backing
  g.fillStyle = '#2a1f17'
  g.fillRect(0, 0, w, h)
  for (let k = 0; k < 9; k++) {
    g.fillStyle = `rgba(${50 + r() * 30},${36 + r() * 20},${24 + r() * 12},0.6)`
    g.fillRect(0, (k * h) / 9, w, h / 9 - 2)
  }
  // cords
  g.strokeStyle = 'rgba(150,120,80,0.6)'
  g.lineWidth = 2
  for (let j = 0; j < rows; j++) {
    const cy = ((j + 0.18) * h) / rows
    g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy); g.stroke()
  }
  const cellW = w / cols, cellH = h / rows
  const bones = []
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const cx = (i + 0.5) * cellW + (r() - 0.5) * 10, cy = (j + 0.55) * cellH + (r() - 0.5) * 8
      const plastron = (i + j) % 3 !== 1
      const tone = 200 + r() * 30
      g.fillStyle = `rgb(${tone},${tone * 0.9},${tone * 0.72})`
      g.beginPath()
      if (plastron) {
        // turtle plastron: rounded shield with a notched waist
        const pw = cellW * 0.36, ph = cellH * 0.4
        g.moveTo(cx - pw, cy - ph * 0.7)
        g.quadraticCurveTo(cx, cy - ph * 1.25, cx + pw, cy - ph * 0.7)
        g.lineTo(cx + pw * 0.85, cy - ph * 0.05)
        g.lineTo(cx + pw, cy + ph * 0.2)
        g.quadraticCurveTo(cx + pw * 0.9, cy + ph, cx, cy + ph)
        g.quadraticCurveTo(cx - pw * 0.9, cy + ph, cx - pw, cy + ph * 0.2)
        g.lineTo(cx - pw * 0.85, cy - ph * 0.05)
        g.closePath()
      } else {
        // ox scapula: a long blade with a knobbed socket at the top
        const bw = cellW * 0.3, bh = cellH * 0.42
        g.ellipse(cx, cy - bh * 0.85, bw * 0.35, bh * 0.18, 0, 0, Math.PI * 2)
        g.moveTo(cx - bw * 0.3, cy - bh * 0.75)
        g.lineTo(cx - bw, cy + bh)
        g.quadraticCurveTo(cx, cy + bh * 1.15, cx + bw * 0.9, cy + bh * 0.9)
        g.lineTo(cx + bw * 0.3, cy - bh * 0.75)
        g.closePath()
      }
      g.fill()
      g.strokeStyle = 'rgba(70,50,32,0.6)'
      g.lineWidth = 2
      g.stroke()
      // hanging peg and cord
      g.fillStyle = '#5a3e26'
      g.fillRect(cx - 3, j * cellH + cellH * 0.12, 6, 14)
      // burn hollows + cracks along the bone
      for (let k = 0; k < 4; k++) crack(g, cx + (r() - 0.5) * cellW * 0.4, cy + (r() - 0.3) * cellH * 0.45, 14 + r() * 8, r)
      scratches(g, cx - cellW * 0.25, cy - cellH * 0.25, cellW * 0.5, cellH * 0.5, r, 6)
      bones.push({ cx, cy })
    }
  }
  // roadmap marks: a time line of xun ticks along the bottom row, boxes and arrows in the middle row
  g.strokeStyle = 'rgba(40,24,14,0.85)'
  g.lineWidth = 3
  const ly = cellH * 2.85
  g.beginPath(); g.moveTo(cellW * 0.2, ly); g.lineTo(w - cellW * 0.2, ly); g.stroke()
  for (let k = 0; k < 10; k++) {
    const x = cellW * 0.3 + (k * (w - cellW * 0.6)) / 9
    g.beginPath(); g.moveTo(x, ly - 8); g.lineTo(x, ly + 8); g.stroke()
  }
  for (const [x, y0] of [[cellW * 1.0, cellH * 1.35], [cellW * 2.5, cellH * 1.55], [cellW * 4.0, cellH * 1.3]]) {
    g.strokeRect(x - 26, y0 - 16, 52, 32)
    g.beginPath(); g.moveTo(x + 30, y0); g.lineTo(x + cellW * 0.9, y0); g.lineTo(x + cellW * 0.9 - 10, y0 - 8); g.moveTo(x + cellW * 0.9, y0); g.lineTo(x + cellW * 0.9 - 10, y0 + 8); g.stroke()
  }
  // the hockey stick, incised and rubbed with cinnabar: flat for five bones, then straight up
  g.lineCap = g.lineJoin = 'round'
  const curve = (lw, col) => {
    g.strokeStyle = col
    g.lineWidth = lw
    g.beginPath()
    g.moveTo(cellW * 0.4, h * 0.8)
    g.lineTo(cellW * 3.6, h * 0.76)
    g.quadraticCurveTo(cellW * 4.9, h * 0.7, cellW * 5.25, h * 0.12)
    g.stroke()
    // arrowhead
    g.beginPath()
    g.moveTo(cellW * 5.25 - 22, h * 0.12 + 26)
    g.lineTo(cellW * 5.25, h * 0.1)
    g.lineTo(cellW * 5.25 + 18, h * 0.12 + 30)
    g.stroke()
  }
  curve(16, 'rgba(60,14,8,0.55)')
  curve(9, '#b8281a')
  const map = srgb(c)
  // bump: bones raised, incisions sunk
  const [bc, b] = canvas(w, h)
  b.drawImage(c, 0, 0)
  const img = b.getImageData(0, 0, w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
  }
  b.putImageData(img, 0, 0)
  return { map, bump: new THREE.CanvasTexture(bc) }
}

/** a hand-painted silk banner: brushed text on undyed silk, frayed edge, cinnabar seal */
export function banner({ text = 'BRONZE VALLEY', sub = '', w = 1024, h = 192 } = {}) {
  const [c, g] = canvas(w, h)
  const grd = g.createLinearGradient(0, 0, 0, h)
  grd.addColorStop(0, '#d8c8a2')
  grd.addColorStop(1, '#c4b08a')
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  const r = rng('banner')
  for (let k = 0; k < 900; k++) {
    g.fillStyle = `rgba(90,70,40,${r() * 0.06})`
    g.fillRect(r() * w, r() * h, 1 + r() * 40, 1)
  }
  // brushed letters: slightly uneven baseline, ink bleeding
  const size = sub ? h * 0.42 : h * 0.55
  g.font = `700 ${size}px Georgia, 'Times New Roman', serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const chars = [...text]
  let total = 0
  const widths = chars.map((ch) => { const m = g.measureText(ch).width * 1.08; total += m; return m })
  const scale = Math.min(1, (w * 0.8) / total)
  let x = w / 2 - (total * scale) / 2
  const ty = sub ? h * 0.38 : h * 0.52
  for (const [k, ch] of chars.entries()) {
    const cw = widths[k] * scale
    g.save()
    g.translate(x + cw / 2, ty + (r() - 0.5) * 6)
    g.rotate((r() - 0.5) * 0.06)
    g.scale(scale, 1)
    g.fillStyle = 'rgba(30,18,12,0.35)'
    g.fillText(ch, 2, 2)
    g.fillStyle = '#1e1410'
    g.fillText(ch, 0, 0)
    g.restore()
    x += cw
  }
  if (sub) {
    g.font = `italic 500 ${h * 0.2}px Georgia, serif`
    g.fillStyle = '#6a1a10'
    g.fillText(sub, w / 2, h * 0.78)
  }
  // a cinnabar seal at the right
  g.fillStyle = '#a8241a'
  g.fillRect(w - 72, h * 0.22, 48, 48)
  g.strokeStyle = '#d8c8a2'
  g.lineWidth = 3
  g.strokeRect(w - 64, h * 0.22 + 8, 32, 32)
  return srgb(c)
}

/** the street outside the door: hazy daylight, packed-earth road, a rammed-earth palace wall and a gate roof */
export function street({ w = 512, h = 512 } = {}) {
  const [c, g] = canvas(w, h)
  const sky = g.createLinearGradient(0, 0, 0, h * 0.55)
  sky.addColorStop(0, '#cfd8e2')
  sky.addColorStop(1, '#efe6d2')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h * 0.55)
  // far palace wall with a thatched gatehouse
  g.fillStyle = '#b89c78'
  g.fillRect(0, h * 0.4, w, h * 0.16)
  g.fillStyle = '#9a7c5a'
  g.fillRect(w * 0.55, h * 0.3, w * 0.22, h * 0.26)
  g.fillStyle = '#6e5a40'
  g.beginPath()
  g.moveTo(w * 0.5, h * 0.31); g.lineTo(w * 0.66, h * 0.2); g.lineTo(w * 0.82, h * 0.31); g.closePath()
  g.fill()
  g.fillStyle = '#4a3a2a'
  g.fillRect(w * 0.63, h * 0.44, w * 0.06, h * 0.12)
  // road, receding
  const road = g.createLinearGradient(0, h * 0.56, 0, h)
  road.addColorStop(0, '#d6c09a')
  road.addColorStop(1, '#b49a74')
  g.fillStyle = road
  g.fillRect(0, h * 0.56, w, h * 0.44)
  g.strokeStyle = 'rgba(120,96,64,0.5)'
  g.lineWidth = 3
  for (const k of [-1, 1]) {
    g.beginPath(); g.moveTo(w * 0.62 + k * 10, h * 0.57); g.lineTo(w * 0.5 + k * 160, h); g.stroke()
  }
  return srgb(c)
}

/** the MVP's crack: a jagged dark line on a bronze-ish ground (for a decal plane) */
export function crackDecal({ seed = 'mvp-crack', w = 256, h = 256 } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(w, h)
  g.clearRect(0, 0, w, h)
  g.strokeStyle = 'rgba(10,6,4,0.95)'
  g.lineJoin = 'miter'
  const line = (x, y, lw, n, dx) => {
    g.lineWidth = lw
    g.beginPath()
    g.moveTo(x, y)
    for (let k = 0; k < n; k++) g.lineTo((x += dx + (r() - 0.5) * 30), (y += h / n))
    g.stroke()
  }
  line(w * 0.45, 0, 6, 9, 2)
  line(w * 0.5, h * 0.4, 3, 4, 14)
  line(w * 0.42, h * 0.6, 2, 3, -16)
  const t = srgb(c)
  return t
}
