// src/micro/lattice.js — WP4. Deterministic cell lattices (SPEC §5.6, render-tech §2.2) and the JS twin of the
// cut-face cell mosaic `sdm_cellMosaic` (glsl/lattice.glsl.js). Pure, Node-importable.
//
// Every cell centre in the block is a pure function of GLOBAL_SEED:
//   - Epidermal strata (SC, SG, SS, SB) are stacks of ROWS. Each row is a 2D jittered hexagonal lattice in (x, y)
//     with its own hash seed and origin offset (rows are staggered, never tidy columns: cell-histology §9). The
//     row's depth is not stored: the vertex shader (and the mosaic) place row k of n inside the live stratum,
//     with n computed from the live fields (SC: sc.layers, SG: granularLayers, SS: local thickness / 9 um), so
//     thickening moves cells smoothly and only a change of the row CAPACITY regenerates a brick.
//   - Dermal and fat cells sit on 3D jittered cubic lattices in (x, y, w), w = s * nRows (s = tissue depth inside
//     the layer, §5.6), so oedema spreads them apart instead of making new cells.
// The section shader slices exactly these lattices (2D Voronoi of the row's sites, 3D sites for dermis / fat), so
// the mosaic on a cut face is the slice of the 3D cells (WP4 acceptance 1).
//
// Hashing: pcg3d (core/rng.js) with Math.imul / >>> 0, bit-identical to the GLSL uint twin.

import { val } from '../data/anatomy.js'
import { GLOBAL_SEED, LAYER, CELL } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { sat, dat } from '../core/layers.js'
import { getLayout } from '../core/layout.js'

const UM = 1e-3
const R3 = Math.sqrt(3) / 2
const U24 = 1 / 16777216
export const SALT_MICRO = 0x0a01 // WP4 hash stream (outside core rng SALT values)
export const HASH_K2 = 0x5bd1e995 // second-hash xor constant (shared with GLSL)

// ---------------------------------------------------------------------------------------------
// Constants (all biological numbers via val(); derived ones carry their derivation).

const BASAL_UNDULATION = 1.2 // cell-histology §10 (D): basal and spinous counts x 1.2 for rete undulation
const SS_ROW_AREA_UM2 = 300 / BASAL_UNDULATION // cell-histology §10 (D): "0.25 mm^2 / ~300 um^2 x 4 x 1.2"
const SS_LOW_W = val('spinousLowerCellUm')[0] // 18
const SS_UP_W = val('spinousUpperCellUm')[0] // 22
const SS_MEAN_W = (SS_LOW_W + SS_UP_W) / 2 // 20
const SS_ROW_H_UM = (val('spinousLowerCellUm')[1] + val('spinousUpperCellUm')[1]) / 2 // 9 (= the finalizeState /9)

const areaToA = (areaUm2) => Math.sqrt(areaUm2 / R3) * UM // hex lattice spacing (mm) for a site area

const SB_DENSITY = val('basalDensityPerMm2') * BASAL_UNDULATION + val('melanocyteDensityPerMm2') // keratinocytes + melanocytes
export const ROW_LATTICES = Object.freeze({
  // id, spacing a (mm); SC area = circle of corneocyteFaceUm (plewig1970 area 900-1200 um^2)
  SC: Object.freeze({ id: 0, a: areaToA((Math.PI / 4) * val('corneocyteFaceUm') ** 2) }),
  SG: Object.freeze({ id: 1, a: areaToA((Math.PI / 4) * val('granularCellUm')[0] ** 2) }),
  SS_LOW: Object.freeze({ id: 2, a: areaToA(SS_ROW_AREA_UM2 * (SS_LOW_W / SS_MEAN_W) ** 2) }),
  SS_UP: Object.freeze({ id: 3, a: areaToA(SS_ROW_AREA_UM2 * (SS_UP_W / SS_MEAN_W) ** 2) }),
  SB: Object.freeze({ id: 4, a: Math.sqrt(1e6 / (SB_DENSITY * R3)) * UM }),
})
export const ROW_JITTER = 0.3 // design (as papillaJitter)
export const SS_LOW_ROWS = 2 // spinous rows 0-1 are "lower" (18 x 10 um), the rest "upper" (22 x 8 um) (§2.1)
export const SS_ROW_H_MM = SS_ROW_H_UM * UM

