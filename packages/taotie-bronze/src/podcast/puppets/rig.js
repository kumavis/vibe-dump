// POUR DECISIONS — shared puppet rigging on top of the Taotie Kit.
//
// The face is the taotie mask, built as separately articulated RELIEF ISLANDS:
// every component (brow, horn, eye boss, lip, mouth-corner hook, jaw, nostril…)
// is its own small ReliefPanel, baked and displaced onto a flat quad in the
// face plane, cut to its own outline by an alpha mask, parented to a pivot.
// At rest the islands sit on the leiwen ground of the wall exactly as the
// carved mask would; setPose only moves pivots, flips visibility and writes
// uniforms.
//
// Face space: mm, origin on the wall's centre line at the bottom of the wall,
// x right (+X = the puppet's LEFT), y up the wall, z out of the wall.

import * as THREE from 'three'

const DEG = Math.PI / 180
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const lerp = (a, b, t) => a + (b - a) * t

// ----------------------------------------------------------------- channels

const ch = (min, max, def, doc) => ({ min, max, default: def, doc })

export const FACE_CHANNELS = {
  jaw: ch(0, 1, 0, 'mouth opening: jaw islands drop / part, a dark mouth shows'),
  mouthWide: ch(-1, 1, 0, 'pucker (oo) … wide (ee)'),
  smile: ch(-1, 1, 0, 'frown … grin (mouth-corner hooks, jaw halves)'),
  blinkL: ch(0, 1, 0, 'eyelid closure, puppet-left (+X) eye'),
  blinkR: ch(0, 1, 0, 'eyelid closure, puppet-right (−X) eye'),
  eyeWide: ch(-1, 1, 0, 'squint … bugged'),
  gazeX: ch(-1, 1, 0, 'pupil direction, + = puppet-left (screen right when facing camera)'),
  gazeY: ch(-1, 1, 0, 'pupil direction, + = up'),
  browL: ch(-1, 1, 0, 'brow / horn island lowered … raised (+X side)'),
  browR: ch(-1, 1, 0, 'brow / horn island lowered … raised (−X side)'),
  browTilt: ch(-1, 1, 0, 'sad (inner ends up) … angry (inner ends down)'),
  snout: ch(0, 1, 0, 'nose scrunch / nostril flare'),
}

export const BODY_CHANNELS = {
  lift: ch(0, 1, 0, 'hop: 1 = raised 25% of its height off the ground'),
  squash: ch(-1, 1, 0, 'squash … stretch (volume-preserving, pivot at the ground)'),
  leanX: ch(-1, 1, 0, 'side tilt ±15° about the ground contact (+ = top toward +X)'),
  leanZ: ch(-1, 1, 0, 'bow toward camera (+) / rear back (−), ±15°'),
  turn: ch(-1, 1, 0, 'expressive yaw ±45° (+ = toward the puppet-left / +X)'),
  glow: ch(0, 1, 0, 'light from inside the vessel / mouth'),
}

/** pose → full, clamped value table (missing channels take their default). */
export function resolvePose(channels, pose = {}) {
  const v = {}
  for (const [k, c] of Object.entries(channels)) {
    const x = pose[k]
    v[k] = typeof x === 'number' && Number.isFinite(x) ? clamp(x, c.min, c.max) : c.default
  }
  return v
}

// ------------------------------------------------------------------ nodes

/** A pivot group whose rest transform is remembered; `pose()` sets it RELATIVE to rest (pure). */
export function pivot(name, parent, pos = [0, 0, 0], { rigid = true } = {}) {
  const g = new THREE.Group()
  g.name = name
  g.position.set(pos[0], pos[1], pos[2] ?? 0)
  g.userData.rest = { p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.clone() }
  g.userData.rigid = rigid
  if (parent) parent.add(g)
  return g
}

const _e = new THREE.Euler()
const _q = new THREE.Quaternion()
/** Set a pivot relative to its rest transform: t [x,y,z] added, r [x,y,z] (rad, XYZ) applied after rest, s [x,y,z] multiplied. */
export function poseNode(g, { t = null, r = null, s = null, order = 'XYZ' } = {}) {
  const R = g.userData.rest
  g.position.copy(R.p)
  if (t) g.position.x += t[0] || 0, g.position.y += t[1] || 0, g.position.z += t[2] || 0
  g.quaternion.copy(R.q)
  if (r) g.quaternion.multiply(_q.setFromEuler(_e.set(r[0] || 0, r[1] || 0, r[2] || 0, order)))
  g.scale.copy(R.s)
  if (s) g.scale.x *= s[0] ?? 1, g.scale.y *= s[1] ?? 1, g.scale.z *= s[2] ?? 1
}

