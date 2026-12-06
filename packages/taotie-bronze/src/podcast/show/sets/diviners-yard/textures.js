// diviners-yard — procedural canvas textures (no downloaded assets).
// Every texture is drawn once at build time from a seeded generator, so a set
// load is deterministic. Bone/shell textures share the outline coordinates of
// the geometry in ./bones.js: shape x ∈ [−0.5, 0.5] → canvas x, shape y = +0.5
// (front lobe / blade top) → canvas top.
import { THREE, rng } from '../../set-kit.js'
import { PLASTRON, SCAPULA } from './bones.js'

function canvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
function tex(c, { repeat = null, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}
const outline = (g, pts, S) => {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, (x + 0.5) * S, (0.5 - y) * S))
  g.closePath()
}
const P = (S) => (x, y) => [(x + 0.5) * S, (0.5 - y) * S]

/** speckle a surface with soft blotches (stains, mottling) */
function mottle(g, r, S, n, cols, rMin, rMax, alpha) {
  for (let i = 0; i < n; i++) {
    const x = r() * S, y = r() * S, rad = rMin + r() * (rMax - rMin)
    const grd = g.createRadialGradient(x, y, 0, x, y, rad)
    const c = cols[(r() * cols.length) | 0]
    grd.addColorStop(0, `rgba(${c},${alpha * (0.4 + 0.6 * r())})`)
    grd.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = grd
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
}

/** a jagged crack polyline from (x,y) in direction (dx,dy) */
function crack(g, r, x, y, dx, dy, len, w, col) {
  g.strokeStyle = col
  g.lineWidth = w
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(x, y)
  const steps = 7
  const nx = -dy, ny = dx
  for (let i = 1; i <= steps; i++) {
    const k = i / steps, j = (r() - 0.5) * len * 0.12
    g.lineTo(x + dx * len * k + nx * j, y + dy * len * k + ny * j)
  }
  g.stroke()
}

/** a small pseudo-script glyph (2–5 strokes) — the look of incised graph columns, not real text */
function glyph(g, r, x, y, s, col, w) {
  g.strokeStyle = col
  g.lineWidth = w
  g.lineCap = 'round'
  const n = 2 + ((r() * 4) | 0)
  for (let i = 0; i < n; i++) {
    const kind = r()
    g.beginPath()
    if (kind < 0.35) {
      const yy = y - s / 2 + r() * s
      g.moveTo(x - s / 2 + r() * s * 0.2, yy)
      g.lineTo(x + s / 2 - r() * s * 0.2, yy + (r() - 0.5) * s * 0.2)
    } else if (kind < 0.65) {
      const xx = x - s / 2 + r() * s
      g.moveTo(xx, y - s / 2 + r() * s * 0.2)
      g.lineTo(xx + (r() - 0.5) * s * 0.3, y + s / 2 - r() * s * 0.2)
    } else if (kind < 0.82) {
      const bw = s * (0.35 + r() * 0.35)
      g.rect(x - bw / 2 + (r() - 0.5) * s * 0.3, y - bw / 2 + (r() - 0.5) * s * 0.3, bw, bw * (0.6 + r() * 0.5))
    } else {
      g.moveTo(x - s / 2, y - s / 2 + r() * s)
      g.quadraticCurveTo(x + (r() - 0.5) * s, y + (r() - 0.5) * s, x + s / 2, y - s / 2 + r() * s)
    }
    g.stroke()
  }
}
/** a column of glyphs */
function column(g, r, x, y, n, s, col, w) {
  for (let i = 0; i < n; i++) glyph(g, r, x, y + i * s * 1.25, s, col, w)
}
/** 吉 (auspicious) drawn as strokes: 士 over 口 */
function ji(g, x, y, s, col) {
  g.strokeStyle = col
  g.lineWidth = s * 0.09
  g.lineCap = 'square'
  g.beginPath()
  g.moveTo(x - s * 0.38, y - s * 0.3); g.lineTo(x + s * 0.38, y - s * 0.3)
  g.moveTo(x, y - s * 0.5); g.lineTo(x, y - 0.02 * s)
  g.moveTo(x - s * 0.22, y - s * 0.05); g.lineTo(x + s * 0.22, y - s * 0.05)
  g.rect(x - s * 0.3, y + s * 0.08, s * 0.6, s * 0.4)
  g.stroke()
}
/** 凶 (inauspicious): an open pit with a cross in it */
function xiong(g, x, y, s, col) {
  g.strokeStyle = col
  g.lineWidth = s * 0.09
  g.lineCap = 'square'
  g.beginPath()
  g.moveTo(x - s * 0.4, y - s * 0.35); g.lineTo(x - s * 0.4, y + s * 0.42); g.lineTo(x + s * 0.4, y + s * 0.42); g.lineTo(x + s * 0.4, y - s * 0.35)
  g.moveTo(x - s * 0.22, y - s * 0.12); g.lineTo(x + s * 0.22, y + s * 0.28)
  g.moveTo(x + s * 0.22, y - s * 0.12); g.lineTo(x - s * 0.22, y + s * 0.28)
  g.stroke()
}

/** one chiselled oval + drilled round hollow (seen through / scorched), optionally with its 卜 crack */
function hollow(g, r, S, x, y, side, { scorch = 0.6, cracked = false, crackCol = 'rgba(40,22,10,0.95)' }) {
  const [px, py] = P(S)(x, y)
  const ow = S * 0.018, oh = S * 0.04
  // the oval (chiselled channel)
  g.fillStyle = 'rgba(120,88,52,0.55)'
  g.beginPath(); g.ellipse(px, py, ow, oh, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = 'rgba(70,48,26,0.6)'
  g.beginPath(); g.ellipse(px, py, ow * 0.55, oh * 0.75, 0, 0, Math.PI * 2); g.fill()
  // the round drilled pit beside it, toward the midline
  const rx = px - side * ow * 1.9, ry = py + oh * 0.15
  g.fillStyle = 'rgba(95,66,38,0.6)'
  g.beginPath(); g.arc(rx, ry, ow * 1.05, 0, Math.PI * 2); g.fill()
  if (scorch > 0) {
    const grd = g.createRadialGradient(rx, ry, 0, rx, ry, ow * 2.6)
    grd.addColorStop(0, `rgba(20,10,4,${0.85 * scorch})`)
    grd.addColorStop(0.5, `rgba(60,30,10,${0.45 * scorch})`)
    grd.addColorStop(1, 'rgba(60,30,10,0)')
    g.fillStyle = grd
    g.fillRect(rx - ow * 3, ry - ow * 3, ow * 6, ow * 6)
  }
  if (cracked) {
    // 卜: the long crack along the oval, the branch from the burn spot toward the midline
    crack(g, r, px, py - oh * 1.1, 0, 1, oh * 2.3, S * 0.0035, crackCol)
    crack(g, r, px, ry, -side, -0.12 - r() * 0.25, S * (0.04 + r() * 0.03), S * 0.003, crackCol)
  }
}

/**
 * A turtle plastron. kind: 'fresh' (scutes still on), 'prepared' (cleaned, hollows cut),
 * 'cracked' (scorched + 卜 cracks + inscriptions), 'ji' / 'xiong' (scored: 吉 in cinnabar / 凶 in black).
 */
export function plastronTexture(kind = 'cracked', seed = 1, S = 512) {
  const r = rng('plastron-' + kind + seed)
  const [c, g] = canvas(S)
  const fresh = kind === 'fresh'
  g.fillStyle = fresh ? '#a88a58' : '#ece4d2'
  g.fillRect(0, 0, S, S)
  mottle(g, r, S, 70, fresh ? ['90,66,34', '150,120,70', '60,44,24'] : ['200,178,140', '246,238,220', '176,150,110'], S * 0.03, S * 0.14, fresh ? 0.5 : 0.35)
  // darkened rim along the outline
  outline(g, PLASTRON, S)
  g.strokeStyle = fresh ? 'rgba(60,40,20,0.6)' : 'rgba(140,110,70,0.55)'
  g.lineWidth = S * 0.03
  g.stroke()
  const p = P(S)
  // scute sulci: the midline and the horizontal seams that rise toward the edges
  g.strokeStyle = fresh ? 'rgba(50,34,16,0.85)' : 'rgba(120,92,58,0.55)'
  g.lineWidth = S * (fresh ? 0.006 : 0.004)
  g.beginPath()
  g.moveTo(...p(0, 0.5))
  for (let y = 0.5; y >= -0.44; y -= 0.04) g.lineTo(...p((r() - 0.5) * 0.008, y))
  g.stroke()
  for (const sy of [0.36, 0.2, -0.04, -0.27, -0.39]) {
    g.beginPath()
    g.moveTo(...p(-0.42, sy + 0.05))
    g.quadraticCurveTo(...p(0, sy - 0.03), ...p(0.42, sy + 0.05))
    g.stroke()
  }
  // bone sutures (fine zigzags, offset from the scute seams) and the entoplastron diamond
  if (!fresh) {
    g.strokeStyle = 'rgba(130,100,64,0.45)'
    g.lineWidth = S * 0.0022
    for (const by of [0.3, 0.08, -0.17, -0.34]) {
      g.beginPath()
      for (let x = -0.4; x <= 0.4; x += 0.012) g.lineTo(...p(x, by + (Math.round(x / 0.012) % 2 ? 0.006 : -0.006) + Math.abs(x) * 0.06))
      g.stroke()
    }
    g.beginPath()
    g.moveTo(...p(0, 0.36)); g.lineTo(...p(0.08, 0.27)); g.lineTo(...p(0, 0.17)); g.lineTo(...p(-0.08, 0.27)); g.closePath()
    g.stroke()
  } else {
    // growth rings in each scute
    g.strokeStyle = 'rgba(70,50,24,0.35)'
    g.lineWidth = S * 0.003
    for (let i = 0; i < 26; i++) {
      const x = (r() - 0.5) * 0.6, y = (r() - 0.5) * 0.8
      g.beginPath(); g.ellipse(...p(x, y), S * (0.03 + r() * 0.05), S * (0.02 + r() * 0.03), 0, 0, Math.PI * 2); g.stroke()
    }
  }
  if (kind !== 'fresh') {
    const cracked = kind !== 'prepared'
    // rows of hollows on both sides of the midline (the plastron's width shrinks toward the ends)
    const scored = kind === 'ji' || kind === 'xiong'
    for (let y = 0.38; y >= -0.38; y -= 0.1) {
      const half = y > 0.3 ? 0.18 : y < -0.3 ? 0.2 : 0.3
      for (let x = 0.08; x <= half; x += 0.11) {
        for (const side of [-1, 1]) {
          if (r() < (scored ? 0.45 : 0.2)) continue
          hollow(g, r, S, side * x, y, side, { scorch: cracked ? 0.5 + r() * 0.5 : 0, cracked: cracked && r() < 0.8 })
        }
      }
    }
    // inscriptions: columns of small incised graphs beside the cracks (red- or black-filled)
    if (cracked) {
      const ink = r() < 0.5 ? 'rgba(150,34,18,0.9)' : 'rgba(30,20,12,0.85)'
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1
        const [cx, cy] = p(side * (0.05 + r() * 0.24), 0.32 - r() * 0.6)
        column(g, r, cx, cy, 2 + ((r() * 4) | 0), S * 0.022, ink, S * 0.0035)
      }
    }
  }
  if (kind === 'ji') ji(g, ...p(0.0, -0.02), S * 0.5, 'rgba(176,36,18,0.97)')
  if (kind === 'xiong') xiong(g, ...p(0.0, -0.02), S * 0.48, 'rgba(18,12,8,0.97)')
  return tex(c)
}

/** an ox scapula: ivory blade, rows of hollows down the thick edge, cracks, a column of script */
export function scapulaTexture(kind = 'cracked', seed = 1, S = 512) {
  const r = rng('scapula-' + kind + seed)
  const [c, g] = canvas(S)
  g.fillStyle = '#e2d3b0'
  g.fillRect(0, 0, S, S)
  mottle(g, r, S, 60, ['198,174,132', '244,236,214', '170,140,96'], S * 0.03, S * 0.12, 0.35)
  outline(g, SCAPULA, S)
  g.strokeStyle = 'rgba(150,118,74,0.55)'
  g.lineWidth = S * 0.03
  g.stroke()
  const p = P(S)
  // the planed-off spine: a long smoothed band down the blade
  g.fillStyle = 'rgba(176,146,100,0.35)'
  g.beginPath(); g.moveTo(...p(-0.05, 0.48)); g.lineTo(...p(0.04, 0.48)); g.lineTo(...p(0.03, -0.3)); g.lineTo(...p(-0.03, -0.3)); g.closePath(); g.fill()
  if (kind !== 'blank') {
    const cracked = kind !== 'prepared'
    for (let y = 0.42; y >= -0.22; y -= 0.075) {
      const w = 0.08 + (y + 0.3) * 0.22
      for (const x of [-w * 0.75, w * 0.75]) {
        if (r() < 0.15) continue
        hollow(g, r, S, x, y, x < 0 ? -1 : 1, { scorch: cracked ? 0.6 + r() * 0.4 : 0, cracked: cracked && r() < 0.85 })
      }
    }
    if (cracked) {
      const ink = r() < 0.5 ? 'rgba(150,34,18,0.9)' : 'rgba(30,20,12,0.85)'
      for (let i = 0; i < 3; i++) column(g, r, ...p(-0.16 + i * 0.13, 0.4 - r() * 0.15), 3 + ((r() * 4) | 0), S * 0.024, ink, S * 0.0038)
    }
  }
  return tex(c)
}

/** tamped loess: greyscale detail (the look's colour tints it) with tamper pocks */
export function groundTexture(S = 512) {
  const r = rng('yard-ground')
  const [c, g] = canvas(S)
  g.fillStyle = '#b8b0a4'
  g.fillRect(0, 0, S, S)
  mottle(g, r, S, 140, ['150,140,126', '214,206,194', '120,110,98'], S * 0.02, S * 0.12, 0.45)
  // rows of tamper pocks
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, rad = S * (0.008 + r() * 0.012)
    g.fillStyle = `rgba(80,70,60,${0.15 + r() * 0.2})`
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill()
    g.fillStyle = `rgba(230,224,214,${0.1 + r() * 0.15})`
    g.beginPath(); g.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.5, 0, Math.PI * 2); g.fill()
  }
  // ash smudges and bone chips
  mottle(g, r, S, 14, ['40,36,34'], S * 0.04, S * 0.1, 0.35)
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(240,230,210,${0.4 + r() * 0.4})`
    g.save(); g.translate(r() * S, r() * S); g.rotate(r() * 6.28)
    g.fillRect(0, 0, S * (0.004 + r() * 0.01), S * 0.003); g.restore()
  }
  return tex(c, { repeat: [1, 1] })
}

/** rammed earth (hangtu): horizontal tamped courses with pocks */
export function rammedEarthTexture(S = 512) {
  const r = rng('hangtu')
  const [c, g] = canvas(S)
  g.fillStyle = '#b2a690'
  g.fillRect(0, 0, S, S)
  mottle(g, r, S, 90, ['150,136,112', '206,196,176'], S * 0.03, S * 0.1, 0.4)
  const course = S / 6
  for (let k = 0; k < 6; k++) {
    const y = k * course
    g.fillStyle = 'rgba(80,66,48,0.45)'
    g.fillRect(0, y, S, S * 0.008)
    g.fillStyle = 'rgba(230,222,206,0.18)'
    g.fillRect(0, y + S * 0.008, S, S * 0.006)
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(90,76,58,${0.15 + r() * 0.2})`
      g.beginPath(); g.arc(r() * S, y + course * (0.25 + r() * 0.6), S * (0.006 + r() * 0.01), 0, Math.PI * 2); g.fill()
    }
  }
  return tex(c, { repeat: [1, 1] })
}

