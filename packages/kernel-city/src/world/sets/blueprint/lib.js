// Blueprint Cutaway: drawing kit. Line batches (fat screen-space lines, one
// draw call per pen), merged solids, a text atlas with fixed plates and
// billboarded callouts, and the paper shaders (grid sheet, section hatching,
// water hatching, the cyanotype print pass).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'

// ---------------------------------------------------------------- palette
export const PAL = {
  night: '#0a2850', // beyond the sheet
  sheet: '#16467f', // the cyanotype paper
  gridMinor: '#2a5c9c',
  gridMajor: '#4b7cbc',
  fill: '#3570b4', // solids, top-lit
  fillDeep: '#24578f', // interiors, kernel masonry
  fillPale: '#5d93cf', // glass, paper, highlights
  earth: '#1d4e8a',
  water: '#123f78',
  white: '#f3f8ff',
  pale: '#a8c8f0',
  dim: '#6f9bd2',
  red: '#ff4a3d', // the one alarm: red pencil revisions (deleted / error / privilege)
}

export const FONT = {
  tech: '"Avenir Next Condensed", "DIN Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif',
  techW: '"Avenir Next", "DIN Alternate", "Helvetica Neue", Arial, sans-serif',
  mono: 'Menlo, "SF Mono", Monaco, "Courier New", monospace',
  hand: '"Marker Felt", "Chalkboard SE", "Bradley Hand", "Comic Sans MS", cursive',
}

// deterministic noise
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const V3 = (a) => (a.isVector3 ? a : new THREE.Vector3(a[0], a[1], a[2]))

// ---------------------------------------------------------------- line pens
export class Pen {
  constructor() {
    this.p = []
  }
  seg(a, b) {
    a = V3(a)
    b = V3(b)
    this.p.push(a.x, a.y, a.z, b.x, b.y, b.z)
    return this
  }
  poly(pts, closed = false) {
    for (let i = 0; i < pts.length - 1; i++) this.seg(pts[i], pts[i + 1])
    if (closed) this.seg(pts[pts.length - 1], pts[0])
    return this
  }
  rect(c, w, h, right, up) {
    c = V3(c)
    const r = V3(right).clone().multiplyScalar(w / 2)
    const u = V3(up).clone().multiplyScalar(h / 2)
    const pts = [c.clone().sub(r).sub(u), c.clone().add(r).sub(u), c.clone().add(r).add(u), c.clone().sub(r).add(u)]
    return this.poly(pts, true)
  }
  // dashed (pattern alternating on/off lengths)
  dash(a, b, pattern = [1, 0.6]) {
    a = V3(a).clone()
    b = V3(b)
    const d = b.clone().sub(a)
    const L = d.length()
    d.normalize()
    let s = 0
    let i = 0
    while (s < L) {
      const len = pattern[i % pattern.length]
      const e = Math.min(L, s + len)
      if (i % 2 === 0) this.seg(a.clone().addScaledVector(d, s), a.clone().addScaledVector(d, e))
      s = e
      i++
    }
    return this
  }
  centre(a, b) {
    return this.dash(a, b, [2.4, 0.35, 0.3, 0.35])
  }
  circle(c, r, n = 48, axis = 'y', closed = true, a0 = 0, a1 = Math.PI * 2) {
    c = V3(c)
    const pts = []
    const N = closed ? n : n + 1
    for (let i = 0; i < N; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      const ca = Math.cos(a) * r
      const sa = Math.sin(a) * r
      if (axis === 'y') pts.push([c.x + ca, c.y, c.z + sa])
      else if (axis === 'z') pts.push([c.x + ca, c.y + sa, c.z])
      else pts.push([c.x, c.y + sa, c.z + ca])
    }
    return this.poly(pts, closed)
  }
  edges(geo, thresh = 30, pattern = null) {
    const e = new THREE.EdgesGeometry(geo, thresh)
    const a = e.attributes.position.array
    if (pattern) for (let i = 0; i < a.length; i += 6) this.dash([a[i], a[i + 1], a[i + 2]], [a[i + 3], a[i + 4], a[i + 5]], pattern)
    else for (let i = 0; i < a.length; i++) this.p.push(a[i])
    e.dispose()
    return this
  }
  // open arrowhead at b pointing from a, in the plane spanned by the line and n
  arrow(a, b, n, size = 0.6) {
    a = V3(a)
    b = V3(b)
    const d = b.clone().sub(a).normalize()
    const side = new THREE.Vector3().crossVectors(d, V3(n)).normalize()
    const back = b.clone().addScaledVector(d, -size)
    this.seg(b, back.clone().addScaledVector(side, size * 0.32))
    this.seg(b, back.clone().addScaledVector(side, -size * 0.32))
    this.seg(back.clone().addScaledVector(side, size * 0.32), back.clone().addScaledVector(side, -size * 0.32))
    return this
  }
  // a dimension: extension lines from a and b along off, dim line between, arrows at both ends
  dim(a, b, off, n, { ext = 0.6, arrow = 0.7 } = {}) {
    a = V3(a)
    b = V3(b)
    off = V3(off)
    const o = off.clone()
    const ol = o.length()
    const on = o.clone().normalize()
    const a2 = a.clone().add(o)
    const b2 = b.clone().add(o)
    this.seg(a.clone().addScaledVector(on, 0.4), a2.clone().addScaledVector(on, ext))
    this.seg(b.clone().addScaledVector(on, 0.4), b2.clone().addScaledVector(on, ext))
    this.seg(a2, b2)
    this.arrow(b2, a2, n, arrow)
    this.arrow(a2, b2, n, arrow)
    return { mid: a2.clone().add(b2).multiplyScalar(0.5), ol }
  }
  build(mat) {
    const g = new LineSegmentsGeometry()
    g.setPositions(this.p.length ? this.p : [0, 0, 0, 0, 0, 0])
    const l = new LineSegments2(g, mat)
    l.frustumCulled = false
    return l
  }
}

