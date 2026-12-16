// The Inode Yard, in brass & gaslight (design/CLOCKWORK.md §9-10): rows of
// small brick cottages (inodes) on cobbled lanes, each with an enamel plate
// "INODE n / size · owner / links k" on a cast-iron standard and a small
// "INO n · LINKS k" plate on its gable. Hero houses are live: their windows
// light, the plate reprints, and set({ fold }) brings the house down (the
// inode freed): the shores give, the walls fall flat, the roof drops. The
// deleted-but-open house (gabby.hidden) leans on raking timber shores under a
// red lamp, its plate signal red at links 0, its door held open, its struck
// name board stood against the wall over a patch of mud.
// The 31 freed-block tiles flip from signal red to stone; a cast-iron gantry
// crane with a brass hook rides rails over the yard; ext4 Hall's ORPHAN LIST
// clipboard crosses off what gets freed.
//
// API (unchanged): buildYard(B, root, A, out) fills out.houses (key -> { root,
// door, plaquePos, roofTop, set({ lit, fold, plaque, visible }), reset }),
// out.decorHouses ([{ pos, roofTop }], order kept: signs.js indexes it),
// out.tiles.set(u), out.crane.set({ z, x, hook }) / reset(), out.orphanList.
//
// Draw calls: the decor houses merge into the city Builder; the five hero
// houses share one skeleton and one skinned mesh per material (~9 calls for
// all five); the tiles are one instanced mesh; the crane about 8.
import * as THREE from 'three'
import { C, mats, prep, surfMat, Builder, clockCtx, matKey, M, cyl, clamp01, smooth, hash, FONTS, TEX } from './kit.js'
import { Y } from './layout.js'
import { H, ROOF_A, PLAQUE, GABLE_PLATE, SHORE, LEAN, RED_AT, BOARD, DOOR, SLATE_LIFT, houseParts, beam, paintPlaque, paintGable, paintBoard, paintPlateBack, plaqueState, restMat, heroWindowMat, tileMat } from './yard.house.js'

const U15 = Y.upper
export const YARD = {
  cols: [-193, -186.5, -180, -173.5],
  rows: [-28, -20, -12, -4, 4, 12],
  hw: 3.6, // house width
  hd: 3.2,
  hh: 2.8,
  rh: 1.5,
}
export const HEROES = {
  'gabby.hidden': { col: 3, row: 2, inode: 1835021, plaque: 'INODE 1835021\n20G · gabby\nlinks 1', lit: 1 },
  'gabby.fresh': { col: 2, row: 2, inode: 1835102, plaque: 'INODE 1835102\n0 · gabby\nlinks 1', lit: 0 },
  'gabby.gz': { col: 1, row: 2, inode: 1835099, plaque: 'INODE 1835099\n2.1G · gabby\nlinks 1', lit: 0.25 },
  draft: { col: 3, row: 4, inode: 2883614, plaque: 'INODE 2883614\n9 · juno\nlinks 1', lit: 0.35 },
  odette: { col: 2, row: 4, inode: 2883790, plaque: 'INODE 2883790\n1.4M · odette\nlinks 1', lit: 0.5 },
}
// brick tints: London stock, red, blue-grey (the take's three)
const TINTS = ['#d9c69c', '#ffffff', '#c8b8a8']
const DOORS = [C.oakDoor, C.greenDoor, '#2a3550', '#3b2a22']
// the crane's rails (x) and the freed-block tile bed
const RAIL_W = -197.2
const RAIL_E = -167.2
const RAIL_Z = [-33.4, 16.3]
const LANE_X = [-196.4, -171.2]
const SLATE_GREY = new THREE.Color('#c4d0cc').multiplyScalar(1.3)
const APRON = new THREE.Color(1.55, 1.42, 1.2) // pale setts (over white: the cobble map is dark)

const _v = (x, y, z) => new THREE.Vector3(x, y, z)
const ease2 = (a, b, f) => {
  const u = clamp01((f - a) / (b - a))
  return u * u
}

