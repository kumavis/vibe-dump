// Slope Warden: every rule of the game. Pure and deterministic: no DOM, no Math.random,
// no Date. State is plain data (arrays and numbers), so structuredClone and JSON both work.

export const PARAMS = {
  W: 15, // columns
  H: 18, // rows, counting the village row at the bottom
  STORMS: 5,
  TURNS: 10, // turns per storm
  FLAKES: [3, 3, 4, 4, 5], // snowflakes per turn, by storm
  CHARGES: 3, // blasts given at the start of each storm
  CARRY: 2, // unspent blasts that carry into the next storm
  SHOVEL_ROWS: 2, // the shovel crew works this many rows above the village, no higher
  THRESH: 4, // a snow patch holding this many spills
  HOUSE_CAP: 4, // a house holding this many falls
  HOUSES: 5,
  LOSE_AT: 3, // houses down that end the run
  SPURS: [6, 9], // rock spurs per mountain (min, max)
  SPUR_LEN: [1, 3],
  // starting snow: chance of 0,1,2,3 at the summit and at the foot, blended by row
  LOAD_TOP: [0.05, 0.2, 0.4, 0.35],
  LOAD_FOOT: [0.3, 0.35, 0.25, 0.1],
  SNOW_TOP_BIAS: 1.5, // snowfall weight: 1 + bias at the summit, 1 at the foot
  LESSON: true, // storm 1, turn 1 opens on a planted fuse that only a blast defuses
  LESSON_ROW: [7, 10],
  GEN_TRIES: 40,
  GEN_CHECK: true, // false skips the checks (the fuzz uses it to cover raw generator output fast)
  SCORE_HOUSE: 100,
  SCORE_CHARGE: 10,
}

export const SNOW = 0, ROCK = 1, HOUSE = 2, FIELD = 3, RUIN = 4
export const HOUSE_NAMES = ['Bakery', 'Chapel', 'School', 'Mill', 'Inn']
export const FEATURES = { gully: 'a gully', ridge: 'a split ridge' }

// ---------- seeded RNG ----------
function hashStr(str) {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return (h ^= h >>> 16) >>> 0
}
export function makeRng(seed) {
  let a = hashStr(String(seed))
  const next = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), // inclusive
    pick: arr => arr[Math.floor(next() * arr.length)],
    weighted: ws => {
      let s = 0
      for (const w of ws) s += w
      let r = next() * s
      for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r < 0) return i }
      return ws.length - 1
    },
  }
}

// ---------- geometry ----------
export const rc = i => [(i / PARAMS.W) | 0, i % PARAMS.W]
export const cellName = i => {
  const [r, c] = rc(i)
  return String.fromCharCode(65 + c) + (r + 1)
}
export const villageRow = () => PARAMS.H - 1

// ---------- the counting rule ----------
// A snow patch holding THRESH or more spills THRESH: 2 straight down, 1 down-left, 1 down-right.
// Snow pushed off a side edge, into rock, onto a field or onto a fallen house is gone.
// A house keeps what it is given and falls at HOUSE_CAP. Topples go in waves: every patch
// over the line spills at once, then the patches that went over because of it, and so on.
// The rule is abelian, so the order inside a wave never changes the final board.
function newOut(rec) {
  return { rec, act: [], snow: [], hits: {}, collapsed: [], lost: { rock: 0, edge: 0, field: 0 }, topples: 0 }
}
function deliver(load, mat, j, n, out, phase, w) {
  const m = mat[j]
  if (m === SNOW) { load[j] += n; return }
  if (m === ROCK) { out.lost.rock += n; return }
  if (m === FIELD || m === RUIN) { out.lost.field += n; return }
  // a standing house
  load[j] += n
  out.hits[j] = (out.hits[j] || 0) + n
  if (load[j] >= PARAMS.HOUSE_CAP) { mat[j] = RUIN; out.collapsed.push({ i: j, phase, w }) }
}
function settle(load, mat, seeds, out, phase, w0) {
  const W = PARAMS.W, T = PARAMS.THRESH
  let wave = [...new Set(seeds)].filter(i => mat[i] === SNOW && load[i] >= T).sort((a, b) => a - b)
  let w = w0
  const list = out[phase]
  while (wave.length) {
    const next = new Set()
    for (const i of wave) {
      if (load[i] < T) continue
      load[i] -= T
      out.topples++
      const c = i % W
      const sends = out.rec ? [] : null
      const send = (j, n) => {
        deliver(load, mat, j, n, out, phase, w)
        if (sends) sends.push([j, n])
        if (mat[j] === SNOW && load[j] >= T) next.add(j)
      }
      send(i + W, 2)
      if (c > 0) send(i + W - 1, 1); else { out.lost.edge += 1; if (sends) sends.push([-1, 1]) }
      if (c < W - 1) send(i + W + 1, 1); else { out.lost.edge += 1; if (sends) sends.push([-2, 1]) }
      if (load[i] >= T) next.add(i)
      if (out.rec) list.push({ w, i, sends })
    }
    wave = [...next].sort((a, b) => a - b)
    w++
  }
  return w
}

