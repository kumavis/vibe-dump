#!/usr/bin/env node
// Headless playtest for The Undecided Keep: three bots, determinism, fuzz.
// Usage: node tools/playtest.mjs [--seeds 200] [--only random,naive,skilled,det,fuzz,gen]
//        [--fuzz 2000] [--from 2] [--set key=JSON]
//   --from 2   start each run on floor 2 (a returning player who has cleared practice)
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'all')
const FROM = +opt('from', 1)
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}
const want = what => ONLY === 'all' || ONLY.split(',').includes(what)
const MAX_TURNS = 600

function startRun(seed, from = FROM) {
  let s = S.newRun(seed)
  if (from > 1) {
    const g = S.genFloor(s.seedNum, from - 1)
    s = S.floorState(g, { seed: s.seed, seedNum: s.seedNum, hearts: S.PARAMS.hearts, turn: 0, score: 0 })
  }
  return s
}

// ---------- bots ----------
const nbOf = s => S.neighbours(s.w, s.h)
const moveTo = (s, j) => ({ type: 'move', d: S.dirTo(s.w, s.pos, j) })

function randomBot(rng) {
  return s => { const a = S.legalActions(s); return a[Math.floor(rng() * a.length)] }
}

// naive: shortest path to the exit through everything not known to be a Wall or Monster,
// treating every undecided cell as open floor. Avoids standing next to a known monster when
// that costs nothing extra (+3 per such cell). Never reads what a cell could become.
function naive(s) {
  const n = s.w * s.h, nb = nbOf(s)
  const danger = i => nb[i].some(j => s.tiles[j] === S.MON)
  const dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false)
  dist[s.pos] = 0
  for (;;) {
    let u = -1
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0 || u === s.exit) break
    done[u] = true
    for (const j of nb[u]) {
      const t = s.tiles[j]
      if (t === S.WALL || t === S.MON) continue
      const c = dist[u] + 1 + (danger(j) ? 3 : 0)
      if (c < dist[j]) { dist[j] = c; prev[j] = u }
    }
  }
  if (dist[s.exit] === Infinity) return { type: 'wait' }
  let j = s.exit
  while (prev[j] !== s.pos) j = prev[j]
  return moveTo(s, j)
}

