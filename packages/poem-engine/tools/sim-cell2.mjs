// Sloppy prints of a whole machine, old cell against new one, with the same errors: every wall on its own, bars that stand askew and bent in their guides, lean under load,
// lift, stops with crumbs, bars that stay short of home, shrinkage, a seam in the board. All errors of budget.js are multiplied by a factor until machines go wrong.
//   node tools/sim-cell2.mjs [model.json] [machines 200] [situations 30]
// The old cell has a bevel and soft springs: there a tooth may push a bar aside by the bevel without harm. Rigid bars, one position after another, no forces: a check of the budget from the other side, not of friction.
import fs from 'node:fs'
import { LOCK } from '../src/gen/locks.js'
import { PRINTER as P, springOf } from '../src/gen/budget.js'
import { CELL2, cellFor, layout, modules } from '../src/gen/cell2.js'
import { rngOf } from '../src/poet.js'
const m = JSON.parse(fs.readFileSync((import.meta.url === `file://${process.argv[1]}` && process.argv[2]) || new URL('../src/models/locks.json', import.meta.url))), machines = +(process.argv[3] || 200), n = +(process.argv[4] || 30), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
const contexts = m.contexts.map(q => q[0])

/** what the sim needs to know of a cell. Edges are measured from the middle of the way of the lower tooth */
const oldGeo = (big = 1) => { const L = { ...LOCK }; for (const k of Object.keys(L)) if (!['legs', 'bed', 'floor'].includes(k)) L[k] *= big; const p = L.pitch, s = L.stroke, t = L.tooth / 2, soft = P.drag / springOf({ t: L.leaf, h: L.springH, l: L.bar + .4 - L.leaf, n: L.legs + 1 }).rate(P.E[1]); return { name: big === 1 ? 'old cell' : `old cell, ${big} times as large`, mods: [{ words: m.vocab.map((_, v) => v), W1: m.W1, W2: m.W2, R: m.W1.length, H: m.H, V: m.vocab.length }], play: L.play, tAw: t, tAu: t, tBw: t, tBu: t, sA: s, homeB: -s / 2, outB: s + .3 * big, gB: L.slack, gC: L.slack, outC: s,
  eA: [0, 0], eB: [0, 0], endA: L.bar / 2, endB: L.bar / 2, x: i => (i + .5) * p, y: h => (h + .5) * p, xc: v => (v + .5) * p, X: Math.max(m.W1.length, m.vocab.length) * p, Y: m.H * p, soft, hard: false, cardErr: .4, lean: .24, eng: L.toothH - L.gap, bevel: L.bevel, lift: 0, seam: null } }
const newGeo = (c = CELL2, name = 'new cell') => { const mods = modules(m), D = layout(mods[0], c), a = (c.sB - c.gB) / 2; return { name, mods, play: c.play, tAw: c.tooth, tAu: c.toothX, tBw: c.toothB, tBu: c.tooth, sA: c.sA, homeB: -a - c.gB, outB: c.sB, gB: c.gB, gC: c.gC, outC: c.sC,
  eA: [c.eA, -c.eA], eB: [c.e1, c.e2], endA: c.hub, endB: c.wC / 2, x: D.xa, y: D.row, xc: D.xc, X: D.X, Y: D.Y, soft: 0, hard: true, cardErr: c.setA === 'stop' ? 2 * P.rnd + P.blob : P.card, against: c.ctx.against, middle: c.ctx.middle, seams: c.ctx.up.seams, lean: c.ctx.lean, eng: c.eng, bevel: 0, lift: 2 * c.gap, seam: (c.design.cutOutside ? c.ctx.up.seams : D.seam) ? (c.design.cutOutside ? Math.round(q0(mods) / 2) : D.seam) * c.py : null } }
const q0 = mods => mods[0].H

