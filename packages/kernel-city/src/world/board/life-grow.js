// MOTHERBOARD TOWN, the film city: GROWTH that runs on the GPU (design/BOARD.md §5.3).
//
// The reef, the anemones, bracket fungus, the hedge, barnacles, 0201 moss,
// capacitor stands and the breathing heat-sink fins are thousands of small
// parts that only ever do a few things: grow out of their pad, sway in the
// current, breathe, bud, and (stalled) bleach and slump. So they are baked
// ONCE, in world space, into merged meshes, and every vertex carries what it
// needs to move itself:
//
//   aPiv   the part's pivot (its root on the pad): growth scales about it
//   aGrow  (b0, b1, tb, dur)  the colony grows over [tb, tb+dur] of its growth
//          clock; this part over [b0, b1] of that
//   aCol   (x, y, z, pull)  the colony's base and its storage pull (life.pull,
//          filled in at finish, after every district has registered its storage)
//   aMode  (mode, ph)  how the part moves (MODE below) and the colony's phase
//          (also the heading of its slump)
//   aMot, aMot2  the motion's parameters (per mode)
//   aFx    (bleach, glow, wave, flex)  how far stall greys it; 1 = an LED (HDR,
//          lit by the owner's activity); how much the free-wave brightens it;
//          how much it sways healthy and droops stalled (bends about the base)
//
// The vertex shader computes the growth clock, the stall and the free-wave in
// closed form, exactly as life.js does on the CPU (growTime, stall, freedAt),
// from a handful of uniforms set once per render. No per-frame CPU work, no
// accumulated state: a pure function of t. Two stalls: the growth stall (pull,
// what the clock loses) and the VISUAL stall (sqrt(pull): bleach, droop, dark
// LEDs), so the blight reads across a region in a wide, not only at its core.
//
// Baked per 60 m CELL (frustum culling works), per material, per tier:
//   h  hero colonies' big parts (the only ones that cast shadows)
//   m  everything else
//   f  fine parts (moss, tips, cirri, gills): hidden beyond FINE_FAR of the camera
// Each material's shadow pass uses the same vertex code (customDepthMaterial),
// so a stalled half-grown colony casts a half-grown, drooping shadow.
//
//   const grow = makeGrow({ M, marks, group })     (life.js does this)
//   grow.staghorn / fan / tubes / puffs / brackets / anemone / barnacles /
//        moss / hedge / caps / breather / reef     register (build time)
//   grow.finish(pull, freeOrigin)                   bake (life.finish)
//   grow.update(t, sys, camera)                     uniforms, fine-tier LOD (life.draw)
//
// Determinism: every scatter is hash(); the shader reads only uniforms set from
// (t, sys); the LOD reads only the camera, itself a function of the frame's state.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { lin, stream } from './kit.js'

// how a part moves
export const MODE = { GROW: 0, SWAY: 1, BREATHE: 2, BUD: 3, BULGE: 4 }
const CELL = 120 // m: one baked mesh per material per cell (60 m cost ~70 draw calls in the wide once every district was in)
const FINE_FAR = 70 // m: fine parts beyond this are not drawn

// palettes (linear). LED colours by owner; never red (red is the deleted file's, kit.js RED)
const LEDS = {
  kernel: [lin(0.1, 0.6, 1.0), lin(0.15, 1.0, 0.45), lin(0.4, 0.85, 1.0), lin(1.0, 0.85, 0.5)],
  user: [lin(1.0, 0.55, 0.16), lin(1.0, 0.72, 0.3), lin(1.0, 0.9, 0.7), lin(0.9, 0.75, 0.45)],
  storage: [lin(0.2, 1.0, 0.35), lin(0.55, 1.0, 0.2), lin(1.0, 0.8, 0.3)],
}
const SLEEVES = [lin(0.02, 0.04, 0.16), lin(0.012, 0.012, 0.014), lin(0.03, 0.07, 0.03), lin(0.05, 0.015, 0.07), lin(0.008, 0.06, 0.07), lin(0.07, 0.045, 0.02)]
const CERAMIC = [lin(0.62, 0.42, 0.22), lin(0.42, 0.3, 0.17), lin(0.78, 0.74, 0.66), lin(0.25, 0.19, 0.12)]
// 0201 moss: tan and brown ceramic caps, black resistors, a few grey, a few mask-green
const MOSS = [lin(0.42, 0.26, 0.1), lin(0.025, 0.025, 0.03), lin(0.26, 0.16, 0.07), lin(0.035, 0.035, 0.04), lin(0.5, 0.34, 0.15), lin(0.04, 0.13, 0.06), lin(0.03, 0.09, 0.05), lin(0.2, 0.2, 0.19)]
// metal finishes as vertex colours (reflectance): bright copper, gold, tin
const COPPER = lin(0.9, 0.36, 0.13)
const COPPER2 = lin(0.95, 0.48, 0.18)
const GOLDC = lin(1.0, 0.72, 0.32)
const TINC = lin(0.62, 0.61, 0.58)
const ANOD = lin(0.018, 0.022, 0.04)
const WHITE = lin(1, 1, 1)
// puffballs: matte cream, buff and tan
const PUFF = [lin(0.42, 0.36, 0.26), lin(0.34, 0.27, 0.17), lin(0.5, 0.44, 0.34)]
// moss mats: flux-dark residue, olive to umber
const MATC = [lin(0.028, 0.034, 0.016), lin(0.035, 0.026, 0.014), lin(0.022, 0.03, 0.02)]

// unit geometry, base on the origin, +Y up. Normals are computed on the
// INDEXED geometry, then it is made non-indexed (merges cleanly, shades smooth).
const ni = (g) => {
  if (g.attributes.uv) g.deleteAttribute('uv')
  if (g.attributes.uv1) g.deleteAttribute('uv1')
  return g.index ? g.toNonIndexed() : g
}
const up = (g) => g.translate(0, 0.5, 0)
const GG = {
  taper: ni(up(new THREE.CylinderGeometry(0.68, 1, 1, 10, 1, true))),
  twig: ni(up(new THREE.CylinderGeometry(0.62, 1, 1, 6, 1, true))),
  box: ni(up(new THREE.BoxGeometry(1, 1, 1))),
  rbox: ni(up(new RoundedBoxGeometry(1, 1, 1, 1, 0.16))),
  tube: ni(up(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true))),
  cyl: ni(up(new THREE.CylinderGeometry(1, 1, 1, 14, 1, false))),
  cyl20: ni(up(new THREE.CylinderGeometry(1, 1, 1, 20, 1, false))),
  disc: ni(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2)),
  sphere: ni(new THREE.SphereGeometry(1, 10, 7)),
  bead: ni(new THREE.SphereGeometry(1, 6, 4)),
  dome: ni(new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2)),
  cone: ni(up(new THREE.CylinderGeometry(0.4, 1, 1, 10, 1, true))),
  flare: ni(up(new THREE.CylinderGeometry(1.35, 1, 1, 14, 1, true))),
  led: mergeGeometries([ni(up(new THREE.CylinderGeometry(1, 1.1, 0.9, 7, 1, true))), ni(new THREE.SphereGeometry(1, 7, 2, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.9, 0))]),
}

