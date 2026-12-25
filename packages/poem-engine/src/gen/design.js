// One entrance for the app and the command line: a model and a choice of mechanisms in, a machine out.
import { toolkit } from './parts.js'
import { build } from './machine.js'
import { buildLock } from './locks.js'
import * as Cells from './cells.js'
export const isLock = m => m.kind === 'lock'
/** kinds: ['lock','lock'] or a mix of 'wheels' and 'balls' */
export function design(K, model, kinds, how = {}, settings = {}) {
  if (kinds[0] === 'lock') { const T = toolkit(K), A = buildLock(T, model); if (!A.D.fits) throw new Error(`Too big for one printer bed: the board would be ${A.D.size.map(v => Math.round(v)).join(' by ')} mm`); return { ...A, kinds } }
  return build(K, model, settings, kinds, how)
}
export const cell = (K, name, n) => Cells[name](toolkit(K), n)
export const bought = (kinds, how, model) => { const n = kinds.reduce((a, k, i) => a + (k === 'balls' ? (i ? model.W2 : model.W1).flat().reduce((x, y) => x + y, 0) : 0), 0); return [...(n ? [`about ${Math.ceil((n * 1.3 + 50) / 50) * 50} steel balls, 4.5 mm (BB shot)`] : [])] }
/** checks a weights file and says in words what is wrong */
export function problems(m) {
  const o = [], V = m?.vocab?.length, bin = (W, r, c, hi, n) => { if (!Array.isArray(W) || W.length !== r || W.some(x => x.length !== c || x.some(v => !Number.isInteger(v) || v < 0 || v > hi))) o.push(`${n} must be ${r} rows of ${c} whole numbers from 0 to ${hi}`) }
  if (!V) return ['vocab must be a list of words']; if (!m.vocab.includes('.')) o.push('vocab needs "." to end a poem')
  if (!(m.H > 0)) o.push('H must be the number of hidden units')
  if (!Array.isArray(m.K) || m.K.length < V || !Array.isArray(m.Q) || m.Q.length !== V + 1) o.push('K (kind of each word) and Q (kind each word asks for, one extra for START) are missing')
  if (o.length) return o
  if (isLock(m)) { bin(m.E, V + 1, m.e, 1, 'E'); bin(m.W1, 3 * m.e, m.H, 2, 'W1'); bin(m.W2, m.H, V, 2, 'W2') }
  else { if (!Array.isArray(m.e) || m.e.length !== 3) return ['e must be three code lengths']; m.e.forEach((e, k) => bin(m.E?.[k], V + 1, e, 1, `E[${k}]`)); const R = m.e[0] + m.e[1] + m.e[2]; bin(m.W1, R, m.H, 1, 'W1'); bin(m.W2, m.H + m.e[2], V, 1, 'W2'); if (m.th?.length !== m.H) o.push('th needs one threshold for each hidden unit'); if (m.c?.length !== V) o.push('c needs one bias for each word') }
  return o
}
