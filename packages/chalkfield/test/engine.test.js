import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';

// ---- tiny inline fixture registry ----
const U = (stats, extra = {}) => ({ kind: 'unit', cost: 1, stats: { radius: 0.6, range: 1, move: 5, ...stats }, ...extra });
const S = (cost, targets, effects) => ({ kind: 'spell', cost, targets, effects });
const enemyUnit = [{ type: 'unit', range: 40, filter: 'enemy' }];
const anyUnit = [{ type: 'unit', range: 40, filter: 'any' }];
const point = [{ type: 'point', range: 40 }];
const cmd = {
  kind: 'commander', cost: 0, stats: { hp: 20, atk: 2, move: 4, range: 1, radius: 1 },
  abilities: [{ name: 'Zap', cost: 1, targets: enemyUnit, effects: [{ op: 'damage', amount: 2, to: { chosen: 0 } }] }],
};
const CARDS = {
  cmdA: cmd, cmdB: cmd,
  grunt: U({ hp: 3, atk: 2 }),
  archer: U({ hp: 2, atk: 2, range: 6, move: 4 }, { cost: 2 }),
  rusher: U({ hp: 2, atk: 1 }, { keywords: ['rush'] }),
  knight: U({ hp: 5, atk: 1, move: 3, radius: 0.7 }, { keywords: ['guard'] }),
  weakling: U({ hp: 1, atk: 1 }),
  banner: { kind: 'emplacement', cost: 2, stats: { hp: 4, radius: 0.8 }, auras: [{ radius: 4, filter: 'ally', mods: [{ stat: 'atk', amount: 1 }] }] },
  bomber: U({ hp: 1, atk: 1 }, { triggers: [{ on: 'died', who: 'self', effects: [{ op: 'damage', amount: 1, to: { area: { shape: 'circle', radius: 3 }, at: 'self', filter: 'all' } }] }] }),
  mourner: U({ hp: 5, atk: 0, move: 3 }, { triggers: [{ on: 'died', who: 'ally', effects: [{ op: 'mana', n: 1 }] }] }),
  thorn: U({ hp: 1000, atk: 1 }, { triggers: [{ on: 'damaged', who: 'self', effects: [{ op: 'damage', amount: 1, to: 'eventSource' }] }] }),
  fireball: S(2, [{ type: 'point', range: 40, area: { shape: 'circle', radius: 2 } }], [{ op: 'damage', amount: 3, to: { area: { shape: 'circle', radius: 2 }, at: { chosen: 0 }, filter: 'enemy' } }]),
  breath: S(1, point, [{ op: 'damage', amount: 1, to: { area: { shape: 'cone', angle: 60, length: 12 }, at: { chosen: 0 }, filter: 'all' } }]),
  lance: S(1, point, [{ op: 'damage', amount: 1, to: { area: { shape: 'line', length: 15, width: 1 }, at: { chosen: 0 }, filter: 'enemy' } }]),
  shortshot: S(1, [{ type: 'point', range: 5 }], []),
  nuke: S(1, anyUnit, [{ op: 'destroy', to: { chosen: 0 } }]),
  shove: S(1, anyUnit, [{ op: 'push', distance: 3, to: { chosen: 0 }, from: 'source' }]),
  yank: S(1, anyUnit, [{ op: 'pull', distance: 3, to: { chosen: 0 }, from: 'source' }]),
  stun: S(1, anyUnit, [{ op: 'status', type: 'stun', turns: 1, to: { chosen: 0 } }]),
  burn: S(1, anyUnit, [{ op: 'status', type: 'burn', amount: 2, turns: 2, to: { chosen: 0 } }]),
  ward: S(1, anyUnit, [{ op: 'status', type: 'shield', amount: 3, turns: 1, to: { chosen: 0 } }]),
  rage: S(1, anyUnit, [{ op: 'buff', stat: 'atk', amount: 2, duration: 'turn', to: { chosen: 0 } }]),
  study: S(1, [], [{ op: 'draw', n: 2 }]),
  raise: S(1, point, [{ op: 'summon', unit: 'weakling', at: { chosen: 0 }, count: 3 }]),
  totem: { kind: 'emplacement', cost: 1, stats: { hp: 5, radius: 0.7 },
    triggers: [{ on: 'died', who: 'ally', kind: 'unit', within: 6, effects: [{ op: 'summon', unit: 'weakling', at: 'eventTarget' }] }] },
};
const deck = (c) => ({ commander: c, cards: Array.from({ length: 24 }, (_, i) => ['grunt', 'archer', 'fireball', 'study'][i % 4]) });
const REG = { getCard: (id) => CARDS[id], DECKS: { red: deck('cmdA'), blue: deck('cmdB') } };

