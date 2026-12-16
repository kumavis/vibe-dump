// The Undercliff's west end: VFS Plaza (the root rotunda, the mount-table
// mosaic, the Open File Turnstiles, Pip's /proc enquiry kiosk, the /sys
// Records Office, /dev/null), Filesystem Row (ext4 Hall with the JOURNAL
// ledger and the ORPHAN LIST, the shelves, btrfs, XFS), the Page Cache bonded
// warehouse and the Block Yard with the block I/O engine.
import * as THREE from 'three'
import { C, M, box, cyl, roof, gable, tubeAlong, gearGeo, FONTS, fit, paperSlip, hash, surfMat } from './kit.js'
import { KC, frame, gear, boss, lantern, column, railing, engineHouse } from './under.kit.js'

const U15 = 15
const U6 = 6

// ================================================================ VFS PLAZA
export function buildVFS(k) {
  const { c, A, out, root, spin } = k
  const { add, sign, plate } = c
  const cx = -136
  const cz = -26
  const R = 17
  const y = U15

  // ---- the mount-table mosaic: a marble disc inlaid with the mounts
  {
    const N = 2048
    const cv = document.createElement('canvas')
    cv.width = cv.height = N
    const g = cv.getContext('2d')
    const r = N / 2
    g.fillStyle = '#6f6a62'
    g.fillRect(0, 0, N, N)
    g.translate(r, r)
    const disc = (rr, col) => {
      g.fillStyle = col
      g.beginPath()
      g.arc(0, 0, rr, 0, Math.PI * 2)
      g.fill()
    }
    const ring = (rr, col, lw) => {
      g.strokeStyle = col
      g.lineWidth = lw
      g.beginPath()
      g.arc(0, 0, rr, 0, Math.PI * 2)
      g.stroke()
    }
    disc(r * 0.995, '#16223c')
    const mounts = [
      ['/', 'ext4', 'nvme0n1p2'],
      ['/proc', 'proc', 'proc'],
      ['/sys', 'sysfs', 'sysfs'],
      ['/dev', 'devtmpfs', 'udev'],
      ['/run', 'tmpfs', 'tmpfs'],
      ['/tmp', 'tmpfs', 'tmpfs'],
      ['/boot/efi', 'vfat', 'nvme0n1p1'],
      ['/dev/shm', 'tmpfs', 'tmpfs'],
    ]
    const marbles = ['#b9ad92', '#2a5246', '#a89c82', '#1b362e']
    const n = mounts.length
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n
      const a1 = a0 + (Math.PI * 2) / n
      g.beginPath()
      g.arc(0, 0, r * 0.9, a0, a1)
      g.arc(0, 0, r * 0.42, a1, a0, true)
      g.closePath()
      g.fillStyle = marbles[i % 4]
      g.fill()
      // veining
      g.save()
      g.clip()
      g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(60,40,20,0.12)'
      g.lineWidth = 3
      for (let v = 0; v < 14; v++) {
        g.beginPath()
        const s = hash(i * 31 + v)
        g.moveTo(Math.cos(a0) * r * (0.4 + s * 0.5), Math.sin(a0) * r * (0.4 + s * 0.5))
        g.bezierCurveTo(hash(v * 3.1 + i) * r - r / 2, hash(v * 5.7 + i) * r - r / 2, hash(v * 7.1 + i) * r - r / 2, hash(v * 1.3 + i) * r - r / 2, Math.cos(a1) * r * (0.45 + s * 0.4), Math.sin(a1) * r * (0.45 + s * 0.4))
        g.stroke()
      }
      g.restore()
      // the entry, read from outside the disc
      const am = (a0 + a1) / 2
      const ink = i % 2 ? '#efe3c2' : '#1b2a4a'
      g.save()
      g.rotate(am - Math.PI / 2)
      g.fillStyle = ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, mounts[i][0], 0, r * 0.66, r * 0.5, r * 0.085, FONTS.didot, '700')
      fit(g, `${mounts[i][1]} · ${mounts[i][2]}`, 0, r * 0.54, r * 0.42, r * 0.036, FONTS.gill, '600')
      g.restore()
    }
    // brass inlay: sector lines and rings
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n
      g.strokeStyle = '#c8963e'
      g.lineWidth = 10
      g.beginPath()
      g.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42)
      g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9)
      g.stroke()
    }
    ring(r * 0.9, '#c8963e', 12)
    ring(r * 0.42, '#c8963e', 12)
    ring(r * 0.985, '#c8963e', 8)
    g.fillStyle = '#e6c27a'
    g.font = `700 ${r * 0.05}px ${FONTS.copper}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const txt = 'THE MOUNT TABLE · /proc/mounts · EVERY PATH IS RESOLVED FROM THE ROOT · '
    for (let i = 0; i < txt.length; i++) {
      const a = (i / txt.length) * Math.PI * 2
      g.save()
      g.rotate(a)
      g.fillText(txt[i], 0, -r * 0.943)
      g.restore()
    }
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 16
    const mat = surfMat({ kernel: true, map: tex, vertexColors: false, rough: 0.38, env: 0.7, emissive: '#ffffff', emissiveI: 0.05, emissiveMap: tex })
    const m = new THREE.Mesh(new THREE.CircleGeometry(R, 96), mat)
    m.rotation.x = -Math.PI / 2
    m.position.set(cx, y + 0.03, cz)
    m.name = 'vfs-mosaic'
    m.matrixAutoUpdate = false
    m.updateMatrix()
    root.add(m)
    add('brass', new THREE.TorusGeometry(R, 0.09, 4, 96), M(cx, y + 0.03, cz, 0, Math.PI / 2), C.brass)
    add('stone', cyl(R + 0.6, R + 0.6, 0.1, 64, 0, true), M(cx, y + 0.03, cz), KC.stoneDark)
  }

  // ---- the root rotunda: stepped plinth, iron column, the "/" dial
  add('stone', cyl(7.6, 7.8, 0.3, 48), M(cx, y + 0.15, cz), KC.stoneDark)
  add('stone', cyl(6.8, 7.0, 0.6, 48), M(cx, y + 0.3, cz), KC.stone)
  add('brass', new THREE.TorusGeometry(6.9, 0.07, 4, 64), M(cx, y + 0.6, cz, 0, Math.PI / 2), C.brass)
  plate(
    13.2,
    13.2,
    (g, W) => {
      const r = W / 2
      g.fillStyle = '#b8ae98'
      g.fillRect(0, 0, W, W)
      g.translate(r, r)
      const disc = (rr, col) => {
        g.fillStyle = col
        g.beginPath()
        g.arc(0, 0, rr, 0, Math.PI * 2)
        g.fill()
      }
      disc(r * 0.98, '#1b2a4a')
      disc(r * 0.9, '#d8ccae')
      g.strokeStyle = '#b8903e'
      g.lineWidth = 6
      for (const rr of [0.86, 0.3]) {
        g.beginPath()
        g.arc(0, 0, r * rr, 0, Math.PI * 2)
        g.stroke()
      }
      for (let kk = 0; kk < 6; kk++) {
        const a = (kk / 6) * Math.PI * 2 + Math.PI / 6
        g.strokeStyle = '#1b2a4a'
        g.lineWidth = 9
        g.beginPath()
        g.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3)
        g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86)
        g.stroke()
      }
      g.fillStyle = '#e6c27a'
      g.font = `700 ${r * 0.07}px ${FONTS.copper}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const t = 'VIRTUAL FILE SYSTEM · PATHS RESOLVED HERE · ASK AT THE ROOT · '
      for (let i = 0; i < t.length; i++) {
        g.save()
        g.rotate((i / t.length) * Math.PI * 2)
        g.fillText(t[i], 0, -r * 0.94)
        g.restore()
      }
    },
    M(cx, y + 0.605, cz, 0, -Math.PI / 2),
    { ppm: 38, back: false, circle: true },
  )
  add('iron', cyl(0.42, 0.5, 6.4, 16), M(cx, y + 0.6 + 3.2, cz), C.ironGreen)
  add('iron', cyl(0.95, 1.05, 0.7, 16), M(cx, y + 0.95, cz), C.ironGreen)
  add('stone', box(2.4, 0.5, 2.4), M(cx, y + 0.85, cz), KC.stone)
  add('iron', cyl(0.85, 0.45, 0.8, 16), M(cx, y + 7.2, cz), C.ironGreen)
  for (const yy of [2.2, 3.6, 5.2]) add('brass', new THREE.TorusGeometry(0.47, 0.05, 6, 20), M(cx, y + yy, cz, 0, Math.PI / 2), C.brass)
  // the yoke that holds the dial
  add('iron', box(0.5, 1.4, 0.5), M(cx, y + 7.9, cz), C.ironGreen)
  // the root dial: both faces (south and north), brass bezels; the big wheel
  // between them is the root's own (the dial is its boss)
  const dy = y + 9
  A.set('vfs.slash', new THREE.Vector3(cx, dy, cz), 0)
  for (const s of [1, -1]) {
    const m = M(cx, dy, cz + s * 0.36, s > 0 ? 0 : Math.PI)
    add('brass', new THREE.TorusGeometry(1.78, 0.17, 10, 40), m, C.brass)
    add('iron', cyl(1.72, 1.72, 0.14, 40).rotateX(Math.PI / 2), m.clone().multiply(M(0, 0, -0.08)), C.iron)
    plate(
      3.4,
      3.4,
      (g, W) => {
        const r = W / 2
        g.fillStyle = '#0d0b09'
        g.fillRect(0, 0, W, W)
        g.fillStyle = '#efe6cf'
        g.beginPath()
        g.arc(r, r, r - 2, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = '#1b2a4a'
        g.lineWidth = 6
        g.beginPath()
        g.arc(r, r, r * 0.86, 0, Math.PI * 2)
        g.stroke()
        g.fillStyle = '#1b2a4a'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `700 ${r * 1.35}px ${FONTS.slab}`
        g.fillText('/', r, r + r * 0.05)
        g.font = `700 ${r * 0.13}px ${FONTS.copper}`
        g.fillText('ROOT', r, r * 0.3)
        g.fillText('V · F · S', r, r * 1.72)
      },
      m.clone().multiply(M(0, 0, 0.02)),
      { ppm: 90, back: false, circle: true },
    )
    // a gas ring behind the bezel: the dial is gas-lit
    add('glow', new THREE.TorusGeometry(1.95, 0.05, 4, 40), m.clone().multiply(M(0, 0, -0.06)), C.gasSmall)
  }
  spin.add(gearGeo(2.5, 40, 0.3, 8), M(cx, dy, cz), C.brass, { speed: 0.04 })
  // the dcache and icache wheels mesh with it (2.5 : 1)
  for (const [s, lab] of [[1, 'dcache'], [-1, 'icache']]) {
    gear(c, spin, M(cx + s * 3.32, dy - 1.2, cz), { r: 1.0, teeth: 16, thick: 0.26, spokes: 0, color: C.copper, speed: -0.1, phase: s * 0.03, label: lab, sub: s > 0 ? 'names' : 'inodes', bossR: 0.42 })
    gear(c, { add: () => {} }, M(cx + s * 3.32, dy - 1.2, cz, Math.PI), { r: 1.0, teeth: 16, label: lab, sub: s > 0 ? 'names' : 'inodes', bossR: 0.42 })
    add('iron', box(0.18, 1.6, 0.18), M(cx + s * 3.32, dy - 2.0, cz), C.ironGreen)
    add('iron', box(3.2, 0.18, 0.18), M(cx + s * 1.7, dy - 2.75, cz), C.ironGreen)
  }
  // six directory branches down to hoppers
  const dirs = ['/etc', '/var', '/home', '/dev', '/proc', '/tmp']
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6
    const ca = Math.cos(a)
    const sa = -Math.sin(a)
    const hx = cx + ca * 5.4
    const hz = cz + sa * 5.4
    add('brass', tubeAlong([[cx + ca * 0.5, y + 7.4, cz + sa * 0.5], [cx + ca * 2.2, y + 7.0, cz + sa * 2.2], [cx + ca * 4.4, y + 5.0, cz + sa * 4.4], [hx, y + 3.6, hz], [hx, y + 2.9, hz]], 0.14, 26, 7), null, i === 1 ? C.copper : C.brass)
    add('brass', cyl(0.62, 0.22, 0.8, 14, 0, true), M(hx, y + 2.5, hz), C.brass)
    add('iron', cyl(0.14, 0.22, 1.9, 8), M(hx, y + 0.6 + 0.95, hz), C.ironGreen)
    sign(1.1, 0.42, [{ t: dirs[i], f: FONTS.didot }], { bg: C.enamelCream, fg: KC.navyT, ppm: 200 }, M(hx + ca * 0.24, y + 1.9, hz + sa * 0.24, Math.atan2(ca, sa)))
  }
  // path components hung on a ring round the column (static: a mover would
  // cost two draw calls for slips nobody can read in motion)
  {
    const pr = 1.65
    const py = y + 5.45
    add('brass', new THREE.TorusGeometry(pr, 0.045, 6, 40), M(cx, py, cz, 0, Math.PI / 2), C.brass)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2
      add('brass', box(pr, 0.05, 0.05), M(cx + Math.cos(a) * pr * 0.5, py, cz - Math.sin(a) * pr * 0.5, a), C.brass)
    }
    const parts = ['var', 'log', 'gabby.log', 'etc', 'passwd', 'proc', '1312', 'fd', '3', 'home', 'dee', 'tmp']
    parts.forEach((t, i) => {
      const a = (i / parts.length) * Math.PI * 2
      const px = Math.cos(a) * pr
      const pz = -Math.sin(a) * pr
      add('brass', box(0.03, 0.22, 0.03), M(cx + px, py - 0.12, cz + pz), C.brass)
      const w = 0.32 + t.length * 0.075
      plate(
        w,
        0.26,
        (g, W, H) =>
          paperSlip(g, W, H, () => {
            g.fillStyle = '#2a1a10'
            g.textAlign = 'center'
            g.textBaseline = 'middle'
            fit(g, t, W / 2, H * 0.55, W * 0.86, H * 0.66, FONTS.type, '700')
          }),
        M(cx + px * 1.04, py - 0.38, cz + pz * 1.04, Math.atan2(px, pz)),
        { ppm: 220, both: true, back: false },
      )
    })
  }
  // VFS on the column, facing the plaza's south approach
  sign(1.9, 0.5, [{ t: 'VIRTUAL FILE SYSTEM', f: FONTS.didot }], { bg: C.enamelNavy, fg: C.cream, ppm: 200 }, M(cx, y + 2.9, cz + 0.62))
  sign(1.9, 0.5, [{ t: 'VIRTUAL FILE SYSTEM', f: FONTS.didot }], { bg: C.enamelNavy, fg: C.cream, ppm: 200 }, M(cx, y + 2.9, cz - 0.62, Math.PI))
  c.pool.push([cx, y + 0.62, cz, 9, 0.75])
  c.pool.push([cx, y + 0.62, cz + 5, 6, 0.4])
  A.set('vfs.plaza', new THREE.Vector3(cx, y, cz + 9), 0)
  A.set('vfs.fountain', new THREE.Vector3(cx, y, cz), 0)

  // ---- the gateway from the Concourse: an iron arch with the plaza's board
  {
    const gz = cz - R - 1.6
    for (const dx of [-3.4, 3.4]) {
      add('iron', cyl(0.13, 0.17, 4.6, 10), M(cx + dx, y + 2.3, gz), C.ironGreen)
      add('iron', cyl(0.3, 0.34, 0.5, 10), M(cx + dx, y + 0.25, gz), C.ironGreen)
      c.globe(cx + dx, y + 4.85, gz, 0.2)
      add('iron', new THREE.ConeGeometry(0.26, 0.3, 6), M(cx + dx, y + 5.2, gz), C.ironGreen)
      out.lampsK.push(new THREE.Vector3(cx + dx, y + 4.85, gz))
    }
    add('iron', new THREE.TorusGeometry(3.4, 0.08, 6, 24, Math.PI), M(cx, y + 4.0, gz), C.ironGreen)
    add('iron', box(7.0, 0.14, 0.14), M(cx, y + 4.0, gz), C.ironGreen)
    sign(5.6, 1.0, [{ t: 'VFS PLAZA', f: FONTS.didot }, { t: 'every path begins at the root · enquiries at the kiosk', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [62, 26], ppm: 200 }, M(cx, y + 3.35, gz), true)
  }

  // ---- the Open File Turnstiles (struct file), along the plaza's west side
  out.turnstiles = []
  for (let i = 0; i < 8; i++) {
    const z = -41 + i * 3.6
    const x = -160.5
    // a tripod turnstile: a cast-iron drum, and on its east rim the hub at
    // exactly 1 m (the fd strings pass through it), its axle tilted 35 deg
    // toward the plaza, three tapered brass arms square to the axle (one
    // level across the gate)
    add('iron', cyl(0.35, 0.37, 0.95, 18), M(x - 0.22, y + 0.475, z), C.ironGreen)
    add('brass', cyl(0.37, 0.37, 0.05, 18), M(x - 0.22, y + 0.97, z), C.brass)
    add('iron', cyl(0.28, 0.33, 0.1, 18), M(x - 0.22, y + 1.02, z), C.ironGreen)
    add('stone', cyl(0.45, 0.47, 0.06, 18), M(x - 0.22, y + 0.03, z), KC.stoneDark)
    {
      const th = 0.61 // 35 deg
      const ax = new THREE.Vector3(Math.sin(th), Math.cos(th), 0)
      const hub = new THREE.Vector3(x, y + 1.0, z)
      const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax)
      add('brass', cyl(0.1, 0.12, 0.3, 12), new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, -0.1), qa, new THREE.Vector3(1, 1, 1)), C.brass)
      add('iron', cyl(0.05, 0.08, 0.36, 8), new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, -0.32), qa, new THREE.Vector3(1, 1, 1)), C.ironGreen)
      const u = new THREE.Vector3(0, 0, 1)
      const v = ax.clone().cross(u)
      const arm = cyl(0.03, 0.045, 0.8, 8).translate(0, 0.4, 0)
      for (let a = 0; a < 3; a++) {
        const ph = (a / 3) * Math.PI * 2
        const d = u.clone().multiplyScalar(Math.cos(ph)).addScaledVector(v, Math.sin(ph))
        add('brass', arm, new THREE.Matrix4().compose(hub.clone().addScaledVector(ax, 0.02), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1)), C.brass)
      }
    }
    // side stanchions
    for (const s of [-1, 1]) {
      add('iron', cyl(0.07, 0.09, 1.15, 8), M(x, y + 0.575, z + s * 0.95), C.iron)
      add('brass', new THREE.SphereGeometry(0.09, 8, 6), M(x, y + 1.18, z + s * 0.95), C.brass)
    }
    sign(0.36, 0.36, [{ t: String(i), f: FONTS.didot }], { bg: C.enamelCream, fg: KC.navyT, ppm: 240, radius: 0.5, rivets: false }, M(x - 0.22 + 0.375, y + 0.62, z, Math.PI / 2))
    out.turnstiles.push(new THREE.Vector3(x, y, z))
    // low rails between this turnstile and the next
    if (i < 7) for (const yy of [0.45, 0.95]) add('iron', box(0.04, 0.04, 1.5), M(x, y + yy, z + 1.8), C.iron)
  }
  {
    const x = -160.5
    const z = -44.6
    add('iron', cyl(0.09, 0.12, 3.6, 8), M(x, y + 1.8, z), C.ironGreen)
    sign(4.2, 0.95, [{ t: 'OPEN FILE TURNSTILES', f: FONTS.didot }, { t: 'struct file · one turn per open()', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [50, 26], ppm: 160 }, M(x, y + 3.2, z + 0.1), true)
  }

  // ---- /dev/null: the null drain
  {
    const x = -151
    const z = -36
    add('stone', cyl(1.45, 1.5, 0.12, 28), M(x, y + 0.06, z), KC.stoneDark)
    add('iron', cyl(1.22, 1.22, 0.06, 28), M(x, y + 0.1, z), '#101114')
    for (let i = 0; i < 7; i++) add('iron', box(0.1, 0.05, 2.3 * Math.sqrt(1 - ((i - 3) / 3.6) ** 2)), M(x + (i - 3) * 0.32, y + 0.15, z), '#3a3c40')
    add('iron', new THREE.TorusGeometry(0.62, 0.05, 4, 24), M(x, y + 0.16, z, 0, Math.PI / 2), '#3a3c40')
    // the sign post at the north rim; the strings tie on below the sign
    add('iron', cyl(0.06, 0.08, 1.95, 8), M(x, y + 0.975, z - 1.95), C.ironGreen)
    add('brass', new THREE.TorusGeometry(0.08, 0.025, 6, 12), M(-151.55, 16.02, -37.86), C.brass)
    add('iron', box(0.55, 0.035, 0.035), M(-151.28, 16.02, -37.9), C.iron)
    sign(1.6, 0.46, [{ t: '/dev/null', f: FONTS.mono, w: '700' }, { t: 'the null drain · writes vanish here', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [44, 22], ppm: 220 }, M(x, y + 1.72, z - 1.88), true)
    A.set('devnull', new THREE.Vector3(x, y, z), 0)
  }

  // ---- Pip's /proc kiosk: the public enquiry kiosk, facing south
  {
    const f = frame(-124, y, -41.5, 0)
    // floor and Pip's step (he stands at +0.85)
    add('oak', box(4.5, 0.12, 2.7), f(0, 0.06, -0.1), KC.oakDark)
    add('oak', box(4.1, 0.85, 1.9), f(0, 0.425, -0.22), KC.oak)
    // back wall and the pigeonholes (a PID each)
    add('oak', box(4.7, 3.7, 0.2), f(0, 1.85, -1.27), KC.oakDark)
    const cols = 6
    const rows = 4
    const gw = 4.2
    const gh = 2.6
    const gx0 = -2.1
    const gy0 = 0.8
    const nums = ['1', '2', '17', '88', '311', '402', '777', '903', '1024', '1144', '1203', '1312', '1400', '1555', '1638', '1701', '1800', '1902', '1999', '2048', '2100', '2222', '2300', '2401']
    plate(
      gw,
      gh,
      (g, W, H) => {
        g.fillStyle = '#2a1a10'
        g.fillRect(0, 0, W, H)
        const cw = W / cols
        const rh = H / rows
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        for (let r = 0; r < rows; r++)
          for (let cc = 0; cc < cols; cc++) {
            const n = nums[r * cols + cc]
            const x0 = cc * cw
            const y0 = r * rh
            // the hole: dark, a printed sheet in most of them
            const grd = g.createLinearGradient(0, y0, 0, y0 + rh)
            grd.addColorStop(0, '#120b06')
            grd.addColorStop(1, '#2c1d12')
            g.fillStyle = grd
            g.fillRect(x0 + 6, y0 + 6, cw - 12, rh - 40)
            if ((r * 3 + cc) % 4 !== 1 || n === '1312') {
              g.fillStyle = n === '1312' ? '#f4ead2' : '#ddd0b0'
              g.fillRect(x0 + 18, y0 + 20, cw - 36, rh - 62)
              g.fillStyle = 'rgba(42,26,16,0.55)'
              for (let l = 0; l < 4; l++) g.fillRect(x0 + 26, y0 + 30 + l * 10, (cw - 52) * (0.5 + 0.5 * hash(r * 40 + cc * 7 + l)), 3)
            }
            // the brass label holder with the PID card
            g.fillStyle = '#b8903e'
            g.fillRect(x0 + 10, y0 + rh - 32, cw - 20, 28)
            g.fillStyle = n === '1312' ? KC.pink : '#efe6cf'
            g.fillRect(x0 + 14, y0 + rh - 29, cw - 28, 22)
            g.fillStyle = '#1b2a4a'
            g.font = `700 20px ${FONTS.mono}`
            g.fillText(n, x0 + cw / 2, y0 + rh - 17)
          }
      },
      f(0, gy0 + gh / 2, -1.16),
      { ppm: 160, back: false },
    )
    // oak dividers standing proud of the board
    for (let i = 0; i <= cols; i++) add('oak', box(0.04, gh + 0.04, 0.26), f(gx0 + (i * gw) / cols, gy0 + gh / 2, -1.03), KC.oak)
    for (let j = 0; j <= rows; j++) add('oak', box(gw + 0.04, 0.04, 0.26), f(0, gy0 + (j * gh) / rows, -1.03), KC.oak)
    // side walls: oak dado, glazed upper, iron corner posts
    for (const s of [-1, 1]) {
      add('oak', box(0.12, 1.25, 2.3), f(s * 2.3, 0.625, -0.12), KC.oakDark)
      add('glass', new THREE.PlaneGeometry(2.3, 2.0), f(s * 2.3, 2.3, -0.12, Math.PI / 2), 0xffffff)
      for (const zz of [-1.27, 1.03]) column(c, f.p(s * 2.3, 0, zz).x, y, f.p(0, 0, zz).z, 3.7, 0.09)
      add('iron', box(0.08, 0.06, 2.3), f(s * 2.3, 1.3, -0.12), C.ironGreen)
      add('iron', box(0.06, 2.0, 0.05), f(s * 2.3, 2.3, -0.12), C.ironGreen)
    }
    // the counter: oak front and top, a brass nosing, the brass delivery slot
    add('oak', box(4.6, 1.15, 0.45), f(0, 0.575, 1.15), KC.oak)
    for (let i = 0; i < 4; i++) add('oak', box(0.9, 0.7, 0.04), f(-1.65 + i * 1.1, 0.58, 1.39), KC.oakDark)
    add('oak', box(4.8, 0.08, 0.72), f(0, 1.21, 1.2), KC.oak)
    add('brass', box(4.84, 0.07, 0.07), f(0, 1.22, 1.57), C.brass)
    add('brass', box(0.95, 0.24, 0.04), f(1.3, 1.02, 1.41), C.brass)
    add('iron', box(0.72, 0.05, 0.03), f(1.3, 1.05, 1.435), '#0d0b09')
    sign(0.62, 0.16, [{ t: 'ENQUIRIES', f: FONTS.copper }], { bg: C.enamelNavy, fg: C.cream, ppm: 400, rivets: false }, f(1.3, 0.78, 1.42))
    // the canopy: iron frame, slate hip, a striped valance; the /proc fascia
    add('iron', box(4.9, 0.18, 3.5), f(0, 3.7, 0.25), C.ironGreen)
    add('slate', new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4), f(0, 4.45, 0.0, 0, 0, 0, 3.6, 1.3, 2.6), '#ffffff')
    add('brass', new THREE.SphereGeometry(0.14, 10, 8), f(0, 5.18, 0), C.brass)
    add('brass', cyl(0.03, 0.05, 0.5, 6), f(0, 5.0, 0), C.brass)
    add('brass', box(4.9, 0.05, 0.05), f(0, 3.6, 2.01), C.brass)
    for (let i = 0; i < 24; i++) add('iron', new THREE.ConeGeometry(0.1, 0.22, 4), f(-2.3 + i * 0.2, 3.5, 2.0, 0, Math.PI), C.ironGreen)
    sign(3.8, 0.95, [{ t: '/proc', f: FONTS.didot }, { t: 'PUBLIC ENQUIRIES · PRINTED AS YOU ASK', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [74, 26], ppm: 180 }, f(0, 4.28, 2.02))
    // the counter globe, off to the slot end under a green iron shade (the
    // mantle hidden from the customer's side)
    add('iron', box(0.06, 0.06, 0.6), f(1.9, 3.45, 1.7), C.iron)
    add('iron', new THREE.ConeGeometry(0.22, 0.2, 12), f(1.9, 3.3, 1.95), C.ironGreen)
    add('brass', new THREE.TorusGeometry(0.22, 0.015, 4, 16), f(1.9, 3.2, 1.95, 0, Math.PI / 2), C.brass)
    c.globe(f.p(1.9, 3.27, 1.95).x, y + 3.27, f.p(0, 0, 1.95).z, 0.09)
    // Pip's lamp post at the kiosk's west corner
    c.lamp(-127.2, y, -39.6)
    // the practical: gas inside the kiosk, up and back, lighting the
    // pigeonholes and giving Pip a rim rather than a face spot
    out.lights.push({ pos: f.p(0, 3.6, 0.3).toArray(), color: 0xffb468, intensity: 2.0, distance: 6 })
    A.set('pip.kiosk', f.p(0, 0, -0.1), 0)
    A.set('pip.counter', f.p(0, 1.25, 1.2), 0)
    A.set('pip.slot', f.p(1.3, 1.05, 1.5), 0)
    A.set('pip.pigeonholes', f.p(0, 2.1, -1.0), 0)
    A.set('pip.pigeonhole.1312', f.p(1.75, 2.42, -1.0), 0)
    A.set('pip.customer', f.p(0, 0, 3.0), Math.PI)
  }

  // ---- the /sys Records Office: Portland stone, the wall atlas of devices
  {
    const f = frame(-112, y, -18, -Math.PI / 2)
    engineHouse(c, f, 14, 9, 8, { wall: 'stone', tint: KC.stone, pilasters: false, roof: 'flat', bays: 4, front: false, door: false, lit: 0.9 })
    add('stone', gable(14.6, 1.6, 0.8), f(0, 8.5, 4.2), KC.stone)
    add('oak', box(1.6, 2.8, 0.12), f(-5.2, 1.4, 4.56), C.greenDoor)
    add('stone', box(2.3, 3.3, 0.2), f(-5.2, 1.65, 4.5), KC.stone)
    plate(
      7.0,
      3.5,
      (g, W, H) => {
        g.fillStyle = '#e8dcbc'
        g.fillRect(0, 0, W, H)
        g.strokeStyle = '#1b2a4a'
        g.lineWidth = 6
        g.strokeRect(8, 8, W - 16, H - 16)
        g.fillStyle = '#1b2a4a'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        const sx = W / 512
        const sy = H / 256
        g.lineWidth = 3 * sx
        const node = (x, yy, t) => {
          g.fillStyle = '#efe6cf'
          g.fillRect((x - 52) * sx, (yy - 13) * sy, 104 * sx, 26 * sy)
          g.strokeRect((x - 52) * sx, (yy - 13) * sy, 104 * sx, 26 * sy)
          g.fillStyle = '#1b2a4a'
          fit(g, t, x * sx, yy * sy, 96 * sx, 16 * sy, FONTS.mono, '700')
        }
        const L = (a, b, cc, d) => {
          g.beginPath()
          g.moveTo(a * sx, b * sy)
          g.lineTo(cc * sx, d * sy)
          g.stroke()
        }
        ;[[80, 'pci0000:00'], [256, 'platform'], [432, 'virtual']].forEach(([x]) => L(256, 43, x, 82))
        ;[[40], [130], [210], [300], [400], [470]].forEach(([x], i) => L(i < 2 ? 80 : i < 4 ? 256 : 432, 108, x, 160))
        node(256, 30, 'devices')
        ;[[80, 'pci0000:00'], [256, 'platform'], [432, 'virtual']].forEach(([x, t]) => node(x, 95, t))
        ;[[40, 'nvme0'], [130, 'eth0'], [210, 'serial8250'], [300, 'rtc0'], [400, 'tty'], [470, 'mem']].forEach(([x, t]) => node(x, 175, t))
        g.fillStyle = '#1b2a4a'
        fit(g, '/sys · THE WALL ATLAS OF DEVICES', W / 2, 228 * sy, W * 0.8, 20 * sy, FONTS.copper, '700')
      },
      f(0, 3.6, 4.52),
      { ppm: 80 },
    )
    sign(7.2, 1.0, [{ t: '/sys RECORDS OFFICE', f: FONTS.didot }, { t: 'every device on file', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [60, 26], ppm: 200 }, f(0, 6.6, 4.58))
    lantern(c, out, f.p(-6.6, 3.4, 5.0).x, y + 3.4, f.p(-6.6, 0, 5.0).z, { ry: f.ry })
    A.set('sys.office', f.p(0, 0, 6), -Math.PI / 2)
  }

  // ---- plaza lamps
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3
    c.lamp(cx + Math.cos(a) * (R + 1.2), y, cz + Math.sin(a) * (R + 1.2))
  }
}

// ================================================================ FILESYSTEM ROW
export function buildFilesystems(k) {
  const { c, A, out } = k
  const { add, sign, plate } = c
  const y = U15
  // ---- ext4 Hall: a brick engine house, front (south) at z = -34
  const E = frame(-183, y, -39, 0)
  engineHouse(c, E, 24, 10, 9, { roof: 'x', rh: 3.4, bays: 5, door: { x: 0, w: 2.4, h: 3.6 }, winW: 1.35, lit: 0.85 })
  sign(7.4, 1.25, [{ t: 'ext4 HALL', f: FONTS.didot }, { t: 'the fourth extended · journalled · 4096-byte blocks', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [74, 24], ppm: 180 }, E(0, 7.4, 5.24))
  // the JOURNAL ledger at the door: an open book on an iron lectern, and the
  // superblock page it keeps on the easel (books' cutaway reads its rows)
  {
    const lx = -2.6
    add('iron', cyl(0.08, 0.14, 1.0, 8), E(lx, 0.5, 6.45), C.ironGreen)
    add('iron', cyl(0.3, 0.34, 0.1, 8), E(lx, 0.05, 6.45), C.ironGreen)
    add('oak', box(1.25, 0.08, 0.7), E(lx, 1.05, 6.55, 0, 0.32), KC.oakDark)
    for (const s of [-1, 1]) add('paint', box(0.56, 0.04, 0.6), E(lx + s * 0.3, 1.1, 6.55, 0, 0.32, s * -0.08), '#e9dcb8')
    add('oak', box(0.06, 0.1, 0.62), E(lx, 1.12, 6.55, 0, 0.32), '#3a1a12')
    // the easel the page hangs on
    for (const dx of [-0.72, 0.72]) add('iron', box(0.06, 2.75, 0.06), E(lx + dx, 1.375, 5.95), C.ironGreen)
    add('iron', box(1.6, 0.06, 0.06), E(lx, 2.62, 5.95), C.ironGreen)
    add('iron', box(1.6, 0.06, 0.06), E(lx, 1.3, 5.95), C.ironGreen)
    plate(
      1.3,
      1.2,
      (g, W, H) =>
        paperSlip(
          g,
          W,
          H,
          () => {
            const py = (ly) => ((0.6 - ly) / 1.2) * H
            const px = (lxx) => ((lxx + 0.65) / 1.3) * W
            g.strokeStyle = 'rgba(27,42,74,0.25)'
            g.lineWidth = 2
            for (let r = 0; r < 9; r++) {
              g.beginPath()
              g.moveTo(px(-0.6), py(0.22 - r * 0.13))
              g.lineTo(px(0.6), py(0.22 - r * 0.13))
              g.stroke()
            }
            g.fillStyle = '#1b2a4a'
            g.textBaseline = 'middle'
            g.textAlign = 'center'
            fit(g, 'SUPERBLOCK', W / 2, py(0.47), W * 0.8, H * 0.12, FONTS.didot, '700')
            fit(g, 'block counts · /dev/nvme0n1p2', W / 2, py(0.33), W * 0.84, H * 0.05, FONTS.gill, '600')
            g.textAlign = 'left'
            const row = (ly, a, b) => {
              fit(g, a, px(-0.35), py(ly), W * 0.36, H * 0.11, FONTS.type, '700')
              g.textAlign = 'right'
              fit(g, b, px(0.38), py(ly), W * 0.3, H * 0.11, FONTS.type, '700')
              g.textAlign = 'left'
            }
            row(0.12, 'used', '95G')
            row(-0.14, 'avail', '0')
            row(-0.4, 'root', '5G')
          },
          { bg: '#efe4c6', edge: '#8a7a5a' },
        ),
      E(lx, 1.95, 6.0),
      { ppm: 380 },
    )
    sign(1.5, 0.32, [{ t: 'JOURNAL', f: FONTS.didot }], { bg: C.enamelNavy, fg: C.gold, ppm: 260 }, E(lx, 2.82, 5.97))
    c.globe(E.p(lx + 0.95, 2.95, 5.95).x, y + 2.95, E.p(0, 0, 5.95).z, 0.1)
    add('iron', box(0.24, 0.04, 0.04), E(lx + 0.84, 2.95, 5.95), C.iron)
    out.lights.push({ pos: E.p(-1.4, 3.6, 8.2).toArray(), color: 0xffb468, intensity: 14, distance: 9 })
  }
  A.set('ext4.ledger', E.p(-2.6, 1.6, 6.4), 0)
  A.set('ext4.hall', E.p(0, 0, 7.5), Math.PI)
  A.set('ext4.door', E.p(0, 0, 6.2), 0)
  // the ORPHAN LIST clipboard (live, yard.js) hangs right of the door
  out.orphanListAt = { pos: E.p(3.4, 2.4, 5.1), ry: 0 }
  A.set('ext4.orphanlist', E.p(3.4, 2.4, 5.2), 0)
  add('iron', box(0.05, 0.05, 0.12), E(3.4, 3.2, 5.06), C.iron)
  lantern(c, out, E.p(-1.95, 3.9, 5.35).x, y + 3.9, E.p(0, 0, 5.35).z, { bracket: 0.35 })
  lantern(c, out, E.p(6.0, 3.9, 5.35).x, y + 3.9, E.p(0, 0, 5.35).z, { bracket: 0.35 })
  c.lamp(-194, y, -31.5)
  c.lamp(-172, y, -31.5)

  // ---- the shelves at the hall's east end, where freed blocks stack back:
  // they face east, so the plaza and the turnstiles see the stacked blocks
  {
    const f = frame(-168.5, y, -39, Math.PI / 2)
    for (const x of [-4.5, -1.5, 1.5, 4.5]) add('iron', box(0.12, 4.3, 1.2), f(x, 2.15, 0), C.ironGreen)
    add('oak', box(9.2, 4.3, 0.1), f(0, 2.15, -0.6), KC.oakDark)
    for (let s = 0; s < 4; s++) {
      add('oak', box(9.0, 0.08, 1.1), f(0, 0.3 + s * 1.05, 0.02), KC.oak)
      for (let b = 0; b < 9; b++) if (hash(s * 9 + b) > 0.35) add('stone', box(0.82, 0.5, 0.7), f(-3.8 + b * 0.95, 0.6 + s * 1.05, 0.12), KC.stone)
    }
    add('stone', box(9.6, 0.2, 1.4), f(0, 4.4, 0.05), KC.stone)
    sign(3.4, 0.55, [{ t: 'FREE BLOCKS', f: FONTS.copper }, { t: 'returned to the bitmap', f: FONTS.gill }], { bg: C.enamelCream, fg: KC.navyT, sizes: [40, 22], ppm: 180 }, f(0, 4.85, 0.55))
    lantern(c, out, f.p(5.0, 3.6, 0.9).x, y + 3.6, f.p(5.0, 0, 0.9).z, { ry: f.ry, bracket: 0.4 })
    c.pool.push([f.p(0, 0, 2).x, y + 0.02, f.p(0, 0, 2).z, 6, 0.5])
    // (the anchor keeps its old place and facing, in the lane behind)
    A.set('ext4.shelves', new THREE.Vector3(-170.5, y, -39), -Math.PI / 2)
  }

  // ---- XFS: a long warehouse along the west edge (clear of the Inode Yard)
  {
    const f = frame(-205, y, -12, Math.PI / 2)
    engineHouse(c, f, 28, 9, 7, { roof: 'x', rh: 2.6, bays: 6, door: { x: -8, w: 3.4, h: 3.6 }, lit: 0.5, back: false })
    sign(6, 1.0, [{ t: 'XFS', f: FONTS.didot }, { t: 'extents · allocation groups', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [58, 24], ppm: 180 }, f(3, 5.9, 4.56))
  }
  // ---- btrfs: the copy-on-write tree house (an iron trunk, copies on branches)
  {
    const tx = -204
    const tz = 10
    add('iron', cyl(0.4, 0.55, 7, 10), M(tx, y + 3.5, tz), C.ironGreen)
    add('stone', box(2.2, 0.6, 2.2), M(tx, y + 0.3, tz), KC.stone)
    const houses = [[0, 7, 5.4], [-2.4, 10.4, 3.0], [2.4, 10.4, 3.0]]
    for (const [dx, hy, w] of houses) {
      const f = frame(tx + dx, y + hy, tz, 0)
      add('iron', box(w + 0.4, 0.2, 3.0), f(0, -0.1, 0), C.ironGreen)
      add('brick', box(w, 2.4, 2.6), f(0, 1.2, 0), KC.brickRed)
      add('slate', roof(w + 0.2, 1.1, 2.6, 0.12, 0.25), f(0, 2.4, 0), '#ffffff')
      add('brick', gable(0.2, 1.1, 2.6), f(w / 2 - 0.1, 2.4, 0), KC.brickRed)
      add('brick', gable(0.2, 1.1, 2.6), f(-w / 2 + 0.1, 2.4, 0), KC.brickRed)
      add('window', new THREE.PlaneGeometry(0.7, 0.9), f(0, 1.2, 1.31), KC.glassWarm)
    }
    for (const s of [-1, 1]) add('iron', box(0.18, 0.18, 3.6), M(tx + s * 1.2, y + 8.9, tz, 0, 0, 0).multiply(M(0, 0, 0, Math.PI / 2, s * 0.9)), C.ironGreen)
    sign(2.4, 0.6, [{ t: 'btrfs', f: FONTS.didot }, { t: 'copy on write', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [40, 22], ppm: 180 }, M(tx, y + 2.6, tz + 0.58))
  }
}

// ================================================================ PAGE CACHE (lower terrace)
export function buildPageCache(k) {
  const { c, A, out } = k
  const { add, sign } = c
  const y = U6
  const x0 = -147
  const x1 = -109
  const z0 = 19
  const z1 = 41
  const H = 13.4
  const xc = (x0 + x1) / 2
  // brick shell: back and side walls; the south front an iron arcade
  add('brick', box(x1 - x0, H, 0.6), M(xc, y + H / 2, z0 + 0.3), KC.brickRed)
  for (const x of [x0, x1]) {
    add('brick', box(0.6, H, z1 - z0), M(x, y + H / 2, (z0 + z1) / 2), KC.brickRed)
    for (let z = z0 + 3.5; z < z1 - 1; z += 4.4) add('window', new THREE.PlaneGeometry(1.4, 4.2), M(x + (x < xc ? -0.31 : 0.31), y + 7.5, z, x < xc ? -Math.PI / 2 : Math.PI / 2), hash(z + x) > 0.4 ? KC.glassWarm : KC.glassDim)
  }
  add('stone', box(x1 - x0 + 0.8, 0.5, z1 - z0 + 0.8), M(xc, y + H, (z0 + z1) / 2 - 0.4 + 0.4), KC.stone)
  // front arcade
  const bays = 8
  for (let i = 0; i <= bays; i++) {
    const x = x0 + ((x1 - x0) * i) / bays
    add('brick', box(1.1, H, 1.1), M(x, y + H / 2, z1), KC.brickRed)
    add('stone', box(1.3, 0.6, 1.3), M(x, y + 0.3, z1), KC.stone)
  }
  add('brick', box(x1 - x0 + 1.1, 2.4, 1.1), M(xc, y + H - 1.2, z1), KC.brickRed)
  add('stone', box(x1 - x0 + 1.3, 0.3, 1.3), M(xc, y + H - 2.5, z1), KC.stone)
  for (let i = 0; i < bays; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / bays
    add('stone', new THREE.TorusGeometry(1.85, 0.2, 4, 12, Math.PI), M(x, y + H - 4.6, z1 + 0.5), KC.stone)
  }
  sign(12, 1.5, [{ t: 'PAGE CACHE', f: FONTS.didot }, { t: 'BONDED WAREHOUSE · file pages kept in memory · dirty pages tagged', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [80, 24], ppm: 110 }, M(xc, y + H + 1.35, z1 + 0.58))
  // the saw-tooth north-light roof
  const teeth = 5
  const td = (z1 - z0) / teeth
  for (let i = 0; i < teeth; i++) {
    const za = z0 + i * td
    const zb = za + td
    const rh = 2.6
    const L = Math.hypot(td, rh)
    const a = Math.atan2(rh, td)
    add('slate', box(x1 - x0, 0.14, L), M(xc, y + H + 0.25 + rh / 2, (za + zb) / 2, 0, a), '#ffffff')
    add('glass', new THREE.PlaneGeometry(x1 - x0, rh), M(xc, y + H + 0.25 + rh / 2, za + 0.05, Math.PI), 0xffffff)
    add('iron', box(x1 - x0, 0.12, 0.12), M(xc, y + H + 0.25 + rh, za), C.ironGreen)
  }
  // racks of numbered crates; dirty ones carry a signal-red tag
  const racks = [[23, '/var/log'], [30, '/usr/lib'], [37, '/home']]
  racks.forEach(([z, label], r) => {
    for (let x = -146; x <= -110; x += 9) add('iron', box(0.3, 12.2, 3.2), M(x, y + 6.1, z), C.ironGreen)
    for (let s = 0; s < 4; s++) {
      add('oak', box(36.4, 0.16, 3.2), M(-128, y + 0.25 + s * 3, z), KC.oakDark)
      for (let cc = 0; cc < 16; cc++) {
        const h = hash(r * 100 + s * 17 + cc)
        if (h < 0.22) continue
        const x = -144.9 + cc * 2.25
        add('oak', box(1.8, 1.6, 2.2), M(x, y + 0.33 + 0.8 + s * 3, z), h > 0.6 ? '#d8b890' : '#b89870')
        add('iron', box(1.84, 0.06, 2.24), M(x, y + 0.33 + 1.35 + s * 3, z), C.iron)
        // a dirty page's tag: red enamel (painted, not lit), and a buff docket on the rest
        if (h > 0.86) add('paint', box(0.42, 0.3, 0.03), M(x + 0.5, y + 0.33 + 0.9 + s * 3, z + 1.12), C.redEnamel)
        else if (h > 0.4) add('paint', box(0.5, 0.26, 0.02), M(x - 0.45, y + 0.33 + 1.0 + s * 3, z + 1.115), '#d8c8a0')
      }
    }
    sign(2.6, 0.7, [{ t: `RACK ${'ABC'[r]}`, f: FONTS.copper }, { t: label, f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, sizes: [40, 30], ppm: 160 }, M(-108.4, y + 3.2, z, Math.PI / 2))
  })
  // the flusher's trolley heading downhill to the Block Yard
  {
    const f = frame(-121, y, 44, 0.2)
    add('brass', box(2.6, 0.12, 1.5), f(0, 0.55, 0), C.brass)
    for (const [dx, dz] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) add('iron', cyl(0.25, 0.25, 0.1, 10).rotateX(Math.PI / 2), f(dx, 0.25, dz * 1.15), C.iron)
    add('brass', box(0.05, 0.05, 1.5), f(-1.5, 1.2, 0), C.brass)
    for (let i = 0; i < 3; i++) {
      add('oak', box(0.8, 0.7, 1.1), f(-0.75 + i * 0.85, 0.96, 0), '#c8a878')
      add('paint', box(0.25, 0.18, 0.02), f(-0.75 + i * 0.85, 1.05, 0.56), C.redEnamel)
    }
    sign(1.6, 0.36, [{ t: 'WRITEBACK', f: FONTS.copper }], { bg: C.enamelNavy, fg: C.cream, ppm: 180 }, f(0, 0.35, 0.78))
  }
  for (let i = 0; i < 3; i++) lantern(c, out, -141 + i * 13, y + 5.2, z1 + 0.65, { bracket: 0.4, ry: 0 })
  c.pool.push([-128, y + 0.02, 30, 14, 0.45])
  c.pool.push([-128, y + 0.02, z1 + 4, 12, 0.45])
  // roof vents on the saw-tooth ridges: the warehouse breathes steam
  for (const [vx, vz, seed] of [[-138, z0 + td * 2, 61], [-120, z0 + td * 4, 62]]) {
    add('iron', box(1.4, 1.2, 1.4), M(vx, y + H + 0.25 + 2.6 + 0.4, vz), C.ironGreen)
    add('slate', new THREE.ConeGeometry(1.25, 0.6, 4).rotateY(Math.PI / 4), M(vx, y + H + 0.25 + 2.6 + 1.3, vz), '#ffffff')
    out.puffs.push({ pos: [vx, y + H + 4.4, vz], rate: 0.3, n: 8, rise: 6, size: 2.2, col: [0.72, 0.7, 0.68], a: 0.35, seed, wind: [1.2, 0, 1.5], kind: 'steam' })
  }
  A.set('page.cache', new THREE.Vector3(-128, y, 44), Math.PI)
}

// ================================================================ BLOCK YARD
export function buildBlockYard(k) {
  const { c, out, spin } = k
  const { add, sign } = c
  const y = U6
  add('stone', box(82, 0.06, 34), M(-149, y + 0.03, 67), '#8a8a90')
  // tracks: hardware queues
  for (let t = 0; t < 5; t++) {
    const z = 56 + t * 5.5
    add('stone', box(77, 0.08, 2.9), M(-150, y + 0.07, z), '#6a6660')
    for (let s = 0; s < 38; s++) add('oak', box(0.28, 0.1, 2.3), M(-187 + s * 2, y + 0.14, z), KC.oakDark)
    for (const dz of [-0.72, 0.72]) add('iron', box(76, 0.14, 0.1), M(-150, y + 0.25, z + dz), '#5a5a5e')
    // freight wagons: I/O requests
    for (let w = 0; w < 4; w++) {
      if (hash(t * 9 + w) < 0.3) continue
      const x = -180 + w * 15 + hash(t + w * 3) * 6
      const f = frame(x, y, z, 0)
      add('iron', box(7.0, 0.3, 2.2), f(0, 0.95, 0), C.iron)
      for (const dx of [-2.4, 2.4]) for (const dz of [-0.72, 0.72]) add('iron', cyl(0.45, 0.45, 0.12, 12).rotateX(Math.PI / 2), f(dx, 0.62, dz), '#2a2a2e')
      const write = hash(t * 4 + w) > 0.5
      add('oak', box(6.8, 2.2, 2.3), f(0, 2.2, 0), write ? '#8a6a48' : '#6a5a48')
      add('iron', box(7.0, 0.16, 2.5), f(0, 3.38, 0), C.ironGreen)
      for (const dx of [-3.3, -1.1, 1.1, 3.3]) add('iron', box(0.08, 2.2, 0.05), f(dx, 2.2, 1.17), C.iron)
      sign(1.7, 0.6, [{ t: write ? 'WRITE' : 'READ', f: FONTS.copper }, { t: `sector ${Math.floor(hash(t * 13 + w) * 900000) + 100000}`, f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, sizes: [36, 24], ppm: 120 }, f(0, 2.3, 1.2))
    }
    // a distant-signal arm at the track's west end (yellow, never red)
    add('iron', cyl(0.07, 0.09, 4.4, 8), M(-189, y + 2.2, z + 1.4), C.ironGreen)
    add('paint', box(1.2, 0.22, 0.05), M(-188.5, y + 4.1, z + 1.42, 0, 0, -0.35 * (t % 2)), C.gold)
    c.globe(-189, y + 3.8, z + 1.5, 0.08, new THREE.Color(1.6, 1.4, 0.5))
  }
  // signal boxes: the I/O schedulers
  const names = ['mq-deadline', 'BFQ', 'Kyber', 'none']
  names.forEach((nm, i) => {
    const f = frame(-180 + i * 20, y, 51.5, 0)
    add('brick', box(3.6, 2.6, 3.0), f(0, 1.3, 0), KC.brickRed)
    add('oak', box(3.8, 1.8, 3.2), f(0, 3.5, 0), '#3a4a3a')
    add('window', new THREE.PlaneGeometry(3.2, 1.2), f(0, 3.6, 1.62), KC.glassWarm)
    for (const s of [-1, 1]) add('window', new THREE.PlaneGeometry(2.6, 1.2), f(s * 1.92, 3.6, 0, s * Math.PI / 2), KC.glassDim)
    add('slate', roof(3.9, 1.2, 3.4, 0.12, 0.3), f(0, 4.4, 0), '#ffffff')
    add('oak', gable(0.2, 1.2, 3.2), f(1.8, 4.4, 0), '#3a4a3a')
    add('oak', gable(0.2, 1.2, 3.2), f(-1.8, 4.4, 0), '#3a4a3a')
    sign(3.2, 0.55, [{ t: nm, f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, ppm: 130 }, f(0, 2.25, 1.52))
  })
  sign(7.4, 1.1, [{ t: 'BLOCK YARD', f: FONTS.didot }, { t: 'blk-mq · requests sorted into sectors', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [56, 24], ppm: 180 }, M(-150, y + 2.6, 84.6), true)
  for (const dx of [-3.5, 3.5]) add('iron', cyl(0.08, 0.1, 3.2, 8), M(-150 + dx, y + 1.6, 84.55), C.ironGreen)
  for (let i = 0; i < 4; i++) c.lamp(-184 + i * 22, y, 47.6)
  for (let i = 0; i < 4; i++) c.lamp(-183 + i * 20, y, 86.5)
  for (const z of [60, 75]) c.lamp(-110.5, y, z)

  // ---- the block I/O engine: a horizontal mill engine writing pages out to nvme0
  {
    const x = -117
    const z = 79
    add('stone', box(12, 0.9, 4.2), M(x, y + 0.45, z), KC.stone)
    add('brass', box(12.1, 0.08, 4.3), M(x, y + 0.92, z), C.brass)
    add('iron', cyl(1.0, 1.0, 3.4, 20), M(x - 3.2, y + 2.1, z, 0, 0, Math.PI / 2), C.ironGreen)
    for (const dx of [-1.5, -0.5, 0.5, 1.5]) add('brass', cyl(1.04, 1.04, 0.12, 20), M(x - 3.2 + dx, y + 2.1, z, 0, 0, Math.PI / 2), C.brass)
    add('iron', box(2.4, 0.9, 1.0), M(x - 3.2, y + 3.3, z), C.ironGreen)
    add('iron', box(0.8, 1.5, 1.3), M(x - 5.2, y + 1.7, z), C.ironGreen)
    add('brass', cyl(0.09, 0.09, 3.0, 8), M(x - 0.2, y + 2.1, z, 0, 0, Math.PI / 2), C.brass)
    add('iron', box(0.6, 0.6, 0.7), M(x + 1.3, y + 2.1, z), C.iron)
    for (const dz of [-0.45, 0.45]) add('iron', box(3.0, 0.1, 0.1), M(x + 0.6, y + 2.5, z + dz), C.iron)
    for (const dz of [-1.2, 1.2]) add('iron', box(0.9, 3.6, 0.6), M(x + 4.4, y + 1.8, z + dz), C.ironGreen)
    add('brass', cyl(0.25, 0.25, 3.4, 12), M(x + 4.4, y + 3.6, z, 0, Math.PI / 2), C.brass)
    for (const dx of [-4, -2.4]) {
      add('glass', cyl(0.12, 0.12, 0.35, 8), M(x + dx, y + 4.05, z), 0xffffff)
      add('brass', cyl(0.14, 0.1, 0.1, 8), M(x + dx, y + 4.25, z), C.brass)
    }
    add('iron', cyl(0.3, 0.35, 11, 10), M(x - 5.6, y + 5.5, z - 1.6), C.ironGreen)
    add('brass', cyl(0.42, 0.42, 0.3, 10), M(x - 5.6, y + 11.1, z - 1.6), C.brass)
    out.puffs.push({ pos: [x - 5.6, y + 11.4, z - 1.6], rate: 0.35, n: 10, rise: 8, size: 2.6, col: [0.55, 0.53, 0.53], a: 0.45, seed: 41, wind: [-2, 0, 3], kind: 'steam' })
    // the flywheel turns; its boss names the work
    const parts = [new THREE.TorusGeometry(3.3, 0.28, 8, 40)]
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      parts.push(new THREE.BoxGeometry(0.18, 3.2, 0.22).translate(0, 1.6, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)))
    }
    parts.push(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 16).rotateX(Math.PI / 2))
    spin.add(parts, M(x + 4.4, y + 3.6, z), '#2a3a32', { speed: 0.3 })
    boss(c, M(x + 4.4, y + 3.6, z + 0.32), 0.5, 'writeback', 'to nvme0')
    sign(4.4, 0.75, [{ t: 'BLOCK I/O ENGINE', f: FONTS.didot }, { t: 'dirty pages written out to nvme0', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 150 }, M(x - 1.5, y + 1.4, z + 2.13))
    c.pool.push([x, y + 0.02, z, 8, 0.6])
  }
}
