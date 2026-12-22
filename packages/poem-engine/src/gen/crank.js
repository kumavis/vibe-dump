// A crank for the three-comb machine: it chooses, writes the choice into its own memory and goes on, with no wheels of numbers and no electronics.
// Everything is the same crossing as in locks.js: a tooth of the lower bar in a pocket of the upper bar. New here are two pocket shapes that hold (a latch) and one that writes.
//
//   level A (bottom): registers and noise bars, along y, all on one spine
//   level B: hidden bars H (along x); below them, across the long tails of A and C: code bars D, gate bars G and one door bar
//   level C (top): word bars, along y
//
// One turn: pull B, pull C, shut the door on C, release C, release B, open the gates of the registers this word may write (they fall back to 0), set the
// code bars from the word, pull A (it copies the code), shut the gates, release A, release the code bars, open the door. Register 0 takes every word, so its
// gate also holds the noise bars. No spine stays pulled for more than three of the twelve moves; the latches do the holding.
import { LOCK, pocketRects } from './locks.js'
import { rngOf } from '../poet.js'
import { textPolys } from './font.js'

/** over2: how far a spine presses its bars back against the wall behind them; mid: how far a bar must go before another bar notices;
 *  thin: teeth that have to fit a latch; stiff: leaf of the gate springs, which must overcome the friction of the bars they hold; c1..c4: clearances around them, each with room for the play of every bar that came before */
export const CRANK = { ...LOCK, over2: .6, mid: 1.4, thin: .9, stiff: .6, c1: .3, c2: .85, c3: .45, c4: .9 }

/** half size of the tooth of the lower bar, along u and w */
export const toothOf = (L, kind) => kind === 'write' || kind === 'gate' || kind === 'hold' ? [L.tooth / 2, L.thin / 2] : kind === 'door' ? [L.thin / 2, L.tooth / 2] : [L.tooth / 2, L.tooth / 2]
/** Pockets, in the frame of the upper bar (its own motion is +u); the tooth of the lower bar stands at w = -stroke/2 at rest and +stroke/2 when moved.
 *  open, not1, not0: the weights of locks.js   read: the lower bar moves only if the upper bar is at rest   write: once the upper bar has moved, the lower bar is stuck where it is
 *  gate: the lower bar is stuck until the upper bar has moved   hold: the same for a gate without a spring, which follows its spine all the way   door: once the lower bar has moved, the upper bar is stuck where it is */
export function rects(L, kind) {
  const s = L.stroke, [a, b] = toothOf(L, kind), r = a + L.slack, w = s / 2 + b + L.slack + L.over, u = -s - a - L.over, back = r + L.back, stop = s / 2 + b + L.over
  if (kind === 'open') return pocketRects(L, 0)
  if (kind === 'not1') return [[-r, back, -w, w], [u, back, -w, b]] // the lane ends half way between a tooth at rest and one that has moved (locks.js ends it at 0, which leaves less room for a bar that creeps)
  if (kind === 'not0') return [[-r, back, -w, w], [u, back, -b, w]]
  if (kind === 'read') return [[-(L.mid + a), back, -w, w], [u, back, -w, -s / 2 + b + L.slack]]
  if (kind === 'write') return [[-(L.mid + a), back, -w, stop], [u, back, -w, -s / 2 + b + L.c1], [u, back, s / 2 - b - L.c4, stop]]
  if (kind === 'gate') return [[u - L.back, -L.mid + a, -w, stop], [u - L.back, back, -w, -s / 2 + b + L.c2], [u - L.back, back, s / 2 - b - L.c3, stop]]
  if (kind === 'hold') return [[-L.pull - a - .3, -L.mid + a, -w, stop], [-L.pull - a - .3, a + L.over2 + .3, -w, -s / 2 + b + L.c2], [-L.pull - a - .3, a + L.over2 + .3, s / 2 - b - L.c3, stop]]
  if (kind === 'door') return [[u, back, -w, -s / 2 + b + L.slack], [-a - L.c2, back, -w, w], [u, -s + a + L.c3, -w, w]]
  throw new Error('no such pocket ' + kind)
}

/** what the machine has: which bar crosses which, and how */
export function crankPlan(m) {
  const V = m.V, regs = m.regs.map((r, k) => ({ ...r, k, set: new Set(r.writes) })), cols = [] // columns of level A
  for (const r of regs) for (let j = 0; j < r.bits; j++) cols.push({ reg: r.k, code: r.tap + j })
  for (let j = 0; j < m.noise; j++) cols.push({ reg: -1, noise: j })
  const X = [], R = cols.length // crossings: [lower comb, index, upper comb, index, pocket]
  for (let i = 0; i < R; i++) for (let h = 0; h < m.H; h++) X.push(['A', i, 'B', h, ['open', 'not1', 'not0'][m.W1[i][h]]])
  for (let h = 0; h < m.H; h++) for (let v = 0; v < V; v++) if (m.W2[h][v]) X.push(['B', h, 'C', v, ['open', 'not1', 'not0'][m.W2[h][v]]])
  cols.forEach((c, i) => { if (c.reg >= 0) X.push(['A', i, 'D', c.code, 'write']); X.push(['A', i, 'G', Math.max(0, c.reg), c.reg > 0 ? 'gate' : 'hold']) })
  for (let v = 0; v < V; v++) { for (let j = 0; j < m.e; j++) if (m.E[v][j]) X.push(['D', j, 'C', v, 'read'])
    for (const r of regs) if (!r.set.has(v)) X.push(['G', r.k, 'C', v, 'read'])
    X.push(['L', 0, 'C', v, 'door']) }
  return { V, R, H: m.H, e: m.e, G: regs.length, regs, cols, X, count: { A: R, B: m.H, C: V, D: m.e, G: regs.length, L: 1 } }
}

