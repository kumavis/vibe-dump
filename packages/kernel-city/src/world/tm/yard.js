// Text Mode film city: FILESYSTEM ROW and THE INODE YARD (x < -165.5, y = 15),
// and (yard.harbour.js) the west harbour below it. DESIGN §2; the take's
// legend: "houses in the shape of the ⌂ glyph with ANSI-shaded roof steps,
// sided with their own ls -li line and hexdump, fronted with inode number and
// link count; a freed inode is just an outline on the floor"; "the deleted log
// is a dithered red ghost of a house under a 'links: 0' sign, still held up by
// fd 3". Bright red is reserved for deleted, error and freed.
//
//   · the floor is paved with the inode table itself (ls -li lines in dim
//     ink) inside a cyan 'INODE YARD ─ ext4 ─ nvme0n1p2' frame, lanes between
//     the rows, a TUI drop shadow (▒, right and down) under every building;
//   · 19 yard houses (yard.house.js decorHouse): ⌂ stepped roofs, fronts with
//     ino + links, `ls -li` + hexdump siding, plaques on posts — the default
//     city's inode numbers, sizes, owners and link counts;
//   · the five hero houses are rebuilt live (heroHouse): their walls hang on
//     the plan house's own bones, so the fold that lays gabby.hidden flat in
//     house_down keeps the plan's timing, lean and order (only the east wall
//     falls out, not in); laid flat they are red outlines on the floor around
//     a 'free' slab. Fronts reprint ino / links from the
//     plaque, windows light from state.lit, a ░▒▓ lamplight pool at the door;
//   · the hero plaques are live console screens (links 0 / FREED in red);
//   · the ghost: while gabby.hidden has no name (links 0) and still stands,
//     a pulsing red dithered shell, its roof steps outlined in red, a red
//     'links: 0' sign over the ridge and a red halo on the floor;
//   · the 31 block tiles are ▓ cells, red while held, grey as they flip free;
//   · ext4 Hall is a TUI block (JOURNAL and INODE TABLE panels, lit windows, a
//     stepped roof), its SUPERBLOCK ledger a console board (rows where the
//     books cutaway marks them) and its ORPHAN LIST a live screen that marks
//     1835021 in red and prints FREED; btrfs a tree of window-houses on a
//     post; xfs a long warehouse of allocation groups;
//   · the yard crane on its rails: ╱╲ lattice legs, a ▄ bridge, a trolley,
//     a cable and hook that ride the plan crane's z / x / hook.
//
// Everything reads the plan (K.paper) after the director has set it (K.onSync);
// nothing reads a clock.
import * as THREE from 'three'
import { Sheet, LiveScreen, CellAtlas, R0, VGA, Geo, smooth, paint } from './kit.js'
import { hash } from '../rig.js'
import { HW, HD, HH, RH, decorHouse, heroHouse, plaqueScreen, stepRoof } from './yard.house.js'
import { buildHarbourTM } from './yard.harbour.js'

const U = 15
// city/yard.js YARD + HEROES
const COLS = [-193, -186.5, -180, -173.5]
const ROWS = [-28, -20, -12, -4, 4, 12]
const HERO = {
  'gabby.hidden': { col: 3, row: 2, roof: 'c' },
  'gabby.fresh': { col: 2, row: 2, roof: 'c' },
  'gabby.gz': { col: 1, row: 2, roof: 'c' },
  draft: { col: 3, row: 4, roof: 'g' },
  odette: { col: 2, row: 4, roof: 'y' },
}
const ROOF = ['c', 'g', 'y', 'b', 'w']
// the crane's rails (city/yard.js RAIL_W, RAIL_E, RAIL_Z): one rail a side on a
// granite bed, the east one just clear of the 31-tile bed (x -170.8 .. -167.45)
const RAILS = [-197.2, -167.2]
const RAIL_Z = [-33.4, 16.3]
const CRANE_X = (RAILS[0] + RAILS[1]) / 2
const CRANE_HALF = (RAILS[1] - RAILS[0]) / 2 + 0.45
// the plots xfs's warehouse stands on (city/under.js X at (-191, 12), 14 x 8)
const UNDER_XFS = (x, z) => z === 12 && x < -184
const DIM2 = [18, 40, 46]
const DIM3 = [12, 28, 34]

