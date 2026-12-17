// The Device Quay's floating stock (harbour.js builds the quay): ship kits,
// hulls, the nvme0 paddle steamer, the eth0 tug and its packet lighters, the
// launches, the swap barge, the wlan0 ferry, the modprobe barge, and the
// painters for their plates. Ported from the Brass & Pneumatics take
// (sets/clockwork/harbour.js, which stays as it is), in each ship's own frame:
// origin at the mooring on the waterline (y 0 = the sea), bow toward +x,
// +z the starboard side (the sea side at the quay moorings).
//
// Each ship is one Builder (it bobs as a unit) with as few material keys as
// it can: a kit remaps the take's keys (iron, rubber, stone -> paint ...) so a
// small boat is three draw calls (paint, lamp glass, its plates) and nvme0
// eight. Ships cast no shadows (the moon's shadow of a hull on a black sea in
// rain reads as nothing and costs a pass each).
import * as THREE from 'three'
import { C, Builder, matKey, mats, prep, M, box, cyl, tubeAlong, catenary, hash, FONTS, fit, paperSlip } from './kit.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// ---------------------------------------------------------------- a ship's kit
// remap: take key -> key on this ship (after the take's aliases: glow -> lamp,
// paint -> heights, window -> sash)
export function shipKit(B0, remap = {}) {
  const S = new Builder(B0.M)
  S.atlas = B0.atlas
  const K = (key) => {
    const k = matKey(key)
    return remap[k] ?? k
  }
  const k = {
    S,
    C,
    add(key, geo, m, color = 0xffffff) {
      for (const g0 of Array.isArray(geo) ? geo : [geo]) {
        const g = m ? (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m) : g0
        S.add(K(key), g, color, { ol: false, shadow: false })
      }
    },
    // plates: no iron backing box (one key fewer); they land in this ship's group
    plate: (w, h, fn, m, o = {}) => S.plate(w, h, fn, m, { ...o, back: false }),
    sign: (w, h, lines, o = {}, m, both = false) => S.sign(w, h, lines, { ...o, back: false }, m, both),
    globe(x, y, z, r, color = null) {
      k.add('glow', new THREE.SphereGeometry(r, 10, 6), M(x, y, z), color || (r <= 0.16 ? C.gasSmall : C.gas))
    },
    build(root, name) {
      const g = S.build(root, name)
      return g
    },
  }
  return k
}

// one merged geometry with vertex colours for a city material (moving parts:
// paddle wheels, bells, semaphore arms). parts: [geometry, matrix|null, colour]
export function coloured(parts) {
  return mergeGeometries(
    parts.map(([g0, m, c]) => {
      const g = m ? (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m) : g0
      return prep(g, c, { ol: false })
    }),
    false,
  )
}

// ---------------------------------------------------------------- hulls
export function hullShape(L, B) {
  const s = new THREE.Shape()
  const h = L / 2
  const bow = Math.min(7, L * 0.32)
  s.moveTo(-h + 2, -B / 2)
  s.lineTo(h - bow, -B / 2)
  s.quadraticCurveTo(h - 1, -B / 2 + 0.6, h, 0)
  s.quadraticCurveTo(h - 1, B / 2 - 0.6, h - bow, B / 2)
  s.lineTo(-h + 2, B / 2)
  s.quadraticCurveTo(-h - 0.4, B / 2, -h - 0.4, 0)
  s.quadraticCurveTo(-h - 0.4, -B / 2, -h + 2, -B / 2)
  return s
}
// hull, sheer band, deck and a bulwark rail; returns the outline points
export function hull(k, { L, B, deck, depth = 4, col = '#141416', band = '#d8ccb0', gilt = true, deckCol = '#9a7a52', rail = 0.9, railCol = null, seg = 10 }) {
  const hs = hullShape(L, B)
  const h = new THREE.ExtrudeGeometry(hs, { depth, bevelEnabled: false, curveSegments: seg })
  h.rotateX(-Math.PI / 2)
  k.add('paint', h, M(0, deck - depth, 0), col)
  const b = new THREE.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: false, curveSegments: seg })
  b.rotateX(-Math.PI / 2)
  k.add('paint', b, M(0, deck - 0.5, 0, 0, 0, 0, 1.006, 1, 1.025), band)
  if (gilt) k.add('brass', b.clone(), M(0, deck - 0.72, 0, 0, 0, 0, 1.008, 0.25, 1.03), C.brass)
  const dk = new THREE.ShapeGeometry(hs, seg)
  dk.rotateX(-Math.PI / 2)
  k.add('oak', dk, M(0, deck + 0.01, 0), deckCol)
  const pts = hs.getSpacedPoints(Math.round(L * 1.6))
  if (rail > 0)
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]
      const c = pts[i + 1]
      const len = Math.hypot(c.x - a.x, c.y - a.y)
      const ang = Math.atan2(c.x - a.x, a.y - c.y) // shape y is world -z
      k.add('paint', box(0.12, rail, len), M((a.x + c.x) / 2, deck + rail / 2, -(a.y + c.y) / 2, ang), railCol ?? col)
      k.add('oak', box(0.2, 0.08, len), M((a.x + c.x) / 2, deck + rail + 0.03, -(a.y + c.y) / 2, ang), '#7a5a3a')
    }
  return hs
}

