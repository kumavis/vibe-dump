// Where does the size of the three-comb machine come from, and what takes it away without giving up margin? Sizes only: nothing in this file is drawn as a solid. docs/size.md
import { PRINTER as P, stacks, total, springOf, life } from './budget.js'
import { cellFor, layout } from './cell2.js'

/** the shortest zigzag spring for a bar that may use `wide` mm across. Free: leaf .8 or 1.2, height, how far the comb is pulled beyond the stroke. Bounds: life for 5000 turns with factor 2, end force twice the friction.
 *  Neighbours on `floors` levels lie above each other, so each has that many pitches to itself, less one tongue per bar */
export function spring(pitch, floors, stroke, gap, late, drag, most = 1e9) { let best = null; const wide = Math.min(most, pitch * floors) - 1 - (2.4 + 1.6) * floors
  for (const t of [.8, 1.2]) for (const h of [7, 9]) for (let over = 3; over <= 16; over += .25) for (const w of [1, .85, .7, .55, .4]) { const l = wide * w - t; if (l < 4) continue; const D = stroke + over - gap + late, q = { t, h, l, frame: t === .8 }
    q.n = Math.max(3, Math.ceil((q.frame ? .915 : 1) * 3 * t * D / .00475 / l ** 2)); const s = springOf(q), end = s.rate(P.E[0]) * .86 * (over - .2); if (end < 2 * drag || life(s.strain(D)) < 10000) continue
    q.len = (q.n + 1) * (t + .8) + 2; q.over = over; q.room = q.len + over; q.pull = s.rate(P.E[1]) * D; if (!best || q.room < best.room) best = q }
  return best }

const grams = mm3 => mm3 * 1.24e-3 * 9.81e-3
/** one module (A needs more width than the words: then the words get it, which costs nothing and makes their springs shorter): length of everything outside the grid. springs: 'drawn' as in cell2.js, or a number of floors */
export function moduleSize({ R = 21, H = 10, V = 14, M = 2, springs = 'drawn', design = {}, o = {} } = {}) {
  const c = cellFor({ R, H, V, M, seams: 0, o, design }); let ok = true
  if (springs !== 'drawn') { c.pC = Math.max(c.pC, Math.floor(R * c.pA / V * 10) / 10); c.shift = Math.round(c.pA / 4 * 10) / 10; const late = total(c.stacks.blockedB) / 2, slope = design.against ? 1.41 : 1, B = grams(c.wB * c.hB * (c.ctx.near.long + 20) * .6), C = grams(c.wC * c.hC * (c.ctx.up.long + 40) * .6)
    const b = spring(c.py, springs > 1 && c.py < 16 ? 2 : 1, c.sB, c.gB, late, P.drag + P.muBad * B * slope, 34), k = spring(c.pC, springs, c.sC, c.gC, late, P.drag + P.muBad * C * slope, 34); ok = !!b && !!k; if (ok) { c.springB = b; c.springC = k; c.pullB = c.sB + b.over + .8; c.pullC = c.sC + k.over + .8 } }
  const D = layout({ R, H, V, e: R / 3 }, c), w = D.x1 - D.x0, h = D.y1 - D.y0, pull = c.springC.pull ?? springOf(c.springC).rate(P.E[1]) * c.springC.most
  return { c, D, w, h, ok, area: w * h / 1e4, grid: D.X * D.Y / 1e4, pull: pull * V, x: { 'home end of the bars': D.X ? -D.x0 : 0, grid: D.X, 'stop and guide': D.b3 - D.X, springs: c.springB.len, spine: c.spine, 'way of the spine': c.pullB + 5 }, y: { 'cards and front guides': -D.y0, grid: D.Y, 'stop, guides, hook': D.yb2 - D.Y, springs: c.springC.len, spine: c.spine, 'way of the spine': c.pullC + 5 } } }

/** the ways out, in the order in which they are tried. Each keeps the ones before it */
export const STEPS = [['as drawn', {}], ['springs on two floors, best leaf', { springs: 2 }], ['tooth and wall sizes trimmed', { o: { land: .3, tooth: 1.2, toothB: 1.5, bone: 2.4, rib: 1.8, relief: .6 } }],
  ['bars of A run to hard stops', { o: { setA: 'stop' } }], ['stops in the middle of the grid', { design: { middle: true } }], ['tiles cut beside the grid', { design: { cutOutside: true } }], ['lids on the guides', { design: { capped: true } }], ['bars run along one wall', { design: { against: true } }]]
