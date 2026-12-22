// The crank machine in real shapes: it writes words while every part is built where the simulation says it stands, and the parts must not collide.
// At every step each bar is also tried the wrong way: it must hit a tooth exactly when the arithmetic says it is held.
//   node tools/check-crank.mjs [words] [small|big] [degrees between collision checks] [words to skip]
// The solids are never freed, so the full-size machine runs out of memory after some words: check a long poem in pieces with the last number
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as Ck from '../src/gen/crank.js'
import { rngOf } from '../src/poet.js'
const words = +(process.argv[2] || 3), m = process.argv[3] === 'big' ? Ck.BIG : Ck.TINY, every = +(process.argv[4] || 15), skip = +(process.argv[5] || 0), K = await Module(); K.setup()
const T = toolkit(K), D = Ck.crankDims(m), { L, P, p } = D, s = L.stroke, PARTS = Ck.partsOf(D), poet = new Ck.CrankPoet(m), sim = new Ck.CrankSim(m, { rng: rngOf(3) }), rng = rngOf(8)
let quiet = false, bad = 0, tried = 0, looks = 0; const fail = q => { if (bad++ < 30) console.log('FAIL', q) }, up = (q, z) => q.translate([0, 0, z])
const base = Ck.crankBase(T, D, m), build = Object.fromEntries(PARTS.map(([k, f, z]) => [k, S => up(f(T, D, m, S), D[z])])), step = 360 / (m.patterns.length * Math.max(1, Math.floor(8 / m.patterns.length)))
const now = () => ({ ...Object.fromEntries('ABCDGL'.split('').map(k => [k, Array.from(sim.pos[k])])), spine: { ...sim.spine } }), disc = k => Ck.noiseDisc(T, D, m, k * step).translate([D.xN, D.yN, D.zB])
{ const S = now(); for (const [n, q] of [['base', base], ...PARTS.map(([k]) => [k, build[k](S)]), ['noise disc', disc(0)], ...(D.core ? [] : [['cam disc', Ck.camDisc(T, D)], ['knob', Ck.crankKnob(T)]])]) { const b = q.boundingBox(), z = b.max.map((v, i) => v - b.min[i]), one = q.status() === 'NoError' && q.decompose().length === 1
  if (!one) fail(`${n} is not one clean solid`); console.log(`${n.padEnd(11)}${z.map(v => v.toFixed(0)).join(' x ')} mm, ${(q.volume() / 1000).toFixed(0)} cm3${Math.max(z[0], z[1]) <= 254 ? '' : (z[0] + z[1]) / Math.SQRT2 <= 254 ? '  (corner to corner on a 256 mm bed)' : '  (needs two tiles on a 256 mm bed)'}`) } }
if (!D.core) { const c = Ck.cam(L), q = c.tracks.map(k => [k, Ck.trackLine(D, c, k)]); let least = 99; for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) for (const [x, y] of q[i][1]) for (const [a, b] of q[j][1]) least = Math.min(least, Math.hypot(a - x, b - y) - 4.4)
  console.log(`thinnest wall between two grooves of the cam disc: ${least.toFixed(1)} mm`); if (least < 1.2) fail('grooves of the cam disc run into each other') }
let pat = 0, st = poet.start, out = []; sim.noise = m.patterns[0].map(() => 0)
const look = (a, extra = []) => { if (quiet) return; looks++; const S = now(), list = [['base', base], ...PARTS.map(([k]) => [k, build[k](S)]), ...(D.core ? [] : [['cam disc', Ck.camDisc(T, D, Ck.MOVES, a % 360).translate([D.xc, D.yc, D.zP])]]), ...extra]
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list[i][1].intersect(list[j][1]), v = q.volume(); if (v > .05) { const b = q.boundingBox(); fail(`${a} degrees: ${list[i][0]} x ${list[j][0]} ${v.toFixed(2)} mm3 at ${b.min.map(x => x.toFixed(1))} .. ${b.max.map(x => x.toFixed(1))}`) } } }
/** put all bars of comb k in positions `to`, and see which of them run into the combs `others` */
const probe = (what, k, to, others, expect) => { if (quiet) return; const S = now(), q = T.M.union((k === 'A' && build.N ? ['A', 'N'] : [k]).map(x => build[x]({ ...S, [k]: to }))), o = T.M.union(others.flatMap(x => x === 'A' && build.N ? ['A', 'N'] : [x]).map(x => build[x](S))).intersect(q)
  to.forEach((_, i) => { if (expect[i] === null) return; tried++; const c = k === 'A' || k === 'C' ? [i * p, (i + 1) * p, -400, D.Y + 2] : (y => [-50, D.X + 2, y - p / 2, y + p / 2])(k === 'B' ? (i + .5) * p : k === 'D' ? D.rowD(i) : D.rowG(i)), hit = o.intersect(T.box(...c, 0, 40)).volume() > .15
    if (hit !== expect[i]) fail(`${what}: bar ${k}${i} ${hit ? 'is held' : 'is not held'}, expected the opposite`) }) }
