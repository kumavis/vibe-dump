// v1 rules pass: AP, engagement, economy, LoS, guard, paths, collisions,
// batches, mod stamps, global auras, requirements, walls, artifacts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, E, game, put, give, act, fail, cast, cmdOf, near, toCombat } from './engine-fixture.js';

const ids = (r, type) => r.events.filter((e) => e.type === type);

// ---------------------------------------------------------------- AP

test('AP: abilities cost AP (repeatable unless oncePerTurn), emplacements arrive ready', () => {
  const s = game();
  const c = cmdOf(s, 0);
  for (let i = 0; i < 3; i++) act(s, { type: 'ability', unitId: c.id, index: 1, targets: [] });
  assert.equal(c.ap, 0);
  assert.equal(fail(s, { type: 'ability', unitId: c.id, index: 1, targets: [] }), 'Needs 1 AP');
  cast(s, 'spiker', [{ x: -21, z: 3 }]);
  const sp = Object.values(s.entities).find((e) => e.defId === 'spiker');
  assert.equal(sp.ap, 2);
  act(s, { type: 'ability', unitId: sp.id, index: 0, targets: [] });
  assert.equal(E.getMoveInfo(s, sp.id).canMove, false);
});

test('AP: refills to max at own turn start and never banks; ap op caps at max + 2; apCost', () => {
  const s = game();
  const g = put(s, 'grunt', 0, -14, 3);
  cast(s, 'haste', [{ id: g.id }]);
  assert.equal(g.ap, 4, 'grant capped at maxAp + 2');
  cast(s, 'haste', [{ id: g.id }]);
  assert.equal(g.ap, 4);
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(g.ap, 2, 'refill resets, no banking');
  const c = cmdOf(s, 0);
  c.ap = 1;
  const uid = give(s, 0, 'heavy');
  assert.deepEqual(E.castError(s, uid), { code: 'ap', text: 'Your commander needs 2 AP' });
  c.ap = 3;
  act(s, { type: 'cast', cardUid: uid, targets: [] });
  assert.equal(c.ap, 1);
  assert.equal(E.getStats(s, put(s, 'tough', 0, -14, -3).id).ap, 4, 'stats.ap overrides');
});

test('AP: stun empties AP immediately', () => {
  const s = game();
  const g = put(s, 'grunt', 0, -14, 3);
  cast(s, 'stun', [{ id: g.id }]);
  assert.equal(g.ap, 0);
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(g.ap, 0, 'and at its next refill');
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(g.ap, 2);
});

// ---------------------------------------------------------------- engagement

test('engagement: moving away costs +1 AP; engaged units only attack their engagers', () => {
  const s = game();
  const a = put(s, 'archer', 0, 0, 12);
  const m = put(s, 'grunt', 1, 1.7, 12), far = put(s, 'grunt', 1, 5, 12);
  put(s, 'pacifist', 1, 0, 13.7);  // atk 0: does not engage
  put(s, 'spiker', 1, -1.6, 12);   // emplacement with atk: does not engage
  assert.deepEqual(E.engagers(s, a).map((e) => e.id), [m.id]);
  toCombat(s);
  assert.equal(E.getMoveInfo(s, a.id).apCost, 2);
  assert.equal(E.attackError(s, a.id, far.id).code, 'engaged');
  assert.deepEqual(E.getAttackTargets(s, a.id), [m.id]);
  act(s, { type: 'move', unitId: a.id, to: { x: 1, z: 9.5 } });
  assert.equal(a.ap, 0, 'disengaging move cost 2 AP');
  const b = put(s, 'archer', 0, -14, 10);
  act(s, { type: 'move', unitId: b.id, to: { x: -14, z: 9 } });
  assert.equal(b.ap, 1, 'free move costs 1');
});

// ---------------------------------------------------------------- economy

test('economy: base income ramps 3,3,4,4,5,5,6,6 and caps', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 20].map(E.baseIncome), [3, 3, 4, 4, 5, 5, 6, 6, 6]);
  const s = game();
  const seen = [];
  for (let i = 0; i < 8; i++) { seen.push(s.players[s.active].mana); act(s, { type: 'endTurn' }); }
  assert.deepEqual(seen, [3, 3 + E.RULES.openingMana[1], 3, 3, 4, 4, 4, 4], 'seat 1 gets RULES.openingMana[1] on its first turn');
});

