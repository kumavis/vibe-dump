// Variant: PAPERCRAFT. The detective as a jointed cardstock puppet. Every
// piece is a thick card cut to shape: the colour is printed on the faces, the
// cut edges show the paper core. Limbs are slats held on with brass split pins
// (shoulders, elbows, and the coat skirt pinned at the hips); the coat is
// printed with halftone shading, the hem is pinked. The fedora is folded from
// facets (a pinched, creased crown, a snap brim), and her prompt is a press card
// tucked in the front of its band: "$" and a blinking block cursor, the whole
// card turning red with a "#" under sudo. The forked copy is cut from the same
// sheet and, on exec, folds a newspaper hat flying a pennant with the program's
// name on it.
//
// Built on the shared rig: its joints, face and mouth are used as they are;
// only the rig's round body parts are hidden and replaced with cards.
import * as THREE from 'three'
import { makeFigure, toonRamp, textTexture, decal, INK, FACES } from '../../rig.js'

export const meta = {
  id: 'papercraft',
  order: 6,
  name: 'Papercraft',
  pitch:
    'A jointed cardstock puppet: thick cut-card pieces with pale paper-core edges, brass split pins at every joint, a halftone-printed mustard trench with a pinked hem, and a folded navy fedora with her prompt on a press card in the band. Forks are cut from the same sheet; exec folds a newspaper hat flying the program name.',
}

const C = {
  coat: '#d99a2b',
  coatEdge: '#eebd58',
  coatDark: '#a5621a',
  coatDarkEdge: '#d9a052',
  belt: '#4a2418',
  beltEdge: '#8a5442',
  hat: '#27325a',
  hatEdge: '#56629a',
  band: '#efe3c6',
  rootBand: '#d8342c',
  rootEdge: '#ff6a55',
  face: '#f6eedb',
  faceEdge: '#d8c39a',
  noseShade: '#e2cfa8',
  cheek: '#f2a08f',
  hair: '#2b1f33',
  hairEdge: '#4a3b58',
  legs: '#2a2e45',
  legsEdge: '#5d6488',
  shoes: '#1f1a18',
  shoesEdge: '#5a4c43',
  brass: '#e9bb4f',
  card: '#fbf7ec',
  page: '#fffaf0',
  news: '#ece6d6',
  newsEdge: '#c9c0aa',
  newsFold: '#e0d8c2',
  cursor: '#2fbf5a',
  rootCursor: '#ffffff',
}

// ---------------------------------------------------------------- paper
const _mats = new Map()
function paper(color, { map = null, side = THREE.FrontSide } = {}) {
  const key = `${color}|${map ? map.uuid : ''}|${side}`
  if (!_mats.has(key)) {
    _mats.set(key, new THREE.MeshToonMaterial({ color, map, gradientMap: toonRamp(), flatShading: true, side }))
  }
  return _mats.get(key)
}
const inkBack = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })

// a closed polygon (array of [x, y]) as a Shape
function poly(pts) {
  const s = new THREE.Shape()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}
// a slat with round ends, from y = top down to y = bot (both arc centres)
function stadium(w, top, bot) {
  const r = w / 2
  const s = new THREE.Shape()
  s.moveTo(-r, top)
  s.lineTo(-r, bot)
  s.absarc(0, bot, r, Math.PI, Math.PI * 2, false)
  s.lineTo(r, top)
  s.absarc(0, top, r, 0, Math.PI, false)
  return s
}
function ellipse(rx, ry, cx = 0, cy = 0) {
  const s = new THREE.Shape()
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false)
  return s
}

// The ink outline of a card: the same outline pushed out by w in the plane,
// a little deeper, drawn back-faces only. (A normal-pushed hull cracks open at
// a card's sharp corners.)
function inflate(pts, w) {
  const P = []
  for (const p of pts) if (!P.length || p.distanceTo(P[P.length - 1]) > 1e-5) P.push(p)
  if (P.length > 2 && P[0].distanceTo(P[P.length - 1]) < 1e-5) P.pop()
  const n = P.length
  let a = 0
  for (let i = 0; i < n; i++) a += P[i].x * P[(i + 1) % n].y - P[(i + 1) % n].x * P[i].y
  const s = a > 0 ? 1 : -1
  return P.map((p, i) => {
    const p0 = P[(i - 1 + n) % n]
    const p1 = P[(i + 1) % n]
    const e1 = p.clone().sub(p0).normalize()
    const e2 = p1.clone().sub(p).normalize()
    const n1 = new THREE.Vector2(e1.y * s, -e1.x * s)
    const n2 = new THREE.Vector2(e2.y * s, -e2.x * s)
    const m = n1.clone().add(n2)
    if (m.lengthSq() < 1e-8) m.copy(n1)
    m.normalize()
    const d = Math.max(0.4, m.dot(n1))
    return p.clone().addScaledVector(m, w / d)
  })
}

// A card: the shape cut from paper `depth` thick, centred on z = 0.
// face is printed on both sides, edge is the cut paper core.
function card(shape, depth, face, edge, { ol = 0.007, map = null, curve = 14 } = {}) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: curve })
  geo.translate(0, 0, -depth / 2)
  const mesh = new THREE.Mesh(geo, [paper(face, { map }), paper(edge)])
  mesh.castShadow = true
  if (ol) {
    const pts = inflate(shape.extractPoints(curve).shape, ol)
    const og = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: depth + ol * 1.6, bevelEnabled: false })
    og.translate(0, 0, -(depth + ol * 1.6) / 2)
    const o = new THREE.Mesh(og, inkBack)
    o.name = 'outline'
    o.castShadow = false
    mesh.add(o)
  }
  return mesh
}

