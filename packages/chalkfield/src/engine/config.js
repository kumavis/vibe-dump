// All rules tunables. Pure data.

// Field spans x in [-halfX, halfX], z in [-halfZ, halfZ]. Player 0 deploys at -x.
export const FIELD = { halfX: 24, halfZ: 16 };

// Bump on any change to doc shape, rules or card data that would change a replay.
export const SCHEMA_VERSION = 9;   // 9: deploy ring round commander/conduits, gyrocopter atk 1; 8: twin_keeps archives outside the front wall; 7: twin_keeps wells moved into the keeps; 6: lanes map; 4: maps + walls (v2); 5: melee/engagement/capture blocked by walls

export const RULES = {
  baseIncome: 3,       // base mana on a player's first turn ...
  incomeEvery: 2,      // ... +1 every this many own turns ...
  incomeCap: 6,        // ... up to this (wells come on top)
  perWell: 1,          // extra mana per `mana` well held at turn start
  archiveDraw: 1,      // extra cards drawn at turn start by the `archive` well holder
  handMax: 7,          // extra draws are burned to discard
  openingHand: 4,
  drawPerTurn: 1,      // player 0 skips it on turn 1
  openingMana: [0, 1], // extra mana on each seat's first turn: going second gets +1 (seat 0 won ~57% without it)
  ap: 2,               // default action points (stats.ap overrides)
  commanderAp: 3,
  apOverflow: 2,       // AP may exceed max by this much within a turn (ap grants)
  moveAp: 1, attackAp: 1, abilityAp: 1, engagedMoveAp: 1,
  // Where a placed card (unit/emplacement/artifact) may go, by card kind (`def.deploy` overrides):
  // 'line'   = anywhere at or behind the owner's commander line (the constant-x line through the
  //            commander's centre, full table width): player 0 x <= cmd.x, player 1 x >= cmd.x;
  // 'radius' = within deployRange of the commander in any direction.
  deploy: { unit: 'line', emplacement: 'line', artifact: 'radius' },
  deployRing: 3,       // 'line' deploy also allows this close (centre distance minus its radius) to the commander or a conduit
  deployRange: 8,      // 'radius' deploy: centre distance minus commander radius
  meleeRange: 1.5,     // attacker range <= this takes strike-back; engagement distance (edge)
  guardRadius: 3,      // edge distance between a guard and the unit it protects
  captureRadius: 2.5,  // artifact capture radius (default; def.captureRadius overrides)
  summonRings: 1,      // a blocked summon may shift at most this many rings (~2r) from its point
  stackCap: 200,       // max stack resolutions per applyAction
  logMax: 300,         // state.log keeps the last N events
  defaultRadius: 0.8,
  defaultRange: 1,
  eps: 1e-6,
};

// Board layouts (commanders, wells, obstacles) live in maps.js.
