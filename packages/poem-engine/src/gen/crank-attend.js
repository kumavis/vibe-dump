// A crank for the attention head, small: one turn writes one line, "in the reeds" + "a frog", and looks back for it when the line is a question.
// Learned: which sled a place writes to, which sleds a question fits, the code of every creature, who may follow whom, and the bumps of the chance drum (tools/train/crank-attention).
//
//   level A (bottom): four SLEDS along y, one for each key. A sled carries what was last said under its key: two pegs that sit left (0) or right (1), and a fixed tooth
//   level B: comb T, along x: opening pieces (places and questions), two tie bars for chance, two writing forks; comb V, along x: three reading bars
//   level C (top): comb C, the creatures, along y. The creature of the last line stays out until the next opening piece has been chosen: that is how one line knows the one before
//   the DRUM: twelve chances. The nose of a bar of comb T goes in where the drum has a hole
//
// A sled moves only if no question or place that is out has a wall for its key. A place lets its sled run all the way into the forks, which push the pegs to the new creature.
// A question stops it half way: the pegs stay locked and are only read.
import { rngOf } from '../poet.js'
import { textPolys } from './font.js'

/** All lengths in mm. `fit` is the one number to tune to a printer: the gap on each side of everything that slides past something else. Print the gauge first (partGauge).
 *  s, sT: how far a chosen creature and a chosen opening piece go; near: gap in front of the drum; midT: where a bar of comb T starts to block a sled; midV, grip: a creature wants a reading bar at least grip short of or past the middle, and holds it there; lockT: how far an opening piece gets that must not follow the creature that is out; latch, wedge: where the latch (a stiff finger on the spine of comb C) puts the opening pieces that were not chosen, and how much its slanted tip gathers up; latchAt: how far that spine must be out before it lets go; q: how far a peg moves; d1, d2: how far a sled runs to be read and to be written */
export const AT = { fit: .3, row: 9, col: 10.5, bar: 7.2, h: 4.8, gap: .4, floor: 2.4, tooth: 1.6, toothH: 2.2, pocket: 2.7, s: 4.2, sT: 4.8, near: .9, q: 3.9, d1: 4.2, d2: 11.2, wall: .6, open: .5,
  midT: 2.8, midV: 2.45, grip: .55, lockT: 2, latch: 1, latchW: 2.2, latchAt: 5.3, wedge: 1.6, middle: 6, leaf: .5, springH: 2.4, over: .5, loose: .4, pull: { T: 5.8, V: 5.4, C: 6.4, S: 14.3 }, bed: 256 }

/** which bar is where, from the bottom up: two tie bars, the fork of peg 1, a question, the three reading bars, the fork of peg 2, then the other questions and the places.
 *  Peg 1 runs left in a sled, peg 2 and the fixed tooth run right. Where a fork moves, nothing of the other side ever passes: that settles the order */
export function attendPlan(m, o = {}) {
  const L = { ...AT, ...o }, O = m.open.length, C = m.creatures.length, S = m.sleds, two = S / 2, colX = v => (v + .5) * L.col + (v >= C / 2 ? L.middle : 0), sledX = j => (j + .5) * 2 * L.col + (j >= two ? L.middle : 0)
  const ask = [], place = []; m.open.forEach((name, k) => (m.writes[k] < 0 ? ask : place).push({ comb: 'T', kind: 'open', k, name, ask: m.writes[k] < 0 }))
  const tie = k => ({ comb: 'T', kind: 'tie', side: k }), fork = bit => ({ comb: 'T', kind: 'fork', bit }), feel = bit => ({ comb: 'V', bit })
  const rows = [tie(0), tie(1), fork(1), ask[0], feel(0), feel(1), feel(2), fork(2), ...ask.slice(1), ...place], n = { T: 0, V: 0 }
  rows.forEach((r, k) => { r.n = k; r.y = (k + .5) * L.row; r.i = n[r.comb]++ })
  const T = rows.filter(r => r.comb === 'T'), V = rows.filter(r => r.comb === 'V'), fork1 = T.find(r => r.bit === 1), fork2 = T.find(r => r.bit === 2)
  return { L, O, C, S, rows, T, V, forks: [null, fork1, fork2], R: rows.length, X: C * L.col + L.middle, Y: rows.length * L.row, colX, sledX, lane: [4.6, -4.6, 4.6], toothLane: 2.5, hole: (k, t) => { const d = m.drum[k]; return t.kind === 'fork' ? !!d.bits[t.bit - 1] : t.kind === 'open' ? !!d.open[t.k] : d.side === t.side } }
}

