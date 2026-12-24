// The reading station of the drum machine: weights as fixed pegs on two drums, read one row at a time by one row of feelers. docs/drum.md
//   - a feeler is a flat cross on a knife edge. It leans left or right; the lean is its bit. A blade fixed in the frame stands in one of two slots of the feeler: the bit is held by shape
//   - carriage and feelers move up and down only. Down: feelers try the word drum, still locked. Up: the blade leaves its slot, and only then do the pegs of the input drum push feelers over
//   - the gate is a block between lifter and carriage. Without it the carriage does not rise, so the bits stay locked
//   - the word drum turns steadily. Where no peg holds the carriage up its foot falls into a notch and stops the drum: that word is allowed
// Lengths in mm. x along the drums, y from the carriage hinge (left) to the input drum (right), z up. The origin is the knife edge while the feet stand on the rim ("level 0").
import { PRINTER, total } from './budget.js'
const up = x => Math.ceil(x * 10 - 1e-6) / 10, rad = Math.PI / 180

/** sizes that are chosen, not computed */
export const PICK = { M: 1.5, land: .3, tail: 31, tip: 2.6, thick: 2.6, play: .35, wall: 1.7, slotPlay: .3, blade: 2.4, flank: 38, slack: 2, ramp: 35, front: 40, foot: 3.2, arm: 136, R1: 29, pegZ: 2.6, over: 5, reset: 2.5, base: 4, baseW: 5.4, enter: 2.4, web: 4, plateLow: 6, pressArm: 53, hingePlay: .3, end: 6, gateStep: 10 }

/** the stacks: what may go wrong at each place that decides, in the terms of budget.js */
export function drumStacks(d, P = PRINTER) { const r2 = 2 * P.rnd, wide = d.H * d.pitch, slot = d.tail / d.hb, hinge = d.hingePlay / 2 + 2 * P.rnd
  const seat = [['segment on its hub, two walls', r2], ['height of a peg', P.layer]], foot = [['foot and rim', r2 + P.corner], ['a crumb under a foot', P.blob]], tip = [['tip of the feeler', P.rnd + P.corner], ['knife edge and its seat', r2], ['tip and pegs all fat or thin', 2 * P.sys]]
  const lean = [['blade in its slot: play', d.slotPlay * slot], ['its two walls, and both thin', (r2 + 2 * P.sys) * slot], ['blade not straight', P.straight * slot]], beside = [['knife edge beside its place', (P.rnd + P.corner) * (1 + slot)], ['hinge: play and walls', hinge * slot]]
  const k = d.rest ? (d.Rp || 45) / d.rest.lockR : 0, turn = [...d.rest ? [['lock wedge: lever play, walls, corners', (.1 + 2 * r2 + P.corner) * k], ['a crumb in the notch', P.blob * k], ['drum axle in its bearing, play', .15 + r2], ['bearing beside its place, seam', P.seam], ['ring on its hub: tongues in their V', d.rest.snug + r2], ['hub on the flange with the notches: gibs driven home', (d.rest.snug + r2) * (d.Rp || 45) / d.rest.dog], ['hub on its square axles, play sideways', .15], ['hinge of the carriage: half lap in the sheets', .18], ['hub printed tall, printer out of square, .1 mm in 100', .2]] : [['foot against the stop: two walls', r2], ['a crumb at the stop', P.blob]], ['segment beside its place', P.seat], ['edges of tip and peg', 2 * P.rnd + 2 * P.corner]]
  const over = (d.tail - d.plateBottom) / (d.plateBottom + 3), aside = [['feeler between its walls: play', d.play], ['walls', r2 + 2 * P.sys], ['feeler leans between them', 2 * (d.play + r2) * over], ...d.rest ? [['carriage along its rod: play', .15], ['stops of the carriage', r2], ...d.rest.strips ? [['strip not quite home on the foot of its core', P.blob], ['foot, end of the strip and flange: walls', r2], ['strips not all as long: springs press the flange on the longest', .05], ['tired springs of the cap: to the right the lever pulls the drum through them, and it stays behind (half their force gone, friction .6: .0; a fifth left: .11 to .16)', .13]] : [['staves and flange along their hub: play', .15], ['staves and flange along their hub: walls', r2]], ['fork on the flange of the look-up drum: play', .1], ['fork on the flange: walls', r2], ['lever of the slide on its post, both arms as long: play', .16], ['lever of the slide on its post: walls', r2], ['peg in the groove of the barrel: play', .06], ['groove of the barrel: walls', r2], ['barrel along the programme shaft: play', .05]] : [['carriage and drum along the axle: play', .4], ['their stops', 2 * r2]], ['edges of tip and peg', 2 * P.rnd + 2 * P.corner], [`shrinkage over ${(wide / 2).toFixed(0)} mm`, wide / 2 * P.scale]]
  const askew = 2 * hinge * (d.rest?.over ? (d.H - 1) * d.pitch / (wide + d.rest.over[0] + d.rest.over[1]) : 1) // one end of the hinge high, the other low: so much differ the first and the last feeler. over: so far does the hinge reach beyond the drum on either side
  const lift = [['lifter: cam, bar, gate, lug', 4 * P.rnd + P.blob], ['lifter stands crooked', .2], ['hinge', hinge * .5], ...d.rest ? [['shaft of the lift cam: play in the bearing beside it, bending', .25]] : []], blade = [['blade: height and seat', P.layer + r2], ['edge of the slot', P.rnd + P.corner]]
  const press = [['pegs of the input drum: seat and height', r2 + P.layer], ['drum in its bearing', .15 + r2], ['nub', P.rnd + P.corner], ['index of the drum: the peg stands askew', .1]]
  const back = [['blade beside the knife edge: hinge', hinge], ['blade not straight', P.straight], ['walls and edges', r2 + 2 * P.corner], ['blade and tooth fat', 2 * P.sys]]
  const sag = d.rest ? [['the axle of the drum sags', .15], ['hub on its square axles, play up and down', .15], ['hinge of the carriage stands higher or lower: half lap', .18]] : []
  return { clear: [...foot, ...tip, ...seat, ['wheel and bearing', .1], ...sag], blocked: [...foot, ...tip, ...seat, ['wheel and bearing', .1], ...sag, ['carriage hangs askew in its hinge', askew]], caught: [['foot, floor', r2], ['corners', 2 * P.corner], ['a crumb on the floor', P.blob]],
    along: [...lean, ...beside, ...turn], aside, unlock: [...lift, ...blade], locked: [...foot, ...blade], early: [...press, ...blade], pushed: [...lift, ...press], back, gate: [['lifter along the axle: play', .3], ['carriage along the axle', .3], ['walls and corners', 2 * r2 + 2 * P.corner]], idle: [...lift, ...foot],
    hang: [['tips of two feelers', 2 * (P.rnd + P.corner)], ['their edges', 2 * r2], ['two pegs', 2 * P.layer], ['their segments', r2], ['carriage hangs askew in its hinge', askew]], begin: [['pin of the start, two walls', r2], ['chance wheel in its place', .4], ['slack of the drive', .5], ['foot and rim', r2 + P.corner], ['hinge', hinge]],
    rows: [['nub and pegs', r2 + 2 * P.corner], ['drum turned a little', .4], ['hinge', hinge], ['fat', 2 * P.sys]], play: [['two walls', r2], ['both fat', 2 * P.sys]] } }

