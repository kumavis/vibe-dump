// MOTHERBOARD TOWN, the film city: THE INODE YARD's own life (helpers for board/yard.js).
//
// The yard is the disk, and its inhabitants are files at work. Everything here
// reads the yard's LOCAL free clock as well as life.js's: the free-wave proper
// (life.freedAt) starts at house_down b0 at 0.465, after the shot of the old
// house folding has cut, so the yard's own recovery starts from the hidden
// house the moment its plaque reads FREED (marks.freeA - 0.6) and spreads at
// 12 m/s; it never moves life.freeAt.
//
//   yardLife(K, o) -> { lf, heap, fd3, draw(t, sys, life), update(state) }
//     lf.freeAt(x, z)            the local clock: when recovery reaches a spot
//     lf.stall(x, z, t, sys, y)  0..1 stalled now (life.pull x pressure, lifted locally)
//     lf.growTime(x, z, t, sys, y)  life.growTime's closed form on the local clock
//
//   houses inhabited: each decor house's LED windows flicker with its owner's
//     I/O (dim in the stall, a flash as the space comes back); porters walk
//     door to door along the lanes with pages (writes) and blocks (reads),
//     queueing at the doors while the disk is full; bounced writes leave with
//     red reject slips; LED blossoms on the lids of lit houses, 0201 moss and
//     dust on the cold ones; a builder appending slabs to one house's lid
//   a bed of blossoms along the hero row's lane (it bursts open as the old
//     house folds); dust against the walls (clears from the hidden house out)
//   the HEAP: gabby.log's pages on the hidden house's lid on two NAND slabs,
//     cream sheets with striated edges and printed log lines; its pages tip off
//     north-west as the house folds (top first), land flat and are freed
//   fd 3: gabbyd's bodge wire laid on the ground like the diary tape: down
//     the street, over the lip, glued down the cliff face, along the board to
//     the hidden house, up its back wall to the heap; mites walk it like an
//     ant trail of pages. Hidden while the director draws its own fd 3 string
//     (newsstand from b2, hangup).
//
// Determinism: hash() scatters; everything drawn is a function of (t, sys,
// the plan house's fold) alone.
import * as THREE from 'three'
import { YARD } from '../city/yard.js'
import { G, mat, hash, lin, clamp01, smooth, compose, frac, lerp, RED } from './kit.js'
import { HS } from './yard.house.js'

const HUES = [lin(1, 0.62, 0.26), lin(0.35, 1, 0.45), lin(0.35, 0.78, 1), lin(1, 0.9, 0.72), lin(1, 0.72, 0.16)]
const PETAL_TINT = [lin(1, 0.72, 0.36), lin(0.92, 0.5, 0.3), lin(0.86, 0.86, 0.82)]
const PET = 5
// a file's owner -> the process rhythm its I/O keeps (life.activity)
export const RHYTHM = { root: 'init', syslog: 'cron', juno: 'bash', gabby: 'gabbyd', www: 'eth0', odette: 'bash' }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z)

// ∫ pressure dt (life.js's, for the local growth clock)
function pressureInt(m, x) {
  if (x <= m.pA) return 0
  const D = m.pB - m.pA
  if (x <= m.pB) {
    const U = (x - m.pA) / D
    return D * (U * U * U - (U * U * U * U) / 2)
  }
  return D * 0.5 + (x - m.pB)
}

// a centripetal spline through a polyline with chamfered corners (so it lies flat and turns round)
function laidCurve(pts, ch = 0.35) {
  const out = [pts[0]]
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1]
    const p = pts[i]
    const c = pts[i + 1]
    const da = p.clone().sub(a)
    const dc = c.clone().sub(p)
    const k = Math.min(ch, da.length() * 0.4, dc.length() * 0.4)
    out.push(p.clone().sub(da.normalize().multiplyScalar(k)))
    out.push(p.clone().add(dc.normalize().multiplyScalar(k)))
  }
  out.push(pts[pts.length - 1])
  return new THREE.CatmullRomCurve3(out, false, 'centripetal')
}

