// Non-speaking extras. Kernel staff are teal; Heights staff are navy, cream
// and mustard.
//
//   operator   lift operator at the foot of every lift: teal, teal peaked cap,
//              a rubber stamp.        set({ stamp: 0..1 }) 0 raised .. 1 struck
//   concierge  Library Lane concierge (libc): cream jacket, striped mustard
//              pillbox cap, a rubber stamp.   set({ stamp: 0..1 })
//   clerk      Signal Post / turnstile clerk: teal, eyeshade, a satchel of
//              telegrams.             set({ telegram: 0..1 | string }) a
//              telegram in hand (> 0.5; a string sets its text, default 'HUP')
//   watchman   the night watchman (PID 0, the idle task): deep-teal coat,
//              nightcap, a lantern.   set({ lamp: 0..1 (default 1), doze: 0..1 })
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, addOnSet, poseOf, label, cachedText, basic } from './common.js'

function rubberStamp() {
  const g = new THREE.Group()
  const knob = part(new THREE.SphereGeometry(0.04, 10, 8), PAL.mustard, { ol: 0.004 })
  knob.position.y = 0.09
  const stem = part(new THREE.CylinderGeometry(0.016, 0.02, 0.08, 8), PAL.mustard, { ol: 0.004 })
  stem.position.y = 0.04
  const base = part(rbox(0.11, 0.035, 0.07, 0.008), PAL.navy, { ol: 0.004 })
  const pad = part(new THREE.BoxGeometry(0.1, 0.012, 0.06), PAL.pink, { ol: 0 })
  pad.position.y = -0.022
  g.add(knob, stem, base, pad)
  return g
}

function stampArm(fig) {
  const st = rubberStamp()
  st.position.set(0, -0.05, 0.02)
  st.rotation.set(Math.PI, 0, 0)
  fig.parts.hands.r.add(st)
  addOnSet(fig, (o) => {
    const k = THREE.MathUtils.clamp(o.stamp ?? 0, 0, 1)
    if (k > 0) {
      fig.parts.arms.r.s.rotation.x += k * 0.55
      fig.parts.arms.r.e.rotation.x += k * 0.9
      fig.parts.torso.rotation.x += k * 0.08
    }
  })
}

function peakedCap(color, band, peakColor) {
  const cap = new THREE.Group()
  const crown = part(new THREE.CylinderGeometry(0.3, 0.27, 0.15, 22), color)
  crown.position.y = 0.075
  const top = part(new THREE.CylinderGeometry(0.33, 0.3, 0.04, 22), color, { ol: 0.007 })
  top.position.y = 0.16
  const b = part(new THREE.CylinderGeometry(0.275, 0.275, 0.045, 22, 1, true), band, { ol: 0 })
  b.position.y = 0.028
  const peak = part(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 18, 1, false, -Math.PI / 2, Math.PI), peakColor, { ol: 0.006 })
  peak.position.set(0, 0, 0.14)
  peak.rotation.x = 0.25
  cap.add(crown, top, b, peak)
  return cap
}

function staff({ id, body, sleeves, legs, shoes = PAL.navy, seed, height, boxy = true }) {
  const fig = makeFigure({ id, skin: PAL.paper, body, sleeves: sleeves || body, legs, shoes, hands: PAL.paper, eyes: PAL.navy, torso: boxy ? 'capsule' : 'coat', head: { r: 0.34, squash: [1, 0.94, 0.96] }, seed })
  if (boxy) {
    const b = fig.parts.torso.children.find((c) => c.isMesh)
    regeo(b, rbox(0.52, 0.72, 0.38, 0.09))
    b.position.y = 0.2
    moveArms(fig, 0.3, 0.45, 1)
    fig.parts.neck.position.y = 0.56
  }
  fig.height = height
  return fig
}

export function makeOperator(seed = 0) {
  const fig = staff({ id: 'operator', body: PAL.teal, legs: PAL.tealDeep, seed: 23 + seed, height: 1.7 })
  const cap = peakedCap(PAL.teal, PAL.tealDeep, PAL.tealDeep)
  const plate = part(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 14).rotateX(Math.PI / 2), PAL.mustard, { ol: 0.004 })
  plate.position.set(0, 0.085, 0.29)
  cap.add(plate)
  cap.position.set(0, 0.23, 0)
  fig.parts.head.add(cap)
  // a tealDeep tabard stripe and a mustard whistle chain
  const stripe = part(new THREE.BoxGeometry(0.1, 0.72, 0.01), PAL.tealDeep, { ol: 0 })
  stripe.position.set(0, 0.2, 0.192)
  fig.parts.torso.add(stripe)
  stampArm(fig)
  inkNavy(fig.root)
  barMouth(fig)
  return wrap(fig, { height: 1.7, kind: 'operator' })
}

