#!/usr/bin/env node
// Headless playtest for Spool: three bots, determinism and a fuzz, all on the real sim.
// Usage: node tools/playtest.mjs [--seeds 200] [--only random,naive,skilled,det,fuzz]
//        [--fuzz 2000] [--set key=JSON] [--verbose]
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'random,naive,skilled,det,fuzz').split(',')
const VERBOSE = args.includes('--verbose')
const TURN_CAP = 900 // a run past this many actions counts as stalled
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}

// ---------- bots ----------
function randomBot(s, rng) {
  const acts = S.legalActions(s)
  return acts[Math.floor(rng() * acts.length)]
}

// Plays sensibly without ever looking at the ribbon: walks to the stairs, fights what is
// awake and close, bumps the weakest neighbour, backs off when hurt. Never waits, never splices.
function stepToward(s, field) {
  let best = null, bv = field[S.idx(s.p.x, s.p.y)]
  for (const a of S.legalActions(s)) if (a.type === 'move') {
    const nx = s.p.x + S.DIRS[a.d][0], ny = s.p.y + S.DIRS[a.d][1]
    if (S.monAt(s, nx, ny)) continue
    const v = field[S.idx(nx, ny)]
    if (v >= 0 && v < bv) { bv = v; best = a }
  }
  return best
}
function naiveBot(s) {
  const p = s.p
  const adj = s.mons.filter(m => S.cheb(m.x, m.y, p.x, p.y) === 1)
  if (adj.length) {
    if (p.hp <= 2) {
      let best = null, bv = 1
      for (const a of S.legalActions(s)) if (a.type === 'move') {
        const nx = p.x + S.DIRS[a.d][0], ny = p.y + S.DIRS[a.d][1]
        if (S.monAt(s, nx, ny)) continue
        const v = Math.min(...s.mons.filter(m => m.awake).map(m => S.cheb(m.x, m.y, nx, ny)))
        if (v > bv) { bv = v; best = a }
      }
      if (best) return best
    }
    const t = adj.slice().sort((a, b) => a.hp - b.hp || a.id - b.id)[0]
    const d = S.DIRS.findIndex(([dx, dy]) => p.x + dx === t.x && p.y + dy === t.y)
    return { type: 'move', d }
  }
  const field = S.distField(s, p.x, p.y)
  const close = s.mons.filter(m => (m.awake || S.sealed(s)) && field[S.idx(m.x, m.y)] >= 0 && field[S.idx(m.x, m.y)] <= 4)
  if (close.length || S.sealed(s)) {
    const t = (close.length ? close : s.mons).slice().sort((a, b) => field[S.idx(a.x, a.y)] - field[S.idx(b.x, b.y)])[0]
    const a = stepToward(s, S.distField(s, t.x, t.y))
    if (a) return a
  }
  const a = stepToward(s, S.distField(s, s.stairs.x, s.stairs.y))
  return a || { type: 'wait' }
}
const skilledBot = s => S.solverAction(s)
const BOTS = { random: randomBot, naive: naiveBot, skilled: skilledBot }