test('economy: archive well draws its holder an extra card instead of mana', () => {
  const s = game();
  put(s, 'grunt', 0, 0.5, 0);
  act(s, { type: 'endTurn' });
  assert.equal(s.players[1].hand.length, 5, 'player 1 draws on turn 2');
  const h = s.players[0].hand.length;
  const r = act(s, { type: 'endTurn' });
  assert.equal(s.players[0].hand.length, h + 2);
  assert.equal(s.players[0].income, 3, 'archive adds no mana');
  assert.equal(ids(r, 'cardDrawn').length, 2);
});

test('economy: both well types pay out on who held them before turnStart triggers run', () => {
  // a p0 emplacement that kills the lone contester at p0's turn start: the flip must not pay out yet
  CARDS.cauldron = { kind: 'emplacement', cost: 1, stats: { hp: 5, radius: 0.6 },
    triggers: [{ on: 'turnStart', who: 'self', effects: [{ op: 'damage', amount: 1, to: { all: 'enemy', kind: 'unit' } }] }] };
  try {
    for (const w of E.WELLS.filter((x) => x.id !== 'w2')) {
      const s = game();
      put(s, 'grunt', 0, w.x - 1, w.z);
      put(s, 'weakling', 1, w.x + 1, w.z);
      put(s, 'cauldron', 0, -12, w.z === 0 ? 5 : -5);
      act(s, { type: 'endTurn' });
      const r = act(s, { type: 'endTurn' });
      assert.equal(s.wells.find((x) => x.id === w.id).owner, 0, 'p0 holds it once the contester is dead');
      assert.equal(ids(r, 'cardDrawn').filter((e) => e.player === 0).length, 1, `${w.type}: no extra card for the flip`);
      assert.equal(s.players[0].income, 3, `${w.type}: no extra mana for the flip`);
    }
  } finally { delete CARDS.cauldron; }
});

test('economy: drawing from an empty library deals fatigue 1, 2, 3 to the commander', () => {
  const s = game();
  s.players[1].library = [];
  act(s, { type: 'endTurn' });
  assert.equal(cmdOf(s, 1).hp, 19);
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(cmdOf(s, 1).hp, 17);
  cast(s, 'study', []);
  assert.equal(cmdOf(s, 1).hp, 10, '3 + 4 from a 2-card draw spell');
  cmdOf(s, 1).hp = 3;
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(s.winner, 0, 'fatigue can kill');
});

// ---------------------------------------------------------------- LoS, guard

test('LoS: obstacles and blockers block ranged attacks and unit-target spells; units do not', () => {
  const s = game();
  // siege tower o0 at (0,-5.5) r2
  const a = put(s, 'sniper', 0, -5, -5.5), t = put(s, 'grunt', 1, 5, -5.5), t2 = put(s, 'grunt', 1, 5, 2);
  put(s, 'grunt', 1, 0, -1.75); // an ordinary unit on the line of fire
  toCombat(s);
  assert.equal(E.attackError(s, a.id, t.id).code, 'los');
  assert.equal(E.attackError(s, a.id, t2.id), null);
  assert.equal(E.hasLoS(s, a, t), false);
  // unit-target spells need LoS from the commander by default; point targets do not
  const c = cmdOf(s, 0);
  c.x = -5; c.z = -8.5;
  const t3 = put(s, 'grunt', 1, -5, 0); // behind the sniper: units do not block
  const uid = give(s, 0, 'bolt');
  assert.equal(E.targetError(s, uid, 0, { id: t.id }).code, 'los');
  assert.equal(E.targetError(s, uid, 0, { id: t3.id }), null);
  assert.equal(E.isValidTarget(s, give(s, 0, 'shortshot'), 0, { x: 0, z: -5.5 }), true);
});

test('LoS: cones and lines skip units behind obstacles; circles do not care', () => {
  const s = game();
  const c = cmdOf(s, 0);
  c.x = -6; c.z = -5.5;
  const hid = put(s, 'grunt', 1, 3.5, -5.5), seen = put(s, 'grunt', 1, -2, -4);
  cast(s, 'breath', [{ x: 0, z: -5.5 }]);
  assert.equal(hid.hp, 3); assert.equal(seen.hp, 2);
  assert.deepEqual(E.previewArea(s, { shape: 'cone', angle: 60, length: 12 }, c, { x: 0, z: -5.5 }, give(s, 0, 'breath')), [seen.id]);
  cast(s, 'fireball', [{ x: 3, z: -5.5 }]);
  assert.ok(!s.entities[hid.id], 'circle reaches behind the tower');
});

