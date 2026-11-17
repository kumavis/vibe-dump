// Backburn: the whole game as a pure, deterministic, DOM-free module.
// Same seed + same actions = same run. No Math.random, no clock, no DOM.
// The rules this file implements are written out in ../RULES.md.

export const W = 10, H = 8, N = W * H
export const SHORT = 0, TALL = 1, ROCK = 2, WATER = 3, DIRT = 4, ASH = 5, GATE = 6
export const TERRAIN_NAMES = ['short grass', 'tall grass', 'rock', 'water', 'dirt', 'ash', 'gate']
// Direction indices 0..7, clockwise from north.
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export const WINDS = [
  { dx: 1, dy: 0, name: 'east', from: 'west' },
  { dx: -1, dy: 0, name: 'west', from: 'east' },
  { dx: 0, dy: 1, name: 'south', from: 'north' },
  { dx: 0, dy: -1, name: 'north', from: 'south' },
]
export const MEADOWS = 3
export const MAX_HP = 3

// Tunable generator parameters, indexed by meadow (0, 1, 2) where they are arrays.
// tools/playtest.mjs overrides these in place to tune; the values here are the settled ones.
export const PARAMS = {
  flock: 6,             // sheep you start the run with
  strays: [2, 2, 3],    // new strays per meadow
  wolves: [0, 1, 2],    // meadow 1 has none, so nothing interrupts the lesson
  wolfWake: [4, 3, 3],  // turn the first wolf wakes (each wolf adds 0..2)
  wolfDist: [4, 4, 4],  // wolves start at least this far from the shepherd
  wolfMinU: [0.5, 0.5, 0.5],  // ...and at least this fraction of the way downwind
  frontTurn: [2, 2, 2], // turn on which the upwind edge is first burning
  startU: [5, 5, 5],    // shepherd's distance (tiles) from the upwind edge
  gateU: [null, [1, 2], [1, 2]], // meadows 2-3: gate on a side edge, this far downwind (tiles)
  startJitter: 0,       // meadow 1: start this many tiles past the middle, at most
  m1Bank: 4,            // meadow 1 validation: the hinted line must bank this many sheep
  m1Depth: 3,           // ...walking this many tiles deeper into the ash than the hint tile
  earlyFront: 0,        // meadow 1 front turn for players with the backburn flag set
  m1Spare: 2,           // ...and leave this many spare turns before the front reaches the flock
  strayU: [null, [2, 3], [2, 3]], // meadows 2-3: the stray group sits this far downwind
  strayDist: [3, 5, 5], // strays start at least this far (Chebyshev) from the shepherd
  crossShare: 0.5,      // meadows 2-3: share of stray groups placed level with the shepherd
  crossDist: [0, 4, 4], // ...and at least this far across the wind from them
  tallFrac: [0.3, 0.3, 0.35],
  rockFrac: 0.06,
  streamSide: [0, 0.6, 0.6], // chance the stream comes in from a side rather than the downwind edge
  trackLen: [0, 0, 0],
  validateKindles: 3,
}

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
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)) // inclusive

// ---------- small helpers ----------
export const idx = (x, y) => y * W + x
export const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
export const walkable = t => t !== ROCK && t !== WATER
export const burnable = t => t === SHORT || t === TALL

// ---------- fire ----------
// Which tiles catch in the fire phase of turn t. A tile spreads only if it was
// alight before this turn (litAt < t), so a tile you kindle starts spreading next turn.
export function spreadTargets(m, tiles, burn, litAt, t) {
  const res = new Map()
  const { dx, dy } = m.wind
  const sideways = t % 2 === 0
  const tryIgn = (x, y, src, how) => {
    if (!inB(x, y)) return
    const j = idx(x, y)
    if (burnable(tiles[j]) && !burn[j] && !res.has(j)) res.set(j, { src, how })
  }
  for (let i = 0; i < N; i++) {
    if (!burn[i] || litAt[i] >= t) continue
    const x = i % W, y = (i / W) | 0
    tryIgn(x + dx, y + dy, i, 'downwind')
    tryIgn(x + dx - dy, y + dy + dx, i, 'diagonal')
    tryIgn(x + dx + dy, y + dy - dx, i, 'diagonal')
    if (sideways) { tryIgn(x - dy, y + dx, i, 'sideways'); tryIgn(x + dy, y - dx, i, 'sideways') }
  }
  if (t === m.frontTurn - 1) {
    for (const j of m.edge) if (burnable(tiles[j]) && !burn[j] && !res.has(j)) res.set(j, { src: -1, how: 'front' })
  }
  return res
}

// Mutates the arrays: one fire phase at turn t. Returns the ignition map.
function firePhase(m, tiles, burn, litAt, origin, t) {
  const ign = spreadTargets(m, tiles, burn, litAt, t)
  for (let i = 0; i < N; i++) {
    if (burn[i] && litAt[i] < t) { if (--burn[i] === 0) tiles[i] = ASH }
  }
  for (const [j, info] of ign) {
    burn[j] = tiles[j] === TALL ? 2 : 1
    litAt[j] = t
    if (origin) origin[j] = info.src < 0 ? 1 : origin[info.src]
  }
  return ign
}

// What the next fire phase will do, before the player moves: the outlines on the board.
export function previewFire(s) {
  const ign = spreadTargets(s.m, s.tiles, s.burn, s.litAt, s.turn)
  const out = []
  for (let i = 0; i < N; i++) if (s.burn[i] === 1 && s.litAt[i] < s.turn) out.push(i)
  return { ignite: [...ign.keys()], out, sources: ign }
}