// skilled: two-move look-ahead against the real Author (whose rule is public, so a player
// can run it in their head), scoring the result by reading possibility sets: the route
// length, how many undecided cells on the route could still turn into a Wall or Monster
// the Author can pay for, the lamp margin and hearts.
// The skilled bot's reading of a position. It plans a route that prefers cells whose
// possibility sets hold no harm the Author can pay for, then prices that route the way the
// Author will actually play it: the Author spends on the first cells along it that it can
// afford to spoil, and then has nothing left. Costs are in turns of lamp.
const HEART = +opt('heart', 7) // a heart is worth this many turns of lamp
const RISK_W = +opt('riskw', 2), RISK_M = +opt('riskm', 4)
function riskyRoute(s) {
  const n = s.w * s.h, nb = nbOf(s)
  const nearMon = new Array(n).fill(false)
  for (let m = 0; m < n; m++) if (s.tiles[m] === S.MON) for (const j of nb[m]) nearMon[j] = true
  const canW = s.malice >= S.PARAMS.wallCost, canM = s.malice >= S.PARAMS.monsterCost
  const step = j => {
    const t = s.tiles[j]
    if (t === S.WALL) return Infinity
    let c = 1 + (nearMon[j] && j !== s.exit ? HEART : 0)
    if (t === S.MON) c += HEART + 1
    if (t < 0) {
      if (!(s.dom[j] & S.PASS)) return Infinity
      if (canW && (s.dom[j] & S.bit(S.WALL))) c += 0.5
      if (canM && (s.dom[j] & S.bit(S.MON))) c += 1
    }
    return c
  }
  const dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false)
  dist[s.pos] = 0
  for (;;) {
    let u = -1
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0 || u === s.exit) break
    done[u] = true
    for (const j of nb[u]) { const c = dist[u] + step(j); if (c < dist[j]) { dist[j] = c; prev[j] = u } }
  }
  if (dist[s.exit] === Infinity) return Infinity
  // price the route with the Author's budget
  let budget = s.malice, cost = 0
  for (let j = s.exit; j !== s.pos; j = prev[j]) {
    // walk is reversed, but only the set of spends matters for the estimate
    const t = s.tiles[j]
    cost += 1
    if (nearMon[j] && j !== s.exit) cost += HEART
    if (t === S.MON) cost += HEART + 1
    if (t < 0) {
      if (budget >= S.PARAMS.monsterCost && (s.dom[j] & S.bit(S.MON))) { cost += RISK_M; budget -= S.PARAMS.monsterCost }
      else if (budget >= S.PARAMS.wallCost && (s.dom[j] & S.bit(S.WALL))) { cost += RISK_W; budget -= S.PARAMS.wallCost }
    }
  }
  return cost
}
function value(s, s0) {
  if (s.status === 'won') return 1e6 + s.hearts * 100
  if (s.status === 'dead') return -1e6
  if (s.floor !== s0.floor) return (s.floor - s0.floor) * 1e5 + s.hearts * 100 + s.lamp
  const c = riskyRoute(s)
  let v = s.lamp - c + HEART * s.hearts // lamp margin left after the expected route
  if (S.route(s).len > s.lamp) v -= 100 // cannot make it any more
  return v
}
// It remembers the boards it has stood on this floor and will not go back to one.
const boardKey = s => s.floor + '|' + s.pos + '|' + s.tiles.join('')
function makeSkilled() {
  const seen = new Map()
  return s => {
    seen.set(boardKey(s), (seen.get(boardKey(s)) || 0) + 1)
    return skilledMove(s, seen)
  }
}
const DEPTH = +opt('depth', 2)
function lookahead(s, s0, seen, d) {
  const v1 = value(s, s0) - 50 * (seen.get(boardKey(s)) || 0)
  if (d <= 1 || s.status !== 'play' || s.floor !== s0.floor) return v1
  let v2 = -Infinity
  for (const b of S.legalActions(s)) {
    if (b.type === 'wait') continue
    v2 = Math.max(v2, lookahead(S.step(s, b), s0, seen, d - 1))
  }
  return v2 > -Infinity ? v2 + 0.01 * v1 : v1 // judged by its best follow-up, then by itself
}
function skilledMove(s, seen) {
  let best = null, bestV = -Infinity
  for (const a of S.legalActions(s)) {
    if (a.type === 'wait') continue
    const v = lookahead(S.step(s, a), s, seen, DEPTH)
    if (v > bestV) { bestV = v; best = a }
  }
  return best || { type: 'wait' }
}

function play(seed, bot) {
  let s = startRun(seed)
  const actions = []
  while (s.status === 'play' && s.turn < MAX_TURNS) {
    const a = bot(s)
    actions.push(a)
    s = S.step(s, a)
  }
  return { s, actions }
}

