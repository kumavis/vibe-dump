import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeEngine, fakeRegistry, adapterPair, until, tick } from './net-helpers.js';
import { createNet, createReplica, runAi, parseGameId, linkFor, gameIdFromLocation, SCHEMA_VERSION } from '../src/net/index.js';
import * as engine from '../src/engine/index.js';
import * as data from '../src/data/index.js';
import { chooseAction } from '../src/ai/ai.js';

const doc = (actions, extra = {}) => ({
  schema: SCHEMA_VERSION, seed: 5, status: 'playing', createdBy: 'A',
  seats: [{ clientId: 'A', deck: 'red' }, { clientId: 'B', deck: 'blue' }], actions, ...extra,
});
const E = (seat, action, clientId = ['A', 'B'][seat]) => ({ seat, clientId, action });

test('replica: same doc in different chunkings -> identical state', () => {
  const acts = [E(0, { type: 'inc', by: 2 }), E(0, { type: 'pass' }), E(1, { type: 'inc', by: 3 }),
    E(1, { type: 'pass' }), E(0, { type: 'inc', by: 1 }), E(0, { type: 'win' })];
  const a = createReplica({ engine: fakeEngine }), b = createReplica({ engine: fakeEngine });
  const all = a.sync(doc(acts));
  assert.equal(all.length, 6);
  let n = 0;
  for (const k of [1, 3, 3, 6, 6]) n += b.sync(doc(acts.slice(0, k))).length;
  assert.equal(n, 6);
  assert.equal(JSON.stringify(a.state), JSON.stringify(b.state));
  assert.equal(a.state.winner, 0);
  const c = createReplica({ engine: fakeEngine });
  assert.equal(c.catchUp(doc(acts)).length, 0, 'catchUp reports no events');
  assert.equal(JSON.stringify(c.state), JSON.stringify(a.state));
});

test('replica: skips wrong-seat, illegal, throwing and post-game entries', () => {
  const r = createReplica({ engine: fakeEngine });
  const out = r.sync(doc([
    E(1, { type: 'inc', by: 9 }),   // wrong seat
    E(0, { type: 'inc', by: -1 }),  // illegal
    E(0, { type: 'boom' }),         // engine throws
    E(0, null),                     // malformed
    E(0, { type: 'inc', by: 4 }),
    E(0, { type: 'win' }),
    E(0, { type: 'inc', by: 4 }),   // after the game ended
  ]));
  assert.deepEqual(out.map((x) => x.index), [4, 5]);
  assert.equal(r.state.n, 9);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(r.applied), [false, false, false, false, true, true, false]);
});

test('replica: only the merged seat holder\'s entries count (AI seat: createdBy)', () => {
  const r = createReplica({ engine: fakeEngine });
  const acts = [E(0, { type: 'pass' }), E(1, { type: 'inc', by: 7 }, 'B'), E(1, { type: 'inc', by: 1 }, 'C'), E(1, { type: 'inc', by: 2 }, null)];
  r.sync(doc(acts));
  assert.deepEqual([0, 1, 2, 3].map(r.applied), [true, true, false, false]);
  assert.equal(r.state.n, 12);
  // a merge hands seat 1 to C (same deck): B's move is no longer C's, C's own entry now counts
  const out = r.sync(doc(acts, { seats: [{ clientId: 'A', deck: 'red' }, { clientId: 'C', deck: 'blue' }] }));
  assert.equal(out.rebuilt, true);
  assert.deepEqual([0, 1, 2, 3].map(r.applied), [true, false, true, false]);
  assert.equal(r.state.n, 6);
  const ai = createReplica({ engine: fakeEngine });
  ai.sync(doc([E(0, { type: 'pass' }), E(1, { type: 'inc', by: 3 }, 'B'), E(1, { type: 'inc', by: 4 }, 'A')],
    { seats: [{ clientId: 'A', deck: 'red' }, { clientId: 'A', deck: 'blue', ai: true }] }));
  assert.equal(ai.state.n, 9, 'only the creator drives the AI seat');
});

test('replica: lobby has no state; rewritten history rebuilds from scratch', () => {
  const r = createReplica({ engine: fakeEngine });
  assert.equal(r.sync(doc([], { status: 'lobby' })).length, 0);
  assert.equal(r.state, null);
  const x = E(0, { type: 'inc', by: 1 }), y = E(0, { type: 'inc', by: 10 }), z = E(0, { type: 'inc', by: 100 });
  r.sync(doc([x, y]));
  const out = r.sync(doc([x, z, y]));   // a merge interleaved a concurrent append
  assert.equal(out.rebuilt, true);
  assert.deepEqual(out.map((o) => o.index), [2], 'only entries past what the UI saw animate');
  assert.deepEqual(r.state.log, [1, 100, 10]);
  assert.equal(r.sync(doc([x, z, y])).length, 0);
});

