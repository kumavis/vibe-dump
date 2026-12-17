// Gabby (gabbyd, PID 1312): a round pink sphere with a cream head, a mustard
// megaphone horn for a mouth, a diary pen whose pale-pink ribbon runs down
// her street into the lift-1 cage, and a keyring of paper tags: 0 1 2 cream,
// 3 pink.
//
// Extra set() fields:
//   tags: bool                 show the keyring (default false)
//   tag3: 'pink' | 'cream' | 'none'   fd 3's tag (default 'pink': the held,
//                              nameless file; 'none' while she hands it back;
//                              'cream' for the fresh one after the reopen)
//   ribbonTo: Vector3 | Vector3[] | null   world point (or route of points)
//                              her diary ribbon runs to, e.g. the lift-1 cage
//   flow: number               ribbon scroll in metres (default t * 0.6)
//   skip: 0..1                 the pen skips: it jitters and little pink
//                              '-28' stamps puff off it (0 off)
//   pen: bool                  the pen in her right hand (default true)
// Points for strings and cards: fig.point('tag0'..'tag3'), 'pen'.
import * as THREE from 'three'
import { makeFigure, textTexture } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, shortLegs, addOnSet, Ribbon, ribbonMat, cachedText, hash, basic } from './common.js'

function ribbonTex() {
  return cachedText('gabby-ribbon', () => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 32
    const g = c.getContext('2d')
    g.fillStyle = PAL.pinkPale
    g.fillRect(0, 0, 256, 32)
    g.strokeStyle = PAL.navy
    g.lineWidth = 2.5
    // a line of handwriting
    g.beginPath()
    for (let x = 8; x < 248; x += 2) {
      const y = 16 + Math.sin(x * 0.45) * 5 * (Math.sin(x * 0.05) > -0.6 ? 1 : 0)
      x === 8 ? g.moveTo(x, y) : g.lineTo(x, y)
    }
    g.stroke()
    g.fillStyle = PAL.pink
    g.fillRect(250, 4, 3, 24)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 4
    return t
  })
}
const tagTex = (n, ink, bg) => cachedText(`tag|${n}|${ink}|${bg}`, () => textTexture(String(n), { w: 96, h: 128, fg: ink, bg, font: '900 96px "Courier New", ui-monospace, monospace' }))

