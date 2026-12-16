// The boundary wall and, below it, the Kernel Engine Hall: an iron-and-glass
// shed full of machinery. VFS root rotunda, the Inode Yard, the scheduler
// clock and governor, the run queue, the telegraph office for signals, and
// the ring-buffer tape running the length of the wall.
import * as THREE from 'three'
import { M, box, cyl, roof, gable, tubeAlong, catenary, gearGeo, hash, rnd, FONTS, enamel, paper, fit, planeUV } from './kit.js'
import { ST, WZ, STATIONS } from './street.js'

export const FZ = 29.4 // hall front colonnade
export const QZ = 34 // quay edge
export const WATER = -2.2

export function ribCurve(x) {
  return new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 13.4, FZ), new THREE.Vector3(x, 26, 6), new THREE.Vector3(x, 17.6, WZ + 0.4))
}

export const INODES = [
  // [col x, row z, ino, name, links]
  [12, -8, 2049, 'passwd', 1], [21, -8, 2051, 'hosts', 1], [30, -8, 3307, 'crontab', 2], [39, -8, 4096, 'motd', 1],
  [12, 3, 1288, 'auth.log', 1], [21, 3, 1290, 'kern.log', 1], [30, 3, 5150, 'sshd.pid', 1], [39, 3, 6001, '.bashrc', 3],
  [12, 14, 1311, '', 0], [21, 14, 1340, 'gabbyd.log', 1], [30, 14, 7777, 'dmesg.0', 1], [39, 14, 8800, 'lastlog', 1],
]
export const DELETED = { x: 12, z: 14 }

