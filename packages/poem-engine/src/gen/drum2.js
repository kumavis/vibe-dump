// The drum machine, second drawing: sizes, order of moves, margins and simulations. Solids: drum2-parts.js. Notes: docs/drum.md
//   - A word is a place of one axle. On it: the word drum (one ring for each hidden unit) and the memory discs (hearts, as in the reset of a stopwatch). Axle locked, roller pressed on a heart: write. Axle free: read.
//   - One look-up drum does the first layer. Two gears of one size and a gear between them turn it with the axle. It carries three sets of pegs side by side (looked up, before, newest) and is slid along its axle, a third of the way from feeler to feeler, to bring one set over the feelers.
//   - The word is searched at rest: the axle is stepped row by row, the feelers are let down on every row. While a row is allowed they drop deep and hold the pawl off, so the axle stays where it is.
import { PRINTER, total } from './budget.js'
import * as D from './drum.js'
import { GROUP, DrumMachine, startAt, polar, rho, angleAt, pressed, codeLift, ease, hills } from './drum-machine.js'
export { DrumMachine, startAt, polar, rho, angleAt, pressed, codeLift, ease, hills }
const up = x => Math.ceil(x * 10 - 1e-6) / 10, rad = Math.PI / 180, TAU = 2 * Math.PI

export const PICK2 = { starts: 11, beats: 5, perG: 72, roller: 10, rollerPin: 2.2, heart: 4.6, code: 3, bump: 4.3, apart: 8.8, clear: 8.8, st0: { pegZ: 3 }, hang: 53, codeR: 74, sleeve: 20, groove: 1, flank: 35, valley: 26, vee: 5, muHeart: .6, cc: 10, armT: 3.1, armLong: 95, play0: .15, sheet: 5,
  lockR: 72, gearR: 72, side: 18, pegW: 6.4, snug: .05, wheel: { teeth: 60, m: 2.5, wide: 16 }, ratDeep: 2.6, idle: 2, eps: .6, letGo: 14, step2: 5.7, line: .55, slack: 0, wary: .8, wideX: 10, plateLow: 14, tail: 39, bore: .1, journal: 3.5, sleeveDog: 47, axle: 18 }

/** sizes. R rows with words, H hidden units, discs of the model */
export function machineFor(a = {}) { const o = { ...a.o }; let q; for (let k = 0; k < 120; k++) { q = sized({ ...a, o }); const bad = margins2(q).filter(r => r.ratio < 1.5).map(r => r.name); let done = false
    if (bad.some(x => /^(write|read|heart)/.test(x))) { o.valley = q.valley + 1; done = true } if (bad.some(x => /^look-up: the next/.test(x))) { o.R1 = q.R1 + 1; done = true } if (bad.some(x => /next row$/.test(x) && /^ask/.test(x))) { o.codeR = q.codeR + 2; done = true } if (!done) return q } return q }
