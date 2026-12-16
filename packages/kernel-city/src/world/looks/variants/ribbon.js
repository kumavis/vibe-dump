// Variant: THE STREAM. The detective is a data stream: one unbroken paper
// tape, printed with her own shell session, wound into a figure. It comes in
// off the floor (stdin, the tail), springs up into a skirt of open coils,
// pinches at the waist, winds into a head (a chin ring, one wide face band,
// a brow band, then a quilled dome that closes the top) and leaves the dome
// as a quiff whose end stands up as her cursor: a mustard card that blinks
// solid / hollow while she waits for input. The print never stops flowing,
// tail to tip.
//
// The face is made of the tape itself: two eye holes punched clean through
// the face band (you look into the dark inside of the head), loose tape-flap
// brows hinged on the band that lift, tilt and peel, tape eyelids that slide
// down over the holes, and a slot mouth that opens dark while the chin ring
// drops. The whole spring acts: it stretches for surprise, compresses for
// worry, leans in for resolve, hops to walk.
//
// No arms: the tail draws in the air instead (an arrow, a "?", a hanging
// scroll of her history, two crossed wraps at the waist).
//
// sudo (on her forked child): pink print, heavy pink rules, a pink "#" card.
// exec: the card shows the program's name and the insides of her coils turn
// mustard, so a copy running something else reads at a glance.
import * as THREE from 'three'
import { toonRamp, blinkAt } from '../../rig.js'

export const meta = {
  id: 'ribbon',
  name: 'The Stream',
  order: 28,
  pitch:
    'One unbroken paper tape printed with her own shell session, wound into a figure: a springy coil skirt, a wound head with eyes punched through it and tape-flap brows, and a quiff that stands up as her blinking cursor card. The tail draws her gestures in the air; the print flows up through her forever, stdin to stdout.',
}

const PAL = {
  paper: '#f4ecd8',
  navy: '#1f2a44',
  pink: '#ff4f7b',
  teal: '#0e9c9a',
  mustard: '#e7b03a',
  back: '#26334f',
  backInk: '#4d6286',
  inside: '#18213a',
  hole: '#0b101d',
}

// ------------------------------------------------------------------ textures
const LINES_MAIN = [
  '$ cd /proc/2048  $ ls -la  total 0  dr-xr-xr-x 9 dee dee 0 .  $ cat status | grep State  State: S (sleeping)  $ ps -ef | grep 1144  $ who  dee pts/0  $ ',
  '$ find / -name "*.lock" 2>/dev/null  $ tail -f /var/log/syslog  $ echo $?  0  $ history | grep kill  $ stat .bash_history  $ sudo -l  $ ls /tmp  $ ',
]
const LINES_PROG = (name) =>
  name === 'ps'
    ? ['  PID TTY      TIME CMD   2048 pts/0  00:00:01 bash   1144 ?   00:00:00 cron   3301 pts/0 00:00:00 ps   ', '  PID TTY      TIME CMD   2048 pts/0  00:00:01 bash   1144 ?   00:00:00 cron   3301 pts/0 00:00:00 ps   ']
    : [`  ${name}: ok  ${name}: reading ...  ${name}: done  `.repeat(4), `  ${name} --  exit 0  `.repeat(6)]

const _text = new Map()
// R = navy ink, G = mustard ink (prompts). Wraps along u.
function textTex(key) {
  if (_text.has(key)) return _text.get(key)
  const lines = key === 'main' ? LINES_MAIN : LINES_PROG(key)
  const c = document.createElement('canvas')
  c.width = 4096
  c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.font = '700 76px ui-monospace, Menlo, monospace'
  g.textBaseline = 'middle'
  const cw = g.measureText('M').width
  lines.forEach((line, row) => {
    const y = row ? 192 : 64
    const n = Math.floor(c.width / cw)
    const s = line.repeat(Math.ceil(n / line.length) + 1).slice(row * 7, row * 7 + n)
    for (let i = 0; i < s.length; i++) {
      const ch = s[i]
      if (ch === ' ') continue
      g.fillStyle = ch === '$' || ch === '#' ? '#0f0' : '#f00'
      g.fillText(ch, i * (c.width / n), y)
    }
  })
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  t.colorSpace = THREE.NoColorSpace
  _text.set(key, t)
  return t
}

// the last stretch of tape under the card: a big upright "$" (R) or "#" (B).
// u runs along the tape toward the end (canvas x), v across it (canvas y).
let _tip
function tipTex() {
  if (_tip) return _tip
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 240
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 240)
  g.globalCompositeOperation = 'lighter'
  g.font = '900 200px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [ch, col] of [['$', '#f00'], ['#', '#00f']]) {
    g.save()
    g.translate(124, 122)
    g.rotate(Math.PI / 2) // glyph up = +u (toward the card)
    g.fillStyle = col
    g.fillText(ch, 0, 8)
    g.restore()
  }
  _tip = new THREE.CanvasTexture(c)
  _tip.colorSpace = THREE.NoColorSpace
  _tip.anisotropy = 4
  return _tip
}

