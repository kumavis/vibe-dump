// src/micro/pathology.js — WP4. Pathology fields (SPEC §6 WP4, §6.9), JS twin of glsl/pathology.glsl.js. Pure.
// Each field is an analytic point process on a hash lattice, so the 3D cells of the bricks and the section overlay
// see exactly the same lesions:
//   microvesicles (spongiotic, in the viable epidermis), Munro microabscesses (neutrophils in the SC), Kogoj
//   spongiform pustules (upper SS), hyphae + spores (SC only), tumour nests (naevus / melanoma / SCC) with keratin
//   pearls and pagetoid cells, inflammatory infiltrate dots (dermis), solar-elastosis clumps.
// Coverage colours live in the GLSL (palette-dependent); the JS side answers geometry questions (inside / centre /
// segment) used by the bricks and the check script.

import { val } from '../data/anatomy.js'
import { CELL_MAX, LAYER } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { HASH_K2, SALT_MICRO } from './lattice.js'
import { GLOBAL_SEED } from '../core/contract.js'

const U24 = 1 / 16777216
const UM = 1e-3

// Lattice spacings (mm): one candidate per cell at the FIELDS maximum density, so a field value is a probability.
export const PATH = Object.freeze({
  VES_A: Math.sqrt(1 / 100), // microvesiclesPerMm2 FIELDS max 100
  MUNRO_A: Math.sqrt(1 / 50), // neutroSC FIELDS max 50 clusters /mm^2
  MUNRO_R_UM: 25, // ~50 um mound of ~15 neutrophils (diseases §3.3)
  MUNRO_N: 15,
  MUNRO_S0: 0.25, // depth share in the SC of the shallowest tier; + MUNRO_DS x candidate v (successive parakeratotic tiers)
  MUNRO_DS: 0.6,
  KOGOJ_A: Math.sqrt(1 / 20), // design: 20 spongiform pustules /mm^2 at kogoj 1
  KOGOJ_R_UM: 18,
  HYPHA_A: 0.04, // design: hyphal segments per 40 um cell of each SC layer boundary
  HYPHA_P: 0.35, // design: share of cells carrying a segment at microbes.hyphae = 1
  HYPHA_R_UM: 1.5, // 3 um hyphae (diseases §4.2.3 / SPEC §4.2.3 "hyphae (3 um)")
  SPORE_A: 0.03,
  SPORE_R_UM: 2, // 4 um spores (SPEC §4.2.3)
  NEST_A: 0.06, // design: nest-centre lattice
  NEST_R_UM: [18, 34], // design: nests of ~10-60 cells
  PAGETOID_A: 0.03,
  INFIL_A: Math.cbrt(1 / CELL_MAX.lymph), // infiltrate lattice at the lymphocyte CELL_MAX density
  INFIL_MAX_DEPTH_MM: 0.6, // perivascular band: papillary + upper reticular (superficial plexus 0.24)
  PEARL_MIN_R_UM: 24,
})
export const SALT_PATH = Object.freeze({ VES: 1, MUNRO: 2, KOGOJ: 3, HYPHA: 4, SPORE: 5, NEST: 6, PAGETOID: 7, INFIL: 8 })
const seedOf = (salt) => pcg3d(salt, 77, (GLOBAL_SEED ^ SALT_MICRO) >>> 0)[0]
export const PATH_SEEDS = Object.freeze(Object.fromEntries(Object.entries(SALT_PATH).map(([k, v]) => [k, seedOf(v)])))

/** 2D candidate of cell (i, j) on a square lattice of spacing A: { x, y, u, v, w }. */
export function cand2(seed, A, i, j, o = {}) {
  const h = pcg3d(i, j, seed)
  o.x = (i + 0.5 + 0.6 * ((h[0] >>> 8) * U24 - 0.5)) * A
  o.y = (j + 0.5 + 0.6 * ((h[1] >>> 8) * U24 - 0.5)) * A
  o.u = (h[2] >>> 8) * U24
  const g = pcg3d(h[0], h[1], (h[2] ^ HASH_K2) >>> 0)
  o.v = (g[0] >>> 8) * U24
  o.w = (g[1] >>> 8) * U24
  o.id = (g[2] >>> 8) * U24
  return o
}

