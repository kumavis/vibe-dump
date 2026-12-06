// Browser smoke check: starts Vite, opens the game in system Chrome, plays the lesson room by
// keyboard, takes three actions by mouse, checks the phone width, saves screenshots to .smoke/.
//   node tools/smoke.mjs
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fs from 'node:fs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = 5212
const outDir = join(root, '.smoke')
fs.mkdirSync(outDir, { recursive: true })

let failed = 0
const check = (ok, name, extra = '') => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) failed++ }

const server = await createServer({ root, configFile: join(root, 'vite.config.js'), server: { port, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = [], badRequests = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => badRequests.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) badRequests.push(r.status() + ' ' + r.url()) })
  await page.goto(`http://127.0.0.1:${port}/?seed=smoke1`)
  await page.waitForFunction(() => window.stillwatch && window.stillwatch.state())
  const st = () => page.evaluate(() => window.stillwatch.state())

  let s = await st()
  check(s.floor === 0 && s.turn === 0 && s.status === 'play', 'starts on the lesson room', `floor ${s.floor} turn ${s.turn}`)
  check(await page.evaluate(() => window.stillwatch.seed) === 'smoke1', 'seed comes from the URL')

  await page.waitForTimeout(250); await page.screenshot({ path: join(outDir, 'desktop-lesson.png') })
  // the lesson by keyboard: walk, look back at the Drifter once, walk on to the stair
  const keys = ['KeyE', 'KeyD', 'KeyD', 'Shift+KeyW', 'KeyC', 'KeyD', 'KeyD', 'KeyE', 'KeyC', 'KeyD']
  for (const k of keys) await page.keyboard.press(k)
  s = await st()
  check(s.turn === 10, 'ten keyboard turns taken', `turn ${s.turn}`)
  check(s.floor === 1 && s.status === 'play', 'the look-back line clears the lesson room', `floor ${s.floor} status ${s.status}`)
  await page.waitForTimeout(250); await page.screenshot({ path: join(outDir, 'desktop-floor2.png') })

  // three actions by mouse: a Look pad button, a far tile on the board (look), your own tile (wait)
  const t0 = s.turn
  const f0 = s.f
  const lookD = (f0 + 4) % 8
  await page.click(`#lookpad button[data-d="${lookD}"]`)
  s = await st()
  check(s.turn === t0 + 1 && (s.f === lookD || s.status !== 'play'), 'Look pad button turns you', `facing ${s.f}`)
  const box = await page.locator('#board').boundingBox()
  const tilePx = await page.evaluate(() => {
    const c = document.getElementById('board'); return { w: c.getBoundingClientRect().width }
  })
  const tile = (tilePx.w) / 10.4 // pad is 0.2 tile on each side
  const pad = tile * 0.2
  const at = (x, y) => ({ x: box.x + pad + (x + 0.5) * tile, y: box.y + pad + (y + 0.5) * tile })
  if (s.status === 'play') {
    // a tile three away in the direction you are not facing
    const target = s.px >= 5 ? { x: s.px - 3, y: s.py } : { x: s.px + 3, y: s.py }
    const p = at(target.x, target.y)
    const before = s
    await page.mouse.click(p.x, p.y)
    s = await st()
    const want = target.x < before.px ? 6 : 2
    check(s.turn === before.turn + 1 && (before.f === want || s.f === want || s.status !== 'play'), 'clicking a far tile looks toward it', `facing ${s.f}`)
  }
  if (s.status === 'play') {
    const before = s
    const p = at(s.px, s.py)
    await page.mouse.click(p.x, p.y)
    s = await st()
    check(s.turn === before.turn + 1 && s.px === before.px && s.py === before.py, 'clicking yourself waits a turn', `turn ${s.turn}`)
  }
  check(s.turn >= t0 + 1, 'mouse actions advanced the game', `turn ${t0} -> ${s.turn}`)
  await page.waitForTimeout(250); await page.screenshot({ path: join(outDir, 'desktop.png') })

  // a death card shows a cause: walk into trouble by waiting until something happens
  for (let i = 0; i < 60 && (await st()).status === 'play'; i++) await page.keyboard.press('Space')
  s = await st()
  if (s.status === 'dead') {
    const cause = await page.textContent('#card-cause')
    const lesson = await page.textContent('#card-lesson')
    check(!(await page.locator('#card').isHidden()) && cause.length > 10, 'death card names the cause', cause)
    console.log('       card lesson: ' + lesson)
    await page.waitForTimeout(250); await page.screenshot({ path: join(outDir, 'desktop-death.png') })
  } else check(true, 'waiting did not end the run (no death card to check)')
  await page.keyboard.press('KeyT')
  s = await st()
  check(s.turn === 0 && s.floor === 0, 'T replays the same seed')

  // phone width
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(150)
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  check(sw <= 390, 'no horizontal overflow at 390 wide', `scrollWidth ${sw}`)
  await page.keyboard.press('KeyE'); await page.keyboard.press('KeyD')
  await page.waitForTimeout(250); await page.screenshot({ path: join(outDir, 'phone.png'), fullPage: true })

  check(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '))
  check(badRequests.length === 0, 'no failed requests', badRequests.slice(0, 3).join(' | '))
} catch (e) {
  failed++
  console.log('  FAIL exception — ' + e.message)
} finally {
  if (browser) await browser.close()
  await server.close()
}
console.log(failed ? `${failed} check(s) failed` : 'smoke passed')
process.exit(failed ? 1 : 0)