// ------------------------------------------------------------------ face

/**
 * A frame whose local unit is 1 mm and that maps authoring (face mm) → panel mm,
 * optionally mirrored about the face axis. Compatible with kit.companions.Sheet.
 */
function faceFrame(side, ox, oy) {
  const map = ([x, y], out = [0, 0]) => {
    out[0] = side * x - ox
    out[1] = y - oy
    return out
  }
  return { rect: { x: 0, y: 0, w: 1, h: 1 }, rot: 0, flip: false, flipY: false, unit: 1, A: 1, H: 1, map, pts: (pts) => pts.map((p) => map(p, [0, 0])) }
}

/** Bounding box (panel / face mm) of everything a companions Sheet holds. */
function sheetBounds(S, extra = []) {
  const b = [Infinity, Infinity, -Infinity, -Infinity]
  const add = (x, y, r = 0) => {
    b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r)
  }
  const shape = (s) => {
    if (s.kind === 'band') {
      const w = typeof s.w === 'function' ? Math.max(s.w(0), s.w(1), s.w(0.5)) : s.w
      for (const p of s.pts) add(p[0], p[1], w / 2 + 0.5)
    } else if (s.kind === 'poly') for (const p of s.pts) add(p[0], p[1], 0.5)
    else if (s.kind === 'circle') add(s.c[0], s.c[1], s.r)
    else if (s.kind === 'rrect') { add(s.c[0] - s.w / 2, s.c[1] - s.h / 2); add(s.c[0] + s.w / 2, s.c[1] + s.h / 2) }
    else if (s.kind === 'ellipse') { add(s.c[0] - s.rx, s.c[1] - s.ry); add(s.c[0] + s.rx, s.c[1] + s.ry) }
  }
  for (const s of S.plateau) shape(s)
  for (const bo of S.bosses) shape(bo.shape)
  for (const e of extra) add(e[0], e[1], e[2] || 0)
  return b
}

/**
 * The face: a group in the wall plane plus a builder for relief islands.
 * opts: { ppmm, relief: { motif, boss, groove }, lineWeight, echoInset, carving, eps (mm the islands
 *         float above the wall), density (verts/mm), wobble (mm), ground (leiwen opts for carved tops) }
 */
export class Face {
  constructor(kit, opts) {
    this.kit = kit
    this.o = { carving: 'sparse', lineWeight: 0.85, echoInset: 2.2, eps: 0.5, density: 0.4, wobble: 0, margin: 4, ...opts }
    this.root = pivot('face', null, [0, 0, 0], { rigid: false })
    this.nodes = { face: this.root }
    this.root.userData.facePos = [0, 0]
    this.islands = {}
    this.maps = []
    this.timing = 0
  }

  /** A pivot at face point `at` (absolute face mm), under `parent` (node name). */
  node(name, at = [0, 0], parent = 'face', z = 0) {
    const P = this.nodes[parent]
    const pp = P.userData.facePos
    const g = pivot(name, P, [at[0] - pp[0], at[1] - pp[1], z])
    g.userData.facePos = [at[0], at[1]]
    this.nodes[name] = g
    return g
  }