/** Fraction of basal-row sites that are melanocytes at epi.melanocytes = 1 (1,200 of 13,200 /mm^2). */
export const MEL_FRAC = val('melanocyteDensityPerMm2') / SB_DENSITY
export const MITOTIC_INDEX = val('mitoticIndex')
/** Merkel cells: merkelPerDome cells inside the touch dome disc (layout TD0) on the basal row. */
// Merkel cells: the basal sites of the touch dome whose u1 lies below MERKEL_FRAC. The threshold is set (setTouchDome)
// so that EXACTLY merkelPerDome (30, §2.10) of the dome's basal sites qualify, matching the inventory row; the density
// estimate below is only the fallback when the layout has no dome
export let MERKEL_FRAC = val('merkelPerDome') / ((Math.PI / 4) * val('touchDomeDiameterMm') ** 2 * SB_DENSITY)

const rowDensity = (L) => 1 / (L.a * L.a * R3) // sites per mm^2
const LC_ROWS = 3 // Langerhans 2-4 cells above the BM = spinous rows 0-2 (cell-histology §2.2)
const LC_SITE_DENSITY = 2 * rowDensity(ROW_LATTICES.SS_LOW) + rowDensity(ROW_LATTICES.SS_UP)
export const LC_FRAC = val('langerhansPerMm2') / LC_SITE_DENSITY
const T_SITE_DENSITY = 2 * rowDensity(ROW_LATTICES.SS_LOW) // epidermal T cells: basal/suprabasal rows 0-1 (cell-histology §2.4)
export const TCELL_FRAC_PER_MM2 = 1 / T_SITE_DENSITY
export const EPI_TCELLS_PER_MM2 = val('epidermalTCellsPerMm2')
/** Sunburn cells are counted "per mm of section" (§2.8); a section samples cells whose centres lie within about one
 * mean spinous cell width of the plane, so areal density = perMm / 0.02 mm (D). */
export const SUNBURN_SECTION_MM = SS_MEAN_W * UM

// 3D lattices (cubic, spacing a = density^(-1/3)); nRows = baseline layer thickness / a (dermis) or live (fat).
const cube = (perMm3) => Math.cbrt(1 / perMm3)
const PAP_MM = val('papillaryDermisUm') * UM
const RET_MM = val('reticularDermisMm')
const lat3 = (id, perMm3, layerMm) => Object.freeze({ id, a: cube(perMm3), rows: Math.max(1, Math.round(layerMm / cube(perMm3))) })
export const LAT3 = Object.freeze({
  FIB_PAP: lat3(20, val('fibroblastPapillaryPerMm3'), PAP_MM),
  FIB_RET: lat3(21, val('fibroblastReticularPerMm3'), RET_MM),
  MAST_PAP: lat3(22, val('mastCellPerMm3'), PAP_MM),
  MAST_RET: lat3(23, val('mastCellPerMm3'), RET_MM),
  MAC_PAP: lat3(24, val('macrophagePerMm3'), PAP_MM),
  MAC_RET: lat3(25, val('macrophagePerMm3'), RET_MM),
  // dermal T cells: skinTCellsPerMm2 over the whole dermis (98 % dermal, clark2006)
  TC_PAP: lat3(26, val('skinTCellsPerMm2') / val('dermisTotalMm'), PAP_MM),
  TC_RET: lat3(27, val('skinTCellsPerMm2') / val('dermisTotalMm'), RET_MM),
  DDC_PAP: lat3(28, val('dermalDcPerMm2') / PAP_MM, PAP_MM), // dermal dendritic cells: upper dermis only (zaba2007)
  ADIPO: Object.freeze({ id: 30, a: cube(val('adipocytesPerMm3')), rows: 0 }), // rows from the live SAT/DAT thickness
})
export const LAT3_JITTER = 0.5 // sites stay within +/-0.25 a of their cell centre, so 2x2x2 taps find every cover

