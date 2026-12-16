// Vector Phosphor: Kernel City as traced by the beam of a calligraphic CRT.
// No surfaces to speak of: every building is line-work in P1 green on black,
// with black occluder fills so back lines vanish, a phosphor bloom, and the
// tube's glass (graticule, scanline weave, curvature) over the top. Kernel
// space is drawn brighter and denser than user space; the one hot red is
// reserved for deleted / error / privilege.
import * as THREE from 'three'
import { Draw, beamMaterial, setResolution, S, WIDTH } from './beam.js'
import { makePost } from './post.js'
import { textWidth } from './font.js'

export const meta = {
  id: 'phosphor',
  name: 'Vector Phosphor',
  pitch:
    'The city as a dual-trace vector scope draws it: user space beam-traced in long-persistence amber, the kernel below in brighter, denser P1 green, every building a luminous wire model over inky black with the beam dwelling bright at its corners. Signals and writes run the wires as bright pulses with afterglow tails, the whole film sits behind the etched graticule of a lab instrument, and the only red on the tube means deleted, error or privilege.',
  order: 15,
  legend: {
    'user space': 'Channel 1, the amber trace: a dim street of wire-frame houses, one per process, PID plates on the doors, eaves boards on gabbyd (1312) and bash (2048)',
    boundary: 'The privilege step: a sheer section-hatched face whose lip is the red dashed ring-3 line, measured by a pair of red scope cursors (RING 3 / RING 0, CPL 3 → 0)',
    syscall: 'Lattice lift shafts down the face, amber gates at the top headed by x86-64 number and name, green landings at the foot; a call in flight is a bright pulse in the shaft',
    kernel: 'Channel 2, the green trace, brightest and densest: VFS ring with its "/" monolith and path tree, the Inode Yard, the scheduler clock, Task Hall, Signal Post, Pip\'s /proc kiosk',
    hardware: 'The bus at the foot of the tube: a quay over a sea of travelling waveforms, the nvme0 freighter loaded with blocks, a big USE% panel meter pinned at 100%, the IRQ bell tower, the boot lighthouse sweeping like a radar scope',
    'file descriptor': 'A numbered overhead wire from a process to a cleat at the lip, then down to what it holds open; fd 3 is the brightest trace on the tube, a write pulse running it from 1312 to the dead file',
    signal: 'A telegram pulse with a phosphor afterglow tail, running the Signal Post\'s wires',
    'ring buffer': 'A crawling dmesg ticker on the scheduler\'s tower, and a green teleprinter at the lift heads with the latest lines on its paper',
    inode: 'A wire house with a plaque: inode number, links, size',
    'deleted / error / privilege': 'The one red beam: the links-0 house (flickering like a failing beam), the ENOSPC ticket, the ring-3 lip and cursors, the pinned gauge needles',
    errno: 'A punched return ticket, -28 ENOSPC, pinned on the board at the write lift',
    'the cast': 'Traced too: black bodies with an amber silhouette, the beam dwelling on eyes and buttons',
    persistence: 'Moving things leave afterglow: pulse tails, ghost needles at t − 0.04 i, the lighthouse fan',
  },
}

// ------------------------------------------------------------------ palette
const G = [0.2, 1.0, 0.34] // P1 green
const HOT = [0.7, 1.0, 0.76] // beam dwell, near white
const R = [1.0, 0.07, 0.05] // the one alarm
// the second channel: user space is traced in a long-persistence amber
const A = [1.0, 0.6, 0.13]
const AHOT = [1.0, 0.84, 0.52]
// the phosphor the shared builders draw in (switched per layer)
let PG = G
let PH = HOT
const phosphor = (amber) => {
  PG = amber ? A : G
  PH = amber ? AHOT : HOT
}
const hh = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// ------------------------------------------------------------------ layout
const UY = 28 // user space deck
const KY = 0 // kernel deck
const HY = -12 // quay
const SEA = -14
const FE = -46 // barrier face (z)
const KF = 22 // kernel front edge
const QF = 42 // quay front edge
const X0 = -76
const X1 = 76

// intensities per layer
const KU = 0.42
const KK = 1.0
const KH = 0.72

const GBX = -40 // gabbyd
const BSX = -27 // bash, next door
const PROMPT = 'DEE@KC:~$'
const PROMPT_X = -1.95

const LIFTS = [
  { x: -46, n: '1', name: 'WRITE', to: 'VFS', ph: 1.47 },
  { x: -34, n: '257', name: 'OPENAT', to: 'VFS', ph: 1.96 },
  { x: -24, n: '0', name: 'READ', to: 'VFS', ph: 4.0 },
  { x: -14, n: '89', name: 'READLINK', to: 'VFS', ph: 1.1 },
  { x: -2, n: '62', name: 'KILL', to: 'SIGNAL POST', ph: 3.3 },
  { x: 22, n: '39', name: 'GETPID', to: 'TASK HALL', ph: 5.2 },
  { x: 44, n: '56', name: 'CLONE', to: 'TASK HALL', ph: 0.7 },
]

const TICKER =
  '[51840.426295] EXT4-FS (NVME0N1P2): 100% FULL, 0 BLOCKS FREE   ·   [51840.426301] INODE 393219: NLINK 0, STILL OPEN (PID 1312 FD 3)   ·   [51840.426317] GABBYD[1312]: WRITE -28 ENOSPC   ·   [51840.431002] SCHED: 2048 BASH RUNNABLE   ·   '

// ------------------------------------------------------------------ builders
function windowGrid(d, hw, h, { door = true, k, seed = 0, lit = 0.35, blinds = false, floor = 3.1 }) {
  const nf = Math.max(1, Math.floor((h - 0.4) / floor))
  const cols = Math.max(1, Math.floor((hw * 2 - 1.2) / 2.3))
  const span = (cols - 1) * 2.3
  for (let f = 0; f < nf; f++) {
    const y0 = 0.9 + f * floor
    if (f > 0) d.col(PG, k * 0.5).w('f').seg(-hw, f * floor, 0.02, hw, f * floor, 0.02)
    for (let c = 0; c < cols; c++) {
      const x = -span / 2 + c * 2.3
      if (door && f === 0 && Math.abs(x) < 1.3) continue
      d.col(PG, k).w('t').rect(x - 0.55, y0, 1.1, 1.55, 0.03)
      d.seg(x, y0, 0.03, x, y0 + 1.55, 0.03)
      const on = hh(seed * 31 + f * 7 + c * 3.3) < lit
      if (on || blinds) {
        d.col(on ? PH : PG, on ? k * 0.75 : k * 0.4).w('f').hatch(x - 0.5, y0 + 0.05, x + 0.5, y0 + 1.5, blinds ? 0.16 : 0.2, 0, 0.04)
      }
      // sill
      d.col(PG, k).w('t').seg(x - 0.7, y0 - 0.08, 0.1, x + 0.7, y0 - 0.08, 0.1)
    }
  }
}

function door(d, k, pid, { w = 1.2, h = 2.3, x = 0 } = {}) {
  d.col(PG, k * 1.2).w('m').rect(x - w / 2, 0, w, h, 0.03)
  d.col(PG, k * 0.7).w('t').rect(x - w / 2 + 0.15, 0.2, w - 0.3, h - 0.55, 0.04)
  d.col(PH, k).w('t').circle(x + w / 2 - 0.22, 1.05, 0.05, 6, 0.05)
  if (pid) {
    // the PID plate above the door
    const pw = textWidth(pid, 0.22) + 0.3
    d.col(PH, k * 1.3).w('t').rect(x - pw / 2, h + 0.12, pw, 0.42, 0.05)
    d.text(pid, x, h + 0.22, 0.22, 'center', 0.06)
  }
}

function gableRoofHatch(d, hw, h, rh, dp, step, k) {
  d.col(PG, k * 0.55).w('f')
  for (let z = -dp + step / 2; z < 0; z += step) {
    d.seg(-hw, h, z, 0, h + rh, z)
    d.seg(hw, h, z, 0, h + rh, z)
  }
}

// a process house on the Heights (or any house): local origin at the
// centre-bottom of the front face, facing +z
function house(d, o) {
  const { w, dp, h, roof = 'gable', rh = 3, k = KU, pid, name, seed = 0, lit = 0.35, blinds = false, doorAt = 0 } = o
  const hw = w / 2
  const prof =
    roof === 'gable'
      ? [[-hw, 0], [hw, 0], [hw, h], [0, h + rh], [-hw, h]]
      : roof === 'saw'
        ? sawProfile(hw, h, rh)
        : [[-hw, 0], [hw, 0], [hw, h], [-hw, h]]
  d.col(PG, k).w('m').prism(prof, -dp, 0)
  if (roof === 'gable') gableRoofHatch(d, hw, h, rh, dp, 0.9, k)
  if (roof === 'flat') {
    // parapet + roof edge hatch
    d.col(PG, k).w('t').p2([[-hw, h + 0.6], [hw, h + 0.6]], false, 0)
    d.seg(-hw, h, 0, -hw, h + 0.6, 0).seg(hw, h, 0, hw, h + 0.6, 0)
    d.p2([[-hw, h + 0.6], [hw, h + 0.6]], false, -dp)
    d.seg(-hw, h + 0.6, 0, -hw, h + 0.6, -dp).seg(hw, h + 0.6, 0, hw, h + 0.6, -dp)
  }
  windowGrid(d, hw, h, { door: true, k, seed, lit, blinds })
  d.at(doorAt, 0, 0)
  door(d, k, pid)
  d.pop()
  if (name) {
    const tw = textWidth(name, 0.42) + 0.6
    const y = Math.min(h - 0.9, 3.25)
    d.col(PG, k * 1.25).w('t').rect(-tw / 2, y, tw, 0.75, 0.05)
    d.text(name, 0, y + 0.16, 0.42, 'center', 0.06)
  }
}

function sawProfile(hw, h, rh) {
  const n = 4
  const pts = [[-hw, 0], [hw, 0], [hw, h]]
  const step = (hw * 2) / n
  for (let i = n; i > 0; i--) {
    const xr = -hw + i * step
    pts.push([xr - step, h + rh])
    if (i > 1) pts.push([xr - step, h])
  }
  pts.push([-hw, h])
  // dedupe last if needed
  return pts
}

function lamp(d, x, y, z, k, side = 1) {
  d.at(x, y, z)
  d.col(PG, k).w('m').seg(0, 0, 0, 0, 4.3, 0).seg(0, 4.3, 0, 0.9 * side, 4.45, 0)
  d.w('t').seg(-0.15, 0, -0.15, 0.15, 0, 0.15).seg(-0.15, 0, 0.15, 0.15, 0, -0.15)
  d.at(0.9 * side, 3.85, 0)
  d.col(PH, k * 1.6).w('m').box(-0.25, 0, -0.25, 0.25, 0.55, 0.25, { fill: false })
  d.w('t').hatch(-0.2, 0.05, 0.2, 0.5, 0.08, 0, 0.26)
  d.col(PG, k * 0.22).w('f')
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    d.dash([0, 0, 0], [Math.cos(a) * 2.4, -3.82, Math.sin(a) * 2.4], 0.22, 0.28)
  }
  d.at(0, -3.82, 0)
  d.col(PG, k * 0.4).ring(2.4, 0, 36)
  d.pop()
  d.pop()
  d.pop()
}

function bench(d, x, y, z, ry, k) {
  d.at(x, y, z, ry)
  d.col(PG, k).w('t')
  for (const sx of [-0.8, 0.8]) {
    d.seg(sx, 0, 0, sx, 0.45, 0).seg(sx, 0.45, 0, sx, 0.9, -0.25).seg(sx, 0, -0.25, sx, 0.45, -0.25)
  }
  for (let i = 0; i < 3; i++) d.seg(-0.95, 0.45, -i * 0.12, 0.95, 0.45, -i * 0.12)
  for (let i = 0; i < 3; i++) d.seg(-0.95, 0.6 + i * 0.12, -0.27 - i * 0.04, 0.95, 0.6 + i * 0.12, -0.27 - i * 0.04)
  d.pop()
}

function streetSign(d, x, y, z, k, a, b) {
  d.at(x, y, z)
  d.col(PG, k).w('m').seg(0, 0, 0, 0, 3.4, 0)
  const wa = textWidth(a, 0.24) + 0.4
  d.w('t').rect(0, 2.9, wa, 0.45, 0.02)
  d.text(a, 0.2, 3.0, 0.24, 'left', 0.03)
  d.at(0, 0, 0, Math.PI / 2)
  const wb = textWidth(b, 0.24) + 0.4
  d.rect(0, 2.35, wb, 0.45, 0.02)
  d.text(b, 0.2, 2.45, 0.24, 'left', 0.03)
  d.pop()
  d.pop()
}

