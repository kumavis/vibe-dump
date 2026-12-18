// Stormglass Conclave: storm and tide. Displacement (push/pull into collisions), teleports, flyers,
// line bolts and chain lightning, fragile glass constructs, payoffs for casting several spells a turn.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'stormglass';
const st = (hp, atk, armor, move, range, radius, ap = 2) => ({ hp, atk, armor, move, range, radius, ap });
const inArea = (area, at, filter = 'enemy') => ({ area, at, filter });

const SQUALL_AREA = { shape: 'line', length: 9, width: 1.4 };
const GUST_AREA = { shape: 'cone', angle: 90, length: 6 };
const MAEL_AREA = { shape: 'circle', radius: 3 };
const VANE_AREA = { shape: 'circle', radius: 3 };
const SHATTER_AREA = { shape: 'circle', radius: 2, vfx: 'arcane' };
const PYLON_RADIUS = 3;

export const STORMGLASS_COMMANDER = {
  id: 'storm_saelis', name: 'Saelis, Storm-Reader', kind: 'commander', cost: 0, theme: T,
  model: 'stormcaller', stats: st(16, 2, 1, 5, 1, 1, 3), vfx: 'lightning', attackVfx: 'lightning',
  text: 'Commander, 3 AP. Channel (0 mana, 1 AP): gain 1 mana, once per turn. '
    + 'Squall (2 mana, 1 AP): deal 1 damage to enemies in a line 9 spans long and push them 2 spans away from your commander, once per turn.',
  abilities: [
    {
      name: 'Channel', cost: 0, ap: 1, oncePerTurn: true, vfx: 'lightning', text: 'Gain 1 mana. Once per turn.',
      targets: [],
      effects: [{ op: 'mana', n: 1 }],
    },
    {
      name: 'Squall', cost: 2, ap: 1, oncePerTurn: true, vfx: 'wind',
      text: 'Deal 1 damage to enemies in a line 9 spans long and push them 2 spans away from your commander. Once per turn.',
      targets: [{ type: 'point', range: 9, area: SQUALL_AREA }],
      effects: [
        { op: 'damage', amount: 1, to: inArea(SQUALL_AREA, { chosen: 0 }) },
        { op: 'push', distance: 2, from: 'self', to: inArea(SQUALL_AREA, { chosen: 0 }) },
      ],
    },
  ],
};

