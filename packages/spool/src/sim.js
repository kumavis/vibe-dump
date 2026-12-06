// Spool: the whole game as a pure, deterministic, DOM-free module.
// Same seed + same actions = same run. No Math.random, no clock, no DOM.
// The rules this file implements are written out in ../RULES.md.
//
// One function, step(state, action), plays a turn. The interface previews an action by
// running step on a copy of the state and reading the draws it made, so the preview can
// never disagree with what happens.

export const W = 16, H = 11, N = W * H
export const WALL = 0, FLOOR = 1, STAIRS = 2
// Direction indices 0..7, clockwise from north.
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']

// Every tuning number. tools/playtest.mjs overrides these in place (--set key=JSON).
export const PARAMS = {
  spool: 80,           // numbers on the spool at the start of the run
  visible: 6,          // numbers the ribbon shows
  floors: 5,           // the last floor's stairs are the loom: reach them to win
  maxHp: 9,
  guard: 5,            // a monster hits you when its (effective) number is at least this
  charges: 2,          // Splice charges at the start of the run
  descendHeal: 2,      // HP back when you take the stairs
  wakeRange: 5,        // a sleeping monster wakes when its walking distance to you is at most this
  kinds: {
    goblin: { hp: 2, guard: 4, dmg: 1, refund: 2 },
    moth: { hp: 1, guard: 3, dmg: 1, refund: 1 },
    mirror: { hp: 2, guard: 4, dmg: 1, refund: 3 },
  },
  // monsters per generated floor (index = floor, 0-based; floor 0 is authored)
  table: [null, { goblin: 1, moth: 1 }, { goblin: 2, mirror: 1 }, { goblin: 2, moth: 1, mirror: 1 }, { goblin: 2, moth: 1, mirror: 1 }],
  genTries: 10,        // layouts tried per floor before taking the best failed one
  validateSpare: 0,    // the check bot must clear the floor with at least this many numbers left
  validateTurns: 160,  // turn cap for the check bot on one floor
  tutorialKO: true,    // floor 1: dropping to 0 HP knocks you down instead of ending the run
}

export const KINDS = {
  goblin: { glyph: 'g', name: 'goblin', trick: 'swings when it reaches you' },
  moth: { glyph: 'm', name: 'moth', trick: 'eats a number every turn, near you or not' },
  mirror: { glyph: 'M', name: 'mirror-beast', trick: 'attacks with 7 minus its number' },
}

// ---------- seeded randomness ----------
export function hashSeed(str) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  return h >>> 0
}
function mix(a, b) {
  let t = (a ^ Math.imul(b + 0x9e3779b9, 0x85ebca6b)) >>> 0
  t = Math.imul(t ^ (t >>> 16), 0x7feb352d)
  t = Math.imul(t ^ (t >>> 15), 0x846ca68b)
  return (t ^ (t >>> 16)) >>> 0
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

// The authored start of every spool (floor 1's lesson), then a hash of seed and index.
// The prefix is built so that walking up to the goblin and bumping every turn feeds it
// every high number and you every low one, up to the first knock-down.
export function tutorialPrefix() {
  const hi = [5, 6, 5, 6, 6, 5, 5], lo = [2, 1, 3, 1, 2, 3, 1]
  const cycle = 2 * PARAMS.maxHp - 1 // draws from first contact to a knock-down, bumping every turn
  const out = []
  for (let k = 0; k < cycle; k++) {
    const j = k % cycle
    out.push(j % 2 === 0 ? hi[(k >> 1) % hi.length] : lo[(k >> 1) % lo.length])
  }
  return out
}
export function spoolValue(seedNum, i, prefix) {
  if (i < prefix.length) return prefix[i]
  return 1 + (mix(seedNum, i) % 6)
}

// ---------- small helpers ----------
export const idx = (x, y) => y * W + x
export const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
export const monAt = (s, x, y) => s.mons.find(m => m.x === x && m.y === y) || null
export const spoolLeft = s => s.spool.length - s.head
export const sealed = s => s.floor === 0 && s.mons.length > 0
export function passable(s, x, y) {
  if (!inB(x, y)) return false
  const t = s.tiles[idx(x, y)]
  if (t === WALL) return false
  if (t === STAIRS && sealed(s)) return false
  return true
}
// walking distance from (x, y) over passable tiles, ignoring monsters
export function distField(s, x, y) {
  const d = new Int16Array(N).fill(-1)
  const q = [idx(x, y)]
  d[q[0]] = 0
  for (let h = 0; h < q.length; h++) {
    const i = q[h], cx = i % W, cy = (i / W) | 0
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy
      if (!inB(nx, ny)) continue
      const j = idx(nx, ny)
      if (d[j] >= 0 || s.tiles[j] === WALL) continue
      d[j] = d[i] + 1
      // sealed stairs block like a wall, but still get a distance so monsters can't stand there
      if (s.tiles[j] === STAIRS && sealed(s)) continue
      q.push(j)
    }
  }
  return d
}

