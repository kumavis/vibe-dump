// MOTHERBOARD TOWN, the film city: THE INODE YARD's houses (helpers for board/yard.js).
//
// An inode is a SOIC-8 package soldered to the motherboard: a black epoxy
// body on four gull-wing leads a side (on gold pads with solder fillets), the
// inode number laser-marked on its front and on its moulded lid with the pin-1
// dimple, a gold-framed door, two LED windows that light with the file's use,
// and a gold test pin on the lid where its name wires (city/signs.js) are
// soldered. Its plaque is a silkscreened label tab on two header pins:
// "INODE n / size · owner / LINKS k" (a red-mask tab at links 0: deleted; a
// navy tab again once FREED, no red left).
//
//   socParts(o, put)          every part of a house in house-local metres
//                             (origin at the house centre on the board, front
//                             +z), tagged with the bone it rides (the plan's
//                             hero bones: base, front, back, west, door, inner,
//                             red, shore, wplate, board; and ours: east, lid)
//   paintPlaque(g, W, H, text)   the label tab's face (canvas)
//   paintStruck(g, W, H)         the deleted name's tab (gabby.log.1, struck)
//   buildHeroes(K, o)            the five live hero houses: skinned to the
//                                PLAN's own skeleton (so gabby.hidden leans,
//                                shudders and folds with the plan's timing,
//                                exactly), plus two bones of ours per house:
//                                the east wall (falls OUT, like Text Mode's)
//                                and the lid (drops onto the rubble, askew)
//
// Determinism: everything reads the plan house's state (lit, fold, plaque) and
// its bone matrices after the director has set them; nothing reads a clock.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { YARD, HEROES } from '../city/yard.js'
import { PLAQUE, SHORE, BOARD as NAMEBOARD, DOOR, RED_AT, plaqueState } from '../city/yard.house.js'
import { G, mat, hash, lin, RED, FONTS, GEO, clamp01, smooth } from './kit.js'

// the house (the plan's footprint and hinge heights; our body is a SOIC, so
// its walls stop at WT and a moulded lid sits on them; the test pin reaches
// the plan's roofTop, where the name wires end)
export const HS = { W: 3.6, D: 3.2, PL: 0.3, T: 0.22, WT: 3.0, LID: 0.26, ROOF: 0.12 + YARD.hh + YARD.rh }
const { W, D, PL, T, WT, LID } = HS
const LEADS = [-1.17, -0.39, 0.39, 1.17] // lead z (west and east sides)
const LEAD_Y = PL + 0.42
const WIN = [-1.25, 1.25] // window centres (x)
const WIN_W = 0.56
const WIN_Y0 = PL + 1.05
const WIN_Y1 = PL + 1.95
const DOOR_H = 2.12
export const SILK = '#e6e7df'
const LASER = '#a9abb0'
// the mask colours of the label tabs
const NAVY = '#0f2c66'
const REDMASK = '#7a0f19'

