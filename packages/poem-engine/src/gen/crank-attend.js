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

/** All lengths in mm of a machine at scale 1; the prints are `scale` times as large in every direction. Only fit, leaf and loose are real mm at any scale: printers and springs do not grow with the machine.
 *  `fit` is the one number to tune to a printer: the gap on each side of everything that slides past something else. Print the gauge first (partGauge).
 *  mouth, lead: air around a nose in its hole in the drum, along the drum and around it;
 *  lane: how far the pegs stand from the middle of their sled; feel: how thick a feeler is;
 *  clear: air between a feeler of comb V at rest and a peg that runs past it;
 *  open: how far a held bar of combs V and C moves before it touches its wall; wall: the same for sleds; end: how far the slot of a peg goes on past its two places; hold: air between a peg and the strip that holds it;
 *  s, sT: how far a chosen creature and a chosen opening piece go; near: gap in front of the drum; pocket, pocketB: how deep the undersides of level C and B are carved, for teeth of toothH (level B spans more, so it may sag more); midT: where a bar of comb T starts to block a sled; midV, grip: a creature wants a reading bar at least grip short of or past the middle, and holds it there; lockT: how far an opening piece gets that must not follow the creature that is out; latch, wedge: where the latch (a stiff finger on the spine of comb C) puts the opening pieces that were not chosen, and how much its slanted tip gathers up; latchAt: how far that spine must be out before it lets go; q: how far a peg moves; d1, d2: how far a sled runs to be read and to be written */
export const AT = { scale: 1.2, fit: .2, row: 9, col: 12.5, bar: 7.2, h: 4.8, gap: .4, floor: 2.4, tooth: 1.6, toothH: 2.2, pocket: 2.7, pocketB: 3.1, s: 4.2, sT: 4.8, near: .9, q: 3.9, d1: 4.2, d2: 11.2, wall: .9, open: .8, clear: 1.6, lane: 5.4, feel: 1.8, hold: .4, end: .6, mouth: 1.1, lead: .7,
  midT: 2.8, midV: 3.45, grip: .55, lockT: 1.8, latch: 1, latchW: 1.9, latchAt: 5.3, wedge: 1.6, middle: 6, leaf: .5, springH: 2.4, over: .5, loose: .4, pull: { T: 5.8, V: 6.3, C: 6.4, S: 14.3 }, bed: 256 }

/** which bar is where, from the bottom up: two tie bars, the fork of peg 1, a question, the three reading bars, the fork of peg 2, then the other questions and the places.
 *  Peg 1 runs left in a sled, peg 2 and the fixed tooth run right. Where a fork moves, nothing of the other side ever passes: that settles the order */
