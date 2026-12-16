// MOTHERBOARD TOWN, the film city: THE INODE YARD (Filesystem Row), SOIC houses.
//
// The yard is a field of SOIC-8 packages soldered to the motherboard, one per
// file (board/yard.house.js): inode number laser-marked on the front and lid,
// LED windows lit with the file's use, the plaque a silkscreened label tab on
// header pins ("INODE n / size · owner / LINKS k"; a red-mask tab at links 0,
// navy again once FREED). The lanes between the rows are buses of raised
// traces under the mask, with LED street lamps on bent leads where the plan's
// gas lamps stand. The five hero houses are skinned to the plan's own hero
// skeleton, so gabby.hidden leans on its bodge struts, holds its door open,
// and folds flat at house_down with the plan's timing exactly; its walls fall
// out and its lid drops askew onto the decapped die. The 31 freed-block tiles
// are tiny flash blocks with red tops (held) that turn over to bare tin lands
// (board/yard.crane.js); the crane is a pick-and-place gantry on linear
// guides; the signposts are silkscreened PCB finger boards on gold header
// pins and their name wires enamelled copper (board/yard.signs.js).
//
// OUT-CONTRACT  buildYard(K) -> {
//   name: 'yard',
//   heap,                 { x, z, y, pages, mesh, level }: gabby.log's page heap (board/yard.life.js)
//   fd3: Curve3,          the bodge wire the mites walk (gabbyd's window -> the heap), laid on the ground
//   heroes, signs, tiles, crane, hall, root, sync()
// }
// Keeps: every hero house (paper.house(key)) where its plan bones are, folding
// with h.set({ fold }) (claims yard:hero:*, house:*, yard:spill); the 31 tiles
// (claims yard:tiles) red while held, flipping with paper.tiles; the crane
// (claims yard:crane) riding paper.crane; the signposts and wires (claims
// sign:*, sign.wreck:*, sign.sockets, sign.wires; drawn here, not in heights.js);
// the orphan list (the plan's canvas, mirrored as is: a paper sheet on the
// clipboard, which now hangs on ext4's QFP). Takes over FILESYSTEM ROW beyond
// the yard's core (board/yard.hall.js; the kernel pass skips x < -165): ext4
// Hall as a QFP controller with LED bar-graph windows reading the disk's fill,
// the FREE BLOCKS rack, XFS as a long TSOP, btrfs as a copy-on-write tree.
// Red here only for the deleted house (links 0: its tab, its door LED, its
// struck name tab), held blocks, ext4's root-reserve segment while the disk is
// full and the heap's write LED; nothing red once FREED.
//
// Life here (BOARD.md §5; board/yard.life.js, on the yard's LOCAL free clock,
// which starts at the hidden house as its plaque reads FREED): the storage
// field (the whole yard, strongest at the deleted-but-open house) and the
// free-wave's origin; the heap of pages on two NAND slabs on the hidden
// house's lid, fed by mites on the fd 3 wire, tipping off as the house folds;
// houses inhabited (windows flickering with their owner's I/O, porters door
// to door with pages and blocks, queueing at the doors while the disk is full,
// bounced writes with reject slips, blossoms on the lit lids, moss and dust on
// the cold ones, a builder appending to one); porter streets along the lane
// buses that jam while the disk is full; two grazer herds on pasture lanes;
// three new SOIC plots east of the guides (stalled half-built, finished in the
// flush); QFN bracket fungus up ext4's front and east faces; LED blossom beds
// (the south edge, the lane ends, the hero row's lane, the east guide's edge);
// vein packets along the lane buses; dust against the walls.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { YARD, HEROES } from '../city/yard.js'
import { PLAQUE, plaqueState } from '../city/yard.house.js'
import { Build, Atlas, FONTS, G, mat, hash, lin, GEO, compose, clamp01, smooth, trace, RED } from './kit.js'
import { HS, socParts, buildHeroes, paintPlaque, slotPlane, BLOB, aliasBuild, SHADOW_KEYS } from './yard.house.js'
import { buildSigns } from './yard.signs.js'
import { buildTiles, buildCrane } from './yard.crane.js'
import { buildHall, inDrop } from './yard.hall.js'
import { yardLife } from './yard.life.js'

