// Procession: the whole game as a pure, deterministic, DOM-free module.
// A hall is fixed by its seed. A run is recorded as a string of commands. A later run
// can invite earlier runs back as echoes, which replay those commands beside you.
// Same hall + same invited runs + same actions = same run. No Math.random, no clock, no DOM.
// The rules this file implements are written out in ../RULES.md.

export const W = 13, H = 19, N = W * H
export const WALL = 0, FLOOR = 1, ENTRY = 2, PLATE = 3, PORT = 4, GATE = 5, BELL = 6
export const TILE_NAMES = ['wall', 'floor', 'stairs', 'plate', 'portcullis', 'gate', 'bell']
// Direction indices 0..7, clockwise from north.
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']

// Every tuning number. tools/playtest.mjs overrides these in place (--set key=JSON).
export const PARAMS = {
  lamp: 70,          // turns of lamp per run; the run ends when it is used up
  runs: 6,           // runs in a cycle; the hall is lost if the bell is not rung by then
  maxEchoes: 3,      // past runs you can invite into one run
  hp: 3,             // your HP, and every echo's
  houndHp: 3,        // a hound's HP
  bite: 1,           // damage of a hound bite
  hit: 1,            // damage of a bump attack (you or an echo)
  sense: 5,          // a hound notices movers this many steps away (walking distance)
  houndSteps: 2,     // a hound runs this many steps a turn toward what it chases
  roomW: [7, 11],    // room widths
  pillars: [1, 3],   // wall blocks placed in the kennel (room 2)
  plateFromPort: 3,  // walking distance plate -> portcullis, at least
  keyFromPort: 4,    // walking distance portcullis -> key, at least
  houndNearKey: 2,   // the kennel hound starts this close (Chebyshev) to the key
  houndFromPort: 3,  // ...and at least this far (walking) from the portcullis
  bellFromGate: 5,   // walking distance gate -> bell, at least
  houndsTop: 1,      // hounds in the bell room
  genTries: 120,     // layouts tried per seed before the hand-made fallback
  validate: true,    // check each layout is clearable (see soloAfterPlate)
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
const pick = (r, arr) => arr[Math.floor(r() * arr.length)]

// ---------- small helpers ----------
export const idx = (x, y) => y * W + x
export const xy = i => [i % W, (i / W) | 0]
export const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
const chebI = (i, j) => cheb(i % W, (i / W) | 0, j % W, (j / W) | 0)

// Command encoding: one character per turn.
// move d = 'a'..'h', attack d = 'A'..'H', open gate d = '0'..'7', wait = '.'
export const encodeCmd = a => a.type === 'move' ? 'abcdefgh'[a.d] : a.type === 'attack' ? 'ABCDEFGH'[a.d]
  : a.type === 'open' ? '01234567'[a.d] : '.'
export function decodeCmd(c) {
  if (c >= 'a' && c <= 'h') return { type: 'move', d: c.charCodeAt(0) - 97 }
  if (c >= 'A' && c <= 'H') return { type: 'attack', d: c.charCodeAt(0) - 65 }
  if (c >= '0' && c <= '7') return { type: 'open', d: c.charCodeAt(0) - 48 }
  return { type: 'wait' }
}

// ---------- the hall ----------
// Static walking distances over the plan, used by the generator and the bots.
// passable(tile) decides what counts; bodies are ignored.
export function bfs(tiles, from, passable) {
  const d = new Int16Array(N).fill(-1)
  const q = [from]; d[from] = 0
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % W, y = (i / W) | 0
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy
      if (!inB(nx, ny)) continue
      const j = idx(nx, ny)
      if (d[j] >= 0 || !passable(tiles[j], j)) continue
      d[j] = d[i] + 1; q.push(j)
    }
  }
  return d
}
const openPlan = t => t !== WALL && t !== BELL // everything walkable once the gates are up

