// MOTHERBOARD TOWN, the film city: THE EDGE (the boundary), the card's cut edge and the lifts.
//
// The great wall is the user-space card's routed edge seen in section, a
// 25 mm multilayer: navy mask skins top and bottom, copper planes and signal
// layers in the glass-epoxy, the woven glass bundles cut across in rows, and
// buried vias between the planes. Close up it reads as a PCB cross-section;
// past ~40 m the fine detail fades to clean strata (continuous copper planes,
// bright navy skins). The only ways down are the castellations: every lift's
// half-via, plated gold the full height of the wall, its cage riding two gold
// header pins down to a landing pad on the motherboard, a header-housing
// lintel on the pins with the syscall's number and name, an activity LED, and
// (only over kill, 62) a red privilege lamp. A black FR4 station tab spans
// each lift's pins at eye level over the landing ("<n> <name>", and the red
// RING 0 tag: red marks privilege). Three placards on gold standoffs carry the
// wall's story signage (THE KERNEL, SYSCALL STATIONS, THE BOUNDARY). The Open
// File Turnstiles (struct file) at the VFS plaza's west side are trimmer pots.
//
// OUT-CONTRACT  buildEdge(K) -> {
//   name: 'edge',
//   face,                 the cut face mesh (z = Z.edge + 0.03, Y.upper .. Y.heights)
//   cages,                { gold, plastic, ceramic, plate } InstancedMeshes, one instance per LIFTS entry
//   sectionMat,           the strata material (also K.M.edgeSection, for walls that should match)
//   root
// }
// Kept: the cut face on Z.edge from Y.upper to Y.heights (the section crane
// and every lift shot frame it square-on); every lift cage where
// paper.lift(n).cagePos() says, synced after the director (K.onSync), at the
// CAGE footprint (floor at the cage position, riders 0.1 m above it); the
// lift tops (gangplank over the notch from lift.<n>.top to the docked cage)
// and the lift bottoms' landings (lift.<n>.bottom, operator.<n>) clear; the
// turnstile hubs at city.turnstile(i) + 1 m (the fd strings pass through them).
// Claimed: 'lift-cages' (drawn here), 'tube-glass' (the castellation replaces
// the tubes). The plan's statics in the edge region are not skinned at all.
//
// Life here (BOARD.md §5):
//   - veins: light packets run along the section's copper planes toward the
//     castellations (cool blue); by the file lifts they clot amber while the
//     disk is full and flush bright when the free-wave reaches the wall;
//   - bracket fungus: QFN shelves accreting up the face away from the lifts;
//     by the file lifts they stop growing under the stall and grow again after;
//   - sparse ivy: kapton and green-flex leaves on enamelled stems sagging from
//     the lip; by the file lifts it browns and droops while the disk is full,
//     and flushes when the free-wave reaches the wall;
//   - barnacles: 0402s, solder beads and SOT-23s round the pins' feet;
//   - traffic: light packets ride the pins (down the east pin into the
//     kernel, back up the west pin) as often as the lift's process is busy;
//     the lintel LED lights while the cage is moving or its group is busy;
//   - the write gate (lift 1): page porters walk the card to the lip, step onto
//     the east pin and climb down it. While the disk is full the writer blocks:
//     the porters pack nose to tail up the pin from the foot, eyes dim, inching.
//     gabbyd's writes (every 1.6 s) run down the west pin, flash red where they
//     meet the jam (ENOSPC) and fall onto a growing heap of dead packets beside
//     the landing. On the free-wave the jam drains, the heap goes out and the
//     porters walk through again;
//   - the alarm (ENOSPC sting) turns every lintel LED red.
// Determinism: everything is a function of (t, sys) and hash(); the write
// gate's queue integrates closed-form rates on a fixed grid once (a table that
// depends only on the story marks), never on the frame history.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { G, mat, hash, lin, clamp01, smooth, frac, compose, rodM, dirM, GEO, RED, FONTS, decal } from './kit.js'
import { CAGE, XW } from '../city/layout.js'
import { SCENE_ACT } from './life.js'

// atlas styles (px kept small: the atlas is shared)
const STYLE = {
  silk: { px: 56, font: 'silk', fg: '#e4e4da', weight: 700 },
  num: { px: 64, font: 'silk', fg: '#e4e4da', weight: 700 },
  small: { px: 44, font: 'silk', fg: '#e4e4da', weight: 700 },
  laser: { px: 60, font: 'laser', fg: '#c9cbce', weight: 700 },
  board: { px: 88, font: 'silk', fg: '#eeeee4', weight: 700 },
  boardSub: { px: 60, font: 'silk', fg: '#d8d9d0', weight: 700 },
}
const NOTCH = 1.7 // the card's castellation radius (heights.js cuts the same notch in the card)
const RAIL_DX = 1.5 // header pins either side of the cage
const RAIL_Z = -62.9 // ... a little behind the cage's centre line (CAGE.z -62.2)
const RAIL_W = 0.26
const LINTEL_Y = 44.0 // lintel bottom (the docked cage's roof is at 43.3)
const LINTEL_H = 1.25
const PIN_TOP = 45.75
const SPACER = 0.6 // the plastic spacer at each pin's foot
const CAGE_FRONT = CAGE.z + 1.15 // the cage's front face (buildCages: d 2.3)
const TAB_Z = CAGE_FRONT + 0.36 // the station tab's centre plane, in front of the cage's path
const FILE_X = -140 // the file lifts' centre: where the full disk weighs on the wall
const FILE_R = 50

// what the lift's process is, for its rhythm (life.activity owners)
const OWNER = { file: 'default', memory: 'kernel', clock: 'kernel', process: 'init', tty: 'bash', pipe: 'bash', signal: 'kernel', socket: 'eth0' }

// the wall's story signage (the plan's enamel boards, cliff.js), at their x/y
const BOARDS = [
  { w: 15, h: 1.6, t1: 'THE KERNEL  ·  RING 0', t2: 'ADMITTANCE BY SYSCALL ONLY', x: -42, y: 33.2 },
  { w: 12, h: 1.3, t1: 'SYSCALL STATIONS  ·  FILES', t2: 'read  ·  write  ·  openat  ·  unlinkat  ·  statx', x: -183, y: 33.4 },
  { w: 12, h: 1.3, t1: 'THE BOUNDARY', t2: 'USER SPACE ABOVE  ·  KERNEL BELOW', x: 118, y: 33.4 },
]