const game = (seed = 1) => E.createGame({ decks: ['red', 'blue'], seed, registry: REG });
function put(s, defId, owner, x, z, ready = true) {
  const e = spawnEntity(s, newCtx(), defId, owner, { x, z });
  if (ready) e.summoningSick = false;
  return e;
}
function give(s, p, defId) {
  const c = { uid: 't' + s.nextId++, defId };
  s.players[p].hand.push(c);
  return c.uid;
}
function act(s, a) {
  const r = E.applyAction(s, a);
  assert.ok(r.ok, r.error);
  return r;
}
const cast = (s, defId, targets, p = s.active) => { s.players[p].mana = 50; return act(s, { type: 'cast', cardUid: give(s, p, defId), targets }); };
const cmdOf = (s, p) => s.entities[s.players[p].commanderId];
const near = (a, b, eps = 0.15) => Math.abs(a - b) <= eps;

// ---- tests ----
test('createGame: setup, turn 1 in main1 with mana paid, deterministic', () => {
  const s = game(7);
  assert.equal(s.turn, 1); assert.equal(s.active, 0); assert.equal(s.phase, 'main1');
  assert.equal(s.players[0].mana, 3);
  assert.equal(s.players[0].hand.length, 5); assert.equal(s.players[1].hand.length, 4);
  assert.equal(s.players[0].library.length, 19); assert.equal(s.players[1].library.length, 20);
  assert.equal(cmdOf(s, 0).x, -20); assert.equal(cmdOf(s, 1).x, 20);
  assert.equal(s.wells.length, 3); assert.ok(s.obstacles.length >= 4);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'state is JSON-serialisable');
  assert.deepEqual(game(7).players[0].library, s.players[0].library);
  // obstacles stay out of both deploy zones
  for (const o of s.obstacles) for (const p of [0, 1]) assert.ok(E.dist(o, cmdOf(s, p)) - o.radius > E.RULES.deployRange + 1);
});

test('summon: placement within deploy range, mana paid, summoning sick', () => {
  const s = game();
  const uid = give(s, 0, 'grunt');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -5, z: 0 }), false, 'too far');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -19.5, z: 0 }), false, 'overlaps commander');
  const r = act(s, { type: 'cast', cardUid: uid, targets: [{ x: -15, z: 2 }] });
  const e = Object.values(s.entities).find((x) => x.defId === 'grunt');
  assert.ok(e && e.summoningSick && e.hp === 3);
  assert.equal(s.players[0].mana, 2);
  assert.ok(!s.players[0].hand.some((c) => c.uid === uid));
  assert.ok(r.events.some((ev) => ev.type === 'entitySpawned'));
  act(s, { type: 'nextPhase' });
  assert.equal(E.getMoveInfo(s, e.id).canMove, false);
  assert.equal(E.applyAction(s, { type: 'move', unitId: e.id, to: { x: -13, z: 2 } }).ok, false);
});

test('summon op spreads tokens onto free ground', () => {
  const s = game();
  cast(s, 'raise', [{ x: 12, z: 2 }]);
  const toks = Object.values(s.entities).filter((e) => e.defId === 'weakling');
  assert.equal(toks.length, 3);
  for (const a of toks) for (const b of toks) if (a !== b) assert.ok(E.dist(a, b) >= 1.19);
});

