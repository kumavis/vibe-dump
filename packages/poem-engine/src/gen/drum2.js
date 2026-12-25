// The drum machine, second drawing: sizes, order of moves, margins and simulations. Solids: drum2-parts.js. Notes: docs/drum.md
//   - A word is a place of one axle. On it: the word drum (one ring for each hidden unit) and the memory discs (hearts, as in the reset of a stopwatch). Axle locked, roller pressed on a heart: write. Axle free: read.
//   - One look-up drum does the first layer. Two gears of one size and a gear between them turn it with the axle. It carries three sets of pegs side by side (looked up, before, newest) and is slid along its axle, a third of the way from feeler to feeler, to bring one set over the feelers.
//   - The word is searched at rest: the axle is stepped row by row, the feelers are let down on every row. While a row is allowed they drop deep and hold the pawl off, so the axle stays where it is.
import { PRINTER, total } from './budget.js'
import * as D from './drum.js'
import { leastR } from './drum2-strips.js'
import { GROUP, DrumMachine, startAt, polar, rho, angleAt, pressed, ease, hills } from './drum-machine.js'
export { DrumMachine, startAt, polar, rho, angleAt, pressed, ease, hills }
/** how far a bump lifts a latch that stands x mm beside it; steep: how much longer than high its slopes are */
export const codeLift = (q, x) => 1.07 * Math.max(0, Math.min(q.bump, q.bump - (Math.abs(x) - 1.6) / q.steep))
const up = x => Math.ceil(x * 10 - 1e-6) / 10, rad = Math.PI / 180, TAU = 2 * Math.PI

export const PICK2 = { perG: 36, roller: 12, rollerPin: 2.8, heart: 7.6, disc: 4.6, rest: 23, code: 3, bump: 4.3, steep: 1.14, apart: 8.3, clear: 8.3, st0: { play: .3, pegZ: 3, pressArm: 36, far: .6, reset: 4.5, over: 8.5, arm: 142 }, hang: 53, codeR: 74, sleeve: 26, groove: 1, flank: 35, valley: 26, vee: 5, muHeart: .6, cc: 10, armT: 2.2, armUp: 1.35, play0: .15, sheet: 5,
  back: [[-5, -10, 15], [-14, -39, 16.5], [-18, -70, 20.5], [-13, -110, 16.5], [-11, -130, 14]], backMem: [[-10, -100, 14], [-10, -130, 14]] /* what makes the levers deep, on the side of the drum; further out the high side of a heart comes */, lockR: 80, gearR: 72, side: 61, pegW: 8.6, strips: true, snug: 0, wheel: { teeth: 140, m: 1.5, wide: 23.5 }, ratDeep: 2.6, idle: 2, eps: .6, letGo: 14, step2: 6.25, line: 3.35 / 6.25, over: [29.8, 22.3], slack: .5, wary: .3, wideX: 8.6, plateLow: 14, tail: 37, bore: .1, journal: 3.5, sleeveDog: 47, axle: 21,
  hingeZ: -6, beat: [87, 63.1], pin: 12, ratR: 70, lugY: 87, idler: 40 } // beat: the shaft of the search, from the axle of the drum; pin: throw of its crank, which pulls the pawl; ratR: ratchet; lugY: where cams and lever lift the carriage

/** sizes. R rows with words, H hidden units, discs of the model */
/** The frame fits the drums: every shaft stands where the number of places, hidden units and discs puts it. (Until the seventh round it was drawn for 30 places, and every smaller model stood on that) */
export function machineFor(a = {}) { const o = { ...a.o }; o.valley = Math.max(o.valley || 0, 32.5); /* nearer to the sleeve the hollow of a heart would break into the ways of the keys */ let q; for (let k = 0; k < 160; k++) { q = sized({ ...a, o }); const bad = margins2(q).filter(r => r.ratio < 1.5).map(r => r.name); let done = false
    if (bad.some(x => /^(write|read|heart)/.test(x))) { o.valley = q.valley + .5; done = true } if (bad.some(x => /^look-up: the (next|row before)/.test(x)) || q.strips && q.R1 < leastR(q.n)) { o.R1 = q.R1 + .5; done = true } if (bad.some(x => /next row$/.test(x) && /^ask/.test(x))) { o.codeR = q.codeR + 2; done = true } if (!done) return q } return q }
