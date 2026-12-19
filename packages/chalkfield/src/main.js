// Integration. Every mode (vs AI, hotseat, online) is an Automerge game doc (src/net): the
// engine state is the doc's action log replayed by the session's replica. Loop:
//   session.onChange -> replica.sync(doc) -> newly applied actions' events play in the view
//   -> HUD refresh. Human input calls session.submit(action); the AI seat is driven by runAi on
//   the creator's client. The URL carries #g=<documentId>, so a reload resumes from the doc.
import * as engine from './engine/index.js';
import * as data from './data/index.js';
import { chooseAction } from './ai/ai.js';
import { BoardView } from './view/BoardView.js';
import { createGameUI } from './ui/index.js';
import { deckButtons, chips, mapButtons, mapBlock, miniMap, deckInfo } from './ui/start.js';
import * as sfx from './view/sfx.js';

engine.setRegistry(data);

const AI_THINK_MS = 160;          // min. pause between AI actions (runs alongside the previous animation)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = (id) => document.getElementById(id);
const canvas = $('board'), hudRoot = $('hud'), startEl = $('start'), menuBox = $('menu-box'), panel = $('panel'), netEl = $('net');
const view = new BoardView(canvas, { getDef: engine.getDef, getStats: engine.getStats });
const deckName = (id) => data.DECKS[id]?.name || id;
const otherDeck = (id) => Object.keys(data.DECKS).find((d) => d !== id) || id;
const deckList = () => Object.values(data.DECKS);
const mapList = () => engine.listMaps().map((m) => engine.getMap(m.id));
const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];
const store = {
  get: (k, d = null) => { try { return localStorage.getItem('chalkfield.' + k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('chalkfield.' + k, v); } catch { /* private mode */ } },
};

// ---------------------------------------------------------------- net (loaded in the background)
// ?sync=ws://host:port overrides the relay (?sync=off: no relay at all).
const syncParam = new URLSearchParams(location.search).get('sync');
let netMod = null, net = null;
const netReady = (async () => {
  netMod = await import('./net/index.js');
  const clientId = await pickClientId();
  net = await netMod.createNet({ clientId, syncUrl: syncParam === 'off' ? null : syncParam || netMod.SYNC_URL });
  return net;
})();
netReady.catch((e) => console.error('chalkfield: sync engine failed to load', e));

// One clientId per live tab (src/net/identity.js): stored ids are reused so a reload or a
// reopened link resumes your seat; a Web Lock keeps two live tabs from sharing one.
let identity = null;
async function pickClientId() {
  const { createIdentity } = await import('./net/identity.js');
  const ss = {
    get: (k) => { try { return sessionStorage.getItem('chalkfield.' + k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem('chalkfield.' + k, v); } catch { /* no storage */ } },
  };
  const fresh = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36);
  identity = createIdentity({ local: store, session: ss, locks: navigator.locks || null, fresh });
  return identity.pick();
}

// ---------------------------------------------------------------- camera framing
// The view's default camera, then fitted to this screen: the enemy commander's hp label (top ~8.8 up) just below
// the top HUD and the own back edge (keeps start there) just above the bottom, at any aspect.
const FRAME = { top: 92, bottom: 44 };   // px: below the turn label and placement prompt; above the hand
function frameCamera(seat) {
  view.resetCamera(seat);
  const c = view.cam, cam = view.camera, H = canvas.clientHeight || innerHeight, back = seat ? 1 : -1;
  if (!c || !cam || !H) return;
  const v = cam.position.clone();
  const sy = (x, y, z) => ((1 - v.set(x, y, z).project(cam).y) / 2) * H;
  const place = () => {
    const cp = Math.cos(c.pitch);
    cam.position.set(c.target.x + Math.cos(c.yaw) * cp * c.dist, c.target.y + Math.sin(c.pitch) * c.dist, c.target.z + Math.sin(c.yaw) * cp * c.dist);
    cam.lookAt(c.target); cam.updateMatrixWorld();
  };
  const want = H - FRAME.top - FRAME.bottom;
  for (let i = 0; i < 16; i++) {
    place();
    const top = sy(-back * 20, 8.8, 0), bottom = Math.max(sy(back * 24, 0, -16), sy(back * 24, 0, 16));
    if (!(bottom > top)) break;
    c.dist = Math.min(90, Math.max(20, c.dist * (0.35 + 0.65 * (bottom - top) / want)));
    const err = (top - FRAME.top) - (H - FRAME.bottom - bottom);   // > 0: too low on screen
    c.target.x += back * (err / (bottom - top)) * 48 * 0.5;
  }
  place();
}

// ---------------------------------------------------------------- backdrop
// Before any input the field shows a quiet opening position (and serves as the gallery thumbnail).
let backdropMap = null;
function backdrop(map = engine.DEFAULT_MAP) {
  if (!engine.getMap(map)) map = engine.DEFAULT_MAP;
  backdropMap = map;
  const s = engine.createGame({ decks: ['ashen', 'brass'], seed: 7, controllers: ['ai', 'ai'], map });
  try {
    for (let i = 0; i < 200 && s.turn <= 4 && s.winner === null; i++) {
      const a = chooseAction(s);
      if (!a || !engine.applyAction(s, a).ok) break;
    }
  } catch (e) { console.warn('chalkfield: backdrop AI stopped early', e); }   // the empty map still shows
  view.fastForward();
  view.setHighlights({});
  frameCamera(0);
  view.sync(s);
}

// ---------------------------------------------------------------- current game
let cur = null;        // { session, off, stopAi, followed, watching }
let gen = 0;           // bumps whenever the current game changes; stale callbacks bail
let ui = null;
let queue = Promise.resolve(), queued = 0, shownActive = null, lastMode = '';

function enqueue(fn) {
  const g = gen;
  queued++;
  queue = queue.then(() => (g === gen ? fn() : null)).catch((e) => console.error(e)).finally(() => { queued--; });
  return queue;
}
/** resolves once every queued animation has played and the view is idle */
async function idle() {
  while (queued || view.busy) await (queued ? queue : sleep(40));
}

function leave(keep = null) {
  gen++;
  if (cur) { cur.off?.(); cur.stopAi?.(); cur.prevOff?.(); for (const x of [cur.session, cur.prev]) if (x && x !== keep) x.close(); }
  cur = null;
  ui?.dispose(); ui = null;
  hudRoot.innerHTML = '';
  lastMode = '';
  view.fastForward();
  view.setHighlights({});
  updateNet();
}

function setHash(id) {
  history.replaceState(null, '', id ? '#g=' + id : location.pathname + location.search);
}

// `prev` (rematch): the finished game stays open while we sit in our own new doc, because the
// other player may have clicked Rematch at the same moment. Both write `next`; the merge keeps
// one value everywhere, so whoever's doc lost follows the winner's.
function enter(session, prev = null) {
  leave(prev);
  const g = gen;
  cur = { session, prev };
  if (prev) cur.prevOff = prev.onChange(({ doc }) => { if (g === gen && doc.next && doc.next !== session.url) follow(doc.next); });
  setHash(session.docId);
  cur.off = session.onChange((ev) => { if (g === gen) onDocChange(ev); });
  if (session.isCreator) cur.stopAi = netMod.runAi(session, chooseAction, { delay: AI_THINK_MS, gate: idle });
  render();
  if (session.doc?.next) follow(session.doc.next);
  return session;
}

function render() {
  const s = cur.session, d = s.doc;
  updateNet();
  if (!s.schemaOk) {
    return showPanel(`<h2>Different version</h2><p>This game was made with a different version of Chalkfield
      (rules v${esc(d?.schema)}, this page is v${netMod.SCHEMA_VERSION}), so it can't be replayed here.
      It is open read-only and nothing was changed.</p>`, [['New game', toMenu]]);
  }
  if (d.status === 'lobby') return renderLobby();
  if (!s.state) return showPanel('<h2>Can\u2019t open this game</h2><p>Its setup is not valid for this version.</p>', [['New game', toMenu]]);
  if (!ui) startGameUI();
}

function onDocChange({ doc, applied, rebuilt }) {
  const s = cur.session;
  if (doc.next && doc.next !== cur.followed) follow(doc.next);
  if (!ui) return render();   // lobby updates, lobby -> playing
  if (rebuilt) enqueue(() => { view.fastForward(); view.sync(s.state); });
  else if (applied.length) {
    const events = applied.flatMap((a) => a.events);
    enqueue(() => view.play(events, s.state));
  }
  enqueue(afterPlay);
}

function isHumanTurn(st) {
  const s = cur?.session;
  return !!s && s.canAct(st.active) && !s.doc.seats[st.active]?.ai;
}
const cameraSeat = (st) => {
  const s = cur.session;
  return s.doc.mode === 'hotseat' ? st.active : s.mySeats[0] ?? 0;
};

function uiMode() {
  const s = cur.session, d = s.doc, st = s.state, mine = s.mySeats;
  const names = d.seats.map((x, i) => (mine.includes(i) || !x ? null : x.ai ? 'AI' : x.name || `Player ${i + 1}`));
  if (!mine.length) return { canAct: false, viewSeat: null, spectator: true, names: d.seats.map((x, i) => (x?.ai ? 'AI' : x?.name || `Player ${i + 1}`)) };
  if (d.mode === 'online') return { canAct: d.status === 'playing' && s.canAct(st.active), viewSeat: mine[0], spectator: false, names };
  return null;   // vs AI / hotseat: the HUD's local default (whoever is a human on the active seat)
}

function startGameUI() {
  const st = cur.session.state;
  hideStart();
  ui = createGameUI({ root: hudRoot, view, engine, getCard: engine.getDef, dispatch, isHumanTurn, onRematch: rematch, onMenu: toMenu });
  view.fastForward();
  view.setHighlights({});
  frameCamera(cameraSeat(st));
  view.sync(st);
  shownActive = st.active;
  lastMode = '';
  refreshHud();
}

function refreshHud() {
  if (!ui || !cur?.session.state) return;
  const st = cur.session.state;
  const mode = uiMode(), key = JSON.stringify(mode);
  ui.update(st);
  if (key !== lastMode) { lastMode = key; ui.setMode(mode); }
  updateNet();
}

function afterPlay() {
  const st = cur?.session.state;
  if (!st || !ui) return;
  if (cur.session.doc.mode === 'hotseat' && st.active !== shownActive && st.winner == null) frameCamera(st.active);
  shownActive = st.active;
  refreshHud();
}

async function dispatch(action) {
  if (!cur) return { ok: false, error: 'No game in progress' };
  const r = cur.session.submit(action);
  if (!r.ok) return r;
  await idle();   // its events play through the onChange path
  return r;
}

// ---------------------------------------------------------------- lifecycle
let rerollOpp = false;   // vs AI with a Random opponent: a rematch rolls a new opposing deck
async function startGame({ deck = 'ashen', opp = 'ai', oppDeck = 'random', map = 'random', seed, name } = {}) {
  if (!data.DECKS[deck]) deck = deckList()[0].id;
  if (map === 'random' || !engine.getMap(map)) map = pickRandom(mapList()).id;
  const wasRandom = oppDeck === 'random';
  if (oppDeck === 'random' || !data.DECKS[oppDeck]) {
    const others = deckList().filter((d) => d.id !== deck);
    oppDeck = pickRandom(others.length ? others : deckList()).id;
  }
  rerollOpp = opp === 'ai' && wasRandom;
  let n;
  try { n = net || (showPanel('<p class="cf-sub">Loading\u2026</p>'), await netReady); } catch (e) {
    showPanel(`<h2>Can\u2019t start</h2><p>The game engine failed to load: ${esc(e.message)}</p>`, [['Back', showMenu]]);
    return null;
  }
  return enter(n.createGame({ mode: opp, deck, opponentDeck: opp === 'online' ? undefined : oppDeck, map, name: name || 'Player 1', seed }));
}

async function openLink(input) {
  leave();
  showPanel('<h2>Opening game\u2026</h2><p class="cf-sub">Looking for it here and on the relay.</p>', [['Cancel', toMenu]]);
  const g = gen;
  try {
    const n = net || await netReady;
    let s = await n.openGame(input, { timeout: 15000 });
    // A fresh tab may have picked a different stored id than the one holding a seat here.
    const id = await identity?.adopt(s.doc);
    if (id && g === gen) { n.clientId = id; s.close(); s = await n.openGame(input, { timeout: 15000 }); }
    if (g !== gen) { s.close(); return null; }
    return enter(s);
  } catch (e) {
    if (g === gen) showPanel(`<h2>Can\u2019t open that game</h2><p>${esc(e.message)}</p>`, [['New game', toMenu], ['Try again', () => openLink(input)]]);
    return null;
  }
}

async function follow(url) {
  if (!cur || cur.followed === url) return;
  cur.followed = url;
  const g = gen;
  try {
    const s = await net.openGame(url, { timeout: 20000 });
    if (g === gen) enter(s); else s.close();
  } catch (e) {
    if (g === gen) ui?.flash(`Could not open the rematch: ${e.message}`);
  }
}

function rematch() {
  const s = cur?.session;
  if (!s || !s.mySeats.length) return toMenu();
  const d = s.doc;
  if (d.next) { cur.followed = null; return follow(d.next); }
  let seats = d.seats;
  if (rerollOpp && d.mode === 'ai') {
    const mine = d.seats[s.mySeats[0]].deck;
    seats = d.seats.map((seat) => {
      if (!seat?.ai) return seat;
      const pool = deckList().filter((k) => k.id !== mine && k.id !== seat.deck);
      return { ...seat, deck: pool.length ? pickRandom(pool).id : seat.deck };
    });
  }
  const ns = net.createGame({ mode: d.mode, seats, deck: d.seats[s.mySeats[0]].deck, map: d.map });
  cur.followed = ns.url;   // our own change event must not "follow" it a second time
  s.setNext(ns.url);
  enter(ns, s);
  if (s.doc.next !== ns.url) follow(s.doc.next);   // a concurrent click already merged in
  return ns;
}

function toMenu() {
  leave();
  setHash(null);
  backdrop(choice.map !== 'random' ? choice.map : backdropMap ?? engine.DEFAULT_MAP);
  showMenu();
}

// ---------------------------------------------------------------- panels
function showMenu() {
  startEl.classList.remove('cf-hidden');
  menuBox.classList.remove('cf-hidden');
  panel.classList.add('cf-hidden');
}
function hideStart() { startEl.classList.add('cf-hidden'); }
/** buttons: [[label, fn, disabled?]] (first is the primary) */
function showPanel(html, buttons = []) {
  startEl.classList.remove('cf-hidden', 'cf-compact');
  menuBox.classList.add('cf-hidden');
  panel.classList.remove('cf-hidden');
  panel.innerHTML = html + (buttons.length ? `<div class="cf-btns">${buttons.map(([l, , dis], i) =>
    `<button data-b="${i}" class="${i ? 'cf-sec' : 'cf-go'}"${dis ? ' disabled' : ''}>${esc(l)}</button>`).join('')}</div>` : '');
  panel.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => buttons[+b.dataset.b][1](); });
}

