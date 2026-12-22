// Goes through every state the big machine can get into, with every position of the disc, using nothing but its weights. node tools/check-million.mjs
import { MILLION as m, CrankPoet, CrankSim } from '../src/gen/crank.js'
import { LOOSE } from '../src/gen/crank-big.js'
import { rngOf } from '../src/poet.js'
const P = new CrankPoet(m), dot = m.vocab.indexOf('.'), key = s => s.join(), memo = new Map(); let looks = 0, wrong = 0
const after = s => { const o = new Map(); for (const n of m.patterns) { looks++; const w = P.step(s, n).words; if (w.length !== 1) { wrong++; continue } o.set(w[0], (o.get(w[0]) || 0) + 1) } return o }
const count = s => { if (memo.has(key(s))) return memo.get(key(s)); const r = [0, new Set(), 0]; memo.set(key(s), r); for (const v of after(s).keys()) if (v === dot) { r[0]++; r[2] = Math.max(r[2], 1) } else { const q = count(P.next(s, v)); r[0] += q[0]; r[2] = Math.max(r[2], q[2] + 1) } return r }
const start = P.next(P.start, dot), all = count(start), first = count(P.start); console.log(`${memo.size} states, ${looks} looks, ${wrong} without exactly one free word; ${all[0].toLocaleString('en')} different poems of ${all[2]} words with the full stop. The very first poem after building it starts with "${m.vocab[P.step(P.start, m.patterns[5]).words[0]]}" (${first[0].toLocaleString('en')} poems)`)
const rng = rngOf(+process.argv[2] || 4), seen = new Set(); let ok = 0; for (let i = 0; i < 20000; i++) { let s = start, o = []; for (;;) { const v = P.step(s, m.patterns[Math.floor(rng() * 8)]).words[0]; s = P.next(s, v); o.push(m.vocab[v]); if (v === dot) break } if (o[1] === o[7] && o[4] === o[9] && o.length === 11) ok++; seen.add(o.join(' ')); if (i < 6) console.log('  ' + o.join(' ').replaceAll('_', ' ')) } console.log(`20000 poems at random: ${seen.size} different, ${ok} bring back their creature and their weather`)
if (wrong || ok < 20000 || all[0] !== 2 ** 21) process.exitCode = 1
export { m, P, CrankSim, LOOSE }
