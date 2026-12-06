// Slope Warden: drawing and input only. Every rule lives in sim.js.
import * as S from './sim.js'

const $ = id => document.getElementById(id)
const board = $('board'), ctx = board.getContext('2d')
const P = S.PARAMS
const W = P.W, H = P.H

let state, seed, history = [], cursor = -1, tool = 'blast', shovelDir = 1, touchArmed = -1
let anim = null // { from: state before, to: state after, frames: [...], k, t0 }
let showSlide = null // the last slide, numbered, kept on screen after a loss
let cell = 36, ox = 22, oy = 18, dpr = 1
const WAVE_MS = 85

const TAUGHT = 'slope-warden.taught', LEDGER = 'slope-warden.ledger'
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage unavailable */ } },
}
let guided = store.get(TAUGHT) !== '1'

// ---------- run lifecycle ----------
function randomSeed() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0].toString(36)
}
function applyUrlParams(q) {
  const snow = +q.get('snow'), ch = +q.get('charges')
  if (snow >= 1 && snow <= 9) P.FLAKES = P.FLAKES.map(() => Math.floor(snow))
  if (ch >= 0 && ch <= 9 && q.get('charges') !== null) P.CHARGES = Math.floor(ch)
}
function start(newSeed) {
  seed = String(newSeed)
  state = S.newGame(seed)
  history = [state]
  anim = null; showSlide = null; touchArmed = -1
  $('card').style.top = ''; $('card').style.bottom = ''
  cursor = state.lesson ? state.lesson.head - 2 * W : 4 * W + (W >> 1)
  const url = new URL(location.href)
  url.searchParams.set('seed', seed)
  window.history.replaceState(null, '', url)
  $('seed-link').textContent = seed
  $('seed-link').href = url.search
  $('card').hidden = true
  refresh()
}

function act(a) {
  if (anim) { finishAnim(); return }
  if (!S.isLegal(state, a)) { flashReadout(); return }
  const prev = state
  state = S.step(state, a)
  history.push(state)
  touchArmed = -1
  startAnim(prev, state)
  if (guided && state.turn >= 3) { guided = false; store.set(TAUGHT, '1') }
  if (state.status !== 'playing') endRun(prev, a)
  refresh()
}
function endRun(prev, a) {
  const prev2 = history.length >= 3 ? history[history.length - 3] : null
  const down = S.housesDown(state)
  const ledger = (() => { try { return JSON.parse(store.get(LEDGER) || '{}') } catch { return {} } })()
  const best = Math.max(ledger[seed]?.best ?? 0, state.score)
  ledger[seed] = { best, storms: state.storm, at: state.turn }
  const keys = Object.keys(ledger)
  if (keys.length > 60) delete ledger[keys[0]]
  store.set(LEDGER, JSON.stringify(ledger))
  if (state.status === 'won') {
    $('card-title').textContent = 'The village came through the winter'
    $('card-cause').textContent = `${P.HOUSES - down} of ${P.HOUSES} houses standing after ${P.STORMS} storms.`
    $('card-lesson').textContent = `You used ${state.blasts} blasts and ${state.shovels} shovels; ${state.lost.rock} snow went into rock.`
  } else {
    const t = S.lossText(prev, prev2, a)
    $('card-title').textContent = `The village is lost on turn ${prev.turn + 1}`
    $('card-cause').textContent = t.cause
    $('card-lesson').textContent = t.lesson
    showSlide = { trigger: t.report.trigger }
  }
  // keep the card off the half of the mountain where the slide started
  const trigRow = showSlide && showSlide.trigger >= 0 ? (showSlide.trigger / W) | 0 : H
  $('card').style.top = trigRow < H / 2 ? 'auto' : ''
  $('card').style.bottom = trigRow < H / 2 ? '6%' : ''
  $('card-score').textContent = `Score ${state.score}`
  $('card-facts').textContent = `${P.HOUSES - down} houses × ${P.SCORE_HOUSE} + ${state.charges} blasts left × ${P.SCORE_CHARGE}. Best on this mountain: ${best}. Seed ${seed}.`
  $('card').hidden = false
}

