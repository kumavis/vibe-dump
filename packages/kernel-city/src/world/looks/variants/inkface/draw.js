// Ink Face, the drawings: everything that is drawn rather than modelled.
//
// The face is three layers, like a cardboard puppet:
//   1. the CARD: brows, lids, nose, fringe shadow, contour, marks, drawn in
//      ink on cream paper, with the eye whites CUT OUT as holes. One texture
//      per expression (and blink, root, exec, boil, size tier).
//   2. the EYES: a cream disc behind each hole with an ink pupil on it. They
//      are 3D quads that slide for gaze, so looking around redraws nothing.
//   3. the MOUTH: a small atlas per mouth shape (visemes x open levels, plus
//      the cursor's two states). Talking only moves the quad's UVs.
// Everything is cached by key in a shared, reference-counted LRU.
import * as THREE from 'three'
import { hash } from '../../../rig.js'

export const NAVY = '#1F2A44'
export const INKD = '#151d31'
export const PINK = '#FF4F7B'
export const TEAL = '#0E9C9A'
export const MUST = '#E7B03A'
export const CREAM = '#F4ECD8'
export const PAPER = '#FBF6E8'

// the face card: canvas size (px) and size in metres
export const FW = 576
export const FH = 512
export const CARD_W = 0.95
export const CARD_H = 0.85
// the fringe folded over the card's top edge, a zig-zag cut:
// [u across the card, depth in metres]
export const FRINGE = [[-0.47, 0.19], [-0.41, 0.09], [-0.34, 0.155], [-0.26, 0.07], [-0.18, 0.115], [-0.09, 0.05], [0.0, 0.085], [0.09, 0.035], [0.19, 0.06], [0.29, 0.025], [0.38, 0.04], [0.47, 0.02]]

const lerp = (a, b, t) => a + (b - a) * t
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const j = (i, s) => hash(i * 12.9898 + s * 78.233) - 0.5
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

// ---------------------------------------------------------------- the cache
// Shared by every figure: ten Dees making the same face share one texture.
// A texture is only disposed when it is old AND nobody is showing it.
function makeCache(limit) {
  const m = new Map()
  const trim = (keep) => {
    if (m.size <= limit) return
    for (const [k, e] of m) {
      if (m.size <= limit) break
      if (e.refs <= 0 && k !== keep) {
        m.delete(k)
        e.tex.dispose()
      }
    }
  }
  return {
    get(key, make) {
      let e = m.get(key)
      if (e) {
        m.delete(key)
        m.set(key, e)
      } else {
        e = { tex: make(), refs: 0 }
        m.set(key, e)
        trim(key)
      }
      return e
    },
    release(key) {
      const e = m.get(key)
      if (e) e.refs--
      trim(null)
    },
    get size() {
      return m.size
    },
  }
}
// a per-figure slot that holds one reference into a cache
export function slot(cache) {
  let key = null
  let tex = null
  return (k, make) => {
    if (k === key) return tex
    const e = cache.get(k, make)
    e.refs++
    if (key != null) cache.release(key)
    key = k
    tex = e.tex
    return tex
  }
}
export const CARDS = makeCache(48)
export const MOUTHS = makeCache(40)
const SMALL = makeCache(Infinity) // small, few, shared by materials: kept

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

// ---------------------------------------------------------------- strokes
function qb(p0, p1, p2, n = 12) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = (1 - t) * (1 - t)
    const b = 2 * (1 - t) * t
    const c = t * t
    out.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]])
  }
  return out
}
// a tapered brush stroke along pts; w(t) is its width (the pen pressure), the
// centre line wobbles a little with the boil seed
function brush(g, pts, w, s, amp = 1.3) {
  const n = pts.length
  const P = pts.map(([x, y], i) => [x + j(i, s) * amp, y + j(i + 50, s) * amp])
  const L = []
  const R = []
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)]
    const b = P[Math.min(n - 1, i + 1)]
    let tx = b[0] - a[0]
    let ty = b[1] - a[1]
    const l = Math.hypot(tx, ty) || 1
    tx /= l
    ty /= l
    const ww = (w(i / (n - 1)) * (1 + j(i + 99, s) * 0.2)) / 2
    L.push([P[i][0] - ty * ww, P[i][1] + tx * ww])
    R.push([P[i][0] + ty * ww, P[i][1] - tx * ww])
  }
  g.beginPath()
  g.moveTo(L[0][0], L[0][1])
  for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1])
  for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1])
  g.closePath()
  g.fill()
  for (const i of [0, n - 1]) {
    const r = w(i / (n - 1)) * 0.49
    if (r < 0.8) continue
    g.beginPath()
    g.arc(P[i][0], P[i][1], r, 0, Math.PI * 2)
    g.fill()
  }
}
// pen pressure: thin at both ends, heavy in the middle (2 to 9 px by default)
const press = (lo = 2, hi = 9, bias = 0.5) => (t) => lo + (hi - lo) * Math.sin(Math.PI * clamp(t + (bias - 0.5) * (1 - Math.abs(2 * t - 1)), 0, 1))

// ---------------------------------------------------------------- paper
let _paper
function paperBase() {
  if (_paper) return _paper
  const c = canvas(FW, FH)
  const g = c.getContext('2d')
  g.fillStyle = CREAM
  g.fillRect(0, 0, FW, FH)
  const gr = g.createRadialGradient(FW / 2, FH * 0.55, FH * 0.2, FW / 2, FH * 0.55, FH * 0.8)
  gr.addColorStop(0, 'rgba(255,255,255,0.18)')
  gr.addColorStop(1, 'rgba(150,110,60,0.10)')
  g.fillStyle = gr
  g.fillRect(0, 0, FW, FH)
  for (let i = 0; i < 1400; i++) {
    const x = hash(i * 1.71) * FW
    const y = hash(i * 2.37 + 5) * FH
    g.fillStyle = hash(i * 3.13) > 0.5 ? 'rgba(120,90,50,0.07)' : 'rgba(255,255,255,0.3)'
    g.fillRect(x, y, 1 + hash(i * 0.7) * 4, 1)
  }
  // a crease: it was folded in half once
  g.strokeStyle = 'rgba(110,80,45,0.12)'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(FW / 2 + 3, 0)
  g.lineTo(FW / 2 - 2, FH)
  g.stroke()
  _paper = c
  return c
}

