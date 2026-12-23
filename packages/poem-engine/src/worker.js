// All geometry work happens here, away from the page.
import Module from 'manifold-3d'
import wasm from 'manifold-3d/manifold.wasm?url'
import { design, cell, bought } from './gen/design.js'
import { laid, estimate, plates, sizeOf, pack } from './gen/print.js'
import { keySeat, toolkit } from './gen/parts.js'
import { lookTest } from './gen/attend.js'
import { lockDims } from './gen/locks.js'
import { crankParts, bigCrankParts, TINY, MILLION } from './gen/crank-kit.js'
const ready = Module({ locateFile: () => wasm }).then(K => (K.setup(), K))
let keep = {} // solids of the last things built, for the download
const meshOf = (s, bag) => { const m = s.getMesh(), k = m.numProp, n = m.vertProperties.length / k, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = m.vertProperties[i * k + j]; const t = new Uint32Array(m.triVerts); bag.push(p.buffer, t.buffer); return { p, t } }
const FR = 120
const jobs = {
  machine({ id, model, kinds, how, settings, only }, K, bag) {
    const A = design(K, model, kinds, how, settings), test = only ? A.parts.filter(p => new RegExp(only).test(p.id)) : A.parts; keep[id] = { parts: test, kinds, how, model }
    let grams = 0, hours = 0, count = 0; const items = [], parts = test.map(p => { const e = estimate(p.solid); grams += e.grams * p.qty; hours += e.hours * p.qty; count += p.qty; items.push({ id: p.id, qty: p.qty, size: sizeOf(laid(p.solid, p.lay)) })
      const { solid, make, ...rest } = p; return { ...rest, grams: e.grams, mesh: meshOf(solid, bag) } })
    const info = { count, grams, hours, kindsOfPart: parts.length, plates: plates(items).length, bought: kinds[0] === 'lock' ? [] : bought(kinds, how, model) }
    if (kinds[0] === 'lock') { const { D } = A; const a = A.a && Object.fromEntries(Object.entries(A.a).filter(([, v]) => typeof v !== 'function')); return { parts, info, lock: true, D, att: a, seats: [0, 1, 2].map(A.seat) } }
    const { P, Q, D1, D2, W1L, W2L, floor1, floor2, goal, finish, table, e01, gap1, from, gap, H, V } = A, strip = D => { const o = {}; for (const [k, v] of Object.entries(D)) if (typeof v !== 'function') o[k] = v; return o }
    const from1 = e01 + gap1, seats = { now: [keySeat(P, D1, 0, model.e[0], 0)], before: [keySeat(P, D1, model.e[0], model.e[1], 1)], rec1: keySeat(P, D1, from1, model.e[2], 0), rec2: keySeat(P, D2, from, model.e[2], 0) }
    return { parts, info, P: strip(P), Q: strip(Q), D1: strip(D1), D2: strip(D2), W1L, W2L, floor1, floor2, goal, finish, table, e01, gap1, from, gap, H, V, seats, stack: Array.from({ length: 16 }, (_, n) => P.column(n)) }
  },
  crank({ id, big }, K, bag) { const ps = (big ? bigCrankParts : crankParts)(toolkit(K)); keep[id] = { parts: ps, kinds: [big ? 'crank big' : 'crank'], how: {}, model: big ? MILLION : TINY }; let grams = 0, hours = 0; const items = []
    const parts = ps.map(({ solid, ...p }) => { const e = estimate(solid); grams += e.grams * p.qty; hours += e.hours * p.qty; items.push({ id: p.id, qty: p.qty, size: sizeOf(laid(solid, p.lay)) }); return { ...p, mesh: meshOf(solid, bag) } }); return { parts, info: { count: parts.reduce((a, p) => a + p.qty, 0), grams, hours, plates: plates(items).length } } },
  cell({ id, name }, K, bag) {
    const ps = cell(K, name); keep[id] = { parts: ps, kinds: ['cell'], how: {} }; let grams = 0, count = 0
    const parts = ps.map(p => { const e = p.solid && !p.bought ? estimate(p.solid) : null; if (e) { grams += e.grams * (p.qty || 1); count += p.qty || 1 }
      const o = { id: p.id, tint: p.tint ?? 1, bought: p.bought, ball: p.ball }, seq = f => Array.from({ length: FR }, (_, i) => f(i / FR))
      if (p.fluid) return { ...o, fluid: seq(p.fluid) }; if (p.cord) return { ...o, cord: seq(p.cord) }; if (p.ball) return { ...o, at: seq(p.at) }
      if (p.shape) return { ...o, frames: Array.from({ length: 60 }, (_, i) => meshOf(p.shape(i / 60), bag)) }
      return { ...o, mesh: meshOf(p.solid, bag), at: seq(t => { const m = p.at(t); return typeof m[0] === 'number' ? [m] : m.filter(Boolean) }) } })
    return { parts, info: { grams, count } }
  },
  async lookTest({ model }, K, bag) { const D = lockDims(model), { parts, expect } = lookTest(toolkit(K), model, D.card, D), b = await pack(parts, { title: 'look-up test', kinds: ['lock'], bought: [], expect }); bag.push(b.buffer); return b },
  async zip({ id, title }, K, bag) { const k = keep[id], b = await pack(k.parts.filter(p => p.solid && !p.bought), { title, kinds: k.kinds, bought: k.kinds[0] === 'cell' ? k.parts.filter(p => p.bought).map(p => p.bought) : k.kinds[0] === 'lock' || k.kinds[0].startsWith('crank') ? [] : bought(k.kinds, k.how, k.model), model: k.model }); bag.push(b.buffer); return b },
}
onmessage = async ({ data: { n, job, args } }) => { const bag = []; try { const r = await jobs[job](args, await ready, bag); postMessage({ n, r }, bag) } catch (e) { postMessage({ n, error: e.message || String(e) }) } }
