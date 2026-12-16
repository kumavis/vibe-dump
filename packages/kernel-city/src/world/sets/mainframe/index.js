// Machine Room 1974: Kernel City as one vast brutalist computer installation
// under a coffered ceiling of fluorescent tubes. User space is a terrace of
// board-marked concrete process blocks whose windows are punched in card code;
// the boundary is the operator console wall, crossable only by numbered
// switch-gate lifts; the kernel is a raised floor of mainframe cabinets; the
// hardware sits in the drive pit below.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Kit, Atlas, M, P, FONT, txt, plate, hash, grime, concreteTex, tileTex, panelTex, pavingTex, greenbarTex, ribbonGeo } from './lib.js'
import { cabinet, reelGeometry, cageGeometry, lampPost, cardBuilding, inodeHouse, shade } from './parts.js'
import { teleprinter, tubeIntake, ticketMachine, drawCard, drawGauge, needleGeo } from './props.js'

export const meta = {
  id: 'mainframe',
  name: 'Machine Room 1974',
  pitch:
    'Kernel City as one vast brutalist computer installation under a ceiling of fluorescent tubes. Every process lives in a concrete block faced with a giant manila punched card (its name and PID printed across the top and punched through as lit slot windows), the kernel is a raised floor of orange and cream mainframe cabinets, and the only way down is a numbered switch-gate lift in the operator console wall. When the disk fills, the tubes drop and scarlet beacons sweep the hall.',
  order: 14,
  legend: {
    'user space': 'Process Row on the Terrace: board-marked concrete blocks, each faced with a manila punched card (NAME PID printed across the top, the Hollerith holes punched through as lit slot windows) and named on an enamel blade sign',
    boundary: 'The Console Wall: a 22 m concrete operator console with lamp desks and a moving-message lintel',
    syscall: 'Switch-gate lifts in the wall, one per call, each with its toggle, enamel number plate and ticket machine (1 write, 257 openat…)',
    kernel: 'The Raised Floor: mainframe cabinets on tiles: VFS with its slash, Inode Yard, Task Hall, the scheduler clock, Signal Post, /proc',
    hardware: 'The Drive Pit below the floor: nvme0 as a disk-pack drive under a dome, st0 tape drives, the IRQ patch exchange, the boot beacon',
    'file descriptor': 'Numbered patch cords, harvest gold, from a building to what it holds open',
    signal: 'Pneumatic telegrams in brass capsules through the Signal Post',
    'ring buffer': 'The console line printer: green-bar fanfold pouring down the wall, echoed on the lintel ticker',
    inode: 'A small cabinet house with an enamel plaque: inode number over link count',
    'deleted / error / privilege': 'Scarlet, the only red in the room: the links-0 house, errno cards, the ring-0 line',
    roads: 'Cable-tray trenches and painted aisles on the tiles; paths are painted on the floor like road markings (/ › var › log › gabbyd.log)',
    'disk full': 'The alarm state (t 21.5 to 34): hall tubes dim, scarlet beacons on every gatehouse sweep the room, a red wash over terrace and floor',
    departments: 'Lit lintels in the side-wall bays name the districts beyond this one (MEMORY, NETWORK, BLOCK LAYER, IPC…)',
  },
}

const HY = 22 // the terrace (user space)
const WZ = -12 // the console wall face
const EZ = 36 // the raised floor's front edge
const PY = -8 // the drive pit floor
const GATES = [
  { x: -30, n: 0, name: 'read', cage: 'move', ph: 1.446 },
  { x: -16, n: 257, name: 'openat', cage: 'top' },
  { x: -2, n: 62, name: 'kill', cage: 'move', ph: -0.8 },
  { x: 14, n: 1, name: 'write', cage: 'low' },
  { x: 30, n: 39, name: 'getpid', cage: 'bottom' },
]
const DEL = { x: 17, z: 22, ino: 2621447 } // the deleted-but-open file
const NV = { x: -6, z: 56 } // nvme0
const DEE = [14.4, HY, -21.6]
const DEPTS = [
  ['MEMORY', 'mm · pages · slab', P.orange], ['NETWORK', 'net · sockets · skb', P.olive], ['BLOCK LAYER', 'bio · queues', P.gold],
  ['IPC', 'pipes · futex · shm', P.brown], ['SECURITY', 'lsm · creds', P.orange], ['CRYPTO', 'cipher · hash', P.olive],
  ['TIMERS', 'hrtimer · jiffies', P.gold], ['MODULES', 'insmod · kallsyms', P.brown], ['DRIVERS', 'pci · usb · tty', P.orange],
  ['CGROUPS', 'cpu · memory · io', P.olive], ['PAGE CACHE', 'readahead · writeback', P.gold], ['NAMESPACES', 'pid · mnt · net', P.brown],
]

const KMSG = [
  '[51833.117200] logrotate[4407]: rotate /var/log/gabbyd.log',
  '[51833.117342] logrotate[4407]: unlink("gabbyd.log") = 0',
  '[51833.117350] VFS: dentry gabbyd.log dropped, ino 2621447',
  '!51833.117351  ino 2621447: nlink 0, i_count 1 (pid 1312 fd 3)',
  '[51838.900012] gabbyd[1312]: tick 48122 written',
  '!51840.426295  gabbyd[1312]: write(3) = -28 ENOSPC',
  '!51840.426301  EXT4-fs nvme0n1p2: 31G used, 0 free',
  '[51841.002117] bash[2048]: openat /proc/1312/fd = 4',
  '[51841.002190] bash[2048]: readlink fd/3 -> (deleted)',
  '[51841.510000] bash[2048]: kill(1312, SIGHUP)',
]
const DIARY = [
  'gabbyd 1312 -- my diary, vol. 9',
  '09:14:01  tick 48120. all quiet.',
  '09:14:02  tick 48121. cron woke, waved.',
  '09:14:03  tick 48122. sshd said nothing.',
  '09:14:04  tick 48123. still here!',
  '09:14:05  tick 48124. lovely tick.',
  '09:14:06  tick 48125. writing it down.',
  '!09:14:07  write: no space left on device',
]

