#!/usr/bin/env node
// Headless playtest for Stillwatch: the lesson room, four bots, per-room solver rates,
// determinism and a fuzz.
// Usage: node tools/playtest.mjs [--seeds 200] [--only table,rooms,lesson,det,fuzz]
//        [--bots random,naive,nearest,skilled] [--fuzz 2000] [--set key=JSON]
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const BOTS = opt('bots', 'random,naive,nearest,skilled').split(',')
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'all')
const MAX_TURNS = 500
const SK_BEAM = +opt('beam', 12), SK_DEPTH = +opt('depth', 8), SK_FOLLOW = +opt('follow', 2)
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}
const want = w => ONLY === 'all' || ONLY.split(',').includes(w)
const T0 = Date.now()

// ---------- bot helpers ----------
const pI = s => S.idx(s.px, s.py)
function goalOf(s) {
  // the stair, unless a flask is a short detour (or oil will not last the walk)
  const sol = S.solidOf(s)
  const dP = S.distField(sol, [pI(s)])
  const dStair = S.distField(sol, [s.room.stair])
  const need = dP[s.room.stair] + 4
  let best = -1, bc = Infinity
  s.room.flasks.forEach((f, k) => {
    if (s.taken[k] || dP[f] === Infinity) return
    const detour = dP[f] + dStair[f] - dP[s.room.stair]
    if ((detour <= 6 || s.oil < need) && detour < bc) { bc = detour; best = f }
  })
  return best >= 0 ? best : s.room.stair
}
// one step along the shortest path to goal, keeping the current facing on a tie
function pathStep(s, goal) {
  const sol = S.solidOf(s)
  const dG = S.distField(sol, [goal])
  let best = null, bv = dG[pI(s)]
  for (const a of S.legalActions(s)) {
    if (a.type !== 'step') continue
    const v = dG[S.idx(s.px + S.DIRS[a.d][0], s.py + S.DIRS[a.d][1])] - (a.d === s.f ? 0.5 : 0)
    if (v < bv) { bv = v; best = a }
  }
  return best
}
const rng = S.makeRng(12345)
const pickRandom = (s, r) => { const l = S.legalActions(s); return l[Math.floor(r() * l.length)] }

// ---------- bots ----------
const bots = {
  random: (s, ctx) => pickRandom(s, ctx.r),
  // walks the shortest path and always faces the way it is walking
  naive: s => {
    const a = pathStep(s, goalOf(s))
    if (!a) return { type: 'wait' }
    return a.d === s.f ? a : { type: 'turn', d: a.d }
  },
  // walks the shortest path, but first turns to face the nearest live Still whenever it is not lit;
  // kindles a brazier when a Still stands in its glow (same oil sense as skilled)
  // It looks ahead one step: it also turns when the step it wants would leave the nearest one dark.
  nearest: s => {
    const k = kindleWorth(s)
    if (k) return k
    const th = S.threats(s).filter(t => t.d < Infinity).sort((a, b) => a.d - b.d || a.id - b.id)
    const step = pathStep(s, goalOf(s))
    if (th.length) {
      const n = th[0]
      let dark = !(n.lit & 1)
      if (!dark && step) {
        const s2 = S.step(s, step)
        const t2 = s2.still.find(t => t.id === n.id)
        if (s2.floor === s.floor && s2.status === 'play' && t2 && !t2.stone) dark = !(S.lightOf(s2)[S.idx(t2.x, t2.y)] & 1)
      }
      const d = S.dirToward(n.x - s.px, n.y - s.py)
      if (dark && d >= 0 && d !== s.f) return { type: 'turn', d }
    }
    return step || { type: 'wait' }
  },
  // two-turn look-ahead over every action pair, scored by distance to goal, danger and oil
  // plans a few turns ahead with a narrow beam search over the same position score the
  // generator's check uses, follows the first two turns of the plan, then plans again
  skilled: (s, ctx = {}) => {
    if (ctx.plan && ctx.plan.length && ctx.planFloor === s.floor && ctx.planTurn === s.turn) {
      const a = ctx.plan.shift(); ctx.planTurn++
      if (S.isLegal(s, a)) return a
    }
    const r = S.beamSearch(s, { beam: SK_BEAM, depth: SK_DEPTH, goal: goalOf(s) })
    const path = r.path.length ? r.path : [{ type: 'wait' }]
    ctx.plan = path.slice(1, r.done ? path.length : SK_FOLLOW)
    ctx.planFloor = s.floor; ctx.planTurn = s.turn + 1
    return path[0]
  },
}
function kindleWorth(s) {
  for (const a of S.legalActions(s)) {
    if (a.type !== 'kindle') continue
    const tiles = new Set(S.brazierTiles(s.room, a.b))
    if (s.still.some(t => !t.stone && tiles.has(S.idx(t.x, t.y)))) return a
  }
  return null
}

