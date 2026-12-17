// Rota (logrotate), the night janitor, typeset on his own toon rig
// (cast/rota.js): a stout blue B in cream = overall straps, a white ▀▀
// moustache on his screen, a yellow block beanie whose pinwheel is a text
// spinner — | / - \ cycling on twos while he works, drooping to _ when he is
// sheepish — a push broom (a brown / handle, mmm bristles), a bale typed
// '.gz', and a rulebook.
//
// Same set() fields as cast/rota.js: spin, spinPhase, droop, broom, bale,
// rulebook. The broom and the stalk ride the toon's own animated groups.
import * as THREE from 'three'
import { makeRota as toonRota } from '../cast/rota.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure, rangedGeo, pickRange } from './skel.js'
import { slug, line, typeMesh } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'

const INK = { body: 'b', strap: 'W', arm: 'B', hand: 'W', legs: 'W', shoe: 'b', face: 'W', hat: 'Y', spinner: 'Y', stalk: 'b' }
const SPIN = ['|', '/', '-', '\\', '_']

export function makeRota() {
  const fig = toonRota()
  makeTypeFigure(fig, { height: 1.7, kind: 'rota' })
  const { torso, head, hands } = fig.parts
  dressLegs(fig, { w: 0.13, color: INK.legs, shoe: INK.shoe })
  const strap = (s) => slug('║', { w: 0.12, h: 0.3, d: 0.6, color: INK.strap, crop: true, at: [0.2 * s, 0.42, 0] })
  fig.turn(
    torso,
    {
      front: [slug('B', { w: 0.76, h: 0.74, d: 0.56, color: INK.body, res: 2, at: [0, -0.16, 0], anchor: [0, -1] }), strap(1), strap(-1)],
      side: [slug('B', { w: 0.62, h: 0.74, d: 0.62, color: INK.body, res: 2, at: [0, -0.16, 0], rot: [0, R90, 0], anchor: [0, -1] }), slug('║', { w: 0.12, h: 0.3, d: 0.66, color: INK.strap, crop: true, at: [0, 0.42, 0], rot: [0, R90, 0] })],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.15, color: INK.arm, hand: INK.hand, handW: 0.15 })
  const hc = headCard({ W: 0.72, H: 0.6, D: 0.4, Ws: 0.62, Ds: 0.38, y: -0.02, ink: INK.face, pid: '263', pidInk: 'K', mouthY: -0.16 })
  // the moustache: two ▀ on the screen over the mouth
  const F = hc.face.front
  hc.front.push(slug('▀', { w: 0.18, h: 0.06, d: 0.03, color: 'w', at: [0, F.mouthY + 0.07, F.z] }))
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
  // the beanie on the toon's hat group, the stalk on its (drooping) pivot
  const hat = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.2) < 1e-3)
  if (hat) {
    fig.dress(hat, [slug('▄', { w: 0.76, h: 0.1, d: 0.72, color: INK.hat, crop: true, at: [0, 0.04, 0] }), slug('█', { w: 0.56, h: 0.12, d: 0.56, color: INK.hat, at: [0, 0.14, 0] })])
    const stalkPivot = hat.children.find((c) => c.isGroup && c.userData.noMeasure)
    const wheelPivot = stalkPivot?.children.find((c) => c.isGroup)
    if (stalkPivot) fig.prop(stalkPivot, [slug('│', { w: 0.06, h: 0.28, d: 0.03, color: INK.stalk, at: [0, 0.14, 0] })])
    if (wheelPivot) {
      const parts = Object.fromEntries(SPIN.map((c, i) => [i, [slug(c, { w: c === '-' || c === '_' ? 0.2 : 0.12, h: c === '-' || c === '_' ? 0.05 : 0.22, d: 0.06, color: INK.spinner, crop: true, at: [0, c === '_' ? -0.08 : 0, 0.02] })]]))
      const geo = rangedGeo(parts)
      const sp = typeMesh(geo, fig.mood.lit)
      wheelPivot.add(sp)
      fig.track(sp)
      sp.userData.asciiMeasure = false
      let frame = 0
      sp.onBeforeRender = () => pickRange(geo, String(frame))
      addOnSet(fig, (o, t) => {
        const droop = THREE.MathUtils.clamp(o.droop ?? 0, 0, 1)
        const turns = o.spinPhase ?? t * 1.6 * THREE.MathUtils.clamp(o.spin ?? 0, 0, 1) * (1 - droop)
        // on twos: the spinner draws a new frame every 1/12 s while it turns
        frame = droop > 0.5 ? 4 : ((Math.floor(turns * 4) % 4) + 4) % 4
      })
    }
  }
  // the broom: a brown handle, a ▀ head, mmm bristles (toon broom group, rig space)
  const broom = fig.rig.children.find((c) => c.isGroup && c.userData.noMeasure && c.children.length === 3)
  if (broom) fig.prop(broom, [slug('█', { w: 0.045, h: 1.2, d: 0.045, color: 'y', at: [0, 0.6, 0] }), slug('▀', { w: 0.5, h: 0.08, d: 0.1, color: 'b', at: [0, 0, 0] }), line('mmm', { cw: 0.16, ch: 0.12, d: 0.08, color: 'Y', at: [0, -0.07, 0] })])
  // the bale: a cream block typed .gz (toon bale group, torso space)
  const bale = torso.children.find((c) => c.isGroup && c.userData.noMeasure && Math.abs(c.position.z - 0.52) < 1e-3)
  if (bale) fig.prop(bale, [slug('█', { w: 0.5, h: 0.36, d: 0.34, color: 'W' }), slug('║', { w: 0.1, h: 0.37, d: 0.35, color: 'b', crop: false, at: [-0.15, 0, 0] }), slug('║', { w: 0.1, h: 0.37, d: 0.35, color: 'b', crop: false, at: [0.15, 0, 0] }), line('.gz', { cw: 0.07, ch: 0.14, d: 0.02, color: 'b', at: [0, 0, 0.175] })])
  // the rulebook (left hand)
  const book = hands.l.children.find((c) => c.isGroup && c.children.length === 3 && c.rotation.x < -1)
  if (book) fig.prop(book, [slug('█', { w: 0.17, h: 0.23, d: 0.04, color: 'b' }), slug('≡', { w: 0.1, h: 0.1, d: 0.02, color: 'Y', at: [0, 0.03, 0.025] })])
  return fig
}