// One whole turn on raw arrays (mutated in place): the action, then this turn's snowfall.
export function applyTurn(load, mat, action, flakes, rec = false) {
  const out = newOut(rec)
  const W = PARAMS.W
  if (action.type === 'blast') {
    const i = action.i, k = load[i]
    load[i] = 0
    deliver(load, mat, i + W, k, out, 'act', 0)
    if (rec) out.act.push({ w: 0, i, sends: [[i + W, k]], blast: true })
    out.topples++
    settle(load, mat, [i + W], out, 'act', 1)
  } else if (action.type === 'shovel') {
    load[action.i] -= 1
    load[action.i + action.d] += 1 // a shovel never fills a patch to the line, so nothing spills
  }
  for (const f of flakes) load[f] += 1
  settle(load, mat, flakes, out, 'snow', 0)
  return out
}

// ---------- actions ----------
export function shovelOk(s, i, d) {
  const W = PARAMS.W
  const c = i % W, j = i + d
  if (c + d < 0 || c + d >= W) return false
  if (((i / W) | 0) < PARAMS.H - 1 - PARAMS.SHOVEL_ROWS) return false
  return s.mat[i] === SNOW && s.load[i] >= 1 && s.mat[j] === SNOW && s.load[j] <= PARAMS.THRESH - 2
}
export function blastOk(s, i) {
  return s.charges > 0 && s.mat[i] === SNOW && s.load[i] >= 1
}
export function isLegal(s, a) {
  if (s.status !== 'playing' || !a) return false
  if (a.type === 'pass') return true
  if (!Number.isInteger(a.i) || a.i < 0 || a.i >= s.load.length) return false
  if (a.type === 'blast') return blastOk(s, a.i)
  if (a.type === 'shovel') return (a.d === 1 || a.d === -1) && shovelOk(s, a.i, a.d)
  return false
}
export function legalActions(s) {
  if (s.status !== 'playing') return []
  const res = [{ type: 'pass' }]
  for (let i = 0; i < s.load.length; i++) {
    if (s.mat[i] !== SNOW || s.load[i] < 1) continue
    if (s.charges > 0) res.push({ type: 'blast', i })
    if (shovelOk(s, i, -1)) res.push({ type: 'shovel', i, d: -1 })
    if (shovelOk(s, i, 1)) res.push({ type: 'shovel', i, d: 1 })
  }
  return res
}
export const forecast = s => (s.status === 'playing' ? s.deck[s.turn] : [])
export const turnsLeftInStorm = s => PARAMS.TURNS - (s.turn % PARAMS.TURNS)
export const housesDown = s => s.houses.filter(h => s.mat[h] === RUIN).length

export function describeAction(a) {
  if (!a || a.type === 'pass') return 'Pass'
  if (a.type === 'blast') return `Blast ${cellName(a.i)}`
  return `Shovel ${cellName(a.i)} ${a.d < 0 ? 'left' : 'right'}`
}

// ---------- state ----------
function cloneState(s) {
  return { ...s, load: s.load.slice(), mat: s.mat.slice(), actions: s.actions.slice(), log: s.log.slice() }
}

