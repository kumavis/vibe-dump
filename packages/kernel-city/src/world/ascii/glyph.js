// Typeset puppets, part 1: the type case. Every piece of an ASCII cast member
// is a character from the Text Mode city's own 8x16 console font (or its
// finer 16x32 cut), extruded into a slug of metal type: the glyph's lit
// pixels become a solid with flat walls. Colour lives in the vertices — the
// 16-colour VGA palette, plus each colour's dim partner in `color2` for the
// night mood (mood.js) — so every piece a joint carries merges into ONE mesh
// on the figure's ONE material.
//
//   mask(ch, res)                      -> { w, h, bits }  (res 1: 8x16, 2: 16x32)
//   slug(ch, opts)                     -> BufferGeometry (a fresh, placed copy)
//     opts: { w, h, d, res, color, dim, crop, at:[x,y,z], rot:[x,y,z],
//             anchor:[ax,ay], flip, shade, bake }
//   line(text, opts)                   -> slugs side by side in cells
//   cast(pieces)                       -> one merged BufferGeometry
//   typeMesh(pieces, mat)              -> Mesh (userData.ascii, noBake)
//   vga(c), toVGA(hex), DIM            the palette, and the toon inks mapped onto it
//   cellTexture(lines, opts)           console text on a nearest-filtered,
//                                      mipmapped texture (fades to its average
//                                      coverage at distance, so it never shimmers)
//   stripTexture(segments, opts)       one line of console text, segments
//                                      [{ text, fg }], for tapes and ribbons
//
// Custom marks the console font lacks: ◯ (a clean ring with no font nub,
// for heads), ‿ ⌒ (smile / frown), the talking mouths m:* (face.js),
// ● (hands), ◢ ◣ (coat skirts).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { glyph as cellGlyph, PAL as CELLPAL } from '../sets/textmode/cells.js'

// ---------------------------------------------------------------- the palette
export const PAL = Object.fromEntries(Object.entries(CELLPAL).map(([k, [r, g, b]]) => [k, new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace)]))
export const CSS = Object.fromEntries(Object.entries(CELLPAL).map(([k, [r, g, b]]) => [k, `rgb(${r},${g},${b})`]))
// each colour's night partner: bright -> its dim twin; the dims hold
export const DIM = { W: 'w', Y: 'y', C: 'c', B: 'b', G: 'g', R: 'r', M: 'm', K: 'K', w: 'w', y: 'y', c: 'c', b: 'b', g: 'g', r: 'r', m: 'm', k: 'k' }
export function vga(c) {
  if (c?.isColor) return c
  if (typeof c === 'string' && PAL[c]) return PAL[c]
  return new THREE.Color(c)
}
// a toon ink, mapped onto the sixteen: no magenta in Text Mode; pinks are
// the error red, navy is the console's dark blue, teal is dark cyan
const TOON = { '#f2e8d5': 'W', '#fbf7ee': 'W', '#1f2a44': 'b', '#1b2140': 'b', '#ff4f7b': 'R', '#0e9c9a': 'c', '#e7b03a': 'Y', '#0a6e6c': 'c', '#5b6684': 'w', '#ffc2d1': 'W', '#e9dcc2': 'w', '#2a2a33': 'K' }
export function toVGA(hex) {
  if (typeof hex === 'string' && PAL[hex] && hex.length === 1) return hex
  const key = typeof hex === 'string' ? hex.toLowerCase() : null
  if (key && TOON[key]) return TOON[key]
  const c = new THREE.Color(hex)
  const hsl = {}
  c.getHSL(hsl)
  if (hsl.s > 0.45 && (hsl.h > 0.85 || hsl.h < 0.03)) return 'R'
  const s = c.clone().convertLinearToSRGB()
  let best = 'w'
  let bd = 1e9
  for (const [k, [r, g, b]] of Object.entries(CELLPAL)) {
    if (k === 'm' || k === 'M') continue
    const d = (s.r * 255 - r) ** 2 + (s.g * 255 - g) ** 2 + (s.b * 255 - b) ** 2
    if (d < bd) {
      bd = d
      best = k
    }
  }
  return best
}