// ---------------------------------------------------------------- the card's cut
// A placard: square shoulders at the top (under the hat), straight sides, a
// broad rounded jaw. The same polygon clips the drawing, inks its edge, masks
// the back and is extruded into the 3D card's thick edge.
export const OUTLINE = (() => {
  const pts = []
  const arc = (cx, cy, r, a0, a1, n) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
    }
  }
  const cubic = (p0, p1, p2, p3, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const u = 1 - t
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ])
    }
  }
  arc(36, 36, 30, Math.PI, Math.PI * 1.5, 5)
  arc(FW - 36, 36, 30, -Math.PI / 2, 0, 5)
  pts.push([FW - 7, 170], [FW - 8, 290])
  cubic([FW - 8, 290], [FW - 10, 430], [FW - 140, 508], [FW / 2, 508], 12)
  cubic([FW / 2, 508], [140, 508], [10, 430], [8, 290], 12)
  pts.push([7, 170])
  return pts
})()
export function headPath(g) {
  g.beginPath()
  OUTLINE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
  g.closePath()
}
let _mask
export function headMask() {
  if (_mask) return _mask
  const c = canvas(FW / 2, FH / 2)
  const g = c.getContext('2d')
  g.scale(0.5, 0.5)
  g.fillStyle = '#fff'
  headPath(g)
  g.fill()
  _mask = new THREE.CanvasTexture(c)
  return _mask
}

// ---------------------------------------------------------------- layout
// Where the features sit on the card, in card pixels. An exec'd copy's card is
// a printed program card: the name across the top, the face squeezed below.
export const LAYOUT = {
  self: { ey: 232, edx: 134, es: 1, my: 396, ms: 1, ny: 300 },
  exec: { ey: 318, edx: 112, es: 0.6, my: 444, ms: 0.62, ny: 384 },
}
export const EYE_RX = 66
export const EYE_RY = 80
// the mouth quad covers this card rectangle (scaled by ms), centred on the
// mouth with the mouth at 36% down
export const MW = 300
export const MH = 200
export const MOUTH_AT = 0.36

// ---------------------------------------------------------------- expressions
// One expression's drawing parameters. raise/tilt/arch for each brow (tilt + =
// inner end down: cross), lidT/lidB how far the lids close, tilt the slant of
// the upper lids, eye the size of the eye, pup the size of the pupil, shine
// the pupil highlights, gx/gy where she looks, curve/mw/side/skew the resting
// mouth, jaw a set jaw, oh an open gasp. The 3D side reads theta, bow, flap,
// neck, stretch and the head angles.
export const EMO = {
  // level, heavy-lidded, appraising: she believes it when a command shows her
  neutral: {
    bR: [-0.15, 0.2, 0.25], bL: [-0.15, 0.2, 0.25], lidT: 0.36, lidB: 0.12, tilt: 0.1, eye: 1, pup: 0.95, shine: 0, gx: 0.1, gy: 0.1,
    curve: 0.02, mw: 0.62, side: 6, skew: 0.2, oh: 0, jaw: 0, blush: 0, pop: 0, sweat: 0, furrow: 0, grit: 0,
    theta: 0.85, bow: 0, flap: 0.1, neck: 1, stretch: 1, hx: 0, hy: 0, hz: 0,
  },
  happy: {
    bR: [0.55, -0.25, 0.8], bL: [0.55, -0.25, 0.8], lidT: 0.7, lidB: 0.62, tilt: 0, eye: 1.02, pup: 1.05, shine: 1, gx: 0, gy: -0.1,
    curve: 1, mw: 1.1, side: 0, skew: 0, oh: 0, jaw: 0, blush: 1, pop: 0, sweat: 0, furrow: 0, grit: 0,
    theta: 0.75, bow: -0.03, flap: 0.2, neck: 1.25, stretch: 1.03, hx: -0.05, hy: 0, hz: 0.12,
  },
  skeptical: {
    bR: [-0.55, 0.75, 0.15], bL: [1.15, -0.2, 0.9], lidT: 0.42, lidB: 0.24, tilt: 0.15, eye: 1, pup: 0.85, shine: 0, gx: 0.65, gy: 0.05,
    curve: -0.25, mw: 0.6, side: 34, skew: -0.7, oh: 0, jaw: 0, blush: 0, pop: 0, sweat: 0, furrow: 0, grit: 0,
    theta: 0.9, bow: 0.01, flap: 0.08, neck: 0.85, stretch: 1, hx: 0.05, hy: -0.22, hz: -0.14,
  },
  surprised: {
    bR: [1.55, -0.15, 1.0], bL: [1.55, -0.15, 1.0], lidT: -0.05, lidB: 0, tilt: 0, eye: 1.26, pup: 0.42, shine: 1, gx: 0, gy: 0,
    curve: 0, mw: 0.7, side: 0, skew: 0, oh: 0.7, jaw: 0, blush: 0, pop: 1, sweat: 0, furrow: 0, grit: 0,
    theta: 0.55, bow: -0.07, flap: 1.05, neck: 1.7, stretch: 1.08, hx: -0.12, hy: 0, hz: 0,
  },
  worried: {
    bR: [0.7, -1.0, 0.1], bL: [0.7, -1.0, 0.1], lidT: 0.1, lidB: 0.08, tilt: -0.5, eye: 1.08, pup: 0.8, shine: 0, gx: -0.25, gy: 0.25,
    curve: -0.75, mw: 0.66, side: -6, skew: 0.25, oh: 0, jaw: 0, blush: 0, pop: 0, sweat: 1, furrow: 0, grit: 0.6,
    theta: 1.25, bow: 0.05, flap: 0.02, neck: 0.55, stretch: 0.95, hx: 0.12, hy: 0.08, hz: 0.06,
  },
  // set, not angry: brows level and low, lids narrowed, jaw set
  determined: {
    bR: [-0.45, 0.55, 0.0], bL: [-0.45, 0.55, 0.0], lidT: 0.4, lidB: 0.2, tilt: 0.45, eye: 0.98, pup: 0.95, shine: 0, gx: 0, gy: 0.05,
    curve: -0.05, mw: 0.74, side: 0, skew: 0.3, oh: 0, jaw: 1, blush: 0, pop: 0, sweat: 0, furrow: 0, grit: 0,
    theta: 0.8, bow: 0.06, flap: 0.0, neck: 0.85, stretch: 0.98, hx: 0.1, hy: 0, hz: 0,
  },
  smug: {
    bR: [0.0, 0.35, 0.3], bL: [0.75, -0.2, 0.8], lidT: 0.54, lidB: 0.18, tilt: -0.1, eye: 1, pup: 0.95, shine: 0, gx: -0.55, gy: -0.05,
    curve: 0.6, mw: 0.85, side: 22, skew: 1, oh: 0, jaw: 0, blush: 0.6, pop: 0, sweat: 0, furrow: 0, grit: 0,
    theta: 0.8, bow: -0.04, flap: 0.18, neck: 1.1, stretch: 1.01, hx: -0.12, hy: 0.1, hz: 0.16,
  },
}
const NUM = Object.keys(EMO.neutral).filter((k) => typeof EMO.neutral[k] === 'number')
const _mixCache = new Map()
export function mixEmote(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  if (typeof emote === 'string' && _mixCache.has(emote)) return _mixCache.get(emote)
  const out = { bR: [0, 0, 0], bL: [0, 0, 0] }
  for (const k of NUM) out[k] = 0
  let tot = 0
  for (const k in w) {
    const v = w[k]
    const f = EMO[k]
    if (!f || !v) continue
    tot += v
    for (const n of NUM) out[n] += f[n] * v
    for (const b of ['bR', 'bL']) for (let i = 0; i < 3; i++) out[b][i] += f[b][i] * v
  }
  if (!tot) return mixEmote('neutral')
  for (const n of NUM) out[n] /= tot
  for (const b of ['bR', 'bL']) for (let i = 0; i < 3; i++) out[b][i] /= tot
  if (typeof emote === 'string') _mixCache.set(emote, out)
  return out
}

