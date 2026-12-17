// The clockwork city's kit (design/CLOCKWORK.md): the palette, the materials
// (brick, stone, flags, cobble, slate, oak, paint, iron, brass, copper, glass,
// gaslight, signal-red enamel, the retaining-wall masonry, windows), the gas
// lamp map, a geometry Builder that merges everything static into one mesh per
// material, and two sign atlases: the old label atlas (B.atlas, Atlas.label)
// and the enamel-plate atlas (B.plate / B.sign, packed once at the end of the
// build into as many 4096² pages as the signage needs).
//
// Lighting rule (CLOCKWORK.md §4): every material comes in two variants. The
// plain one ("brick") is lit by the sky: the moon or sun key, the hemisphere
// fill, the rim, and the gas lamp map scaled by uHLamp (the lamps go out by
// day). The kernel one ("brickK") never sees the sky's lights: it takes a
// fixed night (uKSky/uKGround fill, a fixed moon rim uKMoon) plus the lamp map
// at uKLamp, always lit, so the Undercliff keeps its one gaslit hour whatever
// the time above. Point lights (the few real practicals) light both.
//
// Compatibility: the paper-era names still work. P keeps every key (retuned
// to the clockwork palette); 'heights'/'kernel' are painted surfaces; 'cut' is
// the retaining-wall masonry; 'win'/'winK' gaslit sash windows; glowH/glowK
// the lamp halo billboards; toonMat() returns a lit surface material.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json'
import { TEX, FONTS, enamel, paper as paperSlip, fit, planeUV, box as tileBox, cyl, hash as thash, M as mtx } from './tex.js'

export * from './tex.js'

// ---------------------------------------------------------------- palette
// P: the paper-era keys, retuned so modules not yet rebuilt land in the
// clockwork palette. Meanings: paper = cream enamel / stucco; navy = enamel
// navy (doors, text, poles); pink = SIGNAL RED (deleted, wrong, privileged);
// teal = the kernel's iron green; mustard = brass (Builder reroutes it to the
// brass material); navyLight = slate blue-grey; strata1/2 = stone and setts.
export const P = {
  paper: '#DCD0B6',
  paperNight: '#0B1226',
  navy: '#1B2A4A',
  pink: '#B3161C',
  teal: '#2F5D4F',
  mustard: '#C8963E',
  tealDeep: '#1D3A32',
  navyLight: '#4B5470',
  pinkPale: '#D8B9A0',
  bedrock: '#26252B',
  seaNight: '#0A141C',
  strata1: '#A79E8C',
  strata2: '#7D766B',
}
// C: the clockwork palette proper (the take's C, plus the light colours).
// Colours given as THREE.Color with components > 1 are HDR: they bloom.
export const C = {
  iron: '#1B1D20',
  ironGreen: '#1F3A30',
  brass: '#E0AA52',
  copper: '#D08250',
  cream: '#EFE3C2',
  gold: '#E6C27A',
  stoneTrim: '#D8D0BC',
  stoneDark: '#B8B0A0',
  oakDoor: '#5A2A20',
  greenDoor: '#3A4A3A',
  enamelCream: '#ECE2C6',
  enamelGreen: '#163A2E',
  enamelNavy: '#1B2A4A',
  redEnamel: '#B3161C',
  redText: '#C8191E',
  navyText: '#1B2A4A',
  gas: new THREE.Color(4.2, 2.6, 1.1), // a gas mantle: blooms
  gasSmall: new THREE.Color(2.4, 1.5, 0.65),
  gasLight: '#FFA850', // practical light colour
  windowLit: new THREE.Color(1.6, 1.25, 0.95),
  windowDim: new THREE.Color(0.7, 0.5, 0.35),
  windowDark: new THREE.Color(0.07, 0.09, 0.14),
  deskGreen: new THREE.Color(0.75, 1.25, 0.7), // green-shaded desk lamp
  redGlow: new THREE.Color(4.0, 0.3, 0.15),
  redLight: '#FF2A1A',
}
export const col = (c) => (c instanceof THREE.Color ? c : new THREE.Color(c))
// a darker shade of a colour (the fold band): multiply
export const shade = (c, k) => {
  const x = col(c).clone()
  x.r *= k
  x.g *= k
  x.b *= k
  return x
}
export const mix = (a, b, t) => col(a).clone().lerp(col(b), t)

// Canvas font stacks. FONT: the paper-era names (still used by signs, ring,
// plaques); FONTS (from tex.js): copper, didot, slab, type, mono, gill.
export const FONT = {
  stencil: FONTS.copper,
  mono: '"Courier New", Courier, "Nimbus Mono L", monospace',
  serif: FONTS.slab,
}

// ---------------------------------------------------------------- shared uniforms
// One set, shared by reference by every city material; sky.update() writes them.
export const U = {
  uTime: { value: 0 },
  uNight: { value: 1 }, // 0 day .. 1 night (Heights windows light up)
  uLampMap: { value: null },
  uHLamp: { value: 1 }, // Heights gas lamps (0 by day)
  uKLamp: { value: 1 }, // kernel lamps (always)
  uLampI: { value: 1.6 }, // gain of the lamp map (HDR pools)
  uKSky: { value: new THREE.Color('#47588a') }, // kernel fill from above
  uKGround: { value: new THREE.Color('#241d16') }, // ... and from below
  uKMoon: { value: new THREE.Color('#a4b6e8') }, // kernel's fixed moon rim
  uKMoonDir: { value: new THREE.Vector3(-0.55, 0.6, 0.58).normalize() },
  uKSelf: { value: 0.03 }, // kernel surfaces keep a little of their own colour
  uWet: { value: 0 }, // 0 dry .. 1 rain-soaked streets
  uPuddle: { value: 0 }, // standing water in the setts: mirror-flat patches that reflect the gas
  uRain: { value: 0 }, // falling rain (rings the puddles)
  uSilK: { value: 0 }, // how far the unlit skyline silhouettes fade into the haze (0 night .. ~0.7 day)
  uSilFog: { value: new THREE.Color('#3c4a78') }, // ... toward this colour
  uSteam: { value: 0 }, // street steam (puffs of kind 'steam')
  uRed: { value: 1 }, // signal-red pulse 0.5..1 (city.update)
  uAlarm: { value: 0 }, // the alarm cue 0..1 (city.alarm): lights the red beacons
  uTone: { value: new THREE.Color(1, 1, 1) }, // tint of the masonry above y=15 (the sky's)
  uKTone: { value: new THREE.Color(1, 1, 1) }, // ... below
  uPx: { value: 0.0011 }, // outline width (unused while OUTLINES is off)
  uWarm: { value: new THREE.Color('#FFC27A') }, // lit window tint
  uRainCol: { value: new THREE.Color('#9FB3D9') },
  uCam: { value: new THREE.Vector3() },
}