// a round panel meter, face toward local +z, centre at origin
function meter(d, r, k, { val = 1, label = '', sub = '', big = '' } = {}) {
  d.col(PG, k).w('m').circle(0, 0, r, 48, 0)
  d.w('t').circle(0, 0, r * 0.92, 48, 0.01)
  const a0 = Math.PI * 1.25
  const a1 = -Math.PI * 0.25
  for (let i = 0; i <= 20; i++) {
    const f = i / 20
    const a = a0 + (a1 - a0) * f
    const L = i % 5 === 0 ? 0.16 : 0.08
    d.col(f >= 0.9 ? R : PG, f >= 0.9 ? 1 : k).w('t')
    d.seg(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, 0.02, Math.cos(a) * r * (0.85 - L), Math.sin(a) * r * (0.85 - L), 0.02)
    if (i % 5 === 0) d.col(PG, k).text(String(i * 5), Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58 - r * 0.04, r * 0.08, 'center', 0.02)
  }
  // red zone arc
  d.col(R, 1).w('m')
  const pts = []
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (a1 - a0) * (0.9 + 0.1 * (i / 10))
    pts.push([Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88, 0.02])
  }
  d.poly(pts)
  d.col(PG, k).w('t')
  if (label) d.text(label, 0, r * 0.3, r * 0.09, 'center', 0.02)
  if (sub) d.text(sub, 0, -r * 0.42, r * 0.09, 'center', 0.02)
  if (big) d.col(R, 1).w('t').text(big, 0, -r * 0.68, r * 0.16, 'center', 0.02)
  d.col(PG, k).w('t').circle(0, 0, r * 0.06, 10, 0.03)
}