const V3 = THREE.Vector3
const Y_UP = new V3(0, 1, 0)
const _q = new THREE.Quaternion()
const _s = new V3()
const _d = new V3()
const _e = new THREE.Euler()
// a base-anchored part from p0 to p1, radius r (rz across)
function segMat(p0, p1, r, rz = r) {
  _d.subVectors(p1, p0)
  const L = _d.length() || 1e-4
  _q.setFromUnitVectors(Y_UP, _d.multiplyScalar(1 / L))
  return new THREE.Matrix4().compose(p0, _q, _s.set(r, L, rz))
}
function placeMat(x, y, z, ry, sx, sy, sz, rx = 0, rz = 0) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return new THREE.Matrix4().compose(new V3(x, y, z), _q, _s.set(sx, sy, sz))
}

// ---------------------------------------------------------------- the shader
const GLSL_COMMON = /* glsl */ `
uniform float uLgT, uLgPA, uLgPB, uLgFreeAt, uLgAlarm, uLgAct, uLgAlive;
uniform vec2 uLgFreeO;
attribute vec3 aPiv;
attribute vec4 aGrow, aCol, aMot, aMot2, aFx;
attribute vec2 aMode;
float lgS(float a, float b, float x) { return b > a ? smoothstep(a, b, x) : step(a, x); }
float lgPInt(float x) {
  if (x <= uLgPA) return 0.0;
  float D = uLgPB - uLgPA;
  if (x <= uLgPB) { float U = (x - uLgPA) / D; return D * (U * U * U - U * U * U * U * 0.5); }
  return D * 0.5 + (x - uLgPB);
}
vec3 lgRot(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
`
// computes the growth clock lgGT, colony growth, the stalls lgST (growth) and lgSV (visual)
// and the free-wave arrival lgTA; moves 'transformed'; colours vColor when there is one
const GLSL_MAIN = /* glsl */ `
#include <begin_vertex>
{
  float pull = aCol.w;
  float lgTA = uLgFreeAt + distance(aCol.xz, uLgFreeO) / 8.0;
  float w = 0.97 * pull;
  float lgGT = uLgT;
  if (w > 0.0) {
    float lost = w * lgPInt(min(uLgT, lgTA));
    lgGT = uLgT <= lgTA ? uLgT - lost : uLgT - lost * (1.0 - smoothstep(lgTA, lgTA + 5.0, uLgT));
  }
  float press = lgS(uLgPA, uLgPB, uLgT) * (1.0 - smoothstep(lgTA, lgTA + 1.2, uLgT));
  float lgSV = sqrt(max(pull, 0.0)) * press;
  float lgG = lgS(aGrow.z, aGrow.z + aGrow.w, lgGT);
  float u = lgS(aGrow.x, aGrow.y, lgG);
  vec3 rel = transformed - aPiv;
  float mode = aMode.x;
  float ph = aMode.y;
  if (mode > 0.5 && mode < 1.5) {
    // SWAY (sea fans): a lean through the face about the colony's base; stalled it hangs over, still
    float sw = (0.16 * sin(uLgT * 0.55 + ph) + 0.06 * sin(uLgT * 1.3 + ph * 2.0)) * (1.0 - lgSV) * (1.0 - 0.8 * uLgAlarm) + 0.34 * lgSV;
    vec3 p = aPiv + rel * u;
    transformed = aCol.xyz + lgRot(p - aCol.xyz, normalize(aMot.xyz), sw);
  } else if (mode > 1.5 && mode < 2.5) {
    // BREATHE (anemone pins, heat-sink fins, barnacle cirri): a wave out from the centre.
    // pant > 0 (heat sinks): stalled, fast and shallow; otherwise slow and shallow.
    float rate = aMot2.x, depth = aMot2.y, splay = aMot2.z, pant = aMot2.w;
    float k = pant > 0.0 ? 1.0 + 1.8 * lgSV : 1.0 - 0.6 * lgSV;
    float br = 0.5 + 0.5 * sin(uLgT * rate * k - aMot.z * 0.9 + aMot.w);
    float dep = depth * (1.0 - (pant > 0.0 ? 0.45 : 0.8) * lgSV) * (1.0 - 0.8 * uLgAlarm);
    float h = rel.y;
    rel *= u;
    rel.y *= 1.0 - dep * 0.5 + dep * br;
    rel.xz += vec2(aMot.x, aMot.y) * h * u * splay * (0.2 + br) * (1.0 - 0.6 * lgSV);
    transformed = aPiv + rel;
  } else if (mode > 2.5 && mode < 3.5) {
    // BUD: a tip ripens, holds, drops and buds again on the growth clock; stalled it stays bare
    float c = fract((lgGT + aMot.x) / aMot.y);
    float s = lgS(0.0, 0.18, c) * (1.0 - lgS(0.88, 0.97, c)) * (1.0 - lgSV);
    transformed = aPiv + rel * u * s;
  } else if (mode > 3.5) {
    // BULGE (capacitor vents): a stressed capacitor's top swells
    rel *= u;
    rel.y *= 1.0 + aMot.x * lgSV;
    transformed = aPiv + rel;
  } else {
    transformed = aPiv + rel * u;
  }
  // flex: healthy the colony sways in the current; stalled it droops (a bend about its base)
  float flex = aFx.w;
  if (flex > 0.0) {
    vec3 k1 = vec3(cos(ph), 0.0, sin(ph));
    vec3 k2 = vec3(-k1.z, 0.0, k1.x);
    vec3 d = transformed - aCol.xyz;
    float hh = clamp(d.y / 5.0, 0.0, 1.6);
    float sway = flex * hh * (0.09 * sin(uLgT * 0.7 + ph * 3.0) + 0.04 * sin(uLgT * 1.9 + ph * 5.0)) * (1.0 - lgSV) * (1.0 - 0.8 * uLgAlarm);
    float slump = flex * hh * 0.42 * lgSV;
    transformed = aCol.xyz + lgRot(lgRot(d, k1, slump), k2, sway);
  }
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  {
    float lum = dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    // bleach: under the stall toward a pale dead tin-grey
    vec3 dead = vec3(0.4, 0.405, 0.41) * (0.55 + 0.9 * lum);
    vColor.rgb = mix(vColor.rgb, dead, clamp(lgSV * aFx.x, 0.0, 1.0));
    float wq = (uLgT - lgTA - 0.6) * 1.4;
    float wv = exp(-wq * wq) * aFx.z * step(0.05, pull);
    if (aFx.y > 0.5) {
      // an LED: lit by its owner's activity; dark grey glass when stalled; dark on the alarm;
      // a freshly freed colony's LEDs burst bright, then settle
      float act = 0.55 + 0.45 * (0.5 + 0.5 * sin(uLgT * 1.3 + aMot2.w)) * (0.5 + 0.5 * sin(uLgT * 0.37 + aMot2.w * 2.0));
      act = mix(act, uLgAct, 0.35) * uLgAlive;
      float on = (1.0 - lgSV) * (1.0 - 0.92 * uLgAlarm);
      float burst = uLgT > lgTA ? 1.4 * sqrt(max(pull, 0.0)) * exp(-(uLgT - lgTA) * 0.4) : 0.0;
      float k = (0.06 + 1.2 * act + burst) * on;
      vColor.rgb = vColor.rgb * k + vec3(0.035, 0.035, 0.04) * (1.0 - on);
      vColor.rgb += vec3(0.25, 0.55, 0.3) * wv * 3.0;
    } else {
      // the free-wave passing: a brief brightening as life comes back
      vColor.rgb += vec3(0.25, 0.55, 0.3) * wv;
    }
  }
#endif
}
`

