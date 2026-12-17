// Variant: NIGHT CLERK. The shell as the building's night-shift caretaker —
// up 200 days without a reboot and in no hurry about anything. A rust knit
// cardigan over a stout frame, a tweed flat cap whose brass badge is her
// prompt ("$", "#" under sudo), half-moon specs she peers over, carpet
// slippers. On her work belt: a lantern whose flame is the text cursor, and a
// great ring of tags numbered 0, 1, 2 — stdin, stdout, stderr, the three files
// she always has open. The .bash_history is the night register, a tall
// cloth-bound ledger.
//
// fork + exec: the forked copy is a half-size clerk who swaps the flat cap for
// a bellhop's pillbox with the program's name on its band, runs the errand and
// comes back with a printed slip.
import * as THREE from 'three'
import { makeFigure, part, rbox, toon, toonRamp, textTexture, decal, outline, INK } from '../../rig.js'

export const meta = {
  id: 'nightclerk',
  order: 4,
  name: 'Night Clerk',
  pitch:
    'A stout night-shift caretaker, up 200 days without a reboot: rust cardigan, tweed flat cap with a brass "$" badge, half-moon specs, slippers. On her belt, a lantern whose flame is the cursor and a big keyring of tags 0, 1, 2 — her open stdin, stdout and stderr.',
}

const C = {
  skin: '#f3e4cc',
  knit: '#934329', // cardigan, the dominant block
  rib: '#6a2c18', // ribbing, collar, cuffs
  skirt: '#5a4a63',
  legs: '#8a6a5c', // thick stockings
  slipper: '#efe2c4',
  pom: '#7a3a5a',
  fluff: '#f2e6cf',
  cap: '#6e6457',
  capDark: '#544b41',
  hair: '#b9bccd' /* silver with a blue rinse */,
  brass: '#f0c96a',
  belt: '#4a3226',
  iron: '#2f2a28',
  tag: '#f1e3bd',
  tagErr: '#e98a73',
  button: '#f2e6cf',
  ledger: '#2f5a4a',
  cursor: '#a6f5b0',
  rootCursor: '#ff8f7a',
  rootPlate: '#1d1a22',
  rootBand: '#d0362b',
  pill: '#2b3556',
  specs: '#4a3226',
}

// ---------------------------------------------------------------- textures
const _tex = {}
function canvasTex(key, w, h, draw, repeat) {
  if (_tex[key]) return _tex[key]
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  t.anisotropy = 4
  return (_tex[key] = t)
}
// vertical knit ribs (multiplied over the material colour)
const knitTex = (rep) =>
  canvasTex(`knit${rep}`, 64, 64, (g) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 64, 64)
    g.fillStyle = 'rgba(70,30,20,0.16)'
    for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 5, 64)
    g.fillStyle = 'rgba(255,255,255,0.0)'
  }, [rep, 4])
// tweed fleck
const tweedTex = () =>
  canvasTex('tweed', 64, 64, (g) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 64, 64)
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 260; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(40,30,20,0.22)' : 'rgba(255,240,220,0.25)'
      g.fillRect(Math.floor(rnd() * 64), Math.floor(rnd() * 64), 2, 1)
    }
  }, [6, 3])
const glowTex = () =>
  canvasTex('glow', 64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, 'rgba(255,255,255,0.9)')
    r.addColorStop(0.35, 'rgba(255,255,255,0.35)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 64, 64)
  })
const nameTagTex = () =>
  canvasTex('nametag', 256, 128, (g) => {
    g.fillStyle = '#f7efdc'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#2f5a4a'
    g.fillRect(0, 0, 256, 14)
    g.fillStyle = INK
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '900 96px ui-rounded, system-ui, sans-serif'
    g.fillText('1144', 128, 74)
  })
let _slip
function slipLines() {
  if (_slip) return _slip
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#3a342c'
  for (let i = 0; i < 9; i++) g.fillRect(4, 8 + i * 13, 30 + ((i * 37) % 55), 4)
  _slip = new THREE.CanvasTexture(c)
  return _slip
}
const glyphTex = {}
const glyph = (ch, fg = INK, font = '900 104px ui-monospace, Menlo, monospace') =>
  (glyphTex[ch + fg + font] ||= textTexture(ch, { w: 128, h: 128, fg, font }))
