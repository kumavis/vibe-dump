// The Undecided Keep: the whole game as a pure, deterministic, DOM-free module.
// Same seed + same actions = same run. No Math.random, no clock, no DOM.
// The rules this file implements are written out in ../RULES.md.
//
// Layering, bottom up:
//   1. tiles and the rules learned from a sample (which tile may touch which)
//   2. domains: each undecided cell's set of still-possible tiles, kept arc-consistent
//   3. the route and the veto (exit must stay reachable)
//   4. the Author: picks the tile for a cell you step into, by a fixed stated priority
//   5. turns, floors, the generator and its winnability search

// ---------- tiles ----------
export const WALL = 0, HALL = 1, ROOM = 2, MON = 3
export const T = 4
export const TILE_NAMES = ['Wall', 'Hall', 'Room', 'Monster']
export const TILE_LETTERS = 'WHRM'
export const ALL = 15
export const bit = t => 1 << t
export const PASS = bit(HALL) | bit(ROOM) // tiles you can stand on
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]] // N E S W
export const DIR_NAMES = ['north', 'east', 'south', 'west']

// Every tuning number. tools/playtest.mjs overrides these in place with --set.
export const PARAMS = {
  floors: 6,                 // floor 1 is the hand-made practice keep, 2-6 are generated
  size: 10,                  // generated floors are size x size
  hearts: 3,                 // for the whole run
  malice: [1, 4, 4, 5, 5, 6],      // the Author's malice at the start of each floor
  slack: [2, 5, 5, 5, 5, 5],       // lamp = the search's best line + this many turns
  floorSample: [0, 0, 1, 2, 1, 2], // which sample pattern each floor uses
  monsterCost: 2,
  wallCost: 1,
  waitMalice: 1,             // waiting gives the Author this much malice
  revealFrac: 0.3,           // share of a generated floor drawn in before you arrive
  minPar: 12,                // a generated floor whose best line is shorter is rejected
  maxPar: 40,                // ...or longer
  beamWidth: 24,             // winnability search
  beamDepth: 60,
  genTries: 40,
}

// ---------- sample patterns ----------
// Each is a small drawing; the adjacency rules are learned from it (two tiles may touch,
// side by side, only if they touch somewhere in the drawing). Rules are symmetric.
export const SAMPLES = [
  {
    id: 'cloister', name: 'Cloister',
    intro: 'Cloister: Room never touches Wall, and a Monster needs Room on all four sides.',
    grid: [
      'WWHRRR',
      'WHHRMR',
      'HHRRRR',
      'HRRRMR',
      'WHRRRR',
      'WWHHRR',
    ],
  },
  {
    id: 'catacomb', name: 'Catacomb',
    intro: 'Catacomb: the rules flipped. Now Hall never touches Wall, and a Monster needs Hall all round.',
    grid: [
      'WWRHHH',
      'WRRHMH',
      'RRHHHH',
      'RHHHMH',
      'WRHHHH',
      'WWRRHH',
    ],
  },
  {
    id: 'ossuary', name: 'Ossuary',
    intro: 'Ossuary: Walls never touch Walls, and no Monster stands beside a Wall.',
    grid: [
      'HWHRRH',
      'WHRRMR',
      'HRWRRH',
      'RMRHWH',
      'HHHHHR',
      'WHRWHH',
    ],
  },
]

export function learnRules(sample) {
  const g = sample.grid, h = g.length, w = g[0].length
  const compat = [0, 0, 0, 0], counts = [0, 0, 0, 0]
  const at = (x, y) => TILE_LETTERS.indexOf(g[y][x])
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = at(x, y); counts[a]++
    if (x + 1 < w) { const b = at(x + 1, y); compat[a] |= bit(b); compat[b] |= bit(a) }
    if (y + 1 < h) { const b = at(x, y + 1); compat[a] |= bit(b); compat[b] |= bit(a) }
  }
  return { compat, counts }
}
export const RULES = SAMPLES.map(learnRules)

// Plain-language rule lines for a sample, one per tile.
export function ruleLines(si) {
  const { compat } = RULES[si]
  const names = m => [0, 1, 2, 3].filter(t => m & bit(t)).map(t => TILE_NAMES[t])
  const lines = []
  for (let t = 0; t < T; t++) {
    const ok = compat[t], no = ALL & ~ok
    if (!no) lines.push({ t, text: `${TILE_NAMES[t]} can touch anything.` })
    else if (names(ok).length === 1) lines.push({ t, text: `${TILE_NAMES[t]} needs ${names(ok)[0]} on all four sides.` })
    else lines.push({ t, text: `${TILE_NAMES[t]} never touches ${join(names(no))}.` })
  }
  return lines
}
const join = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1]

