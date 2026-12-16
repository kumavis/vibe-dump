// The instrument: bloom (phosphor halation), then the glass: a faint
// graticule, scanline weave, a touch of tube curvature, vignette and grain.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const GLASS = {
  uniforms: {
    tDiffuse: { value: null },
    uRes: { value: new THREE.Vector2(1280, 720) },
    uTime: { value: 0 },
    uGrat: { value: 1 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime; uniform float uGrat;
    varying vec2 vUv;
    float h12(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float lineAA(float d, float w){ return 1.0 - smoothstep(w * 0.5, w * 0.5 + 1.0, abs(d)); }
    void main(){
      vec2 cc = vUv - 0.5;
      float r2 = dot(cc * vec2(1.0, 0.75), cc * vec2(1.0, 0.75));
      vec2 suv = 0.5 + cc * (1.0 - 0.028 + 0.075 * r2);
      vec3 col = texture2D(tDiffuse, suv).rgb;
      // slight beam convergence error: a whisper of red/blue offset at the edges
      vec2 ca = cc * 0.0016;
      col.r = mix(col.r, texture2D(tDiffuse, suv + ca).r, 0.6);
      col.b = mix(col.b, texture2D(tDiffuse, suv - ca).b, 0.6);
      // toe crush: the tube's blacks are ink
      col = max(col - vec3(0.012), 0.0) * 1.05;
      // graticule, in pixels about the centre: 8 major divisions high, square cells
      vec2 px = (vUv - 0.5) * uRes;
      float div = uRes.y / 8.0;
      vec2 g = mod(px + div * 0.5 * 0.0, div);
      vec2 dg = min(g, div - g);
      float grat = max(lineAA(dg.x, 1.0), lineAA(dg.y, 1.0)) * 0.55;
      // minor ticks on the centre axes
      float sub = div / 5.0;
      vec2 gs = mod(px, sub); vec2 ds = min(gs, sub - gs);
      float tickX = lineAA(ds.x, 1.0) * step(abs(px.y), div * 0.07);
      float tickY = lineAA(ds.y, 1.0) * step(abs(px.x), div * 0.07);
      float axes = max(lineAA(px.x, 1.2), lineAA(px.y, 1.2)) * 0.8;
      grat = max(grat, max(max(tickX, tickY), axes));
      // dotted: graticule printed as fine dashes so it reads as etched glass
      float dashv = step(0.35, fract((px.y) / 6.0)); float dashh = step(0.35, fract((px.x) / 6.0));
      grat *= mix(1.0, max(dashv, dashh), 0.35);
      col += vec3(0.05, 0.10, 0.065) * 0.13 * grat * uGrat;
      // scanline weave
      float sl = 0.86 + 0.14 * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.14159 * 0.5));
      col *= sl;
      // vignette and the rounded tube mask
      vec2 q = abs(px) - (uRes * 0.5 - vec2(10.0));
      float rr = 70.0;
      float d = length(max(q + rr, 0.0)) - rr;
      float mask = 1.0 - smoothstep(-18.0, 2.0, d);
      float vig = 1.0 - 0.55 * pow(r2 * 2.2, 1.4);
      col *= mask * vig;
      // grain (deterministic in t)
      float n = h12(gl_FragCoord.xy + fract(uTime * 7.13) * 91.0) - 0.5;
      col += n * 0.012 * vec3(0.5, 1.0, 0.6);
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
}

export function makePost(renderer, { hudScene, hudCam } = {}) {
  const b = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(b.x, b.y, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, rt)
  composer.setPixelRatio(1)
  composer.setSize(b.x, b.y)
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera())
  composer.addPass(rp)
  const bloom = new UnrealBloomPass(new THREE.Vector2(b.x, b.y), 0.5, 0.18, 0.32)
  composer.addPass(bloom)
  // the readouts go on after the bloom, so they stay crisp
  if (hudScene) {
    const hp = new RenderPass(hudScene, hudCam)
    hp.clear = false
    hp.clearDepth = true
    composer.addPass(hp)
  }
  const glass = new ShaderPass(GLASS)
  composer.addPass(glass)
  composer.addPass(new OutputPass())
  return {
    bloom,
    glass,
    render(scene, camera, t) {
      rp.scene = scene
      rp.camera = camera
      glass.uniforms.uTime.value = t
      composer.render()
    },
    setSize(w, h) {
      composer.setPixelRatio(1)
      composer.setSize(w, h)
      glass.uniforms.uRes.value.set(w, h)
    },
  }
}
