// Solids of the whole drum machine (sizes and moves: drum-machine.js; reading station: drum.js). docs/drum.md
// x along the axles, y to the right (away from the carriage hinge), z up; origin as in drum.js. Left of the left sheet: coupling and word ring. Between the sheets: station and turret. Right of the right sheet: memory, programme, gears.
import * as D from './drum.js'
import * as M from './drum-machine.js'
const { ex, spin } = D, rad = Math.PI / 180, TAU = 2 * Math.PI
const add2 = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]], ray = (r, a) => [r * Math.cos(a), r * Math.sin(a)] // a from the right, against the clock
const circ = (p, r, n = 48) => Array.from({ length: n }, (_, i) => add2(p, ray(r, TAU * (i + .5) / n))), turn = (p, a) => p.map(([y, z]) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]), move = (p, o) => p.map(q => add2(q, o))
/** outline round some circles, like a belt */
export const belt = (...c) => { const pts = c.flatMap(([p, r]) => circ(p, r, 32)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const h = []; for (const p of l) { while (h.length > 1 && cr(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p) } h.pop(); return h }; return [...half(pts), ...half([...pts].reverse())] }
/** square rod with one corner cut, and its hole */
export const sq = (s, g = 0) => { const h = s / 2 + g, c = s * .25; return [[-h, -h], [h, -h], [h, h], [-h + c, h], [-h, h - c]] }
const S = { spindle: 8, shaft: 12, bush: 7, bushG: 9.5, pin: 4, play: .15 } // rods, bushes, axles

/** where the lanes lie along x, and the axles */
export function layout(q) { const d = q.d, W = d.W, L = { W }, xr = L.xr = W + q.gapR + q.sheet; let x = xr + .6; const lane = (name, w, gap = .6) => { L[name] = [x, x + w]; x += w + gap }
  lane('lift', 5); lane('gear', 6); lane('arc', 4); lane('lock', 5, .9); lane('A', q.heart, .8); lane('B', q.heart, .8); lane('ML', q.heart, .8); lane('RL', q.heart, .5)
  L.mem = []; L.codes = []; for (let k = 0; k <= q.discs; k++) { L.mem.push([x, x + q.heart]); x += q.heart + .35; L.codes.push([x, x + q.code]); x += q.code + .35 } x += .3; lane('RR', q.heart, .8); lane('MR', q.heart, .8); L.sleeve = [L.A[0] - .3, x - .3]; L.next = x
  L.O = [0, d.Zd]; L.Q = add2(L.O, q.Q); L.aQ = Math.atan2(q.Q[0], q.Q[1])
  const cam = L.cam = { rf: 55, roller: 8, base: 40 }, psi = q.store + 24 * rad; L.F = add2(L.Q, [cam.rf * Math.sin(psi), -cam.rf * Math.cos(psi)]); L.G = add2(L.F, [cam.base + cam.roller, 0]); L.dir = -1 // the programme shaft turns with the clock seen from the right end
  // turret, its gears, the rocker that lifts the carriage, the lock, the bail
  L.C = q.turret; const dist = Math.hypot(...add2(L.C, L.G, -1)), rg = q.gearR; L.gr = rg; L.gm = rg / 12; const a = 3.5 * rg, b = 2.5 * rg, along = (a * a - b * b + dist * dist) / 2 / dist, off = Math.sqrt(a * a - along * along), e = add2(L.C, L.G, -1).map(v => v / dist); L.I = add2(add2(L.G, e, along), [e[1], -e[0]], off)
  const u = ray(1, 209 * rad); L.FL = add2(L.G, u, cam.base + cam.roller); L.S = add2(L.FL, ray(1, 119 * rad), 35)
  L.lockR = 64; L.lockA = 35 * rad; const tip = add2(L.O, ray(L.lockR, L.lockA)); L.K = add2(tip, [48 * Math.sin(L.lockA), -48 * Math.cos(L.lockA)]); L.FK = add2(L.G, u, cam.base + cam.roller)
  L.left = -q.gapL; L.leftOut = L.left - q.sheet; L.ring = [L.leftOut - 17, L.leftOut - 1]; L.outCrank = [L.ring[0] - 4.4, L.ring[0] - .4]; L.outPlate = [L.outCrank[0] - 4.6, L.outCrank[0] - .6]
  L.spiderL = [-12, -8]; L.inCrank = [-16.4, -12.4]; L.inPlate = [-20.8, -16.8]; L.ecc = [-25.4, -21.2]; L.starX = [W + 7.6, W + 11.6]; L.spiderR = [W + 12.3, W + 16.3]
  const dn = [49, d.footZ - .8 - 4]; L.La = Math.hypot(...add2(dn, L.S, -1)); L.arm = z => Math.PI - Math.asin((z - L.S[1]) / L.La); L.armDown = L.arm(dn[1])
  L.level = phi => { const c = add2(L.S, ray(L.La, phi)), gap = v => { const p = D.onCarriage(d, v, 40, d.footZ), k = D.onCarriage(d, v, 52, d.footZ), t = [k[0] - p[0], k[1] - p[1]], l = Math.hypot(...t); return (t[0] * (c[1] - p[1]) - t[1] * (c[0] - p[0])) / l + 4 }; let lo = -9, hi = d.uf + 4; if (gap(lo) < 0) return -99; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (gap(m) > 0) lo = m; else hi = m } return lo }
  const solve = v => { let lo = L.armDown, hi = L.armDown - .9; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (L.level(m) < v) lo = m; else hi = m } return lo }; L.armPark = solve(q.park); L.armUp = solve(d.uf); L.armAt = o => o.lift > 0 ? L.armPark + (L.armUp - L.armPark) * o.lift : L.armPark + (L.armDown - L.armPark) * o.down
  return L }

