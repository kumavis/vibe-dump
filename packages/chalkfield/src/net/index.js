// Chalkfield multiplayer: every game (vs AI, hotseat, online) is one Automerge document.
//
//   const net = await createNet({ syncUrl = SYNC_URL, storage = true, engine?, registry?,
//                                 clientId?, network?, wasmUrl? })
//     net.clientId   random id kept in localStorage (tabs of one browser share it). Writable:
//                    a new id applies to games created/opened afterwards (main.js adopts the
//                    stored id that holds a seat in the game being opened, see identity.js).
//     net.repo       the automerge-repo Repo
//     net.createGame({ mode:'ai'|'hotseat'|'online', deck, name, seed?, opponentDeck?, seats?, map? }) -> session
//         map: engine map id (default engine.DEFAULT_MAP / 'crossroads'), stored as doc.map and passed
//         to engine.createGame by every replica. Rematch: pass the old doc's map (main.js does).
//         seats (rematch): both seats copied as given, status 'playing'. Otherwise creator takes seat 0. ai: seat 1 = {ai:true, other deck}, status 'playing'.
//         hotseat: creator holds both seats, 'playing'. online: seat 1 null, status 'lobby'.
//     net.openGame(urlOrDocId, { timeout = 10000 }?) -> Promise<session>
//         accepts 'automerge:..', a bare documentId or a full link with #g=<id>.
//         Rejects with a plain-words Error on a bad link, not found, timeout or non-game doc.
//         A doc already in this repo / IndexedDB opens from there; the relay is attached only if
//         the game is online or not stored locally.
//     net.relayStatus  null (no relay attached) | 'connecting' | 'open' | 'offline'
//     net.close()
//
//   session
//     .url .docId .doc (snapshot) .state (replica state, null in lobby) .replica .handle
//     .role 'player'|'spectator'   .mySeats number[]   .status   .schemaOk   .isCreator
//     .canAct(seat)   true if this client may append for seat (own seat, or AI seat when creator)
//     .claimSeat(seat, { deck, name }) -> bool (false if not writable). After sync the doc is
//         the arbiter: whoever it lists holds the seat, the loser just sees mySeats without it.
//     .start() -> bool             lobby -> playing once both seats are filled (seat holders only)
//     .submit(action, { seat }?) -> { ok, error?, index?, events? }
//         appends only if status is 'playing', schema matches and this client holds the active
//         seat per the replica; pre-checks legality with engine.validateAction when available.
//         `events` = the engine events of that action (it is replayed synchronously).
//     .setNext(url)                rematch: others follow doc.next
//     .onChange(cb) -> unsubscribe   cb({ doc, applied, rebuilt, session }) on every local or
//         remote change. applied = [{ index, seat, action, events }] newly replayed (animate
//         these); rebuilt = state object was replaced (call view.sync(session.state)).
//     .close()
//
//   createReplica({ engine, registry? }) -> replica (see replica.js): .sync(doc) .catchUp(doc) .state
//   runAi(session, chooseAction, { delay = 400, gate? }?) -> stop()
//       Only on the createdBy client: while an AI seat is active, submits chooseAction(state).
//       `gate` is an optional async fn awaited before each move (e.g. wait for animations).
//   gameIdFromLocation(loc = location) -> documentId | null      (#g=<documentId>)
//   linkFor(sessionOrDocId, loc = location) -> 'https://.../chalkfield/#g=<documentId>'
//
// Doc: { schema, seed, map, mode, status:'lobby'|'playing'|'over', createdBy, createdAt,
//        seats:[{clientId,name,deck,ai?}|null, x2], actions:[{seat, clientId, action}], next?: url }
// An entry counts only if its clientId holds that seat in the merged doc (AI seat: createdBy).
// Schema mismatch: the session is read-only (schemaOk false, state stays null, every write refuses).
// The websocket relay is only attached for online games, so AI/hotseat never touch the network.
import { Repo, isValidAutomergeUrl, isValidDocumentId, interpretAsDocumentId, initializeWasm, Automerge } from '@automerge/automerge-repo/slim';
import { BroadcastChannelNetworkAdapter } from '@automerge/automerge-repo-network-broadcastchannel';
import { IndexedDBStorageAdapter } from '@automerge/automerge-repo-storage-indexeddb';
import * as engineConfig from '../engine/config.js';
import { createReplica } from './replica.js';