  /**
   * One relief island. draw(S, ctx) authors in face mm for the +X side (side = +1), or mirrored (side = -1).
   * ctx = { kit, shapes, side }. Returns the mesh. opts: { parent, side, relief, carving, boost, ppmm, seed,
   * raw: (panel, map) => void  (direct panel drawing in face mm after the sheet: (panel, P) where P maps face → panel) }
   */
  island(name, { parent = 'face', side = 1, draw, relief, carving, lineWeight, echoInset, boost = null, ppmm, seed = 1, bounds = null, raw = null, castShadow = true, density, alphaThreshold = 0.04 }) {
    const t0 = performance.now()
    const kit = this.kit
    const o = this.o
    const C = kit.companions
    const mkSheet = (f) => new C.Sheet(f, { rng: new kit.Rng(seed), wobble: o.wobble })
    // 1. probe pass for the bounds (in final face coordinates)
    const S0 = mkSheet(faceFrame(side, 0, 0))
    draw(S0, { kit, shapes: kit.shapes, side })
    const b = sheetBounds(S0, bounds ? bounds.map(([x, y, r]) => [side * x, y, r]) : [])
    const m = o.margin
    const x0 = b[0] - m, y0 = b[1] - m, x1 = b[2] + m, y1 = b[3] + m
    const W = x1 - x0, H = y1 - y0
    // 2. the island's own panel
    const panel = new kit.ReliefPanel({ width: W, height: H, ppmm: ppmm ?? o.ppmm, seed })
    const S = mkSheet(faceFrame(side, x0, y0))
    draw(S, { kit, shapes: kit.shapes, side })
    const p = {
      style: 'relief', carving: carving ?? o.carving, lineWeight: lineWeight ?? o.lineWeight, echoInset: echoInset ?? o.echoInset,
      irregularity: 1, seed: 0, relief: { ...o.relief, ...(relief || {}) },
    }
    C.renderSheet(panel, S, p)
    if (raw) raw(panel, ([x, y]) => [side * x - x0, y - y0], side)
    const map = panel.bake()
    this.maps.push(map)
    // 3. alpha: the island's footprint (anything off the ground)
    const n = panel.cols * panel.rows
    const a = new Uint8Array(n * 4)
    for (let i = 0; i < n; i++) {
      const v = panel.field[i] > alphaThreshold ? 255 : 0
      a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = v
      a[i * 4 + 3] = 255
    }
    const alpha = new THREE.DataTexture(a, panel.cols, panel.rows, THREE.RGBAFormat)
    alpha.magFilter = THREE.LinearFilter
    alpha.minFilter = THREE.LinearMipmapLinearFilter
    alpha.generateMipmaps = true
    alpha.needsUpdate = true
    // 4. geometry: a displaced quad over the panel rect, in the parent's frame
    const P = this.nodes[parent]
    const pp = P.userData.facePos
    const e = o.eps
    const geo = kit.buildSurface({
      surface: kit.quadSurface([x0 - pp[0], y0 - pp[1], e], [x1 - pp[0], y0 - pp[1], e], [x0 - pp[0], y1 - pp[1], e], [x1 - pp[0], y1 - pp[1], e]),
      segments: { density: density ?? o.density },
      relief: map,
      fade: 0,
      maxVerts: 60000,
    })
    const mat = new kit.PatinaMaterial({ relief: map })
    mat.alphaMap = alpha
    mat.alphaTest = 0.5
    if (boost) mat.userData.boost = boost
    const mesh = new THREE.Mesh(geo, mat)
    mesh.name = 'island:' + name
    mesh.castShadow = castShadow
    mesh.receiveShadow = true
    P.add(mesh)
    this.islands[name] = { mesh, map, panel: { x0, y0, x1, y1, W, H }, side }
    this.timing += performance.now() - t0
    return mesh
  }

  /** Height (mm above the island base) of island `name` at face point (x, y). */
  heightAt(name, x, y) {
    const I = this.islands[name]
    const { x0, y0, W, H } = I.panel
    const u = (x - x0) / W, v = (y - y0) / H
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0
    return I.map.sample(u, v)
  }
}

// ------------------------------------------------------------------- eyes

/**
 * A boss eye: dome island + dark pupil riding its surface + upper and lower lid shells
 * (ellipsoid halves pivoting about the eye's horizontal axis; hidden at rest).
 * o: { name: 'L'|'R', side, c: [x, y] (face mm, +X authored), r (dome radius), h (dome height), parent,
 *      pupil: { kind: 'dot'|'slit', w, h }, socket(S, ctx) optional extra island drawn round it, boost }
 */
