// Shared pieces for the rest of the 3D ASCII cast (Odette, Rota, Sudo and the
// extras): the standard bone list of a makeFigure rig, a typed head with the
// emoticon window sized off the toon's own head sphere, and limbs (sleeves,
// hands or gloves, trousers, shoes) the way dee.js dresses hers.
//
//   stdBones(fig)                        the 11 rig joints (rig, torso, head, arms, hands, legs)
//   typeHead(K, { r, squash, lines, ... })   a head shell printed with `lines`
//                                        (TXT) + makeFace; returns { HEAD, az, k, front }
//   limbs(K, { C, q, legTop, ... })      sleeves, hands, trousers, shoes on both sides
//   findChild(node, test)                a toon group by a predicate (props, caps)
//   hatCards(K, bone, { crown, brim, ... }) a cap / hat on a bone (CROWN type, a band)
import * as THREE from 'three'
import { FAM, F, G, TXT, BLOCK, arcPts, rAt, revolve, surfaceOf, makeFace } from './kit.js'

export const stdBones = (fig) => {
  const { torso, head, arms, hands, legs } = fig.parts
  return [['rig', fig.rig], ['torso', torso], ['head', head], ['upL', arms.l.tw], ['foreL', arms.l.e], ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r], ['legL', legs.l], ['legR', legs.r]]
}
export const findChild = (node, test) => node.children.find((c) => c.isGroup && test(c))

// Dee's head slab (dee.js HEAD, for a 0.38 sphere squashed [1, 0.93, 0.95]),
// rescaled to another toon head
const DEE_HEAD = [[0.0, 0.3], [0.12, 0.297], [0.2, 0.282], [0.262, 0.245], [0.305, 0.18], [0.33, 0.09], [0.338, 0.0], [0.33, -0.1], [0.305, -0.19], [0.255, -0.26], [0.17, -0.3], [0.08, -0.315]]

export function typeHead(K, { r = 0.34, squash = [1, 0.93, 0.95], lines, seed = 0, col = '#fff1d2', q = 1, ex = 3.2, face = {}, faceCol = {}, frame = 'round', dots = false }) {
  const kx = (r * squash[0]) / 0.38
  const ky = (r * squash[1]) / (0.38 * 0.93)
  const k = Math.sqrt(kx * ky)
  const HEAD = DEE_HEAD.map(([x, y]) => [x * kx, y * ky])
  const az = 0.86 * (squash[2] / squash[0]) / (0.95 / 1)
  const dx = 0.045 * q
  const dy = 0.0675 * q
  const L = []
  K.shell('head', HEAD, { az, ex, lift: 0.012, dx, dy }, ({ row, col: c }) => {
    if (!L[row]) L[row] = lines[(row * 3 + seed * 7) % lines.length] + '   '
    const s = L[row]
    const i = (((c + 7 + row * 5) % s.length) + s.length) % s.length
    return { col, fam: FAM.HEAD, g: TXT(s[i]) }
  }, { inset: 0.025 * k, seg: q > 1.2 ? 10 : 18 })
  const front = rAt(HEAD, -0.03) * az
  const spec = {
    bone: 'head',
    z: front + 0.012,
    window: [0, -0.05 * ky, 0.21 * kx, 0.18 * ky],
    surf: surfaceOf(HEAD, { az, ex }),
    frame,
    eye: dots ? { sep: 0.1 * kx, y: -0.01 * ky, w: 0.15 * k, h: 0.22 * k, dots: true } : { sep: 0.105 * kx, y: -0.005 * ky, w: 0.15 * k, h: 0.22 * k },
    brow: { sep: 0.11 * kx, y: 0.125 * ky, w: 0.19 * k, h: 0.15 * k },
    mouth: { y: -0.16 * ky, w: 0.09 * k },
    cheek: { x: 0.175 * kx, y: -0.095 * ky },
    mark: [-0.42 * kx, 0.12 * ky, 0.05],
    think: [0.4 * kx, 0.36 * ky, 0.05],
    sweat: [-0.29 * kx, 0.12 * ky, 0.16 * k],
    nose: true,
  }
  Object.assign(spec, face, { eye: { ...spec.eye, ...face.eye }, brow: { ...spec.brow, ...face.brow }, mouth: { ...spec.mouth, ...face.mouth } })
  spec.col = { face: '#fff8e8', frame: '#2fd0c6', mark: '#e9b54a', ink: '#141c31', ...faceCol }
  makeFace(K, spec)
  return { HEAD, az, k, kx, ky, front }
}

