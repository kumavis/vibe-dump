// The full-size crank machine: two million poems, two cam wheels that mesh through two plain wheels, combs in pieces that a pull bar holds together.
// East wheel: hidden bars, code bars, gates, door. North wheel, turning the other way: memory and words. Every pin is pulled straight, there is no lever.
import { MILLION, CRANK, MOVES, cam, crankDims, crankBase, partA, partB, partC, partD, partG, partL, trackLine, noiseDisc, crankClip, crankKnob, tower, axle } from './crank.js'
export { MILLION }
const RAD = Math.PI / 180, REST = { A: [], B: [], C: [], D: [], G: [], L: [0], spine: { A: 0, B: 0, C: 0, D: 0, G: 0, L: 0 } }
/** how far the drive of each comb may be out: pin in groove 0.3, comb in pull bar 0.1, and what the pull bar can twist on its rail; see twistOf */
export const LOOSE = { ...CRANK.loose, B: .85, D: .85, L: .5 }
export const BIGL = { mod: 2, wheel: 82, mid: 48, long: 104, lugGap: .1, sheet: 3.2, key: 1.8 }

export function bigDims(m = MILLION, o = {}) {
  const D = crankDims(m, { ...o, loose: { ...LOOSE, ...o.loose } }), Q = { ...BIGL, ...o }, { p } = D; if (!D.core) throw new Error('this drive is for the wide machine'); D.Q = Q
  const xy = (r, off) => Math.sqrt(r * r - off * off); D.E = [D.xs + 15 + xy(60, 38), -30]; const yC = D.ys + 18; D.N = [92, yC + xy(72, 36)]
  // where each pin stands when its spine is at 0, seen from the axle of its wheel
  const rowPin = (r, y) => [-xy(r, y - D.E[1]), y - D.E[1]]
  D.pin = { D: rowPin(36, -24), G: rowPin(48, D.rowG(0)), B: rowPin(60, D.E[1] + 38), L: rowPin(72, D.rowL), C: [36, -xy(72, 36)], A: [-32, -xy(60, 32)] }
  D.wheelOf = k => k === 'A' || k === 'C' ? 'N' : 'E'; D.pinAt = k => D.pin[k].map((v, i) => v + D[D.wheelOf(k)][i])
  D.follow = (k, sp) => D.wheelOf(k) === 'N' ? [D.pin[k][0], D.pin[k][1] + sp] : [D.pin[k][0] + sp, D.pin[k][1]]
  // the two wheels between: M beside the hidden bars, F behind the words
  const R = Q.wheel, a = R + Q.mid; D.M = [D.E[0] + 10, D.E[1] + xy(a, 10)]; const d1 = R + Q.long, d2 = Q.mid + Q.long, vx = D.M[0] - D.N[0], vy = D.M[1] - D.N[1], d = Math.hypot(vx, vy), t = (d1 * d1 - d2 * d2 + d * d) / (2 * d), h = Math.sqrt(d1 * d1 - t * t); D.F = [D.N[0] + (t * vx - h * vy) / d, D.N[1] + (t * vy + h * vx) / d]
  // turn of every wheel at crank angle 0 so that the teeth mesh; then E turns by a, M by -a R/mid, F by a R/long, N by -a
  const mesh = (P1, z1, f1, P2, z2) => { const al = Math.atan2(P2[1] - P1[1], P2[0] - P1[0]) / RAD, u = (al - f1) * z1 / 360, frac = u - Math.floor(u); return al + 180 + (frac + .5) * 360 / z2 } // a tooth frac past the line meets a gap as far before it
  D.phase = { N: 0 }; D.phase.F = mesh(D.N, R, 0, D.F, Q.long); D.phase.M = mesh(D.F, Q.long, D.phase.F, D.M, Q.mid); D.phase.E = mesh(D.M, Q.mid, D.phase.M, D.E, R)
  D.turn = { E: a => a, M: a => -a * R / Q.mid, F: a => a * R / Q.long, N: a => -a }
  D.wordsIn = cut(m.V, 4); D.barsIn = cut(m.H, 4); D.regs = D.P.R - m.noise
  D.seam = [28.5 * p, 13.5 * p]; return D
}
const cut = (n, k) => Array.from({ length: k }, (_, i) => [Math.round(i * n / k), Math.round((i + 1) * n / k)])

