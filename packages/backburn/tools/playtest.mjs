#!/usr/bin/env node
// Headless playtest for Backburn: generator validation, four bots, determinism and a fuzz.
// Usage: node tools/playtest.mjs [--seeds 300] [--bots walker,burner,herder,random]
//        [--fuzz 3000] [--set frontTurn=[5,2,2]] [--only table|gen|det|fuzz|search|design] [--json out.json]
import * as S from '../src/sim.js'
import fs from 'node:fs'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def }
const SEEDS = +opt('seeds', 300)
const BOTS = opt('bots', 'walker,novice,burner,herder,random').split(',')
const FUZZ = +opt('fuzz', 3000)
const ONLY = opt('only', 'all')
const EARLY = opt('early', '0') === '1' // meadow 1 as a returning player sees it (front sooner, no prompt)
const MAX_TURNS = 150 // per meadow; a meadow that runs past this counts as a timeout
for (let i = 0; i < args.length; i++) if (args[i] === '--set') {
  const [k, v] = args[i + 1].split('=')
  S.PARAMS[k] = JSON.parse(v)
}
S.clearLayoutCache()
const want = what => ONLY === 'all' || ONLY.split(',').includes(what)

// ---------- helpers over the public API ----------
const posI = s => S.idx(s.shep.x, s.shep.y)
const wolfSet = s => new Set(s.wolves.map(w => S.idx(w.x, w.y)))
const actionTo = (s, j) => { // the action that moves the shepherd onto tile j (or waits there)
  if (j === posI(s)) return { type: 'wait' }
  const dx = (j % S.W) - s.shep.x, dy = ((j / S.W) | 0) - s.shep.y
  const d = S.DIRS.findIndex(([a, b]) => a === dx && b === dy)
  return S.legalActions(s).find(a => a.d === d && (a.type === 'step' || a.type === 'crook'))
}
const kindleAt = (s, j) => {
  const dx = (j % S.W) - s.shep.x, dy = ((j / S.W) | 0) - s.shep.y
  const d = S.DIRS.findIndex(([a, b]) => a === dx && b === dy)
  return S.legalActions(s).find(a => a.d === d && a.type === 'kindle')
}
const exited = (s, s2) => s2.status === 'won' || s2.meadow !== s.meadow
function safeAfter(s, s2) {
  if (s2.status === 'dead') return false
  if (exited(s, s2)) return true
  const fc = S.forecast(s2)
  return S.escapeRoute(s2.m, s2.tiles, fc, posI(s2), 'survive', wolfSet(s2)) !== null
}
function gateDist(s) {
  const fc = S.forecast(s)
  const p = S.escapeRoute(s.m, s.tiles, fc, posI(s), 'gate', wolfSet(s))
  return p ? p.length : 25
}
// strays the shepherd can still reach (within 2 tiles) before the fire reaches them; static distance
function collectibleStrays(s, fc) {
  const res = []
  const ignAt = new Array(S.N).fill(Infinity)
  for (let k = fc.snaps.length - 1; k >= 0; k--) for (let i = 0; i < S.N; i++) if (fc.snaps[k][i]) ignAt[i] = k
  for (const a of s.sheep) if (a.stray) {
    const d = Math.max(0, S.cheb(a.x, a.y, s.shep.x, s.shep.y) - 2)
    if (d < ignAt[S.idx(a.x, a.y)]) res.push({ a, d })
  }
  return res
}

// ---------- bots ----------
function walker(s) {
  const fc = S.forecast(s)
  const p = S.escapeRoute(s.m, s.tiles, fc, posI(s), 'gate', wolfSet(s))
  if (p && p.length) { const a = actionTo(s, p[0]); if (a) return { a } }
  // no safe route: flee, never kindle: the move whose tile catches last, then nearest the gate
  const moves = S.legalActions(s).filter(a => a.type !== 'kindle' && a.type !== 'wait')
  let best = null, bestK = -Infinity
  for (const a of moves) {
    const s2 = S.step(s, a)
    let k = s2.status === 'dead' ? -1000 : 0
    if (s2.status !== 'dead') {
      const f2 = S.forecast(s2), j = posI(s2)
      let t = 0; while (t < f2.snaps.length && !f2.snaps[t][j]) t++
      k = t * 10 - S.cheb(s2.shep.x, s2.shep.y, s.m.gateI % S.W, (s.m.gateI / S.W) | 0)
    }
    if (k > bestK) { bestK = k; best = a }
  }
  return { a: best || moves[0] || { type: 'wait' } }
}