test('guard: protects only when the guard itself is a legal target; AoE ignores it', () => {
  const s = game();
  const a = put(s, 'archer', 0, 10, 12), t = put(s, 'grunt', 1, 14, 12);
  const g = put(s, 'knight', 1, 14, 14.5); // within 3 of t and in reach
  toCombat(s);
  assert.equal(E.attackError(s, a.id, t.id).code, 'guard');
  g.x = 18; g.z = 12; // still within 3 of t, but out of the archer's range
  assert.ok(E.edgeDist(g, t) <= 3 && E.edgeDist(a, g) > 6);
  assert.equal(E.attackError(s, a.id, t.id), null, 'guard out of reach does not protect');
  g.x = 14; g.z = 14.5;
  act(s, { type: 'nextPhase' });
  cast(s, 'fireball', [{ x: 14, z: 12 }]);
  assert.ok(!s.entities[t.id] && s.entities[g.id], 'AoE ignores guard');
});

// ---------------------------------------------------------------- movement

test('movement: path budget routes around obstacles; entityMoved carries the path', () => {
  const s = game();
  // barricade o1 at (-9,-4) r1.5
  const u = put(s, 'grunt', 0, -12, -4);
  toCombat(s);
  const to = { x: -6, z: -4 };
  const p = E.pathTo(s, u.id, to);
  assert.ok(p && p.length > 7.4 && p.length < 8, `detour ${p?.length} (true geodesic ~7.54)`);
  assert.equal(E.isValidMove(s, u.id, to), false, 'detour exceeds move 5');
  assert.equal(E.isValidMove(s, u.id, { x: -10, z: -1 }), true);
  const c = E.clampMove(s, u.id, to);
  assert.ok(c && E.isValidMove(s, u.id, c) && E.pathTo(s, u.id, c).length <= 5 + 1e-6);
  assert.ok(c.x > -9.5, 'clamped along the detour, not stuck behind the barricade');
  const r = act(s, { type: 'move', unitId: u.id, to: c });
  const ev = ids(r, 'entityMoved')[0];
  assert.ok(ev.path.length >= 3, 'path bends around the barricade');
  for (let i = 1; i < ev.path.length; i++) {
    for (const o of s.obstacles) assert.ok(E.dist(o, ev.path[i]) >= o.radius + u.radius - 1e-3);
  }
});

test('movement: the budget is the exact geodesic (tangent + arc) hugging an obstacle', () => {
  const s = game();
  const R = 2.0 + 0.6, d0 = 2.65;   // siege tower o0 at (0,-5.5) r2.0, grunt r0.6 move 5
  const u = put(s, 'grunt', 0, 0, -5.5 - d0);
  const tang = Math.sqrt(d0 * d0 - R * R), a0 = Math.acos(R / d0);
  for (const geo of [3, 4.98]) {
    const th = a0 + (geo - tang) / R;   // goal on the rim, th radians around the tower from the start
    const to = { x: Math.sin(th) * (R + 0.02), z: -5.5 - Math.cos(th) * (R + 0.02) };
    const p = E.pathTo(s, u.id, to);
    assert.ok(Math.abs(p.length - geo) < 0.03, `length ${p.length} vs geodesic ${geo}`);
    assert.equal(E.isValidMove(s, u.id, to), geo <= 5);
  }
});

test('movement: enemies and blockers are routed around, friends passed through, flyers go straight', () => {
  const s = game();
  const u = put(s, 'sprinter', 0, -16, 12);
  put(s, 'grunt', 1, -13, 12);
  put(s, 'grunt', 0, -13, 13.5);
  toCombat(s);
  const p = E.pathTo(s, u.id, { x: -10, z: 12 });
  assert.ok(p.length > 6 + 1e-3, 'detours around the enemy');
  const b = put(s, 'bird', 0, -12, -4);
  assert.deepEqual(E.pathTo(s, b.id, { x: -6, z: -4 }).length, 6, 'flying ignores the barricade');
  assert.equal(E.isValidMove(s, b.id, { x: -6, z: -4 }), true);
  assert.equal(E.pathTo(s, u.id, { x: -9, z: -4 }), null, 'cannot end inside an obstacle');
  const c = E.clampMove(s, u.id, { x: -13, z: 12 });
  assert.ok(c && E.edgeDist(c, { x: -13, z: 12, radius: 0.6 }) - 0.6 < 0.2, 'clicking an enemy walks up to it');
});