// ------------------------------------------------------------------ the take
export function make({ renderer }) {
  S.mats.length = 0
  renderer.localClippingEnabled = true
  const root = new THREE.Group()
  const d = new Draw()
  const dyn = {}

  // ============================================================ USER SPACE
  phosphor(true)
  // deck slab (and the solid rock of the step below it)
  d.col(PG, KU).w('m')
  d.box(X0, KY, -80, X1, UY, FE, { edges: false })
  d.poly([[X0, UY, -80], [X1, UY, -80], [X1, UY, FE], [X0, UY, FE]], true)
  // graticule dots on the deck
  {
    const pts = []
    for (let x = X0 + 1; x < X1; x += 2) for (let z = -79; z < FE; z += 2) if (z < -68.5 || z > -65) pts.push([x, UY + 0.02, z])
    d.dots(pts, PG, 0.12)
  }
  // street: kerbs, dashed centre line
  d.col(PG, KU * 0.9).w('t')
  d.seg(X0, UY + 0.15, -65, X1, UY + 0.15, -65).seg(X0, UY + 0.15, -57, X1, UY + 0.15, -57)
  d.seg(X0, UY, -65, X1, UY, -65).seg(X0, UY, -57, X1, UY, -57)
  d.col(PG, KU * 0.6).dash([X0, UY + 0.01, -61], [X1, UY + 0.01, -61], 2, 2)

  // the process houses (front face at z = -68)
  const HOUSES = [
    { x: -63, w: 17, dp: 11, h: 12, roof: 'flat', pid: '1', name: 'INIT', k: KU * 0.9, seed: 1 },
    { x: GBX, w: 12, dp: 10, h: 10.5, roof: 'gable', rh: 4.2, pid: '1312', k: KU * 1.2, seed: 2, lit: 0.8 },
    { x: BSX, w: 12, dp: 10, h: 8.6, roof: 'flat', pid: '2048', k: KU * 1.2, seed: 4, blinds: true, lit: 0.5 },
    { x: -13, w: 8, dp: 9, h: 7, roof: 'gable', rh: 3, pid: '412', name: 'CROND', seed: 3 },
    { x: 3, w: 9, dp: 9, h: 9, roof: 'gable', rh: 3.4, pid: '977', name: 'SSHD', seed: 5 },
    { x: 18, w: 10, dp: 10, h: 10, roof: 'flat', pid: '640', name: 'UDEVD', seed: 6 },
    { x: 33, w: 9, dp: 9, h: 12.5, roof: 'gable', rh: 3.6, pid: '882', name: 'DBUS', seed: 7 },
    { x: 50, w: 14, dp: 11, h: 8, roof: 'saw', rh: 2.2, pid: '1501', name: 'HTTPD', seed: 8 },
    { x: 67, w: 8, dp: 9, h: 6.5, roof: 'gable', rh: 2.6, pid: '2049', name: 'LESS', seed: 9 },
  ]
  for (const o of HOUSES) {
    d.at(o.x, UY, -68)
    house(d, o)
    d.pop()
  }
  // gabbyd: a big eaves board, chimney, loud-hailer on the ridge, a diary lectern by the door
  d.at(GBX, UY, -68)
  d.col(PH, KU * 2.0).w('m').box(-3.6, 8.8, -0.2, 3.6, 10.35, 0.06)
  d.w('b').text('GABBYD', 0, 9.35, 0.9, 'center', 0.1)
  d.col(PG, KU * 1.8).w('t').text('LOGGING DAEMON · PID 1312', 0, 8.95, 0.24, 'center', 0.1)
  d.col(PG, KU * 1.2).w('m').box(2.7, 12, -5, 3.7, 17.4, -4)
  d.w('t').hatch(2.7, 12.6, 3.7, 17.4, 0.6, 0, -3.99)
  d.at(-1.2, 13.6, -5, 0, 0, 0.5)
  d.w('m').circle(0, 0, 0.2, 10, 0).circle(1.2, 0.55, 0.85, 16, 0.3)
  d.seg(0, 0.2, 0, 1.2, 1.4, 0.3).seg(0, -0.2, 0, 1.2, -0.3, 0.3)
  d.pop()
  d.at(-3.6, 0, 1.6)
  d.col(PG, KU * 1.4).w('t').seg(0, 0, 0, 0, 1.1, 0).seg(-0.4, 1.0, -0.2, 0.4, 1.0, -0.2).seg(-0.4, 1.0, -0.2, -0.4, 1.25, 0.2).seg(0.4, 1.0, -0.2, 0.4, 1.25, 0.2)
  d.seg(-0.4, 1.25, 0.2, 0.4, 1.25, 0.2)
  d.seg(0, 1.0, -0.2, 0, 1.25, 0.2)
  d.col(PG, KU * 1.0).w('f')
  for (let i = 0; i < 5; i++) {
    d.seg(-0.35, 1.04 + i * 0.045, -0.15 + i * 0.07, -0.05, 1.04 + i * 0.045, -0.15 + i * 0.07)
    d.seg(0.05, 1.04 + i * 0.045, -0.15 + i * 0.07, 0.35, 1.04 + i * 0.045, -0.15 + i * 0.07)
  }
  d.pop()
  d.col(PG, KU * 1.4).w('t').text('DIARY', -3.6, 1.5, 0.16, 'center', 1.6)
  d.pop()
  // bash: an eaves board with the prompt, and the "$" blade sign
  d.at(BSX, UY, -68)
  d.col(PH, KU * 2.0).w('m').box(-4.6, 5.8, -0.2, 4.6, 8.35, 0.06)
  d.w('b').text('BASH', 0, 7.25, 0.8, 'center', 0.1)
  d.w('t').text(PROMPT, PROMPT_X, 6.45, 0.4, 'left', 0.1)
  d.col(PG, KU * 1.6).w('t').text('PRIVATE INQUIRIES · PID 2048', 0, 6.0, 0.22, 'center', 0.1)
  d.at(6.2, 4.6, 0.9)
  d.col(PG, KU * 1.4).w('m').seg(-0.2, 2.4, -0.9, 0, 2.4, 0).seg(-0.2, 0.2, -0.9, 0, 0.2, 0)
  d.at(0, 0, 0, Math.PI / 2)
  d.col(PH, 1.0).w('b').rect(-0.1, 0, 1.6, 2.6, 0)
  d.w('b').text('$', 0.8, 0.45, 1.7, 'center', 0.01)
  d.pop()
  d.pop()
  d.pop()
  // street furniture on the promenade
  for (let x = -70; x <= 70; x += 14) lamp(d, x, UY, -56, KU * 0.9, 1)
  for (let x = -63; x <= 70; x += 14) lamp(d, x, UY, -66.2, KU * 0.75, -1)
  bench(d, -30, UY, -50.5, Math.PI, KU)
  bench(d, 12, UY, -50.5, Math.PI, KU)
  streetSign(d, -20.5, UY, -56.8, KU * 1.1, 'DAEMON ROW', 'TERMINAL ROW')
  streetSign(d, 26, UY, -56.8, KU * 1.1, 'TERMINAL ROW', 'LIBRARY LANE')
  // post box
  d.at(8, UY, -57.5)
  d.col(PG, KU).w('t').cyl(0.32, 0, 1.25, { n: 14, rings: 3, verts: 6 })
  d.text('POST', 0, 0.85, 0.1, 'center', 0.33)
  d.pop()

  // railing along the lip, with gaps at the lift gates
  d.col(PG, KU * 0.8).w('t')
  {
    const gaps = LIFTS.map((l) => [l.x - 2.1, l.x + 2.1])
    let x = X0 + 1
    const inGap = (x) => gaps.some(([a, b]) => x > a && x < b)
    for (; x < X1; x += 1.6) {
      if (inGap(x) || inGap(x + 1.6)) continue
      d.seg(x, UY, FE - 0.5, x, UY + 1.05, FE - 0.5)
      d.seg(x, UY + 1.05, FE - 0.5, x + 1.6, UY + 1.05, FE - 0.5)
      d.seg(x, UY + 0.55, FE - 0.5, x + 1.6, UY + 0.55, FE - 0.5)
    }
  }

  // the rest of the city beyond the diorama: a dim far skyline (fog eats it)
  {
    const far = (z0, k, seed) => {
      d.col(PG, k).w('f')
      let x = -150
      let i = 0
      while (x < 150) {
        const w = 6 + hh(seed + i * 1.3) * 10
        const h = 5 + hh(seed + i * 2.7) * 12
        const z = z0 - hh(seed + i * 0.7) * 8
        const gable = hh(seed + i * 5.1) < 0.5
        d.at(x + w / 2, UY, z)
        const prof = gable ? [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + w * 0.3], [-w / 2, h]] : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]
        d.prism(prof, -4, 0, { fill: true, sides: false })
        for (let r = 0; r < Math.floor(h / 3.2); r++) if (hh(seed + i * 9 + r) < 0.4) d.rect(-w / 2 + 1.2, 1.2 + r * 3.2, 1.1, 1.4, 0.05)
        d.pop()
        x += w + 1 + hh(seed + i * 3.3) * 4
        i++
      }
    }
    far(-104, 0.3, 7)
    far(-140, 0.22, 19)
  }

  // ============================================================ THE BOUNDARY
  phosphor(false)
  // section hatch on the face, gaps for the shafts
  {
    const shafts = LIFTS.map((l) => l.x).sort((a, b) => a - b)
    let x0 = X0
    d.at(0, 0, FE + 0.02)
    for (const sx of [...shafts, X1 + 2.2]) {
      const x1 = Math.min(X1, sx - 2.2)
      if (x1 > x0) {
        d.col(G, 0.2).w('f').hatch(x0, KY + 0.3, x1, UY - 0.3, 1.05, Math.PI / 4)
      }
      x0 = sx + 2.2
    }
    // strata lines
    d.col(G, 0.5).w('t')
    for (const y of [7, 14, 21]) d.seg(X0, y, 0, X1, y, 0)
    d.pop()
  }
  // bright lip and foot
  // the foot is a plain bright edge; the lip is the red privilege line itself
  d.col(HOT, 0.8).w('b').seg(X0, KY, FE, X1, KY, FE)
  d.col(R, 1.0).w('b').dash([X0, UY + 0.02, FE + 0.02], [X1, UY + 0.02, FE + 0.02], 1.2, 0.8)
  d.col(R, 0.85).w('t').text('RING 3', X0 + 1, UY - 1.2, 0.8, 'left', FE + 0.1)
  d.col(R, 0.85).text('RING 0', X0 + 1, KY + 0.6, 0.8, 'left', FE + 0.1)
  d.col(R, 0.7).text('PRIVILEGE BOUNDARY · CROSS BY SYSCALL ONLY', 66, UY - 1.2, 0.5, 'right', FE + 0.1)
  // a pair of scope cursors measuring the step between the write and openat shafts
  {
    const cx = -40
    const z = FE + 0.1
    d.col(R, 0.9).w('t').text('RING 3', cx - 3.4, UY - 1.25, 0.7, 'left', z)
    d.text('RING 0', cx - 3.4, KY + 0.55, 0.7, 'left', z)
    d.col(R, 0.55).w('f').dash([cx - 3.6, UY - 0.35, z], [cx + 3.4, UY - 0.35, z], 0.3, 0.25)
    d.dash([cx - 3.6, KY + 0.35, z], [cx + 3.4, KY + 0.35, z], 0.3, 0.25)
    d.col(R, 0.8).w('t').seg(cx + 2.6, KY + 0.45, z, cx + 2.6, UY - 0.45, z)
    d.p2([[cx + 2.2, UY - 1.1], [cx + 2.6, UY - 0.45], [cx + 3.0, UY - 1.1]], false, z)
    d.p2([[cx + 2.2, KY + 1.1], [cx + 2.6, KY + 0.45], [cx + 3.0, KY + 1.1]], false, z)
    d.at(cx + 2.2, UY * 0.5, z, 0, 0, Math.PI / 2)
    d.text('CPL 3 → 0 · SYSCALL ONLY', 0, 0, 0.5, 'center', 0)
    d.pop()
  }

  // channel captions stencilled on the section faces
  d.col(A, 0.85).w('m').text('CH1 · USER SPACE', X0 + 1, UY - 2.6, 1.1, 'left', FE + 0.1)
  d.col(G, 0.85).w('m').text('CH2 · KERNEL', X0 + 1, HY + 4.6, 1.1, 'left', KF + 0.1)
  d.col(G, 0.55).w('t').text('VFS · INODES · SCHED · SIGNALS · BLOCK', X0 + 1, HY + 3.0, 0.6, 'left', KF + 0.1)
  // the instrument's own axis at the west edge: CPL in "volts"
  {
    const ax = X0 - 2
    d.col(G, 0.75).w('m').seg(ax, SEA - 2, -82, ax, UY + 14, -82)
    for (let y = SEA - 2; y <= UY + 14; y += 2) d.w('t').seg(ax, y, -82, ax + ((y - KY) % 10 === 0 ? 1.4 : 0.7), y, -82)
    d.col(HOT, 0.9).w('t')
    d.text('CPL 3', ax - 0.6, UY - 0.4, 0.9, 'right', -82)
    d.text('CPL 0', ax - 0.6, KY - 0.4, 0.9, 'right', -82)
    d.text('BUS', ax - 0.6, HY - 0.4, 0.9, 'right', -82)
    // the step trace: a section line of the whole district
    d.at(X0 - 0.3, 0, 0, -Math.PI / 2)
    d.col(HOT, 1.0).w('b').p2([[-80, UY], [FE, UY], [FE, KY], [KF, KY], [KF, HY], [QF, HY], [QF, SEA]], false, 0)
    d.pop()
  }

  // lift shafts
  for (const L of LIFTS) {
    d.at(L.x, 0, FE + 0.45)
    d.col(G, 0.8).w('m')
    d.seg(-1.6, KY, 0, -1.6, UY + 4.2, 0).seg(1.6, KY, 0, 1.6, UY + 4.2, 0)
    d.w('t')
    for (let y = KY + 1; y < UY; y += 1.5) d.seg(-1.6, y, 0, 1.6, y, 0)
    d.col(G, 0.35).w('f')
    for (let y = KY + 1; y < UY - 1.5; y += 1.5) d.seg(-1.6, y, 0, 1.6, y + 1.5, 0).seg(1.6, y, 0, -1.6, y + 1.5, 0)
    // number plates down the shaft and a stencil on the face
    for (const y of [9, 19]) {
      d.col(HOT, 0.75).w('t').rect(-0.8, y, 1.6, 0.9, 0.05).text(L.n, 0, y + 0.2, 0.5, 'center', 0.06)
    }
    d.col(G, 0.55).w('t')
    d.at(-2.1, 2, -0.4, 0, 0, Math.PI / 2)
    d.text('SYSCALL ' + L.n + ' · ' + L.name, 0, 0, 0.42, 'left', 0)
    d.pop()
    // gate at the top
    d.at(0, UY, -1.1)
    d.col(A, KU * 1.6).w('m').seg(-1.7, 0, 0, -1.7, 3.9, 0).seg(1.7, 0, 0, 1.7, 3.9, 0).seg(-1.9, 3.9, 0, 1.9, 3.9, 0)
    d.col(A, KU * 0.75).w('t')
    for (let i = 0; i < 7; i++) {
      const x = -1.7 + (i * 3.4) / 6
      d.seg(x, 0.1, 0, Math.min(1.7, x + 0.57), 2.5, 0)
      d.seg(x, 2.5, 0, Math.min(1.7, x + 0.57), 0.1, 0)
    }
    d.seg(-1.7, 2.5, 0, 1.7, 2.5, 0)
    const bw = Math.max(3.8, textWidth(L.name, 0.42) + 0.8)
    d.col(AHOT, 0.75).w('m').box(-bw / 2, 4.05, -0.12, bw / 2, 5.8, 0)
    d.w('b').text(L.n, 0, 4.85, 0.78, 'center', 0.02)
    d.w('t').text(L.name, 0, 4.25, 0.42, 'center', 0.02)
    d.at(0, 0, -0.14, Math.PI)
    d.w('b').text(L.n, 0, 4.85, 0.78, 'center', 0)
    d.w('t').text(L.name, 0, 4.25, 0.42, 'center', 0)
    d.pop()
    d.pop()
    // landing at the foot
    d.at(0, KY, 1.2)
    d.col(G, KK).w('m').seg(-1.8, 0, 0, -1.8, 3.4, 0).seg(1.8, 0, 0, 1.8, 3.4, 0).seg(-1.8, 3.4, 0, 1.8, 3.4, 0)
    d.w('t').text(L.n, 0, 3.55, 0.55, 'center', 0)
    d.col(G, KK * 0.8).text('→ ' + L.to, 0, 0.12, 0.26, 'center', 3.0, 1)
    d.p2([[-1.8, 0], [1.8, 0]], false, 3.0)
    d.pop()
    d.pop()
  }
  // syscall concourse lettering on the kernel floor
  d.at(0, KY + 0.02, -40, 0, -Math.PI / 2)
  d.col(G, 0.65).w('t').text('SYSCALL CONCOURSE', -60, -0.5, 1.0, 'left', 0)
  d.pop()

  // ============================================================ KERNEL
  d.col(G, KK).w('m')
  d.box(X0, HY, FE, X1, KY, KF, { edges: false })
  d.poly([[X0, KY, FE], [X1, KY, FE], [X1, KY, KF], [X0, KY, KF]], true)
  d.seg(X0, HY, KF, X1, HY, KF)
  d.seg(X0, KY, KF, X0, HY, KF).seg(X1, KY, KF, X1, HY, KF)
  {
    const pts = []
    for (let x = X0 + 1; x < X1; x += 2) for (let z = FE + 1; z < KF; z += 2) pts.push([x, KY + 0.02, z])
    d.dots(pts, G, 0.16)
  }
  // quay wall: courses
  d.at(0, 0, KF + 0.02)
  d.col(G, 0.24).w('f')
  for (let y = HY + 1.5; y < KY; y += 1.5) d.seg(X0, y, 0, X1, y, 0)
  for (let i = 0, y = HY; y < KY - 0.1; y += 1.5, i++) for (let x = X0 + (i % 2 ? 2 : 0); x < X1; x += 4) d.seg(x, y, 0, x, y + 1.5, 0)
  d.pop()

  // ---- Inode Yard
  const YX0 = -74
  const YX1 = -35
  const YZ0 = -34
  const YZ1 = 15
  d.col(G, KK * 0.8).w('t')
  for (let x = YX0; x <= YX1; x += 1.5) d.seg(x, 0, YZ1, x, 1.2, YZ1)
  d.seg(YX0, 1.2, YZ1, YX1, 1.2, YZ1).seg(YX0, 0.7, YZ1, YX1, 0.7, YZ1)
  for (let z = YZ0; z <= YZ1; z += 1.5) d.seg(YX0, 0, z, YX0, 1.2, z).seg(YX1, 0, z, YX1, 1.2, z)
  d.seg(YX0, 1.2, YZ0, YX0, 1.2, YZ1).seg(YX1, 1.2, YZ0, YX1, 1.2, YZ1)
  d.col(HOT, 0.9).w('m')
  d.text('INODE YARD', YX0 + 1, 1.7, 1.1, 'left', YZ1)
  d.col(G, 0.8).w('t').text('EXT4 · /DEV/NVME0N1P2', YX0 + 1, 3.1, 0.45, 'left', YZ1)
  const COLS = [-68, -59, -50, -41]
  const ROWS = [-26, -13, 2]
  let ino = 131074
  for (const [ri, z] of ROWS.entries()) {
    for (const [ci, x] of COLS.entries()) {
      ino += 1 + Math.floor(hh(ri * 9 + ci) * 9000)
      if (ri === 2 && ci === 2) continue // the deleted one is drawn on its own
      if (ri === 1 && ci === 2) continue // and the lot behind it is cleared, so it stands against black
      d.at(x, KY, z)
      d.col(G, KK).w('m')
      const h = 3 + Math.floor(hh(ri * 5 + ci * 2) * 3) * 0.8
      const hw = 2.3
      d.prism([[-hw, 0], [hw, 0], [hw, h], [0, h + 1.9], [-hw, h]], -5, 0)
      gableRoofHatch(d, hw, h, 1.9, 5, 0.45, KK * 1.2)
      door(d, KK, null, { w: 1.0, h: 2.2, x: -0.9 })
      d.col(G, KK).w('t').rect(0.4, 1.0, 1.3, 1.2, 0.03).hatch(0.45, 1.05, 1.65, 2.15, 0.2, 0, 0.04)
      // plaque on a post
      d.at(-1.2, 0, 1.6)
      d.col(G, KK).w('t').seg(0, 0, 0, 0, 1.1, 0)
      d.col(HOT, 0.8).rect(-1.3, 1.1, 2.6, 1.1, 0).text('INO ' + ino, 0, 1.7, 0.3, 'center', 0.01).text('LINKS ' + (1 + Math.floor(hh(ino) * 1.6)), 0, 1.25, 0.3, 'center', 0.01)
      d.pop()
      d.pop()
    }
  }
  // ---- VFS ring
  const VX = -12
  const VZ = -13
  d.at(VX, KY, VZ)
  d.col(G, KK).w('m').ring(12.6, 0.03, 72).ring(12.0, 0.03, 72)
  d.w('t').ring(3.4, 0.03, 32)
  // colonnade
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    if (Math.abs(Math.sin(a) - 1) < 0.12) continue // the entrance (faces +z)
    const cx = Math.cos(a) * 12.3
    const cz = Math.sin(a) * 12.3
    d.at(cx, 0, cz)
    d.col(G, KK).w('t').cyl(0.32, 0, 4.6, { n: 10, rings: 3, verts: 4 })
    d.pop()
  }
  d.col(G, KK).w('m')
  {
    const arc = (r, y) => {
      const pts = []
      for (let i = 0; i <= 60; i++) {
        const a = Math.PI / 2 + 0.3 + (i / 60) * (Math.PI * 2 - 0.6)
        pts.push([Math.cos(a) * r, y, Math.sin(a) * r])
      }
      d.poly(pts)
    }
    arc(12.6, 4.6)
    arc(12.6, 5.3)
    arc(12.0, 5.3)
    d.w('f')
    for (let i = 0; i < 120; i++) {
      const a = Math.PI / 2 + 0.3 + (i / 120) * (Math.PI * 2 - 0.6)
      d.seg(Math.cos(a) * 12.6, 4.6, Math.sin(a) * 12.6, Math.cos(a) * 12.6, 5.3, Math.sin(a) * 12.6)
    }
  }
  // entrance arch + name
  d.at(0, 0, 12.3)
  d.col(HOT, 0.95).w('m').seg(-3.6, 0, 0, -3.6, 7.6, 0).seg(3.6, 0, 0, 3.6, 7.6, 0)
  d.box(-4.2, 7.6, -0.3, 4.2, 9.2, 0)
  d.w('m').text('VFS', 0, 8.0, 0.95, 'center', 0.03)
  d.circle(0, 6.0, 3.3, 24, 0, 0.15, Math.PI - 0.15)
  d.pop()
  // the "/" monolith on its drum
  d.col(G, KK).w('t').cyl(3.0, 0, 0.9, { n: 32, rings: 2, verts: 16 })
  d.at(0, 0.9, 0)
  d.col(HOT, 1.15).w('b').prism([[-3.6, 0], [-1.4, 0], [3.6, 14.5], [1.4, 14.5]], -0.8, 0.8)
  {
    // hatch inside the slash outline only
    d.col(HOT, 0.5).w('f')
    for (let y = 0.4; y < 14.5; y += 0.4) {
      const xl = -3.6 + (y / 14.5) * 5.0
      d.seg(xl + 0.15, y, 0.82, xl + 2.05, y, 0.82)
    }
  }
  d.col(HOT, 0.9).w('t').text('ROOT', 0, -0.62, 0.5, 'center', 3.05)
  d.pop()
  // path tree inscribed on the floor: / -> dirs -> files
  const DIRS = [
    ['BIN', -150], ['DEV', -110], ['ETC', -70], ['HOME', -30], ['PROC', 10], ['TMP', 50], ['VAR', 140],
  ]
  for (const [nm, deg] of DIRS) {
    const a = (deg * Math.PI) / 180
    const ex = Math.cos(a) * 9
    const ez = Math.sin(a) * 9
    d.col(G, KK * 0.85).w('t').dash([Math.cos(a) * 3.4, 0.04, Math.sin(a) * 3.4], [ex, 0.04, ez], 0.5, 0.3)
    // signpost facing +z
    d.at(ex, 0, ez)
    d.col(G, KK).w('t').seg(0, 0, 0, 0, 2.6, 0)
    const tw = textWidth('/' + nm, 0.34) + 0.4
    d.col(HOT, 0.95).rect(-tw / 2, 2.6, tw, 0.6, 0.02).text('/' + nm, 0, 2.73, 0.34, 'center', 0.03)
    d.pop()
  }
  // /var -> log -> gabbyd.log (gone from the tree: dashed red tail)
  {
    const a = (140 * Math.PI) / 180
    const p0 = [Math.cos(a) * 9, 0.04, Math.sin(a) * 9]
    d.col(G, KK).w('t').seg(p0[0], 0.04, p0[2], p0[0] - 3, 0.04, p0[2] + 5)
    d.at(p0[0] - 3, 0, p0[2] + 5)
    d.seg(0, 0, 0, 0, 2.0, 0)
    d.col(HOT, 0.9).rect(-0.8, 2.0, 1.6, 0.5, 0.02).text('LOG', 0, 2.12, 0.28, 'center', 0.03)
    d.pop()
    d.col(R, 0.9).w('t').dash([p0[0] - 3, 0.04, p0[2] + 5], [p0[0] - 7.5, 0.04, p0[2] + 9.5], 0.25, 0.35)
    d.text('GABBYD.LOG', p0[0] - 7.5, 0.05, 0.3, 'center', 0)
  }
  d.pop()

  // open-file turnstiles beside the VFS
  for (let i = 0; i < 6; i++) {
    d.at(5 + i * 1.6, KY, -2)
    d.col(G, KK * 0.9).w('t').seg(0, 0, 0, 0, 1.0, 0)
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * Math.PI * 2 + i
      d.seg(0, 0.9, 0, Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6)
    }
    d.pop()
  }
  d.col(G, KK * 0.8).w('t').text('OPEN FILES', 8.6, 1.5, 0.3, 'center', -2)

  // ---- Page cache racks: numbered crates (file pages in RAM), dirty ones hatched
  for (let r = 0; r < 4; r++) {
    const z = 5 + r * 3.4
    d.at(14, KY, z)
    d.col(G, KK * 0.9).w('t')
    for (let x = -12; x <= 12; x += 3) d.seg(x, 0, 0, x, 3.4, 0).seg(x, 0, -0.9, x, 3.4, -0.9)
    for (const y of [0.15, 1.2, 2.3, 3.4]) d.seg(-12, y, 0, 12, y, 0).seg(-12, y, -0.9, 12, y, -0.9)
    d.box(-12, 0, -0.95, 12, 3.4, -0.85, { edges: false })
    for (let sh = 0; sh < 3; sh++) {
      const y = [0.15, 1.2, 2.3][sh]
      for (let c = 0; c < 20; c++) {
        const n = r * 60 + sh * 20 + c
        if (hh(n * 3.1) < 0.12) continue
        const x = -11.8 + c * 1.19
        d.col(G, KK * 0.4).w('f').rect(x, y + 0.05, 1.05, 0.8, 0.02)
        if (hh(n * 7.7) < 0.28) d.col(G, KK * 0.3).w('f').hatch(x + 0.05, y + 0.1, x + 1.0, y + 0.8, 0.22, Math.PI / 4, 0.03)
        else d.col(G, KK * 0.32).w('f').text(String(4096 + n * 8), x + 0.52, y + 0.35, 0.1, 'center', 0.03)
      }
    }
    d.pop()
  }
  d.col(HOT, 0.55).w('m').text('PAGE CACHE', 2, 3.9, 0.7, 'left', 5.05)
  d.col(G, KK * 0.8).w('t').text('DIRTY PAGES HATCHED · WRITEBACK →', 2, 4.8, 0.3, 'left', 5.05)

  // ---- Block yard: request cars on rails along the lip, a signal box, a chute to nvme0
  d.col(G, KK * 0.85).w('t')
  for (const z of [19.2, 20.6]) d.seg(-24, 0.05, z, 70, 0.05, z)
  for (let x = -24; x < 70; x += 0.9) d.seg(x, 0.03, 18.9, x, 0.03, 20.9)
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 5.2
    d.at(x, 0.35, 19.9)
    d.col(G, KK * 0.95).w('t').box(-2.2, 0, -1.0, 2.2, 1.8, 1.0)
    d.circle(-1.4, 0, 0.35, 10, 1.02).circle(1.4, 0, 0.35, 10, 1.02)
    d.col(i < 3 ? HOT : G, KK * 0.9).text((i % 2 ? 'R ' : 'W ') + (8800 + i * 13), 0, 0.75, 0.32, 'center', 1.02)
    if (i < 3) d.col(G, KK * 0.5).w('f').hatch(-2.1, 0.1, 2.1, 0.6, 0.12, 0, 1.02)
    d.pop()
  }
  d.at(-5, 0, 15.5)
  house(d, { w: 4, dp: 3, h: 3.2, roof: 'gable', rh: 1.4, k: KK, seed: 41 })
  d.pop()
  d.col(G, KK).w('t').text('MQ-DEADLINE', -5, 5.0, 0.32, 'center', 15.52)
  d.col(HOT, 0.9).w('m').text('BLOCK LAYER', 48, 2.4, 0.6, 'left', 20.95)
  // the chute: a roller conveyor from the lip down to the freighter's deck
  {
    const A = new THREE.Vector3(-24, 0.4, 20)
    const B = new THREE.Vector3(-30, SEA + 9.6, 49)
    const dir = new THREE.Vector3().subVectors(B, A)
    const side = new THREE.Vector3(dir.z, 0, -dir.x).normalize().multiplyScalar(1.1)
    d.col(G, KK * 0.8).w('m')
    for (const sgn of [-1, 1]) {
      const o = side.clone().multiplyScalar(sgn)
      d.seg(A.x + o.x, A.y, A.z + o.z, B.x + o.x, B.y, B.z + o.z)
      d.w('t').seg(A.x + o.x, A.y + 0.7, A.z + o.z, B.x + o.x, B.y + 0.7, B.z + o.z).w('m')
    }
    d.w('f')
    for (let f = 0.02; f < 1; f += 0.025) {
      const p = new THREE.Vector3().lerpVectors(A, B, f)
      d.seg(p.x - side.x, p.y, p.z - side.z, p.x + side.x, p.y, p.z + side.z)
    }
    d.w('t')
    for (let f = 0.1; f < 1; f += 0.2) {
      const p = new THREE.Vector3().lerpVectors(A, B, f)
      d.seg(p.x, p.y, p.z, p.x, Math.min(p.y, HY) - (p.y > HY ? 0 : 0), p.z)
      if (p.y > HY) d.seg(p.x, p.y, p.z, p.x, HY, p.z)
    }
  }

  // ---- Scheduler clock tower with the ring-buffer ticker
  const TX = 16
  const TZ = -32
  d.at(TX, KY, TZ)
  d.col(G, KK).w('m').box(-3.5, 0, -3.5, 3.5, 22, 3.5)
  d.prism([[-3.9, 22], [3.9, 22], [0, 28.5]], -3.9, 3.9)
  d.seg(-3.9, 22, -3.9, 0, 28.5, 0).seg(3.9, 22, -3.9, 0, 28.5, 0).seg(-3.9, 22, 3.9, 0, 28.5, 0).seg(3.9, 22, 3.9, 0, 28.5, 0)
  d.w('t')
  for (const y of [4, 10, 14]) d.seg(-3.5, y, 3.52, 3.5, y, 3.52)
  for (let i = 0; i < 3; i++) d.rect(-2 + i * 1.6, 11, 0.6, 2.2, 3.52)
  d.at(0, 17.5, 3.55)
  d.col(HOT, 1.0).w('m').circle(0, 0, 2.7, 48, 0).circle(0, 0, 2.45, 48, 0)
  d.w('t')
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const L = i % 5 === 0 ? 0.42 : 0.16
    d.seg(Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0.01, Math.cos(a) * (2.4 - L), Math.sin(a) * (2.4 - L), 0.01)
  }
  d.text('SCHED', 0, -1.3, 0.34, 'center', 0.02)
  d.pop()
  d.col(HOT, 0.9).w('m').text('CLOCK TOWER', 0, 1.0, 0.6, 'center', 3.55)
  d.col(G, 0.8).w('t').text('HZ=250 · EEVDF', 0, 2.2, 0.32, 'center', 3.55)
  d.pop()
  // ticker board
  const TK = { x0: TX - 13, x1: TX + 13, y: 6.2, z: TZ + 4.4 }
  d.col(G, KK).w('m')
  d.seg(TK.x0 - 0.4, 0, TK.z, TK.x0 - 0.4, TK.y + 2.1, TK.z).seg(TK.x1 + 0.4, 0, TK.z, TK.x1 + 0.4, TK.y + 2.1, TK.z)
  d.box(TK.x0 - 0.4, TK.y - 0.35, TK.z - 0.3, TK.x1 + 0.4, TK.y + 1.25, TK.z)
  d.col(HOT, 0.95).w('t').text('RING BUFFER · /DEV/KMSG', TX, TK.y + 1.55, 0.42, 'center', TK.z)
  dyn.ticker = buildTicker(TK)
  root.add(dyn.ticker.group)

  // ---- Task Hall
  d.at(42, KY, -14)
  house(d, { w: 20, dp: 12, h: 7, roof: 'saw', rh: 2.6, pid: '', name: 'TASK HALL', k: KK, seed: 21, lit: 0.6 })
  d.pop()
  // task register board
  d.at(42, KY, -1.2)
  d.col(G, KK).w('t').seg(-3, 0, 0, -3, 1.4, 0).seg(3, 0, 0, 3, 1.4, 0)
  d.box(-3.2, 1.4, -0.1, 3.2, 4.4, 0.05)
  d.col(HOT, 0.95).text('PID  COMM    STATE', -2.95, 3.9, 0.2, 'left', 0.07)
  d.col(G, KK)
  const rows = [['1', 'INIT', 'S'], ['412', 'CROND', 'S'], ['1312', 'GABBYD', 'S'], ['2048', 'BASH', 'R'], ['2049', 'LESS', 'T']]
  rows.forEach(([p, c, s], i) => d.text(p.padEnd(5) + c.padEnd(8) + s, -2.95, 3.45 - i * 0.4, 0.2, 'left', 0.07))
  d.pop()

  // ---- Kernel Guild Hall: kthreadd (PID 2) and the kworkers' bunks
  d.at(54, KY, 12)
  house(d, { w: 22, dp: 9, h: 6, roof: 'gable', rh: 2.4, pid: '2', name: 'KTHREADD', k: KK * 0.95, seed: 51, lit: 0.55 })
  d.pop()
  d.col(G, KK * 0.8).w('t')
  for (let i = 0; i < 5; i++) {
    d.at(46 + i * 4, KY, 15.2)
    d.seg(0, 0, 0, 0, 1.6, 0).seg(-0.3, 1.6, 0, 0.3, 1.6, 0)
    for (let j = 0; j < 3; j++) d.rect(-0.25, 1.65 + j * 0.12, 0.5, 0.1, 0)
    d.pop()
  }
  d.text('WORKQUEUES', 54, 2.2, 0.3, 'center', 15.25)

  // ---- Signal Post with its telegraph mast
  d.at(62, KY, -32)
  house(d, { w: 10, dp: 8, h: 5.5, roof: 'gable', rh: 2.6, name: 'SIGNAL POST', k: KK, seed: 31 })
  d.pop()
  const MAST = [62, 15, -22.5]
  d.at(MAST[0], KY, MAST[2])
  d.col(G, KK).w('m').seg(0, 0, 0, 0, 15.6, 0).seg(-0.4, 0, 0, 0, 15.6, 0).seg(0.4, 0, 0, 0, 15.6, 0)
  d.w('t')
  for (const y of [12.5, 14, 15.2]) {
    d.seg(-2.4, y, 0, 2.4, y, 0)
    for (const x of [-2, -1, 1, 2]) d.seg(x, y, 0, x, y + 0.3, 0)
  }
  d.pop()
  // wires from the mast to the foot of lift 62
  const WIRE_A = [MAST[0] - 2, 14.3, MAST[2]]
  const kill = LIFTS.find((l) => l.n === '62')
  const WIRE_B = [kill.x + 1.8, 3.4, FE + 1.65]
  const sag = (a, b, s, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - s * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f]
  d.col(G, KK * 0.75).w('t')
  for (let j = 0; j < 3; j++) {
    const a = [WIRE_A[0] + [0, 1, 3][j], WIRE_A[1] - j * 1.3 + 1.0, WIRE_A[2]]
    const b = [WIRE_B[0], WIRE_B[1] - j * 0.25, WIRE_B[2] + j * 0.2]
    const pts = []
    for (let i = 0; i <= 40; i++) pts.push(sag(a, b, 3.2, i / 40))
    d.poly(pts)
  }
  dyn.wire = { a: [WIRE_A[0], WIRE_A[1] + 1.0, WIRE_A[2]], b: WIRE_B, sag }

  // ---- Pip's /proc kiosk, the pigeonhole wall
  const PK = [-27, KY, 11]
  d.at(...PK)
  d.col(G, KK).w('m').box(-3, 0, -2.4, 3, 3.6, 0)
  d.prism([[-3.4, 3.6], [3.4, 3.6], [3.4, 3.8], [-3.4, 4.3]], -2.6, 1.2)
  d.w('f')
  for (let x = -3.4; x <= 3.4; x += 0.4) d.seg(x, 3.6 + 0.0, 1.2, x, 3.8 + ((3.4 - x) / 6.8) * 0.5, -2.6)
  // counter
  d.w('m').box(-3, 0, 0, 3, 1.05, 0.6)
  // pigeonholes
  const PIDS = ['1', '2', '17', '88', '311', '402', '412', '640', '733', '882', '977', '1024', '1101', '1203', '1312', '1438', '1501', '1688', '1701', '1800', '1902', '2048', '2049', '2077']
  const cw = 0.68
  const ch = 0.5
  const gx0 = -(8 * cw) / 2
  PIDS.forEach((pid, i) => {
    const c = i % 8
    const r = Math.floor(i / 8)
    const x = gx0 + c * cw
    const y = 3.2 - (r + 1) * ch
    const hot = pid === '1312'
    d.col(hot ? HOT : G, hot ? 1.5 : KK).w(hot ? 'm' : 't').rect(x, y, cw, ch, 0.02)
    d.w('t').text(pid, x + cw / 2, y + 0.06, 0.11, 'center', 0.03)
    if (hot) {
      d.rect(x - 0.06, y - 0.06, cw + 0.12, ch + 0.12, 0.05)
      // a slip sticking out of the slot
      d.col(HOT, 1.2).p2([[x + 0.1, y + 0.22], [x + 0.6, y + 0.22], [x + 0.64, y + 0.46], [x + 0.14, y + 0.46]], true, 0.2)
    }
  })
  d.col(HOT, 1.0).w('m').text('/PROC', 0, 3.95, 0.42, 'center', 1.21)
  d.col(G, KK).w('t').text('ASK BY PID', 0, 3.33, 0.13, 'center', 0.03)
  // the printed slip on the counter: the clue
  d.at(0.4, 1.06, 0.3, 0, -Math.PI / 2)
  d.col(G, KK).w('t').rect(-1.3, -0.22, 2.6, 0.44, 0)
  d.text('/PROC/1312/FD/3 →', -1.22, 0.04, 0.09, 'left', 0)
  d.text('/VAR/LOG/GABBYD.LOG', -1.22, -0.12, 0.09, 'left', 0)
  d.col(R, 1.1).text('(DELETED)', 1.22, -0.12, 0.09, 'right', 0)
  d.pop()
  d.pop()
  // a stool for Pip
  d.at(PK[0] + 2.2, 0, PK[2] - 1.2)
  d.col(G, KK * 0.7).w('t').ring(0.3, 0.75, 10).seg(0, 0, 0, 0, 0.75, 0)
  d.pop()

  // ============================================================ HARDWARE
  d.col(G, KH).w('m')
  d.box(X0, SEA - 2.5, KF, X1, HY, QF, { edges: false })
  d.poly([[X0, HY, KF], [X1, HY, KF], [X1, HY, QF], [X0, HY, QF]], true)
  d.seg(X0, HY, QF, X0, SEA - 2.5, QF).seg(X1, HY, QF, X1, SEA - 2.5, QF)
  {
    const pts = []
    for (let x = X0 + 1; x < X1; x += 2) for (let z = KF + 1; z < QF; z += 2) pts.push([x, HY + 0.02, z])
    d.dots(pts, G, 0.14)
  }
  // fenders on the quay face
  d.col(G, KH * 0.7).w('t')
  for (let x = X0 + 2; x < X1; x += 4) d.seg(x, HY, QF + 0.05, x, SEA - 2.2, QF + 0.05)
  d.col(HOT, 0.85).w('m').text('THE BUS', X1 - 1, HY + 0.15, 1.3, 'right', QF - 0.7)
  d.col(G, 0.85).w('m').text('CH3 · HARDWARE', 14, HY - 2.4, 1.1, 'left', QF + 0.1)
  // bollards
  for (let x = -66; x <= 66; x += 12) {
    d.at(x, HY, QF - 0.8)
    d.col(G, KH).w('t').cyl(0.3, 0, 0.7, { n: 10, rings: 2, verts: 4 })
    d.pop()
  }

  // ---- nvme0: the freighter loaded with blocks
  const SX = -38
  const SZ = 52
  d.at(SX, SEA, SZ, 0, -Math.PI / 2)
  {
    const hull = (s) => [[-21 * s, -4.6 * s], [14 * s, -4.6 * s], [21 * s, 0], [14 * s, 4.6 * s], [-21 * s, 4.6 * s]]
    d.col(G, KH * 1.1).w('m').prism(hull(1), 1.0, 4.4)
    d.p2(hull(0.93), true, -1.4)
    for (const [x, y] of hull(1)) {
      const k = 0.93
      d.seg(x, y, 1.0, x * k, y * k, -1.4)
    }
  }
  d.pop()
  d.at(SX, SEA, SZ + 4.62)
  d.col(HOT, 1.05).w('b').text('NVME0', -16, 1.4, 1.9, 'left', 0)
  d.col(G, KH).w('t').text('PCIE 0000:01:00.0 · 31G', -16, 0.6, 0.45, 'left', 0)
  d.w('f').hatch(-20.5, -1.0, 13.5, 0.3, 0.3, 0, -0.02)
  d.pop()
  // containers (blocks), all full
  let bi = 0
  for (let lvl = 0; lvl < 3; lvl++) {
    for (let cx = 0; cx < 6; cx++) {
      for (let cz = 0; cz < 2; cz++) {
        if (lvl === 2 && (cx === 5 || cz === 1 && cx > 3)) continue
        const x = SX - 15.5 + cx * 5.3
        const y = SEA + 4.4 + lvl * 2.5
        const z = SZ - 2.6 + cz * 2.6
        d.at(x, y, z)
        d.col(G, KH * (0.9 + 0.2 * hh(bi))).w('t').box(-2.5, 0, -1.25, 2.5, 2.45, 1.25)
        d.w('f')
        for (let i = 1; i < 8; i++) d.seg(-2.5 + i * 0.625, 0, 1.26, -2.5 + i * 0.625, 2.45, 1.26)
        d.w('t').text('BLK ' + (8800 + bi * 13), 0, 1.0, 0.32, 'center', 1.27)
        d.pop()
        bi++
      }
    }
  }
  // the bridge at the stern
  d.at(SX + 16.5, SEA + 4.4, SZ)
  d.col(G, KH * 1.1).w('m').box(-2.2, 0, -3.6, 2.2, 6, 3.6)
  d.box(-2.6, 6, -4, 2.6, 6.4, 4)
  d.w('t')
  for (let i = 0; i < 5; i++) d.rect(-1.9 + i * 0.8, 4.3, 0.55, 1.2, 3.61)
  d.seg(0, 6.4, 0, 0, 10.5, 0).seg(-1.4, 9.6, 0, 1.4, 9.6, 0)
  d.pop()
  // cranes on the quay
  for (const cx of [-54, -30]) {
    d.at(cx, HY, 34)
    d.col(G, KH).w('m')
    for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) d.seg(px, 0, pz, px * 0.5, 13, pz * 0.5)
    d.w('f')
    for (let y = 1; y < 13; y += 2) d.ring(2 - (y / 13) * 1.0, y, 4)
    d.w('m').seg(0, 13, -1, 0, 14.5, 18).seg(0, 13, 1, 0, 14.5, 18).seg(0, 13.8, -6, 0, 14.5, 18)
    d.w('t').seg(0, 14.4, 13, 0, 7, 13).box(-0.6, 6, 12.4, 0.6, 7, 13.6, { fill: false })
    d.pop()
  }
  // mooring lines
  d.col(G, KH * 0.7).w('t')
  for (const [ax, bx] of [[-58, -56], [-18, -20]]) {
    const pts = []
    for (let i = 0; i <= 20; i++) pts.push(sag([ax, HY + 0.6, QF - 0.8], [bx, SEA + 4.3, SZ - 4.5], 1.5, i / 20))
    d.poly(pts)
  }

  // ---- the disk gauge on the quay (31G, 100%): a big panel meter on a trestle
  {
    const GY = 7.6
    const GR = 3.4
    d.at(-3, HY, 37, -0.5)
    d.col(G, KH).w('m').seg(-1.0, 0, 0, -0.35, GY - GR + 0.2, 0).seg(1.0, 0, 0, 0.35, GY - GR + 0.2, 0).seg(-1.0, 0, 0, 1.0, 0, 0)
    d.w('t').seg(-0.84, 1.2, 0, 0.84, 1.2, 0).seg(-0.84, 1.2, 0, 0.6, 2.6, 0).seg(0.84, 1.2, 0, -0.6, 2.6, 0)
    d.at(0, GY, 0, 0, Math.PI / 2)
    d.col(G, KH).w('m').cyl(GR + 0.1, -0.6, 0, { n: 48, rings: 2, verts: 0 })
    d.pop()
    d.at(0, GY, 0.01)
    meter(d, GR, KH * 1.25, { label: 'NVME0N1 · USE%', sub: '31G / 31G', big: '100%' })
    d.pop()
    d.pop()
    dyn.needle = needle(GR, KH)
    dyn.needle.group.position.set(-3, HY + GY, 37)
    dyn.needle.group.rotation.y = -0.5
  }
  root.add(dyn.needle.group)

  // ---- IRQ bell tower
  d.at(10, HY, 31)
  d.col(G, KH).w('m')
  for (const [px, pz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) d.seg(px, 0, pz, px * 0.7, 11, pz * 0.7)
  d.w('f')
  for (let y = 0; y < 10; y += 2) {
    const a = 1.6 - (y / 11) * 0.48
    const b = 1.6 - ((y + 2) / 11) * 0.48
    d.seg(-a, y, a, b, y + 2, b).seg(a, y, a, -b, y + 2, b)
  }
  d.w('m').prism([[-1.4, 11], [1.4, 11], [0, 13.4]], -1.4, 1.4)
  // the bell: a revolved profile
  {
    const prof = [[0.2, 10.6], [0.55, 10.4], [0.7, 9.8], [0.85, 9.2], [1.05, 8.9]]
    d.col(HOT, 0.9).w('t')
    for (const [r, y] of prof) d.ring(r, y, 16)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      d.poly(prof.map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]))
    }
  }
  d.col(HOT, 0.9).w('t').text('IRQ 37', 0, 6.2, 0.55, 'center', 1.25)
  d.col(G, KH).text('NVME0Q1', 0, 5.4, 0.32, 'center', 1.25)
  d.pop()
  // bell ropes up to the interrupt exchange on the kernel lip
  d.col(G, KH * 0.6).w('f')
  for (let j = 0; j < 3; j++) d.dash([10 + j * 0.2 - 0.2, HY + 10.4, 31], [6 + j * 3, KY + 0.1, KF - 1], 0.5, 0.3)

  // ---- boot lighthouse on its rock, a radar sweep for a lamp
  const LX = 50
  const LZ = 64
  d.at(LX, SEA, LZ)
  d.col(G, KH).w('m')
  {
    const rock = []
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2
      const r = 4.6 + hh(i + 40) * 2.2
      rock.push([Math.cos(a) * r, Math.sin(a) * r])
    }
    d.at(0, -1, 0, 0, -Math.PI / 2)
    d.prism(rock, 0, 2.4)
    d.pop()
  }
  d.at(0, 1.4, 0)
  for (let i = 0; i <= 6; i++) d.ring(2.4 - i * 0.12, i * 2.6, 24)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    d.seg(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, Math.cos(a) * 1.68, 15.6, Math.sin(a) * 1.68)
  }
  {
    const g = new THREE.CylinderGeometry(1.68, 2.4, 15.6, 16)
    g.translate(0, 7.8, 0)
    d.fillGeo(g)
  }
  // stripes
  d.w('f')
  for (let y = 2.6; y < 15; y += 5.2) {
    for (let i = 0; i < 6; i++) d.ring(2.4 - (y + i * 0.4) * 0.046, y + i * 0.4, 24)
  }
  d.w('m').ring(2.4, 15.6, 24).ring(2.0, 18.8, 16)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    d.seg(Math.cos(a) * 1.4, 15.6, Math.sin(a) * 1.4, Math.cos(a) * 1.4, 18.4, Math.sin(a) * 1.4)
    d.w('t').seg(Math.cos(a) * 2.4, 15.6, Math.sin(a) * 2.4, Math.cos(a) * 2.4, 16.6, Math.sin(a) * 2.4).w('m')
  }
  d.ring(2.4, 16.6, 24)
  d.seg(0, 18.8, 0, 0, 20.4, 0)
  d.pop()
  d.col(HOT, 0.9).w('m').text('BOOT', 0, 5.0, 0.9, 'center', 2.6)
  d.col(G, KH).w('t').text('UEFI', 0, 4.2, 0.45, 'center', 2.6)
  d.pop()
  dyn.sweep = buildSweep()
  dyn.sweep.group.position.set(LX, SEA + 1.4 + 17.4, LZ)
  root.add(dyn.sweep.group)

  // ---- a small eth0 tender, far right
  d.at(66, SEA, 52, 0.3)
  d.col(G, KH).w('m')
  d.at(0, 0, 0, 0, -Math.PI / 2)
  d.prism([[-5, -2], [4, -2], [6, 0], [4, 2], [-5, 2]], -0.6, 1.6)
  d.pop()
  d.box(-3.6, 1.6, -1.3, -0.6, 3.6, 1.3)
  d.col(HOT, 0.85).w('t').text('ETH0', 0.5, 0.2, 0.7, 'center', 2.05)
  d.pop()

  // ============================================================ THE SEA
  // a field of travelling waveforms (displaced in the shader)
  const sea = new Draw()
  for (let zi = 0; zi < 30; zi++) {
    const z = 44 + zi * 1.25
    const kz = 0.62 * Math.pow(1 - zi / 32, 0.7)
    for (let x = X0 - 18; x < X1 + 18; x += 1.0) {
      const e0 = Math.min(1, (x - (X0 - 18)) / 26, (X1 + 18 - x) / 26)
      const e1 = Math.min(1, (x + 1 - (X0 - 18)) / 26, (X1 + 18 - x - 1) / 26)
      sea.col(G, kz * Math.max(0, e0)).w('t').seg(x, SEA, z, x + 1, SEA, z, kz * Math.max(0, e1))
    }
  }
  // range rings about the lighthouse, on the water
  sea.col(G, 0.32).w('f')
  for (const r of [10, 18, 26]) {
    const pts = []
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2
      const x = LX + Math.cos(a) * r
      const z = LZ + Math.sin(a) * r
      if (z > 44.5 && z < 82 && x < X1 + 6) pts.push([x, SEA + 0.05, z])
      else if (pts.length) {
        if (pts.length > 1) sea.poly(pts)
        pts.length = 0
      }
    }
    if (pts.length > 1) sea.poly(pts)
  }
  const seaG = sea.build({ mats: { t: beamMaterial(WIDTH.t, { wave: true, wob: 0.6 }), f: beamMaterial(WIDTH.f, { wave: true, wob: 0.6 }) }, name: 'sea' })
  root.add(seaG)

  // ============================================================ DYNAMIC PIECES
  // the deleted-but-open inode: its own material so it can flicker
  dyn.ghost = buildDeleted()
  dyn.ghost.group.position.set(DEL.x, KY, DEL.z)
  root.add(dyn.ghost.group)
  // fd strings from gabbyd: across the street to the cleats, then down
  const fds = buildFds()
  root.add(fds.group)
  dyn.fd3 = fds.fd3
  // lift cages and pulses
  dyn.cages = LIFTS.map((L) => {
    const c = buildCage(L)
    root.add(c.group)
    return c
  })
  dyn.pulse = buildPulse()
  root.add(dyn.pulse.group)
  // clock hands
  dyn.hands = buildHands()
  dyn.hands.group.position.set(TX, KY + 17.5, TZ + 3.62)
  root.add(dyn.hands.group)
  // log tape puffs from gabbyd's chimney
  dyn.puffs = buildPuffs()
  dyn.puffs.group.position.set(GBX + 3.2, UY + 17.6, -68 - 4.5)
  root.add(dyn.puffs.group)
  // cursor in Dee's window
  dyn.cursor = buildCursor()
  dyn.cursor.group.position.set(BSX + PROMPT_X + textWidth(PROMPT, 0.4) + 0.15, UY + 6.45, -68 + 0.1)
  root.add(dyn.cursor.group)
  // props at the write-lift head
  const props = buildProps()
  root.add(props.group)
  dyn.printer = props.printer

  root.add(d.build({ name: 'static' }))

  // ------------------------------------------------------------------ HUD
  const hud = buildHud()

  // no lights: the scale figure is converted to beam-work in render()

  const post = makePost(renderer, { hudScene: hud.scene, hudCam: hud.cam })
  const b0 = renderer.getDrawingBufferSize(new THREE.Vector2())
  setResolution(b0.x, b0.y)

  return {
    root,
    env: {
      background: new THREE.Color(0x000000),
      fog: new THREE.Fog(0x000000, 150, 470),
      toneMapping: THREE.NoToneMapping,
      exposure: 1.0,
      shadows: false,
    },
    shots: {
      wide: { pos: [2, 50, 184], target: [2, 1, -12], fov: 35 },
      heights: { pos: [-58, UY + 2.4, -50.5], target: [-30, UY + 4.2, -66], fov: 52 },
      boundary: { pos: [-27, 24, -8], target: [-36, 18, -46], fov: 52 },
      kernel: { pos: [-17, 5.5, 24], target: [-32, 4, -10], fov: 54 },
      harbour: { pos: [-26, 7, 130], target: [-6, -3, 45], fov: 50 },
      props: { pos: PROPS_CAM, target: [-45.0, UY + 2.0, -48.0], fov: 50 },
      hero: { pos: [-62, 3.5, 20], target: [-38, 8, -6], fov: 52 },
    },
    stands: [{ pos: DEE_AT, facing: 1.1 }],
    update(t) {
      S.time.value = t
      dyn.ticker.update(t)
      dyn.needle.update(t)
      dyn.sweep.update(t)
      dyn.ghost.update(t)
      dyn.fd3.update(t)
      for (const c of dyn.cages) c.update(t)
      dyn.pulse.update(t, dyn.wire)
      dyn.hands.update(t)
      dyn.puffs.update(t)
      dyn.cursor.update(t)
      dyn.printer.update(t)
    },
    render(r, scene, camera) {
      traceFigures(scene, root)
      post.render(scene, camera, S.time.value)
    },
    resize(w, h) {
      setResolution(w, h)
      post.setSize(w, h)
    },
  }
}

