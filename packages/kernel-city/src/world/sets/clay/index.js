// Plasticine Town: Kernel City as a stop-motion clay set. Everything is rolled,
// pinched and pressed: wonky houses with thumbprints, rolled snakes for strings
// and cables, flattened discs with pressed-in letters, cotton-wool smoke, a
// painted studio backdrop with clouds hung on wires. All animation is stepped
// at 12 fps, like a puppet moved between exposures.
import * as THREE from 'three'
import { Kit, makeMaterials, RB, PILL, DISC, BALL, SNAKE, sag, GABLE, ARCH, GEAR, TEXT, hash, vn3, mat4, merge } from './clay.js'
import { Labels, plate, FONT, shadeHex } from './labels.js'
import { makePost } from './post.js'

export const meta = {
  id: 'clay',
  name: 'Plasticine Town',
  pitch:
    'Kernel City as a tabletop stop-motion set: wonky plasticine buildings carrying metre-wide thumb smears and loop-tool drags, rolled snakes for every string, signs pressed into flattened discs, a boxwood modelling tool left lying on the clay sea. User space is a cobbled hilltop street; a coil-pot wall drops to the kernel, a stranger machine of pistons, gears and parcels; hardware bobs at the quay. Warm studio day by default, and a night shoot lit by the street lamps for the noir beats (heights shot, or &mood=noir).',
  order: 13,
  legend: {
    'user space': 'Process Row, a cobbled green hilltop street: one hand-pinched house per process, PID pressed into a disc by the door',
    boundary: 'The Coil Wall: a pottery wall of stacked clay coils, butter at the top fading to kernel lavender at the foot',
    syscall: 'Mustard lift cages between twisted two-tone rope columns, a big pressed disc slung over each door (1 write, 257 openat, 0 read, 62 kill); a glossy cherry barrier arm at each top gate, a ticket machine at the alley mouth',
    kernel: 'The Clay Works on a lavender floor: the VFS drum with a "/" disc stood in its dome, the Path Tree, the Inode Yard of little houses, the writeback engine (three pumping pistons and a crank wheel), the sched clock tower of turning gears, Pip\'s /proc pigeonholes, Task Hall, the slab allocator',
    hardware: 'A sculpted clay sea: nvme0 is a cargo ship overloaded with sector crates, eth0 a tug, an IRQ bell buoy, the boot lighthouse',
    'file descriptor': 'A rolled snake plugged into a numbered socket on the owner\'s wall; fd 3 is a butter-and-cream candy rope, the only twisted one in town, draped over the wall to the house it holds open',
    inode: 'A little house in the Yard with a pressed tag: inode number and link count',
    signal: 'A clay telegram envelope with a pressed seal, posted in the Signal Box (kill, 62)',
    'ring buffer': 'A receipt printer on the corner, its paper tongue printing dmesg lines',
    'deleted / error / privilege': 'Glossy cherry clay, the only shiny clay in town: the unlinked inode tied up like a parcel with a big bow, its X and tag, the ENOSPC tickets, the privilege barrier arms',
    errno: 'A cherry ticket pinned to the door that failed',
    'disk gauge': 'A dial on a post, needle jammed at 100%',
    smoke: 'Cotton wool on a wire',
    sun: 'The boot sun: PID 1 pressed into its face, hung on fishing line',
    'the studio': 'A boxwood modelling tool lying in the sea, clouds on wires: someone built this system by hand',
  },
}

// ---------------------------------------------------------------- palette
const C = {
  grass: '#86bb5c',
  grass2: '#6ea84c',
  soil: '#9a6b4b',
  soil2: '#7d5440',
  cobble: '#d2bc9c',
  cobble2: '#b49c80',
  kerb: '#eee2c9',
  butter: '#f4c94e',
  mint: '#8fd6b8',
  sky: '#7fb6e6',
  lilac: '#b99ad9',
  peach: '#f5b48c',
  cream: '#f4e8cf',
  teal: '#3e9aa0',
  tealD: '#2d7479',
  choc: '#6b4636',
  plum: '#6d4a7d',
  navy: '#34467a',
  slate: '#5d7fae',
  mustard: '#e5a92e',
  orange: '#e8904a',
  glass: '#bfe3ef',
  ink: '#3a2a40',
  kfloor: '#a99bd0',
  kfloor2: '#9488c2',
  kwall: '#cfc3e8',
  sea: '#3d80c4',
  seaD: '#295e9e',
  crest: '#cdeaf4',
  sand: '#ecd3a0',
  stone: '#c4b6a6',
  unpainted: '#d8d2c9',
  accent: '#e3174a',
}
const ACC = C.accent

// ---------------------------------------------------------------- layout
const Y_UP = 20 // Process Row
const Z_WALL = 22 // the coil wall (plateau's back face)
const Z_QUAY = -34
const Y_QUAY = -1.1
const Y_SEA = -3.4
const groundAt = (x, z) => {
  if (Math.abs(x) > 64) return Y_SEA
  if (z > Z_WALL && z < 105) return Y_UP
  if (z > Z_QUAY && z <= Z_WALL) return 0
  if (z > -46 && z <= Z_QUAY) return Y_QUAY
  return Y_SEA
}
const STAND = [-13.3, Y_UP, 40.5]

const SUN = [55, 34, -175, -0.15, 1] // x y z ry scale
const TOOL = [-34, -86, -0.35, 1.15] // x z ry scale: the modelling tool on the table

