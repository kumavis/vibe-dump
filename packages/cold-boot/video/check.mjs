// Check generated timing, caption layout, screen states and responsive playback.
// Run from packages/cold-boot: node video/check.mjs out/ste/timed.json
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startStaticServer } from '../../../scripts/static-server.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const timedPath = process.argv[2]
assert(timedPath, 'usage: node video/check.mjs <timed.json>')
const cut = JSON.parse(await fs.readFile(timedPath, 'utf8'))
for (const s of cut.segments) {
  assert(s.frames > 0, `${s.name}: missing frame count`)
  for (const c of s.captions) {
    assert(c.t0 >= 0 && c.t1 > c.t0 && c.t1 <= s.frames / cut.fps, `${s.name}: invalid caption interval`)
    assert(c.text.split(/\s+/).length <= 20, `${s.name}: sentence exceeds 20 words`)
  }
  for (const [i, c] of s.captions.entries()) if (i) assert(s.captions[i - 1].t1 <= c.t0, `${s.name}: overlapping captions`)
  for (const key of ['shot', 'inset', 'screen']) {
    if (Array.isArray(s[key])) for (const [u] of s[key]) assert(typeof u === 'number' && u >= 0 && u <= 1, `${s.name}: unresolved ${key} cue`)
  }
}
const { url, close } = await startStaticServer(path.join(root, 'dist'))
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: process.env.GPU ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(`${url}/index.html?video`, { waitUntil: 'load' })
  await page.waitForFunction(() => document.body.classList.contains('ready'))
  await page.evaluate(() => window.__coldboot.video.ready())
  await page.evaluate(c => window.__coldboot.video.load(c), cut)
  let first = 0, checked = 0
  const frames = new Map()
  for (const s of cut.segments) {
    frames.set(s.name, first)
    for (const [i, c] of s.captions.entries()) {
      const f = first + Math.round((c.t0 + c.t1) / 2 * cut.fps)
      const result = await page.evaluate(({ f, text }) => {
        const v = window.__coldboot.video
        v.seek(f); v.frame(f)
        const caption = document.querySelector('#vcap span')
        const b = caption.getBoundingClientRect()
        const monitor = document.querySelector('#bootdisplay')
        const m = monitor.getBoundingClientRect()
        const glass = monitor.querySelector('.display-glass')
        const content = glass?.firstElementChild
        return {
          matches: caption.textContent === text,
          captionFits: b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight && b.height <= 155,
          monitorFits: monitor.hidden || (m.top >= 0 && m.right <= innerWidth && m.bottom < b.top),
          contentFits: !content || content.scrollHeight <= glass.clientHeight + 2,
          state: monitor.hidden ? null : monitor.dataset.state,
        }
      }, { f, text: c.text })
      assert(result.matches && result.captionFits && result.monitorFits && result.contentFits, `${s.name}, line ${i}: ${JSON.stringify(result)}`)
      checked++
      if (['gop', 'boot-loader', 'one-machine', 'ready-for-login'].includes(s.name) && i === s.captions.length - 2) {
        await page.screenshot({ path: path.join(path.dirname(timedPath), `qa-${s.name}.jpg`), type: 'jpeg' })
      }
    }
    first += s.frames
  }
  // Scrub backwards across ownership changes; old monitor output must disappear.
  for (const [name, state] of [['ready-for-login', 'login'], ['one-machine', 'kernel'], ['boot-loader', 'loader'], ['first-fetch', null], ['standby', 'off']]) {
    const s = cut.segments.find(s => s.name === name)
    const f = frames.get(name) + s.frames - 2
    const result = await page.evaluate(f => {
      window.__coldboot.video.seek(f); window.__coldboot.video.frame(f)
      const el = document.querySelector('#bootdisplay')
      return el.hidden ? null : el.dataset.state
    }, f)
    assert.equal(result, state, `${name}: monitor did not reset on seek`)
  }
  await page.goto(`${url}/index.html`, { waitUntil: 'load' })
  await page.waitForFunction(() => document.body.classList.contains('ready'))
  await page.click('#power')
  await page.evaluate(() => window.__coldboot.timeline.pause())
  for (const size of [{ width: 1440, height: 900 }, { width: 900, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(size)
    for (const [step, p, expected] of [[0, 0, 'off'], [33, 0.8, 'firmware'], [35, 0.8, 'loader'], [40, 0.8, 'kernel'], [41, 0.4, 'services'], [41, 1, 'login'], [8, 0, null]]) {
      await page.evaluate(({ step, p }) => window.__coldboot.timeline.go(step, p), { step, p })
      await page.waitForFunction(expected => {
        const el = document.querySelector('#bootdisplay')
        return expected === null ? el.hidden : !el.hidden && el.dataset.state === expected
      }, expected)
      const fits = await page.evaluate(() => {
        const el = document.querySelector('#bootdisplay')
        if (el.hidden) return true
        const a = el.getBoundingClientRect(), b = document.querySelector('#panel').getBoundingClientRect()
        const t = document.querySelector('#timeline').getBoundingClientRect()
        const content = el.querySelector('.display-glass').firstElementChild
        return a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= t.top &&
          !(a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) &&
          content.scrollHeight <= el.querySelector('.display-glass').clientHeight + 2
      })
      assert(fits, `interactive ${size.width}×${size.height}, step ${step}: monitor overlaps or overflows`)
    }
  }
  assert.deepEqual(errors, [])
  console.log(`PASS: ${checked} captions; timed display cues; reverse seeking; interactive desktop, tablet and phone layouts; no page errors.`)
} finally {
  await browser.close()
  await close()
}