// a low solder blob (8 x 5): there are hundreds of them
export const BLOB = new THREE.SphereGeometry(1, 8, 5)
// materials merged to save draw calls (the yard's statics, the heroes)
export const STATIC_ALIAS = { hole: 'plastic', rubber: 'plastic', glassOff: 'die', maskG: 'maskB', steel: 'extr', warm: 'window', nickelBrushed: 'tin', anod: 'extr', glass: 'plastic' }
const HERO_ALIAS = { nickelBrushed: 'tin', solder: 'tin', kapton: 'gold', maskB: 'epoxy', epoxyMid: 'epoxy' }
export const SHADOW_KEYS = new Set(['epoxy', 'extr'])
// move a Build's buckets to their aliases (before meshes())
export function aliasBuild(build, alias = STATIC_ALIAS) {
  for (const [k, list] of [...build.b]) {
    const a = alias[k]
    if (!a || a === k) continue
    if (!build.b.has(a)) build.b.set(a, [])
    build.b.get(a).push(...list)
    build.b.delete(k)
  }
  return build
}
// the moulding's draft: x and z drawn in by k per metre away from the parting line yp
const DRAFT = 0.017
function draft(g, yp, k) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const s = 1 - k * Math.abs(p.getY(i) - yp)
    p.setX(i, p.getX(i) * s)
    p.setZ(i, p.getZ(i) * s)
  }
  p.needsUpdate = true
  return g
}
const ease2 = (a, b, f) => {
  const u = clamp01((f - a) / (b - a))
  return u * u
}
const box = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => G.box.clone().applyMatrix4(mat(x, y, z, ry, rx, rz, w, h, d))
// a rod (box section r) from a to b
function rod(a, b, r) {
  const A = new THREE.Vector3(...a)
  const B = new THREE.Vector3(...b)
  const d = B.clone().sub(A)
  const L = d.length()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
  return G.box.clone().applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(r, L, r)))
}
// a decal plane carrying an atlas entry (face 'wall' faces +z, 'up' faces +y with its top to -z)
export function decalGeo(e, h, x, y, z, { face = 'wall', ry = 0, w = null } = {}) {
  const ww = w ?? h * e.aspect
  const g = new THREE.PlaneGeometry(ww, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, e.u0 + uv.getX(i) * (e.u1 - e.u0), e.v0 + uv.getY(i) * (e.v1 - e.v0))
  g.applyMatrix4(mat(x, y, z, ry, face === 'up' ? -Math.PI / 2 : 0))
  return g
}
// a plane over a canvas slot [x, y, w, h] of a cw x ch canvas
export function slotPlane(w, h, slot, cw, ch) {
  const g = new THREE.PlaneGeometry(w, h)
  const uv = g.attributes.uv
  const [sx, sy, sw, sh] = slot
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (sx + 1 + uv.getX(i) * (sw - 2)) / cw, 1 - (sy + 1 + (1 - uv.getY(i)) * (sh - 2)) / ch)
  return g
}

