#!/usr/bin/env node
// Browser smoke check: boots the game under Vite in system Chrome, plays the practice floor
// by keyboard (the forcing line) and some of floor 2 by mouse, checks the state through
// window.undecidedKeep, the phone width, and saves screenshots to .smoke/.
//   node tools/smoke.mjs
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fs from 'node:fs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = 5216
const out = join(root, '.smoke')
fs.mkdirSync(out, { recursive: true })

let failed = 0
const check = async (name, fn) => {
  try { await fn(); console.log('  ok  ', name) } catch (err) { failed++; console.log('  FAIL', name, '-', err.message.split('\n')[0]) }
}
const assert = (c, msg) => { if (!c) throw new Error(msg) }

const server = await createServer({ root, logLevel: 'error', server: { port, strictPort: true, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push('request failed: ' + r.url()))
  await page.goto(`http://127.0.0.1:${port}/?seed=smoke1`)
  await page.waitForFunction(() => window.undecidedKeep && window.undecidedKeep.state().w > 0)
  const st = () => page.evaluate(() => window.undecidedKeep.state())

  await check('starts on the practice floor with the seed from the URL', async () => {
    const s = await st()
    assert(s.floor === 0 && s.lamp === 9 && s.malice === 1, `floor ${s.floor} lamp ${s.lamp} malice ${s.malice}`)
    assert(await page.evaluate(() => window.undecidedKeep.seed) === 'smoke1', 'seed')
  })

  await page.screenshot({ path: join(out, 'practice.png') })
  // keyboard: the forcing line through the room (down, right x3, up x3)
  const keys = ['ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowUp']
  await check('practice floor cleared by keyboard via the room', async () => {
    for (const k of keys) await page.keyboard.press(k)
    const s = await st()
    assert(s.floor === 1 && s.status === 'play', `floor ${s.floor} status ${s.status}`)
    assert(s.turn === 7, 'turn ' + s.turn)
  })
  await page.screenshot({ path: join(out, 'floor2-desktop.png') })

  // a few more keyboard turns on floor 2 (wait twice: lamp down, malice up)
  await check('wait by keyboard costs lamp and feeds malice', async () => {
    const a = await st()
    await page.keyboard.press('Space'); await page.keyboard.press('Space')
    const b = await st()
    assert(b.lamp === a.lamp - 2 && b.malice === a.malice + 2, `lamp ${a.lamp}->${b.lamp} malice ${a.malice}->${b.malice}`)
  })
  await check('inspect cursor by Shift+arrow shows a cell', async () => {
    await page.keyboard.press('Shift+ArrowUp')
    const t = await page.textContent('#inspect')
    assert(/could still be|is (Wall|Hall|Room|Monster)/.test(t), t)
    await page.keyboard.press('Escape')
  })

  // mouse: click a cell next to you three times (or yourself to wait)
  await check('three actions by mouse click', async () => {
    for (let k = 0; k < 3; k++) {
      const a = await st()
      const target = await page.evaluate(() => {
        const s = window.undecidedKeep.state()
        const x = s.pos % s.w, y = (s.pos / s.w) | 0
        const opts = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(([dx, dy]) => [x + dx, y + dy])
          .filter(([a, b]) => a >= 0 && b >= 0 && a < s.w && b < s.h && s.tiles[b * s.w + a] !== 0)
        const [tx, ty] = opts[0] || [x, y]
        const c = document.getElementById('board'), r = c.getBoundingClientRect()
        const cellPx = (r.width - 20) / s.w
        return { x: r.left + 18 + (tx + 0.5) * cellPx, y: r.top + 18 + (ty + 0.5) * cellPx }
      })
      await page.mouse.click(target.x, target.y)
      const b = await st()
      assert(b.turn === a.turn + 1 || b.floor !== a.floor || b.status !== 'play', `turn ${a.turn}->${b.turn}`)
    }
  })
  await page.screenshot({ path: join(out, 'desktop.png') })

  await check('replay key T restarts the same seed', async () => {
    await page.keyboard.press('KeyT')
    const s = await st()
    assert(s.floor === 0 && s.turn === 0, `floor ${s.floor} turn ${s.turn}`)
  })
  await check('the hall line on the practice floor gets walled and the card explains it', async () => {
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight']) await page.keyboard.press(k)
    const s = await st()
    assert(s.tiles[17] === 0, 'D3 should be a Wall, got ' + s.tiles[17])
    for (let i = 0; i < 6; i++) await page.keyboard.press('Space')
    const e = await st()
    assert(e.status === 'dead' && e.cause === 'lamp', e.status + ' ' + e.cause)
    assert(await page.isVisible('#card'), 'card visible')
  })
  await page.screenshot({ path: join(out, 'death-card.png') })

  await check('phone width 390 does not overflow', async () => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.keyboard.press('KeyT')
    for (const k of keys.slice(0, 7)) await page.keyboard.press(k)
    await page.waitForTimeout(100)
    const sw = await page.evaluate(() => document.documentElement.scrollWidth)
    assert(sw <= 390, 'scrollWidth ' + sw)
  })
  await page.screenshot({ path: join(out, 'phone.png'), fullPage: true })

  await check('no console errors and no failed requests', async () => { assert(!errors.length, errors.join(' | ')) })
} finally {
  await browser.close()
  await server.close()
}
console.log(failed ? `${failed} failed` : 'all passed')
process.exit(failed ? 1 : 0)