export function buildEye(face, o) {
  const { kit } = face
  const side = o.side
  const cx = side * o.c[0], cy = o.c[1]
  const node = face.node('eye' + o.name, [cx, cy], o.parent ?? 'face')
  const bossName = 'boss' + o.name
  const r = o.r, h = o.h
  // the dome: an exact ellipsoid cap (profile 'dome', shoulder = radius) — the lid shells match it
  face.island(bossName, {
    parent: node.name, side, seed: o.seed ?? 5, carving: 'none', relief: { motif: 0.001 },
    ppmm: o.ppmm ?? face.o.ppmm * 1.5, density: Math.max(face.o.density * 2.5, 40 / (2 * r)), alphaThreshold: 0.02,
    boost: o.boost ?? { wear: 0.3, tops: 0.3, polish: 0.15 },
    draw: (S) => S.circle([o.c[0], o.c[1]], r),
    raw: (panel, P) => {
      const pc = P([o.c[0], o.c[1]])
      panel.raise((ctx) => { ctx.beginPath(); ctx.arc(pc[0], pc[1], r, 0, Math.PI * 2); ctx.fill() }, { height: h, profile: 'dome', shoulder: r })
    },
  })
  // pupil: a dark, glossy inlay riding the dome (a shallow lens so it never pokes out of the lid)
  const pk = o.pupil?.kind ?? 'dot'
  const pw = o.pupil?.w ?? r * 0.6, ph = o.pupil?.h ?? (pk === 'slit' ? r * 0.26 : pw)
  const pupilMat = o.pupilMaterial
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 12), pupilMat)
  pupil.scale.set(pw, ph, Math.min(pw, ph) * 0.35)
  pupil.name = 'pupil' + o.name
  pupil.castShadow = false
  pupil.receiveShadow = false
  node.add(pupil)
  // lids: unit half-spheres (pole +Y) inside a group scaled to the dome's ellipsoid
  const shell = new THREE.Group()
  shell.name = 'lids' + o.name
  const k = o.lidMargin ?? 1.07
  shell.scale.set(r * k + 0.6, r * k + 0.6, (h + face.o.eps) * k + 0.8)
  node.add(shell)
  const lidMat = o.lidMaterial
  const half = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2)
  // a dark lash line along each lid edge: the great circle bounding a pole-+Y hemisphere lies in XZ
  const lash = new THREE.TorusGeometry(1.0, 0.04, 6, 64)
  lash.rotateX(Math.PI / 2)
  const mkLid = (nm, sc) => {
    const g = pivot('lid' + nm + o.name, shell)
    const m = new THREE.Mesh(half, lidMat)
    m.scale.setScalar(sc)
    m.castShadow = true
    m.receiveShadow = true
    g.add(m)
    const l = new THREE.Mesh(lash, o.pupilMaterial)
    l.scale.setScalar(sc)
    l.castShadow = false
    g.add(l)
    g.visible = false
    return g
  }
  const upper = mkLid('U', 1)
  const lower = mkLid('D', 0.985)

  const sample = (x, y) => face.heightAt(bossName, x, y)
  return {
    node, pupil, upper, lower, r, h, c: [cx, cy], sample,
    /** lid ∈ 0..1 (upper closure), low ∈ 0..1 (lower lid raise), gaze [-1..1]², wide −1..1 */
    set({ lid = 0, low = 0, gx = 0, gy = 0, wide = 0 }) {
      const sw = 1 + 0.16 * Math.max(0, wide) + 0.05 * Math.min(0, wide)
      poseNode(node, { s: [sw, sw, 1 + 0.5 * Math.max(0, wide)] })
      // pupil on the dome surface (local to the eye node); gaze is in face x (puppet-left = +X)
      const px = gx * r * 0.5, py = gy * r * 0.42
      const zf = sample(cx + px, cy + py)
      const dx = (sample(cx + px + 1, cy + py) - sample(cx + px - 1, cy + py)) / 2
      const dy = (sample(cx + px, cy + py + 1) - sample(cx + px, cy + py - 1)) / 2
      pupil.position.set(px, py, face.o.eps + zf - Math.min(pw, ph) * 0.08)
      pupil.quaternion.setFromUnitVectors(_Z, _n.set(-dx, -dy, 1).normalize())
      // upper lid: −90° (hidden in the wall) → +90° (covers the front half)
      const L = clamp(lid, 0, 1)
      upper.visible = L > 0.002
      upper.rotation.x = (-90 + 180 * L) * DEG
      const B = clamp(low, 0, 1)
      lower.visible = B > 0.002
      lower.rotation.x = (-90 - 180 * B) * DEG
      pupil.visible = L < 0.97 && B < 0.97 && L + B < 1.0
    },
  }
}
const _Z = new THREE.Vector3(0, 0, 1)
const _n = new THREE.Vector3()

// ------------------------------------------------------------------- mouth

// The aperture: a flat rounded-rect card whose shader ray-marches (analytically) into a virtual
// box behind it — ceiling, floor, side walls and a back wall, each shaded as dark bronze lit only
// through the opening — so a mouth / an open vessel has depth and parallax, not a black cut-out.
const CAVITY_VS = /* glsl */ `
varying vec2 vP;
varying vec3 vV;
void main() {
  vP = position.xy;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vV = transpose(mat3(modelMatrix)) * (cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const CAVITY_FS = /* glsl */ `