// ---------------------------------------------------------------- the rule, as arithmetic
/** memory = the creature last stored in every sled. One line per call; the drum position is all the chance there is */
export class AttendPoet {
  constructor(m, memory) { this.m = m; this.memory = memory || Array.from({ length: m.sleds }, (_, j) => m.code.findIndex(c => c[0] === m.fixed[j])); this.last = this.memory[0]; this.lines = [] }
  /** which opening pieces may move, which sleds then may, and which creatures. The combs are right only if each list has exactly one entry */
  look(k) { const { m, last, memory } = this, d = m.drum[k], open = m.open.flatMap((_, o) => d.open[o] && m.pair[o][last] ? [o] : [])
    const sleds = memory.flatMap((_, j) => open.every(o => m.fits[o][j]) && (d.side < 0 || m.split[j] === d.side) ? [j] : []), o = open[0], j = sleds[0], ask = m.writes[o] < 0
    const bits = j === undefined ? [] : ask ? m.code[memory[j]] : [m.fixed[j], ...d.bits], words = m.code.flatMap((c, v) => bits.every((b, i) => b === c[i]) && open.every(q => m.pair[q][v] || m.writes[q] < 0) ? [v] : [])
    return { open, sleds, words, ask, bits, matches: memory.flatMap((_, j) => open.every(q => m.fits[q][j]) ? [j] : []) } }
  step(k) { const r = this.look(k), v = r.words[0]; if (!r.ask) this.memory[r.sleds[0]] = v; this.last = v; this.lines.push([r.open[0], v]); return r }
  text() { return this.lines.map(([o, v]) => this.m.open[o] + ' ' + this.m.creatures[v]) }
}

// ---------------------------------------------------------------- the two cam wheels. Every spine goes out once and home once in a turn
export const WINDOWS = { V: [[270, 312, 1], [0, 36, 0]], S: [[198, 274, 1], [32, 108, 0]], T: [[142, 174, 1], [96, 126, 0]], C: [[312, 342, 1], [172, 200, 0]] }, PAUSE = 134
/** what a turn does, for a caption: [from, to, sentence] in degrees of the crank */
export const STEPS = [[0, 36, 'The reading bars let go of the pegs.'], [36, 108, 'The sled goes home. Its pegs keep the creature it was given.'], [108, 126, 'The old opening words go home.'], [126, 142, 'Spin the drum: this is the only chance in the line.'],
  [142, 174, 'The drum and the last creature leave one place or question free. It slides out.'], [174, 200, 'The last creature goes home.'], [200, 274, 'Its walls stop every sled with the wrong key. The one that fits runs out: half way for a question, all the way for a place, where two forks set its pegs.'],
  [274, 312, 'Three bars feel for the pegs.'], [312, 342, 'Eight creatures try to move. The pegs let one through.'], [342, 360, 'The line can be read.']]
const ease = t => { const a = .2, v = 1 / (1 - a); return t <= 0 ? 0 : t >= 1 ? 1 : t < a ? v * t * t / (2 * a) : t > 1 - a ? 1 - v * (1 - t) * (1 - t) / (2 * a) : v * (t - a / 2) }
/** where a groove wants its spine at crank angle a. It asks for a bit more than needed at both ends, so that a loose drive still goes all the way */
export function camAt(L, k, a) { a = ((a % 360) + 360) % 360; const lo = -L.over - L.loose, hi = L.pull[k] + L.loose; let last = -1, y = lo
  for (const [f, t, up] of WINDOWS[k]) { if (a >= f && a < t) { const e = ease((a - f) / (t - f)); return lo + (hi - lo) * (up ? e : 1 - e) } const since = (a - t + 720) % 360; if (last < 0 || since < last) { last = since; y = up ? hi : lo } } return y }

