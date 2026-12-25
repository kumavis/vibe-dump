// A stack of any number of combs. Same crossings as the three-comb machine (locks.js), one comb per logic layer, directions alternate.
// Even combs lie along y, odd combs along x. Comb 0 (inputs) is held in the board, every other comb is pulled in turn, from the bottom up, and stays pulled:
// its two tongues ride over a bump in a slot of the end wall and drop in behind it. Lift the tongues to let go, top comb first.
// Slots are open upwards, so each comb drops in from above; tongues of combs that lie above each other sit side by side.
// Thin pillars stand on the board in the corners between the bars, where every comb leaves a gap, and guide all combs.
import { textPolys } from './font.js'
import { LOCK, pocketRects as basePockets, lockCard } from './locks.js'

export const DEEP = { ...LOCK, wall: 4, over2: .5, tongue: 9, tonguePitch: 14, tongueOut: 6, travel: 2.6, bump: 1.2, play: .25, pitchY: 8.1, rest: .1, labelLen: 27, spine: 7 }
/** as in locks.js, but the pocket itself ends a free bar's slide, at `travel`. In a deep stack a bar has few crossings, so its stop must not depend on having many */
export const pocketRects = (L, kind) => basePockets(L, kind).map(([a, b, c, d]) => [Math.max(a, -L.travel - L.tooth / 2 - .05), b, c, d])
export const barCount = m => m.combs.map(c => c.slots.length * m.e + c.hidden + c.words.length)
export function deepDims(m, o = {}) {
  const L = { ...DEEP, ...o }, n = barCount(m), N = n.length, p = L.pitch, py = L.pitchY || p, // pitch across x and across y; the wider one makes room for pillars 1.7 mm thick, which a stack of five needs
    spring = L.legs * L.legPitch + 1.4, side = s => n.filter((_, k) => k % 2 === s)
  const D = { L, n, N, e: m.e, R: 3 * m.e, Nx: Math.max(...side(0)), Ny: Math.max(...side(1)), spring, spine: L.spine }
  D.px = p; D.py = py; D.X = D.Nx * p; D.Y = D.Ny * py; D.zA = L.floor + .2; D.z = n.map((_, k) => D.zA + (k ? L.h + L.gap + (k - 1) * (L.h + L.rest) : 0)); // from comb 2 up a comb lies on the bars below it, there is no room for posts under it
  D.top = D.z[N - 1] + L.h
  // word combs on the same side: the lower one sticks out further, so every label can be read
  D.lab = n.map((_, k) => m.combs[k].words.length ? m.combs.slice(k + 2).filter((c, j) => j % 2 === 0 && c.words.length).length : -1)
  const floors = s => Math.max(0, ...D.lab.map((a, k) => k % 2 === s ? a + 1 : 0)); D.labX = floors(1) * L.labelLen; D.labY = floors(0) * L.labelLen
  D.tail = -D.labY - 5; D.card = [m.e * p - 1.1, 21]
  D.stop = L.pull + L.over2                                            // spine to end wall
  D.us = [D.Y + 3 + spring, D.X + 3 + spring]                          // where spines start, even and odd combs
  D.wall0 = D.us.map(u => u + L.spine + D.stop)
  D.x0 = -5.5 - D.labX; D.x1 = D.wall0[1] + L.wall; D.y0 = D.tail - 2.6 - D.card[1] - 4; D.y1 = (N > 2 ? D.wall0[0] : D.us[0] + L.spine) + L.wall
  if (N <= 2) D.wall0[0] = Infinity
  D.size = [D.x1 - D.x0, D.y1 - D.y0]; D.fits = Math.max(...D.size) <= L.bed - 6
  D.across = [Math.max(D.X, 0), D.Y]                                   // length of a spine: even combs, odd combs
  D.tongues = n.map((_, k) => { if (!k) return []; const a = Math.floor((k - 1) / 2), w = D.across[k % 2], t = 6 + a * L.tonguePitch; return [t, w - t] })
  D.crowded = D.tongues.some((t, k) => k && t[1] - t[0] < L.tonguePitch && k >= N - 2)
  return D
}
const xz = i => i + .5
function zigzag(T, L, w, d = 0) { // as in locks.js
  const { rect } = T, n = L.legs, q = L.legPitch + d / n, hw = w / 2, t = L.leaf, o = [], turn = .9
  o.push(rect(-.2, .9, -1.4, 1.4)); let u = .7
  for (let i = 0; i <= n; i++) { const top = i % 2 ? -hw : hw, a = i === 0 ? 0 : -top, b = i === n ? 0 : top, u1 = u + (q - L.legPitch)
    o.push([[u - t / 2, a], [u + t / 2, a], [u1 + t / 2, b], [u1 - t / 2, b]])
    if (i < n) o.push(rect(u1 - t / 2, u1 + L.legPitch + t / 2, Math.min(b, b - Math.sign(b) * turn), Math.max(b, b - Math.sign(b) * turn)))
    u = u1 + (i < n ? L.legPitch : 0) }
  o.push(rect(u - .3, u + 1.6, -1.4, 1.4)); return o
}
/** Comb k. moved[j] = how far bar j has slid (0..1), pull = how far the spine has been pulled in mm. Drawn in (u, w): u along the bars, w across them */
export function comb(T, D, m, k, moved = null, pull = 0) {
  const { L, n, N } = D, { rect, sheet, flat } = T, odd = k % 2, pw = odd ? D.py : D.px, pu = odd ? D.px : D.py, map = odd ? q => q : q => q.map(([u, w]) => [w, u]), end = (odd ? D.X : D.Y) + 3
  const c = m.combs[k], firstWord = n[k] - c.words.length, a = [], zz = [], cut = [], teeth = [], txt = [], R = (...q) => map(rect(...q)), px = .56
  for (let j = 0; j < n[k]; j++) { const w = xz(j) * pw, d = moved ? moved[j] * (k ? L.travel : L.stroke) : 0, isWord = j >= firstWord, from = k === 0 ? D.tail : isWord ? -L.labelLen * (D.lab[k] + 1) : -3.5
    if (k === 0) a.push(map([[end + d, w - L.bar / 2], [end + d, w + L.bar / 2], [from + d + 1.6, w + L.bar / 2], [from + d, w + 1], [from + d, w - 1], [from + d + 1.6, w - L.bar / 2]]))
    else a.push(R(from + d, end + d, w - L.bar / 2, w + L.bar / 2))
    zz.push(...zigzag(T, L, L.bar + .4, pull - d).map(q => map(q.map(([u, v]) => [u + end + d, v + w]))))
    if (k + 1 < N) for (let i = 0; i < n[k + 1]; i++) if (k === 0 || m.W[k][j][i]) teeth.push(R(xz(i) * pu - L.stroke / 2 + d - L.tooth / 2, xz(i) * pu - L.stroke / 2 + d + L.tooth / 2, w - L.tooth / 2, w + L.tooth / 2))
    if (k) for (let i = 0; i < n[k - 1]; i++) if (k === 1 || m.W[k - 1][i][j]) cut.push(...pocketRects(L, m.W[k - 1][i][j]).map(([u0, u1, w0, w1]) => R(xz(i) * pu + d + u0, xz(i) * pu + d + u1, w + w0, w + w1)))
    if (isWord) txt.push(...textPolys(m.vocab[c.words[j - firstWord]], px).map(q => map(q.map(([x, y]) => [from + 1.6 + d + x, odd ? w - 3.5 * px + y : w + 3.5 * px - y])))) }
  const us = D.us[odd] + pull, W = D.across[odd], out = us + L.spine, holes = []
  a.push(R(us - .2, out, -2, W + 2))
  if (k === 0) holes.push(...[6, W / 2, W - 6].map(w => T.circle(w, us + D.spine / 2 + .6, 2.1)))
  for (const t of D.tongues[k]) { const b = D.stop // the bump stands at b + 1 .. b + 3 when the comb is at rest
    a.push(R(out - .2, out + D.stop + L.wall + L.tongueOut, t - L.tongue / 2, t + L.tongue / 2)); holes.push(R(out + b + .7, out + b + 3.4, t - 2.5, t + 2.5), R(out + b + 1 - L.pull - .3, out + b + 3 - L.pull, t - 2.5, t + 2.5)) }
  let s = sheet(a, holes, L.h).add(flat(zz, L.springH)); if (cut.length) s = s.subtract(flat(cut, L.pocket + .5, -.5)); if (teeth.length) s = s.add(flat(teeth, L.toothH + .1, L.h - .1)); if (txt.length) s = s.subtract(flat(txt, 1, L.h - .5))
  return s
}
export function deepBase(T, D, m) {
  const { L, N, X, Y, Nx, Ny, R } = D, { box, sum, M } = T, p = L.pitch, f = L.floor, zb = D.z[1] - .15, rib = (p - L.bar) / 2 - L.play, ribY = (D.py - L.bar) / 2 - L.play, a = [box(D.x0, D.x1, D.y0, D.y1, 0, f)], head = D.z[N - 1] - .15
  for (let i = 0; i <= Nx; i++) { const x = i * p; a.push(box(x - rib, x + rib, i <= R ? D.tail + 4 : -.5, Y + 2, f - .1, zb)) // walls between the inputs
    if (N > 2) for (let h = 0; h <= Ny; h++) a.push(box(x - rib, x + rib, h * D.py - ribY, h * D.py + ribY, zb - .1, head)) } // pillars, all the way up
  for (let i = R; i < Nx; i++) a.push(box(i * p + rib - .01, (i + 1) * p - rib + .01, -.5, Y, f - .1, zb)) // floor where there are no inputs
  for (let k = 1; k < N; k++) if (D.lab[k] >= 0) { // word bars: a ledge under the labels, ribs between them
    const odd = k % 2, pw = odd ? D.py : p, rw = odd ? ribY : rib, u0 = -L.labelLen * (D.lab[k] + 1), n = D.n[k], first = n - m.combs[k].words.length, z = D.z[k] - .15, B = (u, v, w0, w1, z0, z1) => odd ? box(u, v, w0, w1, z0, z1) : box(w0, w1, u, v, z0, z1)
    const below = m.combs.some((_, q) => q && q < k && q % 2 === odd && D.lab[q] >= 0), z0 = odd ? f - .1 : D.zA + L.h + .25 // a lower word comb has to drop in past here: then no ledge, the bars reach out freely from the crossings
    for (let j = first; j <= n; j++) { const w = j * pw; a.push(B(u0 + 3, u0 + L.labelLen - .9 - (odd ? 4 : 0), w - rw, w + rw, f - .1, z), B(u0 + 3, u0 + 7, w - rw, w + rw, f - .1, D.z[k] + 2.4)) }
    if (!below) a.push(B(u0 + 1, u0 + 3.1, first * pw, n * pw, z0, z)) }
  for (const s of [0, 1]) { const ks = D.n.map((_, k) => k).filter(k => k && k % 2 === s); if (!ks.length) continue // end walls with slots for the tongues
    const W = D.across[s], u = D.wall0[s], hi = D.z[ks.at(-1)] + L.h, B = (v0, v1, w0, w1, z0, z1) => s ? box(v0, v1, w0, w1, z0, z1) : box(w0, w1, v0, v1, z0, z1), slots = [], bumps = []
    for (const k of ks) for (const t of D.tongues[k]) { const zs = D.z[k] - .1, g = L.tongue / 2 + .25; slots.push(B(u - 1, u + L.wall + 1, t - g, t + g, zs, hi + 5))
      bumps.push(M.hull([B(u + 1, u + 3, t - 2.2, t + 2.2, zs - .3, zs + .05), B(u + 2.4, u + 3, t - 2.2, t + 2.2, zs - .3, zs + L.bump)])) }
    a.push(B(u, u + L.wall, -2, W + 2, f - .1, hi).subtract(sum(slots)), ...bumps) }
  for (const x of [6, X / 2, X - 6]) a.push(M.cylinder(L.h + .4, 1.9, 1.9, 24).translate([x, D.us[0] + D.spine / 2 + .6, f - .1])) // comb 0 is held by three studs
  const e = m.e, cy = D.tail - 2.6 - D.card[1]
  for (let k = 0; k <= 3; k++) a.push(box(k * e * p - .2 - (k === 0 ? 1.6 : 0), k * e * p + (k === 3 ? 1.8 : .2), cy - 3.4, D.tail - 6, f - .1, f + 4.2))
  a.push(box(-1.8, R * p + 1.8, cy - 3.4, cy - .35, f - .1, f + 2.6))
  return sum(a)
}
/** the logic: values of every bar of every comb. x = card bits */
export function deepRun(m, x) { const v = [x], stop = (w, on) => w === 1 ? on : w === 2 ? !on : false
  for (let k = 1; k < m.combs.length; k++) v.push(Array.from({ length: m.W[k - 1][0].length }, (_, j) => v[k - 1].some((q, i) => stop(m.W[k - 1][i][j], q)) ? 0 : 1)); return v }