// ------------------------------------------------------------------ the cast, beam-traced
// Anything in the scene that isn't ours (the lab's scale figure) is redrawn in
// the take's language: black occluder bodies, an amber silhouette trace from
// its outline shells, amber crease lines, and its smallest parts (eyes,
// buttons) as bright dwell dots. Idempotent, so it stays a pure function.
const FIGMAT = {}
function figMats() {
  if (FIGMAT.fill) return FIGMAT
  FIGMAT.fill = new THREE.MeshBasicMaterial({ color: 0x000000 })
  FIGMAT.dot = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.72, 0.3) })
  FIGMAT.line = new THREE.LineBasicMaterial({ color: new THREE.Color(...A).multiplyScalar(0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const o = new THREE.MeshBasicMaterial({ color: new THREE.Color(...A).multiplyScalar(0.6), side: THREE.BackSide })
  o.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normal * 0.02;')
  }
  o.customProgramCacheKey = () => 'phosphor-outline'
  FIGMAT.outline = o
  return FIGMAT
}
function traceFigures(scene, root) {
  const M = figMats()
  for (const top of scene.children) {
    if (top === root) continue
    top.traverse((o) => {
      if (!o.isMesh || o.userData.kcEdge) return
      if (o.name === 'outline') {
        if (o.material !== M.outline) o.material = M.outline
        return
      }
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
      const small = o.geometry.boundingSphere.radius < 0.05
      const want = small ? M.dot : M.fill
      if (o.material !== want) o.material = want
      if (!small && !o.userData.kcTraced) {
        o.userData.kcTraced = true
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), M.line)
        e.userData.kcEdge = true
        e.raycast = () => {}
        o.add(e)
      }
    })
  }
}

