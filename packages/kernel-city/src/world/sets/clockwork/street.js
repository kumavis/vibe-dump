// The Heights: a brick terrace of process houses on top of the boundary wall,
// gaslit, with the pneumatic syscall stations along the parapet and the
// /proc enquiry kiosk where Dee reads.
import * as THREE from 'three'
import { M, box, cyl, roof, tubeAlong, catenary, hash, rnd, FONTS, enamel, paper, fit } from './kit.js'

export const ST = 24 // street level
export const WZ = -20 // boundary wall face
export const HZ = -34 // house fronts

const HOUSES = [
  { x0: -60, x1: -47, n: 4, pid: 1, name: 'init', tint: 0xb8a58c, grand: true },
  { x0: -47, x1: -38, n: 3, pid: 388, name: 'udevd', tint: 0xffffff },
  { x0: -38, x1: -29, n: 4, pid: 455, name: 'dbus', tint: 0xd9c69c },
  { x0: -29, x1: -20, n: 3, pid: 520, name: 'syslogd', tint: 0xa89a90 },
  { x0: -20, x1: -9, n: 4, pid: 611, name: 'cron', tint: 0xffffff },
  { x0: -9, x1: 3, n: 4, pid: 1312, name: 'gabbyd', tint: 0xf0d2b0, gabby: true },
  { x0: 3, x1: 11, n: 3, pid: 2048, name: 'bash', tint: 0xcfc0a8, dee: true },
  { x0: 11, x1: 20, n: 4, pid: 742, name: 'sshd', tint: 0xffffff },
  { x0: 20, x1: 29, n: 3, pid: 903, name: 'httpd', tint: 0xd9c69c },
  { x0: 29, x1: 38, n: 4, pid: 1144, name: 'getty', tint: 0xa89a90 },
  { x0: 38, x1: 50, n: 3, pid: 1203, name: 'atd', tint: 0xffffff },
]
// one station per blind-arch bay of the wall, ten metres apart
export const STATIONS = [
  { x: -21, n: 0, name: 'read' },
  { x: -11, n: 257, name: 'openat' },
  { x: -1, n: 1, name: 'write' },
  { x: 9, n: 62, name: 'kill' },
]

