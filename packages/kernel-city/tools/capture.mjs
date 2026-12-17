// Render the episode to an MP4: open the built film in ?video mode, step it one
// frame at a time, screenshot each (captions and cards are DOM, so a page
// screenshot rather than a canvas grab), then mux with the sound track that
// src/data/timed.json names ("audio": public/soundtrack.mp3 once tools/music.py
// has scored the voice, else public/voice.mp3), as stereo AAC.
//
//   node tools/capture.mjs [--out DIR] [--fps 30] [--size 1920x1080] [--from s] [--to s] [--headed]
//
// Build first (npm run build in this package). Hardware GL is the default on a Mac
// (tools/lib/browser.mjs; GPU=0 forces SwiftShader).
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { startStaticServer } from '../../../scripts/static-server.mjs'
import { launch } from './lib/browser.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const opt = (name, def) => {
  const i = argv.indexOf(name)
  return i >= 0 ? argv[i + 1] : def
}
const dist = path.join(here, '..', 'dist')
const outdir = path.resolve(opt('--out', path.join(here, '..', 'out', 'render')))
const fps = Number(opt('--fps', 30))
const [W, H] = opt('--size', '1920x1080').split('x').map(Number)
const framesDir = path.join(outdir, 'frames')
fs.rmSync(framesDir, { recursive: true, force: true })
fs.mkdirSync(framesDir, { recursive: true })

const { url, close } = await startStaticServer(dist)
const browser = await launch({ headed: argv.includes('--headed') })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: W / 1280 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(`${url}/index.html?video`, { waitUntil: 'load', timeout: 180000 })
await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 300000 })
const { total, frames } = await page.evaluate((f) => window.__film.video.load({ fps: f }), fps)
const a = Math.round(Number(opt('--from', 0)) * fps)
const b = Math.min(frames, Math.round(Number(opt('--to', total)) * fps))
console.log(`${total.toFixed(1)} s, ${frames} frames at ${fps} fps; rendering ${a}..${b - 1}`)

const t0 = Date.now()
for (let f = a; f < b; f++) {
  await page.evaluate((n) => window.__film.video.frame(n), f)
  await page.screenshot({ path: path.join(framesDir, `f${String(f - a).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 })
  if ((f - a) % 60 === 59) {
    const per = (Date.now() - t0) / (f - a + 1)
    console.log(`frame ${f + 1}/${b} · ${(per / 1000).toFixed(2)} s/frame · ~${Math.round(((b - f - 1) * per) / 60000)} min left`)
  }
}
await browser.close()
await close()
if (errors.length) console.log('page errors:\n  ' + errors.join('\n  '))

const out = path.join(outdir, a === 0 && b === frames ? 'kernel-city.mp4' : `kernel-city-${a}-${b}.mp4`)
// the track the player plays (timed.json "audio"), else the bare voice
const pub = path.join(here, '..', 'public')
let timed = {}
try {
  timed = JSON.parse(fs.readFileSync(path.join(here, '..', 'src', 'data', 'timed.json'), 'utf8'))
} catch {}
const audio = [timed.audio, timed.voice, 'voice.mp3'].filter(Boolean).map((f) => path.join(pub, f)).find((f) => fs.existsSync(f)) || ''
console.log(audio ? `muxing ${path.relative(pub, audio)}` : 'no sound track: silent video')
const r = spawnSync('ffmpeg', [
  '-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(framesDir, 'f%05d.jpg'),
  ...(audio ? ['-ss', String(a / fps), '-t', String((b - a) / fps), '-i', audio] : []),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
  ...(audio ? ['-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', '-shortest'] : []),
  '-movflags', '+faststart', out,
], { stdio: 'inherit' })
if (r.status !== 0) process.exit(r.status || 1)
console.log(`wrote ${out}`)
