// Can the machine get into a state where no row is allowed? Then the search would go round for ever.   node states.mjs model.json ... [--n 20000] [--max 60]
// 1. counted in poems written by the model; 2. exactly: every state (newest word, the one before, all discs) that can be reached from the beginning, whatever the chance does
import fs from 'node:fs'
import { DrumPoet, rngOf } from '../../../src/drumpoet.js'
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : +process.argv.splice(i, 2)[1] }, N = opt('n', 20000), MAX = opt('max', 60)
export function reach(m) { const p = new DrumPoet(m), { V } = p, L = m.look, first = [V, V, ...Array(L.discs + 1).fill(V)], seen = new Map([[first.join(), first]]), dead = []
  for (const s of seen.values()) { const [a, b, ...disc] = s, f = L.kind !== 'none' && a < V && L.asks[a] ? disc[L.asks[a]] : V, after = [...disc], key = L.kind === 'own' ? a : b; if (L.kind !== 'none' && a < V && key < V && L.stores[key]) after[L.stores[key]] = a
    const e = p.see(a, b, f); if (e.none) { dead.push([a, b, f]); continue } for (const w of new Set(m.drumRows.filter((_, r) => e.rows[r]))) if (w !== p.stop) { const t = [w, a, ...after], k = t.join(); if (!seen.has(k)) seen.set(k, t) } }
  return { states: seen.size, dead } }
if (import.meta.url.endsWith(process.argv[1].split('/').at(-1))) for (const f of process.argv.slice(2)) { const m = JSON.parse(fs.readFileSync(f)), p = new DrumPoet(m), rng = rngOf(5), name = w => m.vocab[w] ?? '-'; let words = 0, none = 0, texts = 0, end = 0, most = 0
  for (let i = 0; i < N; i++) { const t = p.write({ rng }, MAX); const k = t.steps.filter(s => s.none).length; words += t.steps.length; none += k; texts += k > 0; end += !k && t.words.at(-1) === '.'; for (const s of t.steps) if (!s.none) most = Math.max(most, s.read) }
  const r = reach(m); console.log(`${f.split('/').at(-1)}: full stop on ${m.drumRows.filter(w => w === p.stop).length} rows | ${N} poems, ${words} words: no row allowed ${none} times, in ${texts} poems; ${end} end with a full stop from a row; longest search ${most} places | of ${r.states} states that can be reached at all, ${r.dead.length} have no allowed row${r.dead.length ? ': ' + r.dead.slice(0, 5).map(d => d.map(name).join(' < ')).join('; ') : ''} | no row at all: ${m.vocab.filter((_, w) => !m.drumRows.includes(w)).join(' ') || '-'}`) }
