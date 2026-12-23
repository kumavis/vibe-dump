// The picker: any set of offered words in, exactly one of them out, chosen by coins. docs/pick.md
//
// Every word has a leaf, a flat plate that hangs on a bail and sinks with it, 10.4 mm at a time, past a stack of sliding gates. Its word bar carries it if the
// word is not offered. Each level of the stack asks one yes-or-no question about the word's number (its code) and has two gates: one lets the words with a 0
// through, the other the words with a 1. A coin disc has opened one of the two. The other is pushed as well, but every leaf of the coin's side that is still
// in play stands in one of its notches and blocks it. So it opens only if the coin's side is empty. One leaf is left after the last level: it alone goes all the way.
//
// x: along the words and the shaft, y: across, z: up. z = 0 is the underside of the lowest gate tray. Two rows of leaves, y = -yb ("A") and +yb ("B").
// Gate 1 of a level is the strip between the rows, gate 0 the frame around them, so both gates meet both rows.
import { rngOf } from '../poet.js'
import { textPolys } from './font.js'

export const PICK = { p: 18.6, s: 10, t: 3, a: 2, H: 10.4, floor: 2, gate: 8, deep: 3.6, drop: 2, out: 12, word: 4, over: 2.2, bar: 5, yb: 23, stem: 6, lug: 16, lugH: 8, fit: .4,
  gap: 1, more: 5, leaf: 2.9, len: 66, head: 80, thick: 14, bump: 12, away: 24, step: 10, roll: 8, nose: 6, rk: 65, rc: 100, rb: 48 }
const RAD = Math.PI / 180, up = V => Math.ceil(Math.log2(V))
/** sectors of the coin discs. No common factors, so together they repeat only after 111,435 / 1,225,785 / 8,580,495 words. Odd, so that the ratchet's two pawls stand opposite each other */
export const SECTORS = { 4: [15, 17, 19, 23], 5: [11, 15, 17, 19, 23], 6: [7, 11, 15, 17, 19, 23] }

export function pickDims(V, o = {}) {
  const k = up(V), L = { ...PICK, ...k > 5 ? { leaf: 3.4, head: 160 } : {}, ...o }, n = Math.ceil((V + 1) / 2), D = { L, V, k, n, X: (n + .5) * L.p, w: L.t + 2 * L.a, sectors: o.sectors || SECTORS[k] }
  // leaf q = 0 .. V-1 are the words, leaf V is the full stop that has no bar. Even places stand in row B, odd ones in row A
  D.leaves = Array.from({ length: V + 1 }, (_, q) => ({ q, row: q % 2 ? -1 : 1, x: q % 2 ? (q + 1) / 2 * L.p : (q / 2 + .5) * L.p, code: q === V ? 0 : (o.codes || [])[q] ?? q }))
  D.base = j => (k - j) * L.H; D.top = j => D.base(j) + L.floor + L.gate // underside of the tray of level j, top of its gates
  D.zW = (k + 1) * L.H; D.zL = D.zW + L.floor + .3 + L.bar + 1.2      // tray of the word bars; underside of the lugs at rest
  D.T = j => D.zL - D.top(j) + L.deep; D.F = D.T(k) + L.drop + L.out   // how far the bail has sunk when level j is asked, and at the end
  D.cover = D.zL + L.lugH + 2; D.zB = D.cover + 4 + 9 + D.F; D.foot = -17 // bail top at rest = underside of the heads
  D.zs = D.base(k) + 7 - L.rk; D.r = j => L.rk + (k - j) * L.H         // shaft, and the ring of the push disc for level j
  D.travel = L.gap + L.s + L.more; D.Rb = Math.max(76, Math.max(...D.sectors) * 28 / 2 / Math.PI)
  D.xD = D.X + 39 + D.Rb; D.xP = -140                               // axle of the coin discs when they are in; face of the push disc
  D.xc = D.xD + D.Rb + L.away + 42; D.bailX = [D.xP - 26, D.xc + 53]   // middle of the coin drum; planes of the two bail cams
  D.gates = [{ j: 0, b: 1 }, ...Array.from({ length: k }, (_, i) => [{ j: i + 1, b: 0 }, { j: i + 1, b: 1 }]).flat()]
  D.bit = (q, j) => D.leaves[q].code >> (k - j) & 1
  // does gate (j, b) carry leaf q while it is shut? If not, the leaf is one of those that can block it. Level 0 asks only: is there any word at all?
  D.carries = (j, b, q) => j === 0 ? q === V : D.bit(q, j) === b
  D.time = program(D); return D }

/** the turn in degrees: [from, to] of every move */
function program(D) { const { L, k } = D, deg = (mm, r) => mm / r / RAD, up = j => deg(D.travel / Math.tan(33 * RAD), D.r(j)), hold = j => deg(6.4, D.r(j)), /* shorter, and the roller could not follow the top of its cam */ down = j => deg(D.travel / Math.tan(60 * RAD), D.r(j)), P = { in: [0, 21], all: 16, push: [], sink: [] }
  const pulse = (j, a) => [a, a + up(j), a + up(j) + hold(j), a + up(j) + hold(j) + down(j)], most = Math.max(...Array.from({ length: k + 1 }, (_, j) => pulse(j, 0)[3])); P.first = Array.from({ length: k + 1 }, (_, j) => { const w = pulse(j, 0)[3]; return pulse(j, 16 + (most - w)) })
  let a = 16 + most; P.out = [a, a + 21]; P.sink.push([a, a + 12, 0, D.T(0)]); a += 12
  for (let j = 0; j <= k; j++) { P.push.push(pulse(j, a)); a = P.push[j][3]; const to = j < k ? D.T(j + 1) : D.F, w = j < k ? 6 : 8; P.sink.push([a, a + w, D.T(j), to]); a += w }
  P.show = a; P.rise = [Math.max(a + 6, 262), 360]; return P }
export const MOVES = D => { const P = D.time, r = v => Math.round(v); return [['the coin discs come in: every gate is shut, except the one each coin wants', ...P.in], ['all gates are pushed; the coins\' gates open', P.all, P.out[0]], ['the coin discs go back and turn by one place', ...P.out], ['the leaves sink; words that are not offered stay on their bars', P.sink[0][0], P.sink[0][1]],
  ...P.push.flatMap((q, j) => [[j ? `question ${j}: the other gate opens if nobody blocks it` : 'the full stop\'s gate opens if no word is offered', q[0], q[3]], [j < D.k ? 'the leaves sink by one level' : 'the one that is left sinks to the end', ...P.sink[j + 1].slice(0, 2)]]), ['one leaf is down: read it', P.show, P.rise[0]], ['the bail lifts all leaves', ...P.rise]].map(([t, a, b]) => [t, r(a), r(b)]) }