/** thatch: dense straw strokes running down the roof */
export function thatchTexture(S = 256) {
  const r = rng('thatch')
  const [c, g] = canvas(S)
  g.fillStyle = '#6a5838'
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 1400; i++) {
    const x = r() * S, y = r() * S, l = S * (0.08 + r() * 0.2)
    const v = (r() * 80) | 0
    g.strokeStyle = `rgba(${120 + v},${100 + v},${60 + v * 0.6},${0.25 + r() * 0.4})`
    g.lineWidth = 1 + r()
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * S * 0.03, y + l); g.stroke()
  }
  // bands where the bundles are tied
  for (let k = 1; k < 4; k++) {
    g.fillStyle = 'rgba(30,22,12,0.35)'
    g.fillRect(0, (k * S) / 4, S, 3)
  }
  return tex(c, { repeat: [1, 1] })
}

/** basketry: an over-under weave */
export function weaveTexture(S = 128) {
  const [c, g] = canvas(S)
  g.fillStyle = '#3a2a16'
  g.fillRect(0, 0, S, S)
  const n = 8, w = S / n
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const over = (i + j) % 2
      const grd = over ? g.createLinearGradient(i * w, 0, i * w + w, 0) : g.createLinearGradient(0, j * w, 0, j * w + w)
      grd.addColorStop(0, '#6e5430'); grd.addColorStop(0.5, '#b08e5a'); grd.addColorStop(1, '#6e5430')
      g.fillStyle = grd
      g.fillRect(i * w + 1, j * w + 1, w - 2, w - 2)
    }
  return tex(c, { repeat: [1, 1] })
}

