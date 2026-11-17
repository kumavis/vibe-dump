// Backburn: rendering and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')
const windc = $('windc'), wctx = windc.getContext('2d')

let state, seed, actionLog = [], kindleMode = false, hover = -1, guided = false
let tween = { from: new Map(), t0: 0 }
const TWEEN_MS = 110
let tile = 48, pad = 18, dpr = 1
// set the first time the front passes while you stand on ash your own fire made
const FLAG_KEY = 'backburn.backburned'
const readFlag = () => { try { return localStorage.getItem(FLAG_KEY) === '1' } catch { return false } }
const writeFlag = () => { try { localStorage.setItem(FLAG_KEY, '1') } catch { /* storage unavailable */ } }

// ---------- run lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
// early: meadow 1's front comes sooner. It follows the flag, unless the URL says otherwise,
// so a shared link (seed + front) replays exactly.
function start(newSeed, early) {
  seed = newSeed
  if (early === undefined) early = readFlag()
  guided = !readFlag()
  state = S.newRun(seed, { early })
  actionLog = []
  setKindle(false)
  tween = { from: new Map(), t0: 0 }
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  if (early) url.searchParams.set('front', 'early'); else url.searchParams.delete('front')
  window.history.replaceState(null, '', url)
  $('card').hidden = true
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  updateHud()
}
// the meadow-1 prompt: one line per stage of the hinted line, tied to the board
const ARROW = { east: '→', west: '←', north: '↑', south: '↓' }
function promptText() {
  if (!guided || state.meadow !== 0) return ''
  const st = S.hintStage(state)
  const w = state.m.wind.name
  if (st === 'kindle') return `Light the marked grass downwind of you: press F then ${ARROW[w]} (or Kindle, then tap it). Fire can't burn ash.`
  if (st === 'burning') return 'Let it burn out and don\'t follow it yet: press Space (or Wait) to let a turn pass.'
  if (st === 'enter') return 'Step onto the ash and keep your flock on it.'
  if (st === 'hold') return 'Lead the flock two or three tiles deeper into the ash, then wait (Space) until the front has burned past.'
  if (st === 'road') return 'The burned ground is your road: walk upwind to the gate.'
  return ''
}
function updatePrompt() {
  const t = promptText(), p = $('prompt')
  p.textContent = t
  p.hidden = !t
  p.dataset.stage = t ? S.hintStage(state) : ''
}

