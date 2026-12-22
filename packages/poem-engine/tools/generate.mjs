// Weights in, print files out.
//   npm run generate -- <model.json> <out.zip> [--layers wheels,wheels] [--entry drums|keys] [--memory slots|rail] [--set ball=4.5,gap=0.3]
import fs from 'node:fs'
import Module from 'manifold-3d'
import { design, isLock, problems, bought } from '../src/gen/design.js'
import { pack } from '../src/gen/print.js'
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1] }
const layers = opt('layers'), entry = opt('entry', 'drums'), memory = opt('memory', 'slots'), set = Object.fromEntries((opt('set', '') || '').split(',').filter(Boolean).map(s => s.split('=')).map(([k, v]) => [k, +v])), [file, out = 'machine.zip'] = a
if (!file) { console.log('usage: npm run generate -- model.json out.zip [--layers wheels,balls] [--entry drums] [--memory slots] [--set gap=0.3]'); process.exit(1) }
const model = JSON.parse(fs.readFileSync(file)), bad = problems(model); if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
const kinds = isLock(model) ? ['lock', 'lock'] : (layers || 'wheels,wheels').split(','), K = await Module(); K.setup()
const how = { entry, memory }, A = design(K, model, kinds, how, set)
fs.writeFileSync(out, await pack(A.parts, { title: kinds.join(' + '), kinds, bought: isLock(model) ? [] : bought(kinds, how, model), model }))
console.log(`${out}: ${A.parts.reduce((n, p) => n + p.qty, 0)} parts, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`)