export function buildYard(B, root, A, out) {
  const { cols, rows, hw, hd, hh, rh } = YARD
  const c = clockCtx(B, out, { kernel: true })
  const heroAt = new Map()
  for (const [k, s] of Object.entries(HEROES)) heroAt.set(`${s.col},${s.row}`, k)
  out.houses = new Map()
  out.decorHouses = []
  out.updates ||= []

  // ---------------------------------------------------------------- the yard floor
  // cobbled lanes between the rows, a stone kerb along each row's front
  // pavement in dressed stone, and a pale-setted crane apron east of the
  // houses (the tile bed lies on it) out to the east rail
  const [lx0, lx1] = LANE_X
  for (const z of rows) {
    const z0 = z + hd / 2 + 1.95
    const z1 = Math.min(z + 8 - hd / 2 - 0.1, 16.5)
    c.add('cobble', new THREE.BoxGeometry(lx1 - lx0, 0.04, z1 - z0), M((lx0 + lx1) / 2, U15 + 0.02, (z0 + z1) / 2), '#c8c4c0')
    c.add('stone', new THREE.BoxGeometry(lx1 - lx0, 0.1, 0.2), M((lx0 + lx1) / 2, U15 + 0.05, z0 - 0.05), '#b8b0a0')
    // the front pavement in dressed York stone
    const p0 = z + hd / 2 + 0.07
    const p1 = z0 - 0.15
    c.add('stone', new THREE.BoxGeometry(lx1 - lx0, 0.03, p1 - p0), M((lx0 + lx1) / 2, U15 + 0.015, (p0 + p1) / 2), '#bdb6a6')
  }
  // the crane apron: lighter setts than the lanes, x -171.2 -> -166.4 along
  // the rails; warm pools on it from the yard's lamps (lamp map, no calls)
  c.add('cobble', new THREE.BoxGeometry(4.8, 0.04, RAIL_Z[1] - RAIL_Z[0]), M(-168.8, U15 + 0.02, (RAIL_Z[0] + RAIL_Z[1]) / 2), APRON)
  for (const z of [-26, -14, 4]) out.pools.push({ x: -168.6, y: U15, z, r: 4.5, k: 0.6, kernel: true })
  // the gaps between houses: setts, so the lanes read as one yard
  for (const z of rows)
    for (let i = 0; i + 1 < cols.length; i++) {
      const x0 = cols[i] + hw / 2 + 0.1
      const x1 = cols[i + 1] - hw / 2 - 0.1
      c.add('cobble', new THREE.BoxGeometry(x1 - x0, 0.035, hd + 0.2), M((x0 + x1) / 2, U15 + 0.017, z), '#b8b4b0')
    }

  // ---------------------------------------------------------------- decor houses (merged)
  const lanternAt = []
  // the back of each plate standard (seen from the high shots): INODE n
  const plateBack = (x, z, text) => c.plate(PLAQUE.w, PLAQUE.h, (g, W, Hh) => paintPlateBack(g, W, Hh, text), M(x + PLAQUE.x, U15 + PLAQUE.y, z + PLAQUE.z - 0.072, Math.PI), { ppm: 100, back: false })
  for (const s of Object.values(HEROES)) plateBack(cols[s.col], rows[s.row], s.plaque)
  rows.forEach((z, r) =>
    cols.forEach((x, ci) => {
      if (heroAt.has(`${ci},${r}`)) return
      const glow = hash(r * 7 + ci * 3) > 0.45 ? 0.9 : 0.2
      const lit = glow > 0.5
      const seed = r * 31 + ci * 17
      const lantern = lit && hash(seed * 1.3) > 0.35
      const tint = TINTS[Math.floor(hash(seed * 0.7) * 3)]
      const winCol = lit ? C.windowLit.clone().multiplyScalar(0.8 + 0.25 * hash(seed * 2.1)) : C.windowDark
      const m = M(x, U15, z)
      houseParts({ tint, door: DOORS[Math.floor(hash(seed * 1.9) * 4)], lit: winCol, lantern, slate: (r + ci) % 3 === 0 ? SLATE_GREY : SLATE_LIFT, seed }, (bone, kind, geo, color) => c.add(kind, geo, m, color))
      // the plates: same numbers as the paper era
      const inode = 1834000 + Math.floor(hash(r * 31 + ci * 17) * 60000)
      const size = ['4.0K', '12K', '88M', '1.2G', '640K', '3.3G', '9', '210K'][Math.floor(hash(r + ci * 5) * 8)]
      const owner = ['root', 'syslog', 'juno', 'gabby', 'www'][Math.floor(hash(r * 3 + ci) * 5)]
      const lk = hash(r * 13 + ci * 7) > 0.85 ? 2 : 1
      const text = `INODE ${inode}\n${size} · ${owner}\nlinks ${lk}`
      c.plate(PLAQUE.w, PLAQUE.h, (g, W, Hh) => paintPlaque(g, W, Hh, text), M(x + PLAQUE.x, U15 + PLAQUE.y, z + PLAQUE.z), { ppm: 240, back: false })
      c.plate(GABLE_PLATE.w, GABLE_PLATE.h, (g, W, Hh) => paintGable(g, W, Hh, text), M(x + GABLE_PLATE.x, U15 + GABLE_PLATE.y, z + GABLE_PLATE.z), { ppm: 260, back: false })
      plateBack(x, z, text)
      if (lantern) lanternAt.push(_v(x, U15 + H.PL + 2.43, z + hd / 2 + 0.4))
      if (lit) out.pools.push({ x, y: U15, z: z + hd / 2 + 1.3, r: 3.0, k: 0.3, kernel: true })
      if (lit && hash(seed * 2.7) > 0.4) out.chimneys.push(_v(x + 0.85, U15 + H.E + 2.35, z - hd / 2 + 0.52))
      out.decorHouses.push({ pos: _v(x, U15, z), roofTop: _v(x, U15 + hh + rh, z) })
    }),
  )
  out.lampsK.push(...lanternAt)

  // ---------------------------------------------------------------- hero houses (skinned, live)
  buildHeroes(root, out, heroAt)
  for (const [k, h] of out.houses) {
    A.set(`house.${k}`, h.door, 0)
    A.set(`house.${k}.plaque`, h.plaquePos, 0)
  }
  A.set('inode.yard', _v(-183, U15, -8), 0)
  A.set('inode.yard.front', _v(-176, U15, 16), Math.PI)
  // the deleted house's mud: a dark wet patch below its struck name board
  {
    const hx = cols[HEROES['gabby.hidden'].col]
    const hz = rows[HEROES['gabby.hidden'].row]
    const s = new THREE.Shape()
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      const rr = 1.0 + 0.35 * hash(i * 3.3)
      const p = [Math.cos(a) * rr * 1.35, Math.sin(a) * rr]
      if (i) s.lineTo(...p)
      else s.moveTo(...p)
    }
    const mud = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2)
    c.add('paint', mud, M(hx + BOARD.x + 0.1, U15 + 0.045, hz + BOARD.z + 0.55, 0.3, 0, 0, 0.9, 1, 0.75), '#2b231b')
  }

  // ---------------------------------------------------------------- the freed blocks
  buildTiles(root, out, A)

  // ---------------------------------------------------------------- yard furniture
  // the crane's rails on a granite bed, with buffer stops at both ends
  for (const x of [RAIL_W, RAIL_E]) {
    const zc = (RAIL_Z[0] + RAIL_Z[1]) / 2
    const len = RAIL_Z[1] - RAIL_Z[0]
    c.add('stone', new THREE.BoxGeometry(0.7, 0.06, len), M(x, U15 + 0.03, zc), '#8e887c')
    c.add('iron', new THREE.BoxGeometry(0.16, 0.04, len), M(x, U15 + 0.08, zc), C.iron)
    c.add('iron', new THREE.BoxGeometry(0.05, 0.1, len), M(x, U15 + 0.13, zc), C.iron)
    c.add('iron', new THREE.BoxGeometry(0.1, 0.05, len), M(x, U15 + 0.2, zc), '#3a3a3c')
    for (const [zz, s] of [[RAIL_Z[0], -1], [RAIL_Z[1], 1]]) {
      c.add('oak', new THREE.BoxGeometry(0.9, 0.4, 0.3), M(x, U15 + 0.45, zz + s * 0.1), '#6a4e32')
      for (const dz of [-0.6, 0.6]) c.add('iron', beam([x + dz * 0.5, U15 + 0.05, zz - s * 0.6], [x + dz * 0.5, U15 + 0.6, zz + s * 0.05], 0.1), null, C.ironGreen)
    }
  }
  // gas lamps at the lanes' ends (none at the east ends of the middle lanes:
  // the dolly along row 3's plates and the plaque close-ups pass there)
  for (const z of [-24, -16, -8, 0, 8]) c.lamp(-195.9, U15, z, 0)
  for (const z of [-24, 16]) c.lamp(-170.0, U15, z, 0)
  // a warm practical over the middle of the yard
  out.lights.push({ pos: [-183, U15 + 8, -6], color: C.gasLight, intensity: 46, distance: 26 })
  // the railing: a dwarf wall with iron spear railings on the west and south,
  // a gate under an iron arch with the yard's enamel name
  const railing = (ax, az, bx, bz, gaps = []) => {
    const len = Math.hypot(bx - ax, bz - az)
    const ang = Math.atan2(bx - ax, bz - az)
    const n = Math.floor(len / 0.2)
    c.add('stone', new THREE.BoxGeometry(0.34, 0.36, len), M((ax + bx) / 2, U15 + 0.18, (az + bz) / 2, ang), '#9a9283')
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n
      const z = az + ((bz - az) * i) / n
      if (gaps.some(([gx, gz, gr]) => Math.hypot(x - gx, z - gz) < gr)) continue
      c.add('iron', new THREE.BoxGeometry(0.026, 1.0, 0.026), M(x, U15 + 0.86, z), C.iron)
      c.add('iron', new THREE.ConeGeometry(0.04, 0.13, 4), M(x, U15 + 1.42, z), C.iron)
    }
    for (const y of [0.5, 1.22]) c.add('iron', new THREE.BoxGeometry(0.05, 0.05, len), M((ax + bx) / 2, U15 + y, (az + bz) / 2, ang), C.iron)
    for (let i = 0; i <= Math.floor(len / 6); i++) {
      const x = ax + ((bx - ax) * i * 6) / len
      const z = az + ((bz - az) * i * 6) / len
      if (gaps.some(([gx, gz, gr]) => Math.hypot(x - gx, z - gz) < gr + 0.3)) continue
      c.add('iron', new THREE.BoxGeometry(0.1, 1.3, 0.1), M(x, U15 + 0.95, z), C.ironGreen)
      c.add('brass', new THREE.SphereGeometry(0.06, 8, 6), M(x, U15 + 1.65, z), C.brass)
    }
  }
  const gate = [-176, 16.9]
  railing(-199.4, -33.4, -199.4, 16.9)
  railing(-199.4, 16.9, -168.4, 16.9, [[gate[0], gate[1], 1.75], [RAIL_W, 16.9, 0.6], [RAIL_E, 16.9, 0.6]])
  for (const dx of [-1.95, 1.95]) {
    const x = gate[0] + dx
    c.add('brick', new THREE.BoxGeometry(0.5, 2.3, 0.5), M(x, U15 + 1.15, gate[1]), '#ffffff')
    c.add('stone', new THREE.BoxGeometry(0.62, 0.14, 0.62), M(x, U15 + 2.37, gate[1]), '#cfc7b4')
    c.add('iron', cyl(0.05, 0.07, 0.5, 6), M(x, U15 + 2.68, gate[1]), C.ironGreen)
    c.globe(x, U15 + 3.05, gate[1], 0.17)
    out.lampsK.push(_v(x, U15 + 3.05, gate[1]))
  }
  c.add('iron', new THREE.TorusGeometry(1.95, 0.06, 6, 24, Math.PI), M(gate[0], U15 + 2.3, gate[1]), C.ironGreen)
  c.sign(2.7, 0.56, [{ t: 'INODE YARD', f: FONTS.didot }, { t: 'one house per file · links kept on the plate', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [56, 20], ppm: 260 }, M(gate[0], U15 + 3.05, gate[1]), true)

  // ---------------------------------------------------------------- the crane
  buildCrane(root, out, A)
  // ---------------------------------------------------------------- the ORPHAN LIST
  buildOrphanList(B, root, out)
}

