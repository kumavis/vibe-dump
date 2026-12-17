// MOTHERBOARD TOWN, the Heights: reading the plan's massing (board/heights.js).
//
// The district does not re-derive the clockwork town house by house. It
// rasterises the plan's static geometry on the card into a 0.5 m height grid
// (how tall the town stands over each cell, above the walking surface), finds
// the buildings in it (connected blocks over HMIN), and hands them to the chip
// builder as rectangles, so every chip stands where a plan building stood and
// every camera keeps its skyline. The plane trees are read apart (their leaf
// and trunk tints), so they can become LED trees.
//
//   analyse(K, { keep }) -> {
//     comps: [{ id, x0, x1, z0, z1, cx, cz, area, fill, h, cells }]   buildings to replace
//     trees: [{ x, z, k, top }]                                           the plan's plane trees
//     replaced(x, y, z)   true: a plan triangle here belongs to a replaced building
//     tree(x, y, z)       true: a plan triangle here is part of a plane tree
//     hAt(x, z)           the plan's height over the ground at a point (0 in the open)
//   }
// keep: [[x0, x1, z0, z1], ...] hero boxes whose plan geometry stays (interiors
// the scenes put cameras in); nothing in them is replaced.
// Pure: the grid is a function of the plan's geometry alone.
import * as THREE from 'three'

const CELL = 0.5
const X0 = -216
const X1 = 216
const ZB = -244
const ZE = -64.25
const HMIN = 3.8 // a building stands taller than this over the ground (garden walls, sheds and railings do not)

