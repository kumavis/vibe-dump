// The whole drum machine: how it moves a word from place to place, and in which order. Sizes, cams, margins and a simulation; the solids are in drum-machine-parts.js. docs/drum.md
//   - All that turns with a word turns as one: word drum, the three first-layer drums on the turret, and the memory discs, which sit on the axle of the word drum. A word IS a place of this axle.
//   - A memory disc is a heart, as in the reset of a stopwatch. It sits on a toothed sleeve and clicks in one tooth per row. A roller pressed on the heart always ends in its hollow.
//     Axle locked: the disc clicks round until its hollow is at the roller: the disc now remembers this place (write). Axle free: disc and axle turn together until the hollow is there: the axle stands at the remembered place (read).
//   - So nothing is copied from drum to drum. Every write is made straight from the locked axle, every read is pulled into the exact place by the lock, and errors do not add up.
// Rows: R places with words, then empty places, so that the drum divides well. The first empty place means "no word". Angles of the axle are counted in rows.
import { PRINTER, total } from './budget.js'
import * as D from './drum.js'
const up = x => Math.ceil(x * 10 - 1e-6) / 10, rad = Math.PI / 180, TAU = 2 * Math.PI
export const GROUP = n => [5, 4, 3, 2, 1].find(k => n % k === 0 && (k - 1) * 180 / n <= 21)

/** chosen sizes. starts: places of the chance wheel; perTurn: rows that pass in one turn of the crank; setTurns: turns of the crank for all but the search */
export const MPICK = { starts: 11, perTurn: 4.4, setTurns: 6.75, roller: 10, rollerPin: 2.2, heart: 4.6, code: 3, bump: 3.7, apart: 7.9, hang: 53, codeR: 74, sleeve: 20, groove: 1, park: 2, clear: 7.9, camPin: 3, letGo: 14, front: 37, gearR: 24, flank: 35, valley: 26, vee: 5, muHeart: .6, eOut: 40, cc: 5, gapL: 26, gapR: 17, armT: 2.6, armLong: 95, play0: .15, sheet: 5, tight: .1, bailOut: 3.5 }
/** what the crank does, in degrees of the programme shaft (one turn a word). The shaft makes this turn in setTurns turns of the crank and then waits while the word drum searches.
 *  Four numbers: starts to go in, is in, starts to go out, is out. M: the bar that pushes the memory levers; R: the bar that holds them off the code (0), at the bumps for "asks" (1) or for "stores" (2) */
const RAW = { A: [[7, 35, 36, 48], [210, 250, 258, 271]], B: [[130, 170, 178, 191], [260, 290, 291, 303]], ask: [40, 88, 95, 112], store: { own: [296, 337, 338, 355], after: [184, 194, 294, 330, 339, 352] },
  R: { own: [[24, 38, 58, 64, 1], [283, 295, 320, 329, 2]], after: [[24, 38, 58, 64, 1], [177, 183, 197, 203, 2]] },
  free: [[47, 57, 86, 97], [127, 136, 168, 178], [207, 216, 248, 258], [351, 361, 406, 407]], lift: [[0, 28, 31, 49], [86, 118, 121, 137], [170, 198, 201, 217], [251, 279, 282, 298]],
  turret: [[49, 95.75], [133.5, 180.25], [214.5, 261.25], [296, 342.75]], arm: [263, 318], kick: [361, 398], drop: [398, 406] }
const scaled = (x, first = true) => typeof x === 'number' ? x * 360 / 406 : Array.isArray(x) ? x.map((v, i) => i === 4 && x.length === 5 ? v : scaled(v)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, scaled(v)]))
export const PLAN = scaled(RAW)
export const ease = t => { t = Math.max(0, Math.min(1, t)); const e = .22, v = 1 / (1 - e); return t < e ? v * t * t / 2 / e : t > 1 - e ? 1 - v * (1 - t) ** 2 / 2 / e : v * (t - e / 2) } // even speed with soft ends
const hill = (p, [a, b, c, d, h = 1]) => h * (ease((p - a) / (b - a)) - ease((p - c) / (d - c)))
export const hills = (p, list) => list.reduce((s, q) => s + hill(p, q), 0)

