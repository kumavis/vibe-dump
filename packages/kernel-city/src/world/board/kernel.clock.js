// MOTHERBOARD TOWN, the kernel: THE CLOCK TOWER and THE SCHEDULER.
//
// The Clock Tower (anchor clocktower, the drum at (40, -38) R 6) is Y1, the
// board's 32.768 kHz watch crystal standing on end: a brushed nickel can on a
// black epoxy seal, two gold leads into the board, its laser marking on the
// dome. It is the heart: the seal glows with the Y1 beat (66 bpm, life.beat)
// and the vein flush rings out from here (life.heart). Its jiffies ring is 25
// SMD LEDs on the south face, chased once a second (HZ 250 / 10 per LED).
//
// The ring buffer is the plan's band (city/ring.js: the tape the director
// prints and reads), redrawn as a flexible character LCD wrapped round the
// can: the same canvas through an LCD shader (backlight, dark dots, a faint
// 5x7 cell grid, the read-mode marks amber), framed by nickel bezel lips. It
// stays a clean story readout. The print head is printk: a small SOIC
// straddling the tape with a soft amber status LED (the clockwork lamp that
// bloomed is gone).
//
// The Scheduler (anchor theatre, between the eight CPU cores) is a QFP under
// a finned heat sink whose fins breathe in a wave (faster under pressure,
// held on the alarm).
import * as THREE from 'three'
import { G, mat, lin, compose } from './kit.js'
import { cyl16, cyl32 } from './kernel.parts.js'

export const CLOCK = { x: 40, z: -38, R: 6.0 }
export const SCHED = { x: 0, z: -13 }

