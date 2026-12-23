// src/micro/lattice.js — WP4. Deterministic cell lattices (SPEC §5.6, render-tech §2.2) and the JS twin of the
// cut-face cell mosaic `sdm_cellMosaic` (glsl/lattice.glsl.js). Pure, Node-importable.
//
// Every cell centre in the block is a pure function of GLOBAL_SEED:
//   - Epidermal strata (SC, SG, SS, SB) are stacks of ROWS. Each row is a 2D jittered hexagonal lattice in (x, y)
//     with its own hash seed and origin offset (rows are staggered, never tidy columns: cell-histology §9). The
//     row's depth is not stored: the vertex shader (and the mosaic) place row k of n inside the live stratum,
//     with n computed from the live fields (SC: sc.layers, SG: granularLayers, SS: nominal spinous thickness / 9 um), so
//     thickening moves cells smoothly and only a change of the row CAPACITY regenerates a brick.
//   - Dermal and fat cells sit on 3D jittered cubic lattices in (x, y, w), w = s * nRows (s = tissue depth inside
//     the layer, §5.6), so oedema spreads them apart instead of making new cells.
// The section shader slices exactly these lattices (2D Voronoi of the row's sites, 3D sites for dermis / fat), so
// the mosaic on a cut face is the slice of the 3D cells (WP4 acceptance 1).
//
// Hashing: pcg3d (core/rng.js) with Math.imul / >>> 0, bit-identical to the GLSL uint twin.

import { val } from '../data/anatomy.js'
import { GLOBAL_SEED, LAYER, CELL } from '../core/contract.js'
import { pcg3d, valueNoise2 } from '../core/rng.js'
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
export const ROW_JITTER = 0.36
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
const ADIPO_JITTER = 0.74 // fat uses a wider 3x3x3 Voronoi search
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
  const jitter = L.id === LAT3.ADIPO.id ? ADIPO_JITTER : LAT3_JITTER
  o.x = (i + 0.5 + jitter * ((h[0] >>> 8) * U24 - 0.5)) * L.a
  o.y = (j + 0.5 + jitter * ((h[1] >>> 8) * U24 - 0.5)) * L.a
  o.w = k + 0.5 + jitter * ((h[2] >>> 8) * U24 - 0.5)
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

// Keep the same rows over a rete ridge. Rounding the relief-modulated thickness
// here used to replace whole columns of cells at arbitrary contours of the DEJ.
const BASAL_UM = val('basalCellHeightUm')
const GRANULAR_UM = val('granularCellUm')[1]
export function rowCount(layer, f) {
  if (layer === LAYER.SC) return Math.max(1, Math.round(f.sc.layers))
  if (layer === LAYER.SG) return Math.max(0, Math.round(f.epi.granularLayers))
  if (layer === LAYER.SS) return Math.max(2, Math.round((f.epi.viableUm - BASAL_UM - GRANULAR_UM * f.epi.granularLayers) / SS_ROW_H_UM))
  return 1
}

// A smooth warp in tissue space pins both faces and keeps neighbouring rows
// ordered. Its inverse lets picking and the cut plane find the same cells.
function rowBend(layer, n, x, y) {
  if (n <= 1) return 0
  const sc = layer === LAYER.SC
  const w = sc ? 0.021 : 0.015
  return Math.min(0.45, (sc ? 4.4 : 1.68) / n) *
    (0.73 * valueNoise2(x / w, y / w, 0xac21) + 0.27 * valueNoise2(x / 0.008, y / 0.008, 0xac22))
}
const bendRow = (t, a) => t + a * t * (1 - t)
const unbendRow = (u, a) => 2 * u / (1 + a + Math.sqrt((1 + a) ** 2 - 4 * a * u))

/** Tissue s (0 at the top). Only SS counts from the bottom. */
export function rowS(layer, k, n, x, y) {
  const c = (k + 0.5) / Math.max(1, n)
  return bendRow(layer === LAYER.SS ? 1 - c : c, rowBend(layer, n, x, y))
}