/** all sizes. R rows with words, H hidden units, discs of the model (one more is never written and stands for "asks for nothing") */
export function machineFor(a = {}) { const o = { ...a.o }; for (let k = 0; k < 80; k++) { const q = sized({ ...a, o }), bad = copyMargins(q).filter(r => r.ratio < 1.5).map(r => r.name); if (!bad.length) return q // larger hearts and larger first-layer drums until every margin is met
    let done = false; if (bad.some(x => /^(write|read|heart)/.test(x))) { o.valley = q.valley + 1; done = true } if (bad.some(x => /^press: the wedge/.test(x))) { o.minR1 = q.R1 + 1; done = true } if (bad.some(x => /next row$/.test(x) && /^ask/.test(x))) { o.codeR = q.codeR + 2; done = true } if (!done) return q } }
function sized({ R = 27, H = 10, discs = 6, kind = 'own', P = PRINTER, o = {} } = {}) { const q = { ...MPICK, ...o, R, H, discs, kind, P }
  q.n = o.n || [...Array(9).keys()].map(k => R + 1 + k).find(n => GROUP(n) > 1 && n / GROUP(n) >= 5); q.step = 360 / q.n
  // the roller path on the heart, seen by its centre: a steep hollow, then a curve that leaves the same moment per force everywhere at friction muHeart
  q.mue = q.muHeart * q.rollerPin / q.roller; q.rho0 = q.valley + q.roller; const v = q.vee * rad, r1 = q.rho0 * (1 + v), e = Math.exp(q.mue * (Math.PI - v)); q.xx = q.cc / q.mue; q.rise = (r1 + q.xx) * (e - 1); q.rho1 = r1 + q.rise // rho = (r1 + xx) e^(mue a) - xx
  q.heartR = q.rho1 - q.roller; q.codeR = Math.max(q.codeR, q.heartR + 7)
  // the hammer levers hang on one axle Q, seen from the axle O of the drum. Angles from straight down, positive away from the hearts. A latch stands on the line from O to Q
  const hang = q.rho1 + 1.5 + (q.apart + q.clear) * 1.6 + 3; q.Q = [hang, q.codeR + q.hang]; q.L = Math.hypot(hang - q.rho0, q.Q[1]); q.rT = Math.hypot(...q.Q) - q.codeR; const th = y => Math.asin((y - hang) / q.L)
  q.in = th(q.rho0); q.store = th(q.rho1 + 1.5); q.ask = q.store + q.apart / q.rT; q.off = q.store + (q.apart + q.clear) / q.rT; q.barOff = q.off + 2 / q.rT
  const tip = polar(q, th(q.rho1)); q.tilt = tip.a; const w = 2 * Math.PI / q.n, i = Math.floor((Math.PI + tip.a) / w - .5 + .5) + .5, near = [i - 1, i, i + 1].sort((a, b) => Math.abs(a * w - Math.PI - tip.a) - Math.abs(b * w - Math.PI - tip.a))[0]; q.skew = near * w - Math.PI - tip.a // the tip of the heart stands between two rows
  q.st = copyStack(q, P)
  // first-layer drums: a star on each drum is centred by a wedge on the carriage, so only what lies between star and nub counts
  const probe = D.stationFor({ rows: q.n, ins: q.n, H, P, o: { R1: 29, front: q.front } }); q.R1 = Math.max(27, q.minR1 || 0, up(probe.uf - probe.uc + (probe.pegZ + 1.5 * total(q.st.nub)) / Math.sin(TAU / q.n)))
  q.d = D.stationFor({ rows: q.n, ins: q.n, H, P, o: { R1: q.R1, front: q.front } }); const d = q.d; q.eIn = q.R1 - 7
  q.starR = q.R1 - 2; q.c = up((2 * q.R1 + 2.5) / Math.SQRT2); q.turret = [d.yIn + q.c / Math.SQRT2, d.Zi + q.c / Math.SQRT2]
  q.T = Math.ceil(q.setTurns + (q.n + 1) / q.perTurn); q.searchTurns = q.T - q.setTurns; q.teeth = { drum: Math.floor(12 * q.n * q.searchTurns / (q.n + 1)), crank: 12, count: 4 * q.T, pinion: 20, word: 60, sector: 8 * q.T, plan: 8 * q.setTurns }; q.perTurnReal = q.n * 12 / q.teeth.drum
  const up1 = D.carriage(d, d.uf), nub = a => D.nubAt(d, up1, a, -1); d.bailAt = [q.turret[0] + 32, q.turret[1] - .82 * (q.c + 2 * q.R1 - 15)]; q.press = [d.yIn, d.Zi]; q.starA = 245 * rad; q.noseR = q.c + 15; [q.bailY, q.bailZ] = nub(d.th + d.reset * rad); q.bailZ += .1; q.bailWay = nub(-(d.uf - d.uc - d.half) / d.pressArm)[1] - q.bailZ + 4
  return q }