// City outlines (the paper era's ink hulls). Off in the clockwork city: the
// cast keeps its own outlines, the set reads by light and texture.
export const OUTLINES = false

// The lamp map covers the whole city in plan.
export const LAMP = { x0: -216, z0: -222, w: 432, d: 348 }
export const LAMP_GLSL = /* glsl */ `
uniform sampler2D uLampMap;
uniform float uHLamp, uKLamp, uLampI, uWet;
uniform vec3 uKSky, uKGround, uKMoon, uKMoonDir;
varying vec3 vCW;
varying vec3 vWN;
float cityGround(float z) {
  return z < -64.0 ? 40.0 : z < 18.0 ? 15.0 : z < 90.0 ? 6.0 : 1.0;
}
vec2 lampUV(vec2 xz) {
  return vec2((xz.x - (${LAMP.x0.toFixed(1)})) / ${LAMP.w.toFixed(1)}, 1.0 - (xz.y - (${LAMP.z0.toFixed(1)})) / ${LAMP.d.toFixed(1)});
}
vec3 lampAt(vec3 wp) {
  vec3 l = texture2D(uLampMap, lampUV(wp.xz)).rgb;
  float h = wp.y - cityGround(wp.z);
  // the great wall's face (and its piers) takes the pools at its foot as a
  // wash that climbs most of the way to the coping, not the 11 m of open ground
  float face = step(-64.05, wp.z) * step(wp.z, -62.4) * step(wp.y, 40.0);
  return l * clamp(1.15 - h / mix(11.0, 24.0, face), 0.0, 1.0) * mix(1.0, 0.8, face) * uLampI;
}
float cityH21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cityNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(cityH21(i), cityH21(i + vec2(1, 0)), u.x), mix(cityH21(i + vec2(0, 1)), cityH21(i + vec2(1, 1)), u.x), u.y);
}
// standing water in the setts (surfMat wet and the reflection streaks share it)
float cityPuddle(vec2 xz) {
  float n = cityNoise(xz * 0.43 + 7.3) * 0.6 + cityNoise(xz * 1.6 - 3.1) * 0.4;
  return smoothstep(0.64, 0.69, n);
}
// face-planar UV in metres: level courses on any wall, whatever its heading
vec2 planarUV(vec3 p, vec3 n) {
  if (abs(n.y) > 0.7) return vec2(p.x, -p.z);
  vec3 T = normalize(vec3(n.z, 0.0, -n.x));
  vec3 B = normalize(cross(n, T));
  return vec2(dot(p, T), dot(p, B));
}
`
const CW_VERT = /* glsl */ `
  vec4 cwp = vec4(transformed, 1.0);
  vec3 cwn = objectNormal;
  #ifdef USE_INSTANCING
    cwp = instanceMatrix * cwp;
    cwn = mat3(instanceMatrix) * cwn;
  #endif
  vCW = (modelMatrix * cwp).xyz;
  vWN = normalize(mat3(modelMatrix) * cwn);
`

// Lights: the sky's (plain) or the kernel's fixed night (kernel).
function patchLights(sh, kernel, lampUniform = null) {
  if (kernel) {
    const chunk = THREE.ShaderChunk.lights_fragment_begin
      .replace(/NUM_DIR_LIGHTS > 0/g, 'NUM_DIR_LIGHTS < 0')
      .replace(/NUM_HEMI_LIGHTS > 0/g, 'NUM_HEMI_LIGHTS < 0')
      .replace(
        'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );',
        `vec3 kn = inverseTransformDirection(geometryNormal, viewMatrix);
         vec3 irradiance = (mix(uKGround, uKSky, 0.5 + 0.5 * kn.y) + uKMoon * max(dot(kn, uKMoonDir), 0.0) + lampAt(vCW) * uKLamp) * PI;`,
      )
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', chunk)
  } else {
    const k = lampUniform || 'uHLamp'
    const chunk = THREE.ShaderChunk.lights_fragment_begin.replace(
      'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );',
      `vec3 irradiance = getAmbientLightIrradiance( ambientLightColor ) + lampAt(vCW) * ${k} * PI;`,
    )
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', chunk)
  }
}

