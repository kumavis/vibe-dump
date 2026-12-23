// The three-comb machine with a crossing drawn from an error budget (budget.js) instead of from the size of the bed.
// Same logic as locks.js: a tooth of the lower bar stands in a pocket of the upper bar. What changed, and why: docs/margins.md
//   - every size of a crossing is margin x worst stack of errors, computed by cellFor()
//   - a bar of B or C runs from one hard stop of the board to another. A tongue of the comb pushes it home, a spring only pulls it out
//   - bars of A have no spring at all. A card presses them into a V, both ways
//   - bar B is a ladder cut right through, bar C is printed upside down with its pockets open: no bridge anywhere
//   - no tooth and no pocket where nothing is to be blocked
//   - a bar is guided at two places outside the grid; walls between them only keep strays out
//   - the teeth on a bar of B lie on one tile of the board; bars of A and C cross one seam, which is in the budget. More words: a second module with its own copy of A and B, not longer bars
import { PRINTER, stacks, total, springOf } from './budget.js'
import { textPolys, textWidth } from './font.js'

/** fixed sizes: all that is not computed from the budget. wall: thinnest wall that carries something; land: what must still touch when everything went wrong */
export const FIXED = { play: .4, relief: .7, rib: 2.2, padA: 3.2, land: .4, tooth: 1.6, toothX: 1.2, toothB: 1.95, bone: 3.2, bone2: 1.8, foot: .4, inset: .25, floor: 3, hA: 5, gap: .8, eng: 4.6, hB: 5.4, roof: 1.6, wallC: 1.2, over: 7, leaf: .8, leafH: 7, leafGap: .8, tongue: 2.4, air: .8, g0: .6, spine: 10, post: 4, tail: 9, hook: .4, strain: .00475, bed: 250 }
const up = x => Math.ceil(x * 10 - 1e-6) / 10
/** design: ways to take errors out of the stacks, compared in size.js, not drawn. against, middle: see stacks(). capped: guides have lids of their own, so a loaded bar leans less. cutOutside: the board is cut beside the grid while the grid fits a tile */
/** sizes of a cell for R inputs, H hidden bars and V words in one module, so that every play and overlap is M times its worst stack */
export function cellFor({ R = 21, H = 10, V = 14, M = 2, P = PRINTER, seams = null, o = {}, design = {} } = {}) {
  const F = { ...FIXED, ...o }, t = F.tooth, tB = F.toothB; let pA = 10, pC = 14, py = 22, c, S, e, d = {}
  for (let k = 0; k < 60; k++) {
    const X = Math.max(R * pA, V * pC), Y = H * py, far = F.bed - 28, nx = seams ?? Math.max(0, Math.ceil(X / far) - 1), ny = Math.ceil((Y + (design.cutOutside ? 24 : 110)) / F.bed) - 1, jy = Y > 280 ? Math.ceil(Y / 280) - 1 : 0
    c = { play: F.play, near: { long: X, seams: nx, joints: nx }, far: { long: X, seams: nx, joints: nx }, up: { long: Y + 60, seams: ny, joints: jy, pressed: true }, setA: F.setA || 'card', foot: 0, against: design.against, middle: design.middle }
    const wA = pA - F.padA - 2 * F.play; c.lean = Math.min(2 * F.play / F.hA, F.gap / wA) * 3; c.leanB = Math.min(2 * F.play / F.hB, F.gap / (py - 3)) * 3; if (design.capped) { c.lean = Math.min(c.lean, P.cap / wA * 3); c.leanB = Math.min(c.leanB, P.cap / (py - 3) * 3) }
    S = stacks(c, P); e = n => total(S[n]) * M
    d.sA = up(up(e('laneAB')) + up(e('holdAB')) + F.land); d.gB = up(e('frontB')); d.sB = up(d.gB + up(e('blockedB')) + up(e('movedB')) + F.land); d.gC = up(e('frontC')); d.sC = up(d.gC + up(e('blockedC')) + up(e('movedC')) + F.land)
    d.eA = up(e('laneAB')) - d.sA / 2 + t                       // edge of a wall of B, from the middle of the row: + on one side for 1, mirrored for 0
    d.hub = up(Math.max(d.sA / 2 + t + e('laneAB'), Math.abs(d.eA) + 1.6))
    d.e1 = -(d.sB - d.gB) / 2 + tB + up(e('blockedB')); d.e2 = (d.sB - d.gB) / 2 - tB - up(e('movedB')) // edges of the walls of C, from the middle of the word
    d.wC = up(2 * ((d.sB - d.gB) / 2 - tB + F.land + up(Math.max(e('movedB'), e('blockedB'))))); d.wC = Math.max(d.wC, up(2 * (Math.max(d.e1, -d.e2) + 1.6))) // and a wall is never thinner than 1.6
    d.home = pC - (d.sB + d.gB) / 2 - tB - up(e('movedB')); d.wB = 2 * d.hub + F.bone + F.bone2
    const a = up(Math.max(2 * (F.toothX + d.gB) + 2.4, d.sB)), b = up(Math.max(d.wC + 2 * F.play + F.wallC, d.wC / 2 + (d.sB - d.gB) / 2 + tB + up(e('movedB')))), q = up(d.wB + 2 * F.relief + F.rib)
    if (a === pA && b === pC && q === py) break; pA = a; pC = b; py = q }
  Object.assign(d, F, { design, pA, pC, py, wA: up(pA - F.padA - 2 * F.play), R, H, V, M, ctx: c, stacks: S })
  d.hC = d.eng + 1 + d.roof; d.TA = d.gap + d.eng; d.TB = d.gap + d.eng
  d.zA = d.floor + .1; d.zB = d.zA + d.hA + d.gap; d.zC = d.zB + d.hB + d.gap; d.top = d.zC + d.hC
  d.pullB = d.sB + d.over + 2 * d.hook; d.pullC = d.sC + d.over + 2 * d.hook
  const spring = (pitch, s, g) => { const l = pitch - 1 - d.tongue - 2 * d.air - d.leaf, q = { t: d.leaf, h: d.leafH, l, frame: true }, D = s + d.over - g + total(S.blockedB) / 2; q.n = Math.ceil(.915 * 3 * d.leaf * D / d.strain / l ** 2); q.len = (q.n + 1) * (d.leaf + d.leafGap) + 2; q.most = D; q.k = springOf(q).rate; q.strain = springOf(q).strain(D); return q }
  d.springB = spring(Math.min(py, 17.6), d.sB, d.gB); d.springC = spring(pC, d.sC, d.gC); return d
}
/** the set used by the machines below: 21 inputs, 10 hidden bars, 14 words on one tile, margin 2 */
export const CELL2 = cellFor({ seams: 0 })

