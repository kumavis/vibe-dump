// MOTHERBOARD TOWN, the film city: THE HARBOUR's static parts (harbour.js builds
// the district from these). Every part is pcb-take hardware in its macro
// materials (world/sets/pcb/kit.js via board/kit.js): no clockwork left.
//
//   quayDress(b, K)          edge plating, plated test-pin bollards, mounting holes, traces
//   m2Card(b, K, o)          nvme0: an M.2 2280 card in its socket on the bench,
//                            screwed down on a brass standoff at its stern
//   partitionTower(b, K, o)  a block store: a stair-stepped 3D NAND die stack on
//                            its BGA substrate, wire bonds down every step
//   buzzerTower(b, K, o)     an IRQ bell: header-pin posts, a platform card (the
//                            buzzer itself is dynamic, harbour.js)
//   riserCard(b, K, o)       the Interrupt Exchange: an upright card in a slot
//   wireMast(b, K, o)        the IRQ mast: a tapering tinned-wire lattice
//   ...                      the devices (eth0 jack, usb1, snd0, input0, swap,
//                            modprobe, wlan0), the boot lighthouse, the coral head
//
// Each builder adds to a pcb Build (b) and returns the handles (positions,
// LED slots wanted) harbour.js animates. Deterministic: hash() only.
import * as THREE from 'three'
import { G, mat, hash, decal, FONTS, trace } from './kit.js'

export const SILK = '#e4e4da'
export const INK = '#16181c'