export function buildStreet(c) {
  const { add, sign, plate, C } = c
  // ---------------------------------------------------------------- terrace
  // the terrace mass and the boundary wall are built in hall.js; here the surfaces
  add('flags', box(270, 0.18, 4.2, 1.8), M(5, ST + 0.09, -22.1), 0xa8a8b0)
  add('stone', box(270, 0.2, 0.3, 1.2), M(5, ST + 0.1, -24.3), 0xd8d0c0) // kerb
  add('cobble', box(270, 0.1, 6.8, 1.6), M(5, ST - 0.02, -27.6), 0xffffff)
  add('stone', box(270, 0.2, 0.3, 1.2), M(5, ST + 0.1, -30.95), 0xd8d0c0)
  add('flags', box(270, 0.18, 3, 1.8), M(5, ST + 0.09, -32.5), 0xa8a8b0)
  add('paint', box(270, 0.4, 120, 0), M(5, ST - 0.15, -95), 0x141416) // ground behind
  // gutters: a wet sheen strip
  add('glassy', box(270, 0.02, 0.5, 0), M(5, ST + 0.005, -24.7), 0x10141c)
  add('glassy', box(270, 0.02, 0.5, 0), M(5, ST + 0.005, -30.5), 0x10141c)

  // parapet: stone coping + wrought-iron railing with spear heads
  add('stone', box(270, 0.55, 0.9, 1.2), M(5, ST + 0.27, -20.45), 0xcfc6b2)
  const rx0 = -92
  const rx1 = 104
  add('iron', box(rx1 - rx0, 0.06, 0.06), M((rx0 + rx1) / 2, ST + 0.75, -20.45), C.iron)
  add('iron', box(rx1 - rx0, 0.07, 0.07), M((rx0 + rx1) / 2, ST + 1.55, -20.45), C.iron)
  const bar = cyl(0.018, 0.018, 1.2, 5)
  const spear = new THREE.ConeGeometry(0.045, 0.16, 5)
  for (let x = rx0; x < rx1; x += 0.16) {
    if (STATIONS.some((s) => Math.abs(s.x - x) < 0.3) || Math.abs(x - 5) < 0.25) continue
    add('iron', bar, M(x, ST + 1.15, -20.45), C.iron)
    add('iron', spear, M(x, ST + 1.82, -20.45), C.iron)
  }
  for (let x = rx0; x < rx1; x += 3.2) {
    add('iron', box(0.12, 1.4, 0.12), M(x, ST + 1.25, -20.45), C.iron)
    add('brass', new THREE.SphereGeometry(0.09, 8, 6), M(x, ST + 2.0, -20.45), C.brass)
  }

  // ---------------------------------------------------------------- houses
  for (const h of HOUSES) house(c, h)
  // more terrace beyond the frame, plainer, so the street does not end
  for (let k = 0; k < 3; k++) {
    const x1 = -60 - k * 10
    house(c, { x0: x1 - 10, x1, n: 3 + (k % 2), pid: 1400 + k * 37, name: '', tint: k % 2 ? 0xd9c69c : 0xb0a090, plain: true })
  }
  for (let k = 0; k < 5; k++) {
    const x0 = 50 + k * 10
    house(c, { x0, x1: x0 + 10, n: 3 + ((k + 1) % 2), pid: 2200 + k * 41, name: '', tint: k % 2 ? 0xd9c69c : 0xc0a898, plain: true })
  }
  // a second row of roofs and chimneys behind, and the skyline
  backdrop(c)

  // ---------------------------------------------------------------- street furniture
  for (const x of [-52, -38, -24, -10, 4, 18, 32, 46]) c.lamp(x, ST, -31.2, 0)
  for (const x of [-45, -31, -16, 24, 33, 45]) c.lamp(x, ST, -21.4, Math.PI)
  // a lamp on the kerb outside gabbyd's, in the foreground of the street
  c.lamp(-11.5, ST, -24.5, Math.PI)
  // telegraph poles (signal delivery) with wires to the houses
  const poles = [-44, -16, 14, 42]
  for (const x of poles) {
    add('oak', cyl(0.14, 0.18, 9.5, 8, 1.4), M(x, ST + 4.75, -32.9), 0x6a5a48)
    for (const y of [8.4, 9.1]) {
      add('oak', box(2.4, 0.12, 0.14, 1), M(x, ST + y, -32.9), 0x6a5a48)
      for (const dx of [-1, -0.5, 0.5, 1]) add('paint', cyl(0.05, 0.06, 0.16, 6), M(x + dx, ST + y + 0.12, -32.9), 0xe8e4dc)
    }
  }
  for (let i = 0; i < poles.length - 1; i++)
    for (const [dx, y] of [[-1, 8.52], [1, 8.52], [-0.5, 9.22], [0.5, 9.22]]) {
      add('iron', tubeAlong(catenary([poles[i] + dx, ST + y, -32.9], [poles[i + 1] + dx, ST + y, -32.9], 0.7, 14), 0.012, 14, 3), null, 0x111111)
    }
  // drop wires from poles to houses
  for (const [px, hx] of [[-16, -14.5], [14, -2], [14, 7], [42, 33], [-44, -42]]) {
    add('iron', tubeAlong(catenary([px, ST + 8.5, -32.9], [hx, ST + 7.2, HZ + 0.05], 0.4, 10), 0.01, 10, 3), null, 0x111111)
  }
  // fingerpost
  {
    const x = -5
    const z = -23.0
    add('iron', cyl(0.07, 0.09, 3.4, 8), M(x, ST + 1.7, z), C.ironGreen)
    add('brass', new THREE.SphereGeometry(0.11, 8, 6), M(x, ST + 3.45, z), C.brass)
    sign(1.6, 0.3, ['VFS ▾ via 257 openat'], { bg: C.enamelCream, fg: C.navyT, font: FONTS.gill, ppm: 300 }, M(x + 0.85, ST + 3.0, z, 0, 0, 0.08), true)
    sign(1.5, 0.3, ['◂ INIT HOUSE · PID 1'], { bg: C.enamelCream, fg: C.navyT, font: FONTS.gill, ppm: 300 }, M(x - 0.8, ST + 2.6, z, 0, 0, -0.05), true)
    sign(1.5, 0.3, ['HARBOUR · nvme0 ▸'], { bg: C.enamelCream, fg: C.navyT, font: FONTS.gill, ppm: 300 }, M(x + 0.8, ST + 2.25, z, 0.25), true)
  }
  // street name plate on the parapet
  sign(3.2, 0.62, ['PROCESS ROW', { t: 'USERSPACE · HEIGHTS W.1', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, ppm: 240 }, M(-28, ST + 0.95, -20.98, Math.PI))
  // benches
  for (const x of [-34, 34.5]) bench(c, x, ST + 0.18, -22.2)
  // bollards and a horse trough
  for (const x of [-8.6, 2.5, 30, 37.6]) add('iron', cyl(0.13, 0.16, 0.85, 10), M(x, ST + 0.6, -24.05), C.ironGreen)
  add('stone', box(2.6, 0.7, 0.8, 0.6), M(-40.5, ST + 0.53, -32.3), 0xc8c0b0)
  add('glassy', box(2.4, 0.04, 0.6), M(-40.5, ST + 0.86, -32.3), 0x203040)

  // ---------------------------------------------------------------- syscall stations (user end)
  for (const s of STATIONS) stationTop(c, s)

  // ---------------------------------------------------------------- props cluster
  procKiosk(c, 12.0, 16.2)
  ticker(c, 12.5, -22.2)
  gauge(c, 11.55, -21.15)
  // the ENOSPC ticket in the "1 write" return tray (outside gabbyd's)
  ticket(c, M(-1, ST + 0.7, -22.0, Math.PI - 0.08, -0.45, 0.04), 0.42)
  // and one on the pavement by the 62 kill station, where Dee dropped it
  ticket(c, M(9.55, ST + 0.2, -23.3, Math.PI + 0.25, -Math.PI / 2 + 0.05, 0), 0.5)
  // a notice board on the railing: the case itself
  notice(c, 17.15, -20.95)
  // the SIGHUP telegram, posted upright in the "62 kill" hatch
  telegram(c, M(9, ST + 1.79, -21.93, Math.PI, -0.12, 0))
}

// ------------------------------------------------------------------ a process house
function house(c, h) {
  const { add, sign, C } = c
  const w = h.x1 - h.x0
  const xc = (h.x0 + h.x1) / 2
  const g0 = 4.4
  const fl = 3.6
  const H = g0 + fl * (h.n - 1) + 1.1
  const D = 12
  const seed = h.pid
  add('brick', box(w - 0.04, H, D, 1.2, seed), M(xc, ST + H / 2, HZ - D / 2), h.tint)
  // stucco ground floor for some
  const stucco = h.grand || h.gabby || hash(seed * 1.3) < 0.4
  if (stucco) add('paint', box(w - 0.04, g0, 0.03, 0), M(xc, ST + g0 / 2, HZ + 0.015), h.gabby ? 0x23382e : h.grand ? 0x8a8474 : 0x7a7466)
  // quoins
  for (const x of [h.x0 + 0.25, h.x1 - 0.25])
    for (let y = ST + (stucco ? g0 : 0.3); y < ST + H - 1.2; y += 0.6) add('stone', box(hash(y * 7 + x) < 0.5 ? 0.5 : 0.36, 0.28, 0.1, 0.8), M(x, y + 0.15, HZ + 0.05), 0xd8d0bc)
  // string courses + cornice
  for (let k = 0; k < h.n; k++) add('stone', box(w, 0.22, 0.24, 1.2), M(xc, ST + g0 + fl * k - 0.11 + (k === 0 ? 0 : 0), HZ + 0.1), 0xd0c8b4)
  add('stone', box(w + 0.1, 0.5, 0.7, 1.2), M(xc, ST + H - 0.6, HZ + 0.2), 0xcac2ae)
  add('stone', box(w + 0.1, 0.18, 0.9, 1.2), M(xc, ST + H - 0.28, HZ + 0.3), 0xd8d0bc)
  // roof
  const rh = h.grand ? 4.2 : 3.2
  add('slate', roof(w, rh, D - 0.6, 0.16, 0.15), M(xc, ST + H - 0.4, HZ - D / 2), 0xffffff)
  add('brick', new THREE.ExtrudeGeometry(triShape(D - 0.6, rh), { depth: 0.3, bevelEnabled: false }), M(h.x0 + 0.15, ST + H - 0.4, HZ - D / 2, Math.PI / 2), h.tint)
  // chimney stacks on the party walls
  for (const [x, k] of [[h.x0 + 0.3, 0], [h.x1 - 0.3, 1]]) {
    if (k === 1 && !h.grand && hash(seed + 4) < 0.5) continue
    const cz = HZ - D / 2 + (k ? 1.2 : -1.2)
    const chH = 3.6 + hash(seed * 3 + k) * 1.2
    add('brick', box(1.4, chH, 1.0, 1.2, seed + k), M(x, ST + H + rh - 1.6 + chH / 2, cz), h.tint)
    add('stone', box(1.6, 0.18, 1.2, 1), M(x, ST + H + rh - 1.6 + chH, cz), 0xc8c0ac)
    for (let p = 0; p < 3; p++) {
      add('paint', cyl(0.13, 0.17, 0.7 + hash(seed + p) * 0.4, 8), M(x - 0.4 + p * 0.4, ST + H + rh - 1.6 + chH + 0.4, cz), 0xa0523a)
      if (p === 1) c.puffs.push({ pos: [x, ST + H + rh - 1.6 + chH + 1.0, cz], rate: 0.12, n: 6, rise: 7, size: 2.2, col: [0.32, 0.33, 0.38], a: 0.4, seed: seed + k })
    }
  }
  // windows
  const bays = Math.max(2, Math.floor(w / 2.7))
  const bx = (i) => h.x0 + (w / bays) * (i + 0.5)
  const doorBay = h.gabby ? bays - 1 : h.dee ? 0 : (seed % bays)
  for (let f = 1; f < h.n; f++) {
    for (let i = 0; i < bays; i++) {
      if (h.gabby && f === 1 && i >= 1 && i <= 2) continue // the bay window
      const y = ST + g0 + fl * (f - 1) + 1.65
      win(c, bx(i), y, HZ, 1.05, f === 1 ? 2.1 : 1.85, seed * 13 + f * 7 + i, h)
      if (f === 1 && (h.grand || hash(seed + i) < 0.3)) balcony(c, bx(i), ST + g0 + 0.15, HZ)
    }
  }
  // ground floor: three frontages (shop, mews arch, plain sash), chosen by the PID
  const vr = hash(seed * 7.7)
  const variant = h.grand || h.gabby || h.dee ? 'own' : vr < 0.38 ? 'shop' : vr < 0.66 ? 'mews' : 'std'
  const mewsBay = variant === 'mews' ? (doorBay + Math.floor(bays / 2)) % bays : -1
  for (let i = 0; i < bays; i++) {
    const x = bx(i)
    if (i === doorBay) door(c, x, h)
    else if (i === mewsBay) mewsArch(c, x, h)
    else if (variant === 'shop') shopPane(c, x, w / bays, seed * 17 + i)
    else if (!h.gabby && !h.dee) win(c, x, ST + 2.2, HZ, 1.1, 2.0, seed * 17 + i, h)
  }
  // shop / office fronts
  if (h.gabby) gabbyFront(c, h, bx)
  if (h.dee) deeFront(c, h, bx)
  const nm = h.name || DAEMONS[Math.floor(hash(seed * 2.3) * DAEMONS.length)]
  if (variant === 'shop') {
    // a deep shop fascia with the process name in gilt
    const col = [0x3a1612, 0x1d2f27, 0x1b2a4a][Math.floor(hash(seed * 4.1) * 3)]
    add('paint', box(w - 0.1, 0.85, 0.55), M(xc, ST + 3.75, HZ + 0.28), col)
    add('stone', box(w + 0.05, 0.12, 0.7), M(xc, ST + 4.24, HZ + 0.33), 0xd8d0bc)
    for (const x of [h.x0 + 0.3, h.x1 - 0.3]) add('paint', box(0.42, 3.3, 0.4), M(x, ST + 1.65, HZ + 0.2), col)
    const bgc = '#' + new THREE.Color(col).getHexString()
    c.plate(w - 0.9, 0.62, (g, W, Hh) => {
      g.fillStyle = bgc
      g.fillRect(0, 0, W, Hh)
      g.strokeStyle = C.gold
      g.lineWidth = 3
      g.strokeRect(7, 7, W - 14, Hh - 14)
      g.fillStyle = C.gold
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, `${nm.toUpperCase()}  ·  PID ${h.pid}`, W / 2, Hh / 2 + 3, W * 0.86, Hh * 0.56, FONTS.didot, '700')
    }, M(xc, ST + 3.75, HZ + 0.565), { ppm: 100, back: false })
  } else if (!h.plain && !h.gabby && !h.dee) {
    sign(Math.min(w - 1.2, 5.5), 0.5, [`${nm.toUpperCase()}`], { bg: C.enamelNavy, fg: C.gold, font: FONTS.didot, ppm: 200 }, M(xc + (variant === 'mews' ? 0 : 0), ST + g0 - 0.5, HZ + 0.1))
  }
  if (h.grand) {
    // init house: pediment and columns
    add('stone', new THREE.ExtrudeGeometry(triShape(w * 0.55, 1.6), { depth: 0.4, bevelEnabled: false }), M(xc - 0.0, ST + H - 0.1, HZ + 0.2, 0), 0xd8d0bc)
    for (const dx of [-2.2, -0.9, 0.9, 2.2]) add('stone', cyl(0.24, 0.28, g0 - 0.3, 12), M(xc + dx, ST + (g0 - 0.3) / 2 + 0.15, HZ + 0.9), 0xe0d8c4)
    add('stone', box(6, 0.4, 1.6), M(xc, ST + g0 - 0.1, HZ + 0.8), 0xd8d0bc)
    sign(3.6, 0.8, ['INIT HOUSE', { t: 'PID 1 · ancestor of all', f: FONTS.didot }], { bg: C.enamelGreen, fg: C.gold, ppm: 220 }, M(xc, ST + g0 + 1.1, HZ + 0.15))
  }
}
const DAEMONS = ['ntpd', 'cupsd', 'postfix', 'rsyslogd', 'kworker', 'polkitd', 'avahi', 'nscd', 'exim', 'lpd']
function shopPane(c, x, bw, seed) {
  const { add } = c
  const pw = bw - 0.5
  add('window', new THREE.PlaneGeometry(pw, 2.3), M(x, ST + 1.95, HZ + 0.08), hash(seed) < 0.75 ? new THREE.Color(1.7, 1.3, 0.85) : new THREE.Color(0.5, 0.36, 0.25))
  add('oak', box(pw + 0.2, 0.7, 0.3, 1), M(x, ST + 0.45, HZ + 0.15), 0x2a1a12)
  add('oak', box(0.07, 2.3, 0.08), M(x, ST + 1.95, HZ + 0.1), 0x2a1a12)
  add('oak', box(pw, 0.07, 0.08), M(x, ST + 2.6, HZ + 0.1), 0x2a1a12)
  c.spill.push([x, ST + 0.2, HZ + 0.5, 1.6])
}
function mewsArch(c, x, h) {
  const { add, C } = c
  // a carriage arch through to the mews behind: a dark tunnel, a stone ring, a lamp
  add('paint', box(2.6, 3.2, 0.06), M(x, ST + 1.6, HZ + 0.02), 0x07080a)
  add('paint', new THREE.CircleGeometry(1.3, 16, 0, Math.PI), M(x, ST + 3.2, HZ + 0.05), 0x07080a)
  add('stone', new THREE.TorusGeometry(1.42, 0.18, 6, 16, Math.PI), M(x, ST + 3.2, HZ + 0.12), 0xd8d0bc)
  add('stone', box(0.4, 0.5, 0.3), M(x, ST + 4.6, HZ + 0.15), 0xe0d8c4)
  for (const dx of [-1.42, 1.42]) add('stone', box(0.4, 3.2, 0.3), M(x + dx, ST + 1.6, HZ + 0.12), 0xd0c8b4)
  add('flags', box(2.6, 0.04, 2), M(x, ST + 0.2, HZ - 0.9), 0x606068)
  add('iron', box(0.05, 0.05, 0.5), M(x, ST + 4.05, HZ + 0.4), C.iron)
  c.globe(x, ST + 3.9, HZ + 0.62, 0.12)
  c.spill.push([x, ST + 0.2, HZ + 1.2, 1.8])
}
function pidOval(c, pid, m, w = 1.0, both = false) {
  const { C } = c
  c.plate(w, w * 0.6, (g, ww, hh) => {
    g.fillStyle = '#0d0b09'
    g.fillRect(0, 0, ww, hh)
    g.fillStyle = C.cream
    g.beginPath()
    g.ellipse(ww / 2, hh / 2, ww / 2 - 3, hh / 2 - 3, 0, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = C.navyT
    g.lineWidth = Math.max(4, ww * 0.018)
    g.beginPath()
    g.ellipse(ww / 2, hh / 2, ww / 2 - ww * 0.045, hh / 2 - hh * 0.07, 0, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = C.navyT
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${hh * 0.15}px ${FONTS.gill}`
    g.fillText('P I D', ww / 2, hh * 0.24)
    fit(g, String(pid), ww / 2, hh * 0.58, ww * 0.62, hh * 0.46, FONTS.didot, '700')
  }, m, { ppm: 250, both })
}
function roofPrism(w, h, d) {
  const s = new THREE.Shape()
  s.moveTo(-d / 2, 0)
  s.lineTo(d / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false })
  g.translate(0, 0, -w / 2)
  g.rotateY(Math.PI / 2)
  return g
}
function triShape(base, h) {
  const s = new THREE.Shape()
  s.moveTo(-base / 2, 0)
  s.lineTo(base / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  return s
}
function win(c, x, y, z, w, h, seed, house) {
  const { add } = c
  const r = hash(seed)
  let col
  if (house.dee && y > ST + 4) col = new THREE.Color(0.75, 1.25, 0.7) // green-shaded desk lamp
  else if (r < 0.5) col = new THREE.Color(1.6, 1.25, 0.95)
  else if (r < 0.7) col = new THREE.Color(0.7, 0.5, 0.35)
  else col = new THREE.Color(0.07, 0.09, 0.14)
  add('window', new THREE.PlaneGeometry(w, h), M(x, y, z + 0.05), col)
  add('stone', box(w + 0.4, 0.3, 0.22, 0.8), M(x, y + h / 2 + 0.15, z + 0.1), 0xd8d0bc)
  add('stone', box(w + 0.3, 0.12, 0.3, 0.8), M(x, y - h / 2 - 0.06, z + 0.14), 0xd8d0bc)
  // reveal
  add('iron', box(w + 0.1, 0.06, 0.1), M(x, y - h / 2 + 0.02, z + 0.06), 0x1a1612)
  if (r < 0.5 && y < ST + 4) c.spill.push([x, y - h / 2, z + 0.4, 1.1])
}
function balcony(c, x, y, z) {
  const { add, C } = c
  add('stone', box(1.8, 0.14, 0.7), M(x, y, z + 0.35), 0xd0c8b4)
  add('iron', box(1.8, 0.05, 0.05), M(x, y + 0.85, z + 0.68), C.iron)
  for (let k = 0; k <= 12; k++) add('iron', box(0.025, 0.8, 0.025), M(x - 0.88 + k * 0.1467, y + 0.45, z + 0.68), C.iron)
}
function door(c, x, h) {
  const { add, sign, C } = c
  const z = HZ
  add('oak', box(1.15, 2.4, 0.1, 1), M(x, ST + 0.3 + 1.2, z + 0.05), h.dee ? 0x3a4a3a : 0x5a2a20)
  add('brass', cyl(0.05, 0.05, 0.05, 8), M(x + 0.35, ST + 1.45, z + 0.1, 0, Math.PI / 2), C.brass)
  add('window', new THREE.CircleGeometry(0.6, 16, 0, Math.PI), M(x, ST + 2.75, z + 0.05), new THREE.Color(1.5, 1.1, 0.7))
  add('stone', box(1.7, 0.25, 0.3), M(x, ST + 3.45, z + 0.15), 0xd8d0bc)
  for (const dx of [-0.75, 0.75]) add('stone', box(0.22, 3.2, 0.24, 0.8), M(x + dx, ST + 1.75, z + 0.12), 0xd8d0bc)
  // steps
  add('stone', box(1.8, 0.15, 0.5), M(x, ST + 0.25, z + 0.25), 0xc0b8a8)
  add('stone', box(2.0, 0.15, 0.9), M(x, ST + 0.1, z + 0.45), 0xb8b0a0)
  // PID oval over the door (gabbyd's and Dee's hang theirs out on brackets over their fascias)
  if (!h.gabby && !h.dee) pidOval(c, h.pid, M(x, ST + 3.98, z + 0.31))
  else {
    const px = h.x1 - 0.45
    add('iron', box(0.05, 0.05, 1.5), M(px, ST + 5.55, z + 0.75), C.iron)
    add('iron', tubeAlong([[px, ST + 4.75, z + 0.05], [px, ST + 5.2, z + 0.6], [px, ST + 5.53, z + 1.45]], 0.025, 10, 4), null, C.iron)
    for (const dz of [0.35, 1.25]) add('iron', box(0.02, 0.2, 0.02), M(px, ST + 5.42, z + dz), C.iron)
    pidOval(c, h.pid, M(px, ST + 4.98, z + 0.85, Math.PI / 2), 1.0, true)
  }
  if (h.pid === 1312 || h.pid === 2048) c.pool.push([x, ST + 0.2, z + 1.6, 2.4, 0.5])
}
function gabbyFront(c, h, bx) {
  const { add, sign, plate, C } = c
  const z = HZ
  const xc = (h.x0 + h.x1) / 2
  // shop window: two big panes either side of a mullion, glowing, full of diaries
  for (const [x, w] of [[xc - 3.0, 3.6], [xc + 1.0, 2.6]]) {
    add('window', new THREE.PlaneGeometry(w, 2.4), M(x, ST + 1.9, z + 0.14), new THREE.Color(1.9, 1.5, 1.0))
    add('oak', box(w + 0.3, 0.5, 0.5, 1), M(x, ST + 0.45, z + 0.3), 0x1d2f27)
    // stacked diaries in the window
    for (let k = 0; k < 14; k++) {
      const dx = (k % 7) * (w / 7) - w / 2 + 0.25
      const row = Math.floor(k / 7)
      add('paint', box(0.32, 0.08 + hash(k) * 0.05, 0.24), M(x + dx, ST + 0.78 + row * 0.5, z + 0.3), [0x6a2a1a, 0x1e3a5a, 0x2a4a2a, 0x7a5a2a][k % 4])
      add('paint', box(0.06, 0.42, 0.28), M(x + dx + 0.12, ST + 1.2 + row * 0.5, z + 0.3, 0, 0, 0.2), [0x5a2a1a, 0x22365a][k % 2])
    }
    c.spill.push([x, ST + 0.2, z + 0.4, 2.6])
  }
  // pilasters & fascia
  for (const x of [h.x0 + 0.3, xc - 0.65, h.x1 - 0.3]) add('paint', box(0.4, 3.6, 0.35), M(x, ST + 1.8, z + 0.2), 0x1d2f27)
  add('paint', box(h.x1 - h.x0, 1.1, 0.5), M(xc, ST + 3.95, z + 0.25), 0x1d2f27)
  add('stone', box(h.x1 - h.x0 + 0.1, 0.12, 0.65), M(xc, ST + 4.56, z + 0.3), 0xd8d0bc)
  plate(h.x1 - h.x0 - 0.5, 0.94, (g, w, hh) => {
    g.fillStyle = '#10201a'
    g.fillRect(0, 0, w, hh)
    g.strokeStyle = C.gold
    g.lineWidth = 5
    g.strokeRect(9, 9, w - 18, hh - 18)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'GABBYD & CO.', w * 0.33, hh / 2 + 6, w * 0.56, hh * 0.74, FONTS.didot, '700')
    g.fillRect(w * 0.635, hh * 0.18, 3, hh * 0.64)
    fit(g, 'DAILY DIARY', w * 0.82, hh * 0.36, w * 0.32, hh * 0.3, FONTS.didot, '700')
    g.font = `600 ${hh * 0.22}px ${FONTS.gill}`
    g.fillText('daemon  ·  PID 1312', w * 0.82, hh * 0.68)
  }, M(xc, ST + 3.95, z + 0.51), { ppm: 180 })
  // the diary gets everywhere: pages on the sill, pasted on the glass, blown over the pavement
  const pg = (m, k) =>
    plate(0.22, 0.29, (g, W, Hh) => {
      g.fillStyle = '#efe5c8'
      g.fillRect(0, 0, W, Hh)
      g.strokeStyle = 'rgba(40,30,60,0.7)'
      g.lineWidth = 1.5
      for (let i = 0; i < 11; i++) {
        g.beginPath()
        g.moveTo(W * 0.1, Hh * (0.18 + i * 0.07))
        g.lineTo(W * (0.5 + hash(i + k) * 0.4), Hh * (0.18 + i * 0.07) + (hash(i * 3 + k) - 0.5) * 2)
        g.stroke()
      }
      g.fillStyle = '#5a1f14'
      g.font = `italic 700 ${Hh * 0.09}px ${FONTS.didot}`
      g.fillText(`Dear Diary, ${(k % 28) + 1}`, W * 0.1, Hh * 0.11)
    }, m, { ppm: 240, back: false })
  for (let k = 0; k < 22; k++) {
    const px = h.x0 + 0.6 + hash(k * 3.7) * (h.x1 - h.x0 - 1.2)
    const pz = z + 0.6 + hash(k * 5.1) * 3.6 * hash(k * 1.3 + 2)
    pg(M(px, ST + 0.2 + (pz < z + 1.6 ? 0.0 : -0.01) + k * 0.0004, pz, hash(k * 2.2) * 6, -Math.PI / 2 + (hash(k * 9.1) - 0.5) * 0.3), k)
  }
  for (let k = 0; k < 7; k++) pg(M(xc - 4.6 + k * 1.05 + hash(k) * 0.2, ST + 2.4 + hash(k * 4.4) * 0.6, z + 0.16, 0, 0, (hash(k * 6.1) - 0.5) * 0.4), k + 40)
  // the bay window on the first floor where the diary is written
  const yb = ST + 4.4 + 1.65
  const bxc = (bx(1) + bx(2)) / 2
  add('paint', box(4.6, 0.3, 1.3), M(bxc, yb - 1.35, z + 0.65), 0xd8d0bc)
  add('paint', box(4.6, 0.4, 1.3), M(bxc, yb + 1.3, z + 0.65), 0xd8d0bc)
  add('window', new THREE.PlaneGeometry(2.6, 2.3), M(bxc, yb, z + 1.28), new THREE.Color(2.2, 1.6, 1.0))
  for (const s of [-1, 1]) add('window', new THREE.PlaneGeometry(1.0, 2.3), M(bxc + s * 1.75, yb, z + 0.85, s * 0.6), new THREE.Color(2.0, 1.5, 1.0))
  for (const dx of [-2.25, -1.3, 1.3, 2.25]) add('paint', box(0.14, 2.4, 0.14), M(bxc + dx, yb, z + (Math.abs(dx) > 2 ? 0.4 : 1.28)), 0xd8d0bc)
  c.spill.push([bxc, ST + 0.2, z + 2.6, 3.2])
  // fd speaking tubes: a brass plate beside the bay with mouthpieces 0 1 2 3
  const px = bxc + 3.0
  plate(0.9, 1.1, (g, w, hh) => {
    g.fillStyle = '#b58a3a'
    g.fillRect(0, 0, w, hh)
    const gr = g.createLinearGradient(0, 0, w, hh)
    gr.addColorStop(0, 'rgba(255,240,200,0.4)')
    gr.addColorStop(1, 'rgba(60,30,0,0.35)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, hh)
    g.fillStyle = '#2a1a08'
    g.textAlign = 'center'
    g.font = `700 ${hh * 0.11}px ${FONTS.copper}`
    g.fillText('SPEAKING TUBES', w / 2, hh * 0.13)
    g.font = `600 ${hh * 0.07}px ${FONTS.gill}`
    g.fillText('gabbyd · file descriptors', w / 2, hh * 0.23)
    const lab = ['0 stdin', '1 stdout', '2 stderr', '3 gabbyd.log']
    for (let i = 0; i < 4; i++) {
      g.font = `700 ${hh * 0.08}px ${FONTS.gill}`
      g.fillText(lab[i], i % 2 ? w * 0.72 : w * 0.28, hh * (i < 2 ? 0.52 : 0.9))
    }
  }, M(px, yb + 0.1, z + 0.06), { ppm: 400 })
  for (let i = 0; i < 4; i++) {
    const mx = px + (i % 2 ? 0.2 : -0.2)
    const my = yb + 0.1 + (i < 2 ? 0.17 : -0.25)
    add('brass', cyl(0.11, 0.05, 0.22, 12), M(mx, my, z + 0.17, 0, Math.PI / 2), C.brass)
  }
  // fd 0 1 2 tubes run off down into the ground (to the terminal); fd 3 is built as a live tube
  for (let i = 0; i < 3; i++) {
    const mx = px + (i % 2 ? 0.2 : -0.2)
    const my = yb + 0.1 + (i < 2 ? 0.17 : -0.25)
    add('rubber', tubeAlong([[mx, my, z + 0.25], [mx + 0.3 + i * 0.12, my - 0.4, z + 0.35], [px + 0.9 + i * 0.14, ST + 3, z + 0.25], [px + 0.9 + i * 0.14, ST + 0.2, z + 0.2]], 0.04, 24, 6), null, 0x2a2420)
  }
  // hanging bracket sign: an open diary
  const hx = h.x0 + 0.6
  add('iron', box(0.06, 0.06, 1.4), M(hx, ST + 4.9, z + 0.7), C.iron)
  add('iron', tubeAlong([[hx, ST + 4.2, z + 0.05], [hx, ST + 4.6, z + 0.5], [hx, ST + 4.88, z + 1.3]], 0.025, 10, 4), null, C.iron)
  plate(1.0, 0.75, (g, w, hh) => {
    g.fillStyle = '#5a1f14'
    g.fillRect(0, 0, w, hh)
    g.fillStyle = '#efe3c2'
    g.fillRect(w * 0.08, hh * 0.1, w * 0.4, hh * 0.8)
    g.fillRect(w * 0.52, hh * 0.1, w * 0.4, hh * 0.8)
    g.strokeStyle = 'rgba(40,30,20,0.6)'
    g.lineWidth = 2
    for (let i = 0; i < 9; i++) {
      for (const x0 of [w * 0.12, w * 0.56]) {
        g.beginPath()
        g.moveTo(x0, hh * (0.22 + i * 0.075))
        g.lineTo(x0 + w * 0.32 * (0.6 + hash(i + x0) * 0.4), hh * (0.22 + i * 0.075))
        g.stroke()
      }
    }
    g.fillStyle = '#5a1f14'
    g.font = `700 ${hh * 0.1}px ${FONTS.didot}`
    g.textAlign = 'center'
    g.fillText('Dear Diary,', w * 0.28, hh * 0.18)
    g.fillText('1312', w * 0.72, hh * 0.18)
  }, M(hx, ST + 4.4, z + 1.0, Math.PI / 2), { ppm: 300, both: true })
}
function deeFront(c, h, bx) {
  const { add, plate, sign, C } = c
  const z = HZ
  const xc = (h.x0 + h.x1) / 2
  // office window with gilt lettering
  add('window', new THREE.PlaneGeometry(4.2, 2.3), M(xc + 1.6, ST + 2.0, z + 0.04), new THREE.Color(0.95, 1.2, 0.85))
  add('oak', box(4.5, 0.6, 0.3, 1), M(xc + 1.6, ST + 0.5, z + 0.15), 0x2a2a22)
  plate(3.4, 0.42, (g, w, hh) => {
    g.fillStyle = 'rgba(30,40,30,1)'
    g.fillRect(0, 0, w, hh)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'D.  ·  ENQUIRY AGENT', w / 2, hh / 2 + 2, w * 0.92, hh * 0.7, FONTS.copper, '700')
  }, M(xc + 1.6, ST + 2.7, z + 0.06), { ppm: 260 })
  c.spill.push([xc + 1.6, ST + 0.2, z + 0.4, 2.2])
  // fascia
  add('paint', box(h.x1 - h.x0, 0.8, 0.35), M(xc, ST + 3.85, z + 0.18), 0x1b2a4a)
  plate(h.x1 - h.x0 - 0.6, 0.62, (g, w, hh) => {
    g.fillStyle = '#121d34'
    g.fillRect(0, 0, w, hh)
    g.strokeStyle = C.gold
    g.lineWidth = 3
    g.strokeRect(7, 7, w - 14, hh - 14)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'ENQUIRIES', w * 0.5, hh * 0.4, w * 0.8, hh * 0.44, FONTS.didot, '700')
    g.font = `600 ${hh * 0.22}px ${FONTS.gill}`
    g.fillText('bash  ·  interactive  ·  PID 2048', w * 0.5, hh * 0.76)
  }, M(xc, ST + 3.85, z + 0.37), { ppm: 220 })
  // brass name plate by the door
  sign(0.42, 0.3, ['D.', { t: 'by appointment', f: FONTS.gill }], { bg: '#b8903e', fg: '#2a1a08', ppm: 600, rivets: false }, M(bx(0) + 0.95, ST + 1.6, z + 0.05))
}

function bench(c, x, y, z) {
  const { add, C } = c
  for (let k = 0; k < 4; k++) add('oak', box(2.2, 0.05, 0.12, 1), M(x, y + 0.45, z - 0.22 + k * 0.14), 0x6a4a2a)
  for (let k = 0; k < 3; k++) add('oak', box(2.2, 0.11, 0.04, 1), M(x, y + 0.65 + k * 0.15, z + 0.27, 0, -0.18), 0x6a4a2a)
  for (const dx of [-0.95, 0.95]) {
    add('iron', box(0.06, 0.45, 0.5), M(x + dx, y + 0.22, z), C.ironGreen)
    add('iron', box(0.06, 0.7, 0.06), M(x + dx, y + 0.7, z + 0.28, 0, -0.18), C.ironGreen)
  }
}

// ------------------------------------------------------------------ pneumatic syscall station, the user end
function stationTop(c, s) {
  const { add, sign, plate, C } = c
  const x = s.x
  const z = -21.35
  add('stone', box(1.2, 0.22, 1.0), M(x, ST + 0.29, z), 0xc8c0ac)
  add('iron', cyl(0.46, 0.5, 1.45, 18), M(x, ST + 1.12, z), C.ironGreen)
  add('iron', cyl(0.53, 0.53, 0.1, 18), M(x, ST + 0.45, z), C.ironGreen)
  add('brass', cyl(0.52, 0.52, 0.08, 18), M(x, ST + 1.86, z), C.brass)
  add('brass', new THREE.SphereGeometry(0.5, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(x, ST + 1.9, z), C.brass)
  // posting hatch and a return tray
  add('brass', box(0.6, 0.12, 0.08), M(x, ST + 1.58, z - 0.47), C.brass)
  add('iron', box(0.54, 0.04, 0.1), M(x, ST + 1.6, z - 0.5), 0x050505)
  add('brass', box(0.62, 0.08, 0.3), M(x, ST + 0.6, z - 0.55), C.brass)
  add('brass', box(0.62, 0.14, 0.04), M(x, ST + 0.65, z - 0.7), C.brass)
  // the enamel number plate: syscall number and name
  sign(1.0, 0.6, [{ t: String(s.n), f: FONTS.didot }, { t: s.name, f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyT, sizes: [100, 50], ppm: 300, radius: 0.2 }, M(x, ST + 1.1, z - 0.52, Math.PI))
  // a small lamp on top (kept dim: four of these share the parapet)
  add('iron', cyl(0.03, 0.03, 0.5), M(x, ST + 2.55, z), C.iron)
  c.globe(x, ST + 2.9, z, 0.11, new THREE.Color(1.5, 0.95, 0.42))
  // the pneumatic tube: rises from the dome, arcs over the railing, down the wall face
  const pts = [[x, ST + 2.2, z + 0.15], [x, ST + 2.65, z + 0.5], [x, ST + 2.6, -20.45], [x, ST + 2.0, -19.6], [x, ST + 0.8, -19.45], [x, ST - 0.6, -19.42]]
  add('brass', tubeAlong(pts, 0.17, 40, 12), null, C.brass)
  // the boundary: a red privilege collar where the tube passes the coping
  add('red', cyl(0.24, 0.24, 0.3, 14), M(x, ST - 0.2, -19.42), 0xffffff)
  // number plate also on the wall side (seen from the kernel), with its own wall lamp
  const wx = x - 2.1
  sign(2.4, 1.5, [{ t: String(s.n), f: FONTS.didot }, { t: s.name, f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyT, sizes: [100, 50], ppm: 140, radius: 0.2 }, M(wx, ST - 2.1, -19.75))
  add('iron', box(0.05, 0.05, 0.7), M(wx, ST - 0.95, -19.65), C.iron)
  add('iron', cyl(0.12, 0.06, 0.1, 6), M(wx, ST - 1.0, -19.32), C.iron)
  c.globe(wx, ST - 1.1, -19.32, 0.12)
  c.lights.push({ pos: [wx, ST - 1.3, -18.6], color: 0xffb468, intensity: 5, distance: 6 })
}

// ------------------------------------------------------------------ /proc enquiry kiosk
function procKiosk(c, x0, x1) {
  const { add, sign, plate, C } = c
  const w = x1 - x0
  const xc = (x0 + x1) / 2
  const zf = -21.95 // face (towards the street, -z)
  const zb = -20.95
  // oak body against the parapet
  add('oak', box(w, 3.2, 1.0, 1), M(xc, ST + 0.55 + 1.6, (zf + zb) / 2), 0x5a3a22)
  add('oak', box(w + 0.4, 0.5, 0.2), M(xc, ST + 0.3, zf - 0.08), 0x3a2414)
  // counter
  add('oak', box(w + 0.2, 0.08, 0.5), M(xc, ST + 1.15, zf - 0.25), 0x7a5232)
  add('brass', box(w + 0.2, 0.04, 0.04), M(xc, ST + 1.17, zf - 0.5), C.brass)
  for (const dx of [-w / 2 + 0.1, w / 2 - 0.1]) add('iron', box(0.06, 0.6, 0.06), M(xc + dx, ST + 0.85, zf - 0.45), C.iron)
  // the pigeonhole wall: drawn face + real shelves + papers
  const cols = 8
  const rows = 6
  const pw = w - 0.4
  const ph = 1.86
  const y0 = ST + 1.25
  const chm = ph / rows
  const cwm = pw / cols
  const pids = [388, 455, 520, 611, 742, 903, 1024, 1144, 1203, 1287, 1290, 1301, 1312, 1355, 1401, 1437, 1474, 1511, 1548, 1585, 1622, 1700, 1777, 1801, 1888, 1902, 1963, 2001, 2048, 2101, 2177, 2210, 2290, 2333, 2401, 2470, 2512, 2600, 2671, 2702, 2777, 2810, 2903, 2999, 3012, 3101, 3150, 3201]
  const hot = pids.indexOf(1312)
  const cellX = (k) => x1 - 0.2 - cwm * (k + 0.5) // the face is turned to the street, so columns run -x
  const cellTop = (r) => y0 + ph - r * chm
  plate(pw, ph, (g, W, H) => {
    g.fillStyle = '#1a0f08'
    g.fillRect(0, 0, W, H)
    const cw = W / cols
    const ch = H / rows
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) {
        const i = r * cols + k
        const x = k * cw
        const y = r * ch
        const isHot = i === hot
        g.fillStyle = isHot ? '#6a3a12' : '#26170c'
        g.fillRect(x + 5, y + 5, cw - 10, ch - 10)
        // enamel label in the middle of the hole, clear of the shelf lip and the papers
        const ly = y + ch * 0.2
        const lh = ch * 0.36
        g.fillStyle = isHot ? '#b3161c' : '#b8903e'
        g.beginPath()
        g.roundRect(x + cw * 0.1, ly, cw * 0.8, lh, 5)
        g.fill()
        if (isHot) {
          g.strokeStyle = '#f4ead0'
          g.lineWidth = 3
          g.beginPath()
          g.roundRect(x + cw * 0.1 + 5, ly + 4, cw * 0.8 - 10, lh - 8, 4)
          g.stroke()
        }
        g.fillStyle = isHot ? '#f8eed6' : '#1a0f08'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, String(pids[i]), x + cw / 2, ly + lh / 2 + 1, cw * 0.7, lh * 0.82, FONTS.gill, '700')
      }
  }, M(xc, y0 + ph / 2, zf - 0.005, Math.PI), { ppm: 270, back: false })
  // shelves (3D, shallow so the labels read from below) and papers lying at the back
  for (let r = 0; r <= rows; r++) add('oak', box(pw, 0.035, 0.18), M(xc, y0 + chm * r, zf - 0.09), 0x4a2e18)
  for (let k = 0; k <= cols; k++) add('oak', box(0.035, ph, 0.12), M(x0 + 0.2 + cwm * k, y0 + ph / 2, zf - 0.06), 0x4a2e18)
  for (let i = 0; i < rows * cols; i++) {
    if (i === hot || hash(i * 3.1) < 0.3) continue
    const r = Math.floor(i / cols)
    const k = i % cols
    const n = 1 + Math.floor(hash(i) * 3)
    for (let j = 0; j < n; j++)
      add('paint', box(cwm * 0.72, 0.01, 0.1), M(cellX(k), cellTop(r) - chm + 0.03 + j * 0.014, zf - 0.06, hash(i + j) * 0.16 - 0.08), 0xe8dcc0)
  }
  // 1312: the only red cell, lit warm from inside, its card hanging out over the bottom lip
  const hr = Math.floor(hot / cols)
  const hk = hot % cols
  const hx = cellX(hk)
  const htop = cellTop(hr)
  add('glow', new THREE.PlaneGeometry(cwm * 0.8, chm * 0.26), M(hx, htop - chm * 0.78, zf - 0.02, Math.PI), new THREE.Color(0.85, 0.5, 0.2))
  add('red', box(cwm * 0.92, 0.03, 0.03), M(hx, htop - chm + 0.02, zf - 0.19), 0xffffff)
  plate(0.58, 0.29, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      g.font = `700 ${H * 0.17}px ${FONTS.type}`
      g.fillText('/proc/1312/fd/3', 14, H * 0.2)
      g.font = `500 ${H * 0.15}px ${FONTS.type}`
      g.fillText('-> /var/log/gabbyd.log', 14, H * 0.47)
      g.fillStyle = C.redT
      g.font = `700 ${H * 0.2}px ${FONTS.type}`
      g.fillText('(deleted)', 14, H * 0.77)
      g.strokeStyle = C.redT
      g.lineWidth = 3
      g.strokeRect(10, H * 0.62, W * 0.42, H * 0.3)
    })
  }, M(hx - 0.06, htop - chm - 0.13, zf - 0.22, Math.PI, -0.18, 0.2), { ppm: 900 })
  // a second card on the counter: what Dee has read so far
  plate(0.42, 0.3, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'left'
      g.font = `700 ${H * 0.12}px ${FONTS.type}`
      const L = ['$ df -h /', '  31G  31G  0  100%', '$ du -sh /', '  2.1G', '  ...29G nowhere']
      L.forEach((l, i) => g.fillText(l, 12, H * (0.18 + i * 0.17)))
    })
  }, M(xc - 1.2, ST + 1.2, zf - 0.28, Math.PI + 0.2, -Math.PI / 2), { ppm: 900 })
  // header, canopy, cresting
  add('oak', box(w + 0.6, 0.12, 1.7), M(xc, ST + 3.85, zf + 0.1, 0, 0.12), 0x2a3a2e)
  for (let k = 0; k < 22; k++) add('brass', new THREE.ConeGeometry(0.05, 0.22, 5), M(x0 - 0.2 + k * ((w + 0.4) / 21), ST + 4.05, zf + 0.15), C.brass)
  sign(w - 0.2, 0.56, [{ t: '/proc', f: FONTS.didot }, { t: 'PUBLIC ENQUIRIES · KEPT BY THE KERNEL', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [62, 26], ppm: 300 }, M(xc, ST + 3.47, zf - 0.03, Math.PI))
  // a lamp on a bracket over the counter
  add('iron', box(0.7, 0.05, 0.05), M(x0 - 0.3, ST + 3.0, zf - 0.1), C.iron)
  c.globe(x0 - 0.62, ST + 2.82, zf - 0.1, 0.13)
  c.lights.push({ pos: [xc, ST + 3.1, zf - 1.6], color: 0xffb468, intensity: 4, distance: 9 })
  c.pool.push([xc, ST + 0.2, zf - 1.2, 3.2, 0.55])
}

// ------------------------------------------------------------------ the ring buffer printer under its glass dome
function ticker(c, x, z) {
  // sits on the /proc counter; its tape spills over the edge into a basket on the pavement
  const { add, sign, C } = c
  add('oak', cyl(0.3, 0.32, 0.06, 20), M(x, ST + 1.22, z), 0x4a2a18)
  add('brass', cyl(0.31, 0.31, 0.03, 20), M(x, ST + 1.26, z), C.brass)
  add('brass', cyl(0.07, 0.07, 0.24, 12), M(x, ST + 1.4, z, 0, 0, Math.PI / 2), C.brass)
  add('brass', cyl(0.09, 0.09, 0.03, 18), M(x - 0.11, ST + 1.4, z, 0, 0, Math.PI / 2), C.brass)
  add('brass', cyl(0.12, 0.12, 0.03, 18), M(x + 0.11, ST + 1.38, z, 0, 0, Math.PI / 2), C.brass)
  add('iron', box(0.12, 0.16, 0.1), M(x, ST + 1.58, z), C.iron)
  add('brass', cyl(0.03, 0.03, 0.26, 8), M(x, ST + 1.38, z - 0.1, 0, Math.PI / 2), C.brass)
  add('glass', new THREE.SphereGeometry(0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(x, ST + 1.47, z), 0xffffff)
  add('glass', cyl(0.29, 0.29, 0.2, 20, 0, true), M(x, ST + 1.37, z), 0xffffff)
  add('brass', new THREE.SphereGeometry(0.04, 8, 6), M(x, ST + 1.78, z), C.brass)
  // basket on the pavement
  add('oak', cyl(0.28, 0.22, 0.4, 14, 0, true), M(x, ST + 0.38, z - 0.72), 0x8a6a3a)
  add('oak', cyl(0.22, 0.22, 0.02, 14), M(x, ST + 0.19, z - 0.72), 0x8a6a3a)
  add('oak', new THREE.TorusGeometry(0.28, 0.025, 4, 16), M(x, ST + 0.58, z - 0.72, 0, Math.PI / 2), 0x6a4a2a)
  c.tapes.push({ pts: [[x, ST + 1.37, z - 0.16], [x + 0.02, ST + 1.3, z - 0.26], [x, ST + 1.22, z - 0.31], [x - 0.03, ST + 1.0, z - 0.33], [x + 0.02, ST + 0.75, z - 0.42], [x - 0.04, ST + 0.55, z - 0.62], [x + 0.08, ST + 0.47, z - 0.78], [x - 0.06, ST + 0.45, z - 0.8]], w: 0.07, rep: 1.2 })
  sign(0.9, 0.18, [{ t: 'RING BUFFER · dmesg', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, ppm: 600 }, M(x + 0.62, ST + 1.62, z + 0.12, Math.PI))
  // the latest line runs out of the printer and along the counter front, facing the street
  c.plate(2.3, 0.1, (g, W, H) => {
    paper(g, W, H, () => {
      g.textBaseline = 'middle'
      g.font = `600 ${H * 0.62}px ${FONTS.type}`
      g.fillStyle = '#7a5a2a'
      const ts = '[51840.426295] '
      g.fillText(ts, 8, H * 0.54)
      let xx = 8 + g.measureText(ts).width
      g.fillStyle = '#1e1610'
      const a = 'gabbyd[1312]: write(3, …) = '
      g.fillText(a, xx, H * 0.54)
      xx += g.measureText(a).width
      g.fillStyle = '#b3161c'
      g.font = `700 ${H * 0.62}px ${FONTS.type}`
      g.fillText('-28 ENOSPC', xx, H * 0.54)
    }, { bg: '#e2d3a6', edge: '#c8b488' })
  }, M(x + 1.25, ST + 1.08, z - 0.275, Math.PI, 0, 0.012), { ppm: 700, back: false })
}

// ------------------------------------------------------------------ disk gauge on its column
function gauge(c, x, z) {
  const { add, plate, C } = c
  add('iron', cyl(0.1, 0.13, 1.65, 10), M(x, ST + 1.02, z + 0.04), C.ironGreen)
  add('iron', cyl(0.22, 0.26, 0.2, 12), M(x, ST + 0.28, z), C.ironGreen)
  const y = ST + 2.35
  add('brass', cyl(0.5, 0.5, 0.16, 28), M(x, y, z, 0, Math.PI / 2), C.brass)
  add('brass', new THREE.TorusGeometry(0.47, 0.04, 8, 32), M(x, y, z - 0.09), C.brass)
  plate(0.86, 0.86, (g, W, H) => dial(g, W, H), M(x, y, z - 0.085, Math.PI), { ppm: 520, back: false, circle: true })
  // the needle, pinned at full
  const a = -Math.PI * 0.75 + Math.PI * 1.5 * 1.0
  add('red', box(0.025, 0.36, 0.012), M(x, y, z - 0.105, 0, 0, -Math.PI / 4).multiply(new THREE.Matrix4().makeTranslation(0, -0.16, 0)), 0xffffff)
  add('brass', cyl(0.04, 0.04, 0.03, 10), M(x, y, z - 0.11, 0, Math.PI / 2), C.brass)
  // glass
  add('glass', new THREE.CircleGeometry(0.45, 28), M(x, y, z - 0.13, Math.PI), 0xffffff)
  add('glass', new THREE.CircleGeometry(0.45, 28), M(x, y, z - 0.13), 0xffffff)
  // steam pipe from the gauge down into the pavement
  add('brass', tubeAlong([[x, y - 0.5, z], [x, y - 0.8, z + 0.25], [x + 0.2, ST + 0.6, z + 0.35], [x + 0.2, ST, z + 0.35]], 0.03, 16, 6), null, C.copper)
  c.globe(x, y + 0.85, z, 0.12)
  add('iron', cyl(0.025, 0.025, 0.45), M(x, y + 0.55, z), C.iron)
}
export function dial(g, W, H, { title = 'nvme0', sub = '31G of 31G used', val = 1 } = {}) {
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
  // red zone 90-100%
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

// ------------------------------------------------------------------ paper props
export function ticket(c, m, w = 0.34) {
  c.plate(w, w * 0.5, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#c8191e'
      g.fillRect(0, 0, W, H * 0.26)
      g.fillStyle = '#f4ead0'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 ${H * 0.15}px ${FONTS.gill}`
      g.fillText('RETURNED · SYSCALL 1 write', W / 2, H * 0.13)
      g.fillStyle = '#c8191e'
      g.font = `700 ${H * 0.34}px ${FONTS.didot}`
      g.fillText('-28 ENOSPC', W / 2, H * 0.5)
      g.fillStyle = '#2a1a10'
      g.font = `italic 600 ${H * 0.13}px ${FONTS.didot}`
      g.fillText('No space left on device', W / 2, H * 0.78)
      // punched holes
      g.fillStyle = '#1a1410'
      for (let i = 0; i < 6; i++) {
        g.beginPath()
        g.arc(W * 0.08 + i * 10, H * 0.92, 3, 0, Math.PI * 2)
        g.fill()
      }
    }, { bg: '#f1e6c8', edge: '#c8191e' })
  }, m, { ppm: 1100, both: true, back: false })
}
export function telegram(c, m) {
  const { add, C } = c
  c.plate(0.5, 0.35, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.09}px ${FONTS.copper}`
      g.fillText('KERNEL TELEGRAPHS', W / 2, H * 0.12)
      g.strokeStyle = '#2a1a10'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(W * 0.1, H * 0.17)
      g.lineTo(W * 0.9, H * 0.17)
      g.stroke()
      g.font = `700 ${H * 0.19}px ${FONTS.didot}`
      g.fillText('SIGHUP', W / 2, H * 0.37)
      g.textAlign = 'left'
      g.font = `500 ${H * 0.075}px ${FONTS.type}`
      g.fillText('TO: gabbyd  PID 1312', W * 0.08, H * 0.55)
      g.fillText('FROM: bash  PID 2048   via 62 kill', W * 0.08, H * 0.66)
      g.font = `italic 600 ${H * 0.095}px ${FONTS.didot}`
      g.fillText('"Hang up and reopen your log."', W * 0.08, H * 0.82)
      g.font = `700 ${H * 0.07}px ${FONTS.gill}`
      g.textAlign = 'right'
      g.fillText('SIGNAL No. 1', W * 0.92, H * 0.94)
    }, { bg: '#e9dcae', edge: '#9a7a3a' })
  }, m, { ppm: 1100, back: false })
  // a brass clip holding it in the hatch
  add('brass', box(0.12, 0.05, 0.03), new THREE.Matrix4().copy(m).multiply(new THREE.Matrix4().makeTranslation(0, 0.16, 0.01)), C.brass)
}

// ------------------------------------------------------------------ backdrop: roofs, chimneys, spires
function backdrop(c) {
  const { add } = c
  // a second terrace behind, roofs only
  for (let k = 0; k < 28; k++) {
    const x = -125 + k * 10 + rnd(k, -2, 2)
    const h = 13 + rnd(k * 3, 0, 6)
    const z = -62 - rnd(k * 5, 0, 6)
    add('brick', box(10, h, 10, 1.2, k), M(x, ST + h / 2, z), 0x6a5a5a)
    add('slate', roof(10, 3, 10, 0.16, 0.2), M(x, ST + h, z), 0xffffff)
    for (let j = 0; j < 4; j++) {
      const lit = hash(k * 11 + j) < 0.45
      add('window', new THREE.PlaneGeometry(1, 1.7), M(x - 3.5 + j * 2.3, ST + h - 3.5 - (j % 2) * 3.4, z + 5.02), lit ? new THREE.Color(1.2, 0.9, 0.6) : new THREE.Color(0.05, 0.06, 0.1))
    }
    const chx = x + rnd(k * 7, -3, 3)
    add('brick', box(1.2, 4, 1, 1.2), M(chx, ST + h + 3, z), 0x6a5a5a)
    if (hash(k * 2.7) < 0.6) c.puffs.push({ pos: [chx, ST + h + 5.2, z], rate: 0.1, n: 5, rise: 8, size: 2.6, col: [0.28, 0.3, 0.36], a: 0.35, seed: k * 9 })
  }
  // skyline silhouettes far away (unfogged, dark against the afterglow)
  for (let k = 0; k < 30; k++) {
    const x = -300 + k * 22 + rnd(k * 1.3, -6, 6)
    const z = -190 - rnd(k * 2.1, 0, 90)
    const h = 14 + rnd(k * 4.4, 0, 22)
    const w = 14 + rnd(k * 6.1, 0, 14)
    add('sil', box(w, h, 12), M(x, ST - 6 + h / 2, z), 0x0b0e1a)
    if (hash(k * 5.5) < 0.5) add('sil', roofPrism(w, 5, 12), M(x, ST - 6 + h, z), 0x0b0e1a)
    for (let j = 0; j < 8; j++) if (hash(k * 31 + j) < 0.35) add('silwin', new THREE.PlaneGeometry(1.0, 1.4), M(x - w / 2 + 2 + hash(k + j * 3) * (w - 4), ST - 6 + h * (0.25 + hash(j * 7 + k) * 0.6), z + 6.02), new THREE.Color(1.1, 0.7, 0.35))
  }
  for (const [x, z, h] of [[-90, -230, 64], [40, -260, 58], [-10, -210, 44], [150, -240, 52]]) {
    add('sil', cyl(1.6, 2.6, h, 10), M(x, ST - 6 + h / 2, z), 0x0b0e1a)
    c.puffs.push({ pos: [x, ST - 6 + h + 2, z], rate: 0.06, n: 7, rise: 22, size: 9, col: [0.2, 0.2, 0.26], a: 0.35, seed: x })
  }
  // a church spire and a clock tower
  add('sil', box(8, 34, 8), M(-120, ST + 11, -220), 0x0b0e1a)
  add('sil', new THREE.ConeGeometry(5.6, 30, 4), M(-120, ST + 43, -220, Math.PI / 4), 0x0b0e1a)
  add('sil', box(9, 46, 9), M(70, ST + 17, -200), 0x0b0e1a)
  add('silwin', new THREE.CircleGeometry(2.8, 24), M(70, ST + 34, -195.45), new THREE.Color(2.2, 1.7, 1.0))
  add('sil', new THREE.ConeGeometry(6.6, 12, 4), M(70, ST + 46, -200, Math.PI / 4), 0x0b0e1a)
  // gasholder frame
  const gx = -40
  const gz = -230
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2
    add('sil', box(0.8, 30, 0.8), M(gx + Math.cos(a) * 22, ST + 9, gz + Math.sin(a) * 22), 0x0b0e1a)
  }
  for (const y of [6, 14, 22]) add('sil', new THREE.TorusGeometry(22, 0.4, 4, 48), M(gx, ST + y, gz, 0, Math.PI / 2), 0x0b0e1a)
  add('sil', cyl(21, 21, 18, 40), M(gx, ST + 3, gz), 0x0b0e1a)
}

// ------------------------------------------------------------------ a notice board on the railing: MISSING, 31G
function notice(c, x, z) {
  const { add, C } = c
  for (const dx of [-0.75, 0.75]) add('iron', box(0.07, 2.3, 0.07), M(x + dx, ST + 1.15, z), C.ironGreen)
  add('oak', box(1.62, 1.12, 0.06), M(x, ST + 1.62, z), 0x3a2414)
  add('oak', new THREE.ConeGeometry(1.05, 0.3, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.25), M(x, ST + 2.33, z), 0x2a3a2e)
  c.plate(0.7, 0.95, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.13}px ${FONTS.didot}`
      g.fillText('MISSING', W / 2, H * 0.15)
      g.font = `italic 600 ${H * 0.055}px ${FONTS.didot}`
      g.fillText('since the small hours', W / 2, H * 0.22)
      g.font = `700 ${H * 0.2}px ${FONTS.slab}`
      g.fillText('31G', W / 2, H * 0.43)
      g.font = `600 ${H * 0.05}px ${FONTS.gill}`
      g.fillText('of good disk, last seen in /var/log', W / 2, H * 0.52)
      g.font = `600 ${H * 0.047}px ${FONTS.type}`
      g.fillText('df: "used".   du: "nowhere".', W / 2, H * 0.62)
      g.strokeStyle = '#2a1a10'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(W * 0.15, H * 0.68)
      g.lineTo(W * 0.85, H * 0.68)
      g.stroke()
      g.font = `700 ${H * 0.06}px ${FONTS.copper}`
      g.fillText('ENQUIRE WITHIN', W / 2, H * 0.77)
      g.font = `600 ${H * 0.045}px ${FONTS.gill}`
      g.fillText('D. · bash · PID 2048 · Process Row', W / 2, H * 0.85)
      g.fillStyle = '#c8191e'
      g.beginPath()
      g.arc(W * 0.5, H * 0.03, 6, 0, Math.PI * 2)
      g.fill()
    }, { bg: '#eadcb4', edge: '#a8905a' })
  }, M(x - 0.35, ST + 1.62, z - 0.04, Math.PI, 0, 0.03), { ppm: 700, back: false })
  c.plate(0.62, 0.42, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.13}px ${FONTS.copper}`
      g.fillText('NOTICE', W / 2, H * 0.2)
      g.font = `600 ${H * 0.095}px ${FONTS.gill}`
      g.fillText('logrotate calls daily, 06:25', W / 2, H * 0.42)
      g.fillText('old logs will be unlinked', W / 2, H * 0.58)
      g.font = `italic 600 ${H * 0.09}px ${FONTS.didot}`
      g.fillText('kindly close what you keep open', W / 2, H * 0.8)
    }, { bg: '#dcd2b8', edge: '#8a8a7a' })
  }, M(x + 0.4, ST + 1.82, z - 0.04, Math.PI, 0, -0.04), { ppm: 800, back: false })
}