// The exact result of an action this turn, snowfall included. Free, and what the screen draws.
export function preview(s, action) {
  const load = s.load.slice(), mat = s.mat.slice()
  const out = applyTurn(load, mat, action, forecast(s), true)
  return { ...out, load, mat }
}

export function step(state, action) {
  if (!isLegal(state, action)) throw new Error('illegal action ' + JSON.stringify(action))
  const s = cloneState(state)
  const flakes = s.deck[s.turn]
  const before = s.load.slice()
  const out = applyTurn(s.load, s.mat, action, flakes, true)
  if (action.type === 'blast') { s.charges -= 1; s.blasts += 1 }
  if (action.type === 'shovel') s.shovels += 1
  s.actions.push(action)
  s.last = { turn: s.turn, action, flakes, before, ...out }
  delete s.last.rec
  s.log.push({ turn: s.turn, action, collapsed: out.collapsed.map(c => c.i), topples: out.topples, charges: s.charges })
  s.lost.rock += out.lost.rock; s.lost.edge += out.lost.edge; s.lost.field += out.lost.field
  s.turn += 1
  const down = housesDown(s)
  if (down >= PARAMS.LOSE_AT) {
    s.status = 'lost'
  } else if (s.turn % PARAMS.TURNS === 0) {
    s.storm += 1
    if (s.storm >= PARAMS.STORMS) s.status = 'won'
    else s.charges = Math.min(s.charges, PARAMS.CARRY) + PARAMS.CHARGES
  }
  s.score = scoreOf(s)
  return s
}
export function scoreOf(s) {
  return (PARAMS.HOUSES - housesDown(s)) * PARAMS.SCORE_HOUSE + s.charges * PARAMS.SCORE_CHARGE
}

// ---------- generation ----------
function snowWeights(mat) {
  const ws = [], cells = []
  const H = PARAMS.H, W = PARAMS.W
  for (let i = 0; i < (H - 1) * W; i++) if (mat[i] === SNOW) {
    const r = (i / W) | 0
    cells.push(i)
    ws.push(1 + PARAMS.SNOW_TOP_BIAS * (1 - r / (H - 2)))
  }
  return { ws, cells }
}