// Fire alone, no further kindles: snapshot of burning tiles at each turn from now
// until nothing burns and the front has come in. snaps[k] is turn s.turn + k.
export function forecastFire(m, tiles0, burn0, litAt0, t0) {
  const tiles = tiles0.slice(), burn = burn0.slice(), litAt = litAt0.slice()
  const snaps = []
  let t = t0
  for (let k = 0; k < 80; k++) {
    const b = new Uint8Array(N)
    let any = false
    for (let i = 0; i < N; i++) if (burn[i]) { b[i] = 1; any = true }
    snaps.push(b)
    if (!any && t >= m.frontTurn) break
    firePhase(m, tiles, burn, litAt, null, t)
    t++
  }
  return { t0, snaps, tiles }
}
export const forecast = s => forecastFire(s.m, s.tiles, s.burn, s.litAt, s.turn)

// Time-expanded search for the shepherd alone against a fire forecast, moving one
// tile or waiting each turn. goal 'gate': reach the gate. goal 'survive': reach the
// gate or the turn the fire is out. blocked: tiles the first step may not enter.
// Returns the path of tile indices (empty if already safe) or null.
export function escapeRoute(m, tiles, fc, start, goal = 'survive', blocked = null) {
  const L = fc.snaps.length
  if (goal === 'survive' && L === 1) return []
  const seen = new Uint8Array(N * L)
  const prev = new Int32Array(N * L).fill(-1)
  let q = [start]
  seen[start] = 1
  for (let k = 0; q.length; k = Math.min(k + 1, L - 1)) {
    const nk = Math.min(k + 1, L - 1)
    const nq = []
    for (const code of q) {
      const i = code % N
      const x = i % W, y = (i / W) | 0
      for (let d = -1; d < 8; d++) { // d = -1 is Wait
        const nx = d < 0 ? x : x + DIRS[d][0], ny = d < 0 ? y : y + DIRS[d][1]
        if (!inB(nx, ny)) continue
        const j = idx(nx, ny)
        if (!walkable(tiles[j]) || fc.snaps[k][j] || fc.snaps[nk][j]) continue
        if (blocked && k === 0 && blocked.has(j)) continue
        const c = nk * N + j
        if (seen[c]) continue
        seen[c] = 1
        prev[c] = code
        if (j === m.gateI || (goal === 'survive' && nk === L - 1)) {
          const path = []
          for (let p = c; p !== start && p >= 0; p = prev[p]) path.push(p % N)
          return path.reverse()
        }
        nq.push(c)
      }
    }
    q = nq
    if (k === L - 1 && goal === 'survive') break
  }
  return null
}

// Bounded search: can the shepherd alone survive from here using at most K kindles,
// walking at most `walk` steps between kindles? Returns {ok, line, nodes}.
export function survivalSearch(m, tiles0, burn0, litAt0, t0, pos0, K, opts = {}) {
  const walk = opts.walk ?? 3, budget = opts.budget ?? 4000
  let nodes = 0
  const seen = new Set()
  const dfs = (tiles, burn, litAt, t, pos, k, steps, line) => {
    if (++nodes > budget) return null
    const key = pos + ',' + t + ',' + k + ',' + steps + ',' + burn.join('')
    if (seen.has(key)) return null
    seen.add(key)
    const fc = forecastFire(m, tiles, burn, litAt, t)
    const path = escapeRoute(m, tiles, fc, pos, 'survive')
    if (path) return line.concat(path.map(j => ({ move: j })))
    if (k === 0) return null
    const x = pos % W, y = (pos / W) | 0
    for (let d = 0; d < 8; d++) { // kindle now
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1]
      if (!inB(nx, ny)) continue
      const j = idx(nx, ny)
      if (!burnable(tiles[j]) || burn[j]) continue
      const t2 = tiles.slice(), b2 = burn.slice(), l2 = litAt.slice()
      b2[j] = t2[j] === TALL ? 2 : 1; l2[j] = t
      firePhase(m, t2, b2, l2, null, t)
      if (b2[pos]) continue
      const r = dfs(t2, b2, l2, t + 1, pos, k - 1, 0, line.concat([{ kindle: j }]))
      if (r) return r
    }
    if (steps >= walk) return null
    for (let d = -1; d < 8; d++) { // or walk (or wait) first, kindle later
      const nx = d < 0 ? x : x + DIRS[d][0], ny = d < 0 ? y : y + DIRS[d][1]
      if (!inB(nx, ny)) continue
      const j = idx(nx, ny)
      if (!walkable(tiles[j]) || burn[j]) continue
      const t2 = tiles.slice(), b2 = burn.slice(), l2 = litAt.slice()
      firePhase(m, t2, b2, l2, null, t)
      if (b2[j]) continue
      const r = dfs(t2, b2, l2, t + 1, j, k, steps + 1, line.concat([{ move: j }]))
      if (r) return r
    }
    return null
  }
  const line = dfs(tiles0.slice(), burn0.slice(), litAt0.slice(), t0, pos0, K, 0, [])
  return { ok: !!line, line, nodes, exhausted: nodes > budget }
}

// ---------- meadow generation ----------
function frame(wind) {
  const alongX = wind.dx !== 0
  const L = alongX ? W : H, C = alongX ? H : W
  const toXY = (u, v) => {
    if (wind.dx === 1) return [u, v]
    if (wind.dx === -1) return [W - 1 - u, v]
    if (wind.dy === 1) return [v, u]
    return [v, H - 1 - u]
  }
  return { L, C, toXY, toI: (u, v) => { const [x, y] = toXY(u, v); return idx(x, y) } }
}

