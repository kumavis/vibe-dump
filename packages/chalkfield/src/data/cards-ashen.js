// Ashen Covenant: necromancer swarm. Cheap bodies, sacrifice, death payoffs, plague circles.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'ashen';
const st = (hp, atk, armor, move, range, radius, ap = 2) => ({ hp, atk, armor, move, range, radius, ap });
const circle = (radius, tint = 'plague') => ({ shape: 'circle', radius, tint });
const inArea = (area, at, filter = 'enemy') => ({ area, at, filter });

const CLOUD_AREA = circle(3);
const CAULDRON_AREA = circle(4);
const CENSER_AREA = circle(4, 'shadow');
const HOWL_AREA = { shape: 'cone', angle: 90, length: 7, tint: 'shadow' };
const SPEAR_AREA = { shape: 'line', length: 12, width: 1.4, tint: 'shadow' };

export const ASHEN_COMMANDER = {
  id: 'ash_morrow', name: 'Morrow, Ash-Shepherd', kind: 'commander', cost: 0, theme: T,
  model: 'necromancer', stats: st(16, 2, 1, 5, 1, 1, 3), vfx: 'plague', attackVfx: 'plague',
  text: 'Commander, 3 AP. Raise Thrall (1 mana, 1 AP): summon a 1/1 Thrall within 4 spans, once per turn. '
    + 'Reap (0 mana, 1 AP): destroy one of your units within 6 spans, gain 1 mana and draw a card, once per turn.',
  abilities: [
    {
      name: 'Raise Thrall', cost: 1, ap: 1, oncePerTurn: true, vfx: 'bone', text: 'Summon a 1/1 Thrall within 4 spans. Once per turn.',
      targets: [{ type: 'point', range: 4 }],
      effects: [{ op: 'summon', unit: 'ash_thrall_token', at: { chosen: 0 } }],
    },
    {
      name: 'Reap', cost: 0, ap: 1, oncePerTurn: true, vfx: 'plague', text: 'Destroy one of your units within 6 spans, gain 1 mana and draw a card. Once per turn.',
      targets: [{ type: 'unit', range: 6, filter: 'ally', kind: 'unit', los: false }],
      effects: [{ op: 'destroy', to: { chosen: 0 } }, { op: 'mana', n: 1 }, { op: 'draw', n: 1 }],
    },
  ],
};

