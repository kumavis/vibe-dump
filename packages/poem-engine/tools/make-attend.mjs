// combs.py output -> a model the generator and the app can use, with as many cards and strips as writing really needs.   node tools/make-attend.mjs combs.json model.json
import fs from 'node:fs'
import { LockPoet, rngOf } from '../src/poet.js'
const c = JSON.parse(fs.readFileSync(process.argv[2])), V = c.vocab.length, n = 20000, rng = rngOf(11)
const m = { kind: 'lock', lang: 'attention', vocab: c.vocab, H: c.H, e: c.e, C: 0, K: new Array(V).fill(0), Q: new Array(V + 1).fill(0), E: c.E, W1: c.W1, W2: c.W2, attend: { ...c.look, lines: 24 }, scores: c.scores }
const p = new LockPoet(m), cards = new Array(V + 1).fill(1), use = Array.from({ length: V }, () => [0, 0, 0, 0, 0, 0]); cards[V] = 3; let fit = 0
for (let i = 0; i < n; i++) { const ctx = [V], steps = []; while (ctx.length < 26) { const q = p.step(ctx, { rng }), t = p.closing(ctx, q.tie); steps.push(q); ctx.push(t.length ? t[Math.floor(rng() * t.length)] : p.stop); if (ctx.at(-1) === p.stop) break }
  const s = new Array(V).fill(0); if (ctx.at(-1) === p.stop && ctx.length <= 26) fit++; for (const w of ctx.slice(1, -1)) s[w]++; s.forEach((k, w) => use[w][Math.min(5, k)]++)
  for (const q of steps) { const k = {}; for (const w of [q.cur, q.prev, q.rec]) if (w < V) { k[w] = (k[w] || 0) + 1; cards[w] = Math.max(cards[w], k[w]) } } }
m.attend.cards = cards; m.attend.strips = use.map((u, w) => { if (m.vocab[w] === '.') return 0; let k = 5, t = 0; while (k > 1 && (t += u[k]) / n < .03) k--; return k }) // enough for 97 poems in 100, word by word; when a strip runs out, pick another word
// what the app says about it; the two older ways of remembering were trained with the same poems, sizes and search time (best of two runs each)
if (c.scores.test) { const pc = v => (100 * v).toFixed(v > .001 && v < .995 ? 0 : 0) + ' %', S = c.scores; m.show = ['fox', 'owl', 'wolf', 'sings', 'falls', 'the']; m.compare = [['No looking back', '0 %', '0 %'], ['A memory I picked by hand: last creature, last verb', '18 %', '0 %'], ['Learned attention', pc(S.test['recall exact']), pc(S.new['recall exact'])]] }
fs.writeFileSync(process.argv[3], JSON.stringify(m)); console.log(`${(100 * fit / n).toFixed(1)} % of poems end within 24 lines; ${cards.reduce((a, b) => a + b)} cards, ${m.attend.strips.reduce((a, b) => a + b)} strips; pins ${m.attend.Q.flat(2).filter(Boolean).length}`)
