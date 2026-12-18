// Game state creation. State is plain JSON; field reference:
//
// state = {
//   schema,             // SCHEMA_VERSION the state was created under
//   turn,               // 1-based, increments every player-turn (turn 1 = player 0)
//   active: 0|1, phase: 'draw'|'main1'|'combat'|'main2'|'end'|'over',
//   winner: null|0|1, rngState: uint32, nextId,   // nextId feeds card uids, entity ids/ages, stack ids
//   controllers: ['human','ai'], log: [event...] (last RULES.logMax events),
//   stack: [item...]    // always empty between actions
//   players: [{ deckId, mana, income, hand:[{uid,defId}], library:[...], discard:[...], commanderId,
//     turnsTaken,       // own turns started so far (ownTurnIndex of the current/next one)
//     fatigue,          // last fatigue damage dealt (next empty-library draw deals fatigue+1)
//     lostThisTurn }],  // own entities that died during the current turn (allyDiedThisTurn)
//   entities: { [id]: Entity }, dead: { [id]: Entity }   // dead keeps snapshots for died triggers / UI
//   map,                // map id (see maps.js); wells/obstacles/commander spots are copied from it
//   wells: [{ id, type:'mana'|'archive', x, z, radius, owner: null|0|1 }],
//   obstacles: [{ id, shape:'circle', prop, x, z, radius, rot } | { id, shape:'wall', prop, x1, z1, x2, z2, thickness }],
// }
// Entity = { id:'e<n>', owner, defId, kind:'commander'|'unit'|'emplacement'|'artifact', x, z, radius,
//   hp,                  // current hp (null for artifacts: they cannot be damaged, only destroyed)
//   maxHp,               // cached effective maxHp; hp moves with it when auras/buffs change it
//   born,                // age stamp (= numeric part of id); lower = older
//   ap,                  // action points left this turn (refilled at the owner's turn start)
//   usedAbilities:[abilityIndex...],   // used this turn (only matters for oncePerTurn)
//   destroyed?,          // artifacts only: set by `destroy`
//   statuses:[{ type:'stun'|'burn'|'shield', amount, turns, since /*turn applied*/ }],
//   mods:[{ stat, amount, set?, keyword?, duration:'turn'|'permanent', sourceId, stamp /*nextId clock when applied*/ }],
//   cardUid, cardOwner,  // card the entity came from (goes to cardOwner's discard on death), null for tokens
//   lastHitBy }          // entity id of last damage source (eventSource of 'died')
// Stack item = { sid, kind:'cast'|'ability'|'trigger', controller, sourceId, originId?, defId, index?, cardUid?, targets, event? }
import { RULES, SCHEMA_VERSION } from './config.js';
import { getMap, DEFAULT_MAP } from './maps.js';
import { seedFrom, shuffle } from './rng.js';
import { getRegistry, setRegistry } from './registry.js';
import { newCtx, spawnEntity, drawCards } from './core.js';
import { startTurn } from './turn.js';

export function createGame(opts = {}) {
  if (opts.registry) setRegistry(opts.registry);
  const reg = getRegistry();
  const decks = opts.decks || ['ashen', 'brass'];
  const map = getMap(opts.map ?? DEFAULT_MAP);
  if (!map) throw new Error('chalkfield: unknown map ' + opts.map);
  const state = {
    schema: SCHEMA_VERSION, seed: opts.seed ?? 1,
    turn: 0, active: 0, phase: 'setup', winner: null,
    rngState: seedFrom(opts.seed ?? 1), nextId: 1,
    controllers: opts.controllers || ['human', 'ai'],
    log: [], stack: [], players: [], entities: {}, dead: {},
    map: map.id,
    wells: map.wells.map((w) => ({ ...w, owner: null })),
    obstacles: map.obstacles.map((o) => ({ ...o })),
  };
  const ctx = newCtx();
  decks.forEach((deckId) => {
    const deck = reg.DECKS[deckId];
    if (!deck) throw new Error('chalkfield: unknown deck ' + deckId);
    const library = shuffle(state, deck.cards.map((defId) => ({ uid: 'c' + state.nextId++, defId })));
    state.players.push({ deckId, mana: 0, income: 0, hand: [], library, discard: [], commanderId: null, turnsTaken: 0, fatigue: 0, lostThisTurn: 0 });
  });
  decks.forEach((deckId, p) => {
    const e = spawnEntity(state, ctx, reg.DECKS[deckId].commander, p, map.commanders[p], { kind: 'commander' });
    state.players[p].commanderId = e.id;
  });
  ctx.pending.length = 0; // commanders entering do not fire 'summoned'
  for (const p of [0, 1]) drawCards(state, ctx, p, RULES.openingHand);
  startTurn(state, ctx, 0);
  return state;
}