export const AUTHOR_RULE = 'The Author decides the cell you step into: a Monster if it can pay 2 malice, else a Wall if it can pay 1 and the wall makes your way to the exit longer, else Room, else Hall.'

// ---------- seeded randomness ----------
export function hashSeed(str) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  return h >>> 0
}
export function makeRng(n) {
  let a = n >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- geometry ----------
const nbCache = new Map()
export function neighbours(w, h) {
  const k = w * 100 + h
  let nb = nbCache.get(k)
  if (!nb) {
    nb = []
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0, r = []
      if (y > 0) r.push(i - w)
      if (x < w - 1) r.push(i + 1)
      if (y < h - 1) r.push(i + w)
      if (x > 0) r.push(i - 1)
      nb.push(r)
    }
    nbCache.set(k, nb)
  }
  return nb
}
export const popcount = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1)
export const cellName = (w, i) => String.fromCharCode(65 + (i % w)) + (((i / w) | 0) + 1)
export function dirTo(w, from, to) {
  const dx = (to % w) - (from % w), dy = ((to / w) | 0) - ((from / w) | 0)
  return DIRS.findIndex(([a, b]) => a === dx && b === dy)
}

// ---------- domains (arc consistency) ----------
// dom[i] is a bitmask of tiles cell i may still become. A decided cell has one bit.
// propagate() removes any tile from a cell that no tile left in a neighbour allows.
export function propagate(dom, nb, compat, queue) {
  while (queue.length) {
    const i = queue.pop()
    const d = dom[i]
    let allowed = 0
    for (let t = 0; t < T; t++) if (d & (1 << t)) allowed |= compat[t]
    for (const j of nb[i]) {
      const nd = dom[j] & allowed
      if (nd !== dom[j]) {
        if (!nd) return false
        dom[j] = nd
        queue.push(j)
      }
    }
  }
  return true
}
// Domains from scratch: undecided cells start with every tile, then propagate.
export function computeDomains(w, h, tiles, compat) {
  const dom = tiles.map(t => t >= 0 ? bit(t) : ALL)
  const q = []
  for (let i = 0; i < dom.length; i++) q.push(i)
  return propagate(dom, neighbours(w, h), compat, q) ? dom : null
}

// ---------- the route ----------
// Cells you might walk through: decided Hall/Room, or undecided cells that can still be
// one. Decided Walls and Monsters block. Returns steps from `from` to `exit` (Infinity if cut).
export function routeInfo(w, h, tiles, dom, from, exit) {
  const n = w * h, nb = neighbours(w, h)
  const dist = new Array(n).fill(-1), prev = new Array(n).fill(-1)
  const q = [from]; dist[from] = 0
  for (let k = 0; k < q.length; k++) {
    const i = q[k]
    if (i === exit) break
    for (const j of nb[i]) {
      if (dist[j] >= 0) continue
      const t = tiles[j]
      if (t >= 0 ? (t !== HALL && t !== ROOM) : !(dom[j] & PASS)) continue
      dist[j] = dist[i] + 1; prev[j] = i; q.push(j)
    }
  }
  if (dist[exit] < 0) return { len: Infinity, path: [] }
  const path = []
  for (let i = exit; i !== from; i = prev[i]) path.push(i)
  path.reverse()
  return { len: dist[exit], path }
}
export const routeLen = (w, h, tiles, dom, from, exit) => routeInfo(w, h, tiles, dom, from, exit).len
export function route(s) { return routeInfo(s.w, s.h, s.tiles, s.dom, s.pos, s.exit) }