// ---------------------------------------------------------------- the parts
// o: { hero, hidden, lit (decor: 0..1 static), lantern, laser(str, h) -> atlas entry }
// put(bone, key, geo): geo in house-local metres
export function socParts(o, put) {
  const hw = W / 2
  const hd = D / 2
  const L = o.laser
  // ---- base: pads, fillets, the silk courtyard and pin-1 mark (static)
  for (const s of [-1, 1])
    for (const z of LEADS) {
      put('base', 'gold', box(0.82, 0.05, 0.56, s * (hw + 0.62), 0.025, z))
      put('base', 'solder', BLOB.clone().applyMatrix4(mat(s * (hw + 0.7), 0.07, z, 0, 0, 0, 0.36, 0.11, 0.22)))
    }
  for (const [cx, cz, w, d] of [[0, -hd - 0.55, W + 2.6, 0.09], [0, hd + 0.55, W + 2.6, 0.09], [-hw - 1.3, 0, 0.09, D + 1.1], [hw + 1.3, 0, 0.09, D + 1.1]]) put('base', 'silk', box(w, 0.02, d, cx, 0.01, cz))
  put('base', 'silk', G.cyl(12).clone().applyMatrix4(mat(-hw - 1.0, 0.012, -hd - 0.25, 0, 0, 0, 0.14, 0.02, 0.14)))
  // the plaque: a label tab on two gold header pins in a black spacer
  const P = PLAQUE
  put('base', 'maskB', box(P.w + 0.12, P.h + 0.12, 0.05, P.x, P.y, P.z - 0.035))
  for (const s of [-1, 1]) {
    const px = P.x + s * 0.5
    put('base', 'gold', box(0.08, P.y - P.h / 2 + 0.05, 0.08, px, (P.y - P.h / 2 + 0.05) / 2, P.z - 0.07))
    put('base', 'plastic', box(0.26, 0.26, 0.26, px, 0.13, P.z - 0.07))
    put('base', 'solder', BLOB.clone().applyMatrix4(mat(px, P.y - P.h / 2 - 0.02, P.z - 0.07, 0, 0, 0, 0.09, 0.07, 0.09)))
  }
  if (o.hero) {
    // the floor inside: what a decapped package shows once its walls are down
    put('base', 'epoxyMid', box(W - 2 * T, PL - 0.06, D - 2 * T, 0, (PL + 0.06) / 2, 0))
    put('base', 'gold', box(1.9, 0.04, 1.6, 0, PL + 0.02, 0))
    put('base', 'die', box(1.5, 0.1, 1.25, 0, PL + 0.09, 0))
    // bond wires: die edge to each lead's inner finger
    for (const s of [-1, 1])
      for (const z of LEADS) {
        const a = [s * 0.68, PL + 0.15, z * 0.48]
        const m = [s * 1.05, PL + 0.42, z * 0.75]
        const b = [s * (hw - T - 0.05), PL + 0.12, z]
        put('base', 'gold', rod(a, m, 0.025))
        put('base', 'gold', rod(m, b, 0.025))
        put('base', 'gold', box(0.3, 0.04, 0.2, s * (hw - T - 0.12), PL + 0.06, z))
      }
  }

  // ---- the walls (the hero's front / back / west / east bones; one body for decor)
  const wallH = WT - PL
  const front = o.hero ? 'front' : 'body'
  if (o.hero) {
    // front, with the door opening (x -0.46..0.46, up to DOOR_H)
    const dx = DOOR.w / 2
    put('front', 'epoxy', box(hw - dx, wallH, T, -(hw + dx) / 2, PL + wallH / 2, hd - T / 2))
    put('front', 'epoxy', box(hw - dx, wallH, T, (hw + dx) / 2, PL + wallH / 2, hd - T / 2))
    put('front', 'epoxy', box(2 * dx, wallH - DOOR_H, T, 0, PL + DOOR_H + (wallH - DOOR_H) / 2, hd - T / 2))
    put('back', 'epoxy', box(W, wallH, T, 0, PL + wallH / 2, -hd + T / 2))
    put('west', 'epoxy', box(T, wallH, D - 2 * T, -hw + T / 2, PL + wallH / 2, 0))
    put('east', 'epoxy', box(T, wallH, D - 2 * T, hw - T / 2, PL + wallH / 2, 0))
    // the parting line round each wall (the door bay has none)
    for (const s of [-1, 1]) put('front', 'epoxyMid', box(hw - dx + 0.02, 0.06, T + 0.035, s * (hw + dx) / 2, LEAD_Y, hd - T / 2))
    put('back', 'epoxyMid', box(W + 0.035, 0.06, T + 0.035, 0, LEAD_Y, -hd + T / 2))
    put('west', 'epoxyMid', box(T + 0.035, 0.06, D - 2 * T, -hw + T / 2, LEAD_Y, 0))
    put('east', 'epoxyMid', box(T + 0.035, 0.06, D - 2 * T, hw - T / 2, LEAD_Y, 0))
  } else {
    // the moulded body: a draft both ways off the parting line (where the leads leave)
    put('body', 'epoxy', draft(G.rbox(W, wallH + 0.1, D, 0.08).applyMatrix4(mat(0, PL + (wallH + 0.1) / 2 - 0.05, 0)), LEAD_Y, DRAFT))
    put('body', 'epoxyMid', box(W + 0.035, 0.06, D + 0.035, 0, LEAD_Y, 0))
    // the door, shut: a nickel leaf in the opening
    put('body', 'nickelBrushed', box(DOOR.w, DOOR_H, 0.04, 0, PL + DOOR_H / 2, hd + 0.005))
    put('body', 'gold', BLOB.clone().applyMatrix4(mat(0.3, PL + 1.05, hd + 0.05, 0, 0, 0, 0.05, 0.05, 0.05)))
  }
  // the door frame: gold jambs and head (on the front)
  {
    const dx = DOOR.w / 2
    for (const s of [-1, 1]) put(front, 'gold', box(0.1, DOOR_H + 0.05, 0.08, s * (dx + 0.05), PL + DOOR_H / 2, hd + 0.03))
    put(front, 'gold', box(DOOR.w + 0.2, 0.1, 0.08, 0, PL + DOOR_H + 0.05, hd + 0.03))
    put(front, 'gold', box(DOOR.w + 0.3, 0.05, 0.3, 0, PL + 0.025, hd + 0.1))
  }
  // two LED windows a side of the door, gold-framed
  for (const x of WIN) {
    const wy = (WIN_Y0 + WIN_Y1) / 2
    const wh = WIN_Y1 - WIN_Y0
    if (o.dwin != null) {
      // the decor house's LED windows: lit live (board/yard.life.js), the house's index in uv.x
      const g = box(WIN_W, wh, 0.03, x, wy, hd + 0.012)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, o.dwin, 0)
      put(front, 'dwin', g)
    } else put(front, o.hero ? 'win' : o.lit > 0.5 ? 'window' : 'glassOff', box(WIN_W, wh, 0.03, x, wy, hd + 0.012))
    for (const s of [-1, 1]) put(front, 'gold', box(0.06, wh + 0.12, 0.06, x + s * (WIN_W / 2 + 0.03), wy, hd + 0.03))
    for (const s of [-1, 1]) put(front, 'gold', box(WIN_W + 0.12, 0.06, 0.06, x, wy + s * (wh / 2 + 0.03), hd + 0.03))
    put(front, 'gold', box(0.03, wh, 0.04, x, wy, hd + 0.03))
  }
  // a doorway LED for the lit decor houses (the plan's lanterns)
  if (!o.hero && o.lantern) put('body', 'warm', GEO.led.clone().applyMatrix4(mat(0, PL + DOOR_H + 0.22, hd + 0.16, 0, Math.PI / 2, 0, 0.11, 0.11, 0.11)))
  // the inode number, laser-marked over the door
  if (L) put(front, 'decal', decalGeo(L(o.ino, 0.26), 0.26, 0, WT - 0.27, hd + 0.006))
  // gull-wing leads, four a side, leaving the body at LEAD_Y
  for (const s of [-1, 1])
    for (const z of LEADS) {
      const bone = o.hero ? (s < 0 ? 'west' : 'east') : 'body'
      put(bone, 'tin', box(0.3, 0.09, 0.3, s * (hw + 0.14), LEAD_Y, z))
      put(bone, 'tin', box(0.09, LEAD_Y, 0.3, s * (hw + 0.33), LEAD_Y / 2, z))
      put(bone, 'tin', box(0.5, 0.08, 0.3, s * (hw + 0.6), 0.045, z))
    }

  // ---- the lid: the moulded top, pin-1 dimple, laser marks, the test pin
  const lid = o.hero ? 'lid' : 'body'
  put(lid, 'epoxy', G.rbox(W - 0.06, LID, D - 0.06, 0.07).applyMatrix4(mat(0, WT + LID / 2 - 0.01, 0)))
  put(lid, 'epoxyMid', G.cyl(16).clone().applyMatrix4(mat(-hw + 0.45, WT + LID - 0.005, hd - 0.45, 0, 0, 0, 0.22, 0.02, 0.22)))
  if (L) {
    put(lid, 'decal', decalGeo(L(o.ino, 0.42), 0.42, 0.1, WT + LID + 0.004, 0.25, { face: 'up' }))
    put(lid, 'decal', decalGeo(L('INODE', 0.2), 0.2, -0.75, WT + LID + 0.004, -0.75, { face: 'up' }))
  }
  // two ejector-pin marks: shallow matte rounds in the moulding
  for (const [ex, ez] of [[0.95, -0.85], [-0.95, -0.85]]) put(lid, 'epoxyMid', G.cyl(16).clone().applyMatrix4(mat(ex, WT + LID - 0.004, ez, 0, 0, 0, 0.34, 0.012, 0.34)))
  // the test point: a gold pad on the lid and one pogo pin up to the plan's
  // roofTop (where the name wires are soldered)
  const lidT = WT + LID
  if (o.noPin) return
  const barrel = lidT + (HS.ROOF - lidT) * 0.55
  put(lid, 'gold', G.cyl(16).clone().applyMatrix4(mat(0, lidT + 0.006, 0, 0, 0, 0, 0.24, 0.014, 0.24)))
  put(lid, 'tin', G.cyl(10).clone().applyMatrix4(mat(0, (lidT + barrel) / 2, 0, 0, 0, 0, 0.07, barrel - lidT, 0.07)))
  put(lid, 'tin', G.cyl(10).clone().applyMatrix4(mat(0, barrel, 0, 0, 0, 0, 0.095, 0.05, 0.095)))
  put(lid, 'gold', G.cyl(8).clone().applyMatrix4(mat(0, (barrel + HS.ROOF) / 2, 0, 0, 0, 0, 0.035, HS.ROOF - barrel, 0.035)))
  put(lid, 'solder', BLOB.clone().applyMatrix4(mat(0, lidT + 0.03, 0, 0, 0, 0, 0.12, 0.05, 0.12)))
  put(lid, 'solder', BLOB.clone().applyMatrix4(mat(0, HS.ROOF, 0, 0, 0, 0, 0.085, 0.07, 0.085)))

  if (!o.hero) return
  // ---- the hero's live parts
  // the door leaf (hinged at its west jamb, swings in when held open)
  put('door', 'nickelBrushed', box(DOOR.w - 0.04, DOOR_H - 0.03, 0.05, 0, PL + DOOR_H / 2, DOOR.z))
  put('door', 'gold', BLOB.clone().applyMatrix4(mat(0.3, PL + 1.05, DOOR.z + 0.05, 0, 0, 0, 0.05, 0.05, 0.05)))
  // the warm hall seen through the open door
  put('inner', 'warmSoft', new THREE.PlaneGeometry(1.4, 2.2).applyMatrix4(mat(0, PL + 1.1, hd - 0.9)))
  // links 0: a red LED by the door (deleted, still held open)
  // a domed lens in a tin bezel, hot enough to bloom
  put('red', 'tin', G.cyl(16).clone().applyMatrix4(mat(0.72, PL + 2.28, hd + 0.04, 0, Math.PI / 2, 0, 0.19, 0.08, 0.19)))
  put('red', 'epoxy', G.cyl(16).clone().applyMatrix4(mat(0.72, PL + 2.28, hd + 0.085, 0, Math.PI / 2, 0, 0.15, 0.02, 0.15)))
  put('red', 'redLed', G.hemi.clone().applyMatrix4(mat(0.72, PL + 2.28, hd + 0.09, 0, Math.PI / 2, 0, 0.13, 0.11, 0.13)))
  if (o.hidden) {
    // the deleted name's tab, propped against the front wall (the plan's board bone)
    const B = NAMEBOARD
    const ct = Math.cos(B.tilt)
    const sn = Math.sin(B.tilt)
    const bm = mat(B.x, B.y + (B.h / 2) * ct, B.z - (B.h / 2) * sn, 0.04, -B.tilt, 0.012)
    put('board', 'struck', o.struckPlane.clone().applyMatrix4(bm))
    put('board', 'maskB', box(B.w + 0.06, B.h + 0.06, 0.035, 0, 0, -0.022).applyMatrix4(bm))
    // the props that hold it up: tinned bodge struts from a gold sole pad to
    // kapton tape on the west wall (shown only while it is deleted but held)
    const xw = -hw - 0.03
    const foot = [SHORE.x + 0.12, SHORE.y + 0.1, SHORE.z]
    for (const yTop of [WT - 0.3, 1.72]) {
      put('wplate', 'kapton', box(0.03, 0.42, 0.5, xw + 0.01, yTop, SHORE.z))
      put('shore', 'tin', rod(foot, [xw - 0.06, yTop, SHORE.z], 0.11))
      put('wplate', 'solder', BLOB.clone().applyMatrix4(mat(xw - 0.05, yTop, SHORE.z, 0, 0, 0, 0.16, 0.13, 0.16)))
    }
    put('shore', 'gold', box(1.2, 0.05, 0.5, SHORE.x + 0.45, 0.025, SHORE.z))
    put('shore', 'solder', BLOB.clone().applyMatrix4(mat(foot[0], 0.06, foot[2], 0, 0, 0, 0.3, 0.12, 0.3)))
  }
}