// a ground screen over a world rectangle (the take's ground(), world -> cell)
function ground(S, x0, z0, x1, z1, cw, ch, y) {
  const cols = Math.round((x1 - x0) / cw)
  const rows = Math.round((z1 - z0) / ch)
  const s = S.A.alloc(cols, rows)
  s.wx = (x) => Math.floor(((x - x0) / (x1 - x0)) * cols)
  s.wz = (z) => Math.floor(((z - z0) / (z1 - z0)) * rows)
  s.rect = (ax, az, bx, bz, fn) => {
    for (let r = Math.max(0, s.wz(az)); r <= Math.min(rows - 1, s.wz(bz - 1e-3)); r++)
      for (let c = Math.max(0, s.wx(ax)); c <= Math.min(cols - 1, s.wx(bx - 1e-3)); c++) fn(c, r)
  }
  s.cx = (c) => x0 + ((c + 0.5) / cols) * (x1 - x0)
  s.cz = (r) => z0 + ((r + 0.5) / rows) * (z1 - z0)
  s.textAt = (x, z, str, fg, bg) => s.put(s.wx(x), s.wz(z), str, fg, bg)
  s.shadow = (ax, az, bx, bz, o = 0.6) => {
    const sh = (c, r) => s.cell(c, r, '▒', [6, 10, 12], 'k')
    s.rect(bx, az + o, bx + o, bz + o, sh)
    s.rect(ax + o, bz, bx + o, bz + o, sh)
  }
  S.G.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], s, 1)
  return s
}

