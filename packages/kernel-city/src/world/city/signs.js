// Street signposts on the Heights that are file names (directory entries),
// each with its wire down the wall to its house (inode) in the Inode Yard.
// Signposts change only when a lift ticket comes back: the director drives
// set({ up, wire, text }) from the staging.
//
// The clockwork look (design/CLOCKWORK.md §1, §9): a green cast-iron finger
// post on an octagonal plinth, an acorn finial, a porcelain insulator for its
// wire, and an enamel name board in a black iron rim: cream letters on navy
// for /var/log, on green for the home directories, keyline and rivets. The
// name repaints live (gabby.log -> gabby.log.1), so each board has its own
// canvas (which also carries the iron/brass swatches: one draw call a post).
// The wire is gutta-percha with brass ferrules, from the insulator over the
// eaves, down the wall to the house's roof (all wires are one mesh; each
// wire's reveal and slack ride on a uniform).
//
// up: 1 standing, 0 gone. A post rises out of (or sinks back into) its socket
// in the pavement. A deleted name (SIGNS[name].struck: gabby.log.1) doesn't
// sink: its board is struck through in signal red, unhooks and falls, and
// once every name on that spot is down the post stands empty with the board
// lying at its foot (CLOCKWORK.md §9 'deleted file'). That wreck is a pure
// function of the spot's names' states this frame.
import * as THREE from 'three'
import { C, surfMat, clamp01, smooth } from './kit.js'
import { FONTS, cyl } from './tex.js'
import { cliffRoute } from './cliff.js'
import { LIFTS, Y } from './layout.js'
import { Parts, fitMat, paintSwatches, MR, SW, SW_V } from './signs.fit.js'

export const SIGNS = {
  'gabby.log': { text: 'gabby.log', dir: '/var/log/', house: 'gabby.hidden' },
  'gabby.log.1': { text: 'gabby.log.1', dir: '/var/log/', house: 'gabby.hidden', spot: 'gabby.log', struck: true },
  'gabby.log.fresh': { text: 'gabby.log', dir: '/var/log/', house: 'gabby.fresh' },
  'gabby.log.1.gz': { text: 'gabby.log.1.gz', dir: '/var/log/', house: 'gabby.gz' },
  'draft.txt': { text: 'draft.txt', dir: '/home/juno/', house: 'draft' },
  'nickname.txt': { text: 'nickname.txt', dir: '/home/juno/', house: 'draft' },
  'odette.house': { text: 'chapter12.txt', dir: '/home/odette/', house: 'odette' },
  syslog: { text: 'syslog', dir: '/var/log/', decor: 0 },
  'auth.log': { text: 'auth.log', dir: '/var/log/', decor: 5 },
  'kern.log': { text: 'kern.log', dir: '/var/log/', decor: 9 },
  'dpkg.log': { text: 'dpkg.log', dir: '/var/log/', decor: 13 },
}

// ------------------------------------------------------------------ the board
// Post-local metres: the post at x = 0, the board hinged at (HX, HY) and
// running +x to its point; the front faces +z (the street side).
const HX = 0.1
const HY = 2.67
const BW = 1.95 // board length, point included (stops short of the next post: spots are 2.2 m apart)
const BH = 0.86
const BODY = 1.6 // where the point starts
// the board stands a little proud of the post's street face, so its point
// passes in front of the next post along (the spots are 2.2 m apart)
const BZ = 0.135
// canvas: front board, back board, swatches (bottom quarter)
const CV = 1024
const RH = 368
const RW = Math.round((RH * BW) / BH) // the board's width on the canvas (square pixels)
const FRONT_Y = 0
const BACK_Y = 384
const vOf = (y) => 1 - y / CV

const ENAMEL = {
  '/var/log/': { bg: C.enamelNavy, fg: C.cream },
  default: { bg: C.enamelGreen, fg: C.cream },
}