// the cursor card: solid block / hollow frame / program name / root "#"
const _cards = new Map()
function cardTex(mode, label, root) {
  const key = `${mode}|${label || ''}|${root ? 1 : 0}`
  if (_cards.has(key)) return _cards.get(key)
  const W = 160
  const H = 252
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const fill = root ? PAL.pink : PAL.mustard
  g.clearRect(0, 0, W, H)
  if (mode === 'hollow') {
    const b = 30
    g.fillStyle = PAL.navy
    g.fillRect(0, 0, W, H)
    g.clearRect(b + 6, b + 6, W - 2 * b - 12, H - 2 * b - 12)
    g.fillStyle = fill
    g.fillRect(6, 6, W - 12, b)
    g.fillRect(6, H - 6 - b, W - 12, b)
    g.fillRect(6, 6, b, H - 12)
    g.fillRect(W - 6 - b, 6, b, H - 12)
  } else {
    g.fillStyle = PAL.navy
    g.fillRect(0, 0, W, H)
    g.fillStyle = fill
    g.fillRect(7, 7, W - 14, H - 14)
    g.fillStyle = PAL.navy
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (mode === 'prog' && label) {
      let s = 120
      g.font = `900 ${s}px ui-monospace, Menlo, monospace`
      while (g.measureText(label).width > W - 26 && s > 30) {
        s -= 6
        g.font = `900 ${s}px ui-monospace, Menlo, monospace`
      }
      g.save()
      g.translate(W / 2, H * 0.58)
      g.fillText(label, 0, 0)
      g.restore()
      g.font = '900 64px ui-monospace, Menlo, monospace'
      g.fillText(root ? '#' : '$', W / 2, 46)
    } else if (mode === 'root') {
      g.font = '900 190px ui-monospace, Menlo, monospace'
      g.fillText('#', W / 2, H / 2 + 8)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  _cards.set(key, t)
  return t
}

// face: the eye holes (R). Face units: +-1 = +-FACE_M on the face band.
const FACE_M = 0.27
const EYE_X = 0.36
const EYE_Y = 0.26
const _faces = new Map()
function faceTex(L, R) {
  const q = (x) => Math.round(x * 40) / 40
  const key = [L, R].map((e) => [e.rx, e.ry, e.cres, e.slant].map(q).join(',')).join('|')
  if (_faces.has(key)) {
    const t = _faces.get(key)
    _faces.delete(key)
    _faces.set(key, t)
    return t
  }
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const S = 128
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  for (const side of [1, -1]) {
    const e = side > 0 ? L : R
    const cx = 128 + side * EYE_X * S
    const cy = 128 - EYE_Y * S
    const rx = e.rx * S
    const ry = e.ry * S
    g.save()
    g.translate(cx, cy)
    g.rotate(-e.slant * side)
    g.fillStyle = '#f00'
    g.beginPath()
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    g.fill()
    if (e.cres > 0.02) {
      // a crescent: bite the bottom out, leaving an arch
      g.fillStyle = '#000'
      g.beginPath()
      g.ellipse(0, ry * (0.5 + (1 - e.cres) * 1.6), rx * 1.25, ry * 0.95, 0, 0, Math.PI * 2)
      g.fill()
    }
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.NoColorSpace
  _faces.set(key, t)
  if (_faces.size > 64) {
    const [k0, t0] = _faces.entries().next().value
    _faces.delete(k0)
    t0.dispose()
  }
  return t
}

let _slip
function slipTex() {
  if (_slip) return _slip
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 176
  const g = c.getContext('2d')
  g.fillStyle = PAL.paper
  g.fillRect(0, 0, 128, 176)
  g.fillStyle = PAL.navy
  g.fillRect(0, 0, 128, 6)
  for (let i = 0; i < 10; i++) g.fillRect(12, 20 + i * 15, 34 + ((i * 41) % 66), 6)
  g.fillStyle = PAL.mustard
  g.fillRect(12, 20, 10, 6)
  _slip = new THREE.CanvasTexture(c)
  _slip.colorSpace = THREE.SRGBColorSpace
  return _slip
}

// the hanging scroll of her history (notebook)
let _scroll
function scrollTex() {
  if (_scroll) return _scroll
  const c = document.createElement('canvas')
  c.width = 200
  c.height = 400
  const g = c.getContext('2d')
  g.fillStyle = PAL.paper
  g.fillRect(0, 0, 200, 400)
  g.fillStyle = PAL.navy
  g.fillRect(0, 0, 200, 8)
  g.fillRect(0, 0, 6, 400)
  g.fillRect(194, 0, 6, 400)
  g.font = '800 38px ui-monospace, Menlo, monospace'
  g.textBaseline = 'middle'
  const L = [['who', 70], ['ps -ef', 180], ['kill', 290]]
  for (const [s, y] of L) {
    g.fillStyle = PAL.mustard
    g.fillText('$', 14, y)
    g.fillStyle = PAL.navy
    g.fillText(s, 44, y)
    g.fillStyle = '#8b90a0'
    for (let i = 0; i < 2; i++) g.fillRect(44, y + 30 + i * 18, 60 + ((y * 7 + i * 53) % 80), 8)
  }
  g.fillStyle = PAL.pink
  g.fillRect(44, 286, 120, 6)
  _scroll = new THREE.CanvasTexture(c)
  _scroll.colorSpace = THREE.SRGBColorSpace
  _scroll.anisotropy = 4
  return _scroll
}

// a folded paper arrowhead (point)
let _arrow
function arrowTex() {
  if (_arrow) return _arrow
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.clearRect(0, 0, 128, 128)
  // uv: u along the arrow (x), v across (canvas y flipped)
  g.beginPath()
  g.moveTo(2, 2)
  g.lineTo(126, 64)
  g.lineTo(2, 126)
  g.closePath()
  g.fillStyle = PAL.navy
  g.fill()
  g.beginPath()
  g.moveTo(14, 16)
  g.lineTo(104, 64)
  g.lineTo(14, 112)
  g.closePath()
  g.fillStyle = PAL.paper
  g.fill()
  g.fillStyle = PAL.mustard
  g.fillRect(14, 60, 70, 8)
  _arrow = new THREE.CanvasTexture(c)
  _arrow.colorSpace = THREE.SRGBColorSpace
  return _arrow
}

// ------------------------------------------------------------------ helpers
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const wrapPi = (a) => a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2))
const lerp = (a, b, t) => a + (b - a) * t
function cr(a, b, c, d, u) {
  const u2 = u * u
  const u3 = u2 * u
  return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
}

// ------------------------------------------------------------------ the wound form
// The helix starts at her left side (th = -pi/2, so the tail leaves backward).
// th = 0 is her front. The body is a cone of open coils, [turns, y, r, w].
const TH0 = -Math.PI / 2
const KN = [
  [0.0, 0.075, 0.42, 0.13],
  [0.59, 0.24, 0.4, 0.18],
  [1.18, 0.405, 0.35, 0.185],
  [1.77, 0.565, 0.29, 0.18],
  [2.36, 0.72, 0.22, 0.165],
  [2.87, 0.85, 0.15, 0.14],
  [3.25, 0.93, 0.12, 0.13],
]
const BODY_TURNS = 3.25
function knotAt(turns, out) {
  let i = 0
  while (i < KN.length - 2 && KN[i + 1][0] < turns) i++
  const k0 = KN[Math.max(0, i - 1)]
  const k1 = KN[i]
  const k2 = KN[i + 1]
  const k3 = KN[Math.min(KN.length - 1, i + 2)]
  const u = (turns - k1[0]) / (k2[0] - k1[0])
  for (let j = 1; j < 4; j++) out[j - 1] = cr(k0[j], k1[j], k2[j], k3[j], u)
  return out
}
// The head: levels that are flat across the front and step up at the back
// (h = turns since the head began; the front of level k is at h = k - 0.5).
// [y, r, w, a (width tipped outward per unit), step half-width into the next]
const LV = [
  [0.93, 0.12, 0.13, -0.4, 0.3], // neck
  [1.03, 0.185, 0.13, 0.45, 0.3], // chin ring
  [1.165, 0.272, 0.2, 0.16, 0.25], // mouth band (the jaw)
  [1.37, 0.315, 0.245, 0.0, 0.25], // eye band
  [1.535, 0.282, 0.13, -0.65, 0.4], // brow band
  [1.61, 0.225, 0.11, -1.3, 0.5], // the quilled dome, winding in
  [1.655, 0.16, 0.1, -2.4, 0.5],
  [1.68, 0.098, 0.09, -3.8, 0.5],
  [1.69, 0.042, 0.07, -6, 0.5],
]
const HEAD_TURNS = 8 // h from -0.5 to 7.5 (ends at the front of the dome)
function headAt(h, out) {
  const k = Math.max(0, Math.min(LV.length - 2, Math.round(h)))
  const A = LV[k]
  const B = LV[k + 1]
  const s = smooth(-A[4], A[4], h - k)
  for (let j = 0; j < 4; j++) out[j] = lerp(A[j], B[j], s)
  return out
}
const YN = 0.95 // the neck pivot
const HEAD_Y = 1.3 // centre of the face window
const EYE_YM = HEAD_Y + EYE_Y * FACE_M
const MOUTH_Y = 1.165
const rFace = (y) => {
  const L = y > 1.262 ? LV[3] : LV[2]
  return L[1] + L[3] * (y - L[0])
}

const NHB = 156
const NHH = 448
const NH = NHB + NHH
const H = []
{
  const k = [0, 0, 0, 0]
  for (let i = 0; i < NH; i++) {
    let turns
    let hh = -9
    if (i < NHB) {
      turns = (i / NHB) * BODY_TURNS
      knotAt(turns, k)
      k[3] = 0
    } else {
      hh = -0.5 + ((i - NHB) / (NHH - 1)) * HEAD_TURNS
      turns = BODY_TURNS + 0.5 + hh
      headAt(hh, k)
    }
    H.push({ th: TH0 + turns * Math.PI * 2, y: k[0], r: k[1], w: k[2], a: k[3], h: hh })
  }
  for (let i = 0; i < NHB; i++) {
    const a = H[Math.max(0, i - 1)]
    const b = H[Math.min(NH - 1, i + 1)]
    const dy = b.y - a.y
    const slope = THREE.MathUtils.clamp(dy > 1e-5 ? (b.r - a.r) / dy : 0, -1.2, 1.2)
    H[i].a = slope - 0.07
  }
  // face coordinates (rest), for the front of the head bands
  for (const p of H) {
    p.fu = 9
    p.fv0 = 9
    p.fv1 = 9
    p.jaw = 0
    if (p.h < 0.2) continue
    const du = wrapPi(p.th)
    if (Math.abs(du) > 2.0 || p.y > 1.62) continue
    const by = 1 / Math.sqrt(1 + p.a * p.a)
    p.fu = (du * p.r) / FACE_M
    p.fv0 = (p.y - by * p.w * 0.5 - HEAD_Y) / FACE_M
    p.fv1 = (p.y + by * p.w * 0.5 - HEAD_Y) / FACE_M
    // the chin ring drops for talk
    p.jaw = smooth(0.1, 0.3, p.h) * (1 - smooth(1.7, 1.9, p.h)) * Math.pow(Math.max(0, Math.cos(p.th)), 2)
  }
}
const BASE = new THREE.Vector3(H[0].r * Math.sin(H[0].th), H[0].y, H[0].r * Math.cos(H[0].th))

const NT = 120 // tail
const NB = 10 // bridge
const NC = 64 // curl
const N = NT + NH + NB + NC
const REP = 16 // text texture repeat, in print heights
const W0 = 0.15 // the print height: one texture tile across
const TIP_M = 0.13 // printed "$" before the card
const JAW = 0.032
const S0 = 0.95 // overall size // how far the mouth band drops at full talk

// ------------------------------------------------------------------ tail shapes
// Each pose draws a path in the air from the helix base outward:
// [x, y, z, nx, ny, nz] where n is the way the printed face should look.
const O = [-1, 0, 0]
const U = [0, 1, 0]
const F = [0, 0, 1]
const Fl = [-0.45, 0, 0.9]
const pt = (x, y, z, n) => [x, y, z, ...n]
const B0 = [BASE.x, BASE.y, BASE.z, ...O]
const TAILS = {
  rest: [B0, pt(-0.43, 0.012, -0.2, U), pt(-0.34, 0.006, -0.5, U), pt(-0.08, 0.006, -0.8, U), pt(0.2, 0.006, -1.1, U), pt(0.24, 0.006, -1.45, U), pt(0.06, 0.006, -1.75, U)],
  point: [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.62, 0.34, -0.12, Fl), pt(-0.72, 0.72, 0.0, F), pt(-0.72, 1.06, 0.18, F), pt(-0.72, 1.25, 0.42, [0.5, 0.2, 0.85]), pt(-0.8, 1.31, 0.64, [0.82, 0, 0.57]), pt(-0.9, 1.33, 0.84, [0.82, 0, 0.57]), pt(-0.98, 1.34, 1.0, [0.82, 0, 0.57])],
  think: (() => {
    const cx = -0.5
    const cy = 1.31
    const z = 0.4
    const R = 0.1
    return [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.6, 0.34, -0.06, Fl), pt(-0.58, 0.68, 0.18, F), pt(-0.52, 0.98, 0.32, F), pt(cx, 1.15, z, F),
      pt(cx + 0.06, cy - 0.09, z, F), pt(cx + R, cy, z, F), pt(cx + 0.07, cy + 0.075, z, F), pt(cx, cy + R + 0.005, z, F), pt(cx - 0.075, cy + 0.07, z, F), pt(cx - R, cy - 0.005, z, F), pt(cx - 0.085, cy - 0.055, z, F)]
  })(),
  notebook: [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.62, 0.36, 0.0, Fl), pt(-0.6, 0.7, 0.3, F), pt(-0.46, 0.98, 0.6, F), pt(-0.26, 1.1, 0.8, F), pt(-0.06, 1.12, 0.84, F), pt(0.1, 1.12, 0.84, F), pt(0.22, 1.12, 0.82, F)],
  arms: (() => {
    const p = [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.5, 0.3, -0.22, [-0.9, 0, -0.4])]
    const th0 = Math.atan2(-0.5, -0.22) + 0.25
    const n = 18
    for (let k = 0; k <= n; k++) {
      const th = th0 + (k / n) * Math.PI * 2 * 1.85
      const y = 0.47 + (k / n) * 0.15
      const r = 0.335 - (k / n) * 0.045
      p.push(pt(r * Math.sin(th), y, r * Math.cos(th), [Math.sin(th), 0, Math.cos(th)]))
    }
    const th = th0 + Math.PI * 2 * 1.85 + 0.35
    p.push(pt(0.2 * Math.sin(th), 0.6, 0.2 * Math.cos(th), [Math.sin(th), 0, Math.cos(th)]))
    return p
  })(),
  hips: [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.62, 0.3, -0.1, Fl), pt(-0.76, 0.52, 0.0, F), pt(-0.66, 0.73, 0.06, F), pt(-0.46, 0.77, 0.06, F), pt(-0.3, 0.72, 0.04, F)],
  shrug: [B0, pt(-0.45, 0.05, -0.16, U), pt(-0.64, 0.12, -0.2, U), pt(-0.82, 0.3, -0.14, [-0.6, 0.3, 0.7]), pt(-0.88, 0.52, 0.0, [-0.2, 0.2, 1]), pt(-0.82, 0.66, 0.12, [0.2, 0.5, 0.85]), pt(-0.72, 0.7, 0.2, [0.3, 0.8, 0.5])],
  type: [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.58, 0.3, 0.0, Fl), pt(-0.52, 0.55, 0.32, F), pt(-0.32, 0.68, 0.56, [0, 0.6, 0.8]), pt(-0.04, 0.72, 0.66, U), pt(0.2, 0.7, 0.62, U)],
  knock: [B0, pt(-0.45, 0.1, -0.16, O), pt(-0.62, 0.34, -0.1, Fl), pt(-0.68, 0.72, 0.06, F), pt(-0.62, 1.05, 0.26, F), pt(-0.5, 1.22, 0.52, [0.6, 0.3, 0.75]), pt(-0.36, 1.27, 0.8, [0.6, 0.6, -0.3]), pt(-0.26, 1.28, 1.02, [0.6, 0.6, -0.3])],
}
// resample a pose path to NT points by arc length (skipping the base itself)
function buildPath(cps) {
  const dense = []
  const dn = []
  const n = cps.length
  for (let j = 0; j < n - 1; j++) {
    const A = cps[Math.max(0, j - 1)]
    const Bp = cps[j]
    const C = cps[j + 1]
    const D = cps[Math.min(n - 1, j + 2)]
    for (let s = 0; s < 24; s++) {
      const u = s / 24
      dense.push([0, 1, 2].map((k) => cr(A[k], Bp[k], C[k], D[k], u)))
      const nn = [3, 4, 5].map((k) => lerp(Bp[k], C[k], smooth(0, 1, u)))
      dn.push(nn)
    }
  }
  dense.push(cps[n - 1].slice(0, 3))
  dn.push(cps[n - 1].slice(3, 6))
  const L = [0]
  for (let i = 1; i < dense.length; i++) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1], dense[i][2] - dense[i - 1][2]))
  const tot = L[L.length - 1]
  const P = new Float32Array(NT * 3)
  const Nn = new Float32Array(NT * 3)
  let j = 0
  for (let i = 0; i < NT; i++) {
    const s = ((i + 1) / NT) * tot
    while (j < L.length - 2 && L[j + 1] < s) j++
    const u = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j])
    for (let k = 0; k < 3; k++) {
      P[i * 3 + k] = lerp(dense[j][k], dense[j + 1][k], u)
      Nn[i * 3 + k] = lerp(dn[j][k], dn[j + 1][k], u)
    }
  }
  return { P, N: Nn, len: tot }
}
const TAILP = Object.fromEntries(Object.entries(TAILS).map(([k, v]) => [k, buildPath(v)]))