/** Visit the 3x3 candidates around (x, y). */
function around2(seed, A, x, y, cb) {
  const i0 = Math.floor(x / A)
  const j0 = Math.floor(y / A)
  const o = {}
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    cand2(seed, A, i0 + di, j0 + dj, o)
    if (cb(o) === true) return true
  }
  return false
}

/** Every candidate whose centre lies in the rect. */
export function forEachCand2(seed, A, x0, y0, x1, y1, cb) {
  const o = {}
  for (let j = Math.floor(y0 / A) - 1; j <= Math.ceil(y1 / A); j++) {
    for (let i = Math.floor(x0 / A) - 1; i <= Math.ceil(x1 / A); i++) {
      cand2(seed, A, i, j, o)
      if (o.x >= x0 && o.x < x1 && o.y >= y0 && o.y < y1) cb(o)
    }
  }
}

// ---- microvesicles: ellipsoid in the viable epidermis, centred mid-way between DEJ and SC (local stack) ----
export function vesicleProb(f) {
  return Math.min(1, f.epi.microvesiclesPerMm2 * PATH.VES_A * PATH.VES_A)
}
export function vesicleAxes(f, s) {
  const r = (f.epi.microvesicleUm / 2) * UM
  return [r, Math.min(r, 0.42 * (s.scBot - s.dej))]
}
/** True when world point (x, y, z) lies inside a microvesicle (stack s at (x, y)). */
export function inVesicle(x, y, z, f, s) {
  const p = vesicleProb(f)
  if (!(p > 0) || !(f.epi.microvesicleUm > 0)) return false
  const [r, rz] = vesicleAxes(f, s)
  const zc = 0.5 * (s.scBot + s.dej)
  return around2(PATH_SEEDS.VES, PATH.VES_A, x, y, (o) => o.u < p && ((x - o.x) / r) ** 2 + ((y - o.y) / r) ** 2 + ((z - zc) / rz) ** 2 < 1)
}

// ---- Munro microabscesses (SC) and Kogoj pustules (upper SS) ----
export const munroProb = (f) => Math.min(1, f.epi.neutroSC * PATH.MUNRO_A * PATH.MUNRO_A)
export const kogojProb = (f) => Math.min(1, f.epi.kogoj)

// ---- hyphae: segments on the boundaries between SC rows (b = 1 .. n-1) ----
export const hyphaProb = (f) => Math.min(1, f.microbes.hyphae * PATH.HYPHA_P)
/** Segment of candidate o: [ax, ay, bx, by] (mm). */
export function hyphaSegment(o) {
  const ang = o.v * Math.PI
  const hl = 0.6 * PATH.HYPHA_A
  const dx = Math.cos(ang) * hl
  const dy = Math.sin(ang) * hl
  return [o.x - dx, o.y - dy, o.x + dx, o.y + dy]
}
/** Hypha seed of SC boundary b (each boundary has its own hyphal net). */
export const hyphaSeed = (b) => pcg3d(b, PATH_SEEDS.HYPHA, 5)[0]

// ---- tumour (lesion centred on its zone's mask centre, SPEC §5.4) ----
const TUMOUR_KINDS = ['none', 'ak', 'scc', 'naevus-j', 'naevus-c', 'naevus-d', 'melanoma']
/** { kind, c: [x, y] } of the first masked zone carrying a tumour, or null. */
export function tumourOf(state) {
  for (let i = 1; i < Math.min(5, state.zones.length); i++) {
    const z = state.zones[i]
    const k = z.fields.tumour.kind
    if (k && k !== 'none' && k !== 'ak' && z.mask.c) return { kind: k, kindIndex: TUMOUR_KINDS.indexOf(k), c: [z.mask.c[0], z.mask.c[1]], zone: i }
  }
  return null
}
/** Ulceration (twin of WP2's section rule and of sdm_ulcered): inside 0.6 x ulcer x radius of a tumour zone whose
 * ulcer >= 0.5 the epidermis is lost (crust / serum on the section), so no cell is drawn above the DEJ there. Zone-level
 * values (not blended), zones 1-4 with a disc / blob mask, any tumour kind other than none. */