/** stacks of the word copying, in mm at the hollow of the heart unless said */
export function copyStack(q, P = PRINTER) { const r2 = 2 * P.rnd
  return { heart: [['lever on its axle: play and walls', .1 + r2], ['roller on its pin: play and walls', .1 + r2], ['lever axle and drum axle in their plate', P.rnd + .1], ['walls of the heart', P.rnd + P.corner], ['drum axle in its bearing', .15 + r2], ['disc on its sleeve', .1 + r2], ['roller not quite in the hollow: cam, lever, crumb', 2 * P.rnd + P.blob + .15], ['play of a bent bar, lever and axle under load', .2]],
    click: [['tooth and nose', r2 + P.corner], ['a crumb', P.blob]], lock: [['lock lever on its axle, sideways', .1 + r2], ['wedge and notch', r2 + P.corner], ['a crumb', P.blob]],
    link: [['pin and hole, drum to turret', 2 * (q.tight + P.rnd)], ['bearings of both axles', .15 + r2]], linkIn: [['pin and hole, turret to first-layer drum', 2 * (q.tight + P.rnd)], ['bearings', .15 + r2]],
    turn: [['turret lock: gear and arc', .35], ['turret in its bearings', .15 + r2], ['wall of the frame, seam', P.seam]],
    nub: [['wedge in the star', r2 + P.corner], ['nub, pegs', r2 + 2 * P.corner], ['fat', 2 * P.sys], ['wedge beside the nubs: edge in its seat', r2]],
    code: [['tail and rim', r2 + P.corner], ['hinge of the latch, play', .1 + r2], ['lever stands askew', .25], ['code plate on the axle', .15 + r2], ['bar', .1 + r2], ['a crumb', P.blob]],
    side: [['tail: width and place', P.rnd + 2 * P.corner], ['lever and latch', .2 + 2 * r2], ['code plate turned on its sleeve', .1 + r2], ['axle locked', .15], ['bar R: cam, axle', .35]], beside: [['discs along the axle: play', .4], ['widths of the discs before it', .3], ['lever along its axle', .3], ['walls', r2]] } }

/** where the roller of a lever at angle t stands: distance from the axle and angle above the horizontal */
export function polar(q, t) { const y = q.Q[0] + q.L * Math.sin(t), z = q.Q[1] - q.L * Math.cos(t); return { y, z, r: Math.hypot(y, z), a: Math.atan2(z, y) } }
/** distance of the roller for an angle (radians) of the hollow beside the roller, and back. The two flanks are not quite equally long */
const flank = (q, a) => Math.PI + (a > 0 ? q.skew : -q.skew)
export function rho(q, a) { const v = q.vee * rad, r1 = q.rho0 * (1 + v), x = Math.min(Math.PI, Math.abs(a) * Math.PI / flank(q, a)); return x < v ? q.rho0 * (1 + x) : (r1 + q.xx) * Math.exp(q.mue * (x - v)) - q.xx }
export function angleAt(q, r, side) { if (r <= q.rho0) return 0; let a = 0, b = flank(q, side); if (r >= rho(q, side * b)) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (rho(q, side * m) < r) a = m; else b = m } return a }
/** angle of a hollow after a roller at lever angle t was pressed on it. a: before */
export function pressed(q, a, t) { const p = polar(q, t); if (p.r >= q.rho1) return a; let x = a - p.a; x -= 2 * Math.PI * Math.floor((x + flank(q, -1)) / 2 / Math.PI); const s = x > 0 ? 1 : -1, m = angleAt(q, p.r, s); return Math.abs(x) > m ? a - s * (Math.abs(x) - m) : a }

