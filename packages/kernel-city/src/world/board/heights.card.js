// MOTHERBOARD TOWN, the Heights: the open card between the chips (board/heights.js).
//
// A real board is never bare between its parts. The navy card the town stands
// on gets what a daughter card carries in its open copper:
//   - stitching vias in rows along every street bus, and via fields in the
//     open (small grids of plated holes, as round a power plane);
//   - test pads (bare gold, a few with a silk TP number) and fiducials (a gold
//     disc in a cleared ring) near the street corners;
//   - a silkscreen courtyard round every chip on the streets the scenes walk,
//     with its pin-1 tick and a reference designator (U12) at the corner;
//   - 0201 moss: drifts of the smallest passives (tan capacitors, black
//     resistors with tinned ends) along the chips' bases, as if the board had
//     seeded itself there.
// All flat or ankle-high, static, one merged mesh per material; nothing within
// 2.2 m of a mark the director reads (the cast walks there).
//
//   dressCard(K, { grid, units, streets, keep }) -> { stats }
import * as THREE from 'three'
import { mat, hash } from './kit.js'

const RING = new THREE.RingGeometry(0.12, 0.26, 10, 1).rotateX(-Math.PI / 2)
const HOLE = new THREE.CircleGeometry(0.12, 8).rotateX(-Math.PI / 2)
const DISC = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2)
const CLEAR = new THREE.RingGeometry(1, 2.2, 20, 1).rotateX(-Math.PI / 2)
const BOX = new THREE.BoxGeometry(1, 1, 1)