/** Rows of an adipocyte lattice in SAT / DAT at hypodermis h (fat cells keep their true size under the slider). */
export function fatRows(layer, h) {
  const T = layer === LAYER.SAT ? sat(h) : dat(h)
  return Math.max(1, Math.round(T / LAT3.ADIPO.a))
}

// ---------------------------------------------------------------------------------------------
// Hashes

const seedCache = new Map()
/** Seed (uint32) and origin offset of lattice `id`, row `row`. */
export function latSeed(id, row) {
  const key = id * 4096 + row
  let s = seedCache.get(key)
  if (!s) {
    const h = pcg3d(id, row, (GLOBAL_SEED ^ SALT_MICRO) >>> 0)
    s = { seed: h[0], ox: (h[1] >>> 8) * U24, oy: (h[2] >>> 8) * U24 }
    seedCache.set(key, s)
  }
  return s
}

/** Hex lattice site (i, j) of a row lattice: writes { x, y, u1, u2, u3, id } into `o`. */
export function hexSite(a, S, i, j, o = {}) {
  const h = pcg3d(i, j, S.seed)
  const jx = (h[0] >>> 8) * U24 - 0.5
  const jy = (h[1] >>> 8) * U24 - 0.5
  o.i = i
  o.j = j
  o.x = (i + 0.5 * j + ROW_JITTER * jx + S.ox) * a
  o.y = (j * R3 + ROW_JITTER * jy + S.oy) * a
  o.u1 = (h[2] >>> 8) * U24
  const g = pcg3d(h[0], h[1], (h[2] ^ HASH_K2) >>> 0)
  o.u2 = (g[0] >>> 8) * U24
  o.u3 = (g[1] >>> 8) * U24
  o.id = (g[2] >>> 8) * U24
  return o
}

/** 3D lattice site (i, j, k): { x, y, w, u1, u2, u3, id, rot }. */
export function site3(L, S, i, j, k, o = {}) {
  const h = pcg3d(i, j, (k ^ S.seed) >>> 0)
  o.x = (i + 0.5 + LAT3_JITTER * ((h[0] >>> 8) * U24 - 0.5)) * L.a
  o.y = (j + 0.5 + LAT3_JITTER * ((h[1] >>> 8) * U24 - 0.5)) * L.a
  o.w = k + 0.5 + LAT3_JITTER * ((h[2] >>> 8) * U24 - 0.5)
  const g = pcg3d(h[0], h[1], (h[2] ^ HASH_K2) >>> 0)
  o.u1 = (g[0] >>> 8) * U24
  o.u2 = (g[1] >>> 8) * U24
  o.u3 = (g[2] >>> 8) * U24
  o.id = o.u3
  return o
}

/** Row lattice of an epidermal stratum: { a, S } for (layer, row k). SS rows >= 2 use the upper (22 um) lattice. */
export function rowLattice(layer, k) {
  if (layer === LAYER.SC) return { a: ROW_LATTICES.SC.a, S: latSeed(ROW_LATTICES.SC.id, k) }
  if (layer === LAYER.SG) return { a: ROW_LATTICES.SG.a, S: latSeed(ROW_LATTICES.SG.id, k) }
  if (layer === LAYER.SS) {
    const L = k < SS_LOW_ROWS ? ROW_LATTICES.SS_LOW : ROW_LATTICES.SS_UP
    return { a: L.a, S: latSeed(L.id, k) }
  }
  return { a: ROW_LATTICES.SB.a, S: latSeed(ROW_LATTICES.SB.id, 0) }
}

/** Every site of a row lattice whose (jittered) centre lies in [x0, x1) x [y0, y1). */
export function forEachRowSite(a, S, x0, y0, x1, y1, cb) {
  const ra = R3 * a
  const j0 = Math.floor(y0 / ra - S.oy / R3) - 1
  const j1 = Math.ceil(y1 / ra - S.oy / R3) + 1
  const o = {}
  for (let j = j0; j <= j1; j++) {
    const i0 = Math.floor(x0 / a - S.ox - 0.5 * j) - 1
    const i1 = Math.ceil(x1 / a - S.ox - 0.5 * j) + 1
    for (let i = i0; i <= i1; i++) {
      hexSite(a, S, i, j, o)
      if (o.x >= x0 && o.x < x1 && o.y >= y0 && o.y < y1) cb(o)
    }
  }
}