// the finger outline in board-local metres (x 0..BW, y -BH/2..BH/2), inset d
function fingerShape(d = 0) {
  const s = new THREE.Shape()
  const h = BH / 2 - d
  const r = 0.07
  const x0 = d
  const x1 = BODY - d * 0.4
  const tip = BW - d * 2.3
  s.moveTo(x0 + r, -h)
  s.lineTo(x1, -h)
  s.lineTo(tip, 0)
  s.lineTo(x1, h)
  s.lineTo(x0 + r, h)
  s.quadraticCurveTo(x0, h, x0, h - r)
  s.lineTo(x0, -h + r)
  s.quadraticCurveTo(x0, -h, x0 + r, -h)
  return s
}

// canvas painter: the finger plate in a W x H region; flip = the point on the left
function fingerPath(W, H, d, flip) {
  const k = W / BW
  const h0 = d
  const h1 = H - d
  const x0 = d
  const x1 = BODY * k - d * 0.4
  const tip = W - d * 2.3
  const r = 0.07 * k
  const p = new Path2D()
  const X = (x) => (flip ? W - x : x)
  p.moveTo(X(x0 + r), h0)
  p.lineTo(X(x1), h0)
  p.lineTo(X(tip), H / 2)
  p.lineTo(X(x1), h1)
  p.lineTo(X(x0 + r), h1)
  p.quadraticCurveTo(X(x0), h1, X(x0), h1 - r)
  p.lineTo(X(x0), h0 + r)
  p.quadraticCurveTo(X(x0), h0, X(x0 + r), h0)
  p.closePath()
  return p
}