function bfsFrom(tiles, starts, pass) {
  const d = new Int16Array(N).fill(-1)
  let q = []
  for (const s of starts) { d[s] = 0; q.push(s) }
  while (q.length) {
    const nq = []
    for (const i of q) {
      const x = i % W, y = (i / W) | 0
      for (const [ddx, ddy] of DIRS) {
        const nx = x + ddx, ny = y + ddy
        if (!inB(nx, ny)) continue
        const j = idx(nx, ny)
        if (d[j] >= 0 || !pass(j)) continue
        d[j] = d[i] + 1
        nq.push(j)
      }
    }
    q = nq
  }
  return d
}

function terrain(r, mi, F) {
  const P = PARAMS
  const { L, C, toI } = F
  const tiles = new Array(N).fill(SHORT)
  // value noise on a coarse lattice, thresholded to the wanted share of tall grass
  const LW = Math.ceil(W / 3) + 2, LH = Math.ceil(H / 3) + 2
  const lat = Array.from({ length: LW * LH }, () => r())
  const sm = t => t * t * (3 - 2 * t)
  const val = []
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gx = x / 3, gy = y / 3, x0 = Math.floor(gx), y0 = Math.floor(gy)
    const fx = sm(gx - x0), fy = sm(gy - y0)
    const a = lat[y0 * LW + x0], b = lat[y0 * LW + x0 + 1], c = lat[(y0 + 1) * LW + x0], e = lat[(y0 + 1) * LW + x0 + 1]
    val.push((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy + r() * 0.15)
  }
  const sorted = val.slice().sort((p, q) => p - q)
  const thr = sorted[Math.floor(N * (1 - P.tallFrac[mi]))]
  for (let i = 0; i < N; i++) tiles[i] = val[i] >= thr ? TALL : SHORT
  for (let i = 0; i < N; i++) if (r() < P.rockFrac) tiles[i] = ROCK
  // a stream: enters from a side or the downwind edge and wanders 3-6 tiles inward
  {
    const fromSide = r() < P.streamSide[mi] // meadow 1: along the wind only, so it never shelters grass from the front
    let u, v, du, dv
    if (fromSide) { u = ri(r, 2, L - 2); v = r() < 0.5 ? 0 : C - 1; du = 0; dv = v === 0 ? 1 : -1 }
    else { u = L - 1; v = ri(r, 1, C - 2); du = -1; dv = 0 }
    const len = ri(r, 3, 6)
    for (let k = 0; k < len; k++) {
      if (u < 1 || u > L - 1 || v < 0 || v > C - 1) break
      tiles[toI(u, v)] = WATER
      if (r() < 0.35) { // meander sideways, keeping the stream 4-connected
        if (du === 0) u = Math.max(1, Math.min(L - 1, u + (r() < 0.5 ? -1 : 1)))
        else v = Math.max(0, Math.min(C - 1, v + (r() < 0.5 ? -1 : 1)))
        if (u >= 1 && v >= 0 && u <= L - 1 && v <= C - 1) tiles[toI(u, v)] = WATER
      }
      u += du; v += dv
    }
  }
  return tiles
}

export function buildLayout(r, mi) {
  const P = PARAMS
  const wi = ri(r, 0, 3)
  // meadow 1's wind always blows along the long side (east or west): on the short axis
  // there is no room to light a pocket downwind of you and still walk back to the gate
  if (mi === 0) return buildMeadow1(r, WINDS[wi & 1], frame(WINDS[wi & 1]))
  const wind = WINDS[wi]
  const F = frame(wind)
  const { L, C, toI } = F
  const tiles = terrain(r, mi, F)
  // the gate and its dirt track
  const gu = ri(r, P.gateU[mi][0], Math.min(P.gateU[mi][1], L - 2)), gv = r() < 0.5 ? 0 : C - 1
  const inward = [0, gv === 0 ? 1 : -1]
  const gateI = toI(gu, gv)
  tiles[gateI] = GATE
  for (let k = 1; k <= P.trackLen[mi]; k++) tiles[toI(gu + inward[0] * k, gv + inward[1] * k)] = DIRT
  // the shepherd's start
  const su = Math.min(L - 2, P.startU[mi] + ri(r, 0, 1))
  let sv
  sv = gv === 0 ? ri(r, C - 3, C - 2) : ri(r, 1, 2)
  const startI = toI(su, sv)
  clearStart(tiles, F, su, sv)
  const { edge, reach, free, uvOf, distStart } = layoutHelpers(tiles, F, startI)
  // strays: a group upwind or crosswind of the gate
  let mode, anchor = -1
  const strays = []
  {
    const split = r() < 0.5
    const place = r() < P.crossShare ? 'crosswind' : 'upwind'
    mode = (split ? 'split-' : 'strays-') + place
    const cands = []
    for (let j = 0; j < N; j++) {
      if (!free(j)) continue
      const [u, v] = uvOf(j)
      // upwind: between the shepherd and the gate, toward the fire
      if (place === 'upwind' && distStart(j) >= P.strayDist[mi] && u >= P.strayU[mi][0] && u <= P.strayU[mi][1] && Math.abs(v - gv) < Math.abs(sv - gv)) cands.push(j)
      // crosswind: level with the shepherd, across the meadow toward the gate's side
      if (place === 'crosswind' && Math.abs(u - su) <= 1 && Math.abs(v - sv) >= P.crossDist[mi]) cands.push(j)
    }
    if (!cands.length) return null
    anchor = cands[ri(r, 0, cands.length - 1)]
  }
  // wolves sleep in the tall grass, away from the start
  const wolves = []
  {
    const cands = []
    for (let j = 0; j < N; j++) {
      if (!free(j) || distStart(j) < P.wolfDist[mi] || strays.includes(j) || (anchor >= 0 && cheb(j % W, (j / W) | 0, anchor % W, (anchor / W) | 0) < 3)) continue
      if (tiles[j] === TALL && uvOf(j)[0] >= Math.round(P.wolfMinU[mi] * (L - 1))) cands.push(j)
    }
    for (let k = 0; k < P.wolves[mi] && cands.length; k++) {
      const j = cands.splice(ri(r, 0, cands.length - 1), 1)[0]
      wolves.push({ i: j, wake: P.wolfWake[mi] + ri(r, 0, 2) })
    }
  }
  return { wind, tiles, gateI, startI, edge, strays, anchor, mode, wolves, frontTurn: P.frontTurn[mi], reach }
}

