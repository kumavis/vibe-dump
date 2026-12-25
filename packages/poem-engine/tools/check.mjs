// Puts the whole machine together in software and looks for parts that would collide, in every position they move through.
//   node tools/check.mjs [model.json] [balls|wheels] [balls|wheels] [keys|drums]
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import Module from 'manifold-3d'
import { build } from '../src/gen/machine.js'
import { keySeat } from '../src/gen/parts.js'
const kinds = [process.argv[3] || 'balls', process.argv[4] || 'balls'], entry = process.argv[5] || 'keys', jobs = ['0,1,2', '3,4,5,6', '7,8,9', 'pockets']
if (!process.argv[6]) { // four processes side by side
  const codes = await Promise.all(jobs.map(j => new Promise(r => spawn(process.execPath, [process.argv[1], process.argv[2] || '', ...kinds, entry, j], { stdio: 'inherit' }).on('exit', r))))
  console.log(codes.some(Boolean) ? 'PROBLEMS FOUND' : `All checks passed: ${kinds}, ${entry}`); process.exit(codes.some(Boolean) ? 1 : 0)
}
const job = process.argv[6], K = await Module(); K.setup()
const file = process.argv[2] || new URL('../src/models/starter.json', import.meta.url), model = JSON.parse(fs.readFileSync(file))
const A = build(K, model, {}, kinds, { entry }), { P, parts, W1L, W2L, D1, D2 } = A, L = { 1: W1L, 2: W2L }, D = { 1: D1, 2: D2 }
let bad = 0; const fail = s => { bad++; console.log('FAIL', s) }
// 1. printability
for (const p of parts) { const b = p.solid.boundingBox(), s = b.max.map((v, i) => v - b.min[i]), f = p.lay === 'y' ? [s[0], s[2]] : [s[0], s[1]]
  if (p.solid.status() !== 'NoError' || p.solid.decompose().length !== 1) fail(`${p.id}: ${p.solid.status()}, ${p.solid.decompose().length} pieces`)
  if (Math.max(...f) > P.bed - 2 && (f[0] + f[1]) / Math.SQRT2 > P.bed - 4 || // long thin parts lie across the corner
    (p.lay === 'y' ? s[1] : s[2]) > 250) fail(`${p.id}: ${s.map(v => v.toFixed(0))} does not fit the bed`) }
