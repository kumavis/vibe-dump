// Machine Room 1974: building blocks. Every function draws into a Kit in the
// kit's current frame (push a matrix first), front facing +z.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Kit, M, P, FONT, txt, plate, hash, grime } from './lib.js'

// ---------------------------------------------------------------- Hollerith (IBM 029 card code)
// rows top-down: 12, 11, 0, 1..9  ->  index 0..11
export function holes(ch) {
  const c = ch.toUpperCase()
  const k = c.charCodeAt(0)
  if (c >= '1' && c <= '9') return [2 + Number(c)]
  if (c === '0') return [2]
  if (c >= 'A' && c <= 'I') return [0, 2 + (k - 64)]
  if (c >= 'J' && c <= 'R') return [1, 2 + (k - 73)]
  if (c >= 'S' && c <= 'Z') return [2, 2 + (k - 81)]
  if (c === '-') return [1]
  if (c === '/') return [2, 3]
  if (c === '.') return [0, 5, 10]
  return []
}

// ---------------------------------------------------------------- a mainframe cabinet (a kernel building)
export function cabinet(kit, o) {
  const { w, h, d, body = P.orange, trim = P.cream, side = P.brown, seed = 1, lampCols = 0, lampRows = 0, lampMode = 'blink', lampColor = P.amber, label = null, sub = null, louvre = true, doors = true, reels = null } = o
  const fz = d / 2
  kit.blk('paint', -w / 2 + 0.2, 0, -d / 2 + 0.2, w / 2 - 0.2, 0.5, d / 2 - 0.25, P.choc)
  kit.blk('panel', -w / 2 + 0.25, 0.5, -d / 2, w / 2 - 0.25, h - 0.4, d / 2, body)
  // side cheeks in a darker colour, proud of the body
  for (const s of [-1, 1]) kit.blk('panel', s * w / 2 - (s > 0 ? 0.3 : 0), 0.5, -d / 2 - 0.05, s * w / 2 + (s > 0 ? 0 : 0.3), h - 0.4, d / 2 + 0.06, side)
  kit.blk('paint', -w / 2 - 0.1, h - 0.4, -d / 2 - 0.1, w / 2 + 0.1, h, d / 2 + 0.12, trim)
  kit.blk('paint', -w / 2 - 0.02, h - 0.62, fz, w / 2 + 0.02, h - 0.4, fz + 0.14, P.choc)
  // chrome bezel strips and rounded front corners
  kit.blk('metal', -w / 2 + 0.3, h - 0.69, fz + 0.06, w / 2 - 0.3, h - 0.63, fz + 0.12, '#d6d0c4')
  kit.blk('metal', -w / 2 + 0.3, 0.5, fz, w / 2 - 0.3, 0.56, fz + 0.08, '#d6d0c4')
  for (const s of [-1, 1]) kit.cyl('panel', 0.2, 0.2, h - 0.9, s * (w / 2 - 0.12), h / 2 + 0.05, fz - 0.06, side, { seg: 10 })
  if (doors) {
    const nd = Math.max(1, Math.round((w - 0.6) / 1.5))
    const dw = (w - 0.6) / nd
    for (let i = 1; i < nd; i++) {
      const x = -w / 2 + 0.3 + i * dw
      kit.blk('paint', x - 0.035, 0.55, fz, x + 0.035, h - 0.65, fz + 0.025, P.choc)
    }
    // handles
    for (let i = 0; i < nd; i++) {
      const x = -w / 2 + 0.3 + (i + 0.82) * dw
      kit.blk('metal', x - 0.04, 1.1, fz, x + 0.04, 1.7, fz + 0.08, P.steel)
    }
  }
  if (louvre) for (let i = 0; i < 6; i++) kit.blk('paint', -w / 2 + 0.6, 0.75 + i * 0.16, fz, w / 2 - 0.6, 0.8 + i * 0.16, fz + 0.06, P.choc)
  if (lampCols) {
    const pw = Math.min(w - 1.0, lampCols * 0.42 + 0.4)
    const ph = lampRows * 0.42 + 0.4
    const py1 = h - 1.0
    const py0 = py1 - ph
    kit.blk('paint', -pw / 2, py0, fz, pw / 2, py1, fz + 0.06, '#1c130d')
    kit.blk('metal', -pw / 2 - 0.06, py0 - 0.06, fz, pw / 2 + 0.06, py0, fz + 0.09, P.steel)
    for (let i = 0; i < lampCols; i++)
      for (let j = 0; j < lampRows; j++) {
        const x = -pw / 2 + 0.2 + (i + 0.5) * ((pw - 0.4) / lampCols)
        const y = py0 + 0.2 + (j + 0.5) * ((ph - 0.4) / lampRows)
        const sd = seed * 100 + i * 7 + j * 31
        const colr = typeof lampColor === 'function' ? lampColor(i, j, sd) : lampColor
        kit.lamp(x, y, fz + 0.06, 0.26, colr, lampMode, { seed: sd, rate: 0.6 + hash(sd) * 1.4 })
      }
  }
  if (reels) {
    // a smoked window with two reels in it
    const rw = Math.min(w - 1.0, 4.2), ry0 = reels.y0, ry1 = reels.y1
    kit.blk('paint', -rw / 2 - 0.12, ry0 - 0.12, fz, rw / 2 + 0.12, ry1 + 0.12, fz + 0.05, P.steel)
    kit.blk('glass', -rw / 2, ry0, fz + 0.02, rw / 2, ry1, fz + 0.06, '#2a1d14')
    const r = Math.min(rw / 4.4, (ry1 - ry0) / 2.3)
    for (const s of [-1, 1]) reels.list.push({ m: kit.stack.at(-1).clone().multiply(M(s * rw / 4.3, (ry0 + ry1) / 2, fz + 0.12, 0, 0, 0, r, r, r)), speed: s * (0.6 + hash(seed + s) * 1.2), seed: seed + s })
  }
  if (label) {
    const lw = Math.min(w - 0.5, 3.4)
    kit.sign('sign', lw, 0.5, (g, W, H) => plate(g, W, H, [[label, H * 0.62, FONT.din, { spacing: 2 }]], { bg: P.cream, border: false, seed }), 0, h - 0.95 - (lampCols ? lampRows * 0.42 + 0.4 : 0) - 0.45, fz + 0.03, { ppm: 160 })
    if (sub) kit.sign('sign', lw, 0.28, (g, W, H) => plate(g, W, H, [[sub, H * 0.62, FONT.helv]], { bg: P.choc, fg: P.cream, border: false, dirt: 0 }), 0, h - 0.95 - (lampCols ? lampRows * 0.42 + 0.4 : 0) - 0.9, fz + 0.03, { ppm: 160 })
  }
}

