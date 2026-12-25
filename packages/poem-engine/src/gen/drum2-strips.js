// Look-up drum from flat strips, one for each place, printed lying on their side: no peg stands free on the bed, and a peg lies in the plane of its layers. After the study in drum2-print.js.
// To put it together: every strip straight into its slots 3.6 mm too far right and pushed left until it clicks into its pocket, flange over all right tongues, sprung cap. The core is one piece, as high as the hub of the word drum. (Until the seventh round it was two halves with a neck, four bow ties and a loose middle ring, and strips and flange were set with paper)
import * as D from './drum.js'
import * as M from './drum2.js'
import * as V from './drum2-drive.js'
import * as B from './drum2-parts.js'
import { textPolys } from './font.js'
const ex = (...a) => D.ex(...a), circ = (...a) => B.circ(...a), turn = (...a) => B.turn(...a), cs = (...a) => B.cs(...a), ray = (...a) => B.ray(...a), TAU = 2 * Math.PI, rad = Math.PI / 180, box = (r0, r1, t0, t1) => [[r0, t0], [r1, t0], [r1, t1], [r0, t1]] // out from the axle, sideways
export const STRIP = { thick: 5, long: 3.5, play: .1 }
const CORE = { wall: 4.6, foot: 12, mid: [99, 104] }
/** radii of strip and core. They go with the drum: between two strips a finger of the comb has to stay 1.6 mm thick, and that sets the least drum for a number of places (leastR) */
export const radii = q => { const k = q.R1 - 59; return { r0: 31.2 + k, tab: [33 + k, 36.5 + k], core: 28.6 + k, rim: 44 + k, low: 38 + k, tooth: 29.2 + k, stop: 30.2 + k, rib: [34.1 + k, 35.4 + k], mark: 40.5 + k } }
export const leastR = n => n * (STRIP.thick + 2 * STRIP.play + 1.6) / TAU + 27.8, BORE = 5.15
/** Every strip has its own pattern of four teeth out of eight places at its inner edge, and the core has a stop at the other four places of each slot. Two patterns never fit into each other: a wrong strip meets a stop when it is pushed left and stands out 3 mm */
export const KEYS = { n: 8, from: 16, step: 8, wide: 3 }
export const patterns = Array.from({ length: 2 ** KEYS.n }, (_, b) => b).filter(b => b.toString(2).replaceAll('0', '').length === KEYS.n / 2).sort((a, b) => a * 37 % 256 - b * 37 % 256) // neighbours look unlike
const down = q => (q.side - 90) * rad, half = q => q.pegW / 2 * Math.cos(q.side * rad), has = (r, k) => patterns[r] >> k & 1, at = k => KEYS.from + k * KEYS.step
const slot = (q, r, r0, r1, g = STRIP.play) => turn(box(r0, r1, half(q) - STRIP.thick - g, half(q) + g), down(q) - r * q.sub)
// a peg leans in the strip: its root goes 5 mm deep, or its lowest layers would lie on the bed beside the strip as islands
/** strip of row r. set: its three rows of pegs. text: its number, cut into the side that lies up */
export function strip(T, q, r, set, textAt = q.d.W - 24) { const d = q.d, W = d.W, a = down(q) - r * q.sub, t = half(q), G = radii(q), body = q.R1 - d.peg1, bar = (r0, r1, x) => ex(T, [turn(box(r0, r1, t - STRIP.thick, t), a)], ...x), pegs = []
  set.forEach((s, k) => s.forEach((on, h) => { if (on) { const X = D.X(d, h) + (k - 1) * d.sub; pegs.push(ex(T, [M.lookPeg(q, -r, q.pegW / 2, 5)], X - d.pegX / 2, X + d.pegX / 2)) } }))
  const keys = Array.from({ length: KEYS.n }, (_, k) => k).filter(k => has(r, k)).map(k => bar(G.tooth, G.r0 + .1, [at(k), at(k) + KEYS.wide]))
  const n = `${r + 1}`, px = .9, text = T.M.extrude(cs(T, textPolys(n, px, 0, 0, true)), 2).translate([textAt, G.r0 + 4, t - STRIP.thick - 1.5]).rotate([a / rad, 0, 0])
  return T.sum([bar(G.r0, body, [.05, W - .05]), bar(...G.tab, [.05 - STRIP.long, W - .05 + STRIP.long]), ...keys, ...pegs]).subtract(text) }
