// Does the drawn machine write what the model writes?   node machine.mjs model.json [path to drum-machine.js]
// DrumMachine (src/gen/drum-machine.js, from the branch of the mechanism) and DrumPoet get the same places of the chance wheel, text after text: same hidden units, same row, same word, every time.
// Second drawing: node machine.mjs model.json ../../../src/gen/drum2.js. A model that counts from a fixed place (from: 'fixed') gets the start it wants by a chance place worked out for each word; the start itself is not drawn.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { DrumPoet, rngOf } from '../../../src/drumpoet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2])), M = await import(process.argv[3] ? pathToFileURL(path.resolve(process.argv[3])) : '../../../src/gen/drum-machine.js'), size = o => M.machineFor({ o, R: m.drumRows.length, H: m.H, discs: Math.max(1, m.look.discs), kind: m.look.kind === 'after' ? 'after' : 'own' }), drawn = size({}), q = drawn.starts === m.starts ? drawn : size({ starts: m.starts })
if (q !== drawn) console.log(`the drawn chance wheel has ${drawn.starts} places, this model wants ${m.starts}; compared with such a wheel, which nobody has drawn or checked`)
console.log(`machine: ${q.n} places, chance wheel ${q.starts}, ${q.discs} discs | model: ${m.places} places, ${m.starts} starts`); const fixed = m.from === 'fixed'; if (fixed && q.starts !== q.n) throw Error('only for a wheel of as many places as the drum'); let bad = q.n !== m.places || q.starts !== m.starts, words = 0, found = 0, turns = 0; if (bad) console.log('the model was trained for another start')
const p = new DrumPoet(m), X = new M.DrumMachine(q, m), rng = rngOf(8)
for (let poem = 0; poem < 2000; poem++) { X.reset(); const ctx = [p.V]; let row = p.R; for (let i = 0; i < 40; i++) { const j = Math.floor(rng() * q.starts), a = X.word(fixed ? (p.R + Math.floor(j * q.n / q.starts) - row + q.n) % q.n : j), b = p.step(ctx, { row, rng: () => (j + .5) / q.starts }); words++; found += b.found < p.V; turns += q.setTurns ? q.setTurns + a.way / q.perTurn : q.T
  if (a.y + '' !== b.y + '' || a.word !== b.word || (a.next ?? -1) !== b.row) { bad = true; console.log(`FAIL text ${poem} word ${i}: machine ${m.vocab[a.word]} row ${a.next}, model ${m.vocab[b.word]} row ${b.row}`); break } ctx.push(b.word); row = b.row; if (b.word === p.stop) break } }
console.log(`${words} words in 2000 texts, ${found} with a word found: ${bad ? 'DIFFERENT' : 'the same'}; ${(turns / words).toFixed(1)} turns of the crank a word${q.setTurns ? ` if the search stops the crank, ${q.T.toFixed(1)} if every word takes a whole cycle` : ''}`); process.exitCode = bad ? 1 : 0
