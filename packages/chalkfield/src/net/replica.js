// Deterministic replayer: turns a game doc's append-only `actions` log into engine state.
// Every client runs the same entries through the same engine from the same seed, so every
// client reaches the same state. Wrong-seat, post-game, illegal and throwing entries are
// skipped (identically everywhere, because the skip decision only reads replayed state and the
// merged doc). Each entry carries the clientId that wrote it; an entry is only valid if that
// client holds the seat in the merged doc (the AI seat is held by `createdBy`). So when a
// concurrent seat claim resolves against someone who already played, their entries are skipped
// instead of being applied as the winner's moves.

const clone = (v) => JSON.parse(JSON.stringify(v ?? null));

// Seat/deck/seed identity of the game a doc describes, or null while it is not playable yet.
function baseOf(doc) {
  const s = doc?.seats;
  if (!doc || doc.status === 'lobby' || !s?.[0] || !s?.[1]) return null;
  const decks = [s[0].deck, s[1].deck];
  const controllers = [s[0].ai ? 'ai' : 'human', s[1].ai ? 'ai' : 'human'];
  const holders = [0, 1].map((i) => (s[i].ai ? doc.createdBy : s[i].clientId) ?? null);
  const map = doc.map ?? undefined;   // engine default when absent
  return { key: JSON.stringify([doc.schema, doc.seed, map ?? null, decks, controllers, holders]), decks, controllers, holders, seed: doc.seed, map };
}

export function createReplica({ engine, registry } = {}) {
  if (!engine?.createGame || !engine?.applyAction) throw new Error('createReplica: engine with createGame/applyAction required');
  let state = null, key = null;
  let prints = [];   // JSON of every entry already processed (applied or skipped)
  let oks = [];      // whether entry i was applied

  function run(doc, live) {
    const out = [];
    out.rebuilt = false;
    const base = baseOf(doc);
    if (!base) {
      if (state) { state = null; key = null; prints = []; oks = []; out.rebuilt = true; }
      return out;
    }
    const entries = doc.actions || [];
    const now = Array.from(entries, (e) => JSON.stringify(e ?? null));
    let same = base.key === key && now.length >= prints.length;
    for (let i = 0; same && i < prints.length; i++) same = now[i] === prints[i];
    let quiet = 0;   // entries replayed without reporting events
    if (!same) {
      // New game, or a merge rewrote history we already applied: rebuild from scratch.
      // Entries the UI already saw (same game) are replayed silently; the rest animate.
      quiet = base.key === key ? prints.length : 0;
      out.rebuilt = true;
      key = base.key; prints = []; oks = [];
      try {
        state = engine.createGame({ decks: base.decks, seed: base.seed, controllers: base.controllers,
          ...(base.map != null && { map: base.map }), ...(registry && { registry }) });
      } catch (err) {   // e.g. a seat claimed with an unknown deck or an unknown map: nothing to replay
        console.warn('chalkfield: cannot set up game', err);
        state = null; key = null;
        return out;
      }
    }
    for (let i = prints.length; i < now.length; i++) {
      const entry = clone(entries[i]);
      let res = null;
      if (entry && state.winner == null && entry.seat === state.active && entry.action
        && entry.clientId != null && entry.clientId === base.holders[entry.seat]) {
        try { res = engine.applyAction(state, entry.action); } catch (err) { res = { ok: false, error: String(err) }; }
      }
      prints.push(now[i]);
      oks.push(!!res?.ok);
      if (res?.ok && live && i >= quiet) out.push({ index: i, seat: entry.seat, action: entry.action, events: res.events || [] });
    }
    return out;
  }

  return {
    get state() { return state; },
    /** number of doc entries processed so far (applied or skipped) */
    get length() { return prints.length; },
    /** true if entry i was applied, false if skipped, undefined if not processed yet */
    applied: (i) => oks[i],
    sync: (doc) => run(doc, true),
    catchUp: (doc) => run(doc, false),
    reset() { state = null; key = null; prints = []; oks = []; },
  };
}