export function rowOf(layer, s, n, x, y) {
  const t = unbendRow(Math.min(1, Math.max(0, s)), rowBend(layer, n, x, y))
  return Math.min(n - 1, Math.floor((layer === LAYER.SS ? 1 - t : t) * n))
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
    const c = rowCellAt(x, y, z, layer, f, s, mmPerPx)
    if (!c) return NONE
    let nuc = 0
    if (layer !== LAYER.SC || c.site.u3 < f.sc.parakeratosis) nuc = rowNucleusMask(c, x, y, z, aa)
    return [c.site.id, c.edge, nuc, c.kind]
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

// ---------------------------------------------------------------------------------------------
// (LM) Row cells on a cut face: polygonal outlines and the two non-keratinocyte residents.
//
// Keratinocytes: inside a stratum the boundary between two rows is no longer flat. Each row's cell domes into its
// neighbours: boundary m (between slot m-1 above and slot m below, in row units counted from the top of the stratum)
// lies at v = m + A (hAbove - hBelow), h = min(1, d / (HS a)) with d the distance to the cell's own Voronoi border
// in xy. A cell therefore rises to a crown over its middle and slopes down to its sides, and the staggered rows give
// polygonal (hexagon-like) outlines in section instead of bricks: spinous cells polygonal, granular cells flat
// lenses (rows only 3 um), basal cells columnar (one row; its top and bottom are the stratum borders and stay flat,
// as do the other stratum borders). Design values (cell-histology §1: "polyhedral", "flattening upward").
// Melanocytes and Langerhans cells: they are not keratinocyte-shaped tiles. Their sites leave the keratinocyte
// Voronoi (the neighbours close round them) and each is drawn as its own body: the melanocyte a rounded clear cell
// 9 um across sitting on the basement membrane (melanocyteBodyUm), the Langerhans cell a lobulated 12 um body
// (langerhansBodyUm) with an indented nucleus. Their dendrites are drawn by sdm_pathology along the seams.
export const POLY = Object.freeze({ A_SS: 0.34, A_SG: 0.31, HS: 0.4, ZONE: 0.48 })
export const LC_BODY_UM = Object.freeze([val('langerhansBodyUm') / 2, 4.8]) // [rxy, max rz]
export const MEL_BODY_UM = val('melanocyteBodyUm') / 2
/** 1 = melanocyte, 2 = Langerhans cell, -1 = a Langerhans cell hidden by one below (lcBelow: neither drawn nor a
 * keratinocyte), 0 = keratinocyte (precedence as siteKind). */
function specialOf(layer, k, o, f) {
  if (layer === LAYER.SB) {
    if (inTouchDome(o.x, o.y) && o.u1 < MERKEL_FRAC) return 0
    return o.u1 < melProb(f) ? 1 : 0
  }
  if (layer === LAYER.SS) return o.u1 < lcProb(f, k) ? (lcBelow(k, o.x, o.y, f) ? -1 : 2) : 0
  return 0
}
/** (LM) A Langerhans site of spinous row k >= 1 with another one in a lower LC row closer than LC_STACK_UM (one body
 * diameter) in xy is not drawn on the face: the bodies keep to the stratum, so in a thin spinous layer they would
 * overlap (the lower one is drawn). */
export const LC_STACK_UM = val('langerhansBodyUm')
export function lcBelow(k, x, y, f) {
  for (let kb = 0; kb < k; kb++) {
    const { a, S } = rowLattice(LAYER.SS, kb)
    const j0 = Math.round(y / (R3 * a) - S.oy / R3)
    const i0 = Math.round(x / a - S.ox - 0.5 * j0)
    const p = lcProb(f, kb)
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const o = hexSite(a, S, i0 + di, j0 + dj)
        if (o.u1 < p && (o.x - x) ** 2 + (o.y - y) ** 2 < (LC_STACK_UM * UM) ** 2) return true
      }
    }
  }
  return false
}
/** Nearest two keratinocyte sites (melanocytes / Langerhans cells left out) and the nearest melanocyte site. */
export function rowNearest(layer, k, x, y, f) {
  const { a, S } = rowLattice(layer, k)
  const j0 = Math.round(y / (R3 * a) - S.oy / R3)
  const i0 = Math.round(x / a - S.ox - 0.5 * j0)
  let n1 = null
  let n2 = null
  let sp = null
  let d1 = Infinity
  let d2 = Infinity
  let ds = Infinity
  let spKind = 0
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const o = hexSite(a, S, i0 + di, j0 + dj)
      const d = (o.x - x) ** 2 + (o.y - y) ** 2
      const sk = specialOf(layer, k, o, f)
      if (sk === 2 || sk < 0) continue // Langerhans bodies: rowCellAt, independent of the row slots
      if (sk) {
        if (d < ds) {
          ds = d
          sp = o
          spKind = sk
        }
      } else if (d < d1) {
        d2 = d1
        n2 = n1
        d1 = d
        n1 = o
      } else if (d < d2) {
        d2 = d
        n2 = o
      }
    }
  }
  if (!n2) n2 = { x: n1.x + 1, y: n1.y } // (never: 8 residents among 9 sites)
  const sep = Math.max(1e-9, Math.hypot(n2.x - n1.x, n2.y - n1.y))
  const edge = Math.min(1000, (d2 - d1) / (2 * sep) / UM)
  // dome height of the cell over its middle and its xy gradient (per mm)
  const hs = POLY.HS * a
  const h = Math.min(1, (edge * UM) / hs)
  const gs = edge * UM < hs ? 1 / (hs * sep) : 0
  return { a, n1, n2, edge, h, gx: (n1.x - n2.x) * gs, gy: (n1.y - n2.y) * gs, sp, spKind }
}
/** Melanocyte body in the basal row (span = [sbTop, dej]): sits on the basement membrane. */
function melBody(span, rowH) {
  const rz = Math.min(MEL_BODY_UM, 0.46 * rowH / UM)
  return { cz: span[1] + (rz + 0.3) * UM, r: MEL_BODY_UM, rz }
}
/** Langerhans body of spinous lattice row k: its height follows the continuous stratum borders (nominal 9 um rows
 * from sbTop, kept inside the stratum), NOT the live row slots, whose count changes every 10-20 um along a face
 * (a body tied to them was cut in two where the count changed). */
