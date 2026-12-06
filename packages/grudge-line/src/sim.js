// Grudge Line: every rule of the game as a pure, deterministic, DOM-free module.
// A saga is one seed: five fixed floors and a line of heirs who go down one after another.
// Whatever kills an heir takes the most valuable thing they carried, gets a name, and waits.
// Same seed + same actions = same saga. No Math.random, no clock, no DOM, no globals.
// The rules are written out in ../RULES.md.

export const W = 15, H = 11, N = W * H
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
export const DIR_NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']

// Every tuning number. tools/playtest.mjs overrides these in place with --set.
export const PARAMS = {
  floors: 5,            // the well's depth for a whole saga
  heirs: 7,             // the line ends when the seventh heir dies
  heirHp: 10,
  baseAtk: 1,           // an heir's bare-handed strike; items add to it
 descendHeal: 3,       // health back on reaching a new floor
  slots: 2,             // items anyone can carry
  wakeRange: 5,         // a creature wakes when you come this close (and stays awake)
  draughtTurns: 45,     // turns on a floor before the draught brings wanderers
  wanderEvery: 8,       // ...then one more every this many turns
  nemRegen: 2,          // a nemesis's wounds stay between heirs; it heals this much before each new heir meets it
  titleCap: 3,          // a nemesis gains +1 health per title, at most this many titles
  // regular creatures on each floor, the same for every heir of the saga
  floorSpawns: [['rat', 'brute'], ['rat', 'wolf', 'goblin', 'rat'], ['wolf', 'goblin', 'rat', 'rat'], ['brute', 'wolf', 'goblin', 'rat'], ['brute', 'wolf', 'wolf', 'goblin', 'rat']],
  floorItems: [['sling'], ['draught'], ['spear'], ['hook'], []], // lying on each floor at saga start
  firstHeirItems: ['knife'],
  heirItems: ['knife'],   // every heir starts with a knife
  guardFloor1: 3,         // floor 1's last creature (the brute) stands within this many steps of the stairs
  wallFrac: 0.42,
  minOpen: 75,
  spawnMinDist: 5,
  probeTries: 30,
}

// Creatures: one stat line and one habit each.
export const CREATURES = {
  rat: { glyph: 'r', name: 'rat', hp: 2, atk: 1, title: 'the Gnawer', habit: 'Weak, but bites like anyone.' },
  wolf: { glyph: 'w', name: 'wolf', hp: 4, atk: 1, lunge: true, title: 'the Hound', habit: 'Lunges: reaches 2 tiles, stepping in as it bites.' },
  goblin: { glyph: 'g', name: 'goblin', hp: 3, atk: 1, grabs: true, title: 'the Thief', habit: 'Picks up any item it walks over, and uses it.' },
  brute: { glyph: 'B', name: 'brute', hp: 7, atk: 2, slow: true, title: 'the Crusher', habit: 'Hits for 2. Moves only every other turn.' },
}

// Items are data. Anyone who holds one, heir or creature, gets its bonus and can use its
// trick through the same function, useTrick(). Values are distinct so "the most valuable
// thing you carry" is never in doubt. Text is written for any holder.
export const ITEMS = {
  knife: { name: 'Knife', glyph: '/', value: 1, bonus: 1, trick: null, title: 'the Stabber',
    text: '+1 damage to the holder\'s strikes. No trick.' },
  sling: { name: 'Sling', glyph: '}', value: 2, bonus: 0, title: 'the Slinger',
    trick: { kind: 'shot', range: 4, dmg: 1, charges: 3, verb: 'shoot' },
    text: 'Shoot: 1 damage to the first one in a straight line, up to 4 tiles away. 3 shots a floor.' },
  draught: { name: 'Draught', glyph: '!', value: 3, bonus: 0, title: 'the Unkillable',
    trick: { kind: 'heal', amount: 4, charges: 1, verb: 'drink' },
    text: 'Drink: the holder heals 4. Once a floor. A creature drinks it at half health or less.' },
  hook: { name: 'Hook', glyph: 'J', value: 4, bonus: 0, title: 'the Hook',
    trick: { kind: 'pull', range: 4, dmg: 1, charges: 2, verb: 'pull' },
    text: 'Pull: drags the first one in a straight line, up to 4 tiles away, next to the holder, 1 damage. 2 pulls a floor.' },
  spear: { name: 'Fire Spear', glyph: '↑', value: 5, bonus: 1, title: 'the Burner',
    trick: { kind: 'fire', range: 4, dmg: 2, burn: 2, charges: 2, verb: 'throw fire' },
    text: '+1 damage to strikes. Throw fire: 2 damage to the first one in a straight line, up to 4 tiles away, who then burns for 1 a turn for 2 turns. 2 throws a floor.' },
}
export const ITEM_TYPES = Object.keys(ITEMS)

const PLAIN = ['Grob', 'Skarl', 'Mott', 'Brin', 'Hodd', 'Nell', 'Tusk', 'Vey', 'Dunn', 'Rook', 'Gall', 'Pike', 'Oona', 'Sloe', 'Kett', 'Marl']
const SYL1 = ['Ooz', 'Gri', 'Ska', 'Mur', 'Fen', 'Thra', 'Vol', 'Ish', 'Kre', 'Bol']
const SYL2 = ['le', 'gash', 'ruk', 'mire', 'vin', 'dle', 'tok', 'sa']
const FAMILY = ['Aldo', 'Wenna', 'Bram', 'Isolde', 'Cato', 'Maud', 'Perrin', 'Edda', 'Tobin', 'Ysolt', 'Hew', 'Linnet']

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
const pick = (r, arr) => arr[Math.floor(r() * arr.length)]

