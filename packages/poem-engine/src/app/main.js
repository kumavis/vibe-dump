import { View, POSE } from './view.js'
import { SLOTS, FAMILIES, BIN, PRESETS, byId, fits, ERROR, maxInputs } from './bin.js'
import { poetOf, sloppy, reliability } from './sim.js'
import { problems } from '../gen/design.js'
import starter from '../models/starter.json'
import locks from '../models/locks.json'
import bard from '../models/bard.json'
import tiny from '../models/tiny.json'
import tinyLocks from '../models/tiny-locks.json'
import gloomy from '../models/voice-gloomy.json'
import silly from '../models/voice-silly.json'
import haiku from '../models/voice-haiku.json'
import lullaby from '../models/voice-lullaby.json'
import realPoems from '../models/real.json'
import { Combs } from '../physics.js'
import { LOCK } from '../gen/locks.js'

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]), pct = v => v > .9995 ? '100 %' : (v * 100).toFixed(1) + ' %', KIND = { lock: 'lock', click: 'wheels', ball: 'balls' }, still = matchMedia('(prefers-reduced-motion: reduce)').matches
// ------------------------------------------------------------------ worker
const worker = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' }), waiting = new Map(); let calls = 0
worker.onmessage = ({ data }) => { const [ok, no] = waiting.get(data.n); waiting.delete(data.n); data.error ? no(new Error(data.error)) : ok(data.r) }
const ask = (job, args) => new Promise((ok, no) => { waiting.set(++calls, [ok, no]); worker.postMessage({ n: calls, job, args }) })

// ------------------------------------------------------------------ what is chosen
const S = { fam: ['lock', 'lock'], pick: { weigh1: 'pocket', add1: 'anyblock', decide1: 'slide', weigh2: 'pocket', add2: 'anyblock', pick2: 'popout', enter: 'card', remember: 'slots', chance: 'you' }, play: .2, set: { gap: .3, ball: 4.5 }, own: null, poet: 'fox' }
/** poets for the comb machine. The four voices share a board, combs A and B and every card: only comb C is swapped */
const POETS = [['fox', 'Lost fox', 'The smallest board, 972 poems', locks], ['gloomy', 'Gloomy', 'Voice comb 1 of 4', gloomy], ['silly', 'Silly', 'Voice comb 2 of 4', silly], ['haiku', 'Haiku', 'Voice comb 3 of 4', haiku], ['lullaby', 'Lullaby', 'Voice comb 4 of 4', lullaby], ['real', 'Real poems', 'Learned from old books, rougher', realPoems]].map(([id, name, line, m]) => ({ id, name, line, m })), poetNow = () => POETS.find(p => p.id === S.poet)
let tab = 'build', built = null, info = null, notice = ''
const model = () => S.own && (S.own.kind === 'lock') === (S.fam[0] === 'lock') ? S.own : S.fam[0] === 'lock' ? poetNow().m : starter
const real = () => S.fam.every(f => FAMILIES[f].full), how = () => ({ entry: S.pick.enter === 'key' ? 'keys' : 'drums', memory: S.pick.remember === 'rail' ? 'rail' : 'slots' })
const LAYER = [['weigh1', 'add1', 'decide1'], ['weigh2', 'add2', 'pick2']], slotOf = k => SLOTS.find(s => s.id === k.replace(/\d$/, ''))
function setFam(n, f) { S.fam[n] = f; for (const k of LAYER[n]) S.pick[k] = FAMILIES[f][k.replace(/\d$/, '')] }
/** choose a mechanism; partners that cannot work with it are changed too, and the user is told */
function choose(k, id) {
  const b = byId[id], said = [], old = { ...S.pick }, fams = [...S.fam]
  const layer = LAYER.findIndex(l => l.includes(k))
  if (layer >= 0) { if (!fits(b, S.fam[layer])) setFam(layer, b.fam[0]); S.pick[k] = id
    if (S.fam[layer] === 'lock' && S.fam[1 - layer] !== 'lock') setFam(1 - layer, 'lock'); if (S.fam[layer] !== 'lock' && S.fam[1 - layer] === 'lock') setFam(1 - layer, FAMILIES[S.fam[layer]].full ? S.fam[layer] : 'click') }
  else { S.pick[k] = id; if (b.fam.includes('lock') && S.fam[0] !== 'lock' && !b.fam.includes('any')) { setFam(0, 'lock'); setFam(1, 'lock') } if (!b.fam.includes('any') && !b.fam.includes('lock') && S.fam[0] === 'lock') { const f = b.fam[0]; setFam(0, f); setFam(1, f) } }
  const ok = q => q.fam.includes('any') || S.fam.some(f => q.fam.includes(f)); for (const [s, d] of [['enter', S.fam[0] === 'lock' ? 'card' : 'drum'], ['remember', 'slots'], ['chance', 'spinner']]) if (s !== k && !ok(byId[S.pick[s]])) S.pick[s] = d
  for (const q in S.pick) if (q !== k && S.pick[q] !== old[q]) said.push(byId[S.pick[q]].name.toLowerCase())
  notice = said.length ? `“${b.name}” needs other partners. Also changed to: ${[...new Set(said)].join(', ')}.` : ''; rebuild()
}
function preset(p) { p.layers.forEach((f, n) => setFam(n, f)); Object.assign(S.pick, p.pick); notice = ''; rebuild() }

