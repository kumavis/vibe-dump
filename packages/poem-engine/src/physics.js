// The comb machine as live physics, light enough for a browser: every bar and spine has its own position, moved by springs,
// cards and hands, and held by friction and by the teeth it meets. No scripted motion. Bars cannot tip, climb or bend here;
// tools/physics_locks.py simulates those with full contacts, and tools/check-physics.mjs compares the two.
import { LOCK } from './gen/locks.js'
// Of the four-word machine, measured on its solids by tools/physics_locks_dims.mjs and tools/physics_locks_spring.py. grams; N per mm for one spring
const GRAMS = { A: 1.86, B: 1.14, C: 1.45 }, SPINE = { B: 1.43, C: 2.06 }, K = { PLA: .2824, PETG: .1883 }, HOME = .24, REACH = 2.6, G = 9.81e-3
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stops = (w, on) => w === 1 ? !!on : w === 2 ? !on : false

export class Combs {
  constructor(model, opts = {}) { this.m = model; this.V = model.vocab.length; this.words = [this.V, this.V, this.V]; this.o = { mu: .3, drag: 0, grow: 0, mat: 'PLA', leaf: .5, ...opts }; this.reset() }
  reset() { const m = this.m, z = n => new Float64Array(n); this.x = { A: z(m.W1.length), B: z(m.H), C: z(this.V) }; this.S = { B: 0, C: 0 }; this.hand = { B: null, C: null }; this.card = -6; this.cardTo = -6; this.load = { A: z(m.W1.length), B: z(m.H) }; this.blocked = { B: [], C: [] } }
  set(o) { Object.assign(this.o, o) }
  /** what the arithmetic says for the three cards */
  logic(words = this.words) { const m = this.m, x = words.flatMap(w => m.E[w]), y = Array.from({ length: m.H }, (_, h) => x.some((q, i) => stops(m.W1[i][h], q)) ? 0 : 1); return { x, y, f: m.vocab.map((_, v) => y.some((q, h) => stops(m.W2[h][v], q)) ? 0 : 1) } }
  get size() { const L = LOCK, g = this.o.grow, r = L.tooth / 2 + L.slack; return { T: L.tooth / 2 + g, slack: L.slack - 2 * g, back: L.slack + L.back - 2 * g, free: L.stroke + L.over - 2 * g, play: L.play - 2 * g, k: K[this.o.mat] * (this.o.leaf / .5) ** 3 } }
  get wedged() { const s = this.size; return s.play < 0 || s.slack < 0 }
  friction(q) { return this.o.mu * GRAMS[q] * G + this.o.drag }

