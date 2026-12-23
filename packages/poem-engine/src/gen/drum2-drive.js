// Solids of the second drawing, second half: frame, reading station, the drive of the search (left handle), the look-up drum with its slide, and the drive of the programme shaft (right handle). Sizes and moves: drum2.js; memory: drum2-parts.js. docs/drum.md
import * as D from './drum.js'
import * as M from './drum2.js'
import * as B from './drum2-parts.js'
import { gearLine, belt } from './drum-machine-parts.js'
const { ex } = D, rad = Math.PI / 180, TAU = 2 * Math.PI, S = { rod: 6, rodEnd: 5, thin: 5, body: 8, edgeR: 1.2 }
const box2 = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]], hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const turn = (p, a) => p.map(([y, z]) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]), move = (p, o) => p.map(q => [q[0] + o[0], q[1] + o[1]])

/** where the axles of the second half stand, and their lanes */
export function places(q, L) { const d = q.d, W = d.W; L.Bs = B.add2(L.O, q.beat); L.D = q.D; L.H1 = [-d.arm, D.hingeZ(d)]; L.R1 = [104, 45]; L.A2 = [-110, -70]; L.T1 = [L.TL[1][0], L.TL[1][1]]
  { const r = 72, i = q.idler / 2 * q.mD, a = L.O, b = L.D, l = hyp(a, b), h = Math.sqrt((r + i) ** 2 - l * l / 4), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; L.I = [(a[0] + b[0]) / 2 - u[1] * h, (a[1] + b[1]) / 2 + u[0] * h] } // the gear between hub and look-up drum
  L.lookGear = [-21.5, -15.5]; L.idler = [-28.9, -8.1]; L.crank = [-43.2, -37]; L.pawl = [-49, -43.8]; L.handle = [-55.6, -49.4]; L.flange = [W + 2, W + 6]
  L.liftCam = [W - 55.6, W - 49.6]; L.liftArm = [W - 49.1, W - 44.1]; L.barrel = [W - 42.6, W - 15.4]; L.bailArm = [W - 14.8, W - 10]; L.bailCam = [W - 9.5, W - 3.5]; L.gate = [W + 7.4, W + 11.6]; L.slot = [W - 29, W + 6] // slot: middle of the groove of the slide on the programme shaft; middle of its lever's axle
  L.point = B.add2(L.O, [79 * Math.cos(150 * rad), 79 * Math.sin(150 * rad)]) // pointer beside the ring of words
  L.H = B.add2(L.G, [90 * Math.cos(-52 * rad), 90 * Math.sin(-52 * rad)]); L.key = box2(L.R1[0] - 2.6, L.R1[0] + 2.6, L.R1[1] + 9, L.R1[1] + 14) // hole that keeps the post of the slide upright
  return L }