function genHall(r, seed, attempt) {
  const P = PARAMS
  const t = new Array(N).fill(WALL)
  const room = (y0, y1) => {
    const w = ri(r, P.roomW[0], P.roomW[1]), x0 = ri(r, 1, W - 1 - w), x1 = x0 + w - 1
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t[idx(x, y)] = FLOOR
    return { x0, x1, y0, y1 }
  }
  const A = room(13, 17), B = room(6, 11), C = room(1, 4)
  const door = (lo, hi, y, kind) => {
    const a = Math.max(lo.x0, hi.x0), b = Math.min(lo.x1, hi.x1)
    if (b < a) return -1
    const i = idx(ri(r, a, b), y); t[i] = kind; return i
  }
  const port = door(A, B, 12, PORT), gate = door(B, C, 5, GATE)
  if (port < 0 || gate < 0) return null
  const entry = idx(ri(r, A.x0, A.x1), 17); t[entry] = ENTRY
  const tilesIn = R => { const a = []; for (let y = R.y0; y <= R.y1; y++) for (let x = R.x0; x <= R.x1; x++) if (t[idx(x, y)] === FLOOR) a.push(idx(x, y)); return a }

  // plate: in room 1, never within one step of the portcullis (so you cannot hold it alone)
  const dPort = bfs(t, port, openPlan)
  const dEntry = bfs(t, entry, openPlan)
  const plates = tilesIn(A).filter(i => chebI(i, port) >= 2 && dPort[i] >= P.plateFromPort && dEntry[i] >= 2)
  if (!plates.length) return null
  const plate = pick(r, plates); t[plate] = PLATE

  // kennel pillars, kept away from both doors, never cutting the room in two
  const np = ri(r, P.pillars[0], P.pillars[1])
  for (let k = 0; k < np; k++) {
    const x = ri(r, B.x0 + 1, B.x1 - 1), y = ri(r, B.y0 + 1, B.y1 - 1), i = idx(x, y)
    const cells = [i]
    if (r() < 0.5) cells.push(r() < 0.5 ? idx(x + 1, y) : idx(x, y + 1))
    if (cells.some(c => t[c] !== FLOOR || chebI(c, port) < 2 || chebI(c, gate) < 2)) continue
    for (const c of cells) t[c] = WALL
    const d = bfs(t, port, openPlan)
    if (tilesIn(B).some(c => d[c] < 0) || d[gate] < 0) for (const c of cells) t[c] = FLOOR
  }
  const dP2 = bfs(t, port, openPlan)
  const keys = tilesIn(B).filter(i => dP2[i] >= P.keyFromPort)
  if (!keys.length) return null
  const key = pick(r, keys)
  const hs = tilesIn(B).filter(i => i !== key && chebI(i, key) <= P.houndNearKey && dP2[i] >= P.houndFromPort)
  if (!hs.length) return null
  const hounds = [pick(r, hs)]

  const dGate = bfs(t, gate, openPlan)
  let bells = tilesIn(C).filter(i => dGate[i] >= P.bellFromGate)
  if (!bells.length) bells = tilesIn(C).filter(i => dGate[i] >= 3)
  if (!bells.length) return null
  const bell = pick(r, bells); t[bell] = BELL
  for (let k = 0; k < P.houndsTop; k++) {
    const c = tilesIn(C).filter(i => dGate[i] >= 3 && chebI(i, bell) >= 2 && !hounds.includes(i))
    if (c.length) hounds.push(pick(r, c))
  }
  // everything connected?
  const d = bfs(t, entry, openPlan)
  if (d[key] < 0 || d[plate] < 0 || d[gate] < 0 || !DIRS.some(([dx, dy]) => { const [bx, by] = xy(bell); return inB(bx + dx, by + dy) && d[idx(bx + dx, by + dy)] >= 0 })) return null
  return { seed, attempt, tiles: t, entry, plate, port, gate, bell, key, hounds, rooms: [A, B, C] }
}

// A hand-made hall, used only if no generated layout passes the check.
const FALLBACK = [
  '#############',
  '#...........#',
  '#.......B...#',
  '#...........#',
  '#...........#',
  '######G######',
  '#...........#',
  '#..k........#',
  '#.h...#.....#',
  '#.....#.....#',
  '#...........#',
  '#...........#',
  '########P####',
  '#...........#',
  '#.._........#',
  '#...........#',
  '#...........#',
  '#.........<.#',
  '#############',
]
function fallbackHall(seed) {
  const t = new Array(N).fill(WALL); const o = { seed, attempt: -1, hounds: [] }
  FALLBACK.forEach((row, y) => [...row].forEach((ch, x) => {
    const i = idx(x, y)
    t[i] = ch === '#' ? WALL : ch === '<' ? ENTRY : ch === '_' ? PLATE : ch === 'P' ? PORT : ch === 'G' ? GATE : ch === 'B' ? BELL : FLOOR
    if (ch === '<') o.entry = i; if (ch === '_') o.plate = i; if (ch === 'P') o.port = i
    if (ch === 'G') o.gate = i; if (ch === 'B') o.bell = i; if (ch === 'k') o.key = i; if (ch === 'h') o.hounds.push(i)
  }))
  o.tiles = t
  o.rooms = [{ x0: 1, x1: 11, y0: 13, y1: 17 }, { x0: 1, x1: 11, y0: 6, y1: 11 }, { x0: 1, x1: 11, y0: 1, y1: 4 }]
  return o
}