test('spell circle AoE hits enemies in radius only; spell range measured from commander', () => {
  const s = game();
  const e1 = put(s, 'grunt', 1, 10, 2), e2 = put(s, 'grunt', 1, 11, 3.5), far = put(s, 'grunt', 1, 15, 2);
  const ally = put(s, 'grunt', 0, 10.5, 0.5);
  const r = cast(s, 'fireball', [{ x: 10.3, z: 2.3 }]);
  assert.ok(!s.entities[e1.id] && !s.entities[e2.id], 'both enemies die');
  assert.equal(s.entities[far.id].hp, 3); assert.equal(s.entities[ally.id].hp, 3);
  assert.ok(r.events.some((ev) => ev.type === 'areaEffect' && ev.shape === 'circle'));
  const uid = give(s, 0, 'shortshot');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -15, z: 0 }), true);
  assert.equal(E.isValidTarget(s, uid, 0, { x: -10, z: 0 }), false);
});

test('cone aims from the commander, excludes the caster, filter all hits allies', () => {
  const s = game();
  const inA = put(s, 'grunt', 1, -12, 0), ally = put(s, 'grunt', 0, -14, 1);
  const wide = put(s, 'grunt', 1, -12, 9), farE = put(s, 'grunt', 1, -5, 0);
  cast(s, 'breath', [{ x: -10, z: 0 }]);
  assert.equal(s.entities[inA.id].hp, 2); assert.equal(s.entities[ally.id].hp, 2);
  assert.equal(s.entities[wide.id].hp, 3); assert.equal(s.entities[farE.id].hp, 3);
  assert.equal(cmdOf(s, 0).hp, 20);
  assert.deepEqual(E.previewArea(s, { shape: 'cone', angle: 60, length: 12 }, cmdOf(s, 0), { x: -10, z: 0 }).sort(),
    [cmdOf(s, 0).id, inA.id, ally.id].sort());
});

test('line hits a narrow strip', () => {
  const s = game();
  const hit = put(s, 'grunt', 1, -10, 0.9), miss = put(s, 'grunt', 1, -10, 2.5), beyond = put(s, 'grunt', 1, -3, 0);
  cast(s, 'lance', [{ x: 0, z: 0 }]);
  assert.equal(s.entities[hit.id].hp, 2);
  assert.equal(s.entities[miss.id].hp, 3); assert.equal(s.entities[beyond.id].hp, 3);
});

test('aura buffs allies in radius only', () => {
  const s = game();
  const b = put(s, 'banner', 0, -14, 3);
  const inR = put(s, 'grunt', 0, -12, 3), outR = put(s, 'grunt', 0, -14, 12), foe = put(s, 'grunt', 1, -13, 5);
  assert.equal(E.getStats(s, inR.id).atk, 3);
  assert.equal(E.getStats(s, outR.id).atk, 2);
  assert.equal(E.getStats(s, foe.id).atk, 2);
  assert.equal(E.getStats(s, b.id).atk, 0, 'aura excludes its source');
});

test('death trigger chain resolves by age, nested triggers on top', () => {
  const s = game();
  const B = put(s, 'bomber', 0, 12, 2);
  const M1 = put(s, 'mourner', 0, -14, 10), M2 = put(s, 'mourner', 0, -14, 12);
  const W = put(s, 'weakling', 0, 13.5, 2);
  s.players[0].mana = 50;
  const r = act(s, { type: 'cast', cardUid: give(s, 0, 'nuke'), targets: [{ id: B.id }] });
  const order = r.events.filter((e) => e.type === 'stackResolved' && e.kind === 'trigger').map((e) => e.sourceId);
  assert.deepEqual(order, [B.id, M1.id, M2.id, M1.id, M2.id]);
  assert.ok(!s.entities[W.id]);
  assert.equal(s.players[0].mana, 49 + 4);
  assert.equal(s.stack.length, 0);
});

test('stack cap stops infinite trigger loops', () => {
  const s = game();
  const a = put(s, 'thorn', 0, 10, 2), b = put(s, 'thorn', 1, 11.3, 2);
  act(s, { type: 'nextPhase' });
  const r = act(s, { type: 'attack', unitId: a.id, targetId: b.id });
  assert.ok(r.events.some((e) => e.type === 'stackCapped'));
  assert.equal(r.events.filter((e) => e.type === 'stackResolved').length, E.RULES.stackCap);
  assert.equal(s.stack.length, 0);
});

