// Ashen Covenant: necromancer swarm. Cheap bodies, death triggers, plague circles.
// Every `text` describes its data exactly; keep them in step when tuning.

const T = 'ashen';
const st = (hp, atk, armor, move, range, radius) => ({ hp, atk, armor, move, range, radius });
const circle = (radius, tint = 'plague') => ({ shape: 'circle', radius, tint });
const enemiesIn = (area, at) => ({ area, at, filter: 'enemy' });

const THRALL_AREA = circle(2.5);
const CLOUD_AREA = circle(3);
const ARC_AREA = { shape: 'cone', angle: 80, length: 8, tint: 'shadow' };
const SPEAR_AREA = { shape: 'line', length: 15, width: 1.4, tint: 'shadow' };
const CAULDRON_AREA = circle(4);

export const ASHEN_COMMANDER = {
  id: 'ash_morrow', name: 'Morrow, Ash-Shepherd', kind: 'commander', cost: 0, theme: T,
  model: 'necromancer', stats: st(20, 2, 1, 5, 1, 1),
  text: 'Commander. Raise Thrall (1): summon a 1/1 Thrall within 4.',
  abilities: [{
    name: 'Raise Thrall', cost: 1, text: 'Summon a 1/1 Thrall within 4.',
    targets: [{ type: 'point', range: 4 }],
    effects: [{ op: 'summon', unit: 'ash_thrall_token', at: { chosen: 0 } }],
  }],
};