function makePlanner(cfg) {
  return function plan(s, mem) {
    const acts = S.legalActions(s)
    const cands = acts.map(a => { const s2 = S.step(s, a); return { a, s2, safe: safeAfter(s, s2) } })
    const nearGate = S.cheb(s.shep.x, s.shep.y, s.m.gateI % S.W, (s.m.gateI / S.W) | 0) <= 2
    mem.gateWait = nearGate ? (mem.gateWait || 0) + 1 : 0
    let safe = cands.filter(c => c.safe)
    const nSafe = safe.length
    const fc0 = S.forecast(s)
    const strays0 = cfg.strays ? collectibleStrays(s, fc0).length : 0
    // don't leave stragglers (or collectible strays, for the herder) while waiting is safe
    const stay = safe.filter(c => !exited(s, c.s2))
    if (stay.length && mem.gateWait < 5) {
      const ex = safe.filter(c => exited(s, c.s2))
      const left = ex.length ? ex[0].s2.events.find(e => e.type === 'cleared').left : 0
      if (left > 0 || strays0 > 0) safe = stay
    }
    let how = 'value'
    if (!safe.length) { // two-ply: an action after which some next action is safe
      for (const c of cands) {
        if (c.s2.status !== 'play' || exited(s, c.s2)) continue
        if (S.legalActions(c.s2).some(b => safeAfter(c.s2, S.step(c.s2, b)))) { c.safe2 = true }
      }
      safe = cands.filter(c => c.safe2)
      how = 'twoply'
    }
    if (!safe.length) { // bounded search with kindles
      const r = S.survivalSearch(s.m, s.tiles, s.burn, s.litAt, s.turn, posI(s), 3, { walk: 3, budget: 3000 })
      if (r.ok && r.line.length) {
        const f = r.line[0]
        const a = f.kindle !== undefined ? kindleAt(s, f.kindle) : actionTo(s, f.move)
        if (a) return { a, nSafe: 0, how: 'search' }
      }
      safe = cands.filter(c => c.s2.status !== 'dead')
      how = 'desperate'
      if (!safe.length) return { a: acts[0], nSafe: 0, how: 'doomed' }
    }
    const vals = new Map(safe.map(c => [c, value(s, c.s2, cfg) + (c.a.type === 'kindle' ? -0.05 : 0)]))
    const pick = list => list.reduce((b, c) => (!b || vals.get(c) > vals.get(b) ? c : b), null)
    const best = pick(safe)
    if (how !== 'value' || fc0.snaps.length === 1) return { a: best.a, nSafe, how }
    // racing: if following the safe gate route now loses no flock sheep (and, for the
    // herder, no stray could still be collected), just go
    const race = raceToGate(s)
    if (race && (!cfg.strays || strays0 === 0)) {
      const c = safe.find(c => c.a.type === race.type && c.a.d === race.d)
      if (c) return { a: c.a, nSafe, how: 'race' }
    }
    // the herder detours while a stray can still be reached and the shepherd stays safe
    if (cfg.strays && strays0 > 0) return { a: best.a, nSafe, how: 'detour' }
    // otherwise build a pocket: light the three tiles downwind, then walk into the ash
    if (mem.meadow !== s.meadow) { mem.meadow = s.meadow; mem.depth = 0 }
    const near = nearThreat(s, fc0)
    if (!near) return { a: best.a, nSafe, how: 'value' }
    const wd = S.DIRS.findIndex(([a, b]) => a === s.m.wind.dx && b === s.m.wind.dy)
    const kin = safe.filter(c => c.a.type === 'kindle' && [wd, (wd + 7) % 8, (wd + 1) % 8].includes(c.a.d))
    const k = pick(kin)
    if (k && vals.get(k) >= vals.get(best) - 3) return { a: k.a, nSafe, how: 'pocket-kindle' }
    const ref = refuges(s, fc0)
    const tx = s.shep.x + s.m.wind.dx, ty = s.shep.y + s.m.wind.dy
    if (mem.depth < 2 && S.inB(tx, ty) && ref[S.idx(tx, ty)]) {
      const c = safe.find(c => (c.a.type === 'step' || c.a.type === 'crook') && c.a.d === wd)
      if (c) { mem.depth++; return { a: c.a, nSafe, how: 'pocket-enter' } }
    }
    return { a: best.a, nSafe, how: 'pocket-hold' }
  }
}
// will anything within 2 tiles of the shepherd still catch fire?
function nearThreat(s, fc) {
  for (let k = 1; k < fc.snaps.length; k++) for (let i = 0; i < S.N; i++) {
    if (fc.snaps[k][i] && !fc.snaps[k - 1][i] && S.cheb(i % S.W, (i / S.W) | 0, s.shep.x, s.shep.y) <= 2) return true
  }
  return false
}
const flockN = s => s.sheep.filter(a => !a.stray).length
function raceToGate(s) {
  const fc = S.forecast(s)
  const p = S.escapeRoute(s.m, s.tiles, fc, posI(s), 'gate', wolfSet(s))
  if (!p || !p.length) return null
  const first = actionTo(s, p[0])
  if (!first) return null
  let r = s, n0 = flockN(s)
  for (const j of p) {
    const a = actionTo(r, j)
    if (!a) return null
    const r2 = S.step(r, a)
    if (r2.status === 'dead') return null
    if (exited(r, r2)) { const e = r2.events.find(e => e.type === 'cleared'); return e.banked >= n0 ? first : null }
    r = r2
  }
  return null
}
// tiles that are ash or will be within two turns and never burn after: where to stand
function refuges(s2, fc) {
  const ok = new Uint8Array(S.N)
  for (let i = 0; i < S.N; i++) {
    if (!S.walkable(s2.tiles[i])) continue
    let last = -1
    for (let k = 0; k < fc.snaps.length; k++) if (fc.snaps[k][i]) last = k
    if (last < 2) ok[i] = 1
  }
  return ok
}
function value(s, s2, cfg) {
  if (s2.status === 'dead') return -1e6
  let v = 10 * s2.totalBanked + 50 * s2.cleared - 15 * (S.MAX_HP - s2.hp)
  if (exited(s, s2)) return v
  const fc = S.forecast(s2)
  const fireOut = fc.snaps.length === 1
  const pv = new Set(S.previewFire(s2).ignite)
  const ref = fireOut ? new Uint8Array(S.N) : refuges(s2, fc)
  for (const a of s2.sheep) {
    if (a.stray) continue
    const i = S.idx(a.x, a.y)
    v += 9
    if (pv.has(i)) v -= 6
    else if (ref[i]) v += 3
  }
  if (ref[posI(s2)]) v += 3
  for (const [dx, dy] of S.DIRS) {
    const x = s2.shep.x + dx, y = s2.shep.y + dy
    if (S.inB(x, y) && ref[S.idx(x, y)]) v += 1
  }
  if (cfg.strays) {
    const cs = collectibleStrays(s2, fc)
    v += 6 * cs.length
    if (cs.length) v -= 0.8 * Math.min(...cs.map(c => c.d))
  }
  v -= (fireOut ? 1 : 0.3) * gateDist(s2)
  return v
}
// burner and herder: a short beam search over the real sim. Leaves are scored by a
// projected score: banked sheep, flock sheep weighted by how safe their tile is, the
// meadow bonus still to come if the shepherd has a survivable line, and (herder only)
// strays that can still be reached.
function leafValue(s, cfg) {
  if (s.status === 'dead') return -1e6
  let v = 10 * s.totalBanked + 50 * s.cleared - 15 * (S.MAX_HP - s.hp)
  if (s.status === 'won') return v
  const fc = S.forecast(s)
  const fireOut = fc.snaps.length === 1
  const here = posI(s)
  // the herder judges a stray detour by the preview alone (is my tile about to catch?);
  // everything else is judged by the full forecast (is there still a surviving line?)
  const risky = cfg.strays && s.sheep.some(a => a.stray)
  const safeNow = risky ? !S.previewFire(s).ignite.includes(here) : !!S.escapeRoute(s.m, s.tiles, fc, here, 'survive', wolfSet(s))
  if (!safeNow) v -= 1000
  else v += 45
  const pv = new Set(S.previewFire(s).ignite)
  const ref = fireOut ? null : refuges(s, fc)
  const chain = new Set(fireOut ? S.flockChain(s) : [])
  for (const a of s.sheep) {
    if (a.stray) continue
    // the burner only counts sheep that were already following it when it planned,
    // so it never plans a detour to pick strays up; the herder counts every sheep
    if (!cfg.strays && cfg.own && !cfg.own.has(a.id)) continue
    const i = S.idx(a.x, a.y)
    // a sheep counts fully once it is in the chain that would follow you through the gate
    v += fireOut ? (chain.has(a) ? 9.5 : 6) : pv.has(i) ? 1 : ref[i] ? 9.5 : 5
  }
  if (cfg.strays) {
    const cs = collectibleStrays(s, fc)
    v += 5 * cs.length
    if (cs.length) v -= 0.8 * Math.min(...cs.map(c => c.d))
  }
  v -= 0.5 * gateDist(s) + 0.2 * s.turn
  return v
}
const stateKey = s => s.meadow + '|' + s.shep.x + ',' + s.shep.y + '|' + s.sheep.map(a => a.x + ',' + a.y).join(';') + '|' + s.wolves.map(a => a.x + ',' + a.y).join(';') + '|' + s.burn.join('')
function makeBeam(cfg, B = 8, D = 5) {
  return function beam(s) {
    cfg = { ...cfg, own: new Set(s.sheep.filter(a => !a.stray).map(a => a.id)) }
    let frontier = [{ s, first: null }]
    let best = null, bestV = -Infinity
    let nSafe = 0
    for (let depth = 1; depth <= D && frontier.length; depth++) {
      const kids = new Map()
      for (const node of frontier) {
        for (const a of S.legalActions(node.s)) {
          const s2 = S.step(node.s, a)
          if (s2.status === 'dead') continue
          const first = node.first || a
          if (depth === 1 && safeAfter(s, s2)) nSafe++
          if (exited(node.s, s2)) { // terminal: compare directly
            const v = 10 * s2.totalBanked + 50 * s2.cleared - 15 * (S.MAX_HP - s2.hp) - 0.2 * node.s.turn - 0.01 * depth
            if (v > bestV) { bestV = v; best = first }
            continue
          }
          const key = stateKey(s2)
          if (kids.has(key)) continue
          kids.set(key, { s: s2, first, v: leafValue(s2, cfg) })
        }
      }
      frontier = [...kids.values()].sort((p, q) => q.v - p.v).slice(0, B)
      if (depth === D || !frontier.length) for (const k of frontier) if (k.v > bestV) { bestV = k.v; best = k.first }
    }
    if (!best) return { a: S.legalActions(s)[0], nSafe, how: 'doomed' }
    return { a: best, nSafe, how: 'beam' }
  }
}
const BEAM_B = +(process.env.BEAM_B || 16), BEAM_D = +(process.env.BEAM_D || 8)
const burner = makeBeam({ strays: false }, BEAM_B, BEAM_D)
const herder = makeBeam({ strays: true }, BEAM_B, BEAM_D)
function randomBot(s, mem) {
  const acts = S.legalActions(s)
  return { a: acts[Math.floor(mem.rng() * acts.length)] }
}
// novice: does exactly what the meadow-1 prompt says, then plays like the walker
function novice(s, mem) {
  if (s.meadow === 0) return { a: S.hintedAction(s) }
  return walker(s, mem)
}
export const BOT_FNS = { walker, novice, burner, herder, random: randomBot }
export { playRun, value, leafValue }