// ---------------------------------------------------------------- the cam disc: twelve moves, one after the other
export const MOVES = ['B+', 'C+', 'L+', 'C-', 'B-', 'G+', 'D+', 'A+', 'G-', 'A-', 'D-', 'L-']
/** the same disc for a person who picks: C lets go before the code is read, and the picker holds the word */
export const MOVES_PICK = ['B+', 'C+', 'C-', 'B-', 'G+', 'D+', 'A+', 'G-', 'A-', 'D-']
/** where each spine is at crank angle a (degrees): between -over2 and pull, the door between 0 and stroke. late: degrees each track lags */
export function cam(L, moves = MOVES, share = .72) {
  const step = 360 / moves.length, half = step * share / 2, T = {}
  moves.forEach((q, k) => (T[q[0]] ??= []).push([step * (k + .5), q[1] === '+']))
  const at = (id, a) => { if (!T[id]) return id === 'L' ? 0 : -L.over2; let lift = null; const lo = id === 'L' ? 0 : -L.over2, hi = id === 'L' ? L.stroke : L.pull
    for (const [c, up] of T[id]) { const d = ((a - c + 540) % 360) - 180; if (Math.abs(d) < half) { const t = (d + half) / (2 * half), q = .5 - .5 * Math.cos(Math.PI * t); return lo + (hi - lo) * (up ? q : 1 - q) } }
    let best = 1e9; for (const [c, up] of T[id]) { const d = (((a - c) % 360) + 360) % 360; if (d < best) { best = d; lift = up } } return lift ? hi : lo }
  return { step, half, at, moves, tracks: Object.keys(T) }
}

// ---------------------------------------------------------------- the machine in motion: every bar goes where its spring wants until a pocket wall stops it
const slabs = R => { const us = [...new Set(R.flatMap(r => [r[0], r[1]]))].sort((a, b) => a - b), o = []
  for (let i = 0; i + 1 < us.length; i++) { const c = (us[i] + us[i + 1]) / 2, iv = R.filter(r => r[0] <= c && r[1] >= c).map(r => [r[2], r[3]]).sort((a, b) => a[0] - b[0]), j = []
    for (const v of iv) if (j.length && v[0] <= j.at(-1)[1] + 1e-9) j.at(-1)[1] = Math.max(j.at(-1)[1], v[1]); else j.push([...v]); o.push([us[i], us[i + 1], j]) }
  return o }
const flip = R => R.map(([a, b, c, d]) => [c, d, a, b])
/** a tooth of half size t along p and k along q stands at (p, q) in slabs S: how far can it go along q? null if it does not fit there at all */
function free(S, p, q, t, k) { let lo = -99, hi = 99; if (p - t < S[0][0] - 1e-6 || p + t > S.at(-1)[1] + 1e-6) return null
  for (const [a, b, iv] of S) { if (p + t <= a + 1e-6 || p - t >= b - 1e-6) continue; const v = iv.find(v => q - k >= v[0] - 1e-6 && q + k <= v[1] + 1e-6); if (!v) return null; lo = Math.max(lo, v[0] + k); hi = Math.min(hi, v[1] - k) }
  return [lo, hi] }