/** all sizes of a station. rows: places on the word drum, at least one for each word, more if words are repeated; ins: places on the input drum; H: feelers */
export function stationFor({ rows = 12, ins = 14, H = 4, P = PRINTER, o = {} } = {}) { const d = { ...PICK, rows, ins, H, ...o }, M = d.M; d.pitch = 5; d.hb = 28; d.plateBottom = d.tail - d.plateLow; let S; const e = n => M * total(S[n])
  for (let k = 0; k < 200; k++) { S = drumStacks(d, P); const was = JSON.stringify([d.pitch, d.hb, d.s, d.uf, (d.rTip || 0).toFixed(3)])
    d.pegX = Math.max(d.thick, up(2 * (e('aside') + d.land) - d.thick)); d.pitch = up(Math.max(d.thick / 2 + d.pegX / 2 + e('aside'), d.thick + 2 * d.play + d.wall)); if (d.rest) { d.sub = d.pitch; d.pitch = up(3 * d.sub) }
    d.pegY = up(2 * (e('along') + d.land + (d.rest ? d.rest.wary : 0)) + d.slack - d.tip)                      // a peg covers the tip while the foot may fall
    d.lost = .3; d.chamfer = up(d.lost + e('hang')); d.run = d.chamfer / Math.tan(d.front * rad) // sloping front of a peg: it lifts tips that hang low beside a held one
    d.s = up((d.tip + d.pegY) / 2 + d.slack / 2 + d.run + e('along')); d.th = Math.asin(d.s / 2 / d.tail); d.row = Math.max(2 * d.s, 2 * Math.PI * (d.least || 0) / d.rows) // way of a tip; a row holds both places
    d.Rp = up(d.rows * d.row / 2 / Math.PI); d.dr = up(e('clear')) // lost: a feeler rises this much on its edge before the carriage feels it
    d.ds = up(d.dr + d.lost + e('blocked')); d.df = up(d.rest ? d.dr + d.lost + 2 * d.rest.step : d.ds + d.land + e('caught')); d.peg2 = up(Math.max(d.df - d.dr + e('clear'), d.chamfer + 1.2))
    d.slotW = d.blade + 2 * d.slotPlay; const rr = d.rTip + d.toothH || 30; d.toothW = 2 * rr * Math.sin(d.th) - d.slotW; d.toothH = d.toothW / 2 / Math.tan(d.flank * rad)
    d.uu = up(d.toothH + d.enter + e('unlock')); d.uc = up(d.uu + e('early') + (d.rest ? d.reset * rad * d.pressArm : 0)); // second drawing: the feelers are pushed back under the pegs, so their other nub stands higher than when it only leans
     d.half = d.pressArm * Math.sin(d.th); d.uf = up(d.uc + d.half + e('pushed') + M * total(S.back) * d.pressArm / (d.rTip || 30) + (d.far || 0)) // far: more than the sums ask. unlocked; a peg touches; pushed over
    d.bladeH = up(d.toothH + d.enter + d.df + .8); d.zb = up(d.uf + d.bladeH + d.base + d.web + .8) // top of the blade above the knife edge at level 0
    d.rTip = d.zb - d.enter - d.toothH; d.hb = d.zb; d.rRoot = d.zb + d.df + .8; d.peg1 = up(d.uf - d.uc + d.reset * rad * d.pressArm + e('pushed') + (d.far || 0) / 4); d.gate = up(d.uf + e('idle'))
    if (JSON.stringify([d.pitch, d.hb, d.s, d.uf, (d.rTip || 0).toFixed(3)]) === was) break }
  d.stop = d.th + d.over * rad; d.drag = (d.uf - d.uu) / d.arm; d.Rw = d.Rp + d.dr + d.plateLow; d.stacks = drumStacks(d, P); d.sigma = d.slack * d.Rw / d.Rp
  d.Zd = -(d.tail * Math.cos(d.th) + d.tip / 2 * Math.sin(d.th) + d.dr + d.Rp); d.footZ = d.Zd + d.Rw          // centre of the word drum, bottom of the foot
  d.gate = up(lugAt(d, d.uf) + 1.5 * total(d.stacks.idle)); d.zn = 9; const c = Math.cos(d.th), q = Math.sin(d.th); d.nub = d.pressArm * q + d.zn * c; d.yIn = d.pressArm * c - d.zn * q; d.Zi = d.nub + d.uc + d.R1; d.W = H * d.pitch; return d }

/** every place that decides a bit: room in the drawing and the worst sum */
export function margins(d) { const S = d.stacks, row = (name, room, stack) => ({ name, room, stack, need: total(stack), ratio: room / total(stack) }), rT = d.rTip, sin = Math.sin, off = a => rT * sin(a)
  return [ row('feeler slides between its walls', d.play, S.play), row('blade slides in the slot of a feeler', d.slotPlay, S.play),
    row('level 0: tips pass over the pegs', d.dr, S.clear), row('blocked: the foot stays above the stop', d.ds - d.dr - d.lost, S.blocked), row('free: the foot is caught by the stop', d.df - d.ds - d.land, S.caught), row('free: tips clear the drum itself', d.peg2 - d.df + d.dr, S.clear),
    row('along the row: a peg stays under its tip', (d.tip + d.pegY) / 2 - d.slack / 2 - d.land, S.along), row('along the row: the peg for the other bit misses', d.s - (d.tip + d.pegY) / 2 - d.slack / 2 - d.run, S.along), row('along the row: the next row misses', d.row - d.s - (d.tip + d.pegY) / 2 - d.slack / 2 - d.run, S.along),
    row('after a held row: the next peg lifts tips that hang low', d.chamfer - d.lost, S.hang), row('start: the foot comes down between two notches', (d.row * d.Rw / d.Rp - d.sigma - swing(d, 0) - d.ds / Math.tan(d.ramp * rad)) / 2, S.begin),
    row('along the axle: a peg meets its feeler', (d.thick + d.pegX) / 2 - d.land, S.aside), row('along the axle: it misses the neighbour', (d.sub || d.pitch) - (d.thick + d.pegX) / 2, S.aside),
    row('at rest: the blade is deeper than the tip of the tooth', d.toothH + d.enter, S.locked), row('gate in: the blade comes out', d.uu - d.toothH - d.enter, S.unlock), row('gate in: the blade is out before a peg pushes', d.uc - d.uu, S.early),
    row('a pushed feeler goes past the middle (at its nub)', d.uf - d.uc - d.half, [...S.pushed, ...S.back.map(([n, v]) => [n, v * d.pressArm / rT])]), row('a feeler left alone falls back into its slot', off(d.stop - d.drag), S.back), row('a tripped feeler left alone stays on its side', off(d.th - d.drag), S.back),
    row('reset: past the middle when the blade returns', off(d.th + d.reset * rad - d.drag), [...S.back, ...S.pushed.map(([n, v]) => [n, v * rT / d.pressArm])]),
    row('reset: it does not press a feeler against its end', (d.over - d.reset) * rad * d.pressArm, S.pushed), row('a feeler without a peg clears the input drum', d.peg1 - d.uf + d.uc - d.reset * rad * d.pressArm, S.pushed), row('the next row of a 28-row input drum clears the nub', (d.R1 - (d.uf - d.uc)) * sin(2 * Math.PI / 28) - d.pegZ, S.rows),
    row('gate in: block under the lug', d.end - d.land, S.gate), row('gate out: block beside the lug', d.gateStep - d.end, S.gate), row('gate out: the lifter does not reach the carriage', d.gate - lugAt(d, d.uf), S.idle) ] }