export function buildHall(c) {
  const { add, sign, plate, C } = c

  // ---------------------------------------------------------------- the boundary wall (and the terrace mass)
  add('brick', box(270, 27, 8, 1.2, 3), M(5, ST - 13.5 + 0, WZ - 4), 0xc8b8a8)
  add('paint', box(270, 26, 100, 0), M(5, ST - 13, WZ - 58), 0x141416)
  // pilasters, string courses, plinth, corbels for the ribs
  for (let x = -126; x <= 136; x += 10) {
    add('brick', box(1.6, ST + 2, 0.7, 1.2, x), M(x, (ST - 2) / 2, WZ + 0.35), 0xc0b0a0)
    add('stone', box(2.0, 0.8, 1.1), M(x, 17.2, WZ + 0.55), 0xd0c8b4) // corbel
    add('stone', box(1.9, 0.5, 0.9), M(x, 0.25, WZ + 0.45), 0xd0c8b4)
  }
  for (const y of [6.5, 13.5]) add('stone', box(270, 0.35, 0.35, 1.2), M(5, y, WZ + 0.12), 0xd0c8b4)
  add('stone', box(270, 1.1, 0.5, 1.2), M(5, 0.55, WZ + 0.2), 0xb8b0a0)
  // blind arches between pilasters (stone arch rings)
  for (let x = -121; x <= 131; x += 10) {
    const arch = new THREE.TorusGeometry(3.4, 0.22, 6, 18, Math.PI)
    add('stone', arch, M(x, 9.4, WZ + 0.1), 0xcdc4b0)
  }
  // great enamel board on the wall above the roof line
  sign(28, 2.6, [{ t: 'THE KERNEL · ENGINE HALL', f: FONTS.didot }, { t: 'RING 0 · ADMITTANCE BY PNEUMATIC SYSCALL ONLY · EST. 1991', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [130, 46], ppm: 72 }, M(-42, 21.4, WZ + 0.1))
  // privilege: a red-enamel plate at each pneumatic crossing
  for (const s of STATIONS) {
    sign(1.5, 0.48, [{ t: 'RING 0', f: FONTS.copper }, { t: 'privileged · no admittance', f: FONTS.gill }], { bg: C.redEnamel, fg: '#f4ead0', sizes: [60, 30], ppm: 300 }, M(s.x - 1.25, 4.1, WZ + 0.1))
  }

  // ---------------------------------------------------------------- hall floor, quay, left end wall
  add('flags', box(108, 0.6, 54, 1.8), M(4, -0.3, (WZ + QZ) / 2), 0xb0b0b8)
  add('flags', box(80, 0.6, 54, 1.8), M(-90, -0.3, (WZ + QZ) / 2), 0x9a9aa4)
  add('flags', box(84, 0.6, 54, 1.8), M(100, -0.3, (WZ + QZ) / 2), 0x9a9aa4)
  add('stone', box(270, 0.4, 1.2, 1.2), M(5, -0.18, QZ - 0.6), 0xd0c8b4) // quay coping
  add('stone', box(270, 3.6, 1.0, 1.2), M(5, -2.2, QZ - 0.5), 0x8a8274)
  // tram rails in the floor running out to the quay
  for (const x of [-1.2, -0.0]) add('iron', box(0.1, 0.03, 52), M(x + 47, 0.01, 7), 0x5a5a5e)
  // left end: brick wall with three tall arched windows
  add('brick', box(1.4, 15, 50, 1.2, 21), M(-50.7, 7.5, (WZ + FZ) / 2 + 0.2), 0xb8a898)
  for (const z of [-8, 5, 18]) {
    add('window', new THREE.PlaneGeometry(4, 8), M(-49.98, 6.5, z, Math.PI / 2), new THREE.Color(0.6, 0.45, 0.3))
    add('stone', new THREE.TorusGeometry(2.1, 0.22, 6, 14, Math.PI), M(-49.9, 10.5, z, Math.PI / 2), 0xd0c8b4)
  }
  // warehouses beyond (silhouettes on the quay to the left)
  for (let k = 0; k < 10; k++) {
    const x = k < 5 ? -62 - k * 14 : 70 + (k - 5) * 14
    add('brick', box(12, 12 + (k % 2) * 4, 22, 1.2, k + 50), M(x, 6 + (k % 2) * 2, 18), 0x8a7a70)
    add('slate', roof(12, 3, 22, 0.16, 0.2), M(x, 12 + (k % 2) * 4, 18, Math.PI / 2), 0xffffff)
    for (let j = 0; j < 3; j++) add('window', new THREE.PlaneGeometry(1.2, 2), M(x - 3.5 + j * 3.5, 7, 29.03), hash(k * 3 + j) < 0.5 ? new THREE.Color(1.1, 0.8, 0.5) : new THREE.Color(0.05, 0.06, 0.1))
    add('oak', box(4, 5, 0.2), M(x, 2.5, 29.05), 0x3a2a1a)
  }

  // ---------------------------------------------------------------- colonnade, eaves girder, ribs, glass
  for (let x = -50; x <= 50; x += 10) {
    add('iron', cyl(0.32, 0.36, 11.6, 14), M(x, 6.0, FZ), C.ironGreen)
    add('iron', cyl(0.55, 0.62, 0.6, 14), M(x, 0.3, FZ), C.ironGreen)
    add('iron', cyl(0.7, 0.36, 0.7, 14), M(x, 11.9, FZ), C.ironGreen)
    add('brass', new THREE.TorusGeometry(0.4, 0.06, 6, 16), M(x, 1.2, FZ, 0, Math.PI / 2), C.brass)
  }
  // lattice girder
  add('iron', box(101.4, 0.35, 0.5), M(0, 12.4, FZ), C.ironGreen)
  add('iron', box(101.4, 0.35, 0.5), M(0, 13.6, FZ), C.ironGreen)
  for (let x = -50; x < 50; x += 1.25) {
    const d = new THREE.BoxGeometry(0.12, 1.7, 0.12)
    add('iron', d, M(x + 0.625, 13.0, FZ, 0, 0, (Math.floor((x + 50) / 1.25) % 2 ? 1 : -1) * 0.75), C.ironGreen)
  }
  sign(18, 1.05, [{ t: 'KERNEL ENGINE HALL', f: FONTS.didot }], { bg: C.enamelGreen, fg: C.gold, ppm: 100 }, M(0, 13.0, FZ + 0.3))
  // ribs: a double arch truss per bay
  const ribPts = (x, off) => {
    const cu = ribCurve(x)
    const out = []
    for (let i = 0; i <= 24; i++) {
      const p = cu.getPoint(i / 24)
      const tn = cu.getTangent(i / 24)
      const nrm = new THREE.Vector3(0, -tn.z, tn.y).normalize() // inward
      out.push(p.clone().addScaledVector(nrm, off))
    }
    return out
  }
  for (let x = -50; x <= 50; x += 10) {
    const outer = ribPts(x, 0)
    const inner = ribPts(x, -1.0)
    add('iron', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outer), 40, 0.2, 5), null, C.ironGreen)
    add('iron', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inner), 40, 0.13, 5), null, C.ironGreen)
    for (let i = 1; i < 24; i += 1) {
      const a = outer[i]
      const b = inner[i + (i % 2 ? 1 : -1)]
      const len = a.distanceTo(b)
      const g = new THREE.CylinderGeometry(0.05, 0.05, len, 4)
      const mid = a.clone().add(b).multiplyScalar(0.5)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
      add('iron', g, new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)), C.ironGreen)
    }
  }
  // purlins and the glazed part of the roof (the rear half; the front is left open, a cutaway)
  const cu0 = ribCurve(0)
  for (let i = 1; i < 16; i++) {
    const p = cu0.getPoint(i / 16)
    add('iron', cyl(0.07, 0.07, 100, 5), M(0, p.y + 0.15, p.z, 0, 0, Math.PI / 2), C.ironGreen)
  }
  {
    const u0 = 0.56
    const u1 = 0.985
    const N = 10
    for (let i = 0; i < N; i++) {
      const a = cu0.getPoint(u0 + ((u1 - u0) * i) / N)
      const b = cu0.getPoint(u0 + ((u1 - u0) * (i + 1)) / N)
      const len = Math.hypot(b.y - a.y, b.z - a.z)
      const ang = Math.atan2(b.y - a.y, -(b.z - a.z))
      add('glass', new THREE.PlaneGeometry(100, len), M(0, (a.y + b.y) / 2 + 0.24, (a.z + b.z) / 2, 0, -Math.PI / 2 + ang), 0xffffff)
      for (let x = -50; x <= 50; x += 2.5) add('iron', box(0.06, 0.08, len), M(x, (a.y + b.y) / 2 + 0.22, (a.z + b.z) / 2, 0, ang), C.ironGreen)
    }
  }
  // pendant gas lamps in the bays
  for (let x = -45; x <= 45; x += 10)
    for (const z of [-2, 15]) {
      if (z === 15 && (x === 5 || x === 15)) continue // keep the hero's sky clear
      const top = ribCurve(0).getPoint(z < 5 ? 0.62 : 0.4).y
      const y = 9.6
      add('iron', cyl(0.03, 0.03, top - y, 4), M(x, (top + y) / 2, z), C.iron)
      add('brass', cyl(0.5, 0.12, 0.3, 10), M(x, y + 0.1, z), C.brass)
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + x
        c.globe(x + Math.cos(a) * 0.45, y - 0.2, z + Math.sin(a) * 0.45, 0.15)
      }
      c.pool.push([x, 0.02, z, 7, 0.55])
    }

  // ---------------------------------------------------------------- lower syscall terminals (kernel end)
  for (const s of STATIONS) terminal(c, s)

  // ---------------------------------------------------------------- the ring buffer: a tape loop the length of the wall
  {
    const y = 15.3
    c.tapes.push({ flat: true, x0: -49, x1: 49, y, z: WZ + 0.75, h: 0.95, rep: 2.4, dir: 1 })
    add('brass', box(98, 0.08, 0.12), M(0, y + 0.52, WZ + 0.8), C.brass)
    add('brass', box(98, 0.08, 0.12), M(0, y - 0.52, WZ + 0.8), C.brass)
    for (const x of [-49.6, 49.6]) {
      add('brass', cyl(0.75, 0.75, 1.0, 20), M(x, y - 0.45, WZ + 0.9, 0, Math.PI / 2), C.brass)
      add('iron', box(0.3, 2.2, 1.2), M(x + Math.sign(x) * 0.5, y - 0.45, WZ + 0.7), C.ironGreen)
    }
    for (let x = -40; x <= 40; x += 10) add('iron', box(0.1, 1.6, 0.6), M(x + 5, y - 0.5, WZ + 0.45), C.ironGreen)
    sign(4.2, 0.55, [{ t: 'RING BUFFER · KERNEL LOG · read with dmesg', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, ppm: 200 }, M(-10, 16.15, WZ + 0.78))
  }

  // ---------------------------------------------------------------- VFS root rotunda
  vfs(c, -14, 8)
  // ---------------------------------------------------------------- the inode yard
  inodeYard(c)
  // ---------------------------------------------------------------- scheduler: clock, gears, governor, run queue
  scheduler(c, -33)
  // ---------------------------------------------------------------- telegraph office (signals)
  telegraph(c, 36)
  // ---------------------------------------------------------------- the block I/O engine: writes go out to the disk
  blockEngine(c, 38, 24.5)
  // ---------------------------------------------------------------- hall clutter: crates, a line shaft
  for (let k = 0; k < 7; k++) {
    const x = -46 + rnd(k, 0, 6)
    const z = 20 + rnd(k * 3, 0, 6)
    add('oak', box(1.1, 0.9, 1.1, 1), M(x, 0.45 + (k > 4 ? 0.9 : 0), z, rnd(k * 7, -0.3, 0.3)), 0x9a7a4a)
  }
}