/** the same words in modules of at most n words; hidden bars that no word of a module needs are left out */
export function modules(m, n = CELL2.V) { const V = m.vocab.length, k = Math.ceil(V / n), out = []; for (let q = 0; q < k; q++) { const vs = m.vocab.map((_, v) => v).filter(v => Math.floor(v * k / V) === q), hs = m.W2.map((_, h) => h).filter(h => vs.some(v => m.W2[h][v])); out.push({ words: vs, hidden: hs, vocab: vs.map(v => m.vocab[v]), W1: m.W1.map(r => hs.map(h => r[h])), W2: hs.map(h => vs.map(v => m.W2[h][v])), R: m.W1.length, H: hs.length, V: vs.length, e: m.e }) } return out }

/** layout of one module. split: the drive (spine, springs, tongues) is a part of its own that hooks into the bars; false: comb in one piece */
export function layout(q, c = CELL2, split = null) { const D = { c, q, X: Math.max(q.R * c.pA, q.V * c.pC) + (c.shift || 0), Y: q.H * c.py }, ax = (D.X - q.R * c.pA + (c.shift || 0)) / 2, cx = (D.X - q.V * c.pC - (c.shift || 0)) / 2 // shift: A stands this much to the side, so that walls between words miss its necks
  D.xa = i => ax + (i + .5) * c.pA; D.xc = v => cx + (v + .5) * c.pC; D.xaEdge = i => ax + i * c.pA; D.xcEdge = v => cx + v * c.pC
  D.row = h => (h + .5) * c.py - (c.bone - c.bone2) / 2                // middle of the way of the teeth of A
  D.yT = h => D.row(h) + c.hub + c.bone / 2                             // where the tooth of B stands, on its strong rail
  D.b0 = -11.4; D.b1 = D.X + 1.2; D.b2 = D.X + 9; D.b3 = D.b1 + c.sB + 3 // bar B: its end is its home stop, its shoulder at b1 the other; a tail with the socket; from b3 on the drive has room
  D.yb0 = D.Y + 3; D.ys = D.yb0 + 3 + c.sC + c.post / 2; D.yb1 = D.ys + c.post / 2 + 4 // C: slot and guides behind the grid
  D.f0 = -18; D.f1 = -2; D.tip = D.f0 - 1                        // front guides of C, and their tips
  D.peg = D.f0 - 19; D.a0 = D.peg - 6; D.a1 = D.Y + 1                  // bars of A
  D.neck = [D.f0 - .8 - c.sA, D.f1 + .8]; const fit = Math.max(D.yb1 - D.tip + c.springC.len + c.spine, D.b3 - D.b0 + c.springB.len + c.spine) <= 250; D.split = split ?? !fit
  D.hook = D.split ? 9 : 0; D.yb2 = D.yb1 + D.hook; D.sx = D.b3 + c.springB.len; D.sy = D.yb2 + c.springC.len
  D.seam = 0; if (D.sy + c.spine + c.pullC + 5 - D.a0 + 5 > 254) while ((D.seam + 1) * c.py - D.a0 + 5 <= 253 && D.seam + 1 < q.H) D.seam++ // the board is cut along a row where there is no post
  D.x0 = D.b0 - 1.8; D.cut = D.b1 + c.sB + 1.6; D.x1 = D.sx + c.spine + c.pullB + 5; D.y0 = D.a0 - 5; D.y1 = D.sy + c.spine + c.pullC + 5; D.card = [q.e * c.pA - 2.2, 26]
  // a neck of A steps aside where a wall between two words has to come down
  D.jog = Array.from({ length: q.R }, (_, i) => { const x = D.xa(i), most = (c.wA - 2.4) / 2; let best = 0, far = -1; for (let j = -most; j <= most + 1e-9; j += most / 8) { let near = 9; for (let v = 0; v <= q.V; v++) near = Math.min(near, Math.abs(D.xcEdge(v) - x - j)); if (near > far + 1e-6 || (Math.abs(near - far) < 1e-6 && Math.abs(j) < Math.abs(best))) { far = near; best = j } } return best })
  return D }