/** one feeler, carriage and frame move like this. u: height of the knife edge above level 0 */
/** height of the hinge. The edge moves on an arc round it: a little sideways, least where the hinge is as high as the edge. Second drawing: chosen by hinge() so that it is right down among the pegs, where the tips need it */
export const hingeZ = d => d.hingeZ ?? d.uf / 2
export function carriage(d, u) { const zC = hingeZ(d), r = Math.hypot(d.arm, zC), a0 = Math.atan2(-zC, d.arm), a = Math.asin((u - zC) / r); return { zC, turn: a - a0, y: -d.arm + r * Math.cos(a), z: u } }
/** where a point of the carriage is when the knife edge stands at u */
export const onCarriage = (d, u, y, z) => { const c = carriage(d, u), s = Math.sin(c.turn), k = Math.cos(c.turn), a = y + d.arm, b = z - c.zC; return [-d.arm + a * k - b * s, c.zC + a * s + b * k] }
/** the lifter pushes from below at the inner edge of the lug, which rises more than the knife edge */
export const lugAt = (d, u) => { const c = carriage(d, u), t = Math.tan(c.turn), [y, z] = onCarriage(d, u, 46, d.footZ); return z + (46.3 - y) * t - d.footZ }
/** the knife edge moves a little sideways on its arc; pegs stand where the tips really are when they meet */
const follow = (d, u) => carriage(d, u).y / (d.zb - u - 2.5)
export const tipAt = (d, up1) => { const y = carriage(d, -d.dr).y, a = follow(d, -d.dr); return y + d.tail * Math.sin(a + (up1 ? d.th : -d.th)) }
/** depth of the notch under the foot. u: way of the rim, 0 where the stop touches the foot, negative before */
/** the foot swings on an arc: this much further right than when it stands on the floor of a notch */
export const swing = (d, u) => onCarriage(d, u, 0, d.footZ)[0] - onCarriage(d, -d.df, 0, d.footZ)[0]
export function rim(d, u) { const n = d.row * d.Rw / d.Rp, t = Math.tan(d.ramp * rad); u = ((u + d.sigma) % n + n) % n - d.sigma; if (u <= 1e-9) return -d.df
  let z = 0; for (let k = 0; k < 30; k++) z = (z + Math.min(0, -d.ds + (u + swing(d, z)) * t)) / 2; return Math.abs(z) < 1e-6 ? 0 : z }
/** how far (radians) a feeler must lean at least while the blade is in it */
export function leanAt(d, u) { const r = d.zb - u, t = r - d.rTip, h = d.blade / 2, f = Math.tan(d.flank * rad); if (t <= 0) return 0; const c = t < h ? t : Math.min((t - h) * f + h, d.toothW / 2 + h); return Math.asin(Math.min(1, (c + .1) / r)) }

/** pegs: the matrices as rows of the two drums. order: which word stands on which row of the word drum; words may stand on several rows. It belongs to the model: field drumRows, else the list of words */
export function pegRows(m, order = m.drumRows || m.vocab.map((_, v) => v)) { const inputs = m.W1.flatMap((w, i) => [1, 2].map(k => ({ input: i, when: k === 1 ? 1 : 0, pegs: w.map(x => x === k) }))), words = m.pegs ? m.pegs.map((p, r) => ({ word: m.drumRows[r], one: p.map(x => x === 1), zero: p.map(x => x === 2) })) : order.map(v => ({ word: v, one: m.W2.map(w => w[v] === 1), zero: m.W2.map(w => w[v] === 2) })); return { inputs, words } }

/** What the crank does, in degrees of the crank. One word: clear all feelers, pass every row of the input drum, then turn the word drum once */
export const STEP = { row: 90, look: 60, up0: 41, up1: 62, down0: 68, down1: 89 }
export class DrumSim {
  constructor(d, m, { order, start = 0, pick = false } = {}) { Object.assign(this, { d, m, pick, start, pegs: pegRows(m, order) }); const n = this.pegs.inputs.length; if (n + 2 > d.ins || this.pegs.words.length !== d.rows || m.W1[0].length !== d.H) throw new Error(`station has ${d.ins} and ${d.rows} rows and ${d.H} feelers, the model needs ${n + 2} and ${this.pegs.words.length} and ${m.W1[0].length}`)
    this.cycle = STEP.row * (n + 1) + STEP.look * d.rows; this.at = 0; this.lean = Array(d.H).fill(-d.th); this.x = Array(m.W1.length).fill(0); this.word = null; this.offered = []; this.set(0) }
  input(x) { this.x = x; return this }
  /** feelers that a peg holds up */
  get touched() { const p = this.pegs.words[this.look]; return this.bits.map((y, h) => this.phase === 'words' && this.level < 0 && (y ? p.one[h] : p.zero[h])) }
  get bits() { return this.lean.map(a => a > 0 ? 1 : 0) }
  /** the list of moves in one word */
  moves() { const n = this.pegs.inputs.length, R = STEP.row; return [['clear the feelers', 0, R], ...this.pegs.inputs.map((r, i) => [`input ${r.input + 1}, row for ${r.when}`, R * (i + 1), R * (i + 2)]), ['try the words', R * (n + 1), this.cycle]] }
  turn(deg) { for (let left = deg; left > 1e-9;) { const s = Math.min(left, .5); left -= s; this.at += s; if (this.at >= this.cycle - 1e-9) { this.at = 0; this.word = null; this.offered = [] } this.set(this.at) } return this }
  set(at) { const { d, pegs } = this, n = pegs.inputs.length, R = STEP.row, k = Math.floor(at / R + 1e-9), q = at - k * R, ease = (a, b) => { const t = Math.max(0, Math.min(1, (q - a) / (b - a))); return t * t * (3 - 2 * t) }, lift = ease(STEP.up0, STEP.up1) - ease(STEP.down0, STEP.down1)
    let level = 0; this.bail = 0; this.driver = 0; this.gateIn = false; this.lift = 0; this.row = 0; this.drum2 = 0; this.phase = 'words'
    if (k <= n) { // input drum: index, then lift
      this.lift = lift; this.phase = k ? 'inputs' : 'clear'; const r = pegs.inputs[k - 1]; this.gateIn = k === 0 || this.x[r.input] === r.when
      if (k === 0) { this.lift = ease(4, 26) - ease(66, 88); this.bail = ease(28, 44) - ease(47, 63) } else { this.driver = q / R * 360; this.row = k - 1 + geneva(d, this.driver) }
      if (this.gateIn) { const z = -.8 + this.lift * (lugAt(d, d.uf) + .8); let lo = 0, hi = d.uf; if (z > 0) { for (let j = 0; j < 30; j++) { const mid = (lo + hi) / 2; if (lugAt(d, mid) > z) hi = mid; else lo = mid } level = lo } } }
    else { const w = at - R * (n + 1), g = w / STEP.look, i = Math.floor(g + 1e-9), f = g - i, way = d.row * d.Rw / d.Rp, u = f * way - d.sigma - (way - d.sigma) * .5 // a row passes from half a row before to half a row after
      this.row = n + (i ? 1 : 0) + (i === 0 || i === 1 ? geneva(d, Math.min(360, f * 540)) : 1); this.row = Math.min(this.row, n + 2); this.driver = i < 2 ? Math.min(360, f * 540) : 360; this.look = (i + this.start) % d.rows; if (i >= d.rows) this.look = this.start
      const p = pegs.words[this.look], b = this.bits, held = b.some((y, h) => y ? p.one[h] : p.zero[h]), over = v => v > -d.sigma - 1e-9 && v < 1e-9
      if (this.word != null) { this.look = this.stopAt; this.drum2 = this.stopAt; level = -d.df } else { this.drum2 = this.look + u / way; const low = rim(d, u)
        if (held) level = Math.max(low, over(u) || low < -d.dr - d.lost ? -d.dr - d.lost : low); else { level = low; if (over(u) && this.offered.at(-1) !== this.look) { this.offered.push(this.look); this.free = true } if (this.pick && u > -.02 && u < .4) { this.word = p.word; this.stopAt = this.look; this.drum2 = this.look; level = -d.df } else if (u >= 0 && u < d.ds / Math.tan(d.ramp * rad)) level = 0 } } }
    this.level = level; const c = carriage(d, level), low = this.phase === 'inputs' && k > 0 && this.gateIn ? this.row : null
    this.lean = this.lean.map((a, h) => { const s = a > 0 ? 1 : -1, r = low === Math.round(low ?? .5) ? pegs.inputs[k - 1] : null; let v = a
      if (r?.pegs[h]) { const bottom = d.nub + d.uc; if (nubAt(d, c, v, 1)[1] > bottom) { let lo = -d.stop, hi = v; for (let j = 0; j < 40; j++) { const mid = (lo + hi) / 2; if (nubAt(d, c, mid, 1)[1] > bottom) hi = mid; else lo = mid } v = lo } }
      if (this.bail > 0) { const z = this.bailZ(); if (nubAt(d, c, v, -1)[1] > z) { let lo = v, hi = d.stop; for (let j = 0; j < 40; j++) { const mid = (lo + hi) / 2; if (nubAt(d, c, mid, -1)[1] > z) lo = mid; else hi = mid } v = hi } }
      const t = v > 0 ? 1 : -1, need = leanAt(d, level), e = follow(d, level), in_ = d.zb - level - d.rTip; if (in_ > d.toothH) return t * d.th + e; if (in_ <= 0) return v; return t * Math.max(need, Math.min(Math.abs(v - e), Math.max(need, wideAt(d, level)))) + e }) }
  /** underside of the bar that clears the feelers */
  bailZ() { const { d } = this, c = carriage(d, d.uf), low = nubAt(d, c, d.th + d.reset * rad, -1)[1], high = nubAt(d, c, -d.stop, -1)[1] + 2; return high + (low - high) * this.bail }
}
/** the top of a nub in the frame. side 1: right, -1: left */
export const nubAt = (d, c, a, side) => { const y = side * d.pressArm, z = d.zn; return [c.y + y * Math.cos(a) - z * Math.sin(a), c.z + y * Math.sin(a) + z * Math.cos(a)] }
/** how far a feeler can lean at most while the blade is in the wide mouth of a slot */
export function wideAt(d, u) { const r = d.zb - u, t = (r - d.rTip) / (d.toothH + d.enter); return t <= 0 ? d.stop : t >= 1 ? d.th : d.stop + (d.th - d.stop) * t }
/** part of a step (0 to 1) that the input drum has made when its driver has turned a degrees */
export function geneva(d, a) { const n = d.ins, half = 90 - 180 / n, s = Math.sin(Math.PI / n), x = a - half; if (a <= 0) return 0; if (a >= 2 * half) return 1; const b = x * rad; return .5 + Math.atan2(s * Math.sin(b), 1 - s * Math.cos(b)) / (2 * Math.PI / n) }