export const ASHEN_CARDS = [
  {
    id: 'ash_thrall_token', name: 'Thrall', kind: 'unit', cost: 0, theme: T, token: true,
    model: 'skeleton', stats: st(1, 1, 0, 6, 1, 0.5),
    text: 'Token.',
  },
  {
    id: 'ash_rattler', name: 'Rattling Thrall', kind: 'unit', cost: 1, theme: T,
    model: 'skeleton', stats: st(2, 2, 0, 6, 1, 0.55),
    text: 'Cheap and plentiful.',
  },
  {
    id: 'ash_grave_rising', name: 'Grave Rising', kind: 'spell', cost: 2, theme: T,
    text: 'Summon three 1/1 Thralls at a point within 10.',
    targets: [{ type: 'point', range: 10 }],
    effects: [{ op: 'summon', unit: 'ash_thrall_token', at: { chosen: 0 }, count: 3 }],
  },
  {
    id: 'ash_carrion_hound', name: 'Carrion Hound', kind: 'unit', cost: 2, theme: T,
    model: 'bonehound', stats: st(3, 2, 0, 7, 1, 0.6), keywords: ['rush'],
    text: 'Rush.',
  },
  {
    id: 'ash_barrow_ghoul', name: 'Barrow Ghoul', kind: 'unit', cost: 3, theme: T,
    model: 'ghoul', stats: st(7, 2, 1, 5, 1, 0.75), keywords: ['guard'],
    text: 'Guard. Armor 1.',
  },
  {
    id: 'ash_plague_bearer', name: 'Plague Bearer', kind: 'unit', cost: 2, theme: T,
    model: 'plague_bearer', stats: st(4, 1, 0, 5, 1, 0.7),
    text: 'When this dies, deal 2 damage to enemies within 2.5 of it.',
    triggers: [{ on: 'died', who: 'self', effects: [{ op: 'damage', amount: 2, to: enemiesIn(THRALL_AREA, 'self') }] }],
  },
  {
    id: 'ash_lantern_wraith', name: 'Lantern Wraith', kind: 'unit', cost: 3, theme: T,
    model: 'wraith', stats: st(3, 2, 0, 6, 4, 0.6), keywords: ['flying'],
    text: 'Flying. Range 4.',
  },
  {
    id: 'ash_bone_colossus', name: 'Bone Colossus', kind: 'unit', cost: 5, theme: T,
    model: 'bone_colossus', stats: st(12, 4, 1, 5, 1, 1.3),
    text: 'Armor 1. Whenever another unit dies within 5, heal 2 to this.',
    triggers: [{ on: 'died', who: 'any', kind: 'unit', within: 5, effects: [{ op: 'heal', amount: 2, to: 'self' }] }],
  },
  {
    id: 'ash_grave_totem', name: 'Grave Totem', kind: 'emplacement', cost: 3, theme: T,
    model: 'grave_totem', stats: st(5, 0, 0, 0, 0, 0.7),
    text: 'Whenever an allied unit dies within 6, summon a 1/1 Thrall where it fell.',
    triggers: [{ on: 'died', who: 'ally', kind: 'unit', within: 6, effects: [{ op: 'summon', unit: 'ash_thrall_token', at: 'eventTarget' }] }],
  },
  {
    id: 'ash_plague_cauldron', name: 'Plague Cauldron', kind: 'emplacement', cost: 3, theme: T,
    model: 'plague_cauldron', stats: st(6, 0, 0, 0, 0, 0.9),
    text: 'At the start of your turn, deal 1 damage to enemies within 4. Allies within 4 get +1 atk.',
    auras: [{ radius: 4, filter: 'ally', mods: [{ stat: 'atk', amount: 1 }] }],
    triggers: [{ on: 'turnStart', who: 'self', effects: [{ op: 'damage', amount: 1, to: enemiesIn(CAULDRON_AREA, 'self') }] }],
  },
  {
    id: 'ash_pestilent_cloud', name: 'Pestilent Cloud', kind: 'spell', cost: 3, theme: T,
    text: 'Deal 2 damage to enemies within 3 of a point within 12, then burn them 1 for 2 turns.',
    targets: [{ type: 'point', range: 12, area: CLOUD_AREA }],
    effects: [
      { op: 'damage', amount: 2, to: enemiesIn(CLOUD_AREA, { chosen: 0 }) },
      { op: 'status', type: 'burn', amount: 1, turns: 2, to: enemiesIn(CLOUD_AREA, { chosen: 0 }) },
    ],
  },
  {
    id: 'ash_reaping_arc', name: 'Reaping Arc', kind: 'spell', cost: 2, theme: T,
    text: 'Deal 2 damage to enemies in an 80° cone, 8 long, from your commander.',
    targets: [{ type: 'point', range: 8, area: ARC_AREA }],
    effects: [{ op: 'damage', amount: 2, to: enemiesIn(ARC_AREA, { chosen: 0 }) }],
  },
  {
    id: 'ash_marrow_spear', name: 'Marrow Spear', kind: 'spell', cost: 3, theme: T,
    text: 'Deal 3 damage to enemies in a line 15 long from your commander.',
    targets: [{ type: 'point', range: 15, area: SPEAR_AREA }],
    effects: [{ op: 'damage', amount: 3, to: enemiesIn(SPEAR_AREA, { chosen: 0 }) }],
  },
  {
    id: 'ash_last_rites', name: 'Last Rites', kind: 'spell', cost: 1, theme: T,
    text: 'Destroy an allied unit (not your commander). Draw 2 cards.',
    targets: [{ type: 'unit', range: 30, filter: 'ally', kind: 'unit' }],
    effects: [{ op: 'destroy', to: { chosen: 0 } }, { op: 'draw', n: 2 }],
  },
];

const n = (id, k) => Array(k).fill(id);
export const ASHEN_DECK = {
  id: 'ashen', name: 'Ashen Covenant', theme: T, commander: ASHEN_COMMANDER.id,
  cards: [
    ...n('ash_rattler', 2), ...n('ash_grave_rising', 2), ...n('ash_carrion_hound', 2),
    ...n('ash_barrow_ghoul', 2), ...n('ash_plague_bearer', 2), ...n('ash_lantern_wraith', 2),
    ...n('ash_bone_colossus', 1), ...n('ash_grave_totem', 2), ...n('ash_plague_cauldron', 2),
    ...n('ash_pestilent_cloud', 2), ...n('ash_reaping_arc', 2), ...n('ash_marrow_spear', 2),
    ...n('ash_last_rites', 1),
  ],
};
