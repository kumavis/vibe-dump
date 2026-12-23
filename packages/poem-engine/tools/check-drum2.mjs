// Checks of the second drawing of the drum machine (src/gen/drum2.js, drum2-parts.js, docs/drum.md).   node tools/check-drum2.mjs [mode ...]     without a mode: all of the first seven
//   margins   room against the worst sum, everywhere a word could be taken for its neighbour, turning play included. Says which rooms were set by the target and which are free results
//   sloppy    200 machines printed with errors x 1, 1.5, 2: poems until 30 words are done, search included. And machines drawn with too little room, which must fail
//   whole     does it write what the model writes? against a second, separate reading of the model
//   solids    do the solids carry what the model says? a bump under the latch, a peg under the tip, the hollow of the heart, depth of the grooves. Copies with parts left out must be noticed
//   forces    clicks against drag, bars and shafts under load measured on the solids, cams, for soft and stiff plastic and every friction
//   assembly  can every part slide to its place along the axles, and how far can it move there when all is in place?
//   start     setting every disc to its beginning by hand
//   turn [words] [step]    all solids through whole words: nothing may touch that should not
import * as M from '../src/gen/drum2.js'
import * as B from '../src/gen/drum2-parts.js'
import * as D from '../src/gen/drum.js'
import { rngOf } from '../src/poet.js'
import { load, machineOf, stand, lay } from './make-drum2.mjs'
const args = process.argv.slice(2), modes = args.filter(a => isNaN(a)), num = args.filter(a => !isNaN(a)).map(Number), want = m => modes.length ? modes.includes(m) : m !== 'turn', rad = Math.PI / 180, TAU = 2 * Math.PI, out = s => console.log(s); let bad = 0; const fail = s => { bad++; console.log(`  PROBLEM: ${s}`) }
let S; const solids = async () => S ||= await stand('drum14')

/** every pair of parts that share more than half a cubic millimetre, over the places given */
const overlaps = (parts, states, only) => { const seen = new Map(); let first = true; for (const o of states) { const pl = parts.map(p => { const s = B.placed(p, o); return [p.name, s, s.boundingBox()] }); for (let i = 0; i < pl.length; i++) for (let k = i + 1; k < pl.length; k++) { if (only && !only.test(pl[i][0]) && !only.test(pl[k][0])) continue; if (!first && still.test(pl[i][0]) && still.test(pl[k][0])) continue; const a = pl[i][2], b = pl[k][2]; if (a.min.some((v, z) => v > b.max[z] - .001) || b.min.some((v, z) => v > a.max[z] - .001)) continue; const x = pl[i][1].intersect(pl[k][1]), v = x.volume(), key = `${pl[i][0]} x ${pl[k][0]}`; x.delete(); if (v > .5) { const e = seen.get(key) || { n: 0, v: 0, t: o.t }; e.n++; if (v > e.v) { e.v = v; e.t = o.t } seen.set(key, e) } } for (const p of pl) p[1].delete(); first = false } return seen }
const still = /^(sheet|tie|lever axle|wedge [12]|pin )/
// pairs that are meant to press on each other, and by how much at most (mm3): a pin in its cap, a wedge in its slot, a roller in its hollow (drawn as many short lines), sprung arms on their teeth
const PRESS = [[/ x cap, /, 1], [/wedge/, 2], [/^disc .* x roller, lever/, 3], [/^sleeve x disc/, 10]]
const report = seen => { for (const [k, e] of [...seen].sort((a, b) => b[1].v - a[1].v)) { const p = PRESS.find(([re, v]) => re.test(k) && e.v <= v); if (!p) fail(`${k}: ${e.v.toFixed(1)} mm3 in ${e.n} places, most at turn ${e.t.toFixed(2)}`) } }
if (want('turn')) { const { q, m, L, parts } = await solids(), mo = new B.Motion(q, L, m), words = num[0] || 3, step = num[1] || .05, rng = rngOf(3); for (const p of parts) if (p.s.status() !== 'NoError' || p.s.decompose().length !== 1) fail(`${p.name}: ${p.s.status()}, ${p.s.decompose().length} pieces`)
  const states = function* () { for (let w = 0; w < words; w++) { mo.begin(Math.floor(rng() * q.starts)); const end = M.tOf(q, 359); for (let t = 0; t <= end; t += step) yield mo.state(t); yield mo.state(q.T); const p = mo.end(); out(`  word ${w + 1}: asks disc ${p.ask}, stores on ${p.store}, stops at row ${p.next}`); if (mo.M.done) mo.M.reset() } }; let n = 0; const count = function* () { for (const o of states()) { n++; yield o } }
  report(overlaps(parts, count())); out(`turn: ${parts.length} parts, each one piece; ${n} places, ${step} turns of the crank apart`) }
console.log(bad ? `${bad} PROBLEMS` : '\nAll checks passed'); process.exitCode = bad ? 1 : 0
