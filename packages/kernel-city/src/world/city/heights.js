// The Heights (user space, y = 40) in Brass & Pneumatics (design/CLOCKWORK.md):
// Process Row, a gaslit city of brick and cream stucco terraces on top of the
// great wall, one house per process with its PID in an enamel oval over the
// door and a frontage picked from the PID (gilt-fascia shop, mews arch, plain
// sash). Districts: Daemon Row (shuttered daemons, Gabby's shop), Writers'
// Walk (narrow gabled houses, Odette's study), Terminal Row (chambers and
// Dee's office), the Gated Estates (walled compounds with cgroup meters on
// the gates), Init Hill (the Italianate manor of PID 1), Library Lane (book
// barrows under gas lamps) and the Talking Clock (a cast-iron pillar clock).
// The three hero interiors (Dee's office, Gabby's parlour, Odette's study)
// stay cut open exactly where they were: scenes put cameras inside them.
//
// Same map, anchors and out-lists as before (layout.js; CLOCKWORK.md §8):
// out.signSpots, out.switchboard, out.talkingClock, out.timerClock,
// out.deeWindow, out.blindsRect, out.studyLamp, out.lampsH, out.chimneys.
import * as THREE from 'three'
import { P, C, M, box, cyl, roof, FONTS, fit, hash, clockCtx, glyphGeo } from './kit.js'
import { frame } from './bldg.js'
import { Y, Z, XW, LIFTS, HILL } from './layout.js'
import { quad } from './ground.js'
import { addNS, bankersLamp, fingerpost, frameT, procHouse, win, door, meter, pidOval, fascia, balcony, planeTree, railing, bench, barrow, streetPlate, skyline, gableGeo, tubeAlong, STONE, STONE2, BRICKS, STUCCO, FASCIA, RUST, WIN_HOT } from './heights.parts.js'

const H = Y.heights
const SETTS = '#C4BCAE'
const KERB = 0x9c9588 // kerbs darker than the dressings: a wet kerb edge-on to the lens otherwise reads as a white streak
const GAS2 = new THREE.Color(2.0, 1.35, 0.7) // an indoor gas globe: blooms a little
// lawn: the oak material (no wet sheen; the grain reads as mown stripes) tinted over unity to grass green
const LAWN = new THREE.Color(0.4, 1.35, 0.6)
const LAWN2 = new THREE.Color(0.36, 1.25, 0.55)
// a frame whose facade is the +z face of a footprint centred (cx, cz), depth d, turned ry
const frontT = (c, cx, cz, d, ry = 0, y = H) => frameT(c, cx + Math.sin(ry) * (d / 2), y, cz + Math.cos(ry) * (d / 2), ry)