export class CrankSim {
  /** o: play (mm sideways, each way), fat (mm added to a tooth), lag (mm a bar may stay short of where its spring wants it), mu (friction where a pressed tooth slides), late {track: degrees}, short {track: mm of lost pull}, pick */
  constructor(m, o = {}) {
    this.m = m; this.o = o; const L = this.L = { ...CRANK, ...o.L }, P = this.P = crankPlan(m), rng = this.rng = o.rng || rngOf(o.seed || 5), play = o.play || 0, fat = (o.fat || 0) / 2
    this.cam = cam(L, o.moves || MOVES); this.shapes = {}
    for (const k of ['open', 'not1', 'not0', 'read', 'write', 'gate', 'hold', 'door']) { const R = rects(L, k); this.shapes[k] = [slabs(flip(R)), slabs(R), ...toothOf(L, k).map(x => x + fat)] } // [upper moves (along u, at w), lower moves (along w, at u)]
    this.pos = {}; this.side = {}; this.at = {}; for (const [k, n] of Object.entries(P.count)) { this.pos[k] = new Float64Array(n); this.side[k] = Float64Array.from({ length: n }, () => (rng() * 2 - 1) * play); this.at[k] = Array.from({ length: n }, () => []) }
    for (const x of P.X) { this.at[x[0]][x[1]].push([x, 0]); this.at[x[2]][x[3]].push([x, 1]) }
    this.noise = new Array(m.noise).fill(0); this.angle = 0; this.jams = []; this.load = {}; this.log = null; this.held = -1
    this.pos.A.fill(0); this.spine = {}; this.set(0) }
  set(a) { for (const k of ['A', 'B', 'C', 'D', 'G', 'L']) this.spine[k] = this.cam.at(k, a - (this.o.late?.[k] || 0)) - (this.o.lost?.[k] || 0) }
  /** the free stretch of one bar around where it is now */
  range(k, i) { let lo = -99, hi = 99; const { pos, side, L } = this, me = pos[k][i]
    for (const [[a, ai, b, bi, kind], up] of this.at[k][i]) { const u = side[a][ai] - pos[b][bi], w = pos[a][ai] - L.stroke / 2 - side[b][bi], [R0, R1, tu, tw] = this.shapes[kind], r = up ? free(R0, w, u, tw, tu) : free(R1, u, w, tu, tw)
      if (!r) { this.jams.push(`${this.angle}°: ${a}${ai} and ${b}${bi} do not fit (${kind})`); return [me, me] }
      if (up) { lo = Math.max(lo, side[a][ai] - r[1]); hi = Math.min(hi, side[a][ai] - r[0]) } else { lo = Math.max(lo, r[0] + L.stroke / 2 + side[b][bi]); hi = Math.min(hi, r[1] + L.stroke / 2 + side[b][bi]) } }
    return [lo, hi] }
  move(k, i) { const { L, o } = this, p = this.pos[k], lag = (o.lag || 0) + (o.mu ? o.mu * (this.load[k + i] || 0) / this.rate(k) : 0); let want = this.spine[k]
    if (k === 'A' && this.P.cols[i].reg < 0 && !this.noise[this.P.cols[i].noise]) want = Math.min(want, L.slack) // the noise disc stands in the way
    if (k === 'C' && this.held === i) want = Math.max(want, L.stroke - .3); const hard = k === 'L' || (k === 'G' && i === 0); if (!hard) want = Math.max(0, want) // the picker's finger, and the wall behind every bar
    if (!hard && Math.abs(want - p[i]) <= lag * (want === 0 && this.spine[k] < -L.over2 / 2 ? 0 : 1)) return false
    if (!hard && lag) want -= Math.sign(want - p[i]) * lag * (want === 0 && this.spine[k] < -L.over2 / 2 ? 0 : 1)
    if (Math.abs(want - p[i]) < 1e-9) return false
    const [lo, hi] = this.range(k, i), q = Math.min(hi, Math.max(lo, want)); if (hard && Math.abs(q - want) > .02) this.jams.push(`${this.angle}°: ${k}${i} is driven but stuck at ${q.toFixed(2)} instead of ${want.toFixed(2)}`)
    const d = Math.abs(q - p[i]) > 1e-9; p[i] = q; return d }
  rate(k) { return k === 'G' ? (this.L.stiff / this.L.leaf) ** 3 : 1 }
  /** which bars press on which: a bar that its spring holds against a pocket wall loads the bar that has the wall (or the tooth). In mm of spring */
  press() { const load = this.load = {}, { pos, side, L } = this; if (!this.o.mu) return
    for (const k of 'ABCDG') for (let i = k === 'G' ? 1 : 0; i < pos[k].length; i++) { const F = (this.spine[k] - pos[k][i]) * this.rate(k), me = pos[k][i], on = []; if (Math.abs(F) < .02 || (F < 0 && me < .01)) continue
      for (const [[a, ai, b, bi, kind], up] of this.at[k][i]) { const u = side[a][ai] - pos[b][bi], w = pos[a][ai] - L.stroke / 2 - side[b][bi], [R0, R1, tu, tw] = this.shapes[kind], q = up ? free(R0, w, u, tw, tu) : free(R1, u, w, tu, tw); if (!q) continue
        const lim = up ? side[a][ai] - q[F > 0 ? 0 : 1] : q[F > 0 ? 1 : 0] + L.stroke / 2 + side[b][bi]; if (Math.abs(lim - me) < .02) on.push(up ? a + ai : b + bi) }
      for (const x of on) load[x] = (load[x] || 0) + Math.abs(F) / on.length } }
  /** turn the crank to an angle in small steps; in each step the bars react in a random order until nothing moves */
  turn(to, step = 1) { const all = Object.entries(this.P.count).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => [k, i]))
    while (this.angle < to - 1e-9) { this.angle = Math.min(to, this.angle + step); this.set(this.angle % 360); this.press(); if (this.jams.length > 20) return
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [all[i], all[j]] = [all[j], all[i]] }
      for (let g = 0; g < 12; g++) { let any = false; for (const [k, i] of all) if (this.move(k, i)) any = true; if (!any) break }
      this.log?.(this) } }
  bit(k) { return Array.from(this.pos[k], x => x > this.L.mid ? 1 : 0) }
  /** what a spine pulls with, N: rate of one spring times its stretch, over all bars */
  force(k, rate) { return k === 'L' ? 0 : Array.from(this.pos[k]).reduce((a, x) => a + rate * this.rate(k) * (this.spine[k] - x), 0) }
}

/** the same machine as arithmetic: state = the code held in every register */
export class CrankPoet {
  constructor(m) { this.m = m; this.P = crankPlan(m); this.start = m.regs.map(() => m.V) }
  inputs(st, noise) { return this.P.cols.map(c => c.reg < 0 ? noise[c.noise] : this.m.E[st[c.reg]][c.code]) }
  step(st, noise) { const { m } = this, x = this.inputs(st, noise), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
    const y = Array.from({ length: m.H }, (_, h) => x.some((q, i) => stops(m.W1[i][h], q)) ? 0 : 1), free = Array.from({ length: m.V }, (_, v) => y.some((q, h) => stops(m.W2[h][v], q)) ? 0 : 1)
    return { x, y, free, words: free.flatMap((f, v) => f ? [v] : []) } }
  next(st, v) { return st.map((q, k) => this.P.regs[k].set.has(v) ? v : q) }
}

/** weights as short strings: a digit per crossing, 0 open, 1 blocks a moved bar, 2 blocks a bar at rest. The last word is the full stop: it has no bar.
 *  When no word bar can move, all code bars and gates are free, so every register falls to 0, and 0 is how a poem starts */
export function unpack(c) { const vocab = c.vocab.split(' '), dig = s => s.split(' ').map(r => [...r].map(Number))
  return { kind: 'crank', vocab, V: vocab.length - 1, H: c.H, e: c.e, noise: c.noise, patterns: c.patterns.map(p => Array.from({ length: c.noise }, (_, j) => p >> j & 1)),
    regs: c.regs.map(r => ({ ...r, writes: r.writes.split(' ').map(w => vocab.indexOf(w)) })), E: dig(c.E), W1: dig(c.W1), W2: dig(c.W2) } }