// the tag numbers in a rounded sans: a mono 0 is slashed and reads as an empty set
const digit = (ch) => glyph(ch, INK, '900 110px ui-rounded, system-ui, sans-serif')

function knitMat(color, rep = 14) {
  return new THREE.MeshToonMaterial({ color, map: knitTex(rep), gradientMap: toonRamp() })
}
const glowMat = (color, opacity = 1) =>
  new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 })

// ---------------------------------------------------------------- body shape
// cardigan, torso-local (hips at 0): stout, widest at the waist
const CARDI = [
  [0.0, -0.17], [0.37, -0.17], [0.385, -0.12], [0.382, -0.04], [0.362, 0.07], [0.326, 0.18], [0.29, 0.29], [0.255, 0.38],
  [0.21, 0.45], [0.15, 0.515], [0.075, 0.553], [0.0, 0.56],
]
function radiusAt(y) {
  if (y <= CARDI[1][1]) return CARDI[1][0]
  for (let i = 1; i < CARDI.length - 1; i++) {
    const [r0, y0] = CARDI[i]
    const [r1, y1] = CARDI[i + 1]
    if (y >= y0 && y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
  }
  return 0
}
// a point on the cardigan at angle phi from the front, height y; and the
// rotation that lays a flat thing on it
function onBody(obj, phi, y, out = 0.004) {
  const r = radiusAt(y) + out
  obj.position.set(Math.sin(phi) * r, y, Math.cos(phi) * r)
  const slope = (radiusAt(y + 0.02) - radiusAt(y - 0.02)) / 0.04
  obj.rotation.set(-Math.atan(slope) * 0.9, phi, 0, 'YXZ')
  return obj
}

// the shawl collar as one swept roll: a half-round section laid on the
// cardigan, high at the back of the neck, sweeping down to a V at the front
function shawlGeometry() {
  const N = 56
  const M = 10
  const g0 = 0.1 // half-gap at the front, radians
  const pos = []
  const idx = []
  for (let i = 0; i <= N; i++) {
    const phi = g0 + (i / N) * (Math.PI * 2 - 2 * g0)
    const f = Math.pow(Math.max(0, Math.cos(phi)), 2.2)
    const yc = 0.49 - 0.15 * f
    const end = Math.min(1, Math.min(phi - g0, Math.PI * 2 - g0 - phi) / 0.35)
    const taper = 0.35 + 0.65 * Math.sin((end * Math.PI) / 2)
    const h = 0.065 * taper
    const b = 0.05 * taper
    for (let j = 0; j <= M; j++) {
      const v = (j / M) * Math.PI
      const y = yc + h * Math.cos(v)
      const r = radiusAt(y) + b * Math.sin(v) - 0.008
      pos.push(Math.sin(phi) * r, y, Math.cos(phi) * r)
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j
      const b = a + M + 1
      idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

// ---------------------------------------------------------------- headgear
function flatCap(L) {
  const g = new THREE.Group()
  const tweed = new THREE.MeshToonMaterial({ color: C.cap, map: tweedTex(), gradientMap: toonRamp() })
  // the crown: a low, wide dome hinged at the front so the back rides up and
  // the front sits snapped down onto the peak — the flat-cap wedge
  const tilt = new THREE.Group()
  tilt.position.z = 0.42
  tilt.rotation.x = 0.2
  g.add(tilt)
  const crown = part(new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), C.cap, { ol: 0.014 })
  crown.material = tweed
  crown.scale.set(0.36, 0.13, 0.38)
  crown.position.z = -0.4
  // the band tapers in under the crown to meet the head, so the cap sits on
  // her rather than hovering like a lid
  const band = part(new THREE.CylinderGeometry(1, 0.8, 0.07, 32, 1, true), C.capDark, { ol: 0.008, extra: { side: THREE.DoubleSide } })
  band.scale.set(0.355, 1, 0.375)
  band.position.set(0, -0.02, -0.4)
  const btn = part(new THREE.SphereGeometry(0.032, 12, 8), C.capDark, { ol: 0.006 })
  btn.scale.y = 0.5
  btn.position.set(0, 0.133, -0.4)
  // brass badge on the front slope: the prompt
  const B = 0.5 // badge face elevation above horizontal
  const n = new THREE.Vector3(0, Math.sin(B), Math.cos(B))
  const plate = part(new THREE.CylinderGeometry(0.066, 0.066, 0.016, 24), L.brass, { ol: 0.006 })
  plate.rotation.x = Math.PI / 2 - B
  plate.position.set(0, 0.05, -0.03)
  const gl = decal(glyph('$'), 0.11, 0.11)
  gl.rotation.x = -B
  gl.position.copy(plate.position).addScaledVector(n, 0.0095)
  tilt.add(crown, band, btn, plate, gl)
  // the peak, tucked under the crown's front edge
  const peak = part(new THREE.CylinderGeometry(0.2, 0.2, 0.024, 28, 1, false, -Math.PI / 2, Math.PI), C.capDark, { ol: 0.01 })
  peak.scale.set(1.1, 1, 0.8)
  peak.position.set(0, -0.004, 0.27)
  peak.rotation.x = 0.13
  g.add(peak)
  g.userData = { glyph: gl, plate, band }
  return g
}

// the forked copy's errand cap: a bellhop's pillbox with the program's name
function pillbox(name) {
  const g = new THREE.Group()
  const R = 0.235
  const box = part(new THREE.CylinderGeometry(R, R + 0.012, 0.2, 32), C.pill, { ol: 0.012 })
  box.position.y = 0.1
  const top = part(new THREE.CylinderGeometry(R - 0.004, R, 0.014, 32), C.brass, { ol: 0 })
  top.position.y = 0.204
  const trim = part(new THREE.TorusGeometry(R + 0.012, 0.012, 6, 32), C.brass, { ol: 0.005 })
  trim.rotation.x = Math.PI / 2
  trim.position.y = 0.006
  // the program's name on a cream band all the way round, printed four times
  // so it reads from whichever side she's seen as she trots off
  const tex = textTexture(name, { w: 384, h: 128, fg: INK, bg: '#f7f0df', font: '900 100px ui-monospace, Menlo, monospace', pad: 24 })
  tex.wrapS = THREE.RepeatWrapping
  tex.repeat.x = 4
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.008, R + 0.01, 0.11, 48, 1, true, -Math.PI / 4, Math.PI * 2),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
  )
  band.position.y = 0.1
  const btn = part(new THREE.SphereGeometry(0.03, 10, 8), C.brass, { ol: 0.005 })
  btn.position.y = 0.215
  btn.scale.y = 0.6
  g.add(box, top, trim, band, btn)
  g.rotation.set(-0.06, 0, -0.14)
  g.position.set(0.04, 0.12, 0.0)
  return g
}

// ---------------------------------------------------------------- props
function lantern() {
  const g = new THREE.Group() // origin at the hook; hangs down -Y
  const iron = C.iron
  const ring = part(new THREE.TorusGeometry(0.022, 0.006, 6, 14), C.brass, { ol: 0.004 })
  ring.position.y = -0.01
  const hood = part(new THREE.CylinderGeometry(0.022, 0.066, 0.045, 14), iron, { ol: 0.007 })
  hood.position.y = -0.055
  // the glass is always lit in the cursor's colour: only the block blinks
  const glassMat = new THREE.MeshBasicMaterial({ color: C.cursor, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false })
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 16, 1, true), glassMat)
  glass.position.y = -0.135
  const base = part(new THREE.CylinderGeometry(0.068, 0.062, 0.032, 14), iron, { ol: 0.007 })
  base.position.y = -0.205
  g.add(ring, hood, glass, base)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const post = part(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 5), iron, { ol: 0.004 })
    post.position.set(Math.sin(a) * 0.056, -0.135, Math.cos(a) * 0.056)
    g.add(post)
  }
  // the flame is a block cursor
  const flameMat = glowMat(C.cursor)
  const flame = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.066, 0.02), flameMat)
  flame.position.y = -0.135
  const wick = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.02), flameMat)
  wick.position.y = -0.172
  const haloMat = new THREE.SpriteMaterial({ map: glowTex(), color: C.cursor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  const halo = new THREE.Sprite(haloMat)
  halo.scale.setScalar(0.34)
  halo.position.y = -0.135
  g.add(flame, wick, halo)
  g.userData = { flame, wick, halo, flameMat, haloMat, glassMat }
  return g
}

function keyring() {
  const g = new THREE.Group() // origin at the belt clip
  const clip = part(rbox(0.035, 0.06, 0.02, 0.008), C.brass, { ol: 0.005 })
  clip.position.y = -0.02
  const ring = part(new THREE.TorusGeometry(0.075, 0.011, 8, 28), C.brass, { ol: 0.006 })
  ring.position.y = -0.115
  g.add(clip, ring)
  const swing = new THREE.Group()
  swing.position.y = -0.115
  g.add(swing)
  // three big manila tags: 0 stdin, 1 stdout, 2 stderr
  const tags = []
  ;[['0', -0.8, C.tag], ['1', 0.0, C.tag], ['2', 0.8, C.tagErr]].forEach(([n, a, col], i) => {
    const pv = new THREE.Group()
    pv.rotation.z = a
    pv.position.z = 0.012 + i * 0.006
    const hang = new THREE.Group()
    hang.position.y = -0.075
    const tag = part(rbox(0.1, 0.13, 0.012, 0.016), col, { ol: 0.006 })
    tag.position.y = -0.072
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.009, 10), new THREE.MeshBasicMaterial({ color: INK }))
    hole.position.set(0, -0.02, 0.0065)
    const num = decal(digit(n), 0.1, 0.1)
    num.position.set(0, -0.08, 0.0068)
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.02, 4), new THREE.MeshBasicMaterial({ color: INK }))
    string.position.y = -0.01
    hang.add(tag, hole, num, string)
    pv.add(hang)
    swing.add(pv)
    tags.push(pv)
  })
  // and two old keys behind them
  for (const [a, l] of [[-0.28, 0.15], [0.32, 0.13]]) {
    const pv = new THREE.Group()
    pv.rotation.z = a
    pv.position.z = -0.01
    const k = new THREE.Group()
    k.position.y = -0.075
    const bow = part(new THREE.TorusGeometry(0.02, 0.007, 6, 12), C.brass, { ol: 0.004 })
    bow.position.y = -0.02
    const shaft = part(new THREE.CylinderGeometry(0.007, 0.007, l, 6), C.brass, { ol: 0.004 })
    shaft.position.y = -0.04 - l / 2
    const bit = part(rbox(0.03, 0.025, 0.008, 0.003), C.brass, { ol: 0.004 })
    bit.position.set(0.017, -0.03 - l, 0)
    k.add(bow, shaft, bit)
    pv.add(k)
    swing.add(pv)
  }
  g.userData = { swing, tags }
  return g
}