// ---------------------------------------------------------------- tape reel (unit radius, faces +z)
export function reelGeometry() {
  const k = new Kit()
  k.cyl('r', 1, 1, 0.05, 0, 0, -0.1, '#77736c', { rx: Math.PI / 2, seg: 40 })
  k.cyl('r', 0.8, 0.8, 0.14, 0, 0, -0.02, '#3a271b', { rx: Math.PI / 2, seg: 40 })
  k.cyl('r', 0.24, 0.24, 0.2, 0, 0, 0.0, '#d9cdb2', { rx: Math.PI / 2, seg: 20 })
  k.cyl('r', 0.08, 0.08, 0.22, 0, 0, 0.02, '#2a1d14', { rx: Math.PI / 2, seg: 10 })
  k.add('r', new THREE.TorusGeometry(0.97, 0.035, 6, 48), '#8a857c', M(0, 0, 0.06))
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    k.box('r', 0.82, 0.16, 0.03, Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.06, '#8a857c', 0, 0, a)
  }
  // a white leader mark so rotation reads
  k.box('r', 0.2, 0.06, 0.02, 0.5, 0, 0.065, '#efe6d0')
  return mergeGeometries(k.b.get('r'))
}

// ---------------------------------------------------------------- syscall lift cage (origin at floor centre)
export function cageGeometry() {
  const k = new Kit()
  const w = 3.6, h = 2.7, d = 3.0
  const c = '#2b2019', b = P.brass
  k.blk('c', -w / 2, 0, -d / 2, w / 2, 0.14, d / 2, c)
  k.blk('c', -w / 2, h, -d / 2, w / 2, h + 0.2, d / 2, c)
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.blk('c', x * w / 2 - 0.07, 0, z * d / 2 - 0.07, x * w / 2 + 0.07, h, z * d / 2 + 0.07, b)
  for (let x = -w / 2 + 0.25; x < w / 2; x += 0.25) {
    k.blk('c', x - 0.02, 0.14, -d / 2 - 0.02, x + 0.02, h, -d / 2 + 0.02, c)
  }
  for (const s of [-1, 1]) for (let z = -d / 2 + 0.25; z < d / 2; z += 0.25) k.blk('c', s * w / 2 - 0.02, 0.14, z - 0.02, s * w / 2 + 0.02, h, z + 0.02, c)
  // scissor gate front: brass lattice
  for (let i = 0; i < 9; i++) {
    const x = -w / 2 + 0.2 + i * ((w - 0.4) / 8)
    k.box('c', 0.05, 2.9, 0.04, x, h / 2, d / 2, b, 0, 0, 0.42)
    k.box('c', 0.05, 2.9, 0.04, x, h / 2, d / 2 + 0.05, b, 0, 0, -0.42)
  }
  k.blk('c', -w / 2, h - 0.3, d / 2 - 0.05, w / 2, h - 0.2, d / 2 + 0.1, b)
  k.blk('c', -w / 2, 0.14, d / 2 - 0.05, w / 2, 0.24, d / 2 + 0.1, b)
  // hoist ropes up to the top
  k.blk('c', -0.05, h + 0.2, -0.05, 0.05, h + 30, 0.05, '#5a524a')
  // operator's lamp
  k.cyl('c', 0.18, 0.18, 0.08, 0, h - 0.05, 0, '#fff1d0')
  return mergeGeometries(k.b.get('c'))
}

