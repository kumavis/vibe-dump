// MOTHERBOARD TOWN, the film city (?world=board): the shared kit.
//
// Materials and part helpers come from the set lab's Motherboard Town take
// (world/sets/pcb/kit.js), imported, never copied. This file adds what the
// film city needs on top:
//
//   boardMaterials()       the pcb take's materials + the living board's own
//                          (creature metals, petals, sleeves, vines, moss, LEDs),
//                          one shared set per city
//   Pool                   a fixed-index instanced pool, packed on flush (port of
//                          the overgrowth take's pool.js), with a per-frame
//                          push region for things whose count varies
//   GEO                    unit part geometries standing on their base (+Y), so
//                          a scale of 0..1 is growth
//   compose, rodM, segM, dirM, placeM, basisM      matrix helpers
//   stream(seed), smooth, clamp01, frac, lerp      deterministic maths
//   BOARD                  the board's levels at the film layout (city/layout.js)
//
// Determinism: nothing here reads a clock or Math.random; every scatter is hash().
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Y, Z, XW } from '../city/layout.js'
import { hash, lin, materials, weaveTexture, fr4Mat } from '../sets/pcb/kit.js'

export { hash, lin, fr4Mat }
export { Build, G, mat, trace, offsetLine, polyLen, polyAt, Atlas, FONTS, decal, slab, weaveTexture, lcdCanvas, sevenSeg, studio, cuttingMat } from '../sets/pcb/kit.js'

