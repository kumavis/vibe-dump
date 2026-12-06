#!/usr/bin/env node
// One short browser check: starts Vite in-process, opens the page in system Chrome, plays
// ten turns by keyboard and three by mouse, checks the phone width, saves screenshots.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import * as S from '../src/sim.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 5215
const outDir = path.join(root, '.smoke')
fs.mkdirSync(outDir, { recursive: true })

const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log((ok ? 'ok   ' : 'FAIL ') + msg) }

let server, browser
const deadline = setTimeout(() => { console.error('FAIL smoke took over 110 s'); process.exit(1) }, 110000)
try {
  server = await createServer({ root, configFile: path.join(root, 'vite.config.js'), logLevel: 'error', server: { port: PORT, strictPort: true, host: '127.0.0.1' } })
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = [], failed = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(String(e.stack || e)))
  page.on('requestfailed', r => failed.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()) })
  page.on('request', r => { if (!r.url().startsWith(`http://127.0.0.1:${PORT}/`)) failed.push('external ' + r.url()) })

  await page.goto(`http://127.0.0.1:${PORT}/?seed=smoke1`)
  await page.waitForFunction(() => window.counterweight && window.counterweight.state().status === 'play')
  const get = () => page.evaluate(() => window.counterweight.state())
  let s = await get()
  check(s.seed === 'smoke1' && s.turn === 0, 'page loads seed smoke1 at turn 0')
  check(await page.locator('#prompt').isVisible(), 'plate-1 teaching prompt is shown')

  // keyboard: aim, then the same key again commits; the planner picks a sensible move
  const KEY = ['ArrowUp', 'e', 'ArrowRight', 'c', 'ArrowDown', 'z', 'ArrowLeft', 'q']
  const keyFor = a => a.type === 'wait' ? '.' : a.type === 'brace' ? 'b' : KEY[a.d]
  const seen = new Map()
  let kb = 0
  for (let i = 0; i < 12; i++) {
    s = await get()
    if (s.status !== 'play') break
    const a = S.plan(s, 2, seen)
    const k = keyFor(a)
    await page.keyboard.press(k)
    const aimed = await page.locator('#status').textContent()
    await page.keyboard.press(k)
    const s2 = await get()
    if (i === 0) check(/plate/.test(aimed), `aiming shows a preview line ("${aimed.slice(0, 60)}...")`)
    check(s2.turn === s.turn + 1, `key ${k} (${a.type}) advanced the turn to ${s2.turn}`)
    seen.set(S.posKey(s2), (seen.get(S.posKey(s2)) || 0) + 1)
    kb++
  }
  check(kb >= 10, `${kb} turns played by keyboard`)

  // mouse: hover a tile to aim, click to commit (or the Brace button)
  let ms = 0
  for (let i = 0; i < 4; i++) {
    s = await get()
    if (s.status !== 'play') break
    const a = S.plan(s, 2, seen)
    if (a.type === 'brace') {
      await page.locator('#brace-btn').hover(); await page.locator('#brace-btn').click()
    } else {
      const k = a.type === 'vault' ? 2 : 1
      const [tx, ty] = a.type === 'wait' ? [s.player.x, s.player.y] : [s.player.x + S.DIRS[a.d][0] * k, s.player.y + S.DIRS[a.d][1] * k]
      await page.waitForTimeout(450) // let the last slide animation finish
      const [cx, cy] = await page.evaluate(([x, y]) => window.counterweight.tileCenter(x, y), [tx, ty])
      await page.mouse.move(cx, cy)
      if (i === 0) await page.screenshot({ path: path.join(outDir, 'counterweight-preview.png') })
      await page.mouse.click(cx, cy)
    }
    const s2 = await get()
    check(s2.turn === s.turn + 1, `mouse ${a.type}${a.d !== undefined ? ' ' + S.DIR_NAMES[a.d] : ''} advanced the turn to ${s2.turn}`)
    seen.set(S.posKey(s2), (seen.get(S.posKey(s2)) || 0) + 1)
    ms++
  }
  check(ms >= 3, `${ms} turns played by mouse`)
  const acts = await page.evaluate(() => window.counterweight.actions())
  s = await get()
  check(acts.length === s.turn, `action log (${acts.length}) matches turns (${s.turn})`)
  // the same actions replayed in Node give the same state
  let r = S.newRun('smoke1')
  for (const a of acts) r = S.step(r, a)
  check(JSON.stringify(r) === JSON.stringify(s), 'browser state equals a Node replay of its actions')
  await page.waitForTimeout(450)
  await page.screenshot({ path: path.join(outDir, 'counterweight-1280.png') })

  // phone width
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(300)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(over <= 0, `no horizontal overflow at 390 px (${over})`)
  await page.screenshot({ path: path.join(outDir, 'counterweight-390.png'), fullPage: true })

  // restart key
  await page.keyboard.press('t')
  s = await get()
  check(s.turn === 0 && s.seed === 'smoke1', 'T restarts the same seed')
  // walk straight at the imps, ignoring the balance: plate 1 should tip you off, and the
  // death card should say why
  await page.setViewportSize({ width: 1280, height: 800 })
  for (let i = 0; i < 20; i++) {
    s = await get()
    if (s.status !== 'play') break
    const p = s.player
    const t = s.mobs.slice().sort((a, b) => S.cheb(a.x, a.y, p.x, p.y) - S.cheb(b.x, b.y, p.x, p.y))[0]
    let a = { type: 'wait' }
    if (t && S.cheb(t.x, t.y, p.x, p.y) === 1) a = S.legalActions(s).find(q => q.type === 'shove' && q.d === S.dirOf(t.x - p.x, t.y - p.y)) || a
    else if (t) {
      let bk = 99
      for (const q of S.legalActions(s)) if (q.type === 'step') {
        const x = p.x + S.DIRS[q.d][0], y = p.y + S.DIRS[q.d][1], k = S.cheb(x, y, t.x, t.y) * 100 + (x - t.x) ** 2 + (y - t.y) ** 2
        if (k < bk) { bk = k; a = q }
      }
    }
    await page.keyboard.press(keyFor(a)); await page.keyboard.press(keyFor(a))
  }
  s = await get()
  check(s.status === 'dead' && s.cause.type === 'fell', `walking at the imps on plate 1 gets you tipped off (${s.status}, turn ${s.turn})`)
  await page.waitForTimeout(500)
  const cardText = await page.locator('#card').textContent()
  check(await page.locator('#card').isVisible() && /tipped/.test(cardText) && /would have/.test(cardText), 'death card names the tilt and a saving move')
  await page.screenshot({ path: path.join(outDir, 'counterweight-death.png') })

  check(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`)
  check(failed.length === 0, `no failed or external requests${failed.length ? ': ' + failed.join(' | ') : ''}`)
} catch (e) {
  failures.push('exception ' + (e.stack || e))
  console.error(e)
} finally {
  if (browser) await browser.close()
  if (server) await server.close()
  clearTimeout(deadline)
}
console.log(failures.length ? `\nSMOKE FAILED (${failures.length})` : '\nSMOKE PASSED')
process.exit(failures.length ? 1 : 0)
