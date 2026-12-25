// The parts bin: small working samples of other ways to do each calculation. Every cell returns printable parts and says how they move.
// A part is { id, solid, qty, at(t) -> 4x4 matrix or list of them, t = 0..1 through one cycle, lay, shape(t) for springs and cords }
import { textPolys, textWidth } from './font.js'

export const mv = (x = 0, y = 0, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
export const rot = (ax, a, x = 0, y = 0, z = 0) => { const c = Math.cos(a), s = Math.sin(a); return ax === 'z' ? [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, x, y, z, 1] : ax === 'y' ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1] : [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1] }
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)
/** 0 -> 1 between a and b, back to 0 between c and d */
export const pulse = (t, a, b, c = .86, d = .97) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)))

// ------------------------------------------------------------------ gear cut the way a hob does it: roll a rack along a blank
const rackTeeth = (m, n, x0, y0, up, gap = .12) => { const p = Math.PI * m, a = Math.tan(20 * Math.PI / 180), w = p / 4 - gap / 2; return Array.from({ length: n }, (_, i) => { const c = x0 + i * p, s = up ? 1 : -1; return [[c - w - 1.4 * m * a, y0 - s * 1.4 * m], [c + w + 1.4 * m * a, y0 - s * 1.4 * m], [c + w - m * a, y0 + s * m], [c - w + m * a, y0 + s * m]] }) }
const pinion = (T, m, z) => { const r = m * z / 2, p = Math.PI * m, a = Math.tan(20 * Math.PI / 180), w = p / 4 + .06, cut = []
  for (let k = 0; k < z; k++) for (let i = -8; i <= 8; i++) { const phi = i / 8 * .75, x = r * phi, q = [[x - w - 1.5 * m * a, -r - m * 1.5], [x + w + 1.5 * m * a, -r - m * 1.5], [x + w - 1.15 * m * a, -r + 1.15 * m], [x - w + 1.15 * m * a, -r + 1.15 * m]], g = -phi + k * 2 * Math.PI / z, c = Math.cos(g), s = Math.sin(g); cut.push(q.map(([u, v]) => [u * c - v * s, u * s + v * c])) }
  return { poly: [T.circle(0, 0, r + m, 60)], cut } }

const label = (T, s, px, x, y, z, h = .6, m) => T.flat(textPolys(s, px, x - textWidth(s, px) / 2, y, m), h, z)
const pin = (T, x, y, z, r, h) => T.M.cylinder(h, r, r, 28).translate([x, y, z])

// ------------------------------------------------------------------ weights
export function stepCell(T) { // a sliding tablet with steps; a feeler sinks onto the step under it. Height of a step = weight
  const { box, sum } = T, steps = [6, 2, 8, 0, 4], w = 12
  const tab = sum(steps.map((h, i) => box(i * w, (i + 1) * w + .01, 0, 14, 0, 4 + h))).subtract(sum(steps.map((h, i) => label(T, String(h / 2), .8, (i + .5) * w, 1, 3.6 + h, 1))))
  const frame = sum([box(-8, 58, -4, -.3, 0, 12), box(-8, 58, 14.3, 18, 0, 12), box(-8, 58, -4, 18, -3, -.3), box(-8, 58, -4, -.3, -.4, .1), box(-8, 58, 14.3, 18, -.4, .1), box(18, 32, -4, 2, 12, 34), box(18, 32, 12, 18, 12, 34), box(18, 32, 1.9, 12.1, 18, 34)]).subtract(box(21.7, 28.3, 3.7, 10.3, 10, 40))
  const feel = box(22, 28, 4, 10, 0, 40).add(box(20, 30, 2, 12, 34, 38)).add(box(24.2, 25.8, 3, 4.1, 0, 0.8))
  const seq = [2, 0, 4, 1], shift = i => 25 - (i + .5) * w, n = seq.length, at = t => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, from = seq[k], to = seq[(k + 1) % n], down = u < .35 ? 1 : u > .8 ? ease((u - .8) / .2) : u < .5 ? 1 - ease((u - .35) / .15) : 0, m = ease((u - .5) / .3); return { x: shift(from) + (shift(to) - shift(from)) * m, z: (u < .6 ? steps[from] : steps[to]) + 4 + (1 - down) * (12.2 - (u < .6 ? steps[from] : steps[to])) } }
  return [{ id: 'frame', solid: frame, at: () => mv(), lay: 'x', tint: 0 }, { id: 'stepped tablet', solid: tab, at: t => mv(at(t).x, 0, 0), tint: 2 }, { id: 'feeler', solid: feel, at: t => mv(0, 0, at(t).z), lay: 'y0', tint: 1 }]
}

