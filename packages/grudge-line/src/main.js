// Grudge Line: rendering and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')
const KEY = 'grudge-line.'
const store = {
  get: k => { try { return localStorage.getItem(KEY + k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(KEY + k, v) } catch { /* storage unavailable */ } },
  del: k => { try { localStorage.removeItem(KEY + k) } catch { /* storage unavailable */ } },
}

let state, seed, aim = null, dropMode = false, hover = -1, confirmKey = null, confirmT = 0
let tile = 40, dpr = 1
const ITEM_COLOR = { knife: '#d6d2cc', sling: '#e8d35a', draught: '#6fc7e8', hook: '#b78bf0', spear: '#ff8a3a' }
const ZONE_RGB = { strike: '224,82,74', lunge: '224,82,74', fire: '255,138,58', pull: '183,139,240', shot: '232,211,90' }
const MON_COLOR = { rat: '#c9b79c', wolf: '#9fb3c8', goblin: '#8fc98a', brute: '#d08a5c' }
const cap = t => t[0].toUpperCase() + t.slice(1)

// ---------- saga lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
function start(newSeed, fresh) {
  seed = String(newSeed)
  let saved = null
  if (!fresh) { try { saved = JSON.parse(store.get('saga.' + seed)) } catch { saved = null } }
  state = saved && saved.v === 1 && saved.seed === seed ? saved : S.newSaga(seed)
  store.set('last', seed)
  aim = null; dropMode = false
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  window.history.replaceState(null, '', url)
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  $('card-epitaph').value = ''
  save()
  render()
  if (state.status === 'play') announceFloor()
}
function save() { store.set('saga.' + seed, JSON.stringify(state)) }
function abandon(newSeed) {
  store.del('saga.' + seed)
  start(newSeed, true)
}
const guided = () => store.get('taught') !== '1' && state.heirs.length <= 2

// ---------- acting ----------
function act(a) {
  if (state.status !== 'play') return
  if (!S.isLegal(state, a)) { say(blockedReason(a)); return }
  state = S.step(state, a)
  aim = null; dropMode = false
  for (const e of state.events) {
    if (e.type === 'avenged') {
      const f = S.nemesisFacts(state, state.nemeses[e.nem])
      say(`${f.name} is dead. What it held lies where it fell.`)
    }
    if (e.type === 'floor') announceFloor()
  }
  // the guided prompt covers a player's first two lives
  if (state.status !== 'play' && state.heirs.length >= 2) store.set('taught', '1')
  save()
  render()
}
function nextHeir() {
  if (state.status !== 'dead') return
  state = S.step(state, { type: 'next', epitaph: $('card-epitaph').value })
  $('card-epitaph').value = ''
  save()
  render()
  if (state.status === 'play') announceFloor()
}
function announceFloor() {
  const here = state.nemeses.filter(n => n.floor === state.life.floor && n.status === 'waiting')
  if (here.length) say(here.map(n => S.nemesisFacts(state, n).line).join(' '), 6000)
}
function blockedReason(a) {
  if (a.type === 'move') return 'A wall is in the way.'
  if (a.type === 'use') return 'That item has no charges left on this floor.'
  if (a.type === 'take') return 'Nothing to take here, or your hands are full (drop something first).'
  return 'You can\'t do that now.'
}

let toastT = 0
function say(text, ms = 3200) {
  const t = $('toast')
  t.textContent = text
  t.classList.add('show')
  clearTimeout(toastT)
  toastT = setTimeout(() => t.classList.remove('show'), ms)
}

// ---------- input ----------
const KEYDIR = {
  ArrowUp: 0, KeyW: 0, Numpad8: 0, KeyE: 1, Numpad9: 1, ArrowRight: 2, KeyD: 2, Numpad6: 2, KeyC: 3, Numpad3: 3,
  ArrowDown: 4, KeyS: 4, Numpad2: 4, KeyZ: 5, Numpad1: 5, ArrowLeft: 6, KeyA: 6, Numpad4: 6, KeyQ: 7, Numpad7: 7,
}
function useSlot(slot) {
  if (state.status !== 'play') return
  const you = state.life.you, id = you.items[slot]
  if (id == null) { say('Nothing in that hand.'); return }
  if (dropMode) { act({ type: 'drop', slot }); return }
  const t = S.ITEMS[state.items[id].type].trick
  if (!t) { say(`The ${S.ITEMS[state.items[id].type].name} has no trick; it adds to your strikes.`); return }
  if (state.items[id].charges <= 0) { say('No charges left on this floor.'); return }
  if (t.kind === 'heal') { act({ type: 'use', slot }); return }
  aim = aim && aim.slot === slot ? null : { slot }
  dropMode = false
  if (aim) say(`Aim the ${S.ITEMS[state.items[id].type].name}: a direction key, or tap a tile in line. Esc cancels.`)
  render()
}
function confirmed(k, text) {
  if (state.status === 'won' || state.status === 'lost') return true
  const now = performance.now()
  if (confirmKey === k && now - confirmT < 3000) { confirmKey = null; return true }
  confirmKey = k; confirmT = now
  say(text)
  return false
}
window.addEventListener('keydown', e => {
  const inInput = e.target && e.target.tagName === 'INPUT'
  if (e.key === 'Enter' && state.status === 'dead') { e.preventDefault(); nextHeir(); return }
  if (inInput) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'KeyR') { if (confirmed('r', 'Press R again to abandon this saga and start a new one.')) abandon(randomSeed()); return }
  if (e.code === 'KeyT') { if (confirmed('t', 'Press T again to restart this seed from its first heir.')) abandon(seed); return }
  if (state.status !== 'play') return
  if (e.code === 'Escape') { aim = null; dropMode = false; render(); return }
  if (e.code === 'Space' || e.code === 'Period' || e.code === 'Numpad5') { e.preventDefault(); act({ type: 'wait' }); return }
  if (e.code === 'Digit1' || e.code === 'Digit2') { e.preventDefault(); useSlot(e.code === 'Digit1' ? 0 : 1); return }
  if (e.code === 'KeyX') { dropMode = !dropMode; aim = null; say(dropMode ? 'Drop which? Press 1 or 2.' : 'Not dropping.'); render(); return }
  if (e.code === 'KeyG') { act({ type: 'take' }); return }
  let d = KEYDIR[e.code]
  if (d === undefined) return
  e.preventDefault()
  if (aim) act({ type: 'use', slot: aim.slot, d })
  else act({ type: 'move', d })
})

