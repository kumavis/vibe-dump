// Brass Foundry: clockwork gun line. Emplacements, cone and line blasts.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'brass';
const st = (hp, atk, armor, move, range, radius) => ({ hp, atk, armor, move, range, radius });
const enemiesIn = (area, at) => ({ area, at, filter: 'enemy' });

const VOLLEY_AREA = { shape: 'line', length: 12, width: 1.2, tint: 'brass' };
const SPLASH_AREA = { shape: 'circle', radius: 1.8, tint: 'fire' };
const SWEEP_AREA = { shape: 'cone', angle: 60, length: 7, tint: 'brass' };
const GRAPE_AREA = { shape: 'cone', angle: 70, length: 8, tint: 'fire' };
const RAIL_AREA = { shape: 'line', length: 16, width: 1.2, tint: 'frost' };
const SHELL_AREA = { shape: 'circle', radius: 2.5, tint: 'fire' };

export const BRASS_COMMANDER = {
  id: 'brass_odessa', name: 'Forgewright Odessa', kind: 'commander', cost: 0, theme: T,
  model: 'artificer', stats: st(20, 2, 1, 5, 1, 1),
  text: 'Commander. Rivet Volley (2): deal 1 damage to enemies in a line 12 long.',
  abilities: [{
    name: 'Rivet Volley', cost: 2, text: 'Deal 1 damage to enemies in a line 12 long.',
    targets: [{ type: 'point', range: 12, area: VOLLEY_AREA }],
    effects: [{ op: 'damage', amount: 1, to: enemiesIn(VOLLEY_AREA, { chosen: 0 }) }],
  }],
};