/** trained as described in docs/crank.md. patterns: which noise bars the disc lets through */
export const TINY = unpack({"vocab":"fox moon sings to .","e":3,"H":6,"noise":1,"patterns":[0,1],"regs":[{"name":"newest word","writes":"fox moon sings to .","tap":0,"bits":3},{"name":"who","writes":"fox moon .","tap":0,"bits":1},{"name":"place","writes":"to .","tap":2,"bits":1}],"E":"011 111 101 001 000","W1":"000000 101021 221001 020100 121200 001002","W2":"1110 0111 1011 1011 1101 0111"})
/** the same poems for a person who picks: no noise bars, sometimes two words are free */
export const TINY_PICK = unpack({"vocab":"fox moon sings to .","e":3,"H":5,"noise":0,"patterns":[0],"regs":[{"name":"newest word","writes":"fox moon sings to .","tap":0,"bits":3},{"name":"who","writes":"fox moon .","tap":0,"bits":1},{"name":"place","writes":"to .","tap":2,"bits":1}],"E":"111 011 001 001 000","W1":"10000 10120 20122 01002 12002","W2":"1110 0111 0011 1101 1011"})
/*BIG*/ // 19 words, turns by itself; and all 27 words, a person picks (tools/sim-crank.mjs train)
export const BIG = unpack({"vocab":"crow fox ghost moon rain snow lost sleeps sings waits calls falls fades burns the no dreams of — .","e":5,"H":20,"noise":3,"patterns":[1,2,4],"regs":[{"name":"newest word","writes":"crow fox ghost moon rain snow lost sleeps sings waits calls falls fades burns the no dreams of — .","tap":0,"bits":5},{"name":"creature","writes":"crow fox ghost . of","tap":0,"bits":3},{"name":"weather","writes":"moon rain snow .","tap":0,"bits":4}],"E":"10000 01000 00100 10010 01010 00110 11110 01011 01101 11101 11101 01101 01101 01101 11111 11100 01100 00001 00111 00000","W1":"00000000000200010001 00000000021120000001 00000000022111020002 00000000000110200121 11122222201100001020 00010000000200001000 00001000000100001000 00000100000110001000 00000010000000000010 00000001000000000010 00000000100000000110 00000000002002200110 10000000000000000000 01000000000000000000 00100000000000000000","W2":"1001001100100000001 0100101110000101000 0010011100000101001 1000000101001100010 0100000001001100000 0010000001010100110 0001000011111000100 0000100111110100110 0000010110001100000 0000000001111111100 1100000011100010011 0111111010111011011 1011111010111110011 1110001101110011011 0001111011100001111 1111111010101100000 0001110011011100010 1110001010110101110 0111000101100110001 0011000000010111011"})
export const BIG_PICK = unpack({"vocab":"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .","e":6,"H":20,"noise":0,"patterns":[0],"regs":[{"name":"newest word","writes":"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .","tap":0,"bits":6},{"name":"creature","writes":"crow frog fox moth ghost cat . of","tap":0,"bits":4},{"name":"weather","writes":"moon rain snow star wind .","tap":0,"bits":5}],"E":"110000 101000 100100 011000 010100 001100 110010 101010 100110 011010 010110 000101 010111 001101 011010 110011 110011 010011 110011 010001 110001 110001 111111 011011 100001 000001 001011 000000","W1":"02220000101022201000 01000020200020211020 01020010200200221000 00201001100201000020 10200000020002201020 10202100000002222011 00020001001002001110 00200001001001000110 00000001001200001120 00000001000010201010 00000000001012000020 00000000000000000111 00000000000010001021 00000001000011000001 00000202020012010020","W2":"111110111111111000011100011 001101111110010110001011001 011001011011101111011111101 000111100001101001000010010 111111000001111111111100100 111111001011101010000111001 111001111110111100010111010 101011001010101110111110011 010100000000111010101011011 000000111110011111100101111 000000111001101011111101100 101010010000001000111111010 111111011100000110001110110 011110101111001110110011000 110100010111111010111011110 100010111111111100110110111 001110010100111010011111011 000000100110000111110101001 001101010011110000101110011 000001011011011000011001110"})
/*END*/
// ---------------------------------------------------------------- the parts
export function crankDims(m, o = {}) {
  const L = { ...CRANK, ...o }, P = crankPlan(m), p = L.pitch, spring = L.legs * L.legPitch + 1.4, D = { L, P, p, spring, spine: 7, X: Math.max(P.R, P.V) * p, Y: m.H * p }
  D.rowD = j => -(j + .5) * p; D.rowG = k => -(m.e + k + .5) * p; D.rowL = -(m.e + P.G + .5) * p
  D.yA = -(m.e + P.G) * p - .7; D.yC = D.rowL - p / 2 - 5       // where the register bars and the word bars end
  D.zA = L.floor + .2; D.zB = D.zA + L.h + L.gap; D.zC = D.zB + L.h + L.gap; D.zP = D.zC + L.h + 1 // zP: underside of the cam disc
  D.xs = D.X + 3 + spring; D.ys = D.Y + 3 + spring; D.xEnd = -4; D.yc = 6
  const q = 10.6, r0 = 20; D.tower = 6; D.xB = D.xs + 4; D.xc = D.xB + 3 * q + r0
  D.reach = { L: r0, G: r0 + q, D: r0 + 2 * q, B: r0 + 3 * q } // how far left of the axle the pins of level B run
  // A and C are pulled in their middle by a lever each: an arm out to the disc would twist them in their guides until they bind
  const lever = (n, dy, r) => { const nose = [n * p / 2, D.ys + D.spine + 4 + D.mid0], pivot = [(nose[0] + D.xc) / 2, nose[1] + dy]; return { nose, pivot, pin: [D.xc, D.yc + r] } }
  D.mid0 = (L.pull - L.over2) / 2; D.lever = { C: lever(P.V, 13, D.reach.B + 12), A: lever(P.R, 0, Math.max(D.reach.B + 29, D.ys + 10 - D.yc)) }
  D.tilt = (k, sp) => { const { nose, pivot } = D.lever[k], a = pivot[0] - nose[0], b = pivot[1] - nose[1]; let f = 0; for (let i = 0; i < 6; i++) f -= (-a * Math.sin(f) - b * Math.cos(f) + b - (sp - D.mid0)) / (-a * Math.cos(f) + b * Math.sin(f)); return f }
  D.follow = (k, sp) => { if (D.reach[k]) return [-D.reach[k] + sp, 0]; const { pivot, pin } = D.lever[k], f = D.tilt(k, sp), x = pin[0] - pivot[0], y = pin[1] - pivot[1]; return [pivot[0] + x * Math.cos(f) - y * Math.sin(f) - D.xc, pivot[1] + x * Math.sin(f) + y * Math.cos(f) - D.yc] }
  D.knob = Math.hypot(D.lever.A.pin[0] - D.xc, D.lever.A.pin[1] - D.yc) + 9; D.disc = D.knob + 5
  D.rail = { B: [D.xs + 4.4, D.xs + 28, (D.yc + 6.5 + D.Y) / 2], D: [D.xs + 4.4, D.xs + 15, -m.e * p + 4.4], G: [D.xs + 4.4, D.xs + 26, -(m.e + P.G) * p + 4.4] }
  D.ring = j => 9 + 6.2 * j; D.yN = D.yC - 12.5 - (m.noise ? D.ring(m.noise - 1) : 0); D.xN = (P.R - m.noise / 2) * p; D.nr = m.noise ? D.ring(m.noise - 1) + 6.5 : 0 // the noise disc: one ring per noise bar
  D.core = D.X > 120 // too big for one cam disc beside it: the combs and latches without arms, see docs/crank.md. The noise bars become a comb of their own, printed corner to corner
  D.box = D.core ? [-7, D.xs + 13, m.noise ? D.yN - 8 : D.yC - 3, D.ys + 13] : [Math.min(-7, D.xN - D.nr), D.xc + D.disc + 1, m.noise ? D.yN - 8 : D.yC - 3, D.lever.C.pivot[1] + 8]
  return D
}
const turnY = ps => ps.map(p => p.map(([u, w]) => [w, u])), shift = (ps, x, y) => ps.map(p => p.map(([a, b]) => [a + x, b + y]))
/** zigzag leaf spring along +u, as in locks.js, at stretch d */
function zigzag(T, L, w, d, t = L.leaf) {
  const { rect } = T, n = L.legs, q = L.legPitch + d / n, hw = w / 2, o = [rect(-.2, .9, -1.4, 1.4)], turn = .9; let u = .7
  for (let i = 0; i <= n; i++) { const top = i % 2 ? -hw : hw, a = i === 0 ? 0 : -top, b = i === n ? 0 : top, u1 = u + (q - L.legPitch); o.push([[u - t / 2, a], [u + t / 2, a], [u1 + t / 2, b], [u1 - t / 2, b]])
    if (i < n) o.push(rect(u1 - t / 2, u1 + L.legPitch + t / 2, Math.min(b, b - Math.sign(b) * turn), Math.max(b, b - Math.sign(b) * turn))); u = u1 + (i < n ? L.legPitch : 0) }
  o.push(rect(u - .3, u + 1.6, -1.4, 1.4)); return o }