export function attendPlan(m, o = {}) {
  const L = { ...AT, ...o }; for (const k of ['fit', 'leaf', 'loose']) L[k] /= L.scale
  const O = m.open.length, C = m.creatures.length, S = m.sleds, two = S / 2, colX = v => (v + .5) * L.col + (v >= C / 2 ? L.middle : 0), sledX = j => (j + .5) * 2 * L.col + (j >= two ? L.middle : 0)
  const ask = [], place = []; m.open.forEach((name, k) => (m.writes[k] < 0 ? ask : place).push({ comb: 'T', kind: 'open', k, name, ask: m.writes[k] < 0 }))
  const tie = k => ({ comb: 'T', kind: 'tie', side: k }), fork = bit => ({ comb: 'T', kind: 'fork', bit }), feel = bit => ({ comb: 'V', bit })
  const rows = [tie(0), tie(1), fork(1), ask[0], feel(0), feel(1), feel(2), fork(2), ...ask.slice(1), ...place], n = { T: 0, V: 0 }
  rows.forEach((r, k) => { r.n = k; r.y = (k + .5) * L.row; r.i = n[r.comb]++; r.x = k === 3 ? -.4 : 5.6 }) // x: where the teeth of this row stand on a sled, clear of the pegs
  const T = rows.filter(r => r.comb === 'T'), V = rows.filter(r => r.comb === 'V'), fork1 = T.find(r => r.bit === 1), fork2 = T.find(r => r.bit === 2)
  return { L, O, C, S, rows, T, V, forks: [null, fork1, fork2], R: rows.length, X: C * L.col + L.middle, Y: rows.length * L.row, colX, sledX, lane: [L.lane, -L.lane, L.lane], hole: (k, t) => { const d = m.drum[k]; return t.kind === 'fork' ? !!d.bits[t.bit - 1] : t.kind === 'open' ? !!d.open[t.k] : d.side === t.side } }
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
export const WINDOWS = { V: [[284, 312, 1], [0, 24, 0]], S: [[206, 286, 1], [20, 100, 0]], T: [[142, 184, 1], [84, 126, 0]], C: [[312, 342, 1], [180, 208, 0]] }, PAUSE = 134
/** what a turn does, for a caption: [from, to, sentence] in degrees of the crank */
export const STEPS = [[0, 24, 'The reading bars let go of the pegs.'], [24, 90, 'The sled goes home. Its pegs keep the creature it was given.'], [90, 126, 'The old opening words go home.'], [126, 142, 'Spin the drum: this is the only chance in the line.'],
  [142, 184, 'The drum and the last creature leave one place or question free. It slides out.'], [184, 208, 'The last creature goes home.'], [208, 286, 'Its walls stop every sled with the wrong key. The one that fits runs out: half way for a question, all the way for a place, where two forks set its pegs.'],
  [286, 312, 'Three bars feel for the pegs.'], [312, 342, 'Eight creatures try to move. The pegs let one through.'], [342, 360, 'The line can be read.']]
const ease = t => { const a = .2, v = 1 / (1 - a); return t <= 0 ? 0 : t >= 1 ? 1 : t < a ? v * t * t / (2 * a) : t > 1 - a ? 1 - v * (1 - t) * (1 - t) / (2 * a) : v * (t - a / 2) }
/** where a groove wants its spine at crank angle a. It asks for a bit more than needed at both ends, so that a loose drive still goes all the way */
export function camAt(L, k, a) { a = ((a % 360) + 360) % 360; const lo = -L.over - L.loose, hi = L.pull[k] + L.loose; let last = -1, y = lo
  for (const [f, t, up] of WINDOWS[k]) { if (a >= f && a < t) { const e = ease((a - f) / (t - f)); return lo + (hi - lo) * (up ? e : 1 - e) } const since = (a - t + 720) % 360; if (last < 0 || since < last) { last = since; y = up ? hi : lo } } return y }

// ---------------------------------------------------------------- shapes that meet, as rectangles [x0, x1, y0, y1] at rest. The parts below are cut from the same numbers
export function shapes(m, o = {}) {
  const P = attendPlan(m, o), { L } = P, t = L.tooth / 2, S = {}
  // teeth on the sleds and walls under comb T
  S.sledTooth = r => j => { const x = P.sledX(j) + r.x; return [x - t, x + t, r.y - 3.6, r.y - 2] }
  S.rowWall = r => j => { const fits = r.kind === 'tie' ? m.split[j] === r.side : m.fits[r.k][j]; if (fits && !r.ask) return null; const x = P.sledX(j) + r.x - L.midT - t; return [x - 2.8, x, r.y - 2 + (fits ? L.d1 : L.wall), r.y + 3.6] }
  // heads of the pegs (bit 0: a fixed tooth) and the walls under comb V that feel for them
  S.head = b => j => { const x = P.sledX(j) + P.lane[b] - L.q / 2, y = P.V[b].y - (b === 2 ? .3 : .6), f = b ? 0 : m.fixed[j] * L.q; return [x - 1 + f, x + 1 + f, y - 10.3, y] }
  S.feeler = b => j => { const x = P.sledX(j) + P.lane[b] - L.q / 2 - 1 - L.clear; return [x - L.feel, x, P.V[b].y + (b === 2 ? 1.1 : .8), P.V[b].y + 3.6] }
  // the nose of a peg and the fork that steers it: mouth from y0 to y1, then a straight channel, all measured from the middle of the peg at 0 while the bar stands `near` from its rest
  S.fork = b => { const y = P.forks[b].y, x = P.lane[b] - L.q / 2 - L.near; return { x, y0: y - 3.6, y1: y + .4, y2: y + 3.6, wide: L.q + 1, slim: 1 + L.fit + .1 } }
  S.nose = b => ({ y: P.forks[b].y - (b === 2 ? 9.3 : 8.8), half: 1, tip: .4, taper: 1.1 }) // front end at rest
  S.keel = b => ({ y0: b === 2 ? P.V[2].y - 10.6 : P.forks[1].y - 13.8, half: 1 }) // the back end of the peg, at rest
  S.track = b => ({ from: S.keel(b).y0 - .1, to: S.keel(b).y0 + 5.4 }) // the strip on the floor between the two places of the keel. The keel leaves it after 5.4 mm, when the nose is in the mouth of the fork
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
  constructor(m, o = {}) { this.m = m; const S = this.S = shapes(m, o.L), k = S.P.L.scale; o = this.o = { ...o }; for (const e of ['play', 'fat', 'lag', 'slip']) if (o[e]) o[e] /= k; const P = this.P = S.P, L = this.L = P.L, rng = this.rng = o.rng || rngOf(o.seed || 5), play = o.play || 0
    this.count = { S: P.S, T: P.T.length, V: 3, C: P.C }; this.pos = {}; this.side = {}; for (const [k, n] of Object.entries(this.count)) { this.pos[k] = new Float64Array(n); this.side[k] = Float64Array.from({ length: n }, () => (rng() * 2 - 1) * play) }
    const memory = o.memory || new AttendPoet(m).memory; this.pegs = memory.map(v => [m.code[v][1] * L.q, m.code[v][2] * L.q]); this.pegSide = memory.map(() => [0, 0].map(() => (rng() * 2 - 1) * Math.min(play, .4)))
    this.spine = {}; this.latchSide = (rng() * 2 - 1) * play; this.angle = PAUSE; this.drum = o.drum ?? 0; this.jams = []; this.lines = []; this.sway()
    const last = o.last ?? memory[0]; this.pos.C[last] = L.s; m.code[last].forEach((b, i) => { this.pos.V[i] = b * (L.q + L.clear) }); this.start = { memory: [...memory], last }; this.drive(PAUSE) }
  spin(k) { this.drum = k ?? Math.floor(this.rng() * this.m.drum.length) }
  /** every bar lies somewhere in its play; it may lie elsewhere the next time it is pushed */
  sway() { if (this.o.play) for (const k in this.side) for (let i = 0; i < this.side[k].length; i++) this.side[k][i] = (this.rng() * 2 - 1) * this.o.play }
  drive(a) { const slack = this.L.loose * (this.o.back ?? 1); for (const k of 'STVC') { const want = camAt(this.L, k, a), p = this.pos[k], rest = p.reduce((x, y) => x + y, 0) / p.length; this.spine[k] = Math.min(want + slack, Math.max(want - slack, rest)) } }
  /** all rectangles a bar can run into, each with who owns it: [rectangle now, the other rectangle now] */
  pairs(k, i) { const { S, P, pos, side, L } = this, f = (this.o.fat || 0) / 2, out = [], put = (mine, other) => { if (mine && other) out.push([mine, other]) }
    const at = (r, x, y) => r && [r[0] + x - f, r[1] + x + f, r[2] + y - f, r[3] + y + f], sled = j => [side.S[j], pos.S[j]], row = r => [pos[r.comb][r.i], side[r.comb][r.i]], col = v => [side.C[v], pos.C[v]]
    const heads = (b, j) => { const [x, y] = sled(j); return at(S.head(b)(j), x + (b ? this.pegs[j][b - 1] : 0), y) }
    if (k === 'S') { const [x, y] = sled(i); for (const r of P.rows) { if (r.kind === 'open' || r.kind === 'tie') { const w = at(S.rowWall(r)(i), ...row(r)), q = P.rows[r.n - 1]; put(at(S.sledTooth(r)(i), x, y), w); if (q && q.x === r.x && (q.kind === 'open' || q.kind === 'tie')) put(at(S.sledTooth(q)(i), x, y), w) } if (r.comb === 'V') put(heads(r.bit, i), at(S.feeler(r.bit)(i), ...row(r))) } }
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
  pegRange(j, b, y) { const { S, L, pos, side } = this, f = (this.o.fat || 0) / 2, now = this.pegs[j][b - 1], K = S.keel(b), Q = S.track(b), F = S.fork(b), N = S.nose(b); let lo = -L.end, hi = L.q + L.end
    if (K.y0 + y < Q.to) { const g = L.q / 2 - K.half - L.hold; if (now < L.q / 2) hi = Math.min(hi, L.q / 2 - g / 1 - K.half - f + 1e-9); else lo = Math.max(lo, L.q / 2 + g + K.half + f - 1e-9) }
    const fork = this.P.forks[b], x = pos.T[fork.i] - L.near, front = N.y + y, sway = side.S[j] + this.pegSide[j][b - 1]
    for (const [back, half] of [[0, N.tip], [N.taper, N.half]]) { const p = front - back; if (p <= F.y0) continue; const w = p >= F.y1 ? F.slim : F.wide + .5 - (F.wide + .5 - F.slim) * (p - F.y0) / (F.y1 - F.y0), room = w - half - f; lo = Math.max(lo, x - room - sway); hi = Math.min(hi, x + room - sway) }
    if (front > F.y1 && front - N.taper < F.y1) { const room = F.slim - N.tip - (N.half - N.tip) * (front - F.y1) / N.taper - f; lo = Math.max(lo, x - room - sway); hi = Math.min(hi, x + room - sway) } // the corner of the fork against the sloping side of the nose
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

// ---------------------------------------------------------------- the parts. Everything is built where it stands in the machine; `lay` in partsList puts it on the bed
/** the sizes, all worked out from the model and the pitches */
export function attendDims(m, o = {}) {
  const S = shapes(m, o), { P } = S, { L, X, Y } = P, D = { L, P, S, m }
  D.zA = L.floor + .2; D.zB = D.zA + L.h + L.gap; D.zC = D.zB + L.h + L.gap; D.zP = D.zC + L.h + 1 // zP: underside of the wheels
  D.ground = 1.4; D.half = L.col - 1.2; D.word = L.col / 2 - 1.15 // height of the strips that hold a peg; half width of a sled and of a word bar
  D.xs = X + 25.5; D.pinV = X + 28.5; D.pinT = X + 42; D.xR = X + 62; D.yR = P.V[1].y; D.ysC = Y + 22; D.ysS = Y + 36.5; D.pinC = Y + 25; D.pinS = Y + 39.5; D.xT = X / 2; D.yT = D.pinS + 24.3
  const teeth = D.teeth = 50, mod = D.mod = 1.875, rg = D.rg = teeth * mod / 2, dx = D.xT - D.xR, dy = D.yT - D.yR, d = Math.hypot(dx, dy), k = Math.sqrt(4 * rg * rg - d * d / 4); D.xW = (D.xT + D.xR) / 2 + dy / d * k; D.yW = (D.yT + D.yR) / 2 - dx / d * k // the crank wheel meshes with both cam wheels
  D.dr = 14; D.xD = -17.5; D.zD = D.zB + L.h + .9 + D.dr; D.drum = [-9.5, Y + 15]; D.post = D.xD - D.dr - L.near - 4.6; D.left = D.post - 19.6; D.align = Y + L.row / 2
  D.box = [D.left - 2, X + 80, -10, D.yT + 11]
  return D
}
const REST = { S: [], T: [], V: [], C: [], pegs: [], spine: { S: 0, T: 0, V: 0, C: 0 } }, at0 = (S, k, i) => S[k]?.[i] || 0
/** the state of a simulation, for the part builders */
export const stateOf = sim => ({ ...Object.fromEntries('STVC'.split('').map(k => [k, Array.from(sim.pos[k])])), pegs: sim.pegs.map(p => [...p]), spine: { ...sim.spine } })
const turnY = ps => ps.map(p => p.map(([u, w]) => [w, u])), shift = (ps, x, y) => ps.map(p => p.map(([a, b]) => [a + x, b + y])), grow = (r, a, b = a) => [r[0] - a, r[1] + a, r[2] - b, r[3] + b]
/** zigzag leaf spring along +u, from u = 0 to len + d, printed at d = 0 */
function zigzag(T, len, w, n, t, d) { const { rect } = T, pitch = (len - 1.4) / n, q = pitch + d / n, hw = w / 2, turn = t + .4, o = [rect(-.3, .9, -1.6, 1.6)]; let u = .7
  for (let i = 0; i <= n; i++) { const top = i % 2 ? -hw : hw, a = i === 0 ? 0 : -top, b = i === n ? 0 : top, u1 = u + (q - pitch); o.push([[u - t / 2, a], [u + t / 2, a], [u1 + t / 2, b], [u1 - t / 2, b]])
    if (i < n) o.push(rect(u1 - t / 2, u1 + pitch + t / 2, Math.min(b, b - Math.sign(b) * turn), Math.max(b, b - Math.sign(b) * turn))); u = u1 + (i < n ? pitch : 0) }
  o.push(rect(u - .3, len + d + .3, -1.6, 1.6)); return o }
export const SPRING = { T: { n: 13, w: 7.6 }, V: { n: 13, w: 7.6 }, C: { n: 11, w: 8.4 }, S: { n: 13, w: 17.6, leaf: .8 } }
const spring = (T, D, k, len, d) => { const q = SPRING[k]; return zigzag(T, len, q.w, q.n, q.leaf || D.L.leaf, d) }
const tower = (T, D, x, y, z, a, b) => T.box(x - a, x + a, y - b, y + b, 0, D.zP - .3 - z).add(T.M.cylinder(D.zP + 2.4 - z, 2, 2, 28).translate([x, y, 0])) // with the pin that runs in a cam wheel

/** a peg: a blade that shows its place to comb V and is set by the fork, with one or two feet so that it cannot tip. It is printed in its sled */
export function pegAt(T, D, j, b, S = REST) { const { L, P } = D, x = P.sledX(j) + P.lane[b] - L.q / 2, H = D.S.head(b)(j), K = D.S.keel(b), N = D.S.nose(b), z1 = L.h, z2 = L.h + L.toothH, front = b === 2 ? N.y : H[3], a = []
  a.push(T.box(x - 1, x + 1, K.y0, front, 0, z1)); const tip = (y0, y1) => T.flat([[[x - 1, y0], [x + 1, y0], [x + 1, y1 - 1.1], [x + .4, y1], [x - .4, y1], [x - 1, y1 - 1.1]]], z2 - z1 + .1, z1 - .1)
  if (b === 2) a.push(tip(H[2], N.y)); else a.push(T.box(x - 1, x + 1, H[2], H[3], z1 - .1, z2), tip(K.y0, N.y))
  for (const [f0, f1, y0, y1] of D.feet[b]) a.push(T.M.hull([T.box(x + f0, x + f1, y0, y1, 0, z1), T.box(x + f0, x + f1, y0 - 1, y1 + 1, z1 / 2 - .1, z1 / 2 + .1)]))
  return T.sum(a).translate([D.pegOf(S, j, b), at0(S, 'S', j), D.zA]) }
const equip = D => { const { L, P, S } = D, deg = 180 / Math.PI, p = 360 / D.teeth, a = Math.atan2(D.yR - D.yW, D.xR - D.xW) * deg, b = Math.atan2(D.yT - D.yW, D.xT - D.xW) * deg
  D.toothTurn = { crank: a, side: a + 180 + p / 2, top: b + 180 - (a - b) + p / 2 } // so that the three wheels mesh
  D.mark = { side: a + 180 - DROP.crank, top: b + 180 - DROP.crank, crank: [a + DROP.crank, b + DROP.crank] }
  D.stakes = [9, 12].map(k => k * L.row) // gaps between bars where stakes come up between the word bars
  D.feet = [null, [[-1, 3.7, S.keel(1).y0 + 7.4, S.keel(1).y0 + 11.6], [-1, 3.7, P.V[1].y - 12.4, P.V[1].y - 8.6]], [[-5, 1, P.V[2].y - 3.9, P.V[2].y - 1.4]]]; D.pegOf = (S, j, b) => S.pegs?.[j]?.[b - 1] ?? D.m.code[new AttendPoet(D.m).memory[j]][b] * L.q; return D }
export const dimsOf = (m, o) => equip(attendDims(m, o))

/** comb S: four sleds and their eight pegs, one print. only: 'sleds' leaves the pegs out */
export function partS(T, D, S = REST, only = null) { const { L, P } = D, { rect, box } = T, a = [], cut = [], up = [], z = [], g = L.fit + .05, sp = S.spine.S, y1 = P.Y + 1.5, h = D.half
  for (let j = 0; j < P.S; j++) { const x = P.sledX(j), d = at0(S, 'S', j); a.push(rect(x - h, x + h, d, y1 + d)); z.push(...shift(turnY(spring(T, D, 'S', D.ysS - y1, sp - d)), x, y1 + d))
    for (const r of P.rows) if (r.kind === 'open' || r.kind === 'tie') { const [x0, x1, u0, u1] = D.S.sledTooth(r)(j); up.push(box(x0, x1, u0 + d, u1 + d, L.h - .1, L.h + L.toothH)) }
    { const [x0, x1, u0, u1] = D.S.head(0)(j); up.push(box(x0, x1, u0 + d, u1 + d, L.h - .1, L.h + L.toothH)) }
    for (const b of [1, 2]) { const c = x + P.lane[b], y0 = D.S.keel(b).y0 - g, yb = (b === 2 ? D.S.nose(2).y : D.S.head(1)(j)[3]) + g, q = L.q / 2; const n = Math.max(g, L.end); cut.push(box(c - q - 1 - n, c + q + 1 + n, y0 + d, yb + d, -1, 9))
      cut.push(box(c - 1.1, c + 1.1, y0 - L.d2 - 1 + d, y0 + d + .1, -1, D.ground + .6)) // the sled runs over the strip that holds the peg
      for (const [f0, f1, u0, u1] of D.feet[b]) { const e = [c - q + Math.min(f0, -1) - n, c + q + Math.max(f1, 1) + n]; cut.push(T.M.hull([box(...e, u0 - g + d, u1 + g + d, -.1, L.h + .1), box(...e, u0 - g - 1 + d, u1 + g + 1 + d, L.h / 2 - .1, L.h / 2 + .1)])) } }
    for (const y of D.stakes) cut.push(box(x - 1.3, x + 1.3, y - .6 - g - L.d2 - .4 + d, y + .6 + g + d, -1, 9)) }
  a.push(rect(1, P.X - 1, D.ysS + sp, D.ysS + 5.4 + sp)); let q = T.sheet(a, [], L.h).add(T.flat(z, L.springH)).add(T.sum(up)).subtract(T.sum(cut)).add(tower(T, D, D.xT, D.pinS + sp, D.zA, 3, 2.5))
  q = q.translate([0, 0, D.zA]); if (only === 'sleds') return q; return q.add(T.sum(P.lane.slice(1).flatMap((_, b) => Array.from({ length: P.S }, (_, j) => pegAt(T, D, j, b + 1, S))))) }

/** what has to be carved out of the underside of a bar of level B so that the sleds can pass, and what stays as a wall */
function carve(T, D, r) { const { L, P } = D, { C } = T, cut = [], keep = [], reach = r.comb === 'V' ? L.q + L.clear : r.kind ? 5.3 : 6.3, g = .4, y0 = r.y - L.row / 2, y1 = r.y + L.row / 2
  const pass = ([x0, x1, u0, u1], run = L.d2) => {
    // a reading bar may stand anywhere in its travel while sleds run: the last creature holds it. At this pitch a pillar stays between two sleds and carries the long ceilings in the printer
    if (u1 + run + .4 > y0 && u0 - .4 < y1) cut.push(T.rect(x0 - reach - g, x1 + g, Math.max(y0 - 1, u0 - .5), Math.min(y1 + 1, u1 + run + .5))) }
  for (let j = 0; j < P.S; j++) { for (const q of P.rows) if (q.kind === 'open' || q.kind === 'tie') pass(D.S.sledTooth(q)(j))
    for (const b of [0, 1, 2]) { const H = [...D.S.head(b)(j)]; if (b) { H[0] -= L.end; H[1] += L.q + L.end } pass(H); if (b) { const N = D.S.nose(b), x = P.sledX(j) + P.lane[b] - L.q / 2; if (!(r.kind === 'fork' && r.bit === b)) pass([x - 1 - L.end, x + L.q + 1 + L.end, b === 2 ? H[2] : D.S.keel(1).y0, N.y]) } }
    if (r.kind === 'open' || r.kind === 'tie') { const w = D.S.rowWall(r)(j); if (w) keep.push(T.rect(...w)) }
    if (r.comb === 'V') keep.push(T.rect(...D.S.feeler(r.bit)(j)))
    if (r.kind === 'fork') { const F = D.S.fork(r.bit), x = P.sledX(j) + F.x, w = F.wide + .5, s = F.slim; cut.push([[x - w, y0 - 1], [x + w, y0 - 1], [x + w, F.y0], [x + s, F.y1], [x + s, y1 + 1], [x - s, y1 + 1], [x - s, F.y1], [x - w, F.y0]]) } }
  let c = C.union(cut.map(p => new C([p]))); if (keep.length) c = c.subtract(C.union(keep.map(p => new C([p])))); return c }
/** one bar of comb T or V, without spring, at rest, on the bed */
export function rowBar(T, D, r) { const { L, P } = D, { box } = T, w = L.bar / 2, x0 = r.comb === 'V' ? -4 : D.left, up = [], c = carve(T, D, r)
  for (let v = 0; v < P.C; v++) if (D.S.wordWall(r)(v)) { const [a, b, y0, y1] = D.S.upTooth(r)(v); up.push(box(a, b, y0, y1, L.h - .1, L.h + L.toothH)) }
  if (r.kind === 'open' && !r.ask) { const [a, b, y0, y1] = D.S.latchTooth(r); up.push(box(a, b, y0, y1, L.h - .1, L.h + L.toothH)) }
  if (r.comb === 'T') up.push(nose(T, D, r.y))
  let q = box(x0, P.X + 2, r.y - w, r.y + w, 0, L.h).subtract(c.extrude(L.pocketB + 1).translate([0, 0, -1])).add(T.sum(up))
  if (r.kind === 'open') { const px = .42, t = r.name.split(' '), k = Math.ceil(t.length / 2 + .01), two = t.length > 2 ? [t.slice(0, 2).join(' '), t.slice(2).join(' ')] : t; q = q.subtract(T.flat(two.flatMap((s, i) => shift(textPolys(s, px), D.left + 1, r.y + (i ? -3.35 : .15))), 1, L.h - .5)) }
  return q }
/** the post at the left of a bar, with the nose that feels the drum. early: the wedge, which goes in first and turns the drum straight */
function nose(T, D, y, early = 0) { const { L } = D, z = D.zD - D.zB, x = D.post - (early ? 2.2 : 0), tip = D.xD - D.dr - L.near + early, w = 1.5
  return T.sum([T.box(x - 3.4, x, y - 3.4, y + 3.4, L.h - .1, z + 1.6), T.alongY(early ? [[x - .1, z + 1.6], [x - .1, z - 3.2], [tip, z - .35], [tip, z + .35]] : [[x - .1, z + 1.1], [x - .1, z - 3.2], [tip, z - .9], [tip, z + .8], [tip - .4, z + 1.1]], y - w, y + w)]) }
export function partT(T, D, S = REST) { const { L, P } = D, { rect, box } = T, sp = S.spine.T, x1 = P.X + 2, a = [], z = [], w = L.bar / 2, xs = D.xs + sp, bars = P.T.map(r => { const d = at0(S, 'T', r.i); z.push(...shift(spring(T, D, 'T', D.xs - x1, sp - d), x1 + d, r.y)); return rowBar(T, D, r).translate([d, 0, 0]) })
  const V0 = P.V[0].y, V2 = P.V[2].y, y0 = P.T[0].y - w, y1 = D.align + w; a.push(rect(xs, xs + 6, y0, V0 - 5.4), rect(xs, xs + 6, V2 + 5.4, y1), rect(xs + 13.5, xs + 19.5, V0 - 12.6, V2 + 12.6), rect(xs, xs + 19.5, V0 - 12.6, V0 - 5.4), rect(xs, xs + 19.5, V2 + 5.4, V2 + 12.6), rect(D.left + 1.5 + sp, xs + 1, D.align - w, D.align + w))
  let q = T.sheet(a, [], L.h).subtract(carve(T, D, { y: D.align }).extrude(L.pocket + 1).translate([sp, 0, -1])).add(nose(T, D, D.align, .5).translate([sp, 0, 0]))
  return T.sum([q, T.flat(z, L.springH), ...bars, tower(T, D, D.pinT + sp, D.yR, D.zB, 3, 5)]).translate([0, 0, D.zB]) }
export function partV(T, D, S = REST) { const { L, P } = D, { rect, box } = T, sp = S.spine.V, x1 = P.X + 2, z = [], xs = D.xs + sp, w = L.bar / 2, bars = P.V.map(r => { const d = at0(S, 'V', r.i); z.push(...shift(spring(T, D, 'V', D.xs - x1, sp - d), x1 + d, r.y)); return rowBar(T, D, r).translate([d, 0, 0]) })
  return T.sum([T.sheet([rect(xs, xs + 6, P.V[0].y - w, P.V[2].y + w)], [], L.h), T.flat(z, L.springH), ...bars, tower(T, D, D.pinV + sp, D.yR, D.zB, 2.6, 5)]).translate([0, 0, D.zB]) }
/** one word bar, at rest, on the bed */
export function wordBar(T, D, v) { const { L, P } = D, { rect, C } = T, x = P.colX(v), h = D.word, cut = [], keep = [], px = .68
  for (const r of P.rows) { const w = D.S.wordWall(r)(v); if (w) { cut.push(rect(x - (r.comb === 'V' ? h + 1 : 3.5), x + 3.5, r.y - L.s - 1.4, r.y + 2)); keep.push(rect(Math.max(w[0], x - 3.6), Math.min(w[1], x + 3.6), w[2], w[3])) } }
  const c = C.union(cut.map(p => new C([p]))).subtract(C.union(keep.map(p => new C([p])))), txt = textPolys(D.m.creatures[v], px).map(q => q.map(([u, t]) => [x + 3.5 * px - t, 2 + u]))
  return T.box(x - h, x + h, -4, P.Y + 1.5, 0, L.h).subtract(c.extrude(L.pocket + 1).translate([0, 0, -1])).subtract(T.flat(txt, 1, L.h - .5)) }
export function partC(T, D, S = REST) { const { L, P } = D, { rect, box, C } = T, sp = S.spine.C, y1 = P.Y + 1.5, z = [], bars = D.m.creatures.map((_, v) => { const d = at0(S, 'C', v); z.push(...shift(turnY(spring(T, D, 'C', D.ysC - y1, sp - d)), P.colX(v), y1 + d)); return wordBar(T, D, v).translate([0, d, 0]) })
  const place = P.T.filter(r => r.kind === 'open' && !r.ask), y0 = place[0].y - 11, xm = P.X / 2, keep = place.map(r => { const [a, b, u0, u1] = D.S.latchWall(r), e = L.wedge; return [[a, u0 + 1.3], [a + e, u0], [b, u0], [b, u1], [a, u1]] })
  const hollow = new C([rect(xm - 3.2, xm + 3.2, y0 + 1.2, P.Y + 1)]).subtract(C.union(keep.map(p => new C([p])))) // the latch: a stiff finger in the middle
  const latch = box(xm - 3.75, xm + 3.75, y0, D.ysC + 1, 0, L.h).subtract(hollow.extrude(L.pocket + 1).translate([0, 0, -1])).translate([0, sp, 0])
  return T.sum([T.sheet([rect(-7, P.X + 7, D.ysC + sp, D.ysC + 6 + sp)], [], L.h), T.flat(z, L.springH), ...bars, latch, T.M.cylinder(D.zP + 2.4 - D.zC, 2, 2, 28).translate([xm, D.pinC + sp, 0])]).translate([0, 0, D.zC]) }

/** a gear outline with a little play between the teeth */
function gear(T, D) { const { teeth: n, mod } = D, rp = D.rg, rb = rp * Math.cos(Math.PI / 9), ra = rp + mod * .95, rf = rp - mod * 1.2, inv = a => Math.tan(a) - a, half = Math.PI / (2 * n) - .16 / rp + inv(Math.PI / 9), pts = []
  for (let i = 0; i < n; i++) { const c = 2 * Math.PI * i / n, f = r => half - inv(Math.acos(Math.min(1, rb / r))), rs = [Math.max(rb, rf), rp - .8, rp, rp + .9, ra]; for (const [r, s] of [[rf, -1], ...rs.map(r => [r, -1]), ...[...rs].reverse().map(r => [r, 1]), [rf, 1]]) { const a = c + s * f(Math.max(r, rb)); pts.push([r * Math.cos(a), r * Math.sin(a)]) } }
  return new T.C([pts]) }
export const LUG = [[0, 50], [180, 30]], DROP = { side: 134, top: 210, crank: 210 } // two ears of different width on every axle; a wheel goes over them only at this crank angle, and is held down at all others. At these angles its spines are home and no spring is stretched
const wedge = (T, r, a, w) => new T.C([[[0, 0], ...Array.from({ length: 13 }, (_, i) => { const t = (a + w * (i / 12 - .5)) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)] })]])
const dotOn = T => (r, q) => T.M.cylinder(2, 1.2, 1.2, 20).translate([r * Math.cos(q * Math.PI / 180), r * Math.sin(q * Math.PI / 180), 5.2]) // marks: when the crank wheel goes on, the dots of neighbours look at each other
const bore = (T, D, a) => T.sum([T.M.cylinder(20, 4.5 + D.L.fit, 4.5 + D.L.fit, 40).translate([0, 0, -5]), ...LUG.map(([c, w]) => wedge(T, 7.4, c + a, w + 8).extrude(20).translate([0, 0, -5]))])
/** middle line of a groove, seen from the wheel. where: direction of the pin from the axle, r0: its distance when the spine is at 0; pulling brings it nearer */
export const groove = (D, k, r0, where) => Array.from({ length: 720 }, (_, i) => { const a = i / 2, r = r0 - camAt(D.L, k, a), t = (where - a) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)] })
/** a cam wheel, at crank angle a, at the origin with its underside at 0. which: 'side' drives T and V, 'top' drives S and C */
export function camWheel(T, D, which, a = 0) { const { M, C } = T, dot = dotOn(T), side = which === 'side', tracks = side ? [['V', D.xR - D.pinV, 180], ['T', D.xR - D.pinT, 180]] : [['C', D.yT - D.pinC, 270], ['S', D.yT - D.pinS, 270]], cuts = []
  for (const [k, r0, w] of tracks) { const q = groove(D, k, r0, w), n = q.length, off = d => q.map((_, i) => { const [a, b] = q[(i + n - 1) % n], [x, y] = q[(i + 1) % n], l = Math.hypot(x - a, y - b); return [q[i][0] + d * (y - b) / l, q[i][1] - d * (x - a) / l] }); const [big, small] = [new C([off(2.2)]), new C([off(-2.2)])].sort((a, b) => b.area() - a.area()); cuts.push(big.subtract(small).extrude(3.1).translate([0, 0, -.1])) }
  return gear(T, D).extrude(6).rotate([0, 0, D.toothTurn[which]]).subtract(T.sum([...cuts, bore(T, D, -DROP[which]), dot(D.rg - 3.6, D.mark[which])])).rotate([0, 0, a]) }