export function make({ renderer }) {
  const root = new THREE.Group()
  const M = makeMaterials()
  M.wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 })
  M.metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 })
  const K = new Kit()
  K.groundAt = groundAt
  const atlas = new Labels(4096, 4096)
  const labelGeos = { lab: [], labGloss: [] }
  const anim = [] // (T) => void

  // a pressed label quad in the current Kit frame
  const label = (w, h, painter, o = {}) => {
    const rect = atlas.add(w, h, painter, o.ppm ?? 170)
    const g = atlas.quad(w, h, rect)
    const Mx = K.stack[K.stack.length - 1].clone().multiply(mat4(o))
    g.applyMatrix4(Mx)
    labelGeos[o.gloss ? 'labGloss' : 'lab'].push(g)
    return g
  }
  // a flattened clay disc sign facing +z with pressed lettering
  const sign = (r, bg, lines, o = {}) => {
    const t = o.t ?? 0.22
    K.put(DISC(r, t), bg, { ...o, mat: o.gloss ? 'gloss' : 'matte', jit: 0.02, ao: false })
    const pz = (o.z || 0)
    // label sits just proud of the disc front, in the disc's own frame
    K.push({ x: o.x || 0, y: o.y || 0, z: pz, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 })
    label(r * 1.86, r * 1.86, plate({ shape: 'disc', bg, fg: o.fg || C.ink, lines, ring: o.ring ?? true }), { z: t / 2 + 0.012, gloss: o.gloss, ppm: o.ppm })
    if (o.back) label(r * 1.86, r * 1.86, plate({ shape: 'disc', bg, fg: o.fg || C.ink, lines: o.back === true ? lines : o.back, ring: o.ring ?? true }), { z: -t / 2 - 0.012, ry: Math.PI, gloss: o.gloss, ppm: o.ppm })
    K.pop()
  }
  // a rounded slab sign facing +z
  const board = (w, h, bg, lines, o = {}) => {
    const t = o.t ?? 0.2
    K.put(RB(w, h, t, Math.min(0.12, h * 0.2)), bg, { ...o, y: (o.y || 0) - h / 2, mat: o.gloss ? 'gloss' : 'matte', jit: 0.02, ao: false })
    K.push({ x: o.x || 0, y: o.y || 0, z: o.z || 0, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 })
    label(w - 0.04, h - 0.04, plate({ shape: o.shape || 'round', bg, fg: o.fg || C.ink, lines, ring: o.ring ?? true, align: o.align, rule: o.rule }), { z: t / 2 + 0.012, gloss: o.gloss, ppm: o.ppm })
    K.pop()
    // a rolled lip pressed round the edge, so the sign is a pinched slab, not a sticker
    if (w >= 0.9 && o.lip !== false && o.shape !== 'ticket') {
      const lr = Math.min(0.09, Math.max(0.035, h * 0.045)), cr = Math.min(w, h) * 0.2
      const hw = w / 2 - lr * 0.6, hh = h / 2 - lr * 0.6
      const pts = []
      const corner = (cx, cy, a0) => {
        for (let i = 0; i <= 3; i++) {
          const a = a0 + (i / 3) * (Math.PI / 2)
          pts.push([cx + Math.cos(a) * cr, cy + Math.sin(a) * cr, t / 2 + 0.01])
        }
      }
      corner(hw - cr, hh - cr, 0)
      corner(-hw + cr, hh - cr, Math.PI / 2)
      corner(-hw + cr, -hh + cr, Math.PI)
      corner(hw - cr, -hh + cr, Math.PI * 1.5)
      pts.push(pts[0])
      K.push({ x: o.x || 0, y: o.y || 0, z: o.z || 0, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 })
      K.put(SNAKE(pts.map((q, i) => [q[0], q[1] + 0.012 * Math.sin(i * 2.1), q[2]]), lr, { seg: 32, radial: 4 }), shadeHex(bg, -0.07), { ao: false, jit: 0.02, wonk: 0.025, wonkFreq: 2, mat: o.gloss ? 'gloss' : 'matte' })
      K.pop()
    }
  }
  // a coloured mesh that moves on its own (kept out of the merge)
  const dyn = (geo, col, parent = root, mat = M.matteLocal) => {
    const g = geo.index ? geo.toNonIndexed() : geo
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k)
    if (!g.attributes.color) {
      const cc = new THREE.Color(col)
      const a = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < a.length; i += 3) {
        a[i] = cc.r
        a[i + 1] = cc.g
        a[i + 2] = cc.b
      }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    }
    const m = new THREE.Mesh(g, mat)
    m.castShadow = true
    m.receiveShadow = true
    parent.add(m)
    return m
  }
  // a rope of two rolled strands twisted round a path (n turns a metre)
  const twist = (pts, r, off, turns, cols, o = {}) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))))
    const L = curve.getLength()
    const N = Math.max(16, Math.ceil(L * Math.max(6, turns * 9)))
    const fr = curve.computeFrenetFrames(N, false)
    cols.forEach((col, k) => {
      const out = []
      for (let i = 0; i <= N; i++) {
        const t = i / N
        const a = t * L * turns * Math.PI * 2 + (k / cols.length) * Math.PI * 2
        out.push(curve.getPointAt(t).addScaledVector(fr.normals[i], Math.cos(a) * off).addScaledVector(fr.binormals[i], Math.sin(a) * off))
      }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), N, r, o.radial ?? 7, false)
      const caps = [BALL(r, 7, 5).translate(out[0].x, out[0].y, out[0].z), BALL(r, 7, 5).translate(out[N].x, out[N].y, out[N].z)]
      K.put(merge([tube, ...caps]), col, { ao: false, jit: 0.02, ...o })
    })
  }

  // ================================================================ the ground: three slabs, wire-cut at the edges
  function slab(x0, x1, z0, z1, yTop, yBot, topCol, strata) {
    const w = x1 - x0, d = z1 - z0, h = yTop - yBot
    const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w / 1.5), Math.ceil(h / 0.7), Math.ceil(d / 1.5))
    g.translate((x0 + x1) / 2, (yTop + yBot) / 2, (z0 + z1) / 2)
    const pos = g.attributes.position
    const col = new Float32Array(pos.count * 3)
    const c = new THREE.Color()
    const top = new THREE.Color(topCol)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      // lumpy top surface; wire-cut sides keep their drag
      if (y > yTop - 0.01) pos.setY(i, y + 0.18 * (vn3(x * 0.25, 0, z * 0.25) - 0.5))
      else {
        const k = 0.12 * (vn3(x * 0.4, y * 0.4, z * 0.4) - 0.5)
        if (Math.abs(x - x0) < 0.01) pos.setX(i, x + k)
        if (Math.abs(x - x1) < 0.01) pos.setX(i, x - k)
        if (Math.abs(z - z0) < 0.01) pos.setZ(i, z + k)
        if (Math.abs(z - z1) < 0.01) pos.setZ(i, z - k)
      }
      const depth = yTop - y + 1.4 * Math.sin(x * 0.13 + z * 0.07) + 1.0 * (vn3(x * 0.1, y * 0.2, z * 0.1) - 0.5)
      if (depth < 0.9 || y > yTop - 0.01) c.copy(top)
      else {
        const band = Math.floor(depth / 1.6) % strata.length
        c.set(strata[band])
      }
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.deleteAttribute('uv')
    const m = new THREE.Mesh(g, M.matte)
    m.receiveShadow = true
    m.castShadow = true
    root.add(m)
  }
  slab(-64, 64, Z_WALL - 0.4, 104, Y_UP, Y_SEA - 2, C.grass, [C.soil, '#b3825d', C.soil2, '#c39a70', '#8a5a43'])
  slab(-64, 64, Z_QUAY, Z_WALL, 0, Y_SEA - 2, C.kfloor, ['#8a7bb8', '#b4a6d8', '#76679f', '#c2b5e0'])
  slab(-64, 64, -46, Z_QUAY, Y_QUAY, Y_SEA - 2, C.sand, ['#c8a874', '#dcc08c', '#b8946a'])

  // lumpy clay headlands round the ends of each terrace, so nothing reads as a wire-cut slab
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = 26 + i * 12.5
      K.put(BALL(9 + 2 * hash(i + sx), 20, 12), i % 2 ? C.grass2 : C.grass, { x: sx * (66 + 2 * hash(i * 3 + sx)), y: Y_UP - 6 - 2 * hash(i), z, sx: 0.9, sy: 0.75, sz: 1.2, wonk: 0.6, ao: false })
    }
    for (let i = 0; i < 6; i++) {
      const z = -30 + i * 9.5
      K.put(BALL(6.5 + 1.5 * hash(i * 7 + sx), 18, 12), [C.kfloor2, '#8a7bb8', C.stone][i % 3], { x: sx * (66 + 2 * hash(i + sx * 5)), y: -2.5, z, sx: 1, sy: 0.7, sz: 1.25, wonk: 0.5 })
    }
    for (let i = 0; i < 3; i++) K.put(BALL(5, 16, 10), i % 2 ? C.stone : '#b2a493', { x: sx * 66, y: Y_SEA, z: -44 + i * 4, sy: 0.6, wonk: 0.4 })
  }

  // ================================================================ the clay sea (and the studio table it hides)
  {
    const g = new THREE.PlaneGeometry(420, 340, 210, 170)
    g.rotateX(-Math.PI / 2)
    g.translate(0, Y_SEA, -20)
    const pos = g.attributes.position
    const col = new Float32Array(pos.count * 3)
    const deep = new THREE.Color(C.seaD), mid = new THREE.Color(C.sea), crest = new THREE.Color(C.crest), c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const w1 = Math.pow(1 - Math.abs(Math.sin(0.33 * (z + 2.2 * Math.sin(x * 0.09) + 1.2 * Math.sin(x * 0.23)))), 3)
      const w2 = Math.pow(1 - Math.abs(Math.sin(0.21 * (x * 0.6 + z * 0.8) + 1.3)), 4)
      const y = 0.55 * w1 + 0.25 * w2 + 0.3 * vn3(x * 0.12, 0, z * 0.12)
      pos.setY(i, Y_SEA + y - 0.3)
      c.copy(deep).lerp(mid, Math.min(1, y * 1.3))
      if (w1 > 0.82) c.lerp(crest, (w1 - 0.82) * 4.2)
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    g.computeVertexNormals()
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.deleteAttribute('uv')
    const m = new THREE.Mesh(g, M.matte)
    m.receiveShadow = true
    root.add(m)
  }

  // ================================================================ painted studio backdrop, clouds on wires, a clay sun
  {
    const R = 260, H = 200
    const g = new THREE.SphereGeometry(R, 96, 48)
    g.translate(0, -12, 10)
    const pos = g.attributes.position
    const col = new Float32Array(pos.count * 3)
    const lo = new THREE.Color('#f6c7a6'), mid = new THREE.Color('#f5ddc2'), hi = new THREE.Color('#8fbfe8'), c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const t = Math.max(0, (y + 12) / H)
      if (t < 0.22) c.copy(lo).lerp(mid, t / 0.22)
      else c.copy(mid).lerp(hi, Math.min(1, (t - 0.22) / 0.5))
      // brush streaks
      c.multiplyScalar(0.97 + 0.06 * vn3(pos.getX(i) * 0.03, y * 0.2, pos.getZ(i) * 0.03))
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const m = new THREE.Mesh(g, M.backdrop)
    m.material.side = THREE.BackSide
    root.add(m)
  }
  const clouds = []
  {
    const spots = [
      [120, 42, -60, 1.3],
      [160, 58, 15, 1.1],
      [150, 34, -120, 1.4],
      [95, 66, 70, 1.0],
      [-95, 34, -130, 1.3],
      [-20, 44, -175, 1.5],
      [95, 30, -150, 1.2],
      [150, 50, -95, 1.0],
      [-120, 70, -150, 1.4],
      [-40, 88, -175, 1.1],
      [50, 62, -160, 1.6],
      [140, 80, -120, 1.2],
      [-170, 52, -70, 1.0],
      [10, 110, -190, 1.3],
      [165, 46, -40, 0.9],
      [-200, 66, 30, 1.3],
      [-185, 90, 110, 1.1],
      [-150, 48, 160, 1.0],
      [20, 30, -215, 1.5],
      [125, 44, -170, 1.0],
      [-75, 36, -205, 1.2],
    ]
    spots.forEach(([x, y, z, s], i) => {
      const parts = []
      for (let k = 0; k < 7; k++) {
        const a = (k / 6 - 0.5) * 2
        const r = (3.5 + 2.5 * Math.cos(a * 1.3)) * s
        const b = BALL(r, 14, 10)
        b.scale(1, 0.72, 0.6)
        b.translate(a * 7 * s, (k % 2) * 1.5 * s + (Math.cos(a * 1.5) * 2.5 - 1.5) * s, 0)
        parts.push(b)
      }
      const geo = merge(parts)
      const m = new THREE.Mesh(geo, M.matteLocal)
      const cc = new Float32Array(geo.attributes.position.count * 3)
      const ccol = new THREE.Color(i % 2 ? '#fbf3ea' : '#f7ecf2')
      for (let q = 0; q < cc.length; q += 3) {
        cc[q] = ccol.r
        cc[q + 1] = ccol.g
        cc[q + 2] = ccol.b
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cc, 3))
      m.position.set(x, y, z)
      m.castShadow = false
      root.add(m)
      clouds.push({ m, x, y, i })
      // the fishing-line wires that hold it up
      for (const dx of [-5 * s, 5 * s]) K.put(new THREE.CylinderGeometry(0.06, 0.06, 140, 4), '#5a5060', { x: x + dx, y: y + 70, z, ao: false, jit: 0 })
    })
    // the sun is the boot sun: PID 1 pressed into its face, wavy rolled rays, hung on two wires
    K.push({ x: SUN[0], y: SUN[1], z: SUN[2], ry: SUN[3], s: SUN[4] })
    sign(10, '#f7cf55', [{ t: 'PID 1', s: 0.22 }, { t: 'init · boot', s: 0.11, w: 800 }], { t: 2.4, ppm: 70, fg: '#c26f1c', ring: true })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13
      const pt = (r, da, z = 0) => [Math.cos(a + da) * r, Math.sin(a + da) * r, z]
      K.put(SNAKE([pt(11.2, 0), pt(13.0, 0.07, 0.2), pt(14.8, -0.05, 0.3), pt(16.6, 0.06, 0.2), pt(18.0 + (i % 2) * 1.5, 0)], 0.85 - (i % 2) * 0.15, { seg: 20, radial: 8 }), '#f6c24a', { ao: false, wonk: 0.15 })
    }
    for (const dx of [-5, 5]) K.put(new THREE.CylinderGeometry(0.1, 0.1, 160, 4), '#5a5060', { x: dx, y: 9 + 80, ao: false, jit: 0 })
    K.pop()
  }

  // ================================================================ the studio shows: a boxwood modelling tool left on the table
  {
    K.push({ x: TOOL[0], y: Y_SEA + 0.2, z: TOOL[1], ry: TOOL[2], s: TOOL[3] })
    const handle = RB(46, 2.4, 5.2, 1.1, 4)
    const hp = handle.attributes.position
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i)
      const k = 1 - 0.32 * Math.pow(Math.abs(x) / 23, 2)
      hp.setZ(i, hp.getZ(i) * k)
      hp.setY(i, hp.getY(i) * (0.85 + 0.15 * k))
    }
    handle.computeVertexNormals()
    K.put(handle, '#d8b07a', { mat: 'wood', ao: false, jit: 0 })
    // a flat leaf at one end
    K.put(BALL(5, 24, 12).scale(2.0, 0.22, 1.0), '#d2a870', { x: -27.5, y: 1.0, mat: 'wood', ao: false, jit: 0 })
    // a brass ferrule and a wire loop at the other
    K.put(PILL(2.3, 2.3, 3.0, 0.4, 20).rotateZ(Math.PI / 2), '#c9a24a', { x: 25.8, y: 1.2, mat: 'metal', ao: false, jit: 0 })
    K.put(new THREE.TorusGeometry(3.4, 0.32, 8, 36, Math.PI * 1.35).rotateZ(-Math.PI * 0.675).rotateX(Math.PI / 2 - 0.25), '#9aa0a8', { x: 29.8, y: 1.8, mat: 'metal', ao: false, jit: 0 })
    // a crumb of clay still stuck on the loop
    K.put(BALL(1.1, 12, 8), C.butter, { x: 31.5, y: 2.2, z: 1.6, sy: 0.7, ao: false })
    K.pop()
  }

  // ================================================================ USER SPACE: Process Row
  const ZST0 = 41.5, ZST1 = 48.5 // the road
  // pavements + road bed
  K.put(RB(126, 0.35, 3.2, 0.15), C.kerb, { x: 0, y: Y_UP - 0.1, z: 39.9, wonk: 0.06 })
  K.put(RB(126, 0.35, 3.2, 0.15), C.kerb, { x: 0, y: Y_UP - 0.1, z: 50.1, wonk: 0.06 })
  K.put(RB(126, 0.12, 7.2, 0.06), C.cobble2, { x: 0, y: Y_UP - 0.05, z: 45, ao: false })
  // kerb snakes
  for (const z of [ZST0, ZST1]) K.put(SNAKE([[-63, Y_UP + 0.2, z], [0, Y_UP + 0.23, z + 0.05], [63, Y_UP + 0.2, z]], 0.2, { seg: 120 }), C.cream, { ao: false })
  // lumpy cobbles (instanced)
  {
    const geo = new THREE.IcosahedronGeometry(0.33, 1)
    geo.scale(1, 0.42, 0.85)
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3))
    const list = []
    for (let x = -62.5; x < 62.5; x += 0.72) {
      for (let row = 0; row < 10; row++) {
        const z = ZST0 + 0.4 + row * 0.69
        const xx = x + (row % 2) * 0.36 + (hash(x * 13.1 + row) - 0.5) * 0.12
        list.push([xx, z + (hash(x + row * 7.7) - 0.5) * 0.1, hash(x * 3.3 + row * 1.7)])
      }
    }
    const im = new THREE.InstancedMesh(geo, M.matte, list.length)
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color()
    list.forEach(([x, z, h], i) => {
      e.set(0, h * 6, 0)
      q.setFromEuler(e)
      const s = 0.85 + 0.3 * hash(h * 91)
      m4.compose(new THREE.Vector3(x, Y_UP + 0.04, z), q, new THREE.Vector3(s, 0.8 + 0.5 * hash(h * 31), s))
      im.setMatrixAt(i, m4)
      c.set(C.cobble).lerp(new THREE.Color(C.cobble2), hash(h * 17))
      if (hash(h * 5.5) > 0.93) c.set('#c9b3cf')
      im.setColorAt(i, c)
    })
    im.receiveShadow = true
    im.castShadow = false
    root.add(im)
  }

  // ---------------------------------------------------------------- house kit
  const windowAt = (x, y, o = {}) => {
    const w = o.w ?? 1.3, h = o.h ?? 1.7
    const trim = o.trim ?? C.cream
    K.put(RB(w + 0.4, h + 0.4, 0.3, 0.14), trim, { x, y: y - 0.2, z: 0.02, ao: false, wonk: 0.03 })
    K.put(RB(w, h, 0.26, 0.1), o.glass ?? C.glass, { x, y, z: 0.1, ao: false, jit: 0.03, mat: o.lit ? 'glow' : 'matte' })
    K.put(SNAKE([[x, y + 0.05, 0.26], [x, y + h - 0.05, 0.26]], 0.06, { seg: 4, radial: 6 }), trim, { ao: false })
    K.put(SNAKE([[x - w / 2 + 0.05, y + h * 0.55, 0.26], [x + w / 2 - 0.05, y + h * 0.55, 0.26]], 0.06, { seg: 4, radial: 6 }), trim, { ao: false })
    K.put(RB(w + 0.7, 0.2, 0.55, 0.08), trim, { x, y: y - 0.32, z: 0.2, ao: false })
    // the glint every clay window gets: a flattened white blob
    if (!o.lit) K.put(BALL(0.12, 8, 6), '#ffffff', { x: x - w * 0.25, y: y + h * 0.78, z: 0.24, sz: 0.3, ao: false, jit: 0 })
    if (o.box) {
      K.put(RB(w + 0.3, 0.45, 0.6, 0.15), o.box, { x, y: y - 0.75, z: 0.45, ao: false })
      for (let i = 0; i < 4; i++)
        K.put(BALL(0.17, 8, 6), ['#f7f1e3', '#f4c94e', '#b99ad9', '#ffffff'][(i + Math.floor(x)) % 4], { x: x - w / 2 + 0.2 + i * (w / 3.2), y: y - 0.22, z: 0.5, ao: false })
    }
  }
  const doorAt = (x, o = {}) => {
    const col = o.col ?? C.choc
    K.put(ARCH(1.9, 2.75, 0.14), o.trim ?? C.cream, { x, y: 0.25, z: 0.0, ao: false })
    K.put(ARCH(1.35, 2.35, 0.14), col, { x, y: 0.25, z: 0.14, ao: false, wonk: 0.02 })
    K.put(BALL(0.1, 8, 6), C.mustard, { x: x + 0.45, y: 1.3, z: 0.42, ao: false })
    K.put(RB(2.2, 0.28, 1.1, 0.1), C.stone, { x, y: 0, z: 0.45, wonk: 0.04 })
  }
  // a house facing +z with its front at local z=0
  function house(o) {
    const { x, z, y = Y_UP, ry = 0, w, d, floors, fh = 3.4, body, roof, trim = C.cream, roofType = 'gable', roofH = 3.2, door = true, doorX = 0, cols = 2, lean = 0 } = o
    K.push({ x, y, z, ry })
    const H = floors * fh + 0.7
    K.put(RB(w + 0.5, 0.55, d + 0.5, 0.22), shadeHex(body, -0.12), { z: -d / 2, wonk: 0.08 })
    K.put(RB(w, H, d, 0.5), body, { z: -d / 2, wonk: 0.14, lean })
    // a rolled band between floors
    for (let f = 1; f < floors; f++) K.put(SNAKE([[-w / 2 - 0.05, f * fh + 0.2, 0.08], [w / 2 + 0.05, f * fh + 0.2, 0.08]], 0.14, { seg: 12 }), trim, { ao: false, wonk: 0.04 })
    if (roofType === 'gable') {
      K.put(GABLE(w + 1.2, roofH, d + 1.4, 0.3), roof, { y: H - 0.15, z: -d / 2, wonk: 0.12 })
      // tiles: rows of pinched lumps
      const half = (d + 1.4) / 2, slope = roofH / half
      for (let r = 0; r < 4; r++) {
        const dz = 0.45 + r * (half - 0.9) / 3.2
        const yy = H - 0.15 + slope * dz + 0.3 * Math.sqrt(1 + slope * slope) + 0.02
        K.put(SNAKE([[-w / 2 - 0.45, yy, 0.7 - dz], [0, yy + 0.05, 0.7 - dz + 0.04], [w / 2 + 0.45, yy, 0.7 - dz]], 0.15, { seg: 16 }), shadeHex(roof, r % 2 ? 0.07 : -0.03), { ao: false, wonk: 0.05 })
      }
    } else if (roofType === 'flat') {
      K.put(RB(w + 0.6, 0.6, d + 0.6, 0.25), roof, { y: H - 0.1, z: -d / 2, wonk: 0.06 })
    }
    if (o.chimney) K.put(RB(1.1, 2.6, 1.1, 0.25), o.chimneyCol || shadeHex(body, -0.2), { x: o.chimney[0], y: H + o.chimney[1], z: -d / 2 + o.chimney[2], wonk: 0.08, lean: 0.03 })
    // windows
    for (let f = 0; f < floors; f++) {
      for (let c = 0; c < cols; c++) {
        const wx = -w / 2 + ((c + 0.5) * w) / cols
        if (f === 0 && door && Math.abs(wx - doorX) < 1.6) continue
        windowAt(wx, f * fh + 1.25, { trim, box: f === 1 && o.boxes ? o.boxes : null, lit: o.lit && (f + c) % 3 === 1, glass: o.glass })
      }
    }
    if (door) doorAt(doorX, { col: o.doorCol, trim })
    K.pop()
  }
  // a PID disc by the door
  const pidDisc = (x, y, z, pid, name, o = {}) =>
    sign(0.72, o.bg || C.cream, [{ t: String(pid), s: 0.44 }, { t: name, s: 0.22, w: 800 }], { x, y, z, ry: o.ry || 0, ppm: 260 })

  // ---------------------------------------------------------------- the street's houses
  // PID 1 init: a round tower
  {
    K.push({ x: -44, y: Y_UP, z: 33 })
    K.put(PILL(4.6, 5, 0.6, 0.25, 28), shadeHex(C.lilac, -0.1), { wonk: 0.08 })
    K.put(PILL(4.3, 4.5, 11, 0.6, 28), C.lilac, { wonk: 0.18 })
    const cone = new THREE.ConeGeometry(5.3, 5, 28, 4)
    cone.translate(0, 2.5, 0)
    K.put(cone, C.plum, { y: 10.8, wonk: 0.15, lean: 0.02 })
    K.put(BALL(0.6, 10, 8), C.mustard, { y: 16.1 })
    for (let i = 0; i < 3; i++) {
      K.push({ ry: -0.5 + i * 0.5 })
      K.push({ z: 4.25 })
      windowAt(0, 6.5, { w: 1.0, h: 1.6 })
      K.pop()
      K.pop()
    }
    K.push({ z: 4.3 })
    doorAt(0, { col: C.plum })
    K.pop()
    pidDisc(1.8, 3.2, 4.6, 1, 'init')
    K.pop()
  }
  // PID 1312 gabbyd: tall, chatty, with a gramophone horn and a diary on the balcony
  const GAB = { x: -20, z: 38 }
  house({ x: GAB.x, z: GAB.z, w: 9, d: 9, floors: 3, body: C.butter, roof: C.teal, trim: C.cream, cols: 2, chimney: [-2.6, 0.3, 1.2], doorX: 0, doorCol: C.teal, lit: false })
  {
    const H = 3 * 3.4 + 0.7
    K.push({ x: GAB.x, y: Y_UP, z: GAB.z })
    // raised clay letters across the facade
    K.put(TEXT('gabbyd', 0.78, 0.22), C.choc, { y: 3.05, z: 0.12, ao: false })
    pidDisc(1.55, 1.55, 0.35, 1312, 'gabbyd')
    // balcony with the giant open diary
    K.put(RB(5.2, 0.35, 1.6, 0.15), C.cream, { y: 6.9, z: 0.6 })
    for (let i = 0; i < 9; i++) K.put(PILL(0.1, 0.1, 1.0, 0.05, 6), C.cream, { x: -2.4 + i * 0.6, y: 7.2, z: 1.3 })
    K.put(SNAKE([[-2.6, 8.25, 1.35], [2.6, 8.25, 1.35]], 0.12, { seg: 10 }), C.cream)
    // the diary: two splayed pages and a spine
    K.push({ x: 0.9, y: 7.3, z: 0.7, rx: -0.35 })
    K.put(RB(1.0, 0.18, 1.4, 0.06), C.tealD, { x: 0, y: 0 })
    K.put(RB(1.3, 0.12, 1.3, 0.05), '#fbf4e4', { x: -0.62, y: 0.12, rz: 0.12, ao: false })
    K.put(RB(1.3, 0.12, 1.3, 0.05), '#fbf4e4', { x: 0.62, y: 0.12, rz: -0.12, ao: false })
    K.push({ y: 0.26, rx: -Math.PI / 2 })
    label(1.15, 1.15, plate({ shape: 'rect', bg: '#fbf4e4', fg: '#5b4a7a', ring: false, align: 'left', lines: [{ t: 'dear diary,', s: 0.11, w: 600 }, { t: '03:00 wrote 87b', s: 0.09, w: 600 }, { t: '03:00 wrote 87b', s: 0.09, w: 600 }, { t: '03:01 wrote 87b', s: 0.09, w: 600 }, { t: '03:01 ...', s: 0.09, w: 600 }] }), { x: -0.62, ppm: 300 })
    label(1.15, 1.15, plate({ shape: 'rect', bg: '#fbf4e4', fg: '#5b4a7a', ring: false, align: 'left', lines: [{ t: 'still writing!', s: 0.11, w: 600 }, { t: 'fd 3 is my', s: 0.09, w: 600 }, { t: 'favourite pen', s: 0.09, w: 600 }, { t: '...ENOSPC??', s: 0.1, w: 800, c: ACC }] }), { x: 0.62, ppm: 300 })
    K.pop()
    K.pop()
    // gramophone horn on the roof: gabbyd talks to everyone
    {
      const pts = []
      for (let i = 0; i <= 12; i++) {
        const t = i / 12
        pts.push(new THREE.Vector2(0.25 + 2.1 * Math.pow(t, 2.6), t * 3.6))
      }
      const horn = new THREE.LatheGeometry(pts, 24)
      K.put(RB(1.6, 1.2, 1.6, 0.3), C.choc, { x: 2.2, y: H + 1.5, z: -3.4 })
      K.put(horn, C.mustard, { x: 2.2, y: H + 2.5, z: -3.6, rx: 0.9, ao: false, wonk: 0.06 })
      K.put(new THREE.TorusGeometry(2.33, 0.14, 8, 32), '#f0bf4f', { x: 2.2, y: H + 2.5 + 3.6 * Math.cos(0.9) - 0.08, z: -3.6 + 3.6 * Math.sin(0.9) + 0.05, rx: 0.9 - Math.PI / 2, ao: false })
    }
    // speech bubbles puffing out of the horn: gabbyd never stops talking
    for (const [bx, by, bz, txt, r] of [
      [3.2, H + 7.4, -0.6, 'blah', 0.95],
      [1.2, H + 9.3, 0.4, 'log!', 0.8],
      [3.9, H + 10.9, 1.0, '...', 0.7],
    ]) {
      sign(r, '#fffaf0', [{ t: txt, s: 0.4 }], { x: bx, y: by, z: bz, ry: 0.35, ppm: 220, ring: false })
      K.put(BALL(r * 0.28, 8, 6), '#fffaf0', { x: bx - r * 0.7, y: by - r * 0.85, z: bz, sz: 0.5, ao: false })
      K.put(new THREE.CylinderGeometry(0.03, 0.03, 30, 4).translate(0, 15, 0), '#5a5060', { x: bx, y: by + r, z: bz, ao: false, jit: 0 })
    }
    // the fd panel on the east wall (faces +x, into the alley)
    K.push({ x: 4.5, y: 0, z: -3.6, ry: Math.PI / 2 })
    board(2.9, 1.45, C.cream, [{ t: 'fd · 1312', s: 0.3 }], { y: 3.55, z: 0.12, ppm: 220 })
    K.put(RB(3.1, 2.2, 0.25, 0.12), C.choc, { y: 0.65, z: 0.05 })
    for (let i = 0; i < 4; i++) {
      const sx = -1.05 + i * 0.7
      K.put(new THREE.TorusGeometry(0.22, 0.08, 8, 16), C.mustard, { x: sx, y: 1.55, z: 0.22, ao: false })
      sign(0.22, C.cream, [{ t: String(i), s: 0.6 }], { x: sx, y: 2.25, z: 0.22, ppm: 300, t: 0.1, ring: false })
    }
    K.pop()
    K.pop()
    // ENOSPC ticket pinned to the door
    K.push({ x: GAB.x + 0.1, y: Y_UP, z: GAB.z + 0.42, rz: 0.12 })
    board(1.1, 0.62, ACC, [{ t: '-28 ENOSPC', s: 0.32 }, { t: 'no space left on device', s: 0.13, w: 700 }], { y: 1.95, z: 0.03, gloss: true, fg: '#fff4ea', t: 0.06, ppm: 380, shape: 'ticket', ring: false })
    K.put(BALL(0.07, 8, 6), C.mustard, { y: 2.13, z: 0.1, ao: false })
    K.pop()
  }
  // PID 2048: Dee's office: slate-blue, flat roof, striped awning, a hanging "$"
  const DEE = { x: 1, z: 38 }
  house({ x: DEE.x, z: DEE.z, w: 12, d: 9, floors: 2, body: C.slate, roof: C.navy, trim: C.cream, roofType: 'flat', cols: 3, doorX: -3.6, doorCol: C.mustard, lit: true, glass: '#f7d98e' })
  {
    K.push({ x: DEE.x, y: Y_UP, z: DEE.z })
    // striped awning over the big window
    for (let i = 0; i < 8; i++) {
      K.put(RB(0.78, 0.16, 2.2, 0.07), i % 2 ? C.cream : C.mustard, { x: -0.25 + i * 0.75, y: 3.35, z: 1.0, rx: 0.42, ao: false, wonk: 0.02 })
    }
    for (let i = 0; i < 8; i++) K.put(BALL(0.19, 8, 6), i % 2 ? C.cream : C.mustard, { x: -0.25 + i * 0.75, y: 2.86, z: 2.0, ao: false })
    board(5.6, 0.95, C.navy, [{ t: 'DEE · bash · enquiries', s: 0.42 }], { x: 2.4, y: 4.05, z: 0.18, fg: '#f4e8cf', ppm: 220 })
    pidDisc(-5.0, 1.55, 0.3, 2048, 'bash', { bg: C.cream })
    // the hanging prompt sign on a bracket: "~$" and a cursor that blinks
    K.put(SNAKE([[-6.0, 6.2, 0.2], [-6.0, 6.2, 1.4], [-6.0, 5.9, 2.0]], 0.1, { seg: 8 }), C.ink)
    sign(1.05, C.cream, [{ t: '~$  ', s: 0.5 }, { t: 'bash', s: 0.16, w: 800 }], { x: -6.0, y: 4.75, z: 2.0, ry: Math.PI / 2, t: 0.28, ppm: 300, fg: C.navy, back: true })
    K.put(new THREE.TorusGeometry(1.05, 0.1, 8, 32), C.navy, { x: -6.0, y: 4.75, z: 2.0, ry: Math.PI / 2, ao: false })
    // a rooftop water tank on clay legs
    K.put(PILL(1.4, 1.4, 2.4, 0.4, 16), C.choc, { x: 3.5, y: 8.6, z: -5 })
    K.put(new THREE.ConeGeometry(1.6, 1.0, 16).translate(0, 0.5, 0), C.navy, { x: 3.5, y: 11.0, z: -5 })
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.put(PILL(0.15, 0.15, 1.3, 0.06, 6), C.choc, { x: 3.5 + dx, y: 7.5, z: -5 + dz })
    K.pop()
    // the cursor: one cream bar on each face, on for half a second, off for half
    const cur = []
    for (const sd of [1, -1]) {
      const b = RB(0.4, 0.11, 0.14, 0.04)
      b.applyMatrix4(mat4({ x: DEE.x - 6.0 + sd * 0.16, y: Y_UP + 4.66, z: DEE.z + 2.0 - sd * 0.42, ry: Math.PI / 2 }))
      cur.push(b)
    }
    const cursor = dyn(merge(cur), C.navy)
    anim.push((T) => {
      cursor.visible = Math.floor(T * 2) % 2 === 0
    })
  }
  // PID 731 cron: a cuckoo-clock cottage
  house({ x: 24, z: 37, w: 8, d: 8, floors: 2, body: C.mint, roof: C.choc, cols: 2, chimney: [2.2, 0.4, -1], boxes: C.lilac, doorCol: C.plum })
  {
    K.push({ x: 24, y: Y_UP, z: 37.2 })
    const H = 2 * 3.4 + 0.7
    K.put(DISC(1.15, 0.3), C.cream, { y: H + 1.25, z: 0.25 })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      K.put(BALL(0.07, 6, 4), C.ink, { x: Math.cos(a) * 0.9, y: H + 1.25 + Math.sin(a) * 0.9, z: 0.42, ao: false })
    }
    K.put(SNAKE([[0, H + 1.25, 0.45], [0, H + 1.95, 0.45]], 0.06, { seg: 3 }), C.ink, { ao: false })
    K.put(SNAKE([[0, H + 1.25, 0.47], [0.45, H + 1.05, 0.47]], 0.06, { seg: 3 }), C.ink, { ao: false })
    pidDisc(1.75, 1.55, 0.3, 731, 'cron')
    K.pop()
  }
  // PID 880 sshd: a keyed gatehouse
  house({ x: 45, z: 37, w: 9, d: 8, floors: 2, body: C.peach, roof: C.tealD, cols: 2, chimney: [-2.5, 0.3, -1.5], doorCol: C.navy })
  {
    K.push({ x: 45, y: Y_UP, z: 37 })
    pidDisc(1.75, 1.55, 0.3, 880, 'sshd')
    K.put(new THREE.TorusGeometry(0.55, 0.2, 10, 20), C.mustard, { x: 0, y: 8.55, z: 0.5 })
    K.put(RB(1.8, 0.32, 0.32, 0.12), C.mustard, { x: 1.4, y: 8.4, z: 0.5 })
    K.put(RB(0.3, 0.5, 0.3, 0.1), C.mustard, { x: 2.0, y: 7.95, z: 0.5 })
    K.pop()
  }
  // the south side of the street: lower shops facing north
  house({ x: -36, z: 52.5, ry: Math.PI, w: 10, d: 7, floors: 1, body: C.peach, roof: C.plum, cols: 3, doorX: 2.6, doorCol: C.teal, roofH: 2.6 })
  house({ x: -14, z: 52.5, ry: Math.PI, w: 8, d: 7, floors: 2, body: C.cream, roof: C.teal, cols: 2, doorX: -1.8, doorCol: C.plum, roofH: 2.8, chimney: [2, 0.2, 0] })
  house({ x: 10, z: 52.5, ry: Math.PI, w: 11, d: 7, floors: 1, body: C.lilac, roof: C.choc, cols: 3, doorX: 0, doorCol: C.mustard, roofH: 2.4 })
  house({ x: 32, z: 52.5, ry: Math.PI, w: 9, d: 7, floors: 2, body: C.butter, roof: C.navy, cols: 2, doorX: 2, doorCol: C.teal, roofH: 2.8 })
  for (const [x, pid, nm] of [
    [-36, 1203, 'vim'],
    [-14, 1438, 'make'],
    [10, 1701, 'top'],
    [32, 977, 'ssh-agent'],
  ]) {
    K.push({ x, y: Y_UP, z: 52.5, ry: Math.PI })
    pidDisc(-1.0 + (x === -14 ? -0.3 : 0) + (x === 10 ? 1.9 : 0) + (x === 32 ? 0.4 : 0) - (x === -36 ? 0 : 0), 2.55, 0.3, pid, nm)
    K.pop()
  }

  // ---------------------------------------------------------------- street furniture
  const lampSpots = []
  const lamp = (x, z, ry = 0, lean = 0, y = Y_UP) => {
    lampSpots.push([x, z, ry, lean])
    K.push({ x, y, z, ry })
    K.put(PILL(0.45, 0.55, 0.5, 0.15, 12), C.ink, { wonk: 0.04 })
    K.put(PILL(0.13, 0.17, 4.6, 0.06, 8), C.ink, { lean })
    K.put(SNAKE([[lean * 4.6, 4.55, 0], [lean * 4.6 + 0.1, 5.2, 0.2], [lean * 4.6 + 0.5, 5.4, 0.6], [lean * 4.6 + 0.6, 5.0, 0.95]], 0.09, { seg: 12 }), C.ink)
    K.put(RB(0.6, 0.65, 0.6, 0.15), C.ink, { x: lean * 4.6 + 0.6, y: 4.1, z: 1.0 })
    K.put(BALL(0.27, 12, 8), '#ffe7a8', { x: lean * 4.6 + 0.6, y: 4.08, z: 1.0, mat: 'glow', ao: false })
    K.pop()
  }
  lamp(-30, 40.3, Math.PI, 0.02)
  lamp(8.5, 40.3, Math.PI * 1.0, -0.015)
  lamp(13, 40.3, Math.PI, 0.01)
  lamp(35, 40.3, Math.PI, -0.02)
  lamp(-25, 49.7, 0, 0.015)
  lamp(0, 49.7, 0, -0.01)
  lamp(22, 49.7, 0, 0.02)
  // bench
  {
    K.push({ x: -2.5, y: Y_UP, z: 50.6, ry: Math.PI })
    for (let i = 0; i < 3; i++) K.put(RB(3.0, 0.16, 0.34, 0.07), C.teal, { y: 0.75, z: -0.4 + i * 0.38, wonk: 0.02 })
    for (let i = 0; i < 2; i++) K.put(RB(3.0, 0.16, 0.3, 0.07), C.teal, { y: 1.05 + i * 0.35, z: -0.68, rx: -0.15 })
    for (const dx of [-1.3, 1.3]) K.put(RB(0.2, 0.78, 0.9, 0.08), C.ink, { x: dx, z: -0.2 })
    K.pop()
  }
  // street sign at the alley corner
  {
    K.push({ x: -5.4, y: Y_UP, z: 39.6 })
    K.put(PILL(0.12, 0.16, 3.9, 0.06, 8), C.ink, {})
    K.put(BALL(0.2, 8, 6), C.mustard, { y: 3.95 })
    K.push({ y: 3.35, ry: 0.0 })
    board(2.4, 0.5, C.cream, [{ t: '◂ Process Row', s: 0.56 }], { x: 1.0, z: 0.1, t: 0.14, ppm: 260 })
    K.pop()
    K.push({ y: 2.7, ry: -Math.PI / 2 })
    board(2.2, 0.5, C.teal, [{ t: '◂ Syscall Lift 1', s: 0.54 }], { x: -1.0, z: 0.1, t: 0.14, fg: C.cream, ppm: 260 })
    K.pop()
    K.pop()
  }
  // trees and bushes: lumpy balls on sticks
  const tree = (x, z, s = 1, y = Y_UP, col = C.grass2) => {
    K.push({ x, y, z, s })
    K.put(PILL(0.28, 0.38, 3.2, 0.1, 8), C.choc, { wonk: 0.1, lean: (hash(x) - 0.5) * 0.1 })
    for (let i = 0; i < 4; i++) {
      const a = i * 2.3 + x
      K.put(BALL(1.25 + 0.4 * hash(x + i), 12, 9), i === 3 ? shadeHex(col, 0.08) : col, { x: Math.cos(a) * 0.8, y: 3.6 + (i === 3 ? 1.0 : 0.2 * i), z: Math.sin(a) * 0.8, wonk: 0.15 })
    }
    K.pop()
  }
  for (const [x, z, s] of [[-40, 78, 1.3], [-18, 84, 1.1], [8, 80, 1.4], [30, 86, 1.2], [50, 78, 1.0], [-52, 92, 1.2], [18, 96, 1.1], [-8, 98, 1.3], [42, 98, 1.2], [-30, 100, 1.0], [-56, 30, 1.1], [-32, 29, 0.9], [-56, 60, 1.2], [56, 30, 1.0], [56, 60, 1.1], [-47, 66, 0.9], [20, 66, 1.0], [-6, 68, 1.2], [44, 68, 0.9], [34, 26, 0.8], [5, 27, 0.8], [-28, 66, 1.0], [60, 44, 1.1], [58, 52, 0.9]]) tree(x, z, s)
  // green hills close both ends of the street
  for (const sx of [-1]) {
    K.put(BALL(13, 28, 16), C.grass, { x: sx * 68, y: Y_UP - (sx > 0 ? 7 : 4.5), z: 46, sx: sx > 0 ? 0.7 : 1, sy: 0.62, sz: 1.5, wonk: 0.6, ao: false })
    K.put(BALL(13, 28, 16), C.grass2, { x: sx * 70, y: Y_UP - 5, z: 82, sx: 1, sy: 0.7, sz: 1.9, wonk: 0.6, ao: false })
    tree(sx * 59, 42, 1.4, Y_UP + 2.6)
    tree(sx * 61, 51, 1.2, Y_UP + 2.2)
    tree(sx * 57.5, 47, 1.0, Y_UP + 3.0, '#7cb356')
  }
  // grass tufts and clay flowers on the green (instanced)
  {
    const blade = new THREE.ConeGeometry(0.1, 0.55, 5, 1)
    blade.translate(0, 0.27, 0)
    const parts = []
    for (let i = 0; i < 3; i++) parts.push(blade.clone().rotateZ((i - 1) * 0.35).translate((i - 1) * 0.08, 0, 0))
    const tuft = merge(parts)
    tuft.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(tuft.attributes.position.count * 3).fill(1), 3))
    const spots = []
    for (let i = 0; i < 2000; i++) {
      const x = -62 + 124 * hash(i * 1.37)
      const z = Z_WALL + 0.5 + 80 * hash(i * 2.91 + 4)
      if (z > 27.6 && z < 53.5) continue
      spots.push([x, z, i])
    }
    const im = new THREE.InstancedMesh(tuft, M.matte, spots.length)
    const m4 = new THREE.Matrix4(), c = new THREE.Color()
    spots.forEach(([x, z, i], k) => {
      m4.makeRotationY(hash(i * 7) * 6)
      m4.scale(new THREE.Vector3(1, 0.7 + 0.8 * hash(i * 3), 1))
      m4.setPosition(x, Y_UP, z)
      im.setMatrixAt(k, m4)
      c.set(C.grass2).lerp(new THREE.Color('#a9d06e'), hash(i * 11))
      im.setColorAt(k, c)
    })
    im.castShadow = false
    im.receiveShadow = true
    root.add(im)
    const fl = BALL(0.16, 8, 6)
    fl.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(fl.attributes.position.count * 3).fill(1), 3))
    const im2 = new THREE.InstancedMesh(fl, M.matte, 260)
    for (let k = 0; k < 260; k++) {
      const [x, z, i] = spots[(k * 5) % spots.length]
      m4.makeTranslation(x + 0.3, Y_UP + 0.42, z + 0.2)
      im2.setMatrixAt(k, m4)
      c.set(['#fff6e6', '#f4c94e', '#b99ad9', '#f5b48c'][k % 4])
      im2.setColorAt(k, c)
    }
    root.add(im2)
  }

  // ---------------------------------------------------------------- story props on the street (the props shot)
  // the signal box (kill, 62) with a SIGHUP telegram half posted
  {
    K.push({ x: -22.0, y: Y_UP, z: 40.6, ry: 0.4 })
    K.put(PILL(0.62, 0.7, 0.35, 0.12, 16), C.navy, {})
    K.put(PILL(0.55, 0.55, 1.9, 0.2, 18), C.mustard, { y: 0.3, wonk: 0.04 })
    K.put(BALL(0.66, 18, 10).scale(1, 0.55, 1), C.mustard, { y: 2.2 })
    K.put(RB(0.85, 0.12, 0.3, 0.05), C.ink, { y: 1.72, z: 0.5, ao: false })
    board(0.9, 0.4, C.navy, [{ t: 'SIGNALS', s: 0.42 }, { t: 'kill · 62', s: 0.3, w: 700 }], { y: 1.4, z: 0.55, t: 0.06, fg: C.cream, ppm: 380, ring: false })
    // the telegram envelope, half in the slot
    K.push({ y: 1.92, z: 0.6, rx: -0.2, rz: 0.08 })
    K.put(RB(0.8, 0.5, 0.05, 0.03), '#fbf2df', { y: -0.25, z: 0.0, ao: false })
    label(0.76, 0.46, plate({ shape: 'round', bg: '#fbf2df', fg: C.navy, ring: false, lines: [{ t: 'TELEGRAM', s: 0.17 }, { t: 'SIGHUP', s: 0.3 }, { t: 'to PID 1312', s: 0.15, w: 700 }] }), { z: 0.04, ppm: 520 })
    K.put(DISC(0.08, 0.04), C.mustard, { x: 0.27, y: -0.12, z: 0.05, ao: false })
    K.pop()
    K.pop()
  }
  // the disk gauge: a dial on a post, needle jammed at 100%
  {
    K.push({ x: -10.4, y: Y_UP, z: 37.7, ry: -0.2 })
    K.put(PILL(0.16, 0.2, 1.9, 0.08, 8), C.ink, {})
    K.put(PILL(0.98, 0.98, 0.42, 0.18, 28), C.navy, { y: 2.65, rx: Math.PI / 2, z: 0.21 })
    K.push({ y: 2.65, z: 0.645 })
    label(1.62, 1.62, (g, w, h, mode) => {
      const col = mode === 'col'
      g.fillStyle = col ? '#fbf2df' : '#fff'
      g.beginPath()
      g.arc(w / 2, h / 2, w / 2 - 1, 0, Math.PI * 2)
      g.fill()
      const cx = w / 2, cy = h * 0.56, R = w * 0.38
      // the red zone
      g.lineWidth = w * 0.06
      g.strokeStyle = col ? ACC : '#777'
      g.beginPath()
      g.arc(cx, cy, R, -0.35, 0.2)
      g.stroke()
      g.strokeStyle = col ? C.navy : '#000'
      g.lineWidth = w * 0.014
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 1.1 + (i / 10) * Math.PI * 1.3 - Math.PI * 0.2
        const r0 = R * (i % 5 ? 0.86 : 0.78)
        g.beginPath()
        g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
        g.lineTo(cx + Math.cos(a) * R * 1.0, cy + Math.sin(a) * R * 1.0)
        g.stroke()
      }
      if (!col) g.filter = 'blur(2px)'
      g.fillStyle = col ? C.navy : '#000'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `800 ${h * 0.085}px ${FONT}`
      g.fillText('0', cx - R * 0.95, cy + R * 0.42)
      g.fillText('100%', cx + R * 0.86, cy + R * 0.48)
      g.font = `800 ${h * 0.12}px ${FONT}`
      g.fillText('nvme0', cx, h * 0.22)
      g.font = `800 ${h * 0.15}px ${FONT}`
      g.fillStyle = col ? ACC : '#000'
      g.fillText('31G', cx, cy + R * 0.62)
      g.filter = 'none'
    }, { ppm: 420 })
    // the needle: a rolled snake jammed against the stop
    K.put(SNAKE([[0, 0.16, 0.14], [0.54, 0.32, 0.14]], 0.045, { seg: 3 }), ACC, { mat: 'gloss', ao: false })
    K.put(BALL(0.11, 8, 6), C.ink, { y: 0.16, z: 0.14, ao: false })
    K.pop()
    K.pop()
  }
  // the ring buffer printer: a receipt printer with a tongue of dmesg
  let tapeTex = null
  {
    K.push({ x: -15.9, y: Y_UP, z: 39.6, ry: 0.1 })
    for (const dx of [-0.8, 0.8]) for (const dz of [-0.4, 0.4]) K.put(PILL(0.1, 0.13, 0.9, 0.05, 6), C.ink, { x: dx, z: dz })
    K.put(RB(2.2, 1.2, 1.2, 0.32), C.teal, { y: 0.8, wonk: 0.04 })
    K.put(RB(1.5, 0.12, 0.2, 0.05), C.ink, { y: 1.42, z: 0.6, ao: false })
    // the ring itself, on the side: a buffer that wraps
    K.put(new THREE.TorusGeometry(0.5, 0.15, 10, 28), C.mustard, { x: -1.15, y: 1.35, ry: Math.PI / 2, ao: false })
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      K.put(RB(0.18, 0.18, 0.12, 0.05), i === 2 ? ACC : C.cream, { x: -1.32, y: 1.26 + Math.sin(a) * 0.5, z: Math.cos(a) * 0.5, ry: Math.PI / 2, rx: a, mat: i === 2 ? 'gloss' : 'matte', ao: false })
    }
    // the display: the latest line, pressed big enough to read
    for (const dx of [-1.0, 1.0]) K.put(PILL(0.07, 0.08, 0.6, 0.03, 6), C.ink, { x: dx, y: 2.0, z: -0.1 })
    board(2.5, 0.78, '#fbf6ea', [{ t: '[51840.426295] gabbyd[1312]:', s: 0.2, w: 700, c: '#7c6f8f' }, { t: 'write failed: -28 ENOSPC', s: 0.25, c: ACC }], { y: 2.95, z: -0.1, t: 0.16, ppm: 520, ring: false })
    K.put(RB(2.7, 0.18, 0.4, 0.08), C.teal, { y: 3.34, z: -0.1 })
    board(1.0, 0.32, C.cream, [{ t: 'dmesg', s: 0.62 }], { x: 0.45, y: 1.12, z: 0.62, t: 0.06, ppm: 400, ring: false })
    K.pop()
    // the paper tape: a ribbon from the slot curling onto the cobbles
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 2048
    const g = cv.getContext('2d')
    g.fillStyle = '#fbf6ea'
    g.fillRect(0, 0, 512, 2048)
    const lines = [
      ['[51840.421907]', 'EXT4-fs (nvme0n1p2):'],
      ['', 'free blocks: 0'],
      ['[51840.426295]', 'gabbyd[1312]: write'],
      ['', 'failed: -28 ENOSPC', true],
      ['[51840.431118]', 'logrotate: unlink'],
      ['', '/var/log/gabbyd.log'],
      ['[51840.433402]', 'inode 4127: nlink 0,'],
      ['', 'still open (fd 3)', true],
      ['[51840.440017]', 'nvme0n1: 100% used'],
    ]
    let y = 40
    for (let rep = 0; rep < 2; rep++)
      for (const [a, b, red] of lines) {
        g.fillStyle = '#7c6f8f'
        g.font = `700 34px ${FONT}`
        if (a) g.fillText(a, 26, y)
        y += a ? 40 : 0
        g.fillStyle = red ? ACC : '#3a2a40'
        g.font = `800 40px ${FONT}`
        g.fillText(b, 26, y)
        y += 58
        if (y > 2000) break
      }
    tapeTex = new THREE.CanvasTexture(cv)
    tapeTex.colorSpace = THREE.SRGBColorSpace
    tapeTex.wrapT = THREE.RepeatWrapping
    tapeTex.anisotropy = 8
    // ribbon geometry: v runs along the tape
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, 1.42, 0.66],
        [0, 1.15, 0.95],
        [0, 0.55, 1.15],
        [0, 0.12, 1.45],
        [0.05, 0.05, 2.2],
        [0.15, 0.3, 2.6],
        [0.1, 0.55, 2.3],
        [0.0, 0.25, 2.0],
        [-0.05, 0.06, 2.4],
      ].map((p) => new THREE.Vector3(...p)),
    )
    const N = 60, hw = 0.36
    const P = [], U = [], I = []
    for (let i = 0; i <= N; i++) {
      const t = i / N
      const p = curve.getPoint(t)
      P.push(p.x - hw, p.y, p.z, p.x + hw, p.y, p.z)
      U.push(0, 1 - t * 2.2, 1, 1 - t * 2.2)
      if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const tg = new THREE.BufferGeometry()
    tg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
    tg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2))
    tg.setIndex(I)
    tg.computeVertexNormals()
    const tm = new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.85, side: THREE.DoubleSide })
    const tape = new THREE.Mesh(tg, tm)
    tape.position.set(-15.9, Y_UP, 39.6)
    tape.rotation.y = 0.1
    tape.castShadow = true
    tape.receiveShadow = true
    root.add(tape)
    anim.push((T) => {
      tapeTex.offset.y = -T * 0.06
    })
  }

  // ================================================================ THE BOUNDARY: the Coil Wall and its syscall lifts
  {
    const NC = Math.round((Y_UP - 0.95) / 1.74) + 1
    const lo = new THREE.Color(C.kfloor), hi = new THREE.Color('#efd9a3'), c = new THREE.Color()
    for (let i = 0; i < NC; i++) {
      const y = 0.95 + i * 1.74
      const pts = []
      for (let x = -64; x <= 64.01; x += 4) pts.push([x, y + 0.12 * Math.sin(x * 0.4 + i), Z_WALL - 1.0 + 0.22 * Math.sin(x * 0.27 + i * 1.7)])
      c.copy(lo).lerp(hi, i / (NC - 1))
      if (i % 2) c.multiplyScalar(0.9)
      K.put(SNAKE(pts, 1.0, { seg: 128, radial: 12 }), '#' + c.getHexString(), { ao: false, jit: 0.02 })
    }
    // a pressed plaque on the kernel face of the wall
    K.push({ x: 0, y: 0, z: Z_WALL - 2.5, ry: Math.PI })
    board(9, 2.8, C.cream, [{ t: '▲ RING 3 · user space', s: 0.28 }, { t: '▼ RING 0 · kernel', s: 0.28, c: C.plum }], { y: 11.2, t: 0.35, rule: true, ppm: 200 })
    // pegs it hangs from
    for (const dx of [-3.6, 3.6]) K.put(BALL(0.32, 10, 8), C.mustard, { x: dx, y: 12.25, z: 0.25, ao: false })
    K.pop()
  }
  const LIFTS = [
    { x: -50, n: 62, name: 'kill', phase: 0.3 },
    { x: -7, n: 1, name: 'write', phase: -0.6 },
    { x: 7, n: 257, name: 'openat', phase: 2.6 },
    { x: 36, n: 0, name: 'read', phase: 4.0 },
  ]
  const cages = []
  for (const L of LIFTS) {
    const zc = Z_WALL - 3.4
    K.push({ x: L.x, y: 0, z: zc })
    for (const dx of [-2.1, 2.1]) {
      // twisted two-tone rope columns, rolled from mustard and chocolate
      twist([[dx, 0.2, 0], [dx, Y_UP + 4.4, 0]], 0.3, 0.24, 0.42, [C.mustard, C.choc], { radial: 8 })
      K.put(PILL(0.75, 0.85, 0.6, 0.2, 12), C.choc, { x: dx, y: 0 })
    }
    K.put(RB(5.2, 0.8, 1.0, 0.3), C.choc, { y: Y_UP + 4.2, wonk: 0.08 })
    K.put(GEAR(1.0, 10, 0.35, 0.25), C.mustard, { y: Y_UP + 5.6, ao: false })
    // signs: bottom and top
    {
      // the number over the lift door: a big pressed disc slung from a rolled crossbar
      const sy = 8.6, sz = -1.85, sx = L.x < 0 ? 1.0 : -1.0
      K.put(SNAKE([[-2.3, sy + 2.2, sz + 0.2], [0, sy + 2.05, sz - 0.05], [2.3, sy + 2.2, sz + 0.2]], 0.2, { seg: 12 }), C.choc)
      for (const hx of [-0.9, 0.9]) K.put(SNAKE([[sx + hx, sy + 2.05, sz - 0.05], [sx + hx * 0.8, sy + 1.4, sz - 0.05]], 0.05, { seg: 2, radial: 5 }), C.ink, { ao: false })
      const sry = Math.PI + (L.x < 0 ? -0.6 : 0.6)
      sign(1.6, C.cream, [{ t: String(L.n), s: 0.44 }, { t: L.name, s: 0.3 }], { x: sx, y: sy, z: sz, ry: sry, ppm: 200, back: true })
      K.put(new THREE.TorusGeometry(1.6, 0.14, 8, 36), C.mustard, { x: sx, y: sy, z: sz, ry: sry, ao: false })
    }
    // the landing bridge at the top
    K.put(RB(3.6, 0.35, 2.8, 0.12), C.kerb, { y: Y_UP - 0.35, z: 2.3 })
    K.pop()
    // the top gate on Process Row, with its privilege barrier arm
    K.push({ x: L.x, y: Y_UP, z: Z_WALL + 2.2 })
    for (const dx of [-2.1, 2.1]) K.put(PILL(0.3, 0.38, 3.6, 0.12, 10), C.choc, { x: dx, wonk: 0.05 })
    K.put(SNAKE([[-2.1, 3.5, 0], [-1.2, 4.6, 0], [0, 4.95, 0], [1.2, 4.6, 0], [2.1, 3.5, 0]], 0.2, { seg: 20 }), C.choc)
    sign(0.85, C.cream, [{ t: String(L.n), s: 0.44 }, { t: L.name, s: 0.21 }], { y: 5.4, z: 0.12, ppm: 260 })
    sign(0.85, C.cream, [{ t: String(L.n), s: 0.44 }, { t: L.name, s: 0.21 }], { y: 5.4, z: -0.12, ry: Math.PI, ppm: 260 })
    K.put(SNAKE([[-1.9, 1.15, 0.35], [1.6, 1.15, 0.35]], 0.11, { seg: 8 }), ACC, { mat: 'gloss', ao: false })
    for (let i = 0; i < 3; i++) K.put(RB(0.4, 0.24, 0.26, 0.1), '#fff4ea', { x: -1.3 + i * 1.1, y: 1.03, z: 0.35, mat: 'gloss', ao: false })
    K.put(BALL(0.24, 10, 8), C.ink, { x: -1.95, y: 1.15, z: 0.35, ao: false })
    K.pop()
    // the cage (animated)
    const parts = []
    const gs = []
    const add = (g, col, m) => {
      const cc = new THREE.Color(col)
      const geo = g.index ? g.toNonIndexed() : g
      for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k)
      if (m) geo.applyMatrix4(m)
      const a = new Float32Array(geo.attributes.position.count * 3)
      for (let i = 0; i < a.length; i += 3) {
        a[i] = cc.r
        a[i + 1] = cc.g
        a[i + 2] = cc.b
      }
      geo.setAttribute('color', new THREE.BufferAttribute(a, 3))
      gs.push(geo)
    }
    add(RB(3.4, 0.35, 2.8, 0.14), C.mustard)
    add(RB(3.4, 0.3, 2.8, 0.14), C.mustard, mat4({ y: 2.75 }))
    for (let i = 0; i < 7; i++) {
      const x = -1.55 + i * (3.1 / 6)
      add(SNAKE([[x, 0.3, 1.3], [x + 0.03, 1.5, 1.32], [x, 2.75, 1.3]], 0.07, { seg: 6, radial: 6 }), C.mustard)
      add(SNAKE([[x, 0.3, -1.3], [x, 2.75, -1.3]], 0.07, { seg: 4, radial: 6 }), C.mustard)
    }
    for (const x of [-1.6, 1.6]) for (let i = 0; i < 5; i++) add(SNAKE([[x, 0.3, -1.3 + i * 0.65], [x, 2.75, -1.3 + i * 0.65]], 0.07, { seg: 4, radial: 6 }), C.mustard)
    // a ticket in the cage door
    add(RB(0.7, 0.4, 0.06, 0.03), '#fbf2df', mat4({ x: 0.6, y: 1.5, z: -1.42 }))
    const geo = merge(gs)
    const cage = new THREE.Mesh(geo, M.matteLocal)
    cage.castShadow = true
    cage.receiveShadow = true
    cage.position.set(L.x, 0, Z_WALL - 3.4)
    root.add(cage)
    // the rope is part of the cage: clip it at the pulley by scaling nothing: simply let it pass behind the beam
    const rg = new THREE.CylinderGeometry(0.09, 0.09, 1, 6, 1, true).translate(0, 0.5, 0)
    const rc = new Float32Array(rg.attributes.position.count * 3).fill(0.92)
    rg.setAttribute('color', new THREE.BufferAttribute(rc, 3))
    const rope = new THREE.Mesh(rg, M.matteLocal)
    rope.position.set(L.x, 0, Z_WALL - 3.4)
    rope.castShadow = true
    root.add(rope)
    cages.push({ cage, rope, L })
  }
  anim.push((T) => {
    for (const { cage, rope, L } of cages) {
      const s = 0.5 + 0.5 * Math.sin(T * 0.22 + L.phase)
      cage.position.y = 0.35 + (Y_UP - 0.35) * (s * s * (3 - 2 * s))
      rope.position.y = cage.position.y + 3.0
      rope.scale.y = Math.max(0.1, Y_UP + 5.0 - rope.position.y)
    }
  })
  // the ticket machine at the top of lift 1 (props): it issues a syscall ticket
  {
    K.push({ x: -8.4, y: Y_UP, z: 36.8, ry: -0.3 })
    K.put(RB(1.0, 1.7, 0.8, 0.3), C.teal, { wonk: 0.04 })
    K.put(BALL(0.5, 12, 8).scale(1, 0.7, 0.8), C.teal, { y: 1.75 })
    board(0.72, 0.36, C.cream, [{ t: 'TICKETS', s: 0.5 }], { y: 1.45, z: 0.42, t: 0.05, ppm: 380, ring: false })
    K.put(RB(0.55, 0.06, 0.12, 0.02), C.ink, { y: 1.06, z: 0.4, ao: false })
    K.push({ y: 1.04, z: 0.47, rx: 0.25 })
    K.put(RB(0.5, 0.62, 0.03, 0.015), '#fbf2df', { y: -0.62, ao: false })
    label(0.48, 0.6, plate({ shape: 'ticket', bg: '#fbf2df', fg: C.ink, ring: false, lines: [{ t: 'SYSCALL', s: 0.11 }, { t: '1', s: 0.3 }, { t: 'write', s: 0.13 }, { t: '(3, buf, 87)', s: 0.09, w: 700 }] }), { y: -0.31, z: 0.02, ppm: 600 })
    K.pop()
    K.pop()
  }

  // ================================================================ THE KERNEL: the Clay Works
  // flagstone plaza discs (instanced) around the VFS and paths
  {
    const st = new THREE.CylinderGeometry(0.62, 0.68, 0.16, 9)
    st.translate(0, 0.08, 0)
    st.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(st.attributes.position.count * 3).fill(1), 3))
    const spots = []
    for (let ring = 0; ring < 6; ring++) {
      const R = 10 + ring * 1.35
      const n = Math.floor((2 * Math.PI * R) / 1.4)
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + ring * 0.3
        spots.push([-34 + Math.cos(a) * R, 4 + Math.sin(a) * R, ring * 100 + k])
      }
    }
    // paths from the lift feet
    for (const L of LIFTS) for (let z = Z_WALL - 6; z > 4; z -= 1.35) spots.push([L.x + 0.6 * Math.sin(z * 0.5), z, L.x * 10 + z])
    for (let x = -20; x < 44; x += 1.35) spots.push([x, 15 + 0.5 * Math.sin(x * 0.4), x * 3.1])
    const im = new THREE.InstancedMesh(st, M.matte, spots.length)
    const m4 = new THREE.Matrix4(), c = new THREE.Color()
    spots.forEach(([x, z, h], i) => {
      m4.makeRotationY(hash(h) * 3)
      m4.setPosition(x, 0.02, z)
      im.setMatrixAt(i, m4)
      c.set(C.kwall).lerp(new THREE.Color('#e9e0f4'), hash(h * 3.3))
      im.setColorAt(i, c)
    })
    im.receiveShadow = true
    root.add(im)
  }
  // ---------------------------------------------------------------- VFS: the drum with the giant rolled "/"
  const VFS = { x: -34, z: 2 }
  {
    K.push({ x: VFS.x, y: 0, z: VFS.z })
    K.put(PILL(8.6, 9.2, 0.8, 0.3, 40), shadeHex(C.teal, -0.12), { wonk: 0.1 })
    K.put(PILL(8.0, 8.3, 8.5, 0.9, 40), C.teal, { y: 0.6, wonk: 0.22 })
    for (const y of [3.4, 6.6]) K.put(new THREE.TorusGeometry(8.2, 0.28, 10, 64).rotateX(Math.PI / 2), C.mustard, { y, ao: false, wonk: 0.08 })
    const dome = new THREE.SphereGeometry(8.2, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2)
    dome.scale(1, 0.55, 1)
    K.put(dome, C.cream, { y: 8.9, wonk: 0.2 })
    // the root: a big pressed disc stood upright in the dome, "/" modelled on both faces
    K.put(PILL(3.0, 3.4, 0.9, 0.35, 28), C.cream, { y: 12.4, ao: false, wonk: 0.08 })
    K.push({ y: 16.9, ry: 1.05 })
    K.put(DISC(3.6, 0.9, 40), C.mustard, { wonk: 0.12 })
    K.put(new THREE.TorusGeometry(3.6, 0.28, 10, 48), shadeHex(C.mustard, -0.08), { ao: false, wonk: 0.05 })
    for (const sd of [1, -1]) {
      const sl = TEXT('/', 5.2, 0.7)
      sl.computeBoundingBox()
      sl.translate(0, -(sl.boundingBox.max.y + sl.boundingBox.min.y) / 2, 0)
      K.put(sl, C.plum, { z: sd * 0.38, ry: sd > 0 ? 0 : Math.PI, ao: false, wonk: 0.04 })
    }
    K.pop()
    // the arched door and round windows
    K.push({ z: 8.25 })
    K.put(ARCH(3.4, 4.6, 0.3), C.cream, { y: 0.6 })
    K.put(ARCH(2.7, 4.1, 0.3), C.plum, { y: 0.6, z: 0.22 })
    K.pop()
    for (const a of [-0.75, 0.75, -1.5, 1.5]) {
      K.push({ ry: a })
      K.put(DISC(0.95, 0.4), C.cream, { y: 5.2, z: 8.2 })
      K.put(DISC(0.7, 0.4), C.glass, { y: 5.2, z: 8.33, ao: false })
      K.pop()
    }
    K.push({ ry: 0.42 })
    board(4.2, 1.5, C.cream, [{ t: 'VFS', s: 0.44 }, { t: 'paths resolved here', s: 0.2, w: 700 }], { y: 7.5, z: 8.35, ppm: 220 })
    K.pop()
    K.pop()
  }
  // the Path Tree: path components hang from rolled branches
  {
    K.push({ x: -36, y: 0, z: 15.5 })
    K.put(PILL(0.9, 1.4, 0.8, 0.3, 12), C.choc, { wonk: 0.15 })
    K.put(SNAKE([[0, 0.5, 0], [0.2, 3, 0], [-0.1, 5.5, 0]], 0.45, { seg: 12 }), C.choc, { wonk: 0.08 })
    sign(0.75, C.mustard, [{ t: '/', s: 0.7 }], { y: 6.4, z: 0.1, ppm: 220 })
    const br = (pts, r = 0.22) => K.put(SNAKE(pts, r, { seg: 14 }), C.choc, { wonk: 0.05 })
    br([[-0.1, 5.2, 0], [-1.6, 6.0, 0], [-3.2, 6.6, 0]])
    br([[0, 4.6, 0], [1.8, 5.3, 0], [3.4, 5.6, 0]])
    br([[0, 3.2, 0], [-2.0, 3.6, 0.1], [-3.6, 3.6, 0.2]])
    const hang = (x, y, txt, col = C.cream, fg = C.ink, w = 1.6) => {
      K.put(SNAKE([[x, y + 0.85, 0.05], [x, y + 0.25, 0.05]], 0.04, { seg: 3, radial: 5 }), C.ink, { ao: false })
      board(w, 0.55, col, [{ t: txt, s: 0.55 }], { x, y: y, z: 0.05, t: 0.12, ppm: 260, fg, ring: false })
    }
    hang(-3.2, 5.6, 'var')
    hang(3.4, 4.6, 'home')
    hang(-3.6, 2.6, 'proc')
    // var -> log twig, with gabbyd.log missing (only the snapped string is left)
    br([[-3.2, 5.0, 0.3], [-4.6, 4.6, 0.5], [-5.6, 4.4, 0.6]], 0.15)
    hang(-5.6, 3.4, 'log', C.mint)
    br([[-5.6, 2.8, 0.7], [-6.8, 2.5, 0.8], [-8.0, 2.3, 0.9]], 0.12)
    K.put(SNAKE([[-8.0, 2.2, 0.95], [-8.05, 1.7, 0.98], [-7.9, 1.45, 1.05]], 0.035, { seg: 4, radial: 5 }), C.ink, { ao: false })
    K.put(SNAKE([[-6.8, 2.4, 0.85], [-6.8, 1.9, 0.85]], 0.035, { seg: 3, radial: 5 }), C.ink, { ao: false })
    board(2.2, 0.5, C.cream, [{ t: 'syslog', s: 0.55 }], { x: -6.8, y: 1.62, z: 0.85, t: 0.1, ppm: 260, ring: false })
    K.pop()
  }
  // ---------------------------------------------------------------- the Inode Yard
  const YARD = []
  const yardRows = [8.5, -2.5, -13.5]
  const yardCols = [2, 11, 20, 29, 38]
  let ino = 2201
  yardRows.forEach((z, r) => {
    yardCols.forEach((x, c) => {
      const del = r === 0 && c === 0
      YARD.push({ x: x + (r % 2) * 0.8 + (del ? 1.2 : 0), z, del, ino: del ? 4127 : ino, links: del ? 0 : 1 + ((r * 5 + c) % 3 === 0 ? 1 : 0) })
      ino += 13 + r * 7 + c * 3
    })
  })
  const fdTarget = new THREE.Vector3()
  for (const Hs of YARD) {
    const { x, z, del } = Hs
    const body = del ? C.unpainted : [C.cream, C.peach, C.mint, C.sky, C.lilac][Math.floor(hash(x * 3 + z) * 5)]
    const roof = del ? '#b9b1a6' : [C.teal, C.choc, C.plum, C.navy][Math.floor(hash(x + z * 7) * 4)]
    if (!del) {
      K.push({ x, y: 0, z })
      K.put(RB(4.4, 3.4, 4.2, 0.4), body, { z: -2.1, wonk: 0.15, lean: (hash(x + z) - 0.5) * 0.05 })
      K.put(GABLE(5.0, 2.0, 5.0, 0.25), roof, { y: 3.3, z: -2.1, wonk: 0.1 })
      K.put(ARCH(1.2, 2.3, 0.14), C.choc, { y: 0, z: 0.05, x: -0.8 })
      windowAt(1.1, 1.3, { w: 0.9, h: 1.0 })
      // the inode tag on a stake
      K.put(PILL(0.07, 0.08, 1.6, 0.03, 6), C.ink, { x: 1.9, z: 1.3 })
      board(1.5, 0.8, C.cream, [{ t: `ino ${Hs.ino}`, s: 0.34 }, { t: `links ${Hs.links}`, s: 0.3, w: 700 }], { x: 1.9, y: 1.85, z: 1.35, t: 0.12, ppm: 300, ring: false })
      K.pop()
    } else {
      // the deleted-yet-open file: no name, no links, swollen with 31G of diary,
      // held up only by gabbyd's fd 3
      K.push({ x, y: 0, z, ry: 0.75 })
      K.put(RB(6.2, 5.4, 5.6, 0.7), body, { z: -2.8, wonk: 0.45, lean: 0.06 })
      K.put(GABLE(6.8, 2.6, 6.4, 0.3), roof, { y: 5.25, z: -2.8, wonk: 0.3, rz: -0.05 })
      // the door, boarded with a glossy cherry X
      K.put(ARCH(1.5, 2.4, 0.14), '#8f8579', { y: 0, z: 0.05, x: -1.2 })
      K.put(SNAKE([[-2.1, 0.2, 0.45], [-1.2, 1.4, 0.5], [-0.3, 2.6, 0.45]], 0.16, { seg: 8 }), ACC, { mat: 'gloss', ao: false })
      K.put(SNAKE([[-2.1, 2.6, 0.5], [-1.2, 1.4, 0.55], [-0.3, 0.2, 0.5]], 0.16, { seg: 8 }), ACC, { mat: 'gloss', ao: false })
      // diary pages bursting from the windows
      for (let i = 0; i < 9; i++) {
        const wx = 1.4 + (hash(i * 3.1) - 0.5) * 1.6
        const wy = 2.6 + (i % 3) * 0.6
        K.put(RB(0.9, 0.06, 1.1, 0.03), '#fbf4e4', { x: wx, y: wy, z: 0.4 + hash(i) * 0.5, rx: (hash(i * 1.7) - 0.5) * 1.2, rz: (hash(i * 2.3) - 0.5) * 1.4, ao: false })
      }
      K.put(RB(2.0, 1.7, 0.2, 0.1), '#8f8579', { x: 1.4, y: 2.4, z: 0.02 })
      // bulging seams: rolled lumps where it has been stuffed past full
      for (let i = 0; i < 5; i++) K.put(BALL(0.7, 10, 8), body, { x: 3.1, y: 1 + i * 0.9, z: -1 - hash(i) * 3, sx: 0.5, wonk: 0.1 })
      // tied up like a parcel in glossy cherry: unlinked, awaiting its last close
      {
        const bx = 3.55, bz = 3.25, by = 2.3
        const loop = [[-bx, by, 0.5], [bx, by, 0.5], [bx, by + 0.05, -2.8 - bz], [-bx, by, -2.8 - bz], [-bx, by, 0.5]]
        K.put(SNAKE(loop.map((q) => new THREE.Vector3(...q)), 0.3, { seg: 80, radial: 10 }), ACC, { mat: 'gloss', ao: false })
        K.put(SNAKE([[0.6, 0.2, 0.55], [0.6, 5.5, 0.6], [0.6, 8.05, -2.8], [0.6, 5.5, -6.2], [0.6, 0.2, -6.15]], 0.3, { seg: 60, radial: 10 }), ACC, { mat: 'gloss', ao: false })
        // the bow on the ridge: two fat loops, a knot and two tails down the roof
        for (const s2 of [-1, 1]) {
          const lp = new THREE.TorusGeometry(0.95, 0.34, 10, 24)
          lp.scale(1.25, 0.8, 0.7)
          K.put(lp, ACC, { x: 0.6 + s2 * 1.25, y: 8.55, z: -2.8, rz: s2 * 0.42, ry: s2 * 0.25, mat: 'gloss', ao: false })
          K.put(SNAKE([[0.6 + s2 * 0.2, 8.1, -2.5], [0.6 + s2 * 0.8, 7.3, -1.6], [0.6 + s2 * 1.3, 6.6, -0.8], [0.6 + s2 * 1.6, 6.3, -0.4]], 0.24, { seg: 16 }), ACC, { mat: 'gloss', ao: false, sz: 1 })
        }
        K.put(BALL(0.55, 14, 10), ACC, { x: 0.6, y: 8.45, z: -2.8, sx: 1.0, sy: 0.9, sz: 0.8, mat: 'gloss', ao: false })
      }
      // the tag, in glossy cherry
      K.put(PILL(0.1, 0.12, 2.4, 0.04, 6), C.ink, { x: 3.2, z: 1.7 })
      board(2.6, 1.4, ACC, [{ t: 'ino 4127', s: 0.3 }, { t: 'links 0', s: 0.36 }], { x: 3.2, y: 2.7, z: 1.75, t: 0.16, gloss: true, fg: '#fff4ea', ppm: 320, ring: false })
      // its name plate, pulled off by logrotate, lies in the dirt
      K.push({ x: 0.6, y: 0.12, z: 2.2, rx: -Math.PI / 2 + 0.1, rz: 0.4 })
      board(2.6, 0.55, C.cream, [{ t: 'gabbyd.log', s: 0.6 }], { t: 0.1, ppm: 300, ring: false })
      K.pop()
      K.put(BALL(0.18, 8, 6), C.mustard, { x: -0.9, y: 1.25, z: 0.3, ao: false })
      K.pop()
      // where fd 3 ties on: the chimney
      K.push({ x, y: 0, z, ry: 0.75 })
      K.put(RB(1.0, 2.2, 1.0, 0.25), '#b9b1a6', { x: -1.7, y: 6.0, z: -2.0, wonk: 0.06 })
      K.pop()
      fdTarget.set(-1.7, 7.5, -2.0).applyMatrix4(mat4({ x, y: 0, z, ry: 0.75 }))
    }
  }
  // the yard fence: a rolled rail on posts
  {
    const fz = 12.2
    for (const [fx0, fx1] of [[17.0, 41.5]]) {
      for (let x = fx0; x <= fx1 + 0.01; x += 2.4) K.put(PILL(0.16, 0.2, 1.4, 0.07, 6), C.cream, { x, z: fz, wonk: 0.03 })
      K.put(SNAKE([[fx0, 1.2, fz], [(fx0 + fx1) / 2, 1.15, fz + 0.1], [fx1, 1.2, fz]], 0.11, { seg: 40 }), C.cream, { ao: false })
    }
    K.push({ x: 27.5, y: 0, z: fz + 0.3 })
    K.put(PILL(0.12, 0.14, 2.6, 0.05, 6), C.ink, { x: -1.3 })
    K.put(PILL(0.12, 0.14, 2.6, 0.05, 6), C.ink, { x: 1.3 })
    board(3.4, 0.9, C.plum, [{ t: 'INODE YARD', s: 0.5 }], { y: 2.5, z: 0.1, fg: C.cream, ppm: 240 })
    K.pop()
  }
  // ---------------------------------------------------------------- the fd 3 string: gabbyd's fd panel, over the wall, to the deleted house
  {
    const a = new THREE.Vector3(GAB.x + 4.5 + 0.3, Y_UP + 1.55, GAB.z - 3.6 - 1.05) // socket 3
    const pts = [
      a,
      new THREE.Vector3(a.x + 0.7, a.y - 0.9, a.z + 0.2),
      new THREE.Vector3(a.x + 1.3, Y_UP + 0.35, a.z - 1.0),
      new THREE.Vector3(a.x + 1.5, Y_UP + 0.3, Z_WALL + 5),
      new THREE.Vector3(a.x + 1.7, Y_UP + 1.6, Z_WALL + 0.6),
      new THREE.Vector3(a.x + 2.6, Y_UP + 1.8, Z_WALL - 1.0),
      new THREE.Vector3(a.x + 5.5, Y_UP - 4.0, Z_WALL - 5),
      new THREE.Vector3((a.x + fdTarget.x) / 2 + 2, 10.5, (Z_WALL - 6 + fdTarget.z) / 2),
      new THREE.Vector3(fdTarget.x - 1.8, fdTarget.y + 1.4, fdTarget.z + 0.8),
      new THREE.Vector3(fdTarget.x - 0.62, fdTarget.y, fdTarget.z),
    ]
    twist(pts, 0.17, 0.13, 1.0, [C.butter, '#fff6e2'])
    // forked clay prop sticks hold it up in the alley and at the wall top
    for (const [px, pz, ph] of [[a.x + 1.5, Z_WALL + 4.6, 0.3], [a.x + 1.7, Z_WALL + 0.6, 1.6]]) {
      K.put(PILL(0.08, 0.1, ph + 0.2, 0.04, 6), C.choc, { x: px, y: Y_UP, z: pz })
    }
    // the tie at the chimney, and an "fd 3" tag hanging off the string
    K.put(new THREE.TorusGeometry(0.7, 0.2, 8, 20).rotateX(Math.PI / 2), C.butter, { x: fdTarget.x, y: fdTarget.y - 0.1, z: fdTarget.z, ao: false })
    K.put(new THREE.TorusGeometry(0.7, 0.2, 8, 20).rotateX(Math.PI / 2), '#fff6e2', { x: fdTarget.x, y: fdTarget.y - 0.5, z: fdTarget.z, ao: false })
    const tg = pts[7]
    K.put(SNAKE([[tg.x, tg.y - 0.1, tg.z], [tg.x, tg.y - 0.95, tg.z]], 0.05, { seg: 3, radial: 5 }), C.ink, { ao: false })
    sign(0.8, C.butter, [{ t: 'fd 3', s: 0.46 }], { x: tg.x, y: tg.y - 1.75, z: tg.z, ppm: 300, ry: 0.5 })
    // fds 0, 1, 2 go down into a manhole of /dev/null-ish pipes by the alley wall
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Vector3(GAB.x + 4.5 + 0.3, Y_UP + 1.55, GAB.z - 3.6 + 1.05 - i * 0.7)
      K.put(SNAKE([s, [s.x + 0.5, s.y - 0.8, s.z], [s.x + 0.6, Y_UP + 0.2, s.z - 1.5 - i * 0.3], [s.x + 0.2, Y_UP + 0.15, Z_WALL + 3.6]], 0.1, { seg: 30, radial: 6 }), [C.lilac, C.mint, C.peach][i], { ao: false })
    }
    K.put(PILL(0.9, 0.9, 0.25, 0.1, 16), C.ink, { x: GAB.x + 4.8, y: Y_UP, z: Z_WALL + 3.4 })
  }
  // ---------------------------------------------------------------- the scheduler: a clock machine of turning gears
  const gears = []
  const SCH = { x: -6, z: -20 }
  {
    K.push({ x: SCH.x, y: 0, z: SCH.z })
    K.put(PILL(6.5, 7.2, 3.6, 0.8, 32), C.plum, { wonk: 0.2 })
    K.put(RB(7.2, 18, 6.4, 1.2), C.tealD, { y: 3.2, wonk: 0.3, lean: 0.015 })
    K.put(GABLE(8.2, 3.8, 7.6, 0.4), C.plum, { y: 21.0, wonk: 0.2 })
    K.put(BALL(0.8, 12, 8), C.mustard, { y: 25.3 })
    // the clock face
    K.put(DISC(3.0, 0.5), C.cream, { y: 16.0, z: 3.3 })
    K.put(new THREE.TorusGeometry(3.0, 0.3, 10, 40), C.mustard, { y: 16.0, z: 3.5, ao: false })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      K.put(BALL(i % 3 ? 0.14 : 0.24, 8, 6), C.ink, { x: Math.cos(a) * 2.45, y: 16 + Math.sin(a) * 2.45, z: 3.6, ao: false })
    }
    board(3.6, 1.2, C.cream, [{ t: 'sched', s: 0.56 }], { y: 11.4, z: 3.25, ppm: 220 })
    // run-queue doors at the base
    for (const dx of [-3.8, 0, 3.8]) K.put(ARCH(1.6, 2.6, 0.2), C.mustard, { x: dx, y: 0, z: 6.2 })
    K.pop()
    // the hands (animated) and gears (animated)
    const mkMesh = (geo, col, pos, rot = [0, 0, 0]) => {
      const g = geo.index ? geo.toNonIndexed() : geo
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
      const cc = new THREE.Color(col)
      const a = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < a.length; i += 3) {
        a[i] = cc.r
        a[i + 1] = cc.g
        a[i + 2] = cc.b
      }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3))
      const m = new THREE.Mesh(g, M.matteLocal)
      m.position.set(...pos)
      m.rotation.set(...rot)
      m.castShadow = true
      m.receiveShadow = true
      root.add(m)
      return m
    }
    const hand = (len, r) => {
      const g = SNAKE([[0, 0, 0], [0, len, 0]], r, { seg: 4, radial: 6 })
      return g
    }
    const hh = mkMesh(hand(1.5, 0.13), C.ink, [SCH.x, 16, SCH.z + 3.75])
    const mh = mkMesh(hand(2.3, 0.1), C.ink, [SCH.x, 16, SCH.z + 3.85])
    anim.push((T) => {
      mh.rotation.z = -T * 0.5
      hh.rotation.z = -T * 0.5 / 12 - 1.1
    })
    // side gears
    const gearSpec = [
      { r: 3.2, n: 14, pos: [SCH.x + 4.4, 9, SCH.z + 1.2], ry: Math.PI / 2, col: C.mustard, sp: 0.6 },
      { r: 2.2, n: 10, pos: [SCH.x + 4.5, 13.4, SCH.z - 1.6], ry: Math.PI / 2, col: C.orange, sp: -0.87 },
      { r: 2.6, n: 12, pos: [SCH.x - 4.4, 7.6, SCH.z + 0.4], ry: Math.PI / 2, col: C.peach, sp: -0.7 },
      { r: 1.6, n: 8, pos: [SCH.x - 4.5, 11.0, SCH.z - 1.9], ry: Math.PI / 2, col: C.mustard, sp: 1.1 },
      { r: 1.9, n: 9, pos: [SCH.x + 2.0, 23.6, SCH.z + 2.2], ry: 0, col: C.mint, sp: 0.9 },
    ]
    for (const s of gearSpec) {
      const geo = merge([GEAR(s.r, s.n, 0.6, 0.22), PILL(s.r * 0.25, s.r * 0.25, 0.9, 0.15, 12).rotateX(Math.PI / 2).translate(0, 0, -0.45)])
      const m = mkMesh(geo, s.col, s.pos, [0, s.ry, 0])
      m.rotation.order = 'YXZ'
      gears.push({ m, sp: s.sp })
    }
    anim.push((T) => {
      for (const g of gears) g.m.rotation.z = T * g.sp
    })
  }
  // pipes: the kernel's plumbing between the machine, the VFS and the yard
  {
    const pipe = (pts, r, col) => {
      K.put(SNAKE(pts, r, { seg: 60, radial: 10 }), col, { wonk: 0.04 })
      // collars along the run
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
      const n = Math.floor(curve.getLength() / 4)
      for (let i = 1; i < n; i++) {
        const p = curve.getPointAt(i / n), tn = curve.getTangentAt(i / n)
        const tor = new THREE.TorusGeometry(r * 1.25, r * 0.35, 8, 16)
        tor.lookAt(tn)
        tor.translate(p.x, p.y, p.z)
        K.put(tor, C.mustard, { ao: false })
        if (p.y - r > 0.7) {
          K.put(PILL(r * 0.32, r * 0.45, p.y, 0.1, 8), C.choc, { x: p.x, y: 0, z: p.z, wonk: 0.04 })
          K.put(PILL(r * 0.8, r * 0.9, 0.3, 0.1, 10), C.choc, { x: p.x, y: 0, z: p.z })
        }
      }
    }
    pipe([[SCH.x - 6, 1.6, SCH.z + 2], [-18, 1.6, -12], [-26, 2.2, -6], [VFS.x + 6, 2.2, VFS.z - 4]], 0.7, C.orange)
    pipe([[SCH.x + 6, 2.2, SCH.z + 2], [10, 3.2, -22], [24, 3.2, -22], [36, 2.0, -20], [42, 1.2, -19]], 0.6, C.mint)
    pipe([[SCH.x + 3, 6, SCH.z - 3], [SCH.x + 3, 8, SCH.z - 10], [SCH.x, 2.0, -31], [-20, 1.5, -32], [-30, 1.2, -33]], 0.8, C.mustard)
  }
  // ---------------------------------------------------------------- the writeback engine: three pistons and a crank wheel,
  // trying to flush dirty pages to a disk with no room left
  {
    const E = { x: -14.5, z: -4.5, ry: -0.35 }
    K.push({ x: E.x, y: 0, z: E.z, ry: E.ry })
    K.put(RB(10.5, 1.2, 4.8, 0.45), C.plum, { wonk: 0.15 })
    K.put(RB(7.4, 2.6, 3.4, 0.7), C.tealD, { x: 1.0, y: 1.1, wonk: 0.2 })
    // the three sleeves
    for (let i = 0; i < 3; i++) {
      const sx = -1.3 + i * 2.3
      K.put(PILL(0.92, 1.0, 3.0, 0.3, 18), C.mustard, { x: sx, y: 3.5, wonk: 0.07 })
      K.put(new THREE.TorusGeometry(0.96, 0.2, 8, 22).rotateX(Math.PI / 2), C.orange, { x: sx, y: 6.45, ao: false })
      K.put(new THREE.TorusGeometry(1.02, 0.16, 8, 22).rotateX(Math.PI / 2), C.orange, { x: sx, y: 4.4, ao: false })
    }
    // the crosshead guide and the wheel's bearing block
    K.put(RB(5.8, 0.35, 0.5, 0.15), C.choc, { x: -0.6, y: 2.75, z: 2.1 })
    K.put(RB(5.8, 0.35, 0.5, 0.15), C.choc, { x: -0.6, y: 4.0, z: 2.1 })
    K.put(RB(1.6, 3.8, 1.6, 0.4), C.choc, { x: -6.2, y: 0, z: 1.6, wonk: 0.08 })
    K.put(PILL(0.35, 0.35, 2.2, 0.12, 12), C.mustard, { x: -6.2, y: 3.6, z: 1.4, rx: Math.PI / 2 })
    // a dial and a nameplate
    board(4.2, 1.1, C.cream, [{ t: 'writeback', s: 0.46 }, { t: 'dirty pages → nvme0', s: 0.25, w: 700 }], { x: 2.6, y: 0.62, z: 2.45, t: 0.16, ppm: 240 })
    K.put(DISC(0.75, 0.25), C.cream, { x: 3.6, y: 2.4, z: 1.75 })
    K.put(SNAKE([[3.6, 2.4, 1.95], [4.05, 2.85, 1.95]], 0.05, { seg: 2, radial: 5 }), ACC, { mat: 'gloss', ao: false })
    K.pop()
    const eng = new THREE.Group()
    eng.position.set(E.x, 0, E.z)
    eng.rotation.y = E.ry
    root.add(eng)
    const pistons = []
    for (let i = 0; i < 3; i++) {
      const g = merge([PILL(0.66, 0.66, 2.6, 0.2, 16), BALL(0.5, 12, 8).scale(1, 0.6, 1).translate(0, 2.65, 0), PILL(0.16, 0.16, 1.4, 0.06, 8).translate(0, 2.8, 0)])
      pistons.push(dyn(g, C.cream, eng))
    }
    const WC = new THREE.Vector3(-6.2, 3.6, 2.7)
    const wheelG = []
    wheelG.push(new THREE.TorusGeometry(3.0, 0.42, 10, 44))
    for (let k = 0; k < 6; k++) wheelG.push(SNAKE([[0, 0.5, 0], [0, 2.7, 0]], 0.2, { seg: 3, radial: 6 }).rotateZ((k / 6) * Math.PI * 2))
    wheelG.push(PILL(0.75, 0.75, 0.9, 0.25, 16).rotateX(Math.PI / 2).translate(0, 0, -0.45))
    wheelG.push(PILL(0.3, 0.3, 0.9, 0.1, 10).rotateX(Math.PI / 2).translate(1.7, 0, 0))
    const wheel = dyn(merge(wheelG.map((g) => { const c = new THREE.Color(C.orange); const x = g.index ? g.toNonIndexed() : g; const a = new Float32Array(x.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b } x.setAttribute('color', new THREE.BufferAttribute(a, 3)); return x })), C.orange, eng)
    wheel.position.copy(WC)
    const RP = 1.7, LR = 4.6
    const rod = dyn(SNAKE([[0, 0, 0], [0, LR, 0]], 0.22, { seg: 2, radial: 7 }), C.mustard, eng)
    const head = dyn(RB(1.1, 1.0, 0.9, 0.3).translate(0, -0.5, 0), C.peach, eng)
    anim.push((T) => {
      const ph = -T * 2.4
      wheel.rotation.z = ph
      const px = WC.x + RP * Math.cos(ph), py = WC.y + RP * Math.sin(ph)
      const hx = px + Math.sqrt(LR * LR - (py - WC.y) ** 2)
      head.position.set(hx, WC.y, WC.z + 0.05)
      rod.position.set(px, py, WC.z + 0.35)
      rod.rotation.z = Math.atan2(WC.y - py, hx - px) - Math.PI / 2
      pistons.forEach((m, i) => {
        m.position.set(-1.3 + i * 2.3, 4.6 + 0.85 * Math.sin(ph + (i * Math.PI * 2) / 3), 0)
      })
    })
  }
  // ---------------------------------------------------------------- the page conveyor: VFS hands pages to the yard
  {
    const z = 10.2, x0 = -25.5, x1 = -2.5, y = 1.5
    K.put(RB(x1 - x0, 0.32, 1.7, 0.14), C.ink, { x: (x0 + x1) / 2, y: y - 0.32, z, ao: false })
    K.put(RB(x1 - x0 + 0.4, 0.2, 0.3, 0.08), C.tealD, { x: (x0 + x1) / 2, y: y - 0.1, z: z + 0.95 })
    K.put(RB(x1 - x0 + 0.4, 0.2, 0.3, 0.08), C.tealD, { x: (x0 + x1) / 2, y: y - 0.1, z: z - 0.95 })
    for (const x of [x0, x1]) K.put(PILL(0.3, 0.3, 2.0, 0.1, 12), C.mustard, { x, y: y - 0.16, z: z - 1.0, rx: Math.PI / 2 })
    for (let x = x0 + 1; x < x1; x += 2.6) for (const dz of [-0.7, 0.7]) K.put(PILL(0.13, 0.17, y - 0.3, 0.05, 6), C.tealD, { x, z: z + dz, wonk: 0.03 })
    const pg = []
    for (let i = 0; i < 11; i++) {
      const b = RB(0.9, 0.42 + 0.2 * hash(i), 0.8, 0.12)
      b.translate(x0 + 1 + i * 2.1, 0, z)
      b.rotateY(0)
      const c = new THREE.Color([C.cream, '#fbf4e4', C.butter, C.cream][i % 4])
      const g2 = b.index ? b.toNonIndexed() : b
      g2.deleteAttribute('uv')
      const a = new Float32Array(g2.attributes.position.count * 3)
      for (let q = 0; q < a.length; q += 3) {
        a[q] = c.r
        a[q + 1] = c.g
        a[q + 2] = c.b
      }
      g2.setAttribute('color', new THREE.BufferAttribute(a, 3))
      pg.push(g2)
    }
    const pages = new THREE.Mesh(merge(pg), M.matteLocal)
    pages.position.y = y
    pages.castShadow = true
    pages.receiveShadow = true
    root.add(pages)
    anim.push((T) => {
      pages.position.x = (T * 0.7) % 2.1
    })
    board(2.4, 0.6, C.cream, [{ t: 'page conveyor', s: 0.5 }], { x: -14, y: 2.6, z: z + 1.0, t: 0.12, ppm: 260, ring: false })
    for (const dx of [-15.0, -13.0]) K.put(PILL(0.06, 0.07, 1.2, 0.03, 6), C.ink, { x: dx, y: 1.5, z: z + 0.95 })
  }
  // ---------------------------------------------------------------- Pip's /proc kiosk: a pigeonhole wall, 1312 lit
  const KIO = { x: -3.6, z: 16.4, ry: Math.PI / 2 - 0.05 }
  {
    K.push({ x: KIO.x, y: 0, z: KIO.z, ry: KIO.ry })
    K.put(RB(7.4, 3.6, 1.6, 0.3), C.cream, { z: -0.8, wonk: 0.08 })
    K.put(RB(8.2, 0.35, 2.6, 0.15), C.choc, { y: 3.6, z: -0.4 })
    // counter
    K.put(RB(7.6, 1.1, 1.0, 0.25), C.plum, { z: 0.9, wonk: 0.05 })
    K.put(RB(7.9, 0.22, 1.3, 0.1), C.cream, { y: 1.1, z: 0.9 })
    // pigeonholes: 6 x 3 cubbies
    const pids = [1, 2, 17, 88, 311, 402, 731, 880, 1312, 977, 1024, 1144, 1203, 1438, 1701, 1800, 1902, 2048]
    const cw = 1.05, chh = 0.72
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 6; c++) {
        const pid = pids[r * 6 + c]
        const x = -2.65 + c * cw, y = 1.5 + (2 - r) * chh
        const hot = pid === 1312
        K.put(RB(cw - 0.1, chh - 0.1, 0.1, 0.04), hot ? '#ffe7a8' : '#5b4762', { x, y: y - (chh - 0.1) / 2, z: 0.02, mat: hot ? 'glow' : 'matte', ao: false })
        if (hot) {
          // a lit butter bulb over the slot, and its index card pulled half out
          K.put(BALL(0.17, 10, 8), '#ffe7a8', { x: x + 0.46, y: y + chh / 2 + 0.08, z: 0.8, mat: 'glow', ao: false })
          K.put(SNAKE([[x + 0.46, y + chh / 2 + 1.0, 0.8], [x + 0.46, y + chh / 2 + 0.22, 0.8]], 0.03, { seg: 2, radial: 5 }), C.ink, { ao: false })
        }
        K.put(RB(cw, 0.08, 0.55, 0.03), C.choc, { x, y: y - chh / 2, z: 0.26, ao: false })
        K.put(RB(0.08, chh, 0.55, 0.03), C.choc, { x: x - cw / 2, y: y - chh / 2, z: 0.26, ao: false })
        board(0.84, 0.3, hot ? C.butter : C.cream, [{ t: String(pid), s: 0.86 }], { x, y: y + chh / 2 - 0.2, z: 0.56, t: 0.05, ppm: 520, ring: false })
        if (!hot && hash(pid) > 0.4) K.put(PILL(0.08, 0.08, 0.5, 0.03, 6), '#fbf4e4', { x: x - 0.1, y: y - 0.12, z: 0.2, rz: Math.PI / 2 })
        if (hot) {
          // the fd card poking out: 3 -> gabbyd.log (deleted)
          K.push({ x: x - 0.05, y: y - 0.14, z: 0.66, rz: 0.1, rx: -0.25 })
          K.put(RB(0.86, 0.4, 0.03, 0.02), ACC, { y: -0.2, mat: 'gloss', ao: false })
          label(0.83, 0.37, plate({ shape: 'round', bg: ACC, fg: '#fff4ea', ring: false, lines: [{ t: 'fd/3 →', s: 0.28 }, { t: 'gabbyd.log (deleted)', s: 0.17 }] }), { z: 0.025, gloss: true, ppm: 700 })
          K.pop()
        }
      }
    K.put(RB(0.08, 3 * chh, 0.55, 0.03), C.choc, { x: -2.65 + 5.5 * cw, y: 1.5 - chh / 2, z: 0.26, ao: false })
    K.put(RB(6 * cw, 0.08, 0.55, 0.03), C.choc, { x: -2.65 + 2.5 * cw, y: 1.5 + 2.5 * chh, z: 0.26, ao: false })
    // the /proc sign on top
    sign(1.1, C.mustard, [{ t: '/proc', s: 0.36 }, { t: 'ask Pip', s: 0.17, w: 700 }], { x: 2.6, y: 4.95, z: 0.4, ppm: 260 })
    K.pop()
  }
  // ---------------------------------------------------------------- the Signal Post (telegraph office) by lift 62
  {
    K.push({ x: -54, y: 0, z: 6 })
    K.put(PILL(3.6, 3.9, 5.2, 0.6, 24), C.peach, { wonk: 0.15 })
    const cone = new THREE.ConeGeometry(4.4, 3.2, 24, 3).translate(0, 1.6, 0)
    K.put(cone, C.teal, { y: 5.0, wonk: 0.12 })
    K.put(BALL(0.7, 12, 8), C.mustard, { y: 8.3 })
    K.push({ z: 3.75 })
    doorAt(0, { col: C.navy })
    K.pop()
    board(3.8, 1.0, C.cream, [{ t: 'SIGNAL POST', s: 0.42 }], { y: 4.0, z: 3.85, ppm: 220 })
    K.pop()
  }
  // ---------------------------------------------------------------- the slab allocator: racks of rolled-out clay slabs, cut to size
  {
    K.push({ x: -52, y: 0, z: -22, ry: 0.35 })
    for (const dx of [-3.2, 3.2]) K.put(RB(0.6, 6.4, 3.0, 0.25), C.choc, { x: dx, wonk: 0.08 })
    const sl = [C.peach, C.mint, C.butter, C.lilac, C.sky, C.cream]
    for (let i = 0; i < 9; i++) {
      K.put(RB(6.0, 0.18, 2.8, 0.08), C.choc, { y: 0.6 + i * 0.68, ao: false })
      const n = 1 + Math.floor(hash(i * 5.3) * 4)
      for (let k = 0; k < n; k++) K.put(RB(1.1 + 0.3 * hash(i + k), 0.32, 2.2, 0.12), sl[(i + k) % sl.length], { x: -2.4 + k * 1.45, y: 0.79 + i * 0.68, rz: (hash(i * 3 + k) - 0.5) * 0.06, ao: false, wonk: 0.04 })
    }
    board(3.6, 1.0, C.plum, [{ t: 'SLAB', s: 0.48 }, { t: 'allocator', s: 0.26, w: 700 }], { y: 7.2, z: 0.4, fg: C.cream, ppm: 220 })
    // a rolling pin, left on the floor
    K.put(PILL(0.35, 0.35, 4.2, 0.15, 14), '#d9b58a', { x: 0, y: 0.35, z: 2.6, rz: Math.PI / 2, ry: 0.3 })
    K.pop()
    // page cache: crates of pages stacked by the hall
    for (let i = 0; i < 7; i++) K.put(RB(2.0, 1.4, 2.0, 0.3), [C.cream, '#fbf4e4', C.butter][i % 3], { x: -46 + (i % 3) * 2.3, y: Math.floor(i / 3) * 1.45, z: -10 + (hash(i) - 0.5) * 0.4, ry: (hash(i * 2) - 0.5) * 0.3, wonk: 0.1 })
    K.push({ x: -43.7, y: 0, z: -8.5 })
    board(2.4, 0.6, C.cream, [{ t: 'page cache', s: 0.55 }], { y: 3.6, z: 0.2, t: 0.12, ppm: 260, ring: false })
    K.pop()
  }
  // ---------------------------------------------------------------- Task Hall: a long low hall at the back right
  {
    K.push({ x: -50, y: 0, z: 0, ry: 0.5 })
    K.put(RB(20, 6, 8, 0.9), C.cream, { z: -4, wonk: 0.25 })
    K.put(GABLE(21, 3.2, 9.2, 0.35), C.tealD, { y: 5.8, z: -4, wonk: 0.2 })
    for (let i = 0; i < 5; i++) K.put(ARCH(1.6, 3.0, 0.2), i === 2 ? C.plum : C.sky, { x: -8 + i * 4, y: 0.2, z: 0.05 })
    board(5, 1.2, C.plum, [{ t: 'TASK HALL', s: 0.55 }], { y: 4.6, z: 0.2, fg: C.cream, ppm: 220 })
    K.pop()
  }

  // ================================================================ HARDWARE: the clay sea
  // the quay edge: lumpy stone blocks and bollards
  for (let x = -63; x < 64; x += 2.2) {
    K.put(RB(2.1, 1.5, 1.6, 0.4), hash(x) > 0.5 ? C.stone : '#b2a493', { x, y: Y_QUAY - 1.4, z: -45.2, wonk: 0.12, ry: (hash(x * 3) - 0.5) * 0.08 })
  }
  for (const x of [-30, -8, 14, 36]) {
    K.put(PILL(0.45, 0.6, 1.2, 0.3, 12), C.ink, { x, y: Y_QUAY, z: -44 })
  }
  // the block-layer cable: thick rolled bus cables from the ship up into the kernel
  K.put(SNAKE([[-27.5, Y_SEA + 4.6, -54], [-27, 2, -48], [-26, Y_QUAY + 0.5, -42], [-27, 0.5, -36], [-29, 0.6, -33.5], [-30, 1.2, -33]], 0.45, { seg: 60, radial: 10 }), C.navy, { ao: false })
  K.put(SNAKE([[-25.5, Y_SEA + 4.6, -54], [-24.5, 2, -48], [-23.5, Y_QUAY + 0.5, -42], [-24, 0.5, -36], [-26, 0.6, -33]], 0.35, { seg: 60, radial: 10 }), C.lilac, { ao: false })
  // nvme0: an overloaded cargo ship
  const ship = new THREE.Group()
  {
    const hull = RB(32, 5, 9, 2.0, 5)
    const p = hull.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const bow = Math.max(0, (x - 6) / 10)
      const k = (1 - 0.75 * bow * bow) * (0.72 + 0.28 * Math.min(1, y / 4))
      p.setZ(i, z * k)
      p.setY(i, y + bow * bow * 1.4 * (y / 5))
    }
    hull.computeVertexNormals()
    const SK = new Kit()
    SK.put(hull, C.navy, { wonk: 0.2, ao: false })
    SK.put(SNAKE([[-15.5, 3.9, 4.0], [0, 3.95, 4.15], [12, 4.2, 3.4], [15.8, 5.6, 0.2]], 0.22, { seg: 40 }), C.cream, { ao: false })
    SK.put(SNAKE([[-15.5, 3.9, -4.0], [0, 3.95, -4.15], [12, 4.2, -3.4], [15.8, 5.6, -0.2]], 0.22, { seg: 40 }), C.cream, { ao: false })
    SK.put(RB(29, 0.4, 7.6, 0.2), '#c9a27a', { y: 4.6, ao: false })
    // the bridge at the stern
    SK.put(RB(5, 4.2, 6.4, 0.6), C.cream, { x: -12.5, y: 4.9, wonk: 0.12 })
    SK.put(RB(5.6, 0.5, 7.0, 0.2), C.teal, { x: -12.5, y: 9.1 })
    for (let i = 0; i < 4; i++) SK.put(RB(0.8, 0.8, 0.2, 0.1), C.glass, { x: -14.2 + i * 1.1, y: 7.4, z: 3.2, ao: false })
    SK.put(PILL(0.9, 1.0, 3.2, 0.3, 14), C.mustard, { x: -13.4, y: 9.5 })
    SK.put(new THREE.TorusGeometry(0.95, 0.2, 8, 18).rotateX(Math.PI / 2), C.navy, { x: -13.4, y: 12.0, ao: false })
    // sector crates, stacked past full; one teeters
    const crates = [C.butter, C.peach, C.mint, C.lilac, C.sky, C.cream, C.orange, C.teal]
    let k = 0
    for (let cx = 0; cx < 5; cx++)
      for (let cz = 0; cz < 2; cz++) {
        const hgt = 3 + ((cx + cz) % 3 === 0 ? 1 : 0) + (cx === 2 ? 1 : 0)
        for (let cy = 0; cy < hgt; cy++) {
          SK.put(RB(3.3, 1.8, 3.2, 0.35), crates[(k++ * 5 + cx) % crates.length], { x: -7 + cx * 3.5 + (hash(k) - 0.5) * 0.3, y: 4.8 + cy * 1.85, z: -1.7 + cz * 3.4, ry: (hash(k * 1.3) - 0.5) * 0.12, wonk: 0.12 })
        }
      }
    SK.put(RB(3.3, 1.8, 3.2, 0.35), C.butter, { x: 7.6, y: 10.35, z: 0.4, rz: -0.38, ry: 0.2, wonk: 0.12 })
    // raised hull letters
    SK.put(TEXT('nvme0', 2.2, 0.45), C.butter, { x: 2.0, y: 0.8, z: 3.8, ao: false })
    SK.build({ matte: M.matteLocal }, ship)
    ship.position.set(-16, Y_SEA - 1.3, -57)
    ship.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    root.add(ship)
    // its gauge, on the bridge front
    K.push({ x: -16 - 12.5, y: Y_SEA - 1.3 + 7.3, z: -57 + 3.25 })
    sign(0.95, C.cream, [{ t: 'nvme0', s: 0.2 }, { t: '100%', s: 0.34, c: ACC }], { y: -0.0, x: 2.0, ppm: 260 })
    K.pop()
  }
  // the DMA crane on the quay, lowering a crate
  {
    K.push({ x: -40, y: Y_QUAY, z: -41 })
    for (const dx of [-2.2, 2.2]) K.put(RB(0.8, 12, 0.8, 0.3), C.mustard, { x: dx, wonk: 0.12, lean: dx * -0.03 })
    K.put(RB(5.6, 1.0, 1.2, 0.3), C.mustard, { y: 11.6 })
    K.put(RB(1.0, 1.0, 17, 0.35), C.mustard, { y: 12.3, z: -6.5, wonk: 0.1 })
    K.put(RB(2.6, 2.4, 2.4, 0.5), C.navy, { y: 12.8, z: 1.5 })
    board(2.0, 0.9, C.cream, [{ t: 'DMA', s: 0.6 }], { y: 14.6, z: 2.75, ppm: 220 })
    K.put(SNAKE([[0, 12.2, -13], [0, 9, -13.05], [0, 6.6, -13]], 0.07, { seg: 4, radial: 5 }), C.ink, { ao: false })
    K.put(new THREE.TorusGeometry(0.4, 0.13, 8, 14), C.ink, { y: 6.3, z: -13, ao: false })
    K.put(RB(3.0, 1.7, 2.8, 0.35), C.peach, { y: 3.8, z: -13, wonk: 0.1, rz: 0.06 })
    K.pop()
  }
  // eth0: a tug with a packet-flag mast
  const tug = new THREE.Group()
  {
    const TK = new Kit()
    const hull = RB(10, 3, 5, 1.4, 4)
    const p = hull.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const bow = Math.max(0, (x - 1) / 4)
      p.setZ(i, p.getZ(i) * (1 - 0.6 * bow * bow))
    }
    hull.computeVertexNormals()
    TK.put(hull, C.mint, { wonk: 0.15, ao: false })
    TK.put(SNAKE([[-4.8, 2.6, 2.3], [2, 2.6, 2.3], [5, 2.8, 0]], 0.3, { seg: 20 }), C.choc, { ao: false })
    TK.put(SNAKE([[-4.8, 2.6, -2.3], [2, 2.6, -2.3], [5, 2.8, 0]], 0.3, { seg: 20 }), C.choc, { ao: false })
    TK.put(RB(4, 2.6, 3.4, 0.5), C.cream, { x: -1, y: 2.8, wonk: 0.08 })
    TK.put(PILL(0.7, 0.8, 2.4, 0.25, 12), C.butter, { x: -1.6, y: 5.3 })
    TK.put(PILL(0.12, 0.12, 6.5, 0.05, 6), C.choc, { x: 1.2, y: 5.2 })
    for (let i = 0; i < 4; i++) TK.put(RB(0.9, 0.6, 0.06, 0.03), [C.butter, C.sky, C.lilac, C.cream][i], { x: 1.75 - i * 0.05, y: 10.8 - i * 0.9, rz: -0.08 })
    TK.put(TEXT('eth0', 1.0, 0.25), C.choc, { x: 0.5, y: 0.8, z: 2.3, ao: false })
    TK.put(TEXT('eth0', 1.0, 0.25), C.choc, { x: 0.5, y: 0.8, z: -2.3, ry: Math.PI, ao: false })
    TK.put(RB(0.2, 1.1, 2.6, 0.08), C.cream, { x: -3.08, y: 3.3 })
    TK.put(TEXT('eth0', 0.62, 0.16), C.choc, { x: -3.2, y: 3.5, ry: -Math.PI / 2, ao: false })
    TK.build({ matte: M.matteLocal }, tug)
    tug.position.set(26, Y_SEA - 0.9, -55)
    tug.rotation.y = 0.5
    tug.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    root.add(tug)
    anim.push((T) => {
      tug.rotation.z = 0.03 * Math.sin(T * 1.3)
      tug.position.y = Y_SEA - 0.9 + 0.15 * Math.sin(T * 1.1 + 2)
    })
  }
  // the IRQ bell buoy
  {
    K.push({ x: 8, y: Y_SEA - 0.4, z: -63 })
    K.put(PILL(1.6, 1.9, 1.4, 0.5, 16), C.butter, { wonk: 0.08 })
    K.put(new THREE.ConeGeometry(1.2, 3.4, 4, 1).translate(0, 1.7, 0), C.navy, { y: 1.3, wonk: 0.05 })
    const bell = new THREE.LatheGeometry([[0, 0], [0.75, 0], [0.6, 0.3], [0.45, 0.9], [0.2, 1.1], [0, 1.15]].map((q) => new THREE.Vector2(...q)), 16)
    K.put(bell, C.mustard, { y: 4.2 })
    K.push({ y: 6.6, ry: -0.8 })
    K.put(DISC(1.25, 0.24), C.cream, {})
    label(2.3, 2.3, plate({ shape: 'disc', bg: C.cream, fg: C.navy, lines: [{ t: 'IRQ', s: 0.36 }, { t: '11', s: 0.24 }] }), { z: 0.12, ppm: 260 })
    K.pop()
    K.pop()
  }
  // the boot lighthouse on a lumpy rock
  {
    K.push({ x: 46, y: Y_SEA - 0.6, z: -70 })
    for (let i = 0; i < 6; i++) K.put(BALL(3.2 + hash(i) * 1.6, 12, 9), i % 2 ? '#a39488' : '#b8a99a', { x: Math.cos(i * 1.1) * 3.2, y: 0.4, z: Math.sin(i * 1.1) * 3.2, sy: 0.55, wonk: 0.4 })
    for (let i = 0; i < 6; i++) K.put(PILL(2.3 - i * 0.12, 2.42 - i * 0.12, 2.4, 0.15, 20), i % 2 ? C.teal : C.cream, { y: 1.6 + i * 2.35, wonk: 0.06 })
    K.put(PILL(2.6, 2.6, 0.5, 0.2, 20), C.choc, { y: 15.6 })
    K.put(PILL(1.4, 1.4, 2.2, 0.3, 16), '#fff0b8', { y: 16.0, mat: 'glow' })
    const roofc = new THREE.ConeGeometry(2.2, 2.2, 20).translate(0, 1.1, 0)
    K.put(roofc, C.teal, { y: 18.1 })
    K.put(BALL(0.4, 8, 6), C.mustard, { y: 20.4 })
    board(2.6, 0.9, C.cream, [{ t: 'boot', s: 0.6 }], { y: 6.2, z: 2.3, ppm: 220 })
    K.pop()
  }
  // on the quay: dirty pages crated for the disk, going nowhere
  {
    K.push({ x: -13.5, y: Y_QUAY, z: -42.2, ry: 0.25 })
    const cc = [C.cream, C.butter, '#fbf4e4', C.peach, C.cream]
    ;[[0, 0, 0], [2.2, 0, 0.2], [1.1, 1.45, 0.1], [-2.0, 0, -0.3], [-1.0, 1.45, -0.2]].forEach(([x, y, z], i) =>
      K.put(RB(2.0, 1.4, 2.0, 0.35), cc[i], { x, y, z, ry: (hash(i * 3.3) - 0.5) * 0.3, wonk: 0.1 }),
    )
    K.push({ x: 1.1, y: 2.05, z: 1.15, rx: -0.15 })
    board(1.6, 0.8, ACC, [{ t: '-28 ENOSPC', s: 0.34 }, { t: 'waiting for room', s: 0.2, w: 700 }], { t: 0.08, gloss: true, fg: '#fff4ea', ppm: 360, ring: false, shape: 'ticket' })
    K.pop()
    // a coil of rope
    for (let i = 0; i < 3; i++) K.put(new THREE.TorusGeometry(0.75 - i * 0.08, 0.17, 8, 20).rotateX(Math.PI / 2), '#d9b58a', { x: 4.4, y: 0.17 + i * 0.3, z: 0.8, ao: false })
    K.pop()
  }
  // a harbour sign on the quay
  {
    K.push({ x: -40, y: Y_QUAY, z: -41.5 })
    for (const dx of [-1.6, 1.6]) K.put(PILL(0.12, 0.14, 2.6, 0.05, 6), C.ink, { x: dx })
    board(4.4, 1.2, C.navy, [{ t: 'HARDWARE HARBOUR', s: 0.38 }, { t: 'devices moored here', s: 0.2, w: 700 }], { y: 2.6, z: 0.1, fg: C.cream, ppm: 220 })
    K.pop()
  }

  // ================================================================ cotton-wool smoke (animated, instanced)
  const chimneys = [
    [GAB.x - 2.6, Y_UP + 3 * 3.4 + 0.7 + 2.9, GAB.z - 4.5 + 1.2],
    [24 + 2.2, Y_UP + 2 * 3.4 + 0.7 + 3.0, 37 - 4 - 1],
    [-14 - 2, Y_UP + 2 * 3.4 + 0.7 + 2.8, 52.5 + 3.5],
    [-16 - 13.4, Y_SEA - 1.3 + 12.6, -57],
    [26 - 1.6 * Math.cos(0.5), Y_SEA - 0.9 + 7.8, -55 + 1.6 * Math.sin(0.5)],
  ]
  const PUFFS = 6
  const woolGeo = new THREE.IcosahedronGeometry(1, 3)
  const wool = new THREE.InstancedMesh(woolGeo, M.wool, chimneys.length * PUFFS)
  wool.castShadow = true
  root.add(wool)
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3()
  anim.push((T) => {
    let k = 0
    chimneys.forEach(([x, y, z], ci) => {
      for (let j = 0; j < PUFFS; j++) {
        const ph = (T * 0.18 + j / PUFFS + ci * 0.13) % 1
        const s = (0.45 + ph * 1.1) * (ph > 0.85 ? 1 - (ph - 0.85) / 0.15 * 0.6 : 1) * (ci >= 3 ? 1.2 : 1)
        _p.set(x + ph * 3.2 + 0.3 * Math.sin(j * 2.1), y + 0.4 + ph * 6.5, z - ph * 1.2 + 0.3 * Math.cos(j * 1.7))
        _q.setFromEuler(new THREE.Euler(j, j * 1.3 + ph, 0))
        _s.set(s * 1.1, s * 0.85, s)
        _m4.compose(_p, _q, _s)
        wool.setMatrixAt(k++, _m4)
      }
    })
    wool.instanceMatrix.needsUpdate = true
  })
  anim.push((T) => {
    for (const c of clouds) {
      c.m.position.x = c.x + 1.2 * Math.sin(T * 0.15 + c.i)
      c.m.rotation.z = 0.02 * Math.sin(T * 0.2 + c.i * 2)
    }
  })

  // ================================================================ assemble
  K.build(M, root)
  {
    const { map, bump } = atlas.textures()
    const mk = (gloss) =>
      M.patch(
        new THREE.MeshPhysicalMaterial({
          map,
          bumpMap: bump,
          bumpScale: 1.6,
          alphaTest: 0.5,
          roughness: gloss ? 0.3 : 0.68,
          clearcoat: gloss ? 1 : 0,
          clearcoatRoughness: 0.12,
          sheen: 0.35,
          sheenRoughness: 0.6,
          sheenColor: new THREE.Color('#fff1e4'),
        }),
        { amp: 0.5, mottle: 0.05 },
      )
    for (const [key, list] of Object.entries(labelGeos)) {
      if (!list.length) continue
      const m = new THREE.Mesh(merge(list), mk(key === 'labGloss'))
      m.receiveShadow = true
      root.add(m)
    }
  }

  // ================================================================ studio lights
  const lights = new THREE.Group()
  root.add(lights)
  const hemi = new THREE.HemisphereLight('#fff0dc', '#8a6f86', 1.15)
  lights.add(hemi)
  const key = new THREE.DirectionalLight('#ffe1bd', 3.4)
  key.position.set(70, 125, 100)
  key.target.position.set(-5, 0, 5)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  const sc = key.shadow.camera
  sc.left = -110
  sc.right = 110
  sc.top = 100
  sc.bottom = -100
  sc.near = 20
  sc.far = 360
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.06
  lights.add(key, key.target)
  const fill = new THREE.DirectionalLight('#c4d8ff', 0.7)
  fill.position.set(-90, 45, 40)
  lights.add(fill)
  const rim = new THREE.DirectionalLight('#ffd2e4', 1.2)
  rim.position.set(-40, 70, -130)
  lights.add(rim)
  // practicals: off in the day state, they carry the night shoot
  const practicals = []
  const practical = (p, color, power, dist) => {
    const l = new THREE.PointLight(color, 0, dist, 1.6)
    l.position.copy(p)
    lights.add(l)
    practicals.push({ l, power })
  }
  {
    const v = (x, y, z, o) => new THREE.Vector3(x, y, z).applyMatrix4(mat4(o))
    practical(v(-0.09, 2.66, 0.9, { x: KIO.x, z: KIO.z, ry: KIO.ry }), '#ffc46b', 26, 9) // the 1312 bulb
    for (const [x, z, ry, lean] of lampSpots) practical(v(lean * 4.6 + 0.6, 4.1, 1.0, { x, y: Y_UP, z, ry }), '#ffc978', 70, 20)
    practical(new THREE.Vector3(DEE.x + 2, Y_UP + 2.4, DEE.z + 2.2), '#ffd38a', 40, 12) // Dee's window
    practical(new THREE.Vector3(-15.9, Y_UP + 3.4, 40.4), '#9fe8ff', 14, 6) // the dmesg display
    practical(v(1.4, 2.4, -0.6, { x: 3.2, z: 8.5, ry: 0.75 }), '#ff9a5c', 30, 9) // a glow inside the deleted house
    practical(new THREE.Vector3(-34, 5.2, 11.5), '#8fe0ff', 30, 14) // VFS windows
    practical(new THREE.Vector3(-6, 16, -15.5), '#fff0c0', 40, 16) // the sched clock face
  }
  const MOODS = {
    day: { hemi: ['#fff0dc', '#8a6f86', 1.15], key: ['#ffe1bd', 3.4, [70, 125, 100]], fill: [0.7, '#c4d8ff', [-90, 45, 40]], rim: ['#ffd2e4', 1.2], bg: '#f3d7c0', fog: ['#f2dcc8', 160, 520], backdrop: [1, 1, 1], exposure: 0.95, prac: 0 },
    // the night shoot: moonlight from behind, a cool wash, and the town's own lamps
    noir: { hemi: ['#7488c4', '#2a2036', 0.5], key: ['#a8bcff', 1.3, [-60, 90, 70]], fill: [0.45, '#5b74c4', [90, 40, 60]], rim: ['#8aa4ff', 1.1], bg: '#161b33', fog: ['#1c2242', 50, 260], backdrop: [0.11, 0.13, 0.27], exposure: 1.1, prac: 1 },
  }
  let mood = ''
  const _c = new THREE.Color()
  const setMood = (name, r, scene) => {
    if (name === mood) return
    mood = name
    const m = MOODS[name]
    hemi.color.set(m.hemi[0])
    hemi.groundColor.set(m.hemi[1])
    hemi.intensity = m.hemi[2]
    key.color.set(m.key[0])
    key.intensity = m.key[1]
    key.position.set(...m.key[2])
    fill.intensity = m.fill[0]
    fill.color.set(m.fill[1])
    fill.position.set(...m.fill[2])
    rim.color.set(m.rim[0])
    rim.intensity = m.rim[1]
    M.backdrop.color.setRGB(...m.backdrop)
    if (scene) {
      scene.background = _c.set(m.bg).clone()
      if (scene.fog) {
        scene.fog.color.set(m.fog[0])
        scene.fog.near = m.fog[1]
        scene.fog.far = m.fog[2]
      }
    }
    r.toneMappingExposure = m.exposure
    for (const p of practicals) p.l.intensity = p.power * m.prac
  }
  let moodQ = null
  try {
    moodQ = new URLSearchParams(location.search).get('mood')
  } catch (e) {}

  // ================================================================ shots
  const shots = {
    wide: { pos: [-92, 58, 50], target: [10, 0, -6], fov: 44, dof: 2.4, focus: 112 },
    heights: { pos: [4.5, Y_UP + 2.6, 44.5], target: [-16, Y_UP + 5.8, 37.5], fov: 46, dof: 2, mood: 'noir' },
    boundary: { pos: [2.5, 2.0, 12.6], target: [4.4, 13, 22], fov: 60, dof: 1.2 },
    kernel: { pos: [-2, 23, 17.5], target: [-12, 2, -12], fov: 58, dof: 1.6 },
    harbour: { pos: [-33, 7.5, -38], target: [4, 2.5, -63], fov: 50, dof: 1.8 },
    props: { pos: [-16.0, Y_UP + 1.7, 46.6], target: [-16.6, Y_UP + 2.3, 39], fov: 57, dof: 5 },
    hero: { pos: [13.5, 3.2, 17.0], target: [0.6, 5.2, 8.4], fov: 48, dof: 3 },
  }
  // scouting: &cam=x,y,z,tx,ty,tz,fov,dof overrides the named shot
  try {
    const qq = new URLSearchParams(location.search)
    if (qq.get('cam')) {
      const v = qq.get('cam').split(',').map(Number)
      shots[qq.get('shot') || 'wide'] = { pos: v.slice(0, 3), target: v.slice(3, 6), fov: v[6] || 45, dof: v[7] || 0, focus: v[8] || undefined }
    }
  } catch (e) {}
  const post = makePost(renderer)
  const _tg = new THREE.Vector3()
  let curT = 0
  return {
    root,
    env: {
      background: new THREE.Color('#f3d7c0'),
      fog: new THREE.Fog('#f2dcc8', 160, 520),
      toneMapping: THREE.ACESFilmicToneMapping,
      exposure: 0.95,
      shadows: true,
    },
    shots,
    stands: [{ pos: STAND, facing: 0.25 }],
    update(t) {
      const T = Math.floor(t * 12) / 12 // stop motion: twelve poses a second
      curT = T
      for (const f of anim) f(T)
    },
    render(r, scene, camera) {
      // focus on the shot this camera is in, if any
      let best = null, bd = 1.5
      for (const s of Object.values(shots)) {
        const d = camera.position.distanceTo(_tg.set(...s.pos))
        if (d < bd) {
          bd = d
          best = s
        }
      }
      if (best) post.focus(best.focus ?? camera.position.distanceTo(_tg.set(...best.target)), best.dof)
      else post.focus(30, 0)
      setMood(MOODS[moodQ] ? moodQ : best?.mood || 'day', r, scene)
      post.grain(Math.floor(curT * 12))
      post.render(scene, camera)
    },
    resize(w, h) {
      post.setSize(w, h)
    },
  }
}