const q = (x, s = 0.05) => Math.round(x / s) * s

// ---------------------------------------------------------------- 1. the card
// tier: 'hi' (576 px, the ink boils) or 'lo' (288 px, still)
export function cardKey(P, tier) {
  return [
    P.bR.map((x) => q(x, 0.1)).join(','),
    P.bL.map((x) => q(x, 0.1)).join(','),
    q(P.lidT), q(P.lidB), q(P.tilt, 0.1), q(P.eye), q(P.blush, 0.5), q(P.furrow, 0.5),
    P.flapLift, P.pop > 0.5 ? 1 : 0, P.sweat > 0.5 ? 1 : 0, P.root ? 1 : 0, P.exec || '', tier === 'hi' ? P.boil : 0, tier,
  ].join('|')
}
export function cardTexture(slotFn, P, tier) {
  const key = cardKey(P, tier)
  return slotFn(key, () => canvasTex(drawCard(P, tier)))
}

// the eye's opening, as top and bottom lid polylines
function eyeShape(cx, cy, side, P, es) {
  const rx = EYE_RX * P.eye * es
  const ry = EYE_RY * P.eye * es
  const N = 28
  const inward = -side
  const top = []
  const bot = []
  let gap = 0
  for (let i = 0; i <= N; i++) {
    const u = -1 + (2 * i) / N
    const x = cx + u * rx
    const e = Math.sqrt(Math.max(0, 1 - u * u))
    const inner = u * inward
    let yt = cy - ry * e * (1 - 2 * P.lidT)
    yt += ry * 0.62 * e * (P.tilt > 0 ? (P.tilt * (1 + inner)) / 2 : (-P.tilt * (1 - inner)) / 2)
    let yb = cy + ry * e - P.lidB * ry * (e + 0.85 * e * e)
    if (yb < yt) yb = yt
    gap = Math.max(gap, yb - yt)
    top.push([x, yt])
    bot.push([x, yb])
  }
  return { top, bot, gap, rx, ry, N }
}