function patchCommon(sh, kernel) {
  Object.assign(sh.uniforms, {
    uLampMap: U.uLampMap, uHLamp: U.uHLamp, uKLamp: U.uKLamp, uLampI: U.uLampI, uWet: U.uWet,
    uKSky: U.uKSky, uKGround: U.uKGround, uKMoon: U.uKMoon, uKMoonDir: U.uKMoonDir, uKSelf: U.uKSelf,
  })
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCW;\nvarying vec3 vWN;')
    .replace('#include <project_vertex>', `#include <project_vertex>\n${CW_VERT}`)
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${LAMP_GLSL}\nuniform float uKSelf;`)
  patchLights(sh, kernel)
  if (kernel) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uKSelf;')
}

// Patch any MeshToon/Lambert/Standard material so it is lit like the kernel
// (exported for the cast: Pip and the operators live down there).
export function kernelLit(material) {
  const m = material.clone()
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r)
    patchCommon(sh, true)
  }
  const key = m.customProgramCacheKey?.() || ''
  m.customProgramCacheKey = () => `kernelLit|${key}`
  return m
}

// ---------------------------------------------------------------- surfaces
// The lit surface material. o:
//   kernel     lit by the kernel's fixed night instead of the sky
//   tex        a TEX name ('brick', 'stone', ...) mapped face-planar in world
//              metres (no UVs needed), tile = metres per repeat
//   map        an ordinary UV-mapped texture (signs, labels); uvRect: per-vertex
//              atlas rect (attribute vec4 uvRect) applied to the map's UVs
//   rough, metal, env (envMapIntensity), wet (soaks in rain: horizontal faces
//   darken, go glossy and catch the lamp pools), grime (soot toward the ground)
//   color, vertexColors, emissive, emissiveI, emissiveMap, side, transparent, opacity
export function surfMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: o.color ?? '#ffffff',
    vertexColors: o.vertexColors ?? true,
    roughness: o.rough ?? 0.7,
    metalness: o.metal ?? 0,
    map: o.tex ? TEX[o.tex]() : o.map || null,
    emissiveMap: o.emissiveMap || null,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent,
    opacity: o.opacity ?? 1,
    depthWrite: o.depthWrite ?? !o.transparent,
  })
  m.envMapIntensity = o.env ?? 0.5
  if (o.emissive) {
    m.emissive = col(o.emissive)
    m.emissiveIntensity = o.emissiveI ?? 1
  }
  m.userData.kernel = !!o.kernel
  const tile = { value: o.tile ?? 1 }
  m.userData.uTile = tile
  m.onBeforeCompile = (sh) => {
    patchCommon(sh, !!o.kernel)
    sh.uniforms.uTile = tile
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTile;')
    if (o.tex) {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <map_fragment>',
        `vec2 puv = planarUV(vCW, normalize(vWN)) / uTile;
         diffuseColor *= texture2D(map, puv);`,
      )
    }
    if (o.uvRect) {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 uvRect;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = uv * uvRect.zw + uvRect.xy;\n#endif')
    }
    let post = ''
    if (o.grime) post += `
      float gh = vCW.y - cityGround(vCW.z);
      float soot = (1.0 - smoothstep(0.0, 2.2, gh)) * 0.35 + (cityNoise(vCW.xz * 0.35 + vCW.y * 0.2) - 0.5) * 0.12;
      diffuseColor.rgb *= 1.0 - soot;`
    if (o.wet) post += `
      float wetUp = smoothstep(0.6, 0.9, normalize(vWN).y);
      float wetM = uWet * wetUp * (0.55 + 0.45 * smoothstep(0.35, 0.65, cityNoise(vCW.xz * 0.22)));
      // standing water: puddles in the low spots, mirror-flat and dark
      float pud = uPuddle * wetUp * cityPuddle(vCW.xz);
      diffuseColor.rgb *= (1.0 - 0.5 * wetM) * (1.0 - 0.45 * pud);
      roughnessFactor = mix(roughnessFactor, 0.06, wetM);
      roughnessFactor = mix(roughnessFactor, 0.02, pud);`
    if (post) sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${post}`)
    if (o.wet) {
      sh.uniforms.uPuddle = U.uPuddle
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uPuddle;')
        .replace(
          '#include <emissivemap_fragment>',
          // the lamp pools glow on the wet stone; the lanterns' own
          // reflections are streaks drawn over the street (city.js)
          `#include <emissivemap_fragment>\n totalEmissiveRadiance += lampAt(vCW) * ${o.kernel ? 'uKLamp' : 'uHLamp'} * (wetM * 0.2 + pud * 0.12);`,
        )
    }
  }
  const key = `surf|${o.kernel ? 'k' : 'h'}|${o.tex || (o.map ? 'map' : '-')}|${o.uvRect ? 'uvr' : ''}|${o.wet ? 'wet' : ''}|${o.grime ? 'grime' : ''}`
  m.customProgramCacheKey = () => key
  return m
}

// The paper-era factory, kept for modules not yet rebuilt: a lit surface with
// an optional UV map (and atlas uvRect). Same options as before.
export function toonMat({ kernel = false, map = null, vertexColors = true, color = '#ffffff', emissive = null, side = THREE.FrontSide, uvRect = false } = {}) {
  const o = { kernel, map, vertexColors, color, side, uvRect, rough: 0.6, env: 0.3 }
  // printed boards keep a little self-light so they read at night (not with
  // uvRect: the emissive map would not follow the atlas rect)
  if (emissive) Object.assign(o, { emissive, emissiveI: 1 })
  else if (map && !uvRect) Object.assign(o, { emissive: '#ffffff', emissiveI: 0.12, emissiveMap: map })
  return surfMat(o)
}

// ---------------------------------------------------------------- the retaining wall (was: the section cut)
// Every cut face of the model is masonry: London stock brick with Portland
// stone string courses every 5 m and a coping at the Heights (y 39.3..40),
// rusticated stone foundations below y = 4. Lit by the sky (so the moon rakes
// it) plus the lamp map at the kernel's rate below y = 30.
function cutMat(strata = true) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, metalness: 0, vertexColors: false, map: TEX.brick() })
  m.envMapIntensity = 0.3
  m.onBeforeCompile = (sh) => {
    patchCommon(sh, false)
    sh.uniforms.uStoneMap = { value: TEX.stone() }
    sh.uniforms.uTone = U.uTone
    sh.uniforms.uKTone = U.uKTone
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uStoneMap; uniform vec3 uTone, uKTone;')
      .replace(
        '#include <map_fragment>',
        `vec3 cn = normalize(vWN);
         vec2 puv = planarUV(vCW, cn);
         vec3 brick = texture2D(map, puv / 1.2).rgb;
         vec3 stone = texture2D(uStoneMap, puv / 1.4).rgb * vec3(1.05, 1.03, 1.0);
         float y = vCW.y;
         float course = ${strata ? '1.0' : '0.0'} * step(fract((y + 0.35) / 5.0), 0.1);
         float coping = step(39.3, y) * step(y, 40.05);
         float found = 1.0 - smoothstep(3.6, 4.0, y);
         vec3 c = mix(brick, stone, max(course, coping));
         c = mix(c, texture2D(uStoneMap, puv / 3.2).rgb * 0.62, found);
         // weather: rain streaks down from every course, soot at the foot
         float streak = cityNoise(vec2(puv.x * 1.7, y * 0.08)) * cityNoise(vec2(puv.x * 0.31, 3.7));
         c *= 1.0 - 0.28 * smoothstep(0.25, 0.6, streak);
         if (abs(cn.y) > 0.7) c = stone * 0.8;
         c *= mix(uKTone, uTone, smoothstep(14.0, 17.0, y));
         diffuseColor.rgb *= c;`,
      )
    // the wall's lamps are the kernel's (the stations along its face) below y = 30
    sh.fragmentShader = sh.fragmentShader.replace('lampAt(vCW) * uHLamp * PI', 'lampAt(vCW) * (vCW.y < 30.0 ? uKLamp : uHLamp) * PI')
  }
  m.customProgramCacheKey = () => `cut|${strata}`
  return m
}

