// Stillwatch: rendering and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')

let state, seed, actionLog = [], history = [], hoverAction = null, hoverLabel = ''
let tween = { from: new Map(), t0: 0 }
const TWEEN_MS = 140
let tile = 48, pad = 10, dpr = 1
const BEST_KEY = 'stillwatch.best'
const readBest = () => { try { return +(localStorage.getItem(BEST_KEY) || 0) } catch { return 0 } }
const writeBest = n => { try { localStorage.setItem(BEST_KEY, String(n)) } catch { /* storage unavailable */ } }

// ---------- run lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
function start(newSeed) {
  seed = String(newSeed)
  state = S.newRun(seed)
  actionLog = []
  history = []
  hoverAction = null
  tween = { from: new Map(), t0: 0 }
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  window.history.replaceState(null, '', url)
  $('card').hidden = true
  $('toast').classList.remove('show')
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  refresh()
}

function act(a) {
  if (state.status !== 'play' || !a) return
  if (!S.isLegal(state, a)) { toast(a.type === 'turn' ? 'Already facing that way.' : a.type === 'kindle' ? 'Nothing to kindle here, or not enough oil (3).' : 'Blocked.'); return }
  const before = state
  const from = new Map(before.still.map(t => [t.id, [t.x, t.y]]))
  from.set('you', [before.px, before.py])
  history.push(before); actionLog.push(a)
  if (history.length > 6) history.shift()
  state = S.step(state, a)
  if (state.floor !== before.floor) { history = []; tween = { from: new Map(), t0: 0 } }
  else tween = { from, t0: performance.now() }
  for (const e of state.events) {
    if (e.type === 'flask') toast(`Oil flask: +${e.oil} oil.`)
    if (e.type === 'kindle') toast(e.stoned.length ? `The brazier flares. ${e.stoned.length === 1 ? 'A Still turns' : e.stoned.length + ' Still turn'} to stone.` : 'The brazier is lit. Nothing stood in its glow.')
    if (e.type === 'floor') toast(floorIntro(e.floor))
    if (e.type === 'oilout') toast('Your lantern is out of oil. Nothing holds the Drifters now.')
  }
  if (state.cleared > readBest()) writeBest(state.cleared)
  if (state.status !== 'play') showCard()
  refresh()
}
function floorIntro(f) {
  const p = S.PARAMS.floors[f]
  if (p && p.M) return `Floor ${f + 1}: Moths (M). A Moth moves only while your lantern lights it, toward you.`
  return `Floor ${f + 1}: ${p ? p.theme : ''}. They start on both sides of your way.`
}

// ---------- card ----------
function showCard() {
  const s = state
  const won = s.status === 'won'
  $('card-title').textContent = won ? 'You reached the last stair' : 'Touched'
  if (won) {
    $('card-cause').textContent = `All ${S.FLOORS} rooms crossed in ${s.turn} turns.`
    $('card-lesson').textContent = ''
  } else {
    $('card-cause').textContent = S.describeDeath(s)
    const r = S.findRescue(history, actionLog.slice(-history.length))
    const sentence = r ? cap(r.text) + (r.back === 1 ? ' instead would have kept you alive.' : ` ${r.back} turns earlier would have kept you alive that long.`) : 'No single change in the last three turns saves this one: the trouble started earlier.'
    $('card-lesson').textContent = sentence
  }
  $('card-score').textContent = won ? `Oil left ${s.oil}` : `Floor ${s.floor + 1} of ${S.FLOORS}`
  $('card-facts').textContent = `Rooms crossed ${s.cleared} · oil ${s.oil} · turn ${s.turn} · best ever ${readBest()} rooms`
  const url = new URL(location.href)
  $('card-seed').textContent = seed
  $('card-seed').href = url.search
  // keep the card off the half of the room where you were caught
  $('card').classList.toggle('low', s.py < S.H / 2)
  $('card').hidden = false
}
const cap = t => t.charAt(0).toUpperCase() + t.slice(1)

// ---------- prompt ----------
function promptText() {
  const s = state
  if (s.status !== 'play') return ''
  if (s.floor === 0) {
    const st = S.lessonHint(s)
    if (st === 'start') return 'The pale D is a Drifter. Every turn it is not in your lamplight, it takes one step toward you. The arrow shows that step.'
    if (st === 'watch') return 'Walk toward the stair (>) facing forward, and watch where its arrow is taking it.'
    if (st === 'look') return 'It is close, in the dark, and will reach you. Look at it: Shift + direction, the Look pad, or click it. Looking costs a turn.'
    if (st === 'held') return 'In the light it cannot move. Stepping keeps your facing, so walk on while you hold it.'
    if (st === 'kindle') return 'It stands in the brazier\'s reach. Press F or click the brazier to kindle it (3 oil): it turns to stone.'
    if (st === 'stone') return 'Stone for good: a wall now. Walk to the stair (>).'
  }
  const p = S.PARAMS.floors[s.floor]
  if (p && p.M && s.roomTurn < 4) return 'Moths (M) move only while your lantern lights them, toward you. Light holds a Drifter and pulls a Moth.'
  return ''
}

