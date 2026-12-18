// Tiny procedural sound engine (WebAudio oscillators, noise and envelopes; no asset files).
//
//   unlock()                 create/resume the AudioContext; call from a user gesture (a one-time
//                            pointerdown/keydown listener also does it automatically)
//   play(name, {intensity})  intensity 0..~2 scales loudness/pitch spread; unknown names are ignored
//   setMuted(bool), isMuted()  persisted in localStorage ('chalkfield.muted')
//
// Names: hit, shot, death, capture, card, turn, error, spawn, and one per vfx family:
// plague fire shell lightning bone steam thorn water wind arcane heal blade (+ collision).
let ctx = null, master = null, noiseBuf = null;
const KEY = 'chalkfield.muted';
let muted = (() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } })();
const last = new Map(); // name -> time of the last play (throttle stacked hits)

export function isMuted() { return muted; }
export function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* private mode */ }
  if (master) master.gain.value = muted ? 0 : 0.55;
}

export function unlock() {
  try {
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.55;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 6;
      master.connect(comp).connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* audio unavailable */ }
}
if (typeof window !== 'undefined') {
  const first = () => { unlock(); window.removeEventListener('pointerdown', first, true); window.removeEventListener('keydown', first, true); };
  window.addEventListener('pointerdown', first, true);
  window.addEventListener('keydown', first, true);
}

// ------------------------------------------------------------------ voices
// env: gain node with an attack/decay envelope starting at t
function env(t, peak, a, d, dest = master) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(dest);
  return g;
}
function tone(t, { f = 440, f2 = null, type = 'sine', vol = 0.3, a = 0.005, d = 0.2, detune = 0 }) {
  const o = ctx.createOscillator();
  o.type = type; o.detune.value = detune;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + a + d);
  o.connect(env(t, vol, a, d));
  o.start(t); o.stop(t + a + d + 0.05);
}
function noise(t, { vol = 0.3, a = 0.003, d = 0.15, type = 'bandpass', f = 1200, f2 = null, q = 1, rate = 1 }) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf; s.playbackRate.value = rate; s.loop = true;
  const fl = ctx.createBiquadFilter();
  fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + a + d);
  s.connect(fl).connect(env(t, vol, a, d));
  s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05);
}
const rnd = (a, b) => a + Math.random() * (b - a);

