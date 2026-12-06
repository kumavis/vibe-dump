// Spool: rendering and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')

let state, prev = null, seed, actionLog = []
let hoverTile = -1, hoverAction = null   // what the pointer is over
let selected = null                       // keyboard / touch: picked but not yet done
let lastPointer = 'mouse'
let met = {}                              // per run: turns each monster's one-line intro was shown
let tile = 40, dpr = 1, ribH = 100, ribGap = 12, boardY = 112, cellW = 100

const COLORS = { you: '#f2c14e', goblin: '#8fd174', moth: '#c9a0ff', mirror: '#6fd3e0' }
const BEST_KEY = s => `spool.best.${s}`

// ---------- run lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
function start(newSeed) {
  seed = String(newSeed)
  state = S.newRun(seed)
  prev = null
  actionLog = []
  selected = null; hoverAction = null
  met = {}
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  window.history.replaceState(null, '', url)
  $('card').hidden = true
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  refresh()
}

// monster labels: g1, g2... numbered within the floor and kept when one dies, so the ribbon
// tags, the board and the status line all name the same monster
function label(s, who) {
  if (who === 'you') return 'you'
  const m = s.mons.find(o => o.id === who)
  return m ? kindLabel(s, m.kind, m.n) : '?'
}
function kindLabel(s, kind, n) {
  const g = S.KINDS[kind].glyph
  return s.floorKinds && s.floorKinds[kind] > 1 ? g + n : g
}
const labelFromDraw = (s, d) => d.who === 'you' ? 'you' : kindLabel(s, d.kind, d.n)

// ---------- acting ----------
function commit(a) {
  if (!a || state.status !== 'play' || !S.isLegal(state, a)) return
  prev = state
  state = S.step(state, a)
  actionLog.push(a)
  if (state.turn !== prev.turn) tickIntros()
  selected = null
  hoverAction = hoverTile >= 0 ? actionForTile(hoverTile) : null
  if (state.status !== 'play') endRun()
  refresh()
}
// keyboard and touch: an action that uses a number is picked first, then done on a second press
function choose(a) {
  if (!a || state.status !== 'play' || !S.isLegal(state, a)) return
  if (a.type === 'splice') { commit(a); return }
  const pv = S.preview(state, a)
  if (pv.draws.length === 0 && !pv.events.some(e => e.type === 'descend')) { commit(a); return }
  if (selected && S.sameAction(selected, a)) { commit(a); return }
  selected = a
  refresh()
}

// the action a click or tap on tile i means: a step or bump next to you, a wait on yourself,
// or one step along the shortest path toward a farther tile
function actionForTile(i) {
  if (i < 0 || !state || state.status !== 'play') return null
  const x = i % S.W, y = (i / S.W) | 0, p = state.p
  if (x === p.x && y === p.y) return { type: 'wait' }
  const dx = x - p.x, dy = y - p.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) === 1) {
    const d = S.DIRS.findIndex(([a, b]) => a === dx && b === dy)
    const a = { type: 'move', d }
    return S.isLegal(state, a) ? a : null
  }
  if (!S.passable(state, x, y) && !S.monAt(state, x, y)) return null
  const f = S.distField(state, x, y)
  if (f[S.idx(p.x, p.y)] < 0) return null
  let best = null, bv = f[S.idx(p.x, p.y)]
  for (const a of S.legalActions(state)) if (a.type === 'move') {
    const nx = p.x + S.DIRS[a.d][0], ny = p.y + S.DIRS[a.d][1]
    if (S.monAt(state, nx, ny)) continue
    const v = f[S.idx(nx, ny)]
    if (v >= 0 && v < bv) { bv = v; best = a }
  }
  return best
}
const shown = () => hoverAction || selected

