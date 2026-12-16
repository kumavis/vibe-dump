// 3D ASCII kit: the glyph material. Every card of every figure is one quad
// instance; ALL glyph choice happens here on the GPU, like an ASCII renderer:
// a shell card measures its light (fixed key light . normal, plus facing) and
// prints the density ramp '@%#*+=-:. ' (or its own text where lit), the
// silhouette is drawn in | / \ _, the lattice thins where the surface turns
// away, a repaint line sweeps down the figure now and then, a startle drops
// loose characters off the head. Far away (a cell under ~12 -> 6 px) a card
// fills its whole cell in its own colour weighted by its ramp density, so a
// figure degrades to a halftone of its inks rather than to noise.
//
// Card attributes (Batch in shell.js writes them):
//   aPos, aNrm   position / normal in its bone's space
//   aUp          shells: (column, row, 0); modes 1-2: an up direction; hud: screen offset
//   aCol         rgb, a = FAMILY (below)
//   aG           glyph (see atlas.js), width, height, roll
//   aMode        mode + 4 * slot. mode 0 billboard, 1 billboard rolled along
//                aUp, 2 lies on the surface, 3 hud. slot: uShow[slot] gates it
//   aBone        bone, second bone, weight of the second (followers)
//
// Per-figure uniforms (makeUniforms): bones (16, rig space), time, seed,
// root (every glyph a pink '#'), exec text (the copy rebuilt from a program
// name), a tape text, mood (night, kernel teal, dim), the key light, the face
// window cut and two brow holes on the head, the skirt (top y, length, flare,
// swing), show slots, palette (ink, dim, cream, root pink).
import * as THREE from 'three'
import { atlas } from './atlas.js'

export const NB = 16
// card families (aCol.a)
export const FAM = {
  SHELL: 0, // ramp-shaded surface type
  SKIRT: 1, // a shell whose hem flares and flutters (uSkirt)
  HEAD: 2, // a shell of text: the face window cut, brow holes, startle drop; far -> cream
  PRINT: 3, // a fixed glyph printed on a shell (buttons, belt, PID): swells far away
  CROWN: 4, // a shell that stays its own dark far away (hat crowns)
  FRAME: 5, // the face window's frame
  FACE: 6, // face cards: swell far away, half turn to the camera
  PAGE: 7, // prop text: fixed, unshaded
  FX: 8, // puff / shimmer / marks
  SLEEVE: 9, // a shell typed in rows of '=' and '-', a cream silhouette
  TAPE: 10, // glyph read from the tape text (uText, scrolled by uTextOff)
  NOSE: 11, // the profile nose: '<' or '>' by the screen, only near profile
  BADGE: 12, // a fixed glyph off the shell (hat badge): swells like a face
}