// ---------------------------------------------------------------- frame
/** a plate in up to three heights: full, lower half (lo) and upper half (hi) of the sheet */
const plate = (T, p, x, holes) => { const half = (x[0] + x[1]) / 2, parts = [ex(T, p.full, ...x)]; if (p.lo) parts.push(ex(T, p.lo, x[0], half - .05)); if (p.hi) parts.push(ex(T, p.hi, half + .05, x[1])); return T.sum(parts).subtract(T.sum(holes)).decompose().sort((a, b) => b.volume() - a.volume())[0] }
/** half lap: a keeps its lower half in the region V, b its upper half. The pocket holds V all round, so two plates that are joined stand to each other as printed */
function lap(a, b, V) { const A = a.full, near = V.offset(.3, 'Round', 2, 40); a.full = A.subtract(near); const held = A.intersect(near); a.lo = (a.lo ? a.lo.add(V) : V).add(held); const own = A.subtract(V.offset(.25, 'Round', 2, 40)).offset(.4, 'Round', 2, 24).add(held.subtract(V.offset(.02, 'Round', 2, 40)).offset(.1, 'Round', 2, 24)), body = b.full.add(V.offset(5, 'Round', 2, 40)).subtract(own), pocket = V.offset(.08, 'Round', 2, 40); b.hi = b.hi ? b.hi.add(body.intersect(pocket)) : body.intersect(pocket); b.full = body.subtract(pocket) }
export function frame(T, q, L) { const { O, Q, G, K } = L, d = q.d, f = L.floor + 9, out = {}, U = (...l) => T.C.union(l.map(c => B.cs(T, belt(...c)))), blade = [0, d.zb - 14], hole = (c, r, x) => ex(T, [B.circ(c, r, 64)], x[0] - 1, x[1] + 1)
  const near = (o, a, r) => { const l = hyp(o, a); return [o[0] + (a[0] - o[0]) * r / l, o[1] + (a[1] - o[1]) * r / l] }, H = L.H1, V1 = () => U([[H, 10], [L.A2, 12]]), V2 = (r = 13) => U([[L.R1, r], [L.Bs, 13]])
  const side = [[[L.A2, 12], [[-134, f], 9]], [[H, 9], [[-144, f], 9]], [[[-144, f], 9], [[-104, f], 9]], [[L.A2, 12], [[-104, f], 9]]], rods = [[H, S.rodEnd], [L.A2, S.rodEnd], [L.D, S.thin - 1], [L.R1, S.rodEnd], [K, S.rodEnd], [L.T1, S.rodEnd]], fit = .06
  const floor = () => [[[L.TL[0], 14], [[112, f], 9]], [[[-60, f], 9], [[112, f], 9]], [[L.TL[1], 14], [[40, f], 9]], [[L.TL[1], 14], [[112, f], 9]]]
  // blade: a pocket that is open to the inside only, so it cannot leave along its length
  const w = d.baseW / 2 + .1, b = d.blade / 2 + .1, l = d.zb - d.bladeH, seat = [[-w, l - d.base - .1], [w, l - d.base - .1], [w, l], [b, l], [b, d.zb - 1], [.6, d.zb + .1], [-.6, d.zb + .1], [-b, d.zb - 1], [-b, l], [-w, l]]
  { const x = L.left, s = { full: U([[O, 17], [L.Bs, 12]], [[O, 17], [L.I, 13]], [[L.I, 13], [L.D, 14]], [[L.D, 14], [blade, 13]], [[blade, 13], [L.R1, 13]], [[L.I, 13], [H, 9]], [[L.I, 13], [L.A2, 11]], [[blade, 13], [L.Bs, 12]], [[blade, 13], [[0, 1], 9]], [[O, 17], [L.point, 9]], [[L.point, 9], [L.I, 13]]) }, a = { full: U(...side) }, b2 = { full: U([[L.R1, 13], [K, 13]], [[L.Bs, 13], [K, 13]], [[L.Bs, 13], [L.T1, 13]], [[K, 13], [L.T1, 13]], [[L.TL[0], 14], [L.T1, 14]]) }, c2 = { full: U(...floor()) }
    lap(s, a, V1()); lap(s, b2, V2()); lap(c2, b2, U([[L.TL[0], 14], [L.T1, 14]])); const holes = [hole(O, q.journal + B.S.play, x), ex(T, [box2(L.point[0] - 3.06, L.point[0] + 3.06, L.point[1] - 3.06, L.point[1] + 3.06)], x[0] - 1, x[1] + 1), hole(L.Bs, 5.15, x), ...rods.map(([c, r]) => hole(c, r + fit, x)), ex(T, [seat], x[0] + 1.5, x[1] + 1)], stud = T.sum([ex(T, [B.circ(L.I, 8, 48)], x[1] - .1, L.idler[0] - .2), B.pinOf(T, L.I, 5, x[1] - .1, L.idler[1] + 1.1)])
    out['sheet left'] = T.sum([plate(T, s, x, holes), stud]); out['sheet left, foot at the hinge'] = plate(T, a, x, holes); out['sheet left, right half'] = plate(T, b2, x, holes); out['sheet left, foot under the drum'] = plate(T, c2, x, holes) }
  const main = which => { const x = L[which], r = which === 'right', t = L.TL, u = L.TR, o = r ? q.sleeve + 5.5 : 17, use = r ? [0, 1] : [0], s = { full: U([[O, o], [Q, 12]], [[Q, 12], [G, 16]], [[G, 16], [O, o]], ...r ? [[[Q, 12], [L.R1, 17]], [[O, o], [L.Bs, 13]], [[L.Bs, 13], [L.R1, 17]], [[L.Bs, 13], [K, 11]], [[K, 11], [G, 16]]] : [], [[O, 17], [t[0], 14]], [[G, 16], [t[0], 14]], [[G, 16], [u[0], 14]], [[G, 16], [u[1], 14]]) }
    const footL = { full: U(...floor()) }, footR = { full: U([[u[0], 14], [[G[0] + 34, f], 9]], [[u[1], 14], [[G[0] - 40, f], 9]], [[[G[0] - 40, f], 9], [[G[0] + 34, f], 9]], [[u[1], 14], [L.H, 13]], [[L.H, 13], [[G[0] + 34, f], 9]]) }
    lap(s, footL, U([[t[0], 14], [t[1], 14]])); lap(s, footR, U([[u[0], 14], [u[1], 14]])); const holes = [hole(O, r ? q.sleeve + 1.6 : q.journal + B.S.play, x), hole(G, B.S.progR + B.S.play, x), hole(L.H, B.S.progR + B.S.play, x), hole(Q, (B.S.end) + fit, x), ...r ? [] : [hole(B.add2(G, B.ray(81, MARK)), 1.5, x)], ...use.flatMap(i => i ? [t[1]] : [t[0], u[0]]).map(c => hole(c, S.rodEnd + fit, x)), ...r ? [hole(L.Bs, 5.15, x), ...rods.map(([c, e]) => hole(c, e + fit, x)), ex(T, [seat], x[0] - 1, x[1] - 1.5), ex(T, [L.key], x[0] - 1, x[1] + 1)] : []]
    if (r) { const wing = { full: U([[L.R1, 13], [blade, 13]], [[blade, 13], [L.D, 12]], [[L.D, 12], [H, 9]], [[L.D, 12], [L.I, 11]], [[L.I, 11], [H, 9]], [[L.I, 11], [L.A2, 11]], [[blade, 13], [L.I, 11]], [[L.R1, 18], [L.R1, 18]]) }, foot = { full: U(...side) }; lap(s, wing, V2(17)); lap(foot, wing, V1()); out['sheet right, wing'] = plate(T, wing, x, holes); out['sheet right, foot at the hinge'] = plate(T, foot, x, holes) }
    out[`sheet ${which}`] = plate(T, s, x, holes); out[`sheet ${which}, left foot`] = plate(T, footL, x, holes); out[`sheet ${which}, right foot`] = plate(T, footR, x, holes) }
  main('right'); main('end'); return out }

// ---------------------------------------------------------------- reading station
const HR = 6.15, BOT = d => d.footZ
/** height of the underside of the lug above the shaft of the search, where the carriage stands at u */
export const lugLine = (q, L, u) => { const d = q.d, a = D.onCarriage(d, u, L.Bs[0] - 30, BOT(d)), b = D.onCarriage(d, u, L.Bs[0] + 30, BOT(d)); return [a, b].map(p => B.add2(p, L.Bs, -1)) }
const TOOTH = [96, 102] // the tooth that a wall of the cam stops
/** the lugs stand on the plates between the feelers, where no peg of the word drum passes. cams: they rest on the cams of the left handle; stop: a finger of the shaft stands before its tooth; lever: lifted by the right handle */
export const lugLanes = q => { const p = q.d.pitch, H = q.H, at = (h, w = 2.95) => [h * p - 3.45 - w, h * p - 3.45 + w]; return { cams: [at(1), at(H - 1)], stop: at(3), lever: [at(2), at(H - 2)] } }
const HIGH = 8.4 // the lugs of the lever are this much higher, so that its arms pass over the shaft of the search
export function carriage(T, q, L) { const d = q.d, b = BOT(d), zC = D.hingeZ(d), wide = d.pitch - d.thick - 2 * d.play, top = 3, g = [], hole = [[0, .15], [2.15, -2], [2.15, -4.65], [-2.15, -4.65], [-2.15, -2]], slot = [[-.5, .5], ...hole.slice(1), [.5, .5]]
  for (let h = 0; h <= d.H; h++) { const x = h * d.pitch, o = [[-42, b], [42, b], [42, -3], [15, top], [-42, top]]; if (h && h < d.H) g.push(ex(T, [o], x - wide / 2, x + wide / 2, [hole, [[-34, b + 7], [-20, b + 7], [-15, 0], [-34, 0]], [[34, b + 6], [20, b + 6], [16, -1], [34, -5]]])) }
  const end = [[-d.arm - 9, b], [42, b], [42, -3], [15, top], [-42, 1], [-60, -.5], [-106, -.5], [-118, zC + 9], [-d.arm - 9, zC + 9]], cut = [B.circ(L.H1, HR, 48), [[-d.arm + 14, b + 6], [-50, b + 6], [-50, -5], [-108, -5], [-d.arm + 14, zC - 2]]]
  g.push(ex(T, [end], -d.end - .9, -.9, [hole, ...cut]), ex(T, [end], d.W + .9, d.W + d.end - .6, [hole, ...cut]), ex(T, [end], d.W + d.end - .7, d.W + d.end + .9, cut)) // on the right the pocket of the knife edge is closed
  for (const [y0, y1, h] of [[-42, -38, 5], [-20, -16, 5], [18, 22, 5], [37, 42, 4]]) g.push(T.box(-1, d.W + 1, y0, y1, b, b + h))
  g.push(ex(T, [B.circ(L.H1, 10, 48)], d.W + d.end + .8, L.right[0] - .15, [B.circ(L.H1, HR, 48)])) // reaches to the right sheet: sets the place of the carriage along its axle
  const lug = z => [[36, b + (z ? z : 0)], [104, b + z], [104, b + 8 + z], [98, b + 22.5], [36, b + 22.5]], l = lugLanes(q); g.push(...l.cams.map(x => ex(T, [lug(0)], ...x)), ...l.lever.map(x => ex(T, [[[36, b], [42, b], [48, b + HIGH], [68, b + HIGH], [71, b + HIGH + 9], [98, b + 22.5], [36, b + 22.5]]], ...x)), ex(T, [[[36, b], [49, b], [49, b + 18.5], [TOOTH[0], b + 18.5], [TOOTH[0], b], [TOOTH[1], b], [TOOTH[1], b + 22.5], [36, b + 22.5]]], ...l.stop), ex(T, [[[30, b], [96, b], [96, b + 7], [87, b + 20], [30, b + 20]]], d.W + d.end + .8, L.gate[1] - .1))
  return T.sum(g).subtract(T.sum([ex(T, [slot], -9, d.W + .8)])) }
