// AI tests: purity, scenario behaviours, and seeded AI-vs-AI games through the real engine.
// The 60 balance games run in worker threads (this same file, `isMainThread` false) so the
// suite stays a few seconds per core.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';
import { chooseAction } from '../src/ai/ai.js';

E.setRegistry(data);
const MAX_TURNS = 60;           // state.turn counts player-turns
const MAX_ACTIONS_PER_TURN = 150;
const GAMES_PER_SIDE = 30;
const WALLS = new Set(['ash_bone_palisade', 'brass_riveted_barricade']);

// One full AI-vs-AI game. Throws on an illegal/failed action or a looping turn.
function playGame(decks, seed) {
  const s = E.createGame({ decks, seed, controllers: ['ai', 'ai'] });
  const c = { walls: 0, artifacts: 0, captures: 0, apEffects: 0, actions: 0 };
  let perTurn = 0, turn = s.turn;
  while (s.winner === null && s.turn <= MAX_TURNS) {
    const a = chooseAction(s);
    if (!a) throw new Error('AI returned no action mid-game');
    const err = E.validateAction(s, a);
    if (err) throw new Error(`illegal AI action (${err}) ${JSON.stringify(a)}`);
    const r = E.applyAction(s, a);
    if (!r.ok) throw new Error(`action failed: ${r.error} ${JSON.stringify(a)}`);
    c.actions++;
    if (s.turn !== turn) { turn = s.turn; perTurn = 0; }
    if (++perTurn > MAX_ACTIONS_PER_TURN) throw new Error(`turn ${s.turn}: AI looping`);
    for (const ev of r.events) {
      if (ev.type === 'cardPlayed') {
        if (WALLS.has(ev.defId)) c.walls++;
        if (data.getCard(ev.defId).kind === 'artifact') c.artifacts++;
      } else if (ev.type === 'artifactCaptured') c.captures++;
      else if (ev.type === 'apChanged') c.apEffects++;
    }
  }
  return { winner: s.winner, winDeck: s.winner === null ? null : s.players[s.winner].deckId, turns: s.turn, ...c };
}