function clearStart(tiles, F, su, sv) { // the start and its neighbours are always grass
  const [sx, sy] = F.toXY(su, sv)
  for (const [ddx, ddy] of [[0, 0], ...DIRS]) {
    const x = sx + ddx, y = sy + ddy
    if (inB(x, y) && !burnable(tiles[idx(x, y)]) && tiles[idx(x, y)] !== GATE && tiles[idx(x, y)] !== DIRT) tiles[idx(x, y)] = SHORT
  }
  tiles[F.toI(su, sv)] = SHORT
}
function layoutHelpers(tiles, F, startI) {
  const edge = []
  for (let v = 0; v < F.C; v++) edge.push(F.toI(0, v))
  const reach = bfsFrom(tiles, [startI], j => walkable(tiles[j]))
  const free = j => walkable(tiles[j]) && tiles[j] !== GATE && reach[j] >= 0
  const uvOf = i => { // inverse of toI by search (80 tiles, cheap)
    for (let u = 0; u < F.L; u++) for (let v = 0; v < F.C; v++) if (F.toI(u, v) === i) return [u, v]
  }
  const distStart = j => cheb(j % W, (j / W) | 0, startI % W, (startI / W) | 0)
  return { edge, reach, free, uvOf, distStart }
}

// Meadow 1 teaches the backburn: the gate is on the upwind side, behind the fire; you
// start in the downwind half with no refuge, so the only way through is to light the
// grass just downwind of you (the hint tile), shelter in the ash, then walk back across it.
function buildMeadow1(r, wind, F) {
  const P = PARAMS
  const { L, C, toI } = F
  const tiles = terrain(r, 0, F)
  // the gate is on the upwind edge, where the front comes in; no rock near that edge,
  // so the front arrives as one unbroken line with no gap to slip through
  for (let u = 0; u <= 2; u++) for (let v = 0; v < C; v++) if (tiles[toI(u, v)] === ROCK) tiles[toI(u, v)] = SHORT
  const gv = ri(r, 1, C - 2)
  const gateI = toI(0, gv)
  tiles[gateI] = GATE
  const su = Math.min(L - 3, P.startU[0] + ri(r, 0, P.startJitter))
  const sv = ri(r, 2, C - 3)
  const startI = toI(su, sv)
  clearStart(tiles, F, su, sv)
  const hintI = toI(su + 1, sv)
  tiles[hintI] = SHORT // the hinted tile is always short grass: it burns out in one turn
  const { edge, reach, free, uvOf, distStart } = layoutHelpers(tiles, F, startI)
  // the flock starts beside and upwind of you, never on the downwind side you will burn
  const downwind = new Set()
  for (let j = 0; j < N; j++) if (uvOf(j)[0] > su) downwind.add(j)
  // two strays level with you across the wind: collecting one is a small detour
  const strays = []
  const cands = []
  for (let j = 0; j < N; j++) {
    const [u, v] = uvOf(j)
    if (free(j) && Math.abs(u - su) <= 1 && Math.abs(v - sv) >= 3 && Math.abs(v - sv) <= 4) cands.push(j)
  }
  for (let k = 0; k < P.strays[0] && cands.length; k++) strays.push(cands.splice(ri(r, 0, cands.length - 1), 1)[0])
  return { wind, tiles, gateI, startI, hintI, edge, strays, anchor: -1, mode: 'teach', wolves: [], frontTurn: P.frontTurn[0], reach, flockExclude: downwind }
}

