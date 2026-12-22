// src/micro/writer.js — WP4. Instance writer and per-brick generation context shared by the generators. Pure
// (Node-importable): bricks are generated identically in Node (check-wp4) and in the browser.

import { LAYER } from '../core/contract.js'
import { sampleTissue } from '../core/zones.js'
import { layerStackF, remapDepth } from '../core/layers.js'
import { layerSpan } from '../core/tissue.js'
import { MODE } from './rules.js'

/** Floats per instance: 16 matrix + aT + aT2 + aD + aE. */
export const STRIDE = 32
export const OFF = Object.freeze({ M: 0, T: 16, T2: 20, D: 24, E: 28 })

/** Growable per-kind float arrays. */
export class InstanceWriter {
  constructor() {
    this.kinds = new Map() // kind -> { data: Float32Array, n }
  }
  slot(kind) {
    let k = this.kinds.get(kind)
    if (!k) {
      k = { data: new Float32Array(64 * STRIDE), n: 0 }
      this.kinds.set(kind, k)
    }
    if ((k.n + 1) * STRIDE > k.data.length) {
      const d = new Float32Array(k.data.length * 2)
      d.set(k.data)
      k.data = d
    }
    const o = k.n * STRIDE
    k.n++
    this.cur = k.data
    return o
  }
  /**
   * Add one instance. ax/ay = local x and y axis directions (normalised here), hx/hy/hz = half-extents (mm; in row
   * mode hz is a FRACTION of the live row height), t = [x, y, sOrRow, mode], d = [kind, u1, rule, birth],
   * e = [u2, id, p1, p2], t2 = segment end or null, off = world offset or null, zAbs = row-mode cell whose hz is in
   * mm (round cells riding a row: Langerhans, T cells, mitoses, sunburn cells).
   */
  add(kind, ax, ay, hx, hy, hz, t, d, e, t2 = null, off = null, zAbs = false) {
    const o = this.slot(kind)
    const a = this.cur
    let l = Math.sqrt(ax[0] * ax[0] + ax[1] * ax[1] + ax[2] * ax[2]) || 1
    const X0 = ax[0] / l
    const X1 = ax[1] / l
    const X2 = ax[2] / l
    // make y orthogonal to x
    const dp = ay[0] * X0 + ay[1] * X1 + ay[2] * X2
    let Y0 = ay[0] - dp * X0
    let Y1 = ay[1] - dp * X1
    let Y2 = ay[2] - dp * X2
    l = Math.sqrt(Y0 * Y0 + Y1 * Y1 + Y2 * Y2) || 1
    Y0 /= l
    Y1 /= l
    Y2 /= l
    a[o] = X0 * hx; a[o + 1] = X1 * hx; a[o + 2] = X2 * hx; a[o + 3] = 0
    a[o + 4] = Y0 * hy; a[o + 5] = Y1 * hy; a[o + 6] = Y2 * hy; a[o + 7] = 0
    a[o + 8] = (X1 * Y2 - X2 * Y1) * hz; a[o + 9] = (X2 * Y0 - X0 * Y2) * hz; a[o + 10] = (X0 * Y1 - X1 * Y0) * hz; a[o + 11] = 0
    a[o + 12] = off ? off[0] : 0; a[o + 13] = off ? off[1] : 0; a[o + 14] = off ? off[2] : 0; a[o + 15] = zAbs ? 2 : 1 // w = 2: in row mode hz is in mm (not a row fraction)
    for (let i = 0; i < 4; i++) {
      a[o + OFF.T + i] = t[i]
      a[o + OFF.T2 + i] = t2 ? t2[i] : 0
      a[o + OFF.D + i] = d[i]
      a[o + OFF.E + i] = e[i]
    }
  }
  /** Fibre segment between tissue points A = [x, y, s, layer] and B (radius r mm). */
  /** Cell in a row (row mode) with its true round shape (hz in mm). */
  rowCell(kind, ax, ay, hx, hy, hzMm, t, d, e) {
    this.add(kind, ax, ay, hx, hy, hzMm, t, d, e, null, null, true)
  }
  seg(kind, A, B, r, d, e) {
    this.add(kind, [1, 0, 0], [0, 1, 0], r, r, r, [A[0], A[1], A[2], MODE.SEG + A[3]], d, e, B)
  }
  count() {
    let n = 0
    for (const k of this.kinds.values()) n += k.n
    return n
  }
}