/** how far the hook of a latch is lifted when its tail stands x beside the middle of a bump (bar: 2 above the hook at rest) */
export const codeLift = (q, x) => 1.07 * Math.max(0, Math.min(q.bump, q.bump - (Math.abs(x) - 1.6) / 1.28))

/** margins of every place where a word could be taken for its neighbour. q.sqPlay: play of parts on their square axles, each side (drawn: .1). It was missing when the sizes were chosen, so the sizes still leave it out: check-drum.mjs joints shows what it does */
export function copyMargins(q) { const S = q.st, d = q.d, half = Math.PI / q.n, row = (name, room, stack) => ({ name, room, stack, need: total(stack), ratio: room / total(stack) }), deg = (list, r) => list.map(([k, v]) => [k, v / r]), mm = r => ([k, v]) => [k, v * r]
  const heart = deg(S.heart, q.valley), lockR = d.Rw, tipOff = half * q.heartR, reach = q.mue * (q.roller + 1), x = 0
  return [row('write: the disc clicks into the tooth of this row', half * q.valley, [...S.heart, ...S.lock.map(([k, v]) => [k, v * q.valley / lockR]), ['two square bores, play', 2 * (q.sqPlay || 0) / 4 * q.valley]]),
    row('read: the axle stops within reach of the right notch of the lock', half * q.valley, [...S.heart, ...S.click.map(([k, v]) => [k, v * q.valley / q.sleeve]), ['two square bores, play', 2 * (q.sqPlay || 0) / 4 * q.valley]]),
    row('heart: with the hollow opposite, the roller still finds a side', tipOff - reach, S.heart.map(([k, v]) => [k, v])),
    row('press: the wedge finds the right notch of a first-layer drum', half * q.starR, [...S.link.map(([k, v]) => [k, v * q.starR / q.eOut]), ...S.linkIn.map(([k, v]) => [k, v * q.starR / q.eIn]), ...S.lock.map(([k, v]) => [k, v * q.starR / lockR]), ...S.turn, ['square bores, play', (4 / 4 + 1 / 9) * (q.sqPlay || 0) * q.starR]]),
    row('press: the next row of a first-layer drum misses the nubs', (q.R1 - (d.uf - d.uc)) * Math.sin(TAU / q.n) - d.pegZ, [...S.nub, ['square bores, play', 2 / 4 * (q.sqPlay || 0) * q.R1]]), row('press: the right row meets the nubs', d.pegZ - d.land, S.nub),
    ...(() => { const h = total(S.code), b = total(S.side), pitch = TAU * q.codeR / q.n, joint = (name, ok) => { let k = 0; while (k < 9 && ok(k + .01)) k += .01; return { name, room: k * (h + b), stack: [...S.code, ...S.side], need: h + b, ratio: k } }, apart = way => k => 2 - codeLift(q, way - b * k) >= h * k // both errors at once: a latch that stands beside its bump is lifted less or more
      return [joint('ask, store: a bump brings the latch in front of the bar', k => codeLift(q, b * k) - 2 >= h * k), joint('ask and store do not take each other\'s bumps', apart(q.apart)), joint('a latch at rest takes no bump', apart(q.clear)), joint('ask, store: nor those of the next row', apart(pitch - q.apart - q.clear))] })(),
    row('lever stays on its own disc', (q.heart + .5 - 0) / 2 - 0, S.beside.slice(0, 1).concat(S.beside.slice(2))) ] }