function sized({ R = 27, H = 10, discs = 6, kind = 'own', P = PRINTER, o = {} } = {}) { const q = { ...PICK2, ...o, R, H, discs, kind, P }
  q.n = o.n || [...Array(9).keys()].map(k => R + 1 + k).find(n => n % 4 === 0); q.step = 360 / q.n; q.R1 = Math.max(30, q.R1 || 0)
  q.mue = q.muHeart * q.rollerPin / q.roller; q.rho0 = q.valley + q.roller; const v = q.vee * rad, r1 = q.rho0 * (1 + v), e = Math.exp(q.mue * (Math.PI - v)); q.xx = q.cc / q.mue; q.rise = (r1 + q.xx) * (e - 1); q.rho1 = r1 + q.rise
  q.heartR = q.rho1 - q.roller; q.codeR = Math.max(q.codeR, q.heartR + 7)
  const hang = q.rho1 + 1.5 + (q.apart + q.clear) * 1.6 + 3; q.Q = [hang, q.codeR + q.hang]; q.L = Math.hypot(hang - q.rho0, q.Q[1]); q.rT = Math.hypot(...q.Q) - q.codeR; const th = y => Math.asin((y - hang) / q.L)
  q.in = th(q.rho0); q.store = th(q.rho1 + 1.5); q.ask = q.store + q.apart / q.rT; q.off = q.store + (q.apart + q.clear) / q.rT; q.barOff = q.off + 2 / q.rT
  const tip = polar(q, th(q.rho1)); q.tilt = tip.a; const w = TAU / q.n, i = Math.floor((Math.PI + tip.a) / w) + .5, near = [i - 1, i, i + 1].sort((a, b) => Math.abs(a * w - Math.PI - tip.a) - Math.abs(b * w - Math.PI - tip.a))[0]; q.skew = near * w - Math.PI - tip.a
  // the station: feelers, blade and carriage as in drum.js, but read at rest: no sloping pegs, three levels
  q.d = D.stationFor({ rows: q.n, ins: q.n, H, P, o: { front: 89.999, slack: q.slack, plateLow: q.plateLow, tail: q.tail, ...q.st0, rest: { step: q.step2, lockR: q.lockR, snug: q.snug, wary: q.wary, dog: q.sleeveDog } } }); const d = q.d
  d.levels = [-d.dr - d.lost, -d.dr - d.lost - q.step2, -d.df]; d.at1 = -d.dr - d.lost - q.step2 * q.line; d.at2 = -d.dr - d.lost - q.step2 * 1.5 // held, full stop, any other word; and the two lines between them. The first line stands a little low: a held row is safer than an allowed one, so a word is rather missed than wrong
  q.press = [-d.yIn, d.nub + d.uc]; q.D = [q.press[0] - q.R1 * Math.sin(q.side * rad), q.press[1] + q.R1 * Math.cos(q.side * rad)]; q.sub = TAU / q.n
  q.teethD = 80; q.mD = 2 * q.gearR / q.teethD
  q.beat = q.perG / q.beats; q.T = 6; while (tested(q) < q.n) q.T++
  q.ratchet = up(d.Rp - d.peg2 + 1); q.st = stacks2(q, P); return q }

/** the notches of the lock: sharp ridges between them, so that the wedge finds a notch wherever the axle stands. top: half their width at the rim, deep: depth, room: how far beside its notch (rad) the axle may stand */
export const NOTCH = { flank: 38, floor: .5, ridge: .3 }
export const notch = q => { const top = Math.PI * q.lockR / q.n - NOTCH.ridge; return { top, deep: (top - NOTCH.floor) / Math.tan(NOTCH.flank * rad), room: (top - 1.3) / q.lockR } }

/** what may go wrong, in mm at the place named, or as an angle where the list says so (rad) */
export function stacks2(q, P = PRINTER) { const r2 = 2 * P.rnd, b = q.bore
  const lock = [['lock lever on its axle, sideways', (.1 + r2) / q.lockR], ['wedge and notch', (r2 + P.corner) / q.lockR], ['a crumb', P.blob / q.lockR]] // angle of the lock wheel
  const sleeve = [['hub of the drum on the flange of the sleeve: dogs, play and walls', (q.snug + r2) / q.sleeveDog]]
  const heart = [['lever on its axle: play and walls', .1 + r2], ['roller on its pin: play and walls', .1 + r2], ['lever axle and drum axle in their plate', P.rnd + .1], ['walls of the heart', P.rnd + P.corner], ['drum axle in its bearing, play', .15 + r2], ['disc on its sleeve, play', .1 + r2], ['roller not quite in the hollow: cam, lever, crumb', 2 * P.rnd + P.blob + .15], ['play of a bent bar, lever and axle under load', .5]]
  const gears = [['teeth of the drum and the gear between, play', .16 + P.rnd * 2], ['teeth of the gear between and the look-up drum, play', .16 + P.rnd * 2], ['bearings of both, play', .15 + r2]] // mm at the pitch circle
    const line = [...q.d.stacks.blocked, ['ledge that holds the pawl: its height, axle of the pawl', .1 + r2]]
    return { lock, sleeve, heart, gears, line, click: [['tooth and nose', r2 + P.corner], ['a crumb', P.blob]],
    nub: [['nub, pegs', r2 + 2 * P.corner], ['fat', 2 * P.sys], ['ring on its hub, play', q.snug + r2], ['look-up drum on its axle, play', .1 + r2], ['axle of the look-up drum beside its place, seam', P.seam + .1], ['feelers on their edge, hinge play', r2 + q.d.hingePlay / 2]],
    code: [['tail and rim', r2 + P.corner], ['hinge of the latch, play', .1 + r2], ['lever stands askew', .25], ['code plate on the axle', .15 + r2], ['bar', .1 + r2], ['a crumb', P.blob]],
    side: [['tail: width and place', P.rnd + 2 * P.corner], ['lever and latch', .2 + 2 * r2], ['code plate turned on its sleeve', q.snug + r2], ['axle locked', .15], ['bar R: cam, axle', .35]] } }