// ------------------------------------------------------------------ main view
const view = new View($('#view'), { up: .95, under: $('#desk') }); let job = 0
async function rebuild() {
  if (tab === 'physics') return enterLive(); live = null; document.body.classList.remove('live')
  const my = ++job; stop(); restart(); document.body.classList.add('busy'); draw(); info = null; built = null
  try { let r
    if (real()) { r = await ask('machine', { id: 'main', model: model(), kinds: S.fam.map(f => KIND[f]), how: how(), settings: S.set }); if (my !== job) return; view.machine(r); built = r; info = r.info }
    else { const n = FAMILIES[S.fam[0]].full ? 1 : 0, ids = LAYER[n].map(k => byId[S.pick[k]]), b = ids[1].cell ? ids[1] : ids.find(x => x.cell); r = await ask('cell', { id: 'main', name: b.cell }); if (my !== job) return; view.sample(r); notice = '' }
    showStep(null) } catch (e) { if (my === job) notice = e.message }
  if (my === job) { document.body.classList.remove('busy'); document.body.classList.add('ready'); draw() }
}
// ------------------------------------------------------------------ one word, move by move
let ctx = [], cur = null, bad = new Set(), run = 0, playing = false, rngR = Math.random
const lay = f => S.fam[f] === 'lock' ? 'lock' : S.fam[f]
function phases() {
  if (S.fam[0] === 'lock') return [['key', { key: 1 }, 'Drop in the cards: newest word, the word before, the remembered word', .9], ['cards', { push1: 1 }, 'Their teeth push the input bars that are 1', .8], ['b', { add1: 1 }, 'Pull comb B. Only bars that meet no tooth can follow', 1.3], ['c', { pick: 1 }, 'Pull comb C. The words that step back are the ones allowed next', 1.3]]
  const p = [['key', { key: 1 }, S.pick.enter === 'key' ? 'Put in the keys' : 'Turn the drums to the last two words', 1], ...(S.fam.includes('ball') ? [['shoe', { shoe: 1 }, 'Slide the feed shoe over the plate: a ball drops into every hole', 1.6]] : []), ['push1', { push1: 1 }, 'Push the input bars. Teeth stop each bar that is 1 (orange)', .8]]
  p.push(S.fam[0] === 'ball' ? ['add1', { add1: 1 }, 'Open the first gate: the balls roll down and stack up', 1.9] : ['add1', { add1: 1 }, 'Roll the first carriage: every tooth clicks a wheel on by one', 1.9], ['push2', { push2: 1 }, 'Units that reached their threshold stop the next bars', .9]); if (S.fam[0] === 'click') p.push(['back', { add1: 0 }, 'Roll the first carriage back: its wheels undo their clicks', 1])
  p.push(S.fam[1] === 'ball' ? ['add2', { add2: 1 }, 'Open the second gate: one column for each word', 1.9] : ['add2', { add2: 1 }, 'Roll the second carriage: one wheel for each word', 1.9], ['pick', { pick: 1 }, S.fam[1] === 'ball' ? 'Let the bar fall: it lands on the highest column' : 'Lower the plate: all wheels click on together, the first flag wins', 1.1]); return p
}
const setPose = p => { Object.assign(view.pose, p); view.update() }, idle = () => ({ ...POSE, key: 0, reset: 0 })
function showStep(s) { cur = s; view.last = view.step; if (built) view.show(s, model()) }
const tween = (to, dur, my) => new Promise(ok => { const from = Object.fromEntries(Object.keys(to).map(k => [k, view.pose[k]])), t0 = performance.now(); const f = now => { if (my !== run) return ok(false); const u = Math.min(1, (now - t0) / dur / 1000); setPose(Object.fromEntries(Object.keys(to).map(k => [k, from[k] + (to[k] - from[k]) * u]))); u < 1 ? requestAnimationFrame(f) : ok(true) }; requestAnimationFrame(f) })
const wait = (s, my) => new Promise(ok => setTimeout(() => ok(my === run), s * 1000))
function stop() { run++; playing = false; $('#auto').textContent = 'Write a poem' }
function restart() { ctx = [model().vocab.length]; bad = new Set(); cur = null; view.last = null; $('#choice').innerHTML = ''; $('#phase').textContent = ''; Object.assign(view.pose, idle(), { key: 0 }); if (built) showStep(null); poem() }
const done = () => ctx.length > 1 && (ctx.at(-1) === model().vocab.indexOf('.') || ctx.length > 25)
function poem(fresh) { const v = model().vocab, w = ctx.slice(1).map((i, k) => `${v[i].match(/^[.,]$/) ? '' : ' '}<span class="${fresh && k === ctx.length - 2 ? 'new' : ''} ${bad.has(k + 1) ? 'bad' : ''}">${esc(v[i])}</span>`).join(''); $('#poem').innerHTML = w || '<i>Turn the crank to begin.</i>'; $('#next').disabled = done(); $('#auto').disabled = false }
let choosing = null
async function word(auto) {
  if (done()) return; const my = ++run, poet = poetOf(model()), s = sloppy(poet, ctx, S.pick, S.play, rngR), quick = $('#quick').checked || still, cl = $('#choice'); cl.innerHTML = ''; choosing = null; $('#next').disabled = true
  if (built) { view.pose.reset = 0; Object.assign(view.pose, idle()); showStep(s); view.explode && setPose({}); const sp = auto ? .55 : 1
    if (quick) { $('#phase').textContent = ''; setPose(Object.assign({}, ...phases().map(p => p[1]))) } else for (const [, to, text, dur] of phases()) { $('#phase').textContent = text; if (!await tween(to, dur * sp, my)) return; if (!await wait(.18 * sp, my)) return } }
  else { $('#phase').textContent = ''; if (!quick && !await wait(.35, my)) return }
  let w = s.word; const v = model().vocab, legal = poet.step(ctx, { rng: () => 0 }).tie
  if (s.tie.length > 1 && !auto && S.pick.chance === 'you') { $('#phase').textContent = `${s.tie.length} words are equally good`; cl.innerHTML = '<span>Choose one:</span>' + s.tie.map(i => `<button data-w="${i}">${esc(v[i])}</button>`).join(''); w = await new Promise(ok => { choosing = ok }); if (my !== run) return; cl.innerHTML = '' }
  else if (!quick) $('#phase').textContent = s.tie.length > 1 ? `${s.tie.map(i => v[i]).slice(0, 7).join(', ')}: ${S.pick.chance === 'spinner' ? 'the spinner' : S.pick.chance === 'galton' ? 'the peg board' : 'chance'} picks “${v[w]}”` : `Only one word fits: “${v[w]}”`
  if (!legal.includes(w)) bad.add(ctx.length); ctx.push(w); poem(true); if (!auto) $('#next').focus({ preventScroll: true }); if (done()) { $('#phase').textContent = bad.size ? 'Done. Underlined words are slips of the mechanism.' : 'Done.'; stop() } return my
}
async function autoRun() { if (playing) return stop(); if (done() || !ctx.length) restart(); playing = true; $('#auto').textContent = 'Pause'; const q = () => $('#quick').checked || still; while (playing && !done()) { const my = await word(true); if (!my || my !== run || done()) break; if (!await wait(q() ? .22 : .5, my)) break } if (done()) stop(); poem(true) }
$('#next').onclick = () => { stop(); word(false) }; $('#auto').onclick = autoRun; $('#new').onclick = () => { stop(); restart(); setPose(idle()) }
$('#choice').onclick = e => { const b = e.target.closest('button'); if (b && choosing) choosing(+b.dataset.w) }; $('#apart input').oninput = e => { view.explode = +e.target.value; view.update(); view.fit() }