/** sleeve with a groove for every row */
const grooveDeep = q => Math.min(q.groove, Math.PI * q.sleeve / q.n * Math.tan(q.flank * rad) * .92)
const grooves = (q, g = 0) => { const h = grooveDeep(q), w = h / Math.tan(q.flank * rad), p = []; for (let i = 0; i < q.n; i++) p.push(turn([[q.sleeve - h - g, -.25], [q.sleeve + .4, -w - g], [q.sleeve + .4, w + g], [q.sleeve - h - g, .25]], TAU * i / q.n)); return p }
export const sleeve = (T, q, L) => ex(T, new T.C([circ([0, 0], q.sleeve, 144)]).subtract(T.C.union(grooves(q).map(p => new T.C([p])))), ...L.sleeve, [sq(S.spindle, .1)])
/** outline of a heart: the path of the roller, moved in by its radius. Hollow to the right */
export const heartLine = (T, q) => { const n = 360, p = Array.from({ length: n }, (_, i) => { const a = -Math.PI + TAU * (i + .5) / n; let b = -a; const top = Math.PI + q.skew, low = -(Math.PI - q.skew); if (b > top) b -= TAU; if (b < low) b += TAU; return ray(M.rho(q, b), a) }); return new T.C([p]).offset(-q.roller, 'Round', 2, 64) }
/** memory disc: a heart on the sleeve, with two arms that click in its grooves. */
export function heart(T, q, x) { const r = q.sleeve, h = grooveDeep(q), t = q.armT, r0 = r + h + .5, k1 = Math.round(170 / q.step), k2 = q.n - k1, long = q.armLong * rad, cut = [circ([0, 0], r + q.play0, 120)], keep = []
  for (const [k, s] of [[k1, -1], [k2, 1]]) { const an = k * q.step * rad, arc = (rr, a0, a1, m = 24) => Array.from({ length: m + 1 }, (_, i) => ray(rr, a0 + (a1 - a0) * i / m)), a0 = an - s * 4.4 / r, a1 = an + s * long // the arm runs from its root a1 to its nose at an
    cut.push([...arc(r - 1, a0, a1), ...arc(r0 + t + h + .7, a1, a0)]); const w = h / Math.tan(q.flank * rad); keep.push([...arc(r0, an - s * 2.6 / r, a1 + s * .12), ...arc(r0 + t, a1 + s * .12, an - s * 2.6 / r)], turn([[r - h + .12, -.35], [r + .1, -w + .1], [r0 + .4, -w - .6], [r0 + .4, w + .6], [r + .1, w - .1], [r - h + .12, .35]], an)) }
  return ex(T, heartLine(T, q).subtract(T.C.union(cut.map(p => new T.C([p])))).add(T.C.union(keep.map(p => new T.C([p])))), ...x) }