export function lcBody(k, s) {
  const T = s.sgBot - s.sbTop
  const rz = Math.min(LC_BODY_UM[1], (0.45 * T) / UM)
  const lo = s.sbTop + (rz + 0.3) * UM
  const hi = s.sgBot - (rz + 0.3) * UM
  const z = s.sbTop + (k + 0.5) * SS_ROW_H_MM
  return { cz: hi < lo ? 0.5 * (s.sbTop + s.sgBot) : Math.min(hi, Math.max(lo, z)), r: LC_BODY_UM[0], rz }
}
/** Normalised radius of a body at offset (um): < 1 inside. The Langerhans body is lobulated. */
function bodyQ(lc, sp, dx, dy, dz, b) {
  let q = Math.sqrt((dx / b.r) ** 2 + (dy / b.r) ** 2 + (dz / b.rz) ** 2)
  if (lc) {
    const az = Math.atan2(dy, dx)
    const el = Math.atan2(dz * (b.r / b.rz), Math.hypot(dx, dy))
    q *= 1 + 0.09 * Math.cos(3 * az + 6.2831853 * sp.u3) + 0.06 * Math.cos(2 * el + 5 * az + 6.2831853 * sp.id)
  }
  return q
}

/**
 * rowCellAt(x, y, z, layer, f, s, mmPerPx) -> null | { site, kind, layer, k, n, zc, rowH, edge, nc: [x, y, z],
 * resident: 0 | 1 | 2 } : the row cell a point of a cut face lies in (JS twin of GLSL sdm_rowCell). `f` are the mosaic
 * fields (mosaicFields). zc is the centre of the cell's row; nc the nucleus centre.
 */