// ---------------------------------------------------------------- the label faces
function fitText(g, s, maxW, px, font, weight = 700) {
  let p = px
  g.font = `${weight} ${p}px ${font}`
  while (g.measureText(s).width > maxW && p > 8) {
    p -= 2
    g.font = `${weight} ${p}px ${font}`
  }
  return p
}
// "INODE n / size · owner / LINKS k" in silkscreen on a mask-coloured tab
export function paintPlaque(g, Wp, Hp, text) {
  const st = plaqueState(text)
  const ls = String(text ?? '').split('\n')
  g.save()
  g.fillStyle = st.dead ? REDMASK : NAVY
  g.fillRect(0, 0, Wp, Hp)
  // the glass weave under the mask, faintly
  g.globalAlpha = 0.07
  g.fillStyle = '#ffffff'
  for (let y = 0; y < Hp; y += 6) g.fillRect(0, y, Wp, 1)
  for (let x = 0; x < Wp; x += 6) g.fillRect(x, 0, 1, Hp)
  g.globalAlpha = 1
  // a silk keyline and the two mounting pads
  const m = Hp * 0.06
  g.strokeStyle = SILK
  g.lineWidth = Math.max(2, Hp * 0.014)
  g.strokeRect(m, m, Wp - 2 * m, Hp - 2 * m)
  g.fillStyle = '#d9a84e'
  for (const x of [Wp * 0.5 - Wp * 0.3125, Wp * 0.5 + Wp * 0.3125]) {
    g.beginPath()
    g.arc(x, Hp - m * 0.55, Hp * 0.022, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = SILK
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const maxW = Wp - 4 * m
  const ino = (ls[0] || '').replace(/^INODE\s*/i, '')
  if (st.freed) {
    let p = fitText(g, `INODE ${ino}`, maxW, Hp * 0.2, FONTS.silk)
    g.fillText(`INODE ${ino}`, Wp / 2, Hp * 0.3)
    p = fitText(g, 'FREED', maxW * 0.8, Hp * 0.34, FONTS.silk)
    const tw = g.measureText('FREED').width
    g.fillText('FREED', Wp / 2, Hp * 0.64)
    g.lineWidth = Math.max(2, Hp * 0.018)
    g.strokeRect(Wp / 2 - tw / 2 - p * 0.25, Hp * 0.64 - p * 0.6, tw + p * 0.5, p * 1.15)
  } else {
    fitText(g, `INODE ${ino}`, maxW, Hp * 0.22, FONTS.silk)
    g.fillText(`INODE ${ino}`, Wp / 2, Hp * 0.27)
    fitText(g, ls[1] || '', maxW, Hp * 0.17, FONTS.silk, 600)
    g.fillText(ls[1] || '', Wp / 2, Hp * 0.5)
    const lk = (ls[2] || '').toUpperCase()
    const p = fitText(g, lk, maxW, Hp * 0.22, FONTS.silk)
    g.fillText(lk, Wp / 2, Hp * 0.74)
    if (st.dead) {
      // the deleted file: its link count boxed in silk
      const tw = g.measureText(lk).width
      g.lineWidth = Math.max(2, Hp * 0.016)
      g.strokeRect(Wp / 2 - tw / 2 - p * 0.3, Hp * 0.74 - p * 0.62, tw + p * 0.6, p * 1.2)
    }
  }
  g.restore()
}
// the deleted name's tab: navy, silk "/var/log/ gabby.log.1", one red strike, "(deleted)" in red
export function paintStruck(g, Wp, Hp) {
  g.save()
  g.fillStyle = NAVY
  g.fillRect(0, 0, Wp, Hp)
  g.fillStyle = SILK
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  fitText(g, '/var/log/', Wp * 0.8, Hp * 0.22, FONTS.silk, 600)
  g.fillText('/var/log/', Wp / 2, Hp * 0.2)
  fitText(g, 'gabby.log.1', Wp * 0.86, Hp * 0.38, FONTS.silk)
  const tw = g.measureText('gabby.log.1').width
  g.fillText('gabby.log.1', Wp / 2, Hp * 0.52)
  g.strokeStyle = '#ff2a3c'
  g.lineWidth = Hp * 0.07
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(Wp / 2 - tw / 2 - 6, Hp * 0.58)
  g.lineTo(Wp / 2 + tw / 2 + 6, Hp * 0.46)
  g.stroke()
  g.fillStyle = '#ff5a66'
  fitText(g, '(deleted)', Wp * 0.6, Hp * 0.2, FONTS.silk, 600)
  g.fillText('(deleted)', Wp / 2, Hp * 0.84)
  g.restore()
}

// ---------------------------------------------------------------- skinned geometry
// pieces in world space, each skinned 1:1 to one bone; one SkinnedMesh per material
class SkinBag {
  constructor() {
    this.b = new Map()
  }
  add(key, geo, bi, hid) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
    if (!g.attributes.normal) g.computeVertexNormals()
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
    g.clearGroups()
    const n = g.attributes.position.count
    const si = new Uint16Array(n * 4)
    const sw = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      si[i * 4] = bi
      sw[i * 4] = 1
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4))
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4))
    g.setAttribute('hid', new THREE.Float32BufferAttribute(new Float32Array(n).fill(hid), 1))
    if (!this.b.has(key)) this.b.set(key, [])
    this.b.get(key).push(g)
  }
}