// The hinted line, exactly as the prompt words it. Pure: derived from the state alone.
// 'kindle' -> light the hint tile; 'burning' -> wait for it; 'enter' -> step onto the ash
// (then a tile or two deeper); 'hold' -> wait on the ash; 'road' -> walk to the gate.
export function windU(s, i) {
  const x = i % W, y = (i / W) | 0, w = s.m.wind
  return w.dx === 1 ? x : w.dx === -1 ? W - 1 - x : w.dy === 1 ? y : H - 1 - y
}
// the front has passed you when nothing at or upwind of your row will catch fire again
// (tall grass may still be smouldering there; the road goes around it)
export function frontPassed(s, fc = forecast(s)) {
  if (s.turn < s.m.frontTurn) return false
  const su = windU(s, idx(s.shep.x, s.shep.y))
  for (let k = 1; k < fc.snaps.length; k++) for (let i = 0; i < N; i++) {
    if (fc.snaps[k][i] && !fc.snaps[k - 1][i] && windU(s, i) <= su) return false
  }
  return true
}
export function hintStage(s) {
  if (s.m.hintI === undefined || s.status !== 'play') return null
  const h = s.m.hintI, here = idx(s.shep.x, s.shep.y)
  const fc = forecast(s)
  if (frontPassed(s, fc)) return 'road'
  if (burnable(s.tiles[h]) && !s.burn[h]) return 'kindle'
  if (s.burn[h]) return 'burning'
  if (s.tiles[here] === ASH) return 'hold'
  return 'enter'
}
function moveTo(s, j) {
  const dx = (j % W) - s.shep.x, dy = ((j / W) | 0) - s.shep.y
  if (!dx && !dy) return { type: 'wait' }
  const d = DIRS.findIndex(([a, b]) => a === dx && b === dy)
  return legalActions(s).find(a => a.d === d && (a.type === 'step' || a.type === 'crook')) || { type: 'wait' }
}
export function hintedAction(s) {
  const st = hintStage(s)
  const h = s.m.hintI
  const w = s.m.wind
  if (st === 'kindle') {
    const dx = (h % W) - s.shep.x, dy = ((h / W) | 0) - s.shep.y
    const d = DIRS.findIndex(([a, b]) => a === dx && b === dy)
    return legalActions(s).find(a => a.type === 'kindle' && a.d === d) || { type: 'wait' }
  }
  if (st === 'burning') return { type: 'wait' }
  if (st === 'enter') return moveTo(s, h)
  if (st === 'hold') { // a tile or two deeper into the ash pulls the flock onto it
    const x = s.shep.x + w.dx, y = s.shep.y + w.dy
    const pv = spreadTargets(s.m, s.tiles, s.burn, s.litAt, s.turn)
    if (windU(s, idx(s.shep.x, s.shep.y)) - windU(s, h) < PARAMS.m1Depth && inB(x, y)) {
      const j = idx(x, y)
      if (s.tiles[j] === ASH && !s.burn[j] && !pv.has(j)) return moveTo(s, j)
    }
    return { type: 'wait' }
  }
  if (st === 'road') {
    const p = escapeRoute(s.m, s.tiles, forecast(s), idx(s.shep.x, s.shep.y), 'gate')
    return p && p.length ? moveTo(s, p[0]) : { type: 'wait' }
  }
  return { type: 'wait' }
}

function runHinted(seed, lay, early) {
  let s = stateFromLayout({ seed, early, hp: MAX_HP, totalBanked: 0, cleared: 0, lost: 0, totalTurns: 0, nextId: 1 }, 0, lay, PARAMS.flock)
  let enterTurn = -1
  while (s.status === 'play' && s.meadow === 0 && s.turn < 60) {
    s = step(s, hintedAction(s))
    if (enterTurn < 0 && s.meadow === 0 && idx(s.shep.x, s.shep.y) === lay.hintI) enterTurn = s.turn
  }
  return { s, enterTurn, ok: s.status !== 'dead' && !(s.meadow === 0 && s.status === 'play') }
}
function validateMeadow1(seed, lay) {
  if (lay.reach[lay.gateI] < 0) return { ok: false, reason: 'gate unreachable' }
  const m = { wind: lay.wind, frontTurn: lay.frontTurn, edge: lay.edge, gateI: lay.gateI }
  const burn = new Array(N).fill(0), litAt = new Array(N).fill(-1)
  const fc = forecastFire(m, lay.tiles, burn, litAt, 0)
  // (a) a shepherd who never kindles must not survive
  if (escapeRoute(m, lay.tiles, fc, lay.startI, 'survive')) return { ok: false, reason: 'survivable without kindling' }
  // (b) the hinted line survives and banks at least m1Bank of the starting sheep
  const { s, enterTurn, ok } = runHinted(seed, lay, false)
  if (!ok) return { ok: false, reason: 'hinted line fails' }
  if (s.totalBanked < PARAMS.m1Bank) return { ok: false, reason: 'hinted line banks too few' }
  // slack: turns between stepping into the ash and the front reaching your start's neighbours
  const sx = lay.startI % W, sy = (lay.startI / W) | 0
  let arrive = fc.snaps.findIndex(b => b.some((v, i) => v && cheb(i % W, (i / W) | 0, sx, sy) <= 1))
  const spare = arrive - enterTurn - 1
  if (spare < PARAMS.m1Spare) return { ok: false, reason: 'too little slack' }
  // the same line must also work with the early front a returning player gets
  const e = runHinted(seed, lay, true)
  if (!e.ok || e.s.totalBanked < PARAMS.m1Bank) return { ok: false, reason: 'hinted line fails with the early front' }
  return { ok: true, how: 'hinted', banked: s.totalBanked, spare, turns: s.totalTurns, earlyTurns: e.s.totalTurns, earlyBanked: e.s.totalBanked }
}

// Generator validation (spec): accept if (a) the gate can be reached ahead of the fire
// with no kindles, or (b) the shepherd can survive using at most K kindles.
export function validateLayout(lay) {
  if (!lay) return { ok: false, reason: 'layout' }
  if (lay.reach[lay.gateI] < 0) return { ok: false, reason: 'gate unreachable' }
  const m = { wind: lay.wind, frontTurn: lay.frontTurn, edge: lay.edge, gateI: lay.gateI }
  const burn = new Array(N).fill(0), litAt = new Array(N).fill(-1)
  const fc = forecastFire(m, lay.tiles, burn, litAt, 0)
  if (escapeRoute(m, lay.tiles, fc, lay.startI, 'gate')) return { ok: true, how: 'walk' }
  const res = survivalSearch(m, lay.tiles, burn, litAt, 0, lay.startI, PARAMS.validateKindles)
  if (res.ok) return { ok: true, how: 'pocket', kindles: res.line.filter(a => a.kindle !== undefined).length }
  return { ok: false, reason: res.exhausted ? 'search budget' : 'no surviving line' }
}