export const ASHEN_CARDS = [
  // ---- tokens
  {
    id: 'ash_thrall_token', name: 'Thrall', kind: 'unit', cost: 0, theme: T, token: true,
    model: 'skeleton', stats: st(1, 1, 0, 5, 1, 0.5), vfx: 'bone', attackVfx: 'bone',
    text: 'Token.',
  },
  {
    id: 'ash_bone_wall_token', name: 'Bone Wall', kind: 'emplacement', cost: 0, theme: T, token: true,
    model: 'bone_wall', stats: st(3, 0, 0, 0, 0, 0.6), keywords: ['blocker'], vfx: 'bone',
    text: 'Token. Blocker: blocks movement and line of sight.',
  },
  // ---- units
  {
    id: 'ash_bonewarden', name: 'Bonewarden', kind: 'unit', cost: 1, theme: T,
    model: 'skeleton', stats: st(3, 1, 0, 4, 1, 0.6), keywords: ['guard'], vfx: 'bone', attackVfx: 'blade',
    text: 'Guard.',
  },
  {
    id: 'ash_carrion_hound', name: 'Carrion Hound', kind: 'unit', cost: 2, theme: T,
    model: 'bonehound', stats: st(4, 3, 0, 6, 1, 0.6), keywords: ['rush'], vfx: 'bone', attackVfx: 'bone',
    text: 'Rush.',
  },
  {
    id: 'ash_acolyte', name: 'Ash Acolyte', kind: 'unit', cost: 2, theme: T,
    model: 'conduit_acolyte', stats: st(4, 1, 0, 5, 1, 0.6), keywords: ['conduit'], vfx: 'plague', attackVfx: 'plague',
    text: 'Conduit: spells that say "from a conduit" can be cast from this.',
  },
  {
    id: 'ash_lantern_wraith', name: 'Lantern Wraith', kind: 'unit', cost: 3, theme: T,
    model: 'wraith', stats: st(4, 2, 0, 6, 4, 0.6), keywords: ['flying'], vfx: 'arcane', attackVfx: 'arcane',
    text: 'Flying. Range 4.',
  },
  {
    id: 'ash_bone_colossus', name: 'Bone Colossus', kind: 'unit', cost: 5, theme: T,
    model: 'bone_colossus', stats: st(12, 4, 1, 4, 1, 1.3), vfx: 'bone', attackVfx: 'bone',
    text: 'Armor 1. Whenever another unit dies within 5 spans, heal 2 to this.',
    triggers: [{ on: 'died', who: 'any', kind: 'unit', within: 5, vfx: 'heal', effects: [{ op: 'heal', amount: 2, to: 'self' }] }],
  },
  // ---- emplacements
  {
    id: 'ash_grave_totem', name: 'Grave Totem', kind: 'emplacement', cost: 3, theme: T,
    model: 'grave_totem', stats: st(5, 0, 0, 0, 0, 0.7), vfx: 'bone',
    text: 'Whenever one of your units dies within 6 spans, summon a 1/1 Thrall where it fell.',
    triggers: [{ on: 'died', who: 'ally', kind: 'unit', within: 6, effects: [{ op: 'summon', unit: 'ash_thrall_token', at: 'eventTarget' }] }],
  },
  {
    id: 'ash_plague_cauldron', name: 'Plague Cauldron', kind: 'emplacement', cost: 3, theme: T,
    model: 'plague_cauldron', stats: st(6, 0, 0, 0, 0, 0.9), vfx: 'plague',
    text: 'At the start of your turn, deal 1 damage to enemies within 4 spans. Your units within 4 spans get +1 atk.',
    auras: [{ radius: 4, filter: 'ally', mods: [{ stat: 'atk', amount: 1 }] }],
    triggers: [{ on: 'turnStart', who: 'self', effects: [{ op: 'damage', amount: 1, to: inArea(CAULDRON_AREA, 'self') }] }],
  },
  // ---- wall
  {
    id: 'ash_bone_palisade', name: 'Bone Palisade', kind: 'spell', cost: 1, theme: T, vfx: 'bone',
    text: 'Raise a wall of 4 three-hp Bone Wall segments (blockers) at a point within 8 spans, facing a second point.',
    targets: [{ type: 'point', range: 8 }, { type: 'point', facing: true }],
    effects: [{ op: 'summon', unit: 'ash_bone_wall_token', at: { chosen: 0 }, count: 4, formation: 'line', toward: { chosen: 1 } }],
  },
  // ---- artifacts
  {
    id: 'ash_bone_reliquary', name: 'Bone Reliquary', kind: 'artifact', cost: 3, theme: T,
    model: 'relic_obelisk', stats: { radius: 0.6 }, vfx: 'bone',
    text: 'Artifact. At the start of your turn, summon a 1/1 Thrall next to this. '
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    triggers: [{ on: 'turnStart', who: 'self', effects: [{ op: 'summon', unit: 'ash_thrall_token', at: 'self' }] }],
  },
  {
    id: 'ash_grave_censer', name: 'Grave Censer', kind: 'artifact', cost: 2, theme: T,
    model: 'relic_censer', stats: { radius: 0.6 }, vfx: 'arcane',
    text: "Artifact. At the start of your opponent's turn, their units within 4 spans of this lose 1 AP. "
      + 'Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.',
    triggers: [{ on: 'turnStart', who: 'enemy', effects: [{ op: 'ap', amount: -1, to: inArea(CENSER_AREA, 'self') }] }],
  },
  // ---- spells
  {
    id: 'ash_pestilent_cloud', name: 'Pestilent Cloud', kind: 'spell', cost: 3, theme: T, vfx: 'plague',
    text: 'From your commander or a conduit: deal 2 damage to enemies within 3 spans of a point within 10 spans, then burn them 1 for 2 turns.',
    targets: [{ type: 'point', range: 10, origin: 'conduit', area: CLOUD_AREA }],
    effects: [
      { op: 'damage', amount: 2, to: inArea(CLOUD_AREA, { chosen: 0 }) },
      { op: 'status', type: 'burn', amount: 1, turns: 2, to: inArea(CLOUD_AREA, { chosen: 0 }) },
    ],
  },
  {
    id: 'ash_grave_howl', name: 'Grave Howl', kind: 'spell', cost: 2, theme: T, vfx: 'arcane',
    requires: [{ type: 'allyDiedThisTurn' }],
    text: 'Needs one of your units to have died this turn. From your commander or a conduit, a 90° cone 7 spans long: '
      + 'deal 2 damage to enemies in it and give your units in it +1 AP.',
    targets: [{ type: 'point', range: 8, origin: 'conduit', area: HOWL_AREA }],
    effects: [
      { op: 'damage', amount: 2, to: inArea(HOWL_AREA, { chosen: 0 }) },
      { op: 'ap', amount: 1, to: inArea(HOWL_AREA, { chosen: 0 }, 'ally') },
    ],
  },
  {
    id: 'ash_wither', name: 'Wither', kind: 'spell', cost: 2, theme: T, vfx: 'plague',
    text: 'Deal 3 damage to a damaged enemy unit within 10 spans that your commander can see.',
    targets: [{ type: 'unit', range: 10, filter: 'enemy', kind: 'unit', cond: 'damaged' }],
    effects: [{ op: 'damage', amount: 3, to: { chosen: 0 } }],
  },
  {
    id: 'ash_marrow_spear', name: 'Marrow Spear', kind: 'spell', cost: 5, apCost: 2, theme: T, vfx: 'bone',
    requires: [{ type: 'wellsHeld', min: 2 }],
    text: 'Needs 2 wells held. Costs your commander 2 AP. Deal 4 damage to enemies in a line 12 spans long from your commander.',
    targets: [{ type: 'point', range: 12, area: SPEAR_AREA }],
    effects: [{ op: 'damage', amount: 4, to: inArea(SPEAR_AREA, { chosen: 0 }) }],
  },
];

const n = (id, k) => Array(k).fill(id);
export const ASHEN_DECK = {
  id: 'ashen', name: 'Ashen Covenant', theme: T, commander: ASHEN_COMMANDER.id,
  blurb: 'Necromancer swarm, death triggers, plague circles',
  color: '#76a83a',
  cards: [
    ...n('ash_bonewarden', 4), ...n('ash_carrion_hound', 2), ...n('ash_acolyte', 2),
    ...n('ash_lantern_wraith', 2), ...n('ash_bone_colossus', 1), ...n('ash_grave_totem', 1),
    ...n('ash_plague_cauldron', 2), ...n('ash_bone_palisade', 1), ...n('ash_bone_reliquary', 1),
    ...n('ash_grave_censer', 1), ...n('ash_pestilent_cloud', 2), ...n('ash_grave_howl', 2),
    ...n('ash_wither', 2), ...n('ash_marrow_spear', 1),
  ],
};