function sized({ R = 27, H = 10, discs = 6, kind = 'own', places, P = PRINTER, o = {} } = {}) { const q = { ...PICK2, ...o, R, H, discs, kind, P }
  q.n = o.n || places || [...Array(9).keys()].map(k => R + 1 + k).find(n => n % 4 === 0); q.starts = q.n; q.perG = o.perG || 36 /* ten turns a word. Eight (perG 45) are quick enough on a small drum, but ask a third more of the hand and of every pin */; q.wheel = { ...q.wheel, teeth: Math.round(14 * 360 / q.perG), m: q.perG > 40 ? 1.75 : q.wheel.m }; // the drum is spun by hand: every place can be the first
  q.step = 360 / q.n; q.armRow = Math.min(Math.round(170 / q.step), q.n / 2 - 1); q.armLong = q.armRow * q.step - 90 /* so half the bore is left whole for the keys */; q.R1 = Math.max(30, q.R1 || 0); q.pegW *= Math.max(1, q.n / 30) ** .7 /* more places than the frame is made for: a larger drum */
  if (q.n < 24) q.back = [[-5, -10, 14], [-10, -39, 13.5], [-15, -72, 17], [-13, -110, 16], [-11, -130, 14]]; // the post of the slide stands lower beside its levers
  if (q.n < 28) q.rollerPin = 2.9; // a small drum turns faster and its sheets have room
  q.mue = q.muHeart * q.rollerPin / q.roller; q.rho0 = q.valley + q.roller; const v = q.vee * rad, r1 = q.rho0 * (1 + v), e = Math.exp(q.mue * (Math.PI - v)); q.xx = q.cc / q.mue; q.rise = (r1 + q.xx) * (e - 1); q.rho1 = r1 + q.rise
  q.heartR = q.rho1 - q.roller; q.codeR = Math.max(q.codeR, q.heartR + 7)
  const hang = q.rho1 + 1.5 + (q.apart + q.clear) * 1.6 + 3; q.Q = [hang, q.codeR + q.hang]; q.L = Math.hypot(hang - q.rho0, q.Q[1]); q.rT = Math.hypot(...q.Q) - q.codeR; const th = y => Math.asin((y - hang) / q.L)
  q.rest = Math.max(q.rest, Math.sqrt(2 * (1.07 * q.bump - .25) / (1 / q.rT + 1 / q.codeR))); // so far from the drum that the highest bump leaves a latch below the edge of bar M
  q.in = th(q.rho0); q.store = th(q.rho1 + 1.5); q.ask = q.store + q.apart / q.rT; q.off = q.store + (q.apart + q.rest) / q.rT; q.barOff = q.off + 2 / q.rT; q.wipe = 13; q.barOut = q.off + q.wipe / q.rT /* at rest bar M stands so far out that its second edge has pressed every latch down again */
  const tip = polar(q, th(q.rho1)); q.tilt = tip.a; const w = TAU / q.n, i = Math.floor((Math.PI + tip.a) / w) + .5, near = [i - 1, i, i + 1].sort((a, b) => Math.abs(a * w - Math.PI - tip.a) - Math.abs(b * w - Math.PI - tip.a))[0]; q.skew = near * w - Math.PI - tip.a
  // the station: feelers, blade and carriage as in drum.js, but read at rest: no sloping pegs, three levels
  const station = () => D.stationFor({ rows: q.n, ins: q.n, H, P, o: { front: 89.999,  slack: q.slack, plateLow: q.plateLow, tail: q.tail, ...q.st0, rest: { step: q.step2, lockR: q.lockR, snug: q.snug, wary: q.wary, dog: q.sleeveDog, over: q.over, strips: q.strips } } }); for (let i = 0; i < 3; i++) { q.d = station(); q.lockR = Math.min(80, q.d.Rw - 18); q.sleeveDog = Math.max(35.5, Math.min(47, .573 * q.d.Rp)) } const d = q.d
  // what goes with the radius of the word drum: lock wheel (it turns under the end of the carriage), dogs, ratchet, shaft of the search (under the lugs of the carriage)
  const k = q.n / 28; q.ratR = o.ratR || 70 * k ** .8; q.beat = [87 - Math.max(0, 28 - q.n) * .75, d.Rw - 34.9];
  d.hingeZ = q.hingeZ; d.sway = Math.abs(D.carriage(d, d.uf).y) * 1; { const y = u => D.carriage(d, u).y; q.nubY = (y(d.uc) + y(d.uf)) / 2; q.nubSwing = Math.abs(y(d.uc) - y(d.uf)) / 2 } // the nubs move a little sideways while they are pushed: the drum stands for the middle of that
  d.levels = [-d.dr - d.lost, -d.dr - d.lost - q.step2, -d.df]; d.at1 = -d.dr - d.lost - q.step2 * q.line; d.at2 = -d.dr - d.lost - q.step2 * 1.5 // held, full stop, any other word; and the two lines between them. The first line stands a little low: a held row is safer than an allowed one, so a word is rather missed than wrong
  q.press = [-d.yIn + q.nubY, d.nub + d.uc]; q.D = [q.press[0] - q.R1 * Math.sin(q.side * rad), q.press[1] + q.R1 * Math.cos(q.side * rad)]; q.sub = TAU / q.n; q.gearR = Math.min(72, .362 * Math.hypot(q.D[0], q.D[1] - d.Zd))
  q.teethD = 80; q.mD = 2 * q.gearR / q.teethD
  q.T = 360 / q.perG // turns of the right handle for one turn of the programme shaft; the search takes as many turns of the left handle as rows have to be stepped over
  q.bank = bankOf(q); q.st = stacks2(q, P); return q }

/** the notches of the lock: sharp ridges between them, so that the wedge finds a notch wherever the axle stands. top: half their width at the rim, deep: depth, room: how far beside its notch (rad) the axle may stand */
export const NOTCH = { flank: 38, floor: .5, ridge: .3 }
export const notch = q => { const top = Math.PI * q.lockR / q.n - NOTCH.ridge; return { top, deep: (top - NOTCH.floor) / Math.tan(NOTCH.flank * rad), room: (top - 1.3) / q.lockR } }

/** what may go wrong, in mm at the place named, or as an angle where the list says so (rad) */
export function stacks2(q, P = PRINTER) { const r2 = 2 * P.rnd, b = q.bore
  const lock = [['lock lever on its axle, sideways', (.1 + r2) / q.lockR], ['wedge and notch', (r2 + P.corner) / q.lockR], ['a crumb', P.blob / q.lockR]] // angle of the lock wheel
  const sleeve = [['hub of the drum on the flange of the sleeve: dogs, play and walls', (q.snug + r2) / q.sleeveDog]]
  const heart = [['lever on its axle: play and walls', .1 + r2], ['roller on its pin: play and walls', .1 + r2], ['lever axle and drum axle in their plate', P.rnd + .1], ['walls of the heart', P.rnd + P.corner], ['drum axle in its bearing, play', .15 + r2], ['disc on its sleeve, play', .1 + r2], ['roller not quite in the hollow: cam, lever, crumb', 2 * P.rnd + P.blob + .15], ['play of a bent bar, lever and axle under load', .4], ['fork of the cam roller stands askew', .15]]
  const gears = [['teeth of the drum and the gear between, play', .16 + P.rnd * 2], ['teeth of the gear between and the look-up drum, play', .16 + P.rnd * 2], ['bearings of both, play', .15 + r2]] // mm at the pitch circle
    const line = [...q.d.stacks.blocked, ['ledge that holds the pawl: its height, axle of the pawl', .1 + r2]]
    return { lock, sleeve, heart, gears, line, click: [['tooth and nose', r2 + P.corner], ['a crumb', P.blob]],
    nub: [['nub, pegs', r2 + 2 * P.corner], ['fat', 2 * P.sys], ...q.strips ? [['strip in its slot: play and walls', .1 + r2], ['strip leans in its slot, by its play on both sides', .2 * 15 / 13]] : [['stave on its hub: tongues in their V', q.snug + r2]], ['hub on its square axles, play', .15], ['look-up drum on its axle, play', .1 + r2], ['axle of the look-up drum beside its place, seam', P.seam + .1], ['feelers on their edge, hinge play', r2 + q.d.hingePlay / 2]],
    code: [['tail and rim', r2 + P.corner], ['hinge of the latch, play', .1 + r2], ['lever stands askew', .25], ['code plate on the axle', .15 + r2], ['bar', .1 + r2], ['a crumb', P.blob]],
    side: [['tail: width and place', P.rnd + 2 * P.corner], ['lever and latch', .2 + 2 * r2], ['code plate turned on its sleeve: noses in their grooves', P.rnd * q.codeR / q.sleeve], ['axle locked', .15], ['bar R: cam, axle', .35]] } }

