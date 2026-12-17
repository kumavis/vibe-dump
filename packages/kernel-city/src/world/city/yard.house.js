// The Inode Yard's house, in brass & gaslight (design/CLOCKWORK.md §9 "inode"):
// a small gable-fronted brick cottage on a stone plinth, slate roof, oak door
// in a stone surround, two gaslit sashes, a chimney, an enamel "INO n · LINKS k"
// plate on the gable and the full plate ("INODE n / size · owner / links k") on
// a cast-iron standard in front. The deleted house (gabby.hidden) leans west on
// raking timber shores, with a red lamp over its door.
//
// houseParts(o, emit) emits every piece in house-local metres (origin at the
// house centre on the ground, front facing +z) tagged with the bone it rides:
//   base (static), body (the lean), front, back, west, east (the walls, hinged
//   at their feet), door (the leaf, hinged on its west jamb), inner (the warm
//   hall seen through the open door), ridge / roofW / roofE (the roof), shore
//   (the rakers), wplate (the wall plate and needles), red, board.
// The decor houses merge the pieces into the city Builder; the hero houses
// (yard.js) skin them to one skeleton so all five fold in a handful of calls.
import * as THREE from 'three'
import { C, FONTS, enamel, M, cyl, surfMat, SURF, TEX, U } from './kit.js'

// house size: the paper-era footprint exactly (YARD.hw / hd); E = eave
// height (old floor 0.12 + wall 2.8), RH = ridge rise
export const H = { W: 3.6, D: 3.2, T: 0.22, PL: 0.3, E: 2.92, RH: 1.5 }
export const ROOF_A = Math.atan2(H.RH, H.W / 2)
export const ROOF_L = Math.hypot(H.W / 2, H.RH) + 0.24
// where the plate stands: the paper-era post (plaquePos = +1.2, 1.6, D/2 + 1.5)
export const PLAQUE = { x: 1.2, y: 1.6, z: H.D / 2 + 1.47, w: 1.6, h: 1.0 }
export const GABLE_PLATE = { x: 0, y: H.E + 0.55, z: H.D / 2 + 0.03, w: 1.15, h: 0.46 }
// the hidden house's shores: the shared sole plate's foot (west) and the
// lean it stands at; the rakers' heads on the wall plate (eave and mid-wall)
export const SHORE = { x: -H.W / 2 - 1.62, y: 0.04, z: 0.15 }
export const LEAN = 0.055
export const RED_AT = { x: 0, y: H.PL + 2.45, z: H.D / 2 + 0.42 }
// the struck name board, taken down and stood on the plinth ledge against
// the front wall west of the door, below the sash (centre of its foot edge;
// tilt back from the vertical; facing +z). Low enough to read under the
// lit window, high enough to clear the caption band in the close framings.
export const BOARD = { x: -1.38, y: H.PL + 0.005, z: H.D / 2 + 0.1, w: 1.5, h: 0.42, tilt: 0.15 }
// the door leaf's hinge (west jamb) and how far it swings in when held open
export const DOOR = { x: -0.46, z: H.D / 2 - 0.13, w: 0.92, open: 0.8 }

// the slate's vertex tint: a touch over white so the roof planes catch the
// moon rake and part from the dark Hall behind
export const SLATE_LIFT = new THREE.Color(1.28, 1.32, 1.42)
const bx = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).applyMatrix4(M(x, y, z, ry, rx, rz))
// a beam from a to b (Vector3 or [x,y,z]), w x d section
export function beam(a, b, w, d = w) {
  const A = a.isVector3 ? a : new THREE.Vector3(...a)
  const Bv = b.isVector3 ? b : new THREE.Vector3(...b)
  const dir = Bv.clone().sub(A)
  const len = dir.length()
  const g = new THREE.BoxGeometry(w, len, d)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)))
}
// a triangular gable (base w at y0, apex h above) of thickness t, centred on z = zc
function gablePrism(w, h, t, y0, zc) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })
  g.translate(0, y0, zc - t / 2)
  return g
}
// a wall in the x-y plane (x0..x1, y0..y1, thickness t about z = zc) with
// rectangular holes { x0, x1, y0, y1 }: vertical strips, each minus its holes
function holedWall(x0, x1, y0, y1, holes, zc, t) {
  const xs = [...new Set([x0, x1, ...holes.flatMap((h) => [h.x0, h.x1])])].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b)
  const out = []
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i]
    const b = xs[i + 1]
    if (b - a < 1e-4) continue
    const cut = holes.filter((h) => h.x0 <= a + 1e-4 && h.x1 >= b - 1e-4).sort((p, q) => p.y0 - q.y0)
    let y = y0
    for (const h of [...cut, { y0: y1, y1: y1 }]) {
      if (h.y0 - y > 1e-4) out.push(bx(b - a, h.y0 - y, t, (a + b) / 2, (y + h.y0) / 2, zc))
      y = Math.max(y, h.y1)
    }
  }
  return out
}

