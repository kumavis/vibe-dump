// Hardware: the steam-packet harbour. The disk nvme0 is an overladen paddle
// steamer, the network card eth0 a tug towing packet lighters, the interrupt
// exchange a semaphore mast, and the boot lighthouse far out.
import * as THREE from 'three'
import { M, box, cyl, tubeAlong, catenary, hash, rnd, FONTS, paper, fit } from './kit.js'
import { QZ, WATER } from './hall.js'
import { dial } from './street.js'

export function buildHarbour(c) {
  const { add, sign, plate, C } = c
  // ---------------------------------------------------------------- quay furniture
  for (let x = -46; x <= 56; x += 8) {
    add('iron', cyl(0.28, 0.34, 0.7, 12), M(x, 0.35, QZ - 0.6), C.iron)
    add('iron', cyl(0.36, 0.36, 0.12, 12), M(x, 0.75, QZ - 0.6), C.iron)
  }
  for (const x of [-40, -20, 0, 32]) c.lamp(x, 0, QZ - 1.6, Math.PI)
  // a hand crane
  {
    const x = -22
    const z = QZ - 3
    add('iron', cyl(0.8, 1.1, 1.2, 12), M(x, 0.6, z), C.ironGreen)
    add('iron', cyl(0.35, 0.45, 5.5, 10), M(x, 3.9, z), C.ironGreen)
    add('iron', tubeAlong([[x, 6.4, z], [x + 2, 8.4, z + 2.4], [x + 3.6, 9.4, z + 5.0]], 0.18, 10, 6), null, C.ironGreen)
    add('iron', tubeAlong([[x, 2.4, z], [x + 2.0, 5.6, z + 2.6], [x + 3.6, 9.2, z + 5.0]], 0.1, 10, 5), null, C.ironGreen)
    add('brass', cyl(0.5, 0.5, 0.5, 14), M(x - 0.6, 2.2, z, 0, 0, Math.PI / 2), C.brass)
    add('iron', cyl(0.02, 0.02, 6, 4), M(x + 3.6, 6.2, z + 5), 0x111111)
    add('iron', new THREE.TorusGeometry(0.25, 0.05, 6, 12, Math.PI * 1.5), M(x + 3.6, 3.0, z + 5), 0x111111)
  }
  // barrels and crates on the quay
  for (let k = 0; k < 12; k++) {
    const x = 26 + (k % 4) * 1.0 + rnd(k, -0.1, 0.1)
    const z = QZ - 4.5 - Math.floor(k / 4) * 1.0
    add('oak', cyl(0.42, 0.42, 1.1, 12, 1), M(x, 0.55, z), 0x8a5a30)
    add('iron', new THREE.TorusGeometry(0.43, 0.025, 4, 16), M(x, 0.25, z, 0, Math.PI / 2), C.iron)
    add('iron', new THREE.TorusGeometry(0.43, 0.025, 4, 16), M(x, 0.85, z, 0, Math.PI / 2), C.iron)
  }
  sign(3.4, 0.6, [{ t: 'DEVICE QUAY', f: FONTS.didot }, { t: 'hardware · moorings by major & minor number', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 20], ppm: 260 }, M(-8, 2.2, QZ - 1.0, 0), true)
  add('iron', box(0.12, 2.0, 0.12), M(-9.6, 1.0, QZ - 1.0), C.iron)
  add('iron', box(0.12, 2.0, 0.12), M(-6.4, 1.0, QZ - 1.0), C.iron)
  // gangway to the steamer
  add('oak', box(1.4, 0.12, 5.2, 1), M(8, -0.35, QZ + 2.3, 0, 0.13), 0x7a5a3a)
  for (const dx of [-0.7, 0.7]) add('iron', box(0.04, 0.04, 5.2), M(8 + dx, 0.55, QZ + 2.3, 0, 0.13), C.iron)

  // ---------------------------------------------------------------- the water
  // (a single big plane; see index.js for its material)

  // ---------------------------------------------------------------- nvme0, the paddle steamer
  steamer(c, 12, QZ + 9.5)
  // ---------------------------------------------------------------- eth0, the tug with packet lighters
  tug(c, -8, QZ + 19.5)
  // ---------------------------------------------------------------- the interrupt exchange: semaphore mast
  semaphore(c, 54, QZ - 2.5)
  // ---------------------------------------------------------------- boot lighthouse, far out
  {
    const x = -70
    const z = 230
    add('stone', cyl(9, 11, 4, 20), M(x, WATER + 1, z), 0x3a3a40)
    for (let k = 0; k < 6; k++) add('paint', cyl(3.4 - k * 0.25, 3.6 - k * 0.25, 5, 16), M(x, WATER + 5.5 + k * 5, z), k % 2 ? 0x18181c : 0xd8d0c0)
    add('iron', cyl(2.2, 2.2, 0.4, 16), M(x, WATER + 33, z), C.iron)
    add('glow', cyl(1.4, 1.4, 2.4, 12), M(x, WATER + 34.6, z), new THREE.Color(6, 4.6, 2.6))
    add('iron', new THREE.ConeGeometry(1.9, 1.8, 12), M(x, WATER + 36.7, z), C.iron)
    c.beacon = { pos: [x, WATER + 34.6, z] }
  }
  // a breakwater with a small light
  add('stone', box(4, 2.4, 120), M(78, WATER + 0.6, 120), 0x3a3a40)
  add('stone', box(60, 2.4, 4), M(50, WATER + 0.6, 182), 0x3a3a40)
  c.globe(78, WATER + 3.2, 180, 0.35, new THREE.Color(0.8, 3.5, 1.2))
}

