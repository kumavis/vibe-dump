// The three-comb machine. No counting: a bar slides unless something blocks it, so every bar is an AND of its crossings.
// Comb A (inputs, along y) lies in the base board, comb B (hidden units, along x) on top of it, comb C (words, along y) on top of that.
// All springs are printed into the combs. The weight of a crossing is the shape of a pocket: open, blocked at 1, or blocked at 0.
import { textPolys, textWidth } from './font.js'
import { attDims, askCard, strip, rack, windows } from './attend.js'

export const LOCK = { pitch: 7.3, bar: 5.9, h: 3.6, gap: .3, stroke: 2.8, pull: 3.6, tooth: 1.3, slack: .25, play: .25, over: .1, back: .45, toothH: 1.8, pocket: 2.2, leaf: .5, springH: 2, legs: 12, legPitch: 1.7, floor: 2, bevel: .4, home: .25, bed: 256 }
export function lockDims(m, o = {}) {
  const L = { ...LOCK, ...o }, R = 3 * m.e, H = m.H, V = m.vocab.length, p = L.pitch, spring = L.legs * L.legPitch + 1.4
  const D = { L, R, H, V, X: Math.max(R, V) * p, Y: H * p, spring, spine: 7, label: 27 }
  D.zA = L.floor + .2; D.zB = D.zA + L.h + L.gap; D.zC = D.zB + L.h + L.gap; D.top = D.zC + L.h
  D.tail = -D.label - 5                                     // where the word cards push the inputs
  D.card = [m.e * p - 1.1, 21]                        // size of a word card
  D.x0 = -5.5; D.x1 = D.X + 3 + spring + D.spine + 3 + L.pull; D.y0 = D.tail - 2.6 - D.card[1] - 4; D.y1 = D.Y + 3 + spring + D.spine + 2 + L.pull
  D.size = [D.x1 - D.x0, D.y1 - D.y0]; D.fits = Math.max(...D.size) <= L.bed - 6
  return D
}
const xz = i => (i + .5)

/** pocket seen from the bar that has it. Its own motion is +u; the tooth stands at w = -s/2 at rest and +s/2 when the crossing bar has moved. kind 0 open, 1 blocks a moved bar, 2 blocks a bar at rest. Rectangles [u0, u1, w0, w1] */
export function pocketRects(L, kind) {
  const s = L.stroke, r = L.tooth / 2 + L.slack, w = s / 2 + r + L.over, u = -s - L.tooth / 2 - L.over
  const back = r + L.back // the back of the pocket only has to stay out of the way
  return [[-r, back, -w, w], [u, back, kind === 2 ? 0 : -w, kind === 1 ? 0 : w]]
}
// a bevel on the mouth of the lane: a tooth that finds its bar not quite home pushes it home instead of jamming. A blocked tooth never reaches it
const pocket = (T, L, kind) => { const r = L.tooth / 2 + L.slack, b = L.bevel * (kind === 1 ? 1 : -1); return [...pocketRects(L, kind).map(q => T.rect(...q)), ...kind && L.bevel ? [[[-r + .1, -Math.sign(b) * .1], [-r + .1, b], [-r, b], [-r - L.bevel, 0], [-r - L.bevel, -Math.sign(b) * .1]]] : []] }
/** zigzag leaf spring along +u from u = 0, at stretch d */
function zigzag(T, L, w, d = 0) {
  const { rect } = T, n = L.legs, q = L.legPitch + d / n, hw = w / 2, t = L.leaf, o = [], turn = .9
  let side = 0 // first leg starts in the middle
  o.push(rect(-.2, .9, -1.4, 1.4)); let u = .7, v0 = 0
  for (let i = 0; i <= n; i++) { const top = i % 2 ? -hw : hw, a = i === 0 ? 0 : -top, b = i === n ? 0 : top, u1 = u + (q - L.legPitch) // each leg leans when stretched
    o.push([[u - t / 2, a], [u + t / 2, a], [u1 + t / 2, b], [u1 - t / 2, b]])
    if (i < n) o.push(rect(u1 - t / 2, u1 + L.legPitch + t / 2, Math.min(b, b - Math.sign(b) * turn), Math.max(b, b - Math.sign(b) * turn)))
    u = u1 + (i < n ? L.legPitch : 0) }
  o.push(rect(u - .3, u + 1.6, -1.4, 1.4)); return { polys: o, len: u + 1.2 }
}
const turnY = ps => ps.map(p => p.map(([u, w]) => [w, u]))    // u along +y, w along +x