export function yardLife(K, { b, heroes, decor, laneZ }) {
  const { life, paper } = K
  const U15 = K.Y.upper
  const m = life.marks
  const P = life.pools
  const H = paper.house('gabby.hidden')
  const roof = H.roofTop.clone()
  const hx = roof.x
  const hz = roof.z

  // ---------------------------------------------------------------- the local clock
  const TY0 = m.freeA - 0.6
  const YV = 12
  const freeAt = (x, z) => TY0 + Math.hypot(x - hx, z - hz) / YV
  function stall(x, z, t, sys, y = U15) {
    const w = life.pull(x, z, y) * sys.pressure
    if (w <= 0) return 0
    const ta = Math.min(freeAt(x, z), life.freedAt(x, z, sys))
    return w * (1 - smooth(ta, ta + 1.0, t))
  }
  function growTime(x, z, t, sys, y = U15) {
    const w = 0.97 * life.pull(x, z, y)
    if (w <= 0) return t
    const ta = Math.min(freeAt(x, z), life.freedAt(x, z, sys))
    const lost = w * pressureInt(m, Math.min(t, ta))
    if (t <= ta) return t - lost
    return t - lost * (1 - smooth(ta, ta + 5, t))
  }
  const lf = { vis: life.vis, freeAt, stall, growTime }
  const act = (owner, t, sys, seed) => life.activity(RHYTHM[owner] || 'bash', t, sys, seed)

  // ---------------------------------------------------------------- the decor windows (one uniform per house)
  const ND = decor.length
  const uDw = { value: new Array(ND).fill(0) }
  const dwin = new THREE.MeshBasicMaterial({ color: 0xffffff })
  dwin.userData.glow = true
  dwin.onBeforeCompile = (sh) => {
    sh.uniforms.uDw = uDw
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDw = uv.x;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uDw[${ND}];\nvarying float vDw;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  {
    float L = 0.0;
    for (int i = 0; i < ${ND}; i++) if (abs(vDw - float(i)) < 0.5) L = uDw[i];
    diffuseColor.rgb = mix(vec3(0.05, 0.05, 0.056), vec3(2.1, 1.12, 0.42) * (0.35 + 0.65 * min(L, 1.6)), smoothstep(0.03, 0.2, L));
  }`,
      )
  }
  dwin.customProgramCacheKey = () => 'boardYardDecorWin'

  // ---------------------------------------------------------------- porters door to door
  const doorOf = (d) => [d.x, d.z + YARD.hd / 2 + 0.35]
  const laneOf = (d) => laneZ(d.z) - (d.row === 0 || d.row === 4 ? 1.3 : 1.0)
  const ROUTES = [
    [3, 1, 'page'],
    [0, 2, 'chip'],
    [7, 4, 'page'],
    [6, 5, 'chip'],
    [12, 10, 'page'],
    [9, 11, 'chip'],
    [14, 13, 'page'],
  ]
  for (const [ia, ib, kind] of ROUTES) {
    const A = decor[ia]
    const B = decor[ib]
    const [xa, za] = doorOf(A)
    const [xb, zb] = doorOf(B)
    const zl = laneOf(A)
    life.column({
      pts: [[xa, za], [xa, zl], [xb, zl], [xb, zb]],
      y: U15,
      n: 2,
      v: 1.5,
      uq: 0.55,
      s: 0.6,
      // while the disk is full they queue at the door they are writing to
      jam: (t, sys) => (kind === 'page' ? 0.95 : 0.6) * stall(xb, zb, t, sys),
      load: (i) => ({ kind, ry: hash(ia * 3 + i) * 0.3 }),
    })
  }
  // bounced writes: out of two doors with a red reject slip, while the disk is full
  for (const [i, dx] of [[10, 7], [4, -5]]) {
    const D = decor[i]
    const [x, z] = doorOf(D)
    const zl = laneOf(D) + 0.45
    life.column({ pts: [[x + 0.3, z], [x + 0.3, zl], [x + dx, zl]], y: U15, n: 2, v: 1.4, uq: 0.95, s: 0.6, load: () => ({ kind: 'ticket' }), only: (t, sys) => stall(x, z, t, sys) > 0.5 })
  }

  // ---------------------------------------------------------------- blossoms (on the local clock)
  const BL = []
  function blossom({ x, y, z, h, hue, owner, seed, s = 0.75 + hash(seed * 6.1) * 0.3 }) {
    const lx = (hash(seed * 1.7) - 0.5) * 0.5
    const lz = (hash(seed * 2.3) - 0.5) * 0.5
    const head = V3(x + lx, y + h, z + lz)
    for (const [dx, extra] of [[-0.1, 0], [0.1, 0.2]]) {
      const base = V3(x + dx, y, z)
      const kink = V3(x + dx * 1.6 + lx * 0.3, y + h * 0.33 + extra * 0.3, z + lz * 0.3)
      const top = V3(head.x + dx * 0.9, head.y - 0.02, head.z)
      b.addM('stalk', G.box, rodMat(base, kink, 0.04))
      b.addM('stalk', G.box, rodMat(kink, top, 0.04))
      b.addM('gold', G.cyl(10), mat(x + dx, y + 0.02, z, 0, 0, 0, 0.22, 0.04, 0.22))
    }
    b.addM('tin', G.cyl(14), mat(head.x, head.y + 0.02, head.z, 0, 0, 0, 0.28, 0.07, 0.28))
    const Bl = { x: head.x, y: head.y + 0.06, y0: y, z: head.z, owner, seed, hue: HUES[hue % 5], tint: PETAL_TINT[Math.floor(hash(seed * 8.3) * 3)], ph: hash(seed * 4.1) * 6.28, w: 0.5 + hash(seed * 5.3) * 0.7, s }
    Bl.iLed = P.led.alloc()
    Bl.iHalo = P.halo.alloc()
    Bl.iPet = P.petal.alloc(PET)
    BL.push(Bl)
    return Bl
  }
  const rodMat = (a, c, r) => {
    const d = c.clone().sub(a)
    const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())
    return new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, V3(r, d.length(), r))
  }
  const lidY = U15 + HS.WT + HS.LID
  // the director's ground-level lenses in the yard (cold_open, books, not_its_name, newsstand, house_down):
  // nothing grows within 6.5 m of them
  const LENS = [[-177.5, -6.2], [-171.4, 1.9], [-166.9, 12.8], [-170.7, -6.1], [-165.9, -1.8], [-178.3, -29.5], [-157.3, -4.5]]
  const clear = (x, z, r = 6.5) => LENS.every(([lx, lz]) => Math.hypot(x - lx, z - lz) > r)
  // on the lids of the lit houses (one or two each)
  decor.forEach((d, i) => {
    if (!d.lit || !clear(d.x, d.z, 5)) return
    blossom({ x: d.x + 1.15, y: lidY, z: d.z + 0.95, h: 0.55 + hash(i * 3.1) * 0.4, hue: Math.floor(hash(i * 1.9) * 5), owner: d.owner, seed: 300 + i * 7 })
    if (hash(i * 5.7) > 0.4) blossom({ x: d.x - 1.2, y: lidY, z: d.z + 0.25, h: 0.45 + hash(i * 2.3) * 0.35, hue: Math.floor(hash(i * 4.9) * 5), owner: d.owner, seed: 400 + i * 7 })
  })
  // the hero row's lane, along its south edge (the old house's neighbours)
  {
    const zA = laneZ(YARD.rows[2])
    for (let k = 0; k < 11; k++) {
      const x = lerp(-195.5, -168.6, (k + 0.3 + 0.4 * hash(k * 3.3)) / 11)
      const z = zA + 0.85 + 0.2 * hash(k * 1.1)
      if (!clear(x, z)) continue
      blossom({ x, y: U15, z, h: 0.8 + 0.6 * hash(k * 2.7), hue: Math.floor(hash(k * 6.1) * 5), owner: ['gabby', 'syslog', 'juno', 'root'][k % 4], seed: 500 + k * 11 })
    }
  }
  // along the east guide's edge, where the wides look (clear of the tile bed)
  for (let k = 0; k < 14; k++) {
    const z = k < 5 ? lerp(-31.5, -21.0, (k + 0.5) / 5) : lerp(-6.0, 13.5, (k - 4.5) / 9)
    const x = -168.9 + (hash(k * 7.7) - 0.5) * 0.6
    if (!clear(x, z, 5.5)) continue
    blossom({ x, y: U15, z: z + (hash(k * 2.2) - 0.5) * 0.8, h: 0.8 + 0.9 * hash(k * 4.4), hue: Math.floor(hash(k * 9.1) * 5), owner: k % 2 ? 'root' : 'syslog', seed: 700 + k * 13 })
  }
  function drawBlossoms(t, sys) {
    const col = new THREE.Color()
    const L = new THREE.Matrix4()
    for (const Bl of BL) {
      const v = life.vis(Bl.x, Bl.y, Bl.z, 1)
      if (!v) continue
      const st = stall(Bl.x, Bl.z, t, sys, Bl.y0)
      const a = act(Bl.owner, t, sys, Bl.seed)
      const breath = 0.5 + 0.5 * Math.sin(t * Bl.w + Bl.ph)
      let open = clamp01((1 - st) * (0.25 + 0.5 * a + 0.25 * breath))
      // the space comes back: a burst, then they settle
      const ta = freeAt(Bl.x, Bl.z)
      if (t > ta && sys.pressure > 0.5) open = clamp01(open + 0.75 * Math.exp(-(t - ta) * 0.55))
      open *= 1 - sys.alarm
      const s = Bl.s
      compose(L, Bl.x, Bl.y, Bl.z, 0, 0, 0, 0.24 * s, 0.28 * s, 0.24 * s)
      if (sys.alarm > 0.05) col.setRGB(0.04 + 3.2 * sys.alarm * (0.6 + 0.4 * Math.sin(t * 18 + Bl.ph)), 0.03, 0.04)
      else {
        const lit = smooth(0.05, 0.6, open)
        const k = (0.04 + 2.5 * Math.pow(open, 1.6)) * lit
        col.copy(Bl.hue).multiplyScalar(k)
        col.r += 0.045 * (1 - lit)
        col.g += 0.045 * (1 - lit)
        col.b += 0.047 * (1 - lit)
      }
      P.led.put(Bl.iLed, L, null, col)
      if (v === 1) {
        compose(L, Bl.x, Bl.y0 + 0.04, Bl.z, 0, 0, 0, 1.4 * s * (0.4 + open), 1, 1.4 * s * (0.4 + open))
        P.halo.put(Bl.iHalo, L, null, col.multiplyScalar(0.05))
        const ang = lerp(1.45, 0.22, open)
        for (let q = 0; q < PET; q++) {
          const aa = (q / PET) * Math.PI * 2 + Bl.ph
          compose(L, Bl.x + Math.cos(aa) * 0.2 * s, Bl.y + 0.05, Bl.z - Math.sin(aa) * 0.2 * s, aa + Math.PI / 2, Math.PI / 2 - ang, 0, 0.75 * s, 0.75 * s, 0.75 * s)
          P.petal.put(Bl.iPet + q, L, null, col.copy(Bl.tint).lerp(lin(0.32, 0.32, 0.31), st * 0.8))
        }
      }
    }
  }

  // ---------------------------------------------------------------- moss: 0201 parts settling on the cold lids (static)
  decor.forEach((d, i) => {
    if (d.lit) return
    for (let c = 0; c < 3; c++) {
      const r = (q) => hash(i * 17.3 + c * 5.1 + q * 0.71)
      const cx = d.x + (r(1) - 0.5) * 2.4
      const cz = d.z + (r(2) - 0.5) * 2.0
      if (Math.hypot(cx - d.x, cz - d.z) < 0.55) continue
      for (let k = 0; k < 11; k++) {
        const q = (n) => hash(i * 7.7 + c * 3.1 + k * 1.37 + n * 0.53)
        const a = q(1) * 6.28
        const rr = Math.sqrt(q(2)) * 0.42
        b.addM(q(3) > 0.3 ? 'moss' : 'epoxy', G.box, mat(cx + Math.cos(a) * rr, lidY + 0.035, cz + Math.sin(a) * rr, q(4) * 3.14, 0, 0, 0.16, 0.07, 0.08))
      }
    }
  })

  // ---------------------------------------------------------------- dust: drifts against the walls and on the cold lids
  const DUST = []
  {
    const walls = YARD.rows.flatMap((z) => YARD.cols.map((x) => ({ x, z, hw: YARD.hw / 2 + 0.95, hd: YARD.hd / 2 + 0.15 })))
    const seed = 17
    for (let i = 0, made = 0; i < 2400 && made < 200; i++) {
      let x = lerp(-198.5, -167.5, hash(seed + i * 2.71))
      let z = lerp(-32.5, 16, hash(seed + i * 3.97))
      if (hash(seed + i * 8.3) < 0.7) {
        let best = walls[0]
        let bd = Infinity
        for (const w of walls) {
          const dd = Math.hypot(x - w.x, z - w.z)
          if (dd < bd) {
            bd = dd
            best = w
          }
        }
        if (Math.abs(x - best.x) / best.hw > Math.abs(z - best.z) / best.hd) x = best.x + Math.sign(x - best.x || 1) * (best.hw + 0.2 + hash(seed + i * 4.4) * 1.4)
        else z = best.z + Math.sign(z - best.z || 1) * (best.hd + 0.2 + hash(seed + i * 4.4) * 1.2)
      }
      if (walls.some((w) => Math.abs(x - w.x) < w.hw && Math.abs(z - w.z) < w.hd)) continue
      DUST.push({ x, y: U15, z, r: 0.18 + Math.pow(hash(seed + i * 5.3), 2) * 0.6, ry: hash(seed + i * 7.9) * 6.28, i: P.dust.alloc() })
      made++
    }
    // on the lids of the cold houses (and the old house's neighbours)
    decor.forEach((d, n) => {
      const k = d.lit ? 2 : 7
      for (let j = 0; j < k; j++) {
        const q = (s) => hash(n * 13.1 + j * 2.9 + s * 0.37)
        const x = d.x + (q(1) - 0.5) * 3.0
        const z = d.z + (q(2) - 0.5) * 2.6
        if (Math.hypot(x - d.x, z - d.z) < 0.45) continue
        DUST.push({ x, y: lidY, z, r: 0.14 + q(3) * 0.3, ry: q(4) * 6.28, i: P.dust.alloc() })
      }
    })
  }
  function drawDust(t, sys) {
    const L = new THREE.Matrix4()
    const age = clamp01((t - m.pB + 30) / 330)
    for (const D of DUST) {
      if (!life.vis(D.x, D.y, D.z, 1)) continue
      const st = stall(D.x, D.z, t, sys, D.y)
      const s = st * (0.45 + 0.55 * age)
      if (s < 0.04) continue
      compose(L, D.x, D.y + 0.03, D.z, D.ry, 0, 0, D.r * s * 1.4, D.r * s * 0.45, D.r * s)
      P.dust.put(D.i, L)
    }
  }

  // ---------------------------------------------------------------- a builder appending to one house (decor 12, no wire on its pin)
  {
    const d = decor[12]
    const mods = []
    let y = 0
    for (let k = 0; k < 5; k++) {
      const h = k === 0 ? 0.18 : 0.34
      mods.push({ x: 0, y: y + h / 2, z: 0, w: k === 0 ? 2.2 : 2.0 - 0.06 * k, h, d: k === 0 ? 1.45 : 1.35 - 0.04 * k, ry: 0.03 * (k % 2), kind: 'body', frame: k > 0 })
      y += h
    }
    // (set back on the lid so the scaffold's walk plank, which hangs 0.85 m under
    // the growth front at the site's +z, stays inside the package while the stack is low)
    life.site({ x: d.x - 0.15, y: lidY, z: d.z - 0.8, mods, fw: 1.6, fd: 0.8, builders: 2, store: true, level: (t, sys) => 5 * clamp01((growTime(d.x, d.z, t, sys) - 20) / 150) })
  }

  // ---------------------------------------------------------------- the heap: gabby.log's pages on two NAND slabs
  const NP = 28
  const pages = []
  {
    let y = 0.48
    for (let k = 0; k < NP; k++) {
      const r = (q) => hash(11 * 13.7 + k * 3.31 + q * 0.917)
      const h = 0.42 + 0.32 * r(3)
      pages.push({
        k,
        w: 1.95 + 0.35 * r(1),
        d: 1.7 + 0.35 * r(2),
        h,
        x: (r(4) - 0.5) * 0.34 - k * 0.012,
        y: y + h / 2,
        z: (r(5) - 0.5) * 0.28,
        ry: (r(6) - 0.5) * 0.36,
        // where it lands when it tips off (north-west, behind the folding house)
        lx: lerp(-2.6, 1.0, r(7)),
        lz: -lerp(2.5, 4.4, r(8)),
        lry: r(9) * 6.28,
        tint: 0.9 + 0.1 * r(10),
      })
      y += h * 0.97
    }
  }
  const heapGeo = new THREE.BoxGeometry(1, 1, 1)
  {
    // the top face shows the printed sheet (upper half of the texture), the sides the stacked edges (lower half)
    const uv = heapGeo.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const top = Math.floor(i / 4) === 2
      uv.setY(i, top ? 0.5 + 0.5 * uv.getY(i) : 0.5 * uv.getY(i))
    }
  }
  const heapMat = new THREE.MeshStandardMaterial({ map: pageTexture(), roughness: 0.84, metalness: 0 })
  const heap = new THREE.InstancedMesh(heapGeo, heapMat, NP)
  heap.name = 'board:yard:heap'
  heap.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3).fill(1), 3)
  heap.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  heap.frustumCulled = false
  heap.castShadow = true
  heap.receiveShadow = true
  heap.count = 0
  K.root.add(heap)
  const heapRec = { x: hx - 0.25, z: hz, y: lidY, pages, mesh: heap, level: 0 }
  const _q = new THREE.Quaternion()
  const _e = new THREE.Euler()
  const _p = new THREE.Vector3()
  const _s = new THREE.Vector3()
  function drawHeap(t, sys) {
    const L = new THREE.Matrix4()
    const col = new THREE.Color()
    const f = H.state?.fold ?? 0
    const y0 = heroes.lidTop('gabby.hidden')
    heapRec.y = y0
    const grown = Math.min(NP, 6 + 22 * clamp01(Math.min(t, m.fd3Close) / m.fd3Close))
    heapRec.level = grown
    const kf = Math.floor(grown)
    const fr = grown - kf
    let n = 0
    if (!life.vis(heapRec.x, y0 + 6, hz, 14) && f <= 0) {
      heap.count = 0
      return
    }
    const X = heapRec.x
    for (const pg of pages) {
      if (pg.k > kf) break
      let dy = 0
      let sc = 1
      if (pg.k === kf) {
        if (fr < 0.12) continue
        dy = (1 - smooth(0.12, 0.86, fr)) * 2.6
        sc = 0.7 + 0.3 * smooth(0.12, 0.5, fr)
      }
      // tip off as the house folds: the top first
      const rel = 0.03 + 0.62 * ((kf - pg.k) / Math.max(1, kf))
      const s = clamp01((f - rel) / 0.24)
      let px = X + pg.x
      let py = y0 + pg.y + dy
      let pz = hz + pg.z
      let ry = pg.ry
      let tilt = 0
      let hh = pg.h * sc
      if (s > 0) {
        const lx = hx + pg.lx
        const lz = hz + pg.lz
        const ly = U15 + 0.07 + (pg.k % 4) * 0.02
        const e = s * s * (3 - 2 * s)
        px = lerp(px, lx, e)
        pz = lerp(pz, lz, e)
        py = lerp(py, ly, s * s) + 1.4 * s * (1 - s)
        ry = lerp(pg.ry, pg.lry, e)
        tilt = Math.sin(Math.PI * s) * (0.6 + 0.5 * hash(pg.k * 2.1))
        // a freed page lands as a flat sheet
        hh = lerp(pg.h, 0.1, e)
        // and is gone once the space reaches it
        const ta = freeAt(lx, lz) + 0.3 + hash(pg.k * 4.7) * 1.4
        const t1 = Math.max(ta, 0)
        sc *= s < 1 ? 1 : 1 - smooth(t1, t1 + 0.7, t)
        if (sc < 0.02) continue
      }
      _e.set(tilt, ry, tilt * 0.4, 'YXZ')
      _q.setFromEuler(_e)
      L.compose(_p.set(px, py, pz), _q, _s.set(pg.w * sc, hh, pg.d * sc))
      heap.setMatrixAt(n, L)
      heap.setColorAt(n, col.setRGB(pg.tint, pg.tint * 0.955, pg.tint * 0.86))
      n++
    }
    heap.count = n
    heap.instanceMatrix.needsUpdate = true
    heap.instanceColor.needsUpdate = true
    // the NAND slabs it stands on (they stay with the lid)
    if (life.vis(X, y0, hz, 3)) {
      for (const [k, w, d, yy, r] of [[0, 2.7, 2.1, 0.12, 0.08], [1, 2.4, 1.9, 0.36, -0.12]]) {
        compose(L, X + 0.05 * k, y0 + yy, hz, r, 0, 0, w, 0.2, d)
        P.ceramic.push(L)
        compose(L, X + 0.05 * k, y0 + yy, hz, r, 0, 0, w - 0.1, 0.21, d - 0.1)
        P.body.push(L)
        for (const sgn of [-1, 1]) {
          compose(L, X + 0.05 * k + Math.sin(r) * sgn * (d / 2 + 0.12), y0 + yy - 0.06, hz + Math.cos(r) * sgn * (d / 2 + 0.12), r, 0, 0, w - 0.35, 0.05, 0.26)
          P.rod.push(L)
        }
      }
      // deleted, still written: a red LED on top while it grows
      if (f < 0.25 && kf > 0) {
        const tp = pages[Math.min(kf, NP) - 1]
        compose(L, X + tp.x, y0 + tp.y + tp.h / 2 + 0.05, hz + tp.z, 0, 0, 0, 0.3)
        P.led.push(L, null, col.copy(RED.led).multiplyScalar((0.7 + 0.3 * Math.sin(t * 2.2)) * (1 - f * 4)))
      }
    }
  }

  // ---------------------------------------------------------------- fd 3: the bodge wire, laid on the ground
  const gw = paper.anchor('gabby.window')
  const Yh = K.Y.heights
  const XW = -161.4 // down the face west of lift 1's shaft, clear of its cage
  const XS = -165.9 // south along the board, east of the crane's guide
  const zN = laneZ(YARD.rows[1]) // the lane behind the hidden house
  const xB = hx + 0.9
  const zBack = hz - HS.D / 2 - 0.06
  const lidW = lidY + 0.04
  const fd3 = laidCurve([
    V3(gw.x, gw.y - 0.1, gw.z + 0.3),
    V3(gw.x, Yh + 0.06, gw.z + 0.45),
    V3(gw.x - 0.6, Yh + 0.06, gw.z + 2.2),
    V3(-159.05, Yh + 0.06, -113.5),
    V3(-159.05, Yh + 0.06, -68.0),
    V3(XW, Yh + 0.06, -66.6),
    V3(XW, Yh + 0.36, -64.75),
    V3(XW, Yh + 0.12, -63.9),
    V3(XW, U15 + 0.3, -63.86),
    V3(XW, U15 + 0.06, -63.3),
    V3(XS, U15 + 0.06, -60.4),
    V3(XS, U15 + 0.06, zN),
    V3(xB, U15 + 0.06, zN),
    V3(xB, U15 + 0.06, zBack),
    V3(xB, lidY - 0.12, zBack),
    V3(xB, lidW, zBack + 0.35),
    V3(hx - 0.1, lidW, hz - 0.7),
  ], 0.4)
  const fd3Len = fd3.getLength()
  const fd3Mat = new THREE.MeshPhysicalMaterial({ color: '#b0582c', metalness: 0.65, roughness: 0.58, clearcoat: 0.5, clearcoatRoughness: 0.45 })
  const fd3Mesh = new THREE.Mesh(new THREE.TubeGeometry(fd3, Math.round(fd3Len * 4), 0.06, 6, false), fd3Mat)
  fd3Mesh.name = 'board:yard:fd3'
  fd3Mesh.castShadow = false
  fd3Mesh.receiveShadow = true
  K.root.add(fd3Mesh)
  // solder dots where it is glued down (every few metres)
  for (let s = 2; s < fd3Len - 1; s += 3.2) {
    const p = fd3.getPointAt(s / fd3Len)
    b.addM('solder', G.sphere, mat(p.x, p.y, p.z, 0, 0, 0, 0.12, 0.1, 0.12))
  }
  let fd3Show = true
  life.mites({ curve: () => (fd3Show ? fd3 : null), n: 26, rate: 0.006 })
  function update(state) {
    const sc = state.scene?.id
    // the director's own fd 3 string is the clue from newsstand b2, and in the hangup
    fd3Show = !((sc === 'newsstand' && (state.beatIndex ?? 0) >= 2) || sc === 'hangup')
  }

  // ---------------------------------------------------------------- per frame
  function draw(t, sys) {
    // the decor windows: lit with the owner's I/O, dim in the stall, a flash as the space comes back
    decor.forEach((d, i) => {
      const a = act(d.owner, t, sys, d.seed)
      const st = stall(d.x, d.z, t, sys)
      const ta = freeAt(d.x, d.z)
      const flash = t > ta && sys.pressure > 0.5 ? Math.exp(-(t - ta) * 1.1) : 0
      let L
      if (d.lit) L = 0.9 * (0.4 + 0.6 * a) * (1 - 0.6 * st) + 0.8 * flash
      else L = Math.max(0, a - 0.82) * 4 * (1 - st) + 0.5 * flash
      uDw.value[i] = L
    })
    drawBlossoms(t, sys)
    drawDust(t, sys)
    drawHeap(t, sys)
    fd3Mesh.visible = sys.fd3 > 0.5 && fd3Show
  }
  return { lf, heap: heapRec, fd3, dwin, draw, update }
}

// the heap's sheet: printed log lines on top (upper half), stacked sheet edges on the sides (lower half)
function pageTexture() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  // the top: a printed page
  g.fillStyle = '#f3ecda'
  g.fillRect(0, 0, S, S / 2)
  g.fillStyle = '#2b3a5a'
  g.font = '600 15px Menlo, monospace'
  g.textBaseline = 'top'
  const lines = ['gabbyd[1312]: wrote 4096 B', 'write(3, buf, 4096) = 4096', 'gabby.log  +4K  (deleted)', 'fd 3 -> /var/log/gabby.log', 'gabbyd[1312]: tick 88812', 'write(3, ...) = -1 ENOSPC']
  for (let i = 0; i < 12; i++) {
    g.globalAlpha = 0.55 + 0.3 * hash(i * 1.3)
    g.fillText(lines[i % lines.length], 22, 18 + i * 19)
  }
  g.globalAlpha = 1
  g.strokeStyle = 'rgba(160,80,70,0.45)'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(14, 0)
  g.lineTo(14, S / 2)
  g.stroke()
  // the sides: the edges of stacked sheets
  g.fillStyle = '#ece3cc'
  g.fillRect(0, S / 2, S, S / 2)
  for (let y = S / 2; y < S; y += 3) {
    const k = hash(y * 0.73)
    g.fillStyle = k > 0.6 ? 'rgba(120,100,70,0.32)' : k > 0.3 ? 'rgba(255,255,250,0.5)' : 'rgba(150,130,100,0.2)'
    g.fillRect(0, y, S, 1)
  }
  for (let i = 0; i < 40; i++) {
    const x = hash(i * 3.1) * S
    g.fillStyle = 'rgba(110,95,70,0.12)'
    g.fillRect(x, S / 2, 1 + hash(i) * 3, S / 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