/** outline of one peg of the look-up drum, as it stands in the frame when it is k rows beside the feelers (against the clock seen from the right end). Its end is level when it is over the nub */
export function lookPeg(q, k = 0, w = q.pegW / 2) { const a = q.side * rad, tall = q.d.peg1, R = q.R1, u = [Math.sin(a), -Math.cos(a)], back = [-u[0], -u[1]], p = [[-w, 0], [w, 0]].map(([y]) => [R * u[0] + y, R * u[1]]), long = p.map((c, i) => [c[0] + back[0] * (tall + 1), c[1] + back[1] * (tall + 1)]), pts = [p[0], p[1], long[1], long[0]], t = k * q.sub, c = Math.cos(t), s = Math.sin(t); return pts.map(([y, z]) => [y * c - z * s, y * s + z * c]) }
/** free way beside a nub that pushes up between the pegs of the neighbouring rows */
export function lookRoom(q) { const d = q.d, w = d.pegZ / 2, y0 = q.press[0] - q.D[0], z0 = q.press[1] - q.D[1], high = d.uf - d.uc; let room = 99
  for (const k of [-1, 1]) { const p = lookPeg(q, k); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; for (let j = 0; j <= 40; j++) { const y = a[0] + (b[0] - a[0]) * j / 40, z = a[1] + (b[1] - a[1]) * j / 40; if (z > z0 - 1 && z < z0 + high + .5) room = Math.min(room, Math.abs(y - y0) - w) } } } return room }

/** margins of everything that decides, worst sum */
export function margins2(q) { const S = q.st, d = q.d, half = Math.PI / q.n, row = (name, room, stack) => ({ name, room, stack, need: total(stack), ratio: room / total(stack) }), x = (l, k) => l.map(([n, v]) => [n, v * k])
  const tipOff = half * q.heartR, reach = q.mue * (q.roller + 1), k1 = q.R1 / q.gearR
  const toLook = [...x(S.lock, q.R1), ...x(S.sleeve, q.R1), ...x(S.gears, k1), ...S.nub]
  const stationRows = D.margins(d).filter(r => !/foot|28-row|start:|after a held|lifter|block|gate|tips clear the drum/.test(r.name))
  return [row('write: the disc clicks into the groove of this row', half * q.valley, [...S.heart, ...x(S.lock, q.valley)]), row('read: the axle stops within reach of the right notch', notch(q).room * q.valley, [...S.heart, ...x(S.click, q.valley / q.sleeve)]),
    row('heart: with the hollow opposite, the roller still finds a side', tipOff - reach, S.heart), row('look-up: the next row misses the feelers', lookRoom(q), toLook), row('look-up: the right row meets the feelers', (d.pegZ + q.pegW) / 2 - d.land, toLook),
    ...(() => { const h = total(S.code), b = total(S.side), pitch = TAU * q.codeR / q.n, joint = (name, ok) => { let k = 0; while (k < 9 && ok(k + .01)) k += .01; return { name, room: k * (h + b), stack: [...S.code, ...S.side], need: h + b, ratio: k } }, apart = way => k => 2 - codeLift(q, way - b * k) >= h * k
      return [joint('ask, store: a bump brings the latch in front of the bar', k => codeLift(q, b * k) - 2 >= h * k), joint('ask and store do not take each other\'s bumps', apart(q.apart)), joint('a latch at rest takes no bump', apart(q.clear)), joint('ask, store: nor those of the next row', apart(pitch - q.apart - q.clear))] })(),
    row('search: a peg of the word drum stands under its feeler', (d.thick + q.wideX) / 2 - d.land, [...d.stacks.aside, ['hub along its axle, more play than the feelers', .8]]), row('search: a held row stays above the line that holds the pawl', -d.at1 + d.levels[0], S.line), row('search: an allowed row falls below it', -d.levels[1] + d.at1, S.line), row('end: a full stop stays above the line that frees the crank', -d.at2 + d.levels[1], S.line), row('end: any other word falls below it', d.at2 + d.df, S.line), ...stationRows] }

