// The poem as the chosen mechanisms would write it, slips included.
import { Poet, LockPoet, rngOf } from '../poet.js'
import { ERROR } from './bin.js'
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())
export const poetOf = m => new (m.kind === 'lock' ? LockPoet : Poet)(m)
/** one step with the errors of the adders, memory and chance of this choice */
export function sloppy(poet, ctx, pick, play, rng) {
  const forget = pick.remember === 'window', recall = poet.recall; if (forget) poet.recall = () => -1
  let s = poet.step(ctx, { rng, sprinkle: pick.chance === 'scoop' ? 3 : 0 }); if (forget) poet.recall = recall
  if (poet.m.kind === 'lock') return s
  const e1 = ERROR[pick.add1], e2 = ERROR[pick.add2], m = poet.m, R1 = m.W1.length, R2 = m.W2.length, z = s.z.map(v => v + gauss(rng) * e1(v, R1, play)), y = [...z.map((v, h) => v > m.th[h] - .5 ? 1 : 0), ...m.E[2][s.rec]]
  const balls = m.c.map((_, v) => y.reduce((a, q, i) => a + q * m.W2[i][v], 0)), noisy = balls.map((b, v) => b + m.c[v] + s.extra[v] + gauss(rng) * e2(b, R2, play)), analog = noisy.some(v => Math.abs(v - Math.round(v)) > .2), top = Math.max(...noisy), eps = analog ? .15 : .3, tie = noisy.flatMap((v, i) => v > top - eps ? [i] : [])
  return { ...s, y, balls, L: noisy.map(Math.round), tie, word: tie[Math.floor(rng() * tie.length)] }
}
/** share of words that a fault-free machine with memory could have written too, and share of poems without a single slip */
export function reliability(m, pick, play, n = 160) {
  const poet = poetOf(m), rng = rngOf(21); let words = 0, right = 0, clean = 0; const seen = new Set()
  for (let i = 0; i < n; i++) { const ctx = [poet.V]; let ok = true; while (ctx.length < 26) { const s = sloppy(poet, ctx, pick, play, rng), t = poet.step(ctx, { rng: () => 0, at: poet.m.attend && s.at }).tie; words++; if (t.includes(s.word)) right++; else ok = false; ctx.push(s.word); if (s.word === poet.stop) break } if (ok) { clean++; seen.add(ctx.join()) } }
  return { words: right / words, poems: clean / n, distinct: seen.size / n }
}
