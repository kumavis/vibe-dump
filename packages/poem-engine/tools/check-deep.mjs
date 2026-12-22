// A stack of combs, move by move, with the real shapes: which bars can slide, does anything collide, and what do the pillars carry?
//   node tools/check-deep.mjs [model.json] [situations] [--set pitchY=8.1] [--spec] [--sabotage]
//   --spec: only sizes, loads and tolerance. --sabotage: one wrong crossing per comb in the parts, to see that the check notices
import fs from 'node:fs'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as Dp from '../src/gen/deep.js'
import { rngOf } from '../src/poet.js'
const args = process.argv.slice(2), at0 = args.indexOf('--set'), set = at0 < 0 ? {} : Object.fromEntries(args.splice(at0, 2)[1].split(',').map(s => s.split('=')).map(([k, v]) => [k, +v])), spec = args.includes('--spec'), sabotage = args.includes('--sabotage'), [file, count] = args.filter(a => !a.startsWith('--'))
const m = JSON.parse(fs.readFileSync(file || new URL('../src/models/deep.json', import.meta.url))), D = Dp.deepDims(m, set), { L, N, n } = D, p = L.pitch, all = m.contexts, input = c => c.flatMap(w => m.E[w]), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
let bad = 0; const fail = s => { bad++; if (bad < 30) console.log('FAIL', s) }
// 1 logic
let wrong = 0, stuck = 0, missed = 0, legal = 0; for (const [c, l] of all) { const o = Dp.deepWords(m, Dp.deepRun(m, input(c))); legal += l.length; wrong += o.filter(w => !l.includes(w)).length; stuck += !o.some(w => l.includes(w)); missed += l.filter(w => !o.includes(w)).length }
console.log(`logic: ${all.length} situations, ${wrong} wrong words offered, ${stuck} without a next word, ${missed} of ${legal} legal words missed`)
console.log(`size: ${N} combs of ${n.join('-')} bars, board ${D.size.map(x => x.toFixed(0)).join(' x ')} mm = ${(D.size[0] * D.size[1] / 100).toFixed(0)} cm2, top of the stack ${D.top.toFixed(1)} mm, crossings ${n.slice(1).reduce((a, b, k) => a + b * n[k], 0)}, closed ${m.W.flat(2).filter(x => x).length}${D.crowded ? ', TONGUES TOO CLOSE' : ''}`)
if (D.crowded) bad++
// 2 loads. A blocked bar pulls sideways on the bars that stop it, those lean on the pillars. A pillar is a cantilever from the walls of comb 0; every comb adds at its own height.
{ const wx = p - L.bar - 2 * L.play, wy = D.py - L.bar - 2 * L.play, root = D.z[1] - .15, across = [D.Ny + 1, D.Nx + 1], size = [D.Nx + 1, D.Ny + 1], S = [wy * wx ** 2 / 6, wx * wy ** 2 / 6], I = [wy * wx ** 3 / 12, wx * wy ** 3 / 12] // even combs load the pillars along x, odd ones along y
  for (const [name, F, strong, E] of [['PLA', 1.02, 30, 3000], ['PETG', .68, 25, 2000]]) { let mpa = 0, bend = 0, spine = 0, one = 0
    for (const [c] of all) { const v = Dp.deepRun(m, input(c)), M = size.map(q => new Float64Array(q)), lean = size.map(q => Array.from({ length: q }, () => []))
      for (let k = 1; k < N; k++) spine = Math.max(spine, v[k].reduce((a, q) => a + (q ? F * (L.pull - L.travel) / L.pull : F), 0))
      for (let k = 1; k + 1 < N; k++) { const load = new Float64Array(n[k]); for (let j = 0; j < n[k + 1]; j++) { const by = v[k].flatMap((q, i) => stops(m.W[k][i][j], q) ? [i] : []); by.forEach(i => load[i] += F / Math.min(2, by.length)) } // a bar leans on two teeth at best
        load.forEach((f, i) => { const per = f / across[k % 2] * 1.5, a = D.z[k] - root + L.h / 2; one = Math.max(one, f); M[k % 2][i + 1] += per * a; lean[k % 2][i + 1].push([per, a]) }) }
      if (N > 2) { mpa = Math.max(mpa, Math.max(...M[0]) / S[0] + Math.max(...M[1]) / S[1]); lean.forEach((q, s) => q.forEach(fs => { for (const [, z] of fs) bend = Math.max(bend, fs.reduce((t, [f, a]) => { const lo = Math.min(a, z), hi = Math.max(a, z); return t + f * lo * lo * (3 * hi - lo) / 6 / E / I[s] }, 0)) })) } }
    console.log(`${name}: a comb pulls back with up to ${spine.toFixed(0)} N, one bar carries up to ${one.toFixed(1)} N; pillars ${wx.toFixed(2)} x ${wy.toFixed(2)} mm, ${(D.z[N - 1] - root).toFixed(1)} mm tall: worst ${mpa.toFixed(0)} MPa where layers part near ${strong}, a loaded bar leans ${bend.toFixed(2)} mm (0.25 mm sideways is all that reading allows)`) } }