/** What the programme shaft does, in degrees of its own turn. It turns 72 degrees with each turn of the crank and rests while the word is searched. Four numbers: starts to go in, is in, starts to go out, is out.
 *  take, climb: the lifter takes the carriage over from the search; cliff: it lets it down again. shift: the look-up drum is slid to looked up (-1), before (0), newest (1) */
export const PLAN2 = { A: [[4, 42, 43, 57], [182, 216, 222, 236]], B: [[122, 158, 164, 178], [238, 274, 275, 289]], ask: [40, 88, 97, 112], store: { own: [272, 310, 311, 325], after: [186, 196, 272, 310, 311, 325] },
  R: { own: [[20, 34, 50, 56, 1], [256, 268, 294, 304, 2]], after: [[20, 34, 50, 56, 1], [178, 185, 200, 206, 2]] },
  free: [[44, 52, 87, 96], [119, 127, 157, 166], [180, 188, 215, 224], [300, 312, 350, 359]], climb: [2, 14], take: [14, 21], park: [21, 30], reset: [72, 84], bail: [85, 92, 93, 100], lift: [[100, 112, 113, 126], [155, 174, 175, 188], [215, 234, 237, 250]],
  shift: [[22, 44], [126, 150], [188, 210]], arm: [229, 288], kick: [314, 345], cliff: [350, 353] }
const hill = (p, [a, b, c, d, h = 1]) => h * (ease((p - a) / (b - a)) - ease((p - c) / (d - c))), mix = (a, b, x) => a + (b - a) * x
export const levels = { low: -13, wait: -5.6, up: 1.3, park: 5.6 }
/** height that the cam of the programme shaft gives the carriage */
export function liftAt(q, g) { const P = PLAN2, l = levels, d = q.d; if (g < P.climb[0] || g >= P.cliff[1]) return l.low; if (g < P.climb[1]) return mix(l.low, l.wait, ease((g - P.climb[0]) / (P.climb[1] - P.climb[0]))); if (g < P.take[1]) return mix(l.wait, l.up, ease((g - P.take[0]) / (P.take[1] - P.take[0]))); if (g < P.park[1]) return mix(l.up, l.park, ease((g - P.park[0]) / (P.park[1] - P.park[0])))
  if (g >= P.cliff[0]) return mix(l.park, l.low, (g - P.cliff[0]) / (P.cliff[1] - P.cliff[0])); if (g >= P.reset[0] && g < P.lift[0][0]) return mix(l.park, d.uu, ease((g - P.reset[0]) / (P.reset[1] - P.reset[0]))); return P.lift.reduce((s, h, i) => Math.max(s, i === 0 && g < h[2] ? (g < h[0] ? s : mix(d.uu, d.uf, ease((g - h[0]) / (h[1] - h[0])))) : mix(l.park, d.uf, hill(g, h))), l.park) }
/** one beat of the search, f 0 to 1. x: way of the pawl along the ratchet (mm, 0 at its back end), level: height that the cam on the crank shaft gives the carriage */
export const BEAT = { out: [.02, .09], go: [.12, .19], up: [.17, .28], push: [.3, .58], in: [.58, .68], down: [.7, .84], back: [.68, .92] } // out, in: the lock leaves its notch for every step and goes into the next one before the feelers come down
export function beatAt(q, f) { const B = BEAT, u = ([a, b]) => ease((f - a) / (b - a)), pitch = TAU * q.ratchet / q.n, first = q.idle + .7, all = q.idle + pitch - q.eps; return { x: first * u(B.go) + (all - first) * u(B.push) - all * u(B.back), level: mix(-q.d.df, 1, f < .5 ? u(B.up) : 1 - u(B.down)) } }
/** turns of the crank since the beginning of the word -> angle of the programme shaft and phase of the beat. The word begins when the shaft is pushed on */
export function clock(q, t) { const lead = .02, slow = .36, g = t < lead ? 0 : t < lead + slow ? 12 * ((t - lead) / slow) ** 1.5 : Math.min(360, 12 + (t - lead - slow) * q.perG), t14 = lead + slow + 2 / q.perG; return { g, f: (t - t14) * q.beats + .28 } }