uniform vec2 uHalf;      // aperture half extents (mm)
uniform float uRadius;   // corner radius
uniform float uDepth;    // virtual interior depth behind the card (mm)
uniform float uGlow;
uniform vec3 uGlowColor;
uniform vec3 uDeep;      // the darkest recess (under the upper lip)
uniform vec3 uWall;      // dark bronze of walls / back
uniform vec3 uFloor;     // floor (tongue-ish, warmer)
uniform vec3 uLightL;    // where light enters from, card space
uniform float uLipShade; // 1 = shadow under the top edge (a mouth), 0 = none (an open vessel)
uniform float uRim;      // soft inner shadow width along the rim (mm)
uniform float uLipW;     // a lit band of rim thickness just inside the edge (mm, 0 = none)
uniform vec3 uLipColor;
uniform float uGain;     // exposure of the interior (light that leaks in)
varying vec2 vP;
varying vec3 vV;
float sdRound(vec2 p, vec2 b, float r) {
  r = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  float d = sdRound(vP, uHalf, uRadius);
  if (d > 0.0) discard;
  vec3 v = normalize(vV);
  v.z = max(v.z, 0.08);
  vec3 dir = -v;
  vec3 p = vec3(vP, 0.0);
  vec2 H = max(uHalf, vec2(0.5));
  float tx = dir.x > 1e-4 ? (H.x - p.x) / dir.x : (dir.x < -1e-4 ? (-H.x - p.x) / dir.x : 1e9);
  float ty = dir.y > 1e-4 ? (H.y - p.y) / dir.y : (dir.y < -1e-4 ? (-H.y - p.y) / dir.y : 1e9);
  float tz = uDepth / -dir.z;
  float t = min(tz, min(tx, ty));
  vec3 h = p + dir * t;
  vec3 n;
  vec3 base;
  vec2 q = h.xy / H;
  if (t == tz) { n = vec3(0.0, 0.0, 1.0); base = uWall; }
  else if (t == tx) { n = vec3(-sign(dir.x), 0.0, 0.0); base = uWall * 0.8; }
  else if (dir.y < 0.0) { n = vec3(0.0, 1.0, 0.0); base = mix(uWall, uFloor, 1.0 - q.x * q.x); }  // floor: a tongue down the middle
  else { n = vec3(0.0, -1.0, 0.0); base = uDeep; }                                          // ceiling
  float depth01 = clamp(-h.z / uDepth, 0.0, 1.0);
  float lambert = 0.3 + 0.7 * max(dot(n, normalize(uLightL)), 0.0);
  float att = mix(0.32, 1.0, exp(-2.2 * depth01));
  // under the upper lip: the top of the cavity is the deepest shadow
  float lip = mix(1.0, 0.06, uLipShade * smoothstep(-0.45, 0.85, q.y));
  vec3 col = base * lambert * att * lip * uGain;
  // soft inner shadow along the rim (the lip / wall thickness occludes the light)
  col *= 0.3 + 0.7 * smoothstep(0.0, uRim, -d);
  // rim thickness: a thin lit band of bronze just inside the edge
  if (uLipW > 0.0) col = mix(col, uLipColor * (0.55 + 0.45 * max(dot(vec3(0.0, sign(vP.y) , 0.6), normalize(uLightL)), 0.0)), 1.0 - smoothstep(uLipW * 0.6, uLipW, -d));
  // glow: a source deep inside, strongest at the back centre, falling off toward the walls and the rim
  float g = exp(-2.6 * dot(q, q)) * (0.3 + 0.7 * depth01) + 0.06;
  col += uGlowColor * uGlow * g * smoothstep(0.0, uRim * 3.0, -d);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function apertureMaterial({ glowColor, glowGain, depth, lipShade = 1, rim = 6, lipW = 0, light = [0, 0.75, 0.65], wall = '#3a2818', floor = '#45281a', deep = '#030202', lipColor = '#3a2a1c', gain = 3 }) {
  const lin = (c, k = 1) => new THREE.Color(c).multiplyScalar(k)
  return new THREE.ShaderMaterial({
    uniforms: {
      uHalf: { value: new THREE.Vector2(10, 0) },
      uRadius: { value: 8 },
      uDepth: { value: depth },
      uGlow: { value: 0 },
      uGlowColor: { value: lin(glowColor, glowGain) },
      uDeep: { value: lin(deep) },
      uWall: { value: lin(wall) },
      uFloor: { value: lin(floor) },
      uLightL: { value: new THREE.Vector3(...light) },
      uLipShade: { value: lipShade },
      uRim: { value: rim },
      uLipW: { value: lipW },
      uLipColor: { value: lin(lipColor, gain * 0.8) },
      uGain: { value: gain },
    },
    vertexShader: CAVITY_VS,
    fragmentShader: CAVITY_FS,
    fog: false,
  })
}

/** A mouth aperture in the face plane, with a shaded interior behind it; size and glow are uniforms. */
export function mouthCavity({ maxW = 100, maxH = 100, glowColor = '#ff9a3c', glowGain = 3, depth = maxH * 1.4, rim = maxH * 0.1, gain = 2.2 } = {}) {
  const mat = apertureMaterial({ glowColor, glowGain, depth, rim, gain })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(maxW * 2.2, maxH * 2.2), mat)
  mesh.name = 'mouth-cavity'
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.visible = false
  return {
    mesh, mat,
    /** cx, top, bottom, halfW (face mm), radius, glow */
    set({ cx = 0, top, bottom, halfW, radius = 8, glow = 0, z }) {
      const hh = (top - bottom) / 2
      mesh.visible = hh > 0.15 && halfW > 0.3
      mesh.position.set(cx, (top + bottom) / 2, z)
      mat.uniforms.uHalf.value.set(Math.max(0.01, halfW), Math.max(0.01, hh))
      mat.uniforms.uRadius.value = radius
      mat.uniforms.uGlow.value = glow
    },
  }
}

