// src/anatomy/pilo/arrector.js — WP3. Arrector pili muscles (SPEC §2.3, §2.10): one smooth-muscle strand per
// follicle, 0.6 mm long (vellus 0.35), 50 -> 20 um wide (vellus 25 -> 10), on the OBTUSE-angle (downstream, +lay)
// side, from the bulge (450 um along the axis) to the papillary dermis just beneath the basement membrane (never
// into the epidermis). The sebaceous gland sits in the angle between muscle and follicle; at its true length the
// strand runs past the gland's flank (gland and muscle are turned to opposite flanks, SPEC-ERRATA WP3-3).
// Goosebumps: the muscle shortens (apmShortening 0.25) while the follicle rotates about its orifice; the vertex
// shader moves the bulge end with the follicle (rigid weight 1) and leaves the dermal insertion in place (0, only
// lifted with the papule), so the strand shortens and thickens between them. Pure model + geometry.

import { D, VELLUS, DESIGN, COL, COL_HE, FLAG, v3, shellRadius } from './follicle.js'
import { surfaceHeight } from '../../core/layers.js'
import { glandDistance } from './sebaceous.js'
import { posePoint, THETA_MAX } from './hair-state.js'

/** Lateral turn of the APM's bulge anchor off the lay plane, opposite the gland (design, SPEC-ERRATA WP3-3). */
export const APM_SIDE_DEG = 20
/** Angle (to the horizontal) at which the strand arrives at its papillary-dermis insertion (design, QC A11). */
const ARRIVE_RAD = (35 * Math.PI) / 180
/** A 0.35 mm vellus strand stays low under its gland for longer and turns up more steeply at the end. */
const ARRIVE_VELLUS_RAD = (50 * Math.PI) / 180

const bez = (P, t) => {
  const u = 1 - t
  return [0, 1, 2].map((q) => u * u * u * P[0][q] + 3 * u * u * t * P[1][q] + 3 * u * t * t * P[2][q] + t * t * t * P[3][q])
}
const arcLen = (P, n = 40) => {
  let L = 0
  let prev = P[0]
  for (let i = 1; i <= n; i++) {
    const p = bez(P, i / n)
    L += v3.dist(p, prev)
    prev = p
  }
  return L
}

/** Points at equal arc-length spacing along a cubic Bezier. */
function resample(P, count) {
  const fine = Array.from({ length: 257 }, (_, i) => bez(P, i / 256))
  const cum = [0]
  for (let i = 1; i < fine.length; i++) cum.push(cum[i - 1] + v3.dist(fine[i], fine[i - 1]))
  const total = cum[cum.length - 1]
  const out = []
  let j = 0
  for (let i = 0; i < count; i++) {
    const s = (total * i) / (count - 1)
    while (j < cum.length - 2 && cum[j + 1] < s) j++
    const f = (s - cum[j]) / Math.max(1e-12, cum[j + 1] - cum[j])
    out.push(v3.lerp(fine[j], fine[j + 1], f))
  }
  return out
}

/**
 * apmModel(m, gland) -> { pts, radii, length, start, end, insertionDepthMm, chordDeg, clearanceMm, belowGlandMm, mid }.
 * Cubic Bezier S -> P1 -> P2 -> E. S: bulge basement membrane on the obtuse side, turned toward the flank opposite the
 * gland. P1: level with S, downstream (+lay) and toward that flank, so the strand leaves the follicle outward and
 * passes beneath and beside the gland (the gland sits in the angle between follicle and muscle, hair-pilosebaceous
 * §4) without sagging below its origin (QC A11); P2: on the arrival line (ARRIVE 35 deg) below the insertion, so the
 * strand rises into the papillary dermis. E: `apmInsertionDepthMm` below the local surface, downstream along the lay.
 * |path| = apmLengthMm exactly (bisection on how far downstream E lies); the level run and the lateral bow grow only
 * until the strand clears the gland and its follicle.
 */