// ---------- grid helpers ----------
export const idx = (x, y) => y * W + x
export const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by))
const open = (tiles, x, y) => inB(x, y) && tiles[idx(x, y)] !== '#'
// One step in direction d. A diagonal may not squeeze between two walls.
export function canStep(tiles, x, y, d) {
  const [dx, dy] = DIRS[d], nx = x + dx, ny = y + dy
  if (!open(tiles, nx, ny)) return false
  if (dx && dy && !open(tiles, x + dx, y) && !open(tiles, x, y + dy)) return false
  return true
}
// BFS step-distance from (x, y) over open tiles, ignoring creatures.
export function distMap(tiles, x, y) {
  const d = new Array(N).fill(Infinity)
  d[idx(x, y)] = 0
  const q = [idx(x, y)]
  for (let h = 0; h < q.length; h++) {
    const i = q[h], cx = i % W, cy = (i / W) | 0
    for (let k = 0; k < 8; k++) {
      if (!canStep(tiles, cx, cy, k)) continue
      const j = idx(cx + DIRS[k][0], cy + DIRS[k][1])
      if (d[j] === Infinity) { d[j] = d[i] + 1; q.push(j) }
    }
  }
  return d
}
export const dirTo = (ax, ay, bx, by) => DIRS.findIndex(([dx, dy]) => dx === Math.sign(bx - ax) && dy === Math.sign(by - ay))

// ---------- floors ----------
function genCave(r) {
  let g = new Array(N)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    g[idx(x, y)] = (x === 0 || y === 0 || x === W - 1 || y === H - 1) ? 1 : (r() < PARAMS.wallFrac ? 1 : 0)
  for (let it = 0; it < 4; it++) {
    const ng = g.slice()
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      let c = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += g[idx(x + dx, y + dy)]
      ng[idx(x, y)] = c >= 5 ? 1 : 0
    }
    g = ng
  }
  return g.map(v => (v ? '#' : '.')).join('')
}

// A candidate floor: largest connected cave, start on the left, stairs as far away as the
// cave allows, creatures and items placed away from the start.
function buildFloor(r, d) {
  let tiles = genCave(r)
  // keep the largest region
  const seen = new Array(N).fill(-1); let best = -1, bestSize = 0, region = 0
  for (let i = 0; i < N; i++) {
    if (tiles[i] === '#' || seen[i] >= 0) continue
    const dm = distMap(tiles, i % W, (i / W) | 0)
    let size = 0
    for (let j = 0; j < N; j++) if (dm[j] < Infinity) { seen[j] = region; size++ }
    if (size > bestSize) { bestSize = size; best = region }
    region++
  }
  if (bestSize < PARAMS.minOpen) return null
  tiles = tiles.split('').map((c, i) => (c === '.' && seen[i] !== best ? '#' : c)).join('')
  const cells = []; for (let i = 0; i < N; i++) if (tiles[i] !== '#') cells.push(i)
  const minX = Math.min(...cells.map(i => i % W))
  const lefts = cells.filter(i => i % W <= minX + 2)
  const start = pick(r, lefts)
  const dm = distMap(tiles, start % W, (start / W) | 0)
  let stairs = start; for (const i of cells) if (dm[i] > dm[stairs]) stairs = i
  if (dm[stairs] < 9) return null
  tiles = tiles.slice(0, stairs) + '>' + tiles.slice(stairs + 1)
  const used = new Set([start, stairs])
  let spawns = []
  const ds = distMap(tiles, stairs % W, (stairs / W) | 0)
  PARAMS.floorSpawns[d].forEach((kind, k) => {
    if (spawns === null) return
    const guard = d === 0 && k === PARAMS.floorSpawns[d].length - 1 && PARAMS.guardFloor1
    const ok = cells.filter(i => !used.has(i) && dm[i] >= PARAMS.spawnMinDist && (!guard || (ds[i] >= 2 && ds[i] <= guard)) && ![...used].some(u => cheb(u % W, (u / W) | 0, i % W, (i / W) | 0) <= 1 && u !== start))
    if (!ok.length) { spawns = null; return }
    const i = pick(r, ok); used.add(i)
    spawns.push({ kind, x: i % W, y: (i / W) | 0 })
  })
  if (!spawns) return null
  const itemSpots = []
  for (let k = 0; k < PARAMS.floorItems[d].length; k++) {
    const ok = cells.filter(i => !used.has(i) && dm[i] >= 3)
    if (!ok.length) return null
    const i = pick(r, ok); used.add(i); itemSpots.push([i % W, (i / W) | 0])
  }
  return { tiles, start: [start % W, (start / W) | 0], stairs: [stairs % W, (stairs / W) | 0], spawns, itemSpots }
}

// The generator retries until a fresh heir with only a knife reaches the stairs of this
// floor alive under the cautious probe policy below: every floor is checked winnable.
export function genFloor(seed, d) {
  let last = null
  for (let k = 0; k < 400; k++) {
    const r = makeRng(hashSeed(seed + '|floor' + d + '|' + k))
    const f = buildFloor(r, d)
    if (!f) continue
    last = f
    if (probeFloor(f, d)) { f.tries = k + 1; return f }
  }
  last.tries = -1
  return last
}

function probeFloor(f, d) {
  const s = blankSaga('probe')
  s.probe = true
  s.floors = []; s.floors[d] = f
  s.heirs.push({ n: 0, name: 'Probe', status: 'alive', deepest: d, turns: 0 })
  const you = makeHeirActor(s, f, ['knife'])
  s.life = newLife(you)
  enterFloor(s, d)
  for (let t = 0; t < 150 && s.status === 'play'; t++) step(s, probePolicy(s), true)
  return s.status === 'won' && s.life.you.hp >= 1
}