test('push and pull: stop at first contact and take 1 damage per full span lost', () => {
  const s = game();
  const t = put(s, 'tough', 1, -14, 0);
  put(s, 'grunt', 0, -11.8, 0);
  const r = cast(s, 'shove', [{ id: t.id }]);
  assert.ok(near(t.x, -13, 0.01), `stopped on contact at ${t.x}`);
  assert.equal(t.hp, 8, 'lost 2 of 3 spans');
  assert.ok(ids(r, 'entityMoved')[0].forced);
  const e = put(s, 'tough', 1, -15, 15);
  cast(s, 'yank', [{ id: e.id }]);
  assert.equal(e.hp, 10, 'free pull, no damage');
  const w = put(s, 'tough', 1, -20, 15.0);
  cmdOf(s, 0).z = 12;
  cast(s, 'shove', [{ id: w.id }]);
  assert.ok(w.z <= 16 - 0.6 + 1e-6 && w.hp < 10, 'field edge is a contact');
});

// ---------------------------------------------------------------- resolution

test('batch resolution: one selection per effect, dead targets skipped, deaths after the item', () => {
  const s = game();
  const w = put(s, 'weakling', 1, 10, 0), g = put(s, 'grunt', 1, 12, 0);
  const r = cast(s, 'double', []);
  assert.equal(ids(r, 'damageDealt').filter((e) => e.targetId === w.id).length, 1, 'dead target skipped by the second effect');
  assert.equal(g.hp, 1);
  const died = r.events.findIndex((e) => e.type === 'entityDied');
  const resolved = r.events.findIndex((e) => e.type === 'stackResolved');
  assert.ok(died > resolved, 'deaths are checked after the whole stack item');
});

test('mods are timestamped when applied (not by source age); global auras', () => {
  const s = game();
  const g = put(s, 'grunt', 0, -14, 3);
  put(s, 'banner', 0, -14, 5); // older than the buff: +1 then set
  cast(s, 'fix5', [{ id: g.id }]);
  assert.equal(E.getStats(s, g.id).atk, 5);
  put(s, 'banner', 0, -12, 3); // newer than the buff: applies after it
  assert.equal(E.getStats(s, g.id).atk, 6);
  const far = put(s, 'grunt', 0, 15, 14), foe = put(s, 'grunt', 1, 15, -14);
  put(s, 'anthem', 0, -17, -6);
  assert.equal(E.getStats(s, far.id).armor, 1, 'radius null = global');
  assert.equal(E.getStats(s, foe.id).armor, 0);
});

// ---------------------------------------------------------------- casting requirements

test('castError: requirements give plain-words reasons', () => {
  const s = game();
  const code = (id) => E.castError(s, give(s, 0, id))?.code ?? null;
  assert.equal(code('calm'), null);
  const foe = put(s, 'grunt', 1, -18.5, 0);
  assert.equal(code('calm'), 'engaged');
  delete s.entities[foe.id];
  assert.equal(code('vengeance'), 'allyDied');
  const m = put(s, 'weakling', 0, -15, 3);
  cast(s, 'nuke', [{ id: m.id }]);
  assert.equal(code('vengeance'), null);
  assert.equal(code('muster'), 'controls');
  put(s, 'grunt', 0, -15, 3); put(s, 'grunt', 0, -15, 5);
  assert.equal(code('muster'), null);
  assert.equal(code('tithe'), 'wells');
  s.wells[1].owner = 0;
  assert.equal(code('tithe'), null);
  assert.deepEqual(E.castError(s, give(s, 0, 'late')), { code: 'phase', text: 'Only in main2' });
  s.players[0].mana = 0;
  assert.deepEqual(E.castError(s, give(s, 0, 'fireball')), { code: 'mana', text: 'Needs 2 mana' });
  act(s, { type: 'endTurn' });
  assert.equal(code('vengeance'), 'hand', 'not your turn: not castable');
});

