// The Undecided Keep: canvas renderer and input. All rules live in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')
const sampleC = $('sample'), sctx = sampleC.getContext('2d')
const KEY = 'undecided-keep.'
const store = {
  get(k) { try { return localStorage.getItem(KEY + k) } catch { return null } },
  set(k, v) { try { localStorage.setItem(KEY + k, v) } catch { /* storage unavailable */ } },
}

const COL = {
  bg: '#0f0d12', und: '#17141d', undLine: '#2b2535',
  tile: ['#6a6378', '#3f5866', '#7a5a34', '#7a5a34'],
  glyph: ['#b9b2c8', '#9cc0d2', '#e6c492', '#ff5a4e'],
  red: '#ff5a4e', gold: '#e7c46a', exit: '#6fdc98', ink: '#ece6f2', muted: '#8d859a',
}
const GLY = ['#', '·', ',', 'M']

let seed, state, actions = [], hover = -1, cursor = -1, flash = null, cell = 40, M = 18, dpr = 1

function randomSeed() { return Math.floor(Math.random() * 1e9).toString(36) }
function start(sd) {
  seed = String(sd)
  state = S.newRun(seed)
  actions = []; hover = -1; cursor = -1; flash = null
  const url = new URL(window.location.href)
  url.searchParams.set('seed', seed)
  window.history.replaceState(null, '', url)
  $('status').textContent = ''
  resize(); render()
}

function act(a) {
  if (state.status !== 'play') return
  if (!S.legalActions(state).some(b => b.type === a.type && b.d === a.d)) return
  const before = state
  actions.push(a)
  state = S.step(state, a)
  const dec = state.events.find(e => e.kind === 'decide')
  if (dec) flash = { cell: dec.cell, until: performance.now() + 1800, notes: dec.notes, floor: state.floor }
  report(before, state)
  if (state.floor !== before.floor) { hover = -1; cursor = -1; resize() }
  if (state.status !== 'play') {
    const best = +(store.get('best') || 0)
    if (state.score > best) store.set('best', String(state.score))
  }
  render()
}

// ---------- the status line: what just happened ----------
function report(prev, s) {
  const parts = []
  const cn = i => S.cellName(prev.w, i)
  for (const e of s.events) {
    if (e.kind === 'decide') {
      const not = e.notes.map(n => `${S.TILE_NAMES[n.t]} (${n.why})`).join(', ')
      const paid = e.cost ? `, paid ${e.cost} malice` : ''
      const why = e.tile === S.WALL && e.cost ? `: it makes your way ${e.added} longer` : ''
      parts.push(`<b>Author: ${cn(e.cell)} is ${S.TILE_NAMES[e.tile]}</b>${paid}${why}.${not ? ` Not ${not}.` : ''}`)
    } else if (e.kind === 'strike') parts.push(`<b>You killed the Monster at ${cn(e.cell)}</b> and lost a heart.`)
    else if (e.kind === 'hit') parts.push(`<b>The Monster at ${cn(e.cell)} hit you.</b>`)
    else if (e.kind === 'wait') parts.push('You waited. The Author gained 1 malice.')
    else if (e.kind === 'floor') parts.push(`<b>Floor ${e.floor + 1} cleared</b> (+${e.gained}).`)
  }
  $('status').innerHTML = parts.join(' ')
}

// ---------- the prompt: one line, tied to what to do now ----------
function promptText(s) {
  if (s.status !== 'play') return ''
  const cn = i => S.cellName(s.w, i)
  if (s.floor === 0) {
    const X = 10, P = 17, Q = 24 // D2, D3, D4 on the practice floor
    if (s.tiles[P] === S.WALL) return `The Author walled ${cn(P)}: from the hall it could. The way round is longer than your lamp. Press T to try again.`
    if (s.tiles[X] >= 0) return 'Through. The green ring is the exit: step onto it.'
    if (s.tiles[P] >= 0) return `${cn(X)} now touches Room and Wall, and only Hall fits both. Walk up through it.`
    if (s.tiles[Q] >= 0) return `${cn(Q)} had to be Room. ${cn(P)} now touches Room, and Room never touches Wall, so step up into it.`
    if (s.tiles[s.pos] === S.ROOM) return `Now step into ${cn(Q)} from the room. Touching Room, it can't be a Wall, and 1 malice is too little for a Monster.`
    return `The Author has 1 malice. Step into ${cn(P)} from the hall and it can make it a Wall. Room never touches Wall: go down into the room first.`
  }
  if (s.floorTurn < 4) return `Floor ${s.floor + 1}. ${S.SAMPLES[s.sample].intro}`
  const near = S.threatsAt(s, s.pos)
  if (near.length) return `The Monster at ${cn(near[0])} hits you at the end of this turn if you stay beside it. Step away, or walk into it (1 heart).`
  if (S.route(s).len > s.lamp) return 'Your lamp cannot reach the exit any more.'
  return ''
}