function drawCard(P, tier) {
  const sc = tier === 'hi' ? 1 : 0.5
  const c = canvas(FW * sc, FH * sc)
  const g = c.getContext('2d')
  g.scale(sc, sc)
  g.drawImage(paperBase(), 0, 0)
  const s = (tier === 'hi' ? P.boil : 0) * 17.17 + 3
  const ink = P.root ? PINK : NAVY
  const L = P.exec ? LAYOUT.exec : LAYOUT.self
  g.lineJoin = 'round'
  g.lineCap = 'round'

  if (P.exec) {
    // a printed program card: the program's name in heavy slab letters
    const name = P.exec
    g.save()
    g.fillStyle = MUST
    g.fillRect(40, 192, FW - 80, 20)
    g.fillStyle = ink
    let size = 210
    g.font = `900 ${size}px Rockwell, "Roboto Slab", "Courier New", Courier, serif`
    const w = g.measureText(name).width
    if (w > FW - 70) {
      size = Math.floor((size * (FW - 70)) / w)
      g.font = `900 ${size}px Rockwell, "Roboto Slab", "Courier New", Courier, serif`
    }
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.fillText(name, FW / 2, 178)
    // registration ticks in the corners: it came off a press
    g.strokeStyle = ink
    g.lineWidth = 4
    for (const [x, y, dx, dy] of [[30, 30, 1, 1], [FW - 30, 30, -1, 1]]) {
      g.beginPath()
      g.moveTo(x, y + dy * 22)
      g.lineTo(x, y)
      g.lineTo(x + dx * 22, y)
      g.stroke()
    }
    g.restore()
  } else {
    // the fringe's shadow, hatched in ink just under its cut edge
    g.save()
    g.beginPath()
    g.moveTo(0, 0)
    for (const [u, d] of FRINGE) g.lineTo((u + 0.5) * FW, (d / CARD_H) * FH + 26 + P.flapLift * -40)
    g.lineTo(FW, 0)
    g.closePath()
    g.clip()
    g.strokeStyle = P.root ? 'rgba(255,79,123,0.5)' : 'rgba(31,42,68,0.45)'
    g.lineWidth = 3
    for (let x = -FH; x < FW; x += 9) {
      g.beginPath()
      g.moveTo(x, 200)
      g.lineTo(x + 200, 0)
      g.stroke()
    }
    g.restore()
  }

  // cheeks: print hatching in mustard, never pink (pink means root)
  if (P.blush > 0.25) {
    for (const side of [-1, 1]) {
      const cx = FW / 2 + side * (L.edx + 40) * (P.exec ? 0.9 : 1)
      const cy = L.ey + 112 * L.es
      g.save()
      g.beginPath()
      g.ellipse(cx, cy, 46 * L.es, 20 * L.es, 0, 0, Math.PI * 2)
      g.clip()
      g.strokeStyle = MUST
      g.lineWidth = 5
      for (let k = -6; k <= 6; k++) {
        g.beginPath()
        g.moveTo(cx + k * 11 - 20, cy + 24)
        g.lineTo(cx + k * 11 + 20, cy - 24)
        g.stroke()
      }
      g.restore()
    }
  }

  g.fillStyle = ink
  for (const side of [-1, 1]) drawEye(g, FW / 2 + side * L.edx, L.ey, side, P, L.es, s + side, ink)
  for (const side of [-1, 1]) drawBrow(g, FW / 2 + side * L.edx, L.ey, side, side < 0 ? P.bR : P.bL, P, L.es, s + side * 3, ink)

  // nose: a small hook, pressure-tapered
  g.fillStyle = ink
  const ns = L.es
  brush(g, qb([FW / 2 + 10 * ns, L.ny], [FW / 2 - 18 * ns, L.ny + 38 * ns], [FW / 2 + 12 * ns, L.ny + 42 * ns]), press(2, 9, 0.7), s + 9)

  if (P.furrow > 0.5) {
    const by = L.ey - EYE_RY * P.eye * L.es - 30
    for (const d of [-1, 1]) brush(g, qb([FW / 2 + d * 9, by - 6], [FW / 2 + d * 13, by + 12], [FW / 2 + d * 8, by + 30], 8), press(2, 6), s + d * 5)
  }

  if (P.pop > 0.5) {
    for (const side of [-1, 1]) {
      const cx = FW / 2 + side * (L.edx + 100)
      const cy = L.ey - 116 * L.es
      for (const a of [-0.6, 0, 0.6]) {
        const ang = -Math.PI / 2 + side * (0.75 + a * 0.55)
        brush(g, [[cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14], [cx + Math.cos(ang) * 46, cy + Math.sin(ang) * 46]], (t) => 9 - 6 * t, s + a * 10)
      }
    }
  }
  if (P.sweat > 0.5) {
    const x = FW / 2 + L.edx + 118
    const y = L.ey - 44
    g.beginPath()
    g.moveTo(x, y - 34)
    g.bezierCurveTo(x + 6, y - 14, x + 22, y + 2, x + 18, y + 16)
    g.arc(x, y + 14, 18, 0.1, Math.PI - 0.1)
    g.bezierCurveTo(x - 22, y + 2, x - 6, y - 14, x, y - 34)
    g.fillStyle = TEAL
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = ink
    g.stroke()
    g.fillStyle = PAPER
    g.beginPath()
    g.ellipse(x - 6, y + 10, 4, 7, 0.3, 0, Math.PI * 2)
    g.fill()
  }

  // cut to the card's shape, and ink the cut edge with a broken, tapered
  // line: heavy along the top and jaw, gone at the cheeks
  g.globalCompositeOperation = 'destination-in'
  g.fillStyle = '#fff'
  headPath(g)
  g.fill()
  g.globalCompositeOperation = 'source-over'
  g.save()
  headPath(g)
  g.clip()
  g.fillStyle = ink
  const runs = []
  let run = []
  const dense = []
  for (let i = 0; i < OUTLINE.length; i++) {
    const a = OUTLINE[i]
    const b = OUTLINE[(i + 1) % OUTLINE.length]
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14))
    for (let k = 0; k < n; k++) dense.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)])
  }
  for (const p of dense) {
    const cheek = p[1] > 236 && p[1] < 372 && (p[0] < 40 || p[0] > FW - 40)
    if (cheek) {
      if (run.length > 1) runs.push(run)
      run = []
    } else run.push(p)
  }
  if (run.length > 1) runs.push(run)
  // the polygon starts at the top-left: join the last run onto the first
  if (runs.length > 1) runs[0] = runs.pop().concat(runs[0])
  for (const r of runs) brush(g, r, press(3, 22), s + r.length, 1.6)
  g.restore()

  // the eye whites are holes: the eyes behind show through
  g.globalCompositeOperation = 'destination-out'
  for (const side of [-1, 1]) {
    const E = eyeShape(FW / 2 + side * L.edx, L.ey, side, P, L.es)
    if (E.gap < 7) continue
    g.beginPath()
    E.top.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y + 2))
    for (let i = E.bot.length - 1; i >= 0; i--) g.lineTo(E.bot[i][0], E.bot[i][1] - 1)
    g.closePath()
    g.fill()
  }
  g.globalCompositeOperation = 'source-over'
  // and the lids go back over the hole's edge
  for (const side of [-1, 1]) drawLids(g, FW / 2 + side * L.edx, L.ey, side, P, L.es, s + side, ink)
  return c
}