export function crankWheel(T, D, a = 0) { const dot = dotOn(T); return gear(T, D).extrude(6).rotate([0, 0, D.toothTurn.crank]).subtract(bore(T, D, DROP.crank)).subtract(T.sum(D.mark.crank.map(q => dot(D.rg - 5, q)))).add(T.M.cylinder(30, 6, 5, 40).translate([D.rg - 11, 0, 5.9])).rotate([0, 0, -a]) }
/** the chance drum at position k: at every place of the wheel a hole for each bar that may move */
export function drum(T, D, k = 0) { const { L, P } = D, { M } = T, n = D.m.drum.length, cuts = [], r = D.dr, e = L.lead, hole = (pts, y, w, i) => T.alongY(pts, y - w, y + w).rotate([0, -i * 360 / n, 0])
  for (let i = 0; i < n; i++) { for (const q of P.T) if (P.hole(i, q)) cuts.push(hole([[-r - 1, 1.1 + e + .5], [-r + .6, 1.1 + e], [-r + L.sT - L.near + .1, 1.1 + e], [-r + L.sT - L.near + .1, -.9 - e], [-r - 1, -3.6]], q.y, 1.5 + L.mouth, i))
    cuts.push(hole([[-r - 1, 2.2], [-r + 6.2, .35 + .1], [-r + 6.2, -.35 - .1], [-r - 1, -3.9]], D.align, 1.5 + L.mouth, i)) }
  const [y0, y1] = D.drum; return M.cylinder(y1 - y0, r, r, 96).rotate([-90, 0, 0]).translate([0, y0, 0]).subtract(T.cylY(0, y0 - 1, 0, 4, y1 - y0 + 2)).subtract(T.sum(cuts)).rotate([0, k * 360 / n, 0]) }