/** a domed carapace: olive-brown with scute seams and growth rings */
export function carapaceTexture(seed = 1, S = 256) {
  const r = rng('carapace' + seed)
  const [c, g] = canvas(S)
  g.fillStyle = '#5a4a2a'
  g.fillRect(0, 0, S, S)
  mottle(g, r, S, 40, ['90,74,40', '40,32,18', '120,100,56'], S * 0.04, S * 0.15, 0.5)
  g.strokeStyle = 'rgba(24,18,8,0.8)'
  g.lineWidth = 2
  for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo((k * S) / 8, 0); g.lineTo((k * S) / 8, S); g.stroke() }
  for (const y of [0.3, 0.55, 0.8]) { g.beginPath(); g.moveTo(0, y * S); g.lineTo(S, y * S); g.stroke() }
  return tex(c, { repeat: [1, 1] })
}

/** the glowing coal bed of the fire pit */
export function coalsTexture(S = 256) {
  const r = rng('coals')
  const [c, g] = canvas(S)
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  grd.addColorStop(0, '#ffb050'); grd.addColorStop(0.45, '#c84c10'); grd.addColorStop(0.8, '#3a1004'); grd.addColorStop(1, '#000000')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 220; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * S * 0.45
    g.fillStyle = r() < 0.5 ? `rgba(10,4,2,${0.4 + r() * 0.5})` : `rgba(255,${150 + r() * 80},${60 + r() * 60},${0.3 + r() * 0.5})`
    g.beginPath(); g.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, S * (0.01 + r() * 0.03), 0, 6.28); g.fill()
  }
  return tex(c)
}