// ---------------------------------------------------------------- ink outlines (kept for compatibility; OUTLINES is off)
function outlineMat() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uInk: { value: new THREE.Color(P.navy) } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute vec3 onorm;
      uniform float uPx;
      void main() {
        mat4 mm = modelMatrix;
        #ifdef USE_INSTANCING
          mm = modelMatrix * instanceMatrix;
        #endif
        vec4 wp = mm * vec4(position, 1.0);
        vec3 wo = mat3(mm) * onorm;
        vec4 mv0 = viewMatrix * wp;
        float d = -mv0.z;
        wp.xyz += wo * clamp(d * uPx, 0.006, 0.55);
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform vec3 uInk;
      void main() {
        gl_FragColor = vec4(uInk, 1.0);
        #include <fog_fragment>
      }`,
    side: THREE.BackSide,
    fog: true,
  })
  m.uniforms.uPx = U.uPx
  return m
}

// ---------------------------------------------------------------- windows
// The paper-era window boxes (frame().win): a gaslit sash (TEX.window: six
// panes, curtains) on the front face. attribute glow: < 0.45 stays dark at
// night, 0.45..1.5 lights at night, > 1.5 always lit (a lamplit desk); kernel
// windows (winK) are always night. Lit glass is HDR, so it blooms.
// Window glass sits a few cm proud of its wall: pulled forward in depth so it
// doesn't z-fight the brick at wide-shot distances (200 m and more).
const GLASS_OFFSET = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }
function windowMat(kernel = false) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, map: TEX.window(), ...GLASS_OFFSET })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.uNight
    sh.uniforms.uWarm = U.uWarm
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform float uNight;\nuniform vec3 uWarm;')
      .replace('#include <map_fragment>', 'vec4 winArt = texture2D(map, vMapUv);')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float vary = 0.7 + 0.3 * fract(vGlow * 13.7);
         vec3 lit = winArt.rgb * uWarm * 2.2 * vary;
         vec3 dark = vColor.rgb * 0.22 + vec3(0.01, 0.015, 0.03);
         float n = ${kernel ? '1.0' : 'uNight'};
         vec3 night = vGlow > 0.45 ? lit : dark;
         float k = vGlow > 1.5 ? max(n, 0.92) : n;
         diffuseColor.rgb = mix(vColor.rgb * 0.35, night, k);`,
      )
  }
  m.customProgramCacheKey = () => `win|${kernel}`
  return m
}

// ---------------------------------------------------------------- lamp halos
// Billboards at every lamp (instanced; scale = size): a soft gas halo, HDR at
// the core so the bloom picks it up. uOn fades them (the Heights' go out by day).
function glowMat(kernel) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uOn: { value: 1 } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      varying vec2 vUv;
      varying float vNear;
      void main() {
        vUv = uv;
        vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float s = length(instanceMatrix[0].xyz);
        vec4 mvPosition = viewMatrix * vec4(c, 1.0);
        // a lamp right by the lens keeps its core but not a screen-filling halo
        vNear = smoothstep(2.0, 9.0, -mvPosition.z);
        mvPosition.xy += position.xy * s;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uOn;
      varying vec2 vUv;
      varying float vNear;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        if (r > 1.0 || uOn < 0.01) discard;
        float core = exp(-r * r * 60.0) * 2.4;
        float halo = (exp(-r * r * 6.0) * 0.28 + (1.0 - r) * 0.03) * vNear;
        vec3 c = vec3(1.0, 0.62, 0.28) * halo + vec3(1.0, 0.8, 0.55) * core;
        gl_FragColor = vec4(c * uOn, 1.0);
        #ifdef USE_FOG
          #ifdef FOG_EXP2
            float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
          #else
            float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
          #endif
          gl_FragColor.rgb *= 1.0 - fogFactor * 0.85;
        #endif
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: true,
  })
  return m
}

// gas mantles, lantern glass, lit dials: unlit HDR vertex colour. The Heights'
// ('lamp') dim to unlit glass by day; the kernel's ('lampK') never go out.
function lampMat(kernel) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true })
  if (!kernel)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uHLamp = U.uHLamp
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uHLamp;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.08, 1.0, uHLamp);')
    }
  m.customProgramCacheKey = () => `lamp|${kernel}`
  return m
}
// the take's sash-window planes: TEX.window x vertex colour (C.windowLit /
// windowDim / windowDark); the Heights' dim by day
function sashMat(kernel) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, map: TEX.window(), ...GLASS_OFFSET })
  if (!kernel)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = U.uNight
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        // by day the gas is out: dark glass catching a little sky, the
        // glazing bars still drawn by the texture
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n vec3 dayGlass = vec3(0.11, 0.13, 0.17) * min(1.0, dot(diffuseColor.rgb, vec3(0.5)));\n diffuseColor.rgb = mix(dayGlass, diffuseColor.rgb, uNight);',
        )
    }
  m.customProgramCacheKey = () => `sash|${kernel}`
  return m
}
// signal-red enamel glass: pulses with U.uRed (city.update)
function redMat(kernel) {
  const m = surfMat({ kernel, color: '#9a1014', vertexColors: false, rough: 0.3, emissive: '#ff1408', emissiveI: 1.1, side: THREE.DoubleSide, env: 0.6 })
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r)
    sh.uniforms.uRed = U.uRed
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRed;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= uRed;')
  }
  const k = m.customProgramCacheKey()
  m.customProgramCacheKey = () => `${k}|red`
  return m
}

// ---------------------------------------------------------------- the material set
// Surface kinds (each also exists as <name>K, kernel-lit). tile in metres.
export const SURF = {
  heights: { rough: 0.72, env: 0.35, grime: true, wet: true }, // painted render / stucco (vertex colour)
  brick: { tex: 'brick', tile: 1.2, rough: 0.92, env: 0.3, grime: true, wet: true },
  stone: { tex: 'stone', tile: 1.4, rough: 0.85, env: 0.3, wet: true },
  flags: { tex: 'flags', tile: 1.8, rough: 0.6, metal: 0.05, env: 0.5, wet: true },
  cobble: { tex: 'cobble', tile: 1.6, rough: 0.5, metal: 0.12, env: 0.6, wet: true },
  slate: { tex: 'slate', tile: 1.2, rough: 0.5, metal: 0.1, env: 0.6, wet: true },
  oak: { tex: 'oak', tile: 1.0, rough: 0.68, env: 0.3 },
  rubber: { rough: 0.75, env: 0.3 },
  iron: { metal: 0.55, rough: 0.42, env: 0.9 },
  brass: { metal: 1.0, rough: 0.27, env: 1.5 },
  copper: { metal: 1.0, rough: 0.35, env: 1.3 },
  glass: { rough: 0.04, metal: 0.5, env: 1.6, transparent: true, opacity: 0.14, vertexColors: false, color: '#b8d0e0', side: THREE.DoubleSide },
}
// take-name aliases: the take's 'glow' is our 'lamp', its 'paint' our 'heights'
const ALIAS = { glow: 'lamp', glowK: 'lampK', paint: 'heights', paintK: 'kernel', window: 'sash', windowK: 'sashK' }
export function matKey(key, kernel = false) {
  let k = ALIAS[key] || key
  if (kernel && !isKernelKey(k)) k = k === 'heights' ? 'kernel' : `${k}K`
  return ALIAS[k] || k
}
export function isKernelKey(key) {
  return key === 'kernel' || key === 'textK' || key === 'winK' || key === 'inkK' || key === 'glowK' || (key.length > 1 && key.endsWith('K') && key !== 'K')
}