function runBot(name, seed, record = false, startFloor = 0) {
  let s = S.newRun(seed, { startFloor })
  const ctx = { r: S.makeRng(S.hashSeed('bot:' + seed)) }
  const actions = []
  const floorTurns = []
  let kindles = 0, looks = 0
  while (s.status === 'play' && s.turn < MAX_TURNS) {
    const a = bots[name](s, ctx)
    if (record) actions.push(a)
    if (a.type === 'kindle') kindles++
    if (a.type === 'turn') looks++
    const f = s.floor
    s = S.step(s, a)
    if (s.floor !== f || s.status === 'won') floorTurns.push(s.turn)
  }
  let cause = 'won'
  if (s.status === 'dead') cause = s.death.lantern ? S.KIND_NAMES[s.death.kind] : 'dark (no oil)'
  else if (s.status === 'play') cause = 'timeout'
  return { s, actions, cause, kindles, looks, floorTurns }
}

const pct = x => (100 * x).toFixed(1).padStart(5) + '%'
const median = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0 }
const seedList = Array.from({ length: SEEDS }, (_, i) => 's' + i)

// ---------- lesson room ----------
if (want('lesson')) {
  console.log('\n== Lesson room (floor 1) ==')
  const room = S.getRoom('x', 0)
  const solo = () => { let s = S.newRun('x'); return { ...s, solo: true } }
  let s = solo(), t = 0
  for (; t < 60 && s.status === 'play'; t++) s = S.step(s, bots.naive(s))
  console.log(`naive (walk to the stair facing forward): ${s.status} after ${t} turns. ${S.describeDeath(s)}`)
  // exhaustive: never change facing (steps, waits, kindles only)
  const seen = new Set(); let q = [solo()], depth = 0, noTurnWin = 0
  while (q.length && depth < 40 && !noTurnWin) {
    depth++; const n = []
    for (const st of q) for (const a of S.legalActions(st)) {
      if (a.type === 'turn') continue
      const s2 = S.step(st, a)
      if (s2.status === 'won') { noTurnWin = depth; break }
      if (s2.status !== 'play') continue
      const k = S.stateKey(s2); if (seen.has(k)) continue
      seen.add(k); n.push(s2)
    }
    q = n
  }
  console.log(`exhaustive search without ever looking: ${noTurnWin ? 'WIN FOUND in ' + noTurnWin : 'no way through'} (${seen.size} states)`)
  const sol = S.solveRoom(room, S.PARAMS.startOil, { beam: 60, depth: 40 })
  console.log(`solver: ${sol ? sol.length + ' turns: ' + sol.map(S.describeAction).join(', ') : 'NO SOLUTION'}`)
  let k = solo(); const sk = []
  for (let i = 0; i < 60 && k.status === 'play'; i++) { const a = bots.skilled(k); sk.push(S.describeAction(a)); k = S.step(k, a) }
  console.log(`skilled: ${k.status} in ${sk.length} turns`)
}