// ---------------------------------------------------------------- painters
export function plimsoll(g, W, H) {
  g.fillStyle = '#141416'
  g.fillRect(0, 0, W, H)
  const by = H * 0.8 // the bar: the plate sits so it is just awash
  g.fillStyle = '#efe3c2'
  g.strokeStyle = '#efe3c2'
  g.lineWidth = W * 0.035
  g.beginPath()
  g.arc(W * 0.42, by, H * 0.2, 0, Math.PI * 2)
  g.stroke()
  g.fillRect(W * 0.12, by - H * 0.035, W * 0.6, H * 0.07)
  g.font = `700 ${H * 0.1}px ${FONTS.gill}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('L', W * 0.22, by - H * 0.14)
  g.fillText('R', W * 0.62, by - H * 0.14)
  g.fillStyle = '#c8191e'
  g.font = `700 ${H * 0.2}px ${FONTS.slab}`
  fit(g, 'OVERLADEN', W / 2, H * 0.16, W * 0.92, H * 0.2, FONTS.slab, '700')
  g.fillStyle = '#efe3c2'
  g.font = `700 ${H * 0.09}px ${FONTS.gill}`
  g.fillText('LOAD LINE · 31G', W / 2, H * 0.36)
}
// a stencilled tarpaulin face
export function tarp(big, sub) {
  return (g, W, H) => {
    g.fillStyle = '#cdbb92'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(80,60,30,${hash(i * 1.7) * 0.14})`
      g.fillRect(hash(i) * W, hash(i * 3.3) * H, 4 + hash(i * 2.1) * 30, 2 + hash(i * 5.3) * 8)
    }
    // rain-dark at the hem
    const gr = g.createLinearGradient(0, H * 0.6, 0, H)
    gr.addColorStop(0, 'rgba(40,30,20,0)')
    gr.addColorStop(1, 'rgba(40,30,20,0.35)')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(30,22,14,0.9)'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, big, W / 2, H * 0.37, W * 0.84, H * 0.62, FONTS.slab, '700')
    fit(g, sub, W / 2, H * 0.83, W * 0.9, H * 0.19, FONTS.slab, '700')
  }
}
// the capacity gauge: per cent full, the needle (red glass) is geometry
export function gauge(g, W, H, { title = 'nvme0', sub = '31G used · 0 free' } = {}) {
  const cx = W / 2
  const cy = H / 2
  const R = W / 2
  g.fillStyle = '#0d0b09'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#efe6cf'
  g.beginPath()
  g.arc(cx, cy, R - 2, 0, Math.PI * 2)
  g.fill()
  const a0 = Math.PI * 0.75
  const a1 = Math.PI * 2.25
  g.strokeStyle = '#c8191e'
  g.lineWidth = R * 0.1
  g.beginPath()
  g.arc(cx, cy, R * 0.76, a0 + (a1 - a0) * 0.88, a1)
  g.stroke()
  g.strokeStyle = '#1a1612'
  g.fillStyle = '#1a1612'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i <= 50; i++) {
    const a = a0 + (a1 - a0) * (i / 50)
    const big = i % 5 === 0
    g.lineWidth = big ? 4 : 2
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86)
    g.lineTo(cx + Math.cos(a) * R * (big ? 0.72 : 0.79), cy + Math.sin(a) * R * (big ? 0.72 : 0.79))
    g.stroke()
    if (i % 10 === 0) {
      g.font = `700 ${R * 0.12}px ${FONTS.didot}`
      g.fillText(`${i * 2}`, cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.6)
    }
  }
  g.font = `700 ${R * 0.16}px ${FONTS.didot}`
  g.fillText(title, cx, cy - R * 0.3)
  g.font = `600 ${R * 0.085}px ${FONTS.gill}`
  g.fillText('PER CENT FULL', cx, cy - R * 0.14)
  g.fillStyle = '#c8191e'
  g.font = `700 ${R * 0.2}px ${FONTS.didot}`
  g.fillText('100%', cx, cy + R * 0.42)
  g.fillStyle = '#1a1612'
  g.font = `600 ${R * 0.08}px ${FONTS.gill}`
  g.fillText(sub, cx, cy + R * 0.62)
}
// a hull name, painted (cream on the hull colour)
export const hullName = (name, bg, fg = '#efe3c2', font = FONTS.didot) => (g, W, H) => {
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  fit(g, name, W / 2, H * 0.54, W * 0.94, H * 0.82, font, '700')
}

