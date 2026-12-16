// MOTHERBOARD TOWN, the Heights: the life of user space (board/heights.js; BOARD.md §5).
//
// What lives on the card, and what it means:
//   - garden beds by every process's door: blossoms that open with their
//     owner's rhythm (cron's 6 s tick, sshd's idle glow, gabbyd's writes);
//   - LED trees where the plan's plane trees stood (tall blossoms on long
//     stalks round a capacitor sapling);
//   - gabbyd's roof garden over the parlour: flaring and snapping shut on each
//     failed write while the disk is full;
//   - rooftop builders adding modules to the tenements; the make -j8 tower
//     (PID 1701) always growing;
//   - the WRITERS' WALK is storage-bound: its editors cannot save while the
//     disk is full, so its beds shut to grey glass, its vines and rooftop
//     stacks stall, its builders sleep; the free-wave from house_down reaches
//     it ~20 s after the freeing and the street flushes back into growth;
//   - enamelled-copper vines up a few chips' fronts;
//   - fork nurseries at init (synced to the script's forks), at cron (Rota's
//     yard, every 16 s) and by bash's door (Dee's office);
//   - a grazer herd on the summit green, a capacitor grove by the cross lane;
//   - every LED street lamp's pool of light on the card (additive halo).
// Every behaviour is the life API's: a pure function of t and sys.
import * as THREE from 'three'
import { compose, hash, lin, clamp01, smooth, frac } from './kit.js'