/** outline of one peg of the look-up drum, as it stands in the frame when it is k rows beside the feelers (against the clock seen from the right end). Its end is level when it is over the nub */
export function lookPeg(q, k = 0, w = q.pegW / 2, deep = 1) { const a = q.side * rad, tall = q.d.peg1, R = q.R1, u = [Math.sin(a), -Math.cos(a)], back = [-u[0], -u[1]], p = [[-w, 0], [w, 0]].map(([y]) => [R * u[0] + y, R * u[1]]), long = p.map((c, i) => [c[0] + back[0] * (tall + deep), c[1] + back[1] * (tall + deep)]), pts = [p[0], p[1], long[1], long[0]], t = k * q.sub, c = Math.cos(t), s = Math.sin(t); return pts.map(([y, z]) => [y * c - z * s, y * s + z * c]) }
/** free way beside a nub that pushes up between the pegs of the neighbouring rows */
export function lookRoom(q) { const d = q.d, w = d.pegZ / 2, y0 = q.press[0] - q.D[0], z0 = q.press[1] - q.D[1], high = d.uf - d.uc; let room = 99
  for (const k of [-1, 1]) { const p = lookPeg(q, k); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; for (let j = 0; j <= 40; j++) { const y = a[0] + (b[0] - a[0]) * j / 40, z = a[1] + (b[1] - a[1]) * j / 40; if (z > z0 - 1 && z < z0 + high + .5) room = Math.min(room, Math.abs(y - y0) - w) } } } return room }

/** a feeler is being pushed: way left between the outer side of its nub and the peg of the row before, which stands below and beside it. Until the drum of strips no sum looked here, and the drawing had 1.7 mm for a sum of 2.3 */
export function besideRoom(q) { const d = q.d, side = [...(q.strips ? D.underNub(d) : [[-d.pressArm - d.pegZ / 2, -4]]), [-d.pressArm - d.pegZ / 2, d.zn]], p = lookPeg(q, -1).map(([y, z]) => [y + q.D[0], z + q.D[1]]), near = (a, b, c) => { const v = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((c[0] - a[0]) * v[0] + (c[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2))); return Math.hypot(a[0] + v[0] * t - c[0], a[1] + v[1] * t - c[1]) }; let room = 99
  for (let u = d.uc; u <= d.uf + .01; u += (d.uf - d.uc) / 20) { const c = D.carriage(d, u); let a = -d.th; while (a < .4 && D.nubAt(d, c, a, -1)[1] > q.press[1]) a += .002; const o = side.map(([y, z]) => [c.y + y * Math.cos(a) - z * Math.sin(a), c.z + y * Math.sin(a) + z * Math.cos(a)]); for (let i = 0; i + 1 < o.length; i++) for (let j = 0; j < p.length; j++) room = Math.min(room, near(o[i], o[i + 1], p[j]), near(p[j], p[(j + 1) % p.length], o[i]), near(p[j], p[(j + 1) % p.length], o[i + 1])) } return room }

/** margins of everything that decides, worst sum */
/** the axle turns under feelers that have just been pushed back: way left between their raised nubs and the corners of passing pegs. The carriage has sunk to its waiting height by then, which also puts the blade between the teeth again */
export function passRoom(q) { const d = q.d, a = q.side * rad, r = Math.hypot(q.R1 * Math.sin(a) + q.pegW / 2, q.R1 * Math.cos(a)), p = D.nubAt(d, D.carriage(d, levels.park), -d.th - d.reset * rad, -1); return Math.min(...[-1, 0, 1].map(k => Math.hypot(p[0] + k * d.pegZ / 2 - q.D[0], p[1] - q.D[1]))) - r }
/** the feelers swing a little when the carriage falls: way left between a feeler and the pegs beside it, at its tip and where its shank stands beside the tops of the pegs, at the lowest place */
export function deepRoom(q) { const d = q.d, u = -d.df, c = D.carriage(d, u), at = b => D.tipAt(d, b > 0), up = d.df - d.dr; let room = 99
  for (const b of [-1, 1]) for (const p of [at(-b), at(b) + d.row, at(b) - d.row, at(-b) + d.row, at(-b) - d.row]) for (const [r, w] of [[d.tail, d.tip], [d.tail - up, D.SHANK]]) { const a = b * d.th + c.y / (d.zb - u - 2.5), y = c.y + r * Math.sin(a); room = Math.min(room, Math.abs(y - p) - (w + d.pegY) / 2) } return room }
