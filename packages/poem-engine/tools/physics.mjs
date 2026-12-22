// Drops steel balls through the real part meshes, with friction and with the stair-steps that a printer leaves on the lanes.
//   node tools/physics.mjs [seed] [ball diameter] [slope: degrees or 'auto'] [friction]
import Module from 'manifold-3d'
import RAPIER from '@dimforge/rapier3d-compat'
import { derive } from '../src/gen/params.js'
import * as B from '../src/gen/parts.js'
import { rngOf } from '../src/poet.js'
const dbg = process.argv[6]
const [seed, dia, slope, mu] = [+(process.argv[2] ?? 1), +(process.argv[3] ?? 4.4), process.argv[4] ?? 'auto', +(process.argv[5] ?? .25)]
const K = await Module(); K.setup(); await RAPIER.init()
const P = derive(); P.stairs = true; if (slope !== 'auto') { P.slope = slope * Math.PI / 180; P.tan = Math.tan(P.slope) }
const rng = rngOf(seed), T = B.toolkit(K), R = 7, L = 6, D = B.layerDims(P, R, L)
const W = Array.from({ length: R }, () => Array.from({ length: L }, () => rng() < .55 ? 1 : 0)), open = Array.from({ length: R }, () => rng() < .6)
const cap = R + 1, floors = Array.from({ length: L }, (_, j) => D.exit - .5 - (cap - j % 3) * P.step), lo = Math.min(...floors) - 6
const S = .1, w = new RAPIER.World({ x: 0, y: 0, z: -981 }); w.lengthUnit = 2; w.timestep = 1 / 4000; w.numSolverIterations = 8; w.integrationParameters.contact_natural_frequency = 500 // centimetres; stiff steel contacts, the default lets a stack sag by millimetres
const mesh = (solid, m, body) => { const g = (m ? solid.transform(m) : solid).getMesh(), n = g.vertProperties.length / g.numProp, v = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] = g.vertProperties[i * g.numProp + k] * S
  return w.createCollider(RAPIER.ColliderDesc.trimesh(v, new Uint32Array(g.triVerts), RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(mu).setRestitution(.35).setContactSkin(.0005), body) }
const kin = () => w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())
const mv = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
mesh(B.block(T, P, D)); mesh(B.weightPlate(T, P, D, W, 'T'), mv(0, 0, P.zPlate))
const gate = kin(); mesh(B.gate(T, P, D), mv(0, 0, P.zRib + .02), gate); gate.setTranslation({ x: -P.half * S, y: 0, z: 0 }, true)
open.forEach((o, i) => mesh(B.selector(T, P, D), mv((i + .5) * P.pitch, o ? 0 : -P.travel, .15)))
mesh(B.register(T, P, D, { lo, hi: 3, pegs: [], words: Array(L).fill('I') }), [0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, D.x1 + .2 + P.regT, D.W, 0, 1])
mesh(B.biasPlate(T, P, D, floors, [D.bottom - 9, lo + 7], 'B'), [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, D.x1 - 2.9, 0, 0, 1])
// one ball in every pocket (tools/physics_fill.py tests how they get there)
const need = W.flat().reduce((a, b) => a + b, 0), balls = []
W.forEach((r, i) => r.forEach((v, j) => { if (!v) return; const b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(((i + .5) * P.pitch + (rng() - .5) * .5) * S, ((j + .5) * P.pitch + (rng() - .5) * .5) * S, (P.zPlate + 2.6) * S).setCcdEnabled(true)); w.createCollider(RAPIER.ColliderDesc.ball(dia / 2 * S).setFriction(mu * .8).setRestitution(.4).setDensity(7.8), b); balls.push(b) }))
const run = (sec, f) => { const n = Math.round(sec / w.timestep); for (let i = 0; i < n; i++) { f?.(i / n); w.step() } }
run(.1)
const pos = () => balls.map(b => { const t = b.translation(); return [t.x / S, t.y / S, t.z / S] })
let filled = 0, stray = 0, pinched = 0; const inPocket = new Set()
for (const [x, y, z] of pos()) { const i = Math.floor(x / P.pitch), j = Math.floor(y / P.pitch); if (x > 0 && z < P.zTop - .5 && !(W[i]?.[j] && Math.hypot(x - (i + .5) * P.pitch, y - (j + .5) * P.pitch) < 1)) { pinched++; if (dbg) console.log('pinched at', x.toFixed(1), y.toFixed(1), z.toFixed(1), 'in pocket coords', ((x / P.pitch - .5 - Math.round(x / P.pitch - .5)) * P.pitch).toFixed(1), ((y / P.pitch - .5 - Math.round(y / P.pitch - .5)) * P.pitch).toFixed(1), 'row', i, 'lane', j, W[i]?.[j]); continue } // squashed into solid plastic by the unstoppable shoe: a jam in real life
  if (x > 0 && i < R && z < P.zTop + 1) { if (W[i]?.[j] && z < P.zTop) { filled++; inPocket.add(i * 100 + j) } else stray++ } else if (x > 0) stray++ }
if (dbg) console.log(W.map((r, i) => r.map((v, j) => v ? (inPocket.has(i * 100 + j) ? 'o' : '!') : '.').join('')).join('\n'))
const before = pos()
run(.08, k => gate.setNextKinematicTranslation({ x: -P.half * (1 - k) * S, y: 0, z: 0 }))
const want = Array.from({ length: L }, (_, j) => W.reduce((a, r, i) => a + (open[i] && inPocket.has(i * 100 + j) ? 1 : 0), 0)), count = () => { const c = Array(L).fill(0); for (const [x, y, z] of pos()) if (x > D.x1 && z < D.exit + 1 && y > 0) c[Math.min(L - 1, Math.floor(y / P.pitch))]++; return c }
let t = 0; while (t < 2.5) { run(.1); t += .1; if (count().every((c, j) => c === want[j])) break }
run(.3); const got = count(), stuck = pos().filter(([x, , z]) => x > 0 && x < D.x1 && z < -1).length
// height of the top ball against the height the bias plate assumes
let err = 0; const P2 = pos(); for (let j = 0; j < L; j++) { const c = P2.filter(([x, y, z]) => x > D.x1 && z < D.exit + 1 && Math.floor(y / P.pitch) === j).map(p => p[2]); if (dbg) console.log(j, c.map(z => (z - floors[j]).toFixed(2)).sort((a, b) => a - b).join(' '), 'expected', c.map((_, i) => P.column(i + 1).toFixed(2)).join(' ')); if (c.length) err = Math.max(err, Math.abs(Math.max(...c) - (floors[j] + P.column(c.length)))) }
if (dbg) { const now = pos(); before.forEach((b, k) => { const i = Math.floor(b[0] / P.pitch), n = now[k], j0 = Math.floor(b[1] / P.pitch), j1 = Math.floor(n[1] / P.pitch), down = n[0] > D.x1; if (b[0] > 0 && down !== open[i] || down && j0 !== j1) console.log('ball', k, 'row', i, open[i] ? 'open' : 'closed', 'was', b.map(v => v.toFixed(1)).join(), 'now', n.map(v => v.toFixed(1)).join()) }) }
console.log(JSON.stringify({ seed, dia, mu, slope: +(P.slope * 57.2958).toFixed(1), pockets: need, filled: inPocket.size, stray, pinched, want, got, exact: want.join() === got.join(), stuckInLanes: stuck, seconds: +t.toFixed(1), worstHeightError: +err.toFixed(2) }))