// ------------------------------------------------------------------ a whole balance neuron: weights are pucks at distances, the sum is a torque, the decision is the tilt
export function beamCell(T) {
  const { box, sum, M, sheet, rect, circle } = T, arm = [14, 26, 38, 50], load = [1, 0, 1, 1], bias = [-32, -44]
  const beam = sheet([rect(-62, 62, -4, 4), circle(0, 0, 9), [[-3, 0], [3, 0], [.8, 34], [-.8, 34]]], [circle(0, 0, 1.9), ...arm.map(x => circle(x, 0, 1.6)), ...[20, 32, 44, 55].map(x => circle(-x, 0, 1.6))], 4)
  const stand = sum([box(-64, 64, -11, 18, -3, 0), ...[-6.5, 12].map(y => T.alongY([[-9, -.1], [9, -.1], [6, 41], [3.9, 41], [0, 34.3], [-3.9, 41], [-6, 41]], y - 2, y + 2)), ...[-59, 59].map(x => box(x - 3, x + 3, -1.5, 2.5, -.1, 25.8))])
  const puck = sheet([rect(-4.8, 4.8, -26, 3.4)], [circle(0, 0, 1.7)], 5), hook = M.cylinder(11.6, 1.45, 1.45, 20).add(M.cylinder(1.2, 2.6, 2.6, 20)), axle = M.cylinder(23, 1.8, 1.8, 24)
  const on = (t, i) => load[i] ? pulse(t, .08 + i * .14, .16 + i * .14) : 0
  const sumT = t => arm.reduce((a, x, i) => a + (on(t, i) > .98 ? x : 0), 0) + bias[0] + bias[1], tilt = t => { let s = 0; const N = 24; for (let k = 0; k < N; k++) s += Math.sign(sumT(Math.max(0, t - k * .003))); return s / N * .135 }
  const place = (x, a) => [x * Math.cos(a), 38 - x * Math.sin(a)], hang = (x, y, a) => { const [u, z] = place(x, a); return [1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, u, y, z - .2, 1] }
  return [{ id: 'stand', solid: stand, at: () => mv(), tint: 0 }, { id: 'beam', solid: beam, at: t => { const a = tilt(t), c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, s, 0, c, 0, 0, -1, 0, 0, 0, 2.5, 38, 1] }, tint: 1 }, { id: 'pivot rod', solid: axle, at: () => [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, -8.7, 38, 1], tint: 0 },
    { id: 'peg', solid: hook, qty: 6, at: t => [...arm, ...bias].map(x => { const [u, z] = place(x, tilt(t)); return [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, u, -2.75, z, 1] }), tint: 0 },
    { id: 'puck', solid: puck, qty: 5, at: t => [...arm.map((x, i) => load[i] && hang(x, 8 + 12 * (1 - on(t, i)), tilt(t))).filter(Boolean), ...bias.map(x => hang(x, 8, tilt(t)))], tint: 2 }]
}

// ------------------------------------------------------------------ whiffletree: each bar's middle moves by the average of its ends
export function treeCell(T) {
  const { box, sum, sheet, rect, circle } = T, y = [0, 20, 40, 60], on = [1, 0, 1, 1], st = 10, h = 3
  const board = sum([box(-32, 92, -9, 69, -3, 0), ...[[-9, -4], [4, 16], [24, 36], [44, 56], [64, 69]].map(([a, b]) => box(-32, -14, a, b, -.1, h + .3)), box(74, 92, -9, 25.8, -.1, 4 * h + 1), box(74, 92, 34.2, 69, -.1, 4 * h + 1)])
  const inp = sheet([rect(-46, 0, -3.7, 3.7), circle(0, 0, 4.6)], [], h).add(pin(T, 0, 0, h - .1, 2.4, h + .4)), slot = y => [T.rect(-2.65, 2.65, y - 1.5, y + 1.5), circle(0, y - 1.5, 2.65), circle(0, y + 1.5, 2.65)], bar = L => sheet([rect(-4, 4, 0, L), circle(0, 0, 6.4), circle(0, L, 6.4)], [...slot(0), ...slot(L)], h).add(pin(T, 0, L / 2, h - .1, 2.4, h + .4))
  const d = (t, i) => on[i] ? st * pulse(t, .06 + i * .16, .18 + i * .16) : 0
  const b1 = bar(20), b2 = bar(40), out = sheet([rect(0, 44, -3.7, 3.7), circle(0, 0, 5), [[44, -3.7], [50, 0], [44, 3.7]]], [circle(0, 0, 2.6)], h)
  const swing = (xa, xb, L) => Math.atan2(xa - xb, L)
  return [{ id: 'board', solid: board, at: () => mv(), tint: 0 }, { id: 'input slide', solid: inp, qty: 4, at: t => y.map((v, i) => mv(d(t, i), v, .15)), tint: 1 },
    { id: 'short tree bar', solid: b1, qty: 2, at: t => [0, 2].map(i => { const a = d(t, i), b = d(t, i + 1); const g = swing(a, b, 20), m = (a + b) / 2; return rot('z', g, m + Math.sin(g) * 10, y[i] + 10 - Math.cos(g) * 10, h + .3) }), tint: 2 },
    { id: 'long tree bar', solid: b2, at: t => { const a = (d(t, 0) + d(t, 1)) / 2, b = (d(t, 2) + d(t, 3)) / 2, g = swing(a, b, 40); return rot('z', g, (a + b) / 2 + Math.sin(g) * 20, 30 - Math.cos(g) * 20, 2 * h + .6) }, tint: 2 },
    { id: 'output slide', solid: out.translate([0, 0, 0]), at: t => mv(d(t, 0) / 4 + d(t, 1) / 4 + d(t, 2) / 4 + d(t, 3) / 4, 30, 3 * h + .9), tint: 1 }].map(p => p)
}