// ---------- running a bot ----------
function playRun(seed, botName, record = false) {
  const bot = BOT_FNS[botName]
  let s = S.newRun(seed, { early: EARLY })
  const mem = { rng: S.makeRng(S.hashSeed('bot|' + seed)) }
  const meadows = []
  let cur = newMeadowStat(s)
  const actions = []
  const forced = []
  while (s.status === 'play') {
    if (s.turn >= MAX_TURNS) { cur.end = 'timeout'; break }
    const r = bot(s, mem)
    if (r.nSafe !== undefined) forced.push(r.nSafe)
    if (record) actions.push(r.a)
    cur.sig.push(r.a.type[0])
    if (r.a.type === 'kindle') { cur.kindles++; if (cur.firstKindle < 0) cur.firstKindle = s.turn }
    if (r.a.type === 'crook') cur.crooks++
    const s2 = S.step(s, r.a)
    for (const e of s2.events) {
      if (e.type === 'join') cur.joined++
      if (e.type === 'eaten') cur.eaten++
      if (e.type === 'bite') cur.bites++
      if (e.type === 'burned') { cur.sheepBurned++; if (e.stray) cur.strayBurned++ }
      if (e.type === 'wolfburned') cur.wolvesBurned++
      if (e.type === 'cleared') { cur.end = 'cleared'; cur.banked = e.banked; cur.left = e.left; cur.turns = s.turn + 1 }
    }
    if (s2.status === 'dead') { cur.end = S.describeEnd(s2).short + (s2.end.kind === 'fire' ? (s2.end.origin === 2 ? '(own)' : '(front)') : ''); cur.turns = s2.turn }
    if (s2.status === 'won') cur.end = 'cleared'
    if (s2.meadow !== s.meadow || s2.status !== 'play') {
      meadows.push(cur)
      if (s2.status === 'play') cur = newMeadowStat(s2)
    }
    s = s2
  }
  if (cur.end === 'timeout') meadows.push(cur)
  return { seed, bot: botName, meadows, score: S.score(s), status: s.status, final: s, actions, forced }
}
function newMeadowStat(s) {
  return {
    meadow: s.meadow, how: s.m.how, attempts: s.m.attempts, mode: s.m.mode, start: s.sheep.filter(a => !a.stray).length,
    strays: s.sheep.filter(a => a.stray).length, wolves: s.wolves.length,
    end: null, banked: 0, left: 0, turns: 0, kindles: 0, crooks: 0, firstKindle: -1, joined: 0, eaten: 0, bites: 0,
    sheepBurned: 0, strayBurned: 0, wolvesBurned: 0, sig: [],
  }
}

