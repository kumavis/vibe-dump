// All rules tunables and the fixed board layout. Pure data.

// Field spans x in [-halfX, halfX], z in [-halfZ, halfZ]. Player 0 deploys at -x.
export const FIELD = { halfX: 24, halfZ: 16 };

// Bump on any change to doc shape, rules or card data that would change a replay.
export const SCHEMA_VERSION = 3;

export const RULES = {
  baseIncome: 3,       // base mana on a player's first turn ...
  incomeEvery: 2,      // ... +1 every this many own turns ...
  incomeCap: 6,        // ... up to this (wells come on top)
  perWell: 1,          // extra mana per `mana` well held at turn start
  archiveDraw: 1,      // extra cards drawn at turn start by the `archive` well holder
  handMax: 7,          // extra draws are burned to discard
  openingHand: 4,
  drawPerTurn: 1,      // player 0 skips it on turn 1
  ap: 2,               // default action points (stats.ap overrides)
  commanderAp: 3,
  apOverflow: 2,       // AP may exceed max by this much within a turn (ap grants)
  moveAp: 1, attackAp: 1, abilityAp: 1, engagedMoveAp: 1,
  // Where a placed card (unit/emplacement/artifact) may go, by card kind (`def.deploy` overrides):
  // 'line'   = anywhere at or behind the owner's commander line (the constant-x line through the
  //            commander's centre, full table width): player 0 x <= cmd.x, player 1 x >= cmd.x;
  // 'radius' = within deployRange of the commander in any direction.
  deploy: { unit: 'line', emplacement: 'line', artifact: 'radius' },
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

export const COMMANDER_POS = [{ x: -20, z: 0 }, { x: 20, z: 0 }];

// Three wells on the centre line (mirror-symmetric between the players).
// `mana` wells add income; the centre `archive` well draws its holder a card.
export const WELLS = [
  { id: 'w0', type: 'archive', x: 0, z: 0, radius: 2.5 },
  { id: 'w1', type: 'mana', x: 0, z: -11, radius: 2.5 },
  { id: 'w2', type: 'mana', x: 0, z: 11, radius: 2.5 },
];

// Set-dressing props (static circles). Mirror-symmetric across x = 0, all at
// |x| <= 10.5 so they stay clear of both commanders' start and of the wells.
// `prop` keys for the view: 'siegeTower' | 'barricade' | 'ballista'.
export const OBSTACLES = [
  { id: 'o0', prop: 'siegeTower', x: 0, z: -5.5, radius: 2.0, rot: 0 },
  { id: 'o1', prop: 'barricade', x: -9, z: -4, radius: 1.5, rot: 0.4 },
  { id: 'o2', prop: 'barricade', x: 9, z: -4, radius: 1.5, rot: -0.4 },
  { id: 'o3', prop: 'ballista', x: -7, z: 8, radius: 1.3, rot: 0 },
  { id: 'o4', prop: 'ballista', x: 7, z: 8, radius: 1.3, rot: Math.PI },
];