/** the rod with the knife edge goes to the left sheet, which keeps it in */
export const edge = (T, q, L) => ex(T, [[[0, 0], [2, -2], [2, -4.5], [-2, -4.5], [-2, -2]]], L.left[1] + .4, q.d.W + q.d.end - .9)
export const blade = (T, q, L) => D.blade(T, q.d, L.left[0] + 1.8, L.right[1] - 1.8)

// ---------------------------------------------------------------- the shaft of the search and its cams
const SQ = 9, NOSE = 5
const shaftLine = (g = 0) => { const h = SQ / 2 + g, k = 2.4; return [[-h, -h], [h, -h], [h, h], [-h + k, h], [-h, h - k]] }
/** what a flat underside leaves of a cam. at(f): line [left, right] seen from the axle of the cam at beat f; dir: which way the cam turns */
export const beatAngle = f => -TAU * f
function flatCam(T, q, L) { const n = 288, cuts = []; for (let i = 0; i < n; i++) { const f = i / n, [a, b] = lugLine(q, L, Math.max(-q.d.df - 1, M.beatAt(q, f).level)), v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v), up = [-v[1] / l * 60, v[0] / l * 60], far = k => [a[0] + v[0] * k, a[1] + v[1] * k]; cuts.push(B.cs(T, turn([far(-1), far(2), B.add2(far(2), up), B.add2(far(-1), up)], -beatAngle(f)))) }
  return B.cs(T, B.circ([0, 0], 50, 200)).subtract(T.C.union(cuts)) }