// Cautious policy used only to check floors: strike anything adjacent, let a creature that
// is coming walk into you, otherwise step toward the stairs along the least threatened tile.
export function probePolicy(s) {
  const L = s.life, you = L.you, f = s.floors[L.floor]
  const th = threatMap(s)
  const adj = L.mons.filter(m => cheb(m.x, m.y, you.x, you.y) === 1 && canStep(f.tiles, you.x, you.y, dirTo(you.x, you.y, m.x, m.y)))
  const safeStep = DIRS.some((_, d) => canStep(f.tiles, you.x, you.y, d) && !monAt(s, you.x + DIRS[d][0], you.y + DIRS[d][1]) && th[idx(you.x + DIRS[d][0], you.y + DIRS[d][1])] === 0)
  if (adj.length && !(safeStep && CREATURES[adj[0].kind].slow)) {
    adj.sort((a, b) => a.hp - b.hp)
    return { type: 'move', d: dirTo(you.x, you.y, adj[0].x, adj[0].y) }
  }
  const dm = distMap(f.tiles, f.stairs[0], f.stairs[1])
  const near = L.mons.some(m => cheb(m.x, m.y, you.x, you.y) <= 3 && (m.awake || cheb(m.x, m.y, you.x, you.y) <= PARAMS.wakeRange))
  if (near && th[idx(you.x, you.y)] === 0 && (L.waits || 0) < 4) { L.waits = (L.waits || 0) + 1; return { type: 'wait' } }
  L.waits = 0
  let best = null, bk = Infinity
  for (let d = 0; d < 8; d++) {
    if (!canStep(f.tiles, you.x, you.y, d)) continue
    const nx = you.x + DIRS[d][0], ny = you.y + DIRS[d][1]
    if (monAt(s, nx, ny)) continue
    const k = dm[idx(nx, ny)] + 4 * th[idx(nx, ny)]
    if (k < bk) { bk = k; best = { type: 'move', d } }
  }
  return best || { type: 'wait' }
}

// ---------- saga lifecycle ----------
function blankSaga(seed) {
  return {
    v: 1, seed: String(seed), probe: false, floors: [], items: [], ground: [], nemeses: [], corpses: [],
    heirs: [], family: [], nameCount: 0, status: 'play', turn: 0, life: null, lastDeath: null, events: [], deathLog: [],
  }
}

export function newSaga(seed) {
  seed = String(seed)
  const s = blankSaga(seed)
  for (let d = 0; d < PARAMS.floors; d++) s.floors.push(genFloor(seed, d))
  const r = makeRng(hashSeed(seed + '|family'))
  const fam = FAMILY.slice()
  for (let i = fam.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [fam[i], fam[j]] = [fam[j], fam[i]] }
  s.family = fam.slice(0, PARAMS.heirs)
  for (let d = 0; d < PARAMS.floors; d++) {
    PARAMS.floorItems[d].forEach((type, k) => {
      const id = newItem(s, type)
      const [x, y] = s.floors[d].itemSpots[k]
      s.ground.push({ id, floor: d, x, y })
    })
  }
  startHeir(s)
  return s
}

function newItem(s, type) {
  const id = s.items.length
  s.items.push({ id, type, charges: ITEMS[type].trick ? ITEMS[type].trick.charges : 0, heldBy: [], fam: false })
  return id
}

function makeHeirActor(s, f, types) {
  return {
    id: 'you', kind: 'heir', x: f.start[0], y: f.start[1], hp: PARAMS.heirHp, maxHp: PARAMS.heirHp,
    atk: PARAMS.baseAtk, items: types.map(t => newItem(s, t)), burn: 0, burnSrc: null, burnItem: null,
  }
}
function newLife(you) {
  return { floor: 0, floorTurn: 0, you, mons: [], nextMid: 1, log: [], waits: 0, last: null }
}

function startHeir(s) {
  const n = s.heirs.length
  const heir = { n, name: s.family[n], status: 'alive', deepest: 0, turns: 0, killedBy: null, epitaph: '', avenged: [], floorDied: null, took: null, won: false }
  s.heirs.push(heir)
  const types = n === 0 ? PARAMS.firstHeirItems : PARAMS.heirItems
  const you = makeHeirActor(s, s.floors[0], types)
  for (const id of you.items) { s.items[id].heldBy.push(heir.name); s.items[id].fam = true }
  s.life = newLife(you)
  s.status = 'play'
  enterFloor(s, 0)
}

export const curHeir = s => s.heirs[s.heirs.length - 1]

function enterFloor(s, d) {
  const L = s.life, f = s.floors[d]
  L.floor = d; L.floorTurn = 0; L.mons = []
  L.you.x = f.start[0]; L.you.y = f.start[1]
  L.you.burn = 0; L.you.burnSrc = null; L.you.burnItem = null
  for (const id of L.you.items) refill(s, id)
  const heir = curHeir(s)
  heir.deepest = Math.max(heir.deepest, d)
  const taken = new Set(s.nemeses.filter(n => n.floor === d && n.spawn != null).map(n => n.spawn))
  f.spawns.forEach((sp, i) => {
    if (taken.has(i)) return
    L.mons.push(makeMon(s, sp.kind, sp.x, sp.y, i, null))
  })
  for (const nem of s.nemeses) {
    if (nem.floor !== d || nem.status !== 'waiting') continue
    // a nemesis stands where it killed; if something is there now, the nearest free tile
    let [x, y] = [nem.x, nem.y]
    if (occupied(s, x, y)) {
      const dm = distMap(f.tiles, x, y); let bj = -1
      for (let j = 0; j < N; j++) if (dm[j] < Infinity && !occupied(s, j % W, (j / W) | 0) && (bj < 0 || dm[j] < dm[bj])) bj = j
      x = bj % W; y = (bj / W) | 0
    }
    const m = makeMon(s, nem.kind, x, y, nem.spawn, nem.id)
    m.maxHp = nem.maxHp; m.hp = Math.min(nem.maxHp, nem.hp + PARAMS.nemRegen)
    m.items = nem.items; nem.items = []
    for (const id of m.items) refill(s, id)
    L.mons.push(m)
  }
  if (!s.probe) {
    const here = s.nemeses.filter(n => n.floor === d && n.status === 'waiting')
    for (const nem of here) log(s, `${nemName(nem)} waits on this floor${nemHolds(s, nem)}.`)
    s.events.push({ type: 'floor', floor: d, nemeses: here.map(n => n.id) })
  }
}

