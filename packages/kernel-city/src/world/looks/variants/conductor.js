// Variant: the station master of job control. The shell as the woman who
// runs the platform: a peacock-teal coat cut like a bell (nipped waist, wide
// short skirt, boots and striped trousers below), brick-vermilion piping and a
// single column of brass buttons. Her flat-topped railway cap carries a curved
// departure board as its badge, showing her prompt: "$" and a blinking cursor,
// or "#" in red under sudo, when the whole cap goes signal red and her piping
// turns to gold braid.
//
// The waiting-for-input cursor is also a railway hand lamp at her left hip:
// its green lens blinks with the board's cursor (red under root), so the state
// reads in a wide shot. A leather satchel with a brass "&" on the flap (jobs
// sent to the background) rides her right hip; a whistle hangs at her collar
// and a pocket watch on a chain sits at her right breast. Her PID is on an
// enamel number plate at the back of the cap. Her .bash_history is the
// platform timetable on a clipboard.
//
// Forked children are porters: exec swaps her cap for a soft vermilion
// porter's cap with the program's name on a cream band across the front and
// again on the top.
import * as THREE from 'three'
import { makeFigure, part, rbox, toonRamp, textTexture, decal, INK } from '../../rig.js'

export const meta = {
  id: 'conductor',
  order: 5,
  name: 'Station Master',
  pitch:
    'The shell as station master of job control: a peacock-teal bell coat with vermilion piping, and a railway cap whose badge is a departure board showing her prompt ($ and a blinking cursor; the cap turns signal red with # under sudo). A hand lamp at her hip blinks while she waits for input; her forks are porters with the program name on their caps.',
}

const LOOK = {
  id: 'conductor',
  skin: '#f3e9d2',
  body: '#1f8796', // peacock teal
  legs: '#2a2933',
  shoes: '#1f1a17',
  hands: '#fbf8f0', // white gloves
  cuffs: '#d9573b',
  crimson: '#d9573b', // brick vermilion piping
  cream: '#f7f0df',
  leather: '#6e3f22',
  rootCap: '#c0262c', // signal red
  gold: '#f2c14e',
  brass: '#e9b955',
  hair: '#7a3626',
  cursor: '#7dff98',
  rootCursor: '#ff6a52',
  visor: '#121317',
  pid: '1144',
  head: { r: 0.36, squash: [1, 0.93, 0.95] },
  // a bell coat: fitted at the waist, flaring hard to a short wide hem so the
  // boots and striped trousers show below it
  coatProfile: [
    [0.0, -0.24], [0.4, -0.24], [0.392, -0.205], [0.365, -0.17], [0.3, -0.105], [0.24, -0.035], [0.2, 0.04], [0.208, 0.12], [0.27, 0.3], [0.262, 0.42], [0.19, 0.5], [0.09, 0.55], [0.0, 0.56],
  ],
}

// radius of the coat at height y (torso-local)
function coatR(y) {
  const P = LOOK.coatProfile
  for (let i = 1; i < P.length; i++) {
    const [r0, y0] = P[i - 1]
    const [r1, y1] = P[i]
    if ((y - y0) * (y - y1) <= 0 && y1 !== y0) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
  }
  return 0.25
}
// a point on the coat's surface at height y, angle a (0 = front, + toward her left)
function onCoat(y, a, out = 0) {
  const r = coatR(y) + out
  return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
}

const texCache = {}
const tex = (key, make) => (texCache[key] ||= make())
const prompt = (ch, color) => tex(`p${ch}${color}`, () => textTexture(ch, { w: 128, h: 128, fg: color, font: '900 120px ui-monospace, Menlo, monospace' }))

function ownToon(color) {
  return new THREE.MeshToonMaterial({ color, gradientMap: toonRamp() })
}

function tube(points, radius, color, ol = 0) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return part(new THREE.TubeGeometry(curve, 24, radius, 6, false), color, { ol })
}

// wrap a flat geometry (centred, facing +Z) around a vertical cylinder of
// radius R, so plates sit flush on a round crown; the centre stays at z = 0
function bend(geo, R) {
  const p = geo.attributes.position
  const n = geo.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / R
    const r = R + p.getZ(i)
    p.setXYZ(i, Math.sin(a) * r, p.getY(i), Math.cos(a) * r - R)
    if (n) {
      const nx = n.getX(i)
      const nz = n.getZ(i)
      n.setXYZ(i, nx * Math.cos(a) + nz * Math.sin(a), n.getY(i), -nx * Math.sin(a) + nz * Math.cos(a))
    }
  }
  p.needsUpdate = true
  if (n) n.needsUpdate = true
  return geo
}

