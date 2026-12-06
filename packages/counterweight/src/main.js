// Counterweight: rendering and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')

let state, seed, rule, actionLog = [], aim = null, vaultMode = false
let preview = null // { action, after } for the aimed action
let deadly = new Map() // action key -> true if it kills you
let anim = null // { from: state, moves, t0 }
let lean = { x: 0, y: 0 }
const ANIM_MS = 360
const TAUGHT_KEY = 'counterweight.taught', BEST_KEY = 'counterweight.best'
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage unavailable */ } },
}

// ---------- run lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
function start(newSeed) {
  seed = newSeed
  state = S.newRun(seed, { rule })
  actionLog = []
  anim = null
  setVault(false)
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  if (rule === 'torque') url.searchParams.set('rule', 'torque'); else url.searchParams.delete('rule')
  window.history.replaceState(null, '', url)
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  const other = new URL(url)
  if (rule === 'torque') other.searchParams.delete('rule'); else other.searchParams.set('rule', 'torque')
  $('rule-link').textContent = rule === 'torque' ? 'rule: weight × distance (switch to half count)' : 'rule: half count (switch to weight × distance)'
  $('rule-link').href = other.search
  refresh()
}

// ---------- acting ----------
const keyOf = a => a ? a.type + (a.d ?? '') + (a.relic ?? '') : ''
function setAim(a) {
  if (a && !S.isLegal(state, a)) { say(blockedReason(a)); a = null }
  aim = a
  preview = a ? { action: a, after: S.step(state, a) } : null
  $('go-btn').disabled = !a
  for (const [id, t] of [['wait-btn', 'wait'], ['brace-btn', 'brace']]) $(id).classList.toggle('aimed', !!a && a.type === t)
  updateStatus()
}
function commit(a) {
  if (!a || state.status !== 'play') return
  if (!S.isLegal(state, a)) { say(blockedReason(a)); return }
  const before = state
  state = S.step(state, a)
  actionLog.push(a)
  anim = { from: before, moves: state.lastMoves || [], t0: performance.now() }
  if (state.plate !== before.plate || state.status === 'draft') anim = null
  setVault(false)
  reportEvents(before)
  if (before.plate === 0 && (state.status === 'draft' || state.plate > 0)) store.set(TAUGHT_KEY, '1')
  refresh()
}
// pressing the same aim twice commits it; anything else just aims
function aimOrCommit(a) {
  if (state.status !== 'play') return
  if (aim && keyOf(aim) === keyOf(a)) commit(a)
  else setAim(a)
}
function pick(relic) {
  if (state.status !== 'draft') return
  const before = state
  state = S.step(state, { type: 'pick', relic })
  actionLog.push({ type: 'pick', relic })
  reportEvents(before)
  refresh()
}
function blockedReason(a) {
  if (a.type === 'brace') return 'You braced last turn; Brace needs a turn off.'
  if (a.type === 'vault') return state.charges > 0 ? 'You can only vault onto a free tile 2 away.' : 'No vaults left on this plate.'
  const [dx, dy] = S.DIRS[a.d]
  const x = state.player.x + dx, y = state.player.y + dy
  if (!S.onPlate(state, x, y)) return 'That is the edge. Walking off is not a move.'
  if (state.posts[S.idx(x, y)]) return 'A post is in the way.'
  const m = state.mobs.find(q => q.x === x && q.y === y)
  if (m && m.k === 'brute') return 'Brutes can\'t be shoved.'
  if (m) return 'The imp has nowhere to go (shoves never push off the plate).'
  return 'You can\'t do that.'
}
function reportEvents(before) {
  const msgs = []
  const ev = state.events
  const drops = ev.filter(e => e.type === 'drop').length
  if (drops) msgs.push(`${drops} ${drops > 1 ? 'monsters' : 'monster'} slid off.`)
  for (const e of ev) if (e.type === 'bite') msgs.push(`The Brute bit you: ${state.hp} HP left.`)
  const arr = ev.filter(e => e.type === 'arrive').length
  if (arr) msgs.push(`${arr} climbed on.`)
  if (ev.some(e => e.type === 'cleared') && state.status !== 'won') msgs.push(`Plate ${before.plate + 1} cleared. +${S.PARAMS.healBetween} HP.`)
  if (ev.some(e => e.type === 'relic')) msgs.push(`${S.RELICS[ev.find(e => e.type === 'relic').relic].name} is yours.`)
  if (msgs.length) say(msgs.join(' '))
}
let toastTimer = 0
function say(msg) {
  const t = $('toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400)
}
function setVault(on) {
  vaultMode = on && state && state.charges > 0
  $('vault-btn').setAttribute('aria-pressed', vaultMode ? 'true' : 'false')
}

// ---------- input ----------
const KEYDIR = {
  ArrowUp: 0, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 6,
  w: 0, e: 1, d: 2, c: 3, s: 4, x: 4, z: 5, a: 6, q: 7,
  8: 0, 9: 1, 6: 2, 3: 3, 2: 4, 1: 5, 4: 6, 7: 7,
}
function dirAction(d) {
  if (vaultMode) return { type: 'vault', d }
  return S.bumpAction(state, d) || { type: 'step', d }
}
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  const key = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key
  if (key === 'r') { start(randomSeed()); ev.preventDefault(); return }
  if (key === 't') { start(seed); ev.preventDefault(); return }
  if (state.status === 'draft') {
    const i = '123'.indexOf(key)
    if (i >= 0 && state.offer[i]) { pick(state.offer[i]); ev.preventDefault() }
    return
  }
  if (state.status !== 'play') { if (key === 'Enter') { start(randomSeed()); ev.preventDefault() } return }
  if (key === 'Escape') { setVault(false); setAim(null); return }
  if (key === 'Enter' || key === ' ') { ev.preventDefault(); if (aim) commit(aim); else setAim({ type: 'wait' }); return }
  if (key === '.' || key === '5') { ev.preventDefault(); aimOrCommit({ type: 'wait' }); return }
  if (key === 'b') { ev.preventDefault(); aimOrCommit({ type: 'brace' }); return }
  if (key === 'v') { ev.preventDefault(); setVault(!vaultMode); setAim(null); refresh(); return }
  const d = KEYDIR[key]
  if (d === undefined) return
  ev.preventDefault()
  aimOrCommit(dirAction(d))
})
$('go-btn').addEventListener('click', () => { if (aim) commit(aim) })
$('wait-btn').addEventListener('click', () => aimOrCommit({ type: 'wait' }))
$('brace-btn').addEventListener('click', () => aimOrCommit({ type: 'brace' }))
$('vault-btn').addEventListener('click', () => { setVault(!vaultMode); setAim(null); refresh() })
$('new-btn').addEventListener('click', () => start(randomSeed()))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed))
for (const [id, a] of [['wait-btn', { type: 'wait' }], ['brace-btn', { type: 'brace' }]]) {
  $(id).addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && state.status === 'play' && S.isLegal(state, a)) setAim(a) })
}

