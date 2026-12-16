// Beam drawing: everything in this take is line-work traced by a CRT beam.
// Draw collects segments (in width buckets) and black occluder fills under a
// matrix stack; build() turns them into a few LineSegments2 + one fill mesh.
import * as THREE from 'three'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { strokes } from './font.js'

// shared uniforms: the clock (for beam wobble / waves) and the buffer size
export const S = {
  time: { value: 0 },
  res: new THREE.Vector2(1280, 720),
  mats: [],
}

// line widths in px at 720p, by bucket
export const WIDTH = { f: 1.05, t: 1.35, m: 1.7, b: 2.4, x: 3.6 }

export function beamMaterial(px, { wave = false, wob = 1, clip = null, gain = 1 } = {}) {
  const m = new LineMaterial({
    linewidth: px,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: true,
  })
  m.uniforms.resolution.value = S.res
  m.uniforms.uTime = S.time
  m.uniforms.uWob = { value: wob }
  m.uniforms.uGain = { value: gain }
  if (wave) m.defines.KC_WAVE = ''
  m.vertexShader = m.vertexShader
    .replace(
      '#include <fog_pars_vertex>',
      `#include <fog_pars_vertex>
      uniform float uTime;
      uniform float uWob;
      vec3 kcDisp(vec3 p) {
        #ifdef KC_WAVE
          float k = clamp((p.z - 44.0) / 10.0, 0.0, 1.0);
          float ph = p.x * 0.19 - uTime * 1.7 + p.z * 0.83;
          p.y += k * (0.55 * sin(ph) + 0.25 * sin(p.x * 0.47 + uTime * 1.13 - p.z * 0.31) + 0.12 * sin(p.x * 1.3 - uTime * 2.9));
        #endif
        return p;
      }
      vec2 kcWob(vec3 p) {
        return vec2(sin(uTime * 9.1 + p.y * 1.3 + p.x * 0.21), cos(uTime * 7.3 + p.x * 1.1 + p.z * 0.4));
      }`,
    )
    .replace(
      'vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );',
      `vec3 kS = kcDisp(instanceStart);
      vec3 kE = kcDisp(instanceEnd);
      vec4 start = modelViewMatrix * vec4( kS, 1.0 );
      start.xy += kcWob(kS) * uWob * 0.0011 * max(1.0, -start.z);`,
    )
    .replace(
      'vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );',
      `vec4 end = modelViewMatrix * vec4( kE, 1.0 );
      end.xy += kcWob(kE) * uWob * 0.0011 * max(1.0, -end.z);`,
    )
  m.fragmentShader = m.fragmentShader
    .replace('uniform float opacity;', 'uniform float opacity;\nuniform float uGain;')
    .replace(
      'gl_FragColor = vec4( diffuseColor.rgb, alpha );',
      `float kx = abs(vUv.x);
      float prof = exp(-kx * kx * 2.4) * 1.12;
      gl_FragColor = vec4( diffuseColor.rgb * uGain, alpha * prof );`,
    )
  if (clip) {
    m.clippingPlanes = clip
  }
  m.userData.px = px
  S.mats.push(m)
  return m
}

export function setResolution(w, h) {
  S.res.set(w, h)
  const k = h / 720
  for (const m of S.mats) m.linewidth = m.userData.px * k
}

const _v = new THREE.Vector3()
const _e = new THREE.Euler()
const _q = new THREE.Quaternion()
const ONE = new THREE.Vector3(1, 1, 1)