// ------------------------------------------------------------------ cord over pulleys: every slide takes up twice its own travel of cord
export function cordCell(T) {
  const { box, sum, circle, sheet, rect, M } = T, xs = [0, 34, 68], on = [1, 0, 1], st = 12, z = 5
  const wheel = (r => sheet([circle(0, 0, r, 40)], [circle(0, 0, 2.7)], 5).subtract(sum(Array.from({ length: 36 }, (_, k) => { const a = k * Math.PI / 18; return M.sphere(1.3, 10).translate([(r + .5) * Math.cos(a), (r + .5) * Math.sin(a), 2.5]) }))))(7)
  const fixed = [-17, 17, 51, 85], board = sum([box(-30, 112, -26, 62, -3, 0), ...fixed.map(x => pin(T, x, 0, -.1, 2.4, 9)), ...xs.flatMap(x => [box(x - 7.5, x - 4.1, 40, 62, -.1, 3.3), box(x + 4.1, x + 7.5, 40, 62, -.1, 3.3)]), box(99, 102, -26, 6, -.1, 3.3), box(109, 112, -26, 6, -.1, 3.3), pin(T, -26, -6, -.1, 2, 7)])
  const slide = sheet([rect(-3.8, 3.8, 0, 58), circle(0, 0, 4.4)], [], 3).add(pin(T, 0, 0, 2.9, 2.4, 6))
  const d = (t, i) => on[i] ? st * pulse(t, .08 + i * .2, .24 + i * .2) : 0, y0 = 18, Y = (t, i) => y0 + 7 + d(t, i)
  const path = t => { const o = [[-26, -6 + 0]]; const arc = (cx, cy, a0, a1) => { for (let k = 0; k <= 8; k++) { const a = a0 + (a1 - a0) * k / 8; o.push([cx + 7.4 * Math.cos(a), cy + 7.4 * Math.sin(a)]) } }
    fixed.forEach((x, i) => { arc(x, 0, i ? Math.PI : 1.5 * Math.PI - .4, i === 3 ? 2 * Math.PI + .0 : 2 * Math.PI); if (i < 3) arc(xs[i], Y(t, i), Math.PI, 0) }); return o }
  const total = t => 2 * xs.reduce((a, _, i) => a + d(t, i), 0)
  const flag = sheet([rect(-3, 3, 0, 14), [[-3, 14], [3, 14], [0, 18]]], [circle(0, 11, 1.4)], 3)
  return [{ id: 'board', solid: board, at: () => mv(), tint: 0 }, { id: 'pulley', solid: wheel, qty: 7, at: t => [...fixed.map(x => mv(x, 0, .4)), ...xs.map((x, i) => mv(x, Y(t, i), 3.4))].map((m, i) => i < 4 ? mv(m[12], m[13], 3.4 - 0) : m), tint: 1 }, { id: 'input slide', solid: slide, qty: 3, at: t => xs.map((x, i) => mv(x, Y(t, i), .2)), tint: 2 },
    { id: 'cord (not printed)', bought: 'about 0.5 m of fishing line', cord: t => { const p = path(t).map(([x, y]) => [x, y, 5.9]); const e = p[p.length - 1]; return [...p, [105.5, 0, 5.9], [105.5, -46 + total(t) + 11, 3.6]] }, tint: 3 }, { id: 'pointer', solid: flag, at: t => mv(105.5, -46 + total(t), .2), tint: 1 }]
}

