// Learns the small crank machine from lines of verse.   node tools/train/crank-attention/train.mjs [out.json] [poems 4000] [seed 1]
// Everything it finds is a yes or a no that becomes a wall, a hole or a tooth:
//   writes  which sled an opening piece stores the creature in (or none)      fits   which sleds answer an opening piece that stores nothing (questions x keys)
//   code    three bits for each creature: one is fixed in the sled, two are pegs   pair   which creature and opening piece may stand next to each other
//   drum    twelve positions; which bars may move at each
import fs from 'node:fs'
import { corpus, OPENING } from './corpus.mjs'
import { rngOf } from '../../../src/poet.js'
const N = +(process.argv[3] || 4000), seed = +(process.argv[4] || 1), poems = corpus(N, seed), test = corpus(1000, 999), rng = rngOf(seed + 70), S = 4, POS = 12
const open = [...new Set(poems.flat().map(l => l[0]))].sort(), names = [...new Set(poems.flat().map(l => l[1]))].sort(), O = open.length, C = names.length
const ids = ps => ps.map(p => p.map(([a, b]) => [open.indexOf(a), names.indexOf(b)])), data = ids(poems), held = ids(test), rnd = n => Math.floor(rng() * n)
const count = Array.from({ length: O }, () => Array(C).fill(.1)); data.flat().forEach(([o, c]) => count[o][c]++); const share = count.map(r => { const s = r.reduce((a, b) => a + b); return r.map(x => x / s) })
/** log-likelihood per line of the creature, when some opening pieces store and the others look back. Two pieces may share a sled; a question picks evenly among the sleds that fit and hold something */
function score(w, fits, ps, EPS = .3) { let L = 0, n = 0
  for (const p of ps) { const mem = Array(S).fill(-1); for (const [o, c] of p) { n++
      if (w[o] >= 0) { L += Math.log(share[o][c]); mem[w[o]] = c } else { const f = mem.filter((m, s) => m >= 0 && fits[o] >> s & 1); L += Math.log((1 - EPS) * (f.length ? f.filter(m => m === c).length / f.length : 0) + EPS * share[o][c]) } } }
  return L / n }
// 1. who stores where, and which question fits which key: change one opening piece at a time, from many random starts
const few = data.slice(0, 250); let best = { L: -1e9 }; const starts = []
for (let t = 0; t < 40; t++) { const w = Array.from({ length: O }, () => rnd(S + 1) - 1), fits = Array.from({ length: O }, () => 1 + rnd(15)); let L = score(w, fits, few, .03)
  for (let moved = true; moved;) { moved = false; for (let o = 0; o < O; o++) for (let q = 0; q < S + 15; q++) { const a = w[o], b = fits[o]; if (q < S) w[o] = q; else { w[o] = -1; fits[o] = q - S + 1 } const M = score(w, fits, few, .03); if (M > L + 1e-9) { L = M; moved = true } else { w[o] = a; fits[o] = b } } }
  starts.push(L); if (L > best.L) best = { L, w: [...w], fits: [...fits] } }
