// The drum machine as arithmetic. A word is written in three steps:
//   look up   the newest word reads the memory disc it asks for; then a word is stored (see look below)
//   layer 1   each of the three earlier words (newest, before, found) turns its drum to its own row; the pegs of that row block hidden units. A unit nobody blocks is alive
//   layer 2   the word drum starts at a place set by chance and turns row by row in one direction; the first row none of whose pegs meets its feeler stops it: that row's word is written
// Where the drum starts: with `places` in the model (rows plus some empty places) as in the drawn machine, 1 + floor(j * places / starts) places on from the row where the newest word stopped it, or with from: 'fixed' from the first empty place, j by chance. Without places: anywhere, `starts` places evenly round the drum.
// No row allowed in a whole turn: the full stop. The format of the model file is described in tools/train/drum/README.md.
import { rngOf } from './poet.js'
export { rngOf }

export class DrumPoet {
  constructor(m) { this.m = m; this.V = m.vocab.length; this.R = m.drumRows.length; this.stop = m.vocab.indexOf('.'); this.memo = new Map() }
  /** the start places: by default one per row; a start wheel with fewer places stands evenly round the drum */
  static starts(R, n) { return Array.from({ length: n }, (_, i) => Math.floor(i * R / n)) }
  /** the word found for the next step. ctx starts with the empty word V. kind 'own': a word is stored under its own key; 'after': under the key of the word before it. First read, then store */
  found(ctx) {
    const { kind, stores, asks } = this.m.look, V = this.V, disc = new Array(this.m.look.discs + 1).fill(V); let f = V
    if (kind === 'none') return V
    for (let i = 1; i < ctx.length; i++) { const w = ctx[i], a = w < V ? asks[w] : 0, key = kind === 'own' ? w : ctx[i - 1]; f = a ? disc[a] : V; if (w < V && key < V && stores[key]) disc[stores[key]] = w }
    return f
  }
  hidden(newest, before, found) { const { tables: t, H } = this.m; return Array.from({ length: H }, (_, h) => +!(t.newest[newest][h] || t.before[before][h] || t.found[found][h])) }
  /** pegs: 0 none, 1 meets the feeler of a unit that is alive, 2 of one that is dead */
  allowed(y) { return this.m.pegs.map(p => p.every((q, h) => q === 0 || q === 1 && !y[h] || q === 2 && y[h])) }
  /** the machine for one situation: hidden units, allowed rows, and the exact chance of every word */
  see(newest, before, found, starts = this.m.starts || this.R) {
    const k = [newest, before, found, starts].join(); if (this.memo.has(k)) return this.memo.get(k)
    const y = this.hidden(newest, before, found), rows = this.allowed(y), chance = new Array(this.V).fill(0), none = !rows.includes(true)
    if (none) chance[this.stop] = 1
    else if (this.m.pick === 'even') { const n = rows.filter(Boolean).length; rows.forEach((a, r) => { if (a) chance[this.m.drumRows[r]] += 1 / n }) } // the older rule, for comparison
    else for (const s of DrumPoet.starts(this.R, starts)) chance[this.m.drumRows[this.walk(rows, s).row]] += 1 / starts
    const o = { newest, before, found, y, rows, chance, none }; this.memo.set(k, o); return o
  }
  walk(rows, start, n = this.R) { for (let i = 0; i < n; i++) { const row = (start + i) % n; if (rows[row]) return { row, read: i + 1 } } return { row: -1, read: n } }
  /** m.bias, for tests only: how likely each place is as the start, one number a place, adding up to 1; biasFrom 'newest': counted from the row of the newest word */
  start(from, u, b = this.m.bias) { let s = 0; for (; s < b.length - 1 && u >= b[s]; s++) u -= b[s]; return (s + (this.m.biasFrom === 'newest' ? from : 0)) % this.m.places }
  /** chance of every ROW (the last entry: none allowed) if the drum stands on row `from`; from = R at the beginning */
  rowsFrom(rows, from, starts = this.m.starts, n = this.m.places) { if (this.m.bias) { const o = new Array(this.R + 1).fill(0); this.m.bias.forEach((b, s) => { const { row } = this.walk(rows, (s + (this.m.biasFrom === 'newest' ? from : 0)) % n, n); o[row < 0 ? this.R : row] += b }); return o } if (this.m.from === 'fixed') from = this.R; const o = new Array(this.R + 1).fill(0); for (let j = 0; j < starts; j++) { const { row } = this.walk(rows, (from + 1 + Math.floor(j * n / starts)) % n, n); o[row < 0 ? this.R : row] += 1 / starts } return o }
  /** exact chance of the next word after words that are given (V: a word that is not on the machine), in the drawn machine. It keeps account of the row each word may have stopped on, for a word can own several. One result for every word of the text */
  follow(text) {
    const { V, R } = this, own = w => { const r = w < V ? this.m.drumRows.flatMap((x, q) => x === w ? [q] : []) : []; return r.length ? r.map(q => [q, 1 / r.length]) : [[R, 1]] }, out = []; let at = [[R, 1]]; const ctx = [V]
    for (const w of text) { const s = this.see(ctx.at(-1), ctx.length > 1 ? ctx.at(-2) : V, this.found(ctx)), p = new Array(R + 1).fill(0), chance = new Array(V).fill(0); for (const [q, c] of at) this.rowsFrom(s.rows, q).forEach((x, r) => { p[r] += c * x }); p.forEach((x, r) => { chance[r < R ? this.m.drumRows[r] : this.stop] += x }); out.push(chance)
      const mine = p.flatMap((x, r) => r < R && x > 0 && this.m.drumRows[r] === w ? [[r, x / chance[w]]] : []); at = mine.length ? mine : own(w); ctx.push(w) }
    return out
  }
  at(ctx, starts) { return this.see(ctx.at(-1), ctx.length > 1 ? ctx.at(-2) : this.V, this.found(ctx), starts) }
  /** one word, by the rule of the mechanism */
  step(ctx, { rng = Math.random, starts = this.m.starts || this.R, row: from = this.R } = {}) {
    if (this.m.places) { const s = this.see(ctx.at(-1), ctx.length > 1 ? ctx.at(-2) : this.V, this.found(ctx)), start = this.m.bias ? this.start(from, rng()) : ((this.m.from === 'fixed' ? this.R : from) + 1 + Math.floor(Math.floor(rng() * starts) * this.m.places / starts)) % this.m.places, w = this.walk(s.rows, start, this.m.places); return { ...s, start, ...w, word: w.row < 0 ? this.stop : this.m.drumRows[w.row] } }
    const s = this.at(ctx, starts); if (this.m.pick === 'even') { const o = s.rows.flatMap((a, r) => a ? [r] : []), row = o.length ? o[Math.floor(rng() * o.length)] : -1; return { ...s, row, read: this.R, word: row < 0 ? this.stop : this.m.drumRows[row] } }
    const start = DrumPoet.starts(this.R, starts)[Math.floor(rng() * starts)], w = this.walk(s.rows, start); return { ...s, start, ...w, word: w.row < 0 ? this.stop : this.m.drumRows[w.row] }
  }
  write(o = {}, max = 32) { const ctx = [this.V], steps = []; while (ctx.length <= max) { const s = this.step(ctx, { ...o, row: steps.at(-1)?.row ?? this.R }); steps.push(s); ctx.push(s.word); if (s.word === this.stop) break } return { ctx, steps, words: ctx.slice(1).map(i => this.m.vocab[i]) } }
}