// ------------------------------------------------------------------ pinions between racks: next rack = 2 x input - rack before
export function gearCell(T) {
  const { sum, box, sheet, rect, circle } = T, m = 1.5, z = 10, r = m * z / 2, p = Math.PI * m, on = [1, 1, 0], st = p, h = 5, g = pinion(T, m, z), N = 14, X0 = 2 + 7 * p, body = 2.4, gap = 2 * (body + 1.4 * m + r), Y = k => k * gap
  const gear = sheet(g.poly, [...g.cut, circle(0, 0, 2.7)], h)
  const rack = (lo, hi) => sheet([rect(-3, 2 + 13 * p + 5, -body, body), ...(hi ? rackTeeth(m, N, 2, body + 1.4 * m, true) : []), ...(lo ? rackTeeth(m, N, 2, -body - 1.4 * m, false) : [])], [], h)
  const d = (t, i) => (on[i] ? 1 : 0) * st * pulse(t, .08 + i * .22, .26 + i * .22) * (i % 2 ? -1 : 1), x = (t, k) => k === 0 ? 0 : 2 * d(t, k - 1) - x(t, k - 1)
  const slide = sheet([rect(-5, 5, -4, 4), rect(4, 72, -3.4, 3.4)], [], 3).add(pin(T, 0, 0, 2.9, 2.4, h + .8)), x0 = -26, x1 = 92, y0 = -8, y1 = Y(3) + 8
  const base = sum([box(x0, x1, y0, y1, -3, 0), ...[0, 1, 2, 3].map(k => box(x0, x1, Y(k) - 2.2, Y(k) + 2.2, -.1, 2.9)), box(x0, x1, y0, -body - .25, -.1, 8), box(x0, x1, Y(3) + body + .25, y1, -.1, 8)])
  return [{ id: 'board', solid: base, at: () => mv(), tint: 0 }, { id: 'first rack', solid: rack(false, true), at: () => mv(0, 0, 3.1), tint: 0 }, { id: 'middle rack', solid: rack(true, true), qty: 2, at: t => [1, 2].map(k => mv(x(t, k), Y(k), 3.1)), tint: 1 }, { id: 'last rack', solid: rack(true, false), at: t => mv(x(t, 3), Y(3), 3.1), tint: 1 },
    { id: 'pinion', solid: gear, qty: 3, at: t => [0, 1, 2].map(k => rot('z', (x(t, k) - d(t, k)) / r, X0 + d(t, k), Y(k) + gap / 2, 3.3)), tint: 2 }, { id: 'input slide', solid: slide, qty: 3, at: t => [0, 1, 2].map(k => mv(X0 + d(t, k), Y(k) + gap / 2, .1)), tint: 3 }]
}

// ------------------------------------------------------------------ snap latch: two bowed leaves have two resting places; past the middle they jump
export function snapCell(T) {
  const { sheet, rect } = T, L = 46, rise = 5, th = .8, h = 8, W = 2 * L + 8
  const make = s => sheet([rect(-9, .2, -8, 38), rect(W - .2, W + 9, -8, 38), rect(-9, W + 9, 34, 38), ...[8, 20].flatMap(y => leafHalf(y, s, L, rise, th)), rect(L - .3, L + 8.3, 5 + s, 23 + s)], [], h).subtract(label(T, '1', .9, L + 4, 11 + s, h - .5, 1))
  const pos = t => pulse(t, .1, .42, .62, .92), y = t => { const v = pos(t); return (v < .52 ? v * .55 * rise : rise * 2 - (1 - v) * .55 * rise) - rise }
  const finger = sheet([rect(-3, 3, -22, 0), rect(-7, 7, -24, -20)], [], 5), push = t => t < .5 ? 4.8 + Math.min(y(t), -.7 * rise) : 4.8 - .7 * rise - 6 * ease((t - .5) / .1) + 4.5 * ease((t - .93) / .07)
  return [{ id: 'latch', solid: make(-rise), shape: t => make(y(t)), at: () => mv(), tint: 2 }, { id: 'pushing bar', solid: finger, at: t => mv(L + 4, push(t), 1.5), tint: 1 }]
}
function leafHalf(y, s, L, rise, th) { // clamped at both walls, fixed to the shuttle in the middle; s = -rise .. rise
  const out = [], side = (x0, x1, y0, y1) => { const a = [], b = [], len = x1 - x0, slack = .25 * (1 - (s / rise) ** 2) * rise; for (let i = 0; i <= 20; i++) { const u = i / 20, k = u * u * (3 - 2 * u), w = y0 + (y1 - y0) * k + slack * Math.sin(2 * Math.PI * u) * (x0 < L ? 1 : -1); a.push([x0 + u * len, w - th / 2]); b.unshift([x0 + u * len, w + th / 2]) } out.push([...a, ...b]) }
  side(0, L, y, y + s); side(L + 8, 2 * L + 8, y + s, y); return out
}

