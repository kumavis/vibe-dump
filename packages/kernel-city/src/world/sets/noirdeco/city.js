// Neon Deco Noir: the diorama. One district cut through all four layers:
//   the Heights (user space) on the crest of the Dam, y = 30, z < 0
//   the Dam face (the boundary), z = 0, crossed only by four glass lifts
//   the Basin (the kernel), y = 0, z > 0: the Task Hall power station and its
//     scheduler clock, the VFS rotunda, the Inode Yard
//   the Harbour (hardware), x > 36: the liner nvme0, the eth0 packet steamer,
//     the interrupt exchange mast, the boot lighthouse
import * as THREE from 'three'
import { Builder, Atlas, quad, neon, plaque, fit, FONT, G, C, M, rng, facadeUV, BAY, STOREY, V3 } from './kit.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontJson from 'three/examples/fonts/optimer_bold.typeface.json'
const FACE = new Font(fontJson)

export const TOP = 30 // the Heights' street level
export const COL = {
  dam: '#6c675f',
  damRib: '#837d73',
  granite: '#2a2930',
  lime: '#c2b8a4',
  limeDark: '#8a8170',
  chrome: '#dfe4ec',
  brass: '#c79c52',
  lacquer: '#0d0e13',
  asphalt: '#232328',
  pave: '#7d7871',
  cream: '#e6dcc6',
  paper: '#efe4c8',
}
export const NEON = {
  amber: '#ffb24a',
  gold: '#ffcf6b',
  cyan: '#38eeff',
  violet: '#8f78ff',
  mint: '#86ffcf',
  white: '#fff1dc',
  red: '#ff1f3a',
}