test('push and pull stop at blockers', () => {
  const s = game();
  const t = put(s, 'grunt', 1, -14, 0);
  put(s, 'grunt', 0, -10, 0);
  const r = cast(s, 'shove', [{ id: t.id }]);
  assert.ok(near(t.x, -11.2), `pushed to ${t.x}`);
  assert.ok(r.events.some((e) => e.type === 'entityMoved' && e.forced));
  const f = put(s, 'grunt', 1, -16, 6);
  cast(s, 'yank', [{ id: f.id }]);
  assert.ok(E.dist(f, cmdOf(s, 0)) < E.dist({ x: -16, z: 6 }, cmdOf(s, 0)) - 2.9);
  const g = put(s, 'grunt', 1, -17.5, 0.5);
  cast(s, 'yank', [{ id: g.id }]);
  assert.ok(E.dist(g, cmdOf(s, 0)) >= 1.6 - 1e-6, 'pull never overlaps');
});

test('statuses: stun, burn, shield', () => {
  const s = game();
  const st = put(s, 'grunt', 1, 12, 2), bu = put(s, 'knight', 1, 12, 6), sh = put(s, 'knight', 1, 14, 10);
  cast(s, 'stun', [{ id: st.id }]);
  cast(s, 'burn', [{ id: bu.id }]);
  cast(s, 'ward', [{ id: sh.id }]);
  act(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: sh.id }] });
  assert.equal(sh.hp, 5); assert.equal(sh.statuses[0].amount, 1);
  act(s, { type: 'endTurn' }); // player 1's turn
  assert.equal(bu.hp, 3, 'burn ticks at owner turn start');
  act(s, { type: 'nextPhase' });
  assert.equal(E.applyAction(s, { type: 'move', unitId: st.id, to: { x: 13, z: 2 } }).error, 'stunned');
  assert.deepEqual(E.getAttackTargets(s, st.id), []);
  act(s, { type: 'endTurn' });
  assert.equal(st.statuses.length, 0, 'stun expires after owner turn');
  act(s, { type: 'endTurn' });
  assert.equal(bu.hp, 1);
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(bu.hp, 1, 'burn gone after 2 turns');
});

test('turn buffs expire at end of turn', () => {
  const s = game();
  const g = put(s, 'grunt', 0, -14, 3);
  cast(s, 'rage', [{ id: g.id }]);
  assert.equal(E.getStats(s, g.id).atk, 4);
  act(s, { type: 'endTurn' });
  assert.equal(E.getStats(s, g.id).atk, 2);
});

test('guard forces targeting', () => {
  const s = game();
  const a = put(s, 'grunt', 0, 10, 2), t = put(s, 'grunt', 1, 11.3, 2), g = put(s, 'knight', 1, 10, 3.6);
  act(s, { type: 'nextPhase' });
  assert.equal(E.applyAction(s, { type: 'attack', unitId: a.id, targetId: t.id }).error, 'must attack a guard');
  assert.deepEqual(E.getAttackTargets(s, a.id), [g.id]);
  act(s, { type: 'attack', unitId: a.id, targetId: g.id });
  assert.equal(g.hp, 3);
});

test('rush units can act the turn they arrive', () => {
  const s = game();
  cast(s, 'rusher', [{ x: -15, z: 2 }]);
  const r = Object.values(s.entities).find((e) => e.defId === 'rusher');
  act(s, { type: 'nextPhase' });
  assert.equal(E.getMoveInfo(s, r.id).canMove, true);
  act(s, { type: 'move', unitId: r.id, to: { x: -11, z: 2 } });
  assert.equal(E.applyAction(s, { type: 'move', unitId: r.id, to: { x: -10, z: 2 } }).error, 'already moved');
});

