// MOTHERBOARD TOWN, the film city: THE KERNEL (the Undercliff), the green motherboard.
//
// OUT-CONTRACT  buildKernel(K) -> {
//   name: 'kernel',
//   main, lower,          the two board slabs (tops at Y.upper and Y.lower; the
//                         plan's terrace risers, skinned in section, join them)
//   clock, plaza, halls, reef     the parts' handles (below)
// }
// The district keeps: every kernel anchor standing at groundY (Y.upper to
// Z.step, Y.lower to Z.quay); the ring buffer (city.ringBuffer's band: the
// director prints and reads it) legible, as a clean LCD; Pip's pigeonholes and
// the Signal Post's slot wall (close-ups) as the plan built them; the
// departures board; the turnstiles where paper.turnstile(i) says; the lift
// landings (lift.<n>.bottom, operator.<n>) clear.
//
// The parts (design/BOARD.md §4 Kernel, §5):
//   kernel.clock.js   Y1 (the Clock Tower) a 32.768 kHz crystal can, the heart;
//                     the ring buffer a flexible character LCD round it (claims
//                     'ring-buffer', 'ring-buffer:*'); the jiffies LED ring; the
//                     Scheduler a QFP under a breathing finned heat sink
//   kernel.plaza.js   VFS the lidded BGA with pin-fin anemones on the lid, the
//                     mount table its fanout (claims 'vfs-mosaic'); the
//                     turnstiles; /dev/null; the sys_call_table TSSOPs, the lift
//                     landings' vias and bus, a hedge; the heat pipe (the
//                     pneumatic line); /proc's header crown, PID blossoms and
//                     vines; the Signal Post's tape reel and kill's trace
//   kernel.halls.js   every other plan building as a part on its footprint
//                     (kernel.comps.js): QFPs, SOICs, the CPU cores (run-queue
//                     LEDs), DRAM plots, SOT-23 counters, bracket fungus; LED
//                     street lamps on the plan's lamp positions
//   kernel.reef.js    40 reef beds along the director's sightlines (hero coral
//                     heads, copper fans, tube coral with glow worms, puffballs,
//                     capacitor groves, LED sprouts, moss; fringe beds of sprouts
//                     and moss), the SLAB reef filling cube by cube
//   kernel.grow.js    the kernel's own per-frame growth (its own Pools): coral
//                     heads growing branch by branch on the growth clock, LED
//                     sprouts that bend and grey while stalled, 0201 moss, the
//                     free-wave's flash
// Here: the slabs (the kernel's own softer mask, kMask), the claims, the skin
// (minus everything rebuilt), the kernel's traces and veins, its herds,
// striders, accreting towers, the Y1 heart, the dcache spire; a stopgap that
// keeps sys.activity finite (see below). The plan's turning clockwork
// (under:spin) is not drawn: nothing on a board turns like that (claim); nor is
// the pneumatic line's grey glass (tube-glass: the line is a heat pipe here).
import * as THREE from 'three'
import { slab, fr4Mat, offsetLine } from './kit.js'
import { planFootprints } from './kernel.comps.js'
import { kernelParts } from './kernel.parts.js'
import { buildClock, CLOCK } from './kernel.clock.js'
import { buildPlaza, VFS } from './kernel.plaza.js'
import { buildHalls } from './kernel.halls.js'
import { buildReef, slabMods } from './kernel.reef.js'
import { kernelGrowth } from './kernel.grow.js'
import { SCENE_ACT } from './life.js'

