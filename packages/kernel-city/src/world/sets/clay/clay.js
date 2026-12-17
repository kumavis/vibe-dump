// Plasticine Town: the clay itself. One shader patch gives every surface its
// hand-made skin (lumps, thumb presses with fingerprint whorls, modelling-tool
// drags, mottled colour) from its world position, so merged geometry needs no
// UVs. The Kit collects static parts per material bucket and merges them.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json'

// ------------------------------------------------------------------ shader
const NOISE = /* glsl */ `
varying vec3 vClayW;
uniform float clayAmp;
float c_h13(vec3 p3){ p3 = fract(p3*.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
vec3 c_h33(vec3 p3){ p3 = fract(p3*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yxz+33.33); return fract((p3.xxy+p3.yxx)*p3.zyx); }
float c_vn(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(c_h13(i),c_h13(i+vec3(1,0,0)),f.x),mix(c_h13(i+vec3(0,1,0)),c_h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(c_h13(i+vec3(0,0,1)),c_h13(i+vec3(1,0,1)),f.x),mix(c_h13(i+vec3(0,1,1)),c_h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float clayH(vec3 p, float fine){
#ifdef CLAY_WOOL
  return 0.05*c_vn(p*6.0) + 0.03*c_vn(p*17.0) + fine*0.012*c_vn(p*48.0);
#else
  // scaled for a miniature: a 6 m house is an 8 cm model, so a thumb is a metre wide
  float h = 0.08*c_vn(p*0.35) + 0.02*c_vn(p*1.2+3.1) + fine*0.003*c_vn(p*9.0);
  // thumb smears: oval presses dragged along a hashed direction, each with a whorl of ridges
  vec3 cp = p/2.6;
  for (int k = 0; k < 2; k++) {
    vec3 cf = floor(cp + vec3(float(k)*0.5));
    vec3 r = c_h33(cf + float(k)*41.0);
    if (r.x > 0.2) {
      vec3 c = (cf + 0.25 + 0.5*c_h33(cf+17.3+float(k)*9.0))*2.6 - vec3(float(k)*1.3);
      vec3 d = p - c;
      vec3 dir = normalize(c_h33(cf+3.7+float(k)*5.0)-0.5);
      float rad = 0.45 + 0.35*r.y;
      // stretched 2:1 along the smear
      vec3 dd = d - 0.5*dot(d, dir)*dir;
      float q = length(dd)/rad;
      float m = 1.0 - smoothstep(0.35, 1.0, q);
      // the lip pushed up at the leading end of the smear
      float lead = smoothstep(0.6, 1.1, q)*(1.0-smoothstep(1.1, 1.5, q))*max(0.0, dot(normalize(d+1e-4), dir));
      h -= 0.05*(rad/0.6)*m*m;
      h += 0.012*lead;
      h += fine*0.0025*sin(length(dd)*160.0 + r.z*6.0)*m;
    }
  }
  // modelling-tool drags: broad strokes of a loop tool, a few parallel grooves each
  vec3 tp = p/4.0; vec3 ti = floor(tp); vec3 tr = c_h33(ti+5.7);
  if (tr.x > 0.4) {
    vec3 c = (ti+0.5)*4.0; vec3 dir = normalize(c_h33(ti+2.2)-0.5); vec3 d = p-c;
    float al = dot(d, dir); float ac = length(d - al*dir);
    float mk = (1.0-smoothstep(0.6, 1.4, abs(al)))*(1.0-smoothstep(0.12, 0.3, ac));
    h -= 0.012*mk*(0.55+0.45*sin(ac*70.0));
  }
  return h;
#endif
}
`

let _uid = 0
function patch(mat, { amp = 1, local = false, wool = false, mottle = 0.1 } = {}) {
  const key = `clay${amp}|${local}|${wool}|${mottle}|${_uid++}`
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.clayAmp = { value: amp }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClayW;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        {
          vec4 cw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            cw = instanceMatrix * cw;
          #endif
          ${local ? 'vClayW = cw.xyz;' : 'vClayW = (modelMatrix * cw).xyz;'}
        }`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${wool ? '#define CLAY_WOOL\n' : ''}${NOISE}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float clayPix = length(fwidth(vClayW));
        float clayFine = 1.0 - smoothstep(0.004, 0.02, clayPix);
        float clayH0 = clayH(vClayW, clayFine);
        {
          float mott = c_vn(vClayW*1.3+7.0) - 0.5;
          float streak = c_vn(vec3(vClayW.x*0.6, vClayW.y*3.5, vClayW.z*0.6)) - 0.5;
          diffuseColor.rgb *= 1.0 + ${mottle.toFixed(3)}*(mott + 0.6*streak);
          diffuseColor.rgb *= 1.0 + clamp(clayH0 - 0.03, -0.06, 0.0)*2.6;
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + 0.12*(c_vn(vClayW*2.1)-0.5), 0.04, 1.0);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          float e = 0.004;
          vec3 g = vec3(clayH(vClayW+vec3(e,0.,0.), clayFine) - clayH0,
                        clayH(vClayW+vec3(0.,e,0.), clayFine) - clayH0,
                        clayH(vClayW+vec3(0.,0.,e), clayFine) - clayH0) / e;
          vec3 gv = (viewMatrix * vec4(g, 0.0)).xyz;
          normal = normalize(normal - clayAmp*(gv - dot(gv, normal)*normal));
        }`,
      )
  }
  mat.customProgramCacheKey = () => key
  return mat
}