/** a plate whose first layers are drawn in a little, so that squashing them does no harm; low = false: the top is on the bed */
const plate = (T, polys, cut, z0, z1, c, low = true) => { let s = T.C.union(polys.map(p => new T.C([p]))); if (cut.length) s = s.subtract(T.C.union(cut.map(p => new T.C([p])))); const slim = s.offset(-c.inset, 'Miter', 2), a = low ? z0 : z1 - c.foot; return T.sum([slim.extrude(c.foot + (low ? .01 : 0)).translate([0, 0, a]), s.extrude(z1 - z0 - c.foot).translate([0, 0, low ? z0 + c.foot : z0])]) }

/** spring and tongue of one bar. u: from the end of the bar (0) outwards; m: its middle across. d: how far the bar has moved, s: the spine */
function drive(T, c, sp, m, d, s, open = false) { const { rect } = T, L = sp.len, half = sp.l / 2, mid = m - (c.air + c.tongue) / 2, side = mid + half + .6 + c.air, t = c.leaf, p = c.leaf + c.leafGap, g = (s - d) / sp.n, from = d + (open ? .2 : -.2), spring = [rect(from, d + 1.2, mid - half - .4, mid + half + .4)]
  let u = d + 1.2 + p, w = -1; spring.push(rect(d + 1, u + t / 2, mid - half - .6, mid - half + .6))
  for (let i = 0; i < sp.n; i++) { const a = mid + w * half, b = mid - w * half, u1 = u + g // each leg leans when stretched, the turns stay whole
    spring.push([[u - t / 2, a], [u + t / 2, a], [u1 + t / 2, b], [u1 - t / 2, b]]); w = -w
    spring.push(rect(u1 - t / 2, i < sp.n - 1 ? u1 + p + t / 2 : L + s + .2, b - .6, b + .6)); u = u1 + p }
  return { spring, solid: [rect(from, L + d - c.g0, side, side + c.tongue)] } }
