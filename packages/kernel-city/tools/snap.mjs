// Stills from the built film, for looking at it without watching it.
//
//   node tools/snap.mjs [--dist DIR] [--out DIR] [--size 1280x720] <when>...
//
// <when> is seconds (12.5), a scene id (scene id = 2 s into it), id+3.5 (3.5 s
// into that scene), id@4 (beat 4 of that scene, a moment after it starts),
// "scenes" (every scene, 2 s in and at its middle), or "every:N" (every N s).
// Writes <out>/<label>.jpg and prints the paths, plus any page errors.
//
// Build first. Parallel workers should build to their own directory:
//   npx vite build --outDir "$DIR" --emptyOutDir   (from packages/kernel-city)
//   node tools/snap.mjs --dist "$DIR" --out "$DIR-snaps" scenes
import { launch } from './lib/browser.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { startStaticServer } from '../../../scripts/static-server.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const opt = (name, def) => {
  const i = argv.indexOf(name)
  if (i < 0) return def
  const v = argv[i + 1]
  argv.splice(i, 2)
  return v
}
const dist = path.resolve(opt('--dist', path.join(here, '..', 'dist')))
const out = path.resolve(opt('--out', path.join(here, '..', 'out', 'snaps')))
const [W, H] = opt('--size', '1280x720').split('x').map(Number)
const query = opt('--query', '')
if (!argv.length) {
  console.error('usage: node tools/snap.mjs [--dist DIR] [--out DIR] [--size WxH] <seconds|scene|scene+s|scene@beat|scenes|every:N>...')
  process.exit(2)
}
fs.mkdirSync(out, { recursive: true })

const { url, close } = await startStaticServer(dist)
const browser = await launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text()}`))
await page.goto(`${url}/index.html?video${query ? `&${query}` : ''}`, { waitUntil: 'load', timeout: 120000 })
await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 180000 })
const info = await page.evaluate(() => {
  const tl = window.__film.timeline
  const v = window.__film.video.load({ fps: 30 })
  return { ...v, scenes: tl.scenes.map((s) => ({ id: s.id, t0: s.t0, t1: s.t1, beats: s.beats.map((b) => b.t0) })) }
})

const shots = []
for (const w of argv) {
  if (w === 'scenes') {
    for (const s of info.scenes) {
      shots.push([`${s.id}-a`, s.t0 + 2])
      shots.push([`${s.id}-mid`, (s.t0 + s.t1) / 2])
    }
  } else if (w.startsWith('every:')) {
    const n = Number(w.slice(6))
    for (let t = 0; t < info.total; t += n) shots.push([`t${t.toFixed(1).padStart(6, '0')}`, t])
  } else if (/^[\d.]+$/.test(w)) shots.push([`t${w}`, Number(w)])
  else {
    const m = w.match(/^([^+@]+)(?:([+@])([\d.]+))?$/)
    const s = m && info.scenes.find((x) => x.id === m[1])
    if (!s) {
      console.error(`unknown scene or time: ${w} (scenes: ${info.scenes.map((x) => x.id).join(', ')})`)
      continue
    }
    if (m[2] === '@') shots.push([`${s.id}@${m[3]}`, (s.beats[Number(m[3])] ?? s.t0) + 0.8])
    else shots.push([`${s.id}${m[2] ? `+${m[3]}` : ''}`, s.t0 + (m[2] ? Number(m[3]) : 2)])
  }
}

for (const [label, t] of shots) {
  const f = Math.round(t * info.fps)
  // render the frame before as well, so anything that eases between frames settles
  await page.evaluate((n) => window.__film.video.frame(Math.max(0, n - 1)), f)
  const where = await page.evaluate((n) => window.__film.video.frame(n), f)
  const file = path.join(out, `${label.replace(/[^\w.@+-]/g, '_')}.jpg`)
  await page.screenshot({ path: file, type: 'jpeg', quality: 85 })
  console.log(`${file}  t=${t.toFixed(2)} scene=${where.scene} beat=${where.beat}`)
}
await browser.close()
await close()
if (errors.length) console.log('page errors/warnings:\n  ' + [...new Set(errors)].join('\n  '))