// ---------- the slide animation ----------
// frames: the board after each wave of topples, so the chain reads in order
function buildFrames(prev, next) {
  const L = next.last
  const load = L.before.slice(), mat = prev.mat.slice()
  const frames = []
  const snap = (lit, phase) => frames.push({ load: load.slice(), mat: mat.slice(), lit, phase })
  const applySteps = (steps, phase) => {
    const byW = new Map()
    for (const st of steps) { if (!byW.has(st.w)) byW.set(st.w, []); byW.get(st.w).push(st) }
    for (const w of [...byW.keys()].sort((a, b) => a - b)) {
      const lit = []
      for (const st of byW.get(w)) {
        if (st.blast) load[st.i] = 0; else load[st.i] -= P.THRESH
        for (const [j, n] of st.sends) if (j >= 0) {
          if (mat[j] === S.SNOW || mat[j] === S.HOUSE) load[j] += n
          if (mat[j] === S.HOUSE && load[j] >= P.HOUSE_CAP) mat[j] = S.RUIN
        }
        lit.push(st.i)
      }
      snap(lit, phase)
    }
  }
  if (L.action.type === 'shovel') { load[L.action.i] -= 1; load[L.action.i + L.action.d] += 1; snap([L.action.i + L.action.d], 'act') }
  applySteps(L.act, 'act')
  for (const f of L.flakes) load[f] += 1
  snap(L.flakes.slice(), 'flake')
  applySteps(L.snow, 'snow')
  return frames
}
function startAnim(prev, next) {
  const frames = buildFrames(prev, next)
  anim = { frames, t0: performance.now(), order: new Map() }
  let k = 0
  for (const f of frames) if (f.phase !== 'flake') { k++; for (const i of f.lit) if (!anim.order.has(i)) anim.order.set(i, k) }
  requestAnimationFrame(tick)
}
function finishAnim() {
  if (!anim) return
  anim = null
  refresh()
}
function tick() {
  if (!anim) return
  const k = Math.floor((performance.now() - anim.t0) / WAVE_MS)
  if (k >= anim.frames.length + 4) { finishAnim(); return }
  draw()
  requestAnimationFrame(tick)
}

