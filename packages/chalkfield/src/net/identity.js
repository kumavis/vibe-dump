// Which clientId this tab plays as. Ids are kept in localStorage and reused (so a reload or a
// reopened link resumes your seat), but a Web Lock per id keeps two live tabs from sharing one
// (the second tab is then another player, which is how two tabs of one browser play each other).
//
//   const id = createIdentity({ local, session, locks, fresh })
//     local / session   { get(key) -> string|null, set(key, value) } (localStorage / sessionStorage)
//     locks             navigator.locks, or null (no Web Locks: every tab shares ids[0])
//     fresh             () -> new random id
//   await id.pick() -> clientId     this tab's own id (sessionStorage) if free, else the first free
//                                   stored id, else a new one. The lock is held for the tab's life.
//   await id.adopt(doc) -> clientId | null
//       Opening a game: if the current id neither holds a seat nor created it, but another stored
//       id with a free lock does, switch to that one (release the old lock) and return it.
export function createIdentity({ local, session, locks = null, fresh }) {
  const load = () => {   // re-read every time: other tabs append to the shared list
    let ids = [];
    try { ids = JSON.parse(local.get('clientIds') || '[]'); } catch { /* corrupt */ }
    if (!Array.isArray(ids)) ids = [];
    const legacy = local.get('clientId');
    if (legacy && !ids.includes(legacy)) ids.unshift(legacy);
    return ids;
  };
  const add = (id) => { const ids = load(); if (!ids.includes(id)) ids.push(id); local.set('clientIds', JSON.stringify(ids.slice(-16))); };
  const held = new Map();   // id -> release()
  let current = null;

  const tryLock = (id) => new Promise((resolve) => {
    if (held.has(id)) return resolve(true);
    locks.request('chalkfield:' + id, { ifAvailable: true }, (lock) => {
      if (!lock) { resolve(false); return null; }
      return new Promise((release) => { held.set(id, release); resolve(true); });   // held until released
    }).catch(() => resolve(false));
  });
  const keep = (id) => {
    if (current && current !== id) { held.get(current)?.(); held.delete(current); }
    current = id;
    try { session.set('clientId', id); } catch { /* no storage */ }
    return id;
  };

  return {
    get current() { return current; },
    async pick() {
      const ids = load();
      if (!locks) { current = ids[0] || fresh(); add(current); return current; }
      let mine = null;
      try { mine = session.get('clientId'); } catch { /* no storage */ }
      for (const id of [...(mine && ids.includes(mine) ? [mine] : []), ...ids]) if (await tryLock(id)) return keep(id);
      const id = fresh();
      add(id);
      await tryLock(id);
      return keep(id);
    },
    async adopt(doc) {
      if (!locks || !doc) return null;
      // seat holders before the creator: a seat is what you want to resume
      const owners = [...(doc.seats || []).map((x) => (x && !x.ai ? x.clientId : null)), doc.createdBy].filter(Boolean);
      if (owners.includes(current)) return null;
      const ids = load();
      for (const id of owners) if (ids.includes(id) && await tryLock(id)) return keep(id);
      return null;
    },
  };
}
