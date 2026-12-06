// Procession: canvas renderer, input and saved runs. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')
const HUES = ['#5aa9ff', '#5fd38d', '#ffa24c', '#ff6fb5', '#b18cff', '#3fd6d0', '#e6e35a', '#ff8a7a']
const hue = run => HUES[(run - 1) % HUES.length]

// ---------- seed and saved runs ----------
const url = new URL(location.href)
let seed = url.searchParams.get('seed')
if (!seed) { seed = newSeed(); url.searchParams.set('seed', seed); history.replaceState(null, '', url) }
function newSeed() { return Math.random().toString(36).slice(2, 8) }

const KEY = s => `procession.hall.${s}`
const INDEX = 'procession.halls'
const MAX_HALLS = 12, MAX_BYTES = 24000
function load(s) {
  try { const v = JSON.parse(localStorage.getItem(KEY(s)) || 'null'); if (v && Array.isArray(v.runs)) return v } catch (e) { /* bad save */ }
  return { runs: [], cleared: null, invites: [] }
}
function save() {
  try {
    const data = JSON.stringify(cycle)
    if (data.length > MAX_BYTES) return // never happens with a 6-run cap; refuse rather than bloat storage
    localStorage.setItem(KEY(seed), data)
    let idx = JSON.parse(localStorage.getItem(INDEX) || '[]').filter(x => x !== seed)
    idx.unshift(seed)
    for (const old of idx.slice(MAX_HALLS)) localStorage.removeItem(KEY(old))
    localStorage.setItem(INDEX, JSON.stringify(idx.slice(0, MAX_HALLS)))
  } catch (e) { /* storage full or blocked: the game still plays */ }
}

let hall, cycle, state, armed = null, hover = -1, lastFrame = null
function startHall(s, fresh) {
  seed = s
  url.searchParams.set('seed', seed); history.replaceState(null, '', url)
  hall = S.makeHall(seed)
  cycle = fresh ? { runs: [], cleared: null, invites: [] } : load(seed)
  if (fresh) save()
  startRun()
}
function startRun() {
  armed = null
  const inv = (cycle.invites || []).filter(i => i < cycle.runs.length)
  state = S.newRun(hall, cycle.runs, inv)
  lastFrame = null
  render()
}
const over = () => cycle.cleared != null || cycle.runs.length >= S.PARAMS.runs

// ---------- acting ----------
function act(a) {
  if (state.status !== 'play') return
  if (a.type === 'end') {
    if (armed !== 'end') { armed = 'end'; render(); return }
  }
  armed = null
  if (!S.isLegal(state, a)) return
  lastFrame = state
  state = S.step(state, a)
  if (state.status !== 'play') {
    cycle.runs.push(S.runRecord(state))
    if (state.status === 'won') cycle.cleared = state.run
    save()
  }
  render()
}
function dirAct(d) {
  const a = S.legalActions(state).find(x => x.d === d && x.type !== 'end')
  if (a) act(a)
}
function toggleInvite(i) {
  if (state.status !== 'play' || state.turn > 0 || i >= cycle.runs.length) return
  let inv = (cycle.invites || []).filter(x => x < cycle.runs.length)
  if (inv.includes(i)) inv = inv.filter(x => x !== i)
  else { if (inv.length >= S.PARAMS.maxEchoes) inv.shift(); inv.push(i) }
  cycle.invites = inv.sort((a, b) => a - b)
  save()
  startRun()
}
function nextRun() {
  if (state.status === 'play' || over()) return
  startRun()
}
function clearHall() {
  if (armed !== 'clear') { armed = 'clear'; render(); return }
  startHall(seed, true)
}
function newHall() { startHall(newSeed(), true) }

// ---------- keyboard ----------
const KEYDIR = {
  ArrowUp: 0, w: 0, W: 0, k: 0, ArrowRight: 2, d: 2, D: 2, l: 2, ArrowDown: 4, s: 4, S: 4, j: 4, ArrowLeft: 6, a: 6, A: 6, h: 6,
  e: 1, E: 1, u: 1, q: 7, Q: 7, y: 7, z: 5, Z: 5, b: 5,
}
addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  const k = ev.key
  if (k === 'n' || k === 'N') { newHall(); ev.preventDefault(); return }
  if (k === 'C') { clearHall(); ev.preventDefault(); return }
  if (k === 'c' && (state.status !== 'play')) { clearHall(); ev.preventDefault(); return }
  if (k === 'Enter' || k === 'r' || k === 'R') { nextRun(); ev.preventDefault(); return }
  if (state.status !== 'play') return
  if (/^[1-9]$/.test(k)) { toggleInvite(+k - 1); ev.preventDefault(); return }
  if (k === ' ' || k === '.' || k === '5') { act({ type: 'wait' }); ev.preventDefault(); return }
  if (k === 'x' || k === 'X') { act({ type: 'end' }); ev.preventDefault(); return }
  if (k === 'c') { dirAct(3); ev.preventDefault(); return }
  if (k in KEYDIR && KEYDIR[k] != null) { dirAct(KEYDIR[k]); ev.preventDefault(); return }
  if (k === 'Escape') { armed = null; render() }
})

