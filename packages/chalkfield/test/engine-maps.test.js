// v2 engine: maps, wall obstacles (collision, LoS, pathing, push), combat-juice event fields.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E, CARDS, REG, put, give, act, fail, cast, cmdOf, near, toCombat } from './engine-fixture.js';

const onMap = (map, seed = 1, reg = REG) => E.createGame({ decks: ['red', 'blue'], seed, registry: reg, map });
const wall = (id, x1, z1, x2, z2, thickness = 1) => ({ id, shape: 'wall', prop: 'rampart', x1, z1, x2, z2, thickness });
// A bare field (crossroads without its props) with the given walls.
function walled(...walls) {
  const s = onMap('crossroads');
  s.obstacles = walls;
  return s;
}
const ends = (o) => [{ x: o.x1, z: o.z1 }, { x: o.x2, z: o.z2 }];
const surfaceGap = (a, b) => {   // distance between two obstacles' surfaces
  const d = (o, p) => E.coreDist(o, p);
  let core;
  if (E.isWall(a) && E.isWall(b)) {
    const [p, q] = ends(a), [r, t] = ends(b);
    core = Math.min(d(b, p), d(b, q), d(a, r), d(a, t));
    // crossing spines
    const o = (u, v, w) => (v.x - u.x) * (w.z - u.z) - (v.z - u.z) * (w.x - u.x);
    if (o(p, q, r) * o(p, q, t) < 0 && o(r, t, p) * o(r, t, q) < 0) core = 0;
  } else if (E.isWall(a)) core = d(a, b);
  else core = d(b, a);
  return core - E.obstacleR(a) - E.obstacleR(b);
};

// ---------------------------------------------------------------- map data

test('maps: five maps, listMaps, default crossroads = the v1 layout, unknown map throws', () => {
  assert.deepEqual(E.listMaps().map((m) => m.id), ['crossroads', 'twin_keeps', 'long_wall', 'four_corners', 'lanes']);
  for (const m of E.listMaps()) assert.ok(m.name && m.blurb);
  const s = E.createGame({ decks: ['red', 'blue'], seed: 3, registry: REG });
  assert.equal(s.map, 'crossroads');
  assert.deepEqual(s.wells.map((w) => [w.id, w.type, w.x, w.z, w.radius]), [['w0', 'archive', 0, 0, 2.5], ['w1', 'mana', 0, -11, 2.5], ['w2', 'mana', 0, 11, 2.5]]);
  assert.deepEqual(s.obstacles.map((o) => [o.id, o.prop, o.x, o.z, o.radius]), [['o0', 'siegeTower', 0, -5.5, 2], ['o1', 'barricade', -9, -4, 1.5],
    ['o2', 'barricade', 9, -4, 1.5], ['o3', 'ballista', -7, 8, 1.3], ['o4', 'ballista', 7, 8, 1.3]]);
  assert.deepEqual([cmdOf(s, 0), cmdOf(s, 1)].map((c) => [c.x, c.z]), [[-20, 0], [20, 0]]);
  assert.deepEqual(E.WELLS, E.MAPS.crossroads.wells, 'v1 alias');
  assert.throws(() => onMap('nowhere'), /unknown map/);
  const t = onMap('long_wall');
  assert.equal(t.map, 'long_wall');
  t.obstacles[0].x1 = 99;
  assert.notEqual(E.MAPS.long_wall.obstacles[0].x1, 99, 'state gets copies');
  assert.deepEqual(JSON.parse(JSON.stringify(t)), t, 'JSON-serialisable');
});

