// Text Mode film city, THE KERNEL: the cliff and the Syscall Concourse at its
// foot (city/cliff.js footprint: face plane z = -64 from y 15 to 40, lifts at
// layout LIFTS x, cages riding at z -62.2 in front of it; the concourse paving
// z -64..-47; landings 2.8 x 2.2 at z -61.6).
//
//   · the face is the SYSTEM CALL TABLE: light grey in double lines, every
//     lift's shaft a cyan ║░║ cut through it, its number in yellow-on-blue at
//     the head and again just over the landed cage, its name running down the
//     shaft, ▼ marks between: "the only way down is by number";
//   · the dmesg ticker along the cliff foot: the ring buffer's own lines (the
//     plan's tape, only what has printed by this scene: boot records, then
//     the quiet machine), white on blue, scrolling;
//   · the concourse floor: the cliff's ▓ shadow, a landing pad per lift
//     (░ on cyan, "▼ 257"), a cyan rule, then kallsyms; SYSCALL CONCOURSE
//     lettered between the lift groups;
//   · the departures board through the console (black, white and yellow).
import * as THREE from 'three'
import { CellAtlas, R0, hh, DIM, VGA, quantMaterial, Sheet } from './kit.js'

export const SYMS = ['vfs_read', 'vfs_write', 'ksys_write', 'do_sys_openat2', 'path_lookupat', 'link_path_walk', 'd_lookup', 'dput', 'iput', 'evict', 'd_delete', 'vfs_unlink', 'ext4_file_write_iter', 'ext4_free_inode', 'ext4_orphan_add', 'blk_mq_submit_bio', 'nvme_queue_rq', 'schedule', 'pick_next_task_fair', '__x64_sys_kill', 'send_signal', 'proc_fd_link', 'filp_close', 'fput', 'printk', 'handle_irq_event', 'balance_dirty_pages', 'do_renameat2', 'do_unlinkat']
// a row of kallsyms lines (address, type, symbol) across a screen row
export function kallsymsRow(s, r, c0 = 0, c1 = s.cols, ink = DIM, bg = 'k') {
  let c = c0 + ((r * 7) % 13)
  let kk = r * 5
  while (c < c1) {
    const sym = SYMS[kk % SYMS.length]
    const addr = 'ffffffff81' + Math.floor(hh(kk * 1.7 + r) * 0xffffff).toString(16).padStart(6, '0')
    const l = `${addr} T ${sym}`.slice(0, Math.max(0, c1 - c))
    s.put(c, r, l, ink, bg)
    c += l.length + 3
    kk += 3
  }
}

const TABLE = '0 read,1 write,2 open,3 close,4 stat,5 fstat,8 lseek,9 mmap,11 munmap,12 brk,13 rt_sigaction,16 ioctl,17 pread64,20 writev,21 access,22 pipe,32 dup,35 nanosleep,39 getpid,41 socket,42 connect,44 sendto,45 recvfrom,56 clone,59 execve,60 exit,61 wait4,62 kill,63 uname,72 fcntl,79 getcwd,82 rename,83 mkdir,87 unlink,89 readlink,96 gettimeofday,101 ptrace,102 getuid,103 syslog,137 statfs,217 getdents64,231 exit_group,257 openat,262 newfstatat,263 unlinkat,265 linkat,293 pipe2,332 statx'.split(',')

