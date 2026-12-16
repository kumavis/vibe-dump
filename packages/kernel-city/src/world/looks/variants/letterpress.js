// Variant: LETTERPRESS. The shell as a piece of movable type: a "sort".
//
// A shell interprets words; she is the printer's devil of commands. Head and
// body are one tall bar of cool type-metal, broken only by an inked nick at
// the neck (where she bends) and the two nick grooves at her belly. On her
// crown sits the sort's shoulder, a stepped plinth, and on it the type face
// itself: a raised red "$" with a red block cursor set beside it on the same
// baseline, so her crown reads as a prompt, "$█". Under sudo the face is
// recast as "#" and the type glows like hot metal from the caster.
//
// She works in shirtsleeves with red garters and an ink-black printer's
// apron stamped with red-ink impressions of type; the bib carries the prompt
// again, facing the street. Her evidence prop is a composing stick holding a
// set line with a proof strip of her .bash_history. Her PID is stencilled on
// both flanks of her head and cast into a pin mark on her back.
//
// fork + exec: the forked copy puts on a folded paper pressman's hat with the
// program's name printed on all four sides.
//
// The raised "$" uses a subset of Droid Serif Bold (Apache License 2.0,
// Copyright (C) 2008 The Android Open Source Project), from three's examples.
import * as THREE from 'three'
import { makeFigure, part, rbox, toonRamp, textTexture, decal, hash, outline, INK } from '../../rig.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import TYPE_JSON from './letterpress/type.json'

export const meta = {
  id: 'letterpress',
  order: 3,
  name: 'Letterpress',
  pitch:
    'She is a piece of movable type: one tall bar of type-metal with a raised red "$█" on her crown (recast as a glowing "#" under sudo), shirtsleeves, an ink-black apron, and a composing stick that holds her .bash_history.',
}

const C = {
  lead: '#959ba2', // the type-metal bar
  plinth: '#aab0b7', // the sort's shoulder
  leadDark: '#6c7178',
  ink: '#221d1b',
  apron: '#2b2624',
  red: '#cf2e26',
  paper: '#f4ecda',
  paperShade: '#e2d6bc',
  hot: '#ff7a2a',
  steel: '#c4c9cd',
}

// ---------------------------------------------------------------- type, cast in three
let _font
const font = () => (_font ||= new Font(TYPE_JSON))
const _glyphs = new Map()
// raised letters lying in the XY plane, extruded along +Z, centred on x/y,
// base at z = 0; cached per text
function typeGeo(text, size, depth) {
  const key = `${text}|${size}|${depth}`
  if (!_glyphs.has(key)) {
    const shapes = font().generateShapes(text, size)
    const g = new THREE.ExtrudeGeometry(shapes, {
      depth,
      curveSegments: 5,
      bevelEnabled: true,
      bevelThickness: depth * 0.18,
      bevelSize: size * 0.035,
      bevelSegments: 1,
    })
    g.computeBoundingBox()
    const b = g.boundingBox
    g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z)
    g.computeBoundingBox()
    _glyphs.set(key, g)
  }
  return _glyphs.get(key)
}

// an upright, crisp "#" from four bars, in the XY plane, base at z = 0
function hashType(size, depth, mat, ol) {
  const g = new THREE.Group()
  const bar = size * 0.17
  const gap = size * 0.2
  for (const s of [1, -1]) {
    const v = new THREE.Mesh(rbox(bar, size, depth, Math.min(0.01, bar * 0.2)), mat)
    v.position.set(s * gap, 0, depth / 2)
    const h = new THREE.Mesh(rbox(size * 0.92, bar, depth, Math.min(0.01, bar * 0.2)), mat)
    h.position.set(0, s * gap, depth / 2)
    for (const m of [v, h]) {
      m.castShadow = true
      if (ol) outline(m, ol)
      g.add(m)
    }
  }
  return g
}