/** ring that carries, for each row, the bumps of one disc: asks (at the latch) and stores (q.apart further on) */
export function codePlate(T, q, L, x, asks, stores) { const c = [], R = q.codeR, g = grooves(q, .12), b = (row, off) => { const a = Math.PI / 2 - L.aQ + off / R - row * q.step * rad; return turn([[R - 1, -4.4], [R + .05, -1.25 - q.bump * .8], [R + q.bump, -1.25], [R + q.bump, 1.25], [R + .05, 1.25 + q.bump * .8], [R - 1, 4.4]], a) }
  let s = new T.C([circ([0, 0], R, 200)]).subtract(new T.C([circ([0, 0], R - 6, 160)])); for (let i = 0; i < 4; i++) s = s.add(new T.C([turn([[q.sleeve + 2, -3.5], [R - 4, -3.5], [R - 4, 3.5], [q.sleeve + 2, 3.5]], i * TAU / 4)])); s = s.add(new T.C([circ([0, 0], q.sleeve + 5, 90)]).subtract(new T.C([circ([0, 0], q.sleeve + .12, 144)])))
  const teeth = [0, 7, 14, 21].map(i => new T.C([grooves(q, -.12)[Math.round(i * q.n / 28)].map(p => p)]).add(new T.C([turn([[q.sleeve + .1, -1.6], [q.sleeve + 1, -1.6], [q.sleeve + 1, 1.6], [q.sleeve + .1, 1.6]], TAU * Math.round(i * q.n / 28) / q.n)])))
  for (let r = 0; r < q.n; r++) { if (asks(r)) c.push(new T.C([b(r, 0)])); if (stores(r)) c.push(new T.C([b(r, q.apart)])) }
  return ex(T, T.C.union([s, ...teeth, ...c]), ...x) }

// ---------------------------------------------------------------- hammer levers. All stand at the angle "ask" when they are drawn
const rollAt = (q, L, t) => add2(L.O, (p => [p.y, p.z])(M.polar(q, t)))
/** lever with its roller pin. extra: more outline, holes, pins */
function lever(T, q, L, x, t, { outline = [], holes = [], pins = [], roller = true } = {}) { const c = rollAt(q, L, t), up = [x[0], x[1] - .2], arm = add2(c, [9, 14]), o = [belt([L.Q, 9], [add2(L.Q, [-4, -40]), 7]), ...outline], add = []
  if (roller) { o.push(belt([add2(L.Q, [-2, -30]), 7], [add2(c, [10, 52]), 7]), belt([add2(c, [10, 52]), 7], [add2(c, [10, 17]), 6])); add.push(ex(T, [belt([add2(c, [10, 17]), 5.5], [c, 6.5])], up[0], up[0] + 1.3), ex(T, [circ(c, q.rollerPin, 32)], up[0], up[1])) }
  return T.sum([ex(T, T.C.union(o.map(p => new T.C([p]))).subtract(roller ? new T.C([circ(c, q.roller + .5, 64)]) : new T.C([circ([999, 999], 1)])), ...up, [circ(L.Q, S.pin + S.play, 40), ...holes]), ...add, ...pins]) }