// o: { tint, door, lit (decor window colour), chimney, lantern, hero, hidden, seed }
export function houseParts(o, emit) {
  const { W, D, T, PL, E, RH } = H
  const zf = D / 2
  const tint = o.tint ?? '#ffffff'
  const STONE = '#c9c1ad'
  // ---- plinth and step (static)
  emit('base', 'stone', bx(W + 0.12, PL, D + 0.12, 0, PL / 2, 0), '#a39b8a')
  emit('base', 'stone', bx(1.25, 0.16, 0.42, 0, 0.08, zf + 0.27), STONE)
  // ---- the front: door, two sashes, gable, stone dressings
  const door = { x0: -0.48, x1: 0.48, y0: PL - 0.01, y1: PL + 2.1 }
  const wins = [-1.05, 1.05].map((x) => ({ x0: x - 0.33, x1: x + 0.33, y0: PL + 0.95, y1: PL + 2.0 }))
  for (const g of holedWall(-W / 2, W / 2, PL, E, [door, ...wins], zf - T / 2, T)) emit('front', 'brick', g, tint)
  emit('front', 'brick', gablePrism(W, RH, T, E, zf - T / 2), tint)
  // brick band at the gable foot, stone string course
  emit('front', 'stone', bx(W + 0.06, 0.13, 0.07, 0, E - 0.04, zf + 0.025), STONE)
  // door: oak (or painted) panel, brass knob and letter plate, stone jambs, lintel and keystone
  emit('door', 'oak', bx(0.92, 2.07, 0.07, 0, PL + 1.035, zf - 0.13), o.door ?? C.oakDoor)
  for (const [y, h] of [[PL + 0.55, 0.7], [PL + 1.5, 0.75]])
    for (const x of [-0.2, 0.2]) emit('door', 'oak', bx(0.3, h, 0.03, x, y, zf - 0.085), o.door ?? C.oakDoor)
  emit('door', 'brass', new THREE.SphereGeometry(0.045, 8, 6).applyMatrix4(M(0.32, PL + 1.02, zf - 0.07)), C.brass)
  emit('door', 'brass', bx(0.3, 0.07, 0.02, 0, PL + 1.12, zf - 0.07), C.brass)
  // the hall behind the door: a warm lamp-lit plane, seen only when the door
  // stands open (hero houses)
  if (o.hero) emit('inner', 'lamp', new THREE.PlaneGeometry(1.5, 2.3).applyMatrix4(M(0.1, PL + 1.15, zf - 0.95)), new THREE.Color(1.3, 0.6, 0.22))
  for (const sx of [-1, 1]) emit('front', 'stone', bx(0.14, 2.12, 0.07, sx * 0.55, PL + 1.06, zf + 0.03), STONE)
  emit('front', 'stone', bx(1.32, 0.22, 0.09, 0, PL + 2.2, zf + 0.04), STONE)
  emit('front', 'stone', bx(0.22, 0.32, 0.12, 0, PL + 2.22, zf + 0.06), '#d6cfbd')
  // the sashes: glass (the window texture), sill, lintel, a glazing-bar frame
  for (const w of wins) {
    const x = (w.x0 + w.x1) / 2
    emit('front', o.hero ? 'win' : 'sash', new THREE.PlaneGeometry(0.66, 1.05).applyMatrix4(M(x, PL + 1.475, zf - 0.1)), o.lit ?? '#ffffff')
    emit('front', 'stone', bx(0.86, 0.08, 0.2, x, PL + 0.91, zf + 0.05), STONE)
    emit('front', 'stone', bx(0.84, 0.17, 0.08, x, PL + 2.08, zf + 0.03), STONE)
    emit('front', 'oak', bx(0.66, 0.05, 0.05, x, PL + 1.48, zf - 0.08), '#e4dac2')
  }
  // gable plate back (the enamel itself is a plate)
  emit('front', 'iron', bx(GABLE_PLATE.w + 0.06, GABLE_PLATE.h + 0.06, 0.03, GABLE_PLATE.x, GABLE_PLATE.y, zf + 0.005), C.iron)
  // a gas lantern on a bracket over the door (lit decor houses)
  if (o.lantern) {
    emit('front', 'iron', bx(0.04, 0.04, 0.42, 0, PL + 2.68, zf + 0.21), C.ironGreen)
    emit('front', 'iron', cyl(0.13, 0.09, 0.08, 4).applyMatrix4(M(0, PL + 2.6, zf + 0.4, Math.PI / 4)), C.ironGreen)
    emit('front', 'lamp', cyl(0.1, 0.07, 0.24, 4).applyMatrix4(M(0, PL + 2.43, zf + 0.4, Math.PI / 4)), C.gasSmall)
    emit('front', 'iron', cyl(0.05, 0.08, 0.06, 4).applyMatrix4(M(0, PL + 2.29, zf + 0.4, Math.PI / 4)), C.ironGreen)
  }
  // ---- back and sides
  for (const g of holedWall(-W / 2, W / 2, PL, E, [{ x0: 0.55, x1: 1.15, y0: PL + 1.0, y1: PL + 1.9 }], -zf + T / 2, T)) emit('back', 'brick', g, tint)
  emit('back', 'brick', gablePrism(W, RH, T, E, -zf + T / 2), tint)
  emit('back', 'sash', new THREE.PlaneGeometry(0.6, 0.9).applyMatrix4(M(0.85, PL + 1.45, -zf + 0.1, Math.PI)), o.hero ? C.windowDark : o.lit ?? C.windowDark)
  emit('back', 'stone', bx(W + 0.06, 0.13, 0.07, 0, E - 0.04, -zf - 0.025), STONE)
  if (o.chimney !== false) {
    emit('back', 'brick', bx(0.62, 1.7, 0.52, 0.85, E + 1.05, -zf + 0.52), tint)
    emit('back', 'stone', bx(0.74, 0.1, 0.64, 0.85, E + 1.95, -zf + 0.52), STONE)
    for (const dx of [-0.14, 0.14]) emit('back', 'stone', cyl(0.085, 0.11, 0.34, 8).applyMatrix4(M(0.85 + dx, E + 2.17, -zf + 0.52)), '#a88a68')
  }
  emit('west', 'brick', bx(T, E - PL, D - 2 * T, -W / 2 + T / 2, PL + (E - PL) / 2, 0), tint)
  emit('east', 'brick', bx(T, E - PL, D - 2 * T, W / 2 - T / 2, PL + (E - PL) / 2, 0), tint)
  // a stone quoin strip on the front corners
  for (const sx of [-1, 1])
    for (let y = PL + 0.15; y < E - 0.2; y += 0.5) emit('front', 'stone', bx(0.26, 0.22, 0.05, sx * (W / 2 - 0.13), y, zf + 0.02), '#bdb5a2')
  // ---- the roof: two slate slabs hinged at the ridge, ridge tiles, painted
  // bargeboards on the gable, iron gutters
  const a = ROOF_A
  const L = ROOF_L
  const ridgeY = E + RH
  for (const s of [-1, 1]) {
    const bone = s < 0 ? 'roofW' : 'roofE'
    const tr = (g) => g.translate((s * L) / 2, 0, 0).rotateZ(-s * a).translate(0, ridgeY, 0)
    emit(bone, 'slate', tr(new THREE.BoxGeometry(L, 0.12, D + 0.5).translate(0, 0.06, 0)), o.slate ?? SLATE_LIFT)
    // cream bargeboards on both gables: the light trim that draws the roof line
    for (const zz of [zf + 0.2, -zf - 0.2]) emit(bone, 'paint', tr(new THREE.BoxGeometry(L - 0.06, 0.24, 0.05).translate(0, -0.07, zz)), C.cream)
    // a cream fascia under the gutter along the eave, then the iron gutter
    emit(bone, 'paint', tr(new THREE.BoxGeometry(0.04, 0.16, D + 0.46).translate((s * (L - 0.1)) / 2, -0.1, 0)), C.cream)
    emit(bone, 'iron', tr(new THREE.BoxGeometry(0.12, 0.1, D + 0.5).translate((s * (L - 0.04)) / 2, -0.04, 0)), C.iron)
  }
  // terracotta ridge tiles, cream finials on both gables
  emit('ridge', 'stone', cyl(0.09, 0.09, D + 0.52, 6).applyMatrix4(M(0, ridgeY + 0.1, 0, 0, Math.PI / 2)), '#8a4a32')
  for (const zz of [zf + 0.22, -zf - 0.22]) {
    emit('ridge', 'paint', bx(0.12, 0.42, 0.12, 0, ridgeY + 0.2, zz), C.cream)
    emit('ridge', 'paint', new THREE.SphereGeometry(0.075, 8, 6).applyMatrix4(M(0, ridgeY + 0.46, zz)), C.cream)
  }
  // ---- the plate standard in front: a cast-iron post, a frame, brass finials
  const P0 = PLAQUE
  emit('base', 'iron', bx(0.1, P0.y - P0.h / 2 + 0.05, 0.1, P0.x, (P0.y - P0.h / 2 + 0.05) / 2, P0.z - 0.07), C.ironGreen)
  emit('base', 'iron', bx(0.2, 0.14, 0.2, P0.x, 0.07, P0.z - 0.07), C.ironGreen)
  emit('base', 'iron', bx(P0.w + 0.1, P0.h + 0.1, 0.05, P0.x, P0.y, P0.z - 0.04), C.ironGreen)
  for (const sx of [-1, 1]) emit('base', 'brass', new THREE.SphereGeometry(0.05, 8, 6).applyMatrix4(M(P0.x + sx * (P0.w / 2 + 0.02), P0.y + P0.h / 2 + 0.08, P0.z - 0.04)), C.brass)

  if (o.hidden) {
    // a raking shore on the west wall: a wall plate with a needle and cleat at
    // each raker's head, and two heavy creosoted rakers splayed from one sole
    // plate, one to the eave (about 60 degrees), one to mid-wall (about 45)
    const CREO = '#2e2219'
    const xw = -W / 2 - 0.06
    emit('wplate', 'oak', bx(0.12, E - PL - 0.2, 1.0, xw, PL + (E - PL) / 2, SHORE.z), '#4a3524')
    const foot = new THREE.Vector3(SHORE.x + 0.12, SHORE.y + 0.14, SHORE.z)
    for (const yTop of [E - 0.25, 1.72]) {
      const head = new THREE.Vector3(xw - 0.1, yTop, SHORE.z)
      emit('wplate', 'oak', bx(0.3, 0.12, 0.14, xw - 0.12, yTop + 0.13, SHORE.z), CREO) // needle
      emit('wplate', 'oak', bx(0.16, 0.24, 0.26, xw - 0.13, yTop + 0.32, SHORE.z), '#3a2a1c') // cleat
      emit('shore', 'oak', beam(foot, head, 0.22, 0.22), CREO)
    }
    // the sole plate, an iron dog at its heel
    emit('shore', 'oak', bx(1.2, 0.16, 0.5, SHORE.x + 0.45, 0.08, SHORE.z), '#3a2a1c')
    emit('shore', 'iron', bx(0.08, 0.08, 0.36, SHORE.x - 0.12, 0.2, SHORE.z), C.iron)
    // the red lamp over the door: an iron bracket and a red glass globe
    emit('front', 'iron', bx(0.05, 0.05, 0.5, RED_AT.x, RED_AT.y + 0.22, H.D / 2 + 0.22), C.iron)
    emit('front', 'iron', cyl(0.03, 0.03, 0.2, 6).applyMatrix4(M(RED_AT.x, RED_AT.y + 0.12, RED_AT.z)), C.iron)
    // the globe: a pure, low-HDR red (blooms red at the core, deep at the
    // edge) in a thin cast-iron cage of four meridians and a cap
    const gy = RED_AT.y - 0.06
    emit('red', 'lamp', new THREE.SphereGeometry(0.16, 14, 10).applyMatrix4(M(RED_AT.x, gy, RED_AT.z)), new THREE.Color(1.15, 0.025, 0.018))
    for (const ry of [0, Math.PI / 2]) emit('red', 'iron', new THREE.TorusGeometry(0.168, 0.011, 4, 18).applyMatrix4(M(RED_AT.x, gy, RED_AT.z, ry)), C.iron)
    emit('red', 'iron', cyl(0.05, 0.09, 0.06, 8).applyMatrix4(M(RED_AT.x, gy + 0.17, RED_AT.z)), C.iron)
  }
}