/** a flame tongue (additive): white-hot base fading to orange tips */
export function flameTexture(S = 128) {
  const [c, g] = canvas(S, S * 2)
  const grd = g.createRadialGradient(S / 2, S * 1.7, 0, S / 2, S * 1.5, S * 1.4)
  grd.addColorStop(0, 'rgba(255,240,200,1)'); grd.addColorStop(0.25, 'rgba(255,170,70,0.8)'); grd.addColorStop(0.6, 'rgba(220,80,20,0.3)'); grd.addColorStop(1, 'rgba(160,40,10,0)')
  g.fillStyle = grd
  g.beginPath()
  g.moveTo(S * 0.5, 0)
  g.bezierCurveTo(S * 0.75, S * 0.7, S * 1.0, S * 1.3, S * 0.5, S * 2)
  g.bezierCurveTo(S * 0.0, S * 1.3, S * 0.25, S * 0.7, S * 0.5, 0)
  g.fill()
  return tex(c)
}

/** the night sky dome: deep blue-black zenith → a faintly lit horizon band */
export function skyTexture() {
  const [c, g] = canvas(4, 512)
  const grd = g.createLinearGradient(0, 0, 0, 512)
  grd.addColorStop(0, '#03060f')
  grd.addColorStop(0.3, '#0a1226')
  grd.addColorStop(0.45, '#16223e')
  grd.addColorStop(0.5, '#22304c')
  grd.addColorStop(0.53, '#07090e')
  grd.addColorStop(1, '#040506')
  g.fillStyle = grd
  g.fillRect(0, 0, 4, 512)
  return tex(c)
}