// ---------- reporting ----------
const mean = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))) }
const pct = (n, d) => d ? (100 * n / d).toFixed(0) + '%' : '-'
const f1 = x => Number.isFinite(x) ? x.toFixed(1) : '-'
function table(runs, name) {
  console.log(`\n=== ${name}: ${runs.length} runs ===`)
  const sc = runs.map(r => r.score).sort((a, b) => a - b)
  console.log(`run: finished all 3 ${pct(runs.filter(r => r.status === 'won').length, runs.length)} | score mean ${f1(mean(sc))} sd ${f1(sd(sc))} min ${sc[0]} median ${sc[sc.length >> 1]} max ${sc[sc.length - 1]}`)
  console.log('meadow | reached | cleared | banked/reached | turns | kindles | crooks | strays joined | sheep eaten/burned/left | bites | causes of death')
  {
    const t = runs.map(r => r.meadows[0]).filter(x => x && x.end === 'cleared').map(x => x.turns).sort((a, b) => a - b)
    if (t.length) console.log(`meadow 1 turns when cleared: min ${t[0]} median ${t[t.length >> 1]} p90 ${t[Math.floor(t.length * 0.9)]} max ${t[t.length - 1]}`)
  }
  for (let m = 0; m < 3; m++) {
    const ms = runs.map(r => r.meadows[m]).filter(Boolean)
    const causes = {}
    for (const x of ms) if (x.end !== 'cleared') causes[x.end] = (causes[x.end] || 0) + 1
    const cl = ms.filter(x => x.end === 'cleared')
    console.log(`  ${m + 1}    | ${String(ms.length).padStart(4)}    | ${pct(cl.length, ms.length).padStart(4)}    | ${f1(mean(ms.map(x => x.banked)))} of ${f1(mean(ms.map(x => x.start)))}+${f1(mean(ms.map(x => x.strays)))}  | ${f1(mean(ms.map(x => x.turns)))} | ${f1(mean(ms.map(x => x.kindles)))} | ${f1(mean(ms.map(x => x.crooks)))} | ${f1(mean(ms.map(x => x.joined)))} | ${f1(mean(ms.map(x => x.eaten)))}/${f1(mean(ms.map(x => x.sheepBurned)))}/${f1(mean(ms.map(x => x.left)))} | ${f1(mean(ms.map(x => x.bites)))} | ${Object.entries(causes).map(([k, v]) => `${k} ${pct(v, ms.length)}`).join(', ')}`)
  }
}

