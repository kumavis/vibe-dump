// src/core/capsules.js — capsule registry + depth-binned 32 x 32 grid for the section shader (SPEC §5.6, §5.16).
// Builders call ctx.capsules.add({a, b, ra, rb, kind, id, priority}); boot step 3 calls pack() once, which
// produces two RGBA32F DataTextures:
//   uCapsuleTex : capsule i -> texels 3i, 3i+1, 3i+2 (row-major, width CAPSULE_TEX_W):
//                 (ax, ay, az, ra), (bx, by, bz, rb), (kindIndex, idIndex, priority, 0)
//   uCapsuleGrid: width GRID_N * taps / 4, height GRID_N * DEPTH_BINS; texel (ix * taps/4 + k, bin * GRID_N + iy)
//                 holds capsule indices 4k..4k+3 of cell (ix, iy, bin), -1 = empty; lists sorted by priority
//                 (high first) and truncated to the tier's tap count.
// Depth bins (by depth below the surface plane at the current h): 0 epidermis + papillary, 1 upper reticular,
// 2 lower reticular, 3 SAT, 4 SF + DAT + DF, 5 muscle.

import { DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { KIND, KIND_NAMES, TIER_CAPS } from './contract.js'
import { DERIVED } from '../data/anatomy.js'
import { deepBoundaries } from './layers.js'

export const CAPSULE_TEXELS = 3
export const CAPSULE_TEX_W = 1024
export const GRID_N = 32
export const DEPTH_BINS = 6
const HALF = 5
const CELL = (2 * HALF) / GRID_N

/** Depth bin edges (mm below the surface plane) for hypodermis h. */
export function depthBinEdges(h = 3.5) {
  const [dermBot, satBot, , , dfBot, bottom] = deepBoundaries(h)
  const papBot = DERIVED.papillaryReticularMm // 0.225
  return [0, papBot, (papBot + dermBot) / 2, dermBot, satBot, dfBot, bottom]
}

/** Bin index of a depth (mm below the surface plane). */
export function depthBin(depthMm, h = 3.5) {
  const e = depthBinEdges(h)
  for (let b = 0; b < DEPTH_BINS; b++) if (depthMm < e[b + 1]) return b
  return DEPTH_BINS - 1
}

function segSdf(px, py, pz, c) {
  const dx = c.b[0] - c.a[0]
  const dy = c.b[1] - c.a[1]
  const dz = c.b[2] - c.a[2]
  const l2 = dx * dx + dy * dy + dz * dz
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((px - c.a[0]) * dx + (py - c.a[1]) * dy + (pz - c.a[2]) * dz) / l2)) : 0
  const r = c.ra + (c.rb - c.ra) * t
  return Math.hypot(px - c.a[0] - t * dx, py - c.a[1] - t * dy, pz - c.a[2] - t * dz) - r
}