// the yard proper (city/yard.js: the houses, lanes, crane apron, railing and gate);
// every plan static inside is replaced here; ext4 Hall, btrfs, XFS keep the skin
const CORE = { x0: -200.0, x1: -166.2, z0: -33.8, z1: 17.4 }
const inCore = (c) => c.x > CORE.x0 && c.x < CORE.x1 && c.z > CORE.z0 && c.z < CORE.z1
const SIZES = ['4.0K', '12K', '88M', '1.2G', '640K', '3.3G', '9', '210K']
const OWNERS = ['root', 'syslog', 'juno', 'gabby', 'www']
// the plan's yard lamps (city/yard.js: lane ends, the gate's pillars)
const LAMPS = [...[-24, -16, -8, 0, 8].map((z) => [-195.9, z]), [-170.0, -24], [-170.0, 16]]
const GATE = [-176, 16.9]
// the lane between row z and the next (city/yard.js: cobbles z + hd/2 + 1.95 .. z + 8 - hd/2 - 0.1)
const laneZ = (z) => (z + YARD.hd / 2 + 1.95 + Math.min(z + 8 - YARD.hd / 2 - 0.1, 16.5)) / 2
// three new SOIC plots east of the guides (outside the plan's yard, on open board)
const PLOTS = [[-161.2, -26.5], [-161.2, -2.5], [-161.2, 9.5]]