// ------------------------------------------------------------------
function terminal(c, s) {
  const { add, sign, C } = c
  const x = s.x
  const z = WZ + 0.95
  // glass tube with brass collars down the wall face, a capsule track inside (capsules are animated)
  const top = ST - 0.6
  const bot = 2.6
  add('glass', cyl(0.22, 0.22, top - bot, 14, 0, true), M(x, (top + bot) / 2, WZ + 0.58), 0xffffff)
  for (let y = bot; y <= top; y += 2.4) {
    add('brass', cyl(0.27, 0.27, 0.18, 14), M(x, y, WZ + 0.58), C.brass)
    add('brass', box(0.12, 0.12, 0.5), M(x, y, WZ + 0.3), C.brass)
  }
  c.capsuleRuns.push({ x, z: WZ + 0.58, y0: top, y1: bot, up: s.n === 0 })
  // receiving cabinet
  add('iron', box(1.7, 2.6, 1.1), M(x, 1.3, z), C.ironGreen)
  add('brass', box(1.8, 0.12, 1.2), M(x, 2.66, z), C.brass)
  add('brass', new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(x, 2.7, WZ + 0.58), C.brass)
  add('brass', box(1.4, 0.06, 0.06), M(x, 0.5, z + 0.56), C.brass)
  // capsule basket with a delivered capsule lying in it
  add('brass', box(1.0, 0.1, 0.5), M(x, 1.0, z + 0.7), C.brass)
  add('iron', box(1.0, 0.25, 0.04), M(x, 1.12, z + 0.95), C.iron)
  add('brass', cyl(0.12, 0.12, 0.45, 12), M(x - 0.15, 1.17, z + 0.7, 0, 0, Math.PI / 2), C.copper)
  // the cage gate: an iron grille in front of the hatch
  for (let k = 0; k < 8; k++) add('iron', box(0.03, 1.1, 0.03), M(x - 0.42 + k * 0.12, 1.9, z + 0.57), C.iron)
  add('iron', box(1.0, 0.05, 0.05), M(x, 2.45, z + 0.57), C.iron)
  add('iron', box(1.0, 0.05, 0.05), M(x, 1.35, z + 0.57), C.iron)
  add('window', new THREE.PlaneGeometry(0.9, 1.05), M(x, 1.9, z + 0.555), new THREE.Color(1.6, 1.15, 0.7))
  sign(1.3, 0.7, [{ t: String(s.n), f: FONTS.didot }, { t: s.name, f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyT, sizes: [90, 44], ppm: 300, radius: 0.2 }, M(x, 3.35, WZ + 0.82))
  c.lights.push({ pos: [x, 3.2, z + 1.8], color: 0xffb060, intensity: 10, distance: 8 })
}

// ------------------------------------------------------------------ VFS
function vfs(c, cx, cz) {
  const { add, sign, plate, C } = c
  add('stone', cyl(7.4, 7.6, 0.3, 48, 1.4), M(cx, 0.15, cz), 0xc8c0ac)
  add('stone', cyl(6.6, 6.8, 0.6, 48, 1.4), M(cx, 0.3, cz), 0xd8d0bc)
  add('brass', new THREE.TorusGeometry(6.7, 0.08, 6, 64), M(cx, 0.6, cz, 0, Math.PI / 2), C.brass)
  // inlaid floor: concentric rings and the six directories
  plate(13, 13, (g, W, H) => {
    const r = W / 2
    g.fillStyle = '#b8ae98'
    g.fillRect(0, 0, W, H)
    g.translate(r, r)
    const ring = (rr, col, lw) => {
      g.strokeStyle = col
      g.lineWidth = lw
      g.beginPath()
      g.arc(0, 0, rr, 0, Math.PI * 2)
      g.stroke()
    }
    g.fillStyle = '#1b2a4a'
    g.beginPath()
    g.arc(0, 0, r * 0.98, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#d8ccae'
    g.beginPath()
    g.arc(0, 0, r * 0.9, 0, Math.PI * 2)
    g.fill()
    ring(r * 0.86, '#b8903e', 6)
    ring(r * 0.3, '#b8903e', 6)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6
      g.strokeStyle = '#1b2a4a'
      g.lineWidth = 10
      g.beginPath()
      g.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3)
      g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86)
      g.stroke()
    }
    g.fillStyle = '#1b2a4a'
    g.font = `700 ${r * 0.075}px ${FONTS.copper}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const txt = 'VIRTUAL FILE SYSTEM · EVERY PATH BEGINS AT THE ROOT · '
    for (let i = 0; i < txt.length; i++) {
      const a = (i / txt.length) * Math.PI * 2
      g.save()
      g.rotate(a)
      g.fillText(txt[i], 0, -r * 0.94)
      g.restore()
    }
    g.font = `700 ${r * 0.4}px ${FONTS.didot}`
    g.fillText('/', 0, 6)
  }, M(cx, 0.605, cz, 0, -Math.PI / 2), { ppm: 46, back: false, circle: true })
  // column
  add('iron', cyl(0.42, 0.5, 8, 16), M(cx, 4.6, cz), C.ironGreen)
  add('iron', cyl(0.9, 1.0, 0.6, 16), M(cx, 0.9, cz), C.ironGreen)
  add('iron', cyl(0.8, 0.45, 0.8, 16), M(cx, 8.8, cz), C.ironGreen)
  for (const y of [2.2, 4.2, 6.2]) add('brass', new THREE.TorusGeometry(0.46, 0.05, 6, 20), M(cx, y, cz, 0, Math.PI / 2), C.brass)
  // the root disc: a brass bezel, cream enamel face with "/", and a rotating gear behind
  const y = 10.8
  add('brass', new THREE.TorusGeometry(1.75, 0.16, 10, 40), M(cx, y, cz + 0.35), C.brass)
  plate(3.4, 3.4, (g, W, H) => {
    const r = W / 2
    g.fillStyle = '#0d0b09'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#efe6cf'
    g.beginPath()
    g.arc(r, r, r - 2, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = '#1b2a4a'
    g.lineWidth = 6
    g.beginPath()
    g.arc(r, r, r * 0.86, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = '#1b2a4a'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${r * 1.35}px ${FONTS.slab}`
    g.fillText('/', r, r + r * 0.05)
    g.font = `700 ${r * 0.13}px ${FONTS.copper}`
    g.fillText('ROOT', r, r * 0.3)
    g.fillText('V · F · S', r, r * 1.72)
  }, M(cx, y, cz + 0.37), { ppm: 110, back: false, circle: true })
  c.gears.push({ geo: gearGeo(2.5, 40, 0.3, 8), pos: [cx, y, cz + 0.05], rot: [0, 0, 0], speed: 0.12, col: C.brass })
  c.gears.push({ geo: gearGeo(1.0, 16, 0.25, 0), pos: [cx + 3.3, y - 1.2, cz], rot: [0, 0, 0], speed: -0.3, col: C.copper })
  add('brass', cyl(0.42, 0.42, 0.2, 18), M(cx + 3.3, y - 1.2, cz + 0.2, 0, Math.PI / 2), C.brass)
  sign(0.7, 0.3, [{ t: 'dcache', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, ppm: 400, rivets: false }, M(cx + 3.3, y - 1.2, cz + 0.32))
  // six directory branches to hoppers
  const dirs = ['/etc', '/var', '/home', '/dev', '/proc', '/tmp']
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6
    const ca = Math.cos(a)
    const sa = -Math.sin(a)
    const hx = cx + ca * 5.4
    const hz = cz + sa * 5.4
    add('brass', tubeAlong([[cx + ca * 0.5, 9.0, cz + sa * 0.5], [cx + ca * 2.2, 8.6, cz + sa * 2.2], [cx + ca * 4.4, 6.4, cz + sa * 4.4], [hx, 3.6, hz], [hx, 2.9, hz]], 0.14, 30, 8), null, k === 1 ? C.copper : C.brass)
    add('brass', cyl(0.62, 0.22, 0.8, 16, 0, true), M(hx, 2.5, hz), C.brass)
    add('iron', cyl(0.14, 0.22, 1.9, 10), M(hx, 1.2, hz), C.ironGreen)
    sign(1.1, 0.42, [{ t: dirs[k], f: FONTS.didot }], { bg: C.enamelCream, fg: C.navyT, ppm: 300 }, M(hx + ca * 0.25, 1.45, hz + sa * 0.25, Math.atan2(ca, sa)))
  }
  // path components on a carousel around the column (rotates)
  const parts = ['var', 'log', 'gabbyd.log', 'etc', 'passwd', 'proc', '1312', 'fd', 'home', 'dee']
  const car = []
  for (let k = 0; k < parts.length; k++) {
    const a = (k / parts.length) * Math.PI * 2
    car.push({ a, t: parts[k] })
  }
  c.carousel = { cx, cz, y: 5.0, r: 1.25, parts: car }
  add('brass', new THREE.TorusGeometry(1.25, 0.04, 6, 40), M(cx, 5.38, cz, 0, Math.PI / 2), C.brass)
  // a lamp pair and the gateway sign
  for (const dx of [-2.8, 2.8]) {
    add('iron', cyl(0.1, 0.12, 3.6, 10), M(cx + dx, 1.8, cz + 7.6), C.ironGreen)
    c.globe(cx + dx, 3.8, cz + 7.6, 0.2)
  }
  add('iron', box(5.8, 0.12, 0.12), M(cx, 3.35, cz + 7.6), C.ironGreen)
  sign(5.0, 0.95, [{ t: 'VIRTUAL FILE SYSTEM', f: FONTS.didot }, { t: 'paths resolved here · ask at the root', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [60, 30], ppm: 200 }, M(cx, 2.75, cz + 7.62))
  c.lights.push({ pos: [cx + 3, 5.5, cz + 6], color: 0xffb468, intensity: 40, distance: 20 })
  c.pool.push([cx, 0.62, cz, 9, 0.6])
}