// ------------------------------------------------------------------ dynamic builders
function buildTicker(TK) {
  const clip = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -(TK.x0 + 0.2)), new THREE.Plane(new THREE.Vector3(-1, 0, 0), TK.x1 - 0.2)]
  const d = new Draw()
  const h = 0.62
  const L = textWidth(TICKER, h) + h
  d.col(HOT, 1.15).w('m')
  for (let rep = 0; rep < 3; rep++) d.text(TICKER, rep * (L + h), 0, h, 'left', 0)
  const mat = beamMaterial(WIDTH.m, { clip })
  const g = d.build({ mats: { m: mat } })
  const group = new THREE.Group()
  group.add(g)
  group.position.set(TK.x0, TK.y + 0.1, TK.z + 0.05)
  const base = TK.x0
  return {
    group,
    update(t) {
      const off = ((t * 4.2 + 31) % (L + h))
      group.position.x = base - off
    },
  }
}

function needle(r, k) {
  const d = new Draw()
  d.col(R, 1.3).w('b').seg(0, 0, 0, 0, r * 0.8, 0)
  d.col(HOT, 1).w('t').seg(0, 0, 0, 0, -r * 0.15, 0)
  const group = new THREE.Group()
  const inner = d.build()
  inner.position.z = 0.12
  group.add(inner)
  return {
    group,
    update(t) {
      // pinned past 100% with a nervous quiver
      const f = 1.02 + 0.012 * Math.sin(t * 23.0) + 0.006 * Math.sin(t * 57.0)
      const a0 = Math.PI * 1.25
      const a1 = -Math.PI * 0.25
      const a = a0 + (a1 - a0) * f
      inner.rotation.z = a - Math.PI / 2
    },
  }
}

