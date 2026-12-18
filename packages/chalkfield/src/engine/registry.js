// Card registry injection. The engine never imports src/data statically.
// A registry is { getCard(id) -> def, DECKS: { [deckId]: { commander, cards } } };
// `import * as data from '../data/index.js'; setRegistry(data)` works as-is.

let REG = null;

export function setRegistry(registry) {
  if (!registry || typeof registry.getCard !== 'function' || !registry.DECKS) {
    throw new Error('chalkfield: registry must provide getCard(id) and DECKS');
  }
  REG = registry;
}

export function getRegistry() {
  if (!REG) throw new Error('chalkfield: no card registry - call setRegistry(registry) or pass opts.registry');
  return REG;
}

export function getDef(id) {
  const def = getRegistry().getCard(id);
  if (!def) throw new Error('chalkfield: unknown card ' + id);
  return def;
}