// ---------------------------------------------------------------- geometry helpers
// a flat ribbon (flex cable) along a curve, its width along `side` (world)
export function ribbonGeo(curve, w, side = new THREE.Vector3(1, 0, 0), seg = 48, thick = 0.08) {
  const pos = []
  const idx = []
  const P = curve.getSpacedPoints(seg)
  const T = new THREE.Vector3()
  const N = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    curve.getTangentAt(i / seg, T)
    N.crossVectors(side, T).normalize().multiplyScalar(thick / 2)
    for (const s of [-1, 1])
      for (const u of [-1, 1]) {
        const p = P[i].clone().addScaledVector(side, (s * w) / 2).addScaledVector(N, u)
        pos.push(p.x, p.y, p.z)
      }
    if (i > 0) {
      const a = (i - 1) * 4
      const c = i * 4
      // top (u +1): verts 1,3 ; bottom (u -1): 0,2 ; edges
      idx.push(a + 1, a + 3, c + 1, a + 3, c + 3, c + 1)
      idx.push(a + 0, c + 0, a + 2, a + 2, c + 0, c + 2)
      idx.push(a + 0, a + 1, c + 0, a + 1, c + 1, c + 0)
      idx.push(a + 2, c + 2, a + 3, a + 3, c + 2, c + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
// a hex standoff body standing on y0 (flats across 2r)
function hexCyl(b, key, x, y0, z, r, h) {
  b.addM(key, G.cyl(6), mat(x, y0 + h / 2, z, Math.PI / 6, 0, 0, r, h, r))
}
const V = (x, y, z) => new THREE.Vector3(x, y, z)
// solder beads and balls: low-poly (there are hundreds)
export const BEAD = new THREE.SphereGeometry(1, 8, 5)

// ---------------------------------------------------------------- the quay: the board's plated front edge
export function quayDress(b, K) {
  const { Y, Z } = K
  const Q = Y.quay
  const ZW = Z.water
  const X = K.BOARD.XW
  // edge plating along the front: a gold band on the top lip and down the face
  b.box('gold', 0, Q + 0.03, ZW - 0.55, 2 * X, 0.06, 1.1)
  b.box('gold', 0, Q - 0.45, ZW + 0.02, 2 * X, 0.9, 0.05)
  // castellated half-holes along the lip, a plated scallop every 4 m
  for (let x = -X + 4; x < X - 2; x += 4) {
    b.addM('hole', new THREE.CircleGeometry(0.42, 12, 0, Math.PI), mat(x, Q + 0.065, ZW - 0.02, 0, -Math.PI / 2))
    b.addM('gold', new THREE.RingGeometry(0.42, 0.66, 14, 1, 0, Math.PI), mat(x, Q + 0.07, ZW - 0.02, 0, -Math.PI / 2))
  }
  // bollards: plated test pins every 12 m (the plan's bollards, ground.js)
  const pins = []
  for (let x = -206; x <= 206; x += 12) {
    const z = ZW - 0.7 - 0.5
    b.addM('gold', G.cyl(14), mat(x, Q + 0.9, z, 0, 0, 0, 0.42, 1.8, 0.42))
    b.addM('solder', BEAD, mat(x, Q + 1.85, z, 0, 0, 0, 0.58, 0.38, 0.58))
    b.addM('gold', new THREE.RingGeometry(0.42, 0.95, 18), mat(x, Q + 0.075, z, 0, -Math.PI / 2))
    pins.push([x, z])
  }
  // mounting holes at the quay's ends (plated rings round a drilled hole)
  for (const x of [-X + 6, X - 6]) {
    const z = (Z.quay + ZW) / 2
    b.addM('gold', new THREE.RingGeometry(1.9, 3.2, 40), mat(x, Q + 0.03, z, 0, -Math.PI / 2))
    b.addM('hole', new THREE.CircleGeometry(1.9, 32), mat(x, Q + 0.025, z, 0, -Math.PI / 2))
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      b.addM('hole', new THREE.CircleGeometry(0.22, 10), mat(x + Math.cos(a) * 2.55, Q + 0.035, z + Math.sin(a) * 2.55, 0, -Math.PI / 2))
    }
  }
  return { pins }
}

// a run of traces under mask (the lighter raised green) and its vias
export function maskTraces(b, list, y) {
  for (const { pts, w = 0.7, n = 1, gap = 1.3 } of list)
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * gap
      const p = pts.map(([x, z], i) => {
        // offset sideways (fine for axis-aligned and 45-degree runs)
        const a = pts[Math.max(0, i - 1)]
        const c = pts[Math.min(pts.length - 1, i + 1)]
        let dx = c[0] - a[0]
        let dz = c[1] - a[1]
        const l = Math.hypot(dx, dz) || 1
        dx /= l
        dz /= l
        return [x - dz * off, z + dx * off]
      })
      trace(b, 'maskGT', p, y, w, 0.08)
      const [ex, ez] = p[p.length - 1]
      b.addM('gold', G.cyl(12), mat(ex, y + 0.05, ez, 0, 0, 0, w * 0.75, 0.1, w * 0.75))
      b.addM('hole', G.disc, mat(ex, y + 0.106, ez, 0, -Math.PI / 2, 0, w * 0.32, w * 0.32, 1))
    }
}

// ---------------------------------------------------------------- nvme0: the M.2 card
// x0: the socket end (west), L: card length, z0/z1: its sides, y0: the card's underside
export function m2Card(b, K, { x0, L, zc, W, y0 }) {
  const th = 0.9
  const top = y0 + th
  const x1 = x0 + L
  const z0 = zc - W / 2
  const z1 = zc + W / 2
  // the socket: a black M.2 key-M connector on the bench, the card's fingers in it
  b.blk('plastic', x0 - 2.0, 0, zc, 4.4, y0 + th + 1.3, W + 1.4)
  b.box('dark', x0 + 0.24, y0 + th + 0.65, zc, 0.12, 0.9, W - 0.6)
  for (let i = 0; i < 24; i++) b.box('gold', x0 - 3.6, 0.2, zc - W / 2 + 0.8 + i * ((W - 1.6) / 23), 1.5, 0.4, 0.26)
  b.box('tin', x0 - 2.0, 0.1, z0 - 0.9, 3.2, 0.2, 0.6)
  b.box('tin', x0 - 2.0, 0.1, z1 + 0.9, 3.2, 0.2, 0.6)
  // the card: black mask over FR4, a half-moon notch at the stern for the screw
  const sh = new THREE.Shape()
  sh.moveTo(x0, -z1)
  sh.lineTo(x1, -z1)
  sh.lineTo(x1, -zc - 1.25)
  sh.absarc(x1, -zc, 1.25, -Math.PI / 2, -Math.PI * 1.5, true)
  sh.lineTo(x1, -z0)
  sh.lineTo(x0, -z0)
  sh.closePath()
  const sg = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 14 })
  sg.rotateX(-Math.PI / 2)
  b.addM('maskK', sg, mat(0, y0, 0))
  // the FR4 edge shows in section: a thin gold-warm line round the card's side
  b.box('gold', (x0 + x1) / 2 - 0.6, y0 + th * 0.5, z1 + 0.012, L - 1.4, 0.06, 0.02)
  b.box('gold', (x0 + x1) / 2 - 0.6, y0 + th * 0.5, z0 - 0.012, L - 1.4, 0.06, 0.02)
  // gold fingers going into the socket
  for (let i = 0; i < 22; i++) b.box('gold', x0 + 1.1, top + 0.01, zc - W / 2 + 1.2 + i * ((W - 2.4) / 21), 2.0, 0.04, 0.36)
  // the controller and DRAM by the socket, then the NAND under the heat sink
  b.addM('epoxy', G.rbox(7.6, 1.15, 7.6, 0.15), mat(x0 + 9.0, top + 0.58, zc - 1.6))
  b.addM('epoxy', G.rbox(4.6, 0.9, 6.0, 0.12), mat(x0 + 16.2, top + 0.45, zc - 2.2))
  for (const x of [x0 + 25.5, x0 + 37.0]) b.addM('epoxy', G.rbox(10, 1.25, 8.6, 0.15), mat(x, top + 0.63, zc))
  // passives along the quay-side strip and under the gauge (the barnacles colonise these)
  for (let i = 0; i < 26; i++) {
    const x = x0 + 4 + i * 1.55 + (hash(i * 3.1) - 0.5) * 0.4
    const z = z0 + 0.7 + (i % 2) * 0.55
    b.box(i % 3 ? 'ceramic' : 'epoxyMid', x, top + 0.2, z, 0.9, 0.4, 0.45)
    b.box('tin', x - 0.5, top + 0.2, z, 0.12, 0.42, 0.47)
    b.box('tin', x + 0.5, top + 0.2, z, 0.12, 0.42, 0.47)
  }
  // the heat sink over the flash: a dark machined spreader, the fins on it breathe (harbour.js)
  const hs = { x0: x0 + 19.5, x1: x1 - 2.4, z0: zc - 4.4, z1: zc + 4.4, y: top + 1.35 + 0.08 }
  const baseH = 1.25
  b.addM('hbSink', G.rbox(hs.x1 - hs.x0, baseH, hs.z1 - hs.z0 + 0.6, 0.12), mat((hs.x0 + hs.x1) / 2, hs.y + baseH / 2, zc))
  // its sticker on the spreader's sea flank (the drive's name, where it stays readable)
  const lx = (hs.x0 + hs.x1) / 2 - 0.4
  const fz = zc + (hs.z1 - hs.z0 + 0.6) / 2
  b.box('cream', lx, hs.y + baseH / 2, fz + 0.03, 15.4, baseH - 0.22, 0.05)
  const label = [lx, hs.y + baseH / 2, fz + 0.06]
  hs.y += baseH
  // standoff and screw at the stern
  hexCyl(b, 'brass', x1, 0, zc, 1.05, y0)
  b.addM('nickel', G.cyl(28), mat(x1, top + 0.32, zc, 0, 0, 0, 1.75, 0.64, 1.75))
  b.box('dark', x1, top + 0.65, zc, 2.4, 0.08, 0.32, 0.5)
  b.box('dark', x1, top + 0.65, zc, 2.4, 0.08, 0.32, 0.5 + Math.PI / 2)
  // the fill gauge: a 10-segment LED bar graph standing at the stern beside the
  // sticker, its face to the sea (the Plimsoll mark); a readout strip under it
  const gx = x1 - 5.0
  const gz = z1 - 1.3
  const gH = 6.5
  b.blk('plastic', gx, top, gz, 3.6, gH, 1.4)
  b.blk('epoxyMid', gx, top + gH, gz, 3.7, 0.16, 1.5)
  b.box('epoxyMid', gx, top + 0.85, gz + 0.71, 3.4, 1.3, 0.04)
  for (const dx of [-1.2, -0.4, 0.4, 1.2]) b.box('tin', gx + dx, top + 0.1, gz - 0.8, 0.18, 0.2, 0.4)
  const gauge = []
  const segX = gx - 0.5
  for (let i = 0; i < 10; i++) gauge.push(new THREE.Matrix4().compose(V(segX, top + 1.75 + i * 0.44, gz + 0.72), new THREE.Quaternion(), V(1.9, 0.3, 0.08)))
  // the activity LED on the card's sea edge
  const act = new THREE.Matrix4().compose(V(x0 + 14.5, top + 0.18, z1 - 0.35), new THREE.Quaternion(), V(0.9, 0.36, 0.5))
  const g = { x: gx, z: gz, face: gz + 0.74, segX, seg0: top + 1.75, pitch: 0.44, top: top + gH, read: top + 0.85, east: gx + 1.8 }
  return { top, hs, gauge, act, g, label, x1, z0, z1 }
}