// ---------------------------------------------------------------- maths
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const frac = (x) => x - Math.floor(x)
export const lerp = (a, b, k) => a + (b - a) * k
// smoothstep; a mark at +-Infinity ("not yet" / "long ago") is a step
export const smooth = (a, b, x) => {
  if (!isFinite(a) || !isFinite(b) || b === a) return x >= a ? 1 : 0
  const k = clamp01((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
// a seeded stream of numbers in [0, 1)
export function stream(seed) {
  let i = 0
  return () => hash(seed * 13.37 + i++ * 1.7331 + 0.5)
}

// ---------------------------------------------------------------- the board at the film layout
// The film city's levels (city/layout.js) read as boards:
//   card   the navy daughter card (user space): top at Y.heights, cut edge on Z.edge
//   main   the green motherboard (kernel, upper Undercliff): top at Y.upper
//   lower  the motherboard's lower tier (lower Undercliff): top at Y.lower, from Z.step
//   quay   the plated front edge strip where hardware moors: Y.quay, from Z.quay
//   bench  the cutting mat (the film's sea and everything beyond): Y.sea, from Z.water
export const BOARD = {
  card: { top: Y.heights, thick: 4, edge: Z.edge, back: Z.back, x: XW },
  main: { top: Y.upper, z0: Z.edge, z1: Z.step },
  lower: { top: Y.lower, z0: Z.step, z1: Z.quay },
  quay: { top: Y.quay, z0: Z.quay, z1: Z.water },
  bench: { top: Y.sea, z0: Z.water },
  XW,
}
// Red is reserved: deleted, error, privilege. These are the only reds.
export const RED = { led: lin(3.4, 0.1, 0.16), soft: lin(1.6, 0.06, 0.09), slip: lin(0.62, 0.025, 0.035) }

// ---------------------------------------------------------------- materials
let _M = null
// One set per city (the board's own and the pcb take's, by the same names).
// Glow materials carry userData.glow (no shadows, never lit).
export function boardMaterials() {
  if (_M) return _M
  const weave = weaveTexture()
  weave.repeat.set(1 / 3, 1 / 3)
  const M = materials(weave)
  M.weave = weave
  const glow = (c = 0xffffff) => {
    const m = new THREE.MeshBasicMaterial({ color: c })
    m.userData.glow = true
    return m
  }
  const std = (o) => new THREE.MeshStandardMaterial(o)
  const phys = (o) => new THREE.MeshPhysicalMaterial(o)
  Object.assign(M, {
    // creatures
    shell: std({ color: '#a9acb0', metalness: 1, roughness: 0.44 }), // nickel TO-can domes
    leg: std({ color: '#8e8a82', metalness: 1, roughness: 0.56 }), // bent wire legs, stalks
    stalk: std({ color: '#8e8a82', metalness: 1, roughness: 0.42 }),
    // growth
    petal: std({ color: '#e2ad58', metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), // spring-contact petals (instance colour: gold, copper, tin)
    sleeveI: phys({ color: '#ffffff', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }), // capacitor sleeves (instance colour)
    paperI: std({ color: '#ffffff', roughness: 0.85 }), // log pages (instance colour: cream, red slip)
    vine: phys({ color: '#b5532a', metalness: 0.9, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1 }), // enamelled copper
    flex: phys({ color: '#c9861c', roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide }), // kapton / green-flex leaves (instance colour)
    moss: std({ color: '#c9a777', roughness: 0.6 }), // 0201 moss (instance colour)
    dust: std({ color: '#4b4740', roughness: 1 }),
    // LEDs, eyes, weld tips, packets: HDR instance colours, bloom only above ~1.8
    eye: glow(),
    led: glow(),
    // skin: plan statics a district has not replaced
    skinBody: std({ color: '#141518', roughness: 0.45, vertexColors: true }),
    skinTop: std({ color: '#26282c', roughness: 0.6 }),
    skinLid: std({ color: '#b4b8bd', metalness: 1, roughness: 0.32 }),
  })
  // the skin keeps a breath of the plan's vertex tint as grey variation (never its hue)
  greyVertexTint(M.skinBody, 0.55, 0.9)
  _M = M
  return M
}
// vertex colours as luminance only: diffuse *= lo + hi * lum(vcol)
export function greyVertexTint(m, lo, hi) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <color_fragment>',
      `#if defined( USE_COLOR_ALPHA )
  diffuseColor *= vec4(vec3(${lo.toFixed(3)} + ${hi.toFixed(3)} * dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722))), vColor.a);
#elif defined( USE_COLOR )
  diffuseColor.rgb *= ${lo.toFixed(3)} + ${hi.toFixed(3)} * dot(vColor, vec3(0.2126, 0.7152, 0.0722));
#endif`,
    )
  }
  m.customProgramCacheKey = () => `boardGrey|${lo}|${hi}`
  return m
}
// a board edge in section, mapped by world height: FR4 core, copper planes,
// solder mask skins top and bottom (for any wall that has no UVs: the plan's
// terrace risers and the card's cut edge). planes: y values of copper layers.
export function sectionMat({ mask = '#1f6e45', top = 0, bottom = -1e4, planes = [] } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72 })
  const P = (planes.length ? planes : [1e9]).slice(0, 8)
  const N = P.length
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMask = { value: new THREE.Color(mask) }
    sh.uniforms.uTopY = { value: top }
    sh.uniforms.uBotY = { value: bottom }
    sh.uniforms.uPlanes = { value: P }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSecW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSecW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSecW;\nuniform vec3 uMask;\nuniform float uTopY, uBotY;\nuniform float uPlanes[${N}];`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  {
    vec3 core = vec3(0.18, 0.16, 0.085);
    float fib = 0.5 + 0.5 * sin(vSecW.y * 9.0 + sin(vSecW.x * 0.7 + vSecW.z * 0.7) * 1.3);
    vec3 c = core * (0.85 + 0.25 * fib);
    for (int i = 0; i < ${N}; i++) c = mix(c, vec3(0.62, 0.3, 0.12), step(abs(vSecW.y - uPlanes[i]), 0.12));
    c = mix(c, uMask * 0.8, step(uTopY - 0.35, vSecW.y) + step(vSecW.y, uBotY + 0.35));
    diffuseColor.rgb = c;
  }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = 0.7;')
  }
  m.customProgramCacheKey = () => `boardSection|${mask}|${top}|${bottom}|${P.join(',')}`
  return m
}

// ---------------------------------------------------------------- instanced pools
// One InstancedMesh per part type, shared by every district and creature.
//   alloc(k)          reserve k fixed slots at build time -> first index
//   put(i, L, C?, c?) write slot i this frame (world = C x L), colour c (THREE.Color)
//   push(L, C?, c?)   append a transient instance for this frame only
//   begin() / flush() a frame: slots not written since begin() are hidden; written
//                     slots with a zero scale are hidden too; packed in index order
// Hidden or ungrown instances cost nothing to draw. Deterministic: packing is by index.
const _W = new THREE.Matrix4()
export class Pool {
  constructor(name, geo, material, cap, { shadow = true, color = false, dyn = 0 } = {}) {
    this.cap = cap + dyn
    const m = new THREE.InstancedMesh(geo, material, this.cap)
    m.name = `board:pool:${name}`
    m.castShadow = shadow && !material.userData?.glow
    m.receiveShadow = !material.userData?.glow
    m.frustumCulled = false
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    m.count = 0
    if (color) {
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 3).fill(1), 3)
      m.instanceColor.setUsage(THREE.DynamicDrawUsage)
      this.cstage = new Float32Array(this.cap * 3).fill(1)
    }
    this.mesh = m
    this.name = name
    this.stage = new Float32Array(this.cap * 16)
    this.stamp = new Int32Array(this.cap)
    this.frame = 1
    this.nFixed = 0
    this.fixedCap = cap
    this.nDyn = 0
  }
  alloc(k = 1) {
    const i = this.nFixed
    this.nFixed += k
    if (this.nFixed > this.fixedCap) throw new Error(`board pool ${this.name} full (${this.fixedCap})`)
    return i
  }
  begin() {
    this.frame++
    this.nDyn = 0
  }
  put(i, L, C = null, c = null) {
    if (C) _W.multiplyMatrices(C, L)
    else _W.copy(L)
    _W.toArray(this.stage, i * 16)
    this.stamp[i] = this.frame
    if (c && this.cstage) {
      this.cstage[i * 3] = c.r
      this.cstage[i * 3 + 1] = c.g
      this.cstage[i * 3 + 2] = c.b
    }
  }
  push(L, C = null, c = null) {
    const i = this.fixedCap + this.nDyn
    if (i >= this.cap) return -1
    this.nDyn++
    this.put(i, L, C, c)
    return i
  }
  flush() {
    const S = this.stage
    const D = this.mesh.instanceMatrix.array
    const CS = this.cstage
    const CD = this.mesh.instanceColor?.array
    let n = 0
    const scan = (i0, i1) => {
      for (let i = i0; i < i1; i++) {
        if (this.stamp[i] !== this.frame) continue
        const o = i * 16
        if ((S[o] === 0 && S[o + 1] === 0 && S[o + 2] === 0) || (S[o + 4] === 0 && S[o + 5] === 0 && S[o + 6] === 0) || (S[o + 8] === 0 && S[o + 9] === 0 && S[o + 10] === 0)) continue
        D.set(S.subarray(o, o + 16), n * 16)
        if (CD) {
          CD[n * 3] = CS[i * 3]
          CD[n * 3 + 1] = CS[i * 3 + 1]
          CD[n * 3 + 2] = CS[i * 3 + 2]
        }
        n++
      }
    }
    scan(0, this.nFixed)
    scan(this.fixedCap, this.fixedCap + this.nDyn)
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
    if (CD) this.mesh.instanceColor.needsUpdate = true
    return n
  }
  tris() {
    const g = this.mesh.geometry
    return ((g.index ? g.index.count : g.attributes.position.count) / 3) * this.mesh.count
  }
}

// ---------------------------------------------------------------- unit part geometry (standing on the origin, +Y up)
const up = (g) => g.translate(0, 0.5, 0)
const flat = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)))
export const ZERO = new THREE.Matrix4().makeScale(0, 0, 0)
export const GEO = {
  box: up(new THREE.BoxGeometry(1, 1, 1)),
  rbox: up(new RoundedBoxGeometry(1, 1, 1, 1, 0.14)),
  cbox: new THREE.BoxGeometry(1, 1, 1), // centred (rods: rodM)
  crbox: new RoundedBoxGeometry(1, 1, 1, 1, 0.12), // centred rounded (creature bodies; 1 segment: ~400 of them cast shadows)
  cyl: up(new THREE.CylinderGeometry(1, 1, 1, 12, 1, false)),
  cyl20: up(new THREE.CylinderGeometry(1, 1, 1, 20, 1, false)),
  ccyl: new THREE.CylinderGeometry(1, 1, 1, 16, 1, false), // centred
  tube: up(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true)),
  taper: up(new THREE.CylinderGeometry(0.62, 1, 1, 6, 1, true)),
  sphere: new THREE.SphereGeometry(1, 8, 6),
  lowSphere: new THREE.IcosahedronGeometry(1, 0),
  hemi: new THREE.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), // creature domes
  disc: new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2),
  halo: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
  // a 5 mm LED: barrel and domed lens (radius 1, height ~1.9)
  led: flat([up(new THREE.CylinderGeometry(1, 1.08, 0.9, 10, 1, true)), new THREE.SphereGeometry(1, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.9, 0)]),
  // a TO-5 can: flange, barrel, domed top, index tab (radius 1)
  can: flat([
    up(new THREE.CylinderGeometry(1.18, 1.18, 0.14, 16, 1, false)),
    new THREE.CylinderGeometry(1, 1, 0.8, 16, 1, true).translate(0, 0.54, 0),
    new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1).translate(0, 0.94, 0),
    new THREE.BoxGeometry(0.28, 0.12, 0.34).translate(0, 0.06, 1.3),
  ]),
  // a bent wire leg along +x: hip at the origin, knee up and out, foot at (0.62, -0.45)
  leg: (() => {
    const parts = []
    const seg = (a, c, r) => {
      const g = new THREE.BoxGeometry(1, 1, 1)
      const dx = c[0] - a[0]
      const dy = c[1] - a[1]
      g.scale(Math.hypot(dx, dy) + r, r, r)
      g.rotateZ(Math.atan2(dy, dx))
      g.translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0)
      parts.push(g)
    }
    seg([0, 0], [0.3, 0.2], 0.075)
    seg([0.3, 0.2], [0.6, -0.42], 0.06)
    parts.push(new THREE.BoxGeometry(0.16, 0.05, 0.11).translate(0.62, -0.43, 0))
    return flat(parts)
  })(),
  // a spring-contact petal: a curved leaf, pivot at its base, length 1 along +Y
  petal: (() => {
    const s = new THREE.Shape()
    s.moveTo(-0.08, 0)
    s.bezierCurveTo(-0.34, 0.3, -0.3, 0.8, 0, 1)
    s.bezierCurveTo(0.3, 0.8, 0.34, 0.3, 0.08, 0)
    s.closePath()
    const g = new THREE.ShapeGeometry(s, 6)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getY(i) * p.getY(i) * 0.32 - p.getX(i) * p.getX(i) * 0.8)
    g.computeVertexNormals()
    return g
  })(),
  // a flex leaf: a kapton blade on a short stem, pivot at the stem
  leaf: (() => {
    const s = new THREE.Shape()
    s.moveTo(-0.04, 0)
    s.lineTo(-0.05, 0.18)
    s.bezierCurveTo(-0.5, 0.35, -0.42, 0.85, 0, 1)
    s.bezierCurveTo(0.42, 0.85, 0.5, 0.35, 0.05, 0.18)
    s.lineTo(0.04, 0)
    s.closePath()
    const g = new THREE.ShapeGeometry(s, 8)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.35 - p.getY(i) * p.getY(i) * 0.18)
    g.computeVertexNormals()
    return g
  })(),
}

// ---------------------------------------------------------------- matrices
const _v = new THREE.Vector3()
const _s = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _q2 = new THREE.Quaternion()
const _e = new THREE.Euler()
const _d = new THREE.Vector3()
const _b = new THREE.Matrix4()
export const UP = new THREE.Vector3(0, 1, 0)
// translate, turn (YXZ), scale
export function compose(out, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return out.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz))
}
// a centred unit part (GEO.cbox) as a rod from a to b, r thick
export function rodM(out, a, b, r) {
  _d.subVectors(b, a)
  const L = _d.length() || 1e-4
  _q.setFromUnitVectors(UP, _d.multiplyScalar(1 / L))
  return out.compose(_v.addVectors(a, b).multiplyScalar(0.5), _q, _s.set(r, L, r))
}
// a base-anchored part from p0 towards p1 (its +Y), radius r, grown s of the way
export function segM(out, p0, p1, r, s = 1, rz = r) {
  _d.subVectors(p1, p0)
  const L = _d.length()
  if (L < 1e-6 || s <= 0) return out.copy(ZERO)
  _q.setFromUnitVectors(UP, _d.multiplyScalar(1 / L))
  return out.compose(p0, _q, _s.set(r, L * s, rz))
}
// a base-anchored part at p with its +Y along dir, scaled, spun about its axis
export function dirM(out, p, dir, sx, sy, sz, spin = 0) {
  if (sy <= 0) return out.copy(ZERO)
  _d.copy(dir).normalize()
  _q.setFromUnitVectors(UP, _d)
  if (spin) _q.multiply(_q2.setFromAxisAngle(UP, spin))
  return out.compose(_v.copy(p), _q, _s.set(sx, sy, sz))
}
// an upright part at (x, y, z) turned ry, scaled (zero if not grown)
export function placeM(out, x, y, z, ry, sx, sy, sz, rx = 0, rz = 0) {
  if (sy <= 0 || sx <= 0) return out.copy(ZERO)
  return compose(out, x, y, z, ry, rx, rz, sx, sy, sz)
}
export function basisM(out, p, X, Yv, Zv, sx, sy, sz) {
  if (sy <= 0) return out.copy(ZERO)
  _b.makeBasis(X, Yv, Zv)
  _q.setFromRotationMatrix(_b)
  return out.compose(_v.copy(p), _q, _s.set(sx, sy, sz))
}
