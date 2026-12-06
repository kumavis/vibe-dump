#!/usr/bin/env node
// Headless playtest for Counterweight: bots, plate-1 check, generator stats, determinism, fuzz.
// Usage: node tools/playtest.mjs [--seeds 200] [--bots random,wait,naive,skilled]
//        [--only table,plate1,gen,det,fuzz] [--fuzz 2000] [--set tip1=5] [--set rule="torque"]
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const BOTS = opt('bots', 'random,wait,naive,skilled').split(',')
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'all')
const MAX_TURNS = 300
const DEPTH = +opt('depth', 2)
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const k = args[i + 1].slice(0, args[i + 1].indexOf('=')), v = args[i + 1].slice(k.length + 1)
  S.PARAMS[k] = JSON.parse(v)
}
S.clearLayoutCache()
const want = what => ONLY === 'all' || ONLY.split(',').includes(what)

// ---------- bots ----------
const pickRelic = (s, order) => ({ type: 'pick', relic: order.find(r => s.offer.includes(r)) || s.offer[0] })
const BOT_FNS = {
  // uniformly random legal actions (relic picks too)
  random: (s, rng) => { const A = S.legalActions(s); return A[Math.floor(rng() * A.length)] },
  // only ever waits (takes the first relic offered)
  wait: s => s.status === 'draft' ? pickRelic(s, []) : { type: 'wait' },
  // fights head-on and ignores the balance: walks at the nearest monster, shoves it if it is
  // an imp, stands its ground next to a Brute
  naive: s => {
    if (s.status === 'draft') return pickRelic(s, [])
    const p = s.player
    let t = null, td = 99
    for (const m of s.mobs) { const d = S.cheb(m.x, m.y, p.x, p.y); if (d < td) { td = d; t = m } }
    if (!t) return { type: 'wait' } // nothing on the plate yet
    const acts = S.legalActions(s)
    if (td === 1) {
      const d = S.dirOf(t.x - p.x, t.y - p.y)
      return acts.find(a => a.type === 'shove' && a.d === d) || { type: 'wait' }
    }
    let best = { type: 'wait' }, bk = [td, 99]
    for (const a of acts) if (a.type === 'step') {
      const x = p.x + S.DIRS[a.d][0], y = p.y + S.DIRS[a.d][1]
      const k = [S.cheb(x, y, t.x, t.y), (x - t.x) ** 2 + (y - t.y) ** 2]
      if (k[0] < bk[0] || (k[0] === bk[0] && k[1] < bk[1])) { bk = k; best = a }
    }
    return best
  },
  // reads the balance: exhaustive two-turn look-ahead over every action, Brace included
  skilled: (s, rng, mem) => {
    if (s.status === 'draft') return pickRelic(s, (opt('prefer', 'vault,grapnel,lever')).split(','))
    mem.seen ||= new Map()
    const a = S.plan(s, DEPTH, mem.seen)
    const k = S.posKey(S.step(s, a))
    mem.seen.set(k, (mem.seen.get(k) || 0) + 1)
    return a
  },
}

function playRun(seed, bot, record = false, plate = 0) {
  const rng = S.makeRng(S.hashSeed('bot:' + seed + ':' + bot))
  let s = S.newRun(seed, { plate })
  const actions = []
  const plateTurns = [0, 0, 0], mem = {}
  while ((s.status === 'play' || s.status === 'draft') && s.turn < MAX_TURNS) {
    const a = BOT_FNS[bot](s, rng, mem)
    if (record) actions.push(a)
    if (s.status === 'play') plateTurns[s.plate]++
    s = S.step(s, a)
  }
  const cause = s.status === 'won' ? 'won' : s.status === 'dead'
    ? (s.cause.type === 'fell' ? (s.cause.hole ? 'fell in hole' : 'fell off edge') : 'bitten') + ` (plate ${s.plate + 1})`
    : 'timeout'
  return { seed, bot, status: s.status, turns: s.turn, score: S.score(s), plate: s.plate, cause, actions, final: s, plateTurns, dropped: s.dropped }
}

const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0 }
const pct = (n, d) => d ? (100 * n / d).toFixed(1) + '%' : '-'
const seeds = Array.from({ length: SEEDS }, (_, k) => 's' + k)

