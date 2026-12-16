// Text Mode film city, the Inode Yard: houses. Helpers for tm/yard.js.
//
// An inode is a house in the shape of the ⌂ glyph: a box of cell screens
// (fronted with its inode number and link count, sided with its own `ls -li`
// line over a hexdump) under an ANSI-shaded stepped roof (▄ steps, bright
// tops). A freed inode is just an outline on the floor.
//
//   decorHouse(S, spec)        a static yard house, into the sheet's G
//   plaqueScreen(s, text, o)   paints a plaque ("INODE n / size · owner / links k")
//   heroHouse(S, key, h, spec) a live hero house: hinged walls that copy the
//                              plan house's pivots (so the fold that lays
//                              gabby.hidden flat is the plan's own, exactly),
//                              a live front screen (ino, links, lit windows),
//                              a roof that squashes as the plan's roof drops,
//                              and a lamplight pool at the door
//
// Determinism: everything reads the plan house's state (lit, fold, plaque)
// and its pivot matrices; nothing reads a clock.
import * as THREE from 'three'
import { LiveScreen, Geo, smooth } from './kit.js'
import { hash } from '../rig.js'

// city/yard.js YARD (the default city's house: 3.6 x 3.2, walls 2.8, roof 1.5)
export const HW = 3.6
export const HD = 3.2
export const HH = 2.8
export const RH = 1.5
const T = 0.14 // wall thickness
const BASE = 0.12 // hero floor slab
const BOARD_TILT = 0.15 // city/yard.house.js BOARD.tilt
// the ⌂ roof: four ANSI steps, 0.375 each (RH), 4.0 -> 0.7 wide
export const STEPS = [4.0, 2.9, 1.8, 0.7]

// a bare byte count reads as a unit on the front ('9' -> '9B')
const unit = (z) => (/^\d+$/.test(z) ? `${z}B` : z)
const hex4 = (n) => Math.floor(hash(n) * 65535).toString(16).padStart(4, '0')

// the house's siding: `ls -li` over its own hexdump
export function sideScreen(S, ino, { owner = 'root', size = '4.0K', links = 1 } = {}) {
  return S.scr(HD, HH, 0.15, 0.28, (s) => {
    s.fill(' ', 'K', 'w')
    s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
    s.put(1, 1, `${ino} -rw-r-----`.slice(0, s.cols - 1), 'b', 'w')
    // a hero's link count and size change on camera (the front reprints them), so its side
    // shows only what never changes: owner and group
    s.put(1, 2, (links == null ? `${owner} ${owner}` : `${links} ${owner} ${size}`).slice(0, s.cols - 1), 'b', 'w')
    for (let r = 3; r < s.rows - 1; r++) {
      const off = ((r - 3) * 16).toString(16).padStart(4, '0')
      s.put(1, r, `${off} ${hex4(ino + r * 4)} ${hex4(ino + r * 4 + 1)} ${hex4(ino + r * 4 + 2)}`, r % 2 ? 'K' : 'k', 'w')
    }
    s.fill('▄', 'K', 'w', 0, s.rows - 1, s.cols, 1)
  })
}
// the stepped roof's riser: an ANSI half-block step, bright above dim
const roofCache = new WeakMap()
export function roofScreens(S, c) {
  let m = roofCache.get(S)
  if (!m) roofCache.set(S, (m = {}))
  if (!m[c])
    m[c] = {
      riser: S.scr(4.0, 0.375, 0.25, 0.375, (s) => s.fill('▄', c, c.toUpperCase())),
      top: S.S(c.toUpperCase()),
    }
  return m[c]
}
// the ⌂ steps into a Geo, base at y0 (geo-local), centred on (x, z)
export function stepRoof(G, S, x, y0, z, c, { d = HD + 0.4, steps = STEPS, rh = RH } = {}) {
  const R = roofScreens(S, c)
  const sh = rh / steps.length
  steps.forEach((w, i) => {
    G.box(x - w / 2, y0 + i * sh, z - d / 2, x + w / 2, y0 + (i + 1) * sh, z + d / 2, { all: R.riser, top: R.top, bottom: S.S('k') })
  })
}