// ---------- the bot table ----------
const results = {}, fullResults = {}
if (want('table')) {
  console.log(`\n== Bots over ${SEEDS} seeds (5 floors; floor 1 is the lesson) ==`)
  // warm the room cache so generation time is not charged to the first bot
  const tg = Date.now()
  let tries = 0, rooms = 0
  for (const sd of seedList) for (let f = 1; f < S.FLOORS; f++) { tries += S.getRoom(sd, f).tries; rooms++ }
  console.log(`generated ${rooms} rooms in ${((Date.now() - tg) / 1000).toFixed(1)} s, ${(tries / rooms).toFixed(2)} attempts per room`)
  for (const from of opt('modes', '0,1').split(',').map(Number)) {
  console.log(from ? `\n-- runs that start on floor 2 (the generated rooms only; the oil a run would carry from the lesson is replaced by a fresh ${S.PARAMS.startOil}) --` : '\n-- full runs --')
  console.log('bot      win    floor(med) turns(med) looks/run kindles/run  causes of loss')
  for (const b of BOTS) {
    const tb = Date.now()
    const rs = seedList.map(sd => runBot(b, sd, false, from))
    results[b] = rs
    if (!from) fullResults[b] = rs
    const wins = rs.filter(r => r.cause === 'won').length
    const causes = {}
    const examples = {}
    for (const [i, r] of rs.entries()) if (r.cause !== 'won') { causes[r.cause] = (causes[r.cause] || 0) + 1; (examples[r.cause] = examples[r.cause] || []).push(seedList[i]) }
    const floorsReached = rs.map(r => r.s.cleared)
    console.log(`${b.padEnd(8)} ${pct(wins / rs.length)} ${String(median(floorsReached)).padStart(6)}      ${String(median(rs.map(r => r.s.turn))).padStart(6)}   ${(rs.reduce((a, r) => a + r.looks, 0) / rs.length).toFixed(1).padStart(7)}   ${(rs.reduce((a, r) => a + r.kindles, 0) / rs.length).toFixed(1).padStart(7)}     ${JSON.stringify(causes)}  [${((Date.now() - tb) / 1000).toFixed(1)} s]`)
    if (args.includes('--examples')) console.log('   e.g. ' + Object.entries(examples).map(([k, v]) => k + ': ' + v.slice(0, 4).join(' ')).join('; '))
  }
  for (const b of BOTS) {
    const rs = results[b]
    const byFloor = [0, 0, 0, 0, 0, 0]
    for (const r of rs) byFloor[r.s.cleared]++
    console.log(`${b.padEnd(8)} floors cleared histogram 0..5: ${byFloor.join(' ')}`)
  }
  }
  if (fullResults.skilled) {
    const wonTurns = fullResults.skilled.filter(r => r.cause === 'won').map(r => r.s.turn)
    const allTurns = fullResults.skilled.map(r => r.s.turn)
    console.log(`skilled full-run length: median ${median(allTurns)} turns (${(median(allTurns) * 2 / 60).toFixed(1)} min at 2 s a turn); winning runs median ${median(wonTurns)} turns (${(median(wonTurns) * 2 / 60).toFixed(1)} min)`)
    const oilLeft = fullResults.skilled.filter(r => r.cause === 'won').map(r => r.s.oil)
    console.log(`skilled oil left on winning runs: median ${median(oilLeft)}`)
  }
}

// ---------- per-room rates (the design's tuning instrument) ----------
if (want('rooms')) {
  const n = Math.min(SEEDS, +opt('rooms', 100))
  console.log(`\n== Per room: each generated room played alone from ${S.PARAMS.checkOil} oil (${n} seeds x floors 2-5) ==`)
  const rb = ['naive', 'nearest', 'skilled']
  const tab = {}
  for (let f = 1; f < S.FLOORS; f++) {
    tab[f] = {}
    for (const b of rb) {
      let w = 0
      for (let i = 0; i < n; i++) {
        const room = S.getRoom('s' + i, f)
        let s = S.newRun('s' + i)
        s = { ...s, solo: true, floor: f, room, oil: S.PARAMS.checkOil, px: S.xOf(room.start), py: S.yOf(room.start), f: room.startF, still: room.still.map(t => ({ ...t, stone: false, streak: 0 })), lit: room.braziers.map(() => false), taken: room.flasks.map(() => false) }
        for (let t = 0; t < 120 && s.status === 'play'; t++) s = S.step(s, bots[b](s, { r: rng }))
        if (s.status === 'won') w++
      }
      tab[f][b] = w / n
    }
    const p = S.PARAMS.floors[f]
    console.log(`floor ${f + 1} (${p.theme}: ${p.D} D, ${p.M} M): ` + rb.map(b => `${b} ${pct(tab[f][b])}`).join('  '))
  }
}

// ---------- determinism ----------
if (want('det')) {
  console.log('\n== Determinism: replay recorded actions on 50 seeds ==')
  let ok = 0
  for (let i = 0; i < 50; i++) {
    const sd = 'det' + i
    const bot = i % 2 ? 'skilled' : 'random'
    const r = runBot(bot, sd, true)
    S.clearRoomCache()
    let s = S.newRun(sd)
    for (const a of r.actions) s = S.step(s, a)
    if (S.snapshot(s) === S.snapshot(r.s)) ok++
    else console.log('MISMATCH on', sd)
  }
  console.log(`${ok}/50 identical final states`)
}