/** T of the drive in the end of a bar. clear: the hole */
const tee = (T, u, m, clear) => [T.rect(u - 8 - clear, u - 5 + clear, m - 2.7 - clear, m + 2.7 + clear), T.rect(u - 6, u + 1.2, m - 1.3 - clear, m + 1.3 + clear)]

/** rectangle without its corners: a nozzle leaves the inside corners of a stop round, and a sharp bar would ride up on them */
const blunt = (x0, x1, y0, y1, e = 1) => [[x0 + e, y0], [x1 - e, y0], [x1, y0 + e], [x1, y1 - e], [x1 - e, y1], [x0 + e, y1], [x0, y1 - e], [x0, y0 + e]]
/** outline of one bar of B, its middle line at y = 0 (the middle of the way of the teeth of A), and its holes */
export function barB(T, D, h) { const { c, q } = D, { rect } = T, holes = [], in0 = -c.hub, in1 = c.hub
  for (let i = 0; i < q.R; i++) { const k = q.W1[i][h]; if (!k) continue; const x = D.xa(i), a = c.toothX + c.gB
    holes.push(rect(x - a, x + a, in0, in1), k === 1 ? rect(x - c.sB - a, x, in0, c.eA) : rect(x - c.sB - a, x, -c.eA, in1)) }
  const mid = (c.bone - c.bone2) / 2; return { body: [blunt(D.b0, D.b1, in0 - c.bone2, in1 + c.bone), rect(D.b1 - .1, D.b2, mid - c.tail / 2, mid + c.tail / 2)], holes, mid } }
/** pockets of one bar of C, its middle at x = 0: they open downwards; the bar is printed on its back */
export function barC(T, D, v) { const { c, q } = D, { rect } = T, cut = [], w = c.wC / 2 + 1
  for (let h = 0; h < q.H; h++) { const k = q.W2[h][v]; if (!k) continue; const y = D.yT(h), a = c.tooth + c.gC; cut.push(rect(-w, w, y - a, y + a), k === 1 ? rect(-w, c.e1, y - c.sC - a, y) : rect(c.e2, w, y - c.sC - a, y)) }
  // where the tooth of the next word stands at home, this bar steps back
  if (v + 1 < q.V) for (let h = 0; h < q.H; h++) if (q.W2[h][v + 1]) { const y = D.yT(h), a = c.tooth + c.gC; cut.push(rect(c.home, w, y - a, y + a)) }
  return { body: rect(-c.wC / 2, c.wC / 2, D.tip, D.yb2), cut, slot: rect(-c.post / 2 - .7, c.post / 2 + .7, D.ys - c.post / 2 - c.sC, D.ys + c.post / 2) } }
