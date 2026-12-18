// UI entry point for the integrator.
//
//   const ui = createGameUI({ root, view, engine, getCard, dispatch, isHumanTurn, onRematch? });
//   ui.update(state);            // call after createGame and after every applied action (human or AI)
//
// - root: an empty element; it becomes a full-viewport overlay (class cf-hud, see style.css).
// - view: the BoardView (its canvas receives clicks/hover; view.pick/setHighlights/busy/fastForward).
// - engine: the engine module namespace (import * as engine from '../engine/index.js').
// - getCard(defId) -> card def.
// - dispatch(action) -> Promise<{ok, error?}>: apply the action, play its events, refresh (ui.update).
//   The UI awaits it and re-reads the (mutated) state afterwards, so calling ui.update inside is optional.
// - isHumanTurn(state) -> bool: input is locked when false.
// - onRematch(): called by the game-over overlay (can also be assigned later: ui.onRematch = fn).
import { Hud } from './Hud.js';
import { InputController } from './InputController.js';

export function createGameUI({ root, view, engine, getCard, dispatch, isHumanTurn, onRematch }) {
  const isHuman = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
  const hud = new Hud(root, { engine, getCard: getCard || engine.getDef, isHumanTurn: isHuman });
  let state = null;
  const ui = {
    hud,
    input: null,
    onRematch,
    get state() { return state; },
    update(s) {
      state = s;
      hud.update(s);
      ui.input.setState(s);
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
  hud.on({ onRematch: () => (ui.onRematch ? ui.onRematch() : location.reload()) });
  return ui;
}

export { Hud, InputController };