export function buildHeights(B, A, out) {
  out.lampsH = out.lampsH || []
  out.chimneys = out.chimneys || []
  out.signSpots = {}
  const c = clockCtx(B, out)
  // oak (doors, joinery, desks, barrows, trunks) casts no shadow: one draw call fewer in the shadow pass
  const add0 = c.add
  c.add = (key, g, m, color) => (key === 'oak' ? [g].flat().forEach((x) => addNS(c, 'oak', x, m, color)) : add0(key, g, m, color))
  const W0 = frameT(c, 0, H, 0, 0) // world-aligned at street level
  const lamp = (x, z, ry = 0) => c.lamp(x, H, z, ry)
  const LIFT1 = LIFTS.find((l) => l.n === 1).x

  // ------------------------------------------------------------ streets: setts, stone kerbs (the plateau's flags are the pavements)
  const streets = [
    [-196, -104, -121, -114], // Log Street (Daemon Row)
    [LIFT1 - 3.5, LIFT1 + 3.5, -114, Z.laneN], // Gabby's street, down to lift 1
    [-74, -66, -140, Z.laneN], // Writers' Walk
    [-104, -88.2, -93, -86], // its cross lane (Odette's house stands at its east end)
    [-79.8, -36, -93, -86],
    [62, 68, -140, Z.laneN], // Terminal Row
    [44, 110, -110, -103],
    [-4, 4, -136, Z.laneN], // the avenue up to Init Hill
    [-40, 44, -93, -86],
    [152, 158, -150, Z.laneN], // Gated Estates roads
    [112, 200, -119, -113],
  ]
  // setts tinted warm grey: the texture's blue cast reads neutral by day and blue-grey under the moon
  for (const [x0, x1, z0, z1] of streets) B.geo('cobble', quad(x0, x1, z0, z1, H + 0.02), SETTS, { shadow: false })
  // kerbs along each long edge, broken where another street crosses it
  const cuts = (along, lo, hi, line, self) => {
    let segs = [[lo, hi]]
    for (const s of streets) {
      if (s === self) continue
      const [a0, a1, b0, b1] = along === 'x' ? [s[0], s[1], s[2], s[3]] : [s[2], s[3], s[0], s[1]]
      if (line < b0 - 0.3 || line > b1 + 0.3) continue
      segs = segs.flatMap(([p, q]) => (a1 <= p || a0 >= q ? [[p, q]] : [[p, Math.min(q, a0)], [Math.max(p, a1), q]].filter(([u, v]) => v - u > 0.3)))
    }
    return segs
  }
  for (const s of streets) {
    const [x0, x1, z0, z1] = s
    const alongX = x1 - x0 > z1 - z0
    if (alongX) {
      for (const [z, k] of [[z0, 1], [z1, -1]]) for (const [a, b] of cuts('x', x0, x1, z, s)) c.add('stone', box(b - a, 0.1, 0.3), M((a + b) / 2, H + 0.05, z + k * 0.15), KERB)
    } else {
      for (const [x, k] of [[x0, 1], [x1, -1]]) for (const [a, b] of cuts('z', z0, z1, x, s)) c.add('stone', box(0.3, 0.1, b - a), M(x + k * 0.15, H + 0.05, (a + b) / 2), KERB)
    }
  }
  // Library Lane: a paler flag promenade, its kerb broken at the street mouths
  B.geo('flags', quad(-XW, XW, Z.laneN, Z.edge, H + 0.02), '#c8c0b0', { shadow: false })
  {
    const mouths = streets.filter((s) => s[3] === Z.laneN).map((s) => [s[0], s[1]]).sort((a, b) => a[0] - b[0])
    let x = -XW
    for (const [a, b] of [...mouths, [XW, XW]]) {
      if (a - x > 0.3) c.add('stone', box(a - x, 0.12, 0.3), M((a + x) / 2, H + 0.06, Z.laneN - 0.15), KERB)
      x = b
    }
  }

  // ------------------------------------------------------------ Init Hill: the manor of PID 1
  initHill(B, c, A, out, lamp)
  hillLawns(B, c)

  // ------------------------------------------------------------ Daemon Row
  // north terrace fronting south on Log Street; Gabby's shop sits at lift 1's x
  {
    const zF = -121.5 // front line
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
    const NORTH = [
      ['systemd-journald', 245], ['udevd', 388], ['dbus-daemon', 455], ['rsyslogd', 520], ['cron', 611], ['NetworkManager', 690],
      [null, 1312], ['sshd', 742], ['avahi-daemon', 811], ['cupsd', 903], ['polkitd', 1022], ['ntpd', 1144], ['atd', 1203], ['snapd', 1290],
    ]
    const shut = ['#2E3B33', '#3A4250', '#2B3440', '#3C3A2E']
    xs.forEach((x0, i) => {
      const x = x0 + shift
      if (i === gabbyIdx) return
      const [name, pid] = NORTH[(i - gabbyIdx + 6 + NORTH.length) % NORTH.length]
      const T = frameT(c, x, H, zF, 0)
      procHouse(T, {
        ends: i === 0 ? 'x0' : i === xs.length - 1 ? 'x1' : null,
        x0: -3.2, x1: 3.2, pid, name, n: 3, D: 12, meter: true, shutters: shut[i % shut.length], litP: 0.5,
        stucco: hash(pid * 1.3) < 0.45 ? 'full' : undefined, balconies: 0.2,
      }, out)
    })
    // Gabby's shop (gabbyd, PID 1312): the parlour cut open in plan
    gabbyHouse(B, c, A, LIFT1, zF, out)

    // south terrace (fronting north onto Log Street), leaving Gabby's street and Rota's yard
    const SOUTH = [['acpid', 1401], ['irqbalance', 1437], ['smartd', 1474], ['thermald', 1511], ['chronyd', 1548], ['bluetoothd', 1585], ['upowerd', 1622], ['containerd', 1700], ['ModemManager', 1777], ['colord', 1801]]
    let k = 0
    for (let x = -186; x < -106; x += 6.4) {
      if (x > LIFT1 - 7 && x < LIFT1 + 7) continue // Gabby's street
      if (x > LIFT1 + 4 && x < LIFT1 + 26) continue // Rota's yard
      const [name, pid] = SOUTH[k % SOUTH.length]
      const T = frameT(c, x, H, -113.5, Math.PI)
      const end = Math.abs(x - -109.2) < 0.5 ? 'x0' : Math.abs(x + 186) < 0.5 || Math.abs(x + 128.4) < 0.5 ? 'x1' : null
      const r = procHouse(T, { ends: end, x0: -3.2, x1: 3.2, pid, name, n: 3, g0: 4.0, fl: 3.3, D: 10, meter: true, shutters: shut[(k + 1) % shut.length], litP: 0.5, stucco: hash(pid * 1.3) < 0.35 ? 'full' : undefined, backP: 0.72, endP: 0.8, backDormers: 2 }, out)
      // the corner house's end wall on Gabby's street: a painted advertisement
      if (Math.abs(x - (LIFT1 - 7.2)) < 0.5) {
        const E = frameT(c, x + 3.22, H, -108.5, Math.PI / 2)
        E.add('brick', box(10, 0.1, 0.1), 0, 0.05, 0, 0xffffff)
        c.plate(8.4, 3.2, (g, Wd, Hd) => {
          g.fillStyle = '#1f3027'
          g.fillRect(0, 0, Wd, Hd)
          g.strokeStyle = '#d9c99c'
          g.lineWidth = 6
          g.strokeRect(14, 14, Wd - 28, Hd - 28)
          g.fillStyle = '#e4d6ae'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          fit(g, 'THE KERNEL TELEGRAPH Co.', Wd / 2, Hd * 0.3, Wd * 0.86, Hd * 0.24, FONTS.didot, '700')
          fit(g, 'SIGNALS DELIVERED TO EVERY PID  ·  NIGHT & DAY', Wd / 2, Hd * 0.56, Wd * 0.86, Hd * 0.12, FONTS.gill, '600')
          g.fillStyle = '#c9a85a'
          fit(g, 'SIGHUP  ·  SIGTERM  ·  SIGKILL', Wd / 2, Hd * 0.78, Wd * 0.7, Hd * 0.13, FONTS.copper, '700')
          // weathered: the paint has flaked
          for (let i = 0; i < 900; i++) {
            g.fillStyle = `rgba(30,22,18,${0.1 + hash(i * 1.7) * 0.25})`
            g.fillRect(hash(i * 3.1) * Wd, hash(i * 5.3) * Hd, 2 + hash(i) * 10, 1 + hash(i * 2.2) * 4)
          }
          // where the paint has gone, the brick shows: courses of red-brown through the green
          for (let i = 0; i < 260; i++) {
            const bx = hash(i * 7.3) * Wd
            const by = Math.floor(hash(i * 4.1) * 40) * (Hd / 40)
            g.fillStyle = `rgba(${120 + hash(i) * 40},${58 + hash(i * 2) * 20},${40 + hash(i * 3) * 14},${0.35 + hash(i * 5.7) * 0.4})`
            g.fillRect(bx, by, 8 + hash(i * 9.1) * 26, Hd / 40 - 2)
          }
        }, E.m(0, r.H - 4.0, 0.06), { ppm: 70, back: false })
      }
      k++
    }
    // back gardens toward the lane: brick outhouses with slate lean-tos, garden walls and plane trees
    for (let x = -186; x < -110; x += 9) {
      if (Math.abs(x - LIFT1) < 6) continue
      const T = frameT(c, x, H, -90, 0)
      T.add('brick', box(3.2, 2.2, 2.6), 0, 1.1, 0, 0xc8b49a)
      T.add('slate', box(3.5, 0.12, 3.0), 0, 2.32, 0, 0xffffff, 0, -0.12)
      T.add('oak', box(0.9, 1.8, 0.06), -0.6, 0.9, 1.31, 0x2a3a30)
      if (hash(x) < 0.5 && Math.abs(x + 4.4 - LIFT1) > 9) planeTree(c, x + 4.4, H, -95.5, 0.85, x)
    }
    // the garden wall along Gabby's street (west side), from the corner house to the lane
    {
      const x = LIFT1 - 4.4
      c.add('brick', box(0.36, 1.9, 22.6), M(x, H + 0.95, -92.0), 0xd0bc9c)
      c.add('stone', box(0.5, 0.14, 22.8), M(x, H + 1.95, -92.0), C.stoneDark)
      for (let z = -103; z <= -81; z += 3.6) c.add('brick', box(0.5, 2.2, 0.5), M(x, H + 1.1, z), 0xd0bc9c)
      c.add('oak', box(0.08, 1.7, 1.0), M(x + 0.2, H + 0.85, -96.6), 0x2a3a30)
      planeTree(c, LIFT1 - 10.6, H, -98, 1.0, 3)
      streetPlate(frameT(c, x + 0.22, H, -100.5, Math.PI / 2), 0, 1.45, 0, "GABBY'S STREET", '/var/log  ·  to lift 1')
    }
    rotaYard(B, c, A, LIFT1, out)
    // the /var/log signposts at the corner of Log Street and Gabby's street
    out.signSpots['gabby.log'] = new THREE.Vector3(LIFT1 + 4.2, H, -113.2)
    out.signSpots['gabby.log.1'] = new THREE.Vector3(LIFT1 + 4.2, H, -113.2)
    out.signSpots['gabby.log.fresh'] = new THREE.Vector3(LIFT1 + 6.4, H, -113.2)
    out.signSpots['gabby.log.1.gz'] = new THREE.Vector3(LIFT1 + 8.6, H, -113.2)
    out.signSpots['syslog'] = new THREE.Vector3(LIFT1 - 4.4, H, -113.2)
    out.signSpots['auth.log'] = new THREE.Vector3(LIFT1 - 6.6, H, -113.2)
    out.signSpots['kern.log'] = new THREE.Vector3(LIFT1 - 8.8, H, -113.2)
    out.signSpots['dpkg.log'] = new THREE.Vector3(-176, H, -113.2)
    // Dee's demo files: draft.txt and nickname.txt, by the lane under Rota's yard
    out.signSpots['draft.txt'] = new THREE.Vector3(LIFT1 + 14, H, -88.5)
    out.signSpots['nickname.txt'] = new THREE.Vector3(LIFT1 + 16.4, H, -88.5)
    A.set('signs.gabby', new THREE.Vector3(LIFT1 + 6.4, H, -115.6), Math.PI)
    A.set('signs.demo', new THREE.Vector3(LIFT1 + 15.2, H, -91), Math.PI)
    A.set('gabby.street', new THREE.Vector3(LIFT1, H, -100), 0)
    A.set('gabby.street.end', new THREE.Vector3(LIFT1, H, -80), 0)
    A.set('log.street', new THREE.Vector3(-150, H, -117.5), 0)
    A.set('daemon.row', new THREE.Vector3(-150, H, -117.5), 0)
    for (let x = -190; x < -106; x += 14) lamp(x, -114.6, Math.PI)
    lamp(LIFT1 - 3.2, -96, -Math.PI / 2)
    lamp(LIFT1 + 3.2, -84, Math.PI / 2)
  }

  // ------------------------------------------------------------ Writers' Walk
  {
    const WRITERS = [['vim', 2311], ['emacs', 2340], ['nano', 2377], ['ed', 2401], ['less', 2433], ['groff', 2460], ['pandoc', 2495], ['aspell', 2512], ['man', 2533], ['fmt', 2560], ['sed', 2588], ['awk', 2603], ['tee', 2640], ['troff', 2671]]
    let i = 0
    for (let z = -134; z < -96; z += 5.6) {
      for (const side of [-1, 1]) {
        const x = -70 + side * 9.6
        const ry = side < 0 ? Math.PI / 2 : -Math.PI / 2
        const T = frontT(c, x, z, 9, ry)
        const [name, pid] = WRITERS[i % WRITERS.length]
        const tall = hash(i * 7.7) > 0.5
        procHouse(T, {
          ends: z + 5.6 >= -96 ? (side < 0 ? 'x0' : 'x1') : z === -134 ? (side < 0 ? 'x1' : 'x0') : null,
          x0: -2.8, x1: 2.8, pid, name, n: tall ? 3 : 2, g0: 3.9, fl: 3.2, D: 9, gable: 'z', rh: 3.4, bays: 2,
          stucco: hash(pid * 1.9) < 0.5 ? 'full' : 'ground', nameplate: false, front: hash(pid) < 0.3 ? 'shop' : 'std', endP: 0.85,
          // lit desks in the windows: green-shaded lamps and warm gas
          lit: (f, b) => (f === 1 && b === (i % 2) ? (hash(i) > 0.5 ? 'green' : 'lit') : hash(i * 9 + f + b * 3)),
        }, out)
        i++
      }
    }
    odetteHouse(B, c, A, out)
    for (let z = -136; z < -90; z += 12) {
      lamp(-74.8, z, -Math.PI / 2)
      lamp(-65.2, z + 6, Math.PI / 2)
    }
    // villas east of the walk toward the summit
    for (let k = 0; k < 4; k++) {
      const T = frontT(c, -50 + (k % 2) * 7, -128 + Math.floor(k / 2) * 14, 8, -Math.PI / 2)
      procHouse(T, { x0: -3, x1: 3, pid: 2702 + k * 37, name: ['ispell', 'tex', 'bibtex', 'make'][k], n: 2, g0: 3.9, fl: 3.2, D: 8, gable: 'z', rh: 3.2, bays: 2, stucco: 'full', front: 'std', nameplate: false }, out)
    }
    fingerpost(c, -75.0, -94.4, [["WRITERS' WALK", Math.PI / 2], ['LIBRARY LANE', -Math.PI / 2], ['INIT HILL', 0]])
    A.set('writers.walk', new THREE.Vector3(-70, H, -112), 0)
  }

  // ------------------------------------------------------------ Terminal Row
  terminalRow(B, c, A, out, lamp)

  // ------------------------------------------------------------ Gated Estates
  gatedEstates(B, c, A, out, lamp)

  // ------------------------------------------------------------ the summit green and the town behind
  {
    for (let k = 0; k < 14; k++) {
      const x = -34 + hash(k * 3.1) * 70
      const z = -132 + hash(k * 5.7) * 40
      if (Math.abs(x) < 7) continue
      if (Math.hypot(x / 30, (z + 158) / 24) < 1) continue
      if (z > -94 && z < -84) continue // the cross street
      planeTree(c, x, H, z, 0.8 + hash(k) * 0.4, k)
    }
    backTown(c, out)
    stacks(c, out)
    skyline(c, H - 8, -236)
    for (let x = -36; x <= 36; x += 18) lamp(x, -88)
    lamp(-5.5, -120)
    lamp(5.5, -110, Math.PI)
  }

  // ------------------------------------------------------------ Library Lane: book barrows, benches, gas lamps
  {
    let i = 0
    for (let x = -206; x < 206; x += 7.5) {
      i++
      if (x > -160 && x < -152) continue // Gabby's street mouth
      if (x > -75 && x < -64) continue
      if (x > -5 && x < 5) continue
      if (x > 60 && x < 70) continue
      if (x > 150 && x < 160) continue
      const label = i % 5 === 0 ? ['libc.so.6', 'libm.so.6', 'libz.so.1', 'libssl.so.3', 'libpthread', 'ld-linux.so.2'][Math.floor(i / 5) % 6] : null
      barrow(W0, x, Z.laneN + 0.55, i, label, { lantern: i % 3 === 0 })
    }
    for (let x = -204; x < 206; x += 13.2) lamp(x + 1.1, -76.5, Math.PI / 2)
    for (const x of [-112.25, -44.75, 22.75, 97.75, 127.75]) bench(W0, x, -78.3, 0)
    // the plaque, said once: numbers differ on other machines
    const F = frame(B, -136.4, H, -77.5, 0)
    c.add('iron', cyl(0.07, 0.1, 2.6, 8), M(-136.4, H + 1.3, -77.5), C.ironGreen)
    c.add('iron', cyl(0.2, 0.26, 0.3, 8), M(-136.4, H + 0.15, -77.5), C.ironGreen)
    c.add('brass', new THREE.SphereGeometry(0.09, 8, 6), M(-136.4, H + 2.65, -77.5), C.brass)
    c.sign(3.2, 1.3, [{ t: 'LIFT NUMBERS: x86-64', f: FONTS.copper }, { t: 'Numbers differ on other machines.', f: FONTS.gill }, { t: 'On arm64, unlinkat is 35.', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [52, 34, 34], ppm: 220 }, M(-136.4, H + 1.9, -77.32))
    A.set('lane.plaque', F.world(0, 0, 1.2), 0)
    A.set('library.lane', new THREE.Vector3(0, H, -72), 0)
    A.set('lane.west', new THREE.Vector3(-150, H, -72), Math.PI / 2)
    A.set('lane.east', new THREE.Vector3(120, H, -72), -Math.PI / 2)
    fingerpost(c, -5.0, -80.0, [['LIBRARY LANE', 0], ['INIT HILL', Math.PI / 2], ['LIFTS  ·  THE WALL', -Math.PI / 2]])
  }

  // ------------------------------------------------------------ the Talking Clock (vDSO): a cast-iron pillar clock
  {
    const F = frame(B, 40, H, -84, 0)
    const x = 40
    const z = -84
    c.add('stone', box(1.7, 0.5, 1.7), M(x, H + 0.25, z), STONE2)
    c.add('iron', cyl(0.55, 0.7, 0.9, 16), M(x, H + 0.95, z), C.ironGreen)
    c.add('iron', cyl(0.3, 0.38, 3.6, 16), M(x, H + 3.2, z), C.ironGreen)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      c.add('iron', box(0.06, 3.4, 0.06), M(x + Math.cos(a) * 0.34, H + 3.2, z + Math.sin(a) * 0.34), 0x18302a)
    }
    c.add('brass', cyl(0.45, 0.45, 0.12, 16), M(x, H + 1.45, z), C.brass)
    c.add('iron', cyl(0.5, 0.36, 0.4, 16), M(x, H + 5.1, z), C.ironGreen)
    // the drum: dials both sides (city.js draws them at z +- 0.37)
    const yc = H + 6.55
    c.add('iron', cyl(1.5, 1.5, 0.62, 32), M(x, yc, z, 0, Math.PI / 2), C.ironGreen)
    for (const s of [-1, 1]) c.add('brass', new THREE.TorusGeometry(1.36, 0.08, 6, 32), M(x, yc, z + s * 0.36), C.brass)
    c.add('brass', new THREE.TorusGeometry(1.52, 0.05, 4, 32), M(x, yc, z), C.brass)
    // crown: an iron cap, four gas globes, a brass finial
    c.add('iron', new THREE.SphereGeometry(0.9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(x, yc + 1.35, z, 0, 0, 0, 1, 0.6, 0.5), C.ironGreen)
    c.add('brass', cyl(0.05, 0.08, 0.9, 8), M(x, yc + 2.25, z), C.brass)
    c.add('brass', new THREE.SphereGeometry(0.12, 8, 6), M(x, yc + 2.75, z), C.brass)
    for (const s of [-1, 1]) {
      c.add('iron', box(1.2, 0.05, 0.05), M(x + s * 1.75, yc + 0.9, z), C.iron)
      c.globe(x + s * 2.3, yc + 0.75, z, 0.16)
    }
    c.sign(1.5, 0.5, [{ t: 'THE TALKING CLOCK', f: FONTS.copper }, { t: 'vDSO  ·  the time, no lift needed', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [40, 24], ppm: 260 }, M(x, H + 2.5, z + 0.4))
    c.sign(1.5, 0.5, [{ t: 'clock_gettime()', f: FONTS.type }, { t: 'read me: no ticket, no queue', f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyText, sizes: [40, 24], ppm: 260 }, M(x, H + 2.5, z - 0.4, Math.PI))
    c.pool.push([x, H + 0.2, z + 1.2, 3.6, 0.6])
    out.lampsH.push(new THREE.Vector3(x - 2.3, yc + 0.75, z), new THREE.Vector3(x + 2.3, yc + 0.75, z))
    out.talkingClock = { center: F.world(0, 6.55, 0), r: 1.3 }
    A.set('talking.clock', F.world(0, 0, 2.2), Math.PI)
  }

  // the mid-cliff overlook / railing spots used by the staging
  A.set('cliff.railing.files', new THREE.Vector3(-137, H, -66.2), Math.PI)
  A.set('dee.railing', new THREE.Vector3(-137, H, -66.2), 0)
}

// --------------------------------------------------------------- a wall piece: brick (or o.mat) outside, a painted skin inside
// (lx, ly, lz, w, h, d) as frame().box; inward: [ix, iz], the unit direction into the room
function wallP(F, lx, ly, lz, w, h, d, inward, outCol, inCol, outMat = 'brick') {
  F.box(lx, ly, lz, w, h, d, outCol, { fold: null, mat: outMat })
  const [ix, iz] = inward
  F.box(lx + ix * (w / 2 + 0.012), ly, lz + iz * (d / 2 + 0.012), ix ? 0.02 : w, h, iz ? 0.02 : d, inCol, { fold: null, mat: 'heights' })
}

// --------------------------------------------------------------- wallpaper: a small repeating sprig, one plate per wall
// (w, h: the papered area; m: its centre, facing into the room)
function paper(c, w, h, m, bg, fg, dot = null) {
  c.plate(
    w,
    h,
    (g, W, Hh) => {
      g.fillStyle = bg
      g.fillRect(0, 0, W, Hh)
      const s = (W / w) * 0.3 // a 0.3 m repeat
      g.fillStyle = fg
      g.strokeStyle = fg
      g.lineWidth = Math.max(1, s * 0.05)
      for (let j = 0, y = s * 0.5; y < Hh + s; y += s * 0.5, j++)
        for (let x = (j % 2) * s * 0.5; x < W + s; x += s) {
          // a little rosebud on a curved stem, two leaves
          g.beginPath()
          g.moveTo(x - s * 0.02, y + s * 0.17)
          g.quadraticCurveTo(x + s * 0.07, y + s * 0.04, x, y - s * 0.07)
          g.stroke()
          for (const [dx, dy, a] of [[-0.06, 0.07, -1.1], [0.07, 0.02, 1.0]]) {
            g.beginPath()
            g.ellipse(x + dx * s, y + dy * s, s * 0.025, s * 0.06, a, 0, Math.PI * 2)
            g.fill()
          }
          for (let q = 0; q < 5; q++) {
            const a = (q / 5) * Math.PI * 2
            g.beginPath()
            g.arc(x + Math.cos(a) * s * 0.035, y - s * 0.1 + Math.sin(a) * s * 0.035, s * 0.03, 0, Math.PI * 2)
            g.fill()
          }
          if (dot) {
            g.fillStyle = dot
            g.beginPath()
            g.arc(x + s * 0.5, y + s * 0.02, s * 0.025, 0, Math.PI * 2)
            g.fill()
            g.fillStyle = fg
          }
        }
    },
    m,
    { ppm: 90, back: false },
  )
}
// a run of book spines on a shelf (frame-local, along x from x0 to x1, standing on y, front at z)
const SPINES_D = ['#E8DCB8', '#7A2A22', '#2E4A34', '#D8C8A0', '#5A1E18', '#3A5A3E', '#C9B890', '#8a3a24']
function spines(F, x0, x1, y, z, seed, hMax = 0.36, depth = 0.24) {
  let x = x0
  let j = 0
  while (x < x1 - 0.04) {
    const bw = 0.035 + hash(seed * 13 + j) * 0.035
    const bh = hMax * (0.72 + hash(seed * 7 + j * 3) * 0.28)
    F.box(x + bw / 2, y, z - depth / 2, bw, bh, depth, SPINES_D[Math.floor(hash(seed + j * 11) * SPINES_D.length)], { fold: null, mat: 'heights', top: '#E6DBBE' })
    x += bw + 0.006
    j++
  }
}

// --------------------------------------------------------------- Gabby's shop and parlour
function gabbyHouse(B, c, A, x, zF, out) {
  // a three-storey shop whose ground floor is the parlour; the shopfront has
  // a door (left), open side lights, a lit diary window (right) and a gilt
  // fascia; the upper floors carry the writing bay
  const d = 12
  const w = 6.3
  const fh = 3.6
  const t = 0.25
  const F = frame(B, x, H, zF - d / 2, 0)
  const T = frameT(c, x, H, zF, 0)
  const GREEN = '#1d2f27'
  const PAPERW = '#6E5838' // parlour wallpaper (ground colour; the sprig is on plates)
  const PAPER_BG = '#765F3E'
  const PAPER_FG = '#9C8256'
  const BR = 0xe6cfae
  // ground floor walls (hollow): brick outside, papered inside
  wallP(F, 0, 0, -d / 2 + t / 2, w, fh, t, [0, 1], BR, PAPERW)
  wallP(F, -w / 2 + t / 2, 0, 0, t, fh, d, [1, 0], BR, PAPERW)
  wallP(F, w / 2 - t / 2, 0, 0, t, fh, d, [-1, 0], BR, PAPERW)
  // the shopfront (painted joinery): piers, the door head, the window's stall riser and head
  const fz = d / 2 - t / 2
  // painted joinery outside, papered inside (the parlour side of the shopfront)
  const piece = (lx, ly, pw, ph) => {
    F.box(lx, ly, fz, pw, ph, t, GREEN, { fold: null, mat: 'heights' })
    F.box(lx, ly, fz - t / 2 - 0.012, pw, ph, 0.02, PAPERW, { fold: null, mat: 'heights' })
  }
  piece(-2.55, 0, 1.2, fh)
  piece(-0.35, 2.45, 1.2, fh - 2.45)
  piece(1.0, 0, 0.5, fh)
  piece(2.6, 0, 1.1, fh)
  piece(1.8, 0, 1.2, 0.9)
  piece(1.8, 2.7, 1.2, fh - 2.7)
  // the open side lights either side of the door: transoms and slim glazing bars only
  for (const [lx, pw] of [[-1.45, 1.0], [0.5, 0.5]]) {
    piece(lx, 2.45, pw, fh - 2.45)
    F.box(lx, 2.38, fz + 0.06, pw, 0.07, 0.08, GREEN, { fold: null, mat: 'heights' })
  }
  F.box(-1.45, 2.52, fz + 0.06, 0.05, 0.8, 0.05, GREEN, { fold: null, mat: 'heights' })
  // brass threshold and kick plates
  T.add('brass', box(1.2, 0.03, 0.25), -0.35, 0.175, 0.1, C.brass)
  // the diary window: lit, always (she never stops writing); dim glass inside
  T.add('sash', new THREE.PlaneGeometry(1.2, 1.8), 1.8, 1.8, -0.1, new THREE.Color(1.9, 1.45, 0.95))
  T.add('oak', box(1.6, 0.12, 0.4), 1.8, 0.81, 0.1, 0x2a1a12)
  for (let k = 0; k < 6; k++) {
    T.add('heights', box(0.16, 0.06 + hash(k) * 0.04, 0.22), 1.32 + k * 0.19, 0.95, -0.02, [0x6a2a1a, 0x1e3a5a, 0x2a4a2a, 0x7a5a2a][k % 4])
    T.add('heights', box(0.05, 0.32, 0.22), 1.36 + k * 0.19, 1.15, -0.02, [0x5a2a1a, 0x22365a][k % 2], 0, 0, 0.2)
  }
  T.spill(1.8, 1.4, 2.6, 0.5)
  T.spill(-0.35, 1.6, 2.2, 0.35)
  // the gilt fascia
  T.add('heights', box(w, 0.86, 0.36), 0, 3.15, 0.18, GREEN)
  T.add('stone', box(w + 0.1, 0.12, 0.5), 0, 3.66, 0.24, STONE)
  for (const lx of [-3.0, 3.0]) T.add('heights', box(0.3, 0.86, 0.46), lx, 3.15, 0.23, '#16241e')
  c.plate(w - 0.6, 0.7, (g, W, Hh) => {
    g.fillStyle = '#10201a'
    g.fillRect(0, 0, W, Hh)
    g.strokeStyle = C.gold
    g.lineWidth = 5
    g.strokeRect(9, 9, W - 18, Hh - 18)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'GABBYD & CO.', W * 0.35, Hh / 2 + 4, W * 0.6, Hh * 0.66, FONTS.didot, '700')
    g.fillRect(W * 0.665, Hh * 0.2, 3, Hh * 0.6)
    fit(g, 'DAILY DIARY', W * 0.835, Hh * 0.38, W * 0.3, Hh * 0.28, FONTS.didot, '700')
    g.font = `600 ${Hh * 0.2}px ${FONTS.gill}`
    g.fillText('daemon · PID 1312', W * 0.835, Hh * 0.7)
  }, T.m(0, 3.15, 0.365), { ppm: 200, back: false })
  // ceiling, floor
  F.box(0, 0, 0, w - 0.1, 0.06, d - 0.1, '#8a6a4a', { fold: null, mat: 'oak', shadow: false })
  F.box(0, fh - 0.02, 0, w - 2 * t, 0.3, d - 2 * t, '#6a5a48', { fold: null, mat: 'heights' })
  F.box(0, fh, -t / 2, w, 0.3, d - t, '#c8b49a', { fold: null, mat: 'brick' })
  F.box(0, fh - 0.2, -d / 2 + 0.3, w - 0.5, 0.2, 0.12, '#8a7458', { fold: null, mat: 'heights' }) // cornice
  // the upper floors: brick, the writing bay, the diary sign and the PID oval
  const r = procHouse(T, {
    x0: -3.15, x1: 3.15, pid: 1312, name: 'gabbyd', n: 3, g0: 3.9, fl: 3.4, y0: fh, D: d, front: 'own', stucco: 'ground', noGround: true,
    tint: BR, bays: 2, grand: true, noQuoin: 1, skipWin: (f) => f === 1, lit: () => 'lit', balconies: 0,
  }, out)
  // the bay window on the first floor where the diary is written
  const yb = 3.9 + 1.65
  T.add('stone', box(3.6, 0.3, 1.3), 0, yb - 1.35, 0.65, STONE)
  T.add('stone', box(3.6, 0.4, 1.3), 0, yb + 1.3, 0.65, STONE)
  T.add('slate', box(3.8, 0.1, 1.5), 0, yb + 1.6, 0.6, 0xffffff, 0, -0.2)
  T.add('sash', new THREE.PlaneGeometry(2.0, 2.3), 0, yb, 1.28, new THREE.Color(2.2, 1.6, 1.0))
  for (const s of [-1, 1]) T.add('sash', new THREE.PlaneGeometry(0.95, 2.3), s * 1.38, yb, 0.85, new THREE.Color(2.0, 1.5, 1.0), s * 0.6)
  for (const dx of [-1.75, -1.0, 1.0, 1.75]) T.add('stone', box(0.14, 2.4, 0.14), dx, yb, Math.abs(dx) > 1.5 ? 0.4 : 1.28, STONE)
  // fd speaking tubes: a brass plate beside the bay, mouthpieces 0 1 2 3
  const px = 2.45
  c.plate(0.62, 0.8, (g, W, Hh) => {
    g.fillStyle = '#b58a3a'
    g.fillRect(0, 0, W, Hh)
    g.fillStyle = '#2a1a08'
    g.textAlign = 'center'
    g.font = `700 ${Hh * 0.1}px ${FONTS.copper}`
    g.fillText('SPEAKING', W / 2, Hh * 0.12)
    g.fillText('TUBES', W / 2, Hh * 0.22)
    const lab = ['0 stdin', '1 stdout', '2 stderr', '3 .log']
    for (let i = 0; i < 4; i++) {
      g.font = `700 ${Hh * 0.075}px ${FONTS.gill}`
      g.fillText(lab[i], i % 2 ? W * 0.72 : W * 0.28, Hh * (i < 2 ? 0.55 : 0.92))
    }
  }, T.m(px, yb + 0.1, 0.06), { ppm: 420 })
  for (let i = 0; i < 4; i++) T.add('brass', cyl(0.08, 0.04, 0.18, 10), px + (i % 2 ? 0.15 : -0.15), yb + 0.1 + (i < 2 ? 0.1 : -0.2), 0.15, C.brass, 0, Math.PI / 2)
  // fd 3 runs off along the wall to the log (a gutta-percha tube to the west, toward lift 1)
  c.add('iron', tubeAlong([T.p(px - 0.15, yb - 0.1, 0.22), T.p(px - 0.5, yb - 0.6, 0.25), T.p(-2.2, yb - 1.75, 0.3), T.p(-3.1, yb - 1.8, 0.3)], 0.035, 20, 6), null, 0x2a2420)
  // hanging bracket sign: an open diary
  {
    const hx = -2.9
    T.add('iron', box(0.06, 0.06, 1.4), hx, 4.9, 0.7, C.iron)
    c.add('iron', tubeAlong([T.p(hx, 4.2, 0.05), T.p(hx, 4.6, 0.5), T.p(hx, 4.88, 1.3)], 0.025, 10, 4), null, C.iron)
    c.plate(1.0, 0.75, (g, W, Hh) => {
      g.fillStyle = '#3a2a14'
      g.fillRect(0, 0, W, Hh)
      g.fillStyle = '#efe3c2'
      g.fillRect(W * 0.08, Hh * 0.1, W * 0.4, Hh * 0.8)
      g.fillRect(W * 0.52, Hh * 0.1, W * 0.4, Hh * 0.8)
      g.strokeStyle = 'rgba(40,30,20,0.6)'
      g.lineWidth = 2
      for (let i = 0; i < 9; i++)
        for (const x0 of [W * 0.12, W * 0.56]) {
          g.beginPath()
          g.moveTo(x0, Hh * (0.3 + i * 0.065))
          g.lineTo(x0 + W * 0.32 * (0.6 + hash(i + x0) * 0.4), Hh * (0.3 + i * 0.065))
          g.stroke()
        }
      g.fillStyle = '#3a2a14'
      g.font = `italic 700 ${Hh * 0.1}px ${FONTS.didot}`
      g.textAlign = 'center'
      g.fillText('Dear Diary,', W * 0.28, Hh * 0.2)
      g.fillText('1312', W * 0.72, Hh * 0.2)
    }, T.m(hx, 4.4, 1.0, Math.PI / 2), { ppm: 300, both: true })
  }
  // the PID oval on its own bracket at the east end
  {
    const ox = 2.85
    T.add('iron', box(0.05, 0.05, 1.5), ox, 5.0, 0.75, C.iron)
    c.add('iron', tubeAlong([T.p(ox, 4.25, 0.05), T.p(ox, 4.65, 0.6), T.p(ox, 4.98, 1.45)], 0.025, 10, 4), null, C.iron)
    pidOval(c, 1312, T.m(ox, 4.45, 0.9, Math.PI / 2), 0.9, true)
  }
  // the diary gets everywhere: pages on the sill, pasted on the glass, blown over the pavement
  const pg = (m, k) =>
    c.plate(0.22, 0.29, (g, W, Hh) => {
      g.fillStyle = '#efe5c8'
      g.fillRect(0, 0, W, Hh)
      g.strokeStyle = 'rgba(40,30,60,0.7)'
      g.lineWidth = 1.5
      for (let i = 0; i < 11; i++) {
        g.beginPath()
        g.moveTo(W * 0.1, Hh * (0.18 + i * 0.07))
        g.lineTo(W * (0.5 + hash(i + k) * 0.4), Hh * (0.18 + i * 0.07) + (hash(i * 3 + k) - 0.5) * 2)
        g.stroke()
      }
      g.fillStyle = '#5a1f14'
      g.font = `italic 700 ${Hh * 0.09}px ${FONTS.didot}`
      g.fillText(`Dear Diary, ${(k % 28) + 1}`, W * 0.1, Hh * 0.11)
    }, m, { ppm: 240, back: false })
  for (let k = 0; k < 18; k++) {
    const lx = -2.9 + hash(k * 3.7) * 5.8
    const lz = 0.85 + hash(k * 5.1) * 3.4 * hash(k * 1.3 + 2)
    if (Math.abs(lx + 0.35) < 1.0 && lz < 1.0) continue // the doorstep
    pg(T.m(lx, 0.025 + k * 0.0006, lz, hash(k * 2.2) * 6, -Math.PI / 2 + (hash(k * 9.1) - 0.5) * 0.2), k)
  }
  for (let k = 0; k < 3; k++) pg(T.m(1.45 + k * 0.32, 2.2 + hash(k * 4.4) * 0.25, -0.08, 0, 0, (hash(k * 6.1) - 0.5) * 0.4), k + 40)
  // the pink door is green now (the city keeps its red for the deleted): open, swung in
  F.box(-0.35 - 0.6 + 0.05, 0, d / 2 - 0.65, 0.1, 2.4, 1.15, '#2a4436', { fold: null, mat: 'oak', shadow: false })
  F.box(-0.35, 0, d / 2 + 0.35, 1.8, 0.16, 0.7, C.stoneTrim, { fold: null, mat: 'stone' })
  meter(T, -2.55, 0.95, -0.9)
  // inside: her writing desk, the pen pot, a diary stack, a rug and a lamp
  F.box(0.6, 0, d / 2 - 2.2, 2.2, 0.78, 0.9, '#5a3a22', { fold: null, mat: 'oak', shadow: false })
  F.box(0.6, 0.78, d / 2 - 2.2, 2.3, 0.07, 1.0, '#2f4a3a', { fold: null, mat: 'heights' })
  F.box(1.4, 0.85, d / 2 - 2.35, 0.4, 0.5, 0.3, '#7a5a3a', { fold: null, mat: 'heights' })
  F.box(-0.2, 0.85, d / 2 - 2.3, 0.5, 0.06, 0.36, C.cream, { fold: null, mat: 'heights' })
  F.box(0.4, 0, d / 2 - 1.2, 0.6, 0.48, 0.6, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(0, 0.06, 1.2, 3.6, 0.02, 2.6, '#3a2a1e', { fold: null, mat: 'heights' }) // the rug: ox-blood in a dark border
  F.box(0, 0.08, 1.2, 3.3, 0.02, 2.3, '#6a2a22', { fold: null, mat: 'heights' })
  F.box(0, 0.085, 1.2, 2.4, 0.02, 1.4, '#7a4a2e', { fold: null, mat: 'heights' })
  F.box(-2.3, 0, 0.5, 1.2, 1.7, 0.6, '#4a2e1c', { fold: null, mat: 'oak', shadow: false }) // a bookcase
  for (let s = 0; s < 3; s++) for (let k = 0; k < 7; k++) F.box(-2.75 + k * 0.14, 0.12 + s * 0.52, 0.72, 0.1, 0.36, 0.25, [0x6a2a1a, 0x1e3a5a, 0x2a4a2a, 0x7a5a2a][(k + s) % 4], { fold: null, mat: 'heights' })
  F.box(-1.8, 0, -3.4, 1.6, 0.9, 1.4, '#5a3220', { fold: null, mat: 'heights' }) // armchair
  F.box(-1.8, 0.9, -4.0, 1.6, 0.8, 0.3, '#5a3220', { fold: null, mat: 'heights' })
  // the desk lamp
  bankersLamp(c, F.world(1.4, 0.85, d / 2 - 2.45), 0)
  // the lamp's warm pool on the desk, and the gaslit room (no street-lamp halo indoors)
  c.pool.push([...F.world(1.0, 0, d / 2 - 2.3).toArray(), 2.4, 0.9])
  c.pool.push([...F.world(0, 0, -1.6).toArray(), 4.2, 1.25])
  c.pool.push([...F.world(0, 0, 3.2).toArray(), 3.4, 1.0])
  // the sprigged paper between the dado and the picture rail, and an oak dado below
  const yp = 0.96
  const hp = 2.88 - yp
  paper(c, w - 2 * t, hp, M(...F.world(0, yp + hp / 2, -d / 2 + t + 0.03).toArray()), PAPER_BG, PAPER_FG, '#9a7a48')
  for (const s of [-1, 1]) paper(c, d - 2 * t, hp, M(...F.world(s * (w / 2 - t - 0.03), yp + hp / 2, 0).toArray(), -s * Math.PI / 2), PAPER_BG, PAPER_FG, '#9a7a48')
  for (const [lx, pw] of [[-2.425, 0.95], [1.0, 0.5], [2.475, 0.85]]) paper(c, pw, hp, M(...F.world(lx, yp + hp / 2, fz - t / 2 - 0.04).toArray(), Math.PI), PAPER_BG, PAPER_FG, '#9a7a48')
  F.box(0, 0.06, -d / 2 + t + 0.02, w - 2 * t, 0.84, 0.03, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  for (const s of [-1, 1]) F.box(s * (w / 2 - t - 0.02), 0.06, 0, 0.03, 0.84, d - 2 * t, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  // the diaries: oak shelves on the back wall, where the doorway looks
  {
    const z0 = -d / 2 + t
    const sx0 = -1.3
    const sx1 = 1.5
    const sd = 0.36
    for (const x of [sx0, sx1]) F.box(x, 0, z0 + sd / 2, 0.05, 2.3, sd, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
    F.box((sx0 + sx1) / 2, 0, z0 + 0.045, sx1 - sx0, 2.3, 0.02, '#3a2416', { fold: null, mat: 'oak', shadow: false })
    for (let k = 0; k < 6; k++) F.box((sx0 + sx1) / 2, 0.08 + k * 0.44, z0 + sd / 2, sx1 - sx0, 0.035, sd, '#5a3a22', { fold: null, mat: 'oak', shadow: false })
    for (let k = 0; k < 5; k++) spines(F, sx0 + 0.04, sx1 - 0.04, 0.115 + k * 0.44, z0 + sd - 0.02, 31 + k * 7, 0.36, 0.26)
    // gas brackets either side, globes low (HDR about 2)
    for (const gx of [-2.05, 2.15]) {
      F.box(gx, 2.05, z0 + 0.15, 0.04, 0.04, 0.3, C.brass, { fold: null, mat: 'brass' })
      c.globe(...F.world(gx, 2.2, z0 + 0.32).toArray(), 0.1, GAS2)
    }
  }
  // the dado rail and a picture rail inside
  for (const y of [0.9, 2.9]) {
    F.box(0, y, -d / 2 + t + 0.03, w - 2 * t, 0.06, 0.04, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
    for (const s of [-1, 1]) F.box(s * (w / 2 - t - 0.03), y, 0, 0.04, 0.06, d - 2 * t, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  }
  A.set('gabby.house', F.world(0, 0, 0), 0)
  A.set('gabby.house.door', F.world(-0.35, 0, d / 2 + 0.5), 0)
  A.set('gabby.doorway', F.world(-0.35, 0, d / 2 - 0.1), 0)
  A.set('gabby.window', F.world(1.8, 1.8, d / 2 + 0.2), 0)
  A.set('gabby.desk', F.world(0.6, 0, d / 2 - 1.5), Math.PI)
  A.set('gabby.desk.top', F.world(0.6, 0.85, d / 2 - 2.2), 0)
  A.set('gabby.parlour', F.world(0, 0, 0.5), 0)
  A.set('gabby.parlour.back', F.world(0.4, 0, -4.2), 0)
  return r
}

// --------------------------------------------------------------- Rota's yard
function rotaYard(B, c, A, LIFT1, out) {
  const cx = LIFT1 + 15
  const cz = -104
  const F = frame(B, cx, H, cz, 0)
  const w = 18
  const d = 14
  // a low brick wall with a stone coping and iron railings (see-through), gate on Gabby's street side
  const X0 = cx - w / 2
  const X1 = cx + w / 2
  const Z0 = cz - d / 2
  const Z1 = cz + d / 2
  const rl = { h: 0.78, wall: 0.38, step: 0.18, brick: 0xc8b49a, saddle: true, coping: 0x9a9284 }
  railing(c, [[X0, Z1], [X1, Z1]], H, rl)
  railing(c, [[X1, Z1], [X1, Z0]], H, rl)
  railing(c, [[X1, Z0], [X0, Z0]], H, rl)
  railing(c, [[X0, Z0], [X0, cz - 1.75]], H, rl)
  railing(c, [[X0, cz + 1.75], [X0, Z1]], H, rl)
  // gate piers
  for (const s of [-1, 1]) {
    c.add('brick', box(0.46, 1.6, 0.46), M(X0, H + 0.8, cz + s * 1.95), 0xc8b49a)
    c.add('stone', box(0.58, 0.14, 0.58), M(X0, H + 1.67, cz + s * 1.95), STONE)
    c.add('stone', new THREE.SphereGeometry(0.18, 10, 6), M(X0, H + 1.9, cz + s * 1.95), STONE)
  }
  // a broad board on the railing for the chalk figures (faces the street)
  F.box(-w / 2 - 0.05, 0, 3.6, 0.1, 1.8, 2.4, '#2a3028', { fold: null, mat: 'oak', shadow: false })
  F.box(-w / 2 - 0.02, 1.8, 3.6, 0.16, 0.08, 2.5, '#2a3028', { fold: null, mat: 'oak', shadow: false })
  A.set('rota.fence', F.world(-w / 2 - 0.25, 1.2, 3.6), -Math.PI / 2)
  // the lodge: brick, slate roof, oak door, the LOGROTATE plate
  const S = frame(B, cx + 4.5, H, cz - 3.6, 0)
  const ST = frameT(c, cx + 4.5, H, cz - 3.6 + 2.2, 0)
  S.box(0, 0, 0, 6, 4.4, 4.4, '#ffffff', { fold: null, mat: 'brick' })
  ST.add('stone', box(6.1, 0.2, 0.3), 0, 4.3, 0.1, STONE)
  ST.add('slate', roof(6, 1.6, 4.4, 0.14, 0.3), 0, 4.4, -2.2, 0xffffff)
  for (const s of [-1, 1]) ST.add('brick', gableGeo(4.4, 1.6, 0.25), s * 2.88, 4.4, -2.2, 0xffffff, Math.PI / 2)
  ST.add('brick', box(0.8, 2.2, 0.8), 1.8, 6.0, -2.8, 0xd0b8a0)
  ST.add('stone', box(0.95, 0.16, 0.95), 1.8, 7.15, -2.8, STONE)
  out.chimneys.push(ST.p(1.8, 7.6, -2.8))
  door(ST, -1.2, { pid: 1888, color: 0x24342c, steps: false })
  win(ST, 1.4, 1.65, 1.0, 1.2, 'lit', { spill: 1.6 })
  c.sign(2.6, 0.46, ['LOGROTATE', { t: 'the yard  ·  daily 06:25 & at midnight', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [46, 20], ppm: 200 }, ST.m(1.1, 3.2, 0.08))
  // bales stamped .gz: compressed paper, bound with iron bands
  const bales = [
    [-3.5, -3.2, 0],
    [-2.0, -3.2, 0],
    [-2.75, -3.2, 1],
    [-3.5, -1.8, 0],
  ]
  // the edge of a stack of compressed paper: thin cream leaves, a darker line every so often
  const leaves = (g, W, Hh) => {
    g.fillStyle = '#C9B98C'
    g.fillRect(0, 0, W, Hh)
    for (let y = 0, i = 0; y < Hh; y += 2.2 + hash(i * 1.3) * 1.6, i++) {
      g.fillStyle = hash(i * 7.1) < 0.12 ? 'rgba(90,70,40,0.55)' : `rgba(${150 + hash(i) * 50},${130 + hash(i) * 40},${90 + hash(i) * 30},0.6)`
      g.fillRect(0, y, W, 1)
    }
  }
  for (const [bx, bz, lvl] of bales) {
    const p = F.world(bx, lvl * 0.95, bz)
    const base = M(p.x, p.y, p.z, 0, 0, lvl ? 0.052 : 0)
    const at = (x, y, z, ry = 0) => base.clone().multiply(M(x, y, z, ry))
    c.add('heights', box(1.35, 0.95, 1.0), at(0, 0.475, 0), '#BDAA7C')
    // iron bands right round, 3 cm proud, and a girth band
    for (const dx of [-0.35, 0.35]) c.add('iron', box(0.05, 1.01, 1.06), at(dx, 0.475, 0), 0x2a2420)
    c.add('iron', box(1.41, 0.05, 1.06), at(0, 0.2, 0), 0x2a2420) // the girth band, low (the .gz label sits above it)
    for (const [z, ry, w] of [[0.501, 0, 1.35], [-0.501, Math.PI, 1.35]]) c.plate(w, 0.95, leaves, at(0, 0.475, z, ry), { ppm: 110, back: false })
    for (const s of [-1, 1]) c.plate(1.0, 0.95, leaves, at(s * 0.676, 0.475, 0, s * Math.PI / 2), { ppm: 110, back: false })
  }
  c.plate(0.7, 0.36, (g, W, Hh) => {
    g.fillStyle = '#d9c99a'
    g.fillRect(0, 0, W, Hh)
    g.strokeStyle = '#2a1a10'
    g.lineWidth = 4
    g.strokeRect(6, 6, W - 12, Hh - 12)
    g.fillStyle = '#2a1a10'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, '.gz', W / 2, Hh / 2 + 2, W * 0.8, Hh * 0.8, FONTS.slab, '700')
  }, M(...F.world(-2.75, 1.45, -2.68).toArray()), { ppm: 300, back: false })
  A.set('rota.bales', F.world(-2.75, 0, -1.8), 0)
  // the systemd timer clock on its cast-iron post
  {
    const p = F.world(-6.5, 0, -4.8)
    c.add('iron', cyl(0.07, 0.1, 3.3, 8), M(p.x, H + 1.65, p.z), C.ironGreen)
    c.add('iron', cyl(0.18, 0.24, 0.35, 8), M(p.x, H + 0.17, p.z), C.ironGreen)
    c.add('iron', cyl(0.58, 0.58, 0.3, 24), M(p.x, H + 3.8, p.z, 0, Math.PI / 2), C.ironGreen)
    c.add('brass', new THREE.TorusGeometry(0.52, 0.04, 6, 28), M(p.x, H + 3.8, p.z + 0.16), C.brass)
    c.add('brass', new THREE.SphereGeometry(0.08, 8, 6), M(p.x, H + 4.45, p.z), C.brass)
    c.sign(0.9, 0.24, [{ t: 'logrotate.timer', f: FONTS.type }], { bg: C.enamelCream, fg: C.navyText, ppm: 300 }, M(p.x, H + 3.05, p.z + 0.11))
  }
  out.timerClock = { center: F.world(-6.5, 3.8, -4.8 + 0.17), r: 0.48 }
  A.set('daemon.timer', F.world(-6.5, 3.8, -4.4), 0)
  A.set('rota.yard', F.world(-1.5, 0, 0.5), 0)
  A.set('rota.yard.gate', F.world(-w / 2 - 0.4, 0, 0), -Math.PI / 2)
  A.set('rota.door', F.world(3.3, 0, -0.6), 0)
  // the yard: setts, a lamp on its bracket post
  B.geo('cobble', quad(X0 + 0.2, X1 - 0.2, Z0 + 0.2, Z1 - 0.2, H + 0.015), SETTS, { shadow: false })
  const lp = F.world(w / 2 - 0.8, 0, d / 2 - 0.8)
  c.lamp(lp.x, H, lp.z, Math.PI)
}

// --------------------------------------------------------------- Odette's house and study
function odetteHouse(B, c, A, out) {
  // a narrow gabled stucco house on the walk's south end, facing Library Lane;
  // its ground floor is her study, seen through a big open window
  const cx = -84
  const w = 6.6
  const d = 8.4
  const fh = 3.6
  const F = frame(B, cx, H, -90.5, 0)
  const T = frameT(c, cx, H, -90.5 + d / 2, 0)
  const wall = '#DDD2B8' // cream stucco
  const DRESS = '#CFC4AA' // painted stone dressings
  const MUST = new THREE.Color(3.3, 4.2, 1.7)
  const MUST2 = new THREE.Color(3.0, 3.75, 1.5)
  const MUST3 = new THREE.Color(2.7, 3.3, 1.35)
  const UP = '#D8CCB0'
  const INNER = '#7E8A6E' // sage paper
  const t = 0.24
  wallP(F, 0, 0, -d / 2 + t / 2, w, fh, t, [0, 1], wall, INNER, 'heights')
  wallP(F, -w / 2 + t / 2, 0, 0, t, fh, d, [1, 0], wall, INNER, 'heights')
  wallP(F, w / 2 - t / 2, 0, 0, t, fh, d, [-1, 0], wall, INNER, 'heights')
  // front: door at the right, the study window at the left; the ground floor rusticated
  const fz = d / 2 - t / 2
  for (const [lx, ly, pw, ph] of [[-3.05, 0, 0.5, fh], [-1.3, 0, 3.0, 0.85], [-1.3, 2.75, 3.0, fh - 2.75], [0.85, 0, 1.3, fh], [2.15, 2.45, 1.3, fh - 2.45], [3.0, 0, 0.4, fh]])
    wallP(F, lx, ly, fz, pw, ph, t, [0, -1], wall, INNER, 'heights')
  // rustication: V-joints every 0.42 m above the plinth, vertical joints staggered every 1.2 m
  {
    const JOINT = '#A99C80'
    const zj = d / 2 + 0.0125
    const runs = [
      [-3.3, -2.8, 0.85, fh],
      [-2.8, 0.2, 3.05, fh],
      [0.2, 1.45, 0.85, fh],
      [1.45, 2.85, 2.53, fh],
      [2.85, 3.3, 0.85, fh],
    ]
    for (const [x0, x1, y0, y1] of runs) {
      for (let y = 0.85, k = 0; y < y1 - 0.05; y += 0.42, k++) {
        if (y >= y0 - 0.01) F.box((x0 + x1) / 2, y, zj, x1 - x0, 0.03, 0.025, JOINT, { fold: null, mat: 'heights' })
        const yt = Math.max(y, y0)
        const yb = Math.min(y + 0.42, y1)
        if (yb - yt < 0.1) continue
        for (let xv = -3.3 + (k % 2) * 0.6; xv < 3.3; xv += 1.2) if (xv > x0 + 0.05 && xv < x1 - 0.05) F.box(xv, yt, zj, 0.03, yb - yt, 0.025, JOINT, { fold: null, mat: 'heights' })
      }
    }
    // the stone plinth below 0.85 m, either side of the door
    for (const [x0, x1] of [[-3.3, 1.45], [2.85, 3.3]]) {
      F.box((x0 + x1) / 2, 0, d / 2 + 0.03, x1 - x0, 0.85, 0.06, '#B3A78C', { fold: null, mat: 'heights' })
      F.box((x0 + x1) / 2, 0.8, d / 2 + 0.05, x1 - x0, 0.07, 0.1, DRESS, { fold: null, mat: 'heights' }) // its weathered top
      for (let xv = x0 + 0.6; xv < x1 - 0.2; xv += 0.9) F.box(xv, 0, d / 2 + 0.061, 0.025, 0.8, 0.01, '#8E8470', { fold: null, mat: 'heights' })
    }
  }
  // the window: a stone architrave, thin glazing bars and a meeting rail (no pane, so the camera sees in)
  const BAR = '#E8E0CC'
  for (const lx of [-2.3, -1.3, -0.3]) F.box(lx, 0.85, d / 2 - 0.1, 0.045, 1.9, 0.05, BAR, { fold: null, mat: 'heights' })
  F.box(-1.3, 1.78, d / 2 - 0.1, 3.0, 0.07, 0.09, BAR, { fold: null, mat: 'heights' }) // meeting rail
  for (const y of [1.3, 2.26]) F.box(-1.3, y, d / 2 - 0.1, 3.0, 0.045, 0.05, BAR, { fold: null, mat: 'heights' })
  for (const lx of [-2.77, 0.17]) F.box(lx, 0.85, d / 2 - 0.1, 0.06, 1.9, 0.07, BAR, { fold: null, mat: 'heights' })
  F.box(-1.3, 2.69, d / 2 - 0.1, 3.0, 0.06, 0.07, BAR, { fold: null, mat: 'heights' })
  for (const lx of [-2.86, 0.26]) F.box(lx, 0.85, d / 2 + 0.025, 0.12, 1.92, 0.05, DRESS, { fold: null, mat: 'heights' })
  F.box(-1.3, 0.7, d / 2 + 0.1, 3.4, 0.14, 0.42, DRESS, { fold: null, mat: 'heights' }) // sill
  for (const lx of [-2.75, 0.15]) F.box(lx, 0.42, d / 2 + 0.12, 0.16, 0.28, 0.24, '#B9AE94', { fold: null, mat: 'heights' }) // its corbels
  F.box(-1.3, 2.75, d / 2 + 0.06, 3.5, 0.3, 0.2, DRESS, { fold: null, mat: 'heights' })
  F.box(-1.3, 3.05, d / 2 + 0.1, 3.6, 0.06, 0.26, DRESS, { fold: null, mat: 'heights' }) // the head's drip
  // the mustard door: grained oak under the paint, bolection-moulded panels, brass furniture, in a stone surround
  F.box(2.15, 0, d / 2 - 0.16, 1.4, 2.53, 0.12, DRESS, { fold: null, mat: 'heights' })
  for (const lx of [1.5, 2.8]) F.box(lx, 0, d / 2 + 0.02, 0.14, 2.53, 0.06, DRESS, { fold: null, mat: 'heights' })
  F.box(2.15, 2.4, d / 2 + 0.03, 1.44, 0.14, 0.08, DRESS, { fold: null, mat: 'heights' })
  // (the oak texture is dark brown: an over-unity linear tint lifts it to mustard with the grain intact)
  F.box(2.15, 0, d / 2 - 0.1, 1.1, 2.35, 0.1, MUST, { fold: null, mat: 'oak', shadow: false })
  for (const dy of [0.45, 1.45])
    for (const dx of [-0.25, 0.25]) {
      const px = 2.15 + dx
      F.box(px, dy, d / 2 - 0.04, 0.38, 0.7, 0.03, MUST2, { fold: null, mat: 'oak', shadow: false })
      // the moulding: a frame 6 cm proud round each panel
      F.box(px, dy - 0.05, d / 2 - 0.02, 0.48, 0.05, 0.06, MUST3, { fold: null, mat: 'oak', shadow: false })
      F.box(px, dy + 0.7, d / 2 - 0.02, 0.48, 0.05, 0.06, MUST3, { fold: null, mat: 'oak', shadow: false })
      for (const s of [-1, 1]) F.box(px + s * 0.215, dy, d / 2 - 0.02, 0.05, 0.7, 0.06, MUST3, { fold: null, mat: 'oak', shadow: false })
    }
  c.add('brass', new THREE.SphereGeometry(0.05, 10, 8), T.m(2.15 + 0.4, 1.12, 0.03), C.brass)
  c.add('brass', box(0.06, 0.12, 0.03), T.m(2.15 + 0.4, 1.12, -0.03), C.brass)
  c.add('brass', box(0.3, 0.08, 0.02), T.m(2.15, 1.27, -0.025), C.brass) // the letter plate
  c.add('iron', box(0.24, 0.025, 0.02), T.m(2.15, 1.27, -0.012), 0x1a1208)
  F.box(2.15, 0, d / 2 + 0.2, 1.6, 0.16, 0.6, C.stoneDark, { fold: null, mat: 'stone' })
  pidOval(c, 1977, T.m(2.15, 2.95, 0.05), 0.8)
  // the brass name plate: engraved, on a brass backing
  c.add('brass', box(0.34, 0.24, 0.02), T.m(1.22, 1.5, 0.01), C.brass)
  c.plate(
    0.3,
    0.2,
    (g, W, Hh) => {
      g.fillStyle = '#b58a3a'
      g.fillRect(0, 0, W, Hh)
      g.strokeStyle = '#3a2810'
      g.lineWidth = 3
      g.strokeRect(8, 8, W - 16, Hh - 16)
      g.fillStyle = '#2a1a08'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'O.', W / 2, Hh * 0.4, W * 0.6, Hh * 0.42, FONTS.didot, '700')
      fit(g, 'editor', W / 2, Hh * 0.72, W * 0.7, Hh * 0.2, FONTS.gill, '600')
    },
    T.m(1.22, 1.5, 0.022),
    { ppm: 700, back: false },
  )
  F.box(0, 0, 0, w - 0.1, 0.06, d - 0.1, '#8a6a4a', { fold: null, mat: 'oak', shadow: false })
  F.box(0, fh, 0, w - 2 * t, 0.3, d - 2 * t, '#E2D8C2', { fold: null, mat: 'heights' })
  F.box(0, fh, 0, w + 0.06, 0.3, d + 0.06, STONE, { fold: null, mat: 'stone' })
  // the upper storey and its front gable
  const r = procHouse(T, {
    x0: -3.3, x1: 3.3, pid: 1977, name: 'odette', n: 2, g0: 3.9, fl: 3.4, attic: 0.9, y0: fh, D: d, gable: 'z', rh: 3.4, front: 'own', stucco: 'full', noGround: true,
    tint: UP, bays: 2, lit: (f, b) => (b === 0 ? 'green' : 'lit'), balconies: 0,
  }, out)
  // a lit attic window in the front gable (the wall sees it over the lip)
  T.add('sash', new THREE.CircleGeometry(0.42, 16), 0, r.H - 0.4 + r.rh * 0.36, -0.03, WIN_HOT)
  T.add('stone', new THREE.TorusGeometry(0.48, 0.07, 5, 16), 0, r.H - 0.4 + r.rh * 0.36, -0.02, STONE)
  // the quill weathervane on the gable's apex
  const apex = r.H - 0.4 + r.rh
  F.box(0, apex, d / 2 - 1.0, 0.1, 1.5, 0.1, C.iron, { fold: null, mat: 'iron' })
  {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.quadraticCurveTo(0.55, 0.9, 0.12, 2.3)
    s.quadraticCurveTo(-0.3, 1.0, 0, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 8 })
    F.geo(g, P.mustard, 0, apex + 1.4, d / 2 - 1.0, 0.6, { rz: -0.5 })
    F.box(0, apex + 1.1, d / 2 - 1.0, 1.2, 0.04, 0.04, C.iron, { fold: null, mat: 'iron' })
  }
  // the study: desk under the window, a green-shaded lamp (always lit), a chair, a shelf
  F.box(-1.3, 0, d / 2 - 1.0, 2.6, 0.76, 0.9, '#5a3a22', { fold: null, mat: 'oak', shadow: false })
  F.box(-1.3, 0.76, d / 2 - 1.0, 2.7, 0.07, 1.0, '#2f4a3a', { fold: null, mat: 'heights' })
  bankersLamp(c, F.world(-2.25, 0.83, d / 2 - 1.2), 0.3)
  F.box(-1.0, 0.83, d / 2 - 1.0, 0.9, 0.12, 0.62, C.cream, { fold: null, mat: 'heights' }) // pages
  F.box(-1.1, 0, d / 2 - 2.0, 0.6, 0.46, 0.6, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(-1.1, 0.46, d / 2 - 2.27, 0.6, 0.6, 0.08, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(1.8, 0, -d / 2 + 0.6, 2.4, 2.4, 0.5, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  for (let s = 0; s < 4; s++) for (let k = 0; k < 14; k++) F.box(0.75 + k * 0.15, 0.1 + s * 0.58, -d / 2 + 0.75, 0.11, 0.38, 0.22, [0x6a2a1a, 0x1e3a5a, 0x2a4a2a, 0x7a5a2a, 0x8a7a5a][(k * 3 + s) % 5], { fold: null, mat: 'heights' })
  // the lamp's warm pool on the desk and a dimmer one for the room (no street-lamp halo indoors)
  c.pool.push([...F.world(-1.6, 0, d / 2 - 1.1).toArray(), 2.4, 0.9])
  c.pool.push([...F.world(0.4, 0, -2.4).toArray(), 4.0, 1.4])
  out.studyLamp = F.world(-2.25, 1.45, d / 2 - 1.1)
  A.set('odette.house', F.world(0, 0, 0), 0)
  A.set('odette.house.door', F.world(2.15, 0, d / 2 + 0.7), 0)
  A.set('odette.door', F.world(2.15, 0, d / 2 + 0.7), 0)
  A.set('odette.desk', F.world(-1.1, 0, d / 2 - 1.9), 0)
  A.set('odette.desk.top', F.world(-1.0, 0.85, d / 2 - 1.0), 0)
  A.set('odette.window', F.world(-1.3, 1.6, d / 2 + 0.5), 0)
  A.set('odette.study', F.world(0, 0, 0), 0)
  A.set('writers.lamp', F.world(4.6, 0, d / 2 + 2.4), 0)
  out.signSpots['odette.house'] = F.world(5.6, 0, d / 2 + 0.9)
  const lp = F.world(4.6, 0, d / 2 + 1.6)
  c.lamp(lp.x, H, lp.z, Math.PI / 2)
}

// --------------------------------------------------------------- Terminal Row
function terminalRow(B, c, A, out, lamp) {
  // chambers of shells and sessions: brick and stucco office blocks with
  // drawn blinds; Dee's office on the corner by the lane
  const blinds = B.atlas.label(128, 128, (g, w, h) => {
    g.fillStyle = P.navyLight
    g.fillRect(0, 0, w, h)
    g.fillStyle = P.strata1
    for (let y = 6; y < h; y += 14) g.fillRect(4, y, w - 8, 8)
    g.fillStyle = P.navy
    g.fillRect(w / 2 - 2, 0, 4, h)
  })
  out.blindsRect = blinds
  const OFFICES = [
    [52, -128, 10, 12, 13, 0, 'PTS/1 CHAMBERS', 'zsh', 2311],
    [78, -128, 12, 12, 16.2, 0, 'TTY HOUSE', 'getty', 1204],
    [96, -128, 10, 12, 12, 0, 'SESSION ROOMS', 'tmux', 2205],
    [52, -96, 10, 10, 12.8, 0, 'PTS/2 CHAMBERS', 'vim', 2380],
    [96, -95, 12, 10, 13, 0, 'PTS/3 CHAMBERS', 'ssh', 2517],
    [84, -118, 10, 8, 10, Math.PI, 'SCREEN & Co.', 'screen', 2290],
    [102, -112, 8, 8, 9.6, Math.PI, 'TOP & SONS', 'top', 2450],
  ]
  OFFICES.forEach(([x, z, w, d, h, ry, title, name, pid], s) => {
    const T = frontT(c, x, z, d, ry)
    const n = Math.max(3, Math.round((h - 1) / 3.3))
    const tall = h > 14
    const r = procHouse(T, {
      ends: 'both', x0: -w / 2, x1: w / 2, pid, name, n: tall ? 4 : 3, g0: 4.2, fl: 3.3, D: d, front: 'own', stucco: s % 3 === 1 ? 'full' : 'ground', bays: Math.max(3, Math.round(w / 3)), litP: 0.55,
      lit: (f, i) => (hash(pid + f * 7 + i) < 0.25 ? 'green' : hash(pid * 3 + f + i * 5)),
    }, out)
    // drawn blinds on some windows (cream holland blinds, half down)
    for (let f = 1; f < (tall ? 4 : 3); f++)
      for (let i = 0; i < r.bays; i++) if (hash(pid * 5 + f * 3 + i) < 0.45) T.add('heights', box(1.05, 0.8, 0.02), r.bx(i), r.g0 + r.fl * (f - 1) + 1.6 + (f === 1 ? 0.62 : 0.5), 0.08, '#cdbd94')
    // ground floor: the chambers' door and big office windows, a gilt fascia
    for (let i = 0; i < r.bays; i++) {
      if (i === 0) door(T, r.bx(i), { pid, seed: pid })
      else {
        const lit = hash(pid + i) > 0.35
        T.add('sash', new THREE.PlaneGeometry(1.9, 2.1), r.bx(i), 1.95, 0.05, lit ? new THREE.Color(1.5, 1.2, 0.85) : C.windowDim)
        T.add('oak', box(2.2, 0.8, 0.2), r.bx(i), 0.4, 0.1, 0x2a1a12)
        T.add('stone', box(2.3, 0.3, 0.24), r.bx(i), 3.15, 0.12, STONE)
        if (lit) T.spill(r.bx(i), 1.0, 1.8)
      }
    }
    fascia(T, -w / 2 + 1.6, w / 2, 3.72, title, `${name}  ·  PID ${pid}`, FASCIA[s % FASCIA.length], { h: 0.66 })
  })

  // ---- Dee's office: ground floor of a corner block, cut open (a section model)
  const ox = 76
  const oz = -93.5
  const w = 9
  const d = 7
  const fh = 3.8
  const t = 0.25
  const F = frame(B, ox, H, oz, 0)
  const Ts = frameT(c, ox, H, oz + d / 2, 0) // the south (lane) front
  const Tw = frameT(c, ox - w / 2, H, oz, -Math.PI / 2) // the west (door) side
  const BR = 0xcfc0a8
  const INNER = '#6B6248' // khaki paper
  const NAVY = '#1b2a4a'
  // walls: back (north) solid, west with the door, east solid, south with the blind window
  wallP(F, 0, 0, -d / 2 + t / 2, w, fh, t, [0, 1], BR, INNER)
  wallP(F, w / 2 - t / 2, 0, 0, t, fh, d, [-1, 0], BR, INNER)
  wallP(F, -w / 2 + t / 2, 0, -1.3, t, fh, 4.4, [1, 0], BR, INNER) // west wall north of the door
  wallP(F, -w / 2 + t / 2, 0, 2.95, t, fh, 1.1, [1, 0], BR, INNER)
  wallP(F, -w / 2 + t / 2, 2.5, 1.6, t, fh - 2.5, 1.6, [1, 0], BR, INNER)
  // door frame and the open door (glazed upper panel)
  F.box(-w / 2 + 0.05, 0, 0.88, 0.1, 2.5, 0.1, '#2a1a12', { fold: null, mat: 'oak', shadow: false })
  F.box(-w / 2 + 0.05, 0, 2.32, 0.1, 2.5, 0.1, '#2a1a12', { fold: null, mat: 'oak', shadow: false })
  F.box(-w / 2 + 0.6, 0, 0.9 + 0.05, 1.2, 2.4, 0.08, '#24342c', { fold: null, ry: -1.2, mat: 'oak', shadow: false })
  // the lane front: navy shopfront joinery round the big window
  wallP(F, -3.4, 0, d / 2 - t / 2, 2.2, fh, t, [0, -1], NAVY, INNER, 'heights')
  wallP(F, 3.4, 0, d / 2 - t / 2, 2.2, fh, t, [0, -1], NAVY, INNER, 'heights')
  wallP(F, 0, 0, d / 2 - t / 2, 4.6, 0.9, t, [0, -1], NAVY, INNER, 'heights')
  wallP(F, 0, 3.1, d / 2 - t / 2, 4.6, fh - 3.1, t, [0, -1], NAVY, INNER, 'heights')
  // venetian blinds: slats with gaps, so the light makes stripes and the camera sees out
  for (let k = 0; k < 11; k++) F.box(0, 1.0 + k * 0.2, d / 2 - 0.2, 4.5, 0.03, 0.09, '#8a6a40', { fold: null, mat: 'heights', shadow: true })
  F.box(-2.25, 0.9, d / 2 - 0.2, 0.05, 2.2, 0.05, '#2a1a12', { fold: null, mat: 'oak', shadow: false })
  F.box(2.25, 0.9, d / 2 - 0.2, 0.05, 2.2, 0.05, '#2a1a12', { fold: null, mat: 'oak', shadow: false })
  F.box(0, 0.85, d / 2 + 0.02, 4.8, 0.1, 0.3, STONE, { fold: null, mat: 'stone' })
  // the gilt window lettering across the top of the glass (reads mirrored from inside)
  c.plate(3.6, 0.3, (g, W, Hh) => {
    g.fillStyle = 'rgba(18,24,20,1)'
    g.fillRect(0, 0, W, Hh)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'D.  ·  ENQUIRY AGENT', W / 2, Hh / 2 + 2, W * 0.94, Hh * 0.72, FONTS.copper, '700')
  }, Ts.m(0, 2.92, -0.02), { ppm: 300, both: true, back: false })
  // the fascia over the lane front
  Ts.add('heights', box(w, 0.66, 0.3), 0, 3.45, 0.15, NAVY)
  Ts.add('stone', box(w + 0.1, 0.12, 0.42), 0, 3.84, 0.2, STONE)
  c.plate(w - 0.6, 0.54, (g, W, Hh) => {
    g.fillStyle = '#121d34'
    g.fillRect(0, 0, W, Hh)
    g.strokeStyle = C.gold
    g.lineWidth = 3
    g.strokeRect(7, 7, W - 14, Hh - 14)
    g.fillStyle = C.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    fit(g, 'ENQUIRIES', W * 0.32, Hh * 0.52, W * 0.42, Hh * 0.6, FONTS.didot, '700')
    g.font = `600 ${Hh * 0.26}px ${FONTS.gill}`
    g.fillText('bash · interactive · pts/0 · PID 2048', W * 0.73, Hh * 0.52)
  }, Ts.m(0, 3.45, 0.305), { ppm: 220, back: false })
  out.deeWindow = { center: F.world(0, 2.0, d / 2 - 0.05), w: 4.6, h: 2.2, ry: 0 }
  // floor, ceiling and the storeys above (brick, sash windows, the '$')
  F.box(0, 0, 0, w - 0.1, 0.06, d - 0.1, '#7a5a3e', { fold: null, mat: 'oak', shadow: false })
  F.box(0, fh, 0, w - 2 * t, 0.3, d - 2 * t, '#D8CEB4', { fold: null, mat: 'heights' })
  F.box(0, fh, 0, w + 0.08, 0.3, d + 0.08, STONE, { fold: null, mat: 'stone', top: null })
  F.box(0, fh + 0.3, 0, w, 7.2, d, BR, { fold: null, mat: 'brick' })
  for (const T of [Ts, frameT(c, ox, H, oz - d / 2, Math.PI)]) {
    T.add('stone', box(w + 0.1, 0.5, 0.7), 0, fh + 7.0, 0.2, STONE2)
    T.add('stone', box(w + 0.1, 0.18, 0.9), 0, fh + 7.3, 0.3, STONE)
  }
  Ts.add('slate', roof(w, 2.8, d - 0.4, 0.16, 0.2), 0, fh + 7.4, -d / 2, 0xffffff)
  for (const s of [-1, 1]) Ts.add('brick', gableGeo(d - 0.4, 2.8, 0.3), s * (w / 2 - 0.15), fh + 7.4, -d / 2, BR, Math.PI / 2)
  Ts.add('brick', box(1.3, 3.6, 1.0), w / 2 - 0.4, fh + 9.6, -d / 2 + 1.2, BR)
  out.chimneys.push(Ts.p(w / 2 - 0.4, fh + 11.8, -d / 2 + 1.2))
  for (const [lx, lit] of [[-0.6, 'green'], [1.5, 'lit'], [3.5, 'dim']]) for (const [ly, k] of [[fh + 2.0, 0], [fh + 5.2, 1]]) win(Ts, lx, ly, 1.05, 1.9, k ? hash(lx * 3) : lit)
  for (const [lz, ly] of [[-2.2, fh + 2.0], [0.2, fh + 2.0], [-2.2, fh + 5.2], [0.2, fh + 5.2], [2.4, fh + 5.2]]) win(Tw, lz, ly, 1.05, 1.9, hash(lz * 7 + ly))
  for (const k of [0, 1]) Ts.add('stone', box(w, 0.22, 0.24), 0, fh + 0.3 + k * 3.2 - 0.11, 0.1, 0xd0c8b4)
  F.glyph('$', 2.6, 0.5, P.mustard, -2.9, fh + 0.9, d / 2 + 0.3)
  // the brass name plate and the PID oval by the door (west side)
  c.sign(0.42, 0.3, ['D.', { t: 'by appointment', f: FONTS.gill }], { bg: '#b8903e', fg: '#2a1a08', ppm: 600, rivets: false }, Tw.m(2.85, 1.55, 0.02))
  pidOval(c, 2048, Tw.m(1.6, 3.32, 0.04), 0.8)
  // inside: the desk (oak, green leather), the green-shaded lamp, chairs, corkboard, cabinet, hat stand
  const desk = frame(B, ox, H, oz + 1.6, 0)
  desk.box(0, 0, 0, 2.6, 0.76, 1.1, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  desk.box(0, 0.76, 0, 2.7, 0.08, 1.2, '#2f4a3a', { fold: null, mat: 'heights' })
  desk.box(-0.8, 0.84, 0.1, 0.3, 0.06, 0.3, '#1b2a4a', { fold: null, mat: 'heights' }) // an ink pad
  bankersLamp(c, desk.world(0.75, 0.84, -0.2), Math.PI - 0.35) // the green-shaded lamp
  desk.box(0.15, 0.84, 0.05, 0.6, 0.18, 0.42, '#5a3a22', { fold: null, mat: 'oak', shadow: false }) // the in-tray
  desk.box(0.15, 1.02, 0.05, 0.5, 0.04, 0.34, C.cream, { fold: null, mat: 'heights' })
  // the lamp's warm pool at the desk, and a dimmer one for the room (no street-lamp halo indoors)
  c.pool.push([...desk.world(0.4, 0, -0.1).toArray(), 2.4, 0.9])
  c.pool.push([...F.world(0, 0, -0.9).toArray(), 4.2, 0.9])
  // Dee's chair (behind the desk, window side) and the client chair
  desk.box(0, 0, 0.95, 0.62, 0.48, 0.6, '#3a2a1e', { fold: null, mat: 'heights' })
  desk.box(0, 0.48, 1.22, 0.62, 0.75, 0.08, '#3a2a1e', { fold: null, mat: 'heights' })
  desk.box(0, 0, -1.4, 0.62, 0.46, 0.6, '#33473c', { fold: null, mat: 'heights' })
  desk.box(0, 0.46, -1.68, 0.62, 0.62, 0.08, '#33473c', { fold: null, mat: 'heights' })
  // corkboard on the east wall
  F.box(w / 2 - t - 0.06, 1.0, -0.4, 0.08, 1.5, 2.6, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(w / 2 - t - 0.1, 1.06, -0.4, 0.04, 1.38, 2.48, '#C9A46A', { fold: null, mat: 'heights' })
  // oak filing cabinet (NE) with brass pulls, hat stand by the door
  F.box(w / 2 - 0.9, 0, -d / 2 + 0.7, 0.9, 1.4, 0.7, '#5a3a22', { fold: null, mat: 'oak', shadow: false })
  for (const y of [0.35, 0.8, 1.2]) F.box(w / 2 - 0.9, y, -d / 2 + 1.06, 0.3, 0.06, 0.04, P.mustard, { fold: null })
  F.box(-w / 2 + 0.7, 0, -0.4, 0.06, 1.8, 0.06, C.iron, { fold: null, mat: 'iron' })
  F.box(-w / 2 + 0.7, 0, -0.4, 0.5, 0.06, 0.5, C.iron, { fold: null, mat: 'iron' })
  F.box(-w / 2 + 0.7, 1.7, -0.4, 0.5, 0.04, 0.04, C.iron, { fold: null, mat: 'iron' })
  // the dado: oak panelling to 1.0 m on the solid walls, a cap rail, green sprigged paper above
  F.box(0, 0.06, -d / 2 + t + 0.03, w - 2 * t, 0.95, 0.04, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(w / 2 - t - 0.03, 0.06, 0, 0.04, 0.95, d - 2 * t, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(-w / 2 + t + 0.03, 0.06, -1.18, 0.04, 0.95, 4.1, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  F.box(0, 1.0, -d / 2 + t + 0.05, w - 2 * t, 0.05, 0.08, '#3a2416', { fold: null, mat: 'oak', shadow: false })
  F.box(w / 2 - t - 0.05, 1.0, 0, 0.08, 0.05, d - 2 * t, '#3a2416', { fold: null, mat: 'oak', shadow: false })
  F.box(-w / 2 + t + 0.05, 1.0, -1.18, 0.08, 0.05, 4.1, '#3a2416', { fold: null, mat: 'oak', shadow: false })
  {
    const y0 = 1.06
    const hp = fh - 0.05 - y0
    const G = ['#2F4A3A', '#4E6E52', '#8a7a4a']
    paper(c, w - 2 * t, hp, M(...F.world(0, y0 + hp / 2, -d / 2 + t + 0.03).toArray()), ...G)
    paper(c, d - 2 * t, hp, M(...F.world(w / 2 - t - 0.03, y0 + hp / 2, 0).toArray(), -Math.PI / 2), ...G)
    paper(c, 4.1, hp, M(...F.world(-w / 2 + t + 0.03, y0 + hp / 2, -1.18).toArray(), Math.PI / 2), ...G)
    // the strip south of the door and the wall over it (bare in doorway shots)
    paper(c, 0.88, hp, M(...F.world(-w / 2 + t + 0.03, y0 + hp / 2, 2.81).toArray(), Math.PI / 2), ...G)
    paper(c, 1.6, fh - 0.05 - 2.5, M(...F.world(-w / 2 + t + 0.03, 2.5 + (fh - 0.05 - 2.5) / 2, 1.6).toArray(), Math.PI / 2), ...G)
    F.box(-w / 2 + t + 0.03, 0.06, 2.81, 0.04, 0.95, 0.88, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  }
  // the "$" sign: on a bracket over the door (west), and big on the lane facade
  F.box(-w / 2 - 0.6, 2.9, 1.6, 1.2, 0.08, 0.08, C.iron, { fold: null, mat: 'iron' })
  F.glyph('$', 1.0, 0.3, P.mustard, -w / 2 - 1.05, 1.95, 1.6, Math.PI / 2)
  // switchboard: an oak exchange cabinet at the street corner, cables down to the TTY Switch House
  const S = frame(B, 88, H, -86.5, 0)
  const SS = frameT(c, 88, H, -86.5 + 0.6, 0)
  S.box(0, 0, 0, 3.6, 2.4, 1.2, '#4a2e1c', { fold: null, mat: 'oak', shadow: false })
  S.box(0, 2.4, 0, 4.0, 0.14, 1.6, C.ironGreen, { fold: null, mat: 'iron' })
  SS.add('iron', new THREE.ConeGeometry(0.4, 0.35, 4), 0, 2.72, -0.6, C.ironGreen, Math.PI / 4)
  for (const s of [-1, 1]) SS.c.globe(...SS.pa(s * 1.7, 2.75, 0.05), 0.12)
  c.plate(3.2, 1.2, (g, W, Hh) => {
    g.fillStyle = '#b58a3a'
    g.fillRect(0, 0, W, Hh)
    g.fillStyle = '#2a1a08'
    g.textAlign = 'center'
    g.font = `700 ${Hh * 0.11}px ${FONTS.copper}`
    g.fillText('TERMINAL ROW EXCHANGE', W / 2, Hh * 0.13)
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 3; k++) {
        const x = W * (0.2 + k * 0.3)
        const y = Hh * (0.42 + r * 0.36)
        g.fillStyle = '#1a1208'
        g.beginPath()
        g.arc(x, y, Hh * 0.07, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#2a1a08'
        g.font = `700 ${Hh * 0.1}px ${FONTS.mono}`
        g.fillText(`pts/${r * 3 + k}`, x, y + Hh * 0.17)
      }
  }, SS.m(0, 1.5, 0.02), { ppm: 200 })
  for (let k = 0; k < 6; k++) SS.add('brass', cyl(0.05, 0.05, 0.12, 8), -0.96 + (k % 3) * 0.96, 1.5 + (k < 3 ? 0.4 : -0.03), 0.08, C.brass, 0, Math.PI / 2)
  c.sign(2.4, 0.36, ['SWITCHBOARD', { t: 'to the TTY Switch House', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 18], ppm: 200 }, SS.m(0, 2.24, 0.03))
  out.switchboard = S.world(0, 1.0, 0.6)
  A.set('switchboard', S.world(0, 0, 1.6), Math.PI)

  A.set('dee.office', F.world(0, 0, 0), 0)
  A.set('dee.office.door', F.world(-w / 2 - 0.9, 0, 1.6), -Math.PI / 2)
  A.set('dee.office.doorway', F.world(-w / 2 + 0.2, 0, 1.6), -Math.PI / 2)
  A.set('dee.office.inside', F.world(-1.2, 0, -0.6), 0)
  A.set('dee.desk', desk.world(0, 0, 0.95), Math.PI)
  A.set('dee.chair', desk.world(0, 0, 0.95), Math.PI)
  A.set('dee.desk.top', desk.world(0, 0.84, 0), 0)
  A.set('dee.client.chair', desk.world(0, 0, -1.4), 0)
  A.set('dee.corkboard', F.world(w / 2 - t - 0.12, 1.75, -0.4), -Math.PI / 2)
  A.set('dee.corkboard.stand', F.world(w / 2 - 1.3, 0, -0.4), -Math.PI / 2)
  A.set('dee.window', F.world(0, 2.0, d / 2 - 0.2), 0)
  A.set('dee.window.out', F.world(0, 2.0, d / 2 + 2.5), Math.PI)
  A.set('terminal.row', new THREE.Vector3(76, H, -106), 0)
  for (let z = -138; z < -86; z += 13) lamp(61.2, z, -Math.PI / 2)
  lamp(70, -88, Math.PI / 2)
  lamp(ox - w / 2 - 1.4, oz - 1.2, Math.PI)
  streetPlate(frameT(c, 56.98, H, -98.2, Math.PI / 2), 0, 3.4, 0.03, 'TERMINAL ROW', 'shells  ·  sessions  ·  ptys')
  fingerpost(c, 61.3, -101.6, [['TERMINAL ROW', Math.PI / 2], ['LIBRARY LANE', -Math.PI / 2], ['GATED ESTATES', 0]])
}

// --------------------------------------------------------------- the Gated Estates
function gatedEstates(B, c, A, out, lamp) {
  const comps = [
    [134, -134],
    [176, -134],
    [134, -100],
    [176, -100],
  ]
  const BRK = [0xc8b49a, 0xd9c69c, 0xb8a58c, 0xe6cfae]
  comps.forEach(([cx, cz], ci) => {
    const w = 34
    const d = 24
    const gs = cz < -117 ? 1 : -1 // the gate faces the road
    const zg = cz + (gs * d) / 2
    const zb = cz - (gs * d) / 2
    const bc = BRK[ci]
    // brick walls with stone copings and piers (thin all the same: namespaces)
    const wall = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0)
      const ry = Math.atan2(-(z1 - z0), x1 - x0)
      c.add('brick', box(L, 3.0, 0.3), M((x0 + x1) / 2, H + 1.5, (z0 + z1) / 2, ry), bc)
      c.add('stone', box(L + 0.1, 0.16, 0.44), M((x0 + x1) / 2, H + 3.08, (z0 + z1) / 2, ry), STONE)
      const n = Math.max(1, Math.round(L / 4.2))
      for (let k = 0; k <= n; k++) {
        const t = k / n
        c.add('brick', box(0.55, 3.3, 0.55), M(x0 + (x1 - x0) * t, H + 1.65, z0 + (z1 - z0) * t, ry), bc)
        c.add('stone', box(0.66, 0.14, 0.66), M(x0 + (x1 - x0) * t, H + 3.37, z0 + (z1 - z0) * t, ry), STONE)
      }
    }
    wall(cx - w / 2, zb, cx + w / 2, zb)
    wall(cx - w / 2, zb, cx - w / 2, zg)
    wall(cx + w / 2, zb, cx + w / 2, zg)
    wall(cx - w / 2, zg, cx - 2.2, zg)
    wall(cx + 2.2, zg, cx + w / 2, zg)
    // gate piers with ball finials, open iron gates, the cgroup meters (memory, cpu, io)
    for (const s of [-1, 1]) {
      const px = cx + s * 1.9
      c.add('stone', box(0.7, 3.8, 0.7), M(px, H + 1.9, zg), 0xd0c8b4)
      c.add('stone', box(0.86, 0.18, 0.86), M(px, H + 3.89, zg), STONE)
      c.add('stone', new THREE.SphereGeometry(0.3, 12, 8), M(px, H + 4.28, zg), STONE)
      // a gate leaf swung open against the wall
      const gx = cx + s * 1.55
      for (let k = 0; k < 9; k++) c.add('iron', box(0.03, 2.3, 0.03), M(gx, H + 1.15, zg - gs * (0.1 + k * 0.17)), C.iron)
      for (const y of [0.2, 1.2, 2.2]) c.add('iron', box(0.04, 0.05, 1.5), M(gx, H + y, zg - gs * 0.8), C.iron)
    }
    const MT = frameT(c, cx, H, zg + gs * 0.35, gs > 0 ? 0 : Math.PI)
    for (const [k, label, needle, mx, my] of [[-1, 'memory', 0.9, -1.9, 2.2], [0, 'cpu', -0.2, 1.9, 2.2], [1, 'io', 0.4, 1.9, 1.35]]) {
      MT.add('brass', cyl(0.24, 0.24, 0.08, 18), mx, my, 0.02, C.brass, 0, Math.PI / 2)
      MT.add('heights', new THREE.CircleGeometry(0.2, 18), mx, my, 0.065, C.cream)
      MT.add('iron', box(0.02, 0.17, 0.01), mx, my + 0.04, 0.07, C.iron, 0, 0, needle)
      c.sign(0.5, 0.14, [label], { bg: C.enamelNavy, fg: C.cream, font: FONTS.gill, ppm: 300 }, MT.m(mx, my - 0.33, 0.03))
    }
    c.sign(2.4, 0.42, [`ESTATE ${['A', 'B', 'C', 'D'][ci]}`, { t: 'own PIDs from 1 · own view', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [36, 20], ppm: 200 }, MT.m(0, 3.25, -0.3))
    MT.add('iron', box(3.2, 0.08, 0.08), 0, 3.0, -0.35, C.iron)
    // inside: villas numbered from 1, and the little "1" statue
    for (let k = 0; k < 3; k++) {
      const hx = -11 + k * 11
      const T = frontT(c, cx + hx, cz - gs * 4, 6, gs > 0 ? 0 : Math.PI)
      procHouse(T, { x0: -3, x1: 3, pid: k + 1, name: '', n: 2, g0: 4.2, fl: 3.0, attic: 0.6, D: 6, bays: 2, rh: 2.4, front: 'std', stucco: ci % 2 ? 'full' : 'ground', nameplate: false, smoke: k === 1, steps: false, balconies: 0, dormer: false }, out)
    }
    const SF = frame(B, cx, H, cz + gs * 3, gs > 0 ? 0 : Math.PI)
    SF.box(0, 0, 0, 1.4, 1.0, 1.4, STONE2, { fold: null, mat: 'stone' })
    SF.box(0, 1.0, 0, 1.6, 0.12, 1.6, STONE, { fold: null, mat: 'stone' })
    SF.glyph('1', 1.6, 0.4, P.mustard, 0, 1.12, 0)
    planeTree(c, cx - 14, H, cz + gs * 6, 0.75, ci * 3)
    planeTree(c, cx + 14, H, cz + gs * 6, 0.7, ci * 3 + 1)
    const lp = frameT(c, cx, H, zg, 0)
    lp.lamp(-3.4, gs * 0.9, 0)
    lp.lamp(3.4, gs * 0.9, Math.PI)
  })
  A.set('estates', new THREE.Vector3(155, H, -116), 0)
}

// --------------------------------------------------------------- Init Hill: the Italianate manor of PID 1
function initHill(B, c, A, out, lamp) {
  const top = H + 12
  const F = frame(B, 3, top, -159, 0)
  const T = frameT(c, 3, top, -155, 0) // the front (south) face
  const MW = 13
  const MD = 8
  const MH = 8.5
  const CREAM = '#9C8664' // warm, weathered stucco (not the brightest thing on the hill)
  const SOOT = new THREE.Color('#584C3A')
  const RUSTI = 0xd2bc98
  // the house: rusticated ground floor, smooth stucco above, a bracketed cornice, a low hipped roof
  T.add('heights', box(MW, MH, MD), 0, MH / 2, -MD / 2, CREAM)
  T.add('stone', box(MW + 0.06, 4.0, MD + 0.06), 0, 2.0, -MD / 2, RUSTI)
  T.add('stone', box(MW + 0.2, 0.28, MD + 0.2), 0, 4.1, -MD / 2, STONE)
  T.add('stone', box(MW + 0.1, 0.16, 0.22), 0, 4.86, 0.06, STONE2) // the first-floor sill course
  // soot: the stucco darkens up under the cornice (a vertex-colour wash over the front)
  const wash = (x0, x1, y0, y1, z, k = 0.75) => {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, 1, 4)
    const pos = g.attributes.position
    const cc = new Float32Array(pos.count * 3)
    const base = new THREE.Color(CREAM)
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getY(i) + (y1 - y0) / 2) / (y1 - y0)
      const v = Math.max(0, (u - 0.45) / 0.55)
      const cl = base.clone().lerp(SOOT, v * v * k)
      cc.set([cl.r, cl.g, cl.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3))
    addNS(c, 'heights', g, T.m((x0 + x1) / 2, (y0 + y1) / 2, z), null, true)
  }
  wash(-3.2, MW / 2, 4.2, MH, 0.012, 0.9)
  // quoins up the upper storey, both faces of the east corner and the tower's front corners
  for (let y = 4.3, k = 0; y < MH - 0.5; y += 0.56, k++) {
    const qw = k % 2 ? 0.34 : 0.52
    T.add('stone', box(qw, 0.26, 0.08), MW / 2 - qw / 2, y + 0.13, 0.03, STONE)
    T.add('stone', box(0.08, 0.26, qw), MW / 2 + 0.03, y + 0.13, -qw / 2, STONE)
  }
  T.add('stone', box(MW + 0.9, 0.36, MD + 0.9), 0, MH + 0.18, -MD / 2, STONE)
  for (let x = -MW / 2 + 0.4; x <= MW / 2 - 0.3; x += 1.08) T.add('stone', box(0.16, 0.4, 0.42), x, MH - 0.2, 0.2, STONE2)
  const hip = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4)
  c.add('slate', hip, T.m(0, MH + 0.36 + 1.1, -MD / 2, 0, 0, 0, MW + 0.6, 2.2, MD + 0.6), 0xffffff)
  // chimneys
  for (const s of [-1, 1]) {
    T.add('heights', box(1.0, 3.2, 0.8), s * 4.2, MH + 1.6, -MD / 2, CREAM)
    T.add('stone', box(1.2, 0.2, 1.0), s * 4.2, MH + 3.2, -MD / 2, STONE)
    out.chimneys.push(T.p(s * 4.2, MH + 3.6, -MD / 2))
  }
  // the belvedere tower at the west end, the "1" weathervane on top
  {
    const tx = -5.0
    const tw = 3.6
    const th = MH + 4.8
    T.add('heights', box(tw, th, tw), tx, th / 2, -tw / 2 + 0.4, CREAM)
    T.add('stone', box(tw + 0.06, 4.0, tw + 0.06), tx, 2.0, -tw / 2 + 0.4, RUSTI)
    T.add('stone', box(tw + 0.2, 0.22, tw + 0.2), tx, MH - 0.1, -tw / 2 + 0.4, STONE) // string course at the eaves
    wash(tx - tw / 2, tx + tw / 2, 4.2, th, 0.412, 0.9)
    for (let y = 4.3, k = 0; y < th - 0.6; y += 0.56, k++) {
      const qw = k % 2 ? 0.3 : 0.46
      for (const s of [-1, 1]) T.add('stone', box(qw, 0.26, 0.08), tx + s * (tw / 2 - qw / 2), y + 0.13, 0.43, STONE)
      T.add('stone', box(0.08, 0.26, qw), tx - tw / 2 - 0.03, y + 0.13, 0.4 - qw / 2, STONE)
    }
    T.add('stone', box(tw + 0.6, 0.3, tw + 0.6), tx, th + 0.15, -tw / 2 + 0.4, STONE)
    c.add('slate', hip, T.m(tx, th + 0.3 + 0.8, -tw / 2 + 0.4, 0, 0, 0, tw + 0.5, 1.6, tw + 0.5), 0xffffff)
    for (const [y, h] of [[5.6, 2.2], [MH + 2.5, 1.9]]) {
      win(T, tx, y, 1.0, h, 'lit', { z: 0.4, trim: STONE })
      T.add('stone', new THREE.TorusGeometry(0.62, 0.1, 6, 12, Math.PI), tx, y + h / 2, 0.52, STONE)
    }
    // the weathervane "1"
    T.add('iron', cyl(0.05, 0.05, 2.6, 6), tx, th + 2.4, -tw / 2 + 0.4, C.iron)
    T.add('iron', box(1.6, 0.05, 0.05), tx, th + 2.2, -tw / 2 + 0.4, C.iron)
    T.add('iron', box(0.05, 0.05, 1.6), tx, th + 2.2, -tw / 2 + 0.4, C.iron)
    const g1 = glyphGeo('1', 1.4, 0.12)
    T.add('brass', g1, tx, th + 2.8, -tw / 2 + 0.4, C.brass)
  }
  // windows: tall arched sashes, two floors
  for (const lx of [-2.2, 2.2, 4.8]) {
    win(T, lx, 6.1, 1.1, 2.3, lx > 4 ? 'dim' : 'lit', { trim: STONE })
    T.add('stone', new THREE.TorusGeometry(0.66, 0.1, 6, 12, Math.PI), lx, 7.25, 0.12, STONE)
  }
  for (const lx of [-2.2, 2.2, 4.8]) win(T, lx, 2.0, 1.1, 2.3, lx === 4.8 ? 'lit' : 'dim', { trim: STONE, spill: 1.6 })
  // the portico: four columns, an entablature, a balustraded balcony over it
  for (const dx of [-2.4, -1.35, 1.35, 2.4]) {
    T.add('stone', cyl(0.22, 0.26, 3.6, 14), dx, 0.25 + 1.8, 1.4, 0xe8e0cc)
    T.add('stone', box(0.6, 0.25, 0.6), dx, 0.25 + 0.12, 1.4, STONE)
    T.add('stone', box(0.6, 0.2, 0.6), dx, 3.95, 1.4, STONE)
  }
  T.add('stone', box(5.4, 0.5, 2.0), 0, 4.3, 0.95, STONE)
  T.add('stone', box(5.4, 0.12, 2.0), 0, 4.6, 0.95, STONE2)
  for (let k = 0; k <= 16; k++) T.add('stone', cyl(0.06, 0.08, 0.6, 6), -2.6 + k * 0.325, 4.96, 1.85, 0xe8e0cc)
  T.add('stone', box(5.4, 0.12, 0.24), 0, 5.32, 1.85, STONE)
  T.add('stone', box(4.2, 0.25, 1.9), 0, 0.125, 1.05, 0xc8c0b0) // the porch floor
  // the door: dark-green panelled double leaves under a lit fanlight, a raised brass "1" at head height
  F.box(0, 0, 4.02, 2.6, 4.0, 0.14, STONE, { fold: null, mat: 'stone' })
  F.box(0, 0.2, 4.06, 2.0, 3.6, 0.1, '#1a1410', { fold: null, mat: 'oak', shadow: false })
  const DG = '#2C4638'
  for (const s of [-1, 1]) {
    const lx = s * 0.47
    F.box(lx, 0.25, 4.13, 0.9, 2.75, 0.06, DG, { fold: null, mat: 'oak', shadow: false })
    for (const [py, ph] of [[0.45, 0.95], [1.6, 1.2]]) {
      F.box(lx, py, 4.17, 0.6, ph, 0.03, '#36543F', { fold: null, mat: 'oak', shadow: false })
      F.box(lx, py - 0.04, 4.185, 0.68, 0.04, 0.04, '#1c2a23', { fold: null, mat: 'oak', shadow: false })
      F.box(lx, py + ph, 4.185, 0.68, 0.04, 0.04, '#1c2a23', { fold: null, mat: 'oak', shadow: false })
    }
    c.add('brass', new THREE.SphereGeometry(0.06, 10, 8), M(...F.world(s * 0.1, 1.3, 4.2).toArray()), C.brass)
  }
  F.box(0, 3.0, 4.14, 2.0, 0.1, 0.1, DG, { fold: null, mat: 'oak', shadow: false }) // the transom
  c.add('sash', new THREE.CircleGeometry(0.9, 18, 0, Math.PI), M(...F.world(0, 3.1, 4.12).toArray(), 0, 0, 0, 1, 0.78, 1), new THREE.Color(1.7, 1.25, 0.75))
  for (let k = 1; k < 6; k++) {
    const a = (k / 6) * Math.PI
    c.add('iron', box(0.03, 0.66, 0.02), M(...F.world(Math.cos(a) * 0.36, 3.1 + Math.sin(a) * 0.28, 4.135).toArray(), 0, 0, a - Math.PI / 2), 0x1b2420)
  }
  for (const s of [-1, 1]) F.box(s * 1.08, 0.25, 4.16, 0.22, 3.6, 0.14, STONE, { fold: null, mat: 'stone' })
  F.box(0, 3.82, 4.17, 2.4, 0.22, 0.18, STONE, { fold: null, mat: 'stone' })
  F.glyph('1', 0.6, 0.06, P.mustard, 0.47, 1.25, 4.2)
  c.add('brass', box(0.3, 0.07, 0.02), M(...F.world(-0.47, 1.05, 4.17).toArray()), C.brass) // letter plate
  F.box(0, 0, 4.6, 3.4, 0.2, 1.4, C.stoneDark, { fold: null, mat: 'stone' })
  c.pool.push([...T.pa(0, 0.2, 0.9), 3.6, 1.6]) // the lit entrance
  // the ring of keys (unit files) over the door, above the balcony
  {
    const ry0 = 6.75
    const R = 0.7
    c.add('brass', new THREE.TorusGeometry(R, 0.06, 6, 32), M(...F.world(0, ry0, 4.32).toArray()), C.brass)
    c.add('brass', box(0.08, 0.5, 0.06), M(...F.world(0, ry0 + R + 0.2, 4.3).toArray()), C.brass) // its hook
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + 0.42 + (i / 7) * (Math.PI - 0.84)
      const px = Math.cos(a) * R
      const py = ry0 + Math.sin(a) * R
      const sw = (px / R) * 0.18 // they hang a little splayed
      const at = (dx, dy) => M(...F.world(px + dx * Math.cos(sw) - dy * Math.sin(sw), py + dx * Math.sin(sw) + dy * Math.cos(sw), 4.34 + (i % 2) * 0.02).toArray(), 0, 0, sw)
      c.add('brass', new THREE.TorusGeometry(0.075, 0.02, 4, 10), at(0, -0.08), C.brass) // the bow
      c.add('brass', cyl(0.022, 0.022, 0.4, 6), at(0, -0.36), C.brass) // the shaft
      c.add('brass', box(0.11, 0.09, 0.03), at(0.05, -0.5), C.brass) // the bit
    }
  }
  c.sign(2.6, 0.5, ['INIT HOUSE', { t: 'PID 1  ·  ancestor of all', f: FONTS.didot }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 24], ppm: 220 }, T.m(0, 4.3, 1.96))
  // the long low ORPHANAGE wing (brick, slate)
  {
    const WT = frameT(c, -9.5, top, -158.5 + 2.3, 0)
    WT.add('brick', box(9.6, 3.6, 4.6), 0, 1.8, -2.3, 0xd9c69c)
    WT.add('slate', roof(9.6, 1.8, 4.6, 0.14, 0.3), 0, 3.6, -2.3, 0xffffff)
    WT.add('brick', gableGeo(4.6, 1.8, 0.3), -4.65, 3.6, -2.3, 0xd9c69c, Math.PI / 2)
    WT.add('stone', box(9.7, 0.22, 0.3), 0, 3.5, 0.08, STONE)
    for (let i = 0; i < 4; i++) win(WT, -3.6 + i * 2.4, 1.6, 0.9, 1.4, i === 1 ? 'dim' : 'lit', { spill: 1.2 })
    c.sign(3.4, 0.56, ['ORPHANAGE', { t: 'orphans re-parented to PID 1', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [50, 22], ppm: 200 }, WT.m(0, 2.95, 0.1))
    WT.add('iron', box(0.05, 0.6, 0.05), 3.9, 4.9, -2.3, C.iron)
    WT.add('brass', cyl(0.12, 0.2, 0.3, 10, 0, true), 3.9, 5.25, -2.3, C.brass)
  }
  A.set('init.door', F.world(0, 0, 5.4), 0)
  A.set('init.hill', new THREE.Vector3(0, top, -150))
  c.lamp(3 - 5.5, top, -159 + 5.5, 0)
  c.lamp(3 + 5.5, top, -159 + 5.5, Math.PI)
  void HILL
}

// --------------------------------------------------------------- the town behind (north of the districts)
const VISTAS = [
  { x: -70, z: -150, names: ['getty', 'login', 'agetty'] },
  { x: 65, z: -150, names: ['sshd', 'mosh-server', 'telnetd'] },
]
// back-street terraces in rows: brick or stucco blocks, slate roofs, lit
// windows on the south faces, chimneys; no doors or plates
function backTown(c, out) {
  const row = (z, xs, h0) => {
    for (const [a, b] of xs)
      for (let x = a; x + 9 <= b; x += 10) {
        const k = Math.round(x * 7 + z)
        const w = 9.8
        const D = 10
        const h = h0 + Math.floor(hash(k * 3.3) * 3) * 2.2
        // the houses that close the views up Writers' Walk and Terminal Row: dressed fronts
        const vista = VISTAS.find((v) => v.z === z && x < v.x + 4 && x + w > v.x - 4)
        if (vista) {
          const T = frameT(c, x + w / 2, H, z, 0)
          const pid = 3100 + Math.abs(k % 700)
          procHouse(T, { x0: -w / 2, x1: w / 2, pid, name: vista.names[Math.abs(k) % vista.names.length], n: 3, g0: 4.2, fl: 3.2, D, bays: 3, front: 'std', doorBay: 1, stucco: 'ground', litP: 0.7, balconies: 0.5, shutters: '#2E3B33' }, out)
          c.lamp(x + w / 2 + 2.6, H, z + 1.4, Math.PI)
          continue
        }
        const full = hash(k * 1.7) < 0.3
        // (stucco a shade down: a far cream block under the moon otherwise reads lavender-white)
        const tint = full ? new THREE.Color(STUCCO[Math.abs(k) % STUCCO.length]).multiplyScalar(0.72) : BRICKS[Math.abs(k) % BRICKS.length]
        c.add(full ? 'heights' : 'brick', box(w, h, D), M(x + w / 2, H + h / 2, z - D / 2), tint)
        c.add('slate', roof(w, 3.0, D - 0.4, 0.16, 0.2), M(x + w / 2, H + h, z - D / 2), 0xffffff)
        c.add('stone', box(w + 0.1, 0.4, 0.5), M(x + w / 2, H + h - 0.3, z + 0.1), STONE2)
        const floors = Math.floor((h - 1) / 3.2)
        for (let f = 0; f < floors; f++)
          for (let j = 0; j < 3; j++) {
            const r = hash(k * 11 + f * 5 + j)
            const col = r < 0.1 ? WIN_HOT : r < 0.6 ? C.windowLit : r < 0.75 ? C.windowDim : C.windowDark
            c.add('sash', new THREE.PlaneGeometry(1.0, 1.7), M(x + 1.8 + j * 3.1, H + 2.0 + f * 3.2, z + 0.03), col)
          }
        // lit attics: dormers on the south slope
        for (const dx of [2.4, 7.4]) {
          if (hash(k * 5.9 + dx) > 0.55) continue
          c.add('slate', box(1.4, 1.5, 1.4), M(x + dx, H + h + 0.75, z - 1.6), 0x9098a8)
          c.add('slate', roof(1.6, 0.5, 1.7, 0.1, 0.1), M(x + dx, H + h + 1.5, z - 1.6, Math.PI / 2), 0xffffff)
          const r = hash(k * 3.1 + dx)
          c.add('sash', new THREE.PlaneGeometry(0.8, 0.95), M(x + dx, H + h + 0.72, z - 0.88), r < 0.75 ? (r < 0.25 ? WIN_HOT : C.windowLit) : C.windowDim)
        }
        if (hash(k * 2.7) < 0.7) {
          const chx = x + 1 + hash(k * 7) * (w - 2)
          c.add('brick', box(1.2, 3.6, 0.9), M(chx, H + h + 2.2, z - D / 2), 0xd0b8a0)
          if (hash(k * 4.9) < 0.18) out.chimneys.push(new THREE.Vector3(chx, H + h + 4.4, z - D / 2))
        }
      }
  }
  row(-136, [[-206, -104]], 8.4) // behind Daemon Row
  row(-150, [[-206, -34], [34, 112]], 9)
  row(-176, [[-206, -34], [34, 206]], 10.6)
  row(-200, [[-206, 206]], 12)
}

// --------------------------------------------------------------- tall stacks behind the lane
// a laundry and two works chimneys in the back gardens: their smoke, warm from the
// gaslight below, rises over the parapet in the shots from the wall (cold_open b1)
function stacks(c, out) {
  for (const [x, z, h, seed] of [[-118.5, -97.5, 17, 1], [-98, -104, 20, 2], [-131, -98.5, 14.5, 3]]) {
    c.add('stone', box(2.4, 1.2, 2.4), M(x, H + 0.6, z), STONE2)
    c.add('brick', cyl(0.62, 0.95, h, 12), M(x, H + 1.2 + h / 2, z), 0xc8a088)
    for (const f of [0.3, 0.55, 0.8]) c.add('iron', cyl(0.97 - f * 0.33, 0.97 - f * 0.33, 0.12, 12, 0, true), M(x, H + 1.2 + h * f, z), C.iron)
    c.add('stone', cyl(0.8, 0.72, 0.45, 12), M(x, H + 1.2 + h, z), STONE)
    // a boiler house at its foot, its door and window lit
    c.add('brick', box(3.4, 2.8, 2.6), M(x, H + 1.4, z + 2.4), 0xb8a58c)
    c.add('slate', roof(3.4, 0.9, 2.6, 0.12, 0.2), M(x, H + 2.8, z + 2.4), 0xffffff)
    c.add('sash', new THREE.PlaneGeometry(0.9, 1.1), M(x - 0.8, H + 1.6, z + 3.72), WIN_HOT)
    c.add('sash', new THREE.PlaneGeometry(0.8, 1.8), M(x + 0.8, H + 0.95, z + 3.72), C.windowLit)
    c.spill.push([x, H + 0.2, z + 4.6, 2.2, 0.5])
    out.puffs.push({ pos: [x, H + h + 2.2, z], rate: 0.11, n: 8, rise: 12, size: 3.4, col: [0.6, 0.45, 0.32], a: 0.4, seed: seed * 7.3, wind: [-3, 0, 1.5] })
  }
}

// --------------------------------------------------------------- lawns on Init Hill's terraces, a flagged path up the middle
function hillLawns(B, c) {
  const gap = 2.6
  for (let i = 0; i < HILL.rings.length - 1; i++) {
    const [ro, so] = HILL.rings[i]
    const [ri, si] = HILL.rings[i + 1]
    const y = Y.heights + (i + 1) * 3 + 0.012
    const dO = Math.asin(gap / ro)
    const dI = Math.asin(gap / ri)
    const sh = new THREE.Shape()
    const N = 72
    for (let k = 0; k <= N; k++) {
      const a = Math.PI / 2 + dO + (k / N) * (Math.PI * 2 - 2 * dO)
      const px = ro * Math.cos(a)
      const pz = so * Math.sin(a)
      if (k === 0) sh.moveTo(px, -pz)
      else sh.lineTo(px, -pz)
    }
    for (let k = N; k >= 0; k--) {
      const a = Math.PI / 2 + dI + (k / N) * (Math.PI * 2 - 2 * dI)
      sh.lineTo(ri * Math.cos(a), -si * Math.sin(a))
    }
    const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2)
    g.translate(HILL.x, y, HILL.z)
    B.geo('oak', g, i % 2 ? LAWN : LAWN2, { shadow: false })
    // the flagged path across this terrace
    B.geo('flags', quad(HILL.x - gap, HILL.x + gap, HILL.z + si, HILL.z + so, y), '#8E8676', { shadow: false })
  }
  // the summit: lawn round a flagged forecourt before the portico
  {
    const [rx, rz] = HILL.rings[HILL.rings.length - 1]
    const y = Y.heights + HILL.rings.length * 3 + 0.012
    const sh = new THREE.Shape()
    sh.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0)
    const [fx0, fx1, fz0, fz1] = [-7, 9, -157 - HILL.z, -149.5 - HILL.z]
    const hole = new THREE.Path()
    hole.moveTo(fx0, -fz0)
    hole.lineTo(fx0, -fz1)
    hole.lineTo(fx1, -fz1)
    hole.lineTo(fx1, -fz0)
    hole.closePath()
    sh.holes.push(hole)
    const g = new THREE.ShapeGeometry(sh, 48).rotateX(-Math.PI / 2)
    g.translate(HILL.x, y, HILL.z)
    B.geo('oak', g, LAWN, { shadow: false })
    B.geo('flags', quad(HILL.x + fx0, HILL.x + fx1, HILL.z + fz0, HILL.z + fz1, y), '#8E8676', { shadow: false })
    B.geo('flags', quad(HILL.x - gap, HILL.x + gap, HILL.z + fz1, HILL.z + rz, y + 0.002), '#8E8676', { shadow: false })
  }
  void c
}