function drawEye(g, cx, cy, side, P, es, s) {
  const E = eyeShape(cx, cy, side, P, es)
  if (E.gap >= 7) return
  // shut: a lash line, or a happy arch when the cheeks are up
  const up = P.lidB > 0.3
  const { rx } = E
  const mid = up ? cy - 20 * es : cy + 14 * es
  brush(g, qb([cx - rx, cy + (up ? 8 : 0) * es], [cx, mid + (up ? -18 : 14) * es], [cx + rx, cy + (up ? 8 : 0) * es], 18), press(2, 13), s)
  lash(g, [cx + side * rx, cy + (up ? 8 * es : 0)], side, s, up ? 0.5 : -0.4, es)
}
function drawLids(g, cx, cy, side, P, es, s, ink) {
  const E = eyeShape(cx, cy, side, P, es)
  if (E.gap < 7) return
  const { top, bot, N } = E
  g.fillStyle = ink
  // a heavy upper lid, pressure-tapered to a point at the inner corner
  brush(g, top, (t) => {
    const inner = side < 0 ? t : 1 - t
    return (lerp(13, 3, inner) * Math.min(1, 0.3 + 3 * Math.min(t, 1 - t)) + 2) * Math.max(0.6, es)
  }, s)
  const b0 = Math.round(N * 0.14)
  brush(g, bot.slice(b0, N - b0 + 1), press(1.5, 5), s + 5)
  lash(g, side < 0 ? top[0] : top[N], side, s, P.tilt * 0.6, es)
}
function lash(g, [x, y], side, s, droop = 0, es = 1) {
  const d = side * es
  brush(g, qb([x, y], [x + d * 16, y - (10 - droop * 10) * es], [x + d * 26, y - (24 - droop * 18) * es], 8), (t) => (7 * (1 - t) + 1) * Math.max(0.6, es), s + 31)
}

function drawBrow(g, cx, cy, side, [raise, tilt, arch], P, es, s, ink) {
  const inward = -side
  // her one signature: the left brow sits higher, always
  const sig = side > 0 ? 0.28 : 0
  const by = cy - (EYE_RY * P.eye + 34 + (raise + sig) * 30) * es
  const xi = cx + inward * 50 * es
  const xo = cx - inward * 74 * es
  const yi = by + tilt * 26 * es
  const yo = by - tilt * 8 * es + 8 * es
  const ctrl = [(xi + xo) / 2, (yi + yo) / 2 - (12 + arch * 22) * es]
  g.fillStyle = ink
  brush(g, qb([xi, yi], ctrl, [xo, yo], 20), (t) => (lerp(24, 4, t) + 4 * Math.sin(Math.PI * t)) * Math.max(0.65, es), s, 1.6)
}

