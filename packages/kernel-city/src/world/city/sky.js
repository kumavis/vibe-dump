// Weather and time of day for the clockwork city (design/CLOCKWORK.md §5):
// the sky dome (gradient, low glow, cloud, stars, the moon), fog, the key
// light (the moon by night, a low sun when it breaks, the sun by day) with a
// shadow frustum over the Heights, the hemisphere fill, a rim light that edges
// the skyline, the rain, and the shared uniforms every city material reads
// (windows, gas lamps, wet streets, steam). The Undercliff ignores the key,
// fill and rim: its fixed gaslit hour lives in kit.js (uKSky, uKMoon, uKLamp).
//
// A look is a plain table of numbers and colours; the pilot's scenes map onto
// looks in SCENE_LOOK. Every look is a pure function of the scene: nothing
// here reads the clock.
import * as THREE from 'three'
import { P, U, col } from './kit.js'

// Colours are sRGB hex. dir: the direction the light comes FROM (x east, y up,
// z south). glowDir: [x, z] of the low glow on the horizon. exposure feeds the
// grade (post.js, via scene.userData.grade).
const NIGHT_KEY = [-0.55, 0.6, 0.58]
export const LOOKS = {
  // a clear moonlit night after rain: the default. The moon keys from the
  // south-west and rims every roofline from behind the Heights; the low sky
  // over the Heights carries a cold glow so the skyline, the wall's coping and
  // the masts stand in silhouette (the judges' "out of the murk")
  night: {
    top: '#040a1c', mid: '#13224c', hor: '#3c4a78', glow: '#5a5e94', glowK: 0.6, glowDir: [0.25, -1], stars: 0.7, moon: 1, cloud: 0.32, cloudCol: '#4c5a84',
    fog: '#1a2446', fogK: 1.1,
    key: '#a6baf2', keyI: 2.15, dir: NIGHT_KEY, sky: '#5066a2', ground: '#24190f', hemiI: 1.0, rim: '#a0b6f4', rimI: 1.9, rimDir: [0.35, 0.55, -0.75],
    night: 1, hLamp: 1, lampI: 1.1, rain: 0, rainCol: '#9fb3d9', wet: 0.45, puddle: 0.6, steam: 0.45, sea: '#0f1c2c', warm: '#FFC27A', sil: 0, exposure: 1.3,
  },
  // night in the rain (the Neon Deco Noir hybrid): falling rain, soaked setts
  // with puddles that mirror the gas, steam off the gratings, the moon behind
  // the cloud but still rimming the roofs
  rain: {
    top: '#03070f', mid: '#0d1838', hor: '#2e375c', glow: '#4a466e', glowK: 0.4, glowDir: [0.25, -1], stars: 0.2, moon: 0.6, cloud: 0.7, cloudCol: '#3c4768',
    fog: '#151d38', fogK: 0.85,
    key: '#9ab0ea', keyI: 1.85, dir: NIGHT_KEY, sky: '#4a5c96', ground: '#21170f', hemiI: 0.95, rim: '#90a6e6', rimI: 1.5, rimDir: [0.35, 0.55, -0.75],
    night: 1, hLamp: 1, lampI: 1.1, rain: 1, rainCol: '#9fb3d9', wet: 1, puddle: 1, steam: 0.9, sea: '#0b1622', warm: '#FFC27A', sil: 0, exposure: 1.28,
  },
  // 09:20-09:35: a dark "London particular" morning in the rain, the lamps still lit
  morning: {
    top: '#0b1326', mid: '#18243f', hor: '#3c4258', glow: '#6a5a62', glowK: 0.15, glowDir: [0.6, 0.7], stars: 0, moon: 0, cloud: 1, cloudCol: '#4a5470',
    fog: '#1e2539', fogK: 0.8,
    key: '#aab6d0', keyI: 0.75, dir: [0.15, 1.0, 0.35], sky: '#56688f', ground: '#2a2018', hemiI: 0.95, rim: '#8090b8', rimI: 0.35, rimDir: [0.35, 0.55, -0.75],
    night: 1, hLamp: 1, lampI: 1.05, rain: 0.8, rainCol: '#a8b6d0', wet: 1, puddle: 0.9, steam: 0.6, sea: '#0c1820', warm: '#FFC27A', sil: 0.1, exposure: 1.2,
  },
  // 09:50: the rain has stopped; wet streets, steam off the gratings, thick air
  wet: {
    top: '#0d1529', mid: '#1b2843', hor: '#40465c', glow: '#6a5a62', glowK: 0.15, glowDir: [0.6, 0.7], stars: 0, moon: 0, cloud: 0.95, cloudCol: '#4d5773',
    fog: '#242b3e', fogK: 0.65,
    key: '#b0bcd4', keyI: 0.85, dir: [0.2, 1.0, 0.4], sky: '#5a6c93', ground: '#2a2018', hemiI: 1.0, rim: '#8090b8', rimI: 0.35, rimDir: [0.35, 0.55, -0.75],
    night: 1, hLamp: 1, lampI: 1.0, rain: 0, rainCol: '#a8b6d0', wet: 0.85, puddle: 0.8, steam: 1, sea: '#0c1820', warm: '#FFC27A', sil: 0.15, exposure: 1.2,
  },
  // 10:10: the overcast lifting into a blue hour; lamps still on
  blue: {
    top: '#14223f', mid: '#2a3c62', hor: '#5a6582', glow: '#8a7a8a', glowK: 0.25, glowDir: [0.7, 0.5], stars: 0, moon: 0, cloud: 0.8, cloudCol: '#5a6888',
    fog: '#2c3550', fogK: 0.85,
    key: '#c0cae0', keyI: 1.0, dir: [0.3, 0.85, 0.5], sky: '#6878a0', ground: '#2c2219', hemiI: 1.1, rim: '#8a9ad0', rimI: 0.4, rimDir: [-0.5, 0.5, -0.7],
    night: 0.85, hLamp: 1, lampI: 0.95, rain: 0, rainCol: '#a8b6d0', wet: 0.5, puddle: 0.5, steam: 0.5, sea: '#0e1c26', warm: '#FFC27A', sil: 0.25, exposure: 1.2,
  },
  // 10:30-10:35: the sun breaking low in the south-east under the cloud
  dawn: {
    top: '#1a2a4c', mid: '#3a4a78', hor: '#a0788a', glow: '#ff9a60', glowK: 0.9, glowDir: [0.75, 0.45], stars: 0, moon: 0, cloud: 0.6, cloudCol: '#6a6a88',
    fog: '#3a3e58', fogK: 1.0,
    key: '#ffc890', keyI: 1.5, dir: [0.75, 0.35, 0.45], sky: '#7080a8', ground: '#2c2219', hemiI: 1.05, rim: '#8a9ad0', rimI: 0.5, rimDir: [-0.5, 0.5, -0.7],
    night: 0.6, hLamp: 0.8, lampI: 0.85, rain: 0, rainCol: '#a8b6d0', wet: 0.3, puddle: 0.35, steam: 0.2, sea: '#14202e', warm: '#FFC27A', sil: 0.35, exposure: 1.15,
  },
  // 18:40, the tag: the take's blue dusk, the last of the sunset behind the
  // Heights, rain coming back
  dusk: {
    top: '#0b1a3b', mid: '#304270', hor: '#706482', glow: '#ff6b29', glowK: 0.9, glowDir: [0.25, -1], stars: 0.35, moon: 0.8, cloud: 0.35, cloudCol: '#4a4a6a',
    fog: '#121a30', fogK: 1.0,
    key: '#9ab0ea', keyI: 1.5, dir: NIGHT_KEY, sky: '#5a70b0', ground: '#2a1a10', hemiI: 0.85, rim: '#ff9a60', rimI: 0.7, rimDir: [0.15, 0.42, -1],
    night: 1, hLamp: 1, lampI: 1.1, rain: 0.8, rainCol: '#b0b8d8', wet: 1, puddle: 0.9, steam: 0.5, sea: '#0a141c', warm: '#FFC27A', sil: 0, exposure: 1.15,
  },
  // ---- for future episodes (not used by the pilot) ----
  // full day: the gas is out, a high sun, a few fair-weather clouds
  day: {
    top: '#3d6fb5', mid: '#7fa6d6', hor: '#c9d6e0', glow: '#fff1d0', glowK: 0.3, glowDir: [0.4, 0.5], stars: 0, moon: 0, cloud: 0.35, cloudCol: '#f4f2ee',
    fog: '#b8c4d0', fogK: 1.4,
    key: '#fff1dc', keyI: 2.6, dir: [0.4, 0.9, 0.5], sky: '#bcd0f0', ground: '#6b5a48', hemiI: 1.3, rim: '#ffffff', rimI: 0, rimDir: [-0.5, 0.5, -0.7],
    night: 0, hLamp: 0, lampI: 1.2, rain: 0, rainCol: '#a8b6d0', wet: 0, puddle: 0, steam: 0, sea: '#29465a', warm: '#FFC27A', sil: 0.75, exposure: 1.0,
  },
  // a grey London day: a flat pearl sky, soft light from everywhere, damp
  // setts with standing water, a little gas still burning in the dark corners
  overcast: {
    top: '#7a8494', mid: '#949cab', hor: '#b4b8bf', glow: '#d8d2c8', glowK: 0.25, glowDir: [0.4, 0.5], stars: 0, moon: 0, cloud: 1, cloudCol: '#a2a9b4',
    fog: '#a0a7b2', fogK: 0.9,
    key: '#eef0f4', keyI: 1.35, dir: [0.25, 1.0, 0.35], sky: '#c8d0dc', ground: '#5e554a', hemiI: 1.9, rim: '#ffffff', rimI: 0.15, rimDir: [-0.5, 0.5, -0.7],
    night: 0.12, hLamp: 0.2, lampI: 1.0, rain: 0, rainCol: '#a8b6d0', wet: 0.45, puddle: 0.6, steam: 0.25, sea: '#2a3842', warm: '#FFC27A', sil: 0.7, exposure: 1.05,
  },
}
// names the film and the set lab accept on the URL (?look=NAME) besides the table's
export const LOOK_ALIASES = { grey: 'overcast', gray: 'overcast', clear: 'night', storm: 'rain' }

