#!/usr/bin/env node
// Headless playtest for Grudge Line: whole sagas played by bots against src/sim.js.
// Usage: node tools/playtest.mjs [--seeds 200] [--only random,naive,skilled,det,fuzz,gen]
//        [--fuzz 2000] [--set heirHp=7] [--json out.json]
import * as S from '../src/sim.js'
import fs from 'node:fs'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'random,naive,skilled,det,fuzz,gen')
const MAX_TURNS = 4000 // per saga
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}
const want = w => !process.env.NOMAIN && ONLY.split(',').includes(w)

// ---------- helpers ----------
const { W, N, DIRS, ITEMS, idx, cheb, canStep, distMap, dirTo } = S
const tilesOf = s => s.floors[s.life.floor].tiles
function rng(seed) { return S.makeRng(S.hashSeed(seed)) }

// cheapest path cost from a goal tile to every tile; stepping on a threatened tile costs more
function costMap(s, gx, gy, th, avoid) {
  const tiles = tilesOf(s), cost = new Array(N).fill(Infinity)
  cost[idx(gx, gy)] = 0
  const q = [idx(gx, gy)]
  // small Dijkstra with a bucket-free linear pick (165 tiles)
  const done = new Array(N).fill(false)
  for (;;) {
    let i = -1
    for (const j of q) if (!done[j] && (i < 0 || cost[j] < cost[i])) i = j
    if (i < 0) break
    done[i] = true
    const x = i % W, y = (i / W) | 0
    for (let d = 0; d < 8; d++) {
      if (!canStep(tiles, x, y, d)) continue
      const j = idx(x + DIRS[d][0], y + DIRS[d][1])
      const c = cost[i] + 1 + (avoid ? avoid[i] : 0)
      if (c < cost[j]) { if (cost[j] === Infinity) q.push(j); cost[j] = c }
    }
  }
  return cost
}

// ---------- bots ----------
function randomBot(s, mem) {
  const acts = S.legalActions(s)
  return acts[Math.floor(mem.r() * acts.length)]
}

// naive: a fresh run every heir. Strikes whatever is next to it, uses a trick on anything
// in line, drinks when low, otherwise walks the shortest path to the stairs. It never
// detours for a cache and never plans around a nemesis.
function naiveBot(s) {
  if (s.status === 'dead') return { type: 'next' }
  const L = s.life, you = L.you, tiles = tilesOf(s), f = s.floors[L.floor]
  const adj = L.mons.filter(m => cheb(m.x, m.y, you.x, you.y) === 1 && canStep(tiles, you.x, you.y, dirTo(you.x, you.y, m.x, m.y)))
  if (adj.length) { adj.sort((a, b) => a.hp - b.hp); return { type: 'move', d: dirTo(you.x, you.y, adj[0].x, adj[0].y) } }
  const acts = S.legalActions(s)
  for (const a of acts) if (a.type === 'use' && a.d == null && you.hp <= 2) return a
  for (const a of acts) if (a.type === 'use' && a.d != null) {
    const t = ITEMS[s.items[you.items[a.slot]].type].trick
    const line = S.lineTiles(tiles, you.x, you.y, a.d, t.range)
    for (const [x, y] of line) { if (S.monAt(s, x, y)) return a }
  }
  const dm = distMap(tiles, f.stairs[0], f.stairs[1])
  let best = null, bd = Infinity
  for (const a of acts) if (a.type === 'move') {
    const nx = you.x + DIRS[a.d][0], ny = you.y + DIRS[a.d][1]
    if (dm[idx(nx, ny)] < bd) { bd = dm[idx(nx, ny)]; best = a }
  }
  return best || { type: 'wait' }
}

