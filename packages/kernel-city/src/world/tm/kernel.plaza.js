// Text Mode film city, THE KERNEL: VFS Plaza and its neighbours, at the
// default city's footprints (city/under.js):
//
//   · the paving: the plan's pave() quads go, so the kallsyms floor shows
//     through everywhere on both terraces (the black console, dim symbols);
//   · VFS Plaza (centre (-136, 15, -26), R 17): the mount mosaic becomes the
//     path tree laid in the floor (`tree /`, gabby.log.1 (deleted) in red),
//     ringed in double lines; the fountain basin a ▓ ring round a pool of
//     ░▒▓ ink; the column the "dentry /" plate (d_inode 2); the giant "/" an
//     extruded voxel glyph from the 8x16 font;
//   · Pip's /proc kiosk (-124, 15, -41.5): the pigeonholes as a cell screen on
//     the same 6 x 4 grid (pip.pigeonhole.1312 stays exact), 1312 picked out
//     in yellow; walls, counter ("cat /proc/<pid>/fd"), awning and sign;
//   · the ring-buffer printer beside the kiosk, under the pneumatic line's
//     intake: printk ─► dmesg, paying out tape across the floor;
//   · the Signal Post's slot wall (91, 15, -30): the same 10 x 5 grid
//     (signal.slot.1312 stays exact) as cells, 1312's slot in yellow.
import * as THREE from 'three'
import { CellAtlas, R0, glyph } from './kit.js'
import { cylWall, annulus } from './kernel.clock.js'