export { createReplica };
export const SYNC_URL = 'wss://sync.automerge.org';
export const SCHEMA_VERSION = engineConfig.SCHEMA_VERSION ?? 1;

let wasmReady = null;
function ensureWasm(wasmUrl) {
  if (Automerge.isWasmInitialized()) return Promise.resolve();
  return (wasmReady ||= (async () => {
    const url = wasmUrl || (await import('./wasm-url.js')).default;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Could not load the sync engine (' + res.status + ')');
    await initializeWasm(new Uint8Array(await res.arrayBuffer()));
  })().catch((e) => { wasmReady = null; throw e; }));
}

const randomId = () => (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36));

function storedClientId() {
  try {
    const ls = globalThis.localStorage;
    let id = ls?.getItem('chalkfield.clientId');
    if (!id) { id = randomId(); ls?.setItem('chalkfield.clientId', id); }
    return id;
  } catch { return randomId(); }
}

/** documentId from '#g=<id>' / 'automerge:<id>' / bare id / full link, else null */
export function parseGameId(input) {
  if (!input || typeof input !== 'string') return null;
  const s = input.trim();
  const m = s.match(/[#&?]g=([^&#\s]+)/);
  const id = m ? decodeURIComponent(m[1]) : s;
  if (isValidAutomergeUrl(id) || isValidDocumentId(id)) return interpretAsDocumentId(id);
  return null;
}

export function gameIdFromLocation(loc = globalThis.location) {
  return parseGameId(loc?.hash || '');
}

export function linkFor(target, loc = globalThis.location) {
  const id = typeof target === 'string' ? parseGameId(target) : target?.docId;
  const base = loc ? loc.origin + loc.pathname + (loc.search || '') : '';
  return base + '#g=' + id;
}

export async function createNet(opts = {}) {
  const { syncUrl = SYNC_URL, storage = true, network, wasmUrl } = opts;
  await ensureWasm(wasmUrl);
  const engine = opts.engine || await import('../engine/index.js');
  const registry = opts.registry || (opts.engine ? undefined : (await import('../data/index.js')).registry);
  const clientId = opts.clientId || storedClientId();

  const adapters = [];
  if (network) adapters.push(...network);
  else if (typeof BroadcastChannel !== 'undefined') adapters.push(new BroadcastChannelNetworkAdapter({ channelName: 'chalkfield' }));
  let storageAdapter;
  if (storage && typeof indexedDB !== 'undefined') {
    try { storageAdapter = new IndexedDBStorageAdapter('chalkfield'); } catch (e) { console.warn('chalkfield: no IndexedDB storage', e); }
  }
  const repo = new Repo({ network: adapters, storage: storageAdapter, peerId: clientId.slice(0, 8) + '-' + randomId() });

  let relay = null, relayAdapter = null;   // promise; the adapter is added on the first online game
  function ensureRelay() {
    if (!syncUrl || network || typeof WebSocket === 'undefined') return Promise.resolve();
    return (relay ||= import('./relay.js').then(({ RelayAdapter }) => {
      relayAdapter = new RelayAdapter(syncUrl);
      repo.networkSubsystem.addNetworkAdapter(relayAdapter);
    }).catch((e) => console.warn('chalkfield: relay unavailable', e)));
  }
  // Is the doc already here (open in this repo, or saved in IndexedDB)? Asking the network first
  // would mark it 'unavailable' before the relay is attached, which delays a join by ~30 s.
  async function isLocal(id) {
    if (repo.handles?.[id]?.isReady?.()) return true;
    try { return !!(await repo.storageSubsystem?.loadDocData(id)); } catch { return false; }
  }
  // Load a local doc; resolves null if it does not become ready in time.
  function findLocal(id, ms) {
    return new Promise((resolve) => {
      const t = setTimeout(() => resolve(null), ms);
      repo.find(id, { allowableStates: ['ready', 'unavailable'] })
        .then((h) => { clearTimeout(t); resolve(h.isReady() ? h : null); }, () => { clearTimeout(t); resolve(null); });
    });
  }

  const net = {
    clientId, repo, engine, registry, syncUrl,
    /** null (no relay attached: local only) | 'connecting' | 'open' | 'offline' */
    get relayStatus() { return relay ? (relayAdapter?.status || 'connecting') : null; },
    createGame(o = {}) {
      const { mode = 'ai', deck, name = 'Player' } = o;
      const { clientId } = net;   // may have been reassigned (see identity.js)
      const deckIds = Object.keys(registry?.DECKS || engine.getRegistry?.()?.DECKS || {});
      const other = o.opponentDeck || deckIds.find((d) => d !== deck) || deck;
      const seed = o.seed ?? ((Math.random() * 2 ** 31) >>> 0) + 1;
      const map = o.map ?? engine.DEFAULT_MAP ?? 'crossroads';
      if (engine.getMap && !engine.getMap(map)) throw new Error('Unknown map: ' + map);
      const me = { clientId, name, deck };
      const seat1 = mode === 'ai' ? { clientId, name: 'AI', deck: other, ai: true }
        : mode === 'hotseat' ? { clientId, name: o.name2 || 'Player 2', deck: other } : null;
      // o.seats (rematch): copy both seats as they were, so players keep theirs; starts playing.
      const seats = o.seats ? JSON.parse(JSON.stringify(o.seats)) : [me, seat1];
      const handle = repo.create({
        schema: SCHEMA_VERSION, seed, map, mode, status: mode === 'online' && !(seats[0] && seats[1]) ? 'lobby' : 'playing',
        createdBy: clientId, createdAt: Date.now(), seats, actions: [],
      });
      if (mode === 'online') ensureRelay();
      return makeSession(net, handle);
    },
    async openGame(input, { timeout = 10000 } = {}) {
      const id = parseGameId(input);
      if (!id) throw new Error('That is not a valid game link.');
      // A local (AI / hotseat) game we already have opens without ever touching the relay.
      const local = await isLocal(id) ? await findLocal(id, 15000) : null;
      if (local && local.doc()?.mode !== 'online') return checked(local);
      await ensureRelay();
      if (local) return checked(local);
      // 'unavailable' only means no peer had it yet (peers may still be connecting), so keep
      // waiting for it to arrive until the timeout.
      let handle, timer, poll;
      try {
        handle = await new Promise((resolve, reject) => {
          let h = null;
          timer = setTimeout(() => reject(new Error(h?.state === 'unavailable'
            ? 'Game not found: nobody reachable has it. Is the other player online?'
            : 'Timed out looking for that game. Is the other player online?')), timeout);
          repo.find(id, { allowableStates: ['ready', 'unavailable'] }).then((x) => {
            h = x;
            const check = () => { if (h.isReady()) resolve(h); else poll = setTimeout(check, 100); };
            check();
          }, reject);
        });
      } finally { clearTimeout(timer); clearTimeout(poll); }
      return checked(handle);
    },
    close: () => repo.shutdown(),
  };
  function checked(handle) {
    const doc = handle.doc();
    if (!doc || !Array.isArray(doc.actions) || !Array.isArray(doc.seats)) throw new Error('That link is not a Chalkfield game.');
    return makeSession(net, handle);
  }
  return net;
}

function makeSession(net, handle) {
  const { clientId } = net;
  const replica = createReplica({ engine: net.engine, registry: net.registry });
  const listeners = new Set();
  let closed = false, last = null;
  const doc = () => handle.doc();

  const s = {
    handle, replica,
    get url() { return handle.url; },
    get docId() { return handle.documentId; },
    get doc() { return doc(); },
    get state() { return replica.state; },
    get status() { return doc()?.status; },
    get schemaOk() { return doc()?.schema === SCHEMA_VERSION; },
    get isCreator() { return doc()?.createdBy === clientId; },
    get mySeats() { return (doc()?.seats || []).flatMap((x, i) => (x && !x.ai && x.clientId === clientId ? [i] : [])); },
    get role() { return s.mySeats.length ? 'player' : 'spectator'; },
    canAct(seat) {
      const d = doc(), x = d?.seats?.[seat];
      return !!x && (x.ai ? d.createdBy === clientId : x.clientId === clientId);
    },
    claimSeat(seat, { deck, name = 'Player' } = {}) {
      const d = doc();
      if (closed || !s.schemaOk || d.status !== 'lobby' || d.seats[seat] || s.mySeats.length || !deck) return false;
      handle.change((x) => { if (x.status === 'lobby' && !x.seats[seat]) x.seats[seat] = { clientId, name, deck }; });
      return true;
    },
    start() {
      const d = doc();
      if (closed || !s.schemaOk || d.status !== 'lobby' || !d.seats[0] || !d.seats[1] || !s.mySeats.length) return false;
      handle.change((x) => { if (x.status === 'lobby') x.status = 'playing'; });
      return true;
    },
    submit(action, { seat } = {}) {
      const d = doc(), st = replica.state;
      if (closed) return { ok: false, error: 'Session closed' };
      if (!s.schemaOk) return { ok: false, error: 'This game was made by a different version (read-only).' };
      if (d.status !== 'playing' || !st) return { ok: false, error: 'Game is not in progress' };
      if (st.winner != null) return { ok: false, error: 'Game over' };
      seat ??= st.active;
      if (seat !== st.active || !s.canAct(seat)) return { ok: false, error: 'Not your turn' };
      const plain = JSON.parse(JSON.stringify(action ?? null));
      const err = net.engine.validateAction?.(st, plain);
      if (err) return { ok: false, error: err };
      const index = d.actions.length;
      handle.change((x) => { x.actions.push({ seat, clientId, action: plain }); });
      refresh();   // no-op if the change event already replayed it
      const hit = last?.applied.find((a) => a.index === index);
      return { ok: true, index, applied: replica.applied(index), events: hit?.events || [] };
    },
    setNext(url) {
      if (closed || !s.schemaOk) return false;
      handle.change((x) => { x.next = url; });
      return true;
    },
    onChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    close() { closed = true; listeners.clear(); handle.off('change', refresh); },
  };

  function refresh() {
    if (closed) return;
    const d = doc();
    if (!d || replica.length === (d.actions?.length ?? 0) && lastHeads === headsOf()) return;
    lastHeads = headsOf();
    const ok = s.schemaOk;   // another version's game: never replay, never write
    const applied = ok ? replica.sync(d) : Object.assign([], { rebuilt: false });
    last = { applied };
    const ev = { doc: d, applied, rebuilt: applied.rebuilt, session: s };
    for (const cb of [...listeners]) { try { cb(ev); } catch (e) { console.error(e); } }
    // Mark the game over once replay shows a winner (any seat holder may write it; idempotent).
    if (ok && d.status === 'playing' && replica.state?.winner != null && s.mySeats.length) {
      queueMicrotask(() => { if (!closed) handle.change((x) => { if (x.status === 'playing') x.status = 'over'; }); });
    }
  }
  let lastHeads = null;
  const headsOf = () => (handle.heads?.() || []).join();

  if (s.schemaOk) replica.catchUp(doc());
  lastHeads = headsOf();
  handle.on('change', refresh);
  return s;
}

export function runAi(session, chooseAction, { delay = 400, gate } = {}) {
  let stopped = false, timer = null, fails = 0;
  const tick = () => {
    if (stopped || timer) return;
    const d = session.doc, st = session.state;
    if (!st || !session.isCreator || d.status !== 'playing' || st.winner != null) return;
    if (!d.seats[st.active]?.ai) return;
    timer = setTimeout(async () => {
      try {
        if (gate) await gate();
        const st2 = session.state;
        if (stopped || !st2 || st2.winner != null || !session.doc.seats[st2.active]?.ai) return;
        let a;
        try { a = chooseAction(st2) || { type: 'nextPhase' }; } catch (e) { console.warn('AI failed', e); a = { type: 'endTurn' }; }
        let r = session.submit(a);
        if (!r.ok || !r.applied) {
          fails++;
          console.warn('AI action rejected', a, r.error);
          if (fails >= 2) {
            r = session.submit({ type: 'endTurn' });
            if (!r.ok) { console.warn('AI stuck, stopping', r.error); stopped = true; }
            fails = 0;
          }
        } else fails = 0;
      } finally {
        timer = null;
        if (!stopped) setTimeout(tick, 0);   // continue even if nothing changed
      }
    }, delay);
  };
  const off = session.onChange(tick);
  tick();
  return () => { stopped = true; off(); clearTimeout(timer); timer = null; };
}