export function buildCity({ mats, A }) {
  const B = new Builder()
  const R = rng(1312)
  const lights = []
  const streaks = []
  const steam = []
  const anim = {} // things update(t) moves
  const L = (color, intensity, distance, pos, { streak = null } = {}) => {
    const l = new THREE.PointLight(color, intensity, distance, 2)
    l.position.set(...pos)
    lights.push(l)
    if (streak) streaks.push({ pos: [pos[0], streak.y, pos[2]], color: streak.color, w: streak.w ?? 1.2, len: streak.len ?? 14 })
    return l
  }
  const streak = (x, y, z, hex, k, w = 1.2, len = 14) => {
    const c = G(hex, k)
    streaks.push({ pos: [x, y, z], color: [c.r, c.g, c.b], w, len })
  }

  // ------------------------------------------------------------ atlas helpers
  const memo = new Map()
  const once = (key, px, fn) => {
    if (!memo.has(key)) memo.set(key, A.draw(px[0], px[1], fn))
    return memo.get(key)
  }
  const neonQ = (text, px, w, h, m, opts = {}, k = 2.4) => {
    const r = once('n' + JSON.stringify([text, px, opts]), px, (g, W, H) => neon(g, text, W / 2, H / 2, W * 0.9, H * (opts.fill ?? 0.62), opts))
    return quad(B, opts.key || 'neon', r, w, h, m, G('#ffffff', k))
  }
  const plaqueQ = (lines, px, w, h, m, opts = {}, key = 'sign') => {
    const r = once('p' + JSON.stringify([lines, px, opts]), px, (g, W, H) => plaque(g, W, H, lines, opts))
    return quad(B, key, r, w, h, m)
  }
  const drawQ = (px, w, h, m, fn, key = 'sign', k = 1) => {
    const r = A.draw(px[0], px[1], fn)
    return quad(B, key, r, w, h, m, G('#ffffff', k))
  }

  // ------------------------------------------------------------ deco pieces
  // a sunburst fan of rays in brass with neon between, centred at (x,y,z) facing +z (ry)
  function sunburst(x, y, z, r, ry = 0, n = 11, glow = NEON.amber, k = 2.2) {
    B.push(M(x, y, z, ry))
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * Math.PI
      const len = r * (i % 2 ? 0.78 : 1)
      B.cbox('metal', Math.cos(a) * len * 0.5, Math.sin(a) * len * 0.5, 0, len, 0.22, 0.25, COL.brass, { rz: a })
      if (i < n - 1) {
        const b = ((i + 0.5) / (n - 1)) * Math.PI
        B.cbox('glow', Math.cos(b) * r * 0.45, Math.sin(b) * r * 0.45, 0.05, r * 0.6, 0.07, 0.07, G(glow, k), { rz: b })
      }
    }
    B.cyl('metal', 0, 0, 0, r * 0.22, r * 0.22, 0.4, 24, COL.brass, { rx: Math.PI / 2, thetaLength: Math.PI })
    B.pop()
  }
  // a soft shaft of light: crossed additive planes from (a) down to (b)
  const shaftRect = A.draw(64, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, 'rgba(255,214,140,0.0)')
    gr.addColorStop(0.15, 'rgba(255,214,140,0.55)')
    gr.addColorStop(1, 'rgba(255,190,110,0.9)')
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    const gx = g.createLinearGradient(0, 0, W, 0)
    gx.addColorStop(0, 'rgba(0,0,0,1)')
    gx.addColorStop(0.5, 'rgba(0,0,0,0)')
    gx.addColorStop(1, 'rgba(0,0,0,1)')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
    g.fillStyle = gx
    g.fillRect(0, 0, W, H)
  })
  function lightShaft(x, y, z, { len = 1.7, w = 0.5, k = 0.3, lean = 0.35 } = {}) {
    for (const ry of [0, Math.PI / 2]) {
      const m = M(x, y + len / 2, z - Math.sin(lean) * len * 0.5, ry, -lean)
      quad(B, 'neon', shaftRect, w, len, m, G('#ffffff', k))
    }
  }
  // a stepped deco tower; front faces +z
  function tower(o) {
    const { x, z, y0 = TOP, tint = COL.lime, seed = 1 } = o
    let y = y0
    const r = rng(seed)
    // granite plinth / storefront
    const pw = o.w + 0.5
    const pd = o.d + 0.5
    B.box('stone', x, y, z, pw, o.plinth ?? 4.6, pd, COL.granite)
    B.box('stone', x, y + (o.plinth ?? 4.6), z, pw + 0.4, 0.45, pd + 0.4, COL.granite) // band
    if (o.shops) {
      const fz = z + pd / 2 + 0.02
      const n = Math.max(1, Math.floor(o.w / 4.2))
      for (let i = 0; i < n; i++) {
        const sx = x - o.w / 2 + (o.w * (i + 0.5)) / n
        const hue = r()
        const c = hue < 0.6 ? '#ffa860' : hue < 0.85 ? '#ffd9a0' : '#9fd4ff'
        B.box('glow', sx, y + 0.5, fz, 2.8, 2.3, 0.04, G(c, 0.28 + r() * 0.2))
        B.box('glow', sx, y + 2.85, fz + 0.01, 2.8, 0.4, 0.04, G(c, 0.9))
        for (const k of [-0.95, 0, 0.95]) B.box('metal', sx + k, y + 0.5, fz + 0.04, 0.07, 2.3, 0.07, COL.brass)
        B.box('metal', sx, y + 2.8, fz + 0.04, 2.9, 0.07, 0.07, COL.brass)
        B.box('lacquer', sx, y + 3.4, fz + 0.5, 3.2, 0.08, 1.1, r() < 0.5 ? '#2a1c22' : '#1c2230', { rx: 0.25 })
        streaks.push({ pos: [sx, y + 0.18, fz + 0.4], color: G(c, 0.35).toArray(), w: 2.2, len: 7 })
      }
    }
    y += (o.plinth ?? 4.6) + 0.45
    const tiers = o.tiers
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i]
      const w = t.w ?? o.w
      const d = t.d ?? o.d
      const tz = z + (t.dz ?? 0)
      const g = new THREE.BoxGeometry(w, t.h, d)
      g.translate(x, y + t.h / 2, tz)
      B.add(o.key ?? 'facade', g, t.tint ?? tint, null, { uv: facadeUV(x, tz, w, d, y, Math.floor(r() * 16), Math.floor(r() * 16)) })
      // cornice cap
      B.box('stone', x, y + t.h, tz, w + 0.5, 0.5, d + 0.5, t.cap ?? COL.limeDark)
      // piers rising past the parapet: the deco vertical
      const nf = t.fins ?? 0
      for (let f = 0; f < nf; f++) {
        const fx = x - w / 2 + (w * (f + 0.5)) / nf
        B.box('stone', fx, y - 0.2, tz + d / 2 + 0.15, 0.55, t.h + (t.finUp ?? 2.2), 0.7, t.finCol ?? COL.limeDark)
      }
      y += t.h + 0.5
    }
    return y
  }
  function lamp(x, y, z, { k = 1.5, light = true, h = 4.4 } = {}) {
    B.cyl('stone', x, y, z, 0.26, 0.32, 0.45, 8, COL.granite)
    B.cyl('lacquer', x, y + 0.45, z, 0.07, 0.1, h - 0.45, 10, COL.lacquer)
    for (const hh of [1.4, h - 0.6]) B.cyl('metal', x, y + hh, z, 0.11, 0.11, 0.12, 10, COL.brass)
    B.cyl('glow', x, y + h, z, 0.2, 0.15, 0.7, 8, G(NEON.white, k))
    B.cyl('metal', x, y + h + 0.7, z, 0.04, 0.28, 0.22, 8, COL.brass)
    B.cyl('metal', x, y + h - 0.08, z, 0.22, 0.12, 0.1, 8, COL.brass)
    B.cyl('metal', x, y + h + 0.92, z, 0.0, 0.05, 0.4, 6, COL.brass)
    if (light) L('#ffc988', 20, 20, [x, y + h + 0.2, z])
    streak(x, y + 0.17, z, '#ffbe7a', 0.5, 0.9, 12)
  }

  // ============================================================ THE DAM (boundary)
  const DX0 = -80
  const DX1 = 40
  const DW = DX1 - DX0
  const DCX = (DX0 + DX1) / 2
  B.box('stone', DCX, -2, -40, DW, TOP + 2, 80, COL.dam) // the whole terrace block (front face z = 0)
  B.box('stone', DCX, -2, 1.2, DW, 4.6, 2.4, COL.granite) // base plinth
  B.box('stone', DCX, 9.5, 0.35, DW, 0.7, 0.7, COL.damRib) // string course
  B.box('stone', DCX, 27.4, 1.3, DW + 0.6, 2.6, 2.6, COL.damRib) // cornice
  B.box('stone', DCX, 30.0, 1.25, DW + 1.2, 0.35, 2.9, COL.granite) // cap
  B.box('glow', DCX, 29.94, 2.72, DW + 1.2, 0.04, 0.04, G(NEON.red, 1.6)) // the privilege line: ring 3 above, ring 0 below
  const SHAFTS = [
    { x: -36, n: 0, name: 'read', ph: 0.4 },
    { x: -12, n: 1, name: 'write', ph: 1.0 },
    { x: 12, n: 257, name: 'openat', ph: 4.1 },
    { x: 24, n: 62, name: 'kill', ph: 1.1 },
  ]
  const shaftAt = (x) => SHAFTS.some((s) => Math.abs(s.x - x) < 3.2)
  const PIERS = []
  for (let px = -78; px <= 30; px += 12) PIERS.push(px)
  for (const px of PIERS) {
    B.box('stone', px, -2, 1.3, 3.4, TOP + 1.6 + 2, 2.6, COL.damRib)
    // fluting
    for (const fx of [-1.05, -0.35, 0.35, 1.05]) B.box('stone', px + fx, 3, 2.7, 0.34, 23.6, 0.3, COL.dam)
    // stepped pylon cap above the crest
    B.box('stone', px, TOP + 1.6, 1.0, 2.6, 1.2, 2.0, COL.damRib)
    B.box('stone', px, TOP + 2.8, 0.9, 1.6, 1.0, 1.4, COL.damRib)
    B.cyl('glow', px, TOP + 3.8, 0.9, 0.18, 0.18, 0.5, 8, G(NEON.white, 2.2))
    B.cyl('metal', px, TOP + 4.3, 0.9, 0.0, 0.28, 0.3, 8, COL.brass)
    // a pier lamp on the face, washing up
    B.box('metal', px, 10.4, 2.78, 0.5, 1.7, 0.16, COL.brass)
    B.box('metal', px, 11.0, 2.95, 1.0, 0.5, 0.5, COL.brass)
    B.box('metal', px, 11.5, 2.95, 0.7, 0.2, 0.36, COL.brass)
    B.box('glow', px, 11.08, 3.21, 0.8, 0.3, 0.02, G(NEON.violet, 2.2))
  }
  // chevron frieze below the cornice, per bay
  for (let i = 0; i < PIERS.length - 1; i++) {
    const cx = (PIERS[i] + PIERS[i + 1]) / 2
    if (shaftAt(cx)) continue
    for (let k = -3; k <= 3; k++) {
      const x = cx + k * 1.2
      B.cbox('stone', x - 0.3, 25.6, 0.25, 0.9, 0.22, 0.5, COL.damRib, { rz: 0.8 })
      B.cbox('stone', x + 0.3, 25.6, 0.25, 0.9, 0.22, 0.5, COL.damRib, { rz: -0.8 })
    }
    // recessed vertical panels: the dam's tall deco windows (dark, a few glowing)
    for (const k of [-2.6, 0, 2.6]) {
      B.box('lacquer', cx + k, 12.5, 0.05, 1.4, 11, 0.12, COL.lacquer)
      if (R() < 0.35) B.box('glow', cx + k, 12.8, 0.1, 1.0, 10.4, 0.1, G(NEON.violet, 0.5 + R() * 0.5))
    }
  }
  // the end pylon where the dam meets the sea
  B.box('stone', 42.5, -2, -6, 8, 48, 14, COL.damRib)
  B.box('stone', 42.5, 46, -6, 6, 6, 10, COL.dam)
  B.box('stone', 42.5, 52, -6, 3.6, 5, 6, COL.damRib)
  B.cyl('metal', 42.5, 57, -6, 0.05, 0.4, 7, 8, COL.brass)
  for (const fx of [-3, -1.5, 0, 1.5, 3]) B.box('stone', 42.5 + fx, 2, 1.1, 0.5, 42, 0.4, COL.dam)
  B.sphere('glow', 42.5, 64.2, -6, 0.35, G(NEON.amber, 5))
  sunburst(42.5, 40.5, 1.4, 3.6, 0, 13, NEON.cyan, 2)

  // big dam signage: RING 0
  B.box('lacquer', 0, 13.6, 3.1, 18, 6.4, 0.3, COL.lacquer)
  B.box('metal', 0, 13.4, 3.15, 18.4, 0.22, 0.4, COL.brass)
  B.box('metal', 0, 20.0, 3.15, 18.4, 0.22, 0.4, COL.brass)
  neonQ('RING 0', [1024, 200], 14, 2.8, M(0, 17.6, 3.3), { color: NEON.violet, core: '#efe9ff', mode: 'tube', fill: 0.8 }, 1.6)
  neonQ('KERNEL SPACE · AUTHORIZED SYSCALLS ONLY', [1024, 64], 16.5, 1.0, M(0, 14.6, 3.3), { color: '#b9a8ff', core: '#ffffff', font: FONT.cond, fill: 0.7 }, 1.3)

  // the dmesg zipper on the cornice (a separate scrolling mesh, see zipper())
  // ============================================================ LIFTS (syscalls)
  const SZ = 4.6 // shaft centre z
  const SW = 3.4
  const cars = []
  for (const s of SHAFTS) {
    const x = s.x
    // brackets to the dam
    for (let y = 2; y < 30; y += 6) B.box('metal', x, y, 2.3, 2.6, 0.25, 1.4, COL.chrome)
    // chrome corner posts and rings
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box('metal', x + (cx * SW) / 2, 0.25, SZ + (cz * SW) / 2, 0.2, TOP + 0.2, 0.2, COL.chrome)
    for (let y = 3; y < 30; y += 3) {
      B.box('metal', x, y, SZ + SW / 2, SW, 0.12, 0.12, COL.chrome)
      B.box('metal', x, y, SZ - SW / 2, SW, 0.12, 0.12, COL.chrome)
      B.box('metal', x - SW / 2, y, SZ, 0.12, 0.12, SW, COL.chrome)
      B.box('metal', x + SW / 2, y, SZ, 0.12, 0.12, SW, COL.chrome)
    }
    // cyan tubes up the back corners
    for (const cx of [-1, 1]) B.box('glow', x + cx * (SW / 2 - 0.25), 0.3, SZ - SW / 2 + 0.25, 0.07, TOP - 0.4, 0.07, G(NEON.cyan, 3))
    // glass
    B.box('glass', x, 0.3, SZ + SW / 2, SW, TOP, 0.04, '#bfeaff')
    B.box('glass', x - SW / 2, 0.3, SZ, 0.04, TOP, SW, '#bfeaff')
    B.box('glass', x + SW / 2, 0.3, SZ, 0.04, TOP, SW, '#bfeaff')
    // bottom station: canopy and gate
    B.box('lacquer', x, 3.6, SZ + 2.6, 5.6, 0.4, 2.2, COL.lacquer)
    B.box('metal', x, 3.55, SZ + 3.7, 5.8, 0.12, 0.12, COL.brass)
    B.box('metal', x, 4.0, SZ + 3.7, 5.8, 0.08, 0.08, COL.brass)
    for (const cx of [-2.6, 2.6]) B.box('metal', x + cx, 0, SZ + 3.4, 0.14, 3.6, 0.14, COL.chrome)
    gate(x, 0.25, SZ + SW / 2 + 0.06, 0)
    // the marquee on the canopy: number over script name, on a stepped black board
    B.box('lacquer', x, 4.0, SZ + 3.45, 5.2, 2.0, 0.2, COL.lacquer)
    B.box('lacquer', x, 6.0, SZ + 3.45, 4.0, 1.9, 0.2, COL.lacquer)
    B.box('lacquer', x, 7.9, SZ + 3.45, 2.4, 0.35, 0.2, COL.lacquer)
    B.box('metal', x, 5.98, SZ + 3.57, 5.3, 0.08, 0.08, COL.chrome)
    B.box('metal', x, 7.88, SZ + 3.57, 4.1, 0.08, 0.08, COL.chrome)
    B.cyl('metal', x, 8.25, SZ + 3.45, 0.0, 0.22, 0.9, 4, COL.chrome, { ry: Math.PI / 4 })
    neonQ(`${s.n}`, [384, 240], 3.2, 2.0, M(x, 6.95, SZ + 3.6), { color: NEON.cyan, mode: 'tube', fill: 0.86 }, 1.7)
    neonQ(s.name, [640, 200], 4.5, 1.4, M(x, 4.95, SZ + 3.6), { color: '#9ff7ff', font: FONT.script, fill: 0.8 }, 1.55)
    L('#5fe9ff', 18, 20, [x, 1.4, SZ + 7.5])
    streak(x, 0.02, SZ + 4.0, NEON.cyan, 0.0, 1, 1) // (the basin reflects for real)
    // head-house on the crest, bridging the parapet to the shaft
    const hz0 = -0.9
    const hz1 = SZ + SW / 2 + 0.3
    const hd = hz1 - hz0
    B.box('stone', x, TOP + 0.3, (hz0 + hz1) / 2, 5.0, 4.0, hd, COL.lime)
    B.box('stone', x, TOP + 4.3, (hz0 + hz1) / 2, 5.4, 0.4, hd + 0.4, COL.limeDark)
    B.box('stone', x, TOP + 4.7, (hz0 + hz1) / 2, 3.8, 0.6, hd - 1, COL.limeDark)
    for (const cx of [-2.5, 2.5]) for (const cz of [hz0, hz1]) B.box('stone', x + cx, TOP + 0.3, cz, 0.5, 4.6, 0.5, COL.limeDark)
    // street-side gate into the head-house
    B.box('lacquer', x, TOP + 0.3, hz0 - 0.02, 2.4, 2.9, 0.06, '#050507')
    gate(x, TOP + 0.3, hz0 - 0.1, Math.PI, 2.2, 2.7)
    B.box('metal', x, TOP + 3.2, hz0 - 0.1, 2.8, 0.18, 0.3, COL.brass)
    plaqueQ([[`SYSCALL ${s.n}`, '#d7c48f'], [s.name, '#ffffff', FONT.script]], [384, 192], 1.6, 0.8, M(x, TOP + 3.7, hz0 - 0.15, Math.PI), { sizes: [52, 74], bg: '#101218' })
    // the big sign above, facing the basin and the wide
    B.box('lacquer', x, TOP + 5.2, hz1 - 0.4, 5.6, 3.4, 0.35, COL.lacquer)
    B.box('metal', x, TOP + 5.1, hz1 - 0.2, 5.9, 0.15, 0.2, COL.chrome)
    B.box('metal', x, TOP + 8.6, hz1 - 0.2, 5.9, 0.15, 0.2, COL.chrome)
    neonQ(`${s.n}`, [384, 192], 3.2, 1.6, M(x, TOP + 7.6, hz1 - 0.2), { color: NEON.cyan, mode: 'tube', fill: 0.9 }, 1.6)
    neonQ(s.name, [512, 160], 4.6, 1.4, M(x, TOP + 5.95, hz1 - 0.2), { color: '#9ff7ff', font: FONT.script, fill: 0.8 }, 1.5)
    L('#5fe9ff', 8, 12, [x, TOP + 3.0, hz1 + 2.5])
    cars.push({ x, ph: s.ph, n: s.n })
  }
  // the scissor gate: chrome lattice, facing +z rotated by ry
  function gate(x, y, z, ry = 0, w = 3.0, h = 2.9) {
    B.push(M(x, y, z, ry))
    B.box('metal', 0, 0, 0, w, 0.12, 0.12, COL.chrome)
    B.box('metal', 0, h - 0.12, 0, w, 0.12, 0.12, COL.chrome)
    const n = 9
    for (let i = 0; i <= n; i++) B.box('metal', -w / 2 + (w * i) / n, 0, 0, 0.05, h, 0.05, COL.chrome)
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + (w * (i + 0.5)) / n
      for (let j = 0; j < 3; j++) {
        const cy = (h * (j + 0.5)) / 3
        B.cbox('metal', cx, cy, 0.04, 0.03, Math.hypot(w / n, h / 3), 0.03, COL.chrome, { rz: Math.atan2(w / n, h / 3) })
        B.cbox('metal', cx, cy, 0.04, 0.03, Math.hypot(w / n, h / 3), 0.03, COL.chrome, { rz: -Math.atan2(w / n, h / 3) })
      }
    }
    B.pop()
  }

  // ============================================================ THE HEIGHTS (user space)
  const Y = TOP
  // surfaces
  B.box('pave', DCX, Y, -2.5, DW, 0.16, 5, COL.pave, { s: 1 / 6 })
  B.box('asphalt', DCX, Y, -9, DW, 0.03, 8, COL.asphalt, { s: 1 / 10 })
  B.box('pave', DCX, Y, -15, DW, 0.16, 4, COL.pave, { s: 1 / 6 })
  B.box('stone', DCX, Y, -5.08, DW, 0.18, 0.16, COL.granite)
  B.box('stone', DCX, Y, -12.92, DW, 0.18, 0.16, COL.granite)
  // cross street (PID Lane) running back between gabbyd and Dee
  B.box('asphalt', 0, Y + 0.005, -48.5, 10, 0.03, 63, COL.asphalt, { s: 1 / 10 })
  B.box('pave', -6, Y, -48.5, 2, 0.16, 63, COL.pave, { s: 1 / 6 })
  B.box('pave', 6, Y, -48.5, 2, 0.16, 63, COL.pave, { s: 1 / 6 })
  // lane marks
  for (let x = DX0 + 2; x < DX1; x += 6) if (Math.abs(x) > 6) B.box('stone', x, Y + 0.031, -9, 2.6, 0.005, 0.14, '#8d8a7e')
  // parapet along the crest, broken at each head-house
  {
    let x0 = DX0
    const gaps = SHAFTS.map((s) => [s.x - 2.75, s.x + 2.75])
    gaps.push([DX1, DX1])
    for (const [g0, g1] of gaps) {
      const w = g0 - x0
      if (w > 0.1) {
        B.box('stone', x0 + w / 2, Y, -0.3, w, 1.05, 0.55, COL.lime)
        B.box('metal', x0 + w / 2, Y + 1.05, -0.3, w, 0.08, 0.7, COL.brass)
        // balusters relief: dark slots
        for (let bx = x0 + 0.6; bx < g1 - 0.6 && bx < x0 + w - 0.4; bx += 0.9) B.box('lacquer', bx, Y + 0.2, -0.58, 0.32, 0.65, 0.03, '#1a1a20')
      }
      x0 = g1
    }
  }
  // ----------------------------------------------- gabbyd (PID 1312)
  const GX = -15.4
  const GZF = -17
  const GW = 16.8
  const GD = 20
  const gTop = tower({
    x: GX, z: GZF - GD / 2, w: GW, d: GD, seed: 13, tint: '#c8bba2',
    tiers: [
      { h: 24.6, fins: 4, finUp: 3.2 },
      { h: 10.8, w: 12, d: 15, fins: 3, finUp: 2.4 },
      { h: 7.2, w: 7.2, d: 10, fins: 2, finUp: 1.6 },
    ],
  })
  // crown: stepped lantern + spire + sunburst
  B.box('stone', GX, gTop, GZF - 10, 5.2, 2.2, 7.6, COL.limeDark)
  B.box('stone', GX, gTop + 2.2, GZF - 10, 3.4, 2.0, 5.4, COL.limeDark)
  B.cyl('metal', GX, gTop + 4.2, GZF - 10, 0.06, 0.6, 12, 8, COL.chrome)
  B.sphere('glow', GX, gTop + 16.3, GZF - 10, 0.28, G(NEON.amber, 6))
  sunburst(GX, 71.45, GZF - 4.9, 3.4, 0, 13, NEON.amber, 2.6)
  sunburst(GX, 60.15, GZF - 2.4, 5.6, 0, 15, NEON.gold, 1.6)
  // the crown sign facing the basin: GABBYD · 1312
  B.box('lacquer', GX, Y + 36.4, GZF - 2.3, 11.2, 2.7, 0.35, COL.lacquer)
  B.box('metal', GX, Y + 36.3, GZF - 2.05, 11.6, 0.18, 0.3, COL.brass)
  B.box('metal', GX, Y + 39.1, GZF - 2.05, 11.6, 0.18, 0.3, COL.brass)
  neonQ('GABBYD · 1312', [1024, 192], 10.4, 1.95, M(GX, Y + 37.75, GZF - 2.08), { color: NEON.amber, mode: 'tube', fill: 0.8 }, 2.0)
  L('#ffb24a', 40, 14, [GX, Y + 37.5, GZF + 2.5])
  // entrance portal
  B.box('stone', GX, Y, GZF + 0.3, 6.2, 6.6, 0.6, COL.granite)
  B.box('glow', GX, Y + 0.15, GZF + 0.5, 3.2, 2.9, 0.05, G('#ffcf8a', 0.55))
  B.box('metal', GX, Y + 3.05, GZF + 0.62, 3.6, 0.2, 0.2, COL.brass)
  for (const k of [-0.8, 0, 0.8]) B.box('metal', GX + k, Y + 0.15, GZF + 0.6, 0.06, 2.9, 0.06, COL.brass)
  sunburst(GX, Y + 3.3, GZF + 0.62, 1.6, 0, 9, NEON.gold, 2.4)
  B.box('metal', GX, Y + 5.3, GZF + 0.9, 7.4, 0.25, 1.6, COL.brass) // canopy
  neonQ('1312', [384, 128], 1.6, 0.53, M(GX, Y + 5.9, GZF + 0.7), { color: NEON.gold, mode: 'tube', fill: 0.85 }, 2.6)
  // shop windows either side of the portal
  for (const sx of [-1, 1]) {
    B.box('glow', GX + sx * 5.6, Y + 0.6, GZF + 0.3, 3.6, 2.6, 0.05, G('#ff9a50', 0.32))
    B.box('glow', GX + sx * 5.6, Y + 2.7, GZF + 0.31, 3.6, 0.5, 0.05, G('#ffc890', 0.9))
    for (const k of [-1.2, 0, 1.2]) B.box('metal', GX + sx * 5.6 + k, Y + 0.6, GZF + 0.36, 0.08, 2.6, 0.08, COL.brass)
    B.box('metal', GX + sx * 5.6, Y + 2.6, GZF + 0.36, 3.7, 0.08, 0.08, COL.brass)
    B.box('metal', GX + sx * 5.6, Y + 3.25, GZF + 0.36, 3.9, 0.12, 0.1, COL.brass)
  }
  plaqueQ([['gabbyd', '#ffdf9a', FONT.script], ['DAEMON · EST. AT BOOT · WRITES DAILY', '#c8b58a']], [512, 160], 3.4, 1.06, M(GX - 5.6, Y + 2.0, GZF + 0.36), { sizes: [70, 26], bg: 'rgba(0,0,0,0)', rule: null }, 'neon')
  // vertical blade sign at the corner: G A B B Y D
  {
    const bx = GX + GW / 2 + 0.2
    const bz = GZF + 0.9
    B.box('lacquer', bx, Y + 6.2, bz, 0.35, 11.8, 2.0, COL.lacquer)
    B.box('metal', bx, Y + 6.0, bz, 0.4, 0.2, 2.2, COL.brass)
    B.box('metal', bx, Y + 18.0, bz, 0.4, 0.2, 2.2, COL.brass)
    B.cyl('metal', bx, Y + 18.2, bz, 0.0, 0.7, 1.6, 4, COL.brass, { ry: Math.PI / 4 })
    'GABBYD'.split('').forEach((ch, i) => {
      const y = Y + 16.9 - i * 1.92
      neonQ(ch, [160, 160], 1.7, 1.7, M(bx + 0.19, y, bz, Math.PI / 2), { color: NEON.amber, mode: 'tube', fill: 0.86 }, 2.4)
      neonQ(ch, [160, 160], 1.7, 1.7, M(bx - 0.19, y, bz, -Math.PI / 2), { color: NEON.amber, mode: 'tube', fill: 0.86 }, 2.4)
    })
    L('#ffb24a', 30, 18, [bx + 2, Y + 11, bz + 1.5])
  }
  // fd socket board on the facade (fd 0 1 2 3)
  const SOCK = V3(GX + 6.2, Y + 7.2, GZF + 0.18)
  B.box('metal', SOCK.x, SOCK.y - 0.7, GZF + 0.05, 2.4, 1.4, 0.2, COL.brass)
  drawQ([256, 160], 2.2, 1.3, M(SOCK.x, SOCK.y, GZF + 0.16), (g, W, H) => {
    g.fillStyle = '#1a1712'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#e8d49a'
    g.font = `700 22px ${FONT.cond}`
    g.textAlign = 'center'
    g.fillText('OPEN FILES · PID 1312', W / 2, 26)
    ;['0', '1', '2', '3'].forEach((n, i) => {
      const cx = 36 + i * 61
      g.fillStyle = i === 3 ? '#3a1015' : '#2e2a22'
      g.beginPath()
      g.arc(cx, 92, 20, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#c79c52'
      g.lineWidth = 4
      g.stroke()
      g.fillStyle = i === 3 ? '#ff5a6a' : '#e8d49a'
      g.font = `700 30px ${FONT.deco}`
      g.fillText(`fd ${n}`, cx, 140)
    })
  })
  // gabbyd's chatter zipper wraps the first setback (built in zipper())
  // ----------------------------------------------- Dee's office (bash, PID 2048)
  const DXc = 13
  const DZF = -17
  tower({
    x: DXc, z: DZF - 7, w: 12, d: 14, seed: 2048, tint: '#a9b0a6', plinth: 4.6,
    tiers: [
      { h: 14.4, fins: 3, finUp: 1.6, finCol: '#7d847b', cap: '#6f766d' },
      { h: 3.6, w: 8.4, d: 10, cap: '#6f766d' },
    ],
  })
  // the office front: frosted door, a big window with blinds, lettering
  B.box('lacquer', DXc - 3.4, Y + 0.15, DZF + 0.3, 1.3, 2.5, 0.1, '#1a1410')
  B.box('glow', DXc - 3.4, Y + 1.2, DZF + 0.37, 0.95, 1.2, 0.03, G('#ffd9a0', 0.15))
  B.box('metal', DXc - 3.4, Y + 2.55, DZF + 0.38, 1.5, 0.12, 0.12, COL.brass)
  for (const k of [-0.5, 0.5]) B.box('metal', DXc - 3.4 + k, Y + 1.15, DZF + 0.39, 0.06, 1.3, 0.06, COL.brass)
  B.box('metal', DXc - 3.4, Y + 1.15, DZF + 0.39, 1.06, 0.06, 0.06, COL.brass)
  B.box('metal', DXc - 3.4, Y + 2.42, DZF + 0.39, 1.06, 0.06, 0.06, COL.brass)
  B.sphere('metal', DXc - 3.4 + 0.42, Y + 1.05, DZF + 0.42, 0.05, COL.brass)
  // frosted glass with gold-leaf lettering
  drawQ([256, 320], 0.95, 1.2, M(DXc - 3.4, Y + 1.8, DZF + 0.41), (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.5, W * 0.8)
    gr.addColorStop(0, '#8a6a3e')
    gr.addColorStop(1, '#3c2b18')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
    // frost mottling
    const r = rng(2048)
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '255,230,190' : '0,0,0'},${0.04 + r() * 0.05})`
      g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3)
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    const gild = (t, y, size, font) => {
      fit(g, t, W * 0.86, size, font, 700)
      g.strokeStyle = '#120b04'
      g.lineWidth = 6
      g.strokeText(t, W / 2, y)
      const lg = g.createLinearGradient(0, y - size / 2, 0, y + size / 2)
      lg.addColorStop(0, '#fff0b8')
      lg.addColorStop(0.5, '#ffc861')
      lg.addColorStop(1, '#c98a2a')
      g.fillStyle = lg
      g.fillText(t, W / 2, y)
    }
    gild('D.', 86, 110, FONT.serif)
    gild('PRIVATE', 168, 38, FONT.cond)
    gild('INVESTIGATIONS', 206, 30, FONT.cond)
    g.fillStyle = '#ffc861'
    g.fillRect(W * 0.3, 232, W * 0.4, 3)
    gild('2048', 268, 40, FONT.deco)
  }, 'neon', 1.25)
  // lit transom over the door
  drawQ([256, 80], 1.06, 0.33, M(DXc - 3.4, Y + 2.82, DZF + 0.41), (g, W, H) => {
    g.fillStyle = '#b77a34'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#000'
    for (let i = 1; i < 6; i++) g.fillRect((W * i) / 6 - 2, 0, 4, H)
    g.font = `700 50px ${FONT.deco}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('BASH', W / 2, H / 2 + 3)
  }, 'neon', 1.1)
  B.box('glow', DXc - 3.4, Y + 2.66, DZF + 0.36, 1.06, 0.33, 0.02, G('#ffd08a', 0.2))
  B.box('glow', DXc + 1.6, Y + 0.9, DZF + 0.28, 6.4, 2.8, 0.04, G('#ffb35c', 1.2))
  for (let k = 0; k < 14; k++) B.box('lacquer', DXc + 1.6, Y + 1.0 + k * 0.2, DZF + 0.34, 6.4, 0.07, 0.03, '#120d08') // venetian blinds
  B.box('metal', DXc + 1.6, Y + 3.75, DZF + 0.36, 6.8, 0.14, 0.14, COL.brass)
  drawQ([512, 160], 5.2, 1.6, M(DXc + 1.6, Y + 2.5, DZF + 0.4), (g, W, H) => {
    g.textAlign = 'center'
    g.fillStyle = '#f3d68c'
    g.shadowColor = '#000'
    g.shadowBlur = 6
    fit(g, 'D.', W, 64, FONT.serif, 700)
    g.fillText('D.', W / 2, 52)
    fit(g, 'PRIVATE INVESTIGATIONS', W * 0.9, 34, FONT.cond, 700)
    g.fillText('PRIVATE INVESTIGATIONS', W / 2, 100)
    g.font = `600 22px ${FONT.cond}`
    g.fillText('bash · PID 2048 · walk-ins welcome', W / 2, 138)
  }, 'neon', 1.4)
  {
    const sx = DXc - 5.4
    B.box('metal', sx, Y + 5.6, DZF + 1.0, 0.08, 0.08, 2.0, COL.brass)
    B.box('lacquer', sx, Y + 3.9, DZF + 1.3, 0.16, 1.6, 1.6, COL.lacquer)
    for (const sy of [Y + 4.7, Y + 5.6]) B.box('metal', sx, sy, DZF + 1.3, 0.06, 0.04, 1.6, COL.brass)
    for (const side of [-1, 1]) {
      neonQ('D.', [192, 160], 1.0, 0.82, M(sx + side * 0.09, Y + 4.95, DZF + 1.3, (side * Math.PI) / 2), { color: NEON.gold, font: FONT.serif, mode: 'tube', fill: 0.9 }, 2.8)
      neonQ('PRIVATE EYE', [384, 80], 1.4, 0.3, M(sx + side * 0.09, Y + 4.2, DZF + 1.3, (side * Math.PI) / 2), { color: NEON.amber, font: FONT.cond, fill: 0.75 }, 2.4)
    }
    B.add('metal', new THREE.TorusGeometry(0.1, 0.02, 6, 12), COL.brass, M(sx, Y + 4.75, DZF + 0.6, Math.PI / 2))
  }
  // rooftop sign: a $ prompt with a blinking cursor
  B.box('lacquer', DXc, Y + 24.6, DZF - 3.2, 8.8, 3.6, 0.3, COL.lacquer)
  for (const sx of [-3.8, 3.8]) B.box('metal', DXc + sx, Y + 23.1, DZF - 3.2, 0.15, 5.3, 0.15, COL.chrome)
  B.box('metal', DXc, Y + 28.2, DZF - 3.1, 9.0, 0.14, 0.25, COL.chrome)
  neonQ('$ bash', [640, 240], 7.4, 2.75, M(DXc - 0.5, Y + 26.4, DZF - 3.0), { color: NEON.gold, font: FONT.deco, mode: 'tube', fill: 0.78 }, 2.0)
  L('#ffb35c', 26, 16, [DXc + 1.6, Y + 2.2, DZF + 2.6])
  L('#ffcf6b', 20, 14, [DXc, Y + 26, DZF - 1.5])
  // ----------------------------------------------- the rest of the street
  tower({ shops: true, x: -38, z: -24, w: 12, d: 14, seed: 88, tint: '#9fa5ad', tiers: [{ h: 18, fins: 3 }, { h: 10.8, w: 8.4, d: 10, fins: 2 }, { h: 3.6, w: 4.8, d: 6 }] })
  // cron's crown: a clock
  B.add('metal', new THREE.TorusGeometry(2.0, 0.12, 8, 40), COL.brass, M(-38, 59.2, -18.85))
  drawQ([256, 256], 3.8, 3.8, M(-38, 59.2, -18.9), (g, W, H) => clockFace(g, W, H, 'cron', 88, '#f1e7cf'), 'neon', 1.3)
  neonQ('cron · 88', [384, 96], 3.2, 0.8, M(-38, Y + 5.4, -16.5), { color: NEON.gold, font: FONT.deco, fill: 0.7 }, 2.2)
  tower({ shops: true, x: -59, z: -26, w: 16.8, d: 18, seed: 311, tint: '#b6a389', tiers: [{ h: 14.4, fins: 5 }, { h: 7.2, w: 12, d: 14, fins: 3 }] })
  neonQ('sshd · 311', [384, 96], 3.6, 0.9, M(-59, Y + 5.4, -16.5), { color: NEON.gold, font: FONT.deco, fill: 0.7 }, 2.2)
  sunburst(-59, 49.95, -18.9, 3.8, 0, 11, NEON.gold, 1.4)
  tower({ shops: true, x: -75, z: -24, w: 9.6, d: 14, seed: 404, tint: '#8f8a92', tiers: [{ h: 10.8, fins: 2 }] })
  // init: PID 1, the oldest tower on the street
  tower({
    x: 31.2, z: -26, w: 14.4, d: 18, seed: 1, tint: '#d1c6b0', shops: true,
    tiers: [{ h: 28.8, fins: 4, finUp: 4 }, { h: 14.4, w: 9.6, d: 12, fins: 3, finUp: 3 }, { h: 7.2, w: 6, d: 8, fins: 2 }, { h: 3.6, w: 3.6, d: 4.8 }],
  })
  B.cyl('metal', 31.2, 91.05, -26, 0.05, 0.9, 14, 8, COL.chrome)
  B.sphere('glow', 31.2, 105.1, -26, 0.32, G(NEON.amber, 6))
  sunburst(31.2, 79.25, -21.9, 2.9, 0, 11, NEON.amber, 2.2)
  neonQ('1', [192, 256], 2.6, 3.4, M(31.2, 72.0, -19.85), { color: NEON.amber, mode: 'tube', fill: 0.9 }, 3)
  neonQ('init · 1', [384, 96], 3.4, 0.85, M(31.2, Y + 5.4, -16.5), { color: NEON.gold, font: FONT.deco, fill: 0.7 }, 2.2)
  // the skyline behind
  {
    const r = rng(77)
    const spots = []
    for (let gx = -76; gx <= 36; gx += 13) for (const gz of [-50, -68]) spots.push([gx + (r() - 0.5) * 4, gz + (r() - 0.5) * 6])
    for (const [x, z] of spots) {
      if (Math.abs(x) < 8 && z > -60) continue
      const w = BAY * (3 + Math.floor(r() * 3))
      const d = BAY * (4 + Math.floor(r() * 2))
      const h1 = STOREY * (5 + Math.floor(r() * 9))
      const tint = ['#63615e', '#726a5e', '#595f68', '#6c645a', '#4e515a'][Math.floor(r() * 5)]
      const tiers = [{ h: h1, fins: 2 + Math.floor(r() * 3) }]
      if (r() < 0.75) tiers.push({ h: STOREY * (2 + Math.floor(r() * 4)), w: w - BAY * 2, d: d - BAY, fins: 2 })
      if (r() < 0.5) tiers.push({ h: STOREY * 2, w: w - BAY * 3.4, d: d - BAY * 2 })
      const top = tower({ x, z, w, d, seed: Math.floor(r() * 9999), tint, tiers, plinth: 3.6, key: 'facadeBg' })
      const k = r()
      if (k < 0.35) {
        B.cyl('metal', x, top, z, 0.03, 0.4, 6 + r() * 6, 6, COL.chrome)
        B.sphere('glow', x, top + 7 + r() * 5, z, 0.22, G(NEON.amber, 5))
      } else if (k < 0.55) sunburst(x, top - 4, z + (d - BAY * 2) / 2 + 0.6, 2.4, 0, 9, r() < 0.5 ? NEON.gold : NEON.white, 1.2)
    }
    // far backdrop: silhouettes beyond the district
    B.box('stone', -65, TOP - 6, -135, 210, 6, 110, '#1a1a20')
    for (let i = 0; i < 22; i++) {
      const x = -160 + i * 9.0 + (r() - 0.5) * 6
      const z = -110 - r() * 60
      const w = BAY * (3 + Math.floor(r() * 4))
      const h = STOREY * (6 + Math.floor(r() * 16))
      const g = new THREE.BoxGeometry(w, h, w)
      g.translate(x, TOP + h / 2, z)
      B.add('facadeBg', g, '#34343c', null, { uv: facadeUV(x, z, w, w, TOP, Math.floor(r() * 16), Math.floor(r() * 16)) })
      if (r() < 0.3) B.sphere('glow', x, TOP + h + 1, z, 0.3, G(NEON.amber, 4))
    }
  }
  // the avenue's gateway arch, closing the vista to the west
  {
    const ax = -70
    for (const az of [-16.2, -1.8]) {
      B.box('stone', ax, Y, az, 2.2, 13.2, 2.2, COL.lime)
      for (const k of [-0.6, 0, 0.6]) B.box('stone', ax + 1.15, Y + 0.6, az + k, 0.2, 11.6, 0.24, COL.limeDark)
      B.box('stone', ax, Y + 13.2, az, 2.6, 0.6, 2.6, COL.limeDark)
      B.cyl('metal', ax, Y + 13.8, az, 0.0, 0.9, 2.4, 4, COL.brass, { ry: Math.PI / 4 })
    }
    B.box('stone', ax, Y + 10.6, -9, 2.0, 2.6, 13.2, COL.lime)
    B.box('lacquer', ax + 1.05, Y + 10.9, -9, 0.1, 2.0, 11, COL.lacquer)
    neonQ('USER AVENUE', [1024, 160], 10, 1.56, M(ax + 1.12, Y + 11.9, -9, Math.PI / 2), { color: NEON.amber, mode: 'tube', fill: 0.8 }, 2.8)
    sunburst(ax + 1.05, Y + 13.2, -9, 3.4, Math.PI / 2, 13, NEON.gold, 2.2)
    L('#ffb24a', 40, 22, [ax + 4, Y + 9, -9])
  }
  // street furniture
  for (const x of [-44, -26, 11, 22, 34]) lamp(x, Y + 0.16, -4.3)
  for (const x of [-30, -8.5, 7.6, 24]) lamp(x, Y + 0.16, -13.7, { light: x !== 24 })
  // street sign at the corner of PID Lane
  {
    const x = 6.4
    const z = -13.9
    B.cyl('lacquer', x, Y + 0.16, z, 0.06, 0.08, 3.6, 8, '#1d2a22')
    B.cyl('metal', x, Y + 3.76, z, 0.0, 0.1, 0.3, 6, COL.brass)
    plaqueQ([['USER AVENUE', '#efe2bf']], [512, 96], 1.7, 0.32, M(x + 0.9, Y + 3.25, z), { bg: '#173024', rule: '#d8c690', sizes: [54] })
    plaqueQ([['USER AVENUE', '#efe2bf']], [512, 96], 1.7, 0.32, M(x + 0.9, Y + 3.25, z - 0.01, Math.PI), { bg: '#173024', rule: '#d8c690', sizes: [54] })
    plaqueQ([['PID LANE', '#efe2bf']], [512, 96], 1.7, 0.32, M(x, Y + 2.88, z - 0.9, Math.PI / 2), { bg: '#173024', rule: '#d8c690', sizes: [54] })
    plaqueQ([['PID LANE', '#efe2bf']], [512, 96], 1.7, 0.32, M(x - 0.01, Y + 2.88, z - 0.9, -Math.PI / 2), { bg: '#173024', rule: '#d8c690', sizes: [54] })
  }
  // bench facing the view over the kernel
  bench(-26, Y + 0.16, -1.6)
  bench(-40, Y + 0.16, -1.6)
  // hydrant
  B.cyl('lacquer', -6.4, Y + 0.16, -13.6, 0.18, 0.2, 0.7, 10, '#2b3a33')
  B.sphere('lacquer', -6.4, Y + 0.86, -13.6, 0.18, '#2b3a33')
  B.cyl('metal', -6.4, Y + 0.6, -13.6, 0.08, 0.08, 0.5, 6, COL.brass, { rz: Math.PI / 2 })
  // steam grates on the avenue
  for (const [x, z, k] of [[-21, -8.4, 1], [3.5, -10.2, 0.45], [-48, -9.6, 1]]) {
    B.box('metal', x, Y + 0.01, z, 1.4, 0.04, 0.9, '#3a3836')
    for (let k = -3; k <= 3; k++) B.box('lacquer', x + k * 0.18, Y + 0.03, z, 0.06, 0.02, 0.8, '#050505')
    steam.push({ pos: [x, Y + 0.1, z], n: Math.round(18 * k), rise: 6 * k, size: 2.6 * k, color: [0.32, 0.3, 0.36], rate: 0.11, spread: 0.6, jitter: 0.8 })
  }
  // a parked sedan, streamlined
  sedan(-11.5, Y + 0.03, -11.0, Math.PI / 2)
  {
    // its headlights rake the wet avenue toward Dee's office
    const hl = new THREE.SpotLight('#fff0d0', 160, 26, 0.32, 0.6, 2)
    hl.position.set(-9.1, Y + 0.65, -11.0)
    hl.target.position.set(4, Y, -11.6)
    lights.push(hl, hl.target)
    streak(-6.5, Y + 0.05, -11.0, '#fff0d0', 0.9, 1.6, 10)
  }
  sedan(-50, Y + 0.03, -11.6, Math.PI / 2, '#1d1416')
  // gabbyd's other fds: 0 1 2 to the null box at the curb
  {
    const nb = V3(GX + 9.4, Y + 0.16, -13.6)
    B.box('lacquer', nb.x, nb.y, nb.z, 0.8, 1.1, 0.6, '#1b1b22')
    B.box('metal', nb.x, nb.y + 1.1, nb.z, 0.9, 0.08, 0.7, COL.brass)
    plaqueQ([['/dev/null', '#e7d7a7']], [256, 64], 0.7, 0.18, M(nb.x, nb.y + 0.8, nb.z + 0.31), { bg: '#101014', rule: null, sizes: [44] })
    for (let i = 0; i < 3; i++) {
      const s = V3(SOCK.x - 0.82 + i * 0.47, SOCK.y - 0.35, GZF + 0.25)
      const e = V3(nb.x - 0.2 + i * 0.2, nb.y + 1.1, nb.z - 0.1)
      const mid = s.clone().lerp(e, 0.5)
      mid.y = Math.min(s.y, e.y) - 0.3
      mid.z += 0.6
      B.tube('glow', [s, mid, e], 0.025, G(NEON.amber, 0.9), 24, 5)
    }
  }

  // ============================================================ PROPS at the crest (lift 1 head-house)
  const PZ = -1.25
  // ticket machine with the errno ticket
  {
    const x = -9.4
    B.box('lacquer', x, Y + 0.16, PZ, 0.7, 1.35, 0.5, '#15161c')
    B.box('metal', x, Y + 1.51, PZ, 0.8, 0.1, 0.6, COL.chrome)
    B.cyl('metal', x, Y + 1.61, PZ, 0.3, 0.3, 0.08, 16, COL.chrome, { thetaLength: Math.PI, rz: 0 })
    B.box('glow', x, Y + 1.0, PZ - 0.26, 0.4, 0.05, 0.02, G(NEON.cyan, 2.5))
    plaqueQ([['ERRNO', '#9ff7ff'], ['TICKETS', '#d7c48f']], [256, 160], 0.55, 0.34, M(x, Y + 1.25, PZ - 0.26, Math.PI), { sizes: [52, 38], bg: '#0d1016' })
    drawQ([200, 300], 0.5, 0.75, M(x + 0.02, Y + 0.62, PZ - 0.31, Math.PI, 0.1, 0.06), (g, W, H) => errnoTicket(g, W, H), 'alarmSign')
    B.box('metal', x, Y + 0.95, PZ - 0.27, 0.36, 0.04, 0.04, COL.chrome)
  }
  // the disk gauge on a fluted pedestal
  {
    const x = -8.05
    B.cyl('stone', x, Y + 0.16, PZ, 0.36, 0.42, 0.25, 12, COL.granite)
    B.cyl('stone', x, Y + 0.41, PZ, 0.24, 0.3, 1.1, 12, COL.lime)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      B.box('stone', x + Math.cos(a) * 0.27, Y + 0.45, PZ + Math.sin(a) * 0.27, 0.06, 1.0, 0.06, COL.limeDark)
    }
    B.cyl('metal', x, Y + 2.06, PZ - 0.1, 0.55, 0.55, 0.22, 32, COL.brass, { rx: Math.PI / 2 })
    B.add('metal', new THREE.TorusGeometry(0.56, 0.06, 8, 40), COL.brass, M(x, Y + 2.06, PZ - 0.12))
    drawQ([512, 512], 1.04, 1.04, M(x, Y + 2.06, PZ - 0.125, Math.PI), (g, W, H) => gaugeFace(g, W, H), 'sign')
    B.box('glow', x, Y + 2.62, PZ - 0.14, 0.3, 0.05, 0.05, G(NEON.red, 1.5))
  }
  // the fd 3 pulley post on the parapet
  const PUL = V3(-7.35, Y + 2.65, -0.3)
  {
    B.cyl('metal', PUL.x, Y + 1.1, PUL.z, 0.08, 0.1, 1.55, 10, COL.brass)
    B.add('metal', new THREE.TorusGeometry(0.22, 0.05, 8, 24), COL.brass, M(PUL.x, PUL.y, PUL.z, Math.PI / 2 + 0.4))
    B.cyl('metal', PUL.x, PUL.y - 0.03, PUL.z, 0.06, 0.06, 0.06, 8, COL.chrome, { rz: Math.PI / 2 })
    drawQ([256, 128], 0.42, 0.21, M(PUL.x + 0.02, Y + 1.85, PUL.z - 0.12, Math.PI), (g, W, H) => {
      g.fillStyle = '#c79c52'
      g.beginPath()
      g.roundRect(4, 4, W - 8, H - 8, 18)
      g.fill()
      g.fillStyle = '#1b140a'
      g.font = `700 64px ${FONT.deco}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('fd 3', W / 2, H / 2 + 4)
    }, 'sign')
  }
  // ring-buffer ticker on its pedestal under a glass dome, tape spilling
  {
    const x = -6.25
    const z = PZ - 0.1
    B.cyl('stone', x, Y + 0.16, z, 0.32, 0.4, 0.2, 12, COL.granite)
    B.cyl('lacquer', x, Y + 0.36, z, 0.18, 0.24, 0.85, 12, '#16151b')
    B.cyl('metal', x, Y + 1.21, z, 0.38, 0.3, 0.12, 24, COL.brass)
    B.box('metal', x, Y + 1.33, z, 0.3, 0.2, 0.22, COL.brass)
    B.cyl('metal', x, Y + 1.53, z, 0.08, 0.08, 0.14, 12, COL.chrome, { rz: Math.PI / 2 })
    B.add('glass', new THREE.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#dff4ff', M(x, Y + 1.33, z))
    // the marquee board above
    for (const sx of [-0.7, 0.7]) B.box('metal', x + sx, Y + 1.33, z + 0.12, 0.05, 1.3, 0.05, COL.brass)
    B.box('lacquer', x, Y + 2.25, z + 0.14, 1.62, 0.46, 0.1, '#08090c')
    drawQ([1024, 256], 1.5, 0.37, M(x, Y + 2.48, z + 0.08, Math.PI), (g, W, H) => dotMatrix(g, W, H, ['RING BUFFER · dmesg', '[51840.426295] gabbyd[1312]: write: -28 ENOSPC'], '#bfe6ff'), 'neon', 2.2)
    // tape: a ribbon from the ticker to the ground
    const pts = [V3(x - 0.05, Y + 1.5, z - 0.14), V3(x - 0.2, Y + 1.2, z - 0.45), V3(x - 0.35, Y + 0.5, z - 0.6), V3(x - 0.45, Y + 0.2, z - 0.95), V3(x - 0.1, Y + 0.18, z - 1.25), V3(x + 0.4, Y + 0.19, z - 1.0), V3(x + 0.55, Y + 0.2, z - 0.55)]
    const r = A.draw(2560, 80, (g, W, H) => {
      g.fillStyle = '#efe6cc'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#26201a'
      g.font = `700 56px ${FONT.type}`
      g.textBaseline = 'middle'
      g.fillText('[51840.426295] gabbyd[1312]: write -28 ENOSPC  ·  [51840.4263] EXT4-fs nvme0n1p2: no space left ·', 10, H / 2 + 2)
    })
    ribbon(pts, 0.14, r, 'sign')
  }
  // the /proc booth: a wall of pigeonholes, one per PID
  {
    const x = -3.0
    const z0 = -1.3
    B.box('lacquer', x, Y + 0.16, -0.86, 4.2, 3.2, 0.84, '#121319')
    B.box('metal', x, Y + 3.36, -0.95, 4.5, 0.16, 1.3, COL.brass)
    B.box('stone', x, Y + 3.52, -0.86, 3.2, 0.5, 0.9, COL.lime)
    // a canopy over the counter
    B.box('lacquer', x, Y + 3.05, z0 - 0.45, 4.3, 0.12, 0.9, '#1c1a24')
    for (const sx of [-2.1, 2.1]) B.box('metal', x + sx, Y + 0.16, z0 + 0.02, 0.12, 3.2, 0.12, COL.brass)
    // counter
    B.box('lacquer', x, Y + 1.0, z0 - 0.25, 4.0, 0.08, 0.55, '#2a1f17')
    B.box('metal', x, Y + 0.96, z0 - 0.52, 4.0, 0.12, 0.04, COL.brass)
    B.box('lacquer', x, Y + 0.16, z0 - 0.05, 4.0, 0.84, 0.1, '#171820')
    // pigeonhole grid: painted back + brass dividers
    const cols = 6
    const rows = 4
    const cw = 0.6
    const ch = 0.42
    const gx0 = x - (cols * cw) / 2
    const gy0 = Y + 1.2
    const PIDS = [1, 2, 17, 88, 311, 402, 512, 777, 903, 1024, 1144, 1203, 1298, 1312, 1438, 1555, 1701, 1800, 1902, 2001, 2048, 2101, 2240, 2300]
    drawQ([768, 384], cols * cw, rows * ch, M(x, gy0 + (rows * ch) / 2, z0 - 0.01, Math.PI), (g, W, H) => {
      const cwp = W / cols
      const chp = H / rows
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const pid = PIDS[j * cols + i]
          const px = i * cwp
          const py = j * chp
          const hot = pid === 1312
          const grd = g.createLinearGradient(0, py, 0, py + chp)
          grd.addColorStop(0, hot ? '#7a5418' : '#0d0c0b')
          grd.addColorStop(1, hot ? '#2a1a08' : '#1a1712')
          g.fillStyle = grd
          g.fillRect(px, py, cwp, chp)
          // papers in some slots
          if ((pid * 7) % 3 !== 0 || hot) {
            g.fillStyle = hot ? '#ffe9b8' : '#8f856d'
            g.fillRect(px + cwp * 0.18, py + chp * 0.32, cwp * 0.64, chp * 0.38)
          }
          // brass plate
          g.fillStyle = hot ? '#ffd774' : '#b8914c'
          g.fillRect(px + cwp * 0.2, py + chp * 0.72, cwp * 0.6, chp * 0.22)
          g.fillStyle = '#1b130a'
          g.font = `700 ${Math.round(chp * 0.19)}px ${FONT.cond}`
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(String(pid), px + cwp / 2, py + chp * 0.835)
        }
    }, 'sign')
    // dividers
    for (let i = 0; i <= cols; i++) B.box('metal', gx0 + i * cw, gy0, z0 - 0.16, 0.035, rows * ch, 0.32, COL.brass)
    for (let j = 0; j <= rows; j++) B.box('metal', x, gy0 + j * ch - 0.0175, z0 - 0.16, cols * cw, 0.035, 0.32, COL.brass)
    // 1312's slot glows; its folder sticks out with a red tag
    const idx = PIDS.indexOf(1312)
    const ci = idx % cols
    const rj = Math.floor(idx / cols)
    const sx = gx0 + (cols - 1 - ci) * cw + cw / 2
    const sy = gy0 + (rows - 1 - rj) * ch
    B.box('glow', sx, sy + ch - 0.06, z0 - 0.08, cw - 0.1, 0.025, 0.04, G(NEON.gold, 1.2))
    B.box('lacquer', sx, sy + 0.08, z0 - 0.28, 0.4, 0.05, 0.42, '#d9c79c', { rx: -0.15 })
    drawQ([256, 128], 0.36, 0.18, M(sx, sy + 0.05, z0 - 0.52, Math.PI, 0.3), (g, W, H) => {
      g.fillStyle = '#d8c69a'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#2a2116'
      g.font = `700 30px ${FONT.type}`
      g.textAlign = 'center'
      g.fillText('/proc/1312/fd/3', W / 2, 42)
      g.fillStyle = '#b3001b'
      g.font = `700 34px ${FONT.type}`
      g.fillText('→ diary.log', W / 2, 82)
      g.fillText('(deleted)', W / 2, 116)
    }, 'sign')
    B.box('glow', sx + 0.16, sy - 0.08, z0 - 0.5, 0.06, 0.2, 0.01, G(NEON.red, 3))
    L('#ffcf6b', 1.2, 1.0, [sx, sy + 0.25, z0 - 0.35])
    B.cyl('metal', sx, Y + 2.92, z0 - 0.75, 0.12, 0.08, 0.14, 10, COL.brass)
    B.cyl('glow', sx, Y + 2.9, z0 - 0.75, 0.07, 0.07, 0.03, 10, G('#ffd59a', 0.8))
    L('#ffe0b0', 0.6, 2.0, [-1.6, Y + 1.5, -2.5])
    // a gold shaft of light on 1312's slot
    lightShaft(sx, sy + ch * 0.5, z0 - 0.3)
    // the booth's neon
    neonQ('/proc', [512, 192], 1.9, 0.72, M(x, Y + 3.8, z0 - 0.12, Math.PI), { color: NEON.violet, mode: 'tube', fill: 0.85, core: '#f2edff' }, 3)
    plaqueQ([['READ-ONLY · OPEN ALL HOURS', '#cfc2f0']], [512, 64], 2.6, 0.24, M(x, Y + 3.12, z0 - 0.1, Math.PI), { bg: '#0c0b12', rule: null, sizes: [40] })
    L('#a796ff', 3, 2.0, [x, Y + 2.8, z0 - 0.15])
  }
  // the Signal Post pillar with a SIGHUP telegram
  {
    const x = -0.2
    const z = PZ - 0.2
    B.cyl('lacquer', x, Y + 0.16, z, 0.44, 0.5, 1.6, 20, '#1a2230')
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      B.box('metal', x + Math.cos(a) * 0.45, Y + 0.3, z + Math.sin(a) * 0.45, 0.04, 1.3, 0.04, COL.brass)
    }
    B.cyl('metal', x, Y + 1.76, z, 0.52, 0.52, 0.1, 20, COL.brass)
    B.cyl('lacquer', x, Y + 1.86, z, 0.0, 0.52, 0.5, 20, '#1a2230')
    B.sphere('glow', x, Y + 2.42, z, 0.08, G(NEON.gold, 1.4))
    B.box('lacquer', x, Y + 1.32, z - 0.47, 0.62, 0.07, 0.04, '#050505')
    plaqueQ([['SIGNAL POST', '#ffe3a0'], ['TELEGRAMS TO ANY PID', '#c8b58a']], [384, 96], 0.8, 0.2, M(x, Y + 1.56, z - 0.49, Math.PI), { bg: '#141a24', rule: null, sizes: [38, 22] })
    // the telegram, half out of the slot at a jaunty angle
    drawQ([360, 256], 0.8, 0.55, M(x + 0.08, Y + 1.12, z - 0.62, Math.PI, -0.32, 0.22), (g, W, H) => telegram(g, W, H), 'sign')
    L('#ffd59a', 1.1, 3.0, [x - 0.3, Y + 2.5, z - 2.0])
  }
  // Dee's stand: between the ticker and the booth, reading the wall
  const stand = { pos: [-2.7, Y + 0.16, -2.8], facing: 0.35 }

  // ============================================================ fd 3: the cable
  {
    const s = V3(SOCK.x + 0.59, SOCK.y - 0.35, GZF + 0.3)
    const a = V3(-8.0, Y + 4.6, -8.5)
    const b = PUL.clone().add(V3(0, 0.22, 0))
    const end = V3(18.0, 6.0, 52.6)
    B.tube('metal', [s, V3(-8.3, Y + 5.4, -12.5), a, V3(-7.6, Y + 3.6, -3.5), b], 0.035, COL.brass, 48, 6)
    B.tube('glow', [s.clone().add(V3(0, 0.035, 0)), V3(-8.3, Y + 5.435, -12.5), a.clone().add(V3(0, 0.035, 0)), V3(-7.6, Y + 3.635, -3.5), b.clone().add(V3(0, 0.035, 0))], 0.012, G(NEON.gold, 2.2), 48, 4)
    // the long run down to the inode yard, with a slight sag
    const pts = []
    const at = (t) => {
      const p = b.clone().lerp(end, t)
      p.y -= Math.sin(Math.PI * Math.pow(t, 1.4)) * 8
      return p
    }
    for (let i = 0; i <= 16; i++) pts.push(at(i / 16))
    B.tube('glow', pts, 0.1, G(NEON.gold, 1.5), 96, 8)
    // tag lanterns along the run: little brass cages with a glowing 'fd 3'
    const lan = A.draw(192, 96, (g, W, H) => {
      g.fillStyle = '#2a1c08'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#ffd27a'
      g.font = `700 60px ${FONT.deco}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('fd 3', W / 2, H / 2 + 3)
    })
    for (const t of [0.3, 0.55, 0.8]) {
      const p = at(t)
      B.cyl('metal', p.x, p.y - 0.12, p.z, 0.03, 0.03, 0.12, 6, COL.brass)
      B.box('glow', p.x, p.y - 1.05, p.z, 0.75, 0.9, 0.3, G('#ffb24a', 0.9))
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box('metal', p.x + sx * 0.4, p.y - 1.1, p.z + sz * 0.17, 0.06, 1.0, 0.06, COL.brass)
      B.box('metal', p.x, p.y - 0.18, p.z, 0.9, 0.08, 0.42, COL.brass)
      B.box('metal', p.x, p.y - 1.15, p.z, 0.9, 0.08, 0.42, COL.brass)
      quad(B, 'neon', lan, 0.7, 0.35, M(p.x, p.y - 0.62, p.z + 0.17), G('#ffffff', 1.8))
      L('#ffb24a', 6, 9, [p.x, p.y - 1.4, p.z + 0.6])
    }
    // the brass shackle where it meets the mooring post
    B.add('metal', new THREE.TorusGeometry(0.28, 0.07, 8, 20), COL.brass, M(end.x, end.y + 0.05, end.z, 0, Math.PI / 2))
    B.add('metal', new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI), COL.brass, M(end.x, end.y + 0.32, end.z, Math.PI / 2))
    B.cyl('metal', end.x, end.y - 0.05, end.z, 0.12, 0.12, 0.25, 10, COL.brass)
    // fd tags along the run
    drawQ([256, 96], 0.6, 0.22, M(-8.0, Y + 4.25, -8.6, 0.0), (g, W, H) => {
      g.fillStyle = '#c79c52'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#1b140a'
      g.font = `700 54px ${FONT.deco}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('fd 3', W / 2, H / 2 + 3)
    }, 'sign')
  }

  // ============================================================ THE BASIN (kernel)
  // dam-foot promenade and plazas (the streets between are the reflecting basin)
  B.box('pave', DCX, 0, 5.4, DW, 0.25, 10.8, COL.pave, { s: 1 / 6 })
  for (const [x, z] of [[-42, 9], [9, 7], [30, 9.2], [-30, 52], [36.5, 30]]) {
    B.box('metal', x, 0.25, z, 1.6, 0.06, 1.0, '#3a3836')
    steam.push({ pos: [x, 0.3, z], n: 22, rise: 9, size: 5, color: [0.3, 0.28, 0.4], rate: 0.07, spread: 1.4, jitter: 1.0 })
  }
  // VFS rotunda
  const VX = -25
  const VZ = 34
  {
    B.cyl('stone', VX, 0, VZ, 15.8, 16.2, 0.25, 64, COL.granite)
    B.cyl('pave', VX, 0.25, VZ, 15, 15.2, 0.2, 64, '#6e6a72', { s: 1 / 5 })
    // radial brass inlays
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      B.cbox('metal', VX + Math.cos(a) * 9, 0.46, VZ + Math.sin(a) * 9, 11, 0.02, 0.12, COL.brass, { ry: -a })
    }
    B.add('metal', new THREE.TorusGeometry(4.2, 0.07, 6, 64), COL.brass, M(VX, 0.47, VZ, 0, Math.PI / 2))
    // colonnade
    const n = 18
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      if (Math.abs(Math.sin(a) - 1) < 0.05) continue // an opening toward the front
      const cx = VX + Math.cos(a) * 13
      const cz = VZ + Math.sin(a) * 13
      B.box('stone', cx, 0.45, cz, 1.2, 0.5, 1.2, COL.lime)
      B.cyl('stone', cx, 0.95, cz, 0.42, 0.5, 8.2, 12, COL.lime)
      for (let f = 0; f < 3; f++) B.cyl('metal', cx, 2 + f * 3, cz, 0.52, 0.52, 0.1, 12, COL.brass)
      B.box('stone', cx, 9.15, cz, 1.2, 0.5, 1.2, COL.limeDark)
    }
    // a low violet uplight ring at the column bases so the colonnade silhouettes
    B.add('glow', new THREE.TorusGeometry(13, 0.06, 6, 128), G(NEON.violet, 2.4), M(VX, 0.72, VZ, 0, Math.PI / 2))
    for (let i = 0; i < n; i += 3) {
      const a = ((i + 1.5) / n) * Math.PI * 2
      const l = new THREE.SpotLight('#9d86ff', 260, 16, 0.55, 0.9, 2)
      l.position.set(VX + Math.cos(a) * 11.2, 0.8, VZ + Math.sin(a) * 11.2)
      l.target.position.set(VX + Math.cos(a) * 13.4, 9, VZ + Math.sin(a) * 13.4)
      lights.push(l, l.target)
    }
    // entablature ring
    const ring = new THREE.CylinderGeometry(14, 14, 1.4, 64, 1, true)
    B.add('stone', ring, COL.limeDark, M(VX, 10.35, VZ))
    B.add('stone', new THREE.CylinderGeometry(12.2, 12.2, 1.4, 64, 1, true), COL.limeDark, M(VX, 10.35, VZ))
    B.add('stone', new THREE.RingGeometry(12.2, 14.2, 64, 1), COL.limeDark, M(VX, 11.05, VZ, 0, -Math.PI / 2))
    B.add('glow', new THREE.TorusGeometry(14.05, 0.08, 6, 96), G(NEON.violet, 3.2), M(VX, 10.0, VZ, 0, Math.PI / 2))
    B.add('glow', new THREE.TorusGeometry(14.05, 0.06, 6, 96), G(NEON.violet, 2.2), M(VX, 10.8, VZ, 0, Math.PI / 2))
    // the root: a great leaning slash in black lacquer and chrome
    B.cyl('stone', VX, 0.45, VZ, 3.2, 3.5, 0.8, 32, COL.granite)
    B.cyl('metal', VX, 1.25, VZ, 2.9, 3.0, 0.12, 32, COL.brass)
    B.push(M(VX, 1.3, VZ, 0.25, 0, -0.42))
    B.box('lacquer', 0, 0, 0, 1.7, 15.5, 1.4, '#0c0c12')
    for (const sx of [-0.9, 0.9]) B.box('glow', sx, 0.2, 0.72, 0.09, 15.1, 0.09, G(NEON.violet, 4))
    B.box('metal', 0, 15.5, 0, 1.9, 0.25, 1.6, COL.chrome)
    B.pop()
    B.box('stone', VX, 0.45, VZ + 3.75, 2.9, 0.9, 0.9, COL.granite)
    plaqueQ([['/', '#e6dcff', FONT.deco], ['ROOT OF ALL PATHS', '#c4b6f2']], [384, 192], 2.6, 1.3, M(VX, 1.75, VZ + 4.35, 0, -0.5), { sizes: [96, 30], bg: '#0f0d18' }, 'neon')
    // signposts: path tags
    const tags = ['/etc', '/var/log', '/proc', '/dev', '/home', '/tmp']
    tags.forEach((tg, i) => {
      const a = (i / tags.length) * Math.PI * 2 + 0.35
      const px = VX + Math.cos(a) * 7.4
      const pz = VZ + Math.sin(a) * 7.4
      B.cyl('lacquer', px, 0.45, pz, 0.1, 0.13, 4.6, 8, '#18161f')
      B.cyl('metal', px, 5.05, pz, 0.0, 0.18, 0.45, 6, COL.brass)
      const ry = -a + Math.PI / 2
      B.push(M(px, 4.3, pz, ry))
      B.box('lacquer', 0, -0.38, 1.12, 0.1, 0.75, 2.4, '#100e16')
      B.box('metal', 0, 0.37, 1.12, 0.12, 0.05, 2.45, COL.brass)
      B.pop()
      const o = 1.12
      neonQ(tg, [384, 96], 2.25, 0.57, M(px + Math.cos(a) * o + Math.sin(a) * 0.06, 4.3, pz + Math.sin(a) * o - Math.cos(a) * 0.06, ry + Math.PI / 2), { color: '#b8a6ff', font: FONT.deco, fill: 0.72 }, 2.0)
      neonQ(tg, [384, 96], 2.25, 0.57, M(px + Math.cos(a) * o - Math.sin(a) * 0.06, 4.3, pz + Math.sin(a) * o + Math.cos(a) * 0.06, ry - Math.PI / 2), { color: '#b8a6ff', font: FONT.deco, fill: 0.72 }, 2.0)
    })
    // the name over the opening
    B.box('lacquer', VX, 11.1, VZ + 14.1, 9, 2.2, 0.3, COL.lacquer)
    neonQ('V F S', [512, 160], 6.2, 1.9, M(VX, 12.2, VZ + 14.3), { color: NEON.violet, mode: 'tube', fill: 0.9 }, 3)
    plaqueQ([['VIRTUAL FILE SYSTEM · ALL PATHS RESOLVED HERE', '#cbbcf7']], [1024, 64], 8.4, 0.5, M(VX, 9.65, VZ + 14.1), { bg: '#0d0b14', rule: null, sizes: [40] })
    L('#8f78ff', 70, 30, [VX, 6, VZ])
    L('#8f78ff', 40, 22, [VX + 6, 9, VZ + 12])
  }
  // ----------------------------------------------- the Inode Yard
  const IY = { x0: 2, x1: 35, z0: 18, z1: 61 }
  const DEL = { x: 18, z: 52.5 }
  {
    B.box('pave', (IY.x0 + IY.x1) / 2, 0, (IY.z0 + IY.z1) / 2, IY.x1 - IY.x0, 0.3, IY.z1 - IY.z0, '#4c4848', { s: 1 / 6 })
    // low fence with brass posts
    for (let x = IY.x0 + 0.4; x <= IY.x1; x += 2.2) {
      B.box('lacquer', x, 0.3, IY.z1 - 0.3, 0.1, 1.0, 0.1, '#16161b')
      B.sphere('metal', x, 1.35, IY.z1 - 0.3, 0.08, COL.brass)
    }
    B.box('metal', (IY.x0 + IY.x1) / 2, 1.05, IY.z1 - 0.3, IY.x1 - IY.x0, 0.05, 0.05, COL.brass)
    // gate arch on the VFS side
    B.push(M(IY.x0 - 0.2, 0.3, 39, -Math.PI / 2))
    for (const sx of [-2.6, 2.6]) {
      B.box('stone', sx, 0, 0, 1.0, 6.2, 1.0, COL.lime)
      B.cyl('metal', sx, 6.2, 0, 0.0, 0.6, 1.2, 4, COL.brass, { ry: Math.PI / 4 })
    }
    B.box('lacquer', 0, 5.0, 0, 5.2, 1.4, 0.4, COL.lacquer)
    sunburst(0, 5.7, 0.25, 1.4, 0, 9, NEON.violet, 2.2)
    B.pop()
    neonQ('INODE YARD', [512, 96], 4.6, 0.86, M(IY.x0 - 0.45, 5.7, 39, -Math.PI / 2), { color: NEON.violet, font: FONT.deco, mode: 'tube', fill: 0.75 }, 3)
    neonQ('INODE YARD', [512, 96], 4.6, 0.86, M(IY.x0 + 0.05, 5.7, 39, Math.PI / 2), { color: NEON.violet, font: FONT.deco, mode: 'tube', fill: 0.75 }, 3)
    const names = ['passwd', 'hosts', 'fstab', 'motd', 'gabbyd.conf', 'syslog', 'auth.log', 'resolv.conf', 'crontab', 'diary.log.1.gz', '.bashrc', 'diary.log']
    const tints = ['#c7bfae', '#aeb8ad', '#b9b2c2', '#c9b9a4', '#a9b3bd', '#bdb7a6']
    let k = 0
    for (const z of [24, 33, 42, 52.5])
      for (const x of [8, 18, 28]) {
        const del = x === DEL.x && z === DEL.z
        const nm = del ? 'diary.log' : names[k % 11]
        const ino = del ? 36115 : 36100 + Math.floor(R() * 900)
        const links = del ? 0 : nm === 'passwd' || nm === 'hosts' ? 2 : 1
        inodeHouse(x, 0.3, z, { name: nm, ino, links, del, tint: tints[k % tints.length], seed: k })
        k++
      }
    for (const [lx, lz] of [[13, 29], [23, 29], [13, 38], [23, 38], [13, 47.5], [23, 47.5], [3.5, 58], [33.5, 44]]) lamp(lx, 0.3, lz, { k: 1.6, light: false })
    for (const [lx, lz] of [[13, 38.5], [23, 29.5], [13, 48], [33.5, 44.5], [3.5, 58.5], [23, 48]]) L('#ffbf80', 26, 16, [lx, 4.0, lz])
  }
  function inodeHouse(x, y, z, { name, ino, links, del, tint, seed }) {
    const r = rng(seed * 31 + 5)
    const w = 6
    const d = 5.4
    const h = 3.6
    const fz = z + d / 2
    // the deleted house keeps its shape, but ghosted: faded, stripped, dark inside
    const body = del ? '#4a4044' : tint
    const trim = del ? '#3a3135' : COL.limeDark
    B.box('stone', x, y, z, w, h, d, body)
    B.box('stone', x, y + h, z, w + 0.3, 0.3, d + 0.3, trim)
    // stepped front parapet
    B.box('stone', x, y + h + 0.3, fz - 0.2, 3.2, 0.7, 0.4, trim)
    B.box('stone', x, y + h + 1.0, fz - 0.2, 1.6, 0.5, 0.4, trim)
    // fluted pilaster pair at the corners
    for (const sx of [-1, 1]) {
      B.box('stone', x + sx * (w / 2 - 0.2), y, fz + 0.05, 0.5, h + 0.2, 0.16, trim)
      for (const k of [-0.12, 0.12]) B.box('stone', x + sx * (w / 2 - 0.2) + k, y + 0.2, fz + 0.14, 0.07, h - 0.3, 0.04, body)
    }
    // stepped deco door surround
    const dx = x - 1.2
    B.box('stone', dx, y, fz + 0.03, 1.55, 2.75, 0.08, trim)
    B.box('stone', dx, y + 2.75, fz + 0.03, 1.15, 0.22, 0.08, trim)
    B.box('stone', dx, y + 2.97, fz + 0.03, 0.6, 0.16, 0.08, trim)
    if (del) {
      // door hanging ajar on a black interior
      B.box('lacquer', dx, y, fz + 0.08, 1.15, 2.3, 0.04, '#000000')
      B.push(M(dx - 0.575, y, fz + 0.1, -1.05))
      B.box('lacquer', 0.56, 0.02, 0, 1.1, 2.25, 0.06, '#3a2a22')
      B.box('lacquer', 0.56, 1.25, 0.035, 0.7, 0.8, 0.01, '#1a1416')
      B.pop()
      B.box('lacquer', dx, y + 2.3, fz + 0.09, 1.0, 0.3, 0.03, '#050405')
      B.box('metal', dx, y + 2.3, fz + 0.11, 1.35, 0.1, 0.1, COL.brass)
    } else {
      B.box('lacquer', dx, y, fz + 0.08, 1.15, 2.3, 0.06, '#2a1d14')
      B.box('metal', dx, y + 2.3, fz + 0.11, 1.35, 0.1, 0.1, COL.brass)
      B.box('glow', dx, y + 2.42, fz + 0.1, 1.0, 0.3, 0.03, G('#ffc98a', 1.2))
      B.sphere('metal', dx + 0.42, y + 1.1, fz + 0.13, 0.05, COL.brass)
    }
    // porthole window
    B.cyl('metal', x + 1.4, y + 1.6, fz, 0.62, 0.62, 0.12, 20, COL.brass, { rx: Math.PI / 2 })
    if (del) {
      // glass broken out: a black hole with shards left in the rim
      B.cyl('lacquer', x + 1.4, y + 1.6, fz + 0.03, 0.5, 0.5, 0.08, 20, '#000000', { rx: Math.PI / 2 })
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + r()
        const len = 0.18 + r() * 0.16
        B.cbox('lacquer', x + 1.4 + Math.cos(a) * (0.5 - len / 2), y + 1.6 + Math.sin(a) * (0.5 - len / 2), fz + 0.09, 0.05 + r() * 0.08, len, 0.01, '#5d6470', { rz: a + Math.PI / 2 + (r() - 0.5) * 0.6 })
      }
    } else {
      const warm = ['#ffb466', '#ffc98a', '#ff9e4a', '#ffd9a8'][Math.floor(r() * 4)]
      B.cyl('glow', x + 1.4, y + 1.6, fz + 0.03, 0.5, 0.5, 0.08, 20, G(warm, 0.6 + r() * 0.8), { rx: Math.PI / 2 })
      B.box('lacquer', x + 1.4, y + 1.1, fz + 0.1, 0.05, 1.0, 0.03, '#2a2116')
      B.box('lacquer', x + 1.4, y + 1.58, fz + 0.1, 1.0, 0.05, 0.03, '#2a2116')
    }
    // the plate: inode number and link count
    if (del) {
      neonQ(`INODE ${ino}`, [384, 96], 1.9, 0.48, M(x + 0.5, y + h - 0.45, fz + 0.12), { color: NEON.red, font: FONT.cond, fill: 0.74, key: 'neonAlarm' }, 2.6)
      neonQ('LINKS 0', [384, 128], 2.2, 0.72, M(x, y + h + 1.3, fz + 0.06), { color: NEON.red, mode: 'tube', fill: 0.8, key: 'neonAlarm' }, 3.2)
      B.box('lacquer', x, y + h + 0.95, fz - 0.1, 2.6, 0.9, 0.12, '#09090b')
      // red neon outline: deleted, but still standing
      const e = 0.06
      const ol = (bx, by, bz, bw, bh, bd) => B.box('alarm', bx, by, bz, bw, bh, bd, G(NEON.red, 3.2))
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) ol(x + (sx * w) / 2, y, z + (sz * d) / 2, e, h + 0.3, e)
      for (const sz of [-1, 1]) ol(x, y + h + 0.3, z + (sz * d) / 2, w, e, e)
      for (const sx of [-1, 1]) ol(x + (sx * w) / 2, y + h + 0.3, z, e, e, d)
      for (const sz of [-1, 1]) ol(x, y + 0.02, z + (sz * d) / 2, w, e, e)
      // a hanging sign: (deleted)
      for (const sx of [-1, 1]) B.box('metal', x + sx * 1.1, y + h + 1.6, fz + 0.8, 0.03, 1.1, 0.03, COL.chrome)
      B.box('metal', x, y + h + 2.7, fz + 0.8, 2.6, 0.06, 0.06, COL.chrome)
      neonQ('(deleted)', [512, 128], 2.4, 0.6, M(x, y + h + 1.75, fz + 0.82, 0, 0, 0.06), { color: NEON.red, font: FONT.script, fill: 0.8, key: 'neonAlarm' }, 3)
      // the mooring post on the roof: where fd 3 holds it up
      B.cyl('metal', x, y + h + 0.3, z - 0.4, 0.07, 0.09, 2.0, 8, COL.brass)
      // the eviction notice, pasted between door and porthole
      drawQ([256, 352], 0.72, 0.99, M(x + 0.08, y + 1.45, fz + 0.06, 0, 0, -0.04), (g, W, H) => {
        g.fillStyle = '#e9dcbc'
        g.fillRect(0, 0, W, H)
        g.strokeStyle = '#2a2116'
        g.lineWidth = 4
        g.strokeRect(8, 8, W - 16, H - 16)
        g.fillStyle = '#2a2116'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `700 44px ${FONT.deco}`
        g.fillText('NOTICE', W / 2, 46)
        g.font = `700 24px ${FONT.cond}`
        g.fillText('THIS INODE IS', W / 2, 96)
        g.fillText('UNLINKED', W / 2, 124)
        g.font = `600 20px ${FONT.cond}`
        g.fillText('to be reclaimed on', W / 2, 162)
        g.fillText('LAST CLOSE', W / 2, 186)
        g.fillStyle = '#b3001b'
        g.font = `700 30px ${FONT.type}`
        g.fillText('still open:', W / 2, 232)
        g.fillText('PID 1312', W / 2, 266)
        g.fillText('fd 3', W / 2, 298)
        g.fillStyle = 'rgba(80,60,40,0.25)'
        g.fillRect(0, H - 40, W, 40)
      }, 'sign')
      drawQ([384, 128], 1.1, 0.36, M(x + 1.4, y + 0.55, fz + 0.06), (g, W, H) => {
        g.fillStyle = '#efe4c8'
        g.fillRect(0, 0, W, H)
        g.fillStyle = '#2a2116'
        g.font = `700 52px ${FONT.type}`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText('diary.log', W / 2, H / 2)
        g.strokeStyle = '#c4001d'
        g.lineWidth = 8
        g.beginPath()
        g.moveTo(16, H / 2 + 4)
        g.lineTo(W - 16, H / 2 - 4)
        g.stroke()
      }, 'sign')
      L('#ff2a40', 18, 12, [x - 0.4, y + h + 2.6, fz + 3.2])
      // a cold raking key: the ghost reads pale against the warm yard
      {
        const k = new THREE.SpotLight('#b4c8ff', 260, 22, 0.5, 0.8, 2)
        k.position.set(x - 7, y + 8, fz + 6)
        k.target.position.set(x, y + 1.6, fz)
        lights.push(k, k.target)
      }
      streak(x, 0.32, fz + 0.6, NEON.red, 2.4, 2.2, 16)
    } else {
      // enamel plate: white with dark lettering, so it reads at a distance
      plaqueQ([[`INODE ${ino}`, '#14182a'], [`LINKS ${links}`, '#1f3a7a']], [448, 192], 2.0, 0.86, M(x + 0.55, y + h - 0.55, fz + 0.12), { sizes: [74, 56], bg: '#ece5d2', rule: '#1f3a7a' })
      drawQ([384, 96], 1.2, 0.3, M(x + 1.4, y + 0.55, fz + 0.06), (g, W, H) => {
        g.fillStyle = '#e8dcc0'
        g.fillRect(0, 0, W, H)
        g.fillStyle = '#2a2116'
        fit(g, name, W * 0.9, 56, FONT.type, 700)
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(name, W / 2, H / 2 + 2)
      }, 'sign')
      B.box('glow', x + 0.55, y + h - 0.02, fz + 0.3, 1.8, 0.05, 0.05, G('#ffd59a', 2.2))
    }
  }
  // ----------------------------------------------- Task Hall power station + scheduler clock
  {
    const hx0 = -78
    const hx1 = -51
    const hz0 = 14
    const hz1 = 52
    const hcx = (hx0 + hx1) / 2
    const hcz = (hz0 + hz1) / 2
    B.box('pave', hcx + 1, 0, hcz + 3, hx1 - hx0 + 6, 0.3, hz1 - hz0 + 12, '#5f5b5c', { s: 1 / 6 })
    B.box('stone', hcx, 0.3, hcz, hx1 - hx0, 20, hz1 - hz0, '#4b4648')
    B.box('stone', hcx, 20.3, hcz, hx1 - hx0 + 0.8, 0.8, hz1 - hz0 + 0.8, '#3a3638')
    B.box('stone', hcx, 21.1, hcz, 18, 5, hz1 - hz0 - 8, '#4b4648')
    B.box('stone', hcx, 26.1, hcz, 19, 0.6, hz1 - hz0 - 7, '#3a3638')
    B.box('stone', hcx, 26.7, hcz, 10, 3, hz1 - hz0 - 16, '#4b4648')
    // tall glazing between fins: front (+z) and side (+x)
    const strip = (cx, cz, ry, n, span) => {
      B.push(M(cx, 0.3, cz, ry))
      for (let i = 0; i < n; i++) {
        const u = -span / 2 + (span * (i + 0.5)) / n
        B.box('glow', u, 2.2, 0.02, span / n - 1.4, 15, 0.1, G('#8c7dff', 0.75 + 0.25 * Math.sin(i * 1.7)))
        for (let y = 3.6; y < 17; y += 1.6) B.box('lacquer', u, y, 0.1, span / n - 1.4, 0.1, 0.08, '#0d0c12')
        B.box('lacquer', u, 2.2, 0.1, 0.08, 15, 0.08, '#0d0c12')
        B.box('stone', u - span / n / 2, 0, 0.35, 1.0, 20.8, 0.7, '#5a5456')
      }
      B.box('stone', span / 2, 0, 0.35, 1.0, 20.8, 0.7, '#5a5456')
      B.pop()
    }
    strip(hcx, hz1, 0, 6, hx1 - hx0 - 4)
    strip(hx1, hcz, Math.PI / 2, 9, hz1 - hz0 - 4)
    // stacks
    for (const sz of [22, 33, 44]) {
      const sx = -71
      B.cyl('stone', sx, 26, sz, 2.2, 2.6, 34, 24, '#4d4849')
      for (const y of [34, 44, 54]) B.cyl('metal', sx, y, sz, 2.4, 2.4, 0.5, 24, COL.brass)
      B.cyl('stone', sx, 60, sz, 2.5, 2.3, 1.0, 24, '#2c292b')
      B.sphere('glow', sx + 2.3, 59.5, sz, 0.25, G(NEON.amber, 5))
      steam.push({ pos: [sx, 61, sz], n: 26, rise: 26, size: 9, color: [0.32, 0.3, 0.42], rate: 0.05, spread: 2.2, jitter: 1.2 })
    }
    // sign: TASK HALL
    const tz = hcz - 9
    B.box('lacquer', hx1 + 0.5, 16.2, tz, 0.4, 3, 16, COL.lacquer)
    neonQ('TASK HALL', [1024, 192], 14, 2.6, M(hx1 + 0.75, 17.7, tz, Math.PI / 2), { color: NEON.violet, mode: 'tube', fill: 0.8 }, 2.6)
    plaqueQ([['ALL RUNNABLE TASKS · QUEUE HERE', '#cbbcf7']], [1024, 64], 12, 0.7, M(hx1 + 0.75, 15.2, tz, Math.PI / 2), { bg: '#0d0b14', rule: null, sizes: [42] })
    L('#8c7dff', 60, 26, [hx1 + 5, 8, hcz])
    L('#8c7dff', 40, 22, [hcx, 8, hz1 + 5])
    // the scheduler clock tower
    const cx = -53
    const cz = 57
    B.box('stone', cx, 0.3, cz, 8, 36, 8, '#5a5456')
    for (const sx of [-4, 4]) for (const sz of [-4, 4]) B.box('stone', cx + sx, 0.3, cz + sz, 1.2, 37.2, 1.2, '#6b6466')
    B.box('stone', cx, 36.3, cz, 9, 0.8, 9, '#3a3638')
    B.box('stone', cx, 37.1, cz, 6, 4, 6, '#5a5456')
    B.box('stone', cx, 41.1, cz, 4, 2.5, 4, '#4b4648')
    B.cyl('metal', cx, 43.6, cz, 0.05, 0.6, 8, 8, COL.chrome)
    B.sphere('glow', cx, 51.7, cz, 0.3, G(NEON.amber, 6))
    for (const [fx, fz, ry] of [[cx, cz + 4.08, 0], [cx + 4.08, cz, Math.PI / 2]]) {
      B.add('metal', new THREE.TorusGeometry(3.1, 0.18, 8, 48), COL.brass, M(fx, 29, fz, ry))
      drawQ([512, 512], 6.0, 6.0, M(fx + (ry ? 0.03 : 0), 29, fz + (ry ? 0 : 0.03), ry), (g, W, H) => clockFace(g, W, H, 'SCHED', 0, '#f3ead2'), 'neon', 1.25)
    }
    B.box('lacquer', cx, 18, cz + 4.3, 2.4, 10, 0.3, COL.lacquer)
    'SCHED'.split('').forEach((ch, i) => neonQ(ch, [128, 128], 1.6, 1.6, M(cx, 26.0 - i * 1.85, cz + 4.5), { color: NEON.violet, mode: 'tube', fill: 0.85 }, 3))
    anim.clocks = [
      { pos: V3(cx, 29, cz + 4.25), ry: 0 },
      { pos: V3(cx + 4.25, 29, cz), ry: Math.PI / 2 },
    ]
    // searchlights on the roof
    anim.beams = [{ pos: V3(-60, 29.7, 46), base: -1.2, sweep: 0.5, sp: 0.17, tilt: 1.12, ph: 2.1 }]
    for (const b of anim.beams) {
      B.cyl('metal', b.pos.x, b.pos.y - 1.2, b.pos.z, 0.9, 1.1, 1.2, 16, COL.chrome)
    }
  }

  // ============================================================ THE HARBOUR (hardware)
  {
    // quay
    B.box('stone', 40, -2, 36, 8, 3.4, 102, '#4a4748')
    B.box('pave', 40, 1.4, 36, 8, 0.15, 102, '#6a6662', { s: 1 / 6 })
    B.box('stone', 43.9, 1.4, 36, 0.3, 0.4, 102, '#7a756e')
    for (let z = -12; z <= 84; z += 6) {
      B.cyl('lacquer', 43.2, 1.55, z, 0.22, 0.28, 0.55, 10, '#141418')
      B.cyl('lacquer', 43.2, 2.1, z, 0.32, 0.22, 0.14, 10, '#141418')
    }
    // the gap between the basin and the quay is a dock road: the reflecting basin again
    // lamps along the quay
    for (const z of [-6, 14, 34, 54, 74]) {
      lamp(37.0, 1.55, z, { k: 1.6, light: z === 34 || z === 74 })
    }
    // nvme0
    liner({ x: 56, z: 22, len: 66, beam: 11.5, name: 'nvme0', funnels: 3, ry: 0 })
    // eth0: a smaller packet steamer at anchor
    liner({ x: 74, z: 8, len: 30, beam: 6.5, name: 'eth0', funnels: 1, ry: 0.25, small: true })
    // a mooring dolphin off nvme0's starboard bow, its lamp on the draught marks
    {
      const dx = 67
      const dz = 45
      B.cyl('stone', dx, -1.5, dz, 1.3, 1.5, 3.6, 12, '#3c3a3c')
      B.cyl('stone', dx, 2.1, dz, 1.45, 1.45, 0.3, 12, '#2a292c')
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        B.cyl('lacquer', dx + Math.cos(a) * 1.25, -1.5, dz + Math.sin(a) * 1.25, 0.16, 0.16, 4.0, 8, '#1d1a18')
      }
      B.cyl('lacquer', dx, 2.4, dz, 0.08, 0.1, 2.4, 8, '#16161a')
      B.cyl('metal', dx - 0.2, 4.6, dz - 0.2, 0.3, 0.2, 0.45, 12, COL.brass, { rx: 1.2, ry: -2.3 })
      B.cyl('lacquer', dx + 0.9, 2.4, dz, 0.22, 0.26, 0.5, 10, '#141418')
      const f = new THREE.SpotLight('#ffe2b8', 420, 30, 0.36, 0.7, 2)
      f.position.set(dx - 0.5, 4.6, dz - 0.5)
      f.target.position.set(62, 2.2, 40)
      lights.push(f, f.target)
      L('#ffd9a0', 6, 6, [dx, 3.6, dz + 1.2])
    }
    // gantry crane over the liner
    {
      const z = 30
      for (const sx of [37.4, 47.4]) for (const sz of [-2.5, 2.5]) B.box('metal', sx, 1.55, z + sz, 0.5, 22, 0.5, '#2a2c33')
      B.box('metal', 46, 23.5, z, 26, 1.4, 1.6, '#2a2c33')
      for (let i = 0; i < 12; i++) B.cbox('metal', 35 + i * 2.1, 24.2, z + 0.85, 0.12, 1.9, 0.12, '#3a3d46', { rz: i % 2 ? 0.8 : -0.8 })
      B.box('lacquer', 55, 21.8, z, 2.4, 1.7, 2.4, '#1c1d22')
      B.box('glow', 55, 22.3, z + 1.22, 1.6, 0.6, 0.02, G('#ffcf8a', 1.5))
      B.cyl('metal', 55, 13, z, 0.03, 0.03, 8.8, 4, '#888')
      B.sphere('glow', 59, 24.9, z, 0.2, G(NEON.amber, 6))
    }
    // the interrupt exchange: a lattice mast
    {
      const x = 40
      const z = 9
      const H = 26
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        B.push(M(x, 1.55, z))
        B.add('metal', new THREE.CylinderGeometry(0.1, 0.14, H, 6), '#2d3038', M(sx * 0.9, H / 2, sz * 0.9, 0, sz * 0.05, -sx * 0.05))
        B.pop()
      }
      for (let y = 2; y < H; y += 2.2) {
        const s = 1.9 * (1 - (y / H) * 0.85)
        B.cbox('metal', x, 1.55 + y, z + s / 2 + 0.05, s, 0.08, 0.08, '#2d3038')
        B.cbox('metal', x, 1.55 + y, z - s / 2 - 0.05, s, 0.08, 0.08, '#2d3038')
        B.cbox('metal', x + s / 2 + 0.05, 1.55 + y, z, 0.08, 0.08, s, '#2d3038')
        B.cbox('metal', x - s / 2 - 0.05, 1.55 + y, z, 0.08, 0.08, s, '#2d3038')
      }
      B.box('stone', x, 1.55, z, 4.4, 3.4, 4.4, '#3c3b42')
      for (const k of [-1.1, 0, 1.1]) B.box('glow', x + k, 2.1, z + 2.22, 0.6, 0.9, 0.03, G('#a8ffe0', 0.5))
      neonQ('IRQ', [256, 128], 2.4, 1.2, M(x, 6.4, z + 2.3), { color: NEON.mint, mode: 'tube', fill: 0.85 }, 3)
      B.box('lacquer', x, 5.5, z + 2.25, 2.6, 1.8, 0.1, COL.lacquer)
      plaqueQ([['INTERRUPT EXCHANGE', '#bfffe6']], [512, 64], 3.6, 0.45, M(x, 3.95, z + 2.24), { bg: '#0b1412', rule: null, sizes: [40] })
      anim.irq = [V3(x, 1.55 + H + 0.3, z), V3(x + 0.6, 1.55 + H * 0.66, z + 0.7), V3(x - 0.7, 1.55 + H * 0.4, z - 0.7)]
      L('#86ffcf', 30, 18, [x, 5, z + 4])
    }
    // the boot lighthouse on the breakwater
    {
      const x = 80
      const z = -8
      B.add('stone', new THREE.DodecahedronGeometry(6, 0), '#24252b', M(x, -1.5, z, 0.3, 0, 0, 1.2, 0.45, 1.2))
      B.cyl('stone', x, 1, z, 2.2, 2.8, 2.6, 24, '#5a5759')
      B.cyl('stone', x, 3.6, z, 1.5, 2.1, 18, 24, '#d9d2c4')
      for (const y of [7, 12, 17]) B.cyl('stone', x, 3.6 + y - 1, z, 2.06 - (y / 18) * 0.6, 2.1 - (y / 18) * 0.6, 1.2, 24, '#22232a')
      B.cyl('metal', x, 21.6, z, 2.2, 2.2, 0.3, 24, '#2a2c33')
      B.cyl('glow', x, 21.9, z, 1.0, 1.0, 2.0, 16, G('#fff3d8', 5))
      B.cyl('metal', x, 23.9, z, 0.1, 1.5, 1.4, 16, '#2a2c33')
      plaqueQ([['BOOT LIGHT', '#f2e8cf']], [384, 64], 2.6, 0.43, M(x, 3.0, z + 2.58), { bg: '#16171c', rule: null, sizes: [44] })
      anim.lighthouse = V3(x, 22.9, z)
    }
    L('#ffd9a0', 80, 34, [47, 13, 34])
    L('#ffd9a0', 40, 26, [50, 9, 60])
    L('#ffe6c0', 70, 30, [56, 18, 14])
    L('#ffd2a0', 90, 34, [45.5, 8, 36])
    L('#ffd2a0', 50, 24, [47, 5, 54])
    L('#bfe0ff', 40, 24, [46, 9, 50])
    L('#86ffcf', 30, 20, [66, 6, 64])
  }
  function liner({ x, z, len, beam, name, funnels, ry, small = false }) {
    B.push(M(x, 0, z, ry))
    const L2 = len / 2
    const b2 = beam / 2
    const sh = new THREE.Shape()
    sh.moveTo(-b2, L2 * 0.62)
    sh.quadraticCurveTo(-b2 * 0.9, L2 * 0.95, 0, L2 * 1.0)
    sh.quadraticCurveTo(b2 * 0.9, L2 * 0.95, b2, L2 * 0.62)
    sh.lineTo(b2, -L2 * 0.82)
    sh.quadraticCurveTo(b2, -L2, 0, -L2)
    sh.quadraticCurveTo(-b2, -L2, -b2, -L2 * 0.82)
    sh.closePath()
    const free = small ? 3.6 : 5.8 // she sits deep: she's full
    const hull = new THREE.ExtrudeGeometry(sh, { depth: free + 3, bevelEnabled: false, curveSegments: 10 })
    hull.rotateX(-Math.PI / 2)
    hull.rotateY(Math.PI) // bow (shape +y) ends up at +z
    hull.translate(0, -3, 0)
    // a raked stem: the bow leans forward as it rises
    const rake = (g) => {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const zz = p.getZ(i)
        const f = Math.max(0, (zz - L2 * 0.45) / (L2 * 0.55))
        p.setZ(i, zz + f * f * (p.getY(i) + 3) * 0.32)
        p.setX(i, p.getX(i) * (1 + f * (p.getY(i) + 3) * 0.012))
      }
      g.computeVertexNormals()
    }
    rake(hull)
    B.add('stone', hull, '#2e3650')
    // hull plating seams
    for (const yy of [1.4, 2.9, 4.4]) for (const sx of [-1, 1]) B.box('lacquer', sx * (b2 + 0.02), yy, -L2 * 0.1, 0.04, 0.06, len * 0.74, '#0b0d14')
    // boot-top: a brass line at the waterline (just above: she sits deep)
    const band = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false, curveSegments: 10 })
    band.rotateX(-Math.PI / 2)
    band.scale(1.012, 1, 1.006)
    band.rotateY(Math.PI)
    band.translate(0, 0.12, 0)
    rake(band)
    B.add('metal', band, COL.brass)
    // deck
    B.box('pave', 0, free - 0.02, -L2 * 0.05, beam - 0.4, 0.04, len * 0.8, '#6f5a43', { s: 1 / 3 })
    // superstructure: stepped, rounded forward
    const decks = small ? [[beam * 0.7, len * 0.32, 2.4]] : [[beam * 0.88, len * 0.58, 2.6], [beam * 0.78, len * 0.48, 2.5], [beam * 0.62, len * 0.34, 2.4], [beam * 0.42, len * 0.16, 2.2]]
    let dy = free
    decks.forEach(([w, l, h], i) => {
      const zc = -len * 0.06 + i * 1.2
      B.box('stone', 0, dy, zc, w, h, l, COL.cream)
      B.cyl('stone', 0, dy, zc + l / 2, w / 2, w / 2, h, 24, COL.cream, { thetaStart: -Math.PI / 2, thetaLength: Math.PI })
      // window rows
      for (const sx of [-1, 1]) B.box('glow', (sx * w) / 2 + sx * 0.01, dy + h * 0.38, zc, 0.03, h * 0.32, l * 0.92, G('#ffcb88', small ? 0.7 : 0.85))
      B.cyl('glow', 0, dy + h * 0.38, zc + l / 2 + 0.01, w / 2 + 0.01, w / 2 + 0.01, h * 0.32, 24, G('#ffcb88', 1.3), { thetaStart: -Math.PI / 2, thetaLength: Math.PI, open: true })
      B.box('stone', 0, dy + h, zc, w + 0.5, 0.18, l + 0.6, '#c8bfae')
      dy += h + 0.18
    })
    // bridge windows forward
    // funnels: cream with black tops, raked aft
    for (let i = 0; i < funnels; i++) {
      const fz = (small ? -1 : 6) - i * (len * 0.14)
      B.push(M(0, dy - 0.2, fz, 0, -0.12))
      B.cyl('stone', 0, 0, 0, small ? 1.0 : 1.6, small ? 1.1 : 1.8, small ? 5 : 8.5, 20, COL.cream, { sx: 1, sz: 1.35 })
      B.cyl('lacquer', 0, small ? 5 : 8.5, 0, small ? 1.0 : 1.62, small ? 1.0 : 1.62, small ? 1.0 : 1.6, 20, '#0b0b0e', { sz: 1.35 })
      B.cyl('metal', 0, small ? 4.2 : 7.0, 0, small ? 1.04 : 1.66, small ? 1.04 : 1.66, 0.3, 20, COL.brass, { sz: 1.35 })
      B.pop()
      if (!small) steam.push({ pos: [x + 0, dy + 10, z + fz - 1.2], n: 10, rise: 9, size: 5, color: [0.3, 0.28, 0.33], rate: 0.08, spread: 1.6, jitter: 0.8 })
    }
    // masts and string lights
    const mF = V3(0, free, L2 * 0.78)
    const mA = V3(0, free, -L2 * 0.8)
    const mh = small ? 10 : 18
    for (const m of [mF, mA]) B.cyl('lacquer', m.x, m.y, m.z, 0.08, 0.14, mh, 8, '#1a1a1e')
    const top = (m) => V3(m.x, m.y + mh, m.z)
    const string = (a, b, n, sag) => {
      for (let i = 1; i < n; i++) {
        const t = i / n
        const p = a.clone().lerp(b, t)
        p.y -= Math.sin(t * Math.PI) * sag
        B.sphere('glow', p.x, p.y, p.z, small ? 0.09 : 0.12, G(small ? NEON.mint : '#ffe3b0', 4), 6)
      }
    }
    string(top(mF), V3(0, free + 0.4, L2 * 0.99), small ? 8 : 14, 0.6)
    string(top(mF), top(mA), small ? 14 : 30, 2.5)
    string(top(mA), V3(0, free + 0.4, -L2 * 0.98), small ? 8 : 14, 0.6)
    // portholes along the hull
    for (const sx of [-1, 1])
      for (let i = 0; i < (small ? 10 : 26); i++) {
        const pz = -L2 * 0.75 + i * ((len * 1.3) / (small ? 10 : 26))
        if (pz > L2 * 0.55) break
        B.cyl('glow', sx * (b2 + 0.02), free - 1.4, pz, 0.16, 0.16, 0.05, 8, G('#ffcf90', R() < 0.6 ? 1.6 : 0.2), { rz: Math.PI / 2 })
      }
    const toW = (lx, ly, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), ly, z - lx * Math.sin(ry) + lz * Math.cos(ry)]
    if (small) {
      // the packet steamer's name in mint neon on a board atop the bridge, both sides
      const by = free + 2.4 + 0.18
      B.box('lacquer', 0, by, -1.8, 0.2, 1.3, 4.6, COL.lacquer)
      B.box('metal', 0, by + 1.3, -1.8, 0.3, 0.08, 4.8, COL.chrome)
      for (const sx of [-1, 1]) neonQ('eth0', [384, 128], 4.0, 1.25, M(sx * 0.12, by + 0.66, -1.8, (sx * Math.PI) / 2), { color: NEON.mint, mode: 'tube', fill: 0.85 }, 2.2)
      B.box('lacquer', 0, by, 2.95, 3.4, 1.3, 0.2, COL.lacquer)
      neonQ('eth0', [384, 128], 3.0, 1.0, M(0, by + 0.66, 3.07), { color: NEON.mint, mode: 'tube', fill: 0.85 }, 2.2)
      // deck lamps along the rails
      for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) B.sphere('glow', sx * (b2 - 0.25), free + 0.9, -L2 * 0.7 + i * (len * 0.2), 0.09, G('#ffe3b0', 3.5), 6)
      for (const sx of [-1, 1]) B.box('metal', sx * (b2 - 0.25), free + 0.85, -L2 * 0.1, 0.04, 0.04, len * 0.8, COL.chrome)
      // running lights
      B.sphere('glow', 0, free + 2.4 + 0.18 + 1.9, -1.8, 0.16, G(NEON.mint, 6), 8)
      B.sphere('glow', b2 - 0.1, free + 2.0, 2.8, 0.14, G(NEON.mint, 6), 8)
      L('#86ffcf', 26, 16, toW(0, free + 3.6, -1.8))
      L('#ffd9a0', 14, 14, toW(0, free + 1.8, 6))
    }
    // name on the bows: raised brass letters (the steamer keeps a painted plate)
    for (const sx of [-1, 1]) {
      const r0 = once('bow' + name, [512, 128], (g, W, H) => {
        g.fillStyle = '#262c3e'
        g.fillRect(0, 0, W, H)
        g.fillStyle = '#efe5cc'
        fit(g, name, W * 0.9, 96, FONT.deco, 700)
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(name, W / 2, H / 2 + 4)
      })
      // on the bow flank: find the point on the bow curve, its outward normal, then rake it
      const fwd = small ? 0.7 : 0.74
      let t = 0.5
      for (let it = 0; it < 30; it++) {
        const yy = (1 - t) ** 2 * 0.62 + 2 * t * (1 - t) * 0.95 + t * t
        t += (fwd - yy) * 0.8
      }
      const cx = ((1 - t) ** 2 + 2 * t * (1 - t) * 0.9) * b2
      const cz = ((1 - t) ** 2 * 0.62 + 2 * t * (1 - t) * 0.95 + t * t) * L2
      const dx = (-2 * (1 - t) + 1.8 * (1 - 2 * t)) * b2
      const dz = (-1.24 * (1 - t) + 1.9 * (1 - 2 * t) + 2 * t) * L2
      const nl = Math.hypot(dx, dz)
      const nx = dz / nl
      const nz = -dx / nl
      const ny = free - 1.6 + (small ? 0.5 : 0)
      const f = Math.max(0, (cz - L2 * 0.45) / (L2 * 0.55))
      const px = sx * (cx * (1 + f * (ny + 3) * 0.012) + nx * 0.12)
      const qz = cz + f * f * (ny + 3) * 0.32 + nz * 0.12
      if (small) quad(B, 'sign', r0, 3.2, 0.8, M(px, ny, qz, Math.atan2(sx * nx, nz)), G('#ffffff', 1.3))
      else {
        const tg = new TextGeometry(name, { font: FACE, size: 1.5, height: 0.16, depth: 0.16, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 1 })
        tg.computeBoundingBox()
        const bb = tg.boundingBox
        tg.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -0.06)
        B.add('metal', tg, COL.brass, M(px, ny + 0.4, qz, Math.atan2(sx * nx, nz)))
      }
    }
    if (!small) {
      // draught marks at the bow: she's down past her load line (31G)
      for (const sx of [-1, 1]) {
        // 6 m of hull, 120 px a metre; the waterline (y 0) sits 660 px down
        const r1 = once('draught', [192, 720], (g, W, H) => {
          g.fillStyle = '#262c3e'
          g.fillRect(0, 0, W, H)
          g.textAlign = 'center'
          g.textBaseline = 'alphabetic'
          ;['26G', '27G', '28G', '29G', '30G', '31G'].forEach((t, i) => {
            const y = 654 - (5 - i) * 120
            const full = t === '31G'
            g.fillStyle = full ? '#ff2a40' : '#e8dcc0'
            g.font = `700 ${full ? 72 : 58}px ${FONT.cond}`
            g.fillText(t, W / 2, y - 12)
            g.fillRect(W * 0.12, y, W * 0.76, full ? 10 : 6)
          })
          g.fillStyle = '#ff2a40'
          g.font = `700 26px ${FONT.cond}`
          g.fillText('FULL LOAD', W / 2, 700)
        })
        quad(B, 'sign', r1, 1.6, 6, M(sx * (b2 * 1.02 + 0.1), 2.5, L2 * 0.55, (sx * Math.PI) / 2), G('#ffffff', 1.25))
      }
      // the load-line disc amidships, under water
      for (const sx of [-1, 1]) {
        const r2 = once('loadline', [256, 256], (g, W, H) => {
          g.fillStyle = '#262c3e'
          g.fillRect(0, 0, W, H)
          g.strokeStyle = '#e8dcc0'
          g.lineWidth = 12
          g.beginPath()
          g.arc(W / 2, H / 2, 80, 0, Math.PI * 2)
          g.stroke()
          g.fillStyle = '#e8dcc0'
          g.fillRect(20, H / 2 - 6, W - 40, 12)
          g.font = `700 40px ${FONT.cond}`
          g.textAlign = 'center'
          g.fillText('L', W / 2 - 60, 60)
          g.fillText('L', W / 2 + 60, 60)
        })
        quad(B, 'sign', r2, 1.6, 1.6, M(sx * (b2 + 0.07), 0.35, -L2 * 0.1, (sx * Math.PI) / 2), G('#ffffff', 1))
      }
    }
    B.pop()
  }

  // ------------------------------------------------------------ helpers
  function bench(x, y, z) {
    B.box('metal', x - 0.9, y, z, 0.1, 0.45, 0.5, '#1a1a1e')
    B.box('metal', x + 0.9, y, z, 0.1, 0.45, 0.5, '#1a1a1e')
    for (let i = 0; i < 4; i++) B.box('lacquer', x, y + 0.45, z - 0.2 + i * 0.13, 2.0, 0.05, 0.1, '#3b2a1e')
    for (let i = 0; i < 3; i++) B.box('lacquer', x, y + 0.6 + i * 0.14, z - 0.3, 2.0, 0.09, 0.04, '#3b2a1e', { rx: -0.15 })
  }
  function sedan(x, y, z, ry, col = '#12141a') {
    B.push(M(x, y, z, ry))
    B.box('lacquer', 0, 0.35, 0, 1.8, 0.55, 4.6, col)
    B.box('lacquer', 0, 0.9, -0.3, 1.5, 0.55, 2.0, col)
    B.box('glass', 0, 0.95, -0.3, 1.52, 0.42, 2.02, '#9fc6ff')
    for (const sx of [-0.88, 0.88]) {
      B.cyl('lacquer', sx, 0.35, 1.45, 0.44, 0.44, 0.34, 16, col, { rz: Math.PI / 2 })
      B.cyl('lacquer', sx, 0.35, -1.45, 0.44, 0.44, 0.34, 16, col, { rz: Math.PI / 2 })
      B.cyl('lacquer', sx * 1.02, 0.0, 1.45, 0.34, 0.34, 0.3, 16, '#050505', { rz: Math.PI / 2 })
      B.cyl('lacquer', sx * 1.02, 0.0, -1.45, 0.34, 0.34, 0.3, 16, '#050505', { rz: Math.PI / 2 })
    }
    B.cbox('metal', 0, 0.6, 2.32, 1.0, 0.35, 0.06, COL.chrome)
    for (const sx of [-0.6, 0.6]) B.cyl('glow', sx, 0.62, 2.3, 0.12, 0.12, 0.06, 10, G('#fff0d0', 3), { rx: Math.PI / 2 })
    for (const sx of [-0.7, 0.7]) B.box('glow', sx, 0.5, -2.31, 0.18, 0.08, 0.02, G('#ff8a3a', 2))
    B.box('metal', 0, 0.3, 0, 1.84, 0.04, 4.64, COL.chrome)
    B.pop()
  }
  // a textured ribbon along points (for the ticker tape)
  function ribbon(pts, w, rect, key) {
    const curve = new THREE.CatmullRomCurve3(pts)
    const n = 60
    const pos = []
    const uv = []
    const up = V3(0, 1, 0)
    let prevSide = null
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const p = curve.getPoint(t)
      const tan = curve.getTangent(t)
      let side = V3().crossVectors(tan, up)
      if (side.lengthSq() < 1e-4) side = prevSide || V3(1, 0, 0)
      side.normalize()
      prevSide = side
      const a = p.clone().addScaledVector(side, -w / 2)
      const b = p.clone().addScaledVector(side, w / 2)
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      const u = rect.u0 + (rect.u1 - rect.u0) * t
      uv.push(u, rect.v0, u, rect.v1)
    }
    const idx = []
    for (let i = 0; i < n; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    B.add(key, g, '#ffffff', null, { uv: 'keep' })
  }

  // the sodium-and-neon streaks on the Heights' wet street (the basin reflects for real)
  for (const x of [-44, -26, 11, 22, 34]) streak(x, Y + 0.18, -4.3, '#ffbe7a', 0.7, 1.0, 9)
  streak(GX + GW / 2 + 0.2, Y + 0.18, GZF + 1.2, NEON.amber, 0.9, 1.6, 16)
  streak(DXc + 1.6, Y + 0.18, DZF + 0.6, '#ffb35c', 0.6, 3.4, 9)
  streak(GX, Y + 0.18, GZF + 1.0, '#ffcf8a', 0.6, 2.6, 10)
  for (const s of SHAFTS) streak(s.x, Y + 0.18, -1.2, NEON.cyan, 0.7, 2.2, 8)
  streak(-3.0, Y + 0.18, -2.6, NEON.violet, 0.5, 2.6, 6)

  return { B, lights, streaks, steam, anim, cars, stand, DEL, SHAFTS, GX, GZF, DXc, VX, VZ, SOCK, PUL }
}

// ---------------------------------------------------------------- canvas drawings
export function clockFace(g, W, H, label, n, col) {
  const cx = W / 2
  const cy = H / 2
  const r = W * 0.48
  const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r)
  grd.addColorStop(0, col)
  grd.addColorStop(1, '#b9ad92')
  g.fillStyle = grd
  g.beginPath()
  g.arc(cx, cy, r, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#2a2116'
  g.fillStyle = '#2a2116'
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const big = i % 5 === 0
    g.lineWidth = big ? W * 0.018 : W * 0.006
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * r * (big ? 0.78 : 0.86), cy + Math.sin(a) * r * (big ? 0.78 : 0.86))
    g.lineTo(cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93)
    g.stroke()
  }
  g.font = `700 ${Math.round(W * 0.08)}px ${FONT.deco}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, cx, cy - r * 0.38)
  if (n) {
    g.font = `600 ${Math.round(W * 0.05)}px ${FONT.cond}`
    g.fillText(`PID ${n}`, cx, cy + r * 0.42)
  } else {
    g.font = `600 ${Math.round(W * 0.045)}px ${FONT.cond}`
    g.fillText('TIME SLICES · HZ 250', cx, cy + r * 0.42)
  }
}
function gaugeFace(g, W, H) {
  const cx = W / 2
  const cy = H / 2
  const r = W * 0.48
  g.fillStyle = '#efe5cb'
  g.beginPath()
  g.arc(cx, cy, r, 0, Math.PI * 2)
  g.fill()
  const a0 = Math.PI * 0.75
  const a1 = Math.PI * 2.25
  // red zone 90-100%
  g.strokeStyle = '#d0142c'
  g.lineWidth = W * 0.06
  g.beginPath()
  g.arc(cx, cy, r * 0.8, a0 + (a1 - a0) * 0.9, a1)
  g.stroke()
  g.strokeStyle = '#2a2116'
  g.fillStyle = '#2a2116'
  for (let i = 0; i <= 50; i++) {
    const a = a0 + ((a1 - a0) * i) / 50
    const big = i % 5 === 0
    g.lineWidth = big ? 5 : 2
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * r * (big ? 0.66 : 0.72), cy + Math.sin(a) * r * (big ? 0.66 : 0.72))
    g.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86)
    g.stroke()
    if (big && i % 10 === 0) {
      g.font = `700 ${Math.round(W * 0.055)}px ${FONT.cond}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(`${i * 2}`, cx + Math.cos(a) * r * 0.53, cy + Math.sin(a) * r * 0.53)
    }
  }
  g.font = `700 ${Math.round(W * 0.07)}px ${FONT.deco}`
  g.fillText('nvme0', cx, cy - r * 0.32)
  g.font = `600 ${Math.round(W * 0.045)}px ${FONT.cond}`
  g.fillText('DISK PRESSURE · /', cx, cy - r * 0.16)
  g.fillStyle = '#d0142c'
  g.font = `700 ${Math.round(W * 0.13)}px ${FONT.deco}`
  g.fillText('100%', cx, cy + r * 0.38)
  g.fillStyle = '#2a2116'
  g.font = `700 ${Math.round(W * 0.06)}px ${FONT.cond}`
  g.fillText('USED 31G OF 31G', cx, cy + r * 0.62)
  // needle pinned at the stop
  const an = a1 + 0.03
  g.strokeStyle = '#d0142c'
  g.lineWidth = W * 0.022
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(cx - Math.cos(an) * r * 0.12, cy - Math.sin(an) * r * 0.12)
  g.lineTo(cx + Math.cos(an) * r * 0.82, cy + Math.sin(an) * r * 0.82)
  g.stroke()
  g.fillStyle = '#2a2116'
  g.beginPath()
  g.arc(cx, cy, W * 0.04, 0, Math.PI * 2)
  g.fill()
}
function errnoTicket(g, W, H) {
  g.fillStyle = '#d61f37'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#ffe9ec'
  g.fillRect(10, 10, W - 20, 6)
  g.fillRect(10, H - 16, W - 20, 6)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 22px ${FONT.cond}`
  g.fillText('SYSCALL 1 · write', W / 2, 40)
  g.font = `700 80px ${FONT.deco}`
  g.fillText('-28', W / 2, 115)
  g.font = `700 46px ${FONT.cond}`
  g.fillText('ENOSPC', W / 2, 180)
  g.font = `600 20px ${FONT.cond}`
  g.fillText('no space left on device', W / 2, 222)
  // perforations
  g.fillStyle = '#7a0d1b'
  for (let x = 14; x < W; x += 16) {
    g.beginPath()
    g.arc(x, 252, 3, 0, Math.PI * 2)
    g.fill()
  }
  g.font = `600 18px ${FONT.type}`
  g.fillStyle = '#ffe9ec'
  g.fillText('PID 1312 · fd 3', W / 2, 278)
}
function telegram(g, W, H) {
  g.fillStyle = '#f1e6c6'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#c79c52'
  g.fillRect(0, 0, W, 46)
  g.fillStyle = '#1b140a'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 30px ${FONT.deco}`
  g.fillText('TELEGRAM', W / 2, 25)
  g.textAlign = 'left'
  g.font = `700 26px ${FONT.type}`
  g.fillText('TO: gabbyd  PID 1312', 18, 80)
  g.fillText('FROM: Dee  PID 2048', 18, 112)
  g.font = `700 58px ${FONT.type}`
  g.fillText('SIGHUP', 18, 168)
  g.font = `700 24px ${FONT.type}`
  g.fillText('REOPEN YOUR LOG STOP', 18, 214)
  g.fillText('signal 1 STOP', 18, 240)
}
function dotMatrix(g, W, H, lines, col) {
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  g.fillStyle = col
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  lines.forEach((t, i) => {
    const s = i === 0 ? 70 : 56
    fit(g, t, W * 0.94, s, FONT.type, 700)
    g.fillText(t, W * 0.03, H * (i === 0 ? 0.3 : 0.72))
  })
  // dot mask
  g.fillStyle = '#000'
  for (let x = 0; x < W; x += 6) g.fillRect(x, 0, 2, H)
  for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2)
}
