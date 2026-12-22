// Everything physics_locks.py needs to know about the comb machine, taken from the real generator, as JSON.
//   node tools/physics_locks_dims.mjs [model.json]        LOCKS=/path/to/other/locks.js tries a changed copy; SET=leaf=.45,slack=.3 changes values
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
const Lk = await import(process.env.LOCKS ? pathToFileURL(process.env.LOCKS) : '../src/gen/locks.js'), m = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../src/models/locks.json', import.meta.url)))
for (const s of (process.env.SET || '').split(',').filter(Boolean)) { const [k, v] = s.split('='); Lk.LOCK[k] = +v }
const K = await Module(); K.setup(); const T = toolkit(K), D = Lk.lockDims(m), { L, R, H, V, X, Y } = D, p = L.pitch, big = 1e3
// the base, box by box: the generator is run once with a toolkit that only writes down what it is asked for
const boxes = [], pegs = [], none = { translate: () => none }, note = { ...T, box: (...b) => { boxes.push(b); return none }, sum: () => none, M: { cylinder: (h, r) => ({ translate: at => { pegs.push([h, r, ...at]); return none } }), hull: () => none, union: () => none } }
Lk.lockBase(note, D)
const base = Lk.lockBase(T, D), A = Lk.combA(T, D), B = Lk.combB(T, D, m.W1, m.W2), C = Lk.combC(T, D, m.W2, m.vocab), grams = s => s.volume() * 1.24e-3, part = (s, ...b) => s.intersect(T.box(...b)), bb = s => { const b = s.boundingBox(); return [b.min, b.max] }
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = X + 3 + D.spring, ys = Y + 3 + D.spring
const spine = { A: part(A, -big, big, ys - .21, big, -1, 50), B: part(B, xs - .21, big, -big, big, -1, 50), C: part(C, -big, big, ys - .21, big, -1, 50) }
/** how far a spine can be pushed towards home before the board stops it; null = nothing stops it within 1.5 mm */
const stop = (s, z, d) => { for (let q = 0; q <= 1.5; q += .02) if (s.translate([-q * d[0], -q * d[1], z]).intersect(base).volume() > .02) return +(q - .02).toFixed(2); return null }
const allOnes = new Array(m.e).fill(1), card = Lk.lockCard(T, D, allOnes, 'x', 'x').transform(Lk.buildLock(T, { ...m }).seat(0)), tip = bb(card)
console.log(JSON.stringify({ L, D: { ...D, L: undefined }, R, H, V, X, Y, xs, ys, model: m, boxes, pegs, kinds: [0, 1, 2].map(k => Lk.pocketRects(L, k)), bevel: L.bevel || 0,
  grams: { A: list(R, i => grams(part(A, i * p, i * p + p, -big, ys - .2, -1, 50))), B: list(H, i => grams(part(B, -big, xs - .2, i * p, i * p + p, -1, 50))), C: list(V, i => grams(part(C, i * p, i * p + p, -big, ys - .2, -1, 50))) },
  spine: Object.fromEntries(Object.entries(spine).map(([k, s]) => [k, { grams: grams(s), box: bb(s) }])), aTop: bb(part(A, -big, big, ys + 1, ys + 3, -1, 50))[1][2], foot: bb(part(A, 2, p - 2, Y, Y + .02, -1, 50))[1][2],
  home: { B: stop(spine.B, D.zB, [1, 0]), C: stop(spine.C, D.zC, [0, 1]) }, card: { tip: tip[1][1] - D.tail, back: tip[0][1], z: [tip[0][2], tip[1][2]] } }))
