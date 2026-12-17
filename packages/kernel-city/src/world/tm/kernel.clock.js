// Text Mode film city, THE KERNEL: the Clock Tower (the scheduler's clock and
// the drum the ring buffer is wound round), at the default city's exact
// footprint (city/under.js: F = (40, 15, -38); drum r 6.0 / 4.0 from +1.2 to
// +15.2; cap r 3.6..6.6 to +15.9; 16 crenellations; hammer; door south).
//
// The drum is the take's green SCHEDULER tower wrapped round: a ▀▄ checker in
// dark green between double rules, pilasters every 30°, a lettered frieze,
// and on the south face (toward the camera) a live CLOCK panel: HZ, jiffies
// and uptime on the story clock (DESIGN §2: boot was 09:36 the day before, so
// midnight is up 51840 s, the same clock the ring buffer stamps). The tick
// hammer's head is a blinking block cursor. The paper band and its print head
// are the plan's (mirrored/claimed in kernel.js), wound at r 6.2 over this.
import * as THREE from 'three'
import { LiveScreen } from './kit.js'

const CX = 40
const CZ = -38
const Y0 = 15
// ring.js: UP0 (uptime at 00:00) and the jiffies a 64-bit kernel starts from
const UP0 = 51840
const HZ = 250
const JIFFIES0 = 4294967296 - 300 * HZ

// a cylinder wall as cell quads: angle a = 0 faces south (+z); screen column
// 0 at a0, increasing eastward (left to right seen from outside)
export function cylWall(G, cx, cz, r, y0, y1, n, scr, { a0 = -Math.PI, a1 = Math.PI, inside = false, shade = null } = {}) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    const b = a0 + ((a1 - a0) * (i + 1)) / n
    const pa = [cx + Math.sin(a) * r, cz + Math.cos(a) * r]
    const pb = [cx + Math.sin(b) * r, cz + Math.cos(b) * r]
    const uvr = [i / n, 0, (i + 1) / n, 1]
    if (!inside) G.quad([pa[0], y0, pa[1]], [pb[0], y0, pb[1]], [pb[0], y1, pb[1]], [pa[0], y1, pa[1]], scr, shade, uvr)
    else G.quad([pb[0], y0, pb[1]], [pa[0], y0, pa[1]], [pa[0], y1, pa[1]], [pb[0], y1, pb[1]], scr, shade, [(i + 1) / n, 0, i / n, 1])
  }
}
// a flat annulus (ring) facing up at y, as n quads
export function annulus(G, cx, cz, r0, r1, y, n, scr, shade = 1) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n
    const b = (Math.PI * 2 * (i + 1)) / n
    const P = (r, t) => [cx + Math.sin(t) * r, y, cz + Math.cos(t) * r]
    G.quad(P(r1, a), P(r1, b), P(r0, b), P(r0, a), scr, shade, [i / n, 0, (i + 1) / n, 1])
  }
}

