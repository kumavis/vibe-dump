// One board, one comb A, one box of word cards, several voices: what has to be swapped, does it fit, what if you mix it up, what does it cost?
//   node tools/check-voices.mjs [situations per voice] [model.json ...]      default: 3 situations, all src/models/voice-*.json
import fs from 'node:fs'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as Lk from '../src/gen/locks.js'
import { textPolys, textWidth } from '../src/gen/font.js'
import { estimate } from '../src/gen/print.js'
import { LockPoet, rngOf } from '../src/poet.js'

const dir = new URL('../src/models/', import.meta.url).pathname, [n = '3', ...files] = process.argv.slice(2), fresh = async () => { const K = await Module(); K.setup(); return toolkit(K) }; let T = await fresh()
const M = (files.length ? files : fs.readdirSync(dir).filter(f => /^voice-.*\.json$/.test(f)).map(f => dir + f)).map(f => JSON.parse(fs.readFileSync(f)))
let bad = 0; const fail = s => { bad++; console.log('FAIL', s) }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), say = (ok, s) => ok ? console.log('ok  ', s) : fail(s)
// Comb B needs a tooth wherever any comb C may have a side pocket. A tooth in an open pocket does nothing. teeth = the crossings with a tooth, for every voice the same
const teeth = m => m.teeth || m.W2, B = (m, moved, spine) => Lk.combB(T, D, m.W1, teeth(m), moved, spine), C = (m, moved, spine) => Lk.combC(T, D, m.W2, m.vocab, moved, spine)
const D = Lk.lockDims(M[0]), { L } = D, name = m => m.voice || m.lang, sameSolid = (a, b) => { const p = a.getMesh(), q = b.getMesh(); return p.vertProperties.length === q.vertProperties.length && p.triVerts.length === q.triVerts.length && p.vertProperties.every((v, i) => v === q.vertProperties[i]) && p.triVerts.every((v, i) => v === q.triVerts[i]) }
/** the voice cut into the spine, 0.5 mm deep, between the finger posts. This is the change proposed for combB and combC in src/gen/locks.js */
const px = .6, label = (which, text) => { const w = textWidth(text, px); return which === 'C'
  ? T.flat(textPolys(text, px, D.V * L.pitch / 2 - w / 2, D.Y + 3 + D.spring + D.spine / 2 - 3.5 * px), 1, L.h - .5)
  : T.flat(textPolys(text, px, D.Y / 2 - w / 2, 0).map(q => q.map(([x, y]) => [D.X + 3 + D.spring + D.spine / 2 + 3.5 * px - y, x])), 1, L.h - .5) }

console.log(`Voices: ${M.map(name).join(', ')}\n\n1. What is printed once`)
for (const k of ['vocab', 'e', 'H', 'C', 'K', 'Q', 'E']) if (!M.every(m => same(m[k], M[0][k]))) fail(`${k} differs between the voices`)
const built = M.map(m => Lk.buildLock(T, m)), shared = built[0].parts.filter(p => p.id === 'base' || p.id === 'combA' || p.key !== undefined)
for (const A of built.slice(1)) for (const p of shared) if (!sameSolid(p.solid, A.parts.find(q => q.id === p.id).solid)) fail(`${p.id} of ${name(A.model)} is another solid than that of ${name(M[0])}`)
say(!bad, `board, comb A and ${shared.length - 2} different cards are the same solids, vertex for vertex, in all ${M.length} voices`)
const combs = M.map(m => ({ m, B: B(m), C: C(m) })), oneB = combs.every(c => sameSolid(c.B, combs[0].B)); console.log(oneB ? 'ok   comb B is the same solid in all voices: only comb C is swapped' : '     comb B differs: comb B and comb C are swapped')

console.log('\n2. The words, in every situation of the grammar')
const read = (m1, m2, x) => { const stops = (w, on) => w === 1 ? on : w === 2 ? !on : false, y = Array.from({ length: D.H }, (_, h) => x.some((q, i) => stops(m1.W1[i][h], q)) ? 0 : 1); return { y, f: m2.vocab.map((_, v) => y.some((q, h) => stops(m2.W2[h][v], q)) ? 0 : 1) } }
const judge = (b, c) => { let wrong = 0, stuck = 0, missed = 0, legal = 0; for (const [k, l] of c.contexts) { const { f } = read(b, c, k.flatMap(w => c.E[w])); f.forEach((v, w) => { if (v && !l.includes(w)) wrong++; if (!v && l.includes(w)) missed++ }); legal += l.length; if (!f.some(Boolean)) stuck++ } return { wrong, stuck, missed, legal } }
for (const m of M) { const r = judge(m, m); say(!r.wrong && !r.stuck, `${name(m)}: ${m.contexts.length} situations, wrong words offered ${r.wrong}, dead ends ${r.stuck}, allowed words missed ${r.missed} of ${r.legal}`) }

