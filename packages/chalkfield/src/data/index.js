// Card registry. Shape expected by the engine: { getCard(id), DECKS }.
// `import * as data from './data/index.js'; setRegistry(data)` or setRegistry(data.registry).
import { ASHEN_COMMANDER, ASHEN_CARDS, ASHEN_DECK } from './cards-ashen.js';
import { BRASS_COMMANDER, BRASS_CARDS, BRASS_DECK } from './cards-brass.js';
import { THORNWILD_COMMANDER, THORNWILD_CARDS, THORNWILD_DECK } from './cards-thornwild.js';
import { STORMGLASS_COMMANDER, STORMGLASS_CARDS, STORMGLASS_DECK } from './cards-stormglass.js';

// id -> def, commanders and tokens included.
export const ALL_CARDS = Object.freeze(Object.fromEntries([
  ASHEN_COMMANDER, ...ASHEN_CARDS, BRASS_COMMANDER, ...BRASS_CARDS,
  THORNWILD_COMMANDER, ...THORNWILD_CARDS, STORMGLASS_COMMANDER, ...STORMGLASS_CARDS,
].map((c) => [c.id, c])));

// deckId -> { id, name, theme, commander: defId, cards: defId[24], blurb, color }
// `blurb` (one line) and `color` (CSS colour hint) are for the deck picker.
export const DECKS = Object.freeze({ ashen: ASHEN_DECK, brass: BRASS_DECK, thornwild: THORNWILD_DECK, stormglass: STORMGLASS_DECK });

// [{ id, name, blurb, color, commanderName }] in display order, for the UI.
export const listDecks = () => Object.values(DECKS).map(({ id, name, blurb, color, commander }) =>
  ({ id, name, blurb, color, commanderName: ALL_CARDS[commander].name }));

export function getCard(id) {
  return ALL_CARDS[id] || null;
}

export const registry = { getCard, DECKS };