export function board(T, D) { const { L, P } = D, { box, sum, M } = T, f = L.floor, { X, Y } = P, [x0, x1, y0, y1] = D.box, zb = D.zB - .15, zc = D.zC - .15, g = L.fit, a = [box(x0, x1, y0, y1, 0, f)], w = L.row / 2 - L.bar / 2 - g, edge = D.half + g
  const gaps = Array.from({ length: P.R }, (_, i) => i * L.row), gate = (x, h, top, ys) => { for (const y of ys) a.push(box(x - h, x + h, y - w, y + w, f - .1, top)) }, wall = (u, v, s0 = -4, s1 = Y + 1) => { if (v - u > .8) a.push(box(u, v, s0, s1, f - .1, zb)) }
  // walls beside the sleds, with a post in every gap between the bars of level B
  const mid = [], C = j => P.sledX(j); for (let j = 0; j <= P.S; j++) { const u = j ? C(j - 1) + edge : C(0) - edge - 1.6, v = j < P.S ? C(j) - edge : C(P.S - 1) + edge + 1.6; wall(u, v); mid.push([(u + v) / 2, Math.min((v - u) / 2, .85)]) }
  for (const [x, h] of mid) gate(x, h, D.zB + L.h, gaps); for (const x of [D.left + 24.5]) gate(x, 1.2, D.zB + L.h, [...gaps.filter(y => !P.V.some(r => Math.abs(r.y - y) < 6) || y === P.V[0].y - L.row / 2 || y === P.V[2].y + L.row / 2), Y + L.row])
  gate(mid.at(-1)[0], mid.at(-1)[1], D.zB + L.h, [Y + L.row])
  for (const [u, v] of [[D.left + 3, D.left + 5], [D.post - 2, D.post], [-9, -7]]) wall(u, v, -.5, Y + L.row); wall(X + 3, X + 5, -.5, Y + L.row); for (const u of [D.xs + 1, D.xs + 15.5]) wall(u, u + 3, 0, Y + L.row); wall(D.xs + 22, D.xs + 24, D.yR - 24, D.yR + 24) // what the bars and spines of level B lie on
  // strips that hold the pegs; stakes between the word bars, through a slit in each sled; the comb at the foot of the word bars
  for (let j = 0; j < P.S; j++) { for (const b of [1, 2]) { const q = D.S.track(b), x = C(j) + P.lane[b], h = L.q / 2 - 1 - L.hold; a.push(T.flat([[[x - h, q.from], [x + h, q.from], [x + h, q.to - .8], [x + .1, q.to], [x - .1, q.to], [x - h, q.to - .8]]], D.ground + .1, f - .1)) } for (const y of D.stakes) a.push(box(C(j) - .95, C(j) + .95, y - w, y + w, f - .1, D.zC + L.h - .6)) }
  a.push(box(-1, X + 1, -6.2, -4.3, f - .1, D.zC + L.h), box(-1, X + 1, -4.4, -.35, f - .1, zc)); const cut = v => P.colX(v) + (L.col / 2); for (let v = -1; v < P.C; v++) { const l = v < 0 ? -9 : P.colX(v) + D.word + g, r = v + 1 < P.C ? P.colX(v + 1) - D.word - g : l + 2; a.push(box(v < 0 ? r - 2 : l, r, -4.4, -.35, zc - .1, D.zC + L.h - .6)) }
  for (const [x, h] of mid.slice(0, 5)) if (x < 1 || x > X - 1 || Math.abs(x - X / 2) > 9) gate(x, h, D.zC + L.h - .6, D.stakes)
  a.push(box(D.left - 2, D.left - .35, -.5, Y + L.row, f - .1, D.zB + L.h), box(-6.4, -4.35, P.V[0].y - 4, P.V[2].y + 4, f - .1, D.zB + L.h)) // walls behind level B
  a.push(box(-9, -2.6, D.ysC - 2, D.ysC + 15, f - .1, zc), box(X + 2.6, X + 9, D.ysC - 2, D.ysC + 15, f - .1, zc), box(-9, -7 - g, D.ysC - 2, D.ysC + 15, f - .1, D.zC + L.h), box(X + 7 + g, X + 9, D.ysC - 2, D.ysC + 15, f - .1, D.zC + L.h)) // rails of comb C
  a.push(box(-1, 1 - g, D.ysS - 4, D.ysS + 22, f - .1, D.zA + L.h), box(X - 1 + g, X + 1, D.ysS - 4, D.ysS + 22, f - .1, D.zA + L.h)) // rails of comb S
  for (const [y, s] of [[D.drum[0] + 2.5, 2], [D.drum[1] - 2.5, 2]]) a.push(box(D.xD - D.dr - 3, D.xD + D.dr + 2.6, y - s, y + s, f - .1, D.zD + 1).subtract(T.cylY(D.xD, y - 9, D.zD, (D.dr + g) * 1.012, 18)).subtract(box(D.xD - D.dr - g, D.xD + D.dr + g, y - 9, y + 9, D.zD, 99))) // cradles of the drum
  for (const [x, y, turn] of [[D.xR, D.yR, 0], [D.xT, D.yT, 0], [D.xW, D.yW, 0]]) a.push(M.cylinder(D.zP - f, 6.4, 6.4, 48).translate([x, y, f - .1]), M.cylinder(12, 4.5, 4.5, 40).translate([x, y, D.zP - .2]), T.sum(LUG.map(([c, w]) => M.cylinder(2.4, 4.4, 7, 40).add(M.cylinder(1.2, 7, 7, 40).translate([0, 0, 2.3])).intersect(wedge(T, 12, c, w).extrude(9)))).translate([x, y, D.zP + 6.4]))
  for (const [x, y] of [[D.xR, D.yR - 40], [D.xR, D.yR + 40], [D.xT - 45, D.yT], [D.xT + 45, D.yT], [D.xW + 27, D.yW + 27], [D.xW, D.yW + 38], [D.xW + 19, D.yW - 33]]) a.push(M.cylinder(D.zP - .2 - f, 6, 4, 32).translate([x, y, f - .1])) // rests under the rims: a hand leans on the crank
  return sum(a) }

