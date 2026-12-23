// src/micro/bricks.js — WP4. The 100 um brick streamer (SPEC §5.6).
//   Brick = (ix, iy, slab): a 100 x 100 um column cell of one slab (epidermis; papillary dermis; reticular dermis in
//   6 slabs of 175 um; SAT and DAT in <= 300 um slabs). Slabs are ranges of TISSUE coordinates, so a brick's content
//   never has to move when the tissue thickens: the shader maps it through the live layer stack.
//   generateBrick(ix, iy, slab, state) is pure and deterministic (GLOBAL_SEED lattices): same state -> identical
//   instance data, also after eviction (WP4 acceptance 1). A brick is regenerated only when its DISCRETE key changes
//   (row capacities, candidate levels of rare cell kinds, tumour / wound signatures, hypodermis for fat), never for
//   continuous field changes (those are live in the shader).
//   Streamer: per-kind instance pools (one InstancedMesh per CELL kind, first-fit slot blocks, addUpdateRange),
//   cap-limited admission (instances AND triangles, nearest first, pins first), <= 4 generations per frame, an LRU
//   cache of generated bricks, a 250 ms dithered fade-in on the WP4 clock (instant when frozen).

import { InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage } from 'three'
import { CELL_NAMES, LAYER, LOD, WOUND_VERTS } from '../core/contract.js'
import { sampleTissue } from '../core/zones.js'
import { layerStackF, sat, dat } from '../core/layers.js'
import { tissueToWorld } from '../core/tissue.js'
import { bandWeight } from '../core/lod.js'
import { STRIDE, OFF, InstanceWriter, genContext } from './writer.js'
import { MEL_FRAC, ROW_LATTICES, SUNBURN_SECTION_MM, rowCount, rowS } from './lattice.js'
import { tumourOf } from './pathology.js'
import { genEpidermis, inWound } from './epidermis-cells.js'
import { genNests } from './melanin.js'
import { RULE } from './rules.js'
import { genEpidermalNeutrophils, genPustule, genDermalImmune } from './immune-cells.js'
import { genDermis, genFatGlands } from './dermis-cells.js'
import { genLoops, genWoundCells } from './vascular-cells.js'
import { genAdipocytes } from './adipocytes.js'
import { genMicrobes } from './microbes.js'
import { KIND_GEOMETRY, triCount } from './geometries.js'

export const BRICK_MM = 0.1
export const BRICKS_PER_SIDE = 100
const RET_SLABS = 6
const FAT_SLAB_MM = 0.3
const MAX_GEN_PER_FRAME = 4
const MAX_CACHE = 160
const FADE_SEC = 0.25
const CELL_TRI_SHARE = 0.6 // share of the tier triangle budget given to cells (macro + hair keep the rest)
// Glass mode (QC A2): the translucent shell shows the meso structures (follicles, glands, vessels, nerves) through the
// dermis; a 100 um brick cube of opaque collagen / fibroblasts / adipocytes around the view target would bury exactly
// the structure being looked at. Dermal and fat bricks are streamed in Glass only once the view is cell-sized.
export const GLASS_DERMAL_MAX_H = 0.2

// ---------------------------------------------------------------------------------------------
// Slabs

/** Slab descriptors for hypodermis h: { id, kind, layer, s0, s1 } (ids stable for a given h). */
export function slabList(h = 3.5) {
  const out = [{ id: 0, kind: 'epi', layer: LAYER.SC, s0: 0, s1: 1 }, { id: 1, kind: 'pap', layer: LAYER.PAPILLARY, s0: 0, s1: 1 }]
  for (let i = 0; i < RET_SLABS; i++) out.push({ id: 2 + i, kind: 'ret', layer: LAYER.RETICULAR, s0: i / RET_SLABS, s1: (i + 1) / RET_SLABS })
  const nSat = Math.max(1, Math.ceil(sat(h) / FAT_SLAB_MM))
  for (let i = 0; i < nSat; i++) out.push({ id: 8 + i, kind: 'sat', layer: LAYER.SAT, s0: i / nSat, s1: (i + 1) / nSat })
  const nDat = Math.max(1, Math.ceil(dat(h) / FAT_SLAB_MM))
  for (let i = 0; i < nDat; i++) out.push({ id: 40 + i, kind: 'dat', layer: LAYER.DAT, s0: i / nDat, s1: (i + 1) / nDat })
  return out
}

