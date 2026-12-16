// Machine Room 1974: the story props, built at character scale (Dee is 1.8 m).
import * as THREE from 'three'
import { M, P, FONT, txt, plate, hash, grime, ribbonGeo } from './lib.js'

// a punched card face; header text, a big message, holes
export function drawCard(g, W, H, { head = '', big = '', bigColor = P.alarmPaint, seed = 3, sub = '', band = false, bg = '#efe4c6' } = {}) {
  const cut = H * 0.16
  g.beginPath()
  g.moveTo(cut, 0)
  g.lineTo(W, 0)
  g.lineTo(W, H)
  g.lineTo(0, H)
  g.lineTo(0, cut)
  g.closePath()
  g.fillStyle = bg
  g.fill()
  g.save()
  g.clip()
  // printed column digits, 80 columns x 12 rows
  const cols = 40, rows = 10
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const x = W * 0.04 + c * (W * 0.92 / cols), y = H * 0.3 + r * (H * 0.65 / rows)
      if (hash(seed * 7 + c * 3 + r * 11) < 0.1) {
        g.fillStyle = '#20160e'
        g.fillRect(x, y, W * 0.012, H * 0.045)
      } else txt(g, String((r + 0) % 10), x + W * 0.006, y + H * 0.024, H * 0.035, { font: FONT.helv, color: 'rgba(120,70,40,0.55)', weight: 'normal' })
    }
  if (band) {
    g.fillStyle = P.alarmPaint
    g.fillRect(0, 0, W, H * 0.22)
  }
  txt(g, head, W * 0.06, H * 0.12, H * 0.09, { font: FONT.mono, align: 'left', color: band ? '#f6e8d0' : '#2a1d14', maxW: W * 0.88 })
  if (big) {
    g.fillStyle = 'rgba(239,228,198,0.85)'
    g.fillRect(W * 0.14, H * 0.38, W * 0.72, H * 0.38)
    txt(g, big, W / 2, H * 0.55, H * 0.26, { font: FONT.din, color: bigColor, maxW: W * 0.7 })
    if (sub) txt(g, sub, W / 2, H * 0.71, H * 0.07, { font: FONT.helv, color: bigColor, maxW: W * 0.7 })
  }
  grime(g, W, H, seed, 0.12)
  g.restore()
}

// the df meter face
export function drawGauge(g, W, H, { title = 'df /', dev = 'nvme0n1p2', line = '31G USED · 0 AVAIL', big = '' } = {}) {
  const cx = W / 2, cy = H * 0.6, R = W * 0.42
  g.fillStyle = '#f0e6cc'
  g.beginPath()
  g.arc(W / 2, H / 2, W / 2 - 2, 0, 7)
  g.fill()
  g.lineWidth = W * 0.012
  g.strokeStyle = '#2a1d14'
  g.stroke()
  const a0 = Math.PI * 1.15, a1 = Math.PI * 1.85
  // the red zone: the one alarm colour
  g.strokeStyle = P.alarmPaint
  g.lineWidth = W * 0.05
  g.beginPath()
  g.arc(cx, cy, R * 0.86, a0 + (a1 - a0) * 0.88, a1)
  g.stroke()
  g.strokeStyle = '#2a1d14'
  for (let i = 0; i <= 20; i++) {
    const a = a0 + (a1 - a0) * (i / 20)
    const l = i % 5 === 0 ? 0.16 : 0.08
    g.lineWidth = i % 5 === 0 ? W * 0.012 : W * 0.006
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R)
    g.lineTo(cx + Math.cos(a) * R * (1 - l), cy + Math.sin(a) * R * (1 - l))
    g.stroke()
    if (i % 5 === 0) txt(g, String(i * 5), cx + Math.cos(a) * R * 0.68, cy + Math.sin(a) * R * 0.68, W * 0.07, { font: FONT.din })
  }
  txt(g, '%', cx, cy - R * 0.32, W * 0.07, { font: FONT.helv })
  txt(g, title, cx, big ? H * 0.69 : H * 0.72, W * 0.075, { font: FONT.din })
  if (!big) txt(g, dev, cx, H * 0.8, W * 0.05, { font: FONT.mono })
  if (big) {
    txt(g, big, cx, H * 0.79, W * 0.13, { font: FONT.din, color: P.alarmPaint })
    txt(g, line, cx, H * 0.9, W * 0.045, { font: FONT.din, color: '#2a1d14' })
  } else txt(g, line, cx, H * 0.88, W * 0.055, { font: FONT.din, color: P.alarmPaint })
  grime(g, W, H, 9, 0.08)
}