export function makeMaterials() {
  const matte = patch(
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.66, metalness: 0, sheen: 0.45, sheenRoughness: 0.55, sheenColor: new THREE.Color('#fff1e4') }),
  )
  const matteLocal = patch(
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.66, metalness: 0, sheen: 0.45, sheenRoughness: 0.55, sheenColor: new THREE.Color('#fff1e4') }),
    { local: true },
  )
  // the one glossy clay in town: deleted / error / privilege
  const gloss = patch(
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.2, sheenColor: new THREE.Color('#ffd0dc') }),
    { amp: 0.6, mottle: 0.05 },
  )
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.6, 1.5, 1.3), fog: true })
  const wool = patch(new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: 1, transparent: false }), { amp: 1.4, wool: true, mottle: 0.04 })
  const backdrop = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  return { matte, matteLocal, gloss, glow, wool, backdrop, patch }
}

// ------------------------------------------------------------------ js noise
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}
function h3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
export function vn3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  let fx = x - ix, fy = y - iy, fz = z - iz
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz)
  const L = (a, b, t) => a + (b - a) * t
  return L(
    L(L(h3(ix, iy, iz), h3(ix + 1, iy, iz), fx), L(h3(ix, iy + 1, iz), h3(ix + 1, iy + 1, iz), fx), fy),
    L(L(h3(ix, iy, iz + 1), h3(ix + 1, iy, iz + 1), fx), L(h3(ix, iy + 1, iz + 1), h3(ix + 1, iy + 1, iz + 1), fx), fy),
    fz,
  )
}

// ------------------------------------------------------------------ primitives (base at y = 0 unless noted)
export function RB(w, h, d, r = 0.3, seg = 3) {
  const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))
  g.translate(0, h / 2, 0)
  return g
}
// a lathed post/disc/drum with rounded rims
export function PILL(rTop, rBot, h, round = 0.2, seg = 20) {
  const rr = Math.min(round, h / 2 - 1e-3, rTop - 1e-3, rBot - 1e-3)
  const pts = [new THREE.Vector2(0, 0)]
  const arc = (cx, cy, a0, a1) => {
    for (let i = 0; i <= 4; i++) {
      const a = a0 + ((a1 - a0) * i) / 4
      pts.push(new THREE.Vector2(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr))
    }
  }
  arc(rBot - rr, rr, -Math.PI / 2, 0)
  arc(rTop - rr, h - rr, 0, Math.PI / 2)
  pts.push(new THREE.Vector2(0, h))
  return new THREE.LatheGeometry(pts, seg)
}
// a flat disc facing +z (sign blank), centred
export function DISC(r, t = 0.18, seg = 28) {
  const g = PILL(r, r, t, t * 0.45, seg)
  g.translate(0, -t / 2, 0)
  g.rotateX(Math.PI / 2)
  return g
}
export function BALL(r, ws = 14, hs = 10) {
  return new THREE.SphereGeometry(r, ws, hs)
}
export function SNAKE(pts, r, { seg, radial = 8, caps = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))))
  const n = seg || Math.max(8, Math.ceil(curve.getLength() / (r * 2.2)))
  const tube = new THREE.TubeGeometry(curve, Math.min(n, 220), r, radial, false)
  if (!caps) return tube
  const a = curve.getPoint(0), b = curve.getPoint(1)
  const c0 = BALL(r, radial, 6).translate(a.x, a.y, a.z)
  const c1 = BALL(r, radial, 6).translate(b.x, b.y, b.z)
  return merge([tube, c0, c1])
}
// points along a sagging string from a to b
export function sag(a, b, droop, n = 12) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    out.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - droop * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t))
  }
  return out
}
// gable roof: ridge along x, centred in z, base at y=0
export function GABLE(w, h, d, bev = 0.22) {
  const s = new THREE.Shape()
  s.moveTo(-d / 2, 0)
  s.lineTo(d / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 4 })
  g.translate(0, 0, -(w - 2 * bev) / 2)
  g.rotateY(Math.PI / 2)
  return g
}
// arched slab facing +z (doors, windows), base y=0, centred x, back at z=0
export function ARCH(w, h, t = 0.2, bev = 0.06) {
  const r = w / 2
  const s = new THREE.Shape()
  s.moveTo(-r, 0)
  s.lineTo(r, 0)
  s.lineTo(r, h - r)
  s.absarc(0, h - r, r, 0, Math.PI, false)
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 10 })
}
export function GEAR(r, teeth, t, hole = 0.3) {
  const s = new THREE.Shape()
  const n = teeth * 4
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = i % 4
    const rr = k === 1 || k === 2 ? r : r * 0.84
    const p = [Math.cos(a) * rr, Math.sin(a) * rr]
    if (i === 0) s.moveTo(...p)
    else s.lineTo(...p)
  }
  const hp = new THREE.Path()
  hp.absarc(0, 0, r * hole, 0, Math.PI * 2, true)
  s.holes.push(hp)
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.25, bevelSize: r * 0.04, bevelSegments: 3, curveSegments: 6 })
  g.translate(0, 0, -t / 2)
  return g
}
let _font
export function TEXT(str, size, depth, { bevel = 0.3, center = true } = {}) {
  _font ||= new FontLoader().parse(fontJson)
  const g = new TextGeometry(str, {
    font: _font,
    size,
    height: depth,
    curveSegments: 5,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: size * 0.05 * bevel * 3,
    bevelSegments: 3,
  })
  g.computeBoundingBox()
  const b = g.boundingBox
  if (center) g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, 0)
  return g
}