/** Bars of a comb with their stretch: moved[i] = how far bar i has slid, spine = how far the spine has been pulled */
export function combA(T, D, moved = null) { // built at its own height, z = 0 at the bottom
  const { L, R, H, Y } = D, { rect, sheet, box, sum, flat } = T, p = L.pitch, a = [], zz = [], teeth = [], y1 = Y + 3
  for (let i = 0; i < R; i++) { const c = xz(i) * p, m = moved ? moved[i] * L.stroke : 0
    a.push([[c - L.bar / 2, y1 + m], [c + L.bar / 2, y1 + m], [c + L.bar / 2, D.tail + m + 1.6], [c + 1, D.tail + m], [c - 1, D.tail + m], [c - L.bar / 2, D.tail + m + 1.6]])
    const z = zigzag(T, L, L.bar + .4, -m); zz.push(...turnY(z.polys).map(q => q.map(([x, y]) => [x + c, y + y1 + m])))
    for (let h = 0; h < H; h++) { const y = xz(h) * p - L.stroke / 2 + m; teeth.push(box(c - L.tooth / 2, c + L.tooth / 2, y - L.tooth / 2, y + L.tooth / 2, L.h - .1, L.h + L.toothH)) }
    teeth.push(box(c - 2.2, c + 2.2, Y - .45 + m, Y + 1.2 + m, L.h - .1, D.zC - D.zA - .15)) } // a foot for the back ends of comb C, which would otherwise lean on the last hidden bar
  const ys = y1 + D.spring; a.push(rect(-2, R * p + 2, ys - .2, ys + D.spine))
  const studs = [6, R * p / 2, R * p - 6].map(x => T.circle(x, ys + D.spine / 2 + .6, 2.1)); return sheet(a, studs, L.h).add(sheet([a.at(-1)], studs, D.zC - D.zA - .2)).add(flat(zz, L.springH)).add(sum(teeth)) // its tall spine carries spine C
}
export function combB(T, D, W1, W2, moved = null, spine = 0) {
  const { L, R, H, V, X } = D, { rect, sheet, box, sum, flat } = T, p = L.pitch, a = [], zz = [], teeth = [], cut = [], x1 = X + 3, m = h => moved ? moved[h] * L.stroke : 0
  for (let h = 0; h < H; h++) { const c = xz(h) * p, d = m(h); a.push(rect(-4 + d, x1 + d, c - L.bar / 2, c + L.bar / 2))
    const z = zigzag(T, L, L.bar + .4, spine - d); zz.push(...z.polys.map(q => q.map(([u, w]) => [u + x1 + d, w + c])))
    for (let v = 0; v < V; v++) if (W2[h][v]) { const x = xz(v) * p - L.stroke / 2 + d; teeth.push(box(x - L.tooth / 2, x + L.tooth / 2, c - L.tooth / 2, c + L.tooth / 2, L.h - .1, L.h + L.toothH)) }
    for (let i = 0; i < R; i++) cut.push(...pocket(T, L, W1[i][h]).map(q => q.map(([u, w]) => [xz(i) * p + d + u, c + w]))) }
  const xs = x1 + D.spring + spine; a.push(rect(xs - .2, xs + D.spine, -2, D.Y + 2))
  teeth.push(box(xs + D.spine - 2.2, xs + D.spine, -2, D.Y + 2, L.h - .1, L.h + 4)) // finger rail: low and at the far edge, so that pulling does not tip the spine
  return sheet(a, [], L.h).add(flat(zz, L.springH)).subtract(flat(cut, L.pocket + .5, -.5)).add(sum(teeth))
}
export function combC(T, D, W2, words, moved = null, spine = 0) {
  const { L, H, V, Y } = D, { rect, sheet, sum, flat } = T, p = L.pitch, a = [], zz = [], cut = [], txt = [], y1 = Y + 3, px = .56, m = v => moved ? moved[v] * L.stroke : 0
  for (let v = 0; v < V; v++) { const c = xz(v) * p, d = m(v); a.push(rect(c - L.bar / 2, c + L.bar / 2, -D.label + d, y1 + d))
    const z = zigzag(T, L, L.bar + .4, spine - d); zz.push(...turnY(z.polys).map(q => q.map(([x, y]) => [x + c, y + y1 + d])))
    for (let h = 0; h < H; h++) cut.push(...turnY(pocket(T, L, W2[h][v])).map(q => q.map(([x, y]) => [c + x, xz(h) * p + d + y])))
    txt.push(...textPolys(words[v], px).map(q => q.map(([x, y]) => [c + 3.5 * px - y, -D.label + 1.6 + d + x]))) }
  const ys = y1 + D.spring + spine; a.push(rect(-2, Math.max(D.R, V) * p + 2, ys - .2, ys + D.spine))
  return sheet(a, [], L.h).add(flat(zz, L.springH)).add(T.box(-2, Math.max(D.R, V) * p + 2, ys + D.spine - 2.2, ys + D.spine, L.h - .1, L.h + 4)).subtract(flat(cut, L.pocket + .5, -.5)).subtract(flat(txt, 1, L.h - .5))
}