// ---------------------------------------------------------------- lists for the app and for print files
/** the board in two tiles, because it is longer than the bed. They meet under the springs of combs T and V, where nothing slides on the board. Four dovetails; the right tile is lowered onto the left one, or the other way round */
export function boardTiles(T, D) { const { L, P, box } = { ...D, ...T }, x = P.X + 15, [, , y0, y1] = D.box, whole = board(T, D), tabs = e => T.flat([.12, .37, .63, .88].map(q => { const y = y0 + (y1 - y0) * q; return [[x + .5, y - 4 - e], [x + .5, y + 4 + e], [x - 8 - e, y + 7 + e], [x - 8 - e, y - 7 - e]] }), 99, -9)
  const right = box(x, 999, -999, 999, -99, 999); return [whole.subtract(right.translate([-L.fit / 2, 0, 0])).subtract(tabs(L.fit)), whole.intersect(right).add(tabs(0).intersect(box(-999, 999, -999, 999, 0, L.floor)))] }
/** the ten prints, in real size. `solid` lies at its own height 0, `at` puts it in the machine, `lay` turns it for the bed */
export function attendParts(T, m, o = {}) { const D = dimsOf(m, o), k = D.L.scale, low = (q, z) => q.translate([0, 0, -z]), add = (id, name, group, solid, at, o = {}) => ({ id, name, group, qty: 1, solid: solid.scale([k, k, k]), at: at.map(v => v * k), ...o }), [left, right] = boardTiles(T, D)
  return [add('base left', 'Board, left tile', 'frame', left, [0, 0, 0]), add('base right', 'Board, right tile', 'frame', right, [0, 0, 0]), add('S', 'Comb S: four sleds, the memory', 'moving', low(partS(T, D), D.zA), [0, 0, D.zA], { comb: 'S' }), add('T', 'Comb T: places and questions', 'weights', low(partT(T, D), D.zB), [0, 0, D.zB], { comb: 'T' }),
    add('V', 'Comb V: reads the pegs', 'moving', low(partV(T, D), D.zB), [0, 0, D.zB], { comb: 'V' }), add('C', 'Comb C: creatures', 'register', low(partC(T, D), D.zC), [0, 0, D.zC], { comb: 'C' }), add('cam side', 'Cam wheel for T and V', 'frame', camWheel(T, D, 'side'), [D.xR, D.yR, D.zP], { lay: '-z' }),
    add('cam top', 'Cam wheel for S and C', 'frame', camWheel(T, D, 'top'), [D.xT, D.yT, D.zP], { lay: '-z' }), add('crank', 'Crank wheel', 'keys', crankWheel(T, D), [D.xW, D.yW, D.zP]), add('drum', 'Chance drum', 'keys', drum(T, D), [D.xD, 0, D.zD], { lay: '-y' })] }