/**
 * An opening onto a hollow (vessel mouth, lid underside): the card sits in the opening, +Z out of the
 * hollow; the shader draws walls, floor and a lit rim band. o: { w, h, depth, lipW, light, … }
 */
export function throatPlate({ w, h, depth = Math.min(w, h), glowColor = '#ff9a3c', glowGain = 3, lipW = 0, rim = 3, light = [0.25, 0.4, 0.9], wall = '#4a3420', floor = '#4a3420', deep = '#160f09', gain = 2.6 }) {
  const mat = apertureMaterial({ glowColor, glowGain, depth, lipShade: 0, rim, lipW, light, wall, floor, deep, gain })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.02, h * 1.02), mat)
  mesh.name = 'aperture'
  mesh.castShadow = false
  mesh.receiveShadow = false
  mat.uniforms.uHalf.value.set(w / 2, h / 2)
  mat.uniforms.uRadius.value = Math.min(w, h) * 0.04
  return { mesh, mat }
}

// ------------------------------------------------------------------- body

/**
 * The body rig: root (origin on the ground) → lift → turn → leanZ → leanX → squash → model.
 * Lean pivots sit on the footprint edge the puppet tips toward, so it rocks on its feet.
 */
export function bodyRig(name, { halfW, halfD, height }) {
  const root = new THREE.Group()
  root.name = name
  const lift = pivot('lift', root)
  const turn = pivot('turn', lift)
  const leanZ = pivot('leanZ', turn)
  const leanZi = pivot('leanZ-inner', leanZ)
  const leanX = pivot('leanX', leanZi)
  const leanXi = pivot('leanX-inner', leanX)
  const squash = pivot('squash', leanXi)
  const model = pivot('model', squash)
  for (const g of [lift, turn, leanZ, leanZi, leanX, leanXi, squash]) g.userData.rigid = false
  model.userData.rigid = true
  return {
    root, model,
    set({ lift: l = 0, squash: s = 0, leanX: lx = 0, leanZ: lz = 0, turn: t = 0 }) {
      lift.position.set(0, l * 0.25 * height, 0)
      turn.rotation.set(0, t * 45 * DEG, 0)
      const pz = lz >= 0 ? halfD : -halfD
      leanZ.position.set(0, 0, pz)
      leanZ.rotation.set(lz * 15 * DEG, 0, 0)
      leanZi.position.set(0, 0, -pz)
      const px = lx >= 0 ? halfW : -halfW
      leanX.position.set(px, 0, 0)
      leanX.rotation.set(0, 0, -lx * 15 * DEG)
      leanXi.position.set(-px, 0, 0)
      // squash (−) … stretch (+): volume preserving, pivot at the ground
      const sy = s >= 0 ? 1 + 0.32 * s : 1 + 0.26 * s
      const sxz = 1 / Math.sqrt(sy)
      squash.scale.set(sxz, sy, sxz)
    },
  }
}

// ----------------------------------------------------------- patina pinning

/**
 * Keep the patina glued to the bronze while parts move: every PatinaMaterial gets its own
 * vessel-space uniforms (overriding the stage's shared ones), set per frame to
 * rest(part) · inverse(world(part)), so noise is always evaluated in the puppet's rest-pose mm
 * — independent of the stage, of the other puppet, and of squash / lean / turn.
 * Materials shared between parts that move independently are cloned per part.
 * Optional per-material `userData.boost = { wear: +0.4, … }` adds to the global patina value.
 */