const join = { deck: null, name: store.get('name', '') };
function renderLobby() {
  const s = cur.session, d = s.doc, mine = s.mySeats;
  const free = [0, 1].find((i) => !d.seats[i]);
  const mapId = engine.getMap(d.map) ? d.map : engine.DEFAULT_MAP, mapHtml = mapBlock(engine.getMap(mapId));
  if (backdropMap !== mapId) backdrop(mapId);   // the lobby's map behind the panel
  const seats = [0, 1].map((i) => {
    const x = d.seats[i];
    return `<div class="cf-seat"><i class="cf-dot cf-bg${i}"></i><b>Seat ${i + 1}</b>${x
      ? ` ${esc(x.name || `Player ${i + 1}`)} \u00b7 ${esc(deckName(x.deck))}${mine.includes(i) ? ' <span class="cf-dim">(you)</span>' : ''}`
      : ' <span class="cf-dim">waiting for a player\u2026</span>'}</div>`;
  }).join('');
  if (mine.length) {
    const full = !!(d.seats[0] && d.seats[1]);
    const link = netMod.linkFor(s);
    if (s.isCreator) {
      showPanel(`<h2>Online game</h2><p>Send this link to your opponent:</p>
        <div class="cf-linkrow"><input id="cf-link" readonly value="${esc(link)}"><button id="cf-copy">Copy</button></div>
        <div class="cf-seats">${seats}</div>${mapHtml}
        <p class="cf-sub">${full ? 'Both seats are filled.' : 'Start unlocks once someone joins.'}</p>`,
      [['Start', () => s.start(), !full], ['Leave', toMenu]]);
      const inp = $('cf-link');
      inp.onclick = () => inp.select();
      $('cf-copy').onclick = async () => {
        try { await navigator.clipboard.writeText(link); } catch { inp.select(); document.execCommand?.('copy'); }
        $('cf-copy').textContent = 'Copied';
      };
    } else {
      showPanel(`<h2>Online game</h2><div class="cf-seats">${seats}</div>${mapHtml}<p class="cf-sub">You\u2019re in. Waiting for the host to start.</p>`, [['Leave', toMenu]]);
    }
  } else if (free != null && !cur.watching) {
    const taken = d.seats[1 - free]?.deck;
    join.deck ||= taken ? otherDeck(taken) : 'ashen';
    const host = d.seats[1 - free];
    showPanel(`<h2>Join game</h2>
      <p>${host ? `${esc(host.name || 'Someone')} (${esc(deckName(host.deck))}) is waiting for an opponent.` : 'This game has a free seat.'}</p>
      ${mapHtml}
      <div class="cf-plabel">Your deck</div>
      <div class="cf-opts cf-decks" id="cf-jdeck">${deckButtons(deckList(), join.deck, engine.getDef)}</div>
      <div class="cf-namerow"><label class="cf-plabel" for="cf-jname">Name (optional)</label><input id="cf-jname" maxlength="24" placeholder="Player ${free + 1}" value="${esc(join.name)}"></div>`,
    [['Join', () => {
      store.set('name', join.name);
      if (!s.claimSeat(free, { deck: join.deck, name: join.name.trim() || `Player ${free + 1}` })) render();
    }], ['Watch', () => { cur.watching = true; render(); }]]);
    for (const b of panel.querySelectorAll('#cf-jdeck button')) {
      b.onclick = () => { join.deck = b.dataset.v; panel.querySelectorAll('#cf-jdeck button').forEach((x) => x.classList.toggle('cf-on', x === b)); };
    }
    $('cf-jname').oninput = (e) => { join.name = e.target.value; };
  } else {
    showPanel(`<h2>Spectating</h2><div class="cf-seats">${seats}</div>${mapHtml}<p class="cf-sub">Waiting for the players to start.</p>`, [['Leave', toMenu]]);
  }
}