// ---------------------------------------------------------------- the hero houses
// K: the district kit; mats: key -> material; laser(str, h) -> atlas entry
// Returns { sync(), houses: [{ key, h, x, z, lit(), dead(), fold() }], lidTop(key) }
export function buildHeroes(K, { mats, laser, root, build }) {
  const { paper, plan } = K
  const U15 = K.Y.upper
  const keys = Object.keys(HEROES)
  const n = keys.length
  const planMesh = plan.find('yard:hero:brick') || plan.find('yard:hero:stone')
  const sk = planMesh?.skeleton
  if (!sk) throw new Error('board yard: the plan has no hero skeleton')
  // our bones (east wall, lid) per house: matrixWorld set every sync, rest = identity
  const extra = []
  const extraBone = () => {
    const b = new THREE.Bone()
    b.matrixAutoUpdate = false
    b.matrixWorldAutoUpdate = false
    extra.push(b)
    return sk.bones.length + extra.length - 1
  }

  // the live labels: one canvas, a 512 x 320 slot per hero and one for the struck tab
  const PW = 512
  const PH = 320
  const CW = 1024
  const slots = keys.map((k, i) => [(i % 2) * PW, Math.floor(i / 2) * PH, PW, PH])
  const struckSlot = [PW, 2 * PH, 450, 126]
  const CH = 3 * PH
  const cv = document.createElement('canvas')
  cv.width = CW
  cv.height = CH
  const cg = cv.getContext('2d')
  cg.fillStyle = NAVY
  cg.fillRect(0, 0, CW, CH)
  cg.save()
  cg.translate(struckSlot[0], struckSlot[1])
  paintStruck(cg, struckSlot[2], struckSlot[3])
  cg.restore()
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const labelMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.16, roughness: 0.42 })
  // the LED windows: lit by each house's use (uLit[hid]); grey glass when off
  const uLit = { value: new Array(n).fill(0) }
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  winMat.userData.glow = true
  winMat.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = uLit
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float hid;\nvarying float vHid;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHid = hid;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uLit[${n}];\nvarying float vHid;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  {
    float L = 0.0;
    for (int i = 0; i < ${n}; i++) if (abs(vHid - float(i)) < 0.5) L = uLit[i];
    // a shut LED is grey glass, never a dim colour
    diffuseColor.rgb = mix(vec3(0.05, 0.05, 0.056), vec3(2.1, 1.12, 0.42) * (0.4 + 0.6 * L), smoothstep(0.03, 0.2, L));
  }`,
      )
  }
  winMat.customProgramCacheKey = () => 'boardYardWin'
  const M = { ...mats, win: winMat, struck: labelMat }

  const bag = new SkinBag()
  const houses = []
  const _m = new THREE.Matrix4()
  keys.forEach((key, hid) => {
    const spec = HEROES[key]
    const h = paper.house(key)
    const grp = h.root
    const bones = grp.children.filter((o) => o.isBone)
    const [base, body, shore, board] = bones
    const [front, back, west, east0, ridge] = body.children.filter((o) => o.isBone)
    const [door, inner, red] = front.children.filter((o) => o.isBone)
    const [wplate] = west.children.filter((o) => o.isBone)
    if (!ridge || !red || !wplate || !board) throw new Error(`board yard: unexpected bones in house ${key}`)
    const bi = (b) => {
      const i = sk.bones.indexOf(b)
      if (i < 0) throw new Error(`board yard: bone not in the plan skeleton (${key})`)
      return i
    }
    const B = { base: bi(base), body: bi(body), front: bi(front), back: bi(back), west: bi(west), door: bi(door), inner: bi(inner), red: bi(red), shore: bi(shore), wplate: bi(wplate), board: bi(board), east: extraBone(), lid: extraBone() }
    const x = YARD.cols[spec.col]
    const z = YARD.rows[spec.row]
    const Gm = new THREE.Matrix4().makeTranslation(x, U15, z)
    const Gi = Gm.clone().invert()
    const struckPlane = slotPlane(NAMEBOARD.w, NAMEBOARD.h, struckSlot, CW, CH)
    // the static parts (base) go to the district's build; the rest is skinned
    const sb = build
    socParts({ hero: true, hidden: key === 'gabby.hidden', ino: String(spec.inode), laser, struckPlane }, (bone, k, geo) => {
      if (bone === 'base') sb.addM(k, geo, Gm)
      else bag.add(HERO_ALIAS[k] || k, geo.applyMatrix4(Gm), B[bone], hid)
    })
    // the label face on its tab (static bone: base; skinned so it shares the canvas material)
    bag.add('struck', slotPlane(PLAQUE.w, PLAQUE.h, slots[hid], CW, CH).applyMatrix4(mat(PLAQUE.x, PLAQUE.y, PLAQUE.z)).applyMatrix4(Gm), B.base, hid)
    const bodyInv = sk.boneInverses[B.body]
    houses.push({ key, h, x, z, hid, Gm, Gi, body, east0, ridge, bodyInv, B, drawn: null, slot: slots[hid] })
  })

  // the skeleton: the plan's bones and inverses, then ours (identity inverses)
  const skeleton = new THREE.Skeleton([...sk.bones, ...extra], [...sk.boneInverses, ...extra.map(() => new THREE.Matrix4())])
  const sphere = new THREE.Sphere(new THREE.Vector3(-180, U15 + 2, -4), 24)
  const meshes = []
  for (const [k, list] of bag.b) {
    const material = M[k]
    if (!material) throw new Error(`board yard: no material ${k}`)
    const geo = mergeGeometries(list, false)
    const mesh = new THREE.SkinnedMesh(geo, material)
    mesh.name = `board:yard:hero:${k}`
    mesh.bind(skeleton, new THREE.Matrix4())
    mesh.boundingSphere = sphere
    mesh.frustumCulled = false
    mesh.castShadow = SHADOW_KEYS.has(k)
    mesh.receiveShadow = !material.userData?.glow
    root.add(mesh)
    meshes.push(mesh)
  }

  // per sync: our bones from the plan house's state, the windows, the labels
  const _a = new THREE.Matrix4()
  const _b = new THREE.Matrix4()
  const _c = new THREE.Matrix4()
  const _d = new THREE.Matrix4()
  const _q = new THREE.Quaternion()
  const _e = new THREE.Euler()
  const lidY = (f) => {
    const fr = ease2(0.26, 0.8, f)
    return WT - (WT - PL - 0.05) * fr
  }
  function sync() {
    let dirty = false
    for (const H of houses) {
      const st = H.h.state || {}
      const f = st.fold ?? 0
      // rest -> now for the body (the lean, the shudder), in world space
      _a.multiplyMatrices(H.body.matrixWorld, H.bodyInv)
      // the east wall falls OUT (hinge on its outer foot, dropping to the board)
      const fwE = ease2(0.38, 0.84, f)
      _b.makeTranslation(W / 2, PL * (1 - fwE), 0).multiply(_c.makeRotationZ((-fwE * Math.PI) / 2)).multiply(_d.makeTranslation(-W / 2, -PL, 0))
      extra[H.B.east - sk.bones.length].matrixWorld.multiplyMatrices(_a, _c.multiplyMatrices(H.Gm, _b).multiply(H.Gi))
      // the lid drops onto the rubble, askew (the plan's ridge: yaw and roll), sliding east
      const fr = ease2(0.26, 0.8, f)
      _e.set(0, 0.14 * fr, 0.085 * fr, 'YXZ')
      _q.setFromEuler(_e)
      _b.compose(new THREE.Vector3(0.55 * fr, lidY(f), 0.1 * fr), _q, new THREE.Vector3(1, 1, 1)).multiply(_c.makeTranslation(0, -WT, 0))
      extra[H.B.lid - sk.bones.length].matrixWorld.multiplyMatrices(_a, _c.multiplyMatrices(H.Gm, _b).multiply(H.Gi))
      // the windows: lit with the file's use, out as it goes
      uLit.value[H.hid] = clamp01((st.lit ?? 0) * (1 - smooth(0.12, 0.3, f)))
      // the label: repaint when the plaque text changes
      const txt = st.plaque ?? ''
      if (H.drawn !== txt) {
        H.drawn = txt
        cg.save()
        cg.translate(H.slot[0], H.slot[1])
        paintPlaque(cg, H.slot[2], H.slot[3], txt)
        cg.restore()
        dirty = true
      }
    }
    if (dirty) tex.needsUpdate = true
  }
  sync()
  return {
    sync,
    houses,
    meshes,
    // the lid's top (world y) for a hero this frame (the heap sits on gabby.hidden's)
    lidTop(key) {
      const H = houses.find((q) => q.key === key)
      return U15 + lidY(H?.h.state?.fold ?? 0) + LID
    },
    lit(key) {
      const H = houses.find((q) => q.key === key)
      return uLit.value[H.hid]
    },
  }
}