// ---------------------------------------------------------------- joints: a T of a comb drops into its pull bar
const lugAt = (T, along, x, y, c = 0) => { const r = (a, b, u, v) => along === 'y' ? T.rect(x + a, x + b, y + u, y + v) : T.rect(x + u, x + v, y + a, y + b); return [r(-2.5 - c, 2.5 + c, c ? -.5 : -.2, 1.9), r(-5 - c, 5 + c, 1.6 - c, 4.6 + c)] }
const lugs = (T, D, along, at) => T.sheet(at.flatMap(q => lugAt(T, along, ...q)), [], D.L.h), slots = (T, D, along, at, sp) => at.flatMap(([x, y]) => lugAt(T, along, x + (along === 'x' ? sp : 0), y + (along === 'y' ? sp : 0), D.Q.lugGap))
const mid = ([a, b], p, f) => (a + (b - a) * f) * p
export const lugsOf = (D) => ({ A: [[1.5 * D.p, D.ys + 7], [8 * D.p, D.ys + 7]], N: [[(D.regs + 1.5) * D.p, D.ys + 7]], C: D.wordsIn.map(q => [.22, .78].map(f => [mid(q, D.p, f), D.ys + 5])), B: D.barsIn.map(q => [.2, .8].map(f => [D.xs + 7, mid(q, D.p, f)])), D: [[D.xs + 7, -35], [D.xs + 7, -9]] })

// ---------------------------------------------------------------- the pull bars. Each stands at its spine; feet reach up to the wheel so that the pin cannot tip it
const RAILS = D => ({ B: [D.xs + 24, D.xs + 134, 46, 'x'], D: [D.xs + 12, D.xs + 27, -15.5, 'x'], A: [D.ys + 14, D.ys + 70, 24, 'y'], C: [D.ys + 14, D.ys + 124, 156, 'y'] })
/** the far end of a pull bar, when the bar leans in its rail from one side to the other, mm */
export const twistOf = (D, k) => { const q = RAILS(D)[k]; if (!q) return 0; const far = { A: [0, D.P.R * D.p], C: [0, D.X], B: [0, D.Y], D: [-43, -1] }[k], at = D.pinAt(k)[k === 'A' || k === 'C' ? 0 : 1]; return 2 * D.L.fit / (q[1] - q[0]) * Math.max(...far.map(v => Math.abs(v - at))) }
// They are deep because 37 words pull with 36 N: a slim bar would bend by millimetres. tools/check-bend.py
function bar(T, D, k, z, along, shapes, slotsAt, feet, holes = [], blocks = []) { const sp = z.sp, { box } = T, mv = along === 'x' ? [sp, 0] : [0, sp], [r0, r1, r, dir] = RAILS(D)[k], f = D.L.fit, g = dir === 'x' ? T.rect(r0 - 6 + sp, r1 + 20 + sp, r - 1 - f, r + 1 + f) : T.rect(r - 1 - f, r + 1 + f, r0 - 6 + sp, r1 + 20 + sp), [px, py] = D.pinAt(k)
  return T.sheet(shapes, [...slots(T, D, along, slotsAt, sp), ...holes], D.L.h).subtract(T.flat([g], D.L.pocket + .5, -.5)).add(T.sum([...feet.map(([x0, x1, y0, y1]) => box(x0, x1, y0, y1, D.L.h - .1, D.zP - z.z - .35)), ...blocks])).add(tower(T, D, px, py, z.z, along)).translate([...mv, 0]) }
// shapes are drawn at spine 0; slots and grooves likewise, so sp only shifts the finished part
const drawn = (T, D, k, S, z, along, shapes, slotsAt, feet, blocks, holes) => bar(T, D, k, { z, sp: 0 }, along, shapes, slotsAt, feet, holes, blocks).translate(along === 'x' ? [S.spine[k], 0, 0] : [0, S.spine[k], 0])
export function pullB(T, D, m, S = REST) { const { rect } = T, x = D.xs + 7.3, [px, py] = D.pinAt('B'), l = lugsOf(D).B.flat()
  return drawn(T, D, 'B', S, D.zB, 'x', [rect(x, x + 12.5, .6, D.Y - .6), [[x + 10, .6], [x + 41, 16], [x + 41, 84], [x + 12, D.Y - .6], [x, D.Y - .6]], [[x + 40, 24], [D.xs + 140, 38], [D.xs + 140, 54], [x + 40, 74]]], l, [[x + 9, x + 15, 26, 34], [D.xs + 40, D.xs + 48, 41, 44], [D.xs + 90, D.xs + 98, 41, 44], [D.xs + 124, D.xs + 132, 41, 44]]) }