export function rowCellAt(x, y, z, layer, f, s, mmPerPx) {
  const span = layerSpanZ(layer, s)
  const T = span[0] - span[1]
  if (!(T > 1e-7)) return null
  const n = rowCount(layer, f)
  if (n < 1) return null
  const bend = rowBend(layer, n, x, y)
  const v = unbendRow(Math.min(1, Math.max(0, (span[0] - z) / T)), bend) * n
  const r = Math.min(n - 1, Math.floor(v))
  const kOf = (rr) => (layer === LAYER.SS ? n - 1 - rr : rr)
  if (rowLattice(layer, kOf(r)).a / mmPerPx < MOSAIC_MIN_PX) return null
  const rowH = (T / n) * (1 + bend * (1 - (2 * r + 1) / n))
  let vEdge = Infinity
  // Langerhans bodies (spinous rows 0-2), before the row slots
  if (layer === LAYER.SS) {
    for (let k = 0; k < LC_ROWS; k++) {
      const b = lcBody(k, s)
      if (Math.abs(z - b.cz) / UM > b.rz + 0.6) continue
      const { a, S } = rowLattice(LAYER.SS, k)
      const j0 = Math.round(y / (R3 * a) - S.oy / R3)
      const i0 = Math.round(x / a - S.ox - 0.5 * j0)
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const o = hexSite(a, S, i0 + di, j0 + dj)
          if (specialOf(LAYER.SS, k, o, f) !== 2) continue
          const q = bodyQ(true, o, (x - o.x) / UM, (y - o.y) / UM, (z - b.cz) / UM, b)
          const bm = Math.min(b.r, b.rz)
          if (q < 1) return { site: o, kind: CELL.langerhans, layer, k, n, zc: b.cz, rowH: SS_ROW_H_MM, edge: (1 - q) * bm, nc: [o.x, o.y, b.cz], resident: 2 }
          vEdge = Math.min(vEdge, (q - 1) * bm)
        }
      }
    }
  }
  const A = n > 1 ? (layer === LAYER.SS ? POLY.A_SS : layer === LAYER.SG ? POLY.A_SG : 0) : 0
  // A continuous lateral displacement wrinkles shared interfaces in section.
  // Query both candidate rows in the same coordinates. Resident bodies stay
  // anchored to their sites, as do the strata and the basement membrane.
  const u = (x + z) / 0.0048
  const w = (y - z) / 0.0048
  const bx = layer === LAYER.SC ? x : x + 0.00084 * valueNoise2(u, w, 0xac23)
  const by = layer === LAYER.SC ? y : y + 0.00084 * valueNoise2(u, w, 0xac24)
  const own = rowNearest(layer, kOf(r), bx, by, f)
  let rf = r
  let res = own
  // vertical distances (row units) to the cell's top and bottom borders; the shared one computed exactly below
  const interior = (m) => m > 0 && m < n
  // Fade the dome correction out before switching neighbours at mid-row.
  // Subtracting the maximum possible dome height here paints a false seam.
  const approx = (m) => Math.abs(v - m)
  const frac = v - r
  const m = frac < 0.5 ? r : r + 1
  let exact = -1
  if (A > 0 && interior(m) && Math.abs(v - m) < POLY.ZONE) {
    const other = m === r ? r - 1 : r + 1
    const oth = rowNearest(layer, kOf(other), bx, by, f)
    const up = m === r ? oth : own
    const lo = m === r ? own : oth
    const vb = m + A * (up.h - lo.h)
    if (other < r ? v < vb : v > vb) {
      rf = other
      res = oth
    }
    const gx = A * (up.gx - lo.gx) * rowH
    const gy = A * (up.gy - lo.gy) * rowH
    const dist = Math.abs(v - vb) / Math.sqrt(1 + gx * gx + gy * gy)
    const dv = Math.abs(v - m)
    vEdge = Math.min(vEdge, (dist + (dv - dist) * smooth(A, POLY.ZONE, dv)) * rowH / UM)
    exact = m
  }
  for (const mm of [rf, rf + 1]) if (mm !== exact) vEdge = Math.min(vEdge, (approx(mm) * rowH) / UM)
  const k = kOf(rf)
  const shift = layer === LAYER.SB ? 0.19 * (res.n1.u3 - 0.5) : 0
  const zc = span[0] + shift * rowH - bendRow((rf + 0.5) / n, bend) * T
  if (res.sp) {
    // melanocyte (basal row)
    const b = melBody(span, rowH)
    const q = bodyQ(false, res.sp, (x - res.sp.x) / UM, (y - res.sp.y) / UM, (z - b.cz) / UM, b)
    const bm = Math.min(b.r, b.rz)
    if (q < 1) return { site: res.sp, kind: CELL.melanocyte, layer, k, n, zc, rowH, edge: (1 - q) * bm, nc: [res.sp.x, res.sp.y, b.cz], resident: 1 }
    vEdge = Math.min(vEdge, (q - 1) * bm)
  }
  const nSS = layer === LAYER.SS ? n : rowCount(LAYER.SS, f)
  const nSG = Math.max(0, Math.round(f.epi.granularLayers))
  const kind = siteKind(layer, k, nSS, nSG, res.n1, f)
  return { site: res.n1, kind, layer, k, n, zc, rowH, edge: Math.min(res.edge, vEdge), nc: [res.n1.x, res.n1.y, zc], resident: 0 }
}

/** Nucleus mask of a row cell (JS twin of sdm_rowNucleus): the Langerhans nucleus is indented (reniform). */
export function rowNucleusMask(c, x, y, z, aa) {
  const ax = nucleusAxes(c.kind, c.layer, c.k, c.rowH / UM)
  const dx = (x - c.nc[0]) / UM
  const dy = (y - c.nc[1]) / UM
  const dz = (z - c.nc[2]) / UM
  let m = ellipsoidMask(dx, dy, dz, ax[0], ax[1], aa)
  if (c.kind === CELL.langerhans && m > 0) {
    const t = 6.2831853 * c.site.id
    m *= 1 - ellipsoidMask(dx - 2.6 * Math.cos(t), dy - 2.6 * Math.sin(t), dz, 1.6, 4, aa)
  }
  // Taper nuclei before the cell membrane so adjacent Voronoi owners never slice them flat.
  return c.resident ? m : m * smooth(0, Math.max(0.65, aa), c.edge)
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
  R3, ROW_JITTER, LAT3_JITTER, ADIPO_JITTER, BASAL_UM, GRANULAR_UM, SS_LOW_ROWS, SS_ROW_H_MM, MEL_FRAC, MITOTIC_INDEX, MERKEL_FRAC, LC_FRAC, LC_ROWS,
  TCELL_FRAC_PER_MM2, EPI_TCELLS_PER_MM2, SUNBURN_SECTION_MM, FR, FA, MOSAIC_MIN_PX, MOSAIC_TIER0_MAX_H,
  ROW_DENSITY_LOW: rowDensity(ROW_LATTICES.SS_LOW), ROW_DENSITY_UP: rowDensity(ROW_LATTICES.SS_UP),
})