// ---------- pointer ----------
let T = 30
function tileAt(ev) {
  const r = board.getBoundingClientRect()
  const x = Math.floor((ev.clientX - r.left) / (r.width / S.W)), y = Math.floor((ev.clientY - r.top) / (r.height / S.H))
  return S.inB(x, y) ? S.idx(x, y) : -1
}
board.addEventListener('click', ev => {
  const j = tileAt(ev)
  if (j < 0 || state.status !== 'play') return
  const you = state.bodies[0], [tx, ty] = S.xy(j)
  if (tx === you.x && ty === you.y) { act({ type: 'wait' }); return }
  if (S.cheb(tx, ty, you.x, you.y) === 1) { dirAct(S.DIRS.findIndex(([dx, dy]) => you.x + dx === tx && you.y + dy === ty)); return }
  // farther away: one step along the shortest walk there
  const d = S.bfs(hall.tiles, j, (t, i) => S.walkable(state, i) || t === S.ENTRY)
  let best = null, bd = d[S.idx(you.x, you.y)] < 0 ? Infinity : d[S.idx(you.x, you.y)]
  for (const a of S.legalActions(state)) {
    if (a.type !== 'move') continue
    const i = S.stepTarget(state, a.d)
    if (d[i] >= 0 && d[i] < bd) { bd = d[i]; best = a }
  }
  if (best) act(best)
})
board.addEventListener('mousemove', ev => { const j = tileAt(ev); if (j !== hover) { hover = j; draw() } })
board.addEventListener('mouseleave', () => { hover = -1; draw() })
$('wait-btn').onclick = () => act({ type: 'wait' })
$('end-btn').onclick = () => act({ type: 'end' })
$('clear-btn').onclick = clearHall
$('new-btn').onclick = newHall
$('card-next').onclick = nextRun
$('card-clear').onclick = () => { armed = 'clear'; clearHall() }
$('card-new').onclick = newHall
let hoverRun = -1

// ---------- drawing ----------
function size() {
  const wide = innerWidth > 700
  const availW = wide ? Math.min(innerWidth - 28, 900) * 0.56 : Math.min(innerWidth, 900) - 24
  const availH = wide ? innerHeight - 150 : 10000
  T = Math.max(16, Math.min(34, Math.floor(availW / S.W), Math.floor(availH / S.H)))
  const dpr = devicePixelRatio || 1
  board.width = S.W * T * dpr; board.height = S.H * T * dpr
  board.style.width = S.W * T + 'px'; board.style.height = S.H * T + 'px'
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
addEventListener('resize', () => { size(); draw() })

const C = {
  wall: '#16151c', wallEdge: '#33303f', floor: '#46415a', floor2: '#413c54', grid: 'rgba(0,0,0,0.25)',
  plate: '#8c86a8', port: '#b9b2cf', gate: '#a8723c', bell: '#e2b24f', key: '#ffd65a', you: '#ffffff', hound: '#ff6b5e',
}
function glyph(ch, x, y, color, scale = 0.78, bold = true) {
  ctx.fillStyle = color
  ctx.font = `${bold ? 'bold ' : ''}${Math.round(T * scale)}px ui-monospace, Menlo, Consolas, monospace`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(ch, x * T + T / 2, y * T + T / 2 + 1)
}
function arrow(fx, fy, tx, ty, color, width, alpha = 1) {
  const ax = fx * T + T / 2, ay = fy * T + T / 2, bx = tx * T + T / 2, by = ty * T + T / 2
  const ang = Math.atan2(by - ay, bx - ax), len = Math.hypot(bx - ax, by - ay)
  const sx = ax + Math.cos(ang) * T * 0.3, sy = ay + Math.sin(ang) * T * 0.3
  const ex = ax + Math.cos(ang) * (len - T * 0.18), ey = ay + Math.sin(ang) * (len - T * 0.18)
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke()
  const h = T * 0.2
  ctx.beginPath(); ctx.moveTo(ex, ey)
  ctx.lineTo(ex - Math.cos(ang - 0.5) * h, ey - Math.sin(ang - 0.5) * h)
  ctx.lineTo(ex - Math.cos(ang + 0.5) * h, ey - Math.sin(ang + 0.5) * h)
  ctx.closePath(); ctx.fill(); ctx.restore()
}
function pathLine(pts, color, alpha, width) {
  if (pts.length < 2) return
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.setLineDash([T * 0.18, T * 0.14])
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, p.x * T + T / 2, p.y * T + T / 2)); ctx.stroke(); ctx.restore()
}