/** words allowed next, given the bars */
export const deepWords = (m, v) => { const n = barCount(m), o = []; m.combs.forEach((c, k) => c.words.forEach((w, j) => { if (v[k][n[k] - c.words.length + j]) o.push(w) })); return o.sort((a, b) => a - b) }
export function buildDeep(T, m, o = {}) {
  const D = deepDims(m, o), { L } = D, mv = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], V = m.vocab.length, name = v => v === V ? 'START' : m.vocab[v], seat = k => mv(k * m.e * L.pitch + .55, D.tail - 2.6 - D.card[1], L.floor + .1)
  const parts = [{ id: 'base', name: 'Base board', group: 'frame', qty: 1, solid: deepBase(T, D, m), place: [mv(0, 0, 0)] }]
  m.combs.forEach((c, k) => parts.push({ id: `comb${k}`, name: `Comb ${k}: ${k === 0 ? 'inputs' : c.words.length ? 'words' : 'hidden'}`, group: k === 0 ? 'moving' : c.words.length ? 'register' : 'weights', qty: 1, solid: comb(T, D, m, k), place: [mv(0, 0, D.z[k])], trained: k > 0 }))
  for (let v = 0; v <= V; v++) parts.push({ id: `card-${name(v)}`.replace('—', 'dash').replace(/\.$/, 'stop').replace(',', 'comma'), name: `Word card "${name(v)}"`, group: 'keys', qty: v === V ? 3 : 2, solid: lockCard(T, D, m.E[v], name(v), v === V ? 'OR NOTHING' : (m.Q[v] < m.C ? `ASKS ${m.Q[v] + 1}  ` : '') + `KIND ${m.K[v] + 1}`), place: [], trained: true, key: v })
  return { D, parts, seat, model: m }
}