export function pullD(T, D, m, S = REST) { const x = D.xs + 7.3, [px] = D.pinAt('D'); return drawn(T, D, 'D', S, D.zB, 'x', [T.rect(x, x + 9, -43.2, -.7), T.rect(x, px + 3, -36, -11)], lugsOf(D).D, [[x + 6, x + 12, -36, -32]]) }
export function pullA(T, D, m, S = REST) { const y = D.ys + 7.3, l = lugsOf(D), [px, py] = D.pinAt('A'), up = D.zC - D.zA - .15, foot = (x, y0) => T.box(x - 2, x + 2, y0, y0 + 9, D.L.h - .1, up)
  return drawn(T, D, 'A', S, D.zA, 'y', [T.rect(.3, D.P.R * D.p + 1.7, y, y + 21), T.rect(16, px + 8, y + 10, py + 5), T.rect(16, 32, y + 10, D.ys + 74)], [...l.A, ...l.N], [[17, 21, D.ys + 65, D.ys + 73]], [foot(36, y - .1), foot(76, y - .1)]) }
export function pullC(T, D, m, S = REST) { const y = D.ys + 5.3, [px] = D.pinAt('C'), [ax, ay] = D.pinAt('A'); return drawn(T, D, 'C', S, D.zC, 'y', [[[-6, y], [D.X + 6, y], [D.X + 6, y + 10], [250, y + 14], [180, y + 50], [44, y + 50], [-6, y + 14]], T.rect(148, 164, y + 8, D.ys + 130)], lugsOf(D).C.flat(), [[px - 24, px - 15, y + 4, y + 10], [150, 153, D.ys + 38, D.ys + 46], [150, 153, D.ys + 76, D.ys + 84], [150, 153, D.ys + 116, D.ys + 124]], [], [[[ax - 7.5, ay - 11], [ax + 7.5, ay - 11], [ax + 7.5, ay + 11], [ax - 7.5, ay + 11]]]) } // the window lets the pin of comb A through

/** the pieces of the combs: the same shapes as in crank.js with a T at the end */
const combA = which => (T, D, m, S = REST) => partA(T, D, m, S, which).add(lugs(T, D, 'y', lugsOf(D)[which === 'noise' ? 'N' : 'A'].map(([x, y]) => [x, y + S.spine.A]))).add(which === 'noise' ? T.box(D.P.R * D.p - 5, D.P.R * D.p - 1, D.ys + S.spine.A, D.ys + S.spine.A + 7, D.L.h - .1, D.zC - D.zA - .15) : T.sum([34, 68].map(x => T.box(x - 2, x + 2, D.ys + S.spine.A, D.ys + S.spine.A + 7, D.L.h - .1, D.zC - D.zA - .15))))
const combC = i => (T, D, m, S = REST) => partC(T, D, m, S, D.wordsIn[i]).add(lugs(T, D, 'y', lugsOf(D).C[i].map(([x, y]) => [x, y + S.spine.C])))
const combB = i => (T, D, m, S = REST) => partB(T, D, m, S, D.barsIn[i]).add(lugs(T, D, 'x', lugsOf(D).B[i].map(([x, y]) => [x + S.spine.B, y])))
const combD = (T, D, m, S = REST) => partD(T, D, m, S).add(lugs(T, D, 'x', lugsOf(D).D.map(([x, y]) => [x + S.spine.D, y])))
const row = (part, k) => (T, D, m, S = REST) => { const [px, py] = D.pinAt(k), sp = k === 'L' ? S.L?.[0] || 0 : S.spine[k], h = D.L.bar / 2; return part(T, D, m, S).add(T.box(D.xs + sp, px + sp + 3, py - h, py + h, 0, D.L.h)).add(tower(T, D, px + sp, py, D.zB, 'x').intersect(T.box(px + sp - 3, px + sp + 3, py - 3.9, py + 3.9, 0, 99))) }

