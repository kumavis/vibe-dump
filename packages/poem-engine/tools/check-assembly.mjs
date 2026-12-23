// Can the drum machine be put together by sliding parts along its axles? Takes it apart on paper: node tools/check-assembly.mjs [model] [pixel in mm]
//   node tools/check-assembly.mjs stand [pixel]     the same for the word axle with its memory, second drawing. Wedges are pulled out upwards first (is their way free?), and every part must come off alone and have no more than 1.5 mm of way along its axle
// Every part gets a depth map seen along x (least and greatest x in each pixel). A part can leave to the right if in no pixel anything stands to the right of any of its own material.
// Parts are taken away one after the other. Where none leaves alone, the smallest group that can leave is taken (TOGETHER): such parts must be bent, turned or joined first. The way back is an order of assembly.
// Not seen: contacts narrower than two pixels, springs that must be bent less than that, whether a hand reaches in, whether loose parts stay where they were put.
import { whole } from './make-drum.mjs'
import * as B1 from '../src/gen/drum-machine-parts.js'
import * as B2 from '../src/gen/drum2-parts.js'
import { stand } from './make-drum2.mjs'
const second = process.argv[2] === 'stand', B = second ? B2 : B1; let bad = 0; const fail = s => { bad++; console.log(`  PROBLEM: ${s}`) }
const px = +process.argv[3] || .4, { q, m, L, parts } = second ? await stand('drum14') : await whole(process.argv[2] || 'drum14'), mo = new B.Motion(q, L, m), o = mo.state(0)
/** least and greatest x of a solid over a grid in y, z */
function depth(s) { const g = s.getMesh(), P = g.vertProperties, k = g.numProp, T = g.triVerts, b = s.boundingBox(), y0 = Math.floor(b.min[1] / px), z0 = Math.floor(b.min[2] / px), w = Math.ceil(b.max[1] / px) - y0 + 1, h = Math.ceil(b.max[2] / px) - z0 + 1, lo = new Float32Array(w * h).fill(1e9), hi = new Float32Array(w * h).fill(-1e9)
  for (let t = 0; t < T.length; t += 3) { const [a, c, e] = [0, 1, 2].map(i => { const v = T[t + i] * k; return [P[v], P[v + 1] / px - y0, P[v + 2] / px - z0] }), area = (c[1] - a[1]) * (e[2] - a[2]) - (c[2] - a[2]) * (e[1] - a[1]); if (Math.abs(area) < 1e-9) continue
    for (let j = Math.max(0, Math.ceil(Math.min(a[2], c[2], e[2]) - .5)); j + .5 <= Math.max(a[2], c[2], e[2]); j++) for (let i = Math.max(0, Math.ceil(Math.min(a[1], c[1], e[1]) - .5)); i + .5 <= Math.max(a[1], c[1], e[1]); i++) { const y = i + .5, z = j + .5, u = ((c[1] - y) * (e[2] - z) - (c[2] - z) * (e[1] - y)) / area, v = ((e[1] - y) * (a[2] - z) - (e[2] - z) * (a[1] - y)) / area, n = 1 - u - v; if (u < -1e-6 || v < -1e-6 || n < -1e-6) continue; const x = u * a[0] + v * c[0] + n * e[0], r = j * w + i; if (x < lo[r]) lo[r] = x; if (x > hi[r]) hi[r] = x } }
  return { y0, z0, w, h, lo, hi } }
const D = parts.map(p => depth(B.placed(p, o))), N = parts.length
/** does b stand in the way of a when a leaves to the right (dir 1) or left (-1)? */
function blocks(a, b, dir) { const y0 = Math.max(a.y0, b.y0), y1 = Math.min(a.y0 + a.w, b.y0 + b.w), z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z0 + a.h, b.z0 + b.h), at = (y, z) => { const i = (z - a.z0) * a.w + y - a.y0, k = (z - b.z0) * b.w + y - b.y0; return a.hi[i] > -1e8 && b.hi[k] > -1e8 && (dir > 0 ? b.hi[k] > a.lo[i] + .05 : b.lo[k] < a.hi[i] - .05) }
  for (let z = z0; z < z1 - 1; z++) for (let y = y0; y < y1 - 1; y++) if (at(y, z) && at(y + 1, z) && at(y, z + 1) && at(y + 1, z + 1)) return true; return false }
