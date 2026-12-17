// Variant: "Hermit". The bash shell as a shell: a small detective in a dark
// sea-green oilskin smock who wears a big coral spiral seashell as a hooded
// cloak. The shell's mouth is her hood: its rolled lip arches over her
// forehead and frames her face, the knobbed spire leans over one shoulder and
// the body whorl hangs down her back. Her prompt is painted big on the spire
// above her brow and on the body whorl behind, and enamelled on a little
// plate at the lip by her cheek, where the cursor blinks after it: "$ _", or
// "# _" as root, when the whole shell darkens to wine with gold bands.
//
// exec: a hermit crab changes shells. The forked copy moves out of the coral
// spiral into a slimmer program shell (lilac for ps, sky for ls...) with the
// program's name painted on its flank and riveted on a tag over her brow.
// The PID survives exec, so 1144 is stencilled on the smock, not the shell.
import * as THREE from 'three'
import { makeFigure, part, rbox, toon, toonRamp, outline, textTexture, decal, INK } from '../../rig.js'

export const meta = {
  id: 'hermit',
  order: 1,
  name: 'Hermit',
  pitch:
    'The bash shell as a seashell: she wears a coral spiral as a hooded cloak, its mouth framing her face and the prompt painted on it. exec is a hermit crab moving house: the copy swaps into a program shell with the name on its flank.',
}

const LOOK = {
  id: 'hermit',
  skin: '#f4e4cc',
  body: '#1e3a42', // oilskin smock: dark backing, so the coral leads
  bodyDark: '#152b32',
  legs: '#24323f',
  shoes: '#56767a', // teal-grey sea boots
  sole: '#e0634a',
  hands: '#f4e4cc',
  hair: '#6b4a2e', // kelp brown
  shell: '#ee7a58', // coral
  shellBand: '#fbe2c4', // cream spiral band
  shellDeep: '#b9493a',
  suture: '#5a1e1c',
  nacre: '#f8c9c0',
  lip: '#f08a68',
  lip2: '#d85c44',
  cream: '#fff1dc',
  rootShell: '#5c1024', // wine
  rootBand: '#f2c14e', // gold
  rootDeep: '#3a0816',
  rootSuture: '#1c0309',
  rootNacre: '#c9707e',
  gold: '#f2c14e',
  plate: '#1d3b5a',
  rope: '#cfae7a',
  cursor: '#a6f5b0',
  rootCursor: '#5c1024',
  pid: '1144',
  head: { r: 0.36, squash: [1, 0.93, 0.95] },
  coatProfile: [
    [0.0, -0.2], [0.3, -0.2], [0.315, -0.16], [0.28, -0.06], [0.255, 0.06], [0.25, 0.14], [0.27, 0.3], [0.255, 0.42], [0.18, 0.5], [0.09, 0.55], [0.0, 0.56],
  ],
}

// ---------------------------------------------------------------- shells
// A gastropod surface: an elliptical tube swept along a conical helix whose
// size grows exponentially; apex up (+Y), the aperture at s = 1 centred on
// (A, 0, 0) and facing +Z. `drop` stretches the lower lip into a long body
// whorl; `knob` gives each whorl a row of shoulder knobs (`knobs` per turn).
const HOME = { turns: 3.2, K: 3.1, A: 0.2, Ca: 0.5, Cb: 0.56, B: 0.9, drop: 0.7, knob: 0.26, knobs: 7, brim: 0.24 }
// a program's shell: slimmer, a pointed spire, no cloak
const AWAY = { turns: 3.4, K: 2.5, A: 0.2, Ca: 0.44, Cb: 0.44, B: 1.15, drop: 0.3, knob: 0.06, knobs: 9 }