export function buildClock(K, P, { drop, G: GR }) {
  const { Y, life, plan } = K
  const b = P.b
  const { x, z, R } = CLOCK
  const y0 = Y.upper
  drop(31.5, 48.5, -46.5, -29.5)

  // ---------------------------------------------------------------- Y1: the crystal can
  const top = y0 + 15.4
  // satin nickel, dark and rough enough that the softbox never blooms off it
  if (!K.M.kCan) K.M.kCan = new THREE.MeshStandardMaterial({ color: '#8f9398', metalness: 1, roughness: 0.7, envMapIntensity: 0.45 })
  b.addM('kPad', cyl32, mat(x, y0 + 0.03, z, 0, 0, 0, R + 1.6, 0.06, R + 1.6))
  b.addM('kSolder', new THREE.CylinderGeometry(R + 0.55, R + 1.2, 0.5, 48, 1, true), mat(x, y0 + 0.25, z))
  b.addM('epoxy', new THREE.CylinderGeometry(R + 0.45, R + 0.55, 1.3, 48), mat(x, y0 + 0.65, z))
  b.addM('kCan', new THREE.CylinderGeometry(R, R, top - (y0 + 1.3), 64, 1, true), mat(x, (top + y0 + 1.3) / 2, z))
  // the crimp ring and the dome
  b.addM('kLead', new THREE.TorusGeometry(R + 0.02, 0.16, 6, 64), mat(x, y0 + 1.45, z, 0, Math.PI / 2))
  b.addM('kCan', new THREE.SphereGeometry(R, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(x, top, z, 0, 0, 0, 1, 0.34, 1))
  // the leads: out of the seal, bent down into plated holes in front
  for (const dx of [-2.2, 2.2]) {
    b.box('kLead', x + dx, y0 + 0.5, z + R + 0.9, 0.42, 0.42, 1.6)
    b.box('kLead', x + dx, y0 + 0.28, z + R + 1.6, 0.42, 0.56, 0.42)
    P.via(x + dx, y0, z + R + 1.6, 0.8)
  }
  P.laser('Y1', x - 1.8, top + 2.05, z + 0.6, 1.5, { px: 90, fg: '#6a6e74' })
  P.laser('32.768 kHz', x + 0.6, top + 2.05, z + 2.4, 0.9, { fg: '#6a6e74' })
  P.silk('Y1  RTC  32.768 kHz  ·  THE CLOCK TOWER', x, y0 + 0.02, z + R + 3.6, 0.85)
  P.silk('timers · jiffies · printk', x, y0 + 0.02, z + R + 4.7, 0.6)

  // the heart: the seal ring glows with the Y1 beat
  const sealMat = new THREE.MeshBasicMaterial({ color: lin(0.4, 0.25, 0.08) })
  sealMat.userData.glow = true
  const seal = new THREE.Mesh(new THREE.TorusGeometry(R + 0.5, 0.07, 4, 64).rotateX(Math.PI / 2), sealMat)
  seal.position.set(x, y0 + 1.32, z)
  seal.name = 'board:kernel:y1seal'
  K.root.add(seal)
  const beatCol = lin(1.0, 0.62, 0.22)

  // ---------------------------------------------------------------- the ring buffer: a flexible character LCD round the can
  const RB = 6.2
  const H = 1.4
  for (const sy of [-1, 1]) {
    const yy = 26 + sy * (H / 2 + 0.07)
    b.addM('lcdBezel', new THREE.CylinderGeometry(RB + 0.06, RB + 0.06, 0.14, 96, 1, true), mat(x, yy, z))
    b.addM('lcdBezel', new THREE.TorusGeometry(RB + 0.06, 0.05, 4, 96), mat(x, yy + sy * 0.07, z, 0, Math.PI / 2))
  }
  // the flex tail: the LCD's ribbon down the can to the board (behind, north face)
  b.box('kapton', x, (y0 + 1.4 + 25.2) / 2, z - R - 0.08, 1.6, 25.2 - y0 - 1.4, 0.05)
  b.box('kapton', x, y0 + 0.05, z - R - 1.6, 1.6, 0.04, 3.0)
  const band = plan.find('ring-buffer')
  if (band?.material?.map) {
    K.claim('ring-buffer')
    const m = new THREE.Mesh(band.geometry, lcdMaterial(band.material.map))
    m.name = 'board:ring-buffer'
    const grp = new THREE.Group()
    grp.add(m)
    K.root.add(grp)
    K.onSync(() => {
      const p = band.parent
      grp.position.copy(p.position)
      grp.quaternion.copy(p.quaternion)
      grp.visible = p.visible && band.visible
    })
  }
  // the plan's brass rails, the print head and its lamp, the enamel plates: drawn here
  K.claim((o) => /^ring-buffer:/.test(o.name))
  const TH = 0.332
  b.at(x + Math.sin(TH) * (RB + 0.3), 26, z + Math.cos(TH) * (RB + 0.3), TH, () => {
    for (const sy of [-1, 1]) {
      b.box('epoxy', 0, sy * 1.02, 0.02, 0.9, 0.42, 0.5)
      for (const lx of [-0.3, 0, 0.3]) b.box('kLead', lx, sy * 0.76, -0.12, 0.12, 0.12, 0.42)
    }
    for (const sx of [-1, 1]) b.box('kLead', sx * 0.36, 0, 0.12, 0.06, 1.7, 0.06)
  })
  P.laser('printk', x + Math.sin(TH) * (RB + 0.58), 24.98, z + Math.cos(TH) * (RB + 0.58), 0.18, { face: 'wall', ry: TH })
  const headLed = { p: new THREE.Vector3(x + Math.sin(TH) * (RB + 0.6), 27.05, z + Math.cos(TH) * (RB + 0.6)) }
  // the module's own silk, flat on the can's foot (south)
  P.laser('LCD1  ·  dmesg  ·  KERNEL RING BUFFER', x - 2.2, y0 + 1.33, z + R + 0.56, 0.42, { ry: 0 })

  // ---------------------------------------------------------------- the jiffies ring: 25 LEDs, one lap a second
  const JR = 1.7
  const jc = new THREE.Vector3(x, y0 + 7.6, z + R + 0.04)
  b.addM('epoxy', cyl32, mat(jc.x, jc.y, jc.z - 0.05, 0, Math.PI / 2, 0, JR + 0.45, 0.16, JR + 0.45))
  b.addM('kPad', new THREE.TorusGeometry(JR + 0.35, 0.05, 4, 48), mat(jc.x, jc.y, jc.z + 0.04))
  for (let i = 0; i < 25; i++) {
    const a = (i / 25) * Math.PI * 2
    b.box('ceramic', jc.x + Math.sin(a) * JR, jc.y + Math.cos(a) * JR, jc.z + 0.05, 0.3, 0.3, 0.12, 0)
  }
  P.laser('HZ 250', jc.x, jc.y + 0.45, jc.z + 0.04, 0.32, { face: 'wall' })
  P.laser('jiffies', jc.x, jc.y - 0.55, jc.z + 0.04, 0.3, { face: 'wall' })

  // ---------------------------------------------------------------- the Scheduler: a QFP under a breathing heat sink
  const S = SCHED
  drop(-10, 12, -15, -8)
  P.qfp(S.x, y0, S.z, 0, 15, 8.4, 1.3, { name: null })
  const sinkY = y0 + 0.35 + 1.3
  b.box('alu', S.x, sinkY + 0.3, S.z, 13.6, 0.6, 7.6)
  b.addM('kPad', cyl16, mat(S.x - 8.6, y0 + 0.03, S.z + 5.0, 0, 0, 0, 0.5, 0.05, 0.5))
  P.laser('SCHED  ·  CFS', S.x - 4.2, sinkY + 0.62, S.z + 3.2, 0.7)
  P.silk('U2  SCHEDULER  ·  vruntime  ·  runqueues 0-7', S.x, y0 + 0.02, S.z + 6.8, 0.8)
  const FINS = 15
  const fins = []
  for (let i = 0; i < FINS; i++) fins.push(S.x - 6.3 + (i * 12.6) / (FINS - 1))

  // ---------------------------------------------------------------- Y1 overgrown: vines up the can, moss round the seal
  // (two enamelled-copper vines climbing the north and the east faces, clear
  // of the jiffies ring on the south face and under the LCD's bezel)
  for (const [a0, a1, seed] of [[1.15, 3.5, 1], [3.3, 5.2, 2]]) {
    const pts = []
    const n = 12
    for (let i = 0; i <= n; i++) {
      const u = i / n
      const a = a0 + (a1 - a0) * u + 0.18 * Math.sin(u * 9 + seed)
      const rr = R + 0.1 + (i === 0 ? 1.4 : i === 1 ? 0.35 : 0)
      pts.push(new THREE.Vector3(x + Math.sin(a) * rr, i === 0 ? y0 + 0.06 : y0 + 1.0 + u * 8.6, z + Math.cos(a) * rr))
    }
    try {
      life.vine(pts, { r: 0.075, f0: 0.55, rate: 0.0011, beads: true })
    } catch (e) {
      /* the city's vine budget is spent: the can stays bare */
    }
  }
  GR.moss(x - R - 0.6, x + R + 0.6, z - R - 0.6, z + R + 0.6, y0, 130, 31, { ring: 2.2 })

  // ---------------------------------------------------------------- U9 vruntime: the Scheduler's readout
  // The plan's clock dial over the Scheduler (a cream face with roman numerals
  // on a post, its hands the claimed clockwork) is dropped from the skin: in
  // its place a bar-graph LED module on two header posts, one column of LEDs
  // per CPU core, each column the core's run queue (they climb while tasks
  // wait in D state on the full disk, fall back when the space is freed,
  // freeze red on the alarm).
  drop(-5.2, 5.2, -37.2, -35.3)
  const U9 = { x: 0, y: y0 + 9.2, z: -36.25, w: 8.4, h: 3.6 }
  for (const sx of [-1, 1]) {
    b.blk('plastic', sx * 3.4, y0, U9.z, 1.0, 1.0, 1.0)
    b.blk('kPin', sx * 3.4, y0, U9.z, 0.34, U9.y - U9.h / 2 - y0 + 0.3, 0.34)
  }
  b.box('maskK', U9.x, U9.y, U9.z, U9.w, U9.h, 0.3)
  b.box('epoxy', U9.x, U9.y + 0.15, U9.z + 0.17, U9.w - 0.7, U9.h - 1.1, 0.06)
  P.silk('U9  CFS  ·  vruntime  ·  rq 0-7', U9.x, U9.y - U9.h / 2 + 0.32, U9.z + 0.17, 0.36, { face: 'wall' })
  const BAR = []
  for (let c = 0; c < 8; c++) for (let r = 0; r < 6; r++) BAR.push({ c, r, x: U9.x - 3.15 + c * 0.9, y: U9.y - 0.95 + r * 0.42, i: life.pools.led.alloc() })

  // ---------------------------------------------------------------- per frame
  const C = new THREE.Matrix4()
  const col = new THREE.Color()
  const v = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const s3 = new THREE.Vector3()
  const pools = life.pools
  life.onDraw((t, sys) => {
    // the heartbeat seal
    const be = life.beat(t)
    sealMat.color.copy(beatCol).multiplyScalar(0.25 + 1.35 * be)
    // the jiffies chase (frozen and red on the alarm)
    if (life.vis(jc.x, jc.y, jc.z, JR + 0.5)) {
      const head = sys.alarm > 0.3 ? -1 : (t % 1) * 25
      for (let i = 0; i < 25; i++) {
        const a = (i / 25) * Math.PI * 2
        let k = 0
        if (head >= 0) {
          const d = (head - i + 25) % 25
          k = d < 1 ? 1 : Math.exp(-(d - 1) * 0.55)
        }
        if (sys.alarm > 0.05) col.setRGB(0.04 + 2.6 * sys.alarm, 0.02, 0.03)
        else col.setRGB(0.03 + 0.12 * k, 0.05 + 1.55 * k, 0.04 + 0.32 * k)
        C.compose(v.set(jc.x + Math.sin(a) * JR, jc.y + Math.cos(a) * JR, jc.z + 0.16), q.identity(), s3.set(0.13, 0.13, 0.06))
        pools.eye.push(C, null, col)
      }
    }
    // U9: the run queues, column by column
    if (life.vis(U9.x, U9.y, U9.z, 5)) {
      const load = 0.45 * sys.pressure * (1 - sys.freed)
      for (const L of BAR) {
        const u = 0.5 + 0.5 * Math.sin(t * (0.7 + 0.11 * L.c) + L.c * 1.9) * Math.sin(t * 0.23 + L.c)
        const lv = Math.min(6, 1 + 4.2 * u + 6 * load)
        const on = L.r < lv
        if (sys.alarm > 0.05) col.setRGB(on ? 0.05 + 2.2 * sys.alarm : 0.04, 0.02, 0.03)
        else if (on) {
          if (L.r >= 5) col.setRGB(0.9, 0.26, 0.01)
          else col.setRGB(0.02, 0.5, 0.05)
        } else col.setRGB(0.025, 0.03, 0.028)
        compose(C, L.x, L.y, U9.z + 0.2, 0, Math.PI / 2, 0, 0.26, 0.03, 0.1)
        pools.led.put(L.i, C, null, col)
      }
    }
    // printk's status LED: soft amber, never a lamp
    if (life.vis(headLed.p.x, headLed.p.y, headLed.p.z, 0.5)) {
      C.compose(headLed.p, q.identity(), s3.set(0.07, 0.07, 0.07))
      pools.eye.push(C, null, col.setRGB(1.5, 0.75, 0.18))
    }
    // the scheduler's fins breathe in a wave along the sink
    if (life.vis(S.x, sinkY + 2.5, S.z, 9)) {
      const rate = 0.35 + 0.55 * sys.pressure * (1 - sys.freed)
      const hold = 1 - sys.alarm
      for (let i = 0; i < FINS; i++) {
        const ph = t * rate * Math.PI * 2 - i * 0.42
        const br = 1 + 0.07 * Math.sin(ph) * hold
        const h = 4.2 * br
        compose(C, fins[i], sinkY + 0.6 + h / 2, S.z, 0, 0, 0, 0.26, h, 7.2 * (1 + 0.02 * Math.sin(ph) * hold))
        pools.can.push(C)
      }
    }
  })
  return { name: 'clock', seal }
}

// The tape's canvas as a backlit character LCD: paper -> yellow-green
// backlight, ink -> dark dots, the read-mode mustard marks -> amber; a faint
// 5x7 cell grid. Unlit (an LCD is its own light) and under the bloom threshold.
function lcdMaterial(map) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(map, vUv).rgb;
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        // paper reads ~0.68 linear; ink well under 0.1
        float ink = 1.0 - smoothstep(0.06, 0.5, lum / 0.68);
        float sat = (c.r - c.b) / max(c.r, 1e-3);
        float mark = smoothstep(0.62, 0.8, sat) * smoothstep(0.08, 0.2, lum);
        float red = smoothstep(0.25, 0.45, c.r - c.g) * step(c.g, 0.2);
        vec3 back = vec3(0.30, 0.46, 0.055);
        back = mix(back, vec3(0.95, 0.42, 0.04), mark);
        vec3 dots = vec3(0.012, 0.022, 0.006);
        dots = mix(dots, vec3(1.4, 0.05, 0.06), red);
        // a faint dot-matrix cell grid (92 characters round, 6 columns each)
        vec2 g = fract(vec2(vUv.x * 552.0, vUv.y * 11.0));
        float cell = smoothstep(0.0, 0.12, g.x) * smoothstep(1.0, 0.88, g.x) * smoothstep(0.0, 0.1, g.y) * smoothstep(1.0, 0.9, g.y);
        vec3 col = mix(back, dots, ink);
        col *= 0.86 + 0.14 * cell;
        // the backlight falls off a touch toward the bezels
        col *= 0.88 + 0.12 * sin(vUv.y * 3.14159);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}
