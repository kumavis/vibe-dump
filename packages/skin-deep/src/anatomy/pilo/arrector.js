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

const bez = (P, t) => {
  const u = 1 - t
  return [0, 1, 2].map((q) => u * u * u * P[0][q] + 3 * u * u * t * P[1][q] + 3 * u * t * t * P[2][q] + t * t * t * P[3][q])
}
const arcLen = (P, n = 64) => {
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
 * gland. P1: out from the follicle and down, so the strand passes beneath the gland (the gland sits in the angle
 * between follicle and muscle, hair-pilosebaceous §4); P2: below the insertion, so the strand rises into the papillary
 * dermis. E: `apmInsertionDepthMm` below the local surface, downstream along the lay. |path| = apmLengthMm exactly
 * (bisection on how far downstream E lies); the dip and the lateral bow grow until the strand clears the gland.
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
  const make = (u, dip, bow, depthIns) => {
    const ex = m.o[0] + lay[0] * u + flank[0] * bow
    const ey = m.o[1] + lay[1] * u + flank[1] * bow
    const E = [ex, ey, surfaceHeight(ex, ey) - depthIns]
    const P1 = v3.mad(v3.mad(S, m.n, dip), flank, bow)
    const P2 = v3.mad(v3.add(E, [0, 0, -0.2 * sc]), flank, bow * 0.5)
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
    let dip = 0.1 * sc
    let bow = 0.01 * sc
    let best = null
    for (let attempt = 0; attempt < 24; attempt++) {
      let lo = -0.6
      let hi = 1.2
      // too much dip / bow for this length: no downstream end can be reached any more (keep the last feasible path)
      if (best && arcLen(make(lo, dip, bow, depthIns)) >= len) break
      for (let it = 0; it < 50; it++) {
        const mid = 0.5 * (lo + hi)
        if (arcLen(make(mid, dip, bow, depthIns)) < len) lo = mid
        else hi = mid
      }
      const P = make(0.5 * (lo + hi), dip, bow, depthIns)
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
      // terminal: the gland lies between follicle and muscle in side view (the strand passes below it). A 0.35 mm
      // vellus strand is too short to pass below its gland and still reach the obtuse side: it passes the gland's
      // other flank (lateral clearance only, SPEC-ERRATA WP3-13)
      const okBelow = m.vellus || below === Infinity || below > 0.02 * sc
      if (clr > 0.004 && okBelow && fClr > 0.003) break
      if (!okBelow || fClr <= 0.003) dip += 0.02 * sc
      if (clr <= 0.004) bow += 0.01 * sc
    }
    best.ok = best.clearanceMm > 0 && best.follicleClearanceMm > 0 && best.endSideMm >= sideNeed && (m.vellus || best.belowGlandMm > 0)
    return best
  }
  // terminal: DESIGN depth (0.11 mm); vellus: the shallowest papillary-dermis depth at which the 0.35 mm strand reaches
  // the obtuse side clear of its follicle (SPEC-ERRATA WP3-13)
  let best = null
  for (let dIns = DESIGN.apmInsertionDepthMm; dIns <= DESIGN.apmInsertionDepthMaxMm + 1e-9; dIns += 0.005) {
    best = solve(dIns)
    if (best.ok) break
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
