// src/core/relief.js — surface microrelief (SPEC §5.3.1), furrow nodes and the dermal-papilla lattice /
// DEJ offset (§5.3.2). Pure; re-exported by layers.js. GLSL twins in glsl/layers.glsl.js are generated from
// the RELIEF / PAPILLA constants below, so both sides use the same numbers.

import { val } from '../data/anatomy.js'
import { GLOBAL_SEED } from './contract.js'
import { SALT, pcg3d, hash01, valueNoise2 } from './rng.js'

const DEG = Math.PI / 180
const fract = (x) => x - Math.floor(x)
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Round the floor and shoulders of the crease. The quartic retains the
 * original depth, full width and integral (0.4 over one half-width). */
const furrowProfile = (d, halfWidth) => {
  const t = Math.max(0, 1 - Math.abs(d) / halfWidth)
  return t * t * t * (4 - 3 * t)
}

// §5.3.1 secondary-furrow design constants (not §2 table values): width 20 um, two extra families at a_k + 60 deg
// for k = 0, 1, value-noise mask with ~60 % coverage (threshold tuned: tools/parity.mjs asserts 0.55-0.65).
const SECONDARY_WIDTH_MM = 0.02
const SECONDARY_ROT_DEG = 60
const SECONDARY_MASK_SCALE_MM = 0.5 // one mask cell per polygon
const SECONDARY_MASK_EDGES = [0.38, 0.54]
const WARP_SCALE_MM = 1.7 // §5.3.1

function buildFamilies() {
  const angles = val('furrowFamilyAnglesDeg')
  const weights = val('furrowFamilyWeights')
  const primary = angles.map((ang, k) => {
    const a = (ang + 90) * DEG // normal to the line
    return { k, nx: Math.cos(a), ny: Math.sin(a), w: weights[k], phase: hash01(k, 0, (GLOBAL_SEED ^ SALT.FURROW_PHASE) >>> 0) }
  })
  const secondary = [0, 1].map((k) => {
    const a = (angles[k] + 90 + SECONDARY_ROT_DEG) * DEG
    return { k, nx: Math.cos(a), ny: Math.sin(a), w: 1, phase: hash01(k, 0, (GLOBAL_SEED ^ SALT.SECONDARY_PHASE) >>> 0) }
  })
  return { primary, secondary }
}
const FAM = buildFamilies()

const P_MM = val('polygonSizeMm')
const D1_MM = val('furrowPrimaryDepthUm') / 1000
const W1_MM = val('furrowPrimaryWidthUm') / 1000
const D2_MM = val('furrowSecondaryDepthUm') / 1000
const S2_MM = val('furrowSecondarySpacingMm')
const WARP_MM = val('furrowWarpMm')

// Design amplitudes in mm. A shared three-channel field gives the in-plane
// drift and the out-of-plane roll of a patch of epidermis. Sample it obliquely
// at polygon scale and again near the secondary spacing. Both the epidermis
// and the broad trough below it move together, preserving their separation.
const CROSSING_MM = 0.055
const CROSSING_EASE_MM = 0.007
// Fine relief on the plateaus, shared by surface, section and cell positions.
// Offset its axes from the coarser bands to avoid lining up the extrema.
const FINE_SCALE_MM = 0.032
const FINE_HEIGHT_MM = 0.0016
const BANDS = [
  { scale: 0.43, dx: 0.085, dz: 0.009, cos: 0.8, sin: 0.6, salt: 0x106 },
  { scale: 0.143, dx: 0.016, dz: 0.004, cos: 0.6, sin: -0.8, salt: 0x107 },
]
function drift(x, y, band) {
  const u = (band.cos * x - band.sin * y) / band.scale
  const v = (band.sin * x + band.cos * y) / band.scale
  const i = Math.floor(u), j = Math.floor(v)
  const s = GLOBAL_SEED ^ band.salt
  const a = pcg3d(i, j, s), b = pcg3d(i + 1, j, s)
  const c = pcg3d(i, j + 1, s), d = pcg3d(i + 1, j + 1, s)
  const fx = smoothstep(0, 1, u - i), fy = smoothstep(0, 1, v - j)
  function channel(k) {
    const lo = (a[k] >>> 8) * (1 - fx) + (b[k] >>> 8) * fx
    const hi = (c[k] >>> 8) * (1 - fx) + (d[k] >>> 8) * fx
    return ((1 - fy) * lo + fy * hi) / 8388608 - 1
  }
  return [channel(0), channel(1), channel(2)]
}
function displacement(x, y) {
  const a = drift(x, y, BANDS[0]), b = drift(x, y, BANDS[1])
  // Keep the boundary node population stable for the seeded follicle layout.
  const edge = 1 - smoothstep(4.2, 4.82, Math.max(Math.abs(x), Math.abs(y)))
  return [
    WARP_MM * valueNoise2(x / WARP_SCALE_MM, y / WARP_SCALE_MM, SALT.WARP_X) + edge * (BANDS[0].dx * a[0] + BANDS[1].dx * b[0]),
    WARP_MM * valueNoise2(x / WARP_SCALE_MM, y / WARP_SCALE_MM, SALT.WARP_Y) + edge * (BANDS[0].dx * a[1] + BANDS[1].dx * b[1]),
    BANDS[0].dz * a[2] + BANDS[1].dz * b[2],
  ]
}