const TAU = Math.PI * 2
function shellPoint(C, s, v, out = new THREE.Vector3()) {
  const g = Math.exp(C.K * (s - 1))
  const th = C.turns * TAU * (s - 1)
  const per = Math.max(0, Math.cos(s * C.turns * TAU * C.knobs)) ** 4
  const knob = 1 + C.knob * Math.max(0, Math.cos(v - 0.9)) ** 3 * (0.3 + per)
  const sv = Math.sin(v)
  const ra = C.Ca * g * Math.cos(v) * knob
  // only the body whorl hangs down as a cloak; the spire stays compact
  const dr = C.drop * Math.min(1, Math.max(0, (s - 0.72) / 0.22)) ** 2
  const rb = C.Cb * g * sv * knob * (1 + dr * Math.max(0, -sv) ** 1.5)
  // the outer lip flares forward along its top, a hood brim over her brow
  const br = C.brim ? C.brim * Math.max(0, (s - 0.9) / 0.1) ** 2 * Math.max(0, sv) ** 2 : 0
  return out.set(Math.cos(th) * (C.A * g + ra), C.B * (1 - g) + rb, Math.sin(th) * (C.A * g + ra) + br)
}
// paint(s, v, color) colours each vertex
function shellGeo(C, paint) {
  const NU = 280
  const NV = 44
  const pos = []
  const col = []
  const p = new THREE.Vector3()
  const c = new THREE.Color()
  for (let i = 0; i <= NU; i++) {
    const s = i / NU
    for (let j = 0; j < NV; j++) {
      const v = (j / NV) * TAU
      shellPoint(C, s, v, p)
      pos.push(p.x, p.y, p.z)
      paint(s, v, c)
      col.push(c.r, c.g, c.b)
    }
  }
  const idx = []
  for (let i = 0; i < NU; i++) {
    for (let j = 0; j < NV; j++) {
      const a = i * NV + j
      const b = (i + 1) * NV + j
      const cc = (i + 1) * NV + ((j + 1) % NV)
      const d = i * NV + ((j + 1) % NV)
      idx.push(a, d, b, b, d, cc) // outward-facing
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
const wrapDist = (v, a) => Math.abs(Math.atan2(Math.sin(v - a), Math.cos(v - a)))
const near = (v, a, w) => Math.max(0, 1 - wrapDist(v, a) / w)

// hers: coral with one cream spiral band on the shoulder, axial growth ribs,
// and an ink suture where each whorl laps the one above
const _home = {}
function homeGeo(L, root) {
  if (_home[root]) return _home[root]
  const base = new THREE.Color(root ? L.rootShell : L.shell)
  const band = new THREE.Color(root ? L.rootBand : L.shellBand)
  const deep = new THREE.Color(root ? L.rootDeep : L.shellDeep)
  const sut = new THREE.Color(root ? L.rootSuture : L.suture)
  return (_home[root] = shellGeo(HOME, (s, v, c) => {
    const ph = s * HOME.turns * TAU
    c.copy(base).lerp(deep, Math.max(0, -Math.sin(v)) * 0.55)
    c.lerp(band, Math.min(1, near(v, 0.55, 0.32) * 2.2))
    c.lerp(sut, Math.min(1, near(v, -0.45, 0.1) * 3) * 0.8)
    c.lerp(deep, Math.min(1, near(v, -0.85, 0.22) * 2) * 0.6)
    c.multiplyScalar(0.9 + 0.1 * Math.cos(ph * 14))
    c.lerp(sut, Math.min(1, near(v, 1.65, 0.75) * 4))
  }))
}

// each program's shell gets its own colours: never coral, never hard-hat yellow
const AWAY_PAINT = {
  ps: ['#c3a6e8', '#5f3f9a'], // lilac
  ls: ['#8ec7e6', '#2d5d9a'], // sky
  grep: ['#f4efe4', '#6a4a36'], // pearl and umber
  cat: ['#8fd1b4', '#2f6e5a'], // sea-green
}
const AWAY_FALLBACK = [AWAY_PAINT.ps, AWAY_PAINT.ls, AWAY_PAINT.grep, AWAY_PAINT.cat, ['#e9b8cf', '#8a3d63']]
function awayPaint(name) {
  if (AWAY_PAINT[name]) return AWAY_PAINT[name]
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AWAY_FALLBACK[h % AWAY_FALLBACK.length]
}
const _away = {}
function awayGeo([mainC, stripeC]) {
  const k = mainC + stripeC
  if (_away[k]) return _away[k]
  const m = new THREE.Color(mainC)
  const st = new THREE.Color(stripeC)
  const sut = new THREE.Color(INK)
  const lite = new THREE.Color('#fff8ec')
  // spiral stripes along the whorl, an ink suture
  return (_away[k] = shellGeo(AWAY, (s, v, c) => {
    c.copy(near(v, 0.2, 0.28) > 0 || near(v, -0.9, 0.22) > 0 ? st : m)
    c.lerp(lite, Math.max(0, Math.sin(v)) ** 6 * 0.4)
    c.multiplyScalar(0.9 + 0.1 * Math.cos(s * AWAY.turns * TAU * 12))
    c.lerp(sut, Math.min(1, near(v, 1.4, 0.22) * 2.4))
  }))
}

function lipGeo(C, r, grow = 1) {
  const pts = []
  for (let i = 0; i < 48; i++) {
    const p = shellPoint(C, 1, (i / 48) * TAU)
    p.x = C.A + (p.x - C.A) * grow
    p.y *= grow
    pts.push(p)
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, r, 10, true)
}
const _lips = {}
const lipFor = (k, C, r, grow) => (_lips[k] ||= lipGeo(C, r, grow))

// a shell as worn: outer (vertex colours), nacre lining, a rolled lip with a
// flared outer rim. Its group's origin is the aperture centre.
function wornShell(C, geo, { nacre, lip, lip2, lipKey, lipR = 0.06 }) {
  const g = new THREE.Group()
  const outerMat = new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: toonRamp() })
  const outer = new THREE.Mesh(geo, outerMat)
  outer.castShadow = true
  outline(outer, 0.014)
  const innerMat = new THREE.MeshToonMaterial({ color: nacre, side: THREE.BackSide, gradientMap: toonRamp() })
  const inner = new THREE.Mesh(geo, innerMat)
  const rim = part(lipFor(lipKey, C, lipR, 1), lip, { ol: 0.01 })
  const flare = part(lipFor(lipKey + 'f', C, lipR * 0.6, 1.1), lip2, { ol: 0.008 })
  flare.position.z = -0.03
  const body = new THREE.Group()
  body.position.x = -C.A
  body.add(outer, inner, rim, flare)
  g.add(body)
  return { g, body, outer, inner, innerMat, rim, flare }
}
// a frame on the shell surface at (s, v), z along the outward normal, y up the axis
function onShell(C, s, v, lift = 0.012) {
  const p = shellPoint(C, s, v)
  const dv = shellPoint(C, s, v + 0.01).sub(p)
  const ds = shellPoint(C, s + 0.002, v).sub(p)
  const n = new THREE.Vector3().crossVectors(dv, ds).normalize()
  const x = new THREE.Vector3(0, 1, 0).cross(n).normalize()
  const y = new THREE.Vector3().crossVectors(n, x)
  const o = new THREE.Group()
  o.position.copy(p).addScaledVector(n, lift)
  o.position.x -= C.A
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n))
  return o
}