const move = (ps, x, y) => ps.map(p => p.map(([a, b]) => [a + x, b + y])), turn = ps => ps.map(p => p.map(([u, w]) => [w, u]))
export function stickA(T, D, i, moved = 0) { const { c, q } = D, { rect, box, M } = T, w = c.wA / 2, n = 1.2, j = D.jog[i], ch = 1.6, y = D.peg
  const body = plate(T, [rect(-w, w, D.a0, D.neck[0]), rect(j - n, j + n, D.neck[0] - .1, D.neck[1] + .1), rect(-w, w, D.neck[1], D.a1)], [], 0, c.hA, c), a = [body]
  for (let h = 0; h < q.H; h++) if (q.W1[i][h]) a.push(box(-c.toothX, c.toothX, D.row(h) - c.sA / 2 - c.tooth, D.row(h) - c.sA / 2 + c.tooth, c.hA - .1, c.hA + c.TA))
  const top = c.hA + 9, pw = 2.4; a.push(box(-pw, pw, y - ch, y + ch, c.hA - .1, top), M.hull([box(-pw, pw, y - ch, y + ch, top - .1, top), box(-pw, pw, y - .2, y + .2, top, top + ch - .2)]))
  return T.sum(a).subtract(T.flat(textPolys(String(i + 1), .7, -3.5 * .7, D.a1 - 6 - 0), 1, c.hA - .5)).translate([D.xa(i), moved * c.sA, 0]) }
/** hidden bars. moved: 0..1 of the stroke, or mm when an object {mm}. what: 'comb' (all of it), 'bars', 'drive' */
export function combB(T, D, moved = [], spine = 0, what = D.split ? 'bars' : 'comb', one = null) { const { c, q } = D, { rect, box, sum, flat } = T, out = [], y0 = -c.hub - c.bone2, y1 = c.hub + c.bone, sh = D.sx
  for (let h = 0; h < q.H; h++) { if (one !== null && one !== h) continue; const d = (moved[h] || 0) * c.sB, y = D.row(h), b = barB(T, D, h), mid = (y0 + y1) / 2, holes = [...b.holes], g = drive(T, c, c.springB, mid, d, spine)
    if (what !== 'drive') { if (D.split) holes.push(...tee(T, D.b2, mid, c.hook)); out.push(plate(T, move(b.body, d, y), move(holes, d, y), 0, c.hB, c))
      for (let v = 0; v < q.V; v++) if (q.W2[h][v]) { const x = D.xc(v) - (c.sB + c.gB) / 2 + d, yt = D.yT(h); out.push(box(x - c.toothB, x + c.toothB, yt - c.tooth, yt + c.tooth, c.hB - .1, c.hB + c.TB)) } }
    if (what !== 'bars') { const m = p => move(p, D.b3, y); out.push(flat(m(g.solid), c.hB)); out.push(flat(m(g.spring), c.leafH), flat(move([rect(D.b2 + (D.split ? .2 : -.2), D.b3 + .1, mid - 4, mid + 4), rect(D.b3 - .1, D.b3 + 1.4, mid - c.springB.l / 2, mid + c.springB.l / 2 + 2.2)], d, y), c.hB)); if (D.split) out.push(flat(move(tee(T, D.b2, mid, 0), d, y), c.hB)) } }
  if (what !== 'bars') out.push(box(sh + spine, sh + spine + c.spine, 0, D.Y, 0, c.hB), box(sh + spine + c.spine - 3, sh + spine + c.spine, 0, D.Y, c.hB - .1, c.hB + 5)); return sum(out) }
export function combC(T, D, moved = [], spine = 0, what = D.split ? 'bars' : 'comb', one = null) { const { c, q } = D, { rect, box, sum, flat } = T, out = [], w = c.wC / 2
  for (let v = 0; v < q.V; v++) { if (one !== null && one !== v) continue; const d = (moved[v] || 0) * c.sC, x = D.xc(v), b = barC(T, D, v)
    if (what !== 'drive') { const holes = [b.slot, ...D.split ? turn(tee(T, D.yb2, 0, c.hook)) : []], px = 1.2
      out.push(plate(T, move([b.body], x, d), move(holes, x, d), 0, c.hC, c, false).subtract(b.cut.length ? flat(move(b.cut, x, d), c.hC - c.roof + .5, -.5) : T.box(900, 901, 0, 1, 0, 1)).subtract(flat(textPolys(q.vocab[v], px).map(p => p.map(([a, e]) => [x + 3.5 * px - e, 20 + d + a])), 1.2, c.hC - .6))) }
    if (what !== 'bars') { const g = drive(T, c, c.springC, 0, d, spine, D.split), m = p => move(turn(p), x, D.yb2), up = p => p.translate([0, 0, c.hC - c.leafH])
      out.push(flat(m(g.solid), c.hC), up(flat(m(g.spring), c.leafH))); if (D.split) out.push(flat(move(turn(tee(T, D.yb2, 0, 0)).concat([rect(-w + 1.5, w - 1.5, D.yb2 + .2, D.yb2 + 1.2)]), x, d), c.hC)) } }
  if (what !== 'bars') { const a = D.xcEdge(0), b = D.xcEdge(q.V), y = D.sy + spine, m = (a + b) / 2, /* for the fingers */ holes = [-1, 1].map(k => m + k * (b - a) / 4).map(x => rect(x - (b - a) / 8, x + (b - a) / 8, y + 2.8, y + 7.8)); out.push(T.sheet([rect(a, b, y, y + c.spine)], holes, c.hC)) } return sum(out) }