// ---------------------------------------------------------------- connection / map / toggles chip
function updateNet() {
  const s = cur?.session;
  netEl.classList.toggle('cf-hidden', !s);
  if (!s) return;
  const st = net?.relayStatus;
  const online = s.doc?.mode === 'online';
  const kind = !online ? 'local' : st === 'open' ? 'synced' : 'offline';
  netEl.dataset.k = kind;
  netEl.querySelector('.cf-netlabel').textContent = kind;
  netEl.querySelector('.cf-netlabel').title = kind === 'local' ? 'Local game: saved in this browser, no network used.'
    : kind === 'synced' ? 'Connected to the sync relay.'
      : 'Relay not reachable: play continues here (and in other tabs) and syncs when it reconnects.';
  const m = engine.getMap(s.doc?.map ?? engine.DEFAULT_MAP), mn = $('mapname');
  if (m && mn.dataset.id !== m.id) { mn.dataset.id = m.id; mn.textContent = m.name; mn.title = `Map: ${m.name}. ${m.blurb}`; }
}
setInterval(updateNet, 1000);
$('menu').onclick = toMenu;

// Sound (sfx.js keeps chalkfield.muted) and screen shake (chalkfield.shake), both remembered.
const sndBtn = $('snd'), shkBtn = $('shk');
const storedShake = store.get('shake');
if (storedShake != null) view.setShake(storedShake === '1');
function renderToggles() {
  sndBtn.classList.toggle('cf-off', sfx.isMuted());
  sndBtn.setAttribute('aria-pressed', String(!sfx.isMuted()));
  shkBtn.classList.toggle('cf-off', !view.shakeEnabled);
  shkBtn.setAttribute('aria-pressed', String(!!view.shakeEnabled));
}
sndBtn.onclick = () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); renderToggles(); };
shkBtn.onclick = () => { view.setShake(!view.shakeEnabled); store.set('shake', view.shakeEnabled ? '1' : '0'); renderToggles(); };
renderToggles();
window.addEventListener('pointerdown', () => sfx.unlock(), { once: true, capture: true });