// 3 sloppy prints: as tolerance-locks.mjs, through every comb
{ const rng = rngOf(11), PK = [0, 1, 2].map(k => Dp.pocketRects(L, k)), range = (kind, u, w, t) => { const [hub, lane] = PK[kind], inLane = w - t >= lane[2] - 1e-9 && w + t <= lane[3] + 1e-9; return w - t < hub[2] || w + t > hub[3] ? [1, 0] : [u + t - hub[1], u - t - (inLane ? lane[0] : hub[0])] }
  for (const [play, fat] of [[.1, .1], [.2, .1], [.25, .1], [.3, .1], [.4, .1]]) { let bars = 0, off = 0, jam = 0, words = 0, offW = 0
    for (let r = 0; r < 200; r++) { const [c] = all[Math.floor(rng() * all.length)], v = Dp.deepRun(m, input(c)), wob = n.map(q => Array.from({ length: q }, () => (rng() * 2 - 1) * play)), t = L.tooth / 2 + fat / 2; let pos = v[0].map(q => q ? L.stroke - rng() * .2 : rng() * .1)
      for (let k = 1; k < N; k++) { pos = v[k].map((q, j) => { let lo = -9, hi = L.pull; pos.forEach((s, i) => { if (k > 1 && !m.W[k - 1][i][j]) return; const [a, b] = range(m.W[k - 1][i][j], wob[k - 1][i], -L.stroke / 2 + s - wob[k][j], t); if (a > b) jam++; lo = Math.max(lo, a); hi = Math.min(hi, b) }); if (lo > hi + .05) jam++; return hi })
        v[k].forEach((q, j) => { bars++; if (pos[j] > 1.5 !== !!q) off++ }) } }
    console.log(`sideways play ${play} mm, teeth ${fat} mm too fat: ${off} of ${bars} bars wrong, ${jam} jammed`) } }
if (spec) process.exit(bad ? 1 : 0)
// 4 real solids
const K = await Module(); K.setup(); const g = structuredClone(m); if (sabotage) g.W.forEach(w => { const [i, j] = w.flatMap((r, i) => r.flatMap((q, j) => q ? [[i, j]] : []))[7]; w[i][j] = 3 - w[i][j] })
const T = toolkit(K), A = Dp.buildDeep(T, g, set), rng = rngOf(3), at = (s, k) => s.translate([0, 0, D.z[k]]), show = q => { const b = q.boundingBox(); return `${b.min.map(x => x.toFixed(1))} .. ${b.max.map(x => x.toFixed(1))}` }
for (const q of A.parts) { const b = q.solid.boundingBox(), s = b.max.map((v, i) => v - b.min[i]); if (q.solid.status() !== 'NoError' || q.solid.decompose().length !== 1) fail(`${q.id} is not one clean solid (${q.solid.decompose().length})`); if (Math.max(s[0], s[1]) > 254) fail(`${q.id} does not fit the bed: ${s.map(x => x.toFixed(0))}`); if (q.key === undefined) console.log(`  ${q.id}: ${s.map(x => x.toFixed(0)).join(' x ')} mm, ${(q.solid.volume() * .00124).toFixed(0)} g PLA if solid`) }
{ const kg = A.parts.slice(1, N + 1).map(q => q.solid.volume() * .00124 * .00981), mu = .3 // a free bar has to slide between the comb below and the weight of all combs above it
  for (const [name, F] of [['PLA', 1.02], ['PETG', .68]]) { const left = F * (L.pull - L.travel) / L.pull, rub = Array.from({ length: N - 1 }, (_, i) => { const up = kg.slice(i + 2).reduce((a, b) => a + b, 0), own = kg[i + 1]; return mu * (2 * up + own) / n[i + 1] }); console.log(`${name}: a free bar arrives with ${left.toFixed(2)} N of spring left; rubbing (friction ${mu}, solid combs) ${rub.map(x => x.toFixed(2)).join(', ')} N in combs 1 to ${N - 1}`) } }