// ================================================================ hero houses
// One skeleton for all five: per house a group (the API's root) holding bones
// for the plinth, the lean, each wall, the ridge and the two roof slabs, the
// shores, the red lamp and the struck name board. Geometry is emitted in the
// bind pose (world space) and skinned 1:1 to its bone.
function buildHeroes(root, out, heroAt) {
  const { cols, rows, hd, hh, rh } = YARD
  const { W, D, PL, E, RH } = H
  const keys = Object.keys(HEROES)
  const n = keys.length
  const bones = []
  const buckets = new Map()
  const winMat = heroWindowMat(n)
  // the live plates: one canvas, a slot per hero for its plate and gable
  // plate, and one for the struck board
  const PW = 512
  const PH = 320
  const GW = 256
  const GH = 102
  const CW = 1024
  const slots = keys.map((k, i) => ({ p: [(i % 2) * PW, Math.floor(i / 2) * PH], g: [(i % 4) * GW, 3 * PH + Math.floor(i / 4) * (GH + 4)] }))
  const boardSlot = [GW, 3 * PH + GH + 4, 450, 126] // 1.5 x 0.42 m at 300 px/m
  const CH = boardSlot[1] + boardSlot[3] + 2
  const cv = document.createElement('canvas')
  cv.width = CW
  cv.height = CH
  const ptex = new THREE.CanvasTexture(cv)
  ptex.colorSpace = THREE.SRGBColorSpace
  ptex.anisotropy = 8
  const uvOf = ([x, y], w, h) => [(x + 1) / CW, 1 - (y + h - 1) / CH, (x + w - 1) / CW, 1 - (y + 1) / CH]
  const planeUV = (w, h, uv) => {
    const p = new THREE.PlaneGeometry(w, h)
    const a = p.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1]))
    return p
  }
  {
    const g = cv.getContext('2d')
    g.fillStyle = '#777'
    g.fillRect(0, 0, CW, CH)
    g.save()
    g.translate(boardSlot[0], boardSlot[1])
    paintBoard(g, boardSlot[2], boardSlot[3], 'gabby.log.1')
    g.restore()
  }

  const emitTo = (bi, hid, kind, geo, color, mw) => {
    const g = prep(geo.applyMatrix4(mw), color, { ol: false })
    const cnt = g.attributes.position.count
    const si = new Uint16Array(cnt * 4)
    const sw = new Float32Array(cnt * 4)
    for (let i = 0; i < cnt; i++) {
      si[i * 4] = bi
      sw[i * 4] = 1
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4))
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4))
    g.setAttribute('rest', g.attributes.position.clone())
    g.setAttribute('restN', g.attributes.normal.clone())
    g.setAttribute('hid', new THREE.Float32BufferAttribute(new Float32Array(cnt).fill(hid), 1))
    if (!buckets.has(kind)) buckets.set(kind, [])
    buckets.get(kind).push(g)
  }
  const MATS = mats()
  const matFor = {
    brick: restMat('brick'),
    stone: restMat('stone'),
    slate: restMat('slate'),
    oak: restMat('oak'),
    iron: MATS.ironK,
    brass: MATS.brassK,
    sash: MATS.sashK,
    lamp: MATS.lampK,
    red: MATS.redK,
    paint: MATS.kernel,
    win: winMat,
    plate: null,
  }
  matFor.plate = surfMat({ map: ptex, emissiveMap: ptex, emissive: '#ffffff', emissiveI: 0.22, rough: 0.36, metal: 0.05, env: 0.5, vertexColors: false, kernel: true })

  // the hidden house's red practical (city.js makes the light; we find it
  // after the build and scale it with the house's state each frame)
  const hk = 'gabby.hidden'
  const hs = HEROES[hk]
  // (just under the globe and short-reaching: it washes the facade, not the lane)
  const redPos = _v(cols[hs.col] + RED_AT.x, U15 + RED_AT.y - 0.3, rows[hs.row] + RED_AT.z + 0.35)
  // (distance 4.2: past that a wet-cobble glint showed up mid-lane in the high shots)
  out.lights.push({ pos: redPos.toArray(), color: C.redLight, intensity: 10, distance: 4.2, red: true })
  let redLight = null
  let redNow = 0
  const redOn = new Map()
  out.updates.push(() => {
    if (!redLight) redLight = root.children.find((o) => o.isPointLight && o.position.distanceTo(redPos) < 0.01) || false
    if (redLight) redNow = redLight.intensity
  })
  const applyRed = () => {
    if (redLight) redLight.intensity = redNow * (redOn.get(hk) ?? 0)
  }

  // spill: warm light on the cobbles in front of each lit house; then the
  // hidden house's open-door wedge (n) and its red lamp's pool (n + 1)
  const spill = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: TEX.glow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.0, 0.58, 0.26) }),
    n + 2,
  )
  spill.name = 'yard:spill'
  spill.renderOrder = 1
  spill.frustumCulled = false
  root.add(spill)
  const _c = new THREE.Color()

  const houses = []
  keys.forEach((key, i) => {
    const spec = HEROES[key]
    const x = cols[spec.col]
    const z = rows[spec.row]
    const hidden = key === hk
    const grp = new THREE.Group()
    grp.name = `house:${key}`
    grp.position.set(x, U15, z)
    root.add(grp)
    const bone = (parent, px, py, pz) => {
      const b = new THREE.Bone()
      b.position.set(px, py, pz)
      parent.add(b)
      b.userData.rest = b.position.clone()
      bones.push(b)
      return { b, i: bones.length - 1 }
    }
    // pivots in house-local metres; children are relative to their parent
    const bodyP = [-W / 2 - 0.05, 0, 0]
    const rel = (p) => [p[0] - bodyP[0], p[1] - bodyP[1], p[2] - bodyP[2]]
    const base = bone(grp, 0, 0, 0)
    const body = bone(grp, ...bodyP)
    const front = bone(body.b, ...rel([0, PL, D / 2]))
    const back = bone(body.b, ...rel([0, PL, -D / 2]))
    const west = bone(body.b, ...rel([-W / 2, PL, 0]))
    const east = bone(body.b, ...rel([W / 2 - H.T, PL, 0]))
    const door = bone(front.b, DOOR.x, 0, DOOR.z - D / 2)
    const inner = bone(front.b, 0, 0, 0)
    const wplate = bone(west.b, 0, 0, 0)
    const ridge = bone(body.b, ...rel([0, E + RH, 0]))
    const roofW = bone(ridge.b, 0, 0, 0)
    const roofE = bone(ridge.b, 0, 0, 0)
    const shore = bone(grp, SHORE.x, SHORE.y, 0)
    const red = bone(front.b, RED_AT.x, RED_AT.y - PL - 0.06, RED_AT.z - D / 2)
    const board = bone(grp, BOARD.x, BOARD.y, BOARD.z)
    const B = { base, body, front, back, west, east, door, inner, wplate, ridge, roofW, roofE, shore, red, board }
    const mw = M(x, U15, z)
    const seed = spec.inode % 997
    houseParts({ hero: true, hidden, tint: hidden ? '#e6d6c4' : TINTS[Math.floor(hash(seed) * 3)], door: DOORS[Math.floor(hash(seed * 1.9) * 4)], chimney: true }, (bn, kind, geo, color) => emitTo(B[bn].i, i, kind, geo, color, mw))
    // the plates: on the standard (base), on the gable (front), the board (hidden)
    const sl = slots[i]
    emitTo(base.i, i, 'plate', planeUV(PLAQUE.w, PLAQUE.h, uvOf(sl.p, PW, PH)).applyMatrix4(M(PLAQUE.x, PLAQUE.y, PLAQUE.z)), '#ffffff', mw)
    emitTo(front.i, i, 'plate', planeUV(GABLE_PLATE.w, GABLE_PLATE.h, uvOf(sl.g, GW, GH)).applyMatrix4(M(GABLE_PLATE.x, GABLE_PLATE.y, GABLE_PLATE.z)), '#ffffff', mw)
    if (hidden) {
      // propped on its long edge against the plinth, leaning back BOARD.tilt
      const ct = Math.cos(BOARD.tilt)
      const sn = Math.sin(BOARD.tilt)
      const bm = M(BOARD.x, BOARD.y + (BOARD.h / 2) * ct, BOARD.z - (BOARD.h / 2) * sn, 0.04, -BOARD.tilt, 0.012)
      emitTo(board.i, i, 'plate', planeUV(BOARD.w, BOARD.h, uvOf(boardSlot, boardSlot[2], boardSlot[3])).applyMatrix4(bm), '#ffffff', mw)
      // its back and edges: a plain oak slab
      emitTo(board.i, i, 'oak', new THREE.BoxGeometry(BOARD.w + 0.03, BOARD.h + 0.03, 0.03).applyMatrix4(bm.clone().multiply(M(0, 0, -0.018))), '#8a6a42', mw)
    }

    const st = { lit: spec.lit, fold: 0, plaque: spec.plaque }
    const h = {
      key,
      inode: spec.inode,
      root: grp,
      door: _v(x, U15, z + hd / 2 + 0.6),
      plaquePos: _v(x + 1.2, U15 + 1.6, z + hd / 2 + 1.5),
      roofTop: _v(x, U15 + 0.12 + hh + rh, z),
      defaults: { ...spec },
      state: st,
      set(o = {}) {
        if (o.lit != null) st.lit = clamp01(o.lit)
        if (o.fold != null) st.fold = clamp01(o.fold)
        if (o.plaque != null) st.plaque = o.plaque
        if (o.visible != null) grp.visible = o.visible
        apply()
      },
      reset() {
        st.lit = spec.lit
        st.fold = 0
        st.plaque = spec.plaque
        grp.visible = true
        apply()
      },
    }
    // the house as a pure function of st
    const show = (bb, on) => bb.b.scale.setScalar(on ? 1 : 1e-4)
    function apply() {
      for (const bb of Object.values(B)) {
        bb.b.position.copy(bb.b.userData.rest)
        bb.b.rotation.set(0, 0, 0)
        bb.b.scale.setScalar(1)
      }
      const f = st.fold
      const ps = plaqueState(st.plaque)
      // the shores give first (a shudder at small fold), the house leans
      // harder onto them, then rights itself as the walls go
      // (the lean and the shores only once it is deleted but held: links 0;
      // the scenes flip the plaque under a shudder, so they land as its effect)
      const sg = ease2(0.0, 0.3, f)
      const held = hidden && (ps.dead || ps.freed)
      if (hidden) {
        B.body.b.rotation.z = ((held ? LEAN : 0) + 0.1 * smooth(0, 0.22, f)) * (1 - smooth(0.26, 0.55, f))
        B.shore.b.position.x = SHORE.x - 0.6 * sg
        B.shore.b.rotation.z = -0.86 * sg
      }
      show(B.shore, held)
      show(B.wplate, held)
      // the walls fall flat: west first (the way it leans), then front, back;
      // the east wall folds in on the floor. Each drops onto the cobbles.
      const fwW = ease2(0.22, 0.6, f)
      const fwF = ease2(0.28, 0.7, f)
      const fwB = ease2(0.32, 0.76, f)
      const fwE = ease2(0.38, 0.84, f)
      B.west.b.rotation.z = (fwW * Math.PI) / 2
      B.west.b.position.y -= PL * fwW
      B.front.b.rotation.x = (fwF * Math.PI) / 2
      B.front.b.position.y -= PL * fwF
      // (sliding a little west as it goes, so the plate post lands in brick)
      B.front.b.position.x -= 0.36 * fwF
      B.back.b.rotation.x = (-fwB * Math.PI) / 2
      B.back.b.position.y -= PL * fwB
      B.east.b.rotation.z = (fwE * Math.PI) / 2
      // the name board goes over with the front wall, face down onto it
      const fb = ease2(0.34, 0.74, f)
      B.board.b.rotation.x = (Math.PI / 2 + BOARD.tilt) * fb
      B.board.b.position.y -= (BOARD.y - H.T - 0.04) * fb
      B.board.b.position.x -= 0.3 * fb
      // the roof drops and flattens onto the rubble
      const fr = ease2(0.26, 0.8, f)
      // (it lands askew on the rubble, not folded flat like paper)
      B.ridge.b.position.y -= (E + RH - PL - 0.5 - 0.12) * fr
      B.ridge.b.rotation.y = 0.14 * fr
      B.ridge.b.rotation.z = 0.085 * fr // rolled, resting on the rubble
      B.roofW.b.rotation.z = (-ROOF_A + 0.07) * fr
      B.roofW.b.rotation.x = 0.04 * fr
      B.roofE.b.rotation.z = (ROOF_A - 0.15) * fr
      // light: windows (out as it starts to go), glass gone once it is down
      const lit = st.lit * (1 - smooth(0.12, 0.3, f))
      winMat.userData.uLit.value[i] = lit
      winMat.userData.uGone.value[i] = f > 0.42 ? 1 : 0
      const r = hidden && ps.dead ? lit : 0
      redOn.set(key, r)
      // held open: the deleted house's door stands ajar while it is lit
      const ajar = hidden && ps.dead ? lit : 0
      B.door.b.rotation.y = DOOR.open * ajar
      show(B.inner, ajar > 0.02)
      show(B.red, r > 0.02)
      show(B.board, hidden && (ps.dead || ps.freed))
      if (hidden) applyRed()
      spill.setMatrixAt(i, M(x, U15 + 0.07, z + hd / 2 + 1.25, 0, 0, 0, 3.6, 1, 2.8))
      spill.setColorAt(i, _c.setScalar(0.42 * lit))
      if (hidden) {
        // the door's wedge of light on the step and flags, the red lamp's pool
        spill.setMatrixAt(n, M(x + 0.15, U15 + 0.075, z + hd / 2 + 1.05, -0.12, 0, 0, 1.5, 1, 2.6))
        spill.setColorAt(n, _c.setScalar(0.5 * ajar))
        spill.setMatrixAt(n + 1, M(x, U15 + 0.08, z + hd / 2 + 0.9, 0, 0, 0, 4.2, 1, 3.0))
        spill.setColorAt(n + 1, _c.setRGB(1.0, 0.1, 0.12).multiplyScalar(0.4 * r))
      }
      spill.instanceMatrix.needsUpdate = true
      spill.instanceColor.needsUpdate = true
    }
    houses.push({ h, st, apply, i })
    out.houses.set(key, h)
  })

  // the skinned meshes: one per material, all five houses
  root.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton(bones)
  const sphere = new THREE.Sphere(_v(-180, U15 + 2, -4), 22)
  for (const [kind, list] of buckets) {
    const geo = mergeAll(list)
    const mesh = new THREE.SkinnedMesh(geo, matFor[kind])
    mesh.name = `yard:hero:${kind}`
    mesh.bind(skeleton, new THREE.Matrix4())
    mesh.boundingSphere = sphere
    mesh.castShadow = false
    mesh.receiveShadow = false
    root.add(mesh)
    if (kind === 'plate') {
      // repaint a slot when its plaque text changes (at render time, once)
      const drawn = new Array(n).fill(null)
      mesh.onBeforeRender = () => {
        let dirty = false
        const g = cv.getContext('2d')
        houses.forEach(({ st }, i) => {
          if (drawn[i] === st.plaque) return
          drawn[i] = st.plaque
          const sl = slots[i]
          g.save()
          g.translate(sl.p[0], sl.p[1])
          paintPlaque(g, PW, PH, st.plaque)
          g.restore()
          g.save()
          g.translate(sl.g[0], sl.g[1])
          paintGable(g, GW, GH, st.plaque)
          g.restore()
          dirty = true
        })
        if (dirty) ptex.needsUpdate = true
      }
    }
  }
  for (const { apply } of houses) apply()
}

