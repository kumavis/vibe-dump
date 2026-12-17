// The macro lens: the scene in HDR with its depth, a depth-of-field gather
// (thin-lens circle of confusion, bright samples weighted up so out-of-focus
// LEDs open into discs), bloom on the emitters, then a lens finish (vignette,
// a breath of lateral chromatic aberration, fixed fine grain) and tone mapping.
import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const DOF = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 res;
uniform float near, far, focus, aperture, maxBlur;
varying vec2 vUv;
float lin(float d) { float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
float coc(float z) { return clamp(aperture * abs(z - focus) / max(z, 0.01), 0.0, maxBlur); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  float S = res.y / 720.0;
  float zc = lin(texture2D(tDepth, vUv).x);
  float cc = coc(zc) * S;
  // dilate: a nearer, blurrier neighbour spreads over this pixel
  float R = cc;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5236;
    vec2 o = vec2(cos(a), sin(a)) * maxBlur * S * (i % 2 == 0 ? 1.0 : 0.55) / res;
    float zs = lin(texture2D(tDepth, vUv + o).x);
    if (zs < zc) R = max(R, coc(zs) * S * 0.9);
  }
  vec4 base = texture2D(tColor, vUv);
  if (R < 0.6) { gl_FragColor = base; return; }
  vec3 sum = base.rgb; float wsum = 1.0;
  float rot = h21(gl_FragCoord.xy) * 6.2831;
  const int N = 72;
  for (int i = 0; i < N; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / float(N)) * R;
    float a = fi * 2.39996 + rot;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
    float zs = lin(texture2D(tDepth, uv).x);
    float cs = coc(zs) * S;
    float w = zs < zc ? clamp(cs - r + 1.0, 0.0, 1.0) : clamp(min(cs, cc) - r + 1.0, 0.0, 1.0);
    vec3 c = texture2D(tColor, uv).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    w *= 1.0 + 3.0 * smoothstep(0.9, 5.0, l);
    sum += c * w; wsum += w;
  }
  gl_FragColor = vec4(sum / wsum, 1.0);
}`

const FIN = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 res;
uniform float vignette, ca, grain;
varying vec2 vUv;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 d = vUv - 0.5;
  float r2 = dot(d, d);
  vec2 off = d * ca * r2 / 0.5;
  vec3 c;
  c.r = texture2D(tColor, vUv - off).r;
  c.g = texture2D(tColor, vUv).g;
  c.b = texture2D(tColor, vUv + off).b;
  float asp = res.x / res.y;
  float v = 1.0 - vignette * smoothstep(0.15, 0.85, length(d * vec2(asp, 1.0)) / asp * 1.6);
  c *= v;
  float n = h21(gl_FragCoord.xy) + h21(gl_FragCoord.yx + 17.0) - 1.0;
  c *= 1.0 + n * grain;
  gl_FragColor = vec4(c, 1.0);
}`

export function makePost(renderer) {
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rtScene = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 })
  rtScene.depthTexture = new THREE.DepthTexture(sz.x, sz.y)
  rtScene.depthTexture.type = THREE.UnsignedIntType
  const rtA = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType })
  const rtB = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType })
  const dof = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: rtScene.texture },
        tDepth: { value: rtScene.depthTexture },
        res: { value: new THREE.Vector2(sz.x, sz.y) },
        near: { value: 0.1 },
        far: { value: 1000 },
        focus: { value: 50 },
        aperture: { value: 10 },
        maxBlur: { value: 14 },
      },
      vertexShader: VERT,
      fragmentShader: DOF,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const fin = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: rtA.texture },
        res: { value: new THREE.Vector2(sz.x, sz.y) },
        vignette: { value: 0.42 },
        ca: { value: 0.0035 },
        grain: { value: 0.035 },
      },
      vertexShader: VERT,
      fragmentShader: FIN,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const bloom = new UnrealBloomPass(new THREE.Vector2(sz.x, sz.y), 0.42, 0.5, 1.25)
  const output = new OutputPass()
  output.renderToScreen = true
  return {
    bloom,
    render(scene, camera, { focus, aperture, maxBlur = 16 }) {
      renderer.setRenderTarget(rtScene)
      renderer.clear()
      renderer.render(scene, camera)
      const u = dof.material.uniforms
      u.near.value = camera.near
      u.far.value = camera.far
      u.focus.value = focus
      u.aperture.value = aperture
      u.maxBlur.value = maxBlur
      renderer.setRenderTarget(rtA)
      dof.render(renderer)
      bloom.render(renderer, null, rtA, 0, false)
      renderer.setRenderTarget(rtB)
      fin.render(renderer)
      output.render(renderer, null, rtB)
      renderer.setRenderTarget(null)
    },
    setSize(w, h) {
      rtScene.setSize(w, h)
      rtA.setSize(w, h)
      rtB.setSize(w, h)
      dof.material.uniforms.res.value.set(w, h)
      fin.material.uniforms.res.value.set(w, h)
      bloom.setSize(w, h)
      output.setSize(w, h)
    },
  }
}