// a painted glyph: cream, with an ink keyline so it reads on coral or wine
const glyphTex = {}
function glyph(ch, fg, stroke = 10) {
  const key = ch + fg + stroke
  if (glyphTex[key]) return glyphTex[key]
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.font = '900 104px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  if (stroke) {
    g.strokeStyle = INK
    g.lineWidth = stroke
    g.strokeText(ch, 64, 68)
  }
  g.fillStyle = fg
  g.fillText(ch, 64, 68)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return (glyphTex[key] = tex)
}

// ---------------------------------------------------------------- exec: the program's shell
function awayShell(L, name) {
  const paint = awayPaint(name)
  const [main, stripe] = paint
  const w = wornShell(AWAY, awayGeo(paint), { nacre: '#fbe9dc', lip: main, lip2: stripe, lipKey: 'away', lipR: 0.05 })
  w.g.rotation.z = 0.1
  const big = textTexture(name, { w: 256, h: 112, fg: INK, font: '900 100px ui-monospace, Menlo, monospace' })
  const painted = cartouche(name)
  // the name painted big on the flank, both sides
  // the name painted round the shell: on the crown over her brow (where her
  // own shell carries the prompt), on both flanks and on the back
  for (const [s, v, dw] of [[0.78, 0.35, 0.34], [0.86, 0.1, 0.4], [0.905, 0.1, 0.42], [0.98, 0.1, 0.36]]) {
    const f = onShell(AWAY, s, v, 0.07)
    const d = decal(painted, dw, dw * 0.44)
    f.add(d)
    w.g.add(f)
  }
  // ... and an enamel tag riveted over her brow, readable from both sides
  const tag = new THREE.Group()
  const plate = part(rbox(0.6, 0.26, 0.03, 0.04), '#fbf3e2', { ol: 0.014 })
  const label = decal(big, 0.56, 0.24)
  label.position.z = 0.017
  const back = decal(big, 0.56, 0.24)
  back.position.z = -0.017
  back.rotation.y = Math.PI
  tag.add(plate, label, back)
  // it hangs where her prompt plate hangs: at the lip by her cheek
  tag.position.copy(shellPoint(AWAY, 1, -0.35))
  tag.position.x -= 0.1
  tag.position.z += 0.1
  tag.rotation.set(-0.3, 0, 0.1)
  tag.scale.setScalar(0.8)
  w.g.add(tag)
  return w.g
}