const lin = (x, a, b, u, v) => x <= a ? u : x >= b ? v : u + (v - u) * (x - a) / (b - a)
const soft = q => q < .15 ? q * q / .255 : q > .85 ? 1 - (1 - q) ** 2 / .255 : (q - .075) / .85
export const bailAt = (D, a) => { const P = D.time; if (a >= P.rise[0]) return D.F * (1 - soft((a - P.rise[0]) / (360 - P.rise[0]))); let f = 0; for (const s of P.sink) if (a > s[0]) f = lin(a, ...s); return f }
export const pushAt = (D, j, a) => { for (const [p, q, r, s] of [D.time.first[j], D.time.push[j]]) if (a > p && a < s) return a < q ? lin(a, p, q, 0, D.travel) : a < r ? D.travel : lin(a, r, s, D.travel, 0); return 0 }
export const awayAt = (D, a) => { const P = D.time; return a < P.out[0] ? D.L.away * (1 - soft(Math.min(1, a / P.in[1]))) : D.L.away * soft(Math.min(1, (a - P.out[0]) / (P.out[1] - P.out[0]))) }

// ---------------------------------------------------------------- the rule as arithmetic
/** the word whose code differs from the coins as late as possible; nobody offered: V, the full stop */
export function pickOf(D, offered, coins) { let best = D.V, d = Infinity; for (const v of offered) { const q = D.leaves[v].code ^ coins; if (q < d) { d = q; best = v } } return best }
/** which bump every sector of every coin disc has: 1 leaves gate 1 free. As many ones as zeros, or one more */
export function discs(D, seed = 1) { const rng = rngOf(seed * 7919 + 3); return D.sectors.map((n, i) => { const a = Array.from({ length: n }, (_, q) => (q + i) % 2); for (let q = n - 1; q > 0; q--) { const j = Math.floor(rng() * (q + 1));[a[q], a[j]] = [a[j], a[q]] } return a }) }
export const coinsOf = (D, faces, at) => faces.reduce((s, f, i) => s * 2 + f[(at[i] % f.length + f.length) % f.length], 0)
/** codes that make the pick as even as this kind of picker can: swaps while that helps, over the sets the model really offers. sets: Map 'v v v' -> how often */
export function codesFor(V, sets, tries = 1500, seed = 1) { const K = 1 << up(V), rng = rngOf(seed), c = Array.from({ length: K }, (_, i) => i), S = [...sets].map(([s, n]) => [s.split(' ').map(Number), n]).filter(q => q[0].length > 1)
  const cost = () => { let e = 0; for (const [s, n] of S) for (const p of share(s, c, K)) e -= n * Math.log(p * s.length) / s.length; return e } // how much an even draw is surprised by this one
  let best = cost(); for (let i = 0; i < tries; i++) { const a = Math.floor(rng() * V), b = Math.floor(rng() * K); if (a === b) continue;[c[a], c[b]] = [c[b], c[a]]; const e = cost(); if (e < best) best = e; else [c[a], c[b]] = [c[b], c[a]] } return c.slice(0, V) }
/** chance of each word of a set with fair coins: one half for every question at which the set still splits */
export const share = (set, code, K) => set.map(v => { let p = 1, alive = set; for (let b = K >> 1; b; b >>= 1) { const same = alive.filter(u => !((code[u] ^ code[v]) & b)); if (same.length < alive.length) p /= 2; alive = same } return p })

// ---------------------------------------------------------------- the machine as moving parts
/** every number a printed copy can get wrong, in mm (tilt in degrees), drawn evenly from +- size */
export function sloppy(D, rng, { surface = .2, offset = .3, tilt = .5, mu = [.15, .6], layer = .05 } = {}) { const u = m => (rng() * 2 - 1) * m, { L } = D, arm = (L.yb + L.stem) * Math.sin(tilt * RAD) // a gate that turns in its guides moves its outer notches along x
  return { mu: mu[0] + rng() * (mu[1] - mu[0]), leaf: D.leaves.map(() => ({ x: u(offset), tilt: u(Math.tan(tilt * RAD)), wide: [u(surface), u(surface)], lug: [u(surface), u(surface)], lean: u(L.lug * Math.sin(tilt * RAD)), head: u(surface), bar: u(surface) + u(offset) + u(surface), side: u(surface) + u(surface) + u(offset) })),
    bail: [u(surface), u(offset), u(surface), u((L.yb) * Math.sin(tilt * RAD))], gate: D.gates.map(g => ({ home: u(surface) + u(surface) + u(offset), stop: u(surface) + u(surface), turn: u(arm), z: u(offset), zs: u(surface), floor: u(surface), edge: D.leaves.map(() => [u(surface), u(surface), u(surface), u(surface)]) })), push: D.gates.map(() => u(surface) + u(offset) - .8 /* the top of the cam is cut a little by its roller */), layer: Array.from({ length: D.k + 2 }, () => u(layer)) } }