// ------------------------------------------------------------------ live physics of the four-word machine
let live = null; const F = { mu: .3, drag: 0, grow: 0, leaf: .5, mat: 'PLA' }, HANDS = { how: 'push' }
async function enterLive() { const my = ++job; stop(); document.body.classList.add('busy', 'live'); info = null; built = null; live = null; draw()
  try { const r = await ask('machine', { id: 'live', model: tinyLocks, kinds: ['lock', 'lock'], how: {}, settings: {} }); if (my !== job) return; const c = new Combs(tinyLocks, F); c.words = [2, 1, 4]; live = { c, queue: [], count: [0, 0], t: 0 }; deskLive(); view.machine(r) } catch (e) { if (my === job) notice = e.message }
  if (my === job) { document.body.classList.remove('busy'); document.body.classList.add('ready') } }
function deskLive() { const { c } = live, v = [...tinyLocks.vocab.map(w => w === '.' ? 'full stop' : w), 'START'], sel = i => `<select data-card="${i}" aria-label="${['Newest word', 'Word before'][i]}">${v.map((w, k) => `<option value="${k}" ${c.words[i] === k ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select>`
  $('#hands').innerHTML = `<div class="row"><label for="hc">Cards ${sel(0)} ${sel(1)}</label><input id="hc" type="range" min="-6" max="2.6" step=".1" value="-6"><button data-free="card">Take out</button></div><div class="row"><label for="hB">Pull comb B</label><input id="hB" type="range" min="0" max="${LOCK.pull}" step=".05" value="0"><button data-free="B">Let go</button></div><div class="row"><label for="hC">Pull comb C</label><input id="hC" type="range" min="0" max="${LOCK.pull}" step=".05" value="0"><button data-free="C">Let go</button></div><div class="acts"><button class="main" id="cycle">Do one word for me</button><button id="ten">Do ten</button><button id="clean">Reset all bars</button></div>` }
const byHand = () => { live.queue = []; live.auto = false }
function play1(ctx) { const { c } = live; live.queue.push([() => { if (ctx) { c.words = ctx; document.querySelectorAll('[data-card]').forEach((s, i) => { s.value = ctx[i] }) } }, 0]); Combs.moves(HANDS.how).forEach(([text, acts], i) => { acts.forEach(([f, t], k) => live.queue.push([() => { if (!k) live.text = text; f(c) }, t])); if (i === 2) live.queue.push([() => { const e = c.wrong(), ok = !e.B.length && !e.C.length; live.count[ok ? 0 : 1]++; live.said = `${words(c)}. ${ok ? 'Right' : 'Wrong: the weights say ' + names(c.logic().f)}` }, .8]) }) }
const names = f => [...f].flatMap((v, i) => v ? [tinyLocks.vocab[i] === '.' ? 'full stop' : tinyLocks.vocab[i]] : []).join(' or ') || 'nothing', words = c => 'It offers ' + names(c.x.C.map(v => v > 1.5 ? 1 : 0))
function liveTick(dt) { const L = live, { c } = L; if (L.queue.length) { L.t -= dt; while (L.t <= 0 && L.queue.length) { const [f, t] = L.queue.shift(); f(); L.t += t } if (!L.queue.length) { L.t = 0; L.text = '' } } else L.t = 0
  c.set(F); c.step(dt); view.lockLive(c); if ((L.k = (L.k || 0) + 1) % 6) return; const e = c.wrong(), P = LOCK.pull - .1, n = e.A.length + e.B.length + e.C.length, sit = c.S.C > P ? `${words(c)}. ${e.B.length || e.C.length ? 'Wrong: the weights say ' + names(c.logic().f) : 'Right'}` : c.wedged ? 'The bars are wider than their channels: nothing moves' : c.cardStuck ? 'A card will not go in: a bar is caught' : n ? `${n} bar${n > 1 ? 's are' : ' is'} not where it should be (red)` : L.text || 'Every bar is where it should be'
  $('#phase').textContent = sit; const D = $('#gauge'); if (D) D.innerHTML = `<dt>Pull on comb B</dt><dd>${c.force('B').toFixed(1)} N</dd><dt>Pull on comb C</dt><dd>${c.force('C').toFixed(1)} N</dd><dt>Bar furthest from home</dt><dd>${c.S.B < .1 && c.S.C < .1 && c.hand.B === null ? Math.max(...[...c.x.B, ...c.x.C].map(Math.abs)).toFixed(2) + ' mm' : 'in use'}</dd><dt>Words right</dt><dd>${L.count[0]} of ${L.count[0] + L.count[1]}</dd>`
  if (L.queue.length) for (const [id, v] of [['hc', c.card], ['hB', c.S.B], ['hC', c.S.C]]) $('#' + id).value = v }
$('#hands').addEventListener('input', e => { const c = live?.c; if (!c) return; byHand(); const { id, value } = e.target; if (id === 'hc') c.cardTo = +value; else if (id === 'hB' || id === 'hC') c.hand[id[1]] = +value; else if (e.target.dataset.card) { c.words = [...c.words]; c.words[+e.target.dataset.card] = +value } })
$('#hands').addEventListener('click', e => { const b = e.target.closest('button'), c = live?.c; if (!b || !c) return; const q = b.dataset.free; if (q) { byHand(); if (q === 'card') { c.cardTo = -6; $('#hc').value = -6 } else { c.hand[q] = null; $('#h' + q).value = 0 } } else if (b.id === 'clean') { byHand(); c.reset(); live.count = [0, 0]; for (const [i, v] of [['hc', -6], ['hB', 0], ['hC', 0]]) $('#' + i).value = v } else if (b.id === 'cycle') play1(); else for (let i = 0; i < 10; i++) play1([Math.floor(Math.random() * 5), Math.floor(Math.random() * 5), 4]) })
const PH = [['mu', 'Friction', .1, 1.5, .05, v => v.toFixed(2)], ['drag', 'Rough sides', 0, .5, .01, v => v.toFixed(2) + ' N'], ['grow', 'Printed too fat', -.15, .15, .005, v => (v * 1000).toFixed(0) + ' µm'], ['leaf', 'Spring leaf', .35, .65, .01, v => v.toFixed(2) + ' mm']]
function physics() { return `<p>Nothing here follows a script. Springs, friction and teeth decide where every bar goes. Pull the combs yourself in the panel under the machine, then make the print worse and see what fails first.</p>
  <h2>How well did it print?</h2>${PH.map(([k, n, a, b, s, f]) => `<div class="row"><label for="p-${k}">${n}</label><input id="p-${k}" data-ph="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${F[k]}"><output>${f(F[k])}</output></div>`).join('')}
  <div class="row"><label for="p-mat">Plastic</label><select id="p-mat" data-ph="mat">${['PLA', 'PETG'].map(m => `<option ${F.mat === m ? 'selected' : ''}>${m}</option>`).join('')}</select><span></span></div>
  <div class="row"><label for="p-how">After a word</label><select id="p-how" data-ph="how"><option value="push" ${HANDS.how === 'push' ? 'selected' : ''}>Push the combs home</option><option value="let go" ${HANDS.how === 'let go' ? 'selected' : ''}>Only let go</option></select><span></span></div>
  <h2>Now</h2><dl id="gauge"></dl>
  <h2>What this is</h2><p>Each bar and each pulled spine moves on its own under spring force, friction and contact with the teeth it meets. “Printed too fat” counts per side. “Rough sides” is extra drag on every bar, for strings and blobs.</p><p class="soft">Bars cannot tip, climb over teeth, bend or warp in this view. A slower simulation with full contacts covers tipping and climbing; the two are compared in <code>tools/check-physics.mjs</code>. With “Only let go” this view is too kind: in the full simulation a spine also twists and catches. Friction values are guesses until somebody prints one.</p>` }
$('#panel').addEventListener('input', e => { const k = e.target.dataset?.ph; if (!k || !live) return; if (k === 'how') HANDS.how = e.target.value; else if (k === 'mat') F.mat = e.target.value; else { F[k] = +e.target.value; e.target.nextElementSibling.textContent = PH.find(p => p[0] === k)[5](F[k]) } live.count = [0, 0] })

// ------------------------------------------------------------------ panel
const TABS = [['build', 'Build'], ['physics', 'Physics'], ['compare', 'Compare'], ['scale', 'Scale'], ['print', 'Print']], dots = n => `<span class="dots" role="img" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`
const PROOF = { physics: 'Simulated with friction', fit: 'Every position checked for collisions', estimate: 'Estimated from tolerances' }, score = b => Math.cbrt(b.print * b.work * b.build) * 2
const hoursText = h => h < 1 ? Math.round(h * 60) + ' min' : Math.round(h) + ' h', secs = f => ({ lock: 20, click: 60, ball: 75 })[f] || 60
const machines = {} // measured presets for the comparison
let relKey = '', relVal = null; const rel = () => { const k = JSON.stringify([S.pick, S.play, S.poet, S.own?.vocab?.length]); if (k !== relKey) { relKey = k; relVal = reliability(model(), S.pick, S.play) } return relVal }
function draw() {
  $('nav').innerHTML = TABS.map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${n}</button>`).join('')
  const p = PRESETS.find(p => p.layers.every((f, i) => f === S.fam[i])); $('#what').textContent = tab === 'physics' ? 'The four-word test machine, simulated live' : p ? p.line : 'Your own mix'; const say = tab === 'physics' ? '' : [notice, sampleNote()].filter(Boolean).join(' '); $('#notice').hidden = !say; $('#notice').textContent = say; $('#body').innerHTML = { build, physics, compare, scale, print }[tab](); if (tab === 'compare') measure()
}
const sampleNote = () => { if (real()) return ''; const n = FAMILIES[S.fam[0]].full ? 1 : 0, id = S.pick['add' + (n + 1)], need = (n ? model().W2 : model().W1).length, can = maxInputs(id, S.play); return `This is one unit, as a sample: there is no complete machine for it yet. At ${S.play.toFixed(2)} mm of joint play I expect it to hold about ${can} inputs; layer ${n + 1} has ${need}.${can < need ? ' The poem shows the slips.' : ''}` }
const slot = k => `<button data-slot="${k}"><span>${slotOf(k).name}</span><b>${byId[S.pick[k]].name}</b><em>Change</em></button>`
function build() { const m = model(), r = rel(), H = m.H
  return `<h2>Start from a machine</h2><div class="presets">${PRESETS.map(p => `<button data-preset="${p.id}" aria-pressed="${p.layers.every((f, i) => f === S.fam[i])}"><b>${p.name}</b><span>${p.line}</span></button>`).join('')}</div>
  ${S.fam[0] === 'lock' && !S.own ? `<h2>Who is writing?</h2><div class="presets">${POETS.map(p => `<button data-poet="${p.id}" aria-pressed="${p.id === S.poet}"><b>${p.name}</b><span>${p.line}</span></button>`).join('')}</div>${m.voice ? '<p class="soft">The four voices share the board, combs A and B and all cards. To change the voice you lift off comb C and lay on another.</p>' : S.poet === 'real' ? '<p class="soft">Trained on lines from public-domain books and tested on books it never saw. It beats a look-up table of the same size by about 8 %. The lines hold for three or four words, then drift.</p>' : ''}` : ''}
  <h2>Layer 1 <small>${m.W1.length} inputs, ${H} hidden units</small></h2><div class="slots">${LAYER[0].map(slot).join('')}</div>
  <h2>Layer 2 <small>${H} hidden units, ${m.vocab.length} words</small></h2><div class="slots">${LAYER[1].map(slot).join('')}</div>
  <h2>Around it</h2><div class="slots">${['enter', 'remember', 'chance'].map(slot).join('')}</div>
  <h2>This machine</h2>${facts()}
  <h2>How it would write <small>simulated</small></h2><div class="row"><label for="play">Loose joints</label><input id="play" type="range" min="0" max=".6" step=".05" value="${S.play}"><output>${S.play.toFixed(2)} mm</output></div>
  <dl><dt>Words right</dt><dd>${pct(r.words)}</dd><dt>Poems without a slip</dt><dd>${pct(r.poems)}</dd><dt>Different poems in 160</dt><dd>${Math.round(r.distinct * 160)}</dd></dl>${S.fam[0] === 'lock' ? '<p class="soft">The combs stay exact up to 0.25 mm of play each way. Beyond that bars start to jam; this slider does not model jams.</p>' : ''}` }