test('targetError: filter, range, conditions (damaged, engaged, near ally kind)', () => {
  const s = game();
  const own = put(s, 'grunt', 0, -14, 3), foe = put(s, 'grunt', 1, -14, 4.4);
  const bolt = give(s, 0, 'bolt'), shortshot = give(s, 0, 'shortshot');
  assert.equal(E.targetError(s, bolt, 0, { id: own.id }).code, 'filter');
  assert.equal(E.targetError(s, shortshot, 0, { x: 0, z: 0 }).code, 'range');
  const mend = give(s, 0, 'mend');
  assert.equal(E.targetError(s, mend, 0, { id: own.id }).code, 'cond');
  own.hp = 2;
  assert.equal(E.targetError(s, mend, 0, { id: own.id }), null);
  const duel = give(s, 0, 'duel');
  assert.equal(E.targetError(s, duel, 0, { id: foe.id }), null, 'foe is engaged with own');
  foe.z = 10;
  assert.equal(E.targetError(s, duel, 0, { id: foe.id }).code, 'cond');
  const rally = give(s, 0, 'rally');
  assert.equal(E.targetError(s, rally, 0, { x: -10, z: 0 }).code, 'cond');
  put(s, 'banner', 0, -11, 0);
  assert.equal(E.targetError(s, rally, 0, { x: -10, z: 0 }), null);
  assert.equal(typeof E.targetError(s, rally, 0, { x: -10, z: 0, id: 'e1' }).text, 'string');
});

test('conduit: a conduit unit extends spell range and becomes the cone/line origin', () => {
  const s = game();
  const uid = give(s, 0, 'conduitLance');
  const at = { x: -4, z: 12 };
  assert.equal(E.targetError(s, uid, 0, at).code, 'range');
  const m = put(s, 'mystic', 0, -8, 12);
  assert.equal(E.targetError(s, uid, 0, at), null);
  assert.equal(E.getCastOrigin(s, uid, [at]), m.id);
  const foe = put(s, 'grunt', 1, -2, 12);
  const r = act(s, { type: 'cast', cardUid: uid, targets: [at] });
  assert.equal(foe.hp, 2);
  const area = ids(r, 'areaEffect')[0];
  assert.equal(area.x, m.x, 'line starts at the conduit');
});

// ---------------------------------------------------------------- walls

test('walls: line formation facing a point, previewSummon, blocks movement and LoS', () => {
  const s = game();
  const uid = give(s, 0, 'wall');
  const targets = [{ x: -14, z: 0 }, { x: 0, z: 0 }];
  const prev = E.previewSummon(s, uid, targets);
  assert.equal(prev.length, 3);
  assert.ok(prev.every((p) => p.valid && near(p.x, -14, 1e-6)), 'perpendicular to the facing direction');
  assert.deepEqual(prev.map((p) => p.z), [-1.4, 0, 1.4].map((z) => prev[1].z + z));
  assert.equal(E.previewSummon(s, uid, [targets[0]]).length, 3, 'partial targets preview a default facing');
  s.players[0].mana = 5;
  act(s, { type: 'cast', cardUid: uid, targets });
  const segs = Object.values(s.entities).filter((e) => e.defId === 'stone');
  assert.equal(segs.length, 3);
  assert.ok(segs.every((e) => E.getStats(s, e.id).keywords.includes('blocker') && e.kind === 'emplacement'));
  const behind = put(s, 'grunt', 1, -10, 0), u = put(s, 'archer', 0, -17, 0);
  assert.equal(E.hasLoS(s, u, behind), false);
  toCombat(s);
  assert.equal(E.isValidMove(s, u.id, { x: -12.5, z: 0 }), false, 'own wall blocks the straight walk');
  assert.ok(E.pathTo(s, u.id, { x: -12.5, z: 0 }).length > 4.6);
  // a blocked segment is skipped, the others still rise
  put(s, 'grunt', 1, -14, 7.4);
  act(s, { type: 'nextPhase' });
  cast(s, 'wall', [{ x: -14, z: 6 }, { x: 0, z: 6 }]);
  assert.equal(Object.values(s.entities).filter((e) => e.defId === 'stone').length, 5);
});

// ---------------------------------------------------------------- artifacts

