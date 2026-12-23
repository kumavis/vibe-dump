// Plates of the whole drum machine (docs/drum.md).   node tools/make-drum.mjs <folder> [model name, else drum14]
// Every part is laid on the side that leaves the least hanging in the air, then the parts are packed on beds of 256 x 256 mm. Writes one STL a plate, assembled.stl (to look at, not to print) and parts.txt.
import fs from 'node:fs'
import Module from 'manifold-3d'
import * as M from '../src/gen/drum-machine.js'
import * as B from '../src/gen/drum-machine-parts.js'
import * as D from '../src/gen/drum.js'
import { toolkit } from '../src/gen/parts.js'
import { stl } from './export-cell2.mjs'
const SIDES = [[0, -90, 0], [0, 90, 0], [90, 0, 0], [-90, 0, 0], [0, 0, 0], [180, 0, 0]], BED = 256, GAP = 3
/** the widest piece that would start in the air: wide = more than this from the layer below on every side, mm. area of all of them */
export function hanging(s, h = .4) { const b = s.boundingBox(); let prev = s.slice(b.min[2] + .05), area = 0, wide = 0; const base = prev.area(); for (let z = b.min[2] + h; z < b.max[2]; z += h) { const c = s.slice(z + .02), u = c.subtract(prev.offset(h * 1.3, 'Round', 2, 16)), a = u.area(); if (a > .3) { area += a; let w = 0; for (const k of [.3, .6, 1, 1.5, 2.5, 4, 7, 12]) { if (u.offset(-k, 'Round', 2, 16).isEmpty()) break; w = k } wide = Math.max(wide, w) } prev = c } return { base, area, wide } }
export function lay(name, s, d) { const drop = q => { const b = q.boundingBox(); return q.translate(b.min.map(x => -x)) }; if (/^word segment/.test(name)) { const q = D.printed(name, s, d); return { s: drop(q), ...hanging(q) } }
  if (/ segment /.test(name)) { const q = D.printed('input segment ' + name.match(/\d+$/)[0], s, d); return { s: drop(q), ...hanging(q) } }
  const list = SIDES.map(a => { const q = drop(s.rotate(a)); return { s: q, ...hanging(q) } }); list.sort((a, b) => a.wide - b.wide || b.base - a.base); return list[0] }
export const load = name => JSON.parse(fs.readFileSync(new URL(`../src/models/${name}.json`, import.meta.url)))
export async function whole(model = 'drum14') { const K = await Module(); K.setup(); const T = toolkit(K), m = load(model), q = M.machineFor({ R: m.drumRows.length, H: m.H, discs: m.look.discs, kind: m.look.kind }); return { K, T, m, q, ...B.machine(T, q, m) } }
if (process.argv[1].endsWith('make-drum.mjs')) { const folder = process.argv[2]; if (!folder) throw new Error('node tools/make-drum.mjs <folder> [model]'); fs.mkdirSync(folder, { recursive: true }); const { T, q, m, L, parts } = await whole(process.argv[3]), all = []
  { const mo = new B.Motion(q, L, m), o = mo.state(0), s = T.sum(parts.map(p => B.placed(p, o))), b = s.boundingBox(); fs.writeFileSync(`${folder}/assembled.stl`, stl(s)); console.log(`the machine as it stands: ${b.max.map((v, i) => (v - b.min[i]).toFixed(0)).join(' x ')} mm (along the axles, deep, high)`) }
  for (const p of parts) { const r = lay(p.name, p.s, q.d), b = r.s.boundingBox(), [w, l, h] = b.max; all.push({ name: p.name, ...r, w, l, h, g: r.s.volume() * 1.24e-3 }) }
  for (const p of all) if (Math.max(p.w, p.l) > BED && Math.min(p.w, p.l) < 15) { const q = p.s.rotate([0, 0, 45]), b = q.boundingBox(); p.s = q.translate(b.min.map(x => -x)); p.w = b.max[0] - b.min[0]; p.l = b.max[1] - b.min[1]; p.across = true } // a long rod lies across the bed
  for (const p of all) if (p.w > p.l) { p.s = p.s.rotate([0, 0, 90]).translate([p.l, 0, 0]);[p.w, p.l] = [p.l, p.w] }
  all.sort((a, b) => b.l - a.l); const plates = []; const put = p => { for (const pl of plates) { for (const c of pl.cols) if (c.w >= p.w && c.y + p.l <= BED) { p.x = c.x; p.y = c.y; c.y += p.l + GAP; pl.list.push(p); return } if (pl.x + p.w <= BED) { pl.cols.push({ x: pl.x, w: p.w, y: p.l + GAP }); p.x = pl.x; p.y = 0; pl.x += p.w + GAP; pl.list.push(p); return } } plates.push({ x: 0, cols: [], list: [] }); put(p) }
  for (const p of all) { if (p.l > BED || p.w > BED) { console.log(`TOO LARGE for the bed: ${p.name} ${p.w.toFixed(0)} x ${p.l.toFixed(0)}`); continue } put(p) }
  const text = []; plates.forEach((pl, i) => { const s = T.sum(pl.list.map(p => p.s.translate([p.x, p.y, 0]))); fs.writeFileSync(`${folder}/plate-${String(i + 1).padStart(2, '0')}.stl`, stl(s)); text.push(`plate ${i + 1}`); for (const p of pl.list) text.push(`  ${p.name.padEnd(32)} ${p.w.toFixed(0)} x ${p.l.toFixed(0)} x ${p.h.toFixed(0)} mm, ${p.g.toFixed(1)} g if solid, hanging ${p.wide}`) })
  fs.writeFileSync(`${folder}/parts.txt`, text.join('\n') + '\n'); console.log(`${all.length} parts on ${plates.length} plates, ${all.reduce((s, p) => s + p.g, 0).toFixed(0)} g if printed solid. Wider than 1 mm in the air: ${all.filter(p => p.wide > 1).map(p => `${p.name} ${p.wide}`).join(', ') || 'none'}`) }