// ---------- layout ----------
function resize() {
  const narrow = window.innerWidth <= 720
  const avail = narrow ? Math.min(window.innerWidth - 20, 520) : 480
  cell = Math.max(24, Math.min(48, Math.floor((avail - M) / Math.max(state.w, 8))))
  dpr = Math.min(2, window.devicePixelRatio || 1)
  const W = M + cell * state.w + 2, H = M + cell * state.h + 2
  board.width = W * dpr; board.height = H * dpr
  board.style.width = W + 'px'; board.style.height = H + 'px'
  const sc = 11
  sampleC.width = 6 * sc * dpr; sampleC.height = 6 * sc * dpr
  sampleC.style.width = 6 * sc + 'px'; sampleC.style.height = 6 * sc + 'px'
}
window.addEventListener('resize', () => { resize(); render() })

// ---------- drawing ----------
const cx = i => M + (i % state.w) * cell
const cy = i => M + ((i / state.w) | 0) * cell

function drawTile(c, x, y, sz, t, alpha = 1) {
  c.globalAlpha = alpha
  c.fillStyle = COL.tile[t]
  c.fillRect(x, y, sz, sz)
  if (t === S.WALL) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, y, sz, sz * 0.18) }
  c.fillStyle = COL.glyph[t]
  c.font = `${t === S.MON ? 700 : 600} ${Math.round(sz * (t === S.HALL ? 0.8 : 0.62))}px ui-monospace, Menlo, Consolas, monospace`
  c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText(GLY[t], x + sz / 2, y + sz * (t === S.ROOM ? 0.42 : 0.54))
  c.globalAlpha = 1
}

// An undecided cell: its still-possible tiles drawn small in a 2x2 grid
// (Wall top-left, Hall top-right, Room bottom-left, Monster bottom-right).
function drawUndecided(i) {
  const x = cx(i), y = cy(i), s = state
  ctx.fillStyle = COL.und; ctx.fillRect(x, y, cell, cell)
  ctx.strokeStyle = COL.undLine; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1)
  const d = s.dom[i], q = (cell - 6) / 2
  for (let t = 0; t < 4; t++) {
    if (!(d & S.bit(t))) continue
    const qx = x + 3 + (t % 2) * q, qy = y + 3 + ((t / 2) | 0) * q
    const affordable = t === S.MON ? s.malice >= S.PARAMS.monsterCost : t === S.WALL ? s.malice >= S.PARAMS.wallCost : true
    drawTile(ctx, qx + 1, qy + 1, q - 2, t, affordable ? 0.9 : 0.35)
  }
  if ((d & S.bit(S.MON)) && s.malice >= S.PARAMS.monsterCost) {
    ctx.strokeStyle = 'rgba(255,90,78,0.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3)
  }
}