/** Turn it. Leaves fall until something carries them, gates move until something blocks them; both read the same edges the solids are cut from. */
export class PickSim {
  constructor(V, { seed = 1, start, codes, error = null, dims = {} } = {}) { this.D = V.L ? V : pickDims(V, { ...dims, codes }); const { D } = this; this.V = D.V; this.faces = discs(D, seed); this.at = start ? [...start] : D.sectors.map(() => 0); this.e = error; this.angle = 0; this.turns = 0
    this.offered = new Set(); this.bars = new Array(D.V).fill(0); this.fall = D.leaves.map(() => 0); this.gate = D.gates.map(() => 0); this.push = Array.from({ length: D.k + 1 }, () => 0); this.away = D.L.away; this.pinch = {}; this.picked = null
    const P = D.time; this.marks = [...new Set([...P.in, ...P.out, ...P.first.flat(), ...P.push.flat(), ...P.sink.flatMap(q => q.slice(0, 2)), ...P.rise])].sort((a, b) => a - b).filter(a => a > 0)
    this.heavy = leafWeight(D); this.springs = D.gates.map(g => stiff(D)); this.weight = D.gates.map(g => gateWeight(D, g)) }
  get coins() { return coinsOf(this.D, this.faces, this.at) }
  /** the bars of these words are stepped back. Only while the leaves are up */
  offer(words) { this.offered = new Set(words); this.bars = this.bars.map((_, v) => this.offered.has(v) ? this.D.L.word : 0) }
  // edges, seen along x. leaf q at height z of its lug; side: which of its two lugs meets gate b
  lug(q, z) { const { L } = this.D, l = this.D.leaves[q], e = this.e?.leaf[q], x = l.x + (e ? e.x + e.tilt * (z - this.D.zL / 2) : 0); return [x - L.t / 2 + (e ? e.wide[0] : 0), x + L.t / 2 + (e ? e.wide[1] : 0)] }
  low(q, b, fall) { const e = this.e?.leaf[q]; return this.D.zL - fall + (e ? e.lug[b] + (b ? 1 : -1) * e.lean : 0) }
  gz(i) { const { D } = this, g = D.gates[i], e = this.e; let z = D.top(g.j); if (e) { z += e.gate[i].z + e.gate[i].zs; for (let l = 0; l <= D.k - g.j; l++) z += e.layer[l] } return z }
  slots(i, q) { const { L, w } = this.D, c = this.D.leaves[q].x, e = this.e?.gate[i], d = e ? e.edge[q] : [0, 0, 0, 0], o = e ? e.turn * this.D.leaves[q].row : 0; return { shut: [c - w / 2 + d[0] + o, c + w / 2 + d[1] + o], open: [c - L.s - w / 2 + d[2] + o, c - L.s + w / 2 + d[3] + o] } } // in the gate's own frame
  /** how deep leaf q gets if the bail lets it: the first thing that carries it */
  settle(q, want) { const { D } = this, { L } = D, e = this.e; let f = want; if (q < D.V) { const cover = L.over - this.bars[q] + (e ? e.leaf[q].side : 0); if (cover > 0) f = Math.min(f, 1.2 + (e ? e.leaf[q].bar : 0)) }
    for (let i = 0; i < D.gates.length; i++) { const g = D.gates[i], z = this.gz(i); if (this.low(q, g.b, f) >= z) continue; if (this.low(q, g.b, this.fall[q]) < z - L.gate) continue // not that far, or past it
      const s = this.slots(i, q), dx = this.gate[i], fits = ([a, b], [u, v]) => u >= a + dx - 1e-9 && v <= b + dx + 1e-9, x = this.lug(q, z), carry = D.carries(g.j, g.b, q), floor = z - L.deep - L.drop + (e ? e.gate[i].floor : 0), at = z0 => this.low(q, g.b, 0) - z0
      if (carry) { if (!fits([s.open[0], s.shut[1]], x)) f = Math.min(f, Math.max(this.fall[q], at(z))); else if (!fits(s.open, x)) f = Math.min(f, Math.max(this.fall[q], at(floor))) } else if (!fits(s.shut, x) && !fits(s.open, x)) f = Math.min(f, Math.max(this.fall[q], at(z))) }
    return f }
  /** gate i is pushed towards `to`; the leaves that stand in it decide how far it gets */
  slide(i, to) { const { D } = this, { L } = D, g = D.gates[i], z = this.gz(i), from = this.gate[i]; let d = to, who = null; for (let q = 0; q <= D.V; q++) { const low = this.low(q, g.b, this.fall[q]); if (low >= z || low + L.lugH <= z - L.gate) continue
      const s = this.slots(i, q), x = this.lug(q, z), carry = D.carries(g.j, g.b, q), deep = low < z - L.deep - L.drop - .3, mid = (x[0] + x[1]) / 2, hole = carry && !deep ? [s.open[0], s.shut[1]] : Math.abs(mid - from - (s.shut[0] + s.shut[1]) / 2) < L.s / 2 ? s.shut : s.open
      // hole + dx must keep x inside: dx <= x0 - hole0, dx >= x1 - hole1
      if (to > from) { const m = Math.max(from, x[0] - hole[0]); if (m < d) { d = m; who = q } } else d = Math.max(d, Math.min(from, x[1] - hole[1])) } this.gate[i] = d; if (who !== null) this.pinch[who] = i; return d }
  /** a leaf that has stopped a gate stays squeezed a little. Does its weight still take it down? Worst case: one leaf bears it all, on both its sides */
  squeezed(q) { const i = this.pinch[q]; if (i == null) return false; const mu = this.e ? this.e.mu : .3; return this.heavy < 2 * mu * Math.min(mu * this.weight[i], this.springs[i] * (this.D.travel - this.D.L.gap)) }
  until(a) { const { D } = this, { L } = D, e = this.e; this.away = awayAt(D, a)
    const bail = bailAt(D, a), rise = a > D.time.rise[0]; if (a >= D.time.out[1] && !this.stepped) { this.at = this.at.map((x, i) => (x + 1) % D.sectors[i]); this.stepped = true }
    const held = this.held ??= this.coins; if (this.stepped) this.held = held
    for (let i = 0; i < D.gates.length; i++) { const g = D.gates[i], bit = g.j ? held >> (D.k - g.j) & 1 : 0, mine = g.j > 0 && g.b === bit, err = e ? e.gate[i] : { home: 0, stop: 0 }, wall = (mine ? L.bump : 0) + this.away + err.home, stop = L.s + err.stop // a coin disc holds it back; the board stops it
      const p = pushAt(D, g.j, a), rub = this.weight[i] * (e ? e.mu : .3) / this.springs[i], to = p - L.gap + (e ? e.push[i] : 0) - rub
      if (wall < this.gate[i]) this.slide(i, wall); else if (to > this.gate[i]) this.slide(i, Math.max(this.gate[i], Math.min(to, wall, stop))) }
    for (let j = 0; j <= D.k; j++) { const p = pushAt(D, j, a), free = Math.min(...D.gates.flatMap((g, i) => g.j === j ? [this.gate[i]] : [])) + L.gap; this.push[j] = Math.max(p, Math.min(this.push[j], free)) }
    for (let q = 0; q <= D.V; q++) { const b = Math.max(0, bail + (e ? e.bail[0] + e.bail[1] + e.bail[2] + e.bail[3] * D.leaves[q].row + e.leaf[q].head : 0)); if (b < this.fall[q]) this.fall[q] = b; else if (!rise && !(b > this.fall[q] + .01 && this.squeezed(q))) this.fall[q] = Math.max(this.fall[q], this.settle(q, b)) }
    this.angle = a; if (Math.abs(a - D.time.rise[0]) < 1e-6) { this.down = D.leaves.flatMap((_, q) => this.fall[q] > D.F - L.out / 2 ? [q] : []); this.picked = this.down.length === 1 ? this.down[0] : null; this.second = [...this.fall].sort((x, y) => y - x)[1] } }
  /** turn on to `deg`, counted from the first turn */
  turn(deg) { for (;;) { const rest = deg - this.turns * 360, to = Math.min(rest, 360); for (const m of this.marks) if (m > this.angle + 1e-9 && m <= to) this.until(m); if (to > this.angle) this.until(to); if (rest < 360) break; this.angle = 0; this.turns++; this.pinch = {}; this.stepped = false; this.held = null; if (rest === 360) break } return this }
  /** one word: offered set in, the leaf that is down out (V: the full stop) */
  word(offered) { this.offer(offered); const c = this.coins; this.turn((this.turns + 1) * 360); return { word: this.picked, down: this.down, coins: c } } }