export function apmModel(m, gland) {
  const len = m.vellus ? VELLUS.apmLen : D.apmLen
  const sc = len / D.apmLen
  const wBase = m.vellus ? VELLUS.apmWBase : D.apmW[0]
  const wTop = (D.apmW[1] / D.apmW[0]) * wBase
  const side = -gland.side // the flank away from the gland
  const ps = (APM_SIDE_DEG * Math.PI) / 180
  const es = v3.norm(v3.add(v3.scale(m.n, Math.cos(ps)), v3.scale(m.b, side * Math.sin(ps))))
  const S = v3.mad(m.axis(m.tBulge), es, m.orsAt(m.tBulge) + m.cts * 0.5) // anchored in the bulge basement membrane
  const lay = [m.lay[0], m.lay[1], 0]
  const flank = v3.scale(m.b, side) // b is horizontal, perpendicular to the lay
  // QC A11: the strand leaves the bulge LEVEL (P1 at the anchor's height) and rises monotonically to the papillary
  // dermis, arriving at ARRIVE_DEG; every control point lies at or above S, so the curve never sags below its origin
  // (convex hull) and is as straight as the gland in its angle allows (the chord is then set by the true depths).
  const arrive = m.vellus ? ARRIVE_VELLUS_RAD : ARRIVE_RAD
  const ca = Math.cos(arrive)
  const sa = Math.sin(arrive)
  const make = (u, h1, bow, depthIns) => {
    const ex = m.o[0] + lay[0] * u + flank[0] * bow
    const ey = m.o[1] + lay[1] * u + flank[1] * bow
    const E = [ex, ey, surfaceHeight(ex, ey) - depthIns]
    const P1 = v3.mad(v3.mad(S, lay, h1), flank, bow * 0.6)
    const h2 = Math.min(0.15 * sc, Math.max(0, (E[2] - S[2]) / sa))
    const P2 = v3.mad([E[0] - lay[0] * h2 * ca, E[1] - lay[1] * h2 * ca, E[2] - h2 * sa], flank, -bow * 0.4)
    return [S, P1, P2, E]
  }
  // side view (lay plane): the strand must pass below the gland's centre where it crosses it
  const uOf = (p) => (p[0] - m.o[0]) * lay[0] + (p[1] - m.o[1]) * lay[1]
  const ug = uOf(gland.centre)
  // the strand never runs through its own follicle: clearance of every point past the anchor from the CTS surface
  const follicleClearance = (pts, radii) => {
    let c = Infinity
    for (let k = 2; k < pts.length; k++) {
      const q = v3.sub(pts[k], m.o)
      const t = v3.dot(q, m.a)
      const r = v3.len(v3.sub(q, v3.scale(m.a, t)))
      c = Math.min(c, r - (t >= 0 ? shellRadius(m, t) : 0) - radii[k])
    }
    return c
  }
  // the insertion lies on the obtuse (downstream) side, outside the follicle: its distance from the axis plane along n
  const sideNeed = m.orsR + m.cts
  const solve = (depthIns) => {
    let h1 = 0.1 * sc
    let bow = 0.01 * sc
    let best = null
    for (let attempt = 0; attempt < 24; attempt++) {
      let lo = -0.6
      let hi = 1.2
      // too long a level run / bow for this length: no downstream end can be reached any more (keep the last feasible path)
      if (best && arcLen(make(lo, h1, bow, depthIns)) >= len) break
      for (let it = 0; it < 32; it++) {
        const mid = 0.5 * (lo + hi)
        if (arcLen(make(mid, h1, bow, depthIns)) < len) lo = mid
        else hi = mid
      }
      const P = make(0.5 * (lo + hi), h1, bow, depthIns)
      const pts = resample(P, 13)
      const radii = pts.map((_, i) => (wBase + (wTop - wBase) * (i / (pts.length - 1))) / 2)
      let clr = Infinity
      pts.forEach((p, i) => (clr = Math.min(clr, glandDistance(gland, p) - radii[i])))
      // z of the strand where it passes the gland's lay position, relative to the gland centre
      let below = Infinity
      for (let i = 0; i + 1 < pts.length; i++) {
        const u0 = uOf(pts[i])
        const u1 = uOf(pts[i + 1])
        if ((u0 - ug) * (u1 - ug) <= 0 && u1 !== u0) below = gland.centre[2] - (pts[i][2] + ((ug - u0) / (u1 - u0)) * (pts[i + 1][2] - pts[i][2]))
      }
      const fClr = follicleClearance(pts, radii)
      const endSide = v3.dot(v3.sub(pts[pts.length - 1], m.o), m.n)
      best = { P, pts, radii, clearanceMm: clr, belowGlandMm: below, follicleClearanceMm: fClr, endSideMm: endSide, depthIns }
      // the gland lies between follicle and muscle in side view (the strand passes below its centre, beside its lower
      // half on the other flank: QC A11), for vellus too (SPEC-ERRATA WP3-13: a deeper papillary insertion if needed)
      const okBelow = below === Infinity || below > 0.02 * sc
      if (clr > 0.004 && okBelow && fClr > 0.003) break
      // a longer level run keeps the strand low past the gland and away from its follicle
      if (!okBelow || fClr <= 0.003) h1 += 0.02 * sc
      if (clr <= 0.004) bow += 0.01 * sc
    }
    best.ok = best.clearanceMm > 0 && best.follicleClearanceMm > 0 && best.endSideMm >= sideNeed && best.belowGlandMm > 0.002
    return best
  }
  // terminal: DESIGN depth (0.11 mm); vellus: the shallowest papillary-dermis depth at which the 0.35 mm strand reaches
  // the obtuse side clear of its follicle (SPEC-ERRATA WP3-13)
  // (coarse 20 um steps, then the shallowest 5 um step above the first feasible one: same result, a third of the work)
  const d0 = DESIGN.apmInsertionDepthMm
  const dMax = DESIGN.apmInsertionDepthMaxMm + 1e-9
  let best = solve(d0)
  if (!best.ok) {
    let prev = d0
    for (let d = d0 + 0.02; ; d += 0.02) {
      const dc = Math.min(d, dMax)
      best = solve(dc)
      if (best.ok) {
        for (let f = prev + 0.005; f < dc - 1e-9; f += 0.005) {
          const b = solve(f)
          if (b.ok) {
            best = b
            break
          }
        }
        break
      }
      prev = dc
      if (dc >= dMax) break
    }
  }
  const { pts, radii } = best
  const S0 = pts[0]
  const E0 = pts[pts.length - 1]
  const chordDeg = (Math.atan2(E0[2] - S0[2], Math.hypot(E0[0] - S0[0], E0[1] - S0[1])) * 180) / Math.PI
  let length = 0
  for (let i = 1; i < pts.length; i++) length += v3.dist(pts[i], pts[i - 1])
  const model = {
    pts, radii, length, start: S0, end: E0, wBase, wTop, side,
    insertionDepthMm: surfaceHeight(E0[0], E0[1]) - E0[2], chordDeg, clearanceMm: best.clearanceMm, belowGlandMm: best.belowGlandMm,
    follicleClearanceMm: best.follicleClearanceMm, endSideMm: best.endSideMm,
    insertionU: uOf(E0), mid: pts[Math.floor(pts.length / 2)],
    sagMm: Math.max(0, ...pts.map((p) => S0[2] - p[2])), // how far the strand dips below its bulge origin (0)
  }
  // Dimple: how far the insertion rises with the papule (lambda; 1 - lambda of the papule height is the dimple), solved
  // so the strand shortens by apmShortening (0.25) when the hair stands up (apm 1). Monotonic: bisection.
  let lo = 0
  let hi = 1
  if (apmShortening(m, model, 0) < D.apmShortening) model.lambda = 0
  else if (apmShortening(m, model, 1) > D.apmShortening) model.lambda = 1
  else {
    for (let it = 0; it < 40; it++) {
      const mid = 0.5 * (lo + hi)
      if (apmShortening(m, model, mid) > D.apmShortening) lo = mid
      else hi = mid
    }
    model.lambda = 0.5 * (lo + hi)
  }
  model.shortening = apmShortening(m, model, model.lambda)
  return model
}