// the station master's cap: a flat-topped teal crown, a brass band, an unlit
// black peak, and the departure board as its badge
const CROWN_R = 0.262
function stationCap(L, mats) {
  const g = new THREE.Group()
  const crown = part(
    new THREE.LatheGeometry(
      [[0.0, 0.0], [0.27, 0.0], [0.268, 0.05], [0.258, 0.19], [0.262, 0.212], [0.25, 0.226], [0, 0.23]].map(([r, y]) => new THREE.Vector2(r, y)),
      36,
    ),
    L.body,
  )
  crown.material = mats.crown
  // vermilion piping round the top edge, brass band round the base
  const piping = part(new THREE.TorusGeometry(0.259, 0.012, 6, 44), L.crimson, { ol: 0 })
  piping.material = mats.piping
  piping.rotation.x = Math.PI / 2
  piping.position.y = 0.212
  const band = part(new THREE.CylinderGeometry(0.275, 0.276, 0.05, 36, 1, true), L.brass, { ol: 0.006 })
  band.position.y = 0.026
  // the peak: a half disc hinged at the crown's front edge, tipped down, unlit
  const peak = new THREE.Group()
  peak.position.set(0, 0.008, 0.2)
  peak.rotation.x = 0.32
  const visorMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.024, 28, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: L.visor }))
  visorMesh.scale.set(1, 1, 0.82)
  visorMesh.castShadow = true
  peak.add(visorMesh)
  // the outline: a slightly fatter ink copy behind
  const visorOl = new THREE.Mesh(visorMesh.geometry, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }))
  visorOl.scale.set(1.03, 1.4, 1.04)
  visorMesh.add(visorOl)
  // the departure board, curved onto the crown face
  const board = new THREE.Group()
  const BR = CROWN_R + 0.012
  board.position.set(0, 0.112, BR - 0.002)
  board.rotation.x = -0.05
  const frame = part(bend(rbox(0.31, 0.155, 0.026, 0.014), BR), L.brass, { ol: 0.006 })
  const screenMat = new THREE.MeshBasicMaterial({ color: '#10201a', toneMapped: false })
  const screen = new THREE.Mesh(bend(new THREE.PlaneGeometry(0.27, 0.118, 16, 1), BR + 0.014), screenMat)
  screen.position.z = 0.0145
  const glyph = new THREE.Mesh(bend(new THREE.PlaneGeometry(0.135, 0.135, 8, 1), BR + 0.016), new THREE.MeshBasicMaterial({ map: prompt('$', '#ffc24a'), transparent: true, depthWrite: false, toneMapped: false }))
  // glyph and cursor slide round the crown axis to their places on the board
  const glyphPivot = new THREE.Group()
  glyphPivot.rotation.y = -0.058 / BR
  glyphPivot.position.set(0, 0, -BR)
  glyph.position.set(0, 0, BR + 0.017)
  glyphPivot.add(glyph)
  const cursorPivot = new THREE.Group()
  cursorPivot.rotation.y = 0.062 / BR
  cursorPivot.position.set(0, 0, -BR)
  const cursor = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.09), new THREE.MeshBasicMaterial({ color: L.cursor, toneMapped: false }))
  cursor.position.set(0, -0.004, BR + 0.0185)
  cursorPivot.add(cursor)
  board.add(frame, screen, glyphPivot, cursorPivot)
  // her PID on an enamel number plate at the back of the crown
  const pidPivot = new THREE.Group()
  pidPivot.rotation.y = Math.PI
  const pidPlate = new THREE.Group()
  pidPlate.position.set(0, 0.11, CROWN_R + 0.008)
  const pidBack = part(bend(rbox(0.2, 0.08, 0.016, 0.012), CROWN_R + 0.008), L.cream, { ol: 0.005 })
  const pidTxt = new THREE.Mesh(
    bend(new THREE.PlaneGeometry(0.18, 0.068, 8, 1), CROWN_R + 0.017),
    new THREE.MeshBasicMaterial({ map: tex('pid', () => textTexture(L.pid, { w: 256, h: 96, fg: '#16313a', font: '900 84px ui-monospace, Menlo, monospace' })), transparent: true, depthWrite: false }),
  )
  pidPlate.add(pidBack, pidTxt)
  pidPivot.add(pidPlate)
  g.add(crown, piping, band, peak, board, pidPivot)
  g.userData = { glyph, cursor, screenMat }
  return g
}

