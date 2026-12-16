// 3D ASCII: Dee as a sculpture of monospace characters standing in space.
//
// Her head IS the block cursor: a slab of text (a superellipse block, flat
// screen in front) printed with lines of her own .bash_history, shaded like an
// ASCII renderer (lit faces show the text, turning faces fall down the density
// ramp '@%#*+=-:. ', the silhouette is drawn in | / \ _). While she waits for
// input the whole slab blinks at 1 Hz between the solid block and a hollow
// frame, and a big '$' stands on top of it like a crest: "$ █".
//
// Her face is an emoticon puppet in a terminal window cut into the slab: eyes
// with pupils that dart and side-eye, lids that drop, brows, a mouth that talks
// - o O D, blends that visibly re-type themselves through scrambled glyphs, and
// text that falls off her when she is startled. Her coat is a bell of mustard
// ramp-glyphs with "PID 2048" printed across the back; her magnifying glass is
// a 'Q'. sudo turns every glyph into a pink '#'. exec rebuilds the copy out of
// the program's name (p s p s) and spells it as her crest and on her chest.
//
// All shading glyph choice happens in the vertex shader from (pose, light, t);
// the CPU only moves ~70 small cards (limbs, face, crest) per set().
import * as THREE from 'three'
import { hash, blinkAt } from '../../rig.js'

export const meta = {
  id: 'ascii',
  name: '3D ASCII',
  pitch:
    'A block cursor made of text. Her head is a slab printed with her own bash history, shaded like an ASCII renderer and outlined in | / \\ _; it blinks solid / hollow while she waits, under a big "$" crest. Her face is an emoticon puppet in a terminal window. sudo turns her to #; exec rebuilds the copy out of the program\'s name.',
  order: 21,
}

// ---------------------------------------------------------------- palette
const C = {
  core: '#141c31',
  coat: '#f0b83c',
  head: '#fff1d2',
  limb: '#f4dfae',
  face: '#fff8e8',
  pink: '#ff4f7b',
  teal: '#2fd0c6',
}
const col3 = (h) => new THREE.Color(h)
const COL = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, col3(v)]))

// ---------------------------------------------------------------- glyph atlas
// 16 x 13 cells on black: red = the glyph's fill, green = a navy outline round
// it (so text reads on cream paper and on her navy core alike).
// rows 0-5 printable ASCII on a common baseline (text), rows 6-11 the same
// characters each centred on its own ink (faces). Cell 95 is a full block,
// 95 + 96 a drop, 192 a disc (pupils).
const AC = 16
const AR = 13
const CW = 64
const CH = 96
let _atlas
function atlas() {
  if (_atlas) return _atlas
  const c = document.createElement('canvas')
  c.width = AC * CW
  c.height = AR * CH
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.textAlign = 'center'
  g.lineJoin = 'round'
  g.lineWidth = 8
  g.strokeStyle = '#0f0'
  g.font = '700 82px Menlo, "DejaVu Sans Mono", ui-monospace, monospace'
  const cell = (k, draw) => {
    const x = (k % AC) * CW
    const y = Math.floor(k / AC) * CH
    g.save()
    g.beginPath()
    g.rect(x, y, CW, CH)
    g.clip()
    draw(x, y)
    g.restore()
  }
  const both = (path) => {
    path()
    g.stroke()
    g.fillStyle = '#f00'
    path()
    g.fill()
  }
  for (let i = 1; i < 96; i++) {
    const ch = String.fromCharCode(32 + i)
    for (const half of [0, 1]) {
      cell(i + half * 96, (x, y) => {
        if (i === 95) {
          if (!half)
            both(() => {
              g.beginPath()
              g.rect(x + 6, y + 8, CW - 12, CH - 16)
            })
          else
            both(() => {
              g.beginPath()
              g.moveTo(x + CW / 2, y + 14)
              g.quadraticCurveTo(x + CW - 10, y + 58, x + CW / 2, y + CH - 14)
              g.quadraticCurveTo(x + 10, y + 58, x + CW / 2, y + 14)
            })
          return
        }
        g.textBaseline = 'alphabetic'
        let yy = y + 70
        if (half) {
          const m = g.measureText(ch)
          yy = y + CH / 2 + ((m.actualBoundingBoxAscent || 0) - (m.actualBoundingBoxDescent || 0)) / 2
        }
        g.strokeText(ch, x + CW / 2, yy)
        g.fillStyle = '#f00'
        g.fillText(ch, x + CW / 2, yy)
      })
    }
  }
  cell(192, (x, y) =>
    both(() => {
      g.beginPath()
      g.arc(x + CW / 2, y + CH / 2, 24, 0, Math.PI * 2)
    }),
  )
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  _atlas = t
  return t
}
const G = (ch) => ch.charCodeAt(0) - 32 // baseline glyph
const F = (ch) => ch.charCodeAt(0) - 32 + 96 // centred glyph
const BLOCK = 95
const DROP = 95 + 96
const DISC = 192
const TXT = (ch) => -2 - G(ch) // a text glyph that is still shaded by the light