function makeMon(s, kind, x, y, spawn, nem) {
  const c = CREATURES[kind]
  return { id: 'm' + s.life.nextMid++, kind, x, y, hp: c.hp, maxHp: c.hp, atk: c.atk, items: [], burn: 0, burnSrc: null, burnItem: null, awake: false, spawn, nem }
}
function refill(s, id) { const t = ITEMS[s.items[id].type].trick; s.items[id].charges = t ? t.charges : 0 }

// The life on this floor ends (stairs or death): nemeses keep their items, ordinary
// creatures leave whatever they picked up where they stand.
function flushFloor(s) {
  const L = s.life
  for (const m of L.mons) {
    if (m.nem != null) { s.nemeses[m.nem].items = m.items; s.nemeses[m.nem].hp = m.hp }
    else for (const id of m.items) s.ground.push({ id, floor: L.floor, x: m.x, y: m.y })
    m.items = []
  }
  L.mons = []
}

// ---------- queries ----------
export const monAt = (s, x, y) => s.life.mons.find(m => m.x === x && m.y === y)
const occupied = (s, x, y) => !!monAt(s, x, y) || (s.life.you.x === x && s.life.you.y === y)
const actorAt = (s, x, y) => (s.life.you.x === x && s.life.you.y === y ? s.life.you : monAt(s, x, y))
export const groundAt = (s, f, x, y) => s.ground.filter(g => g.floor === f && g.x === x && g.y === y)
export const itemType = (s, id) => s.items[id].type
export const itemValue = (s, id) => ITEMS[s.items[id].type].value
export function strikeDamage(s, a) {
  let b = 0
  for (const id of a.items) b = Math.max(b, ITEMS[s.items[id].type].bonus)
  return a.atk + b
}
export function nemName(nem) { return nem.name + (nem.titles.length ? ' ' + nem.titles.join(', ') : '') }
function nemHolds(s, nem) {
  const items = nem.items.length ? nem.items : (s.life ? (s.life.mons.find(m => m.nem === nem.id) || { items: [] }).items : [])
  return items.length ? ' holding ' + items.map(id => ITEMS[s.items[id].type].name).join(' and ') : ''
}
export function nemItems(s, nem) {
  if (nem.items.length) return nem.items
  const m = s.life && s.life.mons.find(m => m.nem === nem.id)
  return m ? m.items : []
}
export function nemMon(s, nem) { return s.life && s.life.mons.find(m => m.nem === nem.id) }

// Tiles along direction d from (x, y), at most `range`, stopping at walls.
export function lineTiles(tiles, x, y, d, range) {
  const out = []
  let cx = x, cy = y
  for (let k = 1; k <= range; k++) {
    if (!canStep(tiles, cx, cy, d)) break
    cx += DIRS[d][0]; cy += DIRS[d][1]
    out.push([cx, cy])
  }
  return out
}
const lineTrick = id => { const t = ITEMS[id].trick; return t && t.range ? t : null }

// ---------- creature intent (also the preview) ----------
// A creature decides from the board as it is at the start of the creatures' phase:
//   1 asleep and you are farther than wakeRange: nothing.
//   2 at half health or less with a drink in hand: drinks.
//   3 next to you: strikes your tile.
//   4 you are on a clear line 2-4 tiles away and it holds a line trick with charges: uses
//     its most valuable such item on you.
//   5 otherwise it walks one step toward you (a brute only on even floor turns).
export function intentOf(s, m) {
  const L = s.life, you = L.you, tiles = s.floors[L.floor].tiles
  if (!m.awake && cheb(m.x, m.y, you.x, you.y) > PARAMS.wakeRange) return { type: 'sleep' }
  const heal = m.items.find(id => ITEMS[s.items[id].type].trick?.kind === 'heal' && s.items[id].charges > 0)
  if (heal != null && m.hp * 2 <= m.maxHp) return { type: 'drink', item: heal }
  const zone = zoneOf(s, m)
  const z = zone.find(t => t.x === you.x && t.y === you.y)
  if (z) return z.how === 'strike' || z.how === 'lunge' ? { type: z.how, x: you.x, y: you.y } : { type: 'trick', item: z.item, d: z.d }
  if (CREATURES[m.kind].slow && L.floorTurn % 2 === 1) return { type: 'rest' }
  return { type: 'move' }
}

// Every tile a creature will hurt if you are standing on it when it acts, and how.
export function zoneOf(s, m) {
  const L = s.life, tiles = s.floors[L.floor].tiles, out = []
  const heal = m.items.find(id => ITEMS[s.items[id].type].trick?.kind === 'heal' && s.items[id].charges > 0)
  if (heal != null && m.hp * 2 <= m.maxHp) return out
  const sd = strikeDamage(s, m)
  for (let d = 0; d < 8; d++) if (canStep(tiles, m.x, m.y, d)) out.push({ x: m.x + DIRS[d][0], y: m.y + DIRS[d][1], how: 'strike', dmg: sd })
  if (CREATURES[m.kind].lunge) {
    for (let y = m.y - 2; y <= m.y + 2; y++) for (let x = m.x - 2; x <= m.x + 2; x++) {
      if (cheb(x, y, m.x, m.y) !== 2 || !open(tiles, x, y)) continue
      if (lungeVia(s, m, x, y)) out.push({ x, y, how: 'lunge', dmg: sd })
    }
  }
  const tricks = m.items.filter(id => lineTrick(s.items[id].type) && s.items[id].charges > 0)
    .sort((a, b) => itemValue(s, b) - itemValue(s, a))
  for (const id of tricks) {
    const t = lineTrick(s.items[id].type)
    for (let d = 0; d < 8; d++) {
      const line = lineTiles(tiles, m.x, m.y, d, t.range)
      for (let k = 0; k < line.length; k++) {
        const [x, y] = line[k]
        if (monAt(s, x, y)) break
        if (k === 0) continue
        if (out.some(o => o.x === x && o.y === y)) continue
        out.push({ x, y, how: t.kind, item: id, d, dmg: t.dmg + (t.burn || 0) })
      }
    }
  }
  return out
}