/** createCapsuleRegistry({ tier }) -> { add, list, count, pack, query, clear }. */
export function createCapsuleRegistry({ tier = 0, taps = null } = {}) {
  const tapCount = Math.max(4, Math.ceil((taps ?? TIER_CAPS[tier]?.capsuleTaps ?? 16) / 4) * 4)
  const caps = []
  const ids = []
  const idIndex = new Map()
  let grid = null
  let gridH = 3.5

  function add({ a, b, ra, rb = ra, kind, id, priority = 5 }) {
    const k = typeof kind === 'number' ? kind : KIND[kind]
    if (k === undefined || !KIND_NAMES[k]) throw new Error(`capsules.add: unknown kind '${kind}'`)
    if (!(ra >= 0) || !(rb >= 0)) throw new Error('capsules.add: radii must be >= 0')
    let ii = idIndex.get(id)
    if (ii === undefined) {
      ii = ids.length
      ids.push(id)
      idIndex.set(id, ii)
    }
    caps.push({ a: [...a], b: [...b], ra, rb, kind: k, id, idIndex: ii, priority })
    grid = null
    return caps.length - 1
  }

  function buildGrid(h) {
    const cells = Array.from({ length: GRID_N * GRID_N * DEPTH_BINS }, () => [])
    const cell = (v) => Math.min(GRID_N - 1, Math.max(0, Math.floor((v + HALF) / CELL)))
    caps.forEach((c, i) => {
      const r = Math.max(c.ra, c.rb)
      const x0 = Math.min(c.a[0], c.b[0]) - r
      const x1 = Math.max(c.a[0], c.b[0]) + r
      const y0 = Math.min(c.a[1], c.b[1]) - r
      const y1 = Math.max(c.a[1], c.b[1]) + r
      if (x1 < -HALF || x0 > HALF || y1 < -HALF || y0 > HALF) return
      const dTop = -(Math.max(c.a[2], c.b[2]) + r)
      const dBot = -(Math.min(c.a[2], c.b[2]) - r)
      const b0 = depthBin(Math.max(0, dTop), h)
      const b1 = depthBin(Math.max(0, dBot), h)
      for (let bin = b0; bin <= b1; bin++)
        for (let iy = cell(y0); iy <= cell(y1); iy++)
          for (let ix = cell(x0); ix <= cell(x1); ix++) cells[(bin * GRID_N + iy) * GRID_N + ix].push(i)
    })
    for (const list of cells) {
      list.sort((p, q) => caps[q].priority - caps[p].priority || p - q)
      if (list.length > tapCount) list.length = tapCount
    }
    return cells
  }

  /** pack({ h }) -> { capsuleTex, capsuleGrid, capsuleData, gridData, taps } (DataTextures, RGBA32F, NEAREST). */
  function pack({ h = 3.5 } = {}) {
    gridH = h
    grid = buildGrid(h)
    const n = Math.max(1, caps.length * CAPSULE_TEXELS)
    const ch = Math.ceil(n / CAPSULE_TEX_W)
    const capsuleData = new Float32Array(CAPSULE_TEX_W * ch * 4)
    caps.forEach((c, i) => {
      capsuleData.set([c.a[0], c.a[1], c.a[2], c.ra, c.b[0], c.b[1], c.b[2], c.rb, c.kind, c.idIndex, c.priority, 0], i * CAPSULE_TEXELS * 4)
    })
    const gw = GRID_N * (tapCount / 4)
    const gh = GRID_N * DEPTH_BINS
    const gridData = new Float32Array(gw * gh * 4).fill(-1)
    for (let bin = 0; bin < DEPTH_BINS; bin++)
      for (let iy = 0; iy < GRID_N; iy++)
        for (let ix = 0; ix < GRID_N; ix++) {
          const list = grid[(bin * GRID_N + iy) * GRID_N + ix]
          const row = bin * GRID_N + iy
          list.forEach((ci, k) => {
            gridData[(row * gw + ix * (tapCount / 4)) * 4 + k] = ci
          })
        }
    const tex = (data, w, hh) => {
      const t = new DataTexture(data, w, hh, RGBAFormat, FloatType)
      t.magFilter = NearestFilter
      t.minFilter = NearestFilter
      t.generateMipmaps = false
      t.needsUpdate = true
      return t
    }
    return {
      capsuleTex: tex(capsuleData, CAPSULE_TEX_W, ch),
      capsuleGrid: tex(gridData, gw, gh),
      capsuleData,
      gridData,
      taps: tapCount,
      gridWidth: gw,
      gridHeight: gh,
    }
  }

  /** JS mirror of the shader lookup: id of the highest-priority capsule containing (x, y, z) in its cell list. */
  function query(x, y, z) {
    if (!grid) grid = buildGrid(gridH)
    if (Math.abs(x) > HALF || Math.abs(y) > HALF) return null
    const ix = Math.min(GRID_N - 1, Math.floor((x + HALF) / CELL))
    const iy = Math.min(GRID_N - 1, Math.floor((y + HALF) / CELL))
    const bin = depthBin(Math.max(0, -z), gridH)
    for (const i of grid[(bin * GRID_N + iy) * GRID_N + ix]) if (segSdf(x, y, z, caps[i]) <= 0) return caps[i].id
    return null
  }

  return {
    add,
    pack,
    query,
    list: () => caps.map((c) => ({ ...c, kind: KIND_NAMES[c.kind] })),
    ids: () => [...ids],
    get count() {
      return caps.length
    },
    clear() {
      caps.length = 0
      ids.length = 0
      idIndex.clear()
      grid = null
    },
  }
}
