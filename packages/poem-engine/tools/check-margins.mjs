// Is there room for a bad print? Every place the logic depends on: what the drawing allows, the worst that errors can add up to, and the ratio.
//   node tools/check-margins.mjs                    the old cell and the new one, side by side
//   node tools/check-margins.mjs old|new|crank [KEY=value ...]   one of them, with its stacks; dimensions may be changed, e.g.  old play=.3   new play=.5 sB=9
//   node tools/check-margins.mjs scaled 1.7         the old cell, simply enlarged
//   node tools/check-margins.mjs sizes              what a margin costs: board size for 14, 28 and 60 words
// Fails (exit 1) when a margin of the new cell is below 2.
import { LOCK, lockDims } from '../src/gen/locks.js'
import { CRANK } from '../src/gen/crank.js'
import { PRINTER as P, stacks, total, springOf, life } from '../src/gen/budget.js'
import { CELL2, KEYROOM, cellFor, layout } from '../src/gen/cell2.js'
import { moduleSize } from '../src/gen/size.js'
const [what = 'both', ...rest] = process.argv.slice(2), set = Object.fromEntries(rest.filter(q => q.includes('=')).map(q => q.split('=')).map(([k, v]) => [k, +v])), TURNS = 5000, g = 9.81e-3, dens = 1.24e-3
const row = (name, room, stack, unit = 'mm') => ({ name, room, stack, need: typeof stack === 'number' ? stack : total(stack), unit, ratio: room / (typeof stack === 'number' ? stack : total(stack)) })
const weight = mm3 => mm3 * dens * g

/** the cell of locks.js. H, R, V: size of the machine it is used in */
export function oldCell(o = {}, { R = 21, H = 10, V = 28 } = {}) { const L = { ...LOCK, ...o }, p = L.pitch, t = L.tooth / 2, s = L.stroke, X = Math.max(R, V) * p, Y = H * p, sp = springOf({ t: L.leaf, h: L.springH, l: L.bar + .4 - L.leaf, n: L.legs + 1 }), drag = P.drag + P.mu * weight(L.bar * L.h * (X + 30) * .8), soft = drag / sp.rate(P.E[1])
  const c = { play: L.play, lean: Math.min(2 * L.play / L.h, .3) * 2, leanB: .2, near: { long: X }, far: { long: X }, up: { long: Y + 40 }, soft, foot: .05 }, S = stacks(c), rib = (p - L.bar) / 2 - L.play, half = s / 2 + t + L.slack + L.over, held = .14 * s
  const F = sp.rate(P.E[1]) * L.pull, busiest = V / 4, post = 2 * rib
  return { name: 'old cell (locks.js)', rows: [
    row('a bar slides between its guides', L.play, [...S.play]),
    row('A x B: a tooth passes the wall (open)', s / 2 - t, S.laneAB), row('A x B: a tooth meets the wall (block)', s / 2 + t - .4, S.holdAB),
    row('A x B: A moves past a bar of B at home (gap and bevel)', L.slack + L.bevel, S.frontB),
    row('B x C: a blocked B passes the wall', s / 2 - t - L.slack, S.blockedB), row('B x C: a moved B meets the wall', Math.min(2 * t, s / 2 + t) - .4, S.movedB), row('B x C: a moved B passes the wall', s / 2 - t, S.movedB), row('B x C: a blocked B meets the wall', Math.min(2 * t, s / 2 + t - L.slack) - .4, S.blockedB),
    row('B x C: B moves past a bar of C at home (gap and bevel)', L.slack + L.bevel, S.frontC), row('a word that moved can be told from one that did not', s - L.slack, [...S.blockedC, ...S.movedC]),
    row('a bar comes home (0.3 is what the machine stands)', .3, [['spring stops short: drag / spring', soft], ['input bar held for minutes: 14 % of its stretch', held]]),
    row('spring against friction where a free bar ends', sp.rate(P.E[0]) * .86 * (L.pull - s), drag, 'N'), row('strain held for as long as a 1 is held (0.2 % is safe)', .2, 100 * sp.strain(s), '%'), row(`turns until springs break, against ${TURNS}`, life(sp.strain(L.pull)), TURNS, 'turns'),
    row('posts between bars of B, in bending', P.layerStrength, busiest * F / (V + 1) * 2.5 * (L.h + L.gap) * .75 / (post ** 3 / 6), 'MPa'),
    row('height of a tooth in its pocket against lift', 0, 1, '(nothing holds a comb down)'), row('gap between layers', L.gap, [['bow of a bar', P.bow], ['heights', P.layer]]),
    row('a thread in a lane', Math.max(0, 2 * L.play - 4 * (P.sys + P.rnd)), P.string), row('thinnest wall that carries, against three lines', Math.min(2 * rib, L.tooth), .6)], S } }

