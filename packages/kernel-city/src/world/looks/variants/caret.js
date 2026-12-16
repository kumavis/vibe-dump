// THE CARET ( > ): Dee drawn as the shell's continuation prompt, a chunky
// die-cut '>' in navy card with a cream keyline. One piece of card, scored at
// the knuckle: the fold opens and closes like a jaw, so the CROOK between the
// strokes is her mouth (a dark throat with a mustard lip whose shape, not just
// size, carries each mood). The top stroke is cut heavier than the bottom (a
// thick/thin glyph), and that heavy head-stroke carries two die-cut sticker
// eyes and printed mustard brows, just behind the point.
//
// No arms: every pose is an intent of the whole glyph, and most turn her into
// a neighbouring glyph: '^' to look up, 'v' to bow and read, a clamped wedge
// when she folds her arms, '->' to point. She stands on one flat-cut foot and
// hops point-first. A card cursor on a model-kit sprue rides ahead of her point
// ("> █") and blinks between a solid block and a hollow frame while she waits.
// Her .bash_history spills from her mouth as fanfold printer paper into a pile
// by her foot; a fetched slip is a receipt hanging from her mouth. Her prompt
// "$" is printed on the leg ("#" under sudo, with the whole glyph inked pink);
// after exec a cream paper tag names the program. The back is the card's
// plainer back stock, with the face showing through faintly.
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { toon, textTexture, ease, blinkAt } from '../../rig.js'

export const meta = {
  id: 'caret',
  name: 'The Caret',
  pitch: "Dee is the > prompt itself: one die-cut card glyph scored at the knuckle. The crook is her mouth and the fold her jaw, so moods reshape the glyph: '^' to look up, 'v' to read, a clamped wedge to scoff, '->' to point. She hops point-first with her cursor on a sprue.",
  order: 20,
}

// ---------------------------------------------------------------- palette
const NAVY = '#1F2A44'
const PINK = '#FF4F7B'
const MUSTARD = '#E7B03A'
const CREAM = '#F7EEDA'
const PAPER = '#FBF5E8'

// ---------------------------------------------------------------- the glyph (metres)
// glyph coordinates: x to the point (her left), y up, z out of her face.
const A0 = 0.7 // half the chevron's opening at rest
const TAU = 0.05 // the point lifted a little
const TU = 0.38 // the top (head) stroke: heavy
const TL = 0.3 // the leg stroke: lighter
const hU = TU / 2
const hL = TL / 2
const DEP = 0.24 // card thickness
const HK = 1.1 // height of the fold's centre
const LU = 0.95 // top stroke: knuckle to terminal (centre line)
const JX = 0.28 // fold centre x: keeps the face over the origin
const AU = A0 - TAU
const AL = A0 + TAU
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]
const dU = [-Math.cos(AU), Math.sin(AU)]
const nU = [Math.sin(AU), Math.cos(AU)]
const dL = [-Math.cos(AL), -Math.sin(AL)]
const nL = [Math.sin(AL), -Math.cos(AL)]
function isect(p, d, q, e) {
  const den = d[0] * e[1] - d[1] * e[0]
  const s = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den
  return [p[0] + d[0] * s, p[1] + d[1] * s]
}
// in "V space" (centre lines meet at the origin), then shifted so the fold
// centre K (midway between the outer point and the inner corner) is the origin
const Pv = isect(add([0, 0], nU, hU), dU, add([0, 0], nL, hL), dL)
const Iv = isect(add([0, 0], nU, -hU), dU, add([0, 0], nL, -hL), dL)
const Kv = [(Pv[0] + Iv[0]) / 2, (Pv[1] + Iv[1]) / 2]
const kk = (p) => sub(p, Kv)
const P = kk(Pv)
const I = kk(Iv)
const V = kk([0, 0])
const FD = (() => {
  const d = sub(P, I)
  const l = Math.hypot(d[0], d[1])
  return [d[0] / l, d[1] / l]
})()
const TEo = kk(add(add([0, 0], nU, hU), dU, LU))
const TEi = kk(add(add([0, 0], nU, -hU), dU, LU))
const footAt = (off) => {
  const p = kk(add([0, 0], nL, off))
  return add(p, dL, (-HK - p[1]) / dL[1])
}
const FOOT_O = footAt(hL)
const FOOT_I = footAt(-hL)
// the face sits on the head stroke just behind the knuckle, level-ish
const EYE = { at: add(add(V, dU, 0.4), nU, -0.03), dx: 0.12, rx: 0.095, ry: 0.115, tilt: AU * 0.5 }
const FACE_M = 0.8
const FACE_PX = 512