const cutter = (T, L, kind) => rects(L, kind).map(q => T.rect(...q))
/** a tower with the pin that runs in the cam disc. z = 0 is the underside of the comb it stands on */
const tower = (T, D, x, y, z, along) => { const h = D.zP - z - .3, a = D.tower / 2, b = 5; return T.sum([along === 'x' ? T.box(x - a, x + a, y - b, y + b, 0, h) : T.box(x - b, x + b, y - a, y + a, 0, h), T.M.cylinder(h + 2.7, 2, 2, 28).translate([x, y, 0])]) }
const REST = { A: [], B: [], C: [], D: [], G: [], L: [0], spine: { A: 0, B: 0, C: 0, D: 0, G: 0, L: 0 } }, at0 = (S, k, i) => S[k]?.[i] || 0

export function partA(T, D, m, S = REST, only = null) { // only: 'registers' or 'noise'
  const { L, P, p } = D, { rect, sheet, box, sum, flat } = T, a = [], z = [], teeth = [], sp = S.spine.A, y1 = D.Y + 3, tooth = (x, y, k) => { const [u, w] = toothOf(L, k); teeth.push(box(x - u, x + u, y - w, y + w, L.h - .1, L.h + L.toothH)) }
  P.cols.forEach((c, i) => { if (only && (only === 'noise') !== (c.reg < 0)) return; const x = (i + .5) * p, d = at0(S, 'A', i), y0 = c.reg < 0 ? D.yN + D.ring(c.noise) - 1.5 : D.yA; a.push(rect(x - L.bar / 2, x + L.bar / 2, y0 + d, y1 + d))
    z.push(...shift(turnY(zigzag(T, L, L.bar + .4, sp - d)), x, y1 + d)); for (let h = 0; h < m.H; h++) tooth(x, (h + .5) * p - L.stroke / 2 + d, 'not1')
    if (c.reg < 0) tooth(x, D.yN + D.ring(c.noise) + d, 'not1'); else tooth(x, D.rowD(c.code) - L.stroke / 2 + d, 'write'); tooth(x, D.rowG(Math.max(0, c.reg)) - L.stroke / 2 + d, 'gate') })
  const y = D.ys + sp, cutX = (P.R - m.noise) * p; a.push(rect(only === 'noise' ? cutX + .3 : -2, only === 'registers' ? cutX - .3 : P.R * p + 2, y - .2, y + D.spine)); if (!D.core) a.push(...jaws(T, D, 'A', sp))
  const q = sheet(a, [], L.h).add(flat(z, L.springH)).add(sum(teeth)); return q
}
/** the hook on a spine that takes the round nose of its lever */
const jaws = (T, D, k, sp) => { const [x, y] = D.lever[k].nose, c = y + sp - D.mid0; return [T.rect(x - 9, x + 4, c + 3.2, c + 7.2), T.rect(x - 9, x - 4.5, c - 4.5, c + 7.2), T.rect(x - 9, x + 4, c - 4.5, c - 3.2)] }
function leverOf(T, D, k, z, sp) { const { nose, pivot, pin } = D.lever[k], { M, C } = T, disc = ([x, y], r) => new C([T.circle(x, y, r, 40)]), hull = (...a) => C.union(a).hull(), f = D.tilt(k, sp) * 180 / Math.PI, neck = [D.X + 6, nose[1] + (pivot[1] - nose[1]) * .3]
  const flat = C.union([disc(nose, 3), hull(disc(nose, 2.3), disc(neck, 2.3)), hull(disc(neck, 2.3), disc(pivot, 7)), hull(disc(pivot, 7), disc(pin, 4))]).subtract(disc(pivot, 3.2))
  return flat.extrude(D.L.h).add(tower(T, D, pin[0], pin[1], z, 'y')).translate([-pivot[0], -pivot[1], 0]).rotate([0, 0, f]).translate([pivot[0], pivot[1], 0]) }
