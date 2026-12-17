// The Undercliff's east end: Task Hall and the Copy Shop, the Signal Post (a
// telegraph office with its wall of telegram slots), the TTY Switch House (a
// telephone exchange), the IPC Tubes, the Socket Exchange under its shed, the
// Protocol Sorting House, and on the lower terrace Netfilter Customs and the
// Qdisc Platforms.
import * as THREE from 'three'
import { C, M, box, cyl, roof, gable, tubeAlong, FONTS, fit, paperSlip, hash } from './kit.js'
import { KC, frame, gear, boss, lantern, column, railing, engineHouse, shed } from './under.kit.js'

const U15 = 15
const U6 = 6

// ================================================================ TASK HALL & THE COPY SHOP
export function buildTaskHall(k) {
  const { c, A, out, spin } = k
  const { add, sign, plate } = c
  const y = U15
  const F = frame(60, y, -24, 0)
  engineHouse(c, F, 18, 12, 10, { roof: 'x', rh: 3.2, bays: 4, door: { x: 2.25, w: 2.4, h: 3.8 }, lit: 0.85, backWin: true })
  sign(7.2, 1.2, [{ t: 'TASK HALL', f: FONTS.didot }, { t: 'every task on the register', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [70, 26], ppm: 120 }, F(0, 8.6, 6.24))
  // the register board: task_struct, by PID
  plate(
    3.0,
    2.0,
    (g, W, H) =>
      paperSlip(
        g,
        W,
        H,
        () => {
          g.fillStyle = '#1b2a4a'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          fit(g, 'THE REGISTER', W / 2, H * 0.11, W * 0.8, H * 0.11, FONTS.didot, '700')
          fit(g, 'struct task_struct · one line a task', W / 2, H * 0.21, W * 0.86, H * 0.05, FONTS.gill, '600')
          g.textAlign = 'left'
          const rows = [['PID', 'COMM', 'STATE'], ['1', 'systemd', 'S'], ['2', 'kthreadd', 'S'], ['311', 'rotad', 'S'], ['1312', 'gabbyd', 'R'], ['2048', 'bash', 'S'], ['2401', 'dee', 'R']]
          rows.forEach((r, i) => {
            const yy = H * (0.32 + i * 0.095)
            g.font = `${i ? 600 : 700} ${H * 0.06}px ${FONTS.mono}`
            g.fillText(r[0], W * 0.1, yy)
            g.fillText(r[1], W * 0.32, yy)
            g.fillText(r[2], W * 0.8, yy)
          })
        },
        { bg: '#efe4c6', edge: '#8a7a5a' },
      ),
    F(-4.6, 3.6, 6.24),
    { ppm: 140 },
  )
  lantern(c, out, F.p(0.3, 4.4, 6.35).x, y + 4.4, F.p(0, 0, 6.35).z, { bracket: 0.35 })
  A.set('task.hall', new THREE.Vector3(60, y, -16), Math.PI)
  // the Copy Shop (fork, copy-on-write): a gilt shopfront with a press inside
  {
    const f = frame(60, y, -12, 0)
    engineHouse(c, f, 10, 6, 5, { roof: 'x', rh: 2.0, bays: 2, front: false, door: { x: -3.6, w: 1.3, h: 2.6 }, lit: 1, winH: 1.8, winY: 1.4 })
    // the shopfront: a glazed oak bay window standing out from the brick,
    // gas-lit from behind (a warm back plane on the wall face), with the fork
    // press in it, its flywheel turning against the light
    const bz = 3.0 // the wall face
    const bd = 1.4 // the bay's depth
    add('glow', new THREE.PlaneGeometry(5.4, 2.5), f(0.9, 2.05, bz + 0.04), new THREE.Color(0.68, 0.43, 0.22))
    add('oak', box(5.9, 0.75, bd + 0.1), f(0.9, 0.375, bz + bd / 2), KC.oakDark)
    add('stone', box(6.0, 0.08, bd + 0.2), f(0.9, 0.79, bz + bd / 2), KC.stone)
    add('oak', box(5.9, 0.22, bd + 0.15), f(0.9, 3.42, bz + bd / 2), KC.oakDark)
    add('slate', box(6.1, 0.08, bd + 0.45), f(0.9, 3.56, bz + bd / 2 + 0.1, 0, 0.12), '#ffffff')
    add('glass', new THREE.PlaneGeometry(5.6, 2.5), f(0.9, 2.08, bz + bd), 0xffffff)
    for (const s of [-1, 1]) add('glass', new THREE.PlaneGeometry(bd, 2.5), f(0.9 + s * 2.85, 2.08, bz + bd / 2, Math.PI / 2), 0xffffff)
    for (const dx of [-2.85, -1.4, 0, 1.4, 2.85]) add('oak', box(0.1, 2.55, 0.1), f(0.9 + dx, 2.08, bz + bd), KC.oakDark)
    for (const s of [-1, 1]) add('oak', box(0.1, 2.55, 0.1), f(0.9 + s * 2.85, 2.08, bz + 0.05), KC.oakDark)
    add('window', new THREE.PlaneGeometry(5.6, 0.36), f(0.9, 3.12, bz + bd + 0.01), KC.glassWarm)
    add('oak', box(5.8, 0.07, 0.1), f(0.9, 2.92, bz + bd + 0.02), KC.oakDark)
    add('paint', box(9.8, 0.8, 0.1), f(0, 4.25, bz + 0.12), C.enamelGreen)
    sign(6.4, 0.68, [{ t: 'THE COPY SHOP', f: FONTS.didot }, { t: 'fork · clone · copy-on-write', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 22], ppm: 140 }, f(0, 4.25, bz + 0.2))
    // the press: a flywheel on the spinner, its boss named, on an iron frame
    gear(c, spin, f(0.9, 2.05, bz + 0.75), { r: 0.6, teeth: 16, thick: 0.14, spokes: 5, color: C.brass, speed: 0.22, label: 'fork', sub: 'same pages', bossR: 0.26 })
    add('iron', box(1.2, 1.1, 0.4), f(0.9, 1.35, bz + 0.45), C.ironGreen)
    add('iron', box(0.12, 1.4, 0.12), f(0.9, 1.5, bz + 0.62), C.ironGreen)
    c.pool.push([f.p(0.9, 0, bz + 2.5).x, y + 0.02, f.p(0, 0, bz + 2.5).z, 5, 0.7])
  }
  // the fitting room (execve): a curtained booth
  {
    const f = frame(70, y, -12, 0)
    add('oak', box(2.4, 3.0, 2.4), f(0, 1.5, 0), KC.oakDark)
    add('paint', box(2.0, 2.5, 0.06), f(0, 1.35, 1.22), KC.velvet)
    for (let i = 0; i < 6; i++) add('paint', box(0.05, 2.5, 0.08), f(-0.85 + i * 0.34, 1.35, 1.25), '#163028')
    add('brass', box(2.2, 0.06, 0.06), f(0, 2.65, 1.28), C.brass)
    sign(1.6, 0.4, [{ t: 'execve', f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, ppm: 200 }, f(0, 3.25, 1.24))
  }
}

// ================================================================ THE SIGNAL POST (telegraph office)
export function buildSignalPost(k) {
  const { c, A, out } = k
  const { add, sign, plate } = c
  const y = U15
  const F = frame(91, y, -30, 0)
  engineHouse(c, F, 16, 10, 8, { roof: 'x', rh: 2.6, bays: 4, front: false, door: false, pilasters: false, lit: 0.8 })
  // the slot wall: 10 x 5 telegram slots, the grid exactly as the scenes use it
  // (12 x 6.2 m centred 3.4 up, its face at z = -24.94; slot 1312 is col 6, row 2)
  const gw = 12
  const gh = 6.2
  const gy = 3.4
  const fz = 5.06
  const cols = 10
  const rows = 5
  add('oak', box(gw + 0.5, gh + 0.5, 0.2), F(0, gy, fz - 0.12), KC.oakDark)
  const list = [1, 2, 44, 98, 210, 377, 512, 640, 811, 904, 1001, 1088, 1144, 1203, 1250, 1290, 1388, 1402, 1500, 1622, 1789, 1844, 1901, 2048, 2101]
  plate(
    gw,
    gh,
    (g, W, H) => {
      g.fillStyle = '#2a1a10'
      g.fillRect(0, 0, W, H)
      const cw = W / cols
      const rh = H / rows
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      let kk = 0
      for (let r = 0; r < rows; r++)
        for (let cc = 0; cc < cols; cc++) {
          const n = r === 2 && cc === 6 ? 1312 : list[kk++ % 25] + (r > 2 ? 1000 : 0)
          const x0 = cc * cw
          const y0 = r * rh
          const grd = g.createLinearGradient(0, y0, 0, y0 + rh)
          grd.addColorStop(0, '#120b06')
          grd.addColorStop(1, '#2c1d12')
          g.fillStyle = grd
          g.fillRect(x0 + 5, y0 + 5, cw - 10, rh - 30)
          // a buff telegram form waiting in many slots
          if (hash(r * 17 + cc * 3.1) > 0.45 && n !== 1312) {
            g.fillStyle = '#e2cf9a'
            g.fillRect(x0 + 14, y0 + 14 + hash(r + cc) * 6, cw - 28, rh - 56)
            g.fillStyle = 'rgba(42,26,16,0.5)'
            for (let l = 0; l < 3; l++) g.fillRect(x0 + 20, y0 + 26 + l * 8, (cw - 40) * (0.5 + 0.5 * hash(r * 50 + cc * 7 + l)), 2)
          }
          g.fillStyle = '#b8903e'
          g.fillRect(x0 + 6, y0 + rh - 27, cw - 12, 24)
          g.fillStyle = n === 1312 ? KC.pink : '#efe6cf'
          g.fillRect(x0 + 9, y0 + rh - 25, cw - 18, 20)
          g.fillStyle = '#1b2a4a'
          g.font = `700 18px ${FONTS.mono}`
          g.fillText(String(n), x0 + cw / 2, y0 + rh - 14)
        }
    },
    F(0, gy, fz),
    { ppm: 64, back: false },
  )
  // oak dividers standing proud of the board
  for (let i = 0; i <= cols; i++) add('oak', box(0.06, gh + 0.06, 0.1), F(-gw / 2 + (i * gw) / cols, gy, fz + 0.05), KC.oak)
  for (let j = 0; j <= rows; j++) add('oak', box(gw + 0.06, 0.06, 0.1), F(0, gy - gh / 2 + (j * gh) / rows, fz + 0.05), KC.oak)
  // the awning: iron and glass on brackets and two posts
  add('iron', box(16.6, 0.16, 3.2), F(0, 6.75, 6.45), C.ironGreen)
  add('glass', box(16.4, 0.04, 3.0), F(0, 6.86, 6.45), 0xffffff)
  for (let i = 0; i < 17; i++) add('iron', box(0.05, 0.3, 0.05), F(-8 + i, 6.52, 7.98), C.ironGreen)
  add('iron', box(16.6, 0.08, 0.06), F(0, 6.38, 7.99), C.ironGreen)
  for (const x of [-7.9, 7.9]) column(c, F.p(x, 0, 7.6).x, y, F.p(0, 0, 7.6).z, 6.7, 0.13)
  sign(8.4, 1.0, [{ t: 'SIGNAL POST OFFICE', f: FONTS.didot }, { t: 'telegrams filed by PID · handed over with the next ticket', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [56, 22], ppm: 110 }, F(0, 7.6, 5.07))
  // slot 1312 (col 6 of 10, row 2 of 5)
  A.set('signal.slot.1312', F.p(-6 + 12 * (6.5 / 10), 3.4 + 3.1 - 6.2 * (2.5 / 5) + 0.3, 5.15), 0)
  A.set('signal.post', F.p(0, 0, 8.5), Math.PI)
  A.set('signal.clerk', F.p(1.4, 0, 6.2), Math.PI)
  out.lights.push({ pos: F.p(2.0, 5.6, 9.0).toArray(), color: 0xffb468, intensity: 22, distance: 12 })
  c.lamp(84.5, y, -20.6)
  c.lamp(97.5, y, -20.6)

  // ---- the telegraph counter (an annex west of the Post): signals go out here
  {
    const f = frame(78.6, y, -28.8, 0)
    add('oak', box(6.4, 3.4, 4.9), f(0, 1.7, 0), '#5a3a22')
    add('oak', box(6.8, 0.2, 5.5), f(0, 3.5, 0.2), '#2a3a2e')
    add('window', new THREE.PlaneGeometry(4.6, 1.5), f(0, 2.0, 2.46), new THREE.Color(1.7, 1.2, 0.7))
    for (let i = 0; i <= 4; i++) add('oak', box(0.07, 1.5, 0.06), f(-2.3 + i * 1.15, 2.0, 2.48), '#3a2414')
    add('oak', box(6.4, 0.1, 0.6), f(0, 1.2, 2.75), '#7a5232')
    sign(5.6, 0.75, [{ t: 'TELEGRAPH · SIGNALS', f: FONTS.didot }, { t: 'SIGHUP · SIGTERM · SIGKILL · delivered to any PID', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [50, 22], ppm: 140 }, f(0, 3.05, 2.5))
    add('brass', box(0.3, 0.05, 0.14), f(-1.6, 1.3, 2.8), C.brass)
    add('brass', box(0.24, 0.03, 0.03), f(-1.6, 1.38, 2.8, 0, 0, 0.08), C.brass)
    add('iron', cyl(0.04, 0.04, 0.06, 8), f(-1.5, 1.42, 2.8), '#111111')
    c.plate(0.4, 0.28, (g, W, H) => paperSlip(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.font = `700 ${H * 0.12}px ${FONTS.copper}`
      g.fillText('SIGNAL OUT', W / 2, H * 0.2)
      g.font = `700 ${H * 0.2}px ${FONTS.didot}`
      g.fillText('SIGHUP → 1312', W / 2, H * 0.52)
      g.font = `500 ${H * 0.09}px ${FONTS.type}`
      g.fillText('via 62 kill', W / 2, H * 0.78)
    }, { bg: '#e9dcae', edge: '#9a7a3a' }), f(0.6, 1.26, 2.8, 0.15, -Math.PI / 2), { ppm: 900 })
    // the wires: insulators on the roof, up the wall to the street
    for (let i = 0; i < 5; i++) {
      const x = 76.6 + i
      add('paint', cyl(0.05, 0.06, 0.15, 6), M(x, y + 3.7, -30.8), '#e8e4dc')
      add('iron', tubeAlong([[x, y + 3.75, -30.8], [x - 0.3, y + 9, -45], [x - 0.6, y + 20, -63.6], [x - 0.6, 40.4, -63.85]], 0.014, 14, 3), null, 0x111111)
    }
    c.pool.push([78.6, y + 0.02, -25, 4, 0.7])
  }
}

// ================================================================ TTY SWITCH HOUSE (a telephone exchange)
export function buildTTY(k) {
  const { c, A, out } = k
  const { add, sign, plate } = c
  const y = U15
  const F = frame(76, y, 6, 0)
  engineHouse(c, F, 20, 10, 6.6, { roof: 'x', rh: 2.2, bays: 5, door: { x: 0, w: 1.8, h: 3.0 }, lit: 0.95, backWin: true })
  sign(7.6, 0.95, [{ t: 'TTY SWITCH HOUSE', f: FONTS.didot }, { t: 'telephone exchange · line discipline', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [52, 24], ppm: 110 }, F(0, 5.5, 5.24))
  // the jack field on the front: the lines from Terminal Row
  plate(
    2.4,
    1.2,
    (g, W, H) => {
      g.fillStyle = '#3a2414'
      g.fillRect(0, 0, W, H)
      const lines = ['tty1', 'tty2', 'ttyS0', 'pts/0', 'pts/1', 'pts/2', 'pts/3', 'pts/4']
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      lines.forEach((t, i) => {
        const x = (W / 4) * ((i % 4) + 0.5)
        const yy = (H / 2) * (Math.floor(i / 4) + 0.5)
        g.fillStyle = '#b8903e'
        g.beginPath()
        g.arc(x, yy - 6, 9, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#0d0b09'
        g.beginPath()
        g.arc(x, yy - 6, 4, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#efe6cf'
        g.font = `700 13px ${FONTS.mono}`
        g.fillText(t, x, yy + 14)
      })
    },
    F(-6.5, 3.5, 5.24),
    { ppm: 160 },
  )
  // the cable head where Terminal Row's lines arrive, on the north wall
  add('iron', box(4.6, 1.8, 0.5), F(1.2, 5.6, -5.2), C.ironGreen)
  for (let i = 0; i < 3; i++) add('paint', cyl(0.07, 0.08, 0.2, 6), F(i * 1.2, 6.6, -5.0), '#e8e4dc')
  A.set('tty.switch', F.p(0, 0, 7), Math.PI)
}

// ================================================================ IPC TUBES (pipes: the buffer canister)
export function buildIPC(k) {
  const { c, out } = k
  const { add, sign, plate } = c
  const y = U6
  const x = 64
  const z = 36
  add('stone', cyl(3.8, 4.0, 0.6, 32), M(x, y + 0.3, z), KC.stone)
  add('brass', cyl(3.2, 3.2, 6, 32), M(x, y + 3.6, z), C.brass)
  for (const yy of [1.2, 3.0, 4.8, 6.4]) add('brass', new THREE.TorusGeometry(3.24, 0.07, 6, 48), M(x, y + 0.6 + yy, z, 0, Math.PI / 2), C.copper)
  add('iron', cyl(3.4, 3.4, 0.4, 32), M(x, y + 6.8, z), C.ironGreen)
  add('brass', new THREE.SphereGeometry(3.2, 24, 6, 0, Math.PI * 2, 0, Math.PI * 0.18), M(x, y + 4.0, z), C.brass)
  // the level glass: the buffer two-thirds full
  add('glass', box(0.5, 4.4, 0.1), M(x, y + 3.6, z + 3.25), 0xffffff)
  add('glow', box(0.36, 2.8, 0.04), M(x, y + 2.8, z + 3.2), new THREE.Color(1.3, 0.85, 0.4))
  for (let i = 0; i <= 4; i++) add('iron', box(0.6, 0.03, 0.05), M(x, y + 1.4 + i * 1.1, z + 3.32), C.iron)
  plate(
    1.5,
    1.5,
    (g, W) => {
      g.fillStyle = '#0d0b09'
      g.fillRect(0, 0, W, W)
      g.fillStyle = '#efe6cf'
      g.beginPath()
      g.arc(W / 2, W / 2, W / 2 - 3, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#1a1612'
      for (let i = 0; i <= 16; i++) {
        const a = -Math.PI * 0.75 + (i / 16) * Math.PI * 1.5
        g.lineWidth = i % 4 ? 2 : 5
        g.beginPath()
        g.moveTo(W / 2 + Math.sin(a) * W * 0.42, W / 2 - Math.cos(a) * W * 0.42)
        g.lineTo(W / 2 + Math.sin(a) * W * 0.36, W / 2 - Math.cos(a) * W * 0.36)
        g.stroke()
      }
      g.fillStyle = '#1b2a4a'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'PIPE BUFFER', W / 2, W * 0.66, W * 0.6, W * 0.08, FONTS.copper, '700')
      fit(g, '64 KiB', W / 2, W * 0.78, W * 0.5, W * 0.1, FONTS.didot, '700')
      g.strokeStyle = '#1a1612'
      g.lineWidth = 6
      g.beginPath()
      g.moveTo(W / 2, W / 2)
      g.lineTo(W / 2 + Math.sin(0.55) * W * 0.34, W / 2 - Math.cos(0.55) * W * 0.34)
      g.stroke()
    },
    M(x + 1.8, y + 4.2, z + 2.68, 0.6),
    { ppm: 180, circle: true },
  )
  add('brass', new THREE.TorusGeometry(0.76, 0.06, 6, 32), M(x + 1.8, y + 4.2, z + 2.7, 0.6), C.brass)
  // pneumatic tubes from the Heights dip into the canister: glass, banded in
  // brass every metre, a copper capsule riding in each
  for (const [dx, k] of [[-6, 0], [6, 1], [-9, 2]]) {
    const pts = [[x + dx, y + 0.5, z - 4], [x + dx * 0.8, y + 9, z - 2], [x + dx * 0.3, y + 7.6, z], [x + dx * 0.12, y + 6.9, z]].map((p) => new THREE.Vector3(...p))
    const cu = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2)
    add('glass', new THREE.TubeGeometry(cu, 24, 0.36, 10), null, 0xffffff)
    const L = cu.getLength()
    const up = new THREE.Vector3(0, 1, 0)
    for (let d = 0.5; d < L - 0.2; d += 1.0) {
      const u = d / L
      const q = new THREE.Quaternion().setFromUnitVectors(up, cu.getTangentAt(u))
      add('brass', cyl(0.4, 0.4, 0.12, 14), new THREE.Matrix4().compose(cu.getPointAt(u), q, new THREE.Vector3(1, 1, 1)), C.brass)
    }
    for (const u of [0.32 + k * 0.12, 0.7]) {
      const q = new THREE.Quaternion().setFromUnitVectors(up, cu.getTangentAt(u))
      const m = new THREE.Matrix4().compose(cu.getPointAt(u), q, new THREE.Vector3(1, 1, 1))
      add('brass', cyl(0.24, 0.24, 0.9, 12), m, C.copper)
      add('brass', cyl(0.25, 0.25, 0.08, 12), m.clone().multiply(M(0, 0.45, 0)), C.brass)
      add('brass', cyl(0.25, 0.25, 0.08, 12), m.clone().multiply(M(0, -0.45, 0)), C.brass)
    }
    add('stone', box(1.5, 0.5, 1.5), M(x + dx, y + 0.25, z - 4), KC.stone)
    add('iron', cyl(0.5, 0.55, 0.4, 12), M(x + dx, y + 0.65, z - 4), C.ironGreen)
  }
  // a relief valve that blows off steam
  add('brass', cyl(0.12, 0.12, 1.0, 8), M(x - 1.5, y + 7.5, z - 1), C.brass)
  add('brass', cyl(0.25, 0.18, 0.3, 8), M(x - 1.5, y + 8.0, z - 1), C.brass)
  out.puffs.push({ pos: [x - 1.5, y + 8.3, z - 1], rate: 0.25, n: 6, rise: 5, size: 1.6, col: [0.7, 0.68, 0.66], a: 0.4, seed: 77, wind: [1, 0, 1.5], kind: 'steam' })
  add('iron', cyl(0.08, 0.1, 3.0, 8), M(x, y + 1.5, z + 8), C.ironGreen)
  sign(4.2, 0.8, [{ t: 'IPC TUBES', f: FONTS.didot }, { t: 'pipes · a buffer between two houses', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 140 }, M(x, y + 2.7, z + 8.06), true)
  c.pool.push([x, y + 0.02, z + 4, 6, 0.5])
  c.lamp(x - 6, y, z + 7.5)
  c.lamp(x + 6, y, z + 7.5)
}

// ================================================================ SOCKET EXCHANGE & PROTOCOL SORTING HOUSE
export function buildSockets(k) {
  const { c, A, out } = k
  const { add, sign } = c
  const y = U15
  // the shed
  shed(c, { x0: 124, x1: 172, zN: -40, zS: -18, y0: y, yN: y + 11, yS: y + 9, yC: y + 21, bay: 8, glaze: [0.06, 0.94] })
  // the name board hangs in front of the colonnade on brackets from the
  // eaves girder, clear of the columns
  sign(12, 1.0, [{ t: 'SOCKET EXCHANGE', f: FONTS.didot }], { bg: C.enamelGreen, fg: C.gold }, M(150, y + 8.25, -16.6))
  for (const dx of [-4.6, 4.6]) {
    add('iron', box(0.08, 0.08, 1.6), M(150 + dx, y + 8.95, -17.35), C.ironGreen)
    add('iron', box(0.05, 0.25, 0.05), M(150 + dx, y + 8.82, -16.65), C.ironGreen)
    add('iron', box(0.06, 0.06, 1.0), M(150 + dx, y + 8.55, -17.35, 0, 0.55), C.ironGreen)
  }
  // pillar boxes (sockets): bronze-green, AF_UNIX in brass; a cream enamel
  // posting plate with its slot on each, one port plate per row
  for (let r = 0; r < 3; r++) {
    const z = -35 + r * 4.6
    for (let cc = 0; cc < 20; cc++) {
      const x = 124 + cc * 2.7
      const unix = r === 2 && cc < 5
      const key = unix ? 'brass' : 'paint'
      const col = unix ? C.brass : '#3E6E58'
      add(key, cyl(0.4, 0.44, 1.35, 12), M(x, y + 0.2 + 0.675, z), col)
      add('stone', cyl(0.5, 0.52, 0.2, 12), M(x, y + 0.1, z), KC.stoneDark)
      add(key, new THREE.SphereGeometry(0.47, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(x, y + 1.55, z), col)
      add(key, cyl(0.5, 0.5, 0.1, 12), M(x, y + 1.56, z), col)
      add('paint', box(0.42, 0.2, 0.03), M(x, y + 1.24, z + 0.41), C.enamelCream)
      add('iron', box(0.32, 0.045, 0.02), M(x, y + 1.26, z + 0.43), '#0d0b09')
      add('brass', cyl(0.445, 0.445, 0.05, 12), M(x, y + 1.4, z), C.brass)
    }
    add('iron', cyl(0.05, 0.07, 1.9, 6), M(121.6, y + 0.95, z), C.ironGreen)
    sign(1.7, 0.42, [{ t: `PORTS ${3 + r * 20}–${22 + r * 20}`, f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, ppm: 180 }, M(121.6, y + 1.75, z + 0.07))
  }
  for (const px of [130, 146, 162]) c.pool.push([px, y + 0.02, -30.4, 7, 0.55])
  sign(3.2, 0.62, [{ t: 'AF_UNIX', f: FONTS.mono, w: '700' }, { t: 'letters that never leave the city', f: FONTS.gill }], { bg: C.enamelCream, fg: KC.navyT, sizes: [36, 18], ppm: 160 }, M(129.4, y + 2.6, -24.0))
  add('iron', cyl(0.06, 0.08, 2.4, 6), M(129.4, y + 1.2, -24.1), C.ironGreen)
  A.set('socket.exchange', new THREE.Vector3(150, y, -18), Math.PI)
  // the Protocol Sorting House
  const P = frame(150, y, 2, 0)
  engineHouse(c, P, 40, 14, 9, { roof: 'x', rh: 3.2, bays: 9, door: { x: 0, w: 3.2, h: 4.0 }, lit: 0.8, backWin: true })
  sign(11, 1.2, [{ t: 'PROTOCOL SORTING HOUSE', f: FONTS.didot }, { t: 'TCP/IP · sequence numbers stamped · resends shelved', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [60, 24], ppm: 160 }, P(0, 7.7, 7.24))
  // the signpost forest of routes
  const routes = ['default via 10.0.0.1', '10.0.0.0/24 eth0', '127.0.0.0/8 lo', '169.254.0.0/16', '::1 lo', 'fe80::/64 eth0', '172.17.0.0/16 docker0', '192.168.1.0/24', '0.0.0.0/0']
  for (let i = 0; i < 18; i++) {
    const px = 128 + hash(i * 3.7) * 44
    const pz = 11 + hash(i * 5.3) * 5
    add('iron', cyl(0.05, 0.07, 2.8, 6), M(px, y + 1.4, pz), C.ironGreen)
    add('brass', new THREE.SphereGeometry(0.07, 6, 4), M(px, y + 2.82, pz), C.brass)
    const nf = i % 3 === 0 ? 2 : 1
    for (let j = 0; j < nf; j++) {
      const a = hash(i * 7 + j) * Math.PI * 2
      const t = routes[(i * 2 + j) % routes.length]
      sign(1.5, 0.26, [{ t, f: FONTS.mono, w: '700' }], { bg: j ? C.enamelNavy : C.enamelCream, fg: j ? C.cream : KC.navyT, ppm: 130, rivets: false, radius: 0.25 }, M(px + Math.cos(a) * 0.78, y + 2.4 - j * 0.36, pz - Math.sin(a) * 0.78, a), true)
    }
  }
  for (let i = 0; i < 4; i++) c.lamp(126 + i * 16, y, -12)
}

// ================================================================ lower terrace: NETFILTER CUSTOMS, QDISC PLATFORMS
export function buildPortRoad(k) {
  const { c, out } = k
  const { add, sign } = c
  const y = U6
  // customs booths with barrier arms
  for (let i = 0; i < 6; i++) {
    const f = frame(128 + i * 9, y, 22, 0)
    add('oak', box(2.6, 2.7, 2.2), f(0, 1.35, 0), i % 2 ? '#3a4a3a' : '#4a3a2a')
    add('iron', box(3.0, 0.2, 2.6), f(0, 2.8, 0), C.ironGreen)
    add('iron', new THREE.ConeGeometry(1.9, 0.7, 4).rotateY(Math.PI / 4), f(0, 3.25, 0, 0, 0, 0, 1, 1, 0.8), C.ironGreen)
    add('window', new THREE.PlaneGeometry(1.5, 1.0), f(0, 1.7, 1.11), KC.glassWarm)
    add('iron', box(0.3, 1.0, 0.3), f(1.9, 0.5, 0.4), C.iron)
    for (let s = 0; s < 6; s++) add('paint', box(0.66, 0.13, 0.13), f(2.4 + s * 0.66, 1.05, 0.4), s % 2 ? C.cream : C.iron)
    out.lampsK.push(f.p(0, 3.0, 1.2))
    c.globe(f.p(0, 0, 1.3).x, y + 3.0, f.p(0, 0, 1.3).z, 0.12)
  }
  // the Customs House at the road's east end: the conntrack ledger
  {
    const f = frame(186, y, 22, 0)
    engineHouse(c, f, 10, 6, 6, { wall: 'stone', tint: KC.stone, pilasters: false, roof: 'x', rh: 2.0, bays: 3, door: { x: 0, w: 1.6, h: 2.8 }, lit: 0.9 })
    sign(5.6, 0.8, [{ t: 'CUSTOMS HOUSE', f: FONTS.didot }, { t: 'conntrack · every connection on the ledger', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [44, 20], ppm: 120 }, f(0, 4.7, 3.06))
  }
  sign(8.4, 0.95, [{ t: 'NETFILTER CUSTOMS', f: FONTS.didot }, { t: 'nftables · every packet checked against the book', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [52, 22], ppm: 100 }, M(150, y + 4.2, 18.7), true)
  for (const dx of [-3.8, 3.8]) add('iron', cyl(0.08, 0.1, 4.6, 8), M(150 + dx, y + 2.3, 18.6), C.ironGreen)
  // the Qdisc platforms: stone platforms, iron canopies with valances, rails
  const names = ['pfifo_fast', 'fq_codel', 'htb']
  for (let p = 0; p < 3; p++) {
    const z = 36 + p * 6
    add('stone', box(46, 0.9, 2.6), M(150, y + 0.45, z), KC.stone)
    add('stone', box(46, 0.12, 0.3), M(150, y + 0.96, z + 1.2), '#e6dcc0')
    for (const x of [-20, -10, 0, 10, 20]) column(c, 150 + x, y + 0.9, z, 3.2, 0.12)
    add('slate', box(47, 0.14, 3.4), M(150, y + 4.15, z, 0, 0.06), '#ffffff')
    for (let i = 0; i < 46; i++) add('oak', box(1.0, 0.36, 0.04), M(127.5 + i, y + 3.92, z + 1.72), i % 2 ? '#e6dcc0' : '#d8ccae')
    for (const dz of [2.8, 3.8]) add('iron', box(46, 0.12, 0.1), M(150, y + 0.06, z + dz), '#5a5a5e')
    sign(3.2, 0.5, [{ t: names[p], f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, ppm: 150 }, M(150, y + 3.4, z + 0.02), true)
    for (const dx of [-12, 12]) out.lampsK.push(new THREE.Vector3(150 + dx, y + 3.7, z))
    for (const dx of [-12, 12]) c.globe(150 + dx, y + 3.75, z, 0.14)
  }
  sign(6.4, 0.9, [{ t: 'QDISC PLATFORMS', f: FONTS.didot }, { t: 'the last queue before the wire', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 120 }, M(150, y + 2.4, 52.1), true)
  for (const dx of [-2.6, 2.6]) add('iron', cyl(0.07, 0.09, 2.9, 8), M(150 + dx, y + 1.45, 52.0), C.ironGreen)
  for (let i = 0; i < 4; i++) c.lamp(124 + i * 16, y, 30)
}