const VERT = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec3 aUp;
attribute vec4 aCol;
attribute vec4 aG;
attribute float aMode;
attribute vec3 aBone;
uniform mat4 uBones[${NB}];
uniform float uTime;
uniform float uSeed;
uniform float uRoot;
uniform float uExecLen;
uniform vec4 uExec[3];
uniform float uTextLen;
uniform float uTextOff;
uniform vec4 uText[12];
uniform vec4 uShow[4];
uniform vec3 uLight;
uniform vec3 uRootCol;
uniform vec3 uDim;
uniform vec3 uCream;
uniform vec4 uHole[2];
uniform vec4 uScreen;
uniform vec4 uSkirt;
uniform float uStartle;
uniform vec4 uBase;
varying vec2 vUv;
varying vec3 vCol;
varying vec3 vFillCol;
varying float vFill;
float h1(float x) { return fract(sin(x * 12.9898 + 78.233) * 43758.5453); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float pick4(vec4 v, int i) { return i == 0 ? v.x : i == 1 ? v.y : i == 2 ? v.z : v.w; }
const float RAMP[10] = float[10](0., 14., 26., 13., 29., 11., 10., 3., 5., 32.);
void main() {
  int fam = int(aCol.a + 0.5);
  float slot = floor(aMode / 4.0 + 0.001);
  float mode = aMode - slot * 4.0;
  int si = int(slot + 0.5);
  bool hidden = pick4(uShow[si / 4], si - (si / 4) * 4) < 0.5;
  vec3 lp = aPos;
  float ci = aUp.x;
  float ri = aUp.y;
  bool shellFam = fam == 0 || fam == 1 || fam == 2 || fam == 4 || fam == 9;
  if (fam == 1 && uSkirt.y > 0.0) {
    float hem = clamp((uSkirt.x - aPos.y) / max(uSkirt.y, 1e-3), 0.0, 1.0);
    lp.xz *= 1.0 + (uSkirt.z - 1.0) * hem;
    lp.x += sin(uTime * 1.9 + ri * 0.8) * 0.006 * hem;
    lp.z += -uSkirt.w * 0.03 * hem * hem;
  }
  float hh = h1(ci * 7.13 + ri * 3.71 + uSeed * 0.37);
  if (fam == 2 && uStartle > 0.01 && hh > 0.86 && aNrm.z > -0.3) {
    float f = fract(uTime * 0.55 + hh * 13.0);
    lp += aNrm * (0.05 + f * 0.12) * uStartle;
    lp.y -= f * f * 0.8 * uStartle;
  }
  mat4 B = uBones[int(aBone.x + 0.5)];
  if (B[3][3] < 0.5) hidden = true;
  vec3 rp = (B * vec4(lp, 1.0)).xyz;
  vec3 rn = mat3(B) * aNrm;
  vec3 rup = mat3(B) * aUp;
  if (aBone.z > 0.001) {
    mat4 B2 = uBones[int(aBone.y + 0.5)];
    rp = mix(rp, (B2 * vec4(lp, 1.0)).xyz, aBone.z);
    rn = mix(rn, mat3(B2) * aNrm, aBone.z);
    rup = mix(rup, mat3(B2) * aUp, aBone.z);
  }
  vec4 wc = modelMatrix * vec4(rp, 1.0);
  float sc = length(modelMatrix[0].xyz);
  vec3 wn = normalize(mat3(modelMatrix) * rn);
  vec3 V = normalize(cameraPosition - wc.xyz);
  float ndv = dot(wn, V);
  float g = aG.x;
  vec3 col = aCol.rgb;
  bool cut = false;
  bool gap = false;
  float wsc = 1.0;
  float gsc = 1.0;
  float fill = 0.6;
  vec3 fillCol = col;
  float l = dot(wn, normalize(uLight));
  float b = 0.5 * max(l, 0.0) + 0.36 * max(ndv, 0.0) + 0.1 * max(wn.y, 0.0) + 0.12;
  if (shellFam && g < -0.5) {
    float id = ci * 1.618 + ri * 7.31 + uSeed * 101.0 + float(fam) * 13.0;
    if (ndv < -0.1) cut = true;
    if (fam == 2) b += 0.2 * max(ndv, 0.0);
    b += (h1(id) - 0.5) * 0.16;
    float k = floor(uTime * 2.5 + h1(id * 1.31) * 5.0);
    if (h1(id * 0.73 + k * 3.1) > 0.93) b += (h1(id + k) - 0.5) * 0.5;
    if (fam == 2) {
      // the terminal window the face lives in, and room round the brows
      vec2 q = (aPos.xy - uScreen.xy) / max(uScreen.zw, vec2(1e-4));
      if (uScreen.z > 0.0 && aPos.z > 0.0 && pow(abs(q.x), 4.0) + pow(abs(q.y), 4.0) < 1.0) cut = true;
      for (int i = 0; i < 2; i++) {
        vec3 d = (aPos - uHole[i].xyz) / vec3(1.6, 1.0, 1.0);
        if (length(d) < uHole[i].w) cut = true;
      }
    }
    // now and then the terminal redraws the figure: a bright line sweeps down
    float sweep = fract(uTime / 6.0 + uSeed * 0.37);
    float hgt = (wc.y - uBase.y) / max(uBase.w, 1e-3);
    b = max(b, exp(-pow((hgt - (1.15 - sweep * 3.0)) / 0.035, 2.0)) * 0.98);
    b = clamp(b, 0.0, 0.999);
    float sh = b;
    bool rim = abs(ndv) < 0.12;
    fill = mix(0.15, 0.9, clamp((b - 0.12) / 0.75, 0.0, 1.0));
    if (rim) {
      vec2 sn = (viewMatrix * vec4(wn, 0.0)).xy;
      float a = mod(atan(sn.y, sn.x) + 1.5707963, 3.14159265);
      if (a < 0.3927 || a > 2.7489) g = sn.y > 0.0 ? 63. : 13.;
      else if (a < 1.1781) g = 15.;
      else if (a < 1.9635) g = 92.;
      else g = 60.;
      sh = max(b, 0.62);
      fill = 0.6;
      if (fam == 9) col = mix(col, uCream, 0.55);
    } else {
      if (ndv < 0.45 && mod(abs(ci), 2.0) > 0.5) gap = true;
      if (abs(wn.y) > 0.7 && mod(abs(ri), 2.0) > 0.5) gap = true;
      wsc = mix(0.6, 1.0, clamp((ndv - 0.12) / 0.5, 0.0, 1.0));
      if (g < -1.5 && b > 0.4) { g = -g - 2.0; sh = 0.5 + b * 0.5; }
      else if (fam == 9) g = b > 0.62 ? (mod(abs(ri), 2.0) < 0.5 ? 29. : 13.) : b > 0.3 ? 13. : (b > 0.18 ? 26. : 14.);
      else g = RAMP[int(b * 10.0)];
    }
    if (g < 0.5) gap = true;
    if (uRoot > 0.5) { g = 3.; col = uRootCol; }
    else if (uExecLen > 0.5 && !rim) {
      // the copy is rebuilt out of the program's name, in a bigger hand
      float cx = floor(ci * 0.5 + 100.0) + floor(ri * 0.5) * 3.0;
      float ix = mod(cx, uExecLen + 1.0);
      gap = mod(abs(ci), 2.0) > 0.5 || mod(abs(ri), 2.0) > 0.5 || ndv < 0.2 || ix > uExecLen - 0.5;
      int ii = int(ix);
      g = pick4(uExec[ii / 4], ii - (ii / 4) * 4);
      gsc = 1.75;
      sh = max(sh, 0.7);
    }
    col = mix(uDim, col, 0.25 + 0.75 * sh);
    col = mix(col, vec3(1.0, 0.98, 0.92), smoothstep(0.72, 1.0, sh) * 0.55);
    fillCol = col;
    if (fam == 2 && uRoot < 0.5) { fillCol = uCream; fill = 0.85; }
    if (fam == 4) fill = 0.0;
  } else {
    if (fam == 3 || fam == 0 || fam == 1 || fam == 4 || fam == 9) {
      // a fixed print on a shell: lit a little, culled round the back
      if (ndv < -0.1) cut = true;
      col *= 0.72 + 0.4 * clamp(b, 0.0, 1.0);
      fill = 0.75;
    }
    if (fam == 10) {
      int ii = int(mod(ci + floor(uTextOff), max(uTextLen, 1.0)));
      g = ci < -0.5 ? g : pick4(uText[ii / 4], ii - (ii / 4) * 4);
      if (g < 0.5) gap = true;
    }
    if (uRoot > 0.5 && (fam == 3 || fam == 0 || fam == 1 || fam == 4 || fam == 9 || fam == 12)) col = uRootCol;
    if (uRoot > 0.5 && fam == 5) col = vec3(1.0, 0.76, 0.82);
    fillCol = col;
    if (fam == 6 || fam == 11 || fam == 12 || fam == 5) fill = -1.0;
    if (fam == 7 || fam == 8 || fam == 10) fill = -1.0;
  }
  vec2 c = position.xy * aG.yz * sc;
  c.x *= wsc;
  c *= gsc;
  // far away, the face, the badge and the prints swell so they still read
  float sw = (fam == 6 || fam == 12) ? 1.8 : (fam == 3 || fam == 5) ? 1.35 : 1.0;
  if (sw > 1.0) {
    vec4 vc = viewMatrix * wc;
    float ndcH = aG.z * sc * projectionMatrix[1][1] / max(0.05, -vc.z);
    c *= clamp(0.07 / max(ndcH, 1e-4), 1.0, sw);
  }
  vec4 mv;
  if (mode < 1.5) {
    float a = aG.w;
    if (mode > 0.5) {
      vec2 d = (viewMatrix * vec4(mat3(modelMatrix) * rup, 0.0)).xy;
      if (length(d) > 1e-5) a += atan(d.y, d.x);
    }
    c = rot(a) * c;
    mv = viewMatrix * wc;
    mv.xy += c;
  } else if (mode > 2.5) {
    mv = viewMatrix * wc;
    mv.xy += aUp.xy * sc + rot(aG.w) * c;
  } else {
    if (fam == 6) {
      // the face's cards half turn to the camera, so a profile still has an eye and a mouth
      if (ndv < -0.15) cut = true;
      wn = normalize(wn + 0.7 * V);
    } else if (fam == 11) {
      // the nose: only near profile, pointing where the face points on screen
      if (abs(ndv) > 0.55 || ndv < -0.2) cut = true;
      vec2 fd = (viewMatrix * vec4(normalize(mat3(modelMatrix) * rn), 0.0)).xy;
      g = fd.x > 0.0 ? 126. : 124.;
      wn = normalize(wn + 1.2 * V);
    } else if (ndv < 0.02) cut = true;
    vec3 up = normalize(mat3(modelMatrix) * rup);
    vec3 rt = normalize(cross(up, wn));
    up = cross(wn, rt);
    c = rot(aG.w) * c;
    mv = viewMatrix * vec4(wc.xyz + rt * c.x + up * c.y, 1.0);
  }
  gl_Position = hidden || cut || gap || aG.y <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
  float cx = mod(g, 16.0);
  float cy = floor(g / 16.0);
  vUv = vec2((cx + uv.x) / 16.0, 1.0 - (cy + 1.0 - uv.y) / 13.0);
  vCol = col;
  vFillCol = fillCol;
  vFill = fill;
}`

// mood: night pulls every colour toward its dim partner, kernel tints teal,
// dim (1 - gain) lowers the whole figure under a bloom threshold
const MOOD = /* glsl */ `
uniform vec3 uMood;
vec3 mood(vec3 c) {
  c = mix(c, c * vec3(0.6, 0.64, 0.82), uMood.x);
  c = mix(c, c * vec3(0.38, 0.9, 0.86) + vec3(0.0, 0.03, 0.035), uMood.y);
  return c * (1.0 - uMood.z);
}`

const FRAG = /* glsl */ `
uniform sampler2D uAtlas;
uniform vec3 uInk;
varying vec2 vUv;
varying vec3 vCol;
varying vec3 vFillCol;
varying float vFill;
${MOOD}
void main() {
  vec3 t = texture2D(uAtlas, vUv).rgb;
  float a = max(t.r, t.g);
  vec2 px = vUv * vec2(1024.0, 1248.0);
  vec2 ddx = dFdx(px);
  vec2 ddy = dFdy(px);
  float lod = 0.5 * log2(max(dot(ddx, ddx), dot(ddy, ddy)) + 1e-6);
  // a cell ~12 px tall -> 6 px: 'far' 0 -> 1
  float far = smoothstep(3.0, 4.0, lod);
  vec3 c;
  if (vFill < 0.0) {
    // faces, badges, pages: the mip's soft blob of the glyph stays, in its colour
    float farB = smoothstep(2.2, 4.2, lod);
    if (a < mix(0.4, 0.08, farB)) discard;
    float f = mix(smoothstep(0.3, 0.65, t.r), clamp(t.r / max(a, 1e-3) * 1.15, 0.0, 1.0), farB);
    c = mix(uInk, vCol, f);
  } else {
    if (a < mix(0.4, -1.0, far)) discard;
    vec3 near = mix(uInk, vCol, smoothstep(0.3, 0.65, t.r));
    c = mix(near, mix(uInk, vFillCol, vFill), far);
  }
  gl_FragColor = vec4(mood(c), 1.0);
  #include <colorspace_fragment>
}`

// the navy cores the type sits on, skinned to the same bones; SKIRT cores flare
const CORE_VERT = /* glsl */ `
attribute vec3 aBone;
attribute float aFam;
uniform mat4 uBones[${NB}];
uniform vec4 uSkirt;
void main() {
  vec3 lp = position;
  if (aFam > 0.5 && aFam < 1.5 && uSkirt.y > 0.0) {
    float hem = clamp((uSkirt.x - lp.y) / max(uSkirt.y, 1e-3), 0.0, 1.0);
    lp.xz *= 1.0 + (uSkirt.z - 1.0) * hem;
    lp.z += -uSkirt.w * 0.03 * hem * hem;
  }
  mat4 B = uBones[int(aBone.x + 0.5)];
  vec3 rp = (B * vec4(lp, 1.0)).xyz;
  if (aBone.z > 0.001) rp = mix(rp, (uBones[int(aBone.y + 0.5)] * vec4(lp, 1.0)).xyz, aBone.z);
  gl_Position = B[3][3] < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * modelMatrix * vec4(rp, 1.0);
}`
const CORE_FRAG = /* glsl */ `
uniform vec3 uInk;
${MOOD}
void main() {
  gl_FragColor = vec4(mood(uInk), 1.0);
  #include <colorspace_fragment>
}`

export const KEY_LIGHT = new THREE.Vector3(0.45, 0.75, 0.55).normalize()

export function makeUniforms({ seed = 1, ink = '#141c31', dim = '#2c3b66', cream = '#fff1d2', rootCol = '#ff4f7b', height = 1.9 } = {}) {
  const show = Array.from({ length: 4 }, () => new THREE.Vector4(1, 1, 1, 1))
  return {
    uAtlas: { value: atlas() },
    uInk: { value: new THREE.Color(ink) },
    uBones: { value: Array.from({ length: NB }, () => new THREE.Matrix4()) },
    uTime: { value: 0 },
    uSeed: { value: seed },
    uRoot: { value: 0 },
    uExecLen: { value: 0 },
    uExec: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
    uTextLen: { value: 0 },
    uTextOff: { value: 0 },
    uText: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) },
    uShow: { value: show },
    uLight: { value: KEY_LIGHT.clone() },
    uRootCol: { value: new THREE.Color(rootCol) },
    uDim: { value: new THREE.Color(dim) },
    uCream: { value: new THREE.Color(cream) },
    uHole: { value: Array.from({ length: 2 }, () => new THREE.Vector4(0, 0, 9, 0)) },
    uScreen: { value: new THREE.Vector4(0, 0, 0, 0) },
    uSkirt: { value: new THREE.Vector4(0, 0, 1, 0) },
    uStartle: { value: 0 },
    uBase: { value: new THREE.Vector4(0, 0, 0, height) },
    uMood: { value: new THREE.Vector3() },
  }
}
// write a string into a packed vec4[] glyph uniform; returns its length
export function packText(arr, s, glyph) {
  const n = arr.length * 4
  for (let i = 0; i < n; i++) arr[i >> 2].setComponent(i & 3, i < s.length ? glyph(s[i]) : 0)
  return Math.min(s.length, n)
}

export function glyphMaterial(U) {
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG })
  m.userData.ascii3d = true
  return m
}
export function coreMaterial(U) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uBones: U.uBones, uSkirt: U.uSkirt, uInk: U.uInk, uMood: U.uMood },
    vertexShader: CORE_VERT,
    fragmentShader: CORE_FRAG,
    side: THREE.DoubleSide,
  })
  m.userData.ascii3d = true
  return m
}