// ---------------------------------------------------------------- wheels
/** involute teeth, 20 degrees, a little thinner than half so that they never bind */
export function gear(T, D, z, thin = .12) { const M = D.Q.mod, r = z * M / 2, rb = r * Math.cos(20 * RAD), ra = r + .95 * M, rf = r - 1.2 * M, inv = a => Math.tan(a) - a, half = Math.PI / (2 * z) + inv(20 * RAD) - thin / r, side = []
  for (let i = 0; i <= 6; i++) { const q = Math.max(rb, rf) + (ra - Math.max(rb, rf)) * i / 6; side.push([q, half - inv(Math.acos(Math.min(1, rb / q)))]) }
  const out = []; for (let k = 0; k < z; k++) { const c = k * 2 * Math.PI / z, P = (q, a) => [q * Math.cos(c + a), q * Math.sin(c + a)]; out.push(P(rf, -half - .004), ...side.map(([q, a]) => P(q, -a)), ...side.slice().reverse().map(([q, a]) => P(q, a)), P(rf, half + .004)) }
  return new T.C([out]) }
const arrow = (T, r) => T.flat([[[r - 9, -3], [r, 0], [r - 9, 3]]], 1, 5.4) // points north at the start, engraved
export function camWheel(T, D, w, turned = 0) { const { M, C } = T, K = cam(D.L, MOVES), dir = w === 'E' ? 1 : -1, cuts = [], r = D.Q.wheel
  for (const k of K.tracks) if (D.wheelOf(k) === w) { const q = trackLine(D, K, k, dir), n = q.length, off = d => q.map((_, i) => { const [a, b] = q[(i + n - 1) % n], [x, y] = q[(i + 1) % n], l = Math.hypot(x - a, y - b); return [q[i][0] + d * (y - b) / l, q[i][1] - d * (x - a) / l] }), size = o => Math.abs(new C([o]).area()), [out, inn] = [off(2.2), off(-2.2)].sort((a, b) => size(b) - size(a)); cuts.push(new C([out]).subtract(new C([inn])).extrude(3.1).translate([0, 0, -.1])) }
  const hole = [M.cylinder(8, 6.25, 6.25, 48).translate([0, 0, -1])]; if (w === 'E') hole.push(M.cylinder(8, 3, 3, 32).translate([...knobAt(D), -1]))
  return gear(T, D, r).extrude(6).rotate([0, 0, D.phase[w]]).subtract(T.sum([...cuts, ...hole, arrow(T, 26).rotate([0, 0, 90])])).rotate([0, 0, turned]) }
const knobAt = D => [0, -(D.Q.wheel - 4.6)].map((v, i) => i ? v : 0)
export function plainWheel(T, D, w, turned = 0) { const { M } = T, r = w === 'F' ? D.Q.long : D.Q.mid, n = w === 'F' ? 6 : 5, c = (16 + r - 9) / 2, s = Math.min((r - 9 - 16) / 2 - 1, c * Math.sin(Math.PI / n) - 3.5); return gear(T, D, r).extrude(6).subtract(T.sum([M.cylinder(8, 6.25, 6.25, 48).translate([0, 0, -1]), ...Array.from({ length: n }, (_, i) => M.cylinder(8, s, s, 40).translate([c, 0, -1]).rotate([0, 0, i * 360 / n + 13]))])).rotate([0, 0, D.phase[w] + turned]) }

// ---------------------------------------------------------------- the board, in four tiles
export function bigBase(T, D, m) { const { L } = D, { box, sum, M } = T, f = L.floor, zb = D.zB - .15, zc = D.zC - .15, lo = f - D.Q.sheet, a = [], R = RAILS(D), [x0, , y0] = D.box
  a.push(crankBase(T, D, m))
  const [Ex, Ey] = D.E, [Nx, Ny] = D.N, [Mx, My] = D.M, [Fx, Fy] = D.F, yT = D.rowL - 4.4
  a.push(box(x0, D.xs + 20, D.yC - 3, D.ys + 20, lo, f), box(x0, D.xN + D.nr, y0, D.yC, lo, f), box(D.xs + 10, D.E[0] + 26, D.yC - 3, 90, lo, f), box(D.xs + 10, D.xs + 144, 32, 60, lo, f), box(x0, 170, D.ys + 10, D.ys + 88, lo, f), box(138, 174, D.ys + 80, D.ys + 134, lo, f), box(160, Fx + 18, D.ys + 10, Fy + 18, lo, f), box(D.xs + 10, Mx + 18, 50, My + 18, lo, f), box(Fx - 10, D.xs + 20, D.ys - 5, Fy + 18, lo, f)) // floor
  a.push(box(D.xs + 11, D.xs + 34, yT, D.Y - .5, f - .1, zb), box(D.xs + 30, D.xs + 54, 14, 88, f - .1, zb), box(D.xs + 30, D.xs + 140, 38, 54, f - .1, zb)) // table under everything the east wheel pulls
  for (const k of ['B', 'D']) { const [r0, r1, r] = R[k]; a.push(box(r0, r1, r - 1, r + 1, zb - .1, D.zB + 1.7)) }
  a.push(box(R.A[2] - 1, R.A[2] + 1, R.A[0], R.A[1], f - .1, D.zA + 1.7), box(R.C[2] - 1, R.C[2] + 1, R.C[0], R.C[1], f - .1, D.zC + 1.7), box(146, 166, D.ys + 12, D.ys + 130, f - .1, zc))
  for (const x of [106, 142, 187, 226, 262]) a.push(box(x - 2, x + 2, D.ys - 1, D.ys + 19.5, f - .1, zc)); a.push(box(-7, -2.4, D.ys, D.ys + 20, f - .1, zc), box(D.X + 2.4, D.X + 7, D.ys, D.ys + 20, f - .1, zc), box(104, 148, D.ys + 12, D.ys + 24, f - .1, zc)) // what the words' pull bar lies on
  for (const [x, y, r] of [[Ex, Ey, 12.5], [Nx, Ny, 12.5], [Mx, My, 14], [Fx, Fy, 14]]) a.push(M.cylinder(D.zP - .1 - lo, r, r, 64).translate([x, y, lo]), axle(T, { zP: D.zP, xc: x, yc: y }))
  return sum(a) }
