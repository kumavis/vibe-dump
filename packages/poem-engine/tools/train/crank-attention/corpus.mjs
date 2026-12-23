// The poems the small crank machine learns from.   node tools/train/crank-attention/corpus.mjs [poems] [seed] > poems.json
// Every line is two pieces: a place or a question, then a creature. A poem stays high or low until a question calls back a creature from an earlier line; the poem goes on from there.
// Whoever was seen last at a place is the one who is there: a question is answered with one of those.
// The first four lines are the opening: who is where. A blank line follows it.
// The machine is not told any of this. It gets the lines and nothing else.
import { rngOf } from '../../../src/poet.js'
const HIGH = { 'on the hill': [['a crow', 3], ['a hare', 3], ['a moth', 1], ['an owl', 1]], 'in the oak': [['an owl', 3], ['a moth', 3], ['a crow', 2], ['a hare', 1]] }
const LOW = { 'in the reeds': [['a frog', 3], ['a heron', 3], ['a newt', 2], ['a duck', 1]], 'by the pond': [['a duck', 3], ['a newt', 3], ['a frog', 1], ['a heron', 2]] }, ASK = { 'who is high?': HIGH, 'who is low?': LOW }
export const OPENING = 4
export function corpus(N, seed = 1) { const rng = rngOf(seed), pick = a => a[Math.floor(rng() * a.length)], weigh = a => { let r = rng() * a.reduce((x, y) => x + y[1], 0); return a.find(q => (r -= q[1]) < 0)[0] }
  return Array.from({ length: N }, () => { const poem = Object.entries({ ...HIGH, ...LOW }).sort(() => rng() - .5).map(([p, a]) => [p, weigh(a)]); let side = rng() < .5 ? HIGH : LOW, n = OPENING + 6 + Math.floor(rng() * 7)
    while (poem.length < n) { if (poem.length > OPENING && rng() < .32) { const q = pick(Object.keys(ASK)); side = ASK[q]; const there = {}; for (const [p, c] of poem) if (p in side) there[p] = c; poem.push([q, pick(Object.values(there))]) } else { const p = pick(Object.keys(side)); poem.push([p, weigh(side[p])]) } }
    return poem }) }
if (process.argv[1]?.endsWith('corpus.mjs')) console.log(JSON.stringify(corpus(+(process.argv[2] || 4000), +(process.argv[3] || 1))))