// A lunging creature reaches a tile 2 away through a free tile next to both (first in
// direction order). Returns that tile or null.
export function lungeVia(s, m, x, y) {
  const tiles = s.floors[s.life.floor].tiles
  for (let d = 0; d < 8; d++) {
    if (!canStep(tiles, m.x, m.y, d)) continue
    const mx = m.x + DIRS[d][0], my = m.y + DIRS[d][1]
    if (cheb(mx, my, x, y) !== 1 || monAt(s, mx, my)) continue
    if (!canStep(tiles, mx, my, dirTo(mx, my, x, y))) continue
    return [mx, my]
  }
  return null
}

// Damage you would take on each tile if you ended your turn there now (burning not included).
export function threatMap(s) {
  const th = new Array(N).fill(0)
  for (const m of s.life.mons) {
    if (!m.awake && 0) continue
    for (const z of zoneOf(s, m)) th[idx(z.x, z.y)] += z.dmg
  }
  return th
}

// ---------- the shared actor interface ----------
// strike(): a bump. useTrick(): an item's trick. Both are used by heirs and creatures alike.
function strike(s, a, t) {
  const dmg = strikeDamage(s, a)
  // the item whose bonus counted (bonuses do not stack: the best one applies)
  const bonusItems = a.items.filter(id => ITEMS[s.items[id].type].bonus > 0).sort((x, y) => itemValue(s, y) - itemValue(s, x)).slice(0, 1)
  log(s, `${who(s, a)} ${a.id === 'you' ? 'strike' : 'strikes'} ${who(s, t)} for ${dmg}.`)
  hurt(s, t, dmg, a.id, { kind: 'strike', items: bonusItems })
}

export function useTrick(s, a, id, d) {
  const it = s.items[id], def = ITEMS[it.type], t = def.trick
  if (!t || it.charges <= 0) return false
  it.charges--
  if (t.kind === 'heal') {
    const before = a.hp
    a.hp = Math.min(a.maxHp, a.hp + t.amount)
    log(s, `${who(s, a)} ${a.id === 'you' ? 'drink' : 'drinks'} the ${def.name} (+${a.hp - before}).`)
    return true
  }
  const tiles = s.floors[s.life.floor].tiles
  const line = lineTiles(tiles, a.x, a.y, d, t.range)
  let target = null
  for (const [x, y] of line) { const o = actorAt(s, x, y); if (o) { target = o; break } }
  if (!target) { log(s, `${who(s, a)} ${a.id === 'you' ? t.verb : verbS(t.verb)} at nothing.`); return true }
  const how = { kind: 'trick', items: [id], trick: t.kind }
  if (t.kind === 'pull') {
    const nx = a.x + DIRS[d][0], ny = a.y + DIRS[d][1]
    if (!(target.x === nx && target.y === ny)) { target.x = nx; target.y = ny }
    log(s, `${who(s, a)} ${a.id === 'you' ? 'pull' : 'pulls'} ${who(s, target)} in with the ${def.name}.`)
  } else {
    log(s, `${who(s, a)} ${a.id === 'you' ? t.verb : verbS(t.verb)} at ${who(s, target)} with the ${def.name}.`)
  }
  if (t.burn) { target.burn = Math.max(target.burn, t.burn); target.burnSrc = a.id; target.burnItem = id }
  hurt(s, target, t.dmg, a.id, how)
  return true
}
const verbS = v => v.replace(/^(\w+)/, w => w + 's')

function who(s, a) {
  if (a.id === 'you') return 'you'
  if (a.nem != null) return s.nemeses[a.nem].name
  return 'the ' + CREATURES[a.kind].name
}
function log(s, text) {
  const L = s.life
  if (!L || s.probe) return
  L.log.push({ t: s.turn, text: text[0].toUpperCase() + text.slice(1) })
  if (L.log.length > 12) L.log.shift()
}

function hurt(s, t, n, src, how) {
  t.hp -= n
  if (t.hp > 0) return
  t.hp = 0
  if (t.id === 'you') heirDies(s, src, how)
  else monDies(s, t, src)
}

function monDies(s, m, src) {
  const L = s.life
  L.mons = L.mons.filter(o => o !== m)
  for (const id of m.items) s.ground.push({ id, floor: L.floor, x: m.x, y: m.y })
  m.items = []
  log(s, `${who(s, m)[0].toUpperCase() + who(s, m).slice(1)} dies.`)
  if (m.nem != null) {
    const nem = s.nemeses[m.nem], heir = curHeir(s)
    nem.status = 'avenged'
    nem.avengedBy = src === 'you' ? heir.name : null
    nem.endedTurn = s.turn
    if (src === 'you') heir.avenged.push(nem.id)
    s.events.push({ type: 'avenged', nem: nem.id })
  }
}

