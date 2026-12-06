// Counterweight: every rule of the game. Pure and deterministic: no DOM, no Math.random,
// no Date. State is plain data; step(state, action) returns a new state.

export const SIZE = 7, N = SIZE * SIZE, MID = 3
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export const RELICS = {
  lever: { name: 'Lever', text: 'While you Brace, your weight counts double (6 instead of 3), so a Brace can tip the plate by itself.' },
  grapnel: { name: 'Grapnel', text: 'When you Brace, everything standing next to you holds still too.' },
  vault: { name: 'Vault', text: 'A new move: jump 2 tiles in a straight line, over anything. 2 jumps per plate.' },
}

// Every tuning number lives here.
export const PARAMS = {
  rule: 'half', // 'half' (default) or 'torque' (weight x distance from the pivot), see RULES.md
  tip1: 4, tip2: 8, // half-count: an imbalance of 4 slides everything 1 tile, 8 slides it 2
  torqueTip1: 8, torqueTip2: 16, // the same thresholds for the torque variant (?rule=torque)
  weight: { player: 3, imp: 1, brute: 3 },
  impMode: 'push', // what an imp next to you does: 'push' you away, 'hold' still, or 'bite'
  impTie: 'straight', // among equally close tiles a monster prefers the one in the straightest line to you ('centre': nearest the pivot)
  leverFactor: 2,
  vaultCharges: 2,
  hp: 3,
  healBetween: 1, // HP restored when a plate is cleared (up to hp)
  bruteEvery: 2, // a Brute acts on plate turns 1, 3, 5... (every 2nd turn)
  plates: 3,
  relics: true, // draft one relic between plates
  // plate 1 is hand-placed: no holes, only imps
  // waves: `at` is the plate turn at whose end the wave climbs on (shown on the rim during that turn)
  plate1: {
    player: [3, 3], imps: [[5, 0], [6, 2], [5, 5]], posts: [],
    waves: [{ at: 8, imps: [[0, 1], [0, 5]] }, { at: 15, imps: [[2, 6], [4, 6], [6, 3]] }, { at: 23, imps: [[1, 0], [3, 0], [5, 0], [6, 5]] }],
  },
  // plates 2 and 3 are generated from these budgets: [imps, brutes] at the start and per wave
  gen: [
    null,
    { start: [3, 0], waves: [[1, 1], [3, 0], [2, 1], [3, 0], [4, 0]], gap: 8, holes: [2, 4], posts: [0, 1] },
    { start: [3, 1], waves: [[3, 0], [2, 1], [4, 0], [3, 1], [4, 0]], gap: 8, holes: [3, 6], posts: [0, 2] },
  ],
  genTries: 60,
  validateTurns: 60, // the generator's bot must clear the plate within this many turns
  // the look-ahead planner's scoring (generator check and skilled bot only, not a game rule)
  evalWeights: { hp: 60, drop: 120, imp: 100, brute: 150, mobEdge: 12, rim1: 60, rim2: 15, revisit: 25 },
}