// ------------------------------------------------------------------ magnet latch: the same two resting places, held by magnets instead of springs
export function magnetCell(T) {
  const { box, sum, sheet, rect, M } = T, L = 60, disc = M.cylinder(3, 3, 3, 28), go = 14
  const board = sum([box(-4, L + 4, -10, 10, -3, 0), box(-4, 7, -10, 10, -.1, 9), box(L - 7, L + 4, -10, 10, -.1, 9), box(-4, L + 4, -10, -5.4, -.1, 9), box(-4, L + 4, 5.4, 10, -.1, 9)]).subtract(sum([M.cylinder(3.4, 3.1, 3.1, 28).rotate([0, 90, 0]).translate([3.7, 0, 4.4]), M.cylinder(3.4, 3.1, 3.1, 28).rotate([0, -90, 0]).translate([L - 3.7, 0, 4.4]), box(26, 34, -11, -5, 1, 10)]))
  const slide = box(0, 31, -5.1, 5.1, 0, 9).add(box(12, 19, -22, -5, 1.5, 8)).subtract(sum([M.cylinder(3.4, 3.1, 3.1, 28).rotate([0, 90, 0]).translate([-.1, 0, 4.2]), M.cylinder(3.4, 3.1, 3.1, 28).rotate([0, -90, 0]).translate([31.1, 0, 4.2])]))
  const x = t => { const v = pulse(t, .1, .42, .62, .92); return 7.3 + (v < .52 ? v * .5 : 1 - (1 - v) * .5) * go }
  const board2 = board.subtract(box(17, 43, -11, -5, 1, 10)), face = (q, s) => [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, q, 0, 4.4, 1].map((v, i) => i === 2 || i === 8 ? v * s : v)
  return [{ id: 'board', solid: board2, at: () => mv(), tint: 0 }, { id: 'slide', solid: slide, at: t => mv(x(t), 0, .2), tint: 2 }, { id: 'magnet, 6 x 3 mm', bought: '4 disc magnets, 6 x 3 mm', solid: disc, qty: 4, at: t => [face(3.85, 1), face(L - 3.85, -1), face(x(t) + .15, 1), face(x(t) + 30.85, -1)], tint: 3 }]
}

// ------------------------------------------------------------------ siphon neuron: water level is the sum; at the crest the siphon starts and empties the tank
export function siphonCell(T) {
  const { box, sum } = T, D = 16, H = 58, crest = 31, dose = 11, on = [1, 1, 1], u = [.06, .26, .46]
  const solid = box(-3, 42, -3, D, -14, H).subtract(sum([box(0, 22, 0, D + 1, 0, H + 1), box(21.9, 24.1, 0, D + 1, 0, 6), box(24, 30, 0, D + 1, 0, crest + 6), box(29.9, 33.1, 0, D + 1, crest, crest + 6), box(33, 39, 0, D + 1, -15, crest + 6)]))
  const lid = box(-3, 42, D + .1, D + 2.1, -14, H), cup = box(0, 20, 0, 12, 0, 16).subtract(box(1.4, 18.6, 1.4, 10.6, 1.4, 17)).add(box(20, 38, 4.5, 7.5, 9, 14))
  const level = t => { let z = 1.5; u.forEach((a, i) => { z += dose * ease((t - a - .05) / .08) * (i === 2 ? .92 : 1) }); return t < .62 ? z : Math.max(1.5, z - (z - 1.5) * ease((t - .62) / .22)) }
  const fluid = t => { const z = level(t), run = t > .61 && t < .85, o = [[0, 22, 0, z], [21.9, 24.1, 0, Math.min(6, z)], [24, 30, 0, run ? crest + 6 : Math.min(z, crest)]]; if (run) o.push([29.9, 33.1, crest, crest + 5], [33, 39, -14, crest + 6], [34, 38, -26, -14]); return o.map(([a, b, c, d]) => [a, b, .1, D - .1, c, d]) }
  return [{ id: 'tank with siphon', solid, at: () => mv(), tint: 0, lay: 'y0' }, { id: 'window (glued on)', solid: lid, at: () => mv(0, 0, 0), tint: 4, lay: 'y0' }, { id: 'water', fluid, tint: 5 },
    { id: 'measuring cup', solid: cup, qty: 3, at: t => u.map((a, i) => { const q = pulse(t, a, a + .05, a + .12, a + .19), go = Math.min(1, q / .6), low = Math.max(0, (q - .6) / .4), g = -low * 2, c = Math.cos(g), s = Math.sin(g); return [-c, 0, -s, 0, 0, -1, 0, 0, -s, 0, c, 0, -4 - (1 - go) * 26, 14, H + 9 + (1 - low) * (i * 21 + 2), 1] }), tint: 1 }]
}

