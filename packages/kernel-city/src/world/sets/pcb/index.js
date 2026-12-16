// MOTHERBOARD TOWN: Kernel City built on a circuit board, shot like macro
// photography. User space is a blue daughter card on brass standoffs; its cut
// edge is the boundary, and the only ways down are plated half-vias on that
// edge (castellations) with lift cages riding gold pins: the syscalls. The
// kernel is the green motherboard below (VFS is the lidded BGA, the Inode Yard
// a grid of SOIC houses, /proc a female header wall, dmesg a character LCD);
// hardware is the board's front edge: the nvme0 M.2 card, the eth0 jack, the
// crystal, the coin cell. Red (an LED, a reject sticker, the red seven-segment)
// is reserved for deleted / error / privilege.
import * as THREE from 'three'
import { Build, G, mat, trace, offsetLine, polyAt, Atlas, FONTS, decal, slab, fr4Mat, weaveTexture, lcdCanvas, sevenSeg, hash, lin, materials, studio, cuttingMat } from './kit.js'
import { makePost } from './post.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const meta = {
  id: 'pcb',
  name: 'Motherboard Town',
  pitch:
    'Kernel City built on a circuit board and shot like macro photography: chips are buildings, traces are streets, silkscreen is the signage. User space is a navy daughter card on brass standoffs above the green kernel board; the only ways down are plated half-vias on its cut edge with lift cages riding gold pins, and the hardware is moored at the board edge over a millimetre-ruled cutting mat. Shallow focus, crisp solder speculars, flux halos, dust in the light.',
  order: 10,
  legend: {
    'user space': 'A navy daughter card on brass standoffs: one chip per process (gabbyd a QFP with a glowing quartz diary window, Dee\'s office a DIP across Log Street, init the tall TO-220), PIDs on door nameplates',
    boundary: 'The card\'s cut edge, 12 m above the motherboard: FR4 core and copper planes in section; a silk KEEP-OUT line on the board below',
    syscall: 'Castellated half-vias on the card edge: gold lift cages ride header pins down; the x86-64 number and name on a header-block lintel (1 write, 62 kill, 257 openat, 0 read, 39 getpid), a red privilege lamp only over kill; each lands on a via pad and runs into the sys_call_table',
    kernel: 'The green motherboard: VFS is the lidded BGA (the "/" etched on its lid, its fanout the directory tree), the sys_call_table a long TSSOP every lift lands on',
    'inode yard': 'Rows of SOIC-8 houses, inode number laser-marked, links on the silk; the deleted one is marked DNP in red yet still soldered in',
    hardware: 'The board\'s front edge, a harbour: edge plating as the quay, nvme0 an M.2 card docked in its slot with its name on the bow, the eth0 jack with a patch lead moored across the bench, the crystal, the coin cell',
    bench: 'Beyond the board: a cutting mat ruled in millimetres (1 m here is 1 mm there), a solder spool and tweezer tips, enormous and far out of focus',
    'file descriptor': 'A bodge wire: enamelled copper hand-soldered from the process to the file, Kapton-taped and tagged "fd 3"',
    signal: 'A pulse up a trace, delivered as a slip of component carrier tape (SIGHUP in the pocket)',
    errno: 'A QC reject ticket: red border, "-28 ENOSPC"',
    clue: 'A printed slip at Dee\'s feet: readlink /proc/1312/fd/3 -> /var/log/gabby.log (deleted), circled in red',
    '/proc': 'A female header block, one hole per PID, silk numbers under each',
    'ring buffer': 'Character LCD modules scrolling dmesg in 5x7 dots: a billboard over the kernel and a street marquee on Log Street',
    'disk gauge': 'An LED bar graph and a red seven-segment reading 100%',
    accent: 'LED red: deleted, error, privilege. Nothing else is red.',
  },
}

const FOG = new THREE.Color('#0b1012')
const YC = 14 // card top
const BZ = 91 // motherboard front edge (the quay)
const TC = 3.0 // card thickness (a thick backplane: the cliff)
const LIFTS = [
  { x: -28, n: 1, name: 'write' },
  { x: -14, n: 62, name: 'kill' },
  { x: 2, n: 257, name: 'openat' },
  { x: 18, n: 0, name: 'read' },
  { x: 34, n: 39, name: 'getpid' },
]
const EDGE = -32 // card front edge z
const NOTCH = 1.7