/** N per mm of one printed push spring: three beams folded behind each other, PLA 2800 MPa. Strain when a gate is blocked: travel * leaf / (2 len^2) */
export const stiff = D => 2800 * 7 * D.L.leaf ** 3 / 12 / D.L.len ** 3
/** N: a gate printed with 15 % infill weighs about 0.55 of a solid one */
/** N: a leaf. Its head is a weight, printed solid: a blocked gate leaves the leaf squeezed by as much as the gate's own friction can hold, and the leaf has to sink in spite of that */
export const leafWeight = D => (32 * D.L.head * D.L.thick + 12 * (D.zB - D.foot) * D.L.t + 20 * 8 * D.L.t) * 1.2e-6 * 9.81
export const gateWeight = (D, g) => (g.b ? 32 * (D.X + 10) * .72 : 42 * (D.X + 45) * .74 + 1000) * D.L.gate * 1.24e-6 * .55 * 9.81

// ---------------------------------------------------------------- shapes
const at4 = D => [-26, D.X + 19].flatMap(x => [[x, 54.2], [x, -54.2]]), at4p = [-120, -36].flatMap(x => [[x, 85], [x, -85]])
const pegs = (T, at, z) => T.sum(at.map(([x, y]) => T.M.cylinder(2.3, 2, 1.7, 24).translate([x, y, z - .1]))), sockets = (T, at) => T.sum(at.map(([x, y]) => T.M.cylinder(3.7, 2.35, 2.35, 24).translate([x, y, -1])))
/** a gate, lying at z = 0. Printed as it lies */
export function gatePart(T, D, i) { const { L, X, w } = D, { rect, box, sum } = T, { j, b } = D.gates[i], cut = [], dip = [], side = l => b ? l.row * (L.yb - L.stem - 1) : l.row * (L.yb + L.stem + 1), far = l => b ? l.row * (L.yb - L.lug - 2) : l.row * (L.yb + L.lug + 2), z0 = L.gate - L.deep - L.drop
  for (const l of D.leaves) { const y = [side(l) + (b ? l.row : -l.row) * .5, far(l)].sort((p, q) => p - q), hole = c => rect(c - w / 2, c + w / 2, ...y); cut.push(hole(l.x - L.s)); D.carries(j, b, l.q) ? dip.push(rect(l.x - L.s - w / 2, l.x + w / 2, ...y)) : cut.push(hole(l.x)) }
  const out = b ? [rect(-8, X + 2, -16, 16), rect(-46, -7, -14, -4), rect(X + 1, X + 39, -11, -3)] : [rect(-31, X + 23, 30, 51), rect(-31, X + 2, -51, -30), rect(-31, -19, -51, 51), rect(X + 13, X + 24, 3, 40), rect(X + 13, X + 39, 3, 11)]
  let q = T.sheet(out, cut, L.gate).subtract(sum(dip.map(r => box(r[0][0], r[1][0], r[0][1], r[2][1], z0, L.gate + 1)))); if (b) q = q.subtract(box(-47, -8.01, -20, 20, 3, 20)); else q = q.subtract(box(-32, -18, -15.5, -2.5, -1, 3.8)); return q }
/** a tray: a still floor under each pair of gates, with windows for the leaves, and the walls that guide and stop the gates */
export function tray(T, D) { const { L, X } = D, { rect, box, sum } = T, h = L.H, win = D.leaves.map(l => rect(l.x - L.t / 2 - 1, l.x + L.t / 2 + 1, l.row * L.yb - L.lug - 1, l.row * L.yb + L.lug + 1)), a = [T.sheet([rect(-31, X + 24, -57, 57)], win, L.floor)]
  for (const y of [51.4, -57]) a.push(box(-31, X + 24, y, y + 5.6, 0, h)); for (const y of [16.4, -29.6]) a.push(box(-9, 1, y, y + 13.2, 0, h - .4), box(X - 4, X + 2, y, y + 13.2, 0, h - .4)); a.push(box(X + 12, X + 17, -16, -12.2, 0, h - .4)); return sum(a).add(pegs(T, at4(D), h)).subtract(sockets(T, at4(D))) } // the blocks at the left stop gate 0 when it is open, the small one at the right stops gate 1
/** floor under the lowest tray: guides the feet of the leaves */
export function feet(T, D) { const { L, X } = D, { rect, box } = T, f = L.fit, a = [T.sheet([rect(-31, X + 24, -57, 57)], D.leaves.map(l => rect(l.x - L.t / 2 - f, l.x + L.t / 2 + f, l.row * L.yb - L.stem - .5, l.row * L.yb + L.stem + .5)), 4)]; for (const y of [51, -57]) a.push(box(-31, X + 24, y, y + 6, 0, 14)); for (const y of [-51.5, 45]) for (const x of [-31, X + 17]) a.push(box(x, x + 6, y, y + 6.5, 0, 14)); return T.sum(a).add(pegs(T, at4(D), 14)) } // z -14 .. 0
/** the tray of the word bars */
export function wordTray(T, D) { const { L, X } = D, { rect, box, sum } = T, h = D.cover - D.zW, win = D.leaves.map(l => rect(l.x - L.t / 2 - 1, l.x + L.t / 2 + 1, l.row * L.yb - L.lug - 1, l.row * L.yb + L.lug + 1)), a = [T.sheet([rect(-31, X + 24, -57, 57)], win, L.floor), box(-31, X + 24, -57, -51.4, 0, h)], hw = L.bar / 2 + .4
  const cuts = (xs, y0, y1) => { let from = -31; for (const x of [...xs.sort((p, q) => p - q), null]) { a.push(box(from, x === null ? X + 24 : x - hw, y0, y1, 0, h)); from = x + hw } }, bars = D.leaves.slice(0, D.V); cuts(bars.map(l => l.x), 43.4, 57); cuts(bars.filter(l => l.row < 0).map(l => l.x), -3, 4); return sum(a).add(pegs(T, at4(D), h)).subtract(sockets(T, at4(D))) }
export function wordBar(T, D, q) { const { L } = D, l = D.leaves[q], tip = l.row > 0 ? L.yb + L.lug - L.over : -L.yb + L.lug - L.over; return T.box(l.x - L.bar / 2, l.x + L.bar / 2, tip, 82, 0, L.bar) }
/** the two combs that close the top and guide the stems. They slide in from the sides, after the leaves */
export function cover(T, D, row) { const { L, X } = D, { rect } = T, f = L.fit, y = (a, b) => [row * a, row * b].sort((p, q) => p - q); return T.sheet([rect(-31, X + 24, ...y(.2, 57))], D.leaves.filter(l => l.row === row).map(l => rect(l.x - L.t / 2 - f, l.x + L.t / 2 + f, ...y(0, L.yb + L.stem + .5))), 4).subtract(sockets(T, at4(D))) }
/** a leaf stands in the y-z plane; drawn at x = 0, y = 0, printed lying */
export function leafPart(T, D, text = '') { const { L } = D, r = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]], b = [r(-L.stem, L.stem, D.foot, D.zB + 12), r(-L.lug, L.lug, D.zL, D.zL + L.lugH), r(-L.lug, L.lug, D.zB, D.zB + L.head)], px = Math.min(1, 28 / Math.max(1, text.length * 6))
  let q = T.flat(b, L.t).add(T.flat([b[2]], L.thick)); if (text) q = q.subtract(T.flat(textPolys(text, px, -text.length * 3 * px, D.zB + 12 - 3.5 * px), 1, L.thick - .5)); return q.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, -L.t / 2, 0, 0, 1]) }