// the name painted in a cream cartouche with an ink border, so it reads on any stripe
function cartouche(name) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 112
  const g = c.getContext('2d')
  g.fillStyle = '#fff6e6'
  g.strokeStyle = INK
  g.lineWidth = 8
  g.beginPath()
  g.roundRect(6, 6, 244, 100, 46)
  g.fill()
  g.stroke()
  g.fillStyle = INK
  let size = 84
  g.font = `900 ${size}px ui-monospace, Menlo, monospace`
  while (g.measureText(name).width > 200 && size > 20) g.font = `900 ${(size -= 4)}px ui-monospace, Menlo, monospace`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(name, 128, 60)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

let _ruled
function ruledTex() {
  if (_ruled) return _ruled
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 160
  const g = c.getContext('2d')
  g.fillStyle = '#f7f0e0'
  g.fillRect(0, 0, 128, 160)
  g.fillStyle = '#9fb7c9'
  for (let i = 0; i < 10; i++) g.fillRect(8, 22 + i * 13, 112, 2)
  g.fillStyle = '#2c3440'
  for (let i = 0; i < 8; i++) g.fillRect(12, 14 + i * 13, 22 + ((i * 41) % 80), 5)
  _ruled = new THREE.CanvasTexture(c)
  _ruled.colorSpace = THREE.SRGBColorSpace
  return _ruled
}