export const rollerSolid = (T, q, x, r = q.roller) => ex(T, [circ([0, 0], r, 72)], x[0] + 1.45, x[1] - 1.3, [circ([0, 0], q.rollerPin + .15, 32)])
export const rollerCap = (T, q, x) => ex(T, [circ([0, 0], 5.6, 40)], x[1] - 1.2, x[1] - .2, [circ([0, 0], q.rollerPin - .03, 32)])
/** the arm of a lever or frame that a cam pushes: follower roller on the same kind of pin */
const follower = (T, q, L, x, t0, rest) => { const f = spin2(L.F, L.Q, t0 - rest); return { f, outline: belt([L.Q, 8], [add2(f, [0, 0], 1), 5]), c: f } }
const spin2 = (p, o, a) => add2(turn([add2(p, o, -1)], a)[0], o)
function driven(T, q, L, x, t, rest, more = {}) { const f = spin2(L.F, L.Q, t - rest), n = add2(f, L.Q, -1), l = Math.hypot(...n), u = [n[0] / l, n[1] / l], up = [x[0], x[1] - .2], r = L.cam.roller
  return T.sum([lever(T, q, L, x, t, { ...more, outline: [belt([L.Q, 8], [add2(L.Q, u, l - r - 6), 6]), ...more.outline || []], holes: [circ(f, r + .5, 64), ...more.holes || []] }), ex(T, [belt([add2(L.Q, u, l - r - 6), 5.5], [f, 5.5])], up[0], up[0] + 1.3), ex(T, [circ(f, q.rollerPin, 32)], ...up)]) }
/** the place of a latch: s along the way of the lever, h away from the drum, from the point where its tail meets the rim */
const local = (q, L) => { const o = [Math.sin(L.aQ), Math.cos(L.aQ)], m = [-o[1], o[0]], T0 = add2(L.O, o, q.codeR); return (s, h) => add2(add2(T0, m, s), o, h) }
export const LATCH = { s: -20, h: 21, top: 15, bar: [-9, -3, 17.5, 23.5] }
export function latch(T, q, L, x) { const P = local(q, L), n = LATCH.top; return ex(T, T.C.union([[P(-1.2, 1.2), P(-.6, .1), P(.6, .1), P(1.2, 1.2), P(3, n), P(-1, n), P(-1, 11), P(-13, 11), P(-17.4, 23), P(-22, 24), P(-22, 16), P(-17, 6), P(-1.4, 6)].map(p => p), circ(P(LATCH.s, LATCH.h), 5, 40)].map(p => new T.C([p]))), x[0] + .1, x[1] - .2, [circ(P(LATCH.s, LATCH.h), 2.4 + .15, 32)]) }
export function memLever(T, q, L, k) { const P = local(q, L), x = L.mem[k], c = L.codes[k], win = [[-17, 15.5], [38, 15.5], [38, 32], [-17, 32]], w = [], n = 10; for (let i = 0; i <= n; i++) w.push(arcAt(q, P, -15.8 + i * 5.1, 16)); for (let i = n; i >= 0; i--) w.push(arcAt(q, P, -15.8 + i * 5.1, 25.2))
  const plate = new T.C([w]).offset(6, 'Round', 2, 40), pin = P(LATCH.s, LATCH.h), rest = lever(T, q, L, x, q.ask, { outline: [belt([pin, 6], [add2(L.Q, [-4, -40]), 7]), belt([P(0, 31), 5], [L.Q, 8]), belt([P(34, 38), 5], [L.Q, 8])] })
  return T.sum([rest.subtract(ex(T, [w], x[0] - 1, x[1] + 1)), ex(T, plate, x[0], x[1] - .2, [w]), ex(T, [circ(pin, 2.4, 32)], x[1] - .3, c[1] - .3)]) }