// ---------- acting ----------
const entityPositions = s => {
  const m = new Map([['shep', [s.shep.x, s.shep.y]]])
  for (const a of s.sheep) m.set('s' + a.id, [a.x, a.y])
  for (const w of s.wolves) m.set('w' + w.id, [w.x, w.y])
  return m
}
function act(a) {
  if (state.status !== 'play') return
  if (!S.isLegal(state, a)) { say(blockedReason(a)); return }
  const before = state
  state = S.step(state, a)
  actionLog.push(a)
  tween = { from: state.meadow === before.meadow ? entityPositions(before) : new Map(), t0: performance.now() }
  // the lesson is learned once the front passes you while you stand on your own ash
  if (state.status === 'play' && state.meadow === before.meadow && !readFlag()) {
    const i = S.idx(state.shep.x, state.shep.y)
    if (state.tiles[i] === S.ASH && state.origin[i] === 2 && S.frontPassed(state)) writeFlag()
  }
  reportEvents(before)
  setKindle(false)
  updateHud()
}
function blockedReason(a) {
  const x = state.shep.x + S.DIRS[a.d][0], y = state.shep.y + S.DIRS[a.d][1]
  if (!S.inB(x, y)) return 'That is the edge of the meadow.'
  const i = S.idx(x, y), t = state.tiles[i]
  if (state.wolves.some(w => w.x === x && w.y === y)) return 'A wolf is there.'
  if (state.burn[i]) return 'That tile is burning.'
  if (a.type === 'kindle') return t === S.ASH ? 'Ash can\'t burn.' : 'Only grass can be lit.'
  if (t === S.ROCK) return 'Rock.'
  if (t === S.WATER) return 'The stream is too deep.'
  return 'You can\'t do that.'
}
function reportEvents(before) {
  const msgs = []
  for (const e of state.events) {
    if (e.type === 'cleared') msgs.push(`Meadow ${e.meadow + 1} cleared: ${e.banked} sheep banked${e.left ? `, ${e.left} left behind` : ''}.`)
    if (e.type === 'eaten') msgs.push('A wolf took a sheep.')
    if (e.type === 'bite') msgs.push(`Bitten! ${state.hp} HP left.`)
    if (e.type === 'wolfburned') msgs.push('A wolf burned.')
  }
  const burned = state.events.filter(e => e.type === 'burned').length
  if (burned) msgs.push(`${burned} sheep burned.`)
  const joined = state.events.filter(e => e.type === 'join').length
  if (joined && state.meadow === before.meadow) msgs.push(`${joined} stray${joined > 1 ? 's' : ''} joined the flock.`)
  if (msgs.length) say(msgs.join(' '))
}
let toastTimer = 0
function say(msg) {
  const t = $('toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200)
}

// ---------- input ----------
const KEYDIR = {
  ArrowUp: 0, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 6,
  w: 0, e: 1, d: 2, c: 3, s: 4, x: 4, z: 5, a: 6, q: 7,
  k: 0, u: 1, l: 2, n: 3, j: 4, b: 5, h: 6, y: 7,
  8: 0, 9: 1, 6: 2, 3: 3, 2: 4, 1: 5, 4: 6, 7: 7,
}
function dirAction(d, forceKindle) {
  if (forceKindle || kindleMode) return { type: 'kindle', d }
  const x = state.shep.x + S.DIRS[d][0], y = state.shep.y + S.DIRS[d][1]
  const crook = state.sheep.some(a => a.x === x && a.y === y)
  return { type: crook ? 'crook' : 'step', d }
}
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  const key = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key
  if (key === 'r' || (key === 'Enter' && state.status !== 'play')) { start(randomSeed()); ev.preventDefault(); return }
  if (key === 't') { start(seed, state.early); ev.preventDefault(); return }
  if (state.status !== 'play') return
  if (key === 'f') { setKindle(!kindleMode); ev.preventDefault(); return }
  if (key === 'Escape') { setKindle(false); return }
  if (key === ' ' || key === '.' || key === '5') { ev.preventDefault(); act({ type: 'wait' }); return }
  const d = KEYDIR[key]
  if (d === undefined) return
  ev.preventDefault()
  act(dirAction(d, ev.shiftKey))
})
function setKindle(on) {
  kindleMode = on
  $('kindle-btn').setAttribute('aria-pressed', on ? 'true' : 'false')
  if (state) updateStatus()
}
$('kindle-btn').addEventListener('click', () => setKindle(!kindleMode))
$('wait-btn').addEventListener('click', () => act({ type: 'wait' }))
$('new-btn').addEventListener('click', () => start(randomSeed()))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed, state.early))
function tileAt(ev) {
  const r = board.getBoundingClientRect()
  const scale = r.width / (S.W * tile + 2 * pad)
  const x = Math.floor(((ev.clientX - r.left) / scale - pad) / tile)
  const y = Math.floor(((ev.clientY - r.top) / scale - pad) / tile)
  return S.inB(x, y) ? S.idx(x, y) : -1
}
board.addEventListener('pointermove', ev => { hover = tileAt(ev) })
board.addEventListener('pointerleave', () => { hover = -1 })
board.addEventListener('pointerdown', ev => {
  if (state.status !== 'play') return
  const i = tileAt(ev)
  if (i < 0) return
  ev.preventDefault()
  const tx = i % S.W, ty = (i / S.W) | 0
  const dx = Math.sign(tx - state.shep.x), dy = Math.sign(ty - state.shep.y)
  if (!dx && !dy) { setKindle(false); act({ type: 'wait' }); return } // tap yourself to wait
  const d = S.DIRS.findIndex(([a, b]) => a === dx && b === dy)
  if (kindleMode && S.cheb(tx, ty, state.shep.x, state.shep.y) > 1) { setKindle(false); return }
  act(dirAction(d, false))
})