function ledger() {
  const g = new THREE.Group()
  const cover = part(rbox(0.17, 0.25, 0.04, 0.01), C.ledger, { ol: 0.006 })
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.236, 0.03), toon('#f6efe0'))
  pages.position.x = 0.006
  const spine = part(rbox(0.03, 0.255, 0.046, 0.008), '#7a3b2a', { ol: 0.005 })
  spine.position.x = -0.075
  g.add(pages, cover, spine)
  for (const s of [1, -1]) {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.044), toon(C.brass))
    corner.position.set(0.075, 0.11 * s, 0)
    g.add(corner)
  }
  const labelTex = textTexture('.bash_history', { w: 256, h: 64, fg: INK, bg: '#efe2c2', font: '800 30px ui-monospace, Menlo, monospace' })
  const regTex = textTexture('REGISTER', { w: 256, h: 48, fg: C.brass, font: '800 34px ui-rounded, system-ui, sans-serif' })
  for (const side of [1, -1]) {
    const label = decal(labelTex, 0.13, 0.034, { transparent: false })
    label.position.set(0.008 * side, 0.03, 0.0215 * side)
    const reg = decal(regTex, 0.12, 0.024)
    reg.position.set(0.008 * side, 0.075, 0.0215 * side)
    if (side < 0) label.rotation.y = reg.rotation.y = Math.PI
    g.add(label, reg)
  }
  return g
}