// ------------------------------------------------------------------ inode yard
function inodeYard(c) {
  const { add, sign, plate, C } = c
  // the yard: cobbles, an iron fence, a gate arch
  add('cobble', box(38, 0.06, 32, 1.6), M(25.5, 0.02, 4), 0xd0d0d8)
  const fx0 = 6.6
  const fx1 = 44.6
  const fz0 = -13.5
  const fz1 = 20.5
  const fence = (ax, az, bx, bz, gapAt = null) => {
    const len = Math.hypot(bx - ax, bz - az)
    const n = Math.floor(len / 0.18)
    const ang = Math.atan2(bx - ax, bz - az)
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n
      const z = az + ((bz - az) * i) / n
      if (gapAt && Math.hypot(x - gapAt[0], z - gapAt[1]) < 1.6) continue
      add('iron', box(0.025, 1.1, 0.025), M(x, 0.55, z), C.iron)
      add('iron', new THREE.ConeGeometry(0.035, 0.12, 4), M(x, 1.15, z), C.iron)
    }
    add('iron', box(0.05, 0.05, len), M((ax + bx) / 2, 0.95, (az + bz) / 2, ang), C.iron)
    add('iron', box(0.05, 0.05, len), M((ax + bx) / 2, 0.2, (az + bz) / 2, ang), C.iron)
  }
  fence(fx0, fz0, fx0, fz1)
  fence(fx1, fz0, fx1, fz1)
  fence(fx0, fz1, fx1, fz1, [25.5, fz1])
  fence(fx0, fz0, fx1, fz0)
  for (const dx of [-1.7, 1.7]) {
    add('iron', box(0.18, 4.0, 0.18), M(25.5 + dx, 2.0, fz1), C.ironGreen)
    c.globe(25.5 + dx, 4.25, fz1, 0.17)
  }
  add('iron', new THREE.TorusGeometry(1.7, 0.07, 6, 20, Math.PI), M(25.5, 4.0, fz1), C.ironGreen)
  sign(3.0, 0.62, [{ t: 'INODE YARD', f: FONTS.didot }, { t: 'one house per file · links kept on the door', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [56, 22], ppm: 260 }, M(25.5, 3.55, fz1 + 0.05), true)
  for (const [x, z, ino, name, links] of INODES) inodeHouse(c, x, z, ino, name, links)
  c.lights.push({ pos: [25, 7, 4], color: 0xffb060, intensity: 60, distance: 26 })
  c.lights.push({ pos: [36, 8, 10], color: 0xffb060, intensity: 14, distance: 16 })
}
function inodeHouse(c, x, z, ino, name, links) {
  const { add, sign, plate, C } = c
  const dead = links === 0
  const w = 4.4
  const d = 4.2
  const h = 3.2
  const tilt = dead ? 0.12 : 0 // the dead one leans west, onto its shores
  const base = M(x, 0, z, 0, 0, tilt)
  const T = (lx, ly, lz, ry = 0, rx = 0, rz = 0) => base.clone().multiply(M(lx, ly, lz, ry, rx, rz))
  const tint = dead ? 0xb8a898 : [0xd9c69c, 0xffffff, 0xc8b8a8][Math.floor(hash(ino) * 3)]
  add('stone', box(w + 0.3, 0.3, d + 0.3), T(0, 0.15, 0), 0xb0a898)
  add('brick', box(w, h, d, 1.2, ino), T(0, 0.3 + h / 2, 0), tint)
  add('brick', gable(0.3, 1.6, w).rotateY(Math.PI / 2), T(0, 0.3 + h, d / 2 - 0.15), tint)
  add('brick', gable(0.3, 1.6, w).rotateY(Math.PI / 2), T(0, 0.3 + h, -d / 2 + 0.15), tint)
  const rf = roof(d + 0.2, 1.6, w, 0.14, 0.25).map((g) => g.rotateY(Math.PI / 2))
  add('slate', rf, T(0, 0.3 + h, 0), 0xffffff)
  // door, window, plate
  add('oak', box(0.95, 2.05, 0.08, 1), T(-0.7, 0.3 + 1.03, d / 2 + 0.03), 0x4a2a1a)
  for (const yy of [0.7, 1.9]) add('iron', box(0.9, 0.06, 0.03), T(-0.7, 0.3 + yy, d / 2 + 0.08), C.iron)
  const lit = dead || hash(ino * 1.7) < 0.55
  add('window', new THREE.PlaneGeometry(0.9, 1.1), T(1.0, 0.3 + 1.6, d / 2 + 0.02), lit ? new THREE.Color(1.8, 1.25, 0.75) : new THREE.Color(0.08, 0.1, 0.14))
  add('stone', box(1.2, 0.18, 0.2), T(1.0, 0.3 + 2.25, d / 2 + 0.08), 0xd0c8b4)
  add('stone', box(1.1, 0.1, 0.25), T(1.0, 0.3 + 1.0, d / 2 + 0.1), 0xd0c8b4)
  const plateOpts = dead
    ? { bg: C.redEnamel, fg: '#f6ecd2', sizes: [44, 40], ppm: 300 }
    : { bg: C.enamelCream, fg: C.navyT, sizes: [44, 40], ppm: 300 }
  sign(1.5, 0.62, [{ t: `INO ${ino}`, f: FONTS.didot }, { t: `LINKS ${links}`, f: FONTS.gill }], plateOpts, T(0, 0.3 + h + 0.5, d / 2 + 0.03))
  // the front-garden signpost: the file's name (its link). The deleted one has an empty bracket.
  add('oak', box(0.09, 1.4, 0.09), M(x + 1.6, 0.7, z + d / 2 + 1.1), 0x5a3a22)
  if (dead) DELETED.coupling = new THREE.Vector3(-w / 2 - 0.3, 0.3 + 2.6, 0.4).applyMatrix4(base)
  if (!dead) {
    sign(1.3, 0.34, [{ t: name, f: FONTS.type }], { bg: '#e8dcc0', fg: '#2a1a10', ppm: 300, rivets: false }, M(x + 1.6, 1.35, z + d / 2 + 1.16))
  } else {
    add('iron', box(1.3, 0.04, 0.04), M(x + 1.6, 1.55, z + d / 2 + 1.16), C.iron)
    for (const dx of [-0.6, 0.6]) add('iron', box(0.02, 0.12, 0.02), M(x + 1.6 + dx, 1.48, z + d / 2 + 1.16), C.iron)
    // the name board lies face-up in the mud, struck through
    c.plate(1.7, 0.44, (g, W, H) => {
      g.fillStyle = '#d8ccb0'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'gabbyd.log', W / 2, H / 2, W * 0.8, H * 0.6, FONTS.type, '700')
      g.strokeStyle = '#c8191e'
      g.lineWidth = 8
      g.beginPath()
      g.moveTo(W * 0.08, H * 0.55)
      g.lineTo(W * 0.92, H * 0.45)
      g.stroke()
    }, M(x - 2.7, 0.5, z + 3.0, -0.75, -0.4, 0.08), { ppm: 300 })
    // a red tag on the door, a red lamp, shoring timbers on the leaning side
    c.plate(0.8, 1.0, (g, W, H) => {
      g.fillStyle = '#c8191e'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#f6ecd2'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.13}px ${FONTS.copper}`
      g.fillText('UNLINKED', W / 2, H * 0.2)
      g.font = `600 ${H * 0.085}px ${FONTS.gill}`
      g.fillText('no name points here', W / 2, H * 0.36)
      g.fillText('space NOT freed:', W / 2, H * 0.52)
      g.font = `700 ${H * 0.12}px ${FONTS.gill}`
      g.fillText('HELD OPEN', W / 2, H * 0.7)
      g.fillText('BY fd 3', W / 2, H * 0.86)
    }, T(-0.7, 0.3 + 1.2, d / 2 + 0.1, 0, 0, 0.04), { ppm: 280 })
    add('iron', box(0.06, 0.06, 0.6), T(-0.7, 0.3 + 2.55, d / 2 + 0.3), C.iron)
    add('red', new THREE.SphereGeometry(0.17, 14, 10), T(-0.7, 0.3 + 2.35, d / 2 + 0.6), 0xffffff)
    c.lights.push({ pos: [x - 0.7, 2.6, z + d / 2 + 1.6], color: 0xff2a1a, intensity: 40, distance: 16, red: true })
    // shores on the leaning (west) side: raking timbers, a wall plate and sole pieces
    for (const dz of [-1.4, 1.4]) {
      add('oak', box(0.24, 4.4, 0.24, 1), M(x - w / 2 - 1.5, 1.85, z + dz, 0, 0, -0.62), 0x8a6a42)
      add('oak', box(0.6, 0.2, 0.5), M(x - w / 2 - 2.85, 0.1, z + dz), 0x7a5a3a)
      add('iron', box(0.06, 0.3, 0.06), M(x - w / 2 - 3.2, 0.15, z + dz), C.iron)
    }
    add('oak', box(0.18, 3.0, 4.0), T(-w / 2 - 0.1, 0.3 + 2.0, 0), 0x7a5a3a)
    // the coupling where fd 3 arrives: brass collar with a "3" tag
    add('brass', cyl(0.24, 0.24, 0.36, 14), T(-w / 2 - 0.25, 0.3 + 2.6, 0.4, 0, 0, Math.PI / 2), C.brass)
    add('brass', cyl(0.34, 0.34, 0.06, 14), T(-w / 2 - 0.2, 0.3 + 2.6, 0.4, 0, 0, Math.PI / 2), C.brass)
    c.sign(0.6, 0.6, [{ t: '3', f: FONTS.didot }, { t: 'fd · gabbyd', f: FONTS.gill }], { bg: '#c89a44', fg: '#2a1a08', sizes: [70, 22], ppm: 400, rivets: false }, T(-w / 2 - 0.25, 0.3 + 1.75, 1.3, -Math.PI / 2 + 0.15))
  }
  // a little lamp over the door for the living ones
  if (!dead && lit) c.globe(x - 0.7, 0.3 + 2.45, z + d / 2 + 0.25, 0.09)
}

