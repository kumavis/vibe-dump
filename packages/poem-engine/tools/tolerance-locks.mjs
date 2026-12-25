// Sloppy prints: every bar wobbles sideways, every tooth is a little too fat. Is each word still right?
//   node tools/tolerance-locks.mjs [model.json] [rounds]
import fs from 'node:fs'
import { LOCK as L, pocketRects } from '../src/gen/locks.js'
import { rngOf } from '../src/poet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../src/models/locks.json', import.meta.url))), rounds = +(process.argv[3] || 40), rng = rngOf(11), PK = [0, 1, 2].map(k => pocketRects(L, k))
/** range [lo, hi] a bar may stand in when a tooth (half size t) stands at (u, w) in a pocket of this kind */
function range(kind, u, w, t) { const [hub, lane] = PK[kind], inLane = w - t >= lane[2] - 1e-9 && w + t <= lane[3] + 1e-9
  if (w - t < hub[2] || w + t > hub[3]) return [1, 0] // squeezed between the side walls
  return [u + t - hub[1], u - t - (inLane ? lane[0] : hub[0])] }
const stops = (w, on) => w === 1 ? on : w === 2 ? !on : false, V = m.vocab.length
for (const play of [.1, .2, .25, .3, .4]) for (const fat of [0, .1, .15]) { let wrong = 0, n = 0, jam = 0
  for (let r = 0; r < rounds; r++) { const wob = k => Array.from({ length: k }, () => (rng() * 2 - 1) * play), a = wob(m.e * 3), b = wob(m.H), c = wob(V), t = L.tooth / 2 + fat / 2, [ctx] = m.contexts[Math.floor(rng() * m.contexts.length)], x = ctx.flatMap(w => m.E[w])
    const push = x.map(q => q ? L.stroke - rng() * .2 : rng() * .1)
    const settle = list => { let lo = -9, hi = L.pull; for (const [a, b] of list) { if (a > b) jam++; lo = Math.max(lo, a); hi = Math.min(hi, b) } if (lo > hi + .05) jam++; return hi } // the spring pulls it as far as it goes
    const dB = b.map((side, h) => settle(x.map((_, i) => range(m.W1[i][h], a[i], -L.stroke / 2 + push[i] - side, t))))
    const dC = c.map((side, v) => settle(dB.flatMap((q, h) => m.W2[h][v] ? [range(m.W2[h][v], b[h], -L.stroke / 2 + q - side, t)] : [])))
    const y = m.W1[0].map((_, h) => !x.some((q, i) => stops(m.W1[i][h], q))), f = m.vocab.map((_, v) => !y.some((q, h) => stops(m.W2[h][v], q)))
    f.forEach((q, v) => { n++; if (dC[v] > 1.5 !== q) wrong++ }) }
  console.log(`play ${play.toFixed(2)} mm, teeth ${fat.toFixed(2)} mm too fat: ${wrong} of ${n} words wrong, ${jam} bars jammed`) }