test('artifacts: placed in deploy range, untouchable except destroy, aura for the owner', () => {
  const s = game();
  cast(s, 'idol', [{ x: -14, z: 0 }]);
  const idol = Object.values(s.entities).find((e) => e.defId === 'idol');
  assert.equal(idol.kind, 'artifact'); assert.equal(idol.hp, null);
  const g = put(s, 'grunt', 0, -14, 1.5);
  put(s, 'grunt', 1, -12.7, 0);
  assert.equal(E.getStats(s, g.id).atk, 3);
  cast(s, 'fireball', [{ x: -14, z: 0 }]);
  assert.ok(s.entities[idol.id], 'area damage ignores artifacts');
  assert.ok(!E.isValidTarget(s, give(s, 0, 'nuke'), 0, { id: idol.id }), 'only artifact-kind specs target it');
  act(s, { type: 'endTurn' });
  toCombat(s);
  const f2 = put(s, 'grunt', 1, -12.6, -1.4);
  assert.equal(E.attackError(s, f2.id, idol.id).code, 'target');
  assert.ok(!E.getAttackTargets(s, f2.id).includes(idol.id));
  act(s, { type: 'endTurn' });
  cast(s, 'unmake', [{ id: idol.id }]);
  assert.ok(!s.entities[idol.id]);
  assert.ok(s.players[0].discard.some((c) => c.defId === 'idol'), 'card goes to its caster discard');
});

test('artifacts: captured at the start of a turn when alone next to it; sticky; mana-only abilities', () => {
  const s = game();
  cast(s, 'idol', [{ x: -14, z: 6 }]);
  const idol = Object.values(s.entities).find((e) => e.defId === 'idol');
  const foe = put(s, 'grunt', 1, -14, 8);
  const mine = put(s, 'grunt', 0, -14, 4);
  act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 0, 'contested: no flip');
  delete s.entities[mine.id];
  act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 0, 'only the active player captures');
  let r = act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 1);
  assert.ok(ids(r, 'artifactCaptured').some((e) => e.id === idol.id && e.owner === 1));
  assert.equal(E.getStats(s, foe.id).atk, 3, 'aura now serves the new owner');
  delete s.entities[foe.id];
  act(s, { type: 'endTurn' }); act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 1, 'sticky with nobody near');
  s.players[1].mana = 3;
  const h = s.players[1].hand.length + s.players[1].discard.length;
  act(s, { type: 'ability', unitId: idol.id, index: 0, targets: [] });
  act(s, { type: 'ability', unitId: idol.id, index: 0, targets: [] });
  assert.equal(s.players[1].mana, 1); assert.equal(s.players[1].hand.length + s.players[1].discard.length, h + 2);
  assert.equal(idol.ap, 0, 'no AP involved');
});

// ---------------------------------------------------------------- whole-engine properties

test('listLegalActions with walls and artifacts: every action applies; state stays JSON', () => {
  const s = game(5);
  put(s, 'grunt', 0, -14, 3); put(s, 'archer', 0, -12, -8); put(s, 'grunt', 1, -11, -3); put(s, 'mystic', 0, -15, -3);
  for (const id of ['wall', 'idol', 'conduitLance', 'mend', 'haste']) give(s, 0, id);
  s.players[0].mana = 9;
  for (let phase = 0; phase < 3; phase++) {
    const acts = E.listLegalActions(s);
    if (phase === 0) for (const id of ['wall', 'idol', 'conduitLance']) assert.ok(acts.some((a) => a.type === 'cast' && s.players[0].hand.find((c) => c.uid === a.cardUid)?.defId === id), id);
    for (const a of acts) {
      const c = structuredClone(s);
      assert.equal(E.validateAction(c, a), null, JSON.stringify(a));
      assert.ok(E.applyAction(c, a).ok);
      assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
    }
    act(s, { type: 'nextPhase' });
  }
});

test('determinism: identical action sequences give identical states', () => {
  const run = () => {
    const s = game(21);
    let k = 0;
    for (let i = 0; i < 300 && s.winner === null; i++) {
      const acts = E.listLegalActions(s);
      const pref = acts.filter((a) => a.type !== 'endTurn' && a.type !== 'nextPhase');
      act(s, pref.length && i % 5 ? pref[(k = (k * 7 + 3) % pref.length)] : acts[0]);
    }
    return JSON.stringify(s);
  };
  assert.equal(run(), run());
});