function hullShape(L, B) {
  const s = new THREE.Shape()
  const h = L / 2
  s.moveTo(-h + 2, -B / 2)
  s.lineTo(h - 7, -B / 2)
  s.quadraticCurveTo(h - 1, -B / 2 + 0.6, h, 0)
  s.quadraticCurveTo(h - 1, B / 2 - 0.6, h - 7, B / 2)
  s.lineTo(-h + 2, B / 2)
  s.quadraticCurveTo(-h - 0.4, B / 2, -h - 0.4, 0)
  s.quadraticCurveTo(-h - 0.4, -B / 2, -h + 2, -B / 2)
  return s
}
function steamer(c, x, z) {
  const { add, sign, plate, C } = c
  const L = 44
  const B = 8.4
  const deck = WATER + 1.0 // sitting low in the water: she is full
  const hs = hullShape(L, B)
  const hull = new THREE.ExtrudeGeometry(hs, { depth: 4.0, bevelEnabled: false, curveSegments: 10 })
  hull.rotateX(-Math.PI / 2)
  add('paint', hull, M(x, deck - 4.0, z), 0x141416)
  // sheer band and gilt line
  const band = new THREE.ExtrudeGeometry(hs, { depth: 0.35, bevelEnabled: false, curveSegments: 10 })
  band.rotateX(-Math.PI / 2)
  add('paint', band, M(x, deck - 0.55, z, 0, 0, 0, 1.004, 1, 1.02), 0xd8ccb0)
  add('brass', band.clone(), M(x, deck - 0.75, z, 0, 0, 0, 1.006, 0.25, 1.025), C.brass)
  // deck
  const dk = new THREE.ShapeGeometry(hs, 10)
  dk.rotateX(-Math.PI / 2)
  add('oak', dk, M(x, deck + 0.01, z), 0x9a7a52)
  // bulwark rail
  const pts = hs.getSpacedPoints(80)
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    const ang = Math.atan2(b.x - a.x, b.y - a.y)
    add('paint', box(0.12, 0.9, len), M(x + (a.x + b.x) / 2, deck + 0.45, z - (a.y + b.y) / 2, ang), 0x141416)
    add('oak', box(0.2, 0.08, len), M(x + (a.x + b.x) / 2, deck + 0.93, z - (a.y + b.y) / 2, ang), 0x7a5a3a)
  }
  // the Plimsoll mark: disc and bar, the bar's top just awash: she is over her load line
  // (plate centre is 0.6 m above its bar, so the water cuts across the bar)
  const plim = (g, W, H) => {
    g.fillStyle = '#141416'
    g.fillRect(0, 0, W, H)
    const by = H * 0.8 // bar centre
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
    g.fillText('OVERLADEN', W / 2, H * 0.16)
    g.fillStyle = '#efe3c2'
    g.font = `700 ${H * 0.09}px ${FONTS.gill}`
    g.fillText('LOAD LINE · 31G', W / 2, H * 0.36)
  }
  plate(2.2, 1.5, plim, M(x - 11, WATER + 0.45, z - B / 2 - 0.03, Math.PI), { ppm: 150, back: false })
  plate(2.2, 1.5, plim, M(x - 8, WATER + 0.45, z + B / 2 + 0.03, 0), { ppm: 150, back: false })
  // name boards on the bulwark, cream on black, both sides
  sign(5.0, 1.0, [{ t: 'nvme0', f: FONTS.didot }], { bg: '#141416', fg: C.cream, ppm: 180, rivets: false }, M(x + 10.5, deck + 0.42, z - B / 2 - 0.09, Math.PI))
  sign(5.0, 1.0, [{ t: 'nvme0', f: FONTS.didot }], { bg: '#141416', fg: C.cream, ppm: 180, rivets: false }, M(x + 10.5, deck + 0.42, z + B / 2 + 0.09, 0))
  // deckhouse with lit windows
  add('paint', box(18, 2.6, 5.2), M(x + 1, deck + 1.3, z), 0xd8ccb0)
  add('paint', box(18.6, 0.2, 5.8), M(x + 1, deck + 2.7, z), 0x5a3a22)
  for (let k = 0; k < 11; k++)
    for (const s of [-1, 1]) add('window', new THREE.PlaneGeometry(0.8, 0.9), M(x - 7.2 + k * 1.6, deck + 1.5, z + s * 2.62, s < 0 ? Math.PI : 0), hash(k * 3 + s) < 0.75 ? new THREE.Color(1.8, 1.3, 0.8) : new THREE.Color(0.1, 0.1, 0.14))
  // paddle boxes (the quay-side one carries the name and the gauge)
  for (const s of [-1, 1]) {
    const pz = z + s * (B / 2 + 1.2)
    const arc = new THREE.CylinderGeometry(4.4, 4.4, 2.4, 28, 1, false, 0, Math.PI)
    arc.rotateX(Math.PI / 2)
    add('paint', arc, M(x + 1, deck - 0.6, pz, 0, 0, Math.PI / 2), 0xd8ccb0)
    plate(8.2, 4.1, (g, W, H) => {
      g.fillStyle = '#0d0b09'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#e6dcc0'
      g.beginPath()
      g.arc(W / 2, H, W / 2 - 2, Math.PI, 0)
      g.fill()
      // sunburst
      for (let k = 0; k < 15; k++) {
        const a = Math.PI + (k + 0.5) * (Math.PI / 15)
        g.fillStyle = k % 2 ? '#1b2a4a' : '#e6dcc0'
        g.beginPath()
        g.moveTo(W / 2, H)
        g.arc(W / 2, H, W * 0.38, a - Math.PI / 30, a + Math.PI / 30)
        g.fill()
      }
      g.fillStyle = '#1b2a4a'
      g.beginPath()
      g.arc(W / 2, H, W * 0.14, Math.PI, 0)
      g.fill()
      g.strokeStyle = '#b8903e'
      g.lineWidth = 10
      g.beginPath()
      g.arc(W / 2, H, W * 0.47, Math.PI, 0)
      g.stroke()
      g.fillStyle = '#1b2a4a'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const txt = 'BLOCK STORAGE PACKET CO.'
      g.font = `700 ${H * 0.075}px ${FONTS.copper}`
      for (let i = 0; i < txt.length; i++) {
        const a = Math.PI * 1.08 + (i / (txt.length - 1)) * Math.PI * 0.84
        g.save()
        g.translate(W / 2 + Math.cos(a) * W * 0.425, H + Math.sin(a) * W * 0.425)
        g.rotate(a + Math.PI / 2)
        g.fillText(txt[i], 0, 0)
        g.restore()
      }
      g.fillStyle = '#e6dcc0'
      g.font = `700 ${H * 0.14}px ${FONTS.didot}`
      g.fillText('nvme0', W / 2, H * 0.9)
    }, M(x + 1, deck - 0.6 + 2.05, pz + s * 1.22, s < 0 ? Math.PI : 0), { ppm: 90, back: false })
    c.paddles.push({ pos: [x + 1, deck - 0.6, pz], r: 4.0 })
  }
  // bridge between the paddle boxes
  add('oak', box(1.6, 0.15, B + 5), M(x + 1, deck + 3.9, z), 0x7a5a3a)
  for (const dx of [-0.75, 0.75]) add('iron', box(0.04, 0.04, B + 5), M(x + 1 + dx, deck + 4.9, z), C.iron)
  for (let k = 0; k < 10; k++) for (const dx of [-0.75, 0.75]) add('iron', box(0.03, 1, 0.03), M(x + 1 + dx, deck + 4.4, z - (B + 5) / 2 + k * ((B + 5) / 9)), C.iron)
  add('brass', cyl(0.3, 0.3, 0.9, 12), M(x + 1, deck + 4.4, z), C.brass)
  // funnels
  for (const fx of [x - 4, x + 7]) {
    add('paint', cyl(0.95, 1.0, 10, 20), M(fx, deck + 5.5, z), 0xc8a874)
    add('paint', cyl(0.97, 0.97, 1.4, 20), M(fx, deck + 9.9, z), 0x141416)
    add('brass', new THREE.TorusGeometry(0.97, 0.06, 6, 24), M(fx, deck + 7.0, z, 0, Math.PI / 2), C.brass)
    c.puffs.push({ pos: [fx, deck + 11, z], rate: 0.32, n: 16, rise: 16, size: 5, col: [0.38, 0.38, 0.42], a: 0.55, seed: fx, wind: [-6, 0, -2] })
  }
  // masts, rigging and a pennant
  for (const [mx, mh] of [[x - 17, 16], [x + 17, 12]]) {
    add('oak', cyl(0.15, 0.22, mh, 8), M(mx, deck + mh / 2, z), 0x6a4a2a)
    add('oak', cyl(0.07, 0.07, 5, 6), M(mx, deck + mh * 0.75, z, 0, Math.PI / 2), 0x6a4a2a)
    for (const s of [-1, 1]) add('iron', tubeAlong([[mx, deck + mh, z], [mx - 2, deck + 0.9, z + s * (B / 2 - 0.4)]], 0.02, 2, 3), null, 0x111111)
    c.globe(mx, deck + mh + 0.4, z, 0.18)
  }
  add('iron', tubeAlong([[x - 17, deck + 16, z], [x - 4, deck + 10.5, z], [x + 7, deck + 10.5, z], [x + 17, deck + 12, z]], 0.02, 20, 3), null, 0x111111)
  add('iron', tubeAlong([[x - 17, deck + 15, z], [x - L / 2 - 0.2, deck + 1, z]], 0.025, 2, 3), null, 0x111111)
  // a red pennant: FULL
  {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(1.8, -0.22)
    s.lineTo(0, -0.45)
    s.closePath()
    add('red', new THREE.ShapeGeometry(s), M(x - 17, deck + 15.6, z), 0xffffff)
    add('red', new THREE.ShapeGeometry(s), M(x - 17, deck + 15.6, z, Math.PI), 0xffffff)
  }
  // cargo: two tarpaulined stacks fore and aft, roped down, stencilled with what she carries
  for (const [cx, len, big] of [[x - 14.5, 9, '31G'], [x + 15.5, 7, '100%']]) {
    const th = 2.6
    const tw = 6.2
    add('paint', box(len, th, tw), M(cx, deck + th / 2, z), 0xb8ac90)
    const crown = new THREE.CylinderGeometry(tw / 2, tw / 2, len, 20, 1, false, -Math.PI / 2, Math.PI)
    crown.rotateZ(Math.PI / 2)
    add('paint', crown, M(cx, deck + th, z, 0, 0, 0, 1, 0.32, 1), 0xb0a488)
    // crate corners showing under the hem
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('oak', box(0.9, 0.5, 0.9, 1), M(cx + sx * (len / 2 - 0.3), deck + 0.25, z + sz * (tw / 2 - 0.3)), 0x9a7a4a)
    // rope bands over the crown
    for (let k = 0; k < 4; k++) {
      const bx = cx - len / 2 + (len / 4) * (k + 0.5)
      const pts = []
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (i / 12)
        pts.push([bx, deck + th + Math.sin(a) * (tw / 2) * 0.32 + 0.04, z - Math.cos(a) * (tw / 2 + 0.04)])
      }
      pts.unshift([bx, deck + 0.2, z - tw / 2 - 0.05])
      pts.push([bx, deck + 0.2, z + tw / 2 + 0.05])
      add('rubber', tubeAlong(pts, 0.045, 30, 5), null, 0x5a4a30)
    }
    plate(len - 1.2, th - 0.5, (g, W, H) => {
      g.fillStyle = '#b8ac90'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 120; i++) {
        g.fillStyle = `rgba(80,60,30,${hash(i * 1.7) * 0.12})`
        g.fillRect(hash(i) * W, hash(i * 3.3) * H, 4 + hash(i * 2.1) * 30, 2 + hash(i * 5.3) * 8)
      }
      g.fillStyle = 'rgba(30,22,14,0.88)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, big, W / 2, H * 0.44, W * 0.8, H * 0.7, FONTS.slab, '700')
      g.font = `700 ${H * 0.12}px ${FONTS.slab}`
      g.fillText('BLOCKS · nvme0 · NO SPACE', W / 2, H * 0.86)
    }, M(cx, deck + th / 2 + 0.1, z - tw / 2 - 0.02, Math.PI), { ppm: 70, back: false })
    c.plate(len - 1.2, th - 0.5, (g, W, H) => {
      g.fillStyle = '#b8ac90'
      g.fillRect(0, 0, W, H)
      g.fillStyle = 'rgba(30,22,14,0.88)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, big, W / 2, H * 0.44, W * 0.8, H * 0.7, FONTS.slab, '700')
      g.font = `700 ${H * 0.12}px ${FONTS.slab}`
      g.fillText('BLOCKS · nvme0 · NO SPACE', W / 2, H * 0.86)
    }, M(cx, deck + th / 2 + 0.1, z + tw / 2 + 0.02, 0), { ppm: 60, back: false })
  }
  // the capacity gauge on the deckhouse front, facing the quay
  add('brass', cyl(1.0, 1.0, 0.25, 28), M(x + 1, deck + 1.4, z - 2.75, 0, Math.PI / 2), C.brass)
  plate(1.8, 1.8, (g, W, H) => dial(g, W, H, { title: 'nvme0', sub: '31G used · 0 free' }), M(x + 1, deck + 1.4, z - 2.89, Math.PI), { ppm: 220, back: false, circle: true })
  add('red', box(0.05, 0.75, 0.02), M(x + 1, deck + 1.4, z - 2.92, Math.PI, 0, Math.PI / 4).multiply(new THREE.Matrix4().makeTranslation(0, -0.33, 0)), 0xffffff)
  c.lights.push({ pos: [x + 1, deck + 3.5, z - 7], color: 0xffb060, intensity: 12, distance: 16 })
  c.lights.push({ pos: [x + 6, deck + 4, z + 8], color: 0xffb060, intensity: 16, distance: 18 })
  c.lights.push({ pos: [x - 12, deck + 9, z - 3], color: 0xffa050, intensity: 14, distance: 18 })
  // reflections of the deckhouse windows in the water
  c.streaks.push([x + 1, z - B / 2 - 1.5, 16, 2.2])
}

