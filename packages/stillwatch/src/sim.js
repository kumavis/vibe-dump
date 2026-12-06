// Stillwatch: every rule of the game. Pure and deterministic: no DOM, no Math.random, no Date.
// State is plain data; step(state, action) returns a new state and never mutates its input.
// A room object is built once per (seed, floor) and shared by reference between states.

export const W = 10, H = 10, N = W * H
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export const KIND_NAMES = { D: 'Drifter', M: 'Moth' }
export const FLOORS = 5

// Every tuning number lives here.
export const PARAMS = {
  startOil: 40, // oil at the start of the run; it carries from room to room
  burn: 1, // oil an open lantern burns each turn
  flaskOil: 10, // oil in one flask
  kindleCost: 3, // oil spent to kindle a brazier (on top of the turn's burn)
  coneHalf: 45, // half-angle of the lantern cone, degrees (90 degree cone)
  coneRange: 5.5, // lantern reach in tiles (centre to centre)
  brazierRadius: 2, // a lit brazier lights every tile within this many steps (square), walls block it
  minStartDist: 5, // no Still starts within this many steps of the player
  minOffRoute: 1.0, // a Still counts as on a side of the route when this far off the straight line
  checkOil: 14, // oil the winnability search assumes you arrive with
  solveBeam: 24, // winnability search: states kept per turn
  solveDepth: 48, // winnability search: turns it may take
  maxTries: 80, // generator attempts per room before it drops a Still and starts again
  // floors after the first: how many of each thing. One dominant Still type per floor.
  floors: [
    null, // floor 1 is the hand-made lesson room
    { D: 3, M: 0, braziers: 2, flasks: 1, rubble: 2, theme: 'Drifters' },
    { D: 1, M: 2, braziers: 2, flasks: 1, rubble: 2, theme: 'Moths' },
    { D: 4, M: 0, braziers: 2, flasks: 2, rubble: 3, theme: 'Drifters' },
    { D: 2, M: 3, braziers: 2, flasks: 2, rubble: 3, theme: 'Moths' },
  ],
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
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1))

// ---------- helpers ----------
export const idx = (x, y) => y * W + x
export const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
export const xOf = i => i % W
export const yOf = i => (i / W) | 0
// the 8-way direction closest to the vector (dx, dy); -1 for the zero vector
export function dirToward(dx, dy) {
  if (!dx && !dy) return -1
  const a = Math.atan2(dx, -dy) // 0 = north, clockwise
  return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8
}

// ---------- rooms ----------
// '#' wall, '.' floor. Start goes on column 0 and the stair on column 9 before the
// room is mirrored and rotated, so every template must keep those columns open.
const TEMPLATES = [
  ['..........', '..........', '..#....#..', '..........', '....##....', '....##....', '..........', '..#....#..', '..........', '..........'],
  ['..........', '....#.....', '....#.....', '....#.....', '..........', '..........', '.....#....', '.....#....', '.....#....', '..........'],
  ['..........', '..........', '..####....', '.....#....', '.....#....', '..........', '..........', '...#......', '...####...', '..........'],
  ['..........', '.##....##.', '..........', '...#..#...', '...#..#...', '...#..#...', '...#..#...', '..........', '.##....##.', '..........'],
  ['..........', '..........', '..##..##..', '..#....#..', '..........', '..........', '..#....#..', '..##..##..', '..........', '..........'],
  ['..........', '.###..###.', '..........', '..........', '..........', '..........', '..........', '..........', '.###..###.', '..........'],
  ['..........', '.......#..', '......#...', '..........', '....#.....', '.....#....', '..........', '...#......', '..#.......', '..........'],
  ['..........', '..........', '...####...', '...#..#...', '..........', '..........', '...#..#...', '...####...', '..........', '..........'],
  ['..........', '..#.......', '..#...#...', '..#...#...', '......#...', '...#......', '...#...#..', '...#...#..', '.......#..', '..........'],
]
// Floor 1: one Drifter, one brazier. Walk straight to the stair facing forward and the
// Drifter comes out of its alcove beside you, falls in at your shoulder and catches you
// from behind. Look at it and it stops. (Checked by tools/playtest.mjs --only lesson.)
// S start (facing east), > stair, D Drifter, B brazier.
const LESSON = [
  '#####D####',
  '#####.####',
  '#####.#B##',
  '..........',
  '..........',
  'S........>',
  '##########',
  '##########',
  '##########',
  '##########',
]