// ---------------------------------------------------------------- a partition: a 3D NAND die stack
// The bonded stores of the plan, grown as stacks of thinned dies, each set back
// from the one below so its bond pads show; gold wires loop down every step.
export function partitionTower(b, K, { x, z, n = 16, w = 11, d = 9 }) {
  const Q = K.Y.quay
  // the BGA substrate on a field of solder balls
  b.blk('substrate', x, Q + 0.45, z, w + 1.2, 0.7, d + 1.4)
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) b.addM('solder', BEAD, mat(x - w / 2 + 0.2 + i * ((w - 0.4) / 8), Q + 0.24, z + s * (d / 2 + 0.3), 0, 0, 0, 0.26, 0.24, 0.26))
  // bond fingers along the front of the substrate
  const fz = z + d / 2 + 0.55
  for (let i = 0; i < 12; i++) b.box('gold', x - w / 2 + 0.6 + i * ((w - 1.2) / 11), Q + 1.17, fz - 0.2, 0.34, 0.03, 0.5)
  const leds = []
  let y = Q + 1.15
  const step = 0.3
  for (let k = 0; k < n; k++) {
    const back = k * step
    const dz = z - back / 2
    const dd = d - back * 0.5
    const zf = dz + dd / 2
    b.blk('epoxyMid', x, y, dz, w * 0.98, 0.12, dd * 0.98) // die-attach film
    b.blk('hbSilicon', x, y + 0.12, dz, w, 0.5, dd)
    // bond pads along the die's front edge, a wire looping down to the fingers
    for (let i = 0; i < 6; i++) {
      const px = x - w / 2 + 1.1 + i * ((w - 2.2) / 5)
      b.box('gold', px, y + 0.635, zf - 0.22, 0.28, 0.03, 0.3)
      const a = V(px, y + 0.64, zf - 0.22)
      const m = V(px, y + 0.95, zf + 0.25 + 0.04 * k)
      const f = V(px + (i - 2.5) * 0.1, Q + 1.19, fz - 0.2)
      for (const [p, q] of [[a, m], [m, f]]) {
        const dv = q.clone().sub(p)
        const L = dv.length()
        const qq = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.normalize())
        b.addM('gold', G.box, new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), qq, V(0.05, L, 0.05)))
      }
    }
    // one indicator per die at the front corner: its blocks in use
    leds.push(new THREE.Matrix4().compose(V(x + w / 2 - 0.55, y + 0.37, zf + 0.03), new THREE.Quaternion(), V(0.5, 0.26, 0.06)))
    y += 0.62
  }
  // a lid die on top with the partition's laser mark
  b.blk('hbSilicon', x, y, z - (n * step) / 2, w * 0.96, 0.4, d - n * step * 0.5)
  return { leds, top: y + 0.4, front: z + d / 2 + 0.55 }
}

// ---------------------------------------------------------------- an IRQ bell: the buzzer's tower
export function buzzerTower(b, K, { x, z, h = 8.2, y0 = K.Y.quay }) {
  const Q = y0
  b.addM('gold', new THREE.RingGeometry(0.6, 2.6, 24), mat(x, Q + 0.03, z, 0, -Math.PI / 2))
  for (const sx of [-1.1, 1.1])
    for (const sz of [-1.1, 1.1]) {
      b.blk('gold', x + sx, Q, z + sz, 0.34, h, 0.34)
      b.addM('solder', BEAD, mat(x + sx, Q + 0.15, z + sz, 0, 0, 0, 0.55, 0.3, 0.55))
      b.blk('plastic', x + sx, Q + Math.min(3.6, h * 0.45 - 0.15), z + sz, 0.8, 0.8, 0.8)
    }
  // a brace card half way up and the platform card at the top
  b.blk('maskK', x, Q + Math.min(3.75, h * 0.45), z, 3.2, 0.3, 3.2)
  b.blk('maskK', x, Q + h, z, 3.4, 0.45, 3.4)
  b.addM('gold', new THREE.RingGeometry(1.25, 1.45, 24), mat(x, Q + h + 0.46, z, 0, -Math.PI / 2))
  return { y: Q + h + 0.45 }
}

