// Variant: CURSOR SHIFT. Dee is the cursor itself, the only thing in the
// paper city made of light, and she shapeshifts between the cursor styles a
// terminal can draw, as moods:
//
//   block      busy, confident: a tall glowing cell with serif lips
//   I-beam     alert, thin, sneaky, editing: she pulls into a stem with serifs
//   underline  relaxed, listening, resting: she lies flat as a "_" and peeks,
//              paws out front
//   hollow     blocked, worried: the fill drains out of her frame. While she
//              waits for input her fill dims once a second (the blink's off
//              beat) and her pupils blink hollow with it.
//
// Her body is bars (two sides, two caps, a fill) that slide, thin and drain
// continuously between those glyphs. She has no limbs of her own: when she
// needs a hand she extrudes a bar from her side bar, bends it once like a
// box-drawing stroke and ends it in a little block cell; pointing stretches
// that cell into an arrow and tips her whole glyph after it. Every bar is one
// instance of a stretched rounded box, so nothing is rebuilt per frame.
//
// She is unlit amber with a flat two-step ramp, faint scanlines and a soft
// halo, standing in a pool of her own light. Her face is one shader decal of
// puppet uniforms: square-ish screen-cell eyes with lids that tilt, drop and
// push up into crescents, pupils that are cursors too (a block, a slit when
// she is an I-beam, an underline when she rests), brows, and a mouth that
// blends a line, a D-shaped grin with teeth, an O and a worried wobble.
//
// Her prompt stands at her screen-left like the character before the cursor:
// "$ █". Under sudo it becomes "#" and she goes privilege pink; exec prints
// the program's name round her middle and on her top cap. Her .bash_history
// is a greenbar printout she pulls taut between her hands.
import * as THREE from 'three'
import { blinkAt, hash } from '../../rig.js'

export const meta = {
  id: 'cursorshift',
  order: 22,
  name: 'Cursor Shift',
  pitch:
    'She is the cursor, made of screen light, and she shapeshifts with her mood: a serifed glowing block when busy, a thin sneaky I-beam when alert, a lazy underline that lies flat and peeks when she listens, a drained hollow frame when stuck. No limbs: she extrudes bars from her own sides. Puppet face with cursor-shaped pupils.',
}

const C = {
  amber: '#FFB01C',
  root: '#FF4F7B',
  ink: '#1F2A44',
  paper: '#FFF4DC',
  mouthIn: '#3B1D32',
  tongue: '#E8667F',
  sweat: '#BFE9F3',
  bar: '#d5ead0',
}