// ------------------------------------------------------------------ solids. Every part is made where it stands at level 0; printed(part) lays it on the bed
/** an outline in the plane of a feeler (y, z), pushed along x */
export const ex = (T, add, x0, x1, cut = []) => { let s = add instanceof Array ? T.C.union(add.map(p => new T.C([p]))) : add; if (cut.length) s = s.subtract(T.C.union(cut.map(p => new T.C([p])))); return s.extrude(x1 - x0).rotate([90, 0, 90]).translate([x0, 0, 0]) }
export const spin = (s, a, y, z) => s.translate([0, -y, -z]).rotate([a / rad, 0, 0]).translate([0, y, z]), pol = (r, a, y = 0, z = 0) => [y + r * Math.sin(a), z + r * Math.cos(a)] // a from the top, to the right
export const X = (d, h) => (h + .5) * d.pitch
const HINGE = 3, LUG = [46, 52], CHEEK = [13, 5]

/** the feeler: a flat cross. Same left and right, so it cannot be put in the wrong way */
/** width of a feeler over its tip, second drawing: slimmer, because it falls down beside the pegs */
export const SHANK = 2
/** second drawing: the outer side of the nub that is pushed is cut back below its end. While it is pushed a peg of the row before stands beside it there */
export const NUB = { up: 5.5, thick: 3 }
export const underNub = d => { const y = -d.pressArm - d.pegZ / 2; return [[y + NUB.up + 6, -6], [y + NUB.up + 4, -4], [y, NUB.up]] }
const overNub = d => { const y = -d.pressArm - d.pegZ / 2, t = NUB.up + NUB.thick * Math.SQRT2; return [[y + d.pegZ, t - d.pegZ], [y + t + .6, -.6]] }
export function feeler(T, d, h = 0) { const q = d.slotW / 2, c = Math.cos(d.th), s = Math.sin(d.th), P = (r, a) => [r * s + a * c, r * c - a * s], both = f => [...f.map(p => p), ...[...f].reverse().map(([y, z]) => [-y, z])]
  const wall = r => r * Math.sin(d.stop - d.th) + d.baseW / 2 + .1, r1 = d.rTip, r2 = d.rTip + d.toothH
  const win = both([[0, r1], P(r2, -q), P(d.rRoot, -q), P(d.rRoot, q), P(r2 + d.enter, q), P(r1, wall(r1)), P(d.web, wall(d.web) + .3)]), tooth = [[0, r1], P(r2, -q), P(d.rRoot + 1, -q)]
  if (d.sway) for (const i of win.keys()) if (win[i][0] > d.baseW / 2 && win[i][1] < r1 + 1) win[i] = [win[i][0] + d.sway, win[i][1]] // the edge swings to the left when the carriage is up, so the blade needs room on the right
  const window = new T.C([win]), ring = window.offset(d.rest ? 1.8 : 3, d.rest ? 'Round' : 'Miter', 2, 32).add(new T.C([[...tooth, ...[...tooth].reverse().slice(0, 2).map(([y, z]) => [-y, z])]]))
  const slim = d.rest ? 3.2 : 6.4, n = d.pressArm, w = d.pegZ / 2, half = d.rest ? [[0, 0], [-2.2, -.8], [-4.2, -1.55], [-4.2, -5], [0, -5]] : [[0, 0], [-1.8, -.9], [-3.4, -1.75], [-3.4, -5], [0, -5]], hole = [...half.slice(1, 4), ...half.slice(1, 4).reverse().map(([y, z]) => [-y, z]), [0, 0]]
  const body = [[-n - w, d.zn], [-n + w, d.zn], ...d.rest?.strips ? overNub(d) : [[-n + w + .4, -.6]], [-9, .8], [-9, 8], [9, 8], [9, .8], [n - w - .4, -.6], [n - w, d.zn], [n + w, d.zn], [n + w, -4], [n - 4, -6], [9, -6], [slim, -8.4], ...d.rest ? [[SHANK / 2, -d.tail + d.df + 1], [SHANK / 2, -d.tail + 2.5], [d.tip / 2, -d.tail + 1.8]] : [[d.tip / 2, -d.tail + 5]], [d.tip / 2, -d.tail], [-d.tip / 2, -d.tail], ...d.rest ? [[-d.tip / 2, -d.tail + 1.8], [-SHANK / 2, -d.tail + 2.5], [-SHANK / 2, -d.tail + d.df + 1]] : [[-d.tip / 2, -d.tail + 5]], [-slim, -8.4], [-9, -6], ...d.rest?.strips ? underNub(d) : [[-n + 4, -6], [-n - w, -4]]]
  const head = d.rest ? ring.intersect(new T.C([T.circle(0, 0, d.rRoot + 2.2, 120)])) : ring // second drawing: round on top, so that it clears the pegs of the look-up drum
  return ex(T, new T.C([body]).add(head).subtract(window).subtract(new T.C([hole])), X(d, h) - d.thick / 2, X(d, h) + d.thick / 2) }