// Laminated card: three sheets glued face to face, the middle one cut a
// hair smaller, so the edge shows the layers. Same options as card().
function stack(shape, depth, face, edge, opts = {}) {
  const g = new THREE.Group()
  const b = new THREE.Box2().setFromPoints(shape.extractPoints(8).shape)
  const c = b.getCenter(new THREE.Vector2())
  const size = b.getSize(new THREE.Vector2())
  const skin = depth * 0.3
  for (const [z, d, inset] of [[depth / 2 - skin / 2, skin, 0], [0, depth - 2 * skin + 0.002, 0.014], [-depth / 2 + skin / 2, skin, 0]]) {
    const m = card(shape, d, face, edge, { ...opts, ol: inset ? 0 : opts.ol ?? 0.007 })
    if (inset) {
      const kx = 1 - (2 * inset) / size.x
      const ky = 1 - (2 * inset) / size.y
      m.scale.set(kx, ky, 1)
      m.position.set(c.x * (1 - kx), c.y * (1 - ky), 0)
      m.material = [paper(edge), paper(edge)]
    }
    m.position.z = z
    g.add(m)
  }
  return g
}

// A folded solid: triangles of card (flat shaded, facets catch the light
// differently) with an ink hull. Triangles are wound outwards from `centre`.
function folded(tris, centre, mat, ol = 0.007) {
  const pos = []
  const keys = new Map()
  const uniq = []
  const idx = []
  const _a = new THREE.Vector3()
  const _b = new THREE.Vector3()
  for (let [a, b, c] of tris) {
    _a.subVectors(b, a).cross(_b.subVectors(c, a))
    const m = a.clone().add(b).add(c).multiplyScalar(1 / 3).sub(centre)
    if (_a.dot(m) < 0) [b, c] = [c, b]
    for (const p of [a, b, c]) {
      pos.push(p.x, p.y, p.z)
      const k = `${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}`
      if (!keys.has(k)) {
        keys.set(k, uniq.length)
        uniq.push(p)
      }
      idx.push(keys.get(k))
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(geo, mat)
  mesh.castShadow = true
  if (ol) {
    const hg = new THREE.BufferGeometry()
    hg.setAttribute('position', new THREE.Float32BufferAttribute(uniq.flatMap((p) => [p.x, p.y, p.z]), 3))
    hg.setIndex(idx)
    hg.computeVertexNormals()
    const P = hg.attributes.position
    const N = hg.attributes.normal
    for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * ol, P.getY(i) + N.getY(i) * ol, P.getZ(i) + N.getZ(i) * ol)
    const o = new THREE.Mesh(hg, inkBack)
    o.name = 'outline'
    o.castShadow = false
    mesh.add(o)
  }
  return mesh
}

// a small solid in flat paper colour, inked
function part6(geo, color) {
  const m = new THREE.Mesh(geo, paper(color))
  m.castShadow = true
  const o = new THREE.Mesh(geo, inkBack)
  o.scale.setScalar(1.12)
  o.name = 'outline'
  m.add(o)
  return m
}

// A brass paper fastener: a low dome with a slot.
const _pinGeo = {}
function pin(r = 0.022) {
  const g = new THREE.Group()
  const geo = (_pinGeo[r] ||= new THREE.SphereGeometry(r, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2))
  const dome = new THREE.Mesh(geo, paper(C.brass))
  dome.rotation.x = Math.PI / 2
  dome.scale.set(1, 0.45, 1)
  const ol = new THREE.Mesh(geo, inkBack)
  ol.scale.setScalar(1.18)
  ol.name = 'outline'
  dome.add(ol)
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.2, r * 0.18), new THREE.MeshBasicMaterial({ color: '#7a5a1a' }))
  slot.position.z = r * 0.46
  slot.rotation.z = 0.6
  g.add(dome, slot)
  return g
}

// ---------------------------------------------------------------- printing
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
function tex(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
// map a texture once across the box [x0..x1] x [y0..y1] of a card's face
function fit(t, x0, x1, y0, y1) {
  t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0))
  t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0))
  return t
}
// halftone shading, printed in two tones: a tint that deepens towards the
// bottom (so the shading survives when the dots are too small to resolve),
// and dots that grow from `from` (0 top .. 1 bottom) downwards
const _ht = {}
function halftone(key, { from = 0.3, max = 0.46, ink = 'rgb(150,92,52)', tint = 'rgb(226,196,168)', cell = 16 } = {}) {
  if (_ht[key]) return _ht[key]
  const [c, g] = canvas(512, 512)
  const grad = g.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(Math.min(0.95, from), '#fff')
  grad.addColorStop(1, tint)
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = ink
  for (let y = 0; y < 512 + cell; y += cell) {
    for (let x = 0; x < 512 + cell; x += cell) {
      const row = Math.round(y / cell)
      const cx = x + (row % 2) * cell * 0.5
      const k = THREE.MathUtils.clamp((y / 512 - from) / (1 - from), 0, 1)
      const r = cell * max * Math.pow(k, 0.8)
      if (r < 0.6) continue
      g.beginPath()
      g.arc(cx, y, r, 0, Math.PI * 2)
      g.fill()
    }
  }
  return (_ht[key] = tex(c))
}
// ruled paper (notebook pages, the slip)
const _ruled = {}
function ruled(key, { lines = 9, w = 128, h = 160, margin = true, text = false } = {}) {
  if (_ruled[key]) return _ruled[key]
  const [c, g] = canvas(w, h)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, w, h)
  for (let i = 1; i <= lines; i++) {
    const y = (i / (lines + 1)) * h
    g.fillStyle = 'rgba(90,130,190,0.6)'
    g.fillRect(0, y, w, Math.max(2, h / 90))
    if (text) {
      g.fillStyle = '#3a342c'
      const th = Math.max(5, h / 34)
      g.fillRect(w * 0.2, y - th * 1.7, w * 0.06, th) // the "$ "
      g.fillRect(w * 0.3, y - th * 1.7, w * (0.2 + ((i * 37) % 45) / 100), th)
    }
  }
  if (margin) {
    g.fillStyle = 'rgba(210,80,80,0.7)'
    g.fillRect(w * 0.15, 0, Math.max(2, w / 70), h)
  }
  return (_ruled[key] = tex(c))
}
// newsprint: columns of grey "text" for the exec hat
let _news
function newsprint() {
  if (_news) return _news
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = 'rgba(60,55,50,0.38)'
  for (let col = 0; col < 4; col++) {
    for (let y = 10; y < 250; y += 9) {
      const len = 50 - ((y * 7 + col * 13) % 17)
      g.fillRect(8 + col * 62, y, len, 4)
    }
  }
  return (_news = tex(c))
}
// the press card in the hat band: the prompt glyph, big
const _press = {}
function pressCard(ch) {
  if (_press[ch]) return _press[ch]
  const root = ch === '#'
  const [c, g] = canvas(256, 168)
  g.fillStyle = root ? C.rootBand : C.card
  g.fillRect(0, 0, 256, 168)
  g.fillStyle = root ? '#9c1d17' : '#cfe0ee'
  g.fillRect(0, 0, 256, 34)
  g.fillStyle = root ? '#ffd9d2' : 'rgba(40,40,60,0.7)'
  g.font = '800 24px ui-monospace, Menlo, monospace'
  g.textBaseline = 'middle'
  g.fillText(root ? 'ROOT' : 'TTY 1', 14, 18)
  g.fillStyle = root ? '#fff' : INK
  g.font = '900 132px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.fillText(ch, 84, 108)
  return (_press[ch] = tex(c))
}

