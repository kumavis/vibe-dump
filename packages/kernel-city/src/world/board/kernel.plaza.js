// MOTHERBOARD TOWN, the kernel: THE UNDERCLIFF PLAZA (the concourse floor and
// VFS Plaza), the SYS_CALL_TABLE, /proc and the SIGNAL POST.
//
//   VFS        the lidded BGA on the root rotunda's footprint (vfs.fountain): a
//              "/" etched in the nickel lid, a pin-fin heat sink on it whose pins
//              sway like anemones (their tips light with path lookups, close up
//              while the disk is full); the mount-table mosaic redrawn as the
//              BGA's fanout in copper and silk (the directory tree: /, /proc,
//              /sys, /dev, /run, /tmp, /boot/efi, /dev/shm), claim 'vfs-mosaic'
//   turnstiles the eight open-file turnstiles (struct file) as gold tripods on
//              TO-92 drums, where paper.turnstile(i) stands (the clockwork's
//              iron and brass are never skinned, so they were missing)
//   table      the sys_call_table: TSSOP segments along the concourse, under the
//              pneumatic line, every lift's landing trace running into it (a
//              gold via at each lift foot, a three-trace bus), gaps where the
//              cast crosses; a hedge of 0402s and a few blossoms along it
//   heat pipe  the pneumatic line (VFS -> the drum, books' capsules ride it) as
//              a copper heat pipe on gold header pins
//   /proc      Pip's kiosk keeps its pigeonholes (the director reads them); a
//              gold header-pin crown, J5 silk, a per-PID blossom bed and two
//              vines creeping up its sides
//   signal     the Signal Post keeps its slot wall (hangup's close-up); a
//              carrier-tape reel on its feeder beside it, kill's trace in
import * as THREE from 'three'
import { G, mat, hash, offsetLine, compose, lin } from './kit.js'
import { cyl16, cyl32 } from './kernel.parts.js'

export const VFS = { x: -136, z: -26 }
// the table's segments (x ranges), clear of the cast's crossings: lifts 0-3 to
// /dev/null and the turnstiles, 257 to Pip's kiosk, 103 to the drum, 62 to the
// Signal Post
export const TABLE = { z: -49.4, segs: [[-116, -84], [-64, -14], [12, 30], [50, 86], [100, 140], [150, 192]] }