// the action a pointer on tile (x, y) means
function tileAction(x, y) {
  const p = state.player
  if (x === p.x && y === p.y) return { type: 'wait' }
  const dx = x - p.x, dy = y - p.y
  if (vaultMode || S.cheb(x, y, p.x, p.y) === 2) {
    if (Math.abs(dx) % 2 || Math.abs(dy) % 2) return null
    return { type: 'vault', d: S.dirOf(dx / 2, dy / 2) }
  }
  if (S.cheb(x, y, p.x, p.y) !== 1) return null
  return S.bumpAction(state, S.dirOf(dx, dy)) || { type: 'step', d: S.dirOf(dx, dy) }
}
function tileFromEvent(ev) {
  const r = board.getBoundingClientRect()
  const px = (ev.clientX - r.left) * (geo.w / r.width), py = (ev.clientY - r.top) * (geo.h / r.height)
  let best = null, bd = Infinity
  for (let y = 0; y < S.SIZE; y++) for (let x = 0; x < S.SIZE; x++) {
    const [sx, sy] = proj(x + 0.5, y + 0.5)
    const d = (sx - px) ** 2 + ((sy - py) * geo.tw / geo.th) ** 2
    if (d < bd) { bd = d; best = [x, y] }
  }
  return bd < (geo.tw * 0.75) ** 2 ? best : null
}
board.addEventListener('pointermove', ev => {
  if (ev.pointerType !== 'mouse' || state.status !== 'play') return
  const t = tileFromEvent(ev)
  const a = t ? tileAction(t[0], t[1]) : null
  if (a && S.isLegal(state, a)) { if (keyOf(a) !== keyOf(aim)) setAim(a) }
})
board.addEventListener('pointerdown', ev => {
  if (state.status !== 'play') return
  const t = tileFromEvent(ev)
  if (!t) return
  ev.preventDefault()
  const a = tileAction(t[0], t[1])
  if (!a) { say('Pick a tile next to you (or 2 away in a straight line to vault).'); return }
  if (ev.pointerType === 'mouse') { if (S.isLegal(state, a)) commit(a); else say(blockedReason(a)) } // hover already aimed it
  else aimOrCommit(a)
})