export function buildEdge(K) {
  const { M, Y, Z, LIFTS } = K
  const root = new THREE.Group()
  root.name = 'board:edge'
  K.root.add(root)
  K.claim('lift-cages')
  K.claim('tube-glass')
  // The plan's receiving stations at the lift feet (hoods, Ring 0 collars,
  // enamel plates) reach to z -59.9, past the edge region (regionOf: z <
  // Z.edge + 3), so the kernel's and the yard's skins would draw them hanging
  // in front of the cages. Every later K.skin call drops that band (the lifts
  // are drawn here). The clean fix is regionOf's edge band at Z.edge + 4.2.
  {
    const skin0 = K.skin
    // the receiving stations, and the slivers of the wall's plinths whose centres fall under Y.upper + 0.3
    const band = (c) => (c.z < Z.edge + 4.2 && c.z > Z.edge - 0.25 && c.y > Y.upper + 0.3 && c.y < Y.heights - 0.3) || (c.z < Z.edge + 1.5 && c.z > Z.edge - 0.25 && c.y > Y.upper - 1)
    // the station heads on the lip (pedestals, enamel plates, bonnets): the lintels replace them
    const head = (c) => c.z > Z.edge - 1.3 && c.z < Z.edge && c.y > Y.heights + 0.05 && LIFTS.some((L) => Math.abs(L.x - c.x) < 2.2)
    const extra = { kernel: band, yard: band, heights: head }
    K.skin = (region, o = {}) => {
      const f = extra[region]
      return skin0(region, f ? { ...o, drop: (c, tri) => f(c) || (o.drop ? o.drop(c, tri) : false) } : o)
    }
  }
  // the edge's own finishes (M.gold reads as brown wood against the dark studio at night)
  M.edgeGold = M.gold.clone()
  M.edgeGold.color.set('#e9b85c')
  M.edgeGold.roughness = 0.2
  M.edgeGold.envMapIntensity = 2.6
  M.edgeGoldHi = new THREE.MeshStandardMaterial({ color: '#ffe0a0', metalness: 1, roughness: 0.08, envMapIntensity: 3.2 })
  M.edgeNavy = new THREE.MeshPhysicalMaterial({ color: '#0f2453', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.5 })
  M.edgeBlack = new THREE.MeshPhysicalMaterial({ color: '#0c0d0f', roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.5 })
  M.edgeRedMask = new THREE.MeshPhysicalMaterial({ color: '#8a1119', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.5 })
  M.edgeWhite = new THREE.MeshStandardMaterial({ color: '#e9e7e0', roughness: 0.38 })

  const W = Z.edge // the face plane
  const b = K.build()
  // silkscreen / laser marks: one atlas entry per distinct string and style (the
  // atlas is shared by every district), drawn in this district's own Build
  const ents = new Map()
  const ent = (s, style = 'silk') => {
    const k = `${style}|${s}`
    if (!ents.has(k)) {
      const o = STYLE[style]
      ents.set(k, K.atlas.text(s, { px: o.px, font: FONTS[o.font], fg: o.fg, weight: o.weight, track: o.track || 0 }))
    }
    return ents.get(k)
  }
  const mark = (s, x, y, z, h, o = {}) => decal(b, 'decal', ent(s, o.style), x, y, z, h, o)
  // a mark fitted into a box (w x h max): returns its width
  const fit = (s, x, y, z, wmax, hmax, o = {}) => {
    const e = ent(s, o.style)
    const h = Math.min(hmax, wmax / e.aspect)
    return mark(s, x, y, z, h, o)
  }
  const xs = LIFTS.map((L) => L.x)
  const nearLift = (x, d) => xs.some((lx) => Math.abs(lx - x) < d)

  // ================================================================= the face: the card's edge in section
  const { material: sectionMat, U: SU } = strataMaterial(Y, xs)
  M.edgeSection = sectionMat
  M.edgeBarrel = barrelMaterial(W)
  let face
  {
    const sorted = [...xs].sort((a, c) => a - c)
    const spans = []
    let x0 = -XW
    for (const lx of sorted) {
      spans.push([x0, lx - NOTCH])
      x0 = lx + NOTCH
    }
    spans.push([x0, XW])
    const geos = spans.filter(([a, c]) => c - a > 0.01).map(([a, c]) => {
      const g = new THREE.PlaneGeometry(c - a, Y.heights - Y.upper + 0.1)
      g.translate((a + c) / 2, (Y.heights + Y.upper - 0.1) / 2, W + 0.03)
      return g
    })
    face = new THREE.Mesh(mergeGeometries(geos), sectionMat)
    face.name = 'board:edge:face'
    face.receiveShadow = true
    face.castShadow = false
    root.add(face)
    // the underfill bead along the foot, where the card meets the motherboard
    for (const [a, c] of spans) if (c - a > 0.4) b.addM('epoxy', new THREE.CylinderGeometry(0.2, 0.2, c - a, 6, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), mat((a + c) / 2, Y.upper, W + 0.03, 0, 0, 0))
  }

  // ================================================================= the castellations, pins, lintels, tabs, pads
  // a chamfered square spacer (a = half width) with the pin's entry hole
  const chamfer = new THREE.CylinderGeometry(0.2 * Math.SQRT2, 0.3 * Math.SQRT2, 0.1, 4, 1).rotateY(Math.PI / 4)
  for (const L of LIFTS) {
    const x = L.x
    // the plated half-hole, the full height of the wall (inside the card's notch too)
    b.addM('edgeBarrel', new THREE.CylinderGeometry(NOTCH - 0.03, NOTCH - 0.03, Y.heights - Y.upper + 0.04, 24, 1, true, Math.PI / 2, Math.PI), mat(x, (Y.heights + Y.upper) / 2, W))
    // the plating's cut lips on the face either side of the notch
    for (const s of [-1, 1]) b.box('edgeGold', x + s * (NOTCH - 0.02), (Y.heights + Y.upper) / 2, W + 0.05, 0.09, Y.heights - Y.upper - 0.7, 0.05)
    // its annular ring on the card top, behind the lip
    b.addM('gold', new THREE.RingGeometry(NOTCH, NOTCH + 0.55, 24, 1, 0, Math.PI), mat(x, Y.heights + 0.015, W, 0, -Math.PI / 2))
    // the gangplank: a gold tongue over the notch from the lane to the docked cage
    b.box('edgeGold', x, Y.heights + 0.03, (W - 1.9 + CAGE.z - 1.15) / 2, 2.0, 0.06, CAGE.z - 1.15 - (W - 1.9))
    b.box('plastic', x, Y.heights + 0.025, W - 1.95, 2.1, 0.05, 0.12)
    // the two header pins, from the motherboard to above the lintel
    for (const s of [-1, 1]) {
      const px = x + s * RAIL_DX
      b.blk('edgeGold', px, Y.upper, RAIL_Z, RAIL_W, PIN_TOP - Y.upper - 0.25, RAIL_W)
      b.addM('edgeGold', new THREE.ConeGeometry(RAIL_W * 0.7, 0.25, 4, 1).rotateY(Math.PI / 4), mat(px, PIN_TOP - 0.125, RAIL_Z))
      // a bright edge on the pin's two front corners (the plating catching the softbox)
      for (const e of [-1, 1]) b.blk('edgeGoldHi', px + e * (RAIL_W / 2 - 0.012), Y.upper + SPACER, RAIL_Z + RAIL_W / 2 - 0.012, 0.03, PIN_TOP - Y.upper - SPACER - 0.25, 0.03)
      // the plastic spacer at the foot (chamfered, the pin's entry hole), and its solder fillet
      b.blk('plastic', px, Y.upper, RAIL_Z, 2 * 0.3, SPACER - 0.1, 2 * 0.3)
      b.addM('plastic', chamfer, mat(px, Y.upper + SPACER - 0.05, RAIL_Z))
      b.box('hole', px, Y.upper + SPACER + 0.002, RAIL_Z, RAIL_W + 0.1, 0.01, RAIL_W + 0.1)
      b.addM('solder', new THREE.ConeGeometry(0.46, 0.22, 12, 1, true), mat(px, Y.upper + 0.11, RAIL_Z))
      // brackets tying the pin back to the wall, every 6.5 m
      for (let y = Y.upper + 4; y < Y.heights - 1; y += 6.5) b.box('edgeGold', px, y, (RAIL_Z + W) / 2, 0.12, 0.22, Math.abs(RAIL_Z - W))
    }
    // the lintel: a header housing on the pins, the number and name in silk on both faces
    const ly = LINTEL_Y + LINTEL_H / 2
    b.box('plastic', x, ly, RAIL_Z, 2 * RAIL_DX + 0.75, LINTEL_H, 0.8)
    for (let i = 0; i < 5; i++) for (const dz of [-0.18, 0.18]) b.box('hole', x - 1.0 + i * 0.5, LINTEL_Y + LINTEL_H + 0.002, RAIL_Z + dz, 0.16, 0.01, 0.16)
    for (const [dz, ry] of [[0.41, 0], [-0.41, Math.PI]]) {
      mark(String(L.n), x, ly + 0.2, RAIL_Z + dz, 0.62, { face: 'wall', ry, style: 'num' })
      const e = ent(L.name)
      mark(L.name, x, ly - 0.33, RAIL_Z + dz, 0.34, { face: 'wall', ry, w: Math.min(3.3, 0.34 * e.aspect) })
    }
    // the privilege lamp: only where privilege is really checked (kill)
    if (L.name === 'kill') {
      b.addM('red', G.hemi, mat(x + 1.45, LINTEL_Y + LINTEL_H, RAIL_Z, 0, 0, 0, 0.3, 0.36, 0.3))
      b.addM('solder', G.cyl(16), mat(x + 1.45, LINTEL_Y + LINTEL_H + 0.02, RAIL_Z, 0, 0, 0, 0.4, 0.05, 0.4))
    }
    // the station tab: a black FR4 header board across the pins at eye level over the
    // landing, in front of the cage's path, the call in silk and the red RING 0 tag
    {
      const ty = Y.upper + 5.45
      const ARM = RAIL_DX + RAIL_W / 2 + 0.15
      const tw = 2 * ARM + 0.12
      b.box('edgeBlack', x, ty, TAB_Z, tw, 0.95, 0.08)
      for (const e of [-1, 1]) b.box('edgeGold', x, ty + e * 0.455, TAB_Z + 0.02, tw - 0.1, 0.04, 0.05)
      // its arms back to clamps on the pins' outer sides (clear of the cage and of the porters on the pin faces)
      for (const s of [-1, 1]) {
        const ax = x + s * ARM
        b.box('edgeGold', ax, ty, (RAIL_Z + TAB_Z - 0.04) / 2, 0.1, 0.12, TAB_Z - 0.04 - RAIL_Z)
        b.box('plastic', x + s * (RAIL_DX + RAIL_W / 2 + 0.07), ty, RAIL_Z, 0.16, 0.3, RAIL_W + 0.12)
        b.box('nickel', ax, ty, TAB_Z + 0.055, 0.14, 0.14, 0.04)
      }
      const en = ent(String(L.n), 'num')
      const em = ent(L.name)
      const hn = 0.6
      const hm = Math.min(0.36, (tw - 0.5 - hn * en.aspect - 0.2) / em.aspect)
      const wn = hn * en.aspect
      const wm = hm * em.aspect
      const x0 = x - (wn + 0.2 + wm) / 2
      mark(String(L.n), x0 + wn / 2, ty + 0.03, TAB_Z + 0.045, hn, { face: 'wall', style: 'num' })
      mark(L.name, x0 + wn + 0.2 + wm / 2, ty + 0.0, TAB_Z + 0.045, hm, { face: 'wall' })
      // the privilege tag hanging under it
      const ry0 = ty - 0.475 - 0.2
      b.box('edgeRedMask', x, ry0, TAB_Z, 1.5, 0.3, 0.05)
      for (const e of [-1, 1]) b.box('nickel', x + e * 0.6, ty - 0.5, TAB_Z, 0.04, 0.1, 0.04)
      fit('RING 0  ·  PRIVILEGED', x, ry0, TAB_Z + 0.03, 1.36, 0.24, { face: 'wall', style: 'small' })
    }
    // the landing on the motherboard: a gold pad under the cage, its outline and the call in silk
    b.box('gold', x, Y.upper + 0.02, CAGE.z - 0.1, 2.9, 0.04, 2.8)
    b.box('hole', x, Y.upper + 0.025, CAGE.z - 0.1, 0.9, 0.02, 0.9)
    {
      const en = ent(String(L.n), 'num')
      const em = ent(L.name)
      const wn = 0.62 * en.aspect
      const wm = 0.46 * em.aspect
      const x0 = x - (wn + 0.25 + wm) / 2
      mark(String(L.n), x0 + wn / 2, Y.upper + 0.035, -58.4, 0.62, { style: 'num' })
      mark(L.name, x0 + wn + 0.25 + wm / 2, Y.upper + 0.035, -58.45, 0.46)
    }
    // the trace from the pad toward the sys_call_table (kernel.js lands it)
    b.box('copper', x, Y.upper + 0.03, -57.0, 0.5, 0.05, 2.6)
    b.addM('gold', new THREE.RingGeometry(0.28, 0.6, 16), mat(x, Y.upper + 0.06, -55.6, 0, -Math.PI / 2))
    // the castellation's pin number in silk on the card, behind the gangplank
    mark(String(L.n), x + 2.0, Y.heights + 0.02, W - 1.35, 0.55, { ry: Math.PI, style: 'num' })
  }
  // the write gate's walkway: a gold strap from the card over the notch to lift 1's east pin
  {
    const L1 = LIFTS.find((L) => L.n === 1)
    const px = L1.x + RAIL_DX
    const z0 = W - 1.4
    const z1 = RAIL_Z + RAIL_W / 2
    b.box('edgeGold', px, Y.heights + 0.03, (z0 + z1) / 2, 0.44, 0.06, z1 - z0)
  }
  // the keep-out line on the motherboard along the foot, broken at every landing
  for (let x = -XW + 1; x < XW - 1; x += 2.2) if (!nearLift(x, 2.6)) b.box('silk', x, Y.upper + 0.03, -60.1, 1.3, 0.03, 0.22)
  for (const kx of [-20, 18, 118, 190]) {
    mark('KEEP OUT  ·  RING 0  ·  CROSS BY SYSCALL ONLY', kx, Y.upper + 0.035, -59.0, 0.6)
  }
  mark('USER  ▲', -32, Y.upper + 0.035, -61.2, 0.55)
  mark('KERNEL  ▼', -8, Y.upper + 0.035, -61.2, 0.55)

  // ================================================================= the placards (the wall's story signage)
  // Black FR4 on four nickel standoffs, a gold plated rim, the words in silk,
  // two 5 mm LEDs on bent wire stalks lighting it from above.
  for (const B of BOARDS) {
    const zf = W + 0.5
    b.box('edgeBlack', B.x, B.y, zf, B.w, B.h, 0.1)
    for (const e of [-1, 1]) {
      b.box('edgeGold', B.x, B.y + e * (B.h / 2 - 0.03), zf + 0.052, B.w - 0.04, 0.05, 0.02)
      b.box('edgeGold', B.x + e * (B.w / 2 - 0.03), B.y, zf + 0.052, 0.05, B.h - 0.04, 0.02)
    }
    for (const ex of [-1, 1])
      for (const ey of [-1, 1]) {
        const sx = B.x + ex * (B.w / 2 - 0.45)
        const sy = B.y + ey * (B.h / 2 - 0.25)
        b.addM('nickel', new THREE.CylinderGeometry(0.11, 0.11, zf - 0.05 - (W + 0.03), 6).rotateX(Math.PI / 2), mat(sx, sy, (zf - 0.05 + W + 0.03) / 2))
        b.addM('solder', GEO.lowSphere, mat(sx, sy, zf + 0.06, 0, 0, 0, 0.09, 0.09, 0.03))
      }
    fit(B.t1, B.x, B.y + B.h * 0.17, zf + 0.055, B.w - 1.4, B.h * 0.46, { face: 'wall', style: 'board' })
    fit(B.t2, B.x, B.y - B.h * 0.25, zf + 0.055, B.w - 1.6, B.h * 0.27, { face: 'wall', style: 'boardSub' })
    // the lamps: a wire stalk out of the wall above the board, bent over, an LED looking down at it
    for (const s of [-1, 1]) {
      const lx = B.x + s * B.w * 0.3
      const y0 = B.y + B.h / 2 + 0.25
      const a = new THREE.Vector3(lx, y0, W + 0.04)
      const k = new THREE.Vector3(lx, y0 + 0.5, W + 0.5)
      const c = new THREE.Vector3(lx, y0 + 0.55, W + 1.25)
      b.addM('tin', G.box, rodM(new THREE.Matrix4(), a, k, 0.05))
      b.addM('tin', G.box, rodM(new THREE.Matrix4(), k, c, 0.05))
      b.addM('solder', GEO.lowSphere, mat(lx, y0, W + 0.06, 0, 0, 0, 0.12, 0.12, 0.05))
      b.addM('plastic', G.cyl(10), mat(lx, y0 + 0.47, W + 1.25, 0, 0, 0, 0.13, 0.14, 0.13))
      b.addM('warm', GEO.led, mat(lx, y0 + 0.4, W + 1.25, 0, Math.PI, 0, 0.11, 0.16, 0.11))
    }
  }

  // ---------------------------------------------------------------- barnacles: round the pins' feet only
  {
    const barnacle = (x, y, z, seed) => {
      const k = hash(seed * 3.7)
      const S = 0.62
      const ry = hash(seed * 5.1) * Math.PI
      const fillet = (fx, fz, r) => b.addM('solder', GEO.lowSphere, mat(fx, y + 0.01, fz, ry, 0, 0, r, 0.025, r))
      if (k < 0.4) {
        // an 0402: a ceramic body with two bright tin ends, filleted to the board
        const s = (0.8 + hash(seed * 2.3) * 0.5) * S
        b.addM('ceramic', G.box, mat(x, y + 0.065 * s, z, ry, 0, 0, 0.22 * s, 0.13 * s, 0.4 * s))
        for (const e of [-1, 1]) {
          const ex = x + Math.sin(ry) * e * 0.2 * s
          const ez = z + Math.cos(ry) * e * 0.2 * s
          b.addM('solder', G.box, mat(ex, y + 0.07 * s, ez, ry, 0, 0, 0.235 * s, 0.145 * s, 0.07 * s))
          fillet(ex + Math.sin(ry) * e * 0.05, ez + Math.cos(ry) * e * 0.05, 0.12 * s)
        }
      } else if (k < 0.7) {
        b.addM('solder', GEO.lowSphere, mat(x, y + 0.02, z, ry, 0, 0, S * (0.11 + 0.08 * hash(seed)), S * (0.07 + 0.05 * hash(seed + 1)), S * (0.11 + 0.08 * hash(seed + 2))))
      } else {
        // a SOT-23 with its three gull legs, each filleted
        b.addM('epoxy', G.box, mat(x, y + 0.08 * S, z, ry, 0, 0, 0.3 * S, 0.12 * S, 0.17 * S))
        for (const [dx, dz] of [[-0.1, 0.12], [0.1, 0.12], [0, -0.12]]) {
          const lx = x + S * (dx * Math.cos(ry) + dz * Math.sin(ry))
          const lz = z + S * (-dx * Math.sin(ry) + dz * Math.cos(ry))
          b.addM('tin', G.box, mat(lx, y + 0.03 * S, lz, ry, 0, 0, 0.05 * S, 0.03 * S, 0.08 * S))
          fillet(lx, lz, 0.05)
        }
      }
    }
    LIFTS.forEach((L, li) => {
      for (const s of [-1, 1]) {
        const px = L.x + s * RAIL_DX
        // on the board round the spacer, a few on its top (never up the pin)
        const n = 3 + Math.floor(hash(li * 7.3 + s) * 4)
        for (let i = 0; i < n; i++) {
          const seed = li * 57 + (s + 1) * 13 + i + 900
          const a = hash(seed) * Math.PI * 2
          const onTop = hash(seed * 2.9) < 0.25
          const r = onTop ? 0.2 : 0.42 + hash(seed * 1.3) * 0.4
          const bx = px + Math.cos(a) * r
          const bz = RAIL_Z + Math.sin(a) * r * 0.7
          if (!onTop && bz > CAGE.z - 1.25 && bz < CAGE_FRONT + 0.1 && Math.abs(bx - L.x) < 1.35) continue
          if (onTop && Math.abs(Math.cos(a)) * r < RAIL_W && Math.abs(Math.sin(a)) * r < RAIL_W) continue
          barnacle(bx, onTop ? Y.upper + SPACER : Y.upper + 0.04, bz, seed)
        }
      }
      // two at the landing pad's front corners
      for (const e of [-1, 1]) if (hash(li * 3.1 + e) < 0.6) barnacle(L.x + e * 1.32, Y.upper + 0.04, CAGE.z + 1.25, li * 31 + e + 2000)
    })
  }

  // ================================================================= the cages (claimed: drawn here, one instance per lift)
  const cages = buildCages(K, root, ent)
  const _m = new THREE.Matrix4()
  const _s = new THREE.Matrix4()
  K.onSync(() => {
    LIFTS.forEach((L, i) => {
      const p = K.paper.lift(L.n).cagePos()
      _m.makeTranslation(p.x, p.y, p.z)
      cages.gold.setMatrixAt(i, _m)
      cages.plastic.setMatrixAt(i, _m)
      cages.ceramic.setMatrixAt(i, _m)
      _s.makeScale(cages.plateW[i], 1, 1)
      cages.plate.setMatrixAt(i, _m.multiply(_s))
    })
    for (const m of [cages.gold, cages.plastic, cages.ceramic, cages.plate]) m.instanceMatrix.needsUpdate = true
  })

  // ================================================================= the Open File Turnstiles (struct file)
  buildTurnstiles(K, b, mark)

  // ================================================================= life on the wall
  wallLife(K, root, SU)

  return { name: 'edge', face, cages, sectionMat, root }
}