const hallCache = new Map()
export function clearHallCache() { hallCache.clear() }
export function makeHall(seed) {
  seed = String(seed)
  if (hallCache.has(seed)) return hallCache.get(seed)
  const base = hashSeed(seed)
  let hall = null, tries = 0
  for (let a = 0; a < PARAMS.genTries && !hall; a++) {
    tries++
    const h = genHall(makeRng(base + a * 7919), seed, a)
    if (!h) continue
    if (!PARAMS.validate) { hall = h; break }
    const w = witness(h)
    if (w.ok) { h.witness = w; hall = h }
  }
  if (!hall) { hall = fallbackHall(seed); hall.witness = PARAMS.validate ? witness(hall) : null }
  hall.tries = tries
  hallCache.set(seed, hall)
  return hall
}

// The shortest walk from the stairs to the plate, as commands: what a first run that
// "stands on the plate and ends there" records.
export function plateRunCmds(hall) {
  const d = bfs(hall.tiles, hall.plate, t => t === FLOOR || t === ENTRY || t === PLATE)
  let i = hall.entry, s = ''
  while (i !== hall.plate) {
    const [x, y] = xy(i)
    let best = -1, bd = 1e9
    DIRS.forEach(([dx, dy], k) => {
      const j = idx(x + dx, y + dy)
      if (inB(x + dx, y + dy) && d[j] >= 0 && d[j] < bd) { bd = d[j]; best = k }
    })
    if (best < 0 || bd >= d[i]) return null
    s += 'abcdefgh'[best]; i = idx(x + DIRS[best][0], y + DIRS[best][1])
  }
  return s
}

// ---------- planning helpers (used by the hall check and the bots) ----------
// Where you need to be next: the key, then the gate, then the bell.
export function objective(s) {
  const you = s.bodies[0]
  if (s.gateOpen) return s.hall.bell
  if (you.key) return s.hall.gate
  if (s.keyAt >= 0) return s.keyAt
  return s.hall.gate // an echo has it; wait by the gate for it
}
// Walking distance to tile `to` over the plan, as if every gate were up; bodies ignored.
const planCache = new Map()
export function planDist(hall, to) {
  const k = hall.seed + ':' + hall.attempt + ':' + to
  let d = planCache.get(k)
  if (!d) { d = bfs(hall.tiles, to, openPlan); if (planCache.size > 4000) planCache.clear(); planCache.set(k, d) }
  return d
}
// Actions that bring you one step closer to `to` (or finish the job there), best first.
export function towards(s, to) {
  const you = s.bodies[0], d = planDist(s.hall, to), here = d[idx(you.x, you.y)]
  const out = []
  for (const a of legalActions(s)) {
    if (a.type === 'ring' && to === s.hall.bell) out.push({ a, r: -1 })
    else if (a.type === 'open' && to === s.hall.gate) out.push({ a, r: -1 })
    else if (a.type === 'move') {
      const j = stepTarget(s, a.d)
      if (d[j] >= 0 && d[j] < here) out.push({ a, r: d[j] * 10 + (a.d % 2) }) // orthogonal first on ties
    }
  }
  return out.sort((p, q) => p.r - q.r).map(o => o.a)
}
// A cautious walk: step toward `to` only on a turn where no hound would bite you;
// otherwise stand still (still bodies are never bitten).
export function cautiousStep(s, to) {
  for (const a of towards(s, to)) {
    const s2 = step(s, a)
    if (s2.status === 'won') return a
    if (s2.bodies[0].hp === s.bodies[0].hp && s2.status === 'play' && !s2.hounds.some(h => h.alive && h.tgt === 0)) return a
  }
  return { type: 'wait' }
}