if (want('table')) {
  console.log(`=== bots: ${SEEDS} seeds each, rule ${S.PARAMS.rule}, max ${MAX_TURNS} turns ===`)
  const t0 = Date.now()
  const rows = []
  const LATE = opt('late', 'naive,skilled').split(',').filter(Boolean).map(b => b + '@2')
  for (const name of [...BOTS, ...LATE]) {
    const [b, from] = name.split('@')
    const rs = seeds.map(sd => playRun(sd, b, false, from ? +from - 1 : 0))
    const wins = rs.filter(r => r.status === 'won').length
    const causes = {}
    for (const r of rs) if (r.status !== 'won') causes[r.cause] = (causes[r.cause] || 0) + 1
    const reached = [0, 0, 0]
    for (const r of rs) reached[r.plate]++
    rows.push({
      bot: name, win: pct(wins, rs.length), 'med turns': median(rs.map(r => r.turns)),
      'med turns (wins)': median(rs.filter(r => r.status === 'won').map(r => r.turns)) || '-',
      'med score': median(rs.map(r => r.score)), 'med dropped': median(rs.map(r => r.dropped)),
      'ended on plate 1/2/3': reached.join('/'),
      causes: Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '),
    })
  }
  console.table(rows)
  if (LATE.length) console.log('(bot@2 rows start on plate 2 with full HP and no relic: plate 1 is the same hand-placed plate every run)')
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`)
  const sk = rows.find(r => r.bot === 'skilled')
  if (sk) console.log(`human-scale length: skilled median ${sk['med turns (wins)']} turns per win x 2 s = ${(sk['med turns (wins)'] * 2 / 60).toFixed(1)} min (a human previews each move, so read this as a floor)`)
}

if (want('plate1')) {
  console.log('\n=== plate 1 (hand-placed): what each approach does ===')
  const s0 = S.newRun('plate1')
  const b0 = S.balance(s0)
  console.log(`opening balance: E-W ${b0.ex}, N-S ${b0.ey} (tips at ${b0.t1})`)
  for (const b of ['naive', 'skilled', 'wait']) {
    let s = s0
    const log = [], mem = {}
    while (s.status === 'play' && s.plate === 0 && s.turn < 40) {
      const a = BOT_FNS[b](s, null, mem)
      s = S.step(s, a)
      log.push(a.type + (a.d !== undefined ? ' ' + S.DIR_NAMES[a.d] : ''))
    }
    const out = s.status === 'dead' ? `dead (${s.cause.type}${s.cause.dir !== undefined ? ' ' + S.DIR_NAMES[s.cause.dir] : ''}) on turn ${s.turn}, ${s.dropped} imps dropped` : s.plate > 0 || s.status === 'draft' ? `cleared in ${s.turn} turns` : `still playing after ${s.turn}`
    console.log(`${b}: ${out}\n   ${log.join(', ')}`)
  }
  // the opening fork: every first step, then the planner
  const first = []
  for (const a of S.legalActions(s0)) if (a.type === 'step') {
    let s = S.step(s0, a), t = 1
    while (s.status === 'play' && s.plate === 0 && t < 40) { s = S.step(s, S.plan(s, 2)); t++ }
    first.push(`${S.DIR_NAMES[a.d]}: ${s.status === 'dead' ? 'dies' : s.plate > 0 || s.status === 'draft' ? 'clears in ' + t : '...'}`)
  }
  console.log('first step, then the planner: ' + first.join('; '))
  // random robustness of the opening
  const rng = S.makeRng(99)
  const surv = [0, 0, 0, 0, 0, 0]
  for (let k = 0; k < 1000; k++) {
    let s = s0
    for (let i = 0; i < 5 && s.status === 'play'; i++) { const A = S.legalActions(s); s = S.step(s, A[Math.floor(rng() * A.length)]); if (s.status !== 'dead') surv[i + 1]++ }
  }
  console.log(`random keys on plate 1: alive after 1..5 turns ${surv.slice(1).map(v => pct(v, 1000)).join(' / ')}`)
}

if (want('gen')) {
  console.log('\n=== generator: plates 2 and 3 ===')
  const n = Math.min(SEEDS, 200)
  for (const p of [1, 2]) {
    let tries = 0, fallback = 0, holes = 0, posts = 0
    for (const sd of seeds.slice(0, n)) {
      const lay = S.generateLayout(sd, p)
      if (lay.attempt < 0) fallback++; else tries += lay.attempt + 1
      holes += lay.holes.reduce((a, b) => a + b, 0); posts += lay.posts.reduce((a, b) => a + b, 0)
    }
    console.log(`plate ${p + 1}: ${n} seeds, mean ${(tries / Math.max(1, n - fallback)).toFixed(1)} attempts to a plate the planner clears from 3 HP, ${fallback} fell back to an unchecked plate; mean ${(holes / n).toFixed(1)} holes, ${(posts / n).toFixed(1)} posts`)
  }
}

if (want('det')) {
  console.log('\n=== determinism ===')
  let same = 0
  for (let k = 0; k < 50; k++) {
    const r = playRun('det' + k, ['random', 'naive', 'skilled', 'wait'][k % 4], true)
    S.clearLayoutCache()
    let s = S.newRun(r.seed)
    for (const a of r.actions) s = S.step(s, a)
    if (JSON.stringify(s) === JSON.stringify(r.final)) same++
    else console.log('  MISMATCH', r.seed, r.bot)
  }
  console.log(`replayed 50 recorded runs from seed + actions: ${same}/50 identical final states`)
}

if (want('fuzz')) {
  console.log('\n=== fuzz: invariants checked every step ===')
  // a third of the runs start on each plate, with random relics; a fifth of the moves are random,
  // the rest come from a one-turn look-ahead, so runs last long enough to reach waves and drafts
  let problems = 0, steps = 0, crashes = 0, timeouts = 0, won = 0, picks = 0
  const report = (seed, msg) => { if (problems++ < 15) console.log('  PROBLEM', seed, msg) }
  const t0 = Date.now()
  for (let k = 0; k < FUZZ; k++) {
    const seed = 'fz' + k
    const rng = S.makeRng(S.hashSeed(seed))
    const relics = Object.keys(S.RELICS).filter(() => rng() < 0.4)
    try {
      let s = S.newRun(seed, { plate: k % 3, relics })
      while (s.status === 'play' || s.status === 'draft') {
        if (s.turn > MAX_TURNS) { timeouts++; break }
        const A = S.legalActions(s)
        if (!A.length) { report(seed, 'no legal actions'); break }
        const a = rng() < 0.2 ? A[Math.floor(rng() * A.length)] : S.plan(s, 1)
        if (a.type === 'pick') picks++
        const before = JSON.stringify(s)
        const s2 = S.step(s, a)
        steps++
        if (JSON.stringify(s) !== before) report(seed, 'step mutated its input')
        if (JSON.stringify(S.step(s, a)) !== JSON.stringify(s2)) report(seed, 'step not repeatable')
        if (s2.events.some(e => e.type === 'illegal')) report(seed, 'legal action refused')
        if (s2.status === 'play') {
          const seen = new Set()
          for (const p of [s2.player, ...s2.mobs]) {
            if (!S.onPlate(s2, p.x, p.y)) report(seed, 'piece off the plate while playing')
            else if (s2.posts[S.idx(p.x, p.y)]) report(seed, 'piece on a post')
            const i = S.idx(p.x, p.y)
            if (seen.has(i)) report(seed, 'two pieces on one tile')
            seen.add(i)
          }
          if (s2.plate === s.plate && s.status === 'play') {
            const drops = s2.events.filter(e => e.type === 'drop').length, arr = s2.events.filter(e => e.type === 'arrive').length
            if (s2.mobs.length !== s.mobs.length - drops + arr) report(seed, 'monster count does not add up')
            if (s2.dropped - s.dropped !== drops) report(seed, 'drop count does not match')
            const b = S.balance(s), tilt = s2.events.find(e => e.type === 'tilt')
            if (tilt && Math.max(tilt.nx, tilt.ny) > 2) report(seed, 'slid more than 2')
          }
          if (s2.charges < 0) report(seed, 'negative vault charges')
          if (s2.lastBraced && S.legalActions(s2).some(x => x.type === 'brace')) report(seed, 'brace offered two turns running')
        }
        if (s2.hp < 0 || s2.hp > S.PARAMS.hp) report(seed, 'hp out of range')
        if (s2.status === 'dead' && !s2.cause) report(seed, 'death without a cause')
        if (s2.status === 'dead' && !S.describeDeath(s2, s)) report(seed, 'no death card')
        if (!['play', 'draft', 'dead', 'won'].includes(s2.status)) report(seed, 'bad status ' + s2.status)
        if (s2.status === 'won') won++
        s = s2
      }
    } catch (e) { crashes++; report(seed, 'exception ' + e.stack) }
  }
  console.log(`${FUZZ} runs, ${steps} steps (${won} reached the end, ${picks} relic picks): ${crashes} exceptions, ${problems} invariant problems, ${timeouts} runs past ${MAX_TURNS} turns (${((Date.now() - t0) / 1000).toFixed(1)} s)`)
}
