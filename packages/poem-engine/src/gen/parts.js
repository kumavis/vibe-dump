// Part builders. Everything is a flat print without supports. `K` = the Manifold library.
// Layer frame: x runs down the lanes, rows (inputs) are spaced along x, lanes (outputs) along y, z = 0 is the top of the lane walls.
import { textPolys, textWidth } from './font.js'
import { joint } from './wheels.js'

export function toolkit(K) {
  const { Manifold: M } = K
  // outlines may be given in either direction; the library drops clockwise ones without a word
  const area = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0)
  const C = class { constructor(ps) { return new K.CrossSection(ps.map(p => area(p) < 0 ? [...p].reverse() : p)) } }
  C.union = a => K.CrossSection.union(a)
  const box = (x0, x1, y0, y1, z0, z1) => M.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])
  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * (i + .5) / n), y + r * Math.sin(2 * Math.PI * (i + .5) / n)])
  const sheet = (add, cut, h, z = 0) => { let s = C.union(add.map(p => new C([p]))); if (cut.length) s = s.subtract(C.union(cut.map(p => new C([p])))); return s.extrude(h).translate([0, 0, z]) }
  const flat = (polys, h, z = 0) => C.union(polys.map(p => new C([p]))).extrude(h).translate([0, 0, z])
  const cylX = (x, y, z, r, len) => M.cylinder(len, r, r, 20).rotate([0, 90, 0]).translate([x, y, z])
  const cylY = (x, y, z, r, len) => M.cylinder(len, r, r, 20).rotate([-90, 0, 0]).translate([x, y, z])
  // polygon in the xz plane pushed along y from y0 to y1
  const alongY = (poly, y0, y1) => new C([poly.map(([x, z]) => [x, -z])]).extrude(y1 - y0).rotate([-90, 0, 0]).translate([0, y0, 0])
  return { M, C, box, rect, circle, sheet, flat, cylX, cylY, alongY, sum: a => M.union(a) }
}

/** All the numbers of one layer with R rows and L lanes. */
export function layerDims(P, R, L) {
  const D = { R, L, X: R * P.pitch, W: L * P.pitch }
  D.xi0 = -P.half - .5; D.x0 = D.xi0 - P.rim; D.xi1 = D.X + P.half + .5; D.x1 = D.xi1 + P.rim
  D.y1in = D.W + 1.5; D.y1 = D.y1in + P.rim
  D.floor = x => -P.dep - Math.max(0, x) * P.tan
  D.exit = D.floor(D.x1); D.bottom = D.exit - 2
  D.wingA = P.y0 / 2 + .6; D.wingB = D.W + 2.1             // where pegs go into the solid margins beside the lanes
  return D
}

