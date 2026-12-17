// Woodblock Harbour: the print's inks and the shaders that lay them down.
//
// Every static surface uses one "block" shader: a flat ink (vertex tint, or an
// atlas texture times the tint) printed in three tones (top, sunward side,
// shade side, the last pulled toward indigo the way a second block overprints),
// then bokashi mist by distance and a low sea-mist band. A back-face hull in
// key-block ink gives the outline. A post pass presses the whole frame onto
// paper: horizontal wood grain that lightens heavy inks, paper fibre, and a
// soft margin.
import * as THREE from 'three'

// ---------------------------------------------------------------- inks (sRGB hex)
export const INK = {
  key: '#1c2033', // key block: the outline ink
  indigo: '#26365e',
  indigoMid: '#3f5a88',
  indigoPale: '#8ea6c2',
  indigoWash: '#c3cfd8',
  paper: '#efe5cd',
  paperWarm: '#f3e3bd',
  plaster: '#ece2cb',
  ochre: '#c7963b',
  ochreLight: '#e2c27c',
  ochreDeep: '#9a6c2a',
  green: '#7f9a68',
  greenPale: '#a9ba88',
  greenDeep: '#4b6a50',
  pine: '#3f5d4c',
  wood: '#7d5a3c',
  woodDark: '#4b3629',
  woodPale: '#b08a5e',
  tile: '#4c566d',
  tileDark: '#363e52',
  stone: '#a59c88',
  stoneDark: '#7d7668',
  gravel: '#d2c39f',
  earth: '#c9b089',
  lamp: '#f8e6b0',
  lampDeep: '#f0c66a',
  vermilion: '#d4442b', // RESERVED: deleted / error / privilege
  vermilionDeep: '#a8301e',
}
export const C = (hex) => new THREE.Color(hex)

// shared uniforms (update(t) writes uTime)
export const U = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(-0.45, 0.72, 0.53).normalize() },
  uShade: { value: C('#a9adc9') }, // the overprint tint of a shaded face (multiplied)
  uMid: { value: C('#dcdbe3') },
  uDusk: { value: C('#cdc6cb') }, // the dusk overprint on everything that is not lit
  uMistLo: { value: C('#ead7b4') },
  uMistHi: { value: C('#aeb6c8') },
  uLevels: { value: new THREE.Vector3(1.4, 4, 16) }, // quay, kernel, town ground heights (bokashi bases)
  uFoot: { value: new THREE.Vector2(-21, 14) }, // the wall foot z and the run of its shadow
  uFog: { value: new THREE.Vector3(150, 720, 0.7) }, // near, far, max
  uLowMist: { value: new THREE.Vector4(-1, 5, 0.3, 0) }, // y0, y1, strength, unused
  uOl: { value: 0 },
  uInk: { value: C(INK.key) },
}

const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
`

const VERT = /* glsl */ `
attribute vec3 tint;
attribute vec3 onorm;
attribute vec3 sw; // sway amount, phase, glow
uniform float uTime, uOl;
varying vec3 vTint; varying vec3 vN; varying vec3 vW; varying float vGlow; varying vec2 vUv;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  if (sw.x > 0.0) {
    float ph = sw.y;
    w.x += sw.x * (sin(uTime * 1.3 + ph) * 0.06 + sin(uTime * 2.9 + ph * 1.7) * 0.02);
    w.z += sw.x * (cos(uTime * 1.1 + ph * 1.3) * 0.05);
  }
  vN = normalize(mat3(modelMatrix) * normal);
  if (uOl > 0.0) {
    float d = length(cameraPosition - w.xyz);
    w.xyz += mat3(modelMatrix) * onorm * uOl * (0.03 + 0.0016 * d);
  }
  vW = w.xyz; vTint = tint; vGlow = sw.z; vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const MIST = /* glsl */ `
uniform vec3 uMistLo, uMistHi; uniform vec3 uFog; uniform vec4 uLowMist;
vec3 mistCol(float y){ return mix(uMistLo, uMistHi, smoothstep(0.0, 90.0, y)); }
float mistAmt(vec3 w){
  float d = length(cameraPosition - w);
  float f = smoothstep(uFog.x, uFog.y, d) * uFog.z;
  float lm = (1.0 - smoothstep(uLowMist.x, uLowMist.y, w.y)) * smoothstep(120.0, 300.0, d) * uLowMist.z;
  // a drifting kasumi band across the foot of the wall, far shots only
  return clamp(max(f, lm), 0.0, 0.95);
}`