function heirDies(s, srcId, how) {
  const L = s.life, you = L.you, heir = curHeir(s)
  if (s.probe) { s.status = 'dead'; return }
  let killer = srcId ? L.mons.find(m => m.id === srcId) : null
  const usedItems = how.kind === 'burn' ? [you.burnItem] : (how.items || [])
  const items = you.items.slice()
  you.items = []
  let best = null
  for (const id of items) if (best == null || itemValue(s, id) > itemValue(s, best)) best = id
  heir.status = 'dead'
  heir.floorDied = L.floor
  heir.diedAt = [you.x, you.y]
  // what would have saved you, from the last turn's facts
  const last = L.last || {}
  let saved
  if (last.healReady) saved = `Drinking your ${last.healReady} on your last turn (+4 health) would have kept you alive.`
  else if (last.threatened && last.safeTile) saved = `On your last turn a tile next to you had no red on it: stepping there would have kept you alive.`
  else if (killer && killer.nem != null) saved = `Going around ${s.nemeses[killer.nem].name} to the stairs, or meeting it with more health, would have.`
  else if (last.stepIn) saved = `You stepped into its reach. Waiting for it to come to you gives you the first strike.`
  else saved = `Fighting with more health in hand, or one creature at a time, would have.`
  let nem = null, armed = false, armedBig = false, heldStolen = false
  if (killer) {
    const wasNem = killer.nem != null
    if (wasNem) {
      const prev = s.nemeses[killer.nem]
      const stolen = new Set(prev.deeds.map(d => d.tookId).filter(x => x != null))
      heldStolen = killer.items.some(id => stolen.has(id))
    }
    // armed by the family: the blow came from an item some heir once carried
    armed = usedItems.some(id => id != null && s.items[id].fam && killer.items.includes(id))
    armedBig = usedItems.some(id => id != null && s.items[id].fam && killer.items.includes(id) && s.items[id].type !== 'knife')
    nem = promote(s, killer, best, heir, how)
  }
  for (const id of items) if (!(nem && id === best)) s.ground.push({ id, floor: L.floor, x: you.x, y: you.y })
  s.corpses.push({ heir: heir.n, floor: L.floor, x: you.x, y: you.y, epitaph: '' })
  const kname = killer ? (nem ? nemName(nem) : who(s, killer)) : 'the burns'
  const withWhat = how.kind === 'trick' ? ` with the ${ITEMS[s.items[how.items[0]].type].name}` : how.kind === 'burn' ? ' by burning' : ''
  heir.killedBy = nem ? nem.id : null
  heir.took = nem && best != null ? s.items[best].type : null
  s.lastDeath = {
    heir: heir.n, floor: L.floor, killer: nem ? nem.id : null, killerKind: killer ? killer.kind : null,
    how: how.kind === 'trick' ? s.items[how.items[0]].type : how.kind,
    line: `${kname[0].toUpperCase() + kname.slice(1)} killed ${heir.name} on floor ${L.floor + 1}${withWhat}.` +
      (nem && best != null ? ` It took the ${ITEMS[s.items[best].type].name}.` : '') +
      (items.length > (nem && best != null ? 1 : 0) ? ' The rest lies on the body.' : ''),
    saved, log: L.log.slice(-5).map(e => e.text), armed, heldStolen, wasNem: !!(killer && nem && nem.deeds.length > 1),
  }
  s.deathLog.push({ heir: heir.n, floor: L.floor, kind: killer ? killer.kind : 'burn', how: s.lastDeath.how, nem: nem ? nem.id : null, wasNem: s.lastDeath.wasNem, armed, armedBig, heldStolen })
  flushFloor(s)
  s.status = 'dead'
  s.events.push({ type: 'death', heir: heir.n })
}

// The killer is promoted: a name the first time, a title from the manner of the kill
// (+1 health per title, at most titleCap), and the most valuable thing the heir carried.
function promote(s, m, best, heir, how) {
  let nem
  if (m.nem == null) {
    nem = { id: s.nemeses.length, name: genName(s), kind: m.kind, floor: s.life.floor, x: m.x, y: m.y, maxHp: CREATURES[m.kind].hp, titles: [], items: [], deeds: [], status: 'waiting', spawn: m.spawn, avengedBy: null, bornTurn: s.turn }
    s.nemeses.push(nem)
    m.nem = nem.id
  } else nem = s.nemeses[m.nem]
  nem.x = m.x; nem.y = m.y
  const via = how.kind === 'strike' ? (how.items.length ? how.items.map(id => s.items[id].type).sort((a, b) => ITEMS[b].value - ITEMS[a].value)[0] : null)
    : how.kind === 'burn' ? 'spear' : s.items[how.items[0]].type
  const title = via && how.kind !== 'strike' ? ITEMS[via].title : CREATURES[m.kind].title
  // a new title: +1 health, at most titleCap titles. A kill does not heal its other wounds.
  if (!nem.titles.includes(title) && nem.titles.length < PARAMS.titleCap) { nem.titles.push(title); nem.maxHp++; m.hp++ }
  nem.deeds.push({ heir: heir.name, heirN: heir.n, floor: s.life.floor, took: best != null ? s.items[best].type : null, tookId: best, how: how.kind === 'strike' ? 'strike' : via, turn: s.turn })
  if (best != null) {
    m.items.push(best)
    s.items[best].heldBy.push(nem.name)
    if (m.items.length > PARAMS.slots) {
      let lo = m.items[0]; for (const id of m.items) if (itemValue(s, id) < itemValue(s, lo)) lo = id
      m.items = m.items.filter(id => id !== lo)
      s.ground.push({ id: lo, floor: s.life.floor, x: m.x, y: m.y })
    }
  }
  m.maxHp = nem.maxHp; nem.hp = m.hp
  s.events.push({ type: 'promote', nem: nem.id })
  return nem
}

function genName(s) {
  const used = new Set(s.nemeses.map(n => n.name))
  for (let k = 0; k < 20; k++) {
    const r = makeRng(hashSeed(s.seed + '|name|' + s.nameCount++))
    const nm = r() < 0.7 ? pick(r, PLAIN) : pick(r, SYL1) + pick(r, SYL2)
    if (!used.has(nm)) return nm
  }
  return 'Nameless ' + s.nemeses.length
}