const cross = (ax, ay, bx, by, px, py) => (bx - ax) * (py - ay) - (by - ay) * (px - ax)

function los(walls, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay
  const n = Math.max(Math.abs(dx), Math.abs(dy)) * 4
  for (let k = 1; k < n; k++) {
    const t = k / n
    const x = Math.round(ax + dx * t + 1e-4), y = Math.round(ay + dy * t + 2e-4)
    if ((x === ax && y === ay) || (x === bx && y === by)) continue
    if (walls[idx(x, y)]) return false
  }
  return true
}

// derived lookups (cones, brazier light) are cached per room object
const derived = new WeakMap()
function derive(room) {
  let d = derived.get(room)
  if (d) return d
  const cone = new Array(N * 8)
  const cosHalf = Math.cos((PARAMS.coneHalf * Math.PI) / 180) - 1e-9
  const R2 = PARAMS.coneRange * PARAMS.coneRange
  for (let i = 0; i < N; i++) {
    const px = xOf(i), py = yOf(i)
    for (let f = 0; f < 8; f++) {
      const list = []
      if (!room.walls[i]) {
        const [fx, fy] = DIRS[f], fl = Math.hypot(fx, fy)
        for (let j = 0; j < N; j++) {
          if (room.walls[j]) continue
          const dx = xOf(j) - px, dy = yOf(j) - py
          if (!dx && !dy) { list.push(j); continue }
          const d2 = dx * dx + dy * dy
          if (d2 > R2) continue
          if ((dx * fx + dy * fy) / (Math.sqrt(d2) * fl) < cosHalf) continue
          if (los(room.walls, px, py, xOf(j), yOf(j))) list.push(j)
        }
      }
      cone[i * 8 + f] = Int16Array.from(list)
    }
  }
  const brazLight = room.braziers.map(b => {
    const list = [], bx = xOf(b), by = yOf(b), r = PARAMS.brazierRadius
    for (let y = by - r; y <= by + r; y++) for (let x = bx - r; x <= bx + r; x++) {
      if (!inB(x, y) || room.walls[idx(x, y)]) continue
      if (los(room.walls, bx, by, x, y)) list.push(idx(x, y))
    }
    return Int16Array.from(list)
  })
  const solid = new Uint8Array(N)
  for (let i = 0; i < N; i++) solid[i] = room.walls[i]
  for (const b of room.braziers) solid[b] = 1
  d = { cone, brazLight, solid }
  derived.set(room, d)
  return d
}
export const coneTiles = (room, i, f) => derive(room).cone[i * 8 + f]
export const brazierTiles = (room, b) => derive(room).brazLight[b]

// solid tiles for movement: walls, braziers, statues
export function solidOf(s) {
  const sol = derive(s.room).solid.slice()
  for (const t of s.still) if (t.stone) sol[idx(t.x, t.y)] = 1
  return sol
}
// can something step from (x, y) by direction d? no cutting a solid corner
export function canMove(sol, x, y, d) {
  const [dx, dy] = DIRS[d], nx = x + dx, ny = y + dy
  if (!inB(nx, ny) || sol[idx(nx, ny)]) return false
  if (dx && dy && (sol[idx(x + dx, y)] || sol[idx(x, y + dy)])) return false
  return true
}
// neighbour table: for tile i and direction d, the target tile and the two orthogonal tiles a
// diagonal move must not cut (-1 off the board)
const NB = new Int16Array(N * 8 * 3).fill(-1)
for (let i = 0; i < N; i++) for (let d = 0; d < 8; d++) {
  const x = i % W, y = (i / W) | 0, [dx, dy] = DIRS[d], nx = x + dx, ny = y + dy
  if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
  const k = (i * 8 + d) * 3
  NB[k] = ny * W + nx
  if (dx && dy) { NB[k + 1] = y * W + nx; NB[k + 2] = ny * W + x }
}
// steps from the source tiles to every tile (Infinity where unreachable)
export function distField(sol, sources) {
  const dist = new Float64Array(N).fill(Infinity)
  const q = new Int16Array(N); let h = 0, t = 0
  for (const s of sources) { if (dist[s] !== 0) { dist[s] = 0; q[t++] = s } }
  while (h < t) {
    const i = q[h++], nd = dist[i] + 1
    for (let k = i * 24, e = k + 24; k < e; k += 3) {
      const j = NB[k]
      if (j < 0 || sol[j] || dist[j] !== Infinity) continue
      const c = NB[k + 1]
      if (c >= 0 && (sol[c] || sol[NB[k + 2]])) continue
      dist[j] = nd; q[t++] = j
    }
  }
  return dist
}
// distance to a brazier: from the walkable tiles around it
function brazierField(sol, room, b) {
  const src = []
  const bx = xOf(b), by = yOf(b)
  for (let d = 0; d < 8; d++) {
    const x = bx + DIRS[d][0], y = by + DIRS[d][1]
    if (inB(x, y) && !sol[idx(x, y)]) src.push(idx(x, y))
  }
  return distField(sol, src)
}

