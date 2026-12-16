// Sudo, the doorman to root: a navy box body with tails, a cream head, white
// gloves, a pink '#' lapel badge and a navy doorman's cap. He stands in
// doorways with one gloved hand out.
//
// Extra set() fields:
//   glove: 0..1     blends in the glove-out pose (palm up, a slight bow) on
//                   top of whatever pose is given
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, badgeDisc, poseOf } from './common.js'

export function makeSudo() {
  const fig = makeFigure({
    id: 'sudo',
    skin: PAL.paper,
    body: PAL.navy,
    sleeves: PAL.navy,
    cuffs: PAL.white,
    legs: PAL.navy,
    shoes: '#141B2E',
    hands: PAL.white,
    eyes: PAL.navy,
    torso: 'capsule',
    head: { r: 0.34, squash: [0.98, 1.0, 0.96] },
    seed: 19,
  })
  const { torso, head, hands, neck } = fig.parts
  const body = torso.children.find((c) => c.isMesh)
  regeo(body, rbox(0.56, 0.8, 0.38, 0.06))
  body.position.y = 0.2
  moveArms(fig, 0.31, 0.5, 1)
  neck.position.y = 0.6
  // a cream shirt front in a V, a navy bow tie, the tails behind
  const v = new THREE.Shape()
  v.moveTo(-0.11, 0.0)
  v.lineTo(0.11, 0.0)
  v.lineTo(0.0, -0.24)
  v.lineTo(-0.11, 0.0)
  const shirt = part(new THREE.ShapeGeometry(v), PAL.paper, { ol: 0 })
  shirt.position.set(0, 0.6, 0.192)
  const bow = part(rbox(0.13, 0.05, 0.03, 0.012), PAL.navy, { ol: 0.004 })
  bow.position.set(0, 0.57, 0.2)
  torso.add(shirt, bow)
  for (const s of [1, -1]) {
    const tail = part(rbox(0.2, 0.5, 0.03, 0.012), PAL.navy, { ol: 0.006 })
    tail.position.set(0.11 * s, -0.36, -0.17)
    tail.rotation.set(0.14, 0, -0.07 * s)
    torso.add(tail)
    // two brass buttons a side
    for (const y of [0.32, 0.18]) {
      const b = part(new THREE.SphereGeometry(0.02, 8, 6), PAL.mustard, { ol: 0 })
      b.position.set(0.12 * s, y, 0.192)
      torso.add(b)
    }
  }
  // the pink '#' lapel badge, on his left breast
  const badge = badgeDisc('#', 0.07)
  badge.position.set(0.17, 0.45, 0.195)
  torso.add(badge)
  // white gloves: a flared cuff over each wrist
  for (const k of ['l', 'r']) {
    const gc = part(new THREE.CylinderGeometry(0.085, 0.07, 0.07, 12), PAL.white, { ol: 0.005 })
    gc.position.y = 0.055
    hands[k].add(gc)
    hands[k].scale.setScalar(1.12)
  }
  // the doorman's cap
  const cap = new THREE.Group()
  const crown = part(new THREE.CylinderGeometry(0.3, 0.28, 0.16, 24), PAL.navy)
  crown.position.y = 0.08
  const top = part(new THREE.CylinderGeometry(0.33, 0.3, 0.04, 24), PAL.navy, { ol: 0.008 })
  top.position.y = 0.17
  const band = part(new THREE.CylinderGeometry(0.285, 0.285, 0.045, 24, 1, true), PAL.mustard, { ol: 0 })
  band.position.y = 0.03
  const peak = part(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20, 1, false, -Math.PI / 2, Math.PI), '#141B2E', { ol: 0.006 })
  peak.position.set(0, 0.0, 0.14)
  peak.rotation.x = 0.25
  cap.add(crown, top, band, peak)
  cap.position.set(0, 0.215, -0.01)
  cap.rotation.x = -0.05
  head.add(cap)
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.85, kind: 'sudo' })
  // glove: layered over the given pose
  const set = fig.set
  fig.set = (o = {}) => {
    const g = o.glove ?? 0
    if (g > 0) {
      const P = { ...poseOf(o) }
      for (const k of Object.keys(P)) P[k] *= 1 - g
      P.glove = (P.glove || 0) + g
      return set({ ...o, pose: P })
    }
    return set(o)
  }
  return fig
}