// ---------- layout ----------
const geo = { tw: 60, th: 36, shear: 8, cx: 0, cy: 0, w: 0, h: 0, side: 48, dpr: 1, leanPx: 10 }
function resize() {
  const avail = Math.min(window.innerWidth - 24, 680)
  const side = Math.max(56, Math.min(84, avail * 0.12))
  const tw = Math.max(28, Math.min(64, Math.floor((avail - 2 * side) / (S.SIZE * 1.12))))
  const th = Math.round(tw * 0.62), shear = tw * 0.12
  geo.tw = tw; geo.th = th; geo.shear = shear; geo.side = side
  geo.leanPx = th * 0.42
  geo.w = Math.round(S.SIZE * tw + S.SIZE * shear + 2 * side)
  geo.h = Math.round(S.SIZE * th + th * 2.2 + 64)
  geo.cx = geo.w / 2
  geo.cy = 34 + th * 0.9 + (S.SIZE * th) / 2
  geo.dpr = Math.min(2, window.devicePixelRatio || 1)
  board.width = Math.round(geo.w * geo.dpr); board.height = Math.round(geo.h * geo.dpr)
  board.style.width = geo.w + 'px'; board.style.height = geo.h + 'px'
}
window.addEventListener('resize', resize)
// plate coordinates (u, v in tiles, 0..7) to screen; the plate leans toward its heavy side
function proj(u, v, z = 0) {
  const du = u - S.SIZE / 2, dv = v - S.SIZE / 2
  const leanZ = -(lean.x * du + lean.y * dv) * geo.leanPx
  return [geo.cx + du * geo.tw - dv * geo.shear, geo.cy + dv * geo.th - leanZ - z]
}

