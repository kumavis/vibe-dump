// The ASCII cast contract, run in a browser on a built sandbox:
//   node tools/ascii-contract.mjs [--dist DIR]
// Opens ?lab&still&v=ascii-contract (src/world/ascii/contract.js builds every
// toon and ASCII figure, drives both with the same set(o) samples and compares
// members, heights, points, toon meshes left drawn, draw calls and triangles),
// prints a table and exits 1 on any failure.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/browser.mjs'
import { startStaticServer } from '../../../scripts/static-server.mjs'
const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const i = argv.indexOf('--dist')
const dist = path.resolve(i >= 0 ? argv[i + 1] : path.join(here, '..', 'dist'))
const { url, close } = await startStaticServer(dist)
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.goto(`${url}/index.html?lab&still&v=ascii-contract`, { waitUntil: 'load' })
await page.waitForFunction(() => document.body.classList.contains('ready') || window.__asciiContract, null, { timeout: 120000 }).catch(() => {})
const res = await page.evaluate(() => window.__asciiContract || null)
await browser.close()
await close()
if (errors.length) console.log('page errors:\n  ' + errors.join('\n  '))
if (!res) {
  console.log('no result')
  process.exit(1)
}
console.log('id         ok   height/want   worst cm  draws  tris')
for (const f of res.figures) {
  console.log(`${f.id.padEnd(10)} ${f.ok ? 'ok  ' : 'FAIL'} ${String(f.height ?? 'n/a').padStart(6)}/${String(f.want).padEnd(5)} ${String(f.worstCm).padStart(8)} ${String(f.draws).padStart(6)} ${String(f.tris).padStart(6)}`)
  for (const x of f.fails) console.log(`             - ${x}`)
  if (process.env.TOPS) console.log("             tops", JSON.stringify(f.tops))
}
console.log(res.ok ? 'CONTRACT OK' : 'CONTRACT FAILED')
process.exit(res.ok ? 0 : 1)