// ---------- reading the board ----------
function currentAction(i = cursor) {
  if (i < 0) return null
  if (tool === 'shovel') return { type: 'shovel', i, d: shovelDir }
  return { type: 'blast', i }
}
function houseList(p, s) {
  const parts = []
  for (const h of s.houses) {
    if (s.mat[h] === S.RUIN) continue
    const n = p.hits[h] || 0
    if (!n) continue
    const fell = p.mat[h] === S.RUIN
    parts.push(`${s.nameOf[h]} +${n}${fell ? ' and falls' : ` (${p.load[h]}/4)`}`)
  }
  return parts
}
function slideWords(steps) {
  const n = new Set(steps.filter(x => !x.blast).map(x => x.i)).size
  return n ? `a ${n}-patch slide` : 'no slide'
}
function describeOutcome(s, a) {
  const p = S.preview(s, a)
  const hits = houseList(p, s)
  const bad = hits.some(h => h.includes('falls'))
  let head
  if (a.type === 'pass') head = 'If you pass'
  else head = S.describeAction(a)
  let mid = ''
  if (a.type === 'blast') {
    const below = a.i + W, k = s.load[a.i]
    const where = s.mat[below] === S.ROCK ? 'into rock, gone'
      : s.mat[below] === S.HOUSE ? `onto the ${s.nameOf[below]}`
        : s.mat[below] === S.FIELD || s.mat[below] === S.RUIN ? 'onto a field, gone'
          : `onto ${S.cellName(below)}`
    const sl = p.act.length > 1 ? `, setting off ${slideWords(p.act)}` : ''
    mid = `: ${k} snow drops ${where}${sl}.`
  } else if (a.type === 'shovel') mid = `: 1 snow to ${S.cellName(a.i + a.d)}.`
  else mid = ':'
  const snow = p.snow.length ? ` The snow sets off ${slideWords(p.snow)}.` : ' The snow lands quietly.'
  const houses = hits.length ? ` ${hits.join(', ')}.` : ' No house is hit.'
  return { text: head + mid + snow + houses, bad }
}
function whyIllegal(s, a) {
  if (s.status !== 'playing') return 'The run is over: N for a new mountain, R to replay this one.'
  const i = a.i
  if (s.mat[i] === S.ROCK) return `${S.cellName(i)} is rock.`
  if (s.mat[i] !== S.SNOW) return 'Point at a snow patch on the slope.'
  if (s.load[i] < 1) return `${S.cellName(i)} holds no snow.`
  if (a.type === 'blast' && s.charges < 1) return 'No blasts left this storm. Shovel or pass.'
  if (a.type === 'shovel') {
    if (((i / W) | 0) < H - 1 - P.SHOVEL_ROWS) return `The shovel crew only reaches the ${P.SHOVEL_ROWS} rows above the village.`
    const j = i + a.d, c = i % W
    if (c + a.d < 0 || c + a.d >= W) return 'Nothing to shovel onto past the edge.'
    if (s.mat[j] !== S.SNOW) return `${S.cellName(j)} is not open snow.`
    return `${S.cellName(j)} already holds 3: a shovel never tips a patch over.`
  }
  return ''
}
function refreshReadout() {
  const rp = $('ro-pass'), ra = $('ro-act')
  if (state.status !== 'playing') { rp.textContent = 'The run is over.'; rp.className = ''; ra.textContent = 'N for a new mountain, R to play this one again.'; ra.className = ''; return }
  const pass = describeOutcome(state, { type: 'pass' })
  rp.textContent = pass.text
  rp.className = pass.bad ? 'bad' : ''
  const a = currentAction()
  if (!a) { ra.textContent = 'Point at a patch to see what a move does.'; ra.className = ''; return }
  if (!S.isLegal(state, a)) { ra.textContent = whyIllegal(state, a); ra.className = ''; return }
  const o = describeOutcome(state, a)
  ra.textContent = o.text
  ra.className = o.bad ? 'bad' : ''
}
let flashT = -1e9
function flashReadout() { flashT = performance.now(); refreshReadout(); draw() }

function promptText() {
  if (!guided || !state.lesson) return ''
  const head = S.cellName(state.lesson.head), house = state.nameOf[state.lesson.house]
  if (state.turn === 0) {
    if (cursor !== state.lesson.head || tool !== 'blast') return `Two flakes will land on ${head} (amber dot). If you pass, the dashed patches spill all the way down and the ${house} falls. Point at ${head}.`
    return `A blast drops ${head}'s 3 snow straight down, into the rock under it. Blast it: click it, or press X.`
  }
  const lessonLost = state.log[0] && state.log[0].collapsed.length
  if (state.turn === 1) {
    return lessonLost
      ? `The ${house} fell. Blasting ${head} first would have dropped its snow into the rock. Three houses down ends the run.`
      : `Saved: the snow went into the rock. You get ${P.CHARGES} blasts a storm. Every turn, read the dashed patches and red houses before you pass.`
  }
  return `Shovel (Q / E) moves 1 snow sideways in the ${P.SHOVEL_ROWS} rows above the village, for free. Survive ${P.STORMS} storms of ${P.TURNS} turns.`
}