/** a point of the bar's way: s along an arc round Q */
const arcAt = (q, P, s, h) => { const r = q.rT - h, a = s / (q.rT - 20); return P(r * Math.sin(a), q.rT - r * Math.cos(a)) }
/** frame of the bar that pushes caught levers: two arms and the bar; left arm has the follower */
export const barLine = (q, L) => { const P = local(q, L), [a, b, c, e] = LATCH.bar; return [P(a, c), P(b, c), P(b, e), P(a, e)] }
export function frameM(T, q, L, right) { const x = right ? L.MR : L.ML, P = local(q, L), [a, b, c, e] = LATCH.bar, mid = P((a + b) / 2, (c + e) / 2), o = { roller: false, outline: [belt([L.Q, 8], [mid, 8])], holes: [barLine(q, L).map(p => p)] }; return right ? lever(T, q, L, x, q.ask, o) : driven(T, q, L, x, q.ask, q.barOff + 0, o) }
export const barM = (T, q, L) => ex(T, [shrink(barLine(q, L), .06)], L.ML[0], L.MR[1] - .2)
const shrink = (p, g) => { const c = p.reduce((s, a) => add2(s, a, 1 / p.length), [0, 0]); return p.map(a => { const v = add2(a, c, -1), l = Math.hypot(...v); return add2(c, v, 1 - g * 1.4 / l) }) }
/** frame of the bar that holds the memory levers off the code: it lies against their right side, low down */
export const restAt = (q, L) => { const c = rollAt(q, L, q.ask); return add2(c, [10 + 6 + 3.6, 40]) }
export function frameR(T, q, L, right) { const x = right ? L.RR : L.RL, c = restAt(q, L), o = { roller: false, outline: [belt([L.Q, 8], [c, 6.5])], holes: [move(sq(6), c)] }; return right ? lever(T, q, L, x, q.ask, o) : driven(T, q, L, x, q.ask, q.off, o) }
export const barR = (T, q, L) => ex(T, [move(sq(6, -.06), restAt(q, L))], L.RL[0], L.RR[1] - .2)

/** a cam: the path of the follower in the frame of the turning cam, moved in by the roller. angle(g): angle of the lever or frame at programme angle g; F0 its follower at angle `rest` */
export function camLine(T, q, L, angle, rest, F0 = L.F, O = L.Q) { const p = []; for (let g = 0; g < 360; g += .75) p.push(turn([add2(spin2(F0, O, angle(g) - rest), L.G, -1)], -L.dir * g * rad)[0]); return new T.C([p]).offset(-L.cam.roller, 'Round', 2, 48) }
export const camSolid = (T, line, x) => ex(T, line, x[0], x[1], [sq(S.shaft, .1)])

// ---------------------------------------------------------------- gears
/** outline of a spur gear, 20 degrees, a tooth pointing to the right. slim: taken off every flank */
export function gearLine(z, m, slim = .08) { const r = z * m / 2, rb = r * Math.cos(20 * rad), ra = r + m * .95, rf = r - m * 1.2, inv = t => Math.tan(t) - t, th = Math.PI / 2 / z + inv(20 * rad) - slim / r, p = [], side = []
  for (let i = 0; i <= 8; i++) { const q = Math.max(rb, rf) + (ra - Math.max(rb, rf)) * i / 8; side.push([q, th - inv(Math.acos(Math.min(1, rb / q)))]) } if (rf < rb) side.unshift([rf, side[0][1]])
  for (let i = 0; i < z; i++) { const a = TAU * i / z; for (const [q, t] of side) p.push(ray(q, a - t)); for (const [q, t] of [...side].reverse()) p.push(ray(q, a + t)) } return p }
/** what is left of a round blank after another part has moved past it. other: its outline round its own axle c, a(g) its turn, seen from the blank's axle; the blank turns by dir g */
export function generated(T, R, other, c, a, dir, list, fat = .12) { const o = new T.C([other]).offset(fat, 'Miter', 2), cuts = list.map(g => o.rotate(a(g) / rad).translate(c).rotate(-dir * g)); return new T.C([circ([0, 0], R, 240)]).subtract(T.C.union(cuts)) }