/** where a ring stands along the axle. It sits on its own three stops on the hub, so the heights of the rings before it do not add up, and nothing is set by measure. (Eight rings on each other would put the last one .8 mm off; until the seventh round they were set with rings of paper) */
/** the sum along the axle for the word drum: the springs of the look-up drum are not in it */
const beside = d => d.stacks.aside.filter(([n]) => !/^tired springs/.test(n)), stacked = q => [['ring on its own stops: layers of hub and ring', PRINTER.layer], ['ring between its stops and the next ring: play', .075], ['hub printed standing, carriage lying: they shrink differently', q.d.W * PRINTER.scale]]
export function margins2(q) { const S = q.st, d = q.d, half = Math.PI / q.n, row = (name, room, stack) => ({ name, room, stack, need: total(stack), ratio: room / total(stack) }), x = (l, k) => l.map(([n, v]) => [n, v * k])
  const tipOff = half * q.heartR, reach = q.mue * (q.roller + 1), k1 = q.R1 / q.gearR
  const toLook = [...x(S.lock, q.R1), ...x(S.sleeve, q.R1), ...x(S.gears, k1), ...S.nub]
  const stationRows = D.margins(d).filter(r => !/foot|28-row|start:|after a held|lifter|block|gate|tips clear the drum/.test(r.name))
  return [row('write: the disc clicks into the groove of this row', half * q.valley, [...S.heart, ...x(S.lock, q.valley)]), row('read: the axle stops within reach of the right notch', notch(q).room * q.valley, [...S.heart, ...x(S.click, q.valley / q.sleeve)]),
    row('heart: with the hollow opposite, the roller still finds a side', tipOff - reach, S.heart), row('look-up: the next row misses the feelers', lookRoom(q) - q.nubSwing, toLook), row('look-up: the row before stays beside the nub that is pushed', besideRoom(q), toLook), row('look-up: the right row meets the feelers', (d.pegZ + q.pegW) / 2 - d.land - q.nubSwing, toLook),
    ...(() => { const h = total(S.code), b = total(S.side), pitch = TAU * q.codeR / q.n, joint = (name, ok) => { let k = 0; while (k < 9 && ok(k + .01)) k += .01; return { name, room: k * (h + b), stack: [...S.code, ...S.side], need: h + b, ratio: k } }, apart = way => k => 2 - codeLift(q, way - b * k) >= h * k
      return [joint('ask, store: a bump brings the latch in front of the bar', k => codeLift(q, b * k) - 2 >= h * k), joint('ask and store do not take each other\'s bumps', apart(q.apart)), row('a latch at rest stays below the edge of bar M, whatever stands under it', 2 - 1.07 * q.bump + q.rest ** 2 / 2 * (1 / q.rT + 1 / q.codeR), S.code), joint('ask, store: nor those of the next row', apart(pitch - q.apart))] })(),
    row('search: a peg of the word drum stands under its feeler', (d.thick + q.wideX) / 2 - d.land, [...beside(d), ['hub along its axle, more play than the feelers', .8], ...stacked(q)]), row('search: the fins of the rings pass beside the cams of the left handle', d.pitch / 4 - q.wideX / 4 - 2.05, [['drum along its axle: play and walls', .15 + 2 * PRINTER.rnd], ...stacked(q), ['shaft of the search along its bearings: play and walls', .15 + 2 * PRINTER.rnd], ['cams on their shaft: walls', 2 * PRINTER.rnd]]), row('search: a held row stays above the line that holds the pawl', -d.at1 + d.levels[0], S.line), row('search: an allowed row falls below it', -d.levels[1] + d.at1, S.line), row('look-up: pegs pass over the nubs of feelers that were pushed back', passRoom(q), d.stacks.early), row('search: down between the pegs a feeler stays clear of them (a touch only rubs: 1.0 is asked)', deepRoom(q), d.stacks.along), row('end: a full stop stays above the line that frees the crank', -d.at2 + d.levels[1], S.line), row('end: any other word falls below it', d.at2 + d.df, S.line), ...stationRows] }

/** What the programme shaft does, in degrees of its own turn. The lock begins to close 5 degrees after a roller is home, and the carriage pushes no feeler before the lock is shut: axle and drums need that time to come to rest (check-drum2 speed). set: here the discs can be set by hand, their keys are drawn in. It makes one turn for ten of the right handle and then rests while the word is searched with the left one. Four numbers: starts to go in, is in, starts to go out, is out.
 *  spin: while it stands here the axle is free and nothing touches the discs: the drum is spun by hand. cliff: the carriage is let down on the row that the spin gave: the first test.
 *  shift: the look-up drum is slid to looked up (-1), before (0), newest (1) */
export const PLAN2 = { A: [[8, 38, 46, 60], [218, 266, 279, 291]], B: [[140, 188, 201, 214], [290, 317, 325, 338]], ask: [48, 108, 121, 146], store: { own: [290, 317, 325, 345], after: [208, 217, 290, 317, 325, 337] },
  R: { own: [[14, 38, 48, 66, 1], [260, 289, 310, 324, 2]], after: [[14, 38, 56, 66, 1], [201, 208, 218, 228, 2]] }, away: [218, 228, 269, 281, .06],
  free: [[45, 53, 113, 121], [137, 145, 193, 201], [216, 224, 271, 279], [325, 333, 345, 352], [354.5, 359.5, 360, 368]], keys: [[2, 10, 38, 46], [280, 288, 317, 325]], brake: [[47, 55, 270, 278], [332, 340, 345, 351, 2.5]], climb: [1, 28], bail: [28, 43, 46, 92], bailReady: [305, 340], sink: [46, 53], lift: [[104, 136, 137, 148], [185, 214, 215, 226], [262, 294, 297, 309]],
  ready: [[1, 14], [246, 260]], shift: [[305, 347], [148, 177], [226, 256]], start: 12, set: [10, 14], spin: [338, 345], cliff: [352, 355] }