// P.stairs: show the lane floor the way a printer leaves it, in steps of one layer (used by the physics test)
const laneFloor = (P, D) => {
  const a = 1, b = D.x1 + 1; if (!P.stairs) return [[a, D.floor(a)], [b, D.floor(b)]]
  const o = []; let z = Math.ceil((D.floor(a) - D.bottom) / P.layer) * P.layer + D.bottom, x = a
  while (x < b) { const nx = Math.min(b, -(z - P.layer + P.dep) / P.tan); o.push([x, z], [Math.max(x + .01, nx), z]); x = Math.max(x + .01, nx) + .001; z -= P.layer }
  return o
}
// ------------------------------------------------------------------ lane block: carries everything, collects the balls of a lane at its lower end
export function block(T, P, D, holesY = [], slots = [], recess = 0) {
  const { box, sum, alongY, cylX, cylY, M } = T, { X, W } = D, top = P.zTop + 5
  const g = []
  for (let j = 0; j < D.L; j++) { const y = (j + .5) * P.pitch, h = P.laneW / 2; g.push(alongY([[1, 0], ...laneFloor(P, D), [D.x1 + 1, 0]], y - h, y + h)) }
  let b = box(D.x0, D.x1, P.y0, D.y1, D.bottom, 0).subtract(sum(g))
  const tun = [], n = Math.max(1, Math.round(W / (3 * P.pitch))), tw = W / n // open below, roof at 45 degrees, follows the slope of the lanes
  for (let k = 0; k < n; k++) { const y = (k + .5) * tw, w = tw / 2 - .8, th = 1.6, xe = D.x1 - 16
    const at = x => { const zt = D.floor(x) - th * 1.05, zb = Math.max(D.bottom - 1, zt - w); return [[x, y - w, D.bottom - 1], [x, y + w, D.bottom - 1], [x, y - w, zb], [x, y + w, zb], [x, y - .6, zt], [x, y + .6, zt]] }
    const start = 4, end = Math.min(xe, (-D.bottom - P.dep - th - w - 1) / P.tan)
    if (end > start + 20) tun.push(M.hull([...at(start), ...at(end)])) }
  if (tun.length) b = b.subtract(sum(tun))
  const a = []
  for (let i = 0; i <= D.R; i++) { const x = i * P.pitch, r = P.rib / 2 // guides between the selectors, raised beside the gate where the weight plate rests on them
    a.push(box(x - r, x + r, P.y0in - .1, D.y1in + .1, -.2, P.zRib), box(x - r, x + r, P.y0in - .1, -2.3, -.2, P.zPlate)) }
  a.push(box(D.x0, -P.rib / 2, P.y0, D.y1, -.2, P.zRib), box(X + P.rib / 2, D.x1, P.y0, D.y1, -.2, P.zRib)) // ends
  a.push(box(D.xi1, D.x1, P.y0, D.y1, -.2, P.zTop - .1))
  a.push(box(D.x0, D.x1, P.y0, P.y0in, -.2, top), box(D.x0, D.x1, D.y1in, D.y1in + 2, -.2, P.zPlate), box(D.x0, D.x1, D.y1in + 2, D.y1, -.2, top)) // side walls
  b = b.add(sum(a))
  const s = []
  for (let i = 0; i < D.R; i++) { const x = (i + .5) * P.pitch; s.push(box(x - 1.8, x + 1.8, P.y0 - 1, P.y0in + .1, 0, top + 1), box(x - 1.8, x + 1.8, D.y1in - .1, D.y1 + 1, 0, top + 1)) } // slots for tails and tongues, open at the top
  for (const x of combArms(P, D)) s.push(box(x - 2.4, x + 2.4, D.W - 1.2, D.y1 + 1, .6, top + 1))
  for (const y of [D.wingA, D.wingB]) for (const z of [D.bottom + 8, -10]) s.push(cylX(D.x1 - 8, y, z, P.pegHole / 2, 9)) // register
  for (const [x, z] of holesY) s.push(cylY(x, P.y0 - 1, z, P.pegHole / 2, 9))
  if (recess) s.push(box(-4, recess, P.y0 - 1, P.y0 + 1, -13, 15)) // room for the wheel tips of layer 1
  for (const [x, z] of slots) s.push(joint(T, x, P.y0, D.bottom - 1, z, .2))
  for (const y of [D.wingA, D.wingB]) s.push(box(D.x0 + 12, D.x1 - 20, y - 2.15, y + 2.15, D.bottom - 1, D.bottom + 5)) // side panels
  return b.subtract(sum(s))
}
const combArms = (P, D) => [-4.6, D.X + 4.6]

// ------------------------------------------------------------------ gate: holds every ball until all selectors are set
export function gate(T, P, D) {
  const { sheet, rect, circle } = T, cut = []
  for (let i = 0; i < D.R; i++) for (let j = 0; j < D.L; j++) cut.push(circle((i + .5) * P.pitch, (j + .5) * P.pitch, P.bore / 2))
  const m = D.W / 2, ear = [Math.floor(D.R * .2), Math.floor(D.R * .8)].map(i => { const c = (i + .5) * P.pitch, r = (P.pitch - P.rib - P.half) / 2; return rect(c + P.half / 2 - r, c + P.half / 2 + r, -4.2, 0) }) // two ears between the raised guides stop it exactly half a pitch apart
  cut.push(rect(-23, -18.5, m - 10, m + 10))
  return sheet([rect(0, D.X + P.half + .3, -2, D.W + 1), rect(-25, 1, m - 14, m + 14), ...ear], cut, P.gate)
}