// ---------------------------------------------------------------- lock, lift, turret
export function lockWheel(T, q, L) { const n = 5.5, w = n * Math.tan(35 * rad), cut = []; for (let i = 0; i < q.n; i++) cut.push(turn([[L.lockR - n, -.8], [L.lockR + 1, -w - 1.5], [L.lockR + 1, w + 1.5], [L.lockR - n, .8]], L.lockA + i * q.step * rad)); return ex(T, wheelLine(T, L.lockR, 10, 4).subtract(T.C.union(cut.map(p => new T.C([p])))), ...L.lock, [sq(S.spindle, .1)]) }
/** a light wheel: rim, spokes, hub */
const wheelLine = (T, R, rim, k, hub = 9) => T.C.union([new T.C([circ([0, 0], R, 200)]).subtract(new T.C([circ([0, 0], R - rim, 120)])), new T.C([circ([0, 0], hub)]), ...Array.from({ length: k }, (_, i) => new T.C([turn([[0, -3.5], [R - rim / 2, -3.5], [R - rim / 2, 3.5], [0, 3.5]], TAU * i / k)]))])
/** a lever with a follower on a pin beside a cam: outline up to the roller, thin cheek, pin */
function camLever(T, q, L, x, K, F, others, holes, extra = []) { const n = add2(F, K, -1), l = Math.hypot(...n), u = n.map(v => v / l), r = L.cam.roller, up = [x[0], x[1] - .2], end = add2(K, u, l - r - 6)
  return T.sum([ex(T, T.C.union([belt([K, 8], [end, 6]), ...others].map(p => new T.C([p]))).subtract(new T.C([circ(F, r + .5, 64)])), ...up, holes), ex(T, [belt([end, 5.5], [F, 5.5])], up[0], up[0] + 1.3), ex(T, [circ(F, q.rollerPin, 32)], ...up), ...extra]) }
export function lockLever(T, q, L) { const a = L.lockA, R = L.lockR, wedge = move([ray(R - 4.6, a), add2(ray(R + 2.4, a), [-Math.sin(a), Math.cos(a)], 4.35), add2(ray(R + 12, a), [-Math.sin(a), Math.cos(a)], 5), add2(ray(R + 12, a), [-Math.sin(a), Math.cos(a)], -7), add2(ray(R + 2.4, a), [-Math.sin(a), Math.cos(a)], -4.35)], L.O); return camLever(T, q, L, L.lock, L.K, L.FK, [wedge, belt([L.K, 8], [add2(L.O, ray(R + 9, a)), 5])], [circ(L.K, S.pin + S.play, 40)]) }
export const lockOff = 8.5 / 48
export const liftRocker = (T, q, L) => camLever(T, q, L, L.lift, L.S, L.FL, [], [move(sq(S.spindle, .1), L.S)])
export const liftArm = (T, q, L, right) => { const x = right ? [q.d.W + 1.4, q.d.W + 6.4] : [-6.4, -1.4], c = add2(L.S, ray(L.La, L.armDown)); return ex(T, T.C.union([new T.C([belt([L.S, 8], [add2(L.S, ray(L.La - 14, L.armDown)), 4.5])]), new T.C([belt([add2(L.S, ray(L.La - 14, L.armDown)), 4.5], [c, 4])])]), ...x, [move(sq(S.spindle, .1), L.S)]) }
/** first-layer drum: star, axle, crank */
const starNotch = 2.6
export function starWheel(T, q, L) { const w = starNotch * Math.tan(38 * rad), cut = []; for (let i = 0; i < q.n; i++) cut.push(turn([[q.starR - starNotch, -.3], [q.starR + .5, -w - .4], [q.starR + .5, w + .4], [q.starR - starNotch, .3]], q.starA + i * q.step * rad)); return ex(T, new T.C([circ([0, 0], q.starR, 160)]).subtract(T.C.union(cut.map(p => new T.C([p])))), ...L.starX, [sq(8, .1)]) }
/** weighted lever, loose on the rocker's rod: its nose rises into the star of the drum in front when the rocker lets it */
export function starLever(T, q, L) { const p = add2(q.press, ray(q.starR, q.starA)), n = ray(1, q.starA), t = [-n[1], n[0]], c = q.starR, nose = [ray(c - starNotch + .25, q.starA), add2(ray(c + .6, q.starA), t, 2.2), add2(ray(c + 7, q.starA), t, 3), add2(ray(c + 7, q.starA), t, -3), add2(ray(c + .6, q.starA), t, -2.2)].map(v => add2(q.press, v)), W0 = add2(L.S, [62, -6])
  return ex(T, [nose, belt([add2(q.press, ray(c + 7.5, q.starA)), 3.2], [L.S, 8]), belt([L.S, 8], [W0, 12])], ...L.starX, [circ(L.S, 5.8 + .3, 40)]) }