// ---------------------------------------------------------------- nvme0: the overladen paddle steamer
// k: a ship kit; returns { paddle: { geo, pos }, lights, puffs, streaks } in ship-local coordinates
export function steamer(k) {
  const { add, sign, plate } = k
  const L = 44
  const B = 8.4
  const deck = 1.0 // sitting low: she is full
  const res = { lights: [], puffs: [], streaks: [] }
  hull(k, { L, B, deck })
  // fenders on the quay side
  for (let i = 0; i < 6; i++) add('rubber', cyl(0.28, 0.28, 1.1, 8), M(-15 + i * 6.2, deck - 0.4, -B / 2 - 0.25), '#2a2420')
  // the Plimsoll mark both sides: the bar's top just awash (she is over her load line)
  plate(2.0, 1.36, plimsoll, M(-11, 0.42, -B / 2 * 1.035 - 0.02, Math.PI), { ppm: 170 })
  // (sea side: under the capacity gauge and the 100 % stack, one FULL read)
  plate(3.0, 2.0, plimsoll, M(8, 0.62, B / 2 * 1.035 + 0.03, 0), { ppm: 170 })
  // name boards on the bulwark, cream on black, both sides, fore and aft
  for (const s of [-1, 1])
    for (const x of [12.5, -16.5]) sign(4.6, 0.8, [{ t: 'nvme0', f: FONTS.didot }], { bg: '#141416', fg: C.cream, ppm: 200, rivets: false, key: C.brass }, M(x, deck + 0.45, s * (B / 2 + 0.09), s < 0 ? Math.PI : 0))
  // deckhouse with gaslit saloon windows
  add('paint', box(18, 2.6, 5.2), M(1, deck + 1.3, 0), '#d8ccb0')
  add('paint', box(18.6, 0.2, 5.8), M(1, deck + 2.7, 0), '#5a3a22')
  add('paint', box(18.1, 0.3, 5.3), M(1, deck + 0.15, 0), '#3a2a1c')
  for (let i = 0; i < 11; i++)
    for (const s of [-1, 1]) {
      if (s > 0 && i >= 9) continue // the capacity gauge hangs here
      const lit = hash(i * 3 + s) < (s > 0 ? 0.8 : 0.6)
      add('window', new THREE.PlaneGeometry(0.8, 0.9), M(-7.2 + i * 1.6, deck + 1.5, s * 2.62, s < 0 ? Math.PI : 0), lit ? new THREE.Color(1.8, 1.3, 0.8) : new THREE.Color(0.1, 0.1, 0.14))
    }
  // saloon doors at the ends
  for (const x of [-8.02, 10.02]) add('paint', box(0.06, 2.0, 1.1), M(x, deck + 1.05, 0), '#3a4a3a')
  // paddle boxes: the drum (upper half), a sunburst face, the brass rim;
  // the wheel (one mesh, both sides, it turns) shows churning below them
  const AX = 1.8 // axle height
  const RB = 4.3 // box radius
  const W = { r: 3.7, pz: B / 2 + 1.3 }
  for (const s of [-1, 1]) {
    const pz = s * W.pz
    const arc = new THREE.CylinderGeometry(RB, RB, 2.5, 28, 1, true, 0, Math.PI)
    arc.rotateX(Math.PI / 2)
    add('paint', arc, M(1, AX, pz, 0, 0, Math.PI / 2), '#d8ccb0')
    // the face: half disc, sunburst slots, the rim, the company plate
    const fz = pz + s * 1.27
    const face = new THREE.CircleGeometry(RB, 28, 0, Math.PI)
    add('paint', face, M(1, AX, fz, s < 0 ? Math.PI : 0), '#e2d6b8')
    add('paint', face.clone(), M(1, AX, pz - s * 1.27, s < 0 ? 0 : Math.PI), '#b8ac90')
    for (let i = 0; i < 13; i++) {
      if (i % 2) continue
      const a = ((i + 0.5) / 13) * Math.PI
      const wdg = new THREE.CircleGeometry(RB * 0.84, 3, a - Math.PI / 26, Math.PI / 13)
      add('paint', wdg, M(1, AX, fz + s * 0.02, s < 0 ? Math.PI : 0), '#1b2a4a')
    }
    add('paint', new THREE.CircleGeometry(RB * 0.3, 16, 0, Math.PI), M(1, AX, fz + s * 0.03, s < 0 ? Math.PI : 0), '#1b2a4a')
    add('brass', new THREE.TorusGeometry(RB, 0.09, 6, 32, Math.PI), M(1, AX, fz, s < 0 ? Math.PI : 0), C.brass)
    add('brass', new THREE.TorusGeometry(RB * 0.86, 0.05, 5, 28, Math.PI), M(1, AX, fz + s * 0.02, s < 0 ? Math.PI : 0), C.brass)
    add('paint', box(RB * 2 + 0.3, 0.22, 2.7), M(1, AX - 0.05, pz), '#5a3a22')
    plate(
      5.0,
      1.5,
      (g, w, h) => {
        g.fillStyle = '#e8dcc0'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#1b2a4a'
        g.lineWidth = h * 0.04
        g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9)
        g.fillStyle = '#1b2a4a'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, 'nvme0', w / 2, h * 0.3, w * 0.7, h * 0.34, FONTS.didot, '700')
        // the disk's size: one of the two numbers that carry the full-disk story
        g.fillStyle = '#c8191e'
        fit(g, '31G · FULL', w / 2, h * 0.7, w * 0.86, h * 0.34, FONTS.slab, '700')
      },
      M(1, AX + 0.85, fz + s * 0.05, s < 0 ? Math.PI : 0),
      { ppm: 200 },
    )
    // the sponson: the box's black skirt and ends close it down to a hand
    // above the water, so only the lowest floats show, churning, at the line
    const sk = AX - 0.1 - 0.35
    add('paint', box(RB * 2 + 0.3, sk, 0.1), M(1, 0.35 + sk / 2, fz), '#141416')
    for (const e of [-1, 1]) add('paint', box(0.1, sk, 2.5), M(1 + e * (RB + 0.1), 0.35 + sk / 2, pz), '#141416')
    add('brass', box(RB * 2 + 0.3, 0.06, 0.04), M(1, 0.38, fz + s * 0.05), C.brass)
    // the green starboard light (sea side) / a white one to port
    if (s > 0) {
      add('paint', box(0.5, 0.7, 0.3), M(1 + RB + 0.5, deck + 2.4, pz + 0.9), '#141416')
      k.globe(1 + RB + 0.5, deck + 2.45, pz + 1.08, 0.2, new THREE.Color(0.6, 3.2, 1.2))
    }
  }
  // the wheel: hub, spokes, floats, two rims, on both sides (rotates about z)
  {
    const parts = []
    const dark = '#2a1c16'
    for (const s of [-1, 1]) {
      const z0 = s * W.pz
      parts.push([cyl(0.35, 0.35, 2.3, 10), M(0, 0, z0, 0, Math.PI / 2), dark])
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        for (const dz of [-0.75, 0.75]) parts.push([box(0.12, W.r, 0.12), new THREE.Matrix4().makeRotationZ(a).multiply(M(0, W.r / 2, z0 + dz)), dark])
        parts.push([box(0.14, 0.95, 2.0), new THREE.Matrix4().makeRotationZ(a).multiply(M(0, W.r - 0.45, z0)), '#6a4a2a'])
      }
      for (const dz of [-0.75, 0.75]) parts.push([new THREE.TorusGeometry(W.r - 0.6, 0.07, 4, 32), M(0, 0, z0 + dz), dark])
    }
    // the shaft through the hull
    parts.push([cyl(0.25, 0.25, B + 4, 8), M(0, 0, 0, 0, Math.PI / 2), dark])
    res.paddle = { geo: coloured(parts), pos: [1, AX, 0] }
  }
  // the bridge between the paddle boxes, the wheel and the binnacle
  add('oak', box(1.6, 0.15, B + 5), M(1, deck + 4.4, 0), '#7a5a3a')
  for (const dx of [-0.75, 0.75]) add('iron', box(0.05, 0.05, B + 5), M(1 + dx, deck + 5.4, 0), C.iron)
  for (let i = 0; i < 10; i++) for (const dx of [-0.75, 0.75]) add('iron', box(0.04, 1, 0.04), M(1 + dx, deck + 4.9, -(B + 5) / 2 + i * ((B + 5) / 9)), C.iron)
  for (const z of [-2, 2]) add('iron', cyl(0.08, 0.08, 1.7, 6), M(1, deck + 3.55, z), C.iron)
  add('brass', cyl(0.3, 0.3, 0.9, 12), M(1, deck + 4.95, 0.9), C.brass)
  add('oak', new THREE.TorusGeometry(0.55, 0.05, 5, 16), M(1, deck + 5.1, -0.5, Math.PI / 2), '#5a3a22')
  // funnels, buff with black tops and a brass ring
  for (const fx of [-4, 7]) {
    add('paint', cyl(0.95, 1.0, 10, 20), M(fx, deck + 5.5, 0), '#c8a874')
    add('paint', cyl(0.97, 0.97, 1.4, 20), M(fx, deck + 9.9, 0), '#141416')
    add('brass', new THREE.TorusGeometry(0.97, 0.07, 6, 24), M(fx, deck + 7.0, 0, 0, Math.PI / 2), C.brass)
    for (const s of [-1, 1]) add('iron', tubeAlong([[fx, deck + 8.5, 0], [fx, deck + 2.7, s * 2.7]], 0.02, 2, 3), null, C.iron)
    res.puffs.push({ pos: [fx, deck + 11, 0], rate: 0.32, n: 16, rise: 16, size: 5, col: [0.38, 0.38, 0.42], a: 0.55, seed: fx + 11, wind: [-6, 0, -2] })
  }
  // masts, stays, the masthead lamps: a tall main aft with its yard; forward
  // only a short stem mast with no yard (a tall yarded foremast stood dead
  // centre in cold_open@0, crossing DMA 2's jib like a lamp post)
  const MA = -20.5
  const MF = 20
  const MFH = 6.5
  for (const [mx, mh, yard] of [[MA, 16, true], [MF, MFH, false]]) {
    add('oak', cyl(0.13, 0.22, mh, 8), M(mx, deck + mh / 2, 0), '#6a4a2a')
    if (yard) add('oak', cyl(0.07, 0.07, 5, 6), M(mx, deck + mh * 0.75, 0, 0, Math.PI / 2), '#6a4a2a')
    for (const s of [-1, 1]) add('iron', tubeAlong([[mx, deck + mh, 0], [mx - 2, deck + 0.9, s * (B / 2 - 0.4)]], 0.02, 2, 3), null, C.iron)
    k.globe(mx, deck + mh + 0.35, 0, 0.18)
  }
  add('iron', tubeAlong([[MA, deck + 16, 0], [-4, deck + 10.5, 0], [7, deck + 10.5, 0], [MF, deck + MFH, 0]], 0.025, 20, 3), null, C.iron)
  add('iron', tubeAlong([[MA, deck + 15, 0], [-L / 2 - 0.2, deck + 1, 0]], 0.025, 2, 3), null, C.iron)
  add('iron', tubeAlong([[MF, deck + MFH - 0.4, 0], [L / 2, deck + 0.9, 0]], 0.025, 2, 3), null, C.iron)
  // a red pennant at the main: FULL (the one red on her, with the needle)
  {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(2.2, -0.26)
    s.lineTo(0, -0.55)
    s.closePath()
    add('red', new THREE.ShapeGeometry(s), M(MA, deck + 15.7, 0), 0xffffff)
    add('red', new THREE.ShapeGeometry(s), M(MA, deck + 15.7, 0, Math.PI), 0xffffff)
  }
  // cargo: two tarpaulined stacks fore and aft, roped down, stencilled with what she carries
  for (const [cx, len, big, sub] of [[-14.5, 9, '31G', 'BLOCKS · nvme0 · NO SPACE'], [15, 7, '100%', '31G OF 31G · NO SPACE']]) {
    const th = 2.6
    const tw = 6.0
    add('paint', box(len, th, tw), M(cx, deck + th / 2, 0), '#cdbb92')
    const crown = new THREE.CylinderGeometry(tw / 2, tw / 2, len, 20, 1, false, -Math.PI / 2, Math.PI)
    crown.rotateZ(Math.PI / 2)
    add('paint', crown, M(cx, deck + th, 0, 0, 0, 0, 1, 0.32, 1), '#c2b088')
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('oak', box(0.9, 0.5, 0.9), M(cx + sx * (len / 2 - 0.3), deck + 0.25, sz * (tw / 2 - 0.3)), '#9a7a4a')
    for (let i = 0; i < 4; i++) {
      const bx = cx - len / 2 + (len / 4) * (i + 0.5)
      const pts = [[bx, deck + 0.2, -tw / 2 - 0.05]]
      for (let j = 0; j <= 12; j++) {
        const a = Math.PI * (j / 12)
        pts.push([bx, deck + th + Math.sin(a) * (tw / 2) * 0.32 + 0.04, -Math.cos(a) * (tw / 2 + 0.04)])
      }
      pts.push([bx, deck + 0.2, tw / 2 + 0.05])
      add('rubber', tubeAlong(pts, 0.045, 30, 4), null, '#5a4a30')
    }
    // the stencilled face stands clear of the bulwark rail (deck + 1.05)
    for (const s of [-1, 1]) plate(len - 1.2, th - 1.1, tarp(big, sub), M(cx, deck + th / 2 + 0.5, s * (tw / 2 + (s > 0 ? 0.02 : 0.05)), s < 0 ? Math.PI : 0), { ppm: s > 0 ? 110 : 60 })
  }
  // the capacity gauge on the deckhouse, facing the sea (and the lens)
  {
    const gx = 8.0
    const gz = 2.6
    const gy = deck + 1.6
    add('brass', cyl(1.0, 1.0, 0.25, 28), M(gx, gy, gz + 0.12, 0, Math.PI / 2), C.brass)
    plate(1.8, 1.8, (g, w, h) => gauge(g, w, h), M(gx, gy, gz + 0.26, 0), { ppm: 240, circle: true })
    // the needle hard over at 100 (red glass)
    add('red', box(0.06, 0.72, 0.02).translate(0, 0.3, 0), M(gx, gy, gz + 0.29, 0, 0, -Math.PI * 0.75), 0xffffff)
    add('brass', cyl(0.07, 0.07, 0.06, 10), M(gx, gy, gz + 0.3, 0, Math.PI / 2), C.brass)
  }
  // practical: a deck lamp over the sea side, thrown onto the Plimsoll plate,
  // the gauge and the 100 % tarp (one FULL read)
  res.lights.push({ pos: [8, deck + 3, B / 2 + 1.5], color: 0xffb060, intensity: 22, distance: 22 })
  // the paddles churning a low white wash at the sponson
  for (const dx of [-2, 2]) res.puffs.push({ pos: [1 + dx, 0.15, W.pz + 1.5], rate: 0.7, n: 6, rise: 0.4, size: 1.3, col: [0.78, 0.8, 0.84], a: 0.5, seed: 140 + dx, wind: [-2.2, 0, 0.6] })
  res.streaks.push([1, B / 2 + 1.5, 12, 2.6])
  res.streaks.push([MA, B / 2 + 1, 0.6, 10])
  return res
}