// out-of-focus bench objects as soft painted cards
function blurCard(w, h, blur, paint) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  paint(a.getContext('2d'), w, h)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.filter = `blur(${blur}px)`
  g.drawImage(a, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
function benchBokeh() {
  // the solder spool, lying on its side: flanges, a barrel of bright wound wire
  const spool = blurCard(1024, 640, 7, (g, W, H) => {
    const fl = (x) => {
      const gr = g.createLinearGradient(x - 40, 0, x + 40, 0)
      gr.addColorStop(0, '#1b2026')
      gr.addColorStop(0.5, '#3a434d')
      gr.addColorStop(1, '#14181c')
      g.fillStyle = gr
      g.beginPath()
      g.ellipse(x, H * 0.5, 46, H * 0.44, 0, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = 'rgba(220,230,240,0.55)'
      g.lineWidth = 6
      g.beginPath()
      g.ellipse(x, H * 0.5, 44, H * 0.43, 0, -Math.PI * 0.9, -Math.PI * 0.35)
      g.stroke()
    }
    const gr = g.createLinearGradient(0, H * 0.18, 0, H * 0.82)
    gr.addColorStop(0, '#2c3036')
    gr.addColorStop(0.28, '#e9edf2')
    gr.addColorStop(0.36, '#ffffff')
    gr.addColorStop(0.5, '#8d949c')
    gr.addColorStop(0.85, '#3a3f46')
    gr.addColorStop(1, '#1d2025')
    g.fillStyle = gr
    g.fillRect(150, H * 0.18, W - 300, H * 0.64)
    g.fillStyle = 'rgba(0,0,0,0.18)'
    for (let x = 152; x < W - 150; x += 9) g.fillRect(x, H * 0.18, 3, H * 0.64)
    fl(150)
    fl(W - 150)
    // the hub, and a warm smear where the work lamp catches the far flange
    g.fillStyle = '#101317'
    g.beginPath()
    g.ellipse(W - 150, H * 0.5, 14, 60, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(255,190,120,0.5)'
    g.beginPath()
    g.ellipse(W - 150, H * 0.16, 30, 40, 0, 0, Math.PI * 2)
    g.fill()
  })
  // the tweezer tip: two tapering steel blades, a hot specular line along each
  const tweez = blurCard(1024, 512, 10, (g, W, H) => {
    for (const [y0, y1] of [[300, 210], [330, 262]]) {
      g.save()
      g.beginPath()
      g.moveTo(40, y0)
      g.lineTo(W, y1 - 70)
      g.lineTo(W, y1 + 6)
      g.lineTo(40, y0 + 7)
      g.closePath()
      const gr = g.createLinearGradient(0, y1 - 70, 0, y0 + 10)
      gr.addColorStop(0, '#5b636c')
      gr.addColorStop(0.45, '#c9d0d7')
      gr.addColorStop(1, '#2a2f35')
      g.fillStyle = gr
      g.fill()
      g.strokeStyle = 'rgba(255,250,240,0.95)'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(60, y0 + 1)
      g.lineTo(W, y1 - 46)
      g.stroke()
      g.restore()
    }
  })
  return [
    { tex: spool, w: 260, h: 162, pos: [-250, 74, -330], k: 0.24 },
    { tex: tweez, w: 300, h: 150, pos: [230, 70, -270], k: 0.32 },
  ]
}

export function make({ renderer, scene }) {
  const root = new THREE.Group()
  const weave = weaveTexture()
  weave.repeat.set(1 / 3, 1 / 3)
  const M = materials(weave)
  const A = new Atlas(4096)
  const b = new Build()
  M.decal = new THREE.MeshStandardMaterial({ map: A.tex, transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide })
  M.decalGlow = new THREE.MeshBasicMaterial({ map: A.tex, transparent: true, depthWrite: false, color: lin(2.4, 2.4, 2.4), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  M.decalGlow.userData.glow = true

  // studio reflections for the metal
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(studio(), 0.03).texture
  scene.environment = envTex

  // ---------------------------------------------------------------- text helpers
  const SILK = '#e4e4da'
  const LASER = '#b2b4b8'
  const silk = (s, x, y, z, h, o = {}) => decal(b, 'decal', A.text(s, { px: o.px || 88, font: o.font || FONTS.silk, fg: o.fg || SILK, weight: o.weight || 700, track: o.track || 0 }), x, y, z, h, o)
  const laser = (s, x, y, z, h, o = {}) => decal(b, 'decal', A.text(s, { px: o.px || 80, font: o.font || FONTS.laser, fg: o.fg || LASER, weight: o.weight || 600 }), x, y, z, h, o)

  const slashE = (fg) =>
    A.draw(360, 520, (g, W, H) => {
      g.fillStyle = fg
      g.beginPath()
      g.moveTo(W * 0.62, 10)
      g.lineTo(W - 10, 10)
      g.lineTo(W * 0.38, H - 10)
      g.lineTo(10, H - 10)
      g.closePath()
      g.fill()
    })

  // ---------------------------------------------------------------- boards
  const mb = new THREE.Shape()
  mb.moveTo(-90, -BZ)
  mb.lineTo(90, -BZ)
  mb.lineTo(90, 92)
  mb.lineTo(-90, 92)
  mb.closePath()
  root.add(slab(mb, -2.4, 2.4, M.maskG, fr4Mat('#1f6e45', 2.4)))
  const card = new THREE.Shape()
  card.moveTo(-78, -EDGE)
  for (const L of LIFTS) {
    card.lineTo(L.x - NOTCH, -EDGE)
    card.absarc(L.x, -EDGE, NOTCH, Math.PI, 0, true)
  }
  card.lineTo(48, -EDGE)
  card.lineTo(48, 86)
  card.lineTo(-78, 86)
  card.closePath()
  const cardMesh = slab(card, YC - TC, TC, M.maskB, fr4Mat('#1b4a8c', TC))
  root.add(cardMesh)
  // the bench mat the board sits on
  M.mat.map = cuttingMat()
  M.mat.map.repeat.set(1400 / 50, 1400 / 50)
  M.mat.roughness = 0.8
  const matMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M.mat)
  matMesh.rotation.x = -Math.PI / 2
  matMesh.position.y = -2.45
  matMesh.receiveShadow = true
  root.add(matMesh)
  const focusTargets = [cardMesh, root.children[0], matMesh]

  // brass hex standoffs and screws holding the card up
  for (const [x, z] of [[-74, -82], [44, -82], [-74, -36.5], [44, -36.5]]) {
    b.addM('brass', G.cyl(6), mat(x, (YC - TC) / 2, z, 0, 0, 0, 1.9, YC - TC, 1.9))
    b.addM('gold', G.cyl(28), mat(x, YC + 0.03, z, 0, 0, 0, 3.1, 0.06, 3.1))
    b.addM('nickel', G.cyl(28), mat(x, YC + 0.55, z, 0, 0, 0, 2.3, 1.0, 2.3))
    b.box('dark', x, YC + 1.06, z, 3.2, 0.1, 0.45, 0.6)
    b.box('dark', x, YC + 1.06, z, 3.2, 0.1, 0.45, 0.6 + Math.PI / 2)
    b.addM('gold', G.cyl(28), mat(x, 0.03, z, 0, 0, 0, 3.0, 0.06, 3.0))
  }
  // stacking header along the back: long gold pins through the card
  b.blk('plastic', -10, 0, -80, 52, 2.6, 2.6)
  for (let i = 0; i < 20; i++) for (const dz of [-0.65, 0.65]) b.blk('gold', -34.7 + i * 2.6, 0, -80 + dz, 0.32, YC + 1.2, 0.32)

  // ---------------------------------------------------------------- chips
  // gull-wing legs along one side (local +x), n at pitch, from a body of half-width hw
  function gullSide(hw, n, pitch, liftY, legH, { skip = [], legW = 0.48, out = 1.35, pad = true, flux = false } = {}) {
    for (let i = 0; i < n; i++) {
      if (skip.includes(i)) continue
      const z = (i - (n - 1) / 2) * pitch
      const y1 = liftY + legH
      b.box('tin', hw + 0.2, y1, z, 0.4, 0.2, legW)
      b.box('tin', hw + 0.42, (y1 + 0.1) / 2, z, 0.2, y1 - 0.1, legW)
      b.box('tin', hw + 0.42 + (out - 0.42) / 2, 0.12, z, out - 0.42, 0.2, legW)
      b.addM('solder', G.sphere, mat(hw + out - 0.05, 0.12, z, 0, 0, 0, 0.42, 0.22, legW * 0.62))
      if (pad) b.box('gold', hw + out * 0.62, 0.03, z, out * 0.9 + 0.4, 0.06, legW + 0.34)
      if (flux) b.addM('flux', G.disc, mat(hw + out - 0.05, 0.075, z, 0, -Math.PI / 2, 0, 0.75 + 0.25 * hash(z * 3.1 + hw), 0.6, 1))
    }
  }
  function door(x, y, z, ry, { w = 1.25, h = 2.3, lamp = true } = {}) {
    b.at(x, y, z, ry, () => {
      b.box('dark', 0, h / 2, 0.02, w, h, 0.1)
      b.box('gold', -w / 2 - 0.08, h / 2, 0.06, 0.16, h + 0.08, 0.14)
      b.box('gold', w / 2 + 0.08, h / 2, 0.06, 0.16, h + 0.08, 0.14)
      b.box('gold', 0, h + 0.08, 0.06, w + 0.32, 0.16, 0.14)
      b.box('warmSoft', 0, 0.9, -0.01, w * 0.86, 1.6, 0.05)
      if (lamp) b.box('warm', 0, h + 0.45, 0.12, 0.42, 0.22, 0.22)
    })
  }

  // ================================================================= USER SPACE
  const ys = YC
  // main street: a fat trace along the card, plus a side street
  for (let j = 0; j < 5; j++) trace(b, 'maskBT', [[-78, -48.6 + j * 1.3], [48, -48.6 + j * 1.3]], ys, 0.95, 0.12)
  for (let j = 0; j < 3; j++) trace(b, 'maskBT', offsetLine([[3, -49.6], [3, -58], [9, -64], [9, -86]], (j - 1) * 1.3), ys, 0.95, 0.12)
  silk('LOG  STREET  ·  D[0:4]', -58, ys + 0.02, -51.2, 1.1, { track: 0.12 })
  silk('LOG  STREET  ·  D[0:4]', 30, ys + 0.02, -51.2, 1.1, { track: 0.12 })

  // --- init (PID 1): the TO-220 tower at the west end, on its stilts
  b.at(-62, ys, -64, 0.12, () => {
    const by = 3.2
    b.addM('epoxy', G.rbox(10, 9, 4.4, 0.25), mat(0, by + 4.5, 0))
    // tab with hole
    const tab = new THREE.Shape()
    tab.moveTo(-5, 0)
    tab.lineTo(5, 0)
    tab.lineTo(5, 15.5)
    tab.lineTo(-5, 15.5)
    tab.closePath()
    const hole = new THREE.Path()
    hole.absarc(0, 12, 1.8, 0, Math.PI * 2, true)
    tab.holes.push(hole)
    b.addM('nickelBrushed', new THREE.ExtrudeGeometry(tab, { depth: 1.2, bevelEnabled: false, curveSegments: 20 }), mat(0, by + 0.6, -3.4))
    for (const lx of [-2.6, 0, 2.6]) {
      b.box('solder', lx, by / 2 + 0.1, 0.4, 0.75, by, 0.32)
      b.addM('solder', G.cyl(12), mat(lx, 0.25, 0.4, 0, 0, 0, 0.75, 0.5, 0.75))
      b.addM('gold', G.cyl(20), mat(lx, 0.03, 0.4, 0, 0, 0, 1.2, 0.06, 1.2))
    }
    laser('init', 0, by + 6.6, 2.22, 1.9, { face: 'wall', px: 110 })
    laser('PID 1', 0, by + 4.7, 2.22, 1.0, { face: 'wall' })
    laser('7805-1  SYSTEM', 0, by + 3.4, 2.22, 0.55, { face: 'wall' })
    b.box('warm', 0, by + 8.4, 2.25, 0.5, 0.25, 0.1)
    silk('U1  init', 0, 0.02, 4.2, 1.1)
  })

  // --- gabbyd (PID 1312): a QFP-44 with a quartz window over its die (his diary)
  const GX = -30
  const GZ = -61
  b.at(GX, ys, GZ, 0, () => {
    const W = 15
    const H = 4.4
    const lift = 0.45
    b.addM('epoxy', G.rbox(W, H, W, 0.3), mat(0, lift + H / 2, 0))
    for (let s = 0; s < 4; s++)
      b.at(0, 0, 0, (s * Math.PI) / 2, () => gullSide(W / 2, 11, 1.25, lift, H * 0.45, { skip: s === 3 ? [4, 5, 6] : [], flux: true }))
    // ceramic frame + quartz window: the diary he never stops writing
    b.addM('ceramic', G.rbox(6.4, 0.35, 6.4, 0.12), mat(0, lift + H + 0.12, -1))
    b.box('window', 0, lift + H + 0.3, -1, 4.2, 0.05, 4.2)
    b.addM('glass', G.box, mat(0, lift + H + 0.36, -1, 0, 0, 0, 4.4, 0.05, 4.4))
    // pin-1 dimple
    b.addM('epoxyMid', G.cyl(20), mat(-5.6, lift + H + 0.005, -5.6, 0, 0, 0, 0.7, 0.02, 0.7))
    laser('gabbyd', -0.2, lift + H + 0.02, 4.8, 1.5, { px: 110 })
    laser('PID 1312   LOGD-44', 0, lift + H + 0.02, 6.3, 0.62)
    door(0, 0, W / 2, Math.PI * 0, { w: 1.6 })
    // he never sleeps: a band of lit windows above the leads, all the way round
    for (let s = 0; s < 4; s++)
      b.at(0, 0, 0, (s * Math.PI) / 2, () => {
        for (let i = 0; i < 5; i++) b.box(i % 3 === 1 && s === 1 ? 'hole' : 'window', -5 + i * 2.5, lift + H * 0.8, W / 2 + 0.01, 1.4, 0.7, 0.04)
      })
    silk('U12  gabbyd  1312', -3.4, 0.02, 10.9, 1.05)
    // nameplates by the door, readable from the street
    b.box('cream', 4.4, 3.0, W / 2 + 0.04, 5.0, 0.8, 0.06)
    decal(b, 'decal', A.text('gabbyd · PID 1312', { px: 96, font: FONTS.laser, fg: '#17181b', weight: 700 }), 4.4, 3.0, W / 2 + 0.09, 0.58, { face: 'wall' })
    b.box('cream', -4.4, 3.0, W / 2 + 0.04, 5.0, 0.8, 0.06)
    decal(b, 'decal', A.text('DIARY · ALWAYS OPEN', { px: 96, font: FONTS.laser, fg: '#17181b', weight: 700 }), -4.4, 3.0, W / 2 + 0.09, 0.5, { face: 'wall' })
    // ejector-pin dimples in the moulding
    for (const [ex, ez] of [[5.2, 5.2], [-5.2, 3.4]]) b.addM('epoxyMid', G.cyl(24), mat(ex, lift + H + 0.004, ez, 0, 0, 0, 0.9, 0.02, 0.9))
    // his front step light
  })
  // the diary EEPROM beside him, wired by short traces
  b.at(-13.5, ys, -60, Math.PI / 2, () => {
    b.addM('epoxy', G.rbox(4.8, 1.5, 4, 0.15), mat(0, 0.35 + 0.75, 0))
    for (const s of [0, Math.PI]) b.at(0, 0, 0, s, () => gullSide(2, 4, 1.27, 0.35, 0.6, { out: 1.0, legW: 0.4 }))
    laser('24C64', 0, 1.88, 0, 0.75)
    laser('DIARY', 0, 1.88, 1.1, 0.55)
  })
  for (let i = 0; i < 4; i++) trace(b, 'maskBT', [[-21.4, -61.9 + i * 1.25], [-18, -61.9 + i * 1.25], [-17, -60.9 + i * 0.8]], ys, 0.45, 0.1)

  // --- water towers: electrolytic caps
  function ecap(x, z, r, h, label) {
    b.at(x, ys, z, 0, () => {
      b.addM('rubber', G.cyl(32), mat(0, 0.35, 0, 0, 0, 0, r * 0.94, 0.7, r * 0.94))
      b.addM('sleeve', G.cyl(40), mat(0, 0.7 + h / 2, 0, 0, 0, 0, r, h, r))
      // polarity band: a wedge of the sleeve in grey
      b.addM('sleeveBand', new THREE.CylinderGeometry(r * 1.004, r * 1.004, h * 0.98, 12, 1, true, Math.PI * 0.85, Math.PI * 0.3), mat(0, 0.7 + h / 2, 0))
      b.addM('alu', G.cyl(40), mat(0, 0.7 + h + 0.12, 0, 0, 0, 0, r * 0.93, 0.26, r * 0.93))
      b.addM('sleeve', new THREE.TorusGeometry(r * 0.96, 0.18, 8, 40), mat(0, 0.7 + h + 0.06, 0, 0, Math.PI / 2))
      for (const a of [0, Math.PI / 3, -Math.PI / 3]) b.box('epoxyMid', 0, 0.7 + h + 0.26, 0, r * 1.5, 0.04, 0.12, a)
      laser(label, 0, 0.7 + h * 0.55, r + 0.02, 0.9, { face: 'wall', fg: '#c8ccd8' })
      laser('470µF 16V', 0, 0.7 + h * 0.42, r + 0.02, 0.55, { face: 'wall', fg: '#c8ccd8' })
      b.addM('silk', new THREE.TorusGeometry(r + 0.6, 0.08, 4, 48), mat(0, 0.03, 0, 0, Math.PI / 2))
      silk('+', -r - 1.2, 0.02, r * 0.4, 1.2)
    })
  }
  ecap(-6, -71, 3.6, 11.5, 'C1')
  ecap(-15, -79, 3.0, 9, 'C2')
  ecap(30, -80, 2.6, 8, 'C9')

  // --- Dee's office (bash, PID 2048): a DIP-8, end-on to the street
  const DX = -6.5
  const DZ = -61
  b.at(DX, ys, DZ, 0, () => {
    const W = 6.6
    const L = 11
    const H = 3.6
    const lift = 0.55
    b.addM('epoxy', G.rbox(W, H, L, 0.3), mat(0, lift + H / 2, 0))
    for (const sx of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const z = (i - 1.5) * 2.54
        const x = sx * (W / 2)
        b.box('solder', x + sx * 0.35, lift + 1.2, z, 0.7, 0.24, 0.9)
        b.box('solder', x + sx * 0.72, (lift + 1.2) / 2, z, 0.24, lift + 1.2, 0.55)
        b.addM('solder', G.cyl(14), mat(x + sx * 0.72, 0.22, z, 0, 0, 0, 0.62, 0.45, 0.62))
        b.addM('gold', G.cyl(24), mat(x + sx * 0.72, 0.03, z, 0, 0, 0, 1.05, 0.06, 1.05))
      }
    // the pin-1 notch over the door end, and the door
    b.addM('epoxyMid', new THREE.CylinderGeometry(1.0, 1.0, 0.04, 20, 1, false, Math.PI / 2, Math.PI), mat(0, lift + H + 0.005, L / 2 - 0.05))
    door(0, 0.05, L / 2, 0, { w: 1.4, h: 2.35 })
    b.box('cream', 0, lift + 3.2, L / 2 + 0.04, 5.6, 0.6, 0.06)
    decal(b, 'decal', A.text('bash · PID 2048', { px: 96, font: FONTS.laser, fg: '#17181b', weight: 700 }), 0, lift + 3.2, L / 2 + 0.09, 0.44, { face: 'wall' })
    laser('bash', 0, lift + H + 0.02, -1.2, 1.7, { px: 110, ry: Math.PI / 2 })
    laser('PID 2048', 2.2, lift + H + 0.02, -1.0, 0.7, { ry: Math.PI / 2 })
    laser('D. INQUIRIES', 0, lift + 2.62, L / 2 + 0.02, 0.36, { face: 'wall', fg: '#d9dbde' })
    silk('U7  bash  2048', 0, 0.02, L / 2 + 2.0, 1.1)
    // window panes along the side: a lamp on in the office
    for (const z of [-2.6, 0.2]) b.box('window', W / 2 + 0.01, lift + 2.2, z, 0.04, 0.9, 1.4)
  })

  // --- the inductor warehouse and a SOT-23 kiosk
  b.at(34, ys, -66, 0, () => {
    b.addM('ferrite', G.rbox(9, 6.5, 9, 0.6), mat(0, 3.25, 0))
    b.box('copper', 0, 3.25, 4.52, 4, 4.2, 0.06)
    laser('4R7', 0, 6.52, 0, 2.2, { px: 110 })
    b.box('gold', -5.2, 0.03, 0, 2.2, 0.06, 7)
    b.box('gold', 5.2, 0.03, 0, 2.2, 0.06, 7)
    silk('L3', -6.8, 0.02, 5.4, 1.2)
  })
  // cron (PID 611): a SOT-223 with its big tab out back
  b.at(25, ys, -58, 0, () => {
    b.addM('epoxy', G.rbox(8.5, 2.9, 4.6, 0.2), mat(0, 0.4 + 1.45, 0))
    b.box('tin', 0, 0.35, -3.3, 4.2, 0.3, 2.2)
    b.box('gold', 0, 0.03, -3.6, 5.4, 0.06, 3.0)
    for (const x of [-2.6, 0, 2.6]) {
      b.box('tin', x, 0.9, 2.6, 0.7, 0.22, 0.7)
      b.box('tin', x, 0.5, 2.95, 0.7, 0.8, 0.2)
      b.box('tin', x, 0.11, 3.4, 0.7, 0.2, 1.0)
      b.box('gold', x, 0.03, 3.4, 1.2, 0.06, 1.6)
    }
    door(-2.6, 0.02, 2.3, 0, { w: 1.1, h: 2.3 })
    laser('cron', 1.2, 3.32, 0.1, 1.2, { px: 110 })
    laser('PID 611', 1.2, 3.32, 1.5, 0.5)
    for (const x of [0.2, 2.6]) b.box('window', x, 1.85, 2.31, 1.4, 0.8, 0.04)
    silk('U9  cron 611', 0, 0.02, 5.6, 0.95)
  })
  // sshd (PID 902): an RF shield can, perforated, a quiet office block
  b.at(-47, ys, -61, 0, () => {
    b.addM('nickelBrushed', G.rbox(12, 5.2, 10, 0.18), mat(0, 2.6, 0))
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) b.addM('hole', G.cyl(10), mat(-4.5 + i * 1.5, 5.21, -3 + j * 1.5, 0, 0, 0, 0.28, 0.02, 0.28))
    for (let i = 0; i < 5; i++) b.box('window', -4 + i * 2, 3.0, 5.01, 1.1, 1.3, 0.04)
    for (let i = 0; i < 5; i++) b.box('hole', -4 + i * 2, 1.4, 5.01, 1.1, 0.9, 0.04)
    door(5.2, 0.02, 5.0, 0, { w: 1.2, h: 2.3 })
    decal(b, 'decal', A.text('sshd  902', { px: 90, font: FONTS.laser, fg: '#4c5056', weight: 700 }), 0, 4.45, 5.02, 0.85, { face: 'wall' })
    silk('SH1  sshd 902', -2, 0.02, 7.2, 0.95)
  })
  // the card's underside: bottom-side parts hanging upside down, mirrored silk
  for (let i = 0; i < 70; i++) {
    const x = -74 + hash(i * 3.3 + 400) * 118
    const z = -84 + hash(i * 1.9 + 400) * 48
    const big = hash(i * 7.1 + 400) < 0.18
    if (big) b.addM('epoxy', G.rbox(5, 1.4, 4, 0.15), mat(x, YC - TC - 0.75, z))
    else b.addM(hash(i) < 0.5 ? 'ceramic' : 'epoxy', G.rbox(1.8, 0.6, 0.9, 0.05), mat(x, YC - TC - 0.32, z, hash(i * 3) < 0.5 ? 0 : 1.57))
  }

  // --- street furniture: through-hole LED street lamps, resistor benches, a sign
  const lamps = []
  function lamp(x, z, h = 5.4) {
    b.at(x, ys, z, 0, () => {
      for (const dx of [-0.32, 0.32]) {
        b.box('solder', dx, h / 2 - 0.4, 0, 0.14, h - 0.8, 0.14)
        b.addM('gold', G.cyl(16), mat(dx, 0.03, 0, 0, 0, 0, 0.36, 0.06, 0.36))
      }
      b.box('solder', 0.32, h - 1.0, 0, 0.14, 0.14, 0.14)
      b.addM('warmSoft', G.cyl(20), mat(0, h - 0.62, 0, 0, 0, 0, 0.66, 0.2, 0.66))
      b.addM('warm', G.cyl(20), mat(0, h - 0.1, 0, 0, 0, 0, 0.55, 0.9, 0.55))
      b.addM('warm', G.hemi, mat(0, h + 0.35, 0, 0, 0, 0, 0.55, 0.55, 0.55))
    })
    lamps.push([x, ys + h, z])
  }
  for (const x of [-52, -38, -1.5, 8, 26, 42]) lamp(x, -40.5)
  for (const x of [-46, -18, 22]) lamp(x, -51.5)
  function resistorBench(x, y, z, ry, code) {
    b.at(x, y, z, ry, () => {
      b.addM('ceramic', G.rbox(2.6, 0.62, 1.1, 0.06), mat(0, 0.36, 0))
      b.box('epoxy', 0, 0.66, 0, 1.7, 0.04, 1.06)
      for (const sx of [-1, 1]) {
        b.addM('solder', G.rbox(0.42, 0.68, 1.16, 0.08), mat(sx * 1.12, 0.36, 0))
        b.addM('solder', G.sphere, mat(sx * 1.5, 0.08, 0, 0, 0, 0, 0.42, 0.24, 0.6))
        b.box('gold', sx * 1.35, 0.03, 0, 0.9, 0.06, 1.4)
      }
      laser(code, 0, 0.69, 0, 0.34)
    })
  }
  resistorBench(-44, ys, -36.5, 0, '103')
  resistorBench(10, ys, -37, 0, '472')
  resistorBench(-4, ys, -52.5, 0, '0R0')
  silk('R12', -44, ys + 0.02, -34.6, 0.7)
  silk('R31', 10, ys + 0.02, -35.1, 0.7)
  // a test-point loop as the street sign post
  b.at(-48, ys, -42.5, 0.3, () => {
    b.addM('solder', new THREE.TorusGeometry(0.9, 0.09, 8, 24, Math.PI), mat(0, 3.0, 0))
    b.box('solder', -0.9, 1.5, 0, 0.18, 3.0, 0.18)
    b.box('solder', 0.9, 1.5, 0, 0.18, 3.0, 0.18)
    b.box('plastic', 0, 2.45, 0, 3.2, 0.9, 0.12)
    decal(b, 'decal', A.text('LOG ST', { px: 90, font: FONTS.silk, fg: SILK, bg: '#17171a' }), 0, 2.45, 0.07, 0.75, { face: 'wall' })
    decal(b, 'decal', A.text('LOG ST', { px: 90, font: FONTS.silk, fg: SILK, bg: '#17171a' }), 0, 2.45, -0.07, 0.75, { face: 'wall', ry: Math.PI })
    silk('TP4', 1.6, 0.02, 0.6, 0.6)
  })
  // small 0402 bollards along the edge walk
  for (let x = -74; x < 46; x += 3.2) {
    if (LIFTS.some((L) => Math.abs(L.x - x) < 3.6)) continue
    b.addM('ceramic', G.rbox(0.5, 0.55, 1.0, 0.05), mat(x, ys + 0.28, -33.2))
    b.box('solder', x, ys + 0.28, -33.2 + 0.5, 0.52, 0.56, 0.12)
    b.box('solder', x, ys + 0.28, -33.2 - 0.5, 0.52, 0.56, 0.12)
  }
  // card silk: the board's own name, fab marks
  silk('USER SPACE  ·  REV 2048', -60, ys + 0.02, -38.5, 1.3, { track: 0.12 })
  silk('KC-HEIGHTS', 20, ys + 0.02, -84, 1.2, { track: 0.12, ry: Math.PI })

  // ================================================================= THE BOUNDARY
  const cages = []
  for (const L of LIFTS) {
    const x = L.x
    // the plated half-hole in the card edge
    b.addM('goldDS', new THREE.CylinderGeometry(NOTCH, NOTCH, TC, 20, 1, true, Math.PI / 2, Math.PI), mat(x, YC - TC / 2, EDGE))
    b.addM('gold', new THREE.RingGeometry(NOTCH, NOTCH + 0.9, 20, 1, 0, Math.PI), mat(x, YC + 0.02, EDGE, 0, -Math.PI / 2))
    b.addM('gold', new THREE.RingGeometry(NOTCH, NOTCH + 0.9, 20, 1, Math.PI, Math.PI), mat(x, YC - TC - 0.02, EDGE, 0, Math.PI / 2))
    // rails: two long header pins from motherboard to the gate
    for (const dx of [-1.3, 1.3]) {
      b.blk('gold', x + dx, 0, EDGE + 0.2, 0.3, YC + 3.4, 0.3)
      b.blk('plastic', x + dx, 0, EDGE + 0.2, 0.9, 0.9, 0.9)
    }
    // the gate: a header housing as the lintel, number and name in silk
    b.box('plastic', x, YC + 3.6, EDGE + 0.2, 5.4, 1.6, 0.8)
    for (let i = 0; i < 8; i++) b.box('hole', x - 2.275 + i * 0.65, YC + 4.41, EDGE + 0.2, 0.3, 0.02, 0.3)
    const e = A.text(`${L.n}  ${L.name}`, { px: 120, font: FONTS.silk, fg: SILK })
    decal(b, 'decal', e, x, YC + 3.6, EDGE + 0.62, 1.15, { face: 'wall' })
    decal(b, 'decal', e, x, YC + 3.6, EDGE - 0.22, 1.15, { face: 'wall', ry: Math.PI })
    // privilege lamp: only the gate where privilege is really checked (kill)
    if (L.name === 'kill') {
      b.addM('red', G.hemi, mat(x - 2.25, YC + 4.4, EDGE + 0.2, 0, 0, 0, 0.32, 0.4, 0.32))
      b.addM('solder', G.cyl(16), mat(x - 2.25, YC + 4.42, EDGE + 0.2, 0, 0, 0, 0.42, 0.06, 0.42))
    }
    // the landing on the motherboard: a via pad
    b.addM('gold', new THREE.RingGeometry(1.5, 2.6, 28), mat(x, 0.025, EDGE + 0.2, 0, -Math.PI / 2))
    b.addM('hole', new THREE.CircleGeometry(1.5, 28), mat(x, 0.02, EDGE + 0.2, 0, -Math.PI / 2))
    silk(`${L.n} ${L.name}`, x, 0.02, EDGE + 4.2, 1.15)
    // silk on the card at the gate mouth
    silk(`SYS ${L.n}  ${L.name}`, x, YC + 0.02, EDGE - 3.4, 0.8)
    cages.push(L)
  }
  // the keep-out line on the motherboard under the edge
  for (let x = -76; x < 47; x += 2.2) b.box('silk', x, 0.03, -26.6, 1.3, 0.04, 0.28)
  for (let x = -76; x < 47; x += 1.4) b.box('silk', x, 0.03, -28.6, 1.7, 0.04, 0.18, Math.PI / 4)
  silk('KEEP OUT  ·  RING 0  ·  CROSS BY SYSCALL ONLY', -52, 0.03, -24.8, 1.25, { track: 0.1 })
  silk('USER  ▲', 40, 0.03, -29.6, 0.9)
  silk('KERNEL  ▼', 40, 0.03, -24.8, 0.9)

  // ================================================================= KERNEL
  // the sys_call_table: a long TSSOP every lift lands on
  b.at(4, 0, -21.5, 0, () => {
    const Lg = 76
    b.addM('epoxy', G.rbox(Lg, 1.3, 3.2, 0.15), mat(0, 0.35 + 0.65, 0))
    for (const s of [Math.PI / 2, -Math.PI / 2]) b.at(0, 0, 0, s, () => gullSide(1.6, 58, 1.3, 0.35, 0.5, { out: 1.1, legW: 0.42 }))
    laser('sys_call_table', -26, 1.67, 0, 1.25, { px: 100 })
    laser('0  1  2  …  62  …  257  …  334', 14, 1.67, 0, 0.9)
  })
  for (const L of LIFTS) trace(b, 'maskGT', [[L.x, EDGE + 2.4], [L.x, -24]], 0, 0.9)

  // --- VFS: the lidded BGA citadel, "/" etched in the lid
  const VX = -45
  const VZ = -6
  b.at(VX, 0, VZ, 0, () => {
    b.addM('substrate', G.rbox(26, 0.9, 26, 0.1), mat(0, 0.9 + 0.45, 0))
    // ball grid visible at the rim
    for (let i = 0; i < 25; i++)
      for (let r = 0; r < 2; r++) {
        const p = (i - 12) * 1.0
        const q = 12 - r * 1.0
        for (const [x, z] of [[p, q], [p, -q], [q, p], [-q, p]]) b.addM('solder', G.sphere, mat(x, 0.45, z, 0, 0, 0, 0.42, 0.45, 0.42))
      }
    b.addM('nickelBrushed', G.rbox(22, 3.0, 22, 0.8), mat(0, 1.8 + 1.5, 0))
    // decoupling caps on the substrate
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.addM('ceramic', G.rbox(0.7, 0.5, 1.2, 0.05), mat((i - 4) * 2.4, 2.05, s * 12.1))
    decal(b, 'decal', slashE('#15171b'), -3.5, 4.82, -1.5, 13, {})
    decal(b, 'decal', A.text('VFS', { px: 160, font: FONTS.laser, fg: '#15171b', weight: 800 }), 4.5, 4.82, 3.5, 3.2, {})
    decal(b, 'decal', A.text('PATH RESOLVER  ·  U1  ·  ROOT', { px: 70, font: FONTS.laser, fg: '#2a2d33', weight: 600 }), 0, 4.82, 8.6, 0.85, {})
    silk('U1  VFS', -10, 0.02, 15.6, 1.5)
    b.addM('silk', G.box, mat(0, 0.02, 14.3, 0, 0, 0, 28, 0.03, 0.2))
    b.addM('silk', G.box, mat(0, 0.02, -14.3, 0, 0, 0, 28, 0.03, 0.2))
    b.addM('silk', G.box, mat(14.3, 0.02, 0, 0, 0, 0, 0.2, 0.03, 28.6))
    b.addM('silk', G.box, mat(-14.3, 0.02, 0, 0, 0, 0, 0.2, 0.03, 28.6))
  })
  // the root, in silk on the board where the tree starts
  decal(b, 'decal', slashE(SILK), -30.5, 0.02, 14, 5.5, { w: 7 })
  silk('ROOT', -27.2, 0.02, 18.6, 1.0, { track: 0.2 })
  // the directory tree: the BGA's fanout, path segments in silk along it
  const fan = [
    { pts: [[-37, 7], [-37, 12], [-36, 13], [-36, 21]], name: '/proc' },
    { pts: [[-32, 2], [-24, 2], [-14, 12], [-9, 12]], name: '/var/log' },
    { pts: [[-32, -2], [-22, -2], [-18, -6], [-8.5, -6]], name: '/var' },
    { pts: [[-32, -10], [-26, -10], [-22, -14], [-9, -14]], name: '/home' },
    { pts: [[-40, -19], [-40, -21.5], [-30, -21.5]], name: '' },
  ]
  for (const f of fan) {
    for (const d of [-0.9, 0, 0.9]) trace(b, 'maskGT', offsetLine(f.pts, d), 0, 0.42)
    if (f.name) {
      const [a, c] = [f.pts[f.pts.length - 2], f.pts[f.pts.length - 1]]
      silk(f.name, (a[0] + c[0]) / 2, 0.02, (a[1] + c[1]) / 2 - 1.8, 1.0, { ry: -Math.atan2(c[1] - a[1], c[0] - a[0]) })
    }
  }
  // PCIe to the M.2 slot: four differential pairs
  const pcie = [[-48, 7], [-48, 38], [-40, 46], [-16, 46], [-16, 55]]
  for (let p = 0; p < 4; p++) for (const d of [-0.32, 0.32]) trace(b, 'maskGT', offsetLine(pcie, (p - 1.5) * 1.8 + d), 0, 0.36)
  silk('PCIe x4', -33, 0.02, 49.8, 1.0)
  // eth0 interrupt line into the kernel
  const irqLine = [[0, 70], [0, 40], [-2, 34], [-12, 34], [-25, 21], [-25, 5], [-31.8, 5]]
  trace(b, 'maskGT', irqLine, 0, 0.6)
  silk('IRQ 42', -1.8, 0.02, 52, 0.9, { ry: Math.PI / 2 })

  // --- the Inode Yard: SOIC-8 houses
  const COLS = [-4, 10, 24, 38]
  const ROWS = [-11, 3, 17]
  const INOS = [
    ['1835006', 1], ['1835007', 2], ['1835011', 1], ['1835012', 1],
    ['1835014', 1], ['2883614', 1], ['1835018', 3], ['1835019', 1],
    ['1835021', 0], ['1835022', 1], ['1835030', 1], ['1835031', 2],
  ]
  const DEL = { x: COLS[0], z: ROWS[2] }
  let k = 0
  for (const z of ROWS)
    for (const x of COLS) {
      const [ino, links] = INOS[k++]
      const del = links === 0
      b.at(x, 0, z, 0, () => {
        const W = 5
        const L = 7
        const H = 3.1
        const lift = 0.4
        b.addM('epoxy', G.rbox(W, H, L, 0.22), mat(0, lift + H / 2, 0))
        for (const s of [0, Math.PI]) b.at(0, 0, 0, s, () => gullSide(W / 2, 4, 1.6, lift, H * 0.42, { legW: 0.5, out: 1.3, flux: true }))
        b.addM('epoxyMid', G.cyl(16), mat(-1.6, lift + H + 0.005, 2.6, 0, 0, 0, 0.45, 0.02, 0.45))
        door(0, 0.02, L / 2, 0, { w: 1.1, h: 2.3, lamp: !del })
        laser(ino, 0, lift + H + 0.02, -0.2, 1.25, { ry: Math.PI / 2, fg: '#b9bbbf' })
        laser('INODE', 0, lift + H + 0.02, -2.6, 0.55, { ry: Math.PI / 2 })
        // the silk plate in front: inode and links
        const plate = A.text(`${ino}   links ${links}`, { px: 80, font: FONTS.silk, fg: del ? '#ff3348' : SILK })
        decal(b, del ? 'decalGlow' : 'decal', plate, 0, 0.02, L / 2 + 2.3, 1.25)
        // courtyard outline
        for (const [cx, cz, w, d] of [[0, -L / 2 - 1.0, W + 4.6, 0.14], [0, L / 2 + 1.0, W + 4.6, 0.14], [-W / 2 - 2.3, 0, 0.14, L + 2.0], [W / 2 + 2.3, 0, 0.14, L + 2.0]])
          b.box(del ? 'redSoft' : 'silk', cx, 0.025, cz, w, 0.03, d)
        if (del) {
          // DNP: crossed out in red, reject dot on the roof, a red LED at the door
          const diag = Math.hypot(W + 4.6, L + 2.0)
          const ang = Math.atan2(L + 2.0, W + 4.6)
          b.box('redSoft', 0, 0.03, 0, diag, 0.03, 0.16, ang)
          b.box('redSoft', 0, 0.03, 0, diag, 0.03, 0.16, -ang)
          decal(b, 'decalGlow', A.text('DNP', { px: 120, font: FONTS.silk, fg: '#ff3348' }), W / 2 + 1.6, 0.03, -L / 2 + 0.6, 1.3, { ry: Math.PI / 2 })
          b.addM('red', G.cyl(28), mat(1.7, lift + H + 0.03, 2.4, 0, 0, 0, 0.7, 0.05, 0.7))
          b.box('red', 0, lift + 2.85, L / 2 + 0.12, 0.5, 0.24, 0.24)
          laser('gabby.log.1', 1.9, lift + H + 0.02, -0.4, 0.62, { ry: Math.PI / 2, fg: '#c7c9cc' })
        }
      })
    }
  silk('INODE YARD  ·  /dev/nvme0n1p2', 17, 0.02, 25.6, 1.2, { track: 0.1 })

  // --- /proc: a female header block, one hole per PID
  const PIDS = ['1', '2', '17', '88', '311', '402', '777', '903', '1024', '1144', '1203', '1312', '1438', '1701', '1800', '1902', '2048', '2213']
  b.at(-39, 0, 24, 0.25, () => {
    const C = 6
    const R = 3
    const P = 1.5
    const Wd = C * P + 1
    const Ht = R * P + 1.6
    b.blk('plastic', 0, 0.9, 0, Wd, Ht, 2.2)
    b.blk('epoxyMid', 0, 0, 0, Wd + 0.6, 0.9, 2.8)
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++) {
        const i = r * C + c
        const x = (c - (C - 1) / 2) * P
        const y = 0.9 + 0.8 + (R - 1 - r) * P + 0.55
        const hot = PIDS[i] === '1312'
        b.box(hot ? 'window' : 'hole', x, y, 1.11, 0.62, 0.62, 0.02)
        laser(PIDS[i], x, y - 0.6, 1.12, 0.46, { face: 'wall', fg: hot ? '#ffe2a8' : '#d8d9db' })
      }
    // the kiosk counter and the sign over it
    b.blk('cream', 0, 0, 2.3, Wd, 1.0, 1.2)
    b.box('gold', 0, 1.02, 2.3, Wd + 0.1, 0.06, 1.3)
    for (const sx of [-1, 1]) b.blk('solder', sx * (Wd / 2 - 0.2), 0.9 + Ht, 0, 0.16, 1.6, 0.16)
    b.box('plastic', 0, 0.9 + Ht + 1.9, 0, Wd, 1.1, 0.4)
    decal(b, 'decal', A.text('/proc  ·  ONE HOLE PER PID', { px: 80, font: FONTS.silk, fg: SILK }), 0, 0.9 + Ht + 1.9, 0.21, 0.72, { face: 'wall' })
    silk('J5  /proc', 0, 0.02, 4.0, 1.0)
  })

  // --- the dmesg billboard: a 20x4 character LCD module on pin legs
  const lcdRows = ['DMESG  RING BUFFER   ', '[51840.426295]      ', 'NVME0N1P2: 31G USED ', 'DU FINDS 0.4G  ?    ']
  const lcdTex = lcdCanvas(lcdRows, 20)
  const tickerText = '   [51840.426295] EXT4-FS NVME0N1P2: NO SPACE LEFT  ·  INODE 1835021 LINKS 0, HELD OPEN BY PID 1312 FD 3  ·  WRITE() = -28 ENOSPC  '
  const tickTex = lcdCanvas([tickerText], tickerText.length)
  tickTex.wrapS = THREE.RepeatWrapping
  const billboard = new THREE.Group()
  {
    const g = new Build()
    g.blk('maskGT', 0, 4.0, 0, 26, 11, 0.9)
    g.box('lcdBezel', 0, 4.0 + 5.8, 0.6, 23.5, 7.6, 0.5)
    g.box('dark', 0, 4.0 + 5.8, 0.86, 22.2, 6.4, 0.05)
    for (const x of [-11.5, 11.5]) {
      g.blk('gold', x, 0, -0.1, 0.35, 4.2, 0.35)
      g.blk('plastic', x, 0, -0.1, 1, 1, 1)
    }
    for (let i = 0; i < 16; i++) g.blk('gold', -9 + i * 0.9, 4.0 + 0.2, 0.5, 0.25, 0.7, 0.25)
    const se = A.text('LCD1  HD44780  20x4', { px: 70, font: FONTS.silk, fg: SILK })
    decal(g, 'decal', se, -6, 4.8, 0.47, 0.6, { face: 'wall' })
    for (const m of g.meshes(M)) billboard.add(m)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 5.9), new THREE.MeshBasicMaterial({ map: lcdTex, color: lin(1.5, 1.5, 1.5) }))
    screen.position.set(0, 4.0 + 5.8, 0.9)
    billboard.add(screen)
    billboard.position.set(62, 0, -14)
    billboard.rotation.y = -0.55
    root.add(billboard)
  }

  // --- the Signal Post: a carrier-tape reel on its feeder
  b.at(-68, 0, 26, 0.6, () => {
    b.blk('nickelBrushed', 0, 0, 0, 3.2, 3.0, 12)
    b.blk('epoxyMid', 0, 3.0, -2, 2.6, 0.6, 8)
    for (const dx of [-0.9, 0.9]) b.addM('plastic', G.cyl(48), mat(dx, 9.4, -2, 0, 0, Math.PI / 2, 6.2, 0.25, 6.2))
    b.addM('plastic', G.cyl(24), mat(0, 9.4, -2, 0, 0, Math.PI / 2, 1.6, 2.0, 1.6))
    b.addM('epoxy', G.cyl(48), mat(0, 9.4, -2, 0, 0, Math.PI / 2, 4.6, 1.6, 4.6))
    b.box('epoxy', 0, 3.4, 4.5, 1.4, 0.12, 5)
    decal(b, 'decal', A.text('SIGNAL POST', { px: 90, font: FONTS.silk, fg: SILK }), 1.62, 1.6, 0, 0.9, { face: 'wall', ry: Math.PI / 2 })
    silk('FDR1  SIG', 0, 0.02, 7.5, 1.0)
  })

  // ================================================================= HARDWARE
  // the M.2 slot and the nvme0 card docked in it, screwed down at its stern
  b.at(-15, 0, 63, 0, () => {
    b.blk('plastic', 0, 0, 0, 4.2, 3.4, 16)
    b.box('dark', -2.12, 2.1, 0, 0.1, 0.9, 14.2)
    for (let i = 0; i < 26; i++) b.box('gold', 2.6, 0.03, (i - 12.5) * 0.55, 1.4, 0.06, 0.3)
    silk('J2  M.2  KEY M', 4.4, 0.02, -9.4, 0.9)
  })
  const ssdY = 2.2
  b.at(-43, ssdY, 63, 0, () => {
    const Lx = 52
    const Wz = 14.4
    // card with a notch at the screw end
    const sh = new THREE.Shape()
    sh.moveTo(-Lx / 2, -Wz / 2)
    sh.lineTo(Lx / 2, -Wz / 2)
    sh.lineTo(Lx / 2, Wz / 2)
    sh.lineTo(-Lx / 2, Wz / 2)
    sh.lineTo(-Lx / 2, 1.2)
    sh.absarc(-Lx / 2, 0, 1.2, Math.PI / 2, -Math.PI / 2, true)
    sh.closePath()
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false, curveSegments: 12 })
    sg.rotateX(-Math.PI / 2)
    b.addM('maskK', sg, mat(0, 0, 0))
    // gold fingers into the slot
    for (let i = 0; i < 22; i++) b.box('gold', Lx / 2 - 1.0, 1.02, (i - 10.5) * 0.6, 2.0, 0.04, 0.38)
    // controller, two NAND packages, the DRAM
    b.addM('epoxy', G.rbox(8.5, 1.2, 8.5, 0.15), mat(17, 1.6, 0))
    laser('NVMe CTRL', 17, 2.22, 0, 0.85)
    for (const x of [3, -12]) {
      b.addM('epoxy', G.rbox(11, 1.3, 12, 0.15), mat(x, 1.65, 0))
      laser('NAND  3D TLC', x, 2.32, 1.2, 0.9)
      laser('256G', x, 2.32, -1.3, 1.3)
    }
    b.addM('epoxy', G.rbox(5, 1.0, 7, 0.12), mat(-22, 1.5, 0))
    // the label sticker on top: a white flag on the ship
    const lab = A.draw(900, 260, (g, W, H) => {
      g.fillStyle = '#f3f1ea'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#16181c'
      g.font = `700 130px ${FONTS.laser}`
      g.textBaseline = 'middle'
      g.fillText('nvme0', 34, 100)
      g.font = `600 54px ${FONTS.laser}`
      g.fillText('512G  ·  PCIe 4.0 x4  ·  n1p2: 31G', 36, 205)
      for (let i = 0; i < 40; i++) g.fillRect(560 + i * 8, 50 + (i % 3) * 4, 3 + (i % 4), 70)
    })
    // the finned heatsink over the flash: the ship's superstructure
    b.addM('anod', G.rbox(40, 0.9, 13.4, 0.2), mat(-2, 2.75, 0))
    for (let i = 0; i < 10; i++) {
      const z = -6.2 + i * 1.38
      if (Math.abs(z) < 2.4) continue
      const h = 4.2 - Math.abs(z) * 0.12
      b.box('anod', -2, 3.2 + h / 2, z, 40, h, 0.5)
      b.box('alu', -2, 3.2 + h + 0.03, z, 40, 0.06, 0.52)
    }
    b.addM('anod', G.rbox(40, 4.9, 4.4, 0.3), mat(-2, 3.2 + 2.45, 0))
    decal(b, 'decal', A.text('nvme0', { px: 150, font: FONTS.laser, fg: '#1d2128', weight: 700 }), -8, 8.12, 0, 2.8)
    decal(b, 'decal', A.text('512G · PCIe x4 · n1p2  31G USED', { px: 80, font: FONTS.laser, fg: '#2a3038', weight: 600 }), 9.5, 8.12, 0, 1.1)
    decal(b, 'decal', lab, -28.5, 2.0, -4.6, 3.0, { w: 10.4, ry: Math.PI / 2 })
    // the ship's nameboard across the fin ends
    b.box('cream', -8, 5.6, 6.62, 16, 2.6, 0.12)
    decal(b, 'decal', A.text('nvme0  ·  512G', { px: 110, font: FONTS.laser, fg: '#16181c', weight: 800 }), -8, 5.6, 6.7, 1.7, { face: 'wall' })
    // activity LED
    b.box('green', 23.5, 1.25, 6, 0.6, 0.3, 0.4)
    silk('ACT', 21.5, 1.02, 6.1, 0.5)
  })
  // the standoff and screw at the stern
  b.addM('brass', G.cyl(6), mat(-69, 0.8, 63, 0, 0, 0, 1.2, 1.6, 1.2))
  b.addM('nickel', G.cyl(24), mat(-69, ssdY + 1.4, 63, 0, 0, 0, 1.9, 0.8, 1.9))
  b.box('dark', -69, ssdY + 1.82, 63, 2.6, 0.1, 0.35, 0.4)
  b.box('dark', -69, ssdY + 1.82, 63, 2.6, 0.1, 0.35, 0.4 + Math.PI / 2)
  silk('nvme0', -43, 0.02, 73.6, 2.0, { track: 0.1 })

  // eth0: the RJ45 jack at the board edge, two LEDs at its mouth
  b.at(0, 0, 82.5, 0, () => {
    b.addM('nickel', G.rbox(16, 13.5, 20, 0.3), mat(0, 6.75, 0))
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.box('nickelBrushed', sx * 8.02, 3 + i * 2.6, -1, 0.1, 0.5, 15)
    for (const sx of [-1, 1]) b.box('tin', sx * 8.1, 0.6, 6, 0.3, 1.2, 1.4)
    b.box('plastic', 0, 5.2, 10.05, 12.4, 9.8, 0.3)
    b.box('dark', 0, 4.6, 10.22, 9.6, 7.2, 0.06)
    b.box('dark', 0, 8.7, 10.22, 3.0, 1.4, 0.06)
    for (let i = 0; i < 8; i++) b.box('gold', (i - 3.5) * 1.05, 7.2, 10.27, 0.34, 1.6, 0.05)
    for (const sx of [-1, 1]) b.box('nickelBrushed', sx * 7.0, 3.5, 10.2, 1.2, 4.0, 0.08)
    b.box('nickelBrushed', 0, 12.9, 10.2, 10, 0.5, 0.08)
    b.box('green', -4.6, 10.9, 10.25, 1.6, 1.0, 0.1)
    b.box('amber', 4.6, 10.9, 10.25, 1.6, 1.0, 0.1)
    for (let i = 0; i < 5; i++) b.box('nickelBrushed', -4 + i * 2, 13.52, -2, 1.0, 0.04, 10)
    laser('eth0', 0, 13.55, 5.5, 2.0, { px: 110, fg: '#6e7277' })
    b.box('cream', 0, 12.1, 10.12, 5.4, 1.4, 0.1)
    decal(b, 'decal', A.text('eth0', { px: 110, font: FONTS.laser, fg: '#16181c', weight: 800 }), 0, 12.1, 10.2, 1.05, { face: 'wall' })
    silk('J1  eth0', -9.8, 0.02, -4, 1.2, { ry: Math.PI / 2 })
  })
  // Y1: the crystal can, the hardware's own clock
  b.at(18, 0, 52, 0.2, () => {
    const sh = new THREE.Shape()
    sh.absarc(-3.2, 0, 2.3, Math.PI / 2, (3 * Math.PI) / 2, false)
    sh.lineTo(3.2, -2.3)
    sh.absarc(3.2, 0, 2.3, -Math.PI / 2, Math.PI / 2, false)
    sh.closePath()
    const g = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3, curveSegments: 16 })
    g.rotateX(-Math.PI / 2)
    b.addM('nickel', g, mat(0, 0.3, 0))
    b.blk('nickelBrushed', 0, 0, 0, 12.4, 0.35, 5.4)
    laser('24.000', 0, 4.82, 0.4, 1.3, { fg: '#686c72', px: 100 })
    laser('Y1', -3.6, 4.82, 0.5, 0.8, { fg: '#686c72' })
    silk('Y1  24 MHz', 0, 0.02, 4.4, 0.9)
  })
  // BAT1: the coin cell, the one thing that remembers the time with the power off
  b.at(37, 0, 79, 0, () => {
    b.blk('plastic', 0, 0, 0, 22, 1.6, 22)
    b.addM('nickel', G.cyl(64), mat(0, 1.6 + 1.6, 0, 0, 0, 0, 10, 3.2, 10))
    b.addM('nickelBrushed', G.cyl(64), mat(0, 4.82, 0, 0, 0, 0, 9.3, 0.04, 9.3))
    b.box('nickelBrushed', 0, 5.2, -6, 2.5, 0.35, 9)
    laser('+', -4.5, 4.86, 2.5, 3, { fg: '#6a6e74', px: 140 })
    laser('CR2032  3V', 1.5, 4.86, 3.2, 1.3, { fg: '#6a6e74' })
    silk('BAT1', -9, 0.02, 12.2, 1.2)
  })
  // the patch lead in eth0: a clear plug in the jack, its cable a hawser off the quay into the dark
  {
    const ez = 82.5 + 10.1
    b.box('plug', 0, 4.6, ez + 3.4, 9.0, 6.4, 7.0)
    b.box('plug', 0, 8.3, ez + 2.4, 3.0, 1.2, 4.2)
    for (let i = 0; i < 8; i++) b.box('gold', (i - 3.5) * 1.0, 7.3, ez + 2.2, 0.3, 0.5, 3.6)
    b.addM('cable', G.rbox(9.6, 7.0, 5.0, 1.2), mat(0, 4.6, ez + 9.2))
    const cc = new THREE.CatmullRomCurve3([[0, 4.6, ez + 9], [0, 4.2, ez + 13], [-1, 1.0, ez + 16.5], [-5, -0.85, ez + 16], [-18, -0.85, ez + 9], [-40, -0.85, ez + 6], [-72, -0.85, ez + 9], [-120, -0.85, ez + 26], [-320, -0.85, ez + 80]].map((p) => new THREE.Vector3(...p)))
    b.addM('cable', new THREE.TubeGeometry(cc, 140, 1.6, 16, false), new THREE.Matrix4())
  }
  // the quay: edge plating along the board's front, and plated mounting holes
  b.box('gold', 0, 0.05, BZ - 0.6, 178, 0.1, 1.2)
  b.box('gold', 0, -1.2, BZ + 0.03, 180, 2.3, 0.06)
  for (let x = -88; x < 89; x += 4) b.box('epoxyMid', x, 0.11, BZ - 0.6, 0.25, 0.04, 1.0)
  // bollards on the quay: plated test pins
  for (const x of [-80, -64, -26, 20, 56, 72]) {
    b.addM('gold', G.cyl(16), mat(x, 0.9, BZ - 1.0, 0, 0, 0, 0.45, 1.8, 0.45))
    b.addM('solder', G.sphere, mat(x, 1.85, BZ - 1.0, 0, 0, 0, 0.6, 0.4, 0.6))
    b.addM('gold', new THREE.RingGeometry(0.45, 1.0, 20), mat(x, 0.11, BZ - 1.0, 0, -Math.PI / 2))
  }
  for (const [x, z] of [[-84, 85], [84, 85], [-84, -86], [84, -86]]) {
    b.addM('gold', new THREE.RingGeometry(3.2, 5.6, 40), mat(x, 0.03, z, 0, -Math.PI / 2))
    b.addM('hole', new THREE.CircleGeometry(3.2, 32), mat(x, 0.025, z, 0, -Math.PI / 2))
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      b.addM('hole', new THREE.CircleGeometry(0.35, 10), mat(x + Math.cos(a) * 4.4, 0.04, z + Math.sin(a) * 4.4, 0, -Math.PI / 2))
    }
  }
  silk('KERNEL CITY  MAINBOARD  REV 6.12', -84, 0.02, 40, 1.8, { track: 0.15, ry: Math.PI / 2 })
  silk('HARBOUR  ·  EDGE CONNECTORS', -44, 0.02, 85.5, 1.6, { track: 0.2 })

  // ================================================================= STORY PROPS (character scale, by the write gate)
  // errno tickets: QC reject slips the write lift keeps handing back
  const ticket = A.draw(600, 400, (g, W, H) => {
    g.fillStyle = '#f4f0e6'
    g.fillRect(0, 0, W, H)
    g.strokeStyle = '#e0203a'
    g.lineWidth = 26
    g.strokeRect(13, 13, W - 26, H - 26)
    g.fillStyle = '#e0203a'
    g.font = `700 50px ${FONTS.paper}`
    g.fillText('REJECT  ·  ERRNO', 48, 92)
    g.font = `800 150px ${FONTS.laser}`
    g.fillText('-28', 44, 250)
    g.fillStyle = '#1a1a1a'
    g.font = `800 82px ${FONTS.laser}`
    g.fillText('ENOSPC', 290, 240)
    g.font = `600 34px ${FONTS.paper}`
    g.fillText('write(3, …) no space left on device', 48, 330)
  })
  const tickets = [[-20.9, -46.6, Math.PI + 0.75], [-17.4, -46.9, Math.PI + 0.2], [-15.2, -44.2, Math.PI + 1.1], [-22.1, -45.4, Math.PI + 0.4], [-15.4, -47.2, Math.PI - 0.1], [-26.2, -35.6, 0.3], [-25.0, -36.4, -0.5]]
  for (const [x, z, r] of tickets) decal(b, 'paperDecal', ticket, x, YC + 0.15 + hash(x) * 0.02, z, 0.62, { ry: r })
  // and one pinned to the gate post
  decal(b, 'paperDecal', ticket, -28 - 1.3, YC + 1.7, EDGE, 0.8, { face: 'wall', ry: Math.PI })
  for (const [x0, x1] of [[-31.5, -10.5]]) {
    b.box('silk', (x0 + x1) / 2, YC + 0.02, -42.3, x1 - x0, 0.03, 0.18)
    b.box('silk', x0, YC + 0.02, -37.6, 0.18, 0.03, 9.4)
    b.box('silk', x1, YC + 0.02, -37.6, 0.18, 0.03, 9.4)
  }
  silk('J3  SYSCALL PLATFORM', -21, YC + 0.02, -43.4, 0.75, { ry: Math.PI })
  for (const [x, z] of [[-30, -41], [-12, -41], [-30.4, -38.8], [-11.6, -38.8]]) {
    b.addM('gold', new THREE.RingGeometry(0.3, 0.62, 16), mat(x, YC + 0.02, z, 0, -Math.PI / 2))
    b.addM('hole', new THREE.CircleGeometry(0.3, 12), mat(x, YC + 0.015, z, 0, -Math.PI / 2))
  }
  // the clue, printed: readlink on /proc/1312/fd/3, dropped at Dee's feet
  const slip = A.draw(900, 260, (g, W, H) => {
    g.fillStyle = '#f2eee2'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#d8d2c0'
    for (let x = 0; x < W; x += 30) g.fillRect(x, 0, 14, 10)
    g.fillStyle = '#5a5e66'
    g.font = `600 44px ${FONTS.mono}`
    g.fillText('$ readlink /proc/1312/fd/3', 36, 86)
    g.fillStyle = '#16181c'
    g.font = `700 52px ${FONTS.mono}`
    g.fillText('/var/log/gabby.log', 36, 176)
    g.fillStyle = '#e0203a'
    g.fillText('(deleted)', 36 + g.measureText('/var/log/gabby.log ').width, 176)
    g.strokeStyle = '#e0203a'
    g.lineWidth = 6
    g.beginPath()
    g.ellipse(36 + g.measureText('/var/log/gabby.log ').width + 135, 172, 160, 48, -0.04, 0, Math.PI * 2)
    g.stroke()
  })
  decal(b, 'paperDecal', slip, -17.3, YC + 0.15, -45.7, 0.66, { ry: Math.PI + 0.42 })
  // the disk gauge on its post: LED bar graph and a red seven-segment
  const GA = { x: -21.8, z: -42.6, ry: 3.06 }
  const GH = 1.3
  b.at(GA.x, YC, GA.z, GA.ry, () => {
    b.blk('plastic', 0, 0, 0, 0.5, GH, 0.5)
    b.blk('epoxy', 0, GH, 0, 1.6, 1.0, 0.55)
    for (let i = 0; i < 10; i++) b.box(i < 9 ? 'amber' : 'red', -0.65 + i * 0.145, GH + 0.35, 0.29, 0.1, 0.42, 0.04)
    b.blk('epoxy', 0, GH + 1.0, 0, 1.6, 0.75, 0.55)
    b.box('plastic', 0, GH, 0, 1.8, 0.06, 0.7)
    decal(b, 'decal', A.text('nvme0n1p2  ·  df /', { px: 60, font: FONTS.silk, fg: SILK }), 0, GH + 0.14, 0.28, 0.16, { face: 'wall' })
    // its back: the part's own silk, so the post isn't a blank slab from the street
    decal(b, 'decal', A.text('U13  DISK  df', { px: 70, font: FONTS.silk, fg: SILK }), 0, GH + 0.5, -0.29, 0.3, { face: 'wall', ry: Math.PI })
  })
  const segTex = sevenSeg('100%')
  const seg = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.55), new THREE.MeshBasicMaterial({ map: segTex, color: lin(3, 3, 3) }))
  {
    const p = new THREE.Vector3(0, YC + GH + 1.375, 0.285).applyAxisAngle(new THREE.Vector3(0, 1, 0), GA.ry)
    seg.position.set(GA.x + p.x, p.y, GA.z + p.z)
    seg.rotation.y = GA.ry
    root.add(seg)
  }
  // a small dmesg LCD on the station, scrolling the same line as the billboard
  const tick2 = tickTex.clone()
  tick2.wrapS = THREE.RepeatWrapping
  tick2.needsUpdate = true
  const COLS_SMALL = 16
  const LC = { x: -12.5, z: -51.0, ry: 0.3 }
  b.at(LC.x, YC, LC.z, LC.ry, () => {
    b.blk('maskGT', 0, 1.2, 0, 4.7, 1.2, 0.2)
    b.box('lcdBezel', 0, 1.8, 0.14, 4.35, 0.82, 0.1)
    for (const dx of [-2.1, 2.1]) b.blk('gold', dx, 0, -0.02, 0.12, 1.2, 0.12)
  })
  const smallLcd = new THREE.Mesh(new THREE.PlaneGeometry(4.05, 0.56), new THREE.MeshBasicMaterial({ map: tick2, color: lin(1.4, 1.4, 1.4) }))
  {
    const p = new THREE.Vector3(0, 1.8, 0.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), LC.ry)
    smallLcd.position.set(LC.x + p.x, YC + p.y, LC.z + p.z)
    smallLcd.rotation.y = LC.ry
    root.add(smallLcd)
  }
  // the SIGHUP telegram: a slip of carrier tape, curled, at the kill gate
  const tele = A.draw(1400, 300, (g, W, H) => {
    g.fillStyle = 'rgba(18,18,22,0.96)'
    g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(0,0,0,0)'
    g.globalCompositeOperation = 'destination-out'
    for (let x = 30; x < W; x += 60) {
      g.beginPath()
      g.arc(x, 34, 14, 0, Math.PI * 2)
      g.fill()
    }
    g.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 4; i++) {
      const x = 40 + i * 340
      g.fillStyle = '#26262c'
      g.fillRect(x, 70, 300, 210)
      g.fillStyle = '#f2ede0'
      g.fillRect(x + 16, 86, 268, 178)
      g.fillStyle = '#16161a'
      g.font = `800 66px ${FONTS.laser}`
      g.fillText(['SIGHUP', '→ 1312', 'FROM 2048', 'kill(1312,1)'][i], x + 28, 170, 248)
      g.font = `600 30px ${FONTS.paper}`
      g.fillText(['SIGNAL 1', 'gabbyd', 'bash · Dee', 'syscall 62'][i], x + 30, 232)
    }
  })
  {
    const g = new THREE.PlaneGeometry(4.6, 1.0, 40, 1)
    const uv = g.attributes.uv
    const pos = g.attributes.position
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, tele.u0 + uv.getX(i) * (tele.u1 - tele.u0), tele.v0 + uv.getY(i) * (tele.v1 - tele.v0))
      const x = pos.getX(i)
      const u = (x + 2.3) / 4.6
      // a loose curl at one end
      const a = Math.max(0, u - 0.62) * 7.5
      pos.setXYZ(i, x - (a > 0 ? Math.sin(a) * 0 : 0), pos.getY(i), a > 0 ? (1 - Math.cos(a)) * 0.5 : 0)
    }
    g.computeVertexNormals()
    b.addM('paperDecal', g, mat(-19.9, YC + 0.16, -45.9, Math.PI + 0.85, -Math.PI / 2))
  }
  M.paperDecal = new THREE.MeshStandardMaterial({ map: A.tex, transparent: true, alphaTest: 0.05, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })

  // ================================================================= filler: the rest of the board
  const AVOID = [
    [-80, 50, -90, -30], // under/at the card (handled separately)
    [-60, -29, -21, 9], [-34, 46, -26, 28], [-4, 8, 30, 68], [-46, -30, 18, 33], [-80, -58, 16, 38],
    [-72, -10, 52, 74], [-10, 12, 64, 95], [22, 52, 64, 92], [8, 28, 46, 58], [48, 76, -30, 2], [-88, -80, 0, 80],
    [-52, -42, 6, 48], [-20, 40, 30, 36], [-30, -10, 44, 52], [-90, 90, 82, 95],
  ]
  const inAvoid = (x, z, m = 1.5) => AVOID.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m)
  let placed = 0
  const REF = ['R', 'C', 'C', 'R', 'Q', 'U', 'D', 'L']
  for (let i = 0; i < 2600 && placed < 240; i++) {
    const x = -86 + hash(i * 3.1) * 172
    const z = -89 + hash(i * 7.7 + 1) * 176
    if (inAvoid(x, z)) continue
    placed++
    const t = hash(i * 1.3 + 9)
    const ry = hash(i * 5.1) < 0.5 ? 0 : Math.PI / 2
    b.at(x, 0, z, ry, () => {
      if (t < 0.45) {
        // 0603 resistor / cap
        const cap = t < 0.22
        b.addM(cap ? 'ceramic' : 'epoxy', G.rbox(1.8, 0.6, 0.9, 0.05), mat(0, 0.32, 0))
        for (const s of [-1, 1]) {
          b.box('solder', s * 0.95, 0.32, 0, 0.32, 0.62, 0.94)
          b.box('gold', s * 1.1, 0.03, 0, 0.8, 0.06, 1.1)
        }
      } else if (t < 0.7) {
        b.addM('epoxy', G.rbox(3, 1.1, 1.6, 0.1), mat(0, 0.75, 0))
        for (const [lx, lz] of [[-0.95, 1.05], [0.95, 1.05], [0, -1.05]]) {
          b.box('solder', lx, 0.2, lz, 0.42, 0.18, 0.7)
          b.box('gold', lx, 0.03, lz, 0.8, 0.06, 1.0)
        }
      } else if (t < 0.85) {
        b.addM('epoxy', G.rbox(5, 1.6, 4, 0.15), mat(0, 0.35 + 0.8, 0))
        for (const s of [0, Math.PI]) b.at(0, 0, 0, s, () => gullSide(2, 4, 1.27, 0.35, 0.6, { out: 1.0, legW: 0.4 }))
      } else if (t < 0.93) {
        // a via cluster
        for (let v = 0; v < 4; v++) {
          b.addM('gold', new THREE.RingGeometry(0.35, 0.75, 16), mat((v % 2) * 1.8, 0.02, Math.floor(v / 2) * 1.8, 0, -Math.PI / 2))
          b.addM('hole', new THREE.CircleGeometry(0.35, 12), mat((v % 2) * 1.8, 0.015, Math.floor(v / 2) * 1.8, 0, -Math.PI / 2))
        }
      } else {
        b.addM('ferrite', G.rbox(4, 2.6, 4, 0.3), mat(0, 1.3, 0))
      }
    })
    if (hash(i * 2.9) < 0.45) silk(`${REF[Math.floor(hash(i * 4.4) * REF.length)]}${Math.floor(1 + hash(i * 6.6) * 140)}`, x + 2.2, 0.02, z + 1.6, 0.8)
  }
  // filler traces: buses across the open board
  for (let i = 0; i < 26; i++) {
    const x0 = -86 + hash(i * 9.1) * 172
    const z0 = -88 + hash(i * 3.3) * 176
    if (inAvoid(x0, z0, 4)) continue
    const len = 10 + hash(i * 2.2) * 30
    const dir = hash(i * 8.8) < 0.5
    const pts = dir ? [[x0, z0], [x0 + len, z0], [x0 + len + 6, z0 + 6], [x0 + len + 6, z0 + 6 + len * 0.6]] : [[x0, z0], [x0, z0 + len], [x0 + 6, z0 + len + 6], [x0 + 6 + len * 0.6, z0 + len + 6]]
    if (pts.some(([x, z]) => inAvoid(x, z, 2) || Math.abs(x) > 87 || z < -89 || z > 86)) continue
    const n = 2 + Math.floor(hash(i * 7.3) * 5)
    for (let j = 0; j < n; j++) trace(b, 'maskGT', offsetLine(pts, (j - (n - 1) / 2) * 0.9), 0, 0.4)
  }
  // things under the card, in its shade
  for (let i = 0; i < 60; i++) {
    const x = -76 + hash(i * 1.7 + 50) * 122
    const z = -86 + hash(i * 2.3 + 50) * 50
    if (z > -33 || Math.abs(z + 80) < 3) continue
    b.addM(hash(i) < 0.5 ? 'ceramic' : 'epoxy', G.rbox(1.8, 0.6, 0.9, 0.05), mat(x, 0.32, z, hash(i * 3) < 0.5 ? 0 : 1.57))
  }
  // the card's own filler near its back
  for (let i = 0; i < 40; i++) {
    const x = -74 + hash(i * 4.1 + 90) * 118
    const z = -84 + hash(i * 2.7 + 90) * 10
    if (Math.abs(z + 80) < 2 || (x > -22 && x < 36 && z > -86)) continue
    b.addM(hash(i) < 0.5 ? 'ceramic' : 'epoxy', G.rbox(1.8, 0.6, 0.9, 0.05), mat(x, YC + 0.32, z, hash(i * 3) < 0.5 ? 0 : 1.57))
  }

  // ================================================================= build static meshes
  for (const m of b.meshes(M)) root.add(m)

  // ---------------------------------------------------------------- the fd 3 bodge wire
  const wirePts = [
    [-26.0, YC + 0.25, -52.4], [-25.2, YC + 2.4, -49.5], [-23.4, YC + 2.8, -45], [-22.2, YC + 1.4, -40], [-21.6, YC + 0.12, -36.2],
    [-21.3, YC + 0.12, -33.0], [-21.1, YC - 0.4, -31.6], [-20.3, YC - 4.6, -27.5], [-17.6, 7.2, -16], [-13.4, 4.2, -3], [-10.2, 2.0, 8.5], [-8.4, 0.7, 15.2], [-8.0, 0.35, 16.4],
  ].map((p) => new THREE.Vector3(...p))
  const curve = new THREE.CatmullRomCurve3(wirePts, false, 'centripetal')
  const wireGeo = new THREE.TubeGeometry(curve, 260, 0.2, 8, false)
  const wireMat = M.copper.clone()
  const wireU = { t: { value: 0 } }
  wireMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = wireU.t
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float u = uv.x;
        float hang = smoothstep(0.36, 0.42, u) * (1.0 - smoothstep(0.92, 1.0, u)) * sin(3.14159 * clamp((u - 0.38) / 0.6, 0.0, 1.0));
        transformed.x += sin(uT * 0.9 + u * 6.0) * 0.35 * hang;
        transformed.z += cos(uT * 0.7 + u * 4.0) * 0.18 * hang;`,
      )
  }
  wireMat.customProgramCacheKey = () => 'pcbwire'
  const wire = new THREE.Mesh(wireGeo, wireMat)
  wire.castShadow = true
  root.add(wire)
  // solder blobs at both ends, Kapton tape over it at the card edge and a tag
  {
    const g = new Build()
    g.addM('solder', G.sphere, mat(-26.0, YC + 0.25, -52.4, 0, 0, 0, 0.55, 0.42, 0.55))
    g.addM('solder', G.sphere, mat(-8.0, 0.35, 16.4, 0, 0, 0, 0.6, 0.45, 0.6))
    g.box('kapton', -21.5, YC + 0.16, -34.6, 2.4, 0.04, 1.6, -0.08)
    g.box('kapton', -9.3, 0.08, 14.0, 1.8, 0.04, 1.3, 0.4)
    for (const m of g.meshes(M)) root.add(m)
    const tagE = A.draw(420, 220, (gg, W, H) => {
      gg.fillStyle = '#e8a12e'
      gg.fillRect(0, 0, W, H)
      gg.fillStyle = 'rgba(255,255,255,0.18)'
      gg.fillRect(0, 0, W, 26)
      gg.fillStyle = '#1b1208'
      gg.font = `700 120px 'Marker Felt', 'Chalkboard SE', ${FONTS.paper}`
      gg.textBaseline = 'middle'
      gg.fillText('fd 3', 40, H / 2 + 8)
    })
    const tg = new Build()
    // a flag of tape folded round the wire, standing in the air over the street
    for (const u of [0.13, 0.75]) {
      const P = curve.getPoint(u)
      decal(tg, 'paperDecal', tagE, P.x + 0.62, P.y - 0.32, P.z, 0.82, { face: 'wall', ry: 1.2 })
      decal(tg, 'paperDecal', tagE, P.x + 0.62, P.y - 0.32, P.z - 0.02, 0.82, { face: 'wall', ry: 1.2 + Math.PI })
    }
    decal(tg, 'paperDecal', tagE, -21.5, YC + 0.2, -34.6, 0.7, { ry: -0.08 })
    for (const m of tg.meshes(M)) root.add(m)
  }

  // ---------------------------------------------------------------- lift cages (instanced)
  const cageGeoParts = []
  {
    const w = 2.0
    const h = 2.5
    const e = 0.12
    const gb = new Build()
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) gb.box('gold', (sx * w) / 2, h / 2, (sz * w) / 2, e, h, e)
    for (const y of [0.06, h]) {
      for (const sz of [-1, 1]) gb.box('gold', 0, y, (sz * w) / 2, w, e, e)
      for (const sx of [-1, 1]) gb.box('gold', (sx * w) / 2, y, 0, e, e, w)
    }
    gb.box('gold', 0, 0.04, 0, w, 0.08, w)
    for (let i = 1; i < 5; i++) gb.box('gold', -w / 2 + (i * w) / 5, h / 2, w / 2, 0.05, h, 0.05)
    cageGeoParts.push(...gb.b.get('gold'))
  }
  const cageGeo = mergeGeometries(cageGeoParts)
  const cageMesh = new THREE.InstancedMesh(cageGeo, new THREE.MeshStandardMaterial({ color: '#d9a650', metalness: 1, roughness: 0.42 }), LIFTS.length)
  cageMesh.castShadow = true
  root.add(cageMesh)

  // ---------------------------------------------------------------- pulses on the traces
  const PULSE_PATHS = [
    { pts: irqLine, y: 0.2, speed: 0.11, n: 3 },
    { pts: [[-26, -52], [-26, -47], [-28, -45], [-28, -35]], y: YC + 0.2, speed: 0.35, n: 2 },
    { pts: offsetLine(pcie, 0.3), y: 0.2, speed: 0.16, n: 3 },
    { pts: fan[1].pts, y: 0.2, speed: 0.22, n: 2 },
  ]
  const nPulse = PULSE_PATHS.reduce((s, p) => s + p.n, 0)
  const pulses = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 1.4, 4, 8), M.pulse, nPulse)
  root.add(pulses)

  // ---------------------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight('#9fb8d8', '#0d120e', 0.3)
  root.add(hemi)
  const key = new THREE.DirectionalLight('#ffe2bc', 4.2)
  key.position.set(-60, 120, 130)
  key.target.position.set(-10, 0, -10)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  const sc = key.shadow.camera
  sc.left = -130
  sc.right = 130
  sc.top = 130
  sc.bottom = -130
  sc.near = 10
  sc.far = 400
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.04
  root.add(key, key.target)
  const rim = new THREE.DirectionalLight('#8fb8ff', 1.6)
  rim.position.set(110, 95, -120)
  root.add(rim)
  const fill = new THREE.DirectionalLight('#d8e4ff', 0.9)
  fill.position.set(70, 150, 40)
  root.add(fill)
  // practicals: a few of the LED lamps, the deleted house, gabbyd's window
  const pl = (c, i, d, x, y, z) => {
    const l = new THREE.PointLight(c, i, d, 2)
    l.position.set(x, y, z)
    root.add(l)
    return l
  }
  for (const [x, y, z] of lamps.filter((_, i) => i % 2 === 0)) pl('#ffb46a', 9, 16, x, y + 0.6, z)
  const redL = pl('#ff2238', 60, 14, DEL.x + 0.5, 1.2, DEL.z + 6.2)
  pl('#ffb070', 50, 14, GX, YC + 5, GZ - 1)
  pl('#c8e060', 60, 26, 62 - 3, 10, -14 + 6)
  pl('#ffd9a0', 22, 16, 10, 12, 93)

  // ---------------------------------------------------------------- dust motes in the light
  const NM = 700
  const mp = new Float32Array(NM * 3)
  const ms = new Float32Array(NM)
  for (let i = 0; i < NM; i++) {
    mp[i * 3] = -90 + hash(i * 1.1 + 3) * 180
    mp[i * 3 + 1] = 1 + hash(i * 2.3 + 5) * 40
    mp[i * 3 + 2] = -70 + hash(i * 3.7 + 7) * 170
    ms[i] = 0.5 + hash(i * 4.9) * 1.0
  }
  const mg = new THREE.BufferGeometry()
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3))
  mg.setAttribute('size', new THREE.BufferAttribute(ms, 1))
  const motesU = { uT: { value: 0 }, uScale: { value: 600 } }
  const motes = new THREE.Points(
    mg,
    new THREE.ShaderMaterial({
      uniforms: motesU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute float size; uniform float uT; uniform float uScale; varying float vA;
        void main(){ vec3 p = position; float ph = position.x*0.13 + position.z*0.07;
          p += vec3(sin(uT*0.21+ph)*1.2, sin(uT*0.13+ph*1.7)*0.8, cos(uT*0.17+ph)*1.2);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(size*uScale*0.06/(-mv.z), 1.0, 14.0); vA = 0.55*size; }`,
      fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord-0.5; float a = smoothstep(0.5,0.1,length(d)); gl_FragColor = vec4(vec3(1.0,0.93,0.8)*1.4, a*vA*0.55); }`,
    }),
  )
  motes.frustumCulled = false
  root.add(motes)

  // ---------------------------------------------------------------- backdrop: studio gradient and out-of-focus lights
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      uniforms: { uFog: { value: FOG.clone() } },
      fragmentShader: `uniform vec3 uFog; varying vec3 vP; void main(){ float h = normalize(vP).y;
        vec3 c = mix(uFog, uFog * 0.3, smoothstep(0.02, 0.45, h));
        gl_FragColor = vec4(c, 1.0); }`,
    }),
  )
  root.add(sky)
  // the bench beyond the board, enormous and far out of focus: a solder spool and a
  // tweezer tip, painted pre-blurred (the lens could never resolve them at this distance)
  for (const B of benchBokeh()) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(B.w, B.h), new THREE.MeshBasicMaterial({ map: B.tex, transparent: true, depthWrite: false, fog: false, color: lin(B.k, B.k, B.k) }))
    m.position.set(...B.pos)
    m.lookAt(0, B.pos[1] * 0.6, 0)
    m.renderOrder = -1
    root.add(m)
  }
  {
    const N = 14
    const g = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, fog: false }), N)
    const col = new THREE.Color()
    for (let i = 0; i < N; i++) {
      const a = -Math.PI * 0.95 + hash(i * 1.9) * Math.PI * 0.9
      const r = 420 + hash(i * 3.1) * 200
      const p = new THREE.Vector3(Math.cos(a) * r, 5 + hash(i * 2.2) * 70, Math.sin(a) * r)
      const s = 5 + hash(i * 4.4) * 9
      const m = new THREE.Matrix4().lookAt(p, new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, 1, 0))
      m.setPosition(p)
      m.scale(new THREE.Vector3(s, s, s))
      g.setMatrixAt(i, m)
      const hh = hash(i * 7.7)
      col.copy(hh < 0.5 ? lin(1.4, 0.8, 0.35) : hh < 0.8 ? lin(0.3, 0.7, 1.2) : lin(0.5, 1.1, 0.5)).multiplyScalar(0.6)
      g.setColorAt(i, col)
    }
    root.add(g)
  }

  // ---------------------------------------------------------------- post
  const post = makePost(renderer)
  const raycaster = new THREE.Raycaster()

  const shots = {
    wide: { pos: [30, 46, 128], target: [-18, 4, -16], fov: 50, subj: [-8, 4, -4], aperture: 4 },
    heights: { pos: [-6, YC + 1.8, -34.5], target: [-16, YC + 2.6, -54.1], fov: 55, subj: [-17.6, YC + 1.2, -44.4], aperture: 2.5 },
    boundary: { pos: [-3, 18, -9], target: [-15, 10.5, -32], fov: 42, subj: [-14, 14, -32], aperture: 3 },
    kernel: { pos: [-12, 15, 38], target: [-44, 1.5, 2], fov: 44, subj: [-42, 3, 6], aperture: 4 },
    harbour: { pos: [-22, 10, 136], target: [-18, 2.5, 74], fov: 46, subj: [-24, 4, 80], aperture: 3 },
    props: { pos: [-21.2, YC + 2.3, -49.8], target: [-19.6, YC + 0.8, -44.4], fov: 46, subj: [-19.3, YC + 0.6, -45.8], aperture: 3 },
    hero: { pos: [22, 23, 45], target: [-10, 3.2, -3], fov: 40, subj: [-4, 2, 17], aperture: 4.5 },
  }
  const STAND = { pos: [-17.6, YC, -44.4], facing: -2.25 }

  const tmpM = new THREE.Matrix4()
  const ndc = new THREE.Vector2(0, 0)
  function focusFor(camera) {
    for (const s of Object.values(shots)) {
      const p = s.pos
      if (Math.abs(camera.position.x - p[0]) + Math.abs(camera.position.y - p[1]) + Math.abs(camera.position.z - p[2]) < 1e-3) {
        const t = s.target
        const d = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2])
        const f = s.subj ? Math.hypot(s.subj[0] - p[0], s.subj[1] - p[1], s.subj[2] - p[2]) : d
        return { focus: f, aperture: s.aperture ?? 8 }
      }
    }
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects(focusTargets, false)[0]
    return { focus: hit ? hit.distance : 80, aperture: 8 }
  }

  return {
    root,
    env: {
      background: FOG.clone(),
      fog: new THREE.FogExp2(FOG, 0.003),
      toneMapping: THREE.ACESFilmicToneMapping,
      exposure: 1.15,
      shadows: true,
    },
    shots,
    stands: [STAND],
    update(t) {
      wireU.t.value = t
      motesU.uT.value = t
      // lifts: each rides its rails; the kill cage waits at the top with the telegram
      LIFTS.forEach((L, i) => {
        let u
        if (L.name === 'kill') u = 1
        else if (L.name === 'write') u = 0.5 + 0.5 * Math.cos(t * 0.6)
        else u = THREE.MathUtils.smoothstep(Math.sin(t * 0.33 + i * 1.9), -0.7, 0.7)
        const y = 0.08 + u * (YC - 0.06)
        tmpM.makeTranslation(L.x, y, EDGE + 0.2)
        cageMesh.setMatrixAt(i, tmpM)
      })
      cageMesh.instanceMatrix.needsUpdate = true
      let k = 0
      for (const P of PULSE_PATHS)
        for (let j = 0; j < P.n; j++) {
          const [x, z, a] = polyAt(P.pts, t * P.speed + j / P.n)
          tmpM.makeRotationY(-a).premultiply(new THREE.Matrix4().makeTranslation(x, P.y, z))
          tmpM.multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2))
          pulses.setMatrixAt(k++, tmpM)
        }
      pulses.instanceMatrix.needsUpdate = true
      // LCD marquee: steps a character at a time, like the real thing
      const step = Math.floor(t * 4) + tickerText.length - 5
      const cols = tickerText.length
      tick2.repeat.set(COLS_SMALL / cols, 1)
      tick2.offset.set((step % cols) / cols, 0)
      // the deleted house's LED breathes
      redL.intensity = 55 + 15 * Math.sin(t * 2.2)
    },
    render(r, s, c) {
      motesU.uScale.value = r.getDrawingBufferSize(ndc.clone()).y
      ndc.set(0, 0)
      post.render(s, c, focusFor(c))
    },
    resize(w, h) {
      post.setSize(w, h)
    },
  }
}