// skilled: one-ply look-ahead (each legal action is stepped through the sim, so it sees the
// creatures' answer), scored on health, threat on the tile it ends on, creature health,
// carried items and a path cost to its goal. The goal is where the feud is read:
// a cache on this floor worth more than what it carries, a nemesis it can beat (it
// compares the nemesis's health and held items with its own), or the stairs, with a wide
// berth around a nemesis it chose not to fight.
function nemesisPlan(s) {
  const L = s.life, you = L.you
  const out = []
  for (const m of L.mons) {
    if (m.nem == null) continue
    const mine = S.strikeDamage(s, you)
    const hits = Math.ceil(m.hp / mine)
    let taken = (hits - 1) * S.strikeDamage(s, m)
    for (const id of m.items) {
      const t = ITEMS[s.items[id].type].trick
      if (!t) continue
      if (t.kind === 'heal') taken += S.strikeDamage(s, m) * Math.ceil(t.amount / mine) * s.items[id].charges
      else taken += Math.min(1, s.items[id].charges) * (t.dmg + (t.burn || 0))
    }
    // a nemesis that cannot be outrun (awake and not slow) gets fought on our terms anyway
    const outrun = S.CREATURES[m.kind].slow || !m.awake
    out.push({ m, fight: you.hp - taken >= 2 || !outrun, favourable: you.hp - taken >= 2 })
  }
  return out
}
function chooseGoal(s) {
  const L = s.life, you = L.you, f = s.floors[L.floor]
  const plans = nemesisPlan(s)
  const avoid = new Array(N).fill(0)
  for (const p of plans) if (!p.fight) {
    for (let i = 0; i < N; i++) { const c = cheb(i % W, (i / W) | 0, p.m.x, p.m.y); if (c <= 3) avoid[i] += (4 - c) * 4 }
  }
  const worst = you.items.length < S.PARAMS.slots ? 0 : Math.min(...you.items.map(id => S.itemValue(s, id)))
  const loot = s.ground.filter(g => g.floor === L.floor && S.itemValue(s, g.id) > worst && avoid[idx(g.x, g.y)] === 0)
  const dm = distMap(tilesOf(s), you.x, you.y)
  loot.sort((a, b) => dm[idx(a.x, a.y)] - dm[idx(b.x, b.y)])
  if (loot.length && dm[idx(loot[0].x, loot[0].y)] < 18) return { x: loot[0].x, y: loot[0].y, kind: 'loot', avoid }
  const hunt = plans.find(p => p.favourable)
  if (hunt) return { x: hunt.m.x, y: hunt.m.y, kind: 'hunt', avoid }
  return { x: f.stairs[0], y: f.stairs[1], kind: 'stairs', avoid }
}
function skilledBot(s, mem) {
  if (s.status === 'dead') return { type: 'next' }
  const L = s.life, you = L.you
  // standing on something better than what it carries: put the worst down, then take
  const here = S.groundAt(s, L.floor, you.x, you.y)
  if (here.length && S.threatMap(s)[idx(you.x, you.y)] === 0) {
    const top = Math.max(...here.map(g => S.itemValue(s, g.id)))
    if (you.items.length < S.PARAMS.slots) return { type: 'take' }
    const worst = you.items.reduce((w, id, k) => (S.itemValue(s, id) < S.itemValue(s, you.items[w]) ? k : w), 0)
    if (top > S.itemValue(s, you.items[worst]) && !here.some(g => g.id === mem.dropped)) { mem.dropped = you.items[worst]; return { type: 'drop', slot: worst } }
  }
  const heal = you.items.findIndex(id => ITEMS[s.items[id].type].trick?.kind === 'heal' && s.items[id].charges > 0)
  if (heal >= 0 && you.hp <= 4) return { type: 'use', slot: heal }
  const goal = chooseGoal(s)
  let best = null, bv = -Infinity
  for (const a of S.legalActions(s)) {
    if (a.type === 'drop') continue
    const s2 = S.step(s, a)
    const v = value(s, s2, a, goal, mem)
    if (v > bv) { bv = v; best = a }
  }
  mem.waits = best.type === 'wait' ? (mem.waits || 0) + 1 : 0
  mem.visits = mem.visits || {}
  const k = s.heirs.length + ':' + L.floor + ':' + idx(L.you.x, L.you.y)
  mem.visits[k] = (mem.visits[k] || 0) + 1
  return best
}
function value(s, s2, a, goal, mem) {
  if (s2.status === 'won') return 1e9
  if (s2.status === 'dead') return -1e9
  const L = s2.life, you = L.you
  if (L.floor > s.life.floor) return 1e8 + you.hp * 1000 + you.items.reduce((t, id) => t + S.itemValue(s2, id), 0) * 100
  const th = S.threatMap(s2)
  let v = you.hp * 100 - th[idx(you.x, you.y)] * 90 - you.burn * 90
  for (const m of L.mons) v -= m.hp * 15
  for (const id of you.items) v += S.itemValue(s2, id) * 40 + s2.items[id].charges * 10
  if (goal.kind === 'hunt') {
    const m = L.mons.find(m => m.nem != null)
    if (m) goal = { ...goal, x: m.x, y: m.y }
  }
  const cm = costMap(s2, goal.x, goal.y, th, goal.avoid)
  v -= 6 * Math.min(cm[idx(you.x, you.y)], 200)
  if (a.type === 'wait' && (mem.waits || 0) >= 3) v -= 40 * mem.waits
  // don't pace: tiles already stood on this floor cost a little more each visit
  const key = s.heirs.length + ':' + L.floor + ':' + idx(you.x, you.y)
  v -= 7 * (mem.visits?.[key] || 0)
  return v
}