// ---------------------------------------------------------------- the Interrupt Exchange: an upright riser card
export function riserCard(b, K, { x, z, w = 24, h = 7.6 }) {
  const Q = K.Y.quay
  // the slot: a long black edge connector on the quay
  b.blk('plastic', x, Q, z, w + 2.4, 2.0, 2.2)
  b.box('dark', x, Q + 2.01, z, w + 0.4, 0.02, 0.5)
  for (const s of [-1, 1]) b.blk('plastic', x + s * (w / 2 + 1.5), Q, z, 1.0, 3.2, 2.6)
  // the card, its face to the sea
  const y0 = Q + 1.7
  b.blk('maskG', x, y0, z, w, h, 0.8)
  b.box('gold', x, y0 + h - 0.12, z, w, 0.16, 0.84)
  const fz = z + 0.4
  // the IOAPIC, a QFP on the face, gull-wing leads all round
  b.addM('epoxy', G.rbox(5.6, 5.6, 0.7, 0.12), mat(x - 3, y0 + 3.6, fz + 0.35))
  for (let i = 0; i < 12; i++) {
    const o = -2.5 + i * (5 / 11)
    b.box('tin', x - 3 + o, y0 + 3.6 + 3.05, fz + 0.08, 0.16, 0.5, 0.14)
    b.box('tin', x - 3 + o, y0 + 3.6 - 3.05, fz + 0.08, 0.16, 0.5, 0.14)
    b.box('tin', x - 3 + 3.05, y0 + 3.6 + o, fz + 0.08, 0.5, 0.16, 0.14)
    b.box('tin', x - 3 - 3.05, y0 + 3.6 + o, fz + 0.08, 0.5, 0.16, 0.14)
  }
  // smaller parts: a crystal, decoupling caps, a header of IRQ lines along the top
  b.addM('nickel', G.rbox(3.2, 1.3, 0.9, 0.4), mat(x + 4.2, y0 + 5.6, fz + 0.45))
  for (let i = 0; i < 8; i++) b.box(i % 2 ? 'ceramic' : 'epoxyMid', x - 9.4 + i * 0.9, y0 + 1.3, fz + 0.2, 0.45, 0.8, 0.4)
  b.blk('plastic', x, y0 + h, z, w - 2, 0.9, 1.4)
  for (let i = 0; i < 20; i++) b.box('gold', x - (w - 3) / 2 + i * ((w - 3) / 19), y0 + h + 1.1, z, 0.22, 0.6, 0.22)
  // the IRQ lamps: one per line, on the face (harbour.js lights them)
  const lamps = []
  for (let i = 0; i < 3; i++) lamps.push(new THREE.Matrix4().compose(V(x + 6.0 + i * 1.6, y0 + 2.4, fz + 0.12), new THREE.Quaternion(), V(0.8, 0.5, 0.2)))
  return { y0, fz, lamps, top: y0 + h }
}

// ---------------------------------------------------------------- the IRQ mast: a tapering tinned-wire lattice
export function wireMast(b, K, { x, z, H = 17 }) {
  const Q = K.Y.quay
  const y0 = Q + 0.4
  b.addM('gold', new THREE.RingGeometry(0.5, 2.6, 24), mat(x, Q + 0.03, z, 0, -Math.PI / 2))
  b.blk('plastic', x, Q, z, 3.6, 0.4, 3.6)
  const r = (y) => 1.6 - (1.2 * y) / H
  const rod = (p, q, w) => {
    const dv = q.clone().sub(p)
    const L = dv.length()
    const qq = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.normalize())
    b.addM('tin', G.box, new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), qq, V(w, L, w)))
  }
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  for (const [dx, dz] of C) rod(V(x + dx * r(0), y0, z + dz * r(0)), V(x + dx * r(H), y0 + H, z + dz * r(H)), 0.16)
  for (let y = 1.5; y < H; y += 2.2) {
    const y2 = Math.min(H, y + 2.2)
    for (let k = 0; k < 4; k++) {
      const [ax, az] = C[k]
      const [bx, bz] = C[(k + 1) % 4]
      rod(V(x + ax * r(y), y0 + y, z + az * r(y)), V(x + bx * r(y2), y0 + y2, z + bz * r(y2)), 0.07)
      rod(V(x + ax * r(y), y0 + y, z + az * r(y)), V(x + bx * r(y), y0 + y, z + bz * r(y)), 0.07)
    }
  }
  b.blk('maskK', x, y0 + H, z, 1.5, 0.22, 1.5)
  b.addM('solder', BEAD, mat(x, y0 + H + 0.4, z, 0, 0, 0, 0.32, 0.32, 0.32))
  return { top: y0 + H, face: (y) => r(y - y0) + 0.12 }
}

// ---------------------------------------------------------------- eth0: the RJ45 jack at the board's edge
export function rj45(b, K, { x, z1, w = 16, h = 13.5, d = 18 }) {
  const Q = K.Y.quay
  const zc = z1 - d / 2
  b.addM('nickel', G.rbox(w, h, d, 0.3), mat(x, Q + h / 2, zc))
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.box('nickelBrushed', x + sx * (w / 2 + 0.02), Q + 3 + i * 2.6, zc - 1, 0.1, 0.5, d - 5)
  for (const sx of [-1, 1]) b.box('tin', x + sx * (w / 2 + 0.1), Q + 0.6, zc + 4, 0.3, 1.2, 1.4)
  for (let i = 0; i < 5; i++) b.box('nickelBrushed', x - 4 + i * 2, Q + h + 0.02, zc - 1, 1.0, 0.04, d - 6)
  // the mouth to the sea: a plastic face, the dark socket, eight gold contacts
  b.box('plastic', x, Q + 5.2, z1 + 0.05, w - 3.6, 9.8, 0.3)
  b.box('dark', x, Q + 4.6, z1 + 0.22, w - 6.4, 7.2, 0.06)
  for (let i = 0; i < 8; i++) b.box('gold', x + (i - 3.5) * 1.05, Q + 7.2, z1 + 0.27, 0.34, 1.6, 0.05)
  for (const sx of [-1, 1]) b.box('nickelBrushed', x + sx * (w / 2 - 1), Q + 3.5, z1 + 0.2, 1.2, 4.0, 0.08)
  b.box('nickelBrushed', x, Q + h - 0.6, z1 + 0.2, w - 6, 0.5, 0.08)
  b.box('cream', x, Q + h - 1.6, z1 + 0.12, 5.4, 1.4, 0.1)
  const leds = [
    new THREE.Matrix4().compose(V(x - 4.6, Q + 10.9, z1 + 0.25), new THREE.Quaternion(), V(1.6, 1.0, 0.1)),
    new THREE.Matrix4().compose(V(x + 4.6, Q + 10.9, z1 + 0.25), new THREE.Quaternion(), V(1.6, 1.0, 0.1)),
  ]
  // the patch lead's clear plug in the mouth
  const pz = z1 + 0.3
  b.box('plug', x, Q + 4.6, pz + 3.4, 9.0, 6.4, 7.0)
  b.box('plug', x, Q + 8.3, pz + 2.4, 3.0, 1.2, 4.2)
  for (let i = 0; i < 8; i++) b.box('gold', x + (i - 3.5) * 1.0, Q + 7.3, pz + 2.2, 0.3, 0.5, 3.6)
  b.addM('cable', G.rbox(9.6, 7.0, 5.0, 1.2), mat(x, Q + 4.6, pz + 9.2))
  return { leds, label: [x, Q + h - 1.6, z1 + 0.18], boot: V(x, Q + 4.6, pz + 11.6) }
}