// ---------- floors ----------
// Floor 1 is authored: one room, one goblin, the stairs sealed behind it until it's down.
function tutorialFloor() {
  const tiles = new Array(N).fill(WALL)
  for (let y = 3; y <= 7; y++) for (let x = 1; x <= 14; x++) tiles[idx(x, y)] = FLOOR
  const stairs = { x: 14, y: 5 }
  tiles[idx(stairs.x, stairs.y)] = STAIRS
  return { tiles, start: { x: 2, y: 5 }, stairs, mons: [{ kind: 'goblin', x: 9, y: 5 }] }
}

// Plain rectangular rooms, joined left to right by L-shaped corridors.
export function buildLayout(r, floor) {
  const tiles = new Array(N).fill(WALL)
  const rooms = []
  const want = ri(r, 4, 5)
  for (let tries = 0; rooms.length < want && tries < 200; tries++) {
    const w = ri(r, 3, 5), h = ri(r, 3, 4)
    const x = ri(r, 1, W - w - 1), y = ri(r, 1, H - h - 1)
    if (rooms.some(o => x <= o.x + o.w && o.x <= x + w && y <= o.y + o.h && o.y <= y + h)) continue
    rooms.push({ x, y, w, h })
  }
  rooms.sort((a, b) => a.x - b.x || a.y - b.y)
  for (const o of rooms) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) tiles[idx(x, y)] = FLOOR
  const ctr = o => ({ x: o.x + ((o.w - 1) >> 1), y: o.y + ((o.h - 1) >> 1) })
  for (let k = 0; k + 1 < rooms.length; k++) {
    const a = ctr(rooms[k]), b = ctr(rooms[k + 1])
    const hFirst = r() < 0.5
    const cx = hFirst ? b.x : a.x, cy = hFirst ? a.y : b.y
    for (let x = Math.min(a.x, cx); x <= Math.max(a.x, cx); x++) tiles[idx(x, hFirst ? a.y : cy)] = FLOOR
    for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) tiles[idx(cx, y)] = FLOOR
    for (let x = Math.min(cx, b.x); x <= Math.max(cx, b.x); x++) tiles[idx(x, b.y)] = FLOOR
  }
  const start = ctr(rooms[0])
  const s0 = { tiles, floor, mons: [] }
  const d = distField(s0, start.x, start.y)
  // stairs: the farthest floor tile in the last room
  const last = rooms[rooms.length - 1]
  let stairs = null, best = -1
  for (let y = last.y; y < last.y + last.h; y++) for (let x = last.x; x < last.x + last.w; x++) {
    const v = d[idx(x, y)]
    if (v > best) { best = v; stairs = { x, y } }
  }
  tiles[idx(stairs.x, stairs.y)] = STAIRS
  // monsters: on floor tiles of rooms other than the first, at least 6 steps from the start
  const spots = []
  for (let k = 1; k < rooms.length; k++) {
    const o = rooms[k]
    for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
      const i = idx(x, y)
      if (tiles[i] === FLOOR && d[i] >= 6) spots.push({ x, y })
    }
  }
  const mons = []
  const table = PARAMS.table[floor] || PARAMS.table[PARAMS.table.length - 1]
  for (const kind of Object.keys(table)) for (let n = 0; n < table[kind]; n++) {
    const free = spots.filter(p => !mons.some(m => cheb(m.x, m.y, p.x, p.y) < 2))
    if (!free.length) break
    const p = free[Math.floor(r() * free.length)]
    mons.push({ kind, x: p.x, y: p.y })
  }
  return { tiles, start, stairs, mons, rooms: rooms.length, reach: best }
}