// The pilot's looks: a scene maps to a look name, or to a list of
// [fromBeat, look, overrides?] so the weather can turn inside a scene (beat -1
// is the scene's lead-in). A change at a beat blends over BLEND seconds from
// that beat's start, so a rain that sets in is a pure function of t.
//
// Cold open: the establishing beats (the harbour, the wall, the lifts, the
// drum) play under the clear moon with a thin drizzle so the wides read; the
// rain sets in as the story reaches Daemon Row at midnight (b5, the script's
// "Daemon Row in rain") and holds through the nameless house.
export const SCENE_LOOK = {
  cold_open: [[-1, 'night', { rain: 0.3, wet: 0.7 }], [5, 'rain']],
  failed_save: 'morning',
  books: 'morning',
  janitor: 'wet',
  not_its_name: 'wet',
  newsstand: 'blue',
  hangup: 'dawn',
  house_down: 'dawn',
  tag: 'dusk',
}
const BLEND = 2.5
export function lookName(name) {
  if (!name) return null
  const n = String(name).toLowerCase()
  return LOOKS[n] ? n : LOOK_ALIASES[n] || null
}
export function lookFor(scene) {
  if (!scene) return 'night'
  const e = SCENE_LOOK[scene.id]
  if (typeof e === 'string') return e
  if (Array.isArray(e)) return e[0][1]
  const s = (scene.light || '').toLowerCase()
  if (/night/.test(s)) return 'night'
  if (/dusk|evening/.test(s)) return 'dusk'
  if (/rain/.test(s)) return 'morning'
  if (/sun|bright|noon/.test(s)) return 'dawn'
  if (/grey|gray|overcast/.test(s)) return 'wet'
  return 'blue'
}
// mix two looks (colours in linear-ish sRGB hex space, numbers and arrays linearly)
const _ca = new THREE.Color()
const _cb = new THREE.Color()
export function mixLook(A, B, u) {
  if (u <= 0) return A
  if (u >= 1) return B
  const o = {}
  for (const k of Object.keys(B)) {
    const a = A[k] ?? B[k]
    const b = B[k]
    if (typeof b === 'number') o[k] = a + (b - a) * u
    else if (Array.isArray(b)) o[k] = b.map((v, i) => a[i] + (v - a[i]) * u)
    else if (typeof b === 'string' || b?.isColor) o[k] = '#' + _ca.set(a).lerp(_cb.set(b), u).getHexString()
    else o[k] = b
  }
  return o
}
// the look for a frame: { name, L } (state.look, if it is on the state before
// city.update, wins over the table; film.js runs the director after the city)
export function lookAt(state) {
  const sc = state?.scene
  const forced = lookName(state?.look)
  if (forced) return { name: forced, L: LOOKS[forced] }
  const e = sc && SCENE_LOOK[sc.id]
  if (!Array.isArray(e)) {
    const name = lookFor(sc)
    return { name, L: LOOKS[name] }
  }
  const bi = state.beatIndex ?? -1
  let k = 0
  for (let i = 0; i < e.length; i++) if (e[i][0] <= bi) k = i
  const at = (i) => ({ ...LOOKS[e[i][1]], ...(e[i][2] || {}) })
  const L = at(k)
  const b = e[k][0]
  if (k > 0 && b >= 0 && sc.beats?.[b]) {
    const u = (state.t - sc.beats[b].t0) / BLEND
    if (u < 1) {
      const s = Math.max(0, u)
      return { name: e[k][1], L: mixLook(at(k - 1), L, s * s * (3 - 2 * s)) }
    }
  }
  return { name: e[k][1], L }
}

