import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { chooseAction } from '../src/ai/ai.js';

E.setRegistry(data);
const MAX_TURNS = 60;           // state.turn counts player-turns
const MAX_ACTIONS_PER_TURN = 150;

function playGame(decks, seed) {
  const s = E.createGame({ decks, seed, controllers: ['ai', 'ai'] });
  let perTurn = 0, turn = s.turn;
  while (s.winner === null && s.turn <= MAX_TURNS) {
    const a = chooseAction(s);
    assert.ok(a, 'AI returned no action mid-game');
    assert.equal(E.validateAction(s, a), null, `illegal AI action ${JSON.stringify(a)}`);
    const r = E.applyAction(s, a);
    assert.ok(r.ok, `action failed: ${r.error} ${JSON.stringify(a)}`);
    if (s.turn !== turn) { turn = s.turn; perTurn = 0; }
    assert.ok(++perTurn <= MAX_ACTIONS_PER_TURN, `turn ${s.turn}: AI looping`);
  }
  return s;
}

test('chooseAction returns null once the game is over', () => {
  const s = E.createGame({ decks: ['ashen', 'brass'], seed: 3 });
  s.winner = 0; s.phase = 'over';
  assert.equal(chooseAction(s), null);
});

test('AI never mutates the state it is given', () => {
  const s = E.createGame({ decks: ['brass', 'ashen'], seed: 11, controllers: ['ai', 'ai'] });
  for (let i = 0; i < 40 && s.winner === null; i++) {
    const before = JSON.stringify(s);
    const a = chooseAction(s);
    assert.equal(JSON.stringify(s), before);
    assert.ok(E.applyAction(s, a).ok);
  }
});

test('AI vs AI: 20 seeded full games end with a winner, balanced decks', () => {
  const stats = { ashen: { wins: 0, games: 0, len: 0 }, brass: { wins: 0, games: 0, len: 0 } };
  const seat = [0, 0];
  let total = 0;
  for (let g = 0; g < 20; g++) {
    const decks = g % 2 ? ['brass', 'ashen'] : ['ashen', 'brass'];
    const s = playGame(decks, 1000 + g);
    assert.notEqual(s.winner, null, `game ${g} (${decks}) had no winner by turn ${MAX_TURNS}`);
    const winDeck = s.players[s.winner].deckId;
    stats[winDeck].wins++;
    stats[winDeck].len += s.turn;
    for (const d of decks) stats[d].games++;
    seat[s.winner]++;
    total += s.turn;
  }
  for (const [d, x] of Object.entries(stats)) {
    console.log(`  ${d}: ${x.wins}/20 wins (${Math.round((x.wins / 20) * 100)}%), avg winning length ${x.wins ? (x.len / x.wins).toFixed(1) : '-'} player-turns`);
  }
  console.log(`  avg game ${(total / 20).toFixed(1)} player-turns; seat wins p0 ${seat[0]} / p1 ${seat[1]}`);
  for (const [d, x] of Object.entries(stats)) assert.ok(x.wins <= 15, `${d} wins ${x.wins}/20 - rebalance`);
});

test('AI handles mirror matches', () => {
  for (const d of ['ashen', 'brass']) {
    const s = playGame([d, d], 77);
    assert.notEqual(s.winner, null, `${d} mirror had no winner`);
  }
});
