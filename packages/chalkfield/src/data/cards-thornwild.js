// Thornwild Pact: beasts and growth. Big bodies, healing groves, roots that hold units in place,
// pulls into a waiting line, thorns that hurt attackers, payoffs for units that hold their ground.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'thornwild';
const st = (hp, atk, armor, move, range, radius, ap = 2) => ({ hp, atk, armor, move, range, radius, ap });
const inArea = (area, at, filter = 'enemy', more = {}) => ({ area, at, filter, ...more });
const root = (to) => ({ op: 'status', type: 'root', turns: 1, to });

const ROOTS_AREA = { shape: 'circle', radius: 2.5 };
const CALL_AREA = { shape: 'cone', angle: 90, length: 7 };
const WRATH_AREA = { shape: 'line', length: 12, width: 1.6 };
const TRAP_AREA = { shape: 'circle', radius: 3 };
const GROVE_AREA = { shape: 'circle', radius: 4, vfx: 'heal' };
const TREANT_AREA = { shape: 'circle', radius: 3, vfx: 'heal' };
const SPORE_AREA = { shape: 'circle', radius: 3, vfx: 'heal' };
const SEED_AREA = { shape: 'circle', radius: 3, vfx: 'heal' };

export const THORNWILD_COMMANDER = {
  id: 'thorn_wenna', name: 'Wenna Deeproot', kind: 'commander', cost: 0, theme: T,
  model: 'druid', stats: st(17, 2, 1, 5, 1, 1, 3), vfx: 'thorn', attackVfx: 'thorn',
  text: 'Commander, 3 AP. Bloodsap (0 mana, 1 AP): deal 2 damage to one of your units within 6 spans and gain 2 mana, once per turn. '
    + 'Entangle (1 mana, 1 AP): root an enemy within 6 spans that your commander can see for 1 turn (it cannot move).',
  abilities: [
    {
      name: 'Bloodsap', cost: 0, ap: 1, oncePerTurn: true, vfx: 'thorn',
      text: 'Deal 2 damage to one of your units within 6 spans and gain 2 mana. Once per turn.',
      targets: [{ type: 'unit', range: 6, filter: 'ally', kind: 'unit', los: false }],
      effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }, { op: 'mana', n: 2 }],
    },
    {
      name: 'Entangle', cost: 1, ap: 1, vfx: 'thorn',
      text: 'Root an enemy within 6 spans that your commander can see for 1 turn (it cannot move).',
      targets: [{ type: 'unit', range: 6, filter: 'enemy' }],
      effects: [root({ chosen: 0 })],
    },
  ],
};