function parseMap(rows) {
  const walls = new Uint8Array(N), marks = {}
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = rows[y][x]
    if (c === '#') walls[idx(x, y)] = 1
    else if (c !== '.') (marks[c] = marks[c] || []).push(idx(x, y))
  }
  return { walls, marks }
}

export function lessonRoom(map = LESSON) {
  const { walls, marks } = parseMap(map)
  return {
    floor: 0, theme: 'Lesson', walls,
    start: marks.S[0], startF: 2, stair: marks['>'][0],
    braziers: (marks.B || []).slice(), flasks: (marks.F || []).slice(),
    still: marks.D.map((i, k) => ({ id: k, k: 'D', x: xOf(i), y: yOf(i) })),
    tries: 0, solveLen: 0,
  }
}

function transform(i, rot, mir) {
  let x = xOf(i), y = yOf(i)
  if (mir) y = H - 1 - y
  for (let k = 0; k < rot; k++) { const nx = W - 1 - y; y = x; x = nx }
  return idx(x, y)
}

// the cheap shipped checks; returns '' when the room passes, else the reason it failed
export function roomProblem(room) {
  const sol = derive(room).solid
  const dS = distField(sol, [room.start])
  if (dS[room.stair] === Infinity) return 'stair unreachable'
  const sx = xOf(room.start), sy = yOf(room.start), tx = xOf(room.stair), ty = yOf(room.stair)
  const len = Math.hypot(tx - sx, ty - sy)
  let pos = 0, neg = 0
  for (const t of room.still) {
    const i = idx(t.x, t.y)
    if (dS[i] < PARAMS.minStartDist) return 'still too close'
    const c = cross(sx, sy, tx, ty, t.x, t.y) / len
    if (c >= PARAMS.minOffRoute) pos++
    else if (c <= -PARAMS.minOffRoute) neg++
  }
  if (room.still.length >= 2 && (!pos || !neg)) return 'still on one side'
  if (room.still.length >= 2) for (let f = 0; f < 8; f++) {
    const cone = new Set(coneTiles(room, room.start, f))
    if (room.still.every(t => cone.has(idx(t.x, t.y)))) return 'one facing covers all'
  }
  // a brazier or flask the player reaches before any Still can
  const targets = room.flasks.slice()
  for (const b of room.braziers) for (let d = 0; d < 8; d++) {
    const x = xOf(b) + DIRS[d][0], y = yOf(b) + DIRS[d][1]
    if (inB(x, y) && !sol[idx(x, y)]) targets.push(idx(x, y))
  }
  const fields = room.still.map(t => distField(sol, [idx(t.x, t.y)]))
  const ok = targets.some(j => dS[j] < Infinity && fields.every(f => dS[j] < f[j]))
  if (!ok) return 'no safe first target'
  return ''
}

