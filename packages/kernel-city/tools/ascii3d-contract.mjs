// The 3D ASCII cast contract, run in a browser on a built package (or sandbox):
//   node tools/ascii3d-contract.mjs [--dist DIR]
// Opens ?lab&still&v=ascii3d-contract (src/world/ascii3d/kit/check.js builds
// every toon and 3D ASCII figure, drives both with the same set(o) samples and
// compares members, base scale, heights, points (< 1 cm), toon meshes left
// drawn, draw calls, triangles and every emote x talk level's mouth), then
// times set() per figure here (< 0.1 ms), prints a table, exits 1 on failure.
// KC_PKG=<package dir> runs it from a sandbox's own tools/ directory.
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const PKG = process.env.KC_PKG || path.join(here, '..')
const { launch } = await import(pathToFileURL(path.join(PKG, 'tools/lib/browser.mjs')).href)
const { startStaticServer } = await import(pathToFileURL(path.join(PKG, '../../scripts/static-server.mjs')).href)
const argv = process.argv.slice(2)
const i = argv.indexOf('--dist')
const dist = path.resolve(i >= 0 ? argv[i + 1] : path.join(here, '..', 'dist'))
const { url, close } = await startStaticServer(dist)
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.goto(`${url}/index.html?lab&still&v=ascii3d-contract`, { waitUntil: 'load' })
await page.waitForFunction(() => document.body.classList.contains('ready') || window.__ascii3dContract, null, { timeout: 180000 }).catch(() => {})
const res = await page.evaluate(() => window.__ascii3dContract || null)
// set() time per figure: the lab's figures are on window.__ascii3dFigs
const timing = await page.evaluate(() => {
  const out = {}
  for (const f of window.__ascii3dFigs || []) {
    const V = f.root.position.constructor
    for (let i = 0; i < 50; i++) f.set({ t: i / 24, walk: i / 30, emote: 'happy', talk: (i % 10) / 10 })
    const t0 = performance.now()
    const N = 400
    for (let i = 0; i < N; i++) f.set({ t: i / 24, pos: new V(0, 0, 0), pose: { point: 0.5 }, walk: i / 30, emote: i % 40 < 20 ? 'happy' : 'skeptical', talk: (i % 10) / 10, look: new V(1, 1.5, 3) })
    out[f.kind] = +((performance.now() - t0) / N).toFixed(4)
  }
  return out
})
await browser.close()
await close()
if (errors.length) console.log('page errors:\n  ' + errors.join('\n  '))
if (!res) {
  console.log('no result')
  process.exit(1)
}
let ok = res.ok
console.log('id         ok   height/design  base(=toon)   worst cm  calls(rest/max)  tris(rest/max)  set ms')
for (const f of res.figures) {
  const ms = timing[f.id]
  if (ms != null && ms > 0.1) {
    f.fails.push(`set() ${ms} ms > 0.1`)
    f.ok = false
    ok = false
  }
  console.log(`${f.id.padEnd(10)} ${f.ok ? 'ok  ' : 'FAIL'} ${String(f.height).padStart(6)}/${String(f.design).padEnd(6)} ${String(f.base).padStart(8)}=${String(f.toonBase).padEnd(8)} ${String(f.worstCm).padStart(7)} ${String(f.restCalls).padStart(6)}/${String(f.maxCalls).padEnd(6)} ${String(f.restTris).padStart(7)}/${String(f.maxTris).padEnd(7)} ${ms ?? 'n/a'}`)
  for (const x of f.fails) console.log(`             - ${x}`)
  if (process.env.MOUTHS) console.log('             mouths: ' + [...new Set(f.mouths)].join(', '))
}
console.log('mouth cells (px ink, measured):')
for (const [k, m] of Object.entries(res.mouths)) console.log(`  ${k.padEnd(7)} ${String(m.w).padStart(3)}x${String(m.h).padEnd(3)} ratio ${m.ratio}${m.talking ? ' (talks)' : ''}`)
console.log(ok ? 'CONTRACT OK' : 'CONTRACT FAILED')
process.exit(ok ? 0 : 1)