function placeFloor(s, lay) {
  s.tiles = lay.tiles
  s.stairs = { ...lay.stairs }
  s.start = { ...lay.start }
  s.p.x = lay.start.x; s.p.y = lay.start.y
  const count = {}
  s.mons = lay.mons.map(m => ({
    id: s.nextId++, kind: m.kind, x: m.x, y: m.y, hp: PARAMS.kinds[m.kind].hp,
    awake: false, post: { x: m.x, y: m.y }, n: (count[m.kind] = (count[m.kind] || 0) + 1),
  }))
  s.floorKinds = count
}

// Generate floor f for a player standing where s is, and check it: the built-in check bot
// (solverAction) has to clear it from here, at full HP, on the real ribbon. Retry until it does.
function enterFloor(s, f) {
  s.floor = f
  s.floorTurn0 = s.turn
  if (f === 0) { placeFloor(s, tutorialFloor()); s.gen = { tries: 1, ok: true }; return }
  let best = null
  for (let t = 0; t < PARAMS.genTries; t++) {
    const r = makeRng(hashSeed(`${s.seed}:floor${f}:${t}`))
    const lay = buildLayout(r, f)
    if (lay.reach < 0 || lay.mons.length === 0) continue
    const trial = cloneState(s)
    placeFloor(trial, lay)
    trial.p.hp = PARAMS.maxHp
    trial.validating = true
    let k = 0
    let cur = trial
    while (cur.status === 'play' && !cur.floorCleared && k < PARAMS.validateTurns) {
      cur = step(cur, solverAction(cur)); k++
    }
    const ok = cur.floorCleared && spoolLeft(cur) >= PARAMS.validateSpare
    const sc = ok ? 1e9 : (cur.status === 'play' ? -distField(cur, cur.stairs.x, cur.stairs.y)[idx(cur.p.x, cur.p.y)] : -1000) + cur.kills
    if (!best || sc > best.sc) best = { lay, sc, ok, t }
    if (ok) break
  }
  placeFloor(s, best.lay)
  s.gen = { tries: best.t + 1, ok: best.ok }
}

// ---------- state ----------
export function newRun(seed) {
  const seedNum = hashSeed(String(seed))
  const prefix = tutorialPrefix()
  const spool = []
  for (let i = 0; i < PARAMS.spool; i++) spool.push(spoolValue(seedNum, i, prefix))
  const s = {
    seed: String(seed), seedNum, floor: 0, turn: 0, actions: 0, status: 'play', cause: null,
    tiles: null, stairs: null, start: null,
    p: { x: 0, y: 0, hp: PARAMS.maxHp, charges: PARAMS.charges },
    mons: [], nextId: 1, spool, head: 0, prefixLen: prefix.length,
    eaten: [], events: [], kills: 0, knockouts: 0, killer: null,
    stats: { swings: 0, misses: 0, waits: 0, splices: 0, monsterDraws: 0, hitsTaken: 0, refunded: 0 },
    floorTurn0: 0, gen: null, validating: false, floorCleared: false, spoolOut: false,
  }
  enterFloor(s, 0)
  return s
}

export function cloneState(s) {
  return {
    ...s,
    p: { ...s.p },
    mons: s.mons.map(m => ({ ...m, post: m.post })),
    spool: s.spool.slice(),
    eaten: s.eaten.slice(),
    events: [],
    stats: { ...s.stats },
  }
}