// ------------------------------------------------------------------ scheduler
function scheduler(c, cx) {
  const { add, sign, plate, C } = c
  const y = 9.6
  const z = WZ + 0.95
  // gears on the wall behind the clock, meshing-ish
  c.gears.push({ geo: gearGeo(4.2, 56, 0.5, 8), pos: [cx - 6.5, 8.2, WZ + 0.55], rot: [0, 0, 0], speed: 0.06, col: C.brass })
  c.gears.push({ geo: gearGeo(2.6, 34, 0.5, 6), pos: [cx + 6.3, 11.3, WZ + 0.55], rot: [0, 0, 0], speed: -0.097, col: C.copper })
  c.gears.push({ geo: gearGeo(1.5, 20, 0.4, 5), pos: [cx + 6.1, 6.9, WZ + 0.65], rot: [0, 0, 0], speed: 0.17, col: C.brass })
  c.gears.push({ geo: gearGeo(1.9, 26, 0.4, 6), pos: [cx - 10.8, 13.0, WZ + 0.65], rot: [0, 0, 0], speed: -0.13, col: C.copper })
  // every wheel is a named mechanism: a fixed enamel boss on each spindle
  for (const [gx, gy, gz, t1, t2, r] of [
    [cx - 6.5, 8.2, WZ + 0.55, 'CPU 0', 'run queue', 1.0],
    [cx + 6.3, 11.3, WZ + 0.55, 'CPU 1', 'run queue', 0.85],
    [cx + 6.1, 6.9, WZ + 0.65, 'TIMER IRQ', '250 Hz', 0.62],
    [cx - 10.8, 13.0, WZ + 0.65, 'jiffies', '+1 per tick', 0.62],
  ]) {
    add('brass', cyl(r * 0.72, r * 0.72, 0.3, 24), M(gx, gy, gz + 0.35, 0, Math.PI / 2), C.brass)
    plate(r * 1.2, r * 1.2, (g, W, H) => {
      g.fillStyle = '#0d0b09'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#163a2e'
      g.beginPath()
      g.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#e6c27a'
      g.lineWidth = W * 0.03
      g.beginPath()
      g.arc(W / 2, H / 2, W * 0.42, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = '#e6c27a'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, t1, W / 2, H * 0.44, W * 0.7, H * 0.24, FONTS.didot, '700')
      fit(g, t2, W / 2, H * 0.64, W * 0.62, H * 0.12, FONTS.gill, '600')
    }, M(gx, gy, gz + 0.51), { ppm: 150, back: false, circle: true })
  }
  // clock: drum, bezel, dial, hands
  add('iron', cyl(4.4, 4.4, 0.6, 48), M(cx, y, z - 0.2, 0, Math.PI / 2), C.ironGreen)
  add('brass', new THREE.TorusGeometry(4.25, 0.22, 10, 64), M(cx, y, z + 0.15), C.brass)
  plate(8.3, 8.3, (g, W, H) => {
    const r = W / 2
    g.fillStyle = '#0d0b09'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#efe6cf'
    g.beginPath()
    g.arc(r, r, r - 2, 0, Math.PI * 2)
    g.fill()
    g.translate(r, r)
    g.strokeStyle = '#1a1612'
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2
      g.lineWidth = i % 5 ? 3 : 8
      g.beginPath()
      g.moveTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92)
      g.lineTo(Math.sin(a) * r * (i % 5 ? 0.88 : 0.84), -Math.cos(a) * r * (i % 5 ? 0.88 : 0.84))
      g.stroke()
    }
    const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    g.fillStyle = '#1a1612'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${r * 0.13}px ${FONTS.didot}`
    rom.forEach((t, i) => {
      const a = (i / 12) * Math.PI * 2
      g.fillText(t, Math.sin(a) * r * 0.72, -Math.cos(a) * r * 0.72)
    })
    g.font = `700 ${r * 0.085}px ${FONTS.copper}`
    g.fillText('THE SCHEDULER', 0, -r * 0.38)
    g.font = `600 ${r * 0.055}px ${FONTS.gill}`
    g.fillText('completely fair · HZ 250', 0, -r * 0.27)
    // two sub-dials for the CPUs
    for (const [sx, lab] of [[-r * 0.3, 'CPU 0'], [r * 0.3, 'CPU 1']]) {
      g.strokeStyle = '#1b2a4a'
      g.lineWidth = 3
      g.beginPath()
      g.arc(sx, r * 0.3, r * 0.17, 0, Math.PI * 2)
      g.stroke()
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        g.beginPath()
        g.moveTo(sx + Math.sin(a) * r * 0.17, r * 0.3 - Math.cos(a) * r * 0.17)
        g.lineTo(sx + Math.sin(a) * r * 0.14, r * 0.3 - Math.cos(a) * r * 0.14)
        g.stroke()
      }
      g.fillStyle = '#1b2a4a'
      g.font = `700 ${r * 0.05}px ${FONTS.gill}`
      g.fillText(lab, sx, r * 0.53)
    }
  }, M(cx, y, z + 0.12), { ppm: 78, back: false, circle: true })
  // hands (animated)
  c.hands = { pos: [cx, y, z + 0.2] }
  // governor on a pedestal in front
  const gz = WZ + 9
  add('stone', box(2.2, 1.0, 2.2), M(cx, 0.5, gz), 0xc8c0ac)
  add('iron', cyl(0.25, 0.4, 3.2, 12), M(cx, 2.6, gz), C.ironGreen)
  add('brass', cyl(0.5, 0.5, 0.3, 16), M(cx, 4.3, gz), C.brass)
  c.governor = { pos: [cx, 4.4, gz] }
  sign(1.8, 0.5, [{ t: 'GOVERNOR', f: FONTS.copper }, { t: 'load average 1.00', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 24], ppm: 300 }, M(cx, 0.6, gz + 1.12))
  // run queue: an oval rail with PID tokens riding it (tokens animated)
  const rq = []
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2
    rq.push(new THREE.Vector3(cx + Math.cos(a) * 9, 0.95, gz + Math.sin(a) * 2.8))
  }
  add('brass', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rq, true), 96, 0.06, 6, true), null, C.brass)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    add('iron', cyl(0.05, 0.07, 0.95, 6), M(cx + Math.cos(a) * 9, 0.47, gz + Math.sin(a) * 2.8), C.ironGreen)
  }
  c.runq = { cx, cz: gz, rx: 9, rz: 2.8, y: 1.3, n: 22 }
  sign(2.4, 0.55, [{ t: 'RUN QUEUE', f: FONTS.copper }, { t: 'step up · take a turn · step down', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 22], ppm: 260 }, M(cx + 9.8, 1.4, gz + 1.6, 0.8))
  c.lights.push({ pos: [cx, 9, WZ + 8], color: 0xffb060, intensity: 80, distance: 24 })
  c.pool.push([cx, 0.02, gz, 10, 0.5])
}

// ------------------------------------------------------------------ telegraph office: where signals go out
function telegraph(c, cx) {
  const { add, sign, plate, C } = c
  const z0 = WZ + 0.3
  const z1 = WZ + 5.2
  const zc = (z0 + z1) / 2
  add('oak', box(6.4, 3.4, z1 - z0, 1), M(cx, 1.7, zc), 0x5a3a22)
  add('oak', box(6.8, 0.2, z1 - z0 + 0.6), M(cx, 3.5, zc + 0.2), 0x2a3a2e)
  add('window', new THREE.PlaneGeometry(4.6, 1.5), M(cx, 2.0, z1 + 0.01), new THREE.Color(1.7, 1.2, 0.7))
  for (let k = 0; k <= 4; k++) add('oak', box(0.07, 1.5, 0.06), M(cx - 2.3 + k * 1.15, 2.0, z1 + 0.03), 0x3a2414)
  add('oak', box(6.4, 0.1, 0.6), M(cx, 1.2, z1 + 0.3), 0x7a5232)
  sign(5.6, 0.75, [{ t: 'TELEGRAPH · SIGNALS', f: FONTS.didot }, { t: 'SIGHUP · SIGTERM · SIGKILL · delivered to any PID', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [50, 22], ppm: 220 }, M(cx, 3.05, z1 + 0.05))
  // morse key and sounder on the counter
  add('brass', box(0.3, 0.05, 0.14), M(cx - 1.6, 1.3, z1 + 0.35), C.brass)
  add('brass', box(0.24, 0.03, 0.03), M(cx - 1.6, 1.38, z1 + 0.35, 0, 0, 0.08), C.brass)
  add('iron', cyl(0.04, 0.04, 0.06, 8), M(cx - 1.5, 1.42, z1 + 0.35), 0x111111)
  telegramFlat(c, M(cx + 0.6, 1.26, z1 + 0.35, 0.15, -Math.PI / 2))
  // insulators and wires up the wall to the street
  for (let k = 0; k < 5; k++) {
    const x = cx - 2 + k
    add('paint', cyl(0.05, 0.06, 0.15, 6), M(x, 3.7, z0 + 0.5), 0xe8e4dc)
    add('iron', tubeAlong([[x, 3.75, z0 + 0.5], [x - 0.5, 8, WZ + 0.35], [x - 1, 22, WZ + 0.35], [x - 1, ST + 0.6, WZ + 0.2]], 0.012, 12, 3), null, 0x111111)
  }
  c.lights.push({ pos: [cx, 3, z1 + 2.5], color: 0xffb060, intensity: 16, distance: 10 })
  c.pool.push([cx, 0.02, z1 + 1.5, 4, 0.7])
}
function telegramFlat(c, m) {
  c.plate(0.4, 0.28, (g, W, H) => {
    paper(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.12}px ${FONTS.copper}`
      g.fillText('SIGNAL OUT', W / 2, H * 0.2)
      g.font = `700 ${H * 0.2}px ${FONTS.didot}`
      g.fillText('SIGHUP → 1312', W / 2, H * 0.52)
      g.font = `500 ${H * 0.09}px ${FONTS.type}`
      g.fillText('from 2048 · via 62 kill', W / 2, H * 0.78)
    }, { bg: '#e9dcae', edge: '#9a7a3a' })
  }, m, { ppm: 1000 })
}