// ---------------------------------------------------------------- the strata material
// World-space section of a thick multilayer: the face has no UVs that matter.
// U: the veins' per-frame uniforms (time, and the clot / flush levels along x).
const VGRID = 64
function strataMaterial(Y, liftXs) {
  // the stack, top down: [centre y, half thickness, 0 plane | 1 signal layer]
  const P = [[Y.heights - 0.44, 0.07, 1]]
  let y = Y.heights - 0.44
  for (let i = 0; ; i++) {
    y -= 1.25 + 1.15 * hash(i * 3.1 + 0.7)
    if (y < Y.upper + 1.3) break
    P.push([y, i % 2 ? 0.09 : 0.13 + 0.04 * hash(i * 5.3), i % 2])
  }
  P.push([Y.upper + 0.44, 0.07, 1])
  const N = P.length
  const NL = liftXs.length
  const arr = (k) => `float[${N}](${P.map((p) => p[k].toFixed(3)).join(', ')})`
  const U = {
    uEdT: { value: 0 },
    uEdClot: { value: new Array(VGRID).fill(0) },
    uEdFlush: { value: new Array(VGRID).fill(0) },
    uEdAct: { value: 0.7 },
  }
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0 })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vEdW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvEdW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vEdW;
uniform float uEdT;
uniform float uEdAct;
uniform float uEdClot[${VGRID}];
uniform float uEdFlush[${VGRID}];
const float EPY[${N}] = ${arr(0)};
const float EPH[${N}] = ${arr(1)};
const float EPT[${N}] = ${arr(2)};
const float EDLX[${NL}] = float[${NL}](${liftXs.map((v) => v.toFixed(2)).join(', ')});
float edH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// a dash of length dl at the head of each sp-long cell along p (1 at the head, fading to its tail)
float edDash(float p, float sp, float dl, float fx, out float cell) {
  cell = floor(p / sp);
  float u = fract(p / sp) * sp;
  float on = smoothstep(-fx, fx, u) * (1.0 - smoothstep(dl - fx, dl + fx, u));
  return on * (0.3 + 0.7 * (1.0 - u / dl));
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  float edMetal = 0.0;
  float edRough = 0.72;
  vec3 edGlow = vec3(0.0);
  {
    float x = vEdW.x;
    float y = vEdW.y;
    float fy = max(fwidth(y), 1e-4);
    float fx = max(fwidth(x), 1e-4);
    // detail fades with distance: the weave first, then the trace gaps and the buried vias
    float far = smoothstep(0.03, 0.12, fx);
    float far2 = smoothstep(0.022, 0.07, fx);
    vec3 resin = vec3(0.072, 0.06, 0.03);
    vec3 glass = vec3(0.165, 0.158, 0.11);
    vec3 cu = vec3(0.98, 0.55, 0.34);
    vec3 maskB = mix(vec3(0.022, 0.065, 0.22), vec3(0.04, 0.12, 0.42), far2);
    // copper layers, and the interval (between two layers) this fragment is in
    float cuK = 0.0;
    float plK = 0.0;
    float plI = 0.0;
    float hi = ${Y.heights.toFixed(1)};
    float lo = ${Y.upper.toFixed(1)};
    float jf = 0.0;
    for (int i = 0; i < ${N}; i++) {
      float d = abs(y - EPY[i]) - EPH[i];
      float cov = 1.0 - smoothstep(-fy, fy, d);
      if (EPT[i] > 0.5) {
        // a signal layer: long traces with a short gap here and there (random, never a bond)
        float u = x + 17.3 * float(i);
        float c = floor(u + 0.5);
        float e = abs(u - c);
        float gap = step(edH(vec2(c, float(i))), 0.2);
        float g = mix(1.0, smoothstep(0.13 - fx, 0.13 + fx, e), gap);
        cov *= mix(g, 1.0, far2) * mix(1.0, 0.75, far2);
      } else if (cov > plK) {
        plK = cov;
        plI = float(i);
      }
      cuK = max(cuK, cov);
      if (EPY[i] > y) { hi = EPY[i]; jf = float(i) + 1.0; }
      else lo = max(lo, EPY[i]);
    }
    // the glass cloth: two plies per interval, warp bundles cut across (lenses), the weft over and under them
    float gK = 0.0;
    float wK = 0.0;
    float gC = 0.0;
    for (int k = 0; k < 2; k++) {
      float yc = mix(lo, hi, k == 0 ? 0.3 : 0.7);
      float sp = 0.56;
      float u = (x + 0.37 * jf + 0.28 * float(k)) / sp;
      float fu = (fract(u) - 0.5) * sp;
      float e = length(vec2(fu / 0.22, (y - yc) / 0.075));
      float fe = max(fwidth(e), 1e-3);
      float g = 1.0 - smoothstep(1.0 - fe, 1.0 + fe, e);
      gK = max(gK, g);
      gC = max(gC, g * (1.0 - e));
      float yw = yc + 0.085 * sin(3.14159 * u);
      float dw = abs(y - yw) - 0.032;
      wK = max(wK, (1.0 - smoothstep(-fy, fy, dw)) * (1.0 - g) * step(0.0, 0.2 - abs(y - yc)));
    }
    // each interval's prepreg a slightly different batch: the strata
    vec3 res = resin * (0.82 + 0.36 * edH(vec2(jf, 7.0)));
    vec3 lam = mix(res, glass * (0.85 + 0.35 * gC), gK);
    lam = mix(lam, glass * 0.8, wK * 0.8);
    // far off the weave is a texture, not a pattern
    lam = mix(lam, mix(res, glass, 0.22), far);
    // buried vias in this interval: copper barrels with pads, filled with dark plug resin (close up only)
    float cv = 0.0;
    float fill = 0.0;
    {
      float cell = 6.5;
      float u = (x + 13.7 * jf) / cell;
      float c = floor(u);
      if (edH(vec2(c, jf + 40.0)) < 0.22 && hi - lo > 0.6) {
        float xc = (c + 0.25 + 0.5 * edH(vec2(c, jf + 80.0))) * cell - 13.7 * jf;
        float dx = abs(x - xc);
        float wall = (1.0 - smoothstep(0.4 - fx, 0.4 + fx, dx)) * smoothstep(0.27 - fx, 0.27 + fx, dx);
        fill = (1.0 - smoothstep(0.27 - fx, 0.27 + fx, dx)) * (1.0 - far2);
        float pad = (1.0 - smoothstep(0.72 - fx, 0.72 + fx, dx)) * (1.0 - smoothstep(-fy, fy, min(abs(y - hi), abs(y - lo)) - 0.16));
        cv = max(wall, pad) * (1.0 - far2);
      }
    }
    lam = mix(lam, resin * 0.75, fill);
    float cuA = max(cuK, cv);
    vec3 c = mix(lam, cu, cuA);
    float mkT = 0.32 + 0.22 * far2;
    float mk = max(1.0 - smoothstep(-fy, fy, ${Y.heights.toFixed(2)} - mkT - y), 1.0 - smoothstep(-fy, fy, y - ${Y.upper.toFixed(2)} - mkT));
    c = mix(c, maskB, mk);
    // grime settles toward the foot
    c *= 0.82 + 0.18 * smoothstep(${Y.upper.toFixed(1)}, ${(Y.upper + 6).toFixed(1)}, y);
    diffuseColor.rgb = c;
    edMetal = cuA * (1.0 - mk);
    edRough = mix(mix(0.74, 0.5, gK * (1.0 - far)), 0.36, cuA);
    edRough = mix(edRough, 0.45, mk);
    // ---- the veins: packets along the copper planes toward the nearest castellation
    if (plK > 0.01) {
      float gx = clamp((x + ${XW.toFixed(1)}) / ${(2 * XW).toFixed(1)}, 0.0, 1.0) * ${(VGRID - 1).toFixed(1)};
      int g0 = int(floor(gx));
      int g1 = min(g0 + 1, ${VGRID - 1});
      float gf = fract(gx);
      float clot = mix(uEdClot[g0], uEdClot[g1], gf);
      float flush = mix(uEdFlush[g0], uEdFlush[g1], gf);
      float dl = 1e4;
      for (int i = 0; i < ${NL}; i++) dl = min(dl, abs(x - EDLX[i]));
      float fxv = fx * 1.5;
      float cell;
      // flowing: cool packets
      float a = edDash(dl + 5.5 * uEdT + 7.7 * plI, 8.0, 0.8 + 1.2 * far2, fxv, cell);
      a *= step(0.45, edH(vec2(cell, plI + 11.0))) * (1.0 - clot);
      edGlow += a * vec3(0.1, 0.32, 1.15) * (0.4 + 0.45 * uEdAct);
      // clotted: amber slugs that do not move, breathing
      float a2 = edDash(dl + 2.3 * plI, 3.2, 1.5, fxv, cell);
      a2 *= step(0.3, edH(vec2(cell, plI + 31.0))) * clot * (0.55 + 0.45 * sin(uEdT * 1.3 + cell * 2.1));
      edGlow += a2 * vec3(1.3, 0.55, 0.08);
      // the flush: fast bright packets when the free-wave reaches the wall
      float a3 = edDash(dl + 18.0 * uEdT + 3.1 * plI, 5.0, 1.8 + 1.2 * far2, fxv, cell);
      a3 *= step(0.25, edH(vec2(cell, plI + 51.0))) * flush;
      edGlow += a3 * vec3(0.9, 1.5, 2.0);
      edGlow *= plK * (1.0 - mk);
    }
  }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = edRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = edMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += edGlow;')
  }
  m.customProgramCacheKey = () => `boardEdgeStrata|${N}|${NL}|v2`
  return { material: m, U }
}

