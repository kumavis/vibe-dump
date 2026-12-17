// MOTHERBOARD TOWN, the kernel: the plan's buildings as FOOTPRINTS.
//
// The default city's Undercliff is merged static geometry (plan.statics), not
// a list of buildings. To stand a chip where each engine house stands, this
// rasterises the kernel region's raised triangles (everything above the walking
// surface except the terrace risers) onto a 0.5 m grid and flood-fills it into
// connected footprints: { x0, x1, z0, z1, cx, cz, w, d, y0, top, n, mats }.
// Deterministic (the plan is), run once at build time.
import * as THREE from 'three'

const CELL = 0.5
export function planFootprints(K, { region = 'kernel', minH = 0.15, skip = /^(cut|glow|outline)/ } = {}) {
  const { plan, regionOf, groundY } = K
  const X0 = -214
  const X1 = 214
  const Z0 = -66
  const Z1 = 124
  const NX = Math.ceil((X1 - X0) / CELL)
  const NZ = Math.ceil((Z1 - Z0) / CELL)
  const occ = new Float32Array(NX * NZ).fill(-1e9) // max y per cell
  const mats = new Map() // cell -> Set of mats (sparse)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const ctr = new THREE.Vector3()
  for (const st of plan.statics) {
    if (skip.test(st.mat)) continue
    const g = st.geometry
    const P = g.attributes.position
    const I = g.index
    const n = I ? I.count : P.count
    for (let i = 0; i + 2 < n; i += 3) {
      const ia = I ? I.getX(i) : i
      const ib = I ? I.getX(i + 1) : i + 1
      const ic = I ? I.getX(i + 2) : i + 2
      a.fromBufferAttribute(P, ia)
      b.fromBufferAttribute(P, ib)
      c.fromBufferAttribute(P, ic)
      ctr.copy(a).add(b).add(c).multiplyScalar(1 / 3)
      if (regionOf(ctr) !== region) continue
      const gy = groundY(ctr.x, ctr.z)
      const ymax = Math.max(a.y, b.y, c.y)
      if (ymax - gy < minH) continue
      const x0 = Math.min(a.x, b.x, c.x)
      const x1 = Math.max(a.x, b.x, c.x)
      const z0 = Math.min(a.z, b.z, c.z)
      const z1 = Math.max(a.z, b.z, c.z)
      if (x1 - x0 > 40 || z1 - z0 > 40) continue
      const i0 = Math.max(0, Math.floor((x0 - X0) / CELL))
      const i1 = Math.min(NX - 1, Math.floor((x1 - X0) / CELL))
      const j0 = Math.max(0, Math.floor((z0 - Z0) / CELL))
      const j1 = Math.min(NZ - 1, Math.floor((z1 - Z0) / CELL))
      for (let j = j0; j <= j1; j++)
        for (let q = i0; q <= i1; q++) {
          const k = j * NX + q
          if (ymax > occ[k]) occ[k] = ymax
          let s = mats.get(k)
          if (!s) mats.set(k, (s = new Set()))
          s.add(st.mat)
        }
    }
  }
  // flood fill, 8-connected
  const lab = new Int32Array(NX * NZ).fill(-1)
  const out = []
  const stack = []
  for (let k0 = 0; k0 < NX * NZ; k0++) {
    if (occ[k0] < -1e8 || lab[k0] >= 0) continue
    const id = out.length
    const F = { i0: 1e9, i1: -1, j0: 1e9, j1: -1, top: -1e9, n: 0, mats: new Set() }
    lab[k0] = id
    stack.push(k0)
    while (stack.length) {
      const k = stack.pop()
      const q = k % NX
      const j = (k - q) / NX
      F.i0 = Math.min(F.i0, q)
      F.i1 = Math.max(F.i1, q)
      F.j0 = Math.min(F.j0, j)
      F.j1 = Math.max(F.j1, j)
      F.top = Math.max(F.top, occ[k])
      F.n++
      for (const m of mats.get(k) || []) F.mats.add(m)
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const qq = q + di
          const jj = j + dj
          if (qq < 0 || jj < 0 || qq >= NX || jj >= NZ) continue
          const kk = jj * NX + qq
          if (occ[kk] < -1e8 || lab[kk] >= 0) continue
          lab[kk] = id
          stack.push(kk)
        }
    }
    const x0 = X0 + F.i0 * CELL
    const x1 = X0 + (F.i1 + 1) * CELL
    const z0 = Z0 + F.j0 * CELL
    const z1 = Z0 + (F.j1 + 1) * CELL
    const cx = (x0 + x1) / 2
    const cz = (z0 + z1) / 2
    const y0 = groundY(cx, cz)
    out.push({ id, x0, x1, z0, z1, cx, cz, w: x1 - x0, d: z1 - z0, y0, top: F.top, h: F.top - y0, n: F.n, fill: F.n / ((F.i1 - F.i0 + 1) * (F.j1 - F.j0 + 1)), mats: [...F.mats] })
  }
  return out
}