// ---------- table ----------
const median = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0 }
function table(name, mk) {
  const t0 = Date.now()
  const res = []
  for (let i = 0; i < SEEDS; i++) res.push(play('seed' + i, mk(i)).s)
  const wins = res.filter(s => s.status === 'won').length
  const causes = {}
  for (const s of res) if (s.status !== 'won') { const c = s.status === 'dead' ? `${s.cause}@f${s.floor + 1}` : 'timeout'; causes[c] = (causes[c] || 0) + 1 }
  const turns = res.map(s => s.turn)
  const reached = {}
  for (const s of res) reached[s.floor + 1] = (reached[s.floor + 1] || 0) + 1
  console.log(`${name.padEnd(8)} win ${(100 * wins / SEEDS).toFixed(1).padStart(5)}%  turns med ${String(median(turns)).padStart(3)} (min ${Math.min(...turns)}, max ${Math.max(...turns)})  score med ${String(median(res.map(s => s.score))).padStart(3)}  hearts lost/run ${(res.reduce((a, s) => a + (S.PARAMS.hearts - s.hearts), 0) / SEEDS).toFixed(2)}  causes ${JSON.stringify(causes)}  last floor ${JSON.stringify(reached)}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
  return res
}

console.log(`The Undecided Keep playtest: ${SEEDS} seeds${FROM > 1 ? `, runs start on floor ${FROM}` : ''}`)
if (want('gen')) {
  const t0 = Date.now()
  const pars = S.PARAMS.malice.map(() => []), tries = S.PARAMS.malice.map(() => [])
  for (let i = 0; i < SEEDS; i++) for (let f = 1; f < S.PARAMS.floors; f++) {
    const g = S.genFloor(S.hashSeed('seed' + i), f)
    pars[f].push(g.par); tries[f].push(g.tries)
  }
  for (let f = 1; f < S.PARAMS.floors; f++) console.log(`gen floor ${f + 1} (${S.SAMPLES[S.PARAMS.floorSample[f]].name}): par med ${median(pars[f])} (${Math.min(...pars[f])}-${Math.max(...pars[f])}), retries mean ${(tries[f].reduce((a, b) => a + b, 0) / SEEDS).toFixed(2)}`)
  console.log(`gen: ${((Date.now() - t0) / SEEDS).toFixed(1)} ms per seed (5 generated floors, search included)`)
  // practice floor: the plain line fails, the forcing line wins
  const plain = play('p', naive).s
  console.log(`practice floor: naive ${plain.floor > 0 ? 'CLEARED (bad)' : 'fails (' + plain.cause + ')'}; search par ${S.searchPar(S.genFloor(0, 0))}`)
}
if (want('random')) { const r = S.makeRng(7); table('random', () => randomBot(r)) }
if (want('naive')) table('naive', () => naive)
if (want('skilled')) table('skilled', () => makeSkilled())

if (want('det')) {
  let ok = 0
  for (let i = 0; i < 50; i++) {
    const r = S.makeRng(1000 + i)
    const bot = i % 2 ? makeSkilled() : randomBot(r)
    const { s, actions } = play('det' + i, bot)
    let t = startRun('det' + i)
    for (const a of actions) t = S.step(t, a)
    if (JSON.stringify(t) === JSON.stringify(s)) ok++
  }
  console.log(`determinism: ${ok}/50 replays identical`)
}

if (want('fuzz')) {
  const t0 = Date.now()
  let steps = 0, bad = 0, tears = 0
  const fail = (msg, s) => { if (bad++ < 5) console.log('  INVARIANT', msg, 'seed', s.seed, 'floor', s.floor + 1, 'turn', s.turn) }
  for (let i = 0; i < FUZZ; i++) {
    const r = S.makeRng(50000 + i)
    let s = startRun('fuzz' + i, 1 + (i % S.PARAMS.floors)) // every floor gets fuzzed
    while (s.status === 'play' && s.turn < MAX_TURNS) {
      const acts = S.legalActions(s)
      // random, but biased toward moving so runs reach later floors too
      const a = r() < 0.15 ? acts[Math.floor(r() * acts.length)] : (r() < 0.5 ? naive(s) : acts[Math.floor(r() * acts.length)])
      s = S.step(s, a); steps++
      check(s, fail)
    }
    tears += s.tears
  }
  console.log(`fuzz: ${FUZZ} runs, ${steps} steps, ${bad} invariant failures, ${tears} tears (cells with no legal tile) in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
  if (bad) process.exitCode = 1
}

function check(s, fail) {
  const { compat } = S.RULES[s.sample]
  const nb = S.neighbours(s.w, s.h)
  if (!(s.hearts >= 0 && s.hearts <= S.PARAMS.hearts)) fail('hearts ' + s.hearts, s)
  if (!(s.lamp >= 0)) fail('lamp ' + s.lamp, s)
  if (!(s.malice >= 0)) fail('malice ' + s.malice, s)
  if (s.status === 'won') return
  const t = s.tiles[s.pos]
  if (t !== S.HALL && t !== S.ROOM) fail('standing on ' + t, s)
  for (let i = 0; i < s.tiles.length; i++) {
    if (s.tiles[i] < 0) { if (!s.dom[i]) fail('empty domain at ' + i, s); continue }
    if (s.dom[i] !== S.bit(s.tiles[i])) fail('decided cell domain mismatch at ' + i, s)
    for (const j of nb[i]) if (s.tiles[j] >= 0 && !(compat[s.tiles[i]] & S.bit(s.tiles[j]))) fail(`rule broken ${i}-${j}`, s)
  }
  // domains must equal a fresh recomputation (no stale or over-tight sets)
  const fresh = S.computeDomains(s.w, s.h, s.tiles, compat)
  if (!fresh) fail('domains contradict', s)
  else for (let i = 0; i < fresh.length; i++) if (fresh[i] !== s.dom[i]) { fail('stale domain at ' + i, s); break }
  if (S.routeLen(s.w, s.h, s.tiles, s.dom, s.pos, s.exit) === Infinity) fail('exit cut off', s)
  // the filler completion exists: every undecided cell can be floor (Hall or Room)
  for (let i = 0; i < s.tiles.length; i++) if (s.tiles[i] < 0 && !(s.dom[i] & S.PASS)) fail('undecided cell cannot be floor at ' + i, s)
}