// ------------------------------------------------------------------ weight plate: the trained numbers. A hole is a 1.
export function weightPlate(T, P, D, W, label) {
  const { sheet, rect, circle, flat } = T, hole = r => { const c = []; W.forEach((row, i) => row.forEach((w, j) => { if (w) c.push(circle((i + .5) * P.pitch, (j + .5) * P.pitch, r)) })); return c }
  // a funnel at the mouth of every pocket, in steps of a print layer or two: a ball caught between shoe and rim rides up or drops in instead of jamming
  const o = rect(-P.porch, D.X + P.half + .3, P.y0in + .2, D.W + 3.2), n = 4, ch = .3
  let a = sheet([o], hole(P.bore / 2), P.plate - n * ch)
  for (let k = 0; k < n; k++) a = a.add(sheet([o], hole(P.bore / 2 + (k + 1) * .22), ch, P.plate - (n - k) * ch))
  const t = textPolys(label, .9, 0, 0), w = textWidth(label, .9)
  return a.subtract(flat(t, 1).rotate([0, 0, 90]).translate([-P.porch + 12, D.W / 2 - w / 2, P.plate - .5]))
}

// ------------------------------------------------------------------ selector: one input. Slides half a pitch between open and closed
export function selector(T, P, D) {
  const { sheet, rect, circle } = T, r = P.bore / 2, w = P.stripW / 2, cut = []
  for (let j = 0; j < D.L; j++) { const y = (j + .5) * P.pitch; cut.push(circle(0, y, r), circle(0, y + P.over, r), rect(-r * .99, r * .99, y, y + P.over)) }
  const n = tongue(P, D)
  for (const s of [-1, 1]) cut.push([[s * 1.51, n - 1.1], [s * .95, n - .35], [s * .95, n + .35], [s * 1.51, n + 1.1]])
  return sheet([rect(-w, w, -1.2, D.W + 1.2), rect(-1.5, 1.5, P.tail - (D.ext || 0), 0), rect(-1.5, 1.5, D.W, n + 1.6)], cut, P.strip)
}
const tongue = (P, D) => D.y1 + P.travel + 1.6

// ------------------------------------------------------------------ sense comb: pushes every selector at once; where a ball or a key tooth stands in the way, its fingers slip
export function comb(T, P, D, rows) {
  const { sheet, rect } = T, n = tongue(P, D), y0 = D.y1 + P.travel, y1 = y0 + 13, add = [rect(D.x0 + 1, D.X + 7.5, y1, y1 + 11)], t = .9
  for (const i of rows) { const x = (i + .5) * P.pitch
    for (const s of [-1, 1]) { const a = 1.6, pr = [[a, y0], [a + t, y0], [a + t, y1 + 1], [a, y1 + 1], [a, n + 1], [a - .5, n + .3], [a - .5, n - .3], [a, n - 1]]; const q = pr.map(([u, v]) => [x + s * u, v]); add.push(q) } }
  for (const x of combArms(P, D)) add.push(rect(x - 2, x + 2, D.y1 - 1.8, y1 + 1))
  const m = D.X / 2; add.push(rect(m - 20, m + 20, y1 + 8, y1 + 20))
  const c = sheet(add, [rect(m - 14, m + 14, y1 + 12, y1 + 16)], P.strip)
  return c.subtract(T.sum(combArms(P, D).map(x => T.box(x - 3, x + 3, D.y1 - 3, y0 + 4, -.1, .6)))) // arms run in the shallow channels of the block
}