// ---------------------------------------------------------------- masks
const BLOCKS = new Set('█▀▄▌▐░▒▓■▪·▲▼►◄≈╱╲_─│┌┐└┘├┤┬┴┼═║╔╗╚╝╠╣╦╩╬'.split(''))
const rows = (list) => list.map((r) => [...r].map((c) => (c === '#' ? 1 : 0)))
const CUSTOM = {
  '‿': rows(['........', '........', '........', '........', '........', '........', '........', '#......#', '#......#', '.#....#.', '..####..', '........', '........', '........', '........', '........']),
  '⌒': rows(['........', '........', '........', '........', '........', '........', '........', '..####..', '.#....#.', '#......#', '#......#', '........', '........', '........', '........', '........']),
  '●': rows(['........', '........', '........', '........', '..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..', '........', '........', '........', '........']),
}
const proc = (w, h, f) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (f(x + 0.5, y + 0.5) ? 1 : 0)))
CUSTOM['◢'] = proc(8, 16, (x, y) => x >= 8 - (y * 8) / 16)
CUSTOM['◣'] = proc(8, 16, (x, y) => x <= (y * 8) / 16)
// the head ring: a clean ellipse, 16x32 cells with walls 3 px thick (no nubs)
CUSTOM['◯'] = proc(16, 32, (x, y) => {
  const r = Math.hypot((x - 8) / 8, (y - 16) / 16)
  const ri = Math.hypot((x - 8) / 5.2, (y - 16) / 12.6)
  return r <= 1 && ri > 1
})
// a filled oval (screens, bodies)
CUSTOM['⬮'] = proc(16, 32, (x, y) => Math.hypot((x - 8) / 8, (y - 16) / 16) <= 1)
// the watchman's lantern: a sun, ☼ (a ring and eight rays), 16x32
CUSTOM['☼'] = proc(16, 32, (x, y) => {
  const dx = x - 8
  const dy = (y - 16) / 2
  const r = Math.hypot(dx, dy)
  if (r <= 4.2 && r >= 2.4) return true
  if (r < 5.2 || r > 7.8) return false
  const a = Math.atan2(dy, dx) / (Math.PI / 4)
  return Math.abs(a - Math.round(a)) < 0.14
})
// a fat disc edge in profile: ( ) as one solid lens
CUSTOM['⦶'] = proc(8, 16, (x, y) => Math.abs(x - 4) <= 4 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 8) ** 2)))
// the typed mouths (face.js), for calm speech: the shut line sags open a
// little (m:sag), drops to a small solid bar (m:bar) and, only at the
// loudest, parts into a flat lens (m:part); a smile talks through a D
// (m:grin, m:grin2), a frown through an upturned lip and D (m:pout, m:fret);
// surprise is a small soft oval (m:oh). 16 px wide, 2-3 px lips, always far
// wider than tall: never the round, screaming O.
const inOval = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1
const lips = (w, h, s = 2) => proc(w, h, (x, y) => inOval(x, y, w / 2, h / 2, w / 2, h / 2) && !inOval(x, y, w / 2, h / 2, w / 2 - s * 1.3, h / 2 - s))
const lipsD = (h, up, s = 2) =>
  proc(16, h, (x, y0) => {
    const y = up ? h - y0 : y0
    return y <= s || (inOval(x, y, 8, 0, 8, h) && !inOval(x, y, 8, 0, 8 - s * 1.3, h - s))
  })
CUSTOM['m:sag'] = rows(['################', '################', '..############..', '.....######.....'])
CUSTOM['m:bar'] = proc(16, 5, (x, y) => inOval(x, y, 8, 2.5, 8, 3.5) && (Math.abs(x - 8) < 7 || (y > 1 && y < 4)))
CUSTOM['m:part'] = lips(16, 7, 3)
CUSTOM['m:grin'] = lipsD(5, false)
CUSTOM['m:grin2'] = lipsD(7, false)
CUSTOM['m:fret'] = lipsD(5, true)
CUSTOM['m:pout'] = lipsD(4, true)
CUSTOM['m:oh'] = lips(12, 8)