function buildSweep() {
  const d = new Draw()
  // the beam and its afterglow fan
  for (let i = 0; i < 14; i++) {
    const a = -i * 0.045
    const k = Math.pow(1 - i / 14, 2.2)
    d.col(i === 0 ? HOT : G, (i === 0 ? 1.6 : 0.9) * k).w(i === 0 ? 'b' : 't')
    d.seg(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2, Math.cos(a) * 34, -17, Math.sin(a) * 34, 0)
  }
  // the lamp itself
  d.col(HOT, 1.5).w('m').ring(0.7, 0, 12).ring(0.7, 0.6, 12)
  const g = d.build()
  const group = new THREE.Group()
  group.add(g)
  return {
    group,
    update(t) {
      g.rotation.y = -(t * 0.9 + 2.25)
    },
  }
}

const DEL = { x: -50, z: 2, hw: 3.6, h: 7.6, rh: 3.0, dp: 6.5, eye: 10.0 }
function buildDeleted() {
  const d = new Draw()
  const { hw, h, rh, dp } = DEL
  const prof = [[-hw, 0], [hw, 0], [hw, h], [0, h + rh], [-hw, h]]
  d.col(R, 1.2).w('b').prism(prof, -dp, 0)
  // an explicit occluder on the facade, so nothing behind ever shows through
  {
    const g = new THREE.ShapeGeometry(new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y))))
    g.translate(0, 0, 0.02)
    d.fillGeo(g)
  }
  // ghost double-trace on the outline only: the beam can't settle on it
  d.col(R, 0.28).w('t')
  d.at(0.14, 0.06, 0.0)
  d.p2(prof, true, 0.03)
  d.pop()
  // roof slats
  d.col(R, 0.5).w('f')
  for (let z = -dp + 0.3; z < 0; z += 0.6) d.seg(-hw, h, z, 0, h + rh, z).seg(hw, h, z, 0, h + rh, z)
  // narrow dark windows at the corners
  d.col(R, 0.75).w('t')
  for (let f = 0; f < 2; f++) for (const x of [-2.85, 2.85]) d.rect(x - 0.4, 2.9 + f * 2.5, 0.8, 1.4, 0.04)
  // door ajar, the fd 3 string tied above it
  d.col(R, 1).w('m').rect(-0.6, 0, 1.2, 2.3, 0.04)
  d.seg(-0.6, 0, 0.04, -0.2, 0, 0.9).seg(-0.2, 0, 0.9, -0.2, 2.3, 0.9).seg(-0.6, 2.3, 0.04, -0.2, 2.3, 0.9)
  // the inode plaque, right on the facade
  d.col(R, 1.15).w('m').rect(-1.75, 2.55, 3.5, 1.65, 0.05)
  d.w('t').text('INO 393219', 0, 3.65, 0.34, 'center', 0.06)
  d.text('LINKS 0', 0, 3.17, 0.34, 'center', 0.06)
  d.text('SIZE 31G', 0, 2.69, 0.34, 'center', 0.06)
  d.col(R, 1.3).w('b').text('(DELETED)', 0, 6.15, 0.6, 'center', 0.06)
  d.col(HOT, 0.85).w('t').text('STILL OPEN · PID 1312 FD 3', 0, 5.35, 0.26, 'center', 0.06)
  // the eyelet the fd 3 wire is tied to
  d.col(HOT, 1.3).w('m').circle(0, DEL.eye, 0.2, 10, 0.35).seg(0, DEL.eye - 0.2, 0.35, 0, DEL.eye - 0.55, 0.06)
  const mats = { b: beamMaterial(WIDTH.b), t: beamMaterial(WIDTH.t), f: beamMaterial(WIDTH.f), m: beamMaterial(WIDTH.m) }
  const g = d.build({ mats })
  const group = new THREE.Group()
  group.add(g)
  return {
    group,
    update(t) {
      // a failing beam: mostly on, with brief dropouts
      const n = Math.floor(t * 11)
      const drop = hh(n * 1.7) < 0.12 ? 0.4 : 1
      const breathe = 0.85 + 0.15 * Math.sin(t * 3.1)
      for (const m of Object.values(mats)) m.uniforms.uGain.value = drop * breathe
    },
  }
}