// ---------------------------------------------------------------- a concrete lamp standard with a fluorescent box head
export function lampPost(kit, x, z, y0, ry = 0, h = 5.4) {
  kit.push(M(x, y0, z, 0, ry, 0))
  kit.blk('concrete', -0.22, 0, -0.22, 0.22, h, 0.22, P.concreteL)
  kit.blk('concrete', -0.35, 0, -0.35, 0.35, 0.5, 0.35, P.concrete)
  kit.blk('paint', -0.25, h - 0.05, -0.3, 0.25, h + 0.3, 2.2, P.choc)
  kit.blk('glow', -0.16, h - 0.1, -0.1, 0.16, h - 0.04, 2.05, '#e8fff0', { k: 3.2 })
  kit.pop()
}

// ---------------------------------------------------------------- a process building: a punched card in concrete
// frame: origin = street level at the facade's centre line; front face at z = 0.
// The facade carries a manila card, 0.15 m proud, clipped at the top-left corner
// like every card: the interpreter's printed line (NAME PID) across the top,
// printed row digits, and the Hollerith holes of NAME PID punched through as
// tall slot windows. A projecting enamel blade sign names it along the street.
export function cardBuilding(kit, o) {
  const { w, depth, h, name, pid, seed = 1, ground = 4.4, chamfer = 3.0, doorX = 0, lit = 0.9, tone = P.concrete, face = P.manila, faceAtlas = null, blade = 'w', fd = false, bench = true, benchX = null, ppm = 30 } = o
  const x0 = -w / 2, x1 = w / 2
  // body above the colonnade
  const s = new THREE.Shape()
  s.moveTo(x0, ground)
  s.lineTo(x1, ground)
  s.lineTo(x1, h)
  s.lineTo(x0 + chamfer, h)
  s.lineTo(x0, h - chamfer)
  s.closePath()
  const eg = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false })
  eg.translate(0, 0, -depth)
  kit.add('concrete', eg, tone)
  // ground floor: set-back glazed lobby behind pilotis
  kit.blk('concrete', x0 + 0.8, 0, -depth, x1 - 0.8, ground, -2.4, P.concreteD)
  const nc = Math.max(2, Math.round(w / 5.5))
  for (let i = 0; i <= nc; i++) {
    const x = x0 + 0.5 + i * ((w - 1) / nc)
    kit.blk('concrete', x - 0.45, 0, -1.2, x + 0.45, ground, -0.3, tone)
  }
  // soffit tubes under the overhang: the colonnade is lit day and night
  for (let x = x0 + 1.6; x < x1 - 1.6; x += 3.2) kit.blk('glow', x, ground - 0.06, -1.9, x + 1.8, ground - 0.02, -1.7, '#eaffef', { k: 2.0 })
  // brown fascia band over the colonnade
  kit.blk('paint', x0 - 0.05, ground - 0.15, -0.3, x1 + 0.05, ground + 0.75, 0.32, P.brown)
  kit.blk('metal', x0 - 0.05, ground + 0.75, 0.0, x1 + 0.05, ground + 0.82, 0.36, '#cfc6b4')
  // lobby glazing, warm
  for (let i = 0; i < nc; i++) {
    const xa = x0 + 0.5 + i * ((w - 1) / nc) + 0.8, xb = x0 + 0.5 + (i + 1) * ((w - 1) / nc) - 0.8
    if (doorX > xa - 1 && doorX < xb + 1) continue
    kit.blk('glow', xa, 0.4, -2.38, xb, ground - 0.5, -2.36, '#ffc98a', { k: 0.55 + 0.3 * hash(seed + i) })
    kit.blk('paint', xa, 0, -2.38, xb, 0.4, -2.3, P.choc)
    for (let m = xa; m <= xb + 0.01; m += (xb - xa) / 3) kit.blk('paint', m - 0.04, 0.4, -2.37, m + 0.04, ground - 0.5, -2.3, P.choc)
  }
  // the door: 2.3 m, orange, PID plate beside it, a lamp over it, a brown canopy
  kit.blk('paint', doorX - 1.05, 0, -2.42, doorX + 1.05, 2.75, -2.3, P.choc)
  kit.blk('panel', doorX - 0.85, 0, -2.36, doorX - 0.03, 2.3, -2.25, P.orange)
  kit.blk('panel', doorX + 0.03, 0, -2.36, doorX + 0.85, 2.3, -2.25, P.orange)
  for (const sx of [-1, 1]) kit.blk('glow', doorX + sx * 0.44 - 0.12, 1.2, -2.25, doorX + sx * 0.44 + 0.12, 2.0, -2.23, '#ffd59a', { k: 0.8 })
  kit.blk('metal', doorX - 0.2, 1.0, -2.25, doorX - 0.12, 1.3, -2.15, P.brass)
  kit.blk('metal', doorX + 0.12, 1.0, -2.25, doorX + 0.2, 1.3, -2.15, P.brass)
  kit.sign('sign', 0.8, 0.56, (g, W, H) => plate(g, W, H, [[String(pid), H * 0.5, FONT.din], [name, H * 0.22, FONT.helv]], { bg: P.cream, seed }), doorX + 1.7, 1.65, -2.28, { ppm: 300 })
  kit.lamp(doorX, 2.95, -2.3, 0.22, P.warm, 'on', { k: 2.2 })

  // ---- the card face
  const fx0 = x0 + 0.9, fx1 = x1 - 0.9, fy0 = ground + 1.25, fy1 = h - 0.9
  const fw = fx1 - fx0, fh = fy1 - fy0
  const fc = Math.max(1.4, chamfer - 0.5)
  const cs = new THREE.Shape()
  cs.moveTo(fx0, fy0)
  cs.lineTo(fx1, fy0)
  cs.lineTo(fx1, fy1)
  cs.lineTo(fx0 + fc, fy1)
  cs.lineTo(fx0, fy1 - fc)
  cs.closePath()
  kit.add('paint', new THREE.ExtrudeGeometry(cs, { depth: 0.15, bevelEnabled: false }), face)
  const label = `${name} ${pid}`.toUpperCase()
  const headH = Math.min(3.0, fh * 0.15)
  const gx0 = fx0 + 1.3, gx1 = fx1 - 0.5
  const cols = Math.max(label.length + 2, Math.floor((gx1 - gx0) / 1.35))
  const cw = (gx1 - gx0) / cols
  const top = fy1 - headH, bot = fy0 + 0.6
  const rh = (top - bot) / 12
  const start = Math.floor((cols - label.length) / 2)
  const sw = Math.min(cw * 0.5, rh * 0.36), sh = Math.min(rh * 0.84, sw * 2.5)
  const cutAt = (x) => fy1 - fc + (x - fx0) // the clipped corner's edge
  const cells = []
  for (let c = 0; c < cols; c++) {
    const cx = gx0 + (c + 0.5) * cw
    const ch = label[c - start]
    const punched = ch ? holes(ch) : []
    for (let r = 0; r < 12; r++) {
      const cy = top - (r + 0.5) * rh
      if (cy + sh / 2 > cutAt(cx - sw / 2) - 0.25) continue
      const p = punched.includes(r)
      cells.push({ c, r, cx, cy, p })
      if (!p) continue
      const on = hash(seed * 13 + c * 7 + r) < lit
      kit.blk('paint', cx - sw / 2 - 0.07, cy - sh / 2 - 0.07, 0.15, cx + sw / 2 + 0.07, cy + sh / 2 + 0.07, 0.19, P.choc)
      if (on) kit.blk('glow', cx - sw / 2, cy - sh / 2, 0.19, cx + sw / 2, cy + sh / 2, 0.21, '#ffd59a', { k: 1.0 + 0.45 * hash(c + r * 3 + seed) })
      else kit.blk('paint', cx - sw / 2, cy - sh / 2, 0.19, cx + sw / 2, cy + sh / 2, 0.2, '#1a100a')
    }
  }
  const prev = kit.atlas
  if (faceAtlas) kit.atlas = faceAtlas
  kit.sign(faceAtlas ? 'card' : 'sign', fw, fh, (g, W, H) => {
    const X = (x) => ((x - fx0) / fw) * W, Y = (y) => ((fy1 - y) / fh) * H
    g.beginPath()
    g.moveTo(X(fx0 + fc), 0)
    g.lineTo(W, 0)
    g.lineTo(W, H)
    g.lineTo(0, H)
    g.lineTo(0, Y(fy1 - fc))
    g.closePath()
    g.fillStyle = face
    g.fill()
    g.save()
    g.clip()
    const ink = 'rgba(122,62,34,0.78)'
    // the interpreted line: NAME PID across the top in 2 m letters
    txt(g, label, X((fx0 + fc + fx1) / 2), Y(fy1 - headH * 0.52), (headH * 0.74 / fh) * H, { font: FONT.din, color: '#2a1d14', spacing: Math.round((0.5 / fw) * W), maxW: X(fx1) - X(fx0 + fc) - 8 })
    g.fillStyle = ink
    g.fillRect(X(gx0 - 0.6), Y(top) - 1, X(gx1) - X(gx0 - 0.6), 2)
    // printed digits in every unpunched place, row digits down the margin
    const ds = (Math.min(cw, rh) * 0.34 / fh) * H
    for (const { cx, cy, r, p } of cells) if (!p && r >= 2) txt(g, String(r - 2), X(cx), Y(cy), ds, { font: FONT.helv, color: ink, weight: 'normal' })
    for (let r = 2; r < 12; r++) {
      const cy = top - (r + 0.5) * rh
      if (cy > cutAt(fx0 + 0.6) - 0.4) continue
      txt(g, String(r - 2), X(fx0 + 0.62), Y(cy), ds * 1.25, { font: FONT.din, color: ink })
    }
    // column numbers along the foot
    for (let c = 0; c < cols; c++) txt(g, String(c + 1), X(gx0 + (c + 0.5) * cw), Y(bot - 0.3), ds * 0.6, { font: FONT.helv, color: ink, weight: 'normal' })
    txt(g, 'KERNEL CITY  ·  PROCESS CARD  ·  DO NOT FOLD, SPINDLE OR MUTILATE', X(gx1), Y(fy0 + 0.18), ds * 0.55, { font: FONT.helv, color: ink, align: 'right', weight: 'normal' })
    grime(g, W, H, seed, 0.1)
    g.restore()
  }, (fx0 + fx1) / 2, (fy0 + fy1) / 2, 0.152, { ppm, maxPx: 900 })
  kit.atlas = prev
  // a cornice slab
  kit.blk('concrete', x0 + chamfer - 0.2, h - 0.5, -depth - 0.2, x1 + 0.3, h, 0.5, P.concreteL)
  // roof plant: cooling towers
  const nt = Math.max(1, Math.floor(w / 9))
  for (let i = 0; i < nt; i++) {
    const tx = x0 + chamfer + 2 + i * ((w - chamfer - 4) / Math.max(1, nt - 1 || 1))
    kit.blk('paint', tx - 1.4, h, -depth + 2, tx + 1.4, h + 2.2, -depth + 5, P.beige)
    kit.cyl('paint', 1.0, 1.0, 0.3, tx, h + 2.35, -depth + 3.5, P.choc, { seg: 18 })
  }
  // the blade sign: an enamel plate on a brown frame, square to the facade
  if (blade) {
    const bx = blade === 'e' ? x1 - 1 : x0 + 1
    const nm = name.toUpperCase()
    const bw = 1.4, bh = nm.length * 0.74 + 1.9
    const by0 = ground + 1.0, by1 = by0 + bh
    const bz0 = 0.9, bz1 = bz0 + bw
    kit.blk('paint', bx - 0.13, by0 - 0.12, bz0 - 0.12, bx + 0.13, by1 + 0.12, bz1 + 0.12, P.choc)
    for (const y of [by0 + 0.4, by1 - 0.4]) kit.blk('metal', bx - 0.05, y - 0.05, 0.0, bx + 0.05, y + 0.05, bz0, P.steel)
    const draw = (g, W, H) => {
      const m = H / bh
      g.fillStyle = '#efe3c4'
      g.fillRect(0, 0, W, H)
      g.strokeStyle = '#2a1d14'
      g.lineWidth = m * 0.05
      g.strokeRect(m * 0.07, m * 0.07, W - m * 0.14, H - m * 0.14)
      for (let i = 0; i < nm.length; i++) txt(g, nm[i], W / 2, m * (0.55 + i * 0.74), m * 0.66, { font: FONT.din, color: '#2a1d14' })
      const ry = m * (0.55 + nm.length * 0.74 - 0.15)
      g.fillStyle = '#2a1d14'
      g.fillRect(W * 0.14, ry, W * 0.72, m * 0.04)
      txt(g, String(pid), W / 2, ry + m * 0.42, m * 0.5, { font: FONT.din, color: fd ? '#2a1d14' : P.orange, maxW: W * 0.8 })
      if (fd) {
        // the gold fd stripe: this one holds a file open that nobody can see
        g.fillStyle = P.gold
        g.fillRect(m * 0.12, ry + m * 0.82, W - m * 0.24, m * 0.42)
        txt(g, 'fd 3', W / 2, ry + m * 1.04, m * 0.3, { font: FONT.din, color: '#2a1d14' })
      } else txt(g, 'PID', W / 2, ry + m * 0.95, m * 0.22, { font: FONT.helv, color: '#2a1d14' })
      grime(g, W, H, seed + 5, 0.08)
    }
    const prevA = kit.atlas
    if (faceAtlas) kit.atlas = faceAtlas
    for (const sx of [-1, 1]) kit.sign(faceAtlas ? 'cardGlow' : 'signGlow', bw, bh, draw, bx + sx * 0.135, (by0 + by1) / 2, (bz0 + bz1) / 2, { ppm: 120, ry: sx * Math.PI / 2, k: 0.82 })
    kit.atlas = prevA
  }
  // an orange bench on the pavement
  if (bench) {
    const bx = benchX ?? doorX + (doorX > 0 ? -3.6 : 3.6)
    kit.push(M(bx, 0, 2.3))
    for (const sx of [-1, 1]) kit.blk('paint', sx * 1.0 - 0.06, 0, -0.25, sx * 1.0 + 0.06, 0.45, 0.25, P.choc)
    for (let i = 0; i < 3; i++) kit.blk('panel', -1.25, 0.45, -0.27 + i * 0.19, 1.25, 0.5, -0.12 + i * 0.19, P.orange)
    kit.box('panel', 2.5, 0.42, 0.06, 0, 0.82, -0.32, P.orange, -0.18)
    kit.pop()
  }
}

