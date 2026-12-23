// A small print that shows, without instruments, the numbers the error budget assumes (budget.js). How to read it: docs/coupon.md
// Four lanes with more and more play, each closed at the back and half closed at the front, and one bar that is tried in each: blunt at the back, where a nozzle leaves the lane's corners round, square at the front, where the nose has to catch it. Dots at the back of a lane: 1 to 4.
import { CELL2 } from './cell2.js'
/** play: each side, per lane. hold: how much of the bar's corner the nose at the front catches. tick: pitch of the marks on the board; those on the bar are .1 wider apart */
export const COUPON = { play: [.2, .3, .4, .5], hold: [.2, .4, .6, .8], bar: [5, 18, 2.4], floor: .8, wall: 1.6, lane: 23, tick: 2, marks: 7, groove: .6 }
export function coupon(T, o = {}) { const K = { ...COUPON, ...o }, { box, sum, circle, flat } = T, [w, l, h] = K.bar, z = K.floor, top = z + .1 + h, a = [], cut = []; let y = 0, W = 2.4 + K.lane + 1.6
  const mid = (K.marks - 1) / 2, mark = (x0, y0, y1, z1) => cut.push(box(x0 - K.groove / 2, x0 + K.groove / 2, y0, y1, z1 - .4, z1 + 1))
  K.play.forEach((p, k) => { const lane = w + 2 * p, y0 = y + K.wall, y1 = y0 + lane; a.push(box(0, W, y, y0, 0, top), box(W - 1.6, W, y0 + w - K.hold[k], y1 + .1, 0, top)) // side wall; nose, measured from the wall the bar is pressed against
    for (let i = 0; i < K.marks; i++) mark(2.4 + 2.5 + i * K.tick, y - .1, y0 + .1, top)
    for (let i = 0; i <= k; i++) cut.push(flat([circle(1.1, y0 + .9 + i * 1.3, .45, 12)], 2, top - .4)); y = y1 })
  a.push(box(0, W, y, y + K.wall, 0, top), box(0, 2.4, 0, y + K.wall, 0, top), box(0, W, 0, y + K.wall, 0, z)); const board = sum(a).subtract(sum(cut)), Y = y + K.wall
  const f = CELL2.foot, i = CELL2.inset, b = k => { let s = sum([box(.8, l - i, i, w - i, 0, f + .01), flat([[[.8, 0], [l, 0], [l, w], [.8, w], [0, w - .8], [0, .8]]], h - f, f), box(l - 6, l - 3, 1.2, w - 1.2, h - .1, h + 3)]); const g = []; for (let j = 0; j < K.marks; j++) { const x = 2.5 + mid * K.tick + (j - mid) * (K.tick + .1); g.push(box(x - K.groove / 2, x + K.groove / 2, -.1, 1.3, h - .4, h + 1)) } return s.subtract(sum(g)).translate([k * (l + 2), Y + 2, 0]) }
  return { board, bars: [b(0)], all: sum([board, b(0)]), size: [W, Y] } }