// needle geometry pivoting at origin, pointing +y
export function needleGeo(len) {
  const s = new THREE.Shape()
  s.moveTo(-len * 0.03, -len * 0.12)
  s.lineTo(len * 0.03, -len * 0.12)
  s.lineTo(len * 0.008, len)
  s.lineTo(-len * 0.008, len)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: len * 0.02, bevelEnabled: false })
  return g
}

// teleprinter on a pedestal (local frame, faces +z), paper rising off the platen
export function teleprinter(kit, { label = 'dmesg', paperBucket = 'paperK', seed = 4 } = {}) {
  kit.blk('panel', -0.5, 0, -0.35, 0.5, 0.72, 0.35, P.cream)
  kit.blk('paint', -0.52, 0, -0.37, 0.52, 0.08, 0.37, P.choc)
  kit.blk('panel', -0.55, 0.72, -0.38, 0.55, 1.02, 0.38, P.orange)
  // sloped keyboard
  kit.box('paint', 0.9, 0.08, 0.34, 0, 1.0, 0.26, P.brown, -0.25)
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 11; c++) kit.box('paint', 0.055, 0.04, 0.055, -0.36 + c * 0.072, 1.05 + r * 0.03, 0.34 - r * 0.075, r === 1 && c === 5 ? P.orange : P.cream, -0.25)
  // platen and hood
  kit.cyl('paint', 0.07, 0.07, 1.0, 0, 1.09, -0.12, '#1a120c', { rz: Math.PI / 2, seg: 12 })
  kit.box('panel', 1.1, 0.14, 0.3, 0, 1.14, -0.24, P.cream, 0.2)
  kit.sign('sign', 0.6, 0.12, (g, W, H) => plate(g, W, H, [[label, H * 0.7, FONT.din]], { bg: P.choc, fg: P.cream, border: false, dirt: 0 }), 0, 0.88, 0.385, { ppm: 500 })
  kit.lamp(0.42, 0.88, 0.385, 0.035, P.amber, 'busy', { seed: seed * 9 })
  // paper: up off the platen, a curl over the hood, down the back into a wire basket
  const pts = []
  for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(0, 1.1 + i * 0.06, -0.1 - Math.sin(i * 0.12) * 0.04))
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * Math.PI
    pts.push(new THREE.Vector3(0, 1.7 + Math.sin(a) * 0.18, -0.14 - (1 - Math.cos(a)) * 0.2))
  }
  for (let i = 1; i <= 12; i++) pts.push(new THREE.Vector3(0, 1.7 - i * 0.1, -0.56 - Math.sin(i * 0.5) * 0.03))
  return { geo: ribbonGeo(pts, 0.38, 0.76), bucket: paperBucket }
}