export function lockBase(T, D) {
  const { L, R, H, V, X, Y } = D, { box, sum, M } = T, p = L.pitch, f = L.floor, zb = D.zB - .15, a = [box(D.x0, D.x1, D.y0, D.y1, 0, f)], rib = (p - L.bar) / 2 - L.play
  const top = D.zC + 2.4, Rm = Math.max(R, V)
  for (let i = 0; i <= Rm; i++) { const x = i * p; a.push(box(x - rib, x + rib, D.tail + 4, Y + 2, f - .1, zb)) // walls between the inputs, all the way
    for (let h = 0; h <= H; h++) a.push(box(x - rib, x + rib, h * p - rib, h * p + rib, zb - .1, D.zC - .15)) // posts between the hidden bars
    a.push(box(x - rib, x + rib, -D.label + 3, -.9, zb - .1, D.zC - .15), box(x - rib, x + rib, -D.label + 3, -D.label + 7, zb - .1, top)) // guides of the word bars
  }
  for (let i = R; i < V; i++) a.push(box(i * p + rib, (i + 1) * p - rib, -.5, Y, f - .1, zb), box(i * p + rib + .5, (i + 1) * p - rib - .5, Y - .45, Y + 2, f - .1, D.zC - .35)) // floor where there are no inputs, and the same foot
  for (let v = 0; v < V; v++) a.push(box(v * p, (v + 1) * p, -D.label + 1, -D.label + 8, D.zA + L.h + .25, D.zC - .4)) // ledge under the word labels, long enough for a bar that has moved
  const xs = X + 3 + D.spring, ys = Y + 3 + D.spring, w = 2
  a.push(box(xs - 1, xs + D.spine + L.pull + 1, -2, Y + 2, f - .1, zb)) // table under spine B
  for (const y of [-2 - .3 - w, Y + 2 + .3]) a.push(box(xs - .5, D.x1, y, y + w, f - .1, D.zB + L.h))
  for (const x of [6, R * p / 2, R * p - 6]) a.push(M.cylinder(L.h + .4, 1.9, 1.9, 24).translate([x, ys + D.spine / 2 + .6, f - .1])) // comb A is held by three studs
  a.push(box(-2, Rm * p + 2, ys + D.spine + .4, D.y1, f - .1, D.zC - .5)) // ledge under spine C, a step lower than the spine of comb A, so nothing catches
  if (V > R) a.push(box(R * p + 2.6, V * p + 2, ys + .2, D.y1, f - .1, D.zC - .4)) // no comb A here to rest on
  for (const y of [-2, Y + .1]) a.push(box(xs - 3, xs - .2 - L.home, y, y + 1.9, f - .1, D.zB + L.h)) // home stops of spine B
  for (const x of [-2, Rm * p + .1]) a.push(box(x, x + 1.9, ys - 3, ys - .8, f - .1, D.zC + L.h), box(x, x + 1.9, ys - 3, ys - .2 - L.home, D.zC - .1, D.zC + L.h)) // home stops of spine C
  for (const x of [-2 - .3 - w, Rm * p + 2 + .3]) a.push(box(x, x + w, ys - .5, D.y1, f - .1, D.top))
  a.push(box(xs + D.spine + L.pull + .15, D.x1, -2, Y + 2, f - .1, D.zB + L.h), box(-2, Rm * p + 2, ys + D.spine + L.pull + .15, D.y1, f - .1, D.top)) // end stops: no spring is stretched too far
  const e = R / 3, cy = D.tail - 2.6 - D.card[1] // card seats: walls between, ridge behind
  for (let k = 0; k <= 3; k++) a.push(box(k * e * p - .2 - (k === 0 ? 1.6 : .0), k * e * p + (k === 3 ? 1.8 : .2), cy - 3.4, D.tail - 6, f - .1, f + 4.2))
  a.push(box(-1.8, R * p + 1.8, cy - 3.4, cy - .2, f - .1, f + 2.6))
  return sum(a)
}
/** a word: teeth push the inputs that are 1. Pressed down in front of a ridge, which holds it */
export function lockCard(T, D, bits, word, kind) {
  const { L } = D, { rect, flat, box, M, sum } = T, p = L.pitch, [w, h] = D.card, t = 3.4, fit = (s, px) => Math.min(px, px * (w - 5) / textWidth(s, px))
  const body = T.sheet([rect(0, w, 0, h - 3.4)], [], t), tooth = bits.flatMap((b, i) => b ? [M.hull([box((i + .5) * p - .55 - 2.1, (i + .5) * p - .55 + 2.1, h - 3.6, h + 2.6 + L.stroke, 1.2, t), box((i + .5) * p - .55 - 2.1, (i + .5) * p - .55 + 2.1, h - 3.6, h + 1.2 + L.stroke, 0, t)])] : [])
  return sum([body, ...tooth]).add(flat([...textPolys(word, fit(word, .85), 2.5, 8.5), ...textPolys(kind, fit(kind, .6), 2.5, 2.2)], .6, t - .05))
}
/** the voice, cut 0.5 mm deep into the spine of a comb that is swapped, in front of the finger rail */
export function lockLabel(T, D, which, text) {
  const { L } = D, px = .5, w = textWidth(text, px), mid = (D.spine - 2.2) / 2; return which === 'C'
    ? T.flat(textPolys(text, px, D.V * L.pitch / 2 - w / 2, D.Y + 3 + D.spring + mid - 3.5 * px), 1, L.h - .5)
    : T.flat(textPolys(text, px, D.Y / 2 - w / 2, 0).map(q => q.map(([x, y]) => [D.X + 3 + D.spring + mid + 3.5 * px - y, x])), 1, L.h - .5) }