/** where the drum begins to search: the ratchet of the chance drive has one place for each row and leaves the drum half a row before the next one */
/** fixed: the places are counted from the first empty place of the drum (row q.R) and not from the row of the newest word. The way from the newest word to there is 1 to n rows */
export const startAt = (q, w, j, fixed) => { const k = Math.floor(j * q.n / q.starts); return w + (fixed ? ((q.R + k - w) % q.n + q.n) % q.n : k) + .5 }
/** how high the arm of the chance drive stands on step j, as a part of its way: enough for the turn, for the place where the pawls let go, and half a row for the ratchet */
export const armOn = (q, j) => 1 - (Math.floor(j * q.n / q.starts) + 1) / q.n - q.letGo / 360

/** the machine as whole numbers and moves. m: model with drumRows, pegs, tables, look, H, vocab */
export class DrumMachine { constructor(q, m) { Object.assign(this, { q, m }); this.V = m.vocab.length; this.R = m.drumRows.length; if (this.R !== q.R || m.H !== q.H || m.look.discs > q.discs) throw new Error(`machine for ${q.R} rows, ${q.H} hidden, ${q.discs} discs; model has ${this.R}, ${m.H}, ${m.look.discs}`)
    this.full = m.vocab.indexOf('.'); this.reset() }
  /** starting state: axle on the first empty row by hand, all discs written there with the start key */
  reset() { this.row = this.R; this.mark = { A: this.R, B: this.R, disc: Array(this.q.discs + 1).fill(this.R) }; this.turns = 0; this.done = false; return this }
  wordAt(row) { return row < this.R ? this.m.drumRows[row] : this.V }
  bitsOf(newest, before, found) { const t = this.m.tables; return Array.from({ length: this.q.H }, (_, h) => t.newest[newest][h] || t.before[before][h] || t.found[found][h] ? 0 : 1) }
  free(row, y) { return row < this.R && this.m.pegs[row].every((p, h) => p === 0 || p === 1 && !y[h] || p === 2 && y[h]) }
  /** what will happen in the next word if the chance wheel shows place j */
  plan(j) { const { m, mark, q } = this, look = m.look, w = this.row, W = this.wordAt(w), b = mark.B, ask = look.asks?.[W] || 0, v = mark.disc[ask], key = look.kind === 'after' ? this.wordAt(b) : W, store = W < this.V && key < this.V && look.stores?.[key] || 0
    const y = this.bitsOf(W, this.wordAt(b), this.wordAt(v)), from = startAt(q, w, j, m.from === 'fixed'); let next = null, way = q.n + 1; for (let r = Math.ceil(from - 1e-9), i = 0; i < q.n; i++, r++) if (this.free(r % q.n, y)) { next = r % q.n; way = r - from; break }
    return { w, W, b, v, ask, store, y, j, from, next, way, word: next == null ? this.full : this.wordAt(next) } }
  /** one word */
  word(j) { const p = this.plan(j); this.mark.A = p.w; this.mark.B = p.w; if (p.store) this.mark.disc[p.store] = p.w; this.turns += this.q.T; if (p.next == null) this.done = true; else this.row = p.next; return p } }