export function penMat(color, width, extra = {}) {
  return new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, worldUnits: false, ...extra })
}

// ---------------------------------------------------------------- solids
export function norm(geo) {
  let g = geo.index ? geo.toNonIndexed() : geo
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2))
  return g
}

// box from extents
export function B(x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  return g
}
export function at(geo, x, y, z, ry = 0, rx = 0, rz = 0) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))
  return geo.applyMatrix4(m)
}

export class Solids {
  constructor(pens) {
    this.pens = pens
    this.g = {}
  }
  add(key, geo, pen = 'main', thresh = 30, pattern = null) {
    const n = norm(geo)
    ;(this.g[key] ||= []).push(n)
    if (pen) this.pens[pen].edges(n, thresh, pattern)
    return n
  }
  build(mats) {
    const grp = new THREE.Group()
    for (const [k, list] of Object.entries(this.g)) {
      const m = new THREE.Mesh(mergeGeometries(list), mats[k])
      m.name = k
      grp.add(m)
    }
    return grp
  }
}

// ---------------------------------------------------------------- text atlas
export class Atlas {
  constructor(size = 4096, height = size) {
    this.size = size
    this.H = height
    this.cv = document.createElement('canvas')
    this.cv.width = size
    this.cv.height = height
    this.g = this.cv.getContext('2d')
    this.x = 0
    this.y = 0
    this.row = 0
    this.pad = 10
  }
  alloc(w, h) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    if (this.x + w + this.pad > this.size) {
      this.x = 0
      this.y += this.row + this.pad
      this.row = 0
    }
    if (this.y + h > this.H) throw new Error('atlas full')
    const r = { x: this.x, y: this.y, w, h }
    this.x += w + this.pad
    this.row = Math.max(this.row, h)
    return r
  }
  // run a drawing in a fresh w x h region; returns the region with uvs and aspect
  draw(w, h, fn) {
    const r = this.alloc(w, h)
    const g = this.g
    g.save()
    g.translate(r.x, r.y)
    g.beginPath()
    g.rect(0, 0, r.w, r.h)
    g.clip()
    fn(g, r.w, r.h)
    g.restore()
    const S = this.size
    const T = this.H
    r.u0 = r.x / S
    r.u1 = (r.x + r.w) / S
    r.v0 = 1 - (r.y + r.h) / T
    r.v1 = 1 - r.y / T
    r.aspect = r.w / r.h
    return r
  }
  // a drawing-annotation tag: text (+ optional sub line), underlined, transparent ground
  tag(text, { px = 64, color = PAL.white, sub = null, subColor = PAL.pale, subPx = null, font = FONT.tech, weight = 700, underline = true, align = 'left', subFont = null } = {}) {
    const g = this.g
    subPx = subPx || Math.round(px * 0.56)
    g.font = `${weight} ${px}px ${font}`
    let w = g.measureText(text).width
    if (sub) {
      g.font = `500 ${subPx}px ${subFont || font}`
      w = Math.max(w, g.measureText(sub).width)
    }
    const W = w + px * 0.5
    const H = px * 1.25 + (sub ? subPx * 1.3 : 0) + px * 0.22
    return this.draw(W, H, (g, cw, ch) => {
      g.fillStyle = color
      g.textBaseline = 'alphabetic'
      g.textAlign = align
      const x = align === 'left' ? px * 0.18 : align === 'right' ? cw - px * 0.18 : cw / 2
      g.font = `${weight} ${px}px ${font}`
      g.fillText(text, x, px * 1.0)
      if (sub) {
        g.fillStyle = subColor
        g.font = `500 ${subPx}px ${subFont || font}`
        g.fillText(sub, x, px * 1.05 + subPx * 1.15)
      }
      if (underline) {
        g.strokeStyle = color
        g.lineWidth = Math.max(2, px * 0.06)
        g.beginPath()
        g.moveTo(0, ch - px * 0.1)
        g.lineTo(cw, ch - px * 0.1)
        g.stroke()
      }
    })
  }
  texture(renderer) {
    const t = new THREE.CanvasTexture(this.cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = renderer.capabilities.getMaxAnisotropy()
    t.needsUpdate = true
    return t
  }
}