// ---------------------------------------------------------------- shapes that meet, as rectangles [x0, x1, y0, y1] at rest. The parts below are cut from the same numbers
export function shapes(m, o = {}) {
  const P = attendPlan(m, o), { L } = P, t = L.tooth / 2, S = {}
  // teeth on the sleds and walls under comb T
  S.sledTooth = r => j => { const x = P.sledX(j) + P.toothLane; return [x - t, x + t, r.y - 3.6, r.y - 2] }
  S.rowWall = r => j => { const fits = r.kind === 'tie' ? m.split[j] === r.side : m.fits[r.k][j]; if (fits && !r.ask) return null; const x = P.sledX(j) + P.toothLane - L.midT - t; return [x - 3.4, x, r.y - 2 + (fits ? L.d1 : L.wall), r.y + 3.6] }
  // heads of the pegs (bit 0: a fixed tooth) and the walls under comb V that feel for them
  S.head = b => j => { const x = P.sledX(j) + P.lane[b] - L.q / 2, y = P.V[b].y - (b === 2 ? .3 : .6), f = b ? 0 : m.fixed[j] * L.q; return [x - 1 + f, x + 1 + f, y - 10.3, y] }
  S.feeler = b => j => { const x = P.sledX(j) + P.lane[b] - L.q / 2 - 1 - L.open; return [x - 2.2, x, P.V[b].y + (b === 2 ? 1.1 : .8), P.V[b].y + 3.6] }
  // the nose of a peg and the fork that steers it: mouth from y0 to y1, then a straight channel, all measured from the middle of the peg at 0 while the bar stands `near` from its rest
  S.fork = b => { const y = P.forks[b].y, x = P.lane[b] - L.q / 2 - L.near; return { x, y0: y - 3.6, y1: y + .4, y2: y + 3.6, wide: L.q + 1, slim: 1 + L.fit + .1 } }
  S.nose = b => ({ y: P.forks[b].y - (b === 2 ? 9.3 : 8.8), half: 1, tip: .4, taper: 1.1 }) // front end at rest
  S.keel = b => { const y0 = P.V[b].y - (b === 2 ? 9.5 : 20); return { y0, y1: y0 + 6.6, half: .8 } } // under the peg, at rest
  S.track = b => ({ from: S.keel(b).y0 - 1, to: S.keel(b).y0 + 5.4 }) // the strip on the floor between the two places of the keel. The keel leaves it after 5.4 mm, when the nose is in the mouth of the fork
  // teeth on combs T and V, walls under comb C (in the frame of the bar; a wall beside the lane)
  S.upTooth = r => v => { const x = P.colX(v) - (r.comb === 'V' ? L.midV : 2.4); return [x - t, x + t, r.y - t, r.y + t] }
  S.wordWall = r => v => { const x = P.colX(v), y1 = r.y - t - L.open, y0 = r.y - 3.9 - L.tooth, e = 3.7 // the tooth meets the wall after `open`
    if (r.comb === 'V') return m.code[v][r.bit] ? [x - e, x + L.grip - t, y0, y1] : [x - L.grip + t, x + e, y0, y1]
    return r.kind === 'open' && !m.pair[r.k][v] ? [x + L.lockT - 2.4 + t, x + e, y0, y1 - .8] : null } // further back: the creatures that are held stand `open` out, and must not touch an opening piece
  // the latch: once an opening piece is chosen, the last creature goes home and no longer holds the others back. This finger does
  S.latchTooth = r => { const x = P.X / 2 - 2.4; return [x - .5, x + .5, r.y - 1.6, r.y + 1.6] }
  S.latchWall = r => { const x = P.X / 2 - 2.4 + L.latch + .5; return [x, x + L.latchW, r.y + 1.6 - L.latchAt, r.y + 1.6 - L.latchAt + 3.95] } // frame of the spine: it leaves the tooth behind when the spine is latchAt out
  return { P, ...S }
}