/** the same machine cut into pieces that move as one, for a moving picture: every bar, spine, peg, spring and wheel on its own. Springs have `axis` and `len`: they stretch from their first end */
export function attendPieces(T, m, o = {}) { const D = dimsOf(m, o), { L, P } = D, big = L.scale, out = [], low = (q, z) => q.translate([0, 0, -z]), add = (id, solid, at, group, more = {}) => { if (more.len) more.len *= big; out.push({ id, solid: solid.scale([big, big, big]), at: at.map(v => v * big), group, ...more }) }, all = attendParts(T, m, o)
  for (const p of all) if (!p.comb) out.push({ id: p.id, solid: p.solid, at: p.at, group: p.group })
  const z = { S: D.zA, T: D.zB, V: D.zB, C: D.zC }, only = (k, whole, bars, wide) => { const y1 = P.Y + 1.5, x1 = P.X + 2, tall = k === 'S' || k === 'C', cut = tall ? T.box(-99, 299, (k === 'S' ? D.ysS : D.ysC), 299, -9, 99) : T.box(D.xs, 299, -99, 299, -9, 99); return whole.intersect(cut) }
  const S0 = low(partS(T, D, REST, 'sleds'), D.zA), T0 = low(partT(T, D), D.zB), V0 = low(partV(T, D), D.zB), C0 = low(partC(T, D), D.zC), w = L.row / 2
  add('S spine', only('S', S0), [0, 0, z.S], 'moving'); add('V spine', only('V', V0), [0, 0, z.V], 'moving'); const fine = T.box(-99, 299, D.align - w, D.align + w, -9, 99); add('T spine', T.sum([only('T', T0), T0.intersect(fine)]), [0, 0, z.T], 'weights')
  const finger = T.box(P.X / 2 - 4, P.X / 2 + 4, 0, D.ysC + 1, -9, 99); add('C spine', T.sum([only('C', C0), C0.intersect(finger)]), [0, 0, z.C], 'register')
  for (let j = 0; j < P.S; j++) { add('S' + j, S0.intersect(T.box(P.sledX(j) - L.col, P.sledX(j) + L.col, -9, P.Y + 1.5, -9, 99)), [0, 0, z.S], 'moving'); for (const b of [1, 2]) add(`peg ${j} ${b}`, low(pegAt(T, D, j, b, { ...REST, pegs: Array(P.S).fill([0, 0]) }), D.zA), [0, 0, z.S], 'keys') }
  for (const r of P.rows) add(r.comb + r.i, rowBar(T, D, r), [0, 0, z[r.comb]], r.comb === 'T' ? 'weights' : 'moving', { word: r.name }); m.creatures.forEach((c, v) => add('C' + v, wordBar(T, D, v), [0, 0, z.C], 'register', { word: c }))
  const wire = (k, i, len, at, axis) => { const f = spring(T, D, k, len, 0); add(`${k}${i} spring`, T.flat(axis === 'x' ? f : turnY(f), L.springH), at, 'spring', { axis, len }) }
  for (const r of P.rows) wire(r.comb, r.i, D.xs - P.X - 2, [P.X + 2, r.y, z[r.comb]], 'x'); for (let j = 0; j < P.S; j++) wire('S', j, D.ysS - P.Y - 1.5, [P.sledX(j), P.Y + 1.5, z.S], 'y'); m.creatures.forEach((_, v) => wire('C', v, D.ysC - P.Y - 1.5, [P.colX(v), P.Y + 1.5, z.C], 'y')); return out }