const _masks = new Map()
let _fc = null
function fontMask(ch, res, weight) {
  const W = 8 * res
  const H = 16 * res
  const k = 32 / W
  if (!_fc) {
    _fc = document.createElement('canvas')
    _fc.width = 32
    _fc.height = 64
  }
  const g = _fc.getContext('2d', { willReadFrequently: true })
  g.clearRect(0, 0, 32, 64)
  g.fillStyle = '#fff'
  g.font = `${weight} 50px Monaco, Menlo, "DejaVu Sans Mono", "Courier New", monospace`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillText(ch, 14.5, 47)
  const d = g.getImageData(0, 0, 32, 64).data
  const bits = new Uint8Array(W * H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += d[((y * k + j) * 32 + x * k + i) * 4 + 3]
      bits[y * W + x] = s / (k * k * 255) > 0.42 ? 1 : 0
    }
  return bits
}
export function mask(ch, res = 1, weight = 'bold') {
  const key = `${ch}|${res}|${weight}`
  let m = _masks.get(key)
  if (m) return m
  if (CUSTOM[ch]) {
    const src = CUSTOM[ch]
    const sh = src.length
    const sw = src[0].length
    // custom marks are drawn at their own size; res only upsamples 8x16 ones
    const k = sw === 8 ? res : 1
    const W = sw * k
    const H = sh * k
    const bits = new Uint8Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bits[y * W + x] = src[Math.floor(y / k)][Math.floor(x / k)]
    m = { w: W, h: H, bits }
  } else {
    const W = 8 * res
    const H = 16 * res
    let bits
    const src = BLOCKS.has(ch) || (res === 1 && weight === 'bold') ? cellGlyph(ch) : null
    if (src) {
      bits = new Uint8Array(W * H)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bits[y * W + x] = src[Math.floor(y / res) * 8 + Math.floor(x / res)]
    } else bits = fontMask(ch, res, weight)
    m = { w: W, h: H, bits }
  }
  _masks.set(key, m)
  return m
}
function bbox(m) {
  let x0 = m.w
  let y0 = m.h
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (m.bits[y * m.w + x]) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
  if (x1 < 0) return { x0: 0, y0: 0, x1: m.w - 1, y1: m.h - 1 }
  return { x0, y0, x1, y1 }
}

// ---------------------------------------------------------------- slugs
// optional per-wall shade, baked for the unlit (face) material; the lit
// material shades by a fixed world key light instead (mood.js)
const SHADE = { front: 1, back: 0.62, top: 0.86, bottom: 0.5, side: 0.7 }
const _slugs = new Map()
const _e = new THREE.Euler()
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _p = new THREE.Vector3()