// ------------------------------------------------------------------ expressions
// eye: hole shape (face units). lid: tape lid (close 0..1, tilt + = inner
// corner down). brow: tape flap (y face units, tilt + = inner end down, lift
// = how far it stands off the band (rad), liftIn = extra at the inner end,
// curl = ends peel away, arch). mouth: c smile, mw half width (m), o open,
// tilt, side. curl: the quiff (L m, a0 deg, k0..k2 curvature, az heading,
// tw twist). body: the spring.
const EYE0 = { rx: 0.17, ry: 0.25, cres: 0, slant: 0 }
const LID0 = { close: 0.12, tilt: 0 }
const BROW0 = { y: 0, tilt: 0, lift: 0.4, liftIn: 0, curl: 0.5, arch: 0.5 }
const MOUTH0 = { c: 0.15, mw: 0.06, o: 0, tilt: 0, side: 0 }
const CURL0 = { L: 0.8, a0: 12, k0: -0.4, k2: -1.6, loop: 6.283, ls: 0.46, lw: 0.71, az: 1.3, tw: 0 }
const BODYE0 = { lean: 0, side: 0, twist: 0, sq: 1, hx: 0, hz: 0, pop: 0, tight: 1, bounce: 0, shiver: 0, jolt: 0 }
const EMO = {
  neutral: {},
  happy: {
    eye: { cres: 1, rx: 0.2, ry: 0.23 },
    lid: { close: 0 },
    brow: { y: 0.06, lift: 0.55, curl: 0.7, tilt: -0.12, arch: 0.6 },
    mouth: { c: 1, mw: 0.075, o: 0.45 },
    curl: { L: 0.86, a0: 26, k0: -0.6, k2: -1.6, loop: 6.283, ls: 0.44, lw: 0.7, az: 1.15 },
    body: { sq: 1.06, lean: -0.05, hx: -0.08, pop: 0.03, bounce: 0.06 },
  },
  surprised: {
    eye: { rx: 0.21, ry: 0.32 },
    lid: { close: 0 },
    brow: { y: 0.16, lift: 0.95, curl: 0.35, tilt: -0.1, arch: 0.8 },
    mouth: { c: 0, mw: 0.04, o: 0.9 },
    curl: { L: 0.42, a0: 86, k0: 0, k2: 0.2, loop: 0, az: 1.3 },
    body: { sq: 1.16, lean: -0.1, hx: -0.12, pop: 0.09, jolt: 0.05 },
  },
  worried: {
    eye: { rx: 0.16, ry: 0.23 },
    lid: { close: 0.38, tilt: -0.55 },
    brow: { y: 0.07, tilt: -0.6, lift: 0.25, liftIn: 0.9, curl: -0.25, arch: 0.2 },
    mouth: { c: -0.8, mw: 0.05, o: 0.12, tilt: 0.15 },
    curl: { L: 0.66, a0: 18, k0: -1.5, k2: 6, loop: 3.4, ls: 0.3, lw: 0.4, az: 1.5 },
    body: { sq: 0.89, lean: 0.03, hx: 0.05, hz: 0.12, pop: -0.04, tight: 1.05, shiver: 1 },
  },
  determined: {
    eye: { rx: 0.17, ry: 0.22 },
    lid: { close: 0.45, tilt: 0.6 },
    brow: { y: -0.07, tilt: 0.65, lift: 0.0, curl: 0, arch: 0 },
    mouth: { c: -0.3, mw: 0.058 },
    curl: { L: 0.72, a0: 4, k0: -0.4, k2: -2.2, loop: 6.283, ls: 0.42, lw: 0.62, az: 0.9 },
    body: { lean: 0.21, hx: -0.1, sq: 0.98, tight: 0.93 },
  },
  skeptical: {
    eyeL: { ry: 0.22 },
    eyeR: { ry: 0.28 },
    lidL: { close: 0.55, tilt: 0.2 },
    lidR: { close: 0 },
    browL: { y: -0.05, tilt: 0.4, lift: 0, curl: 0 },
    browR: { y: 0.17, tilt: -0.3, lift: 0.95, curl: 0.6, arch: 0.7 },
    mouth: { c: -0.3, mw: 0.05, tilt: 0.45, side: 0.03 },
    curl: { L: 0.55, a0: 82, k0: 0, k2: -9, loop: 0, az: 1.3 },
    body: { hz: -0.22, side: 0.09, twist: 0.15, hx: -0.05 },
  },
  smug: {
    eye: { rx: 0.18, ry: 0.23 },
    lid: { close: 0.55, tilt: -0.15 },
    browL: { y: -0.02, tilt: 0.25, lift: 0.1 },
    browR: { y: 0.1, tilt: -0.25, lift: 0.5, curl: 0.4 },
    mouth: { c: 0.7, mw: 0.058, tilt: -0.5, side: -0.03 },
    curl: { L: 0.8, a0: 30, k0: -0.6, k2: -1.6, loop: 6.283, ls: 0.46, lw: 0.7, az: 1.75 },
    body: { lean: -0.16, twist: -0.35, hz: 0.12, hx: -0.12, sq: 1.03 },
  },
}
const GROUPS = {
  eyeL: ['eye', 'eyeL', EYE0],
  eyeR: ['eye', 'eyeR', EYE0],
  lidL: ['lid', 'lidL', LID0],
  lidR: ['lid', 'lidR', LID0],
  browL: ['brow', 'browL', BROW0],
  browR: ['brow', 'browR', BROW0],
  mouth: ['mouth', null, MOUTH0],
  curl: ['curl', null, CURL0],
  body: ['body', null, BODYE0],
}
function weights(x, dflt) {
  if (typeof x === 'string') return { [x]: 1 }
  return x && Object.keys(x).length ? x : { [dflt]: 1 }
}
function mixEmote(emote) {
  const w = weights(emote, 'neutral')
  const out = {}
  for (const [g, [, , D]] of Object.entries(GROUPS)) out[g] = Object.fromEntries(Object.keys(D).map((k) => [k, 0]))
  let tot = 0
  for (const [name, v] of Object.entries(w)) {
    const E = EMO[name]
    if (!E || !v) continue
    tot += v
    for (const [g, [a, b, D]] of Object.entries(GROUPS)) {
      const src = { ...D, ...(E[a] || {}), ...((b && E[b]) || {}) }
      for (const k of Object.keys(D)) out[g][k] += src[k] * v
    }
  }
  if (!tot) return mixEmote('neutral')
  for (const g of Object.keys(out)) for (const k of Object.keys(out[g])) out[g][k] /= tot
  return out
}