export function board(T, D) { const { c, q } = D, { box, rect, sum } = T, f = c.floor, zb = c.zB - .1, zc = c.zC - .1, lid = c.top + c.gap, a = [box(D.x0, D.cut, D.y0, D.y1, 0, f), box(D.x0, D.x1, -1.9, D.Y + 1.9, 0, f)], P = c.play
  // level A: walls between the inputs, thick at the front and at the back, thinner between; in front a block with a lane for each neck
  const solid = (x0, x1, y0, y1, z) => a.push(box(x0, x1, y0, y1, f - .1, z)), half = i => c.wA / 2 + (i ? c.relief : P)
  const lanes = []; for (let i = 0; i < q.R; i++) { const x = D.xa(i), w = c.wA / 2, j = D.jog[i]; lanes.push(rect(x - w - P, x + w + P, D.a0 - 2, D.neck[0] + c.sA + .4), rect(x + j - 1.2 - P, x + j + 1.2 + P, D.f0 - 1, D.f1 + 1), rect(x - w - P, x + w + P, D.neck[1] - .4, 20), rect(x - w - c.relief, x + w + c.relief, 20, D.Y - 14), rect(x - w - P, x + w + P, D.Y - 14.1, D.a1 + c.sA + .8)) }
  const back = D.a1 + c.sA + .8, xa = D.xaEdge(0) - 2, xb = D.xaEdge(q.R) + 2
  a.push(T.sheet([rect(Math.min(0, xa), Math.max(D.X, xb), D.a0 - 2, D.neck[0] + c.sA + .4), rect(D.x0, D.cut, D.f0, D.f1), rect(Math.min(0, xa), Math.max(D.X, xb), D.f1 - .1, D.Y), rect(0, D.X, D.Y - .1, back)], lanes, zb - f + .1, f - .1))
  solid(D.x0, .1, D.f1 - .1, D.Y, zb); solid(D.X - .1, D.cut, D.f1 - .1, D.Y, zb)                        // ground of B left and right of the grid
  // level B: posts. Walls between the rows left and right are the guides; within the grid they stay out of the way and carry C
  for (let h = 0; h <= q.H; h++) { const y = h * c.py, g = c.rib / 2 + c.relief - P, m = c.rib / 2, end = h === 0 || h === q.H
    for (const [x0, x1] of [[D.x0, D.xaEdge(0) + (c.pA - c.wA) / 2 - c.relief], [D.xaEdge(q.R) - (c.pA - c.wA) / 2 + c.relief, D.cut]]) solid(x0, x1, Math.max(y - g, -2.6), y + g, zc)
    for (let i = 0; i <= q.R; i++) { const x = D.xaEdge(i), r = (c.pA - c.wA) / 2 - c.relief; if (!end && h !== D.seam) solid(x - r, x + r, y - m, y + m, zc) } }
  solid(D.x0, D.b0, 0, D.Y, zc); for (let h = 0; h < q.H; h++) { const m = (h + .5) * c.py; solid(D.b1 + c.sB, D.cut, h * c.py, m - c.tail / 2 - 1, zc); solid(D.b1 + c.sB, D.cut, m + c.tail / 2 + 1, (h + 1) * c.py, zc) } // home wall of B, and the wall its shoulders meet
  // level C: front guides and back guides with the stops
  solid(D.xcEdge(0) - 4, D.xcEdge(q.V) + 4, D.yb0 + (back - D.yb0 > 0 ? back - D.yb0 : 0) + .1, D.yb1 - 1, zc)
  const front = T.sheet([rect(D.xcEdge(0) - 4, D.xcEdge(q.V) + 4, D.f0, D.f1)], lanes, zc - zb + .2, zb - .1); a.push(front)
  for (let v = 0; v <= q.V; v++) { const x = D.xcEdge(v), g = (c.pC - c.wC) / 2 - P, e = v === 0 || v === q.V; for (const [y0, y1] of [[D.f0, D.f1], [back + .1, D.yb1 - 1]]) a.push(T.box(x - g, x + g, y0, y1, zc - .1, lid)) }
  for (let v = 0; v < q.V; v++) { const x = D.xc(v), r = c.post / 2; a.push(T.flat([blunt(x - r, x + r, D.ys - r, D.ys + r, .6)], lid - f + .1, f - .1)) }
  // tables and rails of the drives
  solid(D.cut - .1, D.x1 - 5, 0, D.Y, zb); for (const y of [-1.9, D.Y + .3]) solid(D.b3 + 2, D.x1, y, y + 1.6, c.zB + c.hB); solid(D.x1 - 4.4, D.x1, 0, D.Y, c.zB + c.hB)
  const ca = D.xcEdge(0), cb = D.xcEdge(q.V); solid(ca, cb, D.yb1 - 1.1, D.y1 - 5, zc); for (const x of [ca - 2.6, cb + .4]) solid(x, x + 2.2, D.yb2 + 2, D.y1, c.zC + c.hC); solid(ca, cb, D.y1 - 4.4, D.y1, c.zC + c.hC)
  // straps: a post left and right of the front and back guides, with a slot for a wedge; the slot has a pointed top
  for (const [x, y] of D.posts = [[D.xcEdge(0) - 5.6, (D.f0 + D.f1) / 2], [D.xcEdge(q.V) + 5.6, (D.f0 + D.f1) / 2], [D.xcEdge(0) - 5.6, D.yb1 - 9], [D.xcEdge(q.V) + 5.6, D.yb1 - 9]]) { a.push(box(x - 4, x + 4, y - 4, y + 4, f - .1, lid + 19)); a.push(box(x - 4, x + 4, y - 7, y + 7, f - .1, lid)) }
  // walls that keep a card over its bars
  for (let k = 0; k <= Math.round(q.R / q.e); k++) { const x = D.xaEdge(k * q.e); solid(x - .8 - (k === 0 ? 1 : 0), x + .8 + (k * q.e === q.R ? 1 : 0), D.peg - 13, D.f0 - 2.6, c.zA + c.hA + 10) }
  let s = sum(a); for (const [x, y] of D.posts) s = s.subtract(slot(T, x, y, lid + 8)); return s }
