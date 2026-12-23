// Builds the drum machine and says where its parts stand, away from the page. The solids and the motion are the ones the printable plates come from (tools/make-drum2.mjs): src/gen/drum2*.js.
import { library } from './solids.js'
import * as M from '../gen/drum2.js'
import * as B from '../gen/drum2-parts.js'
import { toolkit } from '../gen/parts.js'
// same as FRAME and fit() in tools/make-drum2.mjs, which cannot be imported here because that file reads the command line
const FRAME = { H: 8, discs: 2, places: 28 }
const fit = m => { const { H, discs } = FRAME, fill = a => [...a, ...Array(H - m.H).fill(0)]; return { ...m, H, pegs: m.pegs.map(fill), tables: Object.fromEntries(Object.entries(m.tables).map(([k, t]) => [k, t.map(fill)])), look: { ...m.look, discs } } }
/** the parts that carry the weights; all others are the same for every set of drums */
const WEIGHTS = /^(ring|stave|code) \d/
let build = 0, now = null, motion = null, done = []
const pause = () => new Promise(ok => setTimeout(ok))
const meshOf = s => { const g = s.getMesh(), k = g.numProp, n = g.vertProperties.length / k, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = g.vertProperties[i * k + j]; return { p, t: new Uint32Array(g.triVerts) } }
/** stands in for a solid: it only remembers how it was moved, so the code that places the solids places the picture too. Column after column */
class Track { constructor(m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) { this.m = m }
  transform(a) { const b = this.m, o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return new Track(o) }
  translate([x, y, z]) { return this.transform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]) }
  rotate([x, y, z]) { let t = this; const f = v => [Math.cos(v * Math.PI / 180), Math.sin(v * Math.PI / 180)]; if (x) { const [c, s] = f(x); t = t.transform([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]) } if (y) { const [c, s] = f(y); t = t.transform([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]) } if (z) { const [c, s] = f(z); t = t.transform([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) } return t } }
/** where every part stands after the words of `throws` (places the spin gave), t handle turns into the last one */
function place(throws, t) { const { q, L, m, parts } = now, same = motion && done.length <= throws.length && done.every((j, i) => j === throws[i]); if (!same) { motion = new B.Motion(q, L, m); done = [] }
  for (const j of throws.slice(done.length)) { if (done.length) motion.end(); motion.begin(j); done.push(j) }
  if (!throws.length) motion.begin(0); const o = motion.state(Math.min(t, motion.T)), out = new Float32Array(parts.length * 16); parts.forEach((p, i) => out.set(B.placed({ ...p, s: new Track() }, o).m, i * 16)); if (!throws.length) motion = null; return out }
const jobs = {
  async build({ model, all }) { const my = ++build, T = toolkit(await library()); if (my !== build) return; const m = fit(model), q = M.machineFor({ R: m.drumRows.length, H: m.H, discs: m.look.discs, kind: m.look.kind, places: m.places }); await pause(); const { L, parts } = B.machine(T, q, m), send = parts.flatMap((p, i) => all || WEIGHTS.test(p.name) ? [i] : []); now = { q, L, m, parts }; motion = null; done = []
    postMessage({ job: 'names', names: parts.map(p => p.name), of: send.length, at: place([], 0) })
    for (const [k, i] of send.entries()) { await pause(); if (my !== build) return; const mesh = meshOf(parts[i].s); postMessage({ job: 'part', i, k: k + 1, of: send.length, mesh }, [mesh.p.buffer, mesh.t.buffer]) } postMessage({ job: 'ready' }) },
  place({ throws, t, n }) { if (!now) return; const at = place(throws, t); postMessage({ job: 'at', n, at }, [at.buffer]) },
}
onmessage = async ({ data }) => { try { await jobs[data.job](data) } catch (e) { postMessage({ job: 'error', error: e.message || String(e) }) } }