// a hanging wire: chord from A to B with a parabolic sag
function hang(A, B, N, s) {
  const out = []
  for (let i = 0; i <= N; i++) {
    const f = i / N
    const p = new THREE.Vector3().lerpVectors(A, B, f)
    p.y -= s * 4 * f * (1 - f)
    out.push(p)
  }
  return out
}

// the fd mast at the lip of the write lift; wires 0-3 from gabbyd's window
const FDM = [-37.4, FE - 1.4]
function buildFds() {
  const d = new Draw()
  const src = [GBX + 1.8, UY + 5.9, -67.85]
  const ins = (i) => new THREE.Vector3(FDM[0] - 1.2 + i * 0.8, UY + 6.55, FDM[1])
  // mast, crossarm, insulators, number plates (user side: amber)
  d.at(FDM[0], UY, FDM[1])
  d.col(A, KU * 1.6).w('m').seg(0, 0, 0, 0, 7.0, 0).seg(-0.25, 0, 0, 0, 6.2, 0).seg(0.25, 0, 0, 0, 6.2, 0)
  d.w('t').seg(-1.6, 6.3, 0, 1.6, 6.3, 0).seg(-1.0, 5.6, 0, 0, 6.3, 0).seg(1.0, 5.6, 0, 0, 6.3, 0)
  for (let i = 0; i < 4; i++) {
    const x = -1.2 + i * 0.8
    d.col(i === 3 ? HOT : A, i === 3 ? 1.2 : KU * 1.6).w('t')
    d.seg(x, 6.3, 0, x, 6.55, 0).circle(x, 6.6, 0.07, 6, 0)
    d.box(x - 0.17, 5.85, -0.02, x + 0.17, 6.19, 0.02).text(String(i), x, 5.93, 0.18, 'center', 0.03)
    d.at(0, 0, -0.04, Math.PI)
    d.text(String(i), -x, 5.93, 0.18, 'center', 0)
    d.pop()
  }
  d.col(A, KU * 1.6).w('t').text('FD', 0, 4.6, 0.3, 'center', 0.05)
  d.pop()
  // the bracket on gabbyd's house, with its tag: these overhead wires are file descriptors
  d.col(A, KU * 1.8).w('t').rect(src[0] - 1.5, src[1] - 0.25, 3.0, 0.5, src[2] + 0.02)
  for (let i = 0; i < 4; i++) d.col(i === 3 ? HOT : AHOT, i === 3 ? 1.1 : 0.6).text(String(i), src[0] - 1.2 + i * 0.8, src[1] - 0.15, 0.3, 'center', src[2] + 0.04)
  d.at(src[0], src[1] + 0.35, src[2] + 0.04)
  d.col(AHOT, 0.75).w('t').text('FILE DESCRIPTORS', 0, 0, 0.35, 'center', 0)
  d.pop()
  for (let i = 0; i < 3; i++) {
    const a = new THREE.Vector3(src[0] - 1.2 + i * 0.8, src[1] - 0.25, src[2] + 0.1)
    d.col(A, KU * 1.4).w('t').poly(hang(a, ins(i), 40, 0.9 + i * 0.08).map((p) => p.toArray()))
  }
  // fd 0,1,2 run down to the VFS (/dev/null, /dev/null, the journal socket): dim
  for (let i = 0; i < 3; i++) {
    const B = new THREE.Vector3(-15.1 + (i - 1) * 0.35, KY + 3.2, -21.4)
    d.col(G, 0.32).w('f').poly(hang(ins(i), B, 60, 5 + i * 0.4).map((p) => p.toArray()))
  }
  const group = new THREE.Group()
  group.add(d.build())
  // fd 3: the brightest trace on the tube, window -> mast -> the deleted house's gable
  const a3 = new THREE.Vector3(src[0] - 1.2 + 3 * 0.8, src[1] - 0.25, src[2] + 0.1)
  const A3 = ins(3)
  const span1 = hang(a3, A3, 40, 1.14)
  const B = new THREE.Vector3(DEL.x, KY + DEL.eye, DEL.z + 0.35)
  const s1 = new Draw()
  s1.col(HOT, 1.5).w('b').poly(span1.map((p) => p.toArray()))
  group.add(s1.build())
  const s3 = new Draw()
  const N = 120
  const span2 = hang(A3, B, N, 4.5)
  const pts = span2.map((p) => [p.x - A3.x, p.y - A3.y, p.z - A3.z])
  s3.col(HOT, 1.6).w('b').poly(pts)
  // tag at mid-span
  const mid = pts[Math.floor(N * 0.5)]
  s3.at(mid[0], mid[1], mid[2])
  s3.col(HOT, 1.2).w('t').seg(0, 0, 0, 0, -0.5, 0).box(-0.75, -1.4, -0.01, 0.75, -0.5, 0).text('FD 3', 0, -1.15, 0.4, 'center', 0.01)
  s3.at(0, 0, -0.02, Math.PI)
  s3.text('FD 3', 0, -1.15, 0.4, 'center', 0)
  s3.pop()
  s3.pop()
  const g3 = s3.build()
  const pivot = new THREE.Group()
  pivot.position.copy(A3)
  pivot.add(g3)
  group.add(pivot)
  const axis = new THREE.Vector3().subVectors(B, A3).normalize()
  // a write in flight: a bright packet running the wire from 1312 to the gable, with a phosphor tail
  const L1 = span1.length - 1
  const local2 = span2.map((p) => p.clone().sub(A3))
  const q = new THREE.Quaternion()
  const tmp = new THREE.Vector3()
  // path parameter u in [0, 1]: first 22% is the short street span
  const at = (u, out) => {
    u = Math.min(1, Math.max(0, u))
    if (u < 0.22) {
      const f = (u / 0.22) * L1
      const i = Math.min(L1 - 1, Math.floor(f))
      return out.lerpVectors(span1[i], span1[i + 1], f - i)
    }
    const f = ((u - 0.22) / 0.78) * N
    const i = Math.min(N - 1, Math.floor(f))
    out.lerpVectors(local2[i], local2[i + 1], f - i).applyQuaternion(q)
    return out.add(A3)
  }
  const pulse = makeTrail(22, 1.9)
  group.add(pulse.group)
  return {
    group,
    fd3: {
      update(t) {
        const sw = 0.03 * Math.sin(t * 1.3) + 0.012 * Math.sin(t * 3.1)
        pivot.quaternion.setFromAxisAngle(axis, sw)
        q.copy(pivot.quaternion)
        const head = (t * 0.21 + 0.18) % 1.15
        pulse.update((i) => at(head - i * 0.006, tmp))
      },
    },
  }
}

// a travelling bright head with a fading tail: N short segments repositioned each frame
// (a pure function of the curve and t, so a still shows the afterglow too)
function makeTrail(N, gain, col = HOT, tail = G) {
  const group = new THREE.Group()
  const segs = []
  for (let i = 0; i < N; i++) {
    const s = new Draw()
    const k0 = Math.pow(1 - i / N, 2)
    const k1 = Math.pow(1 - (i + 1) / N, 2)
    s.col(i < 2 ? col : tail, gain * k0).w(i < 3 ? 'x' : 'b').seg(0, 0, 0, 1, 0, 0, gain * k1)
    const o = s.build()
    group.add(o)
    segs.push(o)
  }
  const P = new THREE.Vector3()
  const Q = new THREE.Vector3()
  const X = new THREE.Vector3(1, 0, 0)
  const dir = new THREE.Vector3()
  return {
    group,
    update(curve) {
      for (let i = 0; i < N; i++) {
        P.copy(curve(i))
        Q.copy(curve(i + 1))
        const o = segs[i]
        o.position.copy(P)
        dir.subVectors(Q, P)
        const len = dir.length()
        o.visible = len > 1e-4
        if (!o.visible) continue
        o.scale.set(len, 1, 1)
        o.quaternion.setFromUnitVectors(X, dir.normalize())
      }
    },
  }
}

function buildCage(L) {
  const d = new Draw()
  d.col(HOT, 0.95).w('m').box(-1.35, 0, -0.95, 1.35, 2.9, 0.95)
  d.col(G, 0.9).w('t')
  for (let i = 1; i < 6; i++) d.seg(-1.35 + i * 0.45, 0, 0.96, -1.35 + i * 0.45, 2.9, 0.96)
  d.seg(-1.35, 0, -0.95, 1.35, 2.9, -0.95).seg(1.35, 0, -0.95, -1.35, 2.9, -0.95)
  d.seg(0, 2.9, 0, 0, 3.5, 0)
  d.col(HOT, 1.05).w('t').text(L.n, 0, 3.0, 0.38, 'center', 0.97)
  const group = new THREE.Group()
  group.add(d.build())
  group.position.set(L.x, 0, FE + 1.5)
  // a call in flight: a bright pulse running down the shaft, afterglow above it
  const p = new Draw()
  const N = 16
  for (let i = 0; i < N; i++) {
    const k0 = 1.9 * Math.pow(1 - i / N, 2)
    const k1 = 1.9 * Math.pow(1 - (i + 1) / N, 2)
    for (const x of [-1.6, 1.6]) p.col(i < 2 ? HOT : G, k0).w(i < 2 ? 'x' : 'b').seg(x, i * 0.45, 0, x, (i + 1) * 0.45, 0, k1)
  }
  const pg = p.build()
  const pw = new THREE.Group()
  pw.add(pg)
  pw.position.set(L.x, 0, FE + 0.5)
  const root = new THREE.Group()
  root.add(group, pw)
  return {
    group: root,
    update(t) {
      const s = 0.5 + 0.5 * Math.sin(t * 0.37 + L.ph * 1.7)
      group.position.y = KY + 0.2 + s * (UY - 3.4)
      const f = (t * 0.45 + L.ph * 0.37) % 1
      pw.position.y = UY - f * (UY - KY)
      pw.visible = f < 0.97
    },
  }
}

// a signal in flight: a telegram pulse on the Signal Post wire, with afterglow
function buildPulse() {
  const N = 26
  const segs = []
  const group = new THREE.Group()
  for (let i = 0; i < N; i++) {
    const s = new Draw()
    const k0 = Math.pow(1 - i / N, 2)
    const k1 = Math.pow(1 - (i + 1) / N, 2)
    s.col(i < 2 ? HOT : G, 2.0 * k0).w(i < 3 ? 'x' : 'b').seg(0, 0, 0, 1, 0, 0, 2.0 * k1)
    const o = s.build()
    group.add(o)
    segs.push(o)
  }
  // the telegram envelope riding the head
  const env = new Draw()
  env.col(HOT, 1.4).w('m').rect(-0.6, -0.4, 1.2, 0.8, 0).p2([[-0.6, 0.4], [0, -0.05], [0.6, 0.4]], false, 0)
  env.col(HOT, 1.1).w('t').text('SIGHUP', 0, 0.55, 0.26, 'center', 0)
  const envG = env.build()
  group.add(envG)
  const P = new THREE.Vector3()
  const Q = new THREE.Vector3()
  const up = new THREE.Vector3(1, 0, 0)
  return {
    group,
    update(t, wire) {
      // the head runs from the lift-62 foot up to the Signal Post mast
      const head = ((t * 0.16 + 0.55) % 1)
      const at = (f) => wire.sag(wire.b, wire.a, 3.2, Math.min(1, Math.max(0, f)))
      const step = 0.012
      for (let i = 0; i < N; i++) {
        const a = at(head - i * step)
        const b = at(head - (i + 1) * step)
        P.set(...a)
        Q.set(...b)
        const o = segs[i]
        o.position.copy(P)
        const dir = Q.clone().sub(P)
        const len = dir.length() || 1e-4
        o.scale.set(len, 1, 1)
        o.quaternion.setFromUnitVectors(up, dir.normalize())
      }
      const h = at(head)
      envG.position.set(h[0], h[1] + 1.0, h[2])
    },
  }
}