if (process.env.PLAYTEST_LIB) { /* imported as a library */ } else main()
function main() {
const seeds = Array.from({ length: SEEDS }, (_, i) => 'pt' + i)
const results = {}

if (want('gen')) {
  console.log('\n=== generator validation ===')
  for (let m = 0; m < 3; m++) {
    let att = 0, walk = 0, pocket = 0, gaveUp = 0, kind = [], hinted = []
    const reasons = {}
    const modes = {}
    for (const sd of seeds) {
      const lay = S.generateLayout(sd, m)
      att += lay.rejects.length + 1
      for (const r of lay.rejects) reasons[r] = (reasons[r] || 0) + 1
      if (lay.validation.how === 'walk') walk++
      else if (lay.validation.how === 'pocket') { pocket++; kind.push(lay.validation.kindles) }
      else if (lay.validation.how === 'hinted') { hinted.push(lay.validation) }
      else gaveUp++
      modes[lay.mode] = (modes[lay.mode] || 0) + 1
    }
    const rej = att - seeds.length
    if (m === 0) {
      console.log(`meadow 1: candidates ${att}, rejected ${rej} (${pct(rej, att)}) [${Object.entries(reasons).map(([k, v]) => k + ' ' + v).join(', ')}]; accepted ${hinted.length}, gave up ${gaveUp}; hinted line: banks ${f1(mean(hinted.map(v => v.banked)))}, spare turns ${f1(mean(hinted.map(v => v.spare)))} (min ${Math.min(...hinted.map(v => v.spare))}), turns ${f1(mean(hinted.map(v => v.turns)))}`)
      continue
    }
    console.log(`meadow ${m + 1}: candidates ${att}, rejected ${rej} (${pct(rej, att)}) [${Object.entries(reasons).map(([k, v]) => k + ' ' + v).join(', ')}]; accepted as walkable ${pct(walk, seeds.length)}, pocket-only ${pct(pocket, seeds.length)} (kindles needed mean ${f1(mean(kind))}), gave up ${gaveUp}; modes ${JSON.stringify(modes)}`)
  }
}

if (want('table')) {
  for (const b of BOTS) {
    const t0 = Date.now()
    results[b] = seeds.map(sd => playRun(sd, b))
    table(results[b], b)
    if (b === 'random') {
      const m1 = results[b].map(r => r.meadows[0])
      console.log(`  random meadow 1: alive at turn 8 ${pct(m1.filter(x => x.end === 'cleared' || x.turns >= 8 || x.end === 'timeout').length, m1.length)}, mean turns alive ${f1(mean(m1.map(x => x.end === 'timeout' ? MAX_TURNS : x.turns)))}`)
    }
    console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
  }
}

if (want('design') && results.burner) {
  console.log('\n=== design evidence ===')
  for (const b of ['novice', 'burner', 'herder']) {
    const rs = results[b]; if (!rs) continue
    const f = rs.flatMap(r => r.forced)
    const h = {}; for (const n of f) h[Math.min(n, 6)] = (h[Math.min(n, 6)] || 0) + 1
    console.log(`${b}: turns ${f.length}; safe actions per turn: ${[0, 1, 2, 3, 4, 5, 6].map(k => `${k === 6 ? '6+' : k}:${pct(h[k] || 0, f.length)}`).join(' ')}`)
    for (let m = 0; m < 3; m++) {
      const ms = rs.map(r => r.meadows[m]).filter(x => x && x.end === 'cleared')
      const sigs = new Set(ms.map(x => x.sig.join('')))
      const shape = new Set(ms.map(x => x.sig.join('').replace(/s+/g, 's').replace(/k+/g, 'k').replace(/c+/g, 'c')))
      const fk = ms.map(x => x.firstKindle).filter(x => x >= 0)
      console.log(`  meadow ${m + 1}: clears ${ms.length}, distinct exact lines ${sigs.size}, distinct shapes ${shape.size}, used a kindle ${pct(fk.length, ms.length)}, first kindle turn mean ${f1(mean(fk))}, kindles ${f1(mean(ms.map(x => x.kindles)))}`)
      const top = {}; for (const x of ms) { const k = x.sig.join('').replace(/s+/g, 's').replace(/k+/g, 'k').replace(/c+/g, 'c'); top[k] = (top[k] || 0) + 1 }
      console.log('    commonest shapes: ' + Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${pct(v, ms.length)}`).join(' | '))
    }
  }
  // do wolves matter? meadows where the wolves did nothing
  for (const b of ['burner', 'herder']) {
    const ms = (results[b] || []).flatMap(r => r.meadows).filter(x => x.wolves > 0)
    const idle = ms.filter(x => x.eaten === 0 && x.bites === 0)
    console.log(`${b}: meadows with wolves ${ms.length}; wolves ate/bit nothing in ${pct(idle.length, ms.length)}; wolves burned per meadow ${f1(mean(ms.map(x => x.wolvesBurned)))}; sheep eaten per meadow ${f1(mean(ms.map(x => x.eaten)))}`)
  }
}

if (want('cf')) {
  // counterfactual: on states from real herder/burner runs, remove the wolves (or the
  // strays) and ask the same bot again. A different answer means they changed the decision.
  console.log('\n=== do wolves and strays change decisions? (counterfactual on recorded states) ===')
  const n = Math.min(SEEDS, +opt('cfseeds', 60))
  for (const b of ['burner', 'herder']) {
    let turns = 0, wolfTurns = 0, wolfDiff = 0, strayTurns = 0, strayDiff = 0
    for (const sd of seeds.slice(0, n)) {
      let s = S.newRun(sd)
      const mem = {}
      while (s.status === 'play' && s.turn < MAX_TURNS) {
        const a = BOT_FNS[b](s, mem).a
        const same = (x, y) => x.type === y.type && x.d === y.d
        if (s.wolves.some(w => s.turn >= w.wake - 1)) {
          wolfTurns++
          const s2 = { ...s, wolves: [] }
          if (!same(a, BOT_FNS[b](s2, {}).a)) wolfDiff++
        }
        if (s.sheep.some(x => x.stray)) {
          strayTurns++
          const s2 = { ...s, sheep: s.sheep.filter(x => !x.stray) }
          if (!same(a, BOT_FNS[b](s2, {}).a)) strayDiff++
        }
        turns++
        s = S.step(s, a)
      }
    }
    console.log(`${b}: ${turns} turns; wolves awake or waking on ${wolfTurns}, decision changed without them on ${pct(wolfDiff, wolfTurns)}; strays present on ${strayTurns}, decision changed without them on ${pct(strayDiff, strayTurns)}`)
  }
}

if (want('det')) {
  console.log('\n=== determinism ===')
  let same = 0
  for (let k = 0; k < 50; k++) {
    const r = playRun('det' + k, ['random', 'burner', 'herder', 'walker'][k % 4], true)
    S.clearLayoutCache()
    let s = S.newRun(r.seed, { early: EARLY })
    for (const a of r.actions) s = S.step(s, a)
    if (JSON.stringify(s) === JSON.stringify(r.final)) same++
    else console.log('  MISMATCH', r.seed, r.bot)
  }
  console.log(`replayed 50 recorded runs from seed + actions: ${same}/50 identical final states`)
}

if (want('fuzz')) {
  console.log('\n=== fuzz: random bot, invariants checked every turn ===')
  let problems = 0, turns = 0, timeouts = 0, crashes = 0
  const report = (seed, msg) => { if (problems++ < 15) console.log('  PROBLEM', seed, msg) }
  for (let k = 0; k < FUZZ; k++) {
    const seed = 'fz' + k
    const rng = S.makeRng(S.hashSeed(seed))
    try {
      let s = S.newRun(seed)
      let n0 = s.sheep.length, lost0 = s.lost
      while (s.status === 'play') {
        if (s.turn > MAX_TURNS) { timeouts++; break }
        const acts = S.legalActions(s)
        if (!acts.length) { report(seed, 'no legal actions'); break }
        const s2 = S.step(s, acts[Math.floor(rng() * acts.length)])
        turns++
        if (s2.meadow !== s.meadow) { n0 = s2.sheep.length; lost0 = s2.lost }
        const seen = new Set()
        const ents = [['shepherd', s2.shep], ...s2.sheep.map(a => ['sheep', a]), ...s2.wolves.map(a => ['wolf', a])]
        for (const [kind, e] of ents) {
          if (!S.inB(e.x, e.y)) report(seed, kind + ' off grid')
          const i = S.idx(e.x, e.y)
          if (seen.has(i)) report(seed, 'two entities on one tile')
          seen.add(i)
          if (!S.walkable(s2.tiles[i])) report(seed, kind + ' on rock/water')
          if (kind !== 'shepherd' && s2.tiles[i] === S.GATE) report(seed, kind + ' on gate')
          if (s2.burn[i] && !(kind === 'shepherd' && s2.status === 'dead')) report(seed, kind + ' alive on fire')
        }
        if (s2.hp < 0 || s2.hp > S.MAX_HP) report(seed, 'hp out of range')
        if (s2.status === 'play' && s2.meadow === s.meadow && s2.sheep.length + (s2.lost - lost0) !== n0) report(seed, 'sheep not conserved')
        for (let i = 0; i < S.N; i++) if (s2.burn[i] && !S.burnable(s2.tiles[i])) report(seed, 'non-grass burning')
        s = s2
      }
    } catch (e) { crashes++; report(seed, 'exception ' + e.stack) }
  }
  console.log(`${FUZZ} runs, ${turns} turns: ${crashes} exceptions, ${problems} invariant problems, ${timeouts} meadows past ${MAX_TURNS} turns (random never reached the gate)`)
}

if (want('search')) {
  console.log('\n=== is any meadow decided before the player acts? (shepherd-only bounded search, 6 kindles) ===')
  let ok = 0, n = 0, unknown = 0
  for (const sd of seeds.slice(0, 100)) for (let m = 0; m < 3; m++) {
    const s = S.newRun(sd + 'q') // fresh layouts, independent of the table seeds
    const lay = S.generateLayout(sd + 'q', m)
    const mm = { wind: lay.wind, frontTurn: lay.frontTurn, edge: lay.edge, gateI: lay.gateI }
    const r = S.survivalSearch(mm, lay.tiles, new Array(S.N).fill(0), new Array(S.N).fill(-1), 0, lay.startI, 6, { walk: 4, budget: 20000 })
    n++; if (r.ok) ok++; else if (r.exhausted) unknown++
    void s
  }
  console.log(`${ok}/${n} sampled meadows have a surviving line from turn 0 (${unknown} undecided within budget)`)
}

const jsonOut = opt('json', null)
if (jsonOut) {
  fs.writeFileSync(jsonOut, JSON.stringify(Object.fromEntries(Object.entries(results).map(([k, v]) => [k, v.map(r => ({ seed: r.seed, score: r.score, status: r.status, meadows: r.meadows.map(m => ({ ...m, sig: m.sig.join('') })) }))]))))
}
}