export function make({ THREE: _T, renderer, scene }) {
  void _T
  // ------------------------------------------------------------ materials
  const atlas = new Atlas(4096)
  const kit = new Kit({ concrete: 4, hall: 4, paving: 2.4, tile: 2.4, panel: 1.2, paint: 1, metal: 1, glass: 1, matte: 1 })
  const cardAtlas = new Atlas(4096)
  kit.atlas = atlas
  const ctex = concreteTex(), ttex = tileTex(), ptex = panelTex(), vtex = pavingTex()
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  const mats = {
    concrete: std({ map: ctex, roughness: 0.94, envMapIntensity: 0.35 }),
    hall: std({ map: ctex, roughness: 0.95, envMapIntensity: 0.25 }),
    tile: std({ map: ttex, roughness: 0.62, envMapIntensity: 0.5 }),
    paving: std({ map: vtex, roughness: 0.9, envMapIntensity: 0.3 }),
    panel: std({ map: ptex, roughness: 0.48, envMapIntensity: 0.55 }),
    paint: std({ roughness: 0.6, envMapIntensity: 0.45 }),
    metal: std({ roughness: 0.32, metalness: 0.8, envMapIntensity: 1.0 }),
    glass: std({ roughness: 0.06, metalness: 0.2, envMapIntensity: 1.4 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    sign: std({ map: atlas.tex, roughness: 0.55, alphaTest: 0.5, envMapIntensity: 0.4 }),
    signGlow: new THREE.MeshBasicMaterial({ map: atlas.tex, vertexColors: true, toneMapped: false, alphaTest: 0.5 }),
    card: std({ map: cardAtlas.tex, roughness: 0.82, alphaTest: 0.5, envMapIntensity: 0.35 }),
    cardGlow: new THREE.MeshBasicMaterial({ map: cardAtlas.tex, vertexColors: true, toneMapped: false, alphaTest: 0.5 }),
    matte: std({ roughness: 1, metalness: 0, envMapIntensity: 0.1 }),
    tube: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  }
  mats.tube.userData.noShadow = true
  mats.card.userData.noCast = true
  mats.cardGlow.userData.noShadow = true
  mats.hall.userData.noCast = true
  mats.glow.userData.noShadow = true
  mats.sign.userData.noCast = true
  mats.signGlow.userData.noShadow = true
  const paperK = greenbarTex(KMSG)
  const paperG = greenbarTex(DIARY)
  const paperMat = (map) => new THREE.MeshStandardMaterial({ map, color: '#d8d2c4', side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.25 })
  const paperMats = { paperK: paperMat(paperK), paperG: paperMat(paperG) }
  const papers = { paperK: [], paperG: [] }
  const root = new THREE.Group()
  const reels = []
  const gaugeAt = []

  // ------------------------------------------------------------ THE HALL (does not cast: the ceiling would shade everything)
  kit.blk('hall', -84, PY - 2, -90, 84, 82, -86, P.concreteD)
  for (const s of [-1, 1]) {
    kit.blk('hall', s * 80, PY - 2, -90, s * 84, 82, 112, P.concreteD)
    for (let z = -80; z <= 108; z += 12) {
      kit.blk('hall', s * 80 - (s > 0 ? 1.4 : -1.4), PY - 2, z - 0.9, s * 80, 76, z + 0.9, P.concrete)
      const bay = `C-${String(Math.round((z + 80) / 12) + 1).padStart(2, '0')}`
      kit.sign('sign', 1.6, 0.8, (g, W, H) => plate(g, W, H, [[bay, H * 0.62, FONT.din]], { bg: P.gold, seed: z }), s * (80 - 1.42), 30, z, { ppm: 100, ry: -s * Math.PI / 2 })
      // a lit department lintel in the bay: the rest of the city, through the walls
      if (z < 100) {
        const zc = z + 6
        const dept = DEPTS[(Math.round((z + 80) / 12) * 2 + (s > 0 ? 1 : 0)) % DEPTS.length]
        kit.blk('paint', s * 80 - s * 0.5, 18.6, zc - 4.4, s * 80, 21.4, zc + 4.4, P.choc)
        kit.atlas = cardAtlas
        kit.sign('cardGlow', 8.2, 2.2, (g, W, H) => {
          g.fillStyle = '#f1e2bd'
          g.fillRect(0, 0, W, H)
          g.fillStyle = dept[2]
          g.fillRect(0, 0, W * 0.16, H)
          txt(g, dept[0], W * 0.58, H * 0.4, H * 0.42, { font: FONT.din, spacing: 4, maxW: W * 0.78 })
          txt(g, dept[1], W * 0.58, H * 0.76, H * 0.17, { font: FONT.helv, maxW: W * 0.78 })
          txt(g, String(Math.round((z + 80) / 12) + 1), W * 0.08, H / 2, H * 0.5, { font: FONT.din, color: '#f1e2bd' })
        }, s * (80 - 0.52), 20, zc, { ppm: 50, ry: -s * Math.PI / 2, k: 0.62 })
        kit.atlas = atlas
      }
    }
  }
  // the front wall: an observation gallery of lit windows over the drive pit
  kit.blk('hall', -84, PY - 2, 110, 84, 82, 114, P.concreteD)
  kit.blk('hall', -80, 26, 108.6, 80, 27.2, 110, P.concrete)
  kit.blk('hall', -80, 34.8, 108.6, 80, 36, 110, P.concrete)
  for (let x = -78; x < 78; x += 6) {
    kit.blk('glow', x + 0.3, 27.2, 109.9, x + 5.7, 34.8, 109.95, hash(x) < 0.2 ? '#7a5a3a' : '#ffd29a', { k: 0.55 + hash(x * 3) * 0.3 })
    kit.blk('hall', x - 0.3, 27.2, 109.4, x + 0.3, 34.8, 110, P.concrete)
  }
  kit.sign('signGlow', 30, 2.6, (g, W, H) => plate(g, W, H, [['OPERATIONS GALLERY  ·  VISITORS KEEP TO THE RAIL', H * 0.5, FONT.din, { spacing: 6 }]], { bg: '#f1e2bd', seed: 3 }), 0, 38, 109.9, { ppm: 30, ry: Math.PI, k: 0.6 })
  // coffered ceiling, two tubes in every coffer
  kit.blk('hall', -84, 78, -90, 84, 82, 112, P.concreteD)
  for (let x = -80; x <= 80; x += 10) kit.blk('hall', x - 0.5, 76.2, -86, x + 0.5, 78, 112, P.concrete)
  for (let z = -86; z <= 112; z += 9) kit.blk('hall', -80, 76.2, z - 0.5, 80, 78, z + 0.5, P.concrete)
  for (let x = -75; x < 80; x += 10)
    for (let z = -81.5; z < 112; z += 9) {
      const flick = hash(x * 3 + z * 7) < 0.04
      for (const dz of [-1.2, 1.2]) {
        kit.blk('hall', x - 3.6, 77.4, z + dz - 0.35, x + 3.6, 77.7, z + dz + 0.35, '#d8d2c4')
        if (!flick) kit.blk('tube', x - 3.4, 77.2, z + dz - 0.12, x + 3.4, 77.4, z + dz + 0.12, '#eaffef', { k: 2.6 })
      }
    }

  // ------------------------------------------------------------ THE TERRACE plateau and THE CONSOLE WALL
  kit.blk('concrete', -80, -1.6, -86, 80, HY, -16, P.concrete)
  const shafts = GATES.map((g) => [g.x - 2.5, g.x + 2.5])
  const segs = []
  let sx = -80
  for (const [a, b] of shafts) {
    segs.push([sx, a])
    sx = b
  }
  segs.push([sx, 80])
  for (const [a, b] of segs) kit.blk('concrete', a, 0, -16, b, HY, WZ, P.concrete)
  // street paving and the terrace top
  kit.blk('paving', -80, HY, -86, 80, HY + 0.05, -16, P.street)
  for (const [a, b] of segs) kit.blk('paving', a, HY, -16, b, HY + 0.05, WZ, P.street)
  // pavement in front of the blocks, kerbs
  kit.blk('concrete', -80, HY, -31, 80, HY + 0.18, -27.2, P.concreteL)
  kit.blk('concrete', -80, HY, -18.6, 80, HY + 0.18, -18.2, P.concreteL)
  // painted lane dashes down the road
  for (let x = -78; x < 80; x += 5) kit.blk('paint', x, HY + 0.05, -22.9, x + 2.4, HY + 0.07, -22.7, '#a99c80')
  // parapet + lintel beam carrying the moving-message ticker
  kit.blk('concrete', -80, 19.2, WZ, 80, HY + 0.05, WZ + 0.8, P.concreteL)
  for (const [a, b] of segs) kit.blk('concrete', a, HY, WZ - 0.6, b, HY + 1.2, WZ + 0.8, P.concreteL)
  // the privilege line: scarlet along the parapet's lip
  kit.blk('paint', -80, HY + 1.2, WZ - 0.6, 80, HY + 1.26, WZ + 0.8, P.alarmPaint)
  // wall ribs outside the gates
  for (let x = -76; x <= 76; x += 6.5) {
    if (x > -36 && x < 36) continue
    kit.blk('concrete', x - 0.45, 0, WZ, x + 0.45, 19.2, WZ + 0.7, P.concreteL)
  }
  // portal frames beside each shaft
  for (const g of GATES) for (const s of [-1, 1]) kit.blk('concrete', g.x + s * 2.5 - (s > 0 ? 0 : 0.9), 0, WZ, g.x + s * 2.5 + (s > 0 ? 0.9 : 0), 19.2, WZ + 0.9, P.concreteL)

  // the console: a lamp-panel band on the wall face over a sloped switch desk, between portals
  const desk = new THREE.Shape()
  desk.moveTo(9.6, 7.2)
  desk.lineTo(12.0, 7.2)
  desk.lineTo(12.0, 9.4)
  desk.lineTo(11.2, 9.4)
  desk.lineTo(9.6, 8.4)
  desk.closePath()
  const bandSegs = []
  sx = -80
  for (const [a, b] of shafts) {
    bandSegs.push([sx, a - 0.9])
    sx = b + 0.9
  }
  bandSegs.push([sx, 80])
  const tilt = -Math.atan2(1.6, 1.0)
  const blockCols = [P.cream, P.gold, P.cream, P.orange, P.cream, P.olive]
  bandSegs.forEach(([a, b], si) => {
    const L = b - a
    const eg = new THREE.ExtrudeGeometry(desk, { depth: L, bevelEnabled: false })
    eg.rotateY(Math.PI / 2)
    eg.translate(a, 0, 0)
    kit.add('panel', eg, P.orange)
    kit.blk('paint', a, 7.0, WZ, b, 7.2, WZ + 2.5, P.choc)
    // switch row on the slope
    kit.push(M((a + b) / 2, 8.9, WZ + 1.6, tilt, 0, 0))
    kit.blk('paint', -L / 2 + 0.3, -0.45, 0, L / 2 - 0.3, 0.45, 0.04, P.choc)
    for (let x = -L / 2 + 0.7; x < L / 2 - 0.5; x += 0.42) {
      const up = hash(x * 3 + si) > 0.5
      kit.box('paint', 0.14, 0.14, 0.42, x, 0, 0.2, hash(x + si * 7) < 0.15 ? P.orange : P.cream, up ? 0.5 : -0.5, 0, 0)
    }
    kit.pop()
    // the lamp panel: cream frame, brown field, lamps in coloured blocks of eight
    kit.blk('panel', a, 9.4, WZ, b, 15.2, WZ + 0.55, P.cream)
    kit.blk('paint', a, 15.2, WZ, b, 15.5, WZ + 0.7, P.choc)
    const nb = Math.max(1, Math.floor((L - 0.6) / 4.2))
    const bwid = (L - 0.6) / nb
    for (let k2 = 0; k2 < nb; k2++) {
      const x0 = a + 0.3 + k2 * bwid
      const bc = blockCols[(k2 + si * 2) % blockCols.length]
      kit.blk('paint', x0 + 0.1, 9.75, WZ + 0.55, x0 + bwid - 0.1, 14.85, WZ + 0.6, '#1e140d')
      // a coloured legend plate over each block
      kit.blk('paint', x0 + 0.1, 14.3, WZ + 0.6, x0 + bwid - 0.1, 14.8, WZ + 0.64, bc)
      const nc = Math.floor((bwid - 0.5) / 0.46)
      for (let i = 0; i < nc; i++)
        for (let r = 0; r < 8; r++) {
          const sd = si * 10000 + k2 * 300 + i * 9 + r
          const x = x0 + 0.1 + (bwid - 0.2 - nc * 0.46) / 2 + (i + 0.5) * 0.46
          kit.lamp(x, 10.05 + r * 0.53, WZ + 0.6, 0.3, r === 7 ? P.warm : hash(sd) < 0.22 ? P.green : P.amber, r < 2 ? 'busy' : 'blink', { seed: sd, rate: 0.5 + hash(sd + 1) })
        }
    }
  })

  // the gates
  const cageGeo = cageGeometry()
  const cageMat = std({ roughness: 0.4, metalness: 0.55, envMapIntensity: 0.9 })
  const cages = []
  for (const g of GATES) {
    const { x } = g
    // shaft lining and guide rails
    kit.blk('concrete', x - 2.5, 0, -16.1, x + 2.5, 19.2, -15.9, P.concreteD)
    for (const s of [-1, 1]) kit.blk('metal', x + s * 2.05 - 0.07, 0, -15.9, x + s * 2.05 + 0.07, HY, -15.7, P.brass)
    // gatehouse on the terrace
    for (const s of [-1, 1]) kit.blk('concrete', x + s * 2.6 - 0.3, HY, -18.4, x + s * 2.6 + 0.3, HY + 4.4, WZ + 0.4, P.concreteL)
    kit.blk('concrete', x - 2.6, HY + 1.2, WZ - 0.2, x + 2.6, HY + 4.4, WZ + 0.4, P.concreteL)
    kit.blk('concrete', x - 3.5, HY + 4.4, -19.0, x + 3.5, HY + 5.3, WZ + 0.9, P.concrete)
    kit.lamp(x, HY + 5.35, -16.6, 0.45, P.amber, 'on', { rx: -Math.PI / 2, k: 3 })
    kit.cyl('paint', 0.55, 0.6, 0.4, x, HY + 5.5, -15.2, P.choc, { seg: 16 })
    kit.cyl('metal', 0.1, 0.1, 0.9, x, HY + 6.0, -15.2, P.steel, { seg: 8 })
    kit.blk('glow', x - 1.6, HY + 4.3, -16.6, x + 1.6, HY + 4.38, -16.3, '#eaffef', { k: 3 })
    {
      const ajar = g.n === 1
      const gw2 = ajar ? 3.2 : 4.4
      kit.blk('metal', x - 2.3, HY + 2.75, -16.25, x + 2.3, HY + 2.9, -16.1, P.brass)
      kit.blk('metal', x - 2.3, HY, -16.25, x + 2.3, HY + 0.12, -16.1, P.brass)
      for (let i = 0; i < (ajar ? 8 : 11); i++) {
        const gx = x - 2.1 + i * (gw2 - 0.2) / (ajar ? 7 : 10)
        kit.box('metal', 0.045, 2.95, 0.035, gx, HY + 1.4, -16.15, P.brass, 0, 0, ajar ? 0.3 : 0.36)
        kit.box('metal', 0.045, 2.95, 0.035, gx, HY + 1.4, -16.2, P.brass, 0, 0, ajar ? -0.3 : -0.36)
      }
      kit.blk('glow', x - 2.2, HY, -16.95, x + 2.2, HY + 0.035, -16.6, '#ffd59a', { k: 1.1 })
    }
    const big = String(g.n), nm = g.name
    // number plates: on the gatehouse (kernel face + street face), and beside the shaft foot
    kit.sign('sign', 4.4, 2.6, (gg, W, H) => plate(gg, W, H, [[big, H * 0.56, FONT.din], [nm.toUpperCase(), H * 0.22, FONT.din, { spacing: 6 }]], { bg: P.cream, seed: g.n }), x, HY + 2.85, WZ + 0.42, { ppm: 110 })
    kit.sign('sign', 3.6, 1.1, (gg, W, H) => plate(gg, W, H, [[`${big}  ·  ${nm}`, H * 0.56, FONT.din]], { bg: P.choc, fg: P.cream, seed: g.n }), x, HY + 3.7, -18.42, { ppm: 140, ry: Math.PI })
    kit.sign('sign', 2.2, 3.0, (gg, W, H) => plate(gg, W, H, [['SYSCALL', H * 0.09, FONT.helv], [big, H * 0.4, FONT.din], [nm, H * 0.15, FONT.mono], ['RING 3 → RING 0', H * 0.07, FONT.helv]], { bg: P.cream, seed: g.n + 3 }), x - 4.25, 4.2, WZ + 0.02, { ppm: 120 })
    // the shaft mouth on the kernel floor: brass scissor gate, header plate, lit threshold
    kit.blk('paint', x - 2.5, 2.95, WZ, x + 2.5, 4.0, WZ + 0.95, P.choc)
    kit.sign('sign', 3.8, 0.86, (gg, W, H) => plate(gg, W, H, [[`${big}  ·  ${nm}`, H * 0.6, FONT.din]], { bg: P.brown, fg: P.cream, seed: g.n + 9 }), x, 3.47, WZ + 0.97, { ppm: 150 })
    kit.blk('metal', x - 2.3, 2.75, WZ + 0.3, x + 2.3, 2.9, WZ + 0.45, P.brass)
    kit.blk('metal', x - 2.3, 0, WZ + 0.3, x + 2.3, 0.12, WZ + 0.45, P.brass)
    const open = g.cage === 'low' || g.n === 62
    const gw = open ? 1.3 : 4.4
    for (let i = 0; i < (open ? 4 : 11); i++) {
      const gx = x - 2.2 + 0.1 + i * (gw - 0.2) / (open ? 3 : 10)
      kit.box('metal', 0.045, 2.95, 0.035, gx, 1.4, WZ + 0.37, P.brass, 0, 0, open ? 0.12 : 0.36)
      kit.box('metal', 0.045, 2.95, 0.035, gx, 1.4, WZ + 0.4, P.brass, 0, 0, open ? -0.12 : -0.36)
    }
    kit.blk('glow', x - 2.2, 0.0, WZ + 0.5, x + 2.2, 0.035, WZ + 0.85, '#ffd59a', { k: 1.25 })
    // floor landing pad + big stencil number
    kit.blk('paint', x - 2.6, 0, WZ + 0.85, x + 2.6, 0.03, WZ + 3.2, P.choc)
    kit.blk('metal', x - 2.6, 0, WZ + 3.1, x + 2.6, 0.05, WZ + 3.3, P.brass)
    kit.sign('sign', 4.4, 2.2, (gg, W, H) => txt(gg, big, W / 2, H / 2 + 6, H * 0.9, { font: FONT.din, color: '#e8dcbf' }), x, 0.04, WZ + 5.2, { ppm: 60, rx: -Math.PI / 2 })
    // the switch: chrome bezel, bat lever, pilot lamp
    kit.push(M(x - 4.25, 17.0, WZ + 0.05))
    kit.cyl('metal', 1.05, 1.15, 0.3, 0, 0, 0.15, '#b9b4aa', { rx: Math.PI / 2, seg: 32 })
    kit.cyl('paint', 0.5, 0.5, 0.4, 0, 0, 0.4, P.choc, { rx: Math.PI / 2, seg: 20 })
    const up = g.n === 1 || g.n === 62 || g.n === 257
    kit.cyl('metal', 0.14, 0.22, 1.6, 0, up ? 0.6 : -0.6, 0.9, '#d8d3c8', { rx: up ? 0.75 : Math.PI - 0.75, seg: 12 })
    kit.lamp(0, -1.5, 0.2, 0.24, up ? P.green : P.amber, up ? 'on' : 'blink', { seed: g.n })
    kit.pop()
    // the cage
    const m = new THREE.Mesh(cageGeo, cageMat)
    m.castShadow = m.receiveShadow = true
    const top = g.cage === 'top'
    m.position.set(x, top ? HY + 0.05 : g.cage === 'low' ? 0.05 : g.cage === 'bottom' ? 0.05 : 9, -14)
    m.rotation.y = top ? Math.PI : 0
    root.add(m)
    cages.push({ m, g })
    // ticket machine at the street side of every gate
    kit.push(M(x + 2.0, HY + 0.05, -19.25, 0, Math.PI, 0))
    if (g.n === 1) ticketMachine(kit, 6)
    else {
      kit.blk('panel', -0.32, 0, -0.25, 0.32, 1.05, 0.25, P.gold)
      kit.box('panel', 0.7, 0.1, 0.56, 0, 1.1, 0, P.cream, -0.2)
    }
    kit.pop()
  }

  // the moving-message lintel: the ring buffer, in amber lamps
  const ticker = makeTicker(KMSG)
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.9), ticker.mat)
  tick.position.set(0, 20.6, WZ + 0.82)
  root.add(tick)

  // the console line printer (the ring buffer), paper pouring down the wall
  {
    const px = 50
    kit.push(M(px, 13.0, WZ))
    kit.blk('panel', -3.6, 0, 0, 3.6, 4.4, 3.6, P.cream)
    kit.blk('panel', -3.8, 4.4, -0.1, 3.8, 5.0, 3.8, P.orange)
    kit.blk('panel', -3.65, -0.4, 0, 3.65, 0, 3.7, P.choc)
    kit.blk('paint', -2.6, 3.5, 3.6, 2.6, 3.7, 3.75, '#120b07')
    kit.blk('paint', -3.0, 0.6, 3.6, 3.0, 2.6, 3.66, P.brown)
    for (let i = 0; i < 12; i++) kit.lamp(-2.6 + i * 0.47, 1.0, 3.66, 0.16, i === 5 ? P.alarm : P.amber, i === 5 ? 'alarm' : 'busy', { seed: 700 + i })
    kit.sign('sign', 5.2, 0.9, (g, W, H) => plate(g, W, H, [['RING BUFFER  ·  /dev/kmsg', H * 0.5, FONT.din]], { bg: P.cream, seed: 77 }), 0, 2.05, 3.67, { ppm: 120 })
    kit.pop()
    const pts = []
    // out of the slot, a lip, then a long fall with a slow belly, then folds on the floor
    for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(px, 16.6 + i * 0.12, WZ + 3.7 + i * 0.25))
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 0.9
      pts.push(new THREE.Vector3(px, 17.3 + Math.sin(a) * 0.5, WZ + 5.2 + Math.sin(a * 0.5) * 0.9))
    }
    for (let i = 1; i <= 40; i++) {
      const f = i / 40
      pts.push(new THREE.Vector3(px, 17.2 - f * 16.4, WZ + 6.1 + Math.sin(f * 3.2) * 0.6 + f * 1.2))
    }
    // folds on the floor
    for (let f = 0; f < 18; f++) {
      const y = 0.8 - 0.75 + f * 0.04
      pts.push(new THREE.Vector3(px, y + 0.02, f % 2 ? WZ + 7.4 : WZ + 11.6))
    }
    papers.paperK.push(ribbonGeo(pts, 2.4, 4.8))
    // a pile of done sheets
    kit.blk('paint', px - 1.3, 0, WZ + 7.2, px + 1.3, 0.75, WZ + 11.8, '#ece5d0')
  }

  // the operations window: a long lit slot in the wall
  kit.blk('paint', -66, 13, WZ, -40, 16.4, WZ + 0.3, P.choc)
  kit.blk('glow', -65.6, 13.3, WZ + 0.31, -40.4, 16.1, WZ + 0.33, '#ffd59a', { k: 1.3 })
  for (let x = -65.6; x <= -40.3; x += 2.1) kit.blk('paint', x - 0.08, 13.3, WZ + 0.3, x + 0.08, 16.1, WZ + 0.45, P.choc)
  kit.sign('sign', 10, 1.1, (g, W, H) => plate(g, W, H, [['OPERATIONS  ·  CONSOLE 0', H * 0.6, FONT.din, { spacing: 4 }]], { bg: P.cream, seed: 41 }), -53, 17.3, WZ + 0.05, { ppm: 80 })
  // the stencilled title on the wall
  kit.sign('sign', 26, 2.6, (g, W, H) => txt(g, 'CONSOLE WALL', W / 2, H / 2 + 4, H * 0.86, { font: FONT.din, color: '#3b2a1c', spacing: 22 }), -60, 5.2, WZ + 0.72, { ppm: 40, color: '#d8c8aa' })
  kit.sign('sign', 26, 1.2, (g, W, H) => txt(g, 'RING 3 ABOVE  ·  RING 0 BELOW  ·  CROSS BY SYSCALL ONLY', W / 2, H / 2, H * 0.6, { font: FONT.helv, color: '#3b2a1c', maxW: W * 0.98 }), -60, 3.2, WZ + 0.72, { ppm: 40 })

  // ------------------------------------------------------------ THE TERRACE: process blocks
  const blocks = [
    { cx: -68, w: 22, depth: 24, h: 44, name: 'SYSTEMD', pid: 1, seed: 1, ch: 4 },
    { cx: -37, w: 14, depth: 14, h: 19, name: 'CRON', pid: 811, seed: 3, ch: 2.5 },
    { cx: 16, w: 28, depth: 20, h: 32, name: 'GABBYD', pid: 1312, seed: 7, ch: 4.5, doorX: -6, fd: true, benchX: 8 },
    { cx: 50, w: 20, depth: 16, h: 25, name: 'SSHD', pid: 977, seed: 5, ch: 3 },
    { cx: -60, w: 22, depth: 26, h: 52, name: 'DBUS', pid: 655, seed: 11, ch: 5, z: -54, lit: 0.6, tone: P.concreteD },
    { cx: -30, w: 22, depth: 26, h: 40, name: 'RSYSLOGD', pid: 702, seed: 13, ch: 4, z: -54, lit: 0.6, tone: P.concreteD },
    { cx: 4, w: 22, depth: 26, h: 47, name: 'POSTGRES', pid: 1400, seed: 17, ch: 5, z: -56, lit: 0.6, tone: P.concreteD },
    { cx: 36, w: 24, depth: 26, h: 42, name: 'NGINX', pid: 1190, seed: 19, ch: 4, z: -54, lit: 0.6, tone: P.concreteD },
    { cx: 66, w: 18, depth: 24, h: 50, name: 'XORG', pid: 1022, seed: 23, ch: 4, z: -56, lit: 0.6, tone: P.concreteD },
  ]
  for (const b of blocks) {
    kit.push(M(b.cx, HY, b.z ?? -31))
    const back = b.z != null
    cardBuilding(kit, { w: b.w, depth: b.depth, h: b.h, name: b.name.toLowerCase(), pid: b.pid, seed: b.seed, chamfer: b.ch, doorX: b.doorX ?? 0, lit: b.lit ?? 0.9, tone: b.tone ?? P.concrete, face: back ? P.manilaD : P.manila, faceAtlas: cardAtlas, blade: back ? null : 'w', fd: b.fd, bench: !back && b.bench !== false, benchX: b.benchX, ppm: back ? 22 : 30 })
    kit.pop()
  }
  // skyways: concrete tubes between the front blocks
  for (const [a, b] of [[-57, -44], [-30, 2]]) {
    kit.blk('concrete', a, HY + 12.5, -37.5, b, HY + 15.5, -34, P.concreteL)
    kit.blk('glow', a, HY + 13.4, -33.98, b, HY + 14.4, -33.96, '#ffd9a0', { k: 1.0 })
    for (let x = a + 1; x < b; x += 2.4) kit.blk('concrete', x - 0.12, HY + 13.3, -34, x + 0.12, HY + 14.5, -33.8, P.concreteL)
  }
  kit.blk('concrete', -25, HY, -37, -23, HY + 12.5, -35, P.concrete)

  // Dee's office: a low pavilion with a ribbon window and venetian blinds
  {
    kit.push(M(-9, HY, -31))
    kit.blk('concrete', -9, 0, -12, 9, 0.6, 0, P.concreteL)
    kit.blk('concrete', -8.5, 0.6, -12, 8.5, 7.4, -0.6, P.concrete)
    kit.blk('concrete', -10.5, 7.4, -13, 10.5, 8.6, 1.8, P.concreteL)
    kit.blk('paint', -7.6, 2.4, -0.62, 3.6, 6.4, -0.55, P.choc)
    kit.blk('glow', -7.4, 2.6, -0.55, 3.4, 6.2, -0.5, '#ffc070', { k: 1.4 })
    for (let y = 2.75; y < 6.2; y += 0.17) kit.blk('paint', -7.4, y, -0.5, 3.4, y + 0.07, -0.45, '#3a2414')
    for (let x = -7.4; x <= 3.5; x += 2.7) kit.blk('paint', x - 0.07, 2.4, -0.5, x + 0.07, 6.4, -0.4, P.choc)
    // door with a frosted panel
    kit.blk('paint', 4.6, 0.6, -0.65, 6.8, 3.2, -0.55, P.choc)
    kit.blk('paint', 4.8, 0.6, -0.55, 6.6, 2.95, -0.5, '#6a3f22')
    kit.sign('signGlow', 1.4, 0.9, (g, W, H) => {
      g.fillStyle = '#e8d6b0'
      g.fillRect(0, 0, W, H)
      txt(g, 'bash', W / 2, H * 0.32, H * 0.3, { font: FONT.mono, color: '#2a1d14' })
      txt(g, 'PID 2048', W / 2, H * 0.62, H * 0.18, { font: FONT.din, color: '#2a1d14' })
      txt(g, 'INQUIRIES', W / 2, H * 0.84, H * 0.12, { font: FONT.helv, color: '#2a1d14' })
    }, 5.7, 2.15, -0.49, { ppm: 300, k: 0.9 })
    kit.lamp(5.7, 3.45, -0.5, 0.2, P.warm, 'on', { k: 2 })
    kit.sign('sign', 1.0, 0.7, (g, W, H) => plate(g, W, H, [['2048', H * 0.5, FONT.din], ['bash', H * 0.24, FONT.mono]], { bg: P.cream, seed: 31 }), 7.6, 1.8, -0.54, { ppm: 300 })
    // the prompt sign on the roof edge: "$_" in amber tube
    kit.blk('paint', 0.2, 8.6, 0.6, 5.8, 11.4, 1.0, P.choc)
    kit.sign('signGlow', 5.4, 2.6, (g, W, H) => {
      txt(g, '$ _', W / 2, H * 0.55, H * 0.95, { font: FONT.mono, color: '#ffb54a' })
    }, 3.0, 10.0, 1.02, { ppm: 90, k: 2.2 })
    // the office's own blade: DEE · bash 2048 · PRIVATE INQUIRIES
    kit.blk('paint', 8.75, 2.6, -0.6, 9.0, 7.3, 1.4, P.choc)
    kit.atlas = cardAtlas
    for (const sx of [-1, 1])
      kit.sign('cardGlow', 1.9, 4.5, (g, W, H) => {
        g.fillStyle = '#2f1f15'
        g.fillRect(0, 0, W, H)
        g.strokeStyle = '#ffb54a'
        g.lineWidth = W * 0.03
        g.strokeRect(W * 0.06, W * 0.06, W * 0.88, H - W * 0.12)
        txt(g, 'bash', W / 2, H * 0.16, H * 0.12, { font: FONT.mono, color: '#ffb54a' })
        txt(g, '2048', W / 2, H * 0.34, H * 0.15, { font: FONT.din, color: '#efe3c4' })
        txt(g, 'PRIVATE', W / 2, H * 0.55, H * 0.075, { font: FONT.din, color: '#efe3c4', spacing: 3 })
        txt(g, 'INQUIRIES', W / 2, H * 0.64, H * 0.075, { font: FONT.din, color: '#efe3c4', spacing: 3 })
        txt(g, '$ _', W / 2, H * 0.83, H * 0.13, { font: FONT.mono, color: '#ffb54a' })
      }, 8.875 + sx * 0.13, 4.95, 0.4, { ppm: 110, ry: sx * Math.PI / 2, k: 0.95 })
    kit.atlas = atlas
    kit.pop()
  }

  // gabbyd's diary: a teleprinter on a balcony, the paper hanging to the street
  {
    const gx = 7.5, gz = -31
    kit.blk('concrete', gx - 4.2, HY + 13.4, gz + 0.8, gx + 4.2, HY + 14.2, gz + 3.8, P.concrete)
    kit.blk('paint', gx - 4.2, HY + 14.2, gz + 3.4, gx + 4.2, HY + 15.3, gz + 3.8, P.orange)
    for (let x = gx - 3.6; x < gx + 3.6; x += 1.6) kit.blk('glow', x, HY + 13.38, gz + 2.0, x + 1.0, HY + 13.4, gz + 2.3, '#ffd9a0', { k: 1.5 })
    kit.sign('sign', 8, 0.8, (g, W, H) => txt(g, "GABBYD'S DIARY  ·  WRITTEN EVERY TICK", W / 2, H / 2, H * 0.62, { font: FONT.din, color: '#f1e2bd', maxW: W * 0.96, spacing: 3 }), gx, HY + 14.75, gz + 3.82, { ppm: 90 })
    kit.push(M(gx, HY + 14.2, gz + 2.0, 0, 0, 0, 2.2, 2.2, 2.2))
    const tp = teleprinter(kit, { label: 'diary', paperBucket: 'paperG', seed: 9 })
    kit.pop()
    void tp
    const pts = []
    for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(gx, HY + 16.6 + Math.sin(i * 0.3) * 0.5, gz + 1.6 + i * 0.25))
    for (let i = 1; i <= 34; i++) {
      const f = i / 34
      pts.push(new THREE.Vector3(gx, HY + 16.6 - f * 16.1, gz + 3.8 + Math.sin(f * 4) * 0.4 + f * 1.4))
    }
    for (let f = 0; f < 14; f++) pts.push(new THREE.Vector3(gx, HY + 0.22 + f * 0.035, f % 2 ? gz + 4.0 : gz + 6.8))
    papers.paperG.push(ribbonGeo(pts, 0.84 * 2.2, 0.76 * 2.2 * 2))
    // the fd junction box on gabbyd's pilotis
    kit.blk('panel', 5.4, HY, -30.6, 7.0, HY + 1.6, -29.6, P.gold)
    kit.sign('sign', 1.3, 0.5, (g, W, H) => plate(g, W, H, [['fd  0 1 2 3', H * 0.5, FONT.mono]], { bg: P.cream, seed: 8 }), 6.2, HY + 1.25, -29.58, { ppm: 300 })
    for (let i = 0; i < 4; i++) kit.cyl('metal', 0.07, 0.07, 0.14, 5.7 + i * 0.2, HY + 0.6, -29.55, P.brass, { rx: Math.PI / 2, seg: 10 })
  }

  // the street's west terminus: a concrete arch with a lit enamel lintel
  {
    const ax = -70
    for (const z of [-30.2, -14.0]) kit.blk('concrete', ax - 0.6, HY, z - 0.6, ax + 0.6, HY + 10.5, z + 0.6, P.concreteL)
    kit.blk('concrete', ax - 0.8, HY + 7.6, -31, ax + 0.8, HY + 10.8, -13.2, P.concrete)
    kit.blk('paint', ax + 0.8, HY + 7.9, -29.6, ax + 0.86, HY + 10.4, -14.6, P.choc)
    kit.sign('signGlow', 14.6, 2.2, (g, W, H) => plate(g, W, H, [['PROCESS ROW', H * 0.5, FONT.din, { spacing: 10 }], ['RING 3  ·  USER SPACE  ·  NO ENTRY TO RING 0 EXCEPT BY SYSCALL', H * 0.16, FONT.helv]], { bg: '#f1e2bd', seed: 71 }), ax + 0.88, HY + 9.15, -22.1, { ppm: 60, ry: Math.PI / 2, k: 0.7 })
    kit.blk('glow', ax + 0.8, HY + 7.62, -29.4, ax + 1.0, HY + 7.7, -14.8, '#eaffef', { k: 2.2 })
  }
  // street furniture
  for (const x of [-56, -23, 4, 40, 66]) lampPost(kit, x, -19.0, HY, Math.PI)
  {
    // street sign
    kit.push(M(-22.5, HY, -27.6))
    kit.cyl('metal', 0.07, 0.07, 3.6, 0, 1.8, 0, P.choc, { seg: 8 })
    kit.sign('sign', 2.4, 0.42, (g, W, H) => plate(g, W, H, [['PROCESS ROW', H * 0.62, FONT.din, { spacing: 3 }]], { bg: P.cream, seed: 2 }), 1.2, 3.3, 0.05, { ppm: 300 })
    kit.sign('sign', 2.4, 0.42, (g, W, H) => plate(g, W, H, [['PROCESS ROW', H * 0.62, FONT.din, { spacing: 3 }]], { bg: P.cream, seed: 2 }), 1.2, 3.3, -0.05, { ppm: 300, ry: Math.PI })
    kit.sign('sign', 2.0, 0.36, (g, W, H) => plate(g, W, H, [['RING 3  ·  USER SPACE', H * 0.5, FONT.helv]], { bg: P.choc, fg: P.cream, seed: 2 }), 0.2, 2.8, 0.05, { ppm: 300, ry: Math.PI / 2 })
    kit.pop()
    // a public terminal booth: user space's telephone box
    kit.push(M(-26.2, HY + 0.18, -28.4, 0, 0.15, 0))
    kit.blk('concrete', -0.8, 0, -0.7, 0.8, 0.15, 0.7, P.concrete)
    for (const sx2 of [-1, 1]) kit.blk('concrete', sx2 * 0.75 - 0.07, 0.15, -0.7, sx2 * 0.75 + 0.07, 2.5, 0.7, P.concreteL)
    kit.blk('concrete', -0.75, 0.15, -0.7, 0.75, 2.5, -0.58, P.concreteL)
    kit.blk('concrete', -0.95, 2.5, -0.85, 0.95, 2.8, 0.85, P.concrete)
    kit.blk('panel', -0.95, 2.8, -0.2, 0.95, 3.2, 0.2, P.orange)
    kit.sign('sign', 1.7, 0.34, (g, W, H) => plate(g, W, H, [['TERMINAL  ·  tty7', H * 0.6, FONT.din, { spacing: 3 }]], { bg: P.cream, border: false, seed: 61 }), 0, 3.0, 0.21, { ppm: 300 })
    kit.blk('panel', -0.45, 0.15, -0.58, 0.45, 1.0, -0.1, P.beige)
    kit.box('panel', 0.6, 0.45, 0.5, 0, 1.3, -0.35, P.beige, -0.2)
    kit.sign('signGlow', 0.42, 0.3, (g, W, H) => {
      g.fillStyle = '#1a0f05'
      g.fillRect(0, 0, W, H)
      txt(g, 'login: _', W * 0.1, H * 0.35, H * 0.16, { font: FONT.mono, color: '#ffb040', align: 'left' })
      txt(g, 'tty7', W * 0.1, H * 0.6, H * 0.12, { font: FONT.mono, color: '#c07a20', align: 'left' })
    }, 0, 1.32, -0.09, { ppm: 500, rx: -0.2, k: 1.6 })
    kit.box('paint', 0.56, 0.04, 0.22, 0, 1.02, 0.05, P.choc, 0.15)
    kit.pop()
    // concrete bench
    kit.blk('concrete', -27.5, HY, -28.6, -27.0, HY + 0.45, -27.8, P.concreteL)
    kit.blk('concrete', -24.4, HY, -28.6, -23.9, HY + 0.45, -27.8, P.concreteL)
    kit.blk('concrete', -28, HY + 0.45, -28.7, -23.4, HY + 0.62, -27.7, P.concrete)
    // the /dev/null bin
    kit.cyl('concrete', 0.38, 0.34, 0.95, -0.6, HY + 0.48, -27.8, P.concreteL, { seg: 16 })
    kit.cyl('paint', 0.3, 0.3, 0.04, -0.6, HY + 0.96, -27.8, '#120b07', { seg: 16 })
    kit.sign('sign', 0.5, 0.14, (g, W, H) => plate(g, W, H, [['/dev/null', H * 0.7, FONT.mono]], { bg: P.cream, border: false }), -0.6, HY + 0.7, -27.41, { ppm: 600 })
    // bollards along the kerb
    for (let x = -78; x < 80; x += 4.2) {
      if (GATES.some((g) => Math.abs(g.x - x) < 4.5)) continue
      kit.cyl('concrete', 0.18, 0.22, 0.9, x, HY + 0.45, -18.0, P.concreteL, { seg: 10 })
    }
  }

  // ------------------------------------------------------------ THE PROPS at the street door of gate 1 write
  {
    // dmesg repeater teleprinter
    const tpM = M(10.6, HY + 0.05, -20.1, 0, 2.6, 0)
    kit.push(tpM)
    const tp = teleprinter(kit, { label: 'dmesg  ·  KERNEL LOG', paperBucket: 'paperK', seed: 4 })
    kit.blk('metal', -0.3, 0.02, -0.95, 0.3, 0.06, -0.55, P.steel)
    kit.blk('paint', -0.24, 0.06, -0.92, 0.24, 0.26, -0.58, '#ece5d0')
    kit.pop()
    papers.paperK.push(tp.geo.clone().applyMatrix4(tpM))
    // the df meter on a concrete post
    kit.push(M(17.2, HY + 0.05, -24.0, 0, Math.PI + 0.55, 0))
    kit.blk('concrete', -0.17, 0, -0.17, 0.17, 1.15, 0.17, P.concreteL)
    kit.blk('concrete', -0.3, 0, -0.3, 0.3, 0.2, 0.3, P.concrete)
    kit.cyl('metal', 0.8, 0.8, 0.2, 0, 1.85, 0, P.choc, { rx: Math.PI / 2, seg: 40 })
    kit.cyl('metal', 0.77, 0.77, 0.04, 0, 1.85, 0.09, '#cfc9bd', { rx: Math.PI / 2, seg: 40 })
    kit.sign('sign', 1.46, 1.46, (g, W, H) => drawGauge(g, W, H, { big: '31G', line: 'USED · 0 AVAIL' }), 0, 1.85, 0.115, { ppm: 440 })
    kit.cyl('metal', 0.77, 0.77, 0.04, 0, 1.85, -0.09, '#cfc9bd', { rx: Math.PI / 2, seg: 40 })
    kit.sign('sign', 1.46, 1.46, (g, W, H) => drawGauge(g, W, H, { big: '31G', line: 'USED · 0 AVAIL' }), 0, 1.85, -0.115, { ppm: 200, ry: Math.PI })
    kit.lamp(0.62, 2.48, 0.02, 0.07, P.alarm, 'alarm', { seed: 3, k: 4 })
    kit.pop()
    gaugeAt.push({ base: [17.2, HY + 0.05, -24.0], ry: Math.PI + 0.55, local: [0, 1.85 - 0.146, 0.135], len: 0.58 })
    gaugeAt.push({ base: [17.2, HY + 0.05, -24.0], ry: 0.55, local: [0, 1.85 - 0.146, 0.135], len: 0.58 })
    // the pneumatic intake (the SIGHUP telegram waiting on its lectern)
    kit.push(M(12.6, HY + 0.05, -23.0, 0, Math.PI - 0.35, 0))
    tubeIntake(kit, 5)
    kit.cyl('metal', 0.36, 0.36, 0.06, 0, 0.0, 0, P.steel, { seg: 20 })
    kit.pop()
    // spoiled errno cards at Dee's feet
    const enospc = (sd) => (g, W, H) => drawCard(g, W, H, { head: 'WRITE(3) 4096 BYTES  → RETURN', big: '-28 ENOSPC', sub: 'NO SPACE LEFT ON DEVICE', seed: sd, band: true, bg: '#d8c49a' })
    for (const [x, z, r, sd] of [[15.9, -24.4, 2.7, 12], [14.7, -25.3, 3.4, 13], [16.6, -23.2, 2.0, 14]])
      kit.sign('sign', 0.9, 0.4, enospc(sd), x, HY + 0.07 + sd * 0.001, z, { ppm: 700, rx: -Math.PI / 2, rz: r })
    // one card propped upright against the ticket machine, facing the street
    kit.sign('sign', 0.9, 0.4, enospc(15), 16.0, HY + 0.41, -19.535, { ppm: 800, ry: Math.PI })
    kit.box('metal', 0.08, 0.1, 0.03, 16.0, HY + 0.6, -19.55, P.brass)
  }

  // pneumatic tubes from the Signal Post up the wall, over the parapet, along the kerb to the intake
  for (let i = 0; i < 3; i++) {
    const d = i * 0.32
    const pts = [[-10.6 + d, 6.2, 0.4], [-10.6 + d, 6.2, WZ + 1.3 + d], [-10.6 + d, HY + 0.5 - d, WZ + 1.3 + d], [9.2 + d, HY + 0.5 - d, WZ + 1.3 + d], [9.2 + d, HY + 1.9 + d, WZ + 1.3 + d], [9.2 + d, HY + 1.9 + d, -13.8 - d], [9.2 + d, HY - 0.6, -13.8 - d]]
    kit.add('metal', pipe(pts, 0.11, 0.6), P.brass)
  }
  for (let x = -6; x < 9; x += 4) kit.blk('metal', x - 0.1, HY - 0.6, WZ + 0.8, x + 0.1, HY + 1.4, WZ + 2.2, P.steel)
  for (let y = 2; y < 19; y += 3) kit.blk('metal', -10.9, y, WZ, -9.5, y + 0.2, WZ + 1.5, P.steel)

  // ------------------------------------------------------------ THE RAISED FLOOR (kernel)
  kit.blk('tile', -80, -0.12, WZ, 80, 0, EZ, P.tile)
  // aisles: painted lines
  const aisle = (x0, z0, x1, z1) => kit.blk('paint', x0, 0, z0, x1, 0.012, z1, P.gold)
  aisle(-80, -3.6, 80, -3.35)
  aisle(-80, 31.0, 80, 31.25)
  aisle(-31, -3.4, -30.75, 31)
  aisle(1.4, -3.4, 1.65, 31)
  kit.sign('sign', 14, 1.6, (g, W, H) => txt(g, 'RING 0  ·  KERNEL', W / 2, H / 2 + 3, H * 0.9, { font: FONT.din, color: '#efe2c4', spacing: 12 }), -52, 0.02, -6.5, { ppm: 50, rx: -Math.PI / 2 })
  // the cut edge: tiles, the void with pedestals and cables, the structural slab
  kit.blk('paint', -80, -1.2, EZ - 3, 80, -0.12, EZ - 2.8, '#120b07')
  kit.blk('concrete', -80, -1.9, WZ, 80, -1.2, EZ, P.concreteD)
  for (let x = -79.7; x < 80; x += 0.6) {
    kit.blk('metal', x - 0.04, -1.2, EZ - 0.35, x + 0.04, -0.12, EZ - 0.27, P.steel)
    kit.blk('metal', x - 0.04, -1.2, EZ - 1.55, x + 0.04, -0.12, EZ - 1.47, P.steel)
  }
  for (let i = 0; i < 6; i++) kit.cyl('paint', 0.11, 0.11, 160, 0, -1.08 + (i % 2) * 0.2, EZ - 0.8 - i * 0.3, ['#2a2420', P.orange, '#4a5357', P.cream, '#2a2420', P.olive][i], { rz: Math.PI / 2, seg: 8 })
  kit.blk('metal', -80, -0.14, EZ - 0.05, 80, 0.02, EZ + 0.05, P.steel)
  // retaining wall down to the pit
  kit.blk('concrete', -80, PY, EZ - 2, 80, -1.9, EZ, P.concrete)

  // VFS: five cabinets, the root slash on the middle one
  {
    const names = [['DENTRY CACHE', 'dcache'], ['MOUNT TABLE', '/proc/mounts'], ['VFS', 'path resolution'], ['NAMEI', 'walk the path'], ['SUPERBLOCK', 'ext4 · nvme0n1p2']]
    const cols = [P.cream, P.orange, P.choc, P.orange, P.cream]
    for (let i = 0; i < 5; i++) {
      const x = -57.4 + i * 5.2
      const mid = i === 2
      kit.push(M(x, 0, 1.5))
      cabinet(kit, { w: 5.2, h: mid ? 15 : 12.5, d: 7.5, body: cols[i], trim: mid ? P.gold : P.cream, side: P.brown, seed: 40 + i, lampCols: mid ? 0 : 10, lampRows: 7, lampColor: (a, b, s) => (hash(s) < 0.25 ? P.green : P.amber), label: mid ? null : names[i][0], sub: names[i][1], reels: i === 0 || i === 4 ? { y0: 1.9, y1: 4.6, list: reels } : null })
      kit.pop()
    }
    // the root: a giant slash on the middle cabinet, traced in lamps
    kit.push(M(-47, 0, 5.3))
    kit.blk('paint', -2.45, 1.6, 0, 2.45, 12.6, 0.06, '#1c130d')
    kit.box('glow', 1.25, 9.6, 0.06, 0, 7.1, 0.07, '#ff8c1a', 0, 0, -0.34, { k: 1.0 })
    kit.box('metal', 1.55, 9.9, 0.04, 0, 7.1, 0.06, '#d6d0c4', 0, 0, -0.34)
    for (let i = 0; i < 13; i++) {
      const f = i / 12
      const sl = (f - 0.5) * 9.0
      for (const e of [-1, 1]) kit.lamp(Math.sin(0.34) * sl + Math.cos(0.34) * e * 1.0, 7.1 + Math.cos(0.34) * sl - Math.sin(0.34) * e * 1.0, 0.08, 0.17, P.amber, 'chase', { seed: 13 - i, rate: 0.6 })
    }
    kit.sign('sign', 5, 2, (g, W, H) => plate(g, W, H, [['VFS', H * 0.62, FONT.din, { spacing: 10 }], ['ROOT  /', H * 0.2, FONT.din, { spacing: 4 }]], { bg: P.gold, border: false, seed: 4 }), 0, 13.7, 0.06, { ppm: 120 })
    kit.sign('sign', 3.8, 0.5, (g, W, H) => plate(g, W, H, [['VIRTUAL FILE SYSTEM  ·  ROOT  /', H * 0.56, FONT.helv]], { bg: P.cream, border: false, seed: 4 }), 0, 1.3, 0.1, { ppm: 200 })
    kit.pop()
    // an operator's desk and chair in front of the root (character scale)
    kit.push(M(-47, 0, 7.8))
    kit.blk('panel', -1.4, 0, -0.4, 1.4, 0.74, 0.4, P.cream)
    kit.box('paint', 2.6, 0.06, 0.7, 0, 0.95, -0.25, P.brown, -0.5)
    for (let i = 0; i < 12; i++) kit.lamp(-1.1 + i * 0.2, 0.98, -0.18, 0.05, i % 4 === 0 ? P.green : P.amber, 'busy', { seed: 900 + i, rx: -0.5 })
    kit.cyl('paint', 0.28, 0.28, 0.1, 0, 0.48, 1.0, P.orange, { seg: 16 })
    kit.cyl('metal', 0.03, 0.03, 0.45, 0, 0.22, 1.0, P.steel, { seg: 6 })
    kit.box('paint', 0.5, 0.5, 0.08, 0, 0.82, 1.25, P.orange, -0.15)
    kit.pop()
    // the path, painted on the tiles like a road marking: it runs out of the
    // root toward the viewer, letters drawn long so they read at a glance
    const KC = [-30, 26], KV = [-47, 5.3]
    const along = (u) => [KC[0] + (KV[0] - KC[0]) * u, KC[1] + (KV[1] - KC[1]) * u]
    const rzP = Math.atan2(-(KV[0] - KC[0]), -(KV[1] - KC[1]))
    const steps = [['/', 0.82, 2.6, 4.4], ['var', 0.69, 3.2, 4.4], ['log', 0.56, 3.2, 4.4], ['gabbyd.log', 0.4, 5.6, 4.0]]
    steps.forEach(([sx, u, w, d], i) => {
      const last = i === steps.length - 1
      const [x, z] = along(u)
      kit.sign('sign', w, d, (g, W, H) => {
        txt(g, sx, W / 2, H / 2 + 4, H * 0.86, { font: FONT.din, color: last ? P.alarmPaint : '#3b2a1c', maxW: W * 0.96 })
        if (last) {
          g.strokeStyle = P.alarmPaint
          g.lineWidth = H * 0.07
          g.beginPath()
          g.moveTo(W * 0.02, H * 0.55)
          g.lineTo(W * 0.98, H * 0.45)
          g.stroke()
        }
      }, x, 0.02, z, { ppm: 40, rx: -Math.PI / 2, rz: rzP })
      if (!last) {
        const [ax, az] = along(u - 0.08)
        kit.sign('sign', 1.6, 1.6, (g, W, H) => txt(g, '›', W / 2, H / 2, H * 0.95, { font: FONT.helv, color: '#3b2a1c' }), ax, 0.02, az, { ppm: 50, rx: -Math.PI / 2, rz: rzP - Math.PI / 2 })
      }
    })
    {
      const [x, z] = along(0.29)
      kit.sign('sign', 6.4, 1.2, (g, W, H) => txt(g, 'name unlinked  ·  ino 2621447 lives on', W / 2, H / 2, H * 0.7, { font: FONT.mono, color: P.alarmPaint, maxW: W }), x, 0.02, z, { ppm: 70, rx: -Math.PI / 2, rz: rzP })
    }
  }

  // Signal Post: the pneumatic telegram exchange
  {
    kit.push(M(-10, 0, -0.6))
    cabinet(kit, { w: 6, h: 6.2, d: 3.6, body: P.olive, trim: P.cream, side: P.brown, seed: 60, lampCols: 9, lampRows: 2, lampColor: P.amber, label: 'SIGNAL POST', sub: 'telegrams · SIGTERM SIGHUP SIGKILL' })
    // capsule rack on the front
    for (let i = 0; i < 6; i++) {
      kit.cyl('metal', 0.14, 0.14, 0.8, -1.8 + i * 0.7, 1.8, 2.0, P.brass, { seg: 12 })
      kit.cyl('paint', 0.15, 0.15, 0.12, -1.8 + i * 0.7, 2.25, 2.0, [P.brown, P.gold, P.olive, P.cream, P.orange, P.choc][i], { seg: 12 })
    }
    kit.blk('metal', -2.4, 1.35, 1.8, 2.4, 1.45, 2.3, P.steel)
    kit.pop()
  }

  // /proc: Pip's pigeonhole wall
  const PIDS = [1, 2, 311, 512, 655, 702, 777, 811, 903, 977, 1022, 1144, 1190, 1312, 1400, 1438, 1501, 1622, 1701, 1800, 1902, 2048, 2101, 2203, 2290, 2311, 2404, 2555, 2610, 2777, 2808, 2950, 3003, 3120, 3301, 3404, 3511, 3678, 3702, 3890, 4407, 4410, 4512, 4630, 4801]
  {
    kit.push(M(-22, 0, -0.6, 0, 0.6, 0))
    kit.blk('panel', -4.2, 0, -2.4, 4.2, 7.2, -0.62, P.cream)
    kit.blk('panel', -4.4, 7.2, -2.6, 4.4, 7.7, 0.4, P.orange)
    kit.blk('paint', -4.6, 4.7, -0.2, 4.6, 5.0, 1.6, P.brown)
    kit.sign('sign', 4.6, 1.3, (g, W, H) => plate(g, W, H, [['/proc', H * 0.66, FONT.mono]], { bg: P.choc, fg: '#f0e2c0', border: false, seed: 5 }), 0, 6.0, 0.02, { ppm: 140 })
    // the grid: 9 x 5 cubbies
    const cw = 0.86, chh = 0.72, gx0 = -cw * 4.5, gy0 = 0.95
    kit.blk('paint', gx0 - 0.1, gy0 - 0.1, -0.66, -gx0 + 0.1, gy0 + chh * 5 + 0.1, -0.6, '#24170e')
    kit.blk('panel', -4.2, 0, -0.62, 4.2, gy0 - 0.1, 0, P.cream)
    kit.blk('panel', -4.2, gy0 + chh * 5 + 0.1, -0.62, 4.2, 7.2, 0, P.cream)
    for (const sg of [-1, 1]) kit.blk('panel', sg > 0 ? -gx0 + 0.1 : -4.2, gy0 - 0.1, -0.62, sg > 0 ? 4.2 : gx0 - 0.1, gy0 + chh * 5 + 0.1, 0, P.cream)
    for (let r = 0; r <= 5; r++) kit.blk('paint', gx0 - 0.1, gy0 + r * chh - 0.04, -0.62, -gx0 + 0.1, gy0 + r * chh + 0.04, 0.02, P.brown)
    for (let c = 0; c <= 9; c++) kit.blk('paint', gx0 + c * cw - 0.04, gy0 - 0.1, -0.62, gx0 + c * cw + 0.04, gy0 + chh * 5 + 0.1, 0.02, P.brown)
    kit.blk('glow', gx0, 4.68, 0.6, -gx0, 4.72, 0.9, '#fff4dc', { k: 1.4 })
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 9; c++) {
        const pid = PIDS[(4 - r) * 9 + c]
        const x = gx0 + (c + 0.5) * cw, y = gy0 + r * chh
        const hot = pid === 1312
        // a stack of cards in every hole
        const n = 2 + Math.floor(hash(pid) * 5)
        kit.blk('paint', x - 0.3, y + 0.04, -0.5, x + 0.3, y + 0.04 + n * 0.035, -0.12, '#e9ddc0')
        kit.sign('sign', cw - 0.3, 0.13, (g, W, H) => plate(g, W, H, [[String(pid), H * 0.8, FONT.din]], { bg: hot ? P.gold : P.cream, border: false, dirt: 0.04, seed: pid }), x, y + 0.115, 0.03, { ppm: 400 })
        if (hot) {
          // a lit cubby: the one Dee asked about
          kit.blk('glow', x - cw / 2 + 0.05, y + 0.05, -0.6, x + cw / 2 - 0.05, y + chh - 0.05, -0.58, '#ffb54a', { k: 2.2 })
          for (const sx of [-1, 1]) kit.blk('glow', x + sx * (cw / 2 - 0.07) - 0.02, y + 0.05, -0.6, x + sx * (cw / 2 - 0.07) + 0.02, y + chh - 0.05, 0, '#ffb54a', { k: 1.6 })
          kit.blk('glow', x - cw / 2 + 0.05, y + chh - 0.09, -0.6, x + cw / 2 - 0.05, y + chh - 0.05, 0, '#ffd59a', { k: 1.6 })
          kit.lamp(x + cw / 2 - 0.14, y + chh - 0.14, 0.02, 0.06, P.amber, 'on', { k: 3 })
          // the card pulled half out: fd/3 -> (deleted)
          kit.sign('sign', 0.62, 0.28, (g, W, H) => {
            drawCard(g, W, H, { head: '/proc/1312/fd/3', seed: 21 })
            g.fillStyle = 'rgba(239,228,198,0.9)'
            g.fillRect(W * 0.06, H * 0.34, W * 0.9, H * 0.5)
            txt(g, '-> /var/log/gabbyd.log', W * 0.08, H * 0.48, H * 0.12, { font: FONT.mono, align: 'left', color: '#2a1d14', maxW: W * 0.86 })
            txt(g, '(deleted)', W * 0.08, H * 0.7, H * 0.17, { font: FONT.mono, align: 'left', color: P.alarmPaint })
            g.strokeStyle = P.alarmPaint
            g.lineWidth = H * 0.06
            g.strokeRect(H * 0.03, H * 0.03, W - H * 0.06, H - H * 0.06)
          }, x, y + 0.34, 0.26, { ppm: 900, rx: -0.75 })
        }
      }
    // Pip's counter
    kit.blk('panel', -2.6, 0, 1.1, 2.6, 1.05, 1.9, P.gold)
    kit.blk('paint', -2.7, 1.05, 1.0, 2.7, 1.12, 2.0, P.brown)
    kit.sign('sign', 3.2, 0.42, (g, W, H) => plate(g, W, H, [['PIP  ·  ASK AT THE WINDOW  ·  READ ONLY', H * 0.42, FONT.din]], { bg: P.cream, seed: 7 }), 0, 0.62, 1.91, { ppm: 300 })
    kit.lamp(-2.2, 4.55, 1.2, 0.12, P.warm, 'on', { rx: Math.PI / 2, k: 3 })
    kit.lamp(2.2, 4.55, 1.2, 0.12, P.warm, 'on', { rx: Math.PI / 2, k: 3 })
    kit.pop()
  }

  // Task Hall: a long bank of lamps, one per task
  {
    kit.push(M(-51, 0, 24))
    cabinet(kit, { w: 16, h: 7.5, d: 4.2, body: P.gold, trim: P.cream, side: P.brown, seed: 80, lampCols: 32, lampRows: 9, lampMode: 'busy', lampColor: (a, b, s) => (hash(s) < 0.15 ? P.green : hash(s + 1) < 0.3 ? P.warm : P.amber), label: 'TASK HALL', sub: 'task_struct · one lamp per task', louvre: true })
    kit.sign('sign', 3.4, 5.2, (g, W, H) => plate(g, W, H, [['TASK', H * 0.16, FONT.din, { spacing: 6 }], ['HALL', H * 0.16, FONT.din, { spacing: 6 }], ['one lamp', H * 0.07, FONT.helv], ['per task', H * 0.07, FONT.helv], ['PID 1 · 1312 · 2048', H * 0.06, FONT.mono]], { bg: P.cream, seed: 81 }), 8.06, 3.7, 0, { ppm: 90, ry: Math.PI / 2 })
    kit.pop()
  }

  // the scheduler's clock tower
  const clock = { hands: [] }
  {
    kit.push(M(-68, 0, 22))
    cabinet(kit, { w: 6, h: 27, d: 6, body: P.orange, trim: P.cream, side: P.choc, seed: 90, lampCols: 4, lampRows: 10, lampMode: 'chase', lampColor: P.amber, label: null, louvre: true })
    kit.cyl('metal', 2.6, 2.6, 0.3, 0, 21, 3.1, P.choc, { rx: Math.PI / 2, seg: 40 })
    kit.sign('sign', 4.8, 4.8, (g, W, H) => {
      g.fillStyle = '#efe4c6'
      g.beginPath()
      g.arc(W / 2, H / 2, W / 2 - 3, 0, 7)
      g.fill()
      g.fillStyle = '#2a1d14'
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2
        const l = i % 5 === 0 ? 0.1 : 0.04
        g.save()
        g.translate(W / 2, H / 2)
        g.rotate(a)
        g.fillRect(-W * 0.006, -W * 0.46, W * 0.012, W * l)
        g.restore()
      }
      txt(g, 'SCHED', W / 2, H * 0.32, W * 0.09, { font: FONT.din, spacing: 4 })
      txt(g, 'HZ 250', W / 2, H * 0.7, W * 0.06, { font: FONT.helv })
      txt(g, 'CFS', W / 2, H * 0.77, W * 0.05, { font: FONT.helv })
    }, 0, 21, 3.27, { ppm: 160 })
    kit.sign('sign', 4.4, 1.0, (g, W, H) => plate(g, W, H, [['CLOCK TOWER', H * 0.6, FONT.din, { spacing: 4 }]], { bg: P.cream, seed: 9 }), 0, 3.2, 3.05, { ppm: 120 })
    // belfry lamp
    kit.blk('concrete', -2, 27, -2, 2, 28.2, 2, P.concreteL)
    kit.cyl('glass', 0.9, 0.9, 1.4, 0, 28.9, 0, '#7a4a14', { seg: 16 })
    kit.lamp(0, 28.9, 0.9, 0.7, P.amber, 'on', { k: 2.5 })
    kit.pop()
    for (const [len, w, sp] of [[1.6, 0.16, 0.05], [2.2, 0.1, 0.8]]) {
      const hg = new THREE.BoxGeometry(w, len, 0.06)
      hg.translate(0, len / 2 - 0.25, 0)
      const hm = new THREE.Mesh(hg, std({ color: '#2a1d14', vertexColors: false, roughness: 0.5 }))
      hm.position.set(-68, 21, 25.4)
      root.add(hm)
      clock.hands.push({ m: hm, sp })
    }
  }

  // the Inode Yard
  {
    const bodies = [P.cream, P.orange, P.gold, P.cream, P.olive, P.orange]
    const inos = [1310721, 1310722, 1310740, 2097153, 2097160, 2359297, 2621441, 2621447, 2621450, 2883585, 3145729, 3145733, 3407873, 3670017, 3932161]
    const links = [3, 1, 1, 2, 1, 1, 4, 0, 1, 1, 2, 1, 1, 1, 1]
    let k = 0
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 5; c++) {
        const x = 8 + c * 9, z = 4 + r * 9
        const del = x === DEL.x && z === DEL.z
        const ino = del ? DEL.ino : inos[k]
        kit.push(M(x, 0, z, 0, 0, 0))
        inodeHouse(kit, { ino, links: del ? 0 : links[k] || 1, body: bodies[(c + r * 2) % bodies.length], seed: 300 + k, deleted: del })
        kit.pop()
        // yard plot: a darker tile pad with a kerb
        kit.blk('paint', x - 2.6, 0, z - 2.2, x + 2.6, 0.02, z + 2.6, del ? '#4a3a30' : '#a8956f')
        k++
      }
    // yard gateway arch
    kit.push(M(35, 0, 29.6))
    for (const s of [-1, 1]) kit.blk('panel', s * 4.5 - 0.4, 0, -0.4, s * 4.5 + 0.4, 6.2, 0.4, P.brown)
    kit.blk('panel', -5.2, 6.2, -0.5, 5.2, 7.6, 0.5, P.orange)
    kit.sign('sign', 9.6, 1.2, (g, W, H) => plate(g, W, H, [['INODE YARD  ·  ext4  ·  nvme0n1p2', H * 0.56, FONT.din, { spacing: 2 }]], { bg: P.cream, seed: 15 }), 0, 6.9, 0.52, { ppm: 110 })
    kit.pop()
    // the deleted house's warning: scarlet tape crossed over its front, a beacon on the roof, a floor stencil
    for (const sgn of [-1, 1]) kit.box('paint', 3.0, 0.2, 0.04, DEL.x, 3.5, DEL.z + 1.47 + (sgn > 0 ? 0.01 : 0), P.alarmPaint, 0, 0, sgn * 0.6)
    kit.cyl('paint', 0.45, 0.45, 0.35, DEL.x + 0.9, 4.47, DEL.z, P.choc, { seg: 12 })
    kit.lamp(DEL.x + 0.9, 4.95, DEL.z, 0.55, P.alarm, 'alarm', { rx: -Math.PI / 2, k: 1.6, seed: 2 })
    kit.cyl('glow', 0.36, 0.36, 0.6, DEL.x + 0.9, 4.95, DEL.z, P.alarm, { seg: 16, k: 1.1 })
    kit.cyl('glass', 0.42, 0.42, 0.05, DEL.x + 0.9, 5.28, DEL.z, P.choc, { seg: 16 })
    kit.sign('sign', 5, 0.9, (g, W, H) => txt(g, 'LINKS 0  ·  HELD OPEN BY fd 3', W / 2, H / 2, H * 0.7, { font: FONT.din, color: '#c3150b', maxW: W }), DEL.x, 0.03, DEL.z + 3.6, { ppm: 100, rx: -Math.PI / 2 })
    // the 31G: the deleted file's pages, spilling out of the open door
    const pts = []
    const dx = DEL.x - 0.7
    for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(dx, 1.4 - i * 0.05, DEL.z + 0.4 + i * 0.25))
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 0.5
      pts.push(new THREE.Vector3(dx, 1.1 - Math.sin(a) * 0.95, DEL.z + 1.9 + Math.sin(a) * 0.6))
    }
    for (let f = 0; f < 26; f++) pts.push(new THREE.Vector3(dx, 0.08 + f * 0.045, f % 2 ? DEL.z + 2.6 : DEL.z + 5.4))
    papers.paperG.push(ribbonGeo(pts, 1.0, 2.0))
    // loose sheets about the yard
    for (let i = 0; i < 9; i++) {
      const a = hash(i * 3.3) * 6.28
      const r = 3 + hash(i * 5.1) * 4.5
      kit.sign('sign', 1.0, 0.7, (g, W, H) => {
        g.fillStyle = '#f2eee0'
        g.fillRect(0, 0, W, H)
        for (let y = 0; y < H; y += H / 4) {
          g.fillStyle = '#c9dfc0'
          g.fillRect(0, y, W, H / 8)
        }
        for (let l = 0; l < 6; l++) {
          g.fillStyle = 'rgba(40,30,20,0.6)'
          g.fillRect(W * 0.08, H * (0.12 + l * 0.14), W * (0.4 + hash(l + i) * 0.5), H * 0.04)
        }
      }, DEL.x + Math.cos(a) * r, 0.03 + i * 0.002, DEL.z + 3.5 + Math.sin(a) * r * 0.5, { ppm: 60, rx: -Math.PI / 2, rz: a })
    }
  }

  // cable-tray roads: open trenches in the raised floor, cables in ladder trays, grating crossings
  {
    const cc = ['#2a2420', P.orange, '#4a5357', P.cream, P.olive, '#2a2420', P.gold, P.brown]
    const road = (x0, z0, x1, z1, skip = []) => {
      const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0)
      const L = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0)
      kit.push(M((x0 + x1) / 2, 0, (z0 + z1) / 2, 0, alongX ? 0 : Math.PI / 2, 0))
      kit.blk('paint', -L / 2, 0, -1.3, L / 2, 0.006, 1.3, '#140d08')
      for (const s2 of [-1, 1]) {
        kit.blk('metal', -L / 2, 0, s2 * 1.3 - 0.08, L / 2, 0.05, s2 * 1.3 + 0.08, P.steel)
        kit.blk('paint', -L / 2, 0.0, s2 * 1.42 - 0.06, L / 2, 0.014, s2 * 1.42 + 0.06, P.gold)
      }
      for (let u = -L / 2; u <= L / 2; u += 0.6) kit.blk('metal', u - 0.03, 0.006, -1.2, u + 0.03, 0.03, 1.2, '#5e574d')
      for (let i = 0; i < 8; i++) kit.cyl('paint', 0.13, 0.13, L, 0, 0.05 + (i % 2) * 0.06, -1.0 + i * 0.285, cc[i], { rz: Math.PI / 2, seg: 6 })
      // grating crossings
      for (const u of skip) {
        kit.blk('metal', u - 1.2, 0.0, -1.45, u + 1.2, 0.16, 1.45, '#6a645a')
        for (let v = -1.4; v < 1.45; v += 0.2) kit.blk('metal', u - 1.2, 0.16, v, u + 1.2, 0.19, v + 0.05, P.steel)
      }
      kit.pop()
    }
    road(-80, 33.4, 80, 33.4, [-47, -22, 26, 60])
    road(-31, -4.4, -31, 32, [10.5 - 14, 24 - 14])
    road(1.6, -4.4, 1.6, 32, [10.5 - 14, 24 - 14])
    kit.sign('sign', 8, 1.0, (g, W, H) => txt(g, 'TRAY ROAD 3  ·  KEEP TILES DOWN', W / 2, H / 2, H * 0.7, { font: FONT.din, color: '#efe2c4', maxW: W }), -60, 0.02, 30.9, { ppm: 60, rx: -Math.PI / 2 })
  }

  // ------------------------------------------------------------ THE DRIVE PIT (hardware)
  kit.blk('tile', -80, PY - 0.2, EZ, 80, PY, 70, P.pit)
  kit.blk('tile', -80, PY - 0.2, 74.8, 80, PY, 112, P.pit)
  // the bus trench: the harbour's water, a channel of cables in front of the quay
  {
    const z0 = 70, z1 = 74.8
    kit.blk('matte', -80, PY - 2.2, z0, 80, PY - 2.0, z1, '#0a0604')
    for (const zz of [z0 - 0.2, z1]) kit.blk('concrete', -80, PY - 2.2, zz, 80, PY + 0.02, zz + 0.2, P.concreteD)
    kit.blk('metal', -80, PY, z0 - 0.4, 80, PY + 0.12, z0, P.gold)
    kit.blk('metal', -80, PY, z1, 80, PY + 0.12, z1 + 0.4, P.gold)
    const cc = ['#2a2420', P.orange, '#4a5357', '#8a7a5a', P.olive, '#2a2420', P.mustard, '#3a2a20']
    for (let i = 0; i < 16; i++) {
      const r = 0.26 + hash(i) * 0.14
      kit.cyl('matte', r, r, 160, 0, PY - 1.7 + (i % 3) * 0.36 + hash(i * 3) * 0.12, z0 + 0.4 + (i % 8) * 0.55, cc[i % cc.length], { rz: Math.PI / 2, seg: 10 })
    }
    for (const x of [-44, -10, 24, 56]) {
      kit.blk('metal', x - 1.6, PY - 0.08, z0 - 0.4, x + 1.6, PY + 0.02, z1 + 0.4, '#6a645a')
      for (let z = z0 - 0.3; z < z1 + 0.4; z += 0.3) kit.blk('metal', x - 1.6, PY + 0.02, z, x + 1.6, PY + 0.07, z + 0.06, P.steel)
      for (const s2 of [-1, 1]) {
        kit.blk('metal', x + s2 * 1.6 - 0.05, PY + 1.0, z0 - 0.4, x + s2 * 1.6 + 0.05, PY + 1.08, z1 + 0.4, P.gold)
        kit.blk('metal', x + s2 * 1.6 - 0.04, PY + 0.5, z0 - 0.4, x + s2 * 1.6 + 0.04, PY + 0.55, z1 + 0.4, P.gold)
        for (let z = z0 - 0.4; z <= z1 + 0.41; z += (z1 - z0 + 0.8) / 4) kit.blk('metal', x + s2 * 1.6 - 0.05, PY, z - 0.05, x + s2 * 1.6 + 0.05, PY + 1.08, z + 0.05, P.gold)
      }
    }
    kit.sign('sign', 10, 1.4, (g, W, H) => txt(g, 'BUS  0000:00', W / 2, H / 2 + 3, H * 0.85, { font: FONT.din, color: '#e2d2ae', spacing: 10 }), -26, PY + 0.02, 67.6, { ppm: 50, rx: -Math.PI / 2 })
    kit.sign('sign', 10, 1.0, (g, W, H) => txt(g, 'DRIVE PIT  ·  HARDWARE  ·  MIND THE BUS', W / 2, H / 2, H * 0.6, { font: FONT.din, color: '#e2d2ae', maxW: W }), 30, PY + 0.02, 67.8, { ppm: 50, rx: -Math.PI / 2 })
  }

  // nvme0: a disk-pack drive under a dome
  const spin = []
  {
    const nx = NV.x, nz = NV.z
    kit.push(M(nx, PY, nz))
    cabinet(kit, { w: 16, h: 5.6, d: 11, body: P.cream, trim: P.brown, side: P.orange, seed: 120, lampCols: 16, lampRows: 2, lampMode: 'busy', lampColor: (a, b, s) => (b === 1 && a > 12 ? P.alarm : P.amber), label: null, louvre: true })
    kit.cyl('paint', 6.2, 6.4, 0.6, 0, 5.9, 0, P.choc, { seg: 48 })
    kit.cyl('metal', 6.4, 6.4, 0.12, 0, 6.25, 0, P.steel, { seg: 48 })
    // the access arm housing
    kit.blk('panel', 4.0, 5.6, -1.6, 7.6, 7.6, 1.6, P.orange)
    kit.box('metal', 3.6, 0.12, 0.5, 3.6, 7.0, 0, P.steel)
    // big plate
    kit.sign('sign', 5.2, 1.9, (g, W, H) => plate(g, W, H, [['nvme0', H * 0.56, FONT.mono, { weight: 'bold' }], ['DISK PACK DRIVE  ·  n1p2 ext4', H * 0.17, FONT.din]], { bg: P.cream, seed: 120 }), -4.4, 2.6, 5.57, { ppm: 110 })
    // the capacity meter on the drive's face
    kit.cyl('metal', 2.0, 2.0, 0.2, 4.6, 2.5, 5.55, P.choc, { rx: Math.PI / 2, seg: 40 })
    kit.cyl('metal', 2.06, 2.06, 0.08, 4.6, 2.5, 5.62, '#d6d0c4', { rx: Math.PI / 2, seg: 40, open: true })
    kit.sign('sign', 3.7, 3.7, (g, W, H) => drawGauge(g, W, H, { title: 'CAPACITY  nvme0n1p2', line: '31G OF 31G  ·  100%', big: '31G' }), 4.6, 2.5, 5.66, { ppm: 160 })
    gaugeAt.push({ base: [nx, PY, nz], ry: 0, local: [4.6, 2.5 - 0.37, 5.7], len: 1.36 })
    // a catwalk ladder
    for (let y = 0.3; y < 5.6; y += 0.4) kit.blk('metal', 7.0, y, 5.5, 7.8, y + 0.05, 5.6, P.steel)
    for (const s of [7.0, 7.8]) kit.blk('metal', s - 0.04, 0, 5.5, s + 0.04, 6.6, 5.6, P.steel)
    kit.pop()
    // the pack: platters on a spindle
    const pk = new Kit()
    pk.cyl('m', 0.5, 0.5, 4.0, 0, 2.0, 0, '#3a3530', { seg: 16 })
    for (let i = 0; i < 7; i++) {
      pk.cyl('m', 5.2, 5.2, 0.09, 0, 0.5 + i * 0.5, 0, '#8d877d', { seg: 64 })
      pk.cyl('m', 4.95, 4.95, 0.1, 0, 0.5 + i * 0.5, 0, '#5a4535', { seg: 64 })
      pk.box('m', 4.4, 0.105, 0.14, 2.8, 0.5 + i * 0.5, 0, '#c9b893')
    }
    pk.cyl('m', 1.2, 1.2, 0.3, 0, 4.1, 0, P.orange, { seg: 24 })
    const pmesh = new THREE.Mesh(mergeAll(pk, 'm'), std({ roughness: 0.25, metalness: 0.6, envMapIntensity: 1.2 }))
    pmesh.position.set(nx, PY + 6.3, nz)
    pmesh.castShadow = true
    root.add(pmesh)
    spin.push({ m: pmesh, sp: 2.2 })
    // the dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.2, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#d8c8a8', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1.5 }))
    dome.position.set(nx, PY + 6.3, nz)
    root.add(dome)
    // the head comb sweeping in
    const comb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 0.25), std({ color: '#b8ae9a', vertexColors: false, roughness: 0.4, metalness: 0.7 }))
    comb.geometry.translate(-2.1, 0, 0)
    comb.position.set(nx + 5.4, PY + 8.2, nz)
    root.add(comb)
    spin.push({ m: comb, comb: true })
  }

  // st0: the tape drives
  for (let i = 0; i < 4; i++) {
    const x = 14 + i * 8.2
    kit.push(M(x, PY, 58))
    cabinet(kit, { w: 7.2, h: 10, d: 4.4, body: i % 2 ? P.cream : P.beige, trim: P.brown, side: P.orange, seed: 140 + i, lampCols: 8, lampRows: 1, lampMode: 'busy', lampColor: P.amber, label: null, reels: { y0: 5.2, y1: 8.6, list: reels }, louvre: false })
    // vacuum columns with tape loops
    for (const s of [-1, 1]) {
      kit.blk('paint', s * 1.6 - 0.55, 1.0, 2.2, s * 1.6 + 0.55, 4.6, 2.25, P.steel)
      kit.blk('glass', s * 1.6 - 0.45, 1.1, 2.23, s * 1.6 + 0.45, 4.5, 2.27, '#2a1d14')
      const loop = 2.0 + hash(i * 7 + s) * 1.6
      kit.blk('paint', s * 1.6 - 0.36, 4.5 - loop, 2.27, s * 1.6 - 0.3, 4.5, 2.29, '#3a271b')
      kit.blk('paint', s * 1.6 + 0.3, 4.5 - loop, 2.27, s * 1.6 + 0.36, 4.5, 2.29, '#3a271b')
      kit.blk('paint', s * 1.6 - 0.36, 4.5 - loop - 0.06, 2.27, s * 1.6 + 0.36, 4.5 - loop, 2.29, '#3a271b')
    }
    kit.sign('sign', 2.2, 0.62, (g, W, H) => plate(g, W, H, [[`st0 · ${i}`, H * 0.6, FONT.mono]], { bg: P.cream, seed: 140 + i }), 0, 9.1, 2.24, { ppm: 160 })
    kit.pop()
  }
  kit.sign('sign', 12, 1.6, (g, W, H) => plate(g, W, H, [['st0  ·  TAPE LIBRARY', H * 0.6, FONT.din, { spacing: 6 }]], { bg: P.brown, fg: P.cream, seed: 141 }), 26.3, PY + 11.4, 60.25, { ppm: 70 })
  kit.blk('paint', 10, PY + 10.4, 59.9, 42.6, PY + 12.3, 60.2, P.brown)

  // the IRQ exchange: a patch switchboard with cords
  {
    kit.push(M(-33, PY, 53))
    kit.blk('panel', -9, 0, -1.6, 9, 1.0, 1.6, P.brown)
    kit.blk('panel', -9, 1.0, -1.0, 9, 8.0, 0.6, P.cream)
    kit.box('panel', 18, 0.2, 1.6, 0, 2.6, 1.2, P.brown, 0.3)
    kit.blk('paint', -8.4, 3.2, 0.6, 8.4, 7.4, 0.66, '#2a1a10')
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 6; j++) kit.lamp(-7.9 + i * 0.69, 3.55 + j * 0.66, 0.66, 0.16, P.amber, hash(i * 7 + j) < 0.35 ? 'blink' : 'off', { seed: 2000 + i * 6 + j, dim: 0.03 })
    kit.sign('sign', 7, 0.9, (g, W, H) => plate(g, W, H, [['IRQ EXCHANGE', H * 0.62, FONT.din, { spacing: 6 }]], { bg: P.gold, seed: 161 }), 0, 8.6, 0.0, { ppm: 110 })
    kit.blk('panel', -3.8, 8.0, -0.6, 3.8, 9.2, -0.1, P.brown)
    // cords
    const cc = [P.orange, P.gold, P.olive, P.cream, '#2a2420', P.brown]
    for (let i = 0; i < 14; i++) {
      const a = Math.floor(hash(i * 3.1) * 24), b = Math.floor(hash(i * 5.7) * 24)
      const ja = Math.floor(hash(i * 1.3) * 6), jb = Math.floor(hash(i * 9.1) * 6)
      const pa = new THREE.Vector3(-7.9 + a * 0.69, 3.55 + ja * 0.66, 0.8)
      const pb = new THREE.Vector3(-7.9 + b * 0.69, 3.55 + jb * 0.66, 0.8)
      const sag = Math.min(pa.y, pb.y) - 1.2 - Math.abs(a - b) * 0.12
      const c = new THREE.CatmullRomCurve3([pa, new THREE.Vector3(pa.x, pa.y - 0.3, 1.0), new THREE.Vector3((pa.x + pb.x) / 2, Math.max(1.6, sag), 1.4), new THREE.Vector3(pb.x, pb.y - 0.3, 1.0), pb])
      kit.add('paint', new THREE.TubeGeometry(c, 24, 0.05, 5), cc[i % cc.length])
    }
    kit.pop()
  }

  // the boot beacon: a concrete column with a rotating amber lamp
  const beacon = {}
  {
    kit.push(M(-50, PY, 66))
    kit.blk('concrete', -1.4, 0, -1.4, 1.4, 14, 1.4, P.concreteL)
    kit.blk('concrete', -2, 14, -2, 2, 14.6, 2, P.concrete)
    kit.cyl('glass', 1.1, 1.1, 2.0, 0, 15.6, 0, '#a0601a', { seg: 24 })
    kit.cyl('paint', 1.3, 1.3, 0.4, 0, 16.8, 0, P.choc, { seg: 24 })
    kit.sign('sign', 2.4, 0.8, (g, W, H) => plate(g, W, H, [['BOOT', H * 0.7, FONT.din, { spacing: 8 }]], { bg: P.cream, seed: 171 }), 0, 12.4, 1.42, { ppm: 110 })
    kit.sign('sign', 2.4, 0.5, (g, W, H) => plate(g, W, H, [['BEACON · BIOS → GRUB → vmlinuz', H * 0.45, FONT.helv]], { bg: P.choc, fg: P.cream, border: false, seed: 171 }), 0, 11.6, 1.42, { ppm: 160 })
    kit.pop()
    const bg = new THREE.Group()
    bg.position.set(-50, PY + 15.6, 66)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.amber).multiplyScalar(6), toneMapped: false }))
    bg.add(bulb)
    const refl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.6, 20, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#d8d0c0', metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide }))
    bg.add(refl)
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.amber).multiplyScalar(0.35), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
    beam.geometry.translate(0, -7, 0)
    beam.rotation.z = Math.PI / 2
    root.add(bg)
    beacon.g = bg
  }

  // swap: a magnetic drum store lying in its cradle
  {
    kit.push(M(-64, PY, 56))
    for (const s2 of [-1, 1]) {
      kit.blk('panel', s2 * 6.4 - 0.7, 0, -3.4, s2 * 6.4 + 0.7, 4.2, 3.4, P.brown)
      kit.cyl('metal', 0.9, 0.9, 0.5, s2 * 6.4 + s2 * 0.9, 4.2, 0, P.steel, { rz: Math.PI / 2, seg: 20 })
    }
    kit.blk('panel', -6.4, 0, -2.4, 6.4, 1.2, 2.4, P.orange)
    kit.blk('panel', -5.8, 7.5, -0.5, 5.8, 8.3, 0.5, P.cream)
    for (let i = 0; i < 18; i++) kit.blk('metal', -5.4 + i * 0.63, 7.2, -0.25, -5.2 + i * 0.63, 7.5, 0.25, P.steel)
    kit.sign('sign', 5.2, 1.2, (g, W, H) => plate(g, W, H, [['swap  ·  DRUM STORE', H * 0.5, FONT.din, { spacing: 3 }], ['/dev/nvme0n1p3', H * 0.24, FONT.mono]], { bg: P.cream, seed: 180 }), 0, 2.4, 3.42, { ppm: 110 })
    kit.pop()
    const dk = new Kit()
    dk.cyl('d', 3.2, 3.2, 11.6, 0, 0, 0, '#8a8478', { rz: Math.PI / 2, seg: 40 })
    for (let i = 0; i < 9; i++) dk.cyl('d', 3.24, 3.24, 0.25, -5 + i * 1.25, 0, 0, i % 2 ? P.brown : '#c9b893', { rz: Math.PI / 2, seg: 40 })
    for (let i = 0; i < 6; i++) dk.box('d', 11.0, 0.3, 0.12, 0, Math.cos((i / 6) * Math.PI * 2) * 3.26, Math.sin((i / 6) * Math.PI * 2) * 3.26, '#2a1d14', (i / 6) * Math.PI * 2)
    const drum = new THREE.Mesh(mergeAll(dk, 'd'), std({ roughness: 0.3, metalness: 0.65, envMapIntensity: 1.1 }))
    drum.position.set(-64, PY + 4.2, 56)
    drum.castShadow = drum.receiveShadow = true
    root.add(drum)
    spin.push({ m: drum, drum: true })
  }

  // pit clutter: tape canisters, fanfold cartons, a trolley
  for (let i = 0; i < 7; i++) {
    const x = 50 + (i % 3) * 1.6, z = 64 + Math.floor(i / 3) * 1.6
    const n = 2 + Math.floor(hash(i * 4.4) * 5)
    for (let j = 0; j < n; j++) kit.cyl('paint', 0.62, 0.62, 0.12, x, PY + 0.06 + j * 0.13, z, j % 2 ? P.gold : P.cream, { seg: 20 })
  }
  for (let i = 0; i < 6; i++) {
    const x = -8 + i * 1.3
    kit.blk('paint', x, PY, 64.4, x + 1.1, PY + 0.7 + (i % 2) * 0.7, 65.6, '#9a7348')
    kit.sign('sign', 0.9, 0.3, (g, W, H) => plate(g, W, H, [['FANFOLD 14-7/8', H * 0.5, FONT.din]], { bg: '#c8a878', border: false, seed: i }), x + 0.55, PY + 0.45, 65.61, { ppm: 300 })
  }

  // ------------------------------------------------------------ the fd 3 cord: gabbyd -> gate 257 -> down the shaft -> the deleted house
  const cordMat = std({ color: P.gold, vertexColors: false, roughness: 0.45 })
  // the long run (down the 257 shaft and across the tiles) is built once; only
  // the street span between gabbyd's junction box and the gate sways
  const SA = new THREE.Vector3(6.3, HY + 0.6, -29.4), SB = new THREE.Vector3(15.6, HY + 0.4, -18.6)
  const run = [
    SB,
    new THREE.Vector3(16.1, HY + 0.15, -16.6),
    new THREE.Vector3(16.25, HY - 0.6, -12.6),
    new THREE.Vector3(16.25, HY - 4, -12.55),
    new THREE.Vector3(16.25, 11, -12.5),
    new THREE.Vector3(16.25, 2.0, -12.55),
    new THREE.Vector3(15.6, 0.12, -11.0),
    new THREE.Vector3(13.2, 0.12, -7.0),
    new THREE.Vector3(12.6, 0.12, -3.0),
    new THREE.Vector3(12.6, 0.12, 10),
    new THREE.Vector3(12.7, 0.12, 19),
    new THREE.Vector3(13.6, 0.12, 21.6),
    new THREE.Vector3(14.8, 0.5, 22.2),
    new THREE.Vector3(15.3, 1.0, 22.25),
  ]
  const cordRun = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(run, false, 'centripetal'), 220, 0.09, 7), cordMat)
  cordRun.castShadow = true
  root.add(cordRun)
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), cordMat)
  cord.castShadow = true
  root.add(cord)
  const setCord = (t) => {
    const sway = Math.sin(t * 1.3) * 0.12
    const span = []
    for (let i = 0; i <= 12; i++) {
      const f = i / 12
      const p = SA.clone().lerp(SB, f)
      p.y = Math.max(HY + 0.12, p.y - Math.sin(f * Math.PI) * 0.5)
      p.x += Math.sin(f * Math.PI) * sway
      span.push(p)
    }
    span.push(run[1])
    cord.geometry.dispose()
    const c = new THREE.CatmullRomCurve3(span, false, 'centripetal')
    cord.geometry = new THREE.TubeGeometry(c, 40, 0.09, 7)
  }
  // plug at the house, scarlet collar: the link that keeps it standing
  kit.cyl('metal', 0.16, 0.16, 0.4, 15.15, 1.0, DEL.z + 0.25, P.brass, { rz: Math.PI / 2, seg: 12 })
  kit.cyl('paint', 0.2, 0.2, 0.12, 14.92, 1.0, DEL.z + 0.25, P.alarmPaint, { rz: Math.PI / 2, seg: 12 })
  // tags
  const fdTag = (x, y, z, ry, txt2) =>
    kit.sign('sign', 0.7, 0.36, (g, W, H) => {
      g.fillStyle = P.gold
      g.fillRect(0, 0, W, H)
      g.strokeStyle = P.ink
      g.lineWidth = 4
      g.strokeRect(4, 4, W - 8, H - 8)
      txt(g, 'fd 3', W / 2, H * 0.4, H * 0.42, { font: FONT.din })
      txt(g, txt2, W / 2, H * 0.78, H * 0.2, { font: FONT.mono, maxW: W * 0.9 })
    }, x, y, z, { ppm: 500, ry })
  fdTag(6.9, HY + 1.05, -28.9, Math.PI - 0.4, 'gabbyd → ino 2621447')
  fdTag(13.2, 0.55, 20.7, 0.4, 'held by pid 1312')
  kit.cyl('metal', 0.02, 0.02, 0.4, 13.2, 0.3, 20.7, P.steel, { seg: 4 })

  // ------------------------------------------------------------ assemble
  atlas.tex.needsUpdate = true
  cardAtlas.tex.needsUpdate = true
  root.add(kit.build(mats))
  const lamps = kit.buildLamps()
  root.add(lamps)
  for (const [k, list] of Object.entries(papers)) {
    if (!list.length) continue
    const g = mergeGeoms(list)
    const m = new THREE.Mesh(g, paperMats[k])
    m.castShadow = m.receiveShadow = true
    root.add(m)
  }
  // gauge needles, pinned at 100%
  const needleMat = std({ color: '#1a120c', vertexColors: false, roughness: 0.5 })
  const needles = gaugeAt.map((gp) => {
    const grp = new THREE.Group()
    grp.position.set(...gp.base)
    grp.rotation.y = gp.ry
    const n = new THREE.Mesh(needleGeo(gp.len), needleMat)
    n.position.set(...gp.local)
    grp.add(n)
    root.add(grp)
    return n
  })
  // tape reels, one instanced draw
  const reelIM = new THREE.InstancedMesh(reelGeometry(), std({ roughness: 0.4, metalness: 0.4, envMapIntensity: 0.9 }), reels.length)
  reelIM.castShadow = true
  root.add(reelIM)
  const rot = new THREE.Matrix4()
  const setReels = (t) => {
    reels.forEach((r, i) => {
      // tape drives shuttle: a burst, a pause, a burst the other way
      const ph = t * 0.35 + hash(r.seed) * 3
      const dir = Math.sin(ph * 2.1) > 0 ? 1 : -1
      const ang = r.speed * (t * 1.5 + Math.sin(ph * 2.1) * 2 * dir)
      reelIM.setMatrixAt(i, r.m.clone().multiply(rot.makeRotationZ(ang)))
    })
    reelIM.instanceMatrix.needsUpdate = true
  }

  // ------------------------------------------------------------ light
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const hemi = new THREE.HemisphereLight('#e4ece6', '#4a3422', 0.45)
  root.add(hemi)
  const key = new THREE.DirectionalLight('#eef7f0', 2.6)
  key.position.set(30, 150, 70)
  key.target.position.set(0, 0, 0)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  Object.assign(key.shadow.camera, { left: -100, right: 100, top: 100, bottom: -100, near: 20, far: 320 })
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.04
  root.add(key, key.target)
  const pl = (c, i, x, y, z, d = 40) => {
    const l = new THREE.PointLight(c, i, d, 2)
    l.position.set(x, y, z)
    root.add(l)
    return l
  }
  const alarmLight = pl(P.alarm, 14, DEL.x + 0.9, 5.4, DEL.z - 0.5, 7)
  pl('#ffb050', 220, -47, 9, 14, 30) // VFS glow
  pl('#ffc070', 90, -35, HY + 5, -24, 20) // Dee's window spill
  pl('#ffd8a0', 3, 12.5, HY + 5.0, -25.5, 10) // the props corner
  pl('#f0f6ff', 450, -10, PY + 18, 66, 50) // pit floods
  pl('#f0f6ff', 300, -52, PY + 16, 62, 40)
  pl('#f0f6ff', 450, 26, PY + 18, 66, 50)
  pl('#ffb050', 200, 50, 6, -2, 26) // ring buffer printer
  pl('#ffe0b0', 30, -20.4, 4.0, 2.2, 12) // /proc counter
  for (const x of [-23, 4, 40]) pl('#e8f4ec', 70, x, HY + 5.2, -20.2, 18) // street lamps
  pl('#ffb060', 22, 14, HY + 3.6, -16.9, 9) // warm spill out of the write gate

  // ------------------------------------------------------------ the alarm state (t 21.5 to 34): the hall
  // tubes drop, scarlet beacons on the gatehouses sweep the room, a red wash
  // over terrace and floor. Normal running is everything else, stills use t = 2.
  const alarmCol = new THREE.Color(P.alarm)
  const bBulbMat = new THREE.MeshBasicMaterial({ color: alarmCol.clone().multiplyScalar(0.12), toneMapped: false })
  const bBeamMat = new THREE.MeshBasicMaterial({ color: alarmCol.clone().multiplyScalar(0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
  const beamGeo = new THREE.ConeGeometry(3.4, 30, 20, 1, true)
  beamGeo.translate(0, -15, 0)
  beamGeo.rotateZ(Math.PI / 2)
  const bulbGeo = new THREE.SphereGeometry(0.42, 16, 10)
  const beacons = GATES.map((g, i) => {
    const grp = new THREE.Group()
    grp.position.set(g.x, HY + 6.0, -15.2)
    grp.add(new THREE.Mesh(bulbGeo, bBulbMat))
    const beams = [0, Math.PI].map((ry) => {
      const b = new THREE.Mesh(beamGeo, bBeamMat)
      b.rotation.y = ry
      b.rotation.z = -0.12
      grp.add(b)
      return b
    })
    root.add(grp)
    return { grp, beams, ph: i * 1.3 }
  })
  const washT = pl(P.alarm, 0, 0, HY + 9, -20, 70)
  const washK = pl(P.alarm, 0, 0, 16, 14, 90)
  const alarmA = (t) => ease01((t - 20) / 1.5) * (1 - ease01((t - 34) / 1.5))

  // ------------------------------------------------------------ post: bloom, a 1974 film grade
  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(1)
  const rp = new RenderPass(scene, null)
  composer.addPass(rp)
  const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.55, 0.55, 0.92)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1280, 720) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uT; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        // warm print stock: lift the blacks toward umber, roll the highlights to cream
        c = mix(vec3(0.045,0.03,0.02), vec3(1.0,0.97,0.9), c);
        float l = dot(c, vec3(0.299,0.587,0.114));
        c = mix(vec3(l), c, 0.92);
        vec2 d = vUv - 0.5; d.x *= uRes.x / uRes.y;
        c *= 1.0 - smoothstep(0.35, 1.1, length(d)) * 0.55;
        c += (h(floor(vUv * uRes) + fract(uT * 7.13) * 91.0) - 0.5) * 0.035;
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
  composer.addPass(grade)

  // ------------------------------------------------------------ shots
  const shots = {
    wide: { pos: [14, 15, 98], target: [-6, 11, -6], fov: 48 },
    heights: { pos: [28, HY + 2.5, -22.6], target: [-4, HY + 6.6, -29.5], fov: 48 },
    boundary: { pos: [-1, 2.8, 19], target: [-6, 10.2, -12], fov: 56 },
    kernel: { pos: [-29, 4.2, 27], target: [-44.5, 5.2, 2.5], fov: 50 },
    harbour: { pos: [6, PY + 4.2, 86], target: [-12, PY + 4.0, 58], fov: 48 },
    props: { pos: [14.6, HY + 1.75, -28.6], target: [14.3, HY + 0.95, -19.6], fov: 54 },
    hero: { pos: [9.6, 1.5, 34.5], target: [14.8, 8.6, 0], fov: 54 },
  }

  const env = {
    background: new THREE.Color('#1b120c'),
    fog: new THREE.FogExp2('#2a2119', 0.0032),
    toneMapping: THREE.ACESFilmicToneMapping,
    exposure: 1.05,
    shadows: true,
  }

  function update(t) {
    lamps.update(t)
    ticker.set(t)
    paperMats.paperK.map.offset.y = -t * 0.12
    paperMats.paperG.map.offset.y = -t * 0.03
    setReels(t)
    setCord(t)
    for (const s of spin) {
      if (s.comb) s.m.position.x = NV.x + 5.4 - 0.8 - Math.sin(t * 1.7) * 0.8
      else if (s.drum) s.m.rotation.x = t * 1.1
      else s.m.rotation.y = t * s.sp
    }
    for (const h of clock.hands) h.m.rotation.z = -t * h.sp - (h.sp > 0.5 ? 1.2 : 2.4)
    beacon.g.rotation.y = t * 1.6
    for (const { m, g } of cages) if (g.cage === 'move') m.position.y = 9.55 - 9.5 * Math.cos(t * 0.4 + g.ph)
    const A = alarmA(t)
    alarmLight.intensity = (10 + 14 * Math.max(0, Math.sin(t * 5 + 2))) * (1 + 1.5 * A)
    mats.tube.color.setScalar(1 - 0.88 * A)
    key.intensity = 2.6 * (1 - 0.72 * A)
    hemi.intensity = 0.45 * (1 - 0.55 * A)
    bBulbMat.color.copy(alarmCol).multiplyScalar(0.12 + 0.95 * A)
    bBeamMat.opacity = 0.3 * A
    for (const b of beacons) {
      b.grp.rotation.y = t * 2.4 + b.ph
      for (const m of b.beams) m.visible = A > 0.002
    }
    washT.intensity = 380 * A * (0.75 + 0.25 * Math.sin(t * 4.8))
    washK.intensity = 900 * A * (0.75 + 0.25 * Math.sin(t * 4.8 + 1.4))
    grade.uniforms.uT.value = t
    needles.forEach((n, i) => (n.rotation.z = -0.35 * Math.PI + Math.sin(t * 23 + i) * 0.012 + 0.015))
  }

  return {
    root,
    env,
    shots,
    stands: [{ pos: DEE, facing: Math.PI + 0.15 }],
    update,
    render(r, s, c) {
      rp.scene = s
      rp.camera = c
      composer.render()
    },
    resize(w, h) {
      composer.setSize(w, h)
      bloom.resolution.set(w, h)
      grade.uniforms.uRes.value.set(w, h)
    },
  }
}