function tryRoom(r, plan, floor) {
  const tpl = TEMPLATES[ri(r, 0, TEMPLATES.length - 1)]
  const rot = ri(r, 0, 3), mir = ri(r, 0, 1)
  const base = parseMap(tpl).walls
  const ys = ri(r, 2, 7), yt = ri(r, 2, 7)
  // rubble, kept off the start and stair columns
  for (let k = 0; k < plan.rubble; k++) {
    const x = ri(r, 2, 7), y = ri(r, 0, 9)
    base[idx(x, y)] = 1
  }
  const walls = new Uint8Array(N)
  for (let i = 0; i < N; i++) if (base[i]) walls[transform(i, rot, mir)] = 1
  const start = transform(idx(0, ys), rot, mir), stair = transform(idx(9, yt), rot, mir)
  walls[start] = 0; walls[stair] = 0
  const sx = xOf(start), sy = yOf(start), tx = xOf(stair), ty = yOf(stair)
  const room = {
    floor, theme: plan.theme, walls, start, stair,
    startF: dirToward(tx - sx, ty - sy), braziers: [], flasks: [], still: [], tries: 0, solveLen: 0,
  }
  const sol0 = new Uint8Array(walls)
  const dS = distField(sol0, [start])
  if (dS[stair] === Infinity) return null
  const len = Math.hypot(tx - sx, ty - sy)
  const offLine = i => Math.abs(cross(sx, sy, tx, ty, xOf(i), yOf(i))) / len
  const used = new Set([start, stair])
  const free = []
  for (let i = 0; i < N; i++) if (!walls[i] && dS[i] < Infinity) free.push(i)
  const pick = (list) => {
    if (!list.length) return -1
    const i = list[ri(r, 0, list.length - 1)]
    used.add(i)
    return i
  }
  for (let k = 0; k < plan.braziers; k++) {
    const c = free.filter(i => !used.has(i) && cheb(xOf(i), yOf(i), sx, sy) >= 2 && cheb(xOf(i), yOf(i), tx, ty) >= 2 && offLine(i) <= 3.2)
    const b = pick(c)
    if (b < 0) return null
    room.braziers.push(b)
  }
  const sol1 = new Uint8Array(walls); for (const b of room.braziers) sol1[b] = 1
  const d1 = distField(sol1, [start])
  if (d1[stair] === Infinity) return null
  for (let i = 0; i < N; i++) if (!walls[i] && !sol1[i] && d1[i] === Infinity && dS[i] < Infinity) return null // a brazier sealed a pocket
  for (let k = 0; k < plan.flasks; k++) {
    const f = pick(free.filter(i => !used.has(i) && d1[i] >= 3 && d1[i] <= 10))
    if (f < 0) return null
    room.flasks.push(f)
  }
  const kinds = []
  for (let k = 0; k < plan.M; k++) kinds.push('M')
  for (let k = 0; k < plan.D; k++) kinds.push('D')
  // the first two go on opposite sides of the straight route; the rest anywhere off it
  const side = i => Math.sign(cross(sx, sy, tx, ty, xOf(i), yOf(i)))
  const firstSide = r() < 0.5 ? 1 : -1
  kinds.forEach((kind, n) => {
    let c = free.filter(i => !used.has(i) && d1[i] >= PARAMS.minStartDist && offLine(i) >= PARAMS.minOffRoute && cheb(xOf(i), yOf(i), tx, ty) >= 2)
    if (n === 0) c = c.filter(i => side(i) === firstSide)
    else if (n === 1) c = c.filter(i => side(i) === -firstSide)
    const i = pick(c)
    if (i >= 0) room.still.push({ id: n, k: kind, x: xOf(i), y: yOf(i) })
  })
  if (room.still.length !== kinds.length) return null
  return room
}

// a fresh one-room state for the winnability search
function soloState(room, oil) {
  return enterRoom({ seed: '', floor: room.floor, room: null, oil, turn: 0, cleared: 0, status: 'play', solo: true, death: null, moves: [], events: [], oilOutTurn: -1 }, room)
}

const roomCache = new Map()
export const clearRoomCache = () => roomCache.clear()
export function getRoom(seed, floor) {
  const key = seed + '|' + floor
  let room = roomCache.get(key)
  if (room) return room
  room = genRoom(seed, floor)
  if (roomCache.size > 4000) roomCache.clear()
  roomCache.set(key, room)
  return room
}
export function genRoom(seed, floor) {
  if (floor === 0) return lessonRoom()
  const r = makeRng(hashSeed(seed + ':' + floor))
  const plan = { ...PARAMS.floors[floor] }
  let tries = 0
  for (;;) {
    for (let a = 0; a < PARAMS.maxTries; a++) {
      tries++
      const room = tryRoom(r, plan, floor)
      if (!room || roomProblem(room)) continue
      const sol = solveRoom(room, PARAMS.checkOil)
      if (!sol) continue
      room.tries = tries
      room.solveLen = sol.length
      return room
    }
    // could not satisfy the checks: drop one Still of the less common kind and try again
    if (plan.D + plan.M <= 2) { plan.rubble = 0; if (plan.braziers < 3) plan.braziers++; continue }
    if (plan.D >= plan.M) plan.D--; else plan.M--
  }
}