export function buildLock(T, m) { // m.teeth: comb B has these teeth instead of only those it needs, so that several combs C fit it
  const D = lockDims(m), { L } = D, mv = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], V = m.vocab.length, name = v => v === V ? 'START' : m.vocab[v], seat = k => mv(k * m.e * L.pitch + .55, D.tail - 2.6 - D.card[1], L.floor + .1)
  const parts = [
    { id: 'base', name: 'Base board', group: 'frame', qty: 1, solid: lockBase(T, D), place: [mv(0, 0, 0)] },
    { id: 'combA', name: 'Comb A: inputs', group: 'moving', qty: 1, solid: combA(T, D), place: [mv(0, 0, D.zA)] },
    { id: 'combB', name: 'Comb B: hidden units', group: 'weights', qty: 1, solid: combB(T, D, m.W1, m.teeth || m.W2), place: [mv(0, 0, D.zB)], trained: true },
    { id: 'combC', name: `Comb C: words${m.voice ? `, voice "${m.voice}"` : ''}`, group: 'register', qty: 1, solid: m.voice ? combC(T, D, m.W2, m.vocab).subtract(lockLabel(T, D, 'C', m.voice.toUpperCase())) : combC(T, D, m.W2, m.vocab), place: [mv(0, 0, D.zC)], trained: true }]
  if (m.attend) { const a = attDims(m, D.card), { cards, strips } = m.attend; parts[0].solid = parts[0].solid.subtract(windows(T, D, a, seat)); parts.push({ id: 'rack', name: 'Rack for the poem', group: 'keys', qty: 1, solid: rack(T, a), place: [] })
    for (let v = 0; v <= V; v++) parts.push({ id: `card-${name(v)}`.replace(/\.$/, 'stop'), name: `Word card "${name(v)}"`, group: 'keys', qty: cards[v], solid: askCard(T, D, a, m, v), lay: '-z', place: [], trained: true, key: v })
    for (let v = 0; v < V; v++) if (strips[v]) parts.push({ id: `strip-${name(v)}`, name: `Strip "${name(v)}"`, group: 'keys', qty: strips[v], solid: strip(T, a, m, v), place: [], trained: true, strip: v })
    return { D, parts, seat, model: m, a } }
  for (let v = 0; v <= V; v++) parts.push({ id: `card-${name(v)}`.replace('—', 'dash').replace(/\.$/, 'stop').replace(',', 'comma'), name: `Word card "${name(v)}"`, group: 'keys', qty: v === V ? 3 : 2, solid: lockCard(T, D, m.E[v], name(v), v === V ? 'OR NOTHING' : (m.Q[v] < m.C ? `ASKS ${m.Q[v] + 1}  ` : '') + `KIND ${m.K[v] + 1}`), place: [], trained: true, key: v })
  return { D, parts, seat, model: m }
}