/** Fractional shortening of the strand at apm (rotation theta, papule amplitude amp) with insertion lift lambda. */
export function apmShortening(m, apm, lambda, theta = THETA_MAX, amp = 1) {
  const N = apm.pts.length
  let l = 0
  let prev = null
  for (let k = 0; k < N; k++) {
    const q = posePoint(m.f, apm.pts[k], theta, amp, { w: 1 - k / (N - 1), anchored: true, lambda })
    if (prev) l += v3.dist(q, prev)
    prev = q
  }
  return 1 - l / apm.length
}

/** Add the muscle (flag APM, rigid weight 1 at the bulge -> 0 at the insertion). */
export function addApm(acc, m, apm) {
  const N = apm.pts.length
  // aSdp.w carries the insertion lift lambda for APM vertices (no halo tint on the muscle)
  acc.tube(apm.pts, apm.radii, { seg: 6, fol: m.index, w: (i) => 1 - i / (N - 1), flag: FLAG.APM, halo: apm.lambda, col: COL.apm, he: COL_HE.apm })
}

/** Capsules along the strand (4 segments). */
export function apmCapsules(m, apm) {
  const out = []
  const idx = [0, 3, 6, 9, apm.pts.length - 1]
  for (let k = 0; k + 1 < idx.length; k++) {
    out.push({ a: apm.pts[idx[k]], b: apm.pts[idx[k + 1]], ra: apm.radii[idx[k]], rb: apm.radii[idx[k + 1]], kind: 'APM', id: `${m.id}.apm`, priority: 6 })
  }
  return out
}
