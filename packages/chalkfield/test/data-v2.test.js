// v2 deck mechanics and the small generic engine additions they use: the `root` status,
// the per-turn `moved` flag with `notMoved` conditions (target, selector and trigger `cond`),
// `cast` triggers filtered by `cardKind`, and the `chain` selector.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';

E.setRegistry(data);

// p0 in main1 of turn 1, empty hands, rich in mana.
function board(decks = ['thornwild', 'stormglass'], map = 'crossroads') {
  const s = E.createGame({ decks, seed: 3, map });
  s.players[0].hand = []; s.players[1].hand = [];
  s.players[0].mana = 10;
  return { s, ctx: newCtx(), cmd: s.entities[s.players[0].commanderId] };
}
const give = (s, defId, p = 0) => { const uid = 'h' + s.nextId++; s.players[p].hand.push({ uid, defId }); return uid; };
const ok = (s, a) => { const r = E.applyAction(s, a); assert.ok(r.ok, r.error); return r; };
const toCombat = (s) => ok(s, { type: 'nextPhase' });

test('root: a rooted unit cannot move but can still attack; it wears off after its owner\'s turn', () => {
  const { s, ctx, cmd } = board();
  const foe = spawnEntity(s, ctx, 'storm_wave_knight', 1, { x: cmd.x + 5, z: 0 });
  ok(s, { type: 'ability', unitId: cmd.id, index: 1, targets: [{ id: foe.id }] }); // Entangle
  assert.ok(foe.statuses.some((st) => st.type === 'root'));
  ok(s, { type: 'endTurn' });
  assert.equal(s.active, 1);
  toCombat(s);
  assert.match(E.validateAction(s, { type: 'move', unitId: foe.id, to: { x: foe.x + 2, z: 0 } }), /Rooted/);
  assert.equal(E.getMoveInfo(s, foe.id).canMove, false);
  const near = spawnEntity(s, ctx, 'thorn_sporeling', 0, { x: foe.x - foe.radius - 0.55 - 0.5, z: 0 });
  assert.equal(E.validateAction(s, { type: 'attack', unitId: foe.id, targetId: near.id }), null, 'rooted units still attack');
  ok(s, { type: 'endTurn' });
  ok(s, { type: 'endTurn' });
  assert.ok(!foe.statuses.some((st) => st.type === 'root'), 'root lasted one of its owner\'s turns');
});

test('moved flag: set by voluntary moves only, reset every turn; notMoved cond on targets', () => {
  const { s, ctx, cmd } = board(['stormglass', 'thornwild']);
  const a = spawnEntity(s, ctx, 'storm_glass_golem', 0, { x: cmd.x + 3, z: 4 });
  const b = spawnEntity(s, ctx, 'storm_glass_golem', 0, { x: cmd.x + 3, z: -4 });
  a.ap = b.ap = 2;
  toCombat(s);
  ok(s, { type: 'move', unitId: a.id, to: { x: a.x + 2, z: a.z } });
  assert.equal(a.moved, true);
  assert.equal(b.moved, false);
  ok(s, { type: 'nextPhase' }); // main2
  const uid = give(s, 'storm_mistwalk');
  const where = { x: cmd.x + 6, z: 9 };
  assert.match(E.targetError(s, uid, 0, { id: a.id }).text, /not moved/);
  assert.equal(E.targetError(s, uid, 0, { id: b.id }), null);
  const apBefore = b.ap;
  ok(s, { type: 'cast', cardUid: uid, targets: [{ id: b.id }, where] });
  assert.ok(E.dist(b, where) < 1.5, 'teleported to the point');
  assert.equal(b.ap, apBefore + 1, '+1 AP');
  assert.equal(b.moved, false, 'teleports are not voluntary moves');
  ok(s, { type: 'endTurn' });
  assert.equal(a.moved, false, 'reset at the next turn start');
});

test('notMoved payoffs: Grove Heart heals only unmoved allies; Old Treant heals only if it stayed', () => {
  const { s, ctx, cmd } = board();
  spawnEntity(s, ctx, 'thorn_grove_heart', 0, { x: cmd.x + 4, z: 0 });
  const still = spawnEntity(s, ctx, 'thorn_grey_wolf', 0, { x: cmd.x + 4, z: 2 });
  const walker = spawnEntity(s, ctx, 'thorn_grey_wolf', 0, { x: cmd.x + 4, z: -2 });
  still.hp = walker.hp = 1;
  toCombat(s);
  ok(s, { type: 'move', unitId: walker.id, to: { x: walker.x + 0.5, z: walker.z - 0.5 } });
  ok(s, { type: 'endTurn' });
  assert.equal(still.hp, 4, 'unmoved wolf healed 3');
  assert.equal(walker.hp, 1, 'moved wolf not healed');

  const t = board();
  const treant = spawnEntity(t.s, t.ctx, 'thorn_old_treant', 0, { x: t.cmd.x + 5, z: 5 });
  const pal = spawnEntity(t.s, t.ctx, 'thorn_sporeling', 0, { x: t.cmd.x + 5, z: 7.2 });
  treant.hp = 5; pal.hp = 1; treant.ap = 2;
  ok(t.s, { type: 'endTurn' });
  assert.equal(treant.hp, 7);
  assert.equal(pal.hp, 3);
  ok(t.s, { type: 'endTurn' });
  toCombat(t.s);
  ok(t.s, { type: 'move', unitId: treant.id, to: { x: treant.x + 1, z: treant.z } });
  ok(t.s, { type: 'endTurn' });
  assert.equal(treant.hp, 7, 'moved: no heal');
});