for (const map of Object.keys(E.MAPS)) {
  test(`maps: ${map} is mirror-symmetric, in the field, nothing overlaps, gates fit the largest base`, () => {
    const m = E.MAPS[map];
    const key = (o) => (E.isWall(o)
      ? ['w', o.prop, o.thickness, ...[[o.x1, o.z1], [o.x2, o.z2]].map(([x, z]) => `${x},${z}`).sort()].join('|')
      : ['c', o.prop, o.radius, `${o.x},${o.z}`].join('|'));
    const mirror = (o) => (E.isWall(o) ? { ...o, x1: -o.x1, x2: -o.x2 } : { ...o, x: -o.x });
    const fix = (v) => (Object.is(v, -0) ? 0 : v);
    const norm0 = (o) => (E.isWall(o) ? { ...o, x1: fix(o.x1), x2: fix(o.x2) } : { ...o, x: fix(o.x) });
    assert.deepEqual(m.obstacles.map((o) => key(norm0(mirror(o)))).sort(), m.obstacles.map((o) => key(norm0(o))).sort(), 'obstacles mirror');
    assert.deepEqual(m.wells.map((w) => `${w.type}|${w.radius}|${fix(-w.x)},${w.z}`).sort(), m.wells.map((w) => `${w.type}|${w.radius}|${fix(w.x)},${w.z}`).sort(), 'wells mirror');
    assert.deepEqual(m.commanders[1], { x: -m.commanders[0].x, z: m.commanders[0].z });
    const ids = [...m.obstacles, ...m.wells].map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, 'unique ids');
    for (const o of m.obstacles) {
      assert.ok(['circle', 'wall'].includes(o.shape), o.id);
      if (!E.isWall(o)) assert.ok(E.inArea && Math.abs(o.x) + o.radius <= 24 && Math.abs(o.z) + o.radius <= 16, `${o.id} in field`);
      else for (const p of ends(o)) assert.ok(Math.abs(p.x) <= 24 && Math.abs(p.z) <= 16, `${o.id} ends in field`);
    }
    // circles never overlap anything; walls only meet walls (corners)
    for (let i = 0; i < m.obstacles.length; i++) for (let j = i + 1; j < m.obstacles.length; j++) {
      const a = m.obstacles[i], b = m.obstacles[j], gap = surfaceGap(a, b);
      if (E.isWall(a) && E.isWall(b)) {
        assert.ok(gap <= 0 || gap >= E.GATE_MIN - 1e-9, `${a.id}/${b.id}: a gap of ${gap.toFixed(2)} is neither sealed nor a gate`);
      } else assert.ok(gap > 0.3, `${a.id}/${b.id} overlap or pinch (${gap.toFixed(2)})`);
    }
    // a wall end near the field edge either seals against it or leaves a full gate
    for (const o of m.obstacles.filter(E.isWall)) {
      for (const [ax, sgn, half] of [['x', 1, 24], ['x', -1, 24], ['z', 1, 16], ['z', -1, 16]]) {
        const g = Math.min(...ends(o).map((p) => half - sgn * p[ax])) - o.thickness / 2;
        assert.ok(g <= 0 || g >= E.GATE_MIN - 1e-9, `${o.id}: ${g.toFixed(2)} gap to the field edge`);
      }
    }
    for (const w of m.wells) {
      assert.ok(Math.abs(w.x) + w.radius <= 24 && Math.abs(w.z) + w.radius <= 16, `${w.id} in field`);
      for (const o of m.obstacles) assert.ok(!E.overlapsObstacle(w, w.radius, o), `well ${w.id} overlaps ${o.id}`);
      for (const v of m.wells) if (v !== w) assert.ok(E.dist(v, w) > v.radius + w.radius, `wells ${v.id}/${w.id} overlap`);
      for (const c of m.commanders) assert.ok(E.dist(c, w) > w.radius + 1.5, `well ${w.id} on a commander`);
    }
    for (const c of m.commanders) {
      for (const o of m.obstacles) assert.ok(!E.overlapsObstacle(c, E.MAX_BASE + 0.5, o), `commander spot crowded by ${o.id}`);
    }
  });

  test(`maps: ${map} - a ground base of the largest radius reaches every well and the enemy commander`, () => {
    // commanders as big as the biggest base the maps promise to fit
    const big = { ...CARDS.cmdA, stats: { ...CARDS.cmdA.stats, radius: E.MAX_BASE } };
    const reg = { getCard: (id) => (id === 'big' ? big : CARDS[id]), DECKS: { a: { ...REG.DECKS.red, commander: 'big' }, b: { ...REG.DECKS.blue, commander: 'big' } } };
    const s = E.createGame({ decks: ['a', 'b'], seed: 1, registry: reg, map });
    for (const p of [0, 1]) {
      const c = cmdOf(s, p), foe = cmdOf(s, 1 - p);
      const toFoe = E.pathTo(s, c.id, { x: foe.x + (c.x < foe.x ? -2 * E.MAX_BASE - 0.1 : 2 * E.MAX_BASE + 0.1), z: foe.z });
      assert.ok(toFoe, `player ${p} commander cannot walk to the enemy`);
      assert.ok(toFoe.length >= E.dist(c, foe) - 3.5);
      for (const w of s.wells) {
        const r = E.pathTo(s, c.id, w);
        assert.ok(r, `player ${p} cannot reach well ${w.id}`);
        assert.ok(Number.isFinite(E.walkDist(s, c.id, w, c)), 'walkDist agrees');
      }
    }
  });
}