// ---------- fuzz ----------
if (want('fuzz')) {
  console.log(`\n== Fuzz: ${FUZZ} random runs, invariants checked every step ==`)
  let steps = 0, errors = 0
  const fail = (msg, s) => { errors++; if (errors < 5) console.log('INVARIANT:', msg, 'seed', s.seed, 'turn', s.turn) }
  for (let i = 0; i < FUZZ; i++) {
    const sd = 'fz' + (i % 100) // rooms repeat so the fuzz spends its time on play, not generation
    const r = S.makeRng(S.hashSeed('fuzz' + i))
    let s = S.newRun(sd, { startFloor: i % S.FLOORS }) // random play rarely leaves the lesson, so start some runs deeper
    try {
      while (s.status === 'play' && s.turn < 300) {
        const legal = S.legalActions(s)
        if (!legal.length) { fail('no legal action', s); break }
        const a = legal[Math.floor(r() * legal.length)]
        const prev = s
        s = S.step(s, a)
        steps++
        if (s.turn !== prev.turn + 1) fail('turn did not advance', s)
        if (s.oil < 0) fail('negative oil', s)
        const sol = S.solidOf(s)
        if (!S.inB(s.px, s.py) || sol[pI(s)]) fail('player in a wall', s)
        const seen = new Set()
        for (const t of s.still) {
          const j = S.idx(t.x, t.y)
          if (!S.inB(t.x, t.y) || s.room.walls[j] || s.room.braziers.includes(j)) fail('still in a wall', s)
          if (!t.stone && seen.has(j)) fail('two Still on one tile', s)
          seen.add(j)
          if (!t.stone && j === pI(s) && s.status !== 'dead') fail('Still on player but alive', s)
        }
        for (const m of s.moves) if (S.cheb(S.xOf(m.from), S.yOf(m.from), S.xOf(m.to), S.yOf(m.to)) !== 1) fail('Still moved more than one tile', s)
        if (s.status === 'dead' && !s.death) fail('dead without a cause', s)
        if (prev.oil > 0 && s.floor === prev.floor && a.type !== 'kindle' && s.status === 'play') {
          const fl = s.events.find(e => e.type === 'flask')
          if (s.oil !== prev.oil - S.PARAMS.burn + (fl ? fl.oil : 0)) fail('oil did not burn by exactly one', s)
        }
      }
    } catch (e) { fail('exception ' + e.message, s) }
  }
  console.log(`${FUZZ} runs, ${steps} steps, ${errors} invariant failures or exceptions`)
}
console.log(`\n(${((Date.now() - T0) / 1000).toFixed(1)} s)`)

// ---------- trace one run: --trace seed:bot ----------
const TRACE = opt('trace', '')
if (TRACE) {
  const [sd, b, sf] = TRACE.split(':')
  const draw = s => {
    const L = S.lightOf(s), rows = []
    for (let y = 0; y < S.H; y++) {
      let o = ''
      for (let x = 0; x < S.W; x++) {
        const i = S.idx(x, y)
        let c = s.room.walls[i] ? '#' : L[i] ? ',' : '.'
        if (i === s.room.stair) c = '>'
        const bk = s.room.braziers.indexOf(i); if (bk >= 0) c = s.lit[bk] ? '*' : 'B'
        const fk = s.room.flasks.indexOf(i); if (fk >= 0 && !s.taken[fk]) c = 'o'
        for (const t of s.still) if (t.x === x && t.y === y) c = t.stone ? 's' : L[i] ? t.k.toLowerCase() : t.k
        if (s.px === x && s.py === y) c = '@'
        o += c
      }
      rows.push(o)
    }
    return rows
  }
  let s = S.newRun(sd, { startFloor: +(sf || 0) })
  const ctx = { r: S.makeRng(1) }
  while (s.status === 'play' && s.turn < +opt('turns', 80)) {
    const a = bots[b](s, ctx)
    const before = draw(s)
    s = S.step(s, a)
    console.log(`t${s.turn} floor ${s.floor + 1} oil ${s.oil} facing ${S.DIR_NAMES[s.f]} :: ${S.describeAction(a)}`)
    const after = draw(s)
    for (let y = 0; y < S.H; y++) console.log('  ' + before[y] + '   ' + after[y])
  }
  console.log(s.status, S.describeDeath(s))
}