// ---------- state ----------
function enterRoom(s, room) {
  s.room = room
  s.floor = room.floor
  s.px = xOf(room.start); s.py = yOf(room.start); s.f = room.startF
  s.still = room.still.map(t => ({ id: t.id, k: t.k, x: t.x, y: t.y, stone: false, streak: 0 }))
  s.lit = room.braziers.map(() => false)
  s.taken = room.flasks.map(() => false)
  s.roomTurn = 0
  s.moves = []
  return s
}
export function newRun(seed, opts = {}) {
  const s = { seed: String(seed), floor: 0, room: null, oil: PARAMS.startOil, turn: 0, cleared: 0, status: 'play', solo: false, death: null, moves: [], events: [], oilOutTurn: -1 }
  return enterRoom(s, getRoom(s.seed, opts.startFloor || 0))
}
export function cloneState(s) {
  return {
    ...s,
    still: s.still.map(t => ({ ...t })),
    lit: s.lit.slice(), taken: s.taken.slice(),
    moves: s.moves, events: s.events, death: s.death,
  }
}
// plain-data snapshot without the shared room object (for tests and replays)
export function snapshot(s) {
  const { room, ...rest } = s
  return JSON.stringify({ ...rest, roomKey: room.floor + ':' + room.start + ':' + room.stair })
}

// ---------- light ----------
// bit 1 = lantern, bit 2 = brazier
export function lightOf(s, lantern = s.oil > 0) {
  const L = new Uint8Array(N)
  if (lantern) for (const j of coneTiles(s.room, idx(s.px, s.py), s.f)) L[j] |= 1
  s.lit.forEach((on, b) => { if (on) for (const j of brazierTiles(s.room, b)) L[j] |= 2 })
  return L
}

// ---------- actions ----------
export function adjacentBraziers(s) {
  const out = []
  s.room.braziers.forEach((b, k) => { if (!s.lit[k] && cheb(xOf(b), yOf(b), s.px, s.py) === 1) out.push(k) })
  return out
}
export function legalActions(s) {
  if (s.status !== 'play') return []
  const out = []
  const sol = solidOf(s)
  const occ = new Set(s.still.filter(t => !t.stone).map(t => idx(t.x, t.y)))
  for (let d = 0; d < 8; d++) {
    if (!canMove(sol, s.px, s.py, d)) continue
    if (occ.has(idx(s.px + DIRS[d][0], s.py + DIRS[d][1]))) continue
    out.push({ type: 'step', d })
  }
  for (let d = 0; d < 8; d++) if (d !== s.f) out.push({ type: 'turn', d })
  out.push({ type: 'wait' })
  if (s.oil >= PARAMS.kindleCost) for (const b of adjacentBraziers(s)) out.push({ type: 'kindle', b })
  return out
}
export const sameAction = (a, b) => a.type === b.type && a.d === b.d && a.b === b.b
export const isLegal = (s, a) => legalActions(s).some(b => sameAction(a, b))

// Which Still move at the end of a turn, and where to. L is the light after the player acted.
export function planMoves(s, L) {
  const sol = solidOf(s)
  const pI = idx(s.px, s.py)
  const toPlayer = distField(sol, [pI])
  const bFields = []
  const movers = []
  for (const t of s.still) {
    if (t.stone) continue
    const i = idx(t.x, t.y)
    let field = null, tx = s.px, ty = s.py
    if (t.k === 'D') { if (!L[i]) field = toPlayer }
    else if (t.k === 'M') {
      if (L[i] & 1) field = toPlayer
      else if (L[i] & 2) {
        // drawn to the nearest lit brazier whose light it stands in
        let best = -1
        s.lit.forEach((on, b) => {
          if (!on || !brazierTiles(s.room, b).includes(i)) return
          if (best < 0 || cheb(t.x, t.y, xOf(s.room.braziers[b]), yOf(s.room.braziers[b])) < cheb(t.x, t.y, xOf(s.room.braziers[best]), yOf(s.room.braziers[best]))) best = b
        })
        if (best >= 0) {
          bFields[best] = bFields[best] || brazierField(sol, s.room, s.room.braziers[best])
          field = bFields[best]; tx = xOf(s.room.braziers[best]); ty = yOf(s.room.braziers[best])
        }
      }
    }
    if (field && field[i] < Infinity && field[i] > 0) movers.push({ t, field, tx, ty, d: field[i] })
  }
  movers.sort((a, b) => a.d - b.d || a.t.id - b.t.id)
  const occ = new Set(s.still.filter(t => !t.stone).map(t => idx(t.x, t.y)))
  const moves = []
  for (const m of movers) {
    const { t, field, tx, ty } = m
    const i = idx(t.x, t.y)
    let best = -1, bestE = Infinity
    for (let d = 0; d < 8; d++) {
      if (!canMove(sol, t.x, t.y, d)) continue
      const nx = t.x + DIRS[d][0], ny = t.y + DIRS[d][1], j = idx(nx, ny)
      if (field[j] >= field[i] || occ.has(j)) continue
      const e = (nx - tx) ** 2 + (ny - ty) ** 2
      if (e < bestE) { bestE = e; best = j }
    }
    if (best < 0) continue
    occ.delete(i); occ.add(best)
    moves.push({ id: t.id, from: i, to: best })
  }
  return moves
}

