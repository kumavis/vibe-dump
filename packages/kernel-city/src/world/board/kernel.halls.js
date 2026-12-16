// MOTHERBOARD TOWN, the kernel: THE HALLS. Every plan building under the cliff
// that no hero builder claims becomes a part on its own footprint
// (kernel.comps.js): the engine houses QFPs and SOICs laser-marked with the
// district they are (Task Hall, TTY Switch, Socket Exchange...), the eight
// scheduler stages eight CPU cores (QFN, a run-queue LED each), the Allotments'
// plots DRAM packages (memory: page frames), the Socket Exchange's counters a
// field of SOT-23s, the shelves' sheds SOICs; QFN bracket fungus grows up the
// big walls. LED street lamps stand where the plan's gas lamps stood (the plan's
// lamp map lights the cast there). Returns the footprints it replaced (the skin
// drops their raised triangles) and the run-queue LEDs (drawn per frame).
import * as THREE from 'three'
import { hash, mat, G } from './kit.js'

const DOME = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2)

// a footprint's district: the plan anchor inside (or nearest to) it
const NAMES = {
  'task.hall': ['TASK HALL', 'fork · exec · wait4'],
  'tty.switch': ['TTY SWITCH', '/dev/tty  ·  pts'],
  'socket.exchange': ['SOCKET EXCHANGE', 'AF_INET · AF_UNIX'],
  'sys.office': ['/sys', 'sysfs  ·  kobjects'],
  'page.cache': ['PAGE CACHE', 'address_space · LRU'],
  'guild.hall': ['GUILD HALL', 'kernel modules'],
  allotments: ['MM', 'vm_area_struct'],
  'interrupt.exchange': ['IRQ', 'interrupt exchange'],
  'storage.docks': ['BLOCK LAYER', 'bio · request queues'],
  switchboard: ['TTY', 'line discipline'],
  'talking.clock': ['RTC', 'hwclock'],
}
export function buildHalls(K, P, fps, { keep, G: GR }) {
  const { Y, paper, life } = K
  const b = P.b
  const anchors = paper.anchors.map((n) => [n, paper.anchor(n)])
  const nameOf = (f) => {
    let best = null
    let bd = 1e9
    for (const [n, a] of anchors) {
      if (!NAMES[n] && !/^cpu\.\d$/.test(n)) continue
      const dx = Math.max(f.x0 - a.x, 0, a.x - f.x1)
      const dz = Math.max(f.z0 - a.z, 0, a.z - f.z1)
      const d = Math.hypot(dx, dz)
      if (d < bd && d < 5) {
        bd = d
        best = n
      }
    }
    return best
  }
  const replaced = []
  const big = []
  const cores = []
  let dram = 0
  for (const f of fps) {
    if (keep(f)) continue
    const area = f.w * f.d
    const allText = f.mats.every((m) => /^text/.test(m))
    if (allText) continue
    if (f.h < 0.6) continue
    // the lift foot booths and the cliff-foot blocks belong to the edge's landings
    if (f.z1 <= -59.3 && f.z0 >= -61.7) continue
    if (f.z1 <= -62.8) continue
    // sprawling open structures (sheds' columns, canopies over platforms) stay skinned
    if (f.fill < 0.3 && area > 120) continue
    const y = f.y0
    const r = (q) => hash(f.cx * 0.37 + f.cz * 1.91 + q * 7.3)
    const name = nameOf(f)
    replaced.push(f)
    if (name && /^cpu\.\d$/.test(name)) {
      // a CPU core: a QFN, CPU n, its run-queue LED by the pin-1 corner
      const n = +name.slice(4)
      P.qfn(f.cx, y, f.cz, 0, f.w - 1.6, f.d - 0.9, 1.1, { name: `CPU${n}`, sub: 'x86-64 · runqueue' })
      b.box('kPad', f.cx, y + 0.02, f.cz, f.w - 0.2, 0.04, f.d + 0.4)
      cores.push({ n, x: f.cx - f.w / 2 + 1.5, y: y + 1.3, z: f.cz + f.d / 2 - 0.6 })
      continue
    }
    if (area < 6.5 && f.h <= 2.8) {
      // the counters and small fittings: SOT-23s and 0603 passives
      if (r(1) < 0.55) P.sot(f.cx, y, f.cz, r(2) < 0.5 ? 0 : Math.PI / 2, Math.min(f.w, f.d) / 1.7)
      else P.passive(f.cx, y, f.cz, f.w > f.d ? 0 : Math.PI / 2, Math.max(f.w, f.d), Math.min(f.w, f.d) * 0.8, Math.min(1.0, f.h * 0.5), r(3) < 0.6 ? 'ceramic' : 'epoxy')
      continue
    }
    if (Math.abs(f.w - 10) < 0.6 && Math.abs(f.d - 8) < 0.6 && f.h < 2.4) {
      // an Allotments plot: a DRAM package (page frames), legs on its long sides
      P.soic(f.cx, y, f.cz, 0, f.w - 1.2, f.d - 3.4, 0.9, { pitch: 1.0, name: 'DDR4', sub: 'PAGE FRAMES' })
      dram++
      continue
    }
    const L = Math.max(f.w, f.d)
    const W = Math.min(f.w, f.d)
    const ry = f.w >= f.d ? 0 : Math.PI / 2
    const h = Math.min(3.2, Math.max(1.1, 0.16 * f.h + 0.7))
    const [nm, sub] = name ? NAMES[name] : [null, null]
    if (L / W > 1.7 || W < 5) P.soic(f.cx, y, f.cz, ry, Math.max(2, L - 1.4), Math.max(1.6, W - 2.6), h, { name: nm, sub, pitch: W < 5 ? 1.0 : 1.3 })
    else P.qfp(f.cx, y, f.cz, ry, Math.max(2, f.w - 2.6), Math.max(2, f.d - 2.6), h, { name: nm, sub })
    // QFN bracket fungus up the walls (two shelves on the big ones)
    if (area > 40) {
      const nb = area > 120 ? 2 : 1
      for (let j = 0; j < nb; j++) {
        const side = (Math.floor(r(5) * 4) + j * 2) % 4
        const wx = [f.cx, f.x1 - 1.3, f.cx, f.x0 + 1.3][side]
        const wz = [f.z1 - 1.3, f.cz, f.z0 + 1.3, f.cz][side]
        P.bracket(wx + (r(6 + j) - 0.5) * W * 0.4, y, wz, [0, Math.PI / 2, Math.PI, -Math.PI / 2][side], 3 + Math.floor(r(7 + j) * 3), 1.1, f.cx + j * 3)
      }
    }
    // 0201 moss strewn round the part's foot, in patches
    GR.moss(f.x0 + 0.8, f.x1 - 0.8, f.z0 + 0.8, f.z1 - 0.8, y, Math.min(90, Math.round((f.w + f.d) * 1.1)), Math.round(f.cx * 7 + f.cz), { ring: 1.5 })
    if (area > 100) big.push(f)
  }
  // enamelled-copper vines up the biggest parts: out of the moss, up a side's
  // leads and over the body's edge
  big.sort((a, c) => c.w * c.d - a.w * a.d)
  for (const f of big.slice(0, 4)) {
    const y = f.y0
    const h = Math.min(3.2, Math.max(1.1, 0.16 * f.h + 0.7)) + 0.35
    const zz = f.cz + (hash(f.cx) - 0.5) * f.d * 0.5
    const pts = [[f.x0 - 3.2, y + 0.05, zz + 1.2], [f.x0 - 1.6, y + 0.05, zz + 0.4], [f.x0 - 0.2, y + 0.4, zz], [f.x0 + 1.2, y + h * 0.7, zz - 0.2], [f.x0 + 1.5, y + h + 0.06, zz - 0.4], [f.x0 + 3.2, y + h + 0.06, zz - 1.2], [f.x0 + 4.6, y + h + 0.06, zz - 0.6]].map((p) => new THREE.Vector3(...p))
    try {
      life.vine(pts, { r: 0.07, f0: 0.4, rate: 0.0015, x: f.cx, z: f.cz })
    } catch (e) {
      /* the city's vine budget is spent */
    }
  }

  // ---------------------------------------------------------------- LED street lamps on the plan's gas lamps
  const lamps = []
  // a lamp is a through-hole LED on its own long leads: a clear, faintly amber
  // epoxy body with the lead frame inside (the anvil, the post, the bond wire)
  // and the die lit amber, steady (the cast's lamp pools); no milky bulb
  const M = K.M
  if (!M.kLens) {
    M.kLens = new THREE.MeshPhysicalMaterial({ color: '#ffe2b0', roughness: 0.06, transparent: true, opacity: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false, envMapIntensity: 0.5 })
    M.kDie = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.05, 0.22) })
    M.kDie.userData.glow = true
    M.kGlowIn = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.25, 0.07), transparent: true, opacity: 0.55, depthWrite: false })
    M.kGlowIn.userData.glow = true
  }
  const lamp = (x, y, z, h = 5.0) => {
    const r0 = 0.36
    b.at(x, y, z, 0, () => {
      for (const dx of [-0.16, 0.16]) {
        b.box('kLead', dx, (h - 0.6) / 2, 0, 0.09, h - 0.6, 0.09)
        b.box('kPad', dx, 0.03, 0, 0.42, 0.06, 0.42)
      }
      // the lead frame inside the lens: the anvil (cathode cup) and the post
      b.box('kLead', -0.12, h - 0.42, 0, 0.2, 0.36, 0.12)
      b.box('kLead', 0.14, h - 0.48, 0, 0.08, 0.3, 0.08)
      b.box('kDie', -0.12, h - 0.2, 0, 0.12, 0.06, 0.12)
      b.addM('kGlowIn', DOME, mat(0, h - 0.24, 0, 0, 0, 0, r0 * 0.7, r0 * 0.9, r0 * 0.7))
      b.addM('kLens', G.cyl(16), mat(0, h - 0.62, 0, 0, 0, 0, r0 + 0.04, 0.1, r0 + 0.04))
      b.addM('kLens', G.cyl(16), mat(0, h - 0.31, 0, 0, 0, 0, r0, 0.62, r0))
      b.addM('kLens', DOME, mat(0, h, 0, 0, 0, 0, r0, r0, r0))
    })
    lamps.push(new THREE.Vector3(x, y + h, z))
  }
  for (let x = -198; x <= 198; x += 17.6) {
    const lx = x + 4.4
    if (lx < -165 || (Math.abs(lx - 40) < 9)) continue
    lamp(lx, Y.upper, -45.6)
  }
  for (let x = -100; x <= 110; x += 12) lamp(x, Y.lower, 87.6, 4.2)
  for (let x = -96; x <= 112; x += 16) if (!fps.some((f) => replaced.includes(f) && x > f.x0 - 1 && x < f.x1 + 1 && 55 > f.z0 - 1 && 55 < f.z1 + 1)) lamp(x, Y.lower, 55, 4.2)

  // ---------------------------------------------------------------- run-queue LEDs (per frame: each core busy in its own rhythm)
  const LED = life.pools.led
  const col = new THREE.Color()
  const M4 = new THREE.Matrix4()
  const V3 = new THREE.Vector3()
  const Q0 = new THREE.Quaternion()
  const S3 = new THREE.Vector3(0.22, 0.22, 0.22)
  for (const c of cores) c.i = LED.alloc()
  life.onDraw((t, sys) => {
    for (const c of cores) {
      if (!life.vis(c.x, c.y, c.z, 1)) continue
      // a core runs a slice, idles a beat, runs again; the alarm shows red
      const u = (t * (0.9 + 0.13 * c.n) + c.n * 0.37) % 1
      const busy = u < 0.62 ? 1 : 0
      const a = sys.alarm
      if (a > 0.05) col.setRGB(0.05 + 3.0 * a, 0.03, 0.04)
      else if (busy) col.setRGB(0.25, 1.9, 0.45).multiplyScalar(0.7 + 0.3 * (Number.isFinite(sys.activity) ? sys.activity : 0.7))
      else col.setRGB(0.045, 0.045, 0.047)
      M4.compose(V3.set(c.x, c.y, c.z), Q0, S3)
      LED.put(c.i, M4, null, col)
    }
  })
  return { replaced, cores, lamps }
}