function tug(c, x, z) {
  const { add, sign, plate, C } = c
  const L = 15
  const B = 5
  const deck = WATER + 1.4
  const hs = hullShape(L, B)
  const hull = new THREE.ExtrudeGeometry(hs, { depth: 3.0, bevelEnabled: false, curveSegments: 8 })
  hull.rotateX(-Math.PI / 2)
  add('paint', hull, M(x, deck - 3, z), 0x1b2a4a)
  const band = new THREE.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: false, curveSegments: 8 })
  band.rotateX(-Math.PI / 2)
  add('paint', band, M(x, deck - 0.3, z, 0, 0, 0, 1.01, 1, 1.03), 0xd8ccb0)
  const dk = new THREE.ShapeGeometry(hs, 8)
  dk.rotateX(-Math.PI / 2)
  add('oak', dk, M(x, deck + 0.01, z), 0x9a7a52)
  add('paint', box(4.5, 2.4, 3.2), M(x + 1, deck + 1.2, z), 0xd8ccb0)
  add('paint', box(5, 0.18, 3.6), M(x + 1, deck + 2.5, z), 0x5a3a22)
  for (let k = 0; k < 3; k++) add('window', new THREE.PlaneGeometry(0.7, 0.8), M(x - 0.3 + k * 1.3, deck + 1.1, z - 1.61, Math.PI), new THREE.Color(1.8, 1.3, 0.8))
  add('paint', cyl(0.7, 0.75, 5.5, 16), M(x - 2, deck + 3.2, z), 0xc8a874)
  add('paint', cyl(0.72, 0.72, 0.9, 16), M(x - 2, deck + 5.6, z), 0x141416)
  c.puffs.push({ pos: [x - 2, deck + 6.2, z], rate: 0.4, n: 12, rise: 12, size: 3.6, col: [0.36, 0.36, 0.4], a: 0.55, seed: 77, wind: [-5, 0, -1] })
  // fenders
  for (let k = 0; k < 5; k++) add('rubber', new THREE.TorusGeometry(0.3, 0.12, 6, 12), M(x - 5 + k * 2.4, deck - 0.5, z - B / 2 - 0.1), 0x2a2420)
  sign(2.4, 0.56, [{ t: 'eth0', f: FONTS.didot }], { bg: '#1b2a4a', fg: C.cream, ppm: 240, rivets: false }, M(x - 2.5, deck - 0.58, z - B / 2 - 0.04, Math.PI))
  sign(2.4, 0.56, [{ t: 'eth0', f: FONTS.didot }], { bg: '#1b2a4a', fg: C.cream, ppm: 200, rivets: false }, M(x - 2.5, deck - 0.58, z + B / 2 + 0.04, 0))
  sign(3.0, 0.62, [{ t: 'eth0', f: FONTS.didot }, { t: 'network tug', f: FONTS.gill }], { bg: '#1b2a4a', fg: C.cream, sizes: [60, 24], ppm: 200 }, M(x + 1, deck + 2.15, z + 1.62, 0))
  sign(3.0, 0.62, [{ t: 'eth0', f: FONTS.didot }, { t: 'network tug', f: FONTS.gill }], { bg: '#1b2a4a', fg: C.cream, sizes: [60, 24], ppm: 220 }, M(x + 1, deck + 2.15, z - 1.62, Math.PI))
  c.globe(x + 1, deck + 3.1, z, 0.16, new THREE.Color(0.8, 3.2, 1.1))
  // the tow line and three packet lighters
  let px = x - L / 2
  const tow = [[px, deck + 0.6, z]]
  for (let k = 0; k < 3; k++) {
    const lx = x - L / 2 - 6 - k * 8.5
    const lz = z + 1 + k * 1.6
    add('paint', box(6.5, 1.1, 3.2), M(lx, WATER + 0.25, lz, 0.08 * k), 0x2a2420)
    add('oak', box(6.3, 0.1, 3.0), M(lx, WATER + 0.82, lz, 0.08 * k), 0x7a5a3a)
    for (let j = 0; j < 4; j++) add('oak', box(1.2, 0.9, 1.2, 1, j + k * 7), M(lx - 2.1 + j * 1.4, WATER + 1.3, lz + (j % 2 ? 0.6 : -0.6), 0.08 * k), [0x9a7a4a, 0xa8885a][j % 2])
    plate(1.6, 0.5, (g, W, H) => {
      g.fillStyle = '#2a2420'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#efe3c2'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 ${H * 0.5}px ${FONTS.slab}`
      g.fillText(`pkt ${k + 1}`, W / 2, H / 2)
    }, M(lx, WATER + 0.3, lz - 1.62, Math.PI + 0.08 * k), { ppm: 200, back: false })
    tow.push([lx + 3.2, WATER + 0.9, lz])
    tow.push([lx - 3.2, WATER + 0.9, lz])
  }
  for (let i = 0; i < tow.length - 1; i += 2) add('rubber', tubeAlong(catenary(tow[i], tow[i + 1], 0.4, 8), 0.04, 8, 4), null, 0x6a5a3a)
}