// ---------- actions ----------
// { type: 'move', d } steps, bumps a monster (attack) or takes the stairs.
// { type: 'wait' } burns the head number. { type: 'splice' } swaps the next two numbers.
export function legalActions(s) {
  if (s.status !== 'play') return []
  const out = []
  for (let d = 0; d < 8; d++) {
    const [dx, dy] = DIRS[d]
    if (passable(s, s.p.x + dx, s.p.y + dy)) out.push({ type: 'move', d })
  }
  out.push({ type: 'wait' })
  if (s.p.charges > 0 && spoolLeft(s) >= 2) out.push({ type: 'splice' })
  return out
}
export const sameAction = (a, b) => a.type === b.type && (a.type !== 'move' || a.d === b.d)
export const isLegal = (s, a) => legalActions(s).some(b => sameAction(a, b))

function draw(s, who, act, extra) {
  if (s.head >= s.spool.length) { s.spoolOut = true; return null }
  const v = s.spool[s.head]
  const rec = { type: 'draw', i: s.head, v, who, act, turn: s.turn, floor: s.floor, ...extra }
  s.head++
  s.eaten.push(rec)
  s.events.push(rec)
  return rec
}

function monsterAttack(s, m, rec) {
  const k = PARAMS.kinds[m.kind]
  rec.eff = m.kind === 'mirror' ? 7 - rec.v : rec.v
  rec.need = PARAMS.guard
  rec.hit = rec.eff >= PARAMS.guard
  rec.dmg = rec.hit ? k.dmg : 0
  if (rec.hit) {
    s.p.hp -= k.dmg
    s.stats.hitsTaken++
    s.killer = { kind: m.kind, id: m.id, v: rec.v, eff: rec.eff, dmg: k.dmg, turn: s.turn, floor: s.floor, i: rec.i }
  }
}

function knockDown(s) {
  s.knockouts++
  s.p.hp = PARAMS.maxHp
  s.p.x = s.start.x; s.p.y = s.start.y
  for (const m of s.mons) { m.x = m.post.x; m.y = m.post.y; m.hp = PARAMS.kinds[m.kind].hp; m.awake = false }
  s.events.push({ type: 'knockout' })
  s.killer = null
}