// ---------- HUD ----------
function refresh() {
  resizeIfNeeded()
  computeDeadly()
  updateHud()
  updatePrompt()
  updateCard()
  setAim(null)
}
let lastW = 0
function resizeIfNeeded() { if (window.innerWidth !== lastW) { lastW = window.innerWidth; resize() } }
function computeDeadly() {
  deadly = new Map()
  if (state.status !== 'play') return
  for (const a of S.legalActions(state)) deadly.set(keyOf(a), S.step(state, a).status === 'dead')
}
function updateHud() {
  const s = state
  $('plate').textContent = `Plate ${Math.min(s.plate + 1, S.PARAMS.plates)}/${S.PARAMS.plates} · turn ${s.plateTurn + 1}`
  $('hp').textContent = `HP ${s.hp}`
  const imps = s.mobs.filter(m => m.k === 'imp').length, brutes = s.mobs.length - imps
  const waves = S.wavesLeft(s)
  $('foes').textContent = `Imps ${imps}${brutes ? ` · Brutes ${brutes}` : ''}${waves ? ` · ${waves} wave${waves > 1 ? 's' : ''} to come` : ''}`
  const br = $('brace')
  br.textContent = s.lastBraced ? 'Brace resting' : 'Brace ready'
  br.classList.toggle('tired', !!s.lastBraced)
  const rel = $('relics')
  rel.hidden = !s.relics.length
  rel.textContent = s.relics.map(r => S.RELICS[r].name + (r === 'vault' ? ` ${s.charges}` : '')).join(' · ')
  $('vault-btn').hidden = !s.relics.includes('vault')
  $('vault-btn').disabled = s.charges <= 0
  $('brace-btn').disabled = s.status !== 'play' || !!s.lastBraced
  $('wait-btn').disabled = s.status !== 'play'
  $('go-btn').disabled = true
  $('brace-btn').classList.toggle('deadly', !!deadly.get('brace'))
  $('wait-btn').classList.toggle('deadly', !!deadly.get('wait'))
}
function promptText() {
  const s = state
  if (s.plate !== 0 || s.status !== 'play' || store.get(TAUGHT_KEY) === '1') return ''
  if (S.incoming(s).length) return 'More imps climb onto the dashed rim tiles after this turn. Their weight counts from the next turn on.'
  if (s.dropped === 0 && s.plateTurn === 0) return 'The plate tips when one half is 4 heavier than the other. You weigh 3, imps 1. Aim a move with the arrow keys (or hover a tile) and watch where the ghosts end up before you commit.'
  if (s.dropped === 0) return 'Imps walk at you and push you when they are next to you. When the plate tips, whoever is nearest the low edge goes first: keep the imps between you and the edge.'
  if (s.dropped < 3) return 'Brace (B) holds you still through a slide while everything else moves. Use it on the turn the plate tips toward your edge.'
  return 'Clear the plate: every imp, including the waves still to come.'
}
function updatePrompt() {
  const t = promptText(), p = $('prompt')
  p.textContent = t
  p.hidden = !t
}
const AX = { e: 'E', w: 'W', n: 'N', s: 'S' }
function describe(a) {
  if (a.type === 'step') return `Step ${S.DIR_NAMES[a.d]}`
  if (a.type === 'shove') return `Shove the imp ${S.DIR_NAMES[a.d]}`
  if (a.type === 'vault') return `Vault ${S.DIR_NAMES[a.d]}`
  if (a.type === 'brace') return 'Brace'
  return 'Wait'
}
function updateStatus() {
  const el = $('status')
  if (state.status !== 'play') { el.textContent = ''; return }
  if (!preview) {
    el.innerHTML = vaultMode
      ? 'Vault: pick a direction (2 tiles, over anything).'
      : 'Aim a move to see where everything ends up. Red outlines are moves that kill you.'
    return
  }
  const a = preview.action, s1 = preview.after
  const parts = []
  const tilt = s1.events.find(e => e.type === 'tilt')
  const h = s1.hist[s1.hist.length - 1]
  if (tilt) {
    const dirs = []
    if (tilt.nx) dirs.push(`${tilt.sx > 0 ? 'east' : 'west'} ${tilt.nx}`)
    if (tilt.ny) dirs.push(`${tilt.sy > 0 ? 'south' : 'north'} ${tilt.ny}`)
    parts.push(`the plate tips ${dirs.join(' and ')}`)
  } else if (h) {
    parts.push(`the plate holds (${fmtBal(h.ex, 'e', 'w')}, ${fmtBal(h.ey, 's', 'n')})`)
  }
  const drops = s1.events.filter(e => e.type === 'drop').length
  if (drops) parts.push(`<span class="good">${drops} slide${drops > 1 ? '' : 's'} off</span>`)
  const pushes = s1.events.filter(e => e.type === 'push').length
  if (pushes) parts.push(`imps push you ${pushes > 1 ? pushes + ' times' : 'once'}`)
  const bites = s1.events.filter(e => e.type === 'bite').length
  if (bites && s1.status !== 'dead') parts.push(`<span class="bad">a Brute bites (HP ${s1.hp})</span>`)
  const arr = s1.events.filter(e => e.type === 'arrive').length
  if (arr) parts.push(`${arr} climb on`)
  if (s1.status === 'dead') parts.push(`<span class="bad">${s1.cause.type === 'fell' ? `you slide ${s1.cause.hole ? 'into a hole' : 'off the edge'}` : 'you are bitten to death'}</span>`)
  if (s1.status === 'draft' || s1.status === 'won' || s1.events.some(e => e.type === 'cleared')) parts.push('<span class="good">the plate is clear</span>')
  el.innerHTML = `<b>${describe(a)}</b>: ${parts.join(', ')}. <span class="small">${aimHow()}</span>`
}
const aimHow = () => matchMedia('(hover: hover)').matches ? 'Click, Enter or the same key again to do it.' : 'Tap again or press Do it.'
function fmtBal(v, pos, neg) {
  const t = S.thresholds(state.rule)[0]
  return v === 0 ? (pos === 'e' ? 'E-W level' : 'N-S level') : `${AX[v > 0 ? pos : neg]} +${Math.abs(v)}/${t}`
}