// what happens if you take action a: the light, the moves, and whether you are touched
export function preview(s, a = { type: 'wait' }) {
  if (!isLegal(s, a)) a = { type: 'wait' }
  const s2 = step(s, a)
  if (s2.floor !== s.floor || s2.status === 'won') return { exit: true, moves: [], dead: false, state: s2 }
  return { exit: false, moves: s2.moves, dead: s2.status === 'dead', state: s2, light: lightOf(s2, s2.oilAtLight > 0) }
}

export function step(s0, a) {
  if (s0.status !== 'play') return s0
  const s = cloneState(s0)
  s.events = []
  s.moves = []
  const room = s.room
  if (a.type === 'step') {
    const [dx, dy] = DIRS[a.d]
    if (!isLegal(s0, a)) throw new Error('illegal step ' + JSON.stringify(a))
    s.px += dx; s.py += dy
    const i = idx(s.px, s.py)
    const fk = room.flasks.indexOf(i)
    if (fk >= 0 && !s.taken[fk]) { s.taken[fk] = true; s.oil += PARAMS.flaskOil; s.events.push({ type: 'flask', oil: PARAMS.flaskOil }) }
    if (i === room.stair) {
      s.turn++
      s.cleared++
      if (s.solo || s.floor === FLOORS - 1) { s.status = 'won'; s.events.push({ type: 'won' }); return s }
      s.events.push({ type: 'floor', floor: s.floor + 1 })
      return enterRoom(s, getRoom(s.seed, s.floor + 1))
    }
  } else if (a.type === 'turn') {
    if (a.d === s.f || a.d < 0 || a.d > 7) throw new Error('illegal turn ' + JSON.stringify(a))
    s.f = a.d
  } else if (a.type === 'kindle') {
    if (!isLegal(s0, a)) throw new Error('illegal kindle ' + JSON.stringify(a))
    s.lit[a.b] = true
    s.oil -= PARAMS.kindleCost
    const tiles = new Set(brazierTiles(room, a.b))
    const stoned = []
    for (const t of s.still) if (!t.stone && tiles.has(idx(t.x, t.y))) { t.stone = true; stoned.push(t.id) }
    s.events.push({ type: 'kindle', b: a.b, stoned })
  } else if (a.type !== 'wait') throw new Error('unknown action ' + JSON.stringify(a))
  // light, then every Still that may move takes one step
  const lantern = s.oil > 0
  s.oilAtLight = s.oil
  const L = lightOf(s, lantern)
  const moves = planMoves(s, L)
  const byId = new Map(s.still.map(t => [t.id, t]))
  const pI = idx(s.px, s.py)
  const moved = new Set()
  for (const m of moves) {
    const t = byId.get(m.id)
    t.x = xOf(m.to); t.y = yOf(m.to)
    moved.add(t.id)
    if (m.to === pI && s.status === 'play') {
      s.status = 'dead'
      const fx = xOf(m.from) - s.px, fy = yOf(m.from) - s.py
      s.death = { kind: t.k, id: t.id, from: dirToward(fx, fy), streak: t.streak + 1, facing: s.f, turn: s.turn, floor: s.floor, lantern, oilOutTurn: s.oilOutTurn }
    }
  }
  for (const t of s.still) t.streak = moved.has(t.id) ? t.streak + 1 : 0
  s.moves = moves
  if (lantern) {
    s.oil = Math.max(0, s.oil - PARAMS.burn)
    if (s.oil === 0 && s.oilOutTurn < 0) { s.oilOutTurn = s.turn; s.events.push({ type: 'oilout' }) }
  }
  s.turn++
  s.roomTurn++
  return s
}

