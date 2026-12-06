// The board: a deterministic, seekable diagram layer (SVG) for explainers.
// Everything is a pure function of t: item state = base + every cue up to t,
// folded in order, so seek(t) paints the same frame whatever came before.
// Board units: 1600 × 900 (the full frame), y down. Anchored items live in
// screen space and follow points on the puppets through the 3D camera.
import { resolveTime, ease, clamp, lerp, smooth } from './timeline.js'

export const PALETTE = {
  board: '#0f0d0c', // near-black, warm
  chalk: '#ece3d0', // warm off-white: text, primary lines
  dim: '#6b6258', // guides, axes, secondary
  amber: '#d9a04e', // bronze / molten accent
  verd: '#6fb39a', // patina green
  cool: '#86acd9', // the one cool contrast (cold metal, water, "before")
  ember: '#d8613f', // heat (use sparingly)
  grid: '#24201c',
}
const col = (c, fb = PALETTE.chalk) => (c == null ? fb : PALETTE[c] || c)
const NS = 'http://www.w3.org/2000/svg'
const mk = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  if (parent) parent.appendChild(e)
  return e
}
const f2 = (x) => (Math.round(x * 100) / 100).toString()
const DEG = Math.PI / 180

// host layouts: where the 3D viewport sits, [x, y, w, h] in 0…1 of the frame
export const LAYOUTS = {
  over: [0, 0, 1, 1], // the scene fills the frame; the board only annotates (no background)
  full: [0.5, 0.5, 0, 0], // board fills the frame; hosts not shown
  strip: [0, 0.7, 1, 0.3], // hosts in a strip along the bottom
  'strip-top': [0, 0, 1, 0.3],
  inset: [0.695, 0.645, 0.28, 0.315], // hosts as a picture-in-picture, bottom-right
  'inset-left': [0.025, 0.645, 0.28, 0.315],
  side: [0.62, 0, 0.38, 1], // hosts on the right third
}

// --------------------------------------------------------------- colour mix
function hexRGB(h) {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function mixHex(a, b, k) {
  if (k <= 0) return a
  if (k >= 1) return b
  if (a[0] !== '#' || b[0] !== '#') return k < 0.5 ? a : b
  const A = hexRGB(a), B = hexRGB(b)
  return '#' + A.map((x, i) => Math.round(lerp(x, B[i], k)).toString(16).padStart(2, '0')).join('')
}

// --------------------------------------------------------------- path utils
const tokens = (d) => d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []
function morphD(a, b, k) {
  const A = tokens(a), B = tokens(b)
  if (A.length !== B.length) return k < 0.5 ? a : b
  return A.map((x, i) => (isNaN(+x) ? x : f2(lerp(+x, +B[i], k)))).join(' ')
}
const polyD = (pts, closed) => (pts.length ? 'M' + pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join(' L') + (closed ? ' Z' : '') : '')
function arcD(c, r, a0, a1) {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6))
  const pts = []
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n) * DEG
    pts.push([c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)])
  }
  return polyD(pts, Math.abs(a1 - a0) >= 360)
}
/** curly brace (or square bracket) from p to q, bulging `depth` to the left of p→q */
function braceD(p, q, depth, square) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1
  const ux = dx / L, uy = dy / L, nx = uy, ny = -ux // left normal (y down)
  const P = (u, v) => [p[0] + ux * u + nx * v, p[1] + uy * u + ny * v]
  const s = (pt) => f2(pt[0]) + ' ' + f2(pt[1])
  const q2 = depth
  if (square) return `M${s(P(0, 0))} L${s(P(0, q2))} L${s(P(L, q2))} L${s(P(L, 0))}`
  return (
    `M${s(P(0, 0))} C${s(P(0, q2 * 0.55))} ${s(P(L * 0.06, q2 * 0.5))} ${s(P(L * 0.25, q2 * 0.5))} ` +
    `C${s(P(L * 0.42, q2 * 0.5))} ${s(P(L * 0.48, q2 * 0.6))} ${s(P(L / 2, q2))} ` +
    `C${s(P(L * 0.52, q2 * 0.6))} ${s(P(L * 0.58, q2 * 0.5))} ${s(P(L * 0.75, q2 * 0.5))} ` +
    `C${s(P(L * 0.94, q2 * 0.5))} ${s(P(L, q2 * 0.55))} ${s(P(L, 0))}`
  )
}

// --------------------------------------------------------------- formulas
/** tiny markup: \frac{a}{b}, x^{2}, x_{i}, x^2, \times \cdot \to \approx \deg \le \ge \pm */
export function formulaHTML(src) {
  const SYM = { '\\times': '×', '\\cdot': '·', '\\to': '→', '\\approx': '≈', '\\deg': '°', '\\le': '≤', '\\ge': '≥', '\\pm': '±', '\\sum': 'Σ', '\\Delta': 'Δ', '\\sim': '∼' }
  let i = 0
  const esc = (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c] || c
  const group = () => {
    if (src[i] === '{') {
      i++
      const out = seq('}')
      i++
      return out
    }
    return esc(src[i++] || '')
  }
  const seq = (stop) => {
    let out = ''
    while (i < src.length && src[i] !== stop) {
      if (src.startsWith('\\frac', i)) {
        i += 5
        const a = group(), b = group()
        out += `<span class="fr"><span>${a}</span><span>${b}</span></span>`
      } else if (src[i] === '\\') {
        const m = /^\\[a-zA-Z]+/.exec(src.slice(i))
        i += m ? m[0].length : 1
        out += (m && SYM[m[0]]) || ''
      } else if (src[i] === '^' || src[i] === '_') {
        const tag = src[i++] === '^' ? 'sup' : 'sub'
        out += `<${tag}>${group()}</${tag}>`
      } else out += esc(src[i++])
    }
    return out
  }
  return seq(null)
}

