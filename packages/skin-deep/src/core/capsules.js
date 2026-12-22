// src/core/capsules.js — capsule registry + depth-binned 32 x 32 grid for the section shader (SPEC §5.6, §5.16).
// Builders call ctx.capsules.add({a, b, ra, rb, kind, id, priority}); boot step 3 calls pack() once, which
// produces two RGBA32F DataTextures:
//   uCapsuleTex : four texels per capsule: (ax, ay, az, ra), (bx, by, bz, rb),
//                 (kindIndex, idIndex, priority, 0), (az at 2, bz at 2, az at 8, bz at 8).
//   uCapsuleGrid: width GRID_N * taps / 4, height GRID_N * DEPTH_BINS; texel (ix * taps/4 + k, bin * GRID_N + iy)
//                 holds capsule indices 4k..4k+3 of cell (ix, iy, bin), -1 = empty; lists sorted by priority
//                 (high first) and truncated to the tier's tap count.
// Depth bins (by depth below the surface plane at the current h): 0 epidermis + papillary, 1 upper reticular,
// 2 lower reticular, 3 SAT, 4 SF + DAT + DF, 5 muscle.
//
// Hypodermis slider (LEAD RESOLUTION LR-3): capsules are ALWAYS registered with their baseline coordinates
// (h = 3.5, i.e. layout.js positions) and packed ONCE at boot; there is no repack and no clear on a slider change.
// Every consumer maps the endpoint z through remapDepth(z, h) at lookup time (GLSL `sd_capsuleFetch` in
// LAYERS_GLSL, JS `query(x, y, z, h)`); radii are never scaled (true scale). Each capsule is listed in every depth
// bin it touches for any h in [HYPODERMIS_RANGE] (layer boundaries remap linearly in h, so the extremes suffice),
// and the fragment's own bin is taken at the current h (`depthBin(depth, h)` / `sd_capsuleBin`).

import { DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { KIND, KIND_NAMES, TIER_CAPS } from './contract.js'
import { DERIVED } from '../data/anatomy.js'
import { deepBoundaries, remapDepth } from './layers.js'

export const CAPSULE_TEXELS = 4
export const CAPSULE_TEX_W = 1024
export const GRID_N = 32
export const DEPTH_BINS = 6
const HALF = 5
const CELL = (2 * HALF) / GRID_N
/** Slider range (§5.3.3, anatomy.js hypodermisMm range) and the h values whose bins are unioned at pack time. */
export const HYPODERMIS_RANGE = Object.freeze([2, 8])
const H_SAMPLES = Object.freeze([2, 3.5, 8])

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

/** Signed distance to a capsule whose baseline endpoint z values are remapped to hypodermis h (LR-3). */
function segSdf(px, py, pz, c, h = 3.5) {
  const az = remapDepth(c.a[2], h, c.a[0], c.a[1])
  const bz = remapDepth(c.b[2], h, c.b[0], c.b[1])
  const dx = c.b[0] - c.a[0]
  const dy = c.b[1] - c.a[1]
  const dz = bz - az
  const l2 = dx * dx + dy * dy + dz * dz
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((px - c.a[0]) * dx + (py - c.a[1]) * dy + (pz - az) * dz) / l2)) : 0
  const r = c.ra + (c.rb - c.ra) * t
  return Math.hypot(px - c.a[0] - t * dx, py - c.a[1] - t * dy, pz - az - t * dz) - r
}

/** createCapsuleRegistry({ tier }) -> { add, list, count, pack, query, clear }. */
export function createCapsuleRegistry({ tier = 0, taps = null } = {}) {
  const tapCount = Math.max(4, Math.ceil((taps ?? TIER_CAPS[tier]?.capsuleTaps ?? 16) / 4) * 4)
  const caps = []
  const ids = []
  const idIndex = new Map()
  let grid = null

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

  function buildGrid() {
    const cells = Array.from({ length: GRID_N * GRID_N * DEPTH_BINS }, () => [])
    const cell = (v) => Math.min(GRID_N - 1, Math.max(0, Math.floor((v + HALF) / CELL)))
    caps.forEach((c, i) => {
      const r = Math.max(c.ra, c.rb)
      const x0 = Math.min(c.a[0], c.b[0]) - r
      const x1 = Math.max(c.a[0], c.b[0]) + r
      const y0 = Math.min(c.a[1], c.b[1]) - r
      const y1 = Math.max(c.a[1], c.b[1]) + r
      if (x1 < -HALF || x0 > HALF || y1 < -HALF || y0 > HALF) return
      let b0 = DEPTH_BINS
      let b1 = -1
      for (const h of H_SAMPLES) {
        const az = remapDepth(c.a[2], h, c.a[0], c.a[1])
        const bz = remapDepth(c.b[2], h, c.b[0], c.b[1])
        b0 = Math.min(b0, depthBin(Math.max(0, -(Math.max(az, bz) + r)), h))
        b1 = Math.max(b1, depthBin(Math.max(0, -(Math.min(az, bz) - r)), h))
      }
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

  /** pack() -> { capsuleTex, capsuleGrid, capsuleData, gridData, taps } (DataTextures, RGBA32F, NEAREST). Baseline
   * coordinates, valid for every hypodermis h (LR-3); an `h` argument is accepted and ignored. */
  function pack() {
    grid = buildGrid()
    const n = Math.max(1, caps.length * CAPSULE_TEXELS)
    const ch = Math.ceil(n / CAPSULE_TEX_W)
    const capsuleData = new Float32Array(CAPSULE_TEX_W * ch * 4)
    caps.forEach((c, i) => {
      capsuleData.set([c.a[0], c.a[1], c.a[2], c.ra, c.b[0], c.b[1], c.b[2], c.rb, c.kind, c.idIndex, c.priority, 0], i * CAPSULE_TEXELS * 4)
      // Avoid sampling four displacement texels twice per capsule per pixel.
      for (const [j, h] of HYPODERMIS_RANGE.entries()) {
        const k = i * CAPSULE_TEXELS * 4 + 12 + 2 * j
        capsuleData[k] = remapDepth(c.a[2], h, c.a[0], c.a[1])
        capsuleData[k + 1] = remapDepth(c.b[2], h, c.b[0], c.b[1])
      }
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

  /** JS mirror of the shader lookup at hypodermis h: id of the highest-priority capsule containing (x, y, z) in its
   * cell list (capsule z remapped to h, LR-3). */
  function query(x, y, z, h = 3.5) {
    if (!grid) grid = buildGrid()
    if (Math.abs(x) > HALF || Math.abs(y) > HALF) return null
    const ix = Math.min(GRID_N - 1, Math.floor((x + HALF) / CELL))
    const iy = Math.min(GRID_N - 1, Math.floor((y + HALF) / CELL))
    const bin = depthBin(Math.max(0, -z), h)
    for (const i of grid[(bin * GRID_N + iy) * GRID_N + ix]) if (segSdf(x, y, z, caps[i], h) <= 0) return caps[i].id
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
