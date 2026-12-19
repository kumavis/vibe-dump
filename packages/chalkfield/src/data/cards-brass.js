// Brass Foundry: clockwork gun line. Emplacements, artifacts, AP engines, cone and line blasts.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'brass';
const st = (hp, atk, armor, move, range, radius, ap = 2) => ({ hp, atk, armor, move, range, radius, ap });
const inArea = (area, at, filter = 'enemy') => ({ area, at, filter });

const VOLLEY_AREA = { shape: 'line', length: 10, width: 1.2, tint: 'brass' };
const SWEEP_AREA = { shape: 'cone', angle: 60, length: 7, tint: 'brass' };
const GRAPE_AREA = { shape: 'cone', angle: 70, length: 7, tint: 'fire' };
const SHELL_AREA = { shape: 'circle', radius: 2.5, tint: 'fire' };
const DYNAMO_AREA = { shape: 'circle', radius: 3, tint: 'frost' };
const RAIL_AREA = { shape: 'line', length: 12, width: 1.2, tint: 'frost' };

export const BRASS_COMMANDER = {
  id: 'brass_odessa', name: 'Forgewright Odessa', kind: 'commander', cost: 0, theme: T,
  model: 'artificer', stats: st(16, 2, 1, 5, 1, 1, 3), vfx: 'steam', attackVfx: 'blade',
  text: 'Commander, 3 AP. Rivet Volley (2 mana, 1 AP): deal 1 damage to enemies in a line 10 spans long, once per turn. '
    + 'Wind-Up (1 mana, 1 AP): give one of your units within 6 spans +1 AP. '
    + 'Requisition (2 mana, 1 AP): draw a card, once per turn.',
  abilities: [
    {
      name: 'Rivet Volley', cost: 2, ap: 1, oncePerTurn: true, vfx: 'shell', text: 'Deal 1 damage to enemies in a line 10 spans long. Once per turn.',
      targets: [{ type: 'point', range: 10, area: VOLLEY_AREA }],
      effects: [{ op: 'damage', amount: 1, to: inArea(VOLLEY_AREA, { chosen: 0 }) }],
    },
    {
      name: 'Wind-Up', cost: 1, ap: 1, vfx: 'steam', text: 'Give one of your units within 6 spans +1 AP.',
      targets: [{ type: 'unit', range: 6, filter: 'ally', kind: 'unit', los: false }],
      effects: [{ op: 'ap', amount: 1, to: { chosen: 0 } }],
    },
    {
      name: 'Requisition', cost: 2, ap: 1, oncePerTurn: true, vfx: 'steam', text: 'Draw a card. Once per turn.',
      targets: [],
      effects: [{ op: 'draw', n: 1 }],
    },
  ],
};

