// Pip, the /proc newsstand: a squat teal box of a man in a navy flat cap and
// cream sleeve garters, a bundle of papers under his arm. Every paper is
// printed the moment you ask: it slides out warm, steaming halftone dots.
// He never leaves his kiosk; pose 'counter' leans him on its counter.
//
// Extra set() fields:
//   paper: 0..1          a paper held out in his right hand (0 none; rises
//                        out of the hand over 0..0.4, then held)
//   paperText: string    what's printed on it (default '/proc')
//   steam: 0..1          halftone steam off the held paper (0 none)
//   bundle: bool         the bundle under his left arm (default true)
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, shortLegs, addOnSet, Dots, cachedText, hash } from './common.js'

function paperTex(text) {
  return cachedText(`pip|${text}`, () => {
    const c = document.createElement('canvas')
    c.width = 192
    c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = PAL.white
    g.fillRect(0, 0, 192, 256)
    g.fillStyle = PAL.navy
    g.fillRect(10, 10, 172, 6)
    g.font = '800 34px "Courier New", ui-monospace, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = 34
    while (g.measureText(text).width > 170 && size > 12) {
      size -= 2
      g.font = `800 ${size}px "Courier New", ui-monospace, monospace`
    }
    g.fillText(text, 96, 44)
    g.fillRect(10, 70, 172, 3)
    for (let i = 0; i < 9; i++) g.fillRect(12 + (i % 2) * 88, 88 + Math.floor(i / 2) * 30, 76, 5)
    g.fillStyle = PAL.teal
    g.fillRect(12, 226, 168, 14)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  })
}

export function makePip() {
  const fig = makeFigure({
    id: 'pip',
    skin: PAL.paper,
    body: PAL.teal,
    sleeves: PAL.teal,
    cuffs: PAL.paper,
    legs: PAL.tealDeep,
    shoes: PAL.navy,
    hands: PAL.paper,
    eyes: PAL.navy,
    torso: 'capsule',
    head: { r: 0.36, squash: [1.04, 0.92, 0.96] },
    seed: 5,
  })
  const { torso, head, hands, neck, arms } = fig.parts
  shortLegs(fig, 0.72)
  const body = torso.children.find((c) => c.isMesh)
  regeo(body, rbox(0.66, 0.6, 0.48, 0.1))
  body.position.y = 0.2
  moveArms(fig, 0.36, 0.4, 0.92)
  neck.position.y = 0.48
  // a cream shirt front, a navy tie stub, and a waistcoat pocket with a pencil
  const v = new THREE.Shape()
  v.moveTo(-0.12, 0)
  v.lineTo(0.12, 0)
  v.lineTo(0, -0.2)
  v.lineTo(-0.12, 0)
  const shirt = part(new THREE.ShapeGeometry(v), PAL.paper, { ol: 0 })
  shirt.position.set(0, 0.5, 0.241)
  const tie = part(new THREE.ConeGeometry(0.035, 0.13, 4).rotateX(Math.PI), PAL.navy, { ol: 0.004 })
  tie.position.set(0, 0.42, 0.248)
  tie.scale.z = 0.4
  const pocket = part(rbox(0.14, 0.05, 0.02, 0.006), PAL.tealDeep, { ol: 0.004 })
  pocket.position.set(-0.18, 0.28, 0.245)
  torso.add(shirt, tie, pocket)
  // sleeve garters on the upper arms
  for (const k of ['l', 'r']) {
    const gar = part(new THREE.TorusGeometry(0.072, 0.02, 6, 16), PAL.paper, { ol: 0.004 })
    gar.rotation.x = Math.PI / 2
    gar.position.y = -0.12
    arms[k].tw.add(gar)
  }
  // the navy flat cap: a soft crown, a button, a short peak
  const cap = new THREE.Group()
  const crown = part(new THREE.SphereGeometry(0.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), PAL.navy)
  crown.scale.set(1.04, 0.36, 1.08)
  crown.position.z = 0.03
  const button = part(new THREE.SphereGeometry(0.035, 10, 6), PAL.navy, { ol: 0.004 })
  button.position.set(0, 0.135, 0.03)
  const peak = part(new THREE.CylinderGeometry(0.25, 0.25, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), PAL.navy, { ol: 0.006 })
  peak.position.set(0, 0.005, 0.25)
  peak.rotation.x = 0.22
  peak.scale.set(1.15, 1, 0.8)
  const pband = part(new THREE.CylinderGeometry(0.385, 0.385, 0.02, 24, 1, true), PAL.tealDeep, { ol: 0 })
  pband.position.set(0, 0.012, 0.03)
  pband.scale.set(1.04, 1, 1.08)
  cap.add(crown, button, peak, pband)
  cap.position.set(0, 0.235, -0.02)
  cap.rotation.set(-0.1, 0, -0.06)
  head.add(cap)

  // the bundle of papers under the left arm
  const bundle = new THREE.Group()
  for (let i = 0; i < 4; i++) {
    const p = part(rbox(0.3, 0.035, 0.22, 0.008), i % 2 ? PAL.paper : PAL.white, { ol: 0.004 })
    p.position.set(0, i * 0.036, (hash(i) - 0.5) * 0.03)
    p.rotation.y = (hash(i + 4) - 0.5) * 0.12
    bundle.add(p)
  }
  const string = part(new THREE.BoxGeometry(0.31, 0.15, 0.012), PAL.navy, { ol: 0 })
  string.position.y = 0.05
  bundle.add(string)
  bundle.position.set(0.4, 0.15, 0.0)
  bundle.rotation.set(0, 0, 1.35)
  torso.add(bundle)

  // the paper in his right hand
  const held = new THREE.Group()
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshToonMaterial({ map: paperTex('/proc'), side: THREE.DoubleSide }))
  sheet.position.y = 0.12
  sheet.userData.dynamic = true
  held.add(sheet)
  held.position.set(0, -0.04, 0.07)
  held.rotation.set(-1.6, 0, 0.0)
  held.userData.noMeasure = true
  hands.r.add(held)
  let cur = '/proc'
  const steam = new Dots(28, [PAL.navy, PAL.pink, PAL.navy, PAL.teal].map((c) => new THREE.Color(c)), 9.1)
  fig.root.add(steam.mesh)
  const top = new THREE.Object3D()
  top.position.y = 0.28
  sheet.add(top)
  const T = new THREE.Vector3()
  fig.points = { paper: top }

  addOnSet(fig, (o, t) => {
    bundle.visible = o.bundle ?? true
    const u = o.paper ?? 0
    held.visible = u > 0
    if (u > 0) {
      const text = o.paperText || '/proc'
      if (text !== cur) {
        cur = text
        sheet.material.map = paperTex(text)
        sheet.material.needsUpdate = true
      }
      const rise = Math.min(1, u / 0.4)
      held.scale.set(1, rise, 1)
    }
    const st = o.steam ?? 0
    if (st > 0 && u > 0) {
      fig.root.updateMatrixWorld(true)
      top.getWorldPosition(T)
      fig.root.worldToLocal(T)
      steam.set((i, p) => {
        const ph = (t * 0.6 + hash(i * 3.3)) % 1
        p.x = T.x + Math.sin(i * 2.1 + t * 2 + ph * 4) * 0.06 * (1 + ph * 2)
        p.y = T.y + ph * 0.55
        p.z = T.z + Math.cos(i * 1.7) * 0.04
        p.s = 0.022 * (0.5 + hash(i * 7.7)) * (1 - ph) * st
      })
    } else steam.set(null)
  })
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.4, kind: 'pip' })
  return fig
}