// ---------- reading the board ----------
// steps each live Still needs to reach you, and whether it would move if you waited
export function threats(s) {
  const sol = solidOf(s)
  const dP = distField(sol, [idx(s.px, s.py)])
  const L = lightOf(s)
  return s.still.filter(t => !t.stone).map(t => {
    const i = idx(t.x, t.y)
    const mobile = t.k === 'D' ? !L[i] : !!(L[i] & 1)
    return { id: t.id, k: t.k, x: t.x, y: t.y, d: dP[i], lit: L[i], mobile }
  })
}

// ---------- position score (the winnability search and the bots use it) ----------
// Lower is better. Three parts:
//  * progress: steps to the goal along a path that pays extra for passing next to a live Still;
//  * danger: for the best single facing you could take next turn, how close the Still that
//    would still move are (a turn changes the light before anything moves, so one look is free
//    in this estimate, at a small charge);
//  * oil left.
const PEN_MOBILE = [400, 400, 60, 15, 4], PEN_HELD = [25, 25, 6, 1, 0]
export function weightedDist(sol, goal, live) {
  const near = new Uint8Array(N)
  for (const t of live) for (let y = t.y - 1; y <= t.y + 1; y++) for (let x = t.x - 1; x <= t.x + 1; x++) if (inB(x, y)) near[idx(x, y)] = 1
  const dist = new Float64Array(N).fill(Infinity)
  const buckets = [[goal]]; dist[goal] = 0
  for (let c = 0; c < buckets.length; c++) {
    const bk = buckets[c]; if (!bk) continue
    for (const i of bk) {
      if (dist[i] !== c) continue
      for (let k = i * 24, e = k + 24; k < e; k += 3) {
        const j = NB[k]
        if (j < 0 || sol[j]) continue
        const cc = NB[k + 1]
        if (cc >= 0 && (sol[cc] || sol[NB[k + 2]])) continue
        const nc = c + 1 + (near[j] ? 3 : 0)
        if (nc < dist[j]) { dist[j] = nc; (buckets[nc] = buckets[nc] || []).push(j) }
      }
    }
  }
  return dist
}
export function dangerOf(s, dP) {
  const live = []
  for (const t of s.still) if (!t.stone && dP[idx(t.x, t.y)] <= 4) live.push(t)
  if (!live.length) return 0
  const braz = new Uint8Array(N)
  s.lit.forEach((on, b) => { if (on) for (const j of brazierTiles(s.room, b)) braz[j] = 1 })
  const pi = idx(s.px, s.py)
  const mark = new Uint8Array(N)
  let best = Infinity
  const fs = s.oil > 0 ? [0, 1, 2, 3, 4, 5, 6, 7] : [s.f]
  for (const f of fs) {
    mark.fill(0)
    if (s.oil > 0) for (const j of coneTiles(s.room, pi, f)) mark[j] = 1
    let sum = f === s.f ? 0 : 3
    for (const t of live) {
      const i = idx(t.x, t.y), d = dP[i]
      const mobile = t.k === 'D' ? !(mark[i] || braz[i]) : !!mark[i]
      sum += mobile ? PEN_MOBILE[d] : PEN_HELD[d]
    }
    if (sum < best) best = sum
  }
  return best
}
export function evalState(s, goal) {
  if (s.status === 'dead') return 1e9
  if (s.status === 'won') return -1e9
  const sol = solidOf(s)
  const pi = idx(s.px, s.py)
  const dP = distField(sol, [pi])
  const g = goal == null ? s.room.stair : goal
  const live = s.still.filter(t => !t.stone)
  const dG = weightedDist(sol, g, live)
  let h = 8 * (dG[pi] === Infinity ? 80 : dG[pi])
  h += dangerOf(s, dP)
  h -= 0.8 * Math.min(s.oil, 30)
  return h
}
export const stateKey = s => s.px + ',' + s.py + ',' + s.f + ',' + s.oil + ',' + s.lit.join('') + s.taken.join('') + ',' + s.still.map(t => t.x + '.' + t.y + (t.stone ? 's' : '')).join(';')