/** a cap with six springs: it holds the flange on the ends of the strips, so that nothing between them has play and nothing is set with paper. Printed with its small feet up */
export const ARM = { n: 6, from: 16, to: 30, wide: 8.5, foot: .45 }
export const springCap = (T, end, pin) => T.sum([B.cap(T, end, pin, 17), ex(T, Array.from({ length: ARM.n }, (_, i) => turn(box(ARM.from, ARM.to, -ARM.wide / 2, ARM.wide / 2), TAU * (i + .5) / ARM.n)), end - 1, end), ex(T, Array.from({ length: ARM.n }, (_, i) => turn(box(ARM.to - 1.6, ARM.to, -ARM.wide / 2, ARM.wide / 2), TAU * (i + .5) / ARM.n)), end - 1 - ARM.foot, end - .9)])
/** how far the feet are pressed back, and what one of them then gives, N; the stress at its root, N/mm2 */
export const springOf = E => { const l = ARM.to - .8 - 17, x = ARM.foot - .1; return { way: x, N: E * ARM.wide * x / (4 * l ** 3), all: ARM.n * E * ARM.wide * x / (4 * l ** 3), stress: 1.5 * E * x / l ** 2 } }
export function strips(T, q, L, m, add) { const d = q.d, W = d.W, G = radii(q), F = L.flange, x = L.lookGear, ri = G.core - CORE.wall, where = o => [o.ax, ...L.D], slid = { x: o => -o.shift * d.sub }, put = (n, s, more) => add(n, s, where, { ...slid, ...more }), rows = V.lookRows(m, q), R = Array.from({ length: q.n }, (_, r) => r)
  const bore = [circ([0, 0], BORE, 60)], tube = [circ([0, 0], G.core, 120)], cone = (a, b, r0, r1) => T.M.cylinder(b - a, r0, r1, 120).rotate([0, 90, 0]).translate([a, 0, 0]), slots = R.map(r => cs(T, slot(q, r, G.r0 - .1, 60))), up = G.rim - G.core
  // a comb: the strips stand between its fingers. The two that hang in the air begin with a slope
  const comb = (a, b, slope, rim = G.rim) => T.sum([ex(T, [circ([0, 0], rim, 160)], a, b), ...slope ? [cone(a - rim + G.core, a + .01, G.core, rim)] : []]).subtract(ex(T, T.C.union(slots), a - 99, b + 9))
  const pockets = R.map(r => slot(q, r, G.tab[0] - .1, G.tab[1] + .1)), rib = R.map(r => { const a = down(q) - r * q.sub, t = half(q) + STRIP.play, s = (h, z) => ex(T, [turn(box(...G.rib, t - h, t + .5), a)], z, z + .02); return T.M.hull([s(.02, -.7), s(.3, -2.2), s(.3, -STRIP.long - .3)]) }) // a soft rib in every pocket: the tab is pressed in and stays while the others are put in
  // stops: flat towards the right, where the strip comes from, with a slope below them, so that they print without support
  const stops = R.flatMap(r => Array.from({ length: KEYS.n }, (_, k) => k).filter(k => !has(r, k)).map(k => { const a = down(q) - r * q.sub, y = half(q) - STRIP.thick / 2, s = (h, z) => ex(T, [turn(box(G.core - 1.2, h, y - 2, y + 2), a)], z, z + .02); return T.sum([T.M.hull([s(G.core - .1, at(k) - 1.7), s(G.stop, at(k)), s(G.stop, at(k) + KEYS.wide - .02), s(G.core - .1, at(k) + KEYS.wide - .02)])]) }))
  // a strip turned end for end would go into every slot. Four of eight teeth are there, so stops at five of the mirrored places meet one of them, whichever strip it is; a strip the right way round has no teeth there
  const against = R.flatMap(r => { const a = down(q) - r * q.sub, y = half(q) - STRIP.thick / 2, s = (h, z) => ex(T, [turn(box(G.core - 1.2, h, y - 2, y + 2), a)], z, z + .02); return [0, 1, 2, 3, 4].map(k => W - at(k) - KEYS.wide).map(x => T.M.hull([s(G.core - .1, x - 1.7), s(G.stop, x), s(G.stop, x + KEYS.wide - .02), s(G.core - .1, x + KEYS.wide - .02)])) })
  const first = ex(T, [circ(ray(G.mark, down(q)), 1.2, 24)], x[0] - 1, x[1] + 1) // hole beside the slot of strip 1
  const inner = T.sum([ex(T, [circ([0, 0], ri, 120)], 2, W - 24.9), cone(W - 25, W - 25 + ri - BORE, ri, BORE)]), right = W - CORE.foot - .2
  put('hub of the look-up drum', T.sum([ex(T, [V.oddGear(T, q, L, 'look')], ...x, [...bore, ...V.marks(q, L).look, V.setHole(q, L).look]), ex(T, [circ([0, 0], G.rim, 160)], x[1] - .1, .1, bore), ex(T, tube, 0, W - .2), comb(0, CORE.foot), ...right - up > CORE.mid[1] - 9 ? [comb(...CORE.mid, true, G.low)] : [], comb(right, W - .2, true), ex(T, [circ([0, 0], 14, 90)], W - .3, F[1]), ex(T, [circ([0, 0], 12, 60)], F[1] - .1, F[1] + 1.1).subtract(ex(T, [circ([0, 0], 13, 60)], F[1] + .25, F[1] + .7, [circ([0, 0], 11.75, 60)])), ...stops, ...against])
    .subtract(T.sum([ex(T, pockets, -STRIP.long - .3, .2), ex(T, R.map(r => slot(q, r, G.r0 - .1, 60)), 0, .2), first, inner, ex(T, bore, -9, F[1] + 9)])).add(T.sum(rib).intersect(ex(T, pockets.map(p => p), -STRIP.long - .4, 0))), { first: [0, 0, 0] })
  for (const r of R) put(`stave ${r + 1} of the look-up drum`, strip(T, q, r, rows[r]), { first: [180 - (down(q) - r * q.sub) / rad, 0, 0] })
  put('flange of the look-up drum', T.sum([ex(T, [circ([0, 0], G.rim, 120)], W - .04, F[0] + .1, [circ([0, 0], 14.15, 60)]), ex(T, [circ([0, 0], V.flangeR(q), 160)], ...F, [circ([0, 0], 14.15, 60)])]).subtract(ex(T, [circ([0, 0], G.tab[1] + .15, 120)], W - 1, W + STRIP.long + .3, [circ([0, 0], G.tab[0] - .15, 120)]))); put('cap, look-up drum', springCap(T, F[1] + 1.1, 12)) }