export function step(s0, action) {
  const s = cloneState(s0)
  if (s.status !== 'play') return s
  s.actions++
  const p = s.p
  if (action.type === 'splice') {
    if (p.charges > 0 && spoolLeft(s) >= 2) {
      const h = s.head
      ;[s.spool[h], s.spool[h + 1]] = [s.spool[h + 1], s.spool[h]]
      p.charges--
      s.stats.splices++
      s.events.push({ type: 'splice', i: h })
    }
    return s
  }
  s.turn++
  // 1. you act
  if (action.type === 'move') {
    const [dx, dy] = DIRS[action.d]
    const tx = p.x + dx, ty = p.y + dy
    const m = monAt(s, tx, ty)
    if (m) {
      const k = PARAMS.kinds[m.kind]
      const rec = draw(s, 'you', 'bump', { target: m.id, tkind: m.kind, tn: m.n })
      s.stats.swings++
      if (rec) {
        rec.need = k.guard
        rec.hit = rec.v >= k.guard
        rec.dmg = rec.hit ? 1 : 0
        if (rec.hit) {
          m.hp -= 1
          if (m.hp <= 0) {
            s.mons = s.mons.filter(o => o !== m)
            s.kills++
            rec.kill = true
            rec.refund = k.refund
            for (let n = 0; n < k.refund; n++) s.spool.push(spoolValue(s.seedNum, s.spool.length, []))
            s.stats.refunded += k.refund
            s.events.push({ type: 'kill', id: m.id, kind: m.kind, refund: k.refund })
          }
        } else s.stats.misses++
      }
    } else if (passable(s, tx, ty)) {
      p.x = tx; p.y = ty
      if (s.tiles[idx(tx, ty)] === STAIRS) {
        s.events.push({ type: 'descend', floor: s.floor })
        if (s.validating) { s.floorCleared = true; return s }
        if (s.floor + 1 >= PARAMS.floors) { s.status = 'won'; s.cause = 'loom'; return s }
        // floor 1 is practice: you leave it at full HP. Later stairs heal a little.
        p.hp = s.floor === 0 ? PARAMS.maxHp : Math.min(PARAMS.maxHp, p.hp + PARAMS.descendHeal)
        enterFloor(s, s.floor + 1)
        return s
      }
    }
  } else if (action.type === 'wait') {
    draw(s, 'you', 'wait')
    s.stats.waits++
  }
  // 2. sleeping monsters near you wake (they act from next turn)
  let field = distField(s, p.x, p.y)
  if (!s.spoolOut) {
    const woke = new Set()
    for (const m of s.mons) if (!m.awake) {
      const d = field[idx(m.x, m.y)]
      if (d >= 0 && d <= PARAMS.wakeRange) { m.awake = true; woke.add(m.id); s.events.push({ type: 'wake', id: m.id }) }
    }
    // 3. awake monsters act, nearest first (straight-line distance, ties by id)
    const order = s.mons.filter(m => m.awake && !woke.has(m.id))
      .sort((a, b) => cheb(a.x, a.y, p.x, p.y) - cheb(b.x, b.y, p.x, p.y) || a.id - b.id)
    for (const m of order) {
      if (p.hp <= 0 || s.spoolOut) break
      if (cheb(m.x, m.y, p.x, p.y) > 1) {
        const here = field[idx(m.x, m.y)]
        let bx = -1, by = -1, bv = here < 0 ? 9999 : here, bc = 99
        for (const [dx, dy] of DIRS) {
          const nx = m.x + dx, ny = m.y + dy
          if (!inB(nx, ny) || (nx === p.x && ny === p.y)) continue
          const v = field[idx(nx, ny)]
          if (v < 0 || s.tiles[idx(nx, ny)] !== FLOOR || monAt(s, nx, ny)) continue
          const c = cheb(nx, ny, p.x, p.y)
          if (v < bv || (v === bv && bx >= 0 && c < bc)) { bv = v; bc = c; bx = nx; by = ny }
        }
        if (bx >= 0) { s.events.push({ type: 'mmove', id: m.id, from: [m.x, m.y], to: [bx, by] }); m.x = bx; m.y = by }
      }
      const adj = cheb(m.x, m.y, p.x, p.y) === 1
      if (m.kind === 'moth') {
        const rec = draw(s, m.id, adj ? 'attack' : 'flutter', { kind: m.kind, n: m.n })
        s.stats.monsterDraws++
        if (rec && adj) monsterAttack(s, m, rec)
      } else if (adj) {
        const rec = draw(s, m.id, 'attack', { kind: m.kind, n: m.n })
        s.stats.monsterDraws++
        if (rec) monsterAttack(s, m, rec)
      }
    }
  }
  // 4. the end of the turn
  if (p.hp <= 0) {
    if (s.floor === 0 && PARAMS.tutorialKO && !s.validating) knockDown(s)
    else { s.status = 'lost'; s.cause = 'killed'; return s }
  }
  if (s.spoolOut || s.head >= s.spool.length) { s.status = 'lost'; s.cause = 'spool' }
  return s
}

// What an action will do, computed by the real rules on a copy: the draws it makes (in
// order), and the state after.
export function preview(s, action) {
  const s2 = step(s, action)
  const draws = s2.events.filter(e => e.type === 'draw')
  return { state: s2, draws, events: s2.events }
}