// ---------- the Author ----------
// For the cell x you are stepping into: every tile still in x's domain is tried. A tile is
// legal if, after deciding x and propagating, no cell is left with nothing it can be, and
// the exit can still be reached from where you stand (the veto). Then the fixed priority:
//   Monster  if legal and malice >= 2 (or it is the only legal tile: then free)
//   Wall     if legal, malice >= 1 and it makes your route longer (or only legal: free)
//   Room     if legal
//   Hall     if legal
//   otherwise the first legal of Wall, Monster, free.
// The order is strict, so no two tiles ever tie and no tie-break is needed.
export function authorOptions(s, x) {
  const { compat } = RULES[s.sample]
  const nb = neighbours(s.w, s.h)
  const opts = []
  const before = routeLen(s.w, s.h, s.tiles, s.dom, s.pos, s.exit)
  for (const t of [MON, WALL, ROOM, HALL]) {
    if (!(s.dom[x] & bit(t))) continue
    const dom = s.dom.slice()
    dom[x] = bit(t)
    if (!propagate(dom, nb, compat, [x])) { opts.push({ t, legal: false, why: 'contradiction' }); continue }
    const tiles = s.tiles.slice(); tiles[x] = t
    const after = routeLen(s.w, s.h, tiles, dom, s.pos, s.exit)
    if (after === Infinity) { opts.push({ t, legal: false, why: 'veto' }); continue }
    opts.push({ t, legal: true, dom, after, added: after - before })
  }
  return { opts, before }
}
export function authorChoice(s, x) {
  const { opts } = authorOptions(s, x)
  const legal = opts.filter(o => o.legal)
  const get = t => legal.find(o => o.t === t)
  const alone = legal.length === 1
  const P = PARAMS
  let pick = null, cost = 0, reason = ''
  const m = get(MON), w = get(WALL)
  if (m && (alone || s.malice >= P.monsterCost)) { pick = m; cost = alone ? 0 : P.monsterCost; reason = alone ? 'only tile that fits' : 'monster' }
  else if (w && (alone || (s.malice >= P.wallCost && w.added > 0))) { pick = w; cost = alone ? 0 : P.wallCost; reason = alone ? 'only tile that fits' : 'wall lengthens your way' }
  else if (get(ROOM)) { pick = get(ROOM); reason = 'free' }
  else if (get(HALL)) { pick = get(HALL); reason = 'free' }
  else if (w) { pick = w; reason = 'no floor fits' }
  else if (m) { pick = m; reason = 'no floor fits' }
  // what it could have chosen and did not, and why not
  const notes = opts.filter(o => !pick || o.t !== pick.t).map(o => {
    let why
    if (!o.legal) why = o.why === 'veto' ? 'would cut you off from the exit' : 'breaks a rule further on'
    else if (o.t === MON) why = `costs ${P.monsterCost} malice`
    else if (o.t === WALL) why = o.added > 0 ? `costs ${P.wallCost} malice` : 'would not lengthen your way'
    else why = 'kinder'
    return { t: o.t, why }
  })
  return { pick, cost, reason, notes, candidates: s.dom[x] }
}

// ---------- state ----------
export function cloneState(s) {
  return {
    ...s,
    tiles: s.tiles.slice(),
    dom: s.dom.slice(),
    fresh: s.fresh.slice(),
    history: s.history, // append-only: replaced, never mutated
    events: [],
  }
}

export function floorState(g, carry) {
  const dom = computeDomains(g.w, g.h, g.tiles, RULES[g.sample].compat)
  return {
    seed: carry.seed, seedNum: carry.seedNum,
    floor: g.floor, floors: PARAMS.floors,
    w: g.w, h: g.h, sample: g.sample,
    tiles: g.tiles.slice(), dom,
    pos: g.entry, entry: g.entry, exit: g.exit,
    hearts: carry.hearts, malice: g.malice, maliceSpent: 0,
    lamp: g.lamp, lampMax: g.lamp, par: g.par,
    turn: carry.turn, floorTurn: 0, score: carry.score,
    fresh: [], history: [], events: [], tears: carry.tears || 0,
    status: 'play', cause: null, lastHurt: null, waits: 0,
  }
}

export function newRun(seed) {
  const seedNum = hashSeed(String(seed))
  const g = genFloor(seedNum, 0)
  return floorState(g, { seed: String(seed), seedNum, hearts: PARAMS.hearts, turn: 0, score: 0 })
}

export function legalActions(s) {
  if (s.status !== 'play') return []
  const res = []
  for (let d = 0; d < 4; d++) {
    const x = (s.pos % s.w) + DIRS[d][0], y = ((s.pos / s.w) | 0) + DIRS[d][1]
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue
    const j = y * s.w + x
    if (s.tiles[j] === WALL) continue
    res.push({ type: 'move', d })
  }
  res.push({ type: 'wait' })
  return res
}