function refresh() {
  const down = S.housesDown(state)
  const shown = state.status === 'playing' ? state.turn : state.turn - 1
  $('st-storm').textContent = `Storm ${Math.floor(shown / P.TURNS) + 1}/${P.STORMS}`
  $('st-turn').textContent = `Turn ${(shown % P.TURNS) + 1}/${P.TURNS}`
  $('st-blasts').textContent = `Blasts ${state.charges}`
  $('st-houses').textContent = `Houses ${P.HOUSES - down}/${P.HOUSES}`
  $('st-houses').className = 'stat' + (down >= P.LOSE_AT - 1 ? ' warn' : '')
  $('tool-blast').setAttribute('aria-pressed', String(tool === 'blast'))
  $('tool-shovel').setAttribute('aria-pressed', String(tool === 'shovel'))
  $('tool-blast').disabled = state.charges < 1 && state.status === 'playing'
  const pt = promptText()
  $('prompt').textContent = pt
  $('prompt').hidden = !pt
  refreshReadout()
  draw()
}

// ---------- drawing ----------
const SNOW_FILL = ['#111a3c', '#1d2c62', '#30498e', '#6f8fd0']
const SNOW_INK = ['#5a6a9a', '#a9b8e4', '#dbe4ff', '#ffffff']
function resize() {
  const desk = window.innerWidth >= 820
  const availW = desk ? window.innerWidth - 340 - 60 : Math.min(window.innerWidth - 16, 560)
  const availH = desk ? window.innerHeight - 20 : 2000
  cell = Math.max(16, Math.min(44, Math.floor(Math.min((availW - 22) / W, (availH - 36) / H))))
  ox = Math.max(14, Math.round(cell * 0.55)); oy = Math.max(14, Math.round(cell * 0.45))
  const cw = ox + W * cell + 4, ch = oy + H * cell + Math.round(cell * 0.5) + 4
  dpr = Math.min(2, window.devicePixelRatio || 1)
  board.width = cw * dpr; board.height = ch * dpr
  board.style.width = cw + 'px'; board.style.height = ch + 'px'
  draw()
}
window.addEventListener('resize', resize)