// ---------- input ----------
const KEYDIR = {
  ArrowUp: 0, KeyW: 0, Numpad8: 0, KeyE: 1, Numpad9: 1, ArrowRight: 2, KeyD: 2, Numpad6: 2, KeyC: 3, Numpad3: 3,
  ArrowDown: 4, KeyS: 4, Numpad2: 4, KeyZ: 5, Numpad1: 5, ArrowLeft: 6, KeyA: 6, Numpad4: 6, KeyQ: 7, Numpad7: 7,
}
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  if (ev.code === 'KeyR') { start(randomSeed()); ev.preventDefault(); return }
  if (ev.code === 'KeyT') { start(seed); ev.preventDefault(); return }
  if (state.status !== 'play') return
  if (ev.code in KEYDIR) {
    const d = KEYDIR[ev.code]
    act(ev.shiftKey ? { type: 'turn', d } : { type: 'step', d })
    ev.preventDefault(); return
  }
  if (ev.code === 'Space' || ev.code === 'Period' || ev.code === 'Numpad5') { act({ type: 'wait' }); ev.preventDefault(); return }
  if (ev.code === 'KeyF') { act(kindleAction()); ev.preventDefault() }
})
function kindleAction() {
  const ks = S.adjacentBraziers(state)
  if (!ks.length) return { type: 'kindle', b: -1 }
  // the brazier with the most Still in its glow
  let best = ks[0], bn = -1
  for (const b of ks) {
    const set = new Set(S.brazierTiles(state.room, b))
    const n = state.still.filter(t => !t.stone && set.has(S.idx(t.x, t.y))).length
    if (n > bn) { bn = n; best = b }
  }
  return { type: 'kindle', b: best }
}

// pointer: your own tile waits; a neighbouring floor tile steps; a neighbouring unlit brazier
// kindles; anything further (or a right/shift click) looks toward it
function tileAt(ev) {
  const r = board.getBoundingClientRect()
  const x = Math.floor((ev.clientX - r.left - pad) / tile), y = Math.floor((ev.clientY - r.top - pad) / tile)
  return S.inB(x, y) ? { x, y } : null
}
function pointerAction(t, look) {
  const s = state
  const dx = t.x - s.px, dy = t.y - s.py
  if (!dx && !dy) return { a: { type: 'wait' }, label: 'Wait' }
  const d = S.dirToward(dx, dy)
  const adj = S.cheb(t.x, t.y, s.px, s.py) === 1
  if (!look && adj) {
    const bk = s.room.braziers.indexOf(S.idx(t.x, t.y))
    if (bk >= 0 && !s.lit[bk]) return { a: { type: 'kindle', b: bk }, label: 'Kindle the brazier' }
    const stepA = { type: 'step', d }
    if (S.isLegal(s, stepA)) return { a: stepA, label: 'Step ' + S.DIR_NAMES[d] }
  }
  if (d === s.f) return { a: null, label: 'Already facing ' + S.DIR_NAMES[d] }
  return { a: { type: 'turn', d }, label: 'Look ' + S.DIR_NAMES[d] }
}
board.addEventListener('pointermove', ev => {
  if (state.status !== 'play') return
  const t = tileAt(ev)
  const p = t ? pointerAction(t, ev.shiftKey) : null
  setHover(p ? p.a : null, p ? p.label : '')
})
board.addEventListener('pointerleave', () => setHover(null, ''))
board.addEventListener('contextmenu', ev => ev.preventDefault())
board.addEventListener('pointerup', ev => {
  if (state.status !== 'play') return
  const t = tileAt(ev)
  if (!t) return
  const p = pointerAction(t, ev.shiftKey || ev.button === 2)
  if (p.a) act(p.a); else toast(p.label + '.')
  hoverAction = null
})
function setHover(a, label) {
  hoverAction = a; hoverLabel = label
  updateStatus()
}