export function newCell(o = {}, base = CELL2) { const c = { ...base, ...o }, S = stacks({ ...c.ctx, play: c.play }), a = (c.sB - c.gB) / 2, tB = c.toothB, B = weight(c.wB * c.hB * (c.ctx.near.long + 20) * .6), C = weight(c.wC * c.hC * (c.ctx.up.long + 40) * .6), land = c.land
  const end = (q, W) => row(`spring against friction where a free bar of ${W} ends`, q.k(P.E[0]) * .86 * (c.over - .2), P.drag + P.muBad * (W === 'B' ? B : C), 'N'), sb = springOf(c.springB), sc = springOf(c.springC), push = sc.rate(P.E[1]) * c.springC.most, lift = 2 * c.gap + 2 * P.layer
  return { name: `new cell (cell2.js), ${c.V} words on a tile`, rows: [
    row('a bar slides between its guides', c.play, S.play),
    row('A x B: a tooth passes the wall (open)', c.eA + c.sA / 2 - c.tooth, S.laneAB), row('A x B: a tooth meets the wall (block)', c.sA / 2 + c.tooth - c.eA - land, S.holdAB),
    row('A x B: A moves past a bar of B at home', c.gB, S.frontB),
    row('B x C: a blocked B passes the wall', c.e1 + a - tB, S.blockedB), row('B x C: a moved B meets the wall', Math.min(a + tB - c.e1, c.wC / 2 - a + tB) - land, S.movedB), row('B x C: a moved B passes the wall', a - tB - c.e2, S.movedB), row('B x C: a blocked B meets the wall', Math.min(c.e2 + a + tB, c.wC / 2 - a + tB) - land, S.blockedB),
    row('B x C: B moves past a bar of C at home', c.gC, S.frontC), row('a word that moved can be told from one that did not', c.sC - c.gC - land, [...S.blockedC, ...S.movedC]),
    row('a blocked B keeps clear of the next word', c.pC - c.wC / 2 - a - tB, S.movedB), row('B at home keeps clear of the next word', c.pC - (c.sB + c.gB) / 2 - tB - c.home, S.movedB),
    row('a card catches a bar that is anywhere', c.sA + 2.2 - c.sA - .1, [['bar beyond its place', P.card], ['card beside its place', .4], ['walls', 2 * P.rnd]]),
    row('home and out are hard stops: what still touches', c.wB / 2 - c.tail / 2 - 1, [['B sideways', c.play + 2 * P.rnd + P.straight], ['corners', 2 * P.corner]]),
    row('a drive hooks into its bar', c.hook, S.play), row('a tapered key finds its seat below the bars', KEYROOM, [['two walls', 2 * P.rnd], ['everything fat or thin', 2 * P.sys]]),
    end(c.springB, 'B'), end(c.springC, 'C'), row('strain at rest, comb pushed home (0.2 % is safe)', .2, 100 * Math.max(sb.strain(c.g0), sc.strain(c.g0)), '%'),
    row(`turns until springs break, against ${TURNS}`, life(Math.max(sb.strain(c.springB.most), sc.strain(c.springC.most))), TURNS, 'turns'),
    row('guide walls of B take all words of a tile, blocked', P.layerStrength, c.V * push / 2 * (c.hB + c.gap) / (10 * (c.rib + 2 * (c.relief - c.play)) ** 2 / 6), 'MPa'), row('a tooth of B takes a blocked word', P.layerStrength, push * c.TB / (2 * tB * (2 * c.tooth) ** 2 / 6), 'MPa'),
    row('height of a tooth in its pocket against lift', c.eng - land, lift), row('gap between layers', c.gap, [['bow of a bar', P.bow], ['heights', P.layer]]),
    row('a thread in a lane', 2 * c.play - 4 * (P.sys + P.rnd), P.string), row('thinnest wall that carries, against three lines (1.2)', Math.min(c.wC / 2 - Math.abs(c.e1), c.wC / 2 - Math.abs(c.e2), c.hub - Math.abs(c.eA), c.wallC, c.bone2, c.roof, c.rib, c.tail / 2 - 2.85), .6)], S } }

/** the latches of crank.js: the places the budget of the old cell does not know */
export function crankCell(o = {}) { const L = { ...CRANK, ...o }, old = oldCell(o), S = old.S, s = L.stroke, b = L.thin / 2, two = [...S.movedB], wall = (c1, c2) => s - 2 * b - c1 - c2, pin = .22, slope = 4.7 / 21.6
  return { name: 'latches of crank.js', rows: [
    row('write: a register bar at 0 enters the latch', L.c1, two), row('write: a register bar at 1 enters the latch', L.c4, two), row('gate: a bar at 0 enters', L.c2, two), row('gate: a bar at 1 enters', L.c3, two), row('door: enters behind a word that moved', L.c3, S.movedC),
    row('door: enters in front of one that did not', L.c2, S.blockedC), row('door drive: play it was planned for against play in the drawing', L.loose.L, [['pin, post and twist (docs/crank.md)', .5]]),
    row('wall between the two places of a latch, against three lines', wall(L.c1, L.c4), .6), row('latch tooth, against three lines', L.thin, .6),
    row('timing: C may be late (docs/crank.md, simulated)', 12, [['drive loose beyond plan by 30 %', .3 * L.loose.C / slope], ['disc, keyway and pins', pin / slope], ['grooves of 50 mm radius, 0.1', .115]], 'degrees')] } }