/** the rod with the knife edge all feelers hang on */
export const edge = (T, d) => ex(T, [[[0, 0], [2, -2], [2, -4.5], [-2, -4.5], [-2, -2]]], -6.9, d.W + 6.9)
/** the blade that holds the bits */
export const blade = (T, d, x0 = -CHEEK[0] - CHEEK[1], x1 = d.W + CHEEK[0] + CHEEK[1]) => { const b = d.blade / 2, z = d.zb, w = d.baseW / 2, l = z - d.bladeH; return ex(T, [[[-b + .2, z - b + .2], [-.2, z], [.2, z], [b - .2, z - b + .2], [b, z - b], [b, l], [w, l], [w, l - d.base], [-w, l - d.base], [-w, l], [-b, l], [-b, z - b]]], x0, x1) }
/** the carriage: walls between the feelers, an end plate each side with a foot, an arm to the hinge and a lug for the lifter */
export function carriageBox(T, d) { const b = d.footZ, zC = d.uf / 2, plate = d.pitch - d.thick - 2 * d.play, top = 3, hole = [[0, .15], [2.15, -2], [2.15, -4.65], [-2.15, -4.65], [-2.15, -2]], slot = [[-.5, .5], ...hole.slice(1), [.5, .5]], g = []
  for (let h = 0; h <= d.H; h++) { const x = h * d.pitch, o = [[-42, b], [42, b], [42, -3], [15, top], [-42, top]]; if (h && h < d.H) g.push(ex(T, [o], x - plate / 2, x + plate / 2, [hole, [[-34, b + 7], [-20, b + 7], [-15, 0], [-34, 0]], [[34, b + 6], [20, b + 6], [16, -1], [34, -5]]])) }
  const f = d.foot / 2, end = [[-d.arm - 7, b], [-45, b], [-36, b], [-36 + 11, b + 11], [-f - 6, b + 11.5], [-f, b + 5.5], [-f, b], [f, b], [f, b + 5.5], [f + 6, b + 11.5], [36 - 11, b + 11], [36, b], [LUG[1], b], [LUG[1], b + 9], [42, b + 9], [42, -3], [15, top], [-60, top], [-60 - 12, zC + 7], [-d.arm - 7, zC + 7]]
  for (const [x0, x1] of [[-d.end - .9, -.9], [d.W + .9, d.W + d.end + .9]]) g.push(ex(T, [end], x0, x1, [hole, T.circle(-d.arm, zC, HINGE + d.hingePlay / 2, 32), [[-d.arm + 12, b + 6], [-66, b + 6], [-78, zC], [-d.arm + 12, zC]]]))
  for (const [y0, y1, h] of [[-42, -38, 5], [-20, -16, 5], [18, 22, 5]]) g.push(T.box(-1, d.W + 1, y0, y1, b, b + h))
  return T.sum(g) }
export const hinge = (T, d, x0 = -CHEEK[0] - CHEEK[1], x1 = d.W + CHEEK[0] + CHEEK[1]) => ex(T, [T.circle(-d.arm, d.uf / 2, HINGE, 32)], x0, x1)

/** a drum: hub with flat sides, segments that slide on along the axle and carry the pegs. n rows, k rows on a segment, R tips of the pegs, body R - tall */
function drumOf(d, n, k, R, tall) { const sides = n / k, body = R - tall, half = Math.PI / sides, flat = (body - 1) * Math.cos(half) - 4.6; return { n, k, R, tall, body, sides, half, flat, neck: Math.min(5, 2 * (flat * Math.tan(half) - 2.2)) } } // neck: the segment keeps 2 mm beside its groove
const share = n => [5, 4, 3, 2, 1].find(k => n % k === 0 && (k - 1) * 180 / n <= 21) // rows on one segment: no peg leans more than 21 degrees in the print
export const wordDrum = d => drumOf(d, d.rows, share(d.rows), d.Rp, d.peg2), inputDrum = d => drumOf(d, d.ins, share(d.ins), d.R1, d.peg1)
const rib = (f, w, g = 0) => [[-w / 2 - g, f - .5], [w / 2 + g, f - .5], [w / 2 + 1.4 + g, f + 2 + g], [-w / 2 - 1.4 - g, f + 2 + g]]
/** segment j, standing on top (z up from the axle). pegs(row) gives [angle in the row, x, width in x, length along the rim] */
export function segment(T, d, q, pegs, j) { const a = q.half - .3 / q.body, n = 12, arc = Array.from({ length: n + 1 }, (_, i) => pol(q.body, -a + 2 * a * i / n)), g = q.flat + .1, w = g * Math.tan(q.half) - .3
  const s = [ex(T, [[...arc, [w, g], [-w, g]]], ...d.rest ? [-.1, d.W + .1] : [.3, d.W - .3], [rib(q.flat, q.neck, .1)])]
  for (let r = 0; r < q.k; r++) for (const [da, x, wx, l, run = 0, deep = 0] of pegs(j * q.k + r)) { const an = (r - (q.k - 1) / 2) * 2 * Math.PI / q.n + da, up = q.R * Math.cos(Math.asin(l / 2 / q.R)); s.push(ex(T, [[[-l / 2 - run, q.body - .8], [l / 2, q.body - .8], [l / 2, up - .3], [l / 2 - .3, up], ...run ? [[-l / 2, up], [-l / 2 - run, up - deep]] : [[-l / 2 + .3, up], [-l / 2, up - .3]]].map(([y, z]) => [y * Math.cos(an) + z * Math.sin(an), z * Math.cos(an) - y * Math.sin(an)])], x - wx / 2, x + wx / 2)) }
  const own = new T.C([[...arc.map(([y, z]) => [y * 1.1, z * 1.1]), [0, 0]]]), beside = new T.C([T.circle(0, 0, q.body + .15, 120)]).subtract(own) // a peg may reach over the next segment but not into it
  return s[0].add(T.sum(s.slice(1)).subtract(ex(T, beside, -1, d.W + 1))) }
export const segAngle = (q, j) => 2 * Math.PI / q.n * (j * q.k + (q.k - 1) / 2)
export const about = (s, a) => s.rotate([-a / rad, 0, 0])
/** the word drum stands with its row 0 under the feelers; rows follow to the right, the top moves left. All its parts are made around their own axle */
export function wordSegment(T, d, pegs, j) { const q = wordDrum(d), e = -swing(d, -d.dr - d.lost) * d.Rp / d.Rw - d.slack / 2, yT = tipAt(d, true) + e, yF = tipAt(d, false) + e; return about(segment(T, d, q, r => pegs.words[r] ? d_(d, pegs.words[r].one, yT).concat(d_(d, pegs.words[r].zero, yF)) : [], j), segAngle(q, j)) }
const d_ = (d, on, y) => on.flatMap((p, h) => p ? [[Math.asin(y / d.Rp), X(d, h), d.pegX, d.pegY, d.run, d.chamfer]] : [])
/** rim with a notch for every row */
export function wheel(T, d) { const p = [], w = 2 * Math.PI / d.rows, at = (y, z) => (a => [a / d.Rw, z])(y), f = d.foot / 2, L = d.ds / Math.tan(d.ramp * rad), y0 = onCarriage(d, -d.df, 0, d.footZ)[0], deep = -d.df - .1
  for (let r = 0; r < d.rows; r++) { const pts = [[-f - d.sigma, 0], [-f - d.sigma - .5, deep], [-f, deep], [0, deep], [f, deep], [f, -d.ds], [f + L / 2, -d.ds / 2 - .08], [f + L, 0]], n = 6; for (const [y, z] of pts) { const [a] = at(y + y0); p.push(pol((d.Rw + z) / (z === deep && Math.abs(y) < f + .1 ? Math.cos(y / d.Rw) : 1), a + r * w)) } const a0 = (f + L + y0) / d.Rw, a1 = w + (-f - d.sigma + y0) / d.Rw; for (let i = 1; i < n; i++) p.push(pol(d.Rw, a0 + (a1 - a0) * i / n + r * w)) }
  return p }