// the castellation's plating: satin gold, darkening into the back of the channel
// (without it a lit half-pipe reads as a column)
function barrelMaterial(W) {
  const m = new THREE.MeshStandardMaterial({ color: '#dcaa55', metalness: 1, roughness: 0.36, envMapIntensity: 1.6, side: THREE.DoubleSide })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vBarD;')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvBarD = ${W.toFixed(2)} - (modelMatrix * vec4(transformed, 1.0)).z;`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBarD;')
      .replace('#include <opaque_fragment>', '  outgoingLight *= mix(1.0, 0.28, smoothstep(0.15, 1.5, vBarD));\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'boardEdgeBarrel'
  return m
}

// ---------------------------------------------------------------- the cages
// A gold wire cage on an epoxy carrier: corner posts, side bars, a low kick
// panel at the front with the call laser-marked, the back open to the lane;
// a header-housing roof; collars gripping the pins at the back corners; two
// barnacles on the roof's edges. Floor at the instance origin (CAGE.z centre).
function buildCages(K, root, ent) {
  const { M, LIFTS } = K
  const n = LIFTS.length
  const w = 2.5
  const d = 2.3
  const h = 2.95
  const hx = w / 2
  const hz = d / 2
  const gb = []
  const pb = []
  const cb = []
  const box = (list, cx, cy, cz, sx, sy, sz, ry = 0) => list.push(new THREE.BoxGeometry(sx, sy, sz).applyMatrix4(mat(cx, cy, cz, ry)))
  // carrier floor with gold edge fingers
  box(pb, 0, 0.04, 0, w, 0.08, d)
  for (let i = 0; i < 6; i++) box(gb, -hx + 0.25 + i * 0.4, 0.085, hz - 0.12, 0.22, 0.012, 0.2)
  // corner posts and frames
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(gb, sx * (hx - 0.05), h / 2, sz * (hz - 0.05), 0.1, h, 0.1)
  for (const y of [0.12, 1.05, h - 0.05]) {
    for (const sz of [-1, 1]) box(gb, 0, y, sz * (hz - 0.05), w, 0.07, 0.07)
    for (const sx of [-1, 1]) box(gb, sx * (hx - 0.05), y, 0, 0.07, 0.07, d)
  }
  // side bars (east, west)
  for (const sx of [-1, 1]) for (let k = -3; k <= 3; k++) box(gb, sx * (hx - 0.05), h / 2, k * 0.3, 0.035, h - 0.1, 0.035)
  // front: a low kick panel, bars above it
  box(pb, 0, 0.42, hz - 0.04, w - 0.2, 0.7, 0.05)
  for (let k = -3; k <= 3; k++) box(gb, k * 0.34, (0.8 + h) / 2, hz - 0.05, 0.035, h - 0.8, 0.035)
  // back: open (the gate to the lane), two bars at each corner
  for (const sx of [-1, 1]) for (let k = 1; k <= 2; k++) box(gb, sx * (hx - 0.05 - k * 0.12), h / 2, -hz + 0.05, 0.03, h - 0.1, 0.03)
  // the roof: a header housing with pin tips
  box(pb, 0, h + 0.17, 0, w + 0.1, 0.34, d + 0.1)
  for (let i = 0; i < 4; i++) for (const dz of [-0.35, 0.35]) box(gb, -0.75 + i * 0.5, h + 0.42, dz, 0.12, 0.18, 0.12)
  // collars on the pins (the pins stand at x = +-RAIL_DX, z = RAIL_Z - CAGE.z)
  const cz = RAIL_Z - CAGE.z
  for (const sx of [-1, 1])
    for (const y of [0.35, h - 0.25]) {
      box(pb, sx * (RAIL_DX - 0.02), y, cz, 0.5, 0.42, 0.5)
      box(gb, sx * (hx + 0.06), y, cz, RAIL_DX - hx - 0.1, 0.12, 0.12)
    }
  // two barnacles on the roof's edges: an 0402 at the front corner, a solder bead at the back
  const sh = h + 0.34
  {
    const [x, z, ry] = [1.02, 0.95, 0.3]
    cb.push(new THREE.BoxGeometry(0.2, 0.12, 0.36).applyMatrix4(mat(x, sh + 0.06, z, ry)))
    for (const e of [-1, 1]) gb.push(new THREE.BoxGeometry(0.21, 0.13, 0.06).applyMatrix4(mat(x + Math.sin(ry) * e * 0.18, sh + 0.065, z + Math.cos(ry) * e * 0.18, ry)))
    cb.push(new THREE.IcosahedronGeometry(0.11, 0).applyMatrix4(mat(-1.08, sh + 0.04, -0.98, 0, 0, 0, 1, 0.6, 1)))
  }
  const inst = (list, material, name, shadow = true) => {
    const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)))
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const m = new THREE.InstancedMesh(g, material, n)
    m.name = `board:edge:cage:${name}`
    m.frustumCulled = false
    m.castShadow = shadow
    m.receiveShadow = true
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    root.add(m)
    return m
  }
  const gold = inst(gb, M.edgeGold, 'gold')
  const plastic = inst(pb, M.plastic, 'plastic')
  const ceramic = inst(cb, M.ceramic, 'ceramic')
  // the call laser-marked on the kick panel: a unit-wide plane, scaled per instance to the text
  const pg = new THREE.PlaneGeometry(1, 0.36)
  pg.translate(0, 0.42, hz + 0.003)
  const plateMat = new THREE.MeshStandardMaterial({ map: K.atlas.tex, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  plateMat.onBeforeCompile = (sh2) => {
    sh2.vertexShader = sh2.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 uvRect;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = uvRect.xy + uv * uvRect.zw;\n#endif')
  }
  plateMat.customProgramCacheKey = () => 'boardEdgePlate'
  const rects = new Float32Array(n * 4)
  const plateW = []
  LIFTS.forEach((L, i) => {
    const e = ent(String(L.n), 'laser')
    rects.set([e.u0, e.v0, e.u1 - e.u0, e.v1 - e.v0], i * 4)
    plateW.push(Math.min(w - 0.4, 0.36 * e.aspect))
  })
  pg.setAttribute('uvRect', new THREE.InstancedBufferAttribute(rects, 4))
  const plate = new THREE.InstancedMesh(pg, plateMat, n)
  plate.name = 'board:edge:cage:plate'
  plate.frustumCulled = false
  plate.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  plate.renderOrder = 1
  root.add(plate)
  return { gold, plastic, ceramic, plate, plateW }
}

// ---------------------------------------------------------------- the Open File Turnstiles
// Trimmer pots: a bevelled navy case under the hub with its white adjuster
// screw and printed value code, three tinned leads filleted to the board; a
// gold rotor at exactly 1 m with its axle tilted 35 deg toward the plaza and
// three wire arms square to it; slim tinned pin stanchions with solder caps
// and thin rails between. The number is laser-marked on the case's plaza side.
function buildTurnstiles(K, b, mark) {
  const { paper } = K
  const th = 0.61
  const ax = new THREE.Vector3(Math.sin(th), Math.cos(th), 0)
  const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax)
  const u = new THREE.Vector3(0, 0, 1)
  const v = ax.clone().cross(u)
  const ts = []
  for (let i = 0; i < 8; i++) ts.push(paper.turnstile(i))
  const caseG = G.rbox(0.8, 0.86, 0.8, 0.12)
  ts.forEach((p, i) => {
    const { x, y, z } = p
    const cx = x - 0.22
    // the case on its pads
    b.addM('tin', G.box, mat(cx, y + 0.012, z, 0, 0, 0, 0.98, 0.024, 0.98))
    b.addM('edgeNavy', caseG, mat(cx, y + 0.46, z))
    b.addM('plastic', G.cyl(18), mat(cx, y + 0.91, z, 0, 0, 0, 0.3, 0.06, 0.3))
    // the adjuster screw (white, slotted) and the value code on the top
    b.addM('edgeWhite', G.cyl(14), mat(cx - 0.24, y + 0.905, z - 0.24, 0, 0, 0, 0.1, 0.05, 0.1))
    b.box('hole', cx - 0.24, y + 0.932, z - 0.24, 0.15, 0.01, 0.03, 0.6)
    mark('103', cx - 0.2, y + 0.895, z + 0.27, 0.13, { style: 'laser', ry: Math.PI / 2 })
    // three tinned leads out of the case's back, each with its fillet
    for (const dz of [-0.26, 0, 0.26]) {
      b.box('tin', cx - 0.47, y + 0.04, z + dz, 0.16, 0.04, 0.08)
      b.addM('solder', GEO.lowSphere, mat(cx - 0.53, y + 0.02, z + dz, 0, 0, 0, 0.09, 0.035, 0.07))
    }
    // the rotor at the hub: a gold disc on the tilted axle, three arms
    const hub = new THREE.Vector3(x, y + 1.0, z)
    const rot = new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, -0.06), qa, new THREE.Vector3(0.17, 0.12, 0.17))
    b.addM('edgeGold', G.cyl(16), rot)
    b.addM('nickel', G.cyl(10), new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, -0.32), qa, new THREE.Vector3(0.06, 0.42, 0.06)))
    for (let a = 0; a < 3; a++) {
      const ph = (a / 3) * Math.PI * 2 + 0.3
      const dvec = u.clone().multiplyScalar(Math.cos(ph)).addScaledVector(v, Math.sin(ph))
      const a0 = hub.clone().addScaledVector(dvec, 0.12)
      const a1 = hub.clone().addScaledVector(dvec, 0.78)
      b.addM('edgeGold', G.box, rodM(new THREE.Matrix4(), a0, a1, 0.045))
      b.addM('solder', GEO.lowSphere, mat(a1.x, a1.y, a1.z, 0, 0, 0, 0.06, 0.06, 0.06))
    }
    // stanchions: slim tinned pins with solder caps; thin rails to the next
    for (const s of [-1, 1]) {
      b.blk('tin', x, y, z + s * 0.95, 0.06, 1.12, 0.06)
      b.addM('solder', GEO.lowSphere, mat(x, y + 1.15, z + s * 0.95, 0, 0, 0, 0.065, 0.06, 0.065))
      b.addM('solder', GEO.lowSphere, mat(x, y + 0.01, z + s * 0.95, 0, 0, 0, 0.1, 0.03, 0.1))
    }
    if (i < ts.length - 1) {
      const n2 = ts[i + 1]
      for (const yy of [0.5, 1.0]) b.addM('tin', G.box, rodM(new THREE.Matrix4(), new THREE.Vector3(x, y + yy, z + 0.95), new THREE.Vector3(n2.x, n2.y + yy, n2.z - 0.95), 0.022))
    }
    mark(String(i), cx + 0.405, y + 0.5, z, 0.32, { face: 'wall', ry: Math.PI / 2, style: 'laser' })
  })
  // the sign: a header housing on two pins, in silk both sides
  {
    const p = ts[0]
    const sx = p.x
    const sz = p.z - 3.6
    const y = p.y
    for (const dz of [-1.9, 1.9]) b.blk('edgeGold', sx, y, sz + dz, 0.14, 3.7, 0.14)
    b.box('plastic', sx, y + 3.25, sz, 0.3, 1.05, 4.4)
    for (const ry of [Math.PI / 2, -Math.PI / 2]) {
      const dx = ry > 0 ? 0.16 : -0.16
      mark('OPEN FILE TURNSTILES', sx + dx, y + 3.45, sz, 0.42, { face: 'wall', ry })
      mark('struct file  ·  one turn per open()', sx + dx, y + 2.97, sz, 0.26, { face: 'wall', ry, style: 'small' })
    }
  }
}

