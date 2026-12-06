#!/usr/bin/env node
// Render a POUR DECISIONS clip to video (or stills), frame by frame.
//
//   node tools/film.mjs <clip-id> [--out podcast/out] [--fps 30] [--size 1280x720]
//                       [--from s] [--to s] [--stills t,t,…] [--workers N]
//                       [--stub] [--q quality] [--swiftshader] [--png] [--keep]
//                       [--set <set-id>] [--name <output-basename>]
//   node tools/film.mjs --set-test <set-id>     standard contact sheet for a set
//
// Starts its own Vite dev server on a free port (concurrent renders never
// share a dist/), opens podcast.html?ui=0&render=1 in Chromium on the real GPU,
// loads podcast/clips/<id>/{voice,direction}.json, steps __pod.seek(frame/fps)
// and pipes screenshots to ffmpeg → H.264 yuv420p CRF 18 + faststart, with
// audio.wav muxed as AAC → <out>/<id>.mp4.
// --stills writes PNGs at those times to podcast/review/<id>/ instead.
// --workers N splits the frame range across N pages and concatenates.
// --set renders the clip on another set without editing its direction; outputs are then
// named <clip>--<set> (or --name) so renders of one clip on several sets don't collide.
// --set-test <id> renders the standard shots of a synthetic two-line clip on set <id> into
// podcast/review/sets/<id>/ (one PNG per shot + sheet.png) and measures ms/frame.
// Exits non-zero on any page error.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { createServer as netServer } from 'node:net'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { args } from './lib.mjs'

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..')
const A = args()
const setTest = typeof A['set-test'] === 'string' ? A['set-test'] : null
// --board-test: the board demo clip at fixed moments that show every primitive and verb
const boardTest = !!A['board-test']
const BOARD_STILLS = [
  [2.9, 'over: trace on DING'], [4.6, 'anchored label + arrow'], [8.4, 'strip: count, arc'], [12.4, 'axes, curve, marker, area'],
  [13.6, 'board camera zoom'], [15.7, 'bars grow, items cleared'], [16.4, 'clear: tidy exit'], [18.0, 'chapter card + herald'], [22.4, 'slide-in pieces, morph'],
  [24.6, 'brace, dashed seams, arrow label'], [27.0, 'over: flange trace'], [31.2, 'inset: rotate, count'], [33.6, 'pour, formula fraction'],
]
const id = setTest ? 'set-test' : boardTest ? '00-board-demo' : A._[0]
if (!id) {
  console.error('usage: node tools/film.mjs <clip-id> [--out dir] [--fps 30] [--size 1280x720] [--from s] [--to s] [--stills t,t,…] [--workers N] [--set id] [--name base]\n       node tools/film.mjs --set-test <set-id>')
  process.exit(2)
}
const SET = setTest || (typeof A.set === 'string' ? A.set : null)
const NAME = typeof A.name === 'string' ? A.name : SET && !setTest ? `${id}--${SET}` : id
const clipDir = join(PKG, 'podcast/clips', id)
if (!setTest && !boardTest && !existsSync(join(clipDir, 'voice.json'))) {
  console.error(`no ${join('podcast/clips', id, 'voice.json')}`)
  process.exit(2)
}
// the set test: a synthetic clip — DING talks through the first six shots, YI through the last three
const TEST_SHOTS = ['wide', 'two-shot', 'mcu-ding', 'cu-ding', 'low-ding', 'ots-ding', 'ots-yi', 'mcu-yi', 'cu-yi']
function testClip(set) {
  const fps = 30, duration = TEST_SHOTS.length + 0.2
  const lines = [
    { i: 0, speaker: 'ding', text: 'set test', emotion: 'pompous', start: 0.15, end: 5.95 },
    { i: 1, speaker: 'yi', text: 'set test', emotion: 'smug', start: 6.1, end: 9.1 },
  ]
  const env = { ding: [], yi: [] }
  for (let f = 0; f < duration * fps; f++) {
    const t = f / fps, fr = t - Math.floor(t)
    const syl = 0.3 + 0.7 * Math.exp(-(((fr - 0.58) / 0.13) ** 2)) * (0.85 + 0.15 * Math.sin(t * 37))
    for (const l of lines) env[l.speaker].push(t >= l.start && t <= l.end ? +syl.toFixed(3) : 0)
  }
  const voice = { id: 'set-test', fps, duration, lines, env }
  const direction = {
    id: 'set-test ' + set, seed: 1, subtitles: false, reacts: false,
    style: { puppetry: 'full', set, handheld: 0 },
    lines: { 0: { listener: 'skeptical' }, 1: { listener: 'delighted' } },
    shots: TEST_SHOTS.map((shot, k) => ({ t: k, shot })),
    cues: [{ t: 2.9, who: 'yi', do: 'side-eye', dur: 1.6 }, { t: 6.3, who: 'ding', do: 'lean-in', dur: 2.2 }],
  }
  return { voice, direction }
}
const { voice, direction } = setTest
  ? testClip(setTest)
  : { voice: JSON.parse(readFileSync(join(clipDir, 'voice.json'), 'utf8')), direction: existsSync(join(clipDir, 'direction.json')) ? JSON.parse(readFileSync(join(clipDir, 'direction.json'), 'utf8')) : {} }