test('maps: twin_keeps keeps are closed except through the gates, home wells inside, ranged fire blocked', () => {
  const s = onMap('twin_keeps');
  const u = put(s, 'sprinter', 0, -15, 0);
  const outside = { x: -8, z: 0 };
  const p = E.pathTo(s, u.id, outside);
  assert.ok(p && p.length > 7.2, 'walks round the gate pier, not through the rampart');
  assert.ok(p.path.some((q) => q.x > -12.6 && q.x < -11.4 && Math.abs(Math.abs(q.z) - 4.5) < 2), 'passes through a gate');
  assert.equal(E.hasLoS(s, { x: -15, z: 0 }, { x: -6, z: 0 }), false, 'rampart blocks sight');
  assert.equal(E.hasLoS(s, { x: -15, z: -4.5 }, { x: -6, z: -4.5 }), true, 'gate is open');
  assert.deepEqual(s.wells.map((w) => w.type).sort(), ['archive', 'archive', 'mana', 'mana', 'mana', 'mana']);
  for (const w of s.wells) {
    if (w.type === 'mana') assert.ok(Math.abs(w.x) - w.radius > 12.5 && Math.abs(w.z) + w.radius < 8.5, `well ${w.id} inside a keep`);
    else assert.ok(Math.abs(w.x) + w.radius < 11.5 && Math.abs(w.x) > 7 && w.z === 0, `archive ${w.id} just outside the front wall`);
  }
});

test('maps: twin_keeps deploy line - inside the keep, not on the ramparts, not ahead of the commander', () => {
  const s = onMap('twin_keeps');
  const uid = give(s, 0, 'grunt');
  assert.equal(E.isValidTarget(s, uid, 0, { x: -21.5, z: 4 }), true);
  assert.equal(E.isValidTarget(s, uid, 0, { x: -22, z: -7.5 }), true, 'room along the back of the keep');
  assert.equal(E.targetError(s, uid, 0, { x: -22, z: -9 }).code, 'blocked', 'on the rampart');
  assert.equal(E.targetError(s, uid, 0, { x: -15, z: 0 }).code, 'line');
  // several units fit inside the keep behind the commander line
  let n = 0;
  for (let z = -7.5; z <= 7.5; z += 1.5) for (const x of [-23, -21.5]) {
    if (E.isValidTarget(s, uid, 0, { x, z })) { put(s, 'grunt', 0, x, z, false); n++; }
  }
  assert.ok(n >= 12, `only ${n} spots`);
  act(s, { type: 'endTurn' });
  const v = give(s, 1, 'grunt');
  assert.equal(E.isValidTarget(s, v, 0, { x: 21.5, z: -4 }), true);
  assert.equal(E.targetError(s, v, 0, { x: 22, z: 9 }).code, 'blocked');
});

// ---------------------------------------------------------------- walls in rules

test('walls: block placement, summons and teleports land off them', () => {
  const s = walled(wall('W', -10, -6, -10, 6));
  const uid = give(s, 0, 'grunt');
  assert.equal(E.targetError(s, uid, 0, { x: -10.4, z: 0 }).code, 'line');
  const s2 = walled(wall('W', -21.5, -6, -21.5, 6));
  const g = give(s2, 0, 'grunt');
  assert.equal(E.targetError(s2, g, 0, { x: -21.5, z: 3 }).code, 'blocked');
  assert.equal(E.targetError(s2, g, 0, { x: -22.3, z: 3 }).code, 'blocked', 'base would overlap the wall');
  assert.equal(E.isValidTarget(s2, g, 0, { x: -22.7, z: 3 }), true);
  cast(s2, 'raise', [{ x: -21.5, z: 4 }]);
  const spawned = Object.values(s2.entities).filter((e) => e.defId === 'weakling');
  assert.ok(spawned.length >= 1);
  for (const e of spawned) assert.ok(!E.overlapsObstacle(e, e.radius, s2.obstacles[0]), 'summons avoid the wall');
});