// ---------- actions ----------
export function legalActions(s) {
  if (s.status === 'dead') return [{ type: 'next' }]
  if (s.status !== 'play') return []
  const L = s.life, you = L.you, tiles = s.floors[L.floor].tiles, out = []
  for (let d = 0; d < 8; d++) if (canStep(tiles, you.x, you.y, d)) out.push({ type: 'move', d })
  out.push({ type: 'wait' })
  you.items.forEach((id, slot) => {
    const it = s.items[id], t = ITEMS[it.type].trick
    if (!t || it.charges <= 0) return
    if (t.kind === 'heal') out.push({ type: 'use', slot })
    else for (let d = 0; d < 8; d++) if (canStep(tiles, you.x, you.y, d)) out.push({ type: 'use', slot, d })
  })
  you.items.forEach((id, slot) => out.push({ type: 'drop', slot }))
  if (you.items.length < PARAMS.slots && groundAt(s, L.floor, you.x, you.y).length) out.push({ type: 'take' })
  return out
}
const akey = a => `${a.type}|${a.d ?? ''}|${a.slot ?? ''}`
export function isLegal(s, a) { return legalActions(s).some(b => akey(b) === akey(a)) }

function pickUp(s, a) {
  const L = s.life
  let took = false
  while (a.items.length < PARAMS.slots) {
    const here = groundAt(s, L.floor, a.x, a.y)
    if (!here.length) break
    let g = here[0]; for (const h of here) if (itemValue(s, h.id) > itemValue(s, g.id)) g = h
    s.ground = s.ground.filter(x => x !== g)
    a.items.push(g.id)
    if (a.id === 'you') { s.items[g.id].heldBy.push(curHeir(s).name); s.items[g.id].fam = true }
    log(s, `${who(s, a)[0].toUpperCase() + who(s, a).slice(1)} ${a.id === 'you' ? 'pick' : 'picks'} up the ${ITEMS[s.items[g.id].type].name}.`)
    took = true
  }
  return took
}

// step(state, action): returns the next state. Pass inPlace=true to mutate (probe/bots).
export function step(s0, a, inPlace = false) {
  const s = inPlace ? s0 : structuredClone(s0)
  s.events = []
  if (s.status === 'dead') {
    if (a.type === 'next') nextHeir(s, a.epitaph)
    return s
  }
  if (s.status !== 'play') return s
  const L = s.life, you = L.you, f = s.floors[L.floor], heir = curHeir(s)
  // facts about the turn before acting, for the death card
  const th = threatMap(s)
  const safeTile = DIRS.some((_, d) => canStep(f.tiles, you.x, you.y, d) && !monAt(s, you.x + DIRS[d][0], you.y + DIRS[d][1]) && th[idx(you.x + DIRS[d][0], you.y + DIRS[d][1])] === 0)
  const healId = you.items.find(id => ITEMS[s.items[id].type].trick?.kind === 'heal' && s.items[id].charges > 0)
  L.last = { threatened: th[idx(you.x, you.y)] > 0, safeTile, healReady: healId != null && a.type !== 'use' ? ITEMS[s.items[healId].type].name : null, stepIn: false }
  if (a.type === 'move') {
    const nx = you.x + DIRS[a.d][0], ny = you.y + DIRS[a.d][1]
    const m = monAt(s, nx, ny)
    if (m) strike(s, you, m)
    else {
      L.last.stepIn = th[idx(nx, ny)] > 0 && th[idx(you.x, you.y)] === 0
      you.x = nx; you.y = ny
      if (f.tiles[idx(nx, ny)] === '>') { descend(s); return s }
      pickUp(s, you)
    }
  } else if (a.type === 'use') {
    useTrick(s, you, you.items[a.slot], a.d)
  } else if (a.type === 'drop') {
    const id = you.items[a.slot]
    you.items.splice(a.slot, 1)
    s.ground.push({ id, floor: L.floor, x: you.x, y: you.y })
    log(s, `You put down the ${ITEMS[s.items[id].type].name}. It stays here for any heir.`)
  } else if (a.type === 'take') {
    pickUp(s, you)
  } else if (a.type !== 'wait') throw new Error('unknown action ' + a.type)
  if (s.status === 'play') creaturesAct(s)
  if (s.status === 'play') {
    s.turn++; L.floorTurn++; heir.turns++
    const k = L.floorTurn - PARAMS.draughtTurns
    if (k >= 0 && k % PARAMS.wanderEvery === 0) spawnWanderer(s)
  } else if (s.status === 'dead') { s.turn++; heir.turns++ }
  return s
}

function creaturesAct(s) {
  const L = s.life, you = L.you, f = s.floors[L.floor]
  // burning ticks first
  for (const a of [you, ...L.mons]) {
    if (a.burn > 0 && a.hp > 0) {
      a.burn--
      log(s, `${who(s, a)[0].toUpperCase() + who(s, a).slice(1)} ${a.id === 'you' ? 'burn' : 'burns'} for 1.`)
      hurt(s, a, 1, a.burnSrc, { kind: 'burn', items: [a.burnItem] })
      if (s.status !== 'play') return
    }
  }
  const plans = L.mons.map(m => [m, intentOf(s, m)])
  const dm = distMap(f.tiles, you.x, you.y)
  for (const [m, it] of plans) {
    if (!L.mons.includes(m)) continue
    if (it.type !== 'sleep') m.awake = true
    if (it.type === 'drink') useTrick(s, m, it.item, null)
    else if (it.type === 'strike') { if (you.x === it.x && you.y === it.y) strike(s, m, you); else log(s, `${who(s, m)[0].toUpperCase() + who(s, m).slice(1)} strikes at nothing.`) }
    else if (it.type === 'lunge') {
      const via = you.x === it.x && you.y === it.y ? lungeVia(s, m, you.x, you.y) : null
      if (via) { m.x = via[0]; m.y = via[1]; strike(s, m, you) } else log(s, `${who(s, m)[0].toUpperCase() + who(s, m).slice(1)} lunges at nothing.`)
    }
    else if (it.type === 'trick') useTrick(s, m, it.item, it.d)
    else if (it.type === 'move') {
      let best = -1, bd = dm[idx(m.x, m.y)]
      for (let d = 0; d < 8; d++) {
        if (!canStep(f.tiles, m.x, m.y, d)) continue
        const nx = m.x + DIRS[d][0], ny = m.y + DIRS[d][1]
        if (occupied(s, nx, ny)) continue
        if (dm[idx(nx, ny)] < bd) { bd = dm[idx(nx, ny)]; best = d }
      }
      if (best >= 0) { m.x += DIRS[best][0]; m.y += DIRS[best][1] }
      if (CREATURES[m.kind].grabs) pickUp(s, m)
    }
    if (s.status !== 'play') return
  }
}