test('replica: real engine, AI-generated game replays identically in any chunking', () => {
  engine.setRegistry(data);
  const live = engine.createGame({ decks: ['ashen', 'brass'], seed: 42, controllers: ['ai', 'ai'] });
  const actions = [];
  for (let i = 0; i < 150 && live.winner === null; i++) {
    let a;   // the AI is only a move source here; fall back if it trips over a rules change
    try { a = chooseAction(live) || { type: 'nextPhase' }; } catch { a = { type: 'endTurn' }; }
    const seat = live.active;
    if (engine.applyAction(live, JSON.parse(JSON.stringify(a))).ok) actions.push(E(seat, a, 'A'));
    else { engine.applyAction(live, { type: 'endTurn' }); actions.push(E(seat, { type: 'endTurn' }, 'A')); }
  }
  const d = (acts) => ({ schema: SCHEMA_VERSION, seed: 42, status: 'playing', createdBy: 'A', seats: [{ deck: 'ashen', ai: true }, { deck: 'brass', ai: true }], actions: acts });
  const a = createReplica({ engine, registry: data.registry }), b = createReplica({ engine, registry: data.registry });
  a.catchUp(d(actions));
  for (let k = 0; k <= actions.length; k += 7) b.sync(d(actions.slice(0, k)));
  b.sync(d(actions));
  assert.ok(actions.length > 20 && live.turn > 2);
  assert.equal(JSON.stringify(a.state), JSON.stringify(b.state));
  assert.equal(JSON.stringify(a.state), JSON.stringify(live));
});

const netOpts = (clientId, network) => ({ clientId, network, storage: false, engine: fakeEngine, registry: fakeRegistry });

test('net: online flow - join, start, alternate turns, replicas converge', async () => {
  const [pa, pb] = adapterPair();
  const A = await createNet(netOpts('A', [pa])), B = await createNet(netOpts('B', [pb]));
  try {
    const sa = A.createGame({ mode: 'online', deck: 'red', name: 'Ann', seed: 3 });
    assert.equal(sa.status, 'lobby');
    assert.deepEqual(sa.mySeats, [0]);
    assert.equal(sa.submit({ type: 'inc', by: 1 }).ok, false, 'no actions in lobby');
    const sb = await B.openGame(linkFor(sa, { origin: 'http://x', pathname: '/cf/' }));
    assert.equal(sb.role, 'spectator');
    assert.equal(sb.claimSeat(1, { deck: 'blue', name: 'Bob' }), true);
    await until(() => sa.doc.seats[1]);
    assert.equal(sa.start(), true);
    await until(() => sb.status === 'playing');
    const seen = [];
    sb.onChange(({ applied }) => seen.push(...applied));
    assert.equal(sb.submit({ type: 'inc', by: 5 }).error, 'Not your turn');
    const r = sa.submit({ type: 'inc', by: 2 });
    assert.deepEqual([r.ok, r.applied, r.events[0].type], [true, true, 'inc']);
    sa.submit({ type: 'pass' });
    await until(() => sb.state.active === 1);
    assert.equal(sa.submit({ type: 'inc', by: 1 }).ok, false);
    sb.submit({ type: 'inc', by: 4 });
    sb.submit({ type: 'win' });
    await until(() => sa.status === 'over' && sb.status === 'over');
    assert.equal(JSON.stringify(sa.state), JSON.stringify(sb.state));
    assert.equal(sa.state.n, 3 + 2 + 4);
    assert.deepEqual(seen.map((x) => x.index), [0, 1, 2, 3], 'remote and own actions reported once each');
  } finally { await A.close(); await B.close(); }
});