// ---------------------------------------------------------------- 2. the eyes
// an ink pupil on a disc: plain, or with highlights (happy, surprised)
export function pupilTexture(shine) {
  return SMALL.get(`pupil|${shine}`, () => {
    const c = canvas(128, 128)
    const g = c.getContext('2d')
    g.fillStyle = INKD
    g.beginPath()
    g.arc(64, 64, 62, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = TEAL
    g.globalAlpha = 0.6
    g.lineWidth = 6
    g.beginPath()
    g.arc(64, 64, 44, 0, Math.PI * 2)
    g.stroke()
    g.globalAlpha = 1
    if (shine) {
      g.fillStyle = PAPER
      g.beginPath()
      g.ellipse(46, 40, 19, 21, -0.4, 0, Math.PI * 2)
      g.fill()
      g.beginPath()
      g.arc(86, 88, 8, 0, Math.PI * 2)
      g.fill()
    }
    return canvasTex(c)
  }).tex
}
// the disc the pupil sits on: paper, with the lid's shadow along its top
export function eyeballTexture() {
  return SMALL.get('eyeball', () => {
    const c = canvas(64, 128)
    const g = c.getContext('2d')
    const gr = g.createLinearGradient(0, 0, 0, 128)
    gr.addColorStop(0, '#c9c2b0')
    gr.addColorStop(0.3, PAPER)
    gr.addColorStop(1, PAPER)
    g.fillStyle = gr
    g.fillRect(0, 0, 64, 128)
    return canvasTex(c)
  }).tex
}

// ---------------------------------------------------------------- 3. the mouth
// An atlas: columns are visemes (0 A, 1 E, 2 O), rows are open levels 0, .25,
// .5, .75, 1; row 5 holds the cursor (col 0 lit, col 1 hollow).
export const MCOLS = 3
export const MROWS = 6
export function mouthKey(P, tier) {
  return [q(P.curve, 0.1), q(P.mw), Math.round(P.side / 4), q(P.skew, 0.1), q(P.grit, 0.5), q(P.oh, 0.25), P.jaw > 0.5 ? 1 : 0, P.root ? 1 : 0, tier === 'hi' ? P.boil : 0, tier].join('|')
}
export function mouthTexture(slotFn, P, tier) {
  return slotFn(mouthKey(P, tier), () => canvasTex(drawMouthAtlas(P, tier)))
}
function drawMouthAtlas(P, tier) {
  const cw = tier === 'hi' ? 225 : 112
  const ch = Math.round((cw * MH) / MW)
  const c = canvas(cw * MCOLS, ch * MROWS)
  const g = c.getContext('2d')
  const k = cw / MW
  const s0 = (tier === 'hi' ? P.boil : 0) * 17.17 + 14
  const ink = P.root ? PINK : NAVY
  for (let r = 0; r < MROWS; r++)
    for (let v = 0; v < MCOLS; v++) {
      if (r === MROWS - 1 && v > 1) continue
      g.save()
      g.translate(v * cw, r * ch)
      g.beginPath()
      g.rect(0, 0, cw, ch)
      g.clip()
      g.translate(cw / 2, ch * MOUTH_AT)
      g.scale(k, k)
      g.lineJoin = 'round'
      g.lineCap = 'round'
      const cursor = r === MROWS - 1 ? (v === 0 ? 'on' : 'off') : null
      drawMouth(g, P, cursor ? 0 : r * 0.25, v, cursor, s0, ink)
      g.restore()
    }
  return c
}
// a mouth drawn about (0, 0) in card pixels
function drawMouth(g, P, talk, vis, cursor, s, ink) {
  const mx = P.side
  const my = 0
  const w = 150 * P.mw
  const c = P.curve
  const open = Math.max(talk, P.oh)
  g.fillStyle = ink
  g.strokeStyle = ink
  if (open < 0.12) {
    const lY = my - c * 22 + P.skew * 10
    const rY = my - c * 22 - P.skew * 16
    const pts = qb([mx - w / 2, lY], [mx, my + c * 30 - P.skew * 4], [mx + w / 2, rY], 22)
    if (P.grit > 0.25) for (let i = 1; i < pts.length - 1; i++) pts[i][1] += Math.sin(i * 1.7) * 3.5 * P.grit
    if (cursor) {
      // her resting mouth is the prompt: a "$" in the corner, then the cursor
      // as a thick mustard underscore that blinks into a hollow frame
      g.save()
      g.font = '900 64px ui-monospace, Menlo, monospace'
      g.textAlign = 'right'
      g.textBaseline = 'middle'
      g.fillStyle = ink
      g.fillText('$', mx - w / 2 - 4, lY - 6)
      g.restore()
      const band = 26
      const L = []
      const R = []
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)]
        const b = pts[Math.min(pts.length - 1, i + 1)]
        let tx = b[0] - a[0]
        let ty = b[1] - a[1]
        const l = Math.hypot(tx, ty) || 1
        tx /= l
        ty /= l
        L.push([pts[i][0] - ty * band * 0.5, pts[i][1] + tx * band * 0.5])
        R.push([pts[i][0] + ty * band * 0.5, pts[i][1] - tx * band * 0.5])
      }
      g.beginPath()
      L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + j(i, s) * 1.4, y + j(i + 3, s) * 1.4))
      for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0] + j(i + 40, s) * 1.4, R[i][1] + j(i + 43, s) * 1.4)
      g.closePath()
      if (cursor === 'on') {
        g.fillStyle = P.root ? PINK : MUST
        g.fill()
      }
      g.lineWidth = cursor === 'on' ? 6 : 7
      g.strokeStyle = ink
      g.stroke()
      return
    }
    brush(g, pts, press(2.5, 13), s)
    // dimples at the ends of a real smile, a tuck at the end of a smirk
    if (c > 0.45) for (const d of [-1, 1]) brush(g, qb([mx + (d * w) / 2 - d * 4, (d < 0 ? lY : rY) - 12], [mx + (d * w) / 2 + d * 10, d < 0 ? lY : rY], [mx + (d * w) / 2 - d * 2, (d < 0 ? lY : rY) + 12], 6), press(1.5, 5), s + d)
    if (Math.abs(P.skew) > 0.5 || P.jaw > 0.5) {
      const d = P.skew >= 0 ? 1 : -1
      const y = d > 0 ? rY : lY
      brush(g, qb([mx + (d * w) / 2 - d * 6, y - 11], [mx + (d * w) / 2 + d * 9, y - 2], [mx + (d * w) / 2 + d * 4, y + 9], 6), press(1.5, 5.5), s + 7)
    }
    if (P.jaw > 0.5) {
      // a set jaw: the chin pushed up under a pressed mouth
      brush(g, qb([mx - 30, my + 40], [mx, my + 30], [mx + 30, my + 40], 8), press(1.5, 6), s + 8)
    }
    if (c < -0.5) brush(g, qb([mx - 16, my + 34], [mx, my + 38], [mx + 16, my + 34], 6), press(1.5, 4), s + 8)
    return
  }
  // speaking / open: A (open jaw), E (wide, teeth), O (round)
  const a = open
  const path = []
  const round = vis === 2 || (P.oh > 0.3 && vis === 0)
  if (round) {
    const rx = 16 + 20 * a
    const ry = 18 + 36 * a
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * Math.PI * 2
      path.push([mx + Math.sin(t) * rx, my + 4 + ry * 0.35 - Math.cos(t) * ry])
    }
  } else {
    const wide = vis === 1 ? 1.12 : 0.88
    const h = vis === 1 ? 12 + 36 * a : 16 + 56 * a
    const ww = w * wide * (0.8 + 0.2 * a)
    const lY = my - c * 16 + P.skew * 8
    const rY = my - c * 16 - P.skew * 12
    const top = qb([mx - ww / 2, lY], [mx, my + c * 14 - (vis === 1 ? 4 : 0)], [mx + ww / 2, rY], 14)
    const bot = qb([mx + ww / 2, rY], [mx, my + h * 1.6 + c * 8], [mx - ww / 2, lY], 14)
    path.push(...top, ...bot.slice(1, -1))
  }
  const trace = () => {
    g.beginPath()
    path.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + j(i, s) * 1.2, y + j(i + 9, s) * 1.2))
    g.closePath()
  }
  trace()
  g.fillStyle = INKD
  g.fill()
  g.save()
  g.clip()
  // tongue, in the mustard ink
  g.fillStyle = '#d4982c'
  g.beginPath()
  g.ellipse(mx + 6, my + 26 + 48 * a, 32 + 8 * a, 22 + 8 * a, 0, 0, Math.PI * 2)
  g.fill()
  if (!round && (a > 0.3 || vis === 1)) {
    g.fillStyle = PAPER
    const ty = my + (vis === 1 ? 9 : 5) - c * 4
    g.fillRect(mx - 120, my - 60, 240, ty - (my - 60))
    g.strokeStyle = 'rgba(31,42,68,0.35)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(mx - 120, ty)
    g.lineTo(mx + 120, ty)
    g.stroke()
  }
  g.restore()
  g.lineWidth = 6
  g.strokeStyle = ink
  trace()
  g.stroke()
}

