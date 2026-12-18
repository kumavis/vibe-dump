// AI-vs-AI smoke on every map: 6 seeded games each, real decks and AI, run in worker threads.
// Every game must finish with a winner, every chosen action must be legal and apply ok.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { chooseAction } from '../src/ai/ai.js';

const GAMES_PER_MAP = 6;
const MAX_TURNS = 80;

function playGame(map, decks, seed) {
  E.setRegistry(data);
  const s = E.createGame({ decks, seed, map, controllers: ['ai', 'ai'] });
  const t0 = Date.now();
  let actions = 0;
  while (s.winner === null && s.turn <= MAX_TURNS) {
    const a = chooseAction(s);
    if (!a) throw new Error('AI returned no action mid-game');
    const err = E.validateAction(s, a);
    if (err) throw new Error(`illegal AI action (${err}) ${JSON.stringify(a)}`);
    const r = E.applyAction(s, a);
    if (!r.ok) throw new Error(`action failed: ${r.error}`);
    actions++;
  }
  return { winner: s.winner, turns: s.turn, actions, ms: Date.now() - t0, map: s.map };
}

if (!isMainThread) {
  parentPort.postMessage(workerData.jobs.map(([map, decks, seed]) => {
    try { return { map, seed, ...playGame(map, decks, seed) }; } catch (e) { return { map, seed, error: e.message }; }
  }));
} else {
  test('AI-vs-AI smoke: every map, 6 seeded games each, all finish with a winner', async () => {
    const decks = Object.keys(data.DECKS);
    const jobs = [];
    for (const map of Object.keys(E.MAPS)) {
      for (let i = 0; i < GAMES_PER_MAP; i++) {
        const d0 = decks[i % decks.length], d1 = decks[(i + 1 + Math.floor(i / decks.length)) % decks.length];
        jobs.push([map, [d0, d1], 101 + i]);
      }
    }
    const n = Math.max(1, Math.min(4, availableParallelism()));
    const parts = Array.from({ length: n }, (_, i) => jobs.filter((_, j) => j % n === i));
    const results = (await Promise.all(parts.map((part) => new Promise((resolve, reject) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { jobs: part } });
      w.once('message', resolve);
      w.once('error', reject);
    })))).flat();
    for (const r of results) {
      assert.equal(r.error, undefined, `${r.map} seed ${r.seed}: ${r.error}`);
      assert.ok(r.winner === 0 || r.winner === 1, `${r.map} seed ${r.seed}: no winner after ${r.turns} turns`);
    }
    for (const map of Object.keys(E.MAPS)) {
      const rs = results.filter((r) => r.map === map);
      const avg = (k) => (rs.reduce((a, r) => a + r[k], 0) / rs.length).toFixed(1);
      console.log(`${map}: ${rs.length} games, avg ${avg('turns')} player-turns, ${avg('actions')} actions, ${avg('ms')} ms; p0 won ${rs.filter((r) => r.winner === 0).length}`);
    }
  });
}