export function warp(x, y) {
  const [wx, wy] = displacement(x, y)
  return [wx, wy]
}

function secondaryMask(x, y) {
  const v = 0.5 * (valueNoise2(x / SECONDARY_MASK_SCALE_MM, y / SECONDARY_MASK_SCALE_MM, SALT.SECONDARY_MASK) + 1)
  return smoothstep(SECONDARY_MASK_EDGES[0], SECONDARY_MASK_EDGES[1], v)
}

/** Signed relief in mm before mean subtraction. */
export function rawRelief(x, y) {
  return rawReliefPair(x, y)[0]
}

// ---------------------------------------------------------------------------------------------
// DEJ relief under the furrows (SPEC-ERRATA QC A1). A skin furrow is a fold of the whole epidermis, so the DEJ dips
// under it too, but as a broad, round-bottomed trough rather than the narrow V of the surface: the dip is 0.7 x the
// furrow depth and 2 x its width (primary: 31.5 um deep, 100 um wide), with a (1 - (d / hw)^2)^2 profile (round
// bottom, no cusp), for the primary and the secondary families. The papillary/reticular border and the dermis-fat
// border do NOT follow the surface relief (no microrelief reaches 0.2-1.3 mm). layers.js adds a
// smooth guard (MIN_VIABLE_UM) for thin-epidermis and tall-rete states.
export const DEJ_FURROW_DEPTH_FRAC = 0.7
export const DEJ_FURROW_WIDTH_MULT = 2
const HW1_DEJ_MM = 0.5 * W1_MM * DEJ_FURROW_WIDTH_MULT
const HW2_DEJ_MM = 0.5 * SECONDARY_WIDTH_MM * DEJ_FURROW_WIDTH_MULT
/** (1 - (d / hw)^2)^2 for |d| < hw: the DEJ trough cross-section (round bottom, zero slope at both ends). */
const troughProfile = (d, hw) => {
  const t = Math.max(0, 1 - (d / hw) * (d / hw))
  return t * t
}

/** [raw surface relief, raw DEJ relief] (mm, before mean subtraction), sharing the warp and the mask. */
export function rawReliefPair(x, y) {
  const [wx, wy, roll] = displacement(x, y)
  const qx = x + wx
  const qy = y + wy
  const fine = FINE_HEIGHT_MM * valueNoise2((0.96 * x + 0.28 * y) / FINE_SCALE_MM, (0.96 * y - 0.28 * x) / FINE_SCALE_MM, SALT.PLATEAU)
  let h = roll + fine
  let hd = roll + fine * 0.35
  for (const f of FAM.primary) {
    const s = (qx * f.nx + qy * f.ny) / P_MM + f.phase
    const d = (fract(s) - 0.5) * P_MM
    h -= f.w * D1_MM * furrowProfile(d, W1_MM / 2)
    hd -= f.w * D1_MM * DEJ_FURROW_DEPTH_FRAC * troughProfile(d, HW1_DEJ_MM)
  }
  const m = secondaryMask(x, y)
  if (m > 0) {
    for (const f of FAM.secondary) {
      const s = (qx * f.nx + qy * f.ny) / S2_MM + f.phase
      const d = (fract(s) - 0.5) * S2_MM
      h -= m * D2_MM * furrowProfile(d, SECONDARY_WIDTH_MM / 2)
      hd -= m * D2_MM * DEJ_FURROW_DEPTH_FRAC * troughProfile(d, HW2_DEJ_MM)
    }
  }
  // Crossing grooves share a floor. Beyond a single primary groove, ease
  // the additive depth toward a limit so triple junctions cannot punch
  // through viable epidermis. Keep the broad, rounded DEJ trough intact.
  const excess = Math.max(0, roll + fine - h - CROSSING_MM)
  return [h + excess * excess / (excess + CROSSING_EASE_MM), hd]
}