// ------------------------------------------------------------------ register: one counting column per lane. Built lying on its back: X = along the lanes, Y = height, Z = thickness
export function register(T, P, D, o) {
  const { M, C, box, sum, flat, rect, sheet } = T, { lo, sense, words } = o, hi = o.hi, cut = [], Zb = P.regBack, Zf = P.regT
  const sec = (a, wide) => { const w = P.bore / 2, s = P.slotW / 2, k = w - s; return wide ? [[-P.laneW / 2, Zb], [P.laneW / 2, Zb], [P.laneW / 2, Zf + 1], [-P.laneW / 2, Zf + 1]] : [[-w, Zb], [w, Zb], [w, Zf - P.lip - k], [s, Zf - P.lip], [s, Zf + 1], [-s, Zf + 1], [-s, Zf - P.lip], [-w, Zf - P.lip - k]] }
  // sweep a section (X, Z) along Y
  const sweep = (p, y0, y1) => new C([p]).extrude(y1 - y0).rotate([90, 0, 0]).translate([0, y1, 0])
  const low = sweep(sec(0, false), lo - 1, D.exit + .1), up = sweep(sec(0, true), D.exit - .6, hi + 1)
  const top = new C([[[-P.laneW / 2, hi - 3], [P.laneW / 2, hi - 3], [P.pitch / 2 + .01, hi + .1], [-P.pitch / 2 - .01, hi + .1]]]).extrude(Zf - Zb + 1).translate([0, 0, Zb]) // knife edges between the columns: nothing can rest on them
  const col = low.add(up).add(words ? top : up)
  for (let j = 0; j < D.L; j++) { const x = (j + .5) * P.pitch; cut.push(col.translate([x, 0, 0]))
    if (sense != null) cut.push(box(x - 1.95, x + 1.95, sense - 1.65, sense + 1.65, -1, Zb + 1))
    if (words) cut.push(box(x - 1.2, x + 1.2, lo + 3, D.exit + 4, -1, Zb + 1)) }
  for (const u of [D.wingA, D.wingB]) for (const v of [D.bottom + 8, -10, ...o.pegs]) { cut.push(M.cylinder(Zf + 2, P.pegHole / 2, P.pegHole / 2, 20).translate([u, v, -1])); if (v !== o.pegs[2]) cut.push(M.cylinder(2.8, 4.4, 4.4, 20).translate([u, v, -1])) } // countersunk heads at the back
  let r = box(P.y0 + .2, D.y1 - .2, lo, hi, 0, Zf).subtract(sum(cut))
  if (o.notch) r = r.subtract(box(P.y0 - 1, .05, ...o.notch, -1, Zf + 1)) // room for the inputs of layer 2 that do not come from layer 1
  r = r.mirror([1, 0, 0]).translate([D.W, 0, 0])            // so that, turned upright with its back outward, lane 0 is where the block has it
  if (words) { const px = .72; r = r.subtract(sum(words.map((w, j) => flat(textPolys(w, px, 0, 0, true), .6).rotate([0, 0, 90]).translate([D.W - (j + .5) * P.pitch + 3.5 * px, D.exit + 11, -.1])))) }
  return r
}

// ------------------------------------------------------------------ bias plate: a nub in every column. Its height is the bias: the higher the floor, the fewer balls it takes. Lies flat, nubs up
export function biasPlate(T, P, D, floors, pegs, label) {
  const { box, sum, M, flat } = T, t = 3, lo = Math.min(...floors, pegs[pegs.length - 1] + 5) - 7, hi = Math.max(...floors, pegs[0] + 5) + .01
  const nubs = floors.map((f, j) => { const x = (j + .5) * P.pitch; return box(x - 1.3, x + 1.3, f - 3, f, t - .2, t + .4 + P.regDeep - .5) })
  let b = sum([box(1.5, D.W - 2.3, lo, hi, 0, t), ...pegs.map(z => box(P.y0 + 1, D.y1 - .4, z - 5, z + 5, 0, t)), ...nubs])
  return b.subtract(sum([...[D.wingA, D.wingB].flatMap(u => pegs.map(z => M.cylinder(t + 2, P.pegHole / 2 + .15, P.pegHole / 2 + .15, 20).translate([u, z, -1]))), flat(textPolys(label, .8, 0, 0, true), .5).translate([D.W / 2 - textWidth(label, .8) / 2, lo + 1, -.1])]))
}

// ------------------------------------------------------------------ feed shoe: a bottomless box of balls that is slid across the weight plate and back
// Its inner walls lean over the balls by 30 degrees near the bottom: a ball caught half way into a pocket is pushed down, not against the rim
export function shoe(T, P, D) {
  const { box, M } = T, L = P.porch - 1.8, a = P.y0in + .3, b = D.W + 3.2, h = 26, w = 2.4, e = .5, z = 3.3
  const lean = M.hull([box(e, L - e, a + e, b - e, -.1, .3), box(w, L - w, a + w, b - w, z, z + .01)])
  return box(0, L, a, b, 0, h).subtract(box(w, L - w, a + w, b - w, z - .5, h + 1).add(lean)).add(box(0, L, D.W / 2 - 1, D.W / 2 + 1, h - 8, h))
}