const FRAG = /* glsl */ `
uniform vec3 uSun, uShade, uMid, uDusk, uLevels; uniform vec2 uFoot;
${NOISE}
#ifdef ATLAS
uniform sampler2D uMap; uniform vec2 uOff;
#endif
varying vec3 vTint; varying vec3 vN; varying vec3 vW; varying float vGlow; varying vec2 vUv;
${MIST}
void main(){
  vec3 c = vTint;
  #ifdef ATLAS
  vec4 tx = texture2D(uMap, vUv + uOff);
  c *= tx.rgb;
  #endif
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float l = dot(n, uSun);
  vec3 k = l > 0.42 ? vec3(1.0) : (l > -0.02 ? uMid : uShade);
  if (n.y > 0.8) k = vec3(1.0);
  // bokashi on every big flat: walls darken toward their footing, ground toward the wall foot
  float base = vW.y > uLevels.z - 0.6 ? uLevels.z : (vW.y > uLevels.y - 0.6 ? uLevels.y : uLevels.x);
  float bok = 1.0;
  if (abs(n.y) < 0.5) bok = mix(0.84, 1.0, smoothstep(base, base + 7.0, vW.y));
  else if (n.y > 0.8 && vW.y < uLevels.z - 1.0 && vW.y > uLevels.y - 0.5) bok = mix(0.8, 1.0, smoothstep(uFoot.x, uFoot.x + uFoot.y, vW.z));
  // the grain of the block, in the world: long lines that wander round knots
  vec2 gp = abs(n.y) > 0.5 ? vW.xz : vec2(vW.x + vW.z, vW.y);
  float wob = vn(gp * vec2(0.08, 0.35)) * 6.0;
  float gl = sin(gp.y * 9.0 + wob) * smoothstep(0.35, 0.8, vn(gp * vec2(0.05, 0.2) + 7.0));
  k *= bok * (1.0 + gl * 0.035);
  vec3 col = mix(c * k * uDusk, c, vGlow);
  col = mix(col, mistCol(vW.y), mistAmt(vW) * (1.0 - vGlow * 0.55));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

const OL_FRAG = /* glsl */ `
uniform vec3 uInk;
varying vec3 vW;
${MIST}
void main(){
  vec3 col = mix(uInk, mistCol(vW.y), mistAmt(vW) * 0.92);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

export function blockMat({ map = null, side = THREE.DoubleSide, fog = null } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uOl: { value: 0 }, uMap: { value: map }, uOff: { value: new THREE.Vector2() }, ...(fog ? { uFog: { value: fog } } : {}) },
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: map ? { ATLAS: 1 } : {},
    side,
  })
  return m
}
export function inkMat() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uOl: { value: 1 } },
    vertexShader: VERT,
    fragmentShader: OL_FRAG,
    side: THREE.BackSide,
  })
}