// ---------------------------------------------------------------- hats
// the crown of the fedora: a tapered faceted cone, flat front, pinched at the
// front and creased along the top
const BRIM_Y = 0.25
function crownGeo({ rx0 = 0.255, rz0 = 0.215, rxT = 0.208, rzT = 0.17, H = 0.33, dent = 0.09, grow = 1 } = {}) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const A = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((d) => THREE.MathUtils.degToRad(d))
  const B = A.map((a) => V(Math.cos(a) * rx0 * grow, 0, Math.sin(a) * rz0 * grow))
  const T = A.map((a, i) => {
    const front = i === 1 || i === 2
    return V(Math.cos(a) * rxT * grow * (front ? 0.42 : 1), H - (front ? 0.035 : 0), Math.sin(a) * rzT * grow * (front ? 0.95 : 1))
  })
  return { B, T, VF: V(0, H - dent, rzT * 0.62), VB: V(0, H - dent * 0.75, -rzT * 0.7), H }
}
function fedora(state) {
  const g = new THREE.Group()
  const { B, T, VF, VB, H } = crownGeo()
  const tris = []
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    tris.push([B[i], B[j], T[j]], [B[i], T[j], T[i]])
  }
  tris.push(
    [T[2], T[1], VF],
    [VF, T[1], T[0]], [VF, T[0], T[7]], [VF, T[7], VB], [VB, T[7], T[6]],
    [VF, T[2], T[3]], [VF, T[3], T[4]], [VF, T[4], VB], [VB, T[4], T[5]],
    [T[5], T[6], VB],
  )
  const crown = folded(tris, new THREE.Vector3(0, H * 0.3, 0), paper(C.hat), 0.008)
  crown.position.y = BRIM_Y
  g.add(crown)

  // the band: a ring of the same facets, a hair proud of the crown
  const bandH = 0.075
  const lo = crownGeo({ grow: 1.035 })
  const k = bandH / lo.H
  const ring = (y) => lo.B.map((b, i) => {
    const t = lo.T[i]
    const tx = i === 1 || i === 2 ? t.x / 0.42 : t.x
    return new THREE.Vector3(b.x + (tx - b.x) * y, y * lo.H, b.z + (t.z - b.z) * y)
  })
  const r0 = ring(0.02)
  const r1 = ring(k)
  const btris = []
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    btris.push([r0[i], r0[j], r1[j]], [r0[i], r1[j], r1[i]])
  }
  const band = folded(btris, new THREE.Vector3(0, 0.03, 0), state.bandMat, 0.004)
  band.position.y = BRIM_Y
  g.add(band)
  // the PID printed on the band's sides, so she's known side-on
  for (const side of [1, -1]) {
    const p = decal(state.pidSide.a, 0.15, 0.052)
    p.position.set(side * ((r0[0].x + r1[0].x) / 2 + 0.003), BRIM_Y + 0.006 + bandH / 2, 0)
    p.rotation.y = (side * Math.PI) / 2
    p.renderOrder = 2
    p.material = state.pidSideMat
    g.add(p)
  }

  // the brim: an oval of thick card scored twice, the front snapped down and
  // the back turned up
  const RX = 0.47
  const RZ = 0.33
  const ZF = 0.17
  const ZB = -0.16
  const N = 72
  const oval = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    oval.push([Math.cos(a) * RX, Math.sin(a) * RZ]) // [x, z]
  }
  const clip = (pts, keep) => {
    const out = []
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      const q = pts[(i + 1) % pts.length]
      const kp = keep(p[1])
      const kq = keep(q[1])
      if (kp) out.push(p)
      if (kp !== kq) {
        // the score line this edge crosses
        const z = (p[1] - ZF) * (q[1] - ZF) <= 0 ? ZF : ZB
        const u = (z - p[1]) / (q[1] - p[1])
        out.push([p[0] + (q[0] - p[0]) * u, z])
      }
    }
    return out
  }
  const pieces = [
    { pts: clip(oval, (z) => z >= ZB && z <= ZF), hinge: 0, tilt: 0 },
    { pts: clip(oval, (z) => z >= ZF), hinge: ZF, tilt: 0.21 },
    { pts: clip(oval, (z) => z <= ZB), hinge: ZB, tilt: 0.26 },
  ]
  for (const pc of pieces) {
    // shape y runs to world -z once the card is laid flat
    const sh = poly(pc.pts.map(([x, z]) => [x, -(z - pc.hinge)]))
    const c = card(sh, 0.04, C.hat, C.hatEdge, { ol: 0.007 })
    c.rotation.x = -Math.PI / 2
    c.material = [paper(C.hat), state.brimEdgeMat]
    c.children[0].material = state.brimInk
    const hg = new THREE.Group()
    hg.position.set(0, BRIM_Y, pc.hinge)
    hg.rotation.x = pc.tilt
    hg.add(c)
    g.add(hg)
  }

  // the press card: the prompt, tucked in the front of the band
  const press = new THREE.Group()
  const PW = 0.24
  const PH = 0.157
  const pc = card(poly([[-PW / 2, -PH / 2], [PW / 2, -PH / 2], [PW / 2, PH / 2], [-PW / 2, PH / 2]]), 0.01, C.card, '#d9d2c0', { ol: 0.006 })
  pc.material = [state.pressBack, paper('#d9d2c0')]
  const face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), state.pressMat)
  face.position.z = 0.0055
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.07, 0.008), state.cursorMat)
  cursor.position.set(0.053, -0.015, 0.008)
  press.add(pc, face, cursor)
  const fz = B[1].z
  press.position.set(0.0, BRIM_Y + 0.11, fz + 0.008)
  press.rotation.set(-0.16, 0, -0.07)
  g.add(press)
  g.userData.cursor = cursor
  return g
}

