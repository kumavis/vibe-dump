// From trained numbers and settings to a list of parts: how many, what shape, and where each one goes.
import { derive } from './params.js'
import * as Parts from './parts.js'
import * as Wheels from './wheels.js'
import { drum, drumDims, drumStand, drumRod, pigeonholes, DRUM } from './cells.js'
import { survey } from '../poet.js'
const B = { ...Parts, ...Wheels }

const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o }
// column-major matrix from the images of the x, y, z axes and the origin
const mat = (x, y, z, t) => [...x, 0, ...y, 0, ...z, 0, ...t, 1]
const move = (x, y, z) => mat([1, 0, 0], [0, 1, 0], [0, 0, 1], [x, y, z])

/** kinds: how layer 1 and layer 2 add up: 'balls' or 'wheels'. entry: words come in on 'keys' or 'drums'. memory: 'slots' or 'rail' */
export function plan(model, settings = {}, kinds = ['balls', 'balls'], { entry = 'keys', memory = 'slots' } = {}) {
  const P = derive(settings), S = survey(model, 1500, 0), e01 = model.e[0] + model.e[1], gap1 = entry === 'drums' ? 2 : 0, rows = model.W1.length + gap1, H = model.H, V = model.vocab.length, e2 = model.e[2]
  const [w1, w2] = kinds.map(k => k === 'wheels'), gap = w1 || w2 ? 2 : 0, R2 = H + gap + e2, from = H + gap // empty rows leave room for the rails and pegs between the layers
  const max = [w1 ? P.maxTile - 1 : P.maxTile, w2 ? P.maxTile - 1 : P.maxTile]
  const Q = B.wheelDims(P), over = [['inputs', rows, max[0]], ['hidden units', H, P.maxTile], ['second-layer rows', R2, max[1]], ['words', V, P.maxTile], ...(w1 ? [['teeth passed by one wheel', S.zmax, Q.Z - 1]] : []), ...(w2 ? [['clicks for one word', S.Lmax, Q.Z - 1]] : [])].filter(([, n, m]) => n > m)
  const D1 = w1 ? B.layerDimsW(P, rows, H) : B.layerDims(P, rows, H), D2 = w2 ? B.layerDimsW(P, R2, V) : B.layerDims(P, R2, V), zs = P.strip / 2 + .15
  // height of layer 1 above layer 2: the fullest column of layer 1 must still end below its lanes; a cam must stand level with the bars that feel it
  if (!w1 && w2) D2.ext = 4.6                               // the counting columns of layer 1 stand clear of the rail on which carriage 2 runs
  if (w1 && entry === 'drums') D1.ext = 4.6                 // likewise the drums beside layer 1
  const z1 = w1 ? zs - Q.axleZ : zs + (S.excess + .5) * P.step + 1.5 - D1.exit, sense1 = zs - z1
  const lane1 = h => H - 1 - h                              // lanes of layer 1 lie the other way round once it is turned by 90 degrees
  const A = { entry, memory, e01, gap1, at1: i => i + (i >= e01 ? gap1 : 0), P, S, Q, model, kinds, rows, H, V, R2, from, gap, D1, D2, zs, z1, sense1, lane1, over, fits: !over.length }
  let low = Math.min(D1.bottom + z1, D2.bottom)
  if (!w1) {
    const floor1 = A.floor1 = new Array(H); model.th.forEach((t, h) => { floor1[lane1(h)] = t <= 0 ? sense1 + 1.5 : sense1 + P.aim - P.column(Math.min(t, S.zmax + 1)) })
    // register 1 is also pegged to the wall of layer 2, below the shelf that holds the recalled word there
    A.link2 = w2 ? -14 : -44; A.link = A.link2 - z1; A.pegs1 = [D1.bottom - 9, Math.min(A.link + 13, D1.bottom - 21)]; A.lo1 = Math.min(...floor1.map(f => f - 6), A.link - 7, A.pegs1[1] - 7); low = Math.min(low, A.lo1 + z1 - 4)
  }
  if (!w2) { const cap = S.Lmax + 3; A.floor2 = model.c.map(c => D2.exit - .5 - (cap - c) * P.step); A.lo2 = Math.min(...A.floor2) - 6; A.pegs2 = [D2.bottom - 9, A.lo2 + 7]; low = Math.min(low, A.lo2 - 4) }
  else { A.goal = Q.Z - 1; A.finish = A.goal - S.Lwin + 1; low = Math.min(low, Q.axleZ - A.finish * P.pitch - 4) } // clicks that the finish plate must be able to add
  A.table = low - 20
  A.pointer = c => ((A.goal - c + Q.Z / 4) % Q.Z)            // where on its wheel the pointer of a word sits, so that it stands upright at the goal
  return A
}

