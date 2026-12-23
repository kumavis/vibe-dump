// Learned attention with no moving parts. The poem lies on a rack, one printed strip per word; the holes of a strip spell the key of its word.
// The card of the newest word has pins underneath: its question. Stepped back along the rack it lies flat on every line that answers, and the writer picks one of them.
// Every key bit has two lanes, one for 0 and one for 1, and a strip is open in one of them. A bit that is not asked has no pin.
import { textPolys, textWidth } from './font.js'
export const ATT = { line: 7.3, strip: 6.1, thick: 2.6, rib: .8, pin: 2.2, pinH: 1.9, hole: [3.3, 3.2], label: 31, side: .3, guide: 1.2, lines: 24, wall: 2, floor: 1.6 }
export function attDims(m, card) { const a = { ...ATT, d: m.attend.d, card }; a.lane = (card[0] - 5) / (2 * a.d); a.laneX = i => 2.5 + (i + .5) * a.lane; a.body = card[1] - 3.4; a.mid = a.body / 2; a.x = a.label + a.guide + a.side; a.W = a.x + card[0]; a.lines = m.attend.lines || a.lines; return a }
/** pins of a question in card coordinates: [x, y] */
export const pinsOf = (a, Q) => Q.flatMap((f, row) => f.flatMap((q, k) => q ? [[a.laneX(2 * k + q - 1), a.mid + (1 - row) * a.line]] : []))
/** a word: teeth in front push the inputs of the comb machine, pins below ask the question */
export function askCard(T, D, a, m, w) {
  const { L } = D, p = L.pitch, [cw, h] = D.card, t = 3.4, { M, box, flat } = T, word = w === m.vocab.length ? 'START' : m.vocab[w], fit = (s, px, room) => Math.min(px, px * room / textWidth(s, px))
  const front = m.E[w].flatMap((b, i) => b ? [M.hull([box((i + .5) * p - .55 - 2.1, (i + .5) * p - .55 + 2.1, h - 3.6, h + 2.6 + L.stroke, 1.2, t), box((i + .5) * p - .55 - 2.1, (i + .5) * p - .55 + 2.1, h - 3.6, h + 1.2 + L.stroke, 0, t)])] : [])
  const c = a.pin / 2, pins = (m.attend.Q[w] ? pinsOf(a, m.attend.Q[w]) : []).map(([x, y]) => M.hull([box(x - c, x + c, y - c, y + c, -a.pinH + .5, .1), box(x - c + .4, x + c - .4, y - c + .4, y + c - .4, -a.pinH, .1)]))
  return T.sum([T.sheet([T.rect(0, cw, 0, a.body)], [], t), ...front, ...pins]).subtract(flat([[[1.2, a.mid - 2.4], [1.2, a.mid + 2.4], [-.1 + .4, a.mid]].reverse(), ...textPolys(word, fit(word, .95, cw - 9), 6, a.mid - 3.4)], 1, t - .5)) }
/** one line of the poem. w < 0: the blank first line of the rack */
export function strip(T, a, m, w) { const y = a.strip / 2, word = m.vocab[w], px = Math.min(.72, .72 * (a.label - 3) / textWidth(word, .72)), [hx, hy] = a.hole
  const holes = m.attend.K[w].map((b, k) => { const x = a.x + a.laneX(2 * k + b); return T.rect(x - hx / 2, x + hx / 2, y - hy / 2, y + hy / 2) })
  return T.sheet([T.rect(0, a.W, 0, a.strip)], [], a.thick).add(T.box(a.label, a.label + a.guide, 0, a.strip, a.thick - .1, a.thick + 1.6)).subtract(T.flat(holes, a.thick + 1, -.5)).subtract(T.flat(textPolys(word, px, 1.5, y - 3.5 * px), 1, a.thick - .5)) }
export const lineY = (a, i) => (a.lines - i) * a.line + a.rib / 2 + .2 // line 0 is the blank one at the top
export function rack(T, a) { const { box } = T, top = a.floor + a.thick, Y = (a.lines + 1) * a.line, w = a.wall, g = .25, o = [box(-g - w, a.W + g + w, -w, Y + w, 0, a.floor)]
  for (let i = 0; i <= a.lines; i++) o.push(box(-g - w, a.W + g + w, i * a.line - a.rib / 2, i * a.line + a.rib / 2, a.floor - .1, a.floor + 1.2))
  o.push(box(-g - w, -g, -w, Y + w, a.floor - .1, top), box(a.W + g, a.W + g + w, -w, Y + w, a.floor - .1, top + 2.4), box(-g - w, a.W + g + w, -w, .4, a.floor - .1, top), box(-g - w, a.W + g + w, Y - a.line + .4 - a.rib / 2, Y + w, a.floor - .1, top), box(a.label, a.label + a.guide, Y - a.line + .2, Y + w, top - .1, top + 1.6))
  return T.sum(o) }
/** the look-up on its own, as a first print: a short rack, one strip per line of a poem and four cards, with what each must do */
export const TEST = 'old fox sings and pale owl waits who'.split(' ')
export function lookTest(T, m, card, D) { const t = { ...m, attend: { ...m.attend, lines: TEST.length } }, a = attDims(t, card), no = w => m.vocab.indexOf(w), line = TEST.map(no), { K, Q } = m.attend, asks = ['fox', 'owl', 'sings', 'waits']
  const flat = w => line.flatMap((_, i) => Q[no(w)].every((f, r) => f.every((q, k) => !q || line[i + r - 1] != null && K[line[i + r - 1]][k] === q - 1)) ? [i + 1] : [])
  const parts = [{ id: 'rack', name: 'Short rack', solid: rack(T, a) }, ...TEST.map((w, i) => ({ id: `strip-${i + 1}-${w}`, name: `Strip "${w}", line ${i + 1}`, solid: strip(T, a, m, line[i]) })), ...asks.map(w => ({ id: `card-${w}`, name: `Word card "${w}"`, solid: askCard(T, D, a, m, no(w)), lay: '-z' }))].map(p => ({ qty: 1, group: 'keys', ...p }))
  return { parts, a, expect: asks.map(w => [w, flat(w).map(i => [i, TEST[i - 1]])]) } }
/** where a card stands when it looks at line i of the rack, in rack coordinates */
export const askAt = (a, i, lift = 0) => [a.x, lineY(a, i) + a.strip / 2 - a.mid, a.floor + a.thick + lift]
/** windows in the base board, so that a card can lie in the comb machine with its pins hanging free */
export const windows = (T, D, a, seat) => T.sum([0, 1, 2].map(k => { const s = seat(k); return T.box(s[12] + a.laneX(0) - 1.9, s[12] + a.laneX(2 * a.d - 1) + 1.9, s[13] - .3, s[13] + a.body + .6, -1, D.L.floor + .05) }))
