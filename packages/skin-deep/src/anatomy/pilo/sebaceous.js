// src/anatomy/pilo/sebaceous.js — WP3. Sebaceous glands (SPEC §2.3, §2.10): one small forearm-sized gland per
// follicle (220 x 140 um, 3 lobules; vellus 120 x 80 um, 2 lobules), on the downstream (+lay, obtuse-angle) side,
// its duct opening into the canal 250 um along the axis (0.143 mm deep), lying in the angle between the follicle
// and the arrector pili. Sebocytes themselves are WP4 brick content (anchors `Fxx.sebaceous`).
// Pure model + geometry (Node-importable).

import { D, VELLUS, COL, COL_HE, v3, rand01 } from './follicle.js'

/** Lateral turn of the gland off the lay plane (design, SPEC-ERRATA WP3-3). */
export const GLAND_SIDE_DEG = 32
/** Flank (+1 / -1 along b) the gland is turned toward; the APM passes the other flank. */
export const sideOf = (m) => (rand01(m.f.seed, 5) < 0.5 ? -1 : 1)

/**
 * sebaceousModel(m) -> { duct: [p0, p1], ductR, centre, axes: [e0, e1, e2], size: [L, W], lobules: [{ c, r: [r0, r1, r2] }] }
 * Long axis parallel to the follicle (the gland hangs along it), short axes n (away from the follicle) and b.
 */
export function sebaceousModel(m) {
  const [L, W] = m.vellus ? VELLUS.sebSize : D.sebSize
  const nLob = m.vellus ? VELLUS.sebLobules : D.sebLobules
  const sizeK = L / D.sebSize[0]
  const ductLen = D.ductLen * sizeK // a vellus gland's duct scales with the gland (SPEC-ERRATA WP3-1)
  const lumen = m.lumenAt(m.tDuct)
  // The gland lies on the obtuse (downstream) side, turned GLAND_SIDE_DEG toward one flank (side +-1 by hash) so the
  // arrector pili can run past its other flank from the bulge to the papillary dermis at its true 0.6 mm length
  // (SPEC-ERRATA WP3-3). In side view it sits in the angle between follicle and muscle.
  const side = sideOf(m)
  const ps = (GLAND_SIDE_DEG * Math.PI) / 180
  const eg = v3.norm(v3.add(v3.scale(m.n, Math.cos(ps)), v3.scale(m.b, side * Math.sin(ps))))
  const e2 = v3.norm(v3.cross(m.a, eg))
  // duct: from the canal wall at the infundibulum / isthmus junction outward (and slightly down) to the gland
  const p0 = v3.mad(m.axis(m.tDuct), eg, lumen)
  const p1 = v3.mad(v3.mad(m.axis(m.tDuct), m.a, ductLen * 0.3), eg, lumen + ductLen * 0.95)
  const ductR = W * 0.2
  // gland envelope: L along the axis, W across; its upper pole lies above the duct level
  const dn = lumen + ductLen * 0.95 + (W / 2) * 0.9
  const centre = v3.mad(m.axis(m.tDuct + L * 0.12), eg, dn)
  const axes = [m.a, eg, e2]
  const lobules = []
  const seed = m.f.seed
  for (let i = 0; i < nLob; i++) {
    // rounded acini clustered along the duct (grape-like, not a stack of discs): overlapping near-spherical lobules,
    // the whole cluster L x W (§2.3)
    const along = (-L / 2 + L / (2 * nLob) + (i * L) / nLob) * 0.86
    const jb = (rand01(seed, 10 + i) - 0.5) * W * 0.3
    const jn = (rand01(seed, 20 + i) - 0.5) * W * 0.12
    const c = v3.add(v3.add(v3.mad(centre, m.a, along), v3.scale(eg, jn)), v3.scale(e2, jb))
    const r = [(L / (2 * nLob)) * 1.35, (W / 2) * 0.82, (W / 2) * (0.72 + 0.14 * rand01(seed, 30 + i))]
    lobules.push({ c, r })
  }
  return { duct: [p0, p1], ductR, centre, axes, size: [L, W], lobules, ductLen, side, dir: eg }
}

/** Add lobules + duct to the opaque L1 accumulator. */
export function addSebaceous(acc, m, s) {
  const fol = m.index
  const seg = m.vellus ? 8 : 10
  for (const lob of s.lobules) {
    acc.ellipsoid(lob.c, s.axes[0], s.axes[1], s.axes[2], lob.r[0], lob.r[1], lob.r[2], { seg, rings: m.vellus ? 6 : 7, fol, col: COL.sebaceous, he: COL_HE.sebaceous })
  }
  // duct: short, lined by keratinising squamous epithelium (epithelium colour), into the upper lobule
  const pIn = s.lobules[0].c
  acc.tube([s.duct[0], s.duct[1], v3.lerp(s.duct[1], pIn, 0.5)], [s.ductR * 0.8, s.ductR, s.ductR], { seg: 8, fol, col: COL.epithelium, he: COL_HE.epithelium })
}

/** Capsules: one per lobule (long axis), one for the duct. */
export function sebaceousCapsules(m, s) {
  const out = s.lobules.map((lob, i) => {
    const r = Math.min(lob.r[1], lob.r[2])
    const h = Math.max(0, lob.r[0] - r)
    return { a: v3.mad(lob.c, s.axes[0], -h), b: v3.mad(lob.c, s.axes[0], h), ra: r, rb: r, kind: 'SEBACEOUS', id: `${m.id}.sebaceous`, priority: 7 }
  })
  out.push({ a: s.duct[0], b: s.duct[1], ra: s.ductR, rb: s.ductR, kind: 'SEBACEOUS_DUCT', id: `${m.id}.duct`, priority: 8 })
  return out
}

/** Signed distance (approximate, mm) from p to the gland (union of lobule ellipsoids). */
export function glandDistance(s, p) {
  let d = Infinity
  for (const lob of s.lobules) {
    const q = v3.sub(p, lob.c)
    const x = v3.dot(q, s.axes[0]) / lob.r[0]
    const y = v3.dot(q, s.axes[1]) / lob.r[1]
    const z = v3.dot(q, s.axes[2]) / lob.r[2]
    const k = Math.hypot(x, y, z)
    d = Math.min(d, (k - 1) * Math.min(lob.r[0], lob.r[1], lob.r[2]))
  }
  return d
}