/** where everything stands; same names as pose() in drum-machine.js */
export function pose2(q, p, t, mark) { const { n } = q, w = TAU / n, { g, f } = clock(q, t), kind = q.kind === 'after' ? 'after' : 'own', P = PLAN2, o = { t, g }, lever = x => mix(q.store, q.in, x)
  o.A = lever(hills(g, P.A)); o.B = lever(hills(g, P.B)); const hook = (q.barOff - q.store + 2 / q.rT) / (q.barOff - q.in), S = P.store, m = hill(g, P.ask) + (kind === 'own' ? hill(g, S.own) : hook * ease((g - S.after[0]) / 10) + (1 - hook) * ease((g - S.after[2]) / 38) - ease((g - S.after[4]) / 14))
  o.M = mix(q.barOff, q.in, m); const h = hills(g, P.R[kind]); o.R = h < 1 ? mix(q.off, q.ask, h) : mix(q.ask, q.store, h - 1)
  const asking = g > P.ask[0] && g < P.ask[3], storing = p.store && g > (kind === 'own' ? S.own[0] : S.after[0]) && g < (kind === 'own' ? S.own[3] : S.after[5])
  o.mem = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store ? Math.min(o.R, o.M) : o.R); o.caught = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store)
  o.free = hills(g, P.free); let at = p.w; const pull = (to, th) => { at = to + pressed(q, (at - to) * w, th) / w }, last = (h, th) => g >= h[1] ? q.in : th
  if (g > P.free[0][0]) pull(p.v, last(P.ask, Math.min(o.R, o.M))); if (g > P.free[1][0]) pull(p.b, last(P.B[0], o.B)); if (g > P.free[2][0]) pull(p.w, last(P.A[1], o.A)); at -= n * Math.round((at - p.w) / n)
  if (g > P.free[2][3]) at = p.w
  // chance: the arm falls on its step and lifts the axle by whole rows
  const rows = Math.floor(p.j * n / q.starts) + 1, low = 1 - rows / n - q.letGo / 360; o.arm = g < P.kick[0] ? Math.max(low, 1 - ease((g - P.arm[0]) / (P.arm[1] - P.arm[0]))) : Math.max(low, ease((g - P.kick[0]) / (P.kick[1] - P.kick[0]))); if (g > P.kick[0]) at = Math.min(p.w + rows, Math.max(p.w, p.w + rows - (1 - o.arm - q.letGo / 360) * n))
  // search: beats from the first test on. A step is made in the pushing part of a beat unless the last test let the carriage drop
  const tc = tOf(q, P.cliff[0]), b0 = Math.floor(clock(q, tc).f), k = Math.floor(f) - b0 - 1, fr = f - Math.floor(f); o.f = fr; const s = beatAt(q, fr); o.strut = s.x; const steps = p.next == null ? 99 : Math.round(p.way - .5), push = Math.max(0, Math.min(1, (s.x - q.idle) / (TAU * q.ratchet / n))), pushing = fr < BEAT.back[0] ? push : 1, on = t > tc
  o.tests = on ? k : -1; if (on && k >= 0) at = p.w + rows + (k < steps ? k + (fr > BEAT.go[1] ? pushing > .5 ? Math.min(1, pushing + .1) : pushing : 0) : steps); o.found = on && k >= steps; o.axle = at; o.cam = Math.max(liftAt(q, g), s.level); if (on && k >= 0) o.free = Math.max(o.free, ease((fr - BEAT.out[0]) / (BEAT.out[1] - BEAT.out[0])) - ease((fr - BEAT.in[0]) / (BEAT.in[1] - BEAT.in[0])))
  const write = (m0, th, h) => g >= h ? p.w : at - pressed(q, (at - m0) * w, th) / w
  o.mark = { A: g > P.A[0][0] ? write(mark.A, o.A, P.A[0][1]) : mark.A, B: g > P.B[1][0] ? write(mark.B, o.B, P.B[1][1]) : mark.B, disc: mark.disc.map((m0, k) => { const h = kind === 'own' ? S.own : S.after.slice(2); return k && k === p.store && g > h[0] ? write(m0, o.mem[k], h[1]) : m0 }) }
  o.shift = g < P.shift[0][0] ? 1 : -1 + 2 * (1 - ease((g - P.shift[0][0]) / (P.shift[0][1] - P.shift[0][0]))) + ease((g - P.shift[1][0]) / (P.shift[1][1] - P.shift[1][0])) + ease((g - P.shift[2][0]) / (P.shift[2][1] - P.shift[2][0])); o.bail = hill(g, P.bail); return o }