// ---------------------------------------------------------------- inode house: a small cabinet with a door
export function inodeHouse(kit, { ino, links, body, seed, deleted = false }) {
  const w = 3.4, h = 4.3, d = 2.8, fz = d / 2
  const col = deleted ? '#6f6861' : body
  kit.blk('paint', -w / 2 + 0.15, 0, -d / 2 + 0.15, w / 2 - 0.15, 0.35, d / 2 - 0.15, P.choc)
  kit.blk('panel', -w / 2, 0.35, -d / 2, w / 2, h - 0.35, d / 2, col)
  kit.blk('paint', -w / 2 - 0.1, h - 0.35, -d / 2 - 0.1, w / 2 + 0.1, h, d / 2 + 0.1, deleted ? '#9d958a' : P.cream)
  // door 1.1 x 2.3
  if (deleted) {
    kit.blk('paint', -1.3, 0.35, fz - 0.05, -0.1, 2.65, fz + 0.01, '#120b07')
    kit.push(M(-1.3, 0, fz + 0.02, 0, -1.9, 0))
    kit.blk('panel', 0, 0.37, -0.05, 1.18, 2.63, 0.05, col)
    kit.pop()
  } else {
    kit.blk('paint', -1.3, 0.35, fz, -0.1, 2.65, fz + 0.04, shade(body, 0.75))
    kit.blk('metal', -0.35, 1.3, fz, -0.25, 1.6, fz + 0.08, P.steel)
  }
  // lamp strip
  kit.blk('paint', -w / 2 + 0.3, h - 1.15, fz, w / 2 - 0.3, h - 0.6, fz + 0.05, '#1c130d')
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 0.55 + i * ((w - 1.1) / 6)
    kit.lamp(x, h - 0.88, fz + 0.05, 0.17, deleted ? P.alarm : i % 3 === 0 ? P.green : P.amber, deleted ? (i === 3 ? 'alarm' : 'off') : 'blink', { seed: seed * 10 + i, dim: deleted ? 0.04 : 0.07 })
  }
  // plaque: inode number and link count (larger on the deleted one)
  const pw = deleted ? 1.6 : 1.35, ph = deleted ? 1.4 : 1.1
  kit.sign('sign', pw, ph, (g, W, H) => {
    g.fillStyle = deleted ? '#e4dac8' : P.cream
    g.fillRect(0, 0, W, H)
    g.strokeStyle = P.ink
    g.lineWidth = 6
    g.strokeRect(6, 6, W - 12, H - 12)
    if (deleted) {
      txt(g, 'INODE', W / 2, H * 0.1, H * 0.09, { font: FONT.helv })
      txt(g, String(ino), W / 2, H * 0.25, H * 0.17, { font: FONT.din, maxW: W * 0.86 })
      // the name is struck out: the directory entry is gone, the inode is not
      txt(g, 'gabbyd.log', W / 2, H * 0.43, H * 0.1, { font: FONT.mono, color: '#5a4a3a' })
      g.strokeStyle = P.alarmPaint
      g.lineWidth = H * 0.025
      g.beginPath()
      g.moveTo(W * 0.14, H * 0.44)
      g.lineTo(W * 0.86, H * 0.42)
      g.stroke()
      g.fillStyle = P.alarmPaint
      g.fillRect(W * 0.07, H * 0.6, W * 0.86, H * 0.34)
      txt(g, 'LINKS', W * 0.33, H * 0.775, H * 0.13, { font: FONT.din, color: '#fff2e0', spacing: 3 })
      txt(g, '0', W * 0.74, H * 0.785, H * 0.3, { font: FONT.din, color: '#fff2e0' })
    } else {
      txt(g, 'INODE', W / 2, H * 0.17, H * 0.13, { font: FONT.helv })
      txt(g, String(ino), W / 2, H * 0.36, H * 0.22, { font: FONT.din, maxW: W * 0.86 })
      g.fillStyle = P.ink
      g.fillRect(W * 0.1, H * 0.52, W * 0.8, 3)
      txt(g, 'LINKS', W / 2, H * 0.63, H * 0.12, { font: FONT.helv })
      txt(g, String(links), W / 2, H * 0.84, H * 0.22, { font: FONT.din })
    }
    grime(g, W, H, seed, 0.1)
  }, deleted ? 0.72 : 0.75, deleted ? 1.95 : 1.7, fz + 0.03, { ppm: 260 })
  // side vent and a socket for file-descriptor cords
  kit.blk('paint', w / 2, 0.8, -0.6, w / 2 + 0.06, 1.6, 0.6, P.choc)
}

export function shade(c, k) {
  return new THREE.Color(c).multiplyScalar(k)
}
