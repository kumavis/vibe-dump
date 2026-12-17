// MOTHERBOARD TOWN, the kernel: THE GROWTH, the kernel's own living parts,
// rewritten every frame from (t, sys) alone (kit.js Pools the kernel owns, so
// they never crowd the shared life pools).
//
//   G.coral(x, y, z, s, seed)       a tinned-wire coral head that GROWS on the
//                                   growth clock (life.growTime): a tapered trunk,
//                                   then branch levels 0..3 each born after its
//                                   parent, base-anchored (a branch lengthens
//                                   from its joint), a solder bead at every
//                                   joint; the outermost tips bud LEDs. Near the
//                                   storage the clock runs at 3% while the disk
//                                   is full (the heads stand half-grown, their
//                                   buds grey glass) and the lost time is repaid
//                                   in a flush when the free-wave arrives.
//   G.sprout(x, y, z, h, o)         an 0603 LED on two thin leads that blinks
//                                   with its owner; stalled, it bends over and
//                                   goes to grey glass; the free-wave flashes it
//   G.moss(x0, x1, z0, z1, y, n, seed, { ring })   0201/0402 moss: tiny passives
//                                   strewn in a band round a part's base (static)
//   G.burst(x, z, t, sys)           the free-wave's flash at a spot (0..1)
// Everything is a pure function of t and sys (no accumulated state); the
// camera only culls (life.vis).
import * as THREE from 'three'
import { Pool, GEO, hash, smooth, clamp01, compose } from './kit.js'

const UP = new THREE.Vector3(0, 1, 0)
// a low-poly 0603 / 3 mm LED for the buds and sprouts (36 triangles; the life
// pools' 5 mm LED is 80, too many for a reef of them)
const DISC = new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2)
const BUD = (() => {
  const a = new THREE.CylinderGeometry(1, 1.05, 0.9, 6, 1, true).translate(0, 0.45, 0).toNonIndexed()
  const c = new THREE.SphereGeometry(1, 6, 2, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.9, 0).toNonIndexed()
  const g = new THREE.BufferGeometry()
  const pa = a.attributes.position.array
  const pc = c.attributes.position.array
  const pos = new Float32Array(pa.length + pc.length)
  pos.set(pa, 0)
  pos.set(pc, pa.length)
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
})()
// branch birth windows (growth-clock seconds) by level: L0 and most of L1 are
// grown before the film starts; L2 grows through the night's first act; L3 is
// the budding, still being added to at the tag
const BORN = [[-420, -300], [-240, -90], [-70, 280], [180, 560]]
const DUR = [8, 10, 14, 16]

