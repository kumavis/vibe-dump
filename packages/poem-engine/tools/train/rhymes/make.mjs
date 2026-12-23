// learn.py output -> a model for LockPoet, the app and the generator, with as many cards and strips as writing needs.   node make.mjs learned.json model.json [title]
import fs from 'node:fs'
import { LockPoet, rngOf } from '../../../src/poet.js'
const c = JSON.parse(fs.readFileSync(process.argv[2])), V = c.vocab.length, n = 20000, rng = rngOf(11), lines = 32
const m = { kind: 'lock', lang: process.argv[4] || 'rhymes', vocab: c.vocab, H: c.H, e: c.e, C: 0, K: new Array(V).fill(0), Q: new Array(V + 1).fill(0), E: c.E, W1: c.W1, W2: c.W2, ...c.look && { attend: { ...c.look, lines } } }
if (m.attend) { const p = new LockPoet(m), cards = new Array(V + 1).fill(1), use = Array.from({ length: V }, () => [0, 0, 0, 0, 0, 0]); cards[V] = 3
  for (let i = 0; i < n; i++) { const ctx = [V]; while (ctx.length <= lines) { const q = p.step(ctx, { rng }), t = p.closing(ctx, q.tie), k = {}; for (const w of [q.cur, q.prev, q.rec]) if (w < V) { k[w] = (k[w] || 0) + 1; cards[w] = Math.max(cards[w], k[w]) } if (!t.length) break; ctx.push(t[Math.floor(rng() * t.length)]); if (ctx.at(-1) === p.stop) break }
    const s = new Array(V).fill(0); for (const w of ctx.slice(1)) if (w !== p.stop) s[w]++; s.forEach((k, w) => use[w][Math.min(5, k)]++) }
  m.attend.cards = cards; m.attend.strips = use.map((u, w) => { if (m.vocab[w] === '.') return 0; let k = 5, t = 0; while (k > 1 && (t += u[k]) / n < .03) k--; return k }); console.log(`${cards.reduce((a, b) => a + b)} cards, ${m.attend.strips.reduce((a, b) => a + b)} strips`) }
fs.writeFileSync(process.argv[3], JSON.stringify(m))
