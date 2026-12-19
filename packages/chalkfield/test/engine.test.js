import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E, game, put, give, act, fail, cast, cmdOf, near, toCombat } from './engine-fixture.js';

// ---- tests ----
test('createGame: setup, turn 1 in main1 with mana paid, deterministic, schema', () => {
  const s = game(7);
  assert.equal(s.schema, E.SCHEMA_VERSION); assert.equal(E.SCHEMA_VERSION, 9);
  assert.equal(s.turn, 1); assert.equal(s.active, 0); assert.equal(s.phase, 'main1');
  assert.equal(s.players[0].mana, 3);
  assert.equal(s.players[0].hand.length, 4, 'player 0 skips the turn-1 draw'); assert.equal(s.players[1].hand.length, 4);
  assert.equal(s.players[0].library.length, 20); assert.equal(s.players[1].library.length, 20);
  assert.equal(cmdOf(s, 0).ap, 3, 'commander has 3 AP');
  assert.deepEqual(s.wells.map((w) => w.type), ['archive', 'mana', 'mana']);
  assert.equal(cmdOf(s, 0).x, -20); assert.equal(cmdOf(s, 1).x, 20);
  assert.equal(s.wells.length, 3); assert.ok(s.obstacles.length >= 4);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'state is JSON-serialisable');
  assert.deepEqual(game(7).players[0].library, s.players[0].library);
  // obstacles stay out of both deploy zones
  for (const o of s.obstacles) for (const p of [0, 1]) assert.ok(E.dist(o, cmdOf(s, p)) - o.radius > E.RULES.deployRange + 1);
});

test('summon: units deploy at or behind the commander line, mana paid, arrive with 0 AP', () => {
  const s = game();
  const uid = give(s, 0, 'grunt');
  assert.equal(E.targetError(s, uid, 0, { x: -15, z: 2 }).code, 'line', 'ahead of the line');
  assert.equal(E.targetError(s, uid, 0, { x: -15, z: 2 }).text, "Deploy behind your commander's line, or within 3 spans of it or a conduit");
  // ...or in a small ring round the commander, ahead of the line too
  const cr = s.entities[s.players[0].commanderId].radius;
  assert.equal(E.isValidTarget(s, uid, 0, { x: -20 + cr + 2.9, z: 0 }), true, 'inside the ring, ahead of the line');
  assert.equal(E.targetError(s, uid, 0, { x: -20 + cr + 3.2, z: 0 }).code, 'line', 'just outside the ring');
  assert.deepEqual(E.deployRings(s, 0), [{ x: -20, z: 0, radius: cr + 3 }]);
  assert.equal(E.isValidTarget(s, uid, 0, { x: -19.5, z: 0 }), false, 'overlaps commander');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -20, z: 15 }), true, 'level with the commander, far flank: no distance limit');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -23, z: -14 }), true, 'back corner');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -23.8, z: 0 }), false, 'base must stay inside the field');
  assert.deepEqual(E.getTargetSpec(s, uid)[0].deploy, 'line');
  assert.deepEqual(E.deployLine(s, 0), { x: -20, back: -1 });
  const r = act(s, { type: 'cast', cardUid: uid, targets: [{ x: -21, z: 2 }] });
  const e = Object.values(s.entities).find((x) => x.defId === 'grunt');
  assert.ok(e && e.ap === 0 && e.hp === 3);
  assert.equal(s.players[0].mana, 2);
  assert.ok(!s.players[0].hand.some((c) => c.uid === uid));
  assert.ok(r.events.some((ev) => ev.type === 'entitySpawned'));
  act(s, { type: 'nextPhase' });
  assert.equal(E.getMoveInfo(s, e.id).canMove, false);
  assert.equal(fail(s, { type: 'move', unitId: e.id, to: { x: -19, z: 2 } }), 'No AP left');
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(e.ap, 2, 'refilled at the owner turn start');
});

