// Variant: THE CURSOR. The detective is the thing a shell is while it waits:
// a tall rounded block cursor in amber phosphor, stood up on two stubby legs
// on her own underline. Her face is the character under the cursor, drawn in
// inverse video on the front of the block; it slides across that face like a
// glyph on a screen when she looks about.
//
// Her heartbeat is the blink: while she waits for input (o.cursor) the block
// beats between solid and hollow once a second. On the hollow beat the block
// is literally a hollow cursor glyph, an open amber frame with the world
// showing through and her face hanging in it in normal video.
//
// A dark collar reads "$_" (or "#_" under sudo, when she turns root-red). Her
// PID is a jersey number on her belly and a stencil on her back. Her
// .bash_history is a red "!!" book spilling green-bar fanfold; errands come
// back as a torn-off slip of the same paper. exec pops a paper label box, with
// the program's name on all four sides, up out of the top of the block, and
// turns the forked copy's muffler paper-white.
import * as THREE from 'three'
import { makeFigure, part, rbox, toonRamp, textTexture, decal, outline, INK } from '../../rig.js'

export const meta = {
  id: 'cursor',
  order: 2,
  name: 'The Cursor',
  pitch:
    'She is a blinking amber block cursor on stubby legs, standing on her own underline, with her face in inverse video and a "$_" collar. The blink is her heartbeat: on the off beat she is a hollow frame.',
}

const C = {
  phos: '#ffaa14', // amber phosphor: the block
  phosGlow: '#8a4a00',
  root: '#ff3b30',
  rootGlow: '#8a1a10',
  term: '#1f1914', // terminal black: collar
  limb: '#56616d', // slate sleeves and legs
  feet: '#1d1a18',
  paper: '#f5f1e4',
  bar: '#cfe9cf',
  dim: '#7a4300', // stencils on the block
  dimRoot: '#7a140c',
  book: '#c8342c',
}

// block, in pivot space (the pivot sits at the block's foot, on the hips)
const W = 0.74
const D = 0.38
const H = 1.3
const R = 0.11
const T = 0.13 // the hollow frame's bar
const FOOT = -0.27 // pivot y in torso space
const COLLAR_Y = 0.64
const FACE_Y = 0.93
const FACE_S = 1.32

// ---------------------------------------------------------------- textures
const _tex = {}
// the prompt: a glyph and, when the cursor is lit, a fat underscore after it
function promptTex(ch, bar, fg) {
  return (_tex[`p${ch}${bar}${fg}`] ||= canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = fg
    g.font = '900 112px ui-monospace, Menlo, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(ch, 84, 66)
    if (bar) g.fillRect(140, 92, 72, 16)
  }))
}
function stencilTex(s) {
  return (_tex[`s${s}`] ||= textTexture(s, { w: 512, h: 160, fg: '#ffffff', font: '900 132px ui-monospace, Menlo, monospace' }))
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
// a soft top-to-bottom falloff so the block reads as a lit object
function shadeTex() {
  return (_tex.shade ||= canvasTex(4, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, '#ffffff')
    gr.addColorStop(0.55, '#f4f4f4')
    gr.addColorStop(1, '#cfcfcf')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
  }))
}
// continuous-form printout: pale green bars, tractor-feed holes, a few lines
function greenbar(lines = true) {
  const key = `gb${lines}`
  if (_tex[key]) return _tex[key]
  return (_tex[key] = canvasTex(160, 112, (g, w, h) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, w, h)
    g.fillStyle = C.bar
    for (let y = 0; y < h; y += 28) g.fillRect(0, y, w, 14)
    g.fillStyle = '#9aa79a'
    for (let y = 7; y < h; y += 14) {
      g.beginPath(); g.arc(8, y, 3.2, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(w - 8, y, 3.2, 0, Math.PI * 2); g.fill()
    }
    if (lines) {
      g.fillStyle = '#2d3a33'
      for (let i = 0; i < 7; i++) g.fillRect(22, 10 + i * 14, 24 + ((i * 41 + 13) % 80), 4)
    }
  }))
}