export function ulcered(state, x, y) {
  for (let i = 1; i < Math.min(5, state.zones.length); i++) {
    const z = state.zones[i]
    const t = z.fields.tumour
    if (!t.kind || t.kind === 'none' || !(t.ulcer > 0.5) || !(t.radiusMm > 0) || !z.mask.c) continue
    if (z.mask.kind !== 'disc' && z.mask.kind !== 'blob') continue
    if (Math.hypot(x - z.mask.c[0], y - z.mask.c[1]) / t.radiusMm < 0.6 * t.ulcer) return true
  }
  return false
}
/** Depth envelope (mm below the local surface) of nests for a tumour kind. */
export function nestEnvelope(kind, f) {
  const depth = 0.018 + f.tumour.depthMm // §4.2.6 engine rule (Breslow from the granular-layer top)
  if (kind === 'naevus-j') return [0.065, 0.11]
  if (kind === 'naevus-c') return [0.065, Math.max(0.11, f.tumour.depthMm)]
  if (kind === 'naevus-d') return [0.1, Math.max(0.12, f.tumour.depthMm)]
  if (kind === 'melanoma') return [0.065, Math.max(0.11, depth)]
  if (kind === 'scc') return [0.07, Math.max(0.1, depth)]
  return null
}
/** Nest of 3D candidate (i, j, k) (k along depth): { x, y, d, r, pearl } or null. */
export function nestAt(kind, f, c, i, j, k) {
  const env = nestEnvelope(kind, f)
  if (!env || !(f.tumour.nests > 0)) return null
  const A = PATH.NEST_A
  const h = pcg3d(i, j, (k ^ PATH_SEEDS.NEST) >>> 0)
  const x = (i + 0.5 + 0.5 * ((h[0] >>> 8) * U24 - 0.5)) * A
  const y = (j + 0.5 + 0.5 * ((h[1] >>> 8) * U24 - 0.5)) * A
  const d = (k + 0.5 + 0.5 * ((h[2] >>> 8) * U24 - 0.5)) * A
  const g = pcg3d(h[0], h[1], (h[2] ^ HASH_K2) >>> 0)
  const u = (g[0] >>> 8) * U24
  const rr = Math.hypot(x - c[0], y - c[1])
  if (rr > f.tumour.radiusMm || d < env[0] || d > env[1] || u > 0.7 * f.tumour.nests) return null
  // naevi mature with depth (smaller nests deeper); melanoma and SCC do not
  const mat = kind.startsWith('naevus') ? 1 - 0.5 * f.tumour.maturation * Math.min(1, (d - env[0]) / Math.max(0.05, env[1] - env[0])) : 1
  const r = (PATH.NEST_R_UM[0] + (PATH.NEST_R_UM[1] - PATH.NEST_R_UM[0]) * ((g[1] >>> 8) * U24)) * mat
  const pearl = kind === 'scc' && f.tumour.pearls > 0 && r > PATH.PEARL_MIN_R_UM && (g[2] >>> 8) * U24 < f.tumour.pearls
  return { x, y, d, r, pearl, id: (g[2] >>> 8) * U24 }
}
export const nestCellKind = (kind) => (kind === 'scc' ? 'atypicalKeratinocyte' : kind === 'melanoma' ? 'melanomaCell' : 'naevusCell')

// ---- infiltrate (section dots; the 3D cells come from immune-cells.js lattices) ----
export const infiltrateProb = (sum) => Math.min(1, sum)

/** Layers in which each pathology process may exist (positional rules, WP4 acceptance 3). */
export const PATH_LAYERS = Object.freeze({
  vesicle: [LAYER.SG, LAYER.SS, LAYER.SB],
  munro: [LAYER.SC],
  kogoj: [LAYER.SS],
  hypha: [LAYER.SC],
  spore: [LAYER.SC],
})

export const SUNBURN_PEAK_H = val('sunburnCellsPeakH') // used for captions/tests only
