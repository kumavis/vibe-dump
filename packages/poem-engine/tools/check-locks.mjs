// The three-comb machine, move by move, with the real shapes: which bars can slide, and does anything collide?
//   node tools/check-locks.mjs [model.json] [number of situations]
import fs from 'node:fs'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as Lk from '../src/gen/locks.js'
import { LockPoet, rngOf } from '../src/poet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../src/models/locks.json', import.meta.url))), K = await Module(); K.setup()
const T = toolkit(K), A = Lk.buildLock(T, m), { D } = A, { L } = D, poet = new LockPoet(m); let bad = 0; const fail = s => { bad++; console.log('FAIL', s) }
for (const p of A.parts) { const b = p.solid.boundingBox(), s = b.max.map((v, i) => v - b.min[i]); if (p.solid.status() !== 'NoError' || p.solid.decompose().length !== 1) fail(`${p.id} is not one clean solid`); if (Math.max(s[0], s[1]) > 254) fail(`${p.id} does not fit the bed`) }
const base = A.parts[0].solid, at = (s, z) => s.translate([0, 0, z]), clash = (name, list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list[i][1].intersect(list[j][1]), v = q.volume(); if (v > .05) { const b = q.boundingBox(); fail(`${name}: ${list[i][0]} x ${list[j][0]} ${v.toFixed(2)} mm3 at ${b.min.map(x => x.toFixed(1))} .. ${b.max.map(x => x.toFixed(1))}`) } } }
const n = +(process.argv[3] || 5), all = m.contexts, rng = rngOf(3); let bars = 0
clash('at rest', [['base', base], ['A', at(A.parts[1].solid, D.zA)], ['B', at(A.parts[2].solid, D.zB)], ['C', at(A.parts[3].solid, D.zC)]])
for (let k = 0; k < n; k++) { const [c] = all[Math.floor(rng() * all.length)], x = c.flatMap(w => m.E[w]), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
  const y = Array.from({ length: D.H }, (_, h) => x.some((q, i) => stops(m.W1[i][h], q)) ? 0 : 1), f = m.vocab.map((_, v) => y.some((q, h) => stops(m.W2[h][v], q)) ? 0 : 1)
  const a = at(Lk.combA(T, D, x), D.zA), ones = q => q.map(() => 1), half = q => q.map(v => v * .5)
  const cards = c.map((w, i) => A.parts.find(p => p.key === w).solid.transform(A.seat(i)))
  if (x.includes(1) && cards.reduce((v, q) => v + at(A.parts[1].solid, D.zA).intersect(q).volume(), 0) < 1) fail(`situation ${k}: the cards do not reach the bars`) // a card has to overlap the bars at rest, or it pushes nothing
  // every bar tried on its own: pushed the whole way it must hit a tooth exactly when the arithmetic says blocked
  const bAll = at(Lk.combB(T, D, m.W1, m.W2, ones(y), L.pull), D.zB).intersect(a), p = L.pitch
  y.forEach((v, h) => { bars++; const hit = bAll.intersect(T.box(-50, 300, h * p, (h + 1) * p, 0, 30)).volume() > .5; if (hit === !!v) fail(`situation ${k}: hidden bar ${h} blocked ${hit}, expected ${!v}`) })
  const b = at(Lk.combB(T, D, m.W1, m.W2, y, L.pull), D.zB), cAll = at(Lk.combC(T, D, m.W2, m.vocab, ones(f), L.pull), D.zC).intersect(b)
  f.forEach((v, w) => { bars++; const hit = cAll.intersect(T.box(w * p, (w + 1) * p, -60, 300, 0, 30)).volume() > .5; if (hit === !!v) fail(`situation ${k}: word bar ${m.vocab[w]} blocked ${hit}, expected ${!v}`) })
  const S = (bm, cm, sb, sc) => [['base', base], ['A', a], ['B', at(Lk.combB(T, D, m.W1, m.W2, bm, sb), D.zB)], ['C', at(Lk.combC(T, D, m.W2, m.vocab, cm, sc), D.zC)], ...cards.map((q, i) => ['card ' + i, q])]
  clash(`situation ${k}, B half way`, S(half(y), f.map(() => 0), L.pull / 2, 0)); clash(`situation ${k}, all pulled`, S(y, f, L.pull, L.pull)) }
console.log(`${bars} bars tried in ${n} situations: ${bad ? 'PROBLEMS FOUND' : 'All checks passed'}`); process.exitCode = bad ? 1 : 0