const slot = (T, x, y, z) => T.alongY([[x - 1.8, z - .0], [x + 1.8, z], [x + 1.8, z + 5], [x, z + 6.8], [x - 1.8, z + 5]], y - 9, y + 9)
/** strap over the bars of C; lies on the walls between them */
export const strap = (T, D, back = false) => { const x0 = D.xcEdge(0) - 12, x1 = D.xcEdge(D.q.V) + 12, y = back ? D.yb1 - 9 : (D.f0 + D.f1) / 2, z = D.c.top + D.c.gap; return T.sheet([T.rect(x0, x1, y - 7, y + 7)], D.posts.filter(p => p[1] === y).map(([x]) => T.rect(x - 4.3, x + 4.3, y - 4.3, y + 4.3)), 8, z) }
/** wedge through the post, above the strap: 0.6 thicker at its end */
export const wedge = T => T.C.union([new T.C([[[0, 0], [24, 0], [24, 5.2], [0, 4]]])]).extrude(3)
/** card of a word: a V for every bar, at 0 or at 1. Printed with the V up, used with the V down */
export function card(T, D, bits, word) { const { c, q } = D, { box, M } = T, [w, l] = D.card, deep = c.sA + 2.2, t = deep + 2, y = b => (b ? c.sA / 2 : -c.sA / 2)
  let s = box(0, w, -l / 2, l / 2, 0, t); bits.forEach((b, i) => { const x = (i + .5) * c.pA - 1.1, m = 2.8; s = s.subtract(M.hull([box(x - m, x + m, Math.max(-l / 2 + 1.6, y(b) - deep), Math.min(l / 2 - 1.6, y(b) + deep), -1, 0), box(x - m, x + m, y(b) - .1, y(b) + .1, deep - .01, deep)])) })
  const px = Math.min(1, (w - 6) / textWidth(word, 1)); return s.subtract(T.flat(textPolys(word, px, 3, -3.5 * px), 1, t - .6)) }
