// Text Mode film city, THE KERNEL: the halls' fronts as TUI windows, "the
// plot on the walls". Each hall keeps the default city's body (cell skin) and
// footprint (city/under.js, harbour.js); its front wall becomes a screen of
// what that part of the kernel would print, and it throws a TUI drop shadow.
//
//   Task Hall          ps: the task_structs, gabbyd 1312 sleeping, bash 2048
//   Copy Shop          fork(): 2048 ─► a copy, then execve
//   TTY Switch House   who's on which terminal (Dee on pts/0)
//   Kernel Guild Hall  kthreadd's crew, PID 2 (faces north, toward the Theatre)
//   Interrupt Exchange /proc/interrupts (IRQ 14 = nvme0's queue)
//   Protocol House     ss: the sockets (quiet; the firewall drops multicast)
import { paint as P } from './kit.js'

export function buildHalls(K, S, k) {
  const { Y } = K
  // a facade screen on a frame's front wall: local x lx0..lx1, height y0..y1,
  // wall front at lz. Drops the skin's windows, door, sign in front of it.
  const facade = (F, { lx0, lx1, y0 = 0, y1, lz, cell = [0.4, 0.8], paint }) => {
    const s = S.scr(lx1 - lx0, y1 - y0, cell[0], cell[1], paint)
    F.plate(s, (lx0 + lx1) / 2, (y0 + y1) / 2, lz + 0.09, lx1 - lx0, y1 - y0)
    const a = F.world(lx0 - 0.05, y0 - 0.02, lz - 0.03)
    const b = F.world(lx1 + 0.05, y1 + 0.3, lz + 0.8)
    k.drop(a[0], a[1], a[2], b[0], b[1], b[2])
    return s
  }
  // a TUI drop shadow round a frame's footprint (w x d), on its floor
  const shadowOf = (F, w, d) => {
    const ps = [F.world(-w / 2, 0, -d / 2), F.world(w / 2, 0, d / 2)]
    const x0 = Math.min(ps[0][0], ps[1][0])
    const x1 = Math.max(ps[0][0], ps[1][0])
    const z0 = Math.min(ps[0][2], ps[1][2])
    const z1 = Math.max(ps[0][2], ps[1][2])
    k.shadow(x0, z0, x1, z1, F.y, 1.6)
  }
  const door = (s, c, r0, plate, pf = 'Y', pb = 'k') => P.door(s, c, r0, plate, pf, pb)

  // ---------------------------------------------------------------- Task Hall: the register (ps)
  {
    const F = k.F(60, Y.upper, -24, 0)
    facade(F, {
      lx0: -9, lx1: 9, y1: 10, lz: 6,
      paint: (s) => {
        s.fill(' ', 'G', 'k')
        s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k', 'TASK HALL ─ the register ─ task_struct', 'k', 'G')
        s.put(3, 2, '  PID STAT  COMMAND', 'W', 'k')
        const ps = [
          ['    1 Ss    /sbin/init', 'G'],
          ['    2 S     [kthreadd]', 'g'],
          ['  611 Ss    cron', 'G'],
          [' 1312 S     gabbyd', 'Y'],
          [' 2048 R+    bash', 'W'],
          [' 3021 S+    top', 'G'],
        ]
        ps.forEach(([l, f], i) => s.put(3, 3 + i, l, f, 'k'))
        s.put(28, 3, 'R running', 'G', 'k')
        s.put(28, 4, 'S sleeping', 'G', 'k')
        s.put(28, 5, '+ foreground', 'g', 'k')
        door(s, 21, 10, null)
      },
    })
    shadowOf(F, 18, 12)
  }
  // ---------------------------------------------------------------- the Copy Shop: fork
  {
    const F = k.F(60, Y.upper, -12, 0)
    facade(F, {
      lx0: -5, lx1: 5, y1: 5, lz: 3, cell: [0.3, 0.6],
      paint: (s) => {
        s.fill(' ', 'k', 'w')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'w', 'COPY SHOP ─ fork()', 'W', 'b')
        s.put(2, 2, 'bash 2048', 'k', 'w')
        s.put(12, 2, '─►', 'b', 'w')
        s.put(15, 2, 'copy 2049', 'k', 'w')
        s.put(2, 3, 'then execve:', 'b', 'w')
        s.put(15, 3, 'df, du', 'k', 'w')
        door(s, 15, 5, null, 'k', 'w')
      },
    })
    shadowOf(F, 10, 6)
  }
  // ---------------------------------------------------------------- the TTY Switch House
  {
    const F = k.F(76, Y.upper, 6, 0)
    facade(F, {
      lx0: -10, lx1: 10, y1: 6.5, lz: 5,
      paint: (s) => {
        s.fill(' ', 'W', 'b')
        s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'b', 'TTY SWITCH HOUSE ─ who', 'k', 'W')
        const who = [
          ['tty1     agetty   702   login:', 'w'],
          ['pts/0    bash    2048   dee@kernel-city', 'W'],
          ['pts/1    top     3021', 'w'],
        ]
        who.forEach(([l, f], i) => s.put(3, 2 + i, l, f, 'b'))
        s.put(3, 5, '┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐', 'C', 'b')
        door(s, 23, 6, null, 'k', 'W')
      },
    })
    shadowOf(F, 20, 10)
  }
  // ---------------------------------------------------------------- the Kernel Guild Hall: kthreadd's crew
  {
    const F = k.F(0, Y.lower, 36, Math.PI)
    facade(F, {
      lx0: -20, lx1: 20, y1: 8, lz: 8,
      paint: (s) => {
        s.fill(' ', 'G', 'k')
        s.frame(0, 0, s.cols, s.rows, 'double', 'G', 'k', 'KERNEL GUILD HALL ─ kthreadd ─ PID 2', 'k', 'G')
        const crew = ['[kworker/0:1]', '[ksoftirqd/0]', '[kswapd0]', '[jbd2/nvme0n1p2-8]', '[rcu_preempt]', '[migration/0]', '[kworker/u16:2]', '[kcompactd0]', '[khugepaged]', '[nvme-wq]', '[watchdog/0]', '[kblockd]']
        crew.forEach((c, i) => s.put(3 + (i % 3) * 26, 2 + Math.floor(i / 3), `${String(10 + i * 7).padStart(4, ' ')}  ${c}`, i % 4 === 1 ? 'G' : 'g', 'k'))
        s.center(7, ' the kernel\'s own threads: nobody\'s parent but PID 2 ', 'k', 'g')
        door(s, 48, 8, null)
      },
    })
    shadowOf(F, 40, 16)
  }
  // ---------------------------------------------------------------- the Interrupt Exchange: /proc/interrupts
  {
    const F = k.F(0, Y.quay, 104, 0)
    facade(F, {
      lx0: -13, lx1: 13, y1: 8, lz: 6,
      paint: (s) => {
        s.fill(' ', 'k', 'y')
        s.frame(0, 0, s.cols, s.rows, 'double', 'Y', 'y', 'INTERRUPT EXCHANGE ─ /proc/interrupts', 'k', 'Y')
        s.put(3, 2, '          CPU0      CPU1', 'Y', 'y')
        const irq = [
          ['  0:        37         0   IO-APIC   timer', 'W'],
          [' 14:   8120044         0   PCI-MSI   nvme0q0', 'W'],
          [' 16:    341776     12880   PCI-MSI   eth0', 'W'],
          [' 25:      9971         0   PCI-MSI   i8042', 'W'],
          ['LOC:  40330011  39881012   timer interrupts', 'k'],
        ]
        irq.forEach(([l, f], i) => s.put(3, 3 + i, l, f, 'y'))
        door(s, 31, 8, null)
      },
    })
  }
  // ---------------------------------------------------------------- the Protocol Sorting House: ss
  {
    const F = k.F(150, Y.upper, 2, 0)
    facade(F, {
      lx0: -20, lx1: 20, y1: 9, lz: 7,
      paint: (s) => {
        s.fill(' ', 'C', 'k')
        s.frame(0, 0, s.cols, s.rows, 'double', 'C', 'k', 'PROTOCOL SORTING HOUSE ─ ss -tuan', 'k', 'C')
        s.put(3, 2, 'Netid State   Local Address:Port    Peer Address:Port', 'W', 'k')
        const ss = ['tcp   LISTEN  0.0.0.0:22            0.0.0.0:*', 'tcp   LISTEN  127.0.0.1:631         0.0.0.0:*', 'udp   UNCONN  0.0.0.0:5353          0.0.0.0:*', 'tcp   ESTAB   10.0.0.7:22           10.0.0.2:51122', 'u_str ESTAB   /run/systemd/journal  *']
        ss.forEach((l, i) => s.put(3, 3 + i, l, i === 3 ? 'C' : 'c', 'k'))
        door(s, 48, 9, null)
      },
    })
    shadowOf(F, 40, 14)
  }
  // ---------------------------------------------------------------- the Scheduler's Theatre: what each CPU is running
  // (stages 1, 4, 7 are the idle ones: the night watchman's lantern, PID 0)
  {
    const RUN = [
      ['bash', 2048, ['top 3021', 'kworker/0:1']],
      null,
      ['gabbyd', 1312, ['rsyslogd 591']],
      ['kworker/3:0', 33, ['jbd2 287']],
      null,
      ['top', 3021, ['cron 611']],
      ['cron', 611, []],
      null,
    ]
    for (let i = 0; i < 8; i++) {
      const x = -21 + (i % 4) * 14
      const z = -22 + Math.floor(i / 4) * 18
      const run = RUN[i]
      const s = S.scr(9, 5.2, 0.3, 0.52, (sc) => {
        if (!run) {
          sc.fill('░', 'b', 'k')
          sc.frame(0, 0, sc.cols, sc.rows, 'single', 'b', 'k', `CPU ${i}`, 'k', 'b')
          sc.center(4, ' swapper/' + i + '  (idle) ', 'B', 'k')
          sc.center(6, ' PID 0 · the night watch ', 'b', 'k')
          return
        }
        sc.fill(' ', 'W', 'b')
        sc.frame(0, 0, sc.cols, sc.rows, 'double', 'W', 'b', `CPU ${i}`, 'k', 'W')
        sc.put(2, 2, 'running ►', 'C', 'b')
        sc.put(12, 2, `${run[0]} ${run[1]}`, 'Y', 'b')
        sc.put(2, 4, 'runqueue:', 'C', 'b')
        run[2].forEach((q, j) => sc.put(12, 4 + j, q, 'W', 'b'))
        sc.put(2, sc.rows - 2, 'EEVDF · slice 3 ms', 'B', 'b')
      })
      S.G.reset().quad([x - 4.5, Y.upper + 1.5, z - 2.1], [x + 4.5, Y.upper + 1.5, z - 2.1], [x + 4.5, Y.upper + 6.7, z - 2.1], [x - 4.5, Y.upper + 6.7, z - 2.1], s, 1)
      k.drop(x - 4.55, Y.upper + 1.45, z - 2.29, x + 4.55, Y.upper + 6.75, z - 2.06)
    }
  }
  return { facade }
}