const all = (k, v) => Array.from(sim.pos[k], () => v), half = k => all(k, s / 2) // a latch has a lane at either end, so its wall is met half way
{ // can it be put together? every part goes in from above onto the ones before it; the bars of level A first go down 45 mm further up the board and then slide in
  sim.set(0); const S = now(), done = [['base', base]], order = ['A', 'N', 'lever A', 'B', 'D', 'G', 'L', 'C', 'lever C'].filter(k => build[k]).map(k => [k, build[k](S)]); order.push(['noise disc', disc(0)]); if (!D.core) order.push(['cam disc', Ck.camDisc(T, D).translate([D.xc, D.yc, D.zP])])
  for (const [k, q] of order) { const way = k === 'A' || k === 'N' ? [[45, 14], [45, 7], [45, .3], [30, .3], [20, .3], [10, .3], [4, .3]] : [14, 10, 7, 5, 3, 2, 1, .4].map(z => [0, z]); for (const [y, z] of way) for (const [n, o] of done) { const v = q.translate([0, y, z]).intersect(o).volume(); if (v > .3) fail(`assembly: ${k} meets ${n} (${v.toFixed(1)} mm3) ${z} mm above and ${y} mm beside its place`) } done.push([k, q]) } }
for (let t = 0; t < words; t++) { quiet = t < skip; const N = sim.noise, r = poet.step(st, N), v = r.words[0] ?? m.V, next = poet.next(st, v), turn = a => { for (let b = Math.ceil((sim.angle % 360 + .01) / every) * every; b < a; b += every) { sim.turn(t * 360 + b); look(b, [['noise disc', disc(pat)]]) } sim.turn(t * 360 + a); look(a, [['noise disc', disc(pat)]]) }
  if (r.words.length > 1) fail(`the weights leave ${r.words.length} words free`)
  turn(30); probe('B reads A', 'B', all('B', s), ['A'], r.y.map(q => !q)); turn(60); probe('C reads B', 'C', all('C', s), ['B'], r.free.map(q => !q))
  turn(120); probe('the door holds C', 'C', half('C'), ['L'], all('C', true)); turn(150); probe('the gates hold A', 'A', half('A'), ['G'], all('A', true))
  turn(180); probe('G reads C', 'G', all('G', s).map((x, i) => i ? x : L.pull), ['C'], P.regs.map(g => !g.set.has(v))); probe('open gates', 'A', half('A'), ['G'], P.cols.map(c => c.reg > 0 && !P.regs[c.reg].set.has(v)))
  const q = Math.floor(rng() * m.patterns.length); look(180, [['noise disc', disc((pat + q) / 2 + .25)]]); pat = q; sim.noise = m.patterns[pat]
  turn(210); probe('D reads C', 'D', all('D', s), ['C'], m.E[v].map(b => !!b)); const x = poet.inputs(next, sim.noise)
  turn(240); probe('A copies D', 'A', half('A'), ['D'], P.cols.map((c, i) => c.reg < 0 || !P.regs[c.reg].set.has(v) ? null : !x[i])); turn(270); probe('the gates hold the copy', 'A', half('A'), ['G'], all('A', true))
  turn(360); if (sim.bit('A').join() !== x.join()) fail(`after word ${t + 1} the registers hold ${sim.bit('A').join('')} instead of ${x.join('')}`); st = next; out.push(m.vocab[v]) }
if (sim.jams.length) fail(sim.jams[0])
console.log(`wrote: ${out.join(' ')}\n${tried} bars tried, ${looks} positions of the whole machine checked for collisions: ${bad ? bad + ' PROBLEMS' : 'All checks passed'}`); process.exitCode = bad ? 1 : 0