test('melee strike-back, ranged none, armor', () => {
  const s = game();
  const a = put(s, 'grunt', 0, 10, 2), d = put(s, 'grunt', 1, 11.3, 2);
  const ar = put(s, 'archer', 0, 10, 12), d2 = put(s, 'grunt', 1, 14, 12);
  act(s, { type: 'nextPhase' });
  act(s, { type: 'attack', unitId: a.id, targetId: d.id });
  assert.equal(a.hp, 1); assert.equal(d.hp, 1);
  act(s, { type: 'attack', unitId: ar.id, targetId: d2.id });
  assert.equal(ar.hp, 2); assert.equal(d2.hp, 1);
  assert.equal(E.applyAction(s, { type: 'attack', unitId: a.id, targetId: d.id }).error, 'already attacked');
});

test('movement: path blocked by enemies and obstacles, friends pass, clampMove', () => {
  const s = game();
  const u = put(s, 'grunt', 0, -14, -4);
  put(s, 'grunt', 1, -11, -4);
  act(s, { type: 'nextPhase' });
  assert.equal(E.isValidMove(s, u.id, { x: -9.5, z: -4 }), false, 'through enemy / into barricade');
  const c = E.clampMove(s, u.id, { x: -9.5, z: -4 });
  assert.ok(c && c.x < -12.1 && E.isValidMove(s, u.id, c));
  const v = put(s, 'grunt', 0, -14, 6);
  put(s, 'grunt', 0, -12, 6);
  assert.equal(E.isValidMove(s, v.id, { x: -10, z: 6 }), true, 'pass through friend');
  assert.equal(E.isValidMove(s, v.id, { x: -8, z: 6 }), false, 'beyond move 5');
});

test('wells: control is live, payout only at turn start after holding through enemy turn', () => {
  const s = game();
  const u = put(s, 'grunt', 0, 4, 0);
  act(s, { type: 'nextPhase' });
  const r = act(s, { type: 'move', unitId: u.id, to: { x: 1, z: 0 } });
  assert.ok(r.events.some((e) => e.type === 'wellCaptured' && e.wellId === 'w0' && e.owner === 0));
  act(s, { type: 'nextPhase' });
  assert.equal(s.players[0].mana, 3, 'no mid-turn top-up');
  act(s, { type: 'endTurn' });
  assert.equal(s.players[1].mana, 3);
  act(s, { type: 'endTurn' });
  assert.equal(s.players[0].income, 5); assert.equal(s.players[0].mana, 5);
  act(s, { type: 'endTurn' }); // p1 contests
  const foe = put(s, 'grunt', 1, -1, 3);
  act(s, { type: 'nextPhase' });
  act(s, { type: 'move', unitId: foe.id, to: { x: -1, z: 1.5 } });
  assert.equal(s.wells[0].owner, null);
  act(s, { type: 'endTurn' });
  assert.equal(s.players[0].mana, 3);
});

test('hand limit burns extra draws', () => {
  const s = game();
  while (s.players[0].hand.length < 7) give(s, 0, 'grunt');
  const before = s.players[0].discard.length;
  act(s, { type: 'endTurn' });
  const r = act(s, { type: 'endTurn' });
  assert.equal(s.players[0].hand.length, 7);
  assert.equal(s.players[0].discard.length, before + 1);
  assert.ok(r.events.some((e) => e.type === 'cardDrawn' && e.burned));
});

