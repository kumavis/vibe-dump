// MOTHERBOARD TOWN, the film city: FILESYSTEM ROW's big parts (helpers for board/yard.js).
//
// The plan's Victorian filesystem buildings, taken over by the yard (the
// kernel pass leaves x < -165 alone):
//
//   ext4 Hall   a flat-lidded QFP controller (24 x 9.8 m) on gull-wing leads all
//               round, "ext4" laser-marked on its lid; its windows are LED bar
//               graphs reading the disk's fill (amber; the top segment, the
//               root reserve, burns red while the disk is full and goes out
//               when the space is freed). The orphan list clipboard (the
//               plan's, mirrored) still hangs right of its door. QFN bracket
//               fungus grows up its front and east faces: shelves with tin
//               thermal pads and pin rows, a size step to each cluster.
//   FREE BLOCKS the plan's shelves east of the hall, as a card rack: four FR4
//               shelves on gold standoffs holding flash blocks, emptied as the
//               disk fills, restocked one by one when the space comes back
//   XFS         a long TSOP (allocation groups silked on its lid)
//   btrfs       the copy-on-write tree: a gold header-pin trunk, three small
//               cards on its branches, each carrying the same SOIC (the copies)
//
//   DROP                       the plan statics these replace (boxes: x0 x1 z0 z1)
//   buildHall(K, o)            statics into o.b (the yard's build); returns
//                              { draw(t, sys, life, lf) } for the yard's life pass
//   usage(t, sys, ta)          0..1 the disk's fill (0.72 -> 0.96 with the
//                              pressure; 0.64 once the free-wave reaches ta)
//
// Determinism: every scatter is hash(); everything drawn is a function of
// (t, sys) and the yard's local free clock.
import * as THREE from 'three'
import { G, mat, hash, lin, clamp01, smooth, compose, RED, GEO } from './kit.js'

const U = (K) => K.Y.upper
// the hall's body (the plan's ext4 Hall footprint, a touch inside it)
export const HALL = { x0: -195.0, x1: -171.0, z0: -44.0, z1: -34.2, h: 5.0, base: 0.5, yp: 1.5 }
export const SHELF = { x: -168.5, z0: -43.5, z1: -34.5 }
export const XFS = { x: -205, z: -12, w: 7.6, len: 26, h: 2.6 }
export const BTRFS = { x: -204, z: 10 }
// plan statics to drop (beyond the yard's core)
export const DROP = [
  [-196.4, -169.9, -45.3, -33.5],
  [-169.9, -166.7, -44.5, -33.5],
  [-210.8, -199.6, -27.2, 3.2],
  [-208.9, -199.3, 7.4, 12.6],
]
export const inDrop = (c) => DROP.some(([x0, x1, z0, z1]) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1)

// the disk's fill: rising across the cold open, full in the crisis, down to
// 64 of 100 once the free-wave reaches this spot (ta: the yard's local clock)
export function usage(t, sys, ta) {
  const u = 0.72 + 0.24 * sys.pressure
  return u + (0.64 - u) * smooth(ta, ta + 1.6, t)
}

const box = (w, h, d, x, y, z, ry = 0) => G.box.clone().applyMatrix4(mat(x, y, z, ry, 0, 0, w, h, d))
// the moulding's draft, in metres per metre off the parting line yp
function draftAbs(g, yp, k) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const d = k * Math.abs(p.getY(i) - yp)
    p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * d)
    p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * d)
  }
  p.needsUpdate = true
  return g
}
// a gull-wing lead leaving a face: o = outward unit (ox, oz), at (x, z) on the face, lead y yl
function gullWing(b, x, z, ox, oz, y0, yl, out = 1.0, w = 0.34) {
  const ry = Math.atan2(-oz, ox)
  const at = (d, y, L, h) => b.addM('tin', G.box, mat(x + ox * d, y0 + y, z + oz * d, ry, 0, 0, L, h, w))
  at(0.2, yl, 0.4, 0.12)
  at(0.42, yl / 2, 0.12, yl)
  at(0.42 + out / 2, 0.05, out, 0.1)
  b.addM('gold', G.box, mat(x + ox * (0.5 + out / 2), y0 + 0.02, z + oz * (0.5 + out / 2), ry, 0, 0, out + 0.5, 0.04, w + 0.24))
}