export const upTo = k => STEPS.slice(0, k + 1).reduce((a, [, q]) => ({ ...a, ...q, o: { ...a.o, ...q.o }, design: { ...a.design, ...q.design } }), { o: {}, design: {} })
export const ALL = upTo(STEPS.length - 1), DEFEND = upTo(STEPS.length - 2) // everything but the last step, at margin 1.5: the smallest cell I would build

/** two sums of the same stack: everything at its limit in the bad direction, and root of squares. Two equal walls are two terms */
export function sums(stack) { const terms = stack.flatMap(([n, v]) => /two walls|its wall and/.test(n) ? [v / 2, v / 2] : [v]); return { worst: total(stack), rss: Math.sqrt(terms.reduce((a, v) => a + v * v, 0)), terms } }

/** paper only. A stick for each word and place in the context, with the blocks of layer 1 already worked out, laid under B instead of comb A: no A x B decision by position any more */
export function sticks({ H, V, M = 2, q = ALL }) { const s = moduleSize({ ...q, H, V, M }), c = s.c, py = Math.ceil(10 * (c.sC + c.wallC * 2 + 2 * c.tooth + M * total(c.stacks.frontC))) / 10, X = V * c.pC + 3 * (2 * c.toothX + 2 * M * total(c.stacks.frontB) + 2.4), w = s.w - s.D.X + X, h = s.h - s.D.Y + H * py; return { py, w, h, area: w * h / 1e4 } }

/** paper only. Two drums with fixed pegs pass one row of H feelers. A feeler keeps its bit as one of two places along the axle; a peg stands where the forbidden place is */
export function drums({ R = 21, H, V, M = 2 }) { const wide = 2.6, side = 2 * (P.rnd + P.corner) + P.seat + 2 * P.sys + 2 * P.rnd + 2 * (2 * P.rnd + P.blob) + 2 * P.sys, lane = side + H * 10 / 2 * P.scale // edges, feeler along its wall, stops of drum and of feeler, everything fat, shrinkage from the middle
  const shift = Math.ceil(10 * (wide + M * lane)) / 10, pitch = 2 * shift, lift = 4 * P.rnd + P.blob + .2 + .2 + P.layer // radii, crumb, play of axle and of pivot, height
  const peg = Math.ceil(10 * (2 * M * lift + .4)) / 10, row = Math.ceil(10 * (2 * 2.4 + M * (.4 + 2 * P.rnd + P.blob) + peg * .7)) / 10, d = n => (n + 2) * row / Math.PI + 2 * peg // w: cheeks 8, wheels 35, cards of the context on the axle 20; h: 45 for feelers. All guesses. Index of the drum off by .4 at the rim; the flank of a peg
  const w = H * pitch + shift + 2 * 8 + 35 + 20, h = d(R) + d(V) + 45; return { lane, hold: (wide - .3) / lane, shift, pitch, peg, row, d1: d(R), d2: d(V), w, h, tall: Math.max(d(R), d(V)) + 25, area: w * h / 1e4, steps: R + V + 2 } }

/** the crossing of DEFEND in the shapes of cell2.js, with springs on one floor, for tools/check-cell2.mjs: does it work at these pitches? The rest (tiles, drives, lids) is not adapted */
export function trial() { const c = cellFor({ ...DEFEND, seams: 0, M: 1.5 }); c.pC = Math.floor(21 * c.pA / 14 * 10) / 10; c.shift = Math.round(c.pA / 4 * 10) / 10; c.home = c.pC - (c.sB + c.gB) / 2 - c.toothB - Math.ceil(15 * total(c.stacks.movedB)) / 10
  const one = (pitch, s, g) => { const l = pitch - 5.8, D = s + 7 - g + 1, q = { t: .8, h: 7, l, frame: true }; q.n = Math.ceil(.915 * 2.4 * D / .00475 / l ** 2); q.len = (q.n + 1) * 1.6 + 2; q.most = D; return q }; c.springB = one(Math.min(c.py, 17.6), c.sB, c.gB); c.springC = one(c.pC, c.sC, c.gC); return c }