test('walls: block line of sight for attacks, spells and cones; flying sees no exception', () => {
  const s = walled(wall('W', 0, -6, 0, 6));
  const a = put(s, 'sniper', 0, -3, 3), t = put(s, 'grunt', 1, 3, 0), t2 = put(s, 'grunt', 1, 3, 14);
  toCombat(s);
  assert.equal(E.attackError(s, a.id, t.id).code, 'los');
  assert.equal(E.attackError(s, a.id, t2.id), null, 'round the end');
  assert.equal(E.hasLoS(s, a, t), false);
  assert.equal(E.hasLoS(s, { x: -3, z: 6.4 }, { x: 3, z: 6.4 }), false, 'the rounded end still blocks');
  assert.equal(E.hasLoS(s, { x: -3, z: 6.6 }, { x: 3, z: 6.6 }), true, 'just past the end (thickness 1)');
  // cone from a commander standing behind the wall hits nothing beyond it
  const c = cmdOf(s, 0);
  c.x = -2; c.z = 0;
  const hit = E.previewArea(s, { shape: 'cone', angle: 30, length: 12 }, c, { x: 5, z: 0 });
  assert.ok(!hit.includes(t.id), 'the wall shields the target from the cone');
  c.z = 9;
  assert.ok(E.previewArea(s, { shape: 'cone', angle: 30, length: 12 }, c, { x: 3, z: 14 }).includes(t2.id), 'past the end it hits');
});