// ---------- running ----------
function invariants(s) {
  const bad = m => { throw new Error(`invariant: ${m} (seed ${s.seed}, turn ${s.turn})`) }
  if (s.p.hp > S.PARAMS.maxHp) bad('hp over max')
  if (s.status === 'play' && s.p.hp <= 0) bad('alive at 0 hp')
  if (s.head > s.spool.length) bad('head past the spool')
  if (s.eaten.length !== s.head) bad('eaten count differs from head')
  for (let k = 0; k < s.eaten.length; k++) if (s.eaten[k].i !== k) bad('eaten out of order')
  for (const v of s.spool) if (!(Number.isInteger(v) && v >= 1 && v <= 6)) bad('spool value ' + v)
  if (s.p.charges < 0) bad('negative charges')
  if (s.status === 'play') {
    if (!S.passable(s, s.p.x, s.p.y)) bad('player on an impassable tile')
    const seen = new Set([S.idx(s.p.x, s.p.y)])
    for (const m of s.mons) {
      const i = S.idx(m.x, m.y)
      if (seen.has(i)) bad('two actors on one tile')
      seen.add(i)
      if (s.tiles[i] !== S.FLOOR) bad('monster off the floor')
      if (m.hp < 1 || m.hp > S.PARAMS.kinds[m.kind].hp) bad('monster hp')
    }
  }
  if (s.status === 'lost' && !['killed', 'spool'].includes(s.cause)) bad('lost without a cause')
}
function playRun(seed, botName, opts = {}) {
  const bot = BOTS[botName]
  const rng = S.makeRng(S.hashSeed('bot' + seed))
  let s = S.newRun(seed)
  const actions = []
  while (s.status === 'play' && s.actions < TURN_CAP) {
    const a = bot(s, rng)
    if (opts.check && !S.isLegal(s, a)) throw new Error(`illegal action ${JSON.stringify(a)} seed ${seed}`)
    actions.push(a)
    s = S.step(s, a)
    if (opts.check) invariants(s)
  }
  return { s, actions }
}
// floor 1, the lesson: walking up and bumping must fail, following the prompt must work
function bumpOnly(s) {
  const g = s.mons[0]
  if (!g) return S.solverAction(s)
  if (S.cheb(g.x, g.y, s.p.x, s.p.y) === 1) return { type: 'move', d: S.DIRS.findIndex(([dx, dy]) => s.p.x + dx === g.x && s.p.y + dy === g.y) }
  return stepToward(s, S.distField(s, g.x, g.y)) || { type: 'wait' }
}
// does what the floor 1 prompt says, literally
function promptFollower(s) {
  const h = S.hint(s), g = s.mons[0]
  if (!g) return stepToward(s, S.distField(s, s.stairs.x, s.stairs.y))
  const adj = S.cheb(g.x, g.y, s.p.x, s.p.y) === 1
  if (/Press Wait/.test(h)) return { type: 'wait' }
  if (adj && /Bump the goblin now/.test(h)) return { type: 'move', d: S.DIRS.findIndex(([dx, dy]) => s.p.x + dx === g.x && s.p.y + dy === g.y) }
  if (adj && /Step to another tile next to the goblin/.test(h)) {
    const a = S.legalActions(s).find(a => a.type === 'move' && !S.monAt(s, s.p.x + S.DIRS[a.d][0], s.p.y + S.DIRS[a.d][1]) && S.cheb(g.x, g.y, s.p.x + S.DIRS[a.d][0], s.p.y + S.DIRS[a.d][1]) === 1)
    if (a) return a
  }
  return stepToward(s, S.distField(s, g.x, g.y)) || { type: 'wait' }
}
function tutorial() {
  console.log('\n== floor 1 (authored, the same on every seed)')
  for (const [name, bot] of [['bump-only', bumpOnly], ['naive', naiveBot], ['prompt-follower', promptFollower], ['skilled', skilledBot]]) {
    let s = S.newRun('tut'), hurt = 0, firstKO = null
    while (s.status === 'play' && s.floor === 0 && s.actions < 300) {
      const s2 = S.step(s, bot(s))
      hurt += s2.events.filter(e => e.type === 'draw' && e.who !== 'you' && e.hit).length
      if (s2.knockouts > s.knockouts && firstKO === null) firstKO = s2.head
      s = s2
    }
    console.log(`  ${name.padEnd(16)} ${s.floor > 0 ? 'cleared' : 'stuck  '} in ${s.actions} actions, ${s.head} numbers used, ${s.knockouts} knock-downs${firstKO !== null ? ` (first after ${firstKO} numbers)` : ''}, ${hurt} hits taken`)
  }
}
const median = xs => { const a = xs.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0 }
function table(name) {
  const t0 = Date.now()
  const runs = []
  for (let k = 0; k < SEEDS; k++) runs.push(playRun('pt' + k, name).s)
  const wins = runs.filter(s => s.status === 'won')
  const causes = {}
  for (const s of runs) {
    const c = s.status === 'won' ? 'won' : s.status === 'play' ? 'stalled' : s.cause === 'spool' ? 'spool ran out' : 'killed by ' + S.KINDS[s.killer.kind].name
    causes[c] = (causes[c] || 0) + 1
  }
  const floors = new Array(S.PARAMS.floors + 1).fill(0)
  for (const s of runs) floors[s.status === 'won' ? S.PARAMS.floors : s.floor]++
  const row = {
    bot: name,
    win: (100 * wins.length / runs.length).toFixed(1) + '%',
    turns: median(runs.map(s => s.actions)),
    minutes: (median(runs.map(s => s.actions)) * 2 / 60).toFixed(1),
    draws: median(runs.map(s => s.head)),
    'left(won)': median(wins.map(s => S.spoolLeft(s))),
    kills: median(runs.map(s => s.kills)),
    misses: median(runs.map(s => s.stats.misses)),
    waits: median(runs.map(s => s.stats.waits)),
    KOs: median(runs.map(s => s.knockouts)),
    'fallback floors': runs.reduce((n, s) => n + (s.gen && !s.gen.ok ? 1 : 0), 0),
    ms: Date.now() - t0,
  }
  console.log(`\n== ${name} (${runs.length} seeds)`)
  console.log(Object.entries(row).map(([k, v]) => `${k} ${v}`).join(' | '))
  console.log(`ended on floor (1..${S.PARAMS.floors}, ${S.PARAMS.floors + 1} = won):`, floors.map((n, i) => `${i + 1}:${n}`).join(' '))
  console.log('causes:', Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '))
  if (VERBOSE) for (const s of runs.slice(0, 5)) console.log(' ', s.seed, s.status, s.cause, 'floor', s.floor + 1, 'turn', s.actions, 'left', S.spoolLeft(s))
}

function determinism() {
  let ok = 0
  for (let k = 0; k < 50; k++) {
    const seed = 'det' + k
    const bot = k % 2 ? 'random' : 'skilled'
    const { s, actions } = playRun(seed, bot)
    let r = S.newRun(seed)
    for (const a of actions) r = S.step(r, a)
    const strip = x => JSON.stringify({ ...x, events: null })
    if (strip(r) === strip(s)) ok++
    else console.log('  mismatch on', seed)
  }
  console.log(`\n== determinism: ${ok}/50 replays identical (half random, half skilled action lists)`)
  return ok === 50
}
function fuzz() {
  const t0 = Date.now()
  let n = 0, turns = 0, errors = 0
  for (let k = 0; k < FUZZ; k++) {
    try {
      const { s } = playRun('fz' + k, 'random', { check: true })
      turns += s.actions; n++
    } catch (e) {
      errors++
      if (errors <= 5) console.log('  ', e.message)
    }
  }
  console.log(`\n== fuzz: ${n}/${FUZZ} random runs clean, ${errors} errors, ${turns} actions checked, ${Date.now() - t0} ms`)
  return errors === 0
}

const TRACE = opt('trace', null) // --trace bot:seed prints every turn of one run
if (TRACE) {
  const [bot, seed] = TRACE.split(':')
  let s = S.newRun(seed)
  while (s.status === 'play' && s.actions < TURN_CAP) {
    const a = BOTS[bot](s, S.makeRng(1))
    const s2 = S.step(s, a)
    const ds = s2.events.filter(e => e.type === 'draw').map(S.describeDraw).join('; ')
    console.log(`f${s.floor + 1} t${s.turn} hp${s.p.hp} @${s.p.x},${s.p.y} rib[${s.spool.slice(s.head, s.head + 6).join('')}] ${S.actionPhrase(s, a)} -> ${ds}${s2.floor !== s.floor ? ' DESCEND' : ''}${s2.knockouts !== s.knockouts ? ' KO' : ''}`)
    s = s2
  }
  console.log(s.status, s.cause, S.describeEnd(s, null))
  process.exit(0)
}
let fail = false
if (ONLY.includes('random') || ONLY.includes('tut')) tutorial()
for (const b of ['random', 'naive', 'skilled']) if (ONLY.includes(b)) table(b)
if (ONLY.includes('det') && !determinism()) fail = true
if (ONLY.includes('fuzz') && !fuzz()) fail = true
process.exitCode = fail ? 1 : 0