// ---------- layout ----------
function resize() {
  const avail = Math.min(window.innerWidth - 32, 728)
  tile = Math.max(26, Math.min(64, Math.floor(avail / (S.W + 0.9))))
  pad = Math.round(tile * 0.45)
  dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = S.W * tile + 2 * pad, h = S.H * tile + 2 * pad
  board.width = Math.round(w * dpr); board.height = Math.round(h * dpr)
  board.style.width = w + 'px'; board.style.height = h + 'px'
}
window.addEventListener('resize', resize)

// ---------- HUD ----------
function updateHud() {
  const s = state
  $('meadow').textContent = `Meadow ${s.meadow + 1}/${S.MEADOWS} · turn ${s.turn + 1}`
  $('windtxt').textContent = `Wind ${s.m.wind.name}${s.turn % 2 === 0 ? ' + sideways' : ''}`
  const f = s.m.frontTurn - s.turn
  const fr = $('front')
  fr.textContent = f > 1 ? `Front in ${f} turns` : f === 1 ? 'Front next turn' : 'Front is in'
  fr.classList.toggle('now', f <= 1)
  const flock = s.sheep.filter(a => !a.stray).length, strays = s.sheep.length - flock
  $('flock').textContent = `Flock ${flock}${strays ? ` · strays ${strays}` : ''}`
  $('score').textContent = `Banked ${s.totalBanked} · score ${S.score(s)}`
  $('hp').textContent = 'HP ' + '♥'.repeat(Math.max(0, s.hp)) + '♡'.repeat(Math.max(0, S.MAX_HP - s.hp))
  drawWind()
  updateStatus()
  updatePrompt()
  if (s.status !== 'play') showCard()
}
function updateStatus() {
  const s = state
  let msg
  if (s.status !== 'play') msg = ''
  else if (kindleMode) msg = 'Kindle: pick a grass tile next to you (Esc to cancel).'
  else msg = 'Dashed orange tiles catch fire after your move.'
  $('status').textContent = msg
}
function showCard() {
  const d = S.describeEnd(state)
  $('card-title').textContent = d.title
  $('card-cause').textContent = d.cause
  $('card-lesson').textContent = d.lesson
  $('card-score').textContent = `Score ${S.score(state)}`
  $('card-facts').textContent = d.facts
  $('card-seed').textContent = seed
  $('card-seed').href = '?seed=' + encodeURIComponent(seed)
  $('card').hidden = false
}
function drawWind() {
  const c = wctx, w = windc.width
  c.clearRect(0, 0, w, w)
  c.save()
  c.translate(w / 2, w / 2)
  c.rotate(Math.atan2(state.m.wind.dy, state.m.wind.dx))
  c.strokeStyle = '#efe6d6'; c.fillStyle = '#efe6d6'; c.lineWidth = 3; c.lineCap = 'round'
  c.beginPath(); c.moveTo(-10, 0); c.lineTo(6, 0); c.stroke()
  c.beginPath(); c.moveTo(12, 0); c.lineTo(3, -7); c.lineTo(3, 7); c.closePath(); c.fill()
  c.restore()
}