test('net: concurrent seat claims converge to one holder', async () => {
  const [ab, ba] = adapterPair(), [ac, ca] = adapterPair();
  const A = await createNet(netOpts('A', [ab, ac]));
  const B = await createNet(netOpts('B', [ba])), C = await createNet(netOpts('C', [ca]));
  try {
    const sa = A.createGame({ mode: 'online', deck: 'red' });
    const sb = await B.openGame(sa.url), sc = await C.openGame(sa.docId);
    ba.paused = true; ca.paused = true;   // partition: both claims are made blind
    assert.equal(sb.claimSeat(1, { deck: 'blue', name: 'B' }), true);
    assert.equal(sc.claimSeat(1, { deck: 'red', name: 'C' }), true);
    assert.deepEqual([sb.mySeats, sc.mySeats], [[1], [1]]);
    ba.resume(); ca.resume();
    await until(() => [sa, sb, sc].every((s) => s.doc.seats[1]?.clientId === sa.doc.seats[1]?.clientId)
      && sb.mySeats.length + sc.mySeats.length === 1);
    await tick(50);
    const holder = sa.doc.seats[1].clientId;
    assert.ok(holder === 'B' || holder === 'C');
    const [win, lose] = holder === 'B' ? [sb, sc] : [sc, sb];
    assert.deepEqual([win.role, lose.role], ['player', 'spectator']);
    assert.equal(lose.claimSeat(1, { deck: 'red' }), false);
  } finally { await A.close(); await B.close(); await C.close(); }
});

test('net: a seat lost in a claim race does not replay its moves under the winner', async () => {
  const [ab, ba] = adapterPair(), [ac, ca] = adapterPair();
  const A = await createNet(netOpts('A', [ab, ac]));
  const B = await createNet(netOpts('B', [ba])), C = await createNet(netOpts('C', [ca]));
  try {
    const sa = A.createGame({ mode: 'online', deck: 'red', seed: 1 });
    const sb = await B.openGame(sa.url), sc = await C.openGame(sa.url);
    ac.paused = ca.paused = true;
    sc.claimSeat(1, { deck: 'red', name: 'C' });
    sb.claimSeat(1, { deck: 'blue', name: 'B' });
    await until(() => sa.doc.seats[1]?.clientId === 'B');
    sa.start();
    await until(() => sb.status === 'playing');
    sa.submit({ type: 'pass' });
    await until(() => sb.state?.active === 1);
    assert.equal(sb.submit({ type: 'inc', by: 7 }).ok, true);
    await until(() => sa.state.n === 8);
    ac.resume(); ca.resume();
    await until(() => [sa, sb, sc].every((s) => s.doc.seats[1]?.clientId === sa.doc.seats[1]?.clientId && s.doc.actions.length === 2));
    await tick(50);
    const holder = sa.doc.seats[1].clientId;
    for (const s of [sa, sb, sc]) {
      assert.equal(s.state.n, holder === 'B' ? 8 : 1, 'the move counts only for its own author');
      assert.deepEqual(s.state.decks, sa.state.decks);
      assert.equal(s.replica.applied(1), holder === 'B');
    }
  } finally { await A.close(); await B.close(); await C.close(); }
});

test('net: schema mismatch opens read-only', async () => {
  const [pa, pb] = adapterPair();
  const A = await createNet(netOpts('A', [pa])), B = await createNet(netOpts('B', [pb]));
  try {
    const sa = A.createGame({ mode: 'online', deck: 'red' });
    sa.handle.change((d) => { d.schema = SCHEMA_VERSION + 1; });
    const sb = await B.openGame(sa.url);
    assert.equal(sb.schemaOk, false);
    assert.equal(sb.state, null, 'never replayed with the wrong rules');
    assert.equal(sb.claimSeat(1, { deck: 'blue' }), false);
    const hot = A.createGame({ mode: 'hotseat', deck: 'red' });
    hot.handle.change((d) => { d.schema = 0; });
    const r = hot.submit({ type: 'inc', by: 1 });
    assert.equal(r.ok, false);
    assert.match(r.error, /version/);
    assert.equal(hot.doc.actions.length, 0);
    assert.equal(hot.setNext('automerge:x'), false);
  } finally { await A.close(); await B.close(); }
});

test('net: hotseat holds both seats; ai mode driven by runAi on the creator', async () => {
  const A = await createNet(netOpts('A', []));
  try {
    const hot = A.createGame({ mode: 'hotseat', deck: 'red' });
    assert.deepEqual([hot.status, hot.mySeats, hot.doc.seats[1].deck], ['playing', [0, 1], 'blue']);
    hot.submit({ type: 'pass' });
    assert.equal(hot.submit({ type: 'inc', by: 2 }).ok, true, 'seat 1 is also mine');

    const ai = A.createGame({ mode: 'ai', deck: 'blue', seed: 1 });
    assert.deepEqual([ai.mySeats, ai.doc.seats[1].ai, ai.doc.seats[1].deck], [[0], true, 'red']);
    let calls = 0;
    const stop = runAi(ai, (st) => (++calls === 1 ? { type: 'inc', by: 7 } : { type: 'pass' }), { delay: 1 });
    ai.submit({ type: 'pass' });
    await until(() => ai.state.active === 0);
    stop();
    assert.equal(ai.state.n, 8);
    assert.equal(ai.submit({ type: 'inc', by: 1 }, { seat: 1 }).ok, false);
  } finally { await A.close(); }
});