/** the finger that stands before the tooth of the lug when the carriage is deep. Its reach decides which height is deep */
export const reachOf = (q, L) => { const y = TOOTH[0], at = u => { const [a, b] = lugLine(q, L, u), p = B.add2(D.onCarriage(q.d, u, y, BOT(q.d)), L.Bs, -1); return Math.hypot(...p) }; return at(q.d.at1 + .25) }
function finger(T, q, L) { const r = reachOf(q, L), p = B.add2(D.onCarriage(q.d, -q.d.df, TOOTH[0], BOT(q.d)), L.Bs, -1), a = Math.acos((p[0] - 1.2) / r); return [[5, -3], [r * Math.cos(a), Math.max(0, p[1] - 6)], [r * Math.cos(a), r * Math.sin(a)], [r * Math.cos(a + .14), r * Math.sin(a + .14)], [-7, 6]] }
/** a cam from the way of a round nose: at(k) the nose seen from the axle of the cam at angle k of n */
function noseCam(T, at, angle, r, n = 480) { return new T.C([Array.from({ length: n }, (_, k) => turn([at(k / n)], -angle(k / n))[0])]).offset(-r, 'Round', 2, 48) }
/** arm of the lock lever over the shaft of the search */
export const lockNose = (q, L) => [L.Bs[0] - 1, L.Bs[1] + 23]
export const lockAt = (q, L, f, N = lockNose(q, L)) => B.add2(B.spin2(N, L.K, M.beatAt(q, f).free * B.lockOff(L, q)), L.Bs, -1)
export function search(T, q, L, add) { const l = lugLanes(q), [l1, l2] = l.cams, key = [shaftLine(.1)], nave = B.circ([0, 0], 8.6, 48), on = c => o => [c(o), ...L.Bs], turnB = on(o => o.beat), flat = flatCam(T, q, L), lk = L.lock, last = L.right[0] - .3
  const tube = (a, b) => ex(T, [nave], a, b, key), w = L.crank, shaft = T.sum([ex(T, [shaftLine()], L.left[1] + .35, last), ex(T, [B.circ([0, 0], 5, 48).map(([y, z]) => [y, Math.max(z, -4.4)])], L.right[0] - .35, L.right[1] + .5), ex(T, [B.circ([0, 0], 5, 48).map(([y, z]) => [y, Math.max(z, -4.4)])], L.left[0] - .4, L.left[1] + .4), ex(T, [shaftLine(-1.2)], w[0] + 1.5, L.left[0] - .3), B.pinOf(T, [0, 0], 3.2, w[0] + .3, w[0] + 1.6, -1)])
  add('shaft of the search', shaft, turnB)
  add('ring beside the left cam', tube(L.left[1] + .4, l1[0] + .35), turnB); add('cam, carriage, left', T.sum([ex(T, flat, l1[0] + .4, l1[1] - .4, key), tube(l1[0] + .4, l.stop[0] + .5)]), turnB)
  add('finger that stops the left handle', T.sum([ex(T, [finger(T, q, L)], l.stop[0] + .6, l.stop[1] - .6, key), tube(l.stop[0] + .6, l2[0] + .3)]), turnB)
  add('cam, carriage, right', T.sum([ex(T, flat, l2[0] + .4, l2[1] - .4, key), tube(l2[0] + .4, lk[0] + .15)]), turnB)
  add('cam, lock of the search', T.sum([ex(T, noseCam(T, f => lockAt(q, L, f), beatAngle, NOSE), lk[0] + .2, lk[1] - .3, key), tube(lk[0] + .2, L.right[0] - .35)]), turnB)
  // left handle: a crank on the end of the shaft, the pawl on its pin, the handle on the end of the pin. The hook hangs on the other side of the shaft, so nothing may stand there but the pin
  const a = q.hook.a0 + TAU * M.BEAT.bdc * -q.hook.dir, pin = [q.pin * Math.cos(a), q.pin * Math.sin(a)], g = [-60 * Math.cos(a), -60 * Math.sin(a)], c = L.handle, x = L.pawl, onPin = h => move(turn(box2(-h, h, -h, h), a), pin)
  add('crank of the left handle', T.sum([ex(T, [belt([pin, 8], [[0, 0], 9.5])], ...w, [shaftLine(-1.1)]).subtract(ex(T, [B.circ([0, 0], 6.2, 40)], w[0] - 1, w[0] + 1.6)), ex(T, [B.circ(pin, 5, 48)], c[1] + .1, w[0] + .1), ex(T, [onPin(3.5)], c[0] + .1, c[1] + .2), B.pinOf(T, pin, 3, c[0] - 1.2, c[0] + .2, -1)]), turnB); add('cap, crank', B.cap(T, w[0] + .3, 3.2, 5.8, -1), turnB)
  add('left handle', T.sum([ex(T, [belt([pin, 9], [[0, 0], 12], [g, 9])], ...c, [onPin(3.56)]), ex(T, [B.circ(g, 7, 40)], c[0] - 34, c[0] + .1)]), turnB); add('cap, left handle', B.cap(T, c[0] - 1.2, 3, 7, -1).translate([0, ...pin]), turnB)
  // pointer beside the ring of words
  { const c = L.point, y = L.left, a = 150 * rad; add('pointer', T.sum([ex(T, [box2(-3, 3, -3, 3)], y[0] - .3, y[1] - .1), B.pinOf(T, [0, 0], 3, y[1] - .3, y[1] + 1.1), ex(T, [[B.ray(-7.4, a), B.ray(5, a + 1.3), B.ray(5.5, a), B.ray(5, a - 1.3)]], L.pawl[0], y[0] - .15)]).translate([0, ...c]), () => [0, 0, 0]); add('cap, pointer', B.cap(T, y[1] + 1.1, 3).translate([0, ...c]), () => [0, 0, 0]) }
  // ratchet with the words, and the pawl that is pulled
  const rr = q.ratR, n = q.n, face = q.hook.low + q.hook.idle, teeth = Array.from({ length: n }, (_, i) => { const t = face + TAU * i / n; return [B.ray(rr - q.ratDeep, t), B.ray(rr, t), B.ray(rr - q.ratDeep * .5, t + TAU / n * .5)] }).flat()
  add('ratchet with the ring of words', ex(T, [teeth], x[0] + .2, x[1] - .2, [endLine(q, .06)]).subtract(ex(T, Array.from({ length: 5 }, (_, i) => B.circ(B.ray(34, TAU * (i + .5) / 5), 14, 40)), x[0], x[1])), o => [o.ax, ...L.O])
  add('cap, ratchet', B.cap(T, x[0] - .9, 3, 9, -1), o => [o.ax, ...L.O])
  // pawl, drawn round its pin, hanging straight from the pin to its hook
  const k = q.hook.L; add('pawl', ex(T, T.C.union([B.cs(T, belt([[0, 0], 8], [[8.2, -k + 9], 2.6])), B.cs(T, [[5.4, -k], [5.4, -k + 10], [10.8, -k + 10], [10.8, -k - 3.6], [2.4, -k - 3.6], [.1, -k - 1.2], [.1, -k]]), B.cs(T, belt([[0, 0], 8], [[34, 6], 5])), B.cs(T, B.circ([37, 7], 9, 40))]), x[0] + .2, x[1] - .2, [B.circ([0, 0], 5.15, 40)]), o => [o.pawl, ...o.pin]) }
/** end of the stub axle outside the left sheet: flat above, so the ratchet turns with it */
export const endLine = (q, g = 0) => B.circ([0, 0], q.journal + g, 48).map(([y, z]) => [y, Math.min(z, 2.3 + g)])