const layoutCache = new Map()
export const clearLayoutCache = () => layoutCache.clear()
export function generateLayout(seed, mi) {
  const key = seed + '|' + mi
  if (layoutCache.has(key)) return layoutCache.get(key)
  const rejects = []
  let lay = null
  for (let attempt = 0; attempt < 60; attempt++) {
    const cand = buildLayout(makeRng(hashSeed(`${seed}|m${mi}|a${attempt}`)), mi)
    const v = !cand ? { ok: false, reason: 'layout' } : mi === 0 ? validateMeadow1(seed, cand) : validateLayout(cand)
    if (v.ok) { lay = cand; lay.validation = v; break }
    rejects.push(v.reason)
    if (cand) lay = cand
  }
  if (lay && !lay.validation) lay.validation = { ok: false, how: 'gave up' }
  lay.rejects = rejects
  if (layoutCache.size > 400) layoutCache.clear()
  layoutCache.set(key, lay)
  return lay
}

// place n animals around tile c on free tiles, nearest first (deterministic)
function placeAround(tiles, c, n, taken, exclude = null) {
  const d = bfsFrom(tiles, [c], j => walkable(tiles[j]))
  const order = []
  for (let j = 0; j < N; j++) if (d[j] >= 0 && tiles[j] !== GATE && !taken.has(j) && !(exclude && exclude.has(j))) order.push(j)
  order.sort((a, b) => d[a] - d[b] || cheb(a % W, (a / W) | 0, c % W, (c / W) | 0) - cheb(b % W, (b / W) | 0, c % W, (c / W) | 0) || a - b)
  const out = order.slice(0, n)
  for (const j of out) taken.add(j)
  return out
}

function enterMeadow(base, mi, flockCount) {
  return stateFromLayout(base, mi, generateLayout(base.seed, mi), flockCount)
}
function stateFromLayout(base, mi, lay, flockCount) {
  // a player who has already pulled off a backburn gets meadow 1's front sooner (no prompt, less slack)
  const frontTurn = mi === 0 && base.early ? PARAMS.earlyFront : lay.frontTurn
  const s = {
    seed: base.seed, early: !!base.early, meadow: mi, turn: 0, status: 'play',
    hp: base.hp, totalBanked: base.totalBanked, cleared: base.cleared, lost: base.lost,
    totalTurns: base.totalTurns, nextId: base.nextId,
    m: { wind: lay.wind, frontTurn, edge: lay.edge, gateI: lay.gateI, mode: lay.mode, attempts: lay.rejects ? lay.rejects.length + 1 : 0, how: lay.validation ? lay.validation.how : '', hintI: lay.hintI },
    tiles: lay.tiles.slice(), burn: new Array(N).fill(0), litAt: new Array(N).fill(-1), origin: new Array(N).fill(0),
    shep: { x: lay.startI % W, y: (lay.startI / W) | 0 },
    sheep: [], wolves: [], events: [], end: null, startFlock: flockCount, bankedHere: 0, kindledHere: 0,
  }
  const taken = new Set([lay.startI, ...lay.wolves.map(w => w.i)])
  const add = (i, stray) => s.sheep.push({ id: s.nextId++, x: i % W, y: (i / W) | 0, stray })
  let flockHere = flockCount, groupStrays = PARAMS.strays[mi]
  if (lay.mode.startsWith('split')) { const k = Math.floor(flockCount / 2); flockHere -= k; groupStrays += k }
  for (const i of placeAround(s.tiles, lay.startI, flockHere, taken, lay.flockExclude)) add(i, false)
  if (lay.anchor >= 0) for (const i of placeAround(s.tiles, lay.anchor, groupStrays, taken)) add(i, true)
  for (const i of lay.strays) if (!taken.has(i)) { taken.add(i); add(i, true) }
  for (const w of lay.wolves) s.wolves.push({ id: s.nextId++, x: w.i % W, y: (w.i / W) | 0, wake: w.wake })
  if (frontTurn <= 0) for (const j of lay.edge) if (burnable(s.tiles[j])) { s.burn[j] = s.tiles[j] === TALL ? 2 : 1; s.litAt[j] = -1; s.origin[j] = 1 }
  joinStrays(s)
  return s
}

// opts.early: meadow 1's front comes sooner (for players who have already done a backburn)
export function newRun(seed, opts = {}) {
  seed = String(seed)
  return enterMeadow({ seed, early: !!opts.early, hp: MAX_HP, totalBanked: 0, cleared: 0, lost: 0, totalTurns: 0, nextId: 1 }, 0, PARAMS.flock)
}

export const score = s => s.totalBanked + 5 * s.cleared

// ---------- state ----------
export function cloneState(s) {
  return {
    ...s,
    tiles: s.tiles.slice(), burn: s.burn.slice(), litAt: s.litAt.slice(), origin: s.origin.slice(),
    shep: { ...s.shep }, sheep: s.sheep.map(a => ({ ...a })), wolves: s.wolves.map(a => ({ ...a })),
    events: [], end: s.end,
  }
}

function occupant(s, i) {
  const x = i % W, y = (i / W) | 0
  if (s.shep.x === x && s.shep.y === y) return { kind: 'shep' }
  for (const a of s.sheep) if (a.x === x && a.y === y) return { kind: 'sheep', a }
  for (const a of s.wolves) if (a.x === x && a.y === y) return { kind: 'wolf', a }
  return null
}