let _M
// red alarm beacons (the Mainframe hybrid, CLOCKWORK.md §5): dark red glass
// that lights only on the alarm cue (U.uAlarm), pulsing with the signal red
function beaconMat() {
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff' })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAlarm = U.uAlarm
    sh.uniforms.uRed = U.uRed
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uAlarm, uRed;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(vec3(0.11, 0.015, 0.015), vec3(5.0, 0.32, 0.16) * uRed, uAlarm);')
  }
  m.customProgramCacheKey = () => 'beacon'
  return m
}

// distant skyline silhouettes: unlit, no fog; by day they fade into the haze (U.uSilK)
function silMat() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSilK = U.uSilK
    sh.uniforms.uSilFog = U.uSilFog
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSilK;\nuniform vec3 uSilFog;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, uSilFog, uSilK);')
  }
  m.customProgramCacheKey = () => 'sil'
  return m
}

export function mats() {
  if (_M) return _M
  _M = {
    cut: cutMat(true),
    cutPlain: cutMat(false),
    outline: outlineMat(),
    win: windowMat(false),
    winK: windowMat(true),
    glowH: glowMat(false),
    glowK: glowMat(true),
    lamp: lampMat(false),
    lampK: lampMat(true),
    sash: sashMat(false),
    sashK: sashMat(true),
    red: redMat(false),
    redK: redMat(true),
    sil: silMat(),
    beaconK: beaconMat(),
    ink: surfMat({ vertexColors: false, color: '#15171b', rough: 0.5, metal: 0.4 }),
    inkK: surfMat({ kernel: true, vertexColors: false, color: '#15171b', rough: 0.5, metal: 0.4 }),
  }
  for (const [name, o] of Object.entries(SURF)) {
    _M[name] = surfMat(o)
    _M[name === 'heights' ? 'kernel' : `${name}K`] = surfMat({ ...o, kernel: true })
  }
  _M.paint = _M.heights
  _M.paintK = _M.kernel
  _M.glowK.uniforms.uOn.value = 1
  return _M
}
// the old label atlas's materials (frame().label / board)
export function textMats(atlasTex) {
  return {
    textH: surfMat({ map: atlasTex, emissive: '#ffffff', emissiveI: 0.12, emissiveMap: atlasTex, rough: 0.4, env: 0.3 }),
    textK: surfMat({ map: atlasTex, emissive: '#ffffff', emissiveI: 0.12, emissiveMap: atlasTex, rough: 0.4, env: 0.3, kernel: true }),
  }
}

// ---------------------------------------------------------------- the label atlas (paper era, B.atlas)
export class Atlas {
  constructor(size = 2048, height = 4096) {
    this.size = size
    this.height = height
    this.canvas = document.createElement('canvas')
    this.canvas.width = size
    this.canvas.height = height
    this.g = this.canvas.getContext('2d')
    this.g.fillStyle = P.paper
    this.g.fillRect(0, 0, size, height)
    this.x = 0
    this.y = 0
    this.rowH = 0
    this.tex = new THREE.CanvasTexture(this.canvas)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 8
    this.tex.generateMipmaps = true
    this.tex.minFilter = THREE.LinearMipmapLinearFilter
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    const pad = 4
    // shelves: reuse one whose height fits snugly, else open a new one
    this.shelves = this.shelves || []
    let sh = null
    for (const s of this.shelves)
      if (s.h >= h && s.h <= h * 1.35 + 8 && s.x + w + pad <= this.size) {
        sh = s
        break
      }
    if (!sh) {
      const top = this.shelves.reduce((m, s) => Math.max(m, s.y + s.h + pad), 0)
      if (top + h > this.height) throw new Error(`city atlas full (${top}+${h}): put new signage on the plate atlas (B.plate / B.sign)`)
      sh = { y: top, h, x: 0 }
      this.shelves.push(sh)
    }
    const r = { x: sh.x, y: sh.y, w, h }
    sh.x += w + pad
    const S = this.size
    const T = this.height
    // uv rect: [u0, v0, du, dv] (canvas y down; texture flipY)
    r.uv = [r.x / S, 1 - (r.y + h) / T, w / S, h / T]
    return r
  }
  get used() {
    return (this.shelves || []).reduce((m, s) => Math.max(m, s.y + s.h), 0) / this.height
  }
  // draw(g, w, h) draws in a local box at origin
  label(w, h, draw) {
    const r = this.alloc(w, h)
    const g = this.g
    g.save()
    g.translate(r.x, r.y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    draw(g, w, h)
    g.restore()
    return r
  }
}

// ---------------------------------------------------------------- the plate atlas (B.plate / B.sign)
// Enamel plates, tickets, notices: every request is queued during the build
// and packed once, tallest first, skyline-style, into 4096² pages (a new page
// opens when one fills). finishPlates() draws the pages and adds one mesh per
// (page, target group, lighting) to the group the plate was built into.
const PAGE = 4096
let _plates = null
export function beginPlates() {
  _plates = { requests: [], pages: [] }
  return _plates
}
export function finishPlates() {
  const P0 = _plates
  if (!P0 || !P0.requests.length) return { pages: 0, used: 0 }
  const G = 8
  const NB = PAGE / G
  const reqs = P0.requests
  const order = reqs.map((r, i) => i).sort((a, b) => reqs[b].ph - reqs[a].ph || a - b)
  const pages = []
  const newPage = () => {
    const cv = document.createElement('canvas')
    cv.width = PAGE
    cv.height = PAGE
    const g = cv.getContext('2d')
    g.fillStyle = '#777'
    g.fillRect(0, 0, PAGE, PAGE)
    const p = { cv, g, sky: new Int32Array(NB), maxY: 0 }
    pages.push(p)
    return p
  }
  newPage()
  for (const i of order) {
    const r = reqs[i]
    const nb = Math.ceil((r.pw + 3) / G)
    let placed = false
    for (const p of pages) {
      let best = 1e9
      let bx = 0
      for (let b = 0; b + nb <= NB; b++) {
        let y = 0
        for (let k = b; k < b + nb; k++) if (p.sky[k] > y) y = p.sky[k]
        if (y < best) {
          best = y
          bx = b
        }
      }
      if (best + r.ph + 3 > PAGE) continue
      r.page = pages.indexOf(p)
      r.x = bx * G + 1
      r.y = best + 1
      for (let k = bx; k < bx + nb; k++) p.sky[k] = best + r.ph + 3
      p.maxY = Math.max(p.maxY, best + r.ph + 3)
      placed = true
      break
    }
    if (!placed) {
      const p = newPage()
      r.page = pages.length - 1
      r.x = 1
      r.y = 1
      for (let k = 0; k < nb; k++) p.sky[k] = r.ph + 4
      p.maxY = r.ph + 4
    }
    const p = pages[r.page]
    p.g.save()
    p.g.translate(r.x, r.y)
    p.g.beginPath()
    p.g.rect(0, 0, r.pw, r.ph)
    p.g.clip()
    r.fn(p.g, r.pw, r.ph)
    p.g.restore()
  }
  // one material pair per page
  const pm = pages.map((p) => {
    const t = new THREE.CanvasTexture(p.cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 16
    const o = { map: t, emissiveMap: t, emissive: '#ffffff', emissiveI: 0.2, rough: 0.36, metal: 0.05, env: 0.5, vertexColors: false }
    return { tex: t, h: surfMat(o), k: surfMat({ ...o, kernel: true }) }
  })
  // geometry, grouped by (page, target, kernel)
  const groups = new Map()
  for (const r of reqs) {
    const uv = [(r.x + 0.5) / PAGE, 1 - (r.y + r.ph - 0.5) / PAGE, (r.x + r.pw - 0.5) / PAGE, 1 - (r.y + 0.5) / PAGE]
    const make = () => {
      if (!r.circle) return planeUV(r.w, r.h, uv)
      const g = new THREE.CircleGeometry(r.w / 2, 48)
      const a = g.attributes.uv
      for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1]))
      return g
    }
    const list = [make().applyMatrix4(r.both ? r.m.clone().multiply(mtx(0, 0, 0.012)) : r.m)]
    if (r.both) list.push(make().applyMatrix4(r.m.clone().multiply(mtx(0, 0, -0.012, Math.PI))))
    const key = `${r.page}|${r.kernel ? 1 : 0}`
    let byT = groups.get(r.target)
    if (!byT) groups.set(r.target, (byT = new Map()))
    if (!byT.has(key)) byT.set(key, [])
    byT.get(key).push(...list.map(cleanUV))
  }
  for (const [target, byT] of groups)
    for (const [key, list] of byT) {
      const [page, k] = key.split('|').map(Number)
      const mesh = new THREE.Mesh(mergeGeometries(list, false), k ? pm[page].k : pm[page].h)
      mesh.name = `plates:${page}${k ? 'K' : ''}`
      mesh.matrixAutoUpdate = false
      mesh.receiveShadow = !k
      target.add(mesh)
    }
  _plates = null
  return { pages: pages.length, used: pages.reduce((a, p) => a + p.maxY / PAGE, 0), requests: reqs.length }
}
function cleanUV(g) {
  const x = g.index ? g.toNonIndexed() : g
  for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k)
  x.clearGroups()
  return x
}