test('thorns: a Thorn Wall segment hurts whatever attacks it', () => {
  const { s, cmd } = board(['stormglass', 'thornwild']);
  const ctx = newCtx();
  const wall = spawnEntity(s, ctx, 'thorn_wall_token', 1, { x: cmd.x + 2.2, z: 0 });
  toCombat(s);
  const hp = cmd.hp;
  ok(s, { type: 'attack', unitId: cmd.id, targetId: wall.id });
  assert.equal(cmd.hp, hp - 1);
});

test('cast triggers with cardKind: Lightning Rod and Tide Adept fire on spells only', () => {
  const { s, ctx, cmd } = board(['stormglass', 'thornwild']);
  spawnEntity(s, ctx, 'storm_lightning_rod', 0, { x: cmd.x + 3, z: 3 });
  const adept = spawnEntity(s, ctx, 'storm_tide_adept', 0, { x: cmd.x + 3, z: -3 });
  const near = spawnEntity(s, ctx, 'thorn_sporeling', 1, { x: cmd.x + 7, z: 3 });
  const far = spawnEntity(s, ctx, 'thorn_sporeling', 1, { x: cmd.x + 7, z: 7 });
  ok(s, { type: 'cast', cardUid: give(s, 'storm_glass_golem'), targets: [{ x: cmd.x - 2, z: 8 }] });
  assert.equal(near.hp, 4, 'a unit card is not a spell');
  assert.equal(adept.ap, 0);
  ok(s, { type: 'cast', cardUid: give(s, 'storm_gust'), targets: [{ x: cmd.x, z: -6 }] });
  assert.equal(near.hp, 3, 'nearest enemy within 5 spans of the rod took 1');
  assert.equal(far.hp, 4);
  assert.equal(adept.ap, 1, 'adept +1 AP per spell');
});

test('chain selector: Chain Lightning jumps to the nearest enemies within 3 spans, at most 3 hits', () => {
  const { s, ctx, cmd } = board(['stormglass', 'ashen']);
  const a = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: cmd.x + 6, z: 0 });
  const b = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: cmd.x + 6, z: 2.5 });
  const c = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: cmd.x + 6, z: 5 });
  const d = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: cmd.x + 6, z: 7.5 });
  const far = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: cmd.x + 6, z: -9 });
  const r = ok(s, { type: 'cast', cardUid: give(s, 'storm_chain_lightning'), targets: [{ id: a.id }] });
  assert.deepEqual([a, b, c, d, far].map((e) => e.hp), [1, 1, 1, 3, 3]);
  const arcs = r.events.filter((ev) => ev.type === 'areaEffect' && ev.chain);
  assert.equal(arcs.length, 2, 'one arc per jump');
  assert.ok(arcs.every((ev) => ev.shape === 'line' && ev.vfx === 'lightning'));
});

test('pulls and pushes: Harpoon drags a unit in; Wave Knight shoves its target into a wall for collision damage', () => {
  const { s, ctx, cmd } = board(['stormglass', 'ashen'], 'long_wall');
  const h = spawnEntity(s, ctx, 'storm_harpooner', 0, { x: -6, z: 0 });
  h.ap = 2;
  const foe = spawnEntity(s, ctx, 'ash_bone_colossus', 1, { x: -4, z: -6 });
  const d0 = E.dist(h, foe);
  ok(s, { type: 'ability', unitId: h.id, index: 0, targets: [{ id: foe.id }] });
  assert.ok(Math.abs(E.dist(h, foe) - (d0 - 3)) < 1e-6, 'pulled 3 spans');
  // Wave Knight next to an enemy with the great wall right behind it
  const k = spawnEntity(s, ctx, 'storm_wave_knight', 0, { x: -4.4, z: 5 });
  const v = spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: -2.2, z: 5 });
  toCombat(s);
  const hp = v.hp;
  ok(s, { type: 'attack', unitId: k.id, targetId: v.id });
  assert.ok(v.hp <= hp - 3 - 1 || !s.entities[v.id], 'attack damage plus collision damage against the wall');
  void cmd;
});

test('Bloodsap trades a unit\'s hp for 2 mana; Moonwell heals a damaged ally', () => {
  const { s, ctx, cmd } = board();
  const wolf = spawnEntity(s, ctx, 'thorn_grey_wolf', 0, { x: cmd.x + 3, z: 0 });
  s.players[0].mana = 0;
  ok(s, { type: 'ability', unitId: cmd.id, index: 0, targets: [{ id: wolf.id }] });
  assert.equal(wolf.hp, 2);
  assert.equal(s.players[0].mana, 2);
  const well = spawnEntity(s, ctx, 'thorn_moonwell', 0, { x: cmd.x + 3, z: 3 });
  ok(s, { type: 'ability', unitId: well.id, index: 0, targets: [{ id: wolf.id }] });
  assert.equal(wolf.hp, 4);
  assert.equal(s.players[0].mana, 1);
});

test('Seedstone grows nearby units by 1 max hp at the start of its owner\'s turn', () => {
  const { s, ctx, cmd } = board();
  spawnEntity(s, ctx, 'thorn_seedstone', 0, { x: cmd.x + 3, z: 0 });
  const w = spawnEntity(s, ctx, 'thorn_grey_wolf', 0, { x: cmd.x + 4.5, z: 0 });
  ok(s, { type: 'endTurn' });
  ok(s, { type: 'endTurn' });
  assert.equal(E.getStats(s, w.id).maxHp, 5);
  assert.equal(w.hp, 5);
});

test('deck registry: four decks with picker info', () => {
  assert.deepEqual(Object.keys(data.DECKS), ['ashen', 'brass', 'thornwild', 'stormglass']);
  for (const d of data.listDecks()) {
    assert.ok(d.name && d.blurb && /^#[0-9a-f]{6}$/i.test(d.color) && d.commanderName, d.id);
  }
});