  step(dt) { const n = Math.max(1, Math.ceil(dt / .004)); for (let i = 0; i < n; i++) this.sub(dt / n) }
  sub(dt) {
    const { x, S, hand, m } = this, { k, slack, back, play } = this.size, L = LOCK, ease = 1 - Math.exp(-dt / .025), wedged = this.wedged
    // hands: a held spine follows the hand; a free one is drawn by its springs
    for (const q of ['B', 'C']) { const n = x[q].length; let to = hand[q]
      if (to === null) { let F = 0; for (const v of x[q]) F += k * (v - S[q]); const f = this.o.mu * SPINE[q] * G; to = Math.abs(F) > f ? S[q] + (F - Math.sign(F) * f) / (n * k) : S[q]; S[q] += (to - S[q]) * ease } else S[q] += clamp(to - S[q], -14 * dt, 14 * dt)
      S[q] = clamp(S[q], -HOME, L.pull + .15) }
    // bars under a pulled comb are pressed by the bars they stop
    this.load.A.fill(0); this.load.B.fill(0)
    this.upper('B', 'A', m.W1, ease, wedged); this.upper('C', 'B', m.W2, ease, wedged)
    // input bars: cards push, their own springs bring them home
    this.card += clamp(this.cardTo - this.card, -30 * dt, 30 * dt); const on = this.words.flatMap(w => m.E[w]), jamCard = []
    for (let i = 0; i < x.A.length; i++) { const f = this.friction('A') + 2 * this.o.mu * this.load.A[i], b = f / k; let to = clamp(x.A[i], -b, b), force = k * Math.abs(x.A[i]); if (on[i] && this.card > to) { to = this.card; force = 9 } if (wedged && force < 9) to = x.A[i]
      const lim = this.under('A', i, to, force); if (on[i] && this.card > lim + .05) jamCard.push(lim); x.A[i] += (lim - x.A[i]) * (force === 9 ? 1 : ease) }
    if (jamCard.length) this.card = Math.min(this.card, Math.min(...jamCard) + .05); this.cardStuck = jamCard.length > 0
  }
  /** a bar that lies over others: may it follow its spine? */
  upper(q, lower, W, ease, wedged) {
    const { x, S } = this, { T, slack, back, free, play, k } = this.size, g = this.o.grow, half = LOCK.stroke / 2, f0 = this.friction(q), bl = this.blocked[q] = []
    for (let j = 0; j < x[q].length; j++) { const now = x[q][j]; let lo = -play, hi = play, who = -1, any = false
      for (let i = 0; i < W.length; i++) { const w = W[i][j]; if (!w) continue; any = true; const t = x[lower][i] - half; if (w === 1) lo = Math.max(lo, t + T + g); else hi = Math.min(hi, t - T - g)
        if (who < 0 && (w === 1 ? t + T + g > play : t - T - g < -play)) who = i }
      if (who < 0 && lo > hi + 1e-9) who = W.findIndex(r => r[j]) // two teeth that want the bar on different sides
      const inside = now > slack + play + 1e-6, max = who >= 0 && !inside ? slack + play : any || q === 'B' ? free + play : 9, F = k * (S[q] - now), f = f0 + (q === 'B' ? 2 * this.o.mu * this.load.B[j] : 0), b = f / k
      let to = clamp(now, S[q] - b, S[q] + b); if (wedged) to = now
      to = clamp(to, -back - play, max); if (who >= 0 && !inside && S[q] - b > max) { bl.push(j); this.load[lower][who] += F }
      x[q][j] = now + (q === 'B' ? this.under('B', j, to, Math.abs(F)) - now : to - now) * ease }
  }
  /** a bar under others cannot go sideways through a bar that has slid over its tooth; a bar that is only a little out is pushed home by the bevel */
  under(q, i, to, force) {
    const up = q === 'A' ? 'B' : 'C', W = q === 'A' ? this.m.W1[i] : this.m.W2[i], X = this.x[up], { T, slack, play } = this.size, g = this.o.grow, half = LOCK.stroke / 2, now = this.x[q][i]
    if (Math.abs(to - now) < 1e-6) return to
    for (let j = 0; j < X.length; j++) { if (!W[j] || X[j] <= slack + .9 * play) continue; // a lower bar can give way sideways, within its own channel
      const edge = W[j] === 1 ? half - T - g + play : half + T + g - play, crosses = W[j] === 1 ? to > edge && now <= edge + .02 : to < edge && now >= edge - .02
      if (!crosses) continue; if (this.hand[up] === null && X[j] <= slack + play + LOCK.bevel - .05 && force > 2 * this.friction(up) * 1.9) X[j] = slack + .9 * play; else to = edge }
    return to
  }
  force(q) { const { k } = this.size, f = this.friction(q); if (this.hand[q] === null) return 0; let F = 0; for (const v of this.x[q]) F += k * (this.S[q] - v); return Math.abs(F) + f * .5 + this.o.mu * SPINE[q] * G }
  /** bars that are not where the arithmetic wants them. With a comb at home, its bars should be home */
  wrong() { const { x, y, f } = this.logic(), P = LOCK.pull - .1, inn = this.cardTo > 0, o = { A: [], B: [], C: [] }, test = (q, want, spine) => this.x[q].forEach((v, i) => { if (spine === 'out' ? (want[i] ? v < (q === 'C' ? 1.5 : 2.05) : v > 1) : Math.abs(v) > (q === 'A' ? .5 : .45)) o[q].push(i) })
    if (this.card > REACH - .05 || this.cardStuck) test('A', x, 'out'); else if (!inn && this.card < -5) test('A', x, 'in')
    if (this.S.B > P) test('B', y, 'out'); else if (this.S.B < .1) test('B', y, 'in'); if (this.S.C > P) test('C', f, 'out'); else if (this.S.C < .1) test('C', f, 'in'); return o }
  /** the moves of one word, for a pair of hands: [text, action, seconds]. how = 'push': spines are pushed to their home stops; 'let go': only released */
  static moves(how = 'push') { const back = q => how === 'push' ? [[c => { c.hand[q] = -.4 }, .7], [c => { c.hand[q] = null }, .25]] : [[c => { c.hand[q] = null }, .9]]
    return [['Drop in the cards. They push the input bars', [[c => { c.cardTo = REACH }, .7]]], ['Pull comb B and hold it', [[c => { c.hand.B = LOCK.pull }, .8]]], ['Pull comb C and hold it', [[c => { c.hand.C = LOCK.pull }, .9]]], [how === 'push' ? 'Push comb C home' : 'Let go of comb C', back('C')], [how === 'push' ? 'Push comb B home' : 'Let go of comb B', back('B')], ['Take the cards out', [[c => { c.cardTo = -6 }, .8]]]] }
}