// ---------- is this hall clearable? ----------
// A witness, played out by the real rules (the design's own opening, repeated):
//   run 1 walks to the plate and ends there;
//   every later run invites run 1 and the two latest other runs, and plays troupeStep:
//   it waits while echoes draw the hounds, hits a hound that is busy with an echo, and
//   walks key -> gate -> bell only on turns no hound would bite; when it is stuck with no
//   echo left to help, it charges the nearest hound so the next run has a decoy.
// The hall passes if the bell is rung within the run budget by any of a few variants
// (how long to let echoes lead off the stairs, how long to wait before charging).
export const WITNESS_VARIANTS = [{ lead: 2, patience: 8 }, { lead: 0, patience: 4 }, { lead: 4, patience: 14 }, { lead: 2, patience: 3 }, { lead: 6, patience: 8 }]
export function witness(hall) {
  for (const cfg of WITNESS_VARIANTS) { const w = witnessWith(hall, cfg); if (w.ok) return { ...w, cfg } }
  return { ok: false }
}
function witnessWith(hall, cfg) {
  const plate = plateRunCmds(hall)
  if (plate == null) return { ok: false }
  const runs = [{ cmds: plate, end: 'ended' }]
  for (let n = 2; n <= PARAMS.runs; n++) {
    const others = runs.map((_, i) => i).slice(1).slice(-(PARAMS.maxEchoes - 1))
    let s = newRun(hall, runs, [0, ...others])
    const mem = { ...cfg }
    while (s.status === 'play') s = step(s, troupeStep(s, mem))
    if (s.status === 'won') return { ok: true, run: n, turns: s.turn }
    runs.push(runRecord(s))
  }
  return { ok: false }
}
// The nearest living hound you could walk to now (walls and shut gates count).
function liveHound(s) {
  const you = s.bodies[0]
  const d = bfs(s.hall.tiles, idx(you.x, you.y), (t, j) => walkable(s, j) || t === ENTRY)
  let best = null, bd = Infinity
  for (const h of s.hounds) if (h.alive) { const v = d[idx(h.x, h.y)]; if (v >= 0 && v < bd) { bd = v; best = h } }
  return best
}
function houndAttack(s, h) {
  const you = s.bodies[0]
  if (cheb(you.x, you.y, h.x, h.y) !== 1) return null
  return legalActions(s).find(a => a.type === 'attack' && stepTarget(s, a.d) === idx(h.x, h.y)) || null
}
// Walk at the nearest hound and hit it; with none in reach, push on toward the objective
// whatever it costs.
export function chargeStep(s) {
  const h = liveHound(s)
  if (!h) return towards(s, objective(s))[0] || { type: 'wait' }
  return houndAttack(s, h) || towards(s, idx(h.x, h.y)).find(a => a.type === 'move') || { type: 'wait' }
}
export function troupeStep(s, mem) {
  if (mem.charge) return chargeStep(s)
  const a = finishStep(s, mem.lead ?? 2)
  mem.waits = a.type === 'wait' ? (mem.waits || 0) + 1 : 0
  const busy = s.bodies.some(b => b.kind === 'echo' && b.alive && b.k < b.cmds.length)
  if (mem.waits > (mem.patience ?? 8) && !busy) { mem.charge = true; return chargeStep(s) }
  return a
}
// Hit the hound while an echo holds its attention; finish it when it is nearly dead;
// otherwise a cautious walk to the objective that never steps in an echo's way.
export function finishStep(s, lead = 2) {
  const h = liveHound(s), you = s.bodies[0]
  const echoBusy = s.bodies.some(b => b.kind === 'echo' && b.alive && b.k < b.cmds.length)
  if (h) {
    const hit = houndAttack(s, h)
    if (hit && (h.tgt > 0 || h.hp < you.hp)) return hit
    if (h.tgt <= 0 && !echoBusy && h.hp < you.hp) return hit || towards(s, idx(h.x, h.y)).find(a => a.type === 'move') || { type: 'wait' }
  }
  if (s.turn < lead) return { type: 'wait' } // let the echoes leave the stairs first
  const a = cautiousStep(s, objective(s))
  if (a.type === 'move' && inEchoWay(s, stepTarget(s, a.d))) return { type: 'wait' }
  return a
}
// Is tile j one an echo is about to step onto (its next two moves)?
export function inEchoWay(s, j) {
  for (const e of s.bodies) {
    if (e.kind !== 'echo' || !e.alive) continue
    for (const p of echoAhead(e, 2)) if (p.type === 'move' && idx(p.x, p.y) === j) return true
  }
  return false
}