function cellXY(i) { return [ox + (i % W) * cell, oy + ((i / W) | 0) * cell] }
function glyph(txt, x, y, size, color, weight = '') {
  ctx.fillStyle = color
  ctx.font = `${weight} ${size}px ui-monospace, Menlo, Consolas, monospace`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(txt, x, y)
}
function dashed(i, color, w = 2) {
  const [x, y] = cellXY(i)
  ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = color; ctx.lineWidth = w
  ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4); ctx.restore()
}
function draw() {
  if (!state) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#0a1024'; ctx.fillRect(0, 0, board.width, board.height)
  let load = state.load, mat = state.mat, lit = null, order = null
  if (anim) {
    const k = Math.min(anim.frames.length - 1, Math.floor((performance.now() - anim.t0) / WAVE_MS))
    const f = anim.frames[k]
    load = f.load; mat = f.mat; lit = new Set(f.lit)
    order = new Map([...anim.order].filter(([, v]) => v <= anim.frames.slice(0, k + 1).filter(fr => fr.phase !== 'flake').length))
  }
  const fs = Math.round(cell * 0.46)
  // labels
  for (let c = 0; c < W; c++) glyph(String.fromCharCode(65 + c), ox + c * cell + cell / 2, oy / 2, Math.max(9, cell * 0.3), '#5a6a9a')
  for (let r = 0; r < H - 1; r++) glyph(String(r + 1), ox / 2, oy + r * cell + cell / 2, Math.max(9, cell * 0.3), '#5a6a9a')
  // shovel reach
  const reachY = oy + (H - 1 - P.SHOVEL_ROWS) * cell
  for (let i = 0; i < W * H; i++) {
    const [x, y] = cellXY(i)
    const m = mat[i]
    if (m === S.SNOW) {
      const l = Math.min(3, load[i])
      ctx.fillStyle = load[i] >= P.THRESH ? '#c8f6ff' : SNOW_FILL[l]
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
      glyph(String(load[i]), x + cell / 2, y + cell / 2 + 1, fs, load[i] >= P.THRESH ? '#05202a' : SNOW_INK[l], l === 3 ? 'bold' : '')
    } else if (m === S.ROCK) {
      ctx.fillStyle = '#1a1e2a'; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
      ctx.fillStyle = '#4a4f5e'
      ctx.beginPath(); ctx.moveTo(x + cell / 2, y + cell * 0.2); ctx.lineTo(x + cell * 0.82, y + cell * 0.78); ctx.lineTo(x + cell * 0.18, y + cell * 0.78); ctx.closePath(); ctx.fill()
    } else if (m === S.FIELD) {
      ctx.fillStyle = '#121d1a'; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
    } else if (m === S.HOUSE || m === S.RUIN) {
      drawHouse(i, x, y, load[i], m === S.RUIN)
    }
  }
  // the shovel crew's reach: a tint and a line over the two rows above the village
  ctx.fillStyle = 'rgba(255,191,74,0.07)'; ctx.fillRect(ox, reachY, W * cell, P.SHOVEL_ROWS * cell)
  ctx.strokeStyle = 'rgba(255,191,74,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4])
  ctx.beginPath(); ctx.moveTo(ox, reachY); ctx.lineTo(ox + W * cell, reachY); ctx.stroke(); ctx.setLineDash([])
  // house names under the village
  for (const h of state.houses) {
    const [x, y] = cellXY(h)
    const nm = state.nameOf[h]
    glyph(cell < 30 ? nm.slice(0, 4) : nm, x + cell / 2, y + cell + cell * 0.25, Math.max(9, cell * 0.28), mat[h] === S.RUIN ? '#7a5050' : '#d9b46a')
  }
  if (anim) {
    for (const [i, k] of order) {
      const [x, y] = cellXY(i)
      ctx.fillStyle = lit.has(i) ? 'rgba(95,227,240,0.55)' : 'rgba(95,227,240,0.18)'
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
      if (cell >= 26) glyph(String(k), x + cell * 0.8, y + cell * 0.2, Math.max(8, cell * 0.24), '#bff6fb')
    }
    return
  }
  if (state.status === 'playing') {
    // what passing sets off: always on screen, dashed amber
    const pass = S.preview(state, { type: 'pass' })
    for (const st of pass.snow) dashed(st.i, '#ffbf4a')
    // the move under the cursor: its own slide filled cyan and numbered, the snow after it outlined cyan
    const a = currentAction()
    const p = a && S.isLegal(state, a) ? S.preview(state, a) : null
    if (p) {
      const seen = new Map(); let k = 0
      for (const st of p.act) if (!seen.has(st.i)) seen.set(st.i, ++k)
      for (const [i, n] of seen) {
        const [x, y] = cellXY(i)
        ctx.fillStyle = 'rgba(95,227,240,0.38)'; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
        if (cell >= 26) glyph(String(n), x + cell * 0.8, y + cell * 0.2, Math.max(8, cell * 0.24), '#dffaff')
      }
      for (const st of p.snow) {
        const [x, y] = cellXY(st.i)
        ctx.strokeStyle = '#5fe3f0'; ctx.lineWidth = 1.5
        ctx.strokeRect(x + 5, y + 5, cell - 10, cell - 10)
      }
      if (a.type === 'blast') arrow(a.i, a.i + W)
      else arrow(a.i, a.i + a.d)
    }
    for (const h of state.houses) if (state.mat[h] !== S.RUIN) {
      const [x, y] = cellXY(h)
      const fs2 = Math.max(9, cell * 0.28)
      if (pass.hits[h]) {
        if (pass.mat[h] === S.RUIN) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3) }
        glyph('+' + pass.hits[h], x + cell * 0.2, y + cell * 0.18, fs2, '#ffbf4a', 'bold')
      }
      if (p && p.hits[h]) glyph('+' + p.hits[h], x + cell * 0.8, y + cell * 0.18, fs2, p.mat[h] === S.RUIN ? '#ff7a7a' : '#5fe3f0', 'bold')
    }
    // forecast flakes
    const cnt = {}
    for (const f of S.forecast(state)) cnt[f] = (cnt[f] || 0) + 1
    for (const [f, n] of Object.entries(cnt)) {
      const [x, y] = cellXY(+f)
      for (let t = 0; t < n; t++) {
        ctx.fillStyle = '#ffbf4a'
        ctx.beginPath(); ctx.arc(x + cell * (0.2 + 0.2 * t), y + cell * 0.2, Math.max(3, cell * 0.1), 0, Math.PI * 2); ctx.fill()
      }
    }
  } else if (showSlide && state.last) {
    // after a loss: the killing slide stays, numbered in topple order, its trigger circled
    const seen = new Map(); let k = 0
    for (const st of [...state.last.act, ...state.last.snow]) if (!seen.has(st.i)) seen.set(st.i, ++k)
    for (const [i, n] of seen) {
      const [x, y] = cellXY(i)
      ctx.fillStyle = 'rgba(95,227,240,0.3)'; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
      if (cell >= 22) glyph(String(n), x + cell * 0.8, y + cell * 0.2, Math.max(8, cell * 0.24), '#dffaff')
    }
    if (showSlide.trigger >= 0) {
      const [x, y] = cellXY(showSlide.trigger)
      ctx.strokeStyle = '#ffbf4a'; ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, cell * 0.62, 0, Math.PI * 2); ctx.stroke()
    }
  }
  if (cursor >= 0 && state.status === 'playing') {
    const [x, y] = cellXY(cursor)
    const flash = performance.now() - flashT < 300
    ctx.strokeStyle = flash ? '#ff5a5a' : '#ffffff'; ctx.lineWidth = 2
    ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1)
    if (flash) setTimeout(draw, 320)
  }
}
function arrow(i, j) {
  const [x1, y1] = cellXY(i), [x2, y2] = cellXY(j)
  const ax = x1 + cell / 2, ay = y1 + cell / 2, bx = x2 + cell / 2, by = y2 + cell / 2
  ctx.strokeStyle = '#5fe3f0'; ctx.lineWidth = 2.5
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
  const ang = Math.atan2(by - ay, bx - ax), s = cell * 0.18
  ctx.fillStyle = '#5fe3f0'
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - s * Math.cos(ang - 0.5), by - s * Math.sin(ang - 0.5)); ctx.lineTo(bx - s * Math.cos(ang + 0.5), by - s * Math.sin(ang + 0.5)); ctx.closePath(); ctx.fill()
}
function drawHouse(i, x, y, l, ruin) {
  ctx.fillStyle = '#121d1a'; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
  const bx = x + cell * 0.18, bw = cell * 0.64, top = y + cell * 0.42, bot = y + cell * 0.9
  if (ruin) {
    ctx.fillStyle = '#4a3434'
    ctx.beginPath(); ctx.moveTo(bx, bot); ctx.lineTo(bx + bw * 0.3, top + 4); ctx.lineTo(bx + bw * 0.55, bot - cell * 0.18); ctx.lineTo(bx + bw, bot); ctx.closePath(); ctx.fill()
    return
  }
  ctx.fillStyle = '#6a4a28'
  ctx.fillRect(bx, top, bw, bot - top)
  ctx.fillStyle = '#3a2a1a'
  ctx.beginPath(); ctx.moveTo(bx - cell * 0.06, top); ctx.lineTo(x + cell / 2, y + cell * 0.12); ctx.lineTo(bx + bw + cell * 0.06, top); ctx.closePath(); ctx.fill()
  // snow on the roof: one band per load, out of 4
  ctx.fillStyle = '#e8eeff'
  for (let k = 0; k < Math.min(3, l); k++) ctx.fillRect(x + cell * 0.3, y + cell * (0.3 - k * 0.07), cell * 0.4, cell * 0.045)
  ctx.fillStyle = '#ffc860'
  ctx.fillRect(x + cell * 0.42, y + cell * 0.6, cell * 0.16, cell * 0.16)
  glyph(`${l}/4`, x + cell / 2, y + cell * 0.82, Math.max(8, cell * 0.22), l >= 3 ? '#ff9a8a' : '#f2dcb0', 'bold')
}