function stripeTex() {
  return cachedText('concierge-stripes', () => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 16
    const g = c.getContext('2d')
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? PAL.paper : PAL.mustard
      g.fillRect(i * 16, 0, 16, 16)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.repeat.set(2, 1)
    return t
  })
}
export function makeConcierge(seed = 0) {
  const fig = staff({ id: 'concierge', body: PAL.navyLight, sleeves: PAL.navyLight, legs: PAL.navy, seed: 29 + seed, height: 1.7 })
  // a cream shirt front, a mustard bow, two cream lapel stripes
  const v = new THREE.Shape()
  v.moveTo(-0.1, 0)
  v.lineTo(0.1, 0)
  v.lineTo(0, -0.22)
  v.lineTo(-0.1, 0)
  const shirt = part(new THREE.ShapeGeometry(v), PAL.paper, { ol: 0 })
  shirt.position.set(0, 0.56, 0.192)
  const bow = part(rbox(0.13, 0.05, 0.03, 0.012), PAL.mustard, { ol: 0.004 })
  bow.position.set(0, 0.52, 0.2)
  fig.parts.torso.add(shirt, bow)
  for (const s of [1, -1]) {
    const st = part(new THREE.BoxGeometry(0.035, 0.6, 0.012), PAL.mustard, { ol: 0 })
    st.position.set(0.2 * s, 0.18, 0.19)
    fig.parts.torso.add(st)
  }
  // striped pillbox cap
  const cap = new THREE.Group()
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.18, 24, 1, true), new THREE.MeshToonMaterial({ map: stripeTex() }))
  side.position.y = 0.09
  side.castShadow = true
  const lid = part(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 24), PAL.mustard, { ol: 0.007 })
  lid.position.y = 0.18
  const rim = part(new THREE.TorusGeometry(0.28, 0.018, 6, 24), PAL.navy, { ol: 0 })
  rim.rotation.x = Math.PI / 2
  cap.add(side, lid, rim)
  cap.position.set(0, 0.22, 0)
  cap.rotation.z = 0.08
  fig.parts.head.add(cap)
  stampArm(fig)
  inkNavy(fig.root)
  barMouth(fig)
  return wrap(fig, { height: 1.7, kind: 'concierge' })
}

export function makeClerk(seed = 0) {
  const fig = staff({ id: 'clerk', body: PAL.teal, legs: PAL.tealDeep, seed: 31 + seed, height: 1.6 })
  // eyeshade visor
  const vis = new THREE.Group()
  const band = part(new THREE.CylinderGeometry(0.33, 0.33, 0.05, 24, 1, true), PAL.tealDeep, { ol: 0.004 })
  const shade = part(new THREE.CylinderGeometry(0.3, 0.42, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), PAL.teal, { ol: 0.006, extra: { side: THREE.DoubleSide } })
  shade.position.set(0, -0.01, 0.06)
  shade.rotation.x = 0.35
  vis.add(band, shade)
  vis.position.set(0, 0.17, 0.01)
  vis.rotation.x = -0.1
  fig.parts.head.add(vis)
  // a satchel of telegrams on a strap across the body
  const strap = part(new THREE.BoxGeometry(0.05, 0.9, 0.02), PAL.tealDeep, { ol: 0 })
  strap.position.set(0, 0.2, 0.2)
  strap.rotation.z = 0.62
  const bag = part(rbox(0.3, 0.22, 0.1, 0.03), PAL.tealDeep, { ol: 0.006 })
  bag.position.set(-0.3, -0.05, 0.08)
  for (let i = 0; i < 3; i++) {
    const env = part(new THREE.BoxGeometry(0.08, 0.1, 0.01), i === 1 ? PAL.pinkPale : PAL.paper, { ol: 0.003 })
    env.position.set(-0.08 + i * 0.075, 0.12, 0.0 - i * 0.012)
    env.rotation.z = (i - 1) * 0.15
    bag.add(env)
  }
  fig.parts.torso.add(strap, bag)
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.6, kind: 'clerk' })
  const set = fig.set
  fig.set = (o = {}) => {
    const tg = o.telegram
    if (tg && (typeof tg === 'string' || tg > 0.5) && !o.ticket) return set({ ...o, ticket: { text: typeof tg === 'string' ? tg : 'HUP', ink: PAL.pink } })
    return set(o)
  }
  return fig
}