const BOTS = { random: randomBot, naive: naiveBot, skilled: skilledBot }
export { BOTS, chooseGoal }

// ---------- one saga ----------
function playSaga(seed, bot, record) {
  let s = S.newSaga(seed)
  const mem = { r: rng(seed + '|bot') }
  const actions = []
  let lastHeir = -1
  while ((s.status === 'play' || s.status === 'dead') && s.turn < MAX_TURNS) {
    if (s.heirs.length - 1 !== lastHeir) { lastHeir = s.heirs.length - 1; mem.waits = 0 }
    const a = BOTS[bot](s, mem)
    if (record) actions.push(a)
    s = S.step(s, a)
  }
  const final = s
  const res = {
    seed, bot, won: s.status === 'won', timeout: s.status === 'play' || s.status === 'dead', turns: s.turn,
    heirs: s.heirs.map(h => ({ n: h.n, deepest: h.deepest, won: h.won, status: h.status, turns: h.turns })),
    deaths: s.deathLog, nemeses: s.nemeses.map(n => ({ kills: n.deeds.length, status: n.status, kind: n.kind, floor: n.floor })),
    avenged: s.nemeses.filter(n => n.avengedBy).length,
    endedBy: s.status === 'lost' ? s.deathLog[s.deathLog.length - 1] : null,
  }
  if (record) { res.actions = actions; res.final = final }
  return res
}

// ---------- stats ----------
const pct = (a, b) => (b ? (100 * a / b).toFixed(0) + '%' : '-')
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const median = xs => { if (!xs.length) return 0; const t = xs.slice().sort((a, b) => a - b); return t[t.length >> 1] }
const f1 = x => x.toFixed(1)

const seeds = Array.from({ length: SEEDS }, (_, i) => 'pt' + i)
const results = {}
const out = {}