export function legalActions(s) {
  if (s.status !== 'play') return []
  const acts = []
  for (let d = 0; d < 8; d++) {
    const x = s.shep.x + DIRS[d][0], y = s.shep.y + DIRS[d][1]
    if (!inB(x, y)) continue
    const j = idx(x, y), occ = occupant(s, j), t = s.tiles[j]
    if (occ && occ.kind === 'sheep') { acts.push({ type: 'crook', d }); continue }
    if (occ) continue
    if (walkable(t) && !s.burn[j]) acts.push({ type: 'step', d })
    if (burnable(t) && !s.burn[j]) acts.push({ type: 'kindle', d })
  }
  acts.push({ type: 'wait' }) // always legal: one turn passes
  return acts
}
const sameAction = (a, b) => a.type === b.type && (a.type === 'wait' || a.d === b.d)
export const isLegal = (s, a) => legalActions(s).some(b => sameAction(a, b))

function joinStrays(s) {
  for (const a of s.sheep) if (a.stray && cheb(a.x, a.y, s.shep.x, s.shep.y) <= 2) {
    a.stray = false
    s.events.push({ type: 'join', id: a.id })
  }
}

// one step for an animal toward lower `dist`, never into fire or a tile about to catch
function stepAnimal(s, a, dist, ign, occ, tx, ty) {
  const cur = idx(a.x, a.y)
  const here = dist[cur] < 0 ? 1e9 : dist[cur]
  let best = -1, bestKey = Infinity
  for (let d = 0; d < 8; d++) {
    const x = a.x + DIRS[d][0], y = a.y + DIRS[d][1]
    if (!inB(x, y)) continue
    const j = idx(x, y)
    if (!walkable(s.tiles[j]) || s.tiles[j] === GATE || s.burn[j] || ign.has(j) || occ[j] || dist[j] < 0 || dist[j] >= here) continue
    const key = dist[j] * 1000 + (x - tx) ** 2 + (y - ty) ** 2
    if (key < bestKey) { bestKey = key; best = j }
  }
  if (best < 0) return false
  occ[cur] = 0; occ[best] = 1
  a.x = best % W; a.y = (best / W) | 0
  return true
}

export function step(s0, action) {
  if (s0.status !== 'play') throw new Error('run is over')
  if (!isLegal(s0, action)) throw new Error('illegal action ' + JSON.stringify(action))
  const s = cloneState(s0)
  const t = s.turn
  const ign = spreadTargets(s.m, s.tiles, s.burn, s.litAt, t)
  let exiting = false
  // 1. the shepherd
  if (action.type !== 'wait') {
    const x = s.shep.x + DIRS[action.d][0], y = s.shep.y + DIRS[action.d][1], j = idx(x, y)
    if (action.type === 'step') {
      s.shep.x = x; s.shep.y = y
      if (s.tiles[j] === GATE) exiting = true
    } else if (action.type === 'crook') {
      const a = s.sheep.find(b => b.x === x && b.y === y)
      a.x = s0.shep.x; a.y = s0.shep.y
      s.shep.x = x; s.shep.y = y
      s.events.push({ type: 'crook', id: a.id })
    } else if (action.type === 'kindle') {
      s.burn[j] = s.tiles[j] === TALL ? 2 : 1
      s.litAt[j] = t
      s.origin[j] = 2
      s.kindledHere++
      s.events.push({ type: 'kindle', i: j })
    }
  }
  joinStrays(s)
  // 2. the flock follows: nearest sheep first, each steps toward the shepherd unless already beside them
  const occ = new Uint8Array(N)
  occ[idx(s.shep.x, s.shep.y)] = 1
  for (const a of s.sheep) occ[idx(a.x, a.y)] = 1
  for (const a of s.wolves) occ[idx(a.x, a.y)] = 1
  {
    const dist = bfsFrom(s.tiles, [idx(s.shep.x, s.shep.y)], j => walkable(s.tiles[j]) && !s.burn[j])
    const flock = s.sheep.filter(a => !a.stray)
      .sort((p, q) => (dist[idx(p.x, p.y)] & 0x7fff) - (dist[idx(q.x, q.y)] & 0x7fff) || p.id - q.id)
    for (const a of flock) {
      if (cheb(a.x, a.y, s.shep.x, s.shep.y) <= 1) continue
      stepAnimal(s, a, dist, ign, occ, s.shep.x, s.shep.y)
    }
  }
  // 3. wolves: once awake, kill an adjacent sheep, else bite an adjacent shepherd, else close in on the nearest sheep
  for (const w of s.wolves) {
    if (t < w.wake) continue
    const prey = s.sheep.filter(a => cheb(a.x, a.y, w.x, w.y) <= 1).sort((p, q) => p.id - q.id)[0]
    if (prey) {
      s.sheep = s.sheep.filter(a => a !== prey)
      occ[idx(prey.x, prey.y)] = 0
      s.lost++
      s.events.push({ type: 'eaten', id: prey.id, x: prey.x, y: prey.y, by: w.id })
      continue
    }
    if (cheb(s.shep.x, s.shep.y, w.x, w.y) <= 1) {
      s.hp--
      s.events.push({ type: 'bite', by: w.id })
      continue
    }
    const targets = s.sheep.length ? s.sheep.map(a => idx(a.x, a.y)) : [idx(s.shep.x, s.shep.y)]
    const dist = bfsFrom(s.tiles, targets, j => walkable(s.tiles[j]) && !s.burn[j] && s.tiles[j] !== GATE)
    stepAnimal(s, w, dist, ign, occ, s.shep.x, s.shep.y)
  }
  // 4. fire
  firePhase(s.m, s.tiles, s.burn, s.litAt, s.origin, t)
  // 5. what the fire reached
  const si = idx(s.shep.x, s.shep.y)
  s.sheep = s.sheep.filter(a => {
    if (!s.burn[idx(a.x, a.y)]) return true
    s.lost++
    s.events.push({ type: 'burned', id: a.id, x: a.x, y: a.y, stray: a.stray })
    return false
  })
  s.wolves = s.wolves.filter(w => {
    if (!s.burn[idx(w.x, w.y)]) return true
    s.events.push({ type: 'wolfburned', id: w.id, x: w.x, y: w.y })
    return false
  })
  s.turn = t + 1
  s.totalTurns++
  if (s.burn[si]) {
    const info = ign.get(si)
    return finish(s, { kind: 'fire', i: si, src: info ? info.src : -1, how: info ? info.how : 'front', srcTerrain: info && info.src >= 0 ? s0.tiles[info.src] : -1, origin: s.origin[si], turn: t })
  }
  if (s.hp <= 0) return finish(s, { kind: 'wolves', turn: t })
  joinStrays(s)
  // 6. leaving through the gate takes the flock with you: every flock sheep touching you,
  //    or touching a sheep that is (a chain), goes into the pen
  if (exiting) {
    const going = flockChain(s)
    const left = s.sheep.filter(a => !a.stray).length - going.length
    s.totalBanked += going.length
    s.cleared++
    s.lost += left
    const ev = { type: 'cleared', meadow: s.meadow, banked: going.length, left }
    if (s.meadow === MEADOWS - 1) {
      s.bankedHere = going.length
      s.events.push(ev)
      return finish(s, { kind: 'won' })
    }
    const next = enterMeadow(s, s.meadow + 1, going.length)
    next.events.unshift(ev, ...s.events.filter(e => e.type !== 'cleared'))
    next.lastBanked = going.length
    return next
  }
  return s
}

