// Rota (logrotate), the night janitor: a stout navy cylinder in cream bib
// overalls, a box moustache, a push broom, and a mustard pinwheel hat that
// spins when he works and droops when he is sheepish. He carries a cream
// bale stamped '.gz'.
//
// Extra set() fields:
//   spin: 0..1          pinwheel speed (0 still .. 1 working hard)
//   spinPhase: number   explicit pinwheel angle in turns (overrides spin)
//   droop: 0..1         the pinwheel stalk bends over and sags (sheepish)
//   broom: 'lean' | 'sweep' | 'none'   (default 'lean': standing at his
//                       right side, his hand on top; use pose 'lean'.
//                       'sweep': both hands on it, pushing; use pose 'sweep')
//   bale: 0..1          the '.gz' bale in his arms (> 0.5 shows it; pose 'carry')
//   rulebook: bool      a navy rulebook in his left hand (Scene 9)
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, shortLegs, addOnSet, label, basic } from './common.js'

export function makeRota() {
  const fig = makeFigure({
    id: 'rota',
    skin: PAL.paper,
    body: PAL.navy,
    sleeves: PAL.navy,
    legs: PAL.paper,
    shoes: PAL.navy,
    hands: PAL.paper,
    eyes: PAL.navy,
    torso: 'capsule',
    head: { r: 0.34, squash: [1.05, 0.92, 0.98] },
    seed: 17,
  })
  const { torso, head, hands, neck, legs } = fig.parts
  shortLegs(fig, 0.85)
  const body = torso.children.find((c) => c.isMesh)
  regeo(
    body,
    new THREE.LatheGeometry(
      [[0, -0.16], [0.33, -0.16], [0.35, -0.12], [0.35, 0.46], [0.31, 0.53], [0.14, 0.57], [0, 0.575]].map(([r, y]) => new THREE.Vector2(r, y)),
      24,
    ),
  )
  body.position.y = 0
  moveArms(fig, 0.4, 0.42, 1.05)
  neck.position.y = 0.56
  // cream bib overalls over the navy shirt
  const pants = part(new THREE.CylinderGeometry(0.362, 0.345, 0.34, 24, 1, true), PAL.paper, { ol: 0.006 })
  pants.position.y = 0.02
  const bib = part(rbox(0.36, 0.26, 0.03, 0.02), PAL.paper, { ol: 0.005 })
  bib.position.set(0, 0.3, 0.345)
  const pocket = part(rbox(0.16, 0.08, 0.02, 0.008), PAL.strata, { ol: 0.004 })
  pocket.position.set(0, 0.29, 0.365)
  torso.add(pants, bib, pocket)
  for (const s of [1, -1]) {
    const strap = part(new THREE.BoxGeometry(0.06, 0.16, 0.02), PAL.paper, { ol: 0.004 })
    strap.position.set(0.14 * s, 0.49, 0.315)
    strap.rotation.x = -0.45
    torso.add(strap)
    const btn = part(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10).rotateX(Math.PI / 2), PAL.mustard, { ol: 0 })
    btn.position.set(0.13 * s, 0.4, 0.365)
    torso.add(btn)
    // overall legs: cream, rolled navy cuffs
    const cuff = part(new THREE.CylinderGeometry(0.088, 0.088, 0.06, 10), PAL.navy, { ol: 0.004 })
    cuff.position.y = -0.37
    legs[s > 0 ? 'l' : 'r'].add(cuff)
  }
  // the box moustache
  const tache = part(rbox(0.22, 0.07, 0.06, 0.018), PAL.navy, { ol: 0 })
  const mp = fig.surf(0, -0.2, 0.98, 0.01)
  tache.position.copy(mp.p)
  tache.quaternion.copy(mp.q)
  head.add(tache)

  // the pinwheel hat: a mustard beanie, a stalk, a four-blade pinwheel
  const hat = new THREE.Group()
  const beanie = part(new THREE.SphereGeometry(0.33, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), PAL.mustard)
  beanie.scale.set(1.08, 0.55, 1.05)
  const brim = part(new THREE.TorusGeometry(0.33, 0.03, 6, 26), PAL.navy, { ol: 0.004 })
  brim.rotation.x = Math.PI / 2
  brim.scale.set(1.08, 1.05, 1)
  hat.add(beanie, brim)
  hat.position.set(0, 0.2, -0.01)
  hat.rotation.x = -0.06
  head.add(hat)
  const stalkPivot = new THREE.Group()
  stalkPivot.position.y = 0.17
  stalkPivot.userData.noMeasure = true
  hat.add(stalkPivot)
  const stalk = part(new THREE.CylinderGeometry(0.012, 0.014, 0.28, 6).translate(0, 0.14, 0), PAL.navy, { ol: 0 })
  stalkPivot.add(stalk)
  const wheelPivot = new THREE.Group()
  wheelPivot.position.set(0, 0.28, 0.02)
  stalkPivot.add(wheelPivot)
  const wheel = new THREE.Group()
  wheelPivot.add(wheel)
  for (let i = 0; i < 4; i++) {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0)
    sh.lineTo(0.17, 0.0)
    sh.lineTo(0.17, 0.17)
    sh.lineTo(0, 0)
    const blade = part(new THREE.ShapeGeometry(sh), i % 2 ? PAL.paper : PAL.mustard, { ol: 0.0, extra: { side: THREE.DoubleSide } })
    blade.rotation.z = (i * Math.PI) / 2
    // a curl: tip the blade out of plane
    blade.rotation.y = 0.0
    const g = new THREE.Group()
    g.add(blade)
    g.rotation.z = 0
    blade.rotateOnAxis(new THREE.Vector3(1, 1, 0).normalize(), 0.5)
    wheel.add(g)
  }
  const hub = part(new THREE.SphereGeometry(0.028, 8, 6), PAL.pink, { ol: 0.004 })
  hub.position.z = 0.02
  wheel.add(hub)

  // the push broom: in rig space, placed by the broom mode
  const broom = new THREE.Group()
  const handle = part(new THREE.CylinderGeometry(0.022, 0.022, 1.2, 8).translate(0, 0.6, 0), PAL.navyLight, { ol: 0.005 })
  const head2 = part(rbox(0.5, 0.07, 0.09, 0.015), PAL.navy, { ol: 0.005 })
  const bristles = part(rbox(0.48, 0.09, 0.07, 0.01), PAL.mustard, { ol: 0.004 })
  bristles.position.y = -0.07
  broom.add(handle, head2, bristles)
  broom.userData.noMeasure = true
  fig.rig.add(broom)

  // the bale
  const bale = new THREE.Group()
  const block = part(rbox(0.5, 0.36, 0.34, 0.04), PAL.paper, { ol: 0.007 })
  for (const x of [-0.14, 0.14]) {
    const tw = part(new THREE.BoxGeometry(0.025, 0.375, 0.355), PAL.navy, { ol: 0 })
    tw.position.x = x
    bale.add(tw)
  }
  const gz = label('.gz', 0.2, 0.12, { cw: 192, ch: 112 })
  gz.position.set(0, 0, 0.182)
  bale.add(block, gz)
  bale.position.set(0, 0.2, 0.52)
  bale.userData.noMeasure = true
  torso.add(bale)

  // the rulebook
  const book = new THREE.Group()
  const cover = part(rbox(0.17, 0.23, 0.04, 0.01), PAL.navy, { ol: 0.005 })
  const pages = part(new THREE.BoxGeometry(0.15, 0.215, 0.042), PAL.paper, { ol: 0 })
  pages.position.x = 0.012
  const tl = label('RULES', 0.13, 0.04, { fg: PAL.mustard, bg: PAL.navy, cw: 256, ch: 80 })
  tl.position.set(0, 0.05, 0.021)
  book.add(pages, cover, tl)
  book.position.set(-0.02, -0.06, 0.06)
  book.rotation.set(-1.1, 0.15, 0.25)
  hands.l.add(book)

  const inv = new THREE.Matrix4()
  const HR = new THREE.Vector3()
  const FOOT = new THREE.Vector3()
  const DIR = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 1, 0)
  addOnSet(fig, (o, t) => {
    // pinwheel
    const droop = THREE.MathUtils.clamp(o.droop ?? 0, 0, 1)
    stalkPivot.rotation.x = droop * 1.25
    stalkPivot.rotation.z = droop * 0.25
    wheelPivot.rotation.x = -droop * 0.6
    const turns = o.spinPhase ?? t * 1.6 * THREE.MathUtils.clamp(o.spin ?? 0, 0, 1) * (1 - droop)
    wheel.rotation.z = -turns * Math.PI * 2 + droop * 0.4
    // broom
    const mode = o.broom ?? 'lean'
    broom.visible = mode !== 'none'
    if (broom.visible) {
      // the handle passes through his right hand; its head rests on the floor
      fig.rig.updateMatrixWorld(true)
      inv.copy(fig.rig.matrixWorld).invert()
      hands.r.getWorldPosition(HR).applyMatrix4(inv)
      const lift = -fig.rig.position.y / (fig.rig.scale.y || 1)
      if (mode === 'sweep') {
        const sw = Math.sin(t * 3.2)
        FOOT.set(HR.x * 0.3 + sw * 0.05, lift + 0.09, HR.z + 0.75 + sw * 0.07)
      } else FOOT.set(HR.x - 0.08, lift + 0.09, HR.z + 0.12)
      DIR.subVectors(HR, FOOT).normalize()
      broom.position.copy(FOOT)
      broom.quaternion.setFromUnitVectors(UP, DIR)
      // keep the broom head square to his facing
      const yaw = Math.atan2(DIR.x, DIR.z)
      broom.rotateOnWorldAxis(DIR, -yaw)
    }
    bale.visible = (o.bale ?? 0) > 0.5
    book.visible = !!o.rulebook
  })
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.7, kind: 'rota' })
  return fig
}