export function merge(list) {
  const clean = list.map((g) => {
    let x = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(x.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color' && k !== 'uv') x.deleteAttribute(k)
    if (!x.attributes.uv) x.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((x.attributes.position.count) * 2), 2))
    return x
  })
  const hasColor = clean.some((g) => g.attributes.color)
  if (hasColor)
    for (const g of clean)
      if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3))
  return mergeGeometries(clean)
}

// ------------------------------------------------------------------ kit
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _v = new THREE.Vector3()
const _s = new THREE.Vector3()
const _c = new THREE.Color()
export function mat4({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = {}) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
}

export class Kit {
  constructor() {
    this.buckets = new Map()
    this.stack = [new THREE.Matrix4()]
    this.n = 0
    this.groundAt = () => -1e9
  }
  push(o) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(mat4(o)))
  }
  pop() {
    this.stack.pop()
  }
  // add a part. o: transform, mat bucket, wonk (metres), lean, jit (colour jitter), ao (contact darkening)
  put(geo, color, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const pos = g.attributes.position
    const seed = (this.n++ * 7.13) % 1000
    if (o.wonk) {
      const w = o.wonk, f = o.wonkFreq ?? 0.35
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
        pos.setXYZ(
          i,
          x + w * (vn3(x * f + seed, y * f, z * f) - 0.5) * 2 + (o.lean || 0) * y,
          y + w * 0.6 * (vn3(x * f, y * f + seed, z * f + 3.3) - 0.5) * 2,
          z + w * (vn3(x * f + 5.1, y * f, z * f + seed) - 0.5) * 2,
        )
      }
    } else if (o.lean) {
      for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) + o.lean * pos.getY(i))
    }
    const M = this.stack[this.stack.length - 1].clone().multiply(mat4(o))
    g.applyMatrix4(M)
    // colour, jittered like hand-mixed batches, darkened where it meets the ground
    const base = new THREE.Color(color)
    const j = o.jit ?? 0.05
    if (j) {
      const hsl = {}
      base.getHSL(hsl)
      base.setHSL(hsl.h + (hash(seed + 1) - 0.5) * j * 0.3, hsl.s * (1 + (hash(seed + 2) - 0.5) * j * 2), hsl.l * (1 + (hash(seed + 3) - 0.5) * j * 2))
    }
    const cols = new Float32Array(pos.count * 3)
    const ao = o.ao ?? true
    for (let i = 0; i < pos.count; i++) {
      let k = 1
      if (ao) {
        const gy = this.groundAt(pos.getX(i), pos.getZ(i))
        const dy = pos.getY(i) - gy
        if (dy > -0.5) k = 0.62 + 0.38 * Math.min(1, Math.max(0, dy / 1.6)) ** 0.7
      }
      cols[i * 3] = base.r * k
      cols[i * 3 + 1] = base.g * k
      cols[i * 3 + 2] = base.b * k
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3))
    const key = o.mat || 'matte'
    if (!this.buckets.has(key)) this.buckets.set(key, [])
    this.buckets.get(key).push(g)
    return g
  }
  build(materials, root) {
    const meshes = {}
    for (const [key, list] of this.buckets) {
      // keep each merged buffer reasonably sized
      const chunks = []
      let cur = [], count = 0
      for (const g of list) {
        cur.push(g)
        count += g.attributes.position.count
        if (count > 600000) {
          chunks.push(cur)
          cur = []
          count = 0
        }
      }
      if (cur.length) chunks.push(cur)
      for (const c of chunks) {
        const m = new THREE.Mesh(mergeGeometries(c), materials[key])
        m.castShadow = key !== 'glow' && key !== 'backdrop'
        m.receiveShadow = key !== 'glow' && key !== 'backdrop'
        root.add(m)
        ;(meshes[key] ||= []).push(m)
      }
    }
    return meshes
  }
}