export function pinPatina(kit, root) {
  root.updateMatrixWorld(true)
  const rootInv = root.matrixWorld.clone().invert()
  const box = new THREE.Box3()
  const parts = new Map() // part → Set(material)
  const owner = new Map() // material → part
  const partOf = (o) => {
    let p = o.parent
    while (p && p !== root && !p.userData.rigid) p = p.parent
    return p || root
  }
  const meshes = []
  root.traverse((o) => {
    if (!o.isMesh || !o.material?.isPatinaMaterial) return
    meshes.push(o)
    o.geometry.computeBoundingBox()
    box.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(rootInv, o.matrixWorld)))
  })
  const clone = (m) => {
    const c = new kit.PatinaMaterial({
      relief: m.relief, cavityAttribute: m.cavityAttribute, cavity: m.local.uConstCavity.value, interior: m.local.uInterior.value,
      normalStrength: m.normalScale?.x ?? 1,
    })
    c.side = m.side
    c.alphaMap = m.alphaMap
    c.alphaTest = m.alphaTest
    c.userData.boost = m.userData.boost
    return c
  }
  for (const o of meshes) {
    const part = partOf(o)
    if (!part.userData.pinRest) part.userData.pinRest = new THREE.Matrix4().multiplyMatrices(rootInv, part.matrixWorld)
    const prev = owner.get(o.material)
    if (prev && prev !== part) o.material = clone(o.material)
    owner.set(o.material, part)
    if (!parts.has(part)) parts.set(part, new Set())
    parts.get(part).add(o.material)
  }
  const vMin = { value: box.min.clone() }
  const vSize = { value: box.getSize(new THREE.Vector3()) }
  const materials = []
  const P = kit.patina
  for (const [part, mats] of parts) {
    const M = { value: new THREE.Matrix4() }
    part.userData.pin = M
    for (const m of mats) {
      m.local.uVesselInv = M
      m.local.uVesselMin = vMin
      m.local.uVesselSize = vSize
      const boost = m.userData.boost
      if (boost) {
        m.userData.boostU = {}
        for (const k of Object.keys(boost)) {
          const U = 'u' + k[0].toUpperCase() + k.slice(1)
          m.local[U] = { value: P[k].value }
          m.userData.boostU[k] = m.local[U]
        }
      }
      materials.push(m)
    }
  }
  const _m = new THREE.Matrix4()
  for (const o of meshes) {
    const part = partOf(o)
    o.onBeforeRender = () => {
      const M = part.userData.pin.value
      M.multiplyMatrices(part.userData.pinRest, _m.copy(part.matrixWorld).invert())
      const m = o.material
      if (m.userData.boostU) {
        for (const [k, u] of Object.entries(m.userData.boostU)) {
          const def = kit.PATINA_PARAMS[k]
          u.value = clamp(P[k].value + m.userData.boost[k], def.min, def.max)
        }
      }
    }
  }
  return { materials, box }
}

export { DEG, lerp }

// ------------------------------------------------------------- brow acting (opt-in)

/** the `browGain` channel (DING, YI): 1 = the original brow rig, exactly; the show sets it from direction.style.brows */
export const BROW_GAIN_CHANNEL = { min: 0.5, max: 3, default: 1, doc: 'brow acting range (opt-in, set by the show from direction.style.brows): 1 = the original rig; > 1 = more lift / drop, more tilt, the arch reshaping (peaks when raised, flattens when angry), the inner end leading, a cocked brow for asymmetric poses — all clamped clear of the eyes, horns and rim' }
export const browGainOn = (G) => Math.abs(G - 1) > 1e-3

/**
 * Brow + horn transforms for one side at gain G ≠ 1 (pure). b = this brow, bo = the other, tilt = browTilt.
 * K (mm / deg, per puppet): lift, up, down (soft limits), pull, drop, snout, tilt, tiltMax, lowTip, raiseTip,
 * asymLift, asymRot, hornLift, hornMax, hornTilt, z (lift off the face when moving, so a brow overlapping a horn or
 * the eye socket sits on top instead of z-fighting), lid (lowered brow → upper-lid closure).
 */
export function browPose(G, { b, bo, tilt, snout, sx }, K) {
  const g = G - 1, g1 = clamp(g, 0, 1)
  const c = browContrast(G) // silhouette / legibility treatment, in with the gain
  K = { ...K, up: K.up + ((K.upC ?? K.up) - K.up) * c, asymLift: K.asymLift * (1 + 0.5 * c), asymRot: K.asymRot * (1 + 0.3 * c) }
  const sc = (x, lim) => lim * Math.tanh(x / lim)
  const a = (b - bo) / 2 // asymmetry: + for the higher brow
  let ty = K.lift * b * (1 + 0.45 * g) + K.asymLift * a * g - K.drop * Math.max(0, tilt) * (1 + 0.3 * g) - K.snout * snout
  ty = ty >= 0 ? sc(ty, K.up) : sc(ty, K.down)
  const tx = -sx * K.pull * Math.max(0, tilt) * (1 + 0.5 * g)
  let rz = tilt * K.tilt * (1 + 0.5 * g) + K.lowTip * Math.max(0, -b) * (1 + 0.4 * g) - K.raiseTip * Math.max(0, b) * (1 + 0.6 * g) + K.asymRot * Math.max(0, a) * g
  rz = sc(rz, K.tiltMax)
  // shape: the arch peaks when raised and flattens when angry; a little longer either way
  // (with contrast: a stronger arch peak on a shorter raise — the brow shoots up but stays clear of the horn band — and a
  //  slightly thicker bar)
  const sy = Math.max(0.72, (1 + (0.3 + 0.2 * c) * Math.max(0, b) * g1 - 0.24 * Math.max(0, tilt) * g1) * (1 + 0.08 * c))
  const sxx = 1 + 0.05 * Math.max(0, b) * g1 + 0.04 * Math.max(0, tilt) * g1
  const moved = Math.abs(ty) + Math.abs(rz) + Math.abs(tx) > 0.05
  const hy = Math.min(K.hornMax, K.hornLift * b * (1 + 0.3 * g))
  return {
    // a moving brow also lifts off the face with its travel, so the key light drops a shadow under it (reads at distance)
    brow: { t: [tx, ty, moved ? K.z + (K.pop ?? 0) * (g1 + c) * Math.min(1, Math.abs(ty) / K.up + Math.abs(rz) / K.tiltMax) : 0], r: [0, 0, sx * rz * DEG], s: [sxx, sy, 1] },
    horn: { t: [0, hy, 0], r: [0, 0, sx * (tilt * K.hornTilt + b * 5) * (1 + 0.3 * g) * DEG] },
    lid: (K.lid + (K.lidC ?? 0) * c) * Math.max(0, -b) * g1,
    c,
  }
}