export function dressCard(K, { grid, units, streets, keep }) {
  const { Y, paper, Z } = K
  const H = Y.heights
  const b = K.build({ shadows: false })
  const bm = K.build({ shadows: true })
  const stats = { vias: 0, pads: 0, fids: 0, courts: 0, refdes: 0, moss: 0 }
  const avoid = paper.anchors.map((n) => paper.anchor(n)).filter((v) => v.z < Z.edge)
  const clear = (x, z, r = 2.2) => avoid.every((a) => Math.hypot(a.x - x, a.z - z) > r)
  const inKeep = (x, z, m = 1) => keep.some(([a, c, d, e]) => x > a - m && x < c + m && z > d - m && z < e + m)
  const onStreet = (x, z, m = 0.4) => streets.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m)
  const flat = (x, z) => Math.abs(K.groundY(x, z) - H) < 0.01
  const open = (x, z, r = 0.6) => {
    for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (grid.hAt(x + dx, z + dz) > 0.05 || !flat(x + dx, z + dz)) return false
    return true
  }
  const Y0 = H + 0.006
  const via = (x, z) => {
    b.addM('gold', RING, mat(x, Y0, z))
    b.addM('dark', HOLE, mat(x, Y0 + 0.002, z))
    stats.vias++
  }

  // ---------------------------------------------------------------- stitching vias along the street buses
  for (const [x0, x1, z0, z1] of streets) {
    const alongX = x1 - x0 > z1 - z0
    const L = alongX ? x1 - x0 : z1 - z0
    for (const side of [-1, 1])
      for (let s = 0.8; s < L - 0.8; s += 1.6) {
        const x = alongX ? x0 + s : side < 0 ? x0 - 0.7 : x1 + 0.7
        const z = alongX ? (side < 0 ? z0 - 0.7 : z1 + 0.7) : z0 + s
        if (hash(x * 1.7 + z * 3.1) < 0.18) continue // a gap now and then
        if (!open(x, z, 0.4) || onStreet(x, z, 0.2) || inKeep(x, z)) continue
        via(x, z)
      }
  }
  // Library Lane's bus edges
  for (let x = -206; x < 206; x += 1.6) {
    for (const z of [Z.laneN + 1.5, Z.laneN + 6.8]) {
      if (hash(x * 0.37 + z) < 0.2) continue
      if (!open(x, z, 0.4) || !clear(x, z, 1.2)) continue
      via(x, z)
    }
  }

  // ---------------------------------------------------------------- via fields, test pads and fiducials in the open
  const STEP = 7
  for (let gx = -206; gx < 206; gx += STEP)
    for (let gz = -140; gz < -80; gz += STEP) {
      const h = hash(gx * 0.913 + gz * 1.371)
      const cx = gx + hash(gx * 3.1 + gz) * STEP * 0.6
      const cz = gz + hash(gz * 2.3 + gx) * STEP * 0.6
      if (inKeep(cx, cz, 2) || onStreet(cx, cz, 1) || !clear(cx, cz, 2.6)) continue
      if (h < 0.42) {
        // a field: a little grid of vias at 0.8 m, turned square to the card
        const nx = 2 + Math.floor(hash(cx * 1.9) * 4)
        const nz = 2 + Math.floor(hash(cz * 2.7) * 3)
        let made = 0
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            const x = cx + (i - (nx - 1) / 2) * 0.8
            const z = cz + (j - (nz - 1) / 2) * 0.8
            if (!open(x, z, 0.45) || onStreet(x, z, 0.3)) continue
            via(x, z)
            made++
          }
      } else if (h < 0.62) {
        if (!open(cx, cz, 1.0)) continue
        b.addM('gold', DISC, mat(cx, Y0, cz, 0, 0, 0, 0.42, 1, 0.42))
        stats.pads++
        if (hash(cx * 7.7) < 0.35) {
          K.silk(`TP${10 + Math.floor(hash(cz * 5.3) * 80)}`, cx, Y0 + 0.004, cz + 0.85, 0.34, { px: 44 })
          stats.refdes++
        }
      } else if (h < 0.68) {
        if (!open(cx, cz, 2.4)) continue
        b.addM('gold', DISC, mat(cx, Y0 + 0.001, cz, 0, 0, 0, 0.5, 1, 0.5))
        b.addM('maskBT', CLEAR, mat(cx, Y0 - 0.002, cz, 0, 0, 0, 0.5, 1, 0.5))
        stats.fids++
      }
    }

  // ---------------------------------------------------------------- courtyards, designators and moss round the chips the scenes walk past
  let ref = 1
  const P = (u, lx, lz) => [u.cx + Math.cos(u.ry) * lx + Math.sin(u.ry) * lz, u.cz - Math.sin(u.ry) * lx + Math.cos(u.ry) * lz]
  for (const u of units) {
    if (u.cap || u.bw == null || u.cz < -142 || u.cz > -80) continue
    const n = ref++
    const hw = u.bw / 2 + 1.55
    const hd = u.bd / 2 + 1.55
    // the courtyard: four silk strokes with open corners, flat on the card, only where the card is open
    const strokes = [
      [0, hd, u.bw + 2.2, 0.09],
      [0, -hd, u.bw + 2.2, 0.09],
      [hw, 0, 0.09, u.bd + 2.2],
      [-hw, 0, 0.09, u.bd + 2.2],
    ]
    let drew = 0
    for (const [lx, lz, w, d] of strokes) {
      const [x, z] = P(u, lx, lz)
      if (grid.hAt(x, z) > 0.05 || onStreet(x, z, -0.2)) continue
      b.addM('silk', BOX, mat(x, Y0 + 0.003, z, u.ry, 0, 0, w, 0.006, d))
      drew++
    }
    if (drew) stats.courts++
    // pin 1: a silk dot outside the front-left corner, and the designator beside it
    {
      const [x, z] = P(u, -hw - 0.35, hd + 0.35)
      if (grid.hAt(x, z) < 0.05 && !onStreet(x, z, -0.2)) b.addM('silk', DISC, mat(x, Y0 + 0.003, z, 0, 0, 0, 0.16, 1, 0.16))
      const [rx, rz] = P(u, -hw + 0.9, hd + 0.55)
      if (stats.refdes < 40 && grid.hAt(rx, rz) < 0.05 && clear(rx, rz, 1.0)) {
        K.silk(`U${n}`, rx, Y0 + 0.004, rz, 0.42, { px: 40, ry: u.ry })
        stats.refdes++
      }
    }
    // 0201 moss: a drift of the smallest parts along the base, thickest at the corners
    const nm = 10 + Math.floor(hash(u.seed * 0.37) * 14)
    for (let i = 0; i < nm; i++) {
      const q = (p) => hash(u.seed * 1.913 + i * 7.31 + p * 3.7)
      const side = Math.floor(q(1) * 4)
      const along = (q(2) - 0.5) * 2
      const bias = Math.sign(along) * Math.pow(Math.abs(along), 0.5) // toward the corners
      const out = 1.45 + q(3) * 0.8
      const lx = side === 0 || side === 2 ? bias * (u.bw / 2 + 0.6) : (side === 1 ? 1 : -1) * (u.bw / 2 + out)
      const lz = side === 1 || side === 3 ? bias * (u.bd / 2 + 0.6) : (side === 0 ? 1 : -1) * (u.bd / 2 + out)
      const [x, z] = P(u, lx, lz)
      if (grid.hAt(x, z) > 0.05 || !flat(x, z) || !clear(x, z) || inKeep(x, z, 0.5)) continue
      const ry = u.ry + (q(4) < 0.7 ? 0 : Math.PI / 2) + (q(5) - 0.5) * 0.5
      const cap = q(6) < 0.6
      // a 0201 at street scale: 0.42 x 0.21 x 0.21, its two tinned ends
      bm.addM(cap ? 'moss' : 'hBody', BOX, mat(x, H + 0.1, z, ry, 0, 0, 0.3, 0.2, 0.21))
      for (const e of [-1, 1]) bm.addM('tin', BOX, mat(x + Math.cos(ry) * e * 0.18, H + 0.105, z - Math.sin(ry) * e * 0.18, ry, 0, 0, 0.07, 0.21, 0.22))
      if (!cap) b.addM('silk', BOX, mat(x, H + 0.202, z, ry, 0, 0, 0.2, 0.004, 0.13))
      stats.moss++
    }
  }
  return { stats }
}