export const leverA = (T, D, m, S = REST) => leverOf(T, D, 'A', D.zA, S.spine.A), leverC = (T, D, m, S = REST) => leverOf(T, D, 'C', D.zC, S.spine.C)
/** B, D and G: bars along x. rows: [y, pockets [[column, kind]], teeth [word]] */
function sideways(T, D, S, k, rows, reach) {
  const { L, p } = D, { rect, sheet, box, sum, flat } = T, a = [], z = [], teeth = [], cut = [], sp = S.spine[k], x1 = D.X + 3
  rows.forEach(([y, pockets, words], i) => { const d = at0(S, k, i); a.push(rect(D.xEnd + d, x1 + d, y - L.bar / 2, y + L.bar / 2)); if (k === 'G' && i === 0) a.push(rect(x1 + d - 1, D.xs + sp + 1, y - L.bar / 2, y + L.bar / 2)); else z.push(...shift(zigzag(T, L, L.bar + .4, sp - d, k === 'G' ? L.stiff : L.leaf), x1 + d, y)) // the first gate always opens: no spring
    for (const [c, kind] of pockets) cut.push(...shift(cutter(T, L, kind), (c + .5) * p + d, y))
    for (const v of words) { const x = (v + .5) * p - L.stroke / 2 + d, h = L.tooth / 2; teeth.push(box(x - h, x + h, y - h, y + h, L.h - .1, L.h + L.toothH)) } })
  const x = D.xs + sp, ys = rows.map(r => r[0]), lo = Math.min(...ys) - L.bar / 2 - .3, hi = Math.max(...ys) + L.bar / 2 + .3; a.push(rect(x - .2, x + D.spine, lo, hi)); const xt = D.xc - D.reach[k] + sp
  if (!D.core) { const [y0, y1] = reach; a.push(rect(x, xt + D.tower / 2, y0, y1), rect(xt - D.tower / 2, xt + D.tower / 2, y0, D.yc + 5)); if (k === 'B') a.push(rect(x, x + 30, D.yc + 6.5, hi)); const [, g1, g] = D.rail[k]; cut.push(rect(x - .1, g1 + 9 + sp, g - 1.25, g + 1.25)) } // a groove that runs on a rail of the board keeps it from twisting
  const q = sheet(a, [], L.h).add(flat(z, L.springH)).subtract(flat(cut, L.pocket + .5, -.5)).add(sum(teeth)); return D.core ? q : q.add(tower(T, D, xt, D.yc, D.zB, 'x'))
}
export const partB = (T, D, m, S = REST) => sideways(T, D, S, 'B', Array.from({ length: m.H }, (_, h) => [(h + .5) * D.p, D.P.cols.map((_, i) => [i, ['open', 'not1', 'not0'][m.W1[i][h]]]), m.W2[h].flatMap((w, v) => w ? [v] : [])]), [D.yc - 5, D.yc + 5])
export const partD = (T, D, m, S = REST) => sideways(T, D, S, 'D', Array.from({ length: m.e }, (_, j) => [D.rowD(j), D.P.cols.flatMap((c, i) => c.reg >= 0 && c.code === j ? [[i, 'write']] : []), m.E.flatMap((r, v) => r[j] ? [v] : [])]), [-m.e * D.p + .4, -m.e * D.p + 8.4])
export const partG = (T, D, m, S = REST) => sideways(T, D, S, 'G', D.P.regs.map(r => [D.rowG(r.k), D.P.cols.flatMap((c, i) => Math.max(0, c.reg) === r.k ? [[i, r.k ? 'gate' : 'hold']] : []), m.vocab.flatMap((_, v) => r.set.has(v) || v === m.V ? [] : [v])]), [-(m.e + D.P.G) * D.p + .4, -(m.e + D.P.G) * D.p + 8.4])
export function partL(T, D, m, S = REST) { const { L, p } = D, d = at0(S, 'L', 0), y = D.rowL, xt = D.xc - D.reach.L + d, [a, b] = toothOf(L, 'door')
  const bar = D.core ? T.sheet([T.rect(D.xEnd + d, D.xs + D.spine + d, y - L.bar / 2, y + L.bar / 2)], [], L.h) : T.sheet([T.rect(D.xEnd + d, xt + D.tower / 2, y - L.bar / 2, y + L.bar / 2), T.rect(xt - D.tower / 2, xt + D.tower / 2, y - L.bar / 2, D.yc + 5)], [], L.h).add(tower(T, D, xt, D.yc, D.zB, 'x'))
  return bar.add(T.sum(Array.from({ length: m.V }, (_, v) => { const x = (v + .5) * p - L.stroke / 2 + d; return T.box(x - b, x + b, y - a, y + a, L.h - .1, L.h + L.toothH) }))) }