// a plaque: INODE n / size · owner / links k (FREED and links 0 in the accent)
export function plaqueScreen(s, text) {
  const lines = String(text ?? '').split('\n')
  const red = /links 0|FREED/.test(text)
  const bg = red ? 'r' : 'c'
  s.fill(' ', 'k', bg)
  s.frame(0, 0, s.cols, s.rows, 'single', red ? 'W' : 'k', bg)
  lines.slice(0, 3).forEach((l, i) => {
    const hot = /links 0|FREED/.test(l)
    const str = l.replace(/^INODE /, 'ino ').slice(0, s.cols - 2)
    if (i === 0) s.fill(' ', 'W', 'b', 1, 1, s.cols - 2, 1)
    s.center(1 + i, hot ? ` ${str} ` : str, hot ? 'Y' : i === 0 ? 'W' : 'k', hot ? 'R' : i === 0 ? 'b' : bg)
  })
}

// a static yard house (world coords), its plaque on a post
export function decorHouse(S, { x, y, z, ino, links, size, owner, glow, roof }) {
  const G = S.G
  const front = S.scr(HW, HH, 0.15, 0.28, (s) => {
    s.fill(' ', 'k', 'w')
    s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
    s.center(1, ` ino ${ino} `, 'k', 'C')
    s.center(2, `links ${links}  ${unit(size)}`, 'b', 'w')
    const lit = glow > 0.5
    for (const c0 of [4, 15])
      for (let r = 4; r < 7; r++) s.put(c0, r, lit ? (r === 6 ? '▀▀▀▀' : '████') : '▓▓▓▓', lit ? 'Y' : 'b', lit ? 'y' : 'k')
    for (let r = 4; r < s.rows; r++) s.put(10, r, '████', roof, 'k')
    s.cell(12, 7, '▪', 'Y', roof)
  })
  const side = sideScreen(S, ino, { owner, size, links })
  G.box(x - HW / 2, y, z - HD / 2, x + HW / 2, y + HH, z + HD / 2, { front, all: side, top: S.S('K'), bottom: null })
  stepRoof(G, S, x, y + HH, z, roof)
  plaquePost(S, x, y, z, (s) => plaqueScreen(s, `INODE ${ino}\n${size} · ${owner}\nlinks ${links}`))
}
// the plaque's post and backing (city/yard.js: post at (1.2, hd/2 + 1.4), board 1.6 x 1.0 centred 1.6 up)
export function plaquePost(S, x, y, z, paint) {
  const G = S.G
  const px = x + 1.2
  const pz = z + HD / 2 + 1.4
  G.box(px - 0.06, y, pz - 0.06, px + 0.06, y + 1.1, pz + 0.06, { all: S.S('K'), top: null, bottom: null })
  G.box(px - 0.86, y + 1.04, pz - 0.02, px + 0.86, y + 2.16, pz + 0.06, { all: S.S('k'), front: S.S('K'), bottom: null })
  if (paint) {
    const s = S.scr(1.6, 1.0, 0.1, 0.2, paint)
    const zf = z + HD / 2 + 1.48
    G.quad([px - 0.8, y + 1.1, zf], [px + 0.8, y + 1.1, zf], [px + 0.8, y + 2.1, zf], [px - 0.8, y + 2.1, zf], s, 1)
  }
}