// ------------------------------------------------------------------ rocker: tells which of two heights is greater
export function rockerCell(T) {
  const { box, sum, sheet, rect, circle, alongY, M } = T, hA = [3, 9], w = 40
  const base = sum([box(-32, 32, -8, 16, -3, 0), ...[-20, 20].map(x => box(x - 6, x + 6, -2, 10, -.1, 18)), ...[-4.5, 10.5].map(y => alongY([[-6, 0], [6, 0], [4, 44], [-4, 44]], y - 1.8, y + 1.8))]).subtract(sum([...[-20, 20].map(x => box(x - 3.3, x + 3.3, .7, 7.3, -1, 20)), T.cylY(0, -10, 40, 2.6, 30)]))
  const plunger = box(-3, 3, 1, 7, 0, 30).add(M.cylinder(4, 3, 1, 20).translate([0, 4, 29.9]))
  const rock = sheet([rect(-27, 27, -3.4, 3.4), circle(0, 0, 6.4), [[-3, 0], [3, 0], [0, 28]]], [circle(0, 0, 2.6)], 6), ax = M.cylinder(19, 2.35, 2.35, 24)
  const h = (t, i) => hA[t < .5 ? i : 1 - i] * pulse(t < .5 ? t * 2 : t * 2 - 1, .1, .45, .75, .98), a = t => Math.atan2(h(t, 0) - h(t, 1), 40)
  return [{ id: 'stand', solid: base, at: () => mv(), tint: 0 }, { id: 'plunger', solid: plunger, qty: 2, at: t => [mv(-20, 0, h(t, 0) - 3.6 + rest(a(t), -20) - h(t, 0) + 3.6), mv(20, 0, rest(a(t), 20))], tint: 1 }, { id: 'rocker', solid: rock, at: t => { const g = a(t); return [Math.cos(g), 0, -Math.sin(g), 0, Math.sin(g), 0, Math.cos(g), 0, 0, -1, 0, 0, 0, 7, 40, 1] }, tint: 2 }, { id: 'axle', solid: ax, at: () => [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, -6.4, 40, 1], tint: 0 }]
}
const rest = (a, x) => 40 - x * Math.sin(a) / Math.cos(a) - 3.4 / Math.cos(a) - 33.95 // plunger tip under the rocker

