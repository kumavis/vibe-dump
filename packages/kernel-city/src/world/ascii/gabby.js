// Gabby (gabbyd, PID 1312), typeset on her own toon rig (cast/gabby.js): a
// big bright-cyan @ — the most talkative character on the keyboard — on a
// round blue screen, a white O head, a yellow >< bow, and a yellow typed mouth
// with a ◄ megaphone bell beside it that throws ( ) rings while she talks.
// Her diary ribbon is a scrolling console line of her own log; her keyring is
// the fd numbers themselves, 0 1 2 in white and 3 in red (red while it holds
// the deleted file: tag3 'pink'; 'cream' prints it white; 'none' hides it).
// The pen skips: a red -28 typed off its nib, fading by ordered dither so it
// stays pure red. The back of her @ is printed with her log.
//
// Same set() fields and points as cast/gabby.js: tags, tag3, ribbonTo, flow,
// skip, pen; points tag0..tag3, pen (the toon's own, so they match exactly).
import * as THREE from 'three'
import { makeGabby as toonGabby } from '../cast/gabby.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure, rangedGeo, pickRange } from './skel.js'
import { slug, line, typeMesh, stripTexture } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'
import { printTexture, printSlug, addPrint } from './print.js'
import { ditherText } from './fx.js'

const INK = { body: 'C', disc: 'b', arm: 'c', hand: 'W', legs: 'c', shoe: 'b', head: 'W', screen: 'k', face: 'W', mouth: 'Y', bow: 'Y', pen: 'b', nib: 'Y' }
const LOG = ['03:12:01 good morning, disk!', '03:12:02 wrote 4096 bytes fd 3', '03:12:02 tick 51830 all chatty', '03:12:03 did you hear? inode 7', '03:12:04 wrote 4096 bytes fd 3', '03:12:04 logrotate? never heard', '03:12:05 still writing, still']
const DIARY = [
  { text: '~ dear diary ~ ', fg: 'c' },
  { text: 'wrote 4096 bytes to fd 3 ', fg: 'b' },
  { text: '~ tick 51830 ~ ', fg: 'c' },
  { text: 'all chatty, still writing ', fg: 'b' },
]