if (!isMainThread) {
  parentPort.postMessage(workerData.jobs.map(([decks, seed]) => {
    try { return { decks, seed, ...playGame(decks, seed) }; } catch (e) { return { decks, seed, error: e.message }; }
  }));
} else {
  const runParallel = (jobs) => {
    const n = Math.max(1, Math.min(4, availableParallelism()));
    const parts = Array.from({ length: n }, (_, i) => jobs.filter((_, j) => j % n === i));
    return Promise.all(parts.map((part) => new Promise((resolve, reject) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { jobs: part } });
      w.once('message', resolve);
      w.once('error', reject);
    }))).then((r) => r.flat());
  };

  // A fresh game with p0 in main1, both libraries kept, the board cleared to the commanders.
  const scenario = (decks, seed = 9) => {
    const s = E.createGame({ decks, seed, controllers: ['ai', 'ai'] });
    s.players[0].hand = [];
    return { s, ctx: newCtx() };
  };
  const give = (s, defId) => { const uid = 'h' + s.nextId++; s.players[0].hand.push({ uid, defId }); return uid; };
  const playTurn = (s) => {
    const acts = [];
    for (let i = 0; i < 80 && s.active === 0 && s.winner === null; i++) {
      const a = chooseAction(s);
      assert.equal(E.validateAction(s, a), null, JSON.stringify(a));
      acts.push({ ...a, phase: s.phase });
      assert.ok(E.applyAction(s, a).ok);
    }
    return acts;
  };

  test('chooseAction returns null once the game is over', () => {
    const s = E.createGame({ decks: ['ashen', 'brass'], seed: 3 });
    s.winner = 0; s.phase = 'over';
    assert.equal(chooseAction(s), null);
  });

  test('AI never mutates the state it is given', () => {
    const s = E.createGame({ decks: ['brass', 'ashen'], seed: 11, controllers: ['ai', 'ai'] });
    for (let i = 0; i < 60 && s.winner === null; i++) {
      const before = JSON.stringify(s);
      const a = chooseAction(s);
      assert.equal(JSON.stringify(s), before);
      assert.ok(E.applyAction(s, a).ok);
    }
  });

  test('AI raises a wall between its commander and enemy shooters', () => {
    const { s, ctx } = scenario(['ashen', 'brass']);
    const cmd = s.entities[s.players[0].commanderId];
    const shooters = [spawnEntity(s, ctx, 'brass_rifleman', 1, { x: -9, z: 0 }), spawnEntity(s, ctx, 'brass_rifleman', 1, { x: -9, z: 3 })];
    const uid = give(s, 'ash_bone_palisade');
    const a = chooseAction(s);
    assert.equal(a.type, 'cast');
    assert.equal(a.cardUid, uid);
    assert.ok(E.applyAction(s, a).ok);
    assert.ok(shooters.some((f) => !E.hasLoS(s, f, cmd)), 'the wall cuts a line of sight to the commander');
    // no shooters, no wall
    const t = scenario(['brass', 'ashen']).s;
    give(t, 'brass_riveted_barricade');
    assert.equal(chooseAction(t).type, 'nextPhase');
  });

  test('AI captures an undefended enemy artifact and guards its own', () => {
    const { s, ctx } = scenario(['brass', 'ashen']);
    const relic = spawnEntity(s, ctx, 'ash_bone_reliquary', 1, { x: -8, z: 7 });
    const bot = spawnEntity(s, ctx, 'brass_automaton', 0, { x: -12, z: 7 });
    bot.ap = 2;
    E.applyAction(s, { type: 'nextPhase' });
    const a = chooseAction(s);
    assert.equal(a.type, 'move');
    assert.equal(a.unitId, bot.id);
    assert.ok(E.dist(a.to, relic) <= E.RULES.captureRadius + bot.radius, 'moved into capture range');

    const t = scenario(['brass', 'ashen']);
    const dyn = spawnEntity(t.s, t.ctx, 'brass_spark_dynamo', 0, { x: -10, z: 9 });
    spawnEntity(t.s, t.ctx, 'ash_thrall_token', 1, { x: -2, z: 9 });
    const guard = spawnEntity(t.s, t.ctx, 'brass_automaton', 0, { x: -14, z: 9 });
    guard.ap = 2;
    E.applyAction(t.s, { type: 'nextPhase' });
    const b = chooseAction(t.s);
    assert.equal(b.type, 'move');
    assert.ok(E.dist(b.to, dyn) <= E.RULES.captureRadius + guard.radius, 'stands by its threatened artifact');
  });

  test('AI walks its commander into range, then casts in main2', () => {
    const { s, ctx } = scenario(['ashen', 'brass']);
    spawnEntity(s, ctx, 'brass_rifleman', 1, { x: -4, z: 2 });
    spawnEntity(s, ctx, 'brass_automaton', 1, { x: -3, z: 0 });
    const uid = give(s, 'ash_pestilent_cloud');
    const cmd = s.entities[s.players[0].commanderId];
    const acts = playTurn(s);
    assert.ok(acts.some((a) => a.type === 'move' && a.unitId === cmd.id), 'commander advanced');
    assert.ok(acts.some((a) => a.type === 'cast' && a.cardUid === uid && a.phase === 'main2'), 'cloud cast after moving');
    assert.ok(!acts.some((a) => a.type === 'ability' && a.unitId === cmd.id && a.phase !== 'main2'), 'kept AP and mana for the spell');
  });

  test('AI reaps an ally to unlock a requirement-gated spell', () => {
    const { s, ctx } = scenario(['ashen', 'brass']);
    spawnEntity(s, ctx, 'ash_thrall_token', 0, { x: -16, z: 3 });
    spawnEntity(s, ctx, 'brass_rifleman', 1, { x: -13, z: -1 });
    spawnEntity(s, ctx, 'brass_rifleman', 1, { x: -13, z: 1 });
    const uid = give(s, 'ash_grave_howl');
    assert.ok(!E.canCast(s, uid));
    const acts = playTurn(s);
    const reap = acts.findIndex((a) => a.type === 'ability' && a.index === 1);
    const howl = acts.findIndex((a) => a.type === 'cast' && a.cardUid === uid);
    assert.ok(reap >= 0 && howl > reap, 'Reap, then Grave Howl');
  });

  test('AI deploys behind its commander line: guards level with the commander when enemies close in', () => {
    const { s, ctx } = scenario(['brass', 'ashen']);
    spawnEntity(s, ctx, 'ash_carrion_hound', 1, { x: -12, z: 1 });
    spawnEntity(s, ctx, 'ash_carrion_hound', 1, { x: -11, z: -2 });
    s.phase = 'main2';
    const uid = give(s, 'brass_automaton');
    const cmd = s.entities[s.players[0].commanderId];
    const a = chooseAction(s);
    assert.equal(a.type, 'cast');
    assert.equal(a.cardUid, uid);
    assert.ok(a.targets[0].x <= cmd.x + 1e-6, 'at or behind the line');
    assert.ok(E.dist(a.targets[0], cmd) - cmd.radius - 0.65 <= E.RULES.guardRadius, 'beside the commander');
  });

  test('AI walks its commander forward first, then deploys at the advanced line in main2', () => {
    for (const p of [0, 1]) {
      const { s } = scenario(['ashen', 'brass']);
      if (p === 1) { E.applyAction(s, { type: 'endTurn' }); s.players[1].hand = []; }
      const uid = 'h' + s.nextId++;
      s.players[p].hand.push({ uid, defId: 'ash_acolyte' });
      const cmd = s.entities[s.players[p].commanderId];
      const startX = cmd.x;
      const acts = [];
      for (let i = 0; i < 80 && s.active === p && s.winner === null; i++) {
        const a = chooseAction(s);
        assert.equal(E.validateAction(s, a), null, JSON.stringify(a));
        acts.push({ ...a, phase: s.phase, line: cmd.x });
        assert.ok(E.applyAction(s, a).ok);
      }
      const c = acts.find((a) => a.type === 'cast' && a.cardUid === uid);
      assert.ok(c, `seat ${p}: deployed`);
      assert.equal(c.phase, 'main2', `seat ${p}: held for main2`);
      assert.ok((c.line - startX) * (p === 0 ? 1 : -1) >= 4, `seat ${p}: commander advanced first`);
      assert.ok((c.targets[0].x - c.line) * (p === 0 ? -1 : 1) >= -1e-6, `seat ${p}: behind the advanced line`);
    }
  });

  test('AI grants AP to a unit that can use it', () => {
    const { s, ctx } = scenario(['brass', 'ashen']);
    spawnEntity(s, ctx, 'brass_tesla_coil', 0, { x: -15, z: -6 });
    const rifle = spawnEntity(s, ctx, 'brass_rifleman', 0, { x: -12, z: 0 });
    rifle.ap = 2;
    spawnEntity(s, ctx, 'ash_lantern_wraith', 1, { x: -5, z: 0 });
    const uid = give(s, 'brass_overclock');
    const a = chooseAction(s);
    assert.equal(a.type, 'cast');
    assert.equal(a.cardUid, uid);
    assert.deepEqual(a.targets, [{ id: rifle.id }]);
  });

  test(`AI vs AI: ${GAMES_PER_SIDE} seeded games per seat order end with a winner, decks balanced`, async () => {
    const jobs = [];
    for (const decks of [['ashen', 'brass'], ['brass', 'ashen']]) {
      for (let g = 0; g < GAMES_PER_SIDE; g++) jobs.push([decks, 1000 + g]);
    }
    const res = await runParallel(jobs);
    for (const r of res) assert.ok(!r.error, `${r.decks} seed ${r.seed}: ${r.error}`);
    for (const r of res) assert.notEqual(r.winner, null, `${r.decks} seed ${r.seed}: no winner by turn ${MAX_TURNS}`);
    const n = res.length;
    const wins = { ashen: 0, brass: 0 };
    const seat = [0, 0];
    for (const r of res) { wins[r.winDeck]++; seat[r.winner]++; }
    const avg = (k) => res.reduce((a, r) => a + r[k], 0) / n;
    const lens = res.map((r) => r.turns).sort((a, b) => a - b);
    const typical = res.filter((r) => r.turns >= 9 && r.turns <= 16).length;
    for (const [d, w] of Object.entries(wins)) console.log(`  ${d}: ${w}/${n} wins (${Math.round((100 * w) / n)}%)`);
    console.log(`  seat wins p0 ${seat[0]} / p1 ${seat[1]}; length avg ${avg('turns').toFixed(1)}, median ${lens[n >> 1]}, ` +
      `${typical}/${n} games in 9-16 player-turns (range ${lens[0]}-${lens[n - 1]})`);
    console.log(`  per game: walls ${avg('walls').toFixed(2)}, artifacts ${avg('artifacts').toFixed(2)}, ` +
      `captures ${avg('captures').toFixed(2)}, AP effects ${avg('apEffects').toFixed(2)}, actions ${avg('actions').toFixed(0)}`);
    for (const [d, w] of Object.entries(wins)) assert.ok(w / n <= 0.68, `${d} wins ${w}/${n} - rebalance`);
    assert.ok(avg('turns') >= 9 && avg('turns') <= 18, `average game ${avg('turns').toFixed(1)} player-turns`);
    assert.ok(typical >= n / 2, 'most games last 9-16 player-turns');
    for (const k of ['walls', 'artifacts', 'captures', 'apEffects']) assert.ok(avg(k) > 0, `${k} never happen`);
  });

  test('AI handles mirror matches', () => {
    for (const d of ['ashen', 'brass']) {
      const r = playGame([d, d], 77);
      assert.notEqual(r.winner, null, `${d} mirror had no winner`);
    }
  });
}