// a porter's soft cap: a cream band with the program's name across the whole
// front, a soft vermilion top that overhangs it (the name again on top, for
// high cameras) and a short black peak
const porterGeo = {}
function porterCap(L, name) {
  porterGeo.band ||= new THREE.CylinderGeometry(0.262, 0.27, 0.15, 32, 1, true)
  porterGeo.top ||= new THREE.SphereGeometry(0.3, 28, 12)
  porterGeo.label ||= new THREE.CylinderGeometry(0.274, 0.282, 0.13, 24, 1, true, -0.78, 1.56)
  porterGeo.peak ||= new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24, 1, false, -Math.PI / 2, Math.PI)
  const g = new THREE.Group()
  const band = part(porterGeo.band, L.cream, { ol: 0.007 })
  band.position.y = 0.075
  const top = part(porterGeo.top, L.crimson, { ol: 0.009 })
  top.scale.set(1.05, 0.34, 1.05)
  top.position.set(0, 0.16, 0.0)
  const labelTex = tex(`porter-${name}`, () => textTexture(name, { w: 256, h: 96, fg: INK, font: '900 88px ui-monospace, Menlo, monospace' }))
  const label = new THREE.Mesh(porterGeo.label, new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false }))
  label.position.y = 0.075
  const topLabel = decal(labelTex, 0.38, 0.14)
  topLabel.rotation.x = -Math.PI / 2
  topLabel.position.set(0, 0.264, 0.02)
  const peak = new THREE.Mesh(porterGeo.peak, new THREE.MeshBasicMaterial({ color: L.visor }))
  peak.position.set(0, 0.008, 0.16)
  peak.rotation.x = 0.28
  g.add(band, top, label, topLabel, peak)
  g.scale.setScalar(1.2)
  return g
}

