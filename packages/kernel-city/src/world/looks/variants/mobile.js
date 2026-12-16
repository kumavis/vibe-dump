// The Mobile: Dee as a kinetic sculpture hung from her parent process. A
// single navy thread comes down out of the sky (the PID tree above her) to a
// hook; from it hangs a balanced mobile of printed card shapes:
//   - a shoulder beam whose two arms end in her evidence (a printed
//     ~/.bash_history card) and a teal pointer (crossed cards, never edge-on).
//     The beam's roll is computed from moments, so every gesture tips it.
//   - an eye beam carrying two big disc eyes (inked lids, mustard cheeks,
//     mustard brow wedges) over a navy biomorphic face card: a terminal screen
//   - her mouth: an amber underscore cursor pinned to the face, which blinks
//     solid/hollow while she waits for input and opens into a D or an O to talk
//   - a chest beam with her "$" balanced against a tail of history tags
//   - a plumb line to a weighted bob that skims the floor: she only believes
//     what is true to the vertical.
// Emotions are stabilities: worried never settles, determined locks rigid,
// surprised swings wide, smug slowly twirls. She walks by gliding with a
// pendulum lag. Everything is a function of (o, t): no clocks, no state.
import * as THREE from 'three'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { toon, hash, blinkAt } from '../../rig.js'

export const meta = {
  id: 'mobile',
  name: 'The Mobile',
  pitch: 'A kinetic sculpture hung from her parent process: printed card shapes on wire beams that rebalance by real moments. Her face is a navy terminal card, her mouth an amber cursor; a plumb bob keeps her honest.',
  order: 26,
}

const NAVY = '#1F2A44'
const PINK = '#FF4F7B'
const TEAL = '#0E9C9A'
const MUSTARD = '#E7B03A'
const CREAM = '#F4ECD8'

// ---------------------------------------------------------------- shared resources
const _geo = new Map()
const cached = (key, fn) => {
  if (!_geo.has(key)) _geo.set(key, fn())
  return _geo.get(key)
}
const _basic = new Map()
const basic = (c) => {
  if (!_basic.has(c)) _basic.set(c, new THREE.MeshBasicMaterial({ color: c }))
  return _basic.get(c)
}
const card = (c) => toon(c)
const HIDDEN = new THREE.MeshBasicMaterial({ visible: false })

// Helvetiker Bold, just the glyphs we cut out of card
const FONT = new Font({
  resolution: 1000,
  boundingBox: { yMin: -333, xMin: -162, yMax: 1216, xMax: 1681 },
  underlineThickness: 50,
  glyphs: {
    $: { x_min: 0, x_max: 704, ha: 800, o: 'm 682 693 l 495 693 q 468 782 491 749 q 391 831 441 824 l 391 579 q 633 462 562 534 q 704 259 704 389 q 616 57 704 136 q 391 -22 528 -22 l 391 -156 l 308 -156 l 308 -22 q 76 69 152 -7 q 0 300 0 147 l 183 300 q 215 191 190 230 q 308 128 245 143 l 308 414 q 84 505 157 432 q 12 700 12 578 q 89 902 12 824 q 308 981 166 981 l 308 1069 l 391 1069 l 391 981 q 595 905 521 981 q 682 693 670 829 m 308 599 l 308 831 q 228 796 256 831 q 200 712 200 762 q 225 642 200 668 q 308 599 251 617 m 391 128 q 476 174 449 140 q 504 258 504 207 q 391 388 504 354 l 391 128 ' },
    '#': { x_min: 0, x_max: 1019, ha: 1117, o: 'm 1019 722 l 969 582 l 776 581 l 717 417 l 919 417 l 868 279 l 668 278 l 566 -6 l 413 -5 l 516 279 l 348 279 l 247 -6 l 94 -6 l 196 278 l 0 279 l 49 417 l 245 417 l 304 581 l 98 582 l 150 722 l 354 721 l 455 1006 l 606 1006 l 507 721 l 673 722 l 776 1006 l 927 1006 l 826 721 l 1019 722 m 627 581 l 454 581 l 394 417 l 567 417 l 627 581 ' },
  },
})

function extrude(shapes, { depth = 0.014, bevel = 0.006, curve = 18 } = {}) {
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel * 0.5, bevelSize: bevel, bevelSegments: 1, curveSegments: curve })
  g.translate(0, 0, -depth / 2)
  return g
}
// a cut card: printed face colour, paper edge (cream, or inked navy)
function sheet(geo, color, edge = CREAM) {
  const m = new THREE.Mesh(geo, [card(color), basic(edge)])
  m.castShadow = true
  return m
}
const circle = (r, x = 0, y = 0) => {
  const s = new THREE.Shape()
  s.absarc(x, y, r, 0, Math.PI * 2, false)
  return s
}
function rrect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
// a glyph cut from card that reads the right way round from both sides:
// side walls in paper, a printed face on the front and a re-printed face on
// the back (turned, so it is not mirrored)
function glyphParts(ch, h) {
  return cached(`glyph${ch}${h}`, () => {
    const shapes = FONT.generateShapes(ch, h)
    const core = new THREE.ExtrudeGeometry(shapes, { depth: 0.024, bevelEnabled: false, curveSegments: 10 })
    core.computeBoundingBox()
    const b = core.boundingBox
    const cx = -(b.min.x + b.max.x) / 2
    const cy = -(b.min.y + b.max.y) / 2
    core.translate(cx, cy, -0.012)
    const face = new THREE.ShapeGeometry(shapes, 10)
    face.translate(cx, cy, 0)
    return { core, face }
  })
}
function glyphMesh(ch, h, color, edge) {
  const { core, face } = glyphParts(ch, h)
  const g = new THREE.Group()
  const c = new THREE.Mesh(core, [HIDDEN, basic(edge)])
  c.castShadow = true
  const f = new THREE.Mesh(face, card(color))
  f.position.z = 0.0122
  const bk = new THREE.Mesh(face, card(color))
  bk.rotation.y = Math.PI
  bk.position.z = -0.0122
  g.add(c, f, bk)
  return g
}

