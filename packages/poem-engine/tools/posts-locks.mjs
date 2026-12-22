// The little posts between the bars of comb B take the pull of every word bar that is blocked. How hard is that on them?
import fs from 'node:fs'
import { LOCK as L, lockDims } from '../src/gen/locks.js'
const m = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../src/models/locks.json', import.meta.url))), D = lockDims(m), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
const width = L.pitch - L.bar - .5, high = D.zC - D.zB, posts = Math.max(D.R, D.V) + 1; let most = 0
for (const [c] of m.contexts) { const x = c.flatMap(w => m.E[w]), y = Array.from({ length: D.H }, (_, h) => !x.some((q, i) => stops(m.W1[i][h], q))), load = new Array(D.H).fill(0)
  for (let v = 0; v < D.V; v++) { const by = y.flatMap((q, h) => stops(m.W2[h][v], q) ? [h] : []); by.forEach(h => { load[h] += 1 / Math.min(2, by.length) }) } most = Math.max(most, ...load) } // a bar leans on two teeth at best
for (const [name, F, strong] of [['PLA', 1.02, 30], ['PETG', .68, 25]]) { const per = most * F / posts * 1.5, s = per * high * .75 / (width ** 3 / 6); console.log(`${name}: at most ${most.toFixed(1)} blocked bars pull on one hidden bar, ${per.toFixed(2)} N on the busiest of ${posts} posts, ${s.toFixed(0)} MPa where layers part near ${strong} MPa`) }