// reef beds on the open board (hero: a tall coral head that holds the wide;
// fringe: sprouts, moss and puffballs only, a low edge by a path or a part).
// Placed along the director's sightlines: the tag's look down on Y1 from the
// north-east (x 0..60, z -45..10), the cold open's wide over the west end and
// the lower terrace, the VFS plaza in the t342 / t412 / t566 framing.
const BEDS = [
  // upper terrace
  { x: 22, z: -36, hero: true },
  { x: 29, z: -26, hero: true, s: 1.1 },
  { x: 38, z: -5, s: 1.1 },
  { x: 52, z: -40, s: 0.8, nogrove: true },
  { x: -33, z: -9 },
  { x: 110, z: -14, hero: true },
  { x: 190, z: -24, hero: true },
  { x: 192, z: 4 },
  { x: 36, z: 10, hero: true },
  { x: 104, z: 9 },
  { x: -124, z: 6, owner: 'gabbyd' },
  { x: -152, z: 9 },
  { x: -152, z: -6, fringe: true, owner: 'init', n: 8, s: 0.7 },
  { x: -122, z: -10, hero: true, s: 0.9, owner: 'gabbyd', nogrove: true },
  { x: -149, z: -15, fringe: true, n: 12 },
  { x: -137, z: -12, fringe: true, owner: 'init', n: 9, s: 0.8 },
  { x: -96, z: -45, fringe: true, owner: 'init', n: 10 },
  { x: -116, z: -3, s: 0.9 },
  // lower terrace
  { x: -92, z: 30, hero: true },
  { x: -84, z: 64 },
  { x: -58, z: 50, hero: true },
  { x: -34, z: 74 },
  { x: 40, z: 28, hero: true },
  { x: 48, z: 66 },
  { x: 84, z: 52, hero: true },
  { x: 104, z: 76 },
  { x: 190, z: 60, hero: true },
  { x: 160, z: 72 },
  { x: -160, z: 30, hero: true, s: 1.2 },
  { x: -132, z: 60, hero: true, s: 1.2 },
  { x: -104, z: 78 },
  { x: -170, z: 74, hero: true },
  { x: 26, z: 80, hero: true },
  { x: 72, z: 80 },
  { x: 120, z: 60, hero: true },
  { x: -110, z: 50, fringe: true, n: 14, s: 1.2 },
  { x: 30, z: 46, fringe: true, owner: 'sshd', n: 12 },
  { x: 108, z: 24, fringe: true, owner: 'eth0', n: 12 },
]