// Mean before small drift and crossing corrections. The quartic integrates to 0.4.
// The secondary mask's mean coverage is measured once on a fixed 256^2 grid (deterministic) and baked in.
function measureMaskMean() {
  let s = 0
  const n = 256
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) s += secondaryMask(-5 + (10 * (i + 0.5)) / n, -5 + (10 * (j + 0.5)) / n)
  }
  return s / (n * n)
}
export const SECONDARY_MASK_MEAN = measureMaskMean()
export const RELIEF_MEAN_MM =
  -FAM.primary.reduce((acc, f) => acc + f.w * D1_MM * 0.4 * (W1_MM / P_MM), 0) -
  FAM.secondary.length * SECONDARY_MASK_MEAN * D2_MM * 0.4 * (SECONDARY_WIDTH_MM / S2_MM)

// DEJ trough mean: integral of (1 - t^2)^2 over [-1, 1] is 16/15, so each family adds w D k (16/15) hw / spacing.
export const DEJ_RELIEF_MEAN_MM =
  -FAM.primary.reduce((acc, f) => acc + f.w * D1_MM * DEJ_FURROW_DEPTH_FRAC * (16 / 15) * (HW1_DEJ_MM / P_MM), 0) -
  FAM.secondary.length * SECONDARY_MASK_MEAN * D2_MM * DEJ_FURROW_DEPTH_FRAC * (16 / 15) * (HW2_DEJ_MM / S2_MM)

/** dejRelief(x, y) -> mm: the mean-free DEJ trough relief that dejMid follows (QC A1); mean 0 like surfaceHeight. */
export function dejRelief(x, y) {
  return rawReliefPair(x, y)[1] - DEJ_RELIEF_MEAN_MM
}

/** surfaceHeight(x, y) -> z (mm), baseline relief only, mean(z) = 0 (§5.3.1). */
export function surfaceHeight(x, y) {
  return rawRelief(x, y) - RELIEF_MEAN_MM
}

/** 0 on plateaus .. 1 at a full primary furrow depth (film pooling, §5.3.3). */
export function reliefDepthNorm(x, y) {
  return Math.min(1, Math.max(0, -rawRelief(x, y) / D1_MM))
}

/** Analytic intersections of furrow families 0/1, 0/2, 1/2 inside the block (warp applied). */
export function furrowNodes(half = 5) {
  const nodes = []
  const fams = FAM.primary
  const range = Math.ceil((half * Math.SQRT2 + 2 * WARP_MM) / P_MM) + 1
  for (let k1 = 0; k1 < 3; k1++) {
    for (let k2 = k1 + 1; k2 < 3; k2++) {
      const a = fams[k1]
      const b = fams[k2]
      const det = a.nx * b.ny - a.ny * b.nx
      for (let m1 = -range; m1 <= range; m1++) {
        const c1 = (m1 + 0.5 - a.phase) * P_MM
        for (let m2 = -range; m2 <= range; m2++) {
          const c2 = (m2 + 0.5 - b.phase) * P_MM
          const qx = (c1 * b.ny - a.ny * c2) / det
          const qy = (a.nx * c2 - c1 * b.nx) / det
          if (Math.abs(qx) > half + 0.2 || Math.abs(qy) > half + 0.2) continue
          // invert q = p + warp(p) by fixed-point iteration (warp is small and smooth)
          let px = qx
          let py = qy
          for (let it = 0; it < 48; it++) {
            const [wx, wy] = warp(px, py)
            const ex = qx - (px + wx), ey = qy - (py + wy)
            if (Math.max(Math.abs(ex), Math.abs(ey)) < 1e-10) break
            px += 0.85 * ex
            py += 0.85 * ey
          }
          if (Math.abs(px) <= half && Math.abs(py) <= half) nodes.push({ x: px, y: py, families: [k1, k2] })
        }
      }
    }
  }
  return nodes
}