const { w, fits } = best, mix = [.3, .2, .1, .05, .02, .01, .005].reduce((a, e) => score(w, fits, data, e) > score(w, fits, data, a) ? e : a)
console.log(`look-up: ${starts.filter(x => x > best.L - 1e-6).length} of 40 random starts reach the best score; log-likelihood per creature in 1000 poems it never saw ${score(w, fits, held, mix).toFixed(3)}, without looking back ${score(open.map(() => 0), fits, held).toFixed(3)}; the look-up is off in at most ${mix * 100} % of the questions`)
open.forEach((o, i) => console.log('  ' + o.padEnd(14), w[i] >= 0 ? `stores in sled ${w[i]}` : `asks sleds ${[0, 1, 2, 3].filter(s => fits[i] >> s & 1)}`))
// 2. a chance bar for every tie: one split of the sleds that leaves exactly one of every question's matches
const asks = open.map((_, o) => o).filter(o => w[o] < 0); let split = null; for (let k = 0; k < 16; k++) if (asks.every(o => [k, 15 & ~k].every(q => [0, 1, 2, 3].filter(s => (fits[o] & q) >> s & 1).length === 1))) { split = [0, 1, 2, 3].map(s => k >> s & 1); break }
if (!split) throw new Error('no split of the sleds settles every tie')
// 3. the codes: the first bit is a tooth on the sled, so all creatures of one sled must share it. Swap codes until as many lines as possible can be stored
let code = names.map((_, i) => i), lost = 1e9, fixed; const waste = q => { let bad = 0; const f = Array(S).fill(0); for (let s = 0; s < S; s++) { const z = [0, 0]; open.forEach((_, o) => { if (w[o] === s) for (let c = 0; c < C; c++) z[q[c] >> 2] += Math.round(count[o][c] - .1) }); f[s] = +(z[1] > z[0]); bad += Math.min(...z) } return [bad, f] }
for (let i = 0; i < 4000 && lost; i++) { const q = i % 200 ? [...code] : names.map((_, i) => i).sort(() => rng() - .5), a = rnd(C), b = rnd(C); [q[a], q[b]] = [q[b], q[a]]; const [x, f] = waste(q); if (x <= lost || i % 200 === 0) { code = q; lost = x; fixed = f } }
console.log(`codes: ${lost} lines of ${data.flat().length} cannot be stored`)
// 4. which creature and opening piece may stand side by side, in either order: a wall where the poems never do it
const near = open.map(() => Array(C).fill(0)), after = names.map(() => Array(O).fill(.1)); for (const p of data) p.forEach(([o, c], i) => { near[o][c]++; if (i > OPENING) { near[o][p[i - 1][1]]++; after[p[i - 1][1]][o]++ } }); const pair = near.map(r => r.map(x => +(x > 0)))
// 5. the drum. At every position the bars with a hole must leave exactly one opening piece, whatever creature came last
const sets = []; for (let u = 1; u < 1 << O; u++) if (names.every((_, c) => open.filter((_, o) => u >> o & 1 && pair[o][c]).length === 1)) sets.push(u)
const all = sets.flatMap(u => [0, 1, 2, 3].map(b => [u, b])), bits = c => code[c] & 3
const want = {}; data.forEach(p => p.forEach(([o, c], i) => { if (i > OPENING) { const k = [p[i - 1][1], o, w[o] >= 0 ? bits(c) : -1]; want[k] = (want[k] || 0) + 1 } })); const W = Object.entries(want).map(([k, n]) => [...k.split(',').map(Number), n])
const fit = D => W.reduce((s, [l, o, b, n]) => s + n * Math.log(.002 + D.filter(([u, q]) => u >> o & 1 && pair[o][l] && (b < 0 || q === b)).length / POS), 0) // chance of (piece, bits) after creature l
let drum = Array.from({ length: POS }, () => all[rnd(all.length)]), F = fit(drum); for (let i = 0; i < 60; i++) { const D = i % 6 ? drum.map(q => rng() < .3 ? all[rnd(all.length)] : q) : drum.map(() => all[rnd(all.length)]); let G = fit(D); for (let go = true; go;) { go = false; for (let k = 0; k < POS; k++) for (const q of all) { const was = D[k]; D[k] = q; const H = fit(D); if (H > G + 1e-9) { G = H; go = true } else D[k] = was } } if (G > F) { F = G; drum = D } }
// a question looks at the chance bars instead of the bits: spread the two sides of the split evenly, and mix the order so that neighbours differ
const asked = {}; const D = drum.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([u, b]) => { const q = asks.some(o => u >> o & 1); return { open: open.map((_, o) => u >> o & 1), bits: q ? [0, 0] : [b >> 1, b & 1], side: q ? (asked[u] = (asked[u] ?? 1) ^ 1) : -1 } })
const drumOut = D.map((_, i) => D[i * 5 % POS])
const m = { kind: 'crank-attention', open, creatures: names, sleds: S, writes: w, fits: fits.map((f, o) => [0, 1, 2, 3].map(s => w[o] >= 0 ? +(s === w[o]) : f >> s & 1)), split, fixed, code: code.map(q => [q >> 2 & 1, q >> 1 & 1, q & 1]), pair, drum: drumOut, trained: { poems: N, seed, lines: data.flat().length } }
const chance = {}; W.forEach(([l, o, b, n]) => { const k = l + ',' + o; chance[k] = (chance[k] || 0) + n }); console.log(`drum: ${drumOut.map(d => (d.side < 0 ? d.bits.join('') : 'ab'[d.side]) + ':' + d.open.join('')).join('  ')}`)
const out = process.argv[2] || new URL('../../../src/models/crank-attention.json', import.meta.url); fs.writeFileSync(out, JSON.stringify(m)); console.log('wrote', String(out), JSON.stringify(m).length, 'bytes'); console.log(JSON.stringify(m))
