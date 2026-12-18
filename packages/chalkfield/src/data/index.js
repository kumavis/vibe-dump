// Card registry. Shape expected by the engine: { getCard(id), DECKS }.
// `import * as data from './data/index.js'; setRegistry(data)` or setRegistry(data.registry).
import { ASHEN_COMMANDER, ASHEN_CARDS, ASHEN_DECK } from './cards-ashen.js';
import { BRASS_COMMANDER, BRASS_CARDS, BRASS_DECK } from './cards-brass.js';

// id -> def, commanders and tokens included.
export const ALL_CARDS = Object.freeze(Object.fromEntries(
  [ASHEN_COMMANDER, ...ASHEN_CARDS, BRASS_COMMANDER, ...BRASS_CARDS].map((c) => [c.id, c]),
));

// deckId -> { id, name, theme, commander: defId, cards: defId[24] }
export const DECKS = Object.freeze({ ashen: ASHEN_DECK, brass: BRASS_DECK });

export function getCard(id) {
  return ALL_CARDS[id] || null;
}

export const registry = { getCard, DECKS };