const SOUNDS = {
  hit(t, k) { noise(t, { vol: 0.5 * k, d: 0.09, type: 'lowpass', f: 2400, f2: 400 }); tone(t, { f: 160, f2: 55, vol: 0.5 * k, d: 0.14 }); },
  blade(t, k) {
    noise(t, { vol: 0.25 * k, a: 0.02, d: 0.08, f: 900, f2: 4000, q: 2 });
    tone(t + 0.07, { f: rnd(1700, 2100), type: 'square', vol: 0.06 * k, d: 0.12 });
    tone(t + 0.07, { f: rnd(2600, 3000), vol: 0.08 * k, d: 0.25 });
    noise(t + 0.07, { vol: 0.35 * k, d: 0.07, type: 'highpass', f: 2500 });
  },
  shot(t, k) { noise(t, { vol: 0.55 * k, d: 0.06, type: 'highpass', f: 1800 }); tone(t, { f: 220, f2: 60, vol: 0.4 * k, d: 0.12, type: 'triangle' }); },
  shell(t, k) { tone(t, { f: 120, f2: 32, vol: 0.7 * k, d: 0.45 }); noise(t, { vol: 0.6 * k, d: 0.5, type: 'lowpass', f: 1600, f2: 120 }); },
  fire(t, k) { noise(t, { vol: 0.55 * k, a: 0.04, d: 0.4, type: 'lowpass', f: 300, f2: 1800, q: 0.7 }); noise(t + 0.05, { vol: 0.2 * k, d: 0.3, type: 'highpass', f: 3000, rate: 0.6 }); },
  plague(t, k) { for (let i = 0; i < 5; i++) tone(t + i * 0.06 + rnd(0, 0.03), { f: rnd(180, 340), f2: rnd(400, 700), vol: 0.16 * k, d: 0.07 }); noise(t, { vol: 0.2 * k, a: 0.05, d: 0.35, type: 'lowpass', f: 500 }); },
  lightning(t, k) {
    for (let i = 0; i < 6; i++) noise(t + i * 0.025, { vol: rnd(0.2, 0.5) * k, d: 0.03, type: 'highpass', f: 2000 });
    tone(t, { f: 1800, f2: 90, type: 'sawtooth', vol: 0.18 * k, d: 0.2 });
    tone(t + 0.05, { f: 70, f2: 30, vol: 0.5 * k, d: 0.5 });
  },
  bone(t, k) { for (let i = 0; i < 4; i++) { const s = t + i * 0.035 + rnd(0, 0.02); noise(s, { vol: 0.35 * k, d: 0.025, f: rnd(1500, 3000), q: 6 }); tone(s, { f: rnd(500, 900), type: 'square', vol: 0.05 * k, d: 0.03 }); } },
  steam(t, k) { noise(t, { vol: 0.45 * k, a: 0.02, d: 0.45, type: 'highpass', f: 3500, f2: 2200 }); tone(t, { f: 95, vol: 0.2 * k, d: 0.2, type: 'triangle' }); },
  thorn(t, k) { tone(t, { f: 90, f2: 160, type: 'sawtooth', vol: 0.15 * k, a: 0.03, d: 0.18 }); for (let i = 0; i < 3; i++) noise(t + 0.05 + i * 0.04, { vol: 0.3 * k, d: 0.04, f: rnd(700, 1400), q: 4 }); },
  water(t, k) { noise(t, { vol: 0.45 * k, a: 0.01, d: 0.35, f: 600, f2: 2600, q: 1.5 }); for (let i = 0; i < 3; i++) tone(t + 0.1 + i * 0.05, { f: rnd(600, 1100), f2: rnd(1200, 1800), vol: 0.07 * k, d: 0.05 }); },
  wind(t, k) { noise(t, { vol: 0.4 * k, a: 0.12, d: 0.4, f: 300, f2: 1400, q: 3 }); noise(t + 0.08, { vol: 0.2 * k, a: 0.1, d: 0.3, f: 1600, f2: 500, q: 4 }); },
  arcane(t, k) { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.045, { f, vol: 0.09 * k, d: 0.3, detune: rnd(-12, 12) })); tone(t, { f: 260, f2: 1040, type: 'triangle', vol: 0.08 * k, a: 0.02, d: 0.25 }); },
  heal(t, k) { [784, 988, 1175].forEach((f, i) => tone(t + i * 0.07, { f, vol: 0.1 * k, d: 0.5 })); noise(t, { vol: 0.06 * k, a: 0.1, d: 0.3, type: 'highpass', f: 6000 }); },
  collision(t, k) { tone(t, { f: 90, f2: 40, vol: 0.5 * k, d: 0.18 }); noise(t, { vol: 0.4 * k, d: 0.12, type: 'lowpass', f: 900 }); },
  death(t, k) { tone(t, { f: 300, f2: 70, type: 'triangle', vol: 0.18 * k, d: 0.35 }); noise(t + 0.08, { vol: 0.3 * k, d: 0.25, type: 'lowpass', f: 1200, f2: 200 }); },
  capture(t, k) { [392, 523, 659, 784].forEach((f, i) => tone(t + i * 0.06, { f, type: 'triangle', vol: 0.13 * k, d: 0.25 })); },
  card(t, k) { noise(t, { vol: 0.22 * k, a: 0.01, d: 0.07, f: 2500, f2: 5000, q: 1 }); tone(t + 0.03, { f: 660, vol: 0.06 * k, d: 0.08 }); },
  turn(t, k) { tone(t, { f: 392, vol: 0.14 * k, d: 0.5, type: 'triangle' }); tone(t + 0.12, { f: 587, vol: 0.12 * k, d: 0.6, type: 'triangle' }); },
  error(t, k) { tone(t, { f: 150, type: 'square', vol: 0.07 * k, d: 0.09 }); tone(t + 0.12, { f: 120, type: 'square', vol: 0.07 * k, d: 0.12 }); },
  spawn(t, k) { tone(t, { f: 140, f2: 60, vol: 0.3 * k, d: 0.16 }); noise(t, { vol: 0.15 * k, d: 0.12, type: 'lowpass', f: 700 }); },
};
export const SOUND_NAMES = Object.keys(SOUNDS);

/** play(name, {intensity}) - silent until unlocked, while muted, or for unknown names. */
export function play(name, { intensity = 1 } = {}) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const fn = SOUNDS[name]; if (!fn) return;
  const now = ctx.currentTime;
  if (now - (last.get(name) ?? -1) < 0.04) return;
  last.set(name, now);
  try { fn(now + 0.005, Math.max(0.15, Math.min(2, intensity))); } catch { /* ignore */ }
}