// ---------------------------------------------------------------- eth0: the tug and its packet lighters
export function tug(k, { lighters = [[-13.5, -1.4, -0.12], [-22, -3.8, -0.22], [-30.5, -7.2, -0.3]] } = {}) {
  const { add, sign, plate } = k
  const L = 15
  const B = 5
  const deck = 1.4
  const res = { puffs: [], streaks: [] }
  hull(k, { L, B, deck, depth: 3, col: '#1b2a4a', band: '#d8ccb0', gilt: false, rail: 0.7, seg: 8 })
  add('paint', box(4.5, 2.4, 3.2), M(1, deck + 1.2, 0), '#d8ccb0')
  add('paint', box(5, 0.18, 3.6), M(1, deck + 2.5, 0), '#5a3a22')
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add('window', new THREE.PlaneGeometry(0.7, 0.8), M(-0.3 + i * 1.3, deck + 1.3, s * 1.61, s < 0 ? Math.PI : 0), new THREE.Color(1.8, 1.3, 0.8))
  add('paint', cyl(0.7, 0.75, 5.5, 16), M(-2, deck + 3.2, 0), '#c8a874')
  add('paint', cyl(0.72, 0.72, 0.9, 16), M(-2, deck + 5.6, 0), '#141416')
  res.puffs.push({ pos: [-2, deck + 6.2, 0], rate: 0.4, n: 12, rise: 12, size: 3.6, col: [0.36, 0.36, 0.4], a: 0.55, seed: 77, wind: [-5, 0, -1] })
  // towing hook, bitts, fenders
  add('iron', cyl(0.18, 0.18, 0.8, 8), M(-L / 2 + 1.2, deck + 0.4, 0), C.iron)
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add('rubber', new THREE.TorusGeometry(0.3, 0.12, 6, 10), M(-5 + i * 2.4, deck - 0.5, s * (B / 2 + 0.1)), '#2a2420')
  add('paint', new THREE.TorusGeometry(0.9, 0.35, 6, 14), M(L / 2 - 0.2, deck - 0.6, 0, Math.PI / 2), '#2a2420')
  for (const s of [-1, 1]) {
    plate(2.4, 0.56, hullName('eth0', '#1b2a4a'), M(4.2, deck - 0.6, s * (B / 2 + 0.04), s < 0 ? Math.PI : 0), { ppm: 220 })
    sign(3.0, 0.62, [{ t: 'eth0', f: FONTS.didot }, { t: 'network tug', f: FONTS.gill }], { bg: '#1b2a4a', fg: C.cream, sizes: [60, 24], ppm: 200 }, M(1, deck + 2.15, s * 1.62, s < 0 ? Math.PI : 0))
  }
  k.globe(1, deck + 3.1, 0, 0.16, new THREE.Color(0.8, 3.2, 1.1))
  add('oak', cyl(0.1, 0.12, 4, 6), M(3, deck + 4.4, 0), '#6a4a2a')
  k.globe(3, deck + 6.5, 0, 0.16)
  res.streaks.push([1, B / 2 + 0.8, 1.6, 6])
  // the tow line and the packet lighters: numbered sacks and crates under a net
  const tow = [[-L / 2 + 1.2, deck + 0.7, 0]]
  lighters.forEach(([lx, lz, ry], i) => {
    const m = (x, y, z, r = 0) => M(lx, 0, lz, ry).multiply(M(x, y, z, r))
    add('paint', box(6.5, 1.3, 3.2), m(0, 0.15, 0), '#2a2420')
    add('paint', box(6.6, 0.16, 3.3), m(0, 0.82, 0), '#d8ccb0')
    add('oak', box(6.2, 0.1, 2.9), m(0, 0.82, 0), '#7a5a3a')
    for (let j = 0; j < 5; j++) add('oak', box(1.1, 0.8 + 0.2 * (j % 2), 1.1), m(-2.3 + j * 1.15, 1.3 + 0.1 * (j % 2), j % 2 ? 0.6 : -0.6), ['#9a7a4a', '#a8885a', '#8a6a3c'][j % 3])
    add('paint', box(4.4, 0.9, 1.1), m(0.2, 1.3, j2(i)), '#b8ac90')
    for (const s of [-1, 1])
      plate(
        1.7,
        0.52,
        (g, w, h) => {
          g.fillStyle = '#2a2420'
          g.fillRect(0, 0, w, h)
          g.fillStyle = '#efe3c2'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          fit(g, `pkt ${i + 1} · ${['SYN', 'ACK', 'DATA'][i]}`, w / 2, h / 2 + 1, w * 0.9, h * 0.56, FONTS.slab, '700')
        },
        m(0, 0.2, s * 1.62, s < 0 ? Math.PI : 0),
        { ppm: 200 },
      )
    const p = (x) => new THREE.Vector3(x, 0.9, 0).applyMatrix4(M(lx, 0, lz, ry)).toArray()
    tow.push(p(3.2), p(-3.2))
  })
  for (let i = 0; i < tow.length - 1; i += 2) add('rubber', tubeAlong(catenary(tow[i], tow[i + 1], 0.4, 8), 0.045, 8, 4), null, '#6a5a3a')
  return res
}
const j2 = (i) => (i % 2 ? -0.5 : 0.5)

