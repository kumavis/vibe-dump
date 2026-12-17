// Neon Deco Noir: atmosphere. Sky dome with a veiled moon and searchlit cloud,
// rain (three volumes, streaks in a vertex shader), steam puffs, the wet-street
// reflection streaks that stretch toward whoever is looking, volumetric
// searchlight cones, the reflecting basin (one Reflector: harbour water and
// the kernel's flooded streets), and the post chain (bloom, grade, grain).
// Everything animates from uniforms written by update(t): no clocks.
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { rng } from './kit.js'

const NOISE = /* glsl */ `
float hash12(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), f.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
`

// ---------------------------------------------------------------- sky
export function makeSky({ moonDir, fogColor }) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uMoon: { value: moonDir.clone().normalize() }, uHorizon: { value: fogColor.clone() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uMoon; uniform vec3 uHorizon; varying vec3 vDir;
      ${NOISE}
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 zen = vec3(0.003, 0.007, 0.011);
        vec3 col = mix(uHorizon * 1.15, zen, smoothstep(-0.02, 0.45, y));
        // city glow low on the horizon: warm sodium under violet
        col += vec3(0.022, 0.034, 0.036) * exp(-max(y, 0.0) * 9.0);
        // clouds: a ceiling, projected
        vec2 cp = d.xz / max(y + 0.12, 0.05) * 1.6;
        float c = fbm(cp * 0.55 + vec2(uTime * 0.012, uTime * 0.004));
        c = smoothstep(0.38, 0.85, c);
        float m = max(dot(d, uMoon), 0.0);
        // moon: veiled disc + halo, clouds lit around it
        float disc = smoothstep(0.99955, 0.9997, m);
        float halo = pow(m, 60.0) * 0.5 + pow(m, 8.0) * 0.08;
        vec3 moonCol = vec3(0.72, 0.88, 0.95);
        vec3 cloudCol = vec3(0.016, 0.026, 0.03) + moonCol * pow(m, 12.0) * 0.4 + vec3(0.02, 0.03, 0.032) * exp(-max(y,0.0)*5.0);
        col = mix(col, cloudCol, c * smoothstep(-0.05, 0.12, y) * 0.9);
        col += moonCol * (disc * 3.5 * (1.0 - c * 0.6) + halo);
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
  const m = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), mat)
  m.frustumCulled = false
  m.renderOrder = -10
  return { mesh: m, update: (t) => (mat.uniforms.uTime.value = t) }
}

// ---------------------------------------------------------------- rain
export function makeRain(boxes, seed = 11) {
  const R = rng(seed)
  const group = new THREE.Group()
  const mats = []
  for (const b of boxes) {
    const n = b.n
    const pos = new Float32Array(n * 2 * 3)
    const end = new Float32Array(n * 2)
    const sd = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      const x = b.min[0] + R() * b.size[0]
      const y = b.min[1] + R() * b.size[1]
      const z = b.min[2] + R() * b.size[2]
      const s = R()
      for (let k = 0; k < 2; k++) {
        pos.set([x, y, z], (i * 2 + k) * 3)
        end[i * 2 + k] = k
        sd[i * 2 + k] = s
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uMin: { value: new THREE.Vector3(...b.min) }, uSize: { value: new THREE.Vector3(...b.size) }, uK: { value: b.k ?? 1 } },
      vertexShader: `attribute float aEnd; attribute float aSeed; uniform float uTime; uniform vec3 uMin; uniform vec3 uSize; varying float vA; varying float vD;
        void main(){
          vec3 p = position;
          float sp = 24.0 + aSeed * 10.0;
          p.y = uMin.y + mod(p.y - uMin.y - uTime * sp, uSize.y);
          p += vec3(0.08, 1.0, 0.04) * sp * 0.034 * aEnd;
          vA = mix(0.9, 0.0, aEnd);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vD = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float uK; varying float vA; varying float vD;
        void main(){ float f = smoothstep(1.0, 4.0, vD) * (1.0 - smoothstep(60.0, 160.0, vD));
          gl_FragColor = vec4(vec3(0.55, 0.62, 0.8) * vA * f * 0.2 * uK, 1.0); }`,
    })
    mats.push(mat)
    const ls = new THREE.LineSegments(g, mat)
    ls.frustumCulled = false
    ls.renderOrder = 5
    group.add(ls)
  }
  return { group, update: (t) => mats.forEach((m) => (m.uniforms.uTime.value = t)) }
}