// ---------------------------------------------------------------- the boot lighthouse: a standoff tower on an island card
export function lighthouse(b, K, { x, z }) {
  // the island: a round green card (the motherboard's own firmware) on four standoffs, its top at y 6 (the plan's plinth)
  const top = 6
  const R = 8.6
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2
    hexCyl(b, 'brass', x + Math.cos(a) * (R - 1.6), 0, z + Math.sin(a) * (R - 1.6), 0.75, top - 0.9)
  }
  b.addM('maskG', G.cyl(48), mat(x, top - 0.45, z, 0, 0, 0, R, 0.9, R))
  b.addM('gold', new THREE.RingGeometry(R - 0.5, R - 0.05, 48), mat(x, top + 0.012, z, 0, -Math.PI / 2))
  // the coin cell: the one thing that remembers the time with the power off
  const cx = x - 3.6
  const cz = z + 3.8
  b.blk('plastic', cx, top, cz, 7.6, 0.5, 7.6)
  b.addM('nickel', G.cyl(48), mat(cx, top + 0.5 + 0.55, cz, 0, 0, 0, 3.4, 1.1, 3.4))
  b.addM('nickelBrushed', G.cyl(48), mat(cx, top + 1.62, cz, 0, 0, 0, 3.15, 0.04, 3.15))
  b.box('nickelBrushed', cx + 2.6, top + 1.75, cz, 2.2, 0.2, 1.4)
  // the boot flash: an SOIC-8 on the island
  const fx = x + 4.6
  const fz = z + 2.6
  b.addM('epoxy', G.rbox(3.0, 1.0, 4.0, 0.12), mat(fx, top + 0.55, fz))
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box('tin', fx + s * 1.7, top + 0.18, fz - 1.35 + i * 0.9, 0.6, 0.16, 0.3)
  // the tower: three brass hex standoffs screwed end to end, nickel washers between
  let y = top
  const seg = [[1.7, 4.8], [1.5, 4.8], [1.32, 4.6]]
  for (const [r, h] of seg) {
    b.addM('nickel', G.cyl(24), mat(x, y + 0.09, z, 0, 0, 0, r + 0.45, 0.18, r + 0.45))
    hexCyl(b, 'brass', x, y + 0.18, z, r, h - 0.18)
    // knurl bands near each end
    for (const k of [0.6, h - 0.8]) b.addM('brass', G.cyl(18), mat(x, y + k, z, 0, 0, 0, r * 1.02, 0.3, r * 1.02))
    y += h
  }
  // the gallery: a gold washer with a ring of header pins as its railing
  b.addM('gold', G.cyl(32), mat(x, y + 0.18, z, 0, 0, 0, 2.6, 0.36, 2.6))
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    b.blk('gold', x + Math.cos(a) * 2.4, y + 0.36, z + Math.sin(a) * 2.4, 0.12, 0.9, 0.12)
  }
  b.addM('gold', new THREE.TorusGeometry(2.4, 0.06, 4, 32), mat(x, y + 1.26, z, 0, Math.PI / 2))
  // the lantern: a light pipe round a warm LED at 22.8 (cold_open.beam.js), tin astragals, a nickel cap
  b.addM('plastic', G.cyl(24), mat(x, y + 0.66, z, 0, 0, 0, 1.75, 0.6, 1.75))
  const ly = 22.8
  b.addM('warm', G.cyl(20), mat(x, ly, z, 0, 0, 0, 1.0, 2.2, 1.0))
  b.addM('glass', G.cyl(24), mat(x, ly, z, 0, 0, 0, 1.5, 2.7, 1.5))
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    b.box('tin', x + Math.cos(a) * 1.52, ly, z + Math.sin(a) * 1.52, 0.08, 2.7, 0.08)
  }
  b.addM('nickel', G.cyl(24), mat(x, ly + 1.45, z, 0, 0, 0, 1.8, 0.16, 1.8))
  b.addM('nickel', G.hemi, mat(x, ly + 1.5, z, 0, 0, 0, 1.6, 1.0, 1.6))
  b.addM('gold', BEAD, mat(x, ly + 2.65, z, 0, 0, 0, 0.24, 0.24, 0.24))
  return { top, flash: [fx, top + 1.06, fz], cell: [cx, top + 1.65, cz] }
}

// ---------------------------------------------------------------- the coral head: tinned-wire staghorn on a pad
// returns the tip positions (LEDs and chips bud there)
export function coralHead(b, K, { x, y, z, h = 9, seed = 7 }) {
  const tips = []
  b.addM('gold', G.cyl(28), mat(x, y + 0.03, z, 0, 0, 0, 3.4, 0.06, 3.4))
  b.addM('solder', BEAD, mat(x, y + 0.1, z, 0, 0, 0, 2.2, 0.5, 2.2))
  const branch = (p, dir, len, r, depth, s) => {
    const q = p.clone().addScaledVector(dir, len)
    const dv = q.clone().sub(p)
    const qq = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.clone().normalize())
    b.addM('tin', G.cyl(7), new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), qq, V(r, dv.length(), r)))
    if (r > 0.14) b.addM('solder', BEAD, mat(q.x, q.y, q.z, 0, 0, 0, r * 1.25, r * 1.25, r * 1.25))
    if (depth === 0 || r < 0.09) {
      tips.push(q)
      return
    }
    const nb = depth > 2 ? 2 : 3
    for (let k = 0; k < nb; k++) {
      const a = hash(s * 3.1 + k * 7.7) * Math.PI * 2
      const spread = 0.35 + hash(s * 5.3 + k) * 0.45
      const nd = dir.clone().multiplyScalar(1 - spread).add(V(Math.cos(a) * spread, 0.25, Math.sin(a) * spread)).normalize()
      branch(q, nd, len * (0.62 + hash(s + k * 2.9) * 0.2), r * 0.66, depth - 1, s * 1.7 + k * 13)
    }
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + hash(seed) * 2
    branch(V(x + Math.cos(a) * 0.6, y + 0.2, z + Math.sin(a) * 0.6), V(Math.cos(a) * 0.25, 1, Math.sin(a) * 0.25).normalize(), h * 0.4, 0.46, 3, seed + k * 31)
  }
  return tips
}