// ---------------------------------------------------------------- the launches: input0, snd0, usb1
// a small steam launch: varnished canopy, a tall brass-coloured funnel, a
// name on the bow, and what she carries
export function launch(k, { name, len, beam, hullCol, kind = '' }) {
  const { add, plate } = k
  const deck = 0.75
  const res = { puffs: [], streaks: [] }
  hull(k, { L: len, B: beam, deck, depth: 2, col: hullCol, band: '#d8ccb0', gilt: false, rail: 0.35, railCol: '#5a3a22', seg: 8 })
  // canopy on stanchions
  const cl = len * 0.45
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('brass', cyl(0.04, 0.04, 1.7, 6), M(-len * 0.08 + sx * cl * 0.45, deck + 0.85, sz * beam * 0.36), C.brass)
  add('paint', box(cl, 0.08, beam * 0.86), M(-len * 0.08, deck + 1.74, 0), '#e2d6b8')
  add('paint', box(cl + 0.1, 0.18, 0.06), M(-len * 0.08, deck + 1.64, beam * 0.43), '#1b2a4a')
  add('paint', box(cl + 0.1, 0.18, 0.06), M(-len * 0.08, deck + 1.64, -beam * 0.43), '#1b2a4a')
  // benches
  for (const s of [-1, 1]) add('oak', box(cl * 0.9, 0.35, 0.4), M(-len * 0.08, deck + 0.2, s * beam * 0.3), '#7a5a3a')
  // the funnel and boiler
  add('paint', cyl(0.45, 0.5, 0.9, 12), M(len * 0.2, deck + 0.45, 0), '#2a2420')
  add('paint', cyl(0.16, 0.18, 2.6, 10), M(len * 0.2, deck + 1.8, 0), '#c9a35a')
  add('paint', cyl(0.19, 0.19, 0.3, 10), M(len * 0.2, deck + 3.2, 0), '#141416')
  res.puffs.push({ pos: [len * 0.2, deck + 3.4, 0], rate: 0.35, n: 8, rise: 7, size: 1.8, col: [0.4, 0.4, 0.44], a: 0.45, seed: len * 7.3, wind: [-3, 0, -1] })
  // a lantern on the canopy
  k.globe(-len * 0.08 - cl * 0.45, deck + 1.95, 0, 0.13)
  for (const s of [-1, 1]) plate(Math.min(2.4, len * 0.24), 0.42, hullName(name, hullCol), M(len * 0.32, deck - 0.42, s * beam * 0.38 + s * 0.06, s < 0 ? Math.PI - 0.25 : 0.25), { ppm: 220 })
  if (kind === 'horn') {
    // snd0: a brass steam horn on a stand, a speaking trumpet's mouth to the sea
    const horn = new THREE.CylinderGeometry(0.06, 0.5, 1.8, 16, 1, true)
    add('brass', horn, M(-len * 0.32, deck + 1.6, 0.2, 0, Math.PI / 2 - 0.15), C.brass)
    add('brass', cyl(0.06, 0.06, 1.0, 8), M(-len * 0.32, deck + 1.0, -0.6), C.brass)
  } else if (kind === 'crate') {
    // usb1: a sealed crate, stencilled, tied down
    add('oak', box(1.6, 1.0, 1.3), M(-len * 0.3, deck + 0.5, 0), '#9a7a4a')
    plate(1.4, 0.5, (g, w, h) => {
      g.fillStyle = '#9a7a4a'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(30,22,14,0.9)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'usb1 · 16G', w / 2, h / 2 + 1, w * 0.9, h * 0.6, FONTS.slab, '700')
    }, M(-len * 0.3, deck + 0.55, 0.66, 0), { ppm: 200 })
  } else if (kind === 'keys') {
    // input0: a pilot's bell on a post; she runs the keystrokes in
    add('brass', new THREE.LatheGeometry([[0.02, 0], [0.22, 0], [0.18, 0.1], [0.12, 0.32], [0.02, 0.34]].map(([r, y]) => new THREE.Vector2(r, y)), 12), M(-len * 0.3, deck + 1.1, 0), C.brass)
    add('oak', cyl(0.05, 0.05, 1.1, 6), M(-len * 0.3, deck + 0.55, 0), '#6a4a2a')
  }
  return res
}