export function buildYard(K) {
  const { Y, life, paper } = K
  const U15 = Y.upper
  const root = new THREE.Group()
  root.name = 'board:yard'
  K.root.add(root)

  // ---------------------------------------------------------------- the skin, the claims
  // the JOURNAL lectern and its SUPERBLOCK page on the easel at ext4's door
  // (city/under.west.js; books' ledger cutaway frames it and marks its rows):
  // kept from the core's drop, skinned (the page a lit printed label)
  const inLedger = (c) => c.x > -186.6 && c.x < -184.6 && c.z > -33.3 && c.z < -32.1
  K.skin('yard', { drop: (c) => (inCore(c) && !inLedger(c)) || inDrop(c) })
  K.claim((o) => /^yard:hero:/.test(o.name) || /^house:/.test(o.name) || o.name === 'yard:spill')

  // ---------------------------------------------------------------- materials, laser marks
  const atlas = new Atlas(2048)
  const decalMat = new THREE.MeshStandardMaterial({ map: atlas.tex, transparent: true, depthWrite: false, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  const laserCache = new Map()
  const laser = (s) => {
    if (!laserCache.has(s)) laserCache.set(s, atlas.text(String(s), { px: 64, font: FONTS.laser, fg: '#b9bbc0', weight: 600 }))
    return laserCache.get(s)
  }
  const silkCache = new Map()
  const silkE = (s, px = 72) => {
    const k = `${s}|${px}`
    if (!silkCache.has(k)) silkCache.set(k, atlas.text(String(s), { px, font: FONTS.silk, fg: '#e6e7df', weight: 700 }))
    return silkCache.get(k)
  }
  const glassOff = new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: 0.12, metalness: 0.2 })
  const die = new THREE.MeshStandardMaterial({ color: '#2a3550', metalness: 0.7, roughness: 0.18 })
  // a matte anodised extrusion (the gantry, the guides): no mirror of the softbox
  const extr = new THREE.MeshStandardMaterial({ color: '#8b8f96', metalness: 0.75, roughness: 0.58 })
  // the deleted house's door LED: a saturated red that stays red under the tone map
  const redLed = new THREE.MeshBasicMaterial({ color: RED.led.clone().multiplyScalar(0.9) })
  redLed.userData.glow = true
  const steel = new THREE.MeshStandardMaterial({ color: '#73777e', metalness: 0.85, roughness: 0.52 })
  const mats = { ...K.M, decal: decalMat, glassOff, die, extr, redLed, steel }
  const b = new Build()

  // ---------------------------------------------------------------- the floor: lane buses, silk, pads
  const { cols, rows } = YARD
  const LX0 = -196.4
  const LX1 = -171.2
  for (const z of rows) {
    const zc = laneZ(z)
    if (zc > 16.6) continue
    for (const dz of [-0.85, 0, 0.85]) trace(b, 'maskGT', [[LX0, zc + dz], [LX1, zc + dz]], U15, 0.5, 0.1)
    for (const x of [LX0 - 0.6, LX1 + 0.6])
      for (const dz of [-0.85, 0, 0.85]) {
        b.addM('gold', G.cyl(14), mat(x, U15 + 0.01, zc + dz, 0, 0, 0, 0.3, 0.03, 0.3))
        b.addM('hole', G.cyl(10), mat(x, U15 + 0.03, zc + dz, 0, 0, 0, 0.13, 0.01, 0.13))
      }
  }
  // the yard's silk frame and its name at the gate
  for (const [cx, cz, w, d] of [
    [(CORE.x0 + CORE.x1) / 2 + 0.3, -33.2, CORE.x1 - CORE.x0 - 1.2, 0.12],
    [(CORE.x0 + CORE.x1) / 2 + 0.3, 16.6, CORE.x1 - CORE.x0 - 1.2, 0.12],
    [-199.2, (-33.2 + 16.6) / 2, 0.12, 49.8],
  ])
    b.box('silk', cx, U15 + 0.012, cz, w, 0.02, d)
  const flat = (e, h, x, z, ry = 0) => {
    const g = new THREE.PlaneGeometry(h * e.aspect, h)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, e.u0 + uv.getX(i) * (e.u1 - e.u0), e.v0 + uv.getY(i) * (e.v1 - e.v0))
    b.addM('decal', g, mat(x, U15 + 0.025, z, ry, -Math.PI / 2))
  }
  flat(silkE('INODE YARD  ·  ext4  ·  /dev/nvme0n1p2', 80), 0.95, -183.5, 15.6)
  flat(silkE('FILESYSTEM ROW', 80), 0.8, -183.5, -32.4)
  rows.forEach((z, r) => flat(silkE(`ROW ${r}`, 64), 0.6, -198.2, laneZ(z) - 1.6, Math.PI / 2))

  // ---------------------------------------------------------------- the decor houses (19, static)
  const heroAt = new Set(Object.values(HEROES).map((s) => `${s.col},${s.row}`))
  // their plaques: one canvas (512 x 320 a slot), plus the gate's name board
  const PW = 512
  const PH = 320
  const pcv = document.createElement('canvas')
  pcv.width = 2048
  pcv.height = 6 * PH
  const pg = pcv.getContext('2d')
  const ptex = new THREE.CanvasTexture(pcv)
  ptex.colorSpace = THREE.SRGBColorSpace
  ptex.anisotropy = 8
  const plaqueMat = new THREE.MeshStandardMaterial({ map: ptex, emissiveMap: ptex, emissive: '#ffffff', emissiveIntensity: 0.16, roughness: 0.42 })
  const plaqueGeos = []
  let slot = 0
  const litDoors = []
  const decor = []
  rows.forEach((z, r) =>
    cols.forEach((x, ci) => {
      if (heroAt.has(`${ci},${r}`)) return
      // the plan's numbers (city/yard.js), so the plaque close-ups read the same
      const glow = hash(r * 7 + ci * 3) > 0.45 ? 0.9 : 0.2
      const seed = r * 31 + ci * 17
      const lantern = glow > 0.5 && hash(seed * 1.3) > 0.35
      const inode = 1834000 + Math.floor(hash(r * 31 + ci * 17) * 60000)
      const size = SIZES[Math.floor(hash(r + ci * 5) * 8)]
      const owner = OWNERS[Math.floor(hash(r * 3 + ci) * 5)]
      const lk = hash(r * 13 + ci * 7) > 0.85 ? 2 : 1
      const text = `INODE ${inode}\n${size} · ${owner}\nlinks ${lk}`
      const Mh = new THREE.Matrix4().makeTranslation(x, U15, z)
      const di = decor.length
      decor.push({ x, z, row: r, col: ci, lit: glow > 0.5, owner, seed: seed * 0.37 })
      // (decor 12 carries a builder on its lid: no test pin there, and it has no name wire)
      socParts({ hero: false, lit: glow, lantern, ino: String(inode), laser, dwin: di, noPin: di === 12 }, (bone, key, geo) => b.addM(key, geo, Mh))
      const sl = [(slot % 4) * PW, Math.floor(slot / 4) * PH, PW, PH]
      slot++
      pg.save()
      pg.translate(sl[0], sl[1])
      paintPlaque(pg, PW, PH, text)
      pg.restore()
      plaqueGeos.push(slotPlane(PLAQUE.w, PLAQUE.h, sl, 2048, 6 * PH).applyMatrix4(mat(x + PLAQUE.x, U15 + PLAQUE.y, z + PLAQUE.z)))
      if (glow > 0.5) litDoors.push([x, z])
    }),
  )
  // the gate: a name board on two header posts (city/yard.js: the arch sign at 3.05 m)
  {
    const sl = [(slot % 4) * PW, Math.floor(slot / 4) * PH, PW, PH]
    pg.save()
    pg.translate(sl[0], sl[1])
    pg.fillStyle = '#0f2c66'
    pg.fillRect(0, 0, PW, PH)
    pg.strokeStyle = '#e6e7df'
    pg.lineWidth = 6
    pg.strokeRect(14, 14, PW - 28, PH - 28)
    pg.fillStyle = '#e6e7df'
    pg.textAlign = 'center'
    pg.textBaseline = 'middle'
    pg.font = `700 130px ${FONTS.silk}`
    pg.fillText('INODE YARD', PW / 2, PH * 0.42)
    pg.font = `600 40px ${FONTS.silk}`
    pg.fillText('one house per file  ·  links on the silk', PW / 2, PH * 0.75)
    pg.restore()
    const [gx, gz] = GATE
    plaqueGeos.push(slotPlane(2.7, 1.69, sl, 2048, 6 * PH).applyMatrix4(mat(gx, U15 + 3.3, gz + 0.05)))
    b.box('maskG', gx, U15 + 3.3, gz, 2.82, 1.8, 0.06)
    for (const s of [-1, 1]) {
      b.blk('gold', gx + s * 1.95, U15, gz, 0.12, 4.25, 0.12)
      b.blk('plastic', gx + s * 1.95, U15, gz, 0.34, 0.34, 0.34)
      b.box('gold', gx + s * 0.98, U15 + 4.22, gz, 2.0, 0.1, 0.1)
      b.addM('solder', BLOB, mat(gx + s * 1.35, U15 + 4.15, gz, 0, 0, 0, 0.1, 0.09, 0.1))
    }
  }
  ptex.needsUpdate = true
  {
    const pm = new THREE.Mesh(mergeAll(plaqueGeos), plaqueMat)
    pm.name = 'board:yard:plaques'
    pm.receiveShadow = true
    root.add(pm)
  }

  // ---------------------------------------------------------------- the LED street lamps (the plan's lamp positions)
  const lampHeads = []
  const lamp = (x, z, h = 3.1, dx = 0.45) => {
    for (const s of [-0.06, 0.06]) {
      b.box('tin', x, U15 + h / 2, z + s, 0.05, h, 0.05)
      b.box('tin', x + dx / 2, U15 + h, z + s, dx, 0.05, 0.05)
      b.addM('solder', BLOB, mat(x, U15 + 0.05, z + s, 0, 0, 0, 0.1, 0.07, 0.1))
    }
    b.addM('gold', G.cyl(12), mat(x, U15 + 0.01, z, 0, 0, 0, 0.3, 0.02, 0.3))
    b.addM('warm', GEO.led, mat(x + dx, U15 + h - 0.05, z, 0, Math.PI, 0, 0.16, 0.16, 0.16))
    lampHeads.push([x + dx, z])
  }
  for (const [x, z] of LAMPS) lamp(x, z, 3.1, x < -190 ? 0.45 : -0.45)
  for (const s of [-1, 1]) lamp(GATE[0] + s * 1.95, GATE[1] + 0.4, 2.6, 0)

  // ---------------------------------------------------------------- the hero houses (live)
  const heroes = buildHeroes(K, { mats, laser, root, build: b })

  // ---------------------------------------------------------------- tiles, the gantry, the signposts
  const tiles = buildTiles(K, { root })
  const crane = buildCrane(K, { root, b, M: mats, laser, decalMat })
  const signs = buildSigns(K, { root })

  // ---------------------------------------------------------------- the new SOIC plots' footprints (static)
  for (const [px, pz] of PLOTS) {
    for (const s of [-1, 1])
      for (const z of [-1.17, -0.39, 0.39, 1.17]) {
        b.box('gold', px + s * 2.42, U15 + 0.025, pz + z, 0.82, 0.05, 0.56)
        b.addM('solder', BLOB, mat(px + s * 2.5, U15 + 0.07, pz + z, 0, 0, 0, 0.36, 0.11, 0.22))
      }
    for (const [cx, cz, w, d] of [[0, -2.15, 6.2, 0.09], [0, 2.15, 6.2, 0.09], [-3.1, 0, 0.09, 4.3], [3.1, 0, 0.09, 4.3]]) b.box('silk', px + cx, U15 + 0.01, pz + cz, w, 0.02, d)
  }

  // ---------------------------------------------------------------- Filesystem Row: ext4 (a QFP), FREE BLOCKS, XFS, btrfs
  const bigLaser = new Map()
  const decalAt = (bb, e, h, x, y, z, face = 'wall', ry = 0, rx = 0) => {
    const g = new THREE.PlaneGeometry(h * e.aspect, h)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, e.u0 + uv.getX(i) * (e.u1 - e.u0), e.v0 + uv.getY(i) * (e.v1 - e.v0))
    const [a, c] = face === 'up' ? [ry, -Math.PI / 2] : face === 'east' ? [Math.PI / 2 + ry, rx] : [ry, rx]
    bb.addM('decal', g, mat(x, y, z, a, c))
  }
  const hall = buildHall(K, {
    b,
    BLOB,
    laser: (bb, s, h, x, y, z, face, ry, rx) => {
      if (!bigLaser.has(s)) bigLaser.set(s, atlas.text(String(s), { px: s.length > 14 ? 44 : 112, font: FONTS.laser, fg: '#b9bbc0', weight: 600 }))
      decalAt(bb, bigLaser.get(s), h, x, y, z, face, ry, rx)
    },
    silk: (bb, s, h, x, y, z, face, ry, rx) => decalAt(bb, silkE(s, 72), h, x, y, z, face, ry, rx),
  })
  // ---------------------------------------------------------------- the yard's own life (houses inhabited, the heap, fd 3)
  const yl = yardLife(K, { b, heroes, decor, laneZ })
  mats.dwin = yl.dwin

  // ---------------------------------------------------------------- merge the yard's statics
  for (const m of aliasBuild(b).meshes(mats)) {
    m.castShadow = SHADOW_KEYS.has(m.name)
    m.name = `board:yard:${m.name}`
    root.add(m)
  }

  // ---------------------------------------------------------------- LIFE: the storage field and the free-wave
  const yard = paper.anchor('inode.yard')
  const H = paper.house('gabby.hidden')
  const roof = H.roofTop.clone()
  life.storage(yard.x, yard.z, 30, 1, U15 + 12)
  life.storage(roof.x, roof.z, 15, 1.3, U15 + 12)
  for (const [px, pz] of PLOTS) life.storage(px, pz, 5, 1, U15 + 12)
  life.freeOrigin(roof.x, roof.z)

  // porter streets along the lane buses: they jam while the disk is full
  const zA = laneZ(rows[2])
  const zB = laneZ(rows[3])
  const zC = laneZ(rows[1])
  // (on the yard's local clock: lane zA, the old house's lane, clears as it folds)
  const { lf } = yl
  life.column({ pts: [[-151, zA + 0.6], [-166.6, zA], [-191.5, zA]], y: U15, n: 16, v: 2.4, uq: 0.5, jam: (t, sys) => lf.stall(roof.x, roof.z, t, sys), load: (i) => ({ kind: i % 3 ? 'page' : 'chip' }) })
  life.column({ pts: [[-151, zB - 0.4], [-166.6, zB], [-189.5, zB]], y: U15, n: 12, v: 2.2, uq: 0.55, jam: (t, sys) => lf.stall(-189.5, zB, t, sys), load: () => ({ kind: 'chip' }) })
  // bounced writes walk home with a red reject slip (while the disk is full)
  life.column({ pts: [[-189.5, zC], [-166.6, zC], [-151, zC - 2.5]], y: U15, n: 7, v: 2.6, uq: 0.95, load: () => ({ kind: 'ticket' }), only: (t, sys) => sys.pressure * (1 - sys.freed) > 0.6 })
  // grazers on two pasture lanes: they stand idle while the yard is stalled
  life.herd({ cx: -183.8, cz: laneZ(rows[4]), ax: 10.5, az: 0.75, y: U15, n: 6, dir: 1, seed: 41 })
  life.herd({ cx: -183.8, cz: laneZ(rows[0]), ax: 10.5, az: 0.75, y: U15, n: 5, dir: -1, seed: 43 })
  // three new SOIC plots: a slab at a time, stalled half-built while the disk is full
  PLOTS.forEach(([px, pz], i) => {
    const pm = []
    let y = 0
    for (let k = 0; k < 6; k++) {
      const h = k === 0 ? 0.35 : 0.46
      pm.push({ x: 0, y: y + h / 2, z: 0, w: k === 0 ? 3.0 : 3.5, h, d: k === 0 ? 2.6 : 3.1, ry: 0, kind: k === 5 ? 'body' : k === 0 ? 'ceramic' : 'body', frame: true })
      y += h
    }
    life.site({ x: px, y: U15, z: pz, mods: pm, fw: 4.2, fd: 3.6, builders: 2, store: true, level: (t, sys, lf) => 6 * clamp01((lf.growTime(px, pz, t, sys, U15) - 18 - 6 * i) / 120) })
  })
  // LED blossoms along the yard's south edge and at the lane ends
  // (owners with a rhythm of their own: 'default' reads sys.activity)
  life.bed({ x0: -197, x1: -178.5, z0: 14.4, z1: 16.0, y: U15, n: 9, owner: 'cron', hmin: 1.0, hmax: 2.2 })
  life.bed({ x0: -173.5, x1: -168.5, z0: 14.4, z1: 16.0, y: U15, n: 3, owner: 'bash', hmin: 1.0, hmax: 2.0 })
  for (const z of rows.slice(0, 5)) life.bed({ x0: -199.0, x1: -198.0, z0: laneZ(z) - 1.0, z1: laneZ(z) + 1.0, y: U15, n: 2, owner: 'init', hmin: 0.9, hmax: 1.6 })
  // along the east guide's edge, where the wides look (clear of the tile bed)
  // (yard.life.js: on the local clock, clear of the director's ground-level lenses)
  // vein packets along two lane buses (they clot amber in the stall)
  life.vein({ pts: [[-166.6, zA], [LX0, zA]], y: U15 + 0.11, w: 0.45, speed: 8, spacing: 10, kind: 0 })
  life.vein({ pts: [[-166.6, zB], [LX0, zB]], y: U15 + 0.11, w: 0.45, speed: 8, spacing: 12, kind: 0 })

  // halos: warm pools under the lamps, at the lit houses' doors, the hidden house's red
  const halo = life.pools.halo
  const iLamp = halo.alloc(lampHeads.length)
  const iDoor = halo.alloc(litDoors.length)
  const iHero = halo.alloc(Object.keys(HEROES).length + 2)
  const L = new THREE.Matrix4()
  const col = new THREE.Color()
  const WARM = lin(1.0, 0.6, 0.28)
  life.onDraw((t, sys, lf) => {
    lampHeads.forEach(([x, z], i) => {
      if (!lf.vis(x, U15, z, 3)) return
      compose(L, x, U15 + 0.05, z, 0, 0, 0, 2.6, 1, 2.6)
      halo.put(iLamp + i, L, null, col.copy(WARM).multiplyScalar(0.11))
    })
    litDoors.forEach(([x, z], i) => {
      if (!lf.vis(x, U15, z + 2.6, 3)) return
      compose(L, x, U15 + 0.05, z + YARD.hd / 2 + 1.2, 0, 0, 0, 1.7, 1, 1.3)
      halo.put(iDoor + i, L, null, col.copy(WARM).multiplyScalar(0.11))
    })
    heroes.houses.forEach((Hh, i) => {
      const st = Hh.h.state || {}
      const lit = heroes.lit(Hh.key)
      if (lit > 0.02 && lf.vis(Hh.x, U15, Hh.z + 2.6, 3)) {
        compose(L, Hh.x, U15 + 0.05, Hh.z + YARD.hd / 2 + 1.25, 0, 0, 0, 1.8, 1, 1.4)
        halo.put(iHero + i, L, null, col.copy(WARM).multiplyScalar(0.15 * lit))
      }
      if (Hh.key === 'gabby.hidden') {
        const dead = plaqueState(st.plaque).dead
        const r = dead ? lit : 0
        if (r > 0.02 && lf.vis(Hh.x, U15, Hh.z + 2, 3)) {
          compose(L, Hh.x + 0.6, U15 + 0.06, Hh.z + YARD.hd / 2 + 0.7, 0, 0, 0, 1.6, 1, 1.2)
          halo.put(iHero + 5, L, null, col.copy(RED.soft).multiplyScalar(0.09 * r))
        }
      }
    })
    // the yard's own life (local clock), ext4's bar graphs, FREE BLOCKS, the fungus
    yl.draw(t, sys)
    hall.draw(t, sys, life, yl.lf)
  })

  // ---------------------------------------------------------------- per render: after the director
  function sync() {
    heroes.sync()
    tiles?.sync()
    crane.sync()
    signs.sync()
  }
  K.onSync(sync)
  K.onUpdate(yl.update)
  return { name: 'yard', heap: yl.heap, fd3: yl.fd3, heroes, signs, tiles, crane, hall, root, sync }
}

function mergeAll(list) {
  const out = []
  for (const g of list) {
    const n = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k)
    out.push(n)
  }
  return mergeGeometries(out)
}