function build(seed, attempt) {
  const { W, H } = PARAMS
  const rng = makeRng(seed + '#' + attempt)
  const N = W * H
  const mat = new Array(N).fill(SNOW)
  const load = new Array(N).fill(0)
  const V = H - 1
  for (let c = 0; c < W; c++) mat[V * W + c] = FIELD
  // houses: five columns, at least two apart
  let cols
  for (;;) {
    cols = []
    for (let k = 0; k < PARAMS.HOUSES; k++) cols.push(rng.int(1, W - 2))
    cols.sort((a, b) => a - b)
    if (cols.every((c, k) => k === 0 || c - cols[k - 1] >= 2) && new Set(cols).size === cols.length) break
  }
  const names = HOUSE_NAMES.slice()
  for (let k = names.length - 1; k > 0; k--) { const j = rng.int(0, k); [names[k], names[j]] = [names[j], names[k]] }
  const houses = cols.map(c => V * W + c)
  for (const h of houses) mat[h] = HOUSE
  const feature = rng.pick(Object.keys(FEATURES))
  const protect = new Set() // cells the feature or the lesson keeps open
  // the lesson house and its fuse
  const inner = cols.filter(c => c >= 2 && c <= W - 3)
  let lessonCol = rng.pick(inner.length ? inner : cols)
  let ridgeC = -1
  if (feature === 'ridge') {
    const opts = []
    for (let c = 4; c <= W - 5; c++) if (!cols.includes(c) && Math.abs(c - lessonCol) > 1) opts.push(c)
    ridgeC = opts.length ? rng.pick(opts) : -1
    if (ridgeC >= 0) for (let r = 1; r <= H - 4; r++) mat[r * W + ridgeC] = ROCK
  }
  if (feature === 'gully') {
    // rock walls two columns either side of the gully house, from mid-slope to two rows above the village
    const top = rng.int(3, 6)
    for (let r = top; r <= H - 3; r++) {
      for (const c of [lessonCol - 2, lessonCol + 2]) if (c >= 0 && c < W && !(r % 5 === 0 && rng.next() < 0.5)) mat[r * W + c] = ROCK
    }
    for (let r = 0; r < V; r++) for (let c = lessonCol - 1; c <= lessonCol + 1; c++) protect.add(r * W + c)
  }
  // spurs: short strokes of rock, never inside the gully
  const nSp = rng.int(PARAMS.SPURS[0], PARAMS.SPURS[1])
  for (let k = 0; k < nSp; k++) {
    let r = rng.int(2, H - 4), c = rng.int(0, W - 1)
    const len = rng.int(PARAMS.SPUR_LEN[0], PARAMS.SPUR_LEN[1])
    const dc = rng.pick([-1, 0, 0, 1])
    for (let t = 0; t < len && r < H - 2 && c >= 0 && c < W; t++) {
      const i = r * W + c
      if (!protect.has(i)) mat[i] = ROCK
      r++; c += dc
    }
  }
  // starting snow, heavier near the summit
  for (let i = 0; i < V * W; i++) if (mat[i] === SNOW) {
    const t = ((i / W) | 0) / (V - 1)
    const ws = PARAMS.LOAD_TOP.map((p, k) => p * (1 - t) + PARAMS.LOAD_FOOT[k] * t)
    load[i] = rng.weighted(ws)
  }
  for (const h of houses) load[h] = rng.weighted([0.5, 0.35, 0.15])
  // the lesson: a loaded patch above a rock spur, heading two fuses of 3s down to a house holding 3
  let lesson = null
  if (PARAMS.LESSON) {
    const c = lessonCol, r0 = rng.int(PARAMS.LESSON_ROW[0], PARAMS.LESSON_ROW[1])
    const head = r0 * W + c
    mat[head] = SNOW; load[head] = 3
    mat[(r0 + 1) * W + c] = ROCK
    for (let r = r0 + 1; r <= V - 1; r++) {
      for (const cc of [c - 1, c + 1]) { mat[r * W + cc] = SNOW; load[r * W + cc] = 3 }
      if (r >= r0 + 2) { mat[r * W + c] = SNOW; load[r * W + c] = 0 }
    }
    // the patches beside the head hold little, so the slide reads as starting at the head
    for (const cc of [c - 1, c + 1]) if (mat[r0 * W + cc] === SNOW) load[r0 * W + cc] = Math.min(load[r0 * W + cc], 1)
    load[V * W + c] = 3
    lesson = { head, house: V * W + c }
  }
  // the storm deck, pre-rolled
  const { ws, cells } = snowWeights(mat)
  const deck = []
  for (let s = 0; s < PARAMS.STORMS; s++) for (let t = 0; t < PARAMS.TURNS; t++) {
    const n = PARAMS.FLAKES[Math.min(s, PARAMS.FLAKES.length - 1)]
    const fl = []
    for (let k = 0; k < n; k++) fl.push(cells[rng.weighted(ws)])
    deck.push(fl.sort((a, b) => a - b))
  }
  if (lesson) deck[0] = [lesson.head, lesson.head]
  const nameOf = {}
  houses.forEach((h, k) => { nameOf[h] = names[k] })
  return {
    seed: String(seed), attempt, feature, ridgeC, lessonCol, lesson,
    load, mat, houses, nameOf, deck,
    turn: 0, storm: 0, charges: PARAMS.CHARGES, status: 'playing', score: 0,
    blasts: 0, shovels: 0, actions: [], log: [], last: null,
    lost: { rock: 0, edge: 0, field: 0 },
  }
}

// checks a candidate mountain must pass before anyone plays it
export function checkLesson(s) {
  if (!s.lesson) return { ok: true }
  const fl = s.deck[0]
  const run = a => applyTurn(s.load.slice(), s.mat.slice(), a, fl, false).collapsed.length
  if (run({ type: 'pass' }) === 0) return { ok: false, why: 'pass is safe' }
  for (const a of legalActions(s)) if (a.type === 'shovel' && run(a) === 0) return { ok: false, why: 'a shovel saves it' }
  if (run({ type: 'blast', i: s.lesson.head }) > 0) return { ok: false, why: 'the blast does not save it' }
  return { ok: true }
}
export function playOut(s, policy, maxTurns = 1000) {
  let k = 0
  while (s.status === 'playing' && k++ < maxTurns) s = step(s, policy(s))
  return s
}
export const passPolicy = () => ({ type: 'pass' })