test('invalid actions return an error and never mutate', () => {
  const s = game();
  const g = put(s, 'grunt', 0, -14, 3);
  const foe = put(s, 'grunt', 1, 14, 3);
  const pricey = give(s, 0, 'archer');
  s.players[0].mana = 1;
  const fb = give(s, 0, 'study');
  const snap = JSON.stringify(s);
  const bad = [
    null, { type: 'bogus' },
    { type: 'cast', cardUid: 'nope', targets: [] },
    { type: 'cast', cardUid: pricey, targets: [{ x: -15, z: 0 }] },
    { type: 'cast', cardUid: fb, targets: [{ x: 0, z: 0 }] },
    { type: 'move', unitId: g.id, to: { x: -12, z: 3 } },
    { type: 'attack', unitId: g.id, targetId: foe.id },
    { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: g.id }] },
    { type: 'ability', unitId: cmdOf(s, 1).id, index: 0, targets: [{ id: g.id }] },
    { type: 'ability', unitId: cmdOf(s, 0).id, index: 3, targets: [] },
  ];
  for (const a of bad) {
    const r = E.applyAction(s, a);
    assert.equal(r.ok, false, JSON.stringify(a));
    assert.equal(typeof r.error, 'string');
    assert.equal(JSON.stringify(s), snap, 'mutated by ' + JSON.stringify(a));
  }
  act(s, { type: 'nextPhase' });
  const snap2 = JSON.stringify(s);
  for (const a of [
    { type: 'move', unitId: g.id, to: { x: -2, z: 3 } },
    { type: 'move', unitId: g.id, to: { x: -20, z: 0 } },
    { type: 'attack', unitId: g.id, targetId: foe.id },
    { type: 'attack', unitId: g.id, targetId: cmdOf(s, 0).id },
    { type: 'cast', cardUid: fb, targets: [] },
  ]) {
    assert.equal(E.applyAction(s, a).ok, false);
    assert.equal(JSON.stringify(s), snap2);
  }
});

test('killing the enemy commander ends the game', () => {
  const s = game();
  cmdOf(s, 1).hp = 2;
  const r = act(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: cmdOf(s, 1).id }] });
  assert.equal(s.winner, 0); assert.equal(s.phase, 'over');
  assert.ok(r.events.some((e) => e.type === 'gameOver' && e.winner === 0));
  assert.equal(E.applyAction(s, { type: 'endTurn' }).ok, false);
  assert.deepEqual(E.listLegalActions(s), []);
});

test('listLegalActions are all legal (main and combat)', () => {
  const s = game(3);
  put(s, 'grunt', 0, -14, 3); put(s, 'archer', 0, -12, -8); put(s, 'grunt', 1, -11, -3);
  s.players[0].mana = 6;
  for (let phase = 0; phase < 2; phase++) {
    const acts = E.listLegalActions(s);
    assert.ok(acts.length > 2);
    if (phase === 1) assert.ok(acts.some((a) => a.type === 'move') && acts.some((a) => a.type === 'attack'));
    else assert.ok(acts.some((a) => a.type === 'cast'));
    for (const a of acts) {
      const c = structuredClone(s);
      assert.equal(E.validateAction(c, a), null, JSON.stringify(a));
      assert.ok(E.applyAction(c, a).ok);
    }
    act(s, { type: 'nextPhase' });
  }
});

test('random self-play terminates and stays consistent', () => {
  const s = game(11);
  let seed = 5;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 600 && s.winner === null; i++) {
    const acts = E.listLegalActions(s);
    const pref = acts.filter((a) => a.type !== 'endTurn' && a.type !== 'nextPhase');
    const a = pref.length && rnd() < 0.8 ? pref[Math.floor(rnd() * pref.length)] : acts[0];
    assert.ok(E.applyAction(s, a).ok);
    for (const e of Object.values(s.entities)) assert.ok(e.hp > 0 && e.hp <= e.maxHp);
    assert.equal(s.stack.length, 0);
  }
  assert.ok(s.turn > 3);
});

test('fix: point target carrying an id is rejected; stored targets follow the spec type', () => {
  const s = game();
  const foe = put(s, 'grunt', 1, 10, 0);
  s.players[0].mana = 50;
  const uid = give(s, 0, 'shortshot'), nuke = give(s, 0, 'nuke');
  const before = JSON.stringify(s);
  assert.equal(E.applyAction(s, { type: 'cast', cardUid: uid, targets: [{ id: foe.id, x: -15, z: 0 }] }).ok, false);
  assert.equal(E.applyAction(s, { type: 'cast', cardUid: nuke, targets: [{ id: foe.id, x: -15, z: 0 }] }).ok, false);
  assert.equal(JSON.stringify(s), before);
  const r = act(s, { type: 'cast', cardUid: uid, targets: [{ x: -15, z: 0 }] });
  assert.deepEqual(r.events.find((e) => e.type === 'cardPlayed').targets, [{ x: -15, z: 0 }]);
});