/** bail: four beams under the heads, a post to a cam at either end. The right end piece is put on last */
export function bail(T, D) { const { L } = D, { rect, box, sum } = T, [xl, xr] = D.bailX, beams = [1, -1].flatMap(r => [[L.stem + 1, L.stem + 11], [-L.stem - 11, -L.stem - 1]].map(([a, b]) => [r * L.yb + a, r * L.yb + b])), rest = D.zs + L.rb + D.F, a = [T.sheet([...beams.map(([y0, y1]) => rect(xl - 6, xr + 6, y0, y1)), rect(xl - 6, xl + 10, -40, 40), rect(xr - 10, xr + 6, -40, 40)], [], 8, D.zB - 8)]
  for (const [x, s] of [[xl, 1], [xr, -1]]) { const b = (u, v, ...q) => box(...[x - s * u, x - s * v].sort((p, q) => p - q), ...q); a.push(b(6, 14, -15, 15, rest - 60, D.zB).subtract(b(0, 20, -10.5, 10.5, rest - 61, D.zs + 12 + D.F)), s > 0 ? T.cylX(x - 7, 0, rest, 4, 11.5) : T.cylX(x - 4.5, 0, rest, 4, 11.5)) } // forked below, so that it can pass the shaft
  return sum(a) }
const roller = (T, r, h, bore) => T.sheet([T.circle(0, 0, r, 40)], [T.circle(0, 0, bore, 24)], h)
/** a pusher: a roller on the push disc, and one folded spring for each gate. d0, d1: how far the springs are pressed in */
export function pusher(T, D, j, d = [0, 0]) { const { L } = D, { rect, box, sum } = T, t = L.leaf / 2, a = [], y0 = 9, y1 = y0 + L.len, X1 = -55, X2 = X1 - 14, X3 = X2 - 8, N = 10
  for (const b of j ? [0, 1] : [1]) { const s = b ? -1 : 1, c = d[b], P = [], pt = (x, q, w) => P.push([x - w * c, s * (y0 + (y1 - y0) * q)])
    for (let i = 0; i <= N; i++) { const q = 1 - i / N, u = i / N; pt(X3, q, u * u / 2 - u ** 3 / 6) } const mid = P.length; for (let i = 0; i <= N; i++) { const u = i / N; pt(X2, u, 1 / 3 - u / 2 - u ** 3 / 6) } const e = P.length; for (let i = 0; i <= N; i++) { const u = i / N; pt(X1, 1 - u, -1 / 3 + u + u * u / 2 - u ** 3 / 6) }
    const seg = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * t, (q[0] - p[0]) / l * t]; return [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]] }
    for (let i = 0; i + 1 < P.length; i++) a.push(seg(P[i], P[i + 1]), T.circle(...P[i], t, 12)); a.push(T.circle(...P.at(-1), t, 12)); a.push(rect(-96, X3 + t, ...[s * (y1 - 2), s * (y1 + 4)].sort((p, q) => p - q)))
    const face = b ? -46 - L.gap : -31 - L.gap, h = P.at(-1)[0]; a.push(rect(h - t, face - c, ...[s * (y0 - 4), s * (y0 + 4)].sort((p, q) => p - q))) }
  a.push(rect(-96, -86, j ? -y1 - 4 : -y1 - 4, j ? y1 + 4 : 15), rect(-122, -92, -13, 13)); const q = T.sheet(a, [], 7); return q.add(T.sheet([rect(-134, -121, -5.5, 5.5)], [], 2.6)).add(T.sheet([T.circle(-134, 0, 3, 24)], [], 6.7)).subtract(T.box(-160, -124.5, -30, 30, 2.6, 8).subtract(T.sheet([T.circle(-134, 0, 3, 24)], [], 6.7))) }