export const poly = (q, less = 0) => Array.from({ length: q.sides }, (_, i) => pol((q.flat - less) / Math.cos(q.half), segAngle(q, 0) + (i + .5) * 2 * q.half))
/** hub with the left wheel; the right wheel is a cap. Both sit on a square axle with one corner cut off, so nothing can be put on the wrong way */
export const hubCore = (T, d, q, x0, x1, cut) => ex(T, [poly(q), ...Array.from({ length: q.sides }, (_, j) => rib(q.flat, q.neck).map(([y, z]) => { const a = segAngle(q, j); return [y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)] }))], x0, x1, cut)
export const KEY = g => [[-4 - g, -4 - g], [4 + g, -4 - g], [4 + g, 4 + g], [-2, 4 + g], [-4 - g, 2]], AX = 4
export const wordHub = (T, d) => { const q = wordDrum(d); return T.sum([ex(T, [wheel(T, d)], -d.end - .7, -1.2, [KEY(.1)]), hubCore(T, d, q, -1.3, d.W, [KEY(.1)])]) }
export const wordCap = (T, d) => T.sum([ex(T, [wheel(T, d)], d.W + 1.2, d.W + d.end + .7, [KEY(.1)]), ex(T, [T.circle(0, 0, wordDrum(d).flat, 40)], d.W + .1, d.W + 1.3, [KEY(.1)])])
/** a square rod with round ends; it is printed lying, so the round is cut flat below */
const axle = (T, d, x0, x1, more) => { const round = T.circle(0, 0, AX, 40).map(([y, z]) => [y, Math.max(z, -3.4)]); return T.sum([ex(T, [KEY(0)], x0, x1), ex(T, [round], -CHEEK[0] - CHEEK[1], x0 + .1), ex(T, [round], x1 - .1, d.W + CHEEK[0] + CHEEK[1] + (more ? .7 : 0)), ...more ? [ex(T, [KEY(0).map(p => p.map(v => v * .7))], d.W + CHEEK[0] + CHEEK[1] + .6, d.W + CHEEK[0] + CHEEK[1] + 6)] : []]) }
export const wordAxle = (T, d) => axle(T, d, -d.end - 3, d.W + d.end + 3, false), inputAxle = (T, d) => axle(T, d, -d.end - 3, d.W + 6, true)
/** the input drum stands with place 0 at the bottom; the next places come from the right. Place 0 and the last are empty */
export function inputSegment(T, d, pegs, j) { const q = inputDrum(d); return about(segment(T, d, q, r => (pegs.inputs[r - 1]?.pegs || []).flatMap((p, h) => p ? [[0, X(d, h), d.pegX, d.pegZ]] : []), j), segAngle(q, j) + Math.PI) }
export const GEN = { a: 48, b: 8, pin: 1.8 }
const genR = d => ({ R: GEN.a * Math.cos(Math.PI / d.ins), r: GEN.a * Math.sin(Math.PI / d.ins), lock: GEN.a * Math.sin(Math.PI / d.ins) - GEN.pin - 1.2 })
export const inputHub = (T, d) => { const q = inputDrum(d); return T.sum([hubCore(T, d, q, -.1, d.W, []).rotate([180, 0, 0]), ex(T, [T.circle(0, 0, q.body - 1, 60)], -4, 0)]).subtract(ex(T, [KEY(.1)], -9, d.W + 9)) }
/** star with one slot per place (it stands so that the driver, straight above, locks it) and its driver */
export function star(T, d) { const g = genR(d), n = d.ins, w = 2 * Math.PI / n, x = d.W + CHEEK[0] + CHEEK[1] + .8, cut = [KEY(0).map(p => p.map(v => v * .7 + Math.sign(v) * .1))]
  let s = new T.C([T.circle(0, 0, g.R - .3, 140)]); const turn = (p, a) => p.map(([y, z]) => [y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)]), hw = GEN.pin + .2, deep = GEN.a - g.r - GEN.pin - .5
  for (let i = 0; i < n; i++) { cut.push(turn(T.circle(0, GEN.a, g.lock + .25, 48), i * w)); cut.push(turn([[-hw, deep], [hw, deep], [hw, g.R + 2], [-hw, g.R + 2]], (i + .5) * w)) }
  return ex(T, s.subtract(T.C.union(cut.map(p => new T.C([p])))), x, x + 5) }
/** the driver stands with its pin away from the star. A crank or a wheel goes on its square */
export function driver(T, d) { const g = genR(d), x = d.W + CHEEK[0] + CHEEK[1] + .8, disc = [], open = Math.PI / 2 - Math.PI / d.ins, dent = T.circle(0, -GEN.a, g.R + .3, 200)
  const lock = new T.C([T.circle(0, 0, g.lock, 60)]).subtract(new T.C([dent])) // seen with the pin at the bottom, in the middle of a step
  return T.sum([ex(T, [T.circle(0, 0, 4, 32)], x - .8 - CHEEK[1], x - .3), ex(T, lock, x - .4, x + 5.6), ex(T, [T.circle(0, -g.r, GEN.pin, 24)], x + .4, x + 5.6), ex(T, [T.circle(0, 0, g.r + GEN.pin + 1.6, 60)], x + 5.5, x + 11, [[[-3, -3], [3, -3], [3, 3], [-3, 3]]])]).rotate([180, 0, 0]) }
/** bar with two posts. Pushed 10 mm to the right the posts miss the lugs: this one part is lifter and gate */
export function lifter(T, d) { const b = d.footZ, y0 = LUG[0] + .3, y1 = LUG[1] - .1, z = b - d.gate - 6; return T.sum([T.box(-d.end - .9 - 1.5, d.W + d.end + 2.4, y0 - 1, y1 + 1, z, z + 6), ...[-d.end - .9, d.W + .9].map(x => T.box(x, x + d.end, y0, y1, z + 5.9, b))]) }
/** bar that pushes all feelers back to "yes", on two arms from a hinge of its own */
export function bail(T, d) { const y = nubAt(d, carriage(d, d.uf), d.th + d.reset * rad, -1)[0], B = bailHinge(d), g = [T.box(-10.6, d.W + 10.6, y - 2.4, y + 2.4, 0, 5)]; for (const x of [-11, d.W + 8]) g.push(ex(T, [[[y - 2.4, 0], [y + 2.4, 0], [y + 2.4, 5], [y - 2.4, 9], [B[0] + 5, B[1] + 5], [B[0] - 5, B[1] + 5], [B[0] - 5, B[1] - 5], [B[0] + 5, B[1] - 5], [y - 12, 4]]], x, x + 3, [T.circle(B[0], B[1], 3.2, 32)])); return T.sum(g) }
export const bailHinge = d => d.bailAt || [-100, 34], bailAngle = (d, z) => { const y = nubAt(d, carriage(d, d.uf), d.th + d.reset * rad, -1)[0], B = bailHinge(d), r = [y - B[0], -B[1]], R = Math.hypot(...r); return Math.asin((z - B[1]) / R) - Math.atan2(r[1], r[0]) }
export const bailRod = (T, d) => ex(T, [T.circle(...bailHinge(d), 3, 32)], -CHEEK[0] - CHEEK[1], d.W + CHEEK[0] + CHEEK[1])
/** side of the frame: every bearing in one flat plate, so that all distances that decide come from one print */
export function cheek(T, d, right = false) { const x = right ? d.W + CHEEK[0] : -CHEEK[0] - CHEEK[1], B = bailHinge(d), zC = d.uf / 2, low = d.Zd - d.Rw - 6, w = d.baseW / 2 + .1, b = d.blade / 2 + .1, l = d.zb - d.bladeH, top = d.Zi + (right ? GEN.a + 16 : 16), bz = d.footZ - d.gate - 6
  const hole = [T.circle(0, d.Zd, AX + .15, 40), T.circle(-d.arm, zC, HINGE + .05, 32), T.circle(...B, HINGE + .05, 32), T.circle(d.yIn, d.Zi, AX + .15, 40), [[-w, l - d.base - .1], [w, l - d.base - .1], [w, l], [b, l], [b, d.zb - 1], [.6, d.zb + .1], [-.6, d.zb + .1], [-b, d.zb - 1], [-b, l], [-w, l]], ...right ? [T.circle(d.yIn, d.Zi + GEN.a, 4.2, 32)] : []]
  return ex(T, [[[-d.arm - 12, zC - 14], [-60, low], [70, low], [d.yIn + 16, d.Zi], [d.yIn + 14, top], [d.yIn - 14, top], [-14, d.zb + 12], [B[0] - 4, B[1] + 12], [-d.arm - 12, zC + 12]]], x, x + CHEEK[1], [...hole, [[-88, zC - 12], [-52, d.Zd + 4], [-52, 18], [-88, 18]]]) }