export function partC(T, D, m, S = REST) {
  const { L, P, p } = D, { rect, sheet, sum, flat } = T, a = [], z = [], cut = [], txt = [], sp = S.spine.C, y1 = D.Y + 3, px = .56
  m.vocab.slice(0, m.V).forEach((w, v) => { const x = (v + .5) * p, d = at0(S, 'C', v), put = (kind, y) => cut.push(...shift(turnY(cutter(T, L, kind)), x, y + d)); a.push(rect(x - L.bar / 2, x + L.bar / 2, D.yC + d, y1 + d))
    z.push(...shift(turnY(zigzag(T, L, L.bar + .4, sp - d)), x, y1 + d)); for (let h = 0; h < m.H; h++) if (m.W2[h][v]) put(['open', 'not1', 'not0'][m.W2[h][v]], (h + .5) * p)
    for (let j = 0; j < m.e; j++) if (m.E[v][j]) put('read', D.rowD(j)); for (const r of P.regs) if (!r.set.has(v)) put('read', D.rowG(r.k)); put('door', D.rowL)
    txt.push(...textPolys(w, px).map(q => q.map(([u, t]) => [x + 3.5 * px - t, 3 + d + u]))) })
  const y = D.ys + sp, W = P.V * p; a.push(rect(-6, Math.max(W, P.R * p) + 6, y - .2, y + D.spine)); if (!D.core) a.push(...jaws(T, D, 'C', sp)) // the spine is wider than comb A, so it rests beside it
  const q = sheet(a, [], L.h).add(flat(z, L.springH)).subtract(flat(cut, L.pocket + .5, -.5)).subtract(flat(txt, 1, L.h - .5)); return q
}
/** middle line of one groove, seen from the disc */
export const trackLine = (D, K, k) => Array.from({ length: 720 }, (_, i) => { const a = i / 2, [x, y] = D.follow(k, K.at(k, a)), t = -a * Math.PI / 180; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)] })
/** the disc that does everything in the right order. z = 0 is its underside; print it upside down, grooves up. turned = crank angle */
export function camDisc(T, D, moves = MOVES, turned = 0) {
  const { M, C } = T, K = cam(D.L, moves), groove = 2.2, cuts = []
  for (const k of K.tracks) { const q = trackLine(D, K, k), n = q.length, off = d => q.map((_, i) => { const [a, b] = q[(i + n - 1) % n], [x, y] = q[(i + 1) % n], l = Math.hypot(x - a, y - b); return [q[i][0] + d * (y - b) / l, q[i][1] - d * (x - a) / l] }), size = o => Math.abs(new C([o]).area())
    const [out, inn] = [off(groove), off(-groove)].sort((a, b) => size(b) - size(a)); cuts.push(new C([out]).subtract(new C([inn])).extrude(3.1).translate([0, 0, -.1])) }
  return M.cylinder(6, D.disc, D.disc, 180).subtract(T.sum([...cuts, M.cylinder(8, 6.25, 6.25, 48).translate([0, 0, -1]), M.cylinder(8, 3, 3, 32).translate([D.knob, 0, -1])])).rotate([0, 0, turned])
}
/** a flat roulette: under it one ring per noise bar, with a notch wherever that bar may go in */
export function noiseDisc(T, D, m, turned = 0) {
  const { M, C } = T, L = D.L, n = m.patterns.length, copies = Math.max(1, Math.floor(8 / n)), N = n * copies, h = L.tooth / 2, cuts = []
  for (let j = 0; j < m.noise; j++) { const dx = (D.P.R - m.noise + j + .5) * D.p - D.xN, y = D.ring(j), corner = [[dx - h, y - h], [dx + h, y - h], [dx - h, y + h], [dx + h, y + h]].map(q => Math.hypot(...q)), lo = Math.min(...corner, Math.abs(dx) < h ? y - h : 99) - .3, hi = Math.max(...corner) + .3
    cuts.push(new C([T.circle(0, 0, hi, 90)]).subtract(new C([T.circle(0, 0, lo, 90)])).extrude(L.pocket + .5))
    for (let k = 0; k < N; k++) if (m.patterns[k % n][j]) cuts.push(T.box(dx - h - .35, dx + h + .35, y, y + L.stroke + h + .75, 0, L.pocket + .5).rotate([0, 0, -k * 360 / N])) }
  return M.cylinder(L.h, D.nr, D.nr, 72).add(T.sum(Array.from({ length: 16 }, (_, k) => M.cylinder(L.h, 1.4, 1.4, 12).translate([D.nr, 0, 0]).rotate([0, 0, k * 22.5 + 11]))))
    .subtract(T.sum(cuts).translate([0, 0, -.5])).subtract(M.cylinder(9, 3.25, 3.25, 32).translate([0, 0, -1])).rotate([0, 0, turned])
}
export const crankKnob = T => T.sum([T.M.cylinder(5.6, 2.85, 2.85, 32), T.M.cylinder(3, 6, 6, 32).translate([0, 0, 5.6]), T.M.cylinder(16, 5, 4.4, 32).translate([0, 0, 8.6])])