// fixed plates: quads merged into one mesh per atlas
export class Plates {
  constructor() {
    this.pos = []
    this.uv = []
  }
  // c centre, w width (height from aspect unless h given), right/up unit vectors
  add(r, c, w, right = [1, 0, 0], up = [0, 1, 0], h = null) {
    c = V3(c)
    h = h ?? w / r.aspect
    const R = V3(right).clone().multiplyScalar(w / 2)
    const U = V3(up).clone().multiplyScalar(h / 2)
    const p0 = c.clone().sub(R).sub(U)
    const p1 = c.clone().add(R).sub(U)
    const p2 = c.clone().add(R).add(U)
    const p3 = c.clone().sub(R).add(U)
    for (const p of [p0, p1, p2, p0, p2, p3]) this.pos.push(p.x, p.y, p.z)
    this.uv.push(r.u0, r.v0, r.u1, r.v0, r.u1, r.v1, r.u0, r.v0, r.u1, r.v1, r.u0, r.v1)
    return h
  }
  build(map, { opacity = 1 } = {}) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    m.renderOrder = 2
    m.frustumCulled = false
    return m
  }
}

// facing helpers for plates: [right, up]
export const FACE = {
  pz: [[1, 0, 0], [0, 1, 0]],
  nz: [[-1, 0, 0], [0, 1, 0]],
  px: [[0, 0, -1], [0, 1, 0]],
  nx: [[0, 0, 1], [0, 1, 0]],
  floor: [[1, 0, 0], [0, 0, -1]],
  floorX: [[0, 0, -1], [-1, 0, 0]],
}
export const yaw = (a) => [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0]] // plate facing direction rotated a from +z

