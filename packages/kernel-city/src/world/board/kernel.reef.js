// MOTHERBOARD TOWN, the kernel: THE REEF, the kernel's open board grown over.
//
// Beds of grown electronics on the open board between the halls (BOARD.md §5.3):
// a silhouette hierarchy, so the wides read as a landscape and not as noise:
//   hero coral head   tinned-wire (one in five enamelled copper) staghorn that
//                     grows branch by branch on the growth clock, its joints and
//                     tips budding status LEDs (kernel.grow.js): stalled
//                     half-grown near storage while the disk is full, flushed
//                     after the free-wave
//   sea fans          copper wire fans in a plane, cross-linked
//   tube coral        turned-pin sockets in a cluster, glow worms bobbing in
//                     and out of them
//   puffballs         solder spheres on gold pads
//   cap grove         electrolytics of mixed heights (the kernel's own parts:
//                     the life groves' lacquer bloomed)
//   sprouts, moss     LED sprouts on thin leads, 0201 moss round the bed
//   fringe beds       sprouts, moss and puffballs only
// The SLAB reef (kmem_cache) fills cube by cube on the growth clock, with
// builders on its scaffold; the dcache spire stands by the VFS.
import * as THREE from 'three'
import { G, mat, hash, lerp, smooth, compose } from './kit.js'
import { cyl16, cyl8 } from './kernel.parts.js'

const cyl6 = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0)
const ico = new THREE.IcosahedronGeometry(1, 1)
const ico0 = new THREE.IcosahedronGeometry(1, 0)
const UPV = new THREE.Vector3(0, 1, 0)
const _q = new THREE.Quaternion()
const _d = new THREE.Vector3()
// a base-anchored cylinder from a to b, radius r (static)
function seg(b, key, a, c, r) {
  _d.subVectors(c, a)
  const L = _d.length()
  _q.setFromUnitVectors(UPV, _d.multiplyScalar(1 / L))
  b.addM(key, cyl6, new THREE.Matrix4().compose(a, _q, new THREE.Vector3(r, L, r)))
}

