// Look-up drum from flat strips, one for each place, printed lying on their side: no peg stands free on the bed, and a peg lies in the plane of its layers. After the study in drum2-print.js.
// To put it together: neck into the right half, halves together, bow ties, middle ring, then every strip straight into its slots 3.6 mm too far right and pushed left, flange over all right tongues, cap.
import * as D from './drum.js'
import * as M from './drum2.js'
import * as V from './drum2-drive.js'
import * as B from './drum2-parts.js'
import { textPolys } from './font.js'
const ex = (...a) => D.ex(...a), circ = (...a) => B.circ(...a), turn = (...a) => B.turn(...a), cs = (...a) => B.cs(...a), ray = (...a) => B.ray(...a), TAU = 2 * Math.PI, rad = Math.PI / 180, box = (r0, r1, t0, t1) => [[r0, t0], [r1, t0], [r1, t1], [r0, t1]] // out from the axle, sideways
export const STRIP = { thick: 5, r0: 31.2, tab: [33, 36.5], long: 3.5, play: .1 }
const CORE = { r: 28.6, wall: 4.6, foot: 12, mid: 8, high: 6 }, BORE = 5.15
/** Every strip has its own pattern of four teeth out of eight places at its inner edge, and the core has a stop at the other four places of each slot. Two patterns never fit into each other: a wrong strip meets a stop when it is pushed left and stands out 3 mm */
export const KEYS = { n: 8, from: 16, step: 8, wide: 3, tooth: 29.2, stop: 30.2 }
export const patterns = Array.from({ length: 2 ** KEYS.n }, (_, b) => b).filter(b => b.toString(2).replaceAll('0', '').length === KEYS.n / 2).sort((a, b) => a * 37 % 256 - b * 37 % 256) // neighbours look unlike
const down = q => (q.side - 90) * rad, half = q => q.pegW / 2 * Math.cos(q.side * rad), has = (r, k) => patterns[r] >> k & 1, at = k => KEYS.from + k * KEYS.step
const slot = (q, r, r0, r1, g = STRIP.play) => turn(box(r0, r1, half(q) - STRIP.thick - g, half(q) + g), down(q) - r * q.sub)
// a peg leans in the strip: its root goes 5 mm deep, or its lowest layers would lie on the bed beside the strip as islands
/** strip of row r. set: its three rows of pegs. text: its number, cut into the side that lies up */
export function strip(T, q, r, set, textAt = q.d.W - 24) { const d = q.d, W = d.W, a = down(q) - r * q.sub, t = half(q), body = q.R1 - d.peg1, bar = (r0, r1, x) => ex(T, [turn(box(r0, r1, t - STRIP.thick, t), a)], ...x), mid = W / 2 - 1, pegs = []
  set.forEach((s, k) => s.forEach((on, h) => { if (on) { const X = D.X(d, h) + (k - 1) * d.sub; pegs.push(ex(T, [M.lookPeg(q, -r, q.pegW / 2, 5)], X - d.pegX / 2, X + d.pegX / 2)) } }))
  const keys = Array.from({ length: KEYS.n }, (_, k) => k).filter(k => has(r, k)).map(k => bar(KEYS.tooth, STRIP.r0 + .1, [at(k), at(k) + KEYS.wide])), beside = [[mid - 7, mid - 3.7], [mid + CORE.mid + .3, mid + CORE.mid + 3.3]].map(x => bar(KEYS.tooth, STRIP.r0 + .1, x)) // beside: they keep the middle ring where it is
  const n = `${r + 1}`, px = .9, text = T.M.extrude(cs(T, textPolys(n, px, 0, 0, true)), 2).translate([textAt, STRIP.r0 + 4, t - STRIP.thick - 1.5]).rotate([a / rad, 0, 0])
  return T.sum([bar(STRIP.r0, body, [.05, W - .05]), bar(...STRIP.tab, [.05 - STRIP.long, W - .05 + STRIP.long]), ...keys, ...beside, ...pegs]).subtract(text) }