// ---------- the check bot (also the playtest's skilled bot) ----------
// Reads the six visible numbers, never further. Looks one turn ahead with the real rules,
// and values the head it leaves itself (a good number for its next swing).
const evalCache = { tiles: null, stairs: -1, field: null }
function stairsField(s) {
  const k = idx(s.stairs.x, s.stairs.y)
  if (evalCache.tiles !== s.tiles || evalCache.stairs !== k || evalCache.sealed !== sealed(s)) {
    // distance to the stairs, walking through sealed stairs too
    const d = new Int16Array(N).fill(-1)
    const q = [k]; d[k] = 0
    for (let h = 0; h < q.length; h++) {
      const i = q[h], cx = i % W, cy = (i / W) | 0
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy
        if (!inB(nx, ny)) continue
        const j = idx(nx, ny)
        if (d[j] >= 0 || s.tiles[j] === WALL) continue
        d[j] = d[i] + 1; q.push(j)
      }
    }
    evalCache.tiles = s.tiles; evalCache.stairs = k; evalCache.field = d; evalCache.sealed = sealed(s)
  }
  return evalCache.field
}
export function evaluate(s0, s1) {
  if (s1.status === 'won') return 1e9
  if (s1.status === 'lost') return -1e9 + s1.head
  if (s1.floor > s0.floor || s1.floorCleared) return 1e8 + s1.p.hp * 1000 + spoolLeft(s1) * 10
  let v = s1.p.hp * 100 - s1.knockouts * 3000 + spoolLeft(s1) * 5 + s1.p.charges * 15
  for (const m of s1.mons) v -= m.hp * 60 + 40
  const sf = stairsField(s1)
  const near = s1.mons.some(m => m.awake && cheb(m.x, m.y, s1.p.x, s1.p.y) <= 3)
  const ds = sf[idx(s1.p.x, s1.p.y)]
  v -= (near ? 2 : 8) * (ds < 0 ? 30 : ds)
  // the head I leave myself: worth something if I can swing it at a neighbour next turn
  if (s1.head < s1.spool.length && s1.head < s0.head + PARAMS.visible) {
    const h = s1.spool[s1.head]
    const adj = s1.mons.filter(m => cheb(m.x, m.y, s1.p.x, s1.p.y) === 1)
    if (adj.some(m => h >= PARAMS.kinds[m.kind].guard)) v += 25
  }
  return v
}
// The next-turn threat if I stood still: monsters that will draw, and which of the visible
// numbers they would get. Used to break ties between quiet moves.
export function solverAction(s) {
  const acts = legalActions(s)
  const vis = s.head + PARAMS.visible
  let best = null, bv = -Infinity
  const consider = (a, s1, first) => {
    let v = evaluate(s, s1)
    // anything drawn past the visible six is unknown: count it as a coin flip against me
    const unseen = Math.max(0, s1.head - vis)
    v -= unseen * 30
    if (v > bv) { bv = v; best = first }
  }
  for (const a of acts) {
    if (a.type === 'splice') continue
    consider(a, step(s, a), a)
  }
  // a splice is worth it only if the best follow-up after it beats everything without it
  if (acts.some(a => a.type === 'splice')) {
    const sp = step(s, { type: 'splice' })
    for (const a of legalActions(sp)) {
      if (a.type === 'splice') continue
      const s1 = step(sp, a)
      let v = evaluate(s, s1) - 60 // a charge is worth keeping for a worse moment
      if (v > bv) { bv = v; best = { type: 'splice' } }
    }
  }
  return best || { type: 'wait' }
}

// ---------- reading the run ----------
export function actorName(s, who, kind) {
  if (who === 'you') return 'you'
  return KINDS[kind]?.name || 'monster'
}
export function describeDraw(d) {
  if (d.who === 'you') {
    if (d.act === 'wait') return `you burn the ${d.v}`
    const t = KINDS[d.tkind].name
    return d.hit ? `you draw ${d.v} and hit the ${t}${d.kill ? ' (it dies)' : ''}` : `you draw ${d.v} and miss the ${t} (needs ${d.need}+)`
  }
  const n = KINDS[d.kind].name
  if (d.act === 'flutter') return `the ${n} eats the ${d.v}`
  if (d.kind === 'mirror') return d.hit ? `the ${n} draws ${d.v}, attacks with ${d.eff} and hits you for ${d.dmg}` : `the ${n} draws ${d.v}, attacks with ${d.eff} and misses`
  return d.hit ? `the ${n} draws ${d.v} and hits you for ${d.dmg}` : `the ${n} draws ${d.v} and misses`
}
export function actionPhrase(s, a) {
  if (a.type === 'wait') return 'Waiting'
  if (a.type === 'splice') return 'Splicing'
  const [dx, dy] = DIRS[a.d]
  const m = monAt(s, s.p.x + dx, s.p.y + dy)
  if (m) return `Bumping the ${KINDS[m.kind].name} to the ${DIR_NAMES[a.d]}`
  return `Stepping ${DIR_NAMES[a.d]}`
}