// ---------------------------------------------------------------- the plates
// A plaque's text (lines from city.storyDefaults and the scenes, e.g.
// 'INODE 1835021\n20G · gabby\nlinks 1' or 'INODE 1835021\nFREED') as enamel:
// cream on navy; links 0 on signal red; FREED cream with the word in red.
export function plaqueState(text) {
  const s = String(text)
  const m = /links\s*(\d+)/i.exec(s)
  return { freed: /FREED/i.test(s), links: m ? Number(m[1]) : null, dead: !!m && m[1] === '0' }
}
const CREAM = '#F2E7CB'
function sizesFor(W, H, rel) {
  const mm = Math.min(W, H) * 0.08
  const tot = rel.reduce((a, b) => a + b * 1.12, 0)
  const k = ((H - mm * 3) * 0.95) / tot
  return rel.map((s) => s * k)
}
export function paintPlaque(g, W, H, text) {
  const st = plaqueState(text)
  const ls = String(text).split('\n')
  if (st.freed) {
    const lines = [{ t: ls[0], f: FONTS.didot, c: C.navyText }, { t: 'FREED', f: FONTS.copper, c: C.redText }]
    enamel(g, W, H, lines, { bg: C.enamelCream, fg: C.navyText, key: C.navyText, sizes: sizesFor(W, H, [1, 1.45]) })
    return
  }
  const lines = ls.map((l, i) => (i === 0 ? { t: l, f: FONTS.didot } : /links/i.test(l) ? { t: l.toUpperCase(), f: FONTS.gill, w: '700' } : { t: l, f: FONTS.gill, w: '600' }))
  const rel = ls.map((l, i) => (i === 0 ? 1.08 : /links/i.test(l) ? 1.0 : 0.84))
  enamel(g, W, H, lines, { bg: st.dead ? C.redEnamel : C.enamelNavy, fg: CREAM, sizes: sizesFor(W, H, rel) })
}
// the small gable plate: "INO n / LINKS k"
export function paintGable(g, W, H, text) {
  const st = plaqueState(text)
  const n = /(\d{3,})/.exec(String(text))?.[1] ?? ''
  if (st.freed) {
    enamel(g, W, H, [{ t: `INO ${n}`, f: FONTS.didot, c: C.navyText }, { t: 'FREED', f: FONTS.gill, c: C.redText }], { bg: C.enamelCream, fg: C.navyText, sizes: sizesFor(W, H, [1, 1]) })
    return
  }
  enamel(g, W, H, [{ t: `INO ${n}`, f: FONTS.didot }, { t: `LINKS ${st.links ?? 1}`, f: FONTS.gill }], { bg: st.dead ? C.redEnamel : C.enamelCream, fg: st.dead ? CREAM : C.navyText, sizes: sizesFor(W, H, [1, 0.92]) })
}
// the struck name board: navy signwriting on cream, one red strike, mud
// splashed up its foot (it stands in the mud)
export function paintBoard(g, W, H, name) {
  g.fillStyle = C.cream
  g.fillRect(0, 0, W, H)
  g.strokeStyle = C.navyText
  g.lineWidth = H * 0.05
  g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12)
  // weathering: mud splashes along the foot (deterministic)
  for (let i = 0; i < 22; i++) {
    const x = ((i * 0.618) % 1) * W
    const y = H * (0.86 + 0.14 * ((i * 0.377) % 1))
    g.fillStyle = `rgba(52,36,20,${0.3 + 0.3 * ((i * 0.71) % 1)})`
    g.beginPath()
    g.arc(x, y, H * (0.03 + 0.06 * ((i * 0.53) % 1)), 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = C.navyText
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let s = H * 0.6
  g.font = `700 ${s}px ${FONTS.didot}`
  while (g.measureText(name).width > W * 0.84 && s > 8) g.font = `700 ${(s -= 2)}px ${FONTS.didot}`
  g.fillText(name, W / 2, H * 0.5)
  g.strokeStyle = C.redText
  g.lineWidth = H * 0.1
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(W * 0.07, H * 0.58)
  g.lineTo(W * 0.93, H * 0.42)
  g.stroke()
}
// the back of a plate standard: "INO n" in cream on navy
export function paintPlateBack(g, W, H, text) {
  const n = /(\d{3,})/.exec(String(text))?.[1] ?? ''
  enamel(g, W, H, [{ t: 'INODE', f: FONTS.gill, w: '600' }, { t: n, f: FONTS.didot }], { bg: C.enamelNavy, fg: CREAM, sizes: sizesFor(W, H, [0.7, 1.1]) })
}

// ---------------------------------------------------------------- hero materials
// Textured surfaces whose world-metre mapping follows the REST position (the
// bind pose), so brick courses stay painted on a wall as it falls instead of
// swimming through it. Same look as the kit's K materials otherwise.
const _rest = {}
export function restMat(kind) {
  if (_rest[kind]) return _rest[kind]
  const m = surfMat({ ...SURF[kind], kernel: true })
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 rest;\nattribute vec3 restN;\nvarying vec3 vRest;\nvarying vec3 vRestN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;\nvRestN = restN;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest;\nvarying vec3 vRestN;')
      .replace('planarUV(vCW, normalize(vWN))', 'planarUV(vRest, normalize(vRestN))')
    // the hero cottages are seen at 2-4 m: lift the near-black burnt bricks
    // toward the brick body so the wall reads as brick, not as noise
    if (kind === 'brick')
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.16, 0.035, 0.022) * vColor.rgb);')
  }
  const k = m.customProgramCacheKey()
  m.customProgramCacheKey = () => `${k}|rest`
  return (_rest[kind] = m)
}
// the hero sashes: TEX.window lit per house (uLit[hid]); uGone[hid] > 0.5
// knocks the glass out (the house is down)
export function heroWindowMat(n) {
  const uLit = { value: new Array(n).fill(0) }
  const uGone = { value: new Array(n).fill(0) }
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, map: TEX.window() })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = uLit
    sh.uniforms.uGone = uGone
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float hid;\nvarying float vHid;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHid = hid;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uLit[${n}];\nuniform float uGone[${n}];\nvarying float vHid;`)
      .replace(
        '#include <color_fragment>',
        `int hi = int(vHid + 0.5);
         float L = 0.0, G = 0.0;
         for (int i = 0; i < ${n}; i++) if (i == hi) { L = uLit[i]; G = uGone[i]; }
         if (G > 0.5) discard;
         vec3 dark = vec3(0.07, 0.09, 0.14);
         vec3 lit = vec3(1.6, 1.25, 0.95) * (0.9 + 0.2 * fract(vHid * 0.37));
         diffuseColor.rgb *= mix(dark, lit, pow(clamp(L, 0.0, 1.0), 0.8)) * vColor;`,
      )
  }
  m.customProgramCacheKey = () => `yardWin|${n}`
  m.userData = { uLit, uGone }
  return m
}
// the freed-block tiles: stone, the red face glowing faintly with the city's
// signal-red pulse (U.uRed)
export function tileMat() {
  const m = surfMat({ ...SURF.stone, kernel: true, rough: 0.45, env: 0.6 })
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r)
    sh.uniforms.uRed = U.uRed
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRed;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         float redK = clamp((vColor.r - vColor.g) * 2.2, 0.0, 1.0);
         totalEmissiveRadiance += vec3(1.0, 0.07, 0.04) * redK * 0.2 * uRed;`,
      )
  }
  const k = m.customProgramCacheKey()
  m.customProgramCacheKey = () => `${k}|yardTile`
  return m
}