/** one machine, printed with errors f times as large as expected. Returns what went wrong, or null */
export { newGeo }
export function machine(G, q, f, rng) { const u = a => (rng() * 2 - 1) * a * f, up = a => rng() * a * f, sys = u(P.sys), wall = () => sys + u(P.rnd), edge = () => sys + u(P.rnd) + up(P.corner)
  // a bar in two guides: askew by its play at either end, bent between them. The play itself shrinks when everything is fat
  const bar = len => { const g = () => G.against ? 2 * sys + u(P.rnd) + u(P.rnd) + up(P.seat) : (rng() * 2 - 1) * Math.max(0, G.play - 2 * sys + u(P.rnd) + u(P.rnd)), a = g(), b = g(), bend = u(P.straight); return z => { const k = z / len; return a + (b - a) * k + bend * Math.sin(Math.PI * k) } }
  if (G.play - 2 * sys - 2 * P.rnd * f * rng() <= 0) return 'a bar is stuck in its guides'
  const mk = (k, g) => Array.from({ length: k }, g), sc = u(P.scale), seam = u(P.seam), mx = G.middle ? G.X / 2 : 0, my = G.middle ? G.Y / 2 : 0, along = y => sc * (y - my) + (G.seam !== null && y > G.seam ? seam : 0)
  const A = mk(q.R, () => ({ side: bar(G.Y), at: [u(G.cardErr), u(G.cardErr)], lean: up(G.lean) })), stop = () => G.hard ? wall() + u(P.rnd) + up(P.blob) : 0
  const B = mk(q.H, () => ({ side: bar(G.X), home: G.hard ? stop() + up(P.miss) : up(G.soft) + up(P.miss), out: G.hard ? -stop() : -up(.3) })), apart = G.seam === null ? 0 : u(P.aside), C = mk(q.V, () => ({ side: (b => y => b(y) + apart)(bar(G.Y)), home: G.hard ? stop() + up(P.miss) : up(G.soft) + up(P.miss) }))
  const cross = (k1, k2) => mk(k1, () => mk(k2, () => ({ tooth: [edge(), edge()], front: edge(), lane: edge(), end: wall(), eng: G.eng - Math.min(rng() * (G.lift || P.bow * f), G.lift || 9) - up(P.layer) - up(P.bow) }))), AB = cross(q.R, q.H), BC = cross(q.H, q.V)
  // how a tooth at w (from the middle of its way, half size t) meets the wall of a pocket: overlap in mm
  const over = (kind, w, t, e, end, k) => kind === 1 ? Math.min(w + t + k.tooth[0], end + k.end) - Math.max(w - t - k.tooth[0], e[0] - k.lane) : Math.min(w + t + k.tooth[0], e[1] + k.lane) - Math.max(w - t - k.tooth[0], -end - k.end)
  for (let s = 0; s < n; s++) { const x = contexts[Math.floor(rng() * contexts.length)].flatMap(w => m.E[w]), posB = []
    for (let h = 0; h < q.H; h++) { let far = G.outB + B[h].out, blocked = false; const should = x.some((b, i) => stops(q.W1[i][h], b))
      for (let i = 0; i < q.R; i++) { const kind = q.W1[i][h]; if (!kind) continue; const k = AB[i][h], X = G.x(i), Y = G.y(h), side = A[i].side(Y), w = (x[i] ? 1 : -1) * G.sA / 2 + A[i].at[x[i]] + along(Y) - B[h].side(X), gap = G.gB - k.tooth[1] - k.front + side - (B[h].home + sc * (X - mx))
        if (gap < -G.bevel) return 'a bar of A cannot pass a bar of B at home'
        const o = over(kind, w, G.tAw, G.eA, G.endA, k), must = stops(kind, x[i])
        if (!must && o > 0) return 'A x B: a tooth meets a wall it should pass'
        if (must) { if (o < .3) return 'A x B: a tooth slips past its wall'; if (k.eng < .4) return 'A x B: a bar climbs over a tooth'; blocked = true; far = Math.min(far, G.gB - k.tooth[1] - k.front + side + sc * (X - mx) + A[i].lean) } }
      if (blocked !== should) return 'logic'; posB[h] = far }
    for (let v = 0; v < q.V; v++) for (let h = 0; h < q.H; h++) { const kind = q.W2[h][v]; if (!kind) continue; const k = BC[h][v], X = G.xc(v), Y = G.y(h), on = !x.some((b, i) => stops(q.W1[i][h], b)), w = G.homeB + posB[h] + sc * (X - mx) - C[v].side(Y), must = stops(kind, on ? 1 : 0)
      if (G.gC - k.tooth[1] - k.front - Math.abs(B[h].side(X)) - C[v].home - Math.abs(along(Y)) < -G.bevel) return 'a bar of B cannot pass a bar of C at home'
      const o = over(kind, w, G.tBw, G.eB, G.endB, k); if (!must && o > 0) return 'B x C: a tooth meets a wall it should pass'
      if (must && o < .3) return 'B x C: a tooth slips past its wall'; if (must && k.eng < .4) return 'B x C: a bar climbs over a tooth' } }
  return null }
if (import.meta.url === `file://${process.argv[1]}`) for (const G of [oldGeo(), oldGeo(1.7), newGeo(cellFor({ seams: 0, M: 1 }), 'control: new shapes, but drawn for margin 1'), newGeo()]) { console.log(`${G.name}: ${machines} machines, ${n} situations each; a machine counts as wrong after its first fault`)
  for (const f of [0, .25, .5, .75, 1, 1.5, 2, 2.5, 3, 4]) { const why = {}; let bad = 0; for (let k = 0; k < machines; k++) { const rng = rngOf(1000 * k + 7); let r = null; for (const q of G.mods) r ||= machine(G, q, f, rng); if (r) { bad++; why[r] = (why[r] || 0) + 1 } }
    console.log(`  errors x ${f.toFixed(2)}: ${String(bad).padStart(4)} wrong  ${Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v} ${k}`).join('; ')}`); if (bad === machines) break } }