export class Draw {
  constructor() {
    this.m = new THREE.Matrix4()
    this.stack = []
    this.b = {}
    this.fillGeos = []
    this.pts = []
    this.c = [0.3, 1, 0.42]
    this.k = 1
    this.wc = 'm'
    this.dwell = 1.5
  }
  push(mat) {
    this.stack.push(this.m.clone())
    this.m.multiply(mat)
    return this
  }
  at(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
    _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ'))
    return this.push(new THREE.Matrix4().compose(_v.set(x, y, z), _q, ONE.clone().multiplyScalar(s)))
  }
  pop() {
    this.m = this.stack.pop()
    return this
  }
  with(x, y, z, ry, fn) {
    this.at(x, y, z, ry)
    fn()
    return this.pop()
  }
  col(c, k = 1) {
    this.c = c
    this.k = k
    return this
  }
  w(wc) {
    this.wc = wc
    return this
  }
  bucket() {
    return (this.b[this.wc] ||= { p: [], c: [] })
  }
  // one segment; k2 lets the brightness fade along it (afterglow tails)
  seg(ax, ay, az, bx, by, bz, k2) {
    const e = this.m.elements
    const B = this.bucket()
    B.p.push(
      e[0] * ax + e[4] * ay + e[8] * az + e[12], e[1] * ax + e[5] * ay + e[9] * az + e[13], e[2] * ax + e[6] * ay + e[10] * az + e[14],
      e[0] * bx + e[4] * by + e[8] * bz + e[12], e[1] * bx + e[5] * by + e[9] * bz + e[13], e[2] * bx + e[6] * by + e[10] * bz + e[14],
    )
    const k = this.k
    const kb = k2 == null ? k : k2
    B.c.push(this.c[0] * k, this.c[1] * k, this.c[2] * k, this.c[0] * kb, this.c[1] * kb, this.c[2] * kb)
    return this
  }
  line(a, b) {
    return this.seg(a[0], a[1], a[2], b[0], b[1], b[2])
  }
  // polyline of [x,y,z]
  poly(pts, closed = false) {
    for (let i = 0; i + 1 < pts.length; i++) this.line(pts[i], pts[i + 1])
    if (closed && pts.length > 2) this.line(pts[pts.length - 1], pts[0])
    return this
  }
  // dashed straight line
  dash(a, b, on = 0.6, off = 0.4) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    for (let s = 0; s < L; s += on + off) {
      const s1 = Math.min(L, s + on)
      const f0 = s / L
      const f1 = s1 / L
      this.seg(a[0] + (b[0] - a[0]) * f0, a[1] + (b[1] - a[1]) * f0, a[2] + (b[2] - a[2]) * f0, a[0] + (b[0] - a[0]) * f1, a[1] + (b[1] - a[1]) * f1, a[2] + (b[2] - a[2]) * f1)
    }
    return this
  }
  // ---- 2D helpers in the local XY plane (z = local z)
  p2(pts, closed = true, z = 0) {
    return this.poly(pts.map(([x, y]) => [x, y, z]), closed)
  }
  rect(x, y, w, h, z = 0) {
    return this.p2([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, z)
  }
  circle(cx, cy, r, n = 32, z = 0, a0 = 0, a1 = Math.PI * 2) {
    const pts = []
    const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6
    const N = full ? n : n + 1
    for (let i = 0; i < N; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z])
    }
    return this.poly(pts, full)
  }
  // hatch a rectangle in local XY with parallel lines at angle (radians)
  hatch(x0, y0, x1, y1, step, ang = Math.PI / 4, z = 0) {
    const W = x1 - x0
    const H = y1 - y0
    if (Math.abs(ang) < 1e-4) {
      for (let y = y0 + step / 2; y < y1; y += step) this.seg(x0, y, z, x1, y, z)
      return this
    }
    if (Math.abs(ang - Math.PI / 2) < 1e-4) {
      for (let x = x0 + step / 2; x < x1; x += step) this.seg(x, y0, z, x, y1, z)
      return this
    }
    // lines y = tan(ang) * (x - c); march c across
    const t = Math.tan(ang)
    const st = step / Math.abs(Math.sin(ang))
    const cMin = t > 0 ? -H / t : 0
    const cMax = t > 0 ? W : W - H / t
    for (let c = cMin + st / 2; c < cMax; c += st) {
      // clip segment of line through (c,0) with slope t to [0,W]x[0,H]
      let xa = c
      let ya = 0
      let xb = c + H / t
      let yb = H
      const clipX = (x, xo, yo) => yo + (x - xo) * t
      if (xa < 0) { ya = clipX(0, c, 0); xa = 0 }
      if (xa > W) { ya = clipX(W, c, 0); xa = W }
      if (xb < 0) { yb = clipX(0, c, 0); xb = 0 }
      if (xb > W) { yb = clipX(W, c, 0); xb = W }
      if (ya < 0 || ya > H || yb < 0 || yb > H || Math.abs(yb - ya) < 1e-3) continue
      this.seg(x0 + xa, y0 + ya, z, x0 + xb, y0 + yb, z)
    }
    return this
  }
  text(str, x, y, h, align = 'left', z = 0, track = 1) {
    strokes(str, x, y, h, (ax, ay, bx, by) => this.seg(ax, ay, z, bx, by, z), { align, track })
    return this
  }
  // ---- 3D wire solids
  // prism: profile [[x,y],...] in local XY, extruded from z0 to z1; fill = black occluder
  prism(profile, z0, z1, { fill = true, edges = true, sides = true } = {}) {
    if (edges) {
      this.p2(profile, true, z0)
      this.p2(profile, true, z1)
      if (sides) for (const [x, y] of profile) this.seg(x, y, z0, x, y, z1)
      // the beam dwells at every corner: a brighter dot
      if (this.dwell) {
        const k = this.k * this.dwell
        for (const [x, y] of profile) this.dots([[x, y, z0], [x, y, z1]], this.c, k)
      }
    }
    if (fill) {
      const sh = new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y)))
      const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, steps: 1, curveSegments: 1 })
      g.translate(0, 0, z0)
      this.fillGeo(g)
    }
    return this
  }
  box(x0, y0, z0, x1, y1, z1, opts) {
    return this.prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, opts)
  }
  // vertical cylinder wire (rings + a few verticals) at local origin
  cyl(r, y0, y1, { n = 24, rings = 2, verts = 8, fill = true } = {}) {
    for (let i = 0; i < rings; i++) {
      const y = y0 + ((y1 - y0) * i) / Math.max(1, rings - 1)
      this.ring(r, y, n)
    }
    for (let i = 0; i < verts; i++) {
      const a = (i / verts) * Math.PI * 2
      this.seg(Math.cos(a) * r, y0, Math.sin(a) * r, Math.cos(a) * r, y1, Math.sin(a) * r)
    }
    if (fill) {
      const g = new THREE.CylinderGeometry(r, r, y1 - y0, n, 1)
      g.translate(0, (y0 + y1) / 2, 0)
      this.fillGeo(g)
    }
    return this
  }
  ring(r, y, n = 24) {
    const pts = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      pts.push([Math.cos(a) * r, y, Math.sin(a) * r])
    }
    return this.poly(pts, true)
  }
  fillGeo(g) {
    g.applyMatrix4(this.m)
    const ng = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(ng.attributes)) if (k !== 'position') ng.deleteAttribute(k)
    this.fillGeos.push(ng)
    return this
  }
  dots(pts, c = this.c, k = this.k) {
    for (const [x, y, z] of pts) {
      _v.set(x, y, z).applyMatrix4(this.m)
      this.pts.push(_v.x, _v.y, _v.z, c[0] * k, c[1] * k, c[2] * k)
    }
    return this
  }
  // ---- output
  build({ mats = {}, fillMat = null, renderOrder = 0, name = '' } = {}) {
    const g = new THREE.Group()
    g.name = name
    for (const [wc, B] of Object.entries(this.b)) {
      if (!B.p.length) continue
      const geo = new LineSegmentsGeometry()
      geo.setPositions(B.p)
      geo.setColors(B.c)
      const mat = mats[wc] || beamMaterial(WIDTH[wc] || 1.6)
      const l = new LineSegments2(geo, mat)
      l.frustumCulled = false
      l.renderOrder = renderOrder + 1
      g.add(l)
    }
    if (this.fillGeos.length) {
      const geo = mergeGeometries(this.fillGeos)
      const mesh = new THREE.Mesh(geo, fillMat || makeFill())
      mesh.renderOrder = renderOrder
      g.add(mesh)
    }
    if (this.pts.length) {
      const P = new Float32Array(this.pts.length / 2)
      const C = new Float32Array(this.pts.length / 2)
      for (let i = 0, j = 0; i < this.pts.length; i += 6, j += 3) {
        P[j] = this.pts[i]; P[j + 1] = this.pts[i + 1]; P[j + 2] = this.pts[i + 2]
        C[j] = this.pts[i + 3]; C[j + 1] = this.pts[i + 4]; C[j + 2] = this.pts[i + 5]
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3))
      geo.setAttribute('color', new THREE.BufferAttribute(C, 3))
      const pm = new THREE.PointsMaterial({ size: 2.5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true })
      const p = new THREE.Points(geo, pm)
      p.frustumCulled = false
      p.renderOrder = renderOrder + 1
      g.add(p)
    }
    return g
  }
  get segCount() {
    return Object.values(this.b).reduce((s, B) => s + B.p.length / 6, 0)
  }
}

let FILL = null
export function makeFill() {
  return (FILL ||= new THREE.MeshBasicMaterial({ color: 0x000000, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }))
}