// the apron: ink-black canvas, stamped with red-ink impressions of type.
// Drawn over the piece's own shape coordinates (metres): the extrude's UVs
// are its x/y, so a stain lands where it is drawn.
const _apronTex = new Map()
function apronTex(kind, [x0, x1, y0, y1]) {
  if (_apronTex.has(kind)) return _apronTex.get(kind)
  const PX = 640 // pixels per metre
  const W = Math.round((x1 - x0) * PX)
  const H = Math.round((y1 - y0) * PX)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const X = (x) => (x - x0) * PX
  const Y = (y) => (y1 - y) * PX
  g.fillStyle = C.apron
  g.fillRect(0, 0, W, H)
  const stamp = (ch, x, y, size, rot, alpha) => {
    g.save()
    g.translate(X(x), Y(y))
    g.rotate(rot)
    g.globalAlpha = alpha
    g.fillStyle = C.red
    g.font = `900 ${Math.round(size * PX)}px Georgia, "Times New Roman", serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(ch, 0, 0)
    g.restore()
  }
  if (kind === 'skirt') {
    stamp('&', 0.16, -0.12, 0.085, 0.4, 0.8)
    stamp('>', 0.03, -0.36, 0.07, 0.15, 0.6)
    stamp('~', 0.19, -0.33, 0.09, -0.2, 0.7)
    stamp('|', -0.05, -0.16, 0.07, 0.5, 0.45)
    stamp('*', -0.2, -0.1, 0.06, 0.3, 0.55)
    stamp('{', -0.17, -0.33, 0.1, -0.3, 0.6)
  }
  g.strokeStyle = 'rgba(205,195,180,0.4)'
  g.lineWidth = 3
  g.setLineDash([9, 7])
  g.strokeRect(12, 12, W - 24, H - 24)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.repeat.set(1 / (x1 - x0), 1 / (y1 - y0))
  tex.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0))
  _apronTex.set(kind, tex)
  return tex
}

// the returned slip: a proof, red head, bold printed lines
let _slipTex
function slipTex() {
  if (_slipTex) return _slipTex
  const c = document.createElement('canvas')
  c.width = 120
  c.height = 200
  const g = c.getContext('2d')
  g.fillStyle = '#fbf5e6'
  g.fillRect(0, 0, 120, 200)
  g.fillStyle = C.red
  g.fillRect(10, 10, 70, 18)
  g.fillStyle = '#16110f'
  for (let i = 0; i < 8; i++) g.fillRect(10, 42 + i * 19, 40 + ((i * 37) % 56), 9)
  g.strokeStyle = '#16110f'
  g.lineWidth = 4
  g.strokeRect(2, 2, 116, 196)
  _slipTex = new THREE.CanvasTexture(c)
  _slipTex.colorSpace = THREE.SRGBColorSpace
  return _slipTex
}

// an inky fingerprint: closed whorl ellipses
let _smudge
function smudgeTex() {
  if (_smudge) return _smudge
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 112
  const g = c.getContext('2d')
  g.strokeStyle = 'rgba(34,29,27,1)'
  g.lineWidth = 4
  for (let k = 0; k < 5; k++) {
    g.beginPath()
    g.ellipse(48 + k * 1.2, 56 - k * 1.5, 6 + k * 8, 9 + k * 9.5, 0.15, 0, Math.PI * 2)
    g.stroke()
  }
  _smudge = new THREE.CanvasTexture(c)
  _smudge.colorSpace = THREE.SRGBColorSpace
  return _smudge
}

// a per-figure toon material (so sudo can tint one figure, not every figure
// that shares the rig's material cache)
const own = (color) => new THREE.MeshToonMaterial({ color, gradientMap: toonRamp() })
const mesh = (geo, mat, ol) => {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  if (ol) outline(m, ol)
  return m
}

// ---------------------------------------------------------------- the composing stick
function composingStick() {
  const g = new THREE.Group()
  const L = 0.38
  const base = part(rbox(L, 0.012, 0.075, 0.004), C.steel, { ol: 0.005 })
  const wall = part(rbox(L, 0.06, 0.012, 0.004), C.steel, { ol: 0.005 })
  wall.position.set(0, 0.024, -0.032)
  const head = part(rbox(0.014, 0.06, 0.075, 0.004), C.steel, { ol: 0.005 })
  head.position.set(-L / 2, 0.024, 0)
  const knee = part(rbox(0.018, 0.05, 0.07, 0.004), C.steel, { ol: 0.005 })
  knee.position.set(0.15, 0.022, 0)
  const clamp = part(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), C.red, { ol: 0.004 })
  clamp.rotation.x = Math.PI / 2
  clamp.position.set(0.15, 0.05, -0.048)
  g.add(base, wall, head, knee, clamp)
  // a line of type already set, between the head and the knee
  const n = 12
  for (let i = 0; i < n; i++) {
    const w = 0.018 + hash(i * 2.3) * 0.008
    const s = part(rbox(0.024, 0.05, 0.05, 0.003), '#7f858c', { ol: 0.003 })
    s.position.set(-L / 2 + 0.022 + i * 0.026, 0.03, 0.002)
    s.scale.x = w / 0.024
    g.add(s)
  }
  // a cream proof strip glued along the line's face, the history pulled off it
  const strip = decal(
    textTexture('.bash_history', { w: 512, h: 96, bg: C.paper, fg: INK, font: '900 80px ui-monospace, Menlo, monospace' }),
    0.27,
    0.056,
    { transparent: false },
  )
  strip.position.set(-L / 2 + 0.022 + 4.6 * 0.026, 0.03, 0.03)
  g.add(strip)
  return g
}

// ---------------------------------------------------------------- the exec hat
// a pressman's hat folded from a printed sheet: a band, and a ridge that runs
// side to side, the program's name printed on all four sides
const _nameTex = new Map()
function nameTex(name) {
  if (!_nameTex.has(name)) {
    _nameTex.set(name, textTexture(name, { w: 320, h: 128, fg: C.red, font: '900 112px ui-sans-serif, "Helvetica Neue", Arial, sans-serif' }))
  }
  return _nameTex.get(name)
}
function pressHat(name) {
  const g = new THREE.Group()
  const paper = own(C.paper)
  const shade = own(C.paperShade)
  // the band, wrapping the top of her head
  const band = mesh(rbox(0.62, 0.15, 0.46, 0.02), shade, 0.007)
  band.position.y = 0.075
  g.add(band)
  // the ridge: a trapezoid profile in z/y, run along x
  const BW = 0.23 // half depth at the band
  const TW = 0.05 // half depth at the ridge
  const H = 0.27
  const sh = new THREE.Shape()
  sh.moveTo(-BW, 0)
  sh.lineTo(BW, 0)
  sh.lineTo(TW, H)
  sh.lineTo(-TW, H)
  sh.closePath()
  const D = 0.58
  const geo = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 })
  geo.rotateY(Math.PI / 2)
  geo.translate(-D / 2, 0, 0)
  const ridge = mesh(geo, paper, 0.007)
  ridge.position.y = 0.15
  g.add(ridge)
  // the name: front and back slopes, and both ends of the band
  const slope = Math.atan2(BW - TW, H)
  const tex = nameTex(name)
  for (const s of [1, -1]) {
    const side = new THREE.Group()
    side.rotation.y = s > 0 ? 0 : Math.PI
    const d = decal(tex, 0.52, 0.21)
    d.position.set(0, 0.15 + H * 0.45, (BW + TW) / 2 + 0.03)
    d.rotation.x = -slope
    side.add(d)
    g.add(side)
    const e = decal(tex, 0.44, 0.176)
    e.position.set(s * 0.312, 0.08, 0)
    e.rotation.y = s * Math.PI / 2
    g.add(e)
  }
  return g
}

// ---------------------------------------------------------------- the figure
export function make({ seed = 1 } = {}) {
  const fig = makeFigure({
    id: 'shell-letterpress',
    skin: C.lead,
    body: C.lead,
    sleeves: C.paper,
    cuffs: C.paper,
    legs: C.leadDark,
    shoes: C.ink,
    hands: C.lead,
    head: { r: 0.34, squash: [1, 0.9, 0.92] },
    seed,
  })
  const { torso, head, skull, face, hands, arms, legs, mouth } = fig.parts

  const bodyMat = own(C.lead)
  const redMat = own(C.red) // ties, garters, straps: glow a little under sudo
  const glyphMat = own(C.red) // the type face
  const cursorMat = own(C.red)
  const plinthMat = own(C.plinth)

  // ---- the slug: hide the rig's coat, cast a tall block in its place
  torso.children[0].visible = false
  const slug = mesh(rbox(0.56, 0.9, 0.42, 0.035), bodyMat, 0.012)
  slug.position.y = 0.1
  torso.add(slug)
  // the nick: grooves around the belly of the sort
  for (const y of [-0.235, -0.285]) {
    const nick = part(rbox(0.568, 0.022, 0.428, 0.01), C.ink, { ol: 0 })
    nick.position.y = y
    torso.add(nick)
  }
  // shoulders sit out at the slug's edges
  arms.l.s.position.x = 0.32
  arms.r.s.position.x = -0.32
  // sleeve garters, red on white shirtsleeves
  for (const k of ['l', 'r']) {
    const garter = mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.045, 14), redMat, 0.006)
    garter.position.y = -0.1
    arms[k].tw.add(garter)
  }
  // the feet of the sort: square blocks, the groove between them
  for (const k of ['l', 'r']) {
    const [leg, foot] = legs[k].children
    leg.geometry = rbox(0.16, 0.34, 0.2, 0.03)
    leg.children[0].geometry = leg.geometry
    leg.position.y = -0.2
    foot.geometry = rbox(0.18, 0.08, 0.25, 0.03)
    foot.children[0].geometry = foot.geometry
  }

  // ---- the apron
  const apron = new THREE.Group()
  const skirtPivot = new THREE.Group()
  const skirtFold = new THREE.Group()
  {
    const piece = (kind, pts, bounds) => {
      const sh = new THREE.Shape()
      sh.moveTo(...pts[0])
      for (const p of pts.slice(1)) sh.lineTo(...p)
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 1 })
      const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: '#ffffff', map: apronTex(kind, bounds), gradientMap: toonRamp() }))
      m.castShadow = true
      outline(m, 0.006)
      return m
    }
    const bib = piece('bib', [[-0.13, 0.45], [0.13, 0.45], [0.15, 0.1], [-0.15, 0.1]], [-0.15, 0.15, 0.1, 0.45])
    bib.position.z = 0.205
    // the skirt, in two panels so it folds over her knees
    const SB = [-0.31, 0.31, -0.46, 0.0]
    const FY = -0.22
    const xw = 0.27 + 0.04 * (-FY / 0.42)
    skirtPivot.position.set(0, 0.12, 0.208)
    const upper = piece('skirt', [[-0.27, 0.0], [0.27, 0.0], [xw, FY], [-xw, FY]], SB)
    const lower = piece('skirt', [[-xw, FY], [xw, FY], [0.31, -0.42], [0.29, -0.46], [-0.29, -0.46], [-0.31, -0.42]], SB)
    lower.position.y = -FY
    skirtFold.position.y = FY
    skirtFold.add(lower)
    skirtPivot.add(upper, skirtFold)
    apron.add(bib, skirtPivot)
    // straps up the chest and back, into the neck
    for (const side of [1, -1]) {
      for (const z of [0.214, -0.214]) {
        const strap = mesh(rbox(0.04, 0.12, 0.02, 0.008), redMat, 0.005)
        strap.position.set(0.12 * side, 0.49, z)
        apron.add(strap)
      }
    }
    const tie = mesh(rbox(0.6, 0.045, 0.48, 0.014), redMat, 0.006)
    tie.position.y = 0.115
    apron.add(tie)
    // the bow at her back
    for (const side of [1, -1]) {
      const loop = mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 14), redMat, 0.005)
      loop.position.set(0.05 * side, 0.12, -0.245)
      loop.scale.set(1, 0.6, 1)
      const tail = mesh(rbox(0.03, 0.13, 0.012, 0.005), redMat, 0.005)
      tail.position.set(0.03 * side, 0.04, -0.243)
      tail.rotation.z = 0.25 * side
      apron.add(loop, tail)
    }
  }
  torso.add(apron)

  // the prompt again, set on her bib for the street: "$█"
  const bibType = new THREE.Group()
  bibType.position.set(0, 0.29, 0.227)
  const bibDollar = mesh(typeGeo('$', 0.2, 0.014), glyphMat, 0.004)
  bibDollar.position.x = -0.045
  const bibHash = hashType(0.15, 0.014, glyphMat, 0.004)
  bibHash.position.x = -0.05
  const bibCursor = mesh(rbox(0.07, 0.11, 0.014, 0.004), cursorMat, 0.004)
  bibCursor.position.set(0.075, -0.01, 0.007)
  bibType.add(bibDollar, bibHash, bibCursor)
  torso.add(bibType)

  // ---- PID: a pin mark on her back
  {
    const pin = part(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 28), C.ink, { ol: 0.005 })
    pin.rotation.x = Math.PI / 2
    pin.position.set(0, 0.34, -0.213)
    const pid = decal(textTexture('1144', { w: 256, h: 128, fg: C.paper, font: '800 92px ui-monospace, Menlo, monospace' }), 0.15, 0.075)
    pid.position.set(0, 0.34, -0.221)
    pid.rotation.y = Math.PI
    torso.add(pin, pid)
  }

  // ---- the head: the top of the same bar of type
  skull.visible = false
  const block = mesh(rbox(0.56, 0.54, 0.42, 0.04), bodyMat, 0.012)
  head.add(block)
  const FZ = 0.212
  const [eyeL, browL, eyeR, browR] = face.children
  for (const [g, x, y] of [[eyeL, 0.125, 0.02], [eyeR, -0.125, 0.02], [browL, 0.125, 0.125], [browR, -0.125, 0.125]]) {
    g.position.set(x, y, FZ)
    g.quaternion.identity()
  }
  mouth.quaternion.identity()
  const MOUTH_Y = -0.12
  // lashes: two ink flicks at the outer corner of each eye
  const inkMat = new THREE.MeshBasicMaterial({ color: INK })
  for (const [g, side] of [[eyeL, 1], [eyeR, -1]]) {
    for (const [a, l, y] of [[0.5, 0.05, 0.045], [0.95, 0.042, 0.02]]) {
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, l, 2, 6), inkMat)
      lash.position.set(side * (0.05 + Math.sin(a) * 0.012), y + 0.012, 0.004)
      lash.rotation.z = -side * a
      g.add(lash)
    }
  }
  // a printer's-devil thumbprint of ink on her cheek
  const smudge = decal(smudgeTex(), 0.05, 0.058)
  smudge.material.opacity = 0.4
  smudge.position.set(-0.18, -0.08, FZ + 0.001)
  smudge.rotation.z = 0.5
  head.add(smudge)
  // PID stencilled on both flanks of her head
  {
    const tex = textTexture('1144', { w: 256, h: 104, bg: C.paper, fg: INK, font: '800 84px ui-monospace, Menlo, monospace' })
    for (const s of [1, -1]) {
      const d = decal(tex, 0.2, 0.08, { transparent: false })
      d.position.set(s * 0.282, -0.04, -0.02)
      d.rotation.y = s * Math.PI / 2
      head.add(d)
    }
  }
  // the neck: one inked nick, so head and slug read as a single bar of type
  const neckNick = part(rbox(0.5, 0.03, 0.38, 0.01), C.ink, { ol: 0 })
  neckNick.position.y = 0.545
  torso.add(neckNick)

  // ---- the crown: the sort's shoulder, and the type face standing on it
  const plinth = mesh(rbox(0.46, 0.05, 0.34, 0.015), plinthMat, 0.008)
  plinth.position.y = 0.27 + 0.025
  head.add(plinth)
  // a pivot at the plinth's front edge, tilted so the face reads from the street
  const crown = new THREE.Group()
  crown.position.set(0, 0.32, 0.15)
  crown.rotation.x = 1.05
  head.add(crown)
  const plate = new THREE.Group() // the face, lying back from the front edge
  plate.rotation.x = -Math.PI / 2
  plate.position.z = -0.15
  crown.add(plate)
  const face$ = new THREE.Group()
  plate.add(face$)
  const dollar = mesh(typeGeo('$', 0.32, 0.06), glyphMat, 0.006)
  dollar.position.x = -0.07
  const hashG = hashType(0.3, 0.06, glyphMat, 0.006)
  hashG.position.x = -0.08
  const cursor = mesh(rbox(0.13, 0.26, 0.06, 0.01), cursorMat, 0.006)
  cursor.position.set(0.12, -0.015, 0.03)
  face$.add(dollar, hashG, cursor)

  // exec: the copy in a pressman's hat printed with the program's name
  let hat = null
  let execName = null
  fig.exec = (name) => {
    name = name || null
    if (name === execName) return
    execName = name
    if (hat) {
      head.remove(hat)
      hat = null
    }
    face$.visible = !name
    plinth.visible = !name
    if (name) {
      hat = pressHat(String(name))
      hat.position.y = 0.2
      head.add(hat)
    }
  }

  // ---- props
  const stick = composingStick()
  stick.position.set(-0.21, 0.02, -0.09)
  stick.rotation.set(Math.PI / 2 - 0.45, 0, 0.15)
  stick.scale.setScalar(1.4)
  hands.l.add(stick)

  const slip = new THREE.Group()
  {
    const geo = new THREE.PlaneGeometry(0.18, 0.3, 6, 1)
    const pa = geo.attributes.position
    for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.02 * Math.cos((pa.getX(i) / 0.09) * Math.PI * 0.5))
    geo.computeVertexNormals()
    const paper = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: slipTex(), side: THREE.DoubleSide, toneMapped: false }))
    slip.add(paper)
    slip.position.set(0, -0.12, 0.08)
    slip.rotation.x = -0.9
  }
  hands.r.add(slip)

  let isRoot = null
  fig.onSet = (o, t) => {
    // the face, flattened onto the block
    mouth.position.y = MOUTH_Y
    mouth.position.z = FZ + 0.002
    // the rig's brow tilt runs the wrong way round (+ lifts the inner end);
    // turn it so determined frowns and worried pleads
    for (const b of [browL, browR]) b.children[0].rotation.z = -b.children[0].rotation.z
    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      dollar.visible = bibDollar.visible = !root
      hashG.visible = bibHash.visible = root
      glyphMat.color.set(root ? C.hot : C.red)
      glyphMat.emissive.set(root ? '#ff4a10' : '#000000')
      glyphMat.emissiveIntensity = root ? 0.9 : 0
      plinthMat.color.set(root ? '#d9a27a' : C.plinth)
      plinthMat.emissive.set(root ? '#ff4a10' : '#000000')
      plinthMat.emissiveIntensity = root ? 0.55 : 0
      redMat.emissive.set(root ? '#ff3a10' : '#000000')
      redMat.emissiveIntensity = root ? 0.4 : 0
      cursorMat.color.set(root ? C.paper : C.red)
      cursorMat.emissive.set(root ? '#fff1cc' : '#000000')
      cursorMat.emissiveIntensity = root ? 0.3 : 0
      cursor.position.x = root ? 0.2 : 0.12
      bibCursor.position.x = root ? 0.095 : 0.075
    }
    const on = Math.floor((t + 0.25) * 2) % 2 === 0 // 1 Hz blink
    cursor.visible = bibCursor.visible = !!o.cursor && on
    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    // the skirt is cloth: the upper panel kicks off her knees when she
    // crouches or strides, the lower folds back down over them
    const crouch = pose.crouch || 0
    const ph = o.walk != null ? o.walk * Math.PI * 2 : 0
    const stride = o.walk != null ? Math.abs(Math.sin(ph)) : 0
    skirtPivot.rotation.x = -0.07 - Math.min(0.45, 0.9 * crouch) - 0.22 * stride
    skirtPivot.rotation.z = o.walk != null ? 0.05 * Math.sin(ph) : 0
    skirtFold.rotation.x = 0.4 * crouch + 0.1 * stride
    const nb = o.notebook ?? pose.notebook ?? 0
    stick.visible = nb > 0.35
    slip.visible = (o.slip ?? 0) > 0.5
  }
  fig.set({ t: 0 })
  return fig
}