/** the turn of the crank at which the programme shaft stands at g */
export const tOf = (q, g) => g < 12 ? .02 + .36 * (Math.max(0, g) / 12) ** (1 / 1.5) : .38 + (g - 12) / q.perG
/** rows that a word can try: the first test is whole, and the last step is made before the first cam of the next word presses on a disc */
export const tested = q => Math.floor(clock(q, q.T + tOf(q, PLAN2.A[0][0])).f - Math.floor(clock(q, tOf(q, PLAN2.cliff[0])).f) - 1 - BEAT.push[1] + .001)

/** which errors are walls (made once, by the printer) and which fall anew at every move */
const anew = /play|crumb|quite|askew|locked|pushed|on its edge/
const terms = (list, k, u) => { const wall = list.filter(([n]) => !anew.test(n)).reduce((s, [, v]) => s + u() * v * k, 0), each = list.filter(([n]) => anew.test(n)); return () => each.reduce((s, [, v]) => s + u() * v * k, wall) }
/** Whose is an error? Decides what moves together when a machine is thrown. all: one number for the whole machine (one printer, one lock, one axle). long: a part as long as the drum that is bent or stands askew: neighbours move together, the ends may differ.
 *  feeler, ring: one number for each hidden unit, the same in every row. peg: each peg its own. The word `play` in a name (or a crumb) means: anew at every move, else once when it is printed. A term that has two sources is halved */
export const OWNER = [[/^blade in its slot|^feeler between|^feeler leans|^feelers on their edge/, 'feeler'], [/two walls, and both thin/, 'feeler', 'all'], [/not straight|^knife edge|askew|^hinge: play|^shrinkage/, 'long'], [/^ring on its hub|^segment/, 'ring'], [/^edges of tip and peg/, 'feeler', 'peg'], [/^nub, pegs/, 'ring', 'peg'], [/^height of a peg/, 'peg'], [/^tip of the feeler|^walls$/, 'feeler'], [/./, 'all']]
export const ownersOf = n => OWNER.find(([re]) => re.test(n)).slice(1)
/** throws one sum for every hidden unit: a call gives a function (h, peg) -> error, with one new value of everything that falls anew */
function thrower(list, k, u, H) { const items = list.flatMap(([n, v]) => { const o = ownersOf(n); return o.map(who => ({ v: v * k / o.length, who, anew: anew.test(n) })) }), one = ({ v, who }) => { if (who === 'all') { const e = v * u(); return () => e } if (who === 'long') { const a = Math.PI * u(), b = Math.PI * u(); return h => v * Math.sin(a + b * (H > 1 ? h / (H - 1) - .5 : 0)) } if (who === 'peg') { const m = new Map(); return (h, key) => { if (key == null) return 0; if (!m.has(key)) m.set(key, v * u()); return m.get(key) } } const e = Array.from({ length: H }, () => v * u()); return h => e[h] }
  const fixed = items.filter(i => !i.anew).map(one), fresh = items.filter(i => i.anew); return () => { const f = fresh.map(one); return (h, key) => fixed.reduce((s, g) => s + g(h, key), 0) + f.reduce((s, g) => s + g(h, key), 0) } }
/** One machine printed with errors k times those of budget.js, every term of every sum thrown on its own, writes until `words` words are done. Returns the first thing that goes wrong or null.
 *  harsh: the errors of a tip along the row are thrown as one number over the whole worst sum, as in the simulations of the first drawing. That is far more than the terms give together */