function updateCard() {
  const s = state, card = $('card')
  $('card-relics').innerHTML = ''
  $('card-strip').innerHTML = ''
  if (s.status === 'play') { card.hidden = true; return }
  card.hidden = false
  $('toast').classList.remove('show')
  $('card-seed').textContent = seed
  $('card-seed').href = location.search
  if (s.status === 'draft') {
    $('card-title').textContent = `Plate ${s.plate + 1} cleared`
    $('card-cause').textContent = 'Take one relic for the rest of the run.'
    $('card-lesson').textContent = ''
    $('card-score').textContent = ''
    $('card-buttons').hidden = true
    $('card-seed-line').hidden = true
    s.offer.forEach((r, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.innerHTML = `<b>${i + 1}. ${S.RELICS[r].name}</b>${S.RELICS[r].text}`
      b.addEventListener('click', () => pick(r))
      $('card-relics').appendChild(b)
    })
    return
  }
  $('card-buttons').hidden = false
  $('card-seed-line').hidden = false
  const score = S.score(s)
  const best = Math.max(score, +(store.get(BEST_KEY) || 0))
  store.set(BEST_KEY, String(best))
  if (s.status === 'won') {
    $('card-title').textContent = 'All three plates cleared'
    $('card-cause').textContent = `${s.dropped} monsters slid off in ${s.turn} turns, ${s.hp} HP left.`
    $('card-lesson').textContent = ''
  } else {
    const prevState = replayTo(actionLog.length - 1)
    const d = S.describeDeath(s, prevState)
    $('card-title').textContent = s.cause.type === 'fell' ? 'You slid off' : 'Bitten'
    $('card-cause').textContent = d.cause
    $('card-lesson').textContent = d.save || ''
    for (const h of s.hist) {
      const li = document.createElement('li')
      const tip = []
      if (h.nx) tip.push(`${h.sx > 0 ? 'east' : 'west'} ${h.nx}`)
      if (h.ny) tip.push(`${h.sy > 0 ? 'south' : 'north'} ${h.ny}`)
      li.textContent = `Turn ${h.turn + 1}: ${describe(h.action).toLowerCase()} · ${fmtBal(h.ex, 'e', 'w')}, ${fmtBal(h.ey, 's', 'n')} · ${tip.length ? 'tipped ' + tip.join(' and ') : 'held'}`
      $('card-strip').appendChild(li)
    }
  }
  $('card-score').textContent = `Score ${score}${best > score ? ` · best ${best}` : ''}`
}
// the state after the first n actions of this run (for the death card's "what would have saved you")
function replayTo(n) {
  let s = S.newRun(seed, { rule })
  for (let i = 0; i < n; i++) s = S.step(s, actionLog[i])
  return s
}