const facts = () => info ? `<dl><dt>Printed parts</dt><dd>${info.count}${S.fam[0] === 'lock' ? ', of which 4 are the machine and the rest are word cards' : ''}</dd><dt>Not printed</dt><dd>${info.bought.join(', ') || 'Nothing'}</dd><dt>Plastic</dt><dd>about ${Math.round(info.grams / 10) * 10} g</dd><dt>Printing</dt><dd>about ${hoursText(info.hours)} on ${info.plates} plates</dd></dl>` : real() ? '<p class="soft">Measuring the parts.</p>' : '<p class="soft">Only a sample of this one can be printed.</p>'

function compare() { const kinds = [...SLOTS], q = S.play
  return `<h2>Whole machines</h2><div class="scroll"><table><tr><th>Machine</th><th class="n">Parts</th><th class="n">Plastic</th><th class="n">Printing</th><th>Bought</th></tr>${PRESETS.map(p => { const i = machines[p.id]; return `<tr><td><button data-preset="${p.id}">${p.name}</button></td>${i ? `<td class="n">${i.count}</td><td class="n">${Math.round(i.grams / 10) * 10} g</td><td class="n">${hoursText(i.hours)}</td><td>${i.bought.length ? 'Balls' : 'Nothing'}</td>` : '<td colspan="4" class="soft">Measuring</td>'}</tr>` }).join('')}</table></div>
  <h2>Mechanisms, best first</h2><p>The score combines three marks out of 5: comes off the printer working, calculates reliably, and needs little assembly. The marks are my judgement; the last line of each entry says what is behind them.</p>
  ${kinds.map(s => `<h2>${s.name}</h2><table><tr><th></th><th class="n">Print</th><th class="n">Work</th><th class="n">Build</th><th class="n">Score</th></tr>${BIN.filter(b => b.slot === s.id).sort((a, b) => score(b) - score(a)).map(b => `<tr><td><button data-look="${b.id}">${b.name}</button><small>${b.none ? 'No part' : PROOF[b.proof]}${ERROR[b.id] ? `. ${(n => n >= 300 ? 'No limit found' : 'Up to ' + n + ' inputs')(maxInputs(b.id, q))}` : ''}${b.bought ? `. Needs ${b.bought}` : ''}</small></td><td class="n">${b.print}</td><td class="n">${b.work}</td><td class="n">${b.build}</td><td class="n"><b>${score(b).toFixed(1)}</b></td></tr>`).join('')}</table>`).join('')}
  <p class="soft">“Up to n inputs” is where one reading in a thousand goes wrong with ${q.toFixed(2)} mm of joint play, from the error estimate for that adder.</p>` }
