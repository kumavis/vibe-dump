#!/usr/bin/env node
// Headless playtest for Slope Warden: generator stats, bots, determinism and a fuzz.
// Usage: node tools/playtest.mjs [--seeds 200] [--only random,naive,greedy,greedy+,skilled,gen,det,fuzz]
//        [--fuzz 2000] [--set FLAKES=[2,3,3,4]] [--set CHARGES=3]
import * as S from '../src/sim.js'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 200)
const FUZZ = +opt('fuzz', 2000)
const ONLY = opt('only', 'all')
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  if (!(k in S.PARAMS)) throw new Error('unknown PARAMS key ' + k)
  S.PARAMS[k] = JSON.parse(v)
}
for (let i = 0; i < args.length; i++) if (args[i] === '--cfg') { // tune the skilled planner
  const [k, v] = args[i + 1].split('=')
  S.SKILLED[k] = JSON.parse(v)
}
const want = w => ONLY === 'all' || ONLY.split(',').includes(w)

// ---------- bots ----------
// Each bot sees only what the player sees: the board, the charges and this turn's forecast.
function makeRandom(seed) {
  const rng = S.makeRng('bot-' + seed)
  return s => rng.pick(S.legalActions(s))
}
// naive: never sets off a slide on purpose. It shovels and passes with the same look-ahead
// as the skilled bot (shovels can never start a slide), but never blasts.
const naive = s => S.plan(s, { ...S.SKILLED, blasts: false })
// greedy: the action whose preview looks best this turn (fewest loads onto houses, no
// collapse), nothing further; ties go to passing, so it keeps its charges.
const greedyPain = (s, a) => {
  const p = S.preview(s, a)
  let v = 0
  for (const h of s.houses) {
    if (p.mat[h] === S.RUIN && s.mat[h] !== S.RUIN) v += 1000
    v += p.hits[h] || 0
  }
  return v
}
function greedy(s) {
  let best = { type: 'pass' }, bv = greedyPain(s, best)
  for (const a of S.legalActions(s)) {
    if (a.type === 'pass') continue
    const v = greedyPain(s, a)
    if (v < bv) { bv = v; best = a }
  }
  return best
}
// greedy+: the same, but ties go to whatever removes the most snow from the mountain this
// turn (the other natural reading of "the preview looks best": it dumps into rock every turn)
function greedyPlus(s) {
  let best = null, bv = Infinity
  for (const a of S.legalActions(s)) {
    const p = S.preview(s, a)
    let v = 0
    for (const h of s.houses) { if (p.mat[h] === S.RUIN && s.mat[h] !== S.RUIN) v += 1000; v += p.hits[h] || 0 }
    v = v * 100 - (p.lost.rock + p.lost.edge + p.lost.field)
    if (v < bv) { bv = v; best = a }
  }
  return best
}
const skilled = s => S.plan(s, S.SKILLED)
const BOTS = { random: null, naive, greedy, 'greedy+': greedyPlus, skilled }

function causeOf(prev, a) {
  const k = S.killReport(prev, a)
  const size = k.topples >= 12 ? 'big slide' : 'small slide'
  const by = k.phase === 'act' ? 'own blast' : 'snowfall'
  return `${by}, ${size}${prev.charges === 0 ? ', no blasts left' : ''}`
}

function playRun(seed, name) {
  const pol = name === 'random' ? makeRandom(seed) : BOTS[name]
  let s = S.newGame(seed)
  let prev = null, a = null
  while (s.status === 'playing') {
    a = pol(s)
    prev = s
    s = S.step(s, a)
  }
  return {
    seed, status: s.status, turns: s.turn, score: s.score, blasts: s.blasts, shovels: s.shovels,
    down: S.housesDown(s), cause: s.status === 'lost' ? causeOf(prev, a) : null,
    lessonDone: s.log[0] && !s.log[0].collapsed.length,
    actions: s.actions, final: s,
  }
}

const pct = (a, b) => (b ? ((100 * a) / b).toFixed(0) + '%' : '-')
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const med = xs => { const t = xs.slice().sort((a, b) => a - b); return t.length ? t[t.length >> 1] : 0 }
const f1 = x => x.toFixed(1)

