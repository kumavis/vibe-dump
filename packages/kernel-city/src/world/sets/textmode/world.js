// Text Mode: the diorama. One slice of Kernel City from the Heights to the sea:
//   y 12   the Heights (user space), z -64 … -18, fenced by a 3D double-line border
//   y 0    the kernel console floor, z -18 … 30
//   y -3   the quay, z 30 … 40; the sea of ≈ cells beyond at y -5
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const HY = 12
const X0 = -64
const X1 = 64
const ZB = -64
const ZE = -18
const ZK = 30
const ZQ = 40
const QY = -3
const SY = -5
const BOT = -10
const DEE = [-17.6, HY, -24.4]
const INO_DEL = 131079

const GATES = [
  { x: -29, n: 257, name: 'openat' },
  { x: -20, n: 1, name: 'write' },
  { x: 2, n: 0, name: 'read' },
  { x: 26, n: 39, name: 'getpid' },
  { x: 46, n: 62, name: 'kill' },
]

const DMESG = [
  '[51838.017733] gabbyd[1312]: write(3, 4096) ok',
  '[51839.204118] logrotate[4410]: unlink /var/log/gabbyd.log',
  '[51839.204131] VFS: dentry gabbyd.log dropped, inode 131079 kept',
  '[51840.426295] gabbyd[1312]: write(3) = -28 ENOSPC',
  '[51840.426301] nvme0n1p2: 31G used, 0 free',
  '[51841.000004] inode 131079: links 0, open files 1 (fd 3)',
  '[51842.118220] bash[2048]: readlink /proc/1312/fd/3',
  '[51843.900311] signal 1 SIGHUP queued for pid 1312',
]