export function analyse(K, { keep = [] } = {}) {
  const { groundY } = K
  const NX = Math.ceil((X1 - X0) / CELL)
  const NZ = Math.ceil((ZE - ZB) / CELL)
  const hTop = new Float32Array(NX * NZ)
  const treeTop = new Float32Array(NX * NZ)
  const ci = (x, z) => {
    const i = Math.floor((x - X0) / CELL)
    const j = Math.floor((z - ZB) / CELL)
    return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i
  }
  const inKeep = (x, z, m = 0) => keep.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m)
  const trunks = []
  const A = new THREE.Vector3()
  const B = new THREE.Vector3()
  const C = new THREE.Vector3()
  const N = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const col = new THREE.Color()
  const TRUNK = new THREE.Color(0x8a8270)
  for (const st of K.plan.statics) {
    if (/^cut|^cobble|^flags/.test(st.mat)) continue
    const g = st.geometry
    const P = g.attributes.position
    const Cc = g.attributes.color
    const I = g.index
    const n = I ? I.count : P.count
    const vi = (k) => (I ? I.getX(k) : k)
    for (let k = 0; k + 2 < n; k += 3) {
      const a = vi(k)
      const b = vi(k + 1)
      const c = vi(k + 2)
      A.fromBufferAttribute(P, a)
      B.fromBufferAttribute(P, b)
      C.fromBufferAttribute(P, c)
      const mz = (A.z + B.z + C.z) / 3
      if (mz > ZE || mz < ZB) continue
      const mx = (A.x + B.x + C.x) / 3
      const my = (A.y + B.y + C.y) / 3
      const gy = groundY(mx, mz)
      e1.subVectors(B, A)
      e2.subVectors(C, A)
      N.crossVectors(e1, e2)
      const l = N.length()
      if (!(l > 1e-9)) continue
      N.multiplyScalar(1 / l)
      if (N.y > 0.9 && Math.abs(my - gy) < 0.2) continue // the walking surface: the card replaces it
      // a plane tree's leaf clump or trunk (by its tint)
      let tree = false
      if (Cc) {
        col.fromBufferAttribute(Cc, a)
        if (st.mat === 'heights' && col.g > 1.25 * col.r && col.g > 1.8 * col.b && col.g < 0.3) tree = true
        else if (st.mat === 'oak' && Math.abs(col.r - TRUNK.r) + Math.abs(col.g - TRUNK.g) + Math.abs(col.b - TRUNK.b) < 0.03) {
          tree = true
          if (N.y < 0.3 && my - gy < 3) trunks.push([mx, mz])
        }
      }
      // sample the triangle at ~0.3 m and lift each cell to its height
      const n1 = Math.min(400, Math.ceil(e1.length() / 0.3))
      const n2 = Math.min(400, Math.ceil(e2.length() / 0.3))
      const arr = tree ? treeTop : hTop
      for (let u = 0; u <= n1; u++)
        for (let v = 0; v <= n2 - (u * n2) / n1; v++) {
          const fu = u / n1
          const fv = v / n2
          const x = A.x + e1.x * fu + e2.x * fv
          const z = A.z + e1.z * fu + e2.z * fv
          const y = A.y + e1.y * fu + e2.y * fv
          const q = ci(x, z)
          if (q < 0) continue
          const h = y - groundY(x, z)
          if (h > arr[q]) arr[q] = h
        }
    }
  }

  // ---------------------------------------------------------------- buildings: blocks taller than HMIN, outside the hero boxes
  const lab = new Int32Array(NX * NZ).fill(-1)
  const comps = []
  const stack = []
  for (let q0 = 0; q0 < NX * NZ; q0++) {
    if (lab[q0] >= 0 || hTop[q0] < HMIN) continue
    const i0 = q0 % NX
    const j0 = (q0 / NX) | 0
    if (inKeep(X0 + (i0 + 0.5) * CELL, ZB + (j0 + 0.5) * CELL)) continue
    const id = comps.length
    const cm = { id, i0: i0, i1: i0, j0: j0, j1: j0, cells: 0, hs: [] }
    lab[q0] = id
    stack.push(q0)
    while (stack.length) {
      const q = stack.pop()
      const i = q % NX
      const j = (q / NX) | 0
      cm.cells++
      cm.hs.push(hTop[q])
      if (i < cm.i0) cm.i0 = i
      if (i > cm.i1) cm.i1 = i
      if (j < cm.j0) cm.j0 = j
      if (j > cm.j1) cm.j1 = j
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di
        const jj = j + dj
        if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue
        const qq = jj * NX + ii
        if (lab[qq] >= 0 || hTop[qq] < HMIN) continue
        if (inKeep(X0 + (ii + 0.5) * CELL, ZB + (jj + 0.5) * CELL)) continue
        lab[qq] = id
        stack.push(qq)
      }
    }
    comps.push(cm)
  }
  const out = []
  for (const cm of comps) {
    const x0 = X0 + cm.i0 * CELL
    const x1 = X0 + (cm.i1 + 1) * CELL
    const z0 = ZB + cm.j0 * CELL
    const z1 = ZB + (cm.j1 + 1) * CELL
    const area = cm.cells * CELL * CELL
    cm.hs.sort((a, b) => a - b)
    const pct = (p) => cm.hs[Math.min(cm.hs.length - 1, Math.floor(p * cm.hs.length))]
    Object.assign(cm, { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, area, fill: area / ((x1 - x0) * (z1 - z0)), h: pct(0.6), hMax: pct(0.97) })
    delete cm.hs
    cm.keep = area < 10 && cm.hMax < 9 // street furniture (the talking clock, piers): left to the skin; tall and thin (the works chimneys) are replaced
    if (!cm.keep) out.push(cm)
  }
  const keepIds = new Set(comps.filter((c) => c.keep).map((c) => c.id))
  // the replaced mask: the replaced blocks, dilated 1.5 m (eaves, steps, porches), never into a hero box
  const rep = new Uint8Array(NX * NZ)
  const D = 3
  for (let q = 0; q < NX * NZ; q++) {
    const id = lab[q]
    if (id < 0 || keepIds.has(id)) continue
    const i = q % NX
    const j = (q / NX) | 0
    for (let dj = -D; dj <= D; dj++)
      for (let di = -D; di <= D; di++) {
        const ii = i + di
        const jj = j + dj
        if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue
        rep[jj * NX + ii] = 1
      }
  }
  // ---------------------------------------------------------------- sheds and outhouses: low blocks (1.8 m .. HMIN) clear of the buildings
  const LMIN = 2.1 // over the garden walls' copings (1.95 m), under the sheds' roofs
  const lab2 = new Int32Array(NX * NZ).fill(-1)
  const small = []
  for (let q0 = 0; q0 < NX * NZ; q0++) {
    if (lab2[q0] >= 0 || hTop[q0] < LMIN || lab[q0] >= 0) continue
    const id = small.length
    const cm = { id, i0: q0 % NX, i1: q0 % NX, j0: (q0 / NX) | 0, j1: (q0 / NX) | 0, cells: 0, hMax: 0, touch: false, keep: false }
    lab2[q0] = id
    stack.push(q0)
    while (stack.length) {
      const q = stack.pop()
      const i = q % NX
      const j = (q / NX) | 0
      cm.cells++
      cm.hMax = Math.max(cm.hMax, hTop[q])
      if (inKeep(X0 + (i + 0.5) * CELL, ZB + (j + 0.5) * CELL, 1)) cm.keep = true
      cm.i0 = Math.min(cm.i0, i)
      cm.i1 = Math.max(cm.i1, i)
      cm.j0 = Math.min(cm.j0, j)
      cm.j1 = Math.max(cm.j1, j)
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di
        const jj = j + dj
        if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue
        const qq = jj * NX + ii
        if (lab[qq] >= 0) cm.touch = true
        if (lab2[qq] >= 0 || hTop[qq] < LMIN || lab[qq] >= 0) continue
        lab2[qq] = id
        stack.push(qq)
      }
    }
    small.push(cm)
  }
  const sheds = []
  for (const cm of small) {
    const x0 = X0 + cm.i0 * CELL
    const x1 = X0 + (cm.i1 + 1) * CELL
    const z0 = ZB + cm.j0 * CELL
    const z1 = ZB + (cm.j1 + 1) * CELL
    const w = x1 - x0
    const d = z1 - z0
    const area = cm.cells * CELL * CELL
    if (cm.keep || cm.touch || area < 4 || area > 30 || Math.min(w, d) < 1.6 || Math.max(w, d) > 3.2 * Math.min(w, d) || z1 > -80) continue
    sheds.push({ x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w, d, h: cm.hMax, id: cm.id })
    for (let j = cm.j0 - 2; j <= cm.j1 + 2; j++)
      for (let i = cm.i0 - 2; i <= cm.i1 + 2; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ) rep[j * NX + i] = 1
  }
  for (let q = 0; q < NX * NZ; q++) if (rep[q] && inKeep(X0 + ((q % NX) + 0.5) * CELL, ZB + (((q / NX) | 0) + 0.5) * CELL)) rep[q] = 0

  // ---------------------------------------------------------------- trees: cluster the trunks
  const trees = []
  for (const [x, z] of trunks) {
    let t = trees.find((t) => Math.hypot(t.x - x, t.z - z) < 1.6)
    if (!t) trees.push((t = { x, z, n: 0, sx: 0, sz: 0 }))
    t.n++
    t.sx += x
    t.sz += z
  }
  for (const t of trees) {
    t.x = t.sx / t.n
    t.z = t.sz / t.n
    let top = 0
    for (let dz = -3; dz <= 3; dz += CELL) for (let dx = -3; dx <= 3; dx += CELL) top = Math.max(top, treeTop[ci(t.x + dx, t.z + dz)] || 0)
    t.top = top
    t.k = Math.max(0.6, top / 6.9)
    delete t.sx
    delete t.sz
  }
  const treeMask = (x, y, z) => {
    const q = ci(x, z)
    if (q < 0 || !treeTop[q]) return false
    const h = y - groundY(x, z)
    return h > 0.05 && h < treeTop[q] + 0.3
  }
  return {
    comps: out,
    sheds,
    trees: trees.filter((t) => !inKeep(t.x, t.z, 1)),
    replaced: (x, y, z) => {
      const q = ci(x, z)
      return q >= 0 && rep[q] === 1 && y > groundY(x, z) - 0.05
    },
    tree: (x, y, z) => !inKeep(x, z, 1) && treeMask(x, y, z),
    hAt: (x, z) => {
      const q = ci(x, z)
      return q < 0 ? 0 : hTop[q]
    },
    lab: (x, z) => {
      const q = ci(x, z)
      return q < 0 ? -1 : lab[q]
    },
  }
}