function mergeAll(list) {
  // all pieces share one attribute layout (prep + skin attributes)
  let n = 0
  for (const g of list) n += g.attributes.position.count
  const out = new THREE.BufferGeometry()
  for (const name of Object.keys(list[0].attributes)) {
    const a0 = list[0].attributes[name]
    const arr = new a0.array.constructor(n * a0.itemSize)
    let o = 0
    for (const g of list) {
      arr.set(g.attributes[name].array, o)
      o += g.attributes[name].array.length
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, a0.itemSize, a0.normalized))
  }
  return out
}

// ================================================================ the freed-block tiles
// 31 tiles (the hidden house's 31G), red face up while the blocks are held;
// tiles.set(u) (u = share still held) flips them over to stone one by one.
function buildTiles(root, out, A) {
  const g = new THREE.BoxGeometry(0.8, 0.12, 0.8).toNonIndexed()
  // per-face colour: the top (+y) red enamel, the rest stone
  const col = new Float32Array(g.attributes.position.count * 3)
  const red = new THREE.Color(C.redEnamel)
  const stone = new THREE.Color('#b4b2ab')
  for (let f = 0; f < 6; f++) {
    const c = f === 2 ? red : f === 3 ? stone : new THREE.Color('#8f8c86')
    for (let v = 0; v < 6; v++) col.set([c.r, c.g, c.b], (f * 6 + v) * 3)
  }
  const geo = prep(g, null, { ol: false })
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const tiles = new THREE.InstancedMesh(geo, tileMat(), 31)
  tiles.name = 'yard:tiles'
  tiles.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  tiles.frustumCulled = false
  root.add(tiles)
  const tilePos = []
  for (let i = 0; i < 31; i++) tilePos.push(_v(-170.4 + (i % 3) * 1.05, U15 + 0.06, -19 + Math.floor(i / 3) * 1.05))
  const _m = new THREE.Matrix4()
  const _q = new THREE.Quaternion()
  const _ax = _v(1, 0, 0)
  const _p = new THREE.Vector3()
  const _s = new THREE.Vector3(1, 1, 1)
  out.tiles = {
    u: 1,
    set(u) {
      out.tiles.u = clamp01(u)
      for (let i = 0; i < 31; i++) {
        // tiles flip over one by one as the held share drops
        // (tile 30 goes first, tile 0 last; each turns over 1/16 of u, so at
        // u = 0 every tile lies stone side up)
        const f = clamp01(((i + 2) / 32 - out.tiles.u) * 16)
        _q.setFromAxisAngle(_ax, f * Math.PI)
        _p.copy(tilePos[i])
        _p.y += Math.sin(f * Math.PI) * 0.5
        tiles.setMatrixAt(i, _m.compose(_p, _q, _s))
      }
      tiles.instanceMatrix.needsUpdate = true
    },
  }
  out.tiles.set(1)
  A.set('inode.tiles', _v(-169.4, U15, -13.5), 0)
}