export function buildKernel(K) {
  const { M, BOARD, Y, Z, life, paper } = K
  const X = BOARD.XW
  const root = new THREE.Group()
  root.name = 'board:kernel'
  K.root.add(root)
  const rect = (x0, x1, z0, z1) => {
    const s = new THREE.Shape()
    s.moveTo(x0, -z1)
    s.lineTo(x1, -z1)
    s.lineTo(x1, -z0)
    s.lineTo(x0, -z0)
    s.closePath()
    return s
  }
  // the kernel's solder mask: the pcb take's green with a softer clearcoat, so
  // the studio softbox reads as a sheen across the board and not as a white
  // hotspot in the wides and the tag's look down on Y1
  if (!M.kMask) {
    M.kMask = M.maskG.clone()
    Object.assign(M.kMask, { clearcoat: 0.14, clearcoatRoughness: 0.42, specularIntensity: 0.22, envMapIntensity: 0.3, roughness: 0.64 })
  }
  const main = slab(rect(-X, X, Z.edge, Z.step), Y.upper - 1.6, 1.6, M.kMask, fr4Mat('#1f6e45', 1.6))
  main.name = 'board:main'
  const lower = slab(rect(-X, X, Z.step, Z.quay), Y.lower - 1.6, 1.6, M.kMask, fr4Mat('#1f6e45', 1.6))
  lower.name = 'board:lower'
  root.add(main, lower)

  // ---------------------------------------------------------------- the kernel's one static build, and the skin's drops
  const b = K.build()
  const bs = K.build({ shadows: false })
  const P = kernelParts(K, b, bs)
  // sys.activity guard (stopgap): board/city.js liftTraffic reads l.bottom / l.top
  // as numbers, but the plan's lifts carry them as Vector3s, so traffic and with
  // it sys.activity come out NaN every frame (the veins draw black: their uAct
  // goes NaN). Recomputed here from the lifts' u until city.js reads .y; a no-op
  // once it does. Runs before life.draw sets the veins' uniforms.
  life.onDraw((t, sys) => {
    if (Number.isFinite(sys.activity)) return
    let tr = 0
    for (const L of K.LIFTS) {
      const u = paper.lift(L.n).u || 0
      tr += 4 * u * (1 - u)
    }
    tr = Math.min(1, Math.max(0, (tr / K.LIFTS.length) * 3))
    sys.activity = Math.min(1, Math.max(0, (SCENE_ACT[sys.scene] ?? 0.7) * 0.8 + 0.3 * tr))
  })
  const G = kernelGrowth(K)
  const zones = [] // [x0, x1, z0, z1]: the plan's raised triangles inside are not skinned
  const drop = (x0, x1, z0, z1) => zones.push([x0, x1, z0, z1])
  const heroes = [] // footprints a hero builder owns (the halls pass leaves them)
  const hero = (x0, x1, z0, z1) => heroes.push([x0, x1, z0, z1])
  const fps = planFootprints(K)

  const clock = buildClock(K, P, { drop, G })
  hero(31, 49, -47, -29) // the Clock Tower
  hero(-10, 12, -15, -8) // the Scheduler
  const plaza = buildPlaza(K, P, { drop, G })
  hero(-145, -127, -35, -17) // VFS
  hero(-128, -120, -44.5, -38) // Pip's /proc kiosk: kept as the plan built it
  hero(74, 100, -36, -24) // the Signal Post: kept (hangup's slot wall)
  hero(-160.5, -157.5, -56.5, -54) // the ext4 gauge (FREE: 0) at lift 1's foot: kept, skinned (failed_save frames Odette under it)
  // the Guild Hall (kernel modules): its engine house is part of a sprawling
  // footprint (cables, the stair), so it is placed by hand: a socketed module
  drop(-21, 21, 27.2, 44.8)
  P.qfp(0, Y.lower, 36, 0, 34, 12, 2.6, { name: 'GUILD HALL', sub: 'insmod · modprobe · kernel modules' })
  P.bracket(-12, Y.lower, 29.6, Math.PI, 4, 1.2, 7)
  // the Qdisc platforms (three open canopies, a sprawl the halls pass leaves):
  // three dual-row pin headers, the queues' slots
  drop(126, 174.5, 33.5, 50.5)
  for (const qz of [36, 42, 48]) {
    P.header(150.25, Y.lower, qz, 0, 36, { rows: 2, pinH: 2.6 })
    P.laser('QDISC  ·  pfifo_fast', 128.6, Y.lower + 1.02, qz, 0.55, { ry: 0 })
  }
  P.silk('J20-J22  qdisc  ·  tx queues', 150, Y.lower + 0.02, 52.2, 0.8)
  P.bracket(14, Y.lower, 42.4, 0, 3, 1.0, 9)
  const overlaps = (f, [x0, x1, z0, z1]) => f.x1 > x0 && f.x0 < x1 && f.z1 > z0 && f.z0 < z1
  const halls = buildHalls(K, P, fps, { keep: (f) => heroes.some((h) => overlaps(f, h)), G })
  for (const f of halls.replaced) drop(f.x0 - 0.3, f.x1 + 0.3, f.z0 - 0.3, f.z1 + 0.3)

  // ---------------------------------------------------------------- traces from the table out to the districts, and their veins
  const route = (pts, n = 3, gap = 0.9, w = 0.42, vein = true, speed = 9) => {
    for (let k = 0; k < n; k++) P.trace(offsetLine(pts, (k - (n - 1) / 2) * gap), Y.upper, w)
    if (vein) life.vein({ pts, y: Y.upper, w, speed, spacing: 13, kind: 0 })
  }
  route([[-74, -46.8], [-74, -30], [-80, -26]]) // the table -> the Allotments (mm)
  route([[-28, -46.8], [-28, -17], [-10.5, -17], [-9.6, -14.5]]) // the table -> the Scheduler
  route([[60, -46.8], [60, -32]]) // the table -> Task Hall
  route([[118, -46.8], [118, -8], [127, -8]]) // the table -> the Socket Exchange
  route([[22, -46.8], [22, -42]], 2, 1.0, 0.42, false) // the table's clock tap
  // VFS: packets fanning out along the directory tree (the fanout's spokes)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2
    const a2 = a + 0.28
    life.vein({ pts: [[VFS.x + Math.cos(a) * 7.4, VFS.z + Math.sin(a) * 7.4], [VFS.x + Math.cos(a) * 10.5, VFS.z + Math.sin(a) * 10.5], [VFS.x + Math.cos(a2) * 14.2, VFS.z + Math.sin(a2) * 14.2]], y: Y.upper, w: 0.32, speed: 6, spacing: 8, kind: 0 })
  }
  // the lower terrace's IRQ line up from the harbour, round the Guild Hall
  route([[-30, 89], [-30, 60], [-60, 40], [-90, 40]], 2, 1.0, 0.5, true, 12)
  route([[60, 89], [60, 46], [100, 30], [124, 30]], 2, 1.0, 0.5, true, 12)

  // ---------------------------------------------------------------- the skin, minus what the kernel rebuilt
  // (a 2 m grid of zone lists: the skin asks for every plan triangle)
  const GZ = new Map()
  const key = (i, j) => i * 4096 + j
  zones.forEach((zn, k) => {
    for (let i = Math.floor(zn[0] / 2); i <= Math.floor(zn[1] / 2); i++)
      for (let j = Math.floor(zn[2] / 2); j <= Math.floor(zn[3] / 2); j++) {
        const kk = key(i, j)
        if (!GZ.has(kk)) GZ.set(kk, [])
        GZ.get(kk).push(k)
      }
  })
  K.skin('kernel', {
    drop: (c) => {
      const list = GZ.get(key(Math.floor(c.x / 2), Math.floor(c.z / 2)))
      if (!list) return false
      if (c.y < K.groundY(c.x, c.z) + 0.04) return false
      for (const k of list) {
        const zn = zones[k]
        if (c.x >= zn[0] && c.x <= zn[1] && c.z >= zn[2] && c.z <= zn[3]) return true
      }
      return false
    },
  })
  // the clockwork's turning wheels (gears, governor, the jiffies hand)
  K.claim('under:spin')
  // the glass of the brass pneumatic line and the wall tubes: the kernel draws
  // the line as a copper heat pipe (kernel.plaza.js); no grey glass veil
  K.claim('tube-glass')

  // ---------------------------------------------------------------- life
  const at = (n) => paper.anchor(n)
  const theatre = at('theatre')
  life.heart(CLOCK.x, Y.upper, CLOCK.z)
  // striders: slow patrol arcs through the kernel, in every wide
  life.strider({ cx: theatre.x - 30, cz: theatre.z + 4, ax: 14, az: 10, y: Y.upper, rate: 0.03, ph: 0.3, s: 1 })
  life.strider({ cx: 100, cz: -2, ax: 10, az: 12, y: Y.upper, rate: -0.026, ph: 2.1, s: 0.9 })
  life.strider({ cx: -70, cz: 46, ax: 16, az: 8, y: Y.lower, rate: 0.034, ph: 4.0, s: 0.85 })
  life.strider({ cx: 110, cz: 56, ax: 12, az: 9, y: Y.lower, rate: -0.04, ph: 1.0, s: 0.8 })
  // herds in the kernel fields: two on the lower terrace (the cold open's and
  // the wides' lower board), one grazing between Y1 and Task Hall (the tag's
  // look down on the tower), one on the VFS plaza's east fringe
  life.herd({ cx: -40, cz: 57, ax: 10, az: 5, y: Y.lower, n: 9, dir: -1, seed: 21 })
  life.herd({ cx: 92, cz: 34, ax: 8, az: 5, y: Y.lower, n: 8, dir: 1, seed: 22 })
  life.herd({ cx: 44, cz: -18, ax: 4.5, az: 3, y: Y.upper, n: 7, dir: 1, seed: 23 })
  life.herd({ cx: -143, cz: -5, ax: 6, az: 2.2, y: Y.upper, n: 6, dir: -1, seed: 24 })
  life.herd({ cx: -140, cz: 66, ax: 9, az: 4, y: Y.lower, n: 8, dir: 1, seed: 25 })
  // accreting towers on the lower terrace (builders on scaffold, always being added to)
  life.site({ x: -112, y: Y.lower, z: 66, mods: life.stack(41, 16, { w0: 2.4, w1: 4.2, h0: 0.8, h1: 1.6, jitter: 0.9, kinds: ['body', 'ceramic', 'can', 'body'], shelf: 0.5 }), fw: 4.4, builders: 2, level: (t, sys, L) => Math.min(16, 6 + 0.02 * L.growTime(-112, 66, t, sys, Y.lower)) })
  life.site({ x: 146, y: Y.lower, z: 68, mods: life.stack(43, 15, { w0: 2.2, w1: 3.8, h0: 0.8, h1: 1.5, jitter: 0.8, kinds: ['ceramic', 'body', 'body', 'can'], shelf: 0.5 }), fw: 4.2, builders: 2, level: (t, sys, L) => Math.min(15, 5 + 0.02 * L.growTime(146, 68, t, sys, Y.lower)) })
  life.site({ x: 58, y: Y.upper, z: 2, mods: life.stack(47, 12, { w0: 2.0, w1: 3.4, h0: 0.7, h1: 1.3, jitter: 0.7, kinds: ['body', 'ceramic', 'body'], shelf: 0.45 }), fw: 3.6, builders: 1, level: (t, sys, L) => Math.min(12, 4 + 0.016 * L.growTime(58, 2, t, sys, Y.upper)) })
  // the dcache spire beside the VFS (always being added to)
  life.site({ x: -150, y: Y.upper, z: 2, mods: life.stack(29, 18, { w0: 2.2, w1: 4.0, h0: 0.8, h1: 1.5, jitter: 0.8, kinds: ['body', 'ceramic', 'body', 'can'], shelf: 0.5 }), fw: 4.2, builders: 2, store: true, level: (t, sys, L) => Math.min(18, 8 + 0.016 * L.growTime(-150, 2, t, sys, Y.upper)) })
  P.silk('U3  dcache', -150, Y.upper + 0.02, 6.4, 0.8)
  // the SLAB reef: kmem_cache filling cube by cube
  life.site({ x: -33, y: Y.upper, z: -35, mods: slabMods(4, 3, 5, 1.55), fw: 7.0, fd: 5.2, builders: 2, level: (t, sys, L) => Math.min(60, 14 + 0.072 * L.growTime(-33, -35, t, sys, Y.upper)) })
  P.silk('SLAB  ·  kmem_cache', -33, Y.upper + 0.02, -30.4, 0.8)
  // the scheduler's run queue: a porter line of tasks between the cores
  life.column({ pts: [[-27, -13], [-9.6, -13]], y: Y.upper, n: 6, v: 1.6, uq: 0.55, load: (i) => ({ kind: i % 3 ? 'chip' : 'page' }) })
  life.column({ pts: [[9.6, -13], [27, -13]], y: Y.upper, n: 5, v: 2.0, uq: 0.95, load: (i) => ({ kind: i % 2 ? 'chip' : 'page' }) })
  const reef = buildReef(K, P, BEDS, G)
  // moss at the base of the hero parts
  G.moss(-144.5, -127.5, -34.5, -17.5, Y.upper, 150, 7, { ring: 1.8 }) // VFS
  G.moss(-17, 17, 30, 42, Y.lower, 160, 8, { ring: 2.0 }) // the Guild Hall
  G.moss(-8, 8, -17.5, -8.5, Y.upper, 90, 9, { ring: 1.4 }) // the Scheduler

  return { name: 'kernel', main, lower, root, clock, plaza, halls, reef }
}
