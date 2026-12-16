// Woodblock Harbour: Kernel City as a colour woodblock print in three
// dimensions. A hillside town of tiled roofs and paper lanterns (user space)
// sits on a great battered stone wall (the boundary); inclined sled-lifts on
// rails, each with a lantern naming its syscall, are the only way down into
// the fortified kernel compound (VFS hall and its raked root garden, the
// Inode Yard of white storehouses, the scheduler's drum tower, the Signal
// Post); below it all the harbour, where the devices are cargo boats.
//
// One reserved ink, vermilion, means deleted / error / privilege: the
// storehouse of the deleted gabbyd.log, the fd-3 rope that still holds it,
// the ENOSPC tag, the 1312 pigeonhole, the 100% mark on the tide staff and
// the 31G of bales in nvme0's hold that cannot be unloaded.
import { INK, U, C, blockMat, inkMat, skyMat, waterMat, makePress, haloMat } from './print.js'
import { Builder, Atlas, FONTS, board, fit, boxG, cylG, rodG, ropeG, catenary, gableRoof, hipRoof, lanternG, toRect, quadG, pineParts, placed, hash } from './kit.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const meta = {
  id: 'woodblock',
  name: 'Woodblock Harbour',
  pitch:
    'Kernel City printed from carved blocks: flat inks with a key-block outline, graded bokashi skies and water, mist bands and the grain of the wood in every colour. A hillside town of tiled roofs and syscall lanterns looks down a great stone wall into the fortified kernel compound, and below it the harbour, where the devices ride at anchor as cargo boats.',
  order: 16,
  legend: {
    'user space': 'The hillside town: one tiled house per process, name and PID on a carved signboard over the door curtain',
    boundary: 'The great battered stone wall with a white plaster parapet: the kernel compound keeps its own walls',
    syscall: 'Sled-lifts riding rails down the wall face, a paper lantern at the head of each with number and name (1 write, 62 kill, 257 openat)',
    kernel: 'The fortified compound: VFS hall and its raked-gravel root garden, the Inode Yard of storehouses, the scheduler drum tower, the Signal Post',
    hardware: 'The harbour: nvme0 a deep-laden cargo ship, eth0 a net boat, the IRQ bell tower, the boot lighthouse',
    inode: 'A white storehouse with a gable crest: inode number, and its links on the door tag',
    'file descriptor': 'A numbered rope from a house to the storehouse it holds open',
    signal: 'A folded letter on a messenger\'s letter-stick, sent down the 62 kill lift',
    'ring buffer': 'The block printer on the parapet; its scroll of dmesg lines hangs down the wall',
    'disk usage': 'The tide staff on the quay, and the bales piled in nvme0\'s hold',
    alarm: 'Vermilion, the one reserved ink: deleted, error, privilege',
  },
}

const DEBUG = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')
const GY = 16 // the town's ground
const KY = 4 // the kernel compound's ground
const QY = 1.4 // the quay
const WALL = { zb: -21, zt: -27 } // the boundary wall: foot and crest
const wallZ = (y) => WALL.zb + ((y - KY) / (GY - KY)) * (WALL.zt - WALL.zb)