export function buildPlaza(K, S, k) {
  const { Y } = K
  const U = Y.upper
  const G = S.G

  // ---------------------------------------------------------------- the paving goes: kallsyms shows through
  k.dropIf((c) => {
    if (c.z < -47 || c.x < -165.5) return false
    const dy0 = Math.abs(c.y - (Y.upper + 0.03))
    const dy1 = Math.abs(c.y - (Y.lower + 0.03))
    return dy0 < 0.004 || dy1 < 0.004
  })

  // ---------------------------------------------------------------- VFS Plaza: the tree in the floor
  const PX = -136
  const PZ = -26
  const R = 17
  {
    const mosaic = K.plan.find('vfs-mosaic')
    if (mosaic) K.claim('vfs-mosaic')
    const cols = 57
    const rows = 28
    const at = new CellAtlas(cols, rows)
    const s = at.alloc(cols, rows, 0)
    s.fill(' ', 'K', 'k')
    // the ring: mount points round the edge (dim), double rules
    const cx = (cols - 1) / 2
    const cy = (rows - 1) / 2
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const d = Math.hypot((c - cx) / cx, (r - cy) / cy)
        if (d > 0.93 && d < 1.02) s.cell(c, r, '▒', 'g', 'k')
        else if (d > 0.86 && d <= 0.93) s.cell(c, r, '·', 'g', 'k')
      }
    // the tree, read from the Heights (north): drawn rotated, so the screen's
    // top is south. It sits east of the fountain.
    const tree = [
      ['/', 'W'],
      ['├── dev', 'G'],
      ['│   └── null', 'G'],
      ['├── proc', 'G'],
      ['│   └── 1312', 'G'],
      ['│       └── fd', 'G'],
      ['│           └── 3 ─►', 'Y'],
      ['└── var', 'G'],
      ['    └── log', 'G'],
      ['        ├── gabby.log', 'G'],
      ['        ├── gabby.log.1.gz', 'G'],
      ['        └── gabby.log.1', 'G'],
    ]
    // screen (c, r) maps to world x = PX + R - (c + .5) * 2R/cols (rotated
    // 180°), z = PZ + R - (r + .5) * 2R/rows: so text runs west->east as read
    // from the north. East of the fountain = small c.
    const c0 = 3
    const r0 = 6
    tree.forEach(([l, f], i) => s.put(c0, r0 + i, l, f, 'k'))
    s.put(c0 + 12, r0 + 11, ' (deleted)', 'R', 'k')
    s.put(c0 + 20, r0 + 6, 'gabby.log.1', 'C', 'k')
    s.center(1, ' VFS PLAZA · mount / ext4 nvme0n1p2 ', 'k', 'G')
    s.center(rows - 2, ' dentry cache · path walk ', 'k', 'g')
    const tex = at.texture(THREE, R0)
    const g = new THREE.CircleGeometry(R, 64)
    g.rotateX(-Math.PI / 2)
    // uv from position, rotated 180° (read from the north)
    const P = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < P.count; i++) uv.setXY(i, 0.5 - P.getX(i) / (2 * R), 0.5 + P.getZ(i) / (2 * R))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
    m.material.toneMapped = false
    m.position.set(PX, U + 0.05, PZ)
    m.name = 'tm:vfs-tree'
    K.root.add(m)
  }

  // ---------------------------------------------------------------- the fountain: basin, pool, dentry plate, "/"
  {
    const basin = S.scr(2 * Math.PI * 5.8, 1.0, 0.4, 0.5, (s) => {
      s.fill('▓', 'K', 'k')
      s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
    })
    cylWall(G.reset(), PX, PZ, 5.8, U, U + 1.0, 40, basin)
    const rim = S.scr(2 * Math.PI * 5.5, 0.6, 0.6, 0.6, (s) => s.fill('═', 'W', 'K'))
    annulus(G, PX, PZ, 5.0, 5.8, U + 1.0, 40, rim)
    const pool = S.scr(2 * Math.PI * 2.5, 5.0, 0.5, 1.0, (s) => {
      s.fill('≈', 'B', 'b')
      for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.cols; c++) if ((c * 5 + r * 3) % 7 === 0) s.cell(c, r, '~', 'C', 'b')
    })
    annulus(G, PX, PZ, 0.8, 5.0, U + 0.72, 40, pool)
    // the column: the dentry plate
    const plate = S.scr(1.4, 6.2, 0.175, 0.35, (s) => {
      s.fill('░', 'w', 'K')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'K')
      s.center(1, 'dentry', 'k', 'W')
      const lines = ['d_name', '"/"', '', 'd_inode', '2', '', 'd_count', '∞', '', 'mount', 'ext4']
      lines.forEach((l, i) => s.center(3 + i, l, i % 3 === 1 ? 'Y' : 'W', 'K'))
    })
    G.box(PX - 0.7, U + 0.8, PZ - 0.7, PX + 0.7, U + 7.0, PZ + 0.7, { front: plate, back: plate, left: plate, right: plate, top: S.S('W'), bottom: null })
    G.box(PX - 1.2, U + 7.0, PZ - 1.2, PX + 1.2, U + 7.4, PZ + 1.2, { all: S.S('W'), top: S.S('w') })
    // the giant "/": the font's own 8x16 glyph, extruded in voxels (both faces lit)
    {
      const m = glyph('/')
      let r0 = 16
      let r1 = -1
      let cmin = 8
      let cmax = -1
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 8; i++)
          if (m[j * 8 + i]) {
            r0 = Math.min(r0, j)
            r1 = Math.max(r1, j)
            cmin = Math.min(cmin, i)
            cmax = Math.max(cmax, i)
          }
      const px = 5.6 / Math.max(1, r1 - r0 + 1)
      const wpx = Math.min(px, 0.62)
      const x0 = PX - ((cmin + cmax + 1) / 2) * wpx
      // voxText puts glyph row 15 at y; rows r1.. below -> shift so r1 sits on the slab
      const y = U + 7.4 - (15 - r1) * px
      G.voxText('/', x0, y, PZ + 0.7, wpx, 1.4, S.S('W'), { py: px })
    }
    // what the skin loses: basin, torus, water disc, column, slab, glyph (the
    // heap of signposts, the dentry cache, stays)
    k.dropIf((c) => {
      const d = Math.hypot(c.x - PX, c.z - PZ)
      if (d > 6.0 || c.y < U - 0.1 || c.y > U + 14) return false
      if (d > 4.85) return true // basin and rim
      if (c.y < U + 0.85) return true // the water
      if (Math.abs(c.x - PX) < 0.75 && Math.abs(c.z - PZ) < 0.75) return true // column
      if (c.y > U + 6.95) return true // slab and "/"
      return false
    })
  }

  // ---------------------------------------------------------------- /dev/null: a ▓ hole in the console, lettered
  {
    const DX = -151
    const DZ = -36
    const hole = S.scr(3.2, 3.2, 0.2, 0.4, (s) => {
      s.fill(' ', 'k', 'k')
      for (let r = 0; r < s.rows; r++)
        for (let c = 0; c < s.cols; c++) {
          const d = Math.hypot((c - (s.cols - 1) / 2) / (s.cols / 2), (r - (s.rows - 1) / 2) / (s.rows / 2))
          if (d > 0.98) continue
          s.cell(c, r, d > 0.8 ? '▓' : d > 0.6 ? '▒' : d > 0.4 ? '░' : ' ', 'K', 'k')
        }
      s.center(Math.floor(s.rows / 2), '/dev/null', 'W', 'k')
    })
    const y = U + 0.06
    G.reset().quad([DX - 1.6, y, DZ + 1.6], [DX + 1.6, y, DZ + 1.6], [DX + 1.6, y, DZ - 1.6], [DX - 1.6, y, DZ - 1.6], hole, 1)
    k.drop(DX - 1.25, U - 0.01, DZ - 1.25, DX + 1.25, U + 0.17, DZ + 1.25)
  }

  // ---------------------------------------------------------------- Pip's /proc kiosk
  {
    const KX = -124
    const KZ = -41.5
    const F = k.F(KX, U, KZ, 0)
    const nums = ['1', '2', '17', '88', '311', '402', '777', '903', '1024', '1144', '1203', '1312', '1400', '1555', '1638', '1701', '1800', '1902', '1999', '2048', '2100', '2222', '2300', '2401']
    // the pigeonholes: 6 x 4 slots over 4.2 x 2.6, centred (0, 2.1) on the back wall
    const ph = S.A.alloc(42, 16)
    ph.fill(' ', 'k', 'c')
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 6; c++) {
        const n = nums[r * 6 + c]
        const hot = n === '1312'
        const x = c * 7
        const y = r * 4
        // the hole: a dark slot, a printout in most
        ph.fill(' ', 'k', 'k', x + 1, y, 5, 2)
        if ((r * 3 + c) % 4 !== 1) {
          ph.fill('▄', 'W', 'k', x + 2, y, 3, 1)
          ph.fill('▒', 'k', 'W', x + 2, y + 1, 3, 1)
        }
        ph.fill(' ', 'k', hot ? 'Y' : 'w', x + 1, y + 2, 5, 1)
        ph.center(y + 2, n, 'k', hot ? 'Y' : 'w', x + 1, 5)
        ph.fill('▀', 'c', 'k', x + 1, y + 3, 5, 1)
        for (let j = 0; j < 4; j++) {
          ph.cell(x, y + j, '│', 'C', 'c')
          ph.cell(x + 6, y + j, '│', 'C', 'c')
        }
      }
    F.plate(ph, 0, 2.1, -1.03, 4.2, 2.6)
    // the walls: back, sides (open front), as dark green-on-black ▓ with a frame
    const wall = S.scr(3, 3.4, 0.3, 0.6, (s) => {
      s.fill('▓', 'c', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'C', 'k')
    })
    const back = S.scr(4.6, 3.4, 0.2, 0.4, (s) => {
      s.fill('▒', 'c', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'C', 'k', '/proc', 'k', 'C')
    })
    F.box(0, 0, -1.2, 4.6, 3.4, 0.3, { front: back, all: wall })
    F.box(-2.2, 0, 0, 0.25, 3.4, 2.6, { all: wall })
    F.box(2.2, 0, 0, 0.25, 3.4, 2.6, { all: wall })
    // counter, its top, the brass slot (a blinking cursor)
    const counter = S.scr(4.6, 1.15, 0.15, 0.3, (s) => {
      s.fill('▒', 'b', 'k')
      s.fill('▀', 'W', 'k', 0, 0, s.cols, 1)
      s.center(2, ' cat /proc/<pid>/fd ', 'W', 'b')
    })
    F.box(0, 0, 1.15, 4.6, 1.15, 0.5, { front: counter, all: S.S('b') })
    const ctop = S.scr(4.8, 0.7, 0.3, 0.35, (sc) => {
      sc.fill('▒', 'y', 'k')
      sc.fill('▄', 'Y', 'y', 0, sc.rows - 1, sc.cols, 1)
    })
    F.box(0, 1.15, 1.2, 4.8, 0.1, 0.7, { all: S.S('y'), top: ctop })
    F.box(1.3, 1.0, 1.42, 0.8, 0.12, 0.08, { all: S.S('k') }, 'GB')
    // the roof and its awning (▀ stripes), the sign
    F.box(0, 3.4, 0.1, 5.2, 0.2, 3.2, { all: S.S('c'), top: S.S('k') })
    const awn = S.scr(5.4, 0.25, 0.3, 0.25, (s) => s.fill((c) => (c % 2 ? '█' : ' '), 'Y', 'b'))
    F.box(0, 3.15, 1.75, 5.4, 0.25, 0.3, { all: awn })
    const sign = S.scr(3.6, 1.2, 0.15, 0.3, (s) => {
      s.fill(' ', 'k', 'Y')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'Y')
      s.center(1, '/proc', 'k', 'Y')
      s.center(2, 'printed as you ask', 'b', 'Y')
    })
    F.rbox(-1.8, 3.7, 1.0, 1.8, 4.9, 1.12, { front: sign, back: S.S('b'), all: S.S('k') })
    k.drop(KX - 2.75, U - 0.01, KZ - 1.45, KX + 2.75, U + 5.0, KZ + 2.0)
  }

  // ---------------------------------------------------------------- the ring-buffer printer, under the pneumatic intake
  {
    const ring = K.paper.ringBuffer
    const PX2 = -119.4
    const PZ2 = -41.6
    const face = S.scr(2.4, 1.2, 0.1, 0.2, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'k', 'w', 'RING BUFFER', 'W', 'k')
      s.center(2, 'printk ─► dmesg', 'k', 'w')
      s.put(2, 4, '▪', 'G', 'w')
      s.put(4, 4, 'online · kmsg', 'b', 'w')
    })
    G.box(PX2 - 1.2, U, PZ2 - 0.5, PX2 + 1.2, U + 1.2, PZ2 + 0.4, { front: face, all: S.S('w'), top: S.S('K') })
    G.box(PX2 - 0.95, U + 1.2, PZ2 - 0.35, PX2 + 0.95, U + 1.32, PZ2 + 0.1, { all: S.S('K'), top: S.S('k') })
    S.GB.reset().box(PX2 + 0.8, U + 1.2, PZ2 + 0.15, PX2 + 1.0, U + 1.25, PZ2 + 0.3, { all: S.S('G') })
    const recs = (ring?.boot || []).map((b) => b.text)
    const TAPE = recs.length ? recs : ['[    1.214503] nvme nvme0: pci function 0000:01:00.0']
    const tape = S.scr(1.8, 5.4, 0.045, 0.09, (s) => {
      s.fill(' ', 'k', 'W')
      for (let r = 0; r < s.rows; r++) {
        const l = TAPE[r % TAPE.length]
        s.put(1, r, l.slice(r % 2 ? 15 : 0, r % 2 ? 15 + s.cols - 2 : s.cols - 2), r % 2 ? 'b' : 'k', 'W')
      }
    })
    // out of the slot, down the front, and across the floor (south)
    const zf = PZ2 + 0.42
    const sp = 1.0 / 5.4
    G.quad([PX2 - 0.9, U + 0.02, zf], [PX2 + 0.9, U + 0.02, zf], [PX2 + 0.9, U + 1.0, zf], [PX2 - 0.9, U + 1.0, zf], tape, 1, [0, 1 - sp, 1, 1])
    const n = 10
    for (let i = 0; i < n; i++) {
      const a = i / n
      const b = (i + 1) / n
      const z0 = zf + a * 4.4
      const z1 = zf + b * 4.4
      const y0 = U + 0.02 + Math.max(0, Math.sin(a * Math.PI * 2.0)) * 0.1
      const y1 = U + 0.02 + Math.max(0, Math.sin(b * Math.PI * 2.0)) * 0.1
      const x0 = Math.sin(a * 2.4) * 0.35
      const x1 = Math.sin(b * 2.4) * 0.35
      const v0 = 1 - sp - a * (1 - sp)
      const v1 = 1 - sp - b * (1 - sp)
      G.quad([PX2 - 0.9 + x1, y1, z1], [PX2 + 0.9 + x1, y1, z1], [PX2 + 0.9 + x0, y0, z0], [PX2 - 0.9 + x0, y0, z0], tape, 1, [0, v1, 1, v0])
    }
  }

  // ---------------------------------------------------------------- the Signal Post's slot wall
  {
    const SX = 91
    const SZ = -30
    const list = [1, 2, 44, 98, 210, 377, 512, 640, 811, 904, 1001, 1088, 1144, 1203, 1250, 1290, 1388, 1402, 1500, 1622, 1789, 1844, 1901, 2048, 2101]
    const s = S.A.alloc(80, 25)
    s.fill(' ', 'k', 'c')
    let kk = 0
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 10; c++) {
        const n = r === 2 && c === 6 ? 1312 : list[kk++ % 25] + (r > 2 ? 1000 : 0)
        const hot = n === 1312
        const x = c * 8
        const y = r * 5
        s.fill(' ', 'k', 'k', x + 1, y, 6, 3)
        s.fill('▄', 'K', 'k', x + 2, y + 2, 4, 1)
        s.fill(' ', 'k', hot ? 'Y' : 'w', x + 1, y + 3, 6, 1)
        s.center(y + 3, String(n), 'k', hot ? 'Y' : 'w', x + 1, 6)
        s.fill('▀', 'c', 'k', x + 1, y + 4, 6, 1)
        for (let j = 0; j < 5; j++) {
          s.cell(x, y + j, '│', 'C', 'c')
          s.cell(x + 7, y + j, '│', 'C', 'c')
        }
      }
    const z = SZ + 5.07
    G.reset().quad([SX - 6, U + 0.3, z], [SX + 6, U + 0.3, z], [SX + 6, U + 6.5, z], [SX - 6, U + 6.5, z], s, 1)
    k.drop(SX - 6.1, U + 0.25, SZ + 5.03, SX + 6.1, U + 6.55, SZ + 5.12)
  }
  return {}
}