function render() {
  const s = state
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, board.width, board.height)
  // coordinates
  ctx.fillStyle = COL.muted; ctx.font = '11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  for (let x = 0; x < s.w; x++) ctx.fillText(String.fromCharCode(65 + x), M + x * cell + cell / 2, M / 2)
  for (let y = 0; y < s.h; y++) ctx.fillText(String(y + 1), M / 2, M + y * cell + cell / 2)
  // cells
  for (let i = 0; i < s.w * s.h; i++) {
    if (s.tiles[i] < 0) drawUndecided(i)
    else { drawTile(ctx, cx(i), cy(i), cell, s.tiles[i]); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeRect(cx(i) + 0.5, cy(i) + 0.5, cell - 1, cell - 1) }
  }
  // cells a monster can hit
  ctx.setLineDash([4, 3]); ctx.strokeStyle = COL.red; ctx.lineWidth = 2
  for (let m = 0; m < s.w * s.h; m++) if (s.tiles[m] === S.MON) for (const j of S.neighbours(s.w, s.h)[m]) {
    if (s.tiles[j] === S.WALL) continue
    ctx.strokeRect(cx(j) + 3, cy(j) + 3, cell - 6, cell - 6)
  }
  ctx.setLineDash([])
  // exit
  ctx.strokeStyle = COL.exit; ctx.lineWidth = 3
  ctx.beginPath(); ctx.arc(cx(s.exit) + cell / 2, cy(s.exit) + cell / 2, cell * 0.36, 0, Math.PI * 2); ctx.stroke()
  // route
  if (s.status === 'play') {
    const r = S.route(s)
    ctx.fillStyle = COL.gold
    for (const j of r.path) { if (j === s.exit) continue; ctx.beginPath(); ctx.arc(cx(j) + cell / 2, cy(j) + cell / 2, Math.max(2, cell * 0.07), 0, Math.PI * 2); ctx.fill() }
  }
  // the player
  const px = cx(s.pos), py = cy(s.pos)
  ctx.fillStyle = 'rgba(255,240,190,0.18)'; ctx.beginPath(); ctx.arc(px + cell / 2, py + cell / 2, cell * 0.48, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#fff3c4'; ctx.font = `700 ${Math.round(cell * 0.66)}px ui-monospace, Menlo, monospace`
  ctx.fillText('@', px + cell / 2, py + cell / 2 + 1)
  // what the Author could have chosen and did not
  const now = performance.now()
  if (flash && flash.floor === s.floor && now < flash.until) {
    const fx = cx(flash.cell), fy = cy(flash.cell), a = Math.min(1, (flash.until - now) / 600)
    ctx.globalAlpha = a
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(fx + 1, fy + 1, cell - 2, cell - 2)
    const q = Math.round(cell * 0.42), n = flash.notes.length
    const bx = Math.min(Math.max(M, fx + cell / 2 - (n * (q + 3)) / 2), M + s.w * cell - n * (q + 3))
    const by = fy > M + cell ? fy - q - 4 : fy + cell + 4
    flash.notes.forEach((nt, k) => {
      const x = bx + k * (q + 3)
      drawTile(ctx, x, by, q, nt.t, a * 0.95)
      ctx.globalAlpha = a
      ctx.strokeStyle = COL.red; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(x, by + q); ctx.lineTo(x + q, by); ctx.stroke()
    })
    ctx.globalAlpha = 1
    requestAnimationFrame(render)
  }
  // inspect outline
  const ins = cursor >= 0 ? cursor : hover
  if (ins >= 0 && ins < s.w * s.h) { ctx.strokeStyle = COL.gold; ctx.lineWidth = 2; ctx.strokeRect(cx(ins) + 1, cy(ins) + 1, cell - 2, cell - 2) }
  renderSide(ins)
  renderHud()
}

function renderSample() {
  const g = S.SAMPLES[state.sample].grid, sc = 11
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) drawTile(sctx, x * sc, y * sc, sc, S.TILE_LETTERS.indexOf(g[y][x]))
}

function renderSide(ins) {
  const s = state
  $('pattern-name').textContent = `Pattern: ${S.SAMPLES[s.sample].name}`
  renderSample()
  const lines = S.ruleLines(s.sample)
  const hot = flash && performance.now() < flash.until && s.tiles[flash.cell] >= 0 ? s.tiles[flash.cell] : -1
  const html = lines.map(l => `<li${l.t === hot ? ' class="hot"' : ''}><span class="sw ${['wall', 'hall', 'room', 'mon'][l.t]}"></span>${l.text}</li>`).join('')
  if ($('rules').innerHTML !== html) $('rules').innerHTML = html
  const author = `<b>Author:</b> ${S.AUTHOR_RULE.replace('The Author decides the cell you step into: ', 'decides the cell you step into: ')} Malice now: <b>${s.malice}</b>.`
  if ($('author').innerHTML !== author) $('author').innerHTML = author
  let txt
  if (ins < 0) txt = 'Hover or tap a dark cell (not decided yet): its small tiles are what it could still become.'
  else {
    const n = S.cellName(s.w, ins)
    if (s.tiles[ins] >= 0) txt = `<b>${n}</b> is ${S.TILE_NAMES[s.tiles[ins]]}${ins === s.exit ? ' (the exit)' : ''}${ins === s.pos ? ' (you)' : ''}.`
    else {
      const can = [0, 1, 2, 3].filter(t => s.dom[ins] & S.bit(t)).map(t => S.TILE_NAMES[t])
      const cannot = [0, 1, 2, 3].filter(t => !(s.dom[ins] & S.bit(t))).map(t => S.TILE_NAMES[t])
      txt = `<b>${n}</b> could still be <b>${can.join(', ')}</b>.${cannot.length ? ` The rules rule out ${cannot.join(', ')}.` : ' Nothing is ruled out yet.'}`
    }
  }
  if ($('inspect').innerHTML !== txt) $('inspect').innerHTML = txt
}

