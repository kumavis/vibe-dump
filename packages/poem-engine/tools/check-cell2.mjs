// The second cell in real shapes: every bar tried against the teeth, both stops of every bar, no part inside another, everything one clean solid that can be laid in from above.
//   node tools/check-cell2.mjs [model.json] [situations] [split|whole|auto] [situations to skip] [trial: smaller pitches of docs/size.md]     the 28-word machine: at most 3 at a time, or the geometry library runs out of memory
import fs from 'node:fs'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as C2 from '../src/gen/cell2.js'
import { rngOf } from '../src/poet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../src/models/tiny-locks.json', import.meta.url))), n = +(process.argv[3] || 3), split = { split: true, whole: false }[process.argv[4]] ?? null
const K = await Module(); K.setup(); const T = toolkit(K), rng = rngOf(3); let bad = 0, bars = 0, all = new Set(); const fail = s => { bad++; console.log('FAIL', s) }
const at = (s, z) => s.translate([0, 0, z]), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
const clash = (name, list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list[i][1].intersect(list[j][1]), v = q.volume(); if (v > .05) { const b = q.boundingBox(); fail(`${name}: ${list[i][0]} x ${list[j][0]} ${v.toFixed(2)} mm3 at ${b.min.map(x => x.toFixed(1))} .. ${b.max.map(x => x.toFixed(1))}`) } } }
const one = (name, s, k = 1) => { const c = s.decompose().length; if (s.status() !== 'NoError' || c !== k) fail(`${name}: ${s.status()}, ${c} pieces instead of ${k}`) }
const cell = process.argv[6] === 'trial' ? (await import('../src/gen/size.js')).trial() : C2.CELL2, mods = C2.modules(m), ctx = m.contexts ? m.contexts.map(c => c[0]) : null, skip = +(process.argv[5] || 0), sit = Array.from({ length: n + skip }, () => ctx ? ctx[Math.floor(rng() * ctx.length)] : Array.from({ length: m.W1.length / m.e }, () => Math.floor(rng() * (m.vocab.length + 1)))).slice(skip)
mods.forEach((q, qi) => { const D = C2.layout(q, cell, split), { c } = D, base = C2.board(T, D), sp = D.split, ones = k => Array(k).fill(1), A = x => at(T.sum(x.map((b, i) => C2.stickA(T, D, i, b))), c.zA)
  // all of B and C, as bars and drive
  const both = (f, y, s) => sp ? [f(T, D, y, s, 'bars'), f(T, D, y, s, 'drive')] : [f(T, D, y, s)], straps = [C2.strap(T, D), C2.strap(T, D, true)]
  console.log(`module ${qi + 1}: ${q.R} inputs, ${q.H} hidden, ${q.V} words, board ${(D.x1 - D.x0).toFixed(0)} x ${(D.y1 - D.y0).toFixed(0)} mm${sp ? ', combs in two parts' : ', combs in one part'}`)
  one('board', base); const cut = C2.tiles(T, D, base); cut.tiles.forEach(([k, s]) => { one(k, s); const b = s.boundingBox(); if (Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]) > 254) fail(`${k} does not fit the bed: ${b.max.map((v, i) => (v - b.min[i]).toFixed(0))}`) }); clash('keys', [...cut.tiles, ...cut.keys.map(([k, s], i) => [k + i, s])]); clash('keys under the bars', [['A', A(ones(q.R))], ['board keys', T.sum(cut.keys.length ? cut.keys.map(k => k[1]) : [T.box(900, 901, 0, 1, 0, 1)])], ['B', at(T.sum(sp ? [C2.combB(T, D, [], 0, 'bars'), C2.combB(T, D, [], 0, 'drive')] : [C2.combB(T, D)]), c.zB)]]);
  straps.forEach(s => one('strap', s)); for (let i = 0; i < q.R; i++) one(`bar A${i + 1}`, C2.stickA(T, D, i)); one('comb B drive', C2.combB(T, D, [], 0, sp ? 'drive' : 'comb')); one('comb C drive', C2.combC(T, D, [], 0, sp ? 'drive' : 'comb'))
  if (sp) { for (let h = 0; h < q.H; h++) one(`bar B${h + 1}`, C2.combB(T, D, [], 0, 'bars', h)); for (let v = 0; v < q.V; v++) one(`bar C${v + 1}`, C2.combC(T, D, [], 0, 'bars', v)) }
  const scene = (x, y, sy, f, sf, cards = []) => [['board', base], ['A', A(x)], ...both(C2.combB, y, sy).map((s, i) => ['B' + i, at(s, c.zB)]), ...both(C2.combC, f, sf).map((s, i) => ['C' + i, at(s, c.zC)]), ...straps.map((s, i) => ['strap' + i, s]), ...cards]
  clash('at rest', scene(Array(q.R).fill(0), [], 0, [], 0)); clash('spines home', scene(Array(q.R).fill(0), [], -c.g0, [], -c.g0))
  // can it be put together: every layer is lifted straight out, in steps, past the board and what lies below it
  const lay = [['A', A(Array(q.R).fill(0))], ['A out', A(ones(q.R))], ['B', at(C2.combB(T, D, [], 0, sp ? 'bars' : 'comb'), c.zB)], ['C', at(C2.combC(T, D, [], 0, sp ? 'bars' : 'comb'), c.zC)], ...sp ? [['B drive', at(C2.combB(T, D, [], 0, 'drive'), c.zB)], ['C drive', at(C2.combC(T, D, [], 0, 'drive'), c.zC)]] : [], ...straps.map((s, i) => ['strap ' + i, s])]
  lay.forEach(([name, s]) => { for (let up = 1; up < 45; up += 3) { const v = s.translate([0, 0, up]).intersect(base).volume(); if (v > .05) { fail(`${name} cannot be lifted out: ${v.toFixed(2)} mm3 at ${up} mm`); break } } })
  // do the stops stop: a bar 0.3 mm beyond either end must be inside the board, every one of them
  for (const [name, k, f, s0, z, cell] of [['B', q.H, C2.combB, c.sB, c.zB, h => [-60, 400, h * c.py, (h + 1) * c.py]], ['C', q.V, C2.combC, c.sC, c.zC, v => [D.xcEdge(v), D.xcEdge(v + 1), -80, 500]]]) for (const mm of [-.3, s0 + .3]) { const hit = at(f(T, D, Array(k).fill(mm / s0), 0, sp ? 'bars' : 'comb'), z).intersect(base); for (let i = 0; i < k; i++) if (hit.intersect(T.box(...cell(i), 0, 60)).volume() < 1) fail(`${name}${i + 1} is not stopped at ${mm.toFixed(1)} mm`) }
  sit.forEach((words, k) => { const x = words.flatMap(w => m.E[w]), y = q.W1[0].map((_, h) => x.some((b, i) => stops(q.W1[i][h], b)) ? 0 : 1), f = q.vocab.map((_, v) => y.some((b, h) => stops(q.W2[h][v], b)) ? 0 : 1), cards = words.map((w, i) => ['card ' + i, C2.card(T, D, m.E[w], w === m.vocab.length ? 'START' : m.vocab[w]).translate(C2.cardAt(D, i))])
    const a = A(x), what = sp ? 'bars' : 'comb', hidden = q.W1[0].map((_, h) => h), creep = c.gB / c.sB, creepC = c.gC / c.sC
    // pushed out step by step a bar must hit a tooth somewhere exactly when the arithmetic says blocked, a free one nowhere; and a blocked one must be free to go its creep first
    const row = (s, h) => s.intersect(T.box(-60, 400, h * c.py, (h + 1) * c.py, 0, 40)).volume(), col = (s, v) => s.intersect(T.box(D.xcEdge(v), D.xcEdge(v + 1), -80, 500, 0, 40)).volume()
    const steps = (gap, all) => { const o = [gap - .01, gap + .8]; for (let d = gap + 2.5; d < all; d += 2) o.push(d); return [...o, all] }, hitB = hidden.map(() => 0), hitC = q.vocab.map(() => 0)
    steps(c.gB, c.sB).forEach((d, j) => { const s = at(C2.combB(T, D, hidden.map(() => d / c.sB), 0, what), c.zB).intersect(a); hidden.forEach(h => { const v = row(s, h); if (!j && v > .01) fail(`situation ${k}: hidden ${h} touches before its gap is used up`); hitB[h] = Math.max(hitB[h], v) }) })
    y.forEach((v, h) => { bars++; if (hitB[h] > .5 === !!v) fail(`situation ${k}: hidden ${h} blocked ${!!v}, expected ${!v}`) })
    const b = at(C2.combB(T, D, y.map(v => v ? 1 : creep - .003), c.pullB, what), c.zB) // blocked bars of B where they come to rest
    steps(c.gC, c.sC).forEach((d, j) => { const s = at(C2.combC(T, D, f.map(() => d / c.sC), 0, what), c.zC).intersect(b); f.forEach((_, w) => { const v = col(s, w); if (!j && v > .01) fail(`situation ${k}: word ${q.vocab[w]} touches before its gap is used up`); hitC[w] = Math.max(hitC[w], v) }) })
    f.forEach((v, w) => { bars++; if (hitC[w] > .5 === !!v) fail(`situation ${k}: word ${q.vocab[w]} blocked ${!!v}, expected ${!v}`) })
    const by2 = y.map(v => v ? 1 : creep - .003), cf = f.map(v => v ? 1 : creepC - .003)
    clash(`situation ${k}, cards on`, scene(x, [], 0, [], 0, cards)); clash(`situation ${k}, inputs half way`, scene(x.map(b => b / 2), [], 0, [], 0)); clash(`situation ${k}, B half way`, scene(x, by2.map(v => v / 2), c.pullB / 2, [], 0, cards)); clash(`situation ${k}, B out, C half way`, scene(x, by2, c.pullB, cf.map(v => v / 2), c.pullC / 2, cards)); clash(`situation ${k}, all out`, scene(x, by2, c.pullB, cf, c.pullC, cards))
    all.add(words.join()) }) })
console.log(`${bars} bars tried in ${all.size} situations: ${bad ? bad + ' PROBLEMS FOUND' : 'All checks passed'}`); process.exitCode = bad ? 1 : 0