const show = (c, full) => { console.log(`\n${c.name}\n${'place'.padEnd(66)}${'room'.padStart(8)}${'worst'.padStart(9)}  margin`); for (const r of c.rows) { const f = x => Math.abs(x) >= 1000 ? x.toFixed(0) : x.toFixed(2); console.log(`${r.name.padEnd(66)}${f(r.room).padStart(8)}${f(r.need).padStart(9)}  ${r.ratio.toFixed(2).padStart(5)} ${r.ratio >= 1.995 ? '' : r.ratio >= 1 ? 'thin' : 'FAILS'}${r.unit === 'mm' ? '' : '   ' + r.unit}`); if (full && Array.isArray(r.stack)) console.log('      ' + r.stack.filter(q => q[1]).map(([n, v]) => `${n} ${v.toFixed(2)}`).join(', ')) }
  console.log(`${c.rows.filter(r => r.ratio < 1).length} fail in the worst case, ${c.rows.filter(r => r.ratio >= 1 && r.ratio < 1.995).length} thin, ${c.rows.filter(r => r.ratio >= 1.995).length} have a margin of 2 or more`) }
if (import.meta.url === `file://${process.argv[1]}`) {
  if (what === 'sizes') { console.log('margin  words hidden  tiles in a module    pitch A / B / C     strokes A / B / C   grid, mm         one module, mm    modules   side by side, mm   hardest pull of a word comb   a spring of C, as drawn     side by side with springs on two floors')
    for (const M of [1, 1.5, 2]) for (const [R, H, V, n] of [[21, 10, 14, 1], [21, 10, 28, 2], [21, 20, 28, 2], [21, 10, 60, 5], [30, 40, 60, 5]]) { const c = cellFor({ R, H, V: Math.ceil(V / n), M, seams: R > 21 ? null : 0 }), D = layout({ R, H, V: Math.ceil(V / n), e: R / 3 }, c), w = D.x1 - D.x0, h = D.y1 - D.y0, k = springOf(c.springC).rate(P.E[1]) * c.springC.most
      console.log(`${M.toFixed(1).padStart(5)} ${String(V).padStart(6)} ${String(H).padStart(6)}  ${`${Math.ceil(w / 254)} x ${Math.ceil(h / 254)}`.padEnd(20)} ${[c.pA, c.py, c.pC].map(x => x.toFixed(1)).join(' / ').padEnd(20)}${[c.sA, c.sB, c.sC].map(x => x.toFixed(1)).join(' / ').padEnd(20)}${`${D.X.toFixed(0)} x ${D.Y.toFixed(0)}`.padEnd(17)}${`${w.toFixed(0)} x ${h.toFixed(0)}`.padEnd(18)}${String(n).padEnd(10)}${`${(n * w).toFixed(0)} x ${h.toFixed(0)}`.padEnd(20)}${`${(k * c.V).toFixed(0)} N`.padEnd(29)}${`${c.springC.n} legs of ${c.springC.l.toFixed(1)}: ${c.springC.len.toFixed(0)} mm`.padEnd(28)}${R > 21 ? '' : (z => `${(n * z.w).toFixed(0)} x ${z.h.toFixed(0)}`)(moduleSize({ R, H, V: Math.ceil(V / n), M, springs: 2 }))}`) } }
  else if (what === 'scaled') { const f = +rest[0] || 1.7, o = {}; for (const k of ['pitch', 'bar', 'h', 'gap', 'stroke', 'pull', 'tooth', 'slack', 'play', 'over', 'back', 'toothH', 'pocket', 'leaf', 'springH', 'legPitch', 'bevel']) o[k] = LOCK[k] * f; const c = oldCell(o); c.name = `old cell, everything ${f} times as large`; show(c, true) }
  else { const L = { old: () => [oldCell(set)], new: () => [newCell(set)], crank: () => [crankCell(set)], both: () => [oldCell(), crankCell(), newCell()] }[what]?.(); if (!L) throw new Error('old, new, crank, scaled or sizes'); L.forEach(c => show(c, what !== 'both')); if (L.at(-1).name.startsWith('new') && L.at(-1).rows.some(r => r.ratio < 1.995)) process.exitCode = 1 } }