// ---------------------------------------------------------------------------------------------
// Dermal papilla lattice (§5.3.2): jittered hex lattice, spacing papillaSpacingUm, jitter papillaJitter * a.

const A_MM = val('papillaSpacingUm') / 1000
const ROW_MM = (A_MM * Math.sqrt(3)) / 2
const JITTER = val('papillaJitter')
const LOOP_FRACTION = val('capillaryLoopsPerMm2') / val('papillaDensityPerMm2') // 86 % (§2.0)
const PAPILLA_SEED = (GLOBAL_SEED ^ SALT.PAPILLA) >>> 0

/** Centre and loop flag of lattice papilla (i, j). */
export function papillaCell(i, j) {
  const h = pcg3d(i, j, PAPILLA_SEED)
  const jx = ((h[0] >>> 8) / 16777216 - 0.5) * JITTER * A_MM
  const jy = ((h[1] >>> 8) / 16777216 - 0.5) * JITTER * A_MM
  return {
    i, j,
    x: i * A_MM + j * 0.5 * A_MM + jx,
    y: j * ROW_MM + jy,
    hasLoop: (h[2] >>> 8) / 16777216 < LOOP_FRACTION,
  }
}

/** Nearest papilla centre to (x, y) with a 9-tap search: { i, j, x, y, dist, hasLoop }. */
export function nearestPapilla(x, y) {
  const j0 = Math.round(y / ROW_MM)
  const i0 = Math.round(x / A_MM - 0.5 * j0)
  let best = null
  let bestD2 = Infinity
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const c = papillaCell(i0 + di, j0 + dj)
      const d2 = (c.x - x) ** 2 + (c.y - y) ** 2
      if (d2 < bestD2) {
        bestD2 = d2
        best = c
      }
    }
  }
  best.dist = Math.sqrt(bestD2)
  return best
}

/** Effective half amplitude (um). A = halfAmpUm * (1 - flatten) (§5.3.2), guarded so the rete never reaches the
 * papillary/reticular border and papilla tips never reach the stratum corneum (>= 10 um, design guard; no §4
 * keyframe reaches it: psoriasis week 8 has A 125 um vs viable 150 um and papillary 150 um). */
export function dejAmplitudeUm(f) {
  const A = f.dej.halfAmpUm * (1 - f.dej.flatten)
  return Math.max(0, Math.min(A, f.epi.viableUm - 10, f.dermis.papillaryUm - 10))
}

/** Smooth-min blend radius of the papilla distance field (QC A1): the plain nearest-centre distance has a crease on
 * every Voronoi edge, which drew each rete bottom as a V. A polynomial smooth min over the 9 taps (in tap order
 * dj, di = -1..1, as the GLSL twin) rounds those creases; it changes nothing within K of the nearest centre's
 * neighbours' bisector only, so papilla tips (neighbours >= ~90 um away) keep their exact distance 0. */
export const PAPILLA_SMIN_MM = 0.35 * A_MM
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
/** [smoothed, nearest] distance (mm) to the papilla lattice (smoothed <= nearest). */
export function papillaDists(x, y) {
  const j0 = Math.round(y / ROW_MM)
  const i0 = Math.round(x / A_MM - 0.5 * j0)
  let d = 1e9
  let n = 1e9
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const c = papillaCell(i0 + di, j0 + dj)
      const e = Math.sqrt((c.x - x) ** 2 + (c.y - y) ** 2)
      d = smin(d, e, PAPILLA_SMIN_MM)
      n = Math.min(n, e)
    }
  }
  return [d, n]
}
/** Smoothed distance (mm) to the papilla lattice (<= the nearest-centre distance). */
export const papillaSmoothDist = (x, y) => papillaDists(x, y)[0]