export function crankBase(T, D, m) {
  const { L, P, p, X, Y } = D, { box, sum, M } = T, rib = (p - L.bar) / 2 - .25, f = L.floor, zb = D.zB - .15, zc = D.zC - .15, top = D.zC + 2.4, n = Math.max(P.R, P.V), rows = m.e + P.G + 1, yT = -rows * p, regs = P.R - m.noise, [x0, x1, y0, y1] = D.box, a = []
  if (D.core) a.push(box(x0, x1, D.yC - 3, y1, 0, f)); else a.push(box(x0, D.xs + 45, D.yC - 3, y1, 0, f), box(D.xs, x1 - D.disc + 14, D.yC - 3, y1, 0, f)); if (m.noise) a.push(box(x0, D.xN + D.nr, y0, D.yC, 0, f))
  for (let i = 0; i <= n; i++) { const x = i * p, noisy = i >= regs && i <= P.R
    a.push(box(x - rib, x + rib, D.yA, Y + 2.6, f - .1, zb), box(x - rib, x + rib, Y + .3, Y + 2.6, zb - .1, top)) // walls between the bars of A; their upper ends also guide C
    for (let h = -rows; h <= m.H; h++) a.push(box(x - rib, x + rib, h * p - rib, h * p + rib, zb - .1, zc)) // posts between the bars of level B
    a.push(box(x - rib, x + rib, D.yC, yT + rib, zb - .1, top)); if (noisy && m.noise) a.push(box(x - rib, x + rib, D.yC - 4, D.yA + 1, f - .1, zb)) }
  for (let i = P.R; i < n; i++) a.push(box(i * p, (i + 1) * p, D.yA - 1, Y, f - .1, zb)) // no bars of A here
  a.push(box(-rib, regs * p + rib, D.yC - 2, D.yA - .1, f - .1, zb)); if (P.R < n) a.push(box(P.R * p - rib, n * p + rib, D.yC - 2, D.yA, f - .1, zb)) // wall behind the registers, floor under the door
  for (const [u, v] of [[0, regs], [P.R, n]]) if (v > u) a.push(box(u * p - rib, v * p + rib, D.yC - 2, yT - rib, D.zA + L.h + .25, zc)) // the noise bars slide in under the wall, so no floor above them
  a.push(box(-rib, n * p + rib, D.yC - 2, D.yC - .1, zc - .1, top)) // floor and wall behind the words
  a.push(box(D.xEnd - 2, D.xEnd - .1, yT, Y, f - .1, D.zB + L.h).subtract(box(D.xEnd - L.over2 - .3, D.xEnd, D.rowG(0) - p / 2, D.rowG(0) + p / 2, zb, 40))) // wall behind level B
  for (let h = -rows; h <= m.H; h++) a.push(box(D.xEnd - 1, D.xEnd + 1.5, h * p - rib, h * p + rib, f - .1, D.zB + L.h), box(X + .5, X + 2.6, h * p - rib, h * p + rib, f - .1, zc)) // guides at both ends of level B
  a.push(box(D.xs - 1, D.xs + (D.core ? 12 : 17), yT, Y - .3, f - .1, zb)); if (!D.core) a.push(box(D.xs + 10, D.xc - 13, yT, D.yc + 5.5, f - .1, zb)) // table under the spines and arms of level B
  const rx = Math.max(P.V, P.R) * p, yr = D.core ? y1 : D.ys + 4.8; a.push(box(-7, -2.4, D.ys - 2, y1, f - .1, zc), box(rx + 2.4, rx + 7, D.ys - 2, yr, f - .1, zc), box(-7, -6.4, D.ys - 2, y1, f - .1, top)) // rails: A slides between them, C on them
  if (!D.core) { a.push(box(D.xs + 10, D.xs + 36, D.yc + 5.4, Y - .3, f - .1, zb)); for (const [g0, g1, g] of Object.values(D.rail)) a.push(box(g0, g1, g - 1, g + 1, zb - .1, D.zB + 1.7)) // table and rails for the arms of level B
    const { A, C } = D.lever; a.push(M.cylinder(D.zA + L.h + .2, 3, 3, 32).translate([...A.pivot, 0]), M.cylinder(zc, 6, 6, 32).translate([...C.pivot, 0]), M.cylinder(D.zC + L.h, 3, 3, 32).translate([...C.pivot, 0]), box(A.pivot[0] - 8, D.xc + 9, D.ys, y1, 0, f)) }
  if (!D.core) a.push(M.cylinder(D.zP - .1, 12.5, 12.5, 64).translate([D.xc, D.yc, 0]), M.cylinder(D.zP + 9, 6, 6, 48).translate([D.xc, D.yc, 0])) // axle and table of the cam disc
  if (m.noise) a.push(M.cylinder(D.zB + L.h + 3, 3, 3, 32).translate([D.xN, D.yN, 0]), M.cylinder(zb, 5, 5, 32).translate([D.xN, D.yN, 0])) // axle of the noise disc
  return sum(a)
}
export const partsOf = D => [...(D.core ? [['A', (T, D, m, S) => partA(T, D, m, S, 'registers'), 'zA'], ['N', (T, D, m, S) => partA(T, D, m, S, 'noise'), 'zA']] : [['A', partA, 'zA']]), ['B', partB, 'zB'], ['D', partD, 'zB'], ['G', partG, 'zB'], ['L', partL, 'zB'], ['C', partC, 'zC'], ...(D.core ? [] : [['lever A', leverA, 'zA'], ['lever C', leverC, 'zC']])]