// What a move into cell j would be: 'walk', 'look' (undecided), 'strike' (monster), or null.
export function moveKind(s, j) {
  const t = s.tiles[j]
  if (t < 0) return 'look'
  if (t === MON) return 'strike'
  if (t === WALL) return null
  return 'walk'
}

// Monsters that would hit you at the end of a turn spent standing on cell i.
export function threatsAt(s, i, fresh = s.fresh) {
  return neighbours(s.w, s.h)[i].filter(j => s.tiles[j] === MON && !fresh.includes(j))
}

// One turn inside a floor; no floor change. Returns the new state; sets s.atExit.
export function turnCore(s0, a) {
  const s = cloneState(s0)
  s.atExit = false
  if (s.status !== 'play') return s
  s.turn++; s.floorTurn++
  s.fresh = []
  if (a.type === 'wait') {
    s.malice += PARAMS.waitMalice; s.waits++
    s.events.push({ kind: 'wait' })
  } else if (a.type === 'move') {
    const x = (s.pos % s.w) + DIRS[a.d][0], y = ((s.pos / s.w) | 0) + DIRS[a.d][1]
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) throw new Error('move off the board')
    const j = y * s.w + x
    const t = s.tiles[j]
    if (t === WALL) throw new Error('move into a wall')
    if (t === HALL || t === ROOM) s.pos = j
    else if (t === MON) {
      s.tiles[j] = ROOM
      s.hearts--
      s.dom = computeDomains(s.w, s.h, s.tiles, RULES[s.sample].compat)
      s.events.push({ kind: 'strike', cell: j })
      s.lastHurt = { kind: 'strike', cell: j, turn: s.turn }
    } else {
      const c = authorChoice(s, j)
      let tile
      if (c.pick) { tile = c.pick.t; s.dom = c.pick.dom } else { tile = HALL; s.tears++ }
      s.tiles[j] = tile
      if (!c.pick) s.dom = computeDomains(s.w, s.h, s.tiles, RULES[s.sample].compat) || s.tiles.map(v => v >= 0 ? bit(v) : PASS)
      s.malice -= c.cost; s.maliceSpent += c.cost
      const ev = { kind: 'decide', cell: j, tile, cost: c.cost, reason: c.reason, notes: c.notes, candidates: c.candidates, from: s.pos, turn: s.turn, added: c.pick && c.pick.added }
      s.events.push(ev)
      s.history = s.history.concat([ev])
      if (tile === HALL || tile === ROOM) s.pos = j
      else if (tile === MON) s.fresh = [j]
    }
  } else throw new Error('unknown action ' + a.type)

  if (s.pos === s.exit) { s.atExit = true; return s }
  s.lamp--
  for (const j of threatsAt(s, s.pos)) {
    s.hearts--
    s.events.push({ kind: 'hit', cell: j })
    s.lastHurt = { kind: 'hit', cell: j, turn: s.turn }
  }
  if (s.hearts <= 0) { s.hearts = 0; s.status = 'dead'; s.cause = 'monster' }
  else if (s.lamp <= 0) { s.status = 'dead'; s.cause = 'lamp' }
  return s
}

export function step(s0, a) {
  const s = turnCore(s0, a)
  if (!s.atExit) return s
  const gained = 10 + s.lamp
  const score = s.score + gained
  const ev = s.events
  if (s.floor + 1 >= PARAMS.floors) {
    s.score = score + 5 * s.hearts
    s.status = 'won'
    s.events.push({ kind: 'floor', floor: s.floor, gained })
    return s
  }
  const g = genFloor(s.seedNum, s.floor + 1)
  const n = floorState(g, { seed: s.seed, seedNum: s.seedNum, hearts: s.hearts, turn: s.turn, score, tears: s.tears })
  n.events = ev.concat([{ kind: 'floor', floor: s.floor, gained }])
  n.prevFloor = { floor: s.floor, lampLeft: s.lamp, turns: s.floorTurn }
  return n
}

