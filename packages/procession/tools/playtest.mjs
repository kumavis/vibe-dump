#!/usr/bin/env node
// Headless playtest for Procession. Bots play *cycles*: up to --runs runs on one hall,
// each run's record carried forward so later runs can invite it as an echo.
// Usage: node tools/playtest.mjs [--seeds 200] [--runs 8] [--only skilled,naive,random,det,fuzz,gen]
//        [--fuzz 2000] [--set houndHp=4]
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const RUNS = +opt('runs', 8)
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'all')
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}
S.clearHallCache()
const want = w => ONLY === 'all' || ONLY.split(',').includes(w)
const pct = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-'
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
const f1 = x => x.toFixed(1)
const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN }

// tiny seeded rng for the random bot (not the game's)
function rng(seed) { let a = S.hashSeed(seed); return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

// ---------- bots ----------
// Each bot: invite(hall, runs) -> indices; act(state, mem) -> action.
const endsOnPlate = (hall, r) => S.idx(r.x, r.y) === hall.plate && r.end !== 'dead'
const pathEndsOnPlate = (hall, cmds) => { const p = S.runPath(hall, cmds).at(-1); return S.idx(p.x, p.y) === hall.plate }
const got = (r, w) => r.ev.some(e => e[0] === w)

const naive = {
  // Plays the hall straight: key, gate, bell, never stepping where a hound would bite.
  // It never invites a past run.
  invite: () => [],
  act: s => S.cautiousStep(s, S.objective(s)),
}

const skilled = {
  // Knows the plate needs a body, keeps one plate run invited, and uses runs that fought
  // the hound (or got furthest) as decoys. With no decoy yet, it plays the run as an
  // instrument: charges the hound so the next run has one.
  invite(hall, runs) {
    const plate = runs.findIndex(r => endsOnPlate(hall, r))
    if (plate < 0) return []
    const score = r => (got(r, 'hound-dead') ? 100 : 0) + r.hits * 20 + (got(r, 'gate') ? 15 : 0) + (got(r, 'key') ? 8 : 0) + (got(r, 'through') ? 4 : 0)
    const others = runs.map((r, i) => ({ i, sc: score(r) })).filter(o => o.i !== plate && o.sc > 0 && !endsOnPlate(hall, runs[o.i]))
      .sort((a, b) => b.sc - a.sc || b.i - a.i).slice(0, S.PARAMS.maxEchoes - 1)
    return [plate, ...others.map(o => o.i)]
  },
  act(s, mem) {
    const you = s.bodies[0], hall = s.hall
    const plateEcho = s.bodies.some(b => b.kind === 'echo' && pathEndsOnPlate(hall, b.cmds))
    if (!plateEcho) { // first run: be the plate holder
      if (S.idx(you.x, you.y) === hall.plate) return { type: 'end' }
      return S.towards(s, hall.plate).find(a => a.type === 'move') || { type: 'wait' }
    }
    return S.troupeStep(s, mem)
  },
}

const random = {
  invite(hall, runs, r) { return runs.map((_, i) => i).filter(() => r() < 0.4).slice(0, S.PARAMS.maxEchoes) },
  act(s, mem, r) { const L = S.legalActions(s); return L[Math.floor(r() * L.length)] },
}
// For the fuzz only: random moves, but it rarely ends a run, so runs go deep into the hall.
const wanderer = {
  invite: random.invite,
  act(s, mem, r) { const L = S.legalActions(s).filter(a => a.type !== 'end' || r() < 0.02); return L[Math.floor(r() * L.length)] || { type: 'wait' } },
}
const BOTS = { naive, skilled, random, wanderer }

function playCycle(seed, bot, maxRuns, onStep) {
  const hall = S.makeHall(seed), r = rng(seed + ':bot'), runs = [], log = []
  for (let n = 1; n <= maxRuns; n++) {
    const invites = bot.invite(hall, runs, r)
    let s = S.newRun(hall, runs, invites)
    const mem = {}, actions = []
    while (s.status === 'play') {
      const a = bot.act(s, mem, r)
      actions.push(a)
      const s2 = S.step(s, a)
      if (onStep) onStep(s, a, s2)
      s = s2
    }
    const rec = S.runRecord(s)
    runs.push(rec)
    log.push({ n, status: s.status, cause: s.cause, turns: s.turn, invites, actions, digest: S.stateDigest(s) })
    if (s.status === 'won') return { seed, wonAt: n, runs, log }
  }
  return { seed, wonAt: 0, runs, log }
}

// ---------- trace one cycle (debugging) ----------
const TRACE = opt('trace', null)
if (TRACE) {
  const [sd, bn] = TRACE.split(':')
  const hall = S.makeHall(sd)
  const draw = s => { const rows = []; for (let y = 0; y < S.H; y++) { let row = ''; for (let x = 0; x < S.W; x++) { const i = S.idx(x, y); const b = s.bodies.findIndex(b => b.alive && b.x === x && b.y === y); const hd = s.hounds.find(q => q.alive && q.x === x && q.y === y); row += hd ? 'h' : b === 0 ? '@' : b > 0 ? String(s.bodies[b].run) : i === s.keyAt ? 'k' : '#.<_PGB'[hall.tiles[i]] } rows.push(row) } return rows.join('\n') }
  let first = true
  const c = playCycle(sd, BOTS[bn || 'skilled'], RUNS, (s, a, s2) => {
    if (first) { console.log(draw(s)); first = false }
    console.log(`run ${s2.run} t${s2.turn} ${a.type}${a.d ?? ''}  ` + s2.bodies.map(b => `${b.kind === 'you' ? '@' : b.run}:${b.x},${b.y} hp${b.hp}${b.key ? 'K' : ''}${b.alive ? '' : 'x'}${b.held ? 'H' : ''}`).join(' ') + ' | ' + s2.hounds.map(q => `h${q.x},${q.y} hp${q.hp} t${q.tgt}${q.alive ? '' : 'x'}`).join(' ') + (s2.status !== 'play' ? ' => ' + s2.status : ''))
    if (s2.status !== 'play') console.log(draw(s2))
  })
  console.log('won at run', c.wonAt)
  process.exit(0)
}

// ---------- table ----------
const seeds = Array.from({ length: SEEDS }, (_, i) => 'p' + i)
for (const name of ['skilled', 'naive', 'random']) {
  if (!want(name)) continue
  const t0 = Date.now()
  const res = seeds.map(sd => playCycle(sd, BOTS[name], RUNS))
  console.log(`\n=== ${name}: ${SEEDS} halls, up to ${RUNS} runs each ===`)
  const cum = []
  for (let k = 1; k <= RUNS; k++) cum.push(`${k}:${pct(res.filter(r => r.wonAt && r.wonAt <= k).length, SEEDS)}`)
  console.log(`cleared by run   ${cum.join('  ')}`)
  const won = res.filter(r => r.wonAt)
  console.log(`cleared within the ${S.PARAMS.runs}-run budget ${pct(res.filter(r => r.wonAt && r.wonAt <= S.PARAMS.runs).length, SEEDS)}; within ${RUNS} ${pct(won.length, SEEDS)}; runs to clear median ${median(won.map(r => r.wonAt))}`)
  // per-run causes
  console.log('run | played | won | lamp | hound | echo | ended | mean turns | mean echoes')
  for (let k = 1; k <= RUNS; k++) {
    const L = res.map(r => r.log[k - 1]).filter(Boolean)
    if (!L.length) continue
    const c = w => L.filter(l => (w === 'won' ? l.status === 'won' : w === 'lamp' ? l.status === 'lamp' : w === 'ended' ? l.status === 'ended' : l.status === 'dead' && l.cause.kind === w)).length
    console.log(` ${k}  | ${String(L.length).padStart(4)}   | ${pct(c('won'), L.length).padStart(4)} | ${pct(c('lamp'), L.length).padStart(4)} | ${pct(c('hound'), L.length).padStart(4)}  | ${pct(c('echo'), L.length).padStart(4)} | ${pct(c('ended'), L.length).padStart(4)}  | ${f1(mean(L.map(l => l.turns))).padStart(5)}      | ${f1(mean(L.map(l => l.invites.length)))}`)
  }
  const total = won.map(r => r.log.reduce((a, l) => a + l.turns, 0))
  if (total.length) console.log(`turns over the whole cycle when cleared: median ${median(total)} (~${f1(median(total) * 2 / 60)} min at 2 s a turn), min ${Math.min(...total)}, max ${Math.max(...total)}`)
  const lost = res.filter(r => !r.wonAt)
  if (lost.length && name === 'skilled') {
    const why = {}
    for (const r of lost) { const last = r.log.at(-1); const k = last.status === 'dead' ? last.cause.kind : last.status; why[k] = (why[k] || 0) + 1 }
    console.log(`uncleared halls, how their last run ended: ${Object.entries(why).map(([k, v]) => k + ' ' + v).join(', ')}`)
  }
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

// ---------- generator ----------
if (want('gen')) {
  console.log('\n=== generator ===')
  const hs = seeds.map(sd => S.makeHall(sd))
  console.log(`halls ${hs.length}: fallback used ${hs.filter(h => h.attempt < 0).length}; layouts tried mean ${f1(mean(hs.map(h => h.tries)))}, max ${Math.max(...hs.map(h => h.tries))}; witness clears on run ${f1(mean(hs.map(h => h.witness?.run || 0)))} on average; variant used ${JSON.stringify(hs.reduce((o, h) => { const k = h.witness?.cfg ? S.WITNESS_VARIANTS.indexOf(h.witness.cfg) : 'none'; o[k] = (o[k] || 0) + 1; return o }, {}))}`)
  // a run with only the plate echo: can the hound be passed alone?
  let solo = 0
  for (const sd of seeds.slice(0, 100)) {
    const hall = S.makeHall(sd)
    const runs = [{ cmds: S.plateRunCmds(hall), end: 'ended' }]
    let s = S.newRun(hall, runs, [0])
    while (s.status === 'play') s = S.step(s, S.cautiousStep(s, S.objective(s)))
    if (s.status === 'won') solo++
  }
  console.log(`run 2 with only the plate echo, played cautiously (never steps where a hound bites): clears ${solo}/100`)
}

// ---------- determinism ----------
if (want('det')) {
  console.log('\n=== determinism ===')
  let same = 0, withEchoes = 0, n = 0
  for (const sd of seeds.slice(0, 50)) {
    const c = playCycle(sd, skilled, 4)
    S.clearHallCache() // rebuild the hall from the seed alone
    const hall = S.makeHall(sd)
    const runs = []
    let ok = true
    for (const l of c.log) {
      let s = S.newRun(hall, runs, l.invites)
      for (const a of l.actions) s = S.step(s, a)
      if (S.stateDigest(s) !== l.digest) ok = false
      runs.push(S.runRecord(s))
      if (l.invites.length) withEchoes++
    }
    n++; if (ok) same++; else console.log('  MISMATCH', sd)
  }
  console.log(`replayed ${n} cycles (${withEchoes} runs with echoes in them) from seed + invites + actions: ${same}/${n} identical`)
}

// ---------- fuzz ----------
if (want('fuzz')) {
  console.log('\n=== fuzz: random and wanderer bots (alternating cycles), invariants every step ===')
  let runsDone = 0, steps = 0, crashes = 0, problems = 0, i = 0
  const report = (sd, m) => { if (problems++ < 12) console.log('  PROBLEM', sd, m) }
  const t0 = Date.now()
  while (runsDone < FUZZ) {
    const sd = 'f' + i++
    try {
      const c = playCycle(sd, i % 2 ? random : wanderer, 6, (s, a, s2) => { steps++; check(sd, s2, report) })
      runsDone += c.log.length
    } catch (e) { crashes++; if (crashes < 5) console.log('  CRASH', sd, e.stack.split('\n').slice(0, 3).join(' / ')) }
  }
  console.log(`${runsDone} runs in ${i} cycles, ${steps} steps: ${crashes} exceptions, ${problems} invariant problems (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

function check(sd, s, report) {
  const hall = s.hall, P = S.PARAMS
  const occ = new Map()
  for (const b of s.bodies) {
    if (b.alive !== b.hp > 0 && !b.faded) report(sd, `body ${b.id} alive ${b.alive} hp ${b.hp}`)
    if (b.hp > P.hp) report(sd, 'hp over max')
    if (!b.alive) continue
    const j = S.idx(b.x, b.y), t = hall.tiles[j]
    if (t === S.WALL || t === S.BELL || (t === S.GATE && !s.gateOpen) || (t === S.PORT && !s.portUp)) report(sd, `body on ${S.TILE_NAMES[t]}`)
    if (t !== S.ENTRY) { if (occ.has(j)) report(sd, 'two on one tile'); occ.set(j, 1) }
    if (b.kind === 'echo') { // the heart of it: an echo is always on its recorded path
      const moves = [...b.cmds.slice(0, b.k)].filter(c => c >= 'a' && c <= 'h').length
      const p = S.runPath(hall, b.cmds)[moves]
      if (p.x !== b.x || p.y !== b.y) report(sd, `echo ${b.run} off its path`)
    }
  }
  for (const h of s.hounds) {
    if (!h.alive) continue
    const j = S.idx(h.x, h.y), t = hall.tiles[j]
    if (t === S.WALL || t === S.ENTRY || t === S.BELL) report(sd, `hound on ${S.TILE_NAMES[t]}`)
    if (occ.has(j)) report(sd, 'hound shares a tile'); occ.set(j, 1)
  }
  const keys = (s.keyAt >= 0) + s.bodies.filter(b => b.alive && b.key).length + (s.gateOpen ? 1 : 0)
  if (keys !== 1) report(sd, `key count ${keys}`)
  const on = j => s.bodies.some(b => b.alive && S.idx(b.x, b.y) === j) || s.hounds.some(h => h.alive && S.idx(h.x, h.y) === j)
  if (s.portUp && !on(hall.plate) && !on(hall.port)) report(sd, 'portcullis up with nobody holding it')
  if (!s.portUp && on(hall.plate)) report(sd, 'portcullis down with the plate held')
  if (s.turn > P.lamp) report(sd, 'past the lamp')
}