/** how a roller goes in while the axle is read: fast at first, where it only comes near, and slow where the heart is about to stop the axle */
const LAW = (() => { const n = 400, c = [0]; for (let i = 0; i < n; i++) { const u = (i + .5) / n; c.push(c[i] + u ** .1 * (1 - u) ** .7) } return c.map(v => v / c[n]) })()
export const readLaw = x => { x = Math.max(0, Math.min(1, x)) * 400; const i = Math.min(399, Math.floor(x)); return LAW[i] + (LAW[i + 1] - LAW[i]) * (x - i) }
const readHill = (p, [a, b, c, d]) => p < c ? readLaw((p - a) / (b - a)) : 1 - ease((p - c) / (d - c))
const hill = (p, [a, b, c, d, h = 1], law = ease, back = ease) => h * (law((p - a) / (b - a)) - back((p - c) / (d - c))), mix = (a, b, x) => a + (b - a) * x
export const levels = { up: 1, park: 2 }
/** how far the programme shaft has the lock out of its notch, 0 to 1. At rest it is out: then the lock belongs to the search */
export const freeAt = g => Math.max(hills(g, PLAN2.free), hills(g + 360, PLAN2.free))
/** the keys that hold the discs to the axle by shape. 1: they stand in the discs, and disc and axle turn as one; 0: they are drawn in, and a disc can be turned on the axle that is locked. A little over 1: the comb is pressed on and rubs, so that the axle does not run ahead of its roller while it is read */
export const PRESSED = .23
export const keysAt = g => 1 - hills(g, PLAN2.keys) + PRESSED * hills(g, PLAN2.brake)
/** height that the cam of the programme shaft gives the carriage */
/** for the two rollers that write at the same time, B and a memory disc: slower at first, where their cams are steep, so that the hand feels the same pull from end to end */
export const WRITE = { e: .1, k: .8 }
export const writeLaw = (() => { const n = 400, c = [0], v = u => Math.min(1, u / WRITE.e, (1 - u) / WRITE.e) * (1 + WRITE.k * (u - .5)); for (let i = 0; i < n; i++) c.push(c[i] + v((i + .5) / n)); return x => { x = Math.max(0, Math.min(1, x)) * n; const i = Math.min(n - 1, Math.floor(x)); return (c[i] + (c[i + 1] - c[i]) * (x - i)) / c[n] } })()
export const SOFT = { a: 1.25 }
const soft = x => ease(Math.max(0, x) ** SOFT.a)
/** for the lift: even speed with short soft ends, so that its cam is nowhere steeper than it must be */
const even = x => trapeze(x, .2), trapeze = (x, e) => { x = Math.max(0, Math.min(1, x)); const v = 1 / (1 - e); return x < e ? v * x * x / 2 / e : x > 1 - e ? 1 - v * (1 - x) ** 2 / 2 / e : v * (x - e / 2) }, rise = (g, [a, b, c, d]) => g < c ? even((g - a) / (b - a)) : 1 - ease((g - c) / (d - c))
export function liftAt(q, g) { const P = PLAN2, l = levels, d = q.d, low = -d.df - 1; if (g < P.climb[1]) return mix(low, d.uu, even((g - P.climb[0]) / (P.climb[1] - P.climb[0])))
  if (g >= P.cliff[0]) return mix(l.park, low, Math.min(1, (g - P.cliff[0]) / (P.cliff[1] - P.cliff[0]))); if (g < P.lift[0][0]) return mix(d.uu, l.park, ease((g - P.sink[0]) / (P.sink[1] - P.sink[0]))); return P.lift.reduce((s, h) => Math.max(s, mix(l.park, d.uf, rise(g, h))), l.park) }
/** One beat of the search is one turn of the left handle, f 0 to 1. At rest (0) the last test stands: carriage down, lock out. An allowed row lets the carriage so deep that its lug stands behind a wall of the cam: the handle cannot be turned on.
 *  up: the carriage leaves the pegs. push (free numbers of the crank): the pawl pulls the drum one row on. in: the lock shuts and sets the axle right. down: the feelers are let down, not quite as deep as they may go. out: the lock opens. drop: the rest of the way, which opens the right handle */
export const BEAT = { up: [.03, .33], bdc: .12, in: [.63, .71], down: [.7, .885], out: [.89, .95], drop: [.95, .995] }
/** the pawl hangs on a pin of the left handle and hooks into the ratchet. Where its hook stands (angle round the drum, against the clock from the right) */
export function hookAt(q, f) { const a0 = q.hook.a0 + TAU * (f - BEAT.bdc) * q.hook.dir, p = [q.beat[0] + q.pin * Math.cos(a0), q.beat[1] + q.pin * Math.sin(a0)], l = Math.hypot(...p), reach = r => Math.atan2(p[1], p[0]) - Math.acos((l * l + r * r - q.hook.L ** 2) / 2 / l / r); return { pin: p, at: Math.max(reach(q.ratR - q.ratDeep), reach(q.ratR - .1)) } } // the hook touches the foot of the tooth or its tip, whichever comes first
function hookOf(q) { const l = Math.hypot(...q.beat), r = q.ratR - q.ratDeep, L = Math.sqrt(l * l - r * r), at = Math.atan2(q.beat[1], q.beat[0]) - Math.acos(r / l), n = [r * Math.cos(at), r * Math.sin(at)]; q.hook = { L, dir: -1, a0: Math.atan2(n[1] - q.beat[1], n[0] - q.beat[0]) }; let lo = [9, 0], hi = [-9, 0]; for (let f = 0; f < 1; f += .002) { const a = hookAt(q, f).at; if (a < lo[0]) lo = [a, f]; if (a > hi[0]) hi = [a, f] } Object.assign(q.hook, { low: lo[0], high: hi[0], lowF: lo[1], highF: hi[1], idle: hi[0] - lo[0] - TAU / q.n }); return q.hook }
/** bank of the resting pawl. It was found by hand for 28 places; for others it stands in the same place beside the pawl, when the hook hangs as far off its ratchet as there */
function bankOf(q) { hookOf(q); const rest = (h, ratR, f) => { const p = hookAt(h, 0).pin, c = Math.cos(f), s = Math.sin(f), at = ([y, z]) => [p[0] + y * c - z * s, p[1] + y * s + z * c], k = h.hook.L; return { p, c, s, gap: Math.hypot(...at([.1, -k])) - ratR } }
  const base = { ...q, beat: [87, 63.1], ratR: 70 }; hookOf(base); const own = [59, -74], tail = [12, -125], turn = h => { let f = -1.4, was = null; for (; f < .8; f += .0005) { const g = rest(h, h.ratR, f).gap - 3; if (was != null && was < 0 && g >= 0) return f; was = g } return 0 }, fb = turn(base), b = rest(base, 70, fb), v = [own[0] - b.p[0], own[1] - b.p[1]], loc = [v[0] * b.c + v[1] * b.s, -v[0] * b.s + v[1] * b.c + base.hook.L], f = turn(q), r = rest(q, q.ratR, f), l = [loc[0], loc[1] - q.hook.L]; hookOf(q)
  return { at: [r.p[0] + l[0] * r.c - l[1] * r.s, r.p[1] + l[0] * r.s + l[1] * r.c], tail: [tail[0], tail[1] + base.hook.L - q.hook.L], f } }