// ---------- seeded RNG ----------
export function hashSeed(str) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 }
  return h >>> 0
}
export function makeRng(n) {
  let a = n >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- geometry ----------
export const idx = (x, y) => y * SIZE + x
export const inB = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
export const onPlate = (s, x, y) => inB(x, y) && !s.holes[idx(x, y)]
export const dirOf = (dx, dy) => DIRS.findIndex(([a, b]) => a === dx && b === dy)

export function pieceAt(s, x, y) {
  if (s.player.x === x && s.player.y === y) return s.player
  return s.mobs.find(m => m.x === x && m.y === y) || null
}
// a tile something could stand on: on the plate, not a post, nobody on it
export const freeTile = (s, x, y) => onPlate(s, x, y) && !s.posts[idx(x, y)] && !pieceAt(s, x, y)

export function playerWeight(s) {
  return PARAMS.weight.player * (s.braced && s.relics.includes('lever') ? PARAMS.leverFactor : 1)
}
export const mobWeight = m => PARAMS.weight[m.k]

// ---------- balance ----------
// ex > 0: east is heavier; ey > 0: south is heavier. Every piece counts, braced or not.
export function pieces(s) {
  const out = [{ id: 'p', x: s.player.x, y: s.player.y, w: playerWeight(s) }]
  for (const m of s.mobs) out.push({ id: m.id, x: m.x, y: m.y, w: mobWeight(m) })
  return out
}
export function thresholds(rule = PARAMS.rule) {
  return rule === 'torque' ? [PARAMS.torqueTip1, PARAMS.torqueTip2] : [PARAMS.tip1, PARAMS.tip2]
}
export function balance(s) {
  const rule = s.rule || PARAMS.rule
  let ex = 0, ey = 0
  const half = { e: 0, w: 0, s: 0, n: 0 }
  for (const p of pieces(s)) {
    if (rule === 'torque') { ex += p.w * (p.x - MID); ey += p.w * (p.y - MID) }
    else { ex += p.w * Math.sign(p.x - MID); ey += p.w * Math.sign(p.y - MID) }
    if (p.x > MID) half.e += p.w; if (p.x < MID) half.w += p.w
    if (p.y > MID) half.s += p.w; if (p.y < MID) half.n += p.w
  }
  const [t1, t2] = thresholds(rule)
  const slides = v => Math.abs(v) >= t2 ? 2 : Math.abs(v) >= t1 ? 1 : 0
  return { ex, ey, nx: slides(ex), ny: slides(ey), sx: Math.sign(ex), sy: Math.sign(ey), t1, t2, half }
}

// ---------- plates ----------
function emptyPlate() { return { holes: new Array(N).fill(0), posts: new Array(N).fill(0) } }

function plate1() {
  const p = PARAMS.plate1, pl = emptyPlate()
  for (const [x, y] of p.posts) pl.posts[idx(x, y)] = 1
  return {
    ...pl, start: p.player.slice(), mobs: p.imps.map(([x, y]) => ({ k: 'imp', x, y })),
    waves: p.waves.map(w => ({ at: w.at, mobs: w.imps.map(([x, y]) => ({ k: 'imp', x, y })) })),
  }
}
// rim tiles of one side (0 north, 1 east, 2 south, 3 west), in order along the side
function sideTiles(holes, posts, side) {
  const out = []
  for (let k = 0; k < SIZE; k++) {
    const [x, y] = side === 0 ? [k, 0] : side === 1 ? [SIZE - 1, k] : side === 2 ? [k, SIZE - 1] : [0, k]
    if (!holes[idx(x, y)] && !posts[idx(x, y)]) out.push([x, y])
  }
  return out
}

// a random mask: up to 6 holes, mostly mirror-symmetric; 0-2 posts; mobs from a budget
function randomLayout(rng, budget, attempt) {
  const pl = emptyPlate()
  const start = [MID, MID]
  const near = (x, y) => cheb(x, y, start[0], start[1]) <= 1
  const r = rng()
  const sym = r < 0.4 ? 'lr' : r < 0.7 ? 'tb' : r < 0.85 ? 'both' : 'none'
  const [hMin, hMax] = budget.holes
  const want = hMin + Math.floor(rng() * (hMax - hMin + 1))
  let holes = 0, guard = 0
  while (holes < want && guard++ < 200) {
    const x = Math.floor(rng() * SIZE), y = Math.floor(rng() * SIZE)
    const set = [[x, y]]
    if (sym === 'lr' || sym === 'both') set.push([SIZE - 1 - x, y])
    if (sym === 'tb' || sym === 'both') set.push([x, SIZE - 1 - y])
    if (sym === 'both') set.push([SIZE - 1 - x, SIZE - 1 - y])
    const uniq = [...new Set(set.map(([a, b]) => idx(a, b)))]
    if (uniq.some(i => near(i % SIZE, (i / SIZE) | 0) || pl.holes[i])) continue
    if (holes + uniq.length > hMax) continue
    for (const i of uniq) pl.holes[i] = 1
    holes += uniq.length
  }
  const [pMin, pMax] = budget.posts
  const nPosts = pMin + Math.floor(rng() * (pMax - pMin + 1))
  const free = () => {
    for (let g = 0; g < 200; g++) {
      const x = Math.floor(rng() * SIZE), y = Math.floor(rng() * SIZE), i = idx(x, y)
      if (pl.holes[i] || pl.posts[i] || near(x, y)) continue
      if (mobs.some(m => m.x === x && m.y === y)) continue
      return [x, y]
    }
    return null
  }
  const mobs = []
  for (let k = 0; k < nPosts; k++) { const t = free(); if (t) pl.posts[idx(t[0], t[1])] = 1 }
  // after many failed tries, the opening shrinks by one imp
  const [imps0, brutes0] = budget.start
  const imps = imps0 - (attempt >= PARAMS.genTries / 2 ? 1 : 0)
  for (let k = 0; k < brutes0; k++) { const t = free(); if (t) mobs.push({ k: 'brute', x: t[0], y: t[1] }) }
  for (let k = 0; k < imps; k++) { const t = free(); if (t) mobs.push({ k: 'imp', x: t[0], y: t[1] }) }
  // each wave climbs onto one side of the rim, spread along it
  const waves = budget.waves.map(([wi, wb], n) => {
    const side = Math.floor(rng() * 4)
    const tiles = sideTiles(pl.holes, pl.posts, side)
    const kinds = [...Array(wb).fill('brute'), ...Array(wi).fill('imp')]
    const off = Math.floor(rng() * SIZE)
    const ws = kinds.map((k, j) => {
      const t = tiles[(off + Math.floor((j * tiles.length) / kinds.length)) % tiles.length]
      return { k, x: t[0], y: t[1] }
    })
    return { at: budget.gap * (n + 1), mobs: ws }
  })
  return { ...pl, start, mobs, waves, sym }
}

// put a layout onto a state (used for the real run and for validation)
function placeLayout(s, lay) {
  s.holes = lay.holes.slice(); s.posts = lay.posts.slice()
  s.player = { x: lay.start[0], y: lay.start[1] }
  s.mobs = lay.mobs.map(m => ({ id: s.nextId++, k: m.k, x: m.x, y: m.y }))
  s.waves = lay.waves.map(w => ({ at: w.at, mobs: w.mobs.map(m => ({ ...m })) }))
  s.plateTurn = 0
  s.braced = false
  s.lastBraced = false
  s.charges = s.relics.includes('vault') ? PARAMS.vaultCharges : 0
}

const layoutCache = new Map()
export const clearLayoutCache = () => layoutCache.clear()
// A generated plate is accepted only if (1) it does not already tip on turn 0 and (2) the
// look-ahead planner clears it from 3 HP with no relics. Depends only on (seed, plate).
export function generateLayout(seed, plate, rule = PARAMS.rule) {
  if (plate === 0) return plate1()
  const key = seed + '|' + plate + '|' + rule
  if (layoutCache.has(key)) return layoutCache.get(key)
  let lay = null, fallback = null
  for (let attempt = 0; attempt < PARAMS.genTries; attempt++) {
    const rng = makeRng(hashSeed(seed + ':plate' + plate + ':' + attempt))
    const cand = randomLayout(rng, PARAMS.gen[plate], attempt)
    const s = blankState(seed, rule)
    s.plate = plate
    placeLayout(s, cand)
    const b = balance(s)
    if (b.nx || b.ny) continue
    if (!fallback) fallback = cand
    if (validatePlate(s)) { lay = { ...cand, attempt }; break }
  }
  if (!lay) lay = { ...fallback, attempt: -1 }
  layoutCache.set(key, lay)
  return lay
}
export function validatePlate(s0) {
  let s = { ...cloneState(s0), validating: true, hp: PARAMS.hp }
  const seen = new Map()
  for (let t = 0; t < PARAMS.validateTurns; t++) {
    const a = plan(s, 2, seen)
    s = step(s, a)
    seen.set(posKey(s), (seen.get(posKey(s)) || 0) + 1)
    if (s.status === 'cleared') return true
    if (s.status !== 'play') return false
  }
  return false
}

// ---------- state ----------
function blankState(seed, rule) {
  return {
    seed: String(seed), rule: rule || PARAMS.rule, plate: 0, turn: 0, plateTurn: 0,
    hp: PARAMS.hp, player: { x: MID, y: MID }, mobs: [], waves: [], holes: new Array(N).fill(0), posts: new Array(N).fill(0),
    braced: false, lastBraced: false, relics: [], charges: 0, offer: [], nextId: 1,
    status: 'play', cause: null, dropped: 0, events: [], hist: [], validating: false,
  }
}
export function newRun(seed, opts = {}) {
  const s = blankState(seed, opts.rule)
  s.plate = opts.plate || 0 // (testing only) start on a later plate
  if (opts.relics) s.relics = opts.relics.slice() // (testing only)
  placeLayout(s, generateLayout(s.seed, s.plate, s.rule))
  return s
}
export function cloneState(s) {
  return {
    ...s,
    player: { ...s.player }, mobs: s.mobs.map(m => ({ ...m })),
    waves: s.waves.map(w => ({ at: w.at, mobs: w.mobs.map(m => ({ ...m })) })),
    holes: s.holes.slice(), posts: s.posts.slice(), relics: s.relics.slice(), offer: s.offer.slice(),
    events: s.events.slice(), hist: s.hist.slice(),
  }
}
export const score = s => s.dropped * 10 + s.plate * 50 + (s.status === 'won' ? 100 + s.hp * 20 : 0)
// a Brute acts on this turn if the plate-turn number about to be played is odd
export const bruteActs = s => s.plateTurn % PARAMS.bruteEvery === PARAMS.bruteEvery - 1

// ---------- actions ----------
export function legalActions(s) {
  if (s.status === 'draft') return s.offer.map(r => ({ type: 'pick', relic: r }))
  if (s.status !== 'play') return []
  const out = []
  const { x, y } = s.player
  for (let d = 0; d < 8; d++) {
    const [dx, dy] = DIRS[d], tx = x + dx, ty = y + dy
    if (!onPlate(s, tx, ty) || s.posts[idx(tx, ty)]) continue
    const m = s.mobs.find(q => q.x === tx && q.y === ty)
    if (!m) out.push({ type: 'step', d })
    else if (m.k === 'imp' && freeTile(s, tx + dx, ty + dy)) out.push({ type: 'shove', d })
  }
  out.push({ type: 'wait' })
  if (!s.lastBraced) out.push({ type: 'brace' }) // never two turns running
  if (s.charges > 0) for (let d = 0; d < 8; d++) {
    const [dx, dy] = DIRS[d]
    if (freeTile(s, x + 2 * dx, y + 2 * dy)) out.push({ type: 'vault', d })
  }
  return out
}
export const sameAction = (a, b) => a.type === b.type && (a.d ?? -1) === (b.d ?? -1) && (a.relic ?? '') === (b.relic ?? '')
export const isLegal = (s, a) => legalActions(s).some(b => sameAction(a, b))
// the action that bumping in direction d means (step or shove), or null
export function bumpAction(s, d) {
  const acts = legalActions(s)
  return acts.find(a => a.d === d && (a.type === 'step' || a.type === 'shove')) || null
}

// ---------- monsters ----------
// A monster that is not next to you steps to the free neighbouring tile that gets it closest
// to you (Chebyshev), preferring the straightest line to you, then the first direction
// clockwise from north. It never steps off the plate or into a hole. (Next to you, an imp
// pushes you and a Brute bites: see step.)
export function monsterMove(s, m) {
  const { x: px, y: py } = s.player
  const d0 = cheb(m.x, m.y, px, py)
  let best = null, bestK = null
  for (let d = 0; d < 8; d++) {
    const tx = m.x + DIRS[d][0], ty = m.y + DIRS[d][1]
    if (!freeTile(s, tx, ty)) continue
    const dist = cheb(tx, ty, px, py)
    if (dist >= d0) continue
    const k = [dist, PARAMS.impTie === 'centre' ? (tx - MID) ** 2 + (ty - MID) ** 2 : (tx - px) ** 2 + (ty - py) ** 2, d]
    if (!bestK || k[0] < bestK[0] || (k[0] === bestK[0] && (k[1] < bestK[1] || (k[1] === bestK[1] && k[2] < bestK[2])))) { best = [tx, ty]; bestK = k }
  }
  return best
}

// ---------- the turn ----------
// 1. you act; 2. monsters act in order; 3. the plate settles; 4. check the plate.
export function step(s0, a) {
  const s = cloneState(s0)
  s.events = []
  if (s.status === 'draft') {
    if (a.type !== 'pick' || !s.offer.includes(a.relic)) return s
    s.relics.push(a.relic)
    s.offer = []
    s.events.push({ type: 'relic', relic: a.relic })
    nextPlate(s)
    return s
  }
  if (s.status !== 'play') return s
  if (!isLegal(s0, a)) { s.events.push({ type: 'illegal' }); return s }
  const before = { turn: s.turn, action: a, bal: null }
  const P = s.player
  const moves = [] // {id, from, to, phase}
  if (a.type === 'step') {
    const [dx, dy] = DIRS[a.d]
    moves.push({ id: 'p', from: [P.x, P.y], to: [P.x + dx, P.y + dy], phase: 'act' })
    P.x += dx; P.y += dy
  } else if (a.type === 'vault') {
    const [dx, dy] = DIRS[a.d]
    moves.push({ id: 'p', from: [P.x, P.y], to: [P.x + 2 * dx, P.y + 2 * dy], phase: 'act' })
    P.x += 2 * dx; P.y += 2 * dy
    s.charges--
  } else if (a.type === 'shove') {
    const [dx, dy] = DIRS[a.d]
    const m = s.mobs.find(q => q.x === P.x + dx && q.y === P.y + dy)
    moves.push({ id: m.id, from: [m.x, m.y], to: [m.x + dx, m.y + dy], phase: 'act' })
    m.x += dx; m.y += dy
    s.events.push({ type: 'shove', id: m.id })
  } else if (a.type === 'brace') {
    s.braced = true
  }

  // monsters
  const brutesGo = bruteActs(s)
  for (const m of s.mobs) {
    if (m.k === 'brute' && !brutesGo) continue
    if (cheb(m.x, m.y, P.x, P.y) === 1 && m.k === 'imp' && PARAMS.impMode === 'hold') continue
    if (cheb(m.x, m.y, P.x, P.y) === 1 && m.k === 'imp' && PARAMS.impMode === 'push') {
      // an imp next to you pushes you one tile straight away from it, if that tile is free
      const dx = P.x - m.x, dy = P.y - m.y
      if (freeTile(s, P.x + dx, P.y + dy)) {
        moves.push({ id: 'p', from: [P.x, P.y], to: [P.x + dx, P.y + dy], phase: 'mob', by: m.id })
        P.x += dx; P.y += dy
        s.events.push({ type: 'push', id: m.id })
      }
      continue
    }
    if (cheb(m.x, m.y, P.x, P.y) === 1) {
      s.hp--
      s.events.push({ type: 'bite', id: m.id, k: m.k })
      if (s.hp <= 0) break
      continue
    }
    const t = monsterMove(s, m)
    if (t) { moves.push({ id: m.id, from: [m.x, m.y], to: t, phase: 'mob' }); m.x = t[0]; m.y = t[1] }
  }
  if (s.hp <= 0) {
    s.hp = 0
    s.status = 'dead'
    const biters = s.events.filter(e => e.type === 'bite')
    s.cause = { type: 'bitten', by: biters.map(e => e.k) }
    s.events.push({ type: 'dead' })
    finishTurn(s, before, moves, balance(s))
    return s
  }

  // settle
  const bal = balance(s)
  settle(s, bal, moves)
  if (s.status === 'play') arrive(s, moves)
  finishTurn(s, before, moves, bal)
  return s
}

// the monsters climbing on at the end of this turn (drawn on the rim during it)
export const incoming = s => s.status === 'play' ? s.waves.filter(w => w.at === s.plateTurn + 1).flatMap(w => w.mobs) : []
export const wavesLeft = s => s.waves.length
// a wave lands on its rim tiles at the end of its turn, after the plate settles; a tile that
// is taken sends the monster to the nearest free tile
function arrive(s, moves) {
  const T = s.plateTurn + 1
  const now = s.waves.filter(w => w.at <= T)
  if (now.length) {
    s.waves = s.waves.filter(w => w.at > T)
    for (const w of now) for (const m of w.mobs) {
      let t = freeTile(s, m.x, m.y) ? [m.x, m.y] : null
      for (let r = 1; !t && r < SIZE; r++) for (let i = 0; i < N && !t; i++) {
        const x = i % SIZE, y = (i / SIZE) | 0
        if (cheb(x, y, m.x, m.y) === r && freeTile(s, x, y) && cheb(x, y, s.player.x, s.player.y) > 1) t = [x, y]
      }
      if (!t) continue
      const id = s.nextId++
      s.mobs.push({ id, k: m.k, x: t[0], y: t[1] })
      moves.push({ id, from: null, to: t, phase: 'arrive' })
      s.events.push({ type: 'arrive', id, k: m.k })
    }
  }
  // an empty plate brings the next wave forward: it shows next turn and lands at its end
  if (!s.mobs.length && s.waves.length && s.waves[0].at > T + 1) {
    const shift = s.waves[0].at - (T + 1)
    for (const w of s.waves) w.at -= shift
  }
}

function settle(s, bal, moves) {
  const steps = Math.max(bal.nx, bal.ny)
  if (!steps) return
  s.events.push({ type: 'tilt', nx: bal.nx, ny: bal.ny, sx: bal.sx, sy: bal.sy, ex: bal.ex, ey: bal.ey })
  // held pieces: braced player, plus (Grapnel) everything next to a braced player
  const held = new Set()
  if (s.braced) {
    held.add('p')
    if (s.relics.includes('grapnel')) for (const m of s.mobs) if (cheb(m.x, m.y, s.player.x, s.player.y) === 1) held.add(m.id)
  }
  for (let k = 1; k <= steps; k++) {
    const dx = k <= bal.nx ? bal.sx : 0, dy = k <= bal.ny ? bal.sy : 0
    const list = [{ id: 'p', o: s.player }, ...s.mobs.map(m => ({ id: m.id, o: m }))]
    // downhill first, so a blocked piece also blocks the pieces behind it
    list.sort((a, b) => (b.o.x * dx + b.o.y * dy) - (a.o.x * dx + a.o.y * dy) || (a.id === 'p' ? -1 : b.id === 'p' ? 1 : a.id - b.id))
    const gone = new Set()
    for (const { id, o } of list) {
      if (held.has(id)) continue
      const tx = o.x + dx, ty = o.y + dy
      if (!onPlate(s, tx, ty)) {
        moves.push({ id, from: [o.x, o.y], to: [tx, ty], phase: 'slide', fell: true, hole: inB(tx, ty) })
        gone.add(id)
        o.x = -99; o.y = -99 // out of the way of the pieces behind it
        continue
      }
      if (s.posts[idx(tx, ty)]) continue
      const occ = (s.player.x === tx && s.player.y === ty) || s.mobs.some(m => m.x === tx && m.y === ty)
      if (occ) continue
      moves.push({ id, from: [o.x, o.y], to: [tx, ty], phase: 'slide' })
      o.x = tx; o.y = ty
    }
    for (const id of gone) {
      if (id === 'p') {
        s.status = 'dead'
        const f = moves.filter(m => m.id === 'p' && m.fell).pop()
        s.cause = { type: 'fell', hole: f.hole, dir: dirOf(dx, dy) }
        s.events.push({ type: 'dead' })
      } else {
        const m = s.mobs.find(q => q.id === id)
        s.events.push({ type: 'drop', id, k: m.k })
        s.dropped++
      }
    }
    s.mobs = s.mobs.filter(m => !gone.has(m.id))
    if (s.status === 'dead') return
  }
}

function finishTurn(s, before, moves, bal) {
  s.lastMoves = moves
  s.lastBraced = s.braced
  s.braced = false
  s.hist.push({ turn: s.turn, plate: s.plate, action: before.action, ex: bal.ex, ey: bal.ey, half: bal.half, nx: bal.nx, ny: bal.ny, sx: bal.sx, sy: bal.sy, hp: s.hp })
  if (s.hist.length > 3) s.hist.shift()
  s.turn++
  s.plateTurn++
  if (s.status === 'play' && s.mobs.length === 0 && s.waves.length === 0) {
    s.events.push({ type: 'cleared', plate: s.plate })
    if (s.validating) { s.status = 'cleared'; return }
    if (s.plate + 1 >= PARAMS.plates) { s.status = 'won'; return }
    s.hp = Math.min(PARAMS.hp, s.hp + PARAMS.healBetween)
    const offer = PARAMS.relics ? Object.keys(RELICS).filter(r => !s.relics.includes(r)) : []
    if (offer.length) { s.status = 'draft'; s.offer = offer.slice(0, 3); return }
    nextPlate(s)
  }
}
function nextPlate(s) {
  s.plate++
  s.status = 'play'
  placeLayout(s, generateLayout(s.seed, s.plate, s.rule))
  s.hist = []
}

// ---------- look-ahead (used by the generator's check and by the skilled bot) ----------
// steps from (x, y) to the nearest drop (off the plate or a hole), along any of the 8 lines
export function dropDist(s, x, y) {
  let best = 9
  for (const [dx, dy] of DIRS) {
    let k = 1
    while (onPlate(s, x + k * dx, y + k * dy)) k++
    if (k < best) best = k
  }
  return best
}
export function evaluate(s) {
  if (s.status === 'dead') return -1e6
  if (s.status === 'won' || s.status === 'cleared' || s.status === 'draft') return 1e5 + s.hp * 100
  const W = PARAMS.evalWeights
  let v = s.hp * W.hp + s.dropped * W.drop
  for (const m of s.mobs) v -= (m.k === 'brute' ? W.brute : W.imp) + W.mobEdge * Math.min(dropDist(s, m.x, m.y), 4)
  const pd = dropDist(s, s.player.x, s.player.y)
  v -= pd === 1 ? W.rim1 : pd === 2 ? W.rim2 : 0
  return v
}
// a short key for "this position", so a bot can avoid walking in circles
export const posKey = s => s.plate + ':' + s.player.x + s.player.y + ':' + s.mobs.map(m => '' + m.x + m.y).join(',')
const ORDER = { step: 0, shove: 1, brace: 2, wait: 3, vault: 4, pick: 5 }
// exhaustive search `depth` turns deep (the game has no hidden information). `seen` (optional)
// counts positions already visited, and each revisit costs a little, so the search keeps moving.
export function plan(s, depth = 2, seen = null) {
  if (s.status === 'draft') return { type: 'pick', relic: s.offer[0] }
  const acts = legalActions(s)
  let best = acts[0], bestV = -Infinity
  for (const a of acts) {
    const s1 = step(s, a)
    let v = searchValue(s1, depth - 1) - (a.type === 'vault' ? 5 : 0) - ORDER[a.type] * 0.01
    if (seen && s1.status === 'play') v -= PARAMS.evalWeights.revisit * (seen.get(posKey(s1)) || 0)
    if (v > bestV) { bestV = v; best = a }
  }
  return best
}
function searchValue(s, depth) {
  if (depth <= 0 || s.status !== 'play') return evaluate(s)
  let best = -Infinity
  for (const a of legalActions(s)) {
    const v = searchValue(step(s, a), depth - 1)
    if (v > best) best = v
  }
  return 0.3 * evaluate(s) + 0.7 * best
}

// ---------- explaining a death ----------
const AXIS = { e: 'east', w: 'west', s: 'south', n: 'north' }
export function describeDeath(s, prev) {
  if (s.status !== 'dead' || !s.cause) return null
  const h = s.hist[s.hist.length - 1]
  let cause
  if (s.cause.type === 'fell') {
    const parts = []
    if (h.nx) {
      const heavy = h.sx > 0 ? 'e' : 'w', light = h.sx > 0 ? 'w' : 'e'
      parts.push(`${AXIS[heavy]} half ${h.half[heavy]} against ${AXIS[light]} half ${h.half[light]}`)
    }
    if (h.ny) {
      const heavy = h.sy > 0 ? 's' : 'n', light = h.sy > 0 ? 'n' : 's'
      parts.push(`${AXIS[heavy]} half ${h.half[heavy]} against ${AXIS[light]} half ${h.half[light]}`)
    }
    const where = s.cause.hole ? 'into a hole' : 'off the edge'
    const youW = playerWeight(s)
    cause = `The plate tipped ${DIR_NAMES[s.cause.dir]} and you slid ${where}: ${parts.join(', and ')} (your weight is ${youW}).`
  } else {
    const n = s.cause.by.length
    cause = `Bitten to death: ${n === 1 ? 'one monster was' : n + ' monsters were'} still next to you when they acted.`
  }
  return { cause, save: prev ? savingMove(prev) : null }
}
// from the state before the fatal turn, the move that would have kept you alive (and why)
export function savingMove(prev) {
  const acts = legalActions(prev)
  const alive = acts.map(a => ({ a, s: step(prev, a) })).filter(o => o.s.status !== 'dead')
  if (!alive.length) return 'Nothing on that last turn would have saved you; the trouble started a turn or two earlier.'
  const pref = ['brace', 'step', 'shove', 'vault', 'wait']
  alive.sort((p, q) => pref.indexOf(p.a.type) - pref.indexOf(q.a.type) || evaluate(q.s) - evaluate(p.s))
  const a = alive[0].a
  if (a.type === 'brace') return 'Bracing (B) on that turn would have held you in place while the plate tipped.'
  if (a.type === 'step') return `Stepping ${DIR_NAMES[a.d]} would have kept you on the plate.`
  if (a.type === 'shove') return `Shoving the imp to your ${DIR_NAMES[a.d]} would have saved you.`
  if (a.type === 'vault') return `Vaulting ${DIR_NAMES[a.d]} would have saved you.`
  return 'Waiting would have saved you.'
}

// ---------- the teaching prompt (plate 1) ----------
export function teachStage(s) {
  if (s.plate !== 0 || s.status !== 'play') return ''
  if (s.dropped === 0 && s.plateTurn === 0) return 'start'
  if (s.dropped === 0) return 'away'
  return 'finish'
}