// ---------- floor 1: the practice keep ----------
// S entry, E exit, ? undecided. Hall row along the middle, a room row below it.
// Step into D3 from the hall and the Author can wall it (it touches no Room).
// Go into the room and step into D4 first: the Author must make it Room (no malice for a
// Monster), and then D3 touches Room, so it cannot be a Wall. Then D2 touches Room and
// Wall: only Hall fits.
export const PRACTICE = {
  rows: [
    'HHHEHHH',
    'WWW?WWH',
    'SHH?HHH',
    'HRR?RRH',
  ],
  malice: 1,
  lamp: 9,
}
function practiceFloor() {
  const rows = PRACTICE.rows, h = rows.length, w = rows[0].length
  const tiles = []
  let entry = -1, exit = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x]
    if (c === 'S') { entry = y * w + x; tiles.push(HALL) }
    else if (c === 'E') { exit = y * w + x; tiles.push(HALL) }
    else if (c === '?') tiles.push(-1)
    else tiles.push(TILE_LETTERS.indexOf(c))
  }
  return { floor: 0, w, h, sample: PARAMS.floorSample[0], tiles, entry, exit, malice: PRACTICE.malice, lamp: PRACTICE.lamp, par: 7, tries: 0 }
}

// ---------- generator ----------
// A seeded wave-function-collapse fill of the whole floor from the sample's rules and tile
// frequencies; then only some of it is kept as "already drawn" (never a Monster), the rest
// left undecided for the Author. Entry is on the bottom row, exit on the top row.
export function solveWFC(w, h, si, rng) {
  const { compat, counts } = RULES[si]
  const nb = neighbours(w, h)
  for (let attempt = 0; attempt < 20; attempt++) {
    const dom = new Array(w * h).fill(ALL)
    let ok = true
    for (;;) {
      let best = -1, bestE = 9, ties = 0
      for (let i = 0; i < dom.length; i++) {
        const e = popcount(dom[i])
        if (e <= 1) continue
        if (e < bestE) { bestE = e; best = i; ties = 1 } else if (e === bestE && rng() * ++ties < 1) best = i
      }
      if (best < 0) break
      let tot = 0
      for (let t = 0; t < T; t++) if (dom[best] & bit(t)) tot += counts[t]
      let r = rng() * tot, pick = -1
      for (let t = 0; t < T; t++) if (dom[best] & bit(t)) { r -= counts[t]; if (r < 0) { pick = t; break } }
      if (pick < 0) for (let t = T - 1; t >= 0; t--) if (dom[best] & bit(t)) { pick = t; break }
      dom[best] = bit(pick)
      if (!propagate(dom, nb, compat, [best])) { ok = false; break }
    }
    if (ok) return dom.map(d => Math.log2(d))
  }
  return null
}

const genCache = new Map()
export function clearGenCache() { genCache.clear() }

export function genFloor(seedNum, f) {
  if (f === 0) return practiceFloor()
  const key = seedNum + ':' + f + ':' + JSON.stringify(PARAMS)
  if (genCache.has(key)) return genCache.get(key)
  const P = PARAMS, n = P.size, si = P.floorSample[f]
  const { compat } = RULES[si]
  let g = null
  for (let tries = 0; tries < P.genTries && !g; tries++) {
    const rng = makeRng((seedNum ^ Math.imul(f + 1, 0x9e3779b1) ^ Math.imul(tries + 1, 0x85ebca6b)) >>> 0)
    const sol = solveWFC(n, n, si, rng)
    if (!sol) continue
    const passable = i => sol[i] === HALL || sol[i] === ROOM
    const pickIn = cells => { const c = cells.filter(passable); return c.length ? c[Math.floor(rng() * c.length)] : -1 }
    const entry = pickIn([0, 1, 2, 3].map(x => (n - 1) * n + x))
    const exit = pickIn([0, 1, 2, 3].map(x => n - 1 - x))
    if (entry < 0 || exit < 0) continue
    const tiles = new Array(n * n).fill(-1)
    for (let i = 0; i < n * n; i++) if (sol[i] !== MON && rng() < P.revealFrac) tiles[i] = sol[i]
    tiles[entry] = sol[entry]; tiles[exit] = sol[exit]
    const dom = computeDomains(n, n, tiles, compat)
    if (!dom) continue
    if (routeLen(n, n, tiles, dom, entry, exit) === Infinity) continue
    const cand = { floor: f, w: n, h: n, sample: si, tiles, entry, exit, malice: P.malice[f], lamp: 999, par: 0, tries }
    const par = searchPar(cand)
    if (par === null || par < P.minPar || par > P.maxPar) continue
    cand.par = par
    cand.lamp = par + P.slack[f]
    g = cand
  }
  if (!g) throw new Error('no winnable floor for seed ' + seedNum + ' floor ' + f)
  genCache.set(key, g)
  return g
}