export const THORNWILD_CARDS = [
  // ---- tokens
  {
    id: 'thorn_wall_token', name: 'Thorn Wall', kind: 'emplacement', cost: 0, theme: T, token: true,
    model: 'thorn_wall', stats: st(3, 0, 0, 0, 0, 0.6), keywords: ['blocker'], vfx: 'thorn',
    text: 'Token. Blocker: blocks movement and line of sight. Whenever this is attacked, deal 1 damage to the attacker.',
    triggers: [{ on: 'attacked', who: 'self', vfx: 'thorn', effects: [{ op: 'damage', amount: 1, to: 'eventSource' }] }],
  },
  // ---- units
  {
    id: 'thorn_sporeling', name: 'Sporeling', kind: 'unit', cost: 1, theme: T,
    model: 'sporeling', stats: st(4, 1, 0, 4, 1, 0.55), keywords: ['guard'], vfx: 'heal', attackVfx: 'plague',
    text: 'Guard. When this dies, heal 2 to your units within 3 spans of it.',
    triggers: [{ on: 'died', who: 'self', vfx: 'heal', effects: [{ op: 'heal', amount: 2, to: inArea(SPORE_AREA, 'self', 'ally') }] }],
  },
  {
    id: 'thorn_grey_wolf', name: 'Grey Wolf', kind: 'unit', cost: 2, theme: T,
    model: 'wolf', stats: st(4, 3, 0, 7, 1, 0.6), keywords: ['rush'], vfx: 'blade', attackVfx: 'blade',
    text: 'Rush.',
  },
  {
    id: 'thorn_dryad', name: 'Briar Dryad', kind: 'unit', cost: 2, theme: T,
    model: 'dryad', stats: st(4, 2, 0, 5, 4, 0.55), keywords: ['conduit'], vfx: 'thorn', attackVfx: 'thorn',
    text: 'Range 4. Conduit: spells that say "from a conduit" can be cast from this.',
  },
  {
    id: 'thorn_hawk', name: 'Ridge Hawk', kind: 'unit', cost: 2, theme: T,
    model: 'hawk', stats: st(3, 2, 0, 8, 1, 0.5), keywords: ['flying'], vfx: 'wind', attackVfx: 'blade',
    text: 'Flying.',
  },
  {
    id: 'thorn_elder_stag', name: 'Elder Stag', kind: 'unit', cost: 4, theme: T,
    model: 'stag', stats: st(8, 3, 0, 6, 1, 0.9), vfx: 'thorn', attackVfx: 'blade',
    text: 'Whenever this attacks, root its target for 1 turn (it cannot move).',
    triggers: [{ on: 'attacks', who: 'self', vfx: 'thorn', effects: [root('eventTarget')] }],
  },
  {
    id: 'thorn_old_treant', name: 'Old Treant', kind: 'unit', cost: 5, theme: T,
    model: 'treant', stats: st(13, 4, 1, 3, 1, 1.1), keywords: ['guard'], vfx: 'thorn', attackVfx: 'thorn',
    text: 'Guard. Armor 1. At the end of your turn, if this did not move this turn, heal 2 to your units within 3 spans of it (this included).',
    triggers: [{ on: 'turnEnd', who: 'self', cond: 'notMoved', vfx: 'heal',
      effects: [{ op: 'heal', amount: 2, to: inArea(TREANT_AREA, 'self', 'ally', { kind: 'unit' }) }] }],
  },
  // ---- emplacements
  {
    id: 'thorn_grove_heart', name: 'Grove Heart', kind: 'emplacement', cost: 3, theme: T,
    model: 'grove_heart', stats: st(7, 0, 0, 0, 0, 0.9), vfx: 'heal',
    text: 'At the end of your turn, heal 3 to your units and commander within 4 spans of this that did not move this turn.',
    triggers: [{ on: 'turnEnd', who: 'self', vfx: 'heal',
      effects: [{ op: 'heal', amount: 3, to: inArea(GROVE_AREA, 'self', 'ally', { cond: 'notMoved' }) }] }],
  },
  {
    id: 'thorn_briar_trap', name: 'Briar Trap', kind: 'emplacement', cost: 2, theme: T,
    model: 'briar_trap', stats: st(4, 0, 0, 0, 0, 0.6), vfx: 'thorn',
    text: 'At the end of your turn, deal 1 damage to enemies within 3 spans of this and root them for 1 turn (they cannot move).',
    triggers: [{ on: 'turnEnd', who: 'self', vfx: 'thorn', effects: [
      { op: 'damage', amount: 1, to: inArea(TRAP_AREA, 'self') }, root(inArea(TRAP_AREA, 'self')),
    ] }],
  },
  // ---- wall
  {
    id: 'thorn_hedge', name: 'Thornhedge', kind: 'spell', cost: 2, theme: T, vfx: 'thorn',
    text: 'Raise a wall of 4 three-hp Thorn Wall segments (blockers that deal 1 damage to whatever attacks them) at a point within 8 spans, facing a second point.',
    targets: [{ type: 'point', range: 8 }, { type: 'point', facing: true }],
    effects: [{ op: 'summon', unit: 'thorn_wall_token', at: { chosen: 0 }, count: 4, formation: 'line', toward: { chosen: 1 } }],
  },
  // ---- artifacts
  {
    id: 'thorn_seedstone', name: 'Seedstone', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_seedstone', stats: { radius: 0.6 }, vfx: 'heal',
    text: 'Artifact. At the start of your turn, your units within 3 spans of this get +1 max hp for good. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    triggers: [{ on: 'turnStart', who: 'self', vfx: 'heal',
      effects: [{ op: 'buff', stat: 'hp', amount: 1, duration: 'permanent', to: inArea(SEED_AREA, 'self', 'ally', { kind: 'unit' }) }] }],
  },
  {
    id: 'thorn_moonwell', name: 'Moonwell', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_moonwell', stats: { radius: 0.7 }, vfx: 'heal',
    text: 'Artifact. Moonlight (1 mana): heal 3 to a damaged ally within 6 spans of this, once per turn. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    abilities: [{
      name: 'Moonlight', cost: 1, oncePerTurn: true, vfx: 'heal', text: 'Heal 3 to a damaged ally within 6 spans of this. Once per turn.',
      targets: [{ type: 'unit', range: 6, filter: 'ally', cond: 'damaged', los: false }],
      effects: [{ op: 'heal', amount: 3, to: { chosen: 0 } }],
    }],
  },
  // ---- spells
  {
    id: 'thorn_grasping_roots', name: 'Grasping Roots', kind: 'spell', cost: 2, theme: T, vfx: 'thorn',
    text: 'From your commander or a conduit: deal 2 damage to enemies within 2.5 spans of a point within 10 spans and root them for 1 turn (they cannot move).',
    targets: [{ type: 'point', range: 10, origin: 'conduit', area: ROOTS_AREA }],
    effects: [{ op: 'damage', amount: 2, to: inArea(ROOTS_AREA, { chosen: 0 }) }, root(inArea(ROOTS_AREA, { chosen: 0 }))],
  },
  {
    id: 'thorn_call_wild', name: 'Call of the Wild', kind: 'spell', cost: 2, theme: T, vfx: 'wind',
    text: 'A 90° cone 7 spans long from your commander: deal 1 damage to enemies in it and pull them 2 spans toward your commander, and give your units in it +1 AP.',
    targets: [{ type: 'point', range: 8, area: CALL_AREA }],
    effects: [
      { op: 'damage', amount: 1, to: inArea(CALL_AREA, { chosen: 0 }) },
      { op: 'pull', distance: 2, from: 'source', to: inArea(CALL_AREA, { chosen: 0 }) },
      { op: 'ap', amount: 1, to: inArea(CALL_AREA, { chosen: 0 }, 'ally') },
    ],
  },
  {
    id: 'thorn_wrath', name: 'Wrath of Thorns', kind: 'spell', cost: 5, apCost: 2, theme: T, vfx: 'thorn',
    requires: [{ type: 'wellsHeld', min: 2 }],
    text: 'Needs 2 wells held. Costs your commander 2 AP. Deal 3 damage to enemies in a line 12 spans long from your commander and root them for 1 turn.',
    targets: [{ type: 'point', range: 12, area: WRATH_AREA }],
    effects: [{ op: 'damage', amount: 3, to: inArea(WRATH_AREA, { chosen: 0 }) }, root(inArea(WRATH_AREA, { chosen: 0 }))],
  },
];

const n = (id, k) => Array(k).fill(id);
export const THORNWILD_DECK = {
  id: 'thornwild', name: 'Thornwild Pact', theme: T, commander: THORNWILD_COMMANDER.id,
  blurb: 'Beasts and growth: big bodies, healing groves, roots and pulls',
  color: '#4f8a22',
  cards: [
    ...n('thorn_sporeling', 3), ...n('thorn_grey_wolf', 3), ...n('thorn_dryad', 2), ...n('thorn_hawk', 2),
    ...n('thorn_elder_stag', 2), ...n('thorn_old_treant', 1), ...n('thorn_grove_heart', 2), ...n('thorn_briar_trap', 1),
    ...n('thorn_hedge', 1), ...n('thorn_seedstone', 1), ...n('thorn_moonwell', 1), ...n('thorn_grasping_roots', 2),
    ...n('thorn_call_wild', 2), ...n('thorn_wrath', 1),
  ],
};