// ---------------------------------------------------------------- small devices
// usb1: a USB-A receptacle at the quay edge with a flash stick plugged in, out over the bench
export function usbStick(b, K, { x, ZW }) {
  const Q = K.Y.quay
  b.addM('nickel', G.rbox(6.2, 3.0, 6.0, 0.2), mat(x, Q + 1.5, ZW - 2.6))
  b.box('plastic', x, Q + 1.2, ZW + 0.42, 4.8, 0.5, 0.8)
  // the stick: the plug shell, then the body
  b.addM('nickelBrushed', G.rbox(5.0, 1.9, 4.2, 0.12), mat(x, Q + 1.5, ZW + 2.0))
  b.addM('plastic', G.rbox(6.2, 2.6, 9.0, 0.9), mat(x, Q + 1.5, ZW + 8.4))
  b.box('epoxyMid', x, Q + 2.81, ZW + 8.4, 4.6, 0.02, 6.4)
  for (const s of [-1, 1]) b.addM('rubber', G.cyl(10), mat(x + s * 2.0, 0.2, ZW + 10.6, 0, 0, 0, 0.5, 0.4, 0.5))
  b.blk('rubber', x, 0, ZW + 6, 4, Q + 0.2, 1)
  return { led: new THREE.Matrix4().compose(V(x, Q + 2.0, ZW + 12.92), new THREE.Quaternion(), V(1.4, 0.5, 0.06)), label: [x, Q + 2.84, ZW + 8.4] }
}
// snd0: a speaker on the bench, face up, two wires to a header on the quay (the cone is dynamic)
export function speaker(b, K, { x, z, R = 4.4, ZW }) {
  const Q = K.Y.quay
  b.addM('ferrite', G.cyl(28), mat(x, 0.8, z, 0, 0, 0, R * 0.42, 1.6, R * 0.42))
  b.addM('nickel', G.cyl(28), mat(x, 1.65, z, 0, 0, 0, R * 0.5, 0.2, R * 0.5))
  // the basket: a pressed ring and four spokes
  b.addM('nickelBrushed', new THREE.TorusGeometry(R, 0.22, 6, 40), mat(x, 2.9, z, 0, Math.PI / 2))
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4
    const p = V(x + Math.cos(a) * R, 2.9, z + Math.sin(a) * R)
    const q = V(x + Math.cos(a) * R * 0.45, 1.7, z + Math.sin(a) * R * 0.45)
    const dv = q.clone().sub(p)
    b.addM('nickelBrushed', G.box, new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.clone().normalize()), V(0.5, dv.length(), 0.1)))
  }
  b.addM('rubber', new THREE.TorusGeometry(R - 0.3, 0.32, 6, 40), mat(x, 2.95, z, 0, Math.PI / 2))
  // the header on the quay
  b.blk('plastic', x, Q, ZW - 2.6, 2.6, 1.6, 1.4)
  b.box('tin', x - 0.6, Q + 1.0, ZW - 2.6, 0.4, 0.4, 1.6)
  b.box('tin', x + 0.6, Q + 1.0, ZW - 2.6, 0.4, 0.4, 1.6)
  // the cone (one unit, scaled per frame: a shallow inverted cone with a dust cap)
  const cone = new THREE.ConeGeometry(R - 0.45, 1.0, 36, 1, true)
  cone.rotateX(Math.PI)
  cone.translate(0, 0.5, 0)
  const cap = new THREE.SphereGeometry(R * 0.26, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(0, 0.04, 0)
  return { coneGeo: [cone, cap], cone: [x, 2.0, z], wires: [V(x - 0.6, Q + 1.2, ZW - 2.0), V(x + 0.6, Q + 1.2, ZW - 2.0)] }
}
// input0: a key-switch breakout with three cream keycaps (the caps are dynamic)
export function keyBoard(b, K, { x, z }) {
  b.blk('rubber', x - 3, 0, z, 1.2, 0.4, 1.2)
  b.blk('rubber', x + 3, 0, z, 1.2, 0.4, 1.2)
  b.blk('maskK', x, 0.4, z, 9.6, 0.7, 5.6)
  const caps = []
  for (let i = 0; i < 3; i++) {
    const kx = x - 3 + i * 3
    b.blk('plastic', kx, 1.1, z + 0.4, 2.4, 0.9, 2.4)
    b.blk('epoxyMid', kx, 2.0, z + 0.4, 0.9, 0.5, 0.9)
    caps.push([kx, 2.1, z + 0.4])
  }
  // a row of header pins at the quay end and the board's silk
  for (let i = 0; i < 5; i++) b.blk('gold', x - 2 + i, 1.1, z - 2.3, 0.2, 0.9, 0.2)
  return { caps, led: new THREE.Matrix4().compose(V(x + 4.2, 1.2, z + 2.81), new THREE.Quaternion(), V(0.6, 0.3, 0.06)) }
}
// swap: an SD card in its stamped-steel socket, cream pages stacked on it (pages swapped out)
export function sdCard(b, K, { x0, x1, zc, W = 14 }) {
  const y0 = 1.35
  const th = 0.8
  // the socket at the west end: a stamped-steel shell over a black body, spring
  // tabs pressed into its lid, solder tails along its foot, the card's mouth
  const sx = x0 - 2.2
  const sH = y0 + th + 0.5
  b.blk('plastic', sx, 0, zc, 4.4, sH - 0.12, W + 0.8)
  b.blk('nickelBrushed', sx, sH - 0.12, zc, 4.7, 0.12, W + 1.0)
  for (const s of [-1, 1]) {
    const wz = zc + s * (W / 2 + 0.5)
    b.blk('nickelBrushed', sx, 0.15, wz, 4.7, sH - 0.15, 0.08)
    // the side wall's stamping: a small window onto the black body and a latch spring
    b.box('plastic', sx - 1.0, 1.05, wz + s * 0.045, 1.3, 0.6, 0.02)
    b.box('nickel', sx + 1.1, 1.3, wz + s * 0.07, 1.4, 0.18, 0.06)
    b.box('tin', sx - 1.4, 0.07, wz + s * 0.35, 0.8, 0.14, 0.6)
    b.box('tin', sx + 1.0, 0.07, wz + s * 0.35, 0.8, 0.14, 0.6)
  }
  b.blk('nickelBrushed', sx - 2.33, 0.15, zc, 0.08, sH - 0.15, W + 1.0)
  for (let i = 0; i < 5; i++) {
    // spring tabs: a U cut in the lid, its tongue bent down a touch
    const tz = zc - W / 2 + 1.6 + i * ((W - 3.2) / 4)
    b.box('dark', sx, sH + 0.005, tz, 2.6, 0.012, 1.2)
    b.box('nickelBrushed', sx + 0.15, sH + 0.03, tz, 2.0, 0.06, 0.8, 0)
  }
  for (const s of [-1, 1]) b.addM('nickel', G.cyl(10), mat(sx - 1.2, sH + 0.02, zc + s * (W / 2 - 1.1), 0, 0, 0, 0.35, 0.05, 0.35))
  for (let i = 0; i < 9; i++) {
    // solder tails out of the back, each in its fillet
    const tz = zc - W / 2 + 1.0 + i * ((W - 2) / 8)
    b.box('tin', sx - 2.75, 0.06, tz, 0.9, 0.12, 0.3)
    b.addM('solder', BEAD, mat(sx - 3.05, 0.08, tz, 0, 0, 0, 0.32, 0.12, 0.26))
  }
  for (const s of [-1, 1]) b.box('tin', sx + 1.4, 0.06, zc + s * (W / 2 + 0.85), 1.2, 0.12, 0.6)
  b.box('dark', x0 + 0.1, y0 + th / 2, zc, 0.1, th + 0.1, W - 0.4)
  const sh = new THREE.Shape()
  const L = x1 - x0
  sh.moveTo(x0, -(zc + W / 2))
  sh.lineTo(x1 - 2.4, -(zc + W / 2))
  sh.lineTo(x1, -(zc + W / 2) + 2.4)
  sh.lineTo(x1, -(zc - W / 2))
  sh.lineTo(x0, -(zc - W / 2))
  sh.closePath()
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 })
  g.rotateX(-Math.PI / 2)
  b.addM('epoxyMid', g, mat(0, y0, 0))
  // the label and the lock switch
  b.box('cream', x0 + L * 0.58, y0 + th + 0.13, zc, L * 0.6, 0.04, W * 0.8)
  b.box('cream', x0 + L * 0.7, y0 + th * 0.5, zc + W / 2 + 0.16, 2.2, 0.5, 0.2)
  for (let i = 0; i < 4; i++) b.blk('rubber', x0 + 3 + i * (L - 6) / 3, 0, zc, 1.0, y0, 1.0)
  return { top: y0 + th + 0.15, led: new THREE.Matrix4().compose(V(x0 + 3.0, y0 + th + 0.17, zc + W / 2 - 1.2), new THREE.Quaternion(), V(0.8, 0.12, 0.8)) }
}
// modprobe: a black breakout with a socketed module on it (dupont leads to the quay: harbour.js)
export function breakout(b, K, { x, z, w = 13, d = 8 }) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) hexCyl(b, 'brass', x + sx * (w / 2 - 1), 0, z + sz * (d / 2 - 1), 0.5, 1.2)
  b.blk('maskK', x, 1.2, z, w, 0.7, d)
  b.blk('plastic', x + 1.5, 1.9, z, 7.6, 0.9, 4.4)
  b.addM('epoxy', G.rbox(6.8, 1.0, 3.2, 0.12), mat(x + 1.5, 3.3, z))
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.box('tin', x - 1.5 + i, 2.6, z + s * 1.75, 0.3, 0.9, 0.2)
  for (let i = 0; i < 6; i++) b.blk('gold', x - w / 2 + 1.0, 1.9, z - 2.5 + i, 0.2, 1.5, 0.2)
  b.blk('plastic', x - w / 2 + 1.0, 1.9, z, 0.8, 0.6, 6.2)
  return { pins: Array.from({ length: 3 }, (_, i) => V(x - w / 2 + 1.0, 3.4, z - 1.5 + i * 1.0)), chip: [x + 1.5, 3.81, z] }
}
// wlan0: an M.2 2230 E-key card on the bench, its shield can, two antenna leads
export function wifiCard(b, K, { x, z0, z1, W = 11 }) {
  const y0 = 0.9
  b.blk('plastic', x, 0, z0 - 1.6, W + 1, y0 + 1.6, 3.2)
  b.blk('maskK', x, y0, (z0 + z1) / 2, W, 0.7, z1 - z0)
  for (let i = 0; i < 12; i++) b.box('gold', x - W / 2 + 1 + i * ((W - 2) / 11), y0 + 0.71, z0 + 0.8, 0.3, 0.04, 1.5)
  b.addM('nickelBrushed', G.rbox(W - 2.4, 1.0, (z1 - z0) * 0.55, 0.1), mat(x - 0.4, y0 + 1.2, z0 + (z1 - z0) * 0.45))
  hexCyl(b, 'brass', x, 0, z1 - 0.2, 0.8, y0)
  b.addM('nickelBrushed', BEAD, mat(x, y0 + 0.75, z1 - 0.2, 0, 0, 0, 1.15, 0.45, 1.15))
  // two U.FL sockets, two antenna masts (rubber-duck sleeves on whip wires)
  const ant = []
  for (const s of [-1, 1]) {
    const ux = x + s * 3.6
    const uz = z1 - 3.0
    b.addM('gold', G.cyl(14), mat(ux, y0 + 0.95, uz, 0, 0, 0, 0.55, 0.5, 0.55))
    const ax = x + s * 8.5
    const az = z1 - 1.0
    b.addM('plastic', G.cyl(14), mat(ax, 0.6, az, 0, 0, 0, 1.0, 1.2, 1.0))
    b.addM('plastic', G.cyl(10), mat(ax, 1.2 + 3.5, az, 0, 0, 0, 0.42, 7, 0.42))
    b.addM('nickel', BEAD, mat(ax, 1.2 + 7.1, az, 0, 0, 0, 0.45, 0.45, 0.45))
    ant.push([V(ux, y0 + 1.2, uz), V(ax, 1.3, az)])
  }
  return { ant, led: new THREE.Matrix4().compose(V(x + W / 2 - 1.0, y0 + 0.75, z1 - 2.0), new THREE.Quaternion(), V(0.7, 0.16, 0.7)), y: y0 + 0.7 }
}
// a 16x2 character LCD on two posts, its face to the sea (the uevent board)
export function lcdBoard(b, K, { x, z, rows }) {
  const Q = K.Y.quay
  for (const s of [-1, 1]) b.blk('gold', x + s * 3.6, Q, z, 0.3, 3.0, 0.3)
  b.blk('maskK', x, Q + 2.0, z - 0.25, 9.0, 3.6, 0.4)
  b.addM('lcdBezel', G.rbox(8.0, 2.6, 0.5, 0.1), mat(x, Q + 3.8, z + 0.2))
  const A = K.atlas
  const tex = lcdCanvasFor(rows)
  const e = A.draw(tex.width, tex.height, (g, w, h) => g.drawImage(tex, 0, 0, w, h))
  decal(b, 'decalGlow', e, x, Q + 3.8, z + 0.47, 2.0, { face: 'wall', w: 7.2 })
}
function lcdCanvasFor(rows) {
  // a small 5x7 matrix drawn straight onto a canvas (the pcb kit's lcdCanvas returns a texture)
  const cols = 16
  const dot = 3
  const cw = 6 * dot
  const ch = 9 * dot
  const c = document.createElement('canvas')
  c.width = cols * cw + dot
  c.height = rows.length * ch + dot
  const g = c.getContext('2d')
  g.fillStyle = '#7fa02a'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#1a2608'
  g.font = `bold ${ch - 2}px ${FONTS.mono}`
  g.textBaseline = 'top'
  rows.forEach((r, i) => g.fillText(r.slice(0, cols), dot, dot + i * ch))
  return c
}

