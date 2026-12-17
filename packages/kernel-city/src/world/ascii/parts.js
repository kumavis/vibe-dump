// Typeset puppets: the shared pieces every cast member is set from.
//
//   headCard(o)   -> { front, side, face }  the O head: a clean ◯ ring round
//                    a black screen (front and back, the PID typed on the
//                    back), and its side card, a narrower ring round side
//                    screens; face = the spec for fig.face()
//   dressArms(fig, o)    / \ arms on the toon's shoulder chains: the stroke
//                    runs along the bone, a 1-cell cream cuff, a white ● hand
//   dressLegs(fig, o)    | | legs and a ▄ shoe
//   sideOf(pieces)       turn pieces 90° about Y (for side cards)
import { slug, line, place } from './glyph.js'

export const R90 = Math.PI / 2

export function headCard({ W = 0.7, H = 0.68, D = 0.38, Ws = 0.6, Ds = 0.36, y = 0, ring = 'W', screen = 'k', pid = '', pidInk = 'K', ink = 'W', mouthInk, eyeY = 0.05, mouthY = -0.14, sep = 0.085 } = {}) {
  const sz = D / 2 - 0.03
  const sw = W * 0.66
  const sh = H * 0.8
  const front = [
    slug('◯', { w: W, h: H, d: D, color: ring, at: [0, y, 0] }),
    slug('█', { w: sw, h: sh, d: 0.02, color: screen, at: [0, y, sz] }),
    slug('█', { w: sw, h: sh, d: 0.02, color: screen, at: [0, y, -sz] }),
    pid ? line(pid, { cw: Math.min(0.075, (sw * 0.8) / pid.length), ch: 0.13, d: 0.02, color: pidInk, at: [0, y + 0.02, -(D / 2 - 0.01)], rot: [0, Math.PI, 0] }) : null,
  ]
  const sx = Ds / 2 - 0.03
  const side = [
    slug('◯', { w: Ws, h: H, d: Ds, color: ring, at: [0, y, 0], rot: [0, R90, 0] }),
    slug('█', { w: Ws * 0.66, h: sh, d: 0.02, color: screen, at: [sx, y, 0], rot: [0, R90, 0] }),
    slug('█', { w: Ws * 0.66, h: sh, d: 0.02, color: screen, at: [-sx, y, 0], rot: [0, R90, 0] }),
  ]
  const face = {
    ink,
    mouthInk,
    front: { z: D / 2 - 0.005, eyeY: y + eyeY, sep, eyeW: W * 0.105, mouthY: y + mouthY, mouthW: W * 0.14, browDY: 0.095, browW: W * 0.115 },
    side: { x: Ds / 2 - 0.005, eyeY: y + eyeY, eyeZ: Ws * 0.06, noseY: y + eyeY - 0.075, noseZ: Ws * 0.24, mouthY: y + mouthY, mouthZ: Ws * 0.13, eyeW: W * 0.095 },
  }
  return { front, side, face }
}

// arms: on the twist group (upper) and elbow group (fore + cuff + hand)
export function dressArms(fig, { w = 0.15, color = 'Y', cuff = 'W', hand = 'W', handW = 0.13, upper = 0.27, fore = 0.27, d, handScale = 1, glove = null, upperExtra = null } = {}) {
  const { arms, hands } = fig.parts
  const dd = d ?? w * 0.8
  const out = {}
  for (const [k, s] of [['l', 1], ['r', -1]]) {
    const ch = s > 0 ? '\\' : '/'
    const tilt = -Math.atan2(w * 0.75, upper) * s
    const up = slug(ch, { w, h: upper, d: dd, res: 2, color, at: [0, -upper / 2, 0], rot: [0, 0, tilt] })
    const hy = hands[k].position.y
    const fo = slug(ch, { w, h: fore - 0.04, d: dd, res: 2, color, at: [0, -fore / 2 + 0.02, 0], rot: [0, 0, tilt] })
    const cf = cuff ? slug('█', { w: w * 0.95, h: 0.05, d: dd * 1.15, color: cuff, at: [0, hy + 0.06, 0] }) : null
    const hw = handW * handScale
    const hd = glove || slug('●', { w: hw, h: hw * 1.05, d: hw * 0.8, color: hand, at: [0, hy, 0.005] })
    out[k] = {
      upper: fig.dress(arms[k].tw, [up, upperExtra?.(k, s)]),
      fore: fig.dress(arms[k].e, [fo, cf, hd]),
    }
  }
  return out
}

// legs: a | from the hip to the ankle, a ▄ shoe pointing forward
export function dressLegs(fig, { w = 0.09, color = 'w', shoe = 'K', len = 0.46, d } = {}) {
  const { legs } = fig.parts
  for (const k of ['l', 'r']) {
    fig.dress(legs[k], [
      slug('█', { w, h: len, d: d ?? w * 1.1, color, at: [0, -0.02, 0], anchor: [0, 1] }),
      slug('▄', { w: w * 1.5, h: 0.1, d: 0.22, color: shoe, crop: true, at: [0, -0.5 + 0.03, 0.045] }),
    ])
  }
}

export const sideOf = (pieces) => place(pieces, { rot: [0, R90, 0] })
