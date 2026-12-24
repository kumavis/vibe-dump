// Plates of the word axle with its memory, second drawing (docs/drum.md).   node tools/make-drum2.mjs <folder> [model, else the one that is drawn]
import fs from 'node:fs'
import Module from 'manifold-3d'
import * as M from '../src/gen/drum2.js'
import * as B from '../src/gen/drum2-parts.js'
import { toolkit } from '../src/gen/parts.js'
import { stl } from './export-cell2.mjs'
import { hanging, load } from './make-drum.mjs'
export { load }
const BED = 256, GAP = 7, FREE = 246 // FREE: what a part may measure and still have its brim
/** the machine that is drawn, the frame that other models share, and how a smaller model is put on it: src/gen/drum2.js */
export const { DRAWN, FRAME, fit, machineOf } = M
export async function stand(model = DRAWN, o) { const K = await Module(); K.setup(); const T = toolkit(K), m = fit(typeof model === 'string' ? load(model) : model), q = M.machineFor({ R: m.drumRows.length, H: m.H, discs: m.look.discs, kind: m.look.kind, places: m.places, o }); return { K, T, m, q, ...B.machine(T, q, m) } }
/** every part is drawn a little smaller in its first two layers, inside and outside, because the first layer is squashed wider than it is drawn (.2 mm in budget.js). s: as it lies on the bed */
export const FOOT = [[0, .2, .35], [.2, .4, .15]]
export function footed(s) { const top = s.trimByPlane([0, 0, 1], FOOT.at(-1)[1]), low = FOOT.map(([a, b, d]) => s.slice((a + b) / 2).offset(-d, 'Round', 2, 16).extrude(b - a + .02).translate([0, 0, a])), all = low.reduce((r, l) => r.add(l), top); const p = all.decompose(); return p.length === 1 ? all : p.sort((a, b) => b.volume() - a.volume())[0] }
/** printed solid: they are twisted or bent hard */
export const SOLID = /^(programme shaft|shaft of|axle|stub axle|lever axle|key \d|gib|roller|cheek|lever [AB\d]|bow tie|bar [MR]|lock lever|catch|pinion|wheel of|cam |rocker|bolt|wedge|tie|sleeve|comb)/
/** how a part lies on the bed: the side with the least in the air, then turned until it fits. Sides that may never be used: standing bars, which would bend across their layers */
export function lay(name, s, more = {}) { if (more.roll) s = s.rotate([more.roll, 0, 0]); else if (more.first) s = s.rotate(more.first); if (more.stave != null) s = s.rotate([-more.stave / (Math.PI / 180), 0, 0]); const drop = q => { const b = q.boundingBox(); return q.translate(b.min.map(x => -x)) }, long = /^(gib|axle|setting pin|bar [A-LN-Z]|programme shaft|shaft of|knife|blade|bar that|carriage|stave|lever of the|post of the|lever axle|tie[ ,]|pin |stub|cap, post)/.test(name) && !/ arm$/.test(name), sides = [[0, -90, 0], [0, 90, 0], [90, 0, 0], [-90, 0, 0], [0, 0, 0], [180, 0, 0]].slice(more.stave != null || /^key \d/.test(name) || name === 'cap, post' ? 4 : long ? 2 : 0, more.stave != null || /^key \d/.test(name) /* on its flat side */ ? 5 : long ? 6 : /^wedge/.test(name) ? 6 : 2)
  const best = sides.map(a => { const q = drop(s.rotate(a)); return { s: q, ...hanging(q) } }).sort((a, b) => a.wide - b.wide || b.base - a.base)[0]; const g = best.s.getMesh(), pts = []; for (let i = 0; i < g.vertProperties.length; i += g.numProp) pts.push([g.vertProperties[i], g.vertProperties[i + 1]])
  let r = null; for (let a = 0; a < 180; a += 3) { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [y, z] of pts) { const u = y * c - z * n, v = y * n + z * c; if (u < y0) y0 = u; if (u > y1) y1 = u; if (v < z0) z0 = v; if (v > z1) z1 = v } const w = y1 - y0, l = z1 - z0; if (!r || Math.max(w, l, FREE) * 1e6 + w * l < Math.max(r.w, r.l, FREE) * 1e6 + r.w * r.l - 1) r = { a, w, l } } r.s = drop(best.s.rotate([0, 0, r.a]))
  return { ...best, ...r, raw: best.s, h: r.s.boundingBox().max[2] } }
