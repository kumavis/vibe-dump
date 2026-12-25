// Moves every sample of the parts bin through one cycle and looks for parts that pass through each other.
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import * as Cells from '../src/gen/cells.js'
const K = await Module(); K.setup(); const T = toolkit(K); let bad = 0
for (const [n, f] of Object.entries(Cells)) { if (!/Cell$/.test(n)) continue
  const ps = f(T), worst = {}; for (const p of ps) if (p.solid && (p.solid.status() !== 'NoError' || p.solid.decompose().length !== 1)) { bad++; console.log(n, p.id, 'is not one clean solid') }
  for (let i = 0; i <= 20; i++) { const t = i / 20, all = ps.flatMap(p => { if (!p.solid) return []; let m = p.at(t); if (typeof m[0] === 'number') m = [m]; const s = p.shape ? p.shape(t) : p.solid; return m.filter(Boolean).map((q, k) => ({ id: p.id + (m.length > 1 ? ' ' + (k + 1) : ''), s: s.transform(q) })) })
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const v = all[a].s.intersect(all[b].s).volume(), k = all[a].id + ' x ' + all[b].id; if (v > (worst[k]?.[0] ?? .3)) worst[k] = [v, t] } }
  const w = Object.entries(worst); bad += w.length; console.log(`${n}: ${w.map(([k, [v, t]]) => `${k} ${v.toFixed(1)} mm3 at ${t}`).join('; ') || 'nothing touches'}`) }
process.exitCode = bad ? 1 : 0