export function pushTray(T, D) { const { box, sum } = T, h = D.L.H, a = [box(-124, -31.5, -88, 88, 0, 2)]; for (const y of [82, -88]) a.push(box(-124, -31.5, y, y + 6, 0, h)); for (const y of [13.5, -23.5]) a.push(box(-124, -112, y, y + 10, 0, h - .4)); return sum(a).add(pegs(T, at4p, h)).subtract(sockets(T, at4p)) } // pushers run between the two blocks and on the floor
/** what a cam has to look like so that a roller of radius R whose middle runs along c(u) just touches it */
const under = (c, R, u, span, n = 24) => { let m = Infinity; for (let i = -n; i <= n; i++) { const v = u + span * i / n * .999; m = Math.min(m, c(v) - Math.sqrt(Math.max(0, R * R - (u - v) ** 2)) + R) } return m }
const ring = (T, r0, r1, height, N = 720) => { const a = []; for (let i = 0; i < N; i++) { const t0 = 360 * i / N, t1 = 360 * (i + 1) / N, h = Math.min(height(t0), height(t1), height((t0 + t1) / 2)); if (h < .05) continue; const p = (r, t) => [r * Math.cos(t * RAD), r * Math.sin(t * RAD)]; a.push(T.flat([[p(r0, t0), p(r1, t0), p(r1, t1 + .02), p(r0, t1 + .02)]], h + 1, -1)) } return a }
const mod = a => (a % 360 + 360) % 360, hex = r => Array.from({ length: 6 }, (_, i) => [r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3)]), bore = (T, c = .2) => hex(9 + c) // the shaft lies on a flat side when it is printed
// discs are drawn lying on their back: local x, y, z become world y, z, x. The follower stands above the shaft (world +z, local +y, 90 degrees). At crank angle a the disc has turned by -a, so the spot under the follower is the one at local 90 + a
const face = q => q.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1])
export function pushDisc(T, D) { const { L, k } = D, a = [T.sheet([T.circle(0, 0, D.r(0) + 6, 120)], [bore(T)], 8, -8.8)]; for (let j = 0; j <= k; j++) { const r = D.r(j); a.push(...ring(T, r - 2.4, r + 2.4, t => { const c = v => pushAt(D, j, mod(v / r / RAD)); return under(c, L.nose, mod(t - 90) * RAD * r, L.nose) })) } return face(T.sum(a)) }
/** the drum that moves the coin discs: two rings that face each other, the roller runs between them. side -1: left ring, pushes away; +1: right ring, pushes in */
export function coinRing(T, D, side) { const { L } = D, r = L.rc, mid = v => awayAt(D, mod(v / r / RAD)), h = t => { const u = mod(t - 90) * RAD * r; return side < 0 ? under(v => mid(v), L.roll, u, L.roll) + 6 : under(v => L.away - mid(v), L.roll, u, L.roll) + 6 }, q = face(T.sum([T.sheet([T.circle(0, 0, r + 4, 120)], [bore(T)], 6, -6), ...ring(T, r - 4, r + 4, h)])); return side < 0 ? q : q.mirror([1, 0, 0]) }
export function bailCam(T, D) { const { L } = D, R = a => L.rb + D.F - bailAt(D, mod(a)), P = []; for (let i = 0; i < 360; i += .5) { let m = Infinity; for (let d = -20; d <= 20; d += .1) { const r = R(i + d), s = r * Math.sin(d * RAD); if (Math.abs(s) < L.roll) m = Math.min(m, r * Math.cos(d * RAD) - Math.sqrt(L.roll ** 2 - s * s)) } m -= .15; P.push([m * Math.cos((i + 90) * RAD), m * Math.sin((i + 90) * RAD)]) } return face(T.sheet([P], [bore(T)], 8, -4)) }
/** a coin disc: exactly one bump in each sector, left or right half; on top a ratchet wheel and the hub that carries the next disc */
export function coinDisc(T, D, i, pattern) { const { L } = D, n = pattern.length, R = D.Rb - L.bump, rs = n * L.step / 2 / Math.PI, a = [T.circle(0, 0, R, 90)], half = Math.asin(7 / D.Rb) / RAD, wide = 6 / D.Rb / RAD
  for (let q = 0; q < n; q++) { const mid = 180 - q * 360 / n + (pattern[q] ? -half : half), p = (r, t) => [r * Math.cos(t * RAD), r * Math.sin(t * RAD)]; /* a 1 leaves gate 1 (y < 0) free, so its bump stands at y > 0 */ a.push([p(R - 2, mid + wide), p(R - 2, mid - wide), p(D.Rb, mid - wide), p(D.Rb + .1, mid), p(D.Rb, mid + wide)]) }
  return T.sum([T.sheet(a, [T.circle(0, 0, 7.4, 32)], 4.4), T.sheet([star(D, i)], [T.circle(0, 0, 7.4, 32)], 3.2, 4.3), T.sheet([T.circle(0, 0, Math.min(rs - 3.4, 13), 40)], [T.circle(0, 0, 7.4, 32)], 3, 7.4)]) }
/** ratchet wheel: steep faces look against the turn it is pushed into */
export function star(D, i) { const n = D.sectors[i], r = n * D.L.step / 2 / Math.PI, P = []; for (let q = 0; q < n; q++) { const t = -90 + q * 360 / n; P.push([(r - 1.5) * Math.cos(t * RAD), (r - 1.5) * Math.sin(t * RAD)], [(r + 1.5) * Math.cos((t + .001) * RAD), (r + 1.5) * Math.sin((t + .001) * RAD)]) } return P }

// ---------------------------------------------------------------- coin carriage, ratchet, frame. Drawn with the coin discs in; the carriage moves by sim.away along x
const discZ = (D, j) => D.base(j) + 2.5, starR = (D, i) => D.sectors[i] * D.L.step / 2 / Math.PI
/** where disc i has turned to, in degrees: held by one pawl on the carriage, pulled round by one on the frame while the carriage goes the last 10 mm out */
export function discTurn(D, i, sim) { const n = D.sectors[i], rs = starR(D, i), h = Math.PI / n, base = sim.at[i] - (sim.stepped ? 1 : 0), out = sim.angle > D.time.out[0], c = Math.max(-Math.sin(h), Math.min(Math.sin(h), (sim.away - (D.L.away - rs * Math.sin(h))) / rs)); return (base + (out ? (Math.asin(c) + h) / 2 / h : 0)) * 360 / n }
/** how far a pawl is lifted by the teeth under its tip. dx: tip seen from the axle, measured along the arm */
export function lift(D, i, turn, dx) { const S = star(D, i), c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), P = S.map(([x, y]) => [x * c - y * s, x * s + y * c]), y0 = starR(D, i) - 1.4; let m = 0; for (let q = 0; q < P.length; q++) { const [a, b] = [P[q], P[(q + 1) % P.length]]; for (let u = 0; u <= 1; u += .05) { const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (x > dx + .02 && x < dx + 4) m = Math.max(m, y - y0 + .05) } } return m }
/** a pawl: tip at (0, 0) pointing along -x, a thin arm, and a foot at y = far. Printed flat */
export function pawl(T, D, i, up = 0) { const { rect } = T, far = D.Rb + 5 - starR(D, i) + 1.4, N = 10, y = x => up * (1 - Math.min(1, x / 44)) ** 1.5 + 3.4, a = [rect(0, 4, up, up + 5.4)]; for (let q = 0; q < N; q++) { const x0 = q * 44 / N, x1 = (q + 1) * 44 / N; a.push([[x0, y(x0)], [x1, y(x1)], [x1, y(x1) + 2], [x0, y(x0) + 2]]) } return T.sheet([...a, rect(43, 53, 3.4, far + 10)], [T.circle(48, far + 5, 2.7)], 3) }
const pawlAt = (D, i) => [D.xD + D.L.away + starR(D, i) * Math.sin(Math.PI / D.sectors[i]), starR(D, i) - 1.4, discZ(D, i + 1) + 4.9]
export function shutBump(T, D) { return T.sheet([T.circle(0, 0, 13, 32), T.rect(-D.Rb, 0, -12.5, -1.5)], [T.rect(-4.8, 4.8, -4.8, 4.8)], 7) } // level 0 has no coin: its gate is always held shut
const armAt = D => [D.xD + D.Rb + 9, D.zs + D.L.rc + 12], postAt = D => [D.xD - 62, D.xD - 34] // top of the carriage's two posts; foot of the shelves for the holding pawls
export function carriage(T, D) { const { box, sum, M } = T, { Rb, xD: x } = D, [xa, top] = armAt(D), cyl = (r, z0, z1, X = x, Y = 0) => M.cylinder(z1 - z0, r, r, 32).translate([X, Y, z0]), a = [box(x - 62, x + Rb + 14, -44, 44, -3.7, 2.3), box(...postAt(D), -Rb - 23.5, -40, -3.7, 2), cyl(9, 2.2, 2.5), cyl(7, 2, discZ(D, 0)), box(x - 4.6, x + 4.6, -4.6, 4.6, 2, discZ(D, 0) + 7), ...[-54, -42].map(u => cyl(2.3, 1, 7, x + u, -Rb - 10))]
  for (const y of [39, -39]) a.push(box(xa - 5, xa + 5, y - 5, y + 5, 2, top), cyl(2.5, top - 1, top + 6, xa, y)); return sum(a) }