const bow = (T, x, r, a, g = 0) => T.alongY([[-7, -5], [0, -2.5], [7, -5], [7, 5], [0, 2.5], [-7, 5]].map(([u, b]) => [x + CORE.high + u * (1 + g / 7), b + Math.sign(b) * g]), r - 3.3, r - .3 + (g ? 2 : 0)).rotate([a, 0, 0])
export function strips(T, q, L, m, add) { const d = q.d, W = d.W, F = L.flange, x = L.lookGear, mid = W / 2, ri = CORE.r - CORE.wall, where = o => [o.ax, ...L.D], slid = { x: o => -o.shift * d.sub }, put = (n, s, more) => add(n, s, where, { ...slid, ...more }), rows = V.lookRows(m, q), R = Array.from({ length: q.n }, (_, r) => r)
  const bore = [circ([0, 0], BORE, 60)], tube = [circ([0, 0], CORE.r, 120)], hollow = [circ([0, 0], ri, 120)], comb = cs(T, circ([0, 0], 44, 160)).subtract(T.C.union(R.map(r => cs(T, slot(q, r, STRIP.r0 - .1, 60))))), pockets = R.map(r => slot(q, r, STRIP.tab[0] - .1, STRIP.tab[1] + .1))
  const tooth = g => { const h = CORE.high + (g ? .3 : 0), p = [[mid - 1, -6 - g], [mid, -6 - g], [mid + h, -5.2 - g], [mid + h, 5.2 + g], [mid, 6 + g], [mid - 1, 6 + g]]; return T.sum([0, 1, 2, 3].map(i => T.alongY(p, 8, 60).rotate([90 * i, 0, 0]))) }, bows = g => [0, 1, 2, 3].map(i => bow(T, mid - 1, CORE.r, 90 * i, g))
  // stops: flat towards the right, where the strip comes from, with a slope below them, so that they print without support
  const stops = R.flatMap(r => Array.from({ length: KEYS.n }, (_, k) => k).filter(k => !has(r, k)).map(k => { const a = down(q) - r * q.sub, y = half(q) - STRIP.thick / 2, s = (h, z) => ex(T, [turn(box(CORE.r - 1.2, h, y - 2, y + 2), a)], z, z + .02); return T.sum([T.M.hull([s(CORE.r - .1, at(k) - 1.7), s(KEYS.stop, at(k)), s(KEYS.stop, at(k) + KEYS.wide - .02), s(CORE.r - .1, at(k) + KEYS.wide - .02)])]) }))
  const first = ex(T, [circ(ray(40.5, down(q)), 1.2, 24)], x[0] - 1, x[1] + 1) // hole beside the slot of strip 1
  put('hub of the look-up drum', T.sum([ex(T, [V.oddGear(T, q, L, 'look')], ...x, [...bore, ...V.marks(q, L).look, V.setHole(q, L).look]), ex(T, [circ([0, 0], 44, 160)], x[1] - .1, .1, bore), ex(T, comb, 0, CORE.foot, hollow), ex(T, tube, 0, mid, hollow), ex(T, tube, mid - .1, mid + CORE.high, hollow).intersect(tooth(0)), ...stops]).subtract(T.sum([ex(T, pockets, -STRIP.long - .3, .2), ex(T, R.map(r => slot(q, r, STRIP.r0 - .1, 60)), 0, .2), first, ...bows(.05)])), { first: [0, 0, 0] })
  put('core, right half of the look-up drum', T.sum([ex(T, comb, W - CORE.foot, W, hollow), ex(T, tube, mid + .02, W, hollow), ex(T, tube, W - 6, W, [circ([0, 0], 14.15, 60)])]).subtract(T.sum([tooth(.05), ...bows(.05)])))
  put('neck of the look-up drum', T.sum([ex(T, [circ([0, 0], 14, 90)], W - 6.2, F[1], bore), ex(T, [circ([0, 0], ri - .2, 90)], W - 10, W - 6.05, bore), ex(T, [circ([0, 0], 12, 60)], F[1] - .1, F[1] + 1.1, bore).subtract(ex(T, [circ([0, 0], 13, 60)], F[1] + .25, F[1] + .7, [circ([0, 0], 11.75, 60)]))]))
  put('middle ring of the look-up drum', ex(T, comb.subtract(cs(T, circ([0, 0], CORE.r + .1, 120))), mid - 1, mid - 1 + CORE.mid)); bows(0).forEach((s, i) => put(`bow tie ${i + 1} of the look-up drum`, s, { first: [-90 * i, 0, 0] }))
  for (const r of R) put(`stave ${r + 1} of the look-up drum`, strip(T, q, r, rows[r]), { first: [180 - (down(q) - r * q.sub) / rad, 0, 0] })
  put('flange of the look-up drum', T.sum([ex(T, [circ([0, 0], 44, 120)], W + .15, F[0] + .1, [circ([0, 0], 14.15, 60)]), ex(T, [circ([0, 0], V.FLANGE, 160)], ...F, [circ([0, 0], 14.15, 60)])]).subtract(ex(T, [circ([0, 0], STRIP.tab[1] + .15, 120)], W - 1, W + STRIP.long + .3, [circ([0, 0], STRIP.tab[0] - .15, 120)]))); put('cap, look-up drum', B.cap(T, F[1] + 1.1, 12, 17)) }