const SLEEVE_UP = [[0.0, 0.06], [0.07, 0.055], [0.092, 0.02], [0.09, -0.12], [0.086, -0.28]]
const SLEEVE_FORE = [[0.085, 0.03], [0.082, -0.13], [0.084, -0.19], [0.066, -0.215]]
const HAND = arcPts(0, 0, 0.078, 0.082, Math.PI / 2, -Math.PI / 2, 10)
const SHOE = arcPts(0, 0, 0.095, 0.06, Math.PI / 2, -Math.PI / 2, 12)

// C: { sleeve, cuff, hand, trouser, shoe }; cuff(pt) may return a card override
// for the bottom of the forearm (braid, garters); hand: { profile, paint };
// legPaint(pt) -> trouser card overrides (cuffs)
export function limbs(K, { C, q = 1, legTop = -0.12, legR = 0.084, sleeveFam = FAM.SLEEVE, cuff = null, hand = null, shoeK = 1, noSleeve = false, legPaint = null }) {
  const lq = q > 1.2 ? 1.25 : 1
  const lseg = q > 1.2 ? 6 : 10
  const TROUSER = [[legR, legTop], [legR * 0.98, -0.32], [legR * 0.95, -0.42]]
  for (const [up, fore, hd, leg] of [['upL', 'foreL', 'handL', 'legL'], ['upR', 'foreR', 'handR', 'legR']]) {
    if (!noSleeve) {
      K.shell(up, SLEEVE_UP, { dx: 0.04 * lq, dy: 0.06 * lq }, () => ({ col: C.sleeve, fam: sleeveFam }), { w: 0.05 * lq, h: 0.068 * lq, inset: 0.025, seg: lseg })
      K.shell(fore, SLEEVE_FORE, { dx: 0.04 * lq, dy: 0.055 * lq }, (pt) => (pt.p.y < -0.16 ? (cuff ? cuff(pt) : { g: G('='), col: C.cuff || C.sleeve, fam: FAM.PRINT }) : { col: C.sleeve, fam: sleeveFam }), { w: 0.05 * lq, h: 0.064 * lq, inset: 0.025, seg: lseg })
    }
    K.shell(hd, hand?.profile || HAND, { az: 0.85, dx: 0.032 * lq, dy: 0.042 * lq, lift: 0.008 }, (pt) => (hand?.paint ? hand.paint(pt) : { col: C.hand }), { w: 0.04 * lq, h: 0.052 * lq, inset: 0.012, seg: lseg })
    K.shell(leg, TROUSER, { dx: 0.04 * lq, dy: 0.06 * lq }, (pt) => (legPaint ? legPaint(pt) : { col: C.trouser }), { w: 0.05 * lq, h: 0.07 * lq, inset: 0.025, seg: lseg })
    const at = new THREE.Vector3(0, -0.455, 0.045)
    for (const pt of revolve(SHOE.map(([x, y]) => [x * shoeK, y]), { az: 1.45, dx: 0.034 * lq, dy: 0.045 * lq, lift: 0.008 })) K.card({ p: pt.p.add(at), n: pt.n, up: [pt.col, pt.row, 0], col: C.shoe, w: 0.042 * lq, h: 0.056 * lq, bone: leg })
    const sc = new THREE.SphereGeometry(1, lseg + 2, 6)
    sc.scale(0.085 * shoeK, 0.052, 0.13)
    sc.translate(at.x, at.y, at.z)
    K.core(sc, leg)
  }
}

// a peaked cap / pillbox on a cap bone: crown shell (CROWN type, `band` rows
// printed), an optional peak (half disc of type, front) and a band text
export function capCards(K, bone, { crownR = 0.29, crownH = 0.17, topR = 0.32, az = 0.96, q = 1, col, band = null, bandY = [0.01, 0.06], peak = null, crownPaint = null }) {
  const CAP = [[0.0, crownH + 0.01], [topR * 0.7, crownH + 0.012], [topR, crownH - 0.01], [crownR * 1.02, crownH - 0.04], [crownR, 0.06], [crownR * 0.98, -0.01]]
  K.shell(bone, CAP, { az, ex: 2.2, dx: 0.045 * q, dy: 0.05 * q }, (pt) => {
    if (crownPaint) {
      const o = crownPaint(pt)
      if (o !== undefined) return o
    }
    if (band && pt.p.y > bandY[0] && pt.p.y < bandY[1]) return { g: G(band.glyph || '='), col: band.col, fam: FAM.PRINT }
    return { col, fam: FAM.CROWN }
  }, { seg: q > 1.2 ? 10 : 18, inset: 0.02 })
  if (peak) peakCards(K, bone, peak, q)
}

