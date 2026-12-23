// One scoreboard: counting tables next to every trained machine, all seeds, not only the best.   node board.mjs 14|28|60|song.json [model.json ...]
// Counts are real numbers (no print could hold them), so they show what an ordinary small language model of the same words gets. Absolute discounting, each order backing off to the one below; the discounts, how much the written
// and the little-repeating texts count, and the memory's share are chosen on the dev texts, separately for real and written, as is the one number (e) that turns a machine's offers into odds. Files named xxx1, xxx2 ... are one group.
import fs from 'node:fs'
import zlib from 'node:zlib'
import { LockPoet } from '../../../src/poet.js'
const here = new URL('.', import.meta.url), [size, ...files] = process.argv.slice(2), read = f => JSON.parse(fs.readFileSync(f)), zip = n => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(n, here)))), song = size.endsWith('.json')
const D = song ? read(size) : { vocab: [...read(new URL('words.json', here))[size], '/', '.'], written: read(new URL('written.json', here))[size], real: (d => Object.fromEntries(['train', 'dev', 'test'].map(k => [k, d[k].map(t => t[2])])))(zip('real.json.gz')) }, more = song ? [] : zip('more.json.gz')
const V = D.vocab.length, no = new Map(D.vocab.map((w, i) => [w, i])), num = t => t.split(' ').map(w => no.get(w) ?? V), mean = a => a.reduce((x, y) => x + y, 0) / a.length, own = (x, i) => i < 0 || x[i] < V, at = (x, i) => i < 0 ? V : x[i]
const places = texts => texts.flatMap(t => { const x = num(t), o = []; x.forEach((y, i) => { if (y < V && own(x, i - 1) && own(x, i - 2)) o.push({ ctx: [V, ...x.slice(0, i)], y }) }); return o })
const P = Object.fromEntries(['real', 'written'].map(k => [k, { dev: places(D[k].dev), test: places(D[k].test) }]))
const zero = n => new Float64Array(n), W = V + 1, count = texts => { const c = [zero(V), zero(W * V), zero(W * W * V)]; let n = 0; for (const t of texts) { const x = num(t); x.forEach((y, i) => { if (y === V) return; c[0][y]++; n++; if (!own(x, i - 1)) return; c[1][at(x, i - 1) * V + y]++; if (own(x, i - 2)) c[2][(at(x, i - 2) * W + at(x, i - 1)) * V + y]++ }) } return { c, n } }
const parts = [D.real.train, D.written.train, more].map(count), mixes = [0, .1, .3, 1].flatMap(w => (more.length ? [0, .15, .5, 1] : [0]).map(m => [w && parts[1].n ? w * parts[0].n / parts[1].n : 0, m])), sum = mixes.map(([w, m]) => parts[0].c.map((a, o) => a.map((x, i) => x + w * parts[1].c[o][i] + m * parts[2].c[o][i])))
const odds = (c, d, order) => { const lower = [], all = c[0].reduce((a, b) => a + b, 0); let below = () => 0; const uni = c[0].map(x => (x + .5) / (all + .5 * V)); below = (k, y) => uni[y]
  for (let o = 1; o < order; o++) { const down = below, t = c[o], q = zero(t.length); for (let h = 0; h < t.length / V; h++) { let n = 0, cut = 0; for (let y = 0; y < V; y++) { n += t[h * V + y]; cut += Math.min(d, t[h * V + y]) } for (let y = 0; y < V; y++) q[h * V + y] = n ? (Math.max(0, t[h * V + y] - d) + cut * down(h % W, y)) / n : down(h % W, y) } below = (h, y) => q[h * V + y] }
  return below }
const heard = ctx => { const o = []; for (let j = 1; j + 1 < ctx.length; j++) if (ctx[j] === ctx.at(-1) && ctx[j] < V && ctx[j + 1] < V) o.push(ctx[j + 1]); return o }
const chosen = (tries, k) => { let best = [1e9]; for (const g of tries) { const l = mean(P[k].dev.map(p => -Math.log(g(p)))); if (l < best[0]) best = [l, g] } return [best[0], mean(P[k].test.map(p => -Math.log(best[1](p))))] }
const rows = [], add = (name, tries) => { const o = {}; for (const k in P) o[k] = P[k].test.length && P[k].dev.length ? chosen(tries, k) : [NaN, NaN]; rows.push([name, o]) }
const grams = order => sum.flatMap(c => [.1, .3, .5, .7, .9, 1.5, 2.5].map(d => odds(c, d, order))), key = p => ({ 1: 0, 2: p.ctx.at(-1), 3: (p.ctx.length > 1 ? p.ctx.at(-2) : V) * W + p.ctx.at(-1) })
const g2 = grams(2), g3 = grams(3); add('one word (how common)', grams(1).map(g => p => g(0, p.y))); add('bigram counts', g2.map(g => p => g(key(p)[2], p.y))); add('trigram counts', g3.map(g => p => g(key(p)[3], p.y)))
const memory = g => [.1, .2, .3, .4, .5, .6, .8].flatMap(w => g.map(b => p => { const h = heard(p.ctx), q = b(p); return h.length ? (1 - w) * q + w * h.filter(y => y === p.y).length / h.length : q }))
add('bigram counts + what came after this word before', memory(g2.map(g => p => g(key(p)[2], p.y)))); add('trigram counts + what came after this word before', memory(g3.map(g => p => g(key(p)[3], p.y))))
const EPS = [.01, .02, .03, .05, .08, .12, .2, .3, .4], group = {}
for (const file of files) { const m = read(file), p = new LockPoet(m), memo = new Map(), name = file.split('/').at(-1).replace('.json', ''); if (m.vocab.join() !== D.vocab.join()) throw Error('other words')
  const offer = (ctx, a) => { const k = [ctx.at(-1), ctx.length > 1 ? ctx.at(-2) : V, a < 0 ? V : ctx[a]].join(); if (!memo.has(k)) memo.set(k, p.step(ctx, { at: a }).tie); return memo.get(k) }
  add(name, EPS.map(e => c => { const w = m.attend ? p.flat(c.ctx) : [], s = (w.length ? w : [-1]).map(a => offer(c.ctx, a)); return mean(s.map(o => o.includes(c.y) ? (1 - e) / o.length : e / Math.max(1, V - o.length))) })); (group[name.replace(/\d+$/, '')] ||= []).push(rows.at(-1)[1]) }
const f = x => (x / Math.LN2).toFixed(2), pp = x => Math.exp(x).toFixed(2)
console.log(`${size}: ${V} words | held-out places: ${Object.entries(P).map(([k, p]) => `${k} dev ${p.dev.length}, test ${p.test.length}`).join('; ')} | even guess ${Math.log2(V).toFixed(2)} bits\nbits per word (perplexity)`.concat(''))
for (const [n, o] of rows) console.log(`${n.padEnd(52)}${Object.entries(o).map(([k, [d, t]]) => `${k}: dev ${f(d)} (${pp(d)})  test ${f(t)} (${pp(t)})`).join('   ')}`)
for (const n in group) for (const k in P) { const t = group[n].map(o => o[k][1]), s = [...t].sort((a, b) => a - b), best = group[n].reduce((a, b) => (b.real[0] + b.written[0]) < (a.real[0] + a.written[0]) ? b : a); console.log(`${n}, ${t.length} runs, ${k} test: mean ${f(mean(t))} (${pp(mean(t))}), from ${f(s[0])} to ${f(s.at(-1))} bits; the run chosen on dev ${f(best[k][1])} (${pp(best[k][1])})`) }