// flock sheep connected to the shepherd through a chain of touching (8-neighbour) sheep
export function flockChain(s) {
  const flock = s.sheep.filter(a => !a.stray)
  const inChain = new Set()
  let edge = [s.shep]
  while (edge.length) {
    const next = []
    for (const p of edge) for (const a of flock) {
      if (!inChain.has(a) && cheb(a.x, a.y, p.x, p.y) <= 1) { inChain.add(a); next.push(a) }
    }
    edge = next
  }
  return flock.filter(a => inChain.has(a))
}

function finish(s, end) {
  s.status = end.kind === 'won' ? 'won' : 'dead'
  s.end = end
  return s
}

// ---------- the end card, in words the player can act on ----------
function dirName(fromI, toI) {
  const dx = Math.sign((fromI % W) - (toI % W)), dy = Math.sign(((fromI / W) | 0) - ((toI / W) | 0))
  return DIR_NAMES[DIRS.findIndex(([a, b]) => a === dx && b === dy)]
}
export function describeEnd(s) {
  const e = s.end
  if (!e) return null
  const w = s.m.wind
  const facts = `${s.totalBanked} sheep banked + ${5 * s.cleared} for ${s.cleared} meadow${s.cleared === 1 ? '' : 's'} cleared.`
  if (e.kind === 'won') return { title: 'Every meadow crossed', cause: 'The flock is home.', lesson: '', facts, short: 'won' }
  if (e.kind === 'wolves') return {
    title: `Bitten three times, meadow ${s.meadow + 1}`,
    cause: 'A wolf next to you bites you when no sheep is next to it.',
    lesson: 'Step away from a waking wolf, or lead it across grass you are about to light.',
    facts, short: 'wolves',
  }
  let cause, lesson
  if (e.how === 'front') {
    cause = `You were on the ${w.from} edge when the fire front came in from the ${w.from}.`
    lesson = 'The counter by the wind arrow says when the front arrives. Be off that edge, or on ash, by then.'
  } else {
    const terr = TERRAIN_NAMES[e.srcTerrain] || 'grass'
    const where = dirName(e.src, e.i)
    const whose = e.origin === 2 ? ' It was a fire you lit.' : ''
    if (e.how === 'downwind') cause = `The wind blows ${w.name}, and the ${terr} just ${where} of you was burning: fire moves one tile downwind every turn.${whose}`
    else if (e.how === 'diagonal') cause = `The wind blows ${w.name}, and the ${terr} to your ${where} was burning: fire also catches the two downwind diagonals.${whose}`
    else cause = `The ${terr} beside you (${where}) was burning, and every other turn fire also spreads sideways across the wind (the wind badge says when).${whose}`
    lesson = 'The flickering outline marked your tile a turn ahead. Stand on ash, dirt or upwind of the flames.'
  }
  if (s.meadow === 0) { // meadow 1 has one lesson; say it in terms of what happened
    if (!s.kindledHere) lesson = 'Nothing here outruns the front. Light the grass just downwind of you, wait in its ash while the front passes, then walk the burned ground back to the gate.'
    else if (e.origin === 2) lesson = 'Your own fire caught you: it only spreads downwind, so wait upwind of it until it has burned out, then step onto the ash.'
    else lesson = 'The front reached you on grass. Be standing on the ash your fire left before the front arrives, and stay on it until it has passed.'
  }
  return { title: `Burned on turn ${e.turn + 1}, meadow ${s.meadow + 1}`, cause, lesson, facts, short: 'fire-' + e.how }
}