// Fit text in a box; returns the font size used.
export function fitText(g, text, x, y, maxW, size, font, weight = 700) {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > maxW && s > 6) {
    s -= 2
    g.font = `${weight} ${s}px ${font}`
  }
  g.fillText(text, x, y)
  return s
}
// A painted sign board (paper era): bg, border rule, one or more lines. In the
// clockwork city it reads as a flat enamel board; new signage should use
// B.sign (rounded enamel with keyline and rivets, tex.js enamel()).
export function drawBoard(g, w, h, lines, { bg = P.paper, fg = P.navy, border = true, font = FONT.stencil, weight = 700, stencil = false, sizes = null, align = 'center' } = {}) {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  if (border) {
    g.strokeStyle = fg
    g.lineWidth = Math.max(3, h * 0.045)
    const i = g.lineWidth * 1.6
    g.strokeRect(i, i, w - 2 * i, h - 2 * i)
  }
  g.fillStyle = fg
  g.textAlign = align
  g.textBaseline = 'middle'
  const n = lines.length
  const lh = h / (n + 0.25)
  for (let i = 0; i < n; i++) {
    const s = sizes ? sizes[i] : lh * 0.78
    const y = lh * (i + 0.62)
    const x = align === 'center' ? w / 2 : w * 0.07
    const used = fitText(g, lines[i], x, y + s * 0.06, w * 0.86, s, font, weight)
    if (stencil && used > 22) {
      g.save()
      g.fillStyle = bg
      g.fillRect(w * 0.04, y - used * 0.02, w * 0.92, Math.max(1.5, used * 0.045))
      g.restore()
      g.fillStyle = fg
    }
  }
}

