// The crank of crank.js with the sizes of the second cell: the same simulation, but every bar has a hard stop at both ends, and the latches are drawn with room.
//   node tools/sim-crank2.mjs [machines 20] [words 10]      small machine, 4 words
// Only motion. No board, no levers, no cam disc has been drawn for these sizes.
import * as Ck from '../src/gen/crank.js'
import { CELL2 as c } from '../src/gen/cell2.js'
import { rngOf } from '../src/poet.js'
/** stroke: the same for every comb. thin: latch teeth. c1..c4: the room around them, see crank.js */
export const LATCH2 = { stroke: c.sB, pull: c.pullB, tooth: 2 * c.tooth, slack: c.gB, over: 1.4, back: 3, thin: 1.8, mid: c.sB / 2, c1: 2.8, c4: 4.6, c2: 4.6, c3: 2.8, bar: c.wB }
class Hard extends Ck.CrankSim { range(k, i) { const r = super.range(k, i); return k === 'L' || (k === 'G' && i === 0) ? r : [Math.min(this.pos[k][i], Math.max(r[0], 0)), Math.max(this.pos[k][i], Math.min(r[1], this.L.stroke))] } }
export function drive(m, o, seed, n) { const rng = rngOf(seed * 77 + 1), S = new Hard(m, { ...o, L: { ...LATCH2, ...o.L }, rng: rngOf(seed * 13 + 5) }), Q = new Ck.CrankPoet(m), out = []; let st = Q.start, noise = m.patterns[0].map(() => 0)
  for (let t = 0; t < n; t++) { const a = t * 360, r = Q.step(st, noise); S.turn(a + 60, 2); const got = S.bit('C').flatMap((x, i) => x ? [i] : []); if (got.join() !== r.words.join()) return { ok: false, why: S.jams[0] || `word ${t + 1}: ${got.map(v => m.vocab[v])} instead of ${r.words.map(v => m.vocab[v])}`, out }
    const v = r.words.length ? r.words[0] : m.V; noise = m.patterns[Math.floor(rng() * m.patterns.length)]; S.turn(a + 180, 2); S.noise = noise; S.turn(a + 360, 2); st = Q.next(st, v); out.push(m.vocab[v]); if (S.jams.length) return { ok: false, why: S.jams[0], out }
    if (S.bit('A').join() !== Q.inputs(st, noise).join()) return { ok: false, why: `after word ${t + 1} the registers hold ${S.bit('A').join('')} instead of ${Q.inputs(st, noise).join('')}`, out } }
  return { ok: true, out } }
const many = (o, runs, n) => { let bad = 0, why = ''; for (let i = 0; i < runs; i++) { const r = drive(Ck.TINY, o, i, n); if (!r.ok) { bad++; why ||= r.why } } return `${bad} of ${runs} wrong${why ? '   e.g. ' + why : ''}` }
if (import.meta.url === `file://${process.argv[1]}`) { const runs = +(process.argv[2] || 20), n = +(process.argv[3] || 10), L = { ...Ck.CRANK, ...LATCH2 }
  console.log(`latch walls: ${(L.stroke - L.thin - L.c1 - L.c4).toFixed(1)} mm (was 0.7), latch teeth ${L.thin} mm (was 0.9), stroke ${L.stroke} mm`); console.log(drive(Ck.TINY, {}, 1, 12).out.join(' '))
  for (const mu of [.3, .5]) for (const [play, fat] of [[0, 0], [.4, 0], [.7, .1], [1, .2], [1.4, .3], [1.8, .4]]) console.log(`sideways ${play} mm each way, teeth ${fat} mm too fat, friction ${mu}, springs 0.15 short: ${many({ play, fat, mu, lag: .15 }, runs, n)}`)
  const o = { play: .7, fat: .1, mu: .3, lag: .15 }; for (const k of 'BCLGDA') { const lim = [-1, 1].map(s => { let d = 0; while (d < 30 && many({ ...o, late: { [k]: s * (d + 3) } }, 3, 8).startsWith('0')) d += 3; return d }); console.log(`cam track ${k}: right from ${lim[0]} degrees early to ${lim[1]} late`) } }