// ---------------------------------------------------------------- the dome
function skyDome() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uHor: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGlowDir: { value: new THREE.Vector2(0.25, -1).normalize() },
    uGlowK: { value: 0 },
    uStars: { value: 0 },
    uMoon: { value: 0 },
    uMoonDir: { value: new THREE.Vector3(...NIGHT_KEY).normalize() },
    uCloud: { value: 0 },
    uCloudCol: { value: new THREE.Color() },
    uTime: U.uTime,
  }
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vD;
      void main() {
        vD = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD;
      uniform vec3 uTop, uMid, uHor, uGlow, uCloudCol, uMoonDir;
      uniform vec2 uGlowDir;
      uniform float uGlowK, uStars, uMoon, uCloud, uTime;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) { float a = 0.0, w = 0.5; for (int i = 0; i < 4; i++) { a += w * n2(p); p *= 2.03; w *= 0.5; } return a; }
      void main() {
        vec3 d = normalize(vD);
        float y = d.y;
        vec2 hz = normalize(d.xz + 1e-5);
        float az = max(0.0, dot(hz, normalize(uGlowDir)));
        vec3 col = mix(uMid, uTop, smoothstep(0.02, 0.55, y));
        float lowb = exp(-max(y, 0.0) * 9.0);
        col = mix(col, uHor, lowb * 0.85);
        col += uGlow * pow(az, 5.0) * exp(-max(y, 0.0) * 11.0) * uGlowK;
        col += uGlow * 0.35 * pow(az, 2.0) * exp(-max(y, 0.0) * 4.0) * 0.25 * uGlowK;
        // stars, above the murk
        // (fine cells: a star is a point, not a square, at 720p and up)
        vec2 g = floor(vec2(atan(d.z, d.x) * 640.0, y * 900.0));
        float s = step(0.99972, h(g)) * smoothstep(0.2, 0.6, y) * (0.6 + 0.8 * h(g + 3.7));
        // the moon: a cream disc with a soft halo (HDR: it blooms)
        float md = dot(d, normalize(uMoonDir));
        float disc = smoothstep(0.99955, 0.99975, md);
        float halo = exp((md - 1.0) * 90.0) * 0.35 + exp((md - 1.0) * 12.0) * 0.06;
        // cloud: a drifting deck seen from below (slow, a pure function of t)
        vec2 cp = d.xz / (max(y, 0.0) + 0.12) * 1.4 + vec2(uTime * 0.004, uTime * 0.0015);
        float cl = smoothstep(0.42, 0.78, fbm(cp)) * smoothstep(0.0, 0.12, y) * uCloud;
        vec3 cloud = uCloudCol * (0.75 + 0.5 * fbm(cp * 2.1 + 3.0)) + uGlow * pow(az, 3.0) * 0.4 * uGlowK + vec3(0.6, 0.65, 0.8) * halo * 2.0 * uMoon;
        col += vec3(0.9, 0.9, 1.0) * s * uStars * (1.0 - cl);
        col += (vec3(2.6, 2.5, 2.2) * disc + vec3(0.55, 0.62, 0.85) * halo) * uMoon * (1.0 - cl * 0.85);
        col = mix(col, cloud, cl * 0.85);
        if (y < 0.0) col = mix(uHor * 0.5, uHor * 0.15, smoothstep(0.0, -0.2, y));
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
  m.toneMapped = true
  const s = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), m)
  s.name = 'sky'
  s.frustumCulled = false
  s.renderOrder = -10
  s.onBeforeRender = (r, sc, cam) => {
    s.position.copy(cam.position)
    s.updateMatrixWorld()
  }
  return { mesh: s, uniforms }
}