// pneumatic tube intake column with a capsule rack (local frame, faces +z)
export function tubeIntake(kit, seed = 5) {
  kit.blk('concrete', -0.3, 0, -0.3, 0.3, 0.9, 0.3, P.concreteL)
  kit.cyl('metal', 0.13, 0.13, 0.7, 0, 1.25, 0, P.brass, { seg: 16 })
  kit.cyl('metal', 0.2, 0.13, 0.22, 0, 1.68, 0.02, P.brass, { seg: 16, rx: 0.5 })
  kit.cyl('paint', 0.15, 0.15, 0.02, 0, 1.74, 0.07, '#140d08', { seg: 16, rx: 0.5 })
  // rack shelf with capsules
  kit.blk('metal', -0.32, 0.9, -0.2, 0.62, 0.95, 0.3, P.steel)
  const caps = ['#7c7a3a', '#5a3922', P.gold]
  for (let i = 0; i < 3; i++) {
    const x = -0.15 + i * 0.13
    kit.cyl('metal', 0.055, 0.055, 0.26, x, 1.0, 0.02, P.brass, { rx: Math.PI / 2, seg: 12 })
    kit.cyl('paint', 0.06, 0.06, 0.05, x, 1.0, 0.16, caps[i], { rx: Math.PI / 2, seg: 12 })
    kit.cyl('paint', 0.06, 0.06, 0.05, x, 1.0, -0.12, caps[i], { rx: Math.PI / 2, seg: 12 })
  }
  // a little lectern on the column, the SIGHUP telegram clipped to it
  kit.box('metal', 0.68, 0.04, 0.48, 0.0, 1.28, 0.38, P.steel, 0.6)
  kit.blk('metal', -0.02, 0.9, 0.2, 0.02, 1.25, 0.24, P.steel)
  kit.sign('sign', 0.62, 0.42, (g, W, H) => {
    g.fillStyle = '#e6d3a0'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#c99a3c'
    g.fillRect(0, 0, W, H * 0.16)
    txt(g, 'TELEGRAM · SIGNAL POST', W / 2, H * 0.085, H * 0.1, { font: FONT.helv, color: '#2a1d14', maxW: W * 0.9 })
    txt(g, 'SIGHUP', W / 2, H * 0.36, H * 0.24, { font: FONT.din })
    txt(g, 'SIG 1 · HANG UP · REOPEN YOUR LOGS', W / 2, H * 0.56, H * 0.075, { font: FONT.mono, maxW: W * 0.9 })
    txt(g, 'TO  PID 1312 gabbyd', W * 0.08, H * 0.72, H * 0.085, { font: FONT.mono, align: 'left' })
    txt(g, 'FROM PID 2048 bash', W * 0.08, H * 0.86, H * 0.085, { font: FONT.mono, align: 'left' })
    grime(g, W, H, seed, 0.1)
  }, 0.0, 1.31, 0.39, { ppm: 1100, rx: -Math.PI / 2 + 0.6 })
  const cap = new THREE.Group()
  return cap
}

// ticket machine at a syscall gate, the errno card sticking out of its slot
export function ticketMachine(kit, seed = 6) {
  kit.blk('panel', -0.32, 0, -0.25, 0.32, 1.05, 0.25, P.gold)
  kit.blk('paint', -0.34, 0, -0.27, 0.34, 0.08, 0.27, P.choc)
  kit.box('panel', 0.7, 0.1, 0.56, 0, 1.1, 0, P.cream, -0.2)
  kit.blk('paint', -0.22, 0.9, 0.25, 0.22, 0.95, 0.27, '#120b07')
  kit.sign('sign', 0.5, 0.16, (g, W, H) => plate(g, W, H, [['SYSCALL TICKETS', H * 0.4, FONT.din], ['PUNCH · INSERT · RIDE', H * 0.24, FONT.helv]], { bg: P.cream, seed }), 0, 0.66, 0.255, { ppm: 700 })
  kit.lamp(0.22, 1.0, 0.27, 0.03, P.alarm, 'alarm', { seed: 11, k: 4 })
  // card half out of the slot
  kit.sign('sign', 0.9, 0.4, (g, W, H) => drawCard(g, W, H, { head: 'WRITE(3) 4096 BYTES  → RETURN', big: '-28 ENOSPC', sub: 'NO SPACE LEFT ON DEVICE', seed, band: true, bg: '#d8c49a' }), 0, 1.12, 0.42, { ppm: 900, rx: -0.45 })
}