// exec: a folded newspaper hat, the program's name printed on the cuff and on
// a pennant flying from the peak (it faces the camera when she walks by)
const _label = {}
const labelTex = (name) =>
  (_label[name] ||= textTexture(name, { w: 320, h: 128, fg: INK, bg: null, font: '900 150px ui-monospace, Menlo, monospace' }))
function boatHat(name) {
  const g = new THREE.Group()
  const W = 0.42 // half width at the cuff
  const H = 0.5
  const news = fit(newsprint().clone(), -W, W, 0, H)
  news.needsUpdate = true
  const Z0 = 0.19 // half the depth at the cuff: clear of the face card
  const lean = Math.atan2(Z0 - 0.012, H)
  for (const side of [1, -1]) {
    const panel = new THREE.Group()
    panel.position.z = Z0 * side
    panel.rotation.x = -lean * side
    panel.scale.z = side // mirror the back panel so its layers stack outwards too
    const tri = card(poly([[-W, 0], [W, 0], [0.02, H], [-0.02, H]]), 0.01, C.news, C.newsEdge, { ol: 0.006, map: news })
    panel.add(tri)
    // the two top corners folded down to the centre seam
    for (const s of [1, -1]) {
      const fold = card(poly([[0, 0.13], [W * 0.86 * s, 0.13], [0, H - 0.01]]), 0.008, C.newsFold, C.newsEdge, { ol: 0.004, map: news })
      fold.position.z = 0.009 + (s > 0 ? 0.002 : 0)
      panel.add(fold)
    }
    // the cuff, folded up over them
    const cuff = card(poly([[-W - 0.015, -0.01], [W + 0.015, -0.01], [W - 0.01, 0.16], [-W + 0.01, 0.16]]), 0.014, C.news, C.newsEdge, { ol: 0.006 })
    cuff.position.z = 0.022
    panel.add(cuff)
    const label = decal(labelTex(name), 0.46, 0.184)
    label.position.set(0, 0.072, 0.0075)
    if (side < 0) label.scale.x = -1 // undo the mirror so the back reads too
    cuff.add(label)
    g.add(panel)
  }
  // the pennant: a cocktail stick and a swallowtail flag, printed both sides
  const stick = part6(new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6), '#c9a26a')
  stick.position.y = H + 0.12
  g.add(stick)
  const FL = 0.34
  const FH = 0.17
  const flag = card(poly([[0, 0], [-FL, 0], [-FL + 0.05, FH / 2], [-FL, FH], [0, FH]]), 0.008, C.card, '#d9d2c0', { ol: 0.006 })
  // the flag's plane is the figure's YZ plane: shape x runs to world -z
  flag.rotation.y = -Math.PI / 2
  flag.position.set(0, H + 0.11, 0)
  g.add(flag)
  for (const s of [1, -1]) {
    const l = decal(labelTex(name), 0.3, 0.12)
    l.position.set(0.0055 * s, H + 0.11 + FH / 2, -FL / 2 + 0.02)
    l.rotation.y = (s * Math.PI) / 2
    g.add(l)
  }
  return g
}

// brow tilt by face, the right way round (+tilt drops the inner end): the rig
// mixes FACES the same way
function browTilts(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  let tot = 0
  let l = 0
  let r = 0
  for (const [k, v] of Object.entries(w)) {
    if (!FACES[k] || !v) continue
    tot += v
    l += FACES[k].bl[1] * v
    r += FACES[k].br[1] * v
  }
  return tot ? { l: l / tot, r: r / tot } : { l: 0, r: 0 }
}

const smooth = (a, b, x) => {
  const k = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}