function main() {
  const seeds = Array.from({ length: SEEDS }, (_, k) => 'pt' + k)
  const t0 = Date.now()
  if (want('gen') || ONLY === 'all') {
    console.log('\n=== generator ===')
    const gs = seeds.map(sd => S.newGame(sd))
    const rej = {}
    for (const g of gs) for (const [k, v] of Object.entries(g.gen.rejects)) rej[k] = (rej[k] || 0) + v
    const feats = {}
    for (const g of gs) feats[g.feature] = (feats[g.feature] || 0) + 1
    console.log(`${gs.length} mountains: verified ${gs.filter(g => g.gen.verified).length}, tries mean ${f1(mean(gs.map(g => g.gen.tries)))} max ${Math.max(...gs.map(g => g.gen.tries))}; rejected: ${JSON.stringify(rej)}; features ${JSON.stringify(feats)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
  }
  const results = {}
  console.log('\n=== bots (' + SEEDS + ' seeds each) ===')
  console.log('bot      | win  | turns med | score mean | houses down mean | blasts | shovels | lesson saved | causes of loss')
  for (const name of Object.keys(BOTS)) {
    if (!want(name) && ONLY !== 'all') continue
    const t1 = Date.now()
    const runs = seeds.map(sd => playRun(sd, name))
    results[name] = runs
    const wins = runs.filter(r => r.status === 'won').length
    const causes = {}
    for (const r of runs) if (r.cause) causes[r.cause] = (causes[r.cause] || 0) + 1
    const lost = runs.length - wins
    console.log(`${name.padEnd(8)} | ${pct(wins, runs.length).padStart(4)} | ${String(med(runs.map(r => r.turns))).padStart(9)} | ${f1(mean(runs.map(r => r.score))).padStart(10)} | ${f1(mean(runs.map(r => r.down))).padStart(16)} | ${f1(mean(runs.map(r => r.blasts))).padStart(6)} | ${f1(mean(runs.map(r => r.shovels))).padStart(7)} | ${pct(runs.filter(r => r.lessonDone).length, runs.length).padStart(12)} | ${Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v, lost)}`).join('; ')}  (${((Date.now() - t1) / 1000).toFixed(1)}s)`)
  }
  if (results.skilled && results.greedy) {
    const sk = results.skilled, gr = results.greedy
    let skOnly = 0, grOnly = 0
    sk.forEach((r, k) => { const a = r.status === 'won', b = gr[k].status === 'won'; if (a && !b) skOnly++; if (b && !a) grOnly++ })
    const w = rs => rs.filter(r => r.status === 'won').length
    console.log(`\n*** LOOK-AHEAD vs GREEDY-ON-PREVIEW: skilled wins ${pct(w(sk), sk.length)}, greedy ${pct(w(gr), gr.length)}${results['greedy+'] ? `, greedy+ ${pct(w(results['greedy+']), sk.length)}` : ''}. Same seeds: skilled won and greedy lost ${skOnly}, the reverse ${grOnly}. Houses lost per run: skilled ${f1(mean(sk.map(r => r.down)))}, greedy ${f1(mean(gr.map(r => r.down)))}. ***`)
  }
  if (want('det') || ONLY === 'all') {
    console.log('\n=== determinism ===')
    let same = 0
    for (let k = 0; k < 50; k++) {
      const sd = 'det' + k
      const r = playRun(sd, k % 2 ? 'skilled' : 'random')
      S.clearGenCache()
      let s = S.newGame(sd)
      for (const a of r.actions) s = S.step(s, a)
      if (JSON.stringify(s) === JSON.stringify(r.final)) same++
      else console.log('  MISMATCH', sd)
    }
    console.log(`replayed 50 recorded runs (seed + action list, generator cache cleared): ${same}/50 identical final states`)
  }
  if (want('fuzz') || ONLY === 'all') {
    console.log('\n=== fuzz: random bot, invariants every turn ===')
    const t2 = Date.now()
    const keep = S.PARAMS.GEN_CHECK
    S.PARAMS.GEN_CHECK = false // raw generator output: every candidate mountain, checked or not
    let crashes = 0, problems = 0, turns = 0
    const report = (sd, msg) => { if (problems++ < 10) console.log('  PROBLEM', sd, msg) }
    for (let k = 0; k < FUZZ; k++) {
      const sd = 'fz' + k
      try {
        let s = S.newGame(sd)
        const pol = makeRandom(sd)
        // fuzz the generator output too: a random start state is still a legal one
        while (s.status === 'playing') {
          const a = pol(s)
          if (!S.isLegal(s, a)) { report(sd, 'bot chose illegal ' + JSON.stringify(a)); break }
          const massB = s.load.reduce((x, y) => x + y, 0) + s.lost.rock + s.lost.edge + s.lost.field
          const fl = s.deck[s.turn].length
          const n = S.step(s, a)
          turns++
          const massA = n.load.reduce((x, y) => x + y, 0) + n.lost.rock + n.lost.edge + n.lost.field
          if (massA !== massB + fl) report(sd, `mass ${massB}+${fl} -> ${massA}`)
          for (let i = 0; i < n.load.length; i++) {
            if (n.load[i] < 0 || !Number.isInteger(n.load[i])) report(sd, 'bad load at ' + i)
            if (n.mat[i] === S.SNOW && n.load[i] >= S.PARAMS.THRESH) report(sd, 'unsettled patch ' + S.cellName(i))
            if (n.mat[i] === S.HOUSE && n.load[i] >= S.PARAMS.HOUSE_CAP) report(sd, 'standing house over cap')
            if (n.mat[i] !== s.mat[i] && !(s.mat[i] === S.HOUSE && n.mat[i] === S.RUIN)) report(sd, 'material changed at ' + i)
          }
          if (n.charges < 0 || n.charges > S.PARAMS.CHARGES + S.PARAMS.CARRY) report(sd, 'charges ' + n.charges)
          if (S.housesDown(n) < S.housesDown(s)) report(sd, 'house rebuilt')
          if (n.status === 'lost' && S.housesDown(n) < S.PARAMS.LOSE_AT) report(sd, 'lost early')
          if (n.status === 'playing' && S.housesDown(n) >= S.PARAMS.LOSE_AT) report(sd, 'should be lost')
          if (n.turn !== s.turn + 1) report(sd, 'turn counter')
          if (n.status === 'playing' && n.storm !== Math.floor(n.turn / S.PARAMS.TURNS)) report(sd, 'storm counter')
          s = n
        }
        if (s.turn > S.PARAMS.STORMS * S.PARAMS.TURNS) report(sd, 'ran long')
      } catch (e) {
        if (crashes++ < 5) console.log('  CRASH', sd, e.stack)
      }
    }
    S.PARAMS.GEN_CHECK = keep
    console.log(`${FUZZ} runs (unchecked generator candidates), ${turns} turns: ${crashes} exceptions, ${problems} invariant problems (${((Date.now() - t2) / 1000).toFixed(1)}s)`)
  }
  console.log(`\ntotal ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}
main()