// ---------------------------------------------------------------- the machine in motion
/** o: play (mm to each side), fat (mm added to a tooth or a wall), lag (mm a bar stays short of where its spring wants it), slip (mm the drum stands off after the wedge has set it), back (looseness of the drive, share of L.loose), seed, L: other lengths.
 *  It starts in the pause of a turn, with the drum free (angle PAUSE), so turn(360) goes from one spin of the drum to the next. turn(degrees) turns the crank on; drum = position 0..11, spin(k) sets it. pos holds every bar, pegs every peg, spine the four spines */
export class AttendSim {
  constructor(m, o = {}) { this.m = m; this.o = o; const S = this.S = shapes(m, o.L), P = this.P = S.P, L = this.L = P.L, rng = this.rng = o.rng || rngOf(o.seed || 5), play = o.play || 0
    this.count = { S: P.S, T: P.T.length, V: 3, C: P.C }; this.pos = {}; this.side = {}; for (const [k, n] of Object.entries(this.count)) { this.pos[k] = new Float64Array(n); this.side[k] = Float64Array.from({ length: n }, () => (rng() * 2 - 1) * play) }
    const memory = o.memory || new AttendPoet(m).memory; this.pegs = memory.map(v => [m.code[v][1] * L.q, m.code[v][2] * L.q]); this.pegSide = memory.map(() => [0, 0].map(() => (rng() * 2 - 1) * Math.min(play, .4)))
    this.spine = {}; this.latchSide = (rng() * 2 - 1) * play; this.angle = PAUSE; this.drum = o.drum ?? 0; this.jams = []; this.lines = []; this.sway()
    const last = o.last ?? memory[0]; this.pos.C[last] = L.s; m.code[last].forEach((b, i) => { this.pos.V[i] = b * (L.q + L.open) }); this.start = { memory: [...memory], last }; this.drive(PAUSE) }
  spin(k) { this.drum = k ?? Math.floor(this.rng() * this.m.drum.length) }
  /** every bar lies somewhere in its play; it may lie elsewhere the next time it is pushed */
  sway() { if (this.o.play) for (const k in this.side) for (let i = 0; i < this.side[k].length; i++) this.side[k][i] = (this.rng() * 2 - 1) * this.o.play }
  drive(a) { const slack = this.L.loose * (this.o.back ?? 1); for (const k of 'STVC') { const want = camAt(this.L, k, a), p = this.pos[k], rest = p.reduce((x, y) => x + y, 0) / p.length; this.spine[k] = Math.min(want + slack, Math.max(want - slack, rest)) } }
  /** all rectangles a bar can run into, each with who owns it: [rectangle now, the other rectangle now] */
  pairs(k, i) { const { S, P, pos, side, L } = this, f = (this.o.fat || 0) / 2, out = [], put = (mine, other) => { if (mine && other) out.push([mine, other]) }
    const at = (r, x, y) => r && [r[0] + x - f, r[1] + x + f, r[2] + y - f, r[3] + y + f], sled = j => [side.S[j], pos.S[j]], row = r => [pos[r.comb][r.i], side[r.comb][r.i]], col = v => [side.C[v], pos.C[v]]
    const heads = (b, j) => { const [x, y] = sled(j); return at(S.head(b)(j), x + (b ? this.pegs[j][b - 1] : 0), y) }
    if (k === 'S') { const [x, y] = sled(i); for (const r of P.rows) { if (r.kind === 'open' || r.kind === 'tie') put(at(S.sledTooth(r)(i), x, y), at(S.rowWall(r)(i), ...row(r))); if (r.comb === 'V') put(heads(r.bit, i), at(S.feeler(r.bit)(i), ...row(r))) } }
    if (k === 'T' || k === 'V') { const r = k === 'T' ? P.T[i] : P.V[i]; for (let j = 0; j < P.S; j++) { if (k === 'V') put(at(S.feeler(i)(j), ...row(r)), heads(i, j)); else if (r.kind !== 'fork') put(at(S.rowWall(r)(j), ...row(r)), at(S.sledTooth(r)(j), ...sled(j))) }
      for (let v = 0; v < P.C; v++) put(at(S.upTooth(r)(v), ...row(r)), at(S.wordWall(r)(v), ...col(v))) }
    if (k === 'C') for (const r of P.rows) put(at(S.wordWall(r)(i), ...col(i)), at(S.upTooth(r)(i), ...row(r)))
    return out }
  /** how far bar i of comb k may go from where it is */
  range(k, i) { const p = this.pos[k][i], along = k === 'S' || k === 'C' ? 2 : 0, across = 2 - along; let lo = -9, hi = 99
    for (const [a, b] of this.pairs(k, i)) { if (a[across] >= b[across + 1] - 1e-6 || a[across + 1] <= b[across] + 1e-6) continue // they pass beside each other
      if (a[along + 1] <= b[along] + 1e-6) hi = Math.min(hi, p + b[along] - a[along + 1]); else if (a[along] >= b[along + 1] - 1e-6) lo = Math.max(lo, p - a[along] + b[along + 1])
      else { const right = a[along + 1] - b[along], left = b[along + 1] - a[along]; if (Math.min(right, left) > .3) this.jam(`${k}${i} is inside another part by ${Math.min(right, left).toFixed(2)} mm`); if (right < left) hi = Math.min(hi, p); else lo = Math.max(lo, p) } }
    return [lo, hi] }
  jam(s) { const t = `${Math.round(this.angle)}°: ${s}`; if (this.jams.length < 40 && this.jams.at(-1) !== t) this.jams.push(t) }
  /** where a peg may be when its sled has run y: between the walls of its track, of the fork, and right of the bar that feels for it */
  pegRange(j, b, y) { const { S, L, pos, side } = this, f = (this.o.fat || 0) / 2, now = this.pegs[j][b - 1], K = S.keel(b), Q = S.track(b), F = S.fork(b), N = S.nose(b); let lo = -.35, hi = L.q + .35
    if (K.y0 + y < Q.to) { const g = L.q / 2 - K.half - L.fit; if (now < L.q / 2) hi = Math.min(hi, L.q / 2 - g / 1 - K.half - f + 1e-9); else lo = Math.max(lo, L.q / 2 + g + K.half + f - 1e-9) }
    const fork = this.P.forks[b], x = pos.T[fork.i] - L.near, front = N.y + y, sway = side.S[j] + this.pegSide[j][b - 1]
    for (const [back, half] of [[0, N.tip], [N.taper, N.half]]) { const p = front - back; if (p <= F.y0) continue; const w = p >= F.y1 ? F.slim : F.wide + .5 - (F.wide + .5 - F.slim) * (p - F.y0) / (F.y1 - F.y0), room = w - half - f; lo = Math.max(lo, x - room - sway); hi = Math.min(hi, x + room - sway) }
    return [lo, hi] }
  slide(j, to) { const p = this.pos.S, step = .1; let y = p[j]; const dir = Math.sign(to - y) // a sled carries its pegs along; a sloping wall pushes them aside
    while (Math.abs(to - y) > 1e-9) { const n = Math.abs(to - y) < step ? to : y + dir * step, next = [1, 2].map(b => this.pegRange(j, b, n)); const bad = next.findIndex(([lo, hi]) => lo > hi + 1e-6); if (bad >= 0) { if (Math.abs(this.spine.S - y) > 1) this.jam(`sled ${j}: peg ${bad + 1} finds no way`); break }
      next.forEach(([lo, hi], b) => { this.pegs[j][b] = Math.min(hi, Math.max(lo, this.pegs[j][b])) }); y = n } p[j] = y }
  move(k, i) { const { L, o } = this, p = this.pos[k]; let want = this.spine[k]; want = Math.max(0, want); const lag = o.lag || 0, d = want - p[i]; if (Math.abs(d) <= (want === 0 && this.spine[k] < -L.over / 2 ? 1e-9 : Math.max(lag, 1e-9))) return false
    if (!(want === 0 && this.spine[k] < -L.over / 2)) want -= Math.sign(d) * lag
    let [lo, hi] = this.range(k, i)
    if (k === 'T') { const r = this.P.T[i], slip = Math.abs(o.slip || 0), hole = this.P.hole(this.drum, r) && slip + (o.fat || 0) / 2 <= .55; hi = Math.min(hi, hole ? (r.kind === 'fork' ? L.near + L.q : L.sT) : p[i] > L.near + .2 ? (this.jam(`T${i} is in the drum where there is no hole`), p[i]) : L.near)
      const deep = L.latchAt - this.spine.C + (o.fat || 0) / 2; if (r.kind === 'open' && !r.ask && deep > 0) { const e = (o.fat || 0) / 2 + this.latchSide, behind = L.latch + L.latchW + 1; if (p[i] > (L.latch + behind) / 2) { lo = Math.max(lo, behind + e); if (p[i] < lo - .3) this.jam(`T${i} is hit by the latch`) } else hi = Math.min(hi, L.latch - e + L.wedge * Math.max(0, 1 - deep / 1.3)) }
      if (r.kind === 'fork') for (let j = 0; j < this.P.S; j++) { const N = this.S.nose(r.bit), F = this.S.fork(r.bit); if (N.y + this.pos.S[j] > F.y1 + N.taper) { const room = F.slim - N.half, x = this.pegs[j][r.bit - 1] + L.near; lo = Math.max(lo, Math.min(p[i], x - room)); hi = Math.min(hi, Math.max(p[i], x + room)) } } }
    if (k === 'C') hi = Math.min(hi, L.s); if (k === 'S') hi = Math.min(hi, L.d2)
    const q = Math.min(hi, Math.max(lo, want)); if (Math.abs(q - p[i]) < 1e-6) return false; const was = p[i]; if (k === 'S') this.slide(i, q); else p[i] = q; return Math.abs(p[i] - was) > 1e-6 }
  /** turn on by some degrees */
  turn(by, step = 1) { const end = this.angle + by, all = Object.entries(this.count).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => [k, i]))
    while (this.angle < end - 1e-9) { const a = Math.min(end, this.angle + step); if (Math.floor(a / 45) !== Math.floor(this.angle / 45)) this.resway(); this.angle = a; this.drive(a)
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [all[i], all[j]] = [all[j], all[i]] }
      for (let g = 0; g < 14; g++) { let any = false; for (const [k, i] of all) if (this.move(k, i)) any = true; this.drive(a); if (!any) break }
      if (a % 360 === 350) this.read() } return this }
  /** a bar shifts in its play only while nothing holds it there */
  resway() { if (!this.o.play) return; const old = JSON.stringify(Object.fromEntries(Object.entries(this.side).map(([k, a]) => [k, [...a]]))), was = JSON.parse(old); for (const k in this.side) for (let i = 0; i < this.side[k].length; i++) { const n = (this.rng() * 2 - 1) * this.o.play; this.side[k][i] = n; if (this.pairs(k, i).some(([a, b]) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3])) this.side[k][i] = was[k][i] } }
  out(k) { return Array.from(this.pos[k]).flatMap((x, i) => x > (k === 'S' ? 3 : 2.6) ? [i] : []) }
  read() { const o = this.out('T').map(i => this.P.T[i]).filter(r => r.kind === 'open').map(r => r.k), c = this.out('C'); this.lines.push({ open: o, creatures: c, sleds: this.out('S') }) }
  memory() { return this.pegs.map((p, j) => this.m.code.findIndex(c => c[0] === this.m.fixed[j] && c[1] === +(p[0] > this.L.q / 2) && c[2] === +(p[1] > this.L.q / 2))) }
  /** the poem so far */
  text() { return this.lines.map(l => `${l.open.map(o => this.m.open[o]).join('/') || '…'} ${l.creatures.map(v => this.m.creatures[v]).join('/') || '…'}`) }
}