// ---------- a run ----------
// runs: the hall's past runs ({ cmds }), oldest first. invites: indices into runs.
export function newRun(hall, runs, invites) {
  const [ex, ey] = xy(hall.entry)
  const bodies = [{ id: 0, kind: 'you', run: runs.length + 1, x: ex, y: ey, hp: PARAMS.hp, key: false, alive: true, active: false }]
  const inv = [...new Set(invites)].filter(i => i >= 0 && i < runs.length).sort((a, b) => a - b).slice(0, PARAMS.maxEchoes)
  for (const i of inv) bodies.push({ id: bodies.length, kind: 'echo', run: i + 1, cmds: runs[i].cmds, stays: runs[i].end === 'ended', k: 0, x: ex, y: ey, hp: PARAMS.hp, key: false, alive: true, active: false, held: false })
  return {
    hall, run: runs.length + 1, invites: inv, turn: 0, status: 'play', cause: null,
    portUp: false, gateOpen: false, keyAt: hall.key,
    bodies,
    hounds: hall.hounds.map(i => ({ x: i % W, y: (i / W) | 0, hp: PARAMS.houndHp, tgt: -1, alive: true, bit: false, moved: false })),
    cmds: '', events: [], hits: [], bitesTaken: 0, hitsGiven: 0,
  }
}

function clone(s) {
  return {
    ...s,
    bodies: s.bodies.map(b => ({ ...b })),
    hounds: s.hounds.map(h => ({ ...h })),
    events: s.events.slice(),
    hits: [],
    invites: s.invites,
  }
}

export function stepTarget(s, d) {
  const b = s.bodies[0], nx = b.x + DIRS[d][0], ny = b.y + DIRS[d][1]
  return inB(nx, ny) ? idx(nx, ny) : -1
}

// What stands on tile j: a living body (you or an echo), a hound, or null.
// Bodies on the stairs never block anyone (the stairs hold any number).
export function occupant(s, j) {
  for (const h of s.hounds) if (h.alive && idx(h.x, h.y) === j) return { kind: 'hound', h }
  if (s.hall.tiles[j] === ENTRY) return null
  for (const b of s.bodies) if (b.alive && idx(b.x, b.y) === j) return { kind: 'body', b }
  return null
}
// Can a body walk onto tile j (ignoring who stands there)?
export function walkable(s, j) {
  const t = s.hall.tiles[j]
  if (t === WALL || t === BELL) return false
  if (t === PORT) return s.portUp
  if (t === GATE) return s.gateOpen
  return true
}
function houndWalkable(s, j) { return s.hall.tiles[j] !== ENTRY && walkable(s, j) }

export function legalActions(s) {
  if (s.status !== 'play') return []
  const you = s.bodies[0], acts = [{ type: 'wait' }]
  for (let d = 0; d < 8; d++) {
    const nx = you.x + DIRS[d][0], ny = you.y + DIRS[d][1]
    if (!inB(nx, ny)) continue
    const j = idx(nx, ny), t = s.hall.tiles[j]
    if (occupant(s, j)) acts.push({ type: 'attack', d })
    else if (t === GATE && !s.gateOpen) { if (you.key) acts.push({ type: 'open', d }) }
    else if (t === BELL) acts.push({ type: 'ring', d })
    else if (walkable(s, j)) acts.push({ type: 'move', d })
  }
  acts.push({ type: 'end' })
  return acts
}
const sameAction = (a, b) => a.type === b.type && (a.d ?? -1) === (b.d ?? -1)
export const isLegal = (s, a) => legalActions(s).some(b => sameAction(a, b))

function event(s, what, extra) { s.events.push({ t: s.turn, what, ...extra }) }

function doMove(s, b, j) {
  const [x, y] = xy(j)
  b.x = x; b.y = y; b.active = true
  if (s.keyAt === j && !b.key) {
    b.key = true; s.keyAt = -1
    event(s, b.kind === 'you' ? 'key' : 'echo-key', { run: b.run })
  }
  if (b.kind === 'you') {
    const t = s.hall.tiles[j]
    if (t === PLATE && !s.events.some(e => e.what === 'plate')) event(s, 'plate')
    if (y < 12 && !s.events.some(e => e.what === 'through')) event(s, 'through')
    if (y < 5 && !s.events.some(e => e.what === 'top')) event(s, 'top')
  }
}