const paperMat = () => new THREE.MeshToonMaterial({ color: '#ffffff', map: greenbar(), gradientMap: toonRamp(), side: THREE.DoubleSide })

// the exec label: a paper box with the program's name on all four sides
const _tabs = {}
function tabFor(name) {
  if (_tabs[name]) return _tabs[name].clone()
  const g = new THREE.Group()
  const w = 0.5
  const h = 0.24
  const d = 0.3
  const body = part(rbox(w, h, d, 0.035), C.paper, { ol: 0.012 })
  g.add(body)
  const tex = textTexture(name, { w: 256, h: 112, fg: INK, font: '900 92px ui-monospace, Menlo, monospace' })
  for (const [x, z, ry, fw] of [[0, d / 2, 0, w], [0, -d / 2, Math.PI, w], [w / 2, 0, Math.PI / 2, d], [-w / 2, 0, -Math.PI / 2, d]]) {
    const dc = decal(tex, fw * 0.92, h * 0.86)
    dc.position.set(x * 1.012 + Math.sign(x) * 0.002, 0, z * 1.012 + Math.sign(z) * 0.002)
    dc.rotation.y = ry
    g.add(dc)
  }
  _tabs[name] = g
  return g.clone()
}

export function make({ seed = 1 } = {}) {
  const fig = makeFigure({
    id: 'cursor',
    skin: C.phos,
    body: C.phos,
    legs: C.limb,
    sleeves: C.limb,
    cuffs: C.limb,
    shoes: C.feet,
    hands: C.paper,
    torso: 'capsule',
    head: { r: 0.36, squash: [1, 0.93, 0.95] },
    seed,
  })
  const { torso, head, skull, face, hands, arms, legs, neck, mouth } = fig.parts

  // ---- strip the default body: the capsule torso and the round head
  torso.children[0].visible = false
  skull.visible = false

  // ---- shorter thighs, so nothing pokes up inside the hollow frame
  const legGeo = new THREE.CapsuleGeometry(0.075, 0.1, 4, 10)
  for (const k of ['l', 'r']) {
    const leg = legs[k].children[0]
    leg.geometry = legGeo
    for (const c of leg.children) if (c.name === 'outline') c.geometry = legGeo
    leg.position.y = -0.32
    legs[k].position.x *= 1.25
  }

  // per-figure materials (she and her fork can be in different states)
  const blockMat = new THREE.MeshToonMaterial({ color: C.phos, map: shadeTex(), emissive: C.phosGlow, emissiveIntensity: 0.25, gradientMap: toonRamp(), toneMapped: false })
  const collarMat = new THREE.MeshToonMaterial({ color: C.term, gradientMap: toonRamp() })

  // ---- the block
  const pivot = new THREE.Group()
  pivot.position.y = FOOT
  torso.add(pivot)
  const body = new THREE.Group() // squash/stretch about the foot
  pivot.add(body)
  const block = new THREE.Mesh(rbox(W, H, D, R), blockMat)
  block.castShadow = true
  outline(block, 0.016)
  block.position.y = H / 2
  body.add(block)

  // the hollow: the cursor's "off" beat, an open frame of four bars
  const frame = new THREE.Group()
  const sideGeo = rbox(T, H, D, R)
  const capGeo = rbox(W - T * 2 + 0.06, T, D, 0.04)
  for (const s of [1, -1]) {
    const side = new THREE.Mesh(sideGeo, blockMat)
    outline(side, 0.016)
    side.position.set((W / 2 - T / 2) * s, H / 2, 0)
    const cap = new THREE.Mesh(capGeo, blockMat)
    outline(cap, 0.016)
    cap.position.set(0, s > 0 ? H - T / 2 : T / 2, 0)
    frame.add(side, cap)
  }
  frame.visible = false
  body.add(frame)

  // ---- her underline: the "_" she stands on, drawn flat on the ground
  const lineMat = new THREE.MeshBasicMaterial({ color: C.phos, toneMapped: false })
  const underline = new THREE.Group()
  const lineInk = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.22), new THREE.MeshBasicMaterial({ color: INK, depthWrite: false }))
  const lineBar = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), lineMat)
  lineBar.position.z = 0.002
  lineBar.material.depthWrite = false
  lineInk.renderOrder = 0
  lineBar.renderOrder = 1
  underline.add(lineInk, lineBar)
  underline.rotation.x = -Math.PI / 2
  underline.position.set(0, 0.006, 0.04)
  fig.rig.add(underline)

  // ---- collar: a band round the block, "$_" on the front, a knot at the side
  const collar = new THREE.Mesh(rbox(W + 0.05, 0.22, D + 0.05, 0.07), collarMat)
  outline(collar, 0.01)
  collar.position.y = COLLAR_Y
  body.add(collar)
  const promptMat = new THREE.MeshBasicMaterial({ map: promptTex('$', true, C.phos), transparent: true, depthWrite: false, toneMapped: false })
  const prompt = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), promptMat)
  prompt.position.set(0.08, COLLAR_Y, (D + 0.05) / 2 + 0.014)
  body.add(prompt)
  // a knot at the front of her right shoulder, two muffler tails flagging out
  const knot = new THREE.Mesh(rbox(0.13, 0.14, 0.08, 0.03), collarMat)
  outline(knot, 0.008)
  knot.position.set(-W / 2 + 0.15, COLLAR_Y - 0.01, (D + 0.05) / 2 + 0.03)
  knot.rotation.z = 0.2
  body.add(knot)
  const tails = []
  const bandMat = new THREE.MeshBasicMaterial({ color: C.phos, toneMapped: false })
  for (const [i, a, len] of [[0, -0.5, 0.42], [1, -0.15, 0.34]]) {
    const hinge = new THREE.Group()
    hinge.position.set(knot.position.x - 0.02, knot.position.y - 0.03, knot.position.z - 0.005)
    const tail = new THREE.Mesh(rbox(0.14, len, 0.03, 0.014), collarMat)
    outline(tail, 0.008)
    tail.position.y = -len / 2
    // two stripes of phosphor across the tail end
    for (const off of [0.045, 0.085]) {
      const band = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.022), bandMat)
      band.position.set(0, -len / 2 + off, 0.016)
      tail.add(band)
    }
    hinge.add(tail)
    hinge.userData = { i, a }
    body.add(hinge)
    tails.push(hinge)
  }

  // ---- PID: a jersey number on the belly, big on the back
  const pidMat = new THREE.MeshBasicMaterial({ map: stencilTex('1144'), transparent: true, depthWrite: false, color: C.dim, opacity: 0.75, toneMapped: false })
  const pidF = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.156), pidMat)
  pidF.position.set(0.02, 0.3, D / 2 + 0.003)
  const pidB = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.156), pidMat)
  pidB.position.set(0, 0.36, -D / 2 - 0.003)
  pidB.rotation.y = Math.PI
  const pidLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.0625), new THREE.MeshBasicMaterial({ map: stencilTex('PID'), transparent: true, depthWrite: false, color: C.dim, opacity: 0.75, toneMapped: false }))
  pidLbl.position.set(-0.13, 0.49, -D / 2 - 0.003)
  pidLbl.rotation.y = Math.PI
  body.add(pidF, pidB, pidLbl)

  // ---- the face, moved off the (hidden) head onto the block's front
  const screen = new THREE.Group()
  screen.scale.setScalar(FACE_S)
  body.add(screen)
  const kids = [...face.children]
  const inkMat = kids[0].children[0].material // the rig's per-figure ink
  const slots = [
    [0.135, 0.035], // eye l
    [0.135, 0.15], // brow l
    [-0.135, 0.035],
    [-0.135, 0.15],
  ]
  kids.forEach((k, i) => {
    if (k === mouth) return
    face.remove(k)
    k.position.set(slots[i][0], slots[i][1], 0)
    k.quaternion.identity()
    // brows: mirrored so a positive tilt drops the inner end, as FACES
    // documents (the rig's own sign comes out the other way round)
    if (i % 2) k.scale.x = -1
    screen.add(k)
  })
  const mouthBase = mouth.position.clone()
  face.remove(mouth)
  screen.add(mouth)
  mouth.scale.setScalar(1.3)

  // ---- arms: shoulders out at the block's sides, just under the collar
  for (const [k, s] of [['l', 1], ['r', -1]]) arms[k].s.position.set((W / 2 + 0.045) * s, 0.3, 0.03)
  // a pointing finger on the right hand
  const finger = part(rbox(0.058, 0.17, 0.058, 0.026), C.paper, { ol: 0.009 })
  finger.position.set(0.012, -0.115, 0.01)
  hands.r.add(finger)

  // ---- exec tab
  const tabPivot = new THREE.Group()
  tabPivot.position.set(0, H + 0.1, 0)
  body.add(tabPivot)
  let tabName = null
  const tabCache = {}

  // ---- .bash_history: a red "!!" book spilling green-bar fanfold
  const book = new THREE.Group() // squared to her torso every frame
  const BOOK_AT = new THREE.Vector3(0.02, 0.02, 0.09) // from the hand, in torso space
  hands.l.add(book)
  const BW = 0.3
  const BH = 0.21
  const tilt = new THREE.Group() // leaned back so she reads down into it
  tilt.rotation.x = -0.45
  book.add(tilt)
  const cover = part(rbox(BW, BH, 0.03, 0.01), C.book, { ol: 0.008 })
  cover.position.y = 0.02
  const coverTitle = decal(textTexture('!!', { w: 256, h: 160, fg: C.paper, font: '900 140px ui-monospace, Menlo, monospace' }), BW * 0.7, BH * 0.8)
  coverTitle.position.z = 0.0165
  cover.add(coverTitle)
  tilt.add(cover)
  // the printout hangs from the cover's bottom edge, sheet after sheet
  const PW = BW - 0.03
  const PH = 0.13
  const strip = new THREE.Group()
  strip.position.set(0, cover.position.y - BH / 2, 0.005)
  tilt.add(strip)
  const folds = []
  let prev = strip
  const pm = paperMat()
  const NP = 5
  for (let i = 0; i < NP; i++) {
    const hinge = new THREE.Group()
    hinge.position.set(0, i === 0 ? 0 : -PH, 0)
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), pm)
    sheet.position.y = -PH / 2
    hinge.add(sheet)
    prev.add(hinge)
    folds.push(hinge)
    prev = hinge
  }

  // ---- the slip an errand brings back
  const slip = new THREE.Group()
  const slipPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.22), new THREE.MeshBasicMaterial({ map: greenbar(true), side: THREE.DoubleSide }))
  slip.add(slipPaper)
  slip.position.set(0, -0.13, 0.07)
  slip.rotation.x = -0.4
  hands.r.add(slip)

  let isRoot = null
  const paint = () => {
    const root = isRoot
    const fg = root ? C.root : C.phos
    blockMat.color.set(fg)
    blockMat.emissive.set(root ? C.rootGlow : C.phosGlow)
    lineMat.color.set(fg)
    bandMat.color.set(tabName ? C.term : fg)
    // a forked program wears its muffler in paper white
    collarMat.color.set(tabName ? C.paper : C.term)
    pidMat.color.set(root ? C.dimRoot : C.dim)
    pidLbl.material.color.copy(pidMat.color)
  }

  fig.exec = (name) => {
    if (name === tabName) return
    tabName = name
    // a program isn't a shell: no prompt on its collar
    prompt.visible = !name
    for (const g of Object.values(tabCache)) g.visible = false
    if (name) {
      if (!tabCache[name]) {
        tabCache[name] = tabFor(name)
        tabPivot.add(tabCache[name])
      }
      tabCache[name].visible = true
    }
    if (isRoot != null) paint()
  }

  const _w = new THREE.Vector3()
  const _q = new THREE.Quaternion()
  const _q2 = new THREE.Quaternion()
  let promptKey = ''
  fig.onSet = (o, t) => {
    // ---- sudo
    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      paint()
    }
    const fg = root ? C.root : C.phos

    // ---- heartbeat: solid / hollow at 1 Hz while waiting for input
    const on = Math.floor((t + 0.25) * 2) % 2 === 0
    const hollow = !!o.cursor && !on
    block.visible = !hollow
    frame.visible = hollow
    pidF.visible = pidB.visible = pidLbl.visible = !hollow
    // inverse video on the solid block, normal video in the hollow
    inkMat.color.set(hollow ? fg : INK)
    const lit = !o.cursor || on
    const pk = `${root}${lit}`
    if (pk !== promptKey) {
      promptKey = pk
      promptMat.map = promptTex(root ? '#' : '$', lit, fg)
      promptMat.needsUpdate = true
    }

    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    const n = THREE.MathUtils.clamp(o.notebook ?? pose.notebook ?? 0, 0, 1)
    const crouch = pose.crouch || 0

    // ---- head motion becomes block motion: the face slides, the block sways
    const pitch = neck.rotation.x + head.rotation.x
    const yaw = neck.rotation.y + head.rotation.y
    const tiltZ = neck.rotation.z + head.rotation.z
    neck.rotation.set(0, 0, 0)
    head.rotation.set(0, 0, 0)
    const read = Math.max(n, pose.notebook || 0)
    pivot.position.y = FOOT + crouch * 0.12
    pivot.rotation.set(pitch * 0.3 + read * 0.12 + crouch * 0.18, yaw * 0.32, tiltZ * 0.3)
    const slide = THREE.MathUtils.clamp(-pitch * 0.16, -0.12, 0.02) - read * 0.08
    screen.position.set(Math.sin(yaw) * 0.07 + read * 0.05, FACE_Y + Math.max(slide, -0.14), D / 2 + 0.003)
    screen.rotation.z = tiltZ * 0.5
    // mouth: the rig reset it to its head-space base (+ the face's side shift);
    // keep its side shift and any vertical offset it applied
    const side = mouth.position.x - mouthBase.x
    mouth.position.set(side / 1.2, -0.085 + (mouth.position.y - mouthBase.y), 0)
    mouth.quaternion.identity()

    // ---- squash and stretch with the walk, and the crouch
    let sq = 0
    if (o.walk != null) sq = Math.cos(o.walk * Math.PI * 4) * 0.035
    sq -= crouch * 0.14
    body.scale.set(1 - sq * 0.9, 1 + sq, 1 - sq * 0.6)

    // ---- collar tails flag out to her right
    const wv = o.walk != null ? Math.sin(o.walk * Math.PI * 2) : 0
    const flag = o.walk != null ? 0.35 : 0
    for (const h of tails) {
      const { i, a } = h.userData
      h.rotation.set(-0.08 - Math.abs(wv) * 0.25 - Math.sin(t * 1.9 + i + seed) * 0.03, 0, a - flag + Math.sin(t * 1.3 + i * 2 + seed) * 0.06 + wv * 0.12)
    }

    // ---- props
    finger.visible = (pose.point || 0) > 0.4
    book.visible = n > 0.05
    if (book.visible) {
      // square the book to her torso whatever the hand is doing
      fig.root.updateMatrixWorld(true)
      hands.l.getWorldQuaternion(_q).invert()
      torso.getWorldQuaternion(_q2)
      book.quaternion.copy(_q.multiply(_q2))
      book.position.copy(BOOK_AT).applyQuaternion(book.quaternion)
      const ext = THREE.MathUtils.smoothstep(n, 0.2, 1)
      // a zigzag that unfolds sheet by sheet
      folds.forEach((h, i) => {
        const k = THREE.MathUtils.clamp(ext * NP - i, 0, 1)
        h.visible = k > 0
        const fold = 0.75 + (Math.PI * 0.95 - 0.75) * (1 - k)
        h.rotation.x = i === 0 ? 0.45 : (i % 2 ? 1 : -1) * fold
      })
    }
    slip.visible = (o.slip ?? 0) > 0.5

    // ---- crown marker: above the block (or its tab)
    tabPivot.getWorldPosition(_w)
    fig.crown.copy(_w)
    fig.crown.y += (tabName ? 0.15 : -0.03) * fig.rig.scale.y + 0.05
  }
  fig.set({ t: 0 })
  return fig
}
