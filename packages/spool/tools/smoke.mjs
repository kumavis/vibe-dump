#!/usr/bin/env node
// Browser smoke check for Spool: starts Vite on port 5211, drives the page with the
// keyboard and the mouse, checks the state moved, checks the phone width, saves screenshots.
//   node tools/smoke.mjs
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fs from 'node:fs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 5211
const out = join(root, '.smoke')
fs.mkdirSync(out, { recursive: true })

const failures = []
const check = (ok, msg) => { console.log(ok ? '  ok  ' : '  FAIL', msg); if (!ok) failures.push(msg) }

const server = await createServer({ root, configFile: join(root, 'vite.config.js'), server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push('request failed: ' + r.url()))
  const base = `http://127.0.0.1:${PORT}/`
  await page.goto(base + '?seed=smoke1')
  await page.waitForFunction(() => window.spool && window.spool.state().status === 'play')
  const st = () => page.evaluate(() => window.spool.state())
  check((await page.evaluate(() => window.spool.seed)) === 'smoke1', 'seed comes from the URL')

  // keyboard: walk right toward the goblin; a key that would use a number needs a second press
  const s0 = await st()
  let presses = 0, previewed = 0
  while ((await st()).turn < 12 && presses < 60) {
    const before = await st()
    if (before.status !== 'play') break
    await page.keyboard.press('ArrowRight'); presses++
    let after = await st()
    if (after.turn === before.turn) {
      const tags = await page.evaluate(() => window.spool.preview({ type: 'move', d: 2 }))
      if (!tags.length) check(false, 'a key that waited for a second press previews its draws')
      previewed++
      await page.keyboard.press('ArrowRight'); presses++
      after = await st()
    }
    if (after.turn === before.turn) { await page.keyboard.press('Space'); await page.keyboard.press('Space'); presses += 2 }
  }
  const s1 = await st()
  check(previewed > 0, `${previewed} keyboard actions previewed their draws before the second press`)
  check(s1.turn >= 10, `ten or more turns by keyboard (turn ${s1.turn}, ${presses} presses)`)
  check(s1.head > s0.head, `the spool moved (${s0.head} -> ${s1.head} drawn)`)
  check(s1.eaten.length === s1.head, 'every drawn number is attributed')

  // mouse: click yourself (wait), a neighbouring floor tile (step), and the Wait button
  const L = await page.evaluate(() => window.spool.layout())
  const box = await page.locator('#board').boundingBox()
  const at = (x, y) => ({ x: box.x + (x + 0.5) * L.tile, y: box.y + L.boardY + (y + 0.5) * L.tile })
  let s = await st()
  if (s.status === 'play') {
    const c = at(s.p.x, s.p.y)
    await page.mouse.move(c.x, c.y)
    await page.mouse.click(c.x, c.y)
    const t = await st()
    check(t.actions === s.actions + 1 && t.stats.waits === s.stats.waits + 1, 'click on yourself waits')
    s = t
  }
  if (s.status === 'play') {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]]
    const free = dirs.map(([dx, dy]) => [s.p.x + dx, s.p.y + dy]).find(([x, y]) => s.tiles[y * L.W + x] === 1 && !s.mons.some(m => m.x === x && m.y === y))
    const c = at(free[0], free[1])
    await page.mouse.move(c.x, c.y)
    await page.waitForTimeout(50)
    await page.mouse.click(c.x, c.y)
    const t = await st()
    check(t.p.x === free[0] && t.p.y === free[1], `click on a neighbouring tile steps there (${t.p.x},${t.p.y})`)
    s = t
  }
  if (s.status === 'play') {
    await page.click('#wait-btn')
    const t = await st()
    check(t.stats.waits === s.stats.waits + 1 && t.head > s.head, 'the Wait button burns a number')
    s = t
  }
  // leave a preview up for the screenshot: hover the tile toward the goblin
  s = await st()
  if (s.status === 'play' && s.mons.length) {
    const g = s.mons[0]
    const dx = Math.sign(g.x - s.p.x), dy = Math.sign(g.y - s.p.y)
    const c = at(s.p.x + dx, s.p.y + dy)
    await page.mouse.move(c.x, c.y)
  }
  await page.waitForTimeout(100)
  await page.screenshot({ path: join(out, 'desktop.png') })

  // phone width: nothing overflows sideways
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '?seed=smoke2')
  await page.waitForFunction(() => window.spool && window.spool.state().status === 'play')
  for (let k = 0; k < 4; k++) await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  check(sw <= 390, `no horizontal overflow at 390 wide (scrollWidth ${sw})`)
  await page.screenshot({ path: join(out, 'phone.png'), fullPage: true })
  check(errors.length === 0, `no console errors or failed requests${errors.length ? ': ' + errors.join(' | ') : ''}`)
} catch (e) {
  failures.push(String(e && e.stack || e))
  console.log(e)
} finally {
  if (browser) await browser.close()
  await server.close()
}
console.log(failures.length ? `${failures.length} check(s) failed` : 'smoke passed')
process.exit(failures.length ? 1 : 0)