function damage(s, target, amount, by) {
  const [tx, ty] = [target.x, target.y]
  s.hits.push({ x: tx, y: ty, by })
  target.hp -= amount
  if (target === s.bodies[0]) { s.bitesTaken += by.kind === 'hound' ? 1 : 0; event(s, 'hurt', { by }) }
  if (target.hp > 0) return
  target.alive = false
  if ('tgt' in target) { // a hound
    event(s, 'hound-dead', { by })
    return
  }
  if (target.key) { target.key = false; if (s.keyAt < 0) s.keyAt = idx(tx, ty) }
  if (target.kind === 'you') { s.status = 'dead'; s.cause = { kind: by.kind, run: by.run, t: s.turn } }
  else event(s, 'echo-dead', { run: target.run, by })
}

function attack(s, b, j) {
  b.active = true
  const o = occupant(s, j)
  if (!o) return
  if (b.kind === 'you') s.hitsGiven++
  damage(s, o.kind === 'hound' ? o.h : o.b, PARAMS.hit, { kind: b.kind === 'you' ? 'you' : 'echo', run: b.run })
}

function openGate(s, b) {
  s.gateOpen = true; b.key = false; b.active = true
  event(s, b.kind === 'you' ? 'gate' : 'echo-gate', { run: b.run })
}

// One echo's turn. The heart of the game; see RULES.md "Echoes".
function runEcho(s, e) {
  e.held = false
  if (e.k >= e.cmds.length) { // its run is over
    if (e.stays) return // you ended that run here on purpose: it stands here from now on
    e.alive = false; e.faded = true // it died or ran out of lamp here: it fades, as it did then
    if (e.key) { e.key = false; if (s.keyAt < 0) s.keyAt = idx(e.x, e.y) }
    event(s, 'echo-faded', { run: e.run })
    return
  }
  const c = decodeCmd(e.cmds[e.k])
  if (c.type === 'wait') { e.k++; return }
  const nx = e.x + DIRS[c.d][0], ny = e.y + DIRS[c.d][1], j = idx(nx, ny)
  if (c.type === 'move') {
    if (walkable(s, j) && !occupant(s, j)) { doMove(s, e, j); e.k++ } else { e.held = true; e.active = true } // it tried: hounds hear it
  } else if (c.type === 'attack') {
    attack(s, e, j); e.k++ // swings even at empty air; never waits for a target
  } else if (c.type === 'open') {
    if (s.gateOpen) e.k++ // already open: nothing to do, on to the next command
    else if (e.key) { openGate(s, e); e.k++ } else { e.held = true; e.active = true }
  }
}

// Walking distance from tile `from` for a hound: stairs and bell never entered, but the
// stairs count as a destination so a body standing on them can be chased.
export function houndBfs(s, from) {
  return bfs(s.hall.tiles, from, (t, j) => t === ENTRY || houndWalkable(s, j))
}

function runHound(s, h, hi) {
  h.bit = false; h.moved = false
  const at = idx(h.x, h.y)
  const d = houndBfs(s, at)
  let best = null, bd = Infinity
  for (const b of s.bodies) {
    if (!b.alive || !b.active) continue
    const bi = idx(b.x, b.y), dist = d[bi]
    if (dist < 0 || dist > PARAMS.sense) continue
    if (dist < bd || (dist === bd && b.id === h.tgt && best.id !== h.tgt)) { best = b; bd = dist }
  }
  if (!best) { h.tgt = -1; return }
  h.tgt = best.id
  const ti = idx(best.x, best.y)
  let dt = null
  for (let st = 0; st < PARAMS.houndSteps && cheb(h.x, h.y, best.x, best.y) > 1; st++) {
    if (!dt) dt = houndBfs(s, ti)
    const here = idx(h.x, h.y)
    let mv = -1, md = dt[here] < 0 ? Infinity : dt[here]
    for (let k = 0; k < 8; k++) {
      const nx = h.x + DIRS[k][0], ny = h.y + DIRS[k][1]
      if (!inB(nx, ny)) continue
      const j = idx(nx, ny)
      if (dt[j] < 0 || dt[j] >= md || !houndWalkable(s, j) || occupant(s, j)) continue
      md = dt[j]; mv = j
    }
    if (mv < 0) break
    h.x = mv % W; h.y = (mv / W) | 0; h.moved = true
  }
  if (cheb(h.x, h.y, best.x, best.y) <= 1) {
    h.bit = true
    damage(s, best, PARAMS.bite, { kind: 'hound', i: hi })
  }
}