test('deploy line: player 1 deploys at x >= its commander, emplacements too, previewSummon agrees', () => {
  const s = game();
  act(s, { type: 'endTurn' });
  assert.equal(s.active, 1);
  const uid = give(s, 1, 'grunt'), tot = give(s, 1, 'totem');
  assert.deepEqual(E.deployLine(s, 1), { x: 20, back: 1 });
  assert.equal(E.targetError(s, uid, 0, { x: 18, z: 4 }).code, 'line');
  assert.equal(E.isValidTarget(s, uid, 0, { x: 20, z: -12 }), true);
  assert.equal(E.isValidTarget(s, uid, 0, { x: 22.5, z: 9 }), true);
  assert.equal(E.targetError(s, tot, 0, { x: 15, z: 0 }).code, 'line', 'emplacements use the line');
  assert.equal(E.isValidTarget(s, tot, 0, { x: 22, z: 0 }), true);
  assert.equal(E.previewSummon(s, uid, [{ x: 18, z: 4 }])[0].valid, false);
  assert.equal(E.previewSummon(s, uid, [{ x: 21, z: 4 }])[0].valid, true);
  // every coarse legal placement is behind the line or in the ring
  const casts = E.listLegalActions(s).filter((a) => a.type === 'cast' && a.cardUid === uid);
  assert.ok(casts.length > 0);
  for (const a of casts) assert.ok(E.inDeployZone(s, 1, a.targets[0]));
  assert.ok(casts.some((a) => a.targets[0].x < 20 - 1e-6), 'the ring offers spots ahead of the line');
});

test('deploy line follows the commander as it moves', () => {
  const s = game();
  const c = cmdOf(s, 0);
  const uid = give(s, 0, 'grunt');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -13, z: 10 }), false);
  act(s, { type: 'nextPhase' });
  act(s, { type: 'move', unitId: c.id, to: { x: -16, z: 0 } });
  act(s, { type: 'nextPhase' });
  assert.equal(s.phase, 'main2');
  assert.equal(E.deployLine(s, 0).x, -16);
  assert.equal(E.isValidTarget(s, uid, 0, { x: -16, z: 10 }), true, 'level with the new line');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -15.5, z: 10 }), false);
  // a forced move (push) carries the line too
  c.x = -10;
  assert.equal(E.isValidTarget(s, uid, 0, { x: -13, z: 10 }), true);
  act(s, { type: 'cast', cardUid: uid, targets: [{ x: -13, z: 10 }] });
});

test('artifacts and walls keep the radius rule (walls may go ahead of the commander)', () => {
  const s = game();
  const idol = give(s, 0, 'idol');
  assert.equal(E.getTargetSpec(s, idol)[0].deploy, 'radius');
  assert.equal(E.isValidTarget(s, idol, 0, { x: -14, z: 0 }), true, 'artifact ahead of the line, within 8');
  assert.equal(E.targetError(s, idol, 0, { x: -10, z: 0 }).code, 'range');
  assert.match(E.targetError(s, idol, 0, { x: -10, z: 0 }).text, /within 8 spans/);
  const wall = give(s, 0, 'wall');
  assert.equal(E.isValidTarget(s, wall, 0, { x: -14, z: 4 }), true, 'wall in front of the commander');
  assert.equal(E.isValidTarget(s, wall, 0, { x: -5, z: 4 }), false, 'beyond the wall range');
  // a card may override its kind's deploy mode
  E.getDef('grunt').deploy = 'radius';
  try {
    assert.equal(E.isValidTarget(s, give(s, 0, 'grunt'), 0, { x: -15, z: 2 }), true);
  } finally { delete E.getDef('grunt').deploy; }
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
  assert.equal(st.ap, 0, 'stun empties AP at the refill');
  assert.equal(fail(s, { type: 'move', unitId: st.id, to: { x: 13, z: 2 } }), 'Stunned');
  assert.deepEqual(E.getAttackTargets(s, st.id), []);
  act(s, { type: 'endTurn' });
  assert.equal(st.statuses.length, 0, 'stun expires after owner turn');
  act(s, { type: 'endTurn' });
  assert.equal(st.ap, 2, 'AP back after the stun');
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
  assert.equal(fail(s, { type: 'attack', unitId: a.id, targetId: t.id }), 'A guard must be attacked first');
  assert.deepEqual(E.getAttackTargets(s, a.id), [g.id]);
  act(s, { type: 'attack', unitId: a.id, targetId: g.id });
  assert.equal(g.hp, 3);
});