// ================================================================ the crane
// A cast-iron gantry: raking A-frame legs on wheeled bogies on the two rails,
// a twin lattice girder, a trolley with its winding drum, a brass hook block.
// set({ z }) rolls it along the rails, { x } the trolley along the girder,
// { hook } 0..1 pays out the cable (the paper-era numbers exactly).
function buildCrane(root, out, A) {
  const grp = new THREE.Group()
  grp.name = 'yard:crane'
  grp.position.y = U15
  root.add(grp)
  const G = new Builder(mats())
  const k = (key) => matKey(key, true)
  const put = (key, geo, color) => G.put(k(key), geo, null, color)
  const IRON = '#33604f' // the kernel's painted iron green, a shade lighter so it reads at night
  const GY0 = 9.0 // bottom chord
  const GY1 = 10.15 // top chord
  const x0 = RAIL_W - 0.45
  const x1 = RAIL_E + 0.45
  const span = x1 - x0
  const xc = (x0 + x1) / 2
  for (const x of [RAIL_W, RAIL_E]) {
    // bogie with two flanged wheels
    put('iron', new THREE.BoxGeometry(0.46, 0.42, 4.0).translate(x, 0.62, 0), IRON)
    for (const z of [-1.45, 1.45]) {
      put('iron', cyl(0.3, 0.3, 0.16, 14).rotateZ(Math.PI / 2).translate(x, 0.32, z), C.iron)
      put('brass', cyl(0.09, 0.09, 0.2, 8).rotateZ(Math.PI / 2).translate(x, 0.32, z), C.brass)
    }
    // the A-frame: raking legs, ties, cross bracing, a cap under the girder
    const legs = [[-1.75, -0.55], [1.75, 0.55]]
    for (const [zb, zt] of legs) put('iron', beam([x, 0.8, zb], [x, GY0, zt], 0.3, 0.26), IRON)
    for (const y of [3.2, 6.2]) {
      const zz = 1.75 - ((y - 0.8) / (GY0 - 0.8)) * 1.2
      put('iron', beam([x, y, -zz], [x, y, zz], 0.16, 0.14), IRON)
    }
    put('iron', beam([x, 1.0, -1.65], [x, 3.2, 1.4], 0.08), IRON)
    put('iron', beam([x, 1.0, 1.65], [x, 3.2, -1.4], 0.08), IRON)
    put('iron', beam([x, 3.4, -1.35], [x, 6.0, 1.0], 0.08), IRON)
    put('iron', beam([x, 3.4, 1.35], [x, 6.0, -1.0], 0.08), IRON)
    put('iron', new THREE.BoxGeometry(0.8, 0.4, 1.7).translate(x, GY0 - 0.05, 0), IRON)
    put('brass', new THREE.BoxGeometry(0.84, 0.06, 1.74).translate(x, GY0 + 0.17, 0), C.brass)
  }
  // the twin lattice girder (z = +-0.62), cross ties on top, a walkway rail
  for (const zs of [-0.62, 0.62]) {
    put('iron', new THREE.BoxGeometry(span, 0.26, 0.22).translate(xc, GY0 + 0.13, zs), IRON)
    put('iron', new THREE.BoxGeometry(span, 0.24, 0.22).translate(xc, GY1 + 0.12, zs), IRON)
    const np = Math.round(span / 1.5)
    for (let i = 0; i <= np; i++) {
      const x = x0 + (span * i) / np
      put('iron', new THREE.BoxGeometry(0.09, GY1 - GY0, 0.09).translate(x, (GY0 + GY1) / 2 + 0.13, zs), IRON)
      if (i < np) {
        const xa = x
        const xb = x0 + (span * (i + 1)) / np
        put('iron', beam(i % 2 ? [xa, GY0 + 0.25, zs] : [xa, GY1, zs], i % 2 ? [xb, GY1, zs] : [xb, GY0 + 0.25, zs], 0.07), IRON)
      }
    }
  }
  for (let i = 0; i <= 10; i++) put('iron', new THREE.BoxGeometry(0.1, 0.1, 1.46).translate(x0 + (span * i) / 10, GY1 + 0.2, 0), IRON)
  // brass beading along both chords: a line of light across the yard
  for (const zs of [-0.74, 0.74]) for (const y of [GY0 + 0.02, GY1 + 0.26]) put('brass', new THREE.BoxGeometry(span, 0.05, 0.03).translate(xc, y, zs), C.brass)
  // brass bands at the girder's ends and an enamel name plate (both sides)
  for (const x of [x0 + 0.3, x1 - 0.3]) put('brass', new THREE.BoxGeometry(0.12, GY1 - GY0 + 0.32, 1.5).translate(x, (GY0 + GY1) / 2 + 0.12, 0), C.brass)
  G.sign(2.4, 0.62, [{ t: 'KERNEL CRANE', f: FONTS.didot }, { t: 'signposts lifted · links counted', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [50, 22], ppm: 220 }, M(xc, (GY0 + GY1) / 2 + 0.13, 0.75), false, { kernel: true })
  G.sign(2.4, 0.62, [{ t: 'KERNEL CRANE', f: FONTS.didot }, { t: 'signposts lifted · links counted', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, sizes: [50, 22], ppm: 220 }, M(xc, (GY0 + GY1) / 2 + 0.13, -0.75, Math.PI), false, { kernel: true })
  G.build(grp, 'yard:crane')

  // the trolley: a frame riding the bottom chords, its winding drum
  const trolley = new THREE.Group()
  grp.add(trolley)
  const T = new Builder(mats())
  const tput = (key, geo, color) => T.put(k(key), geo, null, color)
  tput('iron', new THREE.BoxGeometry(1.5, 0.75, 0.96).translate(0, 8.42 + 0.375, 0), IRON)
  tput('iron', new THREE.BoxGeometry(1.7, 0.08, 1.5).translate(0, 9.32, 0), IRON)
  for (const x of [-0.55, 0.55])
    for (const z of [-0.62, 0.62]) tput('iron', cyl(0.13, 0.13, 0.1, 10).rotateX(Math.PI / 2).translate(x, 9.4, z), C.iron)
  tput('brass', cyl(0.3, 0.3, 0.9, 16).rotateZ(Math.PI / 2).translate(0, 9.72, 0), C.brass)
  for (const x of [-0.5, 0.5]) tput('iron', cyl(0.36, 0.36, 0.06, 16).rotateZ(Math.PI / 2).translate(x, 9.72, 0), C.iron)
  tput('iron', new THREE.BoxGeometry(0.3, 0.12, 0.3).translate(0, 8.36, 0), C.iron)
  // two gas lamps hung under the trolley, so the hook is lit wherever it goes
  for (const x of [-0.62, 0.62]) {
    tput('iron', new THREE.BoxGeometry(0.03, 0.3, 0.03).translate(x, 8.3, 0.42), C.iron)
    tput('iron', cyl(0.1, 0.07, 0.06, 4).translate(x, 8.13, 0.42), C.iron)
    tput('lamp', cyl(0.075, 0.055, 0.18, 4).translate(x, 8.0, 0.42), C.gasSmall)
  }
  T.build(trolley, 'yard:trolley')
  // the cable (one unit long, scaled) and the hook block
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, -0.5, 0), mats().ironK)
  cable.position.y = 8.4
  trolley.add(cable)
  const hook = new THREE.Group()
  trolley.add(hook)
  const Hk = new Builder(mats())
  const hput = (key, geo, color) => Hk.put(k(key), geo, null, color)
  hput('brass', new THREE.BoxGeometry(0.36, 0.42, 0.2).translate(0, 0.37, 0), C.brass)
  hput('iron', cyl(0.14, 0.14, 0.24, 14).rotateX(Math.PI / 2).translate(0, 0.42, 0), C.iron)
  hput('brass', cyl(0.06, 0.08, 0.16, 8).translate(0, 0.1, 0), C.brass)
  hput('brass', new THREE.TorusGeometry(0.24, 0.055, 8, 16, Math.PI * 1.35).rotateZ(Math.PI * 0.95).translate(0, -0.22, 0), C.brass)
  hput('brass', new THREE.SphereGeometry(0.07, 8, 6).translate(0.2, -0.05, 0), C.brass)
  Hk.build(hook, 'yard:hook')
  const crane = {
    z: -12,
    x: -180,
    hook: 0.3,
    set(o = {}) {
      if (o.z != null) crane.z = o.z
      if (o.x != null) crane.x = o.x
      if (o.hook != null) crane.hook = clamp01(o.hook)
      grp.position.z = crane.z
      trolley.position.x = crane.x
      const drop = 1 + crane.hook * 6.2
      cable.scale.y = drop
      // the hook's loop where the paper era's hook was (8.4 - drop - 0.3)
      hook.position.y = 8.4 - drop - 0.48
    },
    hookPos() {
      return _v(crane.x, U15 + 8.4 - (1 + crane.hook * 6.2) - 0.3, crane.z)
    },
    reset() {
      crane.set({ z: -12, x: -180, hook: 0.3 })
    },
  }
  crane.reset()
  out.crane = crane
  A.set('inode.crane', _v(-180, U15 + 9, -12), 0)
}