export function buildYard(K) {
  const { paper } = K
  const S = new Sheet('yard', 256, 256, { cutCols: 96, cutRows: 48 })
  const syncs = []

  // ---------------------------------------------------------------- the floor: the inode table
  const FX0 = -212
  const FX1 = -166
  const FZ0 = -47
  const FZ1 = 17
  const F = ground(S, FX0, FZ0, FX1, FZ1, 0.3, 0.6, U + 0.05)
  {
    F.fill((c, r) => (r % 3 === 1 && c % 6 === 0 ? '·' : ' '), DIM3, 'k')
    // the yard proper, paved with the inode table
    const YX0 = -198.2
    const YX1 = -166.2
    const YZ0 = -32.2
    const YZ1 = 16.6
    F.rect(YX0, YZ0, YX1, YZ1, (c, r) => F.cell(c, r, ' ', 'k', 'k'))
    const owners = ['root', 'syslog', 'juno', 'gabby', 'www']
    for (let r = F.wz(YZ0) + 1; r < F.wz(YZ1); r++) {
      const ln = (k) => `${1834000 + Math.floor(hash(r * 7.3 + k) * 60000)} -rw-r----- ${hash(r + k * 1.7) > 0.85 ? 2 : 1} ${owners[Math.floor(hash(r * 1.9 + k) * 5)].padEnd(6)} ${String(Math.floor(hash(r * 2.3 + k) * 90000 + 100)).padStart(6)} Dec 16 ${String(Math.floor(hash(r + k * 3.1) * 24)).padStart(2, '0')}:${String(Math.floor(hash(r * 5 + k) * 60)).padStart(2, '0')} blk ${Math.floor(hash(r * 3.7 + k) * 9e6)}    `
      const line = ln(0) + ln(1) + ln(2) + ln(3)
      const off = Math.floor(hash(r * 0.37) * 40)
      F.put(F.wx(YX0) + 1, r, line.slice(off, off + F.wx(YX1) - F.wx(YX0) - 1), DIM2, 'k')
    }
    // lanes between the rows (city/yard.js: z + 3, 1.6 wide, x -198..-168)
    for (const z of ROWS)
      F.rect(-198, z + 2.3, -168, z + 3.7, (c, r) => F.cell(c, r, r === F.wz(z + 2.3) || r === F.wz(z + 3.7 - 1e-3) ? '─' : '░', [40, 40, 48], 'k'))
    F.frame(F.wx(YX0), F.wz(YZ0), F.wx(YX1) - F.wx(YX0), F.wz(YZ1) - F.wz(YZ0), 'single', 'c', 'k', 'INODE YARD ─ ext4 ─ nvme0n1p2', 'k', 'c')
    // the crane rails: ║ in brown
    for (const x of RAILS) {
      F.rect(x - 0.45, RAIL_Z[0], x + 0.45, RAIL_Z[1], (c, r) => F.cell(c, r, '░', [40, 40, 48], 'k'))
      F.rect(x - 0.15, RAIL_Z[0], x + 0.15, RAIL_Z[1], (c, r) => F.cell(c, r, '║', 'y', 'k'))
    }
    // the hidden house's blocks (the 31 tiles stand here): its block bitmap
    F.frame(F.wx(-171.0), F.wz(-20.0), 12, 21, 'single', 'K', 'k', 'blk', 'k', 'K')
    F.textAt(-170.9, -7.0, '31 blk', 'K', 'k')
    // house shadows (TUI: ▒ right and down)
    ROWS.forEach((z) => COLS.forEach((x) => !UNDER_XFS(x, z) && F.shadow(x - HW / 2, z - HD / 2, x + HW / 2, z + HD / 2)))
    // ext4 Hall forecourt and the buildings' shadows
    F.shadow(-195, -44, -171, -34, 1.0)
    F.shadow(-198, 8, -184, 16, 0.8)
    F.textAt(-194.6, -33.0, ' FILESYSTEM ROW ', 'k', 'w')
  }

  // ---------------------------------------------------------------- the yard houses
  const heroAt = new Map(Object.entries(HERO).map(([k, s]) => [`${s.col},${s.row}`, k]))
  const sizes = ['4.0K', '12K', '88M', '1.2G', '640K', '3.3G', '9', '210K']
  const owners = ['root', 'syslog', 'juno', 'gabby', 'www']
  ROWS.forEach((z, r) =>
    COLS.forEach((x, c) => {
      if (heroAt.has(`${c},${r}`) || UNDER_XFS(x, z)) return
      decorHouse(S, {
        x,
        y: U,
        z,
        ino: 1834000 + Math.floor(hash(r * 31 + c * 17) * 60000),
        size: sizes[Math.floor(hash(r + c * 5) * 8)],
        owner: owners[Math.floor(hash(r * 3 + c) * 5)],
        links: hash(r * 13 + c * 7) > 0.85 ? 2 : 1,
        glow: hash(r * 7 + c * 3) > 0.45 ? 0.9 : 0.2,
        roof: ROOF[(r + c) % 5],
      })
    }),
  )

  // ---------------------------------------------------------------- the hero houses, live
  const heroes = []
  const plaques = []
  // Brass & Pneumatics draws all five hero houses as skinned meshes straight
  // under the plan root (yard:hero:<material>, one per material, bones in
  // house:<key>): mirrored they stood as bind-pose brick houses over the ⌂
  // houses, so the yard draws them (heroHouse) and claims them all
  K.claim((o) => /^yard:hero:/.test(o.name))
  for (const [key, spec] of Object.entries(HERO)) {
    let h
    try {
      h = paper.house(key)
    } catch {
      continue
    }
    K.claim((o) => o === h.root)
    heroes.push(heroHouse(S, key, h, { roof: spec.roof }))
    const ls = new LiveScreen(16, 5)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), ls.material({ side: THREE.FrontSide }))
    m.position.copy(h.plaquePos).add(new THREE.Vector3(0, 0, -0.02))
    m.name = `tm:plaque:${key}`
    K.root.add(m)
    plaques.push({ key, h, ls, m })
  }
  syncs.push(() => {
    for (const p of plaques) {
      p.m.visible = p.h.root.visible
      const text = String(p.h.state?.plaque ?? '')
      p.ls.paint(text, (s) => plaqueScreen(s, text))
    }
  })

  // ---------------------------------------------------------------- the ghost: links 0, still standing
  const hidden = heroes.find((x) => x.key === 'gabby.hidden')?.h
  const ghostC = new Geo() // dithered walls + halo (accent cut-out)
  const ghostX = new Geo() // roof outline, the banner's rim (accent)
  const ghostO = new Geo() // the links: 0 banner (opaque: the accent's red push drowned its text)
  if (hidden) {
    const c = hidden.root.position
    const w = HW + 0.18
    const d = HD + 0.18
    const y0 = c.y + 0.12
    const y1 = c.y + 0.12 + HH + 0.04
    const x0 = c.x - w / 2
    const x1 = c.x + w / 2
    const z0 = c.z - d / 2
    const z1 = c.z + d / 2
    const dither = (ch) =>
      S.cut(w, HH, 0.15, 0.28, (s) => {
        s.fill((q, r) => ((q + r) % 2 ? ch : ' '), 'r', null)
        s.frame(0, 0, s.cols, s.rows, 'single', 'R', null)
      })
    const dF = dither('░')
    const dS = dither('▒')
    ghostC.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], dF, 1)
    ghostC.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], dS, 1)
    ghostC.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], dS, 1)
    ghostC.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], dS, 1)
    // the red halo on the floor
    const halo = S.cut(8, 8, 0.3, 0.6, (s) => {
      for (let r = 0; r < s.rows; r++)
        for (let q = 0; q < s.cols; q++) {
          const dd = Math.max(Math.abs((q + 0.5) / s.cols - 0.5), Math.abs((r + 0.5) / s.rows - 0.5)) * 2
          if (dd > 0.7) s.cell(q, r, dd > 0.92 ? '▒' : '░', 'r', null)
        }
    })
    const hy = c.y + 0.07
    ghostC.quad([c.x - 4, hy, c.z + 4], [c.x + 4, hy, c.z + 4], [c.x + 4, hy, c.z - 4], [c.x - 4, hy, c.z - 4], halo, 1)
    // the roof steps, outlined in red
    const R = S.S('R')
    const e = 0.05
    const sh = RH / 4
    const ry = c.y + 0.12 + HH
    ;[4.0, 2.9, 1.8, 0.7].forEach((ww, i) => {
      for (const zz of [c.z + (HD + 0.5) / 2 + 0.03, c.z - (HD + 0.5) / 2 - 0.03]) {
        const ya = ry + i * sh
        ghostX.box(c.x - ww / 2, ya + sh - e, zz - e, c.x + ww / 2, ya + sh, zz + e, { all: R })
        ghostX.box(c.x - ww / 2 - e, ya, zz - e, c.x - ww / 2, ya + sh, zz + e, { all: R })
        ghostX.box(c.x + ww / 2, ya, zz - e, c.x + ww / 2 + e, ya + sh, zz + e, { all: R })
      }
    })
    // the 'links: 0' sign: a red banner nailed across the roof's front steps
    // (over the ridge it sat above every close-up's frame line), the house
    // 'under' it; black on red, then the fd that still holds it up
    const l0 = S.scr(3.4, 0.75, 0.17, 0.375, (s) => {
      s.fill(' ', 'R', 'k')
      s.center(0, 'links: 0 (deleted)', 'R', 'k')
      s.center(1, 'held open: fd 3', 'W', 'k')
    })
    const bzf = c.z + (HD + 0.5) / 2 + 0.11
    const by0 = ry + 0.06
    ghostO.box(c.x - 1.7, by0, bzf - 0.04, c.x + 1.7, by0 + 0.75, bzf, { front: l0, back: S.S('k'), all: S.S('k') })
    // its nails: a red rim
    ghostX.box(c.x - 1.76, by0 - 0.05, bzf - 0.03, c.x + 1.76, by0, bzf + 0.01, { all: R })
    ghostX.box(c.x - 1.76, by0 + 0.75, bzf - 0.03, c.x + 1.76, by0 + 0.8, bzf + 0.01, { all: R })
  }

  // ---------------------------------------------------------------- ext4 Hall (city/under.js: frame at (-183, 15, -39), 24 x 10 x 9)
  {
    const ex = -183
    const ez = -39
    const x0 = ex - 12
    const x1 = ex + 12
    const z0 = ez - 5
    const z1 = ez + 5
    const front = S.scr(24, 9, 0.2, 0.409, (s) => {
      s.fill((q, r) => (r % 2 ? (q % 6 === (r % 4 === 1 ? 0 : 3) ? '│' : '─') : ' '), [0, 52, 56], 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'C', 'k', 'ext4 ─ /dev/nvme0n1p2 ─ mounted on /', 'k', 'C')
      const panel = (c0, title, lines) => {
        s.fill(' ', 'w', 'k', c0, 5, 46, 6)
        s.frame(c0, 5, 46, 6, 'single', 'C', 'k', title, 'k', 'C')
        lines.forEach(([l, f, b], i) => s.put(c0 + 2, 6 + i, l, f, b || 'k'))
      }
      panel(4, 'JOURNAL ─ jbd2/nvme0n1p2-8', [
        ['txn 51838  commit  ok', 'w'],
        ['txn 51839  commit  ok', 'w'],
        ['txn 51840  orphan +1835021', 'W'],
        ['txn 51841  commit  ok', 'w'],
      ])
      panel(70, 'INODE TABLE ─ group 224', [
        ['inodes 6553600   free 5121933', 'w'],
        ['blocks 26214400  root rsv 5G', 'w'],
        ['orphans  1', 'W'],
        ['avail to users  0', 'w'],
      ])
      s.put(88, 9, '0', 'R', 'k')
      // four windows (lit) and the door
      for (const xc of [-8, -4, 8]) {
        const c0 = Math.round((xc + 12) / 0.2) - 4
        s.frame(c0 - 1, 11, 9, 7, 'single', 'w', 'k')
        s.fill('█', 'Y', 'y', c0, 12, 7, 5)
        for (let r = 12; r < 17; r++) s.cell(c0 + 3, r, '│', 'w', 'Y')
        s.fill('─', 'w', 'Y', c0, 14, 7, 1)
        s.cell(c0 + 3, 14, '┼', 'w', 'Y')
      }
      s.fill('▓', 'K', 'k', 54, 14, 12, 8)
      s.frame(54, 14, 12, 8, 'single', 'Y', 'k')
      s.center(13, ' ext4 ', 'k', 'Y', 54, 12)
      s.cell(63, 18, '▪', 'Y', 'k')
    })
    const sideS = S.scr(10, 9, 0.25, 0.5, (s) => {
      s.fill((q, r) => (r % 2 ? '─' : ' '), [0, 52, 56], 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'c', 'k')
      s.center(2, ' ext4 ', 'k', 'c')
      s.center(4, 'journal: ordered', 'c', 'k')
      s.center(5, 'extents, 4K blocks', 'c', 'k')
    })
    S.G.box(x0, U, z0, x1, U + 9, z1, { front, all: sideS, top: S.S('k'), bottom: null })
    // the cornice and a stepped roof (ridge along x)
    S.G.box(x0 - 0.3, U + 9, z0 - 0.3, x1 + 0.3, U + 9.6, z1 + 0.3, { all: S.scr(24.6, 0.6, 0.3, 0.6, (s) => s.fill('▀', 'W', 'w')), top: S.S('K'), bottom: S.S('k') })
    const riser = S.scr(24.6, 0.8, 0.3, 0.8, (s) => s.fill('▄', 'c', 'C'))
    ;[10.6, 8.0, 5.4, 2.8].forEach((d, i) => S.G.box(x0 - 0.3, U + 9.6 + i * 0.8, ez - d / 2, x1 + 0.3, U + 9.6 + (i + 1) * 0.8, ez + d / 2, { all: riser, top: S.S('c'), bottom: null }))
    // the sign over the door: ext4 HALL (city/under.js: 7.5 x 1.3 at y 7.6)
    const sign = S.scr(7.5, 1.3, 0.5, 1.0, (s) => {
      s.fill(' ', 'k', 'C')
      s.center(0, 'ext4 HALL', 'k', 'C')
    })
    S.G.box(ex - 3.75, U + 6.95, z1, ex + 3.75, U + 8.25, z1 + 0.14, { front: sign, all: S.S('c') })
    // the SUPERBLOCK ledger on its lectern (board 1.3 x 1.2 centred at (-185.6, 16.95, -33.0);
    // the books cutaway marks 'used' at +0.02 and 'avail' at -0.24 from its centre)
    const lx = ex - 2.6
    const lz = ez + 6.4
    S.G.box(lx - 0.25, U, lz - 0.25, lx + 0.25, U + 1.1, lz + 0.25, { all: S.S('b'), top: S.S('B') })
    S.G.box(lx - 0.7, U + 1.1, lz - 0.5, lx + 0.7, U + 1.22, lz + 0.5, { all: S.S('b'), top: S.S('B') })
    const ledger = S.scr(1.3, 1.2, 0.1, 0.1333, (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'k', 'SUPERBLOCK', 'k', 'W')
      s.put(1, 2, 'nvme0n1p2', 'c', 'k')
      s.put(2, 4, 'used 95G', 'W', 'k')
      s.put(2, 6, 'avail ', 'W', 'k')
      s.put(8, 6, '0', 'R', 'k')
      s.put(2, 7, 'root 5G', 'w', 'k')
    })
    const bz = ez + 6.0
    S.G.box(lx - 0.71, U + 1.95 - 0.66, bz - 0.12, lx + 0.71, U + 1.95 + 0.66, bz - 0.03, { all: S.S('K'), bottom: null })
    S.G.quad([lx - 0.65, U + 1.35, bz - 0.02], [lx + 0.65, U + 1.35, bz - 0.02], [lx + 0.65, U + 2.55, bz - 0.02], [lx - 0.65, U + 2.55, bz - 0.02], ledger, 1)
  }
  // the ORPHAN LIST: a live screen on its clipboard (claims the plan's canvas and board)
  const orphan = { crossed: 0 }
  {
    const ol = paper.orphanList
    if (ol?.set) {
      const set0 = ol.set.bind(ol)
      ol.set = (o = {}) => {
        orphan.crossed = Math.max(0, Math.min(1, typeof o === 'number' ? o : o.crossed ?? 0))
        return set0(o)
      }
      const reset0 = ol.reset?.bind(ol)
      ol.reset = () => {
        orphan.crossed = 0
        return reset0?.()
      }
    }
    const at = paper.anchor('ext4.orphanlist').add(new THREE.Vector3(0, 0, -0.1))
    const boardAt = at.clone().add(new THREE.Vector3(0, -0.775, 0.02))
    K.claim((o) => o.isMesh && o.geometry?.parameters?.width === 1.1 && o.geometry?.parameters?.height === 1.375)
    K.claim((o) => o.isMesh && o.parent === paper.root && o.position.distanceTo(boardAt) < 0.01)
    S.G.box(at.x - 0.625, at.y - 0.775, at.z - 0.01, at.x + 0.625, at.y + 0.775, at.z + 0.05, { all: S.S('K'), front: S.S('w'), bottom: null })
    S.G.box(at.x - 0.3, at.y + 0.62, at.z + 0.05, at.x + 0.3, at.y + 0.74, at.z + 0.1, { all: S.S('Y') })
    const ls = new LiveScreen(16, 10)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.375), ls.material({ side: THREE.FrontSide }))
    m.position.copy(at).add(new THREE.Vector3(0, 0, 0.06))
    m.name = 'tm:orphanlist'
    K.root.add(m)
    syncs.push(() => {
      const k = Math.round(orphan.crossed * 20) / 20
      ls.paint(k, (s) => {
        s.fill(' ', 'w', 'k')
        s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'k')
        s.fill(' ', 'k', 'W', 1, 1, s.cols - 2, 1)
        s.center(1, 'ORPHAN LIST', 'k', 'W')
        s.fill('─', 'w', 'k', 1, 2, s.cols - 2, 1)
        const id = '1835021'
        const n = Math.round(k * (id.length + 2))
        ;[...` ${id} `].forEach((ch, i) => s.cell(4 + i, 4, ch, 'W', i < n ? 'R' : 'k'))
        s.center(5, 'gabby.log.1', 'w', 'k')
        s.center(6, k >= 1 ? '0 links 0 fd' : 'held: fd 3', k >= 1 ? 'R' : 'W', 'k')
        s.center(8, k >= 1 ? ' FREED 31G ' : 'ext4: in use', k >= 1 ? 'Y' : 'w', k >= 1 ? 'R' : 'k')
      })
    })
  }

  // ---------------------------------------------------------------- btrfs: a copy-on-write tree house (city/under.js at (-173, 15, 12))
  {
    const bx = -173
    const bz = 12
    S.G.box(bx - 0.45, U, bz - 0.45, bx + 0.45, U + 6, bz + 0.45, {
      all: S.scr(0.9, 6, 0.15, 0.3, (s) => {
        s.fill('│', 'K', 'k')
        s.fill('▓', 'b', 'k', 2, 0, 2, s.rows)
      }),
    })
    const node = (x, y, w, title, sub) => {
      const fr = S.scr(w, 2.6, 0.2, 0.4, (s) => {
        s.fill(' ', 'k', 'c')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'c')
        s.center(0, ` ${title} `, 'W', 'b')
        s.center(2, sub, 'k', 'c')
        s.center(4, '███', 'Y', 'y')
      })
      S.G.box(x - w / 2, y, bz - 1.4, x + w / 2, y + 2.6, bz + 1.4, { front: fr, back: fr, all: S.S('c'), bottom: S.S('k') })
      stepRoof(S.G, S, x, y + 2.6, bz, 'b', { d: 3.2, steps: [w + 0.3, w * 0.6, w * 0.25], rh: 1.2 })
    }
    node(bx, U + 6, 6, 'btrfs', 'root  gen 51840')
    node(bx - 2, U + 9.2 + 0.4, 3.2, '@', 'subvol')
    node(bx + 2, U + 9.2 + 0.4, 3.2, '@snap', 'cow')
    const sign = S.scr(2.0, 0.6, 0.2, 0.3, (s) => {
      s.fill(' ', 'k', 'C')
      s.center(0, 'btrfs', 'k', 'C')
    })
    S.G.box(bx - 1, U + 2.9, bz + 0.46, bx + 1, U + 3.5, bz + 0.56, { front: sign, all: S.S('c') })
  }
  // ---------------------------------------------------------------- xfs: a long warehouse (city/under.js at (-191, 15, 12), 14 x 8 x 5)
  {
    const xx = -191
    const xz = 12
    const front = S.scr(14, 5, 0.2, 0.4, (s) => {
      s.fill(' ', 'g', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k', 'xfs ─ /dev/nvme1n1 ─ /srv', 'k', 'G')
      for (let a = 0; a < 4; a++) {
        const c0 = 2 + a * 17
        s.frame(c0, 4, 15, 7, 'single', 'g', 'k', `AG ${a}`, 'k', 'g')
        for (let r = 6; r < 9; r++) s.put(c0 + 3, r, hash(a * 5 + r) > 0.3 ? '█████████' : '▓▓▓▓▓▓▓▓▓', hash(a * 5 + r) > 0.3 ? 'Y' : 'b', 'k')
      }
    })
    const side = S.scr(8, 5, 0.25, 0.5, (s) => {
      s.fill('▒', [0, 60, 0], 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'g', 'k')
      s.center(4, ' xfs ', 'k', 'g')
    })
    S.G.box(xx - 7, U, xz - 4, xx + 7, U + 5, xz + 4, { front, all: side, top: S.S('k'), bottom: null })
    const riser = S.scr(14.6, 0.4, 0.3, 0.4, (s) => s.fill('▄', 'g', 'G'))
    ;[8.6, 6.0, 3.4, 0.8].forEach((d, i) => S.G.box(xx - 7.3, U + 5 + i * 0.4, xz - d / 2, xx + 7.3, U + 5 + (i + 1) * 0.4, xz + d / 2, { all: riser, top: S.S('G'), bottom: null }))
    const sign = S.scr(2.4, 0.8, 0.3, 0.8, (s) => {
      s.fill(' ', 'k', 'G')
      s.center(0, ' xfs ', 'k', 'G')
    })
    S.G.box(xx - 1.2, U + 3.2, xz + 4.0, xx + 1.2, U + 4.0, xz + 4.12, { front: sign, all: S.S('g') })
  }

  // ---------------------------------------------------------------- the crane rails and the yard crane
  for (const x of RAILS) S.G.box(x - 0.15, U, RAIL_Z[0], x + 0.15, U + 0.2, RAIL_Z[1], { all: S.S('K'), top: S.S('y'), bottom: null })
  const crane = { G: new Geo(), T: new Geo(), C: new Geo(), H: new Geo() }
  let craneSrc = null
  {
    // the plan's crane by name (Brass & Pneumatics: 'yard:crane', the gantry,
    // trolley, cable and hook under it); the paper plan's by its 0.06 x 1 cable
    craneSrc = K.plan?.find?.('yard:crane') || null
    if (!craneSrc)
      paper.root.traverse((o) => {
        const p = o.geometry?.parameters
        if (!craneSrc && o.isMesh && p && p.width === 0.06 && p.height === 1 && p.depth === 0.06 && o.parent?.parent) craneSrc = o.parent.parent
      })
    if (craneSrc) K.claim((o) => o === craneSrc)
    const leg = S.scr(0.5, 9, 0.25, 0.5, (s) => {
      s.fill((q, r) => ((q + r) % 2 ? '╲' : '╱'), 'Y', 'k')
    })
    const G = crane.G
    for (const x of RAILS) {
      for (const z of [-1.6, 1.6]) G.box(x - 0.25, 0, z - 0.25, x + 0.25, 9, z + 0.25, { all: leg, top: null, bottom: null })
      G.box(x - 0.35, 0, -2.1, x + 0.35, 0.5, 2.1, { all: S.S('y'), top: S.S('Y') })
    }
    const beam = S.scr(2 * CRANE_HALF, 0.9, 0.3, 0.9, (s) => {
      s.fill('▄', 'y', 'Y')
      s.center(0, ' ══ YARD CRANE ══ link · unlink · rename ══ ', 'k', 'Y')
    })
    G.box(CRANE_X - CRANE_HALF, 9, -0.6, CRANE_X + CRANE_HALF, 9.9, 0.6, { all: beam, top: S.S('Y'), bottom: S.S('y') })
    crane.T.box(-0.9, 7.9, -0.9, 0.9, 8.9, 0.9, {
      all: S.scr(1.8, 1.0, 0.3, 0.5, (s) => {
        s.fill('▓', 'B', 'b')
        s.put(1, 0, '▀▀▀▀', 'W', 'b')
      }),
    })
    crane.C.box(-0.04, -1, -0.04, 0.04, 0, 0.04, { all: S.S('K') })
    crane.H.box(-0.35, -0.1, -0.12, 0.35, 0.1, 0.12, { all: S.S('W') })
    crane.H.box(0.2, -0.6, -0.12, 0.35, -0.1, 0.12, { all: S.S('W') })
    crane.H.box(-0.1, -0.6, -0.12, 0.35, -0.45, 0.12, { all: S.S('W') })
  }

  // ---------------------------------------------------------------- the 31 block tiles
  let tiles = null
  {
    const src = []
    paper.root.traverse((o) => {
      if (o.isInstancedMesh && o.count === 31) src.push(o)
    })
    const pt = src[0]
    if (pt) {
      const at = new CellAtlas(2, 1)
      const s = at.alloc(2, 1, 0)
      s.cell(0, 0, '▓', 'W', 'K')
      s.cell(1, 0, '▓', 'W', 'K')
      const tex = at.texture(THREE, R0, { mips: false })
      tex.magFilter = THREE.NearestFilter
      const geo = new THREE.BoxGeometry(0.8, 0.12, 0.8)
      const mat = new THREE.MeshBasicMaterial({ map: tex })
      mat.toneMapped = false
      tiles = new THREE.InstancedMesh(geo, mat, 31)
      tiles.frustumCulled = false
      tiles.name = 'tm:tiles'
      tiles.instanceMatrix = pt.instanceMatrix
      tiles.setColorAt(0, VGA.R)
      K.root.add(tiles)
      const red = VGA.R.clone().multiplyScalar(1.3)
      const grey = VGA.w.clone()
      const c = new THREE.Color()
      const _tm4 = new THREE.Matrix4()
      const _tup = new THREE.Vector3()
      syncs.push(() => {
        tiles.instanceMatrix.needsUpdate = true
        for (let i = 0; i < 31; i++) {
          // the paper plan paints held tiles pink and freed ones cream; a plan
          // that only flips its tiles (no instanceColor, e.g. Brass &
          // Pneumatics) says held by the tile's up axis instead
          let held
          if (pt.instanceColor) {
            pt.getColorAt(i, c)
            held = c.r - c.b > 0.25
          } else {
            pt.getMatrixAt(i, _tm4)
            held = _tup.setFromMatrixColumn(_tm4, 1).y >= 0
          }
          tiles.setColorAt(i, held ? red : grey)
        }
        tiles.instanceColor.needsUpdate = true
      })
    }
  }

  // ---------------------------------------------------------------- the cell skin for what is left
  const plots = []
  ROWS.forEach((z) => COLS.forEach((x) => plots.push([x, z])))
  const inBox = (c, x0, x1, z0, z1, y0 = -1e9, y1 = 1e9) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1 && c.y > y0 && c.y < y1
  K.skin('yard', {
    risers: S,
    drop: (c) =>
      // the floor and lanes (rebuilt as the inode-table floor)
      (c.y < U + 0.06 && c.z > FZ0 - 0.2 && c.z < FZ1 + 0.2 && c.x < -165.9) ||
      // every house plot with its plaque
      plots.some(([x, z]) => inBox(c, x - 2.3, x + 2.3, z - 2.0, z + 3.6, U - 0.1, U + 5)) ||
      // ext4 Hall, its ledger and sign
      inBox(c, -195.6, -170.4, -44.7, -32.0, U - 0.1, U + 14) ||
      // btrfs, xfs
      inBox(c, -176.6, -169.4, 10.0, 14.2, U - 0.1, U + 14) ||
      inBox(c, -198.6, -183.4, 7.5, 16.5, U - 0.1, U + 8) ||
      // crane rails
      (RAILS.some((x) => Math.abs(c.x - x) < 0.6) && c.z > RAIL_Z[0] - 1 && c.z < RAIL_Z[1] + 1 && c.y < U + 0.3),
  })

  // ---------------------------------------------------------------- the harbour below
  const harbour = buildHarbourTM(K)

  // ---------------------------------------------------------------- build, then the live meshes on the sheet's materials
  const meshes = S.build(K.root)
  const M = S.mats
  for (const hz of heroes) hz.finish(K.root, M, S.texCut)
  let ghostMeshes = []
  if (hidden) {
    for (const [g, mat] of [
      [ghostC, M.accentCut],
      [ghostX, M.accent],
      [ghostO, M.opaque],
    ]) {
      if (!g.p.length) continue
      const m = new THREE.Mesh(g.build(), mat)
      m.name = 'tm:ghost'
      m.matrixAutoUpdate = false
      K.root.add(m)
      ghostMeshes.push(m)
    }
  }
  const craneM = {}
  {
    const grp = new THREE.Group()
    grp.name = 'tm:crane'
    const trolley = new THREE.Group()
    for (const [k, parent] of [
      ['G', grp],
      ['T', trolley],
      ['C', trolley],
      ['H', trolley],
    ]) {
      const m = new THREE.Mesh(crane[k].build(), M.opaque)
      m.name = `tm:crane:${k}`
      parent.add(m)
      craneM[k] = m
    }
    grp.add(trolley)
    K.root.add(grp)
    craneM.grp = grp
    craneM.trolley = trolley
  }

  // ---------------------------------------------------------------- the signpost wires: dashed link lines
  // (assembled build: heights.js claims and draws every plan wire in this same
  // dim-teal dashed style, so this pass only catches a mirrored wire it missed)
  // The name -> inode wires (city/signs.js 'wire:<name>') end at these houses.
  // Their mirrors drew solid navy tubes that slashed across every yard camera
  // (and are near-invisible navy on black at distance); here they become a
  // dashed cyan link line ('─ ─ ─', a cell-length dash along the tube's u),
  // still red whenever the plan inks a wire in its accent. Same geometry, same
  // morphs, same draw calls; the mirror keeps their transform and visibility.
  let wires = null
  const dashTex = (() => {
    const d = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255])
    const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat)
    t.wrapS = THREE.RepeatWrapping
    t.wrapT = THREE.RepeatWrapping
    t.magFilter = THREE.NearestFilter
    t.minFilter = THREE.NearestFilter
    t.needsUpdate = true
    return t
  })()
  // a dim teal (half-on dashes): it reads as a link line in the wides without
  // laying bright bars over ext4 Hall's panels where the wires pass close to camera
  const WIRE = new THREE.Color().setRGB(0, 100 / 255, 108 / 255, THREE.SRGBColorSpace)
  const findWires = () => {
    wires = []
    K.root.traverse((o) => {
      if (!o.isMesh || !/^tm~wire:/.test(o.name) || !o.material?.color) return
      const len = o.geometry?.parameters?.path?.getLength?.() ?? 60
      const t = dashTex.clone()
      t.repeat.set(Math.max(1, Math.round(len / 0.5)), 1)
      t.needsUpdate = true
      o.material.alphaMap = t
      o.material.alphaTest = 0.5
      o.material.needsUpdate = true
      wires.push(o)
    })
  }

  K.onSync(() => {
    for (const fn of syncs) fn()
    if (!wires) findWires()
    // the mirror re-inks each wire every frame (navy -> VGA blue); navy reads as cyan here
    for (const w of wires) if (w.material.color.equals(VGA.b)) w.material.color.copy(WIRE)
    for (const hz of heroes) hz.sync()
    if (hidden) {
      const st = hidden.state || {}
      const on = hidden.root.visible && /links 0/.test(String(st.plaque)) && (st.fold ?? 0) < 0.15 && (st.lit ?? 1) > 0.5
      for (const m of ghostMeshes) m.visible = on
    }
    const cr = paper.crane
    if (cr) {
      craneM.grp.visible = craneSrc ? craneSrc.visible : true
      craneM.grp.position.set(0, U, cr.z)
      craneM.trolley.position.x = cr.x
      const drop = 1 + cr.hook * 6.2
      craneM.C.position.y = 8.4
      craneM.C.scale.y = drop
      craneM.H.position.y = 8.4 - drop - 0.3
    }
    harbour.sync?.()
  })
  void meshes
  void paint
  return { heroes, plaques, tiles, harbour }
}
