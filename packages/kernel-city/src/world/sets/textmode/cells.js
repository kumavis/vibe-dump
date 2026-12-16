// Text Mode: the character-cell machinery. Every surface in the take is a
// "screen" of 8x16 cells painted into one big atlas (a DataTexture with
// nearest-neighbour magnification), in the 16-colour VGA-style palette.
// Box-drawing and block glyphs are drawn pixel by pixel; letters come from a
// monospace face rendered at 4x and thresholded down to an 8x16 bitmap.

// one letter per colour: lower case dim, upper case bright (y = brown, Y = yellow)
export const PAL = {
  k: [0, 0, 0], b: [0, 0, 170], g: [0, 170, 0], c: [0, 170, 170], r: [170, 0, 0], m: [170, 0, 170], y: [170, 85, 0], w: [170, 170, 170],
  K: [85, 85, 85], B: [85, 85, 255], G: [85, 255, 85], C: [85, 255, 255], R: [255, 36, 36], M: [255, 85, 255], Y: [255, 255, 85], W: [255, 255, 255],
}
const rgb = (c) => (c == null || c === '_' ? null : Array.isArray(c) ? c : PAL[c])

const GW = 8
const GH = 16

// ---- glyphs ---------------------------------------------------------------
const MASKS = new Map()
let fcan = null

function fontGlyph(ch) {
  if (!fcan) {
    fcan = document.createElement('canvas')
    fcan.width = 32
    fcan.height = 64
  }
  const g = fcan.getContext('2d', { willReadFrequently: true })
  g.clearRect(0, 0, 32, 64)
  g.fillStyle = '#fff'
  g.font = 'bold 50px Monaco, Menlo, "DejaVu Sans Mono", "Courier New", monospace'
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillText(ch, 14.5, 47)
  const d = g.getImageData(0, 0, 32, 64).data
  const m = new Uint8Array(GW * GH)
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      let s = 0
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) s += d[((y * 4 + j) * 32 + x * 4 + i) * 4 + 3]
      m[y * GW + x] = s / (16 * 255) > 0.36 ? 1 : 0
    }
  return m
}

const SINGLE = { '─': 'ew', '│': 'ns', '┌': 'es', '┐': 'sw', '└': 'ne', '┘': 'nw', '├': 'nes', '┤': 'nsw', '┬': 'esw', '┴': 'new', '┼': 'nesw' }
// double lines: rows 6 and 9, columns 2 and 5; [x0,x1,y] horizontal runs and [x,y0,y1] vertical runs
const DOUBLE = {
  '═': { h: [[0, 7, 6], [0, 7, 9]] },
  '║': { v: [[2, 0, 15], [5, 0, 15]] },
  '╔': { h: [[2, 7, 6], [5, 7, 9]], v: [[2, 6, 15], [5, 9, 15]] },
  '╗': { h: [[0, 5, 6], [0, 2, 9]], v: [[5, 6, 15], [2, 9, 15]] },
  '╚': { h: [[2, 7, 9], [5, 7, 6]], v: [[2, 0, 9], [5, 0, 6]] },
  '╝': { h: [[0, 5, 9], [0, 2, 6]], v: [[5, 0, 9], [2, 0, 6]] },
  '╠': { h: [[5, 7, 6], [5, 7, 9]], v: [[2, 0, 15], [5, 0, 6], [5, 9, 15]] },
  '╣': { h: [[0, 2, 6], [0, 2, 9]], v: [[5, 0, 15], [2, 0, 6], [2, 9, 15]] },
  '╦': { h: [[0, 7, 6], [0, 2, 9], [5, 7, 9]], v: [[2, 9, 15], [5, 9, 15]] },
  '╩': { h: [[0, 7, 9], [0, 2, 6], [5, 7, 6]], v: [[2, 0, 6], [5, 0, 6]] },
  '╬': { h: [[0, 2, 6], [5, 7, 6], [0, 2, 9], [5, 7, 9]], v: [[2, 0, 6], [5, 0, 6], [2, 9, 15], [5, 9, 15]] },
}