export function beatAt(q, f) { const B = BEAT, u = ([a, b]) => ease((f - a) / (b - a)), low = -q.d.df - 1, wait = (q.d.at1 + q.d.at2) / 2 - 1; const h = hookAt(q, f).at - q.hook.low - q.hook.idle; return { push: f > .2 && f < q.hook.highF + .001 ? Math.max(0, Math.min(1, h / (TAU / q.n))) : f >= q.hook.highF ? 1 : 0, level: f < .5 ? mix(low, levels.up, u(B.up)) : mix(mix(levels.up, wait, u(B.down)), low, u(B.drop)), free: 1 - u(B.in) + u(B.out) } }
/** t: turns of the handles since the beginning of the word, first the right one (g: angle of the programme shaft), then the left one (s: beats) */
export const clock = (q, t) => ({ g: Math.max(0, Math.min(360, t * q.perG)), s: Math.max(0, t - q.T) })
export const tOf = (q, g) => g / q.perG
/** steps the drum makes in the search of a word; null: none is allowed */
export const stepsOf = p => p.next == null ? null : Math.round(p.way - .5)

/** where everything stands; same names as pose() in drum-machine.js */
export function pose2(q, p, t, mark) { const { n } = q, w = TAU / n, { g, s } = clock(q, t), kind = q.kind === 'after' ? 'after' : 'own', P = PLAN2, o = { t, g, s }, lever = x => mix(q.store, q.in, x)
  o.A = lever(Math.max(hill(g, P.A[0]), readHill(g, P.A[1]))); o.B = lever(Math.max(readHill(g, P.B[0]), hill(g, P.B[1], writeLaw, soft /* it leaves gently: when it left as fast as it came to rest, its cam fell away under the roller and the lever dropped after it, 1.4 mm */))); const out = kind === 'own' ? q.barOut : q.barOff, hook = (q.barOff - q.store + 2 / q.rT) / (q.barOff - q.in), S = P.store;
  const h = hills(g, P.R[kind]), far = P.R[kind].find(r => g < r[3] + .01)?.[4] ?? 1, R = mix(q.off, far === 1 ? q.ask : q.store, h / far), wait = 2 / q.rT
  // bar M stands 2 mm behind the levers while bar R lets them down to the drum, whatever their way; then it pushes, and goes back far enough to press the latches down
  const push = (th, w, [a, b, c, d], law = ease, back = ease) => g < w[0] ? out : g < a ? R + wait + (out - q.barOff) * (1 - ease((g - w[0]) / (w[1] - w[0]))) : g < c ? mix(th + wait, q.in, law((g - a) / (b - a))) : mix(q.in, out, back((g - c) / (d - c)))
  o.M = g < P.ready[1][0] || kind !== 'own' ? push(q.ask, P.ready[0], P.ask, readLaw) : push(q.store, P.ready[1], S.own, writeLaw /* B and a disc are stored at the same time, the heaviest moment for the hand */, x => trapeze(x, .12) /* back in 20 degrees: in 17, and with the softer curve the cam was so steep there that it cut into the arm beside its roller */); if (kind !== 'own') o.M -= (out - q.in) * (hook * ease((g - S.after[0]) / (S.after[1] - S.after[0])) + (1 - hook) * ease((g - S.after[2]) / 38) - ease((g - S.after[4]) / 14))
  o.R = R + (kind === 'after' ? hill(g, P.away) : 0) /* stored under the word before: one lever hangs in the bar while the axle turns, so the others stand further back, where a bump that passes cannot lift their latches against the bar */
  const asking = g > P.ask[0] && g < P.ask[3], storing = p.store && g > (kind === 'own' ? S.own[0] : S.after[0]) && g < (kind === 'own' ? S.own[3] : S.after[5])
  o.mem = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store ? Math.min(o.R, o.M) : o.R); o.caught = mark.disc.map((_, k) => asking && k === p.ask || storing && k === p.store)
  let at = p.w; const pull = (to, th) => { at = to + pressed(q, (at - to) * w, th) / w }, last = (h, th) => g >= h[1] ? q.in : th
  if (g > P.free[0][0]) pull(p.v, last(P.ask, Math.min(o.R, o.M))); if (g > P.free[1][0]) pull(p.b, last(P.B[0], o.B)); if (g > P.free[2][0]) pull(p.w, last(P.A[1], o.A)); at -= n * Math.round((at - p.w) / n)
  if (g > P.free[2][3]) at = p.w
  // chance: the hand spins the drum; it comes to rest anywhere, the lock sets it on a row
  const rows = Math.round(p.from + .5 - p.w); at += rows * ease((g - P.spin[0]) / (P.spin[1] - P.spin[0]))
  // search: a step is made in the pushing part of a beat unless the last test let the carriage drop
  const steps = stepsOf(p) ?? 999, k = Math.floor(s + 1e-9), f = Math.max(0, s - k), b = beatAt(q, f), done = b.push
  if (g >= 360) at += k < steps ? k + done : steps; o.f = f; o.tests = g < P.cliff[1] ? -1 : k + (f >= BEAT.down[1] ? 1 : 0); o.found = o.tests >= steps; o.axle = at;
  o.free = Math.min(b.free, freeAt(g)); o.cam = [liftAt(q, g), b.level]; o.level = Math.max(...o.cam)
  // the feelers stop the carriage on the pegs of the row below them
  o.deep = p.levelAt ? p.levelAt(g < P.climb[1] ? p.w : Math.round(at), g < P.climb[1]) : -q.d.df; o.level = Math.max(o.level, o.deep)
  const write = (m0, th, h) => g >= h ? p.w : at - pressed(q, (at - m0) * w, th) / w
  o.mark = { A: g > P.A[0][0] ? write(mark.A, o.A, P.A[0][1]) : mark.A, B: g > P.B[1][0] ? write(mark.B, o.B, P.B[1][1]) : mark.B, disc: mark.disc.map((m0, k) => { const h = kind === 'own' ? S.own : S.after.slice(2); return k && k === p.store && g > h[0] ? write(m0, o.mem[k], h[1]) : m0 }) }
  o.shift = shiftAt(g); o.bail = bailIn(g); o.keys = keysAt(g); return o }