// ---------------------------------------------------------------- sky: bokashi + kasumi bands
export function skyMat() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: C('#162048') },
      uMid: { value: C('#4a6596') },
      uLow: { value: C('#b9b8b4') },
      uHor: { value: C('#e8c483') },
      uCloud: { value: C('#f1dcb4') },
      uMoon: { value: C('#fbf1d6') },
      uMoonDir: { value: new THREE.Vector3(0.42, 0.42, -0.8).normalize() },
      uTime: U.uTime,
    },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uMid, uLow, uHor, uCloud, uMoon, uMoonDir; uniform float uTime;
      varying vec3 vD;
      ${NOISE}
      float band(float az, float el, float a0, float a1, float e0, float th){
        float ex = smoothstep(a0, a0 + 0.18, az) * (1.0 - smoothstep(a1 - 0.18, a1, az));
        float wob = (vn(vec2(az * 6.0, e0 * 9.0)) - 0.5) * 0.012;
        float ey = 1.0 - smoothstep(th * 0.75, th, abs(el - e0 - wob));
        return ex * ey;
      }
      void main(){
        vec3 d = normalize(vD);
        float el = d.y;
        float az = atan(d.x, -d.z);
        // stepped bokashi: the printer's graded wipe, hard at the top, soft at the horizon
        vec3 c = mix(uHor, uLow, smoothstep(0.0, 0.09, el));
        c = mix(c, uMid, smoothstep(0.08, 0.3, el));
        c = mix(c, uTop, smoothstep(0.26, 0.62, el));
        // a crisp dark top band (ichimonji bokashi)
        c = mix(c, uTop * 0.82, smoothstep(0.66, 0.68, el));
        // grain of the sky block
        float g = vn(vec2(az * 40.0, el * 900.0));
        c *= 0.97 + 0.05 * g;
        // moon
        float m = dot(d, uMoonDir);
        c = mix(c, uMoon, smoothstep(0.99935, 0.9995, m));
        // kasumi bands drifting slowly
        float dr = uTime * 0.004;
        float k = 0.0;
        k = max(k, band(az + dr, el, -1.5, -0.2, 0.1, 0.018));
        k = max(k, band(az + dr, el, 0.15, 1.35, 0.125, 0.015));
        k = max(k, band(az - dr, el, -0.65, 0.55, 0.055, 0.014));
        k = max(k, band(az - dr, el, 0.9, 2.2, 0.08, 0.017));
        k = max(k, band(az + dr, el, -2.4, -1.2, 0.15, 0.014));
        c = mix(c, uCloud, k * 0.85);
        if (el < 0.0) c = uHor;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
  })
}

