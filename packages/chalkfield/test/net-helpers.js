// Test helpers for the net layer: wasm init for Node, a tiny fake engine and an in-process
// network adapter pair that can be paused to simulate a partition.
import '@automerge/automerge'; // Node entry initialises the wasm the slim build shares
import { NetworkAdapter } from '@automerge/automerge-repo/slim';

export const fakeEngine = {
  createGame: ({ decks, seed }) => ({ active: 0, winner: null, n: seed, decks: [...decks], log: [] }),
  applyAction(state, a) {
    if (state.winner != null) return { ok: false, error: 'over' };
    if (a.type === 'inc' && a.by > 0) { state.n += a.by; state.log.push(a.by); return { ok: true, events: [{ type: 'inc', by: a.by }] }; }
    if (a.type === 'pass') { state.active ^= 1; return { ok: true, events: [{ type: 'pass' }] }; }
    if (a.type === 'win') { state.winner = state.active; return { ok: true, events: [{ type: 'win' }] }; }
    if (a.type === 'boom') throw new Error('engine bug');
    return { ok: false, error: 'illegal' };
  },
};
export const fakeRegistry = { DECKS: { red: {}, blue: {} } };

class PairAdapter extends NetworkAdapter {
  other = null; paused = false; queue = []; #ready = false;
  isReady() { return this.#ready; }
  whenReady() { return Promise.resolve(); }
  connect(peerId, peerMetadata) {
    this.peerId = peerId; this.peerMetadata = peerMetadata; this.#ready = true;
    this.#post({ type: 'arrive', senderId: peerId, peerMetadata });
  }
  #post(m) { if (this.paused) this.queue.push(m); else setTimeout(() => this.other.#receive(m), 0); }
  #receive(m) {
    if (m.type === 'arrive') { this.#post({ type: 'welcome', senderId: this.peerId, peerMetadata: this.peerMetadata }); this.emit('peer-candidate', { peerId: m.senderId, peerMetadata: m.peerMetadata }); }
    else if (m.type === 'welcome') this.emit('peer-candidate', { peerId: m.senderId, peerMetadata: m.peerMetadata });
    else this.emit('message', m);
  }
  send(m) { this.#post({ ...m, data: m.data && new Uint8Array(m.data) }); }
  disconnect() {}
  resume() { this.paused = false; const q = this.queue; this.queue = []; q.forEach((m) => this.#post(m)); }
}

export function adapterPair() {
  const a = new PairAdapter(), b = new PairAdapter();
  a.other = b; b.other = a;
  return [a, b];
}

export const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
export async function until(fn, ms = 3000) {
  const t0 = Date.now();
  while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout waiting for condition'); await tick(10); }
}