/** World z range [zLo, zHi] of a slab in a stack. */
export function slabZ(slab, s) {
  const lerp = (a, b, t) => a + (b - a) * t
  switch (slab.kind) {
    case 'epi': return [Math.min(s.dej, s.dermTop) - 0.002, s.filmTop]
    case 'pap': return [s.papBot, s.dermTop]
    case 'ret': return [lerp(s.papBot, s.dermBot, slab.s1), lerp(s.papBot, s.dermBot, slab.s0)]
    case 'sat': return [lerp(s.dermBot, s.satBot, slab.s1), lerp(s.dermBot, s.satBot, slab.s0)]
    default: return [lerp(s.sfBot, s.datBot, slab.s1), lerp(s.sfBot, s.datBot, slab.s0)]
  }
}

export const brickRect = (ix, iy) => ({ x0: -5 + ix * BRICK_MM, y0: -5 + iy * BRICK_MM, x1: -5 + (ix + 1) * BRICK_MM, y1: -5 + (iy + 1) * BRICK_MM })

// ---------------------------------------------------------------------------------------------
// Discrete levels and keys

const q4 = (v) => Math.ceil(Math.max(0, Math.min(1, v)) * 4) / 4

/** Levels of one fields sample (merged over the brick's 5 sample points by mergeLevels). */
function levelsOf(f) {
  const g = Math.round(f.epi.granularLayers)
  const ssMax = rowCount(LAYER.SS, f)
  const sbPerMm = f.epi.sunburnPerMm
  return {
    scCap: Math.round(f.sc.layers) <= 16 ? 16 : 64,
    ssCap: ssMax <= 8 ? 8 : ssMax <= 32 ? 32 : 64,
    sgCap: g <= 3 ? 3 : 6,
    melL: Math.min(3, Math.max(1, Math.ceil(f.epi.melanocytes - 1e-6))),
    lymphoL: f.epi.lymphoExo > 0 ? Math.ceil(Math.log2(1 + f.epi.lymphoExo / 100)) : 0,
    sbL: sbPerMm > 0 ? Math.ceil(Math.log2(1 + sbPerMm)) : 0,
    atyp: Math.round(f.epi.atypia * 4),
    pagetoid: q4(f.tumour.pagetoid),
    infil: [q4(f.dermis.infiltrate.lymph), q4(f.dermis.infiltrate.neut), q4(f.dermis.infiltrate.eos), q4(f.dermis.infiltrate.macro), q4(f.dermis.infiltrate.melanophage)],
    hyphae: f.microbes.hyphae > 0 ? 1 : 0,
    spores: f.microbes.spores > 0 ? 1 : 0,
    sAureus: f.microbes.sAureus > 0 ? 1 : 0,
    pustule: f.follicle.pustule > 0 ? 1 : 0,
    elastosis: f.dermis.elastosis > 0 ? 1 : 0,
    scar: f.dermis.scar > 0.5 ? 1 : 0,
    myofib: f.wound.myofib > 0 ? 1 : 0,
    nSC: Math.max(1, Math.round(f.sc.layers)),
  }
}
function mergeLevels(list) {
  const o = { ...list[0], infil: [...list[0].infil] }
  for (const l of list.slice(1)) {
    for (const k of Object.keys(o)) {
      if (k === 'infil') o.infil = o.infil.map((v, i) => Math.max(v, l.infil[i]))
      else if (k !== 'nSC') o[k] = Math.max(o[k], l[k])
    }
  }
  return o
}
const woundSig = (state, f) => {
  if (!state.wound) return ''
  const w = f.wound
  const r = (v) => Math.round(v * 4)
  return `W${r(w.gape)}${r(w.regen)}${r(w.reepi)}${r(w.granulation)}${w.crustUm > 0 ? 1 : 0}${w.collagen > 0 && w.maturity >= 0.5 ? 1 : 0}${r(w.clot)}${w.plane}${r(w.islandMm)}${r(w.contraction)}`
}
function tumourSig(state, f) {
  const t = tumourOf(state)
  if (!t) return ''
  const tf = f.tumour
  return `T${t.kind}${Math.round(tf.radiusMm * 4)}|${Math.round(tf.depthMm * 10)}|${q4(tf.nests)}|${q4(tf.pearls)}|${Math.round(tf.maturation * 2)}|${q4(tf.mitoses)}|${t.c.map((v) => v.toFixed(2)).join(',')}`
}