// Rockwell: a slab whose 1 has a flag and a foot (Gill's 1 reads as an l,
// and gabby.log.1 is the whole story)
const NAME_FONT = '700'
// strike: 0..1, how far the signal-red bar has run across the name (from the hinge end)
function paintBoard(g, oy, dir, text, flip, strike = 0) {
  const W = RW
  const H = RH
  const { bg, fg } = ENAMEL[dir] || ENAMEL.default
  g.save()
  g.translate(0, oy)
  g.fillStyle = '#121214'
  g.fillRect(0, 0, W, H)
  // the enamel
  const body = fingerPath(W, H, 7, flip)
  g.fillStyle = bg
  g.fill(body)
  const gl = g.createLinearGradient(0, 0, 0, H)
  gl.addColorStop(0, 'rgba(255,255,255,0.16)')
  gl.addColorStop(0.45, 'rgba(255,255,255,0.02)')
  gl.addColorStop(1, 'rgba(0,0,0,0.22)')
  g.fillStyle = gl
  g.fill(body)
  // the keyline
  g.strokeStyle = fg
  g.lineWidth = 7
  g.stroke(fingerPath(W, H, 26, flip))
  // wear: a few chips at the rim, deterministic
  g.fillStyle = '#17130f'
  for (let i = 0; i < 9; i++) {
    const a = Math.sin(i * 91.7 + text.length * 3.1) * 0.5 + 0.5
    const b = Math.sin(i * 17.3 + 4.2) * 0.5 + 0.5
    const x = 20 + a * (W * 0.8)
    const y = b > 0.5 ? 9 + b * 6 : H - 10 - b * 6
    g.beginPath()
    g.ellipse(x, y, 3 + b * 5, 2 + a * 3, a, 0, Math.PI * 2)
    g.fill()
  }
  // rivets: by the hinge and just inside the point
  const k = W / BW
  for (const x of [48, BODY * k + 34]) {
    const xx = flip ? W - x : x
    g.fillStyle = 'rgba(0,0,0,0.55)'
    g.beginPath()
    g.arc(xx, H / 2, 10, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(255,240,210,0.35)'
    g.beginPath()
    g.arc(xx - 3, H / 2 - 3, 3.5, 0, Math.PI * 2)
    g.fill()
  }
  // the words: the directory small, the name large (lower case kept)
  // (the name may run a hand's width into the point's root: it is still
  // full height there)
  const left = flip ? W - BODY * k - 8 : 76
  const right = flip ? W - 76 : BODY * k + 8
  g.fillStyle = fg
  g.textBaseline = 'alphabetic'
  g.textAlign = 'left'
  g.globalAlpha = 0.82
  g.font = `600 58px ${FONTS.gill}`
  g.fillText(dir, left + 6, 104)
  g.globalAlpha = 1
  let s = 172
  g.font = `${NAME_FONT} ${s}px ${FONTS.slab}`
  while (g.measureText(text).width > right - left - 12 && s > 40) {
    s -= 4
    g.font = `${NAME_FONT} ${s}px ${FONTS.slab}`
  }
  g.textAlign = 'center'
  const cx = (left + right) / 2
  const cy = H * 0.53 + s * 0.36
  g.fillText(text, cx, cy)
  // the strike: a signal-red enamel bar with a cream keyline, rising across
  // the name, run out from the hinge end
  if (strike > 0.001) {
    const len = g.measureText(text).width + 64
    const run = len * strike
    const bh = 32
    // centred on the name's x-height; it rises toward the point (on the back,
    // read from behind, the point is on the left)
    g.save()
    g.translate(cx, cy - s * 0.3)
    g.rotate(flip ? 0.12 : -0.12)
    const x0 = flip ? len / 2 - run : -len / 2
    g.beginPath()
    g.rect(x0, -bh / 2, run, bh)
    g.fillStyle = C.redEnamel
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = fg
    g.stroke()
    // a little gloss along its top edge
    g.fillStyle = 'rgba(255,220,200,0.22)'
    g.fillRect(x0 + 4, -bh / 2 + 5, Math.max(0, run - 8), 6)
    g.restore()
  }
  g.restore()
}

// board geometry (board-local, origin at the hinge): two enamel faces, the
// iron rim between them
function boardParts(P) {
  const front = new THREE.ShapeGeometry(fingerShape(0), 4)
  front.translate(0, 0, 0.03)
  const back = front.clone()
  back.translate(0, 0, -0.06)
  // back: facing -z (flip the winding and the normal), the canvas's back
  // region read mirrored so the words read left to right from behind
  {
    const idx = back.index.array
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
    const n = back.attributes.normal
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, -1)
  }
  for (const [g, y0, flip] of [[front, FRONT_Y, false], [back, BACK_Y, true]]) {
    const p = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / BW
      const v = (p.getY(i) + BH / 2) / BH
      uv.setXY(i, ((flip ? 1 - u : u) * RW) / CV, vOf(y0 + RH) + v * (RH / CV))
    }
    P.face(g)
  }
  const rim = new THREE.ExtrudeGeometry(fingerShape(-0.012), { depth: 0.05, bevelEnabled: false })
  rim.translate(0, 0, -0.025)
  P.add(rim, 'iron')
}

