// Does the app's own LockPoet offer the words that the trainer says this model offers? And what does it write?  node check-offers.mjs model.json [lines]
import fs from 'node:fs'
import { LockPoet, rngOf } from '../../../src/poet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2])), p = new LockPoet(m), V = m.vocab.length, rng = rngOf(1); let bad = 0
for (const [[c, b], want] of m.contexts) { const got = p.step(b === V ? (c === V ? [V] : [V, c]) : [V, b, c]).tie; if (got.join() !== want.join()) bad++ }
console.log(`${m.contexts.length} situations, ${bad} differ from the trainer`)
for (let i = 0; i < +(process.argv[3] || 5); i++) console.log('  ' + p.write({ rng }).words.join(' ')); process.exitCode = bad ? 1 : 0
