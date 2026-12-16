// Stills of the character lab:
//   node tools/lab-snap.mjs [--dist DIR] [--out DIR] [--size WxH] [--sheet FILE.jpg] name=query ...
//   e.g. front="v=trench&cam=front" point="pose=point&emote=determined&yaw=25"
// --sheet tiles every still into one contact sheet (4 across) with ffmpeg.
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
const out = path.resolve(opt('--out', path.join(here, '..', 'out', 'lab')))
const sheet = opt('--sheet', '')
const [W, H] = opt('--size', '900x900').split('x').map(Number)
fs.mkdirSync(out, { recursive: true })
const { url, close } = await startStaticServer(dist)
const browser = await launch()
const errors = []
const files = []
for (const spec of argv) {
  const [name, query] = spec.split(/=(.*)/s)
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  await page.goto(`${url}/index.html?lab&still&${query || ''}`, { waitUntil: 'load' })
  await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 60000 })
  const file = path.join(out, `${name}.jpg`)
  await page.screenshot({ path: file, type: 'jpeg', quality: 88 })
  console.log(file)
  files.push(file)
  await page.close()
}
await browser.close(); await close()
if (errors.length) console.log('errors:\n  ' + errors.join('\n  '))
if (sheet && files.length) {
  const cols = Math.min(4, files.length)
  const rows = Math.ceil(files.length / cols)
  const inputs = files.flatMap((f) => ['-i', f])
  const cell = Math.min(450, W)
  const scaled = files.map((_, i) => `[${i}:v]scale=${cell}:-2[s${i}]`).join(';')
  const pads = Array.from({ length: cols * rows - files.length }, () => '')
  const layout = files.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => `w0`).join('+') : 0}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => `h0`).join('+') : 0}`).join('|')
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black`, sheet], { stdio: 'inherit' })
  if (r.status === 0) console.log(`sheet: ${sheet}`)
  void pads
}