// ---------------------------------------------------------------- levers on the rod K: lift of the carriage, bar that resets the feelers, catch of the right handle
export const LIFT = { y: 60, r: 4, nose: [31.2, -18], noseR: 8 }, BAIL = { r: 3.5, nose: [58, 4], noseR: 8 }, CATCH = { y: 95, r: 3, from: -8.7, disc: 52, bump: 58, arm: 57 }
const bisect = (f, lo, hi) => { const s = Math.sign(f(lo)); for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m } return (lo + hi) / 2 }
/** height of a point above the underside of the lug when the carriage stands at u */
const overLug = (q, u, p) => { const d = q.d, a = D.onCarriage(d, u, 60, d.footZ), b = D.onCarriage(d, u, 110, d.footZ), l = hyp(a, b); return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l }
/** the lift lever is drawn as it stands under the lug at level 3 */
export const liftTip = (q, L) => [LIFT.y, bisect(z => overLug(q, 3, [LIFT.y, z]) - HIGH + LIFT.r + .05, -80, 40)]
export const liftTurn = (q, L, u) => { const N = liftTip(q, L); return bisect(a => overLug(q, u, B.spin2(N, L.K, a)) - HIGH + LIFT.r + .05, -.75, .75) }
/** the bar, drawn where it has pushed the feelers back: carriage at uu, every feeler leaning a little too far */
const nubOf = (q, u, a) => D.nubAt(q.d, D.carriage(q.d, u), a, 1)
export const bailAt = q => B.add2(nubOf(q, q.d.uu, -q.d.th - q.d.reset * rad), [0, BAIL.r + .05])
export const bailUp = (q, L) => { const N = bailAt(q), z = nubOf(q, q.d.uf, q.d.stop)[1] + BAIL.r + 2.2; return bisect(a => B.spin2(N, L.K, a)[1] - z, 0, -1) }
/** the catch of the right handle, drawn at rest with its tooth on the rim of its disc. The lug pushes it out when the carriage falls the last bit */
const catchTip = (q, L) => [CATCH.y, bisect(z => overLug(q, CATCH.from, [CATCH.y, z]) + CATCH.r, -90, 40)]
export const catchTurn = (q, L, u) => u >= CATCH.from ? 0 : bisect(a => overLug(q, u, B.spin2(catchTip(q, L), L.K, a)) + CATCH.r, 0, .5)
/** where the tooth stands on its disc: there its pull goes through the rod */
const toothAt = L => { const l = hyp(L.K, L.G), a = Math.atan2(L.G[1] - L.K[1], L.G[0] - L.K[0]) + Math.asin((CATCH.disc + 3) / l), t = Math.sqrt(l * l - (CATCH.disc + 3) ** 2); return { at: B.add2(L.K, B.ray(t, a)), along: a } }
export function levers(T, q, L, add) { const K = L.K, d = q.d, bore = B.circ(K, HR, 48), l = lugLanes(q), about = f => o => ({ about: K, a: f(o) }), hub = (a, b, r = 10) => ex(T, [B.circ(K, r, 60)], a, b, [bore]), W = d.W, u = B.cs
  const tip = liftTip(q, L), nose = B.add2(K, LIFT.nose), lv = (x, p, r0, r) => ex(T, T.C.union([u(T, belt([K, 9], [B.add2(K, [-31, -3.6]), 5.2])), u(T, belt([B.add2(K, [-31, -3.6]), 5.2], [p, r]))]), ...x, [bore])
  const follow = (n, c, x, dir, f) => { add(`roller, ${n}`, B.roller(T, [x[0] - 1.05, x[1] + .9], 8, 3).translate([0, ...c]), about(f)); add(`cap, ${n}`, B.cap(T, dir > 0 ? x[1] + 1 : x[0] - 1, 3, 5.6, dir).translate([0, ...c]), about(f)) }
  const six = g => Array.from({ length: 6 }, (_, i) => B.add2(K, B.ray(10 + g / Math.cos(Math.PI / 6), TAU * i / 6))), [e1, e2] = l.lever, mid = e1[1] - .4
  add('left arm of the lift lever', T.sum([hub(-.7, e1[0] + .4, 11.6), lv([e1[0] + .4, mid], tip, 9, LIFT.r), ex(T, [B.circ(K, 11.6, 60)], e1[0] + .3, mid)]).subtract(ex(T, [six(.05)], -9, mid + 9)), about(o => o.liftT))
  add('ring on the rod of the levers', hub(L.liftArm[1] + .3, L.bailArm[0] - .2), about(o => o.liftT))
  add('lift lever', T.sum([ex(T, [six(0)], -.6, mid + .3, [bore]), hub(mid + .2, L.liftArm[1]), lv(L.liftArm, tip, 9, LIFT.r), ex(T, [belt([K, 9], [nose, 6])], ...L.liftArm, [bore]), B.pinOf(T, nose, 3, L.liftCam[0] - 1, L.liftArm[0] + .1, -1)]), about(o => o.liftT)); follow('lift lever', nose, L.liftCam, -1, o => o.liftT)
  const bar = x => ex(T, [belt([K, 9], [N, BAIL.r + 1])], ...x, [bore]), N = bailAt(q), n2 = B.add2(K, BAIL.nose), aR = [W - 9.8, W - .1], far = B.add2(N, B.add2(K, N, -1), .04); add('left arm of the reset bar', T.sum([hub(L.left[1] + .4, -1), bar([-9, -1])]).subtract(ex(T, new T.C([belt([N, BAIL.r], [B.add2(N, [3, 9]), 3])]).offset(.05), -6, 0)), about(o => o.bailT)); add('right arm of the reset bar', T.sum([hub(L.bailArm[0], W + .1), ex(T, [belt([K, 9], [n2, 6])], ...L.bailArm, [bore]), B.pinOf(T, n2, 3, L.bailArm[1] - .1, L.bailCam[1] + 1), bar([W - 8.4, W + .1])]).subtract(ex(T, new T.C([belt([N, BAIL.r], [B.add2(N, [3, 9]), 3])]).offset(.05), W - 9, W - 3)), about(o => o.bailT)); follow('reset bar', n2, L.bailCam, 1, o => o.bailT); add('bar that resets the feelers', T.sum([ex(T, [belt([N, BAIL.r], [B.add2(N, [3, 9]), 3])], -5.9, W - 3.1).subtract(T.sum([...l.cams, l.stop, ...l.lever].map(x => ex(T, [belt([B.add2(N, [-8, -5]), 9], [B.add2(N, [8, -7]), 9])], x[0] - 1, x[1] + 1))))]), about(o => o.bailT))
  const { at, along } = toothAt(L), ct = catchTip(q, L), x = L.gate, e = B.ray(1, along), nn = [-e[1], e[0]], P = (s, h) => B.add2(B.add2(at, e, s), nn, h); add('catch of the right handle', T.sum([hub(x[0] + .2, L.right[0] - .3), ex(T, T.C.union([u(T, belt([K, 9], [ct, CATCH.r])), u(T, belt([K, 9], [P(4, 9.5), 5])), u(T, [P(0, 12), P(0, -2.9), P(5, -2.9), P(8.6, 9)])]), x[0] + .2, x[1] - .2, [bore])]), about(o => o.catchT)) }
/** cams of the programme shaft for the second half, and what stands on it */
export function progCams(T, q, L, add, prog) { const n = 480, G = L.G, u = B.cs, key = B.progLine(T, .1), ang = f => -f * TAU, cam = (P0, turnAt, r) => noseCam(T, f => B.add2(B.spin2(P0, L.K, turnAt(f * 360)), G, -1), ang, r), low = -q.d.df - 1, solid = (cs, x) => ex(T, cs.subtract(key), ...x)
  const lift = cam(B.add2(L.K, LIFT.nose), g => liftTurn(q, L, Math.max(low, M.liftAt(q, g))), LIFT.noseR), bail = cam(B.add2(L.K, BAIL.nose), g => bailTurn(q, L, g), BAIL.noseR), nave = u(T, B.circ([0, 0], 14, 60))
  add('cam, lift', T.sum([solid(lift, L.liftCam), solid(nave, [L.liftCam[0], L.barrel[0] - .05])]), prog); add('barrel of the slide', T.sum([barrel(T, q, L), solid(nave, [L.barrel[1] - .1, L.bailCam[0] - .05])]), prog); add('cam, reset', T.sum([solid(bail, L.bailCam), solid(nave, [L.bailCam[0], L.lock[0] - .3])]), prog) }