export function buildSky(scene, root) {
  const key = new THREE.DirectionalLight('#ffffff', 1)
  key.name = 'key'
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.06
  const sc = key.shadow.camera
  sc.near = 1
  sc.far = 1200
  root.add(key)
  root.add(key.target)
  const rim = new THREE.DirectionalLight('#ffffff', 0)
  rim.name = 'rim'
  root.add(rim)
  root.add(rim.target)
  const hemi = new THREE.HemisphereLight('#ffffff', '#666666', 1)
  root.add(hemi)
  scene.fog = new THREE.Fog(P.paperNight, 120, 420)
  scene.background = null
  const dome = skyDome()
  root.add(dome.mesh)

  // ---- rain: ~2000 short streaks in a box that follows the camera, on twos
  const N = 2000
  const pos = new Float32Array(N * 2 * 3)
  const seed = new Float32Array(N * 2 * 3)
  const end = new Float32Array(N * 2)
  for (let i = 0; i < N; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453
    const b = Math.sin(i * 78.233) * 43758.5453
    const c = Math.sin(i * 37.719) * 43758.5453
    for (let e = 0; e < 2; e++) {
      seed.set([a - Math.floor(a), b - Math.floor(b), c - Math.floor(c)], (i * 2 + e) * 3)
      end[i * 2 + e] = e
    }
  }
  const rg = new THREE.BufferGeometry()
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  rg.setAttribute('seed', new THREE.BufferAttribute(seed, 3))
  rg.setAttribute('endp', new THREE.BufferAttribute(end, 1))
  const rainMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uAmt: { value: 0 } }]),
    // dry boxes (the hero interiors): no rain falls inside them (sky.setDry)
    defines: { DRY_N: 4 },
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute vec3 seed; attribute float endp;
      uniform float uTime; uniform vec3 uCam; uniform float uAmt;
      uniform vec3 uDryLo[DRY_N]; uniform vec3 uDryHi[DRY_N];
      varying float vKeep; varying float vEnd;
      void main() {
        float t = floor(uTime * 24.0) / 24.0;
        vec3 box = vec3(70.0, 46.0, 70.0);
        vec3 p = seed * box;
        p.y -= t * 26.0;
        p.x += t * 3.0;
        vec3 c = uCam - box * 0.5;
        p = mod(p - c, box) + c;
        float dry = 0.0;
        for (int i = 0; i < DRY_N; i++) {
          vec3 a = step(uDryLo[i], p) * step(p, uDryHi[i]);
          dry = max(dry, a.x * a.y * a.z);
        }
        p += endp * vec3(0.1, -1.2, 0.0);
        vKeep = step(seed.z * 0.97 + seed.x * 0.03, uAmt) * (1.0 - dry);
        vEnd = endp;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform vec3 uRainCol;
      varying float vKeep; varying float vEnd;
      void main() {
        if (vKeep < 0.5) discard;
        gl_FragColor = vec4(uRainCol, 0.45 * (1.0 - vEnd * 0.7));
        #include <fog_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    fog: true,
  })
  rainMat.uniforms.uDryLo = { value: Array.from({ length: 4 }, () => new THREE.Vector3(1e6, 1e6, 1e6)) }
  rainMat.uniforms.uDryHi = { value: Array.from({ length: 4 }, () => new THREE.Vector3(-1e6, -1e6, -1e6)) }
  rainMat.uniforms.uTime = U.uTime
  rainMat.uniforms.uCam = U.uCam
  rainMat.uniforms.uRainCol = U.uRainCol
  const rain = new THREE.LineSegments(rg, rainMat)
  rain.frustumCulled = false
  rain.name = 'rain'
  rain.onBeforeRender = (r, s, cam) => U.uCam.value.copy(cam.position)
  root.add(rain)

  const focus = { center: new THREE.Vector3(0, 40, -140), r: 245 }
  const v3 = (a) => new THREE.Vector3(...a).normalize()
  const sky = {
    key,
    hemi,
    rim,
    rain,
    dome,
    look: null,
    // boxes [[lo, hi], ...] (world space, up to 4) the rain skips: the hero
    // interiors, so a close-up inside Dee's office has no rain in the room.
    // A streak's tail hangs 1.2 below its head, so hi.y should clear the roof by that
    setDry(boxes) {
      boxes.slice(0, 4).forEach(([lo, hi], i) => {
        rainMat.uniforms.uDryLo.value[i].copy(lo)
        rainMat.uniforms.uDryHi.value[i].copy(hi)
      })
    },
    override: null, // a LOOKS name that replaces the scene's (city.setLook; set it through lookName)
    focus(center, r) {
      focus.center.copy(center)
      focus.r = r
      sky.applyShadow()
    },
    applyShadow() {
      const v = v3(sky.look ? sky.look.dir : NIGHT_KEY)
      key.target.position.copy(focus.center)
      key.position.copy(focus.center).addScaledVector(v, 500)
      sc.left = -focus.r
      sc.right = focus.r
      sc.top = focus.r
      sc.bottom = -focus.r
      sc.updateProjectionMatrix()
      key.target.updateMatrixWorld()
    },
    update(state, seaM, M) {
      const { name, L } = sky.override ? { name: sky.override, L: LOOKS[sky.override] } : lookAt(state)
      sky.look = L
      sky.lookName = name
      // dome
      const u = dome.uniforms
      u.uTop.value.set(L.top)
      u.uMid.value.set(L.mid)
      u.uHor.value.set(L.hor)
      u.uGlow.value.set(L.glow)
      u.uGlowDir.value.set(...L.glowDir).normalize()
      u.uGlowK.value = L.glowK
      u.uStars.value = L.stars
      u.uMoon.value = L.moon
      u.uMoonDir.value.copy(v3(L.dir))
      u.uCloud.value = L.cloud
      u.uCloudCol.value.set(L.cloudCol)
      scene.fog.color.set(L.fog)
      sky.fogK = L.fogK
      // lights
      key.color.set(L.key)
      key.intensity = L.keyI
      rim.color.set(L.rim)
      rim.intensity = L.rimI
      rim.position.copy(v3(L.rimDir)).multiplyScalar(400)
      rim.target.position.set(0, 0, 0)
      rim.target.updateMatrixWorld()
      hemi.color.set(L.sky)
      hemi.groundColor.set(L.ground)
      hemi.intensity = L.hemiI
      // shared uniforms
      U.uNight.value = L.night
      U.uHLamp.value = L.hLamp
      U.uLampI.value = L.lampI
      U.uWet.value = L.wet
      U.uPuddle.value = L.puddle ?? L.wet
      U.uRain.value = L.rain
      U.uSteam.value = L.steam
      U.uSilK.value = L.sil ?? 0
      U.uSilFog.value.set(L.hor).lerp(_ca.set(L.fog), 0.5)
      U.uRainCol.value.set(L.rainCol)
      U.uWarm.value.set(L.warm)
      rainMat.uniforms.uAmt.value = L.rain
      rain.visible = L.rain > 0
      if (seaM) {
        seaM.userData.uSea.value.set(L.sea)
        seaM.userData.tick?.(state.t)
      }
      if (M?.glowH) M.glowH.uniforms.uOn.value = L.hLamp
      // the grade (post.js reads scene.userData.grade)
      scene.userData.grade = { exposure: L.exposure, look: name }
      focus.center.set(0, 40, -140)
      focus.r = 245
      sky.applyShadow()
      return L
    },
  }
  return sky
}
export { col }