// ---------------------------------------------------------------- steam
// puffs: [{ pos:[x,y,z], n, rise, spread, size, color:[r,g,b], rate }]
export function makeSteam(sources, seed = 21) {
  const R = rng(seed)
  const origin = []
  const param = []
  const color = []
  for (const s of sources) {
    for (let i = 0; i < s.n; i++) {
      origin.push(s.pos[0] + (R() - 0.5) * (s.jitter ?? 0.6), s.pos[1], s.pos[2] + (R() - 0.5) * (s.jitter ?? 0.6))
      param.push(R(), s.size * (0.7 + R() * 0.6), s.rise * (0.8 + R() * 0.4), s.rate ?? 0.18)
      color.push(...(s.color || [0.5, 0.5, 0.6]), s.spread ?? 1)
    }
  }
  const base = new THREE.PlaneGeometry(1, 1)
  const g = new THREE.InstancedBufferGeometry()
  g.index = base.index
  g.setAttribute('position', base.attributes.position)
  g.setAttribute('uv', base.attributes.uv)
  g.setAttribute('aOrigin', new THREE.InstancedBufferAttribute(new Float32Array(origin), 3))
  g.setAttribute('aParam', new THREE.InstancedBufferAttribute(new Float32Array(param), 4))
  g.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(color), 4))
  g.instanceCount = origin.length / 3
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `attribute vec3 aOrigin; attribute vec4 aParam; attribute vec4 aColor; uniform float uTime;
      varying vec2 vUv; varying float vLife; varying vec3 vCol; varying float vSeed;
      void main(){
        float life = fract(uTime * aParam.w + aParam.x);
        vLife = life; vUv = uv; vCol = aColor.rgb; vSeed = aParam.x;
        vec3 p = aOrigin + vec3(sin(aParam.x * 40.0 + life * 3.0) * aColor.a * life * 1.6 + life * 1.2, aParam.z * life, cos(aParam.x * 23.0) * aColor.a * life);
        float s = aParam.y * (0.35 + life * 1.4);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        p += (right * position.x + up * position.y) * s;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `varying vec2 vUv; varying float vLife; varying vec3 vCol; varying float vSeed;
      ${NOISE}
      void main(){
        vec2 q = vUv - 0.5;
        float r = length(q) * 2.0;
        float n = fbm(vUv * 3.0 + vSeed * 13.0 + vLife * 1.5);
        float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.8);
        a *= smoothstep(0.0, 0.12, vLife) * (1.0 - vLife);
        gl_FragColor = vec4(vCol, a * 0.42);
      }`,
  })
  const mesh = new THREE.Mesh(g, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 6
  return { mesh, update: (t) => (mat.uniforms.uTime.value = t) }
}

// ---------------------------------------------------------------- wet streaks
// reflections of lights on wet ground: a quad lying on the ground at the foot
// of each light, stretched toward the camera (whichever shot). [{ pos, color, w, len }]
export function makeStreaks(list) {
  const base = new THREE.PlaneGeometry(1, 1)
  const g = new THREE.InstancedBufferGeometry()
  g.index = base.index
  g.setAttribute('position', base.attributes.position)
  g.setAttribute('uv', base.attributes.uv)
  const a = []
  const c = []
  const s = []
  for (const l of list) {
    a.push(...l.pos)
    c.push(...l.color)
    s.push(l.w, l.len)
  }
  g.setAttribute('aBase', new THREE.InstancedBufferAttribute(new Float32Array(a), 3))
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(c), 3))
  g.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(s), 2))
  g.instanceCount = list.length
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `attribute vec3 aBase; attribute vec3 aCol; attribute vec2 aSize; varying vec2 vUv; varying vec3 vCol; varying vec3 vW;
      void main(){
        vec2 toCam = cameraPosition.xz - aBase.xz;
        float dist = length(toCam);
        vec2 dir = toCam / max(dist, 0.001);
        vec2 side = vec2(-dir.y, dir.x);
        float len = min(aSize.y, dist * 0.8);
        vec2 xz = aBase.xz + side * position.x * aSize.x + dir * (position.y + 0.5) * len;
        vec3 p = vec3(xz.x, aBase.y, xz.y);
        vUv = uv; vCol = aCol; vW = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; varying vec3 vCol; varying vec3 vW;
      ${NOISE}
      void main(){
        float x = (vUv.x - 0.5) * 2.0;
        float across = exp(-x * x * 5.0);
        float along = smoothstep(0.0, 0.08, vUv.y) * pow(1.0 - vUv.y, 1.6);
        float wet = smoothstep(0.25, 0.75, fbm(vW.xz * 0.9 + vec2(0.0, uTime * 0.05)));
        float brk = 0.55 + 0.45 * sin(vUv.y * 60.0 + fbm(vW.xz * 2.0) * 6.0);
        gl_FragColor = vec4(vCol * across * along * mix(0.25, 1.0, wet) * brk, 1.0);
      }`,
  })
  const mesh = new THREE.Mesh(g, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  return { mesh, update: (t) => (mat.uniforms.uTime.value = t) }
}

// ---------------------------------------------------------------- searchlights
export function makeBeam({ length = 160, radius = 10, color = [0.7, 0.8, 1.0], k = 1 }) {
  const g = new THREE.CylinderGeometry(radius, 0.35, length, 32, 12, true)
  g.translate(0, length / 2, 0)
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uCol: { value: new THREE.Vector3(...color) }, uLen: { value: length }, uK: { value: k }, uTime: { value: 0 } },
    vertexShader: `varying float vAx; varying vec3 vN; varying vec3 vV; varying vec3 vW; uniform float uLen;
      void main(){ vAx = position.y / uLen; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uK; uniform float uTime; varying float vAx; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      ${NOISE}
      void main(){
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float a = pow(facing, 2.2) * pow(1.0 - vAx, 1.8) * smoothstep(0.0, 0.02, vAx);
        float dust = 0.7 + 0.3 * fbm(vW.xz * 0.05 + vW.y * 0.03 + uTime * 0.05);
        gl_FragColor = vec4(uCol * a * 0.32 * uK * dust, 1.0);
      }`,
  })
  const m = new THREE.Mesh(g, mat)
  m.frustumCulled = false
  m.renderOrder = 7
  return { mesh: m, mat }
}

// ---------------------------------------------------------------- the wet basin
export function makeWater({ size = [420, 420], center = [0, 0, 80], fog, seaX = 45, seaZ = 84 }) {
  const shader = {
    name: 'NoirWater',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
      uTime: { value: 0 },
      uFogColor: { value: fog.color },
      uFogDensity: { value: fog.density },
      uSea: { value: new THREE.Vector2(seaX, seaZ) },
    },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; varying float vDepth;
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec2 uSea;
      varying vec4 vUv; varying vec3 vW; varying float vDepth;
      ${NOISE}
      vec2 ripples(vec2 p, float t){
        vec2 g = floor(p); vec2 f = fract(p); vec2 acc = vec2(0.0);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
          vec2 o = vec2(float(i), float(j)); vec2 c = g + o;
          float h = hash12(c);
          vec2 ctr = o + vec2(hash12(c + 3.1), hash12(c + 7.7)) - f;
          float ph = fract(t * 0.8 + h);
          float r = length(ctr);
          float d = r - ph * 0.7;
          float amp = exp(-d * d * 400.0) * (1.0 - ph) * (1.0 - ph);
          acc += ctr / max(r, 0.001) * amp;
        }
        return acc;
      }
      void main(){
        float sea = max(step(uSea.x, vW.x), step(uSea.y, vW.z));
        vec2 n = vec2(fbm(vW.xz * 0.12 + vec2(uTime * 0.05, 0.0)), fbm(vW.xz * 0.12 + 7.3 - vec2(0.0, uTime * 0.04))) - 0.5;
        float swell = fbm(vec2(vW.x * 0.05, vW.z * 0.3) + uTime * 0.08) - 0.5;
        float puddle = smoothstep(0.42, 0.62, fbm(vW.xz * 0.07 + 3.0));
        vec2 rip = ripples(vW.xz * 0.8, uTime) + ripples(vW.xz * 1.7 + 5.0, uTime * 1.3) * 0.6;
        vec2 dist = mix(n * mix(0.05, 0.012, puddle) + rip * 0.03 * puddle + rip * 0.01, vec2(n.x * 0.06 + swell * 0.02, n.y * 0.14 + swell * 0.08) + rip * 0.012, sea);
        vec4 uv = vUv; uv.xy += dist * uv.w;
        float b = mix(mix(0.014, 0.004, puddle), 0.006, sea);
        vec3 refl = texture2DProj(tDiffuse, uv).rgb * 0.36;
        refl += texture2DProj(tDiffuse, uv + vec4( b * uv.w, 0.0, 0.0, 0.0)).rgb * 0.16;
        refl += texture2DProj(tDiffuse, uv + vec4(-b * uv.w, 0.0, 0.0, 0.0)).rgb * 0.16;
        refl += texture2DProj(tDiffuse, uv + vec4(0.0,  b * 2.0 * uv.w, 0.0, 0.0)).rgb * 0.16;
        refl += texture2DProj(tDiffuse, uv + vec4(0.0, -b * 2.0 * uv.w, 0.0, 0.0)).rgb * 0.16;
        vec3 V = normalize(cameraPosition - vW);
        float fres = 0.25 + 0.75 * pow(1.0 - max(V.y, 0.0), 3.0);
        float k = mix(mix(0.32, 0.85, puddle), 0.8, sea) * fres;
        float grit = fbm(vW.xz * 0.6);
        vec3 base = mix(vec3(0.010, 0.010, 0.014) * (0.6 + grit * 0.8), vec3(0.002, 0.004, 0.009), sea);
        // painted lane lines on the kernel streets, faded and wet
        float lane = (1.0 - sea) * smoothstep(0.08, 0.0, abs(fract(vW.x / 22.0) - 0.5) - 0.002) * step(0.5, fract(vW.z / 4.0)) * 0.0;
        vec3 col = base + refl * k + lane;
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }
  const geo = new THREE.PlaneGeometry(size[0], size[1])
  const water = new Reflector(geo, { shader, textureWidth: 1024, textureHeight: 576, clipBias: 0.002, multisample: 4 })
  water.rotation.x = -Math.PI / 2
  water.position.set(...center)
  return {
    mesh: water,
    update: (t) => (water.material.uniforms.uTime.value = t),
    resize: (w, h) => water.getRenderTarget().setSize(Math.round(w * 0.6), Math.round(h * 0.6)),
  }
}

// ---------------------------------------------------------------- post
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1280, 720) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 q = vUv - 0.5;
      // a whisper of lens fringe at the edges
      float ca = dot(q, q) * 0.006;
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + q * ca).r;
      c.g = texture2D(tDiffuse, vUv).g;
      c.b = texture2D(tDiffuse, vUv - q * ca).b;
      // shadows sink to blue-black, highlights keep their colour
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(c * vec3(0.82, 0.9, 1.15), c, smoothstep(0.02, 0.5, l));
      // vignette
      float v = smoothstep(0.95, 0.25, length(q * vec2(1.0, 0.82)));
      c *= mix(0.32, 1.0, v);
      // film grain (fixed per frame of t)
      float g = h(vUv * uRes + fract(uTime * 7.0) * 91.0) - 0.5;
      c += g * 0.018 * (0.4 + l);
      gl_FragColor = vec4(c, 1.0);
    }`,
}
const SanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      bool bad = !(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b) || c.r > 6.0e4 || c.g > 6.0e4 || c.b > 6.0e4;
      gl_FragColor = bad ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(clamp(c.rgb, 0.0, 40.0), 1.0); }`,
}
export function makePost(renderer, scene, { strength = 0.85, radius = 0.55, threshold = 0.9 } = {}) {
  let composer = null
  let bloom = null
  let grade = null
  const init = (camera) => {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2())
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 }))
    composer.setPixelRatio(1)
    composer.setSize(size.x, size.y)
    const rp = new RenderPass(scene, camera)
    composer.addPass(rp)
    composer.addPass(new ShaderPass(SanitizeShader))
    bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), strength, radius, threshold)
    composer.addPass(bloom)
    grade = new ShaderPass(GradeShader)
    grade.uniforms.uRes.value.set(size.x, size.y)
    composer.addPass(grade)
    composer.addPass(new OutputPass())
    composer._rp = rp
  }
  return {
    render(r, s, camera, t) {
      if (!composer) init(camera)
      composer._rp.camera = camera
      grade.uniforms.uTime.value = t
      composer.render()
    },
    resize(w, h) {
      if (!composer) return
      composer.setSize(w, h)
      grade.uniforms.uRes.value.set(w, h)
    },
  }
}

// ---------------------------------------------------------------- environment
// a small dark room with neon panels, for glossy reflections on chrome and wet stone
export function makeEnv(renderer) {
  const s = new THREE.Scene()
  s.background = new THREE.Color(0.006, 0.007, 0.014)
  const panel = (w, h, col, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(...look)
    s.add(m)
  }
  panel(6, 1.5, new THREE.Color(0.1, 0.5, 0.65), [-20, 6, -10], [0, 0, 0])
  panel(10, 2, new THREE.Color(1.6, 0.85, 0.3), [20, 4, 8], [0, 0, 0])
  panel(8, 4, new THREE.Color(0.5, 0.4, 1.4), [0, 12, 22], [0, 0, 0])
  panel(60, 60, new THREE.Color(0.05, 0.055, 0.1), [0, 30, 0], [0, 0, 0])
  panel(8, 8, new THREE.Color(1.2, 1.3, 1.6), [-30, 40, -40], [0, 0, 0])
  panel(80, 10, new THREE.Color(0.05, 0.03, 0.05), [0, -6, 0], [0, 10, 0])
  const pm = new THREE.PMREMGenerator(renderer)
  const rt = pm.fromScene(s, 0.02)
  pm.dispose()
  return rt.texture
}