// billboarded callouts: quads whose corners are offsets in view space. Each quad
// carries its district (grp 0..3) and kind (0 title / dot, 1 sub-line) so a shot
// can show only its own district's labels and drop sub-lines at a distance.
export class Bills {
  constructor() {
    this.pos = []
    this.corner = []
    this.uv = []
    this.meta = []
  }
  // anchor p; label box [x0..x0+w] x [y0..y0+h] in metres of view space
  add(r, p, h, { dx = 0.25, dy = 0, alignRight = false, grp = 0, kind = 0 } = {}) {
    p = V3(p)
    const w = h * r.aspect
    const x0 = alignRight ? -w - dx : dx
    const y0 = dy
    const cs = [
      [x0, y0, r.u0, r.v0],
      [x0 + w, y0, r.u1, r.v0],
      [x0 + w, y0 + h, r.u1, r.v1],
      [x0, y0, r.u0, r.v0],
      [x0 + w, y0 + h, r.u1, r.v1],
      [x0, y0 + h, r.u0, r.v1],
    ]
    for (const c of cs) {
      this.pos.push(p.x, p.y, p.z)
      this.corner.push(c[0], c[1])
      this.uv.push(c[2], c[3])
      this.meta.push(grp, kind)
    }
    return w
  }
  build(map) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('corner', new THREE.Float32BufferAttribute(this.corner, 2))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('meta', new THREE.Float32BufferAttribute(this.meta, 2))
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { map: { value: map }, ref: { value: 40 }, k: { value: 0.62 }, fadeN: { value: 400 }, fadeF: { value: 500 }, subN: { value: 90 }, subF: { value: 110 }, mask: { value: new THREE.Vector4(1, 1, 1, 1) }, mask4: { value: 1 } },
        vertexShader: `attribute vec2 corner; attribute vec2 meta; varying vec2 vUv; varying float vA; uniform float ref, k, fadeN, fadeF, subN, subF, mask4; uniform vec4 mask;
          void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(-mv.z, 2.0);
            float s = pow(d / ref, k); mv.xy += corner * s;
            float g = meta.x < 0.5 ? mask.x : meta.x < 1.5 ? mask.y : meta.x < 2.5 ? mask.z : meta.x < 3.5 ? mask.w : mask4;
            float a = 1.0 - smoothstep(fadeN, fadeF, d);
            if (meta.y > 0.5) a *= 1.0 - smoothstep(subN, subF, d);
            vA = a * g;
            gl_Position = projectionMatrix * mv; if (vA < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
        fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vA;
          void main(){ vec4 c = texture2D(map, vUv); c.a *= vA; if (c.a < 0.03) discard; gl_FragColor = c;
          #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
      }),
    )
    m.renderOrder = 3
    m.frustumCulled = false
    return m
  }
}

// ---------------------------------------------------------------- paper shaders
const fogPars = `uniform vec3 fogC; uniform float fogN; uniform float fogF;`
const fogApply = `float fd = distance(vW, cameraPosition); c = mix(c, fogC, smoothstep(fogN, fogF, fd));`
const VS = `varying vec3 vW; varying vec3 vN;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`

export function fogUniforms(color, near, far) {
  return { fogC: { value: new THREE.Color(color) }, fogN: { value: near }, fogF: { value: far } }
}

// grid paper: minor and major rules in world units; shade multiplies the ground
export function gridMat(fog, { fill = PAL.sheet, minor = 1, major = 10, cMinor = PAL.gridMinor, cMajor = PAL.gridMajor, wMinor = 0.9, wMajor = 1.5, shade = 1, uvGrid = false, folds = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...fog, fill: { value: new THREE.Color(fill).multiplyScalar(shade) }, cMi: { value: new THREE.Color(cMinor) }, cMa: { value: new THREE.Color(cMajor) }, mi: { value: minor }, ma: { value: major }, wMi: { value: wMinor }, wMa: { value: wMajor } },
    vertexShader: `varying vec3 vW; varying vec3 vN; varying vec2 vG;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vG = ${uvGrid ? 'uv' : 'w.xz'}; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${fogPars} uniform vec3 fill, cMi, cMa; uniform float mi, ma, wMi, wMa; varying vec3 vW; varying vec3 vN; varying vec2 vG;
      float rule(vec2 p, float s, float w){ vec2 q = p / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y) / w, 1.0); }
      void main(){ vec2 p = vG; vec3 c = fill;
        c = mix(c, cMi, rule(p, mi, wMi) * 0.9);
        c = mix(c, cMa, rule(p, ma, wMa));
        ${folds ? `float fx = p.x - 4.0; float fz = p.y - 63.0;
        c *= 1.0 + 0.07 * exp(-abs(fx) * 0.9) - 0.035 * step(0.0, fx) * (1.0 - exp(-abs(fx) * 0.25));
        c *= 1.0 + 0.06 * exp(-abs(fz) * 0.9) - 0.03 * step(fz, 0.0) * (1.0 - exp(-abs(fz) * 0.25));
        c *= 1.0 + 0.10 * (1.0 - clamp(vN.y, 0.0, 1.0));` : ''}
        ${fogApply}
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
}