// ---------- drawing ----------
function rngFor(i) { // stable per-tile pseudo-random for grass strokes and stipple
  let a = (i * 2654435761 + (state.meadow + 1) * 97 + S.hashSeed(seed)) >>> 0
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
}
const COL = {
  short: '#4c7a31', shortStroke: ['#79a94a', '#8cbc58', '#5f9139'],
  tall: '#9c7a2c', tallStroke: ['#e3bd55', '#d2a43e', '#f0d277'],
  ash: '#3e3a37', dirt: '#86684a', water: '#2d6a92', rock: '#8b9097',
}
function drawTile(i, t) {
  const s = state
  const x = i % S.W, y = (i / S.W) | 0
  const x0 = pad + x * tile, y0 = pad + y * tile
  const r = rngFor(i)
  const ter = s.tiles[i]
  const sway = Math.sin(t / 700 + x * 0.6 + y * 0.3) * 0.12
  const lean = (s.m.wind.dx * 0.18 + sway) * tile
  if (s.burn[i]) {
    ctx.fillStyle = '#3b170c'; ctx.fillRect(x0, y0, tile, tile)
    const big = s.burn[i] === 2 ? 1 : 0.75
    for (let k = 0; k < 3; k++) {
      const fx = x0 + tile * (0.25 + 0.25 * k + (r() - 0.5) * 0.15)
      const fy = y0 + tile * (0.6 + (r() - 0.5) * 0.2)
      const fl = 0.75 + 0.25 * Math.sin(t / 90 + k * 2.1 + i)
      const rad = tile * 0.42 * big * fl
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy - rad * 0.3, rad)
      g.addColorStop(0, 'rgba(255,240,170,0.95)')
      g.addColorStop(0.35, 'rgba(255,150,40,0.9)')
      g.addColorStop(1, 'rgba(190,40,10,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(fx, fy - rad * 0.2, rad, 0, Math.PI * 2); ctx.fill()
    }
    return
  }
  if (ter === S.SHORT || ter === S.TALL) {
    const tall = ter === S.TALL
    ctx.fillStyle = tall ? COL.tall : COL.short
    ctx.fillRect(x0, y0, tile, tile)
    const n = tall ? 9 : 7, len = tall ? 0.55 : 0.28
    ctx.lineWidth = Math.max(1, tile / 22); ctx.lineCap = 'round'
    for (let k = 0; k < n; k++) {
      const sx = x0 + tile * (0.1 + 0.8 * r()), sy = y0 + tile * (tall ? 0.7 + 0.25 * r() : 0.45 + 0.45 * r())
      const pal = tall ? COL.tallStroke : COL.shortStroke
      ctx.strokeStyle = pal[k % pal.length]
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + lean * len * (0.6 + r() * 0.6), sy - tile * len * (0.7 + 0.3 * r())); ctx.stroke()
    }
  } else if (ter === S.ASH) {
    ctx.fillStyle = COL.ash; ctx.fillRect(x0, y0, tile, tile)
    for (let k = 0; k < 16; k++) {
      ctx.fillStyle = k % 3 ? 'rgba(160,154,148,0.55)' : 'rgba(90,85,80,0.9)'
      ctx.fillRect(x0 + tile * r(), y0 + tile * r(), Math.max(1, tile / 22), Math.max(1, tile / 22))
    }
  } else if (ter === S.WATER) {
    ctx.fillStyle = COL.water; ctx.fillRect(x0, y0, tile, tile)
    ctx.strokeStyle = 'rgba(190,225,245,0.45)'; ctx.lineWidth = Math.max(1, tile / 28)
    for (let k = 0; k < 2; k++) {
      const yy = y0 + tile * (0.35 + 0.35 * k), ph = t / 500 + k + x
      ctx.beginPath(); ctx.moveTo(x0 + tile * 0.15, yy)
      ctx.quadraticCurveTo(x0 + tile * 0.5, yy + Math.sin(ph) * tile * 0.08, x0 + tile * 0.85, yy); ctx.stroke()
    }
  } else { // dirt, gate, rock all sit on dirt
    ctx.fillStyle = COL.dirt; ctx.fillRect(x0, y0, tile, tile)
    for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(60,45,30,0.5)'; ctx.fillRect(x0 + tile * r(), y0 + tile * r(), tile / 16, tile / 16) }
    if (ter === S.ROCK) {
      ctx.fillStyle = COL.rock
      ctx.beginPath(); ctx.ellipse(x0 + tile / 2, y0 + tile * 0.56, tile * 0.4, tile * 0.32, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.beginPath(); ctx.ellipse(x0 + tile * 0.42, y0 + tile * 0.45, tile * 0.18, tile * 0.1, -0.4, 0, Math.PI * 2); ctx.fill()
    }
  }
}
function drawGate() {
  const g = state.m.gateI, gx = g % S.W, gy = (g / S.W) | 0
  const x0 = pad + gx * tile, y0 = pad + gy * tile
  // which edge: draw the pen outside it
  const ox = gx === 0 ? -1 : gx === S.W - 1 ? 1 : 0, oy = ox ? 0 : gy === 0 ? -1 : 1
  ctx.save()
  ctx.translate(x0 + tile / 2, y0 + tile / 2)
  ctx.rotate(Math.atan2(oy, ox) - Math.PI / 2)
  // now "outward" is +y
  ctx.fillStyle = '#d7c39a'
  const p = tile * 0.08
  for (const sx of [-0.5, 0.5]) ctx.fillRect(sx * tile - p, tile * 0.25, p * 2, tile * 0.45)
  ctx.strokeStyle = '#d7c39a'; ctx.lineWidth = Math.max(2, tile / 16)
  ctx.beginPath(); ctx.moveTo(-0.5 * tile, tile * 0.35); ctx.lineTo(-0.5 * tile + tile * 0.35, tile * 0.6); ctx.stroke()
  ctx.restore()
  // the pen beyond the edge, and an upright label inside the gate tile
  ctx.fillStyle = 'rgba(239,230,214,0.18)'
  ctx.fillRect(x0 + ox * tile * 0.5 + (ox ? 0 : 0), y0 + oy * tile * 0.5, tile, tile)
  ctx.fillStyle = '#efe6d6'; ctx.font = `700 ${Math.round(tile * 0.24)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('GATE', x0 + tile / 2, y0 + tile / 2)
  ctx.textBaseline = 'alphabetic'
}
function drawFront(t) {
  const s = state, f = s.m.frontTurn - s.turn
  if (f <= 0) return
  const w = s.m.wind
  const a = 0.25 + 0.6 / f + 0.1 * Math.sin(t / 150)
  const W = S.W * tile, H = S.H * tile
  let x, y, ww, hh
  if (w.dx === 1) { x = 0; y = pad; ww = pad; hh = H }
  else if (w.dx === -1) { x = pad + W; y = pad; ww = pad; hh = H }
  else if (w.dy === 1) { x = pad; y = 0; ww = W; hh = pad }
  else { x = pad; y = pad + H; ww = W; hh = pad }
  const g = ctx.createLinearGradient(x + ww / 2 - w.dx * ww / 2, y + hh / 2 - w.dy * hh / 2, x + ww / 2 + w.dx * ww / 2, y + hh / 2 + w.dy * hh / 2)
  g.addColorStop(0, `rgba(255,90,20,${a})`); g.addColorStop(1, 'rgba(255,160,40,0.05)')
  ctx.fillStyle = g; ctx.fillRect(x, y, ww, hh)
  ctx.fillStyle = '#ffe2b8'; ctx.font = `700 ${Math.round(pad * 0.7)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(String(f), x + ww / 2, y + hh / 2)
  ctx.textBaseline = 'alphabetic'
}
function drawWindStreaks(t) {
  const w = state.m.wind
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = Math.max(1, tile / 30)
  for (let k = 0; k < 7; k++) {
    const ph = ((t / 2600 + k * 0.37) % 1)
    const across = ((k * 0.61) % 1)
    const L = (w.dx ? S.W : S.H) * tile, C = (w.dx ? S.H : S.W) * tile
    let u = ph * L, v = across * C
    if (w.dx === -1 || w.dy === -1) u = L - u
    const [px, py] = w.dx ? [u, v] : [v, u]
    ctx.beginPath(); ctx.moveTo(pad + px, pad + py); ctx.lineTo(pad + px - w.dx * tile * 0.7, pad + py - w.dy * tile * 0.7); ctx.stroke()
  }
}
function lerpPos(key, x, y, now) {
  const k = Math.min(1, (now - tween.t0) / TWEEN_MS)
  const f = tween.from.get(key)
  if (!f || k >= 1) return [x, y]
  return [f[0] + (x - f[0]) * k, f[1] + (y - f[1]) * k]
}
function center(x, y) { return [pad + (x + 0.5) * tile, pad + (y + 0.5) * tile] }
function drawSheep(a, now) {
  const [gx, gy] = lerpPos('s' + a.id, a.x, a.y, now)
  const [cx, cy] = center(gx, gy)
  const r = tile * 0.14
  if (a.stray) {
    ctx.strokeStyle = 'rgba(243,239,228,0.7)'; ctx.lineWidth = Math.max(1, tile / 28); ctx.setLineDash([3, 3])
    ctx.beginPath(); ctx.arc(cx, cy, tile * 0.42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([])
  }
  ctx.fillStyle = a.stray ? '#e4dccb' : '#f6f2e8'
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -0.8], [0, 0.8], [-0.6, -0.6], [0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [0, 0]]) {
    ctx.beginPath(); ctx.arc(cx + ox * r, cy + oy * r, r * 1.05, 0, Math.PI * 2); ctx.fill()
  }
  const hx = Math.sign(state.shep.x - a.x) || 1
  ctx.fillStyle = '#3a312a'
  ctx.beginPath(); ctx.ellipse(cx + hx * r * 1.6, cy - r * 0.3, r * 0.75, r * 0.6, 0, 0, Math.PI * 2); ctx.fill()
}
function drawWolf(w, now) {
  const [gx, gy] = lerpPos('w' + w.id, w.x, w.y, now)
  const [cx, cy] = center(gx, gy)
  const asleep = state.turn < w.wake
  const s = tile * 0.34
  ctx.globalAlpha = asleep ? 0.6 : 1
  ctx.fillStyle = '#25212c'; ctx.strokeStyle = '#7d7590'; ctx.lineWidth = Math.max(1, tile / 32)
  ctx.beginPath()
  ctx.moveTo(cx - s, cy + s * 0.5); ctx.lineTo(cx - s * 0.55, cy - s * 0.95); ctx.lineTo(cx - s * 0.2, cy - s * 0.35)
  ctx.lineTo(cx + s * 0.2, cy - s * 0.35); ctx.lineTo(cx + s * 0.55, cy - s * 0.95); ctx.lineTo(cx + s, cy + s * 0.5)
  ctx.lineTo(cx, cy + s * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke()
  if (asleep) {
    ctx.strokeStyle = '#a7a0b8'
    for (const ex of [-0.32, 0.32]) { ctx.beginPath(); ctx.moveTo(cx + ex * s - s * 0.12, cy + s * 0.05); ctx.lineTo(cx + ex * s + s * 0.12, cy + s * 0.05); ctx.stroke() }
    ctx.fillStyle = '#d8d0ea'; ctx.font = `600 ${Math.round(tile * 0.22)}px system-ui, sans-serif`; ctx.textAlign = 'center'
    ctx.fillText('z' + (w.wake - state.turn), cx + s * 0.9, cy - s * 0.8)
  } else {
    ctx.fillStyle = '#f2c14e'
    for (const ex of [-0.32, 0.32]) { ctx.beginPath(); ctx.arc(cx + ex * s, cy + s * 0.05, s * 0.11, 0, Math.PI * 2); ctx.fill() }
  }
  ctx.globalAlpha = 1
}
function drawShepherd(now) {
  const [gx, gy] = lerpPos('shep', state.shep.x, state.shep.y, now)
  const [cx, cy] = center(gx, gy)
  const s = tile * 0.3
  ctx.fillStyle = '#b8452e'; ctx.strokeStyle = '#4a1a10'; ctx.lineWidth = Math.max(1, tile / 30)
  ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.6); ctx.lineTo(cx + s * 0.75, cy + s); ctx.lineTo(cx - s * 0.75, cy + s); ctx.closePath(); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#f1d2a8'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.7, s * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = Math.max(2, tile / 18); ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(cx + s * 0.95, cy + s); ctx.lineTo(cx + s * 0.95, cy - s * 0.9)
  ctx.arc(cx + s * 0.7, cy - s * 0.9, s * 0.25, 0, Math.PI, true); ctx.stroke()
}
function outline(i, color, dash, off, w = 2.5) {
  const x0 = pad + (i % S.W) * tile, y0 = pad + ((i / S.W) | 0) * tile
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, tile / 20 * w / 2.5)
  ctx.setLineDash(dash); ctx.lineDashOffset = off
  ctx.strokeRect(x0 + 3, y0 + 3, tile - 6, tile - 6)
  ctx.setLineDash([])
}
function frame(now) {
  const s = state
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#26211c'; ctx.fillRect(0, 0, S.W * tile + 2 * pad, S.H * tile + 2 * pad)
  drawFront(now)
  for (let i = 0; i < S.N; i++) drawTile(i, now)
  drawGate()
  drawWindStreaks(now)
  // smoke drifting downwind from burning tiles
  for (let i = 0; i < S.N; i++) if (s.burn[i]) {
    const [cx, cy] = center(i % S.W, (i / S.W) | 0)
    for (let k = 0; k < 2; k++) {
      const ph = ((now / 1400 + k * 0.5 + i * 0.13) % 1)
      ctx.fillStyle = `rgba(120,110,100,${0.25 * (1 - ph)})`
      ctx.beginPath(); ctx.arc(cx + s.m.wind.dx * ph * tile * 1.2, cy + s.m.wind.dy * ph * tile * 1.2 - ph * tile * 0.3, tile * (0.12 + 0.2 * ph), 0, Math.PI * 2); ctx.fill()
    }
  }
  if (s.status === 'play') {
    const pv = S.previewFire(s)
    const pulse = 0.65 + 0.35 * Math.sin(now / 120)
    for (const i of pv.ignite) {
      const x0 = pad + (i % S.W) * tile, y0 = pad + ((i / S.W) | 0) * tile
      ctx.fillStyle = `rgba(255,110,20,${0.22 + 0.14 * pulse})`; ctx.fillRect(x0, y0, tile, tile)
      outline(i, `rgba(255,170,60,${0.75 + 0.25 * pulse})`, [6, 4], -now / 60, 3.5)
    }
    const legal = S.legalActions(s)
    if (kindleMode) for (const a of legal) if (a.type === 'kindle') outline(S.idx(s.shep.x + S.DIRS[a.d][0], s.shep.y + S.DIRS[a.d][1]), '#ffd29a', [], 0, 3)
    const stage = $('prompt').hidden ? '' : $('prompt').dataset.stage
    if (stage === 'kindle' || stage === 'burning' || stage === 'enter') { // the tile the prompt talks about
      outline(s.m.hintI, `rgba(255,240,190,${pulse})`, [3, 3], now / 80, 4)
    }
    if (stage === 'road') outline(s.m.gateI, `rgba(255,240,190,${pulse})`, [3, 3], now / 80, 4)
    if (hover >= 0 && S.cheb(hover % S.W, (hover / S.W) | 0, s.shep.x, s.shep.y) <= 1) outline(hover, 'rgba(255,255,255,0.7)', [], 0, 1.5)
  }
  for (const w of s.wolves) drawWolf(w, now)
  for (const a of s.sheep) drawSheep(a, now)
  if (s.status !== 'dead' || s.end.kind !== 'fire') drawShepherd(now)
  if (s.status === 'dead' && s.end.kind === 'fire') { // show what burned you: an arrow from the source
    const [tx, ty] = center(s.end.i % S.W, (s.end.i / S.W) | 0)
    ctx.strokeStyle = '#ffe2b8'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(tx, ty, tile * 0.38, 0, Math.PI * 2); ctx.stroke()
    if (s.end.src >= 0) {
      const [fx, fy] = center(s.end.src % S.W, (s.end.src / S.W) | 0)
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(tx - (tx - fx) * 0.35, ty - (ty - fy) * 0.35); ctx.stroke()
    }
  }
  requestAnimationFrame(frame)
}

// ---------- boot ----------
resize()
{
  const q = new URLSearchParams(location.search)
  start(q.get('seed') || randomSeed(), q.has('seed') ? q.get('front') === 'early' : undefined)
}
requestAnimationFrame(frame)
// read-only hook for the headless browser test
window.backburn = { get state() { return state }, get seed() { return seed }, get actions() { return actionLog.slice() } }
