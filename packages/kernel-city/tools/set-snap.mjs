// Stills of the set lab (?set):
//   node tools/set-snap.mjs [--dist DIR] [--out DIR] [--size WxH] [--sheet FILE.jpg] [--cols N] name=query ...
//   e.g. wide="v=pcb&shot=wide" props="v=pcb&shot=props&fig=0"
//   node tools/set-snap.mjs --take ID ...   shorthand: every shot of take ID (7 stills + sheet)
//   --query 'look=rain'                     appended to every still's query (e.g. a look, alarm=1)
// Prints the renderer's draw calls and triangles per still. --sheet tiles the
// stills (3 across by default) into a contact sheet with ffmpeg.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { startStaticServer } from '../../../scripts/static-server.mjs'
import { launch } from './lib/browser.mjs'
const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const opt = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v }
const dist = path.resolve(opt('--dist', path.join(here, '..', 'dist')))
const take = opt('--take', '')
const extra = opt('--query', '')
const out = path.resolve(opt('--out', path.join(here, '..', 'out', 'sets', take || 'misc')))
let sheet = opt('--sheet', take ? path.join(out, 'sheet.jpg') : '')
const cols0 = Number(opt('--cols', 3))
const [W, H] = opt('--size', '1280x720').split('x').map(Number)
const SHOTS = ['wide', 'heights', 'boundary', 'kernel', 'harbour', 'props', 'hero']
if (take) for (const [i, s] of SHOTS.entries()) argv.push(`${i + 1}-${s}=v=${take}&shot=${s}&t=2`)
fs.mkdirSync(out, { recursive: true })
const { url, close } = await startStaticServer(dist)
const browser = await launch()
const errors = []
const files = []
for (const spec of argv) {
  const [name, query] = spec.split(/=(.*)/s)
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`))
  await page.goto(`${url}/index.html?set&still&${query || ''}${extra ? `&${extra}` : ''}`, { waitUntil: 'load' })
  try {
    await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 })
  } catch {
    errors.push(`${name}: never ready`)
    await page.close()
    continue
  }
  const info = await page.evaluate(() => window.__set?.info())
  const file = path.join(out, `${name}.jpg`)
  await page.screenshot({ path: file, type: 'jpeg', quality: 88 })
  console.log(`${file}  calls=${info?.calls} tris=${info?.triangles}`)
  files.push(file)
  await page.close()
}
await browser.close(); await close()
if (errors.length) console.log('errors:\n  ' + errors.join('\n  '))
if (sheet && files.length) {
  const cols = Math.min(cols0, files.length)
  const cell = Math.min(640, W)
  const inputs = files.flatMap((f) => ['-i', f])
  const scaled = files.map((_, i) => `[${i}:v]scale=${cell}:-2[s${i}]`).join(';')
  const layout = files.map((_, i) => {
    const c = i % cols, r = Math.floor(i / cols)
    return `${c ? Array.from({ length: c }, () => 'w0').join('+') : 0}_${r ? Array.from({ length: r }, () => 'h0').join('+') : 0}`
  }).join('|')
  const r = files.length === 1
    ? spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', files[0], '-vf', `scale=${cell}:-2`, sheet], { stdio: 'inherit' })
    : spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black`, sheet], { stdio: 'inherit' })
  if (r.status === 0) console.log(`sheet: ${sheet}`)
}