// ---------- input ----------
const KEYDIR = {
  ArrowUp: 0, KeyW: 0, Numpad8: 0, KeyE: 1, Numpad9: 1, ArrowRight: 2, KeyD: 2, Numpad6: 2,
  KeyC: 3, Numpad3: 3, ArrowDown: 4, KeyS: 4, Numpad2: 4, KeyZ: 5, Numpad1: 5,
  ArrowLeft: 6, KeyA: 6, Numpad4: 6, KeyQ: 7, Numpad7: 7,
}
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  lastPointer = 'mouse' // keyboard players get the keyboard wording
  const c = ev.code
  if (c === 'KeyR') { start(randomSeed()); ev.preventDefault(); return }
  if (c === 'KeyT') { start(seed); ev.preventDefault(); return }
  if (state.status !== 'play') return
  hoverAction = null
  if (c in KEYDIR) { choose({ type: 'move', d: KEYDIR[c] }); ev.preventDefault(); return }
  if (c === 'Space' || c === 'Period' || c === 'Numpad5') { choose({ type: 'wait' }); ev.preventDefault(); return }
  if (c === 'KeyF') { choose({ type: 'splice' }); ev.preventDefault(); return }
  if ((c === 'Enter' || c === 'NumpadEnter') && selected) { commit(selected); ev.preventDefault(); return }
  if (c === 'Escape') { selected = null; refresh() }
})
function tileAt(ev) {
  const r = board.getBoundingClientRect()
  const sx = (ev.clientX - r.left) * (board.width / dpr) / r.width
  const sy = (ev.clientY - r.top) * (board.height / dpr) / r.height - boardY
  const x = Math.floor(sx / tile), y = Math.floor(sy / tile)
  return S.inB(x, y) && sy >= 0 ? S.idx(x, y) : -1
}
board.addEventListener('pointermove', ev => {
  if (ev.pointerType !== 'mouse') return
  const t = tileAt(ev)
  if (t === hoverTile) return
  hoverTile = t
  hoverAction = actionForTile(t)
  refresh()
})
board.addEventListener('pointerleave', () => { hoverTile = -1; hoverAction = null; refresh() })
board.addEventListener('pointerdown', ev => {
  lastPointer = ev.pointerType
  if (!state || state.status !== 'play') return
  const t = tileAt(ev)
  const a = actionForTile(t)
  if (!a) return
  if (ev.pointerType === 'mouse') { hoverTile = t; commit(a) } else choose(a)
})
function buttonAction(btn, a) {
  btn.addEventListener('pointerdown', ev => { lastPointer = ev.pointerType })
  btn.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && state.status === 'play' && S.isLegal(state, a)) { hoverAction = a; refresh() } })
  btn.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') { hoverAction = null; refresh() } })
  btn.addEventListener('click', () => {
    if (lastPointer === 'mouse' || a.type === 'splice') commit(a); else choose(a)
    if (lastPointer === 'mouse' && state.status === 'play' && S.isLegal(state, a)) { hoverAction = a; refresh() }
  })
}
buttonAction($('wait-btn'), { type: 'wait' })
buttonAction($('splice-btn'), { type: 'splice' })
$('new-btn').addEventListener('click', () => start(randomSeed()))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed))

// ---------- layout ----------
function resize() {
  const avail = Math.min(window.innerWidth - 32, 728)
  tile = Math.max(18, Math.floor(avail / S.W))
  const w = tile * S.W
  cellW = w / S.PARAMS.visible
  ribH = Math.round(Math.max(64, tile * 2.1))
  ribGap = Math.round(Math.max(10, tile * 0.35))
  boardY = ribH + ribGap
  const h = boardY + tile * S.H
  dpr = Math.min(2, window.devicePixelRatio || 1)
  board.width = w * dpr; board.height = h * dpr
  board.style.width = w + 'px'; board.style.height = h + 'px'
  draw()
}
window.addEventListener('resize', resize)