/** the look-up drum along its axle: -1 looked up, 0 before, 1 newest */
export const shiftAt = g => { const P = PLAN2.shift, k = ([a, b]) => ease((g - a) / (b - a)); return -1 + k(P[1]) + k(P[2]) - 2 * k(P[0]) }
export const bailIn = g => hill(g, PLAN2.bail)

/** which errors are walls (made once, by the printer) and which fall anew at every move */
const anew = /play|crumb|quite|askew|locked|pushed|on its edge/
const terms = (list, k, u) => { const wall = list.filter(([n]) => !anew.test(n)).reduce((s, [, v]) => s + u() * v * k, 0), each = list.filter(([n]) => anew.test(n)); return () => each.reduce((s, [, v]) => s + u() * v * k, wall) }
/** Whose is an error? Decides what moves together when a machine is thrown. all: one number for the whole machine (one printer, one lock, one axle). long: a part as long as the drum that is bent or stands askew: neighbours move together, the ends may differ.
 *  feeler, ring: one number for each hidden unit, the same in every row. peg: each peg its own. The word `play` in a name (or a crumb) means: anew at every move, else once when it is printed. A term that has two sources is halved */
export const OWNER = [[/^blade in its slot|^feeler between|^feeler leans|^feelers on their edge/, 'feeler'], [/two walls, and both thin/, 'feeler', 'all'], [/not straight|^knife edge|askew|^hinge: play|^shrinkage/, 'long'], [/^ring on its hub|^segment/, 'ring'], [/^edges of tip and peg/, 'feeler', 'peg'], [/^nub, pegs/, 'ring', 'peg'], [/^height of a peg/, 'peg'], [/^tip of the feeler|^walls$/, 'feeler'], [/./, 'all']]
export const ownersOf = n => OWNER.find(([re]) => re.test(n)).slice(1)
/** Terms with one cause get one number: a feeler leans because it has play, by as much as it has; and a printer that lays walls fat lays them all fat */
export const CAUSE = [[/^feeler between its walls: play|^feeler leans between/, 'play of the feeler'], [/fat or thin|both thin|^fat$|^walls$/, 'fat or thin walls'], [/^hinge|askew in its hinge/, 'hinge of the carriage']]
/** throws one sum for every hidden unit: a call gives a function (h, peg) -> error, with one new value of everything that falls anew */
function thrower(list, k, u, H) { const items = list.flatMap(([n, v]) => { const o = ownersOf(n), cause = CAUSE.find(([re]) => re.test(n))?.[1]; return o.map(who => ({ v: v * k / o.length, who, cause: cause && who !== 'peg' ? cause + who : null, anew: anew.test(n) })) }), u0 = u, one = ({ v, who, cause }, i, all, seen = all.seen ||= {}) => { const had = cause && seen[cause], keep = cause && !had ? seen[cause] = [] : null; let at = 0; const u = had ? () => had[at++] ?? u0() : keep ? () => { const x = u0(); keep.push(x); return x } : u0; if (who === 'all') { const e = v * u(); return () => e } if (who === 'long') { const a = Math.PI * u(), b = Math.PI * u(); return h => v * Math.sin(a + b * (H > 1 ? h / (H - 1) - .5 : 0)) } if (who === 'peg') { const m = new Map(); return (h, key) => { if (key == null) return 0; if (!m.has(key)) m.set(key, v * u()); return m.get(key) } } const e = Array.from({ length: H }, () => v * u()); return h => e[h] }
  const fixed = items.filter(i => !i.anew).map(one), fresh = items.filter(i => i.anew); return () => { fresh.seen = null; const f = fresh.map(one); return (h, key) => fixed.reduce((s, g) => s + g(h, key), 0) + f.reduce((s, g) => s + g(h, key), 0) } }
/** what decides the bits themselves: is a feeler pushed past the middle, does it stay there, is it pushed back? */
const BITS = /pushed feeler|left alone|^reset|clears the input/
/** One machine printed with errors k times those of budget.js, every term of every sum thrown on its own, writes until `words` words are done. Returns the first thing that goes wrong or null.
 *  harsh: the errors of a tip along the row are thrown as one number over the whole worst sum, as in the simulations of the first drawing. That is far more than the terms give together */