// ---------------------------------------------------------------- stretched bars
// A small sphere whose octants are pushed apart by aHalf becomes a rounded
// box of any size with a fixed corner radius R (no squashed corners).
const R = 0.045
let _base
const baseGeo = () => (_base ||= new THREE.SphereGeometry(R, 32, 17, Math.PI / 32))
const STRETCH = 'vec3 transformed = position + sign(position) * step(vec3(1e-6), abs(position)) * aHalf;'
function stretch(mat, extra = '') {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aHalf;')
      .replace('#include <begin_vertex>', `${STRETCH}${extra}`)
  }
  mat.customProgramCacheKey = () => `cs-stretch${extra}`
  return mat
}
// her body: unlit (she is light), a flat two-step ramp picked in view space so
// the face toward you is the bright one, and faint scanlines that fade out
// before they would alias
function lightMat() {
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aHalf;\nvarying vec3 vNv;\nvarying float vY;')
      .replace('#include <begin_vertex>', STRETCH)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vY = (instanceMatrix * vec4(transformed, 1.0)).y;
        vNv = normalMatrix * (mat3(instanceMatrix) * normal);`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vNv;\nvarying float vY;')
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `vec4 diffuseColor = vec4( diffuse, opacity );
        float lit = dot(normalize(vNv), normalize(vec3(-0.25, 0.45, 0.86)));
        float ramp = lit > 0.42 ? 1.0 : 0.8;
        float sy = vY / 0.05;
        float fw = fwidth(sy);
        float scan = 1.0 - 0.075 * smoothstep(0.6, 0.9, abs(fract(sy) - 0.5) * 2.0) * (1.0 - smoothstep(0.12, 0.3, fw));
        diffuseColor.rgb *= ramp * scan;`,
      )
  }
  mat.customProgramCacheKey = () => 'cs-light'
  return mat
}
let _mats
function mats() {
  if (_mats) return _mats
  _mats = {
    body: lightMat(),
    line: stretch(new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }), '\n transformed += normal * 0.017;'),
    depth: stretch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })),
  }
  return _mats
}
// a halo shell: the back faces of her bars pushed out, softly transparent
const haloMat = (push, opacity) =>
  stretch(new THREE.MeshBasicMaterial({ color: C.amber, side: THREE.BackSide, transparent: true, opacity, depthWrite: false, toneMapped: false }), `\n transformed += normal * ${push.toFixed(3)};`)
const noShadow = (m) => {
  Object.defineProperty(m, 'castShadow', { get: () => false, set() {} })
  return m
}

// ---------------------------------------------------------------- textures
const _tex = {}
function canvasTex(key, w, h, draw) {
  if (_tex[key]) return _tex[key]
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return (_tex[key] = t)
}
// the prompt glyph standing beside her: fat amber monospace with an ink edge
function promptTex(text, fill) {
  return canvasTex(`p${text}${fill}`, 256, 384, (g, w, h) => {
    const size = 360
    g.font = `900 ${size}px ui-monospace, Menlo, monospace`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = 26
    g.strokeStyle = C.ink
    g.strokeText(text, w / 2, h / 2 + 12)
    g.fillStyle = fill
    g.fillText(text, w / 2, h / 2 + 12)
  })
}
function nameTex(name) {
  return canvasTex(`n${name}`, 512, 256, (g, w, h) => {
    let size = 230
    const font = (z) => `900 ${z}px ui-monospace, Menlo, monospace`
    g.font = font(size)
    while (g.measureText(name).width > w - 24 && size > 40) g.font = font((size -= 10))
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = C.ink
    g.fillText(name, w / 2, h / 2 + 10)
  })
}
function greenbar(key, lines) {
  return canvasTex(key, 256, 384, (g, w, h) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, w, h)
    g.fillStyle = C.bar
    for (let y = 0; y < h; y += 48) g.fillRect(0, y, w, 24)
    g.fillStyle = '#9aa79a'
    for (let y = 12; y < h; y += 24) {
      g.beginPath(); g.arc(10, y, 4.5, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(w - 10, y, 4.5, 0, Math.PI * 2); g.fill()
    }
    g.fillStyle = C.ink
    g.font = '700 19px ui-monospace, Menlo, monospace'
    g.textBaseline = 'middle'
    lines.forEach((s, i) => g.fillText(s, 26, 14 + i * 24))
  })
}
const poolTex = () =>
  canvasTex('pool', 128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.45, 'rgba(255,255,255,0.45)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, w, h)
  })
const HISTORY = ['$ ls -la /tmp', '$ ps aux', '$ grep -r key .', '$ cat .plan', '$ kill -0 913', '$ !!', '$ ls /proc/913', '$ lsof -p 913', '$ who', '$ last -n 5', '$ df -h', '$ id', '$ sudo -l', '$ dmesg | tail', '$ !grep', '$ history']
const SLIP = ['  PID TTY   CMD', '    1 ?     init', '  913 ?     crond', ' 2048 pts/0 bash', ' 2049 pts/0 ps', '', '  -- 5 rows --']
const pidTex = () =>
  canvasTex('pid', 512, 200, (g, w, h) => {
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '900 54px ui-monospace, Menlo, monospace'
    g.fillText('PID', w / 2, 40)
    g.font = '900 140px ui-monospace, Menlo, monospace'
    g.fillText('2048', w / 2, 128)
  })

// ---------------------------------------------------------------- the face shader
const FACE_VS = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const FACE_FS = /* glsl */ `
uniform vec2 uSize;
uniform vec4 uEye[2];   // cx, cy, rx, ry
uniform vec4 uLid[2];   // upper (0 open..1 shut), upper tilt, lower (0..1), lower arch
uniform vec4 uPup[2];   // px, py (-1..1), size (of rx), alpha
uniform vec4 uPupS;     // pupil glyph weights: block, slit, underline; hollow
uniform vec4 uBrow[2];  // raise, tilt, arch, alpha
uniform vec4 uMouth;    // cx, cy, half width, open
uniform vec4 uMouth2;   // smile, smirk, O, wobble
uniform vec4 uMouth3;   // teeth, alpha, sweat, halo
uniform vec4 uBody1;    // side bar x, side half-thickness, cap half-width, cap thickness
uniform vec4 uBody2;    // height, fill top, fill half-width, talk
uniform vec2 uFace;     // plane centre in body space
uniform float uBrowTop; // brows stay under this (plane space)
uniform float uTime;
uniform vec3 uInk, uPaper, uMouthIn, uTongue, uSweat;
varying vec2 vUv;
float aa;
float fillD(float d) { return 1.0 - smoothstep(-aa, aa, d); }
void over(inout vec4 c, vec3 rgb, float a) { c.rgb = rgb * a + c.rgb * (1.0 - a); c.a = a + c.a * (1.0 - a); }
float box(vec2 q, vec2 h) { vec2 d = abs(q) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float rbox(vec2 q, vec2 h, float r) { return box(q, h - r) - r; }
// signed distance to the front of her glyph, so the paper halo only shows
// where a feature hangs out over the world behind her
float bodyD(vec2 b) {
  float H = uBody2.x;
  float d = box(vec2(abs(b.x) - uBody1.x, b.y - H * 0.5), vec2(uBody1.y, H * 0.5));
  d = min(d, box(vec2(b.x, b.y - (H - uBody1.w * 0.5)), vec2(uBody1.z, uBody1.w * 0.5)));
  d = min(d, box(vec2(b.x, b.y - uBody1.w * 0.5), vec2(uBody1.z, uBody1.w * 0.5)));
  if (uBody2.z > 0.0) d = min(d, box(vec2(b.x, b.y - uBody2.y * 0.5), vec2(uBody2.z, uBody2.y * 0.5)));
  return d;
}
float ellipse(vec2 q, vec2 r) { return (length(q / r) - 1.0) * min(r.x, r.y); }
// a squircle: her eyes are little screen cells
float cell(vec2 q, vec2 r) {
  vec2 a = abs(q) / r;
  return (pow(pow(a.x, 3.2) + pow(a.y, 3.2), 1.0 / 3.2) - 1.0) * min(r.x, r.y);
}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  aa = max(fwidth(p.x), fwidth(p.y)) * 0.8;
  vec4 col = vec4(0.0);
  float th = 0.017; // ink half-width
  float uni = 1e3;
  float talk = uBody2.w;

  // ---- mouth geometry (needed for the halo first)
  float hw = uMouth.z;
  float mx = p.x - uMouth.x;
  float n = mx / hw;
  float nc = clamp(n, -1.0, 1.0);
  float smile = uMouth2.x;
  float base = uMouth.y + hw * 0.42 * smile * (nc * nc - 0.4) + hw * 0.26 * uMouth2.y * (nc + nc * nc) * 0.5
             + uMouth2.w * 0.012 * sin(nc * 8.0);
  float open = uMouth.w;
  float bell = pow(max(1.0 - nc * nc, 0.0), 0.7);
  float yU = base + open * hw * 0.14 * bell;
  float yL = base - open * hw * (0.55 + 0.6 * talk + 0.4 * max(smile, 0.0)) * bell;
  float slope = 0.84 * smile * nc + 0.26 * uMouth2.y * (0.5 + nc);
  float dIn = max(p.y - yU, yL - p.y) * inversesqrt(1.0 + slope * slope);
  float dx = (abs(n) - 1.0) * hw;
  float dM = length(max(vec2(dx, dIn), 0.0)) + min(max(dx, dIn), 0.0);
  vec2 oR = vec2(hw * 0.5, hw * (0.32 + 0.55 * open));
  float dO = ellipse(p - vec2(uMouth.x, uMouth.y - oR.y * 0.35), oR);
  dM = mix(dM, dO, uMouth2.z);
  float mA = uMouth3.y;
  uni = min(uni, mA > 0.01 ? dM - th : 1e3);

  // eyes and brows SDFs for the halo
  for (int i = 0; i < 2; i++) {
    vec4 E = uEye[i];
    vec4 L = uLid[i];
    vec2 q = p - E.xy;
    float s = i == 0 ? 1.0 : -1.0;
    float u = q.x * s;
    float dE = cell(q, E.zw);
    // a crescent (smiling) eye has no halo below its lower lid
    float yLo = -E.w + 2.0 * E.w * L.z * (1.0 - L.w * clamp(u * u / (E.z * E.z), 0.0, 1.0));
    if (L.z > 0.3) dE = max(dE, yLo - q.y - th);
    uni = min(uni, dE - th);
    vec4 B = uBrow[i];
    float bw = E.z * 1.1;
    float by = E.y + E.w + 0.06 + B.x + B.z * 0.02;
    by = by - max(0.0, by - uBrowTop + 0.02) * 0.85;
    float uc = clamp(u, -bw, bw);
    uni = min(uni, B.w > 0.01 ? length(vec2(u - uc, p.y - (by + B.y * uc))) - 0.03 : 1e3);
  }
  float haloA = uMouth3.w * fillD(uni - 0.026) * smoothstep(-0.004, 0.004, bodyD(p + uFace));
  over(col, uPaper, haloA);

  // ---- eyes
  for (int i = 0; i < 2; i++) {
    vec4 E = uEye[i];
    vec4 L = uLid[i];
    vec4 P = uPup[i];
    float s = i == 0 ? 1.0 : -1.0;
    vec2 q = p - E.xy;
    float u = q.x * s;
    vec2 r = E.zw;
    float dE = cell(q, r);
    float inE = fillD(dE);
    float yUp = r.y * (1.0 - 2.0 * L.x) + L.y * u;
    float yLo = -r.y + 2.0 * r.y * L.z * (1.0 - L.w * clamp(u * u / (r.x * r.x), 0.0, 1.0));
    // the lids are her body: where they close, the eye is simply cut away
    float lid = max(fillD(yUp - q.y), L.z > 0.01 ? fillD(q.y - yLo) : 0.0);
    float see = inE * (1.0 - lid);
    over(col, uPaper, see);
    // pupil: a cursor. block, slit (I-beam) or underline, blinking hollow
    float pr = P.z * r.x;
    vec2 hb = pr * (uPupS.x * vec2(0.8, 1.0) + uPupS.y * vec2(0.3, 1.25) + uPupS.z * vec2(1.1, 0.36));
    vec2 pc = vec2(P.x * (r.x - hb.x) * 0.8, P.y * (r.y - hb.y) * 0.75 - uPupS.z * pr * 0.35);
    float dP = rbox(q - pc, hb, min(hb.x, hb.y) * 0.45);
    float pupA = fillD(dP) * (1.0 - uPupS.w * fillD(dP + 0.017));
    over(col, uInk, P.w * see * pupA);
    vec2 gq = q - pc - vec2(-hb.x * 0.42, hb.y * 0.55);
    float gs = min(hb.x, hb.y) * 0.42;
    over(col, uPaper, P.w * see * (1.0 - uPupS.w) * fillD(rbox(gq, vec2(gs), gs * 0.4)));
    // ink: lid lines and the outline (not under a smiling lower lid)
    float inE2 = fillD(dE - th);
    over(col, uInk, inE2 * fillD(abs(q.y - yUp) - th * 0.9) * step(0.01, L.x + abs(L.y)));
    float lowK = L.z > 0.3 ? 1.2 : 0.8;
    over(col, uInk, inE2 * fillD(abs(q.y - yLo) - th * lowK) * step(0.01, L.z));
    float ring = fillD(abs(dE) - th);
    if (L.z > 0.3) ring *= fillD(yLo - q.y);
    over(col, uInk, ring);

    // brow
    vec4 B = uBrow[i];
    float bw = r.x * 1.1;
    float by = E.y + r.y + 0.06 + B.x;
    by = by - max(0.0, by + 0.035 * max(B.z, 0.0) - uBrowTop + 0.02) * 0.85;
    float uc = clamp(u, -bw, bw);
    float yb = by + B.z * 0.035 * (1.0 - uc * uc / (bw * bw)) + B.y * uc;
    float sl = B.y - 2.0 * B.z * 0.035 * uc / (bw * bw);
    float bt = 0.028 * (1.0 - 0.35 * (uc / bw));
    float dB = length(vec2(u - uc, (p.y - yb) * inversesqrt(1.0 + sl * sl))) - bt;
    over(col, uInk, B.w * fillD(dB));
  }

  // ---- mouth
  if (mA > 0.01) {
    float inside = fillD(dM);
    over(col, uMouthIn, mA * inside);
    float dT = ellipse(p - vec2(uMouth.x + hw * 0.1, mix(yL, uMouth.y - oR.y * 1.1, uMouth2.z) + 0.005), vec2(hw * 0.5, max(0.012, (yU - yL) * 0.35 + 0.01)));
    over(col, uTongue, mA * inside * fillD(dT) * step(0.004, open));
    float dTe = (yU - uMouth3.x * 0.04 * bell) - p.y;
    over(col, uPaper, mA * inside * fillD(dTe) * step(0.01, uMouth3.x) * (1.0 - uMouth2.z));
    over(col, uInk, mA * fillD(abs(dM) - th));
  }

  // ---- sweat: a teardrop that beads above her brow and slides down
  if (uMouth3.z > 0.01) {
    float k = fract(uTime * 0.42);
    vec2 c0 = vec2(uEye[0].x + uEye[0].z * 1.25 + 0.03, uEye[0].y + uEye[0].w + 0.05 - k * 0.16);
    vec2 sp = p - c0;
    float sr = 0.032 * uMouth3.z * (0.8 + 0.2 * smoothstep(0.0, 0.25, k));
    float h = sr * 2.4;
    float sa = sr / h;
    float ca = sqrt(1.0 - sa * sa);
    float dS = sp.y > sr * sa ? abs(sp.x) * ca + (sp.y - h) * sa : length(sp) - sr;
    float fade = 1.0 - smoothstep(0.75, 1.0, k);
    // trail: two little dashes it left behind
    float tr = 1e3;
    for (int j = 1; j <= 2; j++) {
      float y0 = h + 0.016 + float(j - 1) * 0.03;
      tr = min(tr, length(vec2(sp.x, sp.y - clamp(sp.y, y0, y0 + 0.014))) - 0.007);
    }
    over(col, uInk, fade * smoothstep(0.08, 0.2, k) * fillD(tr));
    over(col, uInk, fade * fillD(dS - 0.012));
    over(col, uSweat, fade * fillD(dS));
    over(col, uPaper, fade * fillD(length(sp - vec2(-sr * 0.3, sr * 0.1)) - sr * 0.3));
  }
  if (col.a < 0.003) discard;
  gl_FragColor = vec4(col.rgb / max(col.a, 1e-4), col.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb *= gl_FragColor.a;
}`

// ---------------------------------------------------------------- expressions
// per-eye pairs are [her left, her right]
const FX = {
  neutral: { eye: 1, ew: 1, up: [0.1, 0.1], ut: [0, 0], lo: [0, 0], la: 0.5, pr: 0.5, gaze: [0, 0], br: [0, 0], bt: [0, 0], ba: 0.35, mw: 1, mo: 0, ms: 0.25, mA: 0, mO: 0, wob: 0, teeth: 0, sweat: 0, pa: 1 },
  happy: { eye: 1.04, ew: 1.06, up: [0, 0], ut: [-0.1, -0.1], lo: [0.66, 0.66], la: 0.8, pr: 0.52, gaze: [0, 0.6], br: [0.06, 0.06], bt: [-0.12, -0.12], ba: 1, mw: 1.6, mo: 0.62, ms: 1, mA: 0, mO: 0, wob: 0, teeth: 1, sweat: 0, pa: 1 },
  skeptical: { eye: 1, ew: 1, up: [0.06, 0.55], ut: [0, 0.4], lo: [0, 0.22], la: 0.3, pr: 0.46, gaze: [-0.6, 0.05], br: [0.09, -0.035], bt: [-0.3, 0.6], ba: 0.8, mw: 0.85, mo: 0, ms: -0.15, mA: -0.9, mO: 0, wob: 0, teeth: 0, sweat: 0, pa: 1 },
  surprised: { eye: 1.32, ew: 1, up: [0, 0], ut: [0, 0], lo: [0, 0], la: 0, pr: 0.34, gaze: [0, 0], br: [0.1, 0.1], bt: [-0.05, -0.05], ba: 1, mw: 0.75, mo: 0.85, ms: 0, mA: 0, mO: 1, wob: 0, teeth: 0, sweat: 0, pa: 1 },
  worried: { eye: 1.06, ew: 1, up: [0.16, 0.16], ut: [-0.45, -0.45], lo: [0.04, 0.04], la: 0, pr: 0.62, gaze: [0, -0.2], br: [0.06, 0.06], bt: [-0.75, -0.75], ba: -0.3, mw: 0.85, mo: 0.08, ms: -0.6, mA: 0, mO: 0, wob: 1, teeth: 0, sweat: 1, pa: 1 },
  determined: { eye: 0.95, ew: 1, up: [0.44, 0.44], ut: [0.4, 0.4], lo: [0.18, 0.18], la: 0, pr: 0.5, gaze: [0, 0], br: [-0.035, -0.035], bt: [0.8, 0.8], ba: -0.1, mw: 1.1, mo: 0.24, ms: -0.3, mA: 0, mO: 0, wob: 0, teeth: 1, sweat: 0, pa: 1 },
  smug: { eye: 0.98, ew: 1, up: [0.52, 0.44], ut: [-0.12, -0.12], lo: [0.16, 0.16], la: 0.4, pr: 0.48, gaze: [0.55, -0.05], br: [0.075, 0.0], bt: [-0.2, 0.18], ba: 0.6, mw: 1.15, mo: 0, ms: 0.6, mA: 0.95, mO: 0, wob: 0, teeth: 0, sweat: 0, pa: 1 },
}
const FKEYS = Object.keys(FX.neutral)
function mixFx(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = {}
  for (const k of FKEYS) out[k] = Array.isArray(FX.neutral[k]) ? [0, 0] : 0
  let tot = 0
  for (const [name, v] of Object.entries(w)) {
    const f = FX[name]
    if (!f || !v) continue
    tot += v
    for (const k of FKEYS) {
      if (Array.isArray(f[k])) {
        out[k][0] += f[k][0] * v
        out[k][1] += f[k][1] * v
      } else out[k] += f[k] * v
    }
  }
  if (!tot) return mixFx('neutral')
  for (const k of FKEYS) {
    if (Array.isArray(out[k])) out[k] = out[k].map((x) => x / tot)
    else out[k] /= tot
  }
  return out
}

// ---------------------------------------------------------------- poses as intents
// hands: [a, b, y, c, d] -> x = side * (halfWidth * a + b), y = H * y, z = halfDepth * c + d
// rL/rR: how far that hand is extruded (0 = tucked inside her side bar).
// bow / bowY / bowZ: where the one bend of the extruded bar goes (outward, up, forward).
// shape: votes for the glyph she becomes (hard: votes a confident pull can't undo).
// lean/tilt/twist: body attitude. gaze: where the pupils go. chin: right hand to the chin.
const TUCK = [1, -0.05, 0.5, 0, 0]
const PZ = {
  idle: { L: TUCK, R: TUCK, shape: { i: 0.12 } },
  point: { R: TUCK, L: [1, -0.04, 0.64, 0, 0.66], rL: 1, bowL: 0, lean: 0.1, tilt: -0.13, twist: 0.14, point: 1, gaze: [0.35, 0.05], shape: { b: 0.5 } },
  think: { L: [0.1, 0.02, 0.44, 1, 0.12], R: [0, 0.07, 0, 1, 0.11], rL: 1, rR: 1, chin: 1, bowL: 0.05, bowR: 0.14, bowYR: -0.08, tilt: 0.2, gaze: [0.45, 0.65], shape: { i: 0.5 } },
  shrug: { L: [1, 0.34, 0.62, 0, 0.2], R: [1, 0.34, 0.62, 0, 0.2], rL: 1, rR: 1, bow: 0.02, bowY: -0.16, tilt: 0.12, shape: { u: 0.22 }, gaze: [0, 0.2] },
  hips: { L: [1, -0.02, 0.4, 0, 0], R: [1, -0.02, 0.4, 0, 0], rL: 1, rR: 1, bow: 0.3, bowY: 0.03, lean: -0.04, wide: 0.06, shape: { b: 0.4 } },
  notebook: { L: [0.32, 0, 0.5, 1, 0.3], R: [0.32, 0, 0.5, 1, 0.3], rL: 1, rR: 1, bow: 0.08, bowY: -0.06, lean: 0.08, gaze: [0, -0.85], face: -0.03 },
  type: { L: [0.4, 0, 0.36, 1, 0.3], R: [0.4, 0, 0.36, 1, 0.3], rL: 1, rR: 1, bow: 0.06, bowY: -0.04, lean: 0.1, gaze: [0, -0.8], shape: { i: 0.7 } },
  wave: { L: TUCK, R: [1, 0.24, 1.04, 0, 0.12], rR: 1, bowR: 0.14, bowYR: -0.06, tilt: -0.1, shape: { b: 0.2 } },
  knock: { L: TUCK, R: [0.4, 0.05, 0.5, 1, 0.4], rR: 1, bowR: 0.12, bowYR: -0.08, lean: 0.06, twist: -0.1, gaze: [-0.2, 0] },
  arms: { L: [0, -0.14, 0.5, 1, 0.06], R: [0, -0.14, 0.42, 1, 0.06], rL: 1, rR: 1, bow: 0.03, bowZ: 0.05, lean: -0.05, tilt: -0.05, shape: { b: 0.6 }, wide: -0.15, gaze: [-0.4, 0] },
  lookup: { L: TUCK, R: TUCK, lean: -0.12, gaze: [0, 1], face: 0.06, shape: { i: 0.4 } },
  crouch: { L: TUCK, R: TUCK, shape: { u: 0.9, hard: 1 }, gaze: [0, 0.1] },
  rest: { L: TUCK, R: TUCK, shape: { u: 1, hard: 1 } },
}
// emotes vote on the glyph too
const EZ = {
  surprised: { i: 0.7 },
  skeptical: { i: 0.35 },
  worried: { h: 0.55 },
  happy: { b: 0.2 },
  determined: { b: 0.3 },
  smug: { b: 0.2 },
}

// glyph dimensions: [block, I-beam, underline]
const G = {
  H: [1.7, 1.86, 0.2],
  W: [0.94, 0.74, 1.3], // caps: wider than the block's sides, so she has serif lips
  sx: [0.33, 0, 0.55], // side bar centres
  T: [0.15, 0.13, 0.2], // side bar thickness
  Tc: [0.12, 0.16, 0.16], // cap thickness
  D: [0.44, 0.2, 0.52],
  eyeY: [1.32, 1.53, 0.27],
  sep: [0.19, 0.105, 0.22],
}
const mix3 = (k, w) => G[k][0] * w[0] + G[k][1] * w[1] + G[k][2] * w[2]

const _v = new THREE.Vector3()
const _v2 = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _q2 = new THREE.Quaternion()
const _m = new THREE.Matrix4()
const _s = new THREE.Vector3()
const DOWN = new THREE.Vector3(0, -1, 0)
const clamp = THREE.MathUtils.clamp
const sstep = THREE.MathUtils.smoothstep
const lerp = THREE.MathUtils.lerp

// bars: 0 side L, 1 side R, 2 top cap, 3 bottom cap, 4 fill,
//       5 hand L, 6 hand R, 7 upper arm L, 8 upper arm R, 9 forearm L, 10 forearm R
const NB = 11
const NBODY = 5

export function make({ seed = 1 } = {}) {
  const M = mats()
  const root = new THREE.Group()
  root.name = 'cursorshift'
  const rig = new THREE.Group()
  root.add(rig)

  // contact shadow and the pool of her own light on the ground
  const blob = noShadow(new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.24, depthWrite: false })))
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex(), color: C.amber, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const pool = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolMat))
  pool.rotation.x = -Math.PI / 2
  pool.position.y = 0.006
  pool.renderOrder = -1
  rig.add(pool)

  // body: everything that leans and hops, origin at the bottom centre
  const body = new THREE.Group()
  rig.add(body)

  const geo = new THREE.BufferGeometry()
  const bg = baseGeo()
  geo.setIndex(bg.index)
  geo.setAttribute('position', bg.attributes.position)
  geo.setAttribute('normal', bg.attributes.normal)
  const half = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3)
  half.setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('aHalf', half)
  const bars = new THREE.InstancedMesh(geo, M.body, NB)
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  bars.customDepthMaterial = M.depth
  bars.frustumCulled = false
  bars.castShadow = true
  const lines = noShadow(new THREE.InstancedMesh(geo, M.line, NB))
  lines.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  lines.name = 'outline'
  lines.frustumCulled = false
  // the halo: two soft shells sharing the bars' matrices
  const haloMats = [haloMat(0.05, 0.3), haloMat(0.11, 0.12)]
  const halos = haloMats.map((m) => {
    const h = noShadow(new THREE.InstancedMesh(geo, m, NB))
    h.instanceMatrix = bars.instanceMatrix
    h.frustumCulled = false
    h.renderOrder = -0.5
    return h
  })
  body.add(bars, lines, ...halos)
  const tint = new THREE.Color()
  for (let i = 0; i < NB; i++) bars.setColorAt(i, tint.set(C.amber))

  const setBar = (i, x, y, z, hx, hy, hz, q = null) => {
    if (hx <= 0.002 || hy <= 0.002 || hz <= 0.002) {
      _m.makeScale(0, 0, 0)
    } else {
      _m.compose(_v.set(x, y, z), q || _q.identity(), _s.set(1, 1, 1))
    }
    bars.setMatrixAt(i, _m)
    half.setXYZ(i, Math.max(0, hx - R), Math.max(0, hy - R), Math.max(0, hz - R))
  }
  // a bar from a to b, half-thickness r
  const _d = new THREE.Vector3()
  const _c = new THREE.Vector3()
  const segBar = (i, a, b, r) => {
    _d.subVectors(b, a)
    const len = _d.length()
    if (len < 1e-4 || r < 0.003) return setBar(i, 0, 0, 0, 0, 0, 0)
    _c.addVectors(a, b).multiplyScalar(0.5)
    _q2.setFromUnitVectors(DOWN, _d.divideScalar(len))
    setBar(i, _c.x, _c.y, _c.z, r, len / 2 + r * 0.6, r, _q2)
  }

  // ---- phosphor trail: two fading afterimages of the glyph when she hops
  const ghostGeo = new THREE.BufferGeometry()
  ghostGeo.setIndex(bg.index)
  ghostGeo.setAttribute('position', bg.attributes.position)
  ghostGeo.setAttribute('normal', bg.attributes.normal)
  const ghostHalf = new THREE.InstancedBufferAttribute(new Float32Array(NBODY * 3), 3)
  ghostHalf.setUsage(THREE.DynamicDrawUsage)
  ghostGeo.setAttribute('aHalf', ghostHalf)
  const ghosts = [0.4, 0.2].map((op) => {
    const g = new THREE.Group()
    const mat = stretch(new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, opacity: op, depthWrite: false, toneMapped: false }))
    const mesh = noShadow(new THREE.InstancedMesh(ghostGeo, mat, NBODY))
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.renderOrder = 1
    g.add(mesh)
    g.visible = false
    rig.add(g)
    return { g, mesh, mat }
  })

  // ---- face
  const FW = 1.1
  const FH = 0.96
  const U = {
    uSize: { value: new THREE.Vector2(FW, FH) },
    uEye: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uLid: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uPup: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uPupS: { value: new THREE.Vector4(1, 0, 0, 0) },
    uBrow: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uMouth: { value: new THREE.Vector4() },
    uMouth2: { value: new THREE.Vector4() },
    uMouth3: { value: new THREE.Vector4() },
    uBody1: { value: new THREE.Vector4() },
    uBody2: { value: new THREE.Vector4() },
    uFace: { value: new THREE.Vector2() },
    uBrowTop: { value: 10 },
    uTime: { value: 0 },
    uInk: { value: new THREE.Color(C.ink) },
    uPaper: { value: new THREE.Color(C.paper) },
    uMouthIn: { value: new THREE.Color(C.mouthIn) },
    uTongue: { value: new THREE.Color(C.tongue) },
    uSweat: { value: new THREE.Color(C.sweat) },
  }
  const faceMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: FACE_VS, fragmentShader: FACE_FS, transparent: true, premultipliedAlpha: true, depthWrite: false })
  const face = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), faceMat))
  face.scale.set(FW, FH, 1)
  face.renderOrder = 2
  body.add(face)
  const FACE_OFF = -0.12 // plane centre below the eye line

  // ---- PID on her back
  const pidMat = new THREE.MeshBasicMaterial({ map: pidTex(), transparent: true, depthWrite: false, color: '#9a5a00', toneMapped: false })
  const pid = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.195), pidMat))
  pid.rotation.y = Math.PI
  body.add(pid)

  // ---- the prompt standing beside her: "$", or "#" under sudo. It always
  // stands at her screen-left and turns to face whoever is watching, so the
  // pair reads "$ █" from any side. (Done in onBeforeRender: it is only a
  // function of the camera.)
  const PROMPT_H = 0.6
  const prompt = new THREE.Group()
  rig.add(prompt)
  const promptMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false, side: THREE.DoubleSide })
  const pFront = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), promptMat))
  pFront.frustumCulled = false
  pFront.scale.set((PROMPT_H * 256) / 384, PROMPT_H, 1)
  prompt.add(pFront)
  const pShadow = noShadow(new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), blob.material))
  pShadow.rotation.x = -Math.PI / 2
  pShadow.position.y = 0.005
  pShadow.frustumCulled = false
  rig.add(pShadow)
  const _bp = new THREE.Vector3()
  const _bs = new THREE.Vector3()
  const _bq = new THREE.Quaternion()
  const _be = new THREE.Euler()
  const toScreenLeft = (obj, cam, faceCam) => {
    obj.matrixWorld.decompose(_bp, _bq, _bs)
    const e = rig.matrixWorld.elements
    const k = Math.hypot(e[0], e[1], e[2])
    const fx = e[12] - cam.matrixWorld.elements[12]
    const fz = e[14] - cam.matrixWorld.elements[14]
    const l = Math.hypot(fx, fz) || 1
    const d = (prompt.userData.dist || 0.8) * k
    // camera right is (-fz, 0, fx); she stands at body - right * d
    _bp.x = e[12] + (fz / l) * d
    _bp.z = e[14] - (fx / l) * d
    if (faceCam) {
      const yaw = Math.atan2(cam.matrixWorld.elements[12] - _bp.x, cam.matrixWorld.elements[14] - _bp.z)
      _bq.setFromEuler(_be.set(0, yaw, prompt.rotation.z))
    }
    obj.matrixWorld.compose(_bp, _bq, _bs)
  }
  pFront.onBeforeRender = (r, sc, cam) => toScreenLeft(pFront, cam, true)
  pShadow.onBeforeRender = (r, sc, cam) => toScreenLeft(pShadow, cam, false)

  // ---- exec: the program's name printed round her middle and on her top cap
  const nameMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
  const names = [0, 1, 2, 3, 4].map((i) => {
    const m = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nameMat))
    if (i < 4) m.rotation.y = (i * Math.PI) / 2
    else m.rotation.x = -Math.PI / 2
    m.visible = false
    body.add(m)
    return m
  })

  // ---- .bash_history: a greenbar printout pulled taut between the hands.
  // The texture is shared; each figure crops it through its own copy.
  const histTex = greenbar('hist', HISTORY).clone()
  histTex.needsUpdate = true
  const histMat = new THREE.MeshBasicMaterial({ map: histTex, side: THREE.DoubleSide, toneMapped: false })
  const hist = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), histMat))
  body.add(hist)
  // the slip an errand brings back
  const slip = noShadow(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshBasicMaterial({ map: greenbar('slip', SLIP), side: THREE.DoubleSide, toneMapped: false })))
  body.add(slip)

  let execName = null
  let paintKey = ''
  let col = C.amber
  const paint = (rootOn) => {
    const key = `${rootOn}|${execName}`
    if (key === paintKey) return
    paintKey = key
    col = rootOn ? C.root : C.amber
    for (let i = 0; i < NB; i++) bars.setColorAt(i, tint.set(col))
    bars.instanceColor.needsUpdate = true
    for (const m of haloMats) m.color.set(col)
    poolMat.color.set(col)
    for (const gh of ghosts) gh.mat.color.set(col)
    pidMat.color.set(rootOn ? '#9a1d3a' : '#9a5a00')
    promptMat.map = promptTex(rootOn ? '#' : '$', col)
    promptMat.needsUpdate = true
    for (const m of names) m.visible = !!execName
    if (execName) {
      nameMat.map = nameTex(execName)
      nameMat.needsUpdate = true
    }
  }

  // scratch
  const S = new THREE.Vector3()
  const Sin = new THREE.Vector3()
  const Hd = new THREE.Vector3()
  const E = new THREE.Vector3()
  const crownLocal = new THREE.Vector3()
  const handL = new THREE.Vector3()
  const handR = new THREE.Vector3()
  const fillCol = new THREE.Color()

  const fig = {
    id: 'cursorshift',
    root,
    rig,
    crown: new THREE.Vector3(),
    exec(name) {
      execName = name || null
      paintKey = ''
    },
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      const scale = o.scale ?? 1
      rig.scale.setScalar(scale)
      const rootOn = !!o.root
      paint(rootOn)
      const talk = clamp(o.talk || 0, 0, 1)

      // ---- pose weights
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      const notebook = clamp(o.notebook ?? pose.notebook ?? 0, 0, 1)
      const pw = { ...pose }
      if (notebook) pw.notebook = notebook
      let sum = 0
      for (const [k, v] of Object.entries(pw)) if (PZ[k] && v > 0 && k !== 'idle') sum += v
      const idleW = Math.max(0, 1 - sum)
      const wts = [['idle', idleW], ...Object.entries(pw).filter(([k, v]) => PZ[k] && v > 0 && k !== 'idle')]
      const norm = Math.max(1, sum + idleW)
      const A = { lean: 0, tilt: 0, twist: 0, wide: 0, face: 0, point: 0, chin: 0, gx: 0, gy: 0, sb: 0, si: 0, su: 0, sh: 0, suHard: 0 }
      const hand = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] }
      const reach = { L: 0, R: 0 }
      const bow = { L: [0, 0, 0], R: [0, 0, 0] }
      for (const [k, v0] of wts) {
        const v = v0 / norm
        const p = PZ[k]
        A.lean += (p.lean || 0) * v
        A.tilt += (p.tilt || 0) * v
        A.twist += (p.twist || 0) * v
        A.wide += (p.wide || 0) * v
        A.face += (p.face || 0) * v
        A.point += (p.point || 0) * v
        A.chin += (p.chin || 0) * v
        A.gx += (p.gaze?.[0] || 0) * v
        A.gy += (p.gaze?.[1] || 0) * v
        const sh = p.shape || {}
        A.sb += (sh.b || 0) * v
        A.si += (sh.i || 0) * v
        if (sh.hard) A.suHard += (sh.u || 0) * v
        else A.su += (sh.u || 0) * v
        for (const s of ['L', 'R']) {
          for (let j = 0; j < 5; j++) hand[s][j] += p[s][j] * v
          reach[s] += (p[`r${s}`] || 0) * v
          bow[s][0] += (p[`bow${s}`] ?? p.bow ?? 0.06) * v
          bow[s][1] += (p[`bowY${s}`] ?? p.bowY ?? 0) * v
          bow[s][2] += (p[`bowZ${s}`] ?? p.bowZ ?? 0) * v
        }
      }

      // ---- expression
      const F = mixFx(o.emote)
      const ew = typeof o.emote === 'string' ? { [o.emote]: 1 } : o.emote || {}
      let etot = 0
      for (const v of Object.values(ew)) etot += v || 0
      let emoteVote = 0
      for (const [k, v] of Object.entries(ew)) {
        const e = EZ[k]
        if (!e || !v) continue
        const f = v / Math.max(1, etot)
        A.sb += (e.b || 0) * f
        A.si += (e.i || 0) * f
        A.su += (e.u || 0) * f
        A.sh += (e.h || 0) * f
        emoteVote += f
      }
      const happyW = (ew.happy || 0) / Math.max(1, etot)
      const walking = o.walk != null
      if (walking) A.sb += 0.3

      // ---- look: the whole glyph turns a little, the pupils do the rest
      let lookX = 0
      let lookY = 0
      let lookW = 0
      if (o.look) {
        root.updateMatrixWorld(true)
        _v.copy(o.look)
        root.worldToLocal(_v)
        _v.divideScalar(scale)
        const yaw = Math.atan2(_v.x, _v.z)
        const pitch = Math.atan2(_v.y - 1.2, Math.hypot(_v.x, _v.z))
        lookW = o.lookWeight ?? 1
        lookX = clamp(yaw, -1.2, 1.2) * lookW
        lookY = clamp(pitch, -0.8, 0.8) * lookW
        // listening: quiet, idle and watching someone, she lies back toward
        // the underline
        if (!talk && !walking) A.su += 0.32 * lookW * idleW * (1 - emoteVote)
      }

      // ---- which glyph: votes -> weights [block, I-beam, underline]
      let wi = clamp(A.si, 0, 1)
      let wu = clamp(A.su, 0, 1)
      if (wi + wu > 1) {
        const k = 1 / (wi + wu)
        wi *= k
        wu *= k
      }
      // a confident vote pulls back toward the block
      const firm = clamp(A.sb, 0, 1) * 0.5
      wi *= 1 - firm
      wu *= 1 - firm
      // lying down is not up for a vote
      const hu = clamp(A.suHard, 0, 1)
      wu = wu + (1 - wu) * hu
      wi *= 1 - hu
      const w = [Math.max(0, 1 - wi - wu), wi, wu]
      const flat = sstep(w[2], 0.45, 0.85)

      // worry drains her (hollow); waiting for input dims her fill and blinks
      // her pupils hollow on the off beat
      const ph = (((t + 0.25) % 1) + 1) % 1
      const dim = o.cursor ? sstep(ph, 0.7, 0.73) * (1 - sstep(ph, 0.9, 0.93)) : 0
      const hollow = clamp(A.sh, 0, 1)
      const fillK = 1 - hollow

      // ---- dimensions
      const wideK = 1 + A.wide
      let H = mix3('H', w)
      const W = mix3('W', w) * wideK
      const sx = mix3('sx', w) * wideK
      const T = mix3('T', w)
      const Tc = Math.min(mix3('Tc', w), H / 2)
      const D = mix3('D', w)
      // breathing, and a stretch on every syllable
      const breathe = Math.sin(t * 2.1 + seed) * 0.5 + 0.5
      let sq = 1 + breathe * 0.012 + talk * 0.07
      // walk: she hops, a cell at a time, rocking corner to corner
      let hop = Math.abs(Math.sin(t * 5.2 + seed)) * 0.035 * happyW
      let rock = 0
      if (walking) {
        const a = o.walk * Math.PI * 2
        const s = Math.abs(Math.sin(a))
        hop = s * 0.13
        sq *= 1 + (s - 0.35) * 0.1
        rock = Math.cos(a) * 0.07
        A.lean += 0.07
      }
      H *= sq * (1 + talk * 0.45 * sstep(w[2], 0.45, 0.85))
      const halfW = Math.max(sx + T / 2, W / 2 * w[1] + (sx + T / 2) * (1 - w[1]))
      const dz = D / 2

      body.position.set(0, hop, 0)
      body.rotation.set(A.lean - lookY * 0.12, A.twist + lookX * 0.3 + Math.sin(t * 0.43 + seed) * 0.03, A.tilt + rock + Math.sin(t * 0.7 + seed * 2) * 0.02, 'YXZ')

      // ---- bars
      setBar(0, sx, H / 2, 0, T / 2, H / 2, dz)
      setBar(1, -sx, H / 2, 0, T / 2, H / 2, dz)
      const merged = H - 2 * Tc <= 0.1
      if (!merged) {
        setBar(2, 0, H - Tc / 2, 0, W / 2, Tc / 2, dz + 0.02 * w[0])
        setBar(3, 0, Tc / 2, 0, W / 2, Tc / 2, dz + 0.02 * w[0])
      } else {
        // flat: the caps have met; one bar, so no seam runs along her front
        setBar(2, 0, H / 2, 0, W / 2, H / 2, dz + 0.022)
        setBar(3, 0, 0, 0, 0, 0, 0)
      }
      // the fill drains from the top down (worry); full, it is the whole
      // front of the cell (so no seams); its top edge sinks as she drains
      const hasFill = 2 * sx - T > 0.04 && H - 2 * Tc > 0.04 && fillK > 0.02
      const fillTop = hasFill ? Tc - 0.01 + (H - 0.003 - Tc + 0.01) * fillK : 0
      if (hasFill) setBar(4, 0, (fillTop + 0.003) / 2, 0, sx + T / 2 - 0.003, (fillTop - 0.003) / 2, dz + 0.0015)
      else setBar(4, 0, 0, 0, 0, 0, 0)
      fillCol.set(col).multiplyScalar(1 - 0.5 * dim)
      bars.setColorAt(4, fillCol)
      bars.instanceColor.needsUpdate = true

      // ---- face placement (the hands need the chin)
      const eyeRaw = mix3('eyeY', w) * sq + A.face + (H - mix3('H', w) * sq) * flat
      const eyeY = lerp(Math.min(eyeRaw, H - 0.33), eyeRaw, sstep(w[2], 0.7, 0.9))
      const mouthDy = lerp(-0.28, H * 0.68 - eyeY, flat)
      const chinY = eyeY + mouthDy - 0.13

      // ---- hands: bars extruded from her side bars, one bend, a block cell
      const shY = Math.min(H * 0.56, H - 0.12)
      const pointK = A.point
      for (const [k, side, hi, ui, fi] of [['L', 1, 5, 7, 9], ['R', -1, 6, 8, 10]]) {
        const hp = hand[k]
        Hd.set(side * (halfW * hp[0] + hp[1]), H * hp[2], dz * hp[3] + hp[4])
        if (k === 'R' && A.chin) Hd.y = lerp(Hd.y, chinY, A.chin)
        if (k === 'R') {
          Hd.x += Math.sin(t * 9 + seed) * 0.11 * (pose.wave || 0)
          Hd.z += Math.max(0, Math.sin(t * 11 + seed)) * 0.09 * (pose.knock || 0)
        }
        Hd.y += Math.max(0, Math.sin(t * (k === 'L' ? 23 : 19) + seed + (k === 'L' ? 0 : 1))) * 0.03 * (pose.type || 0)
        let r = clamp(reach[k], 0, 1)
        // shoulder: on her side bar, sliding toward whichever face the hand is in front of
        S.set(side * (sx + T / 2 - 0.03), shY, clamp(Hd.z, -dz + 0.06, dz - 0.06) * 0.8)
        // underline: the hands become paws poking out under her front edge
        if (flat > 0) {
          _v.set(side * halfW * 0.45, 0.07, dz - 0.05)
          S.lerp(_v, flat)
          _v.set(side * halfW * 0.45, 0.06, dz + 0.1)
          Hd.lerp(_v, flat)
          r = lerp(r, 1, flat)
        }
        Sin.copy(S)
        Sin.x -= side * 0.05
        Hd.lerpVectors(Sin, Hd, r)
        // the bend: halfway, pushed out (and up / forward) by the pose's bow
        E.addVectors(S, Hd).multiplyScalar(0.5)
        const bk = r * (1 - flat)
        E.x += side * bow[k][0] * bk
        E.y += bow[k][1] * bk
        E.z += bow[k][2] * bk
        const ar = 0.046 * sstep(r, 0.02, 0.3)
        segBar(ui, S, E, ar)
        segBar(fi, E, Hd, ar)
        // the hand cell along the end of the forearm (its -Y down the arm)
        _v.subVectors(Hd, E)
        if (_v.lengthSq() < 1e-6) _v.set(side, 0, 0)
        _v.normalize()
        _q.setFromUnitVectors(DOWN, _v)
        const pk = k === 'L' ? pointK : 0
        const hs = sstep(r, 0.05, 0.35)
        const ext = (0.095 + pk * 0.2) * hs
        const thick = (0.085 - pk * 0.03) * hs
        _v2.copy(Hd).addScaledVector(_v, ext - 0.04 * hs)
        setBar(hi, _v2.x, _v2.y, _v2.z, thick, ext, thick * (1 - flat * 0.2), _q)
        ;(k === 'L' ? handL : handR).copy(Hd)
      }
      bars.instanceMatrix.needsUpdate = true
      lines.instanceMatrix.array.set(bars.instanceMatrix.array)
      if (fillK > 0.97) lines.setMatrixAt(4, _m.makeScale(0, 0, 0))
      lines.instanceMatrix.needsUpdate = true
      ghosts.forEach((gh, k) => {
        gh.g.visible = walking
        if (!walking) return
        const back = (k + 1) * 0.36
        const a = (o.walk - (k + 1) * 0.16) * Math.PI * 2
        gh.g.position.set(0, Math.abs(Math.sin(a)) * 0.13, -back)
        gh.g.rotation.copy(body.rotation)
        gh.mesh.instanceMatrix.array.set(bars.instanceMatrix.array.subarray(0, NBODY * 16))
        gh.mesh.instanceMatrix.needsUpdate = true
      })
      if (walking) {
        ghostHalf.array.set(half.array.subarray(0, NBODY * 3))
        ghostHalf.needsUpdate = true
      }
      half.needsUpdate = true
      // she glows brighter when she speaks
      haloMats[0].opacity = 0.3 + 0.25 * talk - 0.1 * dim
      haloMats[1].opacity = 0.12 + 0.12 * talk - 0.04 * dim

      // ---- face
      const sep = mix3('sep', w)
      const blink = Math.max(blinkAt(t, seed), o.blink || 0)
      const sleepy = w[2] * 0.3
      const ewK = F.ew * (1 - w[1] * 0.3)
      const rx = 0.115 * F.eye * ewK
      const ry = 0.13 * F.eye
      // saccades: a new glance every couple of seconds, unless she's looking at something
      const sk = Math.floor((t + seed * 0.37) / 1.9)
      const sacX = (hash(sk + seed * 3.1) - 0.5) * 0.5 * (1 - lookW)
      const sacY = (hash(sk * 1.7 + seed) - 0.5) * 0.3 * (1 - lookW)
      const gx = clamp(F.gaze[0] * 0.6 + A.gx + lookX * 0.9 + sacX, -1, 1)
      const gy = clamp(F.gaze[1] * 0.6 + A.gy + lookY * 1.2 + sacY, -1, 1)
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? 1 : -1
        U.uEye.value[i].set(s * sep, 0 - FACE_OFF, rx, ry)
        U.uLid.value[i].set(clamp(Math.max(F.up[i] + sleepy, blink), 0, 1), F.ut[i], F.lo[i] * (1 - blink), F.la)
        U.uPup.value[i].set(gx, gy, F.pr * (1 - w[1] * 0.1), F.pa)
        U.uBrow.value[i].set(F.br[i], F.bt[i], F.ba, 1)
      }
      // her pupils are cursors too: they take her shape
      const pu = clamp(w[2] + sleepy * 0.5, 0, 1)
      const pi = sstep(w[1], 0.25, 0.6) * (1 - pu)
      U.uPupS.value.set(Math.max(0, 1 - pu - pi), pi, pu, dim)
      const hw = 0.12 * F.mw * (1 + 0.3 * talk) * (1 - w[1] * 0.45) * (1 - 0.15 * flat)
      const open = Math.max(F.mo * (1 - talk * 0.3), talk * 0.95) * (1 - 0.3 * flat)
      U.uMouth.value.set(F.wob ? Math.sin(t * 7) * 0.004 : 0, mouthDy - FACE_OFF, hw, open)
      U.uMouth2.value.set(F.ms * (1 - talk * 0.4), F.mA, F.mO * (1 - talk * 0.5), F.wob)
      U.uMouth3.value.set(F.teeth * (1 - talk * 0.6), 1, F.sweat, 1)
      U.uTime.value = t
      face.position.set(lookX * 0.03, eyeY + FACE_OFF, dz + 0.008 + (merged ? 0.024 : 0.02 * w[0]))
      U.uFace.value.set(face.position.x, face.position.y)
      U.uBrowTop.value = H - 0.1 + w[1] * 0.14 - face.position.y + sstep(w[2], 0.7, 0.9) * 4
      U.uBody1.value.set(sx, T / 2, W / 2, Tc)
      U.uBody2.value.set(H, fillTop, fillTop > 0 ? sx + T / 2 : 0, talk)

      // ---- PID on the back
      pid.position.set(0, H * 0.6, -dz - 0.004)
      pid.visible = w[0] > 0.5 && fillK > 0.5
      pid.scale.setScalar(Math.min(1, (2 * sx - 0.04) / 0.5))

      // ---- exec name round her middle and on her top cap
      if (execName) {
        const ny = Math.min(H * 0.3, eyeY - 0.55)
        const fw = Math.max(0.1, 2 * sx + T - 0.06)
        names.forEach((m, i) => {
          if (i === 4) {
            const a = Math.min(W - 0.06, 2 * (D + 0.04 * w[0]) * 1.6)
            m.scale.set(a, a / 2, 1)
            m.position.set(0, H + 0.004, 0)
            return
          }
          const across = i % 2 === 0 ? fw : D - 0.02
          const out = (i % 2 === 0 ? dz : sx + T / 2) + 0.005
          m.scale.set(across, across / 2, 1)
          m.position.set(Math.sin((i * Math.PI) / 2) * out, Math.max(ny, across / 4 + Tc + 0.02), Math.cos((i * Math.PI) / 2) * out)
        })
      }

      // ---- the prompt: one cell to her screen-left (placed at render time),
      // bobbing a beat behind her
      const showPrompt = (o.prompt ?? true) && (!execName || rootOn)
      prompt.visible = pShadow.visible = showPrompt
      prompt.userData.dist = halfW + 0.36
      const lag = walking ? Math.abs(Math.sin((o.walk - 0.12) * Math.PI * 2)) * 0.13 : 0
      prompt.position.set(-(halfW + 0.36), PROMPT_H / 2 + 0.05 + lag + Math.sin(t * 1.7 + seed) * 0.02, 0)
      prompt.rotation.z = walking ? Math.cos(o.walk * Math.PI * 2 - 0.6) * 0.08 : Math.sin(t * 1.1 + seed) * 0.03
      pShadow.position.x = prompt.position.x

      // ---- history and slip
      hist.visible = notebook > 0.05 && w[2] < 0.6
      if (hist.visible) {
        const span = Math.max(0.2, handL.distanceTo(handR))
        const len = 0.12 + 0.42 * sstep(notebook, 0.1, 1)
        hist.scale.set(span + 0.1, len, 1)
        _v.addVectors(handL, handR).multiplyScalar(0.5)
        hist.rotation.set(-0.55, 0, 0)
        hist.position.set(_v.x, _v.y - (len / 2) * Math.cos(0.55) + 0.03, _v.z + 0.06 + (len / 2) * Math.sin(0.55))
        histTex.repeat.set(1, len / 0.6)
        histTex.offset.set(0, 1 - len / 0.6)
      }
      slip.visible = (o.slip ?? 0) > 0.5
      if (slip.visible) {
        slip.position.copy(handR).add(_v.set(0, -0.15, 0.1))
        slip.rotation.set(-0.3, 0, 0.1)
      }

      // ---- ground: contact shadow and light pool
      const fp = Math.max(0.55, halfW * 1.5 + 0.1) * (1 - hop * 1.5)
      blob.scale.set(fp * 0.85, Math.max(0.5, D * 1.3) * (1 - hop * 1.5), 1)
      pool.scale.set(fp * 2.6, Math.max(1.2, D * 3.2), 1)
      poolMat.opacity = (0.42 + 0.18 * talk) * (1 - 0.4 * dim) * (1 - hop * 2)

      // ---- crown: just above the top of the glyph
      crownLocal.set(0, H + 0.08, 0)
      body.updateMatrix()
      crownLocal.applyMatrix4(body.matrix)
      root.updateMatrixWorld(true)
      fig.crown.copy(crownLocal)
      rig.localToWorld(fig.crown)
    },
  }
  fig.set({ t: 0 })
  return fig
}