export const cardAt = (D, k) => [D.xaEdge(k * D.q.e) + 1.1, D.peg + D.c.sA / 2, D.c.zA + D.c.hA + 9 + 1.6 - .2 - (D.c.sA + 2.2) + .45]

/** bow tie that pulls two tiles together, along u. s: how much larger on each side */
const tie = (l, w, n, s = 0) => [[-l - s, -w - s], [0, -n - s], [l + s, -w - s], [l + s, w + s], [0, n + s], [-l - s, w + s]], KEY = [8, 3.6, 1.6], TAPER = .185, SUNK = 2.2, TALL = 4.2
/** how wrong key and hole may be together before the key bottoms out or stands proud */
export const KEYROOM = SUNK * TAPER
/** the same as a wedge that grows by TAPER per mm of height, in slabs of one layer */
const taper = (T, h, s0) => T.sum(Array.from({ length: Math.round(h / .2) }, (_, i) => T.flat([tie(...KEY, s0 + (i + .5) * .2 * TAPER)], .2 + (i + 1 < Math.round(h / .2) ? .01 : 0), i * .2)))
/** the board in tiles, with its keys: { tiles: [[name, solid]], keys: [[kind, solid at its place]] }. The whole grid stands on two tiles at most, cut between two rows */
export function tiles(T, D, whole = board(T, D)) { const { c, q } = D, { box } = T, big = 1e3, keys = [], holes = [], y = D.seam * c.py
  const zb = c.zB - .1, put = (x, y, along) => { const at = q => (along === 'x' ? q : q.rotate([0, 0, 90])).translate([x, y, 0]); keys.push(['key', at(taper(T, TALL, SUNK * TAPER).translate([0, 0, SUNK]))]); holes.push(at(taper(T, zb + .2, 0)), at(T.flat([tie(...KEY)], 1, -.99))) } // drawn where it sits when both are exact; 0.2 mm of error moves it 1.1 mm up or down, and it still stays below the bars
  if (D.x1 - D.x0 > 254 || D.seam) for (let h = 0; h < q.H; h += Math.max(1, Math.round((q.H - 1) / 3))) if (!D.seam || Math.abs((h + .5) * c.py - y) > 20) put(D.cut, (h + .5) * c.py, 'x')
  if (D.seam) { put(D.x0 + 7, y, 'y'); put(D.cut - 7, y, 'y') }
  if (!keys.length) return { tiles: [['board', whole]], keys }
  const s = whole.subtract(T.sum(holes)), out = [['board right', s.intersect(box(D.cut, big, -big, big, -9, 99))]], left = s.intersect(box(-big, D.cut, -big, big, -9, 99))
  if (D.seam) out.push(['board front', left.intersect(box(-big, big, -big, y, -9, 99))], ['board back', left.intersect(box(-big, big, y, big, -9, 99))]); else out.push(['board', left]); return { tiles: out, keys } }