export function buildHall(K, { b, laser, silk, BLOB }) {
  const U15 = U(K)
  const H = HALL
  const cx = (H.x0 + H.x1) / 2
  const cz = (H.z0 + H.z1) / 2
  const W = H.x1 - H.x0
  const D = H.z1 - H.z0
  const yb = U15 + H.base
  const yp = U15 + H.yp
  const DR = 0.035
  // ---- ext4: the QFP body with its draft and parting line
  {
    const g = G.rbox(W, H.h, D, 0.3).applyMatrix4(mat(0, yb + H.h / 2, 0))
    draftAbs(g, yp, DR)
    b.addM('epoxy', g, mat(cx, 0, cz))
    b.box('epoxyMid', cx, yp, cz, W + 0.05, 0.1, D + 0.05)
    // a black stand-off under it (the body floats on its leads)
    b.box('epoxyMid', cx, U15 + H.base / 2, cz, W - 1.2, H.base, D - 1.2)
  }
  const top = yb + H.h
  const inset = DR * (top - yp)
  // the lid: pin-1 dimple, two ejector marks, the laser marking
  b.addM('epoxyMid', G.cyl(24), mat(H.x0 + 1.4, top + 0.002, H.z1 - 1.4, 0, 0, 0, 0.55, 0.01, 0.55))
  for (const [ex, ez] of [[-7.5, -2.4], [7.5, -2.4]]) b.addM('epoxyMid', G.cyl(24), mat(cx + ex, top + 0.002, cz + ez, 0, 0, 0, 1.1, 0.008, 1.1))
  laser(b, 'ext4', 3.0, cx - 3.5, top + 0.01, cz + 0.6, 'up')
  laser(b, 'EXT4-NVME0N1P2  ·  JOURNALLED  ·  4096 B BLOCKS', 0.62, cx + 1.5, top + 0.01, cz + 3.0, 'up')
  laser(b, 'INODES 6.5M  ·  BLOCKS 26.2M  ·  2026-11', 0.5, cx + 1.5, top + 0.01, cz - 2.6, 'up')
  // the name on its front, over the door
  laser(b, 'ext4', 1.0, cx, top - 0.85, H.z1 - DR * (top - 0.85 - yp) + 0.02, 'wall', 0, -DR)
  // ---- leads all round (none at the door bay)
  const yl = H.yp - 0.1
  const DOORX = -183
  for (let x = H.x0 + 0.8; x <= H.x1 - 0.7; x += 1.0) {
    if (Math.abs(x - DOORX) > 1.9) gullWing(b, x, H.z1, 0, 1, U15, yl)
    gullWing(b, x, H.z0, 0, -1, U15, yl)
  }
  for (let z = H.z0 + 0.9; z <= H.z1 - 0.8; z += 1.0) {
    gullWing(b, H.x0, z, -1, 0, U15, yl)
    gullWing(b, H.x1, z, 1, 0, U15, yl)
  }
  // ---- the door: a gold frame and a nickel leaf
  {
    const zf = H.z1 + 0.03
    b.box('nickelBrushed', DOORX, yb + 1.8, zf - 0.02, 2.3, 3.6, 0.06)
    for (const s of [-1, 1]) b.box('gold', DOORX + s * 1.22, yb + 1.85, zf + 0.04, 0.14, 3.7, 0.12)
    b.box('gold', DOORX, yb + 3.72, zf + 0.04, 2.6, 0.14, 0.12)
    b.box('gold', DOORX, U15 + 0.03, zf + 0.9, 2.8, 0.06, 1.8)
    b.addM('gold', BLOB, mat(DOORX + 0.8, yb + 1.7, zf + 0.06, 0, 0, 0, 0.07, 0.07, 0.07))
    // the clipboard's bracket (the orphan list hangs at x -179.6, 2.4 m up)
    b.box('gold', -179.6, U15 + 3.2, H.z1 + 0.04, 0.1, 0.1, 0.2)
  }
  // ---- the LED bar graphs: recesses with gold frames (segments drawn live)
  const BARS = []
  const SEG = 8
  const segH = 0.34
  const segGap = 0.07
  const by0 = yb + 1.45
  const barX = [-193.0, -191.2, -189.4, -187.6, -176.6, -174.8]
  const fz = (y) => H.z1 - DR * Math.abs(y - yp)
  for (const x of barX) {
    const hh = SEG * (segH + segGap) + 0.12
    const yc = by0 + hh / 2 - 0.06
    b.addM('maskK', G.box, mat(x, yc, fz(yc) + 0.01, 0, -DR, 0, 1.3, hh, 0.04))
    for (const s of [-1, 1]) b.addM('gold', G.box, mat(x + s * 0.68, yc, fz(yc) + 0.04, 0, -DR, 0, 0.06, hh + 0.1, 0.06))
    b.box('gold', x, by0 - 0.09, fz(by0 - 0.09) + 0.04, 1.42, 0.06, 0.06)
    b.box('gold', x, by0 + hh - 0.03, fz(by0 + hh - 0.03) + 0.04, 1.42, 0.06, 0.06)
    BARS.push({ x, seed: hash(x * 3.7) })
  }
  silk(b, 'BLOCK GROUPS  ·  USED', 0.3, -190.3, by0 - 0.33, fz(by0 - 0.33) + 0.03, 'wall')
  silk(b, 'USED', 0.3, -175.7, by0 - 0.33, fz(by0 - 0.33) + 0.03, 'wall')

  // ---- FREE BLOCKS: a card rack on gold standoffs, facing east
  const SLOTS = []
  {
    const x = SHELF.x
    const zc = (SHELF.z0 + SHELF.z1) / 2
    const L = SHELF.z1 - SHELF.z0 + 0.6
    b.box('gold', x, U15 + 0.02, zc, 1.8, 0.04, L + 0.4)
    for (let s = 0; s < 4; s++) {
      const y = U15 + 0.3 + s * 1.05
      b.box('maskG', x, y, zc, 1.2, 0.1, L)
      b.box('silk', x + 0.55, y + 0.052, zc, 0.04, 0.005, L - 0.2)
      for (let k = 0; k < 9; k++) {
        const z = SHELF.z1 - 0.3 - k * 0.95 - 0.1
        b.box('silk', x + 0.05, y + 0.054, z - 0.44, 0.7, 0.006, 0.03)
        SLOTS.push({ x: x + 0.05, y: y + 0.06, z, k: s * 9 + k, seed: hash(s * 9 + k + 0.5) })
      }
    }
    for (const z of [SHELF.z0 - 0.05, (SHELF.z0 + zc) / 2, (SHELF.z1 + zc) / 2, SHELF.z1 + 0.05])
      for (const dx of [-0.5, 0.5]) {
        b.addM('gold', G.cyl(10), mat(x + dx, U15 + 2.2, z, 0, 0, 0, 0.07, 4.4, 0.07))
        b.addM('solder', BLOB, mat(x + dx, U15 + 0.06, z, 0, 0, 0, 0.16, 0.08, 0.16))
      }
    b.box('maskB', x, U15 + 4.45, zc, 1.4, 0.12, L + 0.2)
    // the label board on its edge, facing east
    b.box('maskB', x + 0.6, U15 + 5.0, zc, 0.06, 0.9, 4.4)
    silk(b, 'FREE BLOCKS', 0.42, x + 0.64, U15 + 5.12, zc, 'east')
    silk(b, 'returned to the bitmap', 0.2, x + 0.64, U15 + 4.75, zc, 'east')
  }

  // ---- XFS: a long TSOP along the west edge
  {
    const X = XFS
    const g = G.rbox(X.w, X.h, X.len, 0.18).applyMatrix4(mat(0, U15 + 0.35 + X.h / 2, 0))
    draftAbs(g, U15 + 1.0, 0.03)
    b.addM('epoxy', g, mat(X.x, 0, X.z))
    b.box('epoxyMid', X.x, U15 + 1.0, X.z, X.w + 0.04, 0.08, X.len + 0.04)
    const tz = U15 + 0.35 + X.h
    for (let z = X.z - X.len / 2 + 0.7; z < X.z + X.len / 2 - 0.5; z += 0.9) {
      gullWing(b, X.x - X.w / 2, z, -1, 0, U15, 0.9, 0.8, 0.3)
      gullWing(b, X.x + X.w / 2, z, 1, 0, U15, 0.9, 0.8, 0.3)
    }
    laser(b, 'XFS', 2.2, X.x, tz + 0.01, X.z + 6.5, 'up', Math.PI / 2)
    laser(b, 'extents  ·  allocation groups', 0.45, X.x + 2.2, tz + 0.01, X.z + 6.5, 'up', Math.PI / 2)
    for (let a = 0; a < 4; a++) {
      const z0 = X.z - X.len / 2 + (a * X.len) / 4
      if (a) b.box('silk', X.x, tz + 0.006, z0, X.w - 1.2, 0.01, 0.06)
      laser(b, `AG${a}`, 0.5, X.x - 2.4, tz + 0.01, z0 + 1.2, 'up', Math.PI / 2)
    }
    b.addM('epoxyMid', G.cyl(20), mat(X.x - X.w / 2 + 0.9, tz + 0.002, X.z - X.len / 2 + 1.1, 0, 0, 0, 0.4, 0.01, 0.4))
    // LED windows along its yard face
    for (let z = X.z - 10; z <= X.z + 10; z += 4) {
      b.box(hash(z * 1.3) > 0.35 ? 'window' : 'die', X.x + X.w / 2 - 0.02, U15 + 1.75, z, 0.04, 0.7, 1.3)
      b.box('gold', X.x + X.w / 2 - 0.0, U15 + 1.75, z, 0.03, 0.82, 1.42)
    }
  }

  // ---- btrfs: the copy-on-write tree
  {
    const { x, z } = BTRFS
    b.box('gold', x, U15 + 0.02, z, 2.2, 0.04, 2.2)
    b.blk('epoxy', x, U15, z, 1.3, 0.8, 1.3)
    b.blk('gold', x, U15 + 0.8, z, 0.42, 9.4, 0.42)
    b.addM('solder', BLOB, mat(x, U15 + 0.84, z, 0, 0, 0, 0.5, 0.16, 0.5))
    silk(b, 'btrfs  ·  copy on write', 0.42, x, U15 + 0.03, z + 1.6, 'up')
    const cards = [[0, 7, 5.0], [-2.4, 10.4, 3.0], [2.4, 10.4, 3.0]]
    cards.forEach(([dx, hy, w], i) => {
      const y = U15 + hy
      b.box(i ? 'maskB' : 'maskG', x + dx, y, z, w, 0.16, 2.8)
      // the same SOIC on each card: the copies
      const sw = Math.min(2.2, w * 0.55)
      b.addM('epoxy', G.rbox(sw, 0.9, 1.5, 0.08), mat(x + dx, y + 0.08 + 0.55, z))
      for (const s of [-1, 1]) for (const lz of [-0.5, 0, 0.5]) b.box('tin', x + dx + s * (sw / 2 + 0.15), y + 0.2, z + lz, 0.3, 0.06, 0.16)
      b.box('window', x + dx, y + 0.7, z + 0.76, sw * 0.5, 0.28, 0.02)
      laser(b, 'gabby.log', 0.18, x + dx, y + 1.11, z, 'up')
      if (i) {
        // the branch: a tin strap from the trunk to the card
        const s = Math.sign(dx)
        b.addM('tin', G.box, mat(x + s * 0.7, y - 0.7, z, 0, 0, s * 0.75, 0.16, 1.9, 0.16))
      }
    })
    b.box('tin', x, U15 + 6.9, z, 0.7, 0.2, 0.7)
  }

  // ---- the fungus: QFN shelves up the hall's front and east faces
  const FUNGUS = []
  const faceZ = (y) => H.z1 - DR * Math.abs(y - yp)
  const faceX = (y) => H.x1 - DR * Math.abs(y - yp)
  const clusters = [
    // [x or z along the face, face, base y over the board, scale]
    [-194.35, 'f', 1.7, 0.62],
    // over the JOURNAL easel, not through it (books' ledger cutaway reads the page's rows)
    [-185.5, 'f', 3.3, 0.6],
    [-172.4, 'f', 1.7, 0.95],
    [-35.4, 'e', 1.6, 0.8],
    [-37.9, 'e', 3.0, 0.62],
    [-40.3, 'e', 1.7, 0.78],
    [-42.6, 'e', 3.5, 0.58],
  ]
  clusters.forEach(([a, face, y0, sc], ci) => {
    const n = 4 + Math.floor(hash(ci * 5.3) * 3)
    for (let k = 0; k < n; k++) {
      const r = (q) => hash(ci * 31.7 + k * 7.3 + q * 1.91)
      // a size step: big at the foot of a cluster, smaller up it
      const w = sc * (1.9 - k * 0.22) * (0.85 + 0.3 * r(1))
      const y = U15 + y0 + k * 0.42 * sc + r(3) * 0.12
      const off = (r(2) - 0.5) * 0.5 * sc
      if (face === 'f') FUNGUS.push({ x: a + off, z: faceZ(y), y, w, d: w * (0.7 + 0.25 * r(4)), ry: 0, ox: 0, oz: 1, k, seed: r(5) })
      else FUNGUS.push({ x: faceX(y), z: a + off, y, w, d: w * (0.7 + 0.25 * r(4)), ry: Math.PI / 2, ox: 1, oz: 0, k, seed: r(5) })
    }
  })

  // ---- live parts: the bar graph segments (one instanced mesh)
  const segMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  segMat.userData.glow = true
  const segs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), segMat, BARS.length * SEG)
  segs.name = 'board:yard:ext4:bars'
  segs.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BARS.length * SEG * 3), 3)
  segs.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  segs.frustumCulled = false
  segs.castShadow = false
  segs.receiveShadow = false
  const L = new THREE.Matrix4()
  const col = new THREE.Color()
  const AMBER = lin(2.0, 1.05, 0.32)
  const AMBER_HI = lin(2.3, 0.85, 0.16)
  const OFF = lin(0.05, 0.05, 0.055)
  BARS.forEach((B, i) => {
    for (let s = 0; s < SEG; s++) {
      const y = by0 + s * (segH + segGap) + segH / 2
      compose(L, B.x, y, fz(y) + 0.035, 0, -DR, 0, 1.08, segH, 0.03)
      segs.setMatrixAt(i * SEG + s, L)
      segs.setColorAt(i * SEG + s, OFF)
    }
  })
  K.root.add(segs)

  function draw(t, sys, life, lf) {
    const P = life.pools
    // the bar graphs
    BARS.forEach((B, i) => {
      const ta = lf.freeAt(B.x, H.z1)
      const u = usage(t, sys, ta)
      // each bar a block group, a little over or under the mean, its top segment busy with I/O
      const io = 0.5 + 0.5 * Math.sin(t * (1.1 + B.seed) + B.seed * 20)
      const lv = clamp01(u + (B.seed - 0.5) * 0.08 + 0.015 * io) * SEG
      const full = u > 0.94 ? 1 - smooth(ta, ta + 0.8, t) : 0
      for (let s = 0; s < SEG; s++) {
        const on = clamp01(lv - s)
        if (s === SEG - 1) {
          // the root reserve: dark, or red while the disk is full (ENOSPC)
          if (full > 0.05) col.copy(RED.led).multiplyScalar(full * (0.55 + 0.45 * (Math.sin(t * 6 + i) > 0 ? 1 : 0.3)))
          else col.copy(OFF)
        } else if (on < 0.05) col.copy(OFF)
        else col.copy(s >= SEG - 3 ? AMBER_HI : AMBER).multiplyScalar(0.35 + 0.65 * on)
        segs.setColorAt(i * SEG + s, col)
      }
    })
    segs.instanceColor.needsUpdate = true
    // FREE BLOCKS: the rack restocks as the space comes back
    if (lf.vis(SHELF.x, U15 + 2, (SHELF.z0 + SHELF.z1) / 2, 7)) {
      for (const S of SLOTS) {
        const ta = lf.freeAt(S.x, S.z) + S.seed * 1.2
        const u = usage(t, sys, ta)
        const n = 36 * clamp01((0.95 - u) / 0.33)
        const g = clamp01(n - S.k)
        if (g < 0.02) continue
        const drop = (1 - smooth(0, 1, g)) * 0.8
        compose(L, S.x, S.y + 0.25 + drop, S.z, 0, 0, 0, 0.66, 0.5 * (0.6 + 0.4 * g), 0.78)
        P.body.push(L)
        compose(L, S.x, S.y + 0.5 + drop + 0.01, S.z, 0, 0, 0, 0.5, 0.02, 0.6)
        P.rod.push(L)
      }
    }
    // the fungus: shelves grow one by one; their growth clock stalls in the storage field
    for (const f of FUNGUS) {
      if (!lf.vis(f.x, f.y, f.z, 1.5)) continue
      const gt = life.growTime(f.x, f.z, t, sys, f.y)
      const g = clamp01(gt / 26 - f.k * 0.9 - f.seed * 0.6 - 0.4)
      if (g < 0.03) continue
      const st = life.stall(f.x, f.z, t, sys, f.y)
      const s = 0.35 + 0.65 * g
      const w = f.w * s
      const d = f.d * s
      const cx = f.x + f.ox * d * 0.5
      const cz = f.z + f.oz * d * 0.5
      compose(L, cx, f.y, cz, f.ry, 0, 0, w, 0.2 * s, d)
      P.body.push(L)
      // the exposed thermal pad on top, bright tin (dulled in the stall)
      compose(L, cx, f.y + 0.1 * s + 0.01, cz, f.ry, 0, 0, w * 0.72, 0.03, d * 0.66)
      P.rod.push(L)
      // and its pin-1 corner: a ceramic fleck that catches the key light
      compose(L, cx - (f.oz ? w * 0.38 : 0) + f.ox * d * 0.38, f.y + 0.1 * s + 0.02, cz - (f.ox ? w * 0.38 : 0) + f.oz * d * 0.38, f.ry, 0, 0, 0.16 * s, 0.03, 0.16 * s)
      P.ceramic.push(L)
      // a row of pins along its outer rim, and down its sides
      const np = Math.max(3, Math.round(w / 0.24))
      for (let q = 0; q < np; q++) {
        const a = ((q + 0.5) / np - 0.5) * w * 0.9
        const px = cx + f.ox * d * 0.5 + (f.ox ? 0 : a)
        const pz = cz + f.oz * d * 0.5 + (f.oz ? 0 : a)
        compose(L, px, f.y - 0.02 * s, pz, f.ry, 0, 0, 0.12 * s, 0.12 * s, 0.1)
        P.rod.push(L)
      }
      if (g > 0.95 && st < 0.5 && f.seed > 0.5) {
        compose(L, cx + f.ox * d * 0.3, f.y + 0.14 * s, cz + f.oz * d * 0.3, 0, 0, 0, 0.07)
        P.eye.push(L, null, col.setRGB(0.3, 2.2, 0.5).multiplyScalar(0.5 + 0.5 * Math.sin(t * 1.3 + f.seed * 9)))
      }
    }
  }
  return { draw, segs, BARS }
}
