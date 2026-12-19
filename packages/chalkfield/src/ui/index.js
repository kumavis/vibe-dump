// UI entry point for the integrator.
//
//   const ui = createGameUI({ root, view, engine, getCard, dispatch, isHumanTurn, onRematch? });
//   ui.update(state);            // call after createGame and after every applied action (human or AI)
//   ui.setMode({ canAct, viewSeat, spectator, names? });   // online / spectator / "not your turn"
//
// - root: an empty element; it becomes a full-viewport overlay (class cf-hud, see style.css).
// - view: the BoardView (its canvas receives clicks/hover; view.pick/setHighlights/busy/fastForward).
// - engine: the engine module namespace (import * as engine from '../engine/index.js').
// - getCard(defId) -> card def.
// - dispatch(action) -> Promise<{ok, error?}>: apply the action, play its events, refresh (ui.update).
//   The UI awaits it and re-reads the (mutated) state afterwards, so calling ui.update inside is optional.
// - isHumanTurn(state) -> bool: input is locked when false. Only used while no mode is set.
// - onRematch(): called by the game-over overlay (can also be assigned later: ui.onRematch = fn).
//
// setMode(mode) — who is looking and whether they may act. Call it whenever either changes
// (e.g. on every turn change in an online game); it re-renders. `ui.setMode(null)` restores the
// local default (isHumanTurn decides; the hand shown is the active human's).
//   canAct:    boolean — this client may act right now (holds the active seat). false = read-only:
//              buttons disabled, cards shown but not playable, clicking units only inspects.
//   viewSeat:  0 | 1 | null — whose hand is shown and whose income panel / "You" label. null = no
//              hand contents at all, only both players' hand counts (spectators).
//   spectator: boolean — forces canAct false; shows a "Spectating" badge and "<Deck> wins" at the end.
//   names?:    [name0, name1] — optional player labels (default "You"/"Opponent", or "Player N").
// Examples: online, my turn  { canAct: true,  viewSeat: mySeat, spectator: false }
//           online, waiting  { canAct: false, viewSeat: mySeat, spectator: false }
//           spectator        { canAct: false, viewSeat: null,   spectator: true }
//           hotseat          { canAct: true,  viewSeat: state.active, spectator: false } (or no mode)
import { Hud } from './Hud.js';
import { InputController } from './InputController.js';

export function createGameUI({ root, view, engine, getCard, dispatch, isHumanTurn, onRematch, onMenu }) {
  const isHuman = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
  const hud = new Hud(root, { engine, getCard: getCard || engine.getDef, isHumanTurn: isHuman });
  let state = null;
  const ui = {
    hud,
    input: null,
    onRematch,
    onMenu,
    get state() { return state; },
    get mode() { return hud.mode; },
    update(s) {
      state = s;
      hud.update(s);
      ui.input.setState(s);
    },
    setMode(mode) {
      hud.setMode(mode);
      ui.input.setMode(mode);
    },
    flash: (text) => hud.flash(text),
    dispose() { ui.input.dispose(); root.innerHTML = ''; root.classList.remove('cf-hud'); },
  };
  ui.input = new InputController({
    canvas: view.canvas, view, engine, hud, isHumanTurn: isHuman,
    dispatch: async (action) => {
      const res = await dispatch(action);
      if (state) ui.update(state);
      return res;
    },
  });
  hud.on({ onRematch: () => (ui.onRematch ? ui.onRematch() : location.reload()), onMenu: () => (ui.onMenu ? ui.onMenu() : location.reload()) });
  return ui;
}

export { Hud, InputController };