// section hatching on cut faces: diagonal rules in world space (mode 1 single, 2 cross, 3 water dashes)
export function hatchMat(fog, { fill = PAL.earth, ink = PAL.pale, spacing = 0.8, width = 1.2, mode = 1, alpha = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...fog, fill: { value: new THREE.Color(fill) }, ink: { value: new THREE.Color(ink) }, sp: { value: spacing }, wd: { value: width }, mode: { value: mode }, al: { value: alpha } },
    vertexShader: VS,
    fragmentShader: `${fogPars} uniform vec3 fill, ink; uniform float sp, wd, mode, al; varying vec3 vW; varying vec3 vN;
      float rule(float s, float w){ float g = abs(fract(s - 0.5) - 0.5) / fwidth(s); return 1.0 - min(g / w, 1.0); }
      void main(){ vec3 n = abs(vN); float u = n.x > 0.5 ? -vW.z * sign(vN.x) : vW.x * sign(vN.z + 1e-4); if (n.y > 0.5) u = vW.x;
        float v = n.y > 0.5 ? vW.z : vW.y;
        float l = 0.0;
        if (mode < 1.5) l = rule((u + v) / sp, wd);
        else if (mode < 2.5) { l = max(rule((u + v) / sp, wd), rule((u - v) / (sp * 2.0), wd) * 0.6); }
        else { float row = floor(v / sp); float s = v / sp; float on = step(0.45, fract(u / 4.0 + row * 0.37)); l = rule(s, wd) * on; }
        vec3 c = mix(fill, ink, l * al);
        ${fogApply}
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
}

// water: wave hatching that drifts with t
export function waterMat(fog) {
  return new THREE.ShaderMaterial({
    uniforms: { ...fog, fill: { value: new THREE.Color(PAL.water) }, ink: { value: new THREE.Color(PAL.pale) }, t: { value: 0 } },
    vertexShader: VS,
    fragmentShader: `${fogPars} uniform vec3 fill, ink; uniform float t; varying vec3 vW; varying vec3 vN;
      void main(){ float sp = 1.6; float row = floor(vW.z / sp);
        float z = vW.z / sp + 0.22 * sin(vW.x * 0.9 + row * 1.7 + t * 1.3);
        float g = abs(fract(z - 0.5) - 0.5) / fwidth(z);
        float on = smoothstep(0.35, 0.45, fract(vW.x / 5.5 + row * 0.618 + t * 0.03)) * (1.0 - smoothstep(0.8, 0.9, fract(vW.x / 5.5 + row * 0.618 + t * 0.03)));
        float l = (1.0 - min(g / 1.3, 1.0)) * on;
        vec3 c = mix(fill, ink, l * 0.75);
        ${fogApply}
        gl_FragColor = vec4(c, 0.86 + l * 0.14);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
  })
}

// the cyanotype print: mottled exposure, paper tooth, vignette
export const PrintShader = {
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1280, 720) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 p = vUv * vec2(res.x / res.y, 1.0);
      float m = n(p * 3.0) * 0.55 + n(p * 7.0) * 0.3 + n(p * 19.0) * 0.15;
      float lum = dot(c.rgb, vec3(0.3, 0.5, 0.2));
      float ground = 1.0 - smoothstep(0.25, 0.7, lum);   // mottling only in the blue, not in the white ink
      c.rgb *= 1.0 + (m - 0.5) * 0.30 * ground;
      // paper fibre: long soft streaks, and the tooth of the sheet
      float fib = n(vec2(p.x * 2.0, p.y * 90.0)) * 0.6 + n(vec2(p.x * 5.0, p.y * 220.0)) * 0.4;
      c.rgb *= 1.0 + (fib - 0.5) * 0.05 * ground;
      float tooth = h(floor(vUv * res)) - 0.5;
      c.rgb += tooth * 0.03;
      // a cyanotype's uneven wash: the print is slightly paler where the chemistry pooled
      c.rgb += vec3(0.05, 0.07, 0.09) * smoothstep(0.55, 0.85, n(p * 1.3 + 7.0)) * ground;
      vec2 q = vUv - 0.5; float v = smoothstep(0.9, 0.3, length(q * vec2(1.0, 1.25)));
      c.rgb *= mix(0.78, 1.0, v);
      gl_FragColor = c; }`,
}
