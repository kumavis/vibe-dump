// A second throw of the printing errors of the second drawing (src/gen/drum2.js), written by its reviewer; docs/drum-review2.md.   node tools/review2-errors.mjs [machines, else 200] [model]
// Same decisions as sloppy2(), other rules for what moves together:
//   shape   how wide or fat something is (edges, corners, fat walls, tips, nubs): half of its spread is one number for the whole machine, one printer with one setting; half its own, once
//   place   where something stands (bearings, seams, stops, sag, a bent bar): once per machine, each its own
//   play    load and weight take a joint mostly the same way: 0.7 of the spread is thrown once per machine, 0.3 anew at every move. Shares are of the variance, so every term spreads as much as in the design, only not alone
//   crumb   anew at every move
// "missing" adds what I found in no sum: see MISSING and SAG.
import * as M from '../src/gen/drum2.js'
import { DRAWN, fit, load, machineOf } from './make-drum2.mjs'
import { rngOf } from '../src/poet.js'
const N = +process.argv[2] || 200, m = fit(load(/review2-errors/.test(process.argv[1]) && process.argv[3] || DRAWN)), q = machineOf(m), d = q.d, S = q.st, half = Math.PI / q.n, sum = l => l.reduce((s, [, v]) => s + v, 0)
/** in no sum of the design. mm at the tip of a feeler; the first three are drawn plays or drawn joints, the last two are guesses for an ordinary printer */
const MISSING = { along: [['play of the hub on its square axles, sideways', .2], ['place of the hinge: half lap between two pieces of a sheet', .18], ['place of a tall hub: printer out of square, .1 mm in 100', .2]],
  line: [['play of the hub on its square axles, up and down', .2], ['place of the hinge: half lap between two pieces of a sheet', .18]],
  aside: [['place: carriage printed lying shrinks, the rings printed standing do not: .2 % of 88 mm', .18]],
  nub: [['play of the hub on its square axles', .2]], heart: [['place: the thin web of the cam roller leans', .3]] }
/** what decides the bits themselves: is a feeler pushed past the middle, does it stay there, is it pushed back? In neither simulation of the design */
const BITS = M.margins2(q).filter(r => /pushed feeler|left alone|^reset|clears the input/.test(r.name))
/** the lift cam hangs 70 mm beyond the last bearing of its shaft: play and bending there let the carriage stand up to this much lower (tools/review2.mjs sag) */
const SAG = .97
const kind = n => /crumb|quite/.test(n) ? 'crumb' : /play|askew|locked|pushed|on its edge|hinge/.test(n) ? 'play' : /edge|corner|fat|tip|nub|walls|width|tooth|rim|wedge|height/.test(n) ? 'shape' : 'place'
function machine(k, rng, more, without) { const u = () => 2 * rng() - 1, printer = u(), add = n => more ? MISSING[n] || [] : [], T = list => { const t = list.map(([n, v]) => { const w = kind(n); return { w, v: n === without ? 0 : v * k, own: u() } }); return () => t.reduce((s, { w, v, own }) => s + v * (w === 'crumb' ? u() : w === 'shape' ? .71 * printer + .71 * own : w === 'play' ? .84 * own + .55 * u() : own), 0) }
  const H = q.H, each = list => Array.from({ length: H }, () => T(list)), of = re => l => l.filter(([n]) => re.test(n)), not = re => l => l.filter(([n]) => !re.test(n)), single = /^blade in its slot|^feeler|^its two walls|^edges|^ring on its hub|^tip of|^walls$|^segment|^nub|^height/ // terms that belong to one feeler or ring; all others are shared by the row
  const parts = list => { const own = each(of(single)(list)), all = T(not(single)(list)); return () => { const a = all(); return own.map(f => a + f()) } }
  const levers = Array.from({ length: q.discs + 3 }, () => T([...S.heart, ...add('heart')])), clicks = levers.map(() => T(S.click)), codes = levers.map(() => [T(S.code), T(S.code), T(S.side), T(S.side)])
  return { levers, clicks, codes, lock: T(S.lock), sleeve: T(S.sleeve), gears: T(S.gears), nub: parts([...S.nub, ...add('nub')]), lookAside: parts(d.stacks.aside), along: parts([...d.stacks.along, ...add('along')]), aside: parts([...d.stacks.aside, ['hub along its axle, more play', .8], ...add('aside')]), line: parts([...S.line, ...add('line')]), bits: BITS.map(r => ({ ...r, low: more && /past the middle/.test(r.name) ? SAG * Math.min(1, .5 + .5 * rng()) : 0, f: Array.from({ length: H }, () => T(r.stack)) })) } }