// the two pads: Step (centre waits) and Look (centre kindles)
const PAD_ORDER = [7, 0, 1, 6, -1, 2, 5, 4, 3]
const ARROWS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖']
function buildPad(el, kind) {
  for (const d of PAD_ORDER) {
    const b = document.createElement('button')
    b.type = 'button'
    if (d < 0) {
      b.textContent = kind === 'step' ? 'Wait' : 'Kindle'
      b.className = 'mid'
      b.dataset.act = kind === 'step' ? 'wait' : 'kindle'
    } else {
      b.textContent = ARROWS[d]
      b.dataset.act = kind; b.dataset.d = d
      b.setAttribute('aria-label', (kind === 'step' ? 'Step ' : 'Look ') + S.DIR_NAMES[d])
    }
    const getA = () => b.dataset.act === 'wait' ? { type: 'wait' } : b.dataset.act === 'kindle' ? kindleAction() : { type: kind === 'step' ? 'step' : 'turn', d: +b.dataset.d }
    b.addEventListener('click', () => act(getA()))
    b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') setHover(getA(), b.getAttribute('aria-label') || b.textContent) })
    b.addEventListener('pointerleave', () => setHover(null, ''))
    el.appendChild(b)
  }
}
buildPad($('steppad'), 'step')
buildPad($('lookpad'), 'look')
$('new-btn').addEventListener('click', () => start(randomSeed()))
$('same-btn').addEventListener('click', () => start(seed))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed))

// ---------- layout ----------
function resize() {
  const wide = window.innerWidth >= 900
  const availW = wide ? Math.min(window.innerWidth - 440, 640) : Math.min(window.innerWidth - 20, 620)
  const availH = wide ? Math.max(320, window.innerHeight - 150) : 2000
  tile = Math.max(28, Math.min(58, Math.floor(Math.min(availW, availH) / (S.W + 0.4))))
  pad = Math.round(tile * 0.2)
  dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = S.W * tile + 2 * pad, h = S.H * tile + 2 * pad
  board.width = Math.round(w * dpr); board.height = Math.round(h * dpr)
  board.style.width = w + 'px'; board.style.height = h + 'px'
}
window.addEventListener('resize', () => { resize(); draw() })