export function buildWorld({ THREE: _T, renderer, CellAtlas, Geo, hh }) {
  const A = new CellAtlas(512, 256)
  const CA = new CellAtlas(128, 64, { transparent: true })
  const G = new Geo() // static, opaque atlas
  const GC = new Geo() // the ghost's dithered walls (cut-out atlas, pulsing accent)
  const GN = new Geo() // neutral cut-outs: lift cages, grilles
  const GB = new Geo() // blinking cursors
  const GX = new Geo() // the accent: pulses
  const S = (c) => A.solid(c)
  const scr = (wm, hm, cw, ch, paint, atlas = A) => {
    const s = atlas.alloc(Math.max(1, Math.round(wm / cw)), Math.max(1, Math.round(hm / ch)))
    paint(s)
    return s
  }
  const root = new THREE.Group()
  const anim = [] // update(t) hooks
  const shadows = [] // [screen-mapper, x0, z0, x1, z1]

  // ------------------------------------------------------------------ grounds
  // a ground screen over a world rectangle, with world → cell mapping
  function ground(x0, z0, x1, z1, cw, ch, paint) {
    const cols = Math.round((x1 - x0) / cw)
    const rows = Math.round((z1 - z0) / ch)
    const s = A.alloc(cols, rows)
    s.wx = (x) => Math.floor(((x - x0) / (x1 - x0)) * cols)
    s.wz = (z) => Math.floor(((z - z0) / (z1 - z0)) * rows)
    s.rect = (ax, az, bx, bz, fn) => {
      for (let r = Math.max(0, s.wz(az)); r <= Math.min(rows - 1, s.wz(bz - 1e-3)); r++)
        for (let c = Math.max(0, s.wx(ax)); c <= Math.min(cols - 1, s.wx(bx - 1e-3)); c++) fn(c, r)
    }
    s.cx = (c) => x0 + ((c + 0.5) / cols) * (x1 - x0)
    s.cz = (r) => z0 + ((r + 0.5) / rows) * (z1 - z0)
    s.textAt = (x, z, str, fg, bg) => s.put(s.wx(x), s.wz(z), str, fg, bg)
    paint && paint(s)
    return s
  }
  const pool = (s, x, z, r, fg) => {
    s.rect(x - r, z - r, x + r, z + r, (c, w) => {
      const d = Math.hypot(s.cx(c) - x, (s.cz(w) - z) * 0.9) / r
      if (d > 1) return
      const ch = d < 0.35 ? '▓' : d < 0.65 ? '▒' : '░'
      s.cell(c, w, ch, fg, s.get(c, w).bg)
    })
  }

  // the Heights: blue desktop, sidewalk, road, promenade
  const GH = ground(X0, ZB, X1, ZE, 0.6, 1.2, (s) => {
    s.fill('░', 'B', 'b')
    s.rect(X0, -38, X1, -35, () => 0)
    s.rect(X0, -37, X1, -34, (c, r) => s.cell(c, r, (c % 4) ? '▄' : '█', 'w', 'K'))
    s.rect(X0, -34, X1, -27, (c, r) => s.cell(c, r, ' ', 'K', 'k'))
    s.rect(X0, -31.2, X1, -30, (c, r) => s.cell(c, r, c % 6 < 3 ? '▀' : ' ', 'Y', 'k'))
    s.rect(X0, -27, X1, ZE, (c, r) => s.cell(c, r, r % 4 === 0 && c % 8 === 0 ? '▪' : '░', r % 4 === 0 && c % 8 === 0 ? 'C' : 'B', 'b'))
    // painted street names, crossings at each gate
    for (const g of GATES) s.rect(g.x - 1.6, -27, g.x + 1.6, ZE, (c, r) => s.cell(c, r, c % 2 ? '█' : ' ', 'w', 'b'))
    s.textAt(-58, -32.4, ' HEIGHTS ROAD ', 'W', 'k')
    s.textAt(-2, -32.4, ' PID ROW 1─3021 ', 'W', 'k')
    s.textAt(30, -32.4, ' ═► LIBRARY LANE ', 'W', 'k')
  })
  G.quad([X0, HY, ZE], [X1, HY, ZE], [X1, HY, ZB], [X0, HY, ZB], GH, 1)

  // the kernel console floor
  const GK = ground(X0, ZE, X1, ZK, 0.6, 1.2, (s) => {
    s.fill(' ', 'K', 'k')
    // the console floor is paved with the kernel's own symbol table, very dim
    const SYMS = ['vfs_read', 'vfs_write', 'ksys_write', 'do_sys_openat2', 'path_lookupat', 'link_path_walk', 'd_lookup', 'dput', 'iput', 'evict', 'd_delete', 'vfs_unlink', 'ext4_file_write_iter', 'ext4_free_inode', 'blk_mq_submit_bio', 'nvme_queue_rq', 'schedule', 'pick_next_task_fair', '__x64_sys_kill', 'send_signal', 'proc_fd_link', 'filp_close', 'fput', 'printk', 'handle_irq_event', 'balance_dirty_pages']
    const DIM = [22, 25, 40]
    for (let r = 0; r < s.rows; r++) {
      let c = (r * 7) % 13
      let k = r * 5
      while (c < s.cols) {
        const sym = SYMS[k % SYMS.length]
        const addr = 'ffffffff81' + Math.floor(hh(k * 1.7 + r) * 0xffffff).toString(16).padStart(6, '0')
        const l = `${addr} T ${sym}`
        s.put(c, r, l, DIM, 'k')
        c += l.length + 3
        k += 3
      }
    }
    // the concourse at the cliff foot
    s.rect(X0, ZE, X1, ZE + 2.4, (c, r) => s.cell(c, r, '▓', 'k', 'K'))
    s.rect(X0, ZE + 2.4, X1, ZE + 3.6, (c, r) => s.cell(c, r, '─', 'c', 'k'))
    for (const g of GATES) s.rect(g.x - 1.8, ZE, g.x + 1.8, ZE + 3.6, (c, r) => s.cell(c, r, '░', 'k', 'c'))
    // VFS plaza: the tree of paths, laid in the floor
    const tree = [
      ['/', 'W'],
      ['├── etc', 'C'],
      ['├── proc', 'C'],
      ['│   └── 1312', 'C'],
      ['│       └── fd/3 ─► gabbyd.log', 'C'],
      ['└── var', 'C'],
      ['    └── log', 'C'],
      ['        ├── syslog', 'C'],
      ['        └── gabbyd.log', 'C'],
    ]
    const tx = s.wx(-61)
    const tz = s.wz(3.6)
    tree.forEach(([l, f], i) => s.put(tx, tz + i, l, f, 'k'))
    s.put(tx + 23, tz + 8, '(deleted)', 'R', 'k')
    s.frame(s.wx(-63), s.wz(-13), 45, 32, 'single', 'g', 'k', 'VFS PLAZA', 'k', 'g')
    // Inode Yard: plots, paved with the inode table itself
    {
      const c0 = s.wx(-35)
      const r0 = s.wz(-1.2)
      s.fill(' ', 'k', 'k', c0, r0, 63, 24)
      for (let r = 1; r < 23; r++) {
        const ino = 131072 + ((r * 3) % 17)
        const l = `${ino}  -rw-r-----  1  ${(hh(r) * 9000 + 100).toFixed(0).padStart(5)}  blk ${(hh(r * 2.3) * 9e6).toFixed(0).padStart(7)}  ext4`
        s.put(c0 + 2, r0 + r, l, [18, 40, 46], 'k')
      }
    }
    s.frame(s.wx(-35), s.wz(-1.2), 63, 24, 'single', 'c', 'k', 'INODE YARD  ext4  nvme0n1p2', 'k', 'c')
    s.frame(s.wx(4), s.wz(-13), 98, 10, 'single', 'w', 'k', 'SCHEDULER · TASKS · SIGNALS', 'k', 'w')
    s.textAt(-12, ZE + 4.6, ' SYSCALL CONCOURSE ', 'k', 'c')
  })
  G.quad([X0, 0, ZK], [X1, 0, ZK], [X1, 0, ZE], [X0, 0, ZE], GK, 1)

  // the quay
  const GQ = ground(X0, ZK, X1, ZQ, 0.6, 1.2, (s) => {
    s.fill((c, r) => ((c + r * 3) % 7 === 0 ? '▪' : '▓'), 'k', 'y')
    s.rect(X0, ZQ - 1.2, X1, ZQ, (c, r) => s.cell(c, r, '═', 'Y', 'y'))
    s.rect(X0, ZK, X1, ZK + 1.2, (c, r) => s.cell(c, r, '▀', 'k', 'y'))
    s.textAt(-60, 33.5, ' STORAGE DOCK ', 'k', 'Y')
    s.textAt(8, 33.5, ' IRQ 14 ', 'k', 'Y')
    s.textAt(34, 33.5, ' NIC PIER ', 'k', 'Y')
  })
  G.quad([X0, QY, ZQ], [X1, QY, ZQ], [X1, QY, ZK], [X0, QY, ZK], GQ, 1)

  // ----------------------------------------------------------- slab faces
  // the cliff: the light-grey syscall table, framed in double lines
  const TABLE = '0 read,1 write,2 open,3 close,4 stat,5 fstat,8 lseek,9 mmap,11 munmap,12 brk,13 rt_sigaction,16 ioctl,17 pread64,20 writev,21 access,22 pipe,32 dup,35 nanosleep,39 getpid,41 socket,42 connect,56 clone,59 execve,60 exit,61 wait4,62 kill,63 uname,72 fcntl,79 getcwd,82 rename,83 mkdir,87 unlink,89 readlink,96 gettimeofday,102 getuid,137 statfs,217 getdents64,231 exit_group,257 openat,262 newfstatat,263 unlinkat,293 pipe2,332 statx'.split(',')
  const CF = scr(X1 - X0, HY, 0.6, 1.2, (s) => {
    s.fill(' ', 'k', 'w')
    s.fill('═', 'k', 'w', 0, 0, s.cols, 1)
    // the foot of the cliff sits in its own shade, ANSI style
    s.fill('▀', 'w', 'K', 0, 6, s.cols, 1)
    s.fill('▓', 'K', 'k', 0, 7, s.cols, 1)
    s.fill('▒', 'K', 'k', 0, 8, s.cols, 2)
    s.put(2, 1, ' SYSTEM CALL TABLE  x86-64 ', 'W', 'b')
    let k = 0
    const shaftC = GATES.map((g) => Math.round((g.x - X0) / ((X1 - X0) / s.cols)) - 3)
    // pack the table into the gaps between the shafts: wide columns where they fit,
    // the short names where they don't, so no entry is ever cut by a shaft
    {
      const gaps = []
      let a = 1
      for (const c0 of [...shaftC].sort((p, q) => p - q)) {
        gaps.push([a, c0 - 2])
        a = c0 + 7
      }
      gaps.push([a, s.cols - 2])
      const short = TABLE.filter((e) => e.length <= 7)
      let ks = 0
      for (const [g0, g1] of gaps) {
        let c = g0
        while (c <= g1) {
          const room = g1 - c + 1
          if (room < 6) break
          const w = room >= 18 ? 17 : room
          for (let r = 2; r <= 5; r++) {
            let e = TABLE[k % TABLE.length]
            if (w < 17) e = short[ks++ % short.length]
            else k++
            const [n, ...nm] = e.split(' ')
            const nn = n.padStart(w < 17 ? n.length : 3, ' ')
            s.put(c, r, nn, 'b', 'w')
            s.put(c + nn.length + 1, r, nm.join(' ').slice(0, w < 17 ? w - nn.length - 1 : 12), 'k', 'w')
          }
          c += w
        }
      }
    }
    for (const g of GATES) {
      const c0 = Math.round((g.x - X0) / ((X1 - X0) / s.cols)) - 3
      for (let r = 1; r < s.rows - 1; r++) {
        s.cell(c0, r, '║', 'W', 'c')
        s.cell(c0 + 5, r, '║', 'W', 'c')
        for (let c = c0 + 1; c < c0 + 5; c++) s.cell(c, r, '░', 'k', 'c')
      }
      s.put(c0 - 1, 0, '╦', 'k', 'w')
      s.put(c0 + 6, 0, '╦', 'k', 'w')
    }
    // the header, set in the gaps between shafts so no word is cut
    const segs = []
    let a = 0
    for (const c0 of shaftC) {
      segs.push([a, c0 - 2])
      a = c0 + 7
    }
    segs.push([a, s.cols - 1])
    const words = ['▲ ring 3 · user space', '', '▼ ring 0 · kernel', 'the only way down', 'is by number', '◄ ═ ►']
    segs.forEach(([x0, x1], i) => {
      const w = words[i]
      if (!w) return
      const x = i === 0 ? 30 : x0 + Math.floor((x1 - x0 + 1 - [...w].length) / 2)
      s.put(x, 1, w, 'k', 'w')
    })
  })
  G.quad([X0, 0, ZE], [X1, 0, ZE], [X1, HY, ZE], [X0, HY, ZE], CF, 1)

  // cut-section sides (ANSI gradient into the void)
  const section = (w, h, label, sub, fg, bg, grad = 5) =>
    scr(w, h, 0.6, 1.2, (s) => {
      s.fill(' ', fg, bg)
      for (let r = s.rows - grad; r < s.rows; r++) {
        const k = r - (s.rows - grad)
        const ch = ['▓', '▒', '░', '░', ' ', ' '][k] ?? ' '
        s.fill(ch, bg, 'k', 0, r, s.cols, 1)
      }
      s.frame(1, 1, s.cols - 2, Math.max(3, s.rows - grad - 1), 'double', fg, bg, label, bg, fg)
      if (sub) s.center(Math.floor((s.rows - grad) / 2), sub, fg, bg)
    })
  const sideH = section(ZE - ZB, HY - BOT, 'USER SPACE', 'ring 3 · one window per process', 'W', 'b', 8)
  const sideK = section(ZK - ZE, 0 - BOT, 'KERNEL', 'ring 0 · the console beneath', 'C', 'k', 4)
  const sideQ = section(ZQ - ZK, QY - BOT, 'HARDWARE', '', 'Y', 'y', 3)
  for (const [sx, a, b] of [[X0, 1, 0], [X1, 0, 1]]) {
    const L = (z0, z1, y0, y1, sc) => {
      const p = [[sx, y0, z0], [sx, y0, z1], [sx, y1, z1], [sx, y1, z0]]
      if (sx === X0) G.quad(p[0], p[1], p[2], p[3], sc)
      else G.quad([sx, y0, z1], [sx, y0, z0], [sx, y1, z0], [sx, y1, z1], sc)
    }
    L(ZB, ZE, BOT, HY, sideH)
    L(ZE, ZK, BOT, 0, sideK)
    L(ZK, ZQ, BOT, QY, sideQ)
    void a, b
  }
  // the kernel's front step and the quay wall
  const step = scr(X1 - X0, 3, 0.6, 1.0, (s) => {
    s.fill('▓', 'K', 'k')
    s.fill('─', 'c', 'k', 0, 0, s.cols, 1)
  })
  G.quad([X0, QY, ZK], [X1, QY, ZK], [X1, 0, ZK], [X0, 0, ZK], step)
  const wall = scr(X1 - X0, QY - BOT, 0.6, 1.2, (s) => {
    s.fill('▄', 'y', 'k')
    s.fill('▀', 'Y', 'y', 0, 0, s.cols, 1)
    s.fill('▒', 'y', 'k', 0, 2, s.cols, 1)
    s.fill('░', 'y', 'k', 0, 3, s.cols, 3)
  })
  G.quad([X0, BOT, ZQ], [X1, BOT, ZQ], [X1, QY, ZQ], [X0, QY, ZQ], wall)

  // ------------------------------------------------------- borders in 3D
  // user space fenced in a double line; posts are ║ pairs
  const W = S('W')
  const rail = (ax, az, bx, bz, y = HY) => {
    const t = 0.13
    for (const h of [0.62, 1.12]) G.box(Math.min(ax, bx) - t / 2, y + h, Math.min(az, bz) - t / 2, Math.max(ax, bx) + t / 2, y + h + t, Math.max(az, bz) + t / 2, { all: W, bottom: null })
    const len = Math.hypot(bx - ax, bz - az)
    const n = Math.max(1, Math.round(len / 2.4))
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n
      const z = az + ((bz - az) * i) / n
      const along = Math.abs(bx - ax) > Math.abs(bz - az)
      for (const o of [-0.12, 0.12]) {
        const px = along ? x + o : x
        const pz = along ? z : z + o
        G.box(px - 0.045, y, pz - 0.045, px + 0.045, y + 1.3, pz + 0.045, { all: W, bottom: null })
      }
    }
  }
  const RZ = ZE - 0.3
  let rx = X0 + 0.3
  for (const g of GATES) {
    rail(rx, RZ, g.x - 1.75, RZ)
    rx = g.x + 1.75
  }
  rail(rx, RZ, X1 - 0.3, RZ)
  rail(X0 + 0.3, RZ, X0 + 0.3, ZB + 0.3)
  rail(X1 - 0.3, RZ, X1 - 0.3, ZB + 0.3)
  rail(X0 + 0.3, ZB + 0.3, X1 - 0.3, ZB + 0.3)
  // the kernel's single-line border
  const C = S('c')
  G.box(X0 + 0.1, 0.5, ZK - 0.25, X1 - 0.1, 0.62, ZK - 0.13, { all: C, bottom: null })
  for (const sx of [X0 + 0.19, X1 - 0.19]) G.box(sx - 0.06, 0.5, ZE, sx + 0.06, 0.62, ZK - 0.13, { all: C, bottom: null })

  // ------------------------------------------------------------ buildings
  const winRow = (s, r, c0, c1, lit, seed, style = {}) => {
    for (let c = c0, i = 0; c + 3 <= c1; c += 5, i++) {
      const on = hh(seed * 31 + i * 7 + r) < lit
      const f = on ? style.lit || 'Y' : style.dark || 'b'
      s.put(c, r, on ? '███' : '▓▓▓', f, on ? 'y' : 'k')
      s.put(c, r + 1, on ? '▀▀▀' : '▓▓▓', f, on ? 'y' : 'k')
    }
  }
  const door = (s, c, r0, plate, pf = 'Y', pb = 'k') => {
    for (let r = r0; r < s.rows; r++) s.put(c, r, '█▓█', 'k', 'K')
    s.cell(c + 2, r0 + 1, '▪', 'Y', 'k')
    if (plate) s.center(r0 - 1, ` ${plate} `, pf, pb, c - 4, 11)
  }
  // a process: an extruded TUI window. spec: { x0, x1, zf, d, h, y, face(s), bg, side, roof, frame, ground }
  function block(o) {
    const { x0, x1, zf, d, h, y = HY, cell = [0.4, 0.8] } = o
    const F = scr(x1 - x0, h, cell[0], cell[1], o.face)
    const sideS = scr(d, h, cell[0], cell[1], (s) => {
      s.fill(o.side || '▓', o.bg, 'k')
      if (o.sideText) s.center(1, o.sideText, o.tfg || 'W', o.bg)
    })
    const top = scr(x1 - x0, d, 0.6, 1.2, (s) => {
      s.fill(o.roofCh || '▒', o.roof || o.bg, 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', o.frame || 'W', 'k')
    })
    G.box(x0, y, zf - d, x1, y + h, zf, { front: F, left: sideS, right: sideS, back: sideS, top, bottom: null })
    // a raised frame around the window face
    if (o.frame) {
      const f = S(o.frame)
      const t = 0.16
      G.box(x0 - t, y, zf - 0.1, x0, y + h + t, zf + 0.18, { all: f, bottom: null })
      G.box(x1, y, zf - 0.1, x1 + t, y + h + t, zf + 0.18, { all: f, bottom: null })
      G.box(x0, y + h, zf - 0.1, x1, y + h + t, zf + 0.18, { all: f, bottom: null })
    }
    if (o.ground) shadows.push([o.ground, x0, zf - d, x1, zf])
    return { F, x0, x1, y, h, zf, cw: (x1 - x0) / F.cols, ch: h / F.rows }
  }
  // world position of a facade cell
  const cellPos = (b, c, r, dz = 0.03) => [b.x0 + (c + 0.5) * b.cw, b.y + b.h - (r + 0.5) * b.ch, b.zf + dz]
  const cursorAt = (b, c, r, k = 1) => {
    const [x, y, z] = cellPos(b, c, r, 0.04)
    GB.quad([x - b.cw / 2, y - b.ch / 2, z], [x + b.cw / 2, y - b.ch / 2, z], [x + b.cw / 2, y - b.ch / 2 + b.ch * k, z], [x - b.cw / 2, y - b.ch / 2 + b.ch * k, z], S('W'), 1)
  }

  // gabbyd's place: the facade is its log
  const gab = block({
    x0: -30, x1: -12, zf: -36.5, d: 10, h: 13, bg: 'w', frame: 'W', roof: 'c', ground: GH, sideText: 'gabbyd',
    face: (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'w')
      s.put(2, 0, '[■]', 'W', 'w')
      s.center(0, ' gabbyd ─ PID 1312 ─ /var/log/gabbyd.log ', 'k', 'c')
      const log = [
        ['03:12:01 good morning, disk!', 'k'],
        ['03:12:01 tick 51830, all chatty', 'k'],
        ['03:12:02 wrote 4096 bytes to fd 3', 'b'],
        ['03:12:02 wrote 4096 bytes to fd 3', 'b'],
        ['03:12:03 did you hear about inode 7?', 'k'],
        ['03:12:03 wrote 4096 bytes to fd 3', 'b'],
        ['03:12:04 logrotate? never heard of it', 'k'],
        ['03:12:04 wrote 4096 bytes to fd 3', 'b'],
        ['03:12:05 still writing, still here', 'k'],
      ]
      log.forEach(([l, f], i) => s.put(2, 1 + i, l, f, 'w'))
      s.put(2, 10, '03:12:05 ENOSPC: No space left on device', 'W', 'R')
      s.cell(s.cols - 2, 1, '▲', 'k', 'c')
      for (let r = 2; r < 11; r++) s.cell(s.cols - 2, r, r === 9 || r === 10 ? '█' : '░', 'b', 'w')
      s.cell(s.cols - 2, 11, '▼', 'k', 'c')
      s.fill('─', 'K', 'w', 1, 11, s.cols - 2, 1)
      winRow(s, 12, 3, 17, 0.7, 2)
      winRow(s, 12, 27, 42, 0.7, 3)
      door(s, 21, 13, '1312')
      s.put(4, 14, '< tail -f >', 'k', 'c')
      s.put(29, 14, '<  chat  >', 'k', 'c')
    },
  })
  // the fd 3 port on gabbyd's face
  {
    const [x, y, z] = cellPos(gab, 5, 9, 0.2)
    G.box(x - 0.35, y - 0.35, z - 0.2, x + 0.35, y + 0.35, z + 0.1, { all: S('Y') })
  }
  // Dee's office: a black terminal
  const dee = block({
    x0: -6, x1: 8, zf: -36.5, d: 9, h: 9, bg: 'k', side: '▒', roof: 'K', frame: 'w', ground: GH, sideText: 'bash', tfg: 'w', cell: [0.32, 0.64],
    face: (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'w', 'k')
      s.center(0, ' bash ─ 2048 ─ dee@kernel-city ', 'k', 'w')
      const L = [
        ['$ df -h /', 'W'],
        ['Filesystem      Size  Used Avail Use%', 'K'],
        ['/dev/nvme0n1p2   31G   31G     0 100%', 'w'],
        ['$ du -shx /', 'W'],
        ['9.1G    /          ?!', 'w'],
        ['$ ls -l /proc/1312/fd | grep log', 'W'],
        ['l-wx 3 -> /var/log/gabbyd.log', 'w'],
        ['$ ', 'W'],
      ]
      L.forEach(([l, f], i) => s.put(1, 1 + i, l, f, 'k'))
      s.put(34, 3, '100%', 'R', 'k')
      s.put(31, 7, '(deleted)', 'R', 'k')
      door(s, 20, 10, '2048', 'k', 'w')
    },
  })
  cursorAt(dee, 3, 8)
  // "$" over the door, extruded
  G.voxText('$', -0.3, HY + 9.0, -38, 0.32, 0.5, S('W'))
  // the rest of the street
  const plain = (x0, x1, h, d, title, pid, bg, fg, frame, opts = {}) =>
    block({
      x0, x1, zf: -36.5, d, h, bg, frame, roof: opts.roof || frame, ground: GH, sideText: title, tfg: fg,
      face: (s) => {
        s.fill(opts.ch || ' ', opts.chf || fg, bg)
        s.frame(0, 0, s.cols, s.rows, opts.single ? 'single' : 'double', frame, bg)
        s.center(0, ` ${title} ─ ${pid} `, bg === 'k' ? 'k' : 'k', frame === 'W' ? 'w' : frame)
        for (let r = 2; r < s.rows - 4; r += 3) winRow(s, r, 2, s.cols - 2, opts.lit ?? 0.5, pid + r)
        if (opts.body) opts.body(s)
        door(s, Math.floor(s.cols / 2) - 1, s.rows - 3, String(pid), opts.pf || 'Y', opts.pb || 'k')
      },
    })
  plain(-62, -50, 10, 9, 'init', 1, 'W', 'k', 'w', { lit: 0.8, pf: 'W', pb: 'b' })
  plain(-47, -34, 11, 8, 'sshd', 880, 'c', 'k', 'W', { lit: 0.3 })
  plain(12, 22, 8, 8, 'cron', 611, 'y', 'Y', 'Y', { lit: 0.6, roof: 'Y' })
  plain(25, 37, 10, 9, 'top', 3021, 'k', 'G', 'g', {
    lit: 0, single: true, roof: 'g',
    body: (s) => {
      for (let r = 2; r < s.rows - 4; r++) {
        const n = Math.floor(hh(r * 3.1) * (s.cols - 8)) + 2
        s.put(2, r, String(r).padStart(2, ' ') + '[', 'w', 'k')
        s.fill((c) => (c - 5 < n ? '|' : ' '), r % 3 ? 'G' : 'Y', 'k', 5, r, s.cols - 7, 1)
        s.cell(s.cols - 2, r, ']', 'w', 'k')
      }
    },
  })
  plain(40, 51, 9, 8, 'httpd', 977, 'g', 'W', 'G', { lit: 0.6, roof: 'G' })
  plain(54, 62, 7, 7, 'agetty', 702, 'b', 'W', 'B', { lit: 0.4, roof: 'B' })
  // the skyline behind
  const tall = [
    [-62, -52, 26, 'b', 'B'], [-50, -40, 18, 'c', 'C'], [-38, -26, 22, 'k', 'g'], [-24, -14, 17, 'K', 'w'], [-10, 2, 24, 'b', 'W'],
    [4, 14, 19, 'y', 'Y'], [16, 28, 28, 'c', 'W'], [30, 40, 20, 'k', 'C'], [42, 52, 25, 'b', 'C'], [54, 62, 18, 'k', 'w'],
  ]
  tall.forEach(([x0, x1, h, bg, fr], i) =>
    block({
      x0, x1, zf: -51 - (i % 3) * 1.5, d: 10, h, bg, frame: fr, roof: fr,
      face: (s) => {
        s.fill(' ', fr, bg)
        s.frame(0, 0, s.cols, s.rows, i % 2 ? 'double' : 'single', fr, bg)
        const names = ['dbus 412', 'udevd 288', 'postfix 1520', 'cupsd 733', 'Xorg 1101', 'pulse 1990', 'ntpd 640', 'rsyslog 591', 'smbd 1204', 'dhcpcd 377']
        s.center(0, ` ${names[i]} `, bg === 'k' ? 'k' : 'k', fr === 'W' ? 'w' : fr)
        // windows as ANSI half-block rows: ▀ lit, ▄ dark, a cell of wall between
        const lit = fr === 'W' || fr === 'w' ? 'Y' : 'Y'
        for (let r = 2; r < s.rows - 1; r += 2)
          for (let c = 2; c < s.cols - 2; c++) {
            if (c % 3 === 1) continue
            const on = hh(i * 91 + r * 13 + Math.floor(c / 3) * 7) < 0.42
            s.cell(c, r, on ? '▀' : '▄', on ? lit : 'k', bg === 'k' ? 'K' : bg)
          }
      },
    }),
  )

  // ------------------------------------------------------- street furniture
  const lampAt = []
  for (const lx of [-56, -44, -30, -3, 14, 36, 56]) {
    const z = -25.6
    lampAt.push([lx, z])
    G.box(lx - 0.07, HY, z - 0.07, lx + 0.07, HY + 3.6, z + 0.07, { all: S('K') })
    G.box(lx - 0.07, HY + 3.5, z - 0.07, lx + 0.6, HY + 3.62, z + 0.07, { all: S('K') })
    G.box(lx + 0.25, HY + 3.15, z - 0.28, lx + 0.85, HY + 3.5, z + 0.28, { all: S('Y'), shade: { front: 1, left: 1, right: 1, back: 1, bottom: 1 } })
    pool(GH, lx + 0.55, z, 3.8, 'w')
  }
  // bench
  {
    const bx = -6
    const bz = -24.4
    const wood = S('y')
    G.box(bx - 1, HY + 0.42, bz - 0.25, bx + 1, HY + 0.5, bz + 0.25, { all: wood })
    G.box(bx - 1, HY + 0.6, bz - 0.3, bx + 1, HY + 0.95, bz - 0.24, { all: wood })
    for (const lx of [-0.85, 0.85]) G.box(bx + lx - 0.05, HY, bz - 0.25, bx + lx + 0.05, HY + 0.42, bz + 0.2, { all: S('K') })
  }
  // street sign
  {
    const sx = -30.5
    const sz = -26.8
    G.box(sx - 0.05, HY, sz - 0.05, sx + 0.05, HY + 2.9, sz + 0.05, { all: S('w') })
    const sign = scr(1.8, 0.4, 0.05, 0.1, (s) => {
      s.fill(' ', 'W', 'b')
      s.frame(0, 0, s.cols, s.rows, 'single', 'W', 'b')
      s.center(1, 'HEIGHTS RD', 'W', 'b')
      s.center(2, 'PID 1─3021', 'Y', 'b')
    })
    G.box(sx - 0.9, HY + 2.4, sz - 0.03, sx + 0.9, HY + 2.8, sz + 0.03, { front: sign, back: sign, all: S('b') })
    const sign2 = scr(1.6, 0.4, 0.05, 0.1, (s) => {
      s.fill(' ', 'k', 'c')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'c')
      s.center(1, 'LIBRARY LN', 'k', 'c')
      s.center(2, '▼ lifts', 'k', 'c')
    })
    G.at(sx, HY + 1.92, sz, Math.PI / 2).box(-0.8, 0, -0.03, 0.8, 0.4, 0.03, { front: sign2, back: sign2, all: S('c') }).reset()
  }

  // ---------------------------------------------------------------- gates
  const lifts = []
  // the cage grille: a lattice of ┼ on the cut-out atlas
  const CAGE = CA.alloc(12, 4)
  CAGE.fill('┼', 'C', null)
  for (const g of GATES) {
    const gx = g.x
    const z = RZ
    for (const sx of [-1.75, 1.75])
      for (const o of [-0.12, 0.12]) G.box(gx + sx + o - 0.05, HY, z - 0.05, gx + sx + o + 0.05, HY + 3.4, z + 0.05, { all: W })
    const sign = scr(3.9, 0.9, 0.15, 0.3, (s) => {
      s.fill(' ', 'k', 'c')
      const lbl = ` ${g.n} `
      const tot = lbl.length + 1 + g.name.length
      const c0 = Math.floor((s.cols - tot) / 2)
      s.put(c0, 1, lbl, 'Y', 'b')
      s.put(c0 + lbl.length + 1, 1, g.name, 'k', 'c')
      s.fill('▀', 'W', 'c', 0, 0, s.cols, 1)
      s.fill('▄', 'K', 'c', 0, 2, s.cols, 1)
    })
    G.box(gx - 1.95, HY + 3.4, z - 0.2, gx + 1.95, HY + 4.3, z + 0.2, { front: sign, back: sign, all: S('c') })
    // lift landing in the kernel
    const land = scr(3.9, 1.0, 0.26, 0.5, (s) => {
      s.fill(' ', 'k', 'c')
      const lbl = ` ${g.n} `
      const c0 = Math.floor((s.cols - lbl.length - g.name.length - 1) / 2)
      s.put(c0, 0, lbl, 'Y', 'b')
      s.put(c0 + lbl.length + 1, 0, g.name, 'k', 'c')
      s.center(1, '▼ ring 0', 'b', 'c')
    })
    G.box(gx - 1.95, 6.2, ZE, gx + 1.95, 7.2, ZE + 0.4, { front: land, all: S('c'), bottom: null })
    // the lift car: a cage with a block-cursor header carrying its number
    const cg = new Geo()
    const cc = new Geo()
    const head = scr(3.0, 0.5, 0.15, 0.25, (s) => {
      s.fill(' ', 'k', 'W')
      const lbl = ` #${g.n} `
      const c0 = Math.floor((s.cols - lbl.length - g.name.length) / 2)
      s.put(c0, 0, lbl, 'Y', 'b')
      s.put(c0 + lbl.length, 0, ` ${g.name}`, 'k', 'W')
      s.fill('▀', 'K', 'W', 0, 1, s.cols, 1)
    })
    const Wc = S('W')
    cg.box(-1.5, 2.3, -0.7, 1.5, 2.8, 0.7, { front: head, back: head, all: Wc, shade: { front: 1, back: 0.9 } })
    cg.box(-1.6, 2.8, -0.8, 1.6, 3.0, 0.8, { all: S('w') })
    cg.box(-1.5, 0, -0.7, 1.5, 0.14, 0.7, { all: S('w'), top: S('K') })
    for (const px of [-1.5, 1.42]) for (const pz of [-0.7, 0.62]) cg.box(px, 0, pz, px + 0.08, 2.3, pz + 0.08, { all: Wc })
    const yB = 0.14
    const yT = 2.3
    cc.quad([-1.5, yB, 0.7], [1.5, yB, 0.7], [1.5, yT, 0.7], [-1.5, yT, 0.7], CAGE, 1, [0, 0, 1, 1])
    cc.quad([1.5, yB, -0.7], [-1.5, yB, -0.7], [-1.5, yT, -0.7], [1.5, yT, -0.7], CAGE, 1, [0, 0, 1, 1])
    cc.quad([1.5, yB, 0.7], [1.5, yB, -0.7], [1.5, yT, -0.7], [1.5, yT, 0.7], CAGE, 0.85, [0, 0, 0.47, 1])
    cc.quad([-1.5, yB, -0.7], [-1.5, yB, 0.7], [-1.5, yT, 0.7], [-1.5, yT, -0.7], CAGE, 0.85, [0, 0, 0.47, 1])
    lifts.push({ g, geo: cg.build(), cage: cc.build() })
  }
  // ticket machine at the write gate, printing the ENOSPC ticket
  {
    const mx = -21.7
    const mz = -22.0
    const mr = 2.67
    const face = scr(0.9, 1.5, 0.075, 0.125, (s) => {
      s.fill(' ', 'k', 'c')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'c')
      s.center(1, 'TICKETS', 'k', 'c')
      s.center(3, ' 1 write ', 'Y', 'b')
      s.center(5, 'fd 3', 'k', 'c')
      s.fill('▓', 'K', 'k', 2, 7, s.cols - 4, 2)
      s.center(10, 'errno', 'b', 'c')
      s.fill('▄', 'k', 'c', 2, 11, s.cols - 4, 1)
    })
    G.at(mx, HY, mz, mr)
    G.box(-0.45, 0, -0.25, 0.45, 1.5, 0.25, { front: face, all: S('c') })
    G.box(-0.48, 1.5, -0.28, 0.48, 1.58, 0.28, { all: S('W'), top: S('K') })
    // the ticket stands up out of the top slot, leaning back a little
    const tk = scr(0.84, 0.48, 0.06, 0.12, (s) => {
      s.fill(' ', 'W', 'R')
      s.frame(0, 0, s.cols, s.rows, 'single', 'W', 'R')
      s.center(1, '-28 ENOSPC', 'W', 'R')
      s.center(2, 'write fd 3', 'k', 'R')
    })
    G.quad([-0.42, 1.58, 0.02], [0.42, 1.58, 0.02], [0.42, 2.06, -0.1], [-0.42, 2.06, -0.1], tk, 1)
    G.quad([0.42, 1.58, 0.0], [-0.42, 1.58, 0.0], [-0.42, 2.06, -0.12], [0.42, 2.06, -0.12], S('w'), 0.8)
    G.reset()
  }
  // the disk gauge: a df meter on a post
  {
    const gx = -15.3
    const gz = -24.0
    G.box(gx - 0.06, HY, gz - 0.06, gx + 0.06, HY + 1.45, gz + 0.06, { all: S('K') })
    const face = scr(1.2, 0.8, 0.0667, 0.1333, (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'w', 'k', 'df /', 'k', 'w')
      s.put(2, 1, '/dev/nvme0n1p2', 'W', 'k')
      s.put(2, 2, '█'.repeat(s.cols - 4), 'R', 'k')
      s.put(2, 3, '31G/31G', 'W', 'k')
      s.put(s.cols - 6, 3, '100%', 'R', 'k')
      s.put(2, 4, '0 B free', 'w', 'k')
    })
    G.at(gx, HY + 1.45, gz, -2.75).box(-0.6, 0, -0.08, 0.6, 0.8, 0.08, { front: face, back: face, all: S('w') }).reset()
  }
  // the signal box with the SIGHUP telegram pinned to its face
  {
    const px = -19.9
    const pz = -23.5
    const face = scr(1.0, 1.4, 0.0833, 0.1167, (s) => {
      s.fill(' ', 'k', 'Y')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'Y')
      s.center(1, 'SIGNALS', 'k', 'Y')
      s.center(2, '62 kill', 'k', 'Y')
      s.fill('▀', 'k', 'Y', 2, 3, s.cols - 4, 1)
      s.center(10, 'next pickup', 'y', 'Y')
      s.center(11, '51844', 'y', 'Y')
    })
    G.at(px, HY, pz, 2.82).box(-0.5, 0, -0.3, 0.5, 1.4, 0.3, { front: face, all: S('Y'), top: S('y') })
    G.box(-0.54, 1.4, -0.34, 0.54, 1.5, 0.34, { all: S('y') })
    const tg = scr(0.9, 0.66, 0.05625, 0.11, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'k', 'w', 'TELEGRAM', 'w', 'b')
      s.center(1, 'SIGHUP  sig 1', 'b', 'w')
      s.center(2, 'to: 1312 gabbyd', 'k', 'w')
      s.center(3, 'reopen your', 'k', 'w')
      s.center(4, 'log.  ─ 2048', 'k', 'w')
    })
    G.quad([-0.45, 0.36, 0.32], [0.45, 0.38, 0.32], [0.45, 1.04, 0.33], [-0.45, 1.02, 0.33], tg, 0.95)
    G.box(-0.03, 1.05, 0.32, 0.03, 1.11, 0.36, { all: S('R') })
    G.reset()
  }

  // ----------------------------------------------------------- the kernel
  const kblock = (o) => block({ ...o, y: 0, ground: GK })
  // VFS hall
  kblock({
    x0: -62, x1: -44, zf: -8, d: 8, h: 8, bg: 'k', frame: 'G', roof: 'g', side: '▒', sideText: 'VFS',
    face: (s) => {
      s.fill(' ', 'G', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k', 'VFS ─ path walk', 'k', 'G')
      s.put(2, 2, 'lookup "/var/log/gabbyd.log"', 'W', 'k')
      s.put(2, 3, '/ ─► var ─► log ─► ', 'G', 'k')
      s.put(21, 3, '???', 'R', 'k')
      s.put(2, 4, 'dentry cache  48211 names', 'g', 'k')
      s.put(2, 5, 'mount  /  ext4  nvme0n1p2', 'g', 'k')
      door(s, 20, 7, 'VFS', 'k', 'G')
    },
  })
  // the root monument: a giant '/' on a plinth, against a grey back plate
  {
    const pl = scr(8, 1, 0.2, 0.4, (s) => {
      s.fill('▓', 'K', 'k')
      s.center(1, ' / root of every path ', 'W', 'k')
    })
    G.box(-47.5, 0, -0.2, -39.5, 1, 3.6, { all: pl, top: S('K') })
    const plate = scr(7.6, 15.4, 0.4, 0.8, (s) => {
      s.fill('░', 'w', 'K')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'K', 'dentry /', 'k', 'W')
    })
    G.box(-47.3, 1, -0.1, -39.7, 16.4, 0.5, { front: plate, back: plate, all: S('K') })
    G.voxText('/', -47.1, 1, 2.2, 0.9, 1.4, S('W'))
  }
  // Task Hall + Signal Post under the kill lift
  kblock({
    x0: 28, x1: 42, zf: 6, d: 7, h: 7, bg: 'k', frame: 'g', roof: 'g', side: '▒', sideText: 'TASKS',
    face: (s) => {
      s.fill(' ', 'G', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'g', 'k', 'TASK HALL', 'k', 'g')
      const ps = ['  PID S CMD', '    1 S init', '  611 S cron', ' 1312 S gabbyd', ' 2048 R bash', ' 3021 S top']
      ps.forEach((l, i) => s.put(2, 1 + i, l, i === 0 ? 'W' : i === 3 ? 'Y' : 'G', 'k'))
      door(s, 24, 6, null)
    },
  })
  kblock({
    x0: 44, x1: 58, zf: -7, d: 7, h: 7, bg: 'y', frame: 'Y', roof: 'Y', side: '▓', sideText: 'POST',
    face: (s) => {
      s.fill(' ', 'Y', 'y')
      s.frame(0, 0, s.cols, s.rows, 'double', 'Y', 'y', 'SIGNAL POST', 'k', 'Y')
      for (let r = 2; r < 5; r++) for (let c = 2; c < s.cols - 2; c += 4) s.put(c, r, '[▪]', 'Y', 'y')
      s.put(14, 3, '[■]', 'W', 'b')
      s.put(2, 5, 'pid 1312: SIGHUP pending', 'W', 'y')
      door(s, 16, 6, null)
    },
  })
  // Clock Tower (scheduler) with the ring-buffer printer at its foot
  const TX = 12
  const TZ = -9.5
  const tower = scr(5, 22, 0.4, 0.8, (s) => {
    s.fill((c, r) => ((r + (c >> 1)) % 2 ? '▀' : '▄'), 'g', 'k')
    s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k')
    ;[...'SCHEDULER'].forEach((ch, i) => s.cell(Math.floor(s.cols / 2), 9 + i, ch, 'G', 'k'))
  })
  G.box(TX - 2.5, 0, TZ - 2.5, TX + 2.5, 22, TZ + 2.5, { all: tower, top: S('g'), bottom: null })
  G.box(TX - 2.9, 22, TZ - 2.9, TX + 2.9, 22.6, TZ + 2.9, { all: S('G') })
  G.box(TX - 1.8, 22.6, TZ - 1.8, TX + 1.8, 24.0, TZ + 1.8, { all: S('g') })
  G.box(TX - 0.9, 24.0, TZ - 0.9, TX + 0.9, 25.2, TZ + 0.9, { all: S('G') })
  GB.cbox(TX, 25.2, TZ, 0.6, 1.1, 0.6, { all: S('W') })
  const dial = scr(4.4, 4.4, 0.2, 0.4, (s) => {
    s.fill(' ', 'W', 'b')
    s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'b')
    const cx = (s.cols - 1) / 2
    const cy = (s.rows - 1) / 2
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      s.cell(Math.round(cx + Math.sin(a) * 8), Math.round(cy - Math.cos(a) * 4), i % 3 ? '·' : '■', i % 3 ? 'C' : 'W', 'b')
    }
    s.put(Math.round(cx) - 2, Math.round(cy) + 2, 'HZ', 'C', 'b')
  })
  const DY = 17.5
  const DZ = TZ + 2.5
  G.box(TX - 2.2, DY - 2.2, DZ, TX + 2.2, DY + 2.2, DZ + 0.2, { front: dial, all: S('W') })
  const hands = new Geo()
  hands.box(-0.09, -0.1, 0, 0.09, 1.7, 0.08, { all: S('W') })
  const hand2 = new Geo()
  hand2.box(-0.12, -0.1, 0, 0.12, 1.1, 0.1, { all: S('Y') })
  // the ring-buffer printer, by Pip's kiosk on VFS Plaza
  const PX = -50.5
  const PZ = 19
  {
    const TX = PX
    const face = scr(3.2, 1.6, 0.1333, 0.2667, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'k', 'w', 'RING BUFFER', 'W', 'k')
      s.center(2, 'printk ─► dmesg', 'k', 'w')
      s.put(3, 4, '▪', 'G', 'k')
      s.put(5, 4, 'online  head 51843', 'b', 'w')
    })
    G.box(TX - 1.6, 0, PZ - 0.7, TX + 1.6, 1.6, PZ + 0.5, { front: face, all: S('w'), top: S('K') })
    G.box(TX - 1.3, 1.6, PZ - 0.5, TX + 1.3, 1.75, PZ + 0.1, { all: S('K'), top: S('k') })
    GB.box(TX + 1.1, 1.6, PZ + 0.2, TX + 1.35, 1.65, PZ + 0.4, { all: S('G') })
    const TAPE = [
      '[51838.017733] gabbyd[1312]: write(3) ok',
      '[51839.204118] logrotate: unlink gabbyd.log',
      '[51839.204131] VFS: inode 131079 kept',
      '[51840.426295] gabbyd: write(3) = -28 ENOSPC',
      '[51840.426301] nvme0n1p2: 31G used, 0 free',
      '[51841.000004] inode 131079: links 0, fd 3',
      '[51842.118220] bash[2048]: readlink fd/3',
      '[51843.900311] SIGHUP queued for pid 1312',
    ]
    const tape = scr(2.4, 6.6, 0.05, 0.1, (s) => {
      s.fill(' ', 'k', 'W')
      for (let r = 0; r < s.rows; r++) {
        const l = TAPE[(((TAPE.length - 1 - r) % TAPE.length) + TAPE.length) % TAPE.length]
        const err = l.includes('ENOSPC') || l.includes('links 0')
        s.put(1, r, l.slice(0, s.cols - 1), err ? 'R' : 'k', 'W')
      }
    })
    // out of the slot, down the front and across the floor
    const zf = PZ + 0.52
    const sp = 0.6 / 6.6
    G.quad([TX - 1.2, 0.02, zf], [TX + 1.2, 0.02, zf], [TX + 1.2, 1.3, zf], [TX - 1.2, 1.3, zf], tape, 1, [0, 1 - sp * 2.2, 1, 1])
    const n = 12
    for (let i = 0; i < n; i++) {
      const a = i / n
      const b = (i + 1) / n
      const z0 = zf + a * 5.0
      const z1 = zf + b * 5.0
      const y0 = 0.02 + Math.max(0, Math.sin(a * Math.PI * 2.0)) * 0.12
      const y1 = 0.02 + Math.max(0, Math.sin(b * Math.PI * 2.0)) * 0.12
      const x0 = Math.sin(a * 2.4) * 0.4
      const x1 = Math.sin(b * 2.4) * 0.4
      const v0 = 1 - sp * 2.2 - a * (1 - sp * 2.2)
      const v1 = 1 - sp * 2.2 - b * (1 - sp * 2.2)
      G.quad([TX - 1.2 + x1, y1, z1], [TX + 1.2 + x1, y1, z1], [TX + 1.2 + x0, y0, z0], [TX - 1.2 + x0, y0, z0], tape, 1, [0, v1, 1, v0])
    }
  }
  // /proc kiosk: Pip's pigeonholes
  const KX = -38.5
  const KZ = 17
  {
    const pids = [1, 2, 288, 377, 412, 591, 611, 640, 702, 733, 880, 977, 1101, 1204, 1312, 1520, 1990, 2048, 3021, 4410]
    // a grid of pigeonholes, one per PID: a dark slot over a label, ruled in single lines
    const wallS = scr(6, 3.2, 6 / 41, 3.2 / 13, (s) => {
      s.fill(' ', 'w', 'w')
      for (let j = 0; j <= 4; j++) s.fill('─', 'K', 'w', 0, j * 3, s.cols, 1)
      for (let i = 0; i <= 5; i++)
        for (let r = 0; r < 13; r++) s.cell(i * 8, r, r % 3 === 0 ? (r === 0 ? (i === 0 ? '┌' : i === 5 ? '┐' : '┬') : r === 12 ? (i === 0 ? '└' : i === 5 ? '┘' : '┴') : i === 0 ? '├' : i === 5 ? '┤' : '┼') : '│', 'K', 'w')
      for (let i = 0; i < pids.length; i++) {
        const c = 1 + (i % 5) * 8
        const r = 1 + Math.floor(i / 5) * 3
        const hot = pids[i] === 1312
        s.fill('▄', hot ? 'W' : 'K', 'k', c, r, 7, 1)
        s.fill(' ', 'k', hot ? 'C' : 'w', c, r + 1, 7, 1)
        s.center(r + 1, String(pids[i]), hot ? 'k' : 'k', hot ? 'C' : 'w', c, 7)
      }
    })
    G.box(KX - 3, 0, KZ - 1, KX + 3, 3.2, KZ, { front: wallS, all: S('w'), top: S('W') })
    const sign = scr(6.4, 0.8, 0.2, 0.4, (s) => {
      s.fill('▀', 'Y', 'b')
      s.center(1, ' /proc ─ printed as you ask ', 'k', 'Y')
    })
    G.box(KX - 3.2, 3.2, KZ - 1.1, KX + 3.2, 4.0, KZ + 0.3, { front: sign, all: S('b'), top: S('Y') })
    // counter, and the 1312 slip on it
    const counter = scr(6, 1.0, 0.15, 0.3, (s) => {
      s.fill('▒', 'b', 'k')
      s.fill('▀', 'W', 'k', 0, 0, s.cols, 1)
      s.center(2, ' cat /proc/<pid>/fd ', 'W', 'b')
    })
    G.box(KX - 3, 0, KZ + 0.6, KX + 3, 1.0, KZ + 1.4, { front: counter, all: S('b'), top: S('w') })
    const slip = scr(1.26, 0.42, 0.03, 0.06, (s) => {
      s.fill(' ', 'k', 'w')
      s.put(1, 0, '/proc/1312/fd', 'b', 'w')
      s.put(1, 2, 'lr-x 0 -> /dev/null', 'k', 'w')
      s.put(1, 3, 'l-wx 1 -> /dev/null', 'k', 'w')
      s.put(1, 4, 'l-wx 2 -> /dev/null', 'k', 'w')
      s.put(1, 5, 'l-wx 3 -> /var/log/gabbyd.log', 'k', 'w')
      s.put(31, 5, '(deleted)', 'R', 'w')
    })
    G.at(KX + 1.0, 1.012, KZ + 1.0, -0.15).quad([-0.63, 0, 0.21], [0.63, 0, 0.21], [0.63, 0, -0.21], [-0.63, 0, -0.21], slip, 1).reset()
    GB.box(KX + 2.1, 1.0, KZ + 0.9, KX + 2.3, 1.06, KZ + 1.0, { all: S('W') })
  }

  // ------------------------------------------------------------ Inode Yard
  const ROOF = ['c', 'g', 'y', 'b', 'w']
  const DEL = { x: -15, z: 12 }
  let ino = 131072
  const ROOFS = {}
  const roofS = (c) =>
    (ROOFS[c] ||= scr(4.0, 0.45, 0.25, 0.45, (s) => {
      s.fill('▄', c, c.toUpperCase())
      s.fill('▒', 'k', c, 0, 0, s.cols, 0)
    }))
  const house = (x, z, k) => {
    const w = 3.6
    const h = 3.0
    const d = 3.4
    const id = ino++
    const links = (k % 4) + 1 === 4 ? 2 : 1
    const front = scr(w, h, 0.15, 0.3, (s) => {
      s.fill(' ', 'k', 'w')
      s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
      s.center(1, ` ino ${id} `, 'k', 'C')
      s.center(2, `links ${links}  ${(hh(k) * 90 + 4).toFixed(0)}K`, 'b', 'w')
      for (let r = 4; r < 7; r++) {
        s.put(2, r, '▒▒▒▒', 'C', 'b')
        s.put(s.cols - 6, r, '▒▒▒▒', 'C', 'b')
      }
      for (let r = 5; r < s.rows; r++) s.put(10, r, '████', ROOF[k % 5], 'k')
      s.cell(12, 7, '▪', 'Y', ROOF[k % 5])
    })
    // the siding is the file itself: ls -li over a hexdump
    const side = scr(d, h, 0.15, 0.3, (s) => {
      s.fill(' ', 'K', 'w')
      s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
      s.put(1, 1, `${id} -rw-r-----`, 'b', 'w')
      for (let r = 2; r < s.rows; r++) {
        const off = ((r - 2) * 16).toString(16).padStart(4, '0')
        const hx = [0, 1, 2, 3].map((j) => Math.floor(hh(id + r * 4 + j) * 65535).toString(16).padStart(4, '0')).join(' ')
        s.put(1, r, `${off} ${hx}`, r % 2 ? 'K' : 'k', 'w')
      }
      s.fill('▄', 'K', 'w', 0, s.rows - 1, s.cols, 1)
    })
    G.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, { front: front, all: side, top: null, bottom: null })
    // a stepped roof: the house glyph ⌂, each step shaded the ANSI way
    const rcol = ROOF[k % 5]
    const rs = roofS(rcol)
    const rh = 0.45
    for (let i = 0; i < 4; i++) {
      const ww = w + 0.4 - i * 1.15
      if (ww <= 0.2) break
      G.box(x - ww / 2, h + i * rh, z - d / 2 - 0.2, x + ww / 2, h + (i + 1) * rh, z + d / 2 + 0.2, { all: rs, top: S(rcol.toUpperCase()), bottom: S('k') })
    }
    shadows.push([GK, x - w / 2, z - d / 2, x + w / 2, z + d / 2])
  }
  {
    let k = 0
    for (const z of [3.5, 12, 20.5])
      for (const x of [-30, -22.5, -15, -7.5, 0]) {
        if (x === DEL.x && z === DEL.z) {
          ino++
          continue
        }
        if (x === DEL.x && z === 20.5) continue // the yard keeps a clear lane to the ghost
        if (x === DEL.x && z === 3.5) {
          // a vacant plot behind it: a freed inode, only its outline left on the floor
          GK.frame(GK.wx(x - 1.8), GK.wz(z - 1.7), 6, 3, 'single', 'K', 'k')
          GK.textAt(x - 1.2, z, `${ino++} free`, 'K', 'k')
          continue
        }
        house(x, z, k++)
      }
  }
  // the ghost: inode 131079, links 0, still standing because fd 3 holds it
  const ghost = new Geo()
  {
    const { x, z } = DEL
    const w = 3.6
    const h = 3.0
    const d = 3.4
    const dither = scr(w, h, 0.15, 0.3, (s) => {
      s.fill('▒', 'r', null)
      s.frame(0, 0, s.cols, s.rows, 'single', 'R', null)
    }, CA)
    for (const [a, b, c, e] of [
      [[x - w / 2, 0, z + d / 2], [x + w / 2, 0, z + d / 2], [x + w / 2, h, z + d / 2], [x - w / 2, h, z + d / 2]],
      [[x + w / 2, 0, z - d / 2], [x - w / 2, 0, z - d / 2], [x - w / 2, h, z - d / 2], [x + w / 2, h, z - d / 2]],
      [[x + w / 2, 0, z + d / 2], [x + w / 2, 0, z - d / 2], [x + w / 2, h, z - d / 2], [x + w / 2, h, z + d / 2]],
      [[x - w / 2, 0, z - d / 2], [x - w / 2, 0, z + d / 2], [x - w / 2, h, z + d / 2], [x - w / 2, h, z - d / 2]],
    ])
      GC.quad(a, b, c, e, dither, 1)
    // the roof as an outline of steps
    const R = S('R')
    const e = 0.07
    for (const [x0, y0, x1, y1] of [[-w / 2, 0, -w / 2 + e, h], [w / 2 - e, 0, w / 2, h], [-w / 2, h - e, w / 2, h]])
      for (const zz of [z + d / 2, z - d / 2]) ghost.box(x + x0, y0, zz - e, x + x1, y1, zz + e, { all: R })
    for (const xx of [-w / 2, w / 2]) for (const yy of [0, h]) ghost.box(x + xx - e, yy - (yy ? e : 0), z - d / 2, x + xx + e, yy + (yy ? 0 : e), z + d / 2, { all: R })
    for (let i = 0; i < 4; i++) {
      const ww = w + 0.4 - i * 1.15
      if (ww <= 0.2) break
      for (const zz of [z + d / 2 + 0.2, z - d / 2 - 0.2]) {
        ghost.box(x - ww / 2, h + i * 0.45, zz - e, x + ww / 2, h + i * 0.45 + e, zz + e, { all: R })
        ghost.box(x - ww / 2, h + i * 0.45, zz - e, x - ww / 2 + e, h + (i + 1) * 0.45, zz + e, { all: R })
        ghost.box(x + ww / 2 - e, h + i * 0.45, zz - e, x + ww / 2, h + (i + 1) * 0.45, zz + e, { all: R })
      }
    }
    // inside: the 22G of data that cannot be freed
    const crate = scr(1.0, 1.0, 0.1, 0.2, (s) => {
      s.fill('▒', 'r', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'R', 'k')
      s.center(2, '22G', 'R', 'k')
    })
    for (const [cx, cy, cz] of [[-0.7, 0, -0.5], [0.4, 0, -0.6], [-0.2, 0, 0.5], [0.8, 0, 0.6], [-0.1, 1, -0.4], [0.5, 1, 0.3]])
      ghost.box(x + cx - 0.5, cy, z + cz - 0.5, x + cx + 0.5, cy + 1, z + cz + 0.5, { all: crate })
    // the plaque on a stake in front
    const plaque = scr(2.6, 0.9, 0.1, 0.2, (s) => {
      s.fill(' ', 'W', 'r')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'r')
      s.center(1, `ino ${INO_DEL}`, 'W', 'r')
      s.center(2, 'links 0  (deleted)', 'Y', 'r')
      s.center(3, 'held open: fd 3', 'W', 'r')
    })
    G.box(x - 0.05, 0, z + d / 2 + 1.2, x + 0.05, 1.3, z + d / 2 + 1.3, { all: S('r') })
    G.box(x - 1.3, 1.3, z + d / 2 + 1.2, x + 1.3, 2.2, z + d / 2 + 1.32, { front: plaque, back: plaque, all: S('r') })
    // a floating sign over the roof: links 0
    const l0 = scr(3.2, 0.8, 0.2, 0.4, (s) => {
      s.fill(' ', 'R', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'R', 'k')
      s.center(1, 'links: 0', 'R', 'k')
    })
    G.box(x - 1.6, h + 2.4, z - 0.06, x + 1.6, h + 3.2, z + 0.06, { front: l0, back: l0, all: S('r') })
    G.box(x - 0.04, h + 1.8, z - 0.04, x + 0.04, h + 2.4, z + 0.04, { all: S('r') })

    // a red halo on the floor
    GK.rect(x - 4, z - 4, x + 4, z + 4, (c, r) => {
      const dd = Math.max(Math.abs(GK.cx(c) - x) / 4, Math.abs(GK.cz(r) - z) / 4)
      if (dd > 0.62) GK.cell(c, r, dd > 0.86 ? '░' : '▒', 'r', 'k')
    })
  }

  // the block layer: a queue of bios on a track toward the dock
  {
    GK.rect(-62, 25.4, -19, 27.0, (c, r) => GK.cell(c, r, '═', 'y', 'k'))
    GK.textAt(-61, 24.0, ' BLOCK QUEUE · mq-deadline ─► nvme0 ', 'k', 'y')
    for (let i = 0; i < 9; i++) {
      const bx = -21.5 - i * 2.4
      const w = i < 6
      const bf = scr(1.6, 1.2, 0.1, 0.2, (s) => {
        s.fill(' ', 'k', w ? 'c' : 'w')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', w ? 'c' : 'w')
        s.center(2, w ? 'bio W' : 'bio R', 'k', w ? 'c' : 'w')
        s.center(3, `#${812 + i}`, 'b', w ? 'c' : 'w')
      })
      G.box(bx - 0.8, 0, 25.6, bx + 0.8, 1.2, 26.8, { all: bf, top: S('K') })
    }
  }
  // the page cache: racks of numbered pages, dirty ones tagged
  {
    const x0 = 17.5
    const x1 = 24.5
    const z0 = -16
    const z1 = -10.5
    for (const x of [x0, x1]) for (const z of [z0, z1]) G.box(x - 0.1, 0, z - 0.1, x + 0.1, 6.4, z + 0.1, { all: S('w') })
    let k = 0
    for (let lv = 0; lv < 3; lv++) {
      G.box(x0, lv * 2.1, z0, x1, lv * 2.1 + 0.15, z1, { all: S('K'), top: S('w') })
      for (let i = 0; i < 4; i++) {
        const dirty = hh(k * 2.7 + 1) < 0.35
        const pg = (0x7f3a0 + k * 0x13).toString(16)
        k++
        const cf = scr(1.5, 1.5, 0.1, 0.2, (s) => {
          s.fill('▒', dirty ? 'y' : 'b', 'k')
          s.frame(0, 0, s.cols, s.rows, 'single', dirty ? 'Y' : 'B', 'k')
          s.center(2, 'page', dirty ? 'Y' : 'C', 'k')
          s.center(3, pg, 'W', 'k')
          if (dirty) s.center(5, 'dirty', 'k', 'Y')
        })
        const cx = x0 + 0.95 + i * 1.7
        G.box(cx - 0.75, lv * 2.1 + 0.15, z1 - 2.0, cx + 0.75, lv * 2.1 + 1.65, z1 - 0.3, { all: cf, top: S('K') })
      }
    }
    const sign = scr(7.4, 0.8, 0.2, 0.4, (s) => {
      s.fill(' ', 'k', 'B')
      s.center(1, 'PAGE CACHE', 'W', 'b')
    })
    G.box(x0 - 0.2, 6.4, z1 - 0.2, x1 + 0.2, 7.2, z1 + 0.05, { front: sign, all: S('b') })
  }
  // page frames: the allotments, painted on the floor east of the yard
  {
    GK.frame(GK.wx(15), GK.wz(8.6), 78, 15, 'single', 'b', 'k', 'PAGE FRAMES · buddy allocator', 'k', 'B')
    let k = 0
    for (let r = GK.wz(8.6) + 2; r < GK.wz(8.6) + 14; r += 2)
      for (let c = GK.wx(15) + 2; c < GK.wx(15) + 74; c += 6) {
        const v = hh(k++ * 1.37)
        const [f, b, lab] = v < 0.45 ? ['b', 'k', 'used'] : v < 0.7 ? ['g', 'k', 'free'] : v < 0.85 ? ['y', 'k', 'dirt'] : ['c', 'k', 'slab']
        GK.fill('▓', f, b, c, r, 5, 1)
        GK.put(c, r, lab, 'W', f)
      }
  }
  // the dock crane over nvme0
  {
    const cx = -25.5
    const mast = scr(1.2, 15, 0.2, 0.4, (s) => {
      s.fill((c, r) => ((r + c) % 2 ? '╲' : '╱'), 'Y', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'Y', 'k')
    })
    G.box(cx - 0.6, QY, 35.6, cx + 0.6, QY + 15, 36.8, { all: mast, top: S('Y') })
    const boom = scr(19, 1.2, 0.3, 0.6, (s) => {
      s.fill('▄', 'Y', 'y')
      s.put(2, 1, ' blk-mq CRANE ═ queue 3 ═► nvme0 ', 'k', 'Y')
    })
    G.at(cx, QY + 15, 0, Math.PI / 2).box(-52, 0, -0.6, -33, 1.2, 0.6, { all: boom }).reset()
    G.box(cx - 0.04, QY + 9.6, 49.9, cx + 0.04, QY + 15, 50.1, { all: S('K') })
    const hang = scr(3.2, 2.4, 0.2, 0.4, (s) => {
      s.fill('║', 'k', 'c')
      s.fill(' ', 'W', 'c', 1, 1, s.cols - 2, 3)
      s.center(2, 'bio #811', 'k', 'c')
    })
    G.box(cx - 1.6, QY + 7.2, 48.5, cx + 1.6, QY + 9.6, 51.5, { all: hang, top: S('c') })
  }

  // -------------------------------------------------------------- harbour
  // nvme0: a hull of block glyphs carrying LBA containers
  {
    const x0 = -46
    const x1 = -14
    const z0 = 45
    const z1 = 54
    const hull = scr(x1 - x0, 4.5, 1.0, 1.5, (s) => {
      s.fill('▓', 'K', 'k')
      s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
      s.put(2, 1, ' nvme0n1 ══ 31G/31G ══ ', 'W', 'k')
      s.put(25, 1, '100%', 'W', 'R')
      for (let c = 2; c < s.cols - 2; c += 3) s.cell(c, 2, 'o', 'C', 'k')
    })
    const hside = scr(z1 - z0, 4.5, 0.4, 0.8, (s) => s.fill('▓', 'K', 'k'))
    G.box(x0, SY - 1, z0, x1, SY + 3.5, z1, { front: hull, back: hull, left: hside, right: hside, top: S('y'), bottom: null })
    // stepped bow
    for (let i = 0; i < 3; i++) G.box(x1 + i * 1.2, SY - 1 + i * 1.0, z0 + 1 + i, x1 + (i + 1) * 1.2, SY + 3.5, z1 - 1 - i, { all: hside, top: S('y') })
    // containers
    const CC = ['c', 'g', 'b', 'w', 'y', 'c', 'b', 'g']
    let k = 0
    for (let lx = x0 + 9; lx < x1 - 2; lx += 3.4)
      for (const zz of [z0 + 1.3, z0 + 4.6])
        for (let lv = 0; lv < (hh(lx + zz) > 0.4 ? 2 : 1); lv++) {
          const col = CC[k++ % CC.length]
          const lba = (k * 262144).toString(16)
          const cf = scr(3.2, 2.4, 0.2, 0.4, (s) => {
            s.fill('║', 'k', col)
            s.fill(' ', 'W', col, 1, 1, s.cols - 2, 3)
            s.center(2, `LBA ${lba}`, 'W', col)
          })
          const y = SY + 3.5 + lv * 2.5
          G.box(lx, y, zz, lx + 3.2, y + 2.4, zz + 3.1, { all: cf, top: S(col) })
        }
    // bridge, mast and the gauge
    const br = scr(7, 4, 0.4, 0.8, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'w', 'nvme0n1')
      for (let c = 2; c < s.cols - 2; c += 4) s.put(c, 2, '▓▓', 'b', 'w')
    })
    G.box(x0 + 0.5, SY + 3.5, z0 + 1, x0 + 7.5, SY + 7.5, z1 - 1, { all: br, top: S('W') })
    G.box(x0 + 3.9, SY + 7.5, z0 + 4.4, x0 + 4.1, SY + 13.5, z0 + 4.6, { all: S('w') })
    const gauge = scr(12, 2.8, 0.25, 0.56, (s) => {
      s.fill(' ', 'W', 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'k', 'nvme0n1p2  used', 'k', 'W')
      s.put(2, 2, '█'.repeat(s.cols - 13), 'R', 'k')
      s.put(s.cols - 10, 2, '100%  31G', 'R', 'k')
      s.put(2, 3, 'df: 31G   du: 9.1G   gap: 22G', 'w', 'k')
    })
    G.box(x0 - 2, SY + 11, z0 + 4.3, x0 + 10, SY + 13.8, z0 + 4.7, { front: gauge, back: gauge, all: S('W') })
  }
  // eth0: a tug with a string of packets
  {
    const x0 = 6
    const x1 = 18
    const z0 = 50
    const z1 = 55
    const hull = scr(x1 - x0, 2.4, 0.4, 0.8, (s) => {
      s.fill('▓', 'b', 'k')
      s.fill('▀', 'W', 'b', 0, 0, s.cols, 1)
      s.put(3, 1, ' eth0 ', 'k', 'C')
      s.put(11, 1, 'NIC  1000Mb/s', 'C', 'b')
    })
    G.box(x0, SY - 0.6, z0, x1, SY + 1.8, z1, { all: hull, top: S('w'), bottom: null })
    const cab = scr(4, 2.4, 0.4, 0.8, (s) => {
      s.fill(' ', 'k', 'C')
      s.put(1, 1, '▓▓ ▓▓ ▓▓', 'b', 'C')
    })
    G.box(x0 + 6, SY + 1.8, z0 + 1, x0 + 10, SY + 4.2, z1 - 1, { all: cab, top: S('W') })
    for (let i = 0; i < 6; i++) {
      const px = x0 - 2 - i * 2.2
      const pk = scr(1.2, 0.8, 0.15, 0.3, (s) => {
        s.fill(' ', 'k', 'C')
        s.center(1, `pkt${i}`, 'k', 'C')
      })
      G.box(px - 0.6, SY + 0.05 + Math.sin(i) * 0.1, 52.5 - 0.5 - i * 0.9, px + 0.6, SY + 0.85, 52.5 + 0.5 - i * 0.9, { all: pk })
    }
  }
  // IRQ bell tower on the quay
  {
    const bx = 2
    const bz = 35
    const bt = scr(2, 6, 0.2, 0.4, (s) => {
      s.fill('▒', 'Y', 'y')
      s.frame(0, 0, s.cols, s.rows, 'single', 'Y', 'y')
      s.center(3, 'IRQ', 'k', 'Y')
      s.center(4, '14', 'k', 'Y')
    })
    G.box(bx - 1, QY, bz - 1, bx + 1, QY + 6, bz + 1, { all: bt, top: S('Y') })
    G.voxText('∩', bx - 0.8, QY + 6, bz + 0.3, 0.2, 0.6, S('Y'))
  }
  // the boot lighthouse
  const LH = { x: -54, z: 56 }
  {
    const rock = scr(10, 3, 0.6, 1.2, (s) => s.fill((c, r) => ['▓', '▒', '█'][(c + r * 2) % 3], 'K', 'k'))
    G.box(LH.x - 5, SY - 1, LH.z - 4, LH.x + 5, SY + 2, LH.z + 4, { all: rock, top: S('K') })
    const tw = scr(3.2, 16, 0.2, 0.4, (s) => {
      for (let r = 0; r < s.rows; r++) s.fill(Math.floor(r / 5) % 2 ? '▓' : '█', Math.floor(r / 5) % 2 ? 'b' : 'W', 'k', 0, r, s.cols, 1)
      s.center(20, ' BOOT ', 'k', 'W')
    })
    G.box(LH.x - 1.6, SY + 2, LH.z - 1.6, LH.x + 1.6, SY + 18, LH.z + 1.6, { all: tw })
    G.box(LH.x - 2.2, SY + 18, LH.z - 2.2, LH.x + 2.2, SY + 18.4, LH.z + 2.2, { all: S('W') })
    G.box(LH.x - 1.4, SY + 21.2, LH.z - 1.4, LH.x + 1.4, SY + 21.8, LH.z + 1.4, { all: S('K') })
    GB.box(LH.x - 0.9, SY + 18.4, LH.z - 0.9, LH.x + 0.9, SY + 21.2, LH.z + 0.9, { all: S('Y') })
  }
  // quay furniture: bollards and crates
  for (let i = 0; i < 9; i++) {
    const bx = -58 + i * 14
    G.box(bx - 0.3, QY, ZQ - 1.6, bx + 0.3, QY + 0.7, ZQ - 1.0, { all: S('K'), top: S('w') })
  }

  // gabbyd's chatter rising off the roof, line by line
  const PUFFS = ['hi!', 'tick', 'ok!', '4096', 'la la', 'still', 'here!']
  const puffGeos = PUFFS.map((w, i) => {
    const pg = new Geo()
    const ps = scr(0.3 * (w.length + 2), 0.6, 0.3, 0.6, (s) => {
      s.fill(' ', 'k', 'W')
      s.put(1, 0, w, 'b', 'W')
    })
    const pw = 0.3 * (w.length + 2)
    pg.box(-pw / 2, -0.3, -0.05, pw / 2, 0.3, 0.05, { front: ps, back: ps, all: S('W') })
    return pg.build()
  })
  const puffAt = (t) =>
    puffs.forEach((m, i) => {
      const f = (t * 0.22 + i / puffs.length) % 1
      m.position.set(-22 + Math.sin(f * 5 + i) * 1.2 + (i % 3) * 1.4 - 1.4, HY + 13.6 + f * 9, -40 + Math.cos(i * 2.1) * 1.5)
      m.rotation.y = Math.sin(f * 3 + i) * 0.4
      m.scale.setScalar(0.6 + f * 0.7)
      m.visible = f < 0.92
    })
  // a chimney: a stack of '▓' with a cursor slot
  G.box(-23, HY + 13, -42, -21, HY + 14.2, -40, { all: S('K'), top: S('k') })

  // --------------------------------------------- building shadows (TUI style)
  for (const [s, x0, z0, x1, z1] of shadows) {
    const o = 2.0
    const sh = (c, r) => s.cell(c, r, '▒', 'k', s === GK ? 'k' : 'K')
    s.rect(x1, z0 + o, x1 + o, z1 + o, sh)
    s.rect(x0 + o, z1, x1 + o, z1 + o, sh)
  }
  // the cliff throws its shadow across the concourse
  GK.rect(X0, ZE, X1, ZE + 1.2, (c, r) => GK.tint(c, r, 'K', 'k'))

  // ------------------------------------------------------------- textures
  const tA = A.texture(THREE, renderer)
  const tC = CA.texture(THREE, renderer, { mips: false })
  const mA = new THREE.MeshBasicMaterial({ map: tA, vertexColors: true })
  const mC = new THREE.MeshBasicMaterial({ map: tC, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })
  const mB = new THREE.MeshBasicMaterial({ map: tA, vertexColors: true, color: new THREE.Color(1.6, 1.6, 1.6) })
  const mX = new THREE.MeshBasicMaterial({ map: tA, vertexColors: true, color: new THREE.Color(1.6, 1.6, 1.6) })
  const mXC = new THREE.MeshBasicMaterial({ map: tC, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(1.4, 1.4, 1.4) })
  const add = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat)
    m.matrixAutoUpdate = false
    m.updateMatrix()
    root.add(m)
    return m
  }
  add(G.build(), mA)
  const blinkMesh = add(GB.build(), mB)
  const puffs = puffGeos.map((g) => {
    const m = new THREE.Mesh(g, mA)
    root.add(m)
    return m
  })
  const ghostMesh = add(ghost.build(), mX)
  const ghostWalls = add(GC.build(), mXC)
  void ghostMesh, ghostWalls
  for (const L of lifts) {
    const m = new THREE.Group()
    m.add(new THREE.Mesh(L.geo, mA), new THREE.Mesh(L.cage, mC))
    m.position.set(L.g.x, 0, ZE + 0.72)
    root.add(m)
    L.mesh = m
  }
  const handM = new THREE.Mesh(hands.build(), mA)
  const handH = new THREE.Mesh(hand2.build(), mA)
  for (const h of [handM, handH]) {
    h.position.set(TX, DY, DZ + 0.22)
    root.add(h)
  }

  // ---------------------------------------------------------- animated strips
  // the dmesg ticker along the cliff foot
  const tickA = new CellAtlas(512, 1)
  {
    const s = tickA.alloc(512, 1, 0)
    s.fill(' ', 'W', 'b')
    let c = 1
    for (const l of DMESG) {
      const err = l.includes('ENOSPC') || l.includes('links 0')
      s.put(c, 0, l, err ? 'Y' : 'W', 'b')
      c += l.length + 2
      s.put(c - 2, 0, '♦', 'C', 'b')
      if (c > 500) break
    }
  }
  const tickT = tickA.texture(THREE, renderer, { repeat: true })
  const tickM = new THREE.MeshBasicMaterial({ map: tickT })
  {
    const len = X1 - X0
    const g = new THREE.PlaneGeometry(len, 1.0)
    const m = new THREE.Mesh(g, tickM)
    m.position.set(0, 1.55, ZE + 0.04)
    tickT.repeat.set(len / (512 * 0.5), 1)
    root.add(m)
  }
  // the sea: rows of ≈ drifting
  const seaA = new CellAtlas(64, 16)
  {
    const s = seaA.alloc(64, 16, 0)
    s.fill((c, r) => {
      const ph = (c + Math.floor(hh(r + 0.5) * 64)) % 64
      if (r % 4 === 0) return ph % 11 < 6 ? '≈' : ' '
      if (r % 4 === 2) return ph % 13 < 3 ? '~' : ' '
      return hh(c * 3.1 + r * 7.7) < 0.05 ? '·' : ' '
    }, 'B', 'k')
    for (let r = 0; r < 16; r += 4)
      for (let c = 0; c < 64; c++) {
        const ph = (c + Math.floor(hh(r + 0.5) * 64)) % 64
        if (ph % 11 >= 1 && ph % 11 <= 4) s.tint(c, r, ph % 11 === 2 ? 'C' : 'B', 'k')
      }
  }
  const seaT = seaA.texture(THREE, renderer, { repeat: true })
  const seaM = new THREE.MeshBasicMaterial({ map: seaT })
  {
    const g = new THREE.PlaneGeometry(160, 56)
    g.rotateX(-Math.PI / 2)
    const m = new THREE.Mesh(g, seaM)
    m.position.set(0, SY, ZQ + 28)
    seaT.repeat.set(160 / (64 * 0.6), 56 / (16 * 1.2))
    root.add(m)
  }
  // the sky: the ring buffer, faint and enormous
  const skyA = new CellAtlas(160, 40)
  {
    const s = skyA.alloc(160, 40, 0)
    s.fill(' ', 'K', 'k')
    const boot = [
      '[    0.000000] Linux version 6.8.0 (kernel-city) #1 SMP PREEMPT_DYNAMIC',
      '[    0.000000] Command line: root=/dev/nvme0n1p2 ro quiet',
      '[    0.004120] BIOS-provided physical RAM map:',
      '[    0.118342] Memory: 16243712K/16777216K available',
      '[    0.412901] smpboot: Allowing 8 CPUs, 0 hotplug CPUs',
      '[    1.214503] nvme nvme0: pci function 0000:01:00.0',
      '[    1.230118] nvme nvme0: 8/0/0 default/read/poll queues',
      '[    1.262277]  nvme0n1: p1 p2',
      '[    2.004410] EXT4-fs (nvme0n1p2): mounted filesystem r/w',
      '[    2.511800] systemd-journald: started',
      '[    3.100042] e1000e 0000:00:1f.6 eth0: link up 1000 Mbps',
      ...DMESG,
    ]
    for (let r = 0; r < 33; r++) {
      const l = boot[r % boot.length]
      s.put(2, r, l, r % boot.length >= boot.length - 3 ? 'b' : 'K', 'k')
      const l2 = boot[(r * 5 + 3) % boot.length]
      s.put(84, r, l2, 'K', 'k')
    }
  }
  const skyT = skyA.texture(THREE, renderer, { repeat: true })
  const skyM = new THREE.MeshBasicMaterial({ map: skyT, fog: false, vertexColors: true, color: new THREE.Color(0.22, 0.22, 0.34) })
  {
    // a drum of log all the way round, read from inside
    const g = new THREE.CylinderGeometry(330, 330, 240, 72, 1, true)
    {
      // legible only near the horizon: fade the log out as it climbs
      const p = g.attributes.position
      const col = new Float32Array(p.count * 3)
      for (let i = 0; i < p.count; i++) {
        const f = Math.pow(1 - (p.getY(i) + 120) / 240, 1.6)
        col.set([f, f, f], i * 3)
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    }
    skyT.wrapS = THREE.RepeatWrapping
    skyT.repeat.set(-4, 1)
    skyM.side = THREE.BackSide
    const m = new THREE.Mesh(g, skyM)
    m.position.set(0, 80, 10)
    m.rotation.y = 0.35
    root.add(m)
  }
  // fd 3: a ribbon of characters from gabbyd's window to the ghost
  const ribA = new CellAtlas(24, 1)
  {
    const s = ribA.alloc(24, 1, 0)
    s.fill('═', 'Y', 'k')
    s.put(4, 0, ' fd 3 ', 'k', 'Y')
    s.put(16, 0, '►', 'Y', 'k')
  }
  const ribT = ribA.texture(THREE, renderer, { repeat: true })
  const ribM = new THREE.MeshBasicMaterial({ map: ribT, side: THREE.BackSide, color: new THREE.Color(1.4, 1.4, 1.4) })
  const portP = cellPos(gab, 5, 9, 0.3)
  const fdPts = [
    portP,
    [-24.6, 15.0, -27.5],
    [-23.6, 14.9, -18.6],
    [-21.4, 10.5, -6],
    [-17.4, 6.5, 6],
    [DEL.x - 0.4, 1.6, DEL.z + 1.75],
  ]
  const NSEG = 160
  // the far side reads the right way round too
  const ribTB = ribT.clone()
  ribTB.needsUpdate = true
  ribTB.repeat.x = -1
  const ribMB = ribM.clone()
  ribMB.map = ribTB
  ribMB.side = THREE.FrontSide
  // two crossed text strips make a square cable that reads from any angle
  const mkRib = () => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array((NSEG + 1) * 2 * 3)
    const uv = new Float32Array((NSEG + 1) * 2 * 2)
    const idx = []
    for (let i = 0; i < NSEG; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.setIndex(idx)
    for (const mat of [ribM, ribMB]) {
      const m = new THREE.Mesh(g, mat)
      m.frustumCulled = false
      root.add(m)
    }
    return { g, pos, uv }
  }
  const ribs = [mkRib(), mkRib()]
  const curve = new THREE.CatmullRomCurve3(fdPts.map((p) => new THREE.Vector3(...p)))
  const up = new THREE.Vector3(0, 1, 0)
  const _t = new THREE.Vector3()
  const _w = new THREE.Vector3()
  const _w2 = new THREE.Vector3()
  const _p = new THREE.Vector3()
  function ribbon(t) {
    for (let k = 1; k < fdPts.length - 1; k++) {
      const p = curve.points[k]
      p.set(...fdPts[k])
      p.x += Math.sin(t * 1.1 + k * 1.7) * 0.12
      p.y += Math.sin(t * 0.9 + k) * 0.08
    }
    curve.updateArcLengths?.()
    const L = curve.getLength()
    const width = 0.5
    const hw = width * 0.5
    for (let i = 0; i <= NSEG; i++) {
      const u = i / NSEG
      curve.getPointAt(u, _p)
      curve.getTangentAt(u, _t)
      _w.copy(up).addScaledVector(_t, -up.dot(_t)).normalize()
      _w2.crossVectors(_t, _w).normalize()
      const s = (u * L) / (24 * hw)
      ribs.forEach((R, j) => {
        const w = j ? _w2 : _w
        R.pos.set([_p.x - w.x * hw, _p.y - w.y * hw, _p.z - w.z * hw], i * 6)
        R.pos.set([_p.x + w.x * hw, _p.y + w.y * hw, _p.z + w.z * hw], i * 6 + 3)
        R.uv.set([s, 0, s, 1], i * 4)
      })
    }
    for (const R of ribs) {
      R.g.attributes.position.needsUpdate = true
      R.g.attributes.uv.needsUpdate = true
    }
  }

  // ------------------------------------------------------------- lights for the cast
  root.add(new THREE.HemisphereLight(0xb8c4ff, 0x10102a, 1.6))
  const sun = new THREE.DirectionalLight(0xffffff, 1.8)
  sun.position.set(-30, 60, 50)
  root.add(sun)
  const fill = new THREE.PointLight(0xffe9a0, 30, 12, 1.6)
  fill.position.set(-13.5, HY + 4, -19.5)
  root.add(fill)

  // ------------------------------------------------------------- post
  const CRT = {
    uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1280, 720) }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 res; uniform float time; varying vec2 vUv;
      void main(){
        vec2 d = vUv - 0.5;
        float r2 = dot(d, d);
        vec2 off = d * (0.0025 + 0.004 * r2);
        vec3 c;
        c.r = texture2D(tDiffuse, vUv + off).r;
        c.g = texture2D(tDiffuse, vUv).g;
        c.b = texture2D(tDiffuse, vUv - off).b;
        float line = 0.5 + 0.5 * sin(vUv.y * res.y * 3.14159265 / 3.0);
        c *= mix(1.0, 0.86 + 0.14 * line, 0.9);
        c *= 1.0 - 0.55 * r2 * 1.6;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }
  const composer = new EffectComposer(renderer)
  let renderPass = null
  const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.45, 0.35, 1.0)
  const crt = new ShaderPass(CRT)
  const out = new OutputPass()

  function update(t) {
    const on = ((t * 1.6) % 1) < 0.62
    blinkMesh.visible = on
    const pulse = 1.25 + 0.45 * Math.max(0, Math.sin(t * 3.0 + 0.4))
    // the accent is built from pure reds, so only the red channel is pushed: it blooms red, never pink
    mX.color.setRGB(4.6 + 3.0 * (pulse - 1.25), 1, 1)
    mXC.color.setRGB(4.5 + 3.0 * (pulse - 1.25), 1, 1)

    tickT.offset.x = (t * 0.035) % 1
    seaT.offset.set((t * 0.006) % 1, (t * 0.004) % 1)
    ribT.offset.x = (-t * 0.6) % 1
    ribTB.offset.x = (t * 0.6) % 1
    lifts.forEach((L, i) => {
      const ph = i === 1 ? Math.PI - 1 : i * 1.9
      L.mesh.position.y = 0.2 + (HY - 0.2) * (0.5 - 0.5 * Math.cos(t * 0.5 + ph))
    })
    handM.rotation.z = -t * 0.35 - 0.6
    handH.rotation.z = -t * 0.03 - 2.2
    ribbon(t)
    puffAt(t)
  }
  update(2)

  const shots = {
    wide: { pos: [-16, 74, 136], target: [-3, 0, 6], fov: 46 },
    heights: { pos: [-12, 15.2, -15], target: [-12.2, 17, -36.5], fov: 54 },
    boundary: { pos: [-24.5, 3.4, -4], target: [-24.5, 8.6, -18], fov: 56 },
    kernel: { pos: [-45, 8.5, 34], target: [-47, 4, -2], fov: 52 },
    harbour: { pos: [-8, 1.6, 76], target: [-26, 3.5, 50], fov: 50 },
    props: { pos: [-17.8, 13.5, -29.6], target: [-18.6, 13.0, -21.5], fov: 44 },
    hero: { pos: [-15.2, 4.4, 25.5], target: [-15.3, 3.7, 8], fov: 46 },
  }

  return {
    root,
    env: {
      background: new THREE.Color(0x000000),
      fog: new THREE.Fog(0x000000, 150, 340),
      toneMapping: THREE.NoToneMapping,
      exposure: 1,
      shadows: false,
    },
    shots,
    stands: [{ pos: DEE, facing: 2.95 }],
    update,
    render(r, scene, camera) {
      if (!renderPass) {
        renderPass = new RenderPass(scene, camera)
        composer.addPass(renderPass)
        composer.addPass(bloom)
        composer.addPass(crt)
        composer.addPass(out)
        const b = r.getDrawingBufferSize(new THREE.Vector2())
        this.resize(b.x, b.y)
      }
      renderPass.scene = scene
      renderPass.camera = camera
      composer.render()
    },
    resize(w, h) {
      const pr = renderer.getPixelRatio()
      composer.setPixelRatio(pr)
      composer.setSize(w / pr, h / pr)
      crt.uniforms.res.value.set(w / pr, h / pr)
    },
  }
}