// poses, as intents. body: lean (fwd +), side, twist, sq, hx (head pitch,
// down +), hy (head yaw), hz (tilt), pop. curl overrides the emote's quiff by
// cw. tail: a TAILS key.
const POSE = {
  idle: {},
  point: { lean: 0.1, hy: -0.55, hx: -0.05, tail: 'point' },
  think: { hz: 0.18, hx: -0.08, hy: -0.25, tail: 'think', curl: { L: 0.55, a0: 82, k0: 0, k2: -9, loop: 0, az: 1.3 }, cw: 0.7 },
  shrug: { sq: 0.9, hz: 0.17, hx: -0.04, tail: 'shrug', curl: { a0: 15, k0: -1, k2: 4, loop: 3, ls: 0.3, lw: 0.4, az: 1.6 }, cw: 0.7 },
  hips: { lean: -0.1, sq: 1.04, hx: -0.08, tail: 'hips' },
  notebook: { hx: 0.42, lean: 0.08, hy: 0.15, tail: 'notebook' },
  type: { hx: 0.25, lean: 0.1, tail: 'type' },
  wave: { hz: -0.08, curl: { a0: 50, loop: 6.283 }, cw: 0.5 },
  knock: { lean: 0.08, tail: 'knock' },
  arms: { lean: -0.06, sq: 0.97, hx: -0.06, tail: 'arms', curl: { L: 0.55, a0: 70, k0: 0, k2: -6, loop: 0, az: 2.2 }, cw: 0.85 },
  lookup: { hx: -0.6, lean: -0.1, curl: { a0: 85, k0: 0.5, k2: 2, loop: 0, az: 1.3 }, cw: 0.7 },
  crouch: { sq: 0.72, lean: 0.14, hx: 0.25, curl: { a0: 10, k0: -1, k2: 3, loop: 3, ls: 0.3, lw: 0.4, az: 1.4 }, cw: 0.5 },
}
const BODY0 = { lean: 0, side: 0, twist: 0, sq: 1, hx: 0, hy: 0, hz: 0, pop: 0 }
const CURLK = Object.keys(CURL0)