export function makeGrow({ M, marks, group }) {
  const U = {
    uLgT: { value: 0 },
    uLgPA: { value: marks.pA },
    uLgPB: { value: marks.pB },
    uLgFreeAt: { value: marks.freeAt },
    uLgFreeO: { value: new THREE.Vector2(0, 0) },
    uLgAlarm: { value: 0 },
    uLgAct: { value: 0.6 },
    uLgAlive: { value: 1 },
  }
  const inject = (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON).replace('#include <begin_vertex>', GLSL_MAIN)
  }
  // grow materials: five FAMILIES (one draw call each per cell and tier), white, with each
  // part's own finish as its vertex colour (the board material's colour it stands for):
  //   warm   copper and gold          bare metal (no lacquer: a clearcoat would wash copper pale)
  //   white  tin, solder, aluminium   rougher than the board's, so the softbox never flares off growth
  //   diel   epoxy and ceramic        (soft bloom is for LEDs only)
  //   sleeve capacitor sleeves (clearcoated)
  //   led    glow
  const FAMILY = { copper: 'warm', gold: 'warm', tin: 'white', solder: 'white', alu: 'white', epoxy: 'diel', ceramic: 'diel', sleeve: 'sleeve', led: 'led' }
  const SRC = { copper: M.copper, gold: M.gold, tin: M.tin, solder: M.solder, alu: M.alu, epoxy: M.epoxy, ceramic: M.ceramic, sleeve: M.sleeveI, led: M.led }
  const FAM = {}
  function family(f) {
    if (FAM[f]) return FAM[f]
    let m
    if (f === 'warm') m = new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.38 })
    else if (f === 'white') m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.5 })
    else if (f === 'diel') m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.52 })
    else {
      m = SRC[f].clone()
      if (m.map) m.map = null
    }
    m.color.setRGB(1, 1, 1)
    m.vertexColors = true
    m.userData.glow = f === 'led'
    m.onBeforeCompile = inject
    m.customProgramCacheKey = () => `boardGrow|${f}`
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
    depth.onBeforeCompile = inject
    depth.customProgramCacheKey = () => 'boardGrowDepth'
    FAM[f] = { m, depth }
    return FAM[f]
  }
  const MATS = {}
  function gmat(key) {
    if (MATS[key]) return MATS[key]
    const src = SRC[key]
    const f = FAMILY[key]
    MATS[key] = { f, ...family(f), base: f === 'led' ? WHITE : src.color.clone() }
    return MATS[key]
  }
  // shadows by family (glowing parts cast none), and only from hero colonies' big parts
  const SHADOW = new Set(['warm', 'white', 'diel', 'sleeve'])

  const buckets = new Map() // `${cell}|${key}|${tier}` -> { key, tier, geos: [] }
  const colonies = []
  let tris = 0

  // a colony: where it stands (its storage pull is read at finish) and its growth window
  function colony(x, y, z, seed, o = {}) {
    const R = stream(seed + 0.5)
    const C = { x, y, z, pull: 0, tb: o.tb ?? (R() < 0.84 ? -900 + R() * 820 : -80 + R() * 700), dur: o.dur ?? 25 + R() * 70, hero: o.hero ?? true, ph: R() * 6.2832 }
    if (o.pull != null) C.pullFixed = o.pull
    C.cell = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`
    colonies.push(C)
    C.parts = []
    return C
  }
  // one part: geometry g placed by matrix m, growing about piv over [b0, b1] of its colony
  function part(key, g, m, C, { piv = null, b0 = 0, b1 = 1, mode = 0, mot = [0, 0, 0, 0], mot2 = [0, 0, 0, 0], col = null, bleach = 0, glow = 0, wave = 0, flex = 0, fine = false } = {}) {
    const mm = gmat(key)
    const geo = g.clone().applyMatrix4(m)
    const n = geo.attributes.position.count
    const P = piv || new V3().setFromMatrixPosition(m)
    const c = col || mm.base
    const A = (k, w, vals) => {
      const a = new Float32Array(n * w)
      for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) a[i * w + j] = vals[j]
      geo.setAttribute(k, new THREE.BufferAttribute(a, w))
    }
    A('color', 3, [c.r, c.g, c.b])
    A('aPiv', 3, [P.x, P.y, P.z])
    A('aGrow', 4, [b0, Math.max(b0 + 1e-3, b1), C.tb, C.dur])
    A('aCol', 4, [C.x, C.y, C.z, 0]) // pull filled at finish
    A('aMode', 2, [mode, C.ph])
    A('aMot', 4, mot)
    A('aMot2', 4, mot2)
    A('aFx', 4, [bleach, glow, wave, flex])
    const tier = fine ? 'f' : C.hero && SHADOW.has(mm.f) ? 'h' : 'm'
    const bk = `${C.cell}|${mm.f}|${tier}`
    if (!buckets.has(bk)) buckets.set(bk, { key: mm.f, tier, geos: [] })
    buckets.get(bk).geos.push(geo)
    C.parts.push(geo)
    tris += n / 3
    return geo
  }
  const leds = (owner) => LEDS[owner] || LEDS.kernel
  const pick = (R, a) => a[Math.floor(R() * a.length)]

  // ---------------------------------------------------------------- pads (every colony stands on one) and 0201 moss
  function pad(C, x, y, z, r, nMoss = null) {
    part('gold', GG.cyl20, placeMat(x, y - 0.03, z, 0, r, 0.06, r), C, { b0: 0, b1: 0.05 })
    part('solder', GG.dome, placeMat(x, y + 0.02, z, 0, Math.min(0.55, r * 0.45), Math.min(0.14, r * 0.12), Math.min(0.55, r * 0.45)), C, { b0: 0, b1: 0.08 })
    mossAt(C, x, y, z, r, nMoss ?? Math.round(30 + r * 40), 1.0)
  }
  // a carpet of 0201 / 0402 parts: a low mat of flux-dark residue with a ragged rim, the parts
  // packed tight in feral pick-and-place rows on it, densest at the heart and thinning out past
  // its edge. It spreads from the middle as the colony grows, greys under the stall, flushes on the wave.
  function mossAt(C, x, y, z, r, n, rMax = 3.2) {
    const R = stream(x * 3.1 + z * 7.7 + n)
    const a0 = R() * Math.PI
    const ca = Math.cos(a0)
    const sa = Math.sin(a0)
    const RR = r * (1 + rMax)
    // the mat: two or three overlapping ragged blobs
    const nb = RR > 1.2 ? 3 : 2
    for (let k = 0; k < nb; k++) {
      const bx = x + (R() - 0.5) * RR * 0.5
      const bz = z + (R() - 0.5) * RR * 0.5
      const g = blob(R, 0.55 + R() * 0.35)
      part('ceramic', g, placeMat(bx, y + 0.012 + k * 0.004, bz, R() * 6.28, RR * 0.62, 1, RR * 0.62), C, { piv: new V3(bx, y, bz), b0: 0.05 + k * 0.1, b1: 0.7, col: MATC[Math.floor(R() * MATC.length)], bleach: 0.22, wave: 0.6 })
    }
    const pitch = 0.2
    const gap = 0.15
    let made = 0
    for (let tries = 0; made < n && tries < n * 8; tries++) {
      // a grid slot (rows along a0), kept with a probability that thins with distance
      const i = Math.round((R() * 2 - 1) * (RR / pitch))
      const j = Math.round((R() * 2 - 1) * (RR / gap))
      const lx = i * pitch + (j % 2) * pitch * 0.5
      const lz = j * gap
      const d = Math.hypot(lx, lz)
      if (d > RR || d < r * 0.5) continue
      const f = (d - r * 0.5) / Math.max(0.01, RR - r * 0.5)
      if (R() < Math.pow(f, 1.3) * 0.92) continue
      const px = x + lx * ca - lz * sa
      const pz = z + lx * sa + lz * ca
      const L = R() < 0.25 ? 0.19 : 0.15
      const ry = a0 + (R() < 0.9 ? 0 : Math.PI / 2) + (R() - 0.5) * 0.1
      const b = f * 0.75
      part('ceramic', GG.box, placeMat(px, y + 0.02, pz, -ry, L, L * 0.4, L * 0.55), C, { piv: new V3(px, y, pz), b0: b, b1: b + 0.12, col: MOSS[Math.floor(R() * MOSS.length)], bleach: 0.6, wave: 1, fine: true })
      made++
    }
  }
  // a ragged flat blob (radius ~1, rim jittered), for the moss mats
  function blob(R, rag) {
    const N = 14
    const pos = []
    const rim = []
    for (let i = 0; i < N; i++) rim.push(1 - rag * 0.5 * R())
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832
      const b = ((i + 1) / N) * 6.2832
      pos.push(0, 0, 0, Math.cos(a) * rim[i], 0, -Math.sin(a) * rim[i], Math.cos(b) * rim[(i + 1) % N], 0, -Math.sin(b) * rim[(i + 1) % N])
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill([0, 1, 0]).flat(), 3))
    return g
  }

  // ---------------------------------------------------------------- staghorn: copper-wire coral, its tips heads of budding chips and LEDs
  function staghorn(x, y, z, size, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const owner = o.owner || 'kernel'
    const pal = leds(owner)
    const metal = o.metal || (R() < 0.68 ? 'copper' : 'gold')
    const mcol = metal === 'copper' ? (R() < 0.5 ? COPPER : COPPER2) : GOLDC
    const depthMax = o.depth ?? (C.hero ? 4 : 3)
    const tipR = Math.min(0.24, size * 0.04)
    const span = 0.9 / (depthMax + 1)
    const flex = o.flex ?? 1
    const head = (q, d, b0) => {
      // a head of budding parts: an LED, 0402 chips and a bead, splayed round the tip
      const tb = b0
      const per = 6 + R() * 4
      const ofs = R() * 40
      part('led', GG.led, segMat(q, q.clone().addScaledVector(d, tipR * 1.9), tipR * 0.85), C, { piv: q, b0: tb, b1: tb + 0.05, mode: 3, mot: [ofs, per, 0, 0], mot2: [0, 0, 0, R() * 6.28], col: pick(R, pal), glow: 1, wave: 1, flex })
      const nc = 2 + Math.floor(R() * 3)
      for (let k = 0; k < nc; k++) {
        const a = R() * 6.283
        const side = new V3(Math.cos(a), 0, Math.sin(a)).addScaledVector(d, 0.6).normalize()
        const cp = q.clone().addScaledVector(side, tipR * 0.6)
        const chip = R() < 0.6
        part(chip ? 'ceramic' : 'epoxy', GG.box, segMat(cp, cp.clone().addScaledVector(side, tipR * (chip ? 2.2 : 1.6)), tipR * (chip ? 0.7 : 0.9), tipR * 0.45), C, { piv: q, b0: tb, b1: tb + 0.05, mode: 3, mot: [ofs + 0.6 + k * 0.4, per, 0, 0], col: chip ? pick(R, CERAMIC) : lin(0.03, 0.03, 0.035), bleach: 0.7, flex, fine: true })
      }
    }
    function br(p, d, len, r, depth, b0) {
      const q = p.clone().addScaledVector(d, len)
      part(metal, r > 0.09 ? GG.taper : GG.twig, segMat(p, q, r), C, { piv: p, b0, b1: b0 + span, col: mcol, bleach: 1, wave: 0.6, flex })
      // a solder fillet at the joint (the bigger ones)
      if (r > 0.06) part('solder', GG.bead, placeMat(p.x, p.y, p.z, 0, r * 1.08, r * 1.0, r * 1.08), C, { piv: p, b0, b1: b0 + span * 0.5, bleach: 0.3, flex, fine: r < 0.1 })
      if (depth === 0) {
        head(q, d, b0 + span * 0.9)
        return
      }
      const n = R() < 0.45 ? 3 : 2
      const a0 = R() * 6.283
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * 6.283 + (R() - 0.5) * 0.8
        const sp = 0.35 + R() * 0.4
        const nd = new V3(d.x * 0.6 + Math.cos(a) * sp, d.y + 0.65 + R() * 0.3, d.z * 0.6 + Math.sin(a) * sp).normalize()
        br(q, nd, len * (0.66 + R() * 0.14), r * 0.74, depth - 1, b0 + span)
      }
    }
    const trunks = o.trunks ?? 2 + Math.floor(R() * 2)
    for (let k = 0; k < trunks; k++) {
      const a = (k / trunks) * 6.283 + R()
      const d = new V3(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize()
      br(new V3(x + Math.cos(a) * 0.25, y + 0.05, z + Math.sin(a) * 0.25), d, size * 0.3, size * (o.thick ?? 0.07), depthMax - (k > 1 ? 1 : 0), 0.06)
    }
    pad(C, x, y, z, size * 0.3)
    return C
  }

  // ---------------------------------------------------------------- sea fan: planar copper lacework leaning in the current, LED polyps on its rim
  function fan(x, y, z, size, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const pal = leds(o.owner || 'kernel')
    const a = o.facing ?? R() * Math.PI
    const h = new V3(-Math.sin(a), 0, Math.cos(a))
    const DM = 5
    const span = 0.9 / (DM + 1)
    const base = new V3(x, y, z)
    const sway = { mode: 1, mot: [h.x, h.y, h.z, 0], col: R() < 0.7 ? COPPER2 : GOLDC, bleach: 1, wave: 0.8 }
    function br(p, phi, len, r, depth, b0) {
      const d = new V3().copy(Y_UP).multiplyScalar(Math.cos(phi)).addScaledVector(h, Math.sin(phi))
      const q = p.clone().addScaledVector(d, len)
      part('copper', r > 0.08 ? GG.taper : GG.twig, segMat(p, q, r, r * 0.7), C, { piv: p, b0, b1: b0 + span, ...sway })
      if (depth === 0) {
        if (R() < 0.45) part('led', GG.led, segMat(q, q.clone().addScaledVector(d, 0.22), 0.1), C, { piv: q, b0: b0 + span, b1: b0 + span + 0.05, mode: 1, mot: sway.mot, col: pick(R, pal), glow: 1, wave: 1, fine: true })
        return
      }
      const dd = 0.16 + R() * 0.18
      br(q, phi - dd, len * (0.8 + R() * 0.12), r * 0.8, depth - 1, b0 + span)
      br(q, phi + dd, len * (0.8 + R() * 0.12), r * 0.8, depth - 1, b0 + span)
      if (depth < 4 && R() < 0.25) part('copper', GG.twig, segMat(q, q.clone().addScaledVector(h, (R() - 0.5) * len), r * 0.6), C, { piv: q, b0: b0 + span, b1: b0 + span * 2, ...sway, fine: true })
    }
    const top = new V3(x, y + size * 0.12, z)
    part('copper', GG.taper, segMat(base, top, size * 0.045), C, { piv: base, b0: 0.02, b1: 0.12, ...sway })
    const NR = 5
    for (let k = 0; k < NR; k++) br(top, -1.1 + (k / (NR - 1)) * 2.2 + (R() - 0.5) * 0.15, size * 0.2, size * 0.028, DM - 1, 0.12)
    pad(C, x, y, z, size * 0.16)
    return C
  }

  // ---------------------------------------------------------------- tube coral: turned-pin sockets (gold and tin, flared lips, dark bores), glow worms in some mouths
  function tubes(x, y, z, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const n = o.n ?? 6 + Math.floor(R() * 9)
    const pal = leds(o.owner || 'kernel')
    const spread = 0.35 + n * 0.1
    const tin = R() < 0.4
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283
      const d = Math.sqrt(R()) * spread
      const r = 0.17 + R() * 0.12
      const h = (0.7 + R() * 1.9) * (1.2 - (d / spread) * 0.5) * (o.scale || 1)
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      const b = R() * 0.6
      const piv = new V3(px, y, pz)
      const col = tin ? TINC : GOLDC
      part('gold', GG.tube, placeMat(px, y, pz, 0, r, h, r), C, { piv, b0: b, b1: b + 0.4, col, bleach: 0.8, flex: 0.5 })
      // the turned collar and its flared lip
      part('gold', GG.flare, placeMat(px, y + h - 0.02, pz, 0, r * 1.05, 0.16, r * 1.05), C, { piv, b0: b, b1: b + 0.4, col, bleach: 0.8, flex: 0.5 })
      part('epoxy', GG.disc, placeMat(px, y + h + 0.1, pz, 0, r * 1.15, 1, r * 1.15), C, { piv, b0: b, b1: b + 0.4, col: lin(0.004, 0.004, 0.005), flex: 0.5 })
      if (R() < 0.5) {
        // a worm peeping out of its socket: it buds and ducks back in
        const wp = new V3(px, y + h - 0.02, pz)
        part('led', GG.led, placeMat(wp.x, wp.y, wp.z, 0, r * 0.62, r * 0.75, r * 0.62), C, { piv: wp, b0: b + 0.3, b1: b + 0.45, mode: 3, mot: [R() * 20, 6 + R() * 4, 0, 0], mot2: [0, 0, 0, R() * 6.28], col: pick(R, pal), glow: 1, wave: 1, flex: 0.5 })
      }
    }
    pad(C, x, y, z, 0.6 + n * 0.12)
    return C
  }

  // ---------------------------------------------------------------- puffballs: solder swelling out of a pad, like fungus
  function puffs(x, y, z, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const n = o.n ?? 10 + Math.floor(R() * 10)
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283
      const d = -Math.log(1 - R() * 0.95) * 0.55
      const r = (0.08 + R() * 0.26) * Math.exp(-d * 0.4) * (o.scale || 1)
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      const b = R() * 0.7
      // matte, like a puffball (not a ball bearing): warm cream healthy, ash grey stalled
      part('ceramic', r < 0.18 ? GG.bead : GG.sphere, placeMat(px, y + r * 0.35, pz, 0, r, r * 0.78, r), C, { piv: new V3(px, y, pz), b0: b, b1: b + 0.3, col: pick(R, PUFF), bleach: 0.5, wave: 0.8 })
    }
    mossAt(C, x, y, z, 0.5, 60, 2.4)
    return C
  }

  // ---------------------------------------------------------------- bracket fungus: QFN shelves up a wall (ry: the wall's outward normal heading)
  function brackets(x, y, z, ry, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const n = o.n ?? 2 + Math.floor(R() * 4)
    const c = Math.cos(ry)
    const s = Math.sin(ry)
    // local (lx along the wall, lz out of it) -> world
    const W = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]
    let yy = y + (o.y0 ?? 0.6)
    for (let i = 0; i < n; i++) {
      const w = (1.2 + R() * 1.6) * (1 - i * 0.12) * (o.scale || 1)
      const d = (0.8 + R() * 1.1) * (1 - i * 0.1) * (o.scale || 1)
      const dx = (R() - 0.5) * 1.2
      const b = (i / n) * 0.8
      const [px, pz] = W(dx, 0)
      const piv = new V3(px, yy, pz)
      const [cx, cz] = W(dx, d / 2)
      part('epoxy', GG.rbox, placeMat(cx, yy - 0.13, cz, ry, w, 0.26, d), C, { piv, b0: b, b1: b + 0.3, col: R() < 0.7 ? lin(0.05, 0.055, 0.065) : lin(0.05, 0.07, 0.14) })
      // tin gills hanging under the rim
      for (let k = 0; k < 7; k++) {
        const lx = dx + (k - 3) * (w * 0.8) / 7
        const [ax, az] = W(lx, d * 0.92)
        const [bx, bz] = W(lx, d + 0.12)
        part('tin', GG.box, segMat(new V3(ax, yy + 0.02, az), new V3(bx, yy - 0.3, bz), 0.05), C, { piv, b0: b + 0.1, b1: b + 0.35, bleach: 0.5, fine: true })
      }
      yy += (0.55 + R() * 0.5) * (o.scale || 1)
    }
    return C
  }

  // ---------------------------------------------------------------- anemone: a pin-fin heat sink on a dark anodised base; its pins breathe and splay, LED-tipped
  function anemone(x, y, z, Rad, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const pal = leds(o.owner || 'kernel')
    const sp = o.sp ?? 0.42
    const ph = R() * 6.28
    part('epoxy', GG.cyl20, placeMat(x, y, z, 0, Rad + 0.3, 0.22, Rad + 0.3), C, { b0: 0, b1: 0.2, col: ANOD })
    const N = Math.ceil(Rad / sp) + 1
    for (let i = -N; i <= N; i++)
      for (let j = -N; j <= N; j++) {
        const px = (i + (j % 2) * 0.5) * sp
        const pz = j * sp * 0.866
        const d = Math.hypot(px, pz)
        if (d > Rad) continue
        const h = (o.h ?? 1.8) * (1.1 - (d / Rad) * 0.55) * (0.85 + R() * 0.3)
        const piv = new V3(x + px, y + 0.2, z + pz)
        const br = { mode: 2, mot: [d > 0 ? px / d : 0, d > 0 ? pz / d : 0, d, ph], mot2: [o.rate ?? 0.9, 0.45, 0.5 * (d / Rad), 0] }
        part('alu', GG.box, placeMat(piv.x, piv.y, piv.z, 0, 0.1, h, 0.1), C, { piv, b0: (d / Rad) * 0.6, b1: (d / Rad) * 0.6 + 0.4, ...br, bleach: 0.4, wave: 0.6 })
        if (R() < 0.45) part('led', GG.bead, placeMat(piv.x, piv.y + h, piv.z, 0, 0.09, 0.11, 0.09), C, { piv, b0: (d / Rad) * 0.6 + 0.3, b1: (d / Rad) * 0.6 + 0.45, ...br, mot2: [...br.mot2.slice(0, 3), 0], col: pick(R, pal), glow: 1, wave: 1, fine: true })
      }
    return C
  }

  // ---------------------------------------------------------------- barnacles: SOT and MELF parts settled on a surface (nrm), feeding with tin cirri
  function barnacles(x, y, z, { r = 1.2, n = 8, nrm = Y_UP, seed = 7, s = 1, ...o } = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const N = nrm.clone().normalize()
    const T = Math.abs(N.y) < 0.9 ? new V3().crossVectors(N, Y_UP).normalize() : new V3(1, 0, 0)
    const B = new V3().crossVectors(N, T)
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283
      const d = Math.sqrt(R()) * r
      const sz = (0.18 + R() * 0.22) * s
      const p = new V3(x, y, z).addScaledVector(T, Math.cos(a) * d).addScaledVector(B, Math.sin(a) * d)
      const b = R() * 0.6
      part('tin', GG.cone, segMat(p, p.clone().addScaledVector(N, sz * 0.9), sz), C, { piv: p, b0: b, b1: b + 0.25, bleach: 0.5 })
      const mouth = p.clone().addScaledVector(N, sz * 0.9)
      // the cirri: three tin hairs that breathe out of the mouth
      for (let k = 0; k < 3; k++) {
        const ka = a + (k / 3) * 6.283
        const dir = N.clone().addScaledVector(T, Math.cos(ka) * 0.35).addScaledVector(B, Math.sin(ka) * 0.35).normalize()
        part('tin', GG.box, segMat(mouth, mouth.clone().addScaledVector(dir, sz * 1.1), 0.025 * s + 0.01), C, { piv: mouth, b0: b + 0.2, b1: b + 0.35, mode: 2, mot: [dir.x, dir.z, d, R() * 6.28], mot2: [2.2, 0.9, 0.5, 0], fine: true })
      }
    }
    return C
  }

  // ---------------------------------------------------------------- moss patch (0201 parts) on its own
  function moss(x, y, z, r = 2, n = 60, seed = 3, o = {}) {
    const C = colony(x, y, z, seed, { hero: false, ...o })
    mossAt(C, x, y, z, r / 3.2, n, 2.2)
    return C
  }

  // ---------------------------------------------------------------- hedge: a clipped row of 0402 / 0603 parts and caps along a polyline, budding LEDs
  function hedge(pts, y, { w = 1.3, h = 1.4, seed = 17, owner = 'kernel', ...o } = {}) {
    const R = stream(seed)
    const pal = leds(owner)
    const out = []
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, z0] = pts[i]
      const [x1, z1] = pts[i + 1]
      const L = Math.hypot(x1 - x0, z1 - z0)
      const ry = -Math.atan2(z1 - z0, x1 - x0)
      const nx = -(z1 - z0) / L
      const nz = (x1 - x0) / L
      for (let s = 0; s < L; s += 2.4) {
        const cx = x0 + ((x1 - x0) * s) / L
        const cz = z0 + ((z1 - z0) * s) / L
        const C = colony(cx, y, cz, seed + i * 100 + s, o)
        out.push(C)
        const dx = (x1 - x0) / L
        const dz = (z1 - z0) / L
        const hh0 = h * (0.92 + R() * 0.12)
        part('epoxy', GG.rbox, placeMat(cx + dx * 1.2, y, cz + dz * 1.2, ry, 2.42, hh0, w), C, { piv: new V3(cx + dx * 1.2, y, cz + dz * 1.2), b0: 0, b1: 0.5, col: lin(0.02, 0.05, 0.03), bleach: 0.5 })
        for (let q = 0; q < 34; q++) {
          const lx = R() * 2.4
          const face = R()
          const side = face < 0.6 ? 0 : face < 0.8 ? 1 : -1
          const lz = side ? side * (w / 2 + 0.02) : (R() - 0.5) * w
          const ly = side ? hh0 * (0.25 + R() * 0.7) : hh0
          const px = cx + dx * lx + nx * lz
          const pz = cz + dz * lx + nz * lz
          const cw = 0.2 + R() * 0.16
          const b = 0.35 + R() * 0.5
          const m = side ? placeMat(px, y + ly, pz, ry + (R() - 0.5) * 0.5, cw, cw * 0.55, cw * 0.5, side * 1.4, 0) : placeMat(px, y + ly - 0.04, pz, ry + R() * 3, cw, cw * 0.5, cw * 0.55)
          const r = R()
          part('ceramic', GG.box, m, C, { piv: new V3(px, y + ly, pz), b0: b, b1: b + 0.12, col: r < 0.45 ? CERAMIC[0] : r < 0.75 ? lin(0.03, 0.03, 0.035) : CERAMIC[1], bleach: 0.8, wave: 0.6, fine: true })
          if (!side && R() < 0.16) {
            const tp = new V3(px, y + ly, pz)
            part('led', GG.led, placeMat(tp.x, tp.y, tp.z, 0, 0.13, 0.17, 0.13), C, { piv: tp, b0: b + 0.1, b1: b + 0.2, mode: 3, mot: [R() * 30, 7 + R() * 4, 0, 0], mot2: [0, 0, 0, R() * 6.28], col: pick(R, pal), glow: 1, wave: 1 })
          }
        }
        part('gold', GG.box, placeMat(cx + dx * 1.2, y - 0.03, cz + dz * 1.2, ry, 2.5, 0.06, w + 0.4), C, { b0: 0, b1: 0.05 })
      }
    }
    return out
  }

  // ---------------------------------------------------------------- capacitor stand: electrolytics of mixed heights, saplings among them; vents bulge under stall
  function caps(x, y, z, Rad, seed, o = {}) {
    const C = colony(x, y, z, seed, o)
    const R = stream(seed)
    const n = o.n ?? Math.round(Rad * Rad * 1.1)
    const T = []
    const hMax = o.hMax ?? 6
    for (let tries = 0; T.length < n && tries < n * 14; tries++) {
      const a = R() * 6.283
      const d = Math.sqrt(R()) * Rad
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      const young = R() < 0.3
      const r = (young ? 0.22 + R() * 0.2 : 0.35 + R() * 0.55 * (1 - (d / Rad) * 0.4)) * (o.scale || 1)
      if (T.some((q) => Math.hypot(q.x - px, q.z - pz) < q.r + r + 0.1)) continue
      const h = Math.min(hMax, young ? r * (1.6 + R() * 1.2) : r * (2.2 + R() * 1.6))
      T.push({ x: px, z: pz, r })
      const b = young ? 0.35 + R() * 0.6 : R() * 0.3
      const piv = new V3(px, y, pz)
      const sc = pick(R, SLEEVES)
      const flex = 0.25
      part('sleeve', GG.cyl20, placeMat(px, y + 0.22, pz, 0, r, h, r), C, { piv, b0: b, b1: b + 0.25, col: sc, bleach: 0.35, flex })
      // the crimp groove near the top and the sleeve's printed polarity stripe
      part('sleeve', GG.cyl20, placeMat(px, y + 0.22 + h * 0.84, pz, 0, r * 1.012, h * 0.035, r * 1.012), C, { piv, b0: b, b1: b + 0.25, col: sc.clone().multiplyScalar(0.35), bleach: 0.35, flex })
      const sa = R() * 6.283
      part('sleeve', GG.box, placeMat(px + Math.cos(sa) * r * 0.99, y + 0.22 + h * 0.06, pz + Math.sin(sa) * r * 0.99, -sa, 0.04, h * 0.74, r * 0.42), C, { piv, b0: b, b1: b + 0.25, col: lin(0.55, 0.57, 0.6), bleach: 0.2, flex })
      // the vent top (bulging under stall), its scored cross, the rubber bung
      const tp = new V3(px, y + 0.22 + h, pz)
      part('alu', GG.cyl20, placeMat(tp.x, tp.y, tp.z, 0, r * 0.93, 0.05, r * 0.93), C, { piv, b0: b, b1: b + 0.25, mode: 4, mot: [10, 0, 0, 0], bleach: 0.2, flex })
      for (const ca of [0.785, -0.785]) part('epoxy', GG.box, placeMat(tp.x, tp.y + 0.04, tp.z, ca, r * 1.5, 0.03, 0.05), C, { piv, b0: b, b1: b + 0.25, mode: 4, mot: [10, 0, 0, 0], col: lin(0.02, 0.02, 0.02), flex, fine: true })
      part('epoxy', GG.cyl, placeMat(px, y, pz, 0, r * 0.95, 0.24, r * 0.95), C, { piv, b0: b, b1: b + 0.1, col: lin(0.02, 0.02, 0.022) })
    }
    mossAt(C, x, y, z, Rad * 0.5, Math.round(Rad * 22), 1.6)
    return C
  }

  // ---------------------------------------------------------------- breather: a finned heat sink breathing in a travelling wave, panting under pressure
  // (x, y, z) the centre of its base; w along its fins' row (local x), d the fins' depth, h their height; ry turns it
  function breather(x, y, z, { w = 6, d = 4, h = 3, n = 12, ry = 0, rate = 1.1, depth = 0.45, base = 0.5, seed = 41, ...o } = {}) {
    const C = colony(x, y, z, seed, { tb: -1000, dur: 1, ...o })
    const c = Math.cos(ry)
    const s = Math.sin(ry)
    part('alu', GG.box, placeMat(x, y, z, ry, w, base, d), C, {})
    const ft = Math.min(0.35, (w / n) * 0.42)
    for (let i = 0; i < n; i++) {
      const lx = -w / 2 + ((i + 0.5) / n) * w
      const px = x + lx * c
      const pz = z - lx * s
      const piv = new V3(px, y + base, pz)
      part('alu', GG.box, placeMat(px, y + base, pz, ry, ft, h, d * 0.96), C, { piv, mode: 2, mot: [0, 0, i * 0.9, 0], mot2: [rate, depth, 0, 1], bleach: 0.25 })
    }
    return C
  }

  // ---------------------------------------------------------------- a reef bed: one or two hero heads, then fringe
  // free(x, z, r) -> false keeps a colony off a spot (the district's buildings and roads)
  function reef({ x, z, y = 0, r = 9, seed = 1, hero = 1, owner = 'kernel', free = null, young = 0.16, density = 0.26, pull = null, tb = null, hMax = 7 } = {}) {
    const R = stream(seed * 7.7 + 1)
    const claims = []
    const claim = (px, pz, rr) => {
      if (free && !free(px, pz, rr)) return false
      if (claims.some(([a, b, c]) => Math.hypot(px - a, pz - b) < rr + c)) return false
      claims.push([px, pz, rr])
      return true
    }
    const made = []
    const tbOf = (h) => ({ hero: h, ...(tb != null ? { tb: tb + R() * 30 } : R() < young ? { tb: -40 + R() * 660 } : {}), ...(pull != null ? { pull } : {}) })
    // the hero heads: big staghorn or a tall fan, near the middle
    for (let k = 0, tries = 0; k < hero && tries < 40; tries++) {
      const a = R() * 6.283
      const d = R() * r * 0.3
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      const big = Math.min(hMax, 4.5 + R() * 2.5)
      if (!claim(px, pz, big * 0.38)) continue
      made.push(R() < 0.7 ? staghorn(px, y, pz, big, seed * 31 + k, { owner, thick: 0.068, depth: 4, trunks: 3, ...tbOf(true) }) : fan(px, y, pz, big * 1.4, seed * 31 + k, { owner, ...tbOf(true) }))
      k++
    }
    const want = Math.round(r * r * density)
    for (let j = 0, placed = 0; j < want * 8 && placed < want; j++) {
      const a = R() * 6.283
      const d = Math.sqrt(R()) * r
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d * 0.85
      const core = 1 - d / r
      const rad = 0.8 + core * 1.4
      if (!claim(px, pz, rad)) continue
      placed++
      const k = core > 0.4 ? R() * 0.6 : 0.3 + R() * 0.7
      const sd = seed * 97 + j
      const o = { owner, ...tbOf(false) }
      if (k < 0.22) made.push(staghorn(px, y, pz, Math.min(hMax, (2.4 + R() * 3) * (0.6 + core * 0.6)), sd, o))
      else if (k < 0.34) made.push(fan(px, y, pz, Math.min(hMax * 1.3, (5 + R() * 5) * (0.6 + core * 0.5)), sd, o))
      else if (k < 0.44) made.push(caps(px, y, pz, 1.2 + R() * 1.2, sd, { ...o, scale: 0.7, hMax: hMax * 0.6 }))
      else if (k < 0.68) made.push(tubes(px, y, pz, sd, { ...o, scale: 0.8 + core * 0.5 }))
      else made.push(puffs(px, y, pz, sd, { ...o, n: 4 + Math.floor(R() * 7) }))
    }
    // moss carpets through the bed
    const C = colony(x, y, z, seed * 13 + 5, { hero: false, ...(pull != null ? { pull } : {}), ...(tb != null ? { tb } : {}) })
    for (let k = 0, made = 0; k < 20 && made < Math.max(2, Math.round(r * 0.5)); k++) {
      const a = R() * 6.283
      const d = Math.sqrt(R()) * r * 0.85
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      if (free && !free(px, pz, 1.2)) continue
      mossAt(C, px, y, pz, 0.6, 70, 2.0)
      made++
    }
    return made
  }

  // ---------------------------------------------------------------- bake and drive
  const meshes = []
  const fine = []
  function finish(pull, freeOrigin) {
    U.uLgFreeO.value.set(freeOrigin.x, freeOrigin.z)
    for (const C of colonies) {
      C.pull = C.pullFixed ?? pull(C.x, C.z, C.y)
      for (const g of C.parts) {
        const a = g.attributes.aCol
        for (let i = 0; i < a.count; i++) a.setW(i, C.pull)
      }
    }
    const keys = [...buckets.keys()].sort()
    for (const bk of keys) {
      const { key, tier, geos } = buckets.get(bk)
      const g = mergeGeometries(geos, false)
      if (!g) throw new Error(`board grow: cannot merge ${bk}`)
      g.computeBoundingSphere()
      // the vertex shader moves things about their pivots (droop, sway, bulge); keep the bounds generous
      g.boundingSphere.radius += 6
      const mm = family(key)
      const mesh = new THREE.Mesh(g, mm.m)
      mesh.name = `board:grow:${bk}`
      mesh.matrixAutoUpdate = false
      mesh.castShadow = tier === 'h' && !mm.m.userData.glow
      mesh.receiveShadow = !mm.m.userData.glow
      mesh.customDepthMaterial = mm.depth
      group.add(mesh)
      meshes.push(mesh)
      if (tier === 'f') fine.push(mesh)
    }
    buckets.clear()
    for (const C of colonies) C.parts = null
  }
  const _c = new V3()
  function update(t, sys, camera = null) {
    U.uLgT.value = t
    U.uLgAlarm.value = sys.alarm
    U.uLgAct.value = Number.isFinite(sys.activity) ? sys.activity : 0.6
    for (const m of fine) {
      if (!camera) {
        m.visible = true
        continue
      }
      const s = m.geometry.boundingSphere
      _c.copy(s.center)
      m.visible = camera.position.distanceTo(_c) - s.radius < FINE_FAR
    }
  }
  return {
    U,
    colony,
    staghorn,
    fan,
    tubes,
    puffs,
    brackets,
    anemone,
    barnacles,
    moss,
    hedge,
    caps,
    breather,
    reef,
    mossAt: (x, y, z, r, n, seed = 1) => mossAt(colony(x, y, z, seed, { tb: -1000, dur: 1, hero: false }), x, y, z, r, n),
    finish,
    update,
    meshes,
    tris: () => tris,
    colonies,
  }
}