// Beam search over whole turns from state s0. Returns { path, done }: done when the path leaves
// the room by the stair; otherwise the best-scoring path found within depth turns.
export function beamSearch(s0, opts = {}) {
  const beam = opts.beam || PARAMS.solveBeam, depth = opts.depth || PARAMS.solveDepth
  const goal = opts.goal
  let layer = [{ s: s0, path: [], h: evalState(s0, goal) }]
  let bestNode = null
  const seen = new Set([stateKey(s0)])
  for (let t = 0; t < depth; t++) {
    const next = []
    for (const node of layer) {
      for (const a of legalActions(node.s)) {
        const s2 = step(node.s, a)
        if (s2.status === 'won' || s2.floor !== s0.floor) return { path: node.path.concat([a]), done: true }
        if (s2.status === 'dead') continue
        const k = stateKey(s2)
        if (seen.has(k)) continue
        seen.add(k)
        next.push({ s: s2, path: node.path.concat([a]), h: evalState(s2, goal) })
      }
    }
    if (!next.length) break
    next.sort((a, b) => a.h - b.h)
    layer = next.slice(0, beam)
    bestNode = layer[0]
  }
  return { path: bestNode ? bestNode.path : [], done: false }
}
// The winnability check: a full-depth beam search from the room's start.
export function solveRoom(room, oil, opts = {}) {
  const r = beamSearch(soloState(room, oil), opts)
  return r.done ? r.path : null
}

// ---------- the guided first room ----------
export function lessonHint(s) {
  if (s.floor !== 0 || s.status !== 'play') return ''
  const d = s.still[0]
  if (d.stone) return 'stone'
  const th = threats(s)[0]
  if (!th) return 'go'
  if (th.mobile && th.d <= 3) return 'look'
  if (!th.mobile) {
    // near the brazier with the Drifter in its light?
    const k = adjacentBraziers(s)
    if (k.length && brazierTiles(s.room, k[0]).includes(idx(d.x, d.y))) return 'kindle'
    return 'held'
  }
  return s.roomTurn === 0 ? 'start' : 'watch'
}

// ---------- the death card ----------
export function describeDeath(s) {
  const d = s.death
  if (!d) return ''
  const who = KIND_NAMES[d.kind]
  const turns = d.streak === 1 ? '1 turn' : d.streak + ' turns'
  let why
  if (!d.lantern) why = `${who}, from the ${DIR_NAMES[d.from]}. Your lantern had no oil left, so nothing held it.`
  else if (d.kind === 'M') why = `${who}, from the ${DIR_NAMES[d.from]}, drawn along your light for ${turns} while you faced ${DIR_NAMES[d.facing]}.`
  else why = `${who}, from the ${DIR_NAMES[d.from]}, unlit for ${turns} while you faced ${DIR_NAMES[d.facing]}.`
  return why
}
export function describeAction(a) {
  if (a.type === 'step') return 'stepping ' + DIR_NAMES[a.d]
  if (a.type === 'turn') return 'looking ' + DIR_NAMES[a.d]
  if (a.type === 'kindle') return 'kindling the brazier'
  return 'waiting'
}
// From the states before a death (oldest first) and the actions taken from them, find the
// latest turn where one different action would have kept you alive as long again.
export function findRescue(states, actions) {
  const n = states.length
  const survives = (s, k) => {
    if (s.status === 'dead') return false
    if (k === 0 || s.status === 'won' || s.floor !== states[n - 1].floor) return true
    for (const a of legalActions(s)) if (survives(step(s, a), k - 1)) return true
    return false
  }
  for (let back = 1; back <= Math.min(3, n); back++) {
    const s = states[n - back], taken = actions[n - back]
    if (s.floor !== states[n - 1].floor) break
    const alts = legalActions(s).filter(a => !sameAction(a, taken))
    alts.sort((a, b) => (a.type === 'turn' ? 0 : a.type === 'kindle' ? 1 : 2) - (b.type === 'turn' ? 0 : b.type === 'kindle' ? 1 : 2))
    for (const a of alts) if (survives(step(s, a), back - 1)) return { back, action: a, text: describeAction(a) }
  }
  return null
}