// ---------------------------------------------------------------- the Swap Barge: memory kept afloat
export function swapBarge(k) {
  const { add, plate } = k
  const L = 22
  const B = 7
  const deck = 1.1
  const res = { puffs: [], streaks: [], lights: [] }
  // a square-ended dumb barge
  add('paint', box(L, 2.6, B), M(0, deck - 1.3, 0), '#2a2420')
  add('paint', box(L + 0.06, 0.3, B + 0.06), M(0, deck - 0.4, 0), '#d8ccb0')
  for (const s of [-1, 1]) add('paint', box(1.2, 2.4, B - 0.4), M(s * (L / 2 + 0.35), deck - 1.2, 0, 0, 0, s * 0.5), '#2a2420')
  add('oak', box(L - 0.4, 0.1, B - 0.4), M(0, deck + 0.02, 0), '#6a5a42')
  // coamings and the hold: cream page crates, numbered, stacked two high, and
  // the main tarp forward with SWAP painted on its crown (pages going out)
  add('paint', box(13, 0.7, 5), M(1, deck + 0.35, 0), '#3a2a1c')
  const hold = deck + 0.7
  const pageNo = (i) => `PG ${(0x3f10 + i * 37).toString(16).toUpperCase()}`
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      for (let lv = 0; lv < 2; lv++) {
        if (lv && j !== 2 && hash(i * 5.1 + j * 1.7) < 0.4) continue
        add('paint', box(1.38, 0.98, 1.38), M(-4.6 + i * 1.5, hold + 0.5 + lv, (j - 1) * 1.5), ['#e2d6b8', '#d8ccb0', '#e8dcc0'][(i + j + lv) % 3])
      }
  // their numbered stencils, one painted face per stack (sea side)
  plate(
    5.9,
    1.9,
    (g, w, h) => {
      g.fillStyle = '#ddd1b2'
      g.fillRect(0, 0, w, h)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let i = 0; i < 4; i++)
        for (let lv = 0; lv < 2; lv++) {
          const x0 = (i / 4) * w
          const y0 = (1 - (lv + 1) / 2) * h
          g.strokeStyle = 'rgba(40,30,20,0.55)'
          g.lineWidth = h * 0.025
          g.strokeRect(x0 + 2, y0 + 2, w / 4 - 4, h / 2 - 4)
          g.fillStyle = 'rgba(30,22,14,0.88)'
          fit(g, pageNo(i * 2 + lv), x0 + w / 8, y0 + h * 0.2, w * 0.21, h * 0.17, FONTS.slab, '700')
          g.fillStyle = 'rgba(30,22,14,0.6)'
          fit(g, '→ SWAP', x0 + w / 8, y0 + h * 0.36, w * 0.17, h * 0.09, FONTS.slab, '700')
        }
    },
    M(-2.35, hold + 1.0, 2.21, 0),
    { ppm: 120 },
  )
  {
    const len = 5.6
    const tw = 4.6
    const x = 4.4
    const crown = new THREE.CylinderGeometry(tw / 2, tw / 2, len, 16, 1, false, -Math.PI / 2, Math.PI)
    crown.rotateZ(Math.PI / 2)
    add('paint', box(len, 1.4, tw), M(x, hold + 0.7, 0), '#cdbb92')
    add('paint', crown, M(x, hold + 1.4, 0, 0, 0, 0, 1, 0.28, 1), '#c2b088')
    for (let i = 0; i < 4; i++) {
      const bx = x - len / 2 + (len / 4) * (i + 0.5)
      const pts = [[bx, hold + 0.1, -tw / 2 - 0.05]]
      for (let j = 0; j <= 10; j++) {
        const a = Math.PI * (j / 10)
        pts.push([bx, hold + 1.4 + Math.sin(a) * (tw / 2) * 0.28 + 0.04, -Math.cos(a) * (tw / 2 + 0.04)])
      }
      pts.push([bx, hold + 0.1, tw / 2 + 0.05])
      add('rubber', tubeAlong(pts, 0.04, 24, 4), null, '#5a4a30')
    }
    // the name on a board lashed over the crown, turned up to the sky and
    // out to sea (its foot on the canvas), with a batten behind it
    add('oak', box(4.4, 0.1, 0.1), M(x, hold + 2.35, 0.25), '#5a3a22')
    for (const dx of [-2, 2]) add('oak', box(0.08, 0.5, 0.08), M(x + dx, hold + 2.15, 0.3), '#5a3a22')
    plate(
      4.6,
      1.5,
      (g, w, h) => {
        g.fillStyle = '#cdbb92'
        g.fillRect(0, 0, w, h)
        g.fillStyle = 'rgba(30,22,14,0.9)'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, 'SWAP', w / 2, h * 0.38, w * 0.8, h * 0.6, FONTS.slab, '700')
        fit(g, 'PAGES OUT · HELD FOR RECALL', w / 2, h * 0.82, w * 0.9, h * 0.18, FONTS.slab, '700')
      },
      M(x, hold + 2.3, 1.0, 0, -0.96),
      { ppm: 120 },
    )
  }
  // the stern cabin with its stovepipe and lit windows (sides and fore end)
  add('paint', box(3.2, 1.6, 4.4), M(-8.6, deck + 0.8, 0), '#3a4a3a')
  add('paint', box(3.5, 0.14, 4.8), M(-8.6, deck + 1.65, 0), '#2a2420')
  for (const s of [-1, 1]) for (const dx of [-0.75, 0.75]) add('window', new THREE.PlaneGeometry(0.8, 0.7), M(-8.6 + dx, deck + 0.95, s * 2.21, s < 0 ? Math.PI : 0), new THREE.Color(2.0, 1.4, 0.8))
  for (const dz of [-1.1, 1.1]) add('window', new THREE.PlaneGeometry(0.7, 0.7), M(-6.99, deck + 0.95, dz, Math.PI / 2), new THREE.Color(2.0, 1.4, 0.8))
  add('paint', cyl(0.12, 0.12, 1.4, 8), M(-9.4, deck + 2.3, 0.9), '#141416')
  res.puffs.push({ pos: [-9.4, deck + 3.1, 0.9], rate: 0.2, n: 6, rise: 5, size: 1.4, col: [0.42, 0.42, 0.46], a: 0.4, seed: 51, wind: [-2.5, 0, -1] })
  res.streaks.push([-8.6, B / 2 + 0.6, 1.2, 5])
  // a stumpy mast with its masthead lamp
  add('oak', cyl(0.12, 0.16, 6, 8), M(8.5, deck + 3, 0), '#6a4a2a')
  add('iron', box(0.5, 0.06, 0.5), M(8.5, deck + 6.0, 0), C.iron)
  add('iron', new THREE.ConeGeometry(0.34, 0.28, 6), M(8.5, deck + 6.7, 0), C.iron)
  k.globe(8.5, deck + 6.3, 0, 0.24)
  res.streaks.push([8.5, B / 2 + 1, 0.6, 8])
  // her name on both quarters: cream on tar, in a brass keyline
  for (const s of [-1, 1])
    plate(
      6.0,
      1.05,
      (g, w, h) => {
        g.fillStyle = '#2a2420'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#c9a35a'
        g.lineWidth = h * 0.05
        g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84)
        g.fillStyle = '#efe3c2'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, 'SWAP', w / 2, h * 0.4, w * 0.6, h * 0.5, FONTS.copper, '700')
        fit(g, 'memory afloat · pages out, held for recall', w / 2, h * 0.76, w * 0.86, h * 0.17, FONTS.gill, '600')
      },
      M(-1, 0.58, s * (B / 2 + 0.06), s < 0 ? Math.PI : 0),
      { ppm: 160 },
    )
  return res
}

