// Where are the bits lost?   node gap.mjs model.json input-of-drum.c
// For every situation of the training list, on the teacher's odds: the teacher itself; the best set of allowed rows this very drum could offer if the units could do anything (found by adding and removing rows while it helps); the machine.
import fs from 'node:fs'
import { DrumPoet } from '../../../src/drumpoet.js'
const m = JSON.parse(fs.readFileSync(process.argv[2])), p = new DrumPoet(m), { V, R } = p, eps = .02, L = fs.readFileSync(process.argv[3], 'utf8').trim().split('\n').slice(1), S = [0, 0, 0, 0]
const chance = rows => { const c = new Array(V).fill(0); let last = rows.lastIndexOf(true) - R; if (!rows.includes(true)) { c[p.stop] = 1; return c } for (let r = 0; r < R; r++) if (rows[r]) { c[m.drumRows[r]] += (r - last) / R; last = r } return c }
const price = (c, T) => { const z = c.filter(q => !q).length; return T.reduce((s, [u, q]) => s - q * Math.log2(c[u] ? (1 - eps) * c[u] : eps / z), 0) }
for (const l of L) { const x = l.split(' ').map(Number), T = []; for (let i = 4; i < x.length; i += 2) T.push([x[i], x[i + 1]]); const w = T.reduce((s, t) => s + t[1], 0), rows = [...p.see(x[0], x[1], x[2]).rows], now = price(chance(rows), T); let best = now
  for (let more = true; more;) { more = false; let b = -1; for (let r = 0; r < R; r++) { rows[r] = !rows[r]; const q = price(chance(rows), T); if (q < best - 1e-9) best = q, b = r; rows[r] = !rows[r] } if (b >= 0) rows[b] = !rows[b], more = true }
  S[0] += w; S[1] -= T.reduce((s, [, q]) => s + q * Math.log2(q / w), 0); S[2] += best; S[3] += now }
console.log(`teacher ${(S[1] / S[0]).toFixed(3)} | this drum with units that can do anything ${(S[2] / S[0]).toFixed(3)} | the machine ${(S[3] / S[0]).toFixed(3)} bits per word`)