function updatePort(s) {
  const hall = s.hall
  const on = j => s.bodies.some(b => b.alive && idx(b.x, b.y) === j) || s.hounds.some(h => h.alive && idx(h.x, h.y) === j)
  const was = s.portUp
  s.portUp = on(hall.plate) || (s.portUp && on(hall.port))
  if (was !== s.portUp) event(s, s.portUp ? 'port-up' : 'port-down')
}

// One turn. Order: you act, echoes act (newest run first), hounds act, the portcullis
// settles, the lamp burns down. Returns a new state; the old one is untouched.
export function step(s, a) {
  if (s.status !== 'play') return s
  if (!isLegal(s, a)) throw new Error('illegal action ' + JSON.stringify(a))
  const n = clone(s)
  for (const b of n.bodies) b.active = false
  const you = n.bodies[0]
  if (a.type === 'end') { n.status = 'ended'; n.cause = { kind: 'ended', t: n.turn }; return n }
  if (a.type === 'ring') { n.status = 'won'; event(n, 'bell'); n.turn++; return n }
  const j = a.d != null ? stepTarget(n, a.d) : -1
  if (a.type === 'move') doMove(n, you, j)
  else if (a.type === 'attack') attack(n, you, j)
  else if (a.type === 'open') openGate(n, you)
  n.cmds += encodeCmd(a)
  // echoes act newest run first: each keeps the priority over older echoes it had when it was you
  for (let i = n.bodies.length - 1; i >= 1; i--) if (n.bodies[i].alive) runEcho(n, n.bodies[i])
  n.hounds.forEach((h, i) => { if (h.alive) runHound(n, h, i) })
  updatePort(n)
  n.turn++
  if (n.status === 'play' && n.turn >= PARAMS.lamp) { n.status = 'lamp'; n.cause = { kind: 'lamp', t: n.turn } }
  return n
}

// ---------- previews the interface draws ----------
// The tiles an echo will try next, in order (its path is fixed; only its timing can slip).
export function echoAhead(e, count) {
  const out = []
  let x = e.x, y = e.y
  for (let k = e.k; k < e.cmds.length && out.length < count; k++) {
    const c = decodeCmd(e.cmds[k])
    if (c.type === 'wait') { out.push({ x, y, type: 'wait' }); continue }
    const nx = x + DIRS[c.d][0], ny = y + DIRS[c.d][1]
    out.push({ x: nx, y: ny, type: c.type, fx: x, fy: y })
    if (c.type === 'move') { x = nx; y = ny }
  }
  return out
}
// A past run's whole path from the stairs, as tiles.
export function runPath(hall, cmds) {
  let [x, y] = xy(hall.entry)
  const out = [{ x, y }]
  for (const ch of cmds) {
    const c = decodeCmd(ch)
    if (c.type === 'move') { x += DIRS[c.d][0]; y += DIRS[c.d][1]; out.push({ x, y }) }
  }
  return out
}
export function echoEndTile(hall, cmds) { const p = runPath(hall, cmds).at(-1); return idx(p.x, p.y) }
// Every legal action simulated one turn ahead: what happens to you, and where each hound goes.
export function previewAll(s) {
  const res = []
  for (const a of legalActions(s)) {
    if (a.type === 'end' || a.type === 'ring') { res.push({ a, hurt: 0, dies: false }); continue }
    const s2 = step(s, a), you = s2.bodies[0]
    res.push({ a, hurt: s.bodies[0].hp - Math.max(0, you.hp), dies: s2.status === 'dead', s2 })
  }
  return res
}

