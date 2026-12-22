// src/anatomy/pilo/palisade.js — WP3. Lanceolate nerve-ending palisades (SPEC §2.3 palisadeEndingsPerFollicle 20,
// §2.10 "isthmus 0.15-0.30"): one palisade per follicle around the isthmus, just below the sebaceous duct —
// 20 longitudinal endings parallel to the axis inside the connective tissue sheath, wrapped by circumferential
// fibres outside them, fed by one parent axon. Labelled "lanceolate endings" (the fibre classes are mouse data).
// Axon terminals are drawn at their true diameter (ienfDiameterUm) and kept visible by the §1.2 minimum-coverage
// line rule (core/lod.js minCoverageLine), never thickened. Pure model + geometry.

import { D, DESIGN, COL, COL_HE, v3, rand01, shellRadius, samples } from './follicle.js'

/** palisadeModel(m) -> { endings: [[p...]], rings: [[p...]], feeder: [p...], t0, t1, r, centre } */
export function palisadeModel(m) {
  const t0 = m.tDuct + 0.02
  const t1 = m.tBulge - 0.005
  const N = D.palisadeN
  const endings = []
  for (let j = 0; j < N; j++) {
    const ph = ((j + 0.35 * (rand01(m.f.seed, 40 + j) - 0.5)) / N) * 2 * Math.PI
    const e = v3.add(v3.scale(m.n, Math.cos(ph)), v3.scale(m.b, Math.sin(ph)))
    const ts = samples(t0 + 0.01 * rand01(m.f.seed, 60 + j), t1 - 0.01 * rand01(m.f.seed, 80 + j), 0.2)
    endings.push(ts.map((t) => v3.mad(m.axis(t), e, m.orsAt(t) + m.cts * DESIGN.palisadeRadiusFrac)))
  }
  // circumferential fibres outside the endings
  const rings = []
  for (const tr of [t0 + 0.035, t1 - 0.045]) {
    const R = shellRadius(m, tr) + 0.003 * m.k
    const ring = []
    for (let j = 0; j <= 12; j++) {
      const ph = (j / 12) * 2 * Math.PI
      ring.push(v3.mad(m.axis(tr), v3.add(v3.scale(m.n, Math.cos(ph)), v3.scale(m.b, Math.sin(ph))), R))
    }
    rings.push(ring)
  }
  // one parent axon leaving the lower ring toward the dermal nerve plexus (upstream side, away from the APM)
  const tf = t1 - 0.045
  const p0 = v3.mad(m.axis(tf), v3.scale(m.n, -1), shellRadius(m, tf) + 0.003 * m.k)
  const feeder = [p0, v3.add(p0, [-m.lay[0] * 0.05, -m.lay[1] * 0.05, -0.06]), v3.add(p0, [-m.lay[0] * 0.08, -m.lay[1] * 0.08, -0.16])]
  const R = shellRadius(m, (t0 + t1) / 2) + 0.005 * m.k
  // label anchor: on the palisade's shell on the upstream side (-n, where the parent axon leaves). (LM) it was on the
  // +n side, the side of the arrector pili: side-on (tour stop 6) the pin stood on the muscle strand just above the bulge
  return { endings, rings, feeder, t0, t1, r: R, centre: v3.mad(m.axis((t0 + t1) / 2), m.n, -R) }
}

/** Add all fibres to the palisade accumulator (thin tubes with aLineCenter for the min-coverage rule). */
export function addPalisade(acc, m, p) {
  const r = D.nerveFibre / 2
  const opts = { seg: 3, fol: m.index, col: COL.nerve, he: COL_HE.nerve }
  for (const e of p.endings) acc.tube(e, e.map(() => r), { ...opts, caps: false })
  for (const ring of p.rings) acc.tube(ring, ring.map(() => r), { ...opts, caps: false })
  acc.tube(p.feeder, p.feeder.map(() => r), opts)
}

/** One capsule: the ring band just outside the isthmus sheath (inner follicle capsules have higher priority). */
export function palisadeCapsules(m, p) {
  return [{ a: m.axis(p.t0), b: m.axis(p.t1), ra: p.r, rb: p.r, kind: 'PALISADE', id: `${m.id}.palisade`, priority: 4 }]
}