// ------------------------------------------------------------------ chance
export function galtonCell(T) {
  const { box, sum, M } = T, n = 6, p = 9, W = n * p + 9, H = 104
  const pegs = []; for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) pegs.push(M.cylinder(7, 1.7, 1.7, 16).translate([(k - r / 2) * p, H - 20 - r * 8, 0]))
  const back = sum([box(-W / 2 - 3, W / 2 + 3, -4, H, -2.4, .1), box(-W / 2 - 3, -W / 2, -4, H, 0, 7), box(W / 2, W / 2 + 3, -4, H, 0, 7), box(-W / 2 - 3, W / 2 + 3, -4, -1, 0, 7), ...Array.from({ length: n }, (_, k) => box((k - (n - 1) / 2) * p - .8, (k - (n - 1) / 2) * p + .8, -1, H - 20 - n * 8 + 1, 0, 7)), ...pegs, T.flat([[[-W / 2, H], [-4, H - 12], [-4, H - 14], [-W / 2, H - 14]], [[W / 2, H], [4, H - 12], [4, H - 14], [W / 2, H - 14]]], 7)])
  const paths = [[1, 0, 1, 1, 0, 1], [0, 0, 1, 0, 1, 0], [1, 1, 0, 1, 1, 0]], fill = {}
  const ends = paths.map(q => { const s = q.reduce((a, b) => a + b, 0), k = fill[s] = (fill[s] || 0) + 1; return [(s - n / 2) * p, 1.3 + (k - 1) * 4.5] })
  const ball = (t, i) => { const u = (t - .04 - i * .27) / .26; if (u < 0) return [0, H - 4 - 0 * i, u > -.3 ? 1 : 1]; if (u >= 1) return ends[i]; const q = paths[i], s = u * (n + 2); if (s < 1) return [0, H - 4 - s * 11.5]; const k = Math.min(n - 1, Math.floor(s - 1)), f = Math.min(1, s - 1 - k), x0 = q.slice(0, k).reduce((a, b) => a + (b ? .5 : -.5), 0) * p, y0 = H - 15.5 - k * 8; if (s >= n + 1) { const g = s - n - 1; return [ends[i][0], (H - 15.5 - n * 8) * (1 - g * g) + ends[i][1] * g * g] } const hop = Math.sin(f * Math.PI) * 1.4; return [x0 + (q[k] ? .5 : -.5) * p * f, y0 - 8 * f * f + hop] }
  return [{ id: 'peg board', solid: back, at: () => [1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1], tint: 0 }, { id: 'ball', ball: true, at: t => paths.map((_, i) => { const [x, y] = ball(t, i); return [t < .04 + i * .27 && i ? null : x, -3.4, y] }).filter(q => q[0] !== null), tint: 3 }]
}
export function spinnerCell(T, n = 12) {
  const { circle, sheet, M, sum, flat } = T, r = 24, pts = Array.from({ length: n }, (_, k) => { const a = (k + .5) / n * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a)] })
  const num = sum(Array.from({ length: n }, (_, k) => { const a = k / n * 2 * Math.PI + Math.PI / 2, s = String(k + 1), px = .8; return flat(textPolys(s, px, -textWidth(s, px) / 2, 15).map(q => q.map(([x, y]) => { const c = Math.cos(a - Math.PI / 2), d = Math.sin(a - Math.PI / 2); return [x * c - y * d, x * d + y * c] })), .7, 3.4) }))
  const disc = sheet([pts], [circle(0, 0, 2.6)], 4).subtract(num), stem = M.cylinder(3, .4, 2.35, 24).add(M.cylinder(22, 2.35, 2.35, 24).translate([0, 0, 3])).add(M.cylinder(3, 4.2, 4.2, 24).translate([0, 0, 5]))
  const lean = t => t > .75 ? ease((t - .75) / .15) * .28 : 0, spin = t => 40 * (1 - (1 - Math.min(1, t / .85)) ** 2)
  const m = (t, z) => { const a = spin(t), l = lean(t), c = Math.cos(l), s = Math.sin(l), cz = Math.cos(a), sz = Math.sin(a); return [cz * c, sz, -cz * s, 0, -sz * c, cz, sz * s, 0, s, 0, c, 0, s * z, 0, c * z, 1] }
  return [{ id: 'numbered disc', solid: disc, at: t => m(t, 8.05), tint: 2 }, { id: 'stem', solid: stem, at: t => m(t, 0), tint: 1, lay: 'stem' }]
}
export function spoonCell(T, k = 5) { // a scoop with room for exactly k balls
  const { box, sum, M, sheet, rect, circle } = T, p = 6.4, holes = Array.from({ length: k }, (_, i) => circle((i % 3) * p, Math.floor(i / 3) * p, 2.55)), w = 3 * p, d = Math.ceil(k / 3) * p
  const s = sheet([rect(-p / 2 - 1, w - p / 2 + 1, -p / 2 - 1, d - p / 2 + 1), rect(w / 2 - p / 2 - 4, w / 2 - p / 2 + 4, d - p / 2, d + 48)], [], 1.2).add(sheet([rect(-p / 2 - 1, w - p / 2 + 1, -p / 2 - 1, d - p / 2 + 1)], holes, 2.6, 1.1)).add(label(T, `${k} BALLS`, .55, 0, 0, 0).rotate([0, 0, 90]).translate([w / 2 - p / 2 + 2, d + 26, 1.1]))
  const tilt = t => pulse(t, .35, .55, .85, .97) * 2.5, at = t => { const a = -tilt(t); return rot('x', -a, 0, 0, 40) }
  return [{ id: 'scoop', solid: s, at, tint: 2 }, { id: 'ball', ball: true, at: t => Array.from({ length: k }, (_, i) => { const x = (i % 3) * p, y = Math.floor(i / 3) * p, a = tilt(t), g = Math.max(0, t - .47 - i * .012); const z0 = 3.4; if (g <= 0 || t > .9) return [x, y * Math.cos(a) - z0 * Math.sin(a), 40 + y * Math.sin(a) + z0 * Math.cos(a)]; return [x + (i - 2) * g * 26, y - 8 - g * 30, Math.max(2.2, 40 - 900 * g * g)] }), tint: 3 }, { id: 'tray', solid: box(-26, 40, -34, 22, -2, 0).add(box(-26, 40, -34, -32, -.1, 5)).add(box(-26, 40, 20, 22, -.1, 5)), at: () => mv(), tint: 0 }]
}