function draw() {
  const s = state, t = hall.tiles
  ctx.clearRect(0, 0, S.W * T, S.H * T)
  // tiles
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const i = S.idx(x, y), v = t[i], px = x * T, py = y * T
    ctx.fillStyle = v === S.WALL ? C.wall : (x + y) % 2 ? C.floor : C.floor2
    ctx.fillRect(px, py, T, T)
    if (v === S.WALL) continue
    if (v === S.ENTRY) glyph('<', x, y, '#cfc9e6', 0.7)
    if (v === S.PLATE) {
      const on = s.bodies.some(b => b.alive && b.x === x && b.y === y) || s.hounds.some(h => h.alive && h.x === x && h.y === y)
      ctx.strokeStyle = on ? '#e9e2ff' : C.plate; ctx.lineWidth = 2
      ctx.strokeRect(px + T * 0.14, py + T * 0.14, T * 0.72, T * 0.72)
      if (on) { ctx.fillStyle = 'rgba(200,190,255,0.18)'; ctx.fillRect(px + T * 0.14, py + T * 0.14, T * 0.72, T * 0.72) }
    }
    if (v === S.PORT) {
      ctx.fillStyle = s.portUp ? 'rgba(185,178,207,0.12)' : '#2a2735'; ctx.fillRect(px, py, T, T)
      ctx.strokeStyle = C.port; ctx.lineWidth = 2
      if (s.portUp) { ctx.beginPath(); ctx.moveTo(px + 2, py + 3); ctx.lineTo(px + T - 2, py + 3); ctx.stroke() }
      else for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(px + k * T / 4, py + 2); ctx.lineTo(px + k * T / 4, py + T - 2); ctx.stroke() }
    }
    if (v === S.GATE) {
      if (s.gateOpen) { ctx.strokeStyle = C.gate; ctx.lineWidth = 2; ctx.strokeRect(px + 2, py + 2, T - 4, T - 4) }
      else { ctx.fillStyle = C.gate; ctx.fillRect(px + 2, py + 2, T - 4, T - 4); glyph('+', x, y, '#2a1a0c', 0.8) }
    }
    if (v === S.BELL) {
      ctx.fillStyle = C.bell; ctx.beginPath()
      ctx.moveTo(px + T * 0.22, py + T * 0.78); ctx.quadraticCurveTo(px + T * 0.28, py + T * 0.2, px + T / 2, py + T * 0.18)
      ctx.quadraticCurveTo(px + T * 0.72, py + T * 0.2, px + T * 0.78, py + T * 0.78); ctx.closePath(); ctx.fill()
      ctx.beginPath(); ctx.arc(px + T / 2, py + T * 0.84, T * 0.08, 0, 7); ctx.fill()
    }
  }
  ctx.strokeStyle = C.grid; ctx.lineWidth = 1
  for (let x = 1; x < S.W; x++) { ctx.beginPath(); ctx.moveTo(x * T + 0.5, 0); ctx.lineTo(x * T + 0.5, S.H * T); ctx.stroke() }
  for (let y = 1; y < S.H; y++) { ctx.beginPath(); ctx.moveTo(0, y * T + 0.5); ctx.lineTo(S.W * T, y * T + 0.5); ctx.stroke() }
  // each hound's reach: it notices anything that moves within this many steps
  for (const h of s.hounds) {
    if (!h.alive) continue
    const d = S.houndBfs(s, S.idx(h.x, h.y))
    ctx.fillStyle = 'rgba(255,80,60,0.10)'
    for (let i = 0; i < S.N; i++) if (d[i] > 0 && d[i] <= S.PARAMS.sense) { const [x, y] = S.xy(i); ctx.fillRect(x * T, y * T, T, T) }
  }
  if (s.keyAt >= 0) drawKey(...S.xy(s.keyAt))

  // whole paths: invited echoes before the first move, and any past run under the pointer
  const showPaths = s.status === 'play' && s.turn === 0
  for (const e of s.bodies) if (e.kind === 'echo' && showPaths) pathLine(S.runPath(hall, e.cmds), hue(e.run), 0.55, 2)
  if (hoverRun >= 0 && cycle.runs[hoverRun]) pathLine(S.runPath(hall, cycle.runs[hoverRun].cmds), hue(hoverRun + 1), 0.9, 3)

  // danger: every move that gets you hurt this turn, worked out by the rules themselves
  let waitPrev = null
  if (s.status === 'play') {
    for (const p of S.previewAll(s)) {
      if (p.a.type === 'wait') waitPrev = p.s2
      if (p.a.d == null) continue
      const [tx, ty] = S.xy(S.stepTarget(s, p.a.d))
      if (p.hurt > 0 || p.dies) {
        ctx.fillStyle = p.dies ? 'rgba(255,60,50,0.5)' : 'rgba(255,90,70,0.32)'; ctx.fillRect(tx * T + 1, ty * T + 1, T - 2, T - 2)
        glyph(p.dies ? '✕' : '-' + p.hurt, tx, ty, '#ffd0c8', 0.42)
      }
    }
  }
  // trails of echoes
  for (const e of s.bodies) {
    if (e.kind !== 'echo' || !e.alive) continue
    const path = S.runPath(hall, e.cmds)
    const moves = [...e.cmds.slice(0, e.k)].filter(c => c >= 'a' && c <= 'h').length
    pathLine(path.slice(Math.max(0, moves - 4), moves + 1), hue(e.run), 0.45, 3)
  }
  // echo intentions: next step bold, the two after faint
  if (s.status === 'play') for (const e of s.bodies) {
    if (e.kind !== 'echo' || !e.alive) continue
    const ahead = S.echoAhead(e, 3)
    if (!ahead.length) {
      if (e.stays) ringMark(e.x, e.y, hue(e.run), 'stays')
      else ringMark(e.x, e.y, hue(e.run), 'fades')
    }
    if (ahead[0] && ahead[0].type === 'wait') glyph('z', e.x - 0.32, e.y - 0.32, hue(e.run), 0.36)
    else if (e.held) glyph('!', e.x - 0.32, e.y - 0.32, hue(e.run), 0.4)
    ahead.forEach((p, k) => {
      const a = k === 0 ? 1 : 0.35
      if (p.type === 'move' || p.type === 'open') arrow(p.fx, p.fy, p.x, p.y, hue(e.run), k === 0 ? 3 : 2, a)
      if (p.type === 'attack') { arrow(p.fx, p.fy, p.x, p.y, hue(e.run), k === 0 ? 3 : 2, a); if (k === 0) slash(p.x, p.y, hue(e.run)) }
    })
  }
  // hounds: where each goes if you stand still
  if (waitPrev) waitPrev.hounds.forEach((h2, i) => {
    const h = s.hounds[i]
    if (h.alive && h2.alive && (h2.x !== h.x || h2.y !== h.y)) arrow(h.x, h.y, h2.x, h2.y, C.hound, 3, 0.85)
  })
  // hits this turn
  for (const hit of s.hits) { ctx.strokeStyle = '#ffeb8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hit.x * T + T / 2, hit.y * T + T / 2, T * 0.46, 0, 7); ctx.stroke() }
  // bodies
  for (const h of s.hounds) {
    if (!h.alive) continue
    glyph('h', h.x, h.y, C.hound, 0.85)
    pips(h.x, h.y, h.hp, S.PARAMS.houndHp, C.hound)
    if (h.tgt >= 0) { ctx.fillStyle = C.hound; ctx.beginPath(); ctx.arc(h.x * T + T * 0.86, h.y * T + T * 0.14, T * 0.08, 0, 7); ctx.fill() }
  }
  for (let i = s.bodies.length - 1; i >= 0; i--) {
    const b = s.bodies[i]
    if (!b.alive) continue
    const col = b.kind === 'you' ? C.you : hue(b.run)
    if (b.kind === 'echo') { ctx.save(); ctx.globalAlpha = 0.85 }
    glyph('@', b.x, b.y, col, 0.82)
    if (b.kind === 'echo') { ctx.restore(); glyph(String(b.run), b.x + 0.32, b.y - 0.3, col, 0.36) }
    if (b.key) drawKey(b.x + 0.3, b.y + 0.3, 0.5)
    pips(b.x, b.y, b.hp, S.PARAMS.hp, col)
  }
  if (hover >= 0 && s.status === 'play') { const [hx, hy] = S.xy(hover); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.strokeRect(hx * T + 1.5, hy * T + 1.5, T - 3, T - 3) }
}
function drawKey(x, y, sc = 1) {
  const cx = x * T + T / 2, cy = y * T + T / 2, r = T * 0.13 * sc
  ctx.strokeStyle = C.key; ctx.fillStyle = C.key; ctx.lineWidth = Math.max(1.5, 2 * sc)
  ctx.beginPath(); ctx.arc(cx - r * 1.4, cy, r, 0, 7); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(cx - r * 0.4, cy); ctx.lineTo(cx + r * 2.2, cy); ctx.lineTo(cx + r * 2.2, cy + r); ctx.moveTo(cx + r * 1.4, cy); ctx.lineTo(cx + r * 1.4, cy + r * 0.8); ctx.stroke()
}
function pips(x, y, hp, max, col) {
  for (let k = 0; k < max; k++) {
    ctx.fillStyle = k < hp ? col : 'rgba(255,255,255,0.15)'
    ctx.fillRect(x * T + T * 0.12 + k * T * 0.2, y * T + T * 0.86, T * 0.15, T * 0.08)
  }
}
function slash(x, y, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(x * T + T * 0.25, y * T + T * 0.25); ctx.lineTo(x * T + T * 0.75, y * T + T * 0.75)
  ctx.moveTo(x * T + T * 0.75, y * T + T * 0.25); ctx.lineTo(x * T + T * 0.25, y * T + T * 0.75); ctx.stroke()
}
function ringMark(x, y, col, kind) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.5
  if (kind === 'fades') ctx.setLineDash([3, 3])
  ctx.beginPath(); ctx.arc(x * T + T / 2, y * T + T / 2, T * 0.44, 0, 7); ctx.stroke(); ctx.restore()
}