let measuring = false
async function measure() { if (measuring) return; for (const p of PRESETS) if (!machines[p.id]) { measuring = true; try { const lock = p.layers[0] === 'lock'; machines[p.id] = (await ask('machine', { id: 'cmp', model: lock ? locks : starter, kinds: p.layers.map(f => KIND[f]), how: { entry: p.pick.enter === 'key' ? 'keys' : 'drums', memory: 'slots' }, settings: {} })).info } catch { machines[p.id] = null } measuring = false; if (tab !== 'compare') return; $('#body').querySelector('.scroll').outerHTML = new DOMParser().parseFromString(compare(), 'text/html').querySelector('.scroll').outerHTML } }

const Z = { V: 28, H: 10 }, SIZES = [['This machine', 28, 10], ['Bigger poems', 56, 46], ['200 words', 200, 150], ['1000 words', 1000, 600]]
function scale() { const { V, H } = Z, e = Math.ceil(Math.log2(V + 1)) + 2, R = 3 * e, N = R * H + H * V, area = N * .53 / 1e4, tiles = Math.ceil(R / 28) * Math.ceil(H / 28) + Math.ceil(H / 28) * Math.ceil(V / 28), g = f => N * ({ lock: .73, click: 1.6, ball: 2.7 })[f], kg = v => v < 1000 ? Math.round(v / 10) * 10 + ' g' : (v / 1000).toFixed(v < 1e4 ? 1 : 0) + ' kg'
  const poem = (m, n) => { const p = poetOf(m), o = []; let a = 7; const r = () => (a = a * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o.push(p.write({ rng: r }, 25).words.join(' ').replace(/ ([.,])/g, '$1')); return o }
  return `<h2>How far does it go?</h2><p>The machine grows with the number of crossings: every input meets every unit. Double the words and the units, and it is about three to four times as big.</p>
  <div class="presets">${SIZES.map(([n, v, h]) => `<button data-size="${v},${h}" aria-pressed="${V === v && H === h}"><b>${n}</b><span>${h} hidden units</span></button>`).join('')}</div>
  <div class="row"><label for="zv">Words</label><input id="zv" type="range" min="10" max="1000" step="2" value="${V}"><output>${V}</output></div><div class="row"><label for="zh">Hidden units</label><input id="zh" type="range" min="4" max="600" step="2" value="${H}"><output>${H}</output></div>
  <dl><dt>Crossings (weights)</dt><dd>${N.toLocaleString('en')}</dd><dt>Working area</dt><dd>${area < 1 ? (area * 1e4).toFixed(0) + ' cm²' : area.toFixed(1) + ' m²'}</dd><dt>Tiles of 28 by 28</dt><dd>${tiles}</dd><dt>Plastic, combs</dt><dd>${kg(g('lock'))}</dd><dt>Plastic, star wheels</dt><dd>${kg(g('click'))}</dd><dt>Plastic, balls</dt><dd>${kg(g('ball'))}</dd></dl><p class="soft">Rough figures, scaled up from the measured parts of the small machines.</p>
  <h2>What limits each kind</h2><ul><li>Combs: an extra tile adds friction, not error. They need more hidden units than counting machines, because they cannot count.</li><li>Star wheels: a wheel counts to 11. Bigger layers need a carry wheel.</li><li>Balls: tall columns. A tile 28 rows deep needs about 6 cm of slope.</li><li>Analog adders stop at 5 to 60 inputs, whatever the size of the printer.</li></ul>
  <h2>What more words buy</h2><p>A trained model of 56 words and 46 hidden units (5 tiles, simulated only) writes:</p>${poem(bard, 3).map(t => `<p class="verse">${esc(t)}</p>`).join('')}<p>The machine on the bench writes:</p>${poem(locks, 3).map(t => `<p class="verse">${esc(t)}</p>`).join('')}
  <h2>Other things than words</h2><p>The same counting layers can read handwritten digits. I trained hole-or-no-hole networks on 8 by 8 pixel digits and tested them on 450 unseen ones:</p><table><tr><th class="n">Hidden units</th><th class="n">Holes</th><th class="n">Digits right</th></tr><tr><td class="n">16</td><td class="n">316</td><td class="n">58 to 67 %</td></tr><tr><td class="n">40</td><td class="n">802</td><td class="n">81 to 83 %</td></tr><tr><td class="n">100</td><td class="n">1,834</td><td class="n">91 %</td></tr></table><p class="soft">Two training runs each. Some units add up 13, so this wants balls or a carry wheel. You would draw the digit with 64 sliders.</p>
  <h2>And GPT-2?</h2><p>124 million weights at one crossing each would cover about 6,600 m²: nearly a football pitch, printed. Its weights are also not yes or no, so in truth several pitches.</p>` }

function print() { const f = S.fam[0]
  return `<p class="warn"><b>Nobody has printed this yet.</b> The parts are checked in software for collisions, readings, tolerances and, for the combs, friction. Files downloaded before 22 December 2026 had cards that were too short: do not print those. Print the small test first.</p>
  <h2>1. Test print</h2><p>${f === 'lock' ? 'A complete machine with four words. It writes “fox sings moon sings.” It has the same springs and clearances as the big one.' : 'One small layer, six inputs by four outputs, with the same clearances as the big one.'}</p><button data-zip="test">Download test print</button>
  <h2>2. The machine</h2>${facts()}<p></p><button class="main" data-zip="main" ${built ? '' : 'disabled'}>Download the machine</button>${f === 'lock' && model().voice ? ' <button data-zip="swap">Only this voice’s comb C</button>' : ''}<p class="soft">A zip with filled plates (3MF), every part (STL) and the assembly steps.</p>
  <h2>Settings</h2><p class="soft">0.4 mm nozzle, 0.2 mm layers, two walls, 15 % infill, no supports. PETG for the combs if you have it: it bends further than PLA.</p>
  ${f === 'lock' ? '<p class="soft">The combs have one fixed set of clearances: 0.25 mm between tooth and pocket.</p>' : `<div class="row"><label for="gap">Clearance</label><input id="gap" type="range" min=".2" max=".45" step=".05" value="${S.set.gap}"><output>${S.set.gap.toFixed(2)} mm</output></div>`}
  <h2>Your own weights</h2><p>Load a JSON file with your vocabulary and weights and the machine is cut again to fit. The download contains <code>model.json</code> as an example of the format.</p><button id="load">Load weights</button> ${S.own ? '<button id="unload">Back to mine</button>' : ''}<input type="file" id="file" accept=".json,application/json" hidden>
  <p class="soft">The same generator runs on the command line: <code>npm run generate -- model.json machine.zip</code></p>
  <h2>Assembly</h2>${f === 'lock' ? '<ol><li>Lay the base board down.</li><li>Feed the tips of comb A, the inputs, under the name ledge from behind, then press its spine down over the studs.</li><li>Lay comb B across it, teeth up.</li><li>Lay comb C on top, names to the front.</li></ol><p>That is all of it. No screws, glue, axles or balls.</p>' : '<p>The steps are in the README of the download: panels and pegs first, then each layer, then the drums or keys. Count on an afternoon.</p>'}` }

// ------------------------------------------------------------------ picker with a moving sample
let small = null, look = null, slotNow = null, asked = 0
const inLayer = k => LAYER.findIndex(l => l.includes(k))
function openPicker(k, id) { slotNow = k; look = id || S.pick[k]; const s = slotOf(k), P = $('#picker'); P.hidden = false; const n = inLayer(k), items = BIN.filter(b => b.slot === s.id).sort((a, b) => score(b) - score(a))
  P.innerHTML = `<header><h2>${s.name}</h2><button data-close>Close</button></header><div class="show"><canvas aria-label="Moving sample"></canvas><p></p></div><div id="list"><p class="soft">${s.ask}${n >= 0 ? `, in layer ${n + 1}` : ''}.</p>${items.map(b => `<div class="opt" data-id="${b.id}"><button aria-expanded="false"><h3>${b.name}<small>${score(b).toFixed(1)}</small></h3><p>${b.how}</p></button><div class="more"><ul><li>${b.good}</li><li class="no">${b.bad}</li></ul><div class="rate"><span>Prints well</span>${dots(b.print)}<span>Works reliably</span>${dots(b.work)}<span>Little assembly</span>${dots(b.build)}</div><p class="soft">${b.none ? '' : PROOF[b.proof] + '. '}${b.bought ? 'Needs ' + b.bought + '.' : b.none ? 'No part.' : 'Nothing to buy.'}</p><div class="acts"><button class="main" data-use="${b.id}">${b.id === S.pick[k] ? 'In use' : 'Use this'}</button>${b.none ? '' : `<button data-zip="cell">Download this sample</button>`}</div></div></div>`).join('')}</div>`
  small = new View(P.querySelector('canvas'), { up: .7 }); lookAt(look); P.querySelector('[data-close]').focus() }
function closePicker() { $('#picker').hidden = true; $('#picker').innerHTML = ''; small?.clear(); small?.r.dispose(); small?.r.forceContextLoss?.(); small = null; asked++ }
const TILE = n => `^(?!key|recall|dock|drum|panel|cross|tray)[a-z]+${n}(-\\d+)?$${n === 2 ? '|^finish$|^bail$' : ''}`
async function lookAt(id) { look = id; const b = byId[id], my = ++asked; for (const o of document.querySelectorAll('.opt')) { const on = o.dataset.id === id; o.classList.toggle('on', on); o.firstElementChild.setAttribute('aria-expanded', on) } const cap = $('.show p'); cap.textContent = b.none ? 'Nothing to show: this one needs no part.' : 'Cutting the sample'; small.clear(); small.dirty = true; small.loop = null
  if (b.none) return; try {
    if (b.cell) { const r = await ask('cell', { id: 'cell', name: b.cell }); if (my !== asked) return; small.sample(r) }
    else { const [k, n, re] = b.tile, lock = k === 'lock'
      if (lock) { const r = await ask('machine', { id: 'cell', model: tinyLocks, kinds: ['lock', 'lock'], how: {}, settings: {} }); if (my !== asked) return; small.machine(r, { focus: new RegExp('^' + n) }); demo(tinyLocks) }
      else if (k === 'wheels' || k === 'balls') { const r = await ask('machine', { id: 'cell', model: tiny, kinds: [k, k], how: { entry: 'keys', memory: 'slots' }, settings: {}, only: TILE(n) }); if (my !== asked) return; small.machine(r, { focus: re, turn: n === 2 ? [.8, -1] : [-1, -.5] }); demo(tiny) }
      else { const only = { key: '^key-(crow|frog|moon|the|sings|stop)$', drum: '^drum', memory: '^(memory|recall-(crow|frog|fox|moon|rain|snow))$', rail: '^(rail|finder.)$' }[k], r = await ask('machine', { id: 'cell', model: starter, kinds: ['wheels', 'wheels'], how: { entry: k === 'key' ? 'keys' : 'drums', memory: k === 'rail' ? 'rail' : 'slots' }, settings: {}, only }); if (my !== asked) return; small.exhibit(r) } }
    cap.textContent = b.cell || !small.loop ? '' : 'A small one with four words, moving slowly' } catch (e) { if (my === asked) cap.textContent = e.message } }
function demo(m) { const poet = poetOf(m); let ctx = [poet.V]; const lock = m.kind === 'lock', seq = lock ? [{ key: 1 }, { push1: 1 }, { add1: 1 }, { pick: 1 }] : [{ shoe: 1 }, { push1: 1, push2: 1 }, { add1: 1, add2: 1 }, { pick: 1 }]; let t = 0, v = small
  const next = () => { v.pose = { ...idle(), key: lock ? 0 : 1 }; const s = poet.step(ctx); v.show(s, m); ctx.push(s.word); if (s.word === poet.stop) ctx = [poet.V] }; next(); if (still) { v.pose = { ...POSE, key: 1, push1: 1, add1: 1, push2: 1, add2: 1, pick: 1, shoe: 1 }; v.update(); return }
  v.loop = dt => { t += dt / 1.5; const k = Math.floor(t); if (k >= seq.length) { if (t > seq.length + .9) { t = 0; next() } return } for (let i = 0; i < seq.length; i++) for (const q in seq[i]) v.pose[q] = i < k ? 1 : i > k ? 0 : t - k; v.update() } }

// ------------------------------------------------------------------ downloads and clicks
async function download(id, btn) { const old = btn.textContent; btn.disabled = true; btn.textContent = 'Packing'
  try { let title = id === 'cell' ? byId[look].name : S.fam.map(f => FAMILIES[f].name).join(' + ')
    if (id === 'test') { const f = S.fam[0], full = FAMILIES[f].full ? f : 'click'; title = 'Test print, ' + FAMILIES[full].name; await ask('machine', full === 'lock' ? { id: 'test', model: tinyLocks, kinds: ['lock', 'lock'], how: {}, settings: {} } : { id: 'test', model: tiny, kinds: [KIND[full], KIND[full]], how: { entry: 'keys' }, settings: S.set, only: TILE(1) + '|^pin$|^peg$|^longpeg$' }) }
    if (id === 'swap') { title = 'Voice comb, ' + model().voice; await ask('machine', { id, model: model(), kinds: ['lock', 'lock'], how: {}, settings: {}, only: '^combC$' }) }
    const b = await ask('zip', { id, title }), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'application/zip' })); a.download = `poem-engine-${title.toLowerCase().replace(/[^a-z]+/g, '-')}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); btn.textContent = old } catch (e) { btn.textContent = 'Could not pack: ' + e.message }
  btn.disabled = false }
$('#panel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset
  if (d.tab) { const was = tab; tab = d.tab; draw(); if (was !== tab && (was === 'physics' || tab === 'physics')) rebuild(); $('#body').scrollTop = 0; document.querySelector(`[data-tab=${tab}]`).focus() } else if (d.poet) { S.poet = d.poet; notice = ''; rebuild() } else if (d.preset) preset(PRESETS.find(p => p.id === d.preset)); else if (d.slot) openPicker(d.slot); else if ('close' in d) { closePicker() } else if (d.use) { const k = slotNow; closePicker(); if (S.pick[k] !== d.use) choose(k, d.use) } else if (d.zip) download(d.zip, b)
  else if (d.look) { const s = byId[d.look].slot; openPicker({ weigh: 'weigh1', add: 'add1', decide: 'decide1', pick: 'pick2' }[s] || s, d.look) } else if (d.size) { [Z.V, Z.H] = d.size.split(',').map(Number); keepScroll() } else if (b.id === 'load') $('#file').click(); else if (b.id === 'unload') { S.own = null; rebuild() } else if (b.parentElement.classList.contains('opt')) lookAt(b.parentElement.dataset.id) })
const keepScroll = id => { const y = $('#body').scrollTop; draw(); $('#body').scrollTop = y; if (id) $('#' + id)?.focus() }
$('#panel').addEventListener('input', e => { const { id, value } = e.target; if (id === 'play') { S.play = +value; keepScroll(id) } else if (id === 'zv') { Z.V = +value; keepScroll(id) } else if (id === 'zh') { Z.H = +value; keepScroll(id) } else if (id === 'gap') e.target.nextElementSibling.textContent = (+value).toFixed(2) + ' mm' })
$('#panel').addEventListener('change', async e => { if (e.target.id === 'gap') { S.set.gap = +e.target.value; rebuild() } if (e.target.id === 'file') { const f = e.target.files[0]; if (!f) return; try { const m = JSON.parse(await f.text()), p = problems(m); if (p.length) throw new Error(p.join('. ')); S.own = m; if ((m.kind === 'lock') !== (S.fam[0] === 'lock')) return preset(PRESETS[m.kind === 'lock' ? 0 : 1]); notice = ''; rebuild() } catch (err) { notice = 'Could not use that file: ' + err.message; draw() } } })
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#picker').hidden) closePicker() })
let then = performance.now(); const tick = now => { const dt = Math.min(.1, (now - then) / 1000); then = now; if (live) liveTick(dt); view.render(still ? 0 : dt); if (small) { small.loop?.(dt); small.render(still ? 0 : dt) } requestAnimationFrame(tick) }; requestAnimationFrame(tick)
const want = location.hash.slice(1).replace(/^m=/, ''), first = PRESETS.find(p => p.id === want); if (want === 'physics') tab = want; if (POETS.some(p => p.id === want)) S.poet = want; preset(first || PRESETS[0])
if (import.meta.env.DEV) window.__pe = { view, S, choose, setPose, get small() { return small } }