// ------------------------------------------------------------------ keys: a word as teeth. 1 = tooth
const teeth = (T, P, bits, flip) => { const n = bits.length, w = n * P.pitch; return bits.flatMap((b, k) => { const x = flip ? w - (k + .5) * P.pitch : (k + .5) * P.pitch; return b ? [T.rect(x - 2.4, x + 2.4, 0, 7)] : [] }) }
export const KEYW = 17, NOTCH = 5.7
const raised = (T, list, h, z) => { const a = list.filter(p => p.length); return a.length ? T.flat(a.flat(), h, z) : null }, small = (s, px, w) => { const q = Math.min(px, px * w / Math.max(.01, textWidth(s, px))); return q < .42 ? 0 : q } // too small to print: leave it out
export function wordKey(T, P, now, before, word, q) {
  const { sheet, rect, flat } = T, w = now.length * P.pitch, px = .68
  const back = teeth(T, P, before, false).map(p => p.map(([x, y]) => [x, KEYW - y])) // this edge meets the bars as it lies, the other after half a turn
  const s = sheet([rect(.25, w - .25, NOTCH, KEYW - NOTCH), ...teeth(T, P, now, true), ...back], [], P.strip)
  const k = small(word, px, w - 5 - (q ? textWidth(q, px) + 2 : 0)), r = raised(T, [k ? textPolys(word, k, 3, NOTCH + .45) : [], q ? textPolys(q, px, w - 3 - textWidth(q, px), NOTCH + .45) : []], .6, P.strip - .01)
  return r ? s.add(r) : s
}
/** where a key lies in the dock of a layer: slot starts at row `from`, n teeth wide; edge 0 = printed way up turned half round, edge 1 = as it lies */
export const keySeat = (P, D, from, n, edge) => { const y = P.sense - (D.ext || 0), x = from * P.pitch; return edge ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y - KEYW, -.15, 1] : [-1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, x + n * P.pitch, y, -.15, 1] }
export const trackX = (P, n, c) => n * P.pitch * (.5 + [-.375, .375, -.175, .175][c])
export function echoKey(T, P, bits, word, cls) {
  const { sheet, rect, flat, circle } = T, w = bits.length * P.pitch, px = .62
  const s = sheet([rect(.25, w - .25, NOTCH, KEYW), ...teeth(T, P, bits, true)], cls == null ? [] : [circle(trackX(P, bits.length, cls), 13.9, 2.3)], P.strip)
  const k = small(word, px, w - 5), r = raised(T, [k ? textPolys(word, k, 3, NOTCH + .4) : []], .6, P.strip - .01)
  return r ? s.add(r) : s
}

// ------------------------------------------------------------------ dock: the shelf that holds keys in front of the selectors. Printed standing on its mounting face
// built in the layer frame, slots = list of bit counts from row `from`
export function dock(T, P, D, from, slots, tight = false) { // tight: the register stands right beside it and is its first stop
  const e = tight ? -.2 : 2
  const { box, sum, cylY, M } = T, sense = P.sense - (D.ext || 0), x0 = from * P.pitch, n = slots.reduce((a, b) => a + b, 0), x1 = x0 + n * P.pitch, yb = sense - KEYW - .4, y0 = P.y0 - .2, sh = 3
  const a = [box(x0 - e, x1 + 2, y0 - 3, y0, -24, -.2), box(x0 - e, x1 + 2, yb - 4.4, y0, -.2 - sh, -.2)]
  // outer stop, undercut at 45 degrees so that it prints upright from the mounting face
  a.push(T.M.hull([box(x0 - e, x1 + 2, yb - 4.4, yb - 4.3, -.3, 3.6), box(x0 - e, x1 + 2, yb - .1, yb, -.3, -.2)]))
  a.push(box(x0 - e, x1 + 2, yb - 4.4, yb - 1.6, -.3, 3.6))
  let x = x0; const div = [x0]; for (const s of slots) { x += s * P.pitch; div.push(x) }
  for (const d of div) a.push(box(d - (d == x0 ? e : .2), d + (d == x1 ? 2 : .2), yb - 1, sense - NOTCH - 1, -.3, 2.2))
  for (const u of [.3, .7]) { const c = x0 + (x1 - x0) * u; a.push(M.hull([box(c - 2, c + 2, y0 - 3, y0 - 2.9, -24, -3), box(c - 2, c + 2, yb, y0 - 2.9, -3.3, -3)])) } // brackets
  const pegs = dockPegs(P, from, n)
  return sum(a).subtract(sum(pegs.map(([px, pz]) => cylY(px, y0 - 4, pz, P.pegHole / 2, 6))))
}
export const dockPegs = (P, from, n) => [[from * P.pitch + n * P.pitch * .06 + 2, -15], [from * P.pitch + n * P.pitch * .94 - 2, -15]]