// the post (post-local, ground at y 0)
function postParts(P) {
  const m = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))
  P.add(cyl(0.2, 0.25, 0.12, 8), 'ironG', m(0, 0.06, 0, 0, Math.PI / 8))
  P.add(cyl(0.15, 0.185, 0.5, 8), 'ironG', m(0, 0.37, 0, 0, Math.PI / 8))
  P.add(cyl(0.2, 0.165, 0.07, 8), 'ironG', m(0, 0.655, 0, 0, Math.PI / 8))
  P.add(cyl(0.062, 0.078, 2.55, 12), 'ironG', m(0, 1.955, 0))
  for (const y of [1.32, 2.2, 3.1]) P.add(cyl(0.088, 0.092, 0.06, 12), 'ironG', m(0, y, 0))
  P.add(cyl(0.084, 0.084, 0.05, 12), 'brass', m(0, 0.98, 0))
  // the finial: a collar and an acorn, a brass tip
  P.add(cyl(0.06, 0.088, 0.08, 12), 'ironG', m(0, 3.27, 0))
  P.add(new THREE.SphereGeometry(0.072, 12, 8), 'ironG', m(0, 3.38, 0))
  P.add(new THREE.ConeGeometry(0.032, 0.13, 8), 'brass', m(0, 3.5, 0))
  // the wire's insulator on a stub arm, its top at the wire's start (0.1, 3.25)
  P.add(new THREE.BoxGeometry(0.1, 0.03, 0.03), 'ironG', m(0.07, 3.06, 0))
  P.add(cyl(0.028, 0.046, 0.12, 10), 'porc', m(0.1, 3.16, 0))
  P.add(cyl(0.016, 0.016, 0.03, 8), 'brass', m(0.1, 3.235, 0))
  // the board's straps round the post, and a scroll bracket under it
  for (const dy of [0.31, -0.31]) {
    P.add(new THREE.BoxGeometry(0.16, 0.05, 0.12), 'ironG', m(0.1, HY + dy, BZ * 0.55))
    P.add(cyl(0.088, 0.088, 0.07, 12), 'ironG', m(0, HY + dy, 0))
  }
  P.add(new THREE.TorusGeometry(0.17, 0.016, 5, 14, Math.PI * 0.8), 'ironG', m(0.27, HY - 0.43, BZ, 0, 0, Math.PI * 1.1))
  P.add(new THREE.TorusGeometry(0.08, 0.014, 5, 10, Math.PI * 1.4), 'ironG', m(0.44, HY - 0.51, BZ, 0, 0, Math.PI * 0.3))
}

// the struck board's fall: rest -> drooping on its lower strap -> lying at the
// post's foot on its long edge, leant back against the plinth, face to the street
const REST = { p: new THREE.Vector3(HX, HY, BZ), q: new THREE.Quaternion() }
const DROOP = { p: new THREE.Vector3(HX, HY - 0.3, BZ + 0.02), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0, -0.7)) }
// It fell the other way round: hinge end at the plinth, point toward the lift
// (-x), so its back face (painted to read from behind) faces the street, and
// stood up against the plinth rather than laid flat, so the struck name reads
// past the fence and the clock in the janitor's shots.
const LIE = { p: new THREE.Vector3(-0.22, 0.47, 0.3), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, Math.PI + 0.3, -0.05, 'YXZ')) }

const FILE_GAPS = LIFTS.filter((l) => l.group === 'file').map((l) => l.x + 2.7)