// 2. collisions. A position is a function (part) -> shift in the part's layer frame
const dir = (n, v) => { const m = L[n]; return [0, 1, 2].map(r => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2]) }
const rides = p => p.move === 'carriage' || p.move === 'wheel'
const states = {
  'at rest, open': () => null,
  'gates closed': p => p.move === 'gate' ? [-P.half, 0, 0] : null,
  'all selectors pushed closed': p => p.move === 'selector' || p.move === 'comb' ? [0, -P.travel, 0] : null,
  'combs pushed, selectors blocked': p => p.move === 'comb' ? [0, -P.travel, 0] : null,
  'shoes half way': p => p.move === 'shoe' ? [100, 0, 0] : null,
  'shoes at the end': p => p.move === 'shoe' ? [D[p.layer].X + P.porch - 2, 0, 0] : null,
  'bias plates pulled': p => p.move === 'bias' ? [-6.5, 0, 0] : null,
  'carriages parked': p => rides(p) ? [D[p.layer].park - A.Q.start, 0, 0] : null,
  'carriages parked, all bars closed': p => rides(p) ? [D[p.layer].park - A.Q.start, 0, 0] : p.move === 'selector' || p.move === 'comb' ? [0, -P.travel, 0] : null,
  'carriages half way, all bars closed': p => rides(p) ? [80, 0, 0] : p.move === 'selector' || p.move === 'comb' ? [0, -P.travel, 0] : null,
}
const skip = new Set(['peg', 'longpeg', 'pin']), wheels = kinds.includes('wheels')
for (const [k, [name, f]] of Object.entries(states).entries()) { if (!job.split(',').includes('' + k) || k > 6 && !wheels) continue
  const all = parts.flatMap(p => p.place.map((m, i) => { let s = p.solid; const v = f(p)
    if (p.move === 'wheel' && k > 6) { const n = Math.round((k - 6) * 3.3 + p.lane) % 12; s = s.rotate([0, n * 30, 0]) } // any whole number of clicks
    s = s.transform(m); if (v) s = s.translate(dir(p.layer, v)); return { id: p.id + (p.place.length > 1 ? '#' + i : ''), base: p.id, s, b: s.boundingBox(), moved: !!v, group: p.group } }))
  let n = 0
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]
    if (name !== 'at rest, open' && !a.moved && !b.moved && !(k === 7 && [a.base, b.base].includes('finish'))) continue
    if ([0, 1, 2].some(k => a.b.max[k] <= b.b.min[k] || b.b.max[k] <= a.b.min[k])) continue
    if (skip.has(a.base) && skip.has(b.base) || [a.base, b.base].includes('pin') && k < 7 || [a.base, b.base].includes('pin') && k === 9) continue
    if (a.base === 'finish' || b.base === 'finish') { if (k < 7 || k === 9) continue }
    if (k > 6 && [a, b].some(q => q.base.startsWith('wheel1')) && [a, b].some(q => /^(bar|selector)2/.test(q.base))) continue // meant to touch: read in part 4
    if ([a, b].some(q => q.base.startsWith('drum')) && [a, b].some(q => /^(bar|selector)1/.test(q.base) && q.moved)) continue // meant to touch: read in part 5
    const v = a.s.intersect(b.s).volume(); n++
    const bar = x => /^(selector|bar)/.test(x), spring = (a.base.startsWith('comb') && bar(b.base)) || (b.base.startsWith('comb') && bar(a.base))
    if (v > (spring ? 4 : .02)) { const q = a.s.intersect(b.s).boundingBox(); fail(`${name}: ${a.id} x ${b.id} overlap ${v.toFixed(2)} mm3 at ${q.min.map(x => x.toFixed(1))} .. ${q.max.map(x => x.toFixed(1))}`) } }
  console.log(`${name}: ${n} close pairs looked at`)
}
// 3. every pocket, as a ball would find it
if (job !== 'pockets') process.exit(bad ? 1 : 0)
const Lw = kinds.map((k, i) => k === 'balls' ? i + 1 : 0).filter(Boolean), K2 = A.T, r = P.ball / 2 - .02
for (const n of Lw) { const get = id => parts.find(p => p.id === id + n).solid, d = D[n], W1r = model.W1.map(x => x.map((_, j) => x[A.lane1(j)])), W = n === 1 ? [...W1r.slice(0, A.e01), ...Array.from({ length: A.gap1 }, () => Array(A.H).fill(0)), ...W1r.slice(A.e01)] : [...model.W2.slice(0, A.H), ...Array.from({ length: A.gap }, () => Array(A.V).fill(0)), ...model.W2.slice(A.H)]
  const plate = get('weights').translate([0, 0, P.zPlate]), gate = get('gate').translate([0, 0, P.zRib + .02]), sel = get('selector'), blk = get('block'), sheetUnion = a => K2.M.union(a)
  const col = (z0, z1, dx = 0, dy = 0) => (i, j) => K2.M.cylinder(z1 - z0, r, r, 16).translate([(i + .5) * P.pitch + dx, (j + .5) * P.pitch + dy, z0])
  const hits = (solid, f, cells) => sheetUnion(cells.map(([i, j]) => f(i, j))).intersect(solid).volume()
  const cells = W.flatMap((row, i) => row.map((w, j) => [i, j, w])), on = cells.filter(c => c[2]), off = cells.filter(c => !c[2])
  const c = (what, ok) => ok ? console.log(`layer ${n}: ${what}`) : fail(`layer ${n}: ${what}`)
  c(`${on.length} pockets take a ball`, hits(plate, col(P.zPlate, P.zTop), on) < .01)
  c(`${off.length} zeros do not`, off.every(q => col(P.zPlate, P.zTop)(...q).intersect(plate).volume() > 60))
  c('open gate lets every ball through', hits(gate, col(P.zRib - 1, P.zPlate), cells) < .01)
  c('closed gate stops every ball', cells.every(q => col(P.zRib - 1, P.zPlate)(...q).intersect(gate.translate([-P.half, 0, 0])).volume() > 5))
  const row = Array.from({ length: d.L }, (_, j) => [0, j]), s0 = sel.translate([P.half, 0, .15])
  for (const stop of [0, .75, P.over]) c(`a selector that stops ${stop} mm early is open`, hits(s0.translate([0, -stop, 0]), col(-1, 4), row) < .01)
  for (const y of [-.3, 0, .3]) c(`a closed selector stops every ball (${y} mm off centre)`, row.every(q => col(-1, 4, 0, y)(...q).intersect(s0.translate([0, -P.travel, 0])).volume() > 5))
  c('every ball reaches its lane', hits(blk, col(-5.5 + r * 0 + 0, P.zPlate), cells) < .01)
}
// 4. thresholds: with t balls in a column the tail is stopped exactly when t >= threshold
const barOf = h => parts.find(p => p.move === 'selector' && p.layer === 2 && p.rows.includes(h)), tailOf = h => { const p = barOf(h); return p.solid.transform(p.place[p.rows.indexOf(h)]).translate([0, -P.travel, 0]) }
let tested = 0
if (kinds[0] === 'balls') { const nub = parts.find(p => p.id === 'bias1'), Bz = nub.solid.transform(nub.place[0])
for (let h = 0; h < A.H; h++) { const x = (h + .5) * P.pitch, floor = A.floor1[A.lane1(h)] + A.z1, tail = tailOf(h), t = model.th[h]
  for (const k of [Math.max(0, t - 1), t, t + 1]) for (const e of [-.06, 0, .06]) { // each ball adds a little less or more than expected
    const zs = Array.from({ length: k }, (_, i) => floor + P.column(i + 1) + i * e), y = P.sense - (D2.ext || 0) - P.real / 2 - .35
    const solids = zs.filter(z => Math.abs(z - A.zs) < 6).map(z => K2.M.sphere(P.real / 2, 24).translate([x, y, z])), hit = (solids.length ? K2.M.union(solids).intersect(tail).volume() : 0) + Bz.intersect(tail).volume() > .5
    tested++; if (hit !== (k >= t)) fail(`unit ${h}: ${k} balls, threshold ${t}, read as ${hit}`) } }
} else for (let h = 0; h < A.H; h++) { const w = parts.find(p => p.id === `wheel1-${A.lane1(h) + 1}`), t = model.th[h] // the bar pushed home meets the cam, the bar at rest does not
  for (let n = 0; n < 12; n++) { const s = w.solid.rotate([0, n * 30, 0]).transform(w.place[0]).translate(dir(1, [D1.park - A.Q.start, 0, 0])), hit = s.intersect(tailOf(h)).volume() > 1, rest = s.intersect(tailOf(h).translate([0, P.travel, 0])).volume() > .01
    tested++; if (hit !== (n >= t) || rest) fail(`unit ${h}: ${n} clicks, threshold ${t}, read as ${hit}, touching at rest ${rest}`) } }