/** Every 3D site with centre in [x0, x1) x [y0, y1) and w in [w0, w1). */
export function forEachSite3(L, S, x0, y0, x1, y1, w0, w1, cb) {
  const o = {}
  const k0 = Math.max(0, Math.floor(w0) - 1)
  const k1 = Math.ceil(w1)
  const i0 = Math.floor(x0 / L.a) - 1
  const i1 = Math.ceil(x1 / L.a)
  const jj0 = Math.floor(y0 / L.a) - 1
  const jj1 = Math.ceil(y1 / L.a)
  for (let k = k0; k <= k1; k++) {
    for (let j = jj0; j <= jj1; j++) {
      for (let i = i0; i <= i1; i++) {
        site3(L, S, i, j, k, o)
        if (o.x >= x0 && o.x < x1 && o.y >= y0 && o.y < y1 && o.w >= w0 && o.w < w1) cb(o)
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Live row structure (shared by bricks, the vertex shader and the mosaic)

/** Number of rows of an epidermal stratum for the fields `f` and a stack `s` at that xy (SS uses local thickness). */
export function rowCount(layer, f, s) {
  if (layer === LAYER.SC) return Math.max(1, Math.round(f.sc.layers))
  if (layer === LAYER.SG) return Math.max(0, Math.round(f.epi.granularLayers))
  if (layer === LAYER.SS) return Math.max(1, Math.round((s.sgBot - s.sbTop) / SS_ROW_H_MM))
  return 1
}

/** Tissue s (0 = top of the stratum) of row k of n. SC and SG count rows from the top, SS from the bottom (WP1a-12). */
export function rowS(layer, k, n) {
  const c = (k + 0.5) / Math.max(1, n)
  return layer === LAYER.SS ? 1 - c : c
}

/** Row index and the fractional position inside the row of a tissue s. */
export function rowOf(layer, s, n) {
  const c = layer === LAYER.SS ? 1 - s : s
  const v = Math.min(n - 1e-6, Math.max(0, c * n))
  return Math.floor(v)
}

// ---------------------------------------------------------------------------------------------
// Site kinds (identical rules in GLSL `sdm_siteKind`)

/** Relative height (0 at the DEJ, 1 at the top of SG) of an epidermal row, for epi.atypia. */
export function relHeight(layer, k, nSS, nSG) {
  const total = 1 + nSS + nSG
  if (layer === LAYER.SB) return 0.5 / total
  if (layer === LAYER.SS) return (1 + k + 0.5) / total
  if (layer === LAYER.SG) return (1 + nSS + (nSG - 1 - k) + 0.5) / total
  return 1
}

/** Probability that a spinous site of row k (n rows) is a sunburn cell. */
export function sunburnProb(f, k, n) {
  if (!(f.epi.sunburnPerMm > 0) || k < 1 || (n > 2 && k > n - 2)) return 0
  const L = k < SS_LOW_ROWS ? ROW_LATTICES.SS_LOW : ROW_LATTICES.SS_UP
  const mid = Math.max(1, n - 2)
  return Math.min(0.9, f.epi.sunburnPerMm / SUNBURN_SECTION_MM / (rowDensity(L) * mid))
}

/** Probability that a spinous site of row 0/1 is an epidermal T cell. */
export const tcellProb = (f, k) => (k <= 1 ? Math.min(0.5, (EPI_TCELLS_PER_MM2 + f.epi.lymphoExo) * TCELL_FRAC_PER_MM2) : 0)
export const lcProb = (f, k) => (k < LC_ROWS ? Math.min(0.5, LC_FRAC * f.epi.langerhans) : 0)
export const melProb = (f) => Math.min(0.5, MEL_FRAC * f.epi.melanocytes)
export const mitoticProb = (f) => Math.min(0.5, MITOTIC_INDEX * f.epi.mitosis)

const TD = { c: null, r2: 0 }
/** Touch dome disc of the layout (TD0, §2.10); initialised from the shared layout at import. */
export function setTouchDome(td) {
  TD.c = td ? [td.c[0], td.c[1]] : null
  TD.r2 = td ? (td.diameterMm / 2) ** 2 : 0
  if (!TD.c) return
  const r = Math.sqrt(TD.r2)
  const { a, S } = rowLattice(LAYER.SB, 0)
  const us = []
  forEachRowSite(a, S, TD.c[0] - r, TD.c[1] - r, TD.c[0] + r, TD.c[1] + r, (o) => {
    if ((o.x - TD.c[0]) ** 2 + (o.y - TD.c[1]) ** 2 < TD.r2) us.push(o.u1)
  })
  us.sort((p, q) => p - q)
  const n = val('merkelPerDome')
  if (us.length > n) MERKEL_FRAC = Math.fround(0.5 * (us[n - 1] + us[n]))
}
setTouchDome(getLayout().touchDome)
export const inTouchDome = (x, y) => !!TD.c && (x - TD.c[0]) ** 2 + (y - TD.c[1]) ** 2 < TD.r2
export const touchDome = () => (TD.c ? { c: TD.c, r: Math.sqrt(TD.r2) } : null)

/**
 * siteKind(layer, k, nSS, nSG, site, f, x, y) -> CELL index of an epidermal site under the fields `f`.
 * Precedence: Merkel (touch dome) > melanocyte > mitotic (basal) / Langerhans > T cell > sunburn > atypical >
 * keratinocyte of the stratum.
 */
export function siteKind(layer, k, nSS, nSG, o, f) {
  if (layer === LAYER.SC) return CELL.corneocyte
  const atyp = f.epi.atypia > 0 && relHeight(layer, k, nSS, nSG) < f.epi.atypia
  if (layer === LAYER.SB) {
    if (inTouchDome(o.x, o.y) && o.u1 < MERKEL_FRAC) return CELL.merkel
    if (o.u1 < melProb(f)) return CELL.melanocyte
    if (o.u2 < mitoticProb(f)) return CELL.mitotic
    return atyp ? CELL.atypicalKeratinocyte : CELL.basal
  }
  if (layer === LAYER.SS) {
    const pl = lcProb(f, k)
    if (o.u1 < pl) return CELL.langerhans
    if (o.u1 < pl + tcellProb(f, k)) return CELL.tcell
    if (o.u2 < sunburnProb(f, k, nSS)) return CELL.sunburnCell
    return atyp ? CELL.atypicalKeratinocyte : CELL.spinous
  }
  return atyp ? CELL.atypicalKeratinocyte : CELL.granular
}

// ---------------------------------------------------------------------------------------------
// Nucleus shapes (semi-axes in um: [rxy, rz]); design values from cell-histology §1-2 unless a key exists.

const BN = val('basalNucleusUm') // [6, 8]
export const NUCLEUS = Object.freeze({
  [CELL.basal]: [BN[0] / 2, BN[1] / 2],
  [CELL.mitotic]: [3.5, 1.6], // metaphase plate (design)
  [CELL.spinous]: [3.5, 3.5], // 7 um round (cell-histology §1.3), flattened by the row height below
  [CELL.granular]: [2.5, 1.0], // shrinks 50 %, fades in SG1 (cell-histology §1.2)
  [CELL.melanocyte]: [3, 3],
  [CELL.langerhans]: [3.5, 2.5],
  [CELL.merkel]: [3, 3],
  [CELL.tcell]: [3.2, 3.2], // lymphocyte: mostly nucleus
  [CELL.sunburnCell]: [1.6, 1.6], // pyknotic
  [CELL.atypicalKeratinocyte]: [4.6, 4.2], // enlarged, hyperchromatic
  [CELL.corneocyte]: [3, 0.4], // parakeratotic remnant (flattened)
})

/** Nucleus semi-axes (um) of a row cell given the live row height (um). */
export function nucleusAxes(kind, layer, k, rowHUm) {
  const n = NUCLEUS[kind]
  if (!n) return [0, 0]
  let rz = n[1]
  if (layer === LAYER.SS || layer === LAYER.SG || layer === LAYER.SB) rz = Math.min(rz, 0.38 * rowHUm)
  if (kind === CELL.granular && k === 0) return [n[0] * 0.6, rz * 0.6] // SG1: dissolving
  return [n[0], rz]
}

// ---------------------------------------------------------------------------------------------
// Dermal cell shapes (um): fibroblast spindle (resting -> active by fibroActivity; collapse rounds it)

const FR = val('fibroblastRestingUm') // [35, 7]
const FA = val('fibroblastActiveUm') // [60, 10]
export function fibroblastSize(f) {
  const t = Math.min(1, Math.max(0, f.dermis.fibroActivity - 1))
  const c = Math.min(1, Math.max(0, f.dermis.fibroCollapse))
  const L = (FR[0] + (FA[0] - FR[0]) * t) * (1 - 0.45 * c)
  const W = (FR[1] + (FA[1] - FR[1]) * t) * (1 + 0.2 * c)
  return [L, W]
}
export const MAST_UM = val('mastCellUm')
export const MAC_UM = val('macrophageUm')

// ---------------------------------------------------------------------------------------------
// Mosaic (JS twin of GLSL sdm_cellMosaic): [cellHash, edgeDistUm, nucleusMask, cellKindIndex]

const NONE = Object.freeze([0, 1000, 0, -1])
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Anti-aliasing half width (um) of mosaic masks at a pixel size. */
export const aaUm = (mmPerPx) => Math.max(0.05, 750 * mmPerPx)

/** Ellipsoid mask (1 inside) of p - c (um) with semi-axes (r, r, rz). */
export function ellipsoidMask(dx, dy, dz, r, rz, aa) {
  if (!(r > 0) || !(rz > 0)) return 0
  const q = Math.sqrt((dx / r) ** 2 + (dy / r) ** 2 + (dz / rz) ** 2)
  const d = (q - 1) * Math.min(r, rz)
  return 1 - smooth(-aa, aa, d)
}

/** Minimum on-screen cell size (px) for the mosaic (§5.6). */
export const MOSAIC_MIN_PX = 3
export const MOSAIC_TIER0_MAX_H = 0.5

function layerSpanZ(layer, s) {
  switch (layer) {
    case LAYER.SC: return [s.zTop, s.scBot]
    case LAYER.SG: return [s.scBot, s.sgBot]
    case LAYER.SS: return [s.sgBot, s.sbTop]
    case LAYER.SB: return [s.sbTop, s.dej]
    case LAYER.PAPILLARY: return [s.dermTop, s.papBot]
    case LAYER.RETICULAR: return [s.papBot, s.dermBot]
    case LAYER.SAT: return [s.dermBot, s.satBot]
    case LAYER.DAT: return [s.sfBot, s.datBot]
    default: return null
  }
}
export { layerSpanZ }

/**
 * cellMosaic(x, y, z, layer, f, stack, mmPerPx, opts?) -> [cellHash, edgeDistUm, nucleusMask, cellKind] (JS twin of
 * sdm_cellMosaic). `opts` = { tier, viewH, h } (h = hypodermis mm for fat rows).
 */
export function cellMosaic(x, y, z, layer, fIn, s, mmPerPx, opts = {}) {
  if (opts.tier === 0 && opts.viewH > MOSAIC_TIER0_MAX_H) return NONE
  const f = mosaicFields(fIn)
  const aa = aaUm(mmPerPx)
  if (layer === LAYER.SC || layer === LAYER.SG || layer === LAYER.SS || layer === LAYER.SB) {
    const span = layerSpanZ(layer, s)
    const T = span[0] - span[1]
    if (!(T > 1e-7)) return NONE
    const n = rowCount(layer, f, s)
    if (n < 1) return NONE
    const sv = Math.min(1, Math.max(0, (span[0] - z) / T))
    const k = rowOf(layer, sv, n)
    const { a, S } = rowLattice(layer, k)
    if (a / mmPerPx < MOSAIC_MIN_PX) return NONE
    const best = nearest2(a, S, x, y)
    const rowH = T / n
    const sc = rowS(layer, k, n)
    const zc = span[0] - sc * T
    const zEdge = (0.5 * rowH - Math.abs(z - zc)) / UM
    const edge = Math.min(best.edge, zEdge)
    const nSS = layer === LAYER.SS ? n : Math.max(1, Math.round((s.sgBot - s.sbTop) / SS_ROW_H_MM))
    const nSG = Math.max(0, Math.round(f.epi.granularLayers))
    const kind = siteKind(layer, k, nSS, nSG, best.site, f)
    let nuc = 0
    if (layer !== LAYER.SC || best.site.u3 < f.sc.parakeratosis) {
      const ax = nucleusAxes(kind, layer, k, rowH / UM)
      nuc = ellipsoidMask((x - best.site.x) / UM, (y - best.site.y) / UM, (z - zc) / UM, ax[0], ax[1], aa)
    }
    return [best.site.id, edge, nuc, kind]
  }
  if (layer === LAYER.PAPILLARY || layer === LAYER.RETICULAR) {
    const span = layerSpanZ(layer, s)
    const T = span[0] - span[1]
    if (!(T > 1e-7)) return NONE
    const pap = layer === LAYER.PAPILLARY
    const L = pap ? LAT3.FIB_PAP : LAT3.FIB_RET
    if (L.a / mmPerPx < MOSAIC_MIN_PX) return NONE
    const sv = Math.min(1, Math.max(0, (span[0] - z) / T))
    const w = sv * L.rows
    const dz = T / L.rows // world mm per w unit
    const [fl, fw] = fibroblastSize(f)
    const r = dermalHit(L, w, dz, x, y, (o, ex, ey, ez) => {
      const c = Math.cos(o.u1 * Math.PI)
      const sn = Math.sin(o.u1 * Math.PI)
      const lx = (ex * c + ey * sn) / UM
      const ly = (-ex * sn + ey * c) / UM
      const lz = ez / UM
      const q = Math.sqrt((lx / (fl / 2)) ** 2 + (ly / (fw / 2)) ** 2 + (lz / (fw / 2)) ** 2)
      if (q >= 1) return null
      const nq = Math.sqrt((lx / (fl * 0.17)) ** 2 + (ly / (fw * 0.28)) ** 2 + (lz / (fw * 0.28)) ** 2)
      return [o.id, (1 - q) * fw * 0.5, 1 - smooth(-aa, aa, (nq - 1) * fw * 0.28), CELL.fibroblast]
    }, pap ? LAT3.FIB_PAP.id : LAT3.FIB_RET.id)
    return r ?? NONE
  }
  if (layer === LAYER.SAT || layer === LAYER.DAT) {
    const span = layerSpanZ(layer, s)
    const T = span[0] - span[1]
    if (!(T > 1e-7)) return NONE
    const L = LAT3.ADIPO
    if (L.a / mmPerPx < MOSAIC_MIN_PX) return NONE
    const rows = fatRows(layer, opts.h ?? 3.5)
    const sv = Math.min(1, Math.max(0, (span[0] - z) / T))
    const w = sv * rows
    const dz = T / rows
    return adipoMosaic(layer, x, y, w, dz, aa)
  }
  return NONE
}

/** The mosaic runs inside WP2's section shader, which sees only the packed ZoneF (core/pack.js PACK). epi.melanocytes,
 * epi.langerhans, epi.mitosis and epi.lymphoExo have no PACK slot (SPEC-ERRATA WP4-2), so the mosaic (both twins)
 * uses their baseline values; the 3D cells read them live from WP4's own zone texture. */
export function mosaicFields(f) {
  return {
    sc: f.sc,
    dermis: { ...f.dermis, fibroActivity: 1 },
    epi: { ...f.epi, melanocytes: 1, langerhans: 1, mitosis: 1, lymphoExo: 0 },
  }
}

/** Nearest and second-nearest sites of a hex row lattice at (x, y) with the exact bisector distance (um). */
export function nearest2(a, S, x, y) {
  const j0 = Math.round(y / (R3 * a) - S.oy / R3)
  const i0 = Math.round(x / a - S.ox - 0.5 * j0)
  let b1 = null
  let b2 = null
  let d1 = Infinity
  let d2 = Infinity
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const o = hexSite(a, S, i0 + di, j0 + dj)
      const d = (o.x - x) ** 2 + (o.y - y) ** 2
      if (d < d1) {
        d2 = d1
        b2 = b1
        d1 = d
        b1 = o
      } else if (d < d2) {
        d2 = d
        b2 = o
      }
    }
  }
  const sep = Math.hypot(b2.x - b1.x, b2.y - b1.y)
  return { site: b1, site2: b2, edge: (d2 - d1) / (2 * Math.max(1e-9, sep)) / UM }
}

/** First dermal cell (2x2x2 neighbourhood of the 3D lattice) whose shape test hits. */
function dermalHit(L, w, dz, x, y, test, id) {
  const S = latSeed(id, 0)
  const i0 = Math.floor(x / L.a - 0.5)
  const j0 = Math.floor(y / L.a - 0.5)
  const k0 = Math.floor(w - 0.5)
  for (let dk = 0; dk <= 1; dk++) {
    const k = k0 + dk
    if (k < 0 || k >= L.rows) continue
    for (let dj = 0; dj <= 1; dj++) {
      for (let di = 0; di <= 1; di++) {
        const o = site3(L, S, i0 + di, j0 + dj, k)
        const r = test(o, x - o.x, y - o.y, (w - o.w) * dz)
        if (r) return r
      }
    }
  }
  return null
}

/** Adipocyte foam: 3D Voronoi (27 taps) with the exact bisector distance and a crescent nucleus at the rim. */
function adipoMosaic(layer, x, y, w, dz, aa) {
  const L = LAT3.ADIPO
  const S = latSeed(L.id, layer)
  const i0 = Math.floor(x / L.a)
  const j0 = Math.floor(y / L.a)
  const k0 = Math.floor(w)
  let b1 = null
  let b2 = null
  let d1 = Infinity
  let d2 = Infinity
  for (let dk = -1; dk <= 1; dk++) {
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const o = site3(L, S, i0 + di, j0 + dj, k0 + dk)
        const ex = o.x - x
        const ey = o.y - y
        const ez = (o.w - w) * dz
        const d = ex * ex + ey * ey + ez * ez
        if (d < d1) {
          d2 = d1
          b2 = b1
          d1 = d
          b1 = { ...o, ez: (o.w - w) * dz }
        } else if (d < d2) {
          d2 = d
          b2 = { ...o, ez: (o.w - w) * dz }
        }
      }
    }
  }
  const sep = Math.sqrt((b2.x - b1.x) ** 2 + (b2.y - b1.y) ** 2 + (b2.ez - b1.ez) ** 2)
  const edge = (d2 - d1) / (2 * Math.max(1e-9, sep)) / UM
  // crescent nucleus: a flattened disc pressed against the membrane on the side given by the site hash
  const ang = b1.u1 * 2 * Math.PI
  const nr = 0.42 * L.a
  const nx = b1.x + Math.cos(ang) * nr
  const ny = b1.y + Math.sin(ang) * nr
  const nuc = ellipsoidMask((x - nx) / UM, (y - ny) / UM, b1.ez / UM, 4, 4, aa) * (edge < 6 ? 1 : 0)
  return [b1.id, edge, nuc, CELL.adipocyte]
}

/** Constants the GLSL generator inlines. */
export const LATTICE_CONST = Object.freeze({
  R3, ROW_JITTER, LAT3_JITTER, SS_LOW_ROWS, SS_ROW_H_MM, MEL_FRAC, MITOTIC_INDEX, MERKEL_FRAC, LC_FRAC, LC_ROWS,
  TCELL_FRAC_PER_MM2, EPI_TCELLS_PER_MM2, SUNBURN_SECTION_MM, FR, FA, MOSAIC_MIN_PX, MOSAIC_TIER0_MAX_H,
  ROW_DENSITY_LOW: rowDensity(ROW_LATTICES.SS_LOW), ROW_DENSITY_UP: rowDensity(ROW_LATTICES.SS_UP),
})