export function make({ THREE, renderer, scene }) {
  const root = new THREE.Group()
  root.name = 'woodblock'
  let B = new Builder()
  const A = new Atlas(4096, 4096)
  const TAU = Math.PI * 2

  // ---------------------------------------------------------------- primitives into the builder
  const box = (x, y, z, w, h, d, tint, { ry = 0, ol = true, bucket = 'solid', faces = null, rx = 0, rz = 0, glow = 0 } = {}) =>
    B.add(bucket, placed(boxG(w, h, d, faces), x, y, z, ry, rx, rz), faces ? null : tint, { ol, glow })
  const geo = (g, tint, opts = {}) => B.add(opts.bucket || 'solid', g, tint, opts)
  const rod = (a, b, r, tint, opts = {}) => geo(rodG(a, b, r, opts.seg || 6), tint, opts)
  const sign = (x, y, z, ry, w, h, uv, { glow = 0.35, ol = false, rx = 0 } = {}) => geo(placed(quadG(w, h, uv), x, y, z, ry, rx), '#ffffff', { bucket: 'atlas', ol, glow })

  // atlas painters
  const memo = new Map()
  const once = (key, fn) => (memo.has(key) ? memo.get(key) : (memo.set(key, fn()), memo.get(key)))
  const boardUV = (lines, w, h, opts) => once(JSON.stringify([lines, w, h, opts]), () => A.draw(w, h, (g, W, H) => board(g, W, H, lines, opts)))
  const lanternUV = (top, bot, { bg = INK.lamp, fg = INK.key, accent = null } = {}) =>
    once(`lantern|${top}|${bot}|${bg}|${fg}|${accent}`, () => A.draw(512, 200, (g, W, H) => {
      const grd = g.createLinearGradient(0, 0, 0, H)
      grd.addColorStop(0, INK.lampDeep)
      grd.addColorStop(0.5, bg)
      grd.addColorStop(1, INK.lampDeep)
      g.fillStyle = grd
      g.fillRect(0, 0, W, H)
      g.strokeStyle = 'rgba(120,80,30,0.28)'
      g.lineWidth = 2
      for (let i = 1; i < 9; i++) {
        g.beginPath()
        g.moveTo(0, (i * H) / 9)
        g.lineTo(W, (i * H) / 9)
        g.stroke()
      }
      for (const cx of [W * 0.25, W * 0.75]) {
        g.fillStyle = accent || fg
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, top, cx, H * 0.36, W * 0.17, 92, FONTS.serif, 800)
        g.fillStyle = fg
        if (bot) fit(g, bot, cx, H * 0.7, W * 0.19, 58, FONTS.serif, 700)
      }
    }))

  // a paper lantern hanging at (x, y-top, z); text faces +z rotated by ry
  const halos = []
  const lantern = (x, y, z, uv, { r = 0.42, h = 0.95, ry = 0, sway = 1, glow = 1, cap = INK.key, phase = null, halo = 1 } = {}) => {
    if (halo) halos.push([x, y - h * 0.5, z, r * 2.3 * halo])
    const { body, caps } = lanternG(r, h)
    body.rotateY(-Math.PI / 2 + ry)
    caps.rotateY(ry)
    toRect(body, uv)
    const ph = phase ?? hash(x * 3.1 + z * 7.7) * TAU
    const piv = y + 0.35
    geo(placed(body, x, y - h, z), '#ffffff', { bucket: 'atlas', glow, sway: sway * 0.9, phase: ph, pivotY: piv, ol: true })
    geo(placed(caps, x, y - h, z), cap, { sway: sway * 0.9, phase: ph, pivotY: piv, ol: false })
    rod([x, y, z], [x, y + 0.35, z], 0.02, INK.key, { ol: false, seg: 4, sway: sway * 0.9, phase: ph, pivotY: piv })
  }

  const pine = (x, y, z, seed, s = 1) => {
    const { trunk, pads } = pineParts(seed, s)
    geo(placed(trunk, x, y, z), INK.woodDark)
    geo(placed(pads, x, y, z), hash(seed + 3) > 0.5 ? INK.pine : INK.greenDeep)
  }

  // tiled gable roof (ridge along x unless ry); eaves at y
  const roof = (x, y, z, w, d, h, { ry = 0, tile = INK.tile, ribTint = INK.tileDark, ridge = INK.tileDark, over = 0.7, lift = 0.25, glow = 0 } = {}) => {
    const r = gableRoof(w, d, h, { over, lift })
    geo(placed(r.slabs, x, y, z, ry), tile, { glow })
    geo(placed(r.ribs, x, y, z, ry), ribTint, { ol: false, glow })
    geo(placed(r.ridge, x, y, z, ry), ridge, { glow })
  }
  // single-pitch pent roof along a wall facing +z (rotated by ry): from y top at the wall to the eave out
  const pent = (x, y, z, w, out, drop, ry = 0, tile = INK.tile) => {
    const run = Math.hypot(out, drop)
    const ang = Math.atan2(drop, out)
    const g = boxG(w, 0.16, run)
    g.translate(0, 0, run / 2)
    g.rotateX(ang)
    const ribs = []
    const n = Math.floor(w / 0.42)
    for (let i = 0; i <= n; i++) {
      const rr = new THREE.CylinderGeometry(0.075, 0.075, run, 4, 1, true)
      rr.rotateX(Math.PI / 2)
      rr.translate(-w / 2 + (i + 0.5) * (w / (n + 1)), 0.18, run / 2)
      rr.rotateX(ang)
      ribs.push(rr.toNonIndexed())
    }
    geo(placed(g, x, y, z, ry), tile)
    geo(placed(mergeGeometries(ribs), x, y, z, ry), INK.tileDark, { ol: false })
  }

  // ---------------------------------------------------------------- stone texture (ishigaki)
  const stoneCanvas = document.createElement('canvas')
  stoneCanvas.width = stoneCanvas.height = 1024
  {
    const g = stoneCanvas.getContext('2d')
    g.fillStyle = INK.stoneDark
    g.fillRect(0, 0, 1024, 1024)
    const tones = ['#b0a690', '#a59c88', '#9c937e', '#b8ae96', '#a8a08c', '#958c78', '#aea48c']
    // rows sized to tile exactly; stones that cross the right edge are drawn again on the left
    const rowsN = 11
    const rhs = Array.from({ length: rowsN }, (_, r) => 70 + hash(r * 3.3) * 55)
    const tot = rhs.reduce((a, b) => a + b, 0)
    let y = 0
    for (let row = 0; row < rowsN; row++) {
      const rh = (rhs[row] / tot) * 1024
      let x = -hash(row * 1.7) * 90
      let k = 0
      while (x < 1024) {
        const sw = 90 + hash(row * 13 + k * 7.1) * 120
        const j = (i) => (hash(row * 31 + k * 17 + i) - 0.5) * 16
        const tone = tones[Math.floor(hash(row * 5 + k * 3) * tones.length)]
        const draw = (ox) => {
          g.fillStyle = tone
          g.beginPath()
          g.moveTo(ox + 6 + j(1), y + 6 + j(2))
          g.lineTo(ox + sw * 0.55 + j(3), y + 3 + j(4))
          g.lineTo(ox + sw - 6 + j(5), y + 8 + j(6))
          g.lineTo(ox + sw - 4 + j(7), y + rh - 8 + j(8))
          g.lineTo(ox + sw * 0.4 + j(9), y + rh - 3 + j(10))
          g.lineTo(ox + 5 + j(11), y + rh - 9 + j(12))
          g.closePath()
          g.fill()
          g.strokeStyle = INK.key
          g.lineWidth = 3.5
          g.stroke()
          g.strokeStyle = 'rgba(38,54,94,0.35)'
          g.lineWidth = 2
          for (let s3 = 0; s3 < 3; s3++) {
            const yy = y + rh * (0.6 + s3 * 0.1)
            g.beginPath()
            g.moveTo(ox + sw * 0.55, yy)
            g.lineTo(ox + sw * 0.85, yy - 6)
            g.stroke()
          }
        }
        draw(x)
        if (x + sw > 1024) draw(x - 1024)
        if (x < 0) draw(x + 1024)
        x += sw
        k++
      }
      y += rh
    }
    // wrap seam: copy a strip from the top onto the bottom is overkill; the rows tile well enough
  }
  const stoneTex = new THREE.CanvasTexture(stoneCanvas)
  stoneTex.colorSpace = THREE.SRGBColorSpace
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping
  stoneTex.anisotropy = 8

  // a sloped stone face from (y0, z0) to (y1, z1) across x0..x1, facing +z; uv in metres / 9
  const stoneFace = (x0, x1, y0, z0, y1, z1, { tint = '#ffffff', flip = false } = {}) => {
    const L = Math.hypot(y1 - y0, z1 - z0)
    const g = new THREE.PlaneGeometry(x1 - x0, L, 1, 1)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0) + x0) / 9, (uv.getY(i) * L) / 9)
    const ang = Math.atan2(z0 - z1, y1 - y0) // lean back
    g.rotateX(-ang)
    if (flip) g.rotateY(Math.PI)
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    return geo(g, tint, { bucket: 'stone', ol: false })
  }

  // ---------------------------------------------------------------- ground block: mottled ink, ground strokes, tufts
  const groundCanvas = document.createElement('canvas')
  groundCanvas.width = groundCanvas.height = 512
  {
    const g = groundCanvas.getContext('2d')
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 512, 512)
    // soft horizontal wipes of a second impression
    for (let i = 0; i < 26; i++) {
      const y = hash(i * 3.1) * 512
      const x = hash(i * 7.7) * 512
      const w = 120 + hash(i * 1.3) * 260
      g.fillStyle = `rgba(150,130,100,${0.05 + hash(i * 9.1) * 0.06})`
      g.beginPath()
      g.ellipse(x, y, w / 2, 6 + hash(i) * 10, 0, 0, TAU)
      g.fill()
      g.beginPath()
      g.ellipse(x - 512, y, w / 2, 6 + hash(i) * 10, 0, 0, TAU)
      g.fill()
    }
    // raked strokes: long faint parallel runs, a few short darker ones, and speckle
    g.lineCap = 'round'
    for (let i = 0; i < 22; i++) {
      const x = hash(i * 5.3) * 512
      const y = hash(i * 8.9) * 512
      const L = 40 + hash(i * 2.2) * 90
      g.strokeStyle = `rgba(90,80,70,${0.12 + hash(i * 4.4) * 0.1})`
      g.lineWidth = 1.6
      for (let k = 0; k < 3; k++) {
        for (const ox of [0, -512]) {
          g.beginPath()
          g.moveTo(x + ox, y + k * 5)
          g.lineTo(x + ox + L, y + k * 5 + (hash(i + k) - 0.5) * 2)
          g.stroke()
        }
      }
    }
    for (let i = 0; i < 260; i++) {
      const x = hash(i * 1.9 + 3) * 512
      const y = hash(i * 6.1 + 1) * 512
      g.fillStyle = `rgba(50,45,60,${0.18 + hash(i) * 0.25})`
      g.fillRect(x, y, 1.5 + hash(i * 3) * 2, 1.5 + hash(i * 7) * 1.5)
    }
  }
  const groundTex = new THREE.CanvasTexture(groundCanvas)
  groundTex.colorSpace = THREE.SRGBColorSpace
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping
  groundTex.anisotropy = 8
  const ground = (x0, x1, z0, z1, y, tint, scale = 8) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0)
    g.rotateX(-Math.PI / 2)
    g.translate((x0 + x1) / 2, y, (z0 + z1) / 2)
    const p = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / scale, p.getZ(i) / scale)
    return geo(g, tint, { bucket: 'ground', ol: false })
  }

  // ================================================================ THE LAND
  // kernel compound floor (gravel), quay, town terraces, hill
  box(0, 0, (WALL.zb + 23) / 2, 400, KY, 23 - WALL.zb + 1, INK.gravel, { faces: [INK.stone, INK.stone, INK.gravel, INK.stone, INK.stone, INK.stone], ol: false })
  stoneFace(-200, 200, QY, 25.6, KY, 23.2) // seawall
  box(0, 0, 28.6, 400, QY, 6, INK.stone, { faces: [INK.stoneDark, INK.stoneDark, '#b9ad93', INK.stoneDark, INK.stoneDark, INK.stoneDark], ol: false })
  // quay edge kerb and bollards
  box(0, QY, 31.3, 400, 0.25, 0.6, INK.stoneDark, { ol: false })
  for (let x = -96; x <= 96; x += 12) geo(placed(cylG(0.32, 0.24, 0.9, 8), x + 3, QY, 30.6), INK.woodDark)
  // the town terrace
  box(0, KY, (WALL.zt - 50) / 2, 400, GY - KY, 50 + WALL.zt, INK.earth, { faces: [INK.stone, INK.stone, INK.greenPale, INK.stone, INK.stone, INK.stone], ol: false })
  stoneFace(-200, 200, KY, WALL.zb, GY, WALL.zt) // THE BOUNDARY
  // the street (packed earth) and a kerb of dressed stone along the parapet
  ground(-200, 200, -36.8, -28.4, GY + 0.04, INK.earth, 7)
  ground(-200, 200, -50, -36.8, GY + 0.02, INK.greenPale, 9)
  ground(-200, 200, -28.4, -27, GY + 0.02, INK.greenPale, 9)
  ground(-200, 200, -21, 22.3, KY + 0.02, '#bdb39c', 6)
  ground(-200, 200, -64, -50.4, GY + 5.02, INK.greenPale, 9)
  ground(-200, 200, -80, -65.4, GY + 10.02, INK.green, 9)
  box(0, GY, -28.3, 400, 0.22, 0.6, '#b9ad93', { ol: false })
  // terraces 2 and 3, each fronted by its own stone face
  box(0, GY, -58, 400, 5, 16, INK.greenPale, { faces: [INK.stone, INK.stone, INK.greenPale, INK.stone, INK.stone, INK.stone], ol: false })
  stoneFace(-200, 200, GY, -48.6, GY + 5, -50.4)
  box(0, GY + 5, -73, 400, 5, 16, INK.green, { faces: [INK.stone, INK.stone, INK.green, INK.stone, INK.stone, INK.stone], ol: false })
  stoneFace(-200, 200, GY + 5, -63.6, GY + 10, -65.4)
  // the hill behind: a printed slope in two greens, banded
  {
    const g = new THREE.PlaneGeometry(480, 90, 60, 12)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const tint = new Float32Array(p.count * 3)
    const c0 = C(INK.green), c1 = C(INK.greenDeep), c2 = C('#5f7d62')
    const tmp = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const zz = p.getZ(i) // -45..45
      const k = (45 - zz) / 90 // 0 front .. 1 back
      const y = GY + 9.5 + k * 34 + Math.sin(x * 0.03) * 6 * k + Math.sin(x * 0.071 + 1) * 3 * k
      p.setY(i, y)
      p.setZ(i, zz - 125)
      tmp.copy(c0).lerp(k > 0.45 ? c1 : c2, Math.min(1, k * 1.4))
      tint.set([tmp.r, tmp.g, tmp.b], i * 3)
    }
    g.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
    g.computeVertexNormals()
    geo(g, null, { ol: false })
  }
  // distant ranges: flat printed silhouettes graded into the mist (the backdrop block)
  {
    const ranges = [
      { z: -300, base: 10, amp: 55, col: '#6d84a6', seed: 1, x0: -700, x1: 700 },
      { z: -420, base: 30, amp: 90, col: '#8ea2bb', seed: 2, x0: -900, x1: 900 },
      { z: -560, base: 20, amp: 95, col: '#a9b6c6', seed: 3, x0: -1100, x1: 1100 },
    ]
    for (const R of ranges) {
      const n = 90
      const pos = []
      const tint = []
      const top = C(R.col)
      const bot = C(INK.paperWarm)
      for (let i = 0; i < n; i++) {
        const xa = R.x0 + ((R.x1 - R.x0) * i) / n
        const xb = R.x0 + ((R.x1 - R.x0) * (i + 1)) / n
        // long rolling ridges, several shoulders, no lone cone
        const hgt = (x) => R.base + R.amp * (0.55 + 0.25 * Math.sin(x * 0.0045 + R.seed) + 0.14 * Math.sin(x * 0.013 + R.seed * 2.3) + 0.06 * Math.sin(x * 0.037 + R.seed * 4.1))
        const ya = hgt(xa)
        const yb = hgt(xb)
        const y0 = -10
        pos.push(xa, y0, R.z, xb, y0, R.z, xb, yb, R.z, xa, y0, R.z, xb, yb, R.z, xa, ya, R.z)
        for (const v of [0, 0, 1, 0, 1, 1]) {
          const c = bot.clone().lerp(top, v === 0 ? 0 : 1)
          tint.push(c.r, c.g, c.b)
        }
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3))
      g.computeVertexNormals()
      geo(g, null, { bucket: 'back', ol: false, glow: 1 })
    }
    // kasumi: flat mist bands with rounded ends, laid across the hills and the far sea
    const kas = [
      [-40, 52, -150, 220, 7],
      [90, 51, -110, 160, 6],
      [-120, 34, -200, 140, 5],
      [30, 64, -260, 260, 9],
      [-150, 14, 240, 260, 8],
      [160, 18, 260, 220, 7],
    ]
    // and inside the diorama: bands that stage the layers, the way a print hides what it need not show
    kas.push(
      [-100, 3.0, 26.0, 62, 2.4], // along the quay wall
      [86, 3.2, 26.0, 60, 2.2],
      [-46, 23.6, -62.6, 100, 3.0], // across the town, under the top terrace
      [72, 24.0, -62.6, 64, 2.6],
    )
    for (const [x, y, z, w, h] of kas) {
      const s = new THREE.Shape()
      const r = h / 2
      s.moveTo(-w / 2 + r, -r)
      s.lineTo(w / 2 - r, -r)
      s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false)
      s.lineTo(-w / 2 + r, r)
      s.absarc(-w / 2 + r, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
      const g = new THREE.ShapeGeometry(s, 8)
      g.translate(x, y, z)
      geo(g, INK.paper, { bucket: 'back', ol: false, glow: 1 })
    }
  }

  // ================================================================ THE BOUNDARY: parapet, lifts, kiosk, printer
  // the white plaster parapet (dobei) on the wall crest, tile-capped, broken by the gates
  const gaps = [
    [-24.5, -19.5], // 1 write
    [-4.6, 0.6], // /proc kiosk
    [9.5, 14.5], // 62 kill
    [31.5, 36.5], // 257 openat
  ]
  {
    const segs = []
    let x = -200
    for (const [a, b] of gaps) {
      segs.push([x, a])
      x = b
    }
    segs.push([x, 200])
    for (const [a, b] of segs) {
      const w = b - a
      const cx = (a + b) / 2
      const z = WALL.zt + 0.55
      box(cx, GY, z, w, 0.5, 0.7, INK.stoneDark, { ol: false }) // plinth
      box(cx, GY + 0.5, z, w, 1.5, 0.55, INK.plaster, { faces: [INK.plaster, INK.plaster, INK.plaster, INK.plaster, INK.plaster, INK.plaster] })
      // a dark wainscot band on the kernel side, a tile cap
      box(cx, GY + 1.95, z, w + 0.1, 0.12, 0.95, INK.tileDark, { ol: false })
      const cap = gableRoof(w, 0.5, 0.32, { over: 0.25, t: 0.1, rib: 0.38, lift: 0 })
      geo(placed(cap.slabs, cx, GY + 2.05, z), INK.tile)
      geo(placed(cap.ribs, cx, GY + 2.05, z), INK.tileDark, { ol: false })
      // loopholes: small dark triangles and squares along it
      for (let lx = a + 1.4; lx < b - 1; lx += 3.2) {
        box(lx, GY + 1.0, z - 0.29, 0.32, 0.32, 0.02, INK.key, { ol: false })
        box(lx, GY + 1.0, z + 0.29, 0.32, 0.32, 0.02, INK.key, { ol: false })
      }
    }
  }

  // ---- syscall sled-lifts: rails down the wall face, winch house at the crest, lantern with the syscall
  const cages = []
  const lift = (x, num, name, { phase = 0, s0 = null } = {}) => {
    const top = [x, GY, WALL.zt]
    const bot = [x, KY, WALL.zb]
    const off = 0.55
    // rails: two timbers laid on the stone, with sleepers
    for (const dx of [-1.2, 1.2]) {
      rod([x + dx, KY + 0.2, WALL.zb + off], [x + dx, GY + 0.6, WALL.zt + off], 0.16, INK.woodDark, { seg: 4 })
    }
    for (let k = 0; k <= 9; k++) {
      const y = KY + 0.4 + (k / 9) * (GY - KY - 0.4)
      box(x, y, wallZ(y) + 0.3, 3.0, 0.22, 0.3, INK.wood, { ol: false })
    }
    // the winch house on the crest: posts, a beam, a pulley wheel, a small gate roof
    const zc = WALL.zt - 1.2
    for (const dx of [-2.2, 2.2]) box(x + dx, GY, zc, 0.36, 4.3, 0.36, INK.woodDark)
    box(x, GY + 4.3, zc, 5.4, 0.42, 0.5, INK.woodDark)
    roof(x, GY + 4.7, zc, 4.8, 2.2, 0.9, { over: 0.6, lift: 0.3 })
    const wheel = new THREE.TorusGeometry(0.75, 0.1, 6, 18)
    geo(placed(wheel, x, GY + 3.4, zc + 0.7, Math.PI / 2), INK.wood, { ol: false })
    rod([x - 0.6, GY + 3.4, zc + 0.7], [x + 0.6, GY + 3.4, zc + 0.7], 0.08, INK.key, { ol: false })
    // the syscall lanterns, one each side of the gate, and the carved board across
    const luv = lanternUV(String(num), name)
    lantern(x - 1.6, GY + 3.9, zc + 0.45, luv, { r: 0.46, h: 1.05 })
    lantern(x + 1.6, GY + 3.9, zc + 0.45, luv, { r: 0.46, h: 1.05 })
    const buv = boardUV([`${num}  ${name}`], 640, 150, { bg: INK.woodPale, sizes: [96] })
    box(x, GY + 3.62, zc + 0.15, 3.2, 0.72, 0.12, INK.wood, { ol: true })
    sign(x, GY + 3.62 + 0.36, zc + 0.23, 0, 3.0, 0.66, buv, { glow: 0.5 })
    sign(x, GY + 3.62 + 0.36, zc + 0.07, Math.PI, 3.0, 0.66, buv, { glow: 0.5 })
    // the gate at the foot, where the sled lands: posts, a beam, the syscall board, a lantern
    const zf = WALL.zb + 3.6
    for (const s2 of [-1, 1]) box(x + s2 * 2.0, KY, zf, 0.3, 4.2, 0.3, INK.woodDark)
    box(x, KY + 4.2, zf, 5.0, 0.32, 0.42, INK.woodDark)
    box(x, KY + 4.52, zf, 5.4, 0.12, 0.7, INK.tileDark, { ol: false })
    box(x, KY + 3.0, zf + 0.05, 2.9, 0.95, 0.12, INK.wood)
    sign(x, KY + 3.47, zf + 0.13, 0, 2.75, 0.84, buv, { glow: 0.5 })
    sign(x, KY + 3.47, zf - 0.03, Math.PI, 2.75, 0.84, buv, { glow: 0.5 })
    lantern(x + 2.0, KY + 4.15, zf + 0.5, luv, { r: 0.36, h: 0.82 })
    lantern(x - 2.0, KY + 4.15, zf + 0.5, luv, { r: 0.36, h: 0.82 })
    // the cage: its own group so it can ride the rails
    const cb = new Builder()
    const cbox = (px, py, pz, w, h, d, tint, o = {}) => cb.add('solid', placed(boxG(w, h, d), px, py, pz), tint, o)
    cbox(0, 0, 0, 2.6, 0.22, 2.4, INK.wood)
    for (const [px, pz] of [[-1.2, -1.1], [1.2, -1.1], [-1.2, 1.1], [1.2, 1.1]]) cbox(px, 0.2, pz, 0.14, 2.3, 0.14, INK.woodDark)
    cbox(0, 2.5, 0, 2.8, 0.18, 2.6, INK.woodDark)
    // lattice sides
    for (let k = -2; k <= 2; k++) {
      cbox(k * 0.45, 0.2, 1.12, 0.05, 1.1, 0.05, INK.wood, { ol: false })
      cbox(-1.22, 0.2, k * 0.42, 0.05, 1.1, 0.05, INK.wood, { ol: false })
      cbox(1.22, 0.2, k * 0.42, 0.05, 1.1, 0.05, INK.wood, { ol: false })
    }
    cbox(0, 1.25, 1.12, 2.5, 0.1, 0.08, INK.wood, { ol: false })
    const cr = gableRoof(2.6, 2.4, 0.55, { over: 0.25, lift: 0.15 })
    cb.add('solid', placed(cr.slabs, 0, 2.68, 0), INK.tile)
    cb.add('solid', placed(cr.ribs, 0, 2.68, 0), INK.tileDark, { ol: false })
    const cg = cb.build(mats, `cage-${num}`)
    const sleds = new THREE.Group()
    sleds.add(cg)
    root.add(sleds)
    cages.push({ g: sleds, x, phase, s0 })
    // haul rope from the wheel to the cage is drawn per frame? no: a fixed rope along the rails' middle
    rod([x, GY + 3.4, zc + 0.7], [x, KY + 2.6, WALL.zb + off + 0.4], 0.04, INK.key, { ol: false, seg: 4 })
    return { x, zc, luv }
  }
  const mats = {
    solid: blockMat(),
    atlas: blockMat({ map: A.tex }),
    stone: blockMat({ map: stoneTex }),
    back: blockMat({ fog: new THREE.Vector3(500, 3000, 0.4) }),
    ground: blockMat({ map: groundTex }),
    ink: inkMat(),
  }
  const Lw = lift(-22, 1, 'write', { phase: -0.54 })
  const Lk = lift(12, 62, 'kill', { s0: 0.06 }) // docked at the foot gate, waiting for the telegram
  const Lo = lift(34, 257, 'openat', { phase: 2.2 })

  // ---- the /proc kiosk, built into the parapet, its counter to the street
  {
    const x = -2
    const z = WALL.zt + 0.2
    box(x, GY, z, 5.4, 0.3, 2.4, INK.stoneDark, { ol: false })
    for (const dx of [-2.5, 2.5]) box(x + dx, GY + 0.3, z, 0.34, 3.6, 2.2, INK.plaster)
    box(x, GY + 0.3, z + 0.9, 4.7, 3.6, 0.3, INK.wood) // back wall (kernel side)
    // the counter
    box(x, GY + 0.3, z - 1.05, 4.7, 0.85, 0.5, INK.woodDark)
    box(x, GY + 1.15, z - 1.15, 5.0, 0.1, 0.8, INK.woodPale)
    // the pigeonhole wall: a printed grid, the 1312 hole in vermilion
    const pids = ['1', '2', '17', '88', '1312', '388', '402', '512', '611', '733', '777', '845', '902', '1024', '1144', '1203', '311', '1438', '1500', '1701', '1800', '1902', '2048', '2101']
    const puv = A.draw(900, 380, (g, W, H) => {
      g.fillStyle = INK.woodDark
      g.fillRect(0, 0, W, H)
      const cols = 8, rows = 3
      const cw = W / cols, ch = H / rows
      pids.forEach((p, i) => {
        const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch
        const hot = p === '1312'
        g.fillStyle = '#2b2017'
        g.fillRect(cx + 6, cy + 6, cw - 12, ch - 12)
        g.fillStyle = hot ? INK.vermilion : INK.paper
        g.fillRect(cx + 14, cy + ch * 0.5, cw - 28, ch * 0.38)
        // slips of paper in the holes
        g.fillStyle = hot ? INK.paperWarm : '#d8cba9'
        g.fillRect(cx + 18, cy + ch * 0.18, cw - 36, ch * 0.28)
        g.fillStyle = hot ? INK.paper : INK.key
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, p, cx + cw / 2, cy + ch * 0.7, cw - 34, 40, FONTS.serif, 800)
      })
    })
    sign(x, GY + 2.05, z + 0.73, Math.PI, 4.6, 1.95, puv, { glow: 0.4 })
    // the 1312 slip, pulled half out toward the counter
    box(x + 2.3 - 4.5 * 0.575, GY + 2.48, z + 0.42, 0.36, 0.025, 0.6, INK.vermilion, { ol: false })
    // roof and hanging sign
    roof(x, GY + 3.9, z, 5.4, 2.6, 0.9, { over: 0.7, lift: 0.35 })
    const kuv = boardUV(['/proc'], 420, 140, { bg: INK.paper, sizes: [100] })
    box(x, GY + 3.25, z - 1.45, 2.2, 0.66, 0.1, INK.wood)
    sign(x, GY + 3.58, z - 1.51, Math.PI, 2.0, 0.6, kuv, { glow: 0.6 })
    sign(x, GY + 3.58, z - 1.39, 0, 2.0, 0.6, kuv, { glow: 0.6 })
    // small brass bell & a ledger on the counter
    box(x + 1.3, GY + 1.25, z - 1.2, 0.7, 0.08, 0.5, INK.paper, { ol: true })
    box(x + 1.3, GY + 1.33, z - 1.2, 0.7, 0.02, 0.02, INK.indigo, { ol: false })
    // the readlink ledger: a slanted page on a lectern, turned to the street
    const tuv = A.draw(960, 300, (g, W, H) => {
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      g.strokeStyle = INK.key
      g.lineWidth = 8
      g.strokeRect(6, 6, W - 12, H - 12)
      g.fillStyle = INK.indigo
      g.fillRect(6, 6, W - 12, 78)
      g.fillStyle = INK.paper
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      fit(g, '$ ls -l /proc/1312/fd', 30, 46, W - 60, 52, FONTS.mono, 700)
      g.fillStyle = INK.key
      fit(g, '3 -> /var/log/gabbyd.log', 30, 140, W - 60, 60, FONTS.mono, 800)
      g.fillStyle = INK.vermilion
      g.fillRect(30, 188, 360, 82)
      g.fillStyle = INK.paper
      fit(g, '(deleted)', 46, 230, 330, 64, FONTS.mono, 800)
      g.fillStyle = INK.indigo
      fit(g, 'links 0 · still open', 420, 230, W - 450, 44, FONTS.serif, 700)
    })
    box(x - 0.8, GY + 1.2, z - 1.05, 1.0, 0.32, 0.5, INK.wood) // the lectern block
    box(x - 0.8, GY + 1.42, z - 1.05, 2.05, 0.68, 0.05, INK.woodDark, { ry: Math.PI, rx: -0.45 })
    sign(x - 0.8, GY + 1.74, z - 0.93, Math.PI, 1.9, 0.6, tuv, { glow: 0.65, rx: -0.45 })
    lantern(x - 2.2, GY + 3.7, z - 1.4, lanternUV('/proc', 'pid'), { r: 0.32, h: 0.75 })
  }

  // ---- the ring buffer: a block printer on the parapet, its scroll hung down the wall
  const scrollCanvas = document.createElement('canvas')
  scrollCanvas.width = 1024
  scrollCanvas.height = 2048
  const dmesg = [
    ['51839.902114', 'gabbyd[1312]: diary entry 88213'],
    ['51840.114027', 'logrotate: rename gabbyd.log'],
    ['51840.114391', 'logrotate: unlink gabbyd.log'],
    ['51840.426295', 'nvme0n1p2: write -28 ENOSPC'],
    ['51840.431007', 'gabbyd[1312]: fd 3 still open'],
    ['51840.502118', 'inode 1048602: links 0, in use'],
    ['51841.000042', 'sched: tick'],
    ['51841.208830', 'bash[2048]: openat /proc/1312/fd'],
    ['51841.209114', 'vfs: resolve / -> proc -> 1312'],
    ['51841.330001', 'signal: SIGHUP 2048 -> 1312'],
  ]
  {
    const g = scrollCanvas.getContext('2d')
    g.fillStyle = INK.paper
    g.fillRect(0, 0, 1024, 2048)
    const lh = 2048 / 10
    for (let i = 0; i < 10; i++) {
      const [ts, msg] = dmesg[i]
      const y = i * lh
      const hot = /-28|ENOSPC|links 0/.test(msg)
      if (hot) {
        g.fillStyle = 'rgba(212,68,43,0.12)'
        g.fillRect(0, y, 1024, lh)
      }
      g.fillStyle = hot ? INK.vermilion : INK.indigo
      g.font = `700 62px ${FONTS.mono}`
      g.textAlign = 'left'
      g.textBaseline = 'top'
      g.fillText(`[${ts}]`, 40, y + 22)
      g.fillStyle = hot ? INK.vermilion : INK.key
      fit(g, msg, 40, y + 104, 944, 64, FONTS.mono, 800)
      g.strokeStyle = 'rgba(38,54,94,0.35)'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(24, y + lh - 3)
      g.lineTo(1000, y + lh - 3)
      g.stroke()
    }
    // the paper's edges, inked
    g.fillStyle = INK.key
    g.fillRect(0, 0, 10, 2048)
    g.fillRect(1014, 0, 10, 2048)
  }
  const scrollTex = new THREE.CanvasTexture(scrollCanvas)
  scrollTex.colorSpace = THREE.SRGBColorSpace
  scrollTex.wrapS = scrollTex.wrapT = THREE.RepeatWrapping
  scrollTex.anisotropy = 8
  const scrollMat = blockMat({ map: scrollTex })
  {
    const x = -6.4
    // the printer: a low press on trestles straddling the parapet, a roller and a block
    const z = WALL.zt - 0.9
    box(x, GY, z, 2.8, 0.95, 1.4, INK.wood)
    box(x, GY + 0.95, z, 3.0, 0.14, 1.6, INK.woodDark)
    box(x - 0.6, GY + 1.09, z - 0.1, 1.1, 0.16, 0.8, INK.woodPale) // the carved block
    geo(placed(cylG(0.2, 0.2, 2.6, 10).rotateZ(Math.PI / 2), x + 1.3, GY + 1.3, z + 0.3), INK.woodDark)
    const shuv = A.draw(640, 480, (g, W, H) => {
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      g.strokeStyle = INK.key
      g.lineWidth = 6
      g.strokeRect(3, 3, W - 6, H - 6)
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      g.fillStyle = INK.indigo
      fit(g, '$ dmesg | tail', 28, 48, W - 56, 40, FONTS.mono, 700)
      g.fillStyle = INK.vermilion
      fit(g, '[51840.426295]', 28, 128, W - 56, 56, FONTS.mono, 800)
      fit(g, 'nvme0n1p2: write', 28, 196, W - 56, 54, FONTS.mono, 800)
      fit(g, 'failed -28 ENOSPC', 28, 258, W - 56, 54, FONTS.mono, 800)
      g.fillStyle = INK.indigo
      fit(g, '[51840.431007]', 28, 344, W - 56, 44, FONTS.mono, 700)
      g.fillStyle = INK.key
      fit(g, 'gabbyd[1312]: fd 3 open', 28, 410, W - 56, 46, FONTS.mono, 700)
    })
    // the fresh slip, standing up out of the roller and curling toward the street
    {
      const sg = new THREE.PlaneGeometry(1.2, 0.9, 1, 6)
      const sp = sg.attributes.position
      for (let i = 0; i < sp.count; i++) {
        const v = (sp.getY(i) + 0.45) / 0.9
        sp.setZ(i, -0.18 * v * v)
      }
      sg.computeVertexNormals()
      toRect(sg, shuv)
      geo(placed(sg, x + 0.5, GY + 1.9, z + 0.25, Math.PI, -0.12), '#ffffff', { bucket: 'atlas', ol: true, glow: 0.6 })
    }
    const ruv = boardUV(['ring buffer', 'dmesg'], 420, 170, { bg: INK.woodPale, sizes: [58, 46] })
    sign(x, GY + 0.5, z - 0.71, Math.PI, 2.0, 0.8, ruv, { glow: 0.4 })
    // the hanging scroll: its own mesh, the paper creeps down as the kernel prints
    const L = 11.2
    const sg = new THREE.PlaneGeometry(3.6, L, 1, 1)
    const uv = sg.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * 1.15)
    const ang = Math.atan2(6, 12)
    sg.rotateX(-ang)
    const yc = GY + 0.2 - (L / 2) * Math.cos(ang)
    sg.translate(x, yc, wallZ(yc) + 0.18)
    const sb = new Builder()
    sb.add('scroll', sg, '#ffffff', { ol: true, glow: 0.3 })
    root.add(sb.build({ scroll: scrollMat, ink: mats.ink }, 'scroll'))
    // the scroll rod at the bottom
    const yb = GY + 0.2 - L * Math.cos(ang)
    rod([x - 2.05, yb, wallZ(yb) + 0.3], [x + 2.05, yb, wallZ(yb) + 0.3], 0.12, INK.woodDark, { seg: 8 })
    // rod at the top
    rod([x - 2.05, GY + 0.35, WALL.zt + 0.2], [x + 2.05, GY + 0.35, WALL.zt + 0.2], 0.13, INK.woodDark, { seg: 8 })
    // and a board at the head of it, read from the yard
    const rbuv = boardUV(['ring buffer', 'dmesg'], 520, 200, { bg: INK.indigo, fg: INK.paper, border: INK.ochreLight, sizes: [76, 60] })
    box(x - 3.3, GY - 2.2, wallZ(GY - 2.2) + 0.1, 2.8, 1.1, 0.12, INK.ochre, { rx: -0.46 })
    sign(x - 3.3, GY - 2.2 + 0.49, wallZ(GY - 2.2) + 0.1 - 0.245 + 0.075, 0, 2.6, 0.98, rbuv, { glow: 0.55, rx: -0.46 })
  }

  // ================================================================ USER SPACE: the hillside town
  const houseLabel = (name, pid, opts = {}) => boardUV([name, pid], 520, 220, { sizes: [86, 62], ...opts })
  const norenUV = (text, { bg = INK.indigo, fg = INK.paper } = {}) =>
    A.draw(512, 256, (g, W, H) => {
      g.fillStyle = bg
      g.fillRect(0, 0, W, H)
      // the split curtain: three panels
      g.fillStyle = 'rgba(0,0,0,0.25)'
      for (const k of [1, 2]) g.fillRect((W * k) / 3 - 3, H * 0.38, 6, H)
      g.fillStyle = fg
      g.beginPath()
      g.arc(W / 2, H * 0.4, H * 0.27, 0, TAU)
      g.lineWidth = 8
      g.strokeStyle = fg
      g.stroke()
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, text, W / 2, H * 0.41, H * 0.42, 80, FONTS.serif, 800)
    })

  // a town house (machiya): front facing +z at zf; ground at y0
  const house = (x, y0, zf, w, d, o = {}) => {
    const floors = o.floors ?? 1
    const wall = o.wall ?? INK.plaster
    const wood = o.wood ?? INK.wood
    const H1 = 3.3
    const H = floors === 2 ? 6.4 : 4.3
    const zc = zf - d / 2
    // stone footing, then the body
    box(x, y0, zc, w + 0.3, 0.35, d + 0.3, INK.stoneDark, { ol: false })
    box(x, y0 + 0.35, zc, w, H - 0.35, d, wall, { faces: [wall, wall, wall, wall, wood, wall] })
    // ground floor front: dark timber with a lattice, a doorway with a curtain
    box(x, y0 + 0.35, zf + 0.02, w - 0.2, H1 - 0.35, 0.08, INK.woodDark, { ol: false })
    for (let k = -w / 2 + 0.5; k < w / 2 - 0.3; k += 0.24) box(x + k, y0 + 0.5, zf + 0.12, 0.07, H1 - 0.7, 0.07, wood, { ol: false })
    box(x, y0 + H1 - 0.35, zf + 0.12, w - 0.3, 0.12, 0.12, wood, { ol: false })
    const dx = o.doorX ?? -w / 4
    box(x + dx, y0 + 0.35, zf + 0.16, 1.7, 2.35, 0.05, '#2a2420', { ol: false }) // the dark doorway
    if (o.noren) sign(x + dx, y0 + 2.0, zf + 0.25, 0, 1.75, 0.85, o.noren, { glow: 0.25, ol: false })
    // posts at the corners
    for (const s of [-1, 1]) box(x + s * (w / 2 - 0.12), y0 + 0.35, zf - 0.1, 0.26, H - 0.35, 0.26, INK.woodDark, { ol: false })
    // pent roof over the ground floor
    if (floors === 2) pent(x, y0 + H1 + 0.45, zf, w + 0.6, 1.3, 0.55, 0, o.tile ?? INK.tile)
    if (floors === 2) {
      // upper floor: plaster with slatted mushiko windows
      const nw = Math.max(1, Math.floor(w / 3.4))
      for (let i = 0; i < nw; i++) {
        const wx = x - w / 2 + (i + 0.5) * (w / nw)
        const lit = o.lit && i === (o.litIndex ?? 0)
        box(wx, y0 + H1 + 1.05, zf + 0.02, 1.9, 0.95, 0.06, lit ? INK.lampDeep : INK.woodDark, { ol: false })
        if (lit) geo(placed(boxG(1.8, 0.85, 0.02), wx, y0 + H1 + 1.1, zf + 0.06), INK.lamp, { ol: false, glow: 1 })
        for (let k = -0.8; k <= 0.81; k += 0.2) box(wx + k, y0 + H1 + 1.05, zf + 0.1, 0.06, 0.95, 0.06, INK.plaster, { ol: false })
      }
    }
    // the roof, ridge along x
    roof(x, y0 + H, zc, w, d, o.rise ?? 2.0, { tile: o.tile ?? INK.tile })
    // signboard over the door, on the pent roof
    if (o.label) {
      const sx = x + (o.signX ?? (floors === 2 ? -w / 4 - 0.2 : 0))
      const sw = o.signW ?? 3.4
      const sy = floors === 2 ? y0 + H1 + 0.62 : y0 + 2.8
      const sz = floors === 2 ? zf + 0.55 : zf + 0.2
      const sh = floors === 2 ? 1.45 : 1.25
      box(sx, sy, sz, sw, sh, 0.14, INK.woodDark)
      sign(sx, sy + sh / 2, sz + 0.08, 0, sw - 0.2, sh - 0.15, o.label, { glow: 0.45 })
    }
    if (o.lantern) lantern(x + dx + 1.25, y0 + 2.75, zf + 0.6, o.lantern, { r: 0.34, h: 0.8 })
    if (o.roofSign) {
      // a tall signboard standing on the ridge, read from the street and from below the wall
      const ry0 = y0 + H + (o.rise ?? 2.0) + 0.4
      for (const s2 of [-1, 1]) box(x + s2 * 1.6, ry0 - 0.6, zc + 0.1, 0.16, 1.2, 0.16, INK.woodDark, { ol: false })
      box(x, ry0 + 0.2, zc + 0.1, 4.4, 1.6, 0.16, INK.woodDark)
      sign(x, ry0 + 1.0, zc + 0.2, 0, 4.2, 1.45, o.roofSign, { glow: 0.5 })
      sign(x, ry0 + 1.0, zc, Math.PI, 4.2, 1.45, o.roofSign, { glow: 0.5 })
    }
  }

  // ---- the street front (houses face the parapet, +z)
  const ZF = -37.6
  house(-62, GY, ZF, 10, 8, { floors: 1, label: houseLabel('sshd', '902'), noren: norenUV('902'), wall: INK.ochreLight })
  house(-47, GY, ZF, 10, 8, { floors: 2, label: houseLabel('cron', '611'), noren: norenUV('611', { bg: INK.greenDeep }), lit: true })
  // gabbyd's place: the chatty diarist, two storeys, lanterns, the diary hung out to dry
  house(-15, GY, ZF, 13, 9, {
    floors: 2,
    wall: INK.paperWarm,
    noren: norenUV('1312', { bg: INK.ochreDeep }),
    lit: true,
    litIndex: 1,
    lantern: lanternUV('1312', 'gabbyd'),
    label: houseLabel('gabbyd', '1312', { bg: INK.ochreLight }),
    signW: 4.4,
    doorX: -3.2,
    rise: 2.4,
  })
  {
    // diary pages pegged on a line under the eave: the daemon cannot stop writing
    const z = ZF + 1.15
    const y = GY + 3.05
    rod([-14.6, y, z], [-9.0, y, z], 0.025, INK.key, { ol: false, seg: 4 })
    for (let i = 0; i < 5; i++) {
      const px = -14 + i * 1.15
      const duv = A.draw(96, 128, (g, W, H) => {
        g.fillStyle = INK.paper
        g.fillRect(0, 0, W, H)
        g.strokeStyle = INK.indigo
        g.lineWidth = 3
        for (let l = 0; l < 6; l++) {
          g.beginPath()
          g.moveTo(10, 22 + l * 18)
          g.lineTo(W - 10 - hash(i * 7 + l) * 30, 22 + l * 18)
          g.stroke()
        }
      })
      sign(px, y - 0.45, z + 0.02, (hash(i) - 0.5) * 0.3, 0.6, 0.8, duv, { glow: 0.3, ol: false })
    }
  }
  // Dee's office: bash, PID 2048, a modest place with a lamp in the window
  house(5, GY, ZF, 10, 8, {
    floors: 2,
    wall: INK.indigoWash,
    noren: norenUV('2048'),
    lit: true,
    lantern: lanternUV('2048', 'bash'),
    label: houseLabel('bash', '2048', { bg: INK.paper }),
    doorX: -2.2,
  })
  house(21, GY, ZF, 10, 8, { floors: 1, label: houseLabel('cupsd', '845'), noren: norenUV('845', { bg: INK.greenDeep }), wall: INK.plaster })
  house(36, GY, ZF, 11, 8, { floors: 2, label: houseLabel('udevd', '388'), noren: norenUV('388'), wall: INK.ochreLight, lit: true, litIndex: 2 })
  house(52, GY, ZF, 10, 8, { floors: 1, label: houseLabel('getty', '733'), noren: norenUV('733', { bg: INK.greenDeep }) })
  house(-31, GY, ZF, 7.5, 8, { floors: 1, wall: INK.indigoWash, label: houseLabel('dbus', '512'), signW: 3, noren: norenUV('512'), doorX: 0 })
  house(67, GY, ZF, 10, 8, { floors: 2, wall: INK.plaster })
  house(-78, GY, ZF, 12, 8, { floors: 2, wall: INK.paperWarm })
  // terrace two and three: roofs climbing the hill
  for (let i = 0; i < 12; i++) {
    const x = -88 + i * 15.5 + hash(i * 3) * 3
    house(x, GY + 5, -51.8, 9 + hash(i) * 4, 8, { floors: hash(i + 9) > 0.5 ? 2 : 1, wall: [INK.plaster, INK.ochreLight, INK.paperWarm, INK.indigoWash][i % 4], tile: i % 3 ? INK.tile : INK.tileDark })
  }
  for (let i = 0; i < 10; i++) {
    const x = -80 + i * 17.5 + hash(i * 5) * 4
    if (Math.abs(x + 8) < 12) continue
    house(x, GY + 10, -67, 10 + hash(i + 2) * 4, 8, { floors: hash(i + 4) > 0.4 ? 2 : 1, wall: [INK.ochreLight, INK.plaster, INK.paperWarm][i % 3] })
  }
  // init, PID 1: the great house at the top of the town, a hip roof and a gate
  {
    const x = -8, zf = -67
    box(x, GY + 10, zf - 6, 20, 0.6, 13, INK.stoneDark, { ol: false })
    box(x, GY + 10.6, zf - 6, 18, 4.6, 11, INK.plaster, { faces: [INK.plaster, INK.plaster, INK.plaster, INK.plaster, INK.woodDark, INK.plaster] })
    geo(placed(hipRoof(18, 11, 4.2, { over: 1.4, lift: 0.8 }), x, GY + 15.2, zf - 6), INK.tile)
    const iuv = houseLabel('init', '1', { bg: INK.paper })
    box(x, GY + 13.2, zf + 0.15, 4, 1.6, 0.15, INK.woodDark)
    sign(x, GY + 14.0, zf + 0.25, 0, 3.8, 1.45, iuv, { glow: 0.45 })
    lantern(x - 3.2, GY + 13.3, zf + 0.7, lanternUV('1', 'init'), { r: 0.4, h: 0.9 })
    lantern(x + 3.2, GY + 13.3, zf + 0.7, lanternUV('1', 'init'), { r: 0.4, h: 0.9 })
  }
  // pines on the hill and among the houses
  for (let i = 0; i < 34; i++) {
    const x = -130 + hash(i * 7.1) * 260
    const zz = -86 - hash(i * 3.7) * 30
    const k = (-zz - 80) / 90
    pine(x, GY + 9.5 + Math.max(0, k) * 34 * 0.9 - 1, zz, i + 40, 1.2 + hash(i) * 0.6)
  }
  for (const [x, zz, y] of [[-71, -46, GY], [27, -46, GY], [60, -60, GY + 5], [-24, -61, GY + 5], [14, -76, GY + 10]]) pine(x, y, zz, x * 3 + zz, 1.0)

  // ---- street furniture: lantern posts (each with a syscall name), a bench, the signpost, the notice board
  const streetLamps = [
    [-56, '39', 'getpid'],
    [-38, '0', 'read'],
    [-28, '3', 'close'],
    [-11, '2', 'open'],
    [19.5, '9', 'mmap'],
    [27, '57', 'fork'],
    [44, '59', 'execve'],
    [60, '61', 'wait4'],
  ]
  for (const [x, a, b] of streetLamps) {
    const z = -29.4
    box(x, GY, z, 0.24, 3.4, 0.24, INK.woodDark)
    box(x, GY + 3.25, z - 0.4, 0.16, 0.16, 1.1, INK.woodDark, { ol: false })
    lantern(x, GY + 3.2, z - 0.85, lanternUV(a, b), { r: 0.36, h: 0.85, ry: Math.PI })
  }
  // bench under gabbyd's eave... on the street, Dee's side
  {
    const x = 12, z = -30.2
    box(x, GY, z, 2.6, 0.45, 0.6, INK.woodDark, { ol: false })
    box(x, GY + 0.45, z, 2.8, 0.12, 0.7, INK.woodPale)
  }
  // the signpost at the crossing
  {
    const x = -30.5, z = -31
    box(x, GY, z, 0.22, 3.2, 0.22, INK.woodDark)
    const s1 = boardUV(['user space'], 520, 120, { bg: INK.paper, sizes: [78] })
    const s2 = boardUV(['kernel  (syscalls only)'], 620, 120, { bg: INK.paper, sizes: [64] })
    box(x + 0.9, GY + 2.6, z, 2.1, 0.5, 0.08, INK.wood, { ry: 0 })
    sign(x + 0.9, GY + 2.85, z + 0.05, 0, 2.0, 0.46, s1, { glow: 0.4 })
    sign(x + 0.9, GY + 2.85, z - 0.05, Math.PI, 2.0, 0.46, s1, { glow: 0.4 })
    box(x, GY + 1.95, z + 0.9, 0.08, 0.5, 2.3, INK.wood)
    sign(x + 0.05, GY + 2.2, z + 0.9, Math.PI / 2, 2.2, 0.46, s2, { glow: 0.4 })
    sign(x - 0.05, GY + 2.2, z + 0.9, -Math.PI / 2, 2.2, 0.46, s2, { glow: 0.4 })
  }
  // the public notice board (df): the disk is full and no one can see why.
  // It stands at the kiosk's shoulder, turned to whoever comes down the street.
  {
    const cx = 2.6, cz = -29.7, ry = -2.24
    const cs = Math.cos(ry), sn = Math.sin(ry)
    const at = (lx, lz) => [cx + lx * cs + lz * sn, cz - lx * sn + lz * cs]
    for (const s2 of [-1, 1]) {
      const [px, pz] = at(s2 * 0.95, 0)
      box(px, GY, pz, 0.16, 2.5, 0.16, INK.woodDark, { ry })
    }
    {
      const [px, pz] = at(0, -0.02)
      box(px, GY + 0.95, pz, 2.1, 1.4, 0.1, INK.wood, { ry })
    }
    const nuv = A.draw(640, 420, (g, W, H) => {
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      g.fillStyle = INK.key
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      fit(g, 'NOTICE   $ df -h /', 28, 46, W - 56, 46, FONTS.serif, 800)
      g.fillRect(28, 80, W - 56, 4)
      g.font = `700 36px ${FONTS.mono}`
      g.fillText('Size Used Avail', 28, 130)
      g.font = `800 54px ${FONTS.mono}`
      g.fillText('31G  31G   0', 28, 192)
      g.fillStyle = INK.vermilion
      g.fillRect(392, 230, 220, 86)
      g.fillStyle = INK.paper
      g.font = `800 70px ${FONTS.mono}`
      g.fillText('100%', 408, 275)
      g.fillStyle = INK.key
      g.font = `700 34px ${FONTS.mono}`
      g.fillText('$ du -sh /', 28, 254)
      g.fillText('  -> 2.3G ?', 28, 296)
      g.fillStyle = INK.indigo
      fit(g, 'Where did the other 28G go?', 28, 370, W - 56, 44, FONTS.serif, 700)
      g.strokeStyle = INK.key
      g.lineWidth = 7
      g.strokeRect(6, 6, W - 12, H - 12)
    })
    {
      const [px, pz] = at(0, 0.06)
      sign(px, GY + 1.65, pz, ry, 1.95, 1.28, nuv, { glow: 0.55 })
      const [bx, bz] = at(0, -0.1)
      sign(bx, GY + 1.65, bz, ry + Math.PI, 1.95, 1.28, nuv, { glow: 0.55 })
    }
    roof(cx, GY + 2.45, cz, 2.3, 0.5, 0.3, { over: 0.2, lift: 0.08, ry })
    // a paste pot and brush at its foot
    {
      const [px, pz] = at(0.6, 0.45)
      geo(placed(cylG(0.16, 0.13, 0.22, 10), px, GY, pz), INK.indigoMid)
    }
  }
  // the fd-3 rope: from gabbyd's lit window, over the street, over the parapet, down to the storehouse
  const inoX = -12, inoZ = -8 // the deleted storehouse (back row of the yard)
  {
    const win = [-15, GY + 4.6, ZF + 0.15]
    const post = [-13, GY + 4.4, WALL.zt + 0.6]
    box(post[0], GY + 2.1, post[2], 0.24, 2.6, 0.24, INK.woodDark)
    box(post[0], GY + 4.4, post[2], 0.6, 0.12, 0.12, INK.woodDark, { ol: false })
    const crest = [inoX, KY + 8.0, inoZ + 2.4]
    const p1 = catenary(win, post, 0.9, 8)
    const p2 = catenary(post, crest, 1.4, 10)
    geo(ropeG([...p1, ...p2.slice(1)], 0.085, 140), INK.vermilion, { ol: true })
    // the fd tag at the window end
    const fuv = boardUV(['fd 3'], 240, 120, { bg: INK.vermilion, fg: INK.paper, border: INK.paper, sizes: [78] })
    const tx = win[0] + 0.35, ty = win[1] - 0.1, tz = win[2] + 0.5
    sign(tx, ty - 0.35, tz, 0.1, 0.9, 0.45, fuv, { glow: 0.5 })
    sign(tx, ty - 0.35, tz - 0.01, Math.PI + 0.1, 0.9, 0.45, fuv, { glow: 0.5 })
    rod([tx, ty, tz], [tx, ty - 0.12, tz], 0.012, INK.key, { ol: false, seg: 3 })
    // an ordinary fd for contrast: cron's rope (fd 1) in ochre to a living storehouse
    const cwin = [-47, GY + 4.4, ZF + 0.2]
    const cpost = [-40, GY + 4.4, WALL.zt + 0.6]
    box(cpost[0], GY + 2.1, cpost[2], 0.24, 2.6, 0.24, INK.woodDark)
    const q1 = catenary(cwin, cpost, 0.8, 8)
    const q2 = catenary(cpost, [-20, KY + 7.6, -5.6], 2.2, 10)
    geo(ropeG([...q1, ...q2.slice(1)], 0.06, 120), INK.ochre, { ol: true })
  }

  // ================================================================ KERNEL: the fortified compound
  // the VFS hall: a podium, a hip-and-gable roof, the great board "VFS"
  {
    const x = -50, z = -7
    box(x, KY, z, 26, 1.2, 15, INK.stone, { faces: [INK.stoneDark, INK.stoneDark, '#c9bfa6', INK.stoneDark, INK.stoneDark, INK.stoneDark] })
    // steps
    for (let k = 0; k < 4; k++) box(x, KY, z + 7.5 + 0.4 + k * 0.4, 6, 1.2 - k * 0.3, 0.8, '#c9bfa6', { ol: k === 0 })
    box(x, KY + 1.2, z, 20, 6.2, 10, INK.plaster, { faces: [INK.plaster, INK.plaster, INK.plaster, INK.plaster, INK.woodDark, INK.plaster] })
    // the colonnade in front
    for (let k = 0; k < 8; k++) box(x - 10.5 + k * 3, KY + 1.2, z + 6, 0.55, 6.2, 0.55, INK.woodDark)
    box(x, KY + 7.1, z + 6, 22, 0.6, 0.7, INK.woodDark)
    // latticed doors between the columns
    for (let k = 0; k < 7; k++) {
      const dx = x - 9 + k * 3
      box(dx, KY + 1.2, z + 5.06, 2.4, 5.2, 0.08, INK.wood, { ol: false })
      for (let j = 0; j < 5; j++) box(dx - 0.96 + j * 0.48, KY + 1.3, z + 5.14, 0.06, 5.0, 0.06, INK.ochreLight, { ol: false })
      for (let j = 0; j < 8; j++) box(dx, KY + 1.5 + j * 0.62, z + 5.14, 2.3, 0.05, 0.06, INK.ochreLight, { ol: false })
    }
    // two-tier roof
    geo(placed(hipRoof(23, 14, 4.2, { over: 1.8, lift: 1.1 }), x, KY + 7.7, z + 0.5), INK.tile)
    box(x, KY + 7.4, z + 0.5, 23.5, 0.5, 14.5, INK.woodDark, { ol: false })
    box(x, KY + 11.4, z + 0.5, 12, 2.0, 5, INK.plaster)
    geo(placed(hipRoof(13, 6.5, 3.0, { over: 1.4, lift: 0.8 }), x, KY + 13.2, z + 0.5), INK.tile)
    const vuv = boardUV(['VFS', 'paths resolve here'], 520, 300, { bg: INK.indigo, fg: INK.paper, border: INK.ochreLight, sizes: [150, 44] })
    box(x, KY + 11.65, z + 3.05, 3.6, 2.2, 0.16, INK.ochre)
    sign(x, KY + 12.75, z + 3.15, 0, 3.3, 1.95, vuv, { glow: 0.5 })
    // and the great board hung on the colonnade beam, read from the garden
    const vbig = boardUV(['VFS', 'every path resolves here'], 800, 480, { bg: INK.indigo, fg: INK.paper, border: INK.ochreLight, sizes: [250, 62] })
    box(x, KY + 4.2, z + 6.45, 5.3, 3.3, 0.18, INK.ochre)
    sign(x, KY + 5.85, z + 6.56, 0, 5.0, 3.0, vbig, { glow: 0.6 })
    lantern(x - 6.5, KY + 6.9, z + 6.7, lanternUV('VFS', 'lookup'), { r: 0.5, h: 1.15 })
    lantern(x + 6.5, KY + 6.9, z + 6.7, lanternUV('VFS', 'lookup'), { r: 0.5, h: 1.15 })
  }
  // the raked root garden: "/" at the root stone, the directory tree raked into the gravel
  {
    const x0 = -66, x1 = -32, z0 = 4, z1 = 21
    const W = x1 - x0, D = z1 - z0
    const guv = A.draw(1100, 560, (g, Wp, Hp) => {
      g.fillStyle = INK.gravel
      g.fillRect(0, 0, Wp, Hp)
      // raked background: parallel lines
      g.strokeStyle = 'rgba(120,105,80,0.45)'
      g.lineWidth = 2.5
      for (let y = 8; y < Hp; y += 13) {
        g.beginPath()
        g.moveTo(0, y)
        g.lineTo(Wp, y)
        g.stroke()
      }
      // the tree: branches as wide raked bands with ink edges
      const rx = Wp * 0.5, ry = Hp * 0.18 // root at the top (toward the hall)
      const tree = [
        ['etc', 0.12, 0.55],
        ['home', 0.3, 0.8],
        ['proc', 0.5, 0.88],
        ['var', 0.7, 0.75],
        ['dev', 0.88, 0.55],
      ]
      const branch = (ax, ay, bx, by, wdt) => {
        g.lineCap = 'round'
        g.strokeStyle = INK.key
        g.lineWidth = wdt + 8
        g.beginPath()
        g.moveTo(ax, ay)
        g.quadraticCurveTo(ax, (ay + by) / 2, bx, by)
        g.stroke()
        g.strokeStyle = '#ece4cf'
        g.lineWidth = wdt
        g.stroke()
        g.strokeStyle = 'rgba(120,105,80,0.5)'
        g.lineWidth = 2
        for (const o of [-wdt * 0.25, 0, wdt * 0.25]) {
          g.beginPath()
          g.moveTo(ax + o, ay)
          g.quadraticCurveTo(ax + o, (ay + by) / 2, bx + o, by)
          g.stroke()
        }
      }
      for (const [, fx, fy] of tree) branch(rx, ry, Wp * fx, Hp * fy, 34)
      // var -> log, proc -> 1312
      branch(Wp * 0.7, Hp * 0.75, Wp * 0.8, Hp * 0.95, 22)
      branch(Wp * 0.5, Hp * 0.88, Wp * 0.42, Hp * 1.02, 22)
      g.fillStyle = INK.key
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (const [n, fx, fy] of tree) {
        g.fillStyle = INK.paper
        g.fillRect(Wp * fx - 52, Hp * fy - 4, 104, 46)
        g.strokeStyle = INK.key
        g.lineWidth = 3
        g.strokeRect(Wp * fx - 52, Hp * fy - 4, 104, 46)
        g.fillStyle = INK.key
        fit(g, n, Wp * fx, Hp * fy + 19, 92, 36, FONTS.serif, 800)
      }
    })
    const g = new THREE.PlaneGeometry(W, D)
    toRect(g, guv)
    g.rotateX(-Math.PI / 2)
    g.translate((x0 + x1) / 2, KY + 0.04, (z0 + z1) / 2)
    geo(g, '#ffffff', { bucket: 'atlas', ol: false, glow: 0.2 })
    // kerb of the garden
    box((x0 + x1) / 2, KY, z0 - 0.2, W + 0.4, 0.3, 0.4, INK.stoneDark, { ol: false })
    box((x0 + x1) / 2, KY, z1 + 0.2, W + 0.4, 0.3, 0.4, INK.stoneDark, { ol: false })
    box(x0 - 0.2, KY, (z0 + z1) / 2, 0.4, 0.3, D + 0.8, INK.stoneDark, { ol: false })
    box(x1 + 0.2, KY, (z0 + z1) / 2, 0.4, 0.3, D + 0.8, INK.stoneDark, { ol: false })
    // the root stone with "/" cut into it
    const rx = (x0 + x1) / 2, rz = z0 + D * 0.18
    const st = new THREE.DodecahedronGeometry(1.6, 0)
    st.scale(1.1, 1.3, 0.8)
    geo(placed(st, rx, KY + 1.2, rz), INK.stone)
    const suv = A.draw(256, 256, (g2, W2, H2) => {
      g2.fillStyle = INK.stoneDark
      g2.fillRect(0, 0, W2, H2)
      g2.fillStyle = INK.stone
      g2.fillRect(8, 8, W2 - 16, H2 - 16)
      g2.lineCap = 'round'
      g2.strokeStyle = INK.key
      g2.lineWidth = 40
      g2.beginPath()
      g2.moveTo(W2 * 0.7, H2 * 0.1)
      g2.lineTo(W2 * 0.3, H2 * 0.9)
      g2.stroke()
      g2.strokeStyle = INK.paper
      g2.lineWidth = 8
      g2.beginPath()
      g2.moveTo(W2 * 0.7 + 8, H2 * 0.1 + 6)
      g2.lineTo(W2 * 0.3 + 8, H2 * 0.9 + 6)
      g2.stroke()
      g2.fillStyle = INK.key
      g2.textAlign = 'center'
      g2.textBaseline = 'middle'
      g2.font = `700 22px ${FONTS.serif}`
      g2.fillText('root', W2 * 0.78, H2 * 0.88)
    })
    // and the standing root stone beside it, the slash cut deep and inked, turned to the gate
    {
      const sx = rx + 3.4, sz = rz + 0.6, ry = 0.9
      const sl = new THREE.BoxGeometry(2.6, 3.2, 0.7, 1, 1, 1).toNonIndexed()
      const sp = sl.attributes.position
      for (let i = 0; i < sp.count; i++) {
        const yy = sp.getY(i)
        if (yy > 0) sp.setX(i, sp.getX(i) * 0.86 + (sp.getX(i) > 0 ? -0.05 : 0.12))
      }
      sl.translate(0, 1.6, 0)
      sl.computeVertexNormals()
      geo(placed(sl, sx, KY, sz, ry), INK.stoneDark)
      sign(sx + Math.sin(ry) * 0.37, KY + 1.65, sz + Math.cos(ry) * 0.37, ry, 2.2, 2.6, suv, { glow: 0.5 })
    }
    // the other small stones at the branch ends
    for (const [fx, fy] of [[0.12, 0.55], [0.88, 0.55]]) {
      const s2 = new THREE.DodecahedronGeometry(0.7, 0)
      s2.scale(1.2, 0.8, 1)
      geo(placed(s2, x0 + W * fx, KY + 0.4, z0 + D * fy - 1.6), INK.stoneDark)
    }
  }
  // ---- the Inode Yard: storehouses (kura), gable crest = inode number, door tag = links
  const kuraList = [
    { x: -20, z: -8, ino: '393217', links: 1, name: 'cron.log' },
    { x: inoX, z: inoZ, ino: '1048602', links: 0, name: 'gabbyd.log', deleted: true },
    { x: -28, z: -8, ino: '262147', links: 2, name: 'passwd' },
    { x: 32, z: 6, ino: '131075', links: 1, name: 'hosts' },
    { x: 23, z: -8, ino: '524301', links: 1, name: 'syslog' },
    { x: 24, z: 6, ino: '655362', links: 1, name: 'motd' },
    { x: 32, z: -8, ino: '786434', links: 1, name: 'fstab' },
    { x: 8, z: 6, ino: '1048577', links: 1, name: 'gabbyd.log' },
    { x: 16, z: 6, ino: '458753', links: 1, name: 'issue' },
  ]
  // the key block alone: what a storehouse looks like when its colour blocks are cut away
  const ghostUV = A.draw(256, 128, (g, W, H) => {
    g.fillStyle = INK.paper
    g.fillRect(0, 0, W, H)
    g.strokeStyle = INK.key
    g.lineWidth = 3
    const s = 32
    for (let k = -H; k < W + H; k += s) {
      g.beginPath()
      g.moveTo(k, 0)
      g.lineTo(k + H, H)
      g.stroke()
      g.beginPath()
      g.moveTo(k, H)
      g.lineTo(k + H, 0)
      g.stroke()
    }
    g.lineWidth = 7
    g.strokeRect(2, 2, W - 4, H - 4)
  })
  const ghostWallUV = A.draw(256, 128, (g, W, H) => {
    g.fillStyle = INK.paper
    g.fillRect(0, 0, W, H)
    g.strokeStyle = INK.key
    g.lineWidth = 5
    g.beginPath()
    for (const x of [W * 0.33, W * 0.66]) {
      g.moveTo(x, 0)
      g.lineTo(x, H)
    }
    g.moveTo(0, H * 0.18)
    g.lineTo(W, H * 0.18)
    g.stroke()
    g.lineWidth = 4
    g.strokeRect(W * 0.42, H * 0.36, W * 0.16, H * 0.24)
    g.beginPath()
    g.moveTo(W * 0.5, H * 0.36)
    g.lineTo(W * 0.5, H * 0.6)
    g.stroke()
  })
  const namakoUV = A.draw(256, 128, (g, W, H) => {
    g.fillStyle = INK.indigo
    g.fillRect(0, 0, W, H)
    g.strokeStyle = INK.plaster
    g.lineWidth = 6
    const s = 32
    for (let k = -H; k < W + H; k += s) {
      g.beginPath()
      g.moveTo(k, 0)
      g.lineTo(k + H, H)
      g.stroke()
      g.beginPath()
      g.moveTo(k, H)
      g.lineTo(k + H, 0)
      g.stroke()
    }
  })
  // The deleted storehouse is printed with the key block only: its colour
  // blocks have been cut away (unlinked) but its outline still stands, held up
  // by the rope. Bare paper, a heavier key line, and a vermilion roof.
  const DB = new Builder()
  const delInk = inkMat()
  delInk.uniforms.uOl.value = 1.8
  for (const K of kuraList) {
    const { x, z } = K
    const w = 4.6, d = 6, h = 4.8
    const del = !!K.deleted
    const B0 = B
    if (del) B = DB
    const zf = z + d / 2
    const pg = del ? 1 : 0 // paper: no shade overprint
    const plaster = del ? INK.paper : INK.plaster
    box(x, KY, z, w + 0.4, 0.5, d + 0.4, del ? INK.paper : INK.stoneDark, { ol: del, glow: pg })
    box(x, KY + 0.5, z, w, h, d, plaster, { glow: pg })
    // namako skirt on front and sides (a printed tile lattice); the deleted one has none
    if (!del) {
      sign(x, KY + 1.4, zf + 0.02, 0, w, 1.8, namakoUV, { glow: 0.2 })
      sign(x - w / 2 - 0.02, KY + 1.4, z, -Math.PI / 2, d, 1.8, namakoUV, { glow: 0.2 })
      sign(x + w / 2 + 0.02, KY + 1.4, z, Math.PI / 2, d, 1.8, namakoUV, { glow: 0.2 })
    } else {
      // the skirt, the posts and the beam survive only as key lines
      sign(x, KY + 1.4, zf + 0.02, 0, w, 1.8, ghostUV, { glow: 1 })
      sign(x - w / 2 - 0.02, KY + 1.4, z, -Math.PI / 2, d, 1.8, ghostUV, { glow: 1 })
      sign(x + w / 2 + 0.02, KY + 1.4, z, Math.PI / 2, d, 1.8, ghostUV, { glow: 1 })
      for (const s2 of [-1, 1]) {
        sign(x + s2 * (w / 2 + 0.02), KY + 3.9, z, s2 * Math.PI / 2, d, 3.0, ghostWallUV, { glow: 1 })
      }
    }
    // gable triangle front and back
    const tri = new THREE.Shape()
    tri.moveTo(-w / 2, 0)
    tri.lineTo(w / 2, 0)
    tri.lineTo(0, 2.2)
    tri.closePath()
    const tg = new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false })
    tg.translate(0, 0, -d / 2)
    geo(placed(tg, x, KY + 0.5 + h, z), plaster, { glow: pg })
    // heavy roof, ridge along z (vermilion on the deleted one)
    if (del) roof(x, KY + 0.5 + h, z, d, w, 2.2, { ry: Math.PI / 2, over: 0.6, lift: 0.15, tile: INK.vermilionDeep, ribTint: INK.vermilion, ridge: INK.vermilionDeep })
    else roof(x, KY + 0.5 + h, z, d, w, 2.2, { ry: Math.PI / 2, over: 0.6, lift: 0.15, tile: INK.tileDark })
    // the crest: inode number in a ring
    const cuv = A.draw(256, 256, (g, W, H) => {
      g.fillStyle = del ? INK.vermilion : INK.plaster
      g.beginPath()
      g.arc(W / 2, H / 2, W / 2 - 6, 0, TAU)
      g.fill()
      g.lineWidth = 12
      g.strokeStyle = del ? INK.paper : INK.key
      g.stroke()
      g.fillStyle = del ? INK.paper : INK.key
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 34px ${FONTS.serif}`
      g.fillText('ino', W / 2, H * 0.3)
      fit(g, K.ino, W / 2, H * 0.55, W * 0.78, 64, FONTS.serif, 800)
    })
    geo(placed(toRect(new THREE.CircleGeometry(0.85, 24), cuv), x, KY + 0.5 + h + 0.85, zf + 0.04), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.45 })
    // the door: heavy, with a tag board for the links count
    box(x, KY + 0.5, zf + 0.06, 2.0, 2.6, 0.22, del ? INK.paper : INK.woodDark, { glow: pg })
    box(x, KY + 3.1, zf + 0.3, 2.8, 0.18, 0.7, del ? INK.vermilionDeep : INK.tileDark, { ol: del })
    const tuv = boardUV([K.name, `links ${K.links}`], 360, 200, del ? { bg: INK.vermilion, fg: INK.paper, border: INK.paper, sizes: [54, 60] } : { bg: INK.woodPale, sizes: [50, 56] })
    sign(x + 1.65, KY + 2.4, zf + 0.12, 0, 1.1, 0.62, tuv, { glow: 0.5 })
    if (del) {
      // paper seals crossed over the door: deleted, but held open, so it stands
      const suv = boardUV(['DELETED'], 420, 80, { bg: INK.paper, fg: INK.vermilion, border: INK.vermilion, sizes: [56], grain: false })
      geo(placed(quadG(2.7, 0.42, suv), x, KY + 1.8, zf + 0.2, 0, 0, 0.62), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.5 })
      geo(placed(quadG(2.7, 0.42, suv), x, KY + 1.8, zf + 0.21, 0, 0, -0.62), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.5 })
      const huv = boardUV(['held open by', 'gabbyd 1312 fd 3'], 520, 180, { bg: INK.paper, fg: INK.vermilionDeep, border: INK.vermilion, sizes: [48, 52], grain: false })
      const hx = x + 3.4, hz = zf + 1.6
      box(hx, KY, hz, 0.16, 2.3, 0.16, INK.woodDark)
      box(hx, KY + 2.0, hz, 1.9, 0.68, 0.1, INK.wood, { ry: 0.5 })
      sign(hx + 0.03, KY + 2.34, hz + 0.06, 0.5, 1.8, 0.62, huv, { glow: 0.5 })
    }
    B = B0
  }
  root.add(DB.build({ ...mats, ink: delInk }, 'deleted'))
  // the yard's sign and its fence
  {
    const yuv = boardUV(['Inode Yard'], 560, 140, { bg: INK.paper, sizes: [92] })
    box(28.5, KY, 12.5, 0.24, 3.4, 0.24, INK.woodDark)
    box(28.5, KY + 2.4, 12.6, 3.2, 0.8, 0.1, INK.wood)
    sign(28.5, KY + 2.8, 12.66, 0, 3.0, 0.72, yuv, { glow: 0.5 })
    lantern(27, KY + 3.6, 12.7, lanternUV('inode', 'yard'), { r: 0.34, h: 0.78 })
  }
  // the scheduler's drum tower
  const hand = new THREE.Group()
  {
    const x = 44, z = -10, Hh = 13
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) rod([x + dx * 1.2, KY, z + dz * 1.2], [x + dx * 0.75, KY + Hh, z + dz * 0.75], 0.22, INK.woodDark, { seg: 6 })
    for (const y of [4, 8]) {
      const k = 1.2 - (y / Hh) * 0.45
      for (const [a, b] of [[[-2, -2], [2, -2]], [[2, -2], [2, 2]], [[2, 2], [-2, 2]], [[-2, 2], [-2, -2]]]) rod([x + a[0] * k, KY + y, z + a[1] * k], [x + b[0] * k, KY + y, z + b[1] * k], 0.12, INK.wood, { ol: false })
    }
    box(x, KY + Hh, z, 4.6, 0.3, 4.6, INK.wood)
    box(x, KY + Hh + 0.3, z, 3.4, 2.6, 3.4, INK.plaster, { faces: [INK.woodDark, INK.woodDark, INK.plaster, INK.plaster, INK.plaster, INK.woodDark] })
    geo(placed(hipRoof(3.4, 3.4, 1.9, { over: 1.1, lift: 0.5 }), x, KY + Hh + 2.9, z), INK.tile)
    // the drum
    const dr = new THREE.CylinderGeometry(0.95, 0.95, 1.2, 18)
    dr.rotateX(Math.PI / 2)
    geo(placed(dr, x, KY + Hh + 1.6, z + 1.95), INK.ochreDeep)
    // the dial: a round board on the front of the platform
    const duv = A.draw(384, 384, (g, W, H) => {
      g.fillStyle = INK.paper
      g.beginPath()
      g.arc(W / 2, H / 2, W / 2 - 4, 0, TAU)
      g.fill()
      g.lineWidth = 10
      g.strokeStyle = INK.key
      g.stroke()
      g.lineWidth = 6
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU
        g.beginPath()
        g.moveTo(W / 2 + Math.sin(a) * W * 0.36, H / 2 - Math.cos(a) * H * 0.36)
        g.lineTo(W / 2 + Math.sin(a) * W * 0.44, H / 2 - Math.cos(a) * H * 0.44)
        g.stroke()
      }
      g.fillStyle = INK.indigo
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'sched', W / 2, H * 0.66, W * 0.5, 48, FONTS.serif, 800)
      g.font = `700 30px ${FONTS.mono}`
      g.fillText('HZ 250', W / 2, H * 0.32)
    })
    const dg = new THREE.CircleGeometry(1.5, 28)
    toRect(dg, duv)
    // circle uv are 0..1 already in a square: toRect maps them
    geo(placed(dg, x, KY + Hh - 2.2, z + 1.85 * 0.75 * 1.2 + 0.5), '#ffffff', { bucket: 'atlas', ol: true, glow: 0.4 })
    const hb = new Builder()
    hb.add('solid', placed(boxG(0.12, 1.2, 0.05), 0, 0, 0), INK.key, { ol: false })
    const hm = hb.build(mats, 'hand')
    hand.add(hm)
    hand.position.set(x, KY + Hh - 2.2, z + 1.85 * 0.75 * 1.2 + 0.56)
    root.add(hand)
    const tuv = boardUV(['scheduler'], 480, 120, { bg: INK.paper, sizes: [80] })
    sign(x, KY + Hh + 1.6, z + 1.72, 0, 2.6, 0.62, tuv, { glow: 0.5 })
  }
  // the Signal Post: a hut at the foot of the kill lift, a banner pole, a letter box
  {
    const x = 27, z = -16
    box(x, KY, z, 4.4, 3.0, 3.4, INK.ochreLight, { faces: [INK.ochreLight, INK.ochreLight, INK.ochreLight, INK.ochreLight, INK.woodDark, INK.ochreLight] })
    roof(x, KY + 3.0, z, 4.4, 3.4, 1.2, { over: 0.6 })
    const puv = boardUV(['Signal Post'], 480, 120, { bg: INK.paper, sizes: [76] })
    box(x, KY + 2.15, z + 1.75, 3.2, 0.68, 0.1, INK.wood)
    sign(x, KY + 2.49, z + 1.81, 0, 3.0, 0.62, puv, { glow: 0.5 })
    rod([x + 2.8, KY, z + 1.2], [x + 2.8, KY + 7.5, z + 1.2], 0.1, INK.woodDark, { seg: 6 })
    const fuv = A.draw(128, 512, (g, W, H) => {
      g.fillStyle = INK.indigo
      g.fillRect(0, 0, W, H)
      g.fillStyle = INK.paper
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const t = ['S', 'I', 'G']
      t.forEach((c, i) => fit(g, c, W / 2, 90 + i * 120, W * 0.8, 90, FONTS.serif, 800))
      g.strokeStyle = INK.paper
      g.lineWidth = 6
      g.strokeRect(8, 8, W - 16, H - 16)
    })
    geo(placed(quadG(0.9, 3.4, fuv), x + 3.35, KY + 5.4, z + 1.2), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.3, sway: 0.25, phase: 1.3, pivotY: KY + 7.1 })
    rod([x + 2.8, KY + 7.1, z + 1.2], [x + 3.9, KY + 7.1, z + 1.2], 0.04, INK.woodDark, { ol: false })
    box(x - 2.8, KY, z + 1.5, 0.18, 1.2, 0.18, INK.woodDark)
    box(x - 2.8, KY + 1.2, z + 1.5, 0.7, 0.8, 0.5, INK.indigo)
  }
  // the compound's seaward wall and its water gate
  {
    const segs = [[-200, 1], [11, 200]]
    for (const [a, b] of segs) {
      const w = b - a
      const cx = (a + b) / 2
      const z = 22.6
      box(cx, KY, z, w, 0.5, 0.8, INK.stoneDark, { ol: false })
      box(cx, KY + 0.5, z, w, 1.9, 0.55, INK.plaster)
      box(cx, KY + 0.5, z, w + 0.02, 0.5, 0.58, INK.woodDark, { ol: false }) // tarred wainscot
      const cap = gableRoof(w, 0.55, 0.32, { over: 0.25, t: 0.1, rib: 0.38, lift: 0 })
      geo(placed(cap.slabs, cx, KY + 2.4, z), INK.tile)
      geo(placed(cap.ribs, cx, KY + 2.4, z), INK.tileDark, { ol: false })
      // loopholes, triangles and squares alternating, on the sea face
      for (let lx = a + 1.6; lx < b - 1; lx += 2.6) {
        const tri = Math.round((lx - a) / 2.6) % 2 === 0
        if (tri) geo(placed(new THREE.CircleGeometry(0.24, 3), lx, KY + 1.55, z + 0.29, 0, 0, Math.PI / 2), INK.key, { ol: false })
        else box(lx, KY + 1.35, z + 0.28, 0.36, 0.36, 0.02, INK.key, { ol: false })
      }
    }
    // the corner towers (yagura): a battered stone base, two plaster storeys, hip roofs
    for (const tx of [-70, 50]) {
      const tz = 19.6
      geo(placed(cylG(4.6, 3.9, 4, 4), tx, KY, tz, Math.PI / 4), INK.stone)
      for (const yy of [1.3, 2.6]) geo(placed(cylG(4.6 - (yy / 4) * 0.7 + 0.03, 4.6 - (yy / 4) * 0.7, 0.07, 4), tx, KY + yy, tz, Math.PI / 4), INK.stoneDark, { ol: false })
      box(tx, KY + 4, tz, 5, 4.4, 5, INK.plaster)
      box(tx, KY + 4, tz, 5.04, 1.2, 5.04, INK.woodDark, { ol: false })
      geo(placed(hipRoof(5, 5, 1.0, { over: 1.0, lift: 0.5 }), tx, KY + 8.4, tz), INK.tile)
      box(tx, KY + 8.6, tz, 3.6, 2.8, 3.6, INK.plaster)
      geo(placed(hipRoof(3.6, 3.6, 2.0, { over: 1.0, lift: 0.6 }), tx, KY + 11.4, tz), INK.tile)
      // windows and loopholes
      for (const s2 of [-1, 1]) {
        box(tx + s2 * 1.2, KY + 6.0, tz + 2.53, 1.2, 0.9, 0.05, INK.key, { ol: false })
        for (let k = -2; k <= 2; k++) box(tx + s2 * 1.2 + k * 0.22, KY + 6.0, tz + 2.57, 0.06, 0.9, 0.04, INK.plaster, { ol: false })
        box(tx + s2 * 0.9, KY + 9.6, tz + 1.83, 0.5, 0.5, 0.04, INK.key, { ol: false })
      }
    }
    // gate: two posts and a roof, heavy doors swung open, stairs down to the quay
    for (const s of [-1, 1]) box(6 + s * 2.6, KY, 22.6, 0.5, 4.2, 0.5, INK.woodDark)
    for (const s of [-1, 1]) {
      const ry = s * 1.25
      const hx = 6 + s * 2.35, hz = 22.4
      const cx = hx - s * Math.cos(ry) * 1.15, cz = hz - Math.sin(Math.abs(ry)) * 1.15
      box(cx, KY + 0.1, cz, 2.3, 3.7, 0.28, INK.wood, { ry: -ry })
      for (const yy of [0.6, 1.9, 3.2]) box(cx, KY + 0.1 + yy, cz, 2.34, 0.16, 0.32, INK.key, { ry: -ry, ol: false })
    }
    box(6, KY + 4.2, 22.6, 6.4, 0.4, 0.6, INK.woodDark)
    roof(6, KY + 4.6, 22.6, 6.6, 2.2, 0.9, { over: 0.6, lift: 0.3 })
    for (let k = 0; k < 6; k++) box(6, QY + (KY - QY) * (k / 6), 25.2 - k * 0.45, 4.4, (KY - QY) / 6 + 0.02, 0.5, '#b9ad93', { ol: false })
    const guv = boardUV(['to the devices'], 520, 120, { bg: INK.paper, sizes: [70] })
    sign(6, KY + 3.7, 22.92, 0, 3.4, 0.6, guv, { glow: 0.5 })
  }
  // the Task Hall: a long barracks, a door per task with its PID
  {
    const x = 74, z = 0, w = 28, d = 9
    box(x, KY, z, w + 1.2, 0.8, d + 1.2, INK.stoneDark, { ol: false })
    box(x, KY + 0.8, z, w, 4.4, d, INK.plaster, { faces: [INK.plaster, INK.plaster, INK.plaster, INK.plaster, INK.woodDark, INK.plaster] })
    geo(placed(hipRoof(w, d, 3.2, { over: 1.3, lift: 0.7 }), x, KY + 5.2, z), INK.tile)
    const pids = ['1', '388', '512', '611', '733', '845', '902', '1312', '2048']
    pids.forEach((p, i) => {
      const dx = x - w / 2 + 1.6 + i * ((w - 3.2) / (pids.length - 1))
      box(dx, KY + 0.8, z + d / 2 + 0.02, 1.3, 2.4, 0.1, INK.wood, { ol: false })
      const puv = boardUV([p], 200, 110, { bg: INK.paper, sizes: [70], grain: false })
      sign(dx, KY + 3.5, z + d / 2 + 0.1, 0, 1.2, 0.66, puv, { glow: 0.45 })
    })
    const tuv = boardUV(['Task Hall'], 520, 130, { bg: INK.indigo, fg: INK.paper, border: INK.ochreLight, sizes: [88] })
    box(x, KY + 4.25, z + d / 2 + 0.6, 4.6, 1.0, 0.14, INK.woodDark)
    sign(x, KY + 4.75, z + d / 2 + 0.68, 0, 4.4, 0.9, tuv, { glow: 0.5 })
  }
  // stone-paved walks through the gravel
  {
    const pave = (x0, z0, x1, z1, w) => {
      const L = Math.hypot(x1 - x0, z1 - z0)
      const ry = Math.atan2(x1 - x0, z1 - z0)
      for (let k = 0; k < L; k += 1.4) {
        const t = k / L
        box(x0 + (x1 - x0) * t, KY, z0 + (z1 - z0) * t, w, 0.08, 1.2, hash(k + x0) > 0.5 ? '#e6dcc4' : '#d9cdb0', { ry, ol: false })
      }
    }
    pave(6, 21, 6, -17, 2.4) // water gate to the kill lift
    pave(-36, 2, 60, 2, 2.0) // VFS steps across the yard to the Task Hall
    pave(-22, -17, 40, -17, 1.6) // along the foot of the wall
  }
  // pines in the compound
  for (const [x, z, s] of [[-72, 14, 1.0], [-70, -12, 1.2], [33, 14, 0.9], [56, 4, 1.1], [-34, -16, 0.8], [62, -16, 1.0]]) pine(x, KY, z, x * 1.3 + z, s)
  // stone lanterns in the yard
  for (const [x, z] of [[-24, 0], [28, 0], [-30, 9]]) {
    box(x, KY, z, 0.9, 0.3, 0.9, INK.stoneDark)
    geo(placed(cylG(0.18, 0.18, 1.1, 8), x, KY + 0.3, z), INK.stone)
    box(x, KY + 1.4, z, 0.8, 0.7, 0.8, INK.stone)
    geo(placed(boxG(0.4, 0.4, 0.82), x, KY + 1.55, z), INK.lamp, { ol: false, glow: 1 })
    geo(placed(new THREE.ConeGeometry(0.85, 0.6, 4).rotateY(Math.PI / 4), x, KY + 2.4, z), INK.stoneDark)
  }

  // ================================================================ HARDWARE: the harbour
  // piers
  for (const [x, len] of [[-28, 16], [22, 14]]) {
    box(x, QY - 0.15, 31 + len / 2, 3.2, 0.3, len, INK.woodPale)
    for (let k = 0; k <= len; k += 3.2) for (const s of [-1, 1]) geo(placed(cylG(0.18, 0.18, QY + 1.2, 6), x + s * 1.5, -1, 31 + k), INK.woodDark)
  }
  // the tide staff (disk gauge): 0 to 100, the water lapping at the full mark
  {
    const x = -5.5, z = 33.4
    // drawn on its side in the atlas (a 900 x 128 strip), stood upright by the uv below
    const suv = A.draw(900, 128, (g0) => {
      g0.translate(900, 0)
      g0.rotate(Math.PI / 2)
      const g = g0
      const W = 128
      const H = 900
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      for (let i = 0; i <= 10; i++) {
        const y = H - 40 - (i / 10) * (H - 120)
        g.fillStyle = i === 10 ? INK.vermilion : INK.key
        g.fillRect(i % 5 === 0 ? 0 : 50, y - 4, W, i === 10 ? 12 : 7)
        g.font = `800 ${i % 5 === 0 ? 36 : 26}px ${FONTS.serif}`
        g.textAlign = 'left'
        g.textBaseline = 'bottom'
        g.fillText(`${i * 10}`, 8, y - 8)
      }
      g.fillStyle = INK.vermilion
      g.fillRect(0, 0, W, 70)
      g.fillStyle = INK.paper
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'FULL', W / 2, 36, W - 14, 46, FONTS.serif, 800)
    })
    box(x, -1, z, 1.36, 8.2, 0.24, INK.woodDark)
    {
      const sg = new THREE.PlaneGeometry(1.22, 7.6)
      const uv = sg.attributes.uv
      for (let i = 0; i < uv.count; i++) {
        const s0 = uv.getX(i), t0 = uv.getY(i)
        uv.setXY(i, suv[0] + t0 * suv[2], suv[1] + (1 - s0) * suv[3])
      }
      geo(placed(sg, x, 3.1, z + 0.13), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.45 })
    }
    // the float riding at the top
    box(x, 6.1, z + 0.4, 1.7, 0.5, 0.5, INK.vermilion)
    const guv = boardUV(['nvme0', '31G / 31G'], 420, 200, { bg: INK.paper, sizes: [70, 56] })
    box(x - 1.6, QY, z - 1.2, 0.2, 2.4, 0.2, INK.woodDark)
    box(x - 1.6, QY + 1.7, z - 1.1, 1.7, 0.85, 0.1, INK.wood)
    sign(x - 1.6, QY + 2.12, z - 1.04, 0, 1.6, 0.76, guv, { glow: 0.5 })
  }
  // the IRQ exchange: a fire-watch ladder tower with a bell
  {
    const x = 40, z = 28.6
    for (const s of [-1, 1]) rod([x + s * 1.0, QY, z], [x + s * 0.55, QY + 11, z], 0.13, INK.woodDark, { seg: 5 })
    for (let k = 1; k < 11; k++) {
      const hw = 1.0 - (k / 11) * 0.45
      rod([x - hw, QY + k, z], [x + hw, QY + k, z], 0.06, INK.wood, { ol: false, seg: 4 })
    }
    box(x, QY + 11, z, 1.8, 0.2, 1.6, INK.wood)
    geo(placed(new THREE.ConeGeometry(1.4, 1.3, 4).rotateY(Math.PI / 4), x, QY + 13.2, z), INK.tile)
    rod([x - 0.7, QY + 11.2, z], [x - 0.7, QY + 12.6, z], 0.06, INK.woodDark, { seg: 4 })
    rod([x + 0.7, QY + 11.2, z], [x + 0.7, QY + 12.6, z], 0.06, INK.woodDark, { seg: 4 })
    const bell = new THREE.LatheGeometry([new THREE.Vector2(0.01, 0.9), new THREE.Vector2(0.25, 0.85), new THREE.Vector2(0.35, 0.4), new THREE.Vector2(0.48, 0)], 12)
    geo(placed(bell, x, QY + 11.6, z), INK.ochreDeep, { sway: 0.15, phase: 0.7, pivotY: QY + 12.6 })
    const iuv = boardUV(['IRQ', 'exchange'], 300, 200, { bg: INK.paper, sizes: [80, 44] })
    box(x, QY + 6.5, z + 0.25, 1.4, 0.95, 0.1, INK.wood)
    sign(x, QY + 6.97, z + 0.32, 0, 1.3, 0.86, iuv, { glow: 0.5 })
  }
  // the boot lighthouse on its breakwater
  {
    const x = -36, z = 72
    const bw = new THREE.BoxGeometry(30, 3, 7)
    geo(placed(bw, x - 14, -1.2, z - 2, -0.25), INK.stone, { ol: true })
    // stones heaped at its foot, and a curl of printed surf
    for (let i = 0; i < 12; i++) {
      const st = new THREE.DodecahedronGeometry(0.9 + hash(i) * 0.8, 0)
      geo(placed(st, x - 2 - i * 2.4, 0.2, z + 2.5 + hash(i * 3) * 1.5, hash(i * 5) * 3), hash(i * 7) > 0.5 ? INK.stone : INK.stoneDark, { ol: true })
    }
    // a battered stone tower, coursed, a lattice lantern house on top
    geo(placed(cylG(4.4, 3.0, 6.5, 4), x, -0.8, z, Math.PI / 4), INK.stone)
    for (const yy of [0.9, 2.5, 4.1]) {
      const r = 4.4 + (3.0 - 4.4) * ((yy + 0.8) / 6.5) + 0.04
      geo(placed(cylG(r, r - 0.02, 0.09, 4), x, yy, z, Math.PI / 4), INK.stoneDark, { ol: false })
    }
    box(x, 5.7, z, 4.6, 0.35, 4.6, INK.woodDark)
    geo(placed(boxG(2.3, 2.5, 2.3), x, 6.05, z), INK.lamp, { ol: false, glow: 1 })
    for (const [cx, cz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) box(x + cx, 6.05, z + cz, 0.22, 2.6, 0.22, INK.woodDark, { ol: false })
    for (let k = -2; k <= 2; k++) {
      box(x + k * 0.42, 6.05, z + 1.18, 0.06, 2.5, 0.06, INK.woodDark, { ol: false })
      box(x + k * 0.42, 6.05, z - 1.18, 0.06, 2.5, 0.06, INK.woodDark, { ol: false })
      box(x + 1.18, 6.05, z + k * 0.42, 0.06, 2.5, 0.06, INK.woodDark, { ol: false })
      box(x - 1.18, 6.05, z + k * 0.42, 0.06, 2.5, 0.06, INK.woodDark, { ol: false })
    }
    box(x, 8.55, z, 2.8, 0.25, 2.8, INK.woodDark, { ol: false })
    geo(placed(hipRoof(2.6, 2.6, 1.5, { over: 0.8, lift: 0.4 }), x, 8.8, z), INK.tile)
    const luv = boardUV(['boot'], 300, 130, { bg: INK.paper, sizes: [90] })
    box(x, 2.6, z + 2.62, 2.3, 1.05, 0.1, INK.wood, { rx: -0.15 })
    sign(x, 3.12, z + 2.7, 0, 2.1, 0.92, luv, { glow: 0.5, rx: -0.15 })
  }

  // ---- boats: each its own group so it can ride the swell
  const boats = []
  const hullG = (L, Bm, Hh, sheer = 1.4) => {
    const s = new THREE.Shape()
    s.moveTo(-L / 2, Hh + sheer * 0.6)
    s.quadraticCurveTo(-L / 2 + 1.2, 0.2, -L / 2 + 3, 0)
    s.lineTo(L / 2 - 4, 0)
    s.quadraticCurveTo(L / 2 - 0.6, 0.3, L / 2 + 0.6, Hh + sheer)
    s.lineTo(L / 2 - 0.4, Hh + sheer * 0.85)
    s.quadraticCurveTo(0, Hh - 0.2, -L / 2 + 0.6, Hh + sheer * 0.5)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: Bm, bevelEnabled: false, curveSegments: 8, steps: 4 })
    g.translate(0, 0, -Bm / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const u = x / (L / 2)
      // pinch the plan toward bow and stern, and the bottom toward the keel
      const plan = u > 0 ? 1 - Math.pow(u, 2.2) * 0.92 : 1 - Math.pow(-u, 3) * 0.6
      const keel = 0.55 + 0.45 * Math.min(1, y / Hh)
      p.setZ(i, p.getZ(i) * plan * keel)
    }
    g.computeVertexNormals()
    return g
  }
  // planking: strakes of two woods with inked seams, a rubbing strake under the sheer, butt joints
  const plankUV = A.draw(512, 256, (g, W, H) => {
    const n = 7
    for (let i = 0; i < n; i++) {
      const y0 = (i / n) * H, y1 = ((i + 1) / n) * H
      g.fillStyle = [INK.wood, INK.woodDark, '#6b4c33', INK.woodDark, INK.wood, '#5e4330', INK.woodDark][i]
      g.fillRect(0, y0, W, y1 - y0)
      g.fillStyle = INK.key
      g.fillRect(0, y0, W, 3)
      for (let k = 0; k < 4; k++) {
        const bx = ((hash(i * 7 + k) + k) / 4) * W
        g.fillRect(bx, y0, 3, y1 - y0)
      }
    }
    // the rubbing strake near the top, pale and heavy
    g.fillStyle = INK.woodPale
    g.fillRect(0, H * 0.06, W, H * 0.07)
    g.fillStyle = INK.key
    g.fillRect(0, H * 0.06, W, 4)
    g.fillRect(0, H * 0.13, W, 4)
  })
  const planked = (geo, L, top) => {
    const p = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < p.count; i++) {
      uv.setXY(i, plankUV[0] + (p.getX(i) / (L + 2) + 0.5) * plankUV[2], plankUV[1] + Math.min(1, Math.max(0, p.getY(i) / top)) * plankUV[3])
    }
    return geo
  }
  // nvme0: a deep-laden cargo ship, a great square sail with its name, the hold piled to the gunwale
  {
    const bb = new Builder()
    const L = 26, Bm = 7.5, Hh = 3.2
    bb.add('atlas', planked(hullG(L, Bm, Hh), L, Hh + 1.2), '#ffffff')
    bb.add('solid', placed(boxG(L - 6, 0.2, Bm * 0.9), -1, Hh - 0.4, 0), INK.wood)
    // a white band at the wale
    bb.add('solid', placed(boxG(L - 5, 0.32, Bm * 0.93), -1, Hh - 0.2, 0), INK.plaster, { ol: false })
    // cargo: bales and crates in ochre and indigo; and one stack under a vermilion tarp,
    // the space the deleted log still holds, that cannot be unloaded
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) {
        if (i >= 2 && i <= 3) continue
        for (let k = 0; k < 2 + ((i + j) % 2); k++) {
          const cx = -9 + i * 2.6, cz = -2.2 + j * 2.2, cy = Hh - 0.2 + k * 1.3
          const tint = [INK.ochre, INK.indigoMid, INK.woodPale, INK.ochreLight][(i + j + k) % 4]
          bb.add('solid', placed(boxG(2.4, 1.25, 2.0), cx, cy, cz), tint)
          bb.add('solid', placed(boxG(0.1, 1.27, 2.04), cx, cy, cz), INK.key, { ol: false })
        }
      }
    {
      const cx = -9 + 2.5 * 2.6, cy = Hh - 0.2
      const tg = new THREE.BoxGeometry(5.2, 2.9, 6.6, 6, 3, 6).toNonIndexed()
      const tp = tg.attributes.position
      for (let i = 0; i < tp.count; i++) {
        const X = tp.getX(i), Y = tp.getY(i), Z = tp.getZ(i)
        const sag = Y > 1.0 ? -0.18 * (1 - Math.pow(X / 2.6, 2)) * (1 - Math.pow(Z / 3.3, 2)) : 0
        tp.setY(i, Y + sag + 1.45)
        tp.setX(i, X * (Y > 1 ? 0.94 : 1))
      }
      tg.computeVertexNormals()
      bb.add('solid', placed(tg, cx, cy, 0), INK.vermilion)
      // rope ties over the tarp
      for (const dx of [-1.6, 0, 1.6]) bb.add('solid', placed(boxG(0.09, 0.04, 6.4), cx + dx, cy + 2.78, 0), INK.key, { ol: false })
      for (const dz of [-2.2, 2.2]) bb.add('solid', placed(boxG(4.9, 0.04, 0.09), cx, cy + 2.78, dz), INK.key, { ol: false })
      const tuv = boardUV(['ino 1048602', '28G held'], 420, 200, { bg: INK.paper, fg: INK.vermilionDeep, border: INK.vermilion, sizes: [64, 72], grain: false })
      bb.add('atlas', placed(quadG(2.4, 1.15, tuv), cx, cy + 1.7, 3.33), '#ffffff', { ol: false, glow: 0.6 })
      bb.add('atlas', placed(quadG(2.4, 1.15, tuv), cx, cy + 1.7, -3.33, Math.PI), '#ffffff', { ol: false, glow: 0.6 })
    }
    // mast, yard, sail
    bb.add('solid', placed(cylG(0.32, 0.22, 19, 8), 4.5, Hh - 0.4, 0), INK.woodDark)
    bb.add('solid', rodG([-2, Hh + 16.6, 0.6], [11, Hh + 16.6, 0.6], 0.16, 6), INK.woodDark, { ol: false })
    const sailUV = A.draw(512, 560, (g, W, H) => {
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      g.strokeStyle = INK.indigoMid
      g.lineWidth = 3
      for (let k = 1; k < 8; k++) {
        g.beginPath()
        g.moveTo((k * W) / 8, 0)
        g.lineTo((k * W) / 8, H)
        g.stroke()
      }
      g.fillStyle = INK.indigo
      g.beginPath()
      g.arc(W / 2, H * 0.42, W * 0.3, 0, TAU)
      g.fill()
      g.fillStyle = INK.paper
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'nvme0', W / 2, H * 0.42, W * 0.5, 96, FONTS.serif, 800)
      g.fillStyle = INK.indigo
      fit(g, 'block device · 31G', W / 2, H * 0.86, W * 0.86, 44, FONTS.serif, 700)
    })
    const sg = new THREE.PlaneGeometry(12, 12.5, 8, 6)
    toRect(sg, sailUV)
    const sp = sg.attributes.position
    for (let i = 0; i < sp.count; i++) {
      const u = sp.getX(i) / 6, v = sp.getY(i) / 6.25
      sp.setZ(i, (1 - u * u) * (1 - v * v * 0.6) * 1.3)
    }
    sg.computeVertexNormals()
    // the back of the sail carries the name the right way round too
    const sb2 = sg.clone()
    const suv2 = sb2.attributes.uv
    for (let i = 0; i < suv2.count; i++) suv2.setX(i, 2 * sailUV[0] + sailUV[2] - suv2.getX(i))
    bb.add('atlas', placed(sg, 4.5, Hh + 10.2, 0.6), '#ffffff', { ol: true, glow: 0.25 })
    bb.add('atlas', placed(sb2, 4.5, Hh + 10.2, 0.56), '#ffffff', { ol: false, glow: 0.25 })
    // stern cabin with a lantern
    bb.add('solid', placed(boxG(4, 2.4, Bm * 0.7), -9.8, Hh, 0), INK.wood)
    const cr = gableRoof(4, Bm * 0.7, 0.9, { over: 0.4, lift: 0.2 })
    bb.add('solid', placed(cr.slabs, -9.8, Hh + 2.4, 0, Math.PI / 2), INK.tile)
    bb.add('solid', placed(cr.ribs, -9.8, Hh + 2.4, 0, Math.PI / 2), INK.tileDark, { ol: false })
    const nuv = boardUV(['nvme0'], 360, 120, { bg: INK.paper, sizes: [84] })
    bb.add('atlas', placed(quadG(2.6, 0.86, nuv), 0, Hh - 0.25, Bm * 0.47 + 0.02), '#ffffff', { ol: false, glow: 0.5 })
    // the rigging
    bb.add('solid', rodG([4.5, Hh + 18, 0], [12.8, Hh + 1.2, 0], 0.04, 4), INK.key, { ol: false })
    bb.add('solid', rodG([4.5, Hh + 18, 0], [-11.5, Hh + 1.6, 0], 0.04, 4), INK.key, { ol: false })
    const g = bb.build(mats, 'nvme0')
    const grp = new THREE.Group()
    grp.add(g)
    grp.position.set(-30, -0.9, 47)
    root.add(grp)
    boats.push({ g: grp, base: grp.position.clone(), ph: 0.3, amp: 1 })
  }
  // eth0: a net boat, a flag with its name, baskets of packets
  {
    const bb = new Builder()
    const L = 14, Bm = 4.2, Hh = 2.0
    bb.add('atlas', planked(hullG(L, Bm, Hh, 1.0), L, Hh + 0.8), '#ffffff')
    bb.add('solid', placed(boxG(L - 4, 0.16, Bm * 0.85), 0, Hh - 0.3, 0), INK.woodPale)
    bb.add('solid', placed(cylG(0.18, 0.12, 9, 6), 2, Hh - 0.3, 0), INK.woodDark)
    // the net hung from the boom in a drape
    const ng = new THREE.PlaneGeometry(5, 4, 6, 4)
    const np = ng.attributes.position
    for (let i = 0; i < np.count; i++) np.setZ(i, Math.sin((np.getX(i) / 5 + 0.5) * Math.PI) * 0.6)
    bb.add('solid', placed(ng, -1.2, Hh + 3.6, 0, 0), INK.indigoPale, { ol: true })
    bb.add('solid', rodG([2, Hh + 6.4, 0], [-4.2, Hh + 5.6, 0], 0.08, 5), INK.woodDark, { ol: false })
    for (let i = 0; i < 4; i++) bb.add('solid', placed(cylG(0.45, 0.55, 0.7, 10), -4 + i * 1.3, Hh - 0.2, 0.8 * ((i % 2) * 2 - 1)), INK.ochre)
    const fuv = boardUV(['eth0'], 300, 150, { bg: INK.indigo, fg: INK.paper, border: INK.paper, sizes: [96] })
    bb.add('atlas', placed(quadG(2.2, 1.1, fuv), 3.2, Hh + 7.9, 0), '#ffffff', { ol: true, glow: 0.4, sway: 0.4, phase: 2.0, pivotY: Hh + 9 })
    const g = bb.build(mats, 'eth0')
    const grp = new THREE.Group()
    grp.add(g)
    grp.position.set(10, -0.5, 54)
    grp.rotation.y = -0.25
    root.add(grp)
    boats.push({ g: grp, base: grp.position.clone(), ph: 1.7, amp: 1.4 })
  }

  // ================================================================ PROPS at character scale (the crest of the wall)
  // the telegram: a folded letter on a messenger's letter-stick, in the docked kill cage
  {
    // stood on the /proc counter, ready to go down the 62 kill lift
    const x = 0.25, z = WALL.zt - 0.95
    const GY0 = GY + 1.2
    box(x, GY0, z, 0.3, 0.1, 0.3, INK.woodDark, { ol: false })
    rod([x, GY0, z], [x, GY0 + 0.55, z], 0.03, INK.woodDark, { ol: false, seg: 5 })
    const tuv = A.draw(420, 300, (g, W, H) => {
      g.fillStyle = INK.paper
      g.fillRect(0, 0, W, H)
      g.strokeStyle = INK.indigo
      g.lineWidth = 6
      g.strokeRect(10, 10, W - 20, H - 20)
      g.fillStyle = INK.indigo
      g.fillRect(10, 10, W - 20, 54)
      g.fillStyle = INK.paper
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, 'TELEGRAM', W / 2, 38, W - 60, 40, FONTS.serif, 800)
      g.fillStyle = INK.key
      fit(g, 'SIGHUP', W / 2, 128, W - 60, 82, FONTS.serif, 800)
      fit(g, 'to 1312 gabbyd: reopen your log', W / 2, 205, W - 50, 30, FONTS.serif, 700)
      fit(g, 'from 2048 · kill -HUP', W / 2, 250, W - 50, 26, FONTS.mono, 700)
    })
    geo(placed(quadG(0.92, 0.66, tuv), x, GY0 + 0.86, z - 0.03, Math.PI + 0.35), '#ffffff', { bucket: 'atlas', ol: true, glow: 0.45 })
    geo(placed(quadG(0.92, 0.66, tuv), x, GY0 + 0.86, z + 0.0, 0.35), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.45 })
  }
  // the errno ticket: a vermilion wooden tag hung on the write lift's gate post
  {
    const x = Lw.x + 2.2, z = Lw.zc - 0.25
    const euv = boardUV(['-28', 'ENOSPC'], 260, 300, { bg: INK.vermilion, fg: INK.paper, border: INK.paper, sizes: [110, 56] })
    rod([x, GY + 2.3, z], [x, GY + 2.05, z - 0.02], 0.01, INK.key, { ol: false, seg: 3 })
    box(x, GY + 1.4, z - 0.07, 0.56, 0.66, 0.06, INK.vermilionDeep, { ol: true })
    geo(placed(quadG(0.52, 0.62, euv), x, GY + 1.73, z - 0.11, Math.PI), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.6 })
    // and the same ticket, as Dee found it: nailed to the /proc kiosk's pillar
    const kx = -4.5, kz = WALL.zt + 0.2 - 1.12
    rod([kx, GY + 2.5, kz - 0.02], [kx, GY + 2.3, kz - 0.06], 0.012, INK.key, { ol: false, seg: 3 })
    box(kx, GY + 1.6, kz - 0.06, 0.62, 0.72, 0.06, INK.vermilionDeep, { ol: true })
    geo(placed(quadG(0.58, 0.68, euv), kx, GY + 1.96, kz - 0.1, Math.PI), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.6 })
    // a spike of earlier returned tickets on a nail
    box(x - 0.5, GY + 1.05, z - 0.18, 0.4, 0.25, 0.3, INK.woodDark, { ol: false })
    for (let k = 0; k < 4; k++) box(x - 0.5, GY + 1.3 + k * 0.03, z - 0.18, 0.34, 0.02, 0.24, k === 3 ? INK.vermilion : INK.paper, { ol: false, ry: k * 0.3 })
  }
  // a crate of returned write() requests waiting by the write lift
  {
    const x = Lw.x - 3.6, z = WALL.zt - 1.6
    box(x, GY, z, 1.2, 0.8, 0.9, INK.woodPale)
    const cuv = boardUV(['write()', 'returned'], 300, 150, { bg: INK.woodPale, sizes: [54, 40] })
    sign(x, GY + 0.42, z - 0.46, Math.PI, 1.05, 0.52, cuv, { glow: 0.4 })
  }

  // ================================================================ street life without people
  // fire-bucket pyramids by the doors, a covered well, a handcart, a gutter of stones
  const buckets = (x, z) => {
    box(x, GY, z, 1.3, 0.3, 0.7, INK.woodDark, { ol: false })
    const pos = [[-0.42, 0], [0, 0], [0.42, 0], [-0.21, 1], [0.21, 1], [0, 2]]
    for (const [dx, k] of pos) geo(placed(cylG(0.17, 0.21, 0.36, 10), x + dx, GY + 0.3 + k * 0.36, z), k === 2 ? INK.ochre : INK.indigoMid)
  }
  for (const x of [-49.5, -19.5, 2.2, 33.5, 49.5]) buckets(x, ZF + 1.0)
  {
    const x = 26, z = -32.6
    geo(placed(cylG(0.95, 0.95, 0.85, 16), x, GY, z), INK.stone)
    for (const s of [-1, 1]) box(x + s * 1.05, GY, z, 0.16, 2.6, 0.16, INK.woodDark)
    roof(x, GY + 2.6, z, 2.6, 1.5, 0.55, { over: 0.35, lift: 0.2 })
    rod([x - 1.05, GY + 2.2, z], [x + 1.05, GY + 2.2, z], 0.06, INK.wood, { ol: false })
    rod([x, GY + 2.2, z], [x, GY + 1.0, z], 0.015, INK.key, { ol: false, seg: 3 })
    geo(placed(cylG(0.16, 0.2, 0.3, 8), x, GY + 0.7, z), INK.wood)
  }
  {
    const x = -24.5, z = -34.6
    box(x, GY + 0.55, z, 2.0, 0.12, 1.1, INK.woodPale)
    for (const s of [-1, 1]) {
      const wh = new THREE.TorusGeometry(0.55, 0.07, 5, 14)
      geo(placed(wh, x + 0.3, GY + 0.55, z + s * 0.62), INK.woodDark, { ol: false })
    }
    rod([x - 1, GY + 0.6, z - 0.4], [x - 2.4, GY + 0.15, z - 0.4], 0.05, INK.woodDark, { ol: false })
    rod([x - 1, GY + 0.6, z + 0.4], [x - 2.4, GY + 0.15, z + 0.4], 0.05, INK.woodDark, { ol: false })
    for (let k = 0; k < 3; k++) box(x - 0.4 + k * 0.6, GY + 0.67, z, 0.5, 0.42, 0.8, k === 1 ? INK.paper : INK.ochreLight)
  }
  // the near street: rain barrels, a puddle that holds the dusk sky, a second cart, sacks
  const barrel = (x, z, s2 = 1, tint = INK.wood) => {
    geo(placed(cylG(0.42 * s2, 0.38 * s2, 0.95 * s2, 12), x, GY, z), tint)
    for (const yy of [0.18, 0.75]) geo(placed(cylG(0.43 * s2, 0.43 * s2, 0.07, 12), x, GY + yy * s2, z), INK.key, { ol: false })
  }
  barrel(8.6, -34.7)
  barrel(9.5, -34.9, 0.9, INK.woodPale)
  barrel(9.0, -34.0, 0.8)
  barrel(-6.4, -34.6, 1.0, INK.woodPale)
  barrel(-26.6, -34.6, 0.9)
  {
    const x = 13.2, z = -34.2
    box(x, GY + 0.55, z, 2.2, 0.12, 1.2, INK.woodPale, { ry: 0.3 })
    for (const s2 of [-1, 1]) {
      const wh = new THREE.TorusGeometry(0.55, 0.08, 5, 14)
      geo(placed(wh, x + s2 * 0.19, GY + 0.55, z + s2 * 0.66, 0.3), INK.woodDark, { ol: false })
    }
    rod([x + 1.05, GY + 0.62, z - 0.7], [x + 2.4, GY + 0.12, z - 1.1], 0.05, INK.woodDark, { ol: false })
    rod([x + 1.3, GY + 0.62, z + 0.1], [x + 2.65, GY + 0.12, z - 0.3], 0.05, INK.woodDark, { ol: false })
    for (let k = 0; k < 3; k++) geo(placed(new THREE.SphereGeometry(0.42, 8, 5).scale(1, 0.7, 0.8), x - 0.5 + k * 0.5, GY + 0.92 + (k % 2) * 0.1, z + (k - 1) * 0.15), k === 1 ? INK.ochreLight : INK.paper)
  }
  for (let x = -90; x < 90; x += 0.9) box(x, GY, ZF + 1.6, 0.8, 0.12, 0.35, hash(x) > 0.5 ? INK.stone : INK.stoneDark, { ol: false, ry: (hash(x * 3) - 0.5) * 0.2 })
  // nobori: tall cloth banners on poles before the shops
  const nobori = (x, z, text, bg, fg, ph) => {
    const nuv = once(`nobori|${text}|${bg}`, () =>
      A.draw(128, 560, (g, W, H) => {
        g.fillStyle = bg
        g.fillRect(0, 0, W, H)
        g.fillStyle = fg
        g.fillRect(0, 0, W, 34)
        g.fillStyle = bg
        for (let k = 0; k < 4; k++) g.fillRect(8 + k * 30, 6, 14, 20)
        g.fillStyle = fg
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        const L = text.split('|')
        L.forEach((t, i) => fit(g, t, W / 2, 110 + i * 150, W * 0.84, 64, FONTS.serif, 800))
      }),
    )
    rod([x, GY, z], [x, GY + 4.9, z], 0.05, INK.woodDark, { ol: false, seg: 5 })
    rod([x, GY + 4.75, z], [x, GY + 4.75, z + 0.75], 0.03, INK.woodDark, { ol: false, seg: 4 })
    geo(placed(quadG(0.7, 3.1, nuv), x + 0.012, GY + 3.15, z + 0.4, Math.PI / 2), '#ffffff', { bucket: 'atlas', ol: true, glow: 0.35, sway: 0.4, phase: ph, pivotY: GY + 4.75 })
    geo(placed(quadG(0.7, 3.1, nuv), x - 0.012, GY + 3.15, z + 0.4, -Math.PI / 2), '#ffffff', { bucket: 'atlas', ol: false, glow: 0.35, sway: 0.4, phase: ph, pivotY: GY + 4.75 })
  }
  nobori(-8.6, ZF + 2.3, 'logs|all|day', INK.indigo, INK.paper, 1.4)
  nobori(9.4, ZF + 2.3, 'shell|for|hire', INK.indigoWash, INK.key, 2.2)
  nobori(16.6, ZF + 2.3, 'print|jobs', INK.greenDeep, INK.paper, 3.1)

  // on the quay: bales and barrels waiting for the devices
  for (let i = 0; i < 14; i++) {
    const x = -60 + i * 9 + hash(i) * 3
    if (Math.abs(x - 6) < 4) continue
    const n = 1 + Math.floor(hash(i * 3) * 3)
    for (let k = 0; k < n; k++) {
      if (hash(i * 7 + k) > 0.5) geo(placed(cylG(0.45, 0.45, 0.95, 10), x + k * 1.0, QY, 27.6 + (k % 2) * 0.9), INK.woodPale)
      else box(x + k * 1.1, QY, 27.4 + (k % 2), 1.0, 0.9, 1.0, [INK.ochre, INK.indigoMid, INK.woodPale][(i + k) % 3])
    }
  }
  // small skiffs and far sails, for depth
  for (let i = 0; i < 7; i++) {
    const x = -140 + hash(i * 4.1) * 280
    const z = 110 + hash(i * 2.3) * 150
    const sc = 1 + hash(i) * 0.5
    const h = new THREE.SphereGeometry(1, 10, 4, 0, TAU, Math.PI / 2, Math.PI / 2)
    h.scale(4 * sc, 0.9 * sc, 1.1 * sc)
    geo(placed(h, x, 0.4, z), INK.woodDark, { ol: false })
    rod([x, 0.4, z], [x, 0.4 + 7 * sc, z], 0.12 * sc, INK.woodDark, { ol: false, seg: 4 })
    geo(placed(new THREE.PlaneGeometry(4 * sc, 5 * sc), x + 0.2, 0.4 + 4.3 * sc, z + 0.1), INK.paper, { ol: true, glow: 0.6 })
  }

  // ================================================================ build the static print
  root.add(B.build(mats, 'print'))

  // sky dome and sea
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), skyMat())
  sky.renderOrder = -10
  sky.frustumCulled = false
  root.add(sky)
  const wm = waterMat()
  wm.uniforms.uShore.value = 31.2
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 2000, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 1000 + 28), wm)
  root.add(sea)

  // lights only for the scale figure (the print's own inks ignore them)
  const hemi = new THREE.HemisphereLight('#f3e6c6', '#3b4a6e', 1.6)
  const sun = new THREE.DirectionalLight('#fff2d8', 1.4)
  sun.position.set(-30, 50, 40)
  root.add(hemi, sun)

  // lantern halos: one instanced draw of flat printed discs
  {
    // stone lanterns and the lighthouse join the hanging ones
    for (const [x, z] of [[-24, 0], [28, 0], [-30, 9]]) halos.push([x, KY + 1.75, z, 1.2])
    halos.push([-36, 7.3, 72, 3.6])
    const hm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), haloMat(), halos.length)
    const m4 = new THREE.Matrix4()
    halos.forEach(([x, y, z, r], i) => hm.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(x, y, z)))
    hm.frustumCulled = false
    hm.renderOrder = 5
    root.add(hm)
  }

  const press = makePress(renderer)

  const update = (t) => {
    U.uTime.value = t
    scrollMat.uniforms.uOff.value.set(0, -t * 0.012)
    hand.rotation.z = -t * 0.6
    for (const c of cages) {
      const s = c.s0 != null ? c.s0 : 0.5 + 0.5 * Math.sin(t * 0.22 + c.phase)
      const y = KY + 0.3 + s * (GY - KY - 0.3)
      c.g.position.set(c.x, y, wallZ(y) + 1.75)
    }
    for (const b of boats) {
      b.g.position.y = b.base.y + Math.sin(t * 0.8 + b.ph) * 0.12 * b.amp
      b.g.rotation.z = Math.sin(t * 0.6 + b.ph) * 0.015 * b.amp
      b.g.rotation.x = Math.sin(t * 0.7 + b.ph * 2) * 0.01 * b.amp
    }
  }
  update(2)

  const SHOTS = {
      wide: { pos: [40, 52, 132], target: [-16, 10, -14], fov: 44 },
      heights: { pos: [-30, 18, -32], target: [0, 19.6, -34.5], fov: 48 },
      boundary: { pos: [20, 7, -11.5], target: [-20, 11, -24], fov: 50 },
      kernel: { pos: [-6, 9, 16], target: [-30, 9.5, -8], fov: 56 },
      harbour: { pos: [-22, 3.6, 96], target: [-14, 11, 40], fov: 54 },
      props: { pos: [-3.4, 17.9, -34.4], target: [-1.6, 17.4, -27.6], fov: 50 },
      hero: { pos: [-15.2, 21.6, -29.2], target: [-11.5, 5, 14], fov: 60 },
  }
  // camera auditions: ?alt=hero:x,y,z,tx,ty,tz,fov overrides one named shot (lab use only)
  const shots = SHOTS
  for (const spec of DEBUG.getAll('alt')) {
    const [name, nums] = spec.split(':')
    const n = nums.split(',').map(Number)
    if (shots[name] && n.length >= 6) shots[name] = { pos: n.slice(0, 3), target: n.slice(3, 6), fov: n[6] || shots[name].fov }
  }

  return {
    root,
    env: { background: C(INK.paperWarm), fog: null, toneMapping: THREE.NoToneMapping, exposure: 1, shadows: false },
    shots,
    stands: [{ pos: [0.6, GY, -29.6], facing: -1.45 }],
    update,
    render(r, s, c) {
      if (DEBUG.has('nopost')) return r.render(s, c)
      press.render(r, s, c)
    },
    resize(w, h) {
      press.resize(w, h)
    },
  }
}