function semaphore(c, x, z) {
  const { add, sign, plate, C } = c
  const H = 17
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    add('iron', tubeAlong([[x + dx * 1.6, 0, z + dz * 1.6], [x + dx * 0.4, H, z + dz * 0.4]], 0.09, 2, 4), null, C.ironGreen)
  }
  for (let y = 1.5; y < H; y += 2.2) {
    const s = 1.6 - (1.2 * y) / H
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
      add('iron', tubeAlong([[x + ax * s, y, z + az * s], [x + bx * (s - 0.12), y + 2.2, z + bz * (s - 0.12)]], 0.035, 1, 3), null, C.ironGreen)
      add('iron', tubeAlong([[x + ax * s, y, z + az * s], [x + bx * s, y, z + bz * s]], 0.035, 1, 3), null, C.ironGreen)
    }
  }
  add('iron', box(1.4, 0.2, 1.4), M(x, H, z), C.ironGreen)
  add('brass', new THREE.SphereGeometry(0.3, 10, 8), M(x, H + 0.4, z), C.brass)
  c.globe(x, H + 0.9, z, 0.22)
  c.semaphore = { x, z, ys: [H - 1.5, H - 4.6, H - 7.7], labels: ['IRQ 9', 'IRQ 16', 'IRQ 33'] }
  for (const [i, y] of c.semaphore.ys.entries()) {
    add('brass', cyl(0.18, 0.18, 0.3, 10), M(x, y, z - 0.5, 0, Math.PI / 2), C.brass)
    c.globe(x + 0.6, y - 0.6, z - 0.6, 0.12, i === 1 ? new THREE.Color(0.8, 3.4, 1.2) : new THREE.Color(3.4, 2.4, 1.0))
  }
  sign(3.2, 0.62, [{ t: 'INTERRUPT EXCHANGE', f: FONTS.didot }, { t: 'devices raise an arm · the kernel answers', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 20], ppm: 260 }, M(x, 2.4, z - 1.75, Math.PI), true)
  add('iron', box(3.4, 0.1, 0.1), M(x, 2.75, z - 1.75), C.iron)
}
