// The camera of a tabletop stop-motion stage: shallow focus (the miniature's
// tell), a warm grade, a soft vignette and a little grain stepped at 12 fps.
import * as THREE from 'three'

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`
const FRAG = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 res; uniform float near; uniform float far;
uniform float focus; uniform float blurK; uniform float grainSeed;
varying vec2 vUv;
float lin(float d){ float z = d*2.0-1.0; return 2.0*near*far/(far+near - z*(far-near)); }
float coc(float z){ return min(blurK*1.4, blurK*abs(1.0 - focus/z)); }
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
void main(){
  vec3 c0 = texture2D(tColor, vUv).rgb;
  float z0 = lin(texture2D(tDepth, vUv).x);
  float k0 = coc(z0);
  vec3 acc = c0; float wsum = 1.0;
  if (blurK > 0.01) {
    const int N = 40;
    float ga = 2.39996323;
    for (int i = 1; i < N; i++) {
      float fi = float(i);
      float r = sqrt(fi/float(N)) * blurK * 1.4;
      vec2 o = vec2(cos(fi*ga), sin(fi*ga)) * r;
      vec2 uv = vUv + o/res;
      float zs = lin(texture2D(tDepth, uv).x);
      float ks = coc(zs);
      float kk = zs > z0 ? min(ks, k0) : ks;
      float w = clamp(kk - r + 1.0, 0.0, 1.0);
      acc += texture2D(tColor, uv).rgb * w; wsum += w;
    }
  }
  vec3 col = acc / wsum;
  // warm studio grade (linear, before tone mapping)
  col *= vec3(1.03, 1.0, 0.95);
  float l = dot(col, vec3(0.2126,0.7152,0.0722));
  col = mix(vec3(l), col, 1.08);
  vec2 q = vUv - 0.5; q.x *= res.x/res.y;
  col *= mix(1.0, 0.72, smoothstep(0.45, 1.15, length(q)));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float gr = h12(gl_FragCoord.xy + grainSeed*61.7) - 0.5;
  gl_FragColor.rgb += gr * 0.022;
}`

export function makePost(renderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y)
  rt.depthTexture.type = THREE.UnsignedIntType
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rt.texture },
      tDepth: { value: rt.depthTexture },
      res: { value: new THREE.Vector2(size.x, size.y) },
      near: { value: 0.1 },
      far: { value: 1000 },
      focus: { value: 20 },
      blurK: { value: 0 },
      grainSeed: { value: 0 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    depthTest: false,
    depthWrite: false,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  const pscene = new THREE.Scene()
  pscene.add(quad)
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  return {
    focus(dist, k) {
      mat.uniforms.focus.value = dist
      mat.uniforms.blurK.value = k
    },
    grain(seed) {
      mat.uniforms.grainSeed.value = seed
    },
    render(scene, camera) {
      mat.uniforms.near.value = camera.near
      mat.uniforms.far.value = camera.far
      renderer.setRenderTarget(rt)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(pscene, pcam)
    },
    setSize(w, h) {
      rt.setSize(w, h)
      mat.uniforms.res.value.set(w, h)
    },
  }
}