const [W, H] = String(A.size || '1280x720').split('x').map(Number)
const fps = Number(A.fps || 30)
const workers = Math.max(1, Number(A.workers || 1))
const outDir = resolve(PKG, A.out || 'podcast/out')
const stills = setTest ? TEST_SHOTS.map((_, k) => k + 0.6) : boardTest ? BOARD_STILLS.map((s) => s[0]) : A.stills ? String(A.stills).split(',').map(Number).filter(Number.isFinite) : null

const freePort = () =>
  new Promise((res, rej) => {
    const s = netServer()
    s.unref()
    s.on('error', rej)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => res(port))
    })
  })

const port = await freePort()
const vite = await createServer({ root: PKG, configFile: join(PKG, 'vite.config.js'), logLevel: 'error', clearScreen: false, server: { port, strictPort: true, host: '127.0.0.1', hmr: false } })
await vite.listen()
const base = `http://127.0.0.1:${port}`
const gpuArgs = A.swiftshader ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--ignore-gpu-blocklist']
// FILM_CHANNEL=chrome renders with an installed Google Chrome when Playwright's own Chromium isn't downloaded
const launch = () => chromium.launch({ channel: process.env.FILM_CHANNEL || 'chromium', args: gpuArgs })

let failed = false
async function openPage(browser, tag) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  page.setDefaultTimeout(300000)
  page.on('pageerror', (e) => {
    failed = true
    console.error(`[${tag}] page error:`, e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(`[${tag}] console error:`, m.text())
      if (!/favicon/.test(m.text())) failed = true
    } else if (m.type() === 'warning' && /\[pod\]/.test(m.text())) console.warn(`[${tag}]`, m.text())
  })
  const qs = new URLSearchParams({ ui: '0', render: '1', ...(A.stub ? { stub: '1' } : {}), ...(A.q ? { q: A.q } : {}) })
  await page.goto(`${base}/podcast.html?${qs}`)
  await page.waitForFunction(() => window.__pod && document.documentElement.dataset.ready, null, { timeout: 300000 })
  if ((await page.evaluate(() => document.documentElement.dataset.ready)) !== '1') throw new Error('page failed to boot')
  const info = await page.evaluate((clip) => window.__pod.load(clip), { voice, direction, id, ...(SET ? { set: SET } : {}) })
  return { page, info }
}

