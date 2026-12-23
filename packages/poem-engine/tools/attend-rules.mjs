// How good do the poems stay when a mechanism, and not a person, looks back?   node tools/attend-rules.mjs [poems 20000] [model.json]
// Every rule writes with the weights of the hand-operated machine and is judged by the test of tools/check-attend.mjs: form kept, every recall true.
import fs from 'node:fs'
import { LockPoet, rngOf } from '../src/poet.js'
/** reads a poem of the attention grammar aloud: 'good', 'wrong' (recalls something false) or 'form' */
const A = 'old gray small pale lost quiet'.split(' '), W = 'fox crow moth owl hare wolf frog'.split(' '), B = 'sleeps sings waits falls fades calls burns drifts'.split(' '), J = 'and while but'.split(' ')
export function judge(w) { const said = new Set(); let j = 0, form = true, lie = false, asks = 0, end = false; const tell = (x, y) => { asks++; if (!said.has(x + ' ' + y)) lie = true }
  while (form && !end) { if (j) { if (w[j] === '.') { end = true; form = !!asks; j++; continue } if (w[j] === 'still' && w[j + 1] === 'the' && W.includes(w[j + 2]) && B.includes(w[j + 3])) { tell(w[j + 2], w[j + 3]); j += 4; continue } if (w[j] === 'who' && B.includes(w[j + 1]) && W.includes(w[j + 2]) && w[j + 3] === '.') { tell(w[j + 2], w[j + 1]); j += 3; continue } if (!J.includes(w[j++])) { form = false; continue } }
    if (A.includes(w[j]) && W.includes(w[j + 1]) && B.includes(w[j + 2])) { said.add(w[j + 1] + ' ' + w[j + 2]); j += 3 } else form = false }
  return !form || j !== w.length ? 'form' : lie ? 'wrong' : 'good' }
const last = n => (f, c) => f.filter(i => i >= c.length - 1 - n), any = (f, r) => f[Math.floor(r() * f.length)]
const spin = N => (f, r, c) => { const s = Math.floor(r() * N) + 1; return f.find(i => i >= s) ?? f[0] } // the first match from a chance line of a ring of N lines
export const RULES = { 'any match, evenly (a person)': [any], 'newest match': [f => f.at(-1)], 'oldest match': [f => f[0]], 'first match after a chance line of 24': [spin(24)],
  'newest match, or the oldest, by the toss of a coin': [(f, r) => r() < .5 ? f[0] : f.at(-1)], 'each later match replaces the one before with chance 1/2': [(f, r) => f.reduce((a, b) => r() < .5 ? b : a)],
  ...Object.fromEntries([20, 16, 12, 10, 8, 6, 4].map(n => [`any match among the last ${n} words`, [any, last(n)]])) }
export function play(m, N, [pick, window], seed = 5) { const p = new LockPoet(m), rng = rngOf(seed), c = { good: 0, wrong: 0, form: 0, stuck: 0 }, seen = new Set()
  for (let i = 0; i < N; i++) { const ctx = [p.V]; let stuck = false; while (ctx.length <= 60) { let f = p.flat(ctx); if (window) f = window(f, ctx); const s = p.step(ctx, { rng, at: f.length ? pick(f, rng, ctx) : -1 }); if (!s.tie.length) { stuck = true; break } ctx.push(s.word); if (s.word === p.stop) break }
    const w = ctx.slice(1).map(v => m.vocab[v]); if (stuck) c.stuck++; else { c[judge(w)]++; seen.add(w.join(' ')) } } return { ...c, different: seen.size } }
if (process.argv[1].endsWith('attend-rules.mjs')) { const N = +(process.argv[2] || 20000), m = JSON.parse(fs.readFileSync(process.argv[3] || new URL('../src/models/attention.json', import.meta.url))), pc = x => (100 * x / N).toFixed(1).padStart(6) + ' %'
  console.log(`${N} poems written alone with each rule\n${''.padEnd(58)}    good   false   form   stuck   different`); for (const [n, r] of Object.entries(RULES)) { const q = play(m, N, r); console.log(n.padEnd(56), pc(q.good), pc(q.wrong), pc(q.form), pc(q.stuck), String(q.different).padStart(7)) } }