// ---------------------------------------------------------------- the figure
export function make({ seed = 1, child = false } = {}) {
  const fig = makeFigure({
    id: 'papercraft',
    skin: C.face,
    body: C.coat,
    legs: C.legs,
    shoes: C.shoes,
    hands: C.face,
    // a flat ellipsoid: the rig lays the eyes, brows and mouth onto the
    // front of the face card
    head: { r: 0.36, squash: [1, 0.95, 0.264] },
    seed,
  })
  const { torso, head, skull, hands, arms, legs, neck } = fig.parts

  // hide the rig's round body; keep its joints
  skull.visible = false
  torso.children[0].visible = false
  for (const k of ['l', 'r']) {
    for (const c of legs[k].children) c.visible = false
    hands[k].children[0].visible = false
    arms[k].tw.children[0].visible = false // upper arm
    for (const c of arms[k].e.children) if (c.isMesh) c.visible = false // forearm, cuff
  }

  // per-figure materials that change with sudo
  const pidSideTex = (pid) => textTexture(pid, { w: 256, h: 88, fg: '#27325a', font: '900 78px ui-monospace, Menlo, monospace' })
  const state = {
    bandMat: new THREE.MeshToonMaterial({ color: C.band, gradientMap: toonRamp(), flatShading: true }),
    brimEdgeMat: new THREE.MeshToonMaterial({ color: C.hatEdge, gradientMap: toonRamp(), flatShading: true }),
    brimInk: new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }),
    pressMat: new THREE.MeshBasicMaterial({ map: pressCard('$'), toneMapped: false }),
    pressBack: new THREE.MeshToonMaterial({ color: C.card, gradientMap: toonRamp(), flatShading: true }),
    cursorMat: new THREE.MeshBasicMaterial({ color: C.cursor, toneMapped: false }),
    pidSide: { a: pidSideTex('1144'), b: pidSideTex('1145') },
  }
  state.pidSideMat = new THREE.MeshBasicMaterial({ map: state.pidSide.a, transparent: true, depthWrite: false, toneMapped: false })

  // ---- the coat: bodice, a skirt pinned at the hips, layered trims
  const FZ = 0.165 // bodice front face
  const bodiceShape = poly([
    [-0.205, 0.0], [0.205, 0.0], [0.235, 0.3], [0.25, 0.44], [0.215, 0.495], [0.09, 0.53], [-0.09, 0.53], [-0.215, 0.495], [-0.25, 0.44], [-0.235, 0.3],
  ])
  const bodiceMap = fit(halftone('bodice', { from: 0.55, max: 0.32 }).clone(), -0.25, 0.25, 0, 0.53)
  bodiceMap.needsUpdate = true
  const bodice = stack(bodiceShape, FZ * 2, C.coat, C.coatEdge, { map: bodiceMap })
  torso.add(bodice)

  // the skirt hangs from two pins at the hips and sways with the stride
  const skirtPivot = new THREE.Group()
  skirtPivot.position.y = 0.06
  torso.add(skirtPivot)
  const hem = []
  const HW = 0.34
  const HY = -0.37
  const teeth = 7 // big pinking teeth: they have to survive a wide shot
  for (let i = 0; i <= teeth * 2; i++) {
    const x = HW - (i / (teeth * 2)) * HW * 2
    hem.push([x, HY + (i % 2 ? -0.07 : 0)])
  }
  const skirtShape = poly([[-0.218, 0.05], [0.218, 0.05], ...hem])
  const SZ = 0.18
  const skirtMap = fit(halftone('skirt', { from: 0.2, max: 0.42 }).clone(), -0.34, 0.34, -0.44, 0.05)
  skirtMap.needsUpdate = true
  const skirt = stack(skirtShape, SZ * 2, C.coat, C.coatEdge, { map: skirtMap })
  skirtPivot.add(skirt)
  // the overlapping front panel and its edge
  const flap = card(poly([[-0.03, 0.05], [0.205, 0.05], [0.3, -0.33], [0.05, -0.33]]), 0.012, C.coat, C.coatEdge, { ol: 0.004, map: skirtMap })
  flap.position.z = SZ + 0.007
  skirtPivot.add(flap)
  for (const side of [1, -1]) {
    const pocket = card(poly([[-0.07, 0], [0.07, 0], [0.065, -0.05], [-0.065, -0.05]]), 0.01, C.coatDark, C.coatDarkEdge, { ol: 0.004 })
    pocket.position.set(0.19 * side, -0.1, SZ + (side > 0 ? 0.018 : 0.006))
    pocket.rotation.z = 0.06 * side
    skirtPivot.add(pocket)
    const hp = pin(0.02)
    hp.position.set(0.17 * side, -0.0, SZ + (side > 0 ? 0.014 : 0.002))
    skirtPivot.add(hp)
  }

  // belt: a strip wrapped round the waist, a big pin for a buckle
  const belt = card(poly([[-0.236, 0], [0.236, 0], [0.236, 0.055], [-0.236, 0.055]]), SZ * 2 + 0.03, C.belt, C.beltEdge, { ol: 0.004 })
  belt.position.y = 0.035
  torso.add(belt)
  const buckle = pin(0.03)
  buckle.position.set(0.0, 0.0625, SZ + 0.016)
  torso.add(buckle)

  // lapels, collar, buttons (split pins, of course)
  for (const side of [1, -1]) {
    const lapel = card(poly([[0, 0.2], [0.07 * side, 0.2], [0.19 * side, 0.45], [0.09 * side, 0.515], [0.02 * side, 0.42]]), 0.012, C.coatDark, C.coatDarkEdge, { ol: 0.004 })
    lapel.position.z = FZ + 0.007
    torso.add(lapel)
    const collar = card(poly([[0.06 * side, 0.46], [0.23 * side, 0.47], [0.27 * side, 0.68], [0.12 * side, 0.6]]), 0.014, C.coatDark, C.coatDarkEdge, { ol: 0.005 })
    collar.position.z = 0.13
    collar.rotation.y = 0.35 * side
    torso.add(collar)
    for (const y of [0.12, 0.2]) {
      const b = pin(0.015)
      b.position.set(0.085 * side, y, FZ + 0.002)
      torso.add(b)
    }
  }
  // a stand-up collar round the nape: three scored panels, so the coat has a
  // shape in profile
  const nape = new THREE.Group()
  nape.position.set(0, 0.445, -0.16)
  nape.rotation.x = -0.28
  torso.add(nape)
  const NW = 0.22
  const NH = 0.13
  nape.add(card(poly([[-NW, 0], [NW, 0], [NW + 0.02, NH], [-NW - 0.02, NH]]), 0.02, C.coat, C.coatEdge, { ol: 0.005 }))
  for (const side of [1, -1]) {
    const wing = new THREE.Group()
    wing.position.set(NW * side, 0, 0)
    wing.rotation.y = -side * (Math.PI / 2 - 0.45)
    const w = card(poly([[0, 0], [0.15 * side, 0], [0.12 * side, NH * 0.75], [0.02 * side, NH]]), 0.02, C.coat, C.coatEdge, { ol: 0.005 })
    wing.add(w)
    nape.add(wing)
  }
  // the PID, stencilled across the back
  const pidTex = (pid) => textTexture(pid, { w: 256, h: 112, fg: '#6e3a0a', font: '900 96px ui-monospace, Menlo, monospace' })
  const pidMat = { a: pidTex('1144'), b: pidTex('1145') }
  const pid = decal(pidMat.a, 0.34, 0.15)
  pid.position.set(0, 0.3, -FZ - 0.003)
  pid.rotation.y = Math.PI
  torso.add(pid)

  // ---- neck and head
  const neckCard = card(poly([[-0.07, -0.1], [0.07, -0.1], [0.06, 0.08], [-0.06, 0.08]]), 0.16, C.face, C.faceEdge, { ol: 0.005 })
  neck.add(neckCard)
  // the head: a laminated disc, cut flat at the top where it tucks into the
  // hat; the rig's face rides on its front sheet
  const HZ = 0.15 // front of the face card
  const FRX = 0.36
  const FRY = 0.342
  const clipY = 0.225
  const th = Math.asin(clipY / FRY)
  const faceShape = new THREE.Shape()
  faceShape.absellipse(0, 0, FRX, FRY, Math.PI - th, Math.PI * 2 + th, false)
  faceShape.closePath()
  const faceCard = stack(faceShape, HZ * 2, C.face, C.faceEdge, { ol: 0.009, curve: 40 })
  head.add(faceCard)
  // its back sheet is the back of her head: hair
  faceCard.children[2].material = [paper(C.hair), paper(C.hairEdge)]
  const face = fig.parts.face
  face.position.z = HZ - 0.085
  // the bob: a darker card behind the face, a little wider than it, flat on
  // top where the brim comes down over it
  const bob = new THREE.Shape()
  bob.moveTo(-0.41, 0.07)
  bob.quadraticCurveTo(-0.41, 0.17, -0.31, 0.175)
  bob.quadraticCurveTo(0, 0.205, 0.31, 0.175)
  bob.quadraticCurveTo(0.41, 0.17, 0.41, 0.07)
  bob.lineTo(0.41, -0.16)
  bob.quadraticCurveTo(0.41, -0.295, 0.29, -0.295)
  bob.lineTo(-0.29, -0.295)
  bob.quadraticCurveTo(-0.41, -0.295, -0.41, -0.16)
  bob.closePath()
  const hair = card(bob, 0.07, C.hair, C.hairEdge, { ol: 0.008, curve: 20 })
  hair.position.z = -HZ + 0.025
  head.add(hair)
  // ...and two locks down the sides of the face card's back half, tapering to a
  // point at the jaw (shape x runs to world z)
  const lock = new THREE.Shape()
  lock.moveTo(-HZ - 0.015, 0.15)
  lock.lineTo(0.0, 0.15)
  lock.quadraticCurveTo(0.04, -0.03, -0.05, -0.31)
  lock.quadraticCurveTo(-0.12, -0.25, -HZ - 0.015, -0.21)
  lock.closePath()
  for (const side of [1, -1]) {
    const sh = card(lock, 0.03, C.hair, C.hairEdge, { ol: 0.006 })
    sh.rotation.y = -Math.PI / 2
    sh.position.x = 0.355 * side
    head.add(sh)
  }
  // a side-swept fringe under the brim
  const fringe = new THREE.Shape()
  fringe.moveTo(-0.33, 0.12)
  fringe.quadraticCurveTo(-0.18, 0.14, 0.02, 0.2)
  fringe.lineTo(0.12, 0.222)
  fringe.lineTo(-0.3, 0.222)
  fringe.closePath()
  const fr = card(fringe, 0.02, C.hair, C.hairEdge, { ol: 0.005 })
  fr.position.z = HZ + 0.007
  head.add(fr)
  // face decor: blush and a folded paper nose, a tent of card standing well
  // off the face so it breaks the profile
  const faceDecor = new THREE.Group()
  head.add(faceDecor)
  {
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    const top = V(0, 0.045, 0)
    const tip = V(0, -0.035, 0.068)
    const L = V(-0.036, -0.035, 0)
    const R = V(0.036, -0.035, 0)
    const g = new THREE.BufferGeometry()
    const P = [top, L, tip, top, tip, R, L, R, tip].flatMap((p) => [p.x, p.y, p.z])
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
    g.computeVertexNormals()
    g.addGroup(0, 3, 0)
    g.addGroup(3, 3, 1)
    g.addGroup(6, 3, 2)
    const nose = new THREE.Mesh(g, [paper(C.face, { side: THREE.DoubleSide }), paper(C.noseShade, { side: THREE.DoubleSide }), paper(C.faceEdge, { side: THREE.DoubleSide })])
    nose.position.set(0, -0.035, HZ + 0.002)
    faceDecor.add(nose)
    // the crease under the tip, inked
    const crease = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.05, 2, 6), new THREE.MeshBasicMaterial({ color: INK }))
    crease.rotation.z = Math.PI / 2
    crease.position.set(0, -0.072, HZ + 0.004)
    faceDecor.add(crease)
  }
  for (const side of [1, -1]) {
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.042, 18), paper(C.cheek))
    ch.position.set(0.215 * side, -0.075, HZ + 0.0015)
    faceDecor.add(ch)
  }
  const faceBaseY = face.position.y
  const eyeDots = []
  face.traverse((o) => o.isMesh && o.geometry.type === 'SphereGeometry' && eyeDots.push(o))
  // the brows, which this variant sets itself (see browTilts)
  const browWraps = []
  face.traverse((o) => o.isMesh && o.geometry.type === 'CapsuleGeometry' && browWraps.push(o.parent))
  const browSide = browWraps.map((w) => (w.parent.position.x > 0 ? 'l' : 'r'))

  // ---- hats
  const hatPivot = new THREE.Group()
  hatPivot.rotation.set(-0.07, 0, 0.09)
  head.add(hatPivot)
  const hat = fedora(state)
  hatPivot.add(hat)

  // ---- arms: two slats per arm, pinned; mitten hands
  const handCards = {}
  let finger = null
  let thumbR = null
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const A = arms[k]
    A.s.position.x = 0.3 * side
    const upper = card(stadium(0.13, 0, -0.27), 0.09, C.coat, C.coatEdge, { ol: 0.006 })
    A.tw.add(upper)
    const sp = pin(0.02)
    sp.position.set(0, 0, 0.046)
    A.tw.add(sp)
    const fore = card(stadium(0.118, 0, -0.2), 0.09, C.coat, C.coatEdge, { ol: 0.006 })
    fore.position.z = 0.016
    A.e.add(fore)
    const ep = pin(0.018)
    ep.position.set(0, 0, 0.062)
    A.e.add(ep)
    const cuff = card(poly([[-0.07, 0], [0.07, 0], [0.07, 0.05], [-0.07, 0.05]]), 0.12, C.coatDark, C.coatDarkEdge, { ol: 0.004 })
    cuff.position.set(0, -0.215, 0.016)
    A.e.add(cuff)
    const hc = (handCards[k] = new THREE.Group())
    hands[k].add(hc)
    const hand = card(ellipse(0.068, 0.072), 0.07, C.face, C.faceEdge, { ol: 0.006 })
    hand.position.z = 0.016
    hc.add(hand)
    const thumb = card(stadium(0.036, 0, -0.04), 0.04, C.face, C.faceEdge, { ol: 0.005 })
    thumb.position.set(-0.055 * side, 0.03, 0.026)
    thumb.rotation.z = -0.7 * side
    hc.add(thumb)
    if (k === 'r') {
      thumbR = thumb
      // the pointing finger: a card slat with real depth, so end-on it is a dot
      finger = card(stadium(0.045, -0.03, -0.17), 0.04, C.face, C.faceEdge, { ol: 0.006 })
      finger.position.set(0.01, 0, 0.045)
      finger.visible = false
      hc.add(finger)
    }

    // legs: slats, card shoes in profile
    const leg = card(stadium(0.12, -0.02, -0.4), 0.1, C.legs, C.legsEdge, { ol: 0.006 })
    legs[k].add(leg)
    const shoe = new THREE.Shape()
    shoe.moveTo(-0.11, -0.045)
    shoe.lineTo(0.12, -0.045)
    shoe.quadraticCurveTo(0.175, -0.045, 0.17, 0.0)
    shoe.quadraticCurveTo(0.16, 0.04, 0.07, 0.045)
    shoe.lineTo(-0.11, 0.05)
    shoe.closePath()
    const sh = card(shoe, 0.13, C.shoes, C.shoesEdge, { ol: 0.006 })
    sh.rotation.y = -Math.PI / 2
    sh.position.set(0, -0.455, 0.02)
    legs[k].add(sh)
  }

  // ---- props
  // .bash_history: a navy spiral notebook (the hat's card), cream ruled pages.
  // The left half is hinged at the spine: shut at her side, open when she reads.
  const notebook = new THREE.Group()
  const PGW = 0.2
  const PGH = 0.27
  const pageMap = fit(ruled('nb', { lines: 11, w: 192, h: 256, text: true }).clone(), -PGW, 0, -PGH / 2, PGH / 2)
  pageMap.needsUpdate = true
  const pageMapR = fit(ruled('nbR', { lines: 11, w: 192, h: 256, text: true }).clone(), 0, PGW, -PGH / 2, PGH / 2)
  pageMapR.needsUpdate = true
  const halfPts = (s, w, h) => [[0, -h / 2], [s * w, -h / 2], [s * w, h / 2], [0, h / 2]]
  // right half: back cover and the right-hand page
  const backCover = card(poly(halfPts(1, PGW + 0.008, PGH + 0.012)), 0.01, C.hat, C.hatEdge, { ol: 0.006 })
  backCover.position.z = -0.006
  const pageR = card(poly(halfPts(1, PGW - 0.008, PGH - 0.008)), 0.008, C.page, '#e8e2d2', { ol: 0.003, map: pageMapR })
  pageR.position.z = 0.004
  notebook.add(backCover, pageR)
  // left half, on a hinge just above the right page
  const hinge = new THREE.Group()
  hinge.position.z = 0.01
  const frontCover = card(poly(halfPts(-1, PGW + 0.008, PGH + 0.012)), 0.01, C.hat, C.hatEdge, { ol: 0.006 })
  frontCover.position.z = -0.016
  const pageL = card(poly(halfPts(-1, PGW - 0.008, PGH - 0.008)), 0.008, C.page, '#e8e2d2', { ol: 0.003, map: pageMap })
  pageL.position.z = -0.006
  const sticker = decal(textTexture('.bash_history', { w: 320, h: 64, fg: INK, bg: C.card, font: '800 40px ui-monospace, Menlo, monospace' }), 0.18, 0.036, { transparent: false })
  sticker.position.set(-PGW / 2, 0.06, -0.0215)
  sticker.rotation.y = Math.PI
  hinge.add(frontCover, pageL, sticker)
  notebook.add(hinge)
  for (const y of [-0.1, -0.05, 0, 0.05, 0.1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12), paper('#9aa0a8'))
    r.position.set(0, y, 0.004)
    r.rotation.x = Math.PI / 2
    notebook.add(r)
  }
  hands.l.add(notebook)
  // where it sits: shut, hanging from her left mitten; open, held up in front
  // of her chest (torso space), pages up and tipped out towards the camera
  const nbHeld = new THREE.Matrix4().compose(
    new THREE.Vector3(-0.03, -0.15, 0.06),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05, 0, 0.1)),
    new THREE.Vector3(1, 1, 1),
  )
  const nbRead = { p: new THREE.Vector3(0.0, 0.4, 0.46), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.96, 0, 0)) }

  // and a pencil to write it up with
  const pencil = new THREE.Group()
  const shaft = part6(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 6), '#f2c230')
  const tip = part6(new THREE.ConeGeometry(0.012, 0.03, 6), '#e9cfa0')
  tip.position.y = -0.09
  tip.rotation.x = Math.PI
  const lead = part6(new THREE.ConeGeometry(0.005, 0.012, 6), INK)
  lead.position.y = -0.101
  lead.rotation.x = Math.PI
  const eraser = part6(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6), '#ef8f8f')
  eraser.position.y = 0.086
  pencil.add(shaft, tip, lead, eraser)
  pencil.position.set(0.0, -0.05, 0.08)
  pencil.rotation.set(0.9, 0, -0.4)
  handCards.r.add(pencil)

  // the slip: a strip of till paper, torn edge, printed lines
  const slip = new THREE.Group()
  const tear = [[0.055, 0.09], [-0.055, 0.09]]
  for (let i = 0; i <= 8; i++) tear.push([-0.055 + (i / 8) * 0.11, -0.09 + (i % 2 ? 0.012 : 0)])
  const slipCard = card(poly(tear), 0.004, '#ffffff', '#ddd6c6', {
    ol: 0.004,
    map: fit(ruled('slip', { lines: 8, w: 96, h: 160, margin: false, text: true }).clone(), -0.055, 0.055, -0.09, 0.09),
  })
  slipCard.material[0].map.needsUpdate = true
  slip.add(slipCard)
  slip.position.set(0, -0.1, 0.06)
  slip.rotation.x = -0.4
  handCards.r.add(slip)

  // layered cards shade each other: let every card take shadows
  fig.root.traverse((o) => {
    if (o.isMesh && o.name !== 'outline' && o.material !== inkBack) o.receiveShadow = true
  })
  fig.parts.blob.receiveShadow = false
  // ...except the face and what's printed on it: a brim shadow across it hides
  // the brows and bruises the blush
  for (const g of [faceCard, faceDecor]) g.traverse((o) => (o.receiveShadow = false))

  // exec: fold the program's hat once per name, then just swap (the lab and
  // the film call this every frame)
  const progHats = {}
  let current = null
  fig.exec = (name) => {
    name = name || null
    if (name === current) return
    if (current) progHats[current].visible = false
    current = name
    hat.visible = !name
    if (!name) return
    if (!progHats[name]) {
      const h = (progHats[name] = boatHat(name))
      h.position.y = 0.17
      h.traverse((o) => o.isMesh && o.name !== 'outline' && (o.castShadow = true))
      hatPivot.add(h)
    }
    progHats[name].visible = true
  }

  const _m = new THREE.Matrix4()
  const _mi = new THREE.Matrix4()
  const _p = new THREE.Vector3()
  const _q = new THREE.Quaternion()
  const _s = new THREE.Vector3()
  const _p2 = new THREE.Vector3()
  const _q2 = new THREE.Quaternion()
  const _one = new THREE.Vector3(1, 1, 1)
  // a hand's frame in torso space, from the joint chain the rig just set
  const handInTorso = (k, out) => {
    const A = arms[k]
    out.compose(A.s.position, A.s.quaternion, _one)
    out.multiply(_mi.compose(A.tw.position, A.tw.quaternion, _one))
    out.multiply(_mi.compose(A.e.position, A.e.quaternion, _one))
    out.multiply(_mi.compose(hands[k].position, hands[k].quaternion, _one))
    return out
  }

  let isRoot = null
  let isChild = null
  fig.onSet = (o, t) => {
    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}

    // brows: set outright (not flipped), so a frame is the same however it's reached
    const tilt = browTilts(o.emote)
    browWraps.forEach((w, i) => {
      const k = browSide[i]
      w.rotation.z = tilt[k] * (k === 'l' ? 1 : -1) * 0.9
    })

    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      state.pressMat.map = pressCard(root ? '#' : '$')
      state.pressMat.needsUpdate = true
      state.pressBack.color.set(root ? C.rootBand : C.card)
      state.bandMat.color.set(root ? C.rootBand : C.band)
      state.brimEdgeMat.color.set(root ? C.rootEdge : C.hatEdge)
      state.brimInk.color.set(root ? '#8e1510' : INK)
      state.cursorMat.color.set(root ? C.rootCursor : C.cursor)
    }
    // a forked copy gets the next PID
    const kid = child || (o.scale ?? 1) < 0.8
    if (kid !== isChild) {
      isChild = kid
      pid.material.map = kid ? pidMat.b : pidMat.a
      pid.material.needsUpdate = true
      state.pidSideMat.map = kid ? state.pidSide.b : state.pidSide.a
      state.pidSideMat.needsUpdate = true
    }
    const on = Math.floor((t + 0.25) * 2) % 2 === 0 // 1 Hz blink
    hat.userData.cursor.visible = !!o.cursor && on
    // the skirt swings on its pins
    const swing = o.walk != null ? Math.sin(o.walk * Math.PI * 2) : 0
    skirtPivot.rotation.z = swing * 0.05 + Math.sin(t * 0.9 + seed) * 0.012

    // think: her mitten is parked beside a wide face card; bring it in under
    // the chin (the rig's angles suit a round head)
    const th = smooth(0.3, 0.9, pose.think ?? 0)
    if (th > 0) {
      arms.r.s.rotation.x += 0.75 * th
      arms.r.s.rotation.z += 0.25 * th
      arms.r.e.rotation.x += 0.55 * th
    }

    // point: a finger card comes out of the mitten
    const pt = (pose.point ?? 0) > 0.35
    finger.visible = pt
    thumbR.rotation.z = pt ? 0.2 : 0.7
    // cock the fist up a little so the finger shows even when aimed down the lens
    handCards.r.rotation.set(pt ? -0.35 : 0, 0, pt ? 0.4 : 0)

    // the notebook: shut at her side, or open in front of her when she reads
    const reading = smooth(0.35, 0.85, pose.notebook ?? 0)
    const nb = Math.max(o.notebook ?? 0, pose.notebook ?? 0)
    notebook.visible = nb > 0.35
    if (notebook.visible) {
      const H = handInTorso('l', _m)
      // held: hand frame x local offset, in torso space
      _m.clone().multiply(nbHeld).decompose(_p, _q, _s)
      _p.lerp(nbRead.p, reading)
      _q.slerp(nbRead.q, reading)
      _mi.compose(_p, _q, _one)
      H.invert().multiply(_mi).decompose(_p2, _q2, _s)
      notebook.position.copy(_p2)
      notebook.quaternion.copy(_q2)
      hinge.rotation.y = Math.PI - (Math.PI - 0.35) * reading
    }
    // she looks down into it: on a flat face, drop the features
    face.position.y = faceBaseY - 0.035 * reading
    for (const d of eyeDots) d.scale.y *= 1 - 0.4 * reading // lids lowered

    slip.visible = (o.slip ?? 0) > 0.5
    pencil.visible = (pose.notebook ?? 0) > 0.35 && !slip.visible
  }
  fig.set({ t: 0 })
  return fig
}