/** the arm with the pin of the roller that runs in the coin drum. Printed upside down */
export function coinArm(T, D) { const { box, sum, M } = T, [xa, top] = armAt(D); return sum([box(xa - 5, xa + 5, -44, 44, top, top + 8), box(xa - 5, D.xc + 9, -9, 9, top, top + 8), M.cylinder(16.5, 4, 4, 32).translate([D.xc, 0, top - 15.5])]).subtract(sum([39, -39].map(y => M.cylinder(12, 2.8, 2.8, 24).translate([xa, y, top - 1])))) }
/** shelves on a wall, one with a peg for the foot of every pawl. Local: axle of the coin discs at 0, z = 0 on the table */
const pawlStack = (T, D, drive) => { const y = D.Rb + 5, top = discZ(D, 1) + 7, at = i => 48 + (drive ? pawlAt(D, i)[0] - D.xD - D.L.away : 0), all = D.sectors.map((_, i) => at(i)), x = [Math.min(...all) - 7, Math.max(...all) + 7]; return T.sum([T.box(...x, y + 10.4, y + 18, 0, top), ...D.sectors.flatMap((_, i) => { const [, , z] = pawlAt(D, i), u = at(i), w = z - 2.1; return [T.box(...x, y - 1, y + 11, i === D.k - 1 ? 0 : w - 2.6, w), T.M.cylinder(3, 2.3, 2.3, 24).translate([u, y + 5, w - .1])] })]) }
/** the shelves of the holding pawls, on two pegs of the carriage. Printed on its back */
export const holdPost = (T, D) => pawlStack(T, D, false).subtract(T.sum([-54, -42].map(u => T.M.cylinder(6.4, 2.6, 2.6, 24).translate([-u, D.Rb + 10, -1])))).rotate([0, 0, 180]).translate([D.xD, 0, 2])
/** the shelves of the pawls that pull the discs round; they stand still on the table */
export const pawlPost = (T, D) => pawlStack(T, D, true).translate([D.xD + D.L.away, 0, 2]).add(T.box(D.xD + D.L.away + 40, D.xD + D.L.away + 60, D.Rb + 15.4, D.Rb + 23, -4, 3))
export function table(T, D) { const { box, sum } = T, x0 = D.X + 24.5, x1 = D.xc - 25, y = D.Rb + 24; return sum([box(x0, x1, -y - 4, y, -10, -4), box(x0, x1, -D.Rb - 28, -D.Rb - 24, -4.1, 2), box(x0, x1, 44.5, 49, -4.1, 2)]) }
export const shelf = (T, D) => T.box(-124, -31.5, -88, 88, -6, 0).add(pegs(T, at4p, 0))
const ground = D => D.zs - D.L.rb - D.F + D.L.roll - 4
/** a wall with a hole for the shaft */
export const wall = (T, D, x, top, half = 57) => T.box(x, x + 10, -half, half, ground(D), top).subtract(T.cylX(x - 1, 0, D.zs, 9.5, 12)).subtract(T.box(x - 1, x + 11, -40, 40, ground(D) - 1, D.zs - 22))
/** end wall: the channel in which a post of the bail runs */
export function endWall(T, D, s) { const { box, sum } = T, x = s < 0 ? D.bailX[0] : D.bailX[1], f = D.L.fit, b = (u, v, ...q) => box(...[x + s * u, x + s * v].sort((p, q) => p - q), ...q), rest = D.zs + D.L.rb + D.F, top = D.cover + 3; return sum([b(14 + f, 25, -57, 57, ground(D), top), b(5.5, 15, 15 + f, 25, rest - 60, top), b(5.5, 15, -25, -15 - f, rest - 60, top)]).subtract(b(13, 26, -40, 40, ground(D) - 1, D.zs - 22)).subtract(T.cylX(x - 40, 0, D.zs, 9.5, 80)) }
const joints = D => [-75, D.X / 2, D.X + 60, D.X + 240], ends = D => [D.bailX[0] - 50, ...joints(D), D.bailX[1] + 30], alongX = (q, x) => q.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, x, 0, 0, 1])
export const shaft = (T, D) => ends(D).slice(1).map((x, i) => alongX(T.sheet([hex(9)], [], x - ends(D)[i] - .3), ends(D)[i] + .15))
export const sleeve = T => T.sheet([hex(13)], [bore(T)], 40)
export const handle = (T, D) => T.sum([T.sheet([T.circle(0, 0, 16, 40), T.rect(0, 100, -9, 9), T.circle(100, 0, 11, 32)], [bore(T)], 10), T.M.cylinder(34, 8, 8, 32).translate([100, 0, -33])])
export const rail = (T, D, y) => T.box(D.bailX[0] - 26, D.bailX[1] + 26, y, y + 8, ground(D) - 6, ground(D))