const wireGeo = (key, pts, r = 0.009) =>
  cached(`wire${key}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, r, 6, false))
function wire(key, pts, r) {
  const m = new THREE.Mesh(wireGeo(key, pts, r), basic(NAVY))
  m.castShadow = true
  return m
}
// a unit thread from the group origin straight down; scale.y = length
function thread(len, r = 0.0045) {
  const g = cached(`thread${r}`, () => new THREE.CylinderGeometry(r, r, 1, 5).translate(0, -0.5, 0))
  const m = new THREE.Mesh(g, basic(NAVY))
  m.scale.y = len
  return m
}
const bead = (r, c = MUSTARD) => new THREE.Mesh(cached(`bead${r}`, () => new THREE.SphereGeometry(r, 12, 8)), card(c))

// lid: the part of a unit disc beyond a curved edge. a = 0 nothing .. 1 the
// whole disc; tau tilts it; bulge pushes the edge's middle in toward the
// eye's centre (0 = straight chord, 1.6 = a cheek that leaves a ^ smile eye).
function lidGeo(a, tau, bulge) {
  const aq = Math.round(THREE.MathUtils.clamp(a, 0, 1) * 20) / 20
  const tq = Math.round(tau * 20) / 20
  const bq = Math.round(bulge * 10) / 10
  return cached(`lid${aq}|${tq}|${bq}`, () => {
    if (aq <= 0) return null
    const c = 1 - 2 * aq
    const al = Math.acos(THREE.MathUtils.clamp(c, -1, 1))
    const phi = Math.PI / 2 - tq
    const s = new THREE.Shape()
    s.absarc(0, 0, 1, phi - al, phi + al, false)
    const half = Math.sqrt(Math.max(0, 1 - c * c))
    const b = Math.min(bq * half * 0.5, c + 0.95)
    const cyl = c - 2 * b
    const p0 = new THREE.Vector2(Math.cos(phi - al), Math.sin(phi - al))
    s.quadraticCurveTo(Math.cos(phi) * cyl, Math.sin(phi) * cyl, p0.x, p0.y)
    return new THREE.ShapeGeometry(s, 28)
  })
}

// the mouth: an underscore bar bent by `curve` (+ smiles), opened by `open`
// (a D for a smile, an oval for talk), `ring` for the round O, `hollow` for
// the cursor's off-beat.
function mouthGeos(curve, open, w, ring, hollow) {
  const cq = Math.round(curve * 10) / 10
  const oq = Math.round(open * 10) / 10
  const wq = Math.round(w * 20) / 20
  const rq = ring ? 1 : 0
  const hq = hollow && oq < 0.15 && !rq ? 1 : 0
  return cached(`mouth${cq}|${oq}|${wq}|${rq}|${hq}`, () => {
    const hw = 0.115 * wq
    let outer
    let hole = null
    if (rq) {
      const rx = 0.062 * wq
      const ry = 0.07 + oq * 0.05
      outer = new THREE.Shape()
      outer.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false)
      hole = new THREE.Path()
      hole.absellipse(0, 0, rx - 0.024, ry - 0.024, 0, Math.PI * 2, true)
    } else {
      const N = 24
      const th = 0.05
      const cy = cq * 0.05
      const top = []
      const bot = []
      for (let i = 0; i <= N; i++) {
        const u = i / N
        const x = (u * 2 - 1) * hw
        const k = x / hw
        const s = Math.sqrt(Math.max(0, 1 - k * k))
        const yc = cy * (k * k - 0.4)
        const sq = Math.pow(s, 0.25) // a squarish bar end, like a text cursor
        const dropTop = oq * 0.035 * s
        const dropBot = oq * (0.085 + Math.max(0, cq) * 0.045) * s
        top.push([x, yc + (th / 2) * sq + dropTop])
        bot.push([x, yc - (th / 2) * sq - dropBot])
      }
      outer = new THREE.Shape()
      outer.moveTo(...top[0])
      for (const p of top.slice(1)) outer.lineTo(...p)
      for (const p of bot.slice().reverse().slice(1)) outer.lineTo(...p)
      outer.closePath()
      if (oq >= 0.15 || hq) {
        // the lips stay card; the inside is cut away and backed with colour
        const lip = hq ? 0.013 : 0.02
        const ptsH = []
        for (let i = 2; i <= N - 2; i++) ptsH.push([top[i][0] * (hq ? 0.9 : 0.86), top[i][1] - lip])
        for (let i = N - 2; i >= 2; i--) ptsH.push([bot[i][0] * (hq ? 0.9 : 0.86), bot[i][1] + lip])
        const mid = ptsH.length / 2
        for (let i = 0; i < mid; i++) {
          const j = ptsH.length - 1 - i
          if (ptsH[i][1] < ptsH[j][1] + 0.004) ptsH[i][1] = ptsH[j][1] = (ptsH[i][1] + ptsH[j][1]) / 2
        }
        hole = new THREE.Path()
        hole.moveTo(...ptsH[ptsH.length - 1])
        for (let i = ptsH.length - 2; i >= 0; i--) hole.lineTo(...ptsH[i])
        hole.closePath()
      }
    }
    if (hole) outer.holes.push(hole)
    const lips = extrude(outer, { depth: 0.012, bevel: 0.004, curve: 24 })
    const inside = hole && !hq ? new THREE.ShapeGeometry(new THREE.Shape(hole.getPoints(24)), 24) : null
    return { lips, inside }
  })
}

// ---------------------------------------------------------------- printed textures
const _tex = new Map()
function canvasTex(key, w, h, draw) {
  if (_tex.has(key)) return _tex.get(key)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  _tex.set(key, t)
  return t
}
const MONO = 'ui-monospace, Menlo, Consolas, monospace'
const historyTex = () =>
  canvasTex('hist', 256, 372, (g, w, h) => {
    g.fillStyle = CREAM
    g.fillRect(0, 0, w, h)
    g.fillStyle = NAVY
    g.fillRect(0, 0, w, 74)
    g.fillStyle = CREAM
    g.font = `800 25px ${MONO}`
    g.textBaseline = 'middle'
    g.fillText('~/.bash_history', 14, 40)
    g.fillStyle = NAVY
    g.font = `800 34px ${MONO}`
    const L = ['$ ps aux', '$ ls -la', '$ cat log', '$ who']
    L.forEach((s, i) => g.fillText(s, 16, 120 + i * 62))
    g.fillStyle = PINK
    g.fillRect(16, 120 + 3 * 62 + 22, 22, 6)
    g.strokeStyle = NAVY
    g.lineWidth = 8
    g.strokeRect(4, 4, w - 8, h - 8)
  })
const slipTex = () =>
  canvasTex('slip', 256, 360, (g, w, h) => {
    g.fillStyle = CREAM
    g.fillRect(0, 0, w, h)
    g.fillStyle = NAVY
    g.textBaseline = 'middle'
    g.font = `800 30px ${MONO}`
    g.fillText('$ ps', 14, 34)
    g.font = `800 24px ${MONO}`
    const L = [' PID CMD', '   1 init', '2048 bash', '4711 ps']
    L.forEach((s, i) => g.fillText(s, 14, 92 + i * 52))
    g.fillStyle = PINK
    g.fillRect(14, 92 + 2 * 52 + 20, 128, 5)
    // tear-off teeth at the bottom
    g.fillStyle = NAVY
    for (let x = 0; x < w; x += 24) g.fillRect(x + 6, h - 26, 12, 4)
    g.strokeStyle = NAVY
    g.lineWidth = 6
    g.strokeRect(3, 3, w - 6, h - 6)
  })
const lanternTex = (name) =>
  canvasTex(`lan${name}`, 256, 200, (g, w, h) => {
    g.fillStyle = CREAM
    g.fillRect(0, 0, w, h)
    g.strokeStyle = NAVY
    g.lineWidth = 14
    g.strokeRect(7, 7, w - 14, h - 14)
    g.fillStyle = NAVY
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = 120
    g.font = `900 ${size}px ${MONO}`
    while (g.measureText(name).width > w - 40 && size > 20) {
      size -= 6
      g.font = `900 ${size}px ${MONO}`
    }
    g.fillText(name, w / 2, h / 2 + 4)
  })
const tagTex = (i) =>
  canvasTex(`tag${i}`, 64, 96, (g, w, h) => {
    g.fillStyle = CREAM
    g.fillRect(0, 0, w, h)
    g.fillStyle = NAVY
    for (let k = 0; k < 3; k++) g.fillRect(10, 30 + k * 18, 18 + ((i * 13 + k * 29) % 28), 7)
    g.lineWidth = 5
    g.strokeStyle = NAVY
    g.strokeRect(2.5, 2.5, w - 5, h - 5)
  })
let _fadeTex
function fadeTex() {
  if (_fadeTex) return _fadeTex
  const c = document.createElement('canvas')
  c.width = 2
  c.height = 64
  const g = c.getContext('2d')
  const gr = g.createLinearGradient(0, 0, 0, 64)
  gr.addColorStop(0, '#000')
  gr.addColorStop(0.55, '#fff')
  gr.addColorStop(1, '#fff')
  g.fillStyle = gr
  g.fillRect(0, 0, 2, 64)
  _fadeTex = new THREE.CanvasTexture(c)
  return _fadeTex
}

// ---------------------------------------------------------------- acting
// Emotions are stabilities as much as faces.
// eye/pup: sizes; lidT/lidTL: top lids (right/left) and lidTau slant (+ =
// inner end down), lb: lid bulge; cheek/cb: the mustard cheek pushing up; b:
// brow [raise m, slant + = inner down]; curve/open/mw/ring/mx/mrot: mouth;
// eroll: the eye beam tilts; sway: how much the whole sculpture drifts;
// trem: a fast nervous shiver; twirl: slow turning on the thread; bounce;
// py: gaze up; lift: reel up the thread; aL/aR: arm tilt; pitch: face nods.
const FACES = {
  neutral: { eye: 1, pup: 1, lidT: 0.2, lidTL: 0.2, lidTau: 0, lb: 0.25, cheek: 0, cb: 0, bL: [0, 0], bR: [0, 0], curve: 0.1, open: 0, mw: 1, ring: 0, mx: 0, mrot: 0, eroll: 0, sway: 1, trem: 0, twirl: 0, bounce: 0, py: 0, lift: 0, aL: 0.1, aR: 0.1, pitch: 0 },
  happy: { eye: 1.06, pup: 1.05, lidT: 0, lidTL: 0, lidTau: 0, lb: 0, cheek: 0.36, cb: 1.05, bL: [0.04, -0.3], bR: [0.04, -0.3], curve: 1, open: 0.4, mw: 1.2, ring: 0, mx: 0, mrot: 0, eroll: 0, sway: 1.3, trem: 0, twirl: 0, bounce: 1, py: 0.1, lift: 0.04, aL: 0.55, aR: 0.55, pitch: -0.05 },
  skeptical: { eye: 1, pup: 0.9, lidT: 0.06, lidTL: 0.46, lidTau: 0.15, lb: 0.1, cheek: 0.1, cb: 0.4, bL: [-0.025, 0.5], bR: [0.06, -0.35], curve: -0.25, open: 0, mw: 0.75, ring: 0, mx: 0.035, mrot: -0.2, eroll: 0.16, sway: 0.5, trem: 0, twirl: 0, bounce: 0, py: 0, lift: 0, aL: 0.45, aR: -0.3, pitch: 0 },
  surprised: { eye: 1.25, pup: 0.55, lidT: 0, lidTL: 0, lidTau: 0, lb: 0, cheek: 0, cb: 0, bL: [0.07, -0.12], bR: [0.07, -0.12], curve: 0, open: 0.35, mw: 1, ring: 1, mx: 0, mrot: 0, eroll: 0, sway: 2.6, trem: 0, twirl: 0, bounce: 0, py: 0.15, lift: 0.12, aL: 1.0, aR: 1.0, pitch: -0.1 },
  worried: { eye: 1.06, pup: 0.8, lidT: 0.3, lidTL: 0.3, lidTau: -0.45, lb: 0.1, cheek: 0, cb: 0, bL: [0.035, -0.7], bR: [0.035, -0.7], curve: -0.8, open: 0.1, mw: 0.85, ring: 0, mx: 0, mrot: 0, eroll: 0, sway: 1.7, trem: 1, twirl: 0, bounce: 0, py: 0.45, lift: -0.06, aL: -0.5, aR: -0.5, pitch: 0.05 },
  determined: { eye: 0.98, pup: 1.1, lidT: 0.42, lidTL: 0.42, lidTau: 0.45, lb: 0, cheek: 0.1, cb: 0.2, bL: [-0.03, 0.75], bR: [-0.03, 0.75], curve: -0.3, open: 0, mw: 0.75, ring: 0, mx: 0, mrot: 0, eroll: 0, sway: 0.1, trem: 0, twirl: 0, bounce: 0, py: 0, lift: 0.02, aL: -0.15, aR: -0.15, pitch: 0.07 },
  smug: { eye: 1, pup: 1, lidT: 0.38, lidTL: 0.52, lidTau: 0.12, lb: 0.3, cheek: 0.16, cb: 0.6, bL: [0.05, -0.35], bR: [-0.01, 0.3], curve: 0.8, open: 0, mw: 0.95, ring: 0, mx: -0.035, mrot: 0.2, eroll: -0.1, sway: 0.6, trem: 0, twirl: 1, bounce: 0, py: 0, lift: 0.02, aL: 0.35, aR: -0.05, pitch: 0 },
}
// Poses are intents, as deltas over idle. aLz/aRz: arm tilt (+ up), aLy/aRy:
// arm swing (+ forward), lift, pitch/yaw/roll (the face), px/py (gaze), hx/hz
// (the whole hang leans: + forward / + toward her left), twist (the hang turns
// on its thread), card (evidence raised to read), drop (hand threads let out),
// chest (puff), still (damps the drift), flick (tags ripple), bob, wave, knock,
// shrug (a double bob), tuck (hands drawn in to the face).
const POSES = {
  idle: {},
  point: { aRz: 0.0, aRy: 0.85, aLz: -0.3, pitch: 0.12, hx: 0.06, hz: 0.1, px: -0.55, py: -0.05, still: 0.5, twist: 0.2 },
  think: { aLz: 1.05, aLy: 0.85, aRz: -0.35, roll: 0.12, pitch: -0.1, px: 0.6, py: 0.8, lift: 0.03, still: 0.4 },
  shrug: { aLz: 0.95, aRz: 0.95, aLy: 0.15, aRy: 0.15, lift: 0.05, shrug: 1, roll: 0.07, py: 0.25, flat: 1, faceY: -0.035 },
  hips: { aLz: -1.15, aRz: -1.15, aLy: -0.9, aRy: -0.9, lift: 0.06, hx: -0.06, pitch: -0.06, chest: 0.25, still: 0.3, drop: -0.04 },
  notebook: { card: 1, aRz: -0.3, pitch: 0.18, py: -0.85, px: 0.25, hx: 0.04, still: 0.5 },
  type: { aLz: -0.55, aRz: -0.55, aLy: 1.25, aRy: 1.25, pitch: 0.18, py: -0.75, hx: 0.05, bob: 1, flick: 1, still: 0.3 },
  wave: { aLz: 1.35, aLy: 0.15, roll: -0.06, wave: 1 },
  knock: { aRy: 1.3, aRz: 0.22, pitch: 0.06, knock: 1, hx: 0.04 },
  arms: { aLz: -0.55, aRz: -0.55, aLy: -1.5, aRy: -1.5, tuck: 1, twist: -0.3, roll: 0.08, pitch: -0.08, still: 0.9, lift: 0.02 },
  lookup: { pitch: -0.45, py: 1, lift: 0.06, aLz: 0.3, aRz: 0.3, hx: -0.04 },
  crouch: { lift: -0.4, pitch: 0.22, py: -0.4, aLz: -0.4, aRz: -0.4, hx: 0.03 },
}
const POSE_KEYS = ['aLz', 'aLy', 'aRz', 'aRy', 'lift', 'pitch', 'yaw', 'roll', 'px', 'py', 'hx', 'hz', 'twist', 'card', 'drop', 'chest', 'still', 'flick', 'bob', 'wave', 'knock', 'shrug', 'tuck', 'flat', 'faceY']
const FACE_NUM = ['eye', 'pup', 'lidT', 'lidTL', 'lidTau', 'lb', 'cheek', 'cb', 'curve', 'open', 'mw', 'ring', 'mx', 'mrot', 'eroll', 'sway', 'trem', 'twirl', 'bounce', 'py', 'lift', 'aL', 'aR', 'pitch']

function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = { bL: [0, 0], bR: [0, 0] }
  for (const k of FACE_NUM) out[k] = 0
  let tot = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACES[k]
    if (!f || !v) continue
    tot += v
    for (const n of FACE_NUM) out[n] += f[n] * v
    for (const s of ['bL', 'bR']) for (const i of [0, 1]) out[s][i] += f[s][i] * v
  }
  if (!tot) return mixFace('neutral')
  for (const n of FACE_NUM) out[n] /= tot
  for (const s of ['bL', 'bR']) for (const i of [0, 1]) out[s][i] /= tot
  return out
}
function mixPose(pose) {
  const P = {}
  for (const k of POSE_KEYS) P[k] = 0
  const w = typeof pose === 'string' ? { [pose]: 1 } : pose || {}
  for (const [k, v] of Object.entries(w)) {
    const p = POSES[k]
    if (!p || !v) continue
    for (const n of POSE_KEYS) P[n] += (p[n] || 0) * v
  }
  return P
}

// ---------------------------------------------------------------- layout (m)
const HY = 1.93 // the hook, where her parent's thread ties on
const SH_Y = -0.05 // shoulder beam under the hook
const SH_X = 0.235 // arm hinges
const ARM = 0.3
const FACE_Y = -0.11 // eye beam
const EYE_X = 0.158
const EYE_TOP = -0.085 // eye threads end here
const EYE_R = 0.12
const KID_Y = -0.335 // face card centre: its top rises behind the eyes
const MOUTH_Y = -0.135 // on the face card
const W_CARD = 1.0
const W_ARROW = 0.7
const TAU0 = (W_CARD - W_ARROW) * (SH_X + ARM * Math.cos(0.1))
const _v = new THREE.Vector3()
const _v2 = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _q2 = new THREE.Quaternion()
const _qs = new THREE.Quaternion()
const _qt = new THREE.Quaternion()
const _e = new THREE.Euler()
const _up = new THREE.Vector3(0, 1, 0)
const _x = new THREE.Vector3(1, 0, 0)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const PAPER = typeof location !== 'undefined' && /[?&]paperbg/.test(location.search)

export function make({ seed = 1 } = {}) {
  const root = new THREE.Group()
  root.name = 'mobile'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(cached('blob', () => new THREE.CircleGeometry(0.3, 24)), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.24, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  blob.name = 'outline' // keeps it out of the lab's shadow casters
  rig.add(blob)

  // ---- the hook and the parent's thread, fading up into the PID tree
  const hook = new THREE.Group()
  hook.position.y = HY
  rig.add(hook)
  const up = new THREE.Mesh(
    cached('upThread', () => new THREE.CylinderGeometry(0.0045, 0.0045, 2.8, 5).translate(0, 1.4, 0)),
    cached('upMat', () => new THREE.MeshBasicMaterial({ color: NAVY, transparent: true, alphaMap: fadeTex(), depthWrite: false })),
  )
  up.name = 'outline'
  hook.add(up)
  const knot = bead(0.02)
  hook.add(knot)

  const hang = new THREE.Group() // the whole mobile swings and turns about the hook
  hook.add(hang)

  // ---- shoulder beam + arms
  const shoulder = new THREE.Group()
  shoulder.position.y = SH_Y
  hang.add(shoulder)
  hang.add(Object.assign(thread(-SH_Y), {}))
  shoulder.add(wire('shoulder', [[-SH_X - 0.015, -0.02, 0], [-0.12, 0.012, 0], [0, 0.02, 0], [0.12, 0.012, 0], [SH_X + 0.015, -0.02, 0]], 0.0085))
  shoulder.add(bead(0.017))

  // the arrow: crossed teal cards, so it never goes edge-on
  const arrowShape = new THREE.Shape()
  arrowShape.moveTo(0.0, 0.085)
  arrowShape.lineTo(0.21, 0.0)
  arrowShape.lineTo(0.0, -0.085)
  arrowShape.lineTo(0.05, 0.0)
  arrowShape.closePath()
  const arrowGeo = cached('arrow', () => extrude(arrowShape, { depth: 0.012, bevel: 0.006 }))

  const arms = {}
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const a = new THREE.Group()
    a.position.set(SH_X * side, -0.018, 0)
    a.rotation.order = 'YZX'
    shoulder.add(a)
    a.add(bead(0.015))
    a.add(wire(`arm${side}`, [[0, 0, 0], [0.11 * side, 0.03, 0], [0.22 * side, 0.025, 0], [ARM * side, 0, 0]], 0.008))
    const end = new THREE.Group()
    end.position.set(ARM * side, 0, 0)
    a.add(end)
    const hand = new THREE.Group() // hangs plumb from the arm end
    end.add(hand)
    const ht = thread(0.06)
    hand.add(ht)
    arms[k] = { a, end, hand, ht, side }
  }
  // left hand: the evidence card, printed both sides
  const evid = new THREE.Group()
  {
    const paper = sheet(cached('histCard', () => extrude(rrect(0.22, 0.32, 0.014), { depth: 0.006, bevel: 0.003 })), CREAM, NAVY)
    const pg = cached('histPlane', () => new THREE.PlaneGeometry(0.212, 0.308))
    const mat = new THREE.MeshBasicMaterial({ map: historyTex() })
    const f = new THREE.Mesh(pg, mat)
    f.position.z = 0.0062
    const b = new THREE.Mesh(pg, mat)
    b.rotation.y = Math.PI
    b.position.z = -0.0062
    const pin = bead(0.013)
    pin.position.y = 0.16
    evid.add(paper, f, b, pin)
  }
  arms.l.hand.add(evid)
  // right hand: the pointer, fixed along the wire
  const arrow = new THREE.Group()
  {
    const A = sheet(arrowGeo, TEAL)
    const B = sheet(arrowGeo, TEAL)
    B.rotation.x = Math.PI / 2
    arrow.add(A, B)
    arrow.scale.set(-1.25, 1.25, 1.25)
    arrow.position.x = 0.0
  }
  arms.r.end.add(arrow)
  arms.r.hand.position.x = -0.11 // the slip ties on under the arrow's middle
  arms.r.ht.visible = false
  // the printed slip the forked copy brings home
  const slip = new THREE.Group()
  {
    const paper = sheet(cached('slipCard', () => extrude(rrect(0.2, 0.28, 0.008), { depth: 0.004, bevel: 0.002 })), CREAM, NAVY)
    const pg = cached('slipPlane', () => new THREE.PlaneGeometry(0.194, 0.272))
    const mat = new THREE.MeshBasicMaterial({ map: slipTex() })
    const f = new THREE.Mesh(pg, mat)
    f.position.z = 0.0042
    const b = new THREE.Mesh(pg, mat)
    b.rotation.y = Math.PI
    b.position.z = -0.0042
    paper.position.y = f.position.y = b.position.y = -0.05 - 0.14
    slip.add(thread(0.05), paper, f, b)
  }
  arms.r.hand.add(slip)

  // ---- the face: eye beam, eyes, brows, face card, mouth
  const face = new THREE.Group()
  face.position.y = FACE_Y
  face.rotation.order = 'YXZ'
  hang.add(face)
  {
    const t = thread(-FACE_Y + SH_Y)
    t.position.y = SH_Y
    hang.add(t)
  }
  face.add(wire('eyebeam', [[-0.21, -0.03, 0], [-0.1, 0.004, 0], [0, 0.012, 0], [0.1, 0.004, 0], [0.21, -0.03, 0]], 0.0075))
  face.add(bead(0.014))

  const eyes = {}
  const brows = {}
  const discGeo = cached('eye', () => extrude(circle(EYE_R), { depth: 0.014, bevel: 0.008, curve: 36 }))
  const rimGeo = cached('eyerim', () => new THREE.CircleGeometry(EYE_R + 0.018, 40))
  const pupilGeo = cached('pupil', () => extrude(circle(0.052), { depth: 0.006, bevel: 0, curve: 24 }))
  const glintGeo = cached('glint', () => new THREE.CircleGeometry(0.015, 12))
  const browShape = new THREE.Shape()
  browShape.moveTo(-0.088, -0.022)
  browShape.quadraticCurveTo(-0.095, 0.012, -0.08, 0.026)
  browShape.quadraticCurveTo(0.0, 0.03, 0.09, 0.004)
  browShape.lineTo(0.088, -0.006)
  browShape.quadraticCurveTo(0.0, 0.0, -0.088, -0.022)
  const browGeo = cached('brow', () => extrude(browShape, { depth: 0.012, bevel: 0.005 }))
  const LS = EYE_R + 0.004
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const h = new THREE.Group()
    h.position.set(EYE_X * side, -0.0, 0.01)
    face.add(h)
    const th = thread(-EYE_TOP)
    h.add(th)
    const g = new THREE.Group()
    h.add(g)
    const disc = sheet(discGeo, CREAM, NAVY)
    const backRim = new THREE.Mesh(rimGeo, basic(NAVY))
    backRim.position.z = -0.0123
    const pupil = new THREE.Mesh(pupilGeo, card(NAVY))
    pupil.position.z = 0.0115
    const glint = new THREE.Mesh(glintGeo, basic(CREAM))
    glint.position.set(0.016, 0.019, 0.0045)
    pupil.add(glint)
    const lidT = new THREE.Mesh(lidGeo(0.5, 0, 0), basic(NAVY))
    lidT.position.z = 0.0165
    lidT.scale.setScalar(LS)
    const cheekN = new THREE.Mesh(lidGeo(0.3, 0, 0), basic(MUSTARD))
    cheekN.position.z = 0.0166
    cheekN.scale.setScalar(LS)
    cheekN.rotation.z = Math.PI
    const cheekM = new THREE.Mesh(lidGeo(0.3, 0, 0), card(NAVY))
    cheekM.position.z = 0.0168
    cheekM.scale.setScalar(LS)
    cheekM.rotation.z = Math.PI
    g.add(disc, backRim, pupil, lidT, cheekN, cheekM)
    eyes[k] = { h, g, th, pupil, lidT, cheekN, cheekM, side }
    const bw = new THREE.Group()
    const brow = sheet(browGeo, MUSTARD, NAVY)
    brow.scale.x = side
    bw.add(brow)
    bw.position.z = 0.012
    h.add(bw)
    brows[k] = { w: bw, side }
  }

  // the face card: a navy terminal-screen pebble behind the eyes
  const kid = new THREE.Group()
  kid.position.set(0, KID_Y, -0.04)
  face.add(kid)
  const kidGeo = cached('kidney', () => {
    const s = new THREE.Shape()
    const N = 64
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2
      // a bean: broad, bottom-heavy, a soft dent in her lower left side
      const sy = Math.sin(th)
      const ang = (a) => Math.exp(-((Math.atan2(Math.sin(th - a), Math.cos(th - a)) / 0.36) ** 2))
      const r = 1 - 0.16 * ang(3.75) + 0.05 * ang(5.7) + 0.03 * ang(0.6)
      const x = 0.315 * Math.cos(th) * r * (1 + 0.05 * -sy)
      const y = 0.225 * sy * r * (sy > 0 ? 1.22 : 1.04)
      if (i === 0) s.moveTo(x, y)
      else s.lineTo(x, y)
    }
    return extrude(s, { depth: 0.02, bevel: 0.008 })
  })
  const kidM = [card(NAVY), basic(CREAM)]
  const kidP = [card(PINK), basic(CREAM)]
  const kidney = new THREE.Mesh(kidGeo, kidM)
  kidney.castShadow = true
  kid.add(kidney)

  // mouth: pinned to the face card by a mustard brad, hangs a hair below it
  const mouthHang = new THREE.Group()
  mouthHang.position.set(0, MOUTH_Y + 0.07, 0.026)
  kid.add(mouthHang)
  const brad = bead(0.011)
  mouthHang.add(brad)
  const mouth = new THREE.Group()
  mouth.position.y = -0.07
  mouthHang.add(mouth)
  const lips = new THREE.Mesh(mouthGeos(0, 0, 1, 0, 0).lips, [card(MUSTARD), basic(CREAM)])
  lips.castShadow = true
  const inside = new THREE.Mesh(mouthGeos(0, 0.5, 1, 0, 0).inside, basic(PINK))
  inside.position.z = -0.002
  mouth.add(lips, inside)

  // ---- chest beam, hung from the face card: the "$" and the history tail
  const chestHang = new THREE.Group()
  chestHang.position.set(0, -0.235, 0.0)
  kid.add(chestHang)
  chestHang.add(thread(0.06))
  const chest = new THREE.Group()
  chest.position.y = -0.06
  chestHang.add(chest)
  chest.add(wire('chest', [[-0.2, -0.014, 0], [-0.1, 0.006, 0], [0, 0.012, 0], [0.1, 0.006, 0], [0.2, -0.014, 0]], 0.0075))
  const chestKnot = bead(0.014)
  chest.add(chestKnot)
  const plumbTop = new THREE.Object3D() // where the plumb line ties on
  chest.add(plumbTop)

  const dollarHang = new THREE.Group()
  dollarHang.position.set(-0.19, -0.012, 0)
  chest.add(dollarHang)
  dollarHang.add(thread(0.035))
  const glyph = new THREE.Group()
  glyph.position.y = -0.035 - 0.19
  dollarHang.add(glyph)
  const dollar = glyphMesh('$', 0.34, NAVY, CREAM)
  const hash_ = glyphMesh('#', 0.27, PINK, CREAM)
  glyph.add(dollar, hash_)
  const lanterns = new Map()

  // history tail: a chain of little tags
  const tail = new THREE.Group()
  tail.position.set(0.19, -0.012, 0)
  chest.add(tail)
  const tags = []
  {
    let parent = tail
    const tg = cached('tagGeo', () => new THREE.BoxGeometry(0.07, 0.1, 0.005))
    for (let i = 0; i < 5; i++) {
      const link = new THREE.Group()
      link.position.y = i === 0 ? 0 : -0.13
      parent.add(link)
      link.add(thread(0.03, 0.0035))
      const m = new THREE.Mesh(tg, [basic(NAVY), basic(NAVY), basic(NAVY), basic(NAVY), new THREE.MeshBasicMaterial({ map: tagTex(i) }), new THREE.MeshBasicMaterial({ map: tagTex(i) })])
      m.position.y = -0.03 - 0.05
      m.castShadow = true
      link.add(m)
      tags.push({ link, m })
      parent = link
    }
  }

  // ---- plumb line and bob, in rig space so the bob always skims the floor
  const line = new THREE.Mesh(cached('plumbLine', () => new THREE.CylinderGeometry(0.004, 0.004, 1, 5).translate(0, 0.5, 0)), basic(NAVY))
  rig.add(line)
  const bob = new THREE.Group()
  rig.add(bob)
  {
    const pts = [[0.0, 0.0], [0.018, 0.02], [0.04, 0.06], [0.05, 0.1], [0.044, 0.125], [0.022, 0.14], [0.008, 0.148], [0, 0.15]].map(([x, y]) => new THREE.Vector2(x, y))
    const b = new THREE.Mesh(cached('bob', () => new THREE.LatheGeometry(pts, 16)), card(MUSTARD))
    b.castShadow = true
    const band = new THREE.Mesh(cached('bobBand', () => new THREE.CylinderGeometry(0.0505, 0.0505, 0.016, 16, 1, true)), basic(NAVY))
    band.position.y = 0.1
    bob.add(b, band)
  }

  let paperDone = false
  const fig = {
    id: 'mobile',
    root,
    rig,
    crown: new THREE.Vector3(),
    exec(name) {
      name = name || null
      if (name === fig._exec) return
      for (const l of lanterns.values()) l.visible = false
      if (name) {
        if (!lanterns.has(name)) {
          // a four-sided paper lantern, the program's name on every face
          const L = new THREE.Group()
          const box = new THREE.Mesh(cached('lanBox', () => new THREE.BoxGeometry(0.3, 0.23, 0.3)), basic(CREAM))
          box.castShadow = true
          L.add(box)
          const pg = cached('lanPlane', () => new THREE.PlaneGeometry(0.3, 0.23))
          const mat = new THREE.MeshBasicMaterial({ map: lanternTex(name) })
          for (let i = 0; i < 4; i++) {
            const p = new THREE.Mesh(pg, mat)
            p.rotation.y = (i * Math.PI) / 2
            p.position.set(Math.sin((i * Math.PI) / 2) * 0.1505, 0, Math.cos((i * Math.PI) / 2) * 0.1505)
            L.add(p)
          }
          const cap = new THREE.Mesh(cached('lanCap', () => new THREE.CylinderGeometry(0.05, 0.17, 0.05, 4, 1).rotateY(Math.PI / 4)), card(PINK))
          cap.position.y = 0.14
          L.add(cap)
          L.position.y = 0.05
          glyph.add(L)
          lanterns.set(name, L)
        }
        lanterns.get(name).visible = true
      }
      fig._exec = name
    },
    _exec: null,
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      const sc = o.scale ?? 1
      rig.scale.setScalar(sc)
      if (PAPER && !paperDone && root.parent) {
        paperDone = true
        let sc0 = root.parent
        while (sc0.parent) sc0 = sc0.parent
        sc0.background = new THREE.Color(CREAM)
        if (sc0.fog) sc0.fog.color.set(CREAM)
        sc0.traverse((m) => {
          if (m.isMesh && m.geometry?.type === 'CircleGeometry' && m.geometry.parameters.radius > 5) {
            m.material.map = null
            m.material.color.set('#E9DEC4')
          }
        })
      }
      const F = mixFace(o.emote)
      const P = mixPose(o.pose)
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      const sd = seed * 1.37
      const walking = o.walk != null
      const ph = walking ? o.walk * Math.PI * 2 : 0
      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
      const nb = THREE.MathUtils.clamp(Math.max(o.notebook ?? 0, pose.notebook ?? 0), 0, 1)
      const cardUp = Math.max(P.card, nb)
      const slipOn = THREE.MathUtils.clamp(o.slip ?? 0, 0, 1)
      // how much she drifts: emotions are stabilities
      const sway = Math.max(0.05, F.sway * (1 - Math.min(0.95, P.still)))
      const trem = F.trem

      // ---- arms (+ the hands' plumb), then the shoulder beam by moments
      const armZ = {}
      const armY = {}
      for (const side of [1, -1]) {
        let z = (side > 0 ? F.aL + P.aLz : F.aR + P.aRz) + Math.sin(t * 1.1 + side + sd) * 0.04 * sway
        let y = side > 0 ? P.aLy : P.aRy
        if (side > 0 && cardUp) {
          // the evidence swings up in front of her mouth to be read
          z = z * (1 - cardUp) + -0.45 * cardUp
          y = y * (1 - cardUp) + 2.2 * cardUp
        }
        if (walking) y += Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 0.28
        if (walking) z += Math.sin(ph * 2 + side) * 0.05
        if (side > 0 && P.wave) z += Math.sin(t * 9) * 0.35 * P.wave
        if (side < 0 && P.knock) y += Math.max(0, Math.sin(t * 11)) * 0.3 * P.knock
        if (P.bob) z += Math.sin(t * (side > 0 ? 21 : 17) + side) * 0.08 * P.bob
        if (P.shrug) z += Math.abs(Math.sin(t * Math.PI * 3)) * 0.12 * P.shrug
        z += trem * Math.sin(t * 27 + side * 2) * 0.035
        armZ[side] = z
        armY[side] = y
      }
      const wArrow = W_ARROW + 0.45 * slipOn
      const xEnd = (s) => s * (SH_X + ARM * Math.cos(armZ[s]) * Math.cos(armY[s]))
      const tau = W_CARD * xEnd(1) + wArrow * xEnd(-1)
      let shRoll = THREE.MathUtils.clamp(-0.85 * (tau - TAU0), -0.42, 0.42)
      shRoll += Math.sin(t * 0.71 + sd) * 0.025 * sway + trem * Math.sin(t * 19 + sd) * 0.02
      if (o.emoteT != null && F.ring > 0.3) {
        // a surprise kicks the beam into a long damped swing
        const u = Math.max(0, t - o.emoteT)
        shRoll += 0.3 * Math.exp(-u / 1.4) * Math.sin(u * 4.2)
      }
      shoulder.rotation.set(0, 0, shRoll)
      shoulder.updateMatrix()

      // ---- the hang: pendulum swing + turning on the thread
      const lift = F.lift + P.lift + F.bounce * Math.abs(Math.sin(t * 5.6 + sd)) * 0.03 + (P.shrug ? Math.abs(Math.sin(t * Math.PI * 3)) * 0.035 * P.shrug : 0) + Math.sin(t * 1.3 + sd) * 0.004 * sway
      hook.position.y = HY + lift + (walking ? Math.sin(ph * 2) * 0.01 : 0)
      let sx = P.hx + Math.sin(t * 0.61 + sd * 3) * 0.012 * sway
      let sz = P.hz + Math.sin(t * 0.83 + sd) * 0.02 * sway + Math.sin(t * 1.91 + sd * 2) * 0.008 * sway
      sz += trem * (Math.sin(t * 31 + sd) * 0.008 + Math.sin(t * 23.7) * 0.006)
      let twist = P.twist + F.twirl * Math.sin(t * 0.42 + sd) * 0.45 + Math.sin(t * 0.37 + sd) * 0.05 * sway
      if (walking) {
        sx += 0.1 + Math.sin(ph * 2 - 0.9) * 0.03
        sz += Math.sin(ph - 0.6) * 0.045
      }
      // look: she turns on her thread toward it; walking with nothing to look
      // at she turns back toward the audience's side (+Z)
      let gx = P.px
      let gy = P.py + F.py
      let pitch = P.pitch + F.pitch
      const k = Math.floor(t / 2.3 + hash(seed))
      gx += (hash(k * 1.7 + seed) - 0.5) * 0.3 * Math.min(1, sway)
      gy += (hash(k * 2.9 + seed * 3) - 0.5) * 0.2 * Math.min(1, sway)
      root.updateWorldMatrix(true, false)
      rig.updateWorldMatrix(false, false)
      if (o.look) {
        _v.copy(o.look)
        rig.worldToLocal(_v)
        _v.y -= HY + FACE_Y - 0.25
        const wy = THREE.MathUtils.clamp(Math.atan2(_v.x, _v.z), -1.5, 1.5)
        const wp = THREE.MathUtils.clamp(Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.8, 0.8)
        const lw = o.lookWeight ?? 1
        const tw = THREE.MathUtils.clamp(wy * 0.85, -0.85, 0.85)
        twist += tw * lw
        pitch -= wp * 0.35 * lw
        gx = gx * (1 - lw) + THREE.MathUtils.clamp((wy - tw) / 0.5, -1, 1) * lw
        gy = gy * (1 - lw) + (wp / 0.6) * lw
      } else if (walking) {
        const wf = wrap(root.rotation.y)
        twist += -THREE.MathUtils.clamp(wf, -0.9, 0.9)
      }
      _qs.setFromEuler(_e.set(sx, 0, sz))
      _qt.setFromAxisAngle(_up, twist)
      hang.quaternion.copy(_qs).multiply(_qt)

      // hands hang plumb: undo the hang's swing, the beam and the arm
      for (const side of [1, -1]) {
        const A = arms[side > 0 ? 'l' : 'r']
        A.a.rotation.set(0, -side * armY[side], side * armZ[side])
        A.a.updateMatrix()
        _q.copy(_qs).multiply(_qt).multiply(shoulder.quaternion).multiply(A.a.quaternion).invert()
        _q.multiply(_qt) // keep the hang's turn so cards face where she faces
        const spin = side > 0 ? Math.sin(t * 0.9 + sd) * 0.32 * Math.min(1.2, sway) * (1 - cardUp) : Math.sin(t * 1.1 + sd * 2) * 0.4 * sway
        _e.set(Math.sin(t * 1.4 + side) * 0.04 * sway, spin, 0)
        A.hand.quaternion.copy(_q).multiply(_q2.setFromEuler(_e))
      }
      // the evidence card: let out on its thread and tilted up when consulted
      {
        const drop = 0.07 + P.drop + cardUp * 0.2
        arms.l.ht.scale.y = drop
        evid.position.y = -drop - 0.16
        evid.rotation.set(cardUp * 0.42, cardUp * -0.35, 0)
      }
      slip.visible = slipOn > 0.5

      // ---- the face
      const blink = blinkAt(t, seed)
      const eyeS = F.eye
      face.position.y = FACE_Y + P.faceY - talk * 0.006
      face.rotation.set(
        pitch + talk * 0.06 * (0.6 + 0.4 * Math.sin(t * 9.3)) + Math.sin(t * 0.9 + sd) * 0.015 * sway + (walking ? 0.04 : 0),
        P.yaw + Math.sin(t * 0.33 + sd) * 0.04 * sway,
        F.eroll + P.roll + Math.sin(t * 0.77 + sd * 2) * 0.03 * sway + trem * Math.sin(t * 29 + sd) * 0.02 + (walking ? Math.sin(ph - 0.6) * 0.05 : 0),
      )
      for (const s of ['l', 'r']) {
        const E = eyes[s]
        const side = E.side
        E.g.scale.setScalar(eyeS)
        const thl = -EYE_TOP
        const ey = -thl - (EYE_R + 0.018) * eyeS - talk * 0.01 * (0.5 + 0.5 * Math.sin(t * 9.3 + side))
        E.g.position.y = ey
        E.th.scale.y = thl
        E.h.rotation.set(Math.sin(t * 1.3 + side) * 0.03 * sway, Math.sin(t * 0.7 + side * 1.7 + sd) * 0.1 * Math.min(1.5, sway), Math.sin(t * 1.05 + side) * 0.025 * sway + trem * Math.sin(t * 33 + side) * 0.03)
        const lt = Math.max(side > 0 ? F.lidTL : F.lidT, blink)
        const ltau = -F.lidTau * side * (1 - blink)
        const gT = lidGeo(lt, ltau, F.lb * (1 - blink))
        E.lidT.visible = !!gT
        if (gT) E.lidT.geometry = gT
        const ch = F.cheek * (1 - blink)
        const gN = lidGeo(ch, 0, F.cb)
        const gM = lidGeo(ch - 0.035, 0, F.cb)
        E.cheekN.visible = !!gN
        E.cheekM.visible = !!gM
        if (gN) E.cheekN.geometry = gN
        if (gM) E.cheekM.geometry = gM
        const pr = 0.052 * F.pup
        // a full cheek squeezes the eye to a ^ crescent: the pupil hides
        const squint = THREE.MathUtils.smoothstep(F.cheek * F.cb, 0.45, 0.7)
        E.pupil.scale.set(F.pup * (1 - squint), F.pup * (1 - squint), 1)
        E.pupil.visible = squint < 0.98
        const room = EYE_R - pr - 0.012
        const dx = THREE.MathUtils.clamp(gx, -1, 1) * room
        let dy = THREE.MathUtils.clamp(gy, -1, 1) * room
        const lidLine = EYE_R * (1 - 2 * Math.min(0.85, side > 0 ? F.lidTL : F.lidT))
        dy = Math.min(dy, lidLine - pr * 0.5)
        if (F.cheek > 0.05) {
          const c = 1 - 2 * F.cheek
          const hump = -EYE_R * (c - Math.min(F.cb * Math.sqrt(Math.max(0, 1 - c * c)) * 0.5, c + 0.95))
          dy = Math.max(dy, Math.min(hump - pr * 0.1, lidLine - pr * 0.5))
        }
        E.pupil.position.set(dx, dy, 0.0115)
        // brows: mustard wedges riding the eye threads, pressing on the lids
        const [raise, slant] = side > 0 ? F.bL : F.bR
        const B = brows[s]
        B.w.position.y = EYE_TOP + 0.012 + raise * 1.1 - blink * 0.012 - (1 - eyeS) * 0.04 + (eyeS - 1) * 0.02
        B.w.rotation.z = side * slant * 0.85
      }

      // ---- the face card and its mouth: the cursor
      const isRoot = !!o.root
      kidney.material = isRoot ? kidP : kidM
      inside.material = isRoot ? basic(NAVY) : basic(PINK)
      kid.rotation.set(Math.sin(t * 0.8 + sd) * 0.012 * sway, Math.sin(t * 0.47 + sd * 2) * 0.05 * sway, Math.sin(t * 0.66 + sd) * 0.012 * sway + trem * 0.01 * Math.sin(t * 25))
      const waiting = !!o.cursor && talk < 0.05
      const on = Math.floor((t + 0.25) * 2) % 2 === 0
      const hollow = waiting && !on
      const open = Math.max(F.open, talk * 0.95)
      const ring = F.ring > 0.5
      let curve = F.curve + (talk > 0.1 ? -F.curve * 0.3 : 0)
      if (P.flat) curve = curve * (1 - P.flat) - 0.1 * P.flat
      const mg = mouthGeos(curve, ring ? Math.max(F.open, talk) : open * (1 - (P.flat || 0) * 0.7), F.mw + talk * 0.08, ring, hollow)
      lips.geometry = mg.lips
      inside.visible = !!mg.inside
      if (mg.inside) inside.geometry = mg.inside
      mouth.position.x = F.mx
      mouth.rotation.z = F.mrot + (P.flat ? Math.sin(t * 7) * 0.08 * P.flat : 0)
      mouthHang.rotation.set(0, 0, Math.sin(t * 1.2 + sd) * 0.03 * sway + talk * 0.06 * Math.sin(t * 7) - face.rotation.z * 0.4)

      // ---- chest beam: the "$" balanced against the history tail
      const wG = fig._exec ? 1.4 : 1
      const flick = P.flick
      const tauC = wG * -0.19 + 1.0 * 0.19
      chest.rotation.z = THREE.MathUtils.clamp(-1.2 * tauC, -0.4, 0.4) + Math.sin(t * 0.63 + sd * 2) * 0.05 * sway + (walking ? Math.sin(ph * 2) * 0.07 : 0)
      chestHang.rotation.set(Math.sin(t * 0.9 + sd) * 0.03 * sway + (walking ? 0.08 : 0), Math.sin(t * 0.5 + sd) * 0.15 * sway, -kid.rotation.z - face.rotation.z * 0.7 + trem * Math.sin(t * 21) * 0.03)
      chest.scale.setScalar(1 + P.chest)
      dollar.visible = !isRoot && !fig._exec
      hash_.visible = isRoot && !fig._exec
      dollarHang.rotation.set(0, Math.sin(t * 0.8 + sd * 3) * 0.3 * sway, -chest.rotation.z)
      tail.rotation.set(Math.sin(t * 0.7 + sd) * 0.05 * sway + (walking ? 0.25 + Math.sin(ph * 2 - 1.5) * 0.12 : 0), 0, -chest.rotation.z + Math.sin(t * 0.9 + sd) * 0.06 * sway)
      for (let i = 0; i < tags.length; i++) {
        const T = tags[i]
        const rip = flick ? Math.sin(t * 12 * Math.PI * 0.5 - i * 1.1) * 0.6 * flick : 0
        if (i > 0) T.link.rotation.set(Math.sin(t * 1.3 + i) * 0.06 * sway + rip * 0.25, 0, Math.sin(t * 1.1 + i * 1.9 + sd) * 0.08 * sway)
        T.m.rotation.set(rip * 0.5, Math.sin(t * (0.9 + i * 0.23) + i * 2.1 + sd) * 0.9 * Math.min(1.2, sway), 0)
      }

      // ---- plumb line to the bob (rig space, so the bob skims the floor)
      plumbTop.updateWorldMatrix(true, false)
      plumbTop.getWorldPosition(_v)
      rig.worldToLocal(_v)
      const lag = walking ? 0.2 + Math.sin(ph * 2 - 1.2) * 0.05 : 0
      _v2.set(_v.x * 0.6 + Math.sin(t * 0.83 + sd) * 0.02 * sway, 0, _v.z * 0.6 - lag)
      bob.position.copy(_v2)
      bob.position.y = walking ? Math.max(0, Math.sin(ph * 2)) * 0.02 : 0
      bob.rotation.set(walking ? -0.25 : 0, 0, 0)
      _v2.y = bob.position.y + 0.145
      line.position.copy(_v2)
      _v.sub(_v2)
      line.scale.y = Math.max(0.01, _v.length())
      line.quaternion.setFromUnitVectors(_up, _v.normalize())
      blob.position.set(bob.position.x * 0.5, 0.004, bob.position.z * 0.5)

      // crown: just above the top of the sculpture
      const armTop = Math.max(0, ARM * Math.sin(armZ[1]) + 0.04, ARM * Math.sin(armZ[-1]) + 0.04)
      fig.crown.set(0, HY + lift + SH_Y + Math.max(-SH_Y, armTop) + 0.07, 0)
      rig.localToWorld(fig.crown)
    },
  }
  fig.set({ t: 0 })
  return fig
}