export function make({ seed } = {}) {
  const L = { ...LOOK, seed: seed ?? 1 }
  const fig = makeFigure(L)
  const { torso, head, hands, arms } = fig.parts
  const mats = { crown: ownToon(L.body), piping: ownToon(L.crimson), trim: ownToon(L.crimson) }
  // her own cuff material, so root can turn it to gold braid
  for (const k of ['l', 'r']) arms[k].e.children[1].material = mats.trim

  // ---------------------------------------------------------------- coat
  // standing collar
  const collar = part(new THREE.CylinderGeometry(0.165, 0.2, 0.07, 24, 1, true), L.crimson, { ol: 0.007 })
  collar.material = mats.trim
  collar.position.y = 0.5
  torso.add(collar)
  // piping: waist seam and a fat hem
  const waist = part(new THREE.TorusGeometry(coatR(0.04) + 0.004, 0.013, 6, 36), L.crimson, { ol: 0 })
  waist.material = mats.trim
  waist.rotation.x = Math.PI / 2
  waist.position.y = 0.04
  const hem = part(new THREE.TorusGeometry(0.4, 0.024, 6, 44), L.crimson, { ol: 0.006 })
  hem.material = mats.trim
  hem.rotation.x = Math.PI / 2
  hem.position.y = -0.232
  torso.add(waist, hem)
  // the skirt opens at the front and has a vent at the back
  const inkM = new THREE.MeshBasicMaterial({ color: INK })
  for (const a of [0, Math.PI]) {
    const p0 = onCoat(0.03, a, 0.003)
    const p1 = onCoat(-0.225, a, 0.003)
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1, 0.01), inkM)
    line.position.copy(p0).add(p1).multiplyScalar(0.5)
    line.scale.y = p0.distanceTo(p1)
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p0.clone().sub(p1).normalize())
    torso.add(line)
  }
  // single-breasted: one column of brass buttons
  for (const y of [0.1, 0.18, 0.26, 0.34, 0.42]) {
    const b = part(new THREE.SphereGeometry(0.022, 10, 8), L.brass, { ol: 0.004 })
    b.position.copy(onCoat(y, 0, 0.004))
    b.scale.z = 0.6
    torso.add(b)
  }
  for (const side of [1, -1]) {
    // back waist buttons
    const bb = part(new THREE.SphereGeometry(0.02, 10, 8), L.brass, { ol: 0.004 })
    bb.position.copy(onCoat(0.07, Math.PI + 0.25 * side, 0.004))
    torso.add(bb)
  }

  // the background-jobs satchel: a leather pouch at her right hip on a strap
  // over the left shoulder, an "&" on its brass-edged flap
  const SA = -0.82 // satchel angle on the coat (her right)
  const along = (y0, a0, y1, a1, n, out) => {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const k = i / n
      pts.push(onCoat(y0 + (y1 - y0) * k, a0 + (a1 - a0) * k, out).toArray())
    }
    return pts
  }
  const S = [0.17, 0.5, 0.0]
  const strapF = tube([S, ...along(0.44, 0.5, -0.02, SA + 0.12, 8, 0.006)], 0.016, L.leather, 0.004)
  const strapB = tube([S, ...along(0.44, 2.7, -0.02, SA + 0.25 + Math.PI * 2, 10, 0.006)], 0.016, L.leather, 0.004)
  torso.add(strapF, strapB)
  const satchel = new THREE.Group()
  satchel.position.copy(onCoat(-0.12, SA, 0.06))
  satchel.rotation.set(-0.12, SA, 0)
  const pouch = part(rbox(0.19, 0.16, 0.075, 0.022), L.leather, { ol: 0.006 })
  const flapEdge = part(rbox(0.198, 0.096, 0.018, 0.012), L.brass, { ol: 0.004 })
  flapEdge.position.set(0, 0.036, 0.035)
  const flap = part(rbox(0.176, 0.08, 0.02, 0.01), '#4f2c17', { ol: 0 })
  flap.position.set(0, 0.04, 0.04)
  const amp = decal(tex('amp', () => textTexture('&', { w: 128, h: 128, fg: '#f2c14e', font: '900 120px ui-rounded, system-ui, sans-serif' })), 0.11, 0.11)
  amp.position.set(0, 0.032, 0.0515)
  satchel.add(pouch, flapEdge, flap, amp)
  torso.add(satchel)

  // the hand lamp at her left hip: the cursor you can see across a city block
  const LA = 0.5
  const lamp = new THREE.Group()
  lamp.position.copy(onCoat(-0.07, LA, 0.07))
  lamp.rotation.set(-0.1, LA, 0)
  const lampBody = part(new THREE.CylinderGeometry(0.05, 0.052, 0.14, 16), L.brass, { ol: 0.006 })
  const lampTop = part(new THREE.CylinderGeometry(0.025, 0.05, 0.035, 16), '#3a3d44', { ol: 0.005 })
  lampTop.position.y = 0.087
  const bail = part(new THREE.TorusGeometry(0.045, 0.007, 6, 16, Math.PI), '#3a3d44', { ol: 0 })
  bail.position.y = 0.1
  const lensRim = part(new THREE.TorusGeometry(0.047, 0.01, 6, 20), '#3a3d44', { ol: 0 })
  lensRim.position.z = 0.05
  const lensMat = new THREE.MeshBasicMaterial({ color: '#1d3b27', toneMapped: false })
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), lensMat)
  lens.position.z = 0.052
  const haloMat = new THREE.MeshBasicMaterial({ color: L.cursor, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), haloMat)
  halo.position.z = 0.056
  lamp.add(lampBody, lampTop, bail, lensRim, lens, halo)
  const hook = tube([onCoat(0.04, LA - 0.05, 0.012).toArray(), onCoat(0.0, LA, 0.05).toArray(), [lamp.position.x, lamp.position.y + 0.12, lamp.position.z]], 0.006, '#3a3d44')
  torso.add(lamp, hook)

  // whistle at the collar on a short lanyard (her left), clear of folded arms
  const wp = onCoat(0.4, 0.36, 0.022)
  const lanyard = tube([onCoat(0.5, 0.12, 0.0).toArray(), onCoat(0.46, 0.3, 0.015).toArray(), [wp.x, wp.y + 0.02, wp.z]], 0.007, L.crimson)
  const whistle = new THREE.Group()
  whistle.position.copy(wp)
  whistle.rotation.set(0.1, 0.36, -1.2)
  const wBody = part(new THREE.CylinderGeometry(0.02, 0.02, 0.065, 12), L.brass, { ol: 0.004 })
  wBody.rotation.z = Math.PI / 2
  const wBall = part(new THREE.SphereGeometry(0.028, 12, 10), L.brass, { ol: 0.004 })
  wBall.position.x = -0.03
  whistle.add(wBody, wBall)
  torso.add(lanyard, whistle)

  // pocket watch on a chain from a button to her right breast pocket
  const WA = -0.5
  const wq = onCoat(0.3, WA, 0.012)
  const chain = tube([onCoat(0.34, 0, 0.008).toArray(), onCoat(0.31, WA * 0.5, 0.014).toArray(), [wq.x, wq.y + 0.035, wq.z]], 0.005, L.brass)
  const watch = new THREE.Group()
  watch.position.copy(wq)
  watch.rotation.y = WA
  const case_ = part(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 20), L.brass, { ol: 0.004 })
  case_.rotation.x = Math.PI / 2
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.031, 20), new THREE.MeshBasicMaterial({ color: '#fbf6ea' }))
  dial.position.z = 0.0085
  const hand1 = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.024), inkM)
  hand1.position.set(0, 0.01, 0.0095)
  watch.add(case_, dial, hand1)
  torso.add(chain, watch)

  // trouser stripes and boots
  for (const k of ['l', 'r']) {
    const side = k === 'l' ? 1 : -1
    const leg = fig.parts.legs[k]
    const stripe = part(new THREE.BoxGeometry(0.014, 0.3, 0.03), L.crimson, { ol: 0 })
    stripe.position.set(0.074 * side, -0.25, 0)
    leg.add(stripe)
    leg.children[1].visible = false
    const boot = part(rbox(0.16, 0.12, 0.29, 0.045), L.shoes, { ol: 0.01 })
    boot.position.set(0, -0.442, 0.07)
    leg.add(boot)
  }

  // ---------------------------------------------------------------- head
  // auburn bob: cut near-vertical so the hairline drops behind the cheek,
  // side locks to the jaw, a bun high and to
  // one side at the back
  const { r, squash } = L.head
  const hair = part(new THREE.SphereGeometry(r * 1.04, 32, 16, 0, Math.PI * 2, 0, 1.66), L.hair, { ol: 0.01 })
  hair.rotation.x = -1.4
  const hairPivot = new THREE.Group()
  hairPivot.scale.set(...squash)
  hairPivot.add(hair)
  head.add(hairPivot)
  const lockGeo = new THREE.SphereGeometry(1, 16, 12)
  for (const side of [1, -1]) {
    const s = fig.surf(0.94 * side, -0.16, 0.2, 0.006)
    const lock = part(lockGeo, L.hair, { ol: 0.008 })
    lock.position.copy(s.p)
    lock.quaternion.copy(s.q)
    lock.rotateZ(0.12 * side)
    lock.scale.set(0.036, 0.15, 0.03)
    head.add(lock)
  }
  const bun = part(new THREE.SphereGeometry(0.11, 16, 12), L.hair, { ol: 0.01 })
  const bp = fig.surf(0.22, 0.16, -1, 0.075).p
  bun.position.copy(bp)
  head.add(bun)
  const bunPin = part(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 6), L.brass, { ol: 0 })
  bunPin.position.copy(bp)
  bunPin.position.z -= 0.025
  bunPin.rotation.z = 0.9
  head.add(bunPin)

  const capPivot = new THREE.Group()
  capPivot.position.set(0, 0.268, -0.01)
  capPivot.rotation.set(-0.08, 0, -0.06)
  head.add(capPivot)
  const cap = stationCap(L, mats)
  capPivot.add(cap)
  const porters = new Map()
  let porter = null

  // ---------------------------------------------------------------- props
  // the timetable: .bash_history on a clipboard, tipped toward her face
  const notebook = new THREE.Group()
  const nbInner = new THREE.Group()
  const board = part(rbox(0.19, 0.25, 0.015, 0.012), '#6b4a2f', { ol: 0.006 })
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.168, 0.212), new THREE.MeshBasicMaterial({ map: timetable(), toneMapped: false }))
  sheet.position.set(0, -0.012, 0.009)
  const clamp = part(rbox(0.08, 0.03, 0.025, 0.008), L.brass, { ol: 0.004 })
  clamp.position.set(0, 0.115, 0.012)
  nbInner.add(board, sheet, clamp)
  notebook.add(nbInner)
  notebook.position.set(-0.03, -0.08, 0.07)
  // held tipped back toward her eyes, face still to the front (set in onSet)
  const NB_AIM = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.8, 0.25, 0.05))
  hands.l.add(notebook)

  // a ticket, punched: what the porter brings back
  const slip = new THREE.Group()
  const ticket = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ map: ticketTex(), side: THREE.DoubleSide, toneMapped: false }))
  const ticketOl = new THREE.Mesh(new THREE.PlaneGeometry(0.236, 0.156), new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }))
  ticketOl.position.z = -0.002
  slip.add(ticketOl, ticket)
  slip.position.set(0.02, -0.1, 0.07)
  const SLIP_AIM = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, -0.35, 0.25))
  hands.r.add(slip)

  // ---------------------------------------------------------------- behaviour
  fig.exec = (name) => {
    if (porter) porter.visible = false
    porter = null
    cap.visible = !name
    if (name) {
      if (!porters.has(name)) {
        const p = porterCap(L, name)
        capPivot.add(p)
        porters.set(name, p)
      }
      porter = porters.get(name)
      porter.visible = true
    }
  }

  const smooth = (a, b, x) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  let isRoot = null
  fig.onSet = (o, t) => {
    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      const { glyph, screenMat } = cap.userData
      glyph.material.map = root ? prompt('#', '#ffd9cf') : prompt('$', '#ffc24a')
      glyph.material.needsUpdate = true
      screenMat.color.set(root ? '#5a0f12' : '#10201a')
      mats.crown.color.set(root ? L.rootCap : L.body)
      mats.piping.color.set(root ? L.gold : L.crimson)
      mats.trim.color.set(root ? L.gold : L.crimson)
    }
    const col = root ? L.rootCursor : L.cursor
    const on = Math.floor((t + 0.25) * 2) % 2 === 0 // 1 Hz blink
    const lit = !!o.cursor && on
    cap.userData.cursor.visible = lit
    cap.userData.cursor.material.color.set(col)
    lensMat.color.set(lit ? col : root ? '#4a1612' : '#1d3b27')
    halo.visible = lit
    haloMat.color.set(col)

    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    // the bell coat is wider than the rig's: let hanging arms clear it
    let busy = 0
    for (const [k, w] of Object.entries(pose)) if (k !== 'idle') busy += w || 0
    const free = Math.max(0, 1 - busy)
    arms.l.s.rotation.z += 0.12 * free
    arms.r.s.rotation.z -= 0.12 * free

    // props keep a readable facing whatever the hand is doing
    fig.root.updateMatrixWorld(true)
    const aim = (obj, hand, q) => {
      hand.getWorldQuaternion(_hq)
      fig.rig.getWorldQuaternion(_rq)
      obj.quaternion.copy(_hq.invert()).multiply(_rq).multiply(q)
    }
    aim(notebook, hands.l, NB_AIM)
    aim(slip, hands.r, SLIP_AIM)

    const nb = o.notebook ?? pose.notebook ?? 0
    const nk = smooth(0.35, 0.6, nb)
    notebook.visible = nk > 0.001
    nbInner.scale.setScalar(1.4 * nk)
    const sk = Math.min(1, Math.max(0, ((o.slip ?? 0) - 0.5) * 2))
    slip.visible = sk > 0.001
    slip.scale.setScalar(sk)
  }
  fig.set({ t: 0 })
  return fig
}