/** every part with its place on a station that stands as sim says. solids are made once: make(T, d, pegs) */
export function make(T, d, pegs) { const w = wordDrum(d), i = inputDrum(d), out = [['cheek left', cheek(T, d)], ['cheek right', cheek(T, d, true)], ['blade', blade(T, d)], ['hinge rod', hinge(T, d)], ['bail rod', bailRod(T, d)], ['carriage', carriageBox(T, d)], ['edge', edge(T, d)], ['word hub', wordHub(T, d)], ['word cap', wordCap(T, d)], ['word axle', wordAxle(T, d)], ['input axle', inputAxle(T, d)], ['input hub', inputHub(T, d)], ['star', star(T, d)], ['driver', driver(T, d)], ['lifter', lifter(T, d)], ['bail', bail(T, d)]]
  for (let h = 0; h < d.H; h++) out.push([`feeler ${h + 1}`, feeler(T, d, h)]); for (let j = 0; j < w.sides; j++) out.push([`word segment ${j + 1}`, wordSegment(T, d, pegs, j)]); for (let j = 0; j < i.sides; j++) out.push([`input segment ${j + 1}`, inputSegment(T, d, pegs, j)]); return out }
export function place(name, s, sim) { const { d } = sim, c = carriage(d, sim.level), move = q => spin(q, c.turn, -d.arm, d.uf / 2)
  if (name === 'carriage' || name === 'edge') return move(s)
  if (name.startsWith('feeler')) { const a = sim.lean[+name.slice(7) - 1]; return s.rotate([a / rad, 0, 0]).translate([0, c.y, c.z + (sim.touched[+name.slice(7) - 1] ? Math.min(d.lost, Math.max(0, -d.dr - sim.level)) : 0)]) }
  if (name.startsWith('word')) return about(s, -sim.drum2 * 2 * Math.PI / d.rows).translate([0, 0, d.Zd])
  if (name.startsWith('input') || name === 'star') return about(s, -sim.row * 2 * Math.PI / d.ins).translate([0, d.yIn, d.Zi])
  if (name === 'driver') return about(s, (sim.driver + 90 + 180 / d.ins) * rad).translate([0, d.yIn, d.Zi + GEN.a])
  if (name === 'lifter') return s.translate([0, sim.gateIn ? 0 : d.gateStep, -.8 + sim.lift * (lugAt(d, d.uf) + .8)])
  if (name === 'bail') return spin(s, bailAngle(d, sim.bailZ()), ...bailHinge(d))
  return s }
/** the way each part lies on the bed */
export function printed(name, s, d) { const flat = q => { const b = q.boundingBox(); return q.translate(b.min.map(x => -x)) }, k = name.replace(/ \d+$/, ''), side = q => q.rotate([0, -90, 0]), j = +name.match(/\d+$/)?.[0] - 1
  if (k === 'word segment') return flat(about(s, -segAngle(wordDrum(d), j))); if (k === 'input segment') return flat(about(s, -segAngle(inputDrum(d), j) - Math.PI))
  if (['word axle', 'input axle', 'carriage', 'edge', 'blade', 'lifter', 'bail'].includes(k)) return flat(s); if (k === 'driver' || k === 'word cap') return flat(s.rotate([0, 90, 0])); return flat(side(s)) }

/** the first layer worked out beforehand: for each place in the context (newest, before, looked up) and each word the hidden units it blocks. Three rows do the work of all rows of the input drum, and no gate is needed. docs/drum.md, "the whole machine" */
export const blockRows = m => { const e = m.E[0].length, places = m.W1.length / e; return Array.from({ length: places }, (_, p) => m.E.map(code => m.W1[0].map((_, h) => code.some((x, k) => { const w = m.W1[p * e + k][h]; return w === 1 ? !!x : w === 2 ? !x : false })))) }

/** A station printed with errors, turned for a number of rows. k: errors times this. Geometry only; friction comes in as drag, 0 to 1: how much of the turning of the carriage a loose feeler follows.
 *  Every wall gets its own error once; plays and crumbs fall anew in every row. filed: feelers that stick were filed until they just move. Returns the first thing that goes wrong, or null */
export function sloppy(d, m, rng, { k = 1, count = 5000, order, drag = 1, filed = false, P = PRINTER } = {}) { const pegs = pegRows(m, order), U = a => (2 * rng() - 1) * a, E = a => U(a * k), up1 = a => rng() * a, H = d.H, V = pegs.words.length, each = f => Array.from({ length: H }, f), q = wordDrum(d), slot = d.tail / d.hb, st = lugAt(d, d.uf)
  const fat = E(P.sys), walls = n => { let s = 0; for (let i = 0; i < n; i++) s += E(P.rnd); return s }, corner = () => k * P.corner * rng()
  const f = each(() => ({ tipY: walls(1), tipZ: walls(2) + corner(), nub: walls(1) + corner(), play: d.play - 2 * fat - walls(2), slot: d.slotPlay - 2 * fat - walls(2), x: walls(2), y: walls(1), edge: walls(2) }))
  const seg = Array.from({ length: V }, () => ({ y: E(P.seat), z: walls(2) })), peg = Array.from({ length: V }, () => each(() => ({ y: walls(1) + corner(), z: E(P.layer), x: walls(1) }))), pin = pegs.inputs.map(() => each(() => ({ z: E(P.layer) + walls(2), x: walls(1) })))
  const stop = walls(2), rimE = Array.from({ length: V }, () => walls(2) + corner()), floor = walls(2), blade = { y: E(P.straight), z: E(P.layer) + walls(2) }, hinge = Math.max(0, d.hingePlay / 2 - 2 * fat - walls(2)), long = E(1) * d.W / 2 * P.scale, liftE = walls(4) + E(.2), bear = walls(2), axial = walls(4), over = (d.tail - d.plateBottom) / (d.plateBottom + 3)
  if (filed) f.forEach(a => { a.play = Math.max(a.play, .05); a.slot = Math.max(a.slot, .05) })
  if (f.some(a => a.play < 0)) return 'a feeler sticks between its walls'; if (f.some(a => a.slot < 0)) return 'a blade sticks in a slot'
  let bits = Array(H).fill(0), done = 0; const no = v => v ? 'bit 1 lost' : 'bit 0 lost'
  while (done < count) { const ws = Array.from({ length: m.W1.length / m.E[0].length }, () => Math.floor(rng() * m.E.length)), x = ws.flatMap(w => m.E[w]); let want = Array(H).fill(1)
    // one row of the input drum, or the bar that clears (r null)
    const back = h => U(hinge) + blade.y + f[h].y + 2 * Math.abs(fat) + corner()
    const raise = (r, i) => { const l = liftE + k * up1(P.blob) + U(hinge * .5); if (d.uu - d.toothH - d.enter + l - blade.z < 0) return 'the blade does not come out'
      for (let h = 0; h < H; h++) { const h1 = U(f[h].play) * (1 + 2 * over) + U(.4) + axial + f[h].x + long, hit = r ? r.pegs.some((p, j) => p && (d.thick + d.pegX) / 2 + 2 * fat - Math.abs((h - j) * d.pitch + h1 + pin[i][j].x) > 0) : true, z = r ? pin[i][h].z : 0, e = l + z + f[h].nub + U(.15) + bear - E(.1)
        if (r && r.pegs[h] && d.uc - d.uu - z - f[h].nub - bear + blade.z + fat < 0 && bits[h]) return 'a peg pushes a locked feeler'
        let side, a; const t = d.drag * drag * rng()
        if (!r) { a = d.th + d.reset * rad + e / d.pressArm - t; side = d.rTip * Math.sin(a) + back(h); if (side < 0) return 'a feeler is not cleared'; bits[h] = 1 }
        else if (hit && bits[h]) { side = d.uf - d.uc - d.half + e + back(h) * d.pressArm / d.rTip; bits[h] = side > 0 ? 0 : 1 }
        else { a = bits[h] ? Math.min(d.stop, d.th + t) - t : d.th - t; if (d.rTip * Math.sin(a) + back(h) < 0) bits[h] ^= 1 } }
      return null }
    let bad = raise(null); done++; if (bad) return bad
    for (let i = 0; i < pegs.inputs.length; i++) { const r = pegs.inputs[i]; done++; if (x[r.input] !== r.when) continue; bad = raise(r, i); if (bad) return bad; want = want.map((v, h) => r.pegs[h] ? 0 : v); const h = want.findIndex((v, h) => v !== bits[h]); if (h >= 0) return no(want[h]) }
    for (let w = 0; w < V; w++) { done++; const p = pegs.words[w], y0 = U(hinge) * slot + (stop + k * up1(P.blob)) + seg[Math.floor(w / q.k)].y, crumb = k * up1(P.blob), foot = rimE[w] + crumb; let held = false, part = false, low = 0
      for (let h = 0; h < H; h++) { const x1 = U(f[h].play) * (1 + 2 * over) + U(.4) + axial + f[h].x + long, tip = f[h].tipY + U(f[h].slot) * slot + blade.y * slot + f[h].y * (1 + slot)
        for (let j = Math.max(0, h - 1); j <= Math.min(H - 1, h + 1); j++) for (const [on, pos] of [[p.one[j], 1], [p.zero[j], 0]]) { if (!on || (d.thick + d.pegX) / 2 + 2 * fat - Math.abs((h - j) * d.pitch + x1 + peg[w][j].x) <= 0) continue
          const dy = (bits[h] - pos) * d.s + tip - y0 - peg[w][j].y, reach = (d.tip + d.pegY) / 2 + 2 * fat, a = reach - Math.abs(dy - d.slack / 2) > 0, b = reach - Math.abs(dy + d.slack / 2) > 0
          if (a || b) { const z = d.dr + foot - f[h].tipZ - f[h].edge - seg[Math.floor(w / q.k)].z - peg[w][j].z - 2 * fat + U(.1) * k; if (z < 0) return 'a tip touches the pegs at level 0'; if (a && b) { held = true; low = Math.max(low, 0) || z + d.lost + 2 * rng() * hinge; } else part = true } } }
      if (held) for (let h = 0; h < H; h++) { const next = pegs.words[(w + 1) % V]; if (bits[h] ? next.zero[h] && !p.one[h] : p.one[h]) { const z = d.dr + foot - f[h].tipZ - f[h].edge - seg[Math.floor(w / q.k)].z - peg[bits[h] ? (w + 1) % V : w][h].z - 2 * fat; if (low - z > d.chamfer) return 'a peg runs into the side of a tip' } }
      const truth = want.some((v, h) => v ? p.one[h] : p.zero[h]); if (truth && !held) return 'a forbidden word is offered'; if (truth && low > d.ds + stop) return 'a held foot is caught by the stop'; if (!truth && (held || part)) return 'an allowed word is passed over'; if (!truth && d.df - d.ds - floor - crumb - 2 * corner() < 0) return 'a foot slips over the stop' } }
  return null }