// ------------------------------------------------------------------ small things
export const peg = (T, P, len = 14.5) => { const r = P.peg / 2, c = T.M.cylinder(len, r, r, 24).add(T.M.cylinder(1.6, r + 1.6, r + 1.6, 24)); return c.rotate([0, 90, 0]).translate([0, 0, r * .8]).intersect(T.box(-1, len + 1, -9, 9, 0, 20)) } // lies on a small flat
export function bail(T, P, D) { // rides down the outside of the word columns, one finger through every slit, until a finger meets the tallest column
  const { box, sum } = T
  return sum([box(-6, D.W + 6, 0, 10, 0, 3), ...Array.from({ length: D.L }, (_, j) => { const x = (j + .5) * P.pitch; return box(x - .8, x + .8, 0, 5, 2.9, 3 + .3 + P.regBack + 3) })])
}
export function rail(T, P, bits, n = 7) { // the poem so far, newest word at the open end
  const { box } = T, w = bits * P.pitch, l = n * (KEYW + .4)
  return box(-2.4, w + 2.4, -2, l + 2, 0, 9).subtract(box(-.2, w + .2, 0, l + 5, 2, 10)).subtract(box(w * .3, w * .7, -3, 1, 2, 10))
}
export function finder(T, P, bits, outer) { // dragged along the rail from the newest word back; its nub drops into the first tablet with a hole on that track
  const { M, box } = T, c = trackX(P, bits, outer ? 1 : 3), w = bits * P.pitch
  return box(-2, w + 2, -4, 4, 0, 3).add(M.cylinder(5.2, 1.9, 1.7, 20).translate([c, 0, 0])).add(M.cylinder(5.2, 1.9, 1.7, 20).translate([c, 0, 0]))
}
export function panel(T, P, len, h, cross) {
  const { sheet, rect } = T, cut = [], n = Math.max(1, Math.round(len / 90)), m = 11, w = (len - m) / n
  if (h > 50) for (let i = 0; i < n; i++) { const a = m + i * w, b = a + w - m, y0 = 11, y1 = h - 14, c = (a + b) / 2, k = 4; cut.push([[a + k, y0], [b - k, y0], [c, (y0 + y1) / 2 - k]], [[c, (y0 + y1) / 2 + k], [b - k, y1], [a + k, y1]], [[a, y0 + k], [c - k, (y0 + y1) / 2], [a, y1 - k]], [[b, y0 + k], [b, y1 - k], [c + k, (y0 + y1) / 2]]) }
  for (const x of cross) cut.push(rect(x - 2.1, x + 2.1, h / 2, h + 1))
  return sheet([rect(0, len, 0, h)], cut, 3.9)
}
export function crossPanel(T, P, len, h, notch) {
  const { sheet, rect } = T, cut = notch.map(x => rect(x - 2.1, x + 2.1, -1, h / 2 + 3.1)); const a = notch[0] + 10, b = notch[1] - 10
  if (h > 60) cut.push([[a, 8], [b, 8], [(a + b) / 2, h / 2 - 6]], [[(a + b) / 2, h / 2 + 6], [b, h - 14], [a, h - 14]])
  return sheet([rect(0, len, 0, h)], cut, 3.9)
}
export const tray = (T, w, d, h = 18) => T.box(0, w, 0, d, 0, h).subtract(T.box(1.6, w - 1.6, 1.6, d - 1.6, 1.6, h + 1))