/** line: the first line of the search lies this many mm lower than drawn. without: name of a term that counts nothing (tools/review3.mjs tail) */
export function write(k, rng, more, words = 30, { line: lower = 0, without = null } = {}) { const e = machine(k, rng, more, without), X = new M.DrumMachine(q, m), rows = M.wordRows2(q, m), wide = (d.tip + d.pegY) / 2 - d.slack / 2, room = M.notch(q).room, look = M.lookRoom(q), pitch = 2 * Math.PI * q.codeR / q.n
  for (let w = 0, line = 0; w < words; w++, line++) { if (X.done || line > 30) { X.reset(); line = 0 } const p = X.plan(Math.floor(rng() * q.starts))
    const slip = (i, writes) => Math.abs(e.levers[i]() / q.valley + (writes ? e.lock() : e.clicks[i]() / q.sleeve)) > (writes ? half : room)
    if (slip(0, 1) || slip(1, 1) || p.store && slip(2 + p.store, 1)) return 'a disc is written one row off'; if (slip(2 + p.ask) || slip(1) || slip(0)) return 'a disc is read one row off'
    for (let i = 0; i <= q.discs; i++) for (const c of [0, 1]) { const h = e.codes[2 + i][c](), s = Math.abs(e.codes[2 + i][2 + c]()), no = x => M.codeLift(q, x - s) + h > 2; if (M.codeLift(q, s) - 2 + h < 0 || no(q.apart) || no(q.clear) || no(pitch - q.apart - q.clear)) return 'a latch takes the wrong disc' }
    for (const b of e.bits) for (const f of b.f) if (f() + b.low > b.room) return 'a feeler is not pushed over or not pushed back'
    for (let r = 0; r < 3; r++) { const turn = (e.lock() + e.sleeve()) * q.R1 + e.gears() * q.R1 / q.gearR, own = e.nub(), side = e.lookAside(); for (let h = 0; h < q.H; h++) { const y = Math.abs(turn + own[h]), x = Math.abs(side[h]); if (y > look) return 'the next row of the look-up drum touches a nub'; if (y > (d.pegZ + q.pegW) / 2 - d.land || x > (d.thick + d.pegX) / 2 - d.land || x > d.sub - (d.thick + d.pegX) / 2) return 'a peg of the look-up drum misses its nub' } }
    let got = null, stop = false; for (let i = 0; i < q.n && got == null; i++) { const row = (Math.ceil(p.from - 1e-9) + i) % q.n, a = e.along(), s = e.aside(), up = e.line(); let l = -d.df + Math.max(...up); for (let h = 0; h < q.H; h++) for (const dr of [-1, 0, 1]) for (const b of [0, 1]) { const at = (row + dr + q.n) % q.n, peg = rows[at][h][b]; if (!peg) continue; const gap = Math.abs(dr * d.row + (b - p.y[h]) * d.s - a[h]) - wide; if (dr === 0 && b === p.y[h] ? gap < -d.land && Math.abs(s[h]) < (d.thick + q.wideX) / 2 - d.land : gap < 0) l = Math.max(l, d.levels[peg === 2 ? 0 : 1] + up[h]) } if (l < d.at1 - lower) { got = row; stop = l > d.at2 } }
    if (got != null && !X.free(got, p.y)) return 'it stops at a forbidden word'; if (got !== (p.next ?? null)) return got == null ? 'no word found though one is allowed' : 'it passes an allowed word'; if (got != null && stop !== (X.wordAt(got) === X.full)) return 'full stop and word are confused'
    X.word(p.j); if (p.word === X.full) line = 99 }
  return null }
export const NAMES = [...new Set([S.heart, S.lock, S.click, S.code, S.side, S.sleeve, S.gears, S.nub, S.line, d.stacks.along, d.stacks.aside, ...BITS.map(r => r.stack)].flat().map(t => t[0]))]
if (/review2-errors/.test(process.argv[1])) {
for (const [name, more] of [['sums as designed, my grouping', false], ['with the terms I miss', true]]) { console.log(`${name}: of ${N} machines, how many write a wrong word within 30`); for (const k of [1, 1.5, 2, 2.5, 3]) { const why = {}; let c = 0; for (let i = 0; i < N; i++) { const r = write(k, rngOf(900 + i), more); if (r) { c++; why[r] = (why[r] || 0) + 1 } } console.log(`  errors x ${k}: ${c}   ${Object.entries(why).map(([a, b]) => `${a} ${b}`).join(', ')}`) } }
console.log('\nworst sums with the missing terms (mm): ' + Object.entries({ along: d.stacks.along, line: S.line, nub: S.nub, heart: S.heart }).map(([n, l]) => `${n} ${sum(l).toFixed(2)} -> ${(sum(l) + sum(MISSING[n])).toFixed(2)}`).join(', '))
}