// ---------------------------------------------------------------- life on the wall
function wallLife(K, root, SU) {
  const { M, Y, Z, LIFTS, life, paper, marks } = K
  const P = life.pools
  const W = Z.edge
  const L4 = new THREE.Matrix4()
  const C4 = new THREE.Matrix4()
  const col = new THREE.Color()
  const v3 = new THREE.Vector3()
  const xs = LIFTS.map((L) => L.x)
  const fileW = (x) => Math.exp(-(((x - FILE_X) / FILE_R) ** 2))
  // how hard the full disk weighs on the wall at x: the file and memory lifts
  // (the write path), lifted by the free-wave when it reaches the foot
  const wilt = (x, t, sys) => {
    const w = fileW(x) * sys.pressure
    if (w <= 0.001) return 0
    const ta = life.freedAt(x, W + 3, sys)
    return w * (1 - smooth(ta, ta + 1.2, t))
  }
  // the growth clock on the wall (life's closed form, with the wall's own weight)
  const pInt = (x) => {
    if (x <= marks.pA) return 0
    const D = marks.pB - marks.pA
    if (x <= marks.pB) {
      const U = (x - marks.pA) / D
      return D * (U * U * U - (U * U * U * U) / 2)
    }
    return D * 0.5 + (x - marks.pB)
  }
  const growT = (x, t, sys) => {
    const w = 0.97 * fileW(x)
    if (w < 0.001) return t
    const ta = life.freedAt(x, W + 3, sys)
    const lost = w * pInt(Math.min(t, ta))
    return t <= ta ? t - lost : t - lost * (1 - smooth(ta, ta + 5, t))
  }
  const BOARD_X = BOARDS.map((B) => [B.x - B.w / 2 - 1.5, B.x + B.w / 2 + 1.5])
  const nearBoard = (x) => BOARD_X.some(([a, c]) => x > a && x < c)

  // ---------------------------------------------------------------- ivy: sparse clumps sagging from the lip
  const IVY = []
  {
    const KAPTON = lin(0.5, 0.24, 0.05)
    const FLEX = lin(0.12, 0.25, 0.09)
    const fileXs = LIFTS.filter((L) => L.group === 'file').map((L) => L.x)
    const roots = []
    for (let x = -XW + 6, seed = 1; x < XW - 6; x += 9 + hash(x * 0.37) * 10, seed++) {
      if (hash(seed * 4.7) < 0.35) continue
      roots.push([x, 2 + Math.floor(hash(seed * 2.9) * 2.2), seed])
    }
    // the file-lift span: single stems in a few of the gaps between the lintels,
    // and clumps on the spans flanking the cluster (the blight and the flush read there)
    fileXs.forEach((lx, i) => {
      if (i < fileXs.length - 1 && hash(i * 9.1 + 3) < 0.55) roots.push([lx + 2.7, 1, 500 + i])
    })
    roots.push([Math.min(...fileXs) - 4.6, 3, 601], [Math.min(...fileXs) - 9.5, 2, 602], [Math.max(...fileXs) + 4.4, 3, 603], [Math.max(...fileXs) + 8.6, 2, 604])
    for (const [x, stems, seed] of roots) {
      if (nearBoard(x)) continue
      for (let s = 0; s < stems; s++) {
        const sx = stems === 1 ? x : x + (s - (stems - 1) / 2) * 0.9 + (hash(seed * 7 + s) - 0.5) * 0.6
        if (xs.some((lx) => Math.abs(lx - sx) < 2.15)) continue
        const r = (k) => hash(seed * 13.1 + s * 7.7 + k)
        const len = 2.2 + Math.pow(r(1), 1.3) * 4.4
        const span = (r(2) - 0.5) * (stems === 1 ? 0.6 : 2.6)
        const sag = 0.3 + r(3) * 0.9
        const wob = 0.15 + r(4) * 0.25
        const ph = r(5) * 6.28
        // over the lip, then down the face sagging sideways, the tip curling out
        const pts = [new THREE.Vector3(sx - span * 0.05, Y.heights + 0.05, W - 0.7), new THREE.Vector3(sx, Y.heights + 0.16, W + 0.1)]
        const NP = 7
        for (let j = 1; j <= NP; j++) {
          const u = j / NP
          const tip = smooth(0.75, 1, u)
          pts.push(
            new THREE.Vector3(
              sx + span * u + wob * Math.sin(ph + u * 5.2) * (1 - tip),
              Y.heights - len * Math.pow(u, 0.9) - sag * Math.sin(Math.PI * u) * (1 - tip) - 0.05,
              W + 0.12 + 0.06 * Math.sin(ph * 1.7 + u * 4) + 0.35 * tip,
            ),
          )
        }
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
        const leaves = []
        const Lc = curve.getLength()
        const hue = r(6) < 0.5 ? KAPTON : FLEX
        for (let k = 0, sd = 0.35 + r(7) * 0.3; sd < Lc - 0.08; k++) {
          const q = (j) => hash(seed * 17.3 + s * 3.1 + k * 1.9 + j)
          const u = sd / Lc
          const flat = q(1) < 0.38
          leaves.push({
            u,
            side: q(2) < 0.5 ? 1 : -1,
            s: (0.42 + q(3) * 0.62) * (1 - 0.45 * u * u),
            ph: q(4) * 6.28,
            tint: 0.75 + 0.45 * q(5),
            flat,
            jx: (q(6) - 0.5) * 0.6,
            jy: q(7),
            spin: (q(8) - 0.5) * 1.2,
          })
          sd += 0.14 + Math.pow(q(9), 1.6) * 0.5
        }
        IVY.push({ x: sx, curve, len: Lc, leaves, hue, f0: 0.45 + 0.2 * r(8), rate: 0.0009 + 0.0006 * r(9) })
        // the stem: enamelled wire, drawn whole (the leaves are the growth)
        life.b.addM('vine', new THREE.TubeGeometry(curve, Math.max(10, Math.round(Lc * 3)), 0.032, 4, false), new THREE.Matrix4())
      }
    }
  }
  const nLeaves = IVY.reduce((a, I) => a + I.leaves.length, 0)
  const leafMat = M.flex.clone()
  leafMat.color.set('#ffffff')
  const leafMesh = new THREE.InstancedMesh(GEO.leaf, leafMat, Math.max(1, nLeaves))
  leafMesh.name = 'board:edge:ivy'
  leafMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, nLeaves) * 3), 3)
  leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  leafMesh.frustumCulled = false
  leafMesh.castShadow = true
  leafMesh.receiveShadow = true
  root.add(leafMesh)
  const BROWN = lin(0.13, 0.075, 0.025)
  const _p = new THREE.Vector3()
  const _d = new THREE.Vector3()

  // ---------------------------------------------------------------- bracket fungus: QFN shelves up the face
  // Clusters of square QFNs jutting from the section like shelf fungus, the
  // largest lowest, each with its tinned pads along the underside's edge.
  // They accrete on the wall's growth clock (stalled by the file lifts while
  // the disk is full, then catching up).
  const FUNGI = []
  {
    const spots = [[-206, 24], [-197, 30.5], [-172, 23], [-170.5, 31.5], [-92, 26.5], [-86, 20.5], [-58, 25], [-12, 29], [12, 21], [26, 33], [104, 27], [134, 22.5], [168, 30], [182, 20.5], [204, 26]]
    spots.forEach(([x0, y0], ci) => {
      if (xs.some((lx) => Math.abs(lx - x0) < 3.6) || nearBoard(x0)) return
      const n = 3 + Math.floor(hash(ci * 5.7) * 3)
      const sh = []
      for (let i = 0; i < n; i++) {
        const q = (j) => hash(ci * 31.7 + i * 7.3 + j)
        const sz = (1 - i / (n + 1)) * (1.4 + q(1) * 0.8)
        sh.push({
          x: x0 + (q(2) - 0.5) * 1.6 + i * (q(3) - 0.5) * 0.9,
          y: y0 + i * (0.55 + q(4) * 0.45) - (i ? 0 : 0),
          w: sz,
          d: sz * (0.65 + q(5) * 0.25),
          ry: (q(6) - 0.5) * 0.35,
          tilt: 0.04 + q(7) * 0.08,
          at: i / n, // where on the cluster's growth clock it buds
        })
      }
      FUNGI.push({ x: x0, y: y0, sh, f0: 0.2 + hash(ci * 2.3) * 0.25, rate: 0.0011 + 0.0008 * hash(ci * 3.9) })
    })
  }

  // ---------------------------------------------------------------- traffic on the pins
  const L1 = LIFTS.find((L) => L.n === 1)
  const COOL = lin(0.55, 0.95, 1.9)
  const WARM = lin(1.7, 1.15, 0.5)
  const LED_IDLE = lin(0.05, 0.42, 0.12)
  const LED_BUSY = lin(0.35, 2.6, 0.7)
  const iLed = P.led.alloc(LIFTS.length)
  const RUN = PIN_TOP - 1.0 - (Y.upper + SPACER + 0.4)
  const pinY0 = Y.upper + SPACER + 0.4
  const pinY1 = PIN_TOP - 1.0

  // ---------------------------------------------------------------- the write gate (lift 1)
  // Porters walk the card to the lip along the walkway, pitch over onto the
  // east pin's front face and climb down to the via at its foot. Arc length s:
  // s < 0 on the card (y = Y.heights), 0..PIV the pitch over the edge, then down the pin.
  const G1 = {
    x: L1.x + RAIL_DX,
    zf: RAIL_Z + RAIL_W / 2, // the pin's front face
    s0: -(RAIL_Z + RAIL_W / 2 - (W - 3.6)), // where they come into view on the card
    piv: 0.3,
    v: 1.35, // m/s walking
    h: 2.2, // s between porters in free flow
    ps: 0.62, // m nose to tail in the jam
    nq: 44, // porters in the full jam: the whole pin, foot to lip, and back onto the card
    sc: 0.6,
  }
  G1.sExit = G1.piv + (Y.heights + 0.06 - (Y.upper + SPACER + 0.15))
  G1.ttr = (G1.sExit - G1.s0) / G1.v
  const gateY = (s) => (s <= G1.piv ? Y.heights + 0.06 : Y.heights + 0.06 - (s - G1.piv))
  // the queue's state, integrated once on a fixed grid from the story marks (pure in t)
  let gate = null
  function gateTables(sys) {
    const ta = life.freedAt(L1.x, W + 3, sys)
    if (gate && gate.ta === ta) return gate
    const T0 = -60
    const T1 = 760
    const dt = 0.05
    const n = Math.round((T1 - T0) / dt) + 1
    const J = (t) => smooth(marks.pA, marks.pB, t) * (1 - smooth(ta, ta + 10, t))
    const A = new Float64Array(n)
    const R = new Float64Array(n)
    const Ji = new Float64Array(n)
    const lam = (t) => (1 - 0.94 * smooth(0.8, 1.0, J(t))) / G1.h
    for (let i = 1; i < n; i++) {
      const t = T0 + (i - 0.5) * dt
      A[i] = A[i - 1] + lam(t) * dt
      Ji[i] = Ji[i - 1] + J(t) * dt
    }
    const at = (arr, t) => {
      const f = (t - T0) / dt
      if (f <= 0) return arr[0] + (arr === A ? f * dt * lam(T0) : 0)
      if (f >= n - 1) return arr[n - 1] + (arr === A ? (f - n + 1) * dt * lam(T1) : 0)
      const i = Math.floor(f)
      return arr[i] + (arr[i + 1] - arr[i]) * (f - i)
    }
    R[0] = at(A, T0 - G1.ttr) - G1.nq * J(T0)
    for (let i = 1; i < n; i++) {
      const t = T0 + i * dt
      R[i] = Math.max(R[i - 1], at(A, t - G1.ttr) - G1.nq * J(t))
    }
    // the first t at which arr reaches v (arr non-decreasing)
    const inv = (arr, v) => {
      if (v <= arr[0]) return T0
      if (v > arr[n - 1]) return arr === A ? T1 + (v - arr[n - 1]) * G1.h : Infinity
      let lo = 0
      let hi = n - 1
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (arr[mid] >= v) hi = mid
        else lo = mid
      }
      const d = arr[hi] - arr[lo]
      return T0 + (lo + (d > 1e-12 ? (v - arr[lo]) / d : 1)) * dt
    }
    const fail = (t) => smooth(marks.pA, marks.pB, t) * (1 - smooth(ta, ta + 1.2, t))
    gate = { ta, J, fail, A: (t) => at(A, t), R: (t) => at(R, t), Ji: (t) => at(Ji, t), entered: (k) => inv(A, k), piled: (v) => inv(Ji, v) }
    return gate
  }
  const PILE = { x: L1.x - 2.55, z: RAIL_Z + 0.75, per: 3.4, max: 40 }
  const pileAt = (i) => {
    const a = i * 2.39996
    const r = 0.62 * Math.sqrt((i + 0.5) / PILE.max)
    const x = PILE.x + Math.cos(a) * r
    const z = PILE.z + Math.sin(a) * r * 0.8
    const hgt = 0.05 + 0.3 * (1 - r / 0.62) * Math.min(1, (i + 4) / 20)
    return [x, Y.upper + hgt, z]
  }
  const EYE_OK = lin(3.4, 1.9, 0.5)
  const EYE_DIM = lin(0.16, 0.14, 0.1) // dim, not red: red is the error itself
  const fwd = new THREE.Vector3()
  const upv = new THREE.Vector3()
  const side = new THREE.Vector3(-1, 0, 0)
  // a porter at path position s (pitch th: 0 walking on the card, pi/2 climbing down the pin face)
  function porter(s, phase, amp, eye, sc) {
    let th = 0
    let y = Y.heights + 0.06
    let z = G1.zf
    if (s < 0) z = G1.zf + s
    else if (s < G1.piv) th = (Math.PI / 2) * (s / G1.piv)
    else {
      th = Math.PI / 2
      y = gateY(s)
    }
    fwd.set(0, -Math.sin(th), Math.cos(th))
    upv.set(0, Math.cos(th), Math.sin(th))
    C4.makeBasis(fwd, upv, side).scale(v3.set(sc, sc, sc)).setPosition(G1.x, y, z)
    compose(L4, 0, 0.3, 0, 0, 0, 0, 1.0, 0.26, 0.5)
    P.body.push(L4, C4)
    for (const sz of [-0.13, 0.13]) {
      compose(L4, 0.5, 0.36, sz, 0, 0, 0, 0.05)
      P.eye.push(L4, C4, eye)
    }
    for (let k = 0; k < 6; k++) {
      const sd = k < 3 ? 1 : -1
      const i = k % 3
      const ph = phase + (i % 2 === (sd > 0 ? 0 : 1) ? 0 : Math.PI)
      compose(L4, -0.3 + i * 0.3, 0.24, -sd * 0.22, sd * (Math.PI / 2) + amp * 0.3 * Math.sin(ph), 0, -0.5 + amp * 0.3 * Math.max(0, Math.cos(ph)), 0.55, 0.55, 0.55)
      P.legs.push(L4, C4)
    }
    // the page it carries (log pages: cream)
    compose(L4, 0.02, 0.47, 0, 0.08, 0, 0, 0.72, 0.035, 0.46)
    P.paper.push(L4, C4, col.setRGB(0.95, 0.92, 0.85))
  }

  // ---------------------------------------------------------------- per frame
  const _fx = new Array(VGRID)
  for (let i = 0; i < VGRID; i++) _fx[i] = -XW + (2 * XW * i) / (VGRID - 1)
  // city.js's liftTraffic reads lift.bottom / lift.top as numbers (they are
  // points), so sys.activity arrives NaN; until that is fixed, rebuild it the
  // same way here (a no-op once it is finite)
  const fixSys = (sys) => {
    if (Number.isFinite(sys.activity)) return sys
    let s = 0
    for (const L of LIFTS) {
      const l = paper.lift(L.n)
      const lo = l.bottom?.y ?? l.bottom
      const hi = l.top?.y ?? l.top
      const u = clamp01((l.cagePos().y - lo) / Math.max(1e-3, hi - lo))
      s += 4 * u * (1 - u)
    }
    const traffic = clamp01((s / LIFTS.length) * 3)
    return { ...sys, activity: clamp01((SCENE_ACT[sys.scene] ?? 0.7) * 0.8 + 0.3 * traffic) }
  }
  life.onDraw((t, sys0) => {
    const sys = fixSys(sys0)
    // ---- the veins' uniforms: the clot along the wall, the flush as the free-wave passes
    SU.uEdT.value = t
    SU.uEdAct.value = sys.activity * (1 - 0.7 * sys.alarm)
    for (let i = 0; i < VGRID; i++) {
      const x = _fx[i]
      const w = fileW(x)
      SU.uEdClot.value[i] = wilt(x, t, sys)
      let fl = 0
      if (w > 0.02 && sys.pressure > 0.05) {
        const ta = life.freedAt(x, W + 3, sys)
        if (t > ta) fl = Math.min(1, 1.4 * w) * smooth(ta, ta + 0.6, t) * (1 - smooth(ta + 3, ta + 9, t))
      }
      SU.uEdFlush.value[i] = fl
    }

    // ---- ivy
    let li = 0
    for (const I of IVY) {
      const on = life.vis(I.x, Y.heights - I.len / 2, W, I.len / 2 + 1.5)
      const wl = wilt(I.x, t, sys)
      const f = Math.min(1, I.f0 + I.rate * growT(I.x, t, sys))
      for (const lf of I.leaves) {
        // leaves past the growth front are not grown yet; the newest are small
        const g = on ? clamp01((f - lf.u) * 6) : 0
        if (g <= 0.001) {
          leafMesh.setMatrixAt(li++, L4.makeScale(0, 0, 0))
          continue
        }
        I.curve.getPointAt(lf.u, _p)
        const sway = 0.07 * Math.sin(t * 0.7 + lf.ph) + 0.04 * Math.sin(t * 1.9 + lf.ph * 2)
        const droop = 1 + 0.9 * wl
        if (lf.flat) {
          // pressed to the face, hanging down and to its side
          _d.set(lf.side * (0.45 + 0.4 * lf.jy) * (1 - 0.5 * wl) + lf.jx * 0.3, -droop, 0.04)
          _p.z = Math.max(_p.z, W + 0.07)
        } else {
          // standing out from the face, to its side, the tip hanging
          _d.set(lf.side * (0.5 + 0.4 * lf.jy) * (1 - 0.4 * wl) + lf.jx + sway, -(0.3 + 0.6 * lf.jy) * droop, 0.45 + 0.3 * (1 - lf.jy) - 0.25 * wl)
        }
        const s = lf.s * (0.35 + 0.65 * g) * (1 - 0.18 * wl)
        dirM(L4, _p, _d, s * 0.8, s, s * 0.8, lf.flat ? 0 : lf.spin + sway)
        leafMesh.setMatrixAt(li, L4)
        col.copy(I.hue).multiplyScalar(lf.tint).lerp(BROWN, wl * 0.85)
        leafMesh.setColorAt(li, col)
        li++
      }
    }
    leafMesh.instanceMatrix.needsUpdate = true
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true

    // ---- bracket fungus
    for (const F of FUNGI) {
      const v = life.vis(F.x, F.y + 1.5, W + 0.8, 4)
      if (!v) continue
      const f = Math.min(1, F.f0 + F.rate * growT(F.x, t, sys))
      const wl = wilt(F.x, t, sys)
      for (const S of F.sh) {
        const g = smooth(S.at, S.at + 0.22, f)
        if (g < 0.02) continue
        const w = S.w * (0.25 + 0.75 * g)
        const d = S.d * g
        const zc = W + 0.03 + d / 2
        // the package: epoxy, tipped slightly up (or slumped while it is starved)
        compose(L4, S.x, S.y, zc, S.ry, -S.tilt + 0.1 * wl, 0, w, 0.13, d)
        P.body.push(L4)
        if (v === 2) continue
        // its tinned pads along the front and the sides of the underside
        compose(L4, S.x, S.y - 0.075 + Math.sin(S.tilt) * d / 2, zc + d / 2 - 0.04, S.ry, -S.tilt, 0, w * 0.86, 0.025, 0.07)
        P.rod.push(L4)
        for (const e of [-1, 1]) {
          compose(L4, S.x + e * (w / 2 - 0.04) * Math.cos(S.ry), S.y - 0.075, zc - e * (w / 2 - 0.04) * Math.sin(S.ry), S.ry, -S.tilt, 0, 0.07, 0.025, d * 0.8)
          P.rod.push(L4)
        }
        // the pin-1 dot on its top
        compose(L4, S.x - w * 0.3, S.y + 0.07, zc + d * 0.25, 0, 0, 0, 0.05, 0.012, 0.05)
        P.eye.push(L4, null, col.setRGB(0.6, 0.6, 0.58))
      }
    }

    // ---- traffic: LEDs on the lintels, packets on the pins
    const GT = gateTables(sys)
    const jam = GT.J(t)
    LIFTS.forEach((L, i) => {
      const x = L.x
      const v = life.vis(x, 30, RAIL_Z, 17)
      const lift = paper.lift(L.n)
      const p = lift.cagePos()
      const uu = clamp01((Y.heights - p.y) / (Y.heights - Y.upper))
      const moving = uu > 0.002 && uu < 0.998 ? 1 : 0
      const act = life.activity(OWNER[L.group] || 'default', t, sys, L.n * 1.7 + 3)
      const busy = Math.max(moving, act * 0.55)
      // the lintel LED (grey glass when idle and the system is quiet)
      compose(L4, x - 1.45, LINTEL_Y + LINTEL_H, RAIL_Z + 0.12, 0, 0, 0, 0.17, 0.2, 0.17)
      if (sys.alarm > 0.05) col.copy(RED.led).multiplyScalar(0.4 + 0.6 * sys.alarm)
      else if (L.n === 1 && GT.fail(t) > 0.3 && frac(t / 1.6 + 0.37) < 0.25) col.copy(RED.led)
      else col.copy(LED_IDLE).lerp(LED_BUSY, busy)
      if (!v) return
      P.led.put(iLed + i, L4, null, col)
      // packets: down the east pin into the kernel, back up the west pin
      const rate = 0.12 + 0.5 * act
      for (const [s, dir] of [[1, -1], [-1, 1]]) {
        if (L.n === 1) continue // the write gate's pins carry the queue and the writes
        for (let k = 0; k < 2; k++) {
          const slot = t * rate * 0.5 + k * 0.5 + hash(L.n * 3.1 + s)
          const cyc = Math.floor(slot)
          if (hash(cyc * 1.37 + L.n * 7.7 + s) > 0.25 + 0.75 * busy) continue
          const u = frac(slot) * 1.25 // a beat of rest at the end of each run
          if (u > 1) continue
          const y = dir < 0 ? pinY1 - u * RUN : pinY0 + u * RUN
          const kk = clamp01((y - Y.upper) / (Y.heights - Y.upper))
          col.copy(WARM).lerp(COOL, kk).multiplyScalar(0.7 + 0.8 * busy)
          compose(L4, x + s * RAIL_DX, y, RAIL_Z + RAIL_W / 2 + 0.02, 0, 0, 0, 0.07, 0.12, 0.07)
          P.eye.push(L4, null, col)
        }
      }
    })

    // ---- the write gate
    if (life.vis(L1.x, 27, RAIL_Z - 1, 16)) {
      // the queue: porter k entered at G.entered(k); its free position, or its slot in the jam
      const R = GT.R(t)
      const A = GT.A(t)
      // the writes: one every 1.6 s down the west pin; while the queue is jammed they
      // meet it (at the tail's height), flash red and fall onto the heap (ENOSPC)
      const wx = L1.x - RAIL_DX
      const wz = RAIL_Z + RAIL_W / 2 + 0.03
      const Y0 = LINTEL_Y - 0.2
      let headRed = 0
      for (let k = 0; k < 4; k++) {
        const m = Math.floor(t / 1.6 + 0.37) - k
        const d0 = (m - 0.37) * 1.6 // when it left the lintel
        const age = t - d0
        const fail = GT.fail(d0 + 2.8) > 0.3
        const yMeet = pinY0
        const tm = (Y0 - yMeet) / 10
        if (age < tm) {
          const y = Y0 - age * 10
          col.copy(COOL).lerp(WARM, clamp01((Y0 - y) / (Y0 - pinY0))).multiplyScalar(1.3)
          compose(L4, wx, y, wz, 0, 0, 0, 0.08, 0.13, 0.08)
          P.eye.push(L4, null, col)
          continue
        }
        const dt = age - tm
        if (!fail) {
          // into the via: a small cool wink
          if (dt < 0.25) {
            compose(L4, wx, pinY0, wz, 0, 0, 0, 0.12 * (1 - dt * 3))
            P.eye.push(L4, null, col.copy(COOL).multiplyScalar(1.5))
          }
          continue
        }
        // ENOSPC: refused at the via, a red flash at the foot of the pin; then it hops off onto the heap
        if (dt < 0.5) {
          headRed = Math.max(headRed, 1 - dt / 0.5)
          compose(L4, wx + 0.06, yMeet + 0.1, wz + 0.08, 0, 0, 0, 0.36 - 0.3 * dt)
          P.eye.push(L4, null, col.copy(RED.led).multiplyScalar(2.6))
          continue
        }
        const u = (dt - 0.5) / 0.55
        if (u > 1) continue
        const nNow = Math.min(PILE.max, Math.floor(GT.Ji(Math.min(t, GT.ta)) / PILE.per))
        const [px, py, pz] = pileAt(Math.max(0, nNow - 1))
        const y = yMeet + 0.1 + (py - yMeet - 0.1) * u + 0.7 * Math.sin(Math.PI * u)
        compose(L4, wx + (px - wx) * u, y, wz + (pz - wz) * u, 0, 0, 0, 0.14)
        P.eye.push(L4, null, col.copy(RED.led).multiplyScalar(1.8 - 0.6 * u))
      }
      // the heap of dead writes beside the landing: one per PILE.per seconds of jam, out on the free-wave
      {
        const tEnd = Math.min(t, GT.ta)
        const nP = Math.min(PILE.max, Math.floor(GT.Ji(tEnd) / PILE.per))
        for (let i = 0; i < nP; i++) {
          const born = GT.piled((i + 1) * PILE.per)
          const out = smooth(GT.ta + 0.6 + 0.07 * i, GT.ta + 1.4 + 0.07 * i, t)
          if (out >= 1) continue
          const [x, y, z] = pileAt(i)
          const r = (0.075 + 0.035 * hash(i * 3.3)) * (1 - out)
          const ember = 0.22 + 1.6 * Math.exp(-(t - born) / 2.5) + 0.12 * Math.max(0, Math.sin(t * 2.1 + i * 1.7))
          compose(L4, x, y, z, hash(i) * 3, 0, 0, r, r * 0.7, r)
          P.eye.push(L4, null, col.copy(RED.soft).multiplyScalar(ember * (1 - out)))
        }
      }
      // the porters
      const kMin = Math.floor(R)
      const kMax = Math.floor(A)
      for (let k = kMin; k <= kMax; k++) {
        const ek = GT.entered(k)
        const sFree = G1.s0 + G1.v * (t - ek)
        const sQ = G1.sExit - G1.ps * (k - R)
        const inQ = sQ < sFree
        const s = inQ ? sQ : sFree
        const scl = smooth(G1.s0, G1.s0 + 0.6, s) * smooth(0, 0.25, k - R)
        if (scl < 0.05) continue
        const head = inQ && k - R < 1
        const amp = (inQ ? 0.2 : 1) * (1 - sys.alarm * 0.9)
        const phase = inQ ? t * 2.2 + k * 1.3 : (s / 0.32) * Math.PI
        const eye = sys.alarm > 0.3 || (head && headRed > 0) ? RED.led : inQ && jam > 0.4 ? EYE_DIM : EYE_OK
        porter(s, phase, amp, eye, G1.sc * scl)
      }
    }
  })
}