// ------------------------------------------------------------------ word drum: every word's teeth around one roller. Turn it until the word shows
export const DRUM = { flat: 5.6, tooth: 5.4 }
export const drumDims = n => ({ n, core: DRUM.flat / 2 / Math.tan(Math.PI / n), out: Math.hypot(DRUM.flat / 2 / Math.tan(Math.PI / n) + DRUM.tooth, 1.3), top: Math.round(n / 4) })
/** codes[k] = teeth of word k. Local z runs along the axis, the label ring is at z = 0..ring, word k is on the facet at angle k * 360 / n.
 *  side = +1: ring at the left end, bits run away from it; -1: ring at the right end. The label of the word that faces the bars is on top. */
export function drum(T, P, codes, words, side, ring) {
  const n = codes.length, { core, top } = drumDims(n), bits = codes[0].length, len = bits * P.pitch, { M, box, circle, C, sum, flat } = T, a = 2 * Math.PI / n, px = .56
  const poly = Array.from({ length: n }, (_, k) => { const g = (k + .5) * a, r = core / Math.cos(a / 2); return [r * Math.cos(g), r * Math.sin(g)] })
  let s = new C([poly]).subtract(new C([circle(0, 0, 3.15, 28)])).extrude(ring + len - .3)
  if (core > 16) s = s.subtract(new C([circle(0, 0, core - 3, 60)]).subtract(new C([circle(0, 0, 6, 28)])).extrude(ring + len).translate([0, 0, 2]).subtract(sum([0, 1, 2].map(k => box(0, core, -1, 1, 0, 400).rotate([0, 0, k * 120])))))
  const add = [], cut = []
  codes.forEach((c, k) => { const g = k * 360 / n
    c.forEach((b, i) => { if (b) { const z = ring + (side > 0 ? i + .5 : bits - i - .5) * P.pitch; add.push(M.hull([box(core - .3, core - .2, -1.9, 1.9, z - 3.4, z + 2), box(core + DRUM.tooth - .1, core + DRUM.tooth, -1.3, 1.3, z - 1.9, z + 2)]).rotate([0, 0, g])) } }) // teeth lean on their lower side: no supports
    const f = (k + side * top) * a, w = textWidth(words[k], px), N = [Math.cos(f), Math.sin(f)], q = core - .5, u0 = (ring - w) / 2, h = -3.5 * px // reading runs along the axis
    const V = [side * N[1], -side * N[0]], O = [N[0] * q + V[0] * h, N[1] * q + V[1] * h, side > 0 ? u0 : ring - u0]
    cut.push(flat(textPolys(words[k], px, 0, 0), 2).transform([0, 0, side, 0, V[0], V[1], 0, 0, N[0], N[1], 0, 0, ...O, 1])) })
  return s.add(sum(add)).subtract(sum(cut))
}
/** Stand for the two drums, hung on the side of layer 1 where the word keys would lie. Printed standing on its mounting face */
export function drumStand(T, P, D, pegs, ya, za, x) {
  const { box, sum, cylY, cylX, M } = T, y1 = P.y0 - .2, y0 = y1 - 3.2, c = u => M.hull([box(u, u + 3.4, y0, y0 + .1, -24, -10), T.cylX(u, ya, za, 6.5, 3.4), box(u, u + 3.4, ya, ya + 1, -20, -19)])
  return sum([box(x[0], x[1] + 3.4, y0, y1, -24, -11), ...x.map(c)]).subtract(sum([cylX(x[0] - 1, ya, za, 3.1, x[1] - x[0] + 9), ...pegs.map(([u, z]) => cylY(u, y0 - 1, z, P.pegHole / 2, 6)), ...pegs.map(([u, z]) => cylY(u, y0 - 60, z, 4.4, 60.2))]))
}
export const drumRod = (T, len) => T.cylX(0, 0, 0, 2.9, len).intersect(T.box(-1, len + 1, -9, 9, -2.3, 9))
/** One compartment per kind of word. The newest tablet of a kind replaces the one before, so the machine always finds the latest */
export function pigeonholes(T, w, d, names) {
  const { box, sum, flat } = T, h = 14, s = d + 9, a = []
  names.forEach((n, i) => a.push(box(0, w, i * s, i * s + d + 3, 0, h).subtract(box(1.5, w - 1.5, i * s + 1.5, i * s + d + 1.5, 1.6, h + 1)).subtract(box(w / 2 - 9, w / 2 + 9, i * s - 1, i * s + 2, 1.6, h + 1)), box(0, w, i * s + d + 2.9, i * s + s + .1, 0, 3).add(flat(textPolys(n, .62, 3, i * s + d + 3.7), .7, 2.95))))
  return sum(a)
}