// ---------------------------------------------------------------- start overlay
// Untouched (and as the gallery thumbnail) the menu is a small summary card over the battlefield;
// "Change" opens the pickers. Every list comes from the registries (data DECKS, engine MAPS).
const valid = { deck: (v) => !!data.DECKS[v], oppDeck: (v) => v === 'random' || !!data.DECKS[v],
  map: (v) => v === 'random' || !!engine.getMap(v), opp: (v) => ['ai', 'hotseat', 'online'].includes(v) };
const dflt = { deck: data.DECKS.thornwild ? 'thornwild' : deckList()[0].id, oppDeck: 'random', map: engine.getMap('four_corners') ? 'four_corners' : 'random', opp: 'ai' };
// Saved picks from before these defaults are dropped once, so the new defaults show.
if (store.get('defaults') !== '2') { for (const k of Object.keys(dflt)) { try { localStorage.removeItem('chalkfield.' + k); } catch { /* private mode */ } } store.set('defaults', '2'); }
const choice = {};
for (const k of Object.keys(dflt)) { const v = store.get(k); choice[k] = v != null && valid[k](v) ? v : dflt[k]; }
const MODE_LABEL = { ai: 'vs AI', hotseat: 'Hotseat', online: 'Online' };
const pickEl = (key) => menuBox.querySelector(`[data-key="${key}"]`);