/**
 * DEJ papilla profile (QC A1 + F4; replaces the §5.3.2 single smoothstep, whose flat r < r0 - w plateau clipped every
 * papilla top flat and whose Voronoi crease made V-shaped rete). offset = A (1 - 2 S), r = distance / (0.55 a),
 * clamped to 1 (the dome shape uses the smoothed distance rs, the club shape the nearest-centre distance rn: smoothing
 * would narrow the club's rete along every Voronoi edge into a point). Two shapes, both with an area-mean offset of 0 on the jittered lattice (so the mean
 * epidermis stays 75 um; parity asserts |mean| < 0.5 um at every regularity) and S(0) = 0 (tip +A), S(1) = 1 (rete -A):
 *  - low regularity (normal, irregular): S = a u + (3 - 2a) u^2 + (a - 2) u^3, u = r^2: a rounded dome (paraboloid at
 *    the tip, no plateau) and round-bottomed rete; a fitted for mean 0.
 *  - high regularity (psoriasiform): S = (1 - b) smoothstep(r0 - w, r0 + w, r) + b smoothstep(0, hB, r): papillae of
 *    near-constant width with a domed, rounded apex and rete of near-constant width with a flat, round-cornered
 *    (club) bottom; r0 fitted for mean 0. A height field cannot overhang, so a truly bulbous club is not drawable.
 * The two are blended by smoothstep(0.3, 1, regularity): the baseline (0.3) is the dome shape exactly.
 */
export const DEJ_PROFILE = Object.freeze({ a: 1.0556, r0: 0.7116, w: 0.1, b: 0.2, hB: 0.9, regLo: 0.3, regHi: 1 })

/** S for regularity reg from the normalised smoothed (rs) and nearest (rn) distances (see DEJ_PROFILE). */
export function papillaProfileS(rs, rn, reg) {
  const P = DEJ_PROFILE
  const u = rs * rs
  const lo = P.a * u + (3 - 2 * P.a) * u * u + (P.a - 2) * u * u * u
  const hi = (1 - P.b) * smoothstep(P.r0 - P.w, P.r0 + P.w, rn) + P.b * smoothstep(0, P.hB, rn)
  return lo + (hi - lo) * smoothstep(P.regLo, P.regHi, reg)
}

/** dejOffsetUm(x, y, f): +up offset (um) from the DEJ midline: +A at a papilla tip, -A in the rete (§5.3.2, QC A1). */
export function dejOffsetUm(x, y, f) {
  const [ds, dn] = papillaDists(x, y)
  const rs = Math.min(1, ds / (0.55 * A_MM))
  const rn = Math.min(1, dn / (0.55 * A_MM))
  return dejAmplitudeUm(f) * (1 - 2 * papillaProfileS(rs, rn, f.dej.regularity))
}

/** Constants the GLSL generator inlines (single source with the JS above). */
export const RELIEF = Object.freeze({
  P_MM, D1_MM, W1_MM, D2_MM, S2_MM, WARP_MM, WARP_SCALE_MM, BANDS, CROSSING_MM, CROSSING_EASE_MM,
  FINE_HEIGHT_MM, FINE_SCALE_MM,
  SECONDARY_WIDTH_MM, SECONDARY_MASK_SCALE_MM, SECONDARY_MASK_EDGES,
  primary: FAM.primary, secondary: FAM.secondary,
  MEAN_MM: RELIEF_MEAN_MM,
  DEJ_DEPTH_FRAC: DEJ_FURROW_DEPTH_FRAC, HW1_DEJ_MM, HW2_DEJ_MM, DEJ_MEAN_MM: DEJ_RELIEF_MEAN_MM,
})
export const PAPILLA = Object.freeze({ A_MM, ROW_MM, JITTER, LOOP_FRACTION, SEED: PAPILLA_SEED, SMIN_MM: PAPILLA_SMIN_MM, PROFILE: DEJ_PROFILE })