// the raw slug: pixel units, x right, y up, z out of the page; front at z = +d/2.
// The vertex colour holds the wall's shade (applied only when bake is set).
function rawSlug(ch, { res = 1, weight = 'bold', crop = true, d = 4, flip = false } = {}) {
  let m = mask(ch, res, weight)
  if (flip) {
    const bits = new Uint8Array(m.w * m.h)
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) bits[y * m.w + x] = m.bits[y * m.w + m.w - 1 - x]
    m = { ...m, bits }
  }
  const b = crop ? bbox(m) : { x0: 0, y0: 0, x1: m.w - 1, y1: m.h - 1 }
  const on = (x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && m.bits[y * m.w + x] === 1
  const pos = []
  const col = []
  const nrm = []
  const quad = (a, bq, c, dq, n, s) => {
    for (const v of [a, bq, c, a, c, dq]) {
      pos.push(v[0], v[1], v[2])
      col.push(s, s, s)
      nrm.push(n[0], n[1], n[2])
    }
  }
  const z0 = -d / 2
  const z1 = d / 2
  const Y = (y) => b.y1 + 1 - y
  const X = (x) => x - b.x0
  const used = new Uint8Array(m.w * m.h)
  for (let y = b.y0; y <= b.y1; y++)
    for (let x = b.x0; x <= b.x1; x++) {
      if (!on(x, y) || used[y * m.w + x]) continue
      let x2 = x
      while (x2 + 1 <= b.x1 && on(x2 + 1, y) && !used[y * m.w + x2 + 1]) x2++
      let y2 = y
      grow: while (y2 + 1 <= b.y1) {
        for (let i = x; i <= x2; i++) if (!on(i, y2 + 1) || used[(y2 + 1) * m.w + i]) break grow
        y2++
      }
      for (let j = y; j <= y2; j++) for (let i = x; i <= x2; i++) used[j * m.w + i] = 1
      const xa = X(x)
      const xb = X(x2 + 1)
      const ya = Y(y2 + 1)
      const yb = Y(y)
      quad([xa, ya, z1], [xb, ya, z1], [xb, yb, z1], [xa, yb, z1], [0, 0, 1], SHADE.front)
      quad([xb, ya, z0], [xa, ya, z0], [xa, yb, z0], [xb, yb, z0], [0, 0, -1], SHADE.back)
    }
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      if (!(on(x, y) && !on(x, y - 1))) continue
      let x2 = x
      while (on(x2 + 1, y) && !on(x2 + 1, y - 1)) x2++
      const yy = Y(y)
      quad([X(x), yy, z1], [X(x2 + 1), yy, z1], [X(x2 + 1), yy, z0], [X(x), yy, z0], [0, 1, 0], SHADE.top)
      x = x2
    }
    for (let x = b.x0; x <= b.x1; x++) {
      if (!(on(x, y) && !on(x, y + 1))) continue
      let x2 = x
      while (on(x2 + 1, y) && !on(x2 + 1, y + 1)) x2++
      const yy = Y(y + 1)
      quad([X(x), yy, z0], [X(x2 + 1), yy, z0], [X(x2 + 1), yy, z1], [X(x), yy, z1], [0, -1, 0], SHADE.bottom)
      x = x2
    }
  }
  for (let x = b.x0; x <= b.x1; x++) {
    for (let y = b.y0; y <= b.y1; y++) {
      if (!(on(x, y) && !on(x - 1, y))) continue
      let y2 = y
      while (on(x, y2 + 1) && !on(x - 1, y2 + 1)) y2++
      const xx = X(x)
      quad([xx, Y(y2 + 1), z0], [xx, Y(y2 + 1), z1], [xx, Y(y), z1], [xx, Y(y), z0], [-1, 0, 0], SHADE.side)
      y = y2
    }
    for (let y = b.y0; y <= b.y1; y++) {
      if (!(on(x, y) && !on(x + 1, y))) continue
      let y2 = y
      while (on(x, y2 + 1) && !on(x + 1, y2 + 1)) y2++
      const xx = X(x + 1)
      quad([xx, Y(y2 + 1), z1], [xx, Y(y2 + 1), z0], [xx, Y(y), z0], [xx, Y(y), z1], [1, 0, 0], SHADE.side)
      y = y2
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('color2', new THREE.Float32BufferAttribute(col.slice(), 3))
  g.userData.px = { w: b.x1 - b.x0 + 1, h: b.y1 - b.y0 + 1 }
  return g
}

// A slug placed and sized in metres. w/h: the size the glyph's (cropped)
// box is stretched to; give only one to keep the pixels square. d: depth.
// anchor: which point of the box sits at `at` ([0,0] centre, [-1,1] top-left).
// color: palette letter (or hex); dim: its night partner (default DIM[color]).
// bake: multiply the per-wall shade in (for the unlit face material).
export function slug(ch, o = {}) {
  const { w, h, d = 0.1, res = 1, weight = 'bold', crop = true, flip = false, color = 'W', dim, at = [0, 0, 0], rot = [0, 0, 0], anchor = [0, 0], shade = 1, bake = false } = o
  const key = JSON.stringify([ch, res, weight, crop, flip])
  if (!_slugs.has(key)) _slugs.set(key, rawSlug(ch, { res, weight, crop, flip, d: 1 }))
  const base = _slugs.get(key)
  const { w: pw, h: ph } = base.userData.px
  let sx = w != null ? w / pw : null
  let sy = h != null ? h / ph : null
  if (sx == null && sy == null) sx = sy = 0.02
  if (sx == null) sx = sy
  if (sy == null) sy = sx
  const g = base.clone()
  g.translate(-pw * (0.5 + anchor[0] / 2), -ph * (0.5 + anchor[1] / 2), 0)
  _m.compose(_p.set(...at), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.set(sx, sy, d))
  g.applyMatrix4(_m)
  const c = vga(color)
  const c2 = vga(dim ?? (typeof color === 'string' && DIM[color] ? DIM[color] : color))
  const C = g.attributes.color
  const C2 = g.attributes.color2
  for (let i = 0; i < C.count; i++) {
    const s = (bake ? C.getX(i) : 1) * shade
    C.setXYZ(i, c.r * s, c.g * s, c.b * s)
    C2.setXYZ(i, c2.r * s, c2.g * s, c2.b * s)
  }
  return g
}
// a row of characters, each its own slug, side by side in cells
export function line(text, o = {}) {
  const { cw = 0.1, ch = 0.2, gap = 0, at = [0, 0, 0], anchor = 0, rot, ...rest } = o
  const chars = [...text]
  const W = chars.length * cw
  const x0 = -(W * (1 + anchor)) / 2
  const pieces = chars.map((c, i) => (c === ' ' ? null : slug(c, { crop: false, ...rest, w: cw - gap, h: ch, at: [x0 + (i + 0.5) * cw, 0, 0] }))).filter(Boolean)
  const g = cast(pieces)
  if (!g) return null
  _m.compose(_p.set(...at), _q.setFromEuler(_e.set(...(rot || [0, 0, 0]))), _s.set(1, 1, 1))
  g.applyMatrix4(_m)
  return g
}
export function cast(pieces) {
  const list = [pieces].flat(4).filter(Boolean)
  if (!list.length) return null
  if (list.length === 1) return list[0]
  return mergeGeometries(list)
}
// move a built geometry (or array of them) as one piece
export function place(pieces, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  const g = cast(pieces)
  if (!g) return null
  const s = Array.isArray(scale) ? scale : [scale, scale, scale]
  _m.compose(_p.set(...at), _q.setFromEuler(_e.set(...rot)), _s.set(...s))
  g.applyMatrix4(_m)
  return g
}
export function typeMesh(pieces, mat) {
  const g = pieces?.isBufferGeometry ? pieces : cast(pieces) || new THREE.BufferGeometry()
  const m = new THREE.Mesh(g, mat)
  m.userData.noBake = true
  m.userData.ascii = true
  m.castShadow = false
  return m
}

// ---------------------------------------------------------------- console text textures
// Text in the console's own 8x16 cells. Nearest when close; mipmapped, so a
// small label far away settles to its average coverage instead of shimmering.
const _tx = new Map()
function finishTex(data, W, H, extra) {
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat)
  t.colorSpace = THREE.SRGBColorSpace
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  t.userData = extra
  return t
}
function putGlyph(data, W, H, cx, cy, ch, ink) {
  const m = cellGlyph(ch)
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 8; x++) {
      if (!m[y * 8 + x]) continue
      const py = H - 1 - (cy * 16 + y)
      data.set([...ink, 255], (py * W + cx * 8 + x) * 4)
    }
}
// lines: string or string[]; fg / bg palette letters; border: null | 'single' | 'double' (+ ink)
export function cellTexture(lines, { fg = 'k', bg = 'w', pad = 1, border = null, borderInk = null, cols = null, inks = null } = {}) {
  const L = Array.isArray(lines) ? lines : String(lines).split('\n')
  const key = JSON.stringify([L, fg, bg, pad, border, borderInk, cols, inks])
  if (_tx.has(key)) return _tx.get(key)
  const C = cols ?? Math.max(...L.map((l) => [...l].length)) + pad * 2 + (border ? 2 : 0)
  const R = L.length + (border ? 2 : 0)
  const W = C * 8
  const H = R * 16
  const data = new Uint8Array(W * H * 4)
  const B = CELLPAL[bg]
  for (let i = 0; i < W * H; i++) data.set([...B, 255], i * 4)
  const r0 = border ? 1 : 0
  L.forEach((l, j) => {
    const chars = [...l]
    const x0 = Math.floor((C - chars.length) / 2)
    const ink = CELLPAL[inks?.[j] || fg]
    chars.forEach((ch, i) => ch !== ' ' && putGlyph(data, W, H, x0 + i, r0 + j, ch, ink))
  })
  if (border) {
    const BI = CELLPAL[borderInk || fg]
    const S = border === 'double' ? ['═', '║', '╔', '╗', '╚', '╝'] : ['─', '│', '┌', '┐', '└', '┘']
    for (let x = 1; x < C - 1; x++) {
      putGlyph(data, W, H, x, 0, S[0], BI)
      putGlyph(data, W, H, x, R - 1, S[0], BI)
    }
    for (let y = 1; y < R - 1; y++) {
      putGlyph(data, W, H, 0, y, S[1], BI)
      putGlyph(data, W, H, C - 1, y, S[1], BI)
    }
    putGlyph(data, W, H, 0, 0, S[2], BI)
    putGlyph(data, W, H, C - 1, 0, S[3], BI)
    putGlyph(data, W, H, 0, R - 1, S[4], BI)
    putGlyph(data, W, H, C - 1, R - 1, S[5], BI)
  }
  const t = finishTex(data, W, H, { cols: C, rows: R })
  _tx.set(key, t)
  return t
}
// One line of console text for tapes and ribbons: segments [{ text, fg }] on
// one background, repeating along U (wrapS repeat).
export function stripTexture(segments, { bg = 'W', key: k = null } = {}) {
  const key = k || JSON.stringify(['strip', segments, bg])
  if (_tx.has(key)) return _tx.get(key)
  const chars = []
  for (const s of segments) for (const ch of [...s.text]) chars.push([ch, CELLPAL[s.fg || 'k']])
  const C = chars.length
  const W = C * 8
  const H = 16
  const data = new Uint8Array(W * H * 4)
  const B = CELLPAL[bg]
  for (let i = 0; i < W * H; i++) data.set([...B, 255], i * 4)
  chars.forEach(([ch, ink], i) => ch !== ' ' && putGlyph(data, W, H, i, 0, ch, ink))
  const t = finishTex(data, W, H, { cols: C, rows: 1 })
  t.wrapS = THREE.RepeatWrapping
  _tx.set(key, t)
  return t
}