// ---------------------------------------------------------------- wlan0: the ferry at the NIC pier
export function ferry(k, { name = 'wlan0' } = {}) {
  const { add, sign } = k
  const L = 17
  const B = 5.4
  const deck = 1.3
  const res = { puffs: [], streaks: [] }
  hull(k, { L, B, deck, depth: 2.6, col: '#1f3a30', band: '#d8ccb0', gilt: true, rail: 0.7, seg: 8 })
  add('paint', box(9, 2.2, 4.2), M(-0.5, deck + 1.1, 0), '#d8ccb0')
  add('paint', box(9.6, 0.16, 4.8), M(-0.5, deck + 2.28, 0), '#3a2a1c')
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add('window', new THREE.PlaneGeometry(0.75, 0.8), M(-4.2 + i * 1.45, deck + 1.3, s * 2.11, s < 0 ? Math.PI : 0), hash(i + s * 7) < 0.8 ? new THREE.Color(1.7, 1.25, 0.8) : new THREE.Color(0.1, 0.1, 0.14))
  add('paint', cyl(0.55, 0.6, 3.6, 14), M(1.5, deck + 4, 0), '#c8a874')
  add('paint', cyl(0.57, 0.57, 0.6, 14), M(1.5, deck + 5.9, 0), '#141416')
  res.puffs.push({ pos: [1.5, deck + 6.3, 0], rate: 0.3, n: 10, rise: 10, size: 3, col: [0.38, 0.38, 0.42], a: 0.5, seed: 91, wind: [-5, 0, -1] })
  // the aerial: a tall mast with a wire cage (she listens for the shore)
  add('oak', cyl(0.08, 0.12, 9, 6), M(-4.6, deck + 4.5, 0), '#6a4a2a')
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    add('iron', tubeAlong([[-4.6, deck + 9, 0], [-4.6 + Math.cos(a) * 0.5, deck + 7.5, Math.sin(a) * 0.5], [-4.6, deck + 6, 0]], 0.02, 6, 3), null, C.iron)
  }
  k.globe(-4.6, deck + 9.2, 0, 0.14, new THREE.Color(0.6, 3.0, 1.2))
  for (const s of [-1, 1]) sign(3.2, 0.62, [{ t: name, f: FONTS.didot }, { t: 'ferry · packets outward', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [60, 22], ppm: 200 }, M(-0.5, deck + 2.0, s * 2.13, s < 0 ? Math.PI : 0))
  res.streaks.push([-0.5, B / 2 + 0.8, 3.5, 3])
  return res
}