/** butterfly keys that hold the tiles together, pressed in from below */
export const keysAt = D => { const [sx, sy] = D.seam; return [[sx, -60, 0], [sx, 0, 0], [sx, 60, 0], [sx, D.ys - 34, 0], [sx, D.ys + 26, 0], [20, sy, 90], [90, sy, 90], [160, sy, 90], [250, sy, 90], [D.xs + 40, sy, 90]] }
export const keyShape = (T, D, c = 0) => new T.C([[[-11 - c, -6 - c], [0, -3 - c], [11 + c, -6 - c], [11 + c, 6 + c], [0, 3 + c], [-11 - c, 6 + c]]]).extrude(D.Q.key - (c ? 0 : .2))
export function bigTiles(T, D, m, whole = bigBase(T, D, m)) { const lo = D.L.floor - D.Q.sheet, b = whole.subtract(T.sum(keysAt(D).map(([x, y, a]) => keyShape(T, D, .1).translate([0, 0, -.01]).rotate([0, 0, a]).translate([x, y, lo])))), [sx, sy] = D.seam, g = .05
  return [[-999, sx - g, -999, sy - g], [sx + g, 999, -999, sy - g], [-999, sx - g, sy + g, 999], [sx + g, 999, sy + g, 999]].map(q => b.intersect(T.box(...q, -20, 99))) }

/** [id, build(T, D, m, S), height key, name, colour group, comb] in the order in which they go in */
export const bigParts = D => [
  ['A', combA('registers'), 'zA', 'Comb A: memory', 'moving'], ['N', combA('noise'), 'zA', 'Comb A: chance bars', 'keys'], ['pull A', pullA, 'zA', 'Pull bar for comb A', 'pull'],
  ...D.barsIn.map((q, i) => ['B' + (i + 1), combB(i), 'zB', `Comb B, piece ${i + 1}: hidden units ${q[0] + 1} to ${q[1]}`, 'weights']), ['D', combD, 'zB', 'Code comb', 'keys'], ['G', row(partG, 'G'), 'zB', 'Gate comb', 'moving'], ['L', row(partL, 'L'), 'zB', 'Door bar', 'keys'], ['pull B', pullB, 'zB', 'Pull bar for comb B', 'pull'], ['pull D', pullD, 'zB', 'Pull bar for the code comb', 'pull'],
  ...D.wordsIn.map((q, i) => ['C' + (i + 1), combC(i), 'zC', `Comb C, piece ${i + 1}: words ${q[0] + 1} to ${q[1]}`, 'register']), ['pull C', pullC, 'zC', 'Pull bar for comb C', 'pull']]
export const WHEELS = [['E', 'East cam wheel'], ['M', 'Small wheel'], ['F', 'Large wheel'], ['N', 'North cam wheel']]
export const wheel = (T, D, w, a = 0) => w === 'E' || w === 'N' ? camWheel(T, D, w, D.turn[w](a)) : plainWheel(T, D, w, D.turn[w](a))
export { noiseDisc, crankClip, crankKnob, knobAt }