const genCache = new Map()
export function newGame(seed) {
  const key = seed + '|' + JSON.stringify(PARAMS)
  if (genCache.has(key)) return genCache.get(key)
  let s = null
  const rejects = {}
  for (let a = 0; a < PARAMS.GEN_TRIES; a++) {
    s = build(seed, a)
    const why = !PARAMS.GEN_CHECK ? null : (() => {
      const l = checkLesson(s)
      if (!l.ok) return 'lesson: ' + l.why
      if (playOut(s, passPolicy).status !== 'lost') return 'passing survives'
      if (playOut(s, st => plan(st, ORACLE)).status !== 'won') return 'not winnable by the checker'
      return null
    })()
    if (!why) { s.gen = { tries: a + 1, rejects, verified: true }; break }
    rejects[why] = (rejects[why] || 0) + 1
    s.gen = { tries: a + 1, rejects, verified: false }
  }
  if (genCache.size > 400) genCache.clear()
  genCache.set(key, s)
  return s
}
export function clearGenCache() { genCache.clear() }

// ---------- the warden's planner (used by the generator check and the bots) ----------
// Value of a board for the village: lower is better.
const HOUSE_PAIN = [0, 1, 3, 8]
function villagePain(load, mat, houses) {
  let v = 0, down = 0
  for (const h of houses) {
    if (mat[h] === RUIN) { v += 60; down++ } else v += HOUSE_PAIN[Math.min(3, load[h])]
  }
  if (down >= PARAMS.LOSE_AT) v += 100000
  return v
}
function snowMass(load, mat) {
  let m = 0
  for (let i = 0; i < load.length; i++) if (mat[i] === SNOW) m += load[i]
  return m
}
// what one more flake could cost: every patch at THRESH-1 probed with one extra load,
// weighted by the chance next turn's snowfall lands on it
function flakeRisk(load, mat, houses, nFlakes) {
  const { ws, cells } = snowWeights(mat)
  let tot = 0
  for (const w of ws) tot += w
  const base = villagePain(load, mat, houses)
  let risk = 0
  for (let k = 0; k < cells.length; k++) {
    const i = cells[k]
    if (load[i] !== PARAMS.THRESH - 1) continue
    const p = Math.min(1, (nFlakes * ws[k]) / tot)
    const L = load.slice(), M = mat.slice()
    L[i] += 1
    settle(L, M, [i], newOut(false), 'snow', 0)
    risk += p * (villagePain(L, M, houses) - base)
  }
  return risk
}
export const SKILLED = { blasts: true, peek: false, K: 60, risk: 1, mass: 0.15, charge: 4 }
export const ORACLE = { blasts: true, peek: true, K: 60, risk: 1, mass: 0.15, charge: 4 }
export function plan(s, cfg = SKILLED) {
  const flakes = forecast(s)
  const acts = legalActions(s).filter(a => cfg.blasts || a.type !== 'blast')
  const tl = turnsLeftInStorm(s)
  const lastStorm = s.storm === PARAMS.STORMS - 1
  // a blast you would lose at the storm's end anyway costs nothing
  const spare = lastStorm ? s.charges : Math.max(0, s.charges - PARAMS.CARRY)
  const chargeCost = spare >= tl ? 0 : cfg.charge * (lastStorm ? 0.5 : 1)
  const scored = []
  for (const a of acts) {
    const L = s.load.slice(), M = s.mat.slice()
    applyTurn(L, M, a, flakes, false)
    const v = villagePain(L, M, s.houses) + cfg.mass * snowMass(L, M) + (a.type === 'blast' ? chargeCost : 0) + (a.type === 'shovel' ? 0.01 : 0)
    scored.push({ a, v, L, M })
  }
  scored.sort((x, y) => x.v - y.v)
  const top = scored.slice(0, cfg.K)
  if (!top.some(x => x.a.type === 'pass')) top.push(scored.find(x => x.a.type === 'pass'))
  const nextN = s.turn + 1 < s.deck.length ? s.deck[s.turn + 1].length : 0
  let best = null
  for (const x of top) {
    let v = x.v
    if (nextN) {
      if (cfg.peek) {
        const L = x.L.slice(), M = x.M.slice()
        applyTurn(L, M, { type: 'pass' }, s.deck[s.turn + 1], false)
        v += 0.5 * (villagePain(L, M, s.houses) - villagePain(x.L, x.M, s.houses))
      }
      v += cfg.risk * flakeRisk(x.L, x.M, s.houses, nextN)
    }
    if (!best || v < best.v) best = { a: x.a, v }
  }
  return best.a
}