export function make({ seed = 1 } = {}) {
  const L = { ...LOOK, seed }
  const fig = makeFigure(L)
  const { torso, head, hands, legs } = fig.parts

  // ---- smock dressing
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.09, 24, 1, true), toon(L.bodyDark, { side: THREE.DoubleSide }))
  outline(collar, 0.008)
  collar.position.y = 0.52
  const hem = part(new THREE.CylinderGeometry(0.303, 0.317, 0.05, 32, 1, true), L.bodyDark, { ol: 0.006 })
  hem.position.y = -0.175
  torso.add(collar, hem)
  for (const y of [0.27, 0.13, 0.0]) {
    // cowrie buttons
    const cw = part(new THREE.SphereGeometry(0.034, 14, 10), L.cream, { ol: 0.006 })
    cw.scale.set(1, 0.72, 0.55)
    cw.position.set(0, y, 0.258 + (y < 0.1 ? 0.01 : 0))
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.006, 0.01), toon('#7a5a3a'))
    slit.position.z = 0.02
    cw.add(slit)
    torso.add(cw)
  }
  // PID: stencilled on the chest and on the back hem (it survives exec; the shell does not)
  const pidTex = textTexture(L.pid, { w: 256, h: 96, fg: '#f3e6c8', font: '800 84px ui-monospace, Menlo, monospace' })
  const pid = decal(pidTex, 0.22, 0.082)
  pid.position.set(0, 0.39, 0.262)
  pid.rotation.x = -0.12
  const pidBack = decal(pidTex, 0.27, 0.1)
  pidBack.position.set(0, -0.11, -0.287)
  pidBack.rotation.set(0.1, Math.PI, 0)
  torso.add(pid, pidBack)
  // rope straps over the shoulders: she wears the shell like a pack
  for (const side of [1, -1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.15 * side, 0.6, -0.16),
      new THREE.Vector3(0.17 * side, 0.55, 0.12),
      new THREE.Vector3(0.175 * side, 0.4, 0.258),
      new THREE.Vector3(0.19 * side, 0.12, 0.27),
      new THREE.Vector3(0.24 * side, -0.02, 0.22),
    ])
    torso.add(part(new THREE.TubeGeometry(curve, 24, 0.02, 6), L.rope, { ol: 0.006 }))
  }
  // sea boots: a coral stripe round the sole
  for (const k of ['l', 'r']) {
    const st = part(rbox(0.158, 0.028, 0.25, 0.012), L.sole, { ol: 0.005 })
    st.position.set(0, -0.48, 0.045)
    legs[k].add(st)
  }

  // ---- hair: a kelp-brown bob, the fringe up off the brows, tufts at the jaw
  const hair = part(new THREE.SphereGeometry(L.head.r * 1.05, 28, 16, 0, TAU, 0, 1.22), L.hair, { ol: 0.01 })
  hair.scale.set(...L.head.squash)
  hair.rotation.x = -0.22
  head.add(hair)
  for (const side of [1, -1]) {
    const tuft = part(new THREE.SphereGeometry(0.085, 14, 10), L.hair, { ol: 0.008 })
    tuft.scale.set(0.55, 1.45, 1)
    tuft.position.set(0.3 * side, -0.05, -0.12)
    tuft.rotation.z = -0.15 * side
    head.add(tuft)
  }

  // ---- the shell: pivot at the aperture centre, around her head
  const pivot = new THREE.Group()
  // tipped forward so the lip arches over her brow like a hood
  pivot.position.set(0.05, 0.84, -0.02)
  pivot.rotation.set(0.25, 0.05, 0.12)
  torso.add(pivot)
  const home = wornShell(HOME, homeGeo(L, false), { nacre: L.nacre, lip: L.lip, lip2: L.lip2, lipKey: 'home' })
  pivot.add(home.g)

  // the prompt, painted big: on the crown of the hood above her brow, and on the body whorl behind
  const crownF = onShell(HOME, 0.77, 0.35, 0.02)
  const crownGlyph = decal(glyph('$', L.cream), 0.3, 0.3)
  crownF.add(crownGlyph)
  home.g.add(crownF)
  const flank = onShell(HOME, 0.95, -0.55, 0.02)
  const flankGlyph = decal(glyph('$', L.cream), 0.42, 0.42)
  flank.add(flankGlyph)
  home.g.add(flank)

  // ... and an enamel plate at the lip by her cheek: "$ _", the cursor blinking
  const plateG = new THREE.Group()
  plateG.position.copy(shellPoint(HOME, 1, -0.45))
  plateG.position.x -= HOME.A
  plateG.position.z += 0.07
  plateG.rotation.set(-0.45, 0, 0.12)
  home.g.add(plateG)
  const plateMat = new THREE.MeshToonMaterial({ color: L.plate, gradientMap: toonRamp() })
  const plate = new THREE.Mesh(rbox(0.26, 0.14, 0.03, 0.035), plateMat)
  outline(plate, 0.008)
  const plateGlyph = decal(glyph('$', L.cream, 0), 0.13, 0.13)
  plateGlyph.position.set(-0.05, 0, 0.017)
  const cursorMat = new THREE.MeshBasicMaterial({ color: L.cursor, toneMapped: false })
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.085, 0.012), cursorMat)
  cursor.position.set(0.06, 0, 0.018)
  plateG.add(plate, plateGlyph, cursor)

  // ---- props: the logbook (.bash_history), open, and the slip
  const notebook = new THREE.Group()
  const ruled = new THREE.MeshBasicMaterial({ map: ruledTex(), toneMapped: false })
  for (const side of [1, -1]) {
    const leaf = new THREE.Group()
    leaf.rotation.y = -side * 0.28
    const board = part(rbox(0.13, 0.27, 0.014, 0.006), '#e8b53a', { ol: 0.006 })
    board.position.set(side * 0.064, 0, -0.008)
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.112, 0.25), ruled)
    page.position.set(side * 0.062, 0, 0.0)
    leaf.add(board, page)
    notebook.add(leaf)
  }
  const spine = part(new THREE.CylinderGeometry(0.014, 0.014, 0.27, 8), '#1d3b5a', { ol: 0.005 })
  spine.position.z = -0.01
  notebook.add(spine)
  const title = new THREE.Group()
  const tPatch = part(rbox(0.1, 0.05, 0.004, 0.006), '#1d3b5a', { ol: 0 })
  const tText = decal(textTexture('history', { w: 256, h: 96, fg: '#fbe6cb', font: '800 72px ui-monospace, Menlo, monospace' }), 0.092, 0.036)
  tText.position.z = 0.003
  title.add(tPatch, tText)
  title.position.set(-0.064, 0.06, -0.018)
  title.rotation.y = Math.PI
  notebook.children[1].add(title)
  notebook.position.set(-0.02, -0.06, 0.04)
  notebook.rotation.set(0.95, 0.1, Math.PI)
  notebook.scale.setScalar(1.25)
  hands.l.add(notebook)

  const pencil = new THREE.Group()
  const lead = part(new THREE.CapsuleGeometry(0.012, 0.11, 2, 6), '#e0634a', { ol: 0.004 })
  const tip = part(new THREE.ConeGeometry(0.012, 0.03, 6), '#f4e4cc', { ol: 0.004 })
  tip.position.y = -0.07
  tip.rotation.x = Math.PI
  pencil.add(lead, tip)
  pencil.position.set(0, -0.04, 0.05)
  pencil.rotation.set(0.6, 0, -0.5)
  hands.r.add(pencil)

  const slip = new THREE.Group()
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), new THREE.MeshBasicMaterial({ color: '#fbf6ea', side: THREE.DoubleSide }))
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), new THREE.MeshBasicMaterial({ map: slipLines(), transparent: true, side: THREE.DoubleSide }))
  lines.position.z = 0.001
  slip.add(paper, lines)
  slip.position.set(0, -0.1, 0.05)
  slip.rotation.x = -0.4
  hands.r.add(slip)

  // ---- exec: move house
  const away = new Map()
  let progName
  fig.exec = (name) => {
    name = name || null
    if (name === progName) return
    progName = name
    for (const g of away.values()) g.visible = false
    home.g.visible = !name
    if (name) {
      if (!away.has(name)) {
        const g = awayShell(L, name)
        pivot.add(g)
        away.set(name, g)
      }
      away.get(name).visible = true
    }
  }

  const curOn = new THREE.Color()
  const curOff = new THREE.Color()
  let isRoot = null
  fig.onSet = (o, t) => {
    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      const geo = homeGeo(L, root)
      home.outer.geometry = home.inner.geometry = home.outer.children[0].geometry = geo
      home.innerMat.color.set(root ? L.rootNacre : L.nacre)
      home.rim.material = toon(root ? L.gold : L.lip)
      home.flare.material = toon(root ? L.rootDeep : L.lip2)
      const ch = root ? '#' : '$'
      crownGlyph.material.map = glyph(ch, root ? L.gold : L.cream)
      flankGlyph.material.map = glyph(ch, root ? L.gold : L.cream)
      plateGlyph.material.map = glyph(ch, root ? L.rootShell : L.cream, 0)
      crownGlyph.material.needsUpdate = flankGlyph.material.needsUpdate = plateGlyph.material.needsUpdate = true
      plateMat.color.set(root ? L.gold : L.plate)
      curOn.set(root ? L.rootCursor : L.cursor)
      curOff.set(root ? L.gold : L.plate).lerp(curOn, 0.25)
    }
    const on = Math.floor((t + 0.25) * 2) % 2 === 0 // 1 Hz blink
    cursor.visible = !!o.cursor
    cursorMat.color.copy(on ? curOn : curOff)
    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    const nb = o.notebook ?? pose.notebook ?? 0
    notebook.visible = nb > 0.35
    slip.visible = (o.slip ?? 0) > 0.5
    pencil.visible = (pose.notebook ?? 0) > 0.35 && !slip.visible
  }
  fig.exec(null)
  fig.set({ t: 0 })
  return fig
}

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