export function buildClock(K, S, k) {
  const G = S.G.reset()
  const top = Y0 + 15.2

  // ---------------------------------------------------------------- the plinth
  {
    const side = S.scr(2 * Math.PI * 7.6, 1.2, 0.4, 0.6, (s) => {
      s.fill('▓', 'K', 'k')
      s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
    })
    cylWall(G, CX, CZ, 7.6, Y0, Y0 + 1.2, 40, side)
    const ring = S.scr(2 * Math.PI * 7, 1.6, 0.6, 0.8, (s) => {
      s.fill('░', 'w', 'K')
      s.fill('─', 'W', 'K', 0, 0, s.cols, 1)
    })
    annulus(G, CX, CZ, 5.95, 7.6, Y0 + 1.2, 40, ring)
  }

  // ---------------------------------------------------------------- the drum
  {
    const cols = 96
    const rows = 18
    const drum = S.A.alloc(cols, rows)
    const s = drum
    s.fill((c, r) => ((r + (c >> 1)) % 2 ? '░' : ' '), 'g', 'k')
    s.fill('═', 'G', 'k', 0, 0, cols, 1)
    s.fill('═', 'G', 'k', 0, rows - 1, cols, 1)
    // pilasters every 30°
    for (let c = 0; c < cols; c += 8) for (let r = 1; r < rows - 1; r++) s.cell(c, r, '║', 'G', 'k')
    // under the band: a lettered frieze, all the way round
    const words = ['CLOCK', 'tick', 'HZ250', 'tock', 'SCHED', 'tick', 'TIMER', 'tock', 'CLOCK', 'tick', 'SCHED', 'tock']
    words.forEach((w, i) => s.center(2, w, i % 2 ? 'g' : 'G', 'k', i * 8 + 1, 7))
    s.fill('─', 'g', 'k', 1, 3, cols - 1, 1)
    for (let c = 0; c < cols; c += 8) s.cell(c, 3, '╫', 'G', 'k')
    // the door, south (col 48 = a 0), and its plate
    const dc = 46
    for (let r = rows - 4; r < rows - 1; r++) s.put(dc, r, '█▓▓█', 'Y', 'y')
    s.cell(dc + 3, rows - 3, '▪', 'k', 'Y')
    s.put(dc - 2, rows - 5, ' sched ', 'k', 'G')
    // windows: ▀ lit slits up the drum (a few lit, most dark)
    for (let c = 4; c < cols; c += 8)
      for (let r = 9; r < rows - 5; r += 3) {
        if (Math.abs(c - 48) < 9) continue
        const on = ((c * 7 + r * 13) % 11) < 4
        s.put(c - 1, r, on ? '██' : '▓▓', on ? 'Y' : 'b', on ? 'y' : 'k')
      }
    cylWall(G, CX, CZ, 6.0, Y0 + 1.2, top, 48, drum)
    // the inner wall (seen from above): dark shaft
    const inner = S.scr(2 * Math.PI * 4, 14, 0.5, 1, (sc) => {
      sc.fill('▒', 'g', 'k')
      sc.fill('▀', 'G', 'k', 0, 0, sc.cols, 1)
    })
    cylWall(G, CX, CZ, 4.0, Y0 + 1.2, top, 32, inner, { inside: true })
    // the floor of the shaft
    const pit = S.scr(8, 8, 0.6, 1.2, (sc) => sc.fill('░', 'g', 'k'))
    G.quad([CX - 4, Y0 + 1.3, CZ + 4], [CX + 4, Y0 + 1.3, CZ + 4], [CX + 4, Y0 + 1.3, CZ - 4], [CX - 4, Y0 + 1.3, CZ - 4], pit, 1)
  }

  // ---------------------------------------------------------------- the cap and crenellations
  {
    const capSide = S.scr(2 * Math.PI * 6.6, 0.7, 0.4, 0.7, (s) => s.fill('▀', 'W', 'w'))
    cylWall(G, CX, CZ, 6.6, top, top + 0.7, 48, capSide)
    cylWall(G, CX, CZ, 3.6, top, top + 0.7, 24, capSide, { inside: true })
    const capTop = S.scr(2 * Math.PI * 5, 3, 0.6, 1.2, (s) => {
      s.fill('═', 'W', 'w')
    })
    annulus(G, CX, CZ, 3.6, 6.6, top + 0.7, 48, capTop)
    const cren = S.scr(1, 0.9, 0.25, 0.45, (s) => {
      s.fill('▓', 'G', 'g')
      s.fill('▀', 'W', 'G', 0, 0, s.cols, 1)
    })
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      S.G.at(CX + Math.sin(a) * 5.6, top + 0.7, CZ + Math.cos(a) * 5.6, a).box(-0.5, 0, -0.45, 0.5, 0.9, 0.45, { all: cren, top: S.S('G') })
    }
    S.G.reset()
    // the tick hammer: a rod and a blinking block cursor for a head
    G.box(CX - 0.15, top, CZ - 0.15, CX + 0.15, top + 3.4, CZ + 0.15, { all: S.S('w') })
    S.GB.reset().box(CX - 0.6, top + 3.3, CZ - 0.6, CX + 0.6, top + 4.6, CZ + 0.6, { all: S.S('Y') })
  }

  // ---------------------------------------------------------------- the live CLOCK panel (south face, under the band)
  const clock = new LiveScreen(24, 6)
  {
    const w = 4.6
    const h = 2.3
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), clock.material({ side: THREE.FrontSide }))
    m.position.set(CX, Y0 + 7.0, CZ + 6.05 + 0.48)
    m.name = 'tm:clocktower.panel'
    K.root.add(m)
    // its bezel, standing proud of the drum
    G.box(CX - w / 2 - 0.12, Y0 + 7.0 - h / 2 - 0.12, CZ + 5.5, CX + w / 2 + 0.12, Y0 + 7.0 + h / 2 + 0.12, CZ + 6.05 + 0.46, { all: S.S('G'), front: S.S('k') })
  }
  const pad = (n, w) => String(n).padStart(w, ' ')
  K.onUpdate((state) => {
    const [h, m] = K.paper.clockTime(state)
    const up = UP0 + h * 3600 + m * 60
    const sec = Math.floor(up)
    const jif = JIFFIES0 + Math.floor(up * HZ / 25) * 25
    clock.paint(`${sec}|${jif}`, (s) => {
      s.fill(' ', 'G', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k', 'CLOCK ─ HZ 250', 'k', 'G')
      const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0')
      void hh
      s.put(2, 1, 'jiffies', 'g', 'k')
      s.put(10, 1, pad(jif, 12), 'W', 'k')
      s.put(2, 2, 'uptime ', 'g', 'k')
      s.put(10, 2, pad(`${sec}.${String(Math.floor((up % 1) * 100)).padStart(2, '0')}`, 12), 'W', 'k')
      s.put(2, 3, 'next tick', 'g', 'k')
      s.put(13, 3, '4 ms ►', 'Y', 'k')
      const ph = Math.floor(up * 4) % 8
      for (let i = 0; i < 8; i++) s.cell(2 + i * 2, 4, i === ph ? '■' : '·', i === ph ? 'Y' : 'g', 'k')
    })
  })

  // the skin loses the paper tower (keep the pneumatic tube that runs into it,
  // and the lamps standing outside it)
  K.paper && k.dropIf((c) => {
    const d = Math.hypot(c.x - CX, c.z - CZ)
    if (d > 7.95 || c.y < Y0 - 0.1 || c.y > Y0 + 21) return false
    if (c.z < CZ - 4.5 && c.y > Y0 + 9 && d > 5.2) return false // the pneumatic line's last metres
    return true
  })
  return { clock }
}