// ---------------------------------------------------------------- helpers
function ease01(x) {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}
function mergeGeoms(list) {
  const fixed = list.map((g) => {
    const n = g.index ? g.toNonIndexed() : g
    for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a)
    return n
  })
  return mergeGeometries(fixed)
}
function mergeAll(kit, bucket) {
  return mergeGeometries(kit.b.get(bucket))
}

// a pipe along a polyline with rounded corners
function pipe(pts, r, bend) {
  const V = pts.map((p) => new THREE.Vector3(...p))
  const path = new THREE.CurvePath()
  let prev = V[0].clone()
  for (let i = 1; i < V.length - 1; i++) {
    const a = V[i - 1], b = V[i], c = V[i + 1]
    const inn = b.clone().sub(a).normalize(), out = c.clone().sub(b).normalize()
    const r1 = Math.min(bend, a.distanceTo(b) / 2, b.distanceTo(c) / 2)
    const p1 = b.clone().addScaledVector(inn, -r1), p2 = b.clone().addScaledVector(out, r1)
    if (prev.distanceTo(p1) > 1e-3) path.add(new THREE.LineCurve3(prev, p1))
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2))
    prev = p2
  }
  path.add(new THREE.LineCurve3(prev, V.at(-1)))
  return new THREE.TubeGeometry(path, 120, r, 8)
}