if (want('gen')) {
  const t0 = Date.now(); let tries = [], fail = 0
  for (const sd of seeds.slice(0, 50)) for (let d = 0; d < S.PARAMS.floors; d++) {
    const f = S.genFloor(sd, d); if (f.tries < 0) fail++; else tries.push(f.tries)
  }
  console.log(`=== generator: 50 sagas x ${S.PARAMS.floors} floors: probe-verified ${pct(tries.length, tries.length + fail)}, mean tries ${f1(mean(tries))} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

for (const bot of ['random', 'naive', 'skilled']) {
  if (!want(bot)) continue
  const t0 = Date.now()
  const rs = seeds.map(sd => playSaga(sd, bot))
  results[bot] = rs
  const deaths = rs.flatMap(r => r.deaths)
  const causes = {}
  for (const d of deaths) { const k = `${d.wasNem ? 'nemesis ' : ''}${d.kind} ${d.how}`; causes[k] = (causes[k] || 0) + 1 }
  const lost = rs.filter(r => r.endedBy)
  console.log(`\n=== ${bot}: ${rs.length} sagas (${((Date.now() - t0) / 1000).toFixed(1)}s) ===`)
  console.log(`saga win ${pct(rs.filter(r => r.won).length, rs.length)}  timeouts ${rs.filter(r => r.timeout).length}  heirs used mean ${f1(mean(rs.map(r => r.heirs.length)))}  turns median ${median(rs.map(r => r.turns))} (~${f1(median(rs.map(r => r.turns)) * 2 / 60)} min at 2 s/turn)  score (floors reached + 5/avenged) mean ${f1(mean(rs.map(r => r.heirs.reduce((t, h) => t + h.deepest + 1, 0) + 5 * r.avenged)))}`)
  const rows = []
  for (let k = 0; k < S.PARAMS.heirs; k++) {
    const hs = rs.map(r => r.heirs[k]).filter(Boolean)
    if (!hs.length) continue
    const fl = {}; for (const h of hs) fl[h.deepest + 1] = (fl[h.deepest + 1] || 0) + 1
    rows.push(`  heir ${k + 1}: played ${hs.length}, wins ${pct(hs.filter(h => h.won).length, hs.length)}, deepest floor mean ${f1(mean(hs.map(h => h.deepest + 1)))}, turns median ${median(hs.map(h => h.turns))}, reached floor ${Object.entries(fl).map(([a, b]) => `${a}:${b}`).join(' ')}`)
  }
  console.log(rows.join('\n'))
  console.log('  deaths by cause: ' + Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '))
  const byNem = deaths.filter(d => d.wasNem).length
  console.log(`  deaths to an existing nemesis ${pct(byNem, deaths.length)}; blow struck with a family item ${pct(deaths.filter(d => d.armed).length, deaths.length)}`)
  console.log(`  lost sagas ${lost.length}: final killer was an existing nemesis ${pct(lost.filter(r => r.endedBy.wasNem).length, lost.length)}, held an item taken from an heir ${pct(lost.filter(r => r.endedBy.heldStolen).length, lost.length)}, killing blow used a family item ${pct(lost.filter(r => r.endedBy.armed).length, lost.length)} (one other than a knife ${pct(lost.filter(r => r.endedBy.armedBig).length, lost.length)})`)
  const three = rs.filter(r => r.nemeses.some(n => n.kills >= 3)).length
  console.log(`  sagas where one nemesis got 3+ kills ${pct(three, rs.length)}; nemeses avenged per saga ${f1(mean(rs.map(r => r.avenged)))}`)
  const h1 = rs.map(r => r.heirs[0]).filter(h => h.status === 'dead')
  console.log(`  first heir: died ${pct(h1.length, rs.length)}, death turn median ${median(h1.map(h => h.turns))} (~${f1(median(h1.map(h => h.turns)) * 2 / 60)} min)`)
  out[bot] = { win: rs.filter(r => r.won).length / rs.length }
}

if (want('det')) {
  let same = 0
  for (let k = 0; k < 50; k++) {
    const r = playSaga('det' + k, ['random', 'naive', 'skilled'][k % 3], true)
    let s = S.newSaga(r.seed)
    for (const a of r.actions) s = S.step(s, a)
    if (JSON.stringify(s) === JSON.stringify(r.final)) same++
    else console.log('  MISMATCH', r.seed, r.bot)
  }
  console.log(`\n=== determinism: replayed 50 recorded sagas from seed + actions: ${same}/50 identical final states`)
}

if (want('fuzz')) {
  const t0 = Date.now(); let steps = 0, errs = 0, deep = 0
  // half the runs are uniformly random; the other half take the naive move 70% of the time
  // so the fuzz also reaches deeper floors, nemeses with items and corpse caches
  for (let k = 0; k < FUZZ; k++) {
    const mixed = k % 2 === 1
    const seed = 'fz' + k
    let s = S.newSaga(seed)
    const r = rng(seed + '|fuzz')
    try {
      S.checkInvariants(s)
      while ((s.status === 'play' || s.status === 'dead') && s.turn < 1500) {
        const acts = S.legalActions(s)
        if (!acts.length) throw new Error('no legal actions in ' + s.status)
        const a = mixed && s.status === 'play' && r() < 0.7 ? naiveBot(s) : acts[Math.floor(r() * acts.length)]
        if (a.type === 'next') a.epitaph = r() < 0.5 ? 'x'.repeat(Math.floor(r() * 80)) : ''
        s = S.step(s, a); steps++
        S.checkInvariants(s)
        if (s.life && s.life.floor >= 2) deep++
      }
    } catch (e) { errs++; if (errs < 5) console.log('  FUZZ', seed, e.stack.split('\n').slice(0, 3).join(' | ')) }
  }
  console.log(`\n=== fuzz: ${FUZZ} random sagas, ${steps} steps (${deep} on floor 3 or deeper), ${errs} failures (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

const jo = opt('json', null)
if (jo) fs.writeFileSync(jo, JSON.stringify(out, null, 2))