// The death card. prev is the state at the start of the last turn.
export function describeEnd(s, prev) {
  if (s.status === 'won') {
    return {
      title: 'You cut the thread',
      cause: `You reached the loom on floor ${PARAMS.floors} with ${spoolLeft(s)} numbers left on the spool.`,
      lesson: `${s.kills} kills, ${s.stats.misses} missed swings, ${s.stats.waits} waits, ${s.stats.splices} splices.`,
    }
  }
  const floor = s.floor + 1
  if (s.cause === 'killed') {
    const k = s.killer
    const n = KINDS[k.kind].name
    const how = k.kind === 'mirror' ? `drew a ${k.v}, attacked with 7 − ${k.v} = ${k.eff}` : `drew a ${k.v}`
    const cause = `On floor ${floor}, turn ${k.turn}, the ${n} ${how} against your Guard ${PARAMS.guard} and hit you for ${k.dmg}.`
    let lesson = ''
    if (prev && prev.status === 'play') {
      let alt = null, av = -Infinity
      for (const a of legalActions(prev)) {
        const s2 = step(prev, a)
        if (s2.status === 'lost') continue
        const v = evaluate(prev, s2)
        if (v > av) { av = v; alt = { a, s2 } }
      }
      if (alt) {
        const ds = alt.s2.events.filter(e => e.type === 'draw').map(describeDraw)
        lesson = `${actionPhrase(prev, alt.a)} instead would have lived through that turn` +
          (ds.length ? `: ${ds.join(', ')}.` : ', and nobody would have drawn a number.')
      } else {
        lesson = `No move on that last turn would have saved you. Earlier, stepping aside on low numbers instead of swinging (${s.stats.misses} swings missed) would have kept those hits off you.`
      }
    }
    return { title: `Killed by a ${n}`, cause, lesson }
  }
  const ds = s.tiles ? distField(s, s.p.x, s.p.y)[idx(s.stairs.x, s.stairs.y)] : -1
  return {
    title: 'The spool ran out',
    cause: `The last number went on floor ${floor}, turn ${s.turn}${ds > 0 ? `, ${ds} steps from the stairs` : ''}.`,
    lesson: `You spent ${s.stats.misses} numbers on swings that missed and ${s.stats.waits} on waits. Stepping aside on a low number hands it to a monster's turn for free; each kill winds numbers back on.`,
  }
}

// The floor 1 prompt: one line, tied to what is in front of you now.
export function hint(s) {
  if (s.status !== 'play') return ''
  const p = s.p
  if (s.floor === 0) {
    const g = s.mons[0]
    const h = s.spool[s.head]
    if (!g) return 'The goblin is down and the stairs are open. Each kill winds numbers back onto the spool. Walk onto the stairs (>).'
    const d = cheb(g.x, g.y, p.x, p.y)
    const ko = s.knockouts > 0 && !g.awake ? 'Knocked down: the numbers you used are gone from the spool. ' : ''
    if (!g.awake && s.head === 0) return 'The ribbon at the top is every number this run will use, in order. Whoever draws next takes the first one. Walk toward the goblin.'
    const gg = PARAMS.kinds.goblin.guard
    if (d === 1) {
      if (h >= gg) return `The next number is ${h}: a bump hits on ${gg} or more. Bump the goblin now.`
      return `The next number is ${h}: a bump would miss. Step to another tile next to the goblin instead. It swings first and eats the ${h}.`
    }
    if (g.awake) {
      let toward = null, td = d
      for (const a of legalActions(s)) if (a.type === 'move') {
        const c = cheb(g.x, g.y, p.x + DIRS[a.d][0], p.y + DIRS[a.d][1])
        if (c < td) { td = c; toward = a }
      }
      const gd = toward && preview(s, toward).draws.find(x => x.who === g.id)
      if (gd && gd.hit) return `${ko}Step closer and the goblin reaches you and swings with the ${gd.v}: a hit (it needs ${PARAMS.guard}+). Press Wait to burn the ${h} yourself. It costs one number.`
      if (gd) return `${ko}Step closer: the goblin reaches you and swings with the ${gd.v}, a miss.`
    }
    if (ko) return `${ko}Hover a move to see who would eat each number.`
    return 'Walk toward the goblin. Hover a tile (or press a direction) to see who would draw which number.'
  }
  return ''
}