/** where a piece (or a whole part) stands now: [x, y, z, turn about x, turn about y, turn about z, stretch], mm and degrees: first stretch along `axis` (1 for all but springs), then turn about the origin of the solid, then move to x, y, z.
 *  It works for the ids of attendPieces and of attendParts; a whole comb goes with its spine */
export function place(part, sim) { const [x, y, z] = part.at, [k, i, b] = part.id.split(' '), a = ((sim.angle % 360) + 360) % 360, still = [x, y, z, 0, 0, 0, 1], big = sim.L.scale, along = (c, d) => c === 'S' || c === 'C' ? [x, y + d * big, z, 0, 0, 0, 1] : [x + d * big, y, z, 0, 0, 0, 1]
  if (k === 'base') return still; if (k === 'cam') return [x, y, z, 0, 0, a, 1]; if (k === 'crank') return [x, y, z, 0, 0, -a, 1]; if (k === 'drum') return [x, y, z, 0, sim.drum * 360 / sim.m.drum.length, 0, 1]
  if (k === 'peg') return [x + sim.pegs[i][b - 1] * big, y + sim.pos.S[i] * big, z, 0, 0, 0, 1]; const c = k[0], n = k.slice(1); if (!'STVC'.includes(c)) return still
  if (!n) return along(c, sim.spine[c]); const d = sim.pos[c][+n], q = along(c, d); if (i === 'spring') q[6] = (part.len + (sim.spine[c] - d) * big) / part.len; return q }