export const BRASS_CARDS = [
  // ---- tokens
  {
    id: 'brass_barricade_token', name: 'Riveted Plate', kind: 'emplacement', cost: 0, theme: T, token: true,
    model: 'brass_barricade', stats: st(6, 0, 1, 0, 0, 0.8), keywords: ['blocker'], vfx: 'steam',
    text: 'Token. Armor 1. Blocker: blocks movement and line of sight.',
  },
  // ---- units
  {
    id: 'brass_automaton', name: 'Line Automaton', kind: 'unit', cost: 1, theme: T,
    model: 'automaton', stats: st(4, 1, 1, 4, 1, 0.65), keywords: ['guard'], vfx: 'steam', attackVfx: 'blade',
    text: 'Guard. Armor 1.',
  },
  {
    id: 'brass_rifleman', name: 'Brass Rifleman', kind: 'unit', cost: 2, theme: T,
    model: 'rifleman', stats: st(3, 2, 0, 5, 6, 0.55), vfx: 'shell', attackVfx: 'shell',
    text: 'Range 6.',
  },
  {
    id: 'brass_signal_drone', name: 'Signal Drone', kind: 'unit', cost: 2, theme: T,
    model: 'signal_drone', stats: st(3, 1, 0, 7, 1, 0.5), keywords: ['flying', 'conduit'], vfx: 'lightning', attackVfx: 'lightning',
    text: 'Flying. Conduit: spells that say "from a conduit" can be cast from this.',
  },
  {
    id: 'brass_gyrocopter', name: 'Gyrocopter', kind: 'unit', cost: 3, theme: T,
    model: 'gyrocopter', stats: st(4, 1, 0, 7, 3, 0.7), keywords: ['rush', 'flying'], vfx: 'steam', attackVfx: 'shell',
    text: 'Rush. Flying. Range 3.',
  },
  {
    id: 'brass_steam_knight', name: 'Steam Knight', kind: 'unit', cost: 4, theme: T,
    model: 'steam_knight', stats: st(7, 3, 1, 4, 1, 1), keywords: ['guard'], vfx: 'steam', attackVfx: 'blade',
    text: 'Guard. Armor 1.',
  },
  // ---- emplacements
  {
    id: 'brass_tesla_coil', name: 'Tesla Coil', kind: 'emplacement', cost: 3, theme: T,
    model: 'tesla_coil', stats: st(5, 0, 0, 0, 0, 0.7), vfx: 'lightning',
    text: 'Arc (1 mana, 1 AP): deal 2 damage to an enemy within 5 spans that this can see, once per turn.',
    abilities: [{
      name: 'Arc', cost: 1, ap: 1, oncePerTurn: true, vfx: 'lightning', text: 'Deal 2 damage to an enemy within 5 spans that this can see. Once per turn.',
      targets: [{ type: 'unit', range: 5, filter: 'enemy' }],
      effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }],
    }],
  },
  {
    id: 'brass_turret', name: 'Gun Turret', kind: 'emplacement', cost: 3, theme: T,
    model: 'turret', stats: st(6, 0, 1, 0, 0, 0.8), vfx: 'shell',
    text: 'Armor 1. Sweep (0 mana, 1 AP): deal 1 damage to enemies in a 60° cone 7 spans long, once per turn.',
    abilities: [{
      name: 'Sweep', cost: 0, ap: 1, oncePerTurn: true, vfx: 'shell', text: 'Deal 1 damage to enemies in a 60° cone 7 spans long. Once per turn.',
      targets: [{ type: 'point', range: 7, area: SWEEP_AREA }],
      effects: [{ op: 'damage', amount: 1, to: inArea(SWEEP_AREA, { chosen: 0 }) }],
    }],
  },
  // ---- wall
  {
    id: 'brass_riveted_barricade', name: 'Riveted Barricade', kind: 'spell', cost: 2, theme: T, vfx: 'steam',
    text: 'Raise a wall of 3 six-hp Riveted Plates (armor 1, blockers) at a point within 8 spans, facing a second point.',
    targets: [{ type: 'point', range: 8 }, { type: 'point', facing: true }],
    effects: [{ op: 'summon', unit: 'brass_barricade_token', at: { chosen: 0 }, count: 3, formation: 'line', toward: { chosen: 1 } }],
  },
  // ---- artifacts
  {
    id: 'brass_spark_dynamo', name: 'Spark Dynamo', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_dynamo', stats: { radius: 0.6 }, vfx: 'lightning',
    text: 'Artifact. At the start of your turn, your units within 3 spans of this gain +1 AP. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    triggers: [{ on: 'turnStart', who: 'self', effects: [{ op: 'ap', amount: 1, to: inArea(DYNAMO_AREA, 'self', 'ally') }] }],
  },
  {
    id: 'brass_range_lens', name: 'Range Lens', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_lens', stats: { radius: 0.6 }, vfx: 'arcane',
    text: 'Artifact. Sight (1 mana): deal 2 damage to an engaged enemy within 8 spans that this can see, once per turn. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    abilities: [{
      name: 'Sight', cost: 1, oncePerTurn: true, vfx: 'arcane', text: 'Deal 2 damage to an engaged enemy within 8 spans that this can see. Once per turn.',
      targets: [{ type: 'unit', range: 8, filter: 'enemy', cond: 'engaged' }],
      effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }],
    }],
  },
  // ---- spells
  {
    id: 'brass_grapeshot', name: 'Grapeshot', kind: 'spell', cost: 2, theme: T, vfx: 'shell',
    text: 'From your commander or a conduit, a 70° cone 7 spans long: deal 2 damage to enemies in it and push them 2 spans away from your commander.',
    targets: [{ type: 'point', range: 8, origin: 'conduit', area: GRAPE_AREA }],
    effects: [
      { op: 'damage', amount: 2, to: inArea(GRAPE_AREA, { chosen: 0 }) },
      { op: 'push', distance: 2, from: 'source', to: inArea(GRAPE_AREA, { chosen: 0 }) },
    ],
  },
  {
    id: 'brass_shell_barrage', name: 'Shell Barrage', kind: 'spell', cost: 4, apCost: 1, theme: T, vfx: 'fire',
    text: 'Costs your commander 1 AP. Indirect fire, no line of sight needed: deal 3 damage to enemies within 2.5 spans of a point within 12 spans.',
    targets: [{ type: 'point', range: 12, area: SHELL_AREA }],
    effects: [{ op: 'damage', amount: 3, to: inArea(SHELL_AREA, { chosen: 0 }) }],
  },
  {
    id: 'brass_overclock', name: 'Overclock', kind: 'spell', cost: 1, theme: T, vfx: 'steam',
    requires: [{ type: 'controls', kind: 'emplacement', min: 1 }],
    text: 'Needs an emplacement of yours on the field. Give one of your units within 10 spans +2 AP.',
    targets: [{ type: 'unit', range: 10, filter: 'ally', kind: 'unit', los: false }],
    effects: [{ op: 'ap', amount: 2, to: { chosen: 0 } }],
  },
  {
    id: 'brass_rail_lance', name: 'Rail Lance', kind: 'spell', cost: 5, apCost: 2, theme: T, vfx: 'lightning',
    requires: [{ type: 'wellsHeld', min: 2 }],
    text: 'Needs 2 wells held. Costs your commander 2 AP. Deal 3 damage to enemies in a line 12 spans long from your commander and stun them for 1 turn.',
    targets: [{ type: 'point', range: 12, area: RAIL_AREA }],
    effects: [
      { op: 'damage', amount: 3, to: inArea(RAIL_AREA, { chosen: 0 }) },
      { op: 'status', type: 'stun', turns: 1, to: inArea(RAIL_AREA, { chosen: 0 }) },
    ],
  },
];

const n = (id, k) => Array(k).fill(id);
export const BRASS_DECK = {
  id: 'brass', name: 'Brass Foundry', theme: T, commander: BRASS_COMMANDER.id,
  blurb: 'Clockwork gun line, emplacements, cone and line blasts',
  color: '#c99a3e',
  cards: [
    ...n('brass_automaton', 3), ...n('brass_rifleman', 3), ...n('brass_signal_drone', 2),
    ...n('brass_gyrocopter', 2), ...n('brass_steam_knight', 2), ...n('brass_tesla_coil', 2),
    ...n('brass_turret', 1), ...n('brass_riveted_barricade', 1), ...n('brass_spark_dynamo', 1),
    ...n('brass_range_lens', 1), ...n('brass_grapeshot', 2), ...n('brass_shell_barrage', 2),
    ...n('brass_overclock', 1), ...n('brass_rail_lance', 1),
  ],
};