// the lintel's moving-message display: a dot-matrix of amber lamps. Error
// lines (marked '!') run in the alarm red behind a bullet: the red channel of
// the text canvas carries amber dots, the green channel carries red ones.
function makeTicker(lines, len = 160, tall = 1.9) {
  const rows = 11
  const font = 'bold 11px "Helvetica Neue", Helvetica, Arial, sans-serif'
  const sep = '   ·   '
  const segs = lines.map((s) => (s.startsWith('!') ? { s: '●  [' + s.slice(1).replace(/^(\S+)\s+/, '$1]  '), err: true } : { s, err: false }))
  const c = document.createElement('canvas')
  const g = c.getContext('2d')
  g.font = font
  const wOf = (s) => g.measureText(s).width
  const total = Math.ceil(segs.reduce((a, x) => a + wOf(x.s) + wOf(sep), 0))
  c.width = Math.min(8192, total)
  c.height = rows
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, rows)
  g.font = font
  g.textBaseline = 'middle'
  let x = 0
  for (const sg of segs) {
    g.fillStyle = sg.err ? '#00ff00' : '#ff0000'
    g.fillText(sg.s, x, rows / 2 + 0.5)
    x += wOf(sg.s)
    g.fillStyle = '#ff0000'
    g.fillText(sep, x, rows / 2 + 0.5)
    x += wOf(sep)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.magFilter = tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.wrapS = THREE.RepeatWrapping
  const cols = Math.round((len / tall) * rows)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uText: { value: tex }, uOff: { value: 0 }, uCols: { value: cols }, uW: { value: c.width }, uRows: { value: rows } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D uText; uniform float uOff, uCols, uW, uRows; varying vec2 vUv;
      void main(){
        vec2 cell = vec2(vUv.x * uCols, vUv.y * uRows);
        vec2 id = floor(cell); vec2 f = fract(cell) - 0.5;
        float col = mod(id.x + uOff, uW);
        vec4 s = texture2D(uText, vec2((col + 0.5) / uW, (id.y + 0.5) / uRows));
        float dot = smoothstep(0.42, 0.3, length(f));
        vec3 amber = vec3(1.0, 0.5, 0.12);
        vec3 red = vec3(1.0, 0.0, 0.035);
        vec3 lit = s.g > 0.45 ? red * 1.05 : s.r > 0.45 ? amber * 4.0 : amber * 0.06;
        vec3 c = mix(vec3(0.03, 0.018, 0.01), lit, dot);
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
  return {
    mat,
    set(t) {
      // at t = 2 the line about the failed write sits over the write gate
      mat.uniforms.uOff.value = Math.floor(t * 18) + Math.floor(c.width * 0.32)
    },
  }
}