export function sloppy2(q, m, rng, { k = 1, words = 30, search = true, harsh = false, count } = {}) { const S = q.st, d = q.d, u = () => 2 * rng() - 1, T = l => terms(l, k, u), half = Math.PI / q.n, M = new DrumMachine(q, m), H = q.H
  const levers = Array.from({ length: q.discs + 3 }, () => T(S.heart)), clicks = levers.map(() => T(S.click)), lock = T(S.lock), sleeve = T(S.sleeve), gears = T(S.gears), nub = thrower(S.nub, k, u, H), code = levers.map(() => [T(S.code), T(S.code), T(S.side), T(S.side)]), lookFree = lookRoom(q)
  const along = thrower(d.stacks.along, k, u, H), asideE = thrower([...d.stacks.aside, ['hub along its axle, more play', .8]], k, u, H), lookAside = thrower(d.stacks.aside, k, u, H), lineE = thrower(S.line, k, u, H), rows = wordRows2(q, m), all = total(d.stacks.along), wide = (d.tip + d.pegY) / 2 - d.slack / 2
  const test = (row, y) => { let level = -d.df; const e = along(), side = asideE(), up = lineE(), lump = harsh && y.map(() => u() * all * k) // the word drum has room for wide pegs: only the pegs of the look-up drum stand close beside each other
    for (let h = 0; h < H; h++) for (let r = row - 1; r <= row + 1; r++) { const at = (r + q.n) % q.n, w = rows[at][h]; for (const b of [0, 1]) { if (!w[b]) continue; const key = at * 1000 + h * 2 + b, gap = Math.abs((r - row) * d.row + (b - y[h]) * d.s - (harsh ? lump[h] : e(h, key))) - wide; if (r === row && b === y[h] ? gap < -d.land && Math.abs(side(h, key)) < (d.thick + q.wideX) / 2 - d.land : gap < 0) level = Math.max(level, d.levels[w[b] === 2 ? 0 : 1] + up(h, key)) } }
    return level === -d.df ? level + up(0) : level }
  for (let w = 0, line = 0; w < words; w++, line++) { if (M.done || line > 30) { M.reset(); line = 0 } const p = M.plan(Math.floor(rng() * q.starts)), bad = what => ({ what, at: w + 1 }); if (count) count.words++
    const copy = (i, write) => Math.abs(levers[i]() / q.valley + (write ? lock() : clicks[i]() / q.sleeve)) > (write ? half : notch(q).room)
    if (copy(0, true) || copy(1, true) || p.store && copy(2 + p.store, true)) return bad('a disc clicks into the wrong groove'); if (copy(2 + p.ask, false) || copy(1, false) || copy(0, false)) return bad('the axle is read one row off')
    for (let i = 0; i <= q.discs; i++) for (const [a, b] of [[0, 2], [1, 3]]) { const h = code[2 + i][a](), s = Math.abs(code[2 + i][b]()), no = x => codeLift(q, x - s) + h > 2; if (codeLift(q, s) - 2 + h < 0 || no(q.apart) || no(q.clear) || no(TAU * q.codeR / q.n - q.apart - q.clear)) return bad('a latch takes the wrong disc') }
    for (let r = 0; r < 3; r++) { const shared = (lock() + sleeve()) * q.R1 + gears() * q.R1 / q.gearR, own = nub(), side = lookAside(); for (let h = 0; h < H; h++) { const key = (p.w + r) * 100 + h, e = Math.abs(shared + own(h, key)), a = Math.abs(side(h, key)); if (e > lookFree) return bad('the next row of the look-up drum touches a nub'); if (e > (d.pegZ + q.pegW) / 2 - d.land || a > (d.thick + d.pegX) / 2 - d.land) return bad('a peg of the look-up drum misses its nub'); if (a > d.sub - (d.thick + d.pegX) / 2) return bad('a peg of the look-up drum meets the set beside') } }
    if (search) { let got = null, stop = false; for (let i = 0; i < q.n; i++) { const r = (Math.ceil(p.from - 1e-9) + i) % q.n, l = test(r, p.y); if (count) count.rows++; if (l < d.at1) { got = r; stop = l > d.at2; break } }
      if (got != null && !M.free(got, p.y)) return bad('it stops at a forbidden word'); if (got !== (p.next ?? null)) return bad(got == null ? 'no word found though one is allowed' : 'it passes an allowed word'); if (got != null && stop !== (M.wordAt(got) === M.full)) return bad(stop ? 'a word is taken for a full stop' : 'a full stop is not seen') }
    M.word(p.j); if (p.word === M.full) line = 99 }
  return null }
/** what stands on the word drum: for each row and hidden unit [peg for 0, peg for 1], 2: high, 1: low. The row of a full stop has low pegs on both sides, so the feelers go down half as far */
export const wordRows2 = (q, m) => { const full = m.vocab.indexOf('.'); return Array.from({ length: q.n }, (_, r) => Array.from({ length: q.H }, (_, h) => { const p = m.pegs[r]; if (!p) return [2, 2]; const low = m.drumRows[r] === full ? 1 : 0; return [p[h] === 2 ? 2 : low, p[h] === 1 ? 2 : low] })) }
