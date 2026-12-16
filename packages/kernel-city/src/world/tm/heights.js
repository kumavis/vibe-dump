// Text Mode film city: THE HEIGHTS (user space, y = 40) — Init Hill, Daemon
// Row, Writers' Walk, Terminal Row, the Gated Estates, Library Lane and the
// Talking Clock, the hero interiors (Gabby's parlour, Dee's office, Odette's
// study), the signposts and their wires, and the double-line ╔═╗ border along
// the lip with a menu-bar gate over every lift. DESIGN §2; the take's legend:
// "a DOS-blue desktop plateau; each process is an extruded window with its
// PID in the title bar and a TUI drop shadow on the ground".
//
// Built at the default city's layout, box for box where the cast stands or the
// camera shoots through (the hero interiors replicate its wall pieces, desks,
// chairs and blinds; every anchor is the plan's), and as TUI windows on the
// same footprints everywhere else. The whole plan skin of the Heights is
// dropped; nothing here is cell-skinned by the fallback.
//
// The plot is on the walls:
//   · gabbyd's upper storey is her log, a live `tail -f` that prints on story
//     time and fails "write(3) = -28 ENOSPC" in red from the failed save until
//     the hang-up reopens it (hangup beat 9);
//   · Dee's office block is a live bash session (her commands scene by scene,
//     DESIGN §4 numbers, a blinking block cursor);
//   · Odette's upper storey is her editor: chapter twelve, then the E514 write
//     error from the failed save until "Saved!" in house_down;
//   · the signposts are live directory-entry boards (dir, name, inode), with
//     their wires drawn as dashed ═ links down the cliff.
//
// Files: heights.field.js (the ground: one text-mode screen for the plateau),
// heights.build.js (frames, window-houses, skin boxes, shadows, lamps).
// Determinism: every live screen repaints from state (scene, beat, plan sign
// state, clock time); hh()/hash() of indices only.
import * as THREE from 'three'
import { LiveScreen, CellAtlas, R0, TU, hh } from './kit.js'
import { TextField } from './heights.field.js'
import { heightsKit } from './heights.build.js'
import { heightsWalls } from './heights.walls.js'
import { buildSigns } from './heights.signs.js'
import { hash } from '../rig.js'
import { HILL } from '../city/layout.js'

const XW = 212