/** The gauge: print it first, with the settings meant for the machine. Six pairs of slots, with .15 to .4 mm of air on each side of the bar, and one bar with a tooth to try in them; beside them six feet like those of the pegs, printed in place.
 *  The right `fit` is the smallest number at which the bar falls through by its own weight in the upper slot and the foot can be pushed over with a fingertip. Above .3 the simulated machine starts to go wrong: then the printer should be set up better instead. */
export const FITS = [.15, .2, .25, .3, .35, .4]
export function gaugeParts(T, o = {}) { const L = { ...AT, ...o }, big = L.scale; for (const k of ['bar', 'h', 'tooth', 'toothH']) L[k] *= big; const { box, sum } = T, w = L.bar / 2, a = [box(0, 96, 0, 44, 0, 1.6)], cut = [], feet = [], txt = []
  FITS.forEach((g, i) => { const x = 8 + i * 16, h = w + g; a.push(box(x - h - 1.6, x - h, 0, 25, 1.5, 1.6 + L.h), box(x + h, x + h + 1.6, 0, 25, 1.5, 1.6 + L.h), box(x - 7, x + 7, 27, 44, 1.5, 1.6 + L.h)); const y0 = 34, y1 = 38
    const foot = (e, x0, x1, u = 0) => T.M.hull([box(x0, x1, y0 - e, y1 + e, -u, 1.6 + L.h + u), box(x0, x1, y0 - 1 - e, y1 + 1 + e, 3.1, 3.3)]); cut.push(foot(g + .05, x - 5.2, x + 5.2, .01)); feet.push(foot(0, x - 4.7, x - .3)); txt.push(...shift(textPolys(String(Math.round(g * 100)), .5), x - 2.4, 28)) })
  const plate = sum(a).subtract(sum(cut)).subtract(T.flat(txt, 1, 1.6 + L.h - .5)), bar = box(0, 40, -w, w, 0, L.h).add(box(18, 22, -L.tooth / 2, L.tooth / 2, L.h - .1, L.h + L.toothH))
  return [{ id: 'gauge', name: 'Gauge: slots and feet', group: 'frame', qty: 1, solid: plate.add(sum(feet)), at: [0, 0, 0] }, { id: 'gauge bar', name: 'Gauge: bar', group: 'weights', qty: 1, solid: bar, at: [28, -8, 0] }] }
/** Every place where two surfaces decide the result, in real mm: what the drawing leaves (`room`), and what errors can take. e: surface (each face off by this), side (each part off sideways), tilt (degrees), all at their worst at once; `likely` adds them as independent errors, root of the sum of squares.
 *  soft: running out of room pushes a part aside and costs force, it does not change the line at once */
export function interfaces(m, o = {}, e = { surface: .2, side: .3, tilt: .5 }) { const D = dimsOf(m, o), { L, S, P } = D, t = L.tooth / 2, out = [], add = (name, room, faces, sides, more = 0, soft = false) => { const all = [...Array(faces).fill(e.surface), ...Array(sides).fill(e.side), ...(more ? [more] : [])], worst = all.reduce((a, b) => a + b, 0), likely = Math.hypot(...all); out.push({ name, room: room * L.scale, worst: room * L.scale - worst, likely: room * L.scale - likely, soft }) }
  const v0 = -L.midV + t + L.clear, v1 = -L.midV - t + L.q + L.clear, lean = 16 * L.scale * Math.sin(e.tilt * Math.PI / 180)
  add('a sled at home stands clear of the walls of comb T', L.wall, 3, 1); add('a wall that is out of the way lets the tooth of a sled pass', L.midT - L.latch, 3, 1); add('a wall that is in the way covers the tooth of a sled', L.sT - L.midT, 3, 1)
  add('a peg runs past the feelers of comb V', L.clear, 3, 1, L.hold * L.scale); add('a feeler at rest stands clear of the pegs on its other side', 2 * L.lane - L.q - 2 - L.clear - L.feel, 3, 1, L.hold * L.scale); add('a creature at home stands clear of combs T and V', L.open, 3, 1); add('a peg at 0 is read as 0 by comb C', L.grip * -1 + t - v0, 4, 2, L.hold * L.scale); add('a peg at 1 is read as 1 by comb C', v1 - (L.grip - t), 4, 2, L.hold * L.scale)
  add('the last creature stops an opening within reach of the latch', L.latch + L.wedge - L.lockT, 3, 1); add('the chosen opening stands beyond the latch', L.sT - L.latch - L.latchW - 1, 3, 1)
  add('a nose meets its hole, along the drum', L.mouth, 3, 1, lean); add('a nose meets its hole, around the drum', L.lead, 3, 0, lean)
  add('the slot of a peg gives way to the fork', L.end, 3, 1, 0, true); add('a peg finds the right side of its strip', L.hold, 2, 1, 0, true); return out }
/** the steepest slopes, and the friction at which a pushed part would lock on them: 90 degrees less the slope is twice the friction angle */
export function slopes(m, o = {}) { const D = dimsOf(m, o), { L, S } = D, lock = a => Math.tan((90 - a) / 2 * Math.PI / 180), F = S.fork(1), out = [['fork against peg', Math.atan((F.wide + .5 - F.slim) / (F.y1 - F.y0)) * 180 / Math.PI]]
  for (const k of 'STVC') { const r0 = { S: Math.abs(D.yT - D.pinS), C: Math.abs(D.yT - D.pinC), T: Math.abs(D.xR - D.pinT), V: Math.abs(D.xR - D.pinV) }[k]; let a = 0; for (let i = 0; i < 360; i += .5) { const r = r0 - camAt(L, k, i), d = (camAt(L, k, i + .5) - camAt(L, k, i)) / (.5 * Math.PI / 180); a = Math.max(a, Math.atan(Math.abs(d / r)) * 180 / Math.PI) } out.push([`cam track of comb ${k}`, a]) }
  return out.map(([name, slope]) => ({ name, slope, locks: lock(slope) })) }