const mv = (x = 0, y = 0, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
/** All parts. solid: as designed, in its own frame. place(sim): where it stands now, one matrix for each copy. shape(sim): only for the parts that bend while they work */
export function buildPick(T, V, o = {}) { const D = pickDims(V, o), { k } = D, sim = o.sim || new PickSim(D, o), names = o.names || D.leaves.map((_, q) => q === V ? '.' : String(q)), P = [], add = (id, group, solid, place, more = {}) => P.push({ id, group, solid, place: typeof place === 'function' ? place : () => place, qty: 1, ...more }), still = [mv()]
  const spin = (x, a) => { const t = -a * RAD, c = Math.cos(t), n = Math.sin(t); return [1, 0, 0, 0, 0, c, n, 0, 0, -n, c, 0, x, 0, D.zs, 1] }, turnZ = (x, y, z, deg) => { const c = Math.cos(deg * RAD), n = Math.sin(deg * RAD); return [c, n, 0, 0, -n, c, 0, 0, 0, 0, 1, 0, x, y, z, 1] }
  add('feet', 'frame', feet(T, D), [mv(0, 0, -14)]); add('tray', 'frame', tray(T, D), Array.from({ length: k + 1 }, (_, l) => mv(0, 0, l * D.L.H)), { qty: k + 1 }); add('word tray', 'frame', wordTray(T, D), [mv(0, 0, D.zW)]); for (const r of [1, -1]) add(`cover ${r > 0 ? 'back' : 'front'}`, 'frame', cover(T, D, r), [mv(0, 0, D.cover)])
  D.gates.forEach((g, i) => add(`gate ${g.j}${g.b ? 'b' : 'a'}`, 'gates', gatePart(T, D, i), s => [mv(s.gate[i], 0, D.base(g.j) + D.L.floor)], { gate: i }))
  add('leaf', 'leaves', leafPart(T, D), s => D.leaves.map(l => mv(l.x, l.row * D.L.yb, -s.fall[l.q])), { qty: V + 1, lay: '-x', faces: names })
  for (let q = 0; q < V; q++) add(`word bar ${q}`, 'input', wordBar(T, D, q), s => [mv(0, s.bars[q], D.zW + D.L.floor + .3)], { input: true })
  add('bail', 'drive', bail(T, D), s => [mv(0, 0, -bailAt(D, s.angle))], { lay: '-z' }); add('bail roller', 'drive', face(roller(T, D.L.roll, 8, 4.4)), s => D.bailX.map(x => mv(x - 4, 0, D.zs + D.L.rb + D.F - bailAt(D, s.angle))), { qty: 2, lay: '-x' })
  add('push shelf', 'frame', shelf(T, D), still); add('push tray', 'frame', pushTray(T, D), Array.from({ length: k + 1 }, (_, l) => mv(0, 0, l * D.L.H)), { qty: k + 1 })
  for (let j = 0; j <= k; j++) { const g = b => D.gates.findIndex(q => q.j === j && q.b === b), at = s => [mv(s.push[j], 0, D.base(j) + D.L.floor + .3)], bend = s => [0, 1].map(b => g(b) < 0 ? 0 : Math.max(0, s.push[j] - D.L.gap - s.gate[g(b)])); add(`pusher ${j}`, 'drive', pusher(T, D, j), at, { shape: s => pusher(T, D, j, bend(s)) }) }
  add('push roller', 'drive', roller(T, D.L.nose, 4, 3.35), s => Array.from({ length: k + 1 }, (_, j) => mv(s.push[j] - 134, 0, D.base(j) + D.L.floor + .3 + 2.75)), { qty: k + 1 })
  sim.faces.forEach((f, i) => { const z = discZ(D, i + 1); add(`coin disc ${i + 1}`, 'chance', coinDisc(T, D, i, f), s => [turnZ(D.xD + s.away, 0, z, discTurn(D, i, s))]); const [px, py, pz] = pawlAt(D, i)
    const now = (s, drive) => lift(D, i, discTurn(D, i, s) + (drive ? 0 : 180), drive ? px - D.xD - s.away : 0); add(`pawl ${i + 1}`, 'chance', pawl(T, D, i), () => [mv(px, py, pz)], { shape: s => pawl(T, D, i, now(s, true)) }); add(`holding pawl ${i + 1}`, 'chance', pawl(T, D, i), s => [turnZ(D.xD + s.away, -py, pz, 180)], { shape: s => pawl(T, D, i, now(s, false)) }) })
  const go = z => s => [mv(s.away, 0, z || 0)]; add('shut bump', 'chance', shutBump(T, D), s => [mv(D.xD + s.away, 0, discZ(D, 0))]); add('carriage', 'chance', carriage(T, D), go()); add('holding post', 'chance', holdPost(T, D), go(), { lay: '-y' }); add('coin arm', 'chance', coinArm(T, D), go(), { lay: '-z' }); add('coin roller', 'chance', roller(T, D.L.roll, 7, 4.4), s => [mv(D.xc + s.away, 0, D.zs + D.L.rc - 3.5)]); add('pawl post', 'frame', pawlPost(T, D), still, { lay: 'y' }); add('table', 'frame', table(T, D), still)
  shaft(T, D).forEach((q, i) => add(`shaft ${i + 1}`, 'drive', q, s => [spin(0, s.angle)])); add('sleeve', 'drive', face(sleeve(T)), s => joints(D).map(x => spin(x - 20, s.angle)), { qty: 4, lay: '-x' }); add('push disc', 'drive', pushDisc(T, D), s => [spin(D.xP, s.angle)], { lay: '-x' }); add('coin ring left', 'drive', coinRing(T, D, -1), s => [spin(D.xc - 14, s.angle)], { lay: '-x' }); add('coin ring right', 'drive', coinRing(T, D, 1), s => [spin(D.xc + D.L.away + 14, s.angle)], { lay: 'x' }); add('bail cam', 'drive', bailCam(T, D), s => D.bailX.map(x => spin(x, s.angle)), { qty: 2, lay: '-x' }); add('crank', 'drive', face(handle(T, D)), s => [spin(D.bailX[0] - 48, s.angle)], { lay: 'x' })
  const W = [[-122, -6.05, 80], [-44, -6.05, 80], [-28, -14.05, 57], [D.X + 8, -14.05, 57], [D.X + 26, -10.05, 57], [D.xc - 38, -10.05, 57]]; W.forEach(([x, top, h], i) => add(`wall ${i + 1}`, 'frame', wall(T, D, x, top, h), still, { lay: 'x' })); for (const s of [-1, 1]) add(`end wall ${s < 0 ? 'left' : 'right'}`, 'frame', endWall(T, D, s), still, { lay: s < 0 ? '-x' : 'x' }); for (const y of [44, -52]) add(`rail ${y > 0 ? 'back' : 'front'}`, 'frame', rail(T, D, y), still)
  return { D, sim, parts: P } }
/** where a part stands: one solid per copy, in the frame of the machine. place(part, sim) */
export const place = (part, sim) => { const q = part.shape ? part.shape(sim) : part.solid; return part.place(sim).map(m => q.transform(m)) }

/** what lies on the printer's plates: every part turned onto its flat side, and cut if it is longer than the bed, with a T in the plane of the bed at every y in `keys` (seen from the middle). Joints are drawn, not tested */
export function pieces(T, D, part, laid, bed = 250) { let q = laid(part.solid, part.lay), b = q.boundingBox(), size = () => b.max.map((v, i) => v - b.min[i]); if (size()[1] > size()[0]) { q = q.rotate([0, 0, 90]); b = q.boundingBox() } const [long, wide] = size(); if (long <= bed || (long + wide) / Math.SQRT2 <= bed) return [q]
  const n = Math.max(Math.ceil(long / (bed - 12)), wide > bed ? Math.ceil(long / 90) : 1), id = part.id, key = id === 'bail' ? [12, 34, -12, -34] : /gate .a/.test(id) ? [46, -46] : id === 'table' ? [60, 0, -60] : id.startsWith('end wall') ? [48, -48] : [0], my = (b.min[1] + b.max[1]) / 2, big = 999, out = []; let rest = q
  for (let i = 1; i < n; i++) { const x = b.min[0] + long * i / n, shape = c => T.flat([T.rect(-big, x + c, -big, big), ...key.flatMap(y => [T.rect(x - 1, x + 5, my + y - 1.6 - c, my + y + 1.6 + c), T.rect(x + 3 - c, x + 6 + c, my + y - 3 - c, my + y + 3 + c)])], 2 * big, -big); out.push(rest.intersect(shape(0))); rest = rest.subtract(shape(.15)) } return [...out, rest].flatMap(q => q.decompose()) }