/** where everything stands. p: the plan of a word; t: turns of the crank since its beginning, 0 to T; mark: the discs before this word */
export function pose(q, p, t, mark) { const { n } = q, g = Math.min(1, t / q.setTurns) * 360, search = Math.max(0, t - q.setTurns), o = { t, g, search }, w = TAU / n, kind = q.kind === 'after' ? 'after' : 'own'
  const mix = (a, b, x) => a + (b - a) * x, lever = x => mix(q.store, q.in, x); o.A = lever(hills(g, PLAN.A)); o.B = lever(hills(g, PLAN.B))
  const hook = (q.barOff - q.store + 2 / q.rT) / (q.barOff - q.in), S = PLAN.store, m = hill(g, PLAN.ask) + (kind === 'own' ? hill(g, S.own) : hook * ease((g - S.after[0]) / 10) + (1 - hook) * ease((g - S.after[2]) / 36) - ease((g - S.after[4]) / 13))
  o.M = mix(q.barOff, q.in, m); const h = hills(g, PLAN.R[kind]); o.R = h < 1 ? mix(q.off, q.ask, h) : mix(q.ask, q.store, h - 1)
  // memory levers stand at bar R; one whose latch is caught goes with bar M
  const asking = g > PLAN.ask[0] && g < PLAN.ask[3], storing = p.store && g > (kind === 'own' ? S.own[0] : S.after[0]) && g < (kind === 'own' ? S.own[3] : S.after[5])
  o.mem = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store ? Math.min(o.R, o.M) : o.R); o.caught = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store)
  o.lock = 1 - hills(g, PLAN.free); if (g < 9.6) o.lock = ease(g / 9.6); o.lift = hills(g, PLAN.lift)
  // the axle, in rows: free, it follows whatever roller is pressed on its heart
  let at = p.w; const pull = (to, th) => { at = to + pressed(q, (at - to) * w, th) / w }, last = (h, th) => g >= h[1] ? q.in : th
  if (g > PLAN.free[0][0]) for (let i = 0; i < 1; i++) pull(p.v, last(PLAN.ask, Math.min(o.R, o.M))); if (g > PLAN.free[1][0]) pull(p.b, last(PLAN.B[0], o.B)); if (g > PLAN.free[2][0]) pull(p.w, last(PLAN.A[1], o.A)); at = at - n * Math.round((at - p.w) / n)
  // chance: the arm falls on a step of the chance wheel while a ratchet lets it, then it is lifted and takes the axle along
  const low = armOn(q, p.j); o.arm = g < PLAN.kick[0] ? Math.max(low, 1 - ease((g - PLAN.arm[0]) / (PLAN.arm[1] - PLAN.arm[0]))) : Math.max(low, ease((g - PLAN.kick[0]) / (PLAN.kick[1] - PLAN.kick[0]))); if (g > PLAN.kick[0]) at = Math.min(p.from, Math.max(p.w, p.from - (1 - o.arm - q.letGo / 360) * n))
  if (g >= PLAN.kick[1]) at = p.from; if (search > 0) at = p.from + Math.min(p.way, search * q.perTurnReal); o.axle = at; o.found = search > 0 && p.next != null && search * q.perTurnReal >= p.way - 1e-9
  // the discs, as places on the axle: they go with it, or click while it is locked
  const write = (m0, th, h) => g >= h ? p.w : at - pressed(q, (at - m0) * w, th) / w
  o.mark = { A: g > PLAN.A[0][0] ? write(mark.A, o.A, PLAN.A[0][1]) : mark.A, B: g > PLAN.B[1][0] ? write(mark.B, o.B, PLAN.B[1][1]) : mark.B, disc: mark.disc.map((m0, k) => { const h = kind === 'own' ? S.own : S.after.slice(2); return k && k === p.store && g > h[0] ? write(m0, o.mem[k], h[1]) : m0 }) }
  o.turret = PLAN.turret.reduce((s, [a, b]) => s + Math.max(0, Math.min(1, (g - a) / (b - a))), 0) // quarter turns; 0 and 4: the reset station, then looked up, before, newest
  o.down = g < 5 ? 1 - ease(g / 5) : ease((g - PLAN.drop[0]) / (PLAN.drop[1] - PLAN.drop[0])) // carriage let down on the word drum, sweep gear in
  return o }

/** the pegs of the word drum with its empty rows, which hold every feeler up whatever its bit */
export const wordRows = (q, m) => ({ words: Array.from({ length: q.n }, (_, r) => { const p = m.pegs[r]; return { word: p ? m.drumRows[r] : null, one: Array.from({ length: q.H }, (_, h) => p ? p[h] === 1 : true), zero: Array.from({ length: q.H }, (_, h) => p ? p[h] === 2 : true) } }) })

/** A machine printed with errors k times those of budget.js writes until `words` words are done, a new poem after each full stop. Every wall gets its error once, plays and crumbs fall anew each time.
 *  Geometry only. Returns the first thing that goes wrong {what, at} or null. search: also turn the word drum with sloppy feelers (slow) */