export function heightsLife(K, { grid, heroes = {}, libs = [], units, trees, lamps, walkVeins = [] }) {
  const { life, Y, paper, marks } = K
  const H = Y.heights
  const at = (n) => paper.anchor(n)
  const stats = { beds: 0, blossoms: 0, sites: 0, vines: 0 }
  // every mark the director reads on the card (signposts, doors, desks, booths): growth keeps clear of them
  // (the district names and lane labels are the plan's bookkeeping, not marks anyone stands on)
  const MARKS = paper.anchors.filter((n) => !/^(lane\.|library\.lane|writers\.walk|heights\.overlook|estates|terminal\.row|daemon\.row|log\.street)/.test(n))
  const avoid = MARKS.map(at).filter((v) => v.z < K.Z.edge)
  const clear = (x, z, r = 2.2) => avoid.every((a) => Math.hypot(a.x - x, a.z - z) > r)
  const debug = { pathClear: {} }
  // the porters' roads (below): beds keep off them
  const segD = (x, z, [ax, az], [bx, bz]) => {
    const dx = bx - ax
    const dz = bz - az
    const k = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))
    return Math.hypot(x - ax - dx * k, z - az - dz * k)
  }
  const pathD = (pts, x, z) => {
    let d = Infinity
    for (let i = 0; i + 1 < pts.length; i++) d = Math.min(d, segD(x, z, pts[i], pts[i + 1]))
    return d
  }
  // write(): Writers' Walk -> Library Lane -> the write booth at lift 1 (from the east)
  const ROAD_WALK = [[-68.2, -128], [-68.2, -77.2], [-70.4, -74.0], [-146.5, -74.0], [-151.2, -74.4], [-155.0, -71.4]]
  // gabbyd's own writes: her door -> up Gabby's Street -> the booth (from the west)
  const ROAD_GABBY = [[-162.1, -119.2], [-161.7, -113.6], [-161.7, -110.4], [-162.5, -106.0], [-162.5, -78.2], [-160.7, -75.7], [-157.7, -72.9]]
  // the bounced writer's way home, a lane's width south of the queue
  const ROAD_HOME = [[-152.6, -75.6], [-70.6, -75.6], [-66.8, -78.4], [-66.8, -126]]
  const onRoad = (x, z, r = 1.3) => [ROAD_WALK, ROAD_GABBY, ROAD_HOME].some((p) => pathD(p, x, z) < r)

  // the Writers' Walk: storage-bound (the editors cannot save). Two sites along the
  // walk; each k x r stays under the kernel's VFS site's, so the vein shader's four
  // clot sites (the strongest k x r) are unchanged.
  life.storage(-72, -125, 11, 1, H + 30)
  life.storage(-72, -104, 11, 1, H + 30)
  // and Odette's study: her save is the one the scenes watch fail (failed_save) and succeed (house_down)
  const od = at('odette.house')
  // (k 1.5: her window sill, 4.7 m from the study's middle, must read fully stalled; k x r 10.5 stays under the clot sites')
  life.storage(od.x, od.z, 7, 1.5, H + 30)

  // ---------------------------------------------------------------- beds by the doors
  const HUE_OF = { cron: 4, sshd: 2, eth0: 2, gabbyd: 0, bash: 0, default: null }
  const world = (u, lx, lz) => [u.cx + Math.cos(u.ry) * lx + Math.sin(u.ry) * lz, u.cz - Math.sin(u.ry) * lx + Math.cos(u.ry) * lz]
  for (const u of units) {
    if (u.cap || !u.door || u.cz < -142 || u.bw == null) continue
    const n = u.district === 'writers' ? 3 : u.district === 'estates' ? 1 : 2
    for (let i = 0; i < n; i++) {
      const lx = u.doorX * u.bw + (i % 2 ? 1 : -1) * (1.25 + 0.5 * i) + (hash(u.seed + i) - 0.5) * 0.4
      const lz = u.bd / 2 + 1.75 + hash(u.seed * 1.7 + i) * 0.5
      const [x, z] = world(u, lx, lz)
      if (!clear(x, z) || onRoad(x, z)) continue
      const hue = HUE_OF[u.owner] ?? Math.floor(hash(u.seed * 3.1 + i) * 5)
      // tall enough to read at film distance; tin and gold petals (copper reads brown at night)
      life.blossom({ x, y: u.gy, z, h: 1.45 + hash(u.seed + i * 2.3) * 1.15, hue, owner: u.owner, seed: Math.abs(u.seed) * 3 + i, s: 1.05, tint: hash(u.seed * 5.9 + i) < 0.6 ? 2 : 0 })
      stats.blossoms++
    }
    stats.beds++
  }

  // life.blossom leans its head up to 0.45 m off its root by the seed: on a ledge, pick a seed that
  // leans it out from the wall (lz in [z0, z1]) and not far sideways
  const ledgeSeed = (base, z0 = 0.02, z1 = 0.22) => {
    for (let s = base; s < base + 4000; s++) {
      const lx = (hash(s * 1.7) - 0.5) * 0.9
      const lz = (hash(s * 2.3) - 0.5) * 0.9
      if (lz >= z0 && lz <= z1 && Math.abs(lx) < 0.14) return s
    }
    return base
  }
  // Odette's window box: a planter chip hung under her study's sill (world/city/heights.js odetteHouse:
  // sill top 0.84 m, corbels below it), its blossoms' heads at the sill line so the glass stays clear.
  // Storage-bound with her study: shut grey glass while her save fails, burst open when the freed
  // space reaches her (house_down, the two-shot with the window at frame left).
  {
    const w = at('odette.window') // the window's middle, 0.5 m proud of the front
    const fz = w.z - 0.5 // the front face
    const by = life.b
    by.box('hBody', w.x - 0.05, H + 0.33, fz + 0.36, 2.9, 0.28, 0.5)
    by.box('hInter', w.x - 0.05, H + 0.49, fz + 0.36, 2.94, 0.04, 0.54)
    for (const sx of [-1.25, 1.15]) by.box('hLead', w.x + sx, H + 0.22, fz + 0.2, 0.12, 0.26, 0.3) // its brackets
    const PL = [[-1.05, 0.26, 3], [-0.35, 0.2, 1], [0.3, 0.27, 0], [0.95, 0.22, 2]]
    PL.forEach(([dx, h, hue], i) => {
      life.blossom({ x: w.x + dx, y: H + 0.51, z: fz + 0.36, h, hue, owner: 'bash', seed: ledgeSeed(1977 + i * 97), s: 0.46, tint: i % 2 ? 2 : 0 })
      stats.blossoms++
    })
  }

  // gabbyd's fascia: blossoms on the cornice either side of GABBYD & CO. (world/city/heights.js gabbyHouse:
  // the cornice tops out 3.72 m up, 0.24 m proud of the shopfront), in every shot of her shop. They hold
  // open while her writes land and flare and snap shut on each failed one while the disk is full.
  {
    const g = at('gabby.house') // the shop's middle; the shopfront is 6 m south
    const zc = g.z + 6 + 0.24
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const dx = side * (2.25 + i * 0.42)
        life.blossom({ x: g.x + dx, y: H + 3.72, z: zc, h: 0.45 + ((i + (side > 0 ? 1 : 0)) % 3) * 0.22, hue: i === 1 ? 3 : 0, owner: 'gabbyd', seed: ledgeSeed(1400 + i * 61 + (side > 0 ? 500 : 0), 0.0, 0.18), s: 0.72, tint: i % 2 ? 0 : 2 })
        stats.blossoms++
      }
  }

  // ---------------------------------------------------------------- LED trees
  for (const t of trees) {
    if (!clear(t.x, t.z, 2.5)) continue
    const gy = K.groundY(t.x, t.z)
    const k = t.k
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + hash(t.x * 3.1 + t.z) * 6.28
      const r = i === 0 ? 0 : 0.9 * k
      life.blossom({ x: t.x + Math.cos(a) * r, y: gy, z: t.z + Math.sin(a) * r, h: (i === 0 ? 5.6 : 3.4 + hash(t.x + i) * 1.4) * k, hue: Math.floor(hash(t.z * 1.3 + i) * 5), owner: t.x < -36 && t.x > -92 ? 'default' : 'kernel', seed: Math.round(Math.abs(t.x * 7 + t.z * 3)) + i, s: 1.35 })
      stats.blossoms++
    }
    life.b.addM('sleeve', new THREE.CylinderGeometry(1, 1, 1, 16), new THREE.Matrix4().compose(new THREE.Vector3(t.x + 0.9 * k, gy + 0.55 * k, t.z - 0.6 * k), new THREE.Quaternion(), new THREE.Vector3(0.45 * k, 1.1 * k, 0.45 * k)))
  }

  // ---------------------------------------------------------------- gabbyd's roof garden (on the module his shop has grown on its roof)
  if (heroes.gabby) {
    const g = heroes.gabby
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4
      life.blossom({ x: g.cx + Math.cos(a) * g.w * 0.3, y: g.roof, z: g.cz + Math.sin(a) * g.d * 0.3, h: 0.9 + hash(i * 3.3) * 0.8, hue: i % 2 ? 0 : 3, owner: 'gabbyd', seed: 1312 + i, s: 0.8 })
      stats.blossoms++
    }
  }
  // ---------------------------------------------------------------- rooftop builders: modules still being added
  const roofs = units.filter((u) => !u.cap && u.top && u.cz > -160 && u.topW > 2.6 && u.topD > 2.6)
  const pick = []
  // the roof the Daemon Row opening (t86..90) sees at the top of frame, left of Gabby's (a cron unit's):
  // its builders are seen at work
  const SEEN = [[-173.3, -126.2]].map(([x, z]) => {
    let best = null
    let bd = 3
    for (const u of roofs) {
      const [wx, wz] = world(u, u.topX, u.topZ)
      const d = Math.hypot(wx - x, wz - z)
      if (d < bd) {
        bd = d
        best = u
      }
    }
    return best
  })
  for (const u of SEEN) if (u) pick.push(u)
  for (const u of roofs) {
    if (SEEN.includes(u)) continue
    if (u.name === 'make -j8') pick.unshift(u)
    else if (hash(u.seed * 0.13) < 0.14 && pick.length < 12) pick.push(u)
  }
  for (const u of pick) {
    const [x, z] = world(u, u.topX, u.topZ)
    const make = u.name === 'make -j8'
    const nm = make ? 16 : 5 + Math.floor(hash(u.seed) * 5)
    const w0 = Math.min(u.topW, u.topD) * 0.55
    const mods = life.stack(Math.abs(u.seed) % 997, nm, { w0: Math.max(1.4, w0 * 0.7), w1: Math.max(1.8, w0), h0: 0.7, h1: 1.4, jitter: 0.5, shelf: 0.25 })
    const store = life.pull(x, z, u.top) > 0.05
    const g0 = make ? 7 : 1 + Math.floor(hash(u.seed * 1.9) * 2)
    const rate = make ? 0.014 : 0.006 + hash(u.seed * 2.7) * 0.006
    life.site({
      x,
      y: u.top,
      z,
      mods,
      fw: w0 + 0.4,
      builders: make ? 2 : 1,
      store,
      level: (t, sys) => Math.min(nm, g0 + rate * life.growTime(x, z, t, sys, u.top)),
    })
    stats.sites++
  }

  // ---------------------------------------------------------------- vines up the chip fronts
  {
    const cands = units.filter((u) => !u.cap && u.door && u.cz > -142 && u.hb > 3 && u.top - u.gy > 7)
    let n = 0
    for (const u of cands) {
      if (n >= 7 || hash(u.seed * 0.71) > 0.3) continue
      const side = hash(u.seed * 1.1) < 0.5 ? -1 : 1
      const lx = side * (u.bw / 2 - 0.4)
      const fz = u.bd / 2 + 0.06
      const P = (a, y, b) => {
        const [x, z] = world(u, a, b)
        return new THREE.Vector3(x, y, z)
      }
      const pts = [P(lx + side * 0.9, u.gy + 0.1, fz + 1.6), P(lx, u.gy + 0.4, fz + 0.4), P(lx - side * 0.2, u.gy + u.lift + u.hb * 0.5, fz), P(lx + side * 0.15, u.gy + u.lift + u.hb, fz - 0.4), P(lx * 0.6, u.gy + u.lift + u.hb + 0.15, 0)]
      const [x, z] = world(u, 0, 0)
      life.vine(pts, { r: 0.1, f0: 0.15, rate: 0.006 + hash(u.seed) * 0.004, store: life.pull(x, z, u.gy) > 0.05, x, z })
      n++
    }
    stats.vines = n
  }

  // ---------------------------------------------------------------- fork nurseries
  {
    const init = at('init.door')
    life.nursery({ x: init.x + 3, y: K.groundY(init.x + 3, init.z + 2), z: init.z + 2, ry: -Math.PI / 2, period: 16, ph: 0.2, sync: marks.forks, path: [[init.x + 3, init.z + 4.5], [init.x + 8, init.z + 6], [init.x + 10, init.z + 2]] })
    // cron (Rota's yard): a child every 16 s, walking to the shed door (exec)
    const rd = at('rota.door')
    const ry0 = at('rota.yard')
    life.nursery({ x: ry0.x + 6.5, y: H, z: ry0.z + 3.5, ry: Math.PI, period: 16, ph: 0.55, path: [[ry0.x + 6.5, ry0.z + 2.2], [rd.x + 1.6, rd.z + 1.6], [rd.x + 0.4, rd.z + 0.6]] })
    // bash's door: a fork on the script's forks (books b0 "a fork" among them)
    // (at the Terminal Row crossing, in the tag's last shot over Dee's office: frame left, budding at 629..634)
    life.nursery({ x: 61.8, y: H, z: -107.4, ry: Math.PI, period: 40, ph: 0.62, sync: marks.forks, path: [[62.4, -104.8], [64.6, -99], [67.8, -93.8]] })
  }

  // ---------------------------------------------------------------- Library Lane: blossoms between the library chips (every process links them)
  for (let i = 0; i + 1 < libs.length; i += 2) {
    const x = (libs[i].x + libs[i + 1].x) / 2
    if (libs[i + 1].x - libs[i].x > 8) continue
    const z = libs[i].z - 0.2
    for (let k = 0; k < 2; k++) {
      const bx = x + (k ? 0.8 : -0.8)
      if (!clear(bx, z, 2.5)) continue
      life.blossom({ x: bx, y: H, z: z + (k ? 0.3 : -0.2), h: 1.3 + hash(x * 0.37 + k) * 1.1, hue: Math.floor(hash(x * 1.1 + k) * 5), owner: 'kernel', seed: Math.round(Math.abs(x * 13)) + k, s: 0.85 })
      stats.blossoms++
    }
  }
  // ---------------------------------------------------------------- herds and grove
  // the back gardens behind Daemon Row's south terrace
  life.herd({ cx: -128, cz: -95, ax: 8, az: 2, y: H, n: 6, dir: -1, seed: 12 })
  life.herd({ cx: 18, cz: -113, ax: 9, az: 5, y: H, n: 7, dir: 1, seed: 11 })
  life.grove({ x0: -34, x1: -18, z0: -104, z1: -96, y: H, n: 7, seed: 303, hmax: 6, rmax: 1.4 })

  // ---------------------------------------------------------------- porters: every write walks to the lift
  // Processes' writes go down lift 1 (write) a page at a time: DIP porters carry cream log pages from
  // the Writers' Walk along Library Lane, and from gabbyd's door up her street, to the libc ticket
  // window at the lift top. While the disk is full nothing is accepted: both files queue bumper to
  // bumper at the booth (failed_save to hangup), and a bounced writer walks home with a red reject
  // slip; once the freed space reaches the booth (house_down) the queues drain.
  {
    const head = ROAD_WALK[ROAD_WALK.length - 1]
    const full = (t, sys) => {
      const ta = life.freedAt(head[0], head[1], sys)
      return sys.pressure * (1 - smooth(ta, ta + 5, t))
    }
    life.column({ pts: ROAD_WALK, y: H, n: 22, v: 2.3, uq: 0.84, s: 0.9, jam: full, load: (i) => ({ kind: 'page', ry: (hash(i * 3.7) - 0.5) * 0.3 }) })
    life.column({ pts: ROAD_GABBY, y: H, n: 9, v: 2.5, uq: 0.72, s: 0.9, jam: full, load: (i) => ({ kind: 'page', ry: (hash(i * 5.1) - 0.5) * 0.3 }) })
    // the way home: empty-backed when writes land; while ENOSPC holds, each carries the red slip
    // (uq 1: no queue on this road, the jam value only picks the load)
    life.column({ pts: ROAD_HOME, y: H, n: 4, v: 1.9, uq: 1, s: 0.9, jam: full, load: (i, j) => (j > 0.3 ? { kind: 'ticket' } : null) })
    for (const [k, P] of Object.entries({ walk: ROAD_WALK, gabby: ROAD_GABBY, home: ROAD_HOME })) {
      let worst = Infinity
      let who = null
      for (let i = 0; i + 1 < P.length; i++) {
        const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])
        for (let u = 0; u <= L; u += 0.5) {
          const x = P[i][0] + ((P[i + 1][0] - P[i][0]) * u) / L
          const z = P[i][1] + ((P[i + 1][1] - P[i][1]) * u) / L
          MARKS.forEach((n) => {
            const a = at(n)
            const d = Math.hypot(a.x - x, a.z - z)
            if (a.z < K.Z.edge && d < worst) {
              worst = d
              who = n
            }
          })
        }
      }
      debug.pathClear[k] = [+worst.toFixed(2), who]
    }
  }

  // ---------------------------------------------------------------- the Writers' Walk's packets: slowed and clotted by the stall
  // (the Walk's two bus veins are not life.vein's: those run at a fixed speed. Here the packets ride
  // the Walk's growth clock, so they crawl at 3% amber while its writes cannot land and rush when
  // the freed space arrives.)
  if (walkVeins.length) {
    const lanes = walkVeins.map((pts) => {
      const [[x0, z0], [x1, z1]] = pts
      return { x0, z0, x1, z1, len: Math.hypot(x1 - x0, z1 - z0) }
    })
    const per = Math.max(...lanes.map((l) => Math.ceil(l.len / 14)))
    const g = new THREE.BoxGeometry(0.5, 0.03, 1.9)
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true })
    m.userData.glow = true
    const im = new THREE.InstancedMesh(g, m, lanes.length * per)
    im.name = 'board:heights:walk-packets'
    im.frustumCulled = false
    im.castShadow = false
    im.count = lanes.length * per
    life.group.add(im)
    const M4 = new THREE.Matrix4()
    const cool = lin(0.35, 0.78, 1)
    const amber = lin(1, 0.5, 0.1)
    const c = new THREE.Color()
    life.onDraw((t, sys) => {
      lanes.forEach((L, li) => {
        const mx = (L.x0 + L.x1) / 2
        const mz = (L.z0 + L.z1) / 2
        const gt = life.growTime(mx, mz, t, sys, H)
        for (let i = 0; i < per; i++) {
          // northward (toward the lane and the lifts), 7 m/s on the Walk's own clock
          const u = frac((gt * 7) / L.len + i / per + li * 0.37)
          const x = L.x0 + (L.x1 - L.x0) * u
          const z = L.z1 + (L.z0 - L.z1) * (1 - u)
          const st = life.stall(x, z, t, sys, H)
          const fade = smooth(0, 0.04, u) * (1 - smooth(0.96, 1, u))
          M4.makeTranslation(x, H + 0.085, z)
          im.setMatrixAt(li * per + i, M4)
          c.copy(cool).lerp(amber, clamp01(st * 1.2)).multiplyScalar(fade * (1.6 - 1.0 * st + 0.35 * st * Math.sin(t * 4 + i)))
          im.setColorAt(li * per + i, c)
        }
      })
      im.instanceMatrix.needsUpdate = true
      if (im.instanceColor) im.instanceColor.needsUpdate = true
    })
  }

  // ---------------------------------------------------------------- cable vines creeping along the street buses
  // enamelled copper laid along the traces, crossing them now and then; the Walk's two are
  // storage-bound (stalled through the crisis, a growth flush when the freed space arrives)
  {
    const RUNS = [
      { pts: [[-73.9, -136], [-73.9, -86.5]], store: true, f0: 0.18, rate: 0.0016 },
      { pts: [[-71.7, -86.5], [-71.7, -134]], store: true, f0: 0.12, rate: 0.0016 },
      { pts: [[-152, -122.1], [-108, -122.1]], store: false, f0: 0.25, rate: 0.0011 },
      { pts: [[61.1, -82], [61.1, -136]], store: false, f0: 0.3, rate: 0.0012 },
      { pts: [[-40, -85.2], [40, -85.2]], store: false, f0: 0.2, rate: 0.0011 },
    ]
    let n = 0
    RUNS.forEach((R, ri) => {
      const [[ax, az], [bx, bz]] = R.pts
      const L = Math.hypot(bx - ax, bz - az)
      const ux = (bx - ax) / L
      const uz = (bz - az) / L
      const pts = []
      for (let s = 0; s <= L; s += 2.4) {
        // a slow meander, and a hop over the outer trace every so often
        const off = 0.55 * Math.sin(s * 0.21 + ri * 1.7) + 0.25 * Math.sin(s * 0.67 + ri)
        const x = ax + ux * s - uz * off
        const z = az + uz * s + ux * off
        if (!clear(x, z, 1.4) || grid.hAt(x, z) > 1.0) {
          if (pts.length > 3) break
          pts.length = 0
          continue
        }
        const hop = Math.max(0, Math.sin(s * 0.33 + ri * 2.1)) ** 6 * 0.35
        pts.push(new THREE.Vector3(x, H + 0.1 + hop, z))
      }
      if (pts.length < 4) return
      const mid = pts[Math.floor(pts.length / 2)]
      life.vine(pts, { r: 0.085, f0: R.f0, rate: R.rate, store: R.store, x: mid.x, z: mid.z })
      n++
    })
    stats.lowVines = n
  }

  // ---------------------------------------------------------------- lamp pools on the card
  const iHalo = life.pools.halo.alloc(lamps.length)
  const L = new THREE.Matrix4()
  const warm = lin(1, 0.58, 0.24)
  const col = new THREE.Color()
  life.onDraw((t, sys) => {
    lamps.forEach(([x, y, z], i) => {
      const gy = y - 4.4
      if (life.vis(x, gy, z, 5) !== 1) return
      compose(L, x, gy + 0.08, z, 0, 0, 0, 4.6, 1, 4.6)
      life.pools.halo.put(iHalo + i, L, null, col.copy(warm).multiplyScalar(0.16 * (1 - 0.6 * clamp01(sys.alarm))))
    })
  })
  return { stats, debug }
}
