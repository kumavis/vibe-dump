import test from 'node:test';
import assert from 'node:assert/strict';
import { createIdentity } from '../src/net/identity.js';

// Browser stand-ins: localStorage shared by tabs, sessionStorage per tab, Web Locks per tab.
function browser() {
  const local = new Map(), held = new Set();
  let n = 0;
  const locks = {
    request(name, o, cb) {
      const ok = !held.has(name);
      if (ok) held.add(name);
      const p = Promise.resolve(cb(ok ? { name } : null));
      if (ok) p.then(() => held.delete(name));   // released when the callback's promise settles
      return Promise.resolve();
    },
  };
  const map = (m) => ({ get: (k) => m.get(k) ?? null, set: (k, v) => m.set(k, v) });
  const tab = () => {
    const id = createIdentity({ local: map(local), session: map(new Map()), locks, fresh: () => 'id' + ++n });
    return { id, close: () => held.delete('chalkfield:' + id.current) };
  };
  return { tab, held };
}

test('identity: live tabs get distinct ids; a reopened link resumes the id holding its seat', async () => {
  const b = browser();
  const t1 = b.tab(), t2 = b.tab();
  const [x, y] = [await t1.id.pick(), await t2.id.pick()];
  assert.notEqual(x, y);
  t1.close(); t2.close();
  const t3 = b.tab();
  assert.equal(await t3.id.pick(), x, 'a fresh tab takes the first free stored id');
  const doc = { createdBy: x, seats: [{ clientId: x }, { clientId: y }] };
  assert.equal(await t3.id.adopt(doc), null, 'already in the game: keep it');
  const joined = { createdBy: 'someone', seats: [{ clientId: 'someone' }, { clientId: y }] };
  assert.equal(await t3.id.adopt(joined), y);
  assert.equal(t3.id.current, y);
  assert.ok(!b.held.has('chalkfield:' + x), 'the old lock is released');
  assert.ok(b.held.has('chalkfield:' + y));
  // AI game created by y: the creator drives the AI, so y is adopted too
  const t4 = b.tab();
  assert.equal(await t4.id.pick(), x);
  assert.equal(await t4.id.adopt({ createdBy: y, seats: [{ clientId: y }, { clientId: y, ai: true }] }), null, 'y is live in another tab');
  t3.close();
  assert.equal(await t4.id.adopt({ createdBy: y, seats: [{ clientId: y }, { clientId: y, ai: true }] }), y);
  assert.equal(await t4.id.adopt({ createdBy: 'zz', seats: [{ clientId: 'zz' }, null] }), null, 'unknown ids are never adopted');
});