export const STORMGLASS_CARDS = [
  // ---- tokens
  {
    id: 'storm_glass_wall_token', name: 'Glass Pane', kind: 'emplacement', cost: 0, theme: T, token: true,
    model: 'glass_wall', stats: st(2, 0, 0, 0, 0, 0.7), keywords: ['blocker'], vfx: 'arcane',
    text: 'Token. Blocker: blocks movement and line of sight. When this dies, deal 1 damage to enemies within 2 spans of it.',
    triggers: [{ on: 'died', who: 'self', vfx: 'arcane', effects: [{ op: 'damage', amount: 1, to: inArea(SHATTER_AREA, 'self') }] }],
  },
  // ---- units
  {
    id: 'storm_glass_golem', name: 'Glass Golem', kind: 'unit', cost: 1, theme: T,
    model: 'glass_golem', stats: st(3, 2, 0, 4, 1, 0.65), keywords: ['guard'], vfx: 'arcane', attackVfx: 'blade',
    text: 'Guard. When this dies, deal 1 damage to enemies within 2 spans of it.',
    triggers: [{ on: 'died', who: 'self', vfx: 'arcane', effects: [{ op: 'damage', amount: 1, to: inArea(SHATTER_AREA, 'self') }] }],
  },
  {
    id: 'storm_gale_sprite', name: 'Gale Sprite', kind: 'unit', cost: 2, theme: T,
    model: 'gale_sprite', stats: st(3, 2, 0, 8, 3, 0.45), keywords: ['flying'], vfx: 'wind', attackVfx: 'wind',
    text: 'Flying. Range 3.',
  },
  {
    id: 'storm_tide_adept', name: 'Tide Adept', kind: 'unit', cost: 2, theme: T,
    model: 'tide_adept', stats: st(4, 1, 0, 5, 1, 0.55), keywords: ['conduit'], vfx: 'water', attackVfx: 'water',
    text: 'Conduit: spells that say "from a conduit" can be cast from this. Whenever you cast a spell, this gets +1 AP.',
    triggers: [{ on: 'cast', who: 'ally', cardKind: 'spell', vfx: 'water', effects: [{ op: 'ap', amount: 1, to: 'self' }] }],
  },
  {
    id: 'storm_harpooner', name: 'Harpooner', kind: 'unit', cost: 3, theme: T,
    model: 'harpooner', stats: st(5, 2, 0, 4, 5, 0.6), vfx: 'water', attackVfx: 'water',
    text: 'Range 5. Harpoon (0 mana, 1 AP): pull an enemy unit within 6 spans that this can see 3 spans toward this, once per turn.',
    abilities: [{
      name: 'Harpoon', cost: 0, ap: 1, oncePerTurn: true, vfx: 'water',
      text: 'Pull an enemy unit within 6 spans that this can see 3 spans toward this. Once per turn.',
      targets: [{ type: 'unit', range: 6, filter: 'enemy', kind: 'unit' }],
      effects: [{ op: 'pull', distance: 3, from: 'self', to: { chosen: 0 } }],
    }],
  },
  {
    id: 'storm_wave_knight', name: 'Wave Knight', kind: 'unit', cost: 4, theme: T,
    model: 'wave_knight', stats: st(6, 3, 1, 5, 1, 0.9), keywords: ['rush'], vfx: 'water', attackVfx: 'water',
    text: 'Rush. Armor 1. Whenever this attacks, push its target 2 spans away from this.',
    triggers: [{ on: 'attacks', who: 'self', vfx: 'water', effects: [{ op: 'push', distance: 2, from: 'self', to: 'eventTarget' }] }],
  },
  // ---- emplacements
  {
    id: 'storm_lightning_rod', name: 'Lightning Rod', kind: 'emplacement', cost: 2, theme: T,
    model: 'lightning_rod', stats: st(4, 0, 0, 0, 0, 0.6), vfx: 'lightning',
    text: 'Whenever you cast a spell, deal 1 damage to the nearest enemy within 5 spans of this.',
    triggers: [{ on: 'cast', who: 'ally', cardKind: 'spell', vfx: 'lightning',
      effects: [{ op: 'damage', amount: 1, to: { chain: 1, from: 'self', range: 5, filter: 'enemy' } }] }],
  },
  {
    id: 'storm_mist_pylon', name: 'Mist Pylon', kind: 'emplacement', cost: 3, theme: T,
    model: 'mist_pylon', stats: st(5, 0, 0, 0, 0, 0.7), vfx: 'water',
    text: 'Your units within 3 spans of this get +1 armor.',
    auras: [{ radius: PYLON_RADIUS, filter: 'ally', mods: [{ stat: 'armor', amount: 1 }] }],
  },
  // ---- wall
  {
    id: 'storm_glass_wall', name: 'Glass Wall', kind: 'spell', cost: 1, theme: T, vfx: 'arcane',
    text: 'Raise a wall of 3 two-hp Glass Panes (blockers that deal 1 damage to enemies within 2 spans when they break) at a point within 8 spans, facing a second point.',
    targets: [{ type: 'point', range: 8 }, { type: 'point', facing: true }],
    effects: [{ op: 'summon', unit: 'storm_glass_wall_token', at: { chosen: 0 }, count: 3, formation: 'line', toward: { chosen: 1 } }],
  },
  // ---- artifacts
  {
    id: 'storm_tide_orb', name: 'Tide Orb', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_tideorb', stats: { radius: 0.6 }, vfx: 'water',
    text: 'Artifact. Undertow (1 mana): pull an enemy within 7 spans that this can see 3 spans toward this, once per turn. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    abilities: [{
      name: 'Undertow', cost: 1, oncePerTurn: true, vfx: 'water',
      text: 'Pull an enemy within 7 spans that this can see 3 spans toward this. Once per turn.',
      targets: [{ type: 'unit', range: 7, filter: 'enemy' }],
      effects: [{ op: 'pull', distance: 3, from: 'self', to: { chosen: 0 } }],
    }],
  },
  {
    id: 'storm_vane', name: 'Storm Vane', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_stormvane', stats: { radius: 0.6 }, vfx: 'wind',
    text: 'Artifact. At the start of your turn, push enemies within 3 spans of this 2 spans away from it. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    triggers: [{ on: 'turnStart', who: 'self', vfx: 'wind', effects: [{ op: 'push', distance: 2, from: 'self', to: inArea(VANE_AREA, 'self') }] }],
  },
  // ---- spells
  {
    id: 'storm_chain_lightning', name: 'Chain Lightning', kind: 'spell', cost: 2, theme: T, vfx: 'lightning',
    text: 'From your commander or a conduit: deal 2 damage to an enemy within 10 spans that it can see, then to up to 2 more enemies, each within 3 spans of the last one hit.',
    targets: [{ type: 'unit', range: 10, filter: 'enemy', origin: 'conduit' }],
    effects: [{ op: 'damage', amount: 2, to: { chain: 3, from: { chosen: 0 }, range: 3, filter: 'enemy' } }],
  },
  {
    id: 'storm_gust', name: 'Gust', kind: 'spell', cost: 1, theme: T, vfx: 'wind',
    text: 'A 90° cone 6 spans long from your commander: deal 1 damage to enemies in it and push them 3 spans away from your commander (1 more damage per full span a collision cuts short).',
    targets: [{ type: 'point', range: 8, area: GUST_AREA }],
    effects: [
      { op: 'damage', amount: 1, to: inArea(GUST_AREA, { chosen: 0 }) },
      { op: 'push', distance: 3, from: 'source', to: inArea(GUST_AREA, { chosen: 0 }) },
    ],
  },
  {
    id: 'storm_mistwalk', name: 'Mistwalk', kind: 'spell', cost: 1, theme: T, vfx: 'water',
    text: 'Teleport one of your units within 10 spans that has not moved this turn to a point within 10 spans of your commander, and give it +1 AP.',
    targets: [
      { type: 'unit', range: 10, filter: 'ally', kind: 'unit', los: false, cond: 'notMoved' },
      { type: 'point', range: 10 },
    ],
    effects: [{ op: 'teleport', to: { chosen: 0 }, at: { chosen: 1 } }, { op: 'ap', amount: 1, to: { chosen: 0 } }],
  },
  {
    id: 'storm_maelstrom', name: 'Maelstrom', kind: 'spell', cost: 5, apCost: 2, theme: T, vfx: 'water',
    requires: [{ type: 'wellsHeld', min: 2 }],
    text: 'Needs 2 wells held. Costs your commander 2 AP. Deal 3 damage to enemies within 3 spans of a point within 12 spans, then pull them 2 spans toward that point.',
    targets: [{ type: 'point', range: 12, area: MAEL_AREA }],
    effects: [
      { op: 'damage', amount: 3, to: inArea(MAEL_AREA, { chosen: 0 }) },
      { op: 'pull', distance: 2, from: { chosen: 0 }, to: inArea(MAEL_AREA, { chosen: 0 }) },
    ],
  },
];

const n = (id, k) => Array(k).fill(id);
export const STORMGLASS_DECK = {
  id: 'stormglass', name: 'Stormglass Conclave', theme: T, commander: STORMGLASS_COMMANDER.id,
  blurb: 'Storm and tide: pushes, pulls, teleports, chain lightning, spell chains',
  color: '#2f8fd0',
  cards: [
    ...n('storm_glass_golem', 4), ...n('storm_gale_sprite', 2), ...n('storm_tide_adept', 2), ...n('storm_harpooner', 2),
    ...n('storm_wave_knight', 2), ...n('storm_lightning_rod', 2), ...n('storm_mist_pylon', 1), ...n('storm_glass_wall', 1),
    ...n('storm_tide_orb', 1), ...n('storm_vane', 1), ...n('storm_chain_lightning', 2), ...n('storm_gust', 2),
    ...n('storm_mistwalk', 1), ...n('storm_maelstrom', 1),
  ],
};