const base = A.parts[0].solid, clash = (name, list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list[i][1].intersect(list[j][1]), v = q.volume(); if (v > .05) fail(`${name}: ${list[i][0]} x ${list[j][0]} ${v.toFixed(2)} mm3 at ${show(q)}`) } }
const zero = n.map(q => Array(q).fill(0)); let tried = 0, k0 = +(count || 3)
clash('at rest', [['base', base], ...A.parts.slice(1, N + 1).map((q, k) => [q.id, at(q.solid, k)])])
for (let k = 1; k < N; k++) { // each comb must drop in from above, onto the combs below, without touching anything; it sweeps its own shadow
  const shadow = A.parts[k + 1].solid.project().extrude(60).translate([0, 0, D.z[k] + L.pocket + .3]), q = shadow.intersect(base), v = q.volume(); if (v > .05) fail(`comb ${k} cannot drop in: ${v.toFixed(1)} mm3 of board in the way at ${show(q)}`) }
for (let r = 0; r < k0; r++) { const [c] = all[Math.floor(rng() * all.length)], v = Dp.deepRun(m, input(c)), cards = c.map((w, i) => ['card ' + i, A.parts.find(q => q.key === w).solid.transform(A.seat(i))]), done = [at(Dp.comb(T, D, g, 0, v[0]), 0)]
  for (let k = 1; k < N; k++) { // pull comb k: every bar alone, forced the whole way, must hit a tooth exactly when the logic says blocked
    const forced = at(Dp.comb(T, D, g, k, v[k].map(() => 1), L.pull), k).intersect(done[k - 1])
    v[k].forEach((q, j) => { tried++; const slab = k % 2 ? T.box(-90, 300, j * D.py, (j + 1) * D.py, 0, 90) : T.box(j * p, (j + 1) * p, -90, 300, 0, 90), hit = forced.intersect(slab).volume() > .5; if (hit === !!q) fail(`situation ${r}: comb ${k} bar ${j} blocked ${hit}, expected ${!q}`) })
    const list = (mv, pull) => [['base', base], ...done.map((s, i) => ['comb ' + i, s]), ['comb ' + k, at(Dp.comb(T, D, g, k, mv, pull), k)], ...m.combs.slice(k + 1).map((_, i) => ['comb ' + (k + 1 + i), at(A.parts[k + 2 + i].solid, k + 1 + i)]), ...cards]
    const web = list(v[k].map(q => q / 2), L.pull / 2); web[0] = ['base without latch', base.subtract(T.sum(D.tongues[k].map(t => { const u = D.wall0[k % 2]; return k % 2 ? T.box(u - 1, u + 5, t - 2.3, t + 2.3, D.z[k] - .05, D.z[k] + 2) : T.box(t - 2.3, t + 2.3, u - 1, u + 5, D.z[k] - .05, D.z[k] + 2) })))] // half way the tongue rides over its bump
    clash(`situation ${r}, comb ${k} half way`, web); const full = list(v[k], L.pull); if (k === N - 1) clash(`situation ${r}, all pulled`, full); done.push(full[k + 1][1]) } }
console.log(`${tried} bars tried in ${k0} situations: ${bad ? bad + ' PROBLEMS' : 'All checks passed'}`); process.exitCode = bad ? 1 : 0