export function build(K, model, settings = {}, kinds = ['balls', 'balls'], how = {}, only = null) {
  const T = B.toolkit(K), A = plan(model, settings, kinds, how), { P, S, D1, D2, H, V, R2, z1, from, Q } = A, parts = []
  if (!A.fits) throw new Error('Too big for one printer bed: ' + A.over.map(([n, k, m]) => `${k} ${n} (at most ${m})`).join(', '))
  const W1L = mat([0, 1, 0], [-1, 0, 0], [0, 0, 1], [D1.W, kinds[0] === 'wheels' ? P.sense - D1.sense : P.y0 - .2 - (D2.ext || 0) - (D1.x1 + .2 + P.regT), z1]), W2L = move(0, 0, 0) // layer frames in the world; the world is layer 2's frame
  const regAt = (L, D) => mul(L, mat([0, -1, 0], [0, 0, 1], [-1, 0, 0], [D.x1 + .2 + P.regT, D.W, 0])), biasAt = (L, D) => mul(L, mat([0, 1, 0], [0, 0, 1], [1, 0, 0], [D.x1 - 2.9, 0, 0]))
  const add = (id, name, group, qty, make, place, extra = {}) => { if (!only || only.test(id)) parts.push({ id, name, group, qty, solid: make(), place, ...extra }) }
  const pegAt = (L, x, y, z, dir) => mul(L, dir === '-x' ? mat([-1, 0, 0], [0, -1, 0], [0, 0, 1], [x, y, z - 2]) : dir === 'x' ? mat([1, 0, 0], [0, 1, 0], [0, 0, 1], [x, y, z - 2]) : mat([0, 1, 0], [-1, 0, 0], [0, 0, 1], [x, y, z - 2]))
  const es = model.e, q = v => model.Q[v] < model.C ? '?' + (model.Q[v] + 1) : ''
  const blank = Array(V).fill(0), Wr2 = [...model.W2.slice(0, H), ...Array.from({ length: A.gap }, () => blank), ...model.W2.slice(H)], w1r = model.W1.map(r => r.map((_, j) => r[A.lane1(j)])), Wr1 = [...w1r.slice(0, A.e01), ...Array.from({ length: A.gap1 }, () => Array(H).fill(0)), ...w1r.slice(A.e01)]
  const layers = [[1, D1, W1L, Wr1, kinds[0]], [2, D2, W2L, Wr2, kinds[1]]]
  const pegs = [], longs = [], pins = []
  for (const [n, D, L, W, kind] of layers) {
    const dk = n === 1 ? (how.entry === 'drums' ? [...B.dockPegs(P, 0, A.e01), ...B.dockPegs(P, A.e01 + A.gap1, es[2])] : B.dockPegs(P, 0, D1.R)) : B.dockPegs(P, from, es[2]), used = Array.from({ length: D.R }, (_, i) => i).filter(i => n === 1 ? i < A.e01 || i >= A.e01 + A.gap1 : i < H || i >= from)
    const reg = n === 2 && kinds[0] === 'balls' ? [D1.W - D1.wingA, D1.W - D1.wingB].map(x => [x, A.link2]) : [], slots = n === 2 && kinds[0] === 'wheels' ? B.linkY(D1).map(y => [D1.W - y, z1 - 6]) : []
    const rowAt = i => mul(L, move((i + .5) * P.pitch, 0, .15))
    if (kind === 'balls') {
      add(`block${n}`, `Layer ${n} lane block`, 'frame', 1, () => B.block(T, P, D, [...dk, ...reg], slots, slots.length ? D1.W : 0), [L])
      add(`gate${n}`, `Layer ${n} gate`, 'moving', 1, () => B.gate(T, P, D), [mul(L, move(0, 0, P.zRib + .02))], { move: 'gate', layer: n })
      add(`weights${n}`, `Layer ${n} weight plate`, 'weights', 1, () => B.weightPlate(T, P, D, W, n === 1 ? 'LAYER 1' : 'LAYER 2'), [mul(L, move(0, 0, P.zPlate))], { trained: true })
      add(`selector${n}`, `Layer ${n} selector`, 'moving', used.length, () => B.selector(T, P, D), used.map(rowAt), { move: 'selector', layer: n, rows: used })
      add(`shoe${n}`, `Layer ${n} feed shoe`, 'moving', 1, () => B.shoe(T, P, D), [mul(L, move(-P.porch + .4, 0, P.zTop + .2))], { move: 'shoe', layer: n })
      const o = n === 1 ? { lo: A.lo1, hi: 3, sense: A.sense1, pegs: [...A.pegs1, A.link], notch: A.gap ? null : [-27 - z1, 9 - z1] } : { lo: A.lo2, hi: 3, words: model.vocab, pegs: A.pegs2 }
      // built in lane order, then turned over so that the back lies on the bed without mirroring the machine
      add(`register${n}`, n === 1 ? 'Layer 1 register (thresholds)' : 'Layer 2 register (words)', 'register', 1, () => B.register(T, P, D, o), [regAt(L, D)], { trained: n === 2 })
      const bp = n === 1 ? A.pegs1 : A.pegs2, back = D.x1 + .15 + P.regT
      add(`bias${n}`, `Layer ${n} bias plate`, 'weights', 1, () => B.biasPlate(T, P, D, n === 1 ? A.floor1 : A.floor2, bp, 'BIAS ' + n), [biasAt(L, D)], { trained: true, move: 'bias', layer: n })
      for (const y of [D.wingA, D.wingB]) { for (const z of [D.bottom + 8, -10]) pegs.push(pegAt(L, back, y, z, '-x')); for (const z of bp) longs.push(pegAt(L, back, y, z, '-x')); if (n === 1) pegs.push(pegAt(L, D.x1 - 1.5, y, A.link, 'x')) }
      add(`tray${n}`, `Layer ${n} catch tray`, 'frame', 1, () => B.tray(T, D.W + 14, n === 1 ? 19 : 22), [mul(L, n === 1 ? mat([0, 1, 0], [-1, 0, 0], [0, 0, 1], [D.x1 + 4.2, -8, A.table - L[14]]) : mat([0, 1, 0], [-1, 0, 0], [0, 0, 1], [D.x1 + 9.5, -8, A.table - L[14]]))])
    } else {
      const last = n === 2, at = (dz = 0) => mul(L, move(Q.start, 0, dz)), name = j => last ? model.vocab[j] : 'unit ' + (A.lane1(j) + 1)
      add(`base${n}`, `Layer ${n} bed`, 'frame', 1, () => B.wheelBase(T, P, D, { holesY: [...dk, ...(D.ext ? [] : reg)], pads: reg, slots, link: !last, recess: slots.length ? D1.W : 0 }), [L])
      for (const i of used) add(`bar${n}-${i + 1}`, `Layer ${n} toothed bar ${i + 1}`, 'weights', 1, () => B.toothBar(T, P, D, W[i], String(i + 1)), [rowAt(i)], { trained: true, move: 'selector', layer: n, rows: [i], kind: 'bar' })
      for (let j = 0; j < D.L; j++) { const t = last ? A.pointer(model.c[j]) : model.th[A.lane1(j)]
        add(`wheel${n}-${j + 1}`, `Layer ${n} star wheel ${j + 1} (${name(j)})`, 'register', 1, () => B.wheel(T, P, D, last ? k => k === t : k => k >= t, String(j + 1)), [mul(L, move(Q.start, (j + .5) * P.pitch, Q.axleZ))], { trained: true, move: 'wheel', layer: n, lane: j, lay: '-y', kind: 'wheel' }) }
      add(`carriage${n}`, `Layer ${n} carriage`, 'moving', 1, () => B.carriage(T, P, D, last), [at()], { move: 'carriage', layer: n, lay: '-x' })
      add(`fingers${n}`, `Layer ${n} spring fingers`, 'moving', 1, () => B.springComb(T, P, D, last ? model.vocab : null), [at(Q.axleZ)], { move: 'carriage', layer: n, lay: '-z', trained: last })
      add(`axle${n}`, `Layer ${n} axle`, 'moving', 1, () => B.axle(T, P, D), [at(Q.axleZ)], { move: 'carriage', layer: n })
      for (const y of B.combPegs(D)) pegs.push(mul(at(), mat([0, 0, -1], [0, 1, 0], [1, 0, 0], [-Q.finger - 6 - 2, y, Q.axleZ + Q.tipR + 4.2 + 1.65])))
      for (const y of [P.y0in - 2.05, D.y1in + 2.05]) pins.push(mul(L, move(D.park + B.PIN, y, Q.wall - 4.8)))
      if (last) add('finish', 'Finish plate', 'moving', 1, () => B.finishPlate(T, P, D, A.finish), [mul(L, mat([0, -1, 0], [0, 0, 1], [-1, 0, 0], [D.park + Q.tipR - Q.bite + P.strip + Q.pegH, 0, Q.axleZ + 4]))], { move: 'finish', layer: n })
    }
    add(`comb${n}`, `Layer ${n} sense comb`, 'moving', 1, () => B.comb(T, P, D, used), [mul(L, move(0, 0, .15))], { move: 'comb', layer: n })
    const h = L[14] + D.bottom - A.table + 4.6, len = D.x1 - D.x0 - 33, w = D.wingB - D.wingA, cx = n === 1 ? 26 : Math.min(len - 8, D1.W + 20 - D.x0 - 12.5)
    add(`panel${n}`, `Layer ${n} side panel`, 'frame', 2, () => B.panel(T, P, len, h, [cx]), [D.wingA, D.wingB].map(y => mul(L, mat([1, 0, 0], [0, 0, 1], [0, -1, 0], [D.x0 + 12.5, y + 1.95, A.table - L[14]]))))
    add(`cross${n}`, `Layer ${n} cross panel`, 'frame', 1, () => B.crossPanel(T, P, w + 10, h - 6, [5, 5 + w]), [mul(L, mat([0, 1, 0], [0, 0, 1], [1, 0, 0], [D.x0 + 12.5 + cx - 1.95, D.wingA - 5, A.table - L[14]]))])
  }
  const name = v => v === V ? 'START' : model.vocab[v]
  if (how.entry === 'drums') { // codes of all words on two drums: newest word and the word before
    const words = Array.from({ length: V + 1 }, (_, v) => v), dd = drumDims(V + 1), ya = P.sense - (D1.ext || 0) - dd.core - DRUM.tooth, za = P.strip / 2 + .15, r1 = 36, r2 = 11.5, xe = A.e01 * P.pitch + r2, x = [-r1 - 4.2, xe + .5]
    add('drum1', 'Word drum: newest word', 'keys', 1, () => drum(T, P, words.map(v => model.E[0][v]), words.map(v => `${v + 1} ${name(v)}`), 1, r1), [mul(W1L, mat([0, 1, 0], [0, 0, 1], [1, 0, 0], [-r1, ya, za]))], { trained: true, move: 'drum', layer: 1, slot: 0, lay: 'drum' })
    add('drum2', 'Word drum: word before', 'keys', 1, () => drum(T, P, words.map(v => model.E[1][v]), words.map(v => `${v + 1}`), -1, r2), [mul(W1L, mat([0, 1, 0], [0, 0, -1], [-1, 0, 0], [xe, ya, za]))], { trained: true, move: 'drum', layer: 1, slot: 1, lay: 'drum' })
    add('drumstand', 'Drum stand', 'frame', 1, () => drumStand(T, P, D1, B.dockPegs(P, 0, A.e01), ya, za, x), [W1L], { lay: 'y' })
    add('drumrod', 'Drum rod', 'frame', 1, () => drumRod(T, x[1] - x[0] + 7), [mul(W1L, move(x[0] - 1.5, ya, za))])
    add('dock1', 'Key dock: recalled word, layer 1', 'frame', 1, () => B.dock(T, P, D1, A.e01 + A.gap1, [es[2]], true), [W1L], { lay: 'y' })
  } else add('dock1', 'Key dock: newest, previous, recalled', 'frame', 1, () => B.dock(T, P, D1, 0, es), [W1L], { lay: 'y' })
  add('dock2', 'Key dock: recalled word', 'frame', 1, () => B.dock(T, P, D2, from, [es[2]], true), [W2L], { lay: 'y' })
  if (pins.length) add('pin', 'Parking pin', 'frame', pins.length + 1, () => B.parkPin(T), pins)
  add('peg', 'Peg', 'frame', pegs.length + 2, () => B.peg(T, P, 11.5), pegs)
  if (longs.length) add('longpeg', 'Long peg', 'frame', longs.length + 1, () => B.peg(T, P, 19), longs)
  if (kinds[1] === 'balls') add('bail', 'Reading bar', 'moving', 1, () => B.bail(T, P, D2), [mul(regAt(W2L, D2), move(0, D2.exit - 1.5, -3.3))], { move: 'bail', layer: 2 })
  const kinds3 = [...new Set(model.Q.filter(q => q < model.C))].sort()
  if (A.memory === 'rail') {
    add('rail', 'Poem rail', 'frame', 1, () => B.rail(T, P, es[2]), [], { loose: true })
    add('finderA', 'Recall finder, tracks 1 and 2', 'moving', 1, () => B.finder(T, P, es[2], true), [], { loose: true })
    add('finderB', 'Recall finder, tracks 3 and 4', 'moving', 1, () => B.finder(T, P, es[2], false), [], { loose: true })
  } else if (kinds3.length) add('memory', 'Memory: a compartment for each kind of word', 'frame', 1, () => pigeonholes(T, es[2] * P.pitch + 5, B.KEYW + 1.5, kinds3.map(k => `KIND ${k + 1}`)), [], { loose: true })
  if (how.entry !== 'drums') for (let v = 0; v <= V; v++) if (!only || only.test('key')) add(`key-${name(v)}`.replace('—', 'dash').replace('.', 'stop').replace(',', 'comma'), `Word key "${name(v)}"`, 'keys', 1, () => B.wordKey(T, P, model.E[0][v], model.E[1][v], name(v), q(v)), [], { trained: true, key: v })
  for (const [v, k] of [...S.words, [V, 1]]) add(`recall-${name(v)}`.replace('—', 'dash').replace(',', 'comma'), `Recall tablet "${v === V ? 'nothing' : name(v)}"`, 'keys', A.memory === 'rail' ? 2 * k : 2, () => B.echoKey(T, P, model.E[2][v], v === V ? 'NOTHING' : name(v), v === V ? null : model.K[v]), [], { trained: true, tablet: v })
  return { ...A, parts, T, W1L, W2L }
}
export const transformSolid = (s, m) => s.transform(m)
