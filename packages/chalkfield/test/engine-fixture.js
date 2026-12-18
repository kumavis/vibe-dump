// Shared inline card registry + helpers for the engine tests (not a test file itself).
import assert from 'node:assert/strict';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';

const U = (stats, extra = {}) => ({ kind: 'unit', cost: 1, stats: { radius: 0.6, range: 1, move: 5, ...stats }, ...extra });
const S = (cost, targets, effects, extra = {}) => ({ kind: 'spell', cost, targets, effects, ...extra });
const enemyUnit = [{ type: 'unit', range: 40, filter: 'enemy' }];
const anyUnit = [{ type: 'unit', range: 40, filter: 'any', los: false }];
const point = [{ type: 'point', range: 40 }];
const cmd = {
  kind: 'commander', cost: 0, stats: { hp: 20, atk: 2, move: 4, range: 1, radius: 1 },
  abilities: [
    { name: 'Zap', cost: 1, oncePerTurn: true, targets: [{ ...enemyUnit[0], los: false }], effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }] },
    { name: 'Poke', cost: 0, targets: [], effects: [{ op: 'mana', n: 0 }] },
  ],
};
const circle2 = { shape: 'circle', radius: 2 };
export const CARDS = {
  cmdA: cmd, cmdB: cmd,
  grunt: U({ hp: 3, atk: 2 }),
  archer: U({ hp: 2, atk: 2, range: 6, move: 4 }, { cost: 2 }),
  sniper: U({ hp: 2, atk: 1, range: 30, move: 4 }),
  rusher: U({ hp: 2, atk: 1 }, { keywords: ['rush'] }),
  knight: U({ hp: 5, atk: 1, move: 3, radius: 0.7 }, { keywords: ['guard'] }),
  weakling: U({ hp: 1, atk: 1 }),
  pacifist: U({ hp: 3, atk: 0 }),
  bird: U({ hp: 2, atk: 1, move: 8 }, { keywords: ['flying'] }),
  sprinter: U({ hp: 2, atk: 1, move: 30 }),
  mystic: U({ hp: 2, atk: 0, move: 4 }, { keywords: ['conduit'] }),
  tough: U({ hp: 10, atk: 1, ap: 4 }),
  banner: { kind: 'emplacement', cost: 2, stats: { hp: 4, radius: 0.8 }, auras: [{ radius: 4, filter: 'ally', mods: [{ stat: 'atk', amount: 1 }] }] },
  anthem: { kind: 'emplacement', cost: 2, stats: { hp: 4, radius: 0.8 }, auras: [{ radius: null, filter: 'ally', mods: [{ stat: 'armor', amount: 1 }] }] },
  spiker: { kind: 'emplacement', cost: 2, stats: { hp: 4, atk: 3, radius: 0.8 },
    abilities: [{ name: 'Spike', cost: 0, targets: [], effects: [{ op: 'mana', n: 0 }] }] },
  bomber: U({ hp: 1, atk: 1 }, { triggers: [{ on: 'died', who: 'self', effects: [{ op: 'damage', amount: 1, to: { area: circle2, at: 'self', filter: 'all' } }] }] }),
  mourner: U({ hp: 5, atk: 0, move: 3 }, { triggers: [{ on: 'died', who: 'ally', effects: [{ op: 'mana', n: 1 }] }] }),
  thorn: U({ hp: 1000, atk: 1 }, { triggers: [{ on: 'damaged', who: 'self', effects: [{ op: 'damage', amount: 1, to: 'eventSource' }] }] }),
  fireball: S(2, [{ type: 'point', range: 40, area: circle2 }], [{ op: 'damage', amount: 3, to: { area: circle2, at: { chosen: 0 }, filter: 'enemy' } }], { vfx: 'fire' }),
  giant: U({ hp: 8, atk: 3, move: 30, radius: 1.3 }),
  slinger: U({ hp: 2, atk: 1, range: 6 }, { attackVfx: 'arcane' }),
  breath: S(1, point, [{ op: 'damage', amount: 1, to: { area: { shape: 'cone', angle: 60, length: 12 }, at: { chosen: 0 }, filter: 'all' } }]),
  lance: S(1, point, [{ op: 'damage', amount: 1, to: { area: { shape: 'line', length: 15, width: 1 }, at: { chosen: 0 }, filter: 'enemy' } }]),
  conduitLance: S(1, [{ type: 'point', range: 6, origin: 'conduit' }], [{ op: 'damage', amount: 1, to: { area: { shape: 'line', length: 8, width: 1 }, at: { chosen: 0 }, filter: 'enemy' } }]),
  shortshot: S(1, [{ type: 'point', range: 5 }], []),
  bolt: S(1, [{ type: 'unit', range: 40, filter: 'enemy' }], [{ op: 'damage', amount: 1, to: { chosen: 0 } }]),
  nuke: S(1, anyUnit, [{ op: 'destroy', to: { chosen: 0 } }]),
  unmake: S(1, [{ type: 'unit', range: 40, kind: 'artifact', los: false }], [{ op: 'destroy', to: { chosen: 0 } }]),
  shove: S(1, anyUnit, [{ op: 'push', distance: 3, to: { chosen: 0 }, from: 'source' }]),
  yank: S(1, anyUnit, [{ op: 'pull', distance: 3, to: { chosen: 0 }, from: 'source' }]),
  stun: S(1, anyUnit, [{ op: 'status', type: 'stun', turns: 1, to: { chosen: 0 } }]),
  burn: S(1, anyUnit, [{ op: 'status', type: 'burn', amount: 2, turns: 2, to: { chosen: 0 } }]),
  ward: S(1, anyUnit, [{ op: 'status', type: 'shield', amount: 3, turns: 1, to: { chosen: 0 } }]),
  rage: S(1, anyUnit, [{ op: 'buff', stat: 'atk', amount: 2, duration: 'turn', to: { chosen: 0 } }]),
  fix5: S(1, anyUnit, [{ op: 'buff', stat: 'atk', set: 5, duration: 'permanent', to: { chosen: 0 } }]),
  haste: S(1, anyUnit, [{ op: 'ap', amount: 3, to: { chosen: 0 } }]),
  double: S(1, [], [{ op: 'damage', amount: 1, to: { all: 'enemy', kind: 'unit' } }, { op: 'damage', amount: 1, to: { all: 'enemy', kind: 'unit' } }]),
  heavy: S(0, [], [{ op: 'draw', n: 1 }], { apCost: 2 }),
  study: S(1, [], [{ op: 'draw', n: 2 }]),
  raise: S(1, point, [{ op: 'summon', unit: 'weakling', at: { chosen: 0 }, count: 3 }]),
  totem: { kind: 'emplacement', cost: 1, stats: { hp: 5, radius: 0.7 },
    triggers: [{ on: 'died', who: 'ally', kind: 'unit', within: 6, effects: [{ op: 'summon', unit: 'weakling', at: 'eventTarget' }] }] },
  // requirements and target conditions
  calm: S(0, [], [], { requires: [{ type: 'commanderNotEngaged' }] }),
  vengeance: S(0, [], [], { requires: [{ type: 'allyDiedThisTurn' }] }),
  muster: S(0, [], [], { requires: [{ type: 'controls', kind: 'unit', min: 2 }] }),
  tithe: S(0, [], [], { requires: [{ type: 'wellsHeld', min: 1 }] }),
  late: S(0, [], [], { requires: [{ type: 'phase', phase: 'main2' }] }),
  mend: S(0, [{ type: 'unit', range: 40, filter: 'any', cond: 'damaged', los: false }], [{ op: 'heal', amount: 1, to: { chosen: 0 } }]),
  duel: S(0, [{ type: 'unit', range: 40, filter: 'enemy', cond: 'engaged', los: false }], []),
  rally: S(0, [{ type: 'point', range: 40, cond: { nearAllyKind: 'emplacement', within: 2 } }], []),
  // walls and artifacts
  stone: { kind: 'emplacement', cost: 0, token: true, stats: { hp: 3, radius: 0.7 }, keywords: ['blocker'] },
  wall: S(1, [{ type: 'point', range: 8 }, { type: 'point', facing: true }],
    [{ op: 'summon', unit: 'stone', at: { chosen: 0 }, count: 3, formation: 'line', toward: { chosen: 1 } }]),
  idol: { kind: 'artifact', cost: 1, stats: { radius: 0.5 },
    auras: [{ radius: 3, filter: 'ally', mods: [{ stat: 'atk', amount: 1 }] }],
    abilities: [{ name: 'Tithe', cost: 1, targets: [], effects: [{ op: 'draw', n: 1 }] }] },
};
const deck = (c) => ({ commander: c, cards: Array.from({ length: 24 }, (_, i) => ['grunt', 'archer', 'fireball', 'study'][i % 4]) });
export const REG = { getCard: (id) => CARDS[id], DECKS: { red: deck('cmdA'), blue: deck('cmdB') } };