export function makeGabby() {
  const fig = toonGabby()
  makeTypeFigure(fig, { height: 1.2, kind: 'gabby' })
  const { torso, head, hands, mouth } = fig.parts
  dressLegs(fig, { w: 0.11, color: INK.legs, shoe: INK.shoe, len: 0.44 })
  // the body: a cyan @ on a round blue screen; in profile a fat ( ) disc edge
  // printed with the @'s spiral
  const disc = { w: 0.86, h: 0.86, d: 0.5, color: INK.disc, at: [0, 0.28, -0.02] }
  fig.turn(
    torso,
    {
      front: [slug('@', { w: 0.95, h: 0.98, d: 0.3, color: INK.body, res: 2, at: [0, 0.28, 0.12] }), slug('⬮', disc)],
      side: [
        slug('⦶', { w: 0.62, h: 0.94, d: 0.78, color: INK.body, at: [0, 0.28, 0], rot: [0, R90, 0] }),
        slug('@', { w: 0.5, h: 0.52, d: 0.02, color: INK.disc, res: 2, at: [0.395, 0.28, 0], rot: [0, R90, 0] }),
        slug('@', { w: 0.5, h: 0.52, d: 0.02, color: INK.disc, res: 2, at: [-0.395, 0.28, 0], rot: [0, -R90, 0] }),
      ],
    },
    { name: 'body' },
  )
  // her log, dim cyan on the blue disc's back
  const P = { cell: 0.032, cols: 30, rows: LOG.length }
  addPrint(fig, torso, { front: [printSlug('⬮', disc, { face: 'back', ...P })], side: [] }, printTexture(LOG, { ink: 'c', cols: 30 }))
  dressArms(fig, { w: 0.13, color: INK.arm, hand: INK.hand, handW: 0.15 })
  const hc = headCard({ W: 0.68, H: 0.62, D: 0.38, Ws: 0.58, Ds: 0.36, y: 0, pid: '1312', pidInk: 'c', ink: INK.face, mouthInk: INK.mouth, mouthY: -0.13 })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  const face = fig.face(hc.face)
  // the bow: > < on the toon's bow group
  const bow = head.children.find((c) => c.isGroup && Math.abs(c.rotation.z + 0.35) < 1e-3)
  if (bow) fig.dress(bow, [slug('>', { w: 0.12, h: 0.17, d: 0.1, color: INK.bow, at: [-0.075, 0, 0] }), slug('<', { w: 0.12, h: 0.17, d: 0.1, color: INK.bow, at: [0.075, 0, 0] })])
  // the megaphone: a ◄ bell beside the mouth, and ) rings thrown off it
  const Fz = face.spec.front.z
  const My = face.spec.front.mouthY
  const bell = fig.prop(head, [slug('◄', { w: 0.08, h: 0.12, d: 0.05, color: INK.mouth, at: [0.105, My, Fz + 0.01] })], { flat: true })
  void bell
  const rings = fig.prop(head, [0, 1].map((i) => slug(')', { h: 0.12 + i * 0.07, w: 0.045 + i * 0.015, d: 0.03, color: INK.mouth, at: [i * 0.075, 0, 0] })), { flat: true })
  rings.visible = false

  // the diary pen, on the toon's pen group (its tip is the toon's tip)
  const pen = hands.r.children.find((c) => c.isGroup && Math.abs(c.rotation.x - 1.7) < 1e-3)
  if (pen) fig.prop(pen, [slug('█', { w: 0.035, h: 0.2, d: 0.035, color: INK.pen }), slug('▲', { w: 0.05, h: 0.06, d: 0.04, color: INK.nib, at: [0, 0.125, 0] }), slug('▄', { w: 0.05, h: 0.04, d: 0.05, color: 'C', at: [0, -0.11, 0] })])

  // the keyring: the fd numbers on the toon's tag pivots, one mesh
  const ringG = torso.children.find((c) => c.isGroup && c.userData.noMeasure && Math.abs(c.scale.x - 1.7) < 1e-3)
  if (ringG) {
    const pivots = ringG.children.filter((c) => c.isGroup)
    const tagAt = (i) => {
      const p = pivots[i]
      return { at: [p.position.x + Math.sin(-p.rotation.z) * -0.07, p.position.y - Math.cos(p.rotation.z) * 0.07, 0.01], rot: [0, 0, p.rotation.z] }
    }
    const base = [slug('o', { w: 0.1, h: 0.1, d: 0.025, color: 'Y' }), ...[0, 1, 2].map((i) => slug(String(i), { w: 0.06, h: 0.1, d: 0.03, color: 'W', ...tagAt(i) }))]
    const three = (c) => slug('3', { w: 0.06, h: 0.1, d: 0.03, color: c, ...tagAt(3) })
    const geo = rangedGeo({ pink: [...base.map((g) => g.clone()), three('R')], cream: [...base.map((g) => g.clone()), three('W')], none: base })
    const ring = typeMesh(geo, fig.mood.lit)
    ringG.add(ring)
    fig.track(ring)
    ring.userData.asciiMeasure = false
    let t3 = 'pink'
    ring.onBeforeRender = () => pickRange(geo, t3)
    addOnSet(fig, (o) => {
      t3 = o.tag3 || 'pink'
    })
  }

  // the ribbon: our console line on the toon ribbon's own (live) geometry
  const tr = fig.root.children.find((c) => c.isMesh && c.geometry.attributes.position?.count === 144 && c.geometry.attributes.uv)
  if (tr) {
    const tex = stripTexture(DIARY, { bg: 'W' }).clone()
    tex.needsUpdate = true
    // the toon's U runs one unit per 0.45 m: 13 cells to each 0.45 m
    tex.repeat.set(13 / tex.userData.cols, 1)
    const rib = new THREE.Mesh(tr.geometry, fig.mood.tex(tex, { side: THREE.DoubleSide }))
    Object.assign(rib.userData, { ascii: true, noBake: true, noMeasure: true })
    rib.frustumCulled = false
    tr.add(rib)
    fig.glyphs.push(rib)
  }

  // the skip: a red -28 off the nib, faded by dither; it rides the toon's sprite
  const sp = fig.root.children.find((c) => c.isSprite)
  const skip = ditherText('-28', 'R', 0.05)
  if (sp) {
    sp.add(skip.mesh)
    fig.glyphs.push(skip.mesh)
  }

  addOnSet(fig, (o, t) => {
    const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
    rings.visible = talk > 0.12
    if (rings.visible) {
      const sp2 = ((t * 3) % 1) * 0.06 * (0.6 + talk)
      rings.position.set(0.19 + sp2, My, Fz)
    }
    if (sp && sp.visible) {
      // undo the sprite's own scale; fade by the toon's opacity
      skip.mesh.scale.set(1 / sp.scale.x, 1 / sp.scale.y, 1)
      skip.fade(sp.material.opacity)
    }
  })
  return fig
}
