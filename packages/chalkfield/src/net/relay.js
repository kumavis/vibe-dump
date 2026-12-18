// Websocket relay adapter with exponential backoff. The stock adapter retries on a fixed
// interval, and every failed attempt costs a browser console line, so an unreachable relay
// would spam the console forever. Here attempts space out 5 s, 10 s, 20 s ... up to 5 min and
// reset once the relay answers. Local play never waits on it.
import { WebSocketClientAdapter } from '@automerge/automerge-repo-network-websocket';

const MIN_MS = 5000, MAX_MS = 300000;

export class RelayAdapter extends WebSocketClientAdapter {
  #delay = 0; #next = 0; #timer = null; #closed = false;
  status = 'connecting';   // 'connecting' | 'open' | 'offline' (for a connection indicator)
  constructor(url) {
    super(url, MIN_MS);
    this.on('peer-candidate', () => { this.#delay = 0; this.#next = 0; this.status = 'open'; });
    this.on('peer-disconnected', () => { this.status = 'offline'; });
    const { onError, onClose } = this;   // arrow fields of the base class: wrap before first connect
    this.onError = (ev) => { this.status = 'offline'; return onError(ev); };
    this.onClose = (ev) => { this.status = 'offline'; return onClose(ev); };
  }
  connect(peerId, meta) {
    clearTimeout(this.#timer);
    if (this.#closed) return;
    const wait = this.#next - Date.now();
    if (wait > 0) { this.#timer = setTimeout(() => this.connect(peerId, meta), wait); return; }
    this.#delay = Math.min(this.#delay ? this.#delay * 2 : MIN_MS, MAX_MS);
    this.#next = Date.now() + this.#delay;
    super.connect(peerId, meta);
  }
  disconnect() {
    clearTimeout(this.#timer);
    this.#closed = true;
    if (this.socket) super.disconnect();
  }
}
