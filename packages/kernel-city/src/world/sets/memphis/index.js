// Pop Memphis: Kernel City as a 1980s postmodern design object. Colour-blocked
// volumes (cylinders, cones, wedges, arches) in primaries and pastels, terrazzo,
// squiggle and grid laminates, flat bright light and hard shadows. The slice
// is a stepped composition: the Heights (user space) on a terrazzo terrace up
// top, the Boundary as a black-and-white striped wall crossed by playful
// syscall slides, lifts, tubes and stairs, the Kernel as a monumental square of
// stacked shapes on a grid laminate floor, and the Hardware as islands in a
// swimming pool. One reserved accent, signal red, means deleted / error /
// privilege and nothing else.
import * as THREE from 'three'
import { Kit, Atlas, C, FONT, MONO, hash, box, cyl, cone, sphere, arch, rainbow, wedge, gable, poly, zigzag, squiggleTube, terrazzo, gridTex, stripeTex, dotsTex, squiggleTex, waterTex, tapeTex } from './lib.js'

export const meta = {
  id: 'memphis',
  name: 'Pop Memphis',
  pitch:
    'Kernel City as a 1980s postmodern design object: colour-blocked cylinders, cones, wedges and arches on terrazzo and grid laminate, under flat bright light with hard shadows. User space is a pastel terrace of chunky process houses; the kernel below is a monumental square of stacked shapes; the hardware sits on islands in a swimming pool.',
  order: 19,
  legend: {
    'user space': 'The Terrace: a cream terrazzo esplanade of colour-blocked houses, one per process, PID on the door plate',
    boundary: 'The Stripe: a sheer black-and-white striped wall; the red privilege line runs along its lip',
    syscall: 'Playground crossings, each with a numbered disc: a yellow slide (1 write), an arch lift (257 openat), a pneumatic tube (62 kill), candy stairs (0 read)',
    kernel: 'The Square: monuments of stacked shapes on a black-and-white grid floor: the VFS is a giant yellow "/" on a black drum, the scheduler a clock tower, Task Hall a pastel colonnade',
    'inode': 'Little pastel houses in the Inode Yard, each with an "ino / links" plate',
    'deleted inode': 'The all-red house: links 0, risen off its plot like a balloon, the plot left as a red dashed outline and a dotted ghost; only gabbyd\'s fd 3 string, tied underneath, holds it down',
    hardware: 'The Pool: devices are islands; nvme0 is a grid-laminate drum with a full gauge, eth0 a lightning mast, boot a striped lighthouse, reached by the PCIe viaduct',
    'file descriptor': 'A hot-pink string with ink stripes, strung overhead on tall poles from the process door, over the lip, through a turnstile to the house it holds; tagged with its number',
    'struct file': 'Open File Turnstiles on the Square: every fd cord threads one (fd 3, O_APPEND) on its way to its house',
    '/proc': "Pip's hatch, cut into the lip of the Stripe: you ask across the boundary and the kernel fills the pigeonholes from below up a cobalt chute; 1312's boxed in red, the fd printout on the counter",
    signal: 'Telegrams rolled in capsules and dropped down the 62 kill tube to the Signal Post drum; SIGHUP\'s lies open at Dee\'s feet',
    'ring buffer': 'The narrator: a giant upright ring in the Square with the dmesg tape rolling round it, and a ticker printer cut into the lip; it reports only quiet boot lines (a full disk writes nothing to the log)',
    'path lookup': 'A yellow terrazzo inlay with cobalt chevrons on the Square floor, from the foot of lift 257 round the VFS mosaic, out of the /var/log gate, through the turnstiles to the Yard',
    errno: 'Red tickets spat out by the errno post: -28 ENOSPC',
    'reserved accent': 'Signal red: deleted, error, privilege',
  },
}

const HY = 14 // the terrace top
const FDPINK = '#ff3d9a' // the fd string: one hot pink nothing else uses
const ZC = -14 // the striped wall (boundary) face