export function sloppy2(q, m, rng, { k = 1, words = 30, search = true, harsh = false, count } = {}) { const S = q.st, d = q.d, u = () => 2 * rng() - 1, T = l => terms(l, k, u), half = Math.PI / q.n, M = new DrumMachine(q, m), H = q.H
  const levers = Array.from({ length: q.discs + 3 }, () => T(S.heart)), clicks = levers.map(() => T(S.click)), lock = T(S.lock), sleeve = T(S.sleeve), gears = T(S.gears), nub = thrower(S.nub, k, u, H), code = levers.map(() => [T(S.code), T(S.code), T(S.side), T(S.side)]), lookFree = lookRoom(q)
  const along = thrower(d.stacks.along, k, u, H), asideE = thrower([...beside(d), ['hub along its axle, more play', .8], ...stacked(q)], k, u, H), lookAside = thrower(d.stacks.aside, k, u, H), lineE = thrower(S.line, k, u, H), bits = margins2(q).filter(r => BITS.test(r.name)).map(r => ({ room: r.room, err: thrower(r.stack, k, u, H) })), rows = wordRows2(q, m), all = total(d.stacks.along), wide = (d.tip + d.pegY) / 2 - d.slack / 2
  const test = (row, y) => { let level = -d.df; const e = along(), side = asideE(), up = lineE(), lump = harsh && y.map(() => u() * all * k) // the word drum has room for wide pegs: only the pegs of the look-up drum stand close beside each other
    for (let h = 0; h < H; h++) for (let r = row - 1; r <= row + 1; r++) { const at = (r + q.n) % q.n, w = rows[at][h]; for (const b of [0, 1]) { if (!w[b]) continue; const key = at * 1000 + h * 2 + b, gap = Math.abs((r - row) * d.row + (b - y[h]) * d.s - (harsh ? lump[h] : e(h, key))) - wide; if (r === row && b === y[h] ? gap < -d.land && Math.abs(side(h, key)) < (d.thick + q.wideX) / 2 - d.land : gap < 0) level = Math.max(level, d.levels[w[b] === 2 ? 0 : 1] + up(h, key)) } }
    return level === -d.df ? level + up(0) : level }
  for (let w = 0, line = 0; w < words; w++, line++) { if (M.done || line > 30) { M.reset(); line = 0 } const p = M.plan(Math.floor(rng() * q.starts)), bad = what => ({ what, at: w + 1 }); if (count) count.words++
    const copy = (i, write) => Math.abs(levers[i]() / q.valley + (write ? lock() : clicks[i]() / q.sleeve)) > (write ? half : notch(q).room)
    if (copy(0, true) || copy(1, true) || p.store && copy(2 + p.store, true)) return bad('a disc clicks into the wrong groove'); if (copy(2 + p.ask, false) || copy(1, false) || copy(0, false)) return bad('the axle is read one row off')
    for (let i = 0; i <= q.discs; i++) for (const [a, b] of [[0, 2], [1, 3]]) { const h = code[2 + i][a](), s = Math.abs(code[2 + i][b]()), no = x => codeLift(q, x - s) + h > 2; if (codeLift(q, s) - 2 + h < 0 || no(q.apart) || no(q.clear) || no(TAU * q.codeR / q.n - q.apart - q.clear)) return bad('a latch takes the wrong disc') }
    for (const b of bits) { const e = b.err(); for (let h = 0; h < H; h++) if (e(h, null) > b.room) return bad('a feeler is not pushed over or not pushed back') }
    for (let r = 0; r < 3; r++) { const shared = (lock() + sleeve()) * q.R1 + gears() * q.R1 / q.gearR, own = nub(), side = lookAside(); for (let h = 0; h < H; h++) { const key = (p.w + r) * 100 + h, e = Math.abs(shared + own(h, key)), a = Math.abs(side(h, key)); if (e > lookFree) return bad('the next row of the look-up drum touches a nub'); if (e > (d.pegZ + q.pegW) / 2 - d.land || a > (d.thick + d.pegX) / 2 - d.land) return bad('a peg of the look-up drum misses its nub'); if (a > d.sub - (d.thick + d.pegX) / 2) return bad('a peg of the look-up drum meets the set beside') } }
    if (search) { let got = null, stop = false; for (let i = 0; i < q.n; i++) { const r = (Math.ceil(p.from - 1e-9) + i) % q.n, l = test(r, p.y); if (count) count.rows++; if (l < d.at1) { got = r; stop = l > d.at2; break } }
      if (got != null && !M.free(got, p.y)) return bad('it stops at a forbidden word'); if (got !== (p.next ?? null)) return bad(got == null ? 'no word found though one is allowed' : 'it passes an allowed word'); if (got != null && stop !== (M.wordAt(got) === M.full)) return bad(stop ? 'a word is taken for a full stop' : 'a full stop is not seen') }
    M.word(p.j); if (p.word === M.full) line = 99 }
  return null }
/** what stands on the word drum: for each row and hidden unit [peg for 0, peg for 1], 2: high, 1: low. The row of a full stop has low pegs on both sides, so the feelers go down half as far */
export const levelOf = (q, row, y) => { const h = Math.max(...row.map((w, i) => w[y[i]])); return h === 2 ? q.d.levels[0] : h === 1 ? q.d.levels[1] : -q.d.df }
export const wordRows2 = (q, m) => { const full = m.vocab.indexOf('.'); return Array.from({ length: q.n }, (_, r) => Array.from({ length: q.H }, (_, h) => { const p = m.pegs[r]; if (!p) return [2, 2]; const low = m.drumRows[r] === full ? 1 : 0; return [p[h] === 2 ? 2 : low, p[h] === 1 ? 2 : low] })) }

// ---------------------------------------------------------------- which machine is drawn. In here and not with the tools, so that a page can use it too
export const machineOf = m => machineFor({ R: m.drumRows.length, H: m.H, discs: m.look.discs, kind: m.look.kind, places: m.places })
/** the machine that is drawn, and the frame that other models share */
export const DRAWN = 'drum-tales-refrain-stop', FRAME = { H: 8, discs: 2, places: 28 }
/** a smaller model on the same frame: a feeler that has no pegs on either drum and a disc whose code plate has no bumps. The feeler then lets every row pass, the disc is never caught by the bar */
export function fit(m) { const { H, discs, places } = FRAME, fill = a => [...a, ...Array(H - m.H).fill(0)]; if (m.own || m.H > H || m.look.discs > discs || (m.places || places) !== places || m.drumRows.length >= places) return m; return { ...m, H, places, pegs: m.pegs.map(fill), tables: Object.fromEntries(Object.entries(m.tables).map(([k, t]) => [k, t.map(fill)])), look: { ...m.look, discs } } }