/** tall for what it stands on, or nearly nothing on the bed */
const brim = p => p.base < 60 || p.h > 4 * Math.sqrt(p.base) || p.base < p.l * 12 && p.l > 60
/** one part as it is printed. solid: printed full, else at 15 % */
export const item = (name, s, more = {}) => { const r = lay(name, s, more); r.s = footed(r.s); r.raw = footed(r.raw); return { name, ...r, g: s.volume() * 1.24e-3, solid: more.solid ?? SOLID.test(name) } }
/** puts the parts on plates. Solid and light parts never share a plate: the infill is a setting of the plate, not of the part */
export function pack(T, all) { all = [...all]
  // bars longer than the bed lie side by side across its corners
  for (const solid of [true, false]) { const long = all.filter(p => { if (!p.raw) return false; const b = p.raw.boundingBox().max; return p.solid === solid && b[0] > FREE && b[1] < 30 }).sort((a, b) => b.raw.boundingBox().max[1] - a.raw.boundingBox().max[1]); let group = [], y = 0; const close = () => { if (!group.length) return; const s = T.sum(group.map(g => g[1])).rotate([0, 0, 45]), b = s.boundingBox(); all.push({ name: group.map(g => g[0].name).join(' + '), s: s.translate(b.min.map(v => -v)), w: b.max[0] - b.min[0], l: b.max[1] - b.min[1], h: b.max[2] - b.min[2], base: Math.min(...group.map(g => g[0].base)), wide: Math.max(...group.map(g => g[0].wide)), g: group.reduce((n, g) => n + g[0].g, 0), of: group.length, solid }); group = []; y = 0 }
    for (const p of long) { const w = p.raw.boundingBox().max[1]; if (y + w > 52) close(); group.push([p, p.raw.translate([0, y, 0])]); y += w + 5; all.splice(all.indexOf(p), 1) } close() }
  for (const p of all) if (p.w > p.l) { p.s = p.s.rotate([0, 0, 90]).translate([p.l, 0, 0]);[p.w, p.l] = [p.l, p.w] }
  const plates = []; for (const p of all.sort((a, b) => b.solid - a.solid || b.l - a.l)) { if (p.l > BED + .01) { console.log(`TOO LARGE for the bed: ${p.name} ${p.w.toFixed(0)} x ${p.l.toFixed(0)}`); continue }
    const onto = pl => { for (const c of pl.cols) if (c.w >= p.w && c.y + p.l <= BED) { p.x = c.x; p.y = c.y; c.y += p.l + GAP; pl.list.push(p); return true } if (pl.x + p.w > BED) return false; pl.cols.push({ x: pl.x, w: p.w, y: p.l + GAP }); p.x = pl.x; p.y = 0; pl.x += p.w + GAP; pl.list.push(p); return true }; if (plates.some(pl => pl.solid === p.solid && onto(pl))) continue; const pl = { x: 0, cols: [], list: [], solid: p.solid }; plates.push(pl); onto(pl) }
  return { all, plates } }
/** writes one stl a plate, and the list. The name of a plate says how it is filled */
export function writePlates(T, folder, plates, head = '') { const text = []; plates.forEach((pl, i) => { const n = `${head}plate-${String(i + 1).padStart(2, '0')}-${pl.solid ? 'solid' : 'light'}`, s = T.sum(pl.list.map(p => p.s.translate([p.x, p.y, 0]))); fs.writeFileSync(`${folder}/${n}.stl`, stl(s)); text.push(`${n}: ${pl.solid ? 'infill 100 %' : 'infill 15 %'}`); for (const p of pl.list) text.push(`  ${p.name.padEnd(32)} ${p.w.toFixed(0)} x ${p.l.toFixed(0)} x ${p.h.toFixed(0)} mm, ${p.g.toFixed(1)} g if solid, stands on ${(p.base / 100).toFixed(1)} cm2, hanging ${p.wide}${brim(p) ? ', BRIM' : ''}`) }); return text }
if (process.argv[1]?.endsWith('make-drum2.mjs')) { const folder = process.argv[2]; if (!folder) throw new Error('node tools/make-drum2.mjs <folder> [model]'); fs.mkdirSync(folder, { recursive: true }); const { T, q, m, L, parts } = await stand(process.argv[3])
  { const mo = new B.Motion(q, L, m), o = mo.state(0), s = T.sum(parts.map(p => B.placed(p, o))), b = s.boundingBox(); fs.writeFileSync(`${folder}/assembled.stl`, stl(s)); console.log(`as it stands: ${b.max.map((v, i) => (v - b.min[i]).toFixed(0)).join(' x ')} mm (along the axles, deep, high)`) }
  const { all, plates } = pack(T, [...parts.map(p => item(p.name, p.s, p)), ...B.V.setPins(T, q, L).map((s, i) => item(`setting pin ${i + 1}, a tool`, s, { solid: true }))])
  fs.writeFileSync(`${folder}/parts.txt`, writePlates(T, folder, plates).join('\n') + '\n'); console.log(`give a brim to: ${all.filter(brim).map(p => p.name).join(', ')}`); const few = all.filter(p => p.base < 20); if (few.length) console.log(`little on the bed: ${few.map(p => `${p.name} ${p.base.toFixed(0)} mm2`).join(', ')}`); console.log(`${all.reduce((n, p) => n + (p.of || 1), 0)} parts on ${plates.length} plates (${plates.filter(p => p.solid).length} solid, ${plates.filter(p => !p.solid).length} light), ${all.reduce((s, p) => s + p.g, 0).toFixed(0)} g if all were printed solid. Wider than 1 mm in the air: ${all.filter(p => p.wide > 1).map(p => `${p.name} ${p.wide}`).join(', ') || 'none'}`) }