/** before it pushes the bar waits just over the nubs, as low as they allow while the blade still holds them: the axle turns soon after, and by then the bar has to be off again */
const bailWait = (q, L) => { const N = bailAt(q), z = nubOf(q, q.d.uu, q.d.th)[1] + BAIL.r + 1.8; return bisect(a => B.spin2(N, L.K, a)[1] - z, 0, -1) }
export const bailTurn = (q, L, g) => { const P = M.PLAN2, up = bailUp(q, L), w = bailWait(q, L), e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }, [a, b, c, d] = P.bail, [r0, r1] = P.bailReady; return g < b ? w * (1 - e((g - a) / (b - a))) : g < d ? up * e((g - c) / (d - c)) : up + (w - up) * e((g - r0) / (r1 - r0)) }
const gateR = i => i < 7 ? CATCH.bump : i < 20 ? CATCH.bump - (CATCH.bump - CATCH.disc) * (i - 7) / 13 : CATCH.disc
/** disc of the catch, part of the cam of the lock: a step that the tooth holds, and a slope behind it */
export function gateDisc(T, q, L) { const { at } = toothAt(L), a = Math.atan2(at[1] - L.G[1], at[0] - L.G[0]), p = []; for (let i = 0; i < 360; i++) { const k = i * rad; p.push(B.ray(gateR(i), a + .012 + k)) } p.push(B.ray(CATCH.disc, a + .010)); return ex(T, [p], L.gate[0], L.gate[1], []).subtract(ex(T, B.progLine(T, .1), L.gate[0] - 1, L.gate[1] + 1)) }

// ---------------------------------------------------------------- look-up drum
const FLANGE = 62
const staves = q => [6, 5, 4, 3, 2].find(k => q.n % k === 0 && (k - 1) * 180 / q.n <= 24.5)
export function lookShape(q) { const k = staves(q), sides = q.n / k, half = Math.PI / sides, R = q.R1, tall = q.d.peg1, body = R - tall, flat = (body - 1) * Math.cos(half) - 4.6; return { n: q.n, k, R, tall, body, sides, half, flat, neck: 5 } }
/** angle by which the hub is turned so that row 0 stands over the feelers */
export const lookTurn = q => { const a = q.side * rad; return Math.atan2(-Math.cos(a), Math.sin(a)) - Math.PI / 2 }
export function lookRows(m, q) { const t = m.tables, V = m.vocab.length; return Array.from({ length: q.n }, (_, r) => { const w = r < q.R ? m.drumRows[r] : V; return [t.found[w], t.before[w], t.newest[w]] }) }
export function look(T, q, L, m, add) { const d = q.d, s = lookShape(q), W = d.W, a0 = lookTurn(q), at = o => [o.ax, ...L.D], x = L.lookGear, F = L.flange, bore = B.circ([0, 0], S.thin + .15, 60), hole = s.flat - 5, slid = { x: o => -o.shift * d.sub }, rows = lookRows(m, q)
  const gear = turn(gearLine(q.teethD, q.mD), lookPhase(q, L)), hubS = T.sum([ex(T, [gear], ...x, [bore]), D.hubCore(T, d, s, x[1] - .1, F[1], []).rotate([a0 / rad, 0, 0]).intersect(T.sum([ex(T, [B.circ([0, 0], 90, 60)], x[1] - .2, W), ex(T, [B.circ([0, 0], 14, 60)], W - .1, F[1])])), ex(T, [B.circ([0, 0], s.flat + s.neck - 1, 90)], -6.2, -.15), ex(T, [B.circ([0, 0], 12, 60)], F[1] - .1, F[1] + 1.1).subtract(ex(T, [B.circ([0, 0], 13, 60)], F[1] + .25, F[1] + .7, [B.circ([0, 0], 11.75, 60)]))]).subtract(ex(T, [bore], x[0] - 1, F[1] + 9)).subtract(T.sum([T.M.cylinder(W - 48, hole, hole, 90).rotate([0, 90, 0]).translate([-2, 0, 0]), T.M.cylinder(hole - 9.95, hole, 9.95, 90).rotate([0, 90, 0]).translate([W - 50.1, 0, 0])])) // hollow, and closed again by a slope that prints without support; it turns on its two ends
  add('hub of the look-up drum', hubS, at, slid)
  for (let j = 0; j < s.sides; j++) { const c = a0 - (j * s.k + (s.k - 1) / 2) * q.sub, base = D.segment(T, d, s, () => [], 0).rotate([c / rad, 0, 0]), pegs = []; for (let i = 0; i < s.k; i++) { const row = j * s.k + i; rows[row].forEach((set, k) => set.forEach((on, h) => { if (on) { const X = D.X(d, h) + (k - 1) * d.sub; pegs.push(ex(T, [M.lookPeg(q, -row)], X - d.pegX / 2, X + d.pegX / 2)) } })) } add(`stave ${j + 1} of the look-up drum`, T.sum([base, ...pegs]), at, { ...slid, stave: c }) }
  add('flange of the look-up drum', T.sum([ex(T, [B.circ([0, 0], s.flat + s.neck, 90)], W + .15, F[0] + .1, [B.circ([0, 0], 14.15, 60)]), ex(T, [B.circ([0, 0], FLANGE, 160)], ...F, [B.circ([0, 0], 14.15, 60), ...Array.from({ length: 6 }, (_, i) => B.circ(B.ray(33, TAU * i / 6), 12, 40))])]).subtract(ex(T, Array.from({ length: 6 }, (_, i) => B.circ(B.ray(33, TAU * i / 6), 12, 40)), W, F[1] + 1)), at, slid); add('cap, look-up drum', B.cap(T, F[1] + 1.1, 12, 17), at, slid)
  const i = L.idler; add('gear between', ex(T, [gearLine(q.idler, q.mD)], ...i, [B.circ([0, 0], 5.15, 60)]).subtract(ex(T, Array.from({ length: 6 }, (_, k) => B.circ(B.ray(19, TAU * k / 6), 6.5, 30)), i[0] - 1, i[1] + 1)), o => [o.idle, ...L.I]); add('cap, gear between', B.cap(T, i[1] + 1.1, 5, 11).translate([0, ...L.I])) }