export const planetAxle = (T, q, L) => T.sum([ex(T, [sq(8)], L.inCrank[0], q.d.W + 12), ex(T, [circ([0, 0], 3.9, 40).map(([y, z]) => [y, Math.max(z, -3.4)])], q.d.W + 11.9, L.spiderR[1])])
/** arm with a pin. x lane; pin on the left side, e away from the axle to the right when the axle stands at 0 */
export const crankArm = (T, x, e, bore, pinTo, r = 3) => T.sum([ex(T, [belt([[0, 0], bore === 12 ? 11 : 8], [[e, 0], 6])], ...x, [sq(bore, .1)]), ex(T, [circ([e, 0], r, 40)], pinTo, x[0] + .1)])
export function spider(T, q, L, left) { const x = left ? L.spiderL : L.spiderR, r = q.c, arms = [], holes = [sq(12, .1)]; for (let k = 0; k < 3; k++) { const p = ray(r, (135 - 90 * k) * rad); arms.push(belt([[0, 0], 13], [p, left ? 10 : 8])); holes.push(circ(p, (left ? 6 : 3.9) + S.play, 40)) }
  const s = ex(T, arms, ...x, holes); return left ? T.sum([s, ex(T, [belt([[0, 0], 9], [ray(q.noseR, 225 * rad), 4])], ...x, [sq(12, .1)]), ex(T, [circ(ray(q.noseR, 225 * rad), 4, 32)], x[1] - .1, -1.7)]) : s }
export const inPlate = (T, q, L) => { const rb = q.eIn + 9.5; return ex(T, [...[135, 45, -45].map(a => belt([[0, 0], 14], [ray(q.c, a * rad), 7])), circ([0, 0], rb + 6, 90)], ...L.inPlate, [circ([0, 0], rb + .15, 120), ...[135, 45, -45].map(a => circ(ray(q.c, a * rad), 3 + q.tight, 40))]) }
/** round disc that carries the plate, e beside the turret axle, with a tube through the left sheet; the turret turns in its bore */
export const eccentric = (T, q, L) => { const rb = q.eIn + 9.5, bore = [circ([0, 0], 6 + S.play, 48)]; return T.sum([ex(T, [circ([q.eIn, 0], rb, 120)], L.inPlate[0] - .4, L.inPlate[1], bore), ex(T, [circ([0, 0], 13, 60)], L.ecc[0], L.ecc[1], bore), ex(T, [circ([0, 0], 10, 60)], L.leftOut - .5, L.ecc[0] + .1, bore), ex(T, [sq(18)], L.outCrank[0], L.leftOut - .4, bore)]) }
export const turretShaft = (T, q, L) => T.sum([ex(T, [sq(12)], L.spiderL[0], L.arc[1]), ex(T, [circ([0, 0], 6, 48).map(([y, z]) => [y, Math.max(z, -5)])], L.outCrank[0], L.spiderL[0] + .1)])
/** bar that pushes all feelers back, pressed down by the nose of the turret when the empty station is in front; else held up by its tail */
export function bailBar(T, q, L) { const d = q.d, B = D.bailHinge(d), y = q.bailY, e = q.bailEnd, g = [T.box(-6.9, d.W + 11.4, y - 2.4, y + 2.4, 0, 5)], hole = [circ(B, 3.2, 32)]
  g.push(ex(T, [belt([B, 7], [[y - 4, 12], 5]), [[y - 8, 9], [y - 2.4, 0], [y + 2.4, 0], [y + 2.4, 6], [y + 4, 12], [y - 6, 17]], belt([[y - 2, 14], 5], [[-16, q.bailUp], 5]), belt([[-16, q.bailUp], 5], [[4, q.bailUp], 5]), belt([[4, q.bailUp], 5], [[e[0] - 2, e[1]], 4]), belt([B, 7], [[B[0] - 34, B[1] + 4], 12])], -6.9, -1.9, hole)); g.push(ex(T, [belt([B, 7], [[y - 4, 12], 5]), [[y - 8, 9], [y - 2.4, 0], [y + 2.4, 0], [y + 2.4, 6], [y + 2, 15], [y - 6, 17]]], d.W + 6.9, d.W + 11.4, hole)); return T.sum(g) }
export const carriagePart = (T, q) => D.carriageBox(T, q.d)