function tileAt(ev) {
  const r = board.getBoundingClientRect()
  const x = Math.floor((ev.clientX - r.left) / (r.width / S.W)), y = Math.floor((ev.clientY - r.top) / (r.height / S.H))
  return S.inB(x, y) ? [x, y] : null
}
board.addEventListener('pointermove', ev => {
  const t = tileAt(ev)
  const h = t ? S.idx(t[0], t[1]) : -1
  if (h !== hover) { hover = h; render() }
})
board.addEventListener('pointerleave', () => { hover = -1; render() })
board.addEventListener('click', ev => {
  if (state.status !== 'play') return
  const t = tileAt(ev)
  if (!t) return
  const [x, y] = t, you = state.life.you, tiles = state.floors[state.life.floor].tiles
  if (aim) {
    const it = state.items[you.items[aim.slot]], tr = S.ITEMS[it.type].trick
    for (let d = 0; d < 8; d++) if (S.lineTiles(tiles, you.x, you.y, d, tr.range).some(([a, b]) => a === x && b === y)) { act({ type: 'use', slot: aim.slot, d }); return }
    aim = null; render(); return
  }
  if (x === you.x && y === you.y) { act({ type: 'wait' }); return }
  if (S.cheb(x, y, you.x, you.y) === 1) { act({ type: 'move', d: S.dirTo(you.x, you.y, x, y) }); return }
  const dm = S.distMap(tiles, x, y)
  let best = -1, bd = dm[S.idx(you.x, you.y)]
  for (let d = 0; d < 8; d++) {
    if (!S.canStep(tiles, you.x, you.y, d)) continue
    const j = S.idx(you.x + S.DIRS[d][0], you.y + S.DIRS[d][1])
    if (dm[j] < bd) { bd = dm[j]; best = d }
  }
  if (best >= 0) act({ type: 'move', d: best })
})
$('wait-btn').onclick = () => act({ type: 'wait' })
$('take-btn').onclick = () => act({ type: 'take' })
$('card-next').onclick = nextHeir
$('card-new').onclick = () => abandon(randomSeed())
$('card-retry').onclick = () => abandon(seed)
$('abandon-btn').onclick = () => {
  const b = $('abandon-btn')
  if (b.dataset.armed === '1') { b.dataset.armed = ''; b.textContent = 'Abandon saga'; abandon(randomSeed()); return }
  b.dataset.armed = '1'; b.textContent = 'Really abandon? Click again'
  setTimeout(() => { b.dataset.armed = ''; b.textContent = 'Abandon saga' }, 3000)
}
window.addEventListener('resize', () => render())