function procGlyph(ch) {
  const m = new Uint8Array(GW * GH)
  const set = (x, y) => (m[y * GW + x] = 1)
  const all = (f) => {
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (f(x, y)) set(x, y)
  }
  if (ch === ' ') return m
  if (ch === '█') return all(() => 1), m
  if (ch === '▀') return all((x, y) => y < 8), m
  if (ch === '▄') return all((x, y) => y >= 8), m
  if (ch === '▌') return all((x) => x < 4), m
  if (ch === '▐') return all((x) => x >= 4), m
  if (ch === '░') return all((x, y) => y % 2 === 0 && (x + (y % 4 === 0 ? 0 : 2)) % 4 === 0), m
  if (ch === '▒') return all((x, y) => (x + y) % 2 === 0), m
  if (ch === '▓') return all((x, y) => !(y % 2 === 0 && (x + (y % 4 === 0 ? 0 : 2)) % 4 === 0)), m
  if (ch === '■') return all((x, y) => x >= 1 && x <= 6 && y >= 4 && y <= 11), m
  if (ch === '▪') return all((x, y) => x >= 2 && x <= 5 && y >= 6 && y <= 9), m
  if (ch === '·') return all((x, y) => x >= 3 && x <= 4 && y >= 7 && y <= 8), m
  if (ch === '▲') return all((x, y) => y >= 4 && y <= 11 && Math.abs(x - 3.5) <= (y - 4) * 0.5), m
  if (ch === '▼') return all((x, y) => y >= 4 && y <= 11 && Math.abs(x - 3.5) <= (11 - y) * 0.5), m
  if (ch === '►') return all((x, y) => x >= 1 && x <= 7 && Math.abs(y - 7.5) <= (7 - x) * 0.6 + 0.5), m
  if (ch === '◄') return all((x, y) => x >= 0 && x <= 6 && Math.abs(y - 7.5) <= x * 0.6 + 0.5), m
  if (ch === '≈') return all((x, y) => (y === 6 || y === 10) ? x % 4 !== 3 : (y === 5 || y === 9) && x % 4 === 3), m
  if (ch === '╱') return all((x, y) => Math.abs(x - (15 - y) * (7 / 15)) < 0.75), m
  if (ch === '╲') return all((x, y) => Math.abs(x - y * (7 / 15)) < 0.75), m
  if (ch === '_') return all((x, y) => y >= 13 && y <= 14), m
  if (SINGLE[ch]) {
    const a = SINGLE[ch]
    if (a.includes('n')) for (let y = 0; y <= 8; y++) set(3, y)
    if (a.includes('s')) for (let y = 8; y < GH; y++) set(3, y)
    if (a.includes('e')) for (let x = 3; x < GW; x++) set(x, 8)
    if (a.includes('w')) for (let x = 0; x <= 3; x++) set(x, 8)
    return m
  }
  if (DOUBLE[ch]) {
    const d = DOUBLE[ch]
    for (const [x0, x1, y] of d.h || []) for (let x = x0; x <= x1; x++) set(x, y)
    for (const [x, y0, y1] of d.v || []) for (let y = y0; y <= y1; y++) set(x, y)
    return m
  }
  return null
}

export function glyph(ch) {
  let m = MASKS.get(ch)
  if (!m) {
    m = procGlyph(ch) || fontGlyph(ch)
    MASKS.set(ch, m)
  }
  return m
}

// ---- atlas ----------------------------------------------------------------
export class CellAtlas {
  constructor(cols, rows, { transparent = false } = {}) {
    this.cols = cols
    this.rows = rows
    this.W = cols * GW
    this.H = rows * GH
    this.data = new Uint8Array(this.W * this.H * 4)
    if (!transparent) for (let i = 3; i < this.data.length; i += 4) this.data[i] = 255
    this.transparent = transparent
    this.sx = 0
    this.sy = 0
    this.sh = 0
    this.screens = []
    this.solids = new Map()
  }
  // skyline packing: drop each screen where the column tops are lowest
  alloc(cols, rows, pad = 1) {
    const w = cols + 2 * pad
    const h = rows + 2 * pad
    if (!this.sky) this.sky = new Int32Array(this.cols)
    const sky = this.sky
    let best = -1
    let bestY = Infinity
    for (let x = 0; x + w <= this.cols; x++) {
      let y = 0
      for (let i = x; i < x + w; i++) if (sky[i] > y) y = sky[i]
      if (y < bestY) {
        bestY = y
        best = x
      }
    }
    if (best < 0 || bestY + h > this.rows) throw new Error(`atlas full (${cols}x${rows})`)
    for (let i = best; i < best + w; i++) sky[i] = bestY + h
    const s = new Screen(this, best + pad, bestY + pad, cols, rows, pad)
    this.screens.push(s)
    return s
  }
  // a 1x1 cell of solid colour, uv'd at its centre
  solid(c) {
    const key = Array.isArray(c) ? c.join(',') : c
    let s = this.solids.get(key)
    if (!s) {
      s = this.alloc(1, 1)
      s.fill('█', c, c)
      s.solid = true
      this.solids.set(key, s)
    }
    return s
  }
  used() {
    return Math.max(...(this.sky || [0])) / this.rows
  }
  texture(THREE, renderer, { repeat = false, mips = true } = {}) {
    for (const s of this.screens) s.bleed()
    const t = new THREE.DataTexture(this.data, this.W, this.H, THREE.RGBAFormat)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter
    t.generateMipmaps = mips
    t.anisotropy = renderer.capabilities.getMaxAnisotropy()
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.needsUpdate = true
    return t
  }
}