function spawnWanderer(s) {
  const L = s.life, f = s.floors[L.floor]
  const dm = distMap(f.tiles, L.you.x, L.you.y)
  let bj = -1
  for (let j = 0; j < N; j++) {
    if (dm[j] === Infinity || f.tiles[j] === '>' || occupied(s, j % W, (j / W) | 0)) continue
    if (bj < 0 || dm[j] > dm[bj]) bj = j
  }
  if (bj < 0) return
  const m = makeMon(s, 'rat', bj % W, (bj / W) | 0, null, null)
  m.awake = true; m.wanderer = true
  L.mons.push(m)
  log(s, 'The draught rises: a rat comes out of the dark.')
}
export function wandererIn(s) {
  const k = s.life.floorTurn - PARAMS.draughtTurns
  if (k < 0) return -k
  return (PARAMS.wanderEvery - (k % PARAMS.wanderEvery)) % PARAMS.wanderEvery || PARAMS.wanderEvery
}

function descend(s) {
  const L = s.life, heir = curHeir(s)
  s.turn++; heir.turns++
  flushFloor(s)
  if (s.probe || L.floor === PARAMS.floors - 1) {
    heir.status = 'won'; heir.won = true; s.status = 'won'
    if (!s.probe) {
      log(s, `${heir.name} climbs out of the bottom of the well.`)
      s.events.push({ type: 'won' })
    }
    return
  }
  L.you.hp = Math.min(L.you.maxHp, L.you.hp + PARAMS.descendHeal)
  log(s, `Down to floor ${L.floor + 2}.`)
  enterFloor(s, L.floor + 1)
}

function nextHeir(s, epitaph) {
  const heir = curHeir(s)
  const c = s.corpses.find(c => c.heir === heir.n)
  const text = String(epitaph || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 48)
  heir.epitaph = text; if (c) c.epitaph = text
  if (s.heirs.length >= PARAMS.heirs) { s.status = 'lost'; s.life = null; return }
  startHeir(s)
}

// ---------- invariants (used by the fuzz) ----------
export function checkInvariants(s) {
  const where = new Map()
  const put = (id, w) => { if (where.has(id)) throw new Error(`item ${id} in two places: ${where.get(id)} and ${w}`); where.set(id, w) }
  for (const g of s.ground) put(g.id, `ground f${g.floor}`)
  for (const n of s.nemeses) for (const id of n.items) put(id, 'nemesis ' + n.name)
  if (s.life && s.status === 'play') {
    const L = s.life, f = s.floors[L.floor]
    for (const id of L.you.items) put(id, 'you')
    const spots = new Set()
    for (const a of [L.you, ...L.mons]) {
      for (const id of a.items) if (a !== L.you) put(id, a.id)
      if (a.items.length > PARAMS.slots) throw new Error('too many items on ' + a.id)
      if (!(a.hp > 0 && a.hp <= a.maxHp)) throw new Error(`bad hp ${a.id} ${a.hp}/${a.maxHp}`)
      if (!inB(a.x, a.y) || f.tiles[idx(a.x, a.y)] === '#') throw new Error('actor in wall ' + a.id)
      const k = idx(a.x, a.y); if (spots.has(k)) throw new Error('two actors on one tile'); spots.add(k)
      if (a.burn < 0) throw new Error('negative burn')
    }
    for (const n of s.nemeses) if (n.status === 'waiting' && n.floor === L.floor && !L.mons.some(m => m.nem === n.id)) throw new Error('nemesis missing from its floor')
  }
  for (const it of s.items) {
    if (it.charges < 0) throw new Error('negative charges')
    if (s.status !== 'play' && s.status !== 'won' && s.status !== 'lost' && s.status !== 'dead') throw new Error('bad status')
    // knives of dead heirs are all somewhere; nothing vanishes
    if (!where.has(it.id) && s.status === 'play') throw new Error(`item ${it.id} (${it.type}) vanished`)
  }
  for (const n of s.nemeses) if (n.titles.length > PARAMS.titleCap) throw new Error('title cap')
  if (s.heirs.length > PARAMS.heirs) throw new Error('too many heirs')
}

// ---------- facts for the interface (no prose beyond templates over state) ----------
const IT = t => ITEMS[t].name
// The short line shown when you meet a nemesis, on the saga panel and on the death card.
export function nemesisFacts(s, nem) {
  const m = nemMon(s, nem)
  const hp = m ? m.hp : Math.min(nem.maxHp, nem.hp + (nem.status === 'waiting' ? PARAMS.nemRegen : 0))
  const [first, ...rest] = nem.deeds
  const deed = d => `killed ${d.heir}${d.took ? ` and took the ${IT(d.took)}` : ''}`
  const items = nemItems(s, nem).map(id => s.items[id].type)
  return {
    name: nemName(nem), kind: CREATURES[nem.kind].name, floor: nem.floor, hp, maxHp: nem.maxHp, status: nem.status,
    origin: `It killed ${first.heir} on floor ${first.floor + 1}${first.took ? ` and took the ${IT(first.took)}` : ''}.`,
    first,
    since: rest.map(deed),
    holds: items.map(t => ({ type: t, name: IT(t), text: ITEMS[t].text, family: true })),
    line: `${nemName(nem)} (${CREATURES[nem.kind].name}, ${hp}/${nem.maxHp} health) ${deed(first)}` +
      (rest.length ? `; since then ${rest.map(deed).join(', ')}` : '') + '.' +
      (items.length ? ` Holds ${items.map(IT).join(' and ')}.` : ''),
    avengedBy: nem.avengedBy,
  }
}