// ---------- text ----------
function promptText() {
  if (!guided() || state.status !== 'play') return ''
  const L = state.life, you = L.you
  const th = S.threatMap(state)
  const near = S.DIRS.some(([dx, dy]) => S.inB(you.x + dx, you.y + dy) && th[S.idx(you.x + dx, you.y + dy)] > 0) || th[S.idx(you.x, you.y)] > 0
  if (state.heirs.length === 1) {
    if (L.floor === 0 && state.turn < 3) return 'Walk with the arrow keys, WASD or a tap. Take the stairs (>) down; get out of the bottom of floor 5.'
    if (near) return 'Tinted tiles show where a creature will hit you at the end of your turn, and for how much. Let it walk to you and you strike first.'
    if (you.items.length > 1) return 'Whatever kills you takes the most valuable thing you carry, here the ' + S.ITEMS[state.items[you.items.reduce((b, id) => (S.itemValue(state, id) > S.itemValue(state, b) ? id : b))].type].name + ', and keeps it for your heir.'
    return 'Whatever kills you takes the most valuable thing you carry and waits on that floor for your heir.'
  }
  const nem = state.nemeses.find(n => n.status === 'waiting')
  if (!nem) return ''
  const f = S.nemesisFacts(state, nem)
  const holds = f.holds.length ? ` It holds the ${f.holds.map(h => h.name).join(' and ')}: ${f.holds[0].text}` : ''
  const took = f.first.took ? ` and took the ${S.ITEMS[f.first.took].name}` : ''
  if (L.floor === nem.floor) return `${f.name}, ringed in red, killed ${f.first.heir}${took}.${holds} Kill it to get that back, or go round it to the stairs.`
  return `${f.name} (a ${f.kind}) killed ${f.first.heir}${took}. It waits on floor ${nem.floor + 1}.${holds}`
}

function describeTile(i) {
  if (i < 0 || !state.life) return ''
  const x = i % S.W, y = (i / S.W) | 0, L = state.life
  const m = S.monAt(state, x, y)
  if (m) {
    const it = S.intentOf(state, m)
    const holds = m.items.length ? ' Holds ' + m.items.map(id => `${S.ITEMS[state.items[id].type].name} (${S.ITEMS[state.items[id].type].text})`).join('; ') + '.' : ''
    const head = m.nem != null ? S.nemesisFacts(state, state.nemeses[m.nem]).line : `A ${S.CREATURES[m.kind].name}, ${m.hp}/${m.maxHp} health, strikes for ${S.strikeDamage(state, m)}. ${S.CREATURES[m.kind].habit}${holds}`
    return `${head} If you stay put: ${intentWords(m, it)}.`
  }
  if (L.you.x === x && L.you.y === y) return `You: ${L.you.hp}/${L.you.maxHp} health, strike for ${S.strikeDamage(state, L.you)}.` + (L.you.burn ? ` Burning: 1 damage next turn (${L.you.burn} left).` : '')
  const corpse = state.corpses.find(c => c.floor === L.floor && c.x === x && c.y === y)
  const g = S.groundAt(state, L.floor, x, y)
  let t = ''
  if (corpse) { const h = state.heirs[corpse.heir]; t += `${h.name}'s body.${corpse.epitaph ? ` "${corpse.epitaph}"` : ''} ` }
  if (g.length) t += 'Lying here: ' + g.map(o => `${S.ITEMS[state.items[o.id].type].name} (${S.ITEMS[state.items[o.id].type].text})`).join('; ')
  const tiles = state.floors[L.floor].tiles
  if (!t && tiles[i] === '>') t = state.life.floor === S.PARAMS.floors - 1 ? 'The way out of the well.' : 'Stairs down.'
  return t
}
function intentWords(m, it) {
  if (it.type === 'sleep') return 'asleep until you come within ' + S.PARAMS.wakeRange
  if (it.type === 'drink') return 'drinks its Draught'
  if (it.type === 'strike') return `strikes you for ${S.strikeDamage(state, m)}`
  if (it.type === 'lunge') return `lunges and strikes you for ${S.strikeDamage(state, m)}`
  if (it.type === 'trick') { const t = S.ITEMS[state.items[it.item].type]; return `uses the ${t.name} on you` }
  if (it.type === 'rest') return 'rests this turn (slow)'
  return 'steps toward you'
}

