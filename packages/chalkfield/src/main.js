// Integration: start overlay -> game. One async dispatch applies an action through the
// engine, plays its events in the view, then refreshes the HUD; AI turns loop through it.
import * as engine from './engine/index.js';
import * as data from './data/index.js';
import { chooseAction } from './ai/ai.js';
import { BoardView } from './view/BoardView.js';
import { createGameUI } from './ui/index.js';

engine.setRegistry(data);

const AI_THINK_MS = 180;          // pause before each AI action
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canvas = document.getElementById('board');
const hudRoot = document.getElementById('hud');
const startEl = document.getElementById('start');
const view = new BoardView(canvas, { getDef: engine.getDef, getStats: engine.getStats });

let state = null;
let ui = null;
let session = 0;                  // bumps on every new game; stale AI loops stop
let busy = false;
const hotseat = () => state && state.controllers.every((c) => c === 'human');
const isHumanTurn = (s) => s.controllers[s.active] === 'human';

// ---------------------------------------------------------------- backdrop
// Before any input the field shows a quiet opening position (and serves as the gallery thumbnail).
function backdrop() {
  const s = engine.createGame({ decks: ['ashen', 'brass'], seed: 7, controllers: ['ai', 'ai'] });
  for (let i = 0; i < 200 && s.turn <= 4 && s.winner === null; i++) {
    const a = chooseAction(s);
    if (!a || !engine.applyAction(s, a).ok) break;
  }
  view.sync(s);
}

// ---------------------------------------------------------------- dispatch
async function dispatch(action) {
  const my = session;
  if (!state || state.winner !== null) return { ok: false, error: 'Game over' };
  const prevActive = state.active;
  const res = engine.applyAction(state, action);
  if (!res.ok) return res;
  busy = true;
  try {
    await view.play(res.events, state);
  } finally { busy = false; }
  if (my !== session) return res;
  if (hotseat() && state.active !== prevActive && state.winner === null) view.resetCamera(state.active);
  ui.update(state);
  if (state.winner === null && !isHumanTurn(state)) runAI(my);
  return res;
}

let aiRunning = false;
async function runAI(my) {
  if (aiRunning) return;
  aiRunning = true;
  try {
    while (my === session && state.winner === null && !isHumanTurn(state)) {
      await sleep(AI_THINK_MS);
      if (my !== session) break;
      const a = chooseAction(state) || { type: 'nextPhase' };
      const prevActive = state.active;
      const res = engine.applyAction(state, a);
      if (!res.ok) { console.warn('AI action rejected', a, res.error); engine.applyAction(state, { type: 'endTurn' }); ui.update(state); continue; }
      await view.play(res.events, state);
      if (my !== session) break;
      ui.update(state);
      if (state.active !== prevActive) break;   // turn passed back
    }
  } finally { aiRunning = false; }
}

// ---------------------------------------------------------------- game lifecycle
function startGame({ deck, opp, seed = (Math.random() * 2 ** 31) >>> 0 }) {
  session++;
  const other = deck === 'ashen' ? 'brass' : 'ashen';
  state = engine.createGame({ decks: [deck, other], seed, controllers: ['human', opp === 'ai' ? 'ai' : 'human'] });
  ui?.dispose();
  hudRoot.innerHTML = '';
  ui = createGameUI({ root: hudRoot, view, engine, getCard: engine.getDef, dispatch, isHumanTurn, onRematch: showStart });
  view.resetCamera(0);
  view.sync(state);
  ui.update(state);
  ui.hud.banner(hotseat() ? `Player 1 \u2014 ${data.DECKS[deck].name}` : 'Your turn', 0);
  startEl.classList.add('cf-hidden');
}

function showStart() {
  session++;
  ui?.dispose(); ui = null;
  hudRoot.innerHTML = '';
  view.fastForward();
  view.setHighlights({});
  view.resetCamera(0);
  backdrop();
  startEl.classList.remove('cf-hidden', 'cf-compact');
}

// ---------------------------------------------------------------- start overlay
const choice = { deck: 'ashen', opp: 'ai' };
for (const group of startEl.querySelectorAll('.cf-opts')) {
  for (const b of group.querySelectorAll('button')) {
    b.onclick = () => {
      choice[group.dataset.key] = b.dataset.v;
      group.querySelectorAll('button').forEach((x) => x.classList.toggle('cf-on', x === b));
    };
  }
}
document.getElementById('go').onclick = () => startGame(choice);
const expand = () => startEl.classList.remove('cf-compact');
startEl.addEventListener('pointerenter', expand, { once: true });
startEl.addEventListener('pointerdown', expand, { once: true });
window.addEventListener('keydown', (e) => {
  if (startEl.classList.contains('cf-hidden')) return;
  expand();
  if (e.key === 'Enter') startGame(choice);
});

backdrop();

// Hooks for automated tests.
window.__game = {
  get state() { return state; },
  dispatch,
  engine,
  chooseAction,
  start: (o = {}) => startGame({ ...choice, ...o }),
  refresh: () => { if (state && ui) { view.sync(state); ui.update(state); } },
  get busy() { return busy || view.busy; },
  view,
  // world {x,z} -> client pixel, for scripted clicks
  toScreen(x, z, y = 0) {
    const p = view.camera.position.clone().set(x, y, z).project(view.camera), r = canvas.getBoundingClientRect();
    return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
  },
};