// ---------------------------------------------------------------- modprobe: the barge bringing a module section in
export function moduleBarge(k) {
  const { add, plate } = k
  const L = 14
  const B = 6
  const deck = 1.0
  add('paint', box(L, 2.2, B), M(0, deck - 1.1, 0), '#2a2420')
  add('paint', box(L + 0.06, 0.26, B + 0.06), M(0, deck - 0.35, 0), '#d8ccb0')
  add('oak', box(L - 0.3, 0.1, B - 0.3), M(0, deck + 0.02, 0), '#6a5a42')
  // the prefab section: a cast-iron caisson with bolted flanges, slung for lifting
  add('paint', box(8, 1.0, 4), M(0, deck + 0.6, 0), '#34383c')
  for (const x of [-4, 4]) add('paint', box(0.16, 1.2, 4.2), M(x, deck + 0.6, 0), '#24272a')
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) add('brass', new THREE.SphereGeometry(0.07, 6, 4), M(-3.6 + i * 0.9, deck + 1.05, s * 2.02), C.brass)
  for (const x of [-2.6, 2.6]) add('iron', tubeAlong([[x, deck + 1.1, -2], [0, deck + 3.6, 0], [x, deck + 1.1, 2]], 0.03, 8, 3), null, C.iron)
  plate(3.2, 0.7, (g, w, h) => {
    g.fillStyle = '#34383c'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#efe3c2'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'vfat.ko', w / 2, h * 0.4, w * 0.8, h * 0.56, FONTS.slab, '700')
    fit(g, 'modprobe · bolt on at berth 4', w / 2, h * 0.82, w * 0.9, h * 0.18, FONTS.gill, '600')
  }, M(0, deck + 0.6, 2.03, 0), { ppm: 200 })
  for (const s of [-1, 1]) plate(3.4, 0.6, hullName('modprobe', '#2a2420'), M(-3, deck - 1.0, s * (B / 2 + 0.04), s < 0 ? Math.PI : 0), { ppm: 200 })
  k.globe(L / 2 - 0.8, deck + 1.6, 0, 0.14)
  add('iron', cyl(0.05, 0.05, 1.5, 6), M(L / 2 - 0.8, deck + 0.75, 0), C.iron)
  return { puffs: [], streaks: [] }
}

// ---------------------------------------------------------------- a noticeboard slip (uevents)
export const slip = (lines) => (g, W, H) =>
  paperSlip(g, W, H, () => {
    g.fillStyle = '#2a2018'
    g.textAlign = 'left'
    g.textBaseline = 'top'
    const s = H / (lines.length + 1.2)
    lines.forEach((l, i) => fit(g, l, W * 0.06, s * 0.5 + i * s, W * 0.88, s * 0.78, i ? FONTS.type : FONTS.slab, '700'))
  })

export { mats }
