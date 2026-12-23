// Weights in, print files out.
//   npm run generate -- <model.json> <out.zip> [--layers wheels,wheels] [--entry drums|keys] [--memory slots|rail] [--set ball=4.5,gap=0.3]
import fs from 'node:fs'
import Module from 'manifold-3d'
import { design, isLock, problems, bought } from '../src/gen/design.js'
import { pack } from '../src/gen/print.js'
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1] }
const layers = opt('layers'), entry = opt('entry', 'drums'), memory = opt('memory', 'slots'), set = Object.fromEntries((opt('set', '') || '').split(',').filter(Boolean).map(s => s.split('=')).map(([k, v]) => [k, +v])), [file, out = 'machine.zip'] = a
const test = a.includes('--test'); if (test) a.splice(a.indexOf('--test'), 1)
if (!file) { console.log('usage: npm run generate -- model.json out.zip [--layers wheels,balls] [--entry drums] [--memory slots] [--set gap=0.3] [--test: only the look-up of an attention model]'); process.exit(1) }
const model = JSON.parse(fs.readFileSync(file)), bad = problems(model); if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
if (test) { // the look-up of an attention model on its own
  const { toolkit } = await import('../src/gen/parts.js'), { lookTest } = await import('../src/gen/attend.js'), { lockDims } = await import('../src/gen/locks.js'), K = await Module(); K.setup(); const D = lockDims(model), { parts, expect } = lookTest(toolkit(K), model, D.card, D)
  fs.writeFileSync(out, await pack(parts, { title: 'look-up test', kinds: ['lock'], bought: [], expect })); console.log(`${out}: ${parts.length} parts`, expect.map(([w, f]) => `${w} -> ${f.map(x => x[1])}`).join(', ')); process.exit() }
const kinds = isLock(model) ? ['lock', 'lock'] : (layers || 'wheels,wheels').split(','), K = await Module(); K.setup()
const how = { entry, memory }, A = design(K, model, kinds, how, set)
fs.writeFileSync(out, await pack(A.parts, { title: kinds.join(' + '), kinds, bought: isLock(model) ? [] : bought(kinds, how, model), model }))
console.log(`${out}: ${A.parts.reduce((n, p) => n + p.qty, 0)} parts, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`)