function buildHands() {
  const d = new Draw()
  const hour = new Draw()
  hour.col(HOT, 1.3).w('b').seg(0, -0.2, 0, 0, 1.4, 0)
  const min = new Draw()
  min.col(HOT, 1.3).w('m').seg(0, -0.3, 0, 0, 2.2, 0)
  const sec = new Draw()
  sec.col(R, 1.0).w('t').seg(0, -0.5, 0, 0, 2.3, 0)
  const group = new THREE.Group()
  const H = hour.build()
  const M = min.build()
  const Sg = sec.build()
  group.add(H, M, Sg)
  // the second hand's afterglow: fading copies a quarter-second behind each other
  const ghosts = [0.45, 0.2, 0.08].map((k) => {
    const g = new Draw()
    g.col(R, k).w('t').seg(0, -0.5, 0, 0, 2.3, 0)
    const o = g.build()
    group.add(o)
    return o
  })
  void d
  return {
    group,
    update(t) {
      // 14:24 at night, the scheduler's tick sweeps the second hand
      const T = 14 * 3600 + 24 * 60 + t * 1.0
      Sg.rotation.z = -((T % 60) / 60) * Math.PI * 2
      ghosts.forEach((o, i) => (o.rotation.z = -(((T - 0.25 * (i + 1)) % 60) / 60) * Math.PI * 2))
      M.rotation.z = -((T % 3600) / 3600) * Math.PI * 2
      H.rotation.z = -((T % 43200) / 43200) * Math.PI * 2
    },
  }
}

function buildPuffs() {
  const WORDS = ['INFO', 'DEBUG', 'TICK', 'INFO', 'NOTE', 'DEBUG']
  const group = new THREE.Group()
  const items = WORDS.map((w, i) => {
    const d = new Draw()
    d.col(A, 0.85).w('t').text(w, 0, 0, 0.42, 'center', 0)
    d.dash([-0.8, -0.25, 0], [0.8, -0.25, 0], 0.15, 0.1)
    const o = d.build()
    group.add(o)
    return o
  })
  return {
    group,
    update(t) {
      items.forEach((o, i) => {
        const f = (t * 0.22 + i / items.length) % 1
        o.position.set(Math.sin(f * 5 + i) * 0.8 + f * 2.5, f * 9, 0)
        o.scale.setScalar(0.6 + f * 0.9)
        o.rotation.z = Math.sin(f * 4 + i) * 0.15
        o.visible = f < 0.95
      })
    },
  }
}

function buildCursor() {
  const d = new Draw()
  d.col(AHOT, 1.3).w('m').hatch(0, -0.02, 0.26, 0.42, 0.05, 0, 0)
  const g = d.build()
  return {
    group: g,
    update(t) {
      g.visible = Math.floor(t * 1.6) % 2 === 0
    },
  }
}

// the story props at the head of the write lift, at character scale; each is
// built facing local +z and turned to face the props camera (plus a small yaw)
const PROPS_CAM = [-43.2, UY + 1.55, -56.2]
const DEE_AT = [-47.0, UY, -51.2]
function buildProps() {
  const d = new Draw()
  const k = 1.0
  const face = (x, z, yaw = 0) => d.at(x, UY, z, Math.atan2(PROPS_CAM[0] - x, PROPS_CAM[2] - z) + yaw)
  // the pavement the props stand on: a kerb at the lip and faint staggered flagstone joints
  d.col(A, 0.14).w('f')
  for (let z = -56, r = 0; z < FE - 0.6; z += 1.1, r++) {
    const fade = Math.min(1, (z + 56) / 3)
    d.col(A, 0.14 * fade)
    d.seg(-50, UY + 0.01, z, -38, UY + 0.01, z)
    for (let x = -50 + (r % 2) * 0.8 + hh(r) * 0.4; x < -38; x += 1.6 + hh(r * 3 + x) * 0.5) d.seg(x, UY + 0.01, z, x, UY + 0.01, Math.min(FE - 0.6, z + 1.1))
  }
  d.col(A, 0.45).w('t').seg(-50, UY + 0.18, FE - 0.6, -38, UY + 0.18, FE - 0.6)
  // libc concierge booth with the ticket machine
  face(-43.6, -48.2, 0.1)
  d.col(A, k * 0.8).w('m').box(-0.5, 0, -0.4, 0.5, 1.3, 0.4)
  d.prism([[-0.6, 1.3], [0.6, 1.3], [0.6, 1.4], [-0.6, 1.4]], -0.5, 0.5)
  d.col(AHOT, k * 0.9).w('t').rect(-0.4, 0.86, 0.8, 0.34, 0.41)
  d.text('LIBC', 0, 0.93, 0.2, 'center', 0.42)
  d.col(A, k).rect(-0.25, 0.6, 0.5, 0.06, 0.41)
  d.col(AHOT, 1.1).p2([[-0.2, 0.63], [0.2, 0.63], [0.2, 0.3], [-0.2, 0.3]], true, 0.5)
  d.text('NR 1', 0, 0.42, 0.11, 'center', 0.51)
  d.col(A, k * 0.5).w('f').hatch(-0.45, 0.05, 0.45, 0.25, 0.07, 0, 0.41)
  d.pop()
  // ticket board with the returned errno ticket
  face(-45.0, -49.2, 0)
  d.col(A, k * 0.85).w('t').seg(-0.95, 0, 0, -0.95, 2.3, 0).seg(0.95, 0, 0, 0.95, 2.3, 0)
  d.box(-1.0, 1.05, -0.06, 1.0, 2.4, 0.0)
  d.col(AHOT, 0.85).text('RETURNED', 0, 2.2, 0.13, 'center', 0.02)
  for (const [x, y, txt] of [[-0.7, 1.9, '4096'], [0.7, 1.88, '512']]) {
    d.col(A, k * 0.8).rect(x - 0.21, y, 0.42, 0.24, 0.02).text(txt, x, y + 0.07, 0.1, 'center', 0.03)
  }
  d.at(0.0, 1.42, 0.04, 0, 0, 0.04)
  d.col(R, 1.25).w('m').rect(-0.78, -0.26, 1.56, 0.68, 0)
  d.w('m').text('-28', -0.7, -0.03, 0.22, 'left', 0.01)
  d.w('t').text('ENOSPC', 0.7, -0.03, 0.115, 'right', 0.01)
  d.col(R, 0.95).text('WRITE(3, BUF, 4096)', 0, -0.19, 0.07, 'center', 0.01)
  d.text('ERRNO', -0.68, 0.29, 0.07, 'left', 0.01)
  d.col(R, 0.8).w('f').dash([-0.78, 0.38, 0.01], [0.78, 0.38, 0.01], 0.025, 0.025)
  d.col(AHOT, 1).w('t').circle(0, 0.38, 0.03, 6, 0.02)
  d.pop()
  d.pop()
  // telegram lectern: kill -HUP 1312, about to go down lift 62
  face(-41.6, -50.6, 0)
  d.col(A, k * 0.85).w('t').seg(0, 0, 0, 0, 1.0, 0).seg(-0.25, 0, -0.25, 0.25, 0, 0.25).seg(-0.25, 0, 0.25, 0.25, 0, -0.25)
  d.at(0, 1.05, 0, 0, -0.55)
  d.col(A, k * 0.85).w('m').box(-0.5, -0.36, -0.04, 0.5, 0.36, 0)
  d.col(AHOT, 1.15).w('t').rect(-0.42, -0.3, 0.84, 0.6, 0.01)
  d.text('TELEGRAM', 0, 0.15, 0.1, 'center', 0.02)
  d.w('m').text('SIGHUP (1)', 0, -0.02, 0.11, 'center', 0.02)
  d.col(A, k).w('t').text('TO PID 1312', 0, -0.15, 0.075, 'center', 0.02)
  d.text('FROM 2048', 0, -0.25, 0.075, 'center', 0.02)
  d.pop()
  d.pop()
  // df gauge on a post, needle pinned in the red
  face(-46.6, -49.6, 0)
  d.col(A, k * 0.85).w('t').seg(0, 0, 0, 0, 1.4, 0).seg(-0.22, 0, 0, 0.22, 0, 0)
  d.at(0, 1.9, 0.02, 0, Math.PI / 2)
  d.col(A, k * 0.85).w('m').cyl(0.53, -0.12, 0, { n: 32, rings: 2, verts: 0 })
  d.pop()
  d.at(0, 1.9, 0.02)
  {
    const s0 = PG
    const s1 = PH
    PG = A
    PH = AHOT
    meter(d, 0.5, 1.0, { label: 'DF /', sub: '31G USED', big: '100%' })
    PG = s0
    PH = s1
  }
  d.pop()
  d.pop()
  // dmesg teleprinter on legs (the kernel's ring buffer, surfacing in green), paper curling out
  face(-42.6, -49.4, 0)
  d.col(G, 0.8).w('t')
  for (const [x, z] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) d.seg(x, 0, z, x, 0.75, z)
  d.w('m').box(-0.55, 0.75, -0.38, 0.55, 1.1, 0.38)
  d.prism([[-0.55, 1.1], [0.55, 1.1], [0.55, 1.2], [-0.55, 1.3]], -0.38, 0.38)
  d.w('f')
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) d.rect(-0.46 + i * 0.13, 0.81 + r * 0.1, 0.1, 0.06, 0.39)
  d.col(G, 0.9).w('t').text('RING BUFFER', 0, 1.0, 0.07, 'center', 0.39)
  d.at(0, 1.3, -0.1)
  d.ring(0.14, 0, 12)
  d.pop()
  d.pop()
  // the paper rising from the platen, the latest dmesg lines printed on it
  const pd = new Draw()
  pd.at(0, 1.3, -0.1, 0, -0.12)
  pd.col(HOT, 0.75).w('t')
  pd.prism([[-0.5, 0], [0.5, 0], [0.5, 0.78], [0.42, 0.86], [-0.5, 0.86]], -0.005, 0.005, { sides: false })
  pd.col(HOT, 1.0).w('t').text('[51840.426295]', -0.44, 0.62, 0.075, 'left', 0.01)
  pd.text('NVME0N1P2: 100% FULL', -0.44, 0.47, 0.075, 'left', 0.01)
  pd.col(R, 1.05).text('INO 393219 NLINK 0', -0.44, 0.32, 0.075, 'left', 0.01)
  pd.col(R, 1.05).text('OPEN: PID 1312 FD 3', -0.44, 0.17, 0.075, 'left', 0.01)
  pd.col(HOT, 0.5).w('f').dash([-0.44, 0.07, 0.01], [0.3, 0.07, 0.01], 0.05, 0.04)
  pd.pop()
  const group = new THREE.Group()
  group.add(d.build())
  const pg = pd.build()
  const pwrap = new THREE.Group()
  pwrap.position.set(-42.6, UY, -49.4)
  pwrap.rotation.y = Math.atan2(PROPS_CAM[0] + 42.6, PROPS_CAM[2] + 49.4)
  pwrap.add(pg)
  group.add(pwrap)
  // the gauge needle quivers; its afterglow is drawn as fading ghosts at earlier times
  const nd = needleTrail(0.5, 4)
  nd.group.position.set(-46.6, UY + 1.9, -49.6)
  nd.group.rotation.y = Math.atan2(PROPS_CAM[0] + 46.6, PROPS_CAM[2] + 49.6)
  group.add(nd.group)
  return {
    group,
    printer: {
      update(t) {
        pg.rotation.x = 0.008 * Math.sin(t * 2.3)
        nd.update(t)
      },
    },
  }
}

// a needle with phosphor persistence: n copies at t - 0.04 i, gain 0.5^i
function needleTrail(r, n) {
  const group = new THREE.Group()
  const copies = []
  for (let i = 0; i < n; i++) {
    const d = new Draw()
    d.col(R, 1.3 * Math.pow(0.5, i)).w(i ? 't' : 'm').seg(0, 0, 0, 0, r * 0.82, 0)
    if (!i) d.col(AHOT, 1).w('t').seg(0, 0, 0, 0, -r * 0.15, 0)
    const o = d.build()
    o.position.z = 0.06
    group.add(o)
    copies.push(o)
  }
  const a0 = Math.PI * 1.25
  const a1 = -Math.PI * 0.25
  return {
    group,
    update(t) {
      copies.forEach((o, i) => {
        const tt = t - 0.04 * i
        const f = 1.03 + 0.02 * Math.sin(tt * 23.0) + 0.01 * Math.sin(tt * 57.0)
        o.rotation.z = a0 + (a1 - a0) * f - Math.PI / 2
      })
    },
  }
}

// ------------------------------------------------------------------ HUD: the instrument's readouts
function buildHud() {
  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(0, 1280, 720, 0, -10, 10)
  const d = new Draw()
  // two corner readouts and the trigger marker, nothing else: the film carries its own titles
  d.col(G, 0.3).w('t').text('[51840.426295]', 64, 40, 9, 'left', 0)
  d.col(R, 0.35).text('NVME0N1 100%', 1216, 40, 9, 'right', 0)
  d.col(G, 0.3).p2([[34, 368], [44, 360], [34, 352]], true, 0)
  d.text('T', 22, 355, 9, 'center', 0)
  const g = d.build()
  scene.add(g)
  return { scene, cam }
}