// ---------- the panel, the prompt, the card ----------
function render() {
  const s = state, you = s.bodies[0]
  $('run').textContent = `Run ${s.run} of ${S.PARAMS.runs}`
  $('hp').textContent = `HP ${Math.max(0, you.hp)}/${S.PARAMS.hp}`
  const lampLeft = S.PARAMS.lamp - s.turn
  $('lamp').textContent = `Lamp ${lampLeft}`
  $('lamp').classList.toggle('low', lampLeft <= 10)
  const carrier = s.bodies.find(b => b.alive && b.key)
  $('key').textContent = s.gateOpen ? 'Gate: open' : you.key ? 'Key: you have it' : carrier ? `Key: echo ${carrier.run} has it` : 'Key: on the floor'
  $('seed-link').textContent = seed; $('seed-link').href = `?seed=${encodeURIComponent(seed)}`
  $('end-btn').classList.toggle('armed', armed === 'end')
  $('end-btn').textContent = armed === 'end' ? 'Press X again to end here' : 'End run here (X)'
  $('clear-btn').classList.toggle('armed', armed === 'clear')
  $('clear-btn').textContent = armed === 'clear' ? 'Press Shift+C again to clear' : "Clear this hall's runs (Shift+C)"
  $('wait-btn').disabled = $('end-btn').disabled = s.status !== 'play'
  const locked = s.status !== 'play' || s.turn > 0
  $('invite-note').textContent = locked && s.status === 'play' ? 'invites are locked once you move' : `invite up to ${S.PARAMS.maxEchoes} before you move`
  // past runs
  const ol = $('runs'); ol.innerHTML = ''
  $('no-runs').hidden = cycle.runs.length > 0
  cycle.runs.forEach((r, i) => {
    const li = document.createElement('li'), b = document.createElement('button')
    const on = s.invites.includes(i)
    b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.dataset.run = i + 1
    b.style.setProperty('--c', hue(i + 1)); b.disabled = locked && !on
    b.innerHTML = `<span class="sw ${on ? '' : 'off'}">${i + 1}</span><span>${S.runSummary(hall, r)}<br><span class="tag">${on ? 'invited' : locked ? '' : `press ${i + 1} to invite`}</span></span>`
    b.onclick = () => toggleInvite(i)
    b.onmouseenter = () => { hoverRun = i; draw() }; b.onmouseleave = () => { hoverRun = -1; draw() }
    li.appendChild(b); ol.appendChild(li)
  })
  $('prompt').textContent = prompt(s)
  // end card
  const card = $('card')
  if (s.status !== 'play') {
    const ex = S.explainEnd(s)
    $('card-title').textContent = ex.title
    $('card-cause').textContent = ex.cause
    let lesson = ex.lesson
    if (s.status !== 'won' && cycle.runs.length >= S.PARAMS.runs) lesson = `That was the last of ${S.PARAMS.runs} runs, so this hall is lost. Start it over (C) or try a new one (N).`
    $('card-lesson').textContent = lesson
    $('card-next').hidden = over()
    card.hidden = false
  } else card.hidden = true
  draw()
}