// ------------------------------------------------------------------ material
function ribbonMaterial(Un) {
  const m = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: toonRamp(), side: THREE.DoubleSide })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, Un)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aT;\nattribute vec4 aF;\nattribute vec2 aB;\nvarying vec2 vT;\nvarying vec4 vF;\nvarying vec2 vB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vT = aT;\n  vF = aF;\n  vB = aB;')
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D tText; uniform sampler2D tFace; uniform sampler2D tTip;
uniform vec3 uPaper; uniform vec3 uInk; uniform vec3 uFaceInk; uniform vec3 uMus; uniform vec3 uBack; uniform vec3 uBackInk; uniform vec3 uInside;
uniform float uRoot; uniform float uRule;
varying vec2 vT; varying vec4 vF; varying vec2 vB;`,
      )
      .replace(
        '#include <map_fragment>',
        `{
  float faceIn = 0.0;
  float ring = 0.0;
  if (abs(vF.x) < 1.0 && abs(vF.y) < 1.0) {
    vec2 fu = vF.xy * 0.5 + 0.5;
    float hole = texture2D(tFace, fu).r;
    if (hole > 0.5) discard;
    float d = 0.012;
    float nr = max(max(texture2D(tFace, fu + vec2(d, 0.0)).r, texture2D(tFace, fu - vec2(d, 0.0)).r),
                   max(texture2D(tFace, fu + vec2(0.0, d * 0.7)).r, texture2D(tFace, fu - vec2(0.0, d * 1.8)).r));
    ring = smoothstep(0.15, 0.85, nr);
  }
  if (vF.x < 8.0) faceIn = 1.0 - smoothstep(0.8, 1.25, length(vF.xy * vec2(0.7, 0.92)));
  float e = min(vF.w, 1.0 - vF.w);
  float rule = (1.0 - smoothstep(uRule - 0.03, uRule, e)) * (1.0 - faceIn);
  vec3 col;
  if (gl_FrontFacing) {
    vec4 tx = texture2D(tText, vT);
    float k = 1.0 - 0.62 * faceIn;
    col = mix(uPaper, uInk, tx.r * k * 0.92);
    col = mix(col, uMus, tx.g * k);
    if (vF.z >= 0.0 && vF.z <= 1.0) {
      vec4 tp = texture2D(tTip, vec2(vF.z, vF.w));
      col = mix(uPaper, uInk, mix(tp.r, tp.b, uRoot));
    }
    col = mix(col, uInk, rule);
    col = mix(col, uFaceInk, ring * 0.6);
  } else {
    vec4 tx = texture2D(tText, vec2(-vT.x, vT.y));
    vec3 bk = mix(uBack, uBackInk, tx.r * 0.55);
    vec3 pb = mix(uPaper * 0.84, uInk, tx.r * 0.1);
    bk = mix(bk, pb, vB.x);
    bk = mix(bk, mix(uInside, uBackInk, tx.r * 0.35), vB.y);
    col = bk;
  }
  diffuseColor.rgb = col;
}`,
      )
  }
  m.customProgramCacheKey = () => 'kc-stream-ribbon-2'
  return m
}

// ------------------------------------------------------------------ scratch
const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const _c = new THREE.Vector3()
const _d = new THREE.Vector3()
const _hp = new THREE.Vector3()
const _nk = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _q2 = new THREE.Quaternion()
const _e = new THREE.Euler()
const _m = new THREE.Matrix4()
const UP = new THREE.Vector3(0, 1, 0)
const QI = new THREE.Quaternion()

// ------------------------------------------------------------------ make
export function make({ seed = 1 } = {}) {
  const root = new THREE.Group()
  root.name = 'stream'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  // ---- geometry
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(N * 2 * 3)
  const nor = new Float32Array(N * 2 * 3)
  const aT = new Float32Array(N * 2 * 2)
  const aF = new Float32Array(N * 2 * 4)
  const aB = new Float32Array(N * 2 * 2)
  const idx = []
  for (let i = 0; i < N - 1; i++) {
    const a = i * 2
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  geo.setIndex(idx)
  for (const [n, arr, sz] of [['position', pos, 3], ['normal', nor, 3], ['aT', aT, 2], ['aF', aF, 4], ['aB', aB, 2]]) {
    const at = new THREE.BufferAttribute(arr, sz)
    at.setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute(n, at)
  }
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.4)

  const Un = {
    tText: { value: textTex('main') },
    tFace: { value: faceTex(EYE0, EYE0) },
    tTip: { value: tipTex() },
    uPaper: { value: new THREE.Color(PAL.paper) },
    uInk: { value: new THREE.Color(PAL.navy) },
    uFaceInk: { value: new THREE.Color(PAL.navy) },
    uMus: { value: new THREE.Color(PAL.mustard) },
    uBack: { value: new THREE.Color(PAL.back) },
    uBackInk: { value: new THREE.Color(PAL.backInk) },
    uInside: { value: new THREE.Color(PAL.inside) },
    uRoot: { value: 0 },
    uRule: { value: 0.07 },
  }
  const tape = new THREE.Mesh(geo, ribbonMaterial(Un))
  tape.castShadow = true
  tape.name = 'tape'
  rig.add(tape)

  // per-sample working arrays
  const P = Array.from({ length: N }, () => new THREE.Vector3())
  const Bv = Array.from({ length: N }, () => new THREE.Vector3())
  const NRM = Array.from({ length: NT }, () => new THREE.Vector3())
  const T = Array.from({ length: N }, () => new THREE.Vector3())
  const HW = new Float32Array(N)
  const FU = new Float32Array(N).fill(9)
  const FV0 = new Float32Array(N).fill(9)
  const FV1 = new Float32Array(N).fill(9)
  const TIPU = new Float32Array(N).fill(-1)
  const PR = new Float32Array(N).fill(1)
  const BK0 = new Float32Array(N)
  const BK1 = new Float32Array(N)
  for (let i = 0; i < NH; i++) {
    const h = H[i]
    const j = NT + i
    FU[j] = h.fu
    FV0[j] = h.fv0
    FV1[j] = h.fv1
    PR[j] = h.h > 0.5 ? 1.9 : 1
    BK1[j] = smooth(-0.3, 0.4, h.h)
  }
  for (let i = 0; i < NT; i++) BK0[NT - 1 - i] = smooth(0.0, 0.18, i / NT)
  for (let i = NT + NH; i < N; i++) {
    BK0[i] = 1
    PR[i] = 1.3
  }
  const tailP = new Float32Array(NT * 3)
  const tailN = new Float32Array(NT * 3)

  // ---- head frame for the face parts
  const head = new THREE.Group()
  rig.add(head)
  const paperMat = new THREE.MeshToonMaterial({ color: '#ece2c8', gradientMap: toonRamp(), side: THREE.DoubleSide })
  const inkMat = new THREE.MeshBasicMaterial({ color: PAL.navy, side: THREE.DoubleSide })
  const browMat = new THREE.MeshToonMaterial({ color: PAL.navy, gradientMap: toonRamp(), side: THREE.DoubleSide })
  const zOn = (x, y, off) => Math.sqrt(Math.max(0, rFace(y) ** 2 - x * x)) + off

  // eyelids: strips of tape that slide down over the holes
  const lids = []
  const unitTop = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0)
  const unit = new THREE.PlaneGeometry(1, 1)
  for (const side of [1, -1]) {
    const g = new THREE.Group()
    const lid = new THREE.Mesh(unitTop, paperMat)
    const lash = new THREE.Mesh(unit, inkMat)
    lash.position.z = 0.001
    g.add(lid, lash)
    head.add(g)
    lids.push({ side, g, lid, lash })
  }
  // brows: loose tape flaps hinged on the band
  const BS = 8
  const browL = 0.105
  const browH = 0.034
  const brows = []
  for (const side of [1, -1]) {
    const bg = new THREE.BufferGeometry()
    const bp = new Float32Array((BS + 1) * 2 * 3)
    const bi = []
    for (let i = 0; i < BS; i++) {
      const a = i * 2
      bi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
    bg.setIndex(bi)
    bg.setAttribute('position', new THREE.BufferAttribute(bp, 3).setUsage(THREE.DynamicDrawUsage))
    const mesh = new THREE.Mesh(bg, browMat)
    mesh.frustumCulled = false
    const g = new THREE.Group()
    g.add(mesh)
    head.add(g)
    brows.push({ side, g, mesh, bp, bg })
  }
  // mouth: a dark slot cut in the band
  const MM = 24
  const mGeo = new THREE.BufferGeometry()
  const mPos = new Float32Array((MM * 2 + 1) * 3)
  const mIdx = []
  for (let i = 0; i < MM * 2; i++) mIdx.push(MM * 2, i, (i + 1) % (MM * 2))
  mGeo.setIndex(mIdx)
  mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3).setUsage(THREE.DynamicDrawUsage))
  const mouth = new THREE.Mesh(mGeo, new THREE.MeshBasicMaterial({ color: PAL.hole, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
  mouth.frustumCulled = false
  mouth.renderOrder = 2
  head.add(mouth)

  // slip: carried in the mouth
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.18), new THREE.MeshToonMaterial({ map: slipTex(), gradientMap: toonRamp(), side: THREE.DoubleSide }))
  slip.position.set(0.02, MOUTH_Y - YN - 0.085, rFace(MOUTH_Y) + 0.045)
  slip.rotation.set(-0.25, 0.1, 0.12)
  head.add(slip)

  // the cursor card at the end of the tape (two faces so text never mirrors)
  const cardGeo = new THREE.PlaneGeometry(0.12, 0.19).translate(0, 0.095, 0)
  const cardMat = new THREE.MeshBasicMaterial({ map: cardTex('solid', null, false), alphaTest: 0.5, toneMapped: false })
  const card = new THREE.Group()
  const cardF = new THREE.Mesh(cardGeo, cardMat)
  const cardB = new THREE.Mesh(cardGeo, cardMat)
  cardB.visible = false
  card.add(cardF, cardB)
  // turn the card about its own up axis to face whoever is looking
  const _cp = new THREE.Vector3()
  const _cu = new THREE.Vector3()
  const _cf = new THREE.Vector3()
  const _cr = new THREE.Vector3()
  const _cs = new THREE.Vector3()
  cardF.onBeforeRender = (_r, _s, cam) => {
    const mw = cardF.matrixWorld
    _cp.setFromMatrixPosition(mw)
    _cs.setFromMatrixScale(mw)
    _cu.setFromMatrixColumn(mw, 1).normalize()
    _cf.setFromMatrixPosition(cam.matrixWorld).sub(_cp)
    _cf.addScaledVector(_cu, -_cf.dot(_cu))
    if (_cf.lengthSq() < 1e-8) return
    _cf.normalize()
    _cr.crossVectors(_cu, _cf).normalize()
    mw.makeBasis(_cr.multiplyScalar(_cs.x), _cu.multiplyScalar(_cs.y), _cf.multiplyScalar(_cs.z))
    mw.setPosition(_cp)
  }
  rig.add(card)

  // notebook: the scroll the tail unspools
  const scroll = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.44).translate(0, -0.22, 0), new THREE.MeshToonMaterial({ map: scrollTex(), gradientMap: toonRamp(), side: THREE.DoubleSide }))
  scroll.visible = false
  rig.add(scroll)
  // point: a folded arrowhead
  const arrow = (() => {
    const L = 0.15
    const W = 0.17
    const f = 0.025
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, L, 0, 0, 0, W / 2, -f, 0, 0, 0, 0, -W / 2, -f, L, 0, 0]), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0.5, 1, 0.5, 0, 1, 0, 0.5, 0, 0, 1, 0.5]), 2))
    g.computeVertexNormals()
    return new THREE.Mesh(g, new THREE.MeshToonMaterial({ map: arrowTex(), gradientMap: toonRamp(), side: THREE.DoubleSide, alphaTest: 0.5 }))
  })()
  arrow.visible = false
  rig.add(arrow)

  let labelName = null
  let isRoot = false
  const applyState = () => {
    const r = isRoot
    const ex = !!labelName
    Un.uRoot.value = r ? 1 : 0
    Un.uInk.value.set(r ? PAL.pink : PAL.navy)
    Un.uRule.value = r ? 0.13 : 0.07
    Un.uBack.value.set(ex ? '#c99a2e' : PAL.back)
    Un.uBackInk.value.set(ex ? '#8c6914' : r ? '#b8456a' : PAL.backInk)
    Un.tText.value = textTex(labelName || 'main')
  }
  applyState()

  const fig = {
    id: 'ribbon',
    root,
    rig,
    crown: new THREE.Vector3(),
    parts: { tape, head, card, lids, brows, mouth, slip, scroll, arrow },
    exec(name) {
      name = name || null
      if (name === labelName) return
      labelName = name
      applyState()
    },
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      const scale = o.scale ?? 1
      rig.scale.setScalar(Math.max(1e-4, scale) * S0)
      const r = !!o.root
      if (r !== isRoot) {
        isRoot = r
        applyState()
      }

      // ---- intent: emote, then poses on top
      const E = mixEmote(o.emote)
      const EB = E.body
      const body = { ...BODY0, lean: EB.lean, side: EB.side, twist: EB.twist, sq: EB.sq, hx: EB.hx, hz: EB.hz, pop: EB.pop }
      const curl = { ...E.curl }
      const pose = { ...weights(o.pose, 'idle') }
      if (o.notebook != null) pose.notebook = Math.max(o.notebook, pose.notebook ?? 0)
      const tailW = {}
      for (const [k, w] of Object.entries(pose)) {
        const p = POSE[k]
        if (!p || !w) continue
        for (const j of Object.keys(BODY0)) if (p[j] != null) body[j] += (p[j] - BODY0[j]) * w
        if (p.curl) {
          const cw = (p.cw ?? 1) * w
          for (const j of CURLK) curl[j] = lerp(curl[j], p.curl[j] ?? CURL0[j], cw)
        }
        if (p.tail) tailW[p.tail] = (tailW[p.tail] || 0) + w
      }
      // little motions, by time
      const ph0 = seed * 1.37
      if (pose.wave) {
        curl.az += Math.sin(t * 7.5) * 0.8 * pose.wave
        curl.loop += Math.sin(t * 7.5 + 1) * 1.2 * pose.wave
      }
      curl.a0 += Math.sin(t * 1.3 + ph0) * 3
      curl.k2 += Math.sin(t * 0.9 + ph0 * 2) * 0.8
      body.sq += (Math.sin(t * 2.1 + seed) * 0.5 + 0.5) * 0.012
      {
        const hb = Math.abs(Math.sin(t * 5.2 + seed))
        body.sq += EB.bounce * hb
        body.pop += EB.bounce * 0.6 * Math.sin(t * 10.4 + seed - 1.2)
        curl.a0 += EB.bounce * 120 * Math.sin(t * 10.4 + seed - 2.2)
        body.side += EB.shiver * Math.sin(t * 31 + seed) * 0.014
        body.hz += EB.shiver * Math.sin(t * 27 + seed) * 0.02
        const j = Math.exp(-((t % 4) * 2.5))
        body.sq += EB.jolt * j
        body.pop += EB.jolt * j * 0.6
      }
      body.hz += Math.sin(t * 0.7 + seed * 2) * 0.025
      body.hy += Math.sin(t * 0.43 + seed) * 0.05

      // walk: one springy hop per stride; squash on landing, stretch on take-off
      let hop = 0
      const walking = o.walk != null
      let wp = 0
      if (walking) {
        wp = o.walk - Math.floor(o.walk)
        const P2 = Math.PI * 2
        body.sq *= 0.98 + 0.1 * Math.cos(P2 * (wp - 0.1))
        hop = 0.1 * Math.pow(Math.max(0, Math.sin(P2 * wp)), 0.8)
        body.pop += -0.04 * Math.sin(P2 * (wp - 0.18))
        body.lean += 0.14
        body.twist += Math.sin(P2 * wp) * 0.06
        body.hx += 0.05 * Math.sin(P2 * (wp - 0.3))
        curl.a0 += 14 * Math.sin(P2 * (wp - 0.35))
      }

      // ---- look: the whole head turns on the thin neck
      let yaw = body.hy
      let pitch = body.hx
      if (o.look) {
        root.updateMatrixWorld(true)
        _a.copy(o.look)
        rig.worldToLocal(_a)
        _a.y -= HEAD_Y
        const lw = o.lookWeight ?? 1
        yaw += THREE.MathUtils.clamp(Math.atan2(_a.x, _a.z), -1.3, 1.3) * lw
        pitch += THREE.MathUtils.clamp(-Math.atan2(_a.y, Math.hypot(_a.x, _a.z)), -0.5, 0.45) * lw * 0.8
      }

      // ---- frames
      const sq = body.sq
      const rs = (1 + (1 - sq) * 0.7) * EB.tight
      const qBody = new THREE.Quaternion().setFromEuler(_e.set(body.lean, body.twist, body.side, 'YXZ'))
      const qHead = new THREE.Quaternion().setFromEuler(_e.set(pitch, yaw, body.hz, 'YXZ'))
      const qHeadW = qBody.clone().multiply(qHead)
      const neckW = new THREE.Vector3(0, YN * sq + body.pop, 0).applyQuaternion(qBody)
      neckW.y += hop
      const headXf = (p, out) => out.copy(p).sub(_nk.set(0, YN, 0)).applyQuaternion(qHeadW).add(neckW)
      const bodyXf = (p, out, yRest) => {
        _q.slerpQuaternions(QI, qBody, Math.min(1, Math.max(0, yRest) / YN))
        out.set(p.x * rs, p.y * sq, p.z * rs).applyQuaternion(_q)
        out.y += hop * Math.min(1, Math.max(0, yRest) / 0.2)
        return _q
      }

      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)

      // ---- the helix
      const i0 = NT
      for (let i = 0; i < NH; i++) {
        const h = H[i]
        const s = Math.sin(h.th)
        const c = Math.cos(h.th)
        const swell = h.h < -1 ? 1 + 0.05 * Math.sin(h.y * 10 - t * 3.2 + seed) * smooth(0.05, 0.3, h.y) * (1 - smooth(0.7, 0.9, h.y)) : 1
        const y = h.y - (h.jaw ? h.jaw * talk * JAW : 0)
        _a.set(h.r * swell * s, y, h.r * swell * c)
        _b.set(s * h.a, 1, c * h.a).normalize()
        const hw = smooth(YN - 0.08, YN + 0.1, h.y)
        if (hw < 1) {
          bodyXf(_a, _c, h.y)
          _q2.copy(_q)
        }
        if (hw > 0) {
          headXf(_a, _hp)
          if (hw < 1) {
            _c.lerp(_hp, hw)
            _q2.slerp(qHeadW, hw)
          } else {
            _c.copy(_hp)
            _q2.copy(qHeadW)
          }
        }
        P[i0 + i].copy(_c)
        Bv[i0 + i].copy(_b).applyQuaternion(_q2)
        HW[i0 + i] = h.w / 2
      }

      // ---- bridge + quiff, in rest head space, then into place
      const hEnd = H[NH - 1]
      const pE = new THREE.Vector3(hEnd.r * Math.sin(hEnd.th), hEnd.y, hEnd.r * Math.cos(hEnd.th))
      const tE = new THREE.Vector3(Math.cos(hEnd.th), 0, -Math.sin(hEnd.th))
      const bE = new THREE.Vector3(Math.sin(hEnd.th) * hEnd.a, 1, Math.cos(hEnd.th) * hEnd.a).normalize()
      const az = curl.az
      const f = new THREE.Vector3(Math.sin(az), 0, Math.cos(az))
      const nb = new THREE.Vector3(-Math.cos(az), 0, Math.sin(az))
      const Rr = new THREE.Vector3(f.x * 0.06, hEnd.y + 0.025, f.z * 0.06 + 0.03)
      const a0 = THREE.MathUtils.degToRad(curl.a0)
      const tC = f.clone().multiplyScalar(Math.cos(a0)).addScaledVector(UP, Math.sin(a0))
      const b0 = NT + NH
      const bIn = new THREE.Vector3().crossVectors(nb, tC).normalize()
      const L = pE.distanceTo(Rr) * 1.4
      for (let i = 0; i < NB; i++) {
        const u = (i + 1) / (NB + 1)
        const u2 = u * u
        const u3 = u2 * u
        _c.copy(pE).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(tE, (u3 - 2 * u2 + u) * L).addScaledVector(Rr, -2 * u3 + 3 * u2).addScaledVector(tC, (u3 - u2) * L)
        headXf(_c, P[b0 + i])
        Bv[b0 + i].copy(bE).lerp(bIn, smooth(0, 1, u)).normalize().applyQuaternion(qHeadW)
        HW[b0 + i] = lerp(hEnd.w / 2, 0.038, smooth(0, 1, u))
      }
      const c0 = NT + NH + NB
      const Lc = curl.L
      const ds = Lc / (NC - 1)
      const Tc = tC.clone()
      const bc = nb.clone()
      _c.copy(Rr)
      for (let i = 0; i < NC; i++) {
        const s = i / (NC - 1)
        headXf(_c, P[c0 + i])
        Bv[c0 + i].crossVectors(bc, Tc).normalize().applyQuaternion(qHeadW)
        const fromEnd = Lc - s * Lc
        HW[c0 + i] = lerp(0.038, 0.062, smooth(TIP_M * 1.6, TIP_M * 0.8, fromEnd))
        TIPU[c0 + i] = fromEnd <= TIP_M ? 1 - fromEnd / TIP_M : -1
        const lw = Math.max(0.1, curl.lw)
        const e0 = curl.ls - lw / 2
        const e1 = curl.ls + lw / 2
        const dl = (smooth(e0, e0 + 0.08, s) * (1 - smooth(e1 - 0.08, e1, s)) * curl.loop) / ((lw - 0.08) * Lc)
        const k = lerp(curl.k0, curl.k2, s) - dl
        Tc.applyAxisAngle(bc, -k * ds)
        _c.addScaledVector(Tc, ds)
      }

      // ---- the tail: blend the pose paths (base -> tip), then into place
      let tw = 0
      for (const w of Object.values(tailW)) tw += w
      const restW = Math.max(0, 1 - tw)
      const wsum = restW + tw
      tailP.fill(0)
      tailN.fill(0)
      const addPath = (key, w) => {
        if (w <= 0) return
        const tp = TAILP[key]
        for (let i = 0; i < NT * 3; i++) {
          tailP[i] += (tp.P[i] * w) / wsum
          tailN[i] += (tp.N[i] * w) / wsum
        }
      }
      addPath('rest', restW)
      for (const [k, w] of Object.entries(tailW)) addPath(k, w)
      for (let i = 0; i < NT; i++) {
        const s = (i + 1) / NT
        const tip = s * s
        _a.set(tailP[i * 3], tailP[i * 3 + 1], tailP[i * 3 + 2])
        if (pose.knock) _a.z += Math.max(0, Math.sin(t * 11)) * 0.1 * tip * pose.knock
        if (pose.type) _a.y += Math.sin(t * 23 + s * 9) * 0.02 * tip * pose.type
        if (pose.point) _a.y += Math.sin(t * 2.2 + seed) * 0.01 * tip * pose.point
        if (walking) {
          _a.x += Math.sin(Math.PI * 2 * wp * 2 - s * 6) * 0.08 * s * restW
          _a.z -= 0.12 * s * restW
        } else if (restW > 0) {
          _a.x += Math.sin(t * 0.8 + s * 5 + seed) * 0.02 * s * restW
        }
        _a.y = Math.max(_a.y, 0.006)
        const j = NT - 1 - i
        const q = bodyXf(_a, P[j], Math.min(_a.y, 0.3))
        NRM[j].set(tailN[i * 3], tailN[i * 3 + 1], tailN[i * 3 + 2]).applyQuaternion(q)
        HW[j] = lerp(0.062, 0.04, s)
      }

      // ---- write the strip
      let Ucum = 0
      const flow = t * 0.09
      for (let i = 0; i < N; i++) {
        const tt = T[i].copy(P[Math.min(N - 1, i + 1)]).sub(P[Math.max(0, i - 1)])
        if (tt.lengthSq() < 1e-10) tt.set(0, 1, 0)
        tt.normalize()
        const b = Bv[i]
        if (i < NT) {
          // the tail: width from the face direction it wants to show
          _d.copy(NRM[i]).addScaledVector(tt, -NRM[i].dot(tt))
          if (_d.lengthSq() > 1e-4) b.copy(_d.normalize()).cross(tt)
          else if (i) b.copy(Bv[i - 1])
          else b.set(0, 1, 0)
        }
        b.addScaledVector(tt, -b.dot(tt)).normalize()
        if (i) Ucum += (P[i].distanceTo(P[i - 1]) / W0) * PR[i]
        const hw = HW[i]
        const p = P[i]
        const o6 = i * 6
        pos[o6] = p.x - b.x * hw
        pos[o6 + 1] = p.y - b.y * hw
        pos[o6 + 2] = p.z - b.z * hw
        pos[o6 + 3] = p.x + b.x * hw
        pos[o6 + 4] = p.y + b.y * hw
        pos[o6 + 5] = p.z + b.z * hw
        _a.copy(tt).cross(b).normalize()
        nor[o6] = nor[o6 + 3] = _a.x
        nor[o6 + 1] = nor[o6 + 4] = _a.y
        nor[o6 + 2] = nor[o6 + 5] = _a.z
        const u = Ucum / REP - flow
        const o4 = i * 4
        const rows = (hw * PR[i]) / W0
        aT[o4] = u
        aT[o4 + 1] = 0.75 - rows
        aT[o4 + 2] = u
        aT[o4 + 3] = 0.75 + rows
        const o8 = i * 8
        aF[o8] = aF[o8 + 4] = FU[i]
        aF[o8 + 1] = FV0[i]
        aF[o8 + 5] = FV1[i]
        aF[o8 + 2] = aF[o8 + 6] = TIPU[i]
        aF[o8 + 3] = 0
        aF[o8 + 7] = 1
        aB[o4] = aB[o4 + 2] = BK0[i]
        aB[o4 + 1] = aB[o4 + 3] = BK1[i]
      }
      for (const n of ['position', 'normal', 'aT', 'aF', 'aB']) geo.attributes[n].needsUpdate = true

      // ---- head frame
      head.position.copy(neckW)
      head.quaternion.copy(qHeadW)

      // ---- eyes: holes by expression (cached canvas), tape lids, flap brows
      const ft = faceTex(E.eyeL, E.eyeR)
      if (Un.tFace.value !== ft) Un.tFace.value = ft
      const blink = Math.max(blinkAt(t, seed), o.blink || 0)
      for (const L of lids) {
        const e = L.side > 0 ? E.eyeL : E.eyeR
        const ld = L.side > 0 ? E.lidL : E.lidR
        const close = e.cres > 0.5 ? Math.max(0, blink - 0.3) : Math.max(ld.close, blink)
        const x = L.side * EYE_X * FACE_M
        const Wl = e.rx * FACE_M * 2 * 1.18
        const Hl = e.ry * FACE_M * 2 * 1.08
        L.g.position.set(x, EYE_YM - YN, zOn(x, EYE_YM, 0.004))
        L.g.rotation.set(0, Math.asin(x / rFace(EYE_YM)), ld.tilt * L.side, 'YXZ')
        L.g.visible = close > 0.02
        L.lid.scale.set(Wl, Math.max(1e-3, Hl * close), 1)
        L.lid.position.y = Hl / 2
        L.lash.scale.set(Wl * 1.04, 0.013, 1)
        L.lash.position.y = Hl / 2 - Hl * close
      }
      for (const Bw of brows) {
        const e = Bw.side > 0 ? E.eyeL : E.eyeR
        const br = Bw.side > 0 ? E.browL : E.browR
        const x = Bw.side * (EYE_X * FACE_M + 0.004)
        const y = EYE_YM + (e.ry + 0.1 + br.y) * FACE_M
        Bw.g.position.set(x, y - YN, zOn(x, y, 0.004))
        Bw.g.rotation.set(0, Math.asin(x / rFace(y)), br.tilt * Bw.side, 'YXZ')
        const bp = Bw.bp
        for (let i = 0; i <= BS; i++) {
          const xn = (i / BS) * 2 - 1
          const xx = xn * browL * 0.5
          const inn = (1 - xn * Bw.side) / 2
          const ang = Math.max(0, br.lift + br.liftIn * inn * inn)
          const y0 = br.arch * 0.012 * (1 - xn * xn)
          const z0 = Math.max(0, br.curl) * 0.045 * Math.pow(Math.max(0, xn * Bw.side), 2) + Math.max(0, -br.curl) * 0.02 * (1 - xn * xn)
          const o6 = i * 6
          bp[o6] = xx
          bp[o6 + 1] = y0
          bp[o6 + 2] = z0
          bp[o6 + 3] = xx
          const hh = browH * (0.45 + 0.55 * Math.pow(inn, 0.7))
          bp[o6 + 4] = y0 + hh * Math.cos(ang)
          bp[o6 + 5] = z0 + hh * Math.sin(ang)
        }
        Bw.bg.attributes.position.needsUpdate = true
      }

      // ---- mouth: a dark slot; talk opens it (a wide D) and drops the chin
      {
        const M = E.mouth
        const open = Math.max(M.o, talk)
        const mw = M.mw + open * 0.016 + Math.max(0, M.c) * 0.006
        const Hh = open * 0.06
        for (let i = 0; i < MM; i++) {
          const xn = (i / (MM - 1)) * 2 - 1
          const x = xn * mw + M.side
          const yu = M.c * 0.03 * (xn * xn - 0.35) + M.tilt * 0.03 * xn
          const th = 0.0045 * (1 - 0.6 * xn * xn) + Hh * Math.pow(Math.max(0, 1 - xn * xn), 0.7)
          const yl = yu - th - (Math.abs(xn) < 1 ? 0 : 0)
          const yU = yu + 0.0045 * (1 - 0.6 * xn * xn)
          const a = i * 3
          const b = (MM * 2 - 1 - i) * 3
          const yy = MOUTH_Y - talk * JAW
          mPos[a] = x
          mPos[a + 1] = yy + yU - YN
          mPos[a + 2] = zOn(x, yy, 0.003)
          mPos[b] = x
          mPos[b + 1] = yy + yl - YN
          mPos[b + 2] = zOn(x, yy + yl, 0.003)
        }
        const cI = MM * 2 * 3
        mPos[cI] = M.side
        mPos[cI + 1] = MOUTH_Y - talk * JAW - Hh * 0.45 - YN
        mPos[cI + 2] = zOn(M.side, MOUTH_Y, 0.003)
        mGeo.attributes.position.needsUpdate = true
      }
      slip.visible = (o.slip ?? 0) > 0.5

      // ---- the card: stands on the end of the tape
      {
        const pT = P[N - 1]
        _a.copy(P[N - 1]).sub(P[N - 3]).normalize()
        const up = _b.copy(_a).addScaledVector(UP, 0.55).normalize()
        const fwd = _c.set(0, 0, 1).applyQuaternion(qHeadW)
        fwd.addScaledVector(up, -fwd.dot(up))
        if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, 1)
        fwd.normalize()
        const right = _d.copy(up).cross(fwd).normalize()
        _m.makeBasis(right, up, fwd)
        card.quaternion.setFromRotationMatrix(_m)
        card.position.copy(pT).addScaledVector(up, -0.012)
        const cs = Math.min(1.5, Math.pow(Math.max(0.3, scale), -0.65))
        card.scale.setScalar(cs)
        const on = Math.floor((t + 0.25) * 2) % 2 === 0
        let mode = 'hollow'
        if (labelName) mode = 'prog'
        else if (isRoot) mode = o.cursor && !on ? 'hollow' : 'root'
        else if (o.cursor) mode = on ? 'solid' : 'hollow'
        const tx = cardTex(mode, labelName, isRoot)
        if (cardMat.map !== tx) cardMat.map = tx
        fig.crown.copy(pT).addScaledVector(up, 0.19 * cs + 0.04)
      }

      // ---- the tail's props: arrowhead (point), scroll (notebook)
      {
        const pw = Math.min(1, pose.point || 0)
        arrow.visible = pw > 0.3
        if (arrow.visible) {
          _a.copy(P[0]).sub(P[2]).normalize()
          _b.copy(Bv[0])
          _c.copy(_a).cross(_b).normalize()
          _m.makeBasis(_a, _b, _c)
          arrow.quaternion.setFromRotationMatrix(_m)
          arrow.position.copy(P[0]).addScaledVector(_a, -0.01)
          arrow.scale.setScalar(pw)
        }
        const nw = Math.min(1, pose.notebook || 0)
        scroll.visible = nw > 0.05
        if (scroll.visible) {
          const k = Math.round(NT * 0.12)
          _a.copy(P[0]).sub(P[k]).setY(0)
          if (_a.lengthSq() < 1e-6) _a.set(1, 0, 0)
          _a.normalize()
          _c.copy(_a).cross(UP).negate()
          _m.makeBasis(_a, UP, _c)
          scroll.quaternion.setFromRotationMatrix(_m)
          scroll.position.copy(P[Math.round(k / 2)]).addScaledVector(UP, -0.05)
          scroll.scale.set(1, nw, 1)
        }
      }

      fig.crown.y = Math.max(fig.crown.y, P[NT + NH - 1].y + 0.05)
      rig.localToWorld(fig.crown)
    },
  }
  fig.set({ t: 0 })
  return fig
}