// ---------------------------------------------------------------- shader
const VERT = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec3 aUp;    // shells: (column, row, 0); limbs: direction; hud: screen offset
attribute vec4 aCol;   // rgb tint, a = kind: 0 feet, 0.3 coat, 0.35 coat print, 1 head, 2 limb, 3 face/hud, 4 page text
attribute vec4 aG;     // glyph (-1 = shade by light, <= -2 = text glyph shaded by light), width, height, roll
attribute float aMode; // 0 billboard, 1 billboard rolled along aUp, 2 lies on the surface, 3 hud
uniform float uTime;
uniform float uSeed;
uniform float uRoot;
uniform float uExecLen;
uniform float uExec[12];
uniform vec3 uLight;
uniform vec3 uRootCol;
uniform vec3 uDim;
uniform vec4 uHole[4];
uniform vec4 uScreen;
uniform float uSwing;
uniform float uFlare;
uniform float uHollow;
uniform vec3 uBox;
uniform float uStartle;
uniform vec4 uBase; // root world position, height
varying vec2 vUv;
varying vec3 vCol;
float h1(float x) { return fract(sin(x * 12.9898 + 78.233) * 43758.5453); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
const float RAMP[10] = float[10](0., 14., 26., 13., 29., 11., 10., 3., 5., 32.);
void main() {
  vec3 lp = aPos;
  float kind = aCol.a;
  bool coat = kind > 0.2 && kind < 0.5;
  bool head = kind > 0.5 && kind < 1.5;
  float ci = aUp.x;
  float ri = aUp.y;
  if (coat) {
    // the coat's text lines hang and swing, the hem most
    float hem = clamp((0.74 - aPos.y) / 0.38, 0.0, 1.0);
    lp.xz *= 1.0 + (uFlare - 1.0) * hem;
    lp.x += sin(uTime * 1.9 + ri * 0.8) * 0.007 * hem;
    lp.z += -uSwing * 0.06 * hem * hem;
    lp.y += uSwing * uSwing * 0.015 * hem * hem;
  }
  float hh = h1(ci * 7.13 + ri * 3.71 + uSeed * 0.37);
  if (head && uStartle > 0.01 && hh > 0.86 && aNrm.z > -0.3) {
    // startled: loose characters drop off her
    float f = fract(uTime * 0.55 + hh * 13.0);
    lp += aNrm * (0.05 + f * 0.12) * uStartle;
    lp.y -= f * f * 0.8 * uStartle;
  }
  vec4 wc = modelMatrix * vec4(lp, 1.0);
  float sc = length(modelMatrix[0].xyz);
  vec3 wn = normalize(mat3(modelMatrix) * aNrm);
  vec3 V = normalize(cameraPosition - wc.xyz);
  float ndv = dot(wn, V);
  float g = aG.x;
  vec3 col = aCol.rgb;
  bool cut = false;
  bool gap = false;
  float wsc = 1.0;
  float gsc = 1.0;
  if (g < -0.5) {
    float id = ci * 1.618 + ri * 7.31 + uSeed * 101.0 + kind * 13.0;
    if (ndv < -0.1) cut = true;
    float l = dot(wn, normalize(uLight));
    float b = 0.5 * max(l, 0.0) + 0.36 * max(ndv, 0.0) + 0.1 * max(wn.y, 0.0) + 0.12;
    if (head) b += 0.2 * max(ndv, 0.0);
    b += (h1(id) - 0.5) * 0.16;
    float k = floor(uTime * 2.5 + h1(id * 1.31) * 5.0);
    if (h1(id * 0.73 + k * 3.1) > 0.93) b += (h1(id + k) - 0.5) * 0.5;
    if (head) {
      // the terminal window her face lives in, and room round the brows
      vec2 q = (aPos.xy - uScreen.xy) / uScreen.zw;
      if (aPos.z > 0.0 && pow(abs(q.x), 4.0) + pow(abs(q.y), 4.0) < 1.0) cut = true;
      for (int i = 0; i < 4; i++) {
        vec3 d = (aPos - uHole[i].xyz) / vec3(1.6, 1.0, 1.0);
        if (length(d) < uHole[i].w) cut = true;
      }
    }
    // now and then the terminal redraws her: a bright line sweeps down
    float sweep = fract(uTime / 6.0 + uSeed * 0.37);
    float hgt = (wc.y - uBase.y) / uBase.w;
    float band = exp(-pow((hgt - (1.15 - sweep * 3.0)) / 0.035, 2.0));
    b = max(b, band * 0.98);
    b = clamp(b, 0.0, 0.999);
    float sh = b;
    bool rim = abs(ndv) < 0.12;
    if (rim) {
      vec2 sn = (viewMatrix * vec4(wn, 0.0)).xy;
      float a = mod(atan(sn.y, sn.x) + 1.5707963, 3.14159265);
      if (a < 0.3927 || a > 2.7489) g = sn.y > 0.0 ? 63. : 13.;
      else if (a < 1.1781) g = 15.;
      else if (a < 1.9635) g = 92.;
      else g = 60.;
      sh = max(b, 0.62);
    } else {
      // the cursor blinks: the slab empties to its outline
      // thin the lattice where the surface turns away, so it stays text
      if (ndv < 0.45 && mod(abs(ci), 2.0) > 0.5) gap = true;
      if (abs(wn.y) > 0.7 && mod(abs(ri), 2.0) > 0.5) gap = true;
      wsc = mix(0.6, 1.0, clamp((ndv - 0.12) / 0.5, 0.0, 1.0));
      if (g < -1.5 && b > 0.4) { g = -g - 2.0; sh = 0.5 + b * 0.5; }
      else g = RAMP[int(b * 10.0)];
    }
    if (g < 0.5) gap = true;
    if (uRoot > 0.5) { g = 3.; col = uRootCol; }
    else if (uExecLen > 0.5 && !rim) {
      // the copy is rebuilt out of the program's name, in a bigger hand
      float cx = floor(ci * 0.5 + 100.0) + floor(ri * 0.5) * 3.0;
      float ix = mod(cx, uExecLen + 1.0);
      gap = mod(abs(ci), 2.0) > 0.5 || mod(abs(ri), 2.0) > 0.5 || ndv < 0.2 || ix > uExecLen - 0.5;
      g = uExec[int(ix)];
      gsc = 1.75;
      sh = max(sh, 0.7);
    }
    if (head && uHollow > 0.5) {
      // the cursor blinks off: the block empties to a wireframe of its edges
      vec3 q = abs(aPos) / uBox;
      float nx = step(0.86, q.x);
      float ny = step(0.82, q.y);
      float nz = step(0.78, q.z);
      float n = nx + ny + nz;
      if (n > 1.5) {
        g = n > 2.5 ? 11. : nx * nz > 0.5 ? 92. : ny * nz > 0.5 ? 13. : 15.;
        if (uRoot > 0.5) g = 3.;
        cut = ndv < -0.1 && nz < 0.5;
        gap = false;
        sh = 0.95;
        wsc = 1.0;
        gsc = 1.0;
      } else gap = true;
    }
    col = mix(uDim, col, 0.25 + 0.75 * sh);
    col = mix(col, vec3(1.0, 0.98, 0.92), smoothstep(0.72, 1.0, sh) * 0.55);
  } else if (kind < 2.5 && uRoot > 0.5) {
    col = uRootCol;
  }
  vec2 c = position.xy * aG.yz * sc;
  c.x *= wsc;
  c *= gsc;
  // far away, the face, the crest and the coat's print swell so they still read
  float sw = kind > 2.5 && kind < 3.5 ? 1.8 : kind > 0.32 && kind < 0.4 ? 1.35 : 1.0;
  if (sw > 1.0) {
    vec4 vc = viewMatrix * wc;
    float ndcH = aG.z * sc * projectionMatrix[1][1] / max(0.05, -vc.z);
    c *= clamp(0.07 / max(ndcH, 1e-4), 1.0, sw);
  }
  vec4 mv;
  if (aMode < 1.5) {
    float a = aG.w;
    if (aMode > 0.5) {
      vec2 d = (viewMatrix * vec4(mat3(modelMatrix) * aUp, 0.0)).xy;
      if (length(d) > 1e-5) a += atan(d.y, d.x);
    }
    c = rot(a) * c;
    mv = viewMatrix * wc;
    mv.xy += c;
  } else if (aMode > 2.5) {
    mv = viewMatrix * wc;
    mv.xy += aUp.xy * sc + rot(aG.w) * c;
  } else {
    if (ndv < 0.02) cut = true;
    vec3 up = normalize(mat3(modelMatrix) * aUp);
    vec3 rt = normalize(cross(up, wn));
    up = cross(wn, rt);
    c = rot(aG.w) * c;
    mv = viewMatrix * vec4(wc.xyz + rt * c.x + up * c.y, 1.0);
  }
  gl_Position = cut || gap ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
  float cx = mod(g, 16.0);
  float cy = floor(g / 16.0);
  vUv = vec2((cx + uv.x) / 16.0, 1.0 - (cy + 1.0 - uv.y) / 13.0);
  vCol = col;
}`
const FRAG = /* glsl */ `
uniform sampler2D uAtlas;
uniform vec3 uInk;
varying vec2 vUv;
varying vec3 vCol;
void main() {
  vec3 t = texture2D(uAtlas, vUv).rgb;
  float a = max(t.r, t.g);
  if (a < 0.4) discard;
  gl_FragColor = vec4(mix(uInk, vCol, smoothstep(0.3, 0.65, t.r)), 1.0);
  #include <colorspace_fragment>
}`

// ---------------------------------------------------------------- glyph batches
const QUAD = new THREE.PlaneGeometry(1, 1)
// write a Vector3, an [x, y, z] or (when absent) a default into attribute a
const setV = (a, i, v, x, y, z) => (v == null ? a.setXYZ(i, x, y, z) : v.isVector3 ? a.setXYZ(i, v.x, v.y, v.z) : a.setXYZ(i, v[0], v[1], v[2]))
class Batch {
  constructor(n, mat) {
    this.n = n
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = QUAD.index
    geo.setAttribute('position', QUAD.getAttribute('position'))
    geo.setAttribute('uv', QUAD.getAttribute('uv'))
    const A = (name, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size)
      geo.setAttribute(name, a)
      return a
    }
    this.pos = A('aPos', 3)
    this.nrm = A('aNrm', 3)
    this.up = A('aUp', 3)
    this.col = A('aCol', 4)
    this.g = A('aG', 4)
    this.mode = A('aMode', 1)
    geo.instanceCount = n
    this.geo = geo
    const m = new THREE.Mesh(geo, mat)
    m.frustumCulled = false
    // cards cast no shadow (the core does)
    Object.defineProperty(m, 'castShadow', { get: () => false, set: () => {} })
    m.name = 'glyphs'
    this.mesh = m
  }
  // p / n / up: arrays or Vector3s
  put(i, { p, n, up, col = COL.head, kind = 0, g = -1, w = 0.05, h = 0.075, roll = 0, mode = 0 }) {
    setV(this.pos, i, p, 0, 0, 0)
    setV(this.nrm, i, n, 0, 0, 1)
    setV(this.up, i, up, 0, 1, 0)
    const c = typeof col === 'string' ? col3(col) : col
    this.col.setXYZW(i, c.r, c.g, c.b, kind)
    this.g.setXYZW(i, g, w, h, roll)
    this.mode.setX(i, mode)
  }
  hide(i) {
    this.g.setXYZW(i, 0, 0, 0, 0)
  }
  dirty() {
    for (const a of [this.pos, this.nrm, this.up, this.col, this.g, this.mode]) a.needsUpdate = true
  }
}

// ---------------------------------------------------------------- shapes
// Every solid is a profile of (r, y) points swept round +Y; each cross-section
// is a superellipse |x/r|^e + |z/(r*az)|^e = 1 (e = 2: an oval, e = 4: a
// rounded block). Text is wrapped round it like a page: rows a line-height
// apart along the profile, characters a character-width apart along each row,
// column 0 on the front, counting to her left (+X).
const DX = 0.045
const DY = 0.0675
const spow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p)
function ring(r, rz, ex, M = 160) {
  const P = []
  let L = 0
  for (let i = 0; i <= M; i++) {
    const f = (i / M) * Math.PI * 2
    const x = r * spow(Math.sin(f), 2 / ex)
    const z = rz * spow(Math.cos(f), 2 / ex)
    if (i) L += Math.hypot(x - P[i - 1].x, z - P[i - 1].z)
    P.push({ x, z, s: L })
  }
  return { P, L }
}
function revolve(profile, { az = 1, ex = 2, lift = 0.012, dx = DX, dy = DY, s0 = dy / 2 } = {}) {
  const P = profile.map(([r, y]) => new THREE.Vector2(r, y))
  const cum = [0]
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]))
  const L = cum[cum.length - 1]
  const out = []
  let row = 0
  for (let s = s0; s < L; s += dy, row++) {
    let i = 1
    while (i < P.length - 1 && cum[i] < s) i++
    const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i - 1 + 1] - cum[i - 1])
    const r = P[i - 1].x + (P[i].x - P[i - 1].x) * u
    const y = P[i - 1].y + (P[i].y - P[i - 1].y) * u
    const tl = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) || 1
    const nr = -(P[i].y - P[i - 1].y) / tl
    const ny = (P[i].x - P[i - 1].x) / tl
    if (r < dx * 0.4) {
      out.push({ p: new THREE.Vector3(0, y, 0).addScaledVector(new THREE.Vector3(0, Math.sign(ny), 0), lift), n: new THREE.Vector3(0, Math.sign(ny) || 1, 0), row, col: 0 })
      continue
    }
    const rz = r * az
    const R = ring(r, rz, ex)
    const n = Math.max(1, Math.round(R.L / dx))
    let k = 1
    for (let j = 0; j < n; j++) {
      const sj = (j / n) * R.L
      while (k < R.P.length - 1 && R.P[k].s < sj) k++
      const a = R.P[k - 1]
      const b = R.P[k]
      const v = (sj - a.s) / Math.max(1e-9, b.s - a.s)
      const x = a.x + (b.x - a.x) * v
      const z = a.z + (b.z - a.z) * v
      let gx = (spow(x / r, ex - 1) / r) * ex
      let gz = (spow(z / rz, ex - 1) / rz) * ex
      const gl = Math.hypot(gx, gz) || 1
      gx /= gl
      gz /= gl
      const nn = new THREE.Vector3(nr * gx, ny, nr * gz).normalize()
      const p = new THREE.Vector3(x, y, z).addScaledVector(nn, lift)
      const col = j <= n / 2 ? j : j - n
      out.push({ p, n: nn, row, col })
    }
  }
  return out
}
// a navy solid for a profile, same cross-section, a little inset
function coreGeo(profile, { az = 1, ex = 2, inset = 0.03, seg = 48 } = {}) {
  const ys = profile.map(([, y]) => y)
  const top = Math.max(...ys) - inset
  const bot = Math.min(...ys) + inset
  const pts = [new THREE.Vector2(0, bot)]
  for (let i = profile.length - 1; i >= 0; i--) {
    const [r, y] = profile[i]
    pts.push(new THREE.Vector2(Math.max(0.001, r - inset), Math.min(top, Math.max(bot, y))))
  }
  pts.push(new THREE.Vector2(0, top))
  const g = new THREE.LatheGeometry(pts, seg)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const r = Math.hypot(x, z)
    const f = Math.atan2(x, z)
    p.setXYZ(i, r * spow(Math.sin(f), 2 / ex), p.getY(i), r * az * spow(Math.cos(f), 2 / ex))
  }
  g.computeVertexNormals()
  return g
}
const arcPts = (cx, cy, rx, ry, a0, a1, k) => {
  const out = []
  for (let i = 0; i <= k; i++) {
    const a = a0 + ((a1 - a0) * i) / k
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}

// ---------------------------------------------------------------- body plan
// head: the cursor block, centred on its own origin
const HW = 0.32 // half width
const HH = 0.38 // half height
const HZ = 0.56 // depth / width  (half depth 0.18)
const HEX = 4 // superellipse exponent
const HEAD_PROFILE = [
  [0, HH],
  [HW - 0.1, HH],
  ...arcPts(HW - 0.1, HH - 0.1, 0.1, 0.1, Math.PI / 2, 0, 6).slice(1),
  [HW, -HH + 0.08],
  ...arcPts(HW - 0.08, -HH + 0.08, 0.08, 0.08, 0, -Math.PI / 2, 4).slice(1),
  [0.14, -HH],
]
const FRONT = HW * HZ // z of the head's flat front
const NECK = 1.0 // headPivot height on the body
// coat: a bell with a domed top, a little flatter front-to-back
const HEM = 0.36
const COAT_TOP = 0.97
const COAT_Z = 0.8
const COAT_PROFILE = [
  ...arcPts(0, 0.8, 0.25, 0.17, Math.PI / 2, 0, 12),
  [0.27, 0.66],
  [0.31, 0.52],
  [0.35, 0.41],
  [0.375, HEM + 0.01],
  [0.33, HEM - 0.01],
]
const SHOULDER = [0.25, 0.84, 0.0]
const HIP = [0.11, 0.44, 0.0]

// Poses as intents: where the hands go (body-local, her own left is +X),
// which way each elbow bows, what each hand is, how the head and body sit,
// and where her eyes go (gx, gy: -1..1 on her face screen).
const POSE = {
  idle: { L: [0.36, 0.5, 0.06], R: [-0.36, 0.5, 0.06], bL: [0.07, 0.0, -0.02], bR: [-0.07, 0.0, -0.02], hL: 'o', hR: 'o' },
  point: { R: [-0.62, 1.08, 0.72], bR: [0, 0, 0], hR: '>', L: [0.34, 0.52, -0.04], hy: -0.22, lean: 0.05, twist: -0.12, gx: -0.9 },
  think: { R: [-0.12, 1.02, 0.42], bR: [-0.2, -0.2, 0.12], hR: 'Q', L: [0.05, 0.68, 0.36], bL: [0.16, -0.1, 0.06], hL: 'o', hz: 0.12, hx: -0.05, gx: 0.6, gy: 0.7 },
  shrug: { L: [0.62, 0.86, 0.2], R: [-0.62, 0.86, 0.2], bL: [0.04, -0.17, 0.0], bR: [-0.04, -0.17, 0.0], hL: 'o', hR: 'o', hz: 0.14, hx: -0.04, lift: 0.05, gy: 0.4 },
  hips: { L: [0.31, 0.6, 0.04], R: [-0.31, 0.6, 0.04], bL: [0.27, 0.06, -0.06], bR: [-0.27, 0.06, -0.06], hL: 'o', hR: 'o', lean: -0.05, hx: -0.06 },
  notebook: { L: [0.3, 0.8, 0.46], R: [-0.24, 0.92, 0.52], bL: [0.1, -0.12, 0.0], bR: [-0.1, -0.12, 0.0], hL: 'o', hR: 'Q', hx: 0.22, gy: -0.9, gx: 0.2 },
  type: { L: [0.16, 0.68, 0.47], R: [-0.16, 0.68, 0.47], bL: [0.1, -0.1, 0.0], bR: [-0.1, -0.1, 0.0], hL: 'm', hR: 'm', hx: 0.2, lean: 0.06, gy: -0.8 },
  wave: { R: [-0.62, 1.42, 0.12], bR: [-0.12, -0.12, 0.0], hR: 'o', hz: -0.1 },
  knock: { R: [-0.12, 1.0, 0.64], bR: [-0.12, -0.12, 0.0], hR: '@', lean: 0.06 },
  arms: { L: [-0.2, 0.74, 0.3], R: [0.2, 0.7, 0.32], bL: [0.32, 0.04, 0.14], bR: [-0.32, 0.04, 0.14], hL: 'o', hR: 'o', hx: -0.12, gx: -0.5 },
  lookup: { L: [0.42, 0.5, 0.02], R: [-0.3, 1.3, 0.32], bR: [-0.14, -0.1, 0.04], hR: 'Q', hx: -0.4, lean: -0.08, gy: 1 },
  crouch: { L: [0.2, 0.46, 0.32], R: [-0.2, 0.46, 0.32], bL: [0.14, 0.04, 0.04], bR: [-0.14, 0.04, 0.04], hL: 'o', hR: 'o', hx: 0.18, lean: 0.1, crouch: 1, sy: -0.3, drop: 0.08, flare: 0.1, gy: -0.6 },
}
const NUM = ['hx', 'hy', 'hz', 'lean', 'twist', 'crouch', 'lift', 'sy', 'drop', 'flare', 'gx', 'gy']

// Faces: a puppet's settings, blended numerically. Per eye (her left, her
// right): glyph, size, lid (0 open .. 1 shut); brows [raiseL, tiltL, raiseR,
// tiltR]; mouth glyph, roll, size, x; pupil bias; head squash; extras.
const H = Math.PI / 2
const FACE = {
  neutral: { eye: ['o', 'o'], es: [1, 1], lid: [0, 0], brow: [0, 0, 0, 0], mouth: '-', mr: 0, ms: [1.3, 1], mx: 0, pup: [0, 0] },
  happy: { eye: ['^', '^'], es: [1.15, 1.15], lid: [0, 0], brow: [0.03, -0.1, 0.03, -0.1], mouth: 'D', mr: -H, ms: [1.05, 1.15], mx: 0, pup: [0, 0], cheeks: 1, squash: [1.03, 0.97] },
  skeptical: { eye: ['o', 'O'], es: [0.8, 1.3], lid: [0.5, 0], brow: [-0.04, -0.25, 0.09, 0.3], mouth: '~', mr: 0.15, ms: [0.9, 0.9], mx: 0.05, pup: [-0.8, 0], mark: '?' },
  surprised: { eye: ['O', 'O'], es: [1.35, 1.35], lid: [0, 0], brow: [0.09, 0, 0.09, 0], mouth: 'O', mr: 0, ms: [0.9, 1.0], mx: 0, pup: [0, 0], mark: '!', squash: [0.95, 1.07], startle: 1 },
  worried: { eye: ['o', 'o'], es: [0.9, 0.9], lid: [0, 0], brow: [0.05, -0.45, 0.05, -0.45], mouth: '~', mr: 0, ms: [1.1, 1], mx: 0, pup: [0, 0.8], sweat: 1, squash: [1.02, 0.97], tremble: 1 },
  determined: { eye: ['o', 'o'], es: [0.95, 0.95], lid: [0.28, 0.28], brow: [-0.03, 0.5, -0.03, 0.5], mouth: '=', mr: 0, ms: [1.2, 0.8], mx: 0, pup: [0, -0.2], squash: [1.03, 0.98] },
  smug: { eye: ['o', 'o'], es: [1, 1], lid: [0.6, 0.6], brow: [0.0, 0.12, 0.06, -0.15], mouth: ')', mr: -H - 0.35, ms: [0.9, 1.0], mx: -0.05, pup: [0.9, 0], mark: '~' },
}
const FNUM = ['es', 'lid', 'brow', 'ms', 'pup', 'squash']
const RAMP = '@%#*+=-:.'

// the page printed on her head: her own history, one command a line
const PAGE = ['ps aux | grep 2048', 'ls -la /tmp', 'cat /proc/1337/status', 'kill -0 1337', 'whoami', 'grep -r cron /etc', 'tail -f auth.log', 'lsof -p 1337', 'echo $?', 'cd /proc/self']

// .bash_history, as a floating ASCII box
const HISTORY = [
  '+-------------------+',
  '| 41  ps aux        |',
  '| 42  ls -la /tmp   |',
  '| 43  grep 2048 log |',
  '| 44  kill -0 1337  |',
  '+-------------------+',
]

let _slipTex
function slipTex() {
  if (_slipTex) return _slipTex
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 176
  const g = c.getContext('2d')
  g.fillStyle = '#fbf3e0'
  g.fillRect(0, 0, 128, 176)
  g.fillStyle = '#1F2A44'
  g.font = '700 16px Menlo, ui-monospace, monospace'
  const L = [' PID CMD', '2048 bash', '2051 ps', ' 311 cron', '1337 ???']
  L.forEach((s, i) => g.fillText(s, 8, 30 + i * 26))
  g.fillStyle = '#FF4F7B'
  g.fillRect(6, 30 + 4 * 26 + 6, 116, 4)
  g.fillStyle = '#1F2A44'
  for (let x = 0; x < 128; x += 10) g.fillRect(x, 168, 5, 8)
  _slipTex = new THREE.CanvasTexture(c)
  _slipTex.colorSpace = THREE.SRGBColorSpace
  return _slipTex
}

// ---------------------------------------------------------------- build
const V = Array.from({ length: 10 }, () => new THREE.Vector3())
const _m = new THREE.Matrix4()
const qb = (a, b, c, t, out) => {
  const u = 1 - t
  return out.set(u * u * a.x + 2 * u * t * b.x + t * t * c.x, u * u * a.y + 2 * u * t * b.y + t * t * c.y, u * u * a.z + 2 * u * t * b.z + t * t * c.z)
}
const qbd = (a, b, c, t, out) =>
  out.set(2 * (1 - t) * (b.x - a.x) + 2 * t * (c.x - b.x), 2 * (1 - t) * (b.y - a.y) + 2 * t * (c.y - b.y), 2 * (1 - t) * (b.z - a.z) + 2 * t * (c.z - b.z))
const clamp = THREE.MathUtils.clamp

export function make({ seed = 1 } = {}) {
  const U = {
    uAtlas: { value: atlas() },
    uInk: { value: col3(C.core) },
    uTime: { value: 0 },
    uSeed: { value: seed },
    uRoot: { value: 0 },
    uExecLen: { value: 0 },
    uExec: { value: new Array(12).fill(0) },
    uLight: { value: new THREE.Vector3(0.45, 0.75, 0.55).normalize() },
    uRootCol: { value: col3(C.pink) },
    uDim: { value: col3('#2c3b66') },
    uHole: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 9, 0)) },
    uScreen: { value: new THREE.Vector4(0, -0.03, 0.235, 0.25) },
    uSwing: { value: 0 },
    uFlare: { value: 1 },
    uHollow: { value: 0 },
    uBox: { value: new THREE.Vector3(HW, HH, HW * HZ) },
    uStartle: { value: 0 },
    uBase: { value: new THREE.Vector4(0, 0, 0, 2.0) },
  }
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG })
  const coreMat = new THREE.MeshBasicMaterial({ color: C.core, side: THREE.DoubleSide })

  const root = new THREE.Group()
  root.name = 'ascii'
  const rig = new THREE.Group()
  root.add(rig)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.44, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  const shell = (pts, b, paint, off = 0) => {
    pts.forEach((q, i) => {
      const o = paint(q)
      b.put(off + i, { p: q.p, n: q.n, up: [q.col, q.row, 0], w: DX * 1.3, h: DY * 1.15, ...o })
    })
  }

  // ---- coat
  const body = new THREE.Group()
  rig.add(body)
  {
    const pts = revolve(COAT_PROFILE, { az: COAT_Z })
    // the collar: a turned-up ring of | round the front of the neck
    const collar = []
    for (const [y, r] of [
      [0.95, 0.21],
      [1.02, 0.23],
    ])
      for (const a of [-1.0, -0.72, 0.72, 1.0]) collar.push({ p: new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r * COAT_Z + 0.02), a })
    const b = new Batch(pts.length + collar.length, mat)
    // print on the back: PID / 2048, on the two rows nearest these heights
    const rowY = {}
    for (const q of pts) rowY[q.row] = q.p.y
    const near = (y) => +Object.keys(rowY).reduce((a, k) => (Math.abs(rowY[k] - y) < Math.abs(rowY[a] - y) ? k : a))
    const back = { [near(0.8)]: 'PID', [near(0.72)]: '2048' }
    const belt = near(0.56)
    // rank the back cards of each printed row from the one nearest the centre
    const rank = new Map()
    for (const r in back) {
      const q = pts.filter((v) => v.row === +r && v.n.z < -0.5).sort((u, v) => v.p.x - u.p.x)
      let c0 = 0
      q.forEach((v, i) => Math.abs(v.p.x) < Math.abs(q[c0].p.x) && (c0 = i))
      q.forEach((v, i) => rank.set(v, i - c0))
    }
    shell(pts, b, (q) => {
      const { p, n, row } = q
      const s = back[row]
      if (s && n.z < -0.5) {
        const k = rank.get(q) + Math.floor((s.length - 1) / 2)
        if (k >= 0 && k < s.length) return { g: G(s[k]), col: COL.face, kind: 0.35 }
      }
      const lap = (p.y - 0.6) * 0.5
      if (row === belt && n.z > -0.3) return { g: G('='), col: COL.head, kind: 0.35 }
      if (n.z > 0.45 && p.y > 0.6 && p.y < 0.95 && Math.abs(Math.abs(p.x) - lap) < 0.024) return { g: G(p.x > 0 ? '/' : '\\'), col: COL.head, kind: 0.35 }
      if (n.z > 0.75 && Math.abs(p.x) < 0.023 && p.y < rowY[belt]) return { g: G('|'), col: COL.head, kind: 0.35 }
      return { col: COL.coat, kind: 0.3 }
    })
    collar.forEach(({ p, a }, i) => b.put(pts.length + i, { p, n: [Math.sin(a), 0, Math.cos(a)], col: COL.head, kind: 0.35, g: F('|'), w: 0.06, h: 0.1, roll: -a * 0.25 }))
    b.dirty()
    body.add(b.mesh)
    const core = new THREE.Mesh(coreGeo(COAT_PROFILE.filter(([, y]) => y < COAT_TOP - 0.02).concat([]), { az: COAT_Z, ex: 2, inset: 0.03, seg: 32 }), coreMat)
    core.castShadow = true
    body.add(core)
  }

  // ---- head: the cursor block, on a pivot at the neck
  let headCore
  const headPivot = new THREE.Group()
  headPivot.position.y = NECK
  body.add(headPivot)
  const head = new THREE.Group()
  head.position.y = HH
  headPivot.add(head)
  {
    const pts = revolve(HEAD_PROFILE, { az: HZ, ex: HEX, lift: 0.012 })
    const b = new Batch(pts.length, mat)
    const lines = []
    let row0 = 0
    for (const q of pts) row0 = Math.max(row0, q.row)
    shell(pts, b, ({ row, col }) => {
      // each row is a line of her history, starting at the left of her face
      if (!lines[row]) lines[row] = '$ ' + PAGE[(row * 3 + Math.floor(seed * 7)) % PAGE.length] + '   '
      const s = lines[row]
      const k = (((col + 7) % s.length) + s.length) % s.length
      const ch = s[k]
      return { col: COL.head, kind: 1, g: TXT(ch) }
    })
    b.dirty()
    head.add(b.mesh)
    const core = new THREE.Mesh(coreGeo(HEAD_PROFILE.concat([[0, -HH]]), { az: HZ, ex: HEX, inset: 0.025 }), coreMat)
    core.castShadow = true
    head.add(core)
    headCore = core
  }
  // face cards: 0-1 eyes, 2-3 brows, 4 mouth, 5-6 cheeks, 7 sweat, 8-9 pupils,
  // 10-11 lids, 12-13 lid lines, 14 tear
  const face = new Batch(16, mat)
  head.add(face.mesh)

  // ---- feet
  const feet = {}
  for (const s of [1, -1]) {
    const g = new THREE.Group()
    const prof = arcPts(0, 0, 0.1, 0.065, Math.PI / 2, -Math.PI / 2, 16)
    const pts = revolve(prof, { az: 1.5, dx: 0.034, dy: 0.05, lift: 0.008 })
    const b = new Batch(pts.length, mat)
    shell(pts, b, () => ({ col: COL.limb, w: 0.04, h: 0.058 }))
    b.dirty()
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), coreMat)
    core.scale.set(0.09, 0.055, 0.14)
    core.castShadow = true
    g.add(b.mesh, core)
    rig.add(g)
    feet[s] = g
  }

  // ---- limbs, hands, crest, marks, chest print: a small batch in rig space
  const ARM_N = 11
  const LEG_N = 6
  const CREST_N = 8
  const I = { armL: 0, armR: ARM_N + 1 }
  I.legL = 2 * (ARM_N + 1)
  I.legR = I.legL + LEG_N
  I.crest = I.legR + LEG_N
  I.mark = I.crest + CREST_N
  I.chest = I.mark + 1
  const DYN = I.chest + 4
  const dyn = new Batch(DYN, mat)
  rig.add(dyn.mesh)

  // ---- notebook: .bash_history as a box of text cards, held out in front
  const sheet = new THREE.Group()
  {
    const cells = []
    HISTORY.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch !== ' ') cells.push({ ch, r, c })
      }),
    )
    const b = new Batch(cells.length, mat)
    const cw = 0.03
    const chh = 0.048
    const W = HISTORY[0].length
    cells.forEach(({ ch, r, c }, i) => {
      const border = r === 0 || r === HISTORY.length - 1 || ch === '|'
      const num = c >= 2 && c <= 3 && !border
      const hot = r === 4 && !border && !num
      b.put(i, {
        p: [(c - (W - 1) / 2) * cw, ((HISTORY.length - 1) / 2 - r) * chh, 0],
        col: border ? COL.coat : num ? COL.teal : hot ? COL.pink : COL.face,
        kind: 4,
        g: G(ch),
        w: cw * 1.15,
        h: chh,
        mode: 2,
      })
    })
    b.dirty()
    sheet.add(b.mesh)
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W * cw + 0.03, HISTORY.length * chh + 0.03), new THREE.MeshBasicMaterial({ color: C.core, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false }))
    back.position.z = -0.01
    sheet.add(back)
    sheet.position.set(0, 0.8, 0.46)
    sheet.rotation.x = -0.5
    body.add(sheet)
  }

  // ---- the printed slip (paper, from the paper city), held up like a ticket;
  // a sprite, so it reads from any side
  const slip = new THREE.Sprite(new THREE.SpriteMaterial({ map: slipTex() }))
  slip.center.set(0.5, 0.08)
  slip.scale.set(0.22, 0.3, 1)
  slip.position.set(-0.32, 1.0, 0.3)
  body.add(slip)

  let execName = null
  const P = { L: [0, 0, 0], R: [0, 0, 0], bL: [0, 0, 0], bR: [0, 0, 0], hL: 'o', hR: 'o' }
  const FB = { es: [0, 0], lid: [0, 0], brow: [0, 0, 0, 0], ms: [0, 0], pup: [0, 0], squash: [0, 0] }
  const fig = {
    root,
    crown: new THREE.Vector3(),
    parts: { body, head, rig },
    exec(name) {
      execName = name || null
      const s = execName ? execName.slice(0, 12) : ''
      U.uExecLen.value = s.length
      for (let i = 0; i < 12; i++) U.uExec.value[i] = i < s.length ? G(s[i]) : 0
    },
    set(o) {
      const t = o.t ?? 0
      const S = o.scale ?? 1
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      rig.scale.setScalar(S)
      U.uTime.value = t
      U.uRoot.value = o.root ? 1 : 0
      U.uSwing.value = o.walk != null ? Math.sin(o.walk * Math.PI * 2 - 0.7) : 0
      U.uBase.value.set(root.position.x, root.position.y, root.position.z, 2.0 * S)
      // the head is the cursor: waiting for input, it blinks solid / hollow at 1 Hz
      const hollow = !!o.cursor && t - Math.floor(t) >= 0.5
      U.uHollow.value = hollow ? 1 : 0
      headCore.visible = !hollow

      // ---- pose blend
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      for (const s of ['L', 'R', 'bL', 'bR']) for (let j = 0; j < 3; j++) P[s][j] = POSE.idle[s][j]
      P.hL = P.hR = 'o'
      for (const k of NUM) P[k] = 0
      let bestL = 0
      let bestR = 0
      for (const k in pose) {
        const p = POSE[k]
        const w = pose[k]
        if (!p || !w || k === 'idle') continue
        for (const s of ['L', 'R', 'bL', 'bR']) if (p[s]) for (let j = 0; j < 3; j++) P[s][j] += (p[s][j] - POSE.idle[s][j]) * w
        for (const n of NUM) if (p[n]) P[n] += p[n] * w
        if (p.hL && p.L && w > bestL) (bestL = w), (P.hL = p.hL)
        if (p.hR && p.R && w > bestR) (bestR = w), (P.hR = p.hR)
      }
      // little motions
      const wv = pose.wave || 0
      P.R[0] += Math.sin(t * 9) * 0.1 * wv
      P.R[1] += Math.cos(t * 9) * 0.03 * wv
      const kn = pose.knock || 0
      P.R[2] += Math.max(0, Math.sin(t * 11)) * 0.12 * kn
      const ty = pose.type || 0
      P.L[1] += Math.max(0, Math.sin(t * 21)) * 0.04 * ty
      P.R[1] += Math.max(0, Math.sin(t * 17 + 1)) * 0.04 * ty
      const slipOut = (o.slip ?? 0) > 0.5
      if (slipOut) {
        // hold the slip up, reading side out
        P.R[0] = -0.32
        P.R[1] = 1.0
        P.R[2] = 0.3
        P.hR = 'o'
      }

      // breathing + idle sway
      const breathe = Math.sin(t * 2.1 + seed) * 0.5 + 0.5
      P.hz += Math.sin(t * 0.7 + seed * 2) * 0.03
      P.hy += Math.sin(t * 0.43 + seed) * 0.05

      // ---- walk
      const walking = o.walk != null
      let swing = 0
      let bob = 0
      let contact = 0
      if (walking) {
        const ph = o.walk * Math.PI * 2
        swing = Math.sin(ph)
        bob = Math.abs(Math.cos(ph)) * 0.09
        contact = 1 - Math.abs(Math.cos(ph))
        const free = 1 - Math.min(1, (pose.point || 0) + (pose.notebook || 0) + (slipOut ? 1 : 0))
        P.L[2] += -swing * 0.35
        P.R[2] += swing * 0.35 * free
        P.lean += 0.06
      }
      const crouch = P.crouch
      const sy = 1 + P.sy
      body.position.y = bob - contact * 0.02 + breathe * 0.006
      body.rotation.set(P.lean, P.twist, walking ? swing * 0.12 : 0)
      body.scale.set(1 + crouch * 0.05, sy * (1 + breathe * 0.01) - 0.06 * contact, 1 + crouch * 0.05)
      U.uFlare.value = 1 + P.flare
      // the head keeps its shape when the body squashes
      headPivot.scale.set(1, 1 / body.scale.y, 1)
      headPivot.position.y = NECK - P.drop

      // ---- face: blend the puppet's numbers, swap glyphs only past half
      const em = typeof o.emote === 'string' ? { [o.emote]: 1 } : o.emote || { neutral: 1 }
      let tot = 0
      let top = 'neutral'
      let topW = 0
      for (const k in em) {
        if (!FACE[k] || !(em[k] > 0)) continue
        tot += em[k]
        if (em[k] > topW) (topW = em[k]), (top = k)
      }
      for (const k of FNUM) FB[k].fill(0)
      let mx = 0
      let mr = 0
      let cheeks = 0
      let sweat = 0
      let tremble = 0
      let startle = 0
      const wsum = tot > 0 ? tot : 1
      const ems = tot > 0 ? em : { neutral: 1 }
      for (const k in ems) {
        const f = FACE[k]
        if (!f || !(ems[k] > 0)) continue
        const w = ems[k] / wsum
        for (const n of FNUM) {
          const v = f[n] || [1, 1]
          for (let j = 0; j < FB[n].length; j++) FB[n][j] += v[j] * w
        }
        mx += f.mx * w
        mr += f.mr * w
        cheeks += (f.cheeks || 0) * w
        sweat += (f.sweat || 0) * w
        tremble += (f.tremble || 0) * w
        startle += (f.startle || 0) * w
      }
      const Fg = FACE[topW / wsum > 0.5 ? top : 'neutral']
      const scramble = tot > 0 && topW / wsum > 0.25 && topW / wsum < 0.75
      U.uStartle.value = startle
      const talk = clamp(o.talk || 0, 0, 1)
      // crouch is a minimise: the window shrinks as she ducks into her coat
      const hs = 1 - P.crouch * 0.18
      head.scale.set(FB.squash[0] * hs, (FB.squash[1] + talk * 0.04) * hs, FB.squash[0] * hs)
      if (tremble > 0.3) P.hz += Math.sin(t * 47) * 0.012 * tremble

      // ---- head aim: a little turn, the rest goes into the eyes
      let yaw = P.hy
      let pitch = P.hx - talk * 0.04
      let gx = clamp(P.gx, -1, 1)
      let gy = clamp(P.gy, -1, 1)
      if (o.look) {
        const d = V[0].copy(o.look).sub(root.position)
        d.y -= (NECK + HH) * S
        const fy = root.rotation.y
        const lx = Math.cos(fy) * d.x - Math.sin(fy) * d.z
        const lz = Math.sin(fy) * d.x + Math.cos(fy) * d.z
        const ay = Math.atan2(lx, lz)
        const ap = -Math.atan2(d.y, Math.hypot(lx, lz))
        yaw += clamp(ay, -0.55, 0.55)
        pitch += clamp(ap, -0.35, 0.3)
        gx = clamp(ay / 0.9, -1, 1)
        gy = clamp(-ap / 0.5, -1, 1)
      } else {
        // idle eye darts
        const k = Math.floor(t * 0.8 + seed * 0.3)
        const on = hash(k * 1.7 + seed) > 0.45
        if (on && !P.gx && !P.gy) {
          gx += (hash(k * 3.1 + seed) - 0.5) * 1.2
          gy += (hash(k * 5.3 + seed) - 0.5) * 0.6
        }
      }
      headPivot.rotation.set(pitch * 0.4, yaw * 0.4, P.hz * 0.4 - swing * 0.08)
      head.rotation.set(pitch * 0.6, yaw * 0.6, P.hz * 0.6, 'YXZ')
      head.position.y = HH * hs - (P.lift || 0) + startle * 0.03

      // face slides across the screen toward the gaze, a puppet's eyes
      const fsx = gx * 0.045
      const fsy = gy * 0.03
      const fz = FRONT + 0.03
      const blink = Math.max(blinkAt(t, seed), o.blink || 0)
      const scr = (i, ch) => (scramble ? F(RAMP[Math.floor(hash(Math.floor(t * 24) + i * 7.7 + seed) * RAMP.length)]) : F(ch))
      const detBeat = top === 'determined' && topW / wsum > 0.5 && t / 3.2 - Math.floor(t / 3.2) > 0.55 && t / 3.2 - Math.floor(t / 3.2) < 0.68
      for (const s of [0, 1]) {
        const side = s === 0 ? 1 : -1
        let ch = Fg.eye[s]
        if (detBeat) ch = s === 0 ? '<' : '>'
        const es = FB.es[s]
        const round = ch === 'o' || ch === 'O'
        const ex = side * 0.115 + fsx
        const ey = 0.04 + fsy
        const w = 0.16 * es
        const h = 0.24 * es
        let lid = clamp(FB.lid[s], 0, 1)
        if (blink > 0.5) {
          if (round) lid = 1
          else ch = '-'
        }
        face.put(s, { p: [ex, ey, fz], col: COL.face, kind: 3, g: scr(s, ch), w, h })
        // pupils, toward the gaze and the emote's bias
        const eh = h * (ch === 'O' ? 0.3 : 0.22)
        const ew = w * (ch === 'O' ? 0.33 : 0.27)
        if (round && !scramble && lid < 0.9) {
          const px = clamp(gx * 0.7 + FB.pup[0], -1, 1)
          const py = clamp(gy * 0.7 + FB.pup[1], -1, 1)
          const pr = ch === 'O' ? 0.024 * es : 0.019 * es
          face.put(8 + s, { p: [ex + px * Math.max(0, ew - pr * 1.6), ey + py * Math.max(0, eh - pr * 1.6) - lid * eh * 0.3, fz + 0.006], col: COL.face, kind: 3, g: DISC, w: (pr * 2 * 64) / 48, h: (pr * 2 * 96) / 48 })
        } else face.hide(8 + s)
        // lids: a block of the core's navy pulled down over the eye, edged with a -
        if (round && lid > 0.04) {
          const topE = ey + eh + 0.012
          const edge = topE - lid * (2 * eh + 0.024)
          const LH = topE - edge + 0.012
          face.put(10 + s, { p: [ex, edge + LH / 2, fz + 0.012], col: COL.core, kind: 3, g: BLOCK, w: ((ew * 2 + 0.03) * 64) / 52, h: (LH * 96) / 80 })
          face.put(12 + s, { p: [ex, edge, fz + 0.016], col: COL.face, kind: 3, g: F('-'), w: w * 1.25, h: h * 0.7 })
        } else {
          face.hide(10 + s)
          face.hide(12 + s)
        }
        // brows
        const ra = FB.brow[s * 2]
        const ti = FB.brow[s * 2 + 1]
        const by = 0.175 + ra * 1.6 + (es - 1) * 0.13 + fsy
        face.put(2 + s, { p: [side * 0.12 + fsx, by, fz + 0.02], col: COL.face, kind: 3, g: scr(2 + s, '-'), w: 0.21, h: 0.17, roll: ti * side })
        U.uHole.value[s].set(side * 0.12 + fsx, by, FRONT, 0.065)
      }
      // mouth: the emote's glyph, or - o O D with the voice
      {
        let ch = Fg.mouth
        let roll = top === 'neutral' || topW / wsum > 0.5 ? Fg.mr : mr
        let ms0 = FB.ms[0]
        let ms1 = FB.ms[1]
        if (talk > 0.04) {
          ch = talk < 0.15 ? '-' : talk < 0.4 ? 'o' : talk < 0.7 ? 'O' : 'D'
          roll = ch === 'D' ? -H : 0
          ms0 = 1 + talk * 0.2
          ms1 = 0.9 + talk * 0.5
        }
        face.put(4, { p: [mx + fsx * 0.6, -0.16 + fsy * 0.6, fz], col: COL.face, kind: 3, g: scr(4, ch), w: 0.17 * ms0, h: 0.24 * ms1, roll })
      }
      for (const s of [0, 1]) {
        if (cheeks > 0.5) {
          const side = s === 0 ? 1 : -1
          face.put(5 + s, { p: [side * 0.18 + fsx * 0.5, -0.07, fz], col: COL.pink, kind: 3, g: F('*'), w: 0.11, h: 0.15 })
        } else face.hide(5 + s)
      }
      if (sweat > 0.5) {
        const p = V[1].set(-HW - 0.02, 0.24 - ((t * 0.15) % 0.08), 0.12)
        face.put(7, { p, col: COL.teal, kind: 3, g: DROP, w: 0.09, h: 0.14 })
        face.put(14, { p: [0.105 + fsx, -0.05, fz], col: COL.teal, kind: 3, g: F(','), w: 0.12, h: 0.17 })
      } else {
        face.hide(7)
        face.hide(14)
      }
      face.hide(15)
      face.dirty()

      // ---- limbs, in rig space
      body.updateMatrix()
      headPivot.updateMatrix()
      head.updateMatrix()
      const BM = body.matrix
      const limb = (base, a, ctrl, c, n, glyph, color, w, h, handCh, handSize, handRoll = 0) => {
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n
          qb(a, ctrl, c, u, V[5])
          qbd(a, ctrl, c, u, V[6])
          dyn.put(base + i, { p: V[5], up: V[6], col: color, kind: 2, g: G(glyph), w, h, mode: 1 })
        }
        if (handCh != null) dyn.put(base + n, { p: c, up: V[6], col: COL.head, kind: 2, g: F(handCh), w: handSize, h: handSize * 1.4, mode: handCh === '>' ? 1 : 0, roll: handRoll })
      }
      const arrow = (pose.point || 0) > 0.5 && !slipOut
      for (const s of [1, -1]) {
        const k = s > 0 ? 'L' : 'R'
        const sh = V[2].set(SHOULDER[0] * s, SHOULDER[1] + (P.lift || 0), SHOULDER[2]).applyMatrix4(BM)
        const hand = V[3].fromArray(P[k]).applyMatrix4(BM)
        const bow = V[7].fromArray(P['b' + k])
        const bl = bow.length()
        const mid = V[4].copy(sh).lerp(hand, 0.5).add(bow.transformDirection(BM).multiplyScalar(bl))
        const base = s > 0 ? I.armL : I.armR
        if (s < 0 && arrow) {
          // her arm becomes an arrow: ------>
          const dir = V[6].copy(hand).sub(sh)
          const len = dir.length()
          dir.divideScalar(len)
          for (let i = 0; i < ARM_N; i++) {
            if (i < 6) dyn.put(base + i, { p: V[5].copy(hand).addScaledVector(dir, -0.17 - (5 - i) * 0.11), up: dir, col: COL.head, kind: 2, g: F('-'), w: 0.1, h: 0.16, mode: 1 })
            else dyn.hide(base + i)
          }
          dyn.put(base + ARM_N, { p: V[5].copy(hand).addScaledVector(dir, -0.04), up: dir, col: COL.head, kind: 2, g: F('>'), w: 0.26, h: 0.36, mode: 1 })
        } else {
          const hc = P['h' + k]
          const big = hc === 'Q'
          limb(base, sh, mid, hand, ARM_N, '=', COL.limb, 0.09, 0.17, hc, big ? 0.22 : 0.14, big ? 0.35 * s : 0)
        }
        // legs
        const hip = V[2].set(HIP[0] * s, HIP[1], 0).applyMatrix4(BM)
        const stride = walking ? Math.sin(o.walk * Math.PI * 2) * s : 0
        const lift = walking ? Math.max(0, Math.cos(o.walk * Math.PI * 2) * s) * 0.08 : 0
        const foot = V[3].set(0.13 * s + crouch * 0.08 * s, 0.06 + lift, stride * 0.3 + crouch * 0.04)
        const knee = V[4].copy(hip).lerp(foot, 0.5).add(V[7].set(0.03 * s + crouch * 0.1 * s, 0, 0.05 + crouch * 0.1))
        limb(s > 0 ? I.legL : I.legR, hip, knee, foot, LEG_N, '=', COL.limb, 0.085, 0.15, null)
        feet[s].position.set(foot.x, foot.y - 0.01, foot.z + 0.04)
        feet[s].rotation.x = walking ? stride * -0.25 : 0
      }
      // the crest on the cursor: "$" (or "#"), or the program's name
      _m.copy(BM).multiply(headPivot.matrix).multiply(head.matrix)
      const crest = V[8].set(0, HH + 0.13, 0).applyMatrix4(_m)
      const name = execName ? execName.slice(0, CREST_N) : o.root ? '#' : '$'
      const pw = execName ? 0.15 : 0.2
      for (let i = 0; i < CREST_N; i++) {
        if (i < name.length && name[i] !== ' ') {
          const x = (i - (name.length - 1) / 2) * pw
          dyn.put(I.crest + i, { p: crest, up: [x, 0, 0], col: o.root ? COL.pink : execName ? COL.face : COL.coat, kind: 3, g: F(name[i]), w: pw * 1.2, h: pw * 1.75, mode: 3, roll: -head.rotation.z * 0.6 })
        } else dyn.hide(I.crest + i)
      }
      // a mark beside the head; thinking grows a '?' out of the top
      const thinking = (pose.think || 0) > 0.5
      const mark = thinking ? '?' : Fg.mark
      if (mark && !scramble) {
        const pop = 1 + Math.sin(t * 6) * 0.06
        const big = thinking ? 1.6 : 1
        const mp = V[9].set(thinking ? HW * 0.75 : -HW - 0.1, thinking ? HH + 0.22 : HH * 0.7, 0.05).applyMatrix4(_m)
        dyn.put(I.mark, { p: mp, col: mark === '!' ? COL.pink : COL.coat, kind: 3, g: F(mark), w: 0.16 * pop * big, h: 0.24 * pop * big, roll: thinking ? -0.2 : 0.25 })
      } else dyn.hide(I.mark)
      // exec: the program's name on her chest like a jersey
      const jn = execName ? execName.slice(0, 4) : ''
      const jw = Math.min(0.15, 0.5 / Math.max(1, jn.length))
      for (let i = 0; i < 4; i++) {
        if (i < jn.length && !slipOut) {
          const p = V[9].set((i - (jn.length - 1) / 2) * jw, 0.66, 0.29).applyMatrix4(BM)
          dyn.put(I.chest + i, { p, col: COL.face, kind: 3, g: F(jn[i]), w: jw * 1.25, h: 0.25 })
        } else dyn.hide(I.chest + i)
      }
      dyn.dirty()

      // ---- props
      const nb = o.notebook ?? pose.notebook ?? 0
      sheet.visible = nb > 0.35
      sheet.scale.setScalar(Math.min(1, Math.max(0.01, (nb - 0.35) / 0.4)))
      slip.visible = slipOut

      // crown: just above the crest
      root.updateMatrixWorld(true)
      fig.crown.copy(V[8]).setY(V[8].y + 0.2).applyMatrix4(rig.matrixWorld)
    },
  }
  fig.set({ t: 0 })
  return fig
}