export class Screen {
  constructor(atlas, c0, r0, cols, rows, pad) {
    Object.assign(this, { atlas, c0, r0, cols, rows, pad })
    this.chars = new Array(cols * rows).fill(' ')
    this.fgs = new Array(cols * rows).fill(null)
    this.bgs = new Array(cols * rows).fill(null)
    const { W, H } = atlas
    this.u0 = (c0 * GW) / W
    this.u1 = ((c0 + cols) * GW) / W
    this.v1 = 1 - (r0 * GH) / H
    this.v0 = 1 - ((r0 + rows) * GH) / H
  }
  cell(x, y, ch, fg, bg) {
    x = Math.floor(x)
    y = Math.floor(y)
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return
    const i = y * this.cols + x
    if (bg === undefined) bg = this.bgs[i]
    if (fg === undefined) fg = this.fgs[i]
    this.chars[i] = ch
    this.fgs[i] = fg
    this.bgs[i] = bg
    const F = rgb(fg)
    const B = rgb(bg)
    const m = glyph(ch)
    const { data, W, H } = this.atlas
    const px0 = (this.c0 + x) * GW
    const py0 = (this.r0 + y) * GH
    for (let j = 0; j < GH; j++) {
      const row = (H - 1 - (py0 + j)) * W
      for (let k = 0; k < GW; k++) {
        const c = m[j * GW + k] ? F : B
        const o = (row + px0 + k) * 4
        if (c) {
          data[o] = c[0]
          data[o + 1] = c[1]
          data[o + 2] = c[2]
          data[o + 3] = 255
        } else if (this.atlas.transparent) data[o + 3] = 0
      }
    }
  }
  get(x, y) {
    const i = y * this.cols + x
    return { ch: this.chars[i], fg: this.fgs[i], bg: this.bgs[i] }
  }
  // recolour a cell keeping its character
  tint(x, y, fg, bg) {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return
    const c = this.get(x, y)
    this.cell(x, y, c.ch, fg, bg)
  }
  put(x, y, str, fg, bg) {
    let i = 0
    for (const ch of str) this.cell(x + i++, y, ch, fg, bg)
    return this
  }
  center(y, str, fg, bg, x0 = 0, w = this.cols) {
    const n = [...str].length
    return this.put(x0 + Math.floor((w - n) / 2), y, str, fg, bg)
  }
  fill(ch, fg, bg, x0 = 0, y0 = 0, w = this.cols, h = this.rows) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.cell(x, y, typeof ch === 'function' ? ch(x, y) : ch, fg, bg)
    return this
  }
  frame(x0, y0, w, h, style, fg, bg, title = null, tfg = fg, tbg = bg) {
    const D = style === 'double'
    const [tl, tr, bl, br, hz, vt] = D ? ['╔', '╗', '╚', '╝', '═', '║'] : ['┌', '┐', '└', '┘', '─', '│']
    const x1 = x0 + w - 1
    const y1 = y0 + h - 1
    for (let x = x0 + 1; x < x1; x++) {
      this.cell(x, y0, hz, fg, bg)
      this.cell(x, y1, hz, fg, bg)
    }
    for (let y = y0 + 1; y < y1; y++) {
      this.cell(x0, y, vt, fg, bg)
      this.cell(x1, y, vt, fg, bg)
    }
    this.cell(x0, y0, tl, fg, bg)
    this.cell(x1, y0, tr, fg, bg)
    this.cell(x0, y1, bl, fg, bg)
    this.cell(x1, y1, br, fg, bg)
    if (title) this.center(y0, ` ${title} `, tfg, tbg, x0, w)
    return this
  }
  // copy the edge pixels into the padding so mip levels don't bleed neighbours in
  bleed() {
    const { data, W, H } = this.atlas
    const L = this.c0 * GW
    const R = (this.c0 + this.cols) * GW - 1
    const T = this.r0 * GH
    const Bt = (this.r0 + this.rows) * GH - 1
    const px = this.pad * GW
    const py = this.pad * GH
    for (let y = T - py; y <= Bt + py; y++) {
      if (y < 0 || y >= H) continue
      const sy = Math.min(Bt, Math.max(T, y))
      for (let x = L - px; x <= R + px; x++) {
        if (x < 0 || x >= W) continue
        if (x >= L && x <= R && y >= T && y <= Bt) continue
        const sx = Math.min(R, Math.max(L, x))
        const o = ((H - 1 - y) * W + x) * 4
        const s = ((H - 1 - sy) * W + sx) * 4
        data[o] = data[s]
        data[o + 1] = data[s + 1]
        data[o + 2] = data[s + 2]
        data[o + 3] = data[s + 3]
      }
    }
  }
}

// deterministic hash in [0,1)
export function hh(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}