export function make({ renderer }) {
  const root = new THREE.Group()
  root.name = 'memphis'
  const k = new Kit()
  const atlas = new Atlas(4096)
  // screen-printed shading: three flat tones with hard terminators, no CG gradients
  const toneMap = new THREE.DataTexture(new Uint8Array([110, 200, 255]), 3, 1, THREE.RedFormat)
  toneMap.minFilter = toneMap.magFilter = THREE.NearestFilter
  toneMap.generateMipmaps = false
  toneMap.needsUpdate = true
  const L = (o = {}) => new THREE.MeshToonMaterial({ gradientMap: toneMap, ...o })

  // ------------------------------------------------ materials
  const plain = ['ink', 'paper', 'cream', 'pink', 'blush', 'mint', 'teal', 'sky', 'cobalt', 'yellow', 'lilac', 'peach', 'lime', 'alarm']
  for (const n of plain) k.mat(n, L({ color: C[n] }))
  k.mat('alarmGlow', L({ color: C.alarm, emissive: C.alarm, emissiveIntensity: 0.18 }))
  k.mat('terrCream', L({ map: terrazzo('#f3e8d2', [C.pink, C.mint, C.cobalt, C.yellow, C.ink, C.lilac, C.sky], 1, 420, 0.55) }), { uv: 5 })
  k.mat('terrPink', L({ map: terrazzo('#ffc9de', [C.ink, C.cobalt, C.yellow, C.paper, C.teal], 2, 260) }), { uv: 5 })
  k.mat('terrMint', L({ map: terrazzo('#a9ead4', [C.ink, C.pink, C.paper, C.cobalt, C.yellow], 3, 360, 0.6) }), { uv: 5 })
  k.mat('stripeWall', L({ map: stripeTex(C.paper, C.ink, 4, true) }), { uv: 9 })
  k.mat('floorGrid', L({ map: gridTex('#fbf8f1', C.ink, 4, 4) }), { uv: 6 })
  k.mat('lam', L({ map: gridTex(C.paper, C.ink, 8, 7) }), { uv: 2.4 })
  k.mat('squigPink', L({ map: squiggleTex(C.pink, C.ink, 3, 4, 9, C.yellow) }), { uv: 7 })
  k.mat('squigMint', L({ map: squiggleTex(C.mint, C.ink, 5, 4, 9, C.paper) }), { uv: 7 })
  k.mat('squigLilac', L({ map: squiggleTex(C.lilac, C.paper, 7, 3, 10) }), { uv: 6 })
  k.mat('dotsYellow', L({ map: dotsTex(C.yellow, C.ink, 4, 0.15) }), { uv: 3 })
  k.mat('dotsCobalt', L({ map: dotsTex(C.cobalt, C.paper, 4, 0.12) }), { uv: 3 })
  k.mat('bandsBW', L({ map: bands(C.paper, C.ink) }), { uv: 1.2 })
  k.mat('bandsPink', L({ map: bands(C.paper, C.pink) }), { uv: 3.2 })
  k.mat('hazard', L({ map: stripeTex(C.alarm, C.paper, 4, true) }), { uv: 1.2 })
  const labelMat = k.mat('label', L({ map: atlas.tex, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { edges: false })
  labelMat.userData.noCast = true
  k.mat('labelCast', L({ map: atlas.tex, alphaTest: 0.5, side: THREE.DoubleSide }), { edges: false })
  k.mat('glass', L({ color: '#bfe8ff', emissive: '#bfe8ff', emissiveIntensity: 0.15 }))

  function bands(a, b) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')
    g.fillStyle = a
    g.fillRect(0, 0, 64, 64)
    g.fillStyle = b
    g.fillRect(0, 0, 64, 32)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }

  // ------------------------------------------------ label helpers
  // a card facing ry (0 = +z), centre at (x,y,z)
  const card = (geo, x, y, z, ry = 0, rx = 0, key = 'label') => k.add(key, geo, [x, y, z], [rx, ry, 0])
  const text = (w, h, lines, opt, x, y, z, ry = 0, rx = 0) => card(atlas.text(w, h, lines, opt), x, y, z, ry, rx)
  const plate = (s, x, y, z, ry = 0, w = 1.5) => text(w, w * 0.36, s, { ppm: 160, bg: C.paper, fg: C.ink, border: 0.12, radius: 0.18 }, x, y, z, ry)
  // a syscall disc: big number + name
  function syscallDisc(num, name, x, y, z, r = 1.7, ry = 0, ring = C.ink) {
    k.add('ink', cyl(r + 0.12, r + 0.12, 0.3, 40), [x - Math.sin(ry) * 0.3, y, z - Math.cos(ry) * 0.3], [Math.PI / 2, ry, 0])
    text(r * 2, r * 2, [{ t: num, size: 0.5 }, { t: name, size: 0.2, weight: 700 }], { ppm: 120, bg: C.yellow, fg: ring, shape: 'circle', border: 0.03 }, x + Math.sin(ry) * 0.04, y, z + Math.cos(ry) * 0.04, ry)
  }

  // ================================================ THE TERRACE (user space)
  k.add('stripeWall', box(152, HY + 3 - 0.3, 72), [0, -3, -50])
  k.add('terrCream', box(152, 0.3, 72), [0, HY - 0.3, -50])
  // the street: black with a white squiggle centre line, kerbs in pink
  k.add('ink', box(152, 0.06, 8), [0, HY, -36])
  k.add('pink', box(152, 0.22, 0.5), [0, HY, -31.75])
  k.add('pink', box(152, 0.22, 0.5), [0, HY, -40.25])
  k.add('terrPink', box(152, 0.2, 3.6), [0, HY, -42.2])
  for (let i = 0; i < 15; i++) card(squiggleLine(), -70 + i * 10, HY + 0.08, -36, 0, -Math.PI / 2)
  // a zebra crossing in front of Dee's office
  for (let i = 0; i < 6; i++) k.add('paper', box(0.7, 0.03, 7), [10 + i * 1.4, HY + 0.06, -36])

  function squiggleLine() {
    return atlas.card(10, 0.7, 40, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      g.strokeStyle = C.paper
      g.lineWidth = h * 0.28
      g.lineCap = 'round'
      g.beginPath()
      for (let i = 0; i <= 60; i++) g.lineTo((i / 60) * w, h / 2 + Math.sin((i / 60) * Math.PI * 8) * h * 0.25)
      g.stroke()
    })
  }

  // the kerb along the lip, with the red privilege line on it (gaps at crossings)
  const gaps = [[-44, 1.8], [-6, 3.2], [2, 3.05], [14, 1.2], [69, 1.6]]
  {
    let x0 = -76
    const segs = []
    for (const [gx, gw] of [...gaps, [76, 0]]) {
      segs.push([x0, gx - gw])
      x0 = gx + gw
    }
    for (const [a, b] of segs) {
      if (b - a < 0.2) continue
      k.add('bandsBW', box(b - a, 0.55, 0.7), [(a + b) / 2, HY, ZC - 0.35])
      k.add('alarm', box(b - a, 0.04, 0.18), [(a + b) / 2, HY + 0.55, ZC - 0.35])
    }
  }

  // ---- process houses (fronts at z = -44)
  const FZ = -44
  // init, PID 1: a stacked totem
  k.add('cobalt', box(9, 9, 9), [-62, HY, FZ - 4.5])
  k.add('dotsYellow', cyl(3.4, 3.4, 8), [-62, HY + 9, FZ - 4.5])
  k.add('pink', cone(3.6, 6.5, 4), [-62, HY + 17, FZ - 4.5], [0, Math.PI / 4, 0])
  k.add('ink', sphere(1.2), [-62, HY + 24.6, FZ - 4.5])
  door(-62, FZ, C.yellow)
  plate('init · 1', -62, HY + 3.1, FZ + 0.06)
  windowsRow(-62, HY + 5.2, FZ, [-3, 3], 'paper')

  // gabbyd, PID 1312: the chatty diarist
  const GX = -14
  k.add('ink', box(16.4, 1, 14.4), [GX, HY, FZ - 7])
  k.add('squigPink', box(16, 10, 14), [GX, HY + 1, FZ - 7])
  k.add('yellow', box(17, 0.8, 15), [GX, HY + 11, FZ - 7])
  k.add('cobalt', zigzag(16.4, 1.8, 0.6, 8), [GX, HY + 11.8, FZ + 0.2])
  k.add('dotsYellow', cyl(3.6, 3.6, 17), [GX - 8.2, HY, FZ - 1.6])
  k.add('cobalt', cone(4.4, 5.5), [GX - 8.2, HY + 17, FZ - 1.6])
  k.add('ink', sphere(1.1), [GX - 8.2, HY + 23.4, FZ - 1.6])
  k.add('mint', box(7.4, 0.5, 0.5), [GX - 8.2, HY + 8, FZ + 2.2]) // tower ring band (front)
  door(GX + 2, FZ, C.cobalt, C.yellow)
  plate('gabbyd · 1312', GX + 2, HY + 3.15, FZ + 0.08, 0, 2.2)
  // awning: half cylinder in pink stripes over the door
  k.add('bandsPink', barrel(1.3, 1.4), [GX + 2, HY + 3.45, FZ + 0.6])
  portholes(GX, HY + 5.4, FZ, [-4, 2, 6])
  portholes(GX, HY + 8.6, FZ, [-4, 6])
  // the big diary window the ribbon pours out of
  k.add('ink', box(3.2, 3.2, 0.3), [GX + 2, HY + 7.2, FZ + 0.05])
  k.add('paper', box(2.6, 2.6, 0.32), [GX + 2, HY + 7.5, FZ + 0.06])
  // speech-bubble sign on the roof
  k.add('paper', cyl(4.6, 4.6, 0.7, 48), [GX + 3, HY + 17.2, FZ - 3], [Math.PI / 2, 0, 0])
  k.add('paper', poly([[0, 0], [2.2, 0], [-0.6, -2.4]], 0.7), [GX + 1, HY + 13.6, FZ - 3])
  k.add('ink', box(0.4, 2, 0.4), [GX + 5.5, HY + 12, FZ - 3.4])
  k.add('ink', box(0.4, 2, 0.4), [GX + 0.5, HY + 12, FZ - 3.4])
  text(8, 4.6, [{ t: 'gabbyd', size: 0.42 }, { t: 'dear diary…', size: 0.22, weight: 600, color: C.cobalt }], { ppm: 90, bg: null, fg: C.ink }, GX + 3, HY + 17.3, FZ - 2.25)

  // cron, PID 411: a slim clock house
  k.add('squigMint', box(7, 12, 8), [-36, HY, FZ - 4])
  k.add('pink', gable(8, 4, 9), [-36, HY + 12, FZ - 4])
  k.add('paper', cyl(2, 2, 0.4, 36), [-36, HY + 9, FZ + 0.1], [Math.PI / 2, 0, 0])
  k.add('ink', box(0.18, 1.5, 0.1), [-36, HY + 9, FZ + 0.58], [0, 0, 0.6])
  k.add('ink', box(0.18, 1.1, 0.1), [-36, HY + 9, FZ + 0.6], [0, 0, -1.7])
  door(-36, FZ, C.cobalt)
  plate('cron · 411', -36, HY + 3.1, FZ + 0.06)

  // Dee, bash PID 2048: the detective's office
  const DX = 14
  k.add('cobalt', box(15, 9, 12), [DX, HY, FZ - 6])
  k.add('lam', box(15.2, 2.4, 12.2), [DX, HY + 9, FZ - 6])
  k.add('yellow', box(15.6, 0.5, 12.6), [DX, HY + 11.4, FZ - 6])
  // the prompt sign: a black screen with $_ on the roof
  k.add('ink', box(6.2, 4.2, 0.6), [DX - 2, HY + 11.9, FZ - 4])
  text(5.6, 3.6, [{ t: '$ _', size: 0.62, font: MONO, color: C.paper }, { t: 'investigations', size: 0.2, color: C.yellow, weight: 600 }], { ppm: 90, bg: C.ink, fg: C.paper }, DX - 2, HY + 14, FZ - 3.68)
  k.add('pink', cyl(0.25, 0.25, 0.6), [DX - 4, HY + 11.9, FZ - 4])
  door(DX + 3, FZ, C.yellow, C.pink)
  plate('bash · 2048', DX + 3, HY + 3.15, FZ + 0.08, 0, 2)
  k.add('dotsYellow', barrel(1.3, 1.4), [DX + 3, HY + 3.45, FZ + 0.6])
  // a big magnifying glass on the facade
  k.add('yellow', new THREE.TorusGeometry(1.7, 0.3, 12, 40), [DX - 4, HY + 5.4, FZ + 0.4])
  k.add('glass', cyl(1.5, 1.5, 0.1, 36), [DX - 4, HY + 5.4, FZ + 0.35], [Math.PI / 2, 0, 0])
  k.add('ink', cyl(0.28, 0.28, 2.6), [DX - 4 + 1.3, HY + 5.4 - 1.3 - 2.2, FZ + 0.4], [0, 0, 0.785])
  windowsRow(DX, HY + 6.2, FZ, [3, 6], 'sky')

  // sshd, PID 873: lilac with a barrel roof
  k.add('squigLilac', box(10, 8, 9), [36, HY, FZ - 4.5])
  k.add('yellow', barrel(5, 9), [36, HY + 8, FZ - 4.5])
  k.add('ink', cyl(0.8, 0.8, 0.3, 24), [36, HY + 3.1, FZ + 0.05], [Math.PI / 2, 0, 0])
  door(36, FZ, C.ink, C.mint)
  plate('sshd · 873', 36, HY + 4.3, FZ + 0.12)
  portholes(36, HY + 5.6, FZ, [-3, 3])

  // udevd, PID 377: a peach drum
  k.add('peach', cyl(4.6, 4.6, 11, 40), [60, HY, FZ - 5])
  k.add('ink', cyl(4.7, 4.7, 0.6, 40), [60, HY + 11, FZ - 5])
  k.add('cobalt', cone(5.2, 6, 40), [60, HY + 11.6, FZ - 5])
  k.add('yellow', sphere(0.9), [60, HY + 18.2, FZ - 5])
  door(60, FZ - 0.4, C.cobalt)
  plate('udevd · 377', 60, HY + 3.1, FZ - 0.3)

  // a half drum lying on its flat side, ridge along z, centred at its base
  function barrel(r, len) {
    const g = new THREE.CylinderGeometry(r, r, len, 28, 1, false, 0, Math.PI)
    g.rotateZ(Math.PI / 2)
    g.rotateY(Math.PI / 2)
    return g
  }
  function door(x, z, c1, c2 = C.paper) {
    const key = Object.keys(C).find((n) => C[n] === c1) || 'cobalt'
    const key2 = Object.keys(C).find((n) => C[n] === c2) || 'paper'
    k.add('ink', box(1.7, 2.45, 0.3), [x, HY, z + 0.05])
    k.add(key, box(1.2, 2.25, 0.34), [x, HY, z + 0.06])
    k.add(key2, rainbow(1.25, 0.85, 0.36), [x, HY + 2.3, z + 0.06])
    k.add(key2, sphere(0.09, 10), [x + 0.38, HY + 1.1, z + 0.3])
    k.add('cream', box(2.2, 0.15, 1), [x, HY, z + 0.5])
  }
  function portholes(x, y, z, xs) {
    for (const dx of xs) {
      k.add('ink', cyl(0.9, 0.9, 0.3, 28), [x + dx, y, z + 0.05], [Math.PI / 2, 0, 0])
      k.add('sky', cyl(0.62, 0.62, 0.34, 28), [x + dx, y, z + 0.06], [Math.PI / 2, 0, 0])
    }
  }
  function windowsRow(x, y, z, xs, m) {
    for (const dx of xs) {
      k.add('ink', box(1.8, 2.2, 0.3), [x + dx, y - 1.1, z + 0.05])
      k.add(m, box(1.3, 1.7, 0.34), [x + dx, y - 0.85, z + 0.06])
    }
  }

  // ---- the back row: taller process towers for a skyline
  const back = [
    [-47, -66, 'tower', '2213'],
    [-22, -68, 'slab', '902'],
    [2, -64, 'stack', '1144'],
    [27, -67, 'rain', '1777'],
    [47, -63, 'cone', '520'],
    [68, -66, 'ball', '1401'],
  ]
  for (const [bx, bz, kind, pid] of back) {
    const fz = bz + 4
    if (kind === 'tower') {
      k.add('squigLilac', cyl(4, 4, 20, 40), [bx, HY, bz])
      k.add('yellow', cyl(4.4, 4.4, 1, 40), [bx, HY + 20, bz])
      k.add('ink', cone(4, 7, 40), [bx, HY + 21, bz])
    } else if (kind === 'slab') {
      k.add('dotsCobalt', box(9, 24, 8), [bx, HY, bz])
      k.add('yellow', wedge(9, 5, 8), [bx, HY + 24, bz])
    } else if (kind === 'stack') {
      k.add('mint', box(8, 9, 8), [bx, HY, bz])
      k.add('pink', cyl(3.2, 3.2, 9, 32), [bx, HY + 9, bz])
      k.add('lam', box(7, 6, 7), [bx, HY + 18, bz], [0, 0.4, 0])
      k.add('yellow', sphere(2, 24), [bx, HY + 26, bz])
    } else if (kind === 'rain') {
      k.add('bandsPink', box(7, 26, 9), [bx, HY, bz])
      k.add('cobalt', rainbow(3.5, 1.8, 9, 32), [bx, HY + 26, bz])
    } else if (kind === 'cone') {
      k.add('peach', cyl(3.4, 3.4, 15, 32), [bx, HY, bz])
      k.add('cobalt', cone(4.2, 9, 32), [bx, HY + 15, bz])
    } else {
      k.add('squigPink', box(9, 17, 8), [bx, HY, bz])
      k.add('cobalt', sphere(3.3, 32), [bx, HY + 20, bz])
      k.add('ink', cyl(0.4, 0.4, 2, 12), [bx, HY + 17, bz])
    }
    door(bx, fz, C.ink, C.yellow)
    plate(pid, bx, HY + 3.05, fz + 0.06, 0, 1.1)
  }

  // ---- street furniture
  for (const lx of [-50, -20, 0, 26, 50]) lamp(lx, -30.6)
  function lamp(x, z) {
    k.add('bandsBW', cyl(0.12, 0.12, 4.2, 12), [x, HY, z])
    k.add('ink', cyl(0.3, 0.4, 0.25, 16), [x, HY, z])
    k.add('yellow', sphere(0.42, 18), [x, HY + 4.55, z])
    k.add('pink', cone(0.6, 0.55, 20), [x, HY + 4.85, z])
  }
  // bench: yellow seat on pink drums with a squiggle back
  {
    const bx = -21
    const bz = -22.5
    k.add('pink', cyl(0.3, 0.3, 0.45, 18), [bx - 1, HY, bz])
    k.add('pink', cyl(0.3, 0.3, 0.45, 18), [bx + 1, HY, bz])
    k.add('dotsYellow', box(2.8, 0.18, 0.7), [bx, HY + 0.45, bz])
    k.add('ink', squiggleTube(2.6, 0.18, 2, 0.07, 48), [bx, HY + 1.05, bz - 0.3])
  }
  // street sign at the corner
  {
    const sx = 26
    const sz = -31.4
    k.add('ink', cyl(0.07, 0.07, 3.3, 10), [sx, HY, sz])
    k.add('yellow', cone(0.14, 0.3, 10), [sx, HY + 3.3, sz])
    text(2.4, 0.5, 'THE ESPLANADE', { ppm: 130, bg: C.cobalt, fg: C.paper, radius: 0.3 }, sx + 0.9, HY + 2.85, sz + 0.06)
    text(2.4, 0.5, 'HEIGHTS ST', { ppm: 130, bg: C.pink, fg: C.ink, radius: 0.3 }, sx + 0.06, HY + 2.3, sz + 0.9, Math.PI / 2)
  }
  // palms
  for (const [px, pz, s] of [[-56, -21, 1], [54, -22, 1.15], [-70, -27, 0.9], [34, -19, 0.95], [-37, -22, 0.85]]) palm(px, pz, s)
  sculpture(-28, -20.5, 'cobalt', 'pink')
  sculpture(42, -26, 'yellow', 'mint')
  sculpture(62, -18, 'pink', 'cobalt')
  function sculpture(x, z, a, b) {
    k.add('terrPink', box(2, 1, 2), [x, HY, z])
    k.add(a, sphere(0.9, 20), [x, HY + 1.9, z])
    k.add(b, cone(0.8, 2.2, 4), [x, HY + 2.6, z], [0, 0.5, 0.3])
  }
  function palm(x, z, s) {
    k.add('bandsPink', cyl(0.28 * s, 0.38 * s, 6 * s, 12), [x, HY, z])
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3
      k.add(i % 2 ? 'lime' : 'mint', wedge(3.2 * s, 0.6 * s, 0.9 * s), [x + Math.cos(a) * 1.4 * s, HY + 6 * s - 0.2, z - Math.sin(a) * 1.4 * s], [0, a, -0.35])
    }
    k.add('yellow', sphere(0.35 * s, 12), [x, HY + 6 * s, z])
  }

  // ================================================ THE PROPS CLUSTER (on the esplanade, facing the street)
  // Pip's /proc hatch: cut into the lip of the Stripe. Its pigeonhole wall stands IN the
  // boundary; you ask across the counter from user space and the kernel fills the holes
  // from below, up a cobalt chute on the wall.
  const KX = 2
  const KZ = -14.75
  const F = -1 // the kiosk faces -z (the street); offsets below are "toward the front"
  const RYF = Math.PI
  const kz = (o) => KZ + F * o
  // where the props stand on the esplanade (the props camera looks north-east across them)
  const ERR = [5.0, -19.6]
  const ERY = 0.52 // the errno post turns its slot to the props camera
  const STAND = [-2.5, HY, -26.5]
  k.add('cobalt', box(5.6, 3.6, 0.6), [KX, HY, KZ])
  card(pigeonholes(), KX, HY + 1.75, kz(0.32), RYF)
  k.add('dotsYellow', box(5.6, 1.15, 1.3), [KX, HY, kz(1.9)])
  k.add('ink', box(5.8, 0.12, 1.5), [KX, HY + 1.15, kz(1.9)])
  k.add('mint', cyl(0.14, 0.14, 3.6, 12), [KX - 2.75, HY, kz(2.5)])
  k.add('mint', cyl(0.14, 0.14, 3.6, 12), [KX + 2.75, HY, kz(2.5)])
  k.add('ink', box(6.4, 0.3, 3.6), [KX, HY + 3.6, kz(1.1)])
  k.add('pink', box(6.4, 0.8, 0.25), [KX, HY + 2.9, kz(2.95)])
  text(6, 0.62, "PIP'S  /proc  KIOSK", { ppm: 140, bg: C.pink, fg: C.ink }, KX, HY + 3.3, kz(3.09), RYF)
  k.add('yellow', cone(0.6, 1.4, 24), [KX - 2.4, HY + 3.9, kz(0.6)])
  k.add('cobalt', sphere(0.45, 16), [KX + 2.4, HY + 4.35, kz(0.6)])
  k.add('ink', cyl(0.1, 0.1, 1.2, 8), [KX, HY + 3.9, kz(0.3)])
  k.add('ink', cyl(1.2, 1.2, 0.25, 32), [KX, HY + 6.0, kz(0.3)], [Math.PI / 2, 0, 0])
  text(2.2, 2.2, [{ t: '/proc', size: 0.36 }, { t: 'a pigeonhole per PID', size: 0.11, weight: 600 }], { ppm: 120, bg: C.yellow, shape: 'circle' }, KX, HY + 6.0, kz(0.45), RYF)
  k.add('cobalt', cyl(0.42, 0.42, HY + 0.2, 20), [KX - 1.2, -0.2, ZC + 0.55])
  k.add('yellow', cyl(0.55, 0.55, 0.5, 20), [KX - 1.2, 4.0, ZC + 0.55])
  k.add('yellow', cyl(0.55, 0.55, 0.5, 20), [KX - 1.2, 9.0, ZC + 0.55])
  k.add('cobalt', box(2.4, 1.4, 1.6), [KX - 1.2, 0, ZC + 1.2])
  k.add('ink', box(1.6, 0.5, 0.1), [KX - 1.2, 0.5, ZC + 2.02])
  text(4.2, 0.9, [{ t: '/proc', size: 0.5, font: MONO, color: C.yellow }, { t: 'filled from below', size: 0.3, color: C.paper, weight: 600 }], { ppm: 120, bg: C.ink, radius: 0.2 }, KX + 2.3, 3.2, ZC + 0.32)
  k.add('alarm', box(5.9, 0.06, 0.2), [KX, HY + 1.16, KZ - 0.42])
  text(4.6, 0.5, 'PIGEONHOLE PER PID · ASK AT THE COUNTER', { ppm: 120, bg: null, fg: C.ink }, KX, HY + 0.62, kz(2.56), RYF)
  // scrolls sticking out of a few holes, 1312's tied with red (the card is mirrored, so x flips)
  for (const [cx, cy, red] of [[1.8, 0.6, 0], [-0.6, 1.6, 0], [-1.4, 0.95, 1], [0.6, 2.25, 0]]) {
    k.add('paper', cyl(0.11, 0.11, 0.7, 12), [KX + cx, HY + cy + 0.12, kz(0.5)], [Math.PI / 2, 0, 0])
    if (red) k.add('alarm', cyl(0.125, 0.125, 0.08, 12), [KX + cx, HY + cy + 0.12, kz(0.62)], [Math.PI / 2, 0, 0])
  }
  // a printout of the fd table on the counter
  text(1.3, 0.9, [{ t: '/proc/1312/fd', size: 0.2, font: MONO }, { t: '3 → gabby.log.1', size: 0.17, font: MONO, weight: 700 }, { t: '(deleted)', size: 0.2, font: MONO, color: C.alarm }], { ppm: 300, bg: C.paper, border: 0.04, align: 'left', pad: 0.07 }, KX - 0.9, HY + 1.29, kz(1.95), RYF + 0.2, -Math.PI / 2)

  function pigeonholes() {
    const pids = ['1', '2', '89', '377', '411', '520', '873', '902', '1024', '1144', '1312', '1401', '1777', '1800', '2048', '2051', '2213', '2400']
    return atlas.card(5.2, 3.3, 200, (g, w, h) => {
      g.fillStyle = C.cobalt
      g.fillRect(0, 0, w, h)
      const cols = 6
      const rows = 3
      const m = w * 0.02
      const cw = (w - m * (cols + 1)) / cols
      const ch = (h - m * (rows + 1)) / rows
      pids.forEach((p, i) => {
        const cx = m + (i % cols) * (cw + m)
        const cy = m + Math.floor(i / cols) * (ch + m)
        const hot = p === '1312'
        g.fillStyle = hot ? C.yellow : C.paper
        g.fillRect(cx, cy, cw, ch)
        g.fillStyle = hot ? '#3a2a00' : '#2a2a35'
        g.fillRect(cx + cw * 0.12, cy + ch * 0.1, cw * 0.76, ch * 0.56)
        g.fillStyle = hot ? '#6b5200' : '#4b4b5a'
        g.fillRect(cx + cw * 0.12, cy + ch * 0.1, cw * 0.76, ch * 0.12)
        g.fillStyle = C.ink
        g.font = `800 ${ch * 0.24}px ${FONT}`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(p, cx + cw / 2, cy + ch * 0.83)
        if (hot) {
          g.strokeStyle = C.alarm
          g.lineWidth = ch * 0.06
          g.strokeRect(cx + 3, cy + 3, cw - 6, ch - 6)
        }
      })
    })
  }

  // the errno post: a ticket machine spitting -28 ENOSPC tickets
  {
    const ex = ERR[0]
    const ez = ERR[1]
    k.add('bandsBW', cyl(0.14, 0.14, 1.6, 12), [ex, HY, ez])
    const fx = -Math.sin(ERY)
    const fz = -Math.cos(ERY)
    k.add('lilac', box(1.3, 1.0, 0.8), [ex, HY + 1.6, ez], [0, ERY, 0])
    k.add('ink', box(1.2, 0.08, 0.12), [ex + fx * 0.4, HY + 1.75, ez + fz * 0.4], [0, ERY, 0])
    k.add('yellow', cone(0.35, 0.5, 4), [ex, HY + 2.6, ez], [0, Math.PI / 4 + ERY, 0])
    text(1.3, 0.34, 'errno', { ppm: 200, bg: C.ink, fg: C.paper }, ex + fx * 0.42, HY + 2.32, ez + fz * 0.42, RYF + ERY)
    const tk = () => atlas.text(1.1, 0.5, [{ t: '-28', size: 0.46 }, { t: 'ENOSPC', size: 0.34 }], { ppm: 300, bg: C.alarm, fg: C.paper, radius: 0.08 })
    // one standing proud of the slot, one more on its way out
    k.add('label', tk(), [ex + fx * 0.47, HY + 1.5, ez + fz * 0.47], [-0.1, RYF + ERY, 0])
    for (let i = 0; i < 6; i++) {
      const a = ERY + (hash(i + 21) - 0.5) * 1.6
      const r = 0.8 + hash(i + 9) * 1.5
      const tx = ex - Math.sin(a) * r
      const tz = ez - Math.cos(a) * r
      k.add('label', tk(), [tx, HY + 0.2 + i * 0.004, tz], [-Math.PI / 2 + 0.42 + hash(i + 2) * 0.12, RYF + ERY + (hash(i) - 0.5) * 0.9, 0])
    }
  }

  // the disk gauge: a public dial stuck at 100%
  const GAUGE = [-5.4, -22.2]
  const GRY = 1.91 // turned to face the props camera
  const gs = Math.sin(GRY)
  const gc = Math.cos(GRY)
  k.add('bandsBW', cyl(0.18, 0.18, 3.6, 12), [GAUGE[0], HY, GAUGE[1]])
  k.add('ink', cyl(0.5, 0.6, 0.3, 20), [GAUGE[0], HY, GAUGE[1]])
  k.add('ink', cyl(1.55, 1.55, 0.3, 40, false, -Math.PI / 2, Math.PI), [GAUGE[0], HY + 3.6, GAUGE[1]], [Math.PI / 2, GRY, 0])
  card(atlas.card(2.85, 1.42, 260, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    const cx = w / 2
    const cy = h * 0.98
    const R = w / 2
    const segs = [C.mint, C.sky, C.yellow, C.peach, C.alarm]
    segs.forEach((c, i) => {
      g.fillStyle = c
      g.beginPath()
      g.moveTo(cx, cy)
      g.arc(cx, cy, R, Math.PI + (i / 5) * Math.PI, Math.PI + ((i + 1) / 5) * Math.PI)
      g.closePath()
      g.fill()
    })
    g.fillStyle = C.paper
    g.beginPath()
    g.arc(cx, cy, R * 0.52, Math.PI, 0)
    g.fill()
    g.fillStyle = C.ink
    g.font = `800 ${h * 0.26}px ${FONT}`
    g.textAlign = 'center'
    g.fillText('100%', cx, cy - h * 0.12)
    g.font = `700 ${h * 0.1}px ${FONT}`
    g.fillText('nvme0n1p2 · 95G used', cx, cy - h * 0.38 - 2)
    // needle hard against the stop
    g.strokeStyle = C.ink
    g.lineWidth = h * 0.05
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(cx + R * 0.95 * Math.cos(-0.08), cy - R * 0.95 * Math.sin(0.08))
    g.stroke()
  }), GAUGE[0] + gs * 0.17, HY + 3.6 + 0.71, GAUGE[1] + gc * 0.17, GRY)
  text(1.7, 0.46, [{ t: '31G unaccounted', size: 0.8 }], { ppm: 240, bg: C.ink, fg: C.yellow, radius: 0.2 }, GAUGE[0] + gs * 0.2, HY + 1.75, GAUGE[1] + gc * 0.2, GRY)

  // the dmesg ticker printer, right of the hatch, also cut into the lip
  const PX = -2.5
  const PZ = -16.3
  k.add('terrPink', cyl(0.75, 0.75, 1.0, 28), [PX, HY, PZ])
  k.add('mint', box(1.7, 0.8, 1.1), [PX, HY + 1.0, PZ])
  k.add('ink', box(1.75, 0.12, 1.15), [PX, HY + 1.8, PZ])
  // the paper roll on top: white, with an ink core
  k.add('paper', cyl(0.42, 0.42, 1.2, 24), [PX + 0.3, HY + 2.32, PZ + 0.1], [0, 0, Math.PI / 2])
  k.add('ink', cyl(0.13, 0.13, 1.3, 12), [PX + 0.3, HY + 2.32, PZ + 0.1], [0, 0, Math.PI / 2])
  k.add('ink', box(0.12, 0.5, 0.12), [PX - 0.38, HY + 1.85, PZ + 0.1])
  k.add('ink', box(0.12, 0.5, 0.12), [PX + 0.98, HY + 1.85, PZ + 0.1])
  k.add('pink', sphere(0.14, 12), [PX - 0.72, HY + 1.55, PZ - 0.56])
  text(1.0, 0.24, 'RING BUFFER', { ppm: 240, bg: null, fg: C.ink }, PX - 0.25, HY + 1.15, PZ - 0.56, RYF)
  // the narrator is quiet: a full disk writes nothing to the kernel log (the wink: an empty timestamp)
  const DMESG = '[    1.902114] nvme nvme0: pci function 0000:01:00.0  ·  [    1.931877] nvme nvme0: 8/0/0 default/read/poll queues  ·  [    2.311870] EXT4-fs (nvme0n1p2): mounted filesystem  ·  [51840.426295] '
  const tapeT = tapeTex(DMESG, { h: 80, w: 4096, bg: '#fffdf4' })
  const tapeMat = L({ map: tapeT, side: THREE.DoubleSide })
  {
    // out of the slot, down and curling across the floor toward Dee
    const pts = [
      [PX + 0.55, HY + 1.55, PZ - 0.55],
      [PX + 0.55, HY + 1.6, PZ - 0.85],
      [PX + 0.45, HY + 1.2, PZ - 1.0],
      [PX + 0.2, HY + 0.4, PZ - 1.05],
      [PX - 0.05, HY + 0.05, PZ - 1.5],
      [PX + 0.2, HY + 0.03, PZ - 2.4],
      [PX - 0.3, HY + 0.03, PZ - 3.2],
      [PX - 1.1, HY + 0.15, PZ - 3.4],
      [PX - 1.4, HY + 0.4, PZ - 3.0],
      [PX - 1.1, HY + 0.35, PZ - 2.6],
      [PX - 0.8, HY + 0.03, PZ - 2.9],
      [PX - 1.6, HY + 0.03, PZ - 3.9],
    ]
    const g = ribbon(pts, 0.32, 'up', 0.55)
    const m = new THREE.Mesh(g, tapeMat)
    m.castShadow = true
    m.receiveShadow = true
    root.add(m)
  }

  // the SIGHUP telegram: a capsule lying open at Dee's feet, the slip half pulled out of it
  {
    const cx = 3.6
    const cz = -23.2
    const r = 0.36
    const len = 1.3
    const CTH = -0.34 // open end toward the east, its labelled flank to the props camera
    const M = new THREE.Matrix4().compose(new THREE.Vector3(cx, HY + r, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, CTH, 0)), new THREE.Vector3(1, 1, 1))
    const along = (g) => g.rotateZ(-Math.PI / 2) // cylinder axis y -> x
    const put = (key, g, x = 0) => k.addM(key, along(g).translate(x, 0, 0), M.clone())
    put('yellow', new THREE.CylinderGeometry(r, r, len, 24, 1, true))
    put('cobalt', new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.14, 24), len / 2 - 0.07)
    put('ink', new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.04, 24), -len / 2 + 0.3)
    k.addM('ink', sphere(r, 18).scale(0.55, 1, 1).translate(-len / 2, 0, 0), M.clone())
    // the band label, wrapped on the barrel and reading along it
    {
      const lab = atlas.text(1.0, 0.52, [{ t: 'SIGHUP → 1312', size: 0.62 }], { ppm: 260, bg: C.paper, fg: C.ink, border: 0.05 })
      const luv = lab.attributes.uv
      let u0 = 1, u1 = 0, v0 = 1, v1 = 0
      for (let i = 0; i < luv.count; i++) {
        u0 = Math.min(u0, luv.getX(i)); u1 = Math.max(u1, luv.getX(i))
        v0 = Math.min(v0, luv.getY(i)); v1 = Math.max(v1, luv.getY(i))
      }
      const band = new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.82, 20, 1, true, Math.PI * 0.75, Math.PI * 0.95)
      const buv = band.attributes.uv
      for (let i = 0; i < buv.count; i++) {
        const cu = buv.getX(i)
        const cv = buv.getY(i)
        buv.setXY(i, u0 + (1 - cv) * (u1 - u0), v0 + cu * (v1 - v0))
      }
      put('label', band, -0.12)
    }
    // the slip: tilted up out of the open end toward the camera
    const ox = cx + Math.cos(CTH) * (len / 2)
    const oz = cz - Math.sin(CTH) * (len / 2)
    const SRY = 2.2
    card(atlas.card(1.3, 0.85, 300, (g, w, h) => {
      g.fillStyle = C.paper
      g.fillRect(0, 0, w, h)
      g.strokeStyle = C.ink
      g.lineWidth = 3
      g.strokeRect(4, 4, w - 8, h - 8)
      for (let i = 0; i < w; i += 22) {
        g.fillStyle = (i / 22) % 2 ? C.cobalt : C.pink
        g.fillRect(i, 0, 11, 9)
        g.fillRect(i, h - 9, 11, 9)
      }
      g.fillStyle = C.ink
      g.textAlign = 'left'
      g.font = `800 ${h * 0.13}px ${FONT}`
      g.fillText('TELEGRAM', w * 0.07, h * 0.24)
      g.font = `800 ${h * 0.25}px ${FONT}`
      g.fillText('SIGHUP', w * 0.07, h * 0.52)
      g.font = `600 ${h * 0.105}px ${MONO}`
      g.fillText('kill -HUP 1312', w * 0.07, h * 0.7)
      g.fillText('to: gabbyd · from: 2048', w * 0.07, h * 0.84)
      g.fillStyle = C.yellow
      g.fillRect(w * 0.72, h * 0.16, w * 0.2, h * 0.36)
      g.fillStyle = C.ink
      g.font = `800 ${h * 0.2}px ${FONT}`
      g.textAlign = 'center'
      g.fillText('1', w * 0.82, h * 0.4)
    }), ox + Math.sin(SRY) * 0.42, HY + 0.42, oz + Math.cos(SRY) * 0.42, SRY, -0.75)
  }

  // ================================================ THE STRIPE (boundary) and the syscall crossings
  // 1 write: a yellow slide, entered under a mint arch
  const SL = { x: -44, top: [HY + 0.25, ZC - 2], bot: [0.9, 11] }
  {
    const [y0, z0] = SL.top
    const [y1, z1] = SL.bot
    const len = Math.hypot(y0 - y1, z1 - z0)
    const ang = Math.atan2(y0 - y1, z1 - z0)
    const cy = (y0 + y1) / 2
    const cz = (z0 + z1) / 2
    const m = new THREE.Matrix4().makeTranslation(SL.x, cy, cz).multiply(new THREE.Matrix4().makeRotationX(ang))
    const add = (key, g, x, y) => k.addM(key, g.translate(x, y, 0), m.clone())
    add('pink', new THREE.BoxGeometry(3, 0.3, len), 0, 0)
    add('cobalt', new THREE.BoxGeometry(0.3, 1.0, len), -1.65, 0.35)
    add('cobalt', new THREE.BoxGeometry(0.3, 1.0, len), 1.65, 0.35)
    // runout
    k.add('pink', box(3, 0.3, 3.5), [SL.x, y1 - 0.45, z1 + 1.6])
    k.add('cobalt', box(0.3, 1.0, 3.5), [SL.x - 1.65, y1 - 0.3, z1 + 1.6])
    k.add('cobalt', box(0.3, 1.0, 3.5), [SL.x + 1.65, y1 - 0.3, z1 + 1.6])
    k.add('yellow', box(3.6, y1 - 0.45, 3.5), [SL.x, 0, z1 + 1.6])
    // legs
    for (const f of [0.35, 0.65]) {
      const z = z0 + (z1 - z0) * f
      const y = y0 + (y1 - y0) * f
      k.add(f < 0.5 ? 'yellow' : 'mint', cyl(0.55, 0.55, y - 0.3, 20), [SL.x, 0, z])
    }
    // the gate at the top
    k.add('mint', arch(5.4, 5.4, 3.4, 0.9), [SL.x, HY, ZC - 2.6])
    syscallDisc('1', 'write', SL.x, HY + 7.6, ZC - 2.6, 2.1)
  }
  // 257 openat: an arch lift
  const LX = -6
  {
    k.add('cobalt', cyl(0.5, 0.5, HY + 6, 20), [LX - 3, 0, ZC + 1])
    k.add('cobalt', cyl(0.5, 0.5, HY + 6, 20), [LX + 3, 0, ZC + 1])
    k.add('yellow', rainbow(3.5, 2.5, 1.1), [LX, HY + 6, ZC + 1])
    k.add('pink', sphere(0.6, 16), [LX - 3, HY + 6.4, ZC + 1])
    k.add('pink', sphere(0.6, 16), [LX + 3, HY + 6.4, ZC + 1])
    k.add('terrPink', box(7.6, 0.6, 4), [LX, 0, ZC + 1.6])
    k.add('bandsBW', box(5, 0.35, 2.2), [LX, HY - 0.35, ZC + 0.4])
    syscallDisc('257', 'openat', LX, HY + 8.4, ZC + 1, 1.5)
  }
  const cab = new THREE.Group()
  {
    const ck = new Kit()
    for (const n of ['mint', 'ink', 'yellow', 'paper']) ck.mat(n, k.mats.get(n).material)
    ck.mat('label', labelMat, { edges: false })
    ck.add('mint', box(4.4, 0.3, 3), [0, 0, 0])
    ck.add('mint', box(4.4, 0.3, 3), [0, 3, 0])
    ck.add('mint', box(0.3, 3, 3), [-2.05, 0, 0])
    ck.add('mint', box(0.3, 3, 3), [2.05, 0, 0])
    ck.add('mint', box(4.4, 3, 0.3), [0, 0, -1.35])
    ck.add('yellow', box(4.4, 0.5, 0.3), [0, 1.1, 1.35])
    ck.add('ink', cyl(0.05, 0.05, 6, 6), [0, 3.3, 0])
    ck.add('label', atlas.text(2.8, 0.46, [{ t: 'TICKET: openat("gabby.log")', size: 0.7, font: MONO }], { ppm: 160, bg: C.paper, fg: C.ink }), [0, 1.35, 1.52])
    ck.build(cab)
    cab.position.set(LX, 0, ZC + 1.6)
    root.add(cab)
  }

  // 62 kill: a pneumatic tube over the lip and down the wall into the Signal Post
  const TX = 14
  {
    k.add('ink', cyl(0.95, 0.95, 1.6, 24), [TX, HY, ZC - 1.6])
    k.add('yellow', cone(1.5, 1.5, 28), [TX, HY + 3.1, ZC - 1.6], [Math.PI, 0, 0])
    k.add('lilac', box(2.6, 0.3, 2.6), [TX, HY, ZC - 1.6])
    syscallDisc('62', 'kill', TX + 3.2, HY + 4.6, ZC - 1.2, 1.3)
    k.add('ink', cyl(0.1, 0.1, 3.4, 8), [TX + 3.2, HY, ZC - 1.4])
    for (const y of [7, 10, 13]) k.add('pink', new THREE.TorusGeometry(0.98, 0.14, 8, 24), [TX, y, ZC + 0.9], [Math.PI / 2, 0, 0])
    // the Signal Post drum at the base
    k.add('cobalt', cyl(2.8, 2.8, 4.2, 36), [TX, 0, ZC + 5.5])
    k.add('yellow', cyl(3.1, 3.1, 0.5, 36), [TX, 4.2, ZC + 5.5])
    k.add('ink', box(2.6, 0.3, 0.6), [TX, 2.6, ZC + 8.2])
    k.add('ink', box(1.8, 0.25, 1.8), [TX, 0.04, ZC + 9])
    text(4, 0.8, 'SIGNAL POST', { ppm: 120, bg: null, fg: C.paper }, TX, 1.4, ZC + 8.32)
    for (const [fx, c] of [[-1.8, 'pink'], [0, 'mint'], [1.8, 'yellow']]) {
      k.add('ink', cyl(0.06, 0.06, 2.6, 8), [TX + fx, 4.7, ZC + 5.5])
      k.add(c, poly([[0, 0], [1.2, -0.35], [0, -0.7]], 0.05), [TX + fx + 0.03, 7.3, ZC + 5.5])
    }
  }
  const tubeMat = L({ color: '#d9ccff', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide })
  const tubeCurve = new THREE.CatmullRomCurve3(
    [[TX, HY + 0.9, ZC - 1.6], [TX, HY + 0.9, ZC - 0.3], [TX, HY - 0.7, ZC + 0.9], [TX, 6.2, ZC + 0.9], [TX, 5.0, ZC + 2.2], [TX, 4.6, ZC + 3.6]].map((p) => new THREE.Vector3(...p)),
    false, 'catmullrom', 0.3)
  {
    const m = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 60, 0.85, 20, false), tubeMat)
    m.renderOrder = 2
    root.add(m)
  }
  // the capsule in the tube carrying a SIGHUP telegram
  const capsule = new THREE.Group()
  {
    const ck = new Kit()
    ck.mat('yellow', k.mats.get('yellow').material)
    ck.mat('ink', k.mats.get('ink').material)
    ck.add('yellow', cyl(0.55, 0.55, 1.4, 20), [0, -0.7, 0])
    ck.add('ink', cyl(0.57, 0.57, 0.2, 20), [0, -0.1, 0])
    ck.add('ink', sphere(0.55, 16), [0, 0.7, 0], [0, 0, 0], [1, 0.5, 1])
    ck.add('yellow', sphere(0.55, 16), [0, -0.7, 0], [0, 0, 0], [1, 0.5, 1])
    ck.build(capsule, { edges: false })
    root.add(capsule)
  }

  // 0 read: candy stairs
  {
    const n = 28
    const sx = 69
    const cols = ['pink', 'yellow', 'mint', 'sky', 'lilac', 'peach']
    for (let i = 0; i < n; i++) {
      const y = HY - (i + 1) * (HY / n)
      const z = ZC + 0.4 + i * 0.9
      k.add(cols[i % cols.length], box(3, y + 0.5 - (y > 0 ? 0 : 0), 0.9), [sx, 0, z + 0.45])
    }
    k.add('cobalt', arch(4.8, 5, 3.2, 0.8), [sx, HY, ZC - 1.2])
    syscallDisc('0', 'read', sx, HY + 6.4, ZC - 1.2, 1.3)
  }
  // painted syscall panels on the stripe beside each crossing
  for (const [x, n, nm] of [[-44 + 7.5, '1', 'write'], [-6 - 6.6, '257', 'openat'], [14 + 4.2, '62', 'kill'], [69 - 5.2, '0', 'read']]) {
    k.add('ink', box(6.2, 2.3, 0.3), [x, 3.2, ZC + 0.15])
    text(5.8, 1.9, [{ t: n + '  ' + nm, size: 0.62, color: C.yellow }, { t: 'SYSCALL', size: 0.26, color: C.paper, weight: 600 }], { ppm: 90, bg: C.ink }, x, 4.35, ZC + 0.32)
  }
  // a big wall sign on the stripe
  text(26, 2.6, [{ t: 'USER SPACE ↑   ·   KERNEL ↓', size: 0.8 }], { ppm: 50, bg: C.ink, fg: C.paper }, 38, 9.6, ZC + 0.06)

  // ================================================ THE SQUARE (kernel)
  k.add('floorGrid', box(152, 3, 54), [0, -3, 13])
  // VFS: the root "/" on a black drum on a terrazzo plinth
  const VX = -18
  const VZ = 16
  k.add('terrPink', cyl(13, 13.4, 0.9, 64), [VX, 0, VZ])
  k.add('yellow', cyl(10.5, 10.5, 0.5, 64), [VX, 0.9, VZ])
  k.add('ink', cyl(6.5, 6.5, 5.5, 48), [VX, 1.4, VZ])
  k.add('paper', cyl(6.55, 6.55, 0.5, 48), [VX, 5.2, VZ])
  k.add('yellow', poly([[-6.5, 0], [-2.2, 0], [7.5, 26], [3.2, 26]], 3.6), [VX - 0.5, 6.9, VZ])
  k.add('cobalt', sphere(2.6, 32), [VX + 4.9, 6.9 + 26 + 2.4, VZ])
  k.add('mint', cone(2.6, 7.5, 32), [VX - 4.2, 6.9, VZ + 1.5])
  k.add('pink', box(4.5, 1.6, 4.5), [VX + 2.8, 6.9, VZ - 1.4], [0, 0.4, 0])
  text(9, 2.2, [{ t: 'VFS', size: 0.9 }], { ppm: 80, bg: null, fg: C.paper }, VX, 3.4, VZ + 6.6)
  // path gates around the plinth
  const paths = [['/var/log', 'mint', 0.62], ['/home', 'sky', -0.62], ['/proc', 'lilac', 1.5], ['/dev', 'peach', -1.5]]
  for (const [p, c, a] of paths) {
    const x = VX + Math.sin(a) * 11.6
    const z = VZ + Math.cos(a) * 11.6
    k.add(c, arch(3.2, 3.6, 2.2, 0.8), [x, 1.4, z], [0, a, 0])
    text(2.6, 0.55, p, { ppm: 150, bg: C.ink, fg: C.paper, radius: 0.25 }, x + Math.sin(a) * 0.45, 4.35, z + Math.cos(a) * 0.45, a)
  }

  // the mosaic round the VFS plinth: the mount table as concentric rings of tiles
  {
    const R0 = 13.4
    const R1 = 17.2
    const tex = (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 1024
      const g = c.getContext('2d')
      const cx = 512
      const rings = 5
      const cols = [C.paper, C.yellow, C.pink, C.mint, C.sky, C.lilac, C.peach, C.cobalt]
      g.fillStyle = C.ink
      g.fillRect(0, 0, 1024, 1024)
      for (let rI = 0; rI < rings; rI++) {
        const ra = (512 * (R0 + ((R1 - R0) * rI) / rings)) / R1
        const rb = (512 * (R0 + ((R1 - R0) * (rI + 1)) / rings)) / R1
        const n = Math.round((2 * Math.PI * (ra + rb)) / 2 / ((rb - ra) * 1.25))
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2 + 0.012
          const a1 = ((i + 1) / n) * Math.PI * 2 - 0.012
          g.fillStyle = rI === 2 ? (i % 2 ? C.ink : C.yellow) : cols[Math.floor(hash(rI * 131 + i * 7.3) * (cols.length - 1))]
          g.beginPath()
          g.arc(cx, cx, rb - 2, a0, a1)
          g.arc(cx, cx, ra + 2, a1, a0, true)
          g.closePath()
          g.fill()
        }
      }
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      return t
    })()
    const geo = new THREE.RingGeometry(R0, R1, 96, 1)
    const uv = geo.attributes.uv
    const pp = geo.attributes.position
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pp.getX(i) / (2 * R1), 0.5 + pp.getY(i) / (2 * R1))
    const m = new THREE.Mesh(geo, L({ map: tex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    m.rotation.x = -Math.PI / 2
    m.position.set(VX, 0.02, VZ)
    m.receiveShadow = true
    root.add(m)
  }
  // the route of a path lookup, inlaid in the floor: lift 257 -> VFS "/" -> /var/log gate ->
  // the open-file turnstiles -> the Inode Yard. A terrazzo band with chevrons you could follow.
  {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const g = c.getContext('2d')
    g.fillStyle = C.yellow
    g.fillRect(0, 0, 256, 128)
    for (let i = 0; i < 70; i++) {
      g.fillStyle = [C.ink, C.paper, C.cobalt, C.pink][Math.floor(hash(i * 3.1 + 7) * 4)]
      const x = hash(i * 1.7) * 256
      const y = 14 + hash(i * 2.3) * 100
      g.beginPath()
      g.arc(x, y, 1.5 + hash(i * 5.1) * 4, 0, 6.29)
      g.fill()
    }
    g.fillStyle = C.ink
    g.fillRect(0, 0, 256, 12)
    g.fillRect(0, 116, 256, 12)
    g.fillStyle = C.cobalt
    g.beginPath()
    g.moveTo(70, 26)
    g.lineTo(120, 26)
    g.lineTo(176, 64)
    g.lineTo(120, 102)
    g.lineTo(70, 102)
    g.lineTo(126, 64)
    g.closePath()
    g.fill()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 8
    const pts = [
      [LX, 0.05, ZC + 4.2],
      [LX + 1.5, 0.05, ZC + 12],
      [-4.2, 0.05, 6],
      [-3.6, 0.05, 15],
      [-5.8, 0.05, 24],
      [-10.4, 0.05, 28.6],
      [-4, 0.05, 27],
      [4, 0.05, 20],
      [9.5, 0.05, 9.2],
      [12.6, 0.05, 8.4],
      [13.4, 0.05, 15.6],
      [17.4, 0.05, 22.8],
      [20.2, 0.05, 24],
    ]
    const m = new THREE.Mesh(ribbon(pts, 1.6, 'up', 3.0), L({ map: t, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    m.receiveShadow = true
    root.add(m)
  }

  // the open-file turnstiles (struct file): every fd string threads one on its way to a house
  const TS = [[9.2, 12], [11.9, 12], [14.6, 12]]
  k.add('lilac', box(9, 0.4, 3.2), [11.9, 0, 12])
  const rotors = []
  TS.forEach(([x, z], i) => {
    k.add('ink', cyl(0.5, 0.6, 1.3, 20), [x, 0.4, z])
    k.add(i === 2 ? 'yellow' : 'paper', sphere(0.3, 12), [x, 1.95, z])
    const rot = new THREE.Group()
    const rk = new Kit()
    rk.mat('arm', k.mats.get(i === 2 ? 'yellow' : 'mint').material)
    for (let a = 0; a < 3; a++) rk.add('arm', cyl(0.09, 0.09, 1.1, 8), [0, 0, 0], [0, (a * Math.PI * 2) / 3, Math.PI / 2 - 0.35])
    rk.build(rot, { edges: false })
    rot.position.set(x, 1.5, z)
    root.add(rot)
    rotors.push(rot)
  })
  text(8, 0.75, 'OPEN FILE TURNSTILES · struct file', { ppm: 120, bg: C.ink, fg: C.paper, radius: 0.3 }, 11.9, 0.42, 13.62, 0, -Math.PI / 2 + 0.25)
  text(1.6, 0.9, [{ t: 'fd 3', size: 0.42 }, { t: 'O_APPEND', size: 0.3, font: MONO }], { ppm: 200, bg: C.yellow, fg: C.ink, radius: 0.2 }, 14.6, 0.95, 12.62)

  // the ring buffer: a giant upright ring with the dmesg tape rolling around it
  const RX = 24
  const RZ = 37.2
  const RY = 8.0
  k.add('cobalt', new THREE.TorusGeometry(6.2, 0.95, 20, 64), [RX, RY, RZ])
  k.add('ink', box(12.4, 0.25, 4.2), [RX, 0, RZ])
  k.add('yellow', box(12, 1.6, 4), [RX, 0.25, RZ])
  k.add('pink', wedge(3.0, 1.1, 2.6), [RX - 3.9, 1.85, RZ], [0, Math.PI, 0])
  k.add('pink', wedge(3.0, 1.1, 2.6), [RX + 3.9, 1.85, RZ])
  text(7.4, 0.8, [{ t: 'dmesg · the ring buffer', size: 0.8, font: MONO }], { ppm: 140, bg: C.ink, fg: C.yellow, radius: 0.3 }, RX, 1.05, RZ + 2.02)
  const ringTape = tapeTex(DMESG, { h: 96, w: 4096, bg: '#fffdf4' })
  ringTape.wrapS = THREE.RepeatWrapping
  const ringBand = new THREE.Mesh(tapeRing(7.3, 8.45, 4096 / 96), L({ map: ringTape, side: THREE.DoubleSide }))
  ringBand.position.set(RX, RY, RZ + 1.25)
  ringBand.castShadow = true
  root.add(ringBand)
  // a flat paper annulus in two halves, both reading left to right the right way up
  function tapeRing(r0, r1, aspect) {
    const pos = []
    const uv = []
    const idx = []
    const texLen = (r1 - r0) * aspect
    const N = 96
    for (const top of [true, false]) {
      const base = pos.length / 3
      for (let i = 0; i <= N; i++) {
        const th = top ? Math.PI - (i / N) * Math.PI : Math.PI + (i / N) * Math.PI
        const c = Math.cos(th)
        const sn = Math.sin(th)
        const u = ((i / N) * Math.PI * (r0 + r1)) / 2 / texLen + (top ? 0 : 0.37)
        pos.push(c * r0, sn * r0, 0, c * r1, sn * r1, 0)
        uv.push(u, top ? 0.02 : 0.98, u, top ? 0.98 : 0.02)
        if (i < N) {
          const a = base + i * 2
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
        }
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  // Task Hall: a postmodern colonnade under a pediment with an oculus
  {
    const tx = -58
    const tz = -4
    k.add('terrMint', box(18, 0.8, 7), [tx, 0, tz])
    for (let i = 0; i < 5; i++) k.add(i % 2 ? 'yellow' : 'sky', cyl(0.8, 0.8, 7, 24), [tx - 7 + i * 3.5, 0.8, tz + 1.5])
    k.add('cobalt', box(16, 9, 3), [tx, 0.8, tz - 2.2])
    k.add('ink', box(18, 1.4, 6), [tx, 7.8, tz])
    k.add('pink', gable(18, 5.5, 4), [tx, 9.2, tz])
    k.add('paper', cyl(1.4, 1.4, 0.3, 32), [tx, 11, tz + 2.05], [Math.PI / 2, 0, 0])
    k.add('yellow', sphere(0.8, 16), [tx, 11, tz + 2.2])
    text(10, 1.1, 'TASK HALL', { ppm: 90, bg: null, fg: C.paper }, tx, 8.5, tz + 3.03)
  }
  // the scheduler's clock tower
  const CK = [-60, 22]
  {
    const [cx, cz] = CK
    k.add('squigMint', box(7, 7, 7), [cx, 0, cz])
    k.add('bandsPink', cyl(3, 3, 9, 32), [cx, 7, cz])
    k.add('ink', box(8, 8, 1.2), [cx, 16, cz])
    k.add('paper', cyl(3.4, 3.4, 0.3, 48), [cx, 20, cz + 0.7], [Math.PI / 2, 0, 0])
    k.add('yellow', cone(4.4, 6, 4), [cx, 24, cz], [0, Math.PI / 4, 0])
    k.add('pink', sphere(0.9, 16), [cx, 30.6, cz])
    text(5, 0.9, 'SCHED', { ppm: 120, bg: null, fg: C.ink }, cx, 4.8, cz + 3.53)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      k.add(i % 3 ? 'ink' : 'cobalt', box(0.25, i % 3 ? 0.4 : 0.8, 0.1), [cx + Math.sin(a) * 2.9, 20 + Math.cos(a) * 2.9 - 0.2, cz + 1.05], [0, 0, -a])
    }
  }
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.7, 0.12).translate(0, 1.2, 0), L({ color: C.ink }))
  hand.position.set(CK[0], 20, CK[1] + 1.2)
  root.add(hand)
  const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 0.12).translate(0, 0.8, 0), L({ color: C.cobalt }))
  hand2.position.set(CK[0], 20, CK[1] + 1.12)
  root.add(hand2)

  // the run queue: tasks waiting their turn as balls on a rail
  {
    k.add('ink', box(26, 0.35, 1.4), [-58, 0, 34])
    k.add('yellow', box(26, 0.1, 0.3), [-58, 0.35, 34])
    const pids = ['1312', '2048', '411', '873', '1', '377', '902']
    pids.forEach((p, i) => {
      const x = -48 - i * 3.4
      const c = ['pink', 'cobalt', 'mint', 'yellow', 'lilac', 'peach', 'sky'][i]
      k.add(c, sphere(1.25, 24), [x, 1.6, 34])
      text(1.3, 0.5, p, { ppm: 160, bg: C.paper, radius: 0.4, border: 0.1 }, x, 1.6, 35.3)
    })
    text(7, 0.9, 'RUN QUEUE', { ppm: 110, bg: C.ink, fg: C.paper, radius: 0.3 }, -44, 0.6, 34.75)
  }

  // the Inode Yard: rows of little pastel houses
  k.add('terrMint', box(46, 0.3, 38), [40, 0, 13])
  text(9, 1.3, 'INODE YARD', { ppm: 90, bg: C.ink, fg: C.paper, radius: 0.25 }, 36, 1.6, 32.3, -0.0)
  k.add('ink', box(0.3, 2.3, 0.3), [32.5, 0, 32])
  k.add('ink', box(0.3, 2.3, 0.3), [39.5, 0, 32])
  const houseCols = ['blush', 'sky', 'lilac', 'yellow', 'mint', 'peach']
  const roofs = ['gable', 'barrel', 'pyramid', 'flat']
  const XS = [24, 33, 42, 51, 60]
  const ZS = [24, 13, 2]
  const DEL = { x: 24, z: 24 }
  const FRESH = { x: 33, z: 24 }
  let hn = 0
  for (const z of ZS)
    for (const x of XS) {
      hn++
      if (x === DEL.x && z === DEL.z) continue
      if (x === DEL.x) continue // an open lane behind the deleted plot, so you see daylight under the risen house
      const c = houseCols[(hn * 5) % houseCols.length]
      const r = roofs[(hn * 3) % roofs.length]
      const ino = x === FRESH.x && z === FRESH.z ? 5502 : 1000 + Math.floor(hash(hn) * 8000)
      const links = x === FRESH.x && z === FRESH.z ? 1 : 1 + Math.floor(hash(hn + 40) * 2.2)
      inodeHouse(x, z, c, r, ino, links, x === FRESH.x && z === FRESH.z)
    }
  function inodeHouse(x, z, c, r, ino, links, fresh) {
    const y = 0.3
    k.add('cream', box(5.6, 0.2, 5.6), [x, y, z])
    k.add(c, box(4.6, 3.4, 4.6), [x, y + 0.2, z])
    roof(x, y + 3.6, z, r, c)
    k.add('ink', box(1.1, 2.25, 0.2), [x - 1.0, y + 0.2, z + 2.3])
    k.add(fresh ? 'ink' : 'yellow', box(0.95, 0.95, 0.2), [x + 1.15, y + 1.35, z + 2.3])
    text(2.2, 0.7, [{ t: `ino ${ino}`, size: 0.5 }, { t: `links ${links}${fresh ? ' · 0 B' : ''}`, size: 0.4, weight: 600 }], { ppm: 170, bg: C.paper, border: 0.08 }, x + 0.9, y + 2.85, z + 2.42)
    if (fresh) {
      // a proper signpost: this house has a name
      k.add('ink', cyl(0.07, 0.07, 2.4, 8), [x + 2.9, y, z + 3.2])
      text(1.9, 0.42, 'gabby.log', { ppm: 200, bg: C.cobalt, fg: C.paper, radius: 0.3, font: MONO }, x + 2.9, y + 2.2, z + 3.27)
    }
  }
  function roof(x, y, z, r, c) {
    const rc = c === 'yellow' ? 'cobalt' : c === 'pink' || c === 'blush' ? 'ink' : ['pink', 'cobalt', 'ink', 'yellow'][Math.floor(hash(x * 3 + z) * 4)]
    if (r === 'gable') k.add(rc, gable(5.2, 2.2, 5.2), [x, y, z], [0, Math.PI / 2, 0])
    else if (r === 'barrel') k.add(rc, barrel(2.3, 4.6), [x, y, z])
    else if (r === 'pyramid') k.add(rc, cone(3.4, 2.6, 4), [x, y, z], [0, Math.PI / 4, 0])
    else {
      k.add(rc, box(5, 0.4, 5), [x, y, z])
      k.add(c === 'yellow' ? 'pink' : 'yellow', sphere(0.8, 16), [x, y + 1.2, z])
    }
  }
  // the deleted plot: the yard's own mint, a red dashed outline and a dotted ghost where the house stood
  {
    const { x, z } = DEL
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      for (let j = 0; j < 6; j++) {
        const o = -3.15 + j * 1.26
        k.add('alarm', box(0.72, 0.06, 0.24), [x + Math.sin(a) * 3.7 + Math.cos(a) * o, 0.3, z + Math.cos(a) * 3.7 - Math.sin(a) * o], [0, a, 0])
      }
    }
    card(atlas.card(6.6, 6.6, 60, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      g.fillStyle = C.ink
      const n = 14
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const px = (i + 0.5 + (j % 2) * 0.5) / n
          const py = (j + 0.5) / n
          const d = Math.hypot((px - 0.5) / 0.5, (py - 0.5) / 0.42)
          if (d > 1) continue
          g.beginPath()
          g.arc(px * w, py * h, (w / n) * 0.3 * (1 - d * 0.55), 0, 6.29)
          g.fill()
        }
    }), x, 0.32, z, 0, -Math.PI / 2)
    // the fallen name sign
    k.add('ink', cyl(0.07, 0.07, 2.4, 8), [x + 3.6, 0.42, z + 4.6], [0, 0, Math.PI / 2 - 0.05])
    card(atlas.text(2.1, 0.42, 'gabby.log.1', { ppm: 200, bg: C.paper, fg: C.ink, radius: 0.3, font: MONO, border: 0.1 }), x + 1.9, 0.52, z + 4.7, 0.2, -Math.PI / 2 + 0.12)
    k.add('alarm', box(2.4, 0.08, 0.14), [x + 1.9, 0.6, z + 4.7], [0, 0.6, 0])
  }
  // the deleted-yet-standing house (separate: it hovers and sways on its cord)
  const delHouse = new THREE.Group()
  {
    const dk = new Kit()
    for (const n of ['alarm', 'alarmGlow', 'ink', 'paper', 'hazard']) dk.mat(n, k.mats.get(n).material)
    dk.mat('label', labelMat, { edges: false })
    dk.add('alarmGlow', box(4.6, 3.4, 4.6), [0, 0, 0])
    dk.add('alarm', gable(5.2, 2.2, 5.2), [0, 3.4, 0], [0, Math.PI / 2, 0])
    dk.add('paper', box(5.3, 0.2, 5.3), [0, 3.3, 0])
    dk.add('paper', box(1.1, 2.25, 0.2), [-1.0, 0, 2.3])
    dk.add('ink', box(0.95, 0.95, 0.2), [1.15, 1.15, 2.3])
    dk.add('hazard', box(4.7, 0.5, 4.7), [0, -0.01, 0])
    dk.add('label', atlas.text(2.4, 0.9, [{ t: 'ino 4127', size: 0.36 }, { t: 'links 0 · 31G', size: 0.32 }, { t: '(deleted)', size: 0.26, weight: 600 }], { ppm: 170, bg: C.ink, fg: C.paper, border: 0.06 }), [0.85, 2.7, 2.42])
    dk.add('label', atlas.text(4, 1.6, [{ t: 'LINKS 0', size: 0.6 }], { ppm: 90, bg: null, fg: C.paper }), [2.32, 1.9, 0], [0, Math.PI / 2, 0])
    dk.add('ink', sphere(0.32, 12), [0, -0.05, 0]) // where the string is tied, underneath
    dk.build(delHouse)
    delHouse.scale.setScalar(1.45)
    root.add(delHouse)
  }
  // the orphan list clipboard by the yard gate
  text(1.3, 1.7, [{ t: 'ORPHAN LIST', size: 0.16 }, { t: 'ext4', size: 0.12, weight: 600 }, { t: '• 4127', size: 0.2, color: C.alarm, font: MONO }], { ppm: 200, bg: C.paper, border: 0.05 }, 48.2, 1.35, 32.15)
  k.add('ink', box(0.2, 1.2, 0.2), [48.2, 0, 32])

  // ================================================ THE POOL (hardware)
  // basin walls and coping
  k.add('cobalt', box(152, 3, 2), [0, -3, 84])
  k.add('cobalt', box(2, 3, 46), [-75, -3, 62])
  k.add('cobalt', box(2, 3, 46), [75, -3, 62])
  k.add('terrPink', box(154, 0.4, 2.4), [0, 0, 84])
  k.add('terrPink', box(2.4, 0.4, 46), [-75, 0, 62])
  k.add('terrPink', box(2.4, 0.4, 46), [75, 0, 62])
  k.add('terrPink', box(152, 0.4, 2), [0, 0, 41])
  k.add('yellow', box(152, 0.6, 0.6), [0, -3.3, 85.2])
  // pool tiles on the inside of the kernel edge
  k.add('lam', box(150, 2.9, 0.2), [0, -3, 40.15])
  // ladder
  for (const lx of [-52, -50.6]) k.add('paper', new THREE.TorusGeometry(0.7, 0.08, 8, 20, Math.PI), [lx, 0.2, 41.6], [0, Math.PI / 2, 0])

  // nvme0: a grid-laminate drum island with a full gauge
  const NX = -26
  const NZ = 62
  k.add('terrPink', cyl(10.5, 11, 3.6, 64), [NX, -3, NZ])
  k.add('ink', cyl(8, 8, 0.5, 64), [NX, 0.6, NZ])
  k.add('lam', cyl(7.6, 7.6, 6.5, 64), [NX, 1.1, NZ])
  k.add('yellow', cyl(7.8, 7.8, 0.7, 64), [NX, 7.6, NZ])
  const NRY = 0.55 // the gauge face turns toward the harbour mouth
  const nf = (d) => [NX + Math.sin(NRY) * d, NZ + Math.cos(NRY) * d]
  k.add('ink', box(15, 0.5, 2.2), [NX, 8.3, NZ], [0, NRY, 0])
  k.add('ink', rainbow(7.4, 3.6, 1.6, 48), [NX, 8.8, NZ], [0, NRY, 0])
  card(atlas.card(14, 7, 80, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    const cx = w / 2
    const cy = h
    const R = w / 2 * 0.97
    const segs = [C.mint, C.sky, C.lilac, C.yellow, C.peach, C.alarm]
    segs.forEach((c, i) => {
      g.fillStyle = c
      g.beginPath()
      g.arc(cx, cy, R, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI)
      g.arc(cx, cy, R * 0.52, Math.PI + ((i + 1) / 6) * Math.PI, Math.PI + (i / 6) * Math.PI, true)
      g.closePath()
      g.fill()
    })
  }), nf(0.82)[0], 8.8 + 3.5, nf(0.82)[1], NRY)
  text(9, 1.3, [{ t: '100% · 95G used', size: 0.8 }], { ppm: 90, bg: C.yellow, fg: C.ink, radius: 0.3 }, nf(7.66)[0], 6.5, nf(7.66)[1], NRY)
  text(9, 2.6, [{ t: 'nvme0', size: 0.85 }], { ppm: 90, bg: C.ink, fg: C.paper, radius: 0.2 }, nf(7.66)[0], 3.6, nf(7.66)[1], NRY)
  // the gauge needle, slammed against the stop
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.6, 0.3).translate(0, 3.3, 0), L({ color: C.ink }))
  needle.position.set(nf(1.0)[0], 8.8, nf(1.0)[1])
  needle.rotation.order = 'YXZ'
  needle.rotation.y = NRY
  needle.castShadow = true
  root.add(needle)
  // PCIe viaduct from the kernel edge to the island
  {
    k.add('yellow', box(4, 0.6, 14), [NX, 0, 47.5])
    for (const z of [44, 50]) k.add('cobalt', arch(4, 3, 2.4, 3.2), [NX, -3, z], [0, Math.PI / 2, 0])
    text(3.4, 0.7, 'PCIe', { ppm: 120, bg: null, fg: C.ink }, NX, 0.62, 46, 0, -Math.PI / 2)
    k.add('ink', squiggleTube(13.5, 0.25, 3, 0.09, 80), [NX - 2, 1.25, 47.5], [0, Math.PI / 2, 0])
    k.add('ink', squiggleTube(13.5, 0.25, 3, 0.09, 80), [NX + 2, 1.25, 47.5], [0, Math.PI / 2, 0])
  }
  // eth0: a lightning mast on a mint island
  {
    const ex = 14
    const ez = 66
    k.add('terrMint', cyl(5.5, 6, 3.6, 48), [ex, -3, ez])
    k.add('cobalt', poly([[-1, 12], [2.6, 12], [0.8, 7.4], [3.2, 7.4], [-1.4, 0], [0.2, 5.6], [-2.4, 5.6]], 1.4), [ex, 0.6, ez])
    k.add('pink', sphere(0.8, 18), [ex - 1, 13.4, ez])
    k.add('yellow', sphere(0.6, 14), [ex + 2.6, 13.2, ez])
    k.add('ink', cyl(0.5, 0.5, 0.6, 16), [ex - 1.4, 0.6, ez])
    text(5, 1.4, 'eth0', { ppm: 100, bg: C.ink, fg: C.paper, radius: 0.3 }, ex, 1.6, ez + 5.8)
  }
  // boot: a striped lighthouse
  {
    const bx = -56
    const bz = 73
    k.add('terrPink', cyl(5, 5.5, 3.6, 48), [bx, -3, bz])
    k.add('bandsBW', cyl(1.7, 2.6, 13, 32), [bx, 0.6, bz])
    k.add('ink', cyl(2.4, 2.4, 0.4, 32), [bx, 13.6, bz])
    k.add('glass', cyl(1.4, 1.4, 2, 24), [bx, 14, bz])
    k.add('pink', cone(2.2, 2.6, 32), [bx, 16, bz])
    k.add('yellow', sphere(0.4, 12), [bx, 18.8, bz])
    text(5, 1.4, 'boot', { ppm: 100, bg: C.yellow, fg: C.ink, radius: 0.3 }, bx, 2.2, bz + 5.3)
  }
  // the interrupt exchange: bells on stalks at the pool edge
  {
    const ix = 50
    const iz = 44.5
    k.add('lilac', box(9, 1.2, 3), [ix, -3.6 + 3, iz])
    for (let i = 0; i < 5; i++) {
      const x = ix - 3.6 + i * 1.8
      const h = 2.2 + (i % 2) * 1.0
      k.add('ink', cyl(0.07, 0.07, h, 8), [x, 0.6, iz])
      k.add(['yellow', 'pink', 'sky', 'mint', 'peach'][i], cone(0.55, 0.8, 20), [x, 0.6 + h - 0.3, iz])
      k.add('ink', sphere(0.14, 8), [x, 0.6 + h - 0.35, iz])
    }
    text(4.4, 0.7, 'IRQ EXCHANGE', { ppm: 140, bg: null, fg: C.ink }, ix, 1.2, iz + 1.53)
  }
  // a float ring and a beach ball, bobbing
  const floaty = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.45, 14, 30), L({ map: bandsRing() }))
  floaty.rotation.x = Math.PI / 2
  root.add(floaty)
  function bandsRing() {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 8
    const g = c.getContext('2d')
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? C.paper : C.pink
      g.fillRect(i * 32, 0, 32, 8)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 12), L({ map: (() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 8
    const g = c.getContext('2d')
    ;[C.yellow, C.paper, C.cobalt, C.paper, C.mint, C.paper].forEach((cc, i) => {
      g.fillStyle = cc
      g.fillRect((i * 256) / 6, 0, 256 / 6 + 1, 8)
    })
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })() }))
  ball.castShadow = floaty.castShadow = true
  root.add(ball)

  // the water
  const wt = waterTex()
  wt.repeat.set(148 / 9, 42 / 9)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(148, 42), L({ map: wt }))
  water.rotation.x = -Math.PI / 2
  water.position.set(0, -1.3, 62)
  water.receiveShadow = true
  root.add(water)

  // ================================================ the world beyond: a cyclorama floor and giant pop shapes
  const BG = '#cbb8ff'
  // a seamless colour field: unlit floor in the background colour, shadows laid over it
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshBasicMaterial({ color: BG, fog: false }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -3.02
  root.add(floor)
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.ShadowMaterial({ color: '#3b2a7a', opacity: 0.28 }))
  shadowFloor.rotation.x = -Math.PI / 2
  shadowFloor.position.y = -3.0
  shadowFloor.receiveShadow = true
  root.add(shadowFloor)
  k.add('yellow', rainbow(46, 30, 8, 64), [-40, -3, -150])
  k.add('cobalt', cone(14, 46, 48), [95, -3, -125])
  k.add('pink', sphere(18, 40), [-120, 0, -60])
  k.add('mint', cyl(9, 9, 30, 40), [125, -3, -30])
  k.add('peach', wedge(30, 22, 12), [130, -3, 60], [0, -0.6, 0])

  // pop confetti floating high over the set: triangles, rings, dots and squiggles
  const confetti = []
  {
    const tri = poly([[-1, -0.8], [1, -0.8], [0, 1]], 0.25)
    const ringG = new THREE.TorusGeometry(0.9, 0.28, 10, 28)
    const dotG = new THREE.SphereGeometry(0.7, 16, 10)
    const sq = squiggleTube(4, 0.4, 2, 0.18, 40)
    const geos = [tri, ringG, dotG, sq]
    const cols = [C.pink, C.yellow, C.cobalt, C.mint, C.ink, C.lilac, C.peach]
    const per = 7
    geos.forEach((g, gi) => {
      const im = new THREE.InstancedMesh(g, L({ color: '#ffffff' }), per)
      const items = []
      for (let i = 0; i < per; i++) {
        const h = (kk) => hash(gi * 100 + i * 7.7 + kk)
        const a = h(1) * Math.PI * 2
        const r = 60 + h(2) * 110
        const p = new THREE.Vector3(Math.cos(a) * r, 60 + h(3) * 35, Math.sin(a) * r * 0.8 - 30)
        items.push({ p, s: 1.6 + h(4) * 2.4, r0: [h(5) * 6, h(6) * 6, h(7) * 6], w: 0.2 + h(8) * 0.4 })
        im.setColorAt(i, new THREE.Color(cols[Math.floor(h(9) * cols.length)]))
      }
      im.instanceColor.needsUpdate = true
      root.add(im)
      confetti.push({ im, items })
    })
  }
  const _m = new THREE.Matrix4()
  const _q = new THREE.Quaternion()
  const _e = new THREE.Euler()
  const _s = new THREE.Vector3()

  // ================================================ the fd 3 cord (dynamic)
  // gabbyd's door -> overhead on tall poles across the street and the esplanade -> over the lip
  // -> through a turnstile -> up to the red house, which it holds down like a balloon
  const poles = [[-8.4, -30.6], [-6.0, -23.5], [-5.2, -17.6]]
  const POLE_H = 3.0
  for (const [bx, bz] of poles) {
    k.add('ink', cyl(0.11, 0.15, POLE_H, 12), [bx, HY, bz])
    k.add('cream', box(0.7, 0.1, 0.7), [bx, HY, bz])
    k.add('ink', sphere(0.2, 12), [bx, HY + POLE_H + 0.05, bz])
  }
  // the hook beside gabbyd's door and the cleat on the lip
  k.add('ink', box(0.5, 0.5, 0.5), [GX + 3.7, HY + 2.75, FZ + 0.25])
  k.add('ink', box(0.6, 0.5, 0.6), [-3.6, HY + 0.3, ZC - 0.35])
  // the fd 3 roundel on the middle pole, turned to the props camera
  {
    const [fx, fz] = poles[2]
    const a = 2.35
    text(1.6, 1.6, [{ t: 'fd', size: 0.26, color: C.ink }, { t: '3', size: 0.56, color: C.ink }], { ppm: 260, bg: FDPINK, fg: C.ink, shape: 'circle', border: 0.06 }, fx + Math.sin(a) * 0.2, HY + 2.0, fz + Math.cos(a) * 0.2, a)
    const [gx, gz] = poles[0]
    text(1.2, 1.2, [{ t: 'fd', size: 0.26, color: C.ink }, { t: '3', size: 0.56, color: C.ink }], { ppm: 200, bg: FDPINK, fg: C.ink, shape: 'circle', border: 0.06 }, gx + 0.2 * Math.sin(0.5), HY + 2.1, gz + 0.2 * Math.cos(0.5), 0.5)
  }
  const cordTex = (() => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 16
    const g = c.getContext('2d')
    g.fillStyle = FDPINK
    g.fillRect(0, 0, 64, 16)
    g.fillStyle = C.ink
    g.fillRect(0, 0, 9, 16)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(150, 1)
    return t
  })()
  const cordMat = L({ map: cordTex })
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), cordMat)
  cord.castShadow = true
  root.add(cord)
    function cordPoints(t) {
    const anchors = [
      new THREE.Vector3(GX + 3.7, HY + 3.0, FZ + 0.4),
      ...poles.map(([x, z]) => new THREE.Vector3(x, HY + POLE_H + 0.1, z)),
      new THREE.Vector3(-3.6, HY + 0.9, ZC - 0.35),
      new THREE.Vector3(14.6, 2.0, 12),
      delHouse.position.clone().add(new THREE.Vector3(0, -0.1, 0)),
    ]
    const pts = []
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i]
      const b = anchors[i + 1]
      const d = a.distanceTo(b)
      const sag = i === anchors.length - 2 ? 0.0 : Math.min(i === anchors.length - 3 ? 2.2 : 0.9, d * 0.06)
      const sway = i === anchors.length - 2 ? 0 : Math.sin(t * 1.3 + i) * 0.12
      const n = Math.max(6, Math.round(d * 1.2))
      for (let j = i ? 1 : 0; j <= n; j++) {
        const u = j / n
        const p = a.clone().lerp(b, u)
        p.y -= Math.sin(u * Math.PI) * sag
        p.x += Math.sin(u * Math.PI) * sway * 0.4
        p.z += Math.sin(u * Math.PI) * sway
        pts.push(p)
      }
    }
    return pts
  }
  // the last span: from the lip it drops in a taut line (the house hangs on it)

  // chatter bubbles rising from gabbyd's roof
  const bubbles = []
  for (let i = 0; i < 3; i++) {
    const g = atlas.text(2.2, 1.3, [{ t: ['blah', 'and then…', 'dear diary'][i], size: 0.5 }], { ppm: 120, bg: C.paper, fg: C.ink, radius: 0.5, border: 0.08 })
    const m = new THREE.Mesh(g, labelMat)
    root.add(m)
    bubbles.push(m)
  }

  // gabbyd's diary ribbon: out of the big window, down the facade, across the street, down the write slide
  const diaryT = tapeTex('07:44 toast. 07:45 the pen skips. 07:46 again. dear diary, why is the page so heavy', { h: 80, w: 4096, bg: '#fffdf4', fg: C.cobalt, font: "'Marker Felt', 'Chalkboard SE', " + FONT })
  const diaryMat = L({ map: diaryT, side: THREE.DoubleSide })
  {
    const [y0, z0] = SL.top
    const [y1, z1] = SL.bot
    const pts = [
      [GX + 2, HY + 7.2, FZ + 0.4],
      [GX + 2, HY + 6.0, FZ + 0.6],
      [GX + 2.3, HY + 3.9, FZ + 0.75],
      [GX + 2.6, HY + 3.0, FZ + 1.6],
      [GX + 2.4, HY + 0.06, FZ + 3.2],
      [GX + 1.5, HY + 0.07, -37],
      [GX - 6, HY + 0.07, -31.5],
      [GX - 18, HY + 0.07, -26],
      [SL.x + 1, HY + 0.07, -21.5],
      [SL.x, HY + 0.07, z0 - 2],
      [SL.x, y0 + 0.16, z0],
      [SL.x, (y0 + y1) / 2 + 0.16, (z0 + z1) / 2],
      [SL.x, y1 + 0.16, z1],
      [SL.x, y1 - 0.12, z1 + 3.2],
    ]
    const g = ribbon(pts, 1.1, 'auto', 0.6)
    const m = new THREE.Mesh(g, diaryMat)
    m.receiveShadow = true
    root.add(m)
  }

  // ------------------------------------------------ build
  const built = k.build(root)
  {
    // ink edges: crisp up close, fading out with distance so they stop shimmering in the wide
    const em = built.edges.material
    em.transparent = true
    em.opacity = 0.75
    em.depthWrite = false
    em.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vEdgeDist;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvEdgeDist = -mvPosition.z;')
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vEdgeDist;')
        .replace('#include <opaque_fragment>', 'diffuseColor.a *= 1.0 - 0.62 * smoothstep(45.0, 150.0, vEdgeDist);\n#include <opaque_fragment>')
    }
  }

  // a flat ribbon along a polyline; side: 'up' = lies flat where horizontal; uses curve smoothing
  function ribbon(pts, width, mode, uvPerM) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3)
    const N = 200
    const P = curve.getSpacedPoints(N)
    const pos = []
    const uv = []
    const idx = []
    let acc = 0
    for (let i = 0; i <= N; i++) {
      const tg = curve.getTangentAt(i / N)
      // side vector: horizontal, perpendicular to the tangent's horizontal part
      let side = new THREE.Vector3(-tg.z, 0, tg.x)
      if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
      side.normalize().multiplyScalar(width / 2)
      if (i) acc += P[i].distanceTo(P[i - 1])
      pos.push(P[i].x + side.x, P[i].y, P[i].z + side.z, P[i].x - side.x, P[i].y, P[i].z - side.z)
      uv.push(acc * uvPerM * 0.12, 0, acc * uvPerM * 0.12, 1)
      if (i < N) {
        const a = i * 2
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  // ------------------------------------------------ lights
  // flat studio fill (no sky/ground gradient: the toon ramp does all the modelling)
  const amb = new THREE.AmbientLight('#fbf6ff', 1.45)
  root.add(amb)
  const sun = new THREE.DirectionalLight('#fff8ee', 1.7)
  sun.position.set(-70, 130, 95)
  sun.target.position.set(0, 0, 0)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  const sc = sun.shadow.camera
  sc.left = -115
  sc.right = 115
  sc.top = 115
  sc.bottom = -115
  sc.near = 10
  sc.far = 420
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.04
  root.add(sun, sun.target)

  // ------------------------------------------------ animation
  function update(t) {
    // the lift
    const lp = 0.5 - 0.5 * Math.cos(t * 0.35 + 1.2)
    cab.position.y = 0.6 + lp * (HY - 0.6)
    // the capsule falling down the tube (loops)
    const cp = (t * 0.18 + 0.1) % 1
    capsule.position.copy(tubeCurve.getPointAt(cp))
    const tg = tubeCurve.getTangentAt(cp)
    capsule.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), tg)
    // clock hands
    hand.rotation.z = -t * 0.5
    hand2.rotation.z = -t * 0.04 - 1.1
    // the held house: hovering, a slow sway on its cord
    delHouse.position.set(DEL.x + Math.sin(t * 0.7) * 0.12, 5.0 + Math.sin(t * 1.1) * 0.25, DEL.z)
    delHouse.rotation.set(Math.sin(t * 0.9) * 0.03, 0.06 + Math.sin(t * 0.5) * 0.04, -0.05 + Math.sin(t * 0.7 + 1) * 0.07)
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPoints(t), false, 'catmullrom', 0.1), 420, 0.24, 10, false)
    cord.geometry.dispose()
    cord.geometry = g
    rotors.forEach((r, i) => (r.rotation.y = i === 2 ? t * 1.2 : 0.4 * i))
    // tapes and water
    tapeT.offset.x = -t * 0.05
    ringTape.offset.x = t * 0.02
    diaryT.offset.x = -t * 0.04
    wt.offset.set(t * 0.03, t * 0.012)
    needle.rotation.z = -Math.PI / 2 + 0.12 + Math.sin(t * 9) * 0.012
    // pool toys
    floaty.position.set(-6 + Math.sin(t * 0.3) * 1.5, -1.25 + Math.sin(t * 1.4) * 0.06, 56 + Math.cos(t * 0.25) * 1.2)
    floaty.rotation.z = t * 0.1
    ball.position.set(32 + Math.sin(t * 0.4) * 1.2, -0.7 + Math.sin(t * 1.6 + 1) * 0.08, 60)
    ball.rotation.set(t * 0.3, t * 0.2, 0)
    for (const { im, items } of confetti) {
      items.forEach((it, i) => {
        _e.set(it.r0[0] + t * it.w, it.r0[1] + t * it.w * 0.7, it.r0[2])
        _q.setFromEuler(_e)
        _s.setScalar(it.s)
        const p = it.p.clone()
        p.y += Math.sin(t * 0.5 + i) * 0.8
        _m.compose(p, _q, _s)
        im.setMatrixAt(i, _m)
      })
      im.instanceMatrix.needsUpdate = true
    }
    // bubbles drifting up from gabbyd's roof
    bubbles.forEach((b, i) => {
      const u = (t * 0.12 + i / 3) % 1
      b.position.set(GX + 6 + i * 1.6 + Math.sin(u * 6 + i) * 0.8, HY + 22 + u * 9, FZ - 6)
      b.scale.setScalar(0.3 + Math.min(1, u * 4) * 0.9 * (1 - Math.max(0, u - 0.8) * 5))
    })
  }

  const env = {
    background: new THREE.Color(BG),
    fog: new THREE.Fog(BG, 260, 900),
    toneMapping: THREE.NoToneMapping,
    exposure: 1,
    shadows: true,
  }

  return {
    root,
    env,
    shots: {
      wide: { pos: [78, 88, 170], target: [-4, 6, -10], fov: 38 },
      heights: { pos: [1.5, HY + 2.3, -19.8], target: [-1.5, HY + 5.0, -44], fov: 62 },
      boundary: { pos: [-40, 5, 20], target: [-30, 10, -14], fov: 50 },
      kernel: { pos: [-11, 6.5, 60], target: [1, 14, 14], fov: 56 },
      harbour: { pos: [18, 9.5, 98], target: [-14, 5, 57], fov: 52 },
      props: { pos: [9.5, HY + 1.4, -27.5], target: [-2.5, HY + 2.3, -20.5], fov: 46 },
      hero: { pos: [24, 9.0, 67], target: [24, 8.6, 25], fov: 44 },
    },
    stands: [{ pos: STAND, facing: 0.95 }],
    update,
  }
}