/** Brick levels (+ the key string) at a state: fields sampled at the centre and 4 corners. */
export function brickLevels(state, ix, iy, slab) {
  const r = brickRect(ix, iy)
  const pts = [[(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2], [r.x0 + 0.005, r.y0 + 0.005], [r.x1 - 0.005, r.y0 + 0.005], [r.x0 + 0.005, r.y1 - 0.005], [r.x1 - 0.005, r.y1 - 0.005]]
  const fs = pts.map(([x, y]) => sampleTissue(state, x, y))
  const lv = mergeLevels(fs.map(levelsOf))
  const fc = fs[0]
  lv.nSS = rowCount(LAYER.SS, fc)
  lv.nSG = Math.max(0, Math.round(fc.epi.granularLayers))
  lv.nSC = Math.max(1, Math.round(fc.sc.layers))
  lv.melCap = Math.min(0.5, MEL_FRAC * lv.melL)
  lv.lymphoExoCap = lv.lymphoL > 0 ? 100 * (2 ** lv.lymphoL - 1) : 0
  const lowDensity = 1 / (ROW_LATTICES.SS_UP.a ** 2 * Math.sqrt(3) / 2)
  lv.sbCap = lv.sbL > 0 ? Math.min(0.9, (2 ** lv.sbL - 1) / SUNBURN_SECTION_MM / lowDensity) : 0
  lv.pagetoidCap = lv.pagetoid
  lv.tumour = tumourSig(state, fc)
  lv.wound = woundSig(state, fc)
  const h = state.settings?.hypodermisMm ?? 3.5
  const k = slab.kind
  // the key only carries what this slab's content depends on
  let key
  if (k === 'epi') key = `e${lv.scCap},${lv.ssCap},${lv.sgCap},${lv.melL},${lv.lymphoL},${lv.sbL},${lv.atyp},${lv.pagetoid},${lv.hyphae}${lv.spores}${lv.sAureus}${lv.pustule},${lv.hyphae ? lv.nSC : ''}`
  else if (k === 'pap' || k === 'ret') key = `d${lv.infil.join(',')},${lv.elastosis}${lv.scar}${lv.myofib}`
  else key = `f${Math.round(h * 20)}`
  key += lv.tumour + lv.wound
  lv.key = key
  return lv
}

// ---------------------------------------------------------------------------------------------
// Pure generation

/**
 * generateBrick(ix, iy, slab, state, birth = 0) -> { writer: InstanceWriter, count, lv }. Pure: depends only on its
 * arguments and GLOBAL_SEED (the lattices); the brick's discrete key is lv.key.
 */
export function generateBrick(ix, iy, slab, state, birth = 0, lv = null) {
  lv = lv ?? brickLevels(state, ix, iy, slab)
  const rect = brickRect(ix, iy)
  const g = genContext(state, rect, birth)
  g.inWound = (x, y, z) => inWound(g, x, y, z)
  const out = new InstanceWriter()
  const st = g.stackAt(g.cx, g.cy)
  if (slab.kind === 'epi') {
    genEpidermis(g, out, lv)
    genEpidermalNeutrophils(g, out)
    if (lv.pustule) genPustule(g, out)
    genMicrobes(g, out, lv)
    if (lv.tumour) genNests(g, out, 0, st.zTop - st.dej)
    const [zLo, zHi] = slabZ(slab, st)
    genWoundCells(g, out, zLo, zHi)
  } else if (slab.kind === 'pap' || slab.kind === 'ret') {
    genDermis(g, out, slab.layer, slab.s0, slab.s1, lv)
    genDermalImmune(g, out, slab.layer, slab.s0, slab.s1, lv)
    if (slab.kind === 'pap') genLoops(g, out)
    const [zLo, zHi] = slabZ(slab, st)
    if (lv.tumour) genNests(g, out, st.zTop - zHi, st.zTop - zLo)
    genWoundCells(g, out, zLo, zHi)
  } else {
    genAdipocytes(g, out, slab.layer, slab.s0, slab.s1)
    const [zLo, zHi] = slabZ(slab, st)
    genFatGlands(g, out, zLo, zHi)
    if (lv.tumour) genNests(g, out, st.zTop - zHi, st.zTop - zLo)
    genWoundCells(g, out, zLo, zHi)
  }
  return { writer: out, count: out.count(), lv }
}

/** Static instance estimates per slab kind before a brick was ever generated (measured at baseline, tools/check-wp4). */
export const ESTIMATE = Object.freeze({ epi: 760, pap: 380, ret: 150, sat: 25, dat: 25 })

// ---------------------------------------------------------------------------------------------
// Pools (browser)

class Pool {
  constructor(kind, baseGeometry, material, group, cap = 256) {
    this.kind = kind
    this.base = baseGeometry
    this.material = material
    this.group = group
    this.tris = triCount(baseGeometry)
    this.blocks = new Map() // start -> n
    this.free = [] // [start, n] sorted by start
    this.top = 0
    this.alloc(cap, true)
  }
  alloc(cap, first = false) {
    const geo = this.base.clone()
    const mk = (n) => {
      const a = new InstancedBufferAttribute(new Float32Array(cap * n), n)
      a.setUsage(DynamicDrawUsage)
      return a
    }
    const attrs = { aT: mk(4), aT2: mk(4), aD: mk(4), aE: mk(4) }
    for (const [k, a] of Object.entries(attrs)) geo.setAttribute(k, a)
    const mesh = new InstancedMesh(geo, this.material, cap)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.frustumCulled = false // positions come from the vertex shader
    mesh.layers.set(LOD.L2)
    mesh.name = `micro:${CELL_NAMES[this.kind]}`
    mesh.userData.microKind = this.kind
    if (!first) {
      // copy the old contents, then replace the old mesh
      mesh.instanceMatrix.array.set(this.mesh.instanceMatrix.array)
      for (const k of Object.keys(attrs)) attrs[k].array.set(this.attrs[k].array)
      for (const a of [mesh.instanceMatrix, ...Object.values(attrs)]) a.needsUpdate = true
      this.free.push([this.cap, cap - this.cap])
      this.mergeFree()
      this.group.remove(this.mesh)
      this.mesh.geometry.dispose()
      this.mesh.dispose()
    } else {
      this.free = [[0, cap]]
    }
    mesh.count = this.top
    this.mesh = mesh
    this.attrs = attrs
    this.cap = cap
    this.group.add(mesh)
  }
  mergeFree() {
    this.free.sort((a, b) => a[0] - b[0])
    const m = []
    for (const f of this.free) {
      const l = m[m.length - 1]
      if (l && l[0] + l[1] === f[0]) l[1] += f[1]
      else m.push([...f])
    }
    this.free = m
  }
  take(n) {
    for (;;) {
      for (let i = 0; i < this.free.length; i++) {
        const f = this.free[i]
        if (f[1] >= n) {
          const start = f[0]
          f[0] += n
          f[1] -= n
          if (f[1] === 0) this.free.splice(i, 1)
          this.blocks.set(start, n)
          this.top = Math.max(this.top, start + n)
          this.mesh.count = this.top
          return start
        }
      }
      this.alloc(Math.max(this.cap * 2, this.cap + n + 64))
    }
  }
  write(start, data, n) {
    const im = this.mesh.instanceMatrix.array
    const { aT, aT2, aD, aE } = this.attrs
    for (let i = 0; i < n; i++) {
      const o = i * STRIDE
      const j = start + i
      for (let c = 0; c < 16; c++) im[j * 16 + c] = data[o + OFF.M + c]
      for (let c = 0; c < 4; c++) {
        aT.array[j * 4 + c] = data[o + OFF.T + c]
        aT2.array[j * 4 + c] = data[o + OFF.T2 + c]
        aD.array[j * 4 + c] = data[o + OFF.D + c]
        aE.array[j * 4 + c] = data[o + OFF.E + c]
      }
    }
    this.mesh.instanceMatrix.addUpdateRange(start * 16, n * 16)
    this.mesh.instanceMatrix.needsUpdate = true
    for (const a of [aT, aT2, aD, aE]) {
      a.addUpdateRange(start * 4, n * 4)
      a.needsUpdate = true
    }
  }
  release(start) {
    const n = this.blocks.get(start)
    if (n === undefined) return
    this.blocks.delete(start)
    this.mesh.instanceMatrix.array.fill(0, start * 16, (start + n) * 16) // zero-scale: no fragments
    this.mesh.instanceMatrix.addUpdateRange(start * 16, n * 16)
    this.mesh.instanceMatrix.needsUpdate = true
    this.free.push([start, n])
    this.mergeFree()
    let top = 0
    for (const [s, c] of this.blocks) top = Math.max(top, s + c)
    this.top = top
    this.mesh.count = top
  }
  get live() {
    let n = 0
    for (const c of this.blocks.values()) n += c
    return n
  }
  // Released slots have zero scale but WebGL still submits their triangles.
  // Close gaps in draw order and move each owning brick's slot with its data.
  compact(bricks) {
    if (this.top === this.live) return
    const slots = []
    for (const b of bricks.values()) for (const slot of b.blocks) if (slot[0] === this.kind) slots.push(slot)
    slots.sort((a, b) => a[1] - b[1])
    const attrs = [this.mesh.instanceMatrix, ...Object.values(this.attrs)]
    this.blocks.clear()
    let next = 0
    for (const slot of slots) {
      const [, start, n] = slot
      if (start !== next) {
        for (const a of attrs) {
          const w = a.itemSize
          a.array.copyWithin(next * w, start * w, (start + n) * w)
          a.addUpdateRange(next * w, n * w)
          a.needsUpdate = true
        }
        slot[1] = next
      }
      this.blocks.set(next, n)
      next += n
    }
    this.top = this.mesh.count = next
    this.free = [[next, this.cap - next]]
  }
}

// ---------------------------------------------------------------------------------------------
// Streamer (browser)

/**
 * createStreamer(ctx, { material, geometries }) -> streamer. The streamer owns the pools (added to `group`) and the
 * brick bookkeeping; index.js drives it from onView / onFrame / update.
 */
export function createStreamer(ctx, { material, geometries, group }) {
  const pools = new Map()
  const live = new Map() // brickId -> brick
  const cache = new Map() // key -> { writer, count } (LRU by insertion order)
  const pins = new Map()
  let pinSeq = 0
  let pinsOn = true
  let desired = []
  let dirtyDesired = true
  let stateVersion = 0
  let zoneSig = ''
  const stats = { generated: 0, regenerated: 0, cacheHits: 0, evicted: 0, queue: 0, fading: 0, lastGenMs: 0, maxGenMs: 0, maxGensPerFrame: 0 }
  const columnCache = new Map() // `${ix},${iy}` -> stack (per state version)
  let columnVersion = -1

  const brickId = (ix, iy, slabId) => (slabId * 128 + iy) * 128 + ix
  const poolOf = (kind) => {
    let p = pools.get(kind)
    if (!p) {
      p = new Pool(kind, geometries[KIND_GEOMETRY[kind]], material, group)
      pools.set(kind, p)
    }
    return p
  }
  const state = () => ctx.state
  function columnStack(ix, iy) {
    if (columnVersion !== stateVersion) {
      columnCache.clear()
      columnVersion = stateVersion
    }
    const k = ix * 1000 + iy
    let s = columnCache.get(k)
    if (!s) {
      const r = brickRect(ix, iy)
      const cx = (r.x0 + r.x1) / 2
      const cy = (r.y0 + r.y1) / 2
      s = layerStackF(cx, cy, sampleTissue(state(), cx, cy), state())
      columnCache.set(k, s)
    }
    return s
  }

  function cellBudget() {
    // The macro share covers the active grid. Reserve the wound strip separately.
    const [across, along] = WOUND_VERTS[ctx.tier ?? 0]
    const strip = state()?.wound && !ctx.display?.glass ? 2 * (across - 1) * (along - 1) : 0
    return (ctx.quality?.triangleCap ?? 600e3) * CELL_TRI_SHARE - strip
  }

  /** Bricks wanted now: pins first, then per active viewport (L2 weight > 0) the bricks whose AABB lies within
   * R = 0.6 H of the target, nearest first; cut at the instance and triangle caps. */
  function computeDesired() {
    const st = state()
    const h = st.settings?.hypodermisMm ?? 3.5
    const slabs = slabList(h)
    const cand = new Map()
    const add = (ix, iy, slab, dist, pinned, dxy = 1) => {
      if (ix < 0 || iy < 0 || ix >= BRICKS_PER_SIDE || iy >= BRICKS_PER_SIDE) return
      const id = brickId(ix, iy, slab.id)
      // the target's own column: slab within the relief amplitude of the target (slab ranges use the column-centre stack)
      const viewHit = !pinned && dist <= 0.1 && dxy === 0
      const c = cand.get(id)
      if (!c) cand.set(id, { id, ix, iy, slab, dist, pinned, viewHit })
      else {
        c.viewHit = c.viewHit || viewHit
        c.dist = Math.min(c.dist, dist)
        c.pinned = c.pinned || pinned
      }
    }
    const visit = (T0, R, pinned, near = null) => {
      // a target a rounding error outside a face (camera offsets) still streams its own column (QC WP5 note)
      const T = [Math.min(4.9999, Math.max(-4.9999, T0[0])), Math.min(4.9999, Math.max(-4.9999, T0[1])), T0[2]]
      const i0 = Math.floor((T[0] - R + 5) / BRICK_MM)
      const i1 = Math.floor((T[0] + R + 5) / BRICK_MM)
      const j0 = Math.floor((T[1] - R + 5) / BRICK_MM)
      const j1 = Math.floor((T[1] + R + 5) / BRICK_MM)
      for (let iy = j0; iy <= j1; iy++) {
        for (let ix = i0; ix <= i1; ix++) {
          if (ix < 0 || iy < 0 || ix >= BRICKS_PER_SIDE || iy >= BRICKS_PER_SIDE) continue
          const r = brickRect(ix, iy)
          const dx = Math.max(r.x0 - T[0], 0, T[0] - r.x1)
          const dy = Math.max(r.y0 - T[1], 0, T[1] - r.y1)
          if (dx * dx + dy * dy > R * R) continue
          const s = columnStack(ix, iy)
          for (const slab of slabs) {
            if (glassMeso && slab.kind !== 'epi') continue
            const [zLo, zHi] = slabZ(slab, s)
            const dz = Math.max(zLo - T[2], 0, T[2] - zHi)
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
            if (d > R) continue
            if (near && !near(r, zLo, zHi)) continue
            add(ix, iy, slab, d, pinned, dx * dx + dy * dy)
          }
        }
      }
    }
    let anyL2 = false
    const glass = !!ctx.display?.glass
    let glassMeso = false
    for (const vp of [ctx.viewports?.main, ctx.viewports?.magnifier]) {
      if (!vp || !vp.active || !(bandWeight(2, vp.H) > 0)) continue
      // At organ scale the opaque epidermal brick appears as a floating
      // cluster inside the Glass shell. Keep it for cellular inspection.
      if (glass && vp.H > 0.55) continue
      anyL2 = true
      glassMeso = glass && vp.H > GLASS_DERMAL_MAX_H
      const T = vp.target
      const cam = vp.camera.position
      const dir = vp.dir
      // in front of the near plane: the farthest AABB corner along the view direction must be beyond near
      const near = (r, zLo, zHi) => {
        let far = -Infinity
        for (const x of [r.x0, r.x1]) for (const y of [r.y0, r.y1]) for (const z of [zLo, zHi]) far = Math.max(far, -((x - cam.x) * dir[0] + (y - cam.y) * dir[1] + (z - cam.z) * dir[2]))
        return far > vp.near
      }
      visit(T, 0.6 * vp.H, false, near)
    }
    glassMeso = glass && !(Math.min(...[ctx.viewports?.main, ctx.viewports?.magnifier].filter((v) => v?.active).map((v) => v.H)) <= GLASS_DERMAL_MAX_H)
    if (anyL2 && pinsOn) for (const p of pins.values()) visit(p.center, p.radius, true)
    // order: the bricks under each viewport target first (what the user is looking at, SPEC-ERRATA WP4-11), then pins,
    // then by distance
    const rank = (c) => (c.viewHit ? 0 : c.pinned ? 1 : 2)
    const list = [...cand.values()].sort((a, b) => rank(a) - rank(b) || a.dist - b.dist)
    // cap-limited admission
    const instCap = ctx.quality?.instanceCap ?? 6000
    const triCap = cellBudget()
    let inst = 0
    let tris = 0
    const out = []
    for (const c of list) {
      const b = live.get(c.id)
      const n = b ? b.count : ESTIMATE[c.slab.kind]
      const t = b ? b.tris : n * 40
      if (inst + n > instCap || tris + t > triCap) {
        if (out.length === 0 && c.pinned && instCap > 0) out.push(c)
        break
      }
      inst += n
      tris += t
      out.push(c)
    }
    desired = out
    dirtyDesired = false
  }

  function place(c, gen, birth) {
    const b = { id: c.id, ix: c.ix, iy: c.iy, slab: c.slab, key: gen.lv.key, count: 0, tris: 0, blocks: [], centres: new Map(), birth }
    for (const [kind, k] of gen.writer.kinds) {
      if (!k.n) continue
      const pool = poolOf(kind)
      const start = pool.take(k.n)
      // birth time (fade-in): rewrite aD.w for this placement
      for (let i = 0; i < k.n; i++) k.data[i * STRIDE + OFF.D + 3] = birth
      pool.write(start, k.data, k.n)
      b.blocks.push([kind, start, k.n])
      b.count += k.n
      b.tris += k.n * pool.tris
      b.centres.set(kind, k)
    }
    live.set(c.id, b)
    return b
  }
  function evict(b) {
    for (const [kind, start] of b.blocks) pools.get(kind)?.release(start)
    live.delete(b.id)
    stats.evicted++
  }

  /** Per frame: admission, generation (<= 4), eviction. `clock` = WP4 seconds. */
  let work = true // admission / key checks pending (set by view, state, pins, generations); idle frames allocate nothing
  let lastBirth = -1
  let lastGlass = false
  function frame(clock, frozen) {
    const g = !!ctx.display?.glass
    if (g !== lastGlass) {
      lastGlass = g
      dirtyDesired = true
    }
    if (!dirtyDesired && !work) {
      stats.fading = !frozen && clock - lastBirth < FADE_SEC ? 1 : 0
      return
    }
    work = false
    if (dirtyDesired) computeDesired()
    const want = new Set(desired.map((c) => c.id))
    for (const b of [...live.values()]) if (!want.has(b.id)) evict(b)
    let gens = 0
    let queue = 0
    const st = state()
    for (const c of desired) {
      const b = live.get(c.id)
      let lv = null
      if (b) {
        if (b.version === stateVersion) continue
        lv = brickLevels(st, c.ix, c.iy, c.slab)
        if (lv.key === b.key) {
          b.version = stateVersion
          continue
        }
      }
      if (gens >= MAX_GEN_PER_FRAME) {
        queue++
        continue
      }
      lv = lv ?? brickLevels(st, c.ix, c.iy, c.slab)
      const ck = `${c.id}|${lv.key}`
      let gen = cache.get(ck)
      if (gen) {
        cache.delete(ck)
        cache.set(ck, gen)
        stats.cacheHits++
      } else {
        const t0 = typeof performance !== 'undefined' ? performance.now() : 0
        gen = generateBrick(c.ix, c.iy, c.slab, st, 0, lv)
        const dt = (typeof performance !== 'undefined' ? performance.now() : 0) - t0
        stats.lastGenMs = dt
        stats.maxGenMs = Math.max(stats.maxGenMs, dt)
        gens++
        cache.set(ck, gen)
        if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value)
        if (b) stats.regenerated++
        else stats.generated++
      }
      if (b) evict(b)
      const nb = place(c, gen, b ? clock - 1 : clock) // regenerated in place: no fade
      if (!b) lastBirth = clock
      nb.version = stateVersion
      if (b) stats.evicted--
    }
    let submitted = 0
    for (const pool of pools.values()) submitted += pool.top * pool.tris
    if (submitted > cellBudget()) for (const pool of pools.values()) pool.compact(live)
    stats.queue = queue
    stats.maxGensPerFrame = Math.max(stats.maxGensPerFrame, gens)
    let fading = 0
    if (!frozen) for (const b of live.values()) if (clock - b.birth < FADE_SEC) fading++
    stats.fading = fading
    // admission may change once real counts are known; queued bricks need more frames
    if (gens > 0) dirtyDesired = true
    if (queue > 0 || fading > 0) work = true
  }

  return {
    pools,
    live,
    stats,
    frame,
    ensurePool: poolOf,
    markViewDirty() {
      dirtyDesired = true
      work = true
    },
    /** state changed: bump the version; bricks re-check their keys lazily (only if the zone signature changed) */
    onState(stateObj) {
      const sig = zoneSignature(stateObj)
      stateVersion++
      dirtyDesired = true
      work = true
      if (sig === zoneSig) for (const b of live.values()) b.version = stateVersion // no key can have changed
      zoneSig = sig
    },
    pin({ center, radius, id }) {
      const k = ++pinSeq
      pins.set(k, { center: [...center], radius, id })
      dirtyDesired = true
      work = true
      return () => {
        pins.delete(k)
        dirtyDesired = true
        work = true
      }
    },
    pins: () => [...pins.values()],
    /** test harness: ignore (true) / honour pins during admission */
    suspendPins(b) {
      pinsOn = !b
      dirtyDesired = true
      work = true
    },
    instances() {
      let n = 0
      for (const b of live.values()) n += b.count
      return n
    },
    triangles() {
      let n = 0
      for (const b of live.values()) n += b.tris
      return n
    },
    idle: (frozen) => stats.queue === 0 && !dirtyDesired && (frozen || stats.fading === 0),
    /** world centre of instance i of kind in brick b at the current state (JS twin of the vertex mapping) */
    worldOf(kindData, i, f = null) {
      const o = i * STRIDE
      const d = kindData.data
      const mode = d[o + OFF.T + 3]
      const x = d[o + OFF.T]
      const y = d[o + OFF.T + 1]
      const st = state()
      const rule = d[o + OFF.D + 2]
      if (rule >= RULE.INFILTRATE && rule < RULE.INFILTRATE + 5) {
        const stack = layerStackF(x, y, f ?? sampleTissue(st, x, y), st)
        return [x, y, stack.zTop - d[o + OFF.T2 + 2]]
      }
      if (mode >= 40) {
        const A = tissueToWorld([x, y, d[o + OFF.T + 2]], mode - 40, null, st)
        const B = tissueToWorld([d[o + OFF.T2], d[o + OFF.T2 + 1], d[o + OFF.T2 + 2]], d[o + OFF.T2 + 3], null, st)
        return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]
      }
      if (mode >= 20) {
        const layer = mode - 20
        const fx = f ?? sampleTissue(st, x, y)
        const s = layerStackF(x, y, fx, st)
        return rowWorld(layer, d[o + OFF.T + 2], fx, s, x, y)
      }
      return tissueToWorld([x, y, d[o + OFF.T + 2]], mode, f, st)
    },
    dispose() {
      for (const p of pools.values()) {
        group.remove(p.mesh)
        p.mesh.geometry.dispose()
        p.mesh.dispose()
      }
      pools.clear()
      live.clear()
    },
  }
}