function renderHud() {
  const s = state
  $('floor').textContent = `Floor ${s.floor + 1}/${s.floors}`
  $('lamp').textContent = `Lamp ${s.lamp}`
  $('lamp').classList.toggle('low', s.status === 'play' && S.route(s).len >= s.lamp - 1)
  $('hearts').textContent = `Hearts ${s.hearts}`
  $('malice').textContent = `Malice ${s.malice}`
  $('prompt').textContent = promptText(s)
  $('seed-link').textContent = seed; $('seed-link').href = `?seed=${encodeURIComponent(seed)}`
  $('best').textContent = store.get('best') || '0'
  const card = $('card')
  if (s.status === 'play') { card.hidden = true; return }
  const d = S.describeEnd(s)
  $('card-title').textContent = d.title
  $('card-cause').textContent = d.cause
  $('card-lesson').textContent = s.status === 'dead' && s.floor === 0 ? 'Floor 1 is practice: press T to try it again, and go through the room this time.' : d.lesson
  $('card-score').textContent = `Score ${s.score}`
  $('card-seed').textContent = seed; $('card-seed').href = `?seed=${encodeURIComponent(seed)}`
  card.hidden = false
}

// ---------- input ----------
const KEYDIR = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  if (ev.code in KEYDIR) {
    ev.preventDefault()
    const d = KEYDIR[ev.code]
    if (ev.shiftKey) { // move the inspect cursor
      const from = cursor >= 0 ? cursor : state.pos
      const x = (from % state.w) + S.DIRS[d][0], y = ((from / state.w) | 0) + S.DIRS[d][1]
      if (x >= 0 && y >= 0 && x < state.w && y < state.h) cursor = y * state.w + x
      render(); return
    }
    cursor = -1
    act({ type: 'move', d })
  } else if (ev.code === 'Space' || ev.code === 'Period') { ev.preventDefault(); cursor = -1; act({ type: 'wait' }) }
  else if (ev.code === 'KeyR') start(randomSeed())
  else if (ev.code === 'KeyT') start(seed)
  else if (ev.code === 'Escape') { cursor = -1; render() }
})
function cellAt(ev) {
  const r = board.getBoundingClientRect()
  const sx = (ev.clientX - r.left) * (board.width / dpr) / r.width, sy = (ev.clientY - r.top) * (board.height / dpr) / r.height
  const x = Math.floor((sx - M) / cell), y = Math.floor((sy - M) / cell)
  return x >= 0 && y >= 0 && x < state.w && y < state.h ? y * state.w + x : -1
}
board.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { const h = cellAt(ev); if (h !== hover) { hover = h; render() } } })
board.addEventListener('pointerleave', () => { hover = -1; render() })
board.addEventListener('pointerdown', ev => {
  const j = cellAt(ev)
  if (j < 0 || state.status !== 'play') return
  if (j === state.pos) { cursor = -1; act({ type: 'wait' }); return }
  const d = S.dirTo(state.w, state.pos, j)
  if (d >= 0) { cursor = -1; act({ type: 'move', d }); return }
  cursor = j; hover = j; render() // far cell: inspect it
})
$('wait-btn').addEventListener('click', () => act({ type: 'wait' }))
$('new-btn').addEventListener('click', () => start(randomSeed()))
$('retry-btn').addEventListener('click', () => start(seed))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed))

// read-only hook for tests
window.undecidedKeep = Object.freeze({
  state: () => JSON.parse(JSON.stringify(state)),
  get seed() { return seed },
  actions: () => actions.slice(),
})

start(new URLSearchParams(window.location.search).get('seed') || randomSeed())
