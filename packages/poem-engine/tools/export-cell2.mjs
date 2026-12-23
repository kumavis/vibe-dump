// Print files of a machine with the second cell: one STL per plate, everything the way it is printed.
//   node tools/export-cell2.mjs out-folder [model.json]
import fs from 'node:fs'
import path from 'node:path'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as C2 from '../src/gen/cell2.js'
export function stl(solid) { const m = solid.getMesh(), n = m.triVerts.length / 3, b = Buffer.alloc(84 + 50 * n), v = i => [0, 1, 2].map(k => m.vertProperties[m.numProp * i + k]); b.writeUInt32LE(n, 80)
  for (let t = 0; t < n; t++) { const p = [0, 1, 2].map(k => v(m.triVerts[3 * t + k])), a = p[1].map((x, k) => x - p[0][k]), c = p[2].map((x, k) => x - p[0][k]), q = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], l = Math.hypot(...q) || 1; [...q.map(x => x / l), ...p.flat()].forEach((x, k) => b.writeFloatLE(x, 84 + 50 * t + 4 * k)) } return b }
/** a solid with its corner at the origin */
export const drop = s => { const b = s.boundingBox(); return s.translate(b.min.map(x => -x)) }, flipped = s => drop(s.rotate([180, 0, 0])), size = s => { const b = s.boundingBox(); return b.max.map((v, i) => v - b.min[i]) }
/** rows of equal long bars, straight if they fit and corner to corner if not */
function bars(T, list, name, S = 252, gap = 2) { const [w, l] = size(list[0]).slice(0, 2), out = [], long = Math.max(w, l), wide = Math.min(w, l), lay = s => drop(w > l ? s.rotate([0, 0, 90]) : s), diag = long > S, band = diag ? 2 * (S / Math.SQRT2 - long / 2) : S, per = Math.floor((band + gap) / (wide + gap))
  if (per < 1) throw new Error(`${name} does not fit: ${long.toFixed(0)}`)
  for (let k = 0; k < list.length; k += per) { const g = list.slice(k, k + per), W = g.length * (wide + gap) - gap, s = T.sum(g.map((q, i) => lay(q).translate([i * (wide + gap) - W / 2, -long / 2, 0]))); out.push([`${name}-${k / per + 1}`, drop(diag ? s.rotate([0, 0, 45]) : s), g.length]) } return out }
function grid(T, list, name, S = 252, gap = 2) { const [w, l] = size(list[0]), nx = Math.floor((S + gap) / (w + gap)), ny = Math.floor((S + gap) / (l + gap)), out = []; for (let k = 0; k < list.length; k += nx * ny) { const g = list.slice(k, k + nx * ny); out.push([`${name}-${k / nx / ny + 1}`, T.sum(g.map((q, i) => drop(q).translate([(i % nx) * (w + gap), Math.floor(i / nx) * (l + gap), 0]))), g.length]) } return out }
export function plates(T, m, cell = C2.CELL2) { const out = [], mods = C2.modules(m, cell.V), D0 = C2.layout(mods[0], cell)
  mods.forEach((q, i) => { const D = C2.layout(q, cell), n = `m${i + 1}`, t = C2.tiles(T, D), add = (name, s) => out.push([`${n}-${name}`, drop(s), 1]); t.tiles.forEach(([k, s]) => add(k.replace(' ', '-'), s))
    const A = q.W1.map((_, j) => drop(C2.stickA(T, D, j))), what = D.split
    out.push(...bars(T, A, n + '-inputs')); if (what) { out.push(...bars(T, q.W2.map((_, h) => drop(C2.combB(T, D, [], 0, 'bars', h))), n + '-hidden'), ...bars(T, q.vocab.map((_, v) => flipped(C2.combC(T, D, [], 0, 'bars', v))), n + '-words')) }
    add('drive-hidden', C2.combB(T, D, [], 0, what ? 'drive' : 'comb')); add('drive-words', C2.combC(T, D, [], 0, what ? 'drive' : 'comb').rotate([180, 0, 0]))
    out.push([`${n}-small`, T.sum([drop(C2.strap(T, D)), drop(C2.strap(T, D, true)).translate([0, 17, 0]), ...[0, 1, 2, 3].map(k => drop(C2.wedge(T)).translate([k * 30, 34, 0])), ...t.keys.map(([, s], k) => drop(s).translate([(k % 10) * 20, 44 + 20 * Math.floor(k / 10), 0]))]), 1]) })
  const cards = []; for (let v = 0; v <= m.vocab.length; v++) for (let k = 0; k < (v === m.vocab.length ? 3 : 2) * mods.length; k++) cards.push(flipped(C2.card(T, D0, v === m.vocab.length ? m.E[v] || Array(m.e).fill(0) : m.E[v], m.vocab[v] || 'START'))); out.push(...grid(T, cards, 'cards')); return out }
if (import.meta.url === `file://${process.argv[1]}`) { const K = await Module(); K.setup(); const T = toolkit(K), dir = process.argv[2], m = JSON.parse(fs.readFileSync(process.argv[3] || new URL('../src/models/tiny-locks.json', import.meta.url))); fs.mkdirSync(dir, { recursive: true })
  for (const [name, s, n] of plates(T, m)) { fs.writeFileSync(path.join(dir, name + '.stl'), stl(s)); console.log(`${name.padEnd(22)} ${String(n).padStart(3)} parts, ${size(s).map(x => x.toFixed(0)).join(' x ')} mm, ${(s.volume() / 1000).toFixed(0)} cm3 solid`) } }