test('walls: paths round a wall end with the exact geodesic', () => {
  const s = walled(wall('W', 0, -5, 0, 5));
  const u = put(s, 'sprinter', 0, -3, 0);   // radius 0.6 -> caps inflate to R = 1.1
  const p = E.pathTo(s, u.id, { x: 3, z: 0 });
  const R = 1.1, C = { x: 0, z: 5 }, d = Math.hypot(3, 5), t = Math.sqrt(d * d - R * R);
  const angACB = 2 * Math.atan2(3, 5);
  const expect = 2 * t + R * (2 * Math.PI - angACB - 2 * Math.acos(R / d)) - 0; // around one cap
  assert.ok(Math.abs(p.length - expect) < 1e-6, `${p.length} vs ${expect}`);
  for (let i = 1; i < p.path.length; i++) {
    const [a, b] = [p.path[i - 1], p.path[i]];
    // every chord stays clear of the inflated wall
    for (let f = 0; f <= 1; f += 0.05) {
      const q = { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
      assert.ok(E.coreDist(s.obstacles[0], q) >= R - 1e-3, 'path clips the wall');
    }
  }
  assert.ok(Math.abs(p.path.reduce((L, q, i) => L + (i ? E.dist(p.path[i - 1], q) : 0), 0) - p.length) / p.length < 0.003);
  assert.equal(E.dist(C, C), 0);
  // the budget is the geodesic: a move of 6 straight across is illegal, the clamp walks the detour
  toCombat(s);
  u.ap = 2;
  const sl = put(s, 'grunt', 0, -3, -3);
  assert.equal(E.isValidMove(s, sl.id, { x: 3, z: -3 }), false, 'move 5 cannot round the wall');
  const to = E.clampMove(s, sl.id, { x: 3, z: -3 });
  assert.ok(to && to.z < -5 && E.dist(to, { x: 3, z: -3 }) > 2, 'walks round the near end, short of the click');
});

test('walls: paths go through a gate; a gap narrower than the base is impassable; flying crosses', () => {
  const s = walled(wall('N', 0, -16, 0, -1.5), wall('S', 0, 1.5, 0, 16));   // clear gate width 2
  const u = put(s, 'sprinter', 0, -3, 4);    // r 0.6 fits
  const p = E.pathTo(s, u.id, { x: 3, z: 4 });
  assert.ok(p && p.length < 10);
  assert.ok(p.path.some((q) => Math.abs(q.x) < 1.2 && Math.abs(q.z) <= 0.4 + 1e-9), 'through the gate');
  const big = put(s, 'giant', 0, -3, -4);    // r 1.3 needs 2.6
  assert.equal(E.pathTo(s, big.id, { x: 3, z: -4 }), null);
  assert.equal(E.walkDist(s, big.id, big, { x: 3, z: -4 }), Infinity);
  assert.equal(E.clampMove(s, big.id, { x: 3, z: -4 })?.x < -1.2 || E.clampMove(s, big.id, { x: 3, z: -4 }) === null, true, 'never crosses');
  const b = put(s, 'bird', 0, -3, 8);
  const fp = E.pathTo(s, b.id, { x: 3, z: 8 });
  assert.equal(fp.length, 6);
  toCombat(s);
  act(s, { type: 'move', unitId: b.id, to: { x: 3, z: 8 } });
  act(s, { type: 'move', unitId: u.id, to: { x: 1.5, z: 0 } });
  assert.equal(fail(s, { type: 'move', unitId: big.id, to: { x: 3, z: -4 } }), 'Cannot reach that spot');
});

test('walls: a sealed corner (overlapping pieces) leaks nothing; an L-shaped wall is walked round', () => {
  const s = walled(wall('A', -10, -4, -4, -4), wall('B', -4, -4.3, -4, 4));
  const u = put(s, 'sprinter', 0, -6, -2);
  const p = E.pathTo(s, u.id, { x: -2, z: -6 });
  // inside the corner: must leave via the open side (x < -10 end or z > 4 end)
  assert.ok(p && p.length > 10, `leaked through the corner: ${p?.length}`);
  for (const q of p.path) for (const o of s.obstacles) assert.ok(E.coreDist(o, q) >= o.thickness / 2 + 0.6 - 1e-3);
});

test('walls: push into a wall stops at contact and deals collision damage', () => {
  const s = walled(wall('W', 0, -16, 0, 16));
  const t = put(s, 'grunt', 1, -2, 0);   // commander at (-20, 0) shoves +x
  const r = cast(s, 'shove', [{ id: t.id }]);
  assert.ok(near(t.x, -1.1, 0.01), `stopped at ${t.x}`);
  assert.equal(t.hp, 1, '2 spans lost -> 2 damage');
  const dmg = r.events.find((e) => e.type === 'damageDealt');
  assert.equal(dmg.cause, 'collision');
  assert.equal(dmg.lethal, false);
});

// ---------------------------------------------------------------- combat juice

test('events: attackDeclared ranged/vfx, damageDealt cause/vfx/lethal (attack, strike-back)', () => {
  const s = onMap('crossroads');
  const a = put(s, 'grunt', 0, -10, 10), t = put(s, 'grunt', 1, -8.6, 10);
  const sl = put(s, 'slinger', 0, -14, 12), w = put(s, 'weakling', 1, -10, 14);
  const ar = put(s, 'archer', 0, -13, 13);
  toCombat(s);
  let r = act(s, { type: 'attack', unitId: a.id, targetId: t.id });
  const decl = r.events.find((e) => e.type === 'attackDeclared');
  assert.deepEqual([decl.ranged, decl.vfx], [false, 'blade']);
  const dd = r.events.filter((e) => e.type === 'damageDealt');
  assert.deepEqual(dd.map((e) => [e.targetId, e.cause, e.vfx, e.lethal]), [[t.id, 'attack', 'blade', false], [a.id, 'strike', 'blade', false]]);
  r = act(s, { type: 'attack', unitId: ar.id, targetId: t.id });
  assert.deepEqual(r.events.find((e) => e.type === 'attackDeclared').ranged, true);
  assert.deepEqual(r.events.find((e) => e.type === 'attackDeclared').vfx, 'shell');
  assert.deepEqual(r.events.filter((e) => e.type === 'damageDealt').map((e) => [e.cause, e.vfx, e.lethal]), [['attack', 'shell', true]]);
  r = act(s, { type: 'attack', unitId: sl.id, targetId: w.id });
  assert.equal(r.events.find((e) => e.type === 'attackDeclared').vfx, 'arcane', 'def.attackVfx');
  assert.equal(r.events.find((e) => e.type === 'damageDealt').lethal, true);
});

test('events: spells carry vfx on stackResolved, areaEffect and damageDealt; burn/fatigue causes', () => {
  const s = onMap('crossroads');
  const t = put(s, 'grunt', 1, 5, 5);
  let r = cast(s, 'fireball', [{ x: 5, z: 5 }]);
  assert.equal(r.events.find((e) => e.type === 'stackResolved').vfx, 'fire');
  assert.equal(r.events.find((e) => e.type === 'areaEffect').vfx, 'fire');
  const dd = r.events.find((e) => e.type === 'damageDealt');
  assert.deepEqual([dd.cause, dd.vfx, dd.lethal], ['effect', 'fire', true]);
  r = cast(s, 'bolt', [{ id: cmdOf(s, 1).id }]);
  assert.equal(r.events.find((e) => e.type === 'stackResolved').vfx, null, 'no vfx -> null');
  assert.equal(t.hp <= 0, true);
  const u = put(s, 'grunt', 1, 8, 8);
  cast(s, 'burn', [{ id: u.id }]);
  s.players[1].library = [];
  r = act(s, { type: 'endTurn' });
  const causes = r.events.filter((e) => e.type === 'damageDealt').map((e) => [e.targetId, e.cause]);
  assert.deepEqual(causes, [[u.id, 'burn'], [cmdOf(s, 1).id, 'fatigue']]);
});

test('events: vfx fields are pass-through and never change state', () => {
  const run = (withVfx) => {
    const fb = CARDS.fireball.vfx, sv = CARDS.slinger.attackVfx;
    if (!withVfx) { delete CARDS.fireball.vfx; delete CARDS.slinger.attackVfx; }
    try {
      const s = onMap('long_wall', 4);
      const a = put(s, 'slinger', 0, -3, 5), t = put(s, 'grunt', 1, -7, 5);
      put(s, 'grunt', 1, -6, -6);
      cast(s, 'fireball', [{ x: -6, z: -6 }]);
      toCombat(s);
      act(s, { type: 'attack', unitId: a.id, targetId: t.id });
      return JSON.stringify({ ...s, log: [] });
    } finally { CARDS.fireball.vfx = fb; CARDS.slinger.attackVfx = sv; }
  };
  assert.equal(run(true), run(false));
});

// ---------------------------------------------------------------- melee vs walls

test('walls: no melee, strike-back or engagement through a map wall (long_wall)', () => {
  const s = onMap('long_wall');
  toCombat(s);
  // the wall spine is x=0, thickness 1.2: both bases touch it, edge gap 1.22 < meleeRange
  const a = put(s, 'grunt', 0, -1.21, 5), t = put(s, 'grunt', 1, 1.21, 5);
  assert.ok(E.edgeDist(a, t) <= E.RULES.meleeRange);
  assert.equal(E.hasLoS(s, a, t), false);
  assert.equal(E.isEngaged(s, a), false);
  assert.equal(E.isEngaged(s, t), false);
  assert.deepEqual(E.engagers(s, a), []);
  assert.equal(E.getMoveInfo(s, a.id).apCost, E.RULES.moveAp, 'no engaged surcharge');
  assert.equal(E.attackError(s, a.id, t.id)?.code, 'los');
  assert.ok(!E.getAttackTargets(s, a.id).includes(t.id));
  fail(s, { type: 'attack', unitId: a.id, targetId: t.id });
  // an enemy across the wall does not engage the commander (commanderNotEngaged cards stay live) ...
  const c = cmdOf(s, 0);
  c.x = -1.61; c.z = -5;
  const foe = put(s, 'grunt', 1, 1.21, -5);
  assert.equal(E.isEngaged(s, c), false);
  assert.equal(E.getMoveInfo(s, c.id).apCost, E.RULES.moveAp);
  // ... and units on the same side of the wall still fight as before
  const b = put(s, 'grunt', 1, -2.5, 8);
  const a2 = put(s, 'grunt', 0, -2.5, 9.5);
  assert.deepEqual(E.engagers(s, a2).map((x) => x.id), [b.id]);
  act(s, { type: 'attack', unitId: a2.id, targetId: b.id });
  assert.ok(b.hp < E.getStats(s, b.id).maxHp && a2.hp < E.getStats(s, a2.id).maxHp, 'hit and struck back');
  assert.ok(foe);
});

test('walls: an artifact is not captured from across a map wall', () => {
  const s = walled(wall('w', 0, -16, 0, 16, 1));
  const idol = put(s, 'idol', 1, 1.2, 0);
  put(s, 'grunt', 0, -1.2, 0);   // inside capture reach by distance, but behind the wall
  act(s, { type: 'endTurn' });
  act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 1);
  put(s, 'grunt', 0, 2.4, 3);
  s.entities[Object.keys(s.entities).at(-1)].z = 0.9;
  act(s, { type: 'endTurn' });
  act(s, { type: 'endTurn' });
  assert.equal(idol.owner, 0, 'captured from the same side');
});