export function makeGabby() {
  const fig = makeFigure({
    id: 'gabby',
    skin: PAL.paper,
    body: PAL.pink,
    sleeves: PAL.pink,
    legs: PAL.navy,
    shoes: PAL.navy,
    hands: PAL.paper,
    eyes: PAL.navy,
    torso: 'capsule',
    head: { r: 0.33, squash: [1.04, 0.95, 0.98] },
    seed: 13,
  })
  const { torso, head, hands, neck, mouth } = fig.parts
  shortLegs(fig, 0.5)
  const body = torso.children.find((c) => c.isMesh)
  regeo(body, new THREE.SphereGeometry(0.45, 28, 20))
  body.position.y = 0.28
  moveArms(fig, 0.42, 0.44, 0.8)
  neck.position.y = 0.68
  // a cream lace collar
  const collar = part(new THREE.TorusGeometry(0.15, 0.04, 6, 20), PAL.paper, { ol: 0.005 })
  collar.rotation.x = Math.PI / 2
  collar.position.y = 0.69
  collar.scale.set(1, 1, 0.6)
  torso.add(collar)
  // pale-pink cheeks
  for (const s of [1, -1]) {
    const { p, q } = fig.surf(0.55 * s, -0.12, 0.83, 0.002)
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), basic(PAL.pinkPale))
    ch.position.copy(p)
    ch.quaternion.copy(q)
    ch.scale.y = 0.7
    fig.parts.face.add(ch)
  }
  // a pale-pink bow on top, so the head reads as hers from behind too
  const bow = new THREE.Group()
  for (const s of [1, -1]) {
    const loop = part(new THREE.ConeGeometry(0.075, 0.16, 10).rotateZ((s * Math.PI) / 2), PAL.pinkPale, { ol: 0.006 })
    loop.position.x = 0.075 * s
    bow.add(loop)
  }
  const knot = part(new THREE.SphereGeometry(0.04, 10, 8), PAL.pink, { ol: 0.005 })
  bow.add(knot)
  bow.position.copy(fig.surf(0.35, 0.85, 0.05, 0.0).p)
  bow.rotation.set(0, 0, -0.35)
  head.add(bow)

  // the megaphone mouth-horn: it replaces the rig's mouth shapes
  const hide = new THREE.MeshBasicMaterial({ visible: false })
  mouth.traverse((o) => {
    if (o.isMesh) o.material = hide
  })
  const horn = new THREE.Group()
  const bell = part(
    new THREE.LatheGeometry(
      [[0.035, -0.01], [0.04, 0.05], [0.07, 0.12], [0.13, 0.18], [0.145, 0.19], [0.14, 0.2], [0.12, 0.19], [0.06, 0.13], [0.03, 0.06]].map(([r, y]) => new THREE.Vector2(r, y)),
      22,
    ).rotateX(Math.PI / 2),
    PAL.mustard,
    { ol: 0.007 },
  )
  const throat = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), basic(PAL.navy))
  throat.position.z = 0.185
  throat.userData.dynamic = true
  const ring = part(new THREE.TorusGeometry(0.142, 0.012, 6, 22), PAL.mustard, { ol: 0.004 })
  ring.position.z = 0.195
  horn.add(bell, throat, ring)
  horn.position.z = -0.03
  mouth.add(horn)

  // the diary pen
  const pen = new THREE.Group()
  const barrel = part(new THREE.CylinderGeometry(0.018, 0.016, 0.2, 8), PAL.navy, { ol: 0.004 })
  const nib = part(new THREE.ConeGeometry(0.016, 0.05, 8), PAL.mustard, { ol: 0.003 })
  nib.position.y = 0.125
  const plume = part(new THREE.SphereGeometry(0.035, 8, 6), PAL.pinkPale, { ol: 0.004 })
  plume.position.y = -0.11
  plume.scale.set(0.8, 1.6, 0.8)
  pen.add(barrel, nib, plume)
  pen.position.set(0, -0.03, 0.06)
  pen.rotation.set(1.7, 0, 0)
  const tip = new THREE.Object3D()
  tip.position.y = 0.15
  pen.add(tip)
  hands.r.add(pen)

  // the keyring on her right hip
  const ringG = new THREE.Group()
  ringG.position.set(-0.27, 0.12, 0.36)
  ringG.rotation.set(0, -0.55, 0)
  ringG.scale.setScalar(1.7)
  ringG.userData.noMeasure = true
  torso.add(ringG)
  const keyring = part(new THREE.TorusGeometry(0.05, 0.009, 6, 16), PAL.mustard, { ol: 0.004 })
  ringG.add(keyring)
  const tags = []
  const tagPts = {}
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group()
    pivot.position.set((i - 1.5) * 0.02, -0.045, 0.01)
    const tg = part(rbox(0.075, 0.11, 0.012, 0.01), i === 3 ? PAL.pink : PAL.paper, { ol: 0.004 })
    tg.position.y = -0.07
    const num = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.08), new THREE.MeshToonMaterial({ map: i === 3 ? tagTex(3, PAL.paper, PAL.pink) : tagTex(i, PAL.navy, PAL.paper) }))
    num.position.set(0, -0.075, 0.0065)
    const hole = new THREE.Object3D()
    hole.position.y = -0.11
    pivot.add(tg, num, hole)
    pivot.rotation.z = (i - 1.5) * 0.35
    ringG.add(pivot)
    if (i === 3) tg.userData.dynamic = num.userData.dynamic = true
    tags.push({ pivot, tg, num, end: hole })
    tagPts[`tag${i}`] = hole
  }
  const tag3cream = new THREE.MeshToonMaterial({ map: tagTex(3, PAL.navy, PAL.paper) })
  const tag3pink = tags[3].num.material
  fig.points = { ...tagPts, pen: tip }

  // the ribbon
  const ribbon = new Ribbon(72, 0.07, ribbonMat(ribbonTex()))
  fig.root.add(ribbon.mesh)
  const pts = Array.from({ length: 72 }, () => new THREE.Vector3())
  const ctrl = []
  const curve = new THREE.CatmullRomCurve3([], false, 'centripetal')
  const A = new THREE.Vector3()

  // the skip: a little pink '-28' puffing off the pen
  const puff = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: cachedText('gabby-28', () => textTexture('-28', { w: 128, h: 64, fg: PAL.pink, font: '900 56px "Courier New", ui-monospace, monospace' })), transparent: true, depthWrite: false }),
  )
  puff.scale.set(0.2, 0.1, 1)
  puff.userData.noMeasure = true
  fig.root.add(puff)

  addOnSet(fig, (o, t) => {
    const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
    horn.scale.setScalar(1 + talk * 0.18)
    throat.scale.setScalar(0.55 + talk * 0.45)
    const happy = typeof o.emote === 'string' ? (o.emote === 'happy' || o.emote === 'chatty' ? 1 : 0) : (o.emote?.happy || 0) + (o.emote?.chatty || 0)
    horn.rotation.x = -0.15 * happy - talk * 0.08
    // tags
    const showTags = !!o.tags
    ringG.visible = showTags
    if (showTags) {
      const t3 = o.tag3 || 'pink'
      tags[3].pivot.visible = t3 !== 'none'
      tags[3].tg.material = t3 === 'cream' ? fig._paperMat : fig._pinkMat
      tags[3].num.material = t3 === 'cream' ? tag3cream : tag3pink
      for (let i = 0; i < 4; i++) tags[i].pivot.rotation.x = Math.sin(t * 2.3 + i * 1.3) * 0.12
    }
    // pen
    const skip = o.skip ?? 0
    pen.visible = o.pen ?? true
    pen.position.x = skip > 0 ? Math.sin(t * 47) * 0.012 * skip : 0
    pen.rotation.z = skip > 0 ? Math.sin(t * 31) * 0.15 * skip : 0
    fig.root.updateMatrixWorld(true)
    if (skip > 0 && pen.visible) {
      const ph = (t / 0.9) % 1
      tip.getWorldPosition(A)
      fig.root.worldToLocal(A)
      puff.visible = true
      puff.position.set(A.x + ph * 0.08, A.y + 0.05 + ph * 0.35, A.z)
      puff.material.opacity = (1 - ph) * Math.min(1, skip * 2)
      const s = 0.26 + ph * 0.16
      puff.scale.set(s * 2, s, 1)
    } else puff.visible = false
    // ribbon
    if (o.ribbonTo && pen.visible) {
      tip.getWorldPosition(A)
      fig.root.worldToLocal(A)
      const route = Array.isArray(o.ribbonTo) ? o.ribbonTo : [o.ribbonTo]
      ctrl.length = 0
      ctrl.push(A.clone(), new THREE.Vector3(A.x * 0.6, 0.015, A.z + 0.35))
      route.forEach((w, i) => {
        const p = fig.root.worldToLocal(w.clone())
        if (i < route.length - 1) p.y = Math.max(p.y, 0.015)
        ctrl.push(p)
      })
      curve.points = ctrl
      for (let i = 0; i < 72; i++) {
        // spend more samples near her (the drop) than along the street
        const u = i / 71
        curve.getPoint(ctrl.length > 3 ? Math.pow(u, 1.8) : u, pts[i])
      }
      ribbon.set(pts, 1 / 0.45, -(o.flow ?? t * 0.6) / 0.45)
    } else ribbon.set(null)
  })
  inkNavy(fig.root)
  fig._pinkMat = tags[3].tg.material
  fig._paperMat = tags[0].tg.material
  barMouth(fig)
  wrap(fig, { height: 1.2, kind: 'gabby' })
  return fig
}