// ------------------------------------------------------------------ block I/O engine (a horizontal mill engine)
function blockEngine(c, x, z) {
  const { add, sign, C } = c
  add('stone', box(12, 0.9, 4.2, 1.2), M(x, 0.45, z), 0xc8c0ac)
  add('brass', box(12.1, 0.08, 4.3), M(x, 0.92, z), C.brass)
  // cylinder with lagging bands, valve chest and piston rod
  add('iron', cyl(1.0, 1.0, 3.4, 24), M(x - 3.2, 2.1, z, 0, 0, Math.PI / 2), C.ironGreen)
  for (const dx of [-1.5, -0.5, 0.5, 1.5]) add('brass', cyl(1.04, 1.04, 0.12, 24), M(x - 3.2 + dx, 2.1, z, 0, 0, Math.PI / 2), C.brass)
  add('iron', box(2.4, 0.9, 1.0), M(x - 3.2, 3.3, z), C.ironGreen)
  add('iron', box(0.8, 1.5, 1.3), M(x - 5.2, 1.7, z), C.ironGreen)
  add('brass', cyl(0.09, 0.09, 3.0, 10), M(x - 0.2, 2.1, z, 0, 0, Math.PI / 2), C.brass)
  add('iron', box(0.6, 0.6, 0.7), M(x + 1.3, 2.1, z), C.iron) // crosshead
  for (const dz of [-0.45, 0.45]) add('iron', box(3.0, 0.1, 0.1), M(x + 0.6, 2.5, z + dz), C.iron) // guides
  add('iron', box(3.2, 0.3, 0.2), M(x + 2.9, 2.6, z - 0.7, 0, 0, 0.2), C.iron) // connecting rod
  // pedestal bearings for the flywheel shaft
  for (const dz of [-1.2, 1.2]) add('iron', box(0.9, 3.6, 0.6), M(x + 4.4, 1.8, z + dz), C.ironGreen)
  add('brass', cyl(0.25, 0.25, 3.4, 14), M(x + 4.4, 3.6, z, 0, Math.PI / 2), C.brass)
  // oilers and gauge
  for (const dx of [-4, -2.4]) {
    add('glass', cyl(0.12, 0.12, 0.35, 10), M(x + dx, 4.05, z), 0xffffff)
    add('brass', cyl(0.14, 0.1, 0.1, 10), M(x + dx, 4.25, z), C.brass)
  }
  add('brass', cyl(0.4, 0.4, 0.12, 20), M(x - 3.2, 4.3, z + 0.3, 0, Math.PI / 2), C.brass)
  // exhaust stack with steam
  add('iron', cyl(0.3, 0.35, 11, 12), M(x - 5.6, 5.5, z - 1.6), C.ironGreen)
  add('brass', cyl(0.42, 0.42, 0.3, 12), M(x - 5.6, 11.1, z - 1.6), C.brass)
  c.puffs.push({ pos: [x - 5.6, 11.4, z - 1.6], rate: 0.35, n: 10, rise: 8, size: 2.6, col: [0.5, 0.48, 0.48], a: 0.45, seed: 41, wind: [-2, 0, 3] })
  // the flywheel (animated in index.js via the gear list)
  const parts = [new THREE.TorusGeometry(3.3, 0.28, 8, 48)]
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    parts.push(new THREE.BoxGeometry(0.18, 3.2, 0.22).translate(0, 1.6, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)))
  }
  parts.push(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 18).rotateX(Math.PI / 2))
  c.gears.push({ parts, pos: [x + 4.4, 3.6, z], speed: 0.3, col: 0x2a3a32 })
  sign(4.4, 0.75, [{ t: 'BLOCK I/O ENGINE', f: FONTS.didot }, { t: 'dirty pages written out to nvme0', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 220 }, M(x - 1.5, 1.4, z + 2.13))
  c.lights.push({ pos: [x, 6, z + 4], color: 0xffb060, intensity: 30, distance: 16 })
  c.pool.push([x, 0.02, z, 7, 0.6])
}
