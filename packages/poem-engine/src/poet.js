// The ball machine as arithmetic: whole numbers only, exactly what the balls do.
export const rngOf = seed => { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

export class Poet {
  constructor(m) { this.m = m; this.V = m.vocab.length; this.H = m.H; this.stop = m.vocab.indexOf('.') }
  /** Attention: walk back through the poem; the first word whose hole is on the wanted track wins. */
  recall(ctx) {
    const q = this.m.Q[ctx.at(-1)]
    if (q < this.m.C) for (let i = ctx.length - 2; i >= 1; i--) if (this.m.K[ctx[i]] === q) return i
    return -1
  }
  /** One word. ctx starts with the empty token V. sprinkle = number of extra balls scattered over the word columns; miss = chance that a pocket stays empty. */
  step(ctx, { sprinkle = 0, miss = 0, rng = Math.random } = {}) {
    const { m, V, H } = this, [E0, E1, E2] = m.E, at = this.recall(ctx), rec = at < 0 ? V : ctx[at], cur = ctx.at(-1), prev = ctx.length > 1 ? ctx.at(-2) : V
    const sum = (W, on, n) => { const c = new Array(n).fill(0); W.forEach((r, i) => { if (on[i]) for (let j = 0; j < n; j++) if (r[j] && !(miss && rng() < miss)) c[j]++ }); return c }
    const x = [...E0[cur], ...E1[prev], ...E2[rec]], z = sum(m.W1, x, H), y = [...z.map((v, h) => v >= m.th[h] ? 1 : 0), ...E2[rec]]
    const balls = sum(m.W2, y, V), extra = new Array(V).fill(0)
    for (let k = 0; k < sprinkle; k++) extra[Math.floor(rng() * V)]++
    const L = balls.map((b, v) => b + m.c[v] + extra[v]), top = Math.max(...L), tie = L.flatMap((v, i) => v === top ? [i] : [])
    return { cur, prev, rec, at, x, z, y, balls, extra, L, word: tie[Math.floor(rng() * tie.length)], tie }
  }
  write(o = {}, max = 24) { const ctx = [this.V], steps = []; while (ctx.length <= max) { const s = this.step(ctx, o); steps.push(s); ctx.push(s.word); if (s.word === this.stop) break } return { ctx, steps, words: ctx.slice(1).map(i => this.m.vocab[i]) } }
}

/** The three-comb machine: no numbers at all. A hidden bar slides if none of its crossings blocks it; the word bars that can slide are the words allowed next. */
export class LockPoet extends Poet {
  /** learned attention: the card of the newest word is tried on every earlier line of the poem. Where every pin finds a hole it lies flat; one of those lines is picked by chance. No pins: nothing is looked up */
  answers(w, u) { const { K, Q } = this.m.attend; return Q[w].every((f, r) => f.every((q, k) => q === 0 || u[r] != null && u[r] !== this.V && K[u[r]][k] === q - 1)) }
  flat(ctx) { const w = ctx.at(-1), o = []; if (this.m.attend.Q[w]?.flat().some(Boolean)) for (let i = 1; i < ctx.length - 1; i++) if (this.answers(w, [ctx[i - 1], ctx[i], ctx[i + 1]])) o.push(i); return o }
  /** the writer's rule when the rack is nearly full: take a word that leads to an end, if one is offered */
  closing(ctx, tie) { const w = this.m.attend && ctx.length > this.m.attend.lines - 7 ? ['.', 'who', 'still'].map(x => this.m.vocab.indexOf(x)).find(v => tie.includes(v)) : null; return w == null ? tie : [w] }
  recall(ctx, rng = Math.random) { if (!this.m.attend) return super.recall(ctx); const f = this.flat(ctx); return f.length ? f[Math.floor(rng() * f.length)] : -1 }
  bits(ctx, rng, at = this.recall(ctx, rng)) { const rec = at < 0 ? this.V : ctx[at], cur = ctx.at(-1), prev = ctx.length > 1 ? ctx.at(-2) : this.V; return { at, rec, cur, prev, x: [...this.m.E[cur], ...this.m.E[prev], ...this.m.E[rec]] } }
  step(ctx, { rng = Math.random, at } = {}) {
    const { m } = this, b = this.bits(ctx, rng, at), stops = (w, on) => w === 1 ? on : w === 2 ? !on : false
    const y = Array.from({ length: m.H }, (_, h) => b.x.some((x, i) => stops(m.W1[i][h], x)) ? 0 : 1), free = m.vocab.map((_, v) => y.some((q, h) => stops(m.W2[h][v], q)) ? 0 : 1), tie = free.flatMap((f, v) => f ? [v] : [])
    return { ...b, y, free, tie, ...m.attend && { words: ctx.slice(1), flat: this.flat(ctx), asks: !!m.attend.Q[b.cur]?.flat().some(Boolean) }, word: tie.length ? tie[Math.floor(rng() * tie.length)] : this.stop }
  }
}

/** What the geometry has to make room for, measured over many poems. */
export function survey(m, n = 1500, sprinkle = Math.round(m.vocab.length * .4)) {
  const p = new Poet(m), rng = rngOf(7), s = { excess: 0, zmax: 0, Lmax: 0, Lwin: 99, used1: 0, used2: 0, steps: 0, words: new Map(), track: new Set() }
  const wanted = new Set(m.Q.filter(q => q < m.C))
  for (let i = 0; i < n; i++) {
    const { ctx, steps } = p.write({ sprinkle: i % 3 ? sprinkle : 0, rng }), seen = {}
    for (const t of steps) { s.steps++; t.z.forEach((z, h) => { s.zmax = Math.max(s.zmax, z); s.excess = Math.max(s.excess, z - m.th[h]) }); s.Lmax = Math.max(s.Lmax, ...t.L); s.Lwin = Math.min(s.Lwin, Math.max(...t.L)); s.used1 += t.z.reduce((a, b) => a + b, 0); s.used2 += t.balls.reduce((a, b) => a + b, 0) }
    for (const w of ctx.slice(1, -1)) if (wanted.has(m.K[w])) { seen[w] = (seen[w] || 0) + 1; s.words.set(w, Math.max(s.words.get(w) || 0, seen[w])) }
  }
  const holes = W => W.flat().reduce((a, b) => a + b, 0)
  return { ...s, words: [...s.words].sort((a, b) => a[0] - b[0]), holes1: holes(m.W1), holes2: holes(m.W2), used1: s.used1 / s.steps, used2: s.used2 / s.steps }
}