// ---------- reading a loss ----------
// What set off the slide that took the last house, and the cheapest move on the last two
// turns that would have kept the village. `prev` is the state before the killing turn,
// `prev2` the one before that (may be null).
export function killReport(prev, action) {
  const p = preview(prev, action)
  const fatal = p.collapsed[p.collapsed.length - 1]
  const phase = fatal ? fatal.phase : 'snow'
  const steps = phase === 'act' ? p.act : p.snow
  // trace the slide back from the house to the patch that started it
  let cur = fatal ? fatal.i : -1, wMax = Infinity, trigger = -1
  while (cur >= 0) {
    let from = null
    for (const st of steps) if (st.w < wMax && st.sends.some(([j]) => j === cur) && (!from || st.w > from.w)) from = st
    if (!from) break
    trigger = from.i; cur = from.i; wMax = from.w
    if (from.w === 0) break
  }
  if (trigger < 0) trigger = action.type === 'blast' ? action.i : prev.deck[prev.turn][0]
  // the chain that trigger set off: every patch its snow reached and tipped
  const reached = new Set([trigger]), chain = new Set()
  for (const st of steps) if (reached.has(st.i)) { chain.add(st.i); for (const [j] of st.sends) reached.add(j) }
  return {
    house: fatal ? fatal.i : -1,
    houseName: fatal ? prev.nameOf[fatal.i] : '',
    phase, trigger, triggerLoad: prev.load[trigger],
    topples: chain.size, chain: [...chain], turn: prev.turn,
  }
}
const survives = (s, a) => {
  const L = s.load.slice(), M = s.mat.slice()
  applyTurn(L, M, a, forecast(s), false)
  return villagePain(L, M, s.houses) < 100000
}
const COST = { pass: 0, shovel: 1, blast: 2 }
export function findSave(prev, prev2) {
  // the killing turn itself
  const one = legalActions(prev).filter(a => survives(prev, a)).sort((a, b) => COST[a.type] - COST[b.type])
  if (one.length) return { turnsBack: 0, actions: [one[0]] }
  if (!prev2 || prev2.status !== 'playing') return null
  for (const a1 of legalActions(prev2)) {
    const s1 = step(prev2, a1)
    if (s1.status !== 'playing') continue
    const a2 = legalActions(s1).find(a => survives(s1, a))
    if (a2) return { turnsBack: 1, actions: [a1, a2] }
  }
  return null
}

export function lossText(prev, prev2, action) {
  const k = killReport(prev, action)
  const name = cellName(k.trigger)
  let cause
  if (k.phase === 'act' && action.type === 'blast') cause = `Your blast on ${name} set off a ${k.topples}-patch slide that took the ${k.houseName}, the third house down.`
  else cause = `Turn ${k.turn + 1} forecast snow on ${name}, which held ${k.triggerLoad}. The ${k.topples}-patch slide it set off took the ${k.houseName}, the third house down.`
  const save = findSave(prev, prev2)
  let lesson
  if (!save) lesson = 'Nothing on the last two turns would have held it: the pressure had built up earlier. Blast loaded 3s into rock while the chains are still broken.'
  else if (save.turnsBack === 0) lesson = `${describeAction(save.actions[0])} on turn ${k.turn + 1} would have kept the village standing.`
  else lesson = `${describeAction(save.actions[0])} on turn ${k.turn}, then ${describeAction(save.actions[1]).toLowerCase()}, would have kept the village standing.`
  return { cause, lesson, report: k, save }
}