// ---------- input ----------
function cellAt(ev) {
  const r = board.getBoundingClientRect()
  const px = ev.clientX - r.left - ox, py = ev.clientY - r.top - oy
  const c = Math.floor(px / cell), rr = Math.floor(py / cell)
  if (c < 0 || c >= W || rr < 0 || rr >= H) return { i: -1, half: 1 }
  return { i: rr * W + c, half: px - c * cell < cell / 2 ? -1 : 1 }
}
board.addEventListener('pointermove', ev => {
  if (ev.pointerType !== 'mouse' || anim) return
  const { i, half } = cellAt(ev)
  if (i < 0) return
  if (i !== cursor || (tool === 'shovel' && half !== shovelDir)) {
    cursor = i
    if (tool === 'shovel') shovelDir = half
    refresh()
  }
})
board.addEventListener('pointerdown', ev => {
  if (anim) { finishAnim(); return }
  const { i, half } = cellAt(ev)
  if (i < 0) return
  if (tool === 'shovel') shovelDir = half
  if (ev.pointerType === 'mouse') { cursor = i; act(currentAction(i)); return }
  // touch: the first tap shows the preview, a second tap on the same patch does it
  if (touchArmed === i) act(currentAction(i))
  else { cursor = i; touchArmed = i; refresh() }
})
$('tool-blast').addEventListener('click', () => { tool = 'blast'; refresh() })
$('tool-shovel').addEventListener('click', () => { tool = 'shovel'; refresh() })
$('pass-btn').addEventListener('click', () => act({ type: 'pass' }))
$('card-new').addEventListener('click', () => start(randomSeed()))
$('card-retry').addEventListener('click', () => start(seed))
$('card-hide').addEventListener('click', () => { $('card').hidden = true; draw() })

const MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  if (anim) { ev.preventDefault(); finishAnim(); return }
  const k = ev.key
  if (MOVES[k]) {
    ev.preventDefault()
    if (cursor < 0) cursor = 0
    const [dc, dr] = MOVES[k]
    const c = Math.max(0, Math.min(W - 1, (cursor % W) + dc)), r = Math.max(0, Math.min(H - 1, ((cursor / W) | 0) + dr))
    cursor = r * W + c
    refresh()
    return
  }
  const lk = k.toLowerCase()
  if (lk === 'n') { start(randomSeed()); return }
  if (lk === 'r') { start(seed); return }
  if (state.status !== 'playing') { if (k === 'Escape') { $('card').hidden = !$('card').hidden; draw() } return }
  if (lk === 'x' || k === 'Enter' || lk === 'b') { ev.preventDefault(); tool = 'blast'; act({ type: 'blast', i: cursor }) }
  else if (lk === 'q' || lk === 'e') { tool = 'shovel'; shovelDir = lk === 'q' ? -1 : 1; act({ type: 'shovel', i: cursor, d: shovelDir }) }
  else if (k === ' ' || lk === 'p') { ev.preventDefault(); act({ type: 'pass' }) }
})

// ---------- boot ----------
const q = new URLSearchParams(location.search)
applyUrlParams(q)
resize()
start(q.get('seed') || randomSeed())
window.slopeWarden = Object.freeze({
  state: () => structuredClone(state),
  get seed() { return seed },
  actions: () => structuredClone(state.actions),
  cursor: () => cursor,
  cellCenter: i => { const r = board.getBoundingClientRect(), [x, y] = cellXY(i); return [r.left + x + cell / 2, r.top + y + cell / 2] },
  get animating() { return !!anim },
})