// ---------- drawing ----------
const COL = { player: '#e8b04a', imp: '#c2506a', brute: '#7a2f2f', tileA: '#6c6680', tileB: '#625c76', mid: '#7a7390', edge: '#3a3550', post: '#8a8799' }
function frame(now) {
  requestAnimationFrame(frame)
  if (!state) return
  const shown = state
  // lean toward the current balance (during an animation, the balance that tipped)
  const b = S.balance(shown)
  const t1 = b.t1
  const tx = Math.max(-2, Math.min(2, b.ex / t1)) * 0.5, ty = Math.max(-2, Math.min(2, b.ey / t1)) * 0.5
  lean.x += (tx - lean.x) * 0.15; lean.y += (ty - lean.y) * 0.15
  const c = ctx
  c.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0)
  c.clearRect(0, 0, geo.w, geo.h)
  drawPlate(shown)
  const k = anim ? Math.max(0, Math.min(1, (now - anim.t0) / ANIM_MS)) : 1
  if (anim && k >= 1) anim = null
  drawPieces(shown, k)
  if (!anim && shown.status === 'play') drawPreview(shown)
  drawMeters(shown)
}
function poly(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath() }
function drawPlate(s) {
  const c = ctx, T = S.SIZE, thick = geo.th * 0.45
  // slab sides (front and right faces), under the tiles
  for (let x = 0; x < T; x++) for (let y = 0; y < T; y++) {
    if (s.holes[S.idx(x, y)]) continue
    const front = y === T - 1 || s.holes[S.idx(x, y + 1)]
    if (front) {
      const a = proj(x, y + 1), b = proj(x + 1, y + 1)
      poly([a, b, [b[0], b[1] + thick], [a[0], a[1] + thick]]); c.fillStyle = '#3d374f'; c.fill()
    }
    const left = x === 0 || s.holes[S.idx(x - 1, y)]
    if (left) {
      const a = proj(x, y), b = proj(x, y + 1)
      poly([a, b, [b[0], b[1] + thick], [a[0], a[1] + thick]]); c.fillStyle = '#332e44'; c.fill()
    }
  }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = S.idx(x, y)
    if (s.holes[i]) continue
    const pts = [proj(x, y), proj(x + 1, y), proj(x + 1, y + 1), proj(x, y + 1)]
    poly(pts)
    c.fillStyle = x === S.MID || y === S.MID ? COL.mid : (x + y) % 2 ? COL.tileA : COL.tileB
    c.fill()
    c.strokeStyle = 'rgba(20,16,30,0.55)'; c.lineWidth = 1; c.stroke()
  }
  // the pivot
  const [px, py] = proj(S.SIZE / 2, S.SIZE / 2)
  c.fillStyle = 'rgba(30,24,44,0.55)'
  c.beginPath(); c.ellipse(px, py, geo.tw * 0.14, geo.th * 0.14, 0, 0, Math.PI * 2); c.fill()
  // posts
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (s.posts[S.idx(x, y)]) {
    const [sx, sy] = proj(x + 0.5, y + 0.5)
    const w = geo.tw * 0.22, h = geo.th * 1.1
    c.fillStyle = '#5d5a6c'; c.fillRect(sx - w, sy - h, w * 2, h)
    c.fillStyle = COL.post; c.beginPath(); c.ellipse(sx, sy - h, w, w * 0.55, 0, 0, Math.PI * 2); c.fill()
  }
  // incoming wave tiles
  for (const m of S.incoming(s)) {
    const [sx, sy] = proj(m.x + 0.5, m.y + 0.5)
    c.save(); c.setLineDash([4, 3]); c.strokeStyle = m.k === 'brute' ? '#e07070' : COL.imp; c.lineWidth = 2
    c.beginPath(); c.ellipse(sx, sy, geo.tw * 0.33, geo.th * 0.33, 0, 0, Math.PI * 2); c.stroke(); c.restore()
    c.fillStyle = '#f3d6df'; c.font = `bold ${Math.round(geo.tw * 0.24)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText(m.k === 'brute' ? '+B' : '+i', sx, sy)
  }
  // moves that kill you
  if (s.status === 'play' && !anim) {
    for (const a of S.legalActions(s)) {
      if (!deadly.get(keyOf(a)) || a.type === 'wait' || a.type === 'brace') continue
      const k = a.type === 'vault' ? 2 : 1
      const x = s.player.x + S.DIRS[a.d][0] * k, y = s.player.y + S.DIRS[a.d][1] * k
      if (a.type === 'vault' && !vaultMode) continue
      poly([proj(x + 0.08, y + 0.08), proj(x + 0.92, y + 0.08), proj(x + 0.92, y + 0.92), proj(x + 0.08, y + 0.92)])
      c.strokeStyle = '#ff5d5d'; c.lineWidth = 2; c.stroke()
    }
  }
}
function pieceList(s) {
  return [{ id: 'p', k: 'player', x: s.player.x, y: s.player.y }, ...s.mobs.map(m => ({ id: m.id, k: m.k, x: m.x, y: m.y }))]
}
function drawDisc(sx, sy, kind, alpha = 1, ring = null, label = null) {
  const c = ctx
  const w = kind === 'player' ? S.PARAMS.weight.player : S.PARAMS.weight[kind]
  const rx = geo.tw * (kind === 'imp' ? 0.27 : 0.33), ry = rx * (geo.th / geo.tw) * 1.05
  const h = geo.th * (0.12 + 0.1 * w)
  c.save(); c.globalAlpha = alpha
  const col = COL[kind]
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(sx + 2, sy + 2, rx, ry, 0, 0, Math.PI * 2); c.fill()
  c.fillStyle = shade(col, -0.35)
  c.beginPath(); c.ellipse(sx, sy, rx, ry, 0, 0, Math.PI); c.lineTo(sx - rx, sy - h); c.ellipse(sx, sy - h, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill()
  c.fillStyle = col; c.beginPath(); c.ellipse(sx, sy - h, rx, ry, 0, 0, Math.PI * 2); c.fill()
  if (ring) { c.strokeStyle = ring; c.lineWidth = 2; c.stroke() }
  c.fillStyle = kind === 'player' ? '#2a2010' : '#fff1f4'
  c.font = `bold ${Math.round(geo.tw * (kind === 'imp' ? 0.24 : 0.3))}px system-ui`
  c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText(label ?? (kind === 'player' ? '3' : kind === 'imp' ? '1' : '3'), sx, sy - h + 1)
  c.restore()
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * (1 + f))))
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}
// a piece's position during the commit animation: along its waypoints from the turn's moves
function animPos(id, x, y, k) {
  if (!anim) return { x, y, a: 1 }
  const mv = anim.moves.filter(m => m.id === id)
  if (!mv.length) return { x, y, a: 1 }
  if (mv[0].phase === 'arrive') return { x, y, a: k }
  const pts = [mv[0].from, ...mv.map(m => m.to)]
  const seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)))
  const f = k * (pts.length - 1) - seg
  const a = pts[seg], b = pts[seg + 1]
  const fell = mv[mv.length - 1].fell
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, a: fell && seg === pts.length - 2 ? 1 - f : 1 }
}
function drawPieces(s, k) {
  const list = pieceList(s)
  // pieces that fell this turn still animate off the edge
  if (anim) for (const m of anim.moves) if (m.fell && !list.some(p => p.id === m.id)) {
    const src = m.id === 'p' ? { k: 'player' } : anim.from.mobs.find(q => q.id === m.id)
    if (src) list.push({ id: m.id, k: src.k, x: m.to[0], y: m.to[1] })
  }
  const pos = list.map(p => ({ ...p, ...animPos(p.id, p.x, p.y, k) })).filter(p => p.a > 0.02)
  pos.sort((a, b) => a.y - b.y)
  for (const p of pos) {
    if (s.status === 'dead' && p.id === 'p' && !anim) continue
    const [sx, sy] = proj(p.x + 0.5, p.y + 0.5)
    let ring = null
    if (p.id === 'p' && s.status === 'play' && deadly.get('wait') && !anim) ring = '#ff5d5d'
    drawDisc(sx, sy, p.k, p.a, ring)
    if (p.k === 'brute' && s.status === 'play' && !anim) {
      ctx.fillStyle = '#ffd6d6'; ctx.font = `${Math.round(geo.tw * 0.2)}px system-ui`; ctx.textAlign = 'center'
      ctx.fillText(S.bruteActs(s) ? 'acts' : 'rests', sx, sy - geo.th * 0.95)
    }
  }
}
function drawPreview(s) {
  if (!preview) return
  const s1 = preview.after, c = ctx
  const moves = s1.lastMoves || []
  // paths and ghosts
  const ids = new Set(moves.map(m => m.id))
  for (const id of ids) {
    const mv = moves.filter(m => m.id === id)
    if (mv[0].phase === 'arrive') {
      const [sx, sy] = proj(mv[0].to[0] + 0.5, mv[0].to[1] + 0.5)
      drawDisc(sx, sy, s1.mobs.find(m => m.id === id)?.k || 'imp', 0.35)
      continue
    }
    const pts = [mv[0].from, ...mv.map(m => m.to)].map(([x, y]) => proj(x + 0.5, y + 0.5))
    const fell = mv[mv.length - 1].fell
    const kind = id === 'p' ? 'player' : (s.mobs.find(m => m.id === id) || {}).k || 'imp'
    c.save()
    c.strokeStyle = fell ? '#ff5d5d' : id === 'p' ? '#ffd27a' : '#f0a0b4'
    c.lineWidth = id === 'p' ? 3 : 2
    c.setLineDash(fell ? [5, 4] : [])
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke()
    c.restore()
    const end = pts[pts.length - 1]
    if (fell) {
      const r = geo.tw * 0.18
      c.strokeStyle = '#ff5d5d'; c.lineWidth = 3
      c.beginPath(); c.moveTo(end[0] - r, end[1] - r); c.lineTo(end[0] + r, end[1] + r); c.moveTo(end[0] + r, end[1] - r); c.lineTo(end[0] - r, end[1] + r); c.stroke()
    } else {
      drawDisc(end[0], end[1], kind, 0.45, id === 'p' ? '#ffd27a' : null)
    }
  }
  if (preview.action.type === 'brace' || preview.action.type === 'wait') {
    const [sx, sy] = proj(s.player.x + 0.5, s.player.y + 0.5)
    c.fillStyle = '#ffd27a'; c.font = `bold ${Math.round(geo.tw * 0.22)}px system-ui`; c.textAlign = 'center'
    c.fillText(preview.action.type === 'brace' ? 'BRACE' : 'WAIT', sx, sy + geo.th * 0.75)
  }
  // the tilt arrow
  const tilt = s1.events.find(e => e.type === 'tilt')
  if (tilt) {
    const dx = tilt.nx ? tilt.sx : 0, dy = tilt.ny ? tilt.sy : 0
    const [ax, ay] = proj(S.SIZE / 2, S.SIZE / 2)
    const [bx, by] = proj(S.SIZE / 2 + dx * 1.6, S.SIZE / 2 + dy * 1.6)
    c.save()
    c.strokeStyle = 'rgba(255,214,120,0.85)'; c.fillStyle = 'rgba(255,214,120,0.85)'; c.lineWidth = Math.max(4, geo.tw * 0.1)
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke()
    const ang = Math.atan2(by - ay, bx - ax), hl = geo.tw * 0.35
    c.beginPath(); c.moveTo(bx + Math.cos(ang) * hl * 0.6, by + Math.sin(ang) * hl * 0.6)
    c.lineTo(bx + Math.cos(ang + 2.4) * hl, by + Math.sin(ang + 2.4) * hl)
    c.lineTo(bx + Math.cos(ang - 2.4) * hl, by + Math.sin(ang - 2.4) * hl); c.closePath(); c.fill()
    const n = Math.max(tilt.nx, tilt.ny)
    c.font = `bold ${Math.round(geo.tw * 0.26)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.lineWidth = 4; c.strokeStyle = 'rgba(20,16,30,0.9)'
    const label = `tips ${n}`
    c.strokeText(label, ax, ay - geo.th * 0.5); c.fillText(label, ax, ay - geo.th * 0.5)
    c.restore()
  }
}
// the two balance meters, as numbers at the plate's edges; while aiming, the number after the move
function drawMeters(s) {
  const c = ctx, b = S.balance(s)
  const h = preview ? preview.after.hist[preview.after.hist.length - 1] : null
  const t1 = b.t1
  const fs = Math.max(12, Math.round(geo.tw * 0.24))
  const fmt = (v, pos, neg) => v === 0 ? 'level' : `${AX[v > 0 ? pos : neg]} +${Math.abs(v)}/${t1}`
  // big number: the balance the plate settles on after the aimed move (or now, with no aim)
  const meter = (v, after, pos, neg, at) => {
    const aiming = after !== null && after !== undefined
    const show = aiming ? after : v
    const tip = Math.abs(show) >= t1
    const [x, y] = at(show === 0 ? pos : show > 0 ? pos : neg)
    c.save()
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = `bold ${fs}px system-ui`
    c.fillStyle = tip ? '#ff7b6b' : Math.abs(show) >= t1 - 1 ? '#ffd27a' : '#cfc8e0'
    c.fillText(fmt(show, pos, neg), x, y)
    c.font = `${Math.round(fs * 0.78)}px system-ui`
    c.fillStyle = '#a9a0bd'
    c.fillText(aiming ? 'now ' + (v === 0 ? 'level' : `${AX[v > 0 ? pos : neg]} +${Math.abs(v)}`) : 'now', x, y + fs * 1.05)
    c.restore()
  }
  const midE = proj(S.SIZE, S.SIZE / 2), midN = proj(S.SIZE / 2, 0), midS = proj(S.SIZE / 2, S.SIZE)
  meter(b.ex, h ? h.ex : null, 'e', 'w', side => [side === 'e' ? geo.w - geo.side * 0.5 : geo.side * 0.5, midE[1] - fs * 0.4])
  meter(b.ey, h ? h.ey : null, 's', 'n', side => side === 's' ? [midS[0], midS[1] + geo.th * 0.45 + fs * 0.8] : [midN[0], midN[1] - fs * 1.9])
}

// ---------- boot ----------
const params = new URLSearchParams(location.search)
rule = params.get('rule') === 'torque' ? 'torque' : 'half'
start(params.get('seed') || randomSeed())
requestAnimationFrame(frame)

// read-only test hook
window.counterweight = Object.freeze({
  state: () => JSON.parse(JSON.stringify(state)),
  get seed() { return seed },
  actions: () => JSON.parse(JSON.stringify(actionLog)),
  // client coordinates of a tile's centre, for pointer tests
  tileCenter(x, y) {
    const r = board.getBoundingClientRect()
    const [sx, sy] = proj(x + 0.5, y + 0.5)
    return [r.left + sx * (r.width / geo.w), r.top + sy * (r.height / geo.h)]
  },
})