// ================================================================ the ORPHAN LIST
// ext4 Hall's clipboard (out.orphanListAt, from under.js): an oak board with a
// brass clip, a typed sheet that crosses 1835021 off in red and stamps FREED.
function buildOrphanList(B, root, out) {
  const at = out.orphanListAt
  const ry = at.ry ?? 0
  const base = new THREE.Matrix4().compose(at.pos, new THREE.Quaternion().setFromAxisAngle(_v(0, 1, 0), ry), _v(1, 1, 1))
  const L = (x, y, z) => base.clone().multiply(M(x, y, z))
  B.put('oakK', new THREE.BoxGeometry(1.25, 1.55, 0.05), L(0, 0, 0.02), '#c89462')
  B.put('brassK', new THREE.BoxGeometry(0.46, 0.12, 0.05), L(0, 0.66, 0.08), C.brass)
  B.put('brassK', cyl(0.035, 0.035, 0.5, 8).rotateZ(Math.PI / 2), L(0, 0.61, 0.1), C.brass)
  B.put('ironK', cyl(0.02, 0.02, 0.08, 6).rotateX(Math.PI / 2), L(0, 0.8, 0.0), C.iron)
  const cv = document.createElement('canvas')
  cv.width = 256
  cv.height = 320
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.375), surfMat({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveI: 0.3, rough: 0.8, env: 0.2, vertexColors: false, kernel: true }))
  m.position.copy(at.pos).add(_v(0, 0, 0.06).applyAxisAngle(_v(0, 1, 0), ry))
  m.rotation.y = ry
  m.name = 'yard:orphanlist'
  root.add(m)
  let drawn = -1
  const st = { crossed: 0 }
  m.onBeforeRender = () => {
    const k = Math.round(st.crossed * 20) / 20
    if (k === drawn) return
    drawn = k
    const g = cv.getContext('2d')
    g.fillStyle = '#ece0c2'
    g.fillRect(0, 0, 256, 320)
    // ruled lines, a margin
    g.strokeStyle = 'rgba(80,110,150,0.25)'
    g.lineWidth = 1
    for (let y = 92; y < 320; y += 26) {
      g.beginPath()
      g.moveTo(12, y)
      g.lineTo(244, y)
      g.stroke()
    }
    g.strokeStyle = 'rgba(179,22,28,0.35)'
    g.beginPath()
    g.moveTo(26, 70)
    g.lineTo(26, 320)
    g.stroke()
    g.fillStyle = C.navyText
    g.textAlign = 'center'
    g.font = `700 30px ${FONTS.copper}`
    g.fillText('ORPHAN LIST', 128, 50)
    g.font = `600 13px ${FONTS.gill}`
    g.fillText('ext4 · inodes held open, no name', 128, 70)
    g.textAlign = 'left'
    g.font = `700 30px ${FONTS.type}`
    g.fillStyle = '#2a1a10'
    g.fillText('1835021', 36, 118)
    g.font = `400 19px ${FONTS.type}`
    g.fillText('(ext4, in use)', 36, 146)
    if (k > 0) {
      g.strokeStyle = C.redText
      g.lineWidth = 7
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(28, 108)
      g.lineTo(28 + 196 * k, 108 - 4 * k)
      g.stroke()
      if (k >= 1) {
        g.save()
        g.translate(128, 220)
        g.rotate(-0.12)
        g.strokeStyle = C.redText
        g.lineWidth = 5
        g.strokeRect(-82, -30, 164, 60)
        g.fillStyle = C.redText
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `700 38px ${FONTS.copper}`
        g.fillText('FREED', 0, 2)
        g.restore()
      }
    }
    tex.needsUpdate = true
  }
  out.orphanList = {
    set(o = {}) {
      st.crossed = clamp01(typeof o === 'number' ? o : o.crossed ?? 0)
    },
    reset() {
      st.crossed = 0
    },
  }
}