test('rush units arrive with full AP; each move costs 1 AP', () => {
  const s = game();
  cast(s, 'rusher', [{ x: -21, z: 2 }]);
  const r = Object.values(s.entities).find((e) => e.defId === 'rusher');
  assert.equal(r.ap, 2);
  act(s, { type: 'nextPhase' });
  assert.equal(E.getMoveInfo(s, r.id).canMove, true);
  act(s, { type: 'move', unitId: r.id, to: { x: -17, z: 2 } });
  act(s, { type: 'move', unitId: r.id, to: { x: -13, z: 2 } });
  assert.equal(r.ap, 0);
  assert.equal(fail(s, { type: 'move', unitId: r.id, to: { x: -12, z: 2 } }), 'No AP left');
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
  act(s, { type: 'attack', unitId: ar.id, targetId: d2.id });
  assert.ok(!s.entities[d2.id], 'second attack with the second AP');
  assert.equal(fail(s, { type: 'attack', unitId: ar.id, targetId: d.id }), 'No AP left');
});

test('movement: enemies and obstacles block, friends pass, budget, clampMove', () => {
  const s = game();
  const u = put(s, 'grunt', 0, -14, -4);
  put(s, 'grunt', 1, -11, -4);
  toCombat(s);
  assert.equal(E.isValidMove(s, u.id, { x: -9.5, z: -4 }), false, 'into the barricade');
  assert.equal(E.isValidMove(s, u.id, { x: -11.5, z: -4 }), false, 'onto an enemy');
  const c = E.clampMove(s, u.id, { x: -9.5, z: -4 });
  assert.ok(c && E.isValidMove(s, u.id, c));
  const v = put(s, 'grunt', 0, -14, 6);
  put(s, 'grunt', 0, -12, 6);
  assert.equal(E.isValidMove(s, v.id, { x: -10, z: 6 }), true, 'pass through friend');
  assert.equal(E.isValidMove(s, v.id, { x: -8, z: 6 }), false, 'beyond move 5');
});

test('wells: control is live, payout only at turn start after holding through enemy turn', () => {
  const s = game();
  const u = put(s, 'grunt', 0, 4, -11);
  toCombat(s);
  const r = act(s, { type: 'move', unitId: u.id, to: { x: 1, z: -11 } });
  assert.ok(r.events.some((e) => e.type === 'wellCaptured' && e.wellId === 'w1' && e.owner === 0));
  act(s, { type: 'nextPhase' });
  assert.equal(s.players[0].mana, 3, 'no mid-turn top-up');
  act(s, { type: 'endTurn' });
  assert.equal(s.players[1].mana, 3 + E.RULES.openingMana[1], 'seat 1 opening bonus');
  act(s, { type: 'endTurn' });
  assert.equal(s.players[0].income, 4, 'base 3 + 1 mana well'); assert.equal(s.players[0].mana, 4);
  act(s, { type: 'endTurn' }); // p1 contests
  const foe = put(s, 'grunt', 1, -1, -8);
  toCombat(s);
  act(s, { type: 'move', unitId: foe.id, to: { x: -1, z: -9.5 } });
  assert.equal(s.wells[1].owner, null);
  act(s, { type: 'endTurn' });
  assert.equal(s.players[0].mana, 4, 'turn index 2: base 4, no well');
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
    { type: 'move', unitId: g.id, to: { x: -14, z: 3 } },
    { type: 'move', unitId: g.id, to: { x: 'a', z: 3 } },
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

test('fix: ability index must be an in-range integer; oncePerTurn blocks reuse', () => {
  const s = game();
  const foe = put(s, 'grunt', 1, -15, 0);
  s.players[0].mana = 10;
  act(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: foe.id }] });
  for (const index of ['0', 0.0 + 0.5, 'constructor', 'length', -1, 2, null]) {
    assert.ok(E.validateAction(s, { type: 'ability', unitId: cmdOf(s, 0).id, index, targets: [{ id: foe.id }] }), String(index));
  }
  assert.equal(fail(s, { type: 'ability', unitId: cmdOf(s, 0).id, index: 0, targets: [{ id: foe.id }] }), 'Already used this turn');
  assert.deepEqual(cmdOf(s, 0).usedAbilities, [0]);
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