export function buildHeights(K) {
  const { Y, Z, plan, LIFTS } = K
  const H = Y.heights
  const S = K.sheet('heights', 512, 216)
  const LIFT1 = LIFTS.find((l) => l.n === 1).x

  // ---------------------------------------------------------------- the ground: one text-mode screen
  const GF = new TextField(-XW, Z.back, XW, Z.edge - 0.25, 0.6, 1.2, H + 0.004)
  const B = heightsKit(K, S, GF)
  const { fr, win, lamp } = B
  // the hero rooms' walls as text (Gabby's log, Dee's history, Odette's chapters)
  const P = heightsWalls(K)

  // cell-skin roles: [bg, fg, glyph]
  const R = {
    wall: ['w', 'W', ' '],
    wallIn: ['w', 'K', '·'],
    floor: ['k', 'K', '·'],
    navy: ['b', 'B', ' '],
    navyIn: ['b', 'k', '▒'],
    mustard: ['y', 'Y', ' '],
    pink: ['r', 'k', ' '],
    paper: ['W', 'w', ' '],
    grey: ['K', 'w', ' '],
    dark: ['k', 'K', ' '],
    rug: ['r', 'k', '░'],
    cork: ['y', 'Y', '░'],
    cyan: ['c', 'k', ' '],
    green: ['g', 'G', '▒'],
    bale: ['y', 'Y', '░'],
  }

  // ================================================================ GROUND PAINT
  GF.fill('░', 'B', 'b')
  // streets: black roads, ▄█ kerbs, yellow centre dashes, names painted in the road
  const street = (x0, x1, z0, z1, name, nfg = 'W') => {
    const ew = x1 - x0 > z1 - z0
    GF.rect(x0, z0, x1, z1, (c, r) => GF.cell(c, r, ' ', 'K', 'k'))
    if (ew) {
      const r0 = GF.wz(z0)
      const r1 = GF.wz(z1 - 1e-3)
      GF.rect(x0, z0, x1, z1, (c, r) => {
        if (r === r0) GF.cell(c, r, c % 4 ? '▄' : '█', 'w', 'k')
        else if (r === r1) GF.cell(c, r, c % 4 ? '▀' : '█', 'w', 'k')
        else if (r === Math.floor((r0 + r1) / 2)) GF.cell(c, r, c % 6 < 3 ? '▄' : ' ', 'Y', 'k')
      })
      if (name) {
        const c0 = GF.wx(x0)
        const c1 = GF.wx(x1)
        const n = [...name].length
        for (let c = c0 + 6; c + n < c1 - 4; c += n + 30) GF.put(c, r1 - 1, name, nfg, 'k')
      }
    } else {
      const c0 = GF.wx(x0)
      const c1 = GF.wx(x1 - 1e-3)
      const cm = Math.floor((c0 + c1) / 2)
      GF.rect(x0, z0, x1, z1, (c, r) => {
        if (c === c0) GF.cell(c, r, '▐', 'w', 'k')
        else if (c === c1) GF.cell(c, r, '▌', 'w', 'k')
        else if (c === cm) GF.cell(c, r, r % 2 ? '│' : ' ', 'Y', 'k')
      })
      if (name) {
        // N-S streets carry their name across the road at the south end
        GF.center(GF.wz(z1) - 2, name.slice(0, c1 - c0 - 1), nfg, 'k', c0 + 1, c1 - c0 - 1)
      }
    }
  }
  // Library Lane: the promenade along the lip, dotted desktop, kerb on the north
  GF.rect(-XW, Z.laneN, XW, Z.edge, (c, r) => GF.cell(c, r, (r % 2 === 0 && c % 4 === 0) ? '·' : ' ', 'C', 'b'))
  GF.rect(-XW, Z.laneN - 1.2, XW, Z.laneN, (c, r) => GF.cell(c, r, '▄', 'w', 'b'))
  street(-196, -104, -121, -114, ' LOG STREET · DAEMON ROW · PID 288─1520 ')
  street(LIFT1 - 3.5, LIFT1 + 3.5, -114, Z.laneN, 'gabbyd')
  street(-74, -66, -140, Z.laneN, 'WRITERS')
  street(-104, -36, -93, -86, " WRITERS' WALK ─ vim · ed · less · man ")
  street(62, 68, -140, Z.laneN, 'pts/*')
  street(44, 110, -110, -103, ' TERMINAL ROW ─ tty1─6 · pts/0─5 ')
  street(-4, 4, -136, Z.laneN, 'PID 1 ▲')
  street(-40, 44, -93, -86, ' PID ROW ─► INIT HILL · PID 1 ')
  street(152, 158, -150, Z.laneN, 'cgroups')
  street(112, 200, -119, -113, ' GATED ESTATES · /sys/fs/cgroup ')
  // the lane's own name, every so often, and a crossing + menu item at every lift gate
  for (let x = -200; x < 200; x += 48) GF.textAt(x, Z.laneN + 1.6, ' LIBRARY LANE ─ libc ─ every lift ▼ by number ', 'W', 'k')
  for (const L of LIFTS) {
    GF.rect(L.x - 1.5, Z.edge - 3.6, L.x + 1.5, Z.edge - 0.25, (c, r) => GF.cell(c, r, c % 2 ? '█' : ' ', 'w', 'b'))
    const lbl = ` ${L.n} `
    const c0 = GF.wx(L.x) - Math.floor((lbl.length + L.name.length) / 2)
    const r = GF.wz(Z.edge - 5.2)
    GF.put(c0, r, lbl, 'Y', 'k')
    GF.put(c0 + lbl.length, r, L.name, 'k', 'c')
  }

  // ================================================================ GABBY'S HOUSE (gabbyd, PID 1312)
  const gh = K.anchor('gabby.house')
  const GW = 6.3
  const GD = 12
  const GFH = 3.6
  const GH = 9.4 + 1.3 // the flat TUI top stands where the gable did
  const gFront = gh.z + GD / 2
  const gLog = new LiveScreen(44, 24)
  {
    const F = fr(gh.x, H, gh.z, 0)
    const d = GD
    const w = GW
    const t = 0.25
    const fh = GFH
    // ground floor shell (cut open), replicating the default's wall pieces
    F.skin(0, 0, -d / 2 + t / 2, w, fh, t, { all: R.wall, front: R.wallIn })
    F.skin(-w / 2 + t / 2, 0, 0, t, fh, d, { all: R.wall, right: R.wallIn })
    F.skin(w / 2 - t / 2, 0, 0, t, fh, d, { all: R.wall, left: R.wallIn })
    for (const [lx, ly, ww, hh2] of [
      [-2.55, 0, 1.2, fh],
      [-0.35, 2.45, 1.2, fh - 2.45],
      [1.0, 0, 0.5, fh],
      [2.6, 0, 1.1, fh],
      [1.8, 0, 1.2, 0.9],
      [1.8, 2.7, 1.2, fh - 2.7],
    ])
      F.skin(lx, ly, d / 2 - t / 2, ww, hh2, t, { all: R.wall, back: R.wallIn })
    // the window pane: always lit (she never stops writing)
    const pane = S.scr(1.2, 1.8, 0.15, 0.3, (s) => {
      // four lit panes on a single-line cross, the take's ANSI window at house scale
      s.fill(' ', 'y', 'Y')
      s.frame(0, 0, s.cols, s.rows, 'single', 'y', 'Y')
      for (let r = 1; r < s.rows - 1; r++) s.cell(Math.floor(s.cols / 2), r, '│', 'y', 'Y')
      for (let c = 1; c < s.cols - 1; c++) s.cell(c, Math.floor(s.rows / 2), '─', 'y', 'Y')
      s.cell(Math.floor(s.cols / 2), Math.floor(s.rows / 2), '┼', 'y', 'Y')
    })
    F.box(1.8, 0.9, d / 2 - 0.12, 1.2, 1.8, 0.04, { front: pane, back: pane, all: S.S('y') })
    F.box(1.8, 0.75, d / 2 + 0.1, 1.6, 0.12, 0.4, { all: S.S('W') })
    // her door: dark red (pink is her colour; bright red is reserved for errors), swung in
    const doorS = S.scr(1.15, 2.4, 0.19, 0.3, (s) => {
      s.fill('▓', 'r', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'w', 'r')
      s.cell(s.cols - 2, Math.floor(s.rows / 2), '▪', 'Y', 'r')
    })
    F.box(-0.35 - 0.6 + 0.05, 0, d / 2 - 0.65, 0.1, 2.4, 1.15, { left: doorS, right: doorS, all: S.S('r') })
    F.box(-0.35, 0, d / 2 + 0.35, 1.8, 0.16, 0.7, { all: S.S('w'), top: S.S('K') })
    // floor and ceiling
    F.skin(0, 0, 0, w - 0.1, 0.06, d - 0.1, { all: null, top: R.floor })
    F.skin(0, fh, 0, w, 0.3, d, { all: R.wall, bottom: R.wallIn })
    // upper storey: the log is its south face
    const side = B.sideS('w', '▓', d, GH - fh - 0.3, 0.4, 0.8, 'gabbyd', 'k')
    F.box(0, fh + 0.3, 0, w, GH - fh - 0.3, d, { front: null, left: side, right: side, back: side, top: B.roofS('c', w, d), bottom: null })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, GH - fh - 0.3), gLog.material({ side: THREE.FrontSide }))
    m.position.set(gh.x, H + (fh + 0.3 + GH) / 2, gFront + 0.01)
    m.name = 'tm:gabby.facade'
    K.root.add(m)
    // raised white frame round the log window, and the chimney stack up to the tape
    const fS = S.S('W')
    F.box(-w / 2 - 0.08, fh + 0.3, d / 2 + 0.04, 0.16, GH - fh - 0.14, 0.28, { all: fS, bottom: null })
    F.box(w / 2 + 0.08, fh + 0.3, d / 2 + 0.04, 0.16, GH - fh - 0.14, 0.28, { all: fS, bottom: null })
    F.box(0, GH, d / 2 + 0.04, w + 0.32, 0.16, 0.28, { all: fS, bottom: null })
    F.box(0, fh + 0.14, d / 2 + 0.04, w + 0.32, 0.16, 0.28, { all: fS, bottom: null })
    F.box(w * 0.28, GH, -1.4, 0.8, 9.4 + 4.4 - GH, 0.8, { all: B.sideS('K', '▓', 0.8, 3, 0.4, 0.8), top: S.S('k'), bottom: null })
    // name plate and the cgroup meter by the door
    const plate = S.scr(1.1, 0.34, 0.1, 0.34, (s) => {
      s.fill(' ', 'Y', 'k')
      s.center(0, ' 1312 ', 'Y', 'b')
    })
    F.box(-2.55, 2.58, d / 2 + 0.02, 1.1, 0.34, 0.04, { front: plate, all: S.S('b') })
    const meter = S.scr(0.5, 0.7, 0.1, 0.175, (s) => {
      s.fill(' ', 'k', 'w')
      s.put(0, 0, 'mem', 'k', 'w')
      s.put(0, 1, '██▓', 'r', 'w')
      s.put(0, 2, 'io ', 'k', 'w')
      s.put(0, 3, '███', 'r', 'w')
    })
    F.box(-2.9, 0.9, d / 2 + 0.12, 0.5, 0.7, 0.22, { front: meter, all: S.S('w') })
    // inside: the writing desk, pen pot, diary stack, stool, rug, bookcase, armchair
    F.skin(0.6, 0, d / 2 - 2.2, 2.2, 0.78, 0.9, R.navy)
    F.skin(0.6, 0.78, d / 2 - 2.2, 2.3, 0.07, 1.0, { all: R.mustard, top: ['y', 'Y', '▄'] })
    F.skin(1.4, 0.85, d / 2 - 2.35, 0.4, 0.5, 0.3, R.pink)
    F.skin(-0.2, 0.85, d / 2 - 2.3, 0.5, 0.06, 0.36, R.paper)
    F.skin(0.4, 0, d / 2 - 1.2, 0.6, 0.48, 0.6, R.pink)
    F.skin(0, 0.06, 1.2, 3.6, 0.02, 2.6, { all: null, top: R.rug })
    const pband = S.scr(w - 2 * t, 0.36, 0.15, 0.36, (s) => {
      s.fill(' ', 'k', 'c')
      s.center(0, ' gabbyd ─ /var/log/gabby.log ─ fd 3 ', 'k', 'c')
    })
    F.box(0, fh - 0.42, -d / 2 + t + 0.02, w - 2 * t, 0.36, 0.02, { front: pband, all: null })
    const shelf = S.scr(1.2, 1.7, 0.1, 0.2125, (s) => books(s, 7))
    F.box(-2.3, 0, 0.5, 1.2, 1.7, 0.6, { right: shelf, all: S.S('K') })
    F.skin(-1.8, 0, -3.4, 1.6, 0.9, 1.4, R.mustard)
    F.skin(-1.8, 0.9, -4.0, 1.6, 0.8, 0.3, R.mustard)
    // the parlour is papered with her older pages
    const gPage = (seed, t0) => (s) => P.page(s, P.logLines(s.rows, t0, seed))
    P.wall(F, 'front', -d / 2 + t + 0.012, [-w / 2 + t, w / 2 - t], [0.06, fh], null, gPage(1, 3 * 3600))
    P.wall(F, 'right', -w / 2 + t + 0.012, [-d / 2 + t, d / 2 - t], [0.06, fh], null, gPage(2, 1 * 3600 + 40))
    P.wall(F, 'left', w / 2 - t - 0.012, [-d / 2 + t, d / 2 - t], [0.06, fh], null, gPage(3, 2 * 3600 + 20))
    B.shadow(F.foot(0, 0, w, d))
  }
  const CHAT = ['good morning, disk!', 'tick, all chatty', 'wrote 4096 bytes to fd 3', 'did you hear about inode 7?', 'wrote 4096 bytes to fd 3', 'logrotate? never heard of it', 'still writing, still here', 'wrote 4096 bytes to fd 3', 'la la la, fd 3', 'wrote 4096 bytes to fd 3']
  // ENOSPC from "since breakfast" until Dee's SIGHUP reopens the log (hangup beat 9, on its last clause, DESIGN §4)
  const FULL = new Set(['failed_save', 'books', 'janitor', 'not_its_name', 'newsstand', 'hangup'])
  // hangup b9 "...and opened the new one" (its last clause, timed.json segs):
  // the log reopens as she steps out of lift 257 with 'openat 3' (the scene's
  // newStr mark), not at the beat's start
  const hangupReopened = (state) => {
    const b = state.scene?.beats?.[9]
    if (!b) return false
    if (state.beatIndex > 9) return true
    const last = b.segs?.[b.segs.length - 1]
    return state.beatIndex === 9 && state.t >= b.t0 + (last ? last[0] : b.speech * 0.9)
  }
  const paintGabby = (state) => {
    const n = Math.floor(state.t / 1.7)
    const id = state.scene?.id
    const reopened = id === 'hangup' && hangupReopened(state)
    const full = FULL.has(id) && !reopened
    const [ch, cm] = K.paper.clockTime(state)
    const now = Math.floor(ch * 3600 + cm * 60)
    gLog.paint(`${n}|${full}|${reopened}|${Math.floor(now / 2)}`, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'W', 'w')
      s.put(2, 0, '[■]', 'W', 'w')
      s.center(0, ' gabbyd ─ PID 1312 ─ /var/log/gabby.log ', 'k', 'c')
      const rows = s.rows - 4
      for (let r = 0; r < rows; r++) {
        const k = n - rows + 1 + r
        const ss = now - (rows - 1 - r) * 2
        const hm = `${String(Math.floor(ss / 3600) % 24).padStart(2, '0')}:${String(Math.floor(ss / 60) % 60).padStart(2, '0')}:${String(((ss % 60) + 60) % 60).padStart(2, '0')}`
        const fail = full && k % 2 === 0
        let line = fail ? `${hm} write(3) = -28 ENOSPC` : `${hm} ${CHAT[((k % CHAT.length) + CHAT.length) % CHAT.length]}`
        if (reopened && r === rows - 3) line = `${hm} SIGHUP: reopening gabby.log`
        if (fail) s.fill(' ', 'W', 'R', 1, 1 + r, s.cols - 3, 1)
        s.put(2, 1 + r, line.slice(0, s.cols - 5), fail ? 'W' : /SIGHUP/.test(line) ? 'b' : k % 3 ? 'k' : 'b', fail ? 'R' : 'w')
      }
      s.cell(s.cols - 2, 1, '▲', 'k', 'c')
      for (let r = 2; r < s.rows - 3; r++) s.cell(s.cols - 2, r, r >= s.rows - 5 ? '█' : '░', 'b', 'w')
      s.cell(s.cols - 2, s.rows - 3, '▼', 'k', 'c')
      s.fill('─', 'K', 'w', 1, s.rows - 2, s.cols - 2, 1)
      s.put(3, s.rows - 2, '< tail -f >', 'k', 'c')
      s.put(s.cols - 16, s.rows - 2, full ? '< ENOSPC >' : '<  chat  >', full ? 'W' : 'k', full ? 'R' : 'c')
    })
  }

  // book spines for shelves and bookcases: ▌ in the take's inks
  function books(s, seed) {
    s.fill(' ', 'k', 'k')
    const inks = ['W', 'r', 'Y', 'w', 'c', 'K', 'y', 'B']
    for (let r = 0; r < s.rows; r++) {
      if (r % 3 === 2) {
        s.fill('▀', 'K', 'k', 0, r, s.cols, 1)
        continue
      }
      for (let c = 0; c < s.cols; c++) {
        const k = Math.floor(hh(seed * 13 + Math.floor(r / 3) * 7 + c * 3.1) * inks.length)
        s.cell(c, r, r % 3 === 0 ? (hh(c + seed) < 0.25 ? '▄' : '█') : '█', inks[k], 'k')
      }
    }
  }

  // ================================================================ DAEMON ROW
  {
    const zF = -121.5
    const xs = []
    for (let x = -188; x < -106; x += 6.4) xs.push(x)
    let gabbyIdx = 0
    let best = 1e9
    xs.forEach((x, i) => {
      if (Math.abs(x - LIFT1) < best) {
        best = Math.abs(x - LIFT1)
        gabbyIdx = i
      }
    })
    const shift = LIFT1 - xs[gabbyIdx]
    const NORTH = [['sshd', 880], ['cron', 611], ['dbus', 412], ['udevd', 288], null, ['rsyslogd', 591], ['atd', 640], ['cupsd', 733], ['avahi', 702], ['polkitd', 1001], ['chronyd', 655], ['acpid', 520], ['smartd', 977]]
    const BG = [['w', 'k', 'W'], ['c', 'k', 'W'], ['K', 'W', 'w'], ['w', 'k', 'W'], ['b', 'W', 'B'], ['c', 'k', 'W'], ['w', 'k', 'W']]
    xs.forEach((x0, i) => {
      const x = x0 + shift
      if (i === gabbyIdx) return
      const h = 8.4 + (hash(i * 3.3) > 0.5 ? 1.6 : 0)
      const [bg, fg, frame] = BG[i % BG.length]
      const [name, pid] = NORTH[i] || ['daemon', 300 + i]
      win({ x, z: zF - 6, w: 6.3, d: 12, h: h + 1.3, title: name, pid, bg, fg, frame, lit: 0.5, seed: i + 10, doorX: -1.4, chimney: [6.3 * 0.28, h + 2.6 * 0.35 + 2.6 * 0.9 + 1.2, -12 * 0.12] })
    })
    const SOUTH = [['logind', 498], ['NetworkMgr', 760], ['thermald', 812], ['irqbal', 530], ['upowerd', 1204], ['colord', 1520], ['ModemMgr', 845], ['snapd', 990], ['bluetoothd', 1130]]
    let k = 0
    for (let x = -186; x < -106; x += 6.4) {
      if (x > LIFT1 - 7 && x < LIFT1 + 7) continue
      if (x > LIFT1 + 4 && x < LIFT1 + 26) continue
      const h = 8 + (hash(k * 5.1) > 0.6 ? 1.6 : 0)
      const [bg, fg, frame] = BG[(k + 2) % BG.length]
      const [name, pid] = SOUTH[k % SOUTH.length]
      win({ x, z: -108.5, ry: Math.PI, w: 6.3, d: 10, h: h + 1.2, title: name, pid, bg, fg, frame, lit: 0.45, seed: k + 40, doorX: 1.4, chimney: [6.3 * 0.28, 8 + 2.4 * 0.35 + 2.4 * 0.9 + 1.2, -10 * 0.12] })
      k++
    }
    // back gardens by the lane: low sheds (swap files, the take would say)
    for (let x = -186; x < -110; x += 9) {
      if (Math.abs(x - LIFT1) < 6) continue
      const F = fr(x, H, -90, 0)
      F.skin(0, 0, 0, 3.2, 2.2, 2.6, { all: R.grey, top: null })
      F.skin(0, 2.2, 0, 3.5, 0.25, 2.9, { all: R.dark, top: ['k', 'K', '▒'] })
      B.shadow(F.foot(0, 0, 3.2, 2.6), 1.0)
    }
    // the corner lamps on Log Street and Gabby's street
    for (let x = -190; x < -106; x += 14) lamp(x, -114.6, 4.2)
    lamp(LIFT1 - 3.2, -96, 4.2)
    lamp(LIFT1 + 3.2, -84, 4.2)
  }

  // ================================================================ ROTA'S YARD (logrotate)
  {
    const cx = LIFT1 + 15
    const cz = -104
    const F = fr(cx, H, cz, 0)
    const w = 18
    const d = 14
    // the yard floor: /etc/logrotate.d in the dirt
    GF.rect(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, (c, r) => GF.cell(c, r, (c % 3 === 0 && r % 2 === 0) ? '·' : '░', 'y', 'k'))
    GF.frameAt(cx - w / 2 + 0.6, cz - d / 2 + 1.2, cx + w / 2 - 0.6, cz + d / 2 - 1.2, 'single', 'y', 'k', '/etc/logrotate.d', 'k', 'y')
    // picket fence: white pickets, grey rails, the gate gap on Gabby's street side
    const P = S.S('W')
    const RL = S.S('K')
    for (let i = 0; i <= Math.round(w / 0.6); i++) {
      const lx = -w / 2 + i * 0.6
      F.box(lx, 0, d / 2, 0.14, 1.3, 0.06, { all: P, bottom: null })
      F.box(lx, 0, -d / 2, 0.14, 1.3, 0.06, { all: P, bottom: null })
    }
    for (let i = 0; i <= Math.round(d / 0.6); i++) {
      const lz = -d / 2 + i * 0.6
      if (Math.abs(lz) > 1.6) F.box(-w / 2, 0, lz, 0.06, 1.3, 0.14, { all: P, bottom: null })
      F.box(w / 2, 0, lz, 0.06, 1.3, 0.14, { all: P, bottom: null })
    }
    for (const y of [0.35, 0.95]) {
      F.box(0, y, d / 2 - 0.08, w, 0.1, 0.06, { all: RL })
      F.box(0, y, -d / 2 + 0.08, w, 0.1, 0.06, { all: RL })
      F.box(w / 2 - 0.08, y, 0, 0.06, 0.1, d, { all: RL })
      F.box(-w / 2 + 0.08, y, -d / 4 - 0.9, 0.06, 0.1, d / 2 - 1.8, { all: RL })
      F.box(-w / 2 + 0.08, y, d / 4 + 0.9, 0.06, 0.1, d / 2 - 1.8, { all: RL })
    }
    // the chalk board facing the street: a black console, left blank for the
    // janitor scene's chalk ('20 -> 31' and its rising line fill the whole face)
    const chalk = S.scr(2.4, 1.8, 0.15, 0.3, (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'K', 'k', 'rota', 'k', 'w')
    })
    F.box(-w / 2 - 0.05, 0, 3.6, 0.1, 1.8, 2.4, { left: chalk, all: S.S('K') })
    // his lodge: a window titled with the timer that wakes him
    win({ x: cx + 4.5, z: cz - 3.6, w: 6, d: 4.4, h: 4.2, title: 'logrotate', bg: 'y', fg: 'W', frame: 'Y', lit: 0.4, seed: 7, doorX: -1.2, plate: 'ROTA', pf: 'k', pb: 'Y', roof: 'Y' })
    // bales stamped .gz
    for (const [bx, bz, lvl] of [
      [-3.5, -3.2, 0],
      [-2.0, -3.2, 0],
      [-2.75, -3.2, 1],
      [-3.5, -1.8, 0],
    ])
      F.skin(bx, lvl * 0.95, bz, 1.35, 0.95, 1.0, R.bale)
    const gz = S.scr(0.7, 0.36, 0.175, 0.36, (s) => s.fill(' ', 'k', 'Y').center(0, '.gz', 'k', 'Y'))
    F.box(-2.75, 1.27, -2.68, 0.7, 0.36, 0.02, { front: gz, all: S.S('Y') })
    // the systemd timer clock on its post (the plan's hands are mirrored onto its face)
    F.box(-6.5, 0, -4.8, 0.22, 3.2, 0.22, { all: S.S('K') })
    const tc = S.scr(1.2, 1.2, 0.15, 0.3, (s) => {
      s.fill(' ', 'k', 'y')
      s.frame(0, 0, s.cols, s.rows, 'double', 'Y', 'y')
      s.center(0, 'timer', 'k', 'Y')
    })
    F.box(-6.5, 3.2, -4.8, 1.2, 1.2, 0.3, { front: tc, back: tc, all: S.S('y') })
    B.lamp(F.world(9 - 0.8, 0, 7 - 0.8).x, F.world(9 - 0.8, 0, 7 - 0.8).z, 3.8)
  }

  // ================================================================ WRITERS' WALK
  const EDITORS = [['vim', 3121], ['nano', 3307], ['less', 3410], ['emacs', 2990], ['ed', 3015], ['man', 3502], ['mutt', 3655], ['pandoc', 3720], ['groff', 3801], ['aspell', 3888], ['fmt', 3901], ['lynx', 3950], ['w3m', 3977], ['wc', 3999]]
  {
    let i = 0
    const BG = [['w', 'k', 'W'], ['c', 'k', 'W'], ['b', 'W', 'B'], ['w', 'k', 'W'], ['K', 'W', 'w'], ['c', 'k', 'W'], ['w', 'k', 'W']]
    for (let z = -134; z < -96; z += 5.6) {
      for (const side of [-1, 1]) {
        const x = -70 + side * 9.6
        const h = 7.6 + (hash(i * 7.7) > 0.5 ? 2.4 : 0.8)
        const [bg, fg, frame] = BG[(i * 2 + (side > 0)) % BG.length]
        const [name, pid] = EDITORS[i % EDITORS.length]
        win({ x, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w: 5.4, d: 9, h: h + 1.8, title: name, pid, bg, fg, frame, lit: 0.55, seed: i + 70, doorX: 1.2 })
        i++
      }
    }
    for (let z = -136; z < -90; z += 12) {
      lamp(-74.8, z, 4)
      lamp(-65.2, z + 6, 4)
    }
    for (let k = 0; k < 4; k++) {
      const [name, pid] = [['sort', 4012], ['grep', 4020], ['awk', 4033], ['sed', 4041]][k]
      win({ x: -50 + (k % 2) * 7, z: -128 + Math.floor(k / 2) * 14, ry: -Math.PI / 2, w: 6, d: 8, h: 7.5 + 1.7, title: name, pid, bg: k % 2 ? 'c' : 'w', fg: 'k', frame: 'W', lit: 0.4, seed: k + 120, doorX: 0 })
    }
  }

  // ================================================================ ODETTE'S HOUSE (her editor)
  const od = K.anchor('odette.house')
  const OW = 6.6
  const OD = 8.4
  const OFH = 3.6
  const OH = 8.4 + 1.7
  const vim = new LiveScreen(40, 21)
  {
    const F = fr(od.x, H, od.z, 0)
    const w = OW
    const d = OD
    const fh = OFH
    const t = 0.24
    F.skin(0, 0, -d / 2 + t / 2, w, fh, t, { all: R.wall, front: R.wallIn })
    F.skin(-w / 2 + t / 2, 0, 0, t, fh, d, { all: R.wall, right: R.wallIn })
    F.skin(w / 2 - t / 2, 0, 0, t, fh, d, { all: R.wall, left: R.wallIn })
    for (const [lx, ly, ww, hh2] of [
      [-3.05, 0, 0.5, fh],
      [-1.3, 0, 3.0, 0.85],
      [-1.3, 2.75, 3.0, fh - 2.75],
      [0.85, 0, 1.3, fh],
      [2.15, 2.45, 1.3, fh - 2.45],
      [3.0, 0, 0.4, fh],
    ])
      F.skin(lx, ly, d / 2 - t / 2, ww, hh2, t, { all: R.wall, back: R.wallIn })
    // the study window: muntins only, so the camera sees in
    for (const lx of [-2.3, -1.3, -0.3]) F.box(lx, 0.85, d / 2 - 0.1, 0.07, 1.9, 0.07, { all: S.S('W') })
    F.box(-1.3, 1.8, d / 2 - 0.1, 3.0, 0.07, 0.07, { all: S.S('W') })
    F.box(-1.3, 0.7, d / 2 + 0.1, 3.4, 0.14, 0.42, { all: S.S('Y'), top: S.S('y') })
    // her door, shut, with her PID plate
    const door = S.scr(1.1, 2.35, 0.1833, 0.2937, (s) => {
      s.fill('▓', 'y', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'Y', 'y')
      s.center(1, '3141', 'k', 'Y')
      s.cell(4, 4, '▪', 'Y', 'y')
    })
    F.box(2.15, 0, d / 2 - 0.16, 1.4, 2.53, 0.12, { all: S.S('W') })
    F.box(2.15, 0, d / 2 - 0.1, 1.1, 2.35, 0.1, { front: door, all: S.S('y') })
    F.box(2.15, 0, d / 2 + 0.23, 1.6, 0.16, 0.6, { all: S.S('w'), top: S.S('K') })
    F.skin(0, 0, 0, w - 0.1, 0.06, d - 0.1, { all: null, top: R.floor })
    F.skin(0, fh, 0, w, 0.3, d, { all: R.wall, bottom: R.wallIn })
    const side = B.sideS('w', '▓', d, OH - fh - 0.3, 0.4, 0.8, 'odette', 'k')
    F.box(0, fh + 0.3, 0, w, OH - fh - 0.3, d, { front: null, left: side, right: side, back: side, top: B.roofS('W', w, d), bottom: null })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, OH - fh - 0.3), vim.material({ side: THREE.FrontSide }))
    m.position.set(od.x, H + (fh + 0.3 + OH) / 2, od.z + d / 2 + 0.01)
    m.name = 'tm:odette.vim'
    K.root.add(m)
    const fS = S.S('W')
    F.box(-w / 2 - 0.08, fh + 0.3, d / 2 + 0.04, 0.16, OH - fh - 0.14, 0.28, { all: fS, bottom: null })
    F.box(w / 2 + 0.08, fh + 0.3, d / 2 + 0.04, 0.16, OH - fh - 0.14, 0.28, { all: fS, bottom: null })
    F.box(0, OH, d / 2 + 0.04, w + 0.32, 0.16, 0.28, { all: fS, bottom: null })
    F.box(0, fh + 0.14, d / 2 + 0.04, w + 0.32, 0.16, 0.28, { all: fS, bottom: null })
    // the quill weathervane: an extruded "/" in yellow
    S.G.voxText('/', od.x - 0.6, H + OH + 0.3, od.z + 1.0, 0.15, 0.12, S.S('Y'))
    // the study: desk under the window, lamp (always lit), pages, chair, shelf
    F.skin(-1.3, 0, d / 2 - 1.0, 2.6, 0.76, 0.9, R.grey)
    F.skin(-1.3, 0.76, d / 2 - 1.0, 2.7, 0.07, 1.0, R.paper)
    F.skin(-2.25, 0.83, d / 2 - 1.15, 0.12, 0.55, 0.12, R.dark)
    F.box(-2.25, 1.32, d / 2 - 1.1, 0.5, 0.26, 0.4, { all: S.S('Y'), shade: { front: 1, back: 1, left: 1, right: 1, top: 1 } })
    const pages = S.scr(0.9, 0.62, 0.15, 0.155, (s) => {
      s.fill(' ', 'K', 'W')
      for (let r = 0; r < s.rows; r++) s.put(0, r, '─'.repeat(s.cols - (r % 2)), 'K', 'W')
    })
    F.box(-1.0, 0.83, d / 2 - 1.0, 0.9, 0.12, 0.62, { top: pages, all: S.S('W') })
    F.skin(-1.1, 0, d / 2 - 2.0, 0.6, 0.46, 0.6, R.navy)
    F.skin(-1.1, 0.46, d / 2 - 2.27, 0.6, 0.6, 0.08, R.navy)
    const oband = S.scr(w - 2 * t, 0.36, 0.15, 0.36, (s) => {
      s.fill(' ', 'k', 'c')
      s.center(0, ' /home/odette/chapter12.txt ', 'k', 'c')
    })
    F.box(0, fh - 0.42, -d / 2 + t + 0.02, w - 2 * t, 0.36, 0.02, { front: oband, all: null })
    const shelf = S.scr(2.4, 2.4, 0.15, 0.2, (s) => books(s, 31))
    F.box(1.8, 0, -d / 2 + 0.6, 2.4, 2.4, 0.5, { front: shelf, all: S.S('K') })
    B.lamp(F.world(4.6, 0, d / 2 + 1.6).x, F.world(4.6, 0, d / 2 + 1.6).z, 4.2)
    // her earlier chapters on the study walls, and round the window outside
    const oPage = (k) => (s) => P.page(s, P.wrap(P.PROSE[k % P.PROSE.length] + '\n\n' + P.PROSE[(k + 1) % P.PROSE.length], s.cols - 4))
    P.wall(F, 'front', -d / 2 + t + 0.012, [-w / 2 + t, w / 2 - t], [0.06, fh], null, oPage(0))
    P.wall(F, 'right', -w / 2 + t + 0.012, [-d / 2 + t, d / 2 - t], [0.06, fh], null, oPage(1))
    P.wall(F, 'left', w / 2 - t - 0.012, [-d / 2 + t, d / 2 - t], [0.06, fh], null, oPage(2))
    P.wall(F, 'front', d / 2 + 0.012, [-w / 2, w / 2], [0, fh], [
      [-3.3, -2.8, 0, fh],
      [-2.8, 0.2, 0, 0.7],
      [-2.8, 0.2, 2.75, fh],
      [0.2, 1.5, 0, fh],
      [1.5, 2.8, 2.45, fh],
      [2.8, 3.3, 0, fh],
    ], oPage(3))
    B.shadow(F.foot(0, 0, w, d))
  }
  // Odette's save: writing; the failed save (E514) from failed_save until "Saved!" (house_down beat 1)
  const ORDER = ['cold_open', 'failed_save', 'books', 'janitor', 'not_its_name', 'newsstand', 'hangup', 'house_down', 'tag']
  const CHAPTER = [
    'Chapter Twelve',
    '',
    'The lamp on Writers\' Walk had been',
    'burning since the last chapter, and',
    'nobody on the street remembered who',
    'had lit it. Odette did. She kept',
    'every page she had ever written in',
    'a stack by the window, and tonight',
    'the stack was taller than the lamp.',
    '',
    '"Save it," she told herself. "Save',
    'it before the morning eats it."',
  ]
  const paintVim = (state) => {
    const id = state.scene?.id
    const si = ORDER.indexOf(id)
    const saved = si > 7 || (id === 'house_down' && state.beatIndex >= 1)
    const failed = !saved && si >= 1
    const on = TU.uBlink.value > 0.5
    vim.paint(`${failed}|${saved}|${on}`, (s) => {
      s.fill(' ', 'w', 'k')
      s.fill(' ', 'k', 'c', 0, 0, s.cols, 1)
      s.center(0, ' odette ─ 3141 ─ chapter12.txt ', 'k', 'c')
      CHAPTER.forEach((l, i) => s.put(0, 1 + i, l.slice(0, s.cols), i === 0 ? 'W' : 'w', 'k'))
      for (let r = 1 + CHAPTER.length; r < s.rows - 2; r++) s.cell(0, r, '~', 'B', 'k')
      s.fill(' ', 'k', 'w', 0, s.rows - 2, s.cols, 1)
      s.put(0, s.rows - 2, ' chapter12.txt [+]', 'k', 'w')
      s.put(s.cols - 10, s.rows - 2, '12,35  Bot', 'k', 'w')
      if (failed) {
        s.fill(' ', 'W', 'R', 0, s.rows - 1, s.cols, 1)
        s.put(0, s.rows - 1, '"chapter12.txt" E514: write error', 'W', 'R')
      } else if (saved) s.put(0, s.rows - 1, '"chapter12.txt" 412L, 8192B written', 'w', 'k')
      else s.put(0, s.rows - 1, '-- INSERT --', 'W', 'k')
      if (on && !failed) s.cell(35, 1 + 11, '█', 'W', 'k')
    })
  }

  // ================================================================ TERMINAL ROW + DEE'S OFFICE
  const dO = K.anchor('dee.office')
  const DW = 9
  const DD = 7
  const DFH = 3.8
  const dFront = dO.z + DD / 2
  const bash = new LiveScreen(56, 22)
  {
    const TERMS = [['xterm', 2001, 'g'], ['tmux', 2201, 'G'], ['screen', 2310, 'C'], ['login', 2040, 'w'], ['sshd: juno', 2044, 'W'], ['agetty tty2', 702, 'w'], ['script', 2400, 'G']]
    const SH = ['$ make -j8', '[ 42%] Building C object', '$ tail -n 3 build.log', 'ok', '$ ls ~/src', 'kc/  notes/  todo.txt', '$ uptime', ' 09:12 up 41 days', '$ _']
    let s0 = 0
    for (const [x, z, w, d, h, ry] of [
      [52, -128, 10, 12, 13, 0],
      [78, -128, 12, 12, 16.2, 0],
      [96, -128, 10, 12, 12, 0],
      [52, -96, 10, 10, 12.8, 0],
      [96, -95, 12, 10, 13, 0],
      [84, -118, 10, 8, 10, Math.PI],
      [102, -112, 8, 8, 9.6, Math.PI],
    ]) {
      const [name, pid, ink] = TERMS[s0]
      const seed = s0++
      win({
        x, z, ry, w, d, h: h + 0.6, cell: [0.3, 0.6], title: name, pid, bg: 'k', fg: ink, frame: 'w', single: true, roof: 'K', side: '▒', sideText: name, tfg: 'w', doorX: -w / 2 + w / Math.max(2, Math.round(w / 3)) / 2, pf: 'k', pb: 'w',
        body: (s) => {
          for (let r = 2; r < s.rows - 4; r++) s.fill(' ', ink, 'k', 1, r, s.cols - 2, 1)
          for (let r = 2; r < s.rows - 4; r++) s.put(2, r, SH[(r + seed * 3) % SH.length].slice(0, s.cols - 4), r % 2 ? 'w' : ink, 'k')
        },
      })
    }
    for (let z = -138; z < -86; z += 13) lamp(61.2, z, 4.2)
    lamp(70, -88, 4.2)
    lamp(dO.x - DW / 2 - 1.4, dO.z - 1.2, 3.8)

    // ---- Dee's office: the ground floor cut open, box for box with the default
    const F = fr(dO.x, H, dO.z, 0)
    const w = DW
    const d = DD
    const fh = DFH
    const t = 0.25
    const ext = R.wall
    const inn = R.wallIn
    F.skin(0, 0, -d / 2 + t / 2, w, fh, t, { all: ext, front: inn })
    F.skin(w / 2 - t / 2, 0, 0, t, fh, d, { all: ext, left: inn })
    F.skin(-w / 2 + t / 2, 0, -1.3, t, fh, 4.4, { all: ext, right: inn })
    F.skin(-w / 2 + t / 2, 0, 2.95, t, fh, 1.1, { all: ext, right: inn })
    F.skin(-w / 2 + t / 2, 2.5, 1.6, t, fh - 2.5, 1.6, { all: ext, right: inn })
    F.box(-w / 2 + 0.05, 0, 0.88, 0.1, 2.5, 0.1, { all: S.S('K') })
    F.box(-w / 2 + 0.05, 0, 2.32, 0.1, 2.5, 0.1, { all: S.S('K') })
    // the open door, glazed: SHELL on the glass
    const glass = S.scr(1.2, 2.4, 0.15, 0.3, (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'K', 'k')
      s.center(2, 'SHELL', 'W', 'k')
      s.center(3, 'pts/0', 'w', 'k')
    })
    F.box(-w / 2 + 0.6, 0, 0.95, 1.2, 2.4, 0.08, { front: glass, back: glass, all: S.S('K') }, -1.2)
    // south wall with the big window; the window sits behind her desk
    F.skin(-3.4, 0, d / 2 - t / 2, 2.2, fh, t, { all: ext, back: inn })
    F.skin(3.4, 0, d / 2 - t / 2, 2.2, fh, t, { all: ext, back: inn })
    F.skin(0, 0, d / 2 - t / 2, 4.6, 0.9, t, { all: ext, back: inn })
    F.skin(0, 3.1, d / 2 - t / 2, 4.6, fh - 3.1, t, { all: ext, back: inn })
    // venetian blinds: slats with gaps, so the camera sees out
    for (let k = 0; k < 11; k++) F.box(0, 0.98 + k * 0.2, d / 2 - 0.2, 4.5, 0.07, 0.11, { all: S.S('w'), top: S.S('W') })
    F.box(-2.25, 0.9, d / 2 - 0.2, 0.05, 2.2, 0.05, { all: S.S('K') })
    F.box(2.25, 0.9, d / 2 - 0.2, 0.05, 2.2, 0.05, { all: S.S('K') })
    // floor, ceiling and the inner walls: a TUI dialog (cyan title band near the ceiling)
    F.skin(0, 0, 0, w - 0.1, 0.06, d - 0.1, { all: null, top: R.floor })
    F.skin(0, fh, 0, w, 0.3, d, { all: ext, bottom: inn })
    F.skin(0, 0.06, -d / 2 + t + 0.01, w - 2 * t, fh - 0.06, 0.02, { all: null, front: inn })
    F.skin(w / 2 - t - 0.01, 0.06, 0, 0.02, fh - 0.06, d - 2 * t, { all: null, left: inn })
    const band = S.scr(w - 2 * t, 0.36, 0.15, 0.36, (s) => {
      s.fill(' ', 'k', 'c')
      s.center(0, ' juno@kernel-city: ~/cases/0001 ', 'k', 'c')
    })
    F.box(0, fh - 0.42, -d / 2 + t + 0.03, w - 2 * t, 0.36, 0.02, { front: band, all: null })
    // the storeys above: the bash session is their south face
    const side = B.sideS('k', '▒', d, 7.2, 0.4, 0.8, 'bash', 'w')
    F.box(0, fh + 0.3, 0, w, 7.2, d, { front: null, left: side, right: side, back: side, top: null, bottom: null })
    F.box(0, fh + 7.5, 0, w + 0.4, 0.6, d + 0.4, { all: S.S('w'), top: B.roofS('K', w + 0.4, d + 0.4, 'w') })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 7.2), bash.material({ side: THREE.FrontSide }))
    m.position.set(dO.x, H + fh + 0.3 + 3.6, dFront + 0.01)
    m.name = 'tm:dee.bash'
    K.root.add(m)
    // the extruded "$" on the roof, and a small one on the bracket over her door
    S.G.voxText('$', dO.x - 1.3, H + fh + 8.1, dO.z + 0.6, 0.32, 0.5, S.S('W'))
    F.box(-w / 2 - 0.6, 2.9, 1.6, 1.2, 0.1, 0.1, { all: S.S('K') })
    S.G.at(dO.x - w / 2 - 1.05, H + 1.95, dO.z + 1.6, Math.PI / 2)
    S.G.voxText('$', -0.4, 0, 0.05, 0.1, 0.1, S.S('Y'))
    S.G.reset()
    // the desk (navy, mustard top), lamp, in-tray, ink pad; her chair and the client's
    const D = fr(dO.x, H, dO.z + 1.6, 0)
    D.skin(0, 0, 0, 2.6, 0.76, 1.1, R.navy)
    D.skin(0, 0.76, 0, 2.7, 0.08, 1.2, { all: R.mustard, top: ['y', 'Y', '▄'] })
    D.skin(-0.8, 0.84, 0.1, 0.3, 0.06, 0.3, R.dark)
    D.skin(0.75, 0.84, -0.15, 0.14, 0.45, 0.14, R.dark)
    D.box(0.75, 1.24, -0.05, 0.5, 0.22, 0.32, { all: S.S('Y'), shade: { front: 1, back: 1, left: 1, right: 1, top: 1 } })
    const tray = S.scr(0.6, 0.42, 0.15, 0.14, (s) => s.fill('─', 'K', 'W'))
    D.box(0.15, 0.84, 0.05, 0.6, 0.18, 0.42, { top: tray, all: S.S('W') })
    D.skin(0, 0, 0.95, 0.62, 0.48, 0.6, R.grey)
    D.skin(0, 0.48, 1.22, 0.62, 0.75, 0.08, R.grey)
    D.skin(0, 0, -1.4, 0.62, 0.46, 0.6, R.pink)
    D.skin(0, 0.46, -1.68, 0.62, 0.62, 0.08, R.pink)
    // corkboard (east wall), filing cabinet, hat stand
    F.skin(w / 2 - t - 0.06, 1.0, -0.4, 0.08, 1.5, 2.6, R.navy)
    F.skin(w / 2 - t - 0.1, 1.06, -0.4, 0.04, 1.38, 2.48, { all: R.cork, left: null })
    // the corkboard: the case so far, pinned up as text-mode cards
    P.wall(F, 'left', w / 2 - t - 0.121, [-0.4 - 1.24, -0.4 + 1.24], [1.06, 2.44], null, (s) => {
      s.fill(' ', 'k', 'y')
      s.frame(0, 0, s.cols, s.rows, 'single', 'Y', 'y', 'CASE 0001', 'k', 'Y')
      const card = (c, r, wd, lines) => {
        s.fill(' ', 'k', 'W', c, r, wd, lines.length)
        lines.forEach((l, i) => s.put(c + 1, r + i, l.slice(0, wd - 2), 'k', 'W'))
        s.cell(c + wd - 1, r, '▪', 'y', 'W')
      }
      card(9, 1, 15, ['odette  3141', 'chapter12.txt'])
      card(9, 4, 15, ['save fails', 'no space?'])
    }, [0.1, 0.2])
    // her walls: shell history, numbered (`history`)
    const dPage = (from) => (s) => P.page(s, P.histLines(s.rows, from))
    P.wall(F, 'front', -d / 2 + t + 0.025, [-w / 2 + t, w / 2 - t], [0.06, fh], null, dPage(380))
    P.wall(F, 'left', w / 2 - t - 0.025, [-d / 2 + t, d / 2 - t], [0.06, fh], null, dPage(394))
    P.wall(F, 'right', -w / 2 + t + 0.012, [-d / 2 + t, d / 2 - t], [0.06, fh], [
      [-d / 2 + t, 0.85, 0.06, fh],
      [2.4, d / 2 - t, 0.06, fh],
      [0.85, 2.4, 2.5, fh],
    ], dPage(408))
    P.wall(F, 'back', d / 2 - t - 0.012, [-w / 2 + t, w / 2 - t], [0.06, fh], [
      [-w / 2 + t, -2.3, 0.06, fh],
      [2.3, w / 2 - t, 0.06, fh],
      [-2.3, 2.3, 0.06, 0.9],
      [-2.3, 2.3, 3.1, fh],
    ], dPage(422))
    // and outside, the scrollback runs on round the ground floor
    P.wall(F, 'left', -w / 2 - 0.012, [-d / 2, d / 2], [0, fh], [
      [-d / 2, 0.83, 0, fh],
      [2.37, d / 2, 0, fh],
      [0.83, 2.37, 2.5, fh],
    ], dPage(340))
    P.wall(F, 'front', d / 2 + 0.012, [-w / 2, w / 2], [0, fh], [
      [-w / 2, -2.3, 0, fh],
      [2.3, w / 2, 0, fh],
      [-2.3, 2.3, 0, 0.9],
      [-2.3, 2.3, 3.1, fh],
    ], dPage(354))
    const cab = S.scr(0.9, 1.4, 0.15, 0.35, (s) => {
      s.fill(' ', 'k', 'K')
      for (let r = 0; r < s.rows; r++) s.frame(0, r, s.cols, 1, 'single', 'w', 'K')
      for (let r = 0; r < s.rows; r++) s.center(r, '▪', 'Y', 'K')
    })
    F.box(w / 2 - 0.9, 0, -d / 2 + 0.7, 0.9, 1.4, 0.7, { front: cab, all: S.S('K') })
    F.skin(-w / 2 + 0.7, 0, -0.4, 0.1, 1.8, 0.1, R.dark)
    F.skin(-w / 2 + 0.7, 0, -0.4, 0.5, 0.06, 0.5, R.dark)
    B.shadow(F.foot(0, 0, w, d))

    // ---- the switchboard kiosk at the corner: the TTY switch, pts/0 lit
    const SW = fr(88, H, -86.5, 0)
    const swf = S.scr(3.6, 2.4, 0.15, 0.3, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'k', 'w', 'TTY SWITCH', 'W', 'b')
      const P = ['pts/0', 'pts/1', 'pts/2', 'pts/3', 'pts/4', 'pts/5']
      P.forEach((p, i) => s.put(2 + (i % 3) * 7, 2 + Math.floor(i / 3) * 2, p, i === 0 ? 'k' : 'K', i === 0 ? 'Y' : 'w'))
      s.put(2, 6, 'tty1─6  ▲ 2048', 'b', 'w')
    })
    SW.box(0, 0, 0, 3.6, 2.4, 1.2, { front: swf, all: B.sideS('b', '▓', 1.2, 2.4) })
    SW.box(0, 2.4, 0, 4.0, 0.3, 1.6, { all: S.S('w'), top: S.S('K') })
    B.shadow(SW.foot(0, 0, 3.6, 1.2), 1.0)
  }
  // what Dee has typed by each scene (the investigation, in order)
  const HISTORY = [
    ['cold_open', []],
    ['failed_save', []],
    ['books', ['$ df -h /', 'Filesystem      Size  Used Avail Use%', '/dev/nvme0n1p2  100G   95G     0 100%', '$ sudo du -shx /', '64G     /', '$ sudo dmesg | grep -iE \'i/o error|nvme\'', '[    1.214503] nvme nvme0: pci function']],
    ['janitor', ['$ ls -lh /var/log | grep gabby', '-rw-r----- 1 gabby adm   0 gabby.log', '-rw-r----- 1 gabby adm 2.1G gabby.log.1.gz', '$ ln draft.txt nickname.txt']],
    ['not_its_name', ['$ ls -li draft.txt nickname.txt', '2883614 -rw-r--r-- 2 juno draft.txt']],
    ['newsstand', ['$ sudo ls /proc/1312/fd', '0  1  2  3', '$ sudo readlink /proc/1312/fd/3', '/var/log/gabby.log.1 (deleted)']],
    ['hangup', ['$ grep SigCgt /proc/1312/status', 'SigCgt: 0000000000004001', '$ sudo kill -HUP 1312']],
    ['house_down', ['$ df -h /', '/dev/nvme0n1p2  100G   64G   31G  68%']],
    ['tag', ['$ sudoedit /etc/logrotate.d/gabbyd', '    postrotate kill -HUP gabbyd']],
  ]
  const paintBash = (state) => {
    const id = state.scene?.id
    const upto = Math.max(0, HISTORY.findIndex(([sc]) => sc === id))
    const lines = []
    for (let i = 0; i <= upto; i++) for (const l of HISTORY[i][1]) lines.push(l)
    const on = TU.uBlink.value > 0.5
    bash.paint(`${upto}|${on}`, (s) => {
      s.fill(' ', 'w', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'w', 'k')
      s.center(0, ' bash ─ 2048 ─ juno@kernel-city: ~ ', 'k', 'w')
      const room = s.rows - 3
      const shown = lines.slice(-room)
      shown.forEach((l, i) => {
        const cmd = l.startsWith('$ ')
        s.put(1, 1 + i, l.slice(0, s.cols - 2), cmd ? 'W' : 'w', 'k')
        if (cmd) s.put(1, 1 + i, '$', 'G', 'k')
        // the accent: 100%, (deleted)
        for (const hot of ['100%', '(deleted)', 'ENOSPC']) {
          const k = l.indexOf(hot)
          if (k >= 0) s.put(1 + k, 1 + i, hot, 'W', 'R')
        }
      })
      const pr = 1 + shown.length
      s.put(1, pr, '$ ', 'G', 'k')
      if (on) s.cell(3, pr, '█', 'W', 'k')
      s.fill('─', 'K', 'k', 1, s.rows - 2, s.cols - 2, 1)
      s.put(2, s.rows - 2, ' pts/0 ', 'k', 'w')
      s.put(s.cols - 14, s.rows - 2, ' juno · 2048 ', 'k', 'w')
    })
  }

  // ================================================================ GATED ESTATES (cgroups)
  {
    const comps = [
      [134, -134, 'system.slice'],
      [176, -134, 'user.slice'],
      [134, -100, 'init.scope'],
      [176, -100, 'machine.slice'],
    ]
    comps.forEach(([cx, cz, name], ci) => {
      const F = fr(cx, H, cz, 0)
      const w = 34
      const d = 24
      const gateSide = cz < -117 ? 1 : -1
      GF.rect(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, (c, r) => GF.cell(c, r, (c + r) % 2 ? '·' : ' ', 'g', 'k'))
      GF.frameAt(cx - w / 2 + 0.6, cz - d / 2 + 1.2, cx + w / 2 - 0.6, cz + d / 2 - 1.2, 'double', 'G', 'k', name, 'k', 'G')
      const wallS = B.sideS('K', '▒', 4, 3.4, 0.4, 0.8)
      const wl = { all: wallS, top: S.S('w'), bottom: null }
      F.box(0, 0, -gateSide * d / 2, w, 3.4, 0.14, wl)
      F.box(-w / 2, 0, 0, 0.14, 3.4, d, wl)
      F.box(w / 2, 0, 0, 0.14, 3.4, d, wl)
      F.box(-w / 4 - 1.6, 0, (gateSide * d) / 2, w / 2 - 3.2, 3.4, 0.14, wl)
      F.box(w / 4 + 1.6, 0, (gateSide * d) / 2, w / 2 - 3.2, 3.4, 0.14, wl)
      // gate posts with their meters (memory, cpu)
      for (const s of [-1, 1]) {
        F.box(s * 1.9, 0, (gateSide * d) / 2, 0.6, 4.2, 0.6, { all: S.S('w') })
        const met = S.scr(0.5, 0.8, 0.125, 0.2, (sc) => {
          sc.fill(' ', 'k', 'w')
          sc.put(0, 0, s < 0 ? 'mem' : 'cpu', 'k', 'w')
          sc.put(0, 1, s < 0 ? '███▓' : '██░░', s < 0 ? 'r' : 'g', 'w')
          sc.put(0, 2, s < 0 ? ' 78%' : ' 31%', 'k', 'w')
        })
        F.box(s * 1.9, 2.2, (gateSide * d) / 2 + gateSide * 0.34, 0.5, 0.8, 0.12, gateSide > 0 ? { front: met, all: S.S('w') } : { back: met, all: S.S('w') })
      }
      // inside: processes numbered from 1 (a PID namespace each), and the "1" statue
      for (let k = 0; k < 3; k++) {
        const hx = -11 + k * 11
        win({ x: cx + hx, z: cz - gateSide * 4, ry: gateSide > 0 ? 0 : Math.PI, w: 6, d: 6, h: 6.2, title: `pid ${k + 1}`, bg: ['w', 'c', 'w', 'K'][ci], fg: 'k', frame: 'W', lit: 0.5, seed: ci * 10 + k + 200, doorX: -1.2, plate: String(k + 1) })
      }
      F.skin(0, 0, gateSide * 3, 1.4, 1.0, 1.4, R.grey)
      S.G.at(cx, H + 1.0, cz + gateSide * 3, gateSide > 0 ? 0 : Math.PI)
      S.G.voxText('1', -0.6, 0, 0.1, 0.15, 0.2, S.S('Y'))
      S.G.reset()
      for (const tx of [-14, 14]) tree(F.world(tx, 0, gateSide * 6))
    })
  }

  // a tree: the take has none, so a ▓ canopy on a stub (green is free in the palette)
  function tree(p, k = 1) {
    const F = fr(p.x, H, p.z, 0)
    F.skin(0, 0, 0, 0.3 * k, 1.6 * k, 0.3 * k, R.dark)
    F.skin(0, 1.6 * k, 0, 2.6 * k, 2.4 * k, 2.6 * k, R.green)
    B.shadow(F.foot(0, 0, 2.6 * k, 2.6 * k), 1.0)
  }

  // ================================================================ SUMMIT GREEN, BACKGROUND TOWN
  {
    for (let k = 0; k < 14; k++) {
      const x = -34 + hash(k * 3.1) * 70
      const z = -132 + hash(k * 5.7) * 40
      if (Math.abs(x) < 7) continue
      if (Math.hypot(x / 30, (z + 158) / 24) < 1) continue
      tree(new THREE.Vector3(x, H, z), 0.8 + hash(k) * 0.5)
    }
    const NAMES = ['dbus 412', 'udevd 288', 'postfix 1520', 'cupsd 733', 'Xorg 1101', 'pulse 1990', 'ntpd 640', 'rsyslog 591', 'smbd 1204', 'dhcpcd 377', 'nginx 1410', 'redis 1450', 'mysqld 1460', 'php-fpm 1470', 'gdm 1180', 'kworker 1', 'cron 611', 'exim 1530']
    const PAL2 = [['b', 'B'], ['c', 'C'], ['k', 'g'], ['K', 'w'], ['b', 'W'], ['y', 'Y'], ['c', 'W'], ['k', 'C']]
    for (let k = 0; k < 70; k++) {
      const x = -200 + hash(k * 1.7) * 400
      const z = -214 + hash(k * 2.9) * 70
      if (Math.hypot(x / 34, (z + 158) / 28) < 1) continue
      if (z > -146 && Math.abs(x) < 200) continue
      const w = 6 + hash(k * 4.1) * 8
      const d = 6 + hash(k * 6.3) * 6
      const h = 6 + hash(k * 8.9) * 10 + 1.3
      const [bg, fr2] = PAL2[k % PAL2.length]
      const nm = NAMES[k % NAMES.length]
      win({
        x, z, ry: (hash(k * 9.9) - 0.5) * 0.2, w, d, h, bg, frame: fr2, roof: fr2, cell: [0.8, 1.6], doorX: false, shadow: true,
        face: (s) => {
          s.fill(' ', fr2, bg)
          s.frame(0, 0, s.cols, s.rows, k % 2 ? 'double' : 'single', fr2, bg)
          s.center(0, ` ${nm} `, 'k', fr2 === 'W' ? 'w' : fr2)
          for (let r = 2; r < s.rows - 1; r += 2)
            for (let c = 2; c < s.cols - 2; c++) {
              if (c % 3 === 1) continue
              const on = hh(k * 91 + r * 13 + Math.floor(c / 3) * 7) < 0.42
              s.cell(c, r, on ? '▀' : '▄', on ? 'Y' : 'k', bg === 'k' ? 'K' : bg)
            }
        },
      })
    }
    for (let x = -36; x <= 36; x += 18) lamp(x, -88, 4)
    lamp(-5.5, -120, 4)
    lamp(5.5, -110, 4)
  }

  // ================================================================ INIT HILL (PID 1)
  const ringFields = []
  {
    // stacked card contours as stepped text-mode rings: each level its own field,
    // cells outside the ellipse left as holes
    HILL.rings.forEach(([rx, rz], i) => {
      const y = H + (i + 1) * 3
      const T = new TextField(HILL.x - rx, HILL.z - rz, HILL.x + rx, HILL.z + rz, 0.6, 1.2, y + 0.004)
      for (let r = 0; r < T.rows; r++)
        for (let c = 0; c < T.cols; c++) {
          const x = T.cx(c)
          const z = T.cz(r)
          const e = Math.hypot((x - HILL.x) / rx, (z - HILL.z) / rz)
          if (e > 1) continue
          const edge = e > 0.93
          T.cell(c, r, edge ? '▓' : i % 2 ? '▒' : '░', edge ? 'W' : 'B', i % 2 ? 'b' : 'b')
        }
      if (i === HILL.rings.length - 1) T.textAt(HILL.x - 9, HILL.z + 9.5, ' /sbin/init · PID 1 ', 'k', 'W')
      ringFields.push(T)
      // the ring's side: a 3 m band of ▓, the section shading of the take
      const side = B.once('hillside', () =>
        S.scr(3, 3, 0.4, 0.75, (s) => {
          s.fill('▓', 'w', 'K')
          s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
        }),
      )
      const N = 64
      for (let k = 0; k < N; k++) {
        const a0 = (k / N) * Math.PI * 2
        const a1 = ((k + 1) / N) * Math.PI * 2
        const p0 = [HILL.x + Math.cos(a0) * rx, HILL.z + Math.sin(a0) * rz]
        const p1 = [HILL.x + Math.cos(a1) * rx, HILL.z + Math.sin(a1) * rz]
        // outward-facing: wind so the front is outside
        S.G.quad([p1[0], y - 3, p1[1]], [p0[0], y - 3, p0[1]], [p0[0], y, p0[1]], [p1[0], y, p1[1]], side)
      }
    })
    const top = H + 12
    // the manor: init, a white window with "1" over the door
    win({
      x: 3, z: -159, w: 13, d: 8, h: 9.1, y: top, title: '/sbin/init', pid: 1, bg: 'W', fg: 'k', frame: 'w', lit: 0.8, seed: 1, doorX: 0, pf: 'W', pb: 'b', shadow: false,
    })
    S.G.voxText('1', 3 - 0.5, top + 4.6, -159 + 4.5, 0.14, 0.3, S.S('b'))
    // the ring of keys (unit files) over the door: a ring of ▪ in yellow
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      S.G.box(3 + Math.cos(a) * 0.75 - 0.06, top + 7.3 + Math.sin(a) * 0.75 - 0.06, -159 + 4.25, 3 + Math.cos(a) * 0.75 + 0.06, top + 7.3 + Math.sin(a) * 0.75 + 0.06, -159 + 4.4, { all: S.S('Y') })
    }
    // weathervane "1"
    S.G.box(5.5 - 0.06, top + 9.1, -160 - 0.06, 5.5 + 0.06, top + 12.3, -160 + 0.06, { all: S.S('K') })
    S.G.voxText('1', 5.5 - 0.6, top + 12.0, -160 + 0.06, 0.15, 0.12, S.S('Y'))
    // the ORPHANAGE wing
    win({ x: -9.5, z: -158.5, y: top, w: 9.6, d: 4.6, h: 4.0, title: 'ORPHANAGE', bg: 'w', fg: 'k', frame: 'W', lit: 0.6, seed: 3, doorX: false, shadow: false })
    lamp(3 - 5.5, -159 + 5.5, 3.6)
    lamp(3 + 5.5, -159 + 5.5, 3.6)
  }

  // ================================================================ LIBRARY LANE
  {
    // racks of shared books (libraries): navy cases, ▌ spines, a mustard cap
    const caseS = [0, 1, 2, 3].map((v) => S.scr(3.6, 2.3, 0.15, 0.2556, (s) => books(s, 50 + v * 11)))
    let i = 0
    for (let x = -206; x < 206; x += 7.5) {
      i++
      if (x > -160 && x < -152) continue
      if (x > -75 && x < -64) continue
      if (x > -5 && x < 5) continue
      if (x > 60 && x < 70) continue
      if (x > 150 && x < 160) continue
      const F = fr(x, H, Z.laneN + 0.2, 0)
      F.box(0, 0, 0, 3.6, 2.3, 0.7, { front: caseS[i % 4], all: B.sideS('b', '▓', 0.7, 2.3), bottom: null })
      F.box(0, 2.3, 0.05, 4.0, 0.18, 1.0, { all: S.S('y'), top: S.S('Y') })
      B.shadow(F.foot(0, 0, 3.6, 0.7), 1.0)
    }
    for (let x = -204; x < 206; x += 13.2) lamp(x + 1.1, -76.5, 4.4)
    // the plaque, said once: numbers differ on other machines
    const F = fr(-136.4, H, -77.5, 0)
    F.box(0, 0, 0, 0.3, 1.25, 0.3, { all: S.S('K') })
    const pq = S.scr(3.2, 1.3, 0.1, 0.26, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'double', 'k', 'w', 'LIFT NUMBERS: x86-64', 'W', 'b')
      s.center(1, 'Numbers differ on other machines.', 'k', 'w')
      s.center(2, 'On arm64, unlinkat is 35.', 'k', 'w')
      s.center(3, '263 here.', 'b', 'w')
    })
    F.box(0, 1.25, 0.2, 3.2, 1.3, 0.1, { front: pq, back: B.sideS('w', '▓', 3.2, 1.3), all: S.S('w') })
  }

  // ================================================================ THE TALKING CLOCK (vDSO)
  {
    const F = fr(40, H, -84, 0)
    F.box(0, 0, 0, 1.6, 0.6, 1.6, { all: S.S('K'), top: S.S('k') })
    F.box(0, 0.6, 0, 0.7, 4.4, 0.7, { all: B.sideS('b', '▓', 0.7, 4.4) })
    const face = S.scr(3.1, 3.1, 0.1938, 0.3875, (s) => {
      s.fill(' ', 'k', 'y')
      s.frame(0, 0, s.cols, s.rows, 'double', 'Y', 'y', 'vDSO', 'k', 'Y')
      s.center(s.rows - 1, ' clock_gettime ', 'k', 'Y')
    })
    F.box(0, 5.0, 0, 3.1, 3.1, 0.7, { front: face, back: face, all: S.S('y') })
    F.box(0, 8.1, 0, 3.3, 0.3, 0.9, { all: S.S('K'), top: S.S('Y') })
    B.shadow(F.foot(0, 0, 1.6, 1.6), 1.0)
  }

  // ================================================================ THE BORDER: ╔═╗ along the lip, menu-bar gates
  {
    const W = S.S('W')
    const RZ = Z.edge - 0.35
    const rail = (ax, az, bx, bz) => {
      const t = 0.13
      for (const hgt of [0.2, 0.44]) S.G.box(Math.min(ax, bx) - t / 2, H + hgt, Math.min(az, bz) - t / 2, Math.max(ax, bx) + t / 2, H + hgt + t, Math.max(az, bz) + t / 2, { all: W, bottom: null })
      const len = Math.hypot(bx - ax, bz - az)
      const n = Math.max(1, Math.round(len / 2.4))
      const along = Math.abs(bx - ax) > Math.abs(bz - az)
      for (let i = 0; i <= n; i++) {
        const x = ax + ((bx - ax) * i) / n
        const z = az + ((bz - az) * i) / n
        for (const o of [-0.12, 0.12]) {
          const px = along ? x + o : x
          const pz = along ? z : z + o
          S.G.box(px - 0.045, H, pz - 0.045, px + 0.045, H + 0.6, pz + 0.045, { all: W, bottom: null })
        }
      }
    }
    const gates = [...LIFTS].sort((a, b) => a.x - b.x)
    let rx = -XW + 0.3
    // runs only where the gates are far apart: the short stubs between close
    // lifts would stand across the cast at the railing (the hold on Dee between
    // lifts 89 and 137 in not_its_name looks straight through one)
    for (const g of gates) {
      if (g.x - 1.75 > rx + 4) rail(rx, RZ, g.x - 1.75, RZ)
      rx = g.x + 1.75
    }
    rail(rx, RZ, XW - 0.3, RZ)
    rail(-XW + 0.3, RZ, -XW + 0.3, Z.back + 0.3)
    rail(XW - 0.3, RZ, XW - 0.3, Z.back + 0.3)
    rail(-XW + 0.3, Z.back + 0.3, XW - 0.3, Z.back + 0.3)
    // the lip itself: a white ═ band over the cliff's top edge
    const lip = S.scr(8, 0.25, 0.4, 0.25, (s) => s.fill('═', 'W', 'K'))
    for (let x = -XW; x < XW; x += 8) S.G.box(x, H - 0.05, Z.edge - 0.25, x + 8, H + 0.07, Z.edge + 0.2, { top: lip, front: S.S('K'), all: null })
    // every lift's gate: ║ posts, a menu-bar header (number in yellow, name black on cyan),
    // the gangplank out to the cage, and the pulley arm the cable hangs from
    const plank = S.scr(2.2, 1.1, 0.2, 0.275, (s) => {
      s.fill('═', 'K', 'k')
      s.fill('▀', 'Y', 'k', 0, 0, s.cols, 1)
    })
    for (const g of LIFTS) {
      const gx = g.x
      for (const sx of [-1.75, 1.75]) for (const o of [-0.12, 0.12]) S.G.box(gx + sx + o - 0.05, H, RZ - 0.05, gx + sx + o + 0.05, H + 3.4, RZ + 0.05, { all: W, bottom: null })
      const sign = S.scr(3.9, 0.9, 0.15, 0.3, (s) => {
        s.fill(' ', 'k', 'c')
        const lbl = ` ${g.n} `
        const tot = lbl.length + 1 + g.name.length
        const c0 = Math.floor((s.cols - tot) / 2)
        s.put(c0, 1, lbl, 'Y', 'b')
        s.put(c0 + lbl.length + 1, 1, g.name, 'k', 'c')
        s.fill('▀', 'W', 'c', 0, 0, s.cols, 1)
        s.fill('▄', 'K', 'c', 0, 2, s.cols, 1)
      })
      S.G.box(gx - 1.95, H + 3.4, RZ - 0.2, gx + 1.95, H + 4.3, RZ + 0.2, { front: sign, back: sign, all: S.S('c') })
      S.G.box(gx - 0.1, H + 4.0, RZ + 0.2, gx + 0.1, H + 4.2, Z.edge + 1.95, { all: S.S('K') })
      S.G.box(gx - 0.22, H + 3.82, Z.edge + 1.62, gx + 0.22, H + 4.06, Z.edge + 1.98, { all: S.S('W') })
      S.G.box(gx - 1.1, H - 0.05, Z.edge - 0.1, gx + 1.1, H + 0.07, Z.edge + 1.0, { top: plank, all: S.S('K') })
      // the concierge booth (libc) east of the gate: a counter window with its wrapper
      const bx = gx + (g.group === 'file' ? 2.7 : 2.2)
      const C = fr(bx, H, -68.0, 0)
      const cf = S.scr(1.5, 1.1, 0.1, 0.275, (s) => {
        s.fill(' ', 'k', 'w')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'w', 'libc', 'W', 'b')
        s.center(1, `${g.name}()`.slice(0, s.cols - 2), 'k', 'w')
        s.center(2, `errno`, 'K', 'w')
      })
      C.box(0, 0, 0, 1.5, 1.1, 1.1, { front: cf, all: B.sideS('w', ' ', 1.1, 1.1), bottom: null })
      C.box(0, 1.1, 0, 1.6, 0.08, 1.2, { all: S.S('K') })
      for (const s of [-1, 1]) C.box(s * 0.7, 1.1, -0.5, 0.1, 1.3, 0.1, { all: S.S('K') })
      const awn = B.once('awning', () => S.scr(1.7, 1.6, 0.34, 0.4, (s) => s.fill((c) => (c % 2 ? '█' : '▓'), 'Y', 'y')))
      C.box(0, 2.4, 0, 1.7, 0.16, 1.6, { top: awn, all: S.S('y') })
    }
  }

  // ================================================================ THE CUT SECTION: west, east, north faces
  {
    const BOT = Y.base
    const sec = (w, h, cw, ch, label, sub) =>
      S.scr(w, h, cw, ch, (s) => {
        s.fill(' ', 'W', 'b')
        const grad = Math.min(8, Math.floor(s.rows / 3))
        for (let r = s.rows - grad; r < s.rows; r++) {
          const k = r - (s.rows - grad)
          s.fill(['▓', '▒', '░', '░', ' ', ' ', ' ', ' '][k] ?? ' ', 'b', 'k', 0, r, s.cols, 1)
        }
        s.frame(1, 1, s.cols - 2, Math.max(3, s.rows - grad - 1), 'double', 'W', 'b', label, 'b', 'W')
        if (sub) s.center(Math.floor((s.rows - grad) / 2), sub, 'W', 'b')
      })
    const side = sec(Z.edge - Z.back, H - BOT, 4.8, 4.8, 'USER SPACE', 'ring 3 · one window per process')
    // west face reads from the west, east from the east
    S.G.quad([-XW, BOT, Z.back], [-XW, BOT, Z.edge], [-XW, H, Z.edge], [-XW, H, Z.back], side, 0.92)
    S.G.quad([XW, BOT, Z.edge], [XW, BOT, Z.back], [XW, H, Z.back], [XW, H, Z.edge], side, 0.92)
    const back = sec(2 * XW, H - BOT, 6, 4.8, 'USER SPACE · THE HEIGHTS', '/home  /var  /etc  /usr  /proc')
    S.G.quad([XW, BOT, Z.back], [-XW, BOT, Z.back], [-XW, H, Z.back], [XW, H, Z.back], back, 0.8)
  }

  // ================================================================ SIGNPOSTS (directory entries) + their wires
  // heights.signs.js: the plan's signs, its one wire mesh, the struck wreck and
  // the sockets, claimed and redrawn as live directory-entry boards and dashed links
  const SG = buildSigns(K)
  const signs = SG.signs

  // ================================================================ CHIMNEYS: columns of log characters
  {
    const tape = plan.find('chimney-tape')
    if (tape) {
      K.claim('chimney-tape')
      const at = new CellAtlas(1, 64)
      const s = at.alloc(1, 64, 0)
      const txt = 'tick·ok·4096·hi!·la·la·still·here·fd3·ok·tick·4096·chat·'.split('')
      for (let r = 0; r < 64; r++) s.cell(0, r, txt[r % txt.length], r % 9 === 0 ? 'Y' : 'W', 'k')
      const tex = at.texture(THREE, R0, { repeat: true, mips: false })
      tex.magFilter = THREE.NearestFilter
      const src = tape.material
      const mat = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
        vertexShader: src.vertexShader,
        fragmentShader: /* glsl */ `
          #include <common>
          #include <fog_pars_fragment>
          uniform sampler2D uTape; uniform float uTime;
          varying vec2 vUv;
          void main() {
            float t = floor(uTime * 12.0) / 12.0;
            vec4 c = texture2D(uTape, vec2(vUv.x, fract(vUv.y * 12.0 / 64.0 - t * 0.04)));
            if (c.r + c.g + c.b < 0.05) discard;
            gl_FragColor = vec4(c.rgb * (1.0 - 0.6 * vUv.y), 1.0);
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`,
        side: THREE.DoubleSide,
        fog: true,
      })
      mat.uniforms.uTime = TU.uTime
      mat.uniforms.uTape = { value: tex }
      mat.toneMapped = false
      const m = new THREE.Mesh(tape.geometry, mat)
      m.frustumCulled = false
      m.name = 'tm:chimney-columns'
      K.root.add(m)
    }
  }

  // ================================================================ finish: ground, skin, drop the plan's Heights
  B.paintShadows()
  B.paintPools()
  K.root.add(GF.mesh())
  for (const T of ringFields) K.root.add(T.mesh())
  const sk = B.skinMesh()
  if (sk) K.root.add(sk)
  // everything north of the lip is built here: the fallback skin draws none of it
  K.skin('heights', { drop: () => true })

  K.onUpdate((state) => {
    paintGabby(state)
    paintBash(state)
    paintVim(state)
  })
  K.onSync(SG.sync)
  return { gLog, bash, vim, field: GF, signs }
}