const cleanup = async () => {
  await vite.close().catch(() => {})
}
const t0 = Date.now()
try {
  if (stills) {
    // ------------------------------------------------------------- stills
    const dir = A.out ? resolve(PKG, A.out) : setTest ? join(PKG, 'podcast/review/sets', setTest) : boardTest ? join(PKG, 'podcast/review/board') : join(PKG, 'podcast/review', NAME)
    mkdirSync(dir, { recursive: true })
    const browser = await launch()
    const { page, info } = await openPage(browser, 'stills')
    console.log(`${id}: set ${info.set}, ${info.puppets} puppets, ${info.duration.toFixed(2)} s${info.warnings.length ? '\n  warnings: ' + info.warnings.join('; ') : ''}`)
    const files = []
    for (const [k, t] of stills.entries()) {
      await page.evaluate((t) => window.__pod.seek(t), t)
      const file = join(dir, setTest ? `${String(k + 1).padStart(2, '0')}-${TEST_SHOTS[k]}.png` : boardTest ? `${String(k + 1).padStart(2, '0')}-${t.toFixed(1)}s.png` : `${NAME}-${t.toFixed(2).padStart(6, '0')}.png`)
      await page.screenshot({ path: file, type: 'png' })
      files.push(file)
      console.log('  ', file.replace(PKG + '/', ''))
    }
    if (setTest || boardTest) {
      // render cost: seek + paint over two seconds of the clip (board test: with the board up)
      const T0 = boardTest ? 11.5 : 2, T1 = boardTest ? 31 : 4
      const n = 60, ts = Date.now()
      for (let f = 0; f < n; f++) await page.evaluate((t) => window.__pod.seek(t), T0 + f / 30)
      const msSeek = (Date.now() - ts) / n
      const ts2 = Date.now()
      for (let f = 0; f < 20; f++) {
        await page.evaluate((t) => window.__pod.seek(t), T1 + f / 30)
        await page.screenshot({ type: 'jpeg', quality: 94 })
      }
      const msFrame = (Date.now() - ts2) / 20
      console.log(`  render: ${msSeek.toFixed(1)} ms/frame (seek+paint), ${msFrame.toFixed(1)} ms/frame with capture — budget ≤ 40 ms/frame with capture (studio ≈ 25)`)
      // one labelled composite sheet
      const sheet = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: 1 })
      const img = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64')
      await sheet.setContent(`<!doctype html><html><body style="margin:0;background:#0b0a09;color:#efe4cc;font:14px/1.3 'Avenir Next',Helvetica,sans-serif">
        <div style="padding:14px 18px;display:flex;gap:24px;align-items:baseline"><b style="font:600 22px Palatino,Georgia,serif;letter-spacing:.08em">${boardTest ? 'BOARD TEST · 00-board-demo' : 'SET TEST · ' + setTest}</b>
        <span>${!setTest || info.set === setTest ? '' : '<b style="color:#e55">loaded "' + info.set + '" instead</b>'}</span>
        <span style="opacity:.7">${msSeek.toFixed(1)} ms/frame render · ${msFrame.toFixed(1)} ms/frame with capture · ${W}×${H}</span>
        <span style="opacity:.7">${info.warnings.join('; ')}</span></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:0 6px 6px">
        ${files.map((f, k) => `<figure style="margin:0;position:relative"><img src="${img(f)}" style="width:100%;display:block"><figcaption style="position:absolute;left:8px;top:6px;background:rgba(0,0,0,.65);padding:2px 8px;letter-spacing:.12em;text-transform:uppercase;font-size:12px">${boardTest ? stills[k].toFixed(1) + ' s · ' + BOARD_STILLS[k][1] : TEST_SHOTS[k]}</figcaption></figure>`).join('')}
        </div></body></html>`)
      const sheetFile = join(dir, boardTest ? 'sheet.jpg' : 'sheet.png')
      await sheet.screenshot({ path: sheetFile, fullPage: true, ...(boardTest ? { type: 'jpeg', quality: 90 } : {}) })
      console.log('  ', sheetFile.replace(PKG + '/', ''))
      writeFileSync(join(dir, 'timing.json'), JSON.stringify({ set: info.set, msSeek, msFrame, size: [W, H], warnings: info.warnings }, null, 1))
    }
    await browser.close()
  } else {
    // -------------------------------------------------------------- video
    mkdirSync(outDir, { recursive: true })
    const probe = direction.duration ?? voice.duration
    const from = Number(A.from ?? 0), to = Math.min(Number(A.to ?? probe), probe)
    const f0 = Math.round(from * fps), f1 = Math.round(to * fps)
    const total = f1 - f0
    const ranged = A.from != null || A.to != null
    const name = ranged ? `${NAME}_${from}-${to}` : NAME
    const out = join(outDir, `${name}.mp4`)
    const tmp = join(outDir, `.${name}.parts-${process.pid}`)
    mkdirSync(tmp, { recursive: true })
    console.log(`${id}: frames ${f0}–${f1} (${total}) at ${W}x${H} ${fps} fps, ${workers} worker(s)`)
    let done = 0
    const fmt = A.png ? 'png' : 'jpeg'
    const work = async (k) => {
      const a = f0 + Math.floor((total * k) / workers), b = f0 + Math.floor((total * (k + 1)) / workers)
      const browser = await launch()
      const { page, info } = await openPage(browser, `w${k}`)
      if (k === 0) console.log(`  set: ${info.set}, puppets: ${info.puppets}${info.warnings.length ? '\n  warnings: ' + info.warnings.join('; ') : ''}`)
      const part = join(tmp, `part-${k}.mp4`)
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', fmt === 'png' ? 'png' : 'mjpeg', '-i', '-',
        '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-r', String(fps), part], { stdio: ['pipe', 'inherit', 'inherit'] })
      const tStart = Date.now()
      for (let f = a; f < b; f++) {
        if (failed) throw new Error('page error — aborting')
        await page.evaluate((t) => window.__pod.seek(t), f / fps)
        const img = await page.screenshot(fmt === 'png' ? { type: 'png' } : { type: 'jpeg', quality: 94 })
        if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r))
        done++
        if (k === 0 && (f - a) % 30 === 29) {
          const el = (Date.now() - t0) / 1000
          console.log(`  ${done}/${total} frames  ${(done / el).toFixed(1)} fps overall  (w0: ${((Date.now() - tStart) / (f - a + 1)).toFixed(0)} ms/frame)`)
        }
      }
      ff.stdin.end()
      await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exited ' + c)))))
      await browser.close()
      return part
    }
    const parts = await Promise.all(Array.from({ length: workers }, (_, k) => work(k)))
    const list = join(tmp, 'list.txt')
    writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'))
    const wav = join(clipDir, 'audio.wav')
    const audio = existsSync(wav) ? ['-ss', String(from), '-t', String(to - from), '-i', wav] : []
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...audio, '-map', '0:v', ...(audio.length ? ['-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000'] : []),
      '-c:v', 'copy', '-t', (total / fps).toFixed(4), '-movflags', '+faststart', '-metadata', `title=Pour Decisions ${id}`, out], { stdio: 'inherit' })
    if (!A.keep) rmSync(tmp, { recursive: true, force: true })
    const el = (Date.now() - t0) / 1000
    console.log(`wrote ${out.replace(PKG + '/', '')}  ${total} frames in ${el.toFixed(1)} s = ${(total / el).toFixed(1)} fps`)
  }
} catch (e) {
  console.error(e)
  failed = true
}
await cleanup()
process.exit(failed ? 1 : 0)