// ---------------------------------------------------------------- water: graded indigo, printed wave lines
export function waterMat() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...U,
      uDeep: { value: C('#1d2d55') },
      uShoal: { value: C('#3f6b8f') },
      uLine: { value: C('#9fb7cc') },
      uFoam: { value: C('#f1e8d2') },
      uShore: { value: 30.0 },
    },
    vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep, uShoal, uLine, uFoam; uniform float uShore, uTime;
      varying vec3 vW;
      ${NOISE}
      ${MIST}
      void main(){
        vec2 p = vW.xz;
        float off = p.y - uShore;
        // bokashi: pale shoal at the quay, deepening seaward, then a second deep band
        vec3 c = mix(uShoal, uDeep, smoothstep(2.0, 38.0, off));
        c = mix(c, uDeep * 0.8, smoothstep(60.0, 120.0, off) * 0.6);
        // printed wave lines: long rolling bands, broken into strokes
        float t = uTime;
        float v = p.y * 0.42 + sin(p.x * 0.11 + p.y * 0.07 + t * 0.25) * 1.3 + sin(p.x * 0.29 - t * 0.2) * 0.35 - t * 0.12;
        float row = floor(v);
        float fv = fract(v);
        float brk = vn(vec2(p.x * 0.07 + row * 3.1, row));
        float wdt = 0.07 * smoothstep(0.35, 0.75, brk);
        float line = 1.0 - smoothstep(wdt * 0.6, wdt, abs(fv - 0.5));
        // little crest hooks where the stroke is thickest
        float hook = smoothstep(0.7, 0.9, brk) * (1.0 - smoothstep(0.0, 0.08, abs(fv - 0.42 - 0.06 * sin(p.x * 1.2))));
        float near = 1.0 - smoothstep(60.0, 150.0, length(cameraPosition - vW));
        float far = 1.0 - smoothstep(160.0, 420.0, length(cameraPosition - vW));
        c = mix(c, uLine, line * (0.2 + 0.8 * near) * far);
        c = mix(c, uFoam, hook * 0.8 * near);
        // foam lace along the quay
        float lace = 1.0 - smoothstep(0.0, 1.6 + 0.8 * vn(vec2(p.x * 0.5, t * 0.3)), off);
        c = mix(c, uFoam, lace * 0.85);
        c = mix(c, mistCol(0.0), mistAmt(vW));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

// ---------------------------------------------------------------- the press: paper, grain, margin
export function makePress(renderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType })
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: rt.texture },
      uRes: { value: new THREE.Vector2(size.x, size.y) },
      uPaper: { value: C(INK.paper) },
      uKey: { value: C(INK.key) },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse; uniform vec2 uRes; uniform vec3 uPaper, uKey;
      varying vec2 vUv;
      ${NOISE}
      void main(){
        float sc = uRes.y / 720.0;
        vec2 px = vUv * uRes / sc;
        // registration: the colour blocks sit a hair off the key block
        vec2 off = vec2(1.4, -1.0) * sc / uRes;
        vec3 k0 = texture2D(tDiffuse, vUv).rgb;
        vec3 c = texture2D(tDiffuse, vUv + off).rgb;
        float l0 = dot(k0, vec3(0.2126, 0.7152, 0.0722));
        float lc = dot(c, vec3(0.2126, 0.7152, 0.0722));
        // key lines stay put; where the shifted sample lands on a key line, keep the true colour
        float keyM = max(1.0 - smoothstep(0.018, 0.032, l0), 1.0 - smoothstep(0.018, 0.032, lc));
        c = mix(c, k0, keyM);
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float ink = 1.0 - smoothstep(0.0, 0.75, lum);
        // baren pressure: ink sits a touch uneven in big flats
        c *= 0.975 + 0.035 * vn(px * vec2(0.01, 0.025));
        // paper fibre
        float f = vn(px * 0.8) * 0.5 + vn(px * vec2(0.25, 1.6)) * 0.5;
        c *= 0.955 + 0.06 * f * (0.5 + ink);
        // a deckled paper margin: the sheet shows round the edge of the block
        vec2 q = vUv * 2.0 - 1.0;
        float dk = (vn(vec2(px.x * 0.05, px.y * 0.05)) - 0.5) * 0.02;
        float edge = smoothstep(0.962, 0.997, max(abs(q.x) * 1.0, abs(q.y) * 1.0 + 0.012) + dk);
        c = mix(c, uPaper, edge * 0.85);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
  })
  mat.toneMapped = false
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  const pscene = new THREE.Scene()
  pscene.add(quad)
  const cam = new THREE.Camera()
  return {
    render(r, scene, camera) {
      r.setRenderTarget(rt)
      r.clear()
      r.render(scene, camera)
      r.setRenderTarget(null)
      r.render(pscene, cam)
    },
    resize(w, h) {
      rt.setSize(w, h)
      mat.uniforms.uRes.value.set(w, h)
    },
  }
}

// ---------------------------------------------------------------- lantern halos: flat printed discs of light
// One instanced draw: each instance a camera-facing disc (offset xyz, radius in
// the instance matrix's scale), a flat core and a stepped outer ring, the way a
// printer would cut a halo as two blocks of pale ochre, added over the frame.
export function haloMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: C('#f3c56a') }, uTime: U.uTime },
    vertexShader: /* glsl */ `
      varying vec2 vQ; varying float vF;
      uniform float uTime;
      void main(){
        vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float r = length(instanceMatrix[0].xyz);
        float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 0.9;
        vF = (0.92 + 0.08 * sin(uTime * 3.1 + ph) * sin(uTime * 1.7 + ph * 2.3)) * smoothstep(3.0, 9.0, -c.z);
        vQ = position.xy * 2.0;
        c.xy += position.xy * 2.0 * r;
        c.z += r * 0.5;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCol; varying vec2 vQ; varying float vF;
      void main(){
        float d = length(vQ);
        if (d > 1.0) discard;
        float a = 0.16 * (1.0 - smoothstep(0.96, 1.0, d)) + 0.2 * (1.0 - smoothstep(0.52, 0.56, d));
        gl_FragColor = vec4(uCol * a * vF, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}
