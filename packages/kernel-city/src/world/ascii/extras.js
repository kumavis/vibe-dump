// The non-speaking extras, typeset on their toon rigs (cast/extras.js).
// Kernel staff are dark cyan (and take the kernel tint, index.js); Heights
// staff cream and yellow.
//
//   operator   a dark-cyan i with a ▀ cap and a yellow ▪ plate; a ■ rubber stamp
//   concierge  (libc) a cream C, a yellow cap with ═ stripes, a ■ rubber stamp
//   clerk      a dark-cyan T, a ▄ eyeshade, a [=] satchel of telegram cards;
//              the telegram in hand is a ticket (red: a signal)
//   watchman   (PID 0, the idle task) no body at all: a yellow ☼ lantern
//              glowing on the empty stage, 0 typed on it, hanging plumb where
//              his hand would be
// Same set() fields as cast/extras.js: stamp, telegram, lamp, doze.
import * as THREE from 'three'
import { makeOperator as toonOperator, makeConcierge as toonConcierge, makeClerk as toonClerk, makeWatchman as toonWatchman } from '../cast/extras.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure } from './skel.js'
import { slug, line, typeMesh } from './glyph.js'
import { glowMat } from './mood.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'

function staffBody(fig, { letter, body, arm, legs, shoe = 'k', front = [], side = [] }) {
  const { torso, head } = fig.parts
  dressLegs(fig, { w: 0.1, color: legs, shoe })
  fig.turn(
    torso,
    {
      front: [slug(letter, { w: 0.56, h: 0.74, d: 0.4, color: body, res: 2, at: [0, -0.17, 0], anchor: [0, -1] }), ...front],
      side: [slug(letter, { w: 0.4, h: 0.74, d: 0.42, color: body, res: 2, at: [0, -0.17, 0], rot: [0, R90, 0], anchor: [0, -1] }), ...side],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.13, color: arm, hand: 'W' })
  const hc = headCard({ W: 0.68, H: 0.62, D: 0.38, Ws: 0.6, Ds: 0.36, y: -0.02 })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
}
function capGroup(fig, y) {
  return fig.parts.head.children.find((c) => c.isGroup && Math.abs(c.position.y - y) < 1e-3)
}
function stampProp(fig) {
  const st = fig.parts.hands.r.children.find((c) => c.isGroup && Math.abs(c.rotation.x - Math.PI) < 1e-3)
  if (st) fig.prop(st, [slug('●', { w: 0.08, h: 0.08, d: 0.07, color: 'Y', at: [0, 0.09, 0] }), slug('█', { w: 0.03, h: 0.08, d: 0.03, color: 'Y', at: [0, 0.04, 0] }), slug('■', { w: 0.13, h: 0.06, d: 0.08, color: 'b', crop: true, at: [0, 0, 0] }), slug('▄', { w: 0.11, h: 0.03, d: 0.06, color: 'K', at: [0, -0.025, 0] })])
}

export function makeOperator(seed = 0) {
  const fig = toonOperator(seed)
  makeTypeFigure(fig, { height: 1.7, kind: 'operator', kernel: true })
  staffBody(fig, { letter: 'i', body: 'c', arm: 'C', legs: 'c' })
  const cap = capGroup(fig, 0.23)
  if (cap) fig.dress(cap, [slug('▀', { w: 0.62, h: 0.2, d: 0.6, color: 'c', at: [0, 0.07, 0] }), slug('▄', { w: 0.44, h: 0.06, d: 0.24, color: 'c', at: [0, 0, 0.32] }), slug('▪', { w: 0.08, d: 0.03, color: 'Y', at: [0, 0.1, 0.31] })])
  stampProp(fig)
  return fig
}

export function makeConcierge(seed = 0) {
  const fig = toonConcierge(seed)
  makeTypeFigure(fig, { height: 1.7, kind: 'concierge' })
  staffBody(fig, { letter: 'C', body: 'W', arm: 'w', legs: 'b', front: [slug('▼', { w: 0.12, h: 0.14, d: 0.04, color: 'Y', at: [0, 0.5, 0.2] })] })
  const cap = capGroup(fig, 0.22)
  if (cap) fig.dress(cap, [slug('█', { w: 0.54, h: 0.18, d: 0.54, color: 'Y', at: [0, 0, 0], anchor: [0, -1] }), slug('═', { w: 0.56, h: 0.1, d: 0.56, color: 'y', at: [0, 0.05, 0] }), slug('═', { w: 0.56, h: 0.1, d: 0.56, color: 'y', at: [0, 0.13, 0] })])
  stampProp(fig)
  return fig
}

export function makeClerk(seed = 0) {
  const fig = toonClerk(seed)
  makeTypeFigure(fig, { height: 1.6, kind: 'clerk', kernel: true })
  const satchel = [line('[=]', { cw: 0.1, ch: 0.2, d: 0.12, color: 'C', at: [-0.3, -0.05, 0.12] }), slug('╲', { w: 0.5, h: 0.75, d: 0.03, color: 'c', at: [0, 0.2, 0.21] })]
  staffBody(fig, { letter: 'T', body: 'c', arm: 'C', legs: 'c', front: satchel, side: [line('[=]', { cw: 0.08, ch: 0.2, d: 0.1, color: 'C', at: [-0.24, -0.05, 0], rot: [0, -R90, 0] })] })
  const vis = capGroup(fig, 0.17)
  if (vis) fig.dress(vis, [slug('▄', { w: 0.66, h: 0.06, d: 0.66, color: 'c', at: [0, 0, 0] }), slug('▄', { w: 0.5, h: 0.05, d: 0.3, color: 'G', at: [0, -0.01, 0.33], rot: [0.35, 0, 0] })])
  return fig
}

export function makeWatchman(seed = 0) {
  const fig = toonWatchman(seed)
  makeTypeFigure(fig, { height: 1.6, kind: 'watchman', kernel: true })
  // no body: the idle task is nobody. Only his lantern, hanging plumb.
  fig.parts.asciiBlob.visible = false
  const lantern = fig.parts.hands.l.children.find((c) => c.isGroup && c.userData.noMeasure)
  // two ☼ crossed, so the lantern reads from any side; 0 typed on each face
  const sun = [0, Math.PI / 2].map((r) => [slug('☼', { w: 0.6, h: 0.6, d: 0.05, color: 'Y', at: [0, -0.15, 0], rot: [0, r, 0] }), slug('0', { w: 0.08, h: 0.13, d: 0.1, color: 'k', at: [0, -0.15, 0], rot: [0, r, 0] })]).flat()
  const lit = typeMesh(sun, glowMat(2.0))
  const dark = typeMesh(sun.map((g) => g.clone()), fig.mood.lit)
  for (const m of [lit, dark]) {
    m.userData.noMeasure = true
    ;(lantern || fig.parts.hands.l).add(m)
    fig.glyphs.push(m)
  }
  addOnSet(fig, (o) => {
    const on = (o.lamp ?? 1) > 0.3
    lit.visible = on
    dark.visible = !on
  })
  return fig
}