const soft = /^search gear x clutch disc|^clutch disc x search gear|^ratchet x pawls$|^pawls x ratchet|^second sheet x pawls$|^pawls x second sheet/ // sprung arms on teeth and the pawls on their banks: turned to a gap they pass
const way = [1, -1].map(d => D.map((a, i) => D.flatMap((b, k) => k !== i && !soft.test(`${parts[i].name} x ${parts[k].name}`) && blocks(a, b, d) ? [k] : []))), left = new Set(parts.keys()), name = i => parts[i].name
for (const i of [...left]) if (/^floor/.test(name(i))) left.delete(i) // the floor is dropped away first
if (second) { const at = parts.map(p => B.placed(p, o)); for (const i of [...left]) if (/^wedge/.test(name(i))) { const a = parts[i].at(o)[0], b = parts[i].s.boundingBox(), cut = z => { const c = parts[i].s.slice(z); return c.area() }, way = cut(b.max[2] - 1) > cut(b.min[2] + 1) ? 1 : -1, dir = [0, -Math.sin(a) * way, Math.cos(a) * way]; // it leaves with its thick end first
      let hit = new Set(); for (let k = 2; k <= 28; k += 2) { const s = at[i].translate(dir.map(v => v * k)); for (let j = 0; j < N; j++) if (j !== i && !/^wedge/.test(name(j)) && s.intersect(at[j]).volume() > .5) hit.add(name(j)) } if (hit.size) fail(`${name(i)} cannot be pulled out: ${[...hit].join(', ')}`); left.delete(i) } }
/** everything that has to leave with part i */
const along = (i, d) => { const s = new Set([i]), todo = [i]; while (todo.length) for (const k of way[d][todo.pop()]) if (left.has(k) && !s.has(k)) { s.add(k); todo.push(k) } return s }
for (let round = 1; left.size; round++) { const out = []; for (const i of left) { const d = [0, 1].filter(d => !way[d][i].some(k => left.has(k))); if (d.length) out.push([i, d]) }
  if (out.length) { for (const [i] of out) left.delete(i); console.log(`round ${round}: ${out.map(([i, d]) => name(i) + (d.length > 1 ? '' : d[0] ? ' <' : ' >')).join(', ')}`); continue }
  if (second) fail('nothing comes off alone')
  let best = null; for (const i of left) for (const d of [0, 1]) { const s = along(i, d); if (!best || s.size < best.s.size) best = { s, d } } // nothing leaves alone: the smallest group that can
  if (best.s.size === left.size) break; for (const i of best.s) left.delete(i); console.log(`round ${round}: TOGETHER ${best.d ? '<' : '>'} (${best.s.size}) ${[...best.s].map(name).join(', ')}`) }
console.log(left.size ? `\nstay locked together (${left.size}):` : `\nall ${N} parts come apart along the axles`)
for (const i of left) console.log(`  ${name(i).padEnd(30)} right: ${way[0][i].filter(k => left.has(k)).map(name).slice(0, 5).join(', ')} | left: ${way[1][i].filter(k => left.has(k)).map(name).slice(0, 5).join(', ')}`)
/** how far a part can slide along the axles in the finished machine before anything stands in its way, floor left out */
function free(i, dir) { const a = D[i]; let g = 1e9; for (let k = 0; k < N; k++) { if (k === i || /^floor/.test(name(k)) || !(dir > 0 ? way[0] : way[1])[i].includes(k)) continue; const b = D[k], y0 = Math.max(a.y0, b.y0), y1 = Math.min(a.y0 + a.w, b.y0 + b.w), z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z0 + a.h, b.z0 + b.h); const gap = (y, z) => { const p = (z - a.z0) * a.w + y - a.y0, r = (z - b.z0) * b.w + y - b.y0; if (a.hi[p] < -1e8 || b.hi[r] < -1e8) return 1e9; const v = dir > 0 ? b.lo[r] - a.hi[p] : a.lo[p] - b.hi[r]; return v > -.05 ? Math.max(0, v) : (dir > 0 ? b.hi[r] > a.lo[p] + .05 : b.lo[r] < a.hi[p] - .05) ? 0 : 1e9 }
  for (let z = z0; z < z1 - 1; z++) for (let y = y0; y < y1 - 1; y++) g = Math.min(g, Math.max(gap(y, z), gap(y + 1, z), gap(y, z + 1), gap(y + 1, z + 1))) } return g }
console.log('\nway along the axles in the finished machine, parts with more than 1.5 mm in all (mm to the left, to the right). Only friction holds them:')
const loose = []; for (let i = 0; i < N; i++) { if (/^floor|leg/.test(name(i)) || second && /^cap/.test(name(i))) continue; /* second drawing: caps snap into a neck of their pin */ const l = free(i, -1), r = free(i, 1); if (second && l + r > 1.5) bad++; if (second && l + r > .75 && l + r <= 1.5) loose.push(`${name(i)} ${(l + r).toFixed(1)}`); if (l + r > 1.5) console.log(`  ${name(i).padEnd(30)} ${l > 1e8 ? 'falls out' : l.toFixed(1)}  ${r > 1e8 ? 'falls out' : r.toFixed(1)}`) }
if (second) { console.log(`  between .75 and 1.5 mm: ${loose.join(', ')}`); console.log(bad || left.size ? `${bad + left.size} PROBLEMS` : '\nAll checks passed'); process.exitCode = bad || left.size ? 1 : 0 }