console.log('\n3. The shapes: every voice on the one board, comb A and cards')
const up = (s, z) => s.translate([0, 0, z]), clash = (title, list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const v = list[i][1].intersect(list[j][1]).volume(); if (v > .05) fail(`${title}: ${list[i][0]} x ${list[j][0]} ${v.toFixed(2)} mm3`) } }
let bars = 0; const rng = rngOf(5)
for (const m of M) {
  T = await fresh(); const parts = Lk.buildLock(T, m).parts, base = parts[0].solid, flatA = parts[1].solid, b0 = B(m), c0 = C(m) // a new kernel for every voice: one alone runs out of memory
  const wasBad = bad, tag = name(m).toUpperCase(), lb = label('B', tag), lc = label('C', tag)
  for (const [id, s, l] of [['B', b0, lb], ['C', c0, lc]]) { const q = s.subtract(l), v = s.volume() - q.volume(); if (q.decompose().length !== 1 || q.status() !== 'NoError') fail(`${tag}: comb ${id} with its label is not one clean solid`); if (v < .45 * l.volume()) fail(`${tag}: the label is not on the spine of comb ${id}`); const z = q.boundingBox(); if (Math.max(z.max[0] - z.min[0], z.max[1] - z.min[1]) > 254) fail(`${tag}: comb ${id} does not fit the bed`) }
  clash(`${tag} at rest`, [['base', base], ['A', up(flatA, D.zA)], ['B', up(b0.subtract(lb), D.zB)], ['C', up(c0.subtract(lc), D.zC)]])
  for (let k = 0; k < +n; k++) {
    const [c] = m.contexts[Math.floor(rng() * m.contexts.length)], x = c.flatMap(w => m.E[w]), { y, f } = read(m, m, x), a = up(Lk.combA(T, D, x), D.zA), ones = q => q.map(() => 1), p = L.pitch
    const bAll = up(B(m, ones(y), L.pull), D.zB).intersect(a), b = up(B(m, y, L.pull), D.zB), cAll = up(C(m, ones(f), L.pull), D.zC).intersect(b), half = up(B(m, y.map(v => v / 2), L.pull / 2), D.zB)
    y.forEach((v, h) => { bars++; if ((bAll.intersect(T.box(-50, 300, h * p, (h + 1) * p, 0, 30)).volume() > .5) === !!v) fail(`${tag}: hidden bar ${h} does not do what the arithmetic says`) })
    f.forEach((v, w) => { bars++; if ((cAll.intersect(T.box(w * p, (w + 1) * p, -60, 300, 0, 30)).volume() > .5) === !!v) fail(`${tag}: word bar ${m.vocab[w]} does not do what the arithmetic says`) })
    const cards = c.map((w, i) => ['card ' + i, parts.find(q => q.key === w).solid.transform(built[0].seat(i))])
    clash(`${tag}, B half way`, [['base', base], ['A', a], ['B', half], ['C', up(C(m), D.zC)], ...cards]); clash(`${tag}, all pulled`, [['base', base], ['A', a], ['B', b], ['C', up(C(m, f, L.pull), D.zC)], ...cards]) }
  say(bad === wasBad, `${name(m)}: labelled combs are clean solids; ${n} situations, all bars tried, nothing else touches`) }
console.log(`     ${bars} bars tried`)

T = await fresh(); for (const c of combs) { c.B = B(c.m); c.C = C(c.m) }
console.log('\n4. Mixed up combs')
if (oneB) console.log('ok   cannot happen: there is one comb B, and every comb C goes with it')
else for (const b of combs) for (const c of combs) if (b !== c) { const v = up(b.B, D.zB).intersect(up(c.C, D.zC)).volume(), r = judge(b.m, c.m); console.log(`     B ${name(b.m)} + C ${name(c.m)}: ${v < .05 ? 'goes in' : 'jams'}; wrong words ${r.wrong}, dead ends ${r.stuck} of ${c.m.contexts.length}`) }
const START = M[0].vocab.length; for (const m of M) console.log(`     first words with three START cards, ${name(m)}: ${read(m, m, [START, START, START].flatMap(w => m.E[w])).f.flatMap((v, w) => v ? [m.vocab[w]] : []).join(', ')}`)

console.log('\n5. Cost: volume estimate at 9 mm3 per second, not a slicer')
const cost = list => list.reduce((a, [s, q]) => { const e = estimate(s); return { parts: a.parts + q, grams: a.grams + e.grams * q, hours: a.hours + e.hours * q } }, { parts: 0, grams: 0, hours: 0 }), show = c => `${c.parts} part${c.parts > 1 ? 's' : ''}, ${c.grams.toFixed(0)} g, ${c.hours.toFixed(1)} h`
console.log(`     whole machine, first voice: ${show(cost([...Lk.buildLock(T, M[0]).parts.filter(p => !/^comb[BC]$/.test(p.id)).map(p => [p.solid, p.qty]), [combs[0].B, 1], [combs[0].C, 1]]))}`)
for (const c of combs) console.log(`     one more voice, ${name(c.m)}: ${show(cost(oneB ? [[c.C, 1]] : [[c.B, 1], [c.C, 1]]))}${oneB ? `  (with its own comb B: ${show(cost([[c.B, 1], [c.C, 1]]))})` : ''}`)
if (M[0].teeth) console.log(`     teeth on comb B: ${M[0].teeth.flat().filter(Boolean).length} instead of ${M.map(m => m.W2.flat().filter(Boolean).length).join(' / ')}, ${(cost([[combs[0].B, 1]]).grams - cost([[Lk.combB(T, D, M[0].W1, M[0].W2), 1]]).grams).toFixed(1)} g more`)

console.log('\n6. Four poems per voice, seeds 1 to 4, not selected')
for (const m of M) { console.log('   ' + name(m)); for (let s = 1; s <= 4; s++) console.log('     ' + new LockPoet(m).write({ rng: rngOf(s) }).words.join(' ')) }
console.log(bad ? `\n${bad} PROBLEMS FOUND` : '\nAll checks passed'); process.exitCode = bad ? 1 : 0