/** World point of a row cell (k of the live n) — JS twin of the shader's row mode (null when hidden, k >= n). */
export function rowWorld(layer, k, f, s, x, y) {
  const n = rowCount(layer, f)
  if (k >= n) return null
  const sv = Math.min(0.98, Math.max(0.02, rowS(layer, k, n, x, y)))
  const span = { [LAYER.SC]: [s.zTop, s.scBot], [LAYER.SG]: [s.scBot, s.sgBot], [LAYER.SS]: [s.sgBot, s.sbTop], [LAYER.SB]: [s.sbTop, s.dej] }[layer]
  return [x, y, span[0] + (span[1] - span[0]) * sv]
}

/** A signature of everything a brick key can depend on, per zone (cheap; recomputed per state change). */
function zoneSignature(state) {
  const parts = [state.settings?.hypodermisMm ?? 3.5, state.wound ? JSON.stringify(state.wound) : '']
  for (const z of state.zones) {
    const l = levelsOf(z.fields)
    parts.push(z.id, JSON.stringify(z.mask), z.feather, JSON.stringify(l), woundSig(state, z.fields), z.fields.tumour.kind, Math.round(z.fields.tumour.radiusMm * 4), Math.round(z.fields.tumour.depthMm * 10), q4(z.fields.tumour.nests))
  }
  return parts.join('|')
}