const fmtNum = (v, o) => {
  let s = (o.decimals ?? 0) > 0 ? v.toFixed(o.decimals) : String(Math.round(v))
  if (o.thousands === true || (o.thousands !== false && Math.abs(v) >= 10000)) {
    const [a, b] = s.split('.')
    s = a.replace(/\B(?=(\d{3})+(?!\d))/g, o.sep ?? ' ') + (b != null ? '.' + b : '')
  }
  return `${o.prefix ?? ''}${s}${o.suffix ?? ''}${o.unit ? ' ' + o.unit : ''}`
}

// default enter verb per type
const ENTER = { text: 'write', formula: 'write', label: 'write', number: 'count', group: 'fade', area: 'wipe', bars: 'grow', marker: 'pop', axes: 'draw' }
const STROKED = new Set(['line', 'polyline', 'path', 'polygon', 'rect', 'circle', 'arc', 'arrow', 'brace', 'bracket', 'curve', 'axes'])

export class Board {
  /**
   * @param host element to put the <svg> in (the engine passes a fixed full-frame div)
   * @param board direction.board
   * @param lines voice.json reference lines (for "L3@0.5" times)
   */
  constructor(host, board, lines) {
    this.lines = lines
    this.def = board
    const T = (x) => (x == null ? null : resolveTime(x, lines))
    this.svg = mk('svg', { viewBox: '0 0 1600 900', preserveAspectRatio: 'none', id: 'board-svg' })
    Object.assign(this.svg.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'hidden' })
    host.appendChild(this.svg)
    const defs = mk('defs', {}, this.svg)
    this.defs = defs
    // background with a hole for the hosts' viewport
    this.bg = mk('path', { 'fill-rule': 'evenodd', fill: col(board.background, PALETTE.board) }, this.svg)
    const vg = mk('radialGradient', { id: 'bvig', cx: '50%', cy: '45%', r: '75%' }, defs)
    mk('stop', { offset: '60%', 'stop-color': '#000', 'stop-opacity': '0' }, vg)
    mk('stop', { offset: '100%', 'stop-color': '#000', 'stop-opacity': '0.45' }, vg)
    this.vig = mk('path', { 'fill-rule': 'evenodd', fill: 'url(#bvig)' }, this.svg)
    this.frame = mk('rect', { fill: 'none', stroke: PALETTE.dim, 'stroke-width': 1.5, 'stroke-opacity': 0.8 }, this.svg)
    if (board.grid) {
      this.gridG = mk('g', { stroke: PALETTE.grid, 'stroke-width': 1 }, this.svg)
      const step = board.grid === true ? 100 : board.grid
      for (let x = step; x < 1600; x += step) mk('line', { x1: x, y1: 0, x2: x, y2: 900 }, this.gridG)
      for (let y = step; y < 900; y += step) mk('line', { x1: 0, y1: y, x2: 1600, y2: y }, this.gridG)
    }
    this.cam = mk('g', {}, this.svg) // board camera (pan / zoom)
    this.scr = mk('g', {}, this.svg) // screen space: anchored annotations
    // keyframe tracks
    this.layoutKeys = (board.layout ? [].concat(board.layout) : [{ t: 0, layout: 'over' }]).map((k) => (typeof k === 'string' ? { t: 0, layout: k } : { ...k, t: T(k.t ?? 0) }))
    this.layoutKeys.sort((a, b) => a.t - b.t)
    this.camKeys = (board.camera || []).map((k) => ({ ...k, t: T(k.t ?? 0) })).sort((a, b) => a.t - b.t)
    // items
    this.items = []
    this.byId = {}
    let auto = 0
    const add = (raw, parent) => {
      const it = { ...raw, id: raw.id ?? `_${auto++}` }
      it.t0 = T(it.at ?? it.t ?? 0)
      it.until = T(it.until)
      it.enter = it.enter ?? ENTER[it.type] ?? 'draw'
      it.dur = it.dur ?? (it.type === 'text' || it.type === 'formula' || it.type === 'label' ? 0.9 : 1.0)
      it.parent = parent ?? (it.in ? this.byId[it.in] : null)
      it.cues = []
      this.byId[it.id] = it
      this.items.push(it)
      for (const c of raw.items || []) add(c, it)
      return it
    }
    for (const raw of board.items || []) add(raw)
    for (const c of board.cues || []) {
      const t0 = T(c.t ?? 0)
      const ids = c.do === 'clear' ? (c.ids || (c.id ? [c.id] : null)) : [].concat(c.id ?? c.ids ?? [])
      if (c.do === 'clear' && !ids) {
        // a tidy exit for everything on the board at that moment (top-level items)
        let k = 0
        for (const it of this.items) if (!it.parent && it.t0 < t0 && !(it.until && it.until <= t0)) it.cues.push({ ...c, do: 'clear', t0: t0 + (c.stagger ?? 0.035) * k++, dur: c.dur ?? 0.6 })
        continue
      }
      let k = 0
      for (const id of ids) {
        const it = this.byId[id]
        if (!it) {
          console.warn('[pod] board cue for unknown item', id)
          continue
        }
        it.cues.push({ ...c, t0: t0 + (c.do === 'clear' ? (c.stagger ?? 0.035) * k++ : 0), dur: c.dur ?? DEFAULT_DUR[c.do] ?? 0.8 })
      }
    }
    for (const it of this.items) {
      if (it.until != null) it.cues.push({ do: 'clear', t0: it.until, dur: it.exitDur ?? 0.6 })
      it.cues.sort((a, b) => a.t0 - b.t0)
    }
    for (const it of this.items) this._build(it)
    // z-order: items with a higher `z` draw above (stable within equal z, else declaration order)
    if (this.items.some((it) => it.z != null)) {
      const byParent = new Map()
      for (const it of this.items) {
        const p = it.g.parentNode
        if (!byParent.has(p)) byParent.set(p, [])
        byParent.get(p).push(it)
      }
      for (const [p, list] of byParent) for (const it of [...list].sort((a, b) => (a.z ?? 0) - (b.z ?? 0))) p.appendChild(it.g)
    }
  }

  // ------------------------------------------------------------- layout
  /** host viewport rect [x, y, w, h] (0…1) at t, and board background opacity */
  layoutAt(t) {
    const K = this.layoutKeys
    const rect = (k) => k.rect || LAYOUTS[k.layout] || LAYOUTS.over
    let i = 0
    while (i + 1 < K.length && K[i + 1].t <= t) i++
    const cur = K[i], prev = K[i - 1]
    const bgo = (k) => k.bg ?? (k.layout === 'over' ? 0 : 1)
    if (!prev || !cur.dur || t >= cur.t + cur.dur || t < cur.t) {
      if (t < cur.t) return { rect: rect(K[0]), bg: bgo(K[0]) }
      return { rect: rect(cur), bg: bgo(cur) }
    }
    const k = ease(cur.ease || 'inOut', (t - cur.t) / cur.dur)
    const a = rect(prev), b = rect(cur)
    return { rect: a.map((x, j) => lerp(x, b[j], k)), bg: lerp(bgo(prev), bgo(cur), k) }
  }

  _camAt(t) {
    const K = this.camKeys
    let c = { center: [800, 450], zoom: 1, rotate: 0 }
    for (const k of K) {
      if (k.t > t) break
      const target = { center: k.center ?? c.center, zoom: k.zoom ?? c.zoom, rotate: k.rotate ?? c.rotate }
      const u = k.dur ? ease(k.ease || 'inOut', (t - k.t) / k.dur) : 1
      c = { center: [lerp(c.center[0], target.center[0], u), lerp(c.center[1], target.center[1], u)], zoom: c.zoom * Math.pow(target.zoom / c.zoom, u), rotate: lerp(c.rotate, target.rotate, u) }
    }
    return c
  }

  // -------------------------------------------------------------- build
  _build(it) {
    // pinned items (an anchor, or any anchored point) live in screen space, outside the board camera
    const isA = (p) => p && !Array.isArray(p) && typeof p === 'object' && p.who
    it.pinned = !!(it.anchor || [it.from, it.to, it.c].some(isA) || (it.points || []).some(isA))
    const parentEl = it.parent ? it.parent.inner : it.pinned || it.screen ? this.scr : this.cam
    it.g = mk('g', {}, parentEl) // transform + opacity
    it.inner = mk('g', {}, it.g)
    const st = it.style || {}
    const stroke = col(st.color ?? it.color, PALETTE.chalk)
    const width = st.width ?? it.width ?? 3
    const mkStroke = (d, extra = {}) => {
      const p = mk('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra }, it.inner)
      return p
    }
    const dashed = st.dash ?? it.dash
    it._stroke = stroke
    const ox = typeof it.x === 'number' ? it.x : 0, oy = typeof it.y === 'number' ? it.y : 0 // text sits centred / aligned on (x, y)
    switch (it.type) {
      case 'group':
        break
      case 'text':
      case 'label':
      case 'formula':
      case 'number': {
        const fo = mk('foreignObject', { x: ox - 800, y: oy - 300, width: 1600, height: 600 }, it.inner)
        const box = document.createElement('div')
        const align = it.align || 'center'
        Object.assign(box.style, { width: '1600px', height: '600px', display: 'flex', alignItems: 'center', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center' })
        const tx = document.createElement('div')
        tx.className = `bd-text bd-${it.type}${it.font ? ' f-' + it.font : ''}`
        Object.assign(tx.style, {
          color: col(st.color ?? it.color, PALETTE.chalk),
          fontSize: `${it.size ?? (it.type === 'label' ? 26 : it.type === 'formula' ? 40 : 36)}px`,
          fontWeight: it.weight ?? (it.type === 'number' ? 600 : 400),
          fontStyle: it.italic ? 'italic' : 'normal',
          whiteSpace: it.wrap ? 'normal' : 'pre',
          maxWidth: it.wrap ? `${it.wrap}px` : 'none',
          textAlign: align,
          // anchor point: left/center/right edge of the text at (x, y)
          transform: align === 'left' ? 'translateX(800px)' : align === 'right' ? 'translateX(-800px)' : 'none',
        })
        if (it.type === 'formula') tx.innerHTML = formulaHTML(it.text ?? '')
        else if (it.type !== 'number') tx.textContent = it.text ?? ''
        box.appendChild(tx)
        fo.appendChild(box)
        it.tx = tx
        break
      }
      case 'axes': {
        const [bx, by, bw, bh] = it.box
        const xr = it.x || [0, 1], yr = it.y || [0, 1]
        it.map = (x, y) => [bx + ((x - xr[0]) / (xr[1] - xr[0])) * bw, by + bh - ((y - yr[0]) / (yr[1] - yr[0])) * bh]
        const dimC = col(st.color ?? it.color, PALETTE.dim)
        const ax = { stroke: dimC, 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 2' }
        it.paths = [mkStroke(`M${bx} ${by + bh} L${bx + bw + 14} ${by + bh}`, ax), mkStroke(`M${bx} ${by + bh} L${bx} ${by - 14}`, ax)]
        it.ticks = mk('g', { fill: PALETTE.dim, 'font-family': 'Avenir Next, Helvetica Neue, sans-serif', 'font-size': 18 }, it.inner)
        const tick = (v, axis) => {
          const [px, py] = axis === 'x' ? it.map(v, yr[0]) : it.map(xr[0], v)
          if (axis === 'x') {
            mk('line', { x1: px, y1: py, x2: px, y2: py + 8, stroke: dimC, 'stroke-width': 2 }, it.ticks)
            mk('text', { x: px, y: py + 30, 'text-anchor': 'middle' }, it.ticks).textContent = fmtNum(v, it.xformat || {})
          } else {
            mk('line', { x1: px - 8, y1: py, x2: px, y2: py, stroke: dimC, 'stroke-width': 2 }, it.ticks)
            mk('text', { x: px - 14, y: py + 6, 'text-anchor': 'end' }, it.ticks).textContent = fmtNum(v, it.yformat || {})
          }
        }
        const steps = (r, s) => {
          const out = []
          if (!s) return out
          for (let v = Math.ceil(r[0] / s) * s; v <= r[1] + 1e-9; v += s) out.push(+v.toFixed(6))
          return out
        }
        for (const v of it.xticks ? steps(xr, it.xticks) : []) tick(v, 'x')
        for (const v of it.yticks ? steps(yr, it.yticks) : []) tick(v, 'y')
        const lab = (text, x, y, anchor, rot) => {
          const e = mk('text', { x, y, 'text-anchor': anchor, fill: PALETTE.chalk, 'font-size': 22, 'font-family': 'Iowan Old Style, Palatino, Georgia, serif', 'font-style': 'italic' }, it.ticks)
          if (rot) e.setAttribute('transform', `rotate(-90 ${x} ${y})`)
          e.textContent = text
        }
        if (it.xlabel) lab(it.xlabel, bx + bw, by + bh + 62, 'end')
        if (it.ylabel) lab(it.ylabel, bx - 70, by, 'end', true)
        break
      }
      case 'bars': {
        const ax = this.byId[it.axes]
        it.rects = (it.data || []).map(([x, y], i) => {
          const w = it.barWidth ?? 0.6
          const [x0, y0] = ax.map(x - w / 2, ax.y?.[0] ?? 0)
          const [x1, y1] = ax.map(x + w / 2, y)
          const r = mk('rect', { x: f2(x0), y: f2(y1), width: f2(x1 - x0), height: f2(y0 - y1), fill: col(it.colors?.[i] ?? st.fill ?? it.fill ?? it.color, PALETTE.amber), 'fill-opacity': st.fillOpacity ?? 0.9 }, it.inner)
          r.style.transformOrigin = `${f2(x0)}px ${f2(y0)}px`
          r.style.transformBox = 'view-box'
          return r
        })
        break
      }
      case 'marker': {
        const c = col(st.color ?? it.color, PALETTE.amber)
        it.drop = mk('path', { fill: 'none', stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '6 6', 'stroke-opacity': 0.8 }, it.inner)
        it.dot = mk('circle', { r: it.r ?? 9, fill: c, stroke: PALETTE.board, 'stroke-width': 3 }, it.inner)
        if (it.readout) {
          const fo = mk('foreignObject', { width: 400, height: 60 }, it.inner)
          const d = document.createElement('div')
          d.className = 'bd-text'
          Object.assign(d.style, { color: c, fontSize: `${it.size ?? 24}px`, fontWeight: 600, whiteSpace: 'pre', lineHeight: '60px' })
          fo.appendChild(d)
          it.fo = fo
          it.tx = d
        }
        break
      }
      default: {
        const fill = st.fill ?? it.fill
        it.path = mkStroke('', {
          fill: fill === 'hatch' ? this._hatch(col(it.hatchColor ?? stroke)) : fill ? col(fill) : 'none',
          'fill-opacity': 0,
          ...(dashed ? { 'stroke-dasharray': dashed === true ? '10 10' : dashed } : {}),
          ...(it.type === 'area' ? { stroke: 'none' } : {}),
        })
        it.fillOpacity = st.fillOpacity ?? it.fillOpacity ?? (it.type === 'area' ? 0.28 : 0.18)
        if (it.type === 'area') it.path.setAttribute('fill', col(fill ?? it.color, PALETTE.verd))
        if (it.type === 'arrow') it.head = mk('path', { fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, it.inner)
        if (dashed && it.type !== 'area') {
          // draw-on for a dashed line: reveal it through a solid mask that draws on
          const m = mk('mask', { id: `m-${it.id}`, maskUnits: 'userSpaceOnUse', x: -4000, y: -4000, width: 9600, height: 8900 }, this.defs)
          it.maskPath = mk('path', { fill: 'none', stroke: '#fff', 'stroke-width': width + 8, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-linecap': 'round' }, m)
          it.path.setAttribute('mask', `url(#m-${it.id})`)
        } else if (it.type !== 'area') {
          it.path.setAttribute('pathLength', 1)
          it.path.setAttribute('stroke-dasharray', '1 2')
        }
        if (it.type === 'area' || it.enter === 'wipe' || it.wipeFrom) {
          // a wipe reveals the shape from one side: left (default for areas) / right / bottom / top
          const cp = mk('clipPath', { id: `c-${it.id}`, clipPathUnits: 'userSpaceOnUse' }, this.defs)
          it.clipRect = mk('rect', { x: -10, y: -10, width: 0, height: 2000 }, cp)
          it.path.setAttribute('clip-path', `url(#c-${it.id})`)
        }
        if (it.label) {
          const fo = mk('foreignObject', { x: -400, y: -100, width: 800, height: 200 }, it.inner)
          const d = document.createElement('div')
          Object.assign(d.style, { width: '800px', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' })
          const tx = document.createElement('div')
          tx.className = 'bd-text bd-label'
          Object.assign(tx.style, { color: col(it.labelColor ?? st.color ?? it.color, PALETTE.chalk), fontSize: `${it.labelSize ?? 26}px`, whiteSpace: 'pre' })
          tx.innerHTML = formulaHTML(it.label)
          d.appendChild(tx)
          fo.appendChild(d)
          it.labelFo = fo
          it.labelTx = tx
        }
      }
    }
  }

  // ------------------------------------------------------------- geometry
  /** points / path data for an item at time t (anchors projected) */
  _geom(it, P, ctx) {
    const pt = (p) => {
      if (Array.isArray(p)) return p
      const s = ctx.project(p) // anchor object → screen board units
      return s || [NaN, NaN]
    }
    const pts = (arr) => arr.map(pt)
    switch (it.type) {
      case 'line':
        return { d: polyD(pts([it.from, it.to])), pts: pts([it.from, it.to]) }
      case 'polyline':
      case 'polygon': {
        let ps = pts(it.points)
        if (P.morph && P.morphTo) {
          const to = P.morphTo.map(pt) // morph targets may be pinned too
          ps = ps.map((p, i) => [lerp(p[0], to[i]?.[0] ?? p[0], P.morph), lerp(p[1], to[i]?.[1] ?? p[1], P.morph)])
        }
        return { d: polyD(ps, it.type === 'polygon'), pts: ps }
      }
      case 'path':
        return { d: P.morph && P.morphTo ? morphD(it.d, P.morphTo, P.morph) : it.d }
      case 'rect': {
        const [x, y, w, h] = it.rect
        const r = it.r ?? 0
        if (!r) return { d: polyD([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true), c: [x + w / 2, y + h / 2] }
        return { d: `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`, c: [x + w / 2, y + h / 2] }
      }
      case 'circle':
        return { d: arcD(pt(it.c), it.r, 90, 450), c: pt(it.c) }
      case 'arc':
        return { d: arcD(pt(it.c), it.r, it.a0 ?? 0, it.a1 ?? 360), c: pt(it.c) }
      case 'arrow': {
        const a = pt(it.from), b = pt(it.to)
        let d, tan
        if (it.bend) {
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1])
          const c = [m[0] + ((b[1] - a[1]) / L) * it.bend, m[1] - ((b[0] - a[0]) / L) * it.bend]
          d = `M${f2(a[0])} ${f2(a[1])} Q${f2(c[0])} ${f2(c[1])} ${f2(b[0])} ${f2(b[1])}`
          tan = [b[0] - c[0], b[1] - c[1]]
        } else {
          d = polyD([a, b])
          tan = [b[0] - a[0], b[1] - a[1]]
        }
        const L = Math.hypot(...tan) || 1, ux = tan[0] / L, uy = tan[1] / L, h = it.headSize ?? 16
        const head = `M${f2(b[0] - ux * h - uy * h * 0.6)} ${f2(b[1] - uy * h + ux * h * 0.6)} L${f2(b[0])} ${f2(b[1])} L${f2(b[0] - ux * h + uy * h * 0.6)} ${f2(b[1] - uy * h - ux * h * 0.6)}`
        return { d, head, pts: [a, b] }
      }
      case 'brace':
      case 'bracket': {
        const a = pt(it.from), b = pt(it.to), dp = it.depth ?? 22
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const tip = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / L) * dp * (1 + (it.labelGap ?? 1.6)), (a[1] + b[1]) / 2 - ((b[0] - a[0]) / L) * dp * (1 + (it.labelGap ?? 1.6))]
        return { d: braceD(a, b, dp, it.type === 'bracket'), tip }
      }
      case 'curve':
      case 'area': {
        const ax = this.byId[it.axes]
        let data = it.data || []
        if (P.morph && P.morphTo) data = data.map((p, i) => [lerp(p[0], P.morphTo[i]?.[0] ?? p[0], P.morph), lerp(p[1], P.morphTo[i]?.[1] ?? p[1], P.morph)])
        const ps = data.map(([x, y]) => ax.map(x, y))
        if (it.type === 'curve') return { d: polyD(ps), pts: ps }
        const base = it.base ?? ax.y[0]
        const lower = it.between ? (this.byId[it.between].data || []).map(([x, y]) => ax.map(x, y)).reverse() : [ax.map(data[data.length - 1][0], base), ax.map(data[0][0], base)]
        const all = ps.concat(lower)
        const xs = all.map((p) => p[0])
        return { d: polyD(all, true), x0: Math.min(...xs), x1: Math.max(...xs) }
      }
    }
    return { d: '' }
  }

  // --------------------------------------------------------------- state
  /** fold an item's cues up to t → props */
  _state(it, t) {
    const P = { opacity: 0, draw: 0, write: 0, value: it.from ?? 0, dx: 0, dy: 0, scale: 1, rot: 0, color: null, glow: 0, pulse: 0, morph: 0, morphTo: null, fill: 0, wipe: 0, grow: 0 }
    const enterDone = { draw: 'draw', fade: null, write: 'write', count: 'value', wipe: 'wipe', grow: 'grow', pop: null, none: null }
    // before entering everything is at its "drawn" state except the entering property
    const ent = it.enter
    for (const k of ['draw', 'write', 'wipe', 'grow']) P[k] = enterDone[ent] === k ? 0 : 1
    if (ent !== 'count') P.value = it.value ?? it.to ?? it.from ?? 0
    P.fill = ent === 'draw' ? 0 : 1
    const u0 = (t - it.t0) / it.dur
    const k0 = ease(it.ease || (ent === 'pop' ? 'back' : 'inOut'), u0)
    if (it.enterFrom) {
      // slide in from an offset while entering
      P.dx = lerp(it.enterFrom[0], 0, t < it.t0 ? 0 : k0)
      P.dy = lerp(it.enterFrom[1], 0, t < it.t0 ? 0 : k0)
    }
    if (t < it.t0) return P
    switch (ent) {
      case 'draw':
        P.opacity = 1
        P.draw = k0
        P.fill = smooth((u0 - 0.55) / 0.45)
        break
      case 'fade':
        P.opacity = k0
        break
      case 'write':
        P.opacity = 1
        P.write = k0
        break
      case 'count':
        P.opacity = smooth(u0 / 0.3)
        P.value = lerp(it.from ?? 0, it.to ?? it.value ?? 0, k0)
        break
      case 'wipe':
        P.opacity = 1
        P.wipe = k0
        break
      case 'grow':
        P.opacity = 1
        P.grow = clamp(u0)
        break
      case 'pop':
        P.opacity = smooth(u0 / 0.4)
        P.scale = lerp(0.4, 1, k0)
        break
      default:
        P.opacity = 1
    }
    for (const c of it.cues) {
      if (t < c.t0) break
      const u = (t - c.t0) / c.dur
      const k = c.dur > 0 ? ease(c.ease || DEFAULT_EASE[c.do] || 'inOut', u) : 1
      switch (c.do) {
        case 'show':
          P.opacity = lerp(P.opacity, 1, k)
          break
        case 'hide':
          P.opacity = lerp(P.opacity, 0, k)
          break
        case 'fade':
          P.opacity = lerp(P.opacity, c.to ?? 0, k)
          break
        case 'draw':
          P.draw = lerp(c.from ?? P.draw, c.to ?? 1, k)
          P.opacity = Math.max(P.opacity, k > 0 ? 1 : P.opacity)
          break
        case 'undraw':
          P.draw = lerp(P.draw, 0, k)
          break
        case 'write':
          P.write = lerp(c.from ?? 0, c.to ?? 1, k)
          break
        case 'move':
          if (c.by) {
            P.dx += c.by[0] * k
            P.dy += c.by[1] * k
          } else if (c.to) {
            const o = this._origin(it)
            P.dx = lerp(P.dx, c.to[0] - o[0], k)
            P.dy = lerp(P.dy, c.to[1] - o[1], k)
          }
          break
        case 'scale':
          P.scale = lerp(P.scale, c.to ?? 1, k)
          if (c.about) P.about = c.about // a pivot: [x, y] or an anchor (shrink into a corner)
          break
        case 'rotate':
          P.rot = lerp(P.rot, c.to ?? 0, k)
          break
        case 'morph':
          P.morphTo = c.to
          P.morph = k
          break
        case 'pulse': {
          if (c.about) P.about = c.about
          const b = Math.sin(Math.PI * clamp(u)) ** 2
          P.pulse = Math.max(P.pulse, b * (c.amount ?? 0.12))
          P.glow = Math.max(P.glow, b)
          if (c.color) P.color = mixHex(P.color || it._stroke || '#ffffff', col(c.color), b)
          break
        }
        case 'highlight':
          P.glow = lerp(P.glow, c.to ?? 1, k)
          if (c.color) P.color = mixHex(P.color || it._stroke || '#ffffff', col(c.color), k)
          break
        case 'color':
          P.color = mixHex(P.color || it._stroke || '#ffffff', col(c.to), k)
          break
        case 'count':
          P.value = lerp(c.from ?? P.value, c.to ?? P.value, k)
          break
        case 'grow':
          P.grow = lerp(P.grow, c.to ?? 1, k)
          break
        case 'wipe':
          P.wipe = lerp(P.wipe, c.to ?? 1, k)
          break
        case 'clear':
          P.opacity = lerp(P.opacity, 0, k)
          P.dy += 10 * k
          P.scale *= 1 - 0.02 * k
          break
        case 'set':
          for (const [kk, v] of Object.entries(c.props || {})) P[kk] = v
          break
      }
    }
    return P
  }

  _origin(it) {
    if (it.origin) return it.origin
    if (it.box) return [it.box[0] + it.box[2] / 2, it.box[1] + it.box[3] / 2]
    if (typeof it.x === 'number') return [it.x, it.y ?? 0]
    if (it.c && Array.isArray(it.c)) return it.c
    if (it.rect) return [it.rect[0] + it.rect[2] / 2, it.rect[1] + it.rect[3] / 2]
    if (it.from && Array.isArray(it.from)) return [(it.from[0] + it.to[0]) / 2, (it.from[1] + it.to[1]) / 2]
    if (it.points) {
      const ps = it.points.filter(Array.isArray)
      if (ps.length) return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]
    }
    if (it.box) return [it.box[0] + it.box[2] / 2, it.box[1] + it.box[3] / 2]
    return [800, 450]
  }

  /** the y of a curve at x (data space), linear between points */
  _curveY(curve, x, P) {
    let data = curve.data || []
    if (P?.morph && P.morphTo) data = data.map((p, i) => [lerp(p[0], P.morphTo[i]?.[0] ?? p[0], P.morph), lerp(p[1], P.morphTo[i]?.[1] ?? p[1], P.morph)])
    if (!data.length) return 0
    if (x <= data[0][0]) return data[0][1]
    for (let i = 1; i < data.length; i++) if (x <= data[i][0]) return lerp(data[i - 1][1], data[i][1], (x - data[i - 1][0]) / (data[i][0] - data[i - 1][0]))
    return data[data.length - 1][1]
  }

  /** a diagonal hatch pattern in colour c (fill: "hatch") */
  _hatch(c) {
    const id = 'h-' + c.replace('#', '')
    if (!this.defs.querySelector('#' + id)) {
      const p = mk('pattern', { id, patternUnits: 'userSpaceOnUse', width: 12, height: 12, patternTransform: 'rotate(45)' }, this.defs)
      mk('line', { x1: 0, y1: 0, x2: 0, y2: 12, stroke: c, 'stroke-width': 3 }, p)
    }
    return `url(#${id})`
  }

  // -------------------------------------------------------------- update
  /**
   * @param ctx { project(anchor) → [x, y] board units | null, hostRect: [x,y,w,h] }
   */
  update(t, ctx) {
    const { rect, bg } = this.layoutAt(t)
    // background with a hole where the hosts are
    const [hx, hy, hw, hh] = [rect[0] * 1600, rect[1] * 900, rect[2] * 1600, rect[3] * 900]
    // in the `over` layout a `bg` > 0 is a blackout over the whole scene (no hole)
    const overAll = hw >= 1599 && hh >= 899
    const hole = hw > 1 && hh > 1 && !overAll ? ` M${f2(hx)} ${f2(hy)} h${f2(hw)} v${f2(hh)} h${f2(-hw)} Z` : ''
    const full = 'M0 0 H1600 V900 H0 Z'
    this.bg.setAttribute('d', full + hole)
    this.bg.setAttribute('fill-opacity', f2(bg))
    this.vig.setAttribute('d', full + hole)
    this.vig.setAttribute('fill-opacity', f2(bg))
    const framed = bg > 0.01 && hw > 1 && hh > 1 && (hw < 1599 || hh < 899)
    this.frame.style.display = framed ? '' : 'none'
    if (framed) for (const [k, v] of Object.entries({ x: hx, y: hy, width: hw, height: hh })) this.frame.setAttribute(k, f2(v))
    if (this.gridG) this.gridG.setAttribute('opacity', f2(bg * 0.9))
    const cam = this._camAt(t)
    this.cam.setAttribute('transform', `translate(800 450) rotate(${f2(cam.rotate)}) scale(${cam.zoom.toFixed(5)}) translate(${f2(-cam.center[0])} ${f2(-cam.center[1])})`)

    const S = new Map()
    for (const it of this.items) S.set(it, this._state(it, t))
    for (const it of this.items) this._paint(it, S.get(it), t, ctx, S)
  }

  _paint(it, P, t, ctx, S) {
    const vis = P.opacity > 0.001 && t >= it.t0
    it.g.style.display = vis ? '' : 'none'
    if (!vis) return
    it.g.setAttribute('opacity', f2(P.opacity))
    // transform about the item's origin; anchored items translate to their anchor
    let [ox, oy] = this._origin(it)
    let mpos = null
    if (it.type === 'marker') {
      // the marker scales / pulses about its dot
      const axs = this.byId[it.axes], curve = this.byId[it.curve]
      let x = it.x ?? 0
      if (it.follow) x = S.get(this.byId[it.follow])?.value ?? x
      const y = curve ? this._curveY(curve, x, S.get(curve)) : it.y ?? 0
      mpos = { x, y, p: axs.map(x, y) }
      ;[ox, oy] = mpos.p
    }
    let ax = 0, ay = 0
    if (it.anchor) {
      const p = ctx.project(it.anchor)
      if (!p) {
        it.g.style.display = 'none'
        return
      }
      ax = p[0]
      ay = p[1]
      ox = 0
      oy = 0
    }
    let G0 = null
    if (it.path && STROKED_OR_FILLED.has(it.type)) {
      G0 = this._geom(it, P, ctx)
      if (it.pinned && !it.origin) {
        const b = bboxOf(G0)
        if (Number.isFinite(b.x0)) [ox, oy] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2] // scale / pulse about the pinned shape itself
      }
    }
    if (P.about) {
      const a = Array.isArray(P.about) ? P.about : ctx.project(P.about)
      if (a) [ox, oy] = a
    }
    const s = P.scale * (1 + P.pulse)
    it.g.setAttribute('transform', `translate(${f2(ax + P.dx + ox)} ${f2(ay + P.dy + oy)}) rotate(${f2(P.rot)}) scale(${s.toFixed(4)}) translate(${f2(-ox)} ${f2(-oy)})`)
    const stroke = col(it.style?.color ?? it.color, PALETTE.chalk)
    it._stroke = stroke
    const c = P.color || stroke
    if (P.glow > 0.01) it.inner.style.filter = `drop-shadow(0 0 ${f2(6 * P.glow)}px ${c})`
    else it.inner.style.filter = ''
    switch (it.type) {
      case 'group':
        return
      case 'text':
      case 'label':
      case 'formula':
      case 'number': {
        if (it.type === 'number') {
          const txt = fmtNum(P.value, it)
          if (it.tx._v !== txt) it.tx.textContent = it.tx._v = txt
        }
        it.tx.style.color = P.color || col(it.style?.color ?? it.color, PALETTE.chalk)
        const w = P.write
        if (w >= 1) it.tx.style.webkitMaskImage = it.tx.style.maskImage = ''
        else {
          const a = f2(w * 112 - 12), b = f2(w * 112)
          it.tx.style.webkitMaskImage = it.tx.style.maskImage = `linear-gradient(90deg, #000 ${a}%, transparent ${b}%)`
        }
        return
      }
      case 'axes': {
        for (const p of it.paths) p.setAttribute('stroke-dashoffset', f2(1 - P.draw))
        it.ticks.setAttribute('opacity', f2(smooth((P.draw - 0.5) / 0.5)))
        return
      }
      case 'bars': {
        const n = it.rects.length
        it.rects.forEach((r, i) => {
          const k = ease('out', clamp(P.grow * (1 + (n - 1) * 0.35) - i * 0.35))
          r.style.transform = `scaleY(${k.toFixed(4)})`
        })
        return
      }
      case 'marker': {
        const ax = this.byId[it.axes]
        const { x, y } = mpos
        const [px, py] = mpos.p
        it.dot.setAttribute('cx', f2(px))
        it.dot.setAttribute('cy', f2(py))
        const [bx, by] = ax.map(x, ax.y[0])
        const [lx, ly] = ax.map(ax.x[0], y)
        it.drop.setAttribute('d', it.drops === false ? '' : `M${f2(bx)} ${f2(by)} L${f2(px)} ${f2(py)} L${f2(lx)} ${f2(ly)}`)
        if (it.fo) {
          it.fo.setAttribute('x', f2(px + 16))
          it.fo.setAttribute('y', f2(py - 66))
          const txt = (it.readout === true ? '{y}' : it.readout).replace('{x}', fmtNum(x, it.xformat || {})).replace('{y}', fmtNum(y, it.yformat || {}))
          if (it.tx._v !== txt) it.tx.textContent = it.tx._v = txt
        }
        return
      }
    }
    const G = G0 || this._geom(it, P, ctx)
    if (!G.d || G.d.includes('NaN')) {
      it.g.style.display = 'none'
      return
    }
    it.path.setAttribute('d', G.d)
    if (it.type !== 'area') it.path.setAttribute('stroke', c)
    if (it.maskPath) {
      it.maskPath.setAttribute('d', G.d)
      it.maskPath.setAttribute('stroke-dashoffset', f2(1 - P.draw))
    } else if (it.type !== 'area') it.path.setAttribute('stroke-dashoffset', f2(1 - P.draw))
    it.path.setAttribute('fill-opacity', f2(it.fillOpacity * (it.type === 'area' ? 1 : P.fill)))
    if (it.clipRect) {
      const b = G.x0 != null && !it.wipeFrom ? { x0: G.x0, x1: G.x1, y0: -2000, y1: 4000 } : bboxOf(G)
      const side = it.wipeFrom || 'left', k = P.wipe
      const w = b.x1 - b.x0 + 8, h = b.y1 - b.y0 + 8
      let r
      if (side === 'right') r = [b.x1 + 4 - w * k, b.y0 - 4, w * k, h]
      else if (side === 'bottom') r = [b.x0 - 4, b.y1 + 4 - h * k, w, h * k]
      else if (side === 'top') r = [b.x0 - 4, b.y0 - 4, w, h * k]
      else r = [b.x0 - 4, b.y0 - 4, w * k, h]
      for (const [a, v] of [['x', r[0]], ['y', r[1]], ['width', r[2]], ['height', r[3]]]) it.clipRect.setAttribute(a, f2(v))
    }
    if (it.head) {
      it.head.setAttribute('d', G.head)
      it.head.setAttribute('stroke', c)
      it.head.setAttribute('opacity', f2(smooth((P.draw - 0.85) / 0.15)))
    }
    if (it.labelFo) {
      const at = G.tip || it.labelAt || (G.pts ? G.pts[G.pts.length - 1] : G.c) || this._origin(it)
      const off = it.labelOffset || [0, 0]
      it.labelFo.setAttribute('x', f2(at[0] + off[0] - 400))
      it.labelFo.setAttribute('y', f2(at[1] + off[1] - 100))
      it.labelFo.setAttribute('opacity', f2(smooth((P.draw - 0.6) / 0.4)))
    }
  }
}

const STROKED_OR_FILLED = new Set(['line', 'polyline', 'polygon', 'path', 'rect', 'circle', 'arc', 'arrow', 'brace', 'bracket', 'curve', 'area'])
/** bounding box of a geometry result (points, centre or path data) */
function bboxOf(G) {
  let xs = [], ys = []
  if (G.pts) for (const p of G.pts) xs.push(p[0]), ys.push(p[1])
  else if (G.d) {
    const n = (G.d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number)
    for (let i = 0; i + 1 < n.length; i += 2) xs.push(n[i]), ys.push(n[i + 1])
  }
  if (!xs.length) return { x0: NaN, x1: NaN, y0: NaN, y1: NaN }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

const DEFAULT_DUR = { show: 0.5, hide: 0.5, fade: 0.6, draw: 1, undraw: 0.8, write: 0.9, move: 1, scale: 0.8, rotate: 1, morph: 1.2, pulse: 0.7, highlight: 0.5, color: 0.5, count: 1.5, clear: 0.6, grow: 1, wipe: 1, set: 0 }
const DEFAULT_EASE = { pulse: 'linear', count: 'inOut', clear: 'in' }

/** CSS for board text (inserted once) */
export const BOARD_CSS = `
.bd-text { font-family: 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif; line-height: 1.2; letter-spacing: .01em; text-shadow: 0 0 6px rgba(0,0,0,.85), 0 0 2px rgba(0,0,0,.9); }
.bd-text.f-sans { font-family: 'Avenir Next', 'Helvetica Neue', Helvetica, sans-serif; }
.bd-text.f-mono { font-family: ui-monospace, Menlo, monospace; }
.bd-number { font-family: 'Avenir Next', 'Helvetica Neue', Helvetica, sans-serif; font-variant-numeric: tabular-nums; }
.bd-text .fr { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 .15em; font-size: .8em; }
.bd-text .fr > span:first-child { border-bottom: .06em solid currentColor; padding: 0 .15em .05em; }
.bd-text .fr > span:last-child { padding: .05em .15em 0; }
.bd-text sup, .bd-text sub { font-size: .62em; }
`