// Winnability: a beam search over your moves against the real Author (it is
// deterministic, so a line of moves fixes everything it does). Finds a line that reaches
// the exit without losing a heart; returns its length in turns, or null.
// Returns the line too when asked (for tests).
export function searchPar(g, opts = {}) {
  const width = opts.width || PARAMS.beamWidth, depth = opts.depth || PARAMS.beamDepth
  const s0 = floorState({ ...g, lamp: 999 }, { seed: '', seedNum: 0, hearts: 9, turn: 0, score: 0 })
  let frontier = [{ s: s0, line: [] }]
  const seen = new Set([key(s0)])
  for (let d = 1; d <= depth; d++) {
    const next = []
    for (const { s, line } of frontier) {
      for (const a of legalActions(s)) {
        if (a.type === 'wait') continue
        const s2 = turnCore(s, a)
        if (s2.hearts < s.hearts) continue
        if (s2.atExit) return opts.withLine ? { par: d, line: line.concat([a]) } : d
        const k = key(s2)
        if (seen.has(k)) continue
        seen.add(k)
        const h = routeLen(s2.w, s2.h, s2.tiles, s2.dom, s2.pos, s2.exit)
        if (h === Infinity) continue
        next.push({ s: s2, line: opts.withLine ? line.concat([a]) : line, h: h + 0.4 * s2.malice + 0.01 * next.length / 1000 })
      }
    }
    if (!next.length) return null
    next.sort((a, b) => a.h - b.h)
    frontier = next.slice(0, width)
  }
  return null
}
const key = s => s.pos + '|' + s.tiles.join(',')

// ---------- reading the run, for the interface and the death card ----------
export function describeEnd(s) {
  const si = s.sample
  const { compat } = RULES[si]
  const names = m => [0, 1, 2, 3].filter(t => m & bit(t)).map(t => TILE_NAMES[t])
  const wallBlockers = names(ALL & ~compat[WALL])
  const monFriends = names(compat[MON])
  const monBlockers = names(ALL & ~compat[MON])
  const cn = i => cellName(s.w, i)
  if (s.status === 'won') return { title: 'Out of the Keep', cause: `You crossed all ${s.floors} floors with ${s.hearts} heart${s.hearts === 1 ? '' : 's'} left.`, lesson: '' }
  if (s.cause === 'lamp') {
    const left = routeLen(s.w, s.h, s.tiles, s.dom, s.pos, s.exit)
    const walls = s.history.filter(e => e.tile === WALL && e.cost > 0).sort((a, b) => b.added - a.added)
    const cause = `Your lamp went out ${left} step${left === 1 ? '' : 's'} from the exit on floor ${s.floor + 1}.`
    let lesson
    if (walls.length) {
      const w0 = walls[0]
      lesson = `The Author's wall at ${cn(w0.cell)} (turn ${w0.turn}) added ${w0.added} steps. ${wallBlockers.length ? `A cell already touching ${join(wallBlockers)} can never be a Wall here, so step in where one is beside it.` : ''}`
    } else if (s.waits) lesson = `You waited ${s.waits} time${s.waits === 1 ? '' : 's'}; each cost a turn of lamp and gave the Author 1 malice.`
    else lesson = 'Detours and bumps used up the lamp. Count the steps on the dotted route before you turn aside.'
    return { title: 'Lamp out', cause, lesson }
  }
  const h = s.lastHurt
  const placed = h && s.history.find(e => e.cell === h.cell && e.tile === MON)
  const cause = h
    ? `${h.kind === 'strike' ? 'Striking' : 'Standing next to'} the monster at ${cn(h.cell)} cost your last heart${placed ? ` (the Author put it there on turn ${placed.turn} for ${placed.cost} malice)` : ''}.`
    : 'A monster took your last heart.'
  const lesson = monFriends.length === 1
    ? `A Monster needs ${monFriends[0]} on all four sides here: a cell touching ${join(monBlockers.filter(n => n !== 'Monster'))} can never hold one. Step in beside one of those.`
    : `A Monster never touches ${join(monBlockers)} here: step into cells that touch one.`
  return { title: 'Out of hearts', cause, lesson }
}