export function sloppyMachine(q, m, rng, { k = 1, words = 30, search = true } = {}) { const S = q.st, d = q.d, u = () => 2 * rng() - 1, half = Math.PI / q.n, split = list => { let wall = 0, play = 0; for (const [n, v] of list) (/play|crumb|pushed|not quite|bearing|hole|askew|locked/.test(n) ? play += v : wall += v); return [wall, play] }, sum = list => list.reduce((s, [, v]) => s + u() * v * k, 0)
  // each term of a stack falls on its own between its limits: once for walls, again in every use for plays
  const fixed = list => { const own = list.filter(([n]) => !/play|crumb|quite|bearing|hole|askew|locked/.test(n)), each = list.filter(([n]) => /play|crumb|quite|bearing|hole|askew|locked/.test(n)), s = sum(own); return () => s + sum(each) }
  const levers = Array.from({ length: q.discs + 3 }, () => fixed(S.heart)), clicks = levers.map(() => fixed(S.click)), lock = fixed(S.lock), link = fixed(S.link), linkIn = [0, 1, 2].map(() => fixed(S.linkIn)), turn = [0, 1, 2].map(() => fixed(S.turn)), nub = [0, 1, 2].map(() => fixed(S.nub)), code = levers.map(() => [fixed(S.code), fixed(S.code), fixed(S.side), fixed(S.side)])
  const M = new DrumMachine(q, m), pegs = wordRows(q, m)
  const sq = (n, h = 4) => { let s = 0; for (let i = 0; i < n; i++) s += u() * k * (q.sqPlay || 0) / h; return s }; const copy = (i, write) => { const a = sq(2) + levers[i]() / q.valley + (write ? lock() / d.Rw : clicks[i]() / q.sleeve); return Math.abs(a) > half }
  for (let w = 0, line = 0; w < words; w++, line++) { if (M.done || line > 30) { M.reset(); line = 0 } const p = M.plan(Math.floor(rng() * q.starts)), bad = what => ({ what, at: w + 1 })
    if (copy(0, true) || copy(1, true) || p.store && copy(2 + p.store, true)) return bad('a disc clicks into the wrong tooth')
    if (copy(2 + p.ask, false) || copy(1, false) || copy(0, false)) return bad('the axle is read one row off')
    for (let i = 0; i <= q.discs; i++) { const h = code[2 + i][0](), s = Math.abs(code[2 + i][2]()), s2 = Math.abs(code[2 + i][3]()), no = x => codeLift(q, q.apart - x) + h > 2 || codeLift(q, q.clear - x) + h > 2 || codeLift(q, TAU * q.codeR / q.n - q.apart - q.clear - x) + h > 2; if (codeLift(q, s) - 2 + h < 0 || no(s)) return bad('a latch takes the wrong disc when asked'); if (codeLift(q, s2) - 2 + h < 0 || no(s2)) return bad('a latch takes the wrong disc when it should store') }
    for (const r of [0, 1, 2]) { if (Math.abs(link() / q.eOut + linkIn[r]() / q.eIn + lock() / d.Rw + turn[r]() / q.starR + sq(4) + sq(1, 9)) > half) return bad('a first-layer drum shows the wrong row'); const e = Math.abs(nub[r]() + sq(2) * q.R1); if (e > (q.R1 - d.uf + d.uc) * Math.sin(2 * half) - d.pegZ) return bad('the next row of a first-layer drum touches a nub'); if (e > d.pegZ - d.land) return bad('a peg of a first-layer drum misses its nub') }
    if (search) { const n = d.row * d.Rw / d.Rp, from = (p.from + u() * .25 * k) * n, end = D.sweep(d, pegs, p.y, from, rng, { k }); if (end.wrong) return bad(end.wrong); const got = end.row
      if (got == null ? p.next != null : !M.free(got, p.y)) return bad(got == null ? 'no word found though one is allowed' : 'the word drum stops at a forbidden word')
      if (got != null) { M.mark.A = p.w; M.mark.B = p.w; if (p.store) M.mark.disc[p.store] = p.w; M.row = got; if (m.vocab[p.word] === '.' && got === p.next) M.done = false; if (M.wordAt(got) === M.full) line = 99; continue } M.done = true; continue }
    M.word(p.j); if (p.word === M.full) line = 99 }
  return null }