/** The word drum turned by small steps from any starting place, with the carriage following: lowest level at which nothing is inside anything. bits: how the feelers lean. Returns the row it stops at and what went wrong */
const rims = new WeakMap() // rim() in steps of .01 mm, for the long sweeps; beside its two edges the true value is taken
function rimFast(d, u) { const n = d.row * d.Rw / d.Rp; let t = rims.get(d); if (!t) { t = Array.from({ length: Math.ceil(n * 100) + 2 }, (_, i) => rim(d, i / 100 - d.sigma)); rims.set(d, t) } const v = ((u + d.sigma) % n + n) % n, q = v - d.sigma; if (q <= .02) return q <= 1e-9 ? -d.df : rim(d, u); if (v > n - .02) return rim(d, u); const i = Math.floor(v * 100), f = v * 100 - i; return t[i] * (1 - f) + t[i + 1] * f }
export function sweep(d, pegs, bits, from, rng, { k = 1, P = PRINTER, turns = 1 } = {}) { const U = a => (2 * rng() - 1) * a * k, H = d.H, n = d.row * d.Rw / d.Rp, ratio = d.Rp / d.Rw, hinge = d.hingePlay / 2 + 2 * P.rnd * k, tan = Math.tan(d.front * rad), high = swing(d, -d.dr - d.lost), e = -high * ratio - d.slack / 2, lean = Array.from({ length: 121 }, (_, i) => (high - swing(d, -i * .05)) * ratio), back = z => lean[Math.max(0, Math.min(120, Math.round(-z / .05)))]
  const tip = bits.map(b => [(b ? 1 : -1) * d.s / 2 + U(.95 * total(d.stacks.along) - .5), U(.2)]), askew = (rng() * 4 - 2) * hinge, stop = U(.2), list = pegs.words.map((p, w) => bits.flatMap((_, h) => [0, 1].filter(b => b ? p.one[h] : p.zero[h]).map(b => { const side = U(.25); return { h, y: (b ? 1 : -1) * d.s / 2 + e + side - tip[h][0], flat: U(.15) - d.dr - tip[h][1] + askew * (H > 1 ? h / (H - 1) - .5 : 0) - d.lost } }))), wide = d.pegY / 2 + d.tip / 2
  const need = (x, r0) => { let low = -9; for (let r = r0 - 1; r < r0 + 3; r++) { const w = ((r % d.rows) + d.rows) % d.rows, go = (r * n - x) * ratio; for (const p of list[w]) { const y = p.y + go, gap = y - wide; if (gap >= d.run || y + wide <= 0 || p.flat <= low) continue
    let top = p.flat - Math.max(0, gap) * tan; for (let i = 0; gap > 0 && i < 6; i++) top = p.flat - Math.max(0, gap + back(top)) * tan // a tip that has gone down stands a little further from the next peg, because the carriage swings on an arc
    if (top > low) low = top } } return low }
  let x = from, level = 9, first = true; const step = .04, end = from + n * d.rows * turns + n
  for (; x < end; x += step) { const r0 = Math.round(x / n), u = x - r0 * n, was = level; let floor = rimFast(d, u); if (u <= 0 && was > -d.ds && was < 9 && u + swing(d, was) > stop) floor = Math.max(floor, Math.min(0, -d.ds + (u + swing(d, was)) * Math.tan(d.ramp * rad))) // the stop has already passed under a foot that hangs high
    const hold = need(x, r0); level = Math.max(floor, hold)
    if (!first && hold > was + d.chamfer + .05 && hold > floor) return { x, row: null, wrong: 'a peg runs into the side of a tip' }; first = false
    if (u <= 0 && u > -step && level < -d.ds + stop) return { x, row: ((r0 % d.rows) + d.rows) % d.rows } }
  return { x, row: null } }

/** friction at which something stops moving, by formula. Infinity: never */
export function binding(d) { const z = d.footZ - d.uf / 2, s = Math.sin(d.ramp * rad), c = Math.cos(d.ramp * rad), fl = d.flank * rad, lead = Math.atan((d.rTip * Math.sin(d.over * rad) + d.baseW / 2 + .1 - d.slotW / 2) / (d.toothH + d.enter)), nub = a => { const [y, zz] = nubAt(d, { y: 0, z: 0 }, a, 1); return Math.abs(y / zz) }
  return [['foot climbs the ramp of a notch', (d.arm * c + z * s) / (d.arm * s - z * c)], ['the front of a peg lifts a tip that hangs low', (z2 => (d.arm * Math.cos(d.front * rad) + z2 * Math.sin(d.front * rad)) / (d.arm * Math.sin(d.front * rad) - z2 * Math.cos(d.front * rad)))(-d.tail - d.uf / 2)], ['a peg pushes a feeler over', Math.min(...[-1, -.5, 0, .5, 1].map(q => nub(q * d.th)))], ['the bar clears a feeler', nub(-d.stop)], ['the blade parts the feelers: at the tooth', 1 / Math.tan(fl)], ['the blade parts the feelers: at the outer wall', 1 / Math.tan(lead)], ['the star turns: the pin slides along its slot, friction makes no moment against it', Infinity], ['the stop holds the drum: the push on the foot is towards the hinge, above it, and digs in', Infinity]] }
