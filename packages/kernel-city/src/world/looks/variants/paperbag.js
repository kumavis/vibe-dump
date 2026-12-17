// Variant: PAPER BAG. The detective is a brown kraft-paper bag puppet with no
// legs and no costume: the bag itself is the actor. It stands on its pinked hem,
// bulges where the puppeteer's hand is inside, travels in little squash-hops,
// crumples when she worries and smooths out flat and tall when she's set on
// something.
//
// The folded bag bottom is her head flap and the fold is her mouth: on every
// word the flap lifts on its crease like a real paper-bag puppet's, showing a
// navy mouth and tongue on the bag beneath and a row of paper teeth under the
// flap, while the whole bag leans into the line so she keeps eye contact.
//
// The face is scissor-cut and lopsided: irregular eye ovals (the left one
// bigger and tilted) with glued pupil discs and a paper chip for a highlight,
// kraft lids clipped to each eye's own cut edge, brows that spring off the bag
// on paper tabs when she's surprised, torn pink tissue blush, and a folded paper
// nose that stands off the flap. Happy squeezes the eyes into cut navy arches.
//
// Her prompt: a big rubber-stamped "$" under the flap, and the cursor is a
// mustard card tucked into her mouth line like a bookmark; it flips over to its
// hollow back to blink. Under sudo both are re-inked pink and the stamp reads
// "#". Her .bash_history is a till receipt she feeds out of her mouth, holds out
// at arm's length and reads; it spills round her hem on the floor.
//
// exec(name): the forked copy is relabelled like a shop's printed bag, a
// mustard band label printed with the program's name that wraps round the
// front corners onto the side gussets, so it still reads side-on.
import * as THREE from 'three'
import { toonRamp, hash, blinkAt, INK } from '../../rig.js'

export const meta = {
  id: 'paperbag',
  name: 'Paper Bag',
  order: 23,
  pitch:
    'No body, no legs: a kraft paper-bag puppet that hops on its pinked hem. The folded bag bottom is her face and its crease her mouth, flapping on every word. A lopsided scissor-cut face (glued pupil discs, tissue blush, a folded nose that stands off the paper), brows that spring off the bag on tabs, a big "$" rubber stamp, and a mustard cursor card tucked in her mouth that flips to blink. She crumples when worried and reads her history off a till receipt.',
}

const C = {
  kraft: '#c8955c',
  kraftArm: '#b17a43',
  kraftTop: '#b98549',
  kraftBack: '#e2bb88',
  navy: '#1F2A44',
  pink: '#FF4F7B',
  teal: '#0E9C9A',
  mustard: '#E7B03A',
  cream: '#fbf5e6',
  white: '#fffdf6',
  tongue: '#e8566a',
  tissue: '#ff7f9c',
  cavity: '#172036',
  sweat: '#7fd3df',
  brass: '#e9bb4f',
}

// ---------------------------------------------------------------- dimensions
const W = 0.72 // bag width at the hem
const D = 0.46 // bag depth
const HB = 1.62 // hem to the top fold
const FH = 0.44 // head flap height
const FW = W * 0.95 // flap width
const MOUTH = HB - FH // the fold edge
const GUS = 0.075 // side gusset pleat depth
const TD = 0.042 // hem tooth depth
const SH_Y = 0.97 // shoulder (arm pin) height
const SH_Z = D / 2 - 0.1
const BROWY = -0.07 // brow centre on the flap, below its top edge
const EYEY = -0.214

// the bag's width profile: hem 1.0, a hand-bulge of 1.05 just under the fold,
// narrowing to 0.9 at the top
const WKEYS = [[0, 1.0], [0.2, 0.95], [0.62, 1.07], [1, 0.87]]
function wf(y) {
  const u = THREE.MathUtils.clamp(y / HB, 0, 1)
  for (let i = 1; i < WKEYS.length; i++) {
    const [u0, w0] = WKEYS[i - 1]
    const [u1, w1] = WKEYS[i]
    if (u <= u1) {
      const k = (u - u0) / (u1 - u0)
      return w0 + (w1 - w0) * (0.5 - 0.5 * Math.cos(Math.PI * k))
    }
  }
  return WKEYS[WKEYS.length - 1][1]
}
// the wrist: the puppeteer's hand bends the bag forward between BY0 and BY1;
// everything above BY1 rides rigidly on top
const BY0 = 0.84
const BY1 = 1.12
function bendYZ(y, z, th) {
  const s = y - BY0
  if (s <= 0 || Math.abs(th) < 1e-4) return [y, z, 0]
  const L = BY1 - BY0
  const k = th / L
  const r = 1 / k
  const sc = Math.min(s, L)
  const ph = sc * k
  const ex = s - sc
  return [BY0 + (r - z) * Math.sin(ph) + ex * Math.cos(ph), r - (r - z) * Math.cos(ph) + ex * Math.sin(ph), ph]
}
const BEND_GLSL = `
  float bendPh = 0.0;
  {
    float s = position.y - ${BY0.toFixed(4)};
    if (s > 0.0 && abs(uBend) > 1e-4) bendPh = min(s, ${(BY1 - BY0).toFixed(4)}) * uBend / ${(BY1 - BY0).toFixed(4)};
  }
`
function bendify(mat, uni, crum) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBend = uni
    sh.uniforms.uCrumple = crum
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'uniform float uBend;\nuniform float uCrumple;\nvoid main() {\n' + BEND_GLSL)
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        objectNormal.yz = vec2(objectNormal.y * cos(bendPh) - objectNormal.z * sin(bendPh), objectNormal.y * sin(bendPh) + objectNormal.z * cos(bendPh));`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          // mood crumple: sharp creases pushed in and out, radially, so the
          // duplicated corner vertices move together and the hem stays put
          vec3 p = position;
          float c1 = 1.0 - abs(sin(p.x * 23.0 + p.y * 17.0 + p.z * 9.0));
          float c2 = 1.0 - abs(sin(p.y * 29.0 - p.x * 13.0 + p.z * 21.0 + 1.7));
          float c3 = sin(p.x * 41.0 - p.y * 37.0 + p.z * 31.0);
          float c = (c1 * c1 - c2 * c2) * 0.8 + c3 * 0.35;
          vec2 rd = normalize(vec2(p.x, p.z * 1.6) + 1e-4);
          float hem = smoothstep(0.02, 0.18, p.y);
          transformed.xz += rd * c * uCrumple * hem;
        }
        if (abs(bendPh) > 1e-5) {
          float L = ${(BY1 - BY0).toFixed(4)};
          float s = position.y - ${BY0.toFixed(4)};
          float r = L / uBend;
          float sc = min(s, L);
          float ex = s - sc;
          float z = transformed.z;
          transformed.y = ${BY0.toFixed(4)} + (r - z) * sin(bendPh) + ex * cos(bendPh);
          transformed.z = r - (r - z) * cos(bendPh) + ex * sin(bendPh);
        }`,
      )
  }
  mat.customProgramCacheKey = () => 'paperbag-bend'
  return mat
}
// the six corners of the bag's cross-section at height y (x, z)
function section(y) {
  const f = wf(y)
  const a = (W * f) / 2
  const b = D / 2
  const g = GUS * f
  return [
    new THREE.Vector2(-a, b),
    new THREE.Vector2(a, b),
    new THREE.Vector2(a - g, 0),
    new THREE.Vector2(a, -b),
    new THREE.Vector2(-a, -b),
    new THREE.Vector2(-a + g, 0),
  ]
}

// ---------------------------------------------------------------- materials
const _mats = new Map()
function paper(color, { map = null, side = THREE.FrontSide, basic = false, transparent = false, opacity = 1 } = {}) {
  const key = `${color}|${map ? map.uuid : ''}|${side}|${basic}|${transparent}|${opacity}`
  if (!_mats.has(key)) {
    const o = { color, map, side, transparent, opacity, depthWrite: !transparent }
    _mats.set(key, basic ? new THREE.MeshBasicMaterial({ ...o, toneMapped: false }) : new THREE.MeshToonMaterial({ ...o, gradientMap: toonRamp() }))
  }
  return _mats.get(key)
}
const inkBack = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })

// ---------------------------------------------------------------- textures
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
function fit(t, x0, x1, y0, y1) {
  t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0))
  t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0))
  return t
}
function grunge(g, w, h, n, seed) {
  g.save()
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < n; i++) {
    const x = hash(i * 1.37 + seed) * w
    const y = hash(i * 2.11 + seed * 3.7) * h
    const r = 0.6 + hash(i * 0.73 + seed * 1.9) * 2.6
    g.globalAlpha = 0.35 + hash(i * 5.3 + seed) * 0.65
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}
function fibres(g, w, h, n, seed) {
  for (let i = 0; i < n * 10; i++) {
    const v = 196 + Math.floor(hash(i * 3.1 + 9 + seed) * 59)
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`
    g.fillRect(hash(i * 1.7 + seed) * w, hash(i * 2.3 + 5 + seed) * h, 1 + hash(i * 0.7) * 2, 1 + hash(i * 0.9) * 1.2)
  }
  g.lineWidth = 1
  for (let i = 0; i < n; i++) {
    const x = hash(i * 4.1 + 1 + seed) * w
    const y = hash(i * 5.3 + 2 + seed) * h
    const a = hash(i * 6.7 + 3) * Math.PI
    const l = 4 + hash(i * 7.9) * 12
    g.strokeStyle = `rgba(120,80,40,${0.12 + hash(i * 8.3) * 0.16})`
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
}

// small tiling kraft for cut pieces
let _kraft
function kraftTex() {
  if (_kraft) return _kraft
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#f1f1f1'
  g.fillRect(0, 0, 256, 256)
  fibres(g, 256, 256, 260, 0)
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2.6, 2.6)
  return (_kraft = t)
}

// the bag's own skin, unwrapped once round the perimeter (u) and up (v):
// fibre, the flat-pack crease, and four big diagonal crumple creases
const BIG_CREASES = [
  // [u0, v0, u1, v1, strength]  (front panel is u 0 .. ~0.29)
  [0.02, 0.2, 0.21, 0.46, 1],
  [0.13, 0.05, 0.27, 0.31, -0.8],
  [0.36, 0.5, 0.55, 0.18, 0.9],
  [0.7, 0.12, 0.86, 0.44, -1],
]
let _bagTex
function bagTex() {
  if (_bagTex) return _bagTex
  const Wc = 1024
  const Hc = 640
  const [c, g] = canvas(Wc, Hc)
  g.fillStyle = '#f1f1f1'
  g.fillRect(0, 0, Wc, Hc)
  fibres(g, Wc, Hc, 1600, 11)
  const P = (u, v) => [u * Wc, (1 - v) * Hc]
  // flat-pack crease
  g.fillStyle = 'rgba(120,78,36,0.35)'
  g.fillRect(0, P(0, 0.2)[1], Wc, 3)
  g.fillStyle = 'rgba(255,255,255,0.4)'
  g.fillRect(0, P(0, 0.2)[1] + 3, Wc, 2)
  for (const [u0, v0, u1, v1] of BIG_CREASES) {
    const [x0, y0] = P(u0, v0)
    const [x1, y1] = P(u1, v1)
    g.lineCap = 'round'
    g.strokeStyle = 'rgba(110,70,30,0.32)'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 - 4)
    g.lineTo(x1, y1)
    g.stroke()
    g.strokeStyle = 'rgba(255,255,255,0.35)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(x0 + 3, y0 + 2)
    g.lineTo((x0 + x1) / 2 + 9, (y0 + y1) / 2 - 2)
    g.lineTo(x1 + 3, y1 + 2)
    g.stroke()
  }
  return (_bagTex = tex(c))
}
// matching normal map: the four big creases plus a scatter of small crumples
let _bagNrm
function bagNormal() {
  if (_bagNrm) return _bagNrm
  const NX = 512
  const NY = 320
  const H = new Float32Array(NX * NY)
  const line = (x0, y0, x1, y1, amp, wdt) => {
    const dx = x1 - x0
    const dy = y1 - y0
    const len = Math.hypot(dx, dy)
    const nx = dx / len
    const ny = dy / len
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - wdt))
    const maxX = Math.min(NX - 1, Math.ceil(Math.max(x0, x1) + wdt))
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - wdt))
    const maxY = Math.min(NY - 1, Math.ceil(Math.max(y0, y1) + wdt))
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0
        const py = y - y0
        const along = px * nx + py * ny
        if (along < 0 || along > len) continue
        const across = Math.abs(-px * ny + py * nx)
        if (across > wdt) continue
        const fall = Math.sin((along / len) * Math.PI) ** 0.5
        H[y * NX + x] += amp * (1 - across / wdt) * fall
      }
  }
  for (let k = 0; k < 70; k++) {
    const cx = hash(k * 3.3 + 1) * NX
    const cy = hash(k * 4.7 + 2) * NY
    const a = hash(k * 5.9 + 3) * Math.PI
    const l = 14 + hash(k * 6.1) * 50
    line(cx - Math.cos(a) * l, cy - Math.sin(a) * l, cx + Math.cos(a) * l, cy + Math.sin(a) * l, (hash(k * 7.3) > 0.5 ? 1 : -1) * (0.4 + hash(k * 8.9) * 0.7), 3 + hash(k * 9.7) * 6)
  }
  for (const [u0, v0, u1, v1, s] of BIG_CREASES) line(u0 * NX, (1 - v0) * NY, u1 * NX, (1 - v1) * NY, 2.4 * s, 7)
  line(0, 0.8 * NY, NX, 0.8 * NY, -1.6, 4)
  const [c, g] = canvas(NX, NY)
  const img = g.createImageData(NX, NY)
  const at = (x, y) => H[Math.min(NY - 1, Math.max(0, y)) * NX + Math.min(NX - 1, Math.max(0, x))]
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      const hx = at(x + 1, y) - at(x - 1, y)
      const hy = at(x, y + 1) - at(x, y - 1)
      const v = new THREE.Vector3(-hx * 1.2, hy * 1.2, 1).normalize()
      const i = (y * NX + x) * 4
      img.data[i] = (v.x * 0.5 + 0.5) * 255
      img.data[i + 1] = (v.y * 0.5 + 0.5) * 255
      img.data[i + 2] = (v.z * 0.5 + 0.5) * 255
      img.data[i + 3] = 255
    }
  g.putImageData(img, 0, 0)
  return (_bagNrm = new THREE.CanvasTexture(c))
}

// the head flap's face: kraft with the folded bag-bottom printed faintly on it
let _flapTex
function flapTex() {
  if (_flapTex) return _flapTex
  const [c, g] = canvas(512, 420)
  g.fillStyle = '#f1f1f1'
  g.fillRect(0, 0, 512, 420)
  fibres(g, 512, 420, 320, 5)
  g.strokeStyle = 'rgba(110,70,30,0.28)'
  g.lineWidth = 4
  const seam = 420 * 0.66
  g.beginPath()
  g.moveTo(14, 10)
  g.lineTo(110, seam)
  g.lineTo(402, seam)
  g.lineTo(498, 10)
  g.stroke()
  const gr = g.createLinearGradient(0, 380, 0, 420)
  gr.addColorStop(0, 'rgba(90,55,25,0)')
  gr.addColorStop(1, 'rgba(90,55,25,0.35)')
  g.fillStyle = gr
  g.fillRect(0, 380, 512, 40)
  return (_flapTex = fit(tex(c), -FW / 2, FW / 2, -FH, 0))
}

let _cavTex
function cavityTex() {
  if (_cavTex) return _cavTex
  const [c, g] = canvas(512, 384)
  const gr = g.createLinearGradient(0, 0, 0, 384)
  gr.addColorStop(0, '#0b0f1c')
  gr.addColorStop(1, C.cavity)
  g.fillStyle = gr
  g.beginPath()
  g.roundRect(14, 0, 484, 384, [0, 0, 60, 60])
  g.fill()
  g.fillStyle = C.tongue
  g.beginPath()
  g.ellipse(256, 384, 150, 130, 0, Math.PI, 0)
  g.fill()
  g.strokeStyle = 'rgba(120,20,45,0.6)'
  g.lineWidth = 8
  g.beginPath()
  g.moveTo(256, 384)
  g.lineTo(256, 300)
  g.stroke()
  return (_cavTex = tex(c))
}
let _palTex
function palateTex() {
  if (_palTex) return _palTex
  const [c, g] = canvas(512, 420)
  g.fillStyle = '#2a1d33'
  g.fillRect(0, 0, 512, 420)
  g.strokeStyle = 'rgba(232,86,106,0.35)'
  g.lineWidth = 10
  for (let i = 0; i < 4; i++) {
    g.beginPath()
    g.ellipse(256, 290 - i * 50, 170 - i * 22, 40, 0, Math.PI * 1.05, Math.PI * 1.95)
    g.stroke()
  }
  // scissor-cut teeth, not quite even
  g.fillStyle = C.white
  const n = 9
  for (let i = 0; i < n; i++) {
    const x = 34 + (i / n) * 444
    const w = 444 / n - 5
    const h = 46 + hash(i * 2.7) * 22
    g.beginPath()
    g.moveTo(x, 420)
    g.lineTo(x + 2, 420 - h)
    g.lineTo(x + w - 1, 420 - h + 6 * (hash(i * 1.3) - 0.5))
    g.lineTo(x + w, 420)
    g.fill()
  }
  return (_palTex = tex(c))
}
const _stamp = {}
function stampTex(ch, color) {
  const key = ch + color
  if (_stamp[key]) return _stamp[key]
  const [c, g] = canvas(256, 256)
  g.strokeStyle = g.fillStyle = color
  g.lineWidth = 13
  g.beginPath()
  g.roundRect(12, 12, 232, 232, 34)
  g.stroke()
  g.lineWidth = 5
  g.beginPath()
  g.roundRect(34, 34, 188, 188, 20)
  g.stroke()
  g.font = '900 196px ui-monospace, Menlo, Consolas, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(ch, 128, 140)
  grunge(g, 256, 256, 700, ch.charCodeAt(0))
  return (_stamp[key] = tex(c))
}
// the cursor card: front is a solid block, back a hollow frame on bare card
const _cur = {}
function cursorTex(hollow, ink) {
  const key = `${hollow}${ink}`
  if (_cur[key]) return _cur[key]
  const [c, g] = canvas(128, 240)
  if (hollow) {
    g.fillStyle = C.cream
    g.fillRect(0, 0, 128, 240)
    g.strokeStyle = ink === C.pink ? C.pink : C.navy
    g.lineWidth = 20
    g.strokeRect(22, 22, 84, 196)
  } else {
    g.fillStyle = ink
    g.fillRect(0, 0, 128, 240)
  }
  g.strokeStyle = INK
  g.lineWidth = 8
  g.strokeRect(4, 4, 120, 232)
  return (_cur[key] = tex(c))
}
const _label = {}
function labelTex(name, aspect) {
  const key = name + aspect
  if (_label[key]) return _label[key]
  const H = 200
  const Wc = Math.round(H * aspect)
  const [c, g] = canvas(Wc, H)
  g.fillStyle = C.mustard
  g.fillRect(0, 8, Wc, H - 16)
  g.fillStyle = C.navy
  g.fillRect(0, 8, Wc, 10)
  g.fillRect(0, H - 18, Wc, 10)
  let size = 150
  g.font = `900 ${size}px ui-monospace, Menlo, Consolas, monospace`
  while (g.measureText(name).width > Wc * 0.86 && size > 30) {
    size -= 6
    g.font = `900 ${size}px ui-monospace, Menlo, Consolas, monospace`
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(name, Wc / 2, H / 2 + 8)
  return (_label[key] = tex(c))
}
let _back
function backTex() {
  if (_back) return _back
  const [c, g] = canvas(512, 256)
  g.fillStyle = C.navy
  g.textAlign = 'center'
  g.font = '900 96px ui-monospace, Menlo, Consolas, monospace'
  g.fillText('PID 2048', 256, 110)
  g.font = '700 40px ui-monospace, Menlo, Consolas, monospace'
  g.fillText('/bin/bash · interactive', 256, 180)
  g.lineWidth = 6
  g.strokeStyle = C.navy
  g.strokeRect(20, 20, 472, 216)
  grunge(g, 512, 256, 900, 77)
  return (_back = tex(c))
}
let _rcpt
function receiptTex() {
  if (_rcpt) return _rcpt
  const [c, g] = canvas(160, 1024)
  g.fillStyle = '#fffaf0'
  g.fillRect(0, 0, 160, 1024)
  g.fillStyle = C.navy
  g.font = '800 22px ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.fillText('.bash_history', 80, 34)
  g.fillRect(14, 46, 132, 3)
  g.textAlign = 'left'
  g.font = '700 15px ui-monospace, Menlo, monospace'
  const L = ['ls -la', 'cd /proc', 'ps aux', 'grep 1337', 'cat status', 'kill -0 99', 'whoami', 'sudo lsof', 'dmesg|tail', 'ls /tmp', 'stat core', 'df -h', 'top -n1', 'id', 'history']
  for (let i = 0; i < 42; i++) g.fillText(`${(i + 1).toString().padStart(3)} ${L[(i * 7) % L.length]}`, 8, 76 + i * 22)
  g.fillStyle = C.pink
  g.fillRect(8, 1000, 144, 4)
  const t = tex(c)
  t.wrapT = THREE.RepeatWrapping
  return (_rcpt = t)
}
let _slip
function slipTex() {
  if (_slip) return _slip
  const [c, g] = canvas(96, 128)
  g.fillStyle = '#fffaf0'
  g.fillRect(0, 0, 96, 128)
  g.fillStyle = C.navy
  for (let i = 0; i < 8; i++) g.fillRect(8, 12 + i * 14, 24 + ((i * 37) % 52), 5)
  return (_slip = tex(c))
}
// "tok!" knock marks: a jagged mustard burst
let _tok
function tokTex() {
  if (_tok) return _tok
  const [c, g] = canvas(256, 192)
  g.beginPath()
  const N = 18
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const r = i % 2 ? 0.62 : 1
    g.lineTo(128 + Math.cos(a) * 120 * r, 96 + Math.sin(a) * 86 * r)
  }
  g.closePath()
  g.fillStyle = C.mustard
  g.fill()
  g.lineWidth = 7
  g.strokeStyle = INK
  g.stroke()
  g.fillStyle = C.navy
  g.font = '900 64px ui-rounded, system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('tok!', 128, 100)
  return (_tok = tex(c))
}

// ---------------------------------------------------------------- cut paper
const _geo = new Map()
const cached = (k, f) => (_geo.has(k) ? _geo.get(k) : (_geo.set(k, f()), _geo.get(k)))
const V2 = (x, y) => new THREE.Vector2(x, y)

function polyV(pts) {
  const s = new THREE.Shape()
  pts.forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)))
  s.closePath()
  return s
}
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
function cutGeo(shape, depth = 0.004, olw = 0.006, curve = 12) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: curve })
  let ol = null
  if (olw) {
    const pts = inflate(shape.extractPoints(curve).shape, olw)
    const dd = depth + olw * 0.8
    ol = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: dd, bevelEnabled: false })
    ol.translate(0, 0, -(dd - depth) / 2)
  }
  return { geo, ol }
}
function piece(pair, mat, olMat = inkBack) {
  const m = new THREE.Mesh(pair.geo, mat)
  m.castShadow = true
  if (pair.ol) {
    const o = new THREE.Mesh(pair.ol, olMat)
    o.name = 'outline'
    o.castShadow = false
    m.add(o)
  }
  m.userData.pair = pair
  return m
}
function swap(mesh, pair) {
  if (mesh.userData.pair === pair) return
  mesh.userData.pair = pair
  mesh.geometry = pair.geo
  const o = mesh.children.find((c) => c.name === 'outline')
  if (o && pair.ol) o.geometry = pair.ol
}
// a scissor-cut oval: wobbly, faceted, a little lopsided
function cutOval(rx, ry, tilt, k, N = 26, wob = 1) {
  const out = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + (hash(k * 9.1 + i * 1.7) - 0.5) * 0.08
    const r = 1 + wob * (0.04 * Math.sin(2 * a + k) + 0.028 * Math.sin(3 * a + k * 2.3) + (hash(k * 3.7 + i * 2.9) - 0.5) * 0.035)
    const x = Math.cos(a) * rx * r
    const y = Math.sin(a) * ry * r
    out.push(V2(x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)))
  }
  return out
}
// keep the part of polygon P above (or below) the curve y = f(x), following
// the curve itself along the cut
function clipBy(P, f, keepAbove) {
  const g = (p) => (keepAbove ? p.y - f(p.x) : f(p.x) - p.y)
  const out = []
  const n = P.length
  for (let i = 0; i < n; i++) {
    const a = P[i]
    const b = P[(i + 1) % n]
    const ga = g(a)
    const gb = g(b)
    if (ga >= 0) out.push({ p: a })
    if (ga >= 0 !== gb >= 0) out.push({ p: V2(0, 0).lerpVectors(a, b, ga / (ga - gb)), kind: ga >= 0 ? 'exit' : 'entry' })
  }
  const res = []
  for (let i = 0; i < out.length; i++) {
    res.push(out[i].p)
    if (out[i].kind !== 'exit') continue
    for (let j = 1; j < out.length; j++) {
      const o = out[(i + j) % out.length]
      if (o.kind === 'exit') break
      if (o.kind !== 'entry') continue
      const x0 = out[i].p.x
      const x1 = o.p.x
      for (let s = 1; s < 12; s++) {
        const x = x0 + ((x1 - x0) * s) / 12
        res.push(V2(x, f(x)))
      }
      break
    }
  }
  return res.length >= 3 ? res : null
}

// ---- the bag: a lofted tube of six panels with a pinked hem
function bagGeo(off) {
  const R = 30
  const pos = []
  const uv = []
  const idx = []
  const mid = section(HB * 0.5)
  const lens = mid.map((p, i) => p.distanceTo(mid[(i + 1) % 6]))
  const perim = lens.reduce((a, b) => a + b, 0)
  let u0 = 0
  for (let p = 0; p < 6; p++) {
    const bot = section(0)
    const n = Math.max(2, 2 * Math.round(bot[p].distanceTo(bot[(p + 1) % 6]) / 0.1))
    const base = pos.length / 3
    for (let r = 0; r <= R; r++) {
      for (let c = 0; c <= n; c++) {
        let y = (r / R) * HB
        if (r === 0) y = c % 2 ? 0 : TD
        let S = section(Math.max(y, 0.001))
        if (off) S = inflate(S, off)
        const A = S[p]
        const B = S[(p + 1) % 6]
        const P = V2(0, 0).lerpVectors(A, B, c / n)
        pos.push(P.x, r === 0 ? y - off * 0.7 : r === R ? y + off * 0.2 : y, P.y)
        uv.push((u0 + (lens[p] * c) / n) / perim, y / HB)
      }
    }
    for (let r = 0; r < R; r++)
      for (let c = 0; c < n; c++) {
        const a = base + r * (n + 1) + c
        const b = a + 1
        const d = a + (n + 1)
        const e = d + 1
        idx.push(a, b, e, a, e, d)
      }
    u0 += lens[p]
  }
  // split panels so corners stay crisp: non-indexed copy per panel is simpler
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// eyes: L is the figure's left (+x), bigger and tilted
const EYES = {
  L: { rx: 0.104 * 1.12, ry: 0.12 * 1.12, tilt: -0.105, k: 3.1, x: 0.16, y: EYEY + 0.006 },
  R: { rx: 0.104, ry: 0.12, tilt: 0.04, k: 7.7, x: -0.148, y: EYEY },
}
function eyePts(id) {
  return cached(`eyepts${id}`, () => {
    const E = EYES[id]
    return cutOval(E.rx, E.ry, E.tilt, E.k, 26)
  })
}
const LIDQ = 20
function lidPair(id, top, q, sq) {
  return cached(`lid${id}${top}${q},${sq}`, () => {
    const P = eyePts(id).map((p) => p.clone().multiplyScalar(1.03))
    let y0 = Infinity
    let y1 = -Infinity
    let rx = 0
    for (const p of P) {
      y0 = Math.min(y0, p.y)
      y1 = Math.max(y1, p.y)
      rx = Math.max(rx, Math.abs(p.x))
    }
    const H = y1 - y0
    const h = q / LIDQ
    const slope = sq * 0.1
    let pts
    if (top) pts = clipBy(P, (x) => y1 - h * H + slope * x, true)
    else {
      const bulge = H * 0.2 * Math.min(1, h * 2.5)
      pts = clipBy(P, (x) => y0 + h * H + bulge * Math.max(0, 1 - (x / rx) ** 2) + slope * x, false)
    }
    if (!pts) return null
    return cutGeo(polyV(pts), 0.003, 0.0045)
  })
}
// happy: the eye squeezed to a thick cut-paper arch
function archPair(id) {
  return cached(`arch${id}`, () => {
    const E = EYES[id]
    const s = 0.026
    const rx = E.rx * 0.82
    const ry = E.ry * 0.62
    const cy = -E.ry * 0.28
    const outer = []
    const inner = []
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI
      const j = (hash(i * 3.3 + E.k) - 0.5) * 0.004
      outer.push(V2(Math.cos(a) * (rx + s / 2 + j), cy + Math.sin(a) * (ry + s / 2 + j)))
      inner.push(V2(Math.cos(a) * (rx - s / 2), cy + Math.sin(a) * (ry - s / 2)))
    }
    return cutGeo(polyV([...outer, ...inner.reverse()]), 0.004, 0.005)
  })
}
const BQ = 4
function browPair(curl, hook, side) {
  const qc = Math.round(THREE.MathUtils.clamp(curl, -1.5, 1.5) * BQ)
  const qh = Math.round(THREE.MathUtils.clamp(hook, -1, 1.5) * BQ)
  return cached(`brow${qc},${qh},${side}`, () => {
    const L = 0.18
    const c = qc / BQ
    const hk = qh / BQ
    const N = 14
    const top = []
    const bot = []
    const yAt = (x) => {
      const u = (2 * x) / L
      const out = Math.max(0, u * side)
      return c * 0.036 * (1 - u * u) + hk * 0.06 * out * out * out
    }
    for (let i = 0; i <= N; i++) {
      const x = (i / N - 0.5) * L
      const u = (2 * x) / L
      const y = yAt(x)
      const dy = (yAt(x + 0.001) - yAt(x - 0.001)) / 0.002
      const nx = -dy / Math.hypot(1, dy)
      const ny = 1 / Math.hypot(1, dy)
      const inner = 1 - Math.max(0, u * side) * 0.45
      const th = (0.022 + 0.01 * (1 - u * u)) * inner
      const j = (hash(i * 5.1 + side) - 0.5) * 0.004
      top.push(V2(x + nx * (th + j), y + ny * (th + j)))
      bot.push(V2(x - nx * th, y - ny * th))
    }
    return cutGeo(polyV([...top, ...bot.reverse()]), 0.004, 0.0045)
  })
}
function lipPair(kind) {
  return cached(`lip${kind}`, () => {
    const N = 24
    const pts = []
    if (kind === 'flat' || kind === 'frown') {
      const th = kind === 'flat' ? 0.012 : 0.017
      const y = kind === 'flat' ? (u) => -0.024 - 0.012 * (1 - u * u) : (u) => -0.018 - 0.085 * u * u
      const a = kind === 'flat' ? 0.11 : 0.15
      for (let i = 0; i <= N; i++) pts.push(V2((i / N * 2 - 1) * a, y(i / N * 2 - 1) + th))
      for (let i = N; i >= 0; i--) pts.push(V2((i / N * 2 - 1) * a, y(i / N * 2 - 1) - th))
      return cutGeo(polyV(pts), 0.003, 0.004)
    }
    const a = kind === 'o' ? 0.09 : 0.21
    const b = kind === 'o' ? 0.14 : kind === 'smirk' ? 0.11 : 0.15
    pts.push(V2(-a, 0))
    for (let i = 1; i < N; i++) {
      const u = -1 + (2 * i) / N
      let y = -b * Math.sqrt(1 - u * u)
      if (kind === 'smirk') y *= 0.35 + 0.65 * ((u + 1) / 2) ** 1.4
      pts.push(V2(u * a, y))
    }
    pts.push(V2(a, 0))
    return cutGeo(polyV(pts), 0.003, 0.005)
  })
}
function tonguePair(kind) {
  return cached(`tongue${kind}`, () => {
    const a = kind === 'o' ? 0.05 : 0.115
    const b = kind === 'o' ? 0.05 : 0.075
    const s = new THREE.Shape()
    s.absellipse(0, 0, a, b, 0, Math.PI, true)
    s.closePath()
    return cutGeo(s, 0.002, 0, 16)
  })
}
// a strip of card with a rounded end, hanging from y = 0 to -len
function stripShape(w, len) {
  const r = w / 2
  const s = new THREE.Shape()
  s.moveTo(-r, 0.01)
  s.lineTo(-r * 0.96, -len)
  s.lineTo(r * 1.02, -len)
  s.lineTo(r, 0.01)
  s.absarc(0, 0.01, r, 0, Math.PI, false)
  return s
}
// scissor-cut mitten (thumb is its own tab)
function mittenPair() {
  return cached('mitten', () => {
    const P = []
    const N = 14
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + (i / N) * Math.PI
      const j = (hash(i * 4.3) - 0.5) * 0.006
      P.push(V2(Math.cos(a) * (0.052 + j), -0.085 + Math.sin(a) * (0.06 + j)))
    }
    P.push(V2(0.046, 0.01), V2(-0.05, 0.01))
    return cutGeo(polyV(P), 0.006, 0.006)
  })
}
function thumbPair() {
  return cached('thumb', () => cutGeo(polyV(cutOval(0.017, 0.038, 0, 2.2, 12, 0.6)), 0.006, 0.005))
}
function fingerPair() {
  return cached('finger', () => cutGeo(polyV([V2(-0.016, 0), V2(0.017, 0), V2(0.015, -0.1), V2(0.003, -0.112), V2(-0.014, -0.1)]), 0.006, 0.005))
}

// ---- the receipt: a ribbon along a path, face to the front in the air and
// lying flat once it reaches the floor, ending in a curl
function ribbonGeo(path, w) {
  const pos = []
  const uv = []
  const idx = []
  let s = 0
  let prevW = null
  const n = path.length
  const floorDir = path[n - 1].clone().sub(path[Math.max(0, n - 30)]).setY(0).normalize()
  for (let i = 0; i < n; i++) {
    const p = path[i]
    const T = path[Math.min(n - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize()
    if (i) s += p.distanceTo(path[i - 1])
    const wAir = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 0, 1))
    if (wAir.lengthSq() < 0.05) wAir.crossVectors(T, new THREE.Vector3(1, 0, 0))
    wAir.normalize()
    const wFloor = new THREE.Vector3().crossVectors(floorDir, new THREE.Vector3(0, 1, 0)).normalize()
    const k = THREE.MathUtils.smoothstep(p.y, 0.04, 0.22)
    if (prevW && wAir.dot(prevW) < 0) wAir.negate()
    if (wAir.dot(wFloor) < 0) wFloor.negate()
    const wv = wFloor.clone().lerp(wAir, k).normalize()
    if (prevW && wv.dot(prevW) < 0) wv.negate()
    prevW = wv
    pos.push(p.x - (wv.x * w) / 2, p.y - (wv.y * w) / 2, p.z - (wv.z * w) / 2, p.x + (wv.x * w) / 2, p.y + (wv.y * w) / 2, p.z + (wv.z * w) / 2)
    uv.push(0, 1 - s, 1, 1 - s)
    if (i) {
      const a = i * 2
      idx.push(a - 2, a, a - 1, a - 1, a, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function receiptPath(hand, my, mz) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const air = new THREE.CatmullRomCurve3([
    V(0.16, my, mz),
    V(0.27, my - 0.1, mz + 0.1),
    V(hand.x * 0.85, hand.y - 0.26, hand.z + 0.1),
    V(hand.x - 0.02, hand.y - 0.06, hand.z + 0.02),
    hand.clone(),
    V(hand.x + 0.06, hand.y - 0.05, hand.z + 0.03),
    V(hand.x + 0.09, hand.y * 0.45, hand.z + 0.06),
    V(hand.x + 0.05, 0.05, hand.z + 0.12),
    V(hand.x - 0.02, 0.012, hand.z + 0.2),
  ], false, 'catmullrom', 0.4)
  const pts = air.getSpacedPoints(110)
  // along the floor round the front of the hem, then a curl
  const f0 = pts[pts.length - 1]
  const f1 = V(-0.05, 0.012, D / 2 + 0.28)
  const d = f1.clone().sub(f0)
  const len = d.length()
  d.normalize()
  for (let i = 1; i <= 30; i++) pts.push(f0.clone().addScaledVector(d, (len * i) / 30))
  const up = V(0, 1, 0)
  for (let i = 1; i <= 30; i++) {
    const k = i / 30
    const phi = k * Math.PI * 1.7
    const r = 0.05 * (1 - 0.4 * k)
    pts.push(f1.clone().addScaledVector(d, Math.sin(phi) * r).addScaledVector(up, 0.012 + r - Math.cos(phi) * r))
  }
  return pts
}

// ---------------------------------------------------------------- faces
// jaw: flap open (rad); roll: flap lopsided; eye: size, eyeY: vertical squash;
// lidT/lidB: [left, right] lid cover 0..1; lidA: lid slant (+ = angry);
// pup: pupil size; px, py: glance (-1..1); bl/br brows: [raise m, tilt (+
// inner down), curl (+ arched), hook (outer flick up)]; cheek: tissue size,
// cheekY: pushed up; stretch: bag taller (+) / squatter; shrink: overall
// smaller; crumple: crease depth; lean: + forward; tilt: sideways
const FACES = {
  neutral: { jaw: 0.02, roll: 0, eye: 1, eyeY: 1, lidT: [0.13, 0.1], lidB: [0, 0.02], lidA: 0, pup: 1, px: 0, py: 0, bl: [0, 0, 0.3, 0], br: [0, 0.05, 0.3, 0], cheek: 0.85, cheekY: 0, stretch: 0, shrink: 0, crumple: 0.6, lean: 0, tilt: 0, mouth: 'flat', fx: {} },
  happy: { jaw: 0.3, roll: 0.03, eye: 1.05, eyeY: 1, lidT: [0, 0], lidB: [0.62, 0.62], lidA: 0, pup: 1.1, px: 0, py: 0.1, bl: [0.022, -0.3, 1.2, 0], br: [0.022, -0.3, 1.2, 0], cheek: 1.25, cheekY: 0.075, stretch: 0.04, shrink: 0, crumple: 0.4, lean: -0.03, tilt: 0.06, mouth: 'smile', fx: { arch: 1, hop: 1 } },
  skeptical: { jaw: 0.0, roll: -0.06, eye: 1, eyeY: 1, lidT: [0.06, 0.52], lidB: [0.04, 0.22], lidA: 0.15, pup: 0.85, px: 0.75, py: 0.1, bl: [0.012, -0.35, 1.1, 1.1], br: [-0.02, 0.5, -0.2, 0], cheek: 0.6, cheekY: 0, stretch: 0, shrink: 0, crumple: 0.7, lean: -0.04, tilt: -0.08, mouth: 'smirk', fx: {} },
  surprised: { jaw: 0.62, roll: 0, eye: 1.18, eyeY: 1.1, lidT: [0, 0], lidB: [0, 0], lidA: 0, pup: 0.5, px: 0, py: 0, bl: [0.075, -0.15, 1.3, 0], br: [0.068, -0.15, 1.3, 0], cheek: 0.6, cheekY: 0, stretch: 0.1, shrink: 0, crumple: 0.5, lean: -0.06, tilt: 0, mouth: 'o', fx: { shock: 1, gape: 1 } },
  worried: { jaw: 0.12, roll: 0.03, eye: 1.08, eyeY: 1.02, lidT: [0.22, 0.24], lidB: [0.06, 0.06], lidA: -0.5, pup: 1.25, px: -0.1, py: -0.1, bl: [0.025, -0.6, -0.5, 0], br: [0.025, -0.6, -0.5, 0], cheek: 0.35, cheekY: -0.01, stretch: -0.02, shrink: 0.08, crumple: 1.6, lean: 0.03, tilt: 0.05, mouth: 'frown', fx: { sweat: 1, shiver: 1 } },
  determined: { jaw: 0, roll: 0, eye: 0.95, eyeY: 0.82, lidT: [0.42, 0.42], lidB: [0.16, 0.16], lidA: 0.6, pup: 0.9, px: 0, py: -0.05, bl: [-0.018, 0.7, 0.2, 0], br: [-0.018, 0.7, 0.2, 0], cheek: 0.5, cheekY: 0, stretch: 0.05, shrink: 0, crumple: 0.08, lean: 0.07, tilt: 0, mouth: 'flat', fx: {} },
  smug: { jaw: 0.07, roll: 0.08, eye: 0.98, eyeY: 0.92, lidT: [0.5, 0.46], lidB: [0.14, 0.14], lidA: -0.12, pup: 0.95, px: -0.55, py: 0.05, bl: [0.0, -0.1, 0.9, 0.4], br: [0.02, -0.25, 0.9, 0.9], cheek: 1.05, cheekY: 0.02, stretch: 0.02, shrink: 0, crumple: 0.5, lean: -0.07, tilt: 0.09, mouth: 'smirk', fx: {} },
}
const NUM = ['jaw', 'roll', 'eye', 'eyeY', 'lidA', 'pup', 'px', 'py', 'cheek', 'cheekY', 'stretch', 'shrink', 'crumple', 'lean', 'tilt']
const ARR = ['lidT', 'lidB', 'bl', 'br']
const FX = ['shock', 'sweat', 'shiver', 'arch', 'hop', 'gape']
const _faceCache = new Map()
function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const key = typeof emote === 'string' ? emote : null
  if (key && _faceCache.has(key)) return _faceCache.get(key)
  const out = { fx: {}, mouth: 'flat', mw: 0 }
  for (const k of FX) out.fx[k] = 0
  for (const k of NUM) out[k] = 0
  for (const k of ARR) out[k] = FACES.neutral[k].map(() => 0)
  let tot = 0
  let best = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACES[k]
    if (!f || !v) continue
    tot += v
    for (const n of NUM) out[n] += f[n] * v
    for (const n of ARR) f[n].forEach((x, i) => (out[n][i] += x * v))
    for (const [n, x] of Object.entries(f.fx)) out.fx[n] += x * v
    if (v > best) {
      best = v
      out.mouth = f.mouth
    }
  }
  if (!tot) return mixFace('neutral')
  for (const n of NUM) out[n] /= tot
  for (const n of ARR) out[n] = out[n].map((x) => x / tot)
  for (const n of FX) out.fx[n] /= tot
  out.mw = best / tot
  if (key) _faceCache.set(key, out)
  return out
}

// ---------------------------------------------------------------- poses
// Every pose is an intent of the whole bag. Arms: fwd (raise forward), out
// (swing out to the side), ex (elbow bends forward), ez (elbow bends in the
// arm's plane, + outward). Body: lean (+ forward), twist, tilt, squash (- =
// squat), puff (wider), up (lift), jaw (flap), roll, browX (brows slide),
// gx/gy (gaze), lidT (extra lid), finger (pointing tab), tok (knock marks),
// gape (allow the full flap gape).
const A = (fwd, out, ex = 0, ez = 0) => ({ fwd, out, ex, ez })
const REST = A(0.04, 0.16, 0.08, -0.1)
const BODY = ['bend', 'lean', 'twist', 'tilt', 'squash', 'puff', 'up', 'jaw', 'roll', 'browX', 'gx', 'gy', 'lidT', 'finger', 'tok', 'gape']
const BP = {
  idle: { l: REST, r: REST },
  point: { r: A(1.62, 0.45, 0, 0), l: A(0.15, 0.3, 0.4, -0.25), lean: 0.1, bend: 0.16, twist: -0.1, jaw: 0.16, browX: -0.025, gx: -0.2, gy: 0.1, finger: 1 },
  think: { r: A(0.95, -0.55, 1.95, 0), l: A(0.35, -0.2, 1.35, -0.6), bend: 0.06, tilt: 0.13, twist: 0.12, gx: 0.65, gy: 0.75, lean: -0.04, roll: -0.06 },
  shrug: { l: A(0.15, 0.75, 0.25, 1.0), r: A(0.15, 0.75, 0.25, 1.0), squash: -0.07, up: 0.05, tilt: 0.08, roll: 0.1, jaw: 0.1 },
  hips: { l: A(0.08, 0.85, 0, -2.05), r: A(0.08, 0.85, 0, -2.05), puff: 0.08, lean: -0.07, up: 0.02 },
  notebook: { l: A(0.75, 0.95, 0.15, 0.25), r: A(0.75, -0.3, 1.1, -0.2), lean: 0.06, bend: 0.2, jaw: 0.12, gx: 0.7, gy: -0.7, lidT: 0.25 },
  type: { l: A(1.15, -0.12, 0.45, 0), r: A(1.15, -0.12, 0.45, 0), lean: 0.05, bend: 0.14, gy: -0.5 },
  wave: { r: A(0.15, 2.55, 0.1, 0.3), l: REST, tilt: -0.1, jaw: 0.12 },
  knock: { r: A(1.35, 0.05, 1.25, 0), l: REST, lean: 0.05, tok: 1 },
  arms: { l: A(0.55, 0.14, 0.05, -1.68), r: A(0.66, 0.14, 0.05, -1.62), lean: -0.06, tilt: -0.05 },
  lookup: { l: A(0.1, 0.4, 0.1, 0.1), r: A(0.1, 0.4, 0.1, 0.1), lean: -0.1, bend: -0.22, jaw: 0.32, gy: 1.0, gape: 1 },
  crouch: { l: A(0.75, 0.35, 0.3, 0), r: A(0.75, 0.35, 0.3, 0), squash: -0.2, puff: 0.07, lean: 0.16, bend: 0.3, gy: -0.7 },
}
const bonk = (t) => {
  const u = ((t % 1.1) + 1.1) % 1.1
  return Math.exp(-(((u - 0.12) / 0.055) ** 2)) + Math.exp(-(((u - 0.33) / 0.055) ** 2))
}
const WIGGLE = {
  wave: (t, o) => (o.r.out += Math.sin(t * 9) * 0.3),
  knock: (t, o) => {
    const b = bonk(t)
    o.bend += b * 0.3
    o.r.ex += b * 0.35
    o.tok = b
  },
  type: (t, o) => {
    o.l.ex += Math.sin(t * 23) * 0.12
    o.r.ex += Math.sin(t * 19 + 1) * 0.12
  },
  think: (t, o) => (o.gx += Math.sin(t * 0.9) * 0.2),
}

// ---------------------------------------------------------------- the figure
const _v = new THREE.Vector3()
let _rcptGeo = null

export function make({ seed = 1 } = {}) {
  const uBend = { value: 0 }
  const uCrumple = { value: 0 }
  const bagMat = bendify(new THREE.MeshToonMaterial({ color: C.kraft, map: bagTex(), normalMap: bagNormal(), normalScale: new THREE.Vector2(0.6, 0.6), gradientMap: toonRamp(), side: THREE.DoubleSide }), uBend, uCrumple)
  const bagInk = bendify(new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }), uBend, uCrumple)
  const navyFlat = paper(C.navy, { basic: true })

  const root = new THREE.Group()
  root.name = 'paperbag'
  const rig = new THREE.Group()
  root.add(rig)

  const blob = new THREE.Mesh(
    cached('blob', () => new THREE.CircleGeometry(0.5, 28)),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }),
  )
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.scale.set(1, 0.7, 1)
  blob.renderOrder = -1
  root.add(blob)

  // rig (hop) > lean (pitch/yaw/roll about the hem) > bag (squash, mood)
  const lean = new THREE.Group()
  rig.add(lean)
  const bag = new THREE.Group()
  lean.add(bag)

  const bagMesh = new THREE.Mesh(cached('bag', () => bagGeo(0)), bagMat)
  bagMesh.castShadow = true
  bagMesh.receiveShadow = true
  bag.add(bagMesh)
  const bagOl = new THREE.Mesh(cached('bagOl', () => bagGeo(0.009)), bagInk)
  bag.add(bagOl)
  // everything above the wrist rides on this, placed by bendYZ each frame;
  // children use bag coordinates shifted down by BY1
  const upper = new THREE.Group()
  bag.add(upper)
  const placeUpper = (th) => {
    const [y, z] = bendYZ(BY1, 0, th)
    upper.position.set(0, y, z)
    upper.rotation.set(th, 0, 0)
  }
  const top = new THREE.Mesh(
    cached('top', () => {
      const S = section(HB)
      const g = new THREE.ShapeGeometry(polyV(S.map((p) => V2(p.x, -p.y))))
      g.rotateX(-Math.PI / 2)
      g.translate(0, HB - BY1, 0)
      return g
    }),
    paper(C.kraftTop, { map: kraftTex() }),
  )
  upper.add(top)

  // mouth on the bag under the flap
  const cav = new THREE.Mesh(cached('cav', () => new THREE.PlaneGeometry(FW - 0.05, FH - 0.08)), paper('#fff', { map: cavityTex(), basic: true }))
  cav.position.set(0, MOUTH + (FH - 0.08) / 2 - BY1, D / 2 + 0.0015)
  upper.add(cav)
  const jaw = new THREE.Group()
  jaw.position.set(0, MOUTH - 0.004 - BY1, D / 2 + 0.001)
  upper.add(jaw)
  const lip = piece(lipPair('flat'), navyFlat)
  const tongue = piece(tonguePair('smile'), paper(C.tongue, { basic: true }))
  tongue.position.z = 0.0035
  jaw.add(lip, tongue)

  // the "$" rubber stamp, big and centred under the flap
  const stampMat = new THREE.MeshBasicMaterial({ map: stampTex('$', C.navy), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.93 })
  const stamp = new THREE.Mesh(cached('stamp', () => new THREE.PlaneGeometry(0.44, 0.44)), stampMat)
  stamp.position.set(0.01, 0.6, D / 2 + 0.002)
  stamp.rotation.z = 0.05
  bag.add(stamp)

  // exec: a printed band label wrapping round the front corners
  const LY = 0.6
  const labelMat = { front: new THREE.MeshToonMaterial({ gradientMap: toonRamp() }), side: new THREE.MeshToonMaterial({ gradientMap: toonRamp() }) }
  const label = new THREE.Group()
  label.visible = false
  bag.add(label)
  const S6 = section(LY)
  const aL = S6[1].x
  const frontW = aL * 2 - 0.004
  const lf = new THREE.Mesh(cached('labelF', () => new THREE.PlaneGeometry(frontW, 0.24)), labelMat.front)
  lf.position.set(0, LY, D / 2 + 0.004)
  label.add(lf)
  const sideLen = S6[1].distanceTo(S6[2])
  for (const s of [1, -1]) {
    const A0 = s > 0 ? S6[1] : S6[0]
    const A1 = s > 0 ? S6[2] : S6[5]
    const n = new THREE.Vector3(s * (D / 2), 0, -GUS * wf(LY)).normalize()
    const m = new THREE.Mesh(cached('labelS', () => new THREE.PlaneGeometry(sideLen * 0.96, 0.24)), labelMat.side)
    m.position.set((A0.x + A1.x) / 2 + n.x * 0.004, LY, (A0.y + A1.y) / 2 + n.z * 0.004)
    m.rotation.y = Math.atan2(n.x, n.z)
    label.add(m)
  }
  // printer's mark on the back
  const back = new THREE.Mesh(cached('back', () => new THREE.PlaneGeometry(0.46, 0.23)), new THREE.MeshBasicMaterial({ map: backTex(), transparent: true, depthWrite: false, opacity: 0.85, toneMapped: false }))
  back.position.set(0, 0.72, -D / 2 - 0.003)
  back.rotation.y = Math.PI
  bag.add(back)

  // ---- head flap: hinged at the top front edge
  const hinge = new THREE.Group()
  hinge.position.set(0, HB - BY1, D / 2 + 0.008)
  upper.add(hinge)
  const DOG = 0.075
  const flapPair = cached('flap', () => {
    const x = FW / 2
    const c = 0.03
    return cutGeo(
      polyV([V2(-x + DOG, 0), V2(-x, -DOG), V2(-x, -FH + c), V2(-x + c, -FH), V2(x - c, -FH), V2(x, -FH + c), V2(x, 0)]),
      0.007,
      0.007,
    )
  })
  const flap = piece(flapPair, paper(C.kraft, { map: flapTex() }))
  hinge.add(flap)
  // the dog-eared corner, folded down showing the paper's paler back
  const dog = piece(
    cached('dog', () => cutGeo(polyV([V2(-FW / 2 + DOG, 0), V2(-FW / 2 + DOG, -DOG), V2(-FW / 2, -DOG)]), 0.003, 0.0045)),
    paper(C.kraftBack, { map: kraftTex() }),
  )
  dog.position.z = 0.007
  hinge.add(dog)
  const palate = new THREE.Mesh(cached('palate', () => new THREE.PlaneGeometry(FW - 0.012, FH)), paper('#fff', { map: palateTex(), basic: true }))
  palate.rotation.y = Math.PI
  palate.position.set(0, -FH / 2, -0.0006)
  hinge.add(palate)
  const face = new THREE.Group()
  face.position.z = 0.007
  hinge.add(face)

  // the cursor card, tucked under the flap at the mouth line
  const curG = new THREE.Group()
  curG.position.set(0.255, -FH + 0.06, -0.0045)
  curG.rotation.z = 0.2
  hinge.add(curG)
  const curFlip = new THREE.Group()
  curG.add(curFlip)
  const curGeo = cached('cur', () => new THREE.PlaneGeometry(0.13, 0.24).translate(0, -0.12, 0))
  const curFrontMat = new THREE.MeshToonMaterial({ gradientMap: toonRamp(), map: cursorTex(false, C.mustard) })
  const curBackMat = new THREE.MeshToonMaterial({ gradientMap: toonRamp(), map: cursorTex(true, C.navy) })
  const curFront = new THREE.Mesh(curGeo, curFrontMat)
  const curBack = new THREE.Mesh(curGeo, curBackMat)
  curFront.castShadow = true
  curFlip.add(curFront, curBack)

  // eyes
  const lidMat = paper(C.kraft, { map: kraftTex() })
  const pupPair = cached('pup', () => cutGeo(polyV(cutOval(0.05, 0.05, 0, 5.5, 16, 0.7)), 0.003, 0))
  const chipPair = cached('chip', () => cutGeo(polyV([V2(-0.012, -0.009), V2(0.013, -0.012), V2(0.011, 0.012), V2(-0.01, 0.01)]), 0.002, 0))
  const eyes = {}
  for (const [k, id, side] of [['l', 'L', 1], ['r', 'R', -1]]) {
    const E = EYES[id]
    const e = new THREE.Group()
    e.position.set(E.x, E.y, 0)
    const white = piece(cached(`eyeW${id}`, () => cutGeo(polyV(eyePts(id)), 0.004, 0.009)), paper(C.white, { basic: true }))
    const pup = new THREE.Group()
    pup.position.z = 0.004
    const pm = piece(pupPair, navyFlat)
    const chip = piece(chipPair, paper(C.white, { basic: true }))
    chip.position.set(0.02, 0.022, 0.003)
    chip.rotation.z = 0.3 * side
    pup.add(pm, chip)
    const lt = piece(lidPair(id, true, 2, 0), lidMat)
    lt.position.z = 0.0085
    const lb = piece(lidPair(id, false, 2, 0) || lidPair(id, true, 2, 0), lidMat)
    lb.position.z = 0.008
    const arch = piece(archPair(id), navyFlat)
    arch.position.z = 0.003
    e.add(white, pup, lt, lb, arch)
    face.add(e)
    eyes[k] = { e, white, pup, pm, chip, lt, lb, arch, side, id }
  }
  // brows, and the tabs they spring up on
  const tabGeo = cached('tab', () => new THREE.PlaneGeometry(0.026, 1).translate(0, 0.5, 0))
  const brows = {}
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const b = new THREE.Group()
    b.position.set(0.155 * side, BROWY, 0.012)
    const m = piece(browPair(0.3, 0, side), navyFlat)
    b.add(m)
    face.add(b)
    const tab = new THREE.Mesh(tabGeo, navyFlat)
    tab.position.set(0.155 * side, -0.03, 0.004)
    face.add(tab)
    brows[k] = { b, m, tab, side }
  }
  // torn pink tissue blush
  const tissuePair = cached('tissue', () => {
    const top = []
    const bot = []
    const N = 11
    for (let i = 0; i <= N; i++) {
      const x = (i / N - 0.5) * 0.15
      top.push(V2(x, 0.024 + (hash(i * 3.1) - 0.5) * 0.014))
      bot.push(V2(x, -0.024 + (hash(i * 5.7 + 1) - 0.5) * 0.014))
    }
    return cutGeo(polyV([...top, ...bot.reverse()]), 0.0015, 0)
  })
  const cheeks = []
  for (const [side, rot] of [[1, 0.38], [-1, -0.28]]) {
    const ch = piece(tissuePair, paper(C.tissue, { basic: true, transparent: true, opacity: 0.78 }))
    ch.userData.base = new THREE.Vector2(0.205 * side, -0.33)
    ch.rotation.z = rot
    ch.position.z = 0.0008
    face.add(ch)
    cheeks.push(ch)
  }
  // a folded paper nose: a little pyramid tab standing 4 cm off the flap
  const noseGeo = cached('nose', () => {
    // glued along a near-vertical edge, its free point sticking out sideways
    const G1 = [0.026, 0.042, 0]
    const G2 = [0.03, -0.055, 0]
    const Tp = [-0.07, -0.03, 0.01]
    const Ap = [-0.004, -0.008, 0.048]
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([...G1, ...Tp, ...Ap, ...Tp, ...G2, ...Ap, ...G2, ...G1, ...Ap], 3))
    g.computeVertexNormals()
    return g
  })
  const nose = new THREE.Mesh(noseGeo, paper(C.kraftBack, { side: THREE.DoubleSide }))
  nose.castShadow = true
  const noseOl = new THREE.Mesh(noseGeo, inkBack)
  noseOl.scale.setScalar(1.16)
  noseOl.position.set(0, 0.004, -0.004)
  nose.add(noseOl)
  nose.position.set(0.01, -0.3, 0.004)
  face.add(nose)
  // emanata
  const shock = new THREE.Group()
  shock.position.set(0, HB + 0.22 - BY1, D / 2 - 0.05)
  upper.add(shock)
  const shockPair = cached('shock', () => cutGeo(polyV([V2(-0.016, 0), V2(0.016, 0), V2(0.008, 0.13), V2(-0.008, 0.13)]), 0.004, 0.005))
  for (const a of [-1.0, -0.45, 0.45, 1.0]) {
    const s = piece(shockPair, navyFlat)
    s.rotation.z = -a
    s.position.set(Math.sin(a) * 0.38, Math.cos(a) * 0.16 - 0.16, 0)
    s.userData.a = a
    shock.add(s)
  }
  const sweatPair = cached('sweat', () => {
    const s = new THREE.Shape()
    s.moveTo(0, 0.07)
    s.quadraticCurveTo(0.045, 0.0, 0.035, -0.03)
    s.absarc(0, -0.03, 0.035, 0, Math.PI, true)
    s.quadraticCurveTo(-0.045, 0.0, 0, 0.07)
    return cutGeo(s, 0.003, 0.005, 10)
  })
  const sweat = piece(sweatPair, paper(C.sweat, { basic: true }))
  sweat.position.set(-0.29, -0.14, 0.012)
  face.add(sweat)
  // knock marks
  const toks = []
  for (const [x, y, r] of [[0.3, HB - 0.02, -0.3], [-0.26, HB + 0.1, 0.25]]) {
    const m = new THREE.Mesh(cached('tok', () => new THREE.PlaneGeometry(0.3, 0.225)), new THREE.MeshBasicMaterial({ map: tokTex(), transparent: true, depthWrite: false, toneMapped: false }))
    m.position.set(x, y - BY1, D / 2 + 0.3)
    m.rotation.z = r
    upper.add(m)
    toks.push(m)
  }

  // ---- arms: cut kraft strips on brass split pins, scissor-cut mittens
  const armMat = paper(C.kraftArm, { map: kraftTex(), side: THREE.DoubleSide })
  const upPair = cached('upArm', () => cutGeo(stripShape(0.078, 0.26), 0.006, 0.006))
  const forePair = cached('foreArm', () => cutGeo(stripShape(0.072, 0.23), 0.006, 0.006))
  const pinGeo = cached('pin', () => new THREE.CylinderGeometry(0.016, 0.016, 0.012, 12).rotateX(Math.PI / 2))
  const brass = paper(C.brass)
  const arms = {}
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const s = new THREE.Group()
    s.rotation.order = 'XYZ'
    const up = piece(upPair, armMat)
    up.position.z = -0.003
    const p1 = new THREE.Mesh(pinGeo, brass)
    p1.position.z = 0.006
    const e = new THREE.Group()
    e.position.y = -0.25
    const fore = piece(forePair, armMat)
    fore.position.z = 0.004
    const p2 = new THREE.Mesh(pinGeo, brass)
    p2.position.z = 0.013
    const h = new THREE.Group()
    h.position.y = -0.22
    const mit = piece(mittenPair(), paper(C.cream, { map: kraftTex(), side: THREE.DoubleSide }))
    mit.position.z = 0.005
    const th = piece(thumbPair(), paper(C.cream, { map: kraftTex(), side: THREE.DoubleSide }))
    th.position.set(-0.05 * side, -0.05, 0.011)
    th.rotation.z = 0.5 * side
    const fin = piece(fingerPair(), paper(C.cream, { map: kraftTex(), side: THREE.DoubleSide }))
    fin.position.set(0, -0.13, 0.01)
    fin.visible = false
    h.add(mit, th, fin)
    e.add(fore, p2, h)
    s.add(up, p1, e)
    lean.add(s)
    arms[k] = { s, e, h, fin, side }
  }
  const slip = new THREE.Mesh(cached('slip', () => new THREE.PlaneGeometry(0.13, 0.17)), paper('#fffaf0', { map: slipTex(), side: THREE.DoubleSide }))
  slip.position.set(0, -0.16, 0.02)
  slip.visible = false
  arms.r.h.add(slip)

  const poseArms = (P, sx, sy, th = 0) => {
    const [by, bz, ph] = bendYZ(SH_Y, SH_Z, th)
    for (const k of ['l', 'r']) {
      const a = arms[k]
      const p = P[k]
      a.s.position.set(a.side * ((W * wf(SH_Y)) / 2 * sx + 0.014), by * sy, bz * sx)
      a.s.rotation.set(-p.fwd + ph, 0, p.out * a.side)
      a.e.rotation.set(-p.ex, 0, p.ez * a.side)
    }
  }

  // ---- the receipt: built once through where the notebook pose puts the hand
  if (!_rcptGeo) {
    poseArms(BP.notebook, 1, 1, BP.notebook.bend)
    root.updateMatrixWorld(true)
    // the pose leans the bag too: carry hand and mouth through that lean so
    // the paper reaches the real floor
    const nl = new THREE.Matrix4().makeRotationX(BP.notebook.lean)
    const hp = arms.l.h.localToWorld(new THREE.Vector3(0, -0.07, 0.03)).applyMatrix4(nl)
    const [my, mz] = bendYZ(MOUTH + 0.02, D / 2 + 0.03, BP.notebook.bend)
    const mp = new THREE.Vector3(0, my, mz).applyMatrix4(nl)
    _rcptGeo = ribbonGeo(receiptPath(hp, mp.y, mp.z), 0.13)
  }
  const receipt = new THREE.Mesh(_rcptGeo, paper('#fffaf0', { map: receiptTex(), side: THREE.DoubleSide }))
  receipt.castShadow = true
  receipt.visible = false
  rig.add(receipt)

  let execName = null
  let rootState = null
  let curInk = null

  const fig = {
    id: 'paperbag',
    root,
    rig,
    parts: { lean, bag, hinge, face, eyes, brows, arms, blob, receipt },
    crown: new THREE.Vector3(),
    exec(name) {
      execName = name || null
      label.visible = !!execName
      if (execName) {
        labelMat.front.map = labelTex(execName, frontW / 0.24)
        labelMat.side.map = labelTex(execName, (sideLen * 0.96) / 0.24)
        labelMat.front.needsUpdate = labelMat.side.needsUpdate = true
      }
    },
    set(o) {
      const T0 = o.t ?? 0
      const t = T0 + seed * 0.37
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      const sc = o.scale ?? 1
      rig.scale.setScalar(sc)
      blob.scale.set(sc, sc * 0.7, 1)

      // ---- pose
      const P = { l: { ...REST }, r: { ...REST } }
      for (const j of BODY) P[j] = 0
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      for (const [k, w] of Object.entries(pose)) {
        const p = BP[k]
        if (!p || !w || k === 'idle') continue
        const wig = { ...p, l: { ...(p.l || REST) }, r: { ...(p.r || REST) } }
        for (const j of BODY) wig[j] = wig[j] || 0
        if (WIGGLE[k]) WIGGLE[k](t, wig)
        for (const s of ['l', 'r']) for (const j of ['fwd', 'out', 'ex', 'ez']) P[s][j] += (wig[s][j] - REST[j]) * w
        for (const j of BODY) P[j] += wig[j] * w
      }
      const nb = Math.max(o.notebook ?? 0, pose.notebook ?? 0)
      if (nb > 0 && !pose.notebook) {
        // the evidence prop asked for on its own: borrow the pose's arms + gaze
        const p = BP.notebook
        for (const s of ['l', 'r']) for (const j of ['fwd', 'out', 'ex', 'ez']) P[s][j] += (p[s][j] - REST[j]) * nb
        for (const j of ['bend', 'lean', 'jaw', 'gx', 'gy', 'lidT']) P[j] += (p[j] || 0) * nb
      }
      const F = mixFace(o.emote)
      const gape = Math.max(F.fx.gape, P.gape)

      // ---- locomotion: squash, hop, tip into the move, land
      const walking = o.walk != null
      let lift = P.up
      let sq = 0
      let tip = 0
      let flop = 0
      if (walking) {
        const ph = ((o.walk % 1) + 1) % 1
        if (ph > 0.18 && ph < 0.82) lift += Math.sin((Math.PI * (ph - 0.18)) / 0.64) * 0.06
        const d = Math.min(ph, 1 - ph)
        sq = 0.08 * Math.exp(-((d / 0.08) ** 2))
        tip = 0.14 * Math.sin(Math.PI * ph)
        flop = sq * 1.2 + (ph > 0.18 && ph < 0.82 ? 0.05 : 0)
        const sw = Math.sin(ph * Math.PI * 2)
        P.l.fwd += sw * 0.3
        P.r.fwd -= sw * 0.3
        const air = Math.sin(Math.PI * THREE.MathUtils.clamp((ph - 0.12) / 0.76, 0, 1))
        P.l.out += air * 0.35
        P.r.out += air * 0.35
      }
      if (F.fx.hop > 0.5) {
        // a happy little bounce every couple of seconds
        const u = ((t % 2.4) + 2.4) % 2.4
        if (u < 0.42) {
          lift += Math.sin((Math.PI * u) / 0.42) * 0.045
          if (u < 0.08 || u > 0.36) sq = Math.max(sq, 0.05)
        }
      }
      rig.position.y = lift * sc
      blob.material.opacity = 0.28 * (1 - lift * 4)

      // ---- the bag's body: mood, squash, puff
      const breathe = Math.sin(t * 2.1) * 0.5 + 0.5
      const stretch = F.stretch + P.squash + breathe * 0.01 - sq
      const shrink = F.shrink
      const sy = (1 + stretch) * (1 - shrink)
      const sx = (1 - stretch * 0.45 + P.puff) * (1 - shrink * 0.5)
      bag.scale.set(sx, sy, (1 - stretch * 0.35) * (1 - shrink * 0.5))
      const cr = F.crumple * (1 + P.squash * -1.5)
      bagMat.normalScale.set(cr, cr)
      uCrumple.value = Math.max(0, cr - 0.25) * 0.009

      // ---- mouth: the flap on its crease, and the lean into the line
      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
      const talkOpen = Math.min(0.5, talk * 0.7)
      const tremble = F.fx.shiver * (Math.sin(t * 29) * 0.5 + 0.5) * 0.06
      let open = F.jaw + P.jaw + talkOpen + flop + tremble + nb * 0.04
      open = Math.min(open, 0.62 + 0.45 * gape)
      hinge.rotation.set(-open, 0, (F.roll + P.roll) * (1 - talk * 0.6), 'XYZ')

      const shiver = F.fx.shiver * Math.sin(t * 41) * 0.006
      lean.position.x = shiver
      let pitch = P.lean + F.lean + tip
      // the wrist bends the head into the line so the face keeps to the camera
      const th = P.bend + open * 0.34 * (1 - 0.7 * gape)
      uBend.value = th
      placeUpper(th)
      let yaw = P.twist + Math.sin(t * 0.7) * 0.02
      if (walking) yaw += -(o.cheat ?? 0.35) * Math.sin(root.rotation.y)
      const roll = -P.tilt - F.tilt + Math.sin(t * 0.8) * 0.012

      // ---- look: pupils and a twist of the bag
      let px = F.px + P.gx
      let py = F.py + P.gy + open * 0.5
      if (o.look) {
        root.updateMatrixWorld(true)
        _v.copy(o.look)
        root.worldToLocal(_v)
        _v.divideScalar(sc)
        const dx = _v.x
        const dy = _v.y - 1.35
        const dz = _v.z - D / 2
        const ly = Math.atan2(dx, dz)
        const lp = Math.atan2(dy, Math.hypot(dx, dz))
        const lw = o.lookWeight ?? 1
        px += THREE.MathUtils.clamp(ly / 0.7, -1, 1) * lw
        py += THREE.MathUtils.clamp(lp / 0.5, -1, 1) * lw
        yaw += THREE.MathUtils.clamp(ly, -0.9, 0.9) * 0.35 * lw
      }
      px = THREE.MathUtils.clamp(px, -1, 1)
      py = THREE.MathUtils.clamp(py, -1, 1)
      lean.rotation.set(pitch, yaw, roll, 'YXZ')

      // ---- arms
      poseArms(P, sx, sy, th)
      arms.r.fin.visible = P.finger > 0.5
      for (const k of ['l', 'r']) arms[k].s.updateMatrix()

      // ---- lower jaw
      const speaking = talk > 0.1
      const mouth = speaking && F.mouth === 'flat' ? 'smile' : F.mouth
      swap(lip, lipPair(mouth))
      tongue.visible = mouth === 'smile' || mouth === 'o' || mouth === 'smirk'
      if (tongue.visible) swap(tongue, tonguePair(mouth === 'o' ? 'o' : 'smile'))
      tongue.position.set(mouth === 'smirk' ? 0.05 : 0, mouth === 'o' ? -0.095 : -0.085 * (0.5 + 0.5 * F.mw), 0.0035)
      const jawScale = speaking ? 0.6 + talk * 0.75 : 0.55 + 0.45 * F.mw
      jaw.scale.set(1, mouth === 'flat' || mouth === 'frown' ? 1 : jawScale, 1)

      // ---- eyes
      const blink = Math.max(blinkAt(T0, seed), o.blink || 0)
      const archOn = F.lidB[0] > 0.45 && F.fx.arch > 0.4
      for (const k of ['l', 'r']) {
        const E = eyes[k]
        const i = k === 'l' ? 0 : 1
        E.e.scale.set(F.eye, F.eye * F.eyeY, 1)
        E.white.visible = E.pup.visible = !archOn
        E.arch.visible = archOn
        if (archOn) {
          E.lt.visible = E.lb.visible = false
          continue
        }
        let hT = Math.min(1, F.lidT[i] + P.lidT)
        let hB = F.lidB[i]
        hT = hT + (0.55 - hT) * blink
        hB = hB + (0.47 - hB) * blink
        if (hT + hB > 1.02) {
          const s = 1.02 / (hT + hB)
          hT *= s
          hB *= s
        }
        const qT = Math.round(THREE.MathUtils.clamp(hT, 0, 1) * LIDQ)
        const qB = Math.round(THREE.MathUtils.clamp(hB, 0, 1) * LIDQ)
        const qS = Math.round(THREE.MathUtils.clamp(F.lidA * E.side * (1 - blink), -0.7, 0.7) * 10)
        const pT = qT ? lidPair(E.id, true, qT, qS) : null
        const pB = qB ? lidPair(E.id, false, qB, qS) : null
        E.lt.visible = !!pT
        E.lb.visible = !!pB
        if (pT) swap(E.lt, pT)
        if (pB) swap(E.lb, pB)
        const ps = F.pup
        E.pm.scale.setScalar(ps)
        const R0 = Math.min(EYES[E.id].rx, EYES[E.id].ry)
        const maxOff = R0 - 0.05 * ps - 0.011
        const wob = F.fx.shiver * Math.sin(t * 17 + i) * 0.006
        E.pup.position.set(px * maxOff + wob, py * maxOff * 0.85, 0.004)
        E.chip.position.set(0.018 * ps, 0.02 * ps, 0.003)
      }
      // brows: on the flap, except surprised springs them off on tabs
      for (const k of ['l', 'r']) {
        const B = brows[k]
        const [raise, tilt, curl, hook] = F[k === 'l' ? 'bl' : 'br']
        swap(B.m, browPair(curl, hook, B.side))
        const by = BROWY + raise + (F.eye - 1) * 0.05
        const bx = 0.155 * B.side + (B.side > 0 ? 0.01 : 0) + P.browX
        B.b.position.set(bx, by, 0.012)
        B.b.rotation.z = tilt * B.side * 0.6
        B.tab.visible = raise > 0.05
        if (B.tab.visible) {
          B.tab.position.x = bx - 0.012 * B.side
          B.tab.scale.y = by - -0.03
          B.tab.rotation.z = -0.06 * B.side
        }
      }
      for (const ch of cheeks) {
        ch.scale.setScalar(F.cheek)
        ch.position.x = ch.userData.base.x
        ch.position.y = ch.userData.base.y + F.cheekY - Math.max(0, F.eye - 1.06) * 0.35
      }
      sweat.visible = F.fx.sweat > 0.35
      sweat.position.y = -0.1 - ((t * 0.08) % 0.05)
      shock.visible = F.fx.shock > 0.35
      for (const s of shock.children) {
        const a = s.userData.a
        const kk = 0.8 + 0.2 * Math.sin(t * 13 + a * 3)
        s.scale.set(1, kk * F.fx.shock, 1)
      }
      for (const m of toks) m.visible = P.tok > 0.45

      // ---- prompt stamp, cursor card, privilege
      const isRoot = !!o.root
      if (isRoot !== rootState) {
        rootState = isRoot
        stampMat.map = stampTex(isRoot ? '#' : '$', isRoot ? C.pink : C.navy)
        stampMat.needsUpdate = true
      }
      stamp.visible = !execName
      curG.visible = !!o.cursor && !execName
      if (curG.visible) {
        const ink = rootState ? C.pink : C.mustard
        if (ink !== curInk) {
          curInk = ink
          curFrontMat.map = cursorTex(false, ink)
          curBackMat.map = cursorTex(true, rootState ? C.pink : C.navy)
          curFrontMat.needsUpdate = curBackMat.needsUpdate = true
        }
        // 2 Hz blink: the card flips over to its hollow back
        const h = T0 * 2 + 0.5
        const k = Math.floor(h)
        const fr = h - k
        const fl = fr > 0.82 ? (fr - 0.82) / 0.18 : 0
        const ang = (k % 2) * Math.PI + fl * Math.PI
        const c = Math.cos(ang)
        curFlip.scale.x = Math.max(0.04, Math.abs(c))
        curFront.visible = c >= 0
        curBack.visible = c < 0
      }

      // ---- props
      receipt.visible = nb > 0.35
      slip.visible = (o.slip ?? 0) > 0.5

      // ---- crown
      root.updateMatrixWorld(true)
      _v.set(0, HB + 0.14 - BY1, 0)
      upper.localToWorld(_v)
      fig.crown.copy(_v)
    },
  }
  fig.set({ t: 0 })
  return fig
}