/** 0 … 1: how much of the legibility treatment (halo, burnish, stand-off) a gain brings in */
export const browContrast = (G) => clamp((G - 1) / 0.6, 0, 1)

/**
 * A soft dark halo in the ground round a relief island — soot / dark inlay in the sunk field, as on real Shang
 * bronzes — so the island's silhouette reads against a face of the same patina. Built from the island's own
 * footprint (dilated, blurred), parented to the island's node so it moves with it. Hidden until set(k > 0).
 * o: { spread (mm), z (mm above the face plane: above the wall's cast sag, below the island's tops), strength }
 */
export function islandHalo(face, name, { spread = 6, z = 0.3, strength = 0.8, color = '#0b0805' } = {}) {
  const I = face.islands[name]
  const src = I.mesh.material.alphaMap.image // { data (RGBA, row 0 = bottom), width, height }
  const { x0, y0, W, H } = I.panel
  const ppm = src.width / W
  const pad = Math.ceil(spread * 2.2 * ppm)
  const w = src.width + 2 * pad, h = src.height + 2 * pad
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  const ga = a.getContext('2d')
  const img = ga.createImageData(src.width, src.height)
  for (let i = 0; i < src.width * src.height; i++) {
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 0
    img.data[i * 4 + 3] = src.data[i * 4]
  }
  ga.putImageData(img, pad, pad) // canvas row 0 = panel bottom (flipY off below)
  const b2 = document.createElement('canvas')
  b2.width = w
  b2.height = h
  const gb = b2.getContext('2d')
  gb.filter = `blur(${(spread * ppm) / 2}px)`
  for (let k = 0; k < 3; k++) gb.drawImage(k ? b2 : a, 0, 0) // spread outward
  gb.filter = 'none'
  const out = gb.getImageData(0, 0, w, h)
  for (let i = 0; i < w * h; i++) out.data[i * 4 + 3] = Math.min(255, out.data[i * 4 + 3] * 1.7)
  const col = new THREE.Color(color)
  for (let i = 0; i < w * h; i++) {
    out.data[i * 4] = col.r * 255
    out.data[i * 4 + 1] = col.g * 255
    out.data[i * 4 + 2] = col.b * 255
  }
  gb.putImageData(out, 0, 0)
  const tex = new THREE.CanvasTexture(b2)
  tex.flipY = false
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })
  const mm = (px) => px / ppm
  const pp = I.mesh.parent.userData.facePos
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(mm(w), mm(h)), mat)
  plane.position.set(x0 + W / 2 - pp[0], y0 + H / 2 - pp[1], z)
  plane.name = 'halo:' + name
  plane.visible = false
  plane.castShadow = plane.receiveShadow = false
  I.mesh.parent.add(plane)
  return {
    mesh: plane,
    set(k) {
      plane.visible = k > 0.001
      mat.opacity = strength * clamp(k, 0, 1)
    },
  }
}

/** the island burnish that comes with contrast: worn high relief catching the fire (added to the live patina) */
export const BROW_BURNISH = { tops: 0.45, wear: 0.45, polish: 0.35, malachite: -0.45, matte: -0.4, dulling: -0.3, tarnish: -0.2 }
export function setIslandBurnish(boost, base, c) {
  for (const k of Object.keys(BROW_BURNISH)) boost[k] = (base[k] ?? 0) + BROW_BURNISH[k] * c
}