test('fix: prototype-key ids are not entities and never mutate state', () => {
  const s = game();
  put(s, 'grunt', 0, -14, 0);
  act(s, { type: 'nextPhase' });
  const c = cmdOf(s, 0);
  const before = JSON.stringify(s);
  for (const bad of ['toString', '__proto__', 'constructor', 'hasOwnProperty']) {
    assert.doesNotThrow(() => {
      assert.equal(E.applyAction(s, { type: 'attack', unitId: c.id, targetId: bad }).ok, false);
      assert.equal(E.applyAction(s, { type: 'attack', unitId: bad, targetId: c.id }).ok, false);
      assert.equal(E.applyAction(s, { type: 'move', unitId: bad, to: { x: 0, z: 0 } }).ok, false);
      assert.equal(E.applyAction(s, { type: 'ability', unitId: c.id, index: 0, targets: [{ id: bad }] }).ok, false);
    });
  }
  assert.equal(JSON.stringify(s), before);
});

test('fix: ability index must be an in-range integer (no double use via "0")', () => {
  const s = game();
  const foe = put(s, 'grunt', 1, -15, 0);
  s.players[0].mana = 10;
  act(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: foe.id }] });
  for (const index of ['0', 0.0 + 0.5, 'constructor', 'length', -1, 1, null]) {
    assert.ok(E.validateAction(s, { type: 'ability', unitId: cmdOf(s, 0).id, index, targets: [{ id: foe.id }] }), String(index));
  }
  assert.equal(E.applyAction(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: foe.id }] }).ok, false);
  assert.deepEqual(cmdOf(s, 0).abilityUsed, [0]);
});

test('fix: died triggers see sources that die in the same state check', () => {
  const s = game();
  const t = put(s, 'totem', 1, 5, 0), w = put(s, 'weakling', 1, 6.5, 0);
  t.hp = 1;
  const r = cast(s, 'fireball', [{ x: 5.7, z: 0 }]);
  const died = r.events.filter((e) => e.type === 'entityDied').map((e) => e.id);
  assert.ok(died.includes(t.id) && died.includes(w.id));
  const spawned = r.events.filter((e) => e.type === 'entitySpawned');
  assert.equal(spawned.length, 1);
  assert.equal(spawned[0].defId, 'weakling'); assert.equal(spawned[0].owner, 1);
});

test('fix: trigger kind filter (totem ignores dying emplacements)', () => {
  const s = game();
  put(s, 'totem', 1, 5, 0);
  const b = put(s, 'banner', 1, 7, 0);
  const r = cast(s, 'nuke', [{ id: b.id }]);
  assert.equal(r.events.filter((e) => e.type === 'entitySpawned').length, 0);
});

test('fix: a blocked summon shifts at most one ring, else fizzles', () => {
  const s = game();
  for (let x = -10; x <= 10; x += 1.25) for (let z = -6; z <= 6; z += 1.25) if (E.dist({ x, z }, { x: 0, z: 0 }) > 1.6) put(s, 'grunt', 1, x, z);
  const r = cast(s, 'raise', [{ x: 0, z: 0 }]);
  const sp = r.events.filter((e) => e.type === 'entitySpawned');
  assert.ok(sp.length >= 1);
  for (const e of sp) assert.ok(E.dist(e, { x: 0, z: 0 }) <= 2 * 0.6 + 0.3 + 1e-6, `spawned at ${e.x},${e.z}`);
});

test('fix: previewArea applies the effect filter when given a source', () => {
  const s = game();
  const own = put(s, 'grunt', 0, 0, 0), foe = put(s, 'grunt', 1, 1, 0);
  const uid = give(s, 0, 'fireball');
  const area = E.getTargetSpec(s, uid)[0].area;
  assert.deepEqual(E.previewArea(s, area, cmdOf(s, 0), { x: 0.5, z: 0 }).sort(), [own.id, foe.id].sort());
  assert.deepEqual(E.previewArea(s, area, cmdOf(s, 0), { x: 0.5, z: 0 }, uid), [foe.id]);
});