// ---------- drawing ----------
const numColor = v => `hsl(${(v - 1) * 24}, 70%, 34%)`
function rr(x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}
function drawTag(d, cx, y, s2) {
  // who eats it, and what happens
  const who = labelFromDraw(state, d)
  const col = d.who === 'you' ? COLORS.you : COLORS[d.kind]
  let res, bad = false
  if (d.who === 'you') res = d.act === 'wait' ? 'burn' : d.hit ? (d.kill ? 'kill' : 'hit') : 'miss'
  else if (d.act === 'flutter') res = 'eats'
  else { res = d.hit ? `hits −${d.dmg}` : 'miss'; bad = d.hit }
  if (d.who !== 'you' && d.kind === 'mirror' && d.act === 'attack') res = `${d.eff}: ${res}`
  const fs = Math.max(10, Math.round(tile * 0.34))
  ctx.font = `700 ${fs}px system-ui, sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const tw = Math.min(cellW - 6, Math.max(ctx.measureText(who).width, ctx.measureText(res).width) + 10)
  const th = fs * 2.3
  rr(cx - tw / 2, y, tw, th, 5)
  ctx.fillStyle = bad ? '#7a1f1f' : '#24222b'
  ctx.fill()
  ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke()
  ctx.fillStyle = col
  ctx.fillText(who, cx, y + fs * 0.65)
  ctx.font = `600 ${fs}px system-ui, sans-serif`
  ctx.fillStyle = bad ? '#ffd2c8' : d.hit ? '#bff0a6' : '#cfc8d8'
  ctx.fillText(res, cx, y + fs * 1.7)
  return y + th
}
// arcs end on the actor where it stands now, so you can tell who it is; the ghosts show moves
function actorPos(s2, d) {
  if (d.who === 'you') return { x: state.p.x, y: state.p.y }
  const m = state.mons.find(o => o.id === d.who)
  return m ? { x: m.x, y: m.y } : null
}

function draw() {
  if (!state) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const w = tile * S.W
  ctx.clearRect(0, 0, w, boardY + tile * S.H)
  const act = state.status === 'play' ? shown() : null
  const pv = act ? S.preview(state, act) : null
  const s2 = pv ? pv.state : state
  // ----- the dungeon -----
  const reach = new Set()
  for (const m of state.mons) if (m.awake) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (S.inB(m.x + dx, m.y + dy)) reach.add(S.idx(m.x + dx, m.y + dy))
  }
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const i = S.idx(x, y), t = state.tiles[i]
    const px = x * tile, py = boardY + y * tile
    if (t === S.WALL) {
      // walls that touch the floor get an edge, so rooms read as rooms
      let edge = false
      for (const [dx, dy] of S.DIRS) if (S.inB(x + dx, y + dy) && state.tiles[S.idx(x + dx, y + dy)] !== S.WALL) edge = true
      ctx.fillStyle = edge ? '#4a4558' : '#1e1d25'
      ctx.fillRect(px, py, tile, tile)
      if (edge) { ctx.fillStyle = '#3a3646'; ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4) }
      continue
    }
    ctx.fillStyle = reach.has(i) ? '#3d262b' : '#2c2a35'
    ctx.fillRect(px, py, tile, tile)
    ctx.strokeStyle = '#23212b'; ctx.lineWidth = 1
    ctx.strokeRect(px + 0.5, py + 0.5, tile - 1, tile - 1)
    if (t === S.STAIRS) {
      const sealed = S.sealed(state)
      ctx.fillStyle = sealed ? '#5d5668' : COLORS.you
      ctx.font = `700 ${Math.round(tile * 0.75)}px ui-monospace, monospace`
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText('>', px + tile / 2, py + tile / 2 + 1)
      if (sealed) { ctx.strokeStyle = '#8a8098'; ctx.lineWidth = 2; ctx.strokeRect(px + 3, py + 3, tile - 6, tile - 6) }
    }
  }
  // hovered / selected target
  if (act && act.type === 'move') {
    const tx = state.p.x + S.DIRS[act.d][0], ty = state.p.y + S.DIRS[act.d][1]
    ctx.strokeStyle = selected && !hoverAction ? COLORS.you : '#d8d0e6'
    ctx.lineWidth = 2
    ctx.strokeRect(tx * tile + 2, boardY + ty * tile + 2, tile - 4, tile - 4)
  }
  if (hoverTile >= 0 && hoverAction && hoverAction.type === 'move') {
    const hx = hoverTile % S.W, hy = (hoverTile / S.W) | 0
    if (S.cheb(hx, hy, state.p.x, state.p.y) > 1) {
      ctx.strokeStyle = '#6d6680'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5
      ctx.strokeRect(hx * tile + 3, boardY + hy * tile + 3, tile - 6, tile - 6); ctx.setLineDash([])
    }
  }
  // actors (where they stand now; the preview's moves show as faint ghosts)
  const fs = Math.round(tile * 0.62)
  const drawActor = (x, y, glyph, col, alpha, sub) => {
    const cx = x * tile + tile / 2, cy = boardY + y * tile + tile / 2
    ctx.globalAlpha = alpha
    ctx.beginPath(); ctx.arc(cx, cy, tile * 0.42, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill()
    ctx.fillStyle = '#17161c'; ctx.font = `800 ${fs}px ui-monospace, monospace`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(glyph, cx, cy + 1)
    if (sub) {
      ctx.font = `700 ${Math.max(9, Math.round(tile * 0.3))}px system-ui, sans-serif`
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'
      ctx.fillText(sub, x * tile + 2, boardY + y * tile + 1)
    }
    ctx.globalAlpha = 1
  }
  if (pv) for (const e of pv.events) if (e.type === 'mmove') {
    const m = state.mons.find(o => o.id === e.id)
    drawActor(e.to[0], e.to[1], S.KINDS[m.kind].glyph, COLORS[m.kind], 0.25)
    const fx = e.from[0] * tile + tile / 2, fy = boardY + e.from[1] * tile + tile / 2
    const tx = e.to[0] * tile + tile / 2, ty = boardY + e.to[1] * tile + tile / 2
    ctx.strokeStyle = COLORS[m.kind]; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.setLineDash([4, 3])
    ctx.beginPath(); ctx.moveTo(fx + (tx - fx) * 0.45, fy + (ty - fy) * 0.45); ctx.lineTo(tx - (tx - fx) * 0.2, ty - (ty - fy) * 0.2); ctx.stroke()
    ctx.setLineDash([]); ctx.globalAlpha = 1
  }
  for (const m of state.mons) {
    const lab = label(state, m.id)
    drawActor(m.x, m.y, S.KINDS[m.kind].glyph, COLORS[m.kind], m.awake ? 1 : 0.45, lab.length > 1 ? lab.slice(1) : '')
    const cx = m.x * tile + tile / 2, by = boardY + m.y * tile + tile - 3
    const max = S.PARAMS.kinds[m.kind].hp
    for (let k = 0; k < max; k++) {
      ctx.fillStyle = k < m.hp ? '#ff7a6a' : '#4a4458'
      ctx.fillRect(cx - max * 3.5 + k * 7, by - 3, 5, 3)
    }
    ctx.font = `700 ${Math.max(9, Math.round(tile * 0.27))}px system-ui, sans-serif`
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = '#e8e2f0'
    ctx.fillText(`${S.PARAMS.kinds[m.kind].guard}+`, m.x * tile + tile - 1, boardY + m.y * tile + 1)
    if (!m.awake) { ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#a9a2b4'; ctx.fillText('z', m.x * tile + 2, boardY + m.y * tile + tile - 1) }
  }
  if (pv) for (const e of pv.events) if (e.type === 'kill') {
    const m = state.mons.find(o => o.id === e.id)
    if (!m) continue
    const cx = m.x * tile + tile / 2, cy = boardY + m.y * tile + tile / 2, r = tile * 0.36
    ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r); ctx.stroke()
  }
  if (pv && (pv.state.p.x !== state.p.x || pv.state.p.y !== state.p.y) && pv.state.floor === state.floor) {
    drawActor(pv.state.p.x, pv.state.p.y, '@', COLORS.you, 0.3)
  }
  drawActor(state.p.x, state.p.y, '@', COLORS.you, 1)

  // ----- the ribbon -----
  const rs = pv && act.type === 'splice' ? s2 : state // a splice preview shows the swapped ribbon
  const numH = Math.round(ribH * 0.46)
  ctx.fillStyle = '#c9bb9b'
  ctx.fillRect(0, 2, w, numH + 4)
  for (let k = 0; k < S.PARAMS.visible; k++) {
    const i = rs.head + k
    const x0 = k * cellW
    ctx.fillStyle = k === 0 ? '#fff4d8' : '#efe3c8'
    ctx.fillRect(x0 + 2, 4, cellW - 4, numH)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    if (i < rs.spool.length) {
      const v = rs.spool[i]
      ctx.fillStyle = numColor(v)
      ctx.font = `800 ${Math.round(numH * 0.78)}px ui-monospace, Menlo, monospace`
      ctx.fillText(String(v), x0 + cellW / 2, 4 + numH / 2 + 2)
      if (pv && act.type === 'splice' && k < 2) {
        ctx.fillStyle = '#7a5a1c'; ctx.font = `700 ${Math.max(10, Math.round(tile * 0.3))}px system-ui`
        ctx.fillText('swap', x0 + cellW / 2, 4 + numH - 7)
      }
    } else {
      ctx.fillStyle = '#9b8f78'; ctx.font = `600 ${Math.round(numH * 0.3)}px system-ui`
      ctx.fillText('end', x0 + cellW / 2, 4 + numH / 2)
    }
    if (k === 0) {
      ctx.fillStyle = '#b08f3a'
      ctx.fillRect(x0 + 2, 4 + numH - 4, cellW - 4, 4)
      if (cellW >= 90) {
        ctx.fillStyle = '#7a6a48'; ctx.font = `700 ${Math.max(9, Math.round(tile * 0.26))}px system-ui`
        ctx.textAlign = 'left'; ctx.textBaseline = 'top'
        ctx.fillText('next', x0 + 6, 6)
      }
    }
  }
  // tags and arcs for the previewed action
  const tagY = 4 + numH + 6
  if (pv && act.type !== 'splice') {
    let beyond = 0
    for (const d of pv.draws) {
      const k = d.i - state.head
      if (k < 0 || k >= S.PARAMS.visible) { beyond++; continue }
      const cx = k * cellW + cellW / 2
      const bottom = drawTag(d, cx, tagY, s2)
      const pos = actorPos(s2, d)
      if (pos) {
        const ax = pos.x * tile + tile / 2, ay = boardY + pos.y * tile + tile / 2
        const col = d.who === 'you' ? COLORS.you : COLORS[d.kind]
        ctx.strokeStyle = col; ctx.globalAlpha = 0.85; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(cx, bottom)
        ctx.quadraticCurveTo(cx, (bottom + ay) / 2, ax, ay - tile * 0.42)
        ctx.stroke(); ctx.globalAlpha = 1
      }
    }
    if (beyond) {
      ctx.fillStyle = '#ffb36b'; ctx.font = `700 ${Math.max(10, Math.round(tile * 0.3))}px system-ui`
      ctx.textAlign = 'right'; ctx.textBaseline = 'top'
      ctx.fillText(`+${beyond} past the ribbon`, w - 4, tagY + tile * 0.9)
    }
    if (!pv.draws.length) {
      ctx.fillStyle = '#a9a2b4'; ctx.font = `600 ${Math.max(11, Math.round(tile * 0.32))}px system-ui`
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'
      ctx.fillText('No numbers used', w / 2, tagY + 4)
    }
  } else if (!pv && state.status === 'play') {
    ctx.fillStyle = '#7d768c'; ctx.font = `600 ${Math.max(11, Math.round(tile * 0.3))}px system-ui`
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'
    ctx.fillText('Hover a tile or press a direction: tags show who eats each number', w / 2, tagY + 4, w - 8)
  }
}

// ---------- text around the board ----------
function describeAction(a) {
  if (!a) return ''
  const pv = S.preview(state, a)
  const name = S.actionPhrase(state, a)
  if (a.type === 'splice') return `<b>Splice</b>: the next two numbers swap (${state.spool[state.head]} and ${state.spool[state.head + 1]}). Uses a charge, no number.`
  if (pv.events.some(e => e.type === 'descend')) return `<b>${name}</b> takes the stairs.`
  if (!pv.draws.length) return `<b>${name}</b>: no numbers used.`
  const parts = pv.draws.map(d => {
    const lab = labelFromDraw(state, d)
    const t = S.describeDraw(d).replace(/^the [a-z-]+/, lab).replace(/the (goblin|moth|mirror-beast)/, (_, k) => d.tkind ? kindLabel(state, d.tkind, d.tn) : k)
    return d.who !== 'you' && d.hit ? `<span class="hurt">${t}</span>` : d.who === 'you' && d.hit ? `<span class="good">${t}</span>` : t
  })
  return `<b>${name}</b>: ${parts.join('; ')}.`
}
function lastTurnText() {
  if (!prev) return 'Hover a tile or press a direction to preview it. Steps that use no number happen at once.'
  const ds = state.events.filter(e => e.type === 'draw')
  const ko = state.events.some(e => e.type === 'knockout')
  const desc = state.events.some(e => e.type === 'descend')
  const bits = ds.map(d => S.describeDraw(d).replace(/^the [a-z-]+/, labelFromDraw(prev, d)))
  if (ko) bits.push('<span class="hurt">you are knocked down and start the room again</span>')
  if (desc) return `You take the stairs to floor ${state.floor + 1}.`
  return bits.length ? `Last turn: ${bits.join('; ')}.` : 'Last turn used no numbers.'
}
const INTRO = {
  moth: 'The moth eats a number every turn, near you or not. Each one it eats shifts who gets the rest, and drains the spool.',
  mirror: 'The mirror-beast attacks with 7 minus its number, so low numbers are its hits. Feed it 5s and 6s.',
}
function promptText() {
  const h = S.hint(state)
  if (h) return h
  if (state.status !== 'play') return ''
  for (const kind of ['moth', 'mirror']) {
    if (state.mons.some(m => m.awake && m.kind === kind) && (met[kind] || 0) < 6) return INTRO[kind]
  }
  return ''
}
function refresh() {
  if (!state) return
  const p = state.p
  $('floor').textContent = `Floor ${state.floor + 1}/${S.PARAMS.floors}`
  $('hp').textContent = `HP ${Math.max(0, p.hp)}/${S.PARAMS.maxHp}`
  $('guard').textContent = `Guard ${S.PARAMS.guard}`
  const left = S.spoolLeft(state)
  $('left').textContent = `Spool ${left}`
  $('left').classList.toggle('low', left <= 15)
  $('charges').textContent = `Splice ${p.charges}`
  const h = state.spool[state.head]
  $('wait-btn').textContent = state.status === 'play' && h ? `Wait: burn the ${h} (Space)` : 'Wait (Space)'
  $('splice-btn').textContent = `Splice ×${p.charges} (F)`
  $('splice-btn').disabled = !(state.status === 'play' && S.isLegal(state, { type: 'splice' }))
  $('wait-btn').disabled = state.status !== 'play'
  $('wait-btn').classList.toggle('selected', !!selected && selected.type === 'wait')
  const pt = promptText()
  $('prompt').textContent = pt
  $('prompt').hidden = !pt
  const st = $('status')
  if (state.status !== 'play') st.innerHTML = ''
  else if (shown()) st.innerHTML = describeAction(shown()) + (selected && !hoverAction ? (lastPointer === 'mouse' ? ' <b>Press again or Enter to do it.</b>' : ' <b>Tap again to do it.</b>') : '')
  else st.innerHTML = lastTurnText()
  const best = readBest()
  $('best').textContent = best ? `· best on this seed: ${best === S.PARAMS.floors + 1 ? 'won' : 'floor ' + best}` : ''
  draw()
}
// count turns each intro has been on screen (once per committed action)
function tickIntros() {
  for (const kind of ['moth', 'mirror']) if (state.mons.some(m => m.awake && m.kind === kind)) met[kind] = (met[kind] || 0) + 1
}

// ---------- the end ----------
function readBest() { try { return +localStorage.getItem(BEST_KEY(seed)) || 0 } catch { return 0 } }
function writeBest(v) { try { if (v > readBest()) localStorage.setItem(BEST_KEY(seed), String(v)) } catch { /* storage unavailable */ } }
function endRun() {
  writeBest(state.status === 'won' ? S.PARAMS.floors + 1 : state.floor + 1)
  const e = S.describeEnd(state, prev)
  $('card-title').textContent = e.title
  $('card-cause').textContent = e.cause
  $('card-lesson').textContent = e.lesson
  $('card-facts').textContent = `Floor ${state.floor + 1} · ${state.head} numbers drawn · ${state.kills} kills · ${state.stats.misses} missed swings · ${state.stats.waits} waits · ${state.knockouts} knock-downs`
  const rib = $('card-ribbon')
  rib.textContent = ''
  const fatal = state.cause === 'killed' && state.killer ? state.killer.i : -1
  for (const d of state.eaten) {
    const sp = document.createElement('span')
    const kind = d.who === 'you' ? 'you' : d.kind
    sp.className = kind + (d.who !== 'you' && d.hit ? ' hurt' : '') + (d.i === fatal ? ' fatal' : '')
    const who = d.who === 'you' ? (d.act === 'wait' ? 'w' : '@') : S.KINDS[d.kind].glyph
    sp.title = `#${d.i + 1}, floor ${d.floor + 1}: ${S.describeDraw(d)}`
    sp.innerHTML = `${d.v}<i>${who}${d.hit ? '✓' : ''}</i>`
    rib.appendChild(sp)
  }
  $('card-seed').textContent = seed
  $('card-seed').href = `?seed=${encodeURIComponent(seed)}`
  $('card').hidden = false
  $('card').scrollIntoView({ block: 'nearest' })
}

// ---------- boot ----------
const urlSeed = new URL(location.href).searchParams.get('seed')
start(urlSeed || randomSeed())
resize()

window.spool = {
  state: () => JSON.parse(JSON.stringify(state)),
  get seed() { return seed },
  actions: () => actionLog.slice(),
  layout: () => ({ tile, boardY, W: S.W, H: S.H }),
  preview: a => S.preview(state, a).draws.map(d => ({ i: d.i, v: d.v, who: d.who, act: d.act, hit: !!d.hit })),
}