/** the slide: a level lever on a post. Its fork holds the flange of the look-up drum, its peg runs in the groove of the barrel */
const SL = { z: [60, 67], peg: 4, tip: 1.6, deep: 5.5, R: 44 }
const armsOf = (q, L) => { const x0 = L.slot[1], y0 = L.R1[0], f = [L.flange[0] / 2 + L.flange[1] / 2, L.D[0] + FLANGE - 1.5], b = [L.slot[0], L.G[0]]; return { x0, y0, f, b, l: y0 - f[1] } }
export const slideTurn = (q, L, shift) => { const A = armsOf(q, L); return Math.asin(-shift * q.d.sub / A.l) } // turn round the post, seen from above
/** solid turned about the upright axis of the post */
export const slew = (s, L, a) => s.translate([-L.slot[1], -L.R1[0], 0]).rotate([0, 0, a / rad]).translate([L.slot[1], L.R1[0], 0])
const peg = (T, q, L, g = 0) => { const c = SL.deep, top = L.G[1] + SL.R + 1.2; return T.M.cylinder(c + 1.2, SL.tip + g, SL.tip + (c + 1.2) * .9 + g, 40).translate([L.slot[0], L.G[0], top - c - 1.2 - g * .5]) }
function barrel(T, q, L) { const n = 144, at = k => { const g = k / n * 360, s = M.shiftAt(g); return slew(peg(T, q, L, .06), L, slideTurn(q, L, s)).translate([0, -L.G[0], -L.G[1]]).rotate([g, 0, 0]) }, cuts = []; let a = at(0); for (let k = 1; k <= n; k++) { const b = at(k); cuts.push(T.M.hull([a, b])); a = b }
  return ex(T, [B.circ([0, 0], SL.R, 200)], ...L.barrel).subtract(T.sum(cuts)).subtract(ex(T, B.progLine(T, .1), L.barrel[0] - 1, L.barrel[1] + 1)).subtract(ex(T, Array.from({ length: 6 }, (_, i) => B.circ(B.ray(24, TAU * (i + .5) / 6), 8, 30)), L.barrel[0] - 1, L.barrel[1] + 1)) }
export function slide(T, q, L, add) { const A = armsOf(q, L), [z0, z1] = SL.z, flat = (p, a = z0, b = z1) => new T.C(p).extrude(b - a).translate([0, 0, a]), disc = (x, y, r) => Array.from({ length: 40 }, (_, i) => [x + r * Math.cos(TAU * i / 40), y + r * Math.sin(TAU * i / 40)]), bar = (a, ra, b, rb) => T.C.union([new T.C([belt([a, ra], [b, rb])])])
  const [fx, fy] = A.f, hf = (L.flange[1] - L.flange[0]) / 2 + .1, body = T.C.union([bar([A.x0, A.y0], 9, [fx, fy + 22], 5.2), bar([fx, fy + 22], 5.2, [fx, fy + 9], 5.2), bar([A.x0, A.y0], 9, A.b, 6.6)]).add(new T.C([[[fx - hf - 3, fy + 9], [fx + hf + 3, fy + 9], [fx + hf + 3, fy - 1], [fx - hf - 3, fy - 1]]])).subtract(new T.C([[[fx - hf - .9, fy + 6], [fx + hf + .9, fy + 6], [fx + hf + .9, fy + 2], [fx + hf, fy + 1], [fx + hf, fy - 2], [fx - hf, fy - 2], [fx - hf, fy + 1], [fx - hf - .9, fy + 2]]])).subtract(new T.C([disc(A.x0, A.y0, 4.08)]))
  const top = L.G[1] + SL.R + 1.2; add('lever of the slide', T.sum([body.extrude(z1 - z0).translate([0, 0, z0]), T.M.cylinder(z0 - top + .2, 1.6 + (SL.deep + 1.2) * .9, 1.6 + (SL.deep + 1.2) * .9, 40).translate([L.slot[0], L.G[0], top - .1]), peg(T, q, L)]), () => [0, 0, 0], { place: (s, o) => slew(s, L, o.slideT) })
  const R1 = L.R1, x = [L.slot[1] - 7, L.right[0] - .3]; add('post of the slide', T.sum([ex(T, [box2(R1[0] - 9, R1[0] + 9, R1[1] - 8.5, R1[1] + 13.6)], ...x), ex(T, [box2(L.key[0][0] + .15, L.key[1][0] - .15, L.key[0][1] + .15, L.key[2][1] - .4)], x[1] - .1, L.right[1] - .3), T.M.cylinder(z1 + 1.1 - R1[1] - 12, 4, 4, 40).translate([A.x0, A.y0, R1[1] + 12]).subtract(T.M.cylinder(.45, 6, 6, 40).subtract(T.M.cylinder(.45, 3.75, 3.75, 40)).translate([A.x0, A.y0, z1 + .25]))]).subtract(ex(T, [B.circ(R1, HR, 48)], x[0] - 1, L.right[0]))) 
  add('cap, post', B.cap(T, 0, 4, 8).rotate([0, -90, 0]).translate([A.x0, A.y0, z1 + 1.1])) }

// ---------------------------------------------------------------- right handle
/** the groove on the wheel stands before the dot in the end sheet while the axle may be spun by hand */
const MARK = 147 * rad, arc = (r, a, [g0, g1]) => Array.from({ length: 13 }, (_, i) => B.ray(r, a + (g0 + (g1 - g0) * i / 12) * rad))
export function rightHandle(T, q, L, add, prog) { const w = q.wheel, x = [L.end[1] + .8, L.end[1] + .8 + w.wide], key = B.progLine(T, .1), H = L.H, onH = o => [o.crank, ...H], big = gearLine(w.teeth, w.m), y = x[1] + 8, hx = [y, y + 9]
  add('wheel of the programme', T.sum([ex(T, new T.C([big]).subtract(T.C.union(Array.from({ length: 6 }, (_, i) => B.cs(T, B.circ(B.ray(43, TAU * i / 6), 17, 40))))).subtract(key), ...x)]).subtract(ex(T, [[...arc(64, MARK - .03, M.PLAN2.spin), ...arc(67, MARK - .03, M.PLAN2.spin).reverse()]], x[1] - 1, x[1] + 1)), prog)
  const z2 = 12; add('pinion', T.sum([ex(T, new T.C([gearLine(z2, w.m)]).subtract(key), ...x), ex(T, new T.C([B.circ([0, 0], 11.5, 48)]).subtract(key), x[1] - .1, y - .1)]), onH)
  const g = [120, 0]; add('right handle', T.sum([ex(T, new T.C([belt([[0, 0], 17], [g, 11])]).subtract(key), ...hx), ex(T, [B.circ(g, 9, 48)], hx[1] - .1, hx[1] + 70)]), onH); add('wedge, right handle', B.wedge(T, [0, 0], hx[1], 1), onH)
  const flat = R => B.circ([0, 0], R, 60).map(([y, z]) => [y, Math.max(z, -7)]); add('shaft of the right handle', T.sum([ex(T, B.progLine(T), L.right[0] - .5, hx[1] + 6), ex(T, [flat(9.7)], L.right[1] + .3, L.end[0] - .3)]).subtract(ex(T, [box2(-2, 2, -20, 20)], hx[1], hx[1] + B.SLOT.w)), onH) }

