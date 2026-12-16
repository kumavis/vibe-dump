// Sudo, the doorman to root, typeset on his own toon rig (cast/sudo.js): the
// only solid block in the cast, a blue ▐█▌ box with dark tails behind, a
// stepped doorman's cap with a yellow ═ band, big white ● gloves with cream
// cuffs (set({ glove }) puts one out, palm up — the toon's own glove pose),
// and a red # lapel badge: the city's one accent, privilege.
import { makeSudo as toonSudo } from '../cast/sudo.js'
import { makeTypeFigure } from './skel.js'
import { slug, line } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'

const INK = { body: 'B', tails: 'b', arm: 'b', hand: 'W', legs: 'b', shoe: 'k', face: 'W', cap: 'b', band: 'Y' }

export function makeSudo() {
  const fig = toonSudo()
  makeTypeFigure(fig, { height: 1.85, kind: 'sudo' })
  const { torso, head } = fig.parts
  dressLegs(fig, { w: 0.11, color: INK.legs, shoe: INK.shoe })
  const tails = [-1, 1].map((s) => slug('▌', { w: 0.2, h: 0.5, d: 0.04, color: INK.tails, at: [0.11 * s, -0.36, -0.2], rot: [0.14, 0, -0.07 * s] }))
  const badge = slug('#', { w: 0.1, h: 0.14, d: 0.04, color: 'R', at: [0.17, 0.45, 0.205] })
  fig.turn(
    torso,
    {
      front: [line('▐█▌', { cw: 0.2, ch: 0.8, d: 0.4, color: INK.body, at: [0, 0.2, 0] }), ...tails, badge, slug('▼', { w: 0.14, h: 0.2, d: 0.03, color: 'W', at: [0, 0.5, 0.205] })],
      side: [slug('█', { w: 0.4, h: 0.8, d: 0.44, color: INK.body, at: [0, 0.2, 0], rot: [0, R90, 0] }), ...tails.map((g) => g.clone()), badge.clone()],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.14, color: INK.arm, hand: INK.hand, handW: 0.17, handScale: 1 })
  const hc = headCard({ W: 0.68, H: 0.66, D: 0.38, Ws: 0.6, Ds: 0.36, y: -0.03, ink: INK.face })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
  // the doorman's cap on the toon's cap group: a ▄▄▄ peak, a block crown, a ═ band
  const cap = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.215) < 1e-3)
  if (cap)
    fig.dress(cap, [
      slug('█', { w: 0.6, h: 0.17, d: 0.58, color: INK.cap, at: [0, 0.0, 0], anchor: [0, -1] }),
      slug('▀', { w: 0.66, h: 0.05, d: 0.64, color: INK.cap, at: [0, 0.17, 0] }),
      slug('═', { w: 0.62, h: 0.08, d: 0.6, color: INK.band, at: [0, 0.04, 0] }),
      slug('▄', { w: 0.46, h: 0.06, d: 0.24, color: 'k', at: [0, 0.0, 0.32] }),
    ])
  return fig
}