function renderPickers() {
  pickEl('deck').innerHTML = deckButtons(deckList(), choice.deck, engine.getDef);
  pickEl('oppDeck').innerHTML = chips([{ id: 'random', name: 'Random' }, ...deckList().map((d) => ({ id: d.id, name: d.name }))], choice.oppDeck);
  pickEl('map').innerHTML = mapButtons(mapList(), choice.map);
  for (const b of pickEl('opp').querySelectorAll('button')) b.classList.toggle('cf-on', b.dataset.v === choice.opp);
  const online = choice.opp === 'online';
  pickEl('oppDeck').classList.toggle('cf-hidden', online);
  pickEl('oppDeck').previousElementSibling.textContent = choice.opp === 'hotseat' ? 'Player 2 deck' : 'Opponent deck';
  $('opp-note').classList.toggle('cf-hidden', !online);
  const m = engine.getMap(choice.map);
  $('map-blurb').textContent = m ? m.blurb : 'A random map, picked when the game starts.';
  // compact summary
  const me = deckInfo(data.DECKS[choice.deck], engine.getDef);
  const opp = choice.oppDeck === 'random' ? 'random deck' : deckName(choice.oppDeck);
  const vs = online ? 'Online \u00b7 opponent picks their deck' : `${MODE_LABEL[choice.opp]} \u00b7 ${opp}`;
  $('summary').innerHTML = `${miniMap(m, { w: 66 })}<div class="cf-sumtext"><b>${esc(me.name)}</b><br><span class="cf-dim">${esc(vs)}</span><br>
    <span class="cf-dim">Map:</span> ${esc(m ? m.name : 'random')}</div><button class="cf-sec cf-change" type="button">Change</button>`;
}
menuBox.addEventListener('click', (e) => {
  const b = e.target.closest('[data-key] button');
  if (!b) return;
  const key = b.closest('[data-key]').dataset.key, v = b.dataset.v;
  if (!valid[key](v)) return;
  choice[key] = v;
  store.set(key, v);
  renderPickers();
  // preview the picked map on the battlefield behind the menu
  if (key === 'map' && v !== 'random' && v !== backdropMap && !cur) setTimeout(() => { if (!cur && choice.map === v) backdrop(v); }, 30);
});
renderPickers();
const nameEl = $('name');
nameEl.value = store.get('name', '');
nameEl.oninput = () => store.set('name', nameEl.value);
const go = () => startGame({ ...choice, name: nameEl.value.trim() });
$('go').onclick = go;
// Expands on an explicit click (Change / the summary) or a key, never on hover: headless browsers
// report a pointer at (0,0), and the gallery thumbnail must show the small card.
const expand = () => startEl.classList.remove('cf-compact');
$('summary').addEventListener('click', expand);
window.addEventListener('keydown', (e) => {
  if (startEl.classList.contains('cf-hidden') || menuBox.classList.contains('cf-hidden') || e.target === nameEl) {
    if (e.key === 'Enter' && e.target === nameEl) go();
    return;
  }
  if (e.key === 'Enter') go(); else expand();
});
window.addEventListener('hashchange', async () => {
  await netReady.catch(() => null);
  if (!/[#&]g=/.test(location.hash)) return;
  const id = netMod?.parseGameId(location.hash);
  if (!id || id !== cur?.session.docId) openLink(location.hash);   // a bad link gets a plain error
});

backdrop(choice.map !== 'random' ? choice.map : engine.DEFAULT_MAP);
if (/[#&]g=/.test(location.hash)) openLink(location.hash);

// Hooks for automated tests.
window.__game = {
  get state() { return cur?.session.state ?? null; },
  get session() { return cur?.session ?? null; },
  get replica() { return cur?.session.replica ?? null; },
  get net() { return net; },
  get ui() { return ui; },
  dispatch,
  submit: (action, o) => cur?.session.submit(action, o) ?? { ok: false, error: 'No game in progress' },
  engine,
  chooseAction,
  start: (o = {}) => startGame({ ...choice, ...o }),
  open: openLink,
  rematch,
  menu: toMenu,
  idle,
  refresh: () => { if (cur?.session.state && ui) { view.sync(cur.session.state); refreshHud(); } },
  get busy() { return queued > 0 || view.busy; },
  view,
  // world {x,z} -> client pixel, for scripted clicks
  toScreen(x, z, y = 0) {
    const p = view.camera.position.clone().set(x, y, z).project(view.camera), r = canvas.getBoundingClientRect();
    return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
  },
};
