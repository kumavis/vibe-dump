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
/** max(0, 1 - |d| / halfWidth)^1.5: furrow cross-section profile (§5.3.1). */
const furrowProfile = (d, halfWidth) => {
  const t = Math.max(0, 1 - Math.abs(d) / halfWidth)
  return t * Math.sqrt(t)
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

/** Low-frequency warp (§5.3.1): furrowWarpMm * valueNoise2(x / 1.7, y / 1.7), two components. */
export function warp(x, y) {
  return [
    WARP_MM * valueNoise2(x / WARP_SCALE_MM, y / WARP_SCALE_MM, SALT.WARP_X),
    WARP_MM * valueNoise2(x / WARP_SCALE_MM, y / WARP_SCALE_MM, SALT.WARP_Y),
  ]
}

function secondaryMask(x, y) {
  const v = 0.5 * (valueNoise2(x / SECONDARY_MASK_SCALE_MM, y / SECONDARY_MASK_SCALE_MM, SALT.SECONDARY_MASK) + 1)
  return smoothstep(SECONDARY_MASK_EDGES[0], SECONDARY_MASK_EDGES[1], v)
}

/** Relief before mean subtraction (mm, <= 0): 0 on plateaus, negative in furrows. */
export function rawRelief(x, y) {
  const [wx, wy] = warp(x, y)
  const qx = x + wx
  const qy = y + wy
  let h = 0
  for (const f of FAM.primary) {
    const s = (qx * f.nx + qy * f.ny) / P_MM + f.phase
    const d = (fract(s) - 0.5) * P_MM
    h -= f.w * D1_MM * furrowProfile(d, W1_MM / 2)
  }
  const m = secondaryMask(x, y)
  if (m > 0) {
    for (const f of FAM.secondary) {
      const s = (qx * f.nx + qy * f.ny) / S2_MM + f.phase
      const d = (fract(s) - 0.5) * S2_MM
      h -= m * D2_MM * furrowProfile(d, SECONDARY_WIDTH_MM / 2)
    }
  }
  return h
}

// Analytic mean: each family contributes w * D * (W / spacing) * integral_0^1 (1-t)^1.5 dt = w D W / spacing * 0.4.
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
          for (let it = 0; it < 8; it++) {
            const [wx, wy] = warp(px, py)
            px = qx - wx
            py = qy - wy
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

/** Centre r0 of the papilla-wall smoothstep. §5.3.2 writes 0.55, which leaves only ~1/3 of each lattice cell
 * above the midline, so the area-mean DEJ sits ~5.6 um below dejMid and the mean epidermis comes out ~81 um
 * instead of the measured 75 um (§2.1 "mean over undulating DEJ", §2.0 papilla row). r0 is chosen so the mean
 * offset is ~0 for every regularity (fitted on the jittered lattice; parity asserts |mean| < 0.5 um); tips (+A)
 * and rete (-A) are unchanged (SPEC-ERRATA RV-1). */
export const DEJ_R0 = Object.freeze([0.66, 0.676]) // [regularity 0, regularity 1]
export const dejR0 = (regularity) => DEJ_R0[0] + (DEJ_R0[1] - DEJ_R0[0]) * regularity

/** dejOffsetUm(x, y, f): +up offset (um) from the DEJ midline: +A at a papilla tip, -A in the rete (§5.3.2). */
export function dejOffsetUm(x, y, f) {
  const r = Math.min(1, nearestPapilla(x, y).dist / (0.55 * A_MM))
  const A = dejAmplitudeUm(f)
  const w = 0.45 + (0.08 - 0.45) * f.dej.regularity
  const r0 = dejR0(f.dej.regularity)
  return A * (1 - 2 * smoothstep(r0 - w, r0 + w, r))
}

/** Constants the GLSL generator inlines (single source with the JS above). */
export const RELIEF = Object.freeze({
  P_MM, D1_MM, W1_MM, D2_MM, S2_MM, WARP_MM, WARP_SCALE_MM,
  SECONDARY_WIDTH_MM, SECONDARY_MASK_SCALE_MM, SECONDARY_MASK_EDGES,
  primary: FAM.primary, secondary: FAM.secondary,
  MEAN_MM: RELIEF_MEAN_MM,
})
export const PAPILLA = Object.freeze({ A_MM, ROW_MM, JITTER, LOOP_FRACTION, SEED: PAPILLA_SEED, R0: DEJ_R0 })