// ---------- HUD ----------
function refresh() {
  const s = state
  const p = S.PARAMS.floors[s.floor]
  $('floor').textContent = `Floor ${s.floor + 1}/${S.FLOORS}${s.floor === 0 ? ' · lesson' : ' · ' + p.theme}`
  const oil = $('oil')
  oil.textContent = `Oil ${s.oil}${s.oil > 0 ? ' · −1 a turn' : ' · out'}`
  oil.classList.toggle('low', s.oil <= 6)
  $('turn').textContent = `Turn ${s.status === 'play' ? s.turn + 1 : s.turn}`
  const t = promptText(), pr = $('prompt')
  pr.textContent = t
  pr.classList.toggle('empty', !t)
  const kb = document.querySelector('#lookpad .mid')
  kb.disabled = !S.adjacentBraziers(s).length || s.oil < S.PARAMS.kindleCost
  updateStatus()
}
function updateStatus() {
  const s = state
  if (s.status !== 'play') { $('status').textContent = ''; draw(); return }
  const a = hoverAction || { type: 'wait' }
  const pv = S.preview(s, a)
  const name = hoverAction ? hoverLabel : 'If you wait'
  let txt
  if (pv.exit) txt = `${name}: you take the stair.`
  else {
    const n = pv.moves.length
    txt = `${name}: ${n === 0 ? 'nothing moves' : n === 1 ? '1 Still moves' : n + ' Still move'}`
    if (pv.dead) txt += ' and one touches you.'
    else {
      const th = S.threats(pv.state).filter(t => t.mobile).sort((x, y) => x.d - y.d)[0]
      txt += th ? `; then the closest one free to move is ${th.d} step${th.d === 1 ? '' : 's'} from you.` : '; then nothing is free to move.'
    }
  }
  const st = $('status')
  st.textContent = txt
  st.classList.toggle('bad', !!pv.dead)
  draw()
}
let toastTimer = 0
function toast(msg) {
  const t = $('toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600)
}

// ---------- drawing ----------
const C = {
  bg: '#09080b', floor: '#141219', floor2: '#17151d', wall: '#2b2732', wallTop: '#3a3542',
  amber: [255, 176, 80], ember: [255, 116, 38], pale: '#ece8f6', paleDim: '#bfb8d6', red: '#ff5a5a', stone: '#77727f',
}
const cx = x => pad + x * tile + tile / 2
const cy = y => pad + y * tile + tile / 2
function lerpPos(key, x, y, k) {
  const f = tween.from.get(key)
  if (!f || k >= 1) return [x, y]
  return [f[0] + (x - f[0]) * k, f[1] + (y - f[1]) * k]
}
function draw() {
  const s = state
  const now = performance.now()
  const k = Math.min(1, (now - tween.t0) / TWEEN_MS)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const w = S.W * tile + 2 * pad, h = S.H * tile + 2 * pad
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h)
  const a = hoverAction || { type: 'wait' }
  const pv = s.status === 'play' ? S.preview(s, a) : null
  // the light that will hold or pull things this turn (for the previewed action)
  const showS = pv && !pv.exit ? pv.state : s
  const L = pv && !pv.exit ? pv.light : S.lightOf(s)
  const lpx = showS.px, lpy = showS.py
  const room = s.room
  // floor and walls
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const i = S.idx(x, y), X = pad + x * tile, Y = pad + y * tile
    if (room.walls[i]) {
      ctx.fillStyle = C.wall; ctx.fillRect(X, Y, tile, tile)
      ctx.fillStyle = C.wallTop; ctx.fillRect(X, Y, tile, Math.max(2, tile * 0.14))
      continue
    }
    ctx.fillStyle = (x + y) % 2 ? C.floor : C.floor2
    ctx.fillRect(X, Y, tile, tile)
    if (L[i]) {
      if (L[i] & 1) {
        const dd = Math.hypot(x - lpx, y - lpy)
        const al = 0.5 * Math.max(0.25, 1 - dd / (S.PARAMS.coneRange + 1.5))
        ctx.fillStyle = `rgba(${C.amber.join(',')},${al})`
        ctx.fillRect(X, Y, tile, tile)
      }
      if (L[i] & 2) { ctx.fillStyle = `rgba(${C.ember.join(',')},0.26)`; ctx.fillRect(X, Y, tile, tile) }
    }
  }
  // the reach of an unlit brazier you could kindle now
  for (const b of S.adjacentBraziers(s)) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,140,60,0.65)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1
    for (const j of S.brazierTiles(room, b)) ctx.strokeRect(pad + S.xOf(j) * tile + 2.5, pad + S.yOf(j) * tile + 2.5, tile - 5, tile - 5)
    ctx.restore()
  }
  // stair
  {
    const x = S.xOf(room.stair), y = S.yOf(room.stair), X = pad + x * tile, Y = pad + y * tile
    ctx.fillStyle = '#2c3b2f'; ctx.fillRect(X + 2, Y + 2, tile - 4, tile - 4)
    ctx.fillStyle = '#8fe0a0'
    for (let k2 = 0; k2 < 3; k2++) ctx.fillRect(X + tile * (0.22 + k2 * 0.14), Y + tile * (0.62 - k2 * 0.16), tile * (0.56 - k2 * 0.14), tile * 0.1)
  }
  // flasks
  room.flasks.forEach((f, k2) => {
    if (s.taken[k2]) return
    const x = cx(S.xOf(f)), y = cy(S.yOf(f))
    ctx.fillStyle = '#7fd0ff'
    ctx.beginPath(); ctx.arc(x, y + tile * 0.08, tile * 0.17, 0, Math.PI * 2); ctx.fill()
    ctx.fillRect(x - tile * 0.05, y - tile * 0.24, tile * 0.1, tile * 0.16)
    ctx.fillStyle = '#d8f2ff'; ctx.font = `600 ${Math.round(tile * 0.24)}px system-ui, sans-serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
    ctx.fillText('+' + S.PARAMS.flaskOil, x, y + tile * 0.47)
  })
  // braziers
  room.braziers.forEach((b, k2) => {
    const x = cx(S.xOf(b)), y = cy(S.yOf(b)), r = tile * 0.3
    ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fill()
    if (s.lit[k2]) {
      const g = ctx.createRadialGradient(x, y, 1, x, y, r)
      g.addColorStop(0, '#fff1b0'); g.addColorStop(0.5, '#ff9a3a'); g.addColorStop(1, '#c2410c')
      ctx.fillStyle = g
    } else ctx.fillStyle = '#5b3a22'
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 1.5; ctx.stroke()
  })
  // on death, you are drawn first so the one that touched you shows on top
  if (s.status === 'dead') drawPlayer(cx(s.px), cy(s.py), s.f, 0.5, true)
  // Still
  const moveTo = new Map((pv && !pv.exit ? pv.moves : []).map(m => [m.id, m.to]))
  const th = new Map(S.threats(s).map(t => [t.id, t]))
  const pI = S.idx(s.px, s.py)
  for (const t of s.still) {
    const [x0, y0] = lerpPos(t.id, t.x, t.y, k)
    const X = cx(x0), Y = cy(y0)
    if (t.stone) {
      ctx.fillStyle = '#3d3a44'; ctx.fillRect(X - tile * 0.38, Y - tile * 0.38, tile * 0.76, tile * 0.76)
      glyph(t.k, X, Y, C.stone, false)
      continue
    }
    const moving = moveTo.has(t.id)
    // smear from the last step
    const f = tween.from.get(t.id)
    if (f && k < 1 && (f[0] !== t.x || f[1] !== t.y)) {
      ctx.strokeStyle = `rgba(236,232,246,${0.35 * (1 - k)})`; ctx.lineWidth = tile * 0.3; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(cx(f[0]), cy(f[1])); ctx.lineTo(X, Y); ctx.stroke()
    }
    const held = !moving
    const glow = ctx.createRadialGradient(X, Y, 1, X, Y, tile * 0.48)
    glow.addColorStop(0, held ? 'rgba(255,200,120,0.35)' : 'rgba(220,215,255,0.32)'); glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(X, Y, tile * 0.48, 0, Math.PI * 2); ctx.fill()
    glyph(t.k, X, Y, moving ? C.pale : '#ffe3b0', true)
    // steps to reach you
    const info = th.get(t.id)
    if (info && info.d < 20 && s.status === 'play') {
      ctx.font = `700 ${Math.round(tile * 0.22)}px system-ui, sans-serif`
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'
      ctx.fillStyle = info.d <= 2 ? '#ff9b9b' : '#9d97b5'
      ctx.fillText(String(info.d), X + tile * 0.47, Y + tile * 0.49)
    }
    // next step arrow
    if (moving && k >= 1) {
      const to = moveTo.get(t.id)
      arrow(cx(t.x), cy(t.y), cx(S.xOf(to)), cy(S.yOf(to)), to === S.idx(showS.px, showS.py) ? C.red : 'rgba(236,232,246,0.85)')
    }
  }
  // player (drawn where the previewed action puts you, ghosted, plus where you are)
  const [px, py] = lerpPos('you', s.px, s.py, k)
  if (pv && !pv.exit && (showS.px !== s.px || showS.py !== s.py || showS.f !== s.f)) drawPlayer(cx(showS.px), cy(showS.py), showS.f, 0.45, pv.dead)
  if (s.status !== 'dead') drawPlayer(cx(px), cy(py), s.f, 1, pv && pv.dead && showS.px === s.px && showS.py === s.py)
  if (s.status === 'dead') {
    ctx.strokeStyle = C.red; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(cx(s.px), cy(s.py), tile * 0.44, 0, Math.PI * 2); ctx.stroke()
  }
  if (k < 1) requestAnimationFrame(draw)
}
function glyph(kind, x, y, color, serif) {
  ctx.fillStyle = color
  ctx.font = `${serif ? 600 : 700} ${Math.round(tile * 0.58)}px Georgia, 'Times New Roman', serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(kind, x, y + tile * 0.03)
}
function arrow(x0, y0, x1, y1, color) {
  const ang = Math.atan2(y1 - y0, x1 - x0)
  const sx = x0 + Math.cos(ang) * tile * 0.3, sy = y0 + Math.sin(ang) * tile * 0.3
  const ex = x1 - Math.cos(ang) * tile * 0.12, ey = y1 - Math.sin(ang) * tile * 0.12
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, tile * 0.06); ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke()
  const hl = tile * 0.18
  ctx.beginPath(); ctx.moveTo(ex, ey)
  ctx.lineTo(ex - hl * Math.cos(ang - 0.5), ey - hl * Math.sin(ang - 0.5))
  ctx.lineTo(ex - hl * Math.cos(ang + 0.5), ey - hl * Math.sin(ang + 0.5))
  ctx.closePath(); ctx.fill()
}
function drawPlayer(x, y, f, alpha, danger) {
  ctx.save(); ctx.globalAlpha = alpha
  const [dx, dy] = S.DIRS[f], a = Math.atan2(dy, dx)
  // lantern wedge
  ctx.fillStyle = state.oil > 0 ? '#ffcf7a' : '#6b6577'
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, tile * 0.46, a - Math.PI / 4, a + Math.PI / 4); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#d8c7a0'; ctx.strokeStyle = danger ? C.red : '#201c26'; ctx.lineWidth = danger ? 3 : 2
  ctx.beginPath(); ctx.arc(x, y, tile * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  ctx.restore()
}

// ---------- boot ----------
resize()
const qs = new URLSearchParams(location.search).get('seed')
start(qs || randomSeed())
window.stillwatch = Object.freeze({
  state: () => JSON.parse(S.snapshot(state)),
  get seed() { return seed },
  actions: () => actionLog.slice(),
})