// ---------------------------------------------------------------- the clerk
export function make({ seed = 1 } = {}) {
  const L = {
    id: 'nightclerk',
    skin: C.skin,
    body: C.knit,
    sleeves: C.knit,
    cuffs: C.rib,
    legs: C.legs,
    shoes: C.slipper,
    hands: C.skin,
    brass: C.brass,
    head: { r: 0.36, squash: [1.04, 0.92, 0.96] },
    coatProfile: CARDI,
    seed,
  }
  const fig = makeFigure(L)
  const { torso, head, hands, arms, legs, face } = fig.parts

  // the knit: ribbed texture on cardigan and sleeves
  const knit = knitMat(C.knit, 14)
  const sleeveKnit = knitMat(C.knit, 6)
  torso.children[0].material = knit
  for (const k of ['l', 'r']) {
    const { s, tw, e } = arms[k]
    s.position.x = 0.272 * (k === 'l' ? 1 : -1)
    s.position.y = 0.4
    tw.children[0].material = sleeveKnit // upper
    e.children[0].material = sleeveKnit // fore
    e.children[1].scale.set(1.05, 1.3, 1.05) // fatter rib cuff
  }

  // skirt below the cardigan
  const skirt = part(
    new THREE.LatheGeometry([[0.0, -0.26], [0.378, -0.26], [0.385, -0.24], [0.36, -0.16], [0.33, -0.08], [0.0, -0.08]].map(([r, y]) => new THREE.Vector2(r, y)), 28),
    C.skirt,
  )
  torso.add(skirt)
  // ribbed hem band
  const hem = part(new THREE.TorusGeometry(0.372, 0.026, 8, 36), C.rib, { ol: 0.008 })
  hem.rotation.x = Math.PI / 2
  hem.position.y = -0.158
  torso.add(hem)

  // shawl collar: one thick knitted roll that sits high round the back of
  // the neck and runs down the front into two lapels that meet in a V over
  // the cream blouse
  const blouse = part(new THREE.CircleGeometry(0.15, 3, Math.PI / 2 + Math.PI / 3, Math.PI * 2), C.fluff, { ol: 0 })
  blouse.scale.set(0.85, 1.15, 1)
  onBody(blouse, 0, 0.47, -0.004)
  blouse.rotateZ(0)
  torso.add(blouse)
  const collar = new THREE.Mesh(shawlGeometry(), knitMat(C.rib, 10))
  collar.material.side = THREE.DoubleSide
  outline(collar, 0.01)
  torso.add(collar)
  // the PID knitted into the back, staff-cardigan style
  const backPid = decal(textTexture('1144', { w: 256, h: 112, fg: '#f2e6cf', font: '900 92px ui-monospace, Menlo, monospace' }), 0.3, 0.13)
  onBody(backPid, Math.PI, 0.25, 0.006)
  torso.add(backPid)
  // placket line and big cream buttons
  const inkMat = new THREE.MeshBasicMaterial({ color: INK })
  for (const y of [0.26, 0.15, 0.04]) {
    const b = part(new THREE.CylinderGeometry(0.026, 0.026, 0.016, 14), C.button, { ol: 0.005 })
    onBody(b, 0, y, 0.006)
    b.rotateX(Math.PI / 2)
    torso.add(b)
  }
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.42, 0.01), inkMat)
  onBody(placket, 0, 0.05, 0.001)
  placket.position.y = 0.06
  placket.rotation.x = -0.06
  torso.add(placket)
  // name tag (PID) on her right chest, a pencil in the left breast pocket
  const tag = decal(nameTagTex(), 0.18, 0.09, { transparent: false })
  onBody(tag, -0.44, 0.24, 0.006)
  torso.add(tag)
  const pocket = part(rbox(0.1, 0.09, 0.012, 0.01), C.rib, { ol: 0.005 })
  onBody(pocket, 0.42, 0.22, 0.004)
  torso.add(pocket)
  const pencil = part(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 6), '#f0c040', { ol: 0.004 })
  onBody(pencil, 0.46, 0.27, 0.012)
  pencil.rotateZ(-0.2)
  torso.add(pencil)

  // work belt with the lantern and the keyring
  const belt = part(new THREE.TorusGeometry(0.383, 0.022, 8, 40), C.belt, { ol: 0.006 })
  belt.rotation.x = Math.PI / 2
  belt.position.y = -0.06
  const buckle = part(rbox(0.075, 0.06, 0.02, 0.008), C.brass, { ol: 0.005 })
  onBody(buckle, 0, -0.06, 0.02)
  torso.add(belt, buckle)
  const lamp = lantern()
  const lampHook = new THREE.Group()
  onBody(lampHook, 0.9, -0.06, 0.03)
  lampHook.rotation.set(0, 0, 0)
  lamp.scale.setScalar(1.6)
  lampHook.add(lamp)
  torso.add(lampHook)
  const keys = keyring()
  const keyHook = new THREE.Group()
  onBody(keyHook, -0.6, -0.06, 0.03)
  keyHook.rotation.set(0, -0.6, 0)
  keyHook.add(keys)
  torso.add(keyHook)

  // slippers instead of shoes
  for (const k of ['l', 'r']) {
    const foot = legs[k].children[1]
    foot.visible = false
    const sl = part(rbox(0.17, 0.085, 0.27, 0.04), C.slipper, { ol: 0.01 })
    sl.position.set(0, -0.455, 0.05)
    legs[k].children[0].scale.set(1.25, 1, 1.25) // sturdy legs in thick stockings
    const pom = part(new THREE.SphereGeometry(0.048, 12, 8), C.pom, { ol: 0.006 })
    pom.position.set(0, -0.405, 0.12)
    pom.scale.set(1.15, 0.8, 1)
    const cuff = part(new THREE.TorusGeometry(0.09, 0.025, 6, 16), C.pom, { ol: 0.006 })
    cuff.rotation.x = Math.PI / 2
    cuff.position.set(0, -0.415, 0.0)
    legs[k].add(sl, pom, cuff)
  }

  // ---- head: a silver set, rosy cheeks, a laugh line, half-moon specs, the cap
  // the set: a shell of hair round the back and sides, its front edge hidden
  // under a column of curls so the hairline is bumpy rather than cut
  const hr = 0.36 * 1.05
  const OPEN = 1.2 // half-angle of the face opening
  const hairShell = part(new THREE.SphereGeometry(hr, 32, 16, Math.PI / 2 + OPEN, Math.PI * 2 - OPEN * 2, 0, 2.15), C.hair, { ol: 0.01, extra: { side: THREE.DoubleSide } })
  hairShell.scale.set(1.04, 0.92, 0.96)
  head.add(hairShell)
  const curlGeo = {}
  const curl = (dx, dy, dz, rr) => {
    const c = part((curlGeo[rr] ||= new THREE.SphereGeometry(rr, 12, 9)), C.hair, { ol: 0.007 })
    c.position.copy(fig.surf(dx, dy, dz, rr * 0.45).p)
    head.add(c)
  }
  // edge columns, temple to jaw
  for (const s of [1, -1]) {
    ;[[0.3, 0.05], [0.14, 0.058], [-0.02, 0.06], [-0.18, 0.058], [-0.33, 0.054]].forEach(([dy, rr], i) => {
      const a = OPEN - 0.06 + (i % 2) * 0.08
      curl(Math.sin(a) * s, dy, Math.cos(a), rr)
    })
  }
  // a bubble perm round the back: three rows above the rolled set at the nape
  const rows = [[-0.42, 13, 0.058], [-0.17, 11, 0.06], [0.1, 10, 0.06], [0.42, 9, 0.058]]
  rows.forEach(([dy, n, rr], j) => {
    const span = Math.PI * 2 - 2 * (OPEN + 0.18)
    for (let i = 0; i < n; i++) {
      const a = OPEN + 0.18 + ((i + (j % 2) * 0.5) / (n - 0.5)) * span
      curl(Math.sin(a), dy, Math.cos(a), rr)
    }
  })

  const cheekMat = new THREE.MeshBasicMaterial({ color: '#ef9c92', transparent: true, opacity: 0.55, depthWrite: false })
  for (const s of [1, -1]) {
    const { p, q } = fig.surf(0.55 * s, -0.16, 0.82, 0.003)
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.048, 18), cheekMat)
    ch.position.copy(p)
    ch.quaternion.copy(q)
    ch.scale.y = 0.7
    face.add(ch)
  }

  // one soft laugh line at the outer corner of each eye: 200 days of kindly
  // squinting
  const creaseMat = new THREE.MeshBasicMaterial({ color: '#d4b394' })
  for (const s of [1, -1]) {
    const { p, q } = fig.surf(0.6 * s, 0.07, 0.79, 0.002)
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0045, 4, 10, 0.7), creaseMat)
    c.position.copy(p)
    c.quaternion.copy(q)
    c.rotateZ(s > 0 ? -0.35 : Math.PI - 0.35)
    c.translateX(-0.03)
    face.add(c)
  }

  // half-moon specs, dark line-work frames low on the nose: the straight top
  // bar crosses the bottom of her pupils and she peers over it
  const specs = new THREE.Group()
  const lensCursor = new THREE.Mesh(new THREE.PlaneGeometry(0.013, 0.024), glowMat(C.cursor))
  const frameMat = new THREE.MeshBasicMaterial({ color: C.specs })
  const lensMat = new THREE.MeshBasicMaterial({ color: '#d8ecff', transparent: true, opacity: 0.22, depthWrite: false })
  for (const s of [1, -1]) {
    const { p, q } = fig.surf(0.27 * s, 0.0, 0.96, 0.04)
    const g = new THREE.Group()
    g.position.copy(p)
    g.quaternion.copy(q)
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.007, 5, 18, Math.PI), frameMat)
    arc.rotation.z = Math.PI
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.104, 5), frameMat)
    bar.rotation.z = Math.PI / 2
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18, Math.PI, Math.PI), lensMat)
    g.add(arc, bar, lens)
    if (s > 0) {
      lensCursor.position.set(0.02, -0.024, 0.002)
      g.add(lensCursor)
    }
    specs.add(g)
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.28, 5), frameMat)
    arm.rotation.x = Math.PI / 2
    arm.position.set(p.x * 1.15 + 0.045 * s, p.y + 0.01, p.z - 0.16)
    arm.rotation.y = -0.3 * s
    specs.add(arm)
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 4, 10, Math.PI), frameMat)
  bridge.position.copy(fig.surf(0, 0.0, 1, 0.045).p)
  specs.add(bridge)
  head.add(specs)

  // the cap rides a little up and back so the brows clear the peak
  const hatPivot = new THREE.Group()
  hatPivot.position.set(0, 0.25, -0.01)
  hatPivot.rotation.set(-0.03, 0, 0.05)
  head.add(hatPivot)
  const cap = flatCap(L)
  hatPivot.add(cap)

  // ---- props in hand
  const book = ledger()
  book.position.set(-0.03, -0.07, 0.07)
  book.rotation.set(-1.1, 0.15, 0.25)
  hands.l.add(book)

  const slip = new THREE.Group()
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), new THREE.MeshBasicMaterial({ color: '#fbf6ea', side: THREE.DoubleSide }))
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), new THREE.MeshBasicMaterial({ map: slipLines(), transparent: true, side: THREE.DoubleSide }))
  lines.position.z = 0.001
  slip.add(paper, lines)
  slip.position.set(0, -0.1, 0.05)
  slip.rotation.x = -0.4
  hands.r.add(slip)

  // ---- exec: the flat cap comes off, the errand pillbox goes on. The errand
  // runner travels light: no keyring, no lantern, just the cap and the slip.
  let progCap = null
  const caps = new Map() // one pillbox per program, kept for this figure
  fig.exec = (name) => {
    if (name && !caps.has(name)) caps.set(name, pillbox(name))
    const next = name ? caps.get(name) : null
    if (next === progCap) return
    if (progCap) hatPivot.remove(progCap)
    progCap = next
    cap.visible = !name
    keyHook.visible = lampHook.visible = !name
    if (progCap) hatPivot.add(progCap)
  }

  let isRoot = null
  const lu = lamp.userData
  const cu = cap.userData
  const brassMat = cu.plate.material
  const rootPlateMat = toon(C.rootPlate)
  const bandMat = cu.band.material
  const rootBandMat = toon(C.rootBand)
  const clamp01 = (x) => Math.min(1, Math.max(0, x))
  fig.onSet = (o, t) => {
    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    // stout: the arms rest a little out from the body, except in the poses
    // where the hands have somewhere to be
    const busy = clamp01((pose.think || 0) + (pose.notebook || 0) + (pose.arms || 0) + (pose.type || 0) + (pose.point || 0) + (pose.knock || 0))
    const w = 1 - busy
    arms.l.s.rotation.z += 0.16 * w
    arms.r.s.rotation.z -= 0.16 * w
    // folded arms sit on top of the cardigan, not inside it
    const fold = pose.arms || 0
    arms.l.s.rotation.x -= 0.4 * fold
    arms.r.s.rotation.x -= 0.4 * fold
    arms.l.e.position.z = 0.06 * fold
    arms.r.e.position.z = 0.06 * fold

    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      const gl = cu.glyph
      gl.material.map = root ? glyph('#', C.rootCursor) : glyph('$')
      gl.material.needsUpdate = true
      cu.plate.material = root ? rootPlateMat : brassMat
      cu.band.material = root ? rootBandMat : bandMat
      const col = root ? C.rootCursor : C.cursor
      lu.flameMat.color.set(col)
      lu.haloMat.color.set(col)
      lu.glassMat.color.set(col)
      lensCursor.material.color.set(col)
    }
    // the lantern never goes out: the glass and halo stay lit and the block
    // cursor blinks at 1 Hz while she waits for input (an underscore on the
    // off beat); a steady underscore while a command runs
    const waiting = !!o.cursor
    const on = waiting && Math.floor((t + 0.25) * 2) % 2 === 0
    lu.flame.visible = on
    lu.wick.visible = !on
    lensCursor.visible = !waiting || on
    lu.halo.visible = true
    lu.haloMat.opacity = root ? 1 : on ? 0.9 : 0.7
    lu.halo.scale.setScalar(root ? 0.45 : on ? 0.38 : 0.26)

    // things on the belt swing: a slow idle sway plus the stride
    const ph = o.walk != null ? o.walk * Math.PI * 2 : 0
    const stride = o.walk != null ? Math.sin(ph) : 0
    lamp.rotation.z = Math.sin(t * 1.3 + seed) * 0.05 + stride * 0.18
    lamp.rotation.x = (o.walk != null ? 0.12 : 0) + Math.sin(t * 0.9) * 0.03
    const ks = keys.userData
    ks.swing.rotation.z = Math.sin(t * 1.1 + seed * 2) * 0.05 - stride * 0.15
    ks.tags.forEach((pv, i) => (pv.children[0].rotation.z = Math.sin(t * 2.3 + i * 1.7) * 0.04 + stride * 0.1 * (i - 1)))

    const nb = o.notebook ?? pose.notebook ?? 0
    book.visible = nb > 0.35
    pencil.visible = !book.visible
    slip.visible = (o.slip ?? 0) > 0.5
  }
  fig.set({ t: 0 })
  return fig
}