export function buildCliff(K, k) {
  const { Y, Z, LIFTS, plan } = K
  const XW = 212
  const CW = 0.6
  const CH = 1.2
  const cols = Math.round((2 * XW) / CW)
  const colOf = (x) => Math.floor((x + XW) / CW)
  // one wide atlas for the face and the concourse floor (5.7k x 0.6k texels)
  const S = new Sheet('cliff', cols + 2, 40, { cutCols: 8, cutRows: 4 })

  // ---------------------------------------------------------------- the face: the syscall table
  {
    const rows = Math.round((Y.heights - Y.upper) / CH)
    const s = S.A.alloc(cols, rows)
    s.fill(' ', 'k', 'w')
    s.fill('═', 'k', 'w', 0, 0, cols, 1)
    // the foot sits in its own shade, ANSI style
    s.fill('▀', 'w', 'K', 0, rows - 4, cols, 1)
    s.fill('▓', 'K', 'k', 0, rows - 3, cols, 1)
    s.fill('▒', 'K', 'k', 0, rows - 2, cols, 2)
    const shafts = LIFTS.map((L) => [colOf(L.x) - 2, L]).sort((a, b) => a[0] - b[0])
    // the landed cage's roof (cage h 3.1 + 0.8 of gear) hides the rows below this
    const overCage = rows - 1 - Math.ceil(3.9 / ((Y.heights - Y.upper) / rows))
    for (const [c0, L] of shafts) {
      const num = String(L.n).padStart(3, ' ')
      for (let r = 1; r < rows - 1; r++) {
        s.cell(c0, r, '║', 'W', 'c')
        s.cell(c0 + 4, r, '║', 'W', 'c')
        for (let c = c0 + 1; c < c0 + 4; c++) s.cell(c, r, '░', 'k', 'c')
      }
      // the head: number, then the name running down the shaft
      s.put(c0 + 1, 1, num, 'Y', 'b')
      const nm = L.name.toUpperCase()
      for (let i = 0; i < nm.length && 3 + i < overCage - 2; i++) s.cell(c0 + 2, 3 + i, nm[i], 'b', 'c')
      for (let r = 3 + nm.length + 1; r < overCage - 1; r += 3) s.cell(c0 + 2, r, '▼', 'W', 'c')
      // over the landed cage: the number again, and the ring it lands in
      s.put(c0 + 1, overCage - 1, num, 'Y', 'b')
      s.put(c0 + 1, overCage, ' ▼ ', 'W', 'b')
      s.cell(c0 - 1, 0, '╦', 'k', 'w')
      s.cell(c0 + 5, 0, '╦', 'k', 'w')
    }
    // the table, packed into the gaps between shafts
    const gaps = []
    let a = 1
    for (const [c0] of shafts) {
      if (c0 - 2 > a) gaps.push([a, c0 - 2])
      a = c0 + 6
    }
    gaps.push([a, cols - 2])
    let kk = 0
    for (const [g0, g1] of gaps) {
      let c = g0 + 1
      while (g1 - c + 1 >= 17) {
        for (let r = 3; r <= rows - 6; r++) {
          const e = TABLE[kk++ % TABLE.length]
          const [n, ...nm] = e.split(' ')
          s.put(c, r, n.padStart(3, ' '), 'b', 'w')
          s.put(c + 4, r, nm.join(' ').slice(0, 12), 'k', 'w')
        }
        c += 18
      }
      // narrow gaps (inside a lift group): a ruled pier with ring marks
      if (g1 - g0 < 17) {
        const mid = Math.floor((g0 + g1) / 2)
        for (let r = 2; r < rows - 4; r++) s.cell(mid, r, r % 4 === 2 ? '┼' : '│', 'K', 'w')
      }
    }
    // the header, in the widest gaps
    const words = [' SYSTEM CALL TABLE  x86-64 ', '▲ ring 3 · user space', '▼ ring 0 · kernel', 'the only way down is by number', '◄ ═ ►']
    const wide = [...gaps].sort((p, q) => q[1] - q[0] - (p[1] - p[0]))
    words.forEach((w, i) => {
      const g = wide[i]
      if (!g) return
      const x = g[0] + Math.max(1, Math.floor((g[1] - g[0] + 1 - [...w].length) / 2))
      s.put(x, 1, w, i === 0 ? 'W' : 'k', i === 0 ? 'b' : 'w')
    })
    const z = Z.edge + 0.005
    S.G.quad([-XW, Y.upper, z], [XW, Y.upper, z], [XW, Y.heights, z], [-XW, Y.heights, z], s, 1)
    // the skin drops the paper face, and each lift's paper track and rails
    // (the shafts are painted on the table)
    k.dropIf((c) => Math.abs(c.z - Z.edge) < 0.06 && c.y > Y.upper + 0.5 && c.y < Y.heights - 0.5 && Math.abs(c.x) < XW - 1)
    for (const L of LIFTS) k.drop(L.x - 0.62, Y.upper + 0.05, Z.edge - 0.01, L.x + 0.62, Y.heights + 4.2, Z.edge + 0.32)
  }

  // ---------------------------------------------------------------- the concourse floor
  {
    const z0 = Z.edge
    const z1 = -47
    const rows = Math.round((z1 - z0) / CH)
    const s = S.A.alloc(cols, rows)
    const rz = (z) => Math.floor(((z - z0) / (z1 - z0)) * rows)
    s.fill(' ', DIM, 'k')
    for (let r = 4; r < rows - 1; r++) kallsymsRow(s, r)
    // the cliff throws its shadow across the foot
    s.fill('▓', 'k', 'K', 0, 0, cols, 2)
    s.fill('▄', 'K', 'k', 0, 2, cols, 1)
    s.fill('─', 'c', 'k', 0, 4, cols, 1)
    s.fill('═', 'w', 'k', 0, rows - 1, cols, 1)
    // a landing pad at the foot of every lift
    for (const L of LIFTS) {
      const c0 = colOf(L.x - 1.4)
      const c1 = colOf(L.x + 1.4)
      for (let r = rz(Z.edge + 1.3); r <= rz(Z.edge + 3.5); r++) for (let c = c0; c <= c1; c++) s.cell(c, r, '░', 'k', 'c')
      s.center(rz(Z.edge + 2.4), `▼${L.n}`, 'Y', 'b', c0, c1 - c0 + 1)
    }
    // lettering between the groups
    for (const x of [-100, -30, 120]) s.put(colOf(x), rz(-51), ' SYSCALL CONCOURSE ', 'k', 'c')
    s.put(colOf(-140), rz(-50), ' ═► VFS PLAZA ', 'k', 'c')
    s.put(colOf(26), rz(-50), ' ═► CLOCK TOWER ', 'k', 'c')
    s.put(colOf(84), rz(-50), ' ═► SIGNAL POST ', 'k', 'c')
    const y = Y.upper + 0.046
    S.G.quad([-XW, y, z1], [XW, y, z1], [XW, y, z0], [-XW, y, z0], s, 1)
    // the paper paving and the landing slabs
    k.drop(-XW - 1, Y.upper - 0.01, Z.edge - 0.01, XW + 1, Y.upper + 0.09, -46.95)
  }
  S.build(K.root)

  // ---------------------------------------------------------------- the dmesg ticker along the cliff foot
  // The ring buffer's own lines (city/ring.js): only the boot records the
  // cards quote and the lines printed by this scene, so it never says
  // anything the band (and books' dmesg grep) wouldn't.
  {
    const ring = K.paper.ringBuffer
    const N = 448
    const at = new CellAtlas(N, 1)
    const s = at.alloc(N, 1, 0)
    const tex = at.texture(THREE, R0, { repeat: true, mips: false })
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.LinearFilter
    const cell = 0.5
    const len = 2 * XW
    tex.repeat.set(len / (N * cell), 1)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.0), new THREE.MeshBasicMaterial({ map: tex }))
    m.material.toneMapped = false
    m.position.set(0, Y.upper + 1.75, Z.edge + 0.02)
    m.name = 'tm:dmesg-ticker'
    K.root.add(m)
    let painted = -2
    const paintFor = (si) => {
      if (si === painted) return
      painted = si
      const recs = [...(ring.boot || []).map((b) => b.text), ...(ring.lines || []).filter((l) => l.si <= si).map((l) => l.text)]
      s.fill(' ', 'W', 'b')
      let c = 1
      // newest last, but fill the strip from the newest backwards
      const tail = []
      let used = 0
      for (let i = recs.length - 1; i >= 0 && used < N - 4; i--) {
        tail.unshift(recs[i])
        used += Math.min(recs[i].length, 96) + 3
      }
      for (const l0 of tail) {
        const l = l0.length > 96 ? l0.slice(0, 95) + '…' : l0
        if (c + l.length + 3 > N) break
        const stamp = l.indexOf(']') + 1
        s.put(c, 0, l.slice(0, stamp), 'C', 'b')
        s.put(c + stamp, 0, l.slice(stamp), 'W', 'b')
        c += l.length + 1
        s.put(c, 0, '♦', 'Y', 'b')
        c += 2
      }
      tex.needsUpdate = true
    }
    K.onUpdate((state) => {
      paintFor(state.scene ? state.scene.index : -1)
      tex.offset.x = ((state.t * 3.2) / N) % 1
    })
  }

  // ---------------------------------------------------------------- the departures board through the console
  // cliff.parts.js paintTable: a split-flap syscall table on #10161f, tiles
  // #1c222b (#2a3240 mid-flip), numbers brass, names enamel cream,
  // destinations #bfcbd6, under a cream enamel header lettered navy. Through
  // the console: black board, yellow numbers, white names, grey destinations,
  // a white header in blue type, flipping tiles blue.
  {
    const dep = plan.find('departures')
    if (dep?.material?.map) {
      K.claim('departures')
      const lin = (h) => new THREE.Color(h)
      const m = new THREE.Mesh(
        dep.geometry,
        quantMaterial(dep.material.map, {
          from: ['#10161f', '#1c222b', '#ECE2C6', '#1B2A4A', '#E0AA52', '#bfcbd6', '#2a3240'].map(lin),
          to: [VGA.k, VGA.k, VGA.W, VGA.b, VGA.Y, VGA.w, VGA.b],
        }),
      )
      m.position.copy(dep.position)
      m.rotation.copy(dep.rotation)
      m.name = 'tm:departures'
      K.root.add(m)
    }
  }
  // ---------------------------------------------------------------- the ext4 gauge (FREE: 0) at the file-lift foot
  // cliff.js draws a brass pressure gauge on an iron standard (iron and brass
  // the kernel skin skips; its dial a plate). Here it is a console gauge on a
  // post, same spot (the 'ext4.gauge' anchor stands 1 m in front of it).
  {
    const a = K.anchor('ext4.gauge')
    if (a) {
      const gx = a.x
      const gz = a.z - 1.0
      const gy = Y.upper + 2.8
      k.drop(gx - 0.95, Y.upper + 0.32, gz - 0.35, gx + 0.95, gy + 1.25, gz + 0.65)
      const Fr = k.F(gx, 0, gz, 0)
      Fr.box(0, Y.upper + 0.3, 0, 0.2, gy - 0.6 - Y.upper - 0.3, 0.2, { all: k.sheet.S('K'), top: null })
      k.board(Fr, ['FREE:    0', '▲─────────', '0     100%', 'USED: 100%'], 0, gy, 0.26, 1.5, 1.3, { cw: 0.1, title: 'ext4', bg: 'w', fg: 'k', frame: 'k', tfg: 'W', tbg: 'b', inks: ['R', 'R', 'k', 'k'], d: 0.16 })
    }
  }
  return {}
}