function prompt(s) {
  const you = s.bodies[0], here = S.idx(you.x, you.y)
  const plateRun = cycle.runs.findIndex(r => r.end === 'ended' && S.idx(r.x, r.y) === hall.plate)
  const plateEcho = s.bodies.find(b => b.kind === 'echo' && b.stays && S.echoEndTile(hall, b.cmds) === hall.plate)
  const decoys = s.bodies.filter(b => b.kind === 'echo' && !(b.stays && S.echoEndTile(hall, b.cmds) === hall.plate))
  const seen = w => s.events.some(e => e.what === w)
  if (s.status !== 'play') return s.status === 'won' ? 'The bell rings. Hall cleared.' : 'This run is over. Its moves are saved: invite it into a later run.'
  if (armed === 'end') return 'Press X again to end this run where you stand. Its echo will walk here and stay. Any other key cancels.'
  if (armed === 'clear') return "Press Shift+C again to forget every run in this hall and start it over."
  if (s.turn === 0 && cycle.runs.length) {
    if (plateRun >= 0 && !plateEcho) return `Run ${plateRun + 1} ended on the plate. Invite it (press ${plateRun + 1} or tap it in the list): its echo walks back there and holds the portcullis up.`
    if (plateEcho && !decoys.length && cycle.runs.length > 1) return 'Invite a run that fought the hound too: its echo charges again and the hound goes for it instead of you.'
    return 'Faint lines: the whole path each invited echo will walk. Move to begin; invites lock once you do.'
  }
  if (!seen('through')) {
    if (here === hall.plate) return 'The portcullis is up while something stands on the plate. Step off and it drops.'
    if (plateEcho && !s.portUp) return `Wait for echo ${plateEcho.run} to reach the plate (Space). Its next step is the arrow in its colour.`
    const lead = decoys.find(e => e.alive && e.k < e.cmds.length)
    if (s.portUp && lead) return `Let echo ${lead.run} lead: it goes in first and the hound chases it, not you, while you stand still (Space).`
    if (s.portUp) return 'The portcullis is up. Go through. Beyond it, a hound bites the nearest thing that moved.'
    if (seen('plate')) return 'You cannot hold the plate and walk through. Stand on the plate and press X twice: next run, that run holds it for you.'
    return 'Ring the bell at the top of the hall. The portcullis ahead is down: try standing on the plate (the square).'
  }
  const h = s.hounds.find(h => h.alive && h.tgt >= 0)
  if (h && h.tgt > 0) return `The hound is chasing echo ${s.bodies[h.tgt].run}. Stand still, or hit the hound while it is busy.`
  if (h && h.tgt === 0) return 'The hound is after you. Standing still (Space) stops it; every move you make within its reach gets bitten.'
  if (s.gateOpen) return 'The gate is open. Walk into the bell to ring it.'
  const carrier = s.bodies.find(b => b.alive && b.key && b.kind === 'echo')
  if (carrier) return `Echo ${carrier.run} has the key and will open the gate if it gets there.`
  if (you.key) return 'You have the key. Walk into the gate to open it. Another hound waits behind it.'
  if (s.hounds.some(h => h.alive) && !decoys.length) return 'The hound runs two steps a turn. Alone you will not beat it, but a run that fights it here is a decoy for the next one.'
  return 'Get the key, open the gate, ring the bell. Red tiles next to you are bites.'
}

// ---------- test hook (read-only) ----------
window.procession = {
  get seed() { return seed },
  state: () => JSON.parse(JSON.stringify({ ...state, hall: undefined })),
  runs: () => JSON.parse(JSON.stringify(cycle.runs)),
  legal: () => S.legalActions(state).map(a => ({ ...a })),
  tile: () => T,
}

size()
startHall(seed, false)
