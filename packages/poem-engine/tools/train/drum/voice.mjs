// How dull is a drum of the made-up tales? What the count of different poems does not show.   node voice.mjs model.json ... [--n 20000]
// statements: how many of all (adjective, creature, verb) the drum has words for are ever told, and how many even ones that is worth (exp of the entropy); pairs: the same for (creature, verb); how many statements a poem has; the commonest poem; how many of 100 poems in a row are different (mean of 200 tries)
import fs from 'node:fs'
import { DrumPoet, rngOf } from '../../../src/drumpoet.js'
const at = process.argv.indexOf('--n'), N = at < 0 ? 20000 : +process.argv.splice(at, 2)[1]
const A = 'old gray small pale lost quiet'.split(' '), W = 'fox crow moth owl hare wolf frog'.split(' '), B = 'sleeps sings waits falls fades calls burns drifts'.split(' '), pc = x => (100 * x).toFixed(1) + ' %', add = (o, k) => o.set(k, (o.get(k) || 0) + 1)
for (const f of process.argv.slice(2)) { const m = JSON.parse(fs.readFileSync(f)), p = new DrumPoet(m), rng = rngOf(5), [a, w, b] = [A, W, B].map(l => l.filter(x => m.drumRows.includes(m.vocab.indexOf(x))).length), told = new Map(), pairs = new Set(), poems = new Map(), long = [0, 0, 0, 0]; let n = 0
  const write = () => p.write({ rng }, 60).words
  for (let i = 0; i < N; i++) { const t = write(); let k = 0; t.forEach((x, j) => { if (A.includes(x) && W.includes(t[j + 1]) && B.includes(t[j + 2])) { add(told, t.slice(j, j + 3).join(' ')); pairs.add(t[j + 1] + ' ' + t[j + 2]); k++; n++ } }); long[Math.min(k, 4) - 1]++; add(poems, t.join(' ')) }
  const worth = Math.exp(-[...told.values()].reduce((s, x) => s + x / n * Math.log(x / n), 0)), top = [...poems].sort((x, y) => y[1] - x[1])[0]; let d = 0
  for (let i = 0; i < 200; i++) { const s = new Set(); for (let j = 0; j < 100; j++) s.add(write().join(' ')); d += s.size / 200 }
  console.log(`${f.split('/').at(-1)}: ${a} adjectives, ${w} creatures, ${b} verbs | ${told.size} of ${a * w * b} statements told, worth ${worth.toFixed(0)} even ones; ${pairs.size} of ${w * b} pairs | poems with 1, 2, 3, more statements: ${long.map(x => (100 * x / N).toFixed(0)).join(', ')} % | commonest poem ${pc(top[1] / N)}: ${top[0]} | ${d.toFixed(1)} of 100 poems are different`) }