export function buildSigns(root, A, out) {
  const signs = new Map()
  const used = new Map()
  const spotOf = new Map() // name -> spot key
  const bySpot = new Map() // spot key -> [sign]
  const sockets = new Parts()
  const wireParts = []
  let wi = 0
  const WMAX = 16
  const uWm = { value: new Float32Array(WMAX) }
  const uWv = { value: new Float32Array(WMAX) }
  const wrecks = new Map() // spot key -> the empty post and its fallen board

  // one post geometry, one board geometry, shared by every sign
  const postP = new Parts()
  postParts(postP)
  const postGeo = postP.merge()
  const boardP = new Parts()
  boardParts(boardP)
  const boardGeo = boardP.merge()
  const restBoard = new THREE.Matrix4().compose(REST.p, REST.q, new THREE.Vector3(1, 1, 1))
  const signGeo = (() => {
    const g = boardGeo.clone().applyMatrix4(restBoard)
    const P = new Parts()
    P.list.push(postGeo.clone(), g)
    return P.merge()
  })()

  for (const [name, spec] of Object.entries(SIGNS)) {
    const spotKey = spec.spot || name
    const spot = out.signSpots[spotKey] || out.signSpots[name]
    if (!spot) continue
    spotOf.set(name, spotKey)
    const grp = new THREE.Group()
    grp.name = `sign:${name}`
    grp.position.copy(spot)
    root.add(grp)
    const inner = new THREE.Group()
    grp.add(inner)

    // the board's canvas (front, back, swatches)
    const cv = document.createElement('canvas')
    cv.width = CV
    cv.height = CV
    const g = cv.getContext('2d')
    g.fillStyle = '#121214'
    g.fillRect(0, 0, CV, CV)
    paintSwatches(g, CV, CV)
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const mat = fitMat({ map: tex, emissiveI: 0.1 })

    let board = null
    if (spec.struck) {
      const post = new THREE.Mesh(postGeo, mat)
      post.castShadow = true
      post.receiveShadow = true
      inner.add(post)
      board = new THREE.Mesh(boardGeo, mat)
      board.castShadow = true
      board.position.copy(REST.p)
      inner.add(board)
    } else {
      const mesh = new THREE.Mesh(signGeo, mat)
      mesh.castShadow = true
      mesh.receiveShadow = true
      inner.add(mesh)
    }

    // the socket in the pavement (one per spot)
    if (!bySpot.has(spotKey)) {
      bySpot.set(spotKey, [])
      const at = (y) => new THREE.Matrix4().makeTranslation(spot.x, spot.y + y, spot.z)
      sockets.add(cyl(0.3, 0.32, 0.04, 16), 'iron', at(0.02))
      sockets.add(new THREE.TorusGeometry(0.3, 0.022, 4, 24).rotateX(Math.PI / 2), 'brass', at(0.035))
    }

    // the wire: post top -> over the eaves -> down the wall -> the house (a taut and a slack shape)
    const target = spec.house ? out.houses.get(spec.house) : null
    const end = target ? target.roofTop.clone() : out.decorHouses[spec.decor]?.roofTop.clone()
    let myW = -1
    if (end && wi < WMAX) {
      let cx = FILE_GAPS.reduce((a, b) => (Math.abs(b - spot.x) < Math.abs(a - spot.x) ? b : a))
      const k = used.get(cx) || 0
      used.set(cx, k + 1)
      cx += (k - 1) * 0.32
      const a = spot.clone().add(new THREE.Vector3(0.1, 3.25, 0))
      const taut = cliffRoute(a, end, cx, { sag: 1 })
      const footI = taut.length - 3
      const slack = taut.slice(0, footI + 1)
      const mid = taut[footI]
      const lie = mid.clone().lerp(end, 0.7)
      lie.y = Y.upper + 0.08
      slack.push(new THREE.Vector3((mid.x + lie.x) / 2, Y.upper + 0.12, (mid.z + lie.z) / 2))
      slack.push(lie)
      myW = wi++
      wireParts.push(wireGeo(taut, slack, myW))
    }

    let drawn = null
    let struck = 0 // the strike painted (quantised), 0..1
    const st = { up: 1, wire: 1, text: spec.text }
    const s = {
      name,
      root: grp,
      house: spec.house || null,
      pos: spot.clone(),
      board: spot.clone().add(new THREE.Vector3(0.95, HY, 0)),
      state: st,
      set(o = {}) {
        if (o.up != null) st.up = clamp01(o.up)
        if (o.text != null) st.text = o.text
        if (o.wire != null) st.wire = clamp01(o.wire)
        else if (o.up != null) st.wire = st.up > 0.02 ? 1 : 0
        apply()
      },
    }
    function apply() {
      const up = st.up
      grp.visible = up > 0.002
      if (spec.struck) {
        // the deleted name: the post stays, the board is struck and falls
        const f = 1 - up
        struck = f > 0.001 ? Math.ceil(smooth(0, 0.18, f) * 32) / 32 : 0
        const a = smooth(0.08, 0.45, f)
        const b = smooth(0.45, 0.92, f)
        board.position.copy(REST.p).lerp(DROOP.p, a)
        board.quaternion.copy(REST.q).slerp(DROOP.q, a)
        if (b > 0) {
          board.position.lerp(LIE.p, b)
          board.position.y += Math.sin(Math.PI * b) * 0.25
          board.quaternion.slerp(LIE.q, b)
        }
      } else {
        // rising out of its socket (or sinking back): sink and tilt
        inner.position.y = -(1 - smooth(0, 1, up)) * 3.3
        inner.rotation.z = (1 - up) * 0.35
      }
      const key = `${st.text}|${struck}`
      if (drawn !== key) {
        g.fillStyle = '#121214'
        g.fillRect(0, 0, CV, BACK_Y + RH)
        paintBoard(g, FRONT_Y, spec.dir, st.text, false, struck)
        paintBoard(g, BACK_Y, spec.dir, st.text, true, struck)
        tex.needsUpdate = true
        drawn = key
      }
      if (myW >= 0) {
        uWv.value[myW] = st.wire > 0.002 ? 1 : 0
        uWm.value[myW] = 1 - smooth(0, 1, st.wire)
      }
      wreckCheck(spotKey)
    }
    s.reset = () => {
      st.up = 1
      st.wire = 1
      st.text = spec.text
      apply()
    }
    s.mat = mat
    signs.set(name, s)
    bySpot.get(spotKey).push(s)
    apply()
    A.set(`sign.${name}`, spot.clone().add(new THREE.Vector3(0, 0, 1.2)), Math.PI)
  }

  // ---- the wreck: on a spot whose names are all down, a deleted name's post
  // stands empty and its board lies struck through at its foot
  for (const [name, spec] of Object.entries(SIGNS)) {
    if (!spec.struck || !signs.has(name)) continue
    const s = signs.get(name)
    const w = new THREE.Group()
    w.name = `sign.wreck:${name}`
    w.position.copy(s.pos)
    const post = new THREE.Mesh(postGeo, s.mat)
    post.castShadow = true
    post.receiveShadow = true
    w.add(post)
    const b = new THREE.Mesh(boardGeo, s.mat)
    b.castShadow = true
    b.receiveShadow = true
    b.position.copy(LIE.p)
    b.quaternion.copy(LIE.q)
    // (the strike is on the shared canvas: the wreck shows only when this
    // name is down, i.e. struck all the way)
    w.add(b)
    root.add(w)
    wrecks.set(spotOf.get(name), w)
  }
  function wreckCheck(spotKey) {
    const w = wrecks.get(spotKey)
    if (!w) return
    w.visible = bySpot.get(spotKey).every((x) => x.state.up <= 0.002)
  }
  for (const k of wrecks.keys()) wreckCheck(k)

  // ---- the sockets (static, one mesh)
  const sg = sockets.merge()
  if (sg) {
    const m = new THREE.Mesh(sg, fitMat())
    m.name = 'sign.sockets'
    m.receiveShadow = true
    m.matrixAutoUpdate = false
    root.add(m)
  }

  // ---- the wires (one mesh; per wire: slack morph and visibility uniforms)
  if (wireParts.length) {
    const geo = mergeWire(wireParts)
    const wm = surfMat({ vertexColors: true, rough: 1, metal: 1, env: 0.9, emissive: '#ffffff', emissiveI: 1 })
    wm.metalnessMap = MR()
    wm.roughnessMap = MR()
    const prev = wm.onBeforeCompile
    wm.onBeforeCompile = (sh, r) => {
      prev(sh, r)
      sh.uniforms.uWm = uWm
      sh.uniforms.uWv = uWv
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec3 slack;\nattribute vec3 slackN;\nattribute float wid;\nattribute float wlit;\nvarying float vWLit;\nuniform float uWm[${WMAX}];\nuniform float uWv[${WMAX}];`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n int wI = int(wid + 0.5);\n objectNormal = normalize(mix(objectNormal, slackN, uWm[wI]));`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed = mix(transformed, slack, uWm[wI]) * uWv[wI];\n vWLit = wlit;`)
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vWLit;')
        // a faint sheen of its own so the line reads against dark brick and the
        // yard's setts at a distance (not up close, where it is just a cable)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance = diffuseColor.rgb * vWLit * smoothstep(6.0, 28.0, length(vViewPosition));')
    }
    const k0 = wm.customProgramCacheKey()
    wm.customProgramCacheKey = () => `${k0}|wire`
    const wire = new THREE.Mesh(geo, wm)
    wire.name = 'sign.wires'
    wire.frustumCulled = false
    root.add(wire)
  }
  return signs
}

// ------------------------------------------------------------------ wires
// A wire as a tube along the taut route, with its slack twin (same vertex
// count, matched by arc length) and brass ferrules at the fixings.
const SEG = 140
const RS = 5
// a fine line where it flies (insulator, over the eaves, to the lip), the
// heavier armoured run down the wall face from the coping
const WR_FLY = 0.018
const WR_WALL = 0.035
const WIRE_COL = '#5e4c3a'
const WIRE_LIT = 0.5
const BRASS_LIT = 0.12
function tube(curve, r = () => WR_WALL) {
  const fr = curve.computeFrenetFrames(SEG, false)
  const pos = []
  const nor = []
  const P = new THREE.Vector3()
  const N = new THREE.Vector3()
  const ring = []
  for (let i = 0; i <= SEG; i++) {
    curve.getPointAt(i / SEG, P)
    const row = []
    for (let j = 0; j < RS; j++) {
      const a = (j / RS) * Math.PI * 2
      N.copy(fr.normals[i]).multiplyScalar(-Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)).normalize()
      row.push([P.clone().addScaledVector(N, r(i / SEG)), N.clone()])
    }
    ring.push(row)
  }
  for (let i = 0; i < SEG; i++)
    for (let j = 0; j < RS; j++) {
      const j1 = (j + 1) % RS
      const q = [ring[i][j], ring[i + 1][j], ring[i + 1][j1], ring[i][j], ring[i + 1][j1], ring[i][j1]]
      for (const [p, n] of q) {
        pos.push(p.x, p.y, p.z)
        nor.push(n.x, n.y, n.z)
      }
    }
  return { pos, nor, frames: fr }
}
// a short brass sleeve at u along both curves (taut and slack frames)
function ferrule(cT, fT, cS, fS, u, len = 0.12, r = 0.05) {
  const g = cyl(r, r, len, 8).toNonIndexed()
  const out = []
  for (const [c, f] of [[cT, fT], [cS, fS]]) {
    const i = Math.min(SEG, Math.round(u * SEG))
    const p = c.getPointAt(u)
    const t = f.tangents[i]
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t)
    const m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1))
    const gg = g.clone().applyMatrix4(m)
    out.push({ pos: [...gg.attributes.position.array], nor: [...gg.attributes.normal.array] })
  }
  return out
}
// arc-length fraction of the curve point nearest pt
function uOn(curve, pt) {
  const L = curve.getLength()
  const lens = curve.getLengths(400)
  let best = 0
  let bd = 1e9
  for (let i = 0; i <= 400; i++) {
    const d = curve.getPoint(i / 400).distanceToSquared(pt)
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return lens[best] / L
}
// the cable's radius along a route: fine to the lip, thickening to the coping
// (cliffRoute records its lip and coping indexes; a slack shape shares them)
function radiusOf(curve, pts, route) {
  const uLip = uOn(curve, pts[route.lipI])
  const uCope = Math.max(uLip + 1e-3, uOn(curve, pts[route.copeI]))
  return (u) => WR_FLY + (WR_WALL - WR_FLY) * smooth(uLip, uCope, u)
}
// a rigid part (the stay): the same in the taut and the slack shapes
function rigid(geo, m, sw, col, lit) {
  const g = geo.toNonIndexed().applyMatrix4(m)
  const T = { pos: [...g.attributes.position.array], nor: [...g.attributes.normal.array] }
  return { T, S: T, sw, col, lit }
}
// the stay: a painted-iron rod from a clamp on the post's neck up to the
// wire's first fixing, a porcelain insulator and a brass ferrule on top, so
// the cable leaves a fitting instead of standing up on its own
function stayParts(a, top) {
  const parts = []
  const base = a.clone().add(new THREE.Vector3(-0.1, -0.12, 0)) // on the post, under the finial
  const tip = top.clone().add(new THREE.Vector3(0, -0.16, 0))
  const d = tip.clone().sub(base)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
  const mAt = (p, qq = q) => new THREE.Matrix4().compose(p, qq, new THREE.Vector3(1, 1, 1))
  const up = new THREE.Quaternion()
  parts.push(rigid(cyl(0.014, 0.017, d.length(), 8), mAt(base.clone().lerp(tip, 0.5)), 'ironG', C.ironGreen, 0.15))
  parts.push(rigid(cyl(0.032, 0.032, 0.05, 10), mAt(base), 'ironG', C.ironGreen, 0.15))
  parts.push(rigid(cyl(0.026, 0.04, 0.1, 10), mAt(tip.clone().add(new THREE.Vector3(0, 0.06, 0)), up), 'porc', '#E9E3D3', 0.25))
  parts.push(rigid(cyl(0.022, 0.022, 0.035, 8), mAt(tip.clone().add(new THREE.Vector3(0, 0.13, 0)), up), 'brass', C.brass, BRASS_LIT))
  return parts
}
function wireGeo(taut, slack, id) {
  const cT = new THREE.CatmullRomCurve3(taut, false, 'centripetal')
  const cS = new THREE.CatmullRomCurve3(slack, false, 'centripetal')
  const T = tube(cT, radiusOf(cT, taut, taut))
  // (slack: the same points as taut up to the wall's foot, so the same lip and coping)
  const S = tube(cS, radiusOf(cS, slack, taut))
  const parts = [{ T: { pos: T.pos, nor: T.nor }, S: { pos: S.pos, nor: S.nor }, sw: 'rubber', col: WIRE_COL, lit: WIRE_LIT }]
  // ferrules: at the insulator, at each fixing of the taut route (the eaves
  // hook, the coping, the wall's foot) and at the roof; slim where it flies
  const L = cT.getLength()
  const us = [0.06 / L, ...taut.slice(1, -1).map((p) => uOn(cT, p)), 1 - 0.1 / L]
  const uCope = uOn(cT, taut[taut.copeI])
  for (const u of us) {
    const thin = u < uCope - 1e-3
    const [a, b] = ferrule(cT, T.frames, cS, S.frames, Math.min(1, Math.max(0, u)), thin ? 0.08 : 0.12, thin ? 0.03 : 0.05)
    parts.push({ T: a, S: b, sw: 'brass', col: C.brass, lit: BRASS_LIT })
  }
  // a Heights post's wire climbs to its first fixing: give that a stay
  if (taut.heights) parts.push(...stayParts(taut[0], taut[1]))
  return { parts, id }
}
function mergeWire(list) {
  let n = 0
  for (const w of list) for (const p of w.parts) n += p.T.pos.length / 3
  const pos = new Float32Array(n * 3)
  const nor = new Float32Array(n * 3)
  const sp = new Float32Array(n * 3)
  const sn = new Float32Array(n * 3)
  const uv = new Float32Array(n * 2)
  const col = new Float32Array(n * 3)
  const wid = new Float32Array(n)
  const lit = new Float32Array(n)
  let o = 0
  const c = new THREE.Color()
  for (const w of list)
    for (const p of w.parts) {
      const k = p.T.pos.length / 3
      pos.set(p.T.pos, o * 3)
      nor.set(p.T.nor, o * 3)
      sp.set(p.S.pos, o * 3)
      sn.set(p.S.nor, o * 3)
      c.set(p.col)
      for (let i = 0; i < k; i++) {
        uv[(o + i) * 2] = SW[p.sw][0]
        uv[(o + i) * 2 + 1] = SW_V
        col[(o + i) * 3] = c.r
        col[(o + i) * 3 + 1] = c.g
        col[(o + i) * 3 + 2] = c.b
        wid[o + i] = w.id
        lit[o + i] = p.lit
      }
      o += k
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  g.setAttribute('slack', new THREE.BufferAttribute(sp, 3))
  g.setAttribute('slackN', new THREE.BufferAttribute(sn, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.setAttribute('wid', new THREE.BufferAttribute(wid, 1))
  g.setAttribute('wlit', new THREE.BufferAttribute(lit, 1))
  return g
}