// ---------------------------------------------------------------- shared geometry
const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// skin weight of the top bone: which side of the fold line a point lies
function skin(geo) {
  const p = geo.getAttribute('position')
  const n = p.count
  const si = new Uint16Array(n * 4)
  const sw = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const perp = FD[0] * y - FD[1] * x
    const w = smooth(-0.13, 0.13, perp)
    si[i * 4] = 0
    si[i * 4 + 1] = 1
    sw[i * 4] = 1 - w
    sw[i * 4 + 1] = w
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4))
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4))
  return geo
}
function slab(shape, depth) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 })
  g.translate(0, 0, -depth / 2)
  return g
}
// split the extrusion's lid group into front (0) and back (2) caps; sides (1)
function splitLids(g) {
  const [lids, sides] = g.groups
  const p = g.getAttribute('position')
  g.clearGroups()
  const tris = lids.count / 3
  const front = []
  const back = []
  for (let t = 0; t < tris; t++) (p.getZ(lids.start + t * 3) > 0 ? front : back).push(t)
  // ExtrudeGeometry writes all back-cap triangles, then all front-cap ones
  g.addGroup(lids.start, back.length * 3, 2)
  g.addGroup(lids.start + back.length * 3, front.length * 3, 0)
  g.addGroup(sides.start, sides.count, 1)
  return g
}
function hull(geo) {
  let g = new THREE.BufferGeometry()
  g.setAttribute('position', geo.getAttribute('position').clone())
  g = mergeVertices(g, 1e-4)
  g.computeVertexNormals()
  return g
}
function shapeOf(pts) {
  const s = new THREE.Shape()
  s.moveTo(pts[0][0], pts[0][1])
  for (const p of pts.slice(1)) s.lineTo(p[0], p[1])
  s.closePath()
  return s
}
function teethGeo(base, dir, into, n, size) {
  const pos = []
  for (let k = 0; k < n; k++) {
    const a = add(base, dir, k * size)
    const b = add(base, dir, (k + 1) * size)
    const m = add(add(base, dir, (k + 0.5) * size), into, size * 0.95)
    pos.push(a[0], a[1], 0, b[0], b[1], 0, m[0], m[1], 0)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

let _G
function G() {
  if (_G) return _G
  const E = 0.3
  const body = shapeOf([P, add(P, dU, E), TEo, TEi, add(I, dU, E), I, add(I, dL, E), FOOT_I, FOOT_O, add(P, dL, E)])
  const bodyGeo = splitLids(skin(slab(body, DEP)))
  const bodyHull = skin(hull(bodyGeo))
  // the arrow's shaft (point pose): a bar from the fold back along -FD
  const L = 1.35
  const r = 0.075
  const shaft = new THREE.Shape()
  shaft.moveTo(0, r)
  shaft.lineTo(-L, r)
  shaft.lineTo(-L, -r)
  shaft.lineTo(0, -r)
  shaft.closePath()
  const shaftGeo = slab(shaft, DEP * 0.55)
  // the cursor: a card block, and its hollow-frame blink
  const CW = 0.15
  const CH = 0.3
  const cur = shapeOf([[-CW / 2, -CH / 2], [CW / 2, -CH / 2], [CW / 2, CH / 2], [-CW / 2, CH / 2]])
  const frame = shapeOf([[-CW / 2, -CH / 2], [CW / 2, -CH / 2], [CW / 2, CH / 2], [-CW / 2, CH / 2]])
  const b = 0.04
  frame.holes.push(new THREE.Path([[-CW / 2 + b, -CH / 2 + b], [-CW / 2 + b, CH / 2 - b], [CW / 2 - b, CH / 2 - b], [CW / 2 - b, -CH / 2 + b]].map((p) => new THREE.Vector2(...p))))
  const curGeo = slab(cur, DEP * 0.45)
  const frameGeo = slab(frame, DEP * 0.45)
  const sprue = new THREE.BoxGeometry(1, 0.04, 0.05)
  sprue.translate(0.5, 0, 0)
  // a tag for exec: a cream card label
  const tag = new THREE.BoxGeometry(0.62, 0.36, 0.03)
  _G = {
    body: bodyGeo,
    bodyHull,
    shaft: shaftGeo,
    shaftHull: hull(shaftGeo),
    cur: curGeo,
    curHull: hull(curGeo),
    frame: frameGeo,
    frameHull: hull(frameGeo),
    CW,
    sprue,
    tag,
    tagHull: hull(tag),
    face: new THREE.PlaneGeometry(FACE_M, FACE_M),
    label: new THREE.PlaneGeometry(0.4, 0.4),
    tagText: new THREE.PlaneGeometry(0.58, 0.32),
    blob: new THREE.CircleGeometry(1, 28),
    tongue: new THREE.CircleGeometry(1, 20).scale(0.11, 0.06, 1),
    teethU: teethGeo(add(I, dU, 0.03), dU, [-nU[0], -nU[1]], 4, 0.07),
    teethL: teethGeo(add(I, dL, 0.03), dL, [-nL[0], -nL[1]], 4, 0.07),
    slip: (() => {
      const g = new THREE.PlaneGeometry(0.2, 0.62)
      g.translate(0, -0.31, 0)
      return g
    })(),
    strip: (() => {
      const g = new THREE.PlaneGeometry(0.22, 1)
      g.translate(0, -0.5, 0)
      return g
    })(),
    panel: new THREE.BoxGeometry(0.36, 0.022, 0.26),
    reader: (() => {
      const g = new THREE.PlaneGeometry(0.36, 0.28)
      g.translate(0, 0.14, 0)
      return g
    })(),
  }
  return _G
}

// ---------------------------------------------------------------- materials
const _ol = new Map()
function olMat(w, color) {
  const key = `${w}|${color}`
  if (!_ol.has(key)) {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${w.toFixed(4)};`)
    }
    m.customProgramCacheKey = () => `caret-ol${w}`
    _ol.set(key, m)
  }
  return _ol.get(key)
}
const _basic = new Map()
const flat = (color, extra = {}) => {
  const k = color + JSON.stringify(extra)
  if (!_basic.has(k)) _basic.set(k, new THREE.MeshBasicMaterial({ color, ...extra }))
  return _basic.get(k)
}
// body inks: [printed front, cut edges, back stock]
const BODY = {
  plain: [toon(NAVY), toon('#33456D'), toon('#4A5878')],
  root: [toon(PINK), toon('#FF7396'), toon('#E58CA2')],
}
let _noShadow
const noShadow = (m) => {
  m.customDepthMaterial = _noShadow ||= new THREE.MeshDepthMaterial({ alphaTest: 2 })
  return m
}
function mesh(geo, mat, olGeo, w = 0.016, olColor = CREAM) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  if (olGeo) {
    const o = new THREE.Mesh(olGeo, olMat(w, olColor))
    o.name = 'outline'
    o.castShadow = false
    m.add(o)
  }
  return m
}

// ---------------------------------------------------------------- printed things
const _tex = new Map()
function labelTex(text, fg = CREAM) {
  const k = `label|${text}|${fg}`
  if (!_tex.has(k)) _tex.set(k, textTexture(text, { w: 256, h: 256, fg, bg: null, font: '900 200px ui-monospace, Menlo, monospace', pad: 4 }))
  return _tex.get(k)
}
function tagTex(text) {
  const k = `tag|${text}`
  if (!_tex.has(k)) _tex.set(k, textTexture(text, { w: 384, h: 212, fg: NAVY, bg: null, font: '900 170px ui-monospace, Menlo, monospace', pad: 10 }))
  return _tex.get(k)
}
function canvasTex(w, hgt, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = hgt
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const HIST = ['ls -la /tmp', 'cat /etc/passwd', 'ps aux | grep cron', 'kill -0 1337', 'stat .lock', 'grep -r PID logs', 'who', 'ls /proc/1337']
function monoLines(g, x, y, w, rows, lh, clue = -1, seed = 0) {
  g.font = `700 ${Math.round(lh * 0.62)}px ui-monospace, Menlo, monospace`
  g.textBaseline = 'middle'
  for (let i = 0; i < rows; i++) {
    const yy = y + i * lh
    const txt = '$ ' + HIST[(i + seed) % HIST.length]
    if (i === clue) {
      g.fillStyle = PINK
      g.fillRect(x - 4, yy - lh * 0.42, w + 8, lh * 0.84)
      g.fillStyle = PAPER
    } else g.fillStyle = NAVY
    g.fillText(txt, x, yy, w)
  }
}
let _panelTex
const panelTex = () =>
  (_panelTex ||= canvasTex(256, 192, (g) => {
    g.fillStyle = PAPER
    g.fillRect(0, 0, 256, 192)
    g.fillStyle = '#E3D6BA'
    for (let x = 6; x < 256; x += 22) g.fillRect(x, 0, 6, 192)
    monoLines(g, 16, 30, 224, 5, 34, 2, 3)
  }))
let _readerTex
const readerTex = () =>
  (_readerTex ||= canvasTex(256, 200, (g) => {
    g.fillStyle = PAPER
    g.fillRect(0, 0, 256, 200)
    g.fillStyle = '#E3D6BA'
    g.fillRect(0, 0, 10, 200)
    g.fillRect(246, 0, 10, 200)
    monoLines(g, 20, 28, 216, 5, 36, 3, 0)
  }))
let _stripTex
const stripTex = () =>
  (_stripTex ||= canvasTex(128, 512, (g) => {
    g.fillStyle = PAPER
    g.fillRect(0, 0, 128, 512)
    g.fillStyle = '#E3D6BA'
    for (let y = 0; y < 512; y += 170) g.fillRect(0, y, 128, 4)
    g.fillStyle = NAVY
    for (let i = 0; i < 18; i++) g.fillRect(14, 16 + i * 27, 22 + ((i * 47) % 78), 10)
  }))
let _slip
const slipTex = () =>
  (_slip ||= canvasTex(96, 320, (g) => {
    g.fillStyle = PAPER
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(96, 0)
    g.lineTo(96, 300)
    for (let x = 96; x >= 0; x -= 12) g.lineTo(x, x % 24 === 0 ? 300 : 316)
    g.closePath()
    g.fill()
    g.fillStyle = NAVY
    g.font = '900 30px ui-monospace, Menlo, monospace'
    g.textAlign = 'center'
    g.fillText('PID', 48, 34)
    g.fillRect(10, 46, 76, 5)
    for (let i = 0; i < 9; i++) g.fillRect(10, 64 + i * 24, 20 + ((i * 37) % 56), 9)
    g.fillStyle = PINK
    g.fillRect(10, 64 + 5 * 24 - 4, 76, 17)
  }))

// ---------------------------------------------------------------- poses & faces
// open: extra chevron opening (rad), tilt: in-plane, point up (rad),
// lean: toward her face (rad), turn: swing the point toward +Z (rad),
// sq: squash/stretch, gx gy: gaze, arrow / tape: props, arms: clamp allowance
const PK = ['open', 'tilt', 'lean', 'turn', 'sq', 'gx', 'gy', 'arrow', 'tape', 'arms', 'lift']
const POSE = {
  idle: {},
  point: { turn: 1.15, arrow: 1, tilt: 0.06, open: -0.06, lean: 0.06, gx: 1 },
  think: { open: 0.3, lean: -0.22, turn: 0.6, gx: -0.7, gy: 1 },
  shrug: { open: 0.62, tilt: 0.06, sq: -0.12, gx: -0.5, gy: 0.5, lift: 0.06 },
  hips: { turn: -0.5, sq: 0.16, lean: -0.2, open: 0.14, gx: 0.6 },
  notebook: { tilt: -0.42, open: 0.16, gy: -1, gx: -0.4, tape: 1 },
  type: { tilt: -0.2, lean: 0.26, gy: -1, open: 0.04, sq: -0.06 },
  wave: { open: 0.34, gy: 0.3, lift: 0.04 },
  knock: { turn: 0.9, lean: 0.04, tilt: 0.04 },
  arms: { open: -0.5, lean: -0.15, tilt: -0.08, sq: -0.06, gx: 0.6, arms: 1 },
  lookup: { tilt: 1.38, gy: 1, open: 0.08, sq: 0.04 },
  crouch: { tilt: -0.62, sq: -0.28, open: -0.04, gy: -0.6 },
  walk: {},
}
const WIG = {
  think: (t, o) => {
    const k = (((t * 1.6) % 1) + 1) % 1
    const peck = Math.pow(Math.max(0, Math.sin(k * Math.PI * 2)), 6)
    o.tilt += 0.08 * peck
    o.turn -= 0.12 * peck
  },
  wave: (t, o) => {
    // the head stroke flaps hello while the whole glyph rocks side to side
    o.open += Math.sin(t * Math.PI * 2 * 3.2) * 0.25
    o.tilt += Math.sin(t * Math.PI * 2 * 1.1) * 0.16
    o.turn += Math.sin(t * Math.PI * 2 * 1.1 + 1) * 0.25
  },
  knock: (t, o) => (o.lean += Math.pow(Math.max(0, Math.sin(t * 11)), 2) * 0.18),
  type: (t, o) => {
    o.tilt -= Math.abs(Math.sin(t * 13)) * 0.08
    o.open += Math.abs(Math.sin(t * 13 + 1)) * 0.06
  },
  shrug: (t, o) => (o.tilt += Math.sin(t * 2.6) * 0.07),
}
// per eye [toward the point, away]: lt/lb top and bottom lid closure 0..1, sl lid
// slant (+ inner corner down), sm bottom-lid smile, br brow raise (m), bt brow
// slant (+ inner end down), ba brow arch; eye size, pupil size. Then the glyph:
// open, tilt, sq, lean, gaze. Then the mouth: rim (m), profile mA (bulge), mB
// (lopsided), mC (wobble), teeth, tongue; sweat.
const FACE = {
  neutral: { lt: [0.2, 0.2], lb: [0.05, 0.05], sl: [0, 0], sm: [0, 0], br: [0, 0], bt: [0.08, 0.08], ba: [0.15, 0.15], sc: 1, pup: 1, rim: 0.17, mA: 0.15 },
  happy: { lt: [0, 0], lb: [0.26, 0.26], sl: [-0.1, -0.1], sm: [0.6, 0.6], br: [0.03, 0.03], bt: [-0.2, -0.2], ba: [0.45, 0.45], sc: 1.03, pup: 1.1, open: 0.3, tilt: 0.05, sq: 0.06, gy: 0.3, rim: 0.38, mA: 0.45, tongue: 0.45 },
  skeptical: { lt: [0.55, 0.08], lb: [0.24, 0.02], sl: [0.16, -0.12], sm: [0, 0], br: [-0.025, 0.06], bt: [0.45, -0.35], ba: [0, 0.4], sc: 1, pup: 0.85, open: -0.12, tilt: -0.15, lean: -0.06, gx: 0.65, rim: 0.22, mB: 1.0, mA: -0.05 },
  surprised: { lt: [0, 0], lb: [0, 0], sl: [0, 0], sm: [0, 0], br: [0.09, 0.09], bt: [-0.1, -0.1], ba: [0.5, 0.5], sc: 1.3, pup: 0.5, open: 0.55, tilt: 0.04, sq: 0.14, rim: 0.48, mA: 0.15, tongue: 1 },
  worried: { lt: [0.12, 0.12], lb: [0.14, 0.14], sl: [-0.42, -0.42], sm: [0, 0], br: [0.04, 0.04], bt: [-0.9, -0.9], ba: [-0.2, -0.2], sc: 1.05, pup: 0.72, open: -0.02, tilt: -0.1, sq: -0.08, gx: -0.65, gy: -0.15, rim: 0.22, mA: -0.2, mC: 0.12, sweat: 1 },
  determined: { lt: [0.42, 0.42], lb: [0.16, 0.16], sl: [0.46, 0.46], sm: [0, 0], br: [-0.03, -0.03], bt: [0.6, 0.6], ba: [-0.1, -0.1], sc: 0.95, pup: 1, open: -0.1, tilt: -0.05, lean: 0.07, rim: 0.26, mA: -0.2, teeth: 1 },
  smug: { lt: [0.46, 0.52], lb: [0.18, 0.18], sl: [0.1, 0.02], sm: [0.22, 0.22], br: [0, 0.05], bt: [0.15, -0.2], ba: [0.1, 0.3], sc: 0.98, pup: 1, open: 0.2, tilt: 0.04, lean: -0.12, gx: -0.5, rim: 0.28, mA: 0.1, mB: 0.8 },
}
const ARR = ['lt', 'lb', 'sl', 'sm', 'br', 'bt', 'ba']
const SCAL = ['sc', 'pup', 'open', 'tilt', 'sq', 'lean', 'gx', 'gy', 'sweat', 'rim', 'mA', 'mB', 'mC', 'teeth', 'tongue']
function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = {}
  for (const k of ARR) out[k] = [0, 0]
  for (const k of SCAL) out[k] = 0
  let tot = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACE[k]
    if (!f || !v) continue
    tot += v
    for (const key of ARR) {
      out[key][0] += f[key][0] * v
      out[key][1] += f[key][1] * v
    }
    for (const key of SCAL) out[key] += (f[key] || 0) * v
  }
  if (!tot) return mixFace('neutral')
  for (const key of ARR) out[key] = out[key].map((x) => x / tot)
  for (const key of SCAL) out[key] /= tot
  return out
}

// ---------------------------------------------------------------- the printed face
// Two die-cut sticker eyes (cream, navy keyline; the lids printed in the body
// ink) and printed mustard brows that stop at the card's cut edge. A canvas per
// expression, shared by every caret and cached by a quantised key.
const _faces = new Map()
const q = (x, s) => Math.round(x / s)
function faceKey(e, sweat, ink, ghost) {
  return (
    e.map((v) => [q(v.lt, 0.04), q(v.lb, 0.04), q(v.sl, 0.05), q(v.sm, 0.05), q(v.px, 0.12), q(v.py, 0.12), q(v.pup, 0.05), q(v.sc, 0.03), q(v.br, 0.005), q(v.bt, 0.05), q(v.ba, 0.05)].join(',')).join('|') +
    `|${sweat > 0.5 ? 1 : 0}|${ink}|${ghost ? 1 : 0}`
  )
}
const FACE_ROT = EYE.tilt // the decal is turned this far down from the stroke's slope
function faceTex(e, sweat, ink, ghost) {
  const [lidTone] = ink.split('/')
  const key = faceKey(e, sweat, ink, ghost)
  let tex = _faces.get(key)
  if (tex) {
    _faces.delete(key)
    _faces.set(key, tex)
    return tex
  }
  const c = document.createElement('canvas')
  c.width = c.height = FACE_PX
  const g = c.getContext('2d')
  const PX = FACE_PX / FACE_M
  const mid = FACE_PX / 2
  // decal frame: rotated by DECAL_A from the glyph frame; the card's outer
  // edge in decal coords
  const n = rot(nU, DECAL_A)
  const cEdge = (hU - (EYE.at[0] - V[0]) * nU[0] - (EYE.at[1] - V[1]) * nU[1]) - 0.018
  const toC = (x, y) => [mid + x * PX, mid - y * PX]
  const clipCard = () => {
    // half-plane x*n0 + y*n1 <= cEdge, as a big polygon
    const t = [-n[1], n[0]]
    const o = [n[0] * cEdge, n[1] * cEdge]
    const a = add(o, t, 3)
    const b = add(o, t, -3)
    const b2 = add(b, n, -3)
    const a2 = add(a, n, -3)
    g.beginPath()
    for (const p of [a, b, b2, a2]) g.lineTo(...toC(p[0], p[1]))
    g.closePath()
    g.clip()
  }
  e.forEach((v, i) => {
    const side = i === 0 ? 1 : -1 // canvas x: the point is to the right
    const ix = -side // the inner corner's direction
    const cx = mid + side * EYE.dx * PX
    const cy = mid
    const rx = EYE.rx * PX * v.sc
    const ry = EYE.ry * PX * v.sc
    if (!ghost) {
      // sticker shadow on the card, then the keyline, then the cream disc
      g.fillStyle = 'rgba(0,0,0,0.16)'
      g.beginPath()
      g.ellipse(cx + 5, cy + 7, rx + 7, ry + 7, 0, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = ghost ? 'rgba(247,238,218,0.09)' : NAVY
    g.beginPath()
    g.ellipse(cx, cy, rx + 7, ry + 7, 0, 0, Math.PI * 2)
    g.fill()
    if (ghost) return
    g.save()
    g.beginPath()
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    g.clip()
    // lids are printed a shade off the card ink, so a lid reads as a lid
    g.fillStyle = lidTone
    g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2)
    // visible white: under the top lid, over the bottom lid
    const y0 = cy - ry + 2 * ry * v.lt
    const tn = Math.tan(v.sl)
    const yb = cy + ry - 2 * ry * v.lb
    const bulge = v.sm * ry
    const L = cx - rx - 4
    const R = cx + rx + 4
    const lidTop = (x) => y0 + (x - cx) * ix * tn
    const lidBot = (x) => {
      const u = (x - cx) / rx
      return yb - bulge * Math.max(0, 1 - u * u)
    }
    g.beginPath()
    g.moveTo(L, lidTop(L))
    g.lineTo(R, lidTop(R))
    for (let k = 0; k <= 16; k++) {
      const x = R - ((R - L) * k) / 16
      g.lineTo(x, lidBot(x))
    }
    g.closePath()
    g.save()
    g.clip()
    g.fillStyle = '#FFF8EA'
    g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2)
    const pr = rx * 0.5 * v.pup
    const ppx = cx + v.px * rx * 0.44
    const ppy = cy + v.py * ry * 0.4
    g.fillStyle = NAVY
    g.beginPath()
    g.arc(ppx, ppy, pr, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#FFF8EA'
    g.beginPath()
    g.arc(ppx + pr * 0.38, ppy - pr * 0.38, Math.max(3, pr * 0.28), 0, Math.PI * 2)
    g.fill()
    g.restore()
    // lash lines along both lids
    g.strokeStyle = NAVY
    g.lineWidth = 7
    g.lineCap = 'round'
    if (v.lt > 0.03) {
      g.beginPath()
      g.moveTo(L, lidTop(L))
      g.lineTo(R, lidTop(R))
      g.stroke()
    }
    if (v.lb > 0.03 || v.sm > 0.03) {
      g.beginPath()
      for (let k = 0; k <= 16; k++) {
        const x = L + ((R - L) * k) / 16
        g.lineTo(x, lidBot(x))
      }
      g.stroke()
    }
    g.restore()
  })
  if (!ghost) {
    // brows: printed mustard bars, stopping at the card's cut edge
    g.save()
    clipCard()
    e.forEach((v, i) => {
      const side = i === 0 ? 1 : -1
      const ix = -side
      const cx = mid + side * EYE.dx * PX
      const ry = EYE.ry * PX * v.sc
      const by = mid - ry - 0.055 * PX - v.br * PX
      const bw = 0.088 * PX
      const ang = v.bt * ix
      const ca = Math.cos(ang)
      const sa = Math.sin(ang)
      const pt = (u, a) => [cx + u * bw * ca - a * sa, by + u * bw * sa + a * ca]
      const arch = -v.ba * 0.05 * PX
      const p0 = pt(-1, 0)
      const p1 = pt(0, arch * 2)
      const p2 = pt(1, 0)
      for (const [col, wd] of [[NAVY, 0.062], [MUSTARD, 0.04]]) {
        g.strokeStyle = col
        g.lineWidth = wd * PX
        g.lineCap = 'butt'
        g.beginPath()
        g.moveTo(...p0)
        g.quadraticCurveTo(...p1, ...p2)
        g.stroke()
      }
    })
    g.restore()
  }
  if (sweat > 0.5 && !ghost) {
    // a big bead of worry beside the outer eye: a cream sticker drop
    const x = mid - (EYE.dx + EYE.rx + 0.07) * PX
    const y = mid - 0.02 * PX
    const s = 0.085 * PX
    g.fillStyle = CREAM
    g.strokeStyle = NAVY
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(x, y - s * 1.3)
    g.quadraticCurveTo(x + s * 0.75, y + s * 0.1, x, y + s * 0.6)
    g.quadraticCurveTo(x - s * 0.75, y + s * 0.1, x, y - s * 1.3)
    g.fill()
    g.stroke()
  }
  tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  _faces.set(key, tex)
  if (_faces.size > 240) {
    const [k0, t0] = _faces.entries().next().value
    _faces.delete(k0)
    t0.dispose()
  }
  return tex
}
// the decal is turned from the glyph frame by this much (stroke slope minus the
// counter-rotation that levels the eyes)
const DECAL_A = AU - FACE_ROT

const bump = (x, c, w) => {
  const d = Math.abs(x - c) / w
  return d >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d)
}
const cyc = (k, c, w) => Math.max(bump(k, c, w), bump(k + 1, c, w), bump(k - 1, c, w))

// ---------------------------------------------------------------- the figure
const _v = new THREE.Vector3()
const _w = new THREE.Vector3()
const _m4 = new THREE.Matrix4()
const _x = new THREE.Vector3()
const _y = new THREE.Vector3()
const _z = new THREE.Vector3()
const I4 = new THREE.Matrix4()

export function make({ seed = 1 } = {}) {
  const g = G()
  const root = new THREE.Group()
  root.name = 'caret'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(g.blob, new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  noShadow(blob)
  rig.add(blob)

  // hop -> turn (yaw) -> lean (about x, on a foot edge) -> tilt (in-plane, on a
  // foot corner) -> squash -> the glyph (origin at the fold centre K)
  const hop = new THREE.Group()
  const yawG = new THREE.Group()
  const leanP = new THREE.Group()
  const leanC = new THREE.Group()
  const tiltP = new THREE.Group()
  const tiltC = new THREE.Group()
  const squash = new THREE.Group()
  rig.add(hop)
  hop.add(yawG)
  yawG.add(leanP)
  leanP.add(leanC)
  leanC.add(tiltP)
  tiltP.add(tiltC)
  tiltC.add(squash)
  const footL = JX + FOOT_I[0]
  const footR = JX + FOOT_O[0]

  // ---- the card: one skinned piece, two bones hinged at the fold centre
  const bLeg = new THREE.Bone()
  const bHead = new THREE.Bone()
  const body = new THREE.SkinnedMesh(g.body, BODY.plain)
  body.position.set(JX, HK, 0)
  body.castShadow = true
  body.frustumCulled = false
  body.add(bLeg, bHead)
  const skel = new THREE.Skeleton([bLeg, bHead], [new THREE.Matrix4(), new THREE.Matrix4()])
  body.bind(skel, I4)
  const bodyOl = new THREE.SkinnedMesh(g.bodyHull, olMat(0.017, CREAM))
  bodyOl.name = 'outline'
  bodyOl.frustumCulled = false
  body.add(bodyOl)
  bodyOl.bind(skel, I4)
  squash.add(body)
  // the point half-follows the fold
  const pointG = new THREE.Group()
  body.add(pointG)

  // ---- the mouth: a mustard lip fan in the crook, a dark throat in front
  const N = 18
  const fanGeo = (z) => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 2) * 3), 3))
    const idx = []
    for (let i = 0; i < N; i++) idx.push(0, i + 1, i + 2)
    geo.setIndex(idx)
    geo.userData.z = z
    return geo
  }
  const lipMat = flat(MUSTARD, { side: THREE.DoubleSide })
  const throatMat = flat('#2A1420', { side: THREE.DoubleSide })
  const mouth = noShadow(new THREE.Mesh(fanGeo(0), lipMat))
  const throatF = noShadow(new THREE.Mesh(fanGeo(0.006), throatMat))
  const throatB = noShadow(new THREE.Mesh(fanGeo(-0.006), throatMat))
  mouth.frustumCulled = throatF.frustumCulled = throatB.frustumCulled = false
  body.add(mouth, throatF, throatB)
  const teethMat = flat(CREAM, { side: THREE.DoubleSide })
  const teeth = []
  for (const [bone, geo] of [[bHead, g.teethU], [bLeg, g.teethL]]) {
    for (const z of [0.01, -0.01]) {
      const m = noShadow(new THREE.Mesh(geo, teethMat))
      m.position.z = z
      bone.add(m)
      teeth.push(m)
    }
  }
  const tongue = new THREE.Group()
  {
    const at = add(add(I, dL, 0.2), nL, -0.05)
    tongue.position.set(at[0], at[1], 0)
    tongue.rotation.z = Math.atan2(dL[1], dL[0]) + Math.PI
    for (const face of [1, -1]) {
      const m = noShadow(new THREE.Mesh(g.tongue, flat('#E8506E', { side: THREE.DoubleSide })))
      m.position.z = 0.012 * face
      tongue.add(m)
    }
  }
  bLeg.add(tongue)
  let fanKey = ''
  let mouthAnchor = [0, 0]
  const setFan = (apex, a0, a1, prof) => {
    const k = `${apex[0].toFixed(3)}|${apex[1].toFixed(3)}|${a0.toFixed(3)}|${a1.toFixed(3)}|${prof.map((x) => x.toFixed(3)).join(',')}`
    if (k === fanKey) return
    fanKey = k
    for (const [m, lip] of [[mouth, 0], [throatF, 0.05], [throatB, 0.05]]) {
      const p = m.geometry.attributes.position
      const z = m.geometry.userData.z
      p.setXYZ(0, apex[0], apex[1], z)
      for (let i = 0; i <= N; i++) {
        const a = a0 + ((a1 - a0) * i) / N
        const r = Math.max(0.02, prof[i] - lip)
        p.setXYZ(i + 1, apex[0] + Math.cos(a) * r, apex[1] + Math.sin(a) * r, z)
      }
      p.needsUpdate = true
    }
    const am = (a0 + a1) / 2
    mouthAnchor = add(apex, [Math.cos(am), Math.sin(am)], prof[N >> 1] * 0.45)
  }

  // ---- the arrow's shaft (point pose)
  const shaftG = new THREE.Group()
  shaftG.rotation.z = Math.atan2(FD[1], FD[0])
  const shaft = mesh(g.shaft, BODY.plain[0], g.shaftHull, 0.015)
  shaftG.add(shaft)
  pointG.add(shaftG)

  // ---- the cursor on its sprue, ahead of the point: "> █"
  const curG = new THREE.Group()
  const curAt = add(P, FD, 0.22)
  curG.position.set(curAt[0], curAt[1], 0)
  pointG.add(curG)
  // the sprue: a thin runner from just inside the point to the cursor
  const sprueG = new THREE.Group()
  pointG.add(sprueG)
  sprueG.position.set(P[0], P[1], 0)
  sprueG.rotation.z = Math.atan2(FD[1], FD[0])
  const sprue = new THREE.Mesh(g.sprue, BODY.plain[1])
  sprue.position.x = -0.03
  sprue.scale.x = 0.22 + 0.03 - g.CW / 2
  sprueG.add(sprue)
  const curSolid = mesh(g.cur, flat(MUSTARD), g.curHull, 0.014, NAVY)
  const curFrame = mesh(g.frame, flat(MUSTARD), g.frameHull, 0.014, NAVY)
  curG.add(curSolid, curFrame)

  // ---- the printed face (front) and its show-through (back)
  const faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  const faceM = noShadow(new THREE.Mesh(g.face, faceMat))
  faceM.position.set(EYE.at[0], EYE.at[1], DEP / 2 + 0.002)
  faceM.rotation.z = -DECAL_A // near level: follows a quarter of the stroke's slope
  faceM.renderOrder = 2
  bHead.add(faceM)
  const ghostMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -2 })
  const ghost = noShadow(new THREE.Mesh(g.face, ghostMat))
  ghost.position.set(EYE.at[0], EYE.at[1], -DEP / 2 - 0.002)
  ghost.rotation.z = faceM.rotation.z
  bHead.add(ghost)

  // ---- her prompt, printed on the leg; the exec tag
  const labAt = add(V, dL, 0.78)
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTex('$'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  const label = noShadow(new THREE.Mesh(g.label, labelMat))
  label.position.set(labAt[0], labAt[1], DEP / 2 + 0.002)
  bLeg.add(label)
  const ghostLabMat = new THREE.MeshBasicMaterial({ map: labelTex('$', 'rgba(247,238,218,0.09)'), transparent: true, depthWrite: false, side: THREE.BackSide })
  const ghostLab = noShadow(new THREE.Mesh(g.label, ghostLabMat))
  ghostLab.position.set(labAt[0], labAt[1], -DEP / 2 - 0.002)
  bLeg.add(ghostLab)
  const tagG = new THREE.Group()
  const tagAt = add(V, dL, 0.98)
  tagG.position.set(tagAt[0], tagAt[1], 0)
  tagG.rotation.z = -0.1
  bLeg.add(tagG)
  const tagTextMat = new THREE.MeshBasicMaterial({ map: tagTex('ps'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  for (const face of [1, -1]) {
    const card = mesh(g.tag, flat(PAPER), g.tagHull, 0.014, NAVY)
    card.position.z = (DEP / 2 + 0.02) * face
    tagG.add(card)
    const txt = noShadow(new THREE.Mesh(g.tagText, tagTextMat))
    txt.position.z = (DEP / 2 + 0.037) * face
    txt.rotation.y = face > 0 ? 0 : Math.PI
    tagG.add(txt)
  }

  const crownMark = new THREE.Object3D()
  crownMark.position.set(TEo[0], TEo[1], 0)
  bHead.add(crownMark)
  const mouthMark = new THREE.Object3D()
  body.add(mouthMark)

  // ---- the receipt slip, hanging from her mouth
  const slipG = new THREE.Group()
  body.add(slipG)
  const slipMat = new THREE.MeshToonMaterial({ map: slipTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })
  for (const face of [1, -1]) {
    const s = new THREE.Mesh(g.slip, slipMat)
    s.position.z = (DEP / 2 + 0.05) * face // in front of the exec tag
    slipG.add(s)
  }

  // ---- .bash_history: fanfold paper from the mouth to a pile by her foot
  const pile = new THREE.Group()
  pile.position.set(footR + 0.35, 0, DEP / 2 + 0.3)
  yawG.add(pile)
  const panelMats = [flat('#E9DFC8'), flat('#E9DFC8'), toon(PAPER, { map: panelTex() }), flat('#E9DFC8'), flat('#E9DFC8'), flat('#E9DFC8')]
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(g.panel, panelMats)
    p.position.set((i % 2 ? 0.012 : -0.012), 0.011 + i * 0.024, 0)
    p.rotation.z = (i % 2 ? 1 : -1) * 0.03
    p.castShadow = true
    pile.add(p)
  }
  const reader = new THREE.Mesh(g.reader, new THREE.MeshToonMaterial({ map: readerTex(), side: THREE.DoubleSide }))
  reader.position.set(0.0, 0.15, -0.12)
  reader.rotation.x = -0.75
  pile.add(reader)
  const readerTop = new THREE.Object3D()
  readerTop.position.set(0, 0.28, 0)
  reader.add(readerTop)
  const strip = new THREE.Mesh(g.strip, new THREE.MeshToonMaterial({ map: stripTex(), side: THREE.DoubleSide }))
  strip.frustumCulled = false
  rig.add(strip)

  let isRoot = null
  let lab = null
  let execName = null
  const setLabel = () => {
    const txt = isRoot ? '#' : '$'
    if (txt !== lab) {
      lab = txt
      labelMat.map = labelTex(txt)
      labelMat.needsUpdate = true
      ghostLabMat.map = labelTex(txt, 'rgba(247,238,218,0.09)')
      ghostLabMat.needsUpdate = true
    }
    tagG.visible = !!execName
    label.visible = !execName
    if (execName) {
      tagTextMat.map = tagTex(execName)
      tagTextMat.needsUpdate = true
    }
  }
  setLabel()

  const fig = {
    id: 'caret',
    root,
    rig,
    crown: new THREE.Vector3(),
    parts: { body, bHead, bLeg },
    exec(name) {
      execName = name || null
      setLabel()
    },
    set(o) {
      const t = o.t ?? 0
      const ts = t + seed * 1.7
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      rig.scale.setScalar(o.scale ?? 1)

      const r = !!o.root
      if (r !== isRoot) {
        isRoot = r
        const m = r ? BODY.root : BODY.plain
        body.material = m
        shaft.material = m[0]
        sprue.material = m[1]
        setLabel()
      }

      // ---- intent
      const Pz = {}
      for (const k of PK) Pz[k] = 0
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      for (const [k, w] of Object.entries(pose)) {
        const p = POSE[k]
        if (!p || !w) continue
        const wig = { ...p }
        for (const j of PK) wig[j] = wig[j] || 0
        if (WIG[k]) WIG[k](ts, wig)
        for (const j of PK) Pz[j] += wig[j] * w
      }
      const F = mixFace(o.emote)
      for (const k of ['open', 'tilt', 'sq', 'lean', 'gx', 'gy']) Pz[k] += F[k]
      // breathing: the chevron flexes a hair
      Pz.open += (Math.sin(ts * 2.1) * 0.5 + 0.5) * 0.03
      Pz.tilt += Math.sin(ts * 0.7) * 0.015
      Pz.sq += Math.sin(ts * 2.1 + 1) * 0.01

      // walk: swing the point to lead, and hop
      const walking = o.walk != null
      let ww = THREE.MathUtils.clamp(pose.walk ?? (walking ? 1 : 0), 0, 1)
      if (walking && o.walk >= 0 && o.walk < 0.25) ww *= ease(o.walk / 0.25)
      Pz.turn += (Math.PI / 2) * ww
      let lift = Pz.lift
      if (walking) {
        const k = ((o.walk % 1) + 1) % 1
        const air = k > 0.2 && k < 0.84 ? Math.sin((Math.PI * (k - 0.2)) / 0.64) : 0
        lift += 0.3 * air
        // crouch to spring, stretch at take-off, flatten on landing
        Pz.sq += -0.3 * cyc(k, 0.08, 0.13) + 0.2 * cyc(k, 0.3, 0.14) - 0.32 * cyc(k, 0.92, 0.09)
        Pz.tilt += 0.2 * cyc(k, 0.32, 0.2) - 0.16 * cyc(k, 0.72, 0.16)
        Pz.open += 0.22 * air - 0.08 * cyc(k, 0.92, 0.1)
        // a quarter-turn wobble on landing flashes her face
        Pz.turn -= 0.45 * cyc(k, 0.97, 0.12) * ww
      }

      // look: the glyph turns part way, the eyes do the rest
      let lookYaw = 0
      let lookTilt = 0
      if (o.look) {
        root.updateMatrixWorld(true)
        body.getWorldPosition(_v)
        const d = o.look.clone().sub(_v)
        const fy = root.rotation.y
        const lx = Math.cos(fy) * d.x - Math.sin(fy) * d.z
        const lz = Math.sin(fy) * d.x + Math.cos(fy) * d.z
        lookYaw = THREE.MathUtils.clamp(Math.atan2(lx, lz), -1.2, 1.2) * 0.35
        lookTilt = THREE.MathUtils.clamp(Math.atan2(d.y, Math.hypot(lx, lz)), -0.6, 0.6) * 0.25
      }
      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
      const nb = THREE.MathUtils.clamp(Math.max(o.notebook ?? 0, Pz.tape), 0, 1)
      const sl = THREE.MathUtils.clamp(o.slip ?? 0, 0, 1)

      hop.position.y = lift
      yawG.rotation.y = -Pz.turn + lookYaw
      const lean = Pz.lean
      const lz = lean > 0 ? DEP / 2 : -DEP / 2
      leanP.position.set(0, 0, lz)
      leanC.position.set(0, 0, -lz)
      leanP.rotation.x = lean
      // the jaw opening rocks the whole glyph forward a little: the face stays put
      const tilt = Pz.tilt + lookTilt - 0.3 * Math.max(0, F.open + (o.talk || 0) * 0.2)
      const px = tilt > 0 ? footL : footR
      // a big tilt ('^') shuffles the foot under her so the head stays put
      const kx = px + (JX - px) * Math.cos(tilt) - HK * Math.sin(tilt)
      const slide = -(kx - JX) * smooth(0.45, 1.2, Math.abs(tilt))
      tiltP.position.set(px + slide, 0, 0)
      tiltC.position.set(-px, 0, 0)
      tiltP.rotation.z = tilt
      const sq = THREE.MathUtils.clamp(Pz.sq, -0.5, 0.4)
      squash.scale.set(1 - sq * 0.35, 1 + sq, 1 - sq * 0.35)

      // ---- the fold: mood + voice. It never clamps shut except with arms crossed.
      const lo = -0.16 - 0.36 * THREE.MathUtils.clamp(Pz.arms, 0, 1)
      const open = THREE.MathUtils.clamp(Pz.open + talk * 0.2 + nb * 0.06 + sl * 0.05, lo, 0.85)
      bHead.rotation.z = -open
      pointG.rotation.z = -open / 2
      // the mouth: rim profile per mood, talk opens it rounder
      const rim = Math.max(0.13, F.rim + talk * 0.24 + Math.max(0, open) * 0.12)
      const mA = F.mA + talk * 0.25
      const prof = []
      for (let i = 0; i <= N; i++) {
        const u = i / N
        prof.push(rim * (1 + mA * Math.sin(Math.PI * u) + F.mB * (u - 0.5) + F.mC * Math.sin(6 * Math.PI * u)))
      }
      const apex = rot(I, -open / 2)
      setFan(apex, Math.PI - AU - open + 0.04, Math.PI + AL - 0.04, prof)
      mouthMark.position.set(mouthAnchor[0], mouthAnchor[1], 0)
      const tg = THREE.MathUtils.clamp(Math.max(F.tongue, (open - 0.15) / 0.3), 0, 1)
      tongue.visible = tg > 0.02
      tongue.scale.setScalar(Math.max(0.001, ease(tg)) * THREE.MathUtils.clamp(rim / 0.4, 0.5, 1.1))
      const te = F.teeth > 0.4 && talk < 0.5
      for (const m of teeth) {
        m.visible = te
        m.scale.setScalar(THREE.MathUtils.clamp((rim - 0.04) / 0.3, 0.3, 1))
      }

      const ar = THREE.MathUtils.clamp(Pz.arrow, 0, 1)
      shaftG.visible = ar > 0.02
      shaftG.scale.set(ease(ar), 1, 1)

      // ---- props
      root.updateMatrixWorld(true)
      // receipt: hangs from the mouth, plumb, swinging on the hop
      slipG.visible = sl > 0.5
      if (slipG.visible) {
        slipG.position.set(mouthAnchor[0], mouthAnchor[1], 0)
        const swing = walking ? Math.sin(o.walk * Math.PI * 2) * 0.35 : Math.sin(ts * 1.7) * 0.06
        slipG.rotation.z = -tilt + swing
      }
      // fanfold history
      const showTape = nb > 0.02
      pile.visible = strip.visible = showTape
      let readAt = null
      if (showTape) {
        pile.scale.setScalar(Math.max(0.001, ease(nb)))
        mouthMark.getWorldPosition(_v)
        rig.worldToLocal(_v)
        readerTop.getWorldPosition(_w)
        readAt = _w.clone()
        rig.worldToLocal(_w)
        _y.subVectors(_v, _w)
        const len = Math.max(0.01, _y.length())
        _y.normalize()
        _z.set(Math.sin(yawG.rotation.y), 0, Math.cos(yawG.rotation.y))
        _x.crossVectors(_y, _z).normalize()
        _z.crossVectors(_x, _y)
        _m4.makeBasis(_x, _y, _z)
        strip.quaternion.setFromRotationMatrix(_m4)
        strip.position.copy(_v)
        strip.scale.set(1, len * ease(nb), 1)
      }

      // ---- face
      faceM.rotation.z = -DECAL_A - Math.sign(tilt) * Math.max(0, Math.abs(tilt) - 0.5) * 0.75
      const blink = blinkAt(t, seed)
      const ink = isRoot ? `#E2456E/${PINK}` : `#3A4C78/${NAVY}` // printed lids
      let gpx = THREE.MathUtils.clamp(Pz.gx, -1, 1)
      let gpy = THREE.MathUtils.clamp(-Pz.gy, -1, 1)
      const target = o.look || (nb > 0.5 ? readAt : null)
      if (target) {
        faceM.worldToLocal(_v.copy(target)).normalize()
        gpx = THREE.MathUtils.clamp(_v.x * 1.8, -1, 1)
        gpy = THREE.MathUtils.clamp(-_v.y * 1.8, -1, 1)
      }
      const e = [0, 1].map((i) => ({
        lt: Math.max(F.lt[i], blink),
        lb: Math.min(F.lb[i], 1 - Math.max(F.lt[i], blink)) * (1 - blink),
        sl: F.sl[i],
        sm: F.sm[i] * (1 - blink),
        px: gpx,
        py: gpy,
        pup: F.pup,
        sc: F.sc,
        br: F.br[i] + talk * 0.015,
        bt: F.bt[i],
        ba: F.ba[i],
      }))
      const key = faceKey(e, F.sweat, ink, false)
      if (key !== faceM.userData.key) {
        faceM.userData.key = key
        faceMat.map = faceTex(e, F.sweat, ink, false)
        faceMat.needsUpdate = true
      }
      if (!ghostMat.map) {
        const n = mixFace('neutral')
        const ge = [0, 1].map((i) => ({ lt: n.lt[i], lb: n.lb[i], sl: 0, sm: 0, px: 0, py: 0, pup: 1, sc: 1, br: 0, bt: n.bt[i], ba: n.ba[i] }))
        ghostMat.map = faceTex(ge, 0, `${NAVY}/${NAVY}`, true)
        ghostMat.needsUpdate = true
      }

      // ---- the cursor: solid, then a hollow frame; away while she talks
      const on = Math.floor((t + 0.25) * 2) % 2 === 0
      const showCur = !!o.cursor && talk < 0.05
      curG.visible = showCur
      curSolid.visible = on
      curFrame.visible = !on
      curG.rotation.z = open / 2 - tilt * 0.3

      // shadow follows the glyph's span and shrinks as she leaves the ground
      const cx = (footL + JX + P[0]) / 2
      const span = (JX + P[0] - footL) / 2
      const yw = yawG.rotation.y
      blob.position.set(cx * Math.cos(yw), 0.004, -cx * Math.sin(yw))
      blob.rotation.z = yw
      const k = 1 - lift * 1.2
      blob.scale.set((span + 0.1) * k, (DEP / 2 + 0.2) * k, 1)

      root.updateMatrixWorld(true)
      crownMark.getWorldPosition(fig.crown)
      fig.crown.y += 0.06
    },
  }
  fig.set({ t: 0 })
  return fig
}