export function buildPlaza(K, P, { drop, G: GR }) {
  const pcol = new THREE.Color()
  const pM = new THREE.Matrix4()
  const { Y, Z, LIFTS, life, paper, plan } = K
  const b = P.b
  const y0 = Y.upper

  // ================================================================ VFS: the lidded BGA
  const V = VFS
  drop(-144.5, -127.5, -34.5, -17.5)
  const lidTop = P.bga(V.x, y0, V.z, 0, 12.2, 10.2, 2.4, { balls: 0.6, caps: false })
  // a row of 0201 decoupling caps on the substrate's rim, between the lid and the edge
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) {
    const u = (i - 4) * 1.05
    P.passive(V.x + u, y0 + 1.3, V.z + sd * 5.6, 0, 0.6, 0.3, 0.26)
    P.passive(V.x + sd * 5.6, y0 + 1.3, V.z + u, Math.PI / 2, 0.6, 0.3, 0.26)
  }
  P.laser('/', V.x - 1.6, lidTop + 0.02, V.z + 1.6, 5.6, { px: 150, fg: '#15171b', weight: 800 })
  P.laser('VFS', V.x + 2.8, lidTop + 0.02, V.z + 3.6, 1.3, { px: 96, fg: '#15171b', weight: 800 })
  P.laser('PATH RESOLVER  ·  U1  ·  ROOT', V.x, lidTop + 0.02, V.z + 4.6, 0.42, { fg: '#2a2d33' })
  // the pin-fin sink on the lid (its pins are life: drawn per frame)
  const sinkW = 6.4
  b.box('alu', V.x + 0.6, lidTop + 0.18, V.z - 2.9, sinkW, 0.36, 3.6)
  const pins = []
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) pins.push({ x: V.x + 0.6 + (i - 3) * 0.9, z: V.z - 2.9 + (j - 1.5) * 0.8, ph: hash(i * 3.1 + j * 7.7) * 6.28, h: 2.2 + hash(i * 1.3 + j * 2.9) * 1.4 })
  // the root filesystem's pull: the full disk weighs on the plaza (growth
  // stalls, buds go to grey glass, the anemones pull into the sink)
  life.storage(V.x, V.z, 26, 0.9, y0 + 8)
  // dust settles on the lid while nothing can be written (cleared by the free-wave)
  try {
    life.drift({ x0: V.x - 4.6, x1: V.x + 4.6, z0: V.z - 4.6, z1: V.z + 4.6, y: lidTop, n: 70, seed: 61, walls: [{ x: V.x + 0.6, z: V.z - 2.9, hw: sinkW / 2 + 0.1, hd: 1.9 }] })
  } catch (e) {
    /* the dust pool is spent */
  }

  // the mount table as the BGA's fanout: copper under mask and silk on a disc
  K.claim('vfs-mosaic')
  {
    const N = 2048
    const cv = document.createElement('canvas')
    cv.width = cv.height = N
    const g = cv.getContext('2d')
    const r = N / 2
    g.translate(r, r)
    const R = 17
    const px = r / R // pixels per metre
    const mounts = [['/', 'ext4 · nvme0n1p2'], ['/proc', 'proc'], ['/sys', 'sysfs'], ['/dev', 'devtmpfs'], ['/run', 'tmpfs'], ['/tmp', 'tmpfs'], ['/boot/efi', 'vfat · nvme0n1p1'], ['/dev/shm', 'tmpfs']]
    const n = mounts.length
    // fanout: three traces per mount, out from the BGA's rim with a 45 degree jog
    g.lineCap = 'round'
    g.lineJoin = 'round'
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      for (let k = -1; k <= 1; k++) {
        const o = k * 0.55 * px
        const nx = -sa * o
        const ny = ca * o
        const p0 = [ca * 7.4 * px + nx, sa * 7.4 * px + ny]
        const a2 = a + 0.28
        const p1 = [ca * 10.5 * px + nx, sa * 10.5 * px + ny]
        const p2 = [Math.cos(a2) * 14.2 * px + nx, Math.sin(a2) * 14.2 * px + ny]
        g.strokeStyle = 'rgba(92,170,96,0.95)'
        g.lineWidth = 0.32 * px
        g.beginPath()
        g.moveTo(p0[0], p0[1])
        g.lineTo(p1[0], p1[1])
        g.lineTo(p2[0], p2[1])
        g.stroke()
        // a via at the end of each
        g.fillStyle = '#e1b15a'
        g.beginPath()
        g.arc(p2[0], p2[1], 0.36 * px, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#0a0b0c'
        g.beginPath()
        g.arc(p2[0], p2[1], 0.16 * px, 0, Math.PI * 2)
        g.fill()
      }
      // the mount, in silk, read from outside the disc
      const am = a + 0.28
      g.save()
      g.rotate(am + Math.PI / 2)
      g.fillStyle = '#e4e4da'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 ${1.25 * px}px 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif`
      g.fillText(mounts[i][0], 0, -15.7 * px)
      g.font = `600 ${0.55 * px}px 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif`
      g.fillText(mounts[i][1], 0, -14.85 * px)
      g.restore()
    }
    // the courtyard outline and the rim text
    g.strokeStyle = 'rgba(228,228,218,0.9)'
    g.lineWidth = 0.12 * px
    g.strokeRect(-7.0 * px, -7.0 * px, 14 * px, 14 * px)
    g.beginPath()
    g.arc(0, 0, 16.75 * px, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = '#e4e4da'
    g.font = `700 ${0.6 * px}px 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif`
    const txt = '  THE MOUNT TABLE  ·  /proc/mounts  ·  EVERY PATH IS RESOLVED FROM THE ROOT  ·  U1 VFS FANOUT  · '
    for (let i = 0; i < txt.length; i++) {
      g.save()
      g.rotate((i / txt.length) * Math.PI * 2)
      g.textAlign = 'center'
      g.fillText(txt[i], 0, -16.25 * px)
      g.restore()
    }
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 16
    const m = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    m.position.set(V.x, y0 + 0.012, V.z)
    m.name = 'board:vfs-fanout'
    m.receiveShadow = true
    K.root.add(m)
    b.addM('kPad', new THREE.TorusGeometry(R, 0.08, 4, 96), mat(V.x, y0 + 0.02, V.z, 0, Math.PI / 2))
  }

  // ================================================================ the open-file turnstiles
  for (let i = 0; i < 8; i++) {
    const p = paper.turnstile(i)
    const x = p.x - 0.22
    b.addM('epoxy', cyl16, mat(x, y0 + 0.47, p.z, 0, 0, 0, 0.34, 0.94, 0.34))
    b.addM('epoxy', cyl16, mat(x - 0.17, y0 + 0.47, p.z, 0, 0, 0, 0.2, 0.94, 0.34)) // TO-92's flat back
    b.addM('nickel', cyl16, mat(x, y0 + 0.97, p.z, 0, 0, 0, 0.3, 0.06, 0.3))
    b.addM('kPad', cyl16, mat(x, y0 + 0.02, p.z, 0, 0, 0, 0.6, 0.04, 0.6))
    const th = 0.61
    const ax = new THREE.Vector3(Math.sin(th), Math.cos(th), 0)
    const hub = new THREE.Vector3(p.x, y0 + 1.0, p.z)
    const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax)
    b.addM('kSolder', new THREE.CylinderGeometry(0.1, 0.12, 0.3, 8), new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, -0.1), qa, new THREE.Vector3(1, 1, 1)))
    const u = new THREE.Vector3(0, 0, 1)
    const w = ax.clone().cross(u)
    const arm = new THREE.CylinderGeometry(0.035, 0.05, 0.8, 6).translate(0, 0.4, 0)
    for (let a = 0; a < 3; a++) {
      const ph = (a / 3) * Math.PI * 2
      const d = u.clone().multiplyScalar(Math.cos(ph)).addScaledVector(w, Math.sin(ph))
      b.addM('kPin', arm, new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, 0.02), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1)))
    }
    if (i < 7) b.box('kSolder', p.x, y0 + 0.7, p.z + 1.8, 0.06, 0.06, 1.5)
  }
  P.silk('J7-J14  struct file  ·  one turn per open()', -158.6, y0 + 0.02, -28.2, 0.55, { ry: -Math.PI / 2 })

  // ================================================================ /dev/null: a 0R sink pad
  {
    const x = -151
    const z = -36
    b.addM('kPad', cyl32, mat(x, y0 + 0.03, z, 0, 0, 0, 1.4, 0.06, 1.4))
    b.addM('hole', cyl32, mat(x, y0 + 0.05, z, 0, 0, 0, 0.9, 0.04, 0.9))
    P.silk('TP0  /dev/null', x, y0 + 0.02, z + 2.0, 0.6)
  }

  // ================================================================ the sys_call_table
  const tz = TABLE.z
  for (const [x0, x1] of TABLE.segs) {
    const L = x1 - x0
    P.soic((x0 + x1) / 2, y0, tz, 0, L, 2.2, 1.0, { pitch: 1.3, legW: 0.4 })
    P.laser('sys_call_table', x0 + 6.5, y0 + 1.32, tz, 0.95)
    // the hedge: 0402s along its south side, a passive every 1.4 m
    for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.4) {
      const k = hash(x * 1.7)
      P.passive(x, y0, tz + 3.1 + (k - 0.5) * 0.3, 0, 1.0, 0.5, 0.45, k < 0.55 ? 'ceramic' : 'epoxy')
    }
  }
  // the three-trace bus along the concourse and each lift's landing
  const bus = [-52.1, -52.9, -53.7]
  for (const zb of bus) P.trace([[-165, zb], [192, zb]], y0, 0.42)
  for (const L of LIFTS) {
    P.via(L.x, y0, -59.2, 0.75)
    P.trace([[L.x, -58.7], [L.x, bus[2]]], y0, 0.5)
  }
  // stubs: the bus down into every table segment's north legs
  for (const [x0, x1] of TABLE.segs) for (let x = x0 + 2; x < x1 - 1; x += 6) P.trace([[x, bus[0]], [x, tz - 2.3]], y0, 0.36)
  life.vein({ pts: [[-165, bus[1]], [192, bus[1]]], y: y0, w: 0.42, speed: 11, spacing: 16, kind: 0 })

  // ================================================================ the departures board: an LCD on header legs
  for (const sx of [-1, 1]) {
    b.blk('plastic', sx * 5.9, y0, -47.5, 0.9, 0.9, 0.9)
    b.blk('kPin', sx * 5.9, y0, -47.5, 0.34, 9.6, 0.34)
  }
  b.box('lcdBezel', 0, y0 + 5.8, -47.62, 11.9, 6.3, 0.22)
  b.box('lcdBezel', 0, y0 + 9.12, -47.55, 12.2, 0.26, 0.4)
  P.silk('DISP1  syscalls  ·  dispatch', 0, y0 + 0.02, -45.4, 0.7)

  // ================================================================ the heat pipe (the pneumatic line)
  {
    const PY = y0 + 10.2
    const pts = [[-118, y0 + 3.2, -40], [-114, PY - 1.5, -46], [-108, PY, -50.6], [-60, PY, -50.6], [0, PY, -50.6], [30, PY, -50.6], [36, PY + 0.4, -47.5], [38.6, y0 + 10.6, -43.4]].map((p) => new THREE.Vector3(...p))
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    b.addM('kCopper', new THREE.TubeGeometry(c, 160, 0.3, 10, false), new THREE.Matrix4())
    // clips every 3 m, on header pins every 11
    const Lc = c.getLength()
    const qq = new THREE.Quaternion()
    for (let s = 1.5; s < Lc; s += 3) {
      const p = c.getPointAt(s / Lc)
      qq.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangentAt(s / Lc))
      b.addM('kSolder', new THREE.CylinderGeometry(0.36, 0.36, 0.18, 10), new THREE.Matrix4().compose(p, qq, new THREE.Vector3(1, 1, 1)))
    }
    for (let x = -104; x < 32; x += 11) {
      if (Math.abs(x) < 7) continue
      b.blk('kPin', x, y0, -50.6, 0.26, PY - y0 - 0.3, 0.26)
      b.blk('plastic', x, y0, -50.6, 0.8, 0.8, 0.8)
      b.box('kSolder', x, PY - 0.36, -50.6, 0.7, 0.12, 0.3)
    }
    // the end at VFS: a header block into the plaza
    b.blk('plastic', -118, y0, -40, 1.4, 3.0, 1.4)
    P.silk('HP1  pneumatic', -118, y0 + 0.02, -38.2, 0.55)
    life.vein({ pts: [[-118, -40], [-118, -30], [-130, -30]], y: y0, w: 0.5, speed: 7, spacing: 10, kind: 0 })
  }

  // ================================================================ /proc: Pip's kiosk, the female header wall
  {
    const kx = -124
    const kz = -41.5
    // a crown of gold header pins along the top of the pigeonhole wall
    for (let i = 0; i < 16; i++) b.blk('kPin', kx - 2.25 + i * 0.3, y0 + 3.7, kz - 1.27, 0.09, 0.7, 0.09)
    b.box('plastic', kx, y0 + 3.75, kz - 1.27, 4.8, 0.14, 0.32)
    P.silk('J5  /proc  ·  ONE HOLE PER PID', kx, y0 + 0.02, kz + 4.4, 0.7)
    // a status LED over each column of holes: each its process's rhythm
    const owners = ['init', 'sshd', 'cron', 'gabbyd', 'bash', 'kernel']
    const pidLeds = owners.map((o, i) => ({ x: kx - 1.75 + i * 0.7, y: y0 + 3.92, z: kz - 1.1, o, i: life.pools.led.alloc() }))
    for (const L of pidLeds) b.box('plastic', L.x, y0 + 3.86, L.z, 0.36, 0.12, 0.36)
    life.onDraw((t, sys) => {
      if (!life.vis(kx, y0 + 3.9, kz, 3)) return
      for (const L of pidLeds) {
        const k = life.activity(L.o, t, sys, L.i) * (1 - sys.alarm)
        const lit = k > 0.5 ? 1 : 0
        if (sys.alarm > 0.05) pcol.setRGB(0.04 + 2.4 * sys.alarm, 0.03, 0.04)
        else if (lit) pcol.setRGB(0.3, 1.9, 0.5).multiplyScalar(0.6 + 0.4 * k)
        else pcol.setRGB(0.045, 0.045, 0.047)
        compose(pM, L.x, L.y - 0.05, L.z, 0, 0, 0, 0.13, 0.12, 0.13)
        life.pools.led.put(L.i, pM, null, pcol)
      }
    })
    // vines creeping up its sides: enamelled copper, from the board to the crown
    for (const sx of [-1, 1]) {
      const pts = [[kx + sx * 3.8, y0 + 0.05, kz - 0.2], [kx + sx * 2.75, y0 + 0.05, kz - 1.0], [kx + sx * 2.5, y0 + 1.0, kz - 1.3], [kx + sx * 2.42, y0 + 2.2, kz - 1.32], [kx + sx * 2.3, y0 + 3.3, kz - 1.3], [kx + sx * 1.9, y0 + 3.78, kz - 1.25]].map((p) => new THREE.Vector3(...p))
      life.vine(pts, { r: 0.05, f0: 0.35, rate: 0.0032, store: true, beads: true })
    }
  }

  // ================================================================ the Signal Post: a carrier-tape reel on its feeder
  {
    const x = 103.5
    const z = -31
    b.at(x, y0, z, 0, () => {
      b.blk('nickelBrushed', 0, 0, 0, 3.2, 3.0, 12)
      b.blk('epoxyMid', 0, 3.0, -2, 2.6, 0.6, 8)
      // the reel: two see-through smoke-blue flanges with six windows each
      // (a rim, a hub and six spokes), the carrier tape wound between them,
      // its pockets' chips showing at the edge, the tape fed off to the feeder
      const flange = new THREE.Shape()
      flange.absarc(0, 0, 6.2, 0, Math.PI * 2, false)
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * Math.PI * 2 + 0.16
        const a1 = ((k + 1) / 6) * Math.PI * 2 - 0.16
        const hole = new THREE.Path()
        hole.absarc(0, 0, 5.6, a0, a1, false)
        hole.absarc(0, 0, 2.0, a1, a0, true)
        flange.holes.push(hole)
      }
      const fg = new THREE.ExtrudeGeometry(flange, { depth: 0.16, bevelEnabled: false, curveSegments: 10 }).rotateY(Math.PI / 2)
      for (const dx of [-0.98, 0.82]) b.addM('kReel', fg, mat(dx, 9.4, -2))
      b.addM('plastic', cyl16, mat(0, 9.4, -2, 0, 0, Math.PI / 2, 1.6, 2.0, 1.6))
      b.addM('epoxy', cyl32, mat(0, 9.4, -2, 0, 0, Math.PI / 2, 4.3, 1.5, 4.3))
      b.addM('epoxyMid', new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), mat(0, 9.4, -2, 0, 0, Math.PI / 2, 4.32, 1.2, 4.32))
      // the cover tape's clear film catches the light at the wound edge
      b.addM('kapton', new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), mat(0, 9.4, -2, 0, 0, Math.PI / 2, 4.36, 0.5, 4.36))
      // the tape off the bottom of the reel to the feeder's track
      b.box('epoxy', 0, 6.0, 1.2, 1.4, 0.08, 4.4, 0)
      b.box('kapton', 0, 3.75, 3.0, 1.4, 0.06, 6.0)
    })
    P.laser('SIGNAL POST', x + 1.62, y0 + 1.6, z, 0.9, { face: 'wall', ry: Math.PI / 2 })
    P.silk('FDR1  SIGNALS  ·  SIGHUP  SIGTERM  SIGKILL', x, y0 + 0.02, z + 7.6, 0.7)
    // kill's trace: lift 62's landing down to the Signal Post (privilege: red only on kill's own via)
    P.trace([[91, -53.7], [91, -36.2]], y0, 0.6)
    life.vein({ pts: [[91, -53.7], [91, -36.2]], y: y0, w: 0.6, speed: 6, spacing: 9, kind: 0 })
  }

  // ================================================================ per frame: the VFS anemones
  const C = new THREE.Matrix4()
  const A3 = new THREE.Vector3()
  const B3 = new THREE.Vector3()
  const col = new THREE.Color()
  const q = new THREE.Quaternion()
  const s3 = new THREE.Vector3()
  const MID = new THREE.Vector3()
  const DIR = new THREE.Vector3()
  const UPV = new THREE.Vector3(0, 1, 0)
  life.onDraw((t, sys) => {
    if (!life.vis(V.x, lidTop + 2, V.z - 2, 6)) return
    const st = life.stall(V.x, V.z, t, sys, y0)
    const act = life.activity('kernel', t, sys, 77)
    const fl = GR.burst(V.x, V.z, t, sys)
    for (const p of pins) {
      // a pin sways in its own slow current; stalled, it pulls down into the
      // sink (a stub above the fins) and stills; the free-wave flushes it out
      const k = 1 - 0.86 * st + 0.12 * fl
      const sw = (0.22 * Math.sin(t * 0.9 + p.ph) + 0.1 * Math.sin(t * 2.3 + p.ph * 2)) * (1 - st) * (1 - sys.alarm)
      A3.set(p.x, lidTop + 0.36, p.z)
      B3.set(p.x + sw, lidTop + 0.36 + p.h * k, p.z + 0.6 * sw * Math.cos(p.ph))
      C.compose(MID.copy(A3).add(B3).multiplyScalar(0.5), q.setFromUnitVectors(UPV, DIR.copy(B3).sub(A3).normalize()), s3.set(0.16, A3.distanceTo(B3), 0.16))
      life.pools.rod.push(C)
      // the tip lights as a lookup passes through it
      const look = Math.max(0, Math.sin(t * 1.7 - p.x * 0.9 - p.z * 0.6 + p.ph * 0.2))
      const lit = (1 - st) * (0.15 + 0.85 * Math.pow(look, 6) * act)
      if (sys.alarm > 0.05) col.setRGB(0.04 + 2.4 * sys.alarm, 0.03, 0.04)
      else col.setRGB(0.05 + 0.3 * lit + 1.0 * fl, 0.06 + 0.8 * lit + 1.8 * fl, 0.06 + 1.7 * lit + 2.4 * fl)
      C.compose(B3, q.identity(), s3.set(0.14, 0.14, 0.14))
      life.pools.eye.push(C, null, col)
    }
  })
  return { name: 'plaza', lidTop }
}
