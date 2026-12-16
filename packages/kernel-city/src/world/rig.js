// The puppet rig every inhabitant of the city is built on: a stubby toon
// figure with a big readable head, ink-dot eyes, brows and a mouth that opens
// with the voice. Looks (src/world/looks/*.js) dress it: coats, hats, props.
//
// Units are metres; the root sits at the feet and faces +Z. Everything is set
// from a state object each frame — no internal clocks — so a frame of the film
// is the same however you got to it:
//
//   fig.set({
//     t,                      // seconds (blinks, breathing, idle sway)
//     pos, facing,            // Vector3, radians about +Y (0 = facing +Z)
//     walk,                   // stride phase in cycles (keeps increasing while walking), or null
//     pose: { point: 1 },     // weights over POSES (idle underneath)
//     emote: 'skeptical',     // a FACES key, or { skeptical: 0.7, happy: 0.3 }
//     talk,                   // 0..1 mouth opening this frame
//     look,                   // Vector3 world target for the head, or null
//     scale, visible,
//   })
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// ---------------------------------------------------------------- materials
let _ramp
export function toonRamp() {
  if (!_ramp) {
    _ramp = new THREE.DataTexture(new Uint8Array([110, 185, 255]), 3, 1, THREE.RedFormat)
    _ramp.minFilter = _ramp.magFilter = THREE.NearestFilter
    _ramp.needsUpdate = true
  }
  return _ramp
}
const _mats = new Map()
export function toon(color, extra = {}) {
  const key = `${color}|${JSON.stringify(extra)}`
  if (!_mats.has(key)) _mats.set(key, new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(), ...extra }))
  return _mats.get(key)
}
export const INK = '#1b1714'
const _ol = new Map()
// Inverted-hull outline: the mesh's own geometry, pushed out along its normals,
// back faces only, in ink.
function outlineMat(w) {
  if (!_ol.has(w)) {
    const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${w.toFixed(4)};`)
    }
    m.customProgramCacheKey = () => `outline${w}`
    _ol.set(w, m)
  }
  return _ol.get(w)
}
export function outline(mesh, w = 0.012) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat(w))
  o.castShadow = false
  o.name = 'outline'
  mesh.add(o)
  return mesh
}
export function part(geo, color, { ol = 0.012, shadow = true, extra } = {}) {
  const m = new THREE.Mesh(geo, toon(color, extra))
  m.castShadow = shadow
  if (ol) outline(m, ol)
  return m
}
export const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))

// Text on a canvas, as a texture: signs, badges, stencils.
export function textTexture(text, { w = 256, h = 128, fg = INK, bg = null, font = '800 96px ui-rounded, system-ui, sans-serif', pad = 0 } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
  }
  g.fillStyle = fg
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  // shrink to fit
  let size = parseFloat(font.match(/(\d+)px/)[1])
  while (g.measureText(text).width > w - 2 * pad - 8 && size > 8) {
    size -= 4
    g.font = font.replace(/\d+px/, `${size}px`)
  }
  g.fillText(text, w / 2, h / 2 + size * 0.04)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function decal(tex, w, h, { transparent = true } = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent, depthWrite: !transparent, toneMapped: false }))
}

// ---------------------------------------------------------------- deterministic noise
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
const smooth = (x) => x * x * (3 - 2 * x)
export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
// 0 open .. 1 shut; a blink every ~3-5 s, sometimes a double
export function blinkAt(t, seed = 0) {
  const P = 3.9
  const k = Math.floor(t / P)
  const at = k * P + hash(k + seed * 17.3) * (P - 0.5)
  const d = t - at
  const one = (x) => (x < 0 || x > 0.16 ? 0 : x < 0.06 ? x / 0.06 : 1 - (x - 0.06) / 0.1)
  return Math.max(one(d), hash(k * 3.1 + seed) > 0.75 ? one(d - 0.22) : 0)
}

// ---------------------------------------------------------------- poses
// Joint angles in radians. s = shoulder (x: forward is negative, z: outward is
// + for the left arm, - for the right; st: twist about the upper arm, which
// turns the plane the elbow bends in), e = elbow (x: bends forward, negative),
// head: x pitch (down +), y yaw, z tilt. lean: torso pitch forward.
// Left is the figure's own left (+X when it faces +Z).
const J = ['lsx', 'lsy', 'lsz', 'lst', 'lex', 'rsx', 'rsy', 'rsz', 'rst', 'rex', 'hx', 'hy', 'hz', 'lean', 'twist', 'crouch']
export const POSES = {
  idle: { lsz: 0.13, rsz: -0.13, lex: -0.18, rex: -0.18 },
  point: { lsz: 0.13, lex: -0.25, rsx: -1.5, rsz: -0.08, rex: -0.05, hy: -0.12, lean: 0.04, twist: -0.12 },
  think: { lsx: -0.35, lsz: 0.08, lst: -1.25, lex: -1.55, rsx: -1.0, rsz: 0.85, rst: 0.5, rex: -2.35, hz: 0.12, hx: -0.06 },
  shrug: { lsx: -0.35, lsz: 0.55, lex: -1.35, rsx: -0.35, rsz: -0.55, rex: -1.35, hz: 0.16, hx: -0.05 },
  hips: { lsx: 0.1, lsz: 0.62, lst: -1.45, lex: -1.75, rsx: 0.1, rsz: -0.62, rst: 1.45, rex: -1.75, lean: -0.03 },
  notebook: { lsx: -1.05, lsz: -0.3, lex: -1.05, rsx: -0.85, rsz: 0.22, rex: -1.35, hx: 0.3 },
  type: { lsx: -0.95, lsz: -0.1, lex: -0.55, rsx: -0.95, rsz: 0.1, rex: -0.55, hx: 0.22, lean: 0.08 },
  wave: { lsz: 0.13, lex: -0.18, rsz: -2.5, rex: -0.35, hz: -0.08 },
  knock: { lsz: 0.13, lex: -0.18, rsx: -1.25, rsz: -0.1, rex: -1.25, lean: 0.06 },
  arms: { lsx: -0.35, lsz: 0.12, lst: -1.0, lex: -1.95, rsx: -0.45, rsz: -0.12, rst: 1.0, rex: -1.9, hx: -0.04 }, // arms folded
  lookup: { lsz: 0.2, rsz: -0.2, lex: -0.1, rex: -0.1, hx: -0.55, lean: -0.08 },
  crouch: { lsx: -0.4, lsz: 0.15, lex: -0.9, rsx: -0.4, rsz: -0.15, rex: -0.9, hx: 0.35, lean: 0.35, crouch: 1 },
}
// little motions layered on a pose, by time
const WIGGLE = {
  wave: (t, o) => (o.rsz += Math.sin(t * 9) * 0.25),
  knock: (t, o) => (o.rex += Math.max(0, Math.sin(t * 11)) * 0.55),
  type: (t, o) => {
    o.lex += Math.sin(t * 23) * 0.08
    o.rex += Math.sin(t * 19 + 1) * 0.08
  },
  notebook: (t, o) => (o.rex += Math.sin(t * 14) * 0.06),
}

// ---------------------------------------------------------------- faces
// brow: [raise, tilt] each side (tilt + = inner end down = cross), eye: size, squint
export const FACES = {
  neutral: { bl: [0, 0], br: [0, 0], eye: 1, squint: 0, mouth: 'flat', smile: 0.15 },
  happy: { bl: [0.02, -0.1], br: [0.02, -0.1], eye: 1, squint: 0.35, mouth: 'smile', smile: 1 },
  skeptical: { bl: [0.035, -0.15], br: [-0.01, 0.35], eye: 1, squint: 0.25, mouth: 'flat', smile: -0.2, side: 0.02 },
  surprised: { bl: [0.05, -0.05], br: [0.05, -0.05], eye: 1.3, squint: 0, mouth: 'o', smile: 0 },
  worried: { bl: [0.025, -0.45], br: [0.025, -0.45], eye: 1.05, squint: 0, mouth: 'frown', smile: -0.6 },
  determined: { bl: [-0.015, 0.4], br: [-0.015, 0.4], eye: 0.95, squint: 0.3, mouth: 'flat', smile: -0.1 },
  smug: { bl: [0.01, 0.1], br: [0.03, -0.1], eye: 0.95, squint: 0.45, mouth: 'smile', smile: 0.6, side: -0.025 },
}
function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = { bl: [0, 0], br: [0, 0], eye: 0, squint: 0, smile: 0, side: 0, mouth: 'flat' }
  let tot = 0
  let best = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACES[k]
    if (!f || !v) continue
    tot += v
    out.bl[0] += f.bl[0] * v
    out.bl[1] += f.bl[1] * v
    out.br[0] += f.br[0] * v
    out.br[1] += f.br[1] * v
    out.eye += f.eye * v
    out.squint += f.squint * v
    out.smile += f.smile * v
    out.side += (f.side || 0) * v
    if (v > best) {
      best = v
      out.mouth = f.mouth
    }
  }
  if (!tot) return mixFace('neutral')
  for (const k of ['eye', 'squint', 'smile', 'side']) out[k] /= tot
  out.bl = out.bl.map((x) => x / tot)
  out.br = out.br.map((x) => x / tot)
  return out
}

// ---------------------------------------------------------------- the figure
const _v = new THREE.Vector3()
const _q = new THREE.Quaternion()
const Z = new THREE.Vector3(0, 0, 1)

// look: {
//   skin, body, legs, shoes, sleeves, hands, eyes (ink), cheeks?,
//   head: { r, squash: [x, y, z] }, seed,
//   torso: 'coat' (a flared lathe) | 'capsule'
// }
export function makeFigure(look) {
  const L = {
    skin: '#f3e9d2',
    body: '#d9a441',
    legs: '#2b3550',
    shoes: '#2a211b',
    hands: '#f3e9d2',
    head: { r: 0.36, squash: [1, 0.93, 0.95] },
    seed: 1,
    ...look,
  }
  const sleeves = L.sleeves || L.body
  const root = new THREE.Group()
  root.name = L.id || 'figure'
  const rig = new THREE.Group() // scaled by set({scale})
  root.add(rig)

  // blob shadow: reads at any distance, even when real shadows are off
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }),
  )
  blob.rotation.x = -Math.PI / 2
  blob.position.y = 0.004
  blob.renderOrder = -1
  rig.add(blob)

  const hips = new THREE.Group()
  hips.position.y = 0.5
  rig.add(hips)

  // legs
  const legs = {}
  for (const side of [1, -1]) {
    const j = new THREE.Group()
    j.position.set(0.11 * side, 0, 0)
    const leg = part(new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), L.legs)
    leg.position.y = -0.22
    const foot = part(rbox(0.15, 0.08, 0.24, 0.035), L.shoes)
    foot.position.set(0, -0.455, 0.045)
    j.add(leg, foot)
    hips.add(j)
    legs[side > 0 ? 'l' : 'r'] = j
  }

  // torso
  const torso = new THREE.Group()
  hips.add(torso)
  if (L.torso === 'capsule') {
    const b = part(new THREE.CapsuleGeometry(0.25, 0.3, 6, 18), L.body)
    b.position.y = 0.22
    torso.add(b)
  } else {
    const prof = L.coatProfile || [
      [0.0, -0.33], [0.31, -0.33], [0.29, -0.2], [0.25, 0.02], [0.245, 0.12], [0.27, 0.3], [0.255, 0.42], [0.18, 0.5], [0.09, 0.55], [0.0, 0.56],
    ]
    const coat = part(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28), L.body)
    torso.add(coat)
  }

  // arms
  const arms = {}
  const hands = {}
  for (const side of [1, -1]) {
    const s = new THREE.Group()
    s.position.set(0.255 * side, 0.43, 0)
    s.rotation.order = 'YZX'
    const tw = new THREE.Group()
    s.add(tw)
    const up = part(new THREE.CapsuleGeometry(0.068, 0.17, 4, 10), sleeves)
    up.position.y = -0.13
    const cuff = part(new THREE.CylinderGeometry(0.078, 0.078, 0.05, 12), L.cuffs || sleeves, { ol: 0.008 })
    const e = new THREE.Group()
    e.position.y = -0.27
    const fore = part(new THREE.CapsuleGeometry(0.062, 0.15, 4, 10), sleeves)
    fore.position.y = -0.1
    cuff.position.y = -0.2
    const h = new THREE.Group()
    h.position.y = -0.27
    const hand = part(new THREE.SphereGeometry(0.072, 14, 10), L.hands)
    h.add(hand)
    e.add(fore, cuff, h)
    tw.add(up, e)
    torso.add(s)
    arms[side > 0 ? 'l' : 'r'] = { s, tw, e }
    hands[side > 0 ? 'l' : 'r'] = h
  }

  // head
  const neck = new THREE.Group()
  neck.position.y = 0.53
  torso.add(neck)
  const head = new THREE.Group()
  const { r, squash } = L.head
  head.position.y = r * squash[1] * 0.92
  neck.add(head)
  const skull = part(new THREE.SphereGeometry(r, 32, 22), L.skin, { ol: 0.014 })
  skull.scale.set(...squash)
  head.add(skull)

  // a point on the head's surface along direction d (head-local), and the
  // rotation that lays a flat feature onto it
  const surf = (dx, dy, dz, out = 0.004) => {
    _v.set(dx, dy, dz).normalize()
    const p = new THREE.Vector3(_v.x * r * squash[0], _v.y * r * squash[1], _v.z * r * squash[2])
    const n = new THREE.Vector3(_v.x / squash[0], _v.y / squash[1], _v.z / squash[2]).normalize()
    p.addScaledVector(n, out)
    return { p, q: new THREE.Quaternion().setFromUnitVectors(Z, n) }
  }
  const face = new THREE.Group()
  head.add(face)

  const inkMat = new THREE.MeshBasicMaterial({ color: L.eyes || INK })
  const eyes = {}
  const brows = {}
  for (const side of [1, -1]) {
    const k = side > 0 ? 'l' : 'r'
    const { p, q } = surf(0.31 * side, 0.1, 0.94, 0.0)
    const g = new THREE.Group()
    g.position.copy(p)
    g.quaternion.copy(q)
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), inkMat)
    dot.scale.set(0.85, 1.05, 0.38)
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.016, 10), new THREE.MeshBasicMaterial({ color: '#fff' }))
    glint.position.set(0.02, 0.026, 0.075)
    dot.add(glint)
    g.add(dot)
    face.add(g)
    eyes[k] = { g, dot, base: p.clone() }
    const b = surf(0.31 * side, 0.36, 0.86, 0.006)
    const bg = new THREE.Group()
    bg.position.copy(b.p)
    bg.quaternion.copy(b.q)
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.085, 3, 8), inkMat)
    brow.rotation.z = Math.PI / 2
    const bw = new THREE.Group()
    bw.add(brow)
    bg.add(bw)
    face.add(bg)
    brows[k] = { g: bg, w: bw, base: b.p.clone(), side }
  }

  // mouth: a line that curves (smile/frown), an O, and an open shape for speech
  const m = surf(0, -0.36, 0.93, 0.002)
  const mouth = new THREE.Group()
  mouth.position.copy(m.p)
  mouth.quaternion.copy(m.q)
  face.add(mouth)
  const mouthBase = m.p.clone()
  const arcGeo = (curv) => {
    // a short curve as a tube: curv > 0 smiles
    const pts = []
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12 - 0.5) * 0.15
      pts.push(new THREE.Vector3(x, curv * (x * x * 30 - 0.17), 0))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.011, 6, false)
  }
  const mouthLines = {}
  for (const [k, c] of [['smile', 0.06], ['flat', 0.0], ['frown', -0.05]]) {
    mouthLines[k] = new THREE.Mesh(arcGeo(c), inkMat)
    mouth.add(mouthLines[k])
  }
  const open = new THREE.Group()
  const lip = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), inkMat)
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), new THREE.MeshBasicMaterial({ color: '#c8574e' }))
  tongue.position.set(0, -0.028, 0.001)
  tongue.scale.y = 0.6
  open.add(lip, tongue)
  mouth.add(open)
  const oMouth = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.036, 18), inkMat)
  mouth.add(oMouth)

  const fig = {
    id: L.id,
    look: L,
    root,
    rig,
    parts: { hips, torso, neck, head, skull, face, hands, arms, legs, blob, mouth },
    surf,
    // a world-space point at the top of the head (for "who's talking" markers)
    crown: new THREE.Vector3(),
    set(o) {
      const t = o.t ?? 0
      if (o.pos) root.position.copy(o.pos)
      if (o.facing != null) root.rotation.y = o.facing
      if (o.visible != null) root.visible = o.visible
      rig.scale.setScalar(o.scale ?? 1)

      // ---- body
      const P = {}
      for (const j of J) P[j] = POSES.idle[j] || 0
      const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
      for (const [k, w] of Object.entries(pose)) {
        const p = POSES[k]
        if (!p || !w) continue
        const wig = { ...p }
        if (WIGGLE[k]) WIGGLE[k](t + L.seed, wig)
        for (const j of J) P[j] += ((wig[j] ?? p[j] ?? 0) - (POSES.idle[j] || 0)) * w
      }
      // breathing and a slow idle sway
      const breathe = Math.sin(t * 2.1 + L.seed) * 0.5 + 0.5
      torso.scale.set(1 + breathe * 0.012, 1 + breathe * 0.018, 1 + breathe * 0.012)
      P.hz += Math.sin(t * 0.7 + L.seed * 2) * 0.03
      P.hy += Math.sin(t * 0.43 + L.seed) * 0.04

      // walk
      let bob = 0
      let swing = 0
      const walking = o.walk != null
      if (walking) {
        const ph = o.walk * Math.PI * 2
        swing = Math.sin(ph)
        bob = Math.abs(Math.cos(ph)) * 0.045
        P.lsx += -swing * 0.5 * (1 - (pose.point || 0))
        P.rsx += swing * 0.5 * (1 - (pose.point || 0) - (pose.notebook || 0))
        P.lean += 0.05
        P.hz += swing * 0.03
      }
      legs.l.rotation.x = walking ? swing * 0.55 : 0
      legs.r.rotation.x = walking ? -swing * 0.55 : 0
      const crouch = P.crouch || 0
      hips.position.y = 0.5 + bob - crouch * 0.12
      legs.l.rotation.x -= crouch * 0.5
      legs.r.rotation.x -= crouch * 0.5
      torso.rotation.set(P.lean, P.twist, walking ? swing * 0.04 : 0)

      arms.l.s.rotation.set(P.lsx, P.lsy, P.lsz)
      arms.l.tw.rotation.y = P.lst
      arms.l.e.rotation.x = P.lex
      arms.r.s.rotation.set(P.rsx, P.rsy, P.rsz)
      arms.r.tw.rotation.y = P.rst
      arms.r.e.rotation.x = P.rex

      // ---- head: pose, plus a look target (clamped)
      let yaw = P.hy
      let pitch = P.hx
      if (o.look) {
        root.updateMatrixWorld(true)
        neck.getWorldPosition(_v)
        const d = o.look.clone().sub(_v)
        const fy = root.rotation.y
        const lx = Math.cos(fy) * d.x - Math.sin(fy) * d.z
        const lz = Math.sin(fy) * d.x + Math.cos(fy) * d.z
        const wantYaw = Math.atan2(lx, lz)
        const wantPitch = -Math.atan2(d.y, Math.hypot(lx, lz))
        const lw = o.lookWeight ?? 1
        yaw += THREE.MathUtils.clamp(wantYaw, -1.1, 1.1) * lw
        pitch += THREE.MathUtils.clamp(wantPitch, -0.6, 0.5) * lw
      }
      neck.rotation.set(pitch * 0.35, yaw * 0.35, P.hz * 0.4)
      head.rotation.set(pitch * 0.65, yaw * 0.65, P.hz * 0.6, 'YXZ')

      // ---- face
      const F = mixFace(o.emote)
      const blink = Math.max(blinkAt(t, L.seed), o.blink || 0)
      const lid = 1 - Math.max(blink, F.squint * 0.55)
      for (const k of ['l', 'r']) {
        const e = eyes[k]
        e.dot.scale.set(0.85 * F.eye, Math.max(0.08, 1.05 * F.eye * lid), 0.38)
      }
      for (const k of ['l', 'r']) {
        const b = brows[k]
        const [raise, tilt] = F[k === 'l' ? 'bl' : 'br']
        b.w.position.y = raise + (F.eye - 1) * 0.04
        b.w.rotation.z = -tilt * b.side * 0.9
      }
      const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
      mouth.position.copy(mouthBase)
      mouth.position.x += F.side
      const speaking = talk > 0.08
      for (const [k, mesh] of Object.entries(mouthLines)) mesh.visible = !speaking && F.mouth === k
      oMouth.visible = !speaking && F.mouth === 'o'
      open.visible = speaking
      if (speaking) {
        open.scale.set(0.75 + talk * 0.35 + Math.max(0, F.smile) * 0.25, 0.18 + talk * 0.62, 1)
        open.position.y = -0.008 * talk
      }
      if (!speaking && F.mouth === 'smile') mouthLines.smile.scale.y = 0.5 + Math.max(0, F.smile) * 0.8

      head.getWorldPosition(fig.crown)
      fig.crown.y += r * squash[1] + 0.05
      if (fig.onSet) fig.onSet(o, t)
    },
  }
  fig.set({ t: 0 })
  return fig
}