if (kinds[1] === 'wheels') for (let v = 0; v < A.V; v++) { const w = parts.find(p => p.id === `wheel2-${v + 1}`) // the pointer stands up exactly at the goal
  for (let n = 0; n < 12; n++) { const up = w.solid.rotate([0, n * 30, 0]).intersect(K2.box(-1, 1, -1, 1, 8, 12)).volume() > 1; tested++; if (up !== (n + model.c[v] === A.goal)) fail(`word ${v}: pointer ${up} after ${n} clicks`) } }
// 5. keys: in its dock, every tooth stops the bar it should and no other
const readKey = (what, solid, seat, n, from, bits) => { const s = solid.transform(seat).transform(L[n]); bits.forEach((want, i) => { const b = parts.find(p => p.move === 'selector' && p.layer === n && p.rows.includes(from + i)), bar = b.solid.transform(b.place[b.rows.indexOf(from + i)]), hit = s.intersect(bar.translate(dir(n, [0, -P.travel, 0]))).volume() > 1, rest = s.intersect(bar).volume() > .01; tested++; if (hit !== !!want || rest) fail(`${what}, layer ${n}, bar ${from + i}: read ${hit}, touching at rest ${rest}`) }) }
const [e0, e1, e2] = model.e, from1 = A.e01 + A.gap1
for (const p of parts) { if (p.key != null) { readKey(p.id, p.solid, keySeat(P, D1, 0, e0, 0), 1, 0, model.E[0][p.key]); readKey(p.id, p.solid, keySeat(P, D1, e0, e1, 1), 1, e0, model.E[1][p.key]) }
  if (p.tablet != null) { readKey(p.id, p.solid, keySeat(P, D1, from1, e2, 0), 1, from1, model.E[2][p.tablet]); readKey(p.id, p.solid, keySeat(P, D2, A.from, e2, 0), 2, A.from, model.E[2][p.tablet]) } }
{ const k = parts.find(p => p.key != null) || parts.find(p => p.tablet != null), dk = parts.find(p => p.id === 'dock1'), v = k.solid.transform(k.key != null ? keySeat(P, D1, 0, e0, 0) : keySeat(P, D1, from1, e2, 0)).transform(W1L).intersect(dk.solid.transform(dk.place[0])).volume(); if (v > .02) fail(`key and dock overlap ${v}`) }
// 6. word drums: for every word the bars pushed home meet exactly its teeth
if (entry === 'drums') for (const k of [0, 1]) { const d = parts.find(p => p.id === `drum${k + 1}`), n = A.V + 1
  for (let v = 0; v < n; v++) { const s = d.solid.rotate([0, 0, -v * 360 / n]).transform(d.place[0])
    for (let i = 0; i < model.e[k]; i++) { const row = i + (k ? model.e[0] : 0), b = parts.find(p => p.move === 'selector' && p.layer === 1 && p.rows.includes(row)), bar = b.solid.transform(b.place[b.rows.indexOf(row)]), hit = s.intersect(bar.translate(dir(1, [0, -P.travel, 0]))).volume() > 1, rest = s.intersect(bar).volume() > .01
      tested++; if (hit !== !!model.E[k][v][i] || rest) fail(`drum ${k + 1}, word ${v}, bar ${row}: read ${hit}, touching at rest ${rest}`) } } }
console.log(`${tested} readings tried`)
process.exitCode = bad ? 1 : 0