// ---------------------------------------------------------------- geometry
function setColor(geo, c) {
  const n = geo.attributes.position.count
  const a = new Float32Array(n * 3)
  const cc = col(c)
  for (let i = 0; i < n; i++) {
    a[i * 3] = cc.r
    a[i * 3 + 1] = cc.g
    a[i * 3 + 2] = cc.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3))
}
// colour in linear working space: Color.set(hex) already converts sRGB->linear
// onorm: per vertex, the sum of the distinct face normals that meet there.
export function computeONorm(geo) {
  const p = geo.attributes.position
  const nrm = geo.attributes.normal
  const groups = new Map()
  const key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`
  for (let i = 0; i < p.count; i++) {
    const k = key(i)
    let gp = groups.get(k)
    if (!gp) groups.set(k, (gp = []))
    const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i)
    if (!gp.some((v) => v[0] * nx + v[1] * ny + v[2] * nz > 0.985)) gp.push([nx, ny, nz])
  }
  const a = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const gp = groups.get(key(i))
    let x = 0, y = 0, z = 0
    for (const v of gp) {
      x += v[0]
      y += v[1]
      z += v[2]
    }
    const l = Math.hypot(x, y, z)
    if (gp.length > 3 && l > 0) {
      x /= l
      y /= l
      z /= l
    }
    a[i * 3] = x
    a[i * 3 + 1] = y
    a[i * 3 + 2] = z
  }
  geo.setAttribute('onorm', new THREE.BufferAttribute(a, 3))
}
function zeros(geo, name, size) {
  geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * size), size))
}
// normalise any geometry to {position, normal, uv, color, onorm, glow}
export function prep(geo, color, { ol = true, glow = null, keepColor = false } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone()
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!g.attributes.uv) zeros(g, 'uv', 2)
  if (!(keepColor && g.attributes.color)) setColor(g, color ?? '#ffffff')
  else if (g.attributes.color.itemSize !== 3) setColor(g, color ?? '#ffffff')
  if (ol && OUTLINES) computeONorm(g)
  else zeros(g, 'onorm', 3)
  const n = g.attributes.position.count
  const gl = new Float32Array(n)
  if (glow != null) gl.fill(glow)
  g.setAttribute('glow', new THREE.BufferAttribute(gl, 1))
  g.morphAttributes = {}
  g.clearGroups()
  return g
}

// A box with per-face colours, bottom at y0. faces: [px, nx, py, ny, pz, nz]
export function boxGeo(w, h, d, faces) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed()
  g.translate(0, h / 2, 0)
  if (faces) {
    const a = new Float32Array(g.attributes.position.count * 3)
    for (let f = 0; f < 6; f++) {
      const c = col(faces[f])
      for (let v = 0; v < 6; v++) {
        const i = (f * 6 + v) * 3
        a[i] = c.r
        a[i + 1] = c.g
        a[i + 2] = c.b
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  }
  return g
}
// gable prism: triangle (base w, height h) in x-y, extruded along z (depth d), base at y 0
export function prismGeo(w, h, d, overhang = 0) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 - overhang, 0)
  s.lineTo(w / 2 + overhang, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false })
  g.translate(0, 0, -d / 2)
  return g
}
// a pitched roof as two thin slabs with overhang
export function roofGeo(w, h, d, t = 0.18, over = 0.35) {
  const ang = Math.atan2(h, w / 2)
  const L = Math.hypot(w / 2, h) + over
  const a = new THREE.BoxGeometry(L, t, d + over * 2).toNonIndexed()
  a.translate(L / 2, t / 2, 0)
  a.rotateZ(-ang)
  a.translate(0, h, 0)
  const b = new THREE.BoxGeometry(L, t, d + over * 2).toNonIndexed()
  b.translate(-L / 2, t / 2, 0)
  b.rotateZ(ang)
  b.translate(0, h, 0)
  return mergeGeometries([a, b])
}

let _font
export function font() {
  return (_font ||= new FontLoader().parse(fontJson))
}
// an extruded glyph, centred in x, base at y 0, front face at z = +depth/2
export function glyphGeo(text, size, depth) {
  const shapes = font().generateShapes(text, size)
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 5 })
  g.computeBoundingBox()
  const b = g.boundingBox
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -depth / 2)
  return g
}

const _m4 = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
export function placed(geo, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  _m4.compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
  geo.applyMatrix4(_m4)
  return geo
}

// ---------------------------------------------------------------- Builder
// Collects static geometry per material key and merges each into one mesh.
// Keys: any SURF name or its K variant, 'cut', 'win'/'winK', 'lamp'/'lampK',
// 'sash'/'sashK', 'red'/'redK', 'ink'/'inkK', 'sil', 'textH'/'textK', plus
// the take's names ('glow', 'paint', 'window'). Paper-era callers:
//   B.box(mat, x, y, z, w, h, d, color, { ry, top, fold, foldK, shadow, glow })
//   B.geo(mat, geometry, color, opts)
// Take-style callers (geometry already in world space, or with a matrix):
//   B.put(key, geometry | [geometries], matrix4 | null, color)
//   B.plate(w, h, draw(g, W, H), matrix4, { ppm, back, both, kernel, circle })
//   B.sign(w, h, lines, enamelOpts, matrix4, both, { kernel })
// Transitional reroute: a 'heights'/'kernel' part painted exactly P.mustard is
// brass, so it goes to the brass material.
const _mustard = new THREE.Color(P.mustard)
const isMustard = (c) => c != null && col(c).equals(_mustard)
const NO_SHADOW = new Set(['oak', 'oakK'])
export class Builder {
  constructor(materials) {
    this.M = materials
    this.buckets = new Map()
    this.plates = []
  }
  mat(key) {
    return this.M[key] || mats()[key] || mats()[ALIAS[key]]
  }
  add(mat, geo, color, opts = {}) {
    mat = ALIAS[mat] || mat
    if ((mat === 'heights' || mat === 'kernel') && isMustard(color)) mat = mat === 'kernel' ? 'brassK' : 'brass'
    if (!this.mat(mat)) throw new Error(`Builder: unknown material "${mat}"`)
    const ol = (opts.ol ?? true) && OUTLINES
    const g = prep(geo, color, { ol, glow: opts.glow ?? null, keepColor: !!opts.keepColor })
    // oak (doors, counters, boarding, barrows) never casts: thin and close to
    // walls, its shadow buys nothing and a second bucket costs a draw call
    const shadow = opts.shadow !== false && !NO_SHADOW.has(mat)
    const key = `${mat}|${ol ? 1 : 0}|${shadow ? 1 : 0}`
    if (!this.buckets.has(key)) this.buckets.set(key, [])
    this.buckets.get(key).push(g)
    return g
  }
  // box with bottom at y; colour + optional top colour and a darker fold band on one side
  box(mat, x, y, z, w, h, d, color, { ry = 0, top = null, fold = 'x+', foldK = 0.84, ol = true, shadow, bottom = null, glow = null } = {}) {
    if ((mat === 'heights' || mat === 'kernel') && isMustard(color)) mat = mat === 'kernel' ? 'brassK' : 'brass'
    const c = col(color)
    const f = [c, c, top ? col(top) : c, bottom ? col(bottom) : shade(c, 0.7), c, c]
    const idx = { 'x+': 0, 'x-': 1, 'z+': 4, 'z-': 5 }[fold]
    if (idx != null) f[idx] = shade(c, foldK)
    const g = boxGeo(w, h, d, f)
    placed(g, x, y, z, ry)
    return this.add(mat, g, null, { ol, keepColor: true, shadow, glow })
  }
  geo(mat, geo, color, opts = {}) {
    return this.add(mat, geo, color, opts)
  }
  // take-style: geometry (or a list) placed by a matrix, one colour
  // opts: { shadow: false } puts it in the key's non-casting bucket
  put(key, geo, m, color = 0xffffff, { shadow } = {}) {
    const list = Array.isArray(geo) ? geo : [geo]
    for (const g0 of list) {
      const g = m ? (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m) : g0
      this.add(key, g, color, { ol: false, shadow })
    }
  }
  // queue a painted plate for the plate atlas; it is drawn and placed when the
  // whole city is built (finishPlates). ppm: canvas pixels per metre.
  plate(w, h, fn, m, { ppm = 200, back = true, both = false, kernel = false, circle = false, backCol = C.iron } = {}) {
    const cap = (v, a, b) => Math.max(a, Math.min(b, v))
    const pw = Math.round(cap(w * ppm, 48, 2048))
    const ph = Math.round(cap((pw * h) / w, 24, 2048))
    const r = { pw, ph, fn, w, h, m: m.clone(), both, kernel, circle, target: null }
    if (!_plates) throw new Error('Builder.plate: no plate atlas open (beginPlates)')
    _plates.requests.push(r)
    this.plates.push(r)
    if (back) {
      const t = both ? 0.016 : 0.03
      const g = circle ? cyl(w / 2 + 0.03, w / 2 + 0.03, t, 32).rotateX(Math.PI / 2) : tileBox(w + 0.05, h + 0.05, t)
      this.put(kernel ? 'ironK' : 'iron', g, m.clone().multiply(mtx(0, 0, both ? 0 : -0.018)), backCol)
    }
    return r
  }
  // an enamel plate (tex.js enamel): lines are strings or { t, f, c, w }
  sign(w, h, lines, opts = {}, m, both = false, { kernel = false } = {}) {
    return this.plate(
      w,
      h,
      (g, W, H) => {
        let sizes = null
        if (opts.sizes) {
          const mm = Math.min(W, H) * 0.08
          const tot = opts.sizes.reduce((a, b) => a + b * 1.12, 0)
          const k = ((H - mm * 3) * 0.95) / tot
          sizes = opts.sizes.map((s) => s * k)
        }
        enamel(g, W, H, lines, { ...opts, sizes })
      },
      m,
      { ppm: opts.ppm || 200, both, kernel: opts.kernel ?? kernel, back: opts.back ?? true },
    )
  }
  build(parent, name = 'built') {
    const out = new THREE.Group()
    out.name = name
    for (const [key, list] of this.buckets) {
      const [mat, ol, sh] = key.split('|')
      const merged = mergeGeometries(list, false)
      if (!merged) throw new Error(`merge failed for ${key}`)
      const material = this.mat(mat)
      const mesh = new THREE.Mesh(merged, material)
      mesh.name = `${name}:${mat}`
      mesh.matrixAutoUpdate = false
      const lit = material.isMeshStandardMaterial && !isKernelKey(mat) && !material.transparent
      mesh.castShadow = lit && sh === '1' && mat !== 'cut' && mat !== 'cutPlain'
      mesh.receiveShadow = lit
      out.add(mesh)
      if (ol === '1') {
        const o = new THREE.Mesh(merged, this.M.outline || mats().outline)
        o.name = `${name}:${mat}:ol`
        o.matrixAutoUpdate = false
        out.add(o)
      }
    }
    // plates queued through this builder land in its group
    for (const r of this.plates) r.target = out
    this.plates = []
    this.buckets.clear()
    parent.add(out)
    return out
  }
}

// ---------------------------------------------------------------- take-port context
// clockCtx(B, out, { kernel }) gives the take's ctx (sets/clockwork/index.js) on
// a film Builder, so take code ports with its coordinates changed and little
// else: add(key, geo, matrix, color), sign(), plate(), globe(), lamp(), C, and
// the lists city.js consumes (out.puffs, out.lights, out.pools, out.streaks,
// out.gears). With kernel: true every key gets its kernel-lit variant.
export function clockCtx(B, out, { kernel = false } = {}) {
  for (const k of ['puffs', 'lights', 'pools', 'streaks', 'gears', 'lampsH', 'lampsK']) out[k] ||= []
  const K = (key) => matKey(key, kernel)
  const poolList = (k0) => ({
    push: (...items) => {
      for (const p of items) out.pools.push({ x: p[0], y: p[1], z: p[2], r: p[3], k: p[4] ?? k0, kernel })
      return out.pools.length
    },
  })
  const c = {
    C,
    B,
    kernel,
    add: (key, g, m, color) => B.put(K(key), g, m, color),
    plate: (w, h, fn, m, opts = {}) => B.plate(w, h, fn, m, { ...opts, kernel }),
    sign: (w, h, lines, opts = {}, m, both = false) => B.sign(w, h, lines, opts, m, both, { kernel }),
    puffs: out.puffs,
    lights: out.lights,
    pool: poolList(1),
    spill: poolList(0.35),
    streaks: out.streaks,
    gears: out.gears,
    // a gas globe (HDR, blooms)
    globe(x, y, z, r, color = null) {
      c.add('glow', new THREE.SphereGeometry(r, 12, 8), mtx(x, y, z), color || (r <= 0.16 ? C.gasSmall : C.gas))
    },
    // the take's green iron gas lamp post (4.75 m), with its pool
    lamp(x, y0, z, ry = 0) {
      const { add } = c
      add('iron', cyl(0.2, 0.26, 0.5, 8), mtx(x, y0 + 0.25, z), C.ironGreen)
      add('iron', cyl(0.07, 0.11, 3.4, 8), mtx(x, y0 + 2.1, z), C.ironGreen)
      add('iron', tileBox(0.7, 0.05, 0.05), mtx(x, y0 + 3.45, z, ry), C.ironGreen)
      add('iron', cyl(0.13, 0.1, 0.12, 4), mtx(x, y0 + 3.85, z, Math.PI / 4), C.ironGreen)
      add('glow', cyl(0.18, 0.12, 0.5, 4), mtx(x, y0 + 4.15, z, Math.PI / 4), C.gas)
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4
        add('iron', tileBox(0.025, 0.55, 0.025), mtx(x + Math.cos(a) * 0.2, y0 + 4.15, z + Math.sin(a) * 0.2), C.ironGreen)
      }
      add('iron', new THREE.ConeGeometry(0.34, 0.3, 4), mtx(x, y0 + 4.55, z, Math.PI / 4), C.ironGreen)
      add('brass', new THREE.SphereGeometry(0.05, 6, 4), mtx(x, y0 + 4.75, z), C.brass)
      ;(kernel ? out.lampsK : out.lampsH).push(new THREE.Vector3(x, y0 + 4.15, z))
    },
  }
  return c
}

// ---------------------------------------------------------------- misc
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z)
export { thash, paperSlip, fit }