export const BRASS_CARDS = [
  {
    id: 'brass_drone_token', name: 'Cog Drone', kind: 'unit', cost: 0, theme: T, token: true,
    model: 'drone', stats: st(1, 1, 0, 6, 1, 0.45), keywords: ['flying'],
    text: 'Token. Flying.',
  },
  {
    id: 'brass_bulwark_token', name: 'Bulwark', kind: 'emplacement', cost: 0, theme: T, token: true,
    model: 'shield_pylon', stats: st(6, 0, 1, 0, 0, 1),
    text: 'Token. Armor 1. A wall.',
  },
  {
    id: 'brass_automaton', name: 'Line Automaton', kind: 'unit', cost: 1, theme: T,
    model: 'automaton', stats: st(3, 1, 1, 5, 1, 0.65),
    text: 'Armor 1.',
  },
  {
    id: 'brass_drone_swarm', name: 'Drone Swarm', kind: 'spell', cost: 2, theme: T,
    text: 'Summon two 1/1 flying Cog Drones at a point within 10.',
    targets: [{ type: 'point', range: 10 }],
    effects: [{ op: 'summon', unit: 'brass_drone_token', at: { chosen: 0 }, count: 2 }],
  },
  {
    id: 'brass_rifleman', name: 'Brass Rifleman', kind: 'unit', cost: 2, theme: T,
    model: 'rifleman', stats: st(2, 2, 0, 5, 6, 0.55),
    text: 'Range 6.',
  },
  {
    id: 'brass_gyrocopter', name: 'Gyrocopter', kind: 'unit', cost: 3, theme: T,
    model: 'gyrocopter', stats: st(3, 2, 0, 8, 3, 0.7), keywords: ['rush', 'flying'],
    text: 'Rush. Flying. Range 3.',
  },
  {
    id: 'brass_steam_knight', name: 'Steam Knight', kind: 'unit', cost: 3, theme: T,
    model: 'steam_knight', stats: st(7, 3, 1, 5, 1, 1), keywords: ['guard'],
    text: 'Guard. Armor 1.',
  },
  {
    id: 'brass_mortar', name: 'Mortar Crew', kind: 'unit', cost: 3, theme: T,
    model: 'mortar', stats: st(3, 2, 0, 4, 9, 0.8),
    text: 'Range 9. Whenever this attacks, deal 1 damage to enemies within 1.8 of the target.',
    triggers: [{ on: 'attacks', who: 'self', effects: [{ op: 'damage', amount: 1, to: enemiesIn(SPLASH_AREA, 'eventTarget') }] }],
  },
  {
    id: 'brass_tesla_coil', name: 'Tesla Coil', kind: 'emplacement', cost: 3, theme: T,
    model: 'tesla_coil', stats: st(5, 0, 0, 0, 0, 0.7),
    text: 'Arc (0): deal 2 damage to an enemy within 5.',
    abilities: [{
      name: 'Arc', cost: 0, text: 'Deal 2 damage to an enemy within 5.',
      targets: [{ type: 'unit', range: 5, filter: 'enemy' }],
      effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }],
    }],
  },
  {
    id: 'brass_turret', name: 'Gun Turret', kind: 'emplacement', cost: 3, theme: T,
    model: 'turret', stats: st(6, 0, 1, 0, 0, 0.8),
    text: 'Armor 1. Sweep (0): deal 1 damage to enemies in a 60° cone, 7 long.',
    abilities: [{
      name: 'Sweep', cost: 0, text: 'Deal 1 damage to enemies in a 60° cone, 7 long.',
      targets: [{ type: 'point', range: 7, area: SWEEP_AREA }],
      effects: [{ op: 'damage', amount: 1, to: enemiesIn(SWEEP_AREA, { chosen: 0 }) }],
    }],
  },
  {
    id: 'brass_shield_pylon', name: 'Shield Pylon', kind: 'emplacement', cost: 2, theme: T,
    model: 'shield_pylon', stats: st(5, 0, 0, 0, 0, 0.7),
    text: 'Allies within 4 get +1 armor.',
    auras: [{ radius: 4, filter: 'ally', mods: [{ stat: 'armor', amount: 1 }] }],
  },
  {
    id: 'brass_grapeshot', name: 'Grapeshot', kind: 'spell', cost: 2, theme: T,
    text: 'Deal 2 damage to enemies in a 70° cone, 8 long, from your commander, and push them 2.',
    targets: [{ type: 'point', range: 8, area: GRAPE_AREA }],
    effects: [
      { op: 'damage', amount: 2, to: enemiesIn(GRAPE_AREA, { chosen: 0 }) },
      { op: 'push', distance: 2, from: 'source', to: enemiesIn(GRAPE_AREA, { chosen: 0 }) },
    ],
  },
  {
    id: 'brass_rail_lance', name: 'Rail Lance', kind: 'spell', cost: 3, theme: T,
    text: 'Deal 3 damage to enemies in a line 16 long from your commander.',
    targets: [{ type: 'point', range: 16, area: RAIL_AREA }],
    effects: [{ op: 'damage', amount: 3, to: enemiesIn(RAIL_AREA, { chosen: 0 }) }],
  },
  {
    id: 'brass_shell_barrage', name: 'Shell Barrage', kind: 'spell', cost: 4, theme: T,
    text: 'Deal 3 damage to enemies within 2.5 of a point within 14.',
    targets: [{ type: 'point', range: 14, area: SHELL_AREA }],
    effects: [{ op: 'damage', amount: 3, to: enemiesIn(SHELL_AREA, { chosen: 0 }) }],
  },
  {
    id: 'brass_iron_bulwark', name: 'Iron Bulwark', kind: 'spell', cost: 2, theme: T,
    text: 'Summon two 6-hp Bulwark walls (armor 1) at a point within 12.',
    targets: [{ type: 'point', range: 12 }],
    effects: [{ op: 'summon', unit: 'brass_bulwark_token', at: { chosen: 0 }, count: 2, spread: 2.05 }],
  },
];

const n = (id, k) => Array(k).fill(id);
export const BRASS_DECK = {
  id: 'brass', name: 'Brass Foundry', theme: T, commander: BRASS_COMMANDER.id,
  cards: [
    ...n('brass_automaton', 2), ...n('brass_drone_swarm', 2), ...n('brass_rifleman', 3),
    ...n('brass_gyrocopter', 2), ...n('brass_steam_knight', 2), ...n('brass_mortar', 2),
    ...n('brass_tesla_coil', 2), ...n('brass_turret', 2), ...n('brass_shield_pylon', 1),
    ...n('brass_grapeshot', 2), ...n('brass_rail_lance', 2), ...n('brass_shell_barrage', 1),
    ...n('brass_iron_bulwark', 1),
  ],
};