// a peak / eyeshade: a half disc of type in front, tipped down, on a dark core
export function peakCards(K, bone, peak, q = 1) {
  const n = Math.round(9 / q)
  for (let i = 0; i <= n; i++)
    for (const rr of [0.55, 0.82, 1.0]) {
      const a = -Math.PI / 2 + (i / n) * Math.PI
      const x = Math.sin(a) * peak.r * rr
      const z = peak.z + Math.cos(a) * peak.r * 0.62 * rr
      const edge = rr === 1.0
      K.card({ p: [x, peak.y - (z - peak.z) * (peak.tip ?? 0.25), z], n: [0, 1, 0.25], up: [i, 80 + rr * 10, 0], col: edge ? peak.edge || peak.col : peak.col, fam: edge ? FAM.FRAME : FAM.CROWN, g: edge ? G('_') : -1, w: 0.06 * q, h: 0.075 * q, bone })
    }
  const g = new THREE.CylinderGeometry(peak.r * 0.98, peak.r * 0.98, 0.015, 12, 1, false, -Math.PI / 2, Math.PI)
  g.scale(1, 1, 0.62)
  g.translate(0, peak.y - 0.01, peak.z)
  K.core(g, bone)
}

// a box of type for props (bales, bags, books): every face tiled with `g`
// (default a BLOCK backing) in a prop group's space, centred at `at`
const FACES = [
  [[0, 0, 1], [0, 1, 0], [1, 0, 0]],
  [[0, 0, -1], [0, 1, 0], [-1, 0, 0]],
  [[1, 0, 0], [0, 1, 0], [0, 0, -1]],
  [[-1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[0, 1, 0], [0, 0, -1], [1, 0, 0]],
  [[0, -1, 0], [0, 0, 1], [1, 0, 0]],
]
export function boxCards(w, h, d, { at = [0, 0, 0], col = '#fff1d2', cell = 0.07, g = null, fam = FAM.PAGE, faces = [0, 1, 2, 3, 4, 5], sc = 1.25 } = {}) {
  const half = [w / 2, h / 2, d / 2]
  const out = []
  for (const fi of faces) {
    const [n, up, rt] = FACES[fi]
    const ext = (v) => Math.abs(v[0]) * w + Math.abs(v[1]) * h + Math.abs(v[2]) * d
    const W = ext(rt)
    const Hh = ext(up)
    const off = Math.abs(n[0]) * half[0] + Math.abs(n[1]) * half[1] + Math.abs(n[2]) * half[2]
    const nx = Math.max(1, Math.round(W / cell))
    const ny = Math.max(1, Math.round(Hh / (cell * 1.4)))
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const u = (i - (nx - 1) / 2) * (W / nx)
        const v = (j - (ny - 1) / 2) * (Hh / ny)
        const p = [0, 1, 2].map((k) => at[k] + n[k] * (off + 0.002) + rt[k] * u + up[k] * v)
        out.push({ p, n, up, col, fam, g: g ?? BLOCK, w: (W / nx) * sc, h: (Hh / ny) * sc, mode: 2 })
      }
  }
  return out
}
// one line of type on a face of a box (or any plane): n, up, right given
export function textOn(text, { at, n = [0, 0, 1], up = [0, 1, 0], rt = null, cw = 0.04, col = '#141c31', fam = FAM.PAGE, roll = 0 }) {
  const r = rt || [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]
  const out = []
  ;[...text].forEach((ch, i) => {
    if (ch === ' ') return
    const u = (i - (text.length - 1) / 2) * cw
    out.push({ p: [0, 1, 2].map((k) => at[k] + r[k] * u + n[k] * 0.004), n, up, col, fam, g: F(ch), w: cw * 1.25, h: cw * 1.9, mode: 2, roll })
  })
  return out
}

// a moustache in the face window: a bushy two-row mat of small '~' (hair,
// not a second mouth), the ends drooping a little
export function moustache(K, { y, z, w = 0.2, col = '#c9b98f', bone = 'head' }) {
  const n = 5
  for (const [r, k] of [[0, 1], [1, 0.8]])
    for (let i = 0; i < n - r; i++) {
      const u = (i - (n - 1 - r) / 2) / ((n - 1) / 2)
      K.card({ p: [u * w * 0.42 * k, y - r * 0.026 - Math.abs(u) * 0.014, z + 0.002 * r], n: [u * 0.3, 0, 1], up: [0, 1, 0], mode: 2, fam: FAM.FACE, g: F('~'), col, w: (w / n) * 1.7, h: (w / n) * 1.9, roll: -u * 0.3, bone })
    }
}