test('net: links and bad / missing games', async () => {
  const A = await createNet(netOpts('A', []));
  try {
    const s = A.createGame({ mode: 'ai', deck: 'red' });
    const link = linkFor(s, { origin: 'https://h', pathname: '/vibe-dump/chalkfield/', search: '' });
    assert.equal(link, 'https://h/vibe-dump/chalkfield/#g=' + s.docId);
    assert.equal(gameIdFromLocation({ hash: '#g=' + s.docId }), s.docId);
    assert.equal(parseGameId(s.url), s.docId);
    assert.equal(gameIdFromLocation({ hash: '#art' }), null);
    await assert.rejects(A.openGame('nonsense'), /not a valid game link/);
    const B = await createNet(netOpts('B', []));
    await assert.rejects(B.openGame(s.url, { timeout: 500 }), /not found|Timed out/);
    await B.close();
  } finally { await A.close(); }
});

test('net: reassigning net.clientId applies to games opened afterwards', async () => {
  const A = await createNet(netOpts('X', []));
  try {
    const g = A.createGame({ mode: 'ai', deck: 'red' });
    A.clientId = 'Y';
    assert.deepEqual((await A.openGame(g.url)).mySeats, [], 'Y is a spectator of X\'s game');
    A.clientId = 'X';
    const again = await A.openGame(g.url);
    assert.deepEqual([again.mySeats, again.isCreator], [[0], true]);
    A.clientId = 'Y';
    assert.equal(A.createGame({ mode: 'hotseat', deck: 'red' }).doc.createdBy, 'Y');
  } finally { await A.close(); }
});

test('replica: doc.map goes to createGame; a different map is a different game', () => {
  const seen = [];
  const spy = { ...fakeEngine, createGame: (o) => { seen.push(o.map); return fakeEngine.createGame(o); } };
  const r = createReplica({ engine: spy });
  r.sync(doc([E(0, { type: 'inc', by: 1 })], { map: 'long_wall' }));
  assert.deepEqual(seen, ['long_wall']);
  r.sync(doc([E(0, { type: 'inc', by: 1 })], { map: 'long_wall' }));
  assert.equal(seen.length, 1, 'same game: no rebuild');
  const out = r.sync(doc([E(0, { type: 'inc', by: 1 })], { map: 'twin_keeps' }));
  assert.equal(out.rebuilt, true);
  assert.deepEqual(seen, ['long_wall', 'twin_keeps']);
  createReplica({ engine: spy }).sync(doc([]));
  assert.equal(seen[2], undefined, 'no map field: engine default');
  // the real engine builds the map; an unknown map leaves nothing to replay
  const real = createReplica({ engine, registry: data.registry });
  const d = (map) => ({ schema: SCHEMA_VERSION, seed: 9, map, status: 'playing', createdBy: 'A', seats: [{ deck: 'ashen', ai: true }, { deck: 'brass', ai: true }], actions: [] });
  real.sync(d('twin_keeps'));
  assert.equal(real.state.map, 'twin_keeps');
  assert.ok(real.state.obstacles.some((o) => o.shape === 'wall'));
  const warn = console.warn; console.warn = () => {};
  try { real.sync(d('atlantis')); } finally { console.warn = warn; }
  assert.equal(real.state, null);
});

test('net: createGame stores the map (default crossroads); a rematch with the same map keeps it', async () => {
  const A = await createNet({ clientId: 'A', network: [], storage: false, engine, registry: data.registry });
  try {
    const plain = A.createGame({ mode: 'ai', deck: 'ashen', seed: 2 });
    assert.equal(plain.doc.map, 'crossroads');
    assert.equal(plain.state.map, 'crossroads');
    const g = A.createGame({ mode: 'hotseat', deck: 'ashen', seed: 3, map: 'four_corners' });
    assert.deepEqual([g.doc.map, g.state.map, g.state.wells.length], ['four_corners', 'four_corners', 5]);
    assert.equal(g.submit({ type: 'endTurn' }).ok, true);
    const d = g.doc;
    const re = A.createGame({ mode: d.mode, seats: d.seats, deck: d.seats[0].deck, map: d.map });   // as main.js rematch()
    assert.deepEqual([re.doc.map, re.state.map, re.doc.status], ['four_corners', 'four_corners', 'playing']);
    assert.throws(() => A.createGame({ mode: 'ai', deck: 'ashen', map: 'atlantis' }), /Unknown map/);
  } finally { await A.close(); }
});