/** two gears in mesh: the angle of the second when the first stands at a. way: direction from the first to the second */
export const mesh = (way, a, z1, z2) => way + Math.PI - TAU / z2 * (.5 - (way - a) * z1 / TAU)
const wayTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
export const idleAt = (q, L, ax) => mesh(wayTo(L.O, L.I), ax, q.teethD, q.idler)
const lookPhase = (q, L) => mesh(wayTo(L.I, L.D), idleAt(q, L, 0), q.idler, q.teethD)
export const crankAt = (q, L, prog) => mesh(wayTo(L.G, L.H), prog, q.wheel.teeth, 12)
/** how the catch stands on its disc at g, in mm over the rim */
const ride = g => { if (g <= .2) return 0; let m = 0; for (let k = Math.max(0, g - 6.4); k <= g; k += .2) m = Math.max(m, gateR(k) - CATCH.disc); return m ? m + .15 : 0 }
/** the lean of every feeler (radians, over 0: its left nub was pressed, the unit is dead) and how high it stands over its carriage */
export function leans(q, o, p, old, rows, tables) { const d = q.d, P = M.PLAN2, g = o.g, u = o.level, c = D.carriage(d, u), full = d.th + d.reset * rad, on = P.lift.map(([a, b]) => [a, b]), bottom = d.nub + d.uc
  return Array.from({ length: q.H }, (_, h) => { const was = old ? old[h] : 1; let a = was ? -d.th : d.th
    if (g >= P.bail[1]) a = -full; else if (g > P.bail[0]) { const z = o.bailZ; const v = nubY(d, c, a) > z ? bisect(x => nubY(d, c, x) - z, -full - .05, .3) : a; a = Math.min(a, v) }
    P.lift.forEach((l, i) => { if (g < l[0] || !tables[i][h]) return; const w = D.carriage(d, g >= l[1] ? d.uf : u), z = x => D.nubAt(d, w, x, -1)[1] - bottom; if (z(a) > 0) a = Math.max(a, bisect(z, -full - .05, d.stop + .05)) })
    const t = a > 0 ? 1 : -1, need = D.leanAt(d, u), e = c.y / (d.zb - u - 2.5), in_ = d.zb - u - d.rTip; if (in_ > d.toothH) a = t * d.th + e; else if (in_ > 0) a = t * Math.max(need, Math.min(Math.abs(a - e), Math.max(need, D.wideAt(d, u)))) + e
    let up = 0; if (u < 0 && rows) { const w = rows[h][a > 0 ? 0 : 1]; up = Math.max(0, (w === 2 ? -d.dr : w === 1 ? -d.dr - q.step2 : -99) - u) } return { a, up: Math.min(up, d.lost) } }) }
const nubY = (d, c, a) => D.nubAt(d, c, a, 1)[1]
/** pawl: hangs from the pin of the handle, its hook on the ratchet */
export function pawlAt(q, ax, pin) { const k = q.hook.L, n = q.n, face = q.hook.low + q.hook.idle + ax, w = TAU / n, rr = q.ratR, dd = q.ratDeep, teeth = a => { const x = (((a - face) / w) % 1 + 1) % 1; return x < .5 ? rr - dd / 2 * (x / .5) : rr - dd / 2 - dd / 2 * ((x - .5) / .5) }, pts = [[.1, -k - .02], [.1, -k - 1.2], [1.2, -k - 2.4], [2.4, -k - 3.6], [.1, -k - .6], [1, -k - .02], [2, -k - .02], [3.4, -k - .02], [4.6, -k - .02]]; let f = Math.atan2(-pin[0], pin[1]) * 0 - .35
  for (; f < .6; f += .002) if (pts.every(p => { const [y, z] = B.add2(turn([p], f)[0], pin); return Math.hypot(y, z) > teeth(Math.atan2(z, y)) + .06 })) break; return f }
export function drive(q, L, o, p, last, rows, tables) { o.beat = beatAngle(o.f); const h = M.hookAt(q, o.f); o.pin = B.add2(L.O, h.pin); o.pawl = pawlAt(q, o.ax, h.pin); const c = D.carriage(q.d, o.level); o.carT = c.turn
  o.liftT = liftTurn(q, L, o.cam[0]); o.bailT = bailTurn(q, L, o.g); o.bailZ = B.spin2(bailAt(q), L.K, o.bailT)[1] - BAIL.r; o.slideT = slideTurn(q, L, o.shift); o.idle = idleAt(q, L, o.ax); o.crank = crankAt(q, L, o.prog)
  o.catchT = Math.max(catchTurn(q, L, o.level), ride(o.g) / Math.sqrt(hyp(L.K, L.G) ** 2 - (CATCH.disc + 3) ** 2)); const row = ((Math.round(o.axle) % q.n) + q.n) % q.n; o.lean = leans(q, o, p, last, rows[row], tables).map(l => [l.a, c.y, c.z + l.up]); return o }
/** everything of this file */
export function second(T, q, L, m, add, prog) { const F = frame(T, q, L); for (const n in F) add(n, F[n]); const H1 = o => ({ about: L.H1, a: o.carT }), rod = (n, c, body, end, more, short) => { const s = T.sum([B.tie(T, c, L.left, L.right, end, body), ...more || []]); add(n, short ? s.intersect(T.box(-99, L.right[1] - .3, -999, 999, -999, 999)) : s); add(`wedge 1, ${n}`, B.wedge(T, c, L.left[0], -1)); if (!short) add(`wedge 2, ${n}`, B.wedge(T, c, L.right[1], 1)) }
  rod('tie, hinge of the carriage', L.H1, S.rod, S.rodEnd, [ex(T, [B.circ(L.H1, 8.5, 48).map(([y, z]) => [y, Math.max(z, L.H1[1] - S.rodEnd * .85)])], L.left[1], -q.d.end - 1)]); rod('tie, axle of the look-up drum', L.D, S.thin, S.thin - 1); rod('tie, post of the slide', L.R1, S.rod, S.rodEnd); rod('tie, levers', L.K, S.rod, S.rodEnd, [], true); rod('tie at the hinge', L.A2, S.body, S.rodEnd); rod('tie below the drum, left', L.T1, S.body, S.rodEnd)
  add('carriage', carriage(T, q, L), H1); add('knife edge', edge(T, q, L), H1); add('blade', blade(T, q, L)); for (let h = 0; h < q.H; h++) add(`feeler ${h + 1}`, D.feeler(T, q.d, h), o => o.lean[h])
  search(T, q, L, add); levers(T, q, L, add); progCams(T, q, L, add, prog); look(T, q, L, m, add); slide(T, q, L, add); rightHandle(T, q, L, add, prog) }