export function buildReef(K, P, beds, GR) {
  const { life, M } = K
  const b = P.b
  const worms = [] // glow worms in the tube coral

  function fan(x, y, z, ry, s, seed) {
    const r = (q) => hash(seed * 5.13 + q * 2.17)
    P.bs.at(x, y, z, ry, () => {
      P.bs.addM('kPad', cyl8, mat(0, 0.02, 0, 0, 0, 0, 0.6 * s, 0.04, 0.6 * s))
      const tipsF = []
      const n = 7
      for (let i = 0; i < n; i++) {
        const a = -1.1 + (2.2 * i) / (n - 1) + (r(i) - 0.5) * 0.15
        const L = s * (3.2 + 1.2 * r(i + 10))
        const mid = new THREE.Vector3(Math.sin(a) * L * 0.45, L * 0.5, 0)
        const end = new THREE.Vector3(Math.sin(a) * L, Math.cos(a * 0.8) * L, 0)
        seg(P.bs, 'kCopper', new THREE.Vector3(0, 0, 0), mid, 0.07 * s)
        seg(P.bs, 'kCopper', mid, end, 0.05 * s)
        tipsF.push(mid, end)
      }
      // cross-links: the fan's mesh
      for (let i = 0; i + 2 < tipsF.length; i += 2) {
        seg(P.bs, 'kCopper', tipsF[i], tipsF[i + 2], 0.03 * s)
        seg(P.bs, 'kCopper', tipsF[i + 1], tipsF[i + 3] || tipsF[i + 1], 0.03 * s)
      }
    })
  }
  function tubes(x, y, z, n, s, seed) {
    for (let i = 0; i < n; i++) {
      const r = (q) => hash(seed * 2.9 + i * 4.1 + q)
      const a = r(1) * Math.PI * 2
      const d = Math.sqrt(r(2)) * 1.4 * s
      const tx = x + Math.cos(a) * d
      const tz = z + Math.sin(a) * d
      const h = s * (0.8 + 1.8 * r(3))
      const rr = 0.22 * s * (0.8 + 0.4 * r(4))
      P.bs.addM('kPin', cyl8, mat(tx, y + h / 2, tz, 0, 0, 0, rr, h, rr))
      P.bs.addM('hole', cyl8, mat(tx, y + h + 0.005, tz, 0, 0, 0, rr * 0.55, 0.02, rr * 0.55))
      P.bs.addM('plastic', cyl8, mat(tx, y + 0.12, tz, 0, 0, 0, rr * 1.5, 0.24, rr * 1.5))
      worms.push({ x: tx, y: y + h, z: tz, r: rr * 0.45, ph: r(5) * 6.28, w: 0.4 + 0.5 * r(6) })
    }
  }
  function puffs(x, y, z, n, s, seed) {
    for (let i = 0; i < n; i++) {
      const r = (q) => hash(seed * 1.9 + i * 6.7 + q)
      const a = r(1) * Math.PI * 2
      const d = Math.sqrt(r(2)) * 1.6 * s
      const rr = s * (0.25 + 0.45 * r(3))
      P.bs.addM('kPad', cyl8, mat(x + Math.cos(a) * d, y + 0.02, z + Math.sin(a) * d, 0, 0, 0, rr * 1.2, 0.04, rr * 1.2))
      b.addM('kSolder', ico0, mat(x + Math.cos(a) * d, y + rr * 0.8, z + Math.sin(a) * d, 0, 0, 0, rr, rr * 0.9, rr))
    }
  }
  // a capacitor grove: electrolytics of mixed heights in a clump, navy and black sleeves
  function grove(x, y, z, n, s, seed) {
    const pts = []
    for (let i = 0; i < n * 8 && pts.length < n; i++) {
      const rr = (q) => hash(seed * 0.37 + i * 3.17 + q)
      const rad = s * (0.55 + 0.6 * Math.pow(rr(1), 1.5))
      const a = rr(2) * Math.PI * 2
      const d = Math.sqrt(rr(3)) * 2.6 * s
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      if (pts.some((p) => Math.hypot(p[0] - px, p[1] - pz) < p[2] + rad + 0.35)) continue
      pts.push([px, pz, rad])
      P.ecap(px, y, pz, rad, rad * (2.2 + 2.0 * rr(4)), { sleeve: rr(5) < 0.65 ? 'kSleeve' : 'kSleeveB', lo: true })
    }
  }
  // ---------------------------------------------------------------- the beds
  // kinds: hero (a big head and its court), bed (a small head), fringe (sprouts,
  // moss and puffballs only: a low edge along a building or a path)
  beds.forEach((B, k) => {
    const { x, z } = B
    const y = K.groundY(x, z)
    const seed = 40 + k * 7
    const s = B.s ?? 1
    const r = (q) => hash(seed * 1.13 + q * 3.3)
    const owner = B.owner || 'kernel'
    if (B.fringe) {
      GR.sprouts(x, y, z, B.n || 10, 3.2 * s, { owner, seed, h: 1.1 * s, squash: B.squash ?? 0.6 })
      puffs(x + 2 * s, y, z - 1 * s, 3, 0.8 * s, seed + 4)
      GR.moss(x - 3 * s, x + 3 * s, z - 1.5 * s, z + 1.5 * s, y, 45, seed, { ring: 2.4 * s })
      return
    }
    if (B.hero) {
      GR.coral(x, y, z, 1.6 * s, seed)
      if (r(9) < 0.6) GR.coral(x - 5.5 * s, y, z - 4 * s, 0.85 * s, seed + 11)
    } else GR.coral(x + 1.5, y, z - 1, 1.0 * s, seed, { levels: 4 })
    fan(x - 4.5 * s, y, z + 2.5 * s, r(1) * 3, 0.9 * s, seed + 1)
    if (r(2) < 0.6) fan(x + 4.8 * s, y, z - 3 * s, r(3) * 3, 0.7 * s, seed + 2)
    tubes(x + 3.6 * s, y, z + 3.6 * s, 6 + Math.floor(r(4) * 4), s, seed + 3)
    puffs(x - 3.4 * s, y, z - 3.8 * s, 3 + Math.floor(r(5) * 3), s, seed + 4)
    if (r(6) < 0.7 && !B.nogrove) grove(x + 6 * s, y, z - 4 * s, 3 + Math.floor(r(8) * 3), s, seed * 13)
    GR.sprouts(x, y, z + 5.5 * s, 8 + Math.floor(r(7) * 6), 4.5 * s, { owner, seed: seed + 5, h: s, squash: 0.5 })
    GR.moss(x - 7 * s, x + 7 * s, z - 6 * s, z + 6 * s, y, 45, seed + 6, { ring: 1.4 })
  })

  // ---------------------------------------------------------------- per frame: worms bob
  const C = new THREE.Matrix4()
  const col = new THREE.Color()
  const v = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const s3 = new THREE.Vector3()
  life.onDraw((t, sys) => {
    for (const W of worms) {
      if (!life.vis(W.x, W.y, W.z, 0.6)) continue
      const st = life.stall(W.x, W.z, t, sys, W.y)
      // out, look about, back in; hidden on the alarm and when stalled
      const u = 0.5 + 0.5 * Math.sin(t * W.w + W.ph)
      const out = smooth(0.35, 0.8, u) * (1 - st) * (1 - sys.alarm)
      if (out < 0.05) continue
      C.compose(v.set(W.x + 0.05 * Math.sin(t * 2 + W.ph), W.y + out * W.r * 3.2, W.z), q.identity(), s3.set(W.r, W.r * 1.6, W.r))
      life.pools.eye.push(C, null, col.setRGB(0.2, 1.3, 0.5).multiplyScalar(0.6 + 0.4 * out))
    }
  })

  return { worms }
}

// The SLAB reef: kmem_cache's slabs, cube by cube on a grid, layer by layer
export function slabMods(nx = 4, nz = 3, layers = 5, c = 1.55) {
  const mods = []
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < nx * nz; i++) {
      const ix = i % nx
      const iz = Math.floor(i / nx)
      const k = hash(l * 31 + i * 7)
      mods.push({ x: (ix - (nx - 1) / 2) * c * 1.06, y: l * c * 1.04 + c / 2, z: (iz - (nz - 1) / 2) * c * 1.06, w: c, h: c, d: c, ry: 0, kind: k < 0.6 ? 'ceramic' : k < 0.85 ? 'body' : 'can', frame: false })
    }
  return mods
}