export const game = (seed = 1) => E.createGame({ decks: ['red', 'blue'], seed, registry: REG });
export function put(s, defId, owner, x, z, ready = true) {
  const e = spawnEntity(s, newCtx(), defId, owner, { x, z });
  if (ready) e.ap = E.getStats(s, e.id).ap;
  return e;
}
export function give(s, p, defId) {
  const c = { uid: 't' + s.nextId++, defId };
  s.players[p].hand.push(c);
  return c.uid;
}
export function act(s, a) {
  const r = E.applyAction(s, a);
  assert.ok(r.ok, r.error);
  return r;
}
export const fail = (s, a) => {
  const before = JSON.stringify(s);
  const r = E.applyAction(s, a);
  assert.equal(r.ok, false, 'expected failure: ' + JSON.stringify(a));
  assert.equal(JSON.stringify(s), before, 'failed action mutated state');
  return r.error;
};
export const cast = (s, defId, targets, p = s.active) => { s.players[p].mana = 50; return act(s, { type: 'cast', cardUid: give(s, p, defId), targets }); };
export const cmdOf = (s, p) => s.entities[s.players[p].commanderId];
export const near = (a, b, eps = 0.15) => Math.abs(a - b) <= eps;
export const toCombat = (s) => { while (s.phase !== 'combat') act(s, { type: 'nextPhase' }); };
export { E };