const _hq = new THREE.Quaternion()
const _rq = new THREE.Quaternion()

let _tt
function timetable() {
  if (_tt) return _tt
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 324
  const g = c.getContext('2d')
  g.fillStyle = '#fbf6ea'
  g.fillRect(0, 0, 256, 324)
  g.fillStyle = '#c8402c'
  g.fillRect(0, 0, 256, 56)
  g.fillStyle = '#fbf6ea'
  g.font = '800 30px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('.bash_history', 128, 30)
  g.fillStyle = '#3a342c'
  for (let i = 0; i < 10; i++) {
    const y = 74 + i * 24
    g.fillRect(14, y, 28, 9)
    g.fillRect(56, y, 50 + ((i * 41) % 130), 9)
  }
  g.fillStyle = 'rgba(58,52,44,0.3)'
  g.fillRect(48, 64, 3, 250)
  _tt = new THREE.CanvasTexture(c)
  _tt.colorSpace = THREE.SRGBColorSpace
  _tt.anisotropy = 4
  return _tt
}

let _tk
function ticketTex() {
  if (_tk) return _tk
  const c = document.createElement('canvas')
  c.width = 176
  c.height = 112
  const g = c.getContext('2d')
  g.fillStyle = '#f4e7c4'
  g.fillRect(0, 0, 176, 112)
  g.fillStyle = '#d9573b'
  g.fillRect(0, 0, 176, 26)
  g.fillStyle = '#3a342c'
  for (let i = 0; i < 4; i++) g.fillRect(12, 40 + i * 17, 50 + ((i * 37) % 60), 8)
  // the punched hole
  g.fillStyle = '#1b1714'
  g.beginPath()
  g.arc(150, 80, 11, 0, Math.PI * 2)
  g.fill()
  _tk = new THREE.CanvasTexture(c)
  _tk.colorSpace = THREE.SRGBColorSpace
  return _tk
}