// ---------- drawing ----------
function size() {
  const avail = Math.min($('stage').parentElement.clientWidth || 600, 640)
  tile = Math.max(18, Math.min(42, Math.floor(avail / S.W)))
  dpr = window.devicePixelRatio || 1
  const w = tile * S.W, h = tile * S.H
  if (board.width !== w * dpr || board.height !== h * dpr) {
    board.width = w * dpr; board.height = h * dpr
    board.style.width = w + 'px'; board.style.height = h + 'px'
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function render() {
  size()
  renderHud()
  renderBoard()
  renderSlots()
  renderSaga()
  renderCard()
  const p = $('prompt'), t = promptText()
  p.textContent = t; p.hidden = !t
  $('status').textContent = (hover >= 0 && describeTile(hover)) || lastLog()
}
function lastLog() {
  if (!state.life) return ''
  return state.life.log.slice(-2).map(e => e.text).join(' ')
}

function renderHud() {
  const h = S.curHeir(state)
  $('heir').textContent = `${h.name}, heir ${state.heirs.length}/${S.PARAMS.heirs}`
  if (!state.life) { $('floor').textContent = 'The line is over'; $('hp').textContent = ''; $('draught').textContent = ''; return }
  const L = state.life
  $('floor').textContent = `Floor ${L.floor + 1}/${S.PARAMS.floors}`
  $('hp').textContent = `Health ${L.you.hp}/${L.you.maxHp}` + (L.you.burn ? ` · burning` : '')
  $('hp').classList.toggle('low', L.you.hp <= 3)
  const w = S.wandererIn(state)
  $('draught').textContent = `Wanderer in ${w}`
  $('draught').classList.toggle('now', w <= 3)
}

function renderSlots() {
  const el = $('slots')
  el.innerHTML = ''
  if (!state.life) return
  const you = state.life.you
  for (let k = 0; k < S.PARAMS.slots; k++) {
    const id = you.items[k]
    const d = document.createElement('div')
    d.className = 'slot' + (id == null ? ' empty' : '')
    if (id == null) { d.innerHTML = `<b>${k + 1}. empty hand</b><br>Walk over an item to pick it up.`; el.appendChild(d); continue }
    const it = state.items[id], def = S.ITEMS[it.type], t = def.trick
    d.innerHTML = `<span class="v">worth ${def.value}</span><b style="color:${ITEM_COLOR[it.type]}">${k + 1}. ${def.name}</b>${t ? ` · ${it.charges}/${t.charges} left` : ''}<br>${def.text}`
    const row = document.createElement('div'); row.className = 'row'
    if (t) {
      const u = document.createElement('button'); u.type = 'button'; u.textContent = `Use (${k + 1})`
      u.disabled = it.charges <= 0 || state.status !== 'play'
      u.setAttribute('aria-pressed', aim && aim.slot === k ? 'true' : 'false')
      u.onclick = () => useSlot(k); row.appendChild(u)
    }
    const dr = document.createElement('button'); dr.type = 'button'; dr.className = 'ghost'; dr.textContent = 'Drop'
    dr.disabled = state.status !== 'play'
    dr.onclick = () => act({ type: 'drop', slot: k }); row.appendChild(dr)
    d.appendChild(row)
    el.appendChild(d)
  }
  $('take-btn').disabled = !S.legalActions(state).some(a => a.type === 'take')
}

function renderSaga() {
  const well = $('well'); well.innerHTML = ''
  for (let f = 0; f < S.PARAMS.floors; f++) {
    const li = document.createElement('li')
    if (state.life && state.life.floor === f && state.status === 'play') li.className = 'here'
    let h = `<div class="fl">Floor ${f + 1}${state.life && state.life.floor === f && state.status === 'play' ? ' · you are here' : ''}</div>`
    for (const n of state.nemeses.filter(n => n.floor === f)) {
      const x = S.nemesisFacts(state, n)
      if (n.status === 'avenged') { h += `<div class="nem avenged"><b>${x.name}</b>, ${x.kind}: dead${x.avengedBy ? `, avenged by ${x.avengedBy}` : ''}.</div>`; continue }
      h += `<div class="nem"><b>${x.name}</b>, ${x.kind}, ${x.hp}/${x.maxHp} health. ${x.origin}${x.since.length ? ' Since then it ' + x.since.join(', ') + '.' : ''}`
      if (x.holds.length) h += ` <span class="holds">Holds ${x.holds.map(o => `<span style="color:${ITEM_COLOR[o.type]}">${o.name}</span>: ${o.text}`).join(' ')}</span>`
      h += '</div>'
    }
    const groups = new Map()
    for (const g of state.ground.filter(g => g.floor === f)) {
      const k = g.x + ',' + g.y; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g.id)
    }
    for (const c of state.corpses.filter(c => c.floor === f)) if (!groups.has(c.x + ',' + c.y)) groups.set(c.x + ',' + c.y, [])
    for (const [k, ids] of groups) {
      const [x, y] = k.split(',').map(Number)
      const c = state.corpses.filter(c => c.floor === f && c.x === x && c.y === y).map(c => state.heirs[c.heir].name)
      const names = ids.map(id => `<span style="color:${ITEM_COLOR[state.items[id].type]}">${S.ITEMS[state.items[id].type].name}</span>`).join(', ')
      h += `<div class="cache">${c.length ? `${c.join(' and ')}'s body` : 'Lying here'}${names ? ': ' + names : ''}</div>`
    }
    li.innerHTML = h
    well.appendChild(li)
  }
  const tree = $('tree'); tree.innerHTML = ''
  for (const h of state.heirs) {
    const li = document.createElement('li'); li.className = h.status
    let t = `<b>${h.name}</b>`
    if (h.status === 'alive') t += state.life ? `, on floor ${state.life.floor + 1} now` : ''
    if (h.status === 'won') t += ' climbed out of the well'
    if (h.status === 'dead') {
      const n = h.killedBy != null ? state.nemeses[h.killedBy] : null
      t += `, killed on floor ${h.floorDied + 1}${n ? ` by ${S.nemName(n)}` : ''}${h.took ? `, who took the ${S.ITEMS[h.took].name}` : ''}`
    }
    if (h.avenged.length) t += `. Avenged ${h.avenged.map(id => state.nemeses[id].deeds.map(d => d.heir).join(' and ')).join(', ')} by killing ${h.avenged.map(id => state.nemeses[id].name).join(' and ')}`
    t += '.'
    if (h.epitaph) t += ` <span class="epit">"${escapeHtml(h.epitaph)}"</span>`
    li.innerHTML = t
    tree.appendChild(li)
  }
  for (let k = state.heirs.length; k < S.PARAMS.heirs; k++) {
    const li = document.createElement('li'); li.className = 'unborn small'; li.textContent = `${state.family[k]}, waiting at the top`
    tree.appendChild(li)
  }
}
const escapeHtml = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function renderCard() {
  const card = $('card')
  const st = state.status
  if (st === 'play') { card.hidden = true; return }
  card.hidden = false
  const d = state.lastDeath
  const log = $('card-log'); log.innerHTML = ''
  $('card-epitaph-row').hidden = st !== 'dead'
  $('card-next').hidden = st !== 'dead'
  if (st === 'dead') {
    const h = S.curHeir(state)
    const last = state.heirs.length >= S.PARAMS.heirs
    $('card-title').textContent = `${h.name} is dead`
    $('card-cause').textContent = d.line + (d.killer != null ? ` It now waits on floor ${d.floor + 1}.` : '')
    $('card-saved').textContent = 'What would have saved you: ' + d.saved
    for (const t of d.log) { const li = document.createElement('li'); li.textContent = t; log.appendChild(li) }
    $('card-next').textContent = last ? 'End the line (Enter)' : `Send ${state.family[state.heirs.length]} down (Enter)`
    if (document.activeElement !== $('card-epitaph')) setTimeout(() => { if (!$('card').hidden && state.status === 'dead') $('card-epitaph').focus({ preventScroll: true }) }, 50)
  } else if (st === 'won') {
    const h = S.curHeir(state)
    const av = state.nemeses.filter(n => n.avengedBy).length
    $('card-title').textContent = `${h.name} climbed out of the well`
    $('card-cause').textContent = `Heir ${state.heirs.length} of ${S.PARAMS.heirs}, after ${state.turn} turns. ${av} nemes${av === 1 ? 'is' : 'es'} avenged, ${state.nemeses.filter(n => n.status === 'waiting').length} still waiting below.`
    $('card-saved').textContent = ''
  } else {
    $('card-title').textContent = 'The line has ended'
    $('card-cause').textContent = d ? d.line : ''
    $('card-saved').textContent = `${state.heirs.length} heirs, ${state.turn} turns. ${state.nemeses.filter(n => n.status === 'waiting').length} nemeses still wait in the well.`
  }
}

function renderBoard() {
  const L = state.life
  ctx.fillStyle = '#0c0b0e'; ctx.fillRect(0, 0, tile * S.W, tile * S.H)
  if (!L) {
    ctx.fillStyle = '#6b6370'; ctx.font = `${tile * 0.5}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('The well is quiet.', tile * S.W / 2, tile * S.H / 2)
    return
  }
  const f = state.floors[L.floor], tiles = f.tiles
  // terrain
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const i = S.idx(x, y)
    if (tiles[i] === '#') {
      let edge = false
      for (const [dx, dy] of S.DIRS) if (S.inB(x + dx, y + dy) && tiles[S.idx(x + dx, y + dy)] !== '#') edge = true
      ctx.fillStyle = edge ? '#2e2933' : '#141217'
      ctx.fillRect(x * tile, y * tile, tile, tile)
    } else {
      ctx.fillStyle = (x + y) % 2 ? '#1c1a20' : '#1f1d23'
      ctx.fillRect(x * tile, y * tile, tile, tile)
    }
  }
  const glyph = (ch, x, y, color, scale = 0.62, weight = '600') => {
    ctx.fillStyle = color; ctx.font = `${weight} ${Math.round(tile * scale)}px ui-monospace, Menlo, Consolas, monospace`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(ch, x * tile + tile / 2, y * tile + tile / 2 + 1)
  }
  glyph('<', f.start[0], f.start[1], '#6b6370')
  glyph('>', f.stairs[0], f.stairs[1], '#d9ae47', 0.72, '800')
  // corpses and items
  for (const c of state.corpses.filter(c => c.floor === L.floor)) glyph('%', c.x, c.y, '#8d8592', 0.62)
  const shown = new Set()
  for (const g of state.ground.filter(g => g.floor === L.floor).sort((a, b) => S.itemValue(state, b.id) - S.itemValue(state, a.id))) {
    const k = g.x + ',' + g.y; if (shown.has(k)) continue; shown.add(k)
    const t = state.items[g.id].type
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(g.x * tile + 3, g.y * tile + 3, tile - 6, tile - 6)
    glyph(S.ITEMS[t].glyph, g.x, g.y, ITEM_COLOR[t], 0.6, '800')
  }
  // threat zones
  const zones = new Map()
  for (const m of L.mons) for (const z of S.zoneOf(state, m)) {
    const i = S.idx(z.x, z.y)
    const o = zones.get(i) || { dmg: 0, how: z.how }
    o.dmg += z.dmg; if (z.how !== 'strike' && z.how !== 'lunge') o.how = z.how
    zones.set(i, o)
  }
  for (const [i, z] of zones) {
    const x = i % S.W, y = (i / S.W) | 0
    ctx.fillStyle = `rgba(${ZONE_RGB[z.how]},0.22)`
    ctx.fillRect(x * tile + 1, y * tile + 1, tile - 2, tile - 2)
    ctx.strokeStyle = `rgba(${ZONE_RGB[z.how]},0.55)`; ctx.lineWidth = 1
    ctx.strokeRect(x * tile + 1.5, y * tile + 1.5, tile - 3, tile - 3)
    ctx.fillStyle = `rgb(${ZONE_RGB[z.how]})`; ctx.font = `700 ${Math.round(tile * 0.27)}px system-ui`
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'
    ctx.fillText(String(z.dmg), x * tile + tile - 3, y * tile + tile - 2)
  }
  // aim lines
  if (aim) {
    const it = state.items[L.you.items[aim.slot]], tr = S.ITEMS[it.type].trick
    for (let d = 0; d < 8; d++) for (const [x, y] of S.lineTiles(tiles, L.you.x, L.you.y, d, tr.range)) {
      ctx.strokeStyle = ITEM_COLOR[it.type]; ctx.lineWidth = 2
      ctx.strokeRect(x * tile + 4, y * tile + 4, tile - 8, tile - 8)
    }
  }
  // creatures
  for (const m of L.mons) {
    const cx = m.x * tile + tile / 2, cy = m.y * tile + tile / 2
    ctx.fillStyle = '#0e0d10'; ctx.beginPath(); ctx.arc(cx, cy, tile * 0.42, 0, Math.PI * 2); ctx.fill()
    if (m.nem != null) { ctx.strokeStyle = '#e0524a'; ctx.lineWidth = Math.max(2, tile * 0.08); ctx.stroke() }
    glyph(S.CREATURES[m.kind].glyph, m.x, m.y, MON_COLOR[m.kind], 0.6, '800')
    hpPips(m, cx, m.y * tile + tile - 3)
    const it = S.intentOf(state, m)
    const tag = it.type === 'sleep' ? 'zz' : it.type === 'rest' ? 'slow' : it.type === 'drink' ? 'drink' : ''
    if (tag) { ctx.fillStyle = '#a69e93'; ctx.font = `600 ${Math.round(tile * 0.24)}px system-ui`; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(tag, m.x * tile + tile - 1, m.y * tile + 1) }
    if (m.items.length) { // a dot per held item, in its colour
      m.items.forEach((id, k) => { ctx.fillStyle = ITEM_COLOR[state.items[id].type]; ctx.beginPath(); ctx.arc(m.x * tile + 5 + k * 6, m.y * tile + 5, Math.max(2, tile * 0.07), 0, Math.PI * 2); ctx.fill() })
    }
    if (m.burn) { ctx.fillStyle = '#ff8a3a'; ctx.font = `700 ${Math.round(tile * 0.24)}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('burn', m.x * tile + 2, m.y * tile + tile - 6) }
  }
  // you
  const you = L.you
  ctx.fillStyle = '#2b2410'; ctx.beginPath(); ctx.arc(you.x * tile + tile / 2, you.y * tile + tile / 2, tile * 0.42, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#d9ae47'; ctx.lineWidth = 2; ctx.stroke()
  glyph('@', you.x, you.y, '#ffe3a3', 0.62, '800')
  if (you.burn) { ctx.fillStyle = '#ff8a3a'; ctx.font = `700 ${Math.round(tile * 0.24)}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('burn', you.x * tile + 2, you.y * tile + tile - 6) }
  // nemesis name labels, drawn last so they stay readable
  for (const m of L.mons) if (m.nem != null) {
    const name = state.nemeses[m.nem].name
    ctx.font = `700 ${Math.max(10, Math.round(tile * 0.3))}px system-ui`
    const w = ctx.measureText(name).width + 8
    let lx = Math.min(Math.max(m.x * tile + tile / 2 - w / 2, 0), tile * S.W - w), ly = m.y * tile - tile * 0.36
    if (ly < 0) ly = m.y * tile + tile + 1
    ctx.fillStyle = 'rgba(60,16,14,0.9)'; ctx.fillRect(lx, ly, w, tile * 0.36)
    ctx.fillStyle = '#ffd6cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(name, lx + w / 2, ly + tile * 0.18 + 1)
  }
  if (hover >= 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1
    ctx.strokeRect((hover % S.W) * tile + 0.5, ((hover / S.W) | 0) * tile + 0.5, tile - 1, tile - 1)
  }
}
function hpPips(m, cx, y) {
  const n = m.maxHp, w = Math.min(tile * 0.8, n * 5), step = w / n
  for (let k = 0; k < n; k++) {
    ctx.fillStyle = k < m.hp ? '#e0524a' : '#3a343f'
    ctx.fillRect(cx - w / 2 + k * step, y - 3, Math.max(1, step - 1), 3)
  }
}

// ---------- boot ----------
const urlSeed = new URL(location.href).searchParams.get('seed')
start(urlSeed || store.get('last') || randomSeed(), false)

// read-only hook for tests
window.grudgeLine = Object.freeze({
  state: () => structuredClone(state),
  get seed() { return seed },
  legal: () => S.legalActions(state),
})