/**
 * Generation context of one brick: { state, x0, y0, x1, y1, cx, cy, f (fields at the centre), fAt(x, y) (nearest of a
 * 3x3 grid of samples, for per-site decisions), stackAt(x, y) (exact stack, cached per call site), toTissue(x, y, z),
 * birth, h }.
 */
export function genContext(state, brick, birth) {
  const { x0, y0, x1, y1 } = brick
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const grid = []
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) grid.push(sampleTissue(state, x0 + ((i + 0.5) / 3) * (x1 - x0), y0 + ((j + 0.5) / 3) * (y1 - y0)))
  const fAt = (x, y) => {
    const i = Math.min(2, Math.max(0, Math.floor(((x - x0) / (x1 - x0)) * 3)))
    const j = Math.min(2, Math.max(0, Math.floor(((y - y0) / (y1 - y0)) * 3)))
    return grid[j * 3 + i]
  }
  const stackAt = (x, y) => layerStackF(x, y, fAt(x, y), state)
  // nearest stack of a lazily filled 9 x 9 grid (12.5 um): for per-site decisions that need no exact position
  const NG = 9
  const sgrid = new Array(NG * NG)
  const stackNear = (x, y) => {
    const i = Math.min(NG - 1, Math.max(0, Math.round(((x - x0) / (x1 - x0)) * (NG - 1))))
    const j = Math.min(NG - 1, Math.max(0, Math.round(((y - y0) / (y1 - y0)) * (NG - 1))))
    const k = j * NG + i
    return sgrid[k] ?? (sgrid[k] = stackAt(x0 + ((x1 - x0) * i) / (NG - 1), y0 + ((y1 - y0) * j) / (NG - 1)))
  }
  const h = state.settings?.hypodermisMm ?? 3.5
  /** world point -> [x, y, s, layer] (tissue coordinates; s clamped into the layer). */
  const toTissue = (x, y, z, st = null) => {
    const s = st ?? stackAt(x, y)
    const L = layerOfZ(z, s)
    const [top, bot] = layerSpan(L, s)
    const sv = top === bot ? 0.5 : (top - z) / (top - bot)
    return [x, y, Math.min(0.98, Math.max(0.02, sv)), L]
  }
  return { state, brick, x0, y0, x1, y1, cx, cy, f: grid[4], fAt, stackAt, stackNear, toTissue, birth, h, remap: (z, x, y) => remapDepth(z, h, x, y) }
}

/** Layer of a world z in a stack (the BLISTER cleft and the air/film are excluded: cells sit in tissue). */
export function layerOfZ(z, s) {
  if (z > s.scBot) return LAYER.SC
  if (z > s.sgBot) return LAYER.SG
  if (z > s.sbTop) return LAYER.SS
  if (z > s.dej) return LAYER.SB
  if (z > s.papBot) return LAYER.PAPILLARY
  if (z > s.dermBot) return LAYER.RETICULAR
  if (z > s.satBot) return LAYER.SAT
  if (z > s.sfBot) return LAYER.SF
  if (z > s.datBot) return LAYER.DAT
  if (z > s.dfBot) return LAYER.DF
  return LAYER.MUSCLE
}

/** Random unit direction in the horizontal plane from u in [0, 1). */
export const hdir = (u) => [Math.cos(u * 2 * Math.PI), Math.sin(u * 2 * Math.PI), 0]
export const UM = 1e-3