// ---------------------------------------------------------------- hero houses
// h: the plan house (city.house(key)). Two plans are understood:
//   · Brass & Pneumatics (city/yard.js buildHeroes): h.root holds Bones in
//     order [base, body, shore, board]; body (the lean) holds [front, back,
//     west, east, ridge]; ridge holds [roofW, roofE]. The walls stand on the
//     plinth (rest y = PL) and drop onto the cobbles as they fall.
//   · the paper plan: h.root holds Groups: the four wall pivots (front, back,
//     left, right) and the roof pivot, at the floor slab's top (BASE).
const _ma = new THREE.Matrix4()
const _mb = new THREE.Matrix4()
const _mc = new THREE.Matrix4()
const _v3 = new THREE.Vector3()
const clamp01 = (x) => Math.max(0, Math.min(1, x))
// city/yard.js apply(): the ridge's drop, ease2(0.26, 0.8, fold)
const ease2 = (a, b, f) => {
  const u = clamp01((f - a) / (b - a))
  return u * u
}
export function heroHouse(S, key, h, { roof = 'c', inode = 0 } = {}) {
  const bones = h.root.children.some((o) => o.isBone)
  const pivots = bones ? [] : h.root.children.filter((o) => o.isGroup)
  const [pF, pB, pL, pR, pRoof] = pivots
  const roofL = pRoof?.children?.[0]
  // the skeleton, found by structure (the bones are unnamed)
  const body = bones ? h.root.children[1] : null
  const [bF, bB, bW, bE, bRidge] = body ? body.children : []
  const c = h.root.position
  const ino = h.inode ?? inode
  const Gs = { front: new Geo(), back: new Geo(), left: new Geo(), right: new Geo(), roof: new Geo() }
  // inner faces: a black panel framed in red, so a house laid flat is its outline on the floor
  const inner = (wm) =>
    S.scr(wm, HH, 0.15, 0.28, (s) => {
      s.fill((q, r) => ((q + r) % 4 ? ' ' : '·'), [60, 0, 0], 'k')
      s.frame(0, 0, s.cols, s.rows, 'double', 'R', 'k')
    })
  const innerFB = inner(HW)
  const innerLR = inner(HD)
  // the owner from the plan's plaque ('INODE n\nsize · owner\nlinks k')
  const owner = (String(h.state?.plaque ?? '').split('\n')[1] || '').split('·')[1]?.trim() || 'root'
  const side = sideScreen(S, ino, { owner, links: null })
  const back = S.scr(HW, HH, 0.15, 0.28, (s) => {
    s.fill(' ', 'K', 'w')
    s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
    s.put(1, 1, `xxd ${ino}`, 'b', 'w')
    for (let r = 2; r < s.rows - 1; r++) s.put(1, r, `${((r - 2) * 16).toString(16).padStart(4, '0')} ${hex4(ino * 3 + r)} ${hex4(ino * 3 + r + 7)} ${hex4(ino * 3 + r + 9)} ${hex4(ino + r)}`, r % 2 ? 'K' : 'k', 'w')
    s.fill('▄', 'K', 'w', 0, s.rows - 1, s.cols, 1)
  })
  const W = S.S('K')
  const hw = HW / 2
  const hd = HD / 2
  // pivot-local walls (city/yard.js heroHouse: each wall stands inside its hinge line)
  Gs.front.box(-hw, 0, -T, hw, HH, 0, { front: null, back: innerFB, all: W, bottom: null })
  Gs.back.box(-hw, 0, 0, hw, HH, T, { back, front: innerFB, all: W, bottom: null })
  Gs.left.box(0, 0, -hd + T, T, HH, hd - T, { left: side, right: innerLR, all: W, bottom: null })
  Gs.right.box(-T, 0, -hd + T, 0, HH, hd - T, { right: side, left: innerLR, all: W, bottom: null })
  stepRoof(Gs.roof, S, 0, 0, 0, roof, { d: HD + 0.5 })
  // the struck name board (city/yard.js: the hidden house's 'board' bone, propped
  // against the front wall west of the door, shown once the name is gone; it
  // goes over face down with the front wall). Bone-local: its foot at the bone,
  // leaning back BOARD_TILT. White on red with "(deleted)", like the struck sign.
  const bBoard = bones && key === 'gabby.hidden' ? h.root.children[3] : null
  if (bBoard) {
    Gs.board = new Geo()
    const bw = 1.5
    const bh = 0.42
    const face = S.scr(bw, bh, 0.075, 0.14, (s) => {
      s.fill(' ', 'W', 'R')
      s.center(0, '/var/log/', 'W', 'R')
      s.center(1, 'gabby.log.1', 'W', 'R')
      s.center(2, '(deleted)', 'Y', 'R')
    })
    const ct = Math.cos(BOARD_TILT)
    const sn = Math.sin(BOARD_TILT)
    // face (front, +z), its top leaning back toward the wall
    const P = (u, v, d = 0) => [u, v * ct, -v * sn + d]
    Gs.board.quad(P(-bw / 2, 0, 0.002), P(bw / 2, 0, 0.002), P(bw / 2, bh, 0.002), P(-bw / 2, bh, 0.002), face)
    // the back and edges: a dark slab
    const K = S.S('K')
    Gs.board.quad(P(bw / 2, 0, -0.03), P(-bw / 2, 0, -0.03), P(-bw / 2, bh, -0.03), P(bw / 2, bh, -0.03), K)
    Gs.board.quad(P(-bw / 2, bh, -0.03), P(bw / 2, bh, -0.03), P(bw / 2, bh, 0.002), P(-bw / 2, bh, 0.002), K)
    Gs.board.quad(P(-bw / 2, 0, -0.03), P(-bw / 2, 0, 0.002), P(-bw / 2, bh, 0.002), P(-bw / 2, bh, -0.03), K)
    Gs.board.quad(P(bw / 2, 0, 0.002), P(bw / 2, 0, -0.03), P(bw / 2, bh, -0.03), P(bw / 2, bh, 0.002), K)
  }
  // the floor slab (static, world): when the house is down, its outline and a note
  S.G.box(c.x - hw, c.y, c.z - hd, c.x + hw, c.y + BASE, c.z + hd, {
    // big cells (0.3 x 0.64): at 0.15 x 0.3 the note was a red smudge in house_down's wide
    top: S.scr(HW, HD, 0.3, 0.64, (s) => {
      s.fill(' ', 'k', 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', 'R', 'k')
      s.center(1, `${ino}`, 'W', 'k')
      s.center(2, ' FREED ', 'k', 'R')
      s.center(3, 'links 0', 'R', 'k')
    }),
    all: S.S('K'),
    bottom: null,
  })
  // the plaque's post + backing (static); the plaque itself is live (yard.js)
  plaquePost(S, c.x, c.y, c.z, null)

  // the front: a live screen (ino, links from the plaque, windows lit from state.lit)
  const fs = new LiveScreen(24, 10)
  const fMesh = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH).translate(0, HH / 2, 0.004), fs.material({ side: THREE.FrontSide }))
  const paintFront = (plaque, lv) =>
    fs.paint(`${plaque}|${lv}`, (s) => {
      const lines = String(plaque).split('\n')
      const lk = (lines.find((l) => /links/.test(l)) || '').trim()
      const sz = unit((lines[1] || '').split('·')[0].trim())
      const freed = /FREED/.test(plaque)
      s.fill(' ', 'k', 'w')
      s.fill('▀', 'W', 'w', 0, 0, s.cols, 1)
      s.center(1, ` ino ${ino} `, 'k', 'C')
      if (freed) s.center(2, ' FREED ', 'Y', 'R')
      else if (/links 0/.test(lk)) {
        s.put(3, 2, ' links 0 ', 'Y', 'R')
        s.put(13, 2, sz.slice(0, 9), 'b', 'w')
      } else s.center(2, `${lk}  ${sz}`.slice(0, s.cols), 'b', 'w')
      const on = [lv >= 1, lv >= 2]
      const ink = lv >= 3 ? 'Y' : 'y'
      ;[4, 16].forEach((c0, i) => {
        for (let r = 4; r < 7; r++) s.put(c0, r, on[i] ? (r === 6 ? '▀▀▀▀' : '████') : '▓▓▓▓', on[i] ? ink : 'b', on[i] ? (ink === 'Y' ? 'y' : 'k') : 'k')
      })
      for (let r = 4; r < s.rows; r++) s.put(10, r, '████', roof, 'k')
      s.cell(12, 7, '▪', 'Y', roof)
    })

  // the lamplight pool at the door (cut-out ░▒▓, brightness from lit)
  const pool = S.cut(2.8, 1.8, 0.175, 0.225, (s) => {
    for (let r = 0; r < s.rows; r++)
      for (let q = 0; q < s.cols; q++) {
        const d = Math.hypot((q + 0.5 - s.cols / 2) / (s.cols / 2), (r + 0.5 - s.rows / 2) / (s.rows / 2))
        if (d < 1) s.cell(q, r, d < 0.4 ? '▓' : d < 0.7 ? '▒' : '░', 'Y', null)
      }
  })
  const poolG = new Geo()
  const pz = c.z + hd + 0.9
  poolG.quad([c.x - 1.4, c.y + 0.07, pz + 0.9], [c.x + 1.4, c.y + 0.07, pz + 0.9], [c.x + 1.4, c.y + 0.07, pz - 0.9], [c.x - 1.4, c.y + 0.07, pz - 0.9], pool, 1)

  const grp = new THREE.Group()
  grp.name = `tm:house:${key}`
  grp.matrixAutoUpdate = false
  const piv = {}
  // Brass & Pneumatics: the TM walls hang on the plan's bones, through the
  // body (so gabby.hidden's lean and shudder carry over). The plan's walls
  // stand on a 0.3 plinth (PL) and drop onto the cobbles as they go over; the
  // TM walls stand on the 0.12 slab (BASE), so a hinge's height is scaled
  // PL -> BASE (standing on the slab, flat on the floor). The east wall folds
  // IN in the plan; here it falls OUT (its angle mirrored, hinged on the outer
  // edge) so the freed house lies as four red outlines round its FREED slab.
  const PL = bF ? bF.userData.rest?.y ?? bF.position.y : 0.3
  const eastOut = bE && body ? HW / 2 - ((body.userData.rest?.x ?? body.position.x) + (bE.userData.rest?.x ?? bE.position.x)) : 0
  function syncBones(st) {
    const B = body.matrix
    // body-local hinges, their height scaled PL -> BASE (rest on the slab, 0 when flat)
    for (const [k, b] of [
      ['front', bF],
      ['back', bB],
      ['left', bW],
    ]) {
      if (!b) continue
      _ma.copy(b.matrix)
      _ma.elements[13] = (b.position.y * BASE) / PL
      piv[k].matrix.multiplyMatrices(B, _ma)
    }
    if (bE) {
      const a = bE.rotation.z
      _v3.set(bE.position.x + eastOut, BASE * (1 - clamp01(Math.abs(a) / (Math.PI / 2))), bE.position.z)
      _ma.makeRotationZ(-a).setPosition(_v3)
      piv.right.matrix.multiplyMatrices(B, _ma)
    }
    // the roof: its apex rides the plan's ridge (drop, roll, the lean), the
    // ⌂ steps squashing under it as the plan's roof comes down
    const k = 1 - ease2(0.26, 0.8, st.fold ?? 0)
    if (bRidge) {
      _mb.multiplyMatrices(B, bRidge.matrix)
      _mc.makeScale(1, Math.max(0.002, k), 1).setPosition(0, -RH * k, 0)
      piv.roof.matrix.multiplyMatrices(_mb, _mc)
    } else piv.roof.matrix.makeScale(1, Math.max(0.002, k), 1).setPosition(0, BASE + HH * k, 0)
    piv.roof.visible = k > 0.01
    if (bBoard && piv.board) {
      // the plan's board stands on the 0.3 plinth (PL); ours on the cobbles in
      // front of the 0.12 slab, and lies on the fallen front wall (T) when down
      const fb = clamp01(bBoard.rotation.x / (Math.PI / 2 + BOARD_TILT))
      _ma.copy(bBoard.matrix)
      _ma.elements[13] = 0.005 + (T + 0.02) * fb
      piv.board.matrix.copy(_ma)
    }
  }
  let poolMesh = null
  let poolMat = null
  return {
    key,
    h,
    grp,
    // after the sheet is built: meshes on its materials
    finish(root, mats, texCut) {
      for (const k of Object.keys(Gs)) {
        const p = new THREE.Group()
        p.matrixAutoUpdate = false
        const m = new THREE.Mesh(Gs[k].build(), mats.opaque)
        m.name = `tm:house:${key}:${k}`
        p.add(m)
        if (k === 'front') p.add(fMesh)
        grp.add(p)
        piv[k] = p
      }
      root.add(grp)
      poolMat = new THREE.MeshBasicMaterial({ map: texCut, alphaTest: 0.5, transparent: false, depthWrite: false })
      poolMat.toneMapped = false
      poolMesh = new THREE.Mesh(poolG.build(), poolMat)
      poolMesh.name = `tm:house:${key}:pool`
      poolMesh.renderOrder = 1
      root.add(poolMesh)
    },
    sync() {
      const st = h.state || {}
      grp.visible = h.root.visible
      poolMesh.visible = false
      if (!grp.visible) return
      grp.matrix.copy(h.root.matrix)
      grp.matrixWorldNeedsUpdate = true
      if (body) syncBones(st)
      else {
        const src = { front: pF, back: pB, left: pL, right: pR }
        for (const k in src) if (src[k]) piv[k].matrix.copy(src[k].matrix)
        // the roof: where the plan's roof pivot sits, squashed as its slabs come down
        const k = roofL ? Math.max(0, roofL.position.y / RH) : 1
        piv.roof.matrix.makeScale(1, Math.max(0.002, k), 1).setPosition(0, pRoof ? pRoof.position.y : BASE + HH, 0)
        piv.roof.visible = k > 0.01
      }
      for (const p of Object.values(piv)) p.matrixWorldNeedsUpdate = true
      const fw = smooth(0.25, 1, st.fold ?? 0)
      const lit = (st.lit ?? 0) * (1 - fw)
      const lv = lit < 0.15 ? 0 : lit < 0.55 ? 1 : lit < 0.85 ? 2 : 3
      paintFront(st.plaque ?? '', lv)
      poolMesh.visible = lit > 0.05
      poolMat.color.setScalar(0.25 + 0.75 * lit)
    },
  }
}