// ---------------------------------------------------------------- the card's edge and back
// The card is a pad of cards: its edge shows the page stack
let _rim
export function rimTexture() {
  if (_rim) return _rim
  const c = canvas(16, 64)
  const g = c.getContext('2d')
  g.fillStyle = '#e9dfc4'
  g.fillRect(0, 0, 16, 64)
  g.fillStyle = 'rgba(31,42,68,0.55)'
  for (let k = 1; k < 6; k++) g.fillRect(0, k * 10.6, 16, 2)
  g.fillStyle = NAVY
  g.fillRect(0, 0, 16, 5)
  g.fillRect(0, 59, 16, 5)
  _rim = canvasTex(c)
  _rim.wrapS = THREE.RepeatWrapping
  return _rim
}
// the back: navy card folded once corner to corner, the PID stamped low
// (mirrored, because the uv runs left to right seen from the front)
let _back
export function backTexture() {
  if (_back) return _back
  const c = canvas(288, 256)
  const g = c.getContext('2d')
  g.fillStyle = NAVY
  g.fillRect(0, 0, 288, 256)
  g.strokeStyle = 'rgba(255,255,255,0.05)'
  g.lineWidth = 2
  for (let i = 0; i < 14; i++) {
    const x = 20 + i * 19 + hash(i) * 8
    g.beginPath()
    g.moveTo(x, 0)
    g.quadraticCurveTo(x - 10, 120, x + 6, 256)
    g.stroke()
  }
  // two creases, a valley and its light ridge
  for (const [x0, y0, x1, y1] of [[0, 30, 288, 220], [288, 50, 40, 256]]) {
    g.strokeStyle = 'rgba(10,14,26,0.6)'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x1, y1)
    g.stroke()
    g.strokeStyle = 'rgba(120,140,190,0.35)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(x0, y0 + 3)
    g.lineTo(x1, y1 + 3)
    g.stroke()
  }
  g.save()
  g.translate(144, 214)
  g.scale(-1, 1)
  g.rotate(-0.05)
  g.fillStyle = 'rgba(244,236,216,0.8)'
  g.strokeStyle = 'rgba(244,236,216,0.8)'
  g.font = '900 22px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('PID 2048', 0, 1)
  g.lineWidth = 2.5
  g.strokeRect(-62, -15, 124, 30)
  g.restore()
  _back = canvasTex(c)
  return _back
}

// ---------------------------------------------------------------- hands
// Cut cream card, a deckled scissor edge, an ink line round it, a mustard
// folded cuff. Three chunky fingers and a thumb. Wrist at the bottom centre.
const _hands = new Map()
export const HAND_SHAPES = ['open', 'point', 'fist', 'hold', 'spread']
export function handTexture(shape) {
  if (!_hands.has(shape)) _hands.set(shape, canvasTex(drawHand(shape)))
  return _hands.get(shape)
}
// a scissor-cut polygon round a capsule from (x0,y0) to (x1,y1), radius r
function cutCapsule(x0, y0, x1, y1, r, seed) {
  const pts = []
  const a = Math.atan2(y1 - y0, x1 - x0)
  const n = 7
  for (let i = 0; i <= n; i++) {
    const t = a + Math.PI / 2 + (i / n) * Math.PI
    pts.push([x0 + Math.cos(t) * r, y0 + Math.sin(t) * r])
  }
  for (let i = 0; i <= n; i++) {
    const t = a - Math.PI / 2 + (i / n) * Math.PI
    pts.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r])
  }
  return pts.map(([x, y], i) => [x + j(i, seed) * 3.2, y + j(i + 20, seed) * 3.2])
}
function cutBlob(cx, cy, rx, ry, seed, n = 13) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    pts.push([cx + Math.cos(t) * rx + j(i, seed) * 4, cy + Math.sin(t) * ry + j(i + 9, seed) * 4])
  }
  return pts
}
function drawHand(shape) {
  const c = canvas(160, 160)
  const g = c.getContext('2d')
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const polys = []
  let creases = []
  if (shape === 'open' || shape === 'spread') {
    const sp = shape === 'spread' ? 1 : 0
    polys.push(cutBlob(80, 98, 31, 28, 1))
    const fingers = [[-20, 40, -0.22], [0, 48, 0], [20, 40, 0.22]]
    fingers.forEach(([dx, l, a], i) => {
      const aa = a * (1 + sp * 1.4)
      polys.push(cutCapsule(80 + dx * 0.8, 88, 80 + dx * 0.8 + Math.sin(aa) * l, 88 - Math.cos(aa) * l, 12, 3 + i))
    })
    polys.push(cutCapsule(56, 106, 32 - sp * 8, 82 - sp * 8, 11, 9))
    creases = [[[66, 110], [80, 116], [96, 106]]]
  } else if (shape === 'point') {
    polys.push(cutBlob(80, 100, 30, 28, 2))
    polys.push(cutCapsule(86, 86, 90, 24, 12, 4))
    polys.push(cutCapsule(58, 104, 76, 112, 10, 5))
    creases = [[[66, 76], [66, 90]], [[76, 76], [76, 90]]]
  } else {
    // fist / hold: a chunky block of knuckles
    polys.push(cutBlob(80, 96, 33, 30, 6))
    polys.push(cutCapsule(56, 78, 104, 78, 15, 7))
    if (shape === 'hold') polys.push(cutCapsule(54, 100, 46, 60, 11, 8))
    else polys.push(cutCapsule(58, 104, 86, 106, 10, 8))
    creases = [[[72, 66], [72, 86]], [[88, 66], [88, 86]]]
  }
  const cuff = [[54, 124], [106, 124], [108, 158], [52, 158]]
  const trace = (pts) => {
    g.beginPath()
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
    g.closePath()
  }
  // ink pass, then paper on top: only the outer edge stays inked
  g.strokeStyle = g.fillStyle = NAVY
  g.lineWidth = 11
  for (const p of [...polys, cuff]) {
    trace(p)
    g.stroke()
    g.fill()
  }
  g.fillStyle = CREAM
  for (const p of polys) {
    trace(p)
    g.fill()
  }
  // the folded cuff: mustard with its turned-back edge in cream
  g.fillStyle = MUST
  trace(cuff)
  g.fill()
  g.fillStyle = '#c99327'
  trace([[52, 146], [108, 140], [108, 158], [52, 158]])
  g.fill()
  g.strokeStyle = NAVY
  g.lineWidth = 3.5
  g.beginPath()
  g.moveTo(52, 146)
  g.lineTo(108, 140)
  g.stroke()
  g.lineWidth = 4
  for (const cr of creases) {
    g.beginPath()
    cr.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
    g.stroke()
  }
  return c
}