// ---------- the record of a finished run ----------
export function runRecord(s) {
  const you = s.bodies[0]
  return {
    cmds: s.cmds, turns: s.turn, end: s.status, cause: s.cause,
    x: you.x, y: you.y,
    ev: s.events.filter(e => ['plate', 'through', 'key', 'gate', 'top', 'hound-dead', 'bell'].includes(e.what) && (e.what !== 'hound-dead' || e.by.kind === 'you')).map(e => [e.what, e.t]),
    echoes: s.invites.map(i => i + 1),
    hits: s.hitsGiven, bites: s.bitesTaken,
  }
}
// One line for the invite list: what this run did that an echo of it will do again.
export function runSummary(hall, rec) {
  const parts = []
  const ev = {}
  for (const [w, t] of rec.ev || []) if (ev[w] == null) ev[w] = t
  if (ev.key != null) parts.push(`took the key t${ev.key}`)
  if (ev.gate != null) parts.push(`opened the gate t${ev.gate}`)
  if (rec.hits) parts.push(`hit a hound ${rec.hits}x`)
  if (ev['hound-dead'] != null) parts.push(`killed a hound t${ev['hound-dead']}`)
  if (!parts.length && ev.through != null) parts.push(`got past the portcullis t${ev.through}`)
  const onPlate = idx(rec.x, rec.y) === hall.plate
  if (rec.end === 'won') parts.push(`rang the bell t${rec.turns}`)
  else if (rec.end === 'ended') parts.push(onPlate ? `stays on the plate from t${rec.turns}` : `stays put from t${rec.turns}`)
  else if (rec.end === 'dead') parts.push(rec.cause.kind === 'hound' ? `bitten down t${rec.turns}` : `struck down t${rec.turns}`)
  else parts.push(`lamp out t${rec.turns}`)
  return parts.join(', ')
}

// What ended a run and what would have saved it, from the run's own facts.
export function explainEnd(s) {
  const you = s.bodies[0], hall = s.hall, ev = w => s.events.find(e => e.what === w)
  const echoes = s.bodies.filter(b => b.kind === 'echo')
  if (s.status === 'won') return {
    title: `Bell rung on run ${s.run}`,
    cause: `You cleared the hall in ${s.run} runs, ${s.turn} turns into the last one.`,
    lesson: echoes.length ? `Your troupe: ${echoes.map(e => `run ${e.run}${e.alive ? '' : ' (fell)'}`).join(', ')}.` : 'You did it with no echoes.',
  }
  const onPlate = idx(you.x, you.y) === hall.plate
  const held = echoes.some(e => e.stays && echoEndTile(hall, e.cmds) === hall.plate)
  if (s.status === 'ended') return {
    title: `Run ${s.run} ended${onPlate ? ' on the plate' : ''}`,
    cause: onPlate ? 'You stopped on the plate. An echo of this run walks here and stays, holding the portcullis up.' : `You stopped on turn ${s.turn}. An echo of this run walks here and stays.`,
    lesson: onPlate ? `Next run, invite run ${s.run} (press ${s.run}) and walk through behind it.` : 'Invite it when a body standing there helps you.',
  }
  if (!ev('through') && !held) return {
    title: `Run ${s.run}: the lamp ran out`,
    cause: ev('plate') ? 'The portcullis is up only while something stands on the plate, and you cannot be in two places.' : 'You never got past the portcullis.',
    lesson: 'Stand on the plate and press X to end the run there. Next run, invite it: its echo holds the plate for you.',
  }
  if (s.status === 'dead' && s.cause.kind === 'hound') return {
    title: `Run ${s.run}: bitten down, turn ${s.turn}`,
    cause: `A hound bites the nearest thing that moved this turn. That was you, ${s.bitesTaken} time${s.bitesTaken === 1 ? '' : 's'}${s.hitsGiven ? `, and you hit back ${s.hitsGiven}` : ''}.`,
    lesson: `Invite run ${s.run}: its echo makes the same moves and the hound goes for it instead. Stand still (Space) while it does, and hit the hound while it is busy.`,
  }
  if (s.status === 'dead') return {
    title: `Run ${s.run}: struck by echo ${s.cause.run}`,
    cause: `Echo ${s.cause.run} swung at the tile you stood on: something stood there in its own run.`,
    lesson: 'Its next moves are the arrows in its colour. Step off a tile it is about to swing at, or leave that run uninvited.',
  }
  const what = ev('gate') ? 'the bell' : you.key || ev('key') ? 'the gate' : 'the key'
  return {
    title: `Run ${s.run}: the lamp ran out`,
    cause: `${PARAMS.lamp} turns passed before you reached ${what}.`,
    lesson: 'Waiting costs lamp. If no echo is drawing the hound, nothing will: charge it, and this run becomes the decoy for the next.',
  }
}

// For tests: a stable digest of everything that matters in a state.
export function stateDigest(s) {
  return JSON.stringify({ t: s.turn, st: s.status, c: s.cause, p: s.portUp, g: s.gateOpen, k: s.keyAt, b: s.bodies, h: s.hounds, cmd: s.cmds, ev: s.events })
}
