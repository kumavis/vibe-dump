// One word of the drum machine, told step by step: what stands on the memory discs, which feelers live, where the spin started, which rows were tried.
// The arithmetic is src/drumpoet.js; this file only keeps the account that the page and the 3D view show.
import { DrumPoet } from '../drumpoet.js'

/** turns of the right handle a word: ten, or eight for a drum of 24 places or fewer, which is light enough (perG in sized() of src/gen/drum2.js) */
export const rightOf = m => (m.places || 28) <= 24 ? 8 : 10
/** degrees of the programme at which a stage is over (PLAN2 in src/gen/drum2.js) */
const PLAN = [['remember', 46], ['ask', 148], ['before', 226], ['newest', 309], ['store', 344], ['spin', 352]]
/** where the handles stand (in turns) when a stage is over. After the turns of the right handle it is the left one, one turn a row */
export const stagesOf = m => { const R = rightOf(m); return [...PLAN.map(([n, a]) => [n, a * R / 360]), ['search', R]] }
export const STAGES = stagesOf({})

export class Writer {
  constructor(model) { this.m = model; this.poet = new DrumPoet(model); this.V = model.vocab.length; this.R = model.drumRows.length; this.n = model.places; this.right = rightOf(model); this.stages = stagesOf(model); this.restart() }
  restart() { this.ctx = [this.V]; this.rows = [this.R]; this.throws = []; this.steps = []; this.over = false }
  name(w) { return w == null || w >= this.V ? null : this.m.vocab[w] }
  /** what every disc holds before the next word: the place in the poem of the word stored last, or 0 */
  discs() { const { look } = this.m, d = new Array(look.discs + 1).fill(0); for (let i = 1; i < this.ctx.length - 1; i++) { const k = look.stores[this.ctx[i]]; if (k) d[k] = i } return d }
  next(rng = Math.random) {
    const { m, poet, n, R, V, ctx } = this, j = Math.floor(rng() * m.starts), s = poet.step(ctx, { rng: () => (j + .5) / m.starts, row: this.rows.at(-1) }), at = ctx.length - 1, newest = ctx[at], held = this.discs(), ask = newest < V ? m.look.asks[newest] : 0
    const start = (R + 1 + Math.floor(j * n / m.starts)) % n, tries = s.row < 0 ? n : s.read, tried = Array.from({ length: tries }, (_, i) => { const row = (start + i) % n; return { row, word: row < R ? m.drumRows[row] : null, hits: row < R ? m.pegs[row].flatMap((p, h) => p === 1 && s.y[h] || p === 2 && !s.y[h] ? [h] : []) : [] } })
    const t = m.tables, chance = new Array(V).fill(0); poet.rowsFrom(s.rows, R).forEach((p, r) => { chance[r < R ? m.drumRows[r] : poet.stop] += p })
    const step = { j, start, at, newest, before: s.before, found: s.found, ask, foundAt: ask ? held[ask] : 0, held, store: newest < V ? m.look.stores[newest] : 0, pegs: { found: t.found[s.found], before: t.before[s.before], newest: t.newest[newest] }, alive: s.y, rows: s.rows, tried, row: s.row, word: s.word, end: s.row < 0 ? 'none' : s.word === poet.stop ? 'stop' : null, chance: chance.map((p, w) => ({ p, w })).filter(c => c.p > 0).sort((a, b) => b.p - a.p) }
    step.turns = this.right + tries - 1; this.throws.push(j); this.steps.push(step); return step
  }
  /** writes the word of the last step into the poem */
  take() { const s = this.steps.at(-1); this.ctx.push(s.word); this.rows.push(s.row); this.over = !!s.end; return s }
}