// ---------------------------------------------------------------- the I/O edge: the protection parts every connector's lines pass
// ESD diode arrays (SOT-23-6) by the lip, a ferrite bead behind each, common-mode
// chokes, test-pad rows and stitching-via fields. Static, in the Builds' own
// materials (no new draw calls). skip(x, z, r) -> true keeps a spot clear.
export function ioEdge(b, K, { x0, x1, skip = () => false, seed = 3 }) {
  const Q = K.Y.quay
  const ZW = K.Z.water
  // the lip row: an ESD array and its bead per line pair
  for (let x = x0; x <= x1; x += 6.5) {
    const z = ZW - 3.4
    if (skip(x, z, 2)) continue
    b.addM('epoxy', G.rbox(1.7, 0.6, 1.1, 0.08), mat(x, Q + 0.3, z))
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box('tin', x - 0.55 + i * 0.55, Q + 0.06, z + s * 0.72, 0.18, 0.12, 0.4)
    const fz = z - 2.4
    b.box('epoxyMid', x, Q + 0.25, fz, 1.3, 0.5, 0.7)
    for (const s of [-1, 1]) b.box('tin', x + s * 0.72, Q + 0.25, fz, 0.18, 0.52, 0.74)
    // the line's trace stubs under mask: lip to array to bead
    b.box('maskGT', x - 0.3, Q + 0.03, ZW - 1.9, 0.32, 0.06, 2.2)
    b.box('maskGT', x + 0.3, Q + 0.03, ZW - 1.9, 0.32, 0.06, 2.2)
  }
  // common-mode chokes: a ferrite core with two copper windings showing
  for (let k = 0; k < 6; k++) {
    const x = x0 + 8 + hash(seed + k * 3.1) * (x1 - x0 - 16)
    const z = 108 + hash(seed + k * 5.3) * 6
    if (skip(x, z, 3)) continue
    b.addM('epoxyMid', G.rbox(2.6, 1.7, 2.2, 0.2), mat(x, Q + 0.85, z))
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box('copper', x - 0.85 + i * 0.56, Q + 0.86, z + s * 1.12, 0.26, 1.5, 0.06)
    for (const s of [-1, 1]) b.box('tin', x + s * 1.45, Q + 0.08, z, 0.4, 0.16, 1.8)
  }
  // test-pad rows (TP): bare gold discs in a line
  for (let k = 0; k < 7; k++) {
    const x = x0 + 4 + hash(seed * 7 + k * 2.3) * (x1 - x0 - 8)
    const z = 93 + hash(seed * 7 + k * 4.1) * 4
    if (skip(x, z, 3)) continue
    const n = 3 + Math.floor(hash(seed + k * 9.7) * 4)
    for (let i = 0; i < n; i++) b.addM('gold', G.cyl(16), mat(x + i * 1.3, Q + 0.03, z, 0, 0, 0, 0.42, 0.06, 0.42))
  }
  // stitching vias: plated rings round a dark drill, on a grid
  for (let k = 0; k < 5; k++) {
    const cx = x0 + 6 + hash(seed * 3 + k * 6.7) * (x1 - x0 - 12)
    const cz = 95 + hash(seed * 3 + k * 2.9) * 16
    const nx = 4 + Math.floor(hash(seed + k) * 4)
    const nz = 3 + Math.floor(hash(seed + k * 2) * 3)
    if (skip(cx, cz, Math.max(nx, nz) * 0.6)) continue
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = cx + (i - (nx - 1) / 2) * 1.1
        const z = cz + (j - (nz - 1) / 2) * 1.1
        b.addM('gold', G.cyl(10), mat(x, Q + 0.03, z, 0, 0, 0, 0.3, 0.06, 0.3))
        b.addM('hole', G.disc, mat(x, Q + 0.065, z, 0, -Math.PI / 2, 0, 0.13, 0.13, 1))
      }
  }
}