// ---------------------------------------------------------------- the hat stamp
// A rubber stamp on the crown: "$" in a ring (mustard on navy), a cream "#"
// on a pink crown under root, or the program's name on an exec'd copy.
export function stampTexture(kind, root) {
  return SMALL.get(`stamp|${kind}|${root}`, () => canvasTex(drawStamp(kind, root))).tex
}
function drawStamp(kind, root) {
  const c = canvas(256, 256)
  const g = c.getContext('2d')
  const ink = root ? CREAM : kind === '$' ? MUST : NAVY
  const text = kind === '$' ? (root ? '#' : '$') : (root ? '#' : '') + kind
  g.translate(128, 128)
  g.rotate(-0.1)
  g.strokeStyle = g.fillStyle = ink
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (kind === '$') {
    g.lineWidth = 14
    g.beginPath()
    g.arc(0, 0, 108, 0, Math.PI * 2)
    g.stroke()
    g.font = `900 ${root ? 190 : 160}px ui-monospace, Menlo, monospace`
    g.fillText(text, 0, 8)
  } else {
    g.lineWidth = 12
    g.beginPath()
    g.roundRect(-118, -62, 236, 124, 14)
    g.stroke()
    g.font = `900 ${text.length > 3 ? 64 : 92}px ui-monospace, Menlo, monospace`
    g.fillText(text, 0, 6)
  }
  // rubber-stamp grain
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 200; i++) {
    g.beginPath()
    g.arc((hash(i * 4.1) - 0.5) * 240, (hash(i * 5.3) - 0.5) * 240, 1 + hash(i * 7.7) * 4, 0, Math.PI * 2)
    g.fill()
  }
  return c
}

// ---------------------------------------------------------------- emote marks
// Paper cut-outs floating by her head; they read when she is sixty pixels
// tall. No pink here: pink is for root and for errors.
export const MARKS = { surprised: '!', skeptical: '?', worried: 'scribble', determined: 'speed', happy: 'sparkle', smug: 'sparkle' }
export function markTexture(kind) {
  return SMALL.get(`mark|${kind}`, () => canvasTex(drawMark(kind))).tex
}
function drawMark(kind) {
  const c = canvas(192, 192)
  const g = c.getContext('2d')
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.translate(96, 96)
  if (kind === '!' || kind === '?') {
    g.font = '900 170px ui-rounded, system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.rotate(kind === '!' ? 0.12 : -0.12)
    g.lineWidth = 22
    g.strokeStyle = NAVY
    g.strokeText(kind, 0, 8)
    g.fillStyle = kind === '!' ? MUST : TEAL
    g.fillText(kind, 0, 8)
  } else if (kind === 'speed') {
    // two short speed lines: set, moving, not angry
    for (const [w, col] of [[28, NAVY], [14, MUST]]) {
      g.lineWidth = w
      g.strokeStyle = col
      for (const [y, l] of [[-30, 120], [26, 90]]) {
        g.beginPath()
        g.moveTo(-70, y + 10)
        g.lineTo(-70 + l, y - 10)
        g.stroke()
      }
    }
  } else if (kind === 'scribble') {
    for (const [w, col] of [[22, NAVY], [9, CREAM]]) {
      g.lineWidth = w
      g.strokeStyle = col
      g.beginPath()
      for (let i = 0; i <= 60; i++) {
        const a = i * 0.42
        const r = 28 + Math.sin(i * 0.9) * 12
        g[i ? 'lineTo' : 'moveTo'](-50 + i * 1.7 + Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.75)
      }
      g.stroke()
    }
  } else if (kind === 'sparkle') {
    const star = (x, y, r) => {
      g.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const rr = i % 2 ? r * 0.28 : r
        g.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr)
      }
      g.closePath()
    }
    for (const [x, y, r] of [[-10, 0, 66], [52, -52, 30], [44, 50, 22]]) {
      star(x, y, r)
      g.lineWidth = 14
      g.strokeStyle = NAVY
      g.stroke()
      g.fillStyle = MUST
      g.fill()
    }
  }
  return c
}

// ---------------------------------------------------------------- props
let _fan
// .bash_history as a fan-folded print-out: six panels of commands
export const FAN_ROWS = 6
export function fanTexture() {
  if (_fan) return _fan
  const c = canvas(256, 64 * FAN_ROWS)
  const g = c.getContext('2d')
  g.fillStyle = PAPER
  g.fillRect(0, 0, c.width, c.height)
  const lines = ['$ whoami', '$ ps aux', '$ ls -la /tmp', '$ cat /proc/2048/status', '$ grep -r cron /etc', '$ sudo kill -9 666', '$ history | tail', '$ dmesg | less', '$ find / -user ?', '$ lsof -p 1337', '$ df -h', '$ who']
  g.font = '700 20px ui-monospace, Menlo, monospace'
  for (let p = 0; p < FAN_ROWS; p++) {
    const y0 = p * 64
    g.fillStyle = 'rgba(0,0,0,0.06)'
    g.fillRect(0, y0, c.width, 3)
    g.fillStyle = 'rgba(31,42,68,0.25)'
    for (const x of [10, 246])
      for (const y of [16, 48]) {
        g.beginPath()
        g.arc(x, y0 + y, 4, 0, Math.PI * 2)
        g.fill()
      }
    for (let k = 0; k < 2; k++) {
      const s = lines[(p * 2 + k) % lines.length]
      g.fillStyle = s.includes('sudo') || s.includes('kill') ? PINK : NAVY
      g.fillText(s, 24, y0 + 26 + k * 24)
    }
  }
  _fan = canvasTex(c)
  return _fan
}
let _slip
export function slipTexture() {
  if (_slip) return _slip
  const c = canvas(128, 200)
  const g = c.getContext('2d')
  g.fillStyle = PAPER
  g.fillRect(0, 0, 128, 200)
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.moveTo(0, 0)
  for (let x = 0; x <= 128; x += 8) g.lineTo(x, 4 + (x % 16 ? 6 : 0))
  g.lineTo(128, 0)
  g.fill()
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = NAVY
  g.font = '800 17px ui-monospace, Menlo, monospace'
  g.fillText('PID  CMD', 10, 34)
  g.fillStyle = 'rgba(31,42,68,0.7)'
  for (let i = 0; i < 8; i++) g.fillRect(10, 48 + i * 17, 26 + ((i * 37) % 64), 6)
  g.fillStyle = PINK
  g.fillRect(10, 48 + 5 * 17, 90, 6)
  _slip = canvasTex(c)
  return _slip
}
export function paperTexture() {
  return SMALL.get('paper', () => canvasTex(paperBase())).tex
}
export { clamp, lerp, sstep }