export function makeWatchman(seed = 0) {
  const fig = makeFigure({
    id: 'watchman',
    skin: PAL.paper,
    body: PAL.tealDeep,
    sleeves: PAL.tealDeep,
    coatDark: PAL.teal,
    legs: PAL.navy,
    shoes: PAL.navy,
    hands: PAL.paper,
    eyes: PAL.navy,
    head: { r: 0.35, squash: [1.02, 0.93, 0.96] },
    seed: 37 + seed,
  })
  const { head, hands } = fig.parts
  // a long nightcap, flopping over, with a mustard pompom
  const cap = new THREE.Group()
  const brim = part(new THREE.TorusGeometry(0.31, 0.04, 6, 24), PAL.paper, { ol: 0.004 })
  brim.rotation.x = Math.PI / 2
  const cone = part(new THREE.ConeGeometry(0.31, 0.62, 18, 4, true).translate(0, 0.31, 0), PAL.paper, { extra: { side: THREE.DoubleSide } })
  cone.rotation.set(-0.5, 0, 0.6)
  const pom = part(new THREE.SphereGeometry(0.06, 10, 8), PAL.mustard, { ol: 0.004 })
  pom.position.set(-0.36, 0.42, -0.3)
  cap.add(brim, cone, pom)
  cap.position.y = 0.2
  head.add(cap)
  // a white moustache
  const tache = part(rbox(0.2, 0.06, 0.05, 0.02), PAL.navyLight, { ol: 0.004 })
  const mp = fig.surf(0, -0.2, 0.98, 0.01)
  tache.position.copy(mp.p)
  tache.quaternion.copy(mp.q)
  head.add(tache)
  // the lantern in his left hand: a mustard cage round a printed glow disc
  const lantern = new THREE.Group()
  const ring = part(new THREE.TorusGeometry(0.035, 0.01, 6, 12), PAL.navy, { ol: 0 })
  ring.position.y = 0.03
  const lidC = part(new THREE.ConeGeometry(0.09, 0.07, 6), PAL.navy, { ol: 0.004 })
  lidC.position.y = -0.04
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 6), basic(PAL.mustard))
  glass.position.y = -0.15
  glass.userData.dynamic = true
  const base = part(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 6), PAL.navy, { ol: 0.004 })
  base.position.y = -0.235
  for (let i = 0; i < 3; i++) {
    const bar = part(new THREE.BoxGeometry(0.012, 0.16, 0.012), PAL.navy, { ol: 0 })
    const a = (i / 3) * Math.PI * 2
    bar.position.set(Math.cos(a) * 0.08, -0.15, Math.sin(a) * 0.08)
    lantern.add(bar)
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, toneMapped: false, color: PAL.mustard }))
  glow.scale.set(0.6, 0.6, 1)
  glow.position.y = -0.15
  glow.userData.noMeasure = true
  lantern.add(ring, lidC, glass, base, glow)
  lantern.position.set(0, -0.05, 0.02)
  lantern.userData.noMeasure = true
  hands.l.add(lantern)
  addOnSet(fig, (o, t) => {
    const lamp = o.lamp ?? 1
    glow.visible = lamp > 0.01
    glow.material.opacity = lamp * (0.75 + Math.sin(t * 5.3) * 0.08)
    glass.material = lamp > 0.3 ? basic(PAL.mustard) : basic('#8C6E2C')
    // keep the lantern hanging plumb from his hand
    fig.root.updateMatrixWorld(true)
    hands.l.getWorldQuaternion(_qa)
    fig.root.getWorldQuaternion(_qb)
    lantern.quaternion.copy(_qa).invert().multiply(_qb)
  })
  inkNavy(fig.root, { '#a9762b': PAL.teal })
  barMouth(fig)
  wrap(fig, { height: 1.6, kind: 'watchman' })
  const set = fig.set
  fig.set = (o = {}) => {
    const d = o.doze ?? 0
    if (d > 0) {
      const P = { ...poseOf(o) }
      for (const k of Object.keys(P)) P[k] *= 1 - d
      P.doze = (P.doze || 0) + d
      return set({ ...o, pose: P, emote: d > 0.5 ? 'sleepy' : o.emote, blink: Math.max(o.blink || 0, d > 0.6 ? 1 : 0) })
    }
    return set(o)
  }
  return fig
}

const _qa = new THREE.Quaternion()
const _qb = new THREE.Quaternion()
function glowTex() {
  return cachedText('glow-disc', () => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    // a flat printed disc with a halftone fringe — never bloom
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(64, 64, 30, 0, Math.PI * 2)
    g.fill()
    for (let r = 36; r < 62; r += 7) {
      const n = Math.floor(r * 0.7)
      const s = 4.2 * (1 - (r - 36) / 30)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r
        g.beginPath()
        g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, Math.max(0.6, s), 0, Math.PI * 2)
        g.fill()
      }
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}