export function kernelGrowth(K) {
  const { life, M } = K
  if (!M.kTin) M.kTin = new THREE.MeshStandardMaterial({ color: '#b3b0a8', metalness: 1, roughness: 0.46, envMapIntensity: 0.55 })
  const mk = (name, geo, material, dyn, o = {}) => {
    const p = new Pool(`kernel:${name}`, geo, material, 0, { dyn, ...o })
    K.root.add(p.mesh)
    return p
  }
  const P = {
    branch: mk('branch', GEO.taper, M.kTin, 3000),
    branchC: mk('branchC', GEO.taper, M.kCopper, 1800),
    bead: mk('bead', GEO.lowSphere, M.kSolder, 2400, { shadow: false }),
    stalk: mk('stalk', GEO.cbox, M.kLead, 1800, { shadow: false }),
    led: mk('led', BUD, M.led, 2400, { color: true, shadow: false }),
  }
  const heads = []
  const sprouts = []
  const b = K.build({ shadows: false })

  // ---------------------------------------------------------------- coral heads
  function coral(x, y, z, s = 1, seed = 1, { levels = 4, spread = 1 } = {}) {
    const r = (q) => hash(seed * 3.71 + q * 1.37)
    const H = { x, y, z, s, segs: [], rad: 9 * s, copper: r(31) < 0.2 }
    // the root: a gold pad and a solder collar (static)
    b.addM('kPad', GEO.cyl, new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.005, z), new THREE.Quaternion(), new THREE.Vector3(0.95 * s, 0.04, 0.95 * s)))
    const add = (a, dir, L, rad, lvl, tb, k) => {
      const q = new THREE.Quaternion().setFromUnitVectors(UP, dir)
      const sg = { a: a.clone(), dir: dir.clone(), q, L, r: rad, lvl, tb, dur: DUR[Math.min(3, lvl)] * (0.8 + 0.4 * r(k * 1.9)), kids: 0 }
      H.segs.push(sg)
      return sg
    }
    const trunkTop = new THREE.Vector3(x + (r(1) - 0.5) * 0.7 * s, y + 2.8 * s, z + (r(2) - 0.5) * 0.7 * s)
    const tdir = trunkTop.clone().sub(new THREE.Vector3(x, y, z))
    const trunk = add(new THREE.Vector3(x, y, z), tdir.clone().normalize(), tdir.length(), 0.27 * s, -1, -600, 0)
    trunk.dur = 1
    const grow = (parent, lvl, k) => {
      if (lvl >= levels) return
      const p = parent.a.clone().addScaledVector(parent.dir, parent.L)
      const n = lvl === 0 ? 4 : lvl === 1 ? 3 : 2 + (r(k * 5 + 1) < 0.45 ? 1 : 0)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r(k * 7 + i) * 1.6
        const tilt = (lvl === 0 ? 0.55 + 0.4 * r(k * 11 + i) : 0.35 + 0.45 * r(k * 11 + i)) * spread
        const d = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)).lerp(parent.dir, 0.3).normalize()
        const L = 2.3 * s * Math.pow(0.68, lvl) * (0.75 + 0.5 * r(k * 13 + i))
        const [b0, b1] = BORN[lvl]
        const tb = Math.max(parent.tb + parent.dur * 0.9, b0 + (b1 - b0) * r(k * 17 + i))
        const sg = add(p, d, L, parent.r * (lvl === 0 ? 0.7 : 0.62), lvl, tb, k * 3 + i)
        parent.kids++
        grow(sg, lvl + 1, k * 3 + i + 1)
      }
    }
    grow(trunk, 0, seed)
    // the buds: every joint from level 1 out (a bud opens as its branch
    // completes; the outermost are the brightest)
    H.tips = H.segs.filter((g, i) => g.lvl >= 1 && (g.kids === 0 || r(i * 2.7 + 5) < 0.4)).map((g, i) => ({ g, hue: HUE[Math.floor(r(i * 3.3 + 9) * HUE.length)], seed: seed * 13 + i }))
    heads.push(H)
    return H
  }

  // ---------------------------------------------------------------- sprouts
  function sprout(x, y, z, h, { owner = 'kernel', seed = sprouts.length + 1, hue = null } = {}) {
    const r = (q) => hash(seed * 4.3 + q * 5.9)
    const a = r(1) * Math.PI * 2
    sprouts.push({ x, y, z, h, lx: Math.cos(a), lz: Math.sin(a), lean: 0.08 + 0.2 * r(2), hue: hue || HUE[Math.floor(r(5) * HUE.length)], owner, seed, w: 1.1 + (seed % 7) * 0.29 })
    b.addM('kPad', DISC, new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.025, z), new THREE.Quaternion(), new THREE.Vector3(0.24, 1, 0.24)))
  }
  function sprouts2(x, y, z, n, rad, o = {}) {
    for (let i = 0; i < n; i++) {
      const sd = (o.seed || 1) * 31 + i * 7
      const a = hash(sd * 1.1) * Math.PI * 2
      const d = Math.sqrt(hash(sd * 2.3)) * rad
      sprout(x + Math.cos(a) * d, y, z + Math.sin(a) * d * (o.squash ?? 1), (o.h || 1) * (0.6 + 1.2 * hash(sd * 3.7)), { owner: o.owner, seed: sd })
    }
  }

  // ---------------------------------------------------------------- moss (static, shadowless)
  const MOSS = ['ceramic', 'ceramic', 'epoxyMid', 'ceramic', 'epoxy', 'kLead', 'epoxy']
  // n parts in a handful of dense patches along the perimeter of a footprint
  // (x0..x1, z0..z1), hugging its foot; ring: how far out a patch may spread
  function moss(x0, x1, z0, z1, y, n, seed = 1, { ring = 1.6 } = {}) {
    const w = x1 - x0
    const d = z1 - z0
    const per = 2 * (w + d)
    const np = Math.max(2, Math.round(n / 26))
    for (let pi = 0; pi < np; pi++) {
      let s = hash(seed * 9.1 + pi * 4.7) * per
      let px, pz, nx, nz
      if (s < w) [px, pz, nx, nz] = [x0 + s, z1, 0, 1]
      else if ((s -= w) < d) [px, pz, nx, nz] = [x1, z1 - s, 1, 0]
      else if ((s -= d) < w) [px, pz, nx, nz] = [x1 - s, z0, 0, -1]
      else [px, pz, nx, nz] = [x0, z0 + (s - w), -1, 0]
      const tx = -nz
      const tz = nx
      const len = 1.2 + hash(seed * 3.3 + pi) * 2.8
      const m0 = Math.round(n / np)
      for (let i = 0; i < m0; i++) {
        const sd = seed * 17.3 + pi * 131 + i * 3.1
        const u = (hash(sd) - 0.5) * len
        // denser at the foot, thinning outward
        const o = 0.1 + Math.pow(hash(sd * 2.9), 2.2) * ring * (1 - Math.abs(u) / len)
        const ry = Math.atan2(tx, tz) + (hash(sd * 4.1) < 0.7 ? 0 : Math.PI / 2) + (hash(sd * 5.3) - 0.5) * 0.3
        const L = hash(sd * 6.7) < 0.2 ? 0.42 : 0.26
        const key = MOSS[Math.floor(hash(sd * 7.9) * MOSS.length)]
        const m = new THREE.Matrix4()
        compose(m, px + tx * u + nx * o, y, pz + tz * u + nz * o, ry, 0, 0, L, L * 0.5, L * 0.5)
        b.addM(key, GEO.box, m)
      }
    }
  }

  // ---------------------------------------------------------------- per frame
  const C = new THREE.Matrix4()
  const v = new THREE.Vector3()
  const e = new THREE.Vector3()
  const s3 = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const col = new THREE.Color()
  const kink = new THREE.Vector3()
  const head = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const hd = new THREE.Vector3()
  function burst(x, z, t, sys) {
    const ta = life.freedAt(x, z, sys)
    if (t < ta) return 0
    return Math.exp(-(t - ta) * 1.6)
  }
  const safeAct = (sys) => (Number.isFinite(sys.activity) ? sys.activity : 0.7)
  life.onDraw((t, sys) => {
    for (const p of Object.values(P)) p.begin()
    const alarm = sys.alarm
    for (const H of heads) {
      const vv = life.vis(H.x, H.y + 4 * H.s, H.z, H.rad)
      if (!vv) continue
      const far = vv === 2
      const gt = life.growTime(H.x, H.z, t, sys, H.y)
      const st = life.stall(H.x, H.z, t, sys, H.y)
      const fl = burst(H.x, H.z, t, sys)
      for (const g of H.segs) {
        const k = smooth(g.tb, g.tb + g.dur, gt)
        if (k <= 0.001) continue
        if (far && g.lvl >= 2) continue
        const len = g.L * k
        const rad = g.r * (0.55 + 0.45 * k)
        C.compose(g.a, g.q, s3.set(rad, len, rad))
        ;(H.copper ? P.branchC : P.branch).push(C)
        if (g.lvl <= 1 && !far) {
          const br = rad * 1.45
          C.compose(g.a, q.identity(), s3.set(br, br, br))
          P.bead.push(C)
        }
      }
      // the buds: open once their branch is grown; an LED in the kernel's rhythm
      const act = life.activity('kernel', t, sys, H.x)
      for (const T of H.tips) {
        const g = T.g
        if (far && g.lvl >= 3) continue
        const k = smooth(g.tb + g.dur * 0.8, g.tb + g.dur + 2, gt)
        if (k < 0.02) continue
        // (far, the level-2 branches are not drawn: their buds sit at the
        // level-1 joint they grow from)
        if (far && g.lvl === 2) e.copy(g.a)
        else e.copy(g.a).addScaledVector(g.dir, g.L)
        // a status LED: on or off in its own duty cycle (busier, more of them on)
        const u = (t * (0.35 + (T.seed % 7) * 0.09) + hash(T.seed * 1.3)) % 1
        const on = u < 0.2 + 0.45 * act ? 1 : 0
        const lit = (1 - st) * on * smooth(0, 0.04, u) * (1 - smooth(0.16 + 0.45 * act, 0.2 + 0.45 * act, u))
        if (alarm > 0.05) col.setRGB(0.05 + 2.4 * alarm, 0.03, 0.04)
        else {
          col.copy(T.hue).multiplyScalar(1.3 * lit + 2.0 * fl)
          col.r += 0.05 * (1 - lit)
          col.g += 0.05 * (1 - lit)
          col.b += 0.052 * (1 - lit)
        }
        const sz = (g.kids ? 0.08 : 0.12) * H.s * k * (far ? 1.8 : 1)
        C.compose(e, g.q, s3.set(sz, sz, sz))
        P.led.push(C, null, col)
      }
    }
    const A = safeAct(sys)
    for (const S of sprouts) {
      if (!life.vis(S.x, S.y + S.h / 2, S.z, S.h)) continue
      const st = life.stall(S.x, S.z, t, sys, S.y)
      const fl = burst(S.x, S.z, t, sys)
      // stalled, the stalk bends over at its kink and the head hangs
      const bend = st * (0.7 + 0.3 * Math.sin(S.seed))
      const kh = S.h * (0.5 - 0.12 * bend)
      kink.set(S.x + S.lx * S.lean * S.h * 0.4, S.y + kh, S.z + S.lz * S.lean * S.h * 0.4)
      const reach = S.h * (0.5 + 0.1 * bend)
      hd.set(S.lx * (S.lean + 1.1 * bend), 1 - 1.5 * bend, S.lz * (S.lean + 1.1 * bend)).normalize()
      head.copy(kink).addScaledVector(hd, reach)
      for (const o of [-0.07, 0.07]) {
        v.set(S.x + o * S.lz, S.y, S.z - o * S.lx)
        e.set(kink.x + o * 0.6 * S.lz, kink.y, kink.z - o * 0.6 * S.lx)
        rod(v, e, 0.028)
        rod(e, head, 0.026)
      }
      const act = S.owner === 'kernel' ? life.activity('kernel', t, sys, S.seed) : life.activity(S.owner, t, sys, S.seed)
      const blink = 0.5 + 0.5 * Math.sin(t * S.w + S.seed)
      const kk = (1 - st) * act * (0.35 + 0.65 * blink) * (0.75 + 0.25 * A)
      const lit = smooth(0.08, 0.45, kk)
      if (alarm > 0.05) col.setRGB(0.05 + 2.4 * alarm, 0.03, 0.04)
      else {
        col.copy(S.hue).multiplyScalar(1.35 * kk * lit + 2.4 * fl)
        col.r += 0.05 * (1 - lit)
        col.g += 0.05 * (1 - lit)
        col.b += 0.052 * (1 - lit)
      }
      q.setFromUnitVectors(UP, hd)
      C.compose(head, q, s3.set(0.1, 0.1, 0.1))
      P.led.push(C, null, col)
    }
    for (const p of Object.values(P)) p.flush()
  })
  // a lead between two points (the pair offset sideways by o)
  const _m = new THREE.Vector3()
  const _q = new THREE.Quaternion()
  function rod(a, c, r) {
    const L = a.distanceTo(c)
    if (L < 1e-3) return
    dir.subVectors(c, a).multiplyScalar(1 / L)
    _q.setFromUnitVectors(UP, dir)
    C.compose(_m.copy(a).add(c).multiplyScalar(0.5), _q, s3.set(r, L, r))
    P.stalk.push(C)
  }
  return { coral, sprout, sprouts: sprouts2, moss, burst, heads, list: sprouts, pools: P }
}

// LED hues: amber, green, blue, warm white-yellow (never red: red is reserved)
const HUE = [new THREE.Color(1, 0.32, 0.02), new THREE.Color(0.04, 1, 0.1), new THREE.Color(0.04, 0.28, 1), new THREE.Color(1, 0.62, 0.02), new THREE.Color(0.02, 0.9, 0.7)]
export { clamp01 }
