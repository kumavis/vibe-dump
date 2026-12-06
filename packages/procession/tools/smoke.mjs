#!/usr/bin/env node
// One short browser check: boots Vite on port 5213, plays run 1 by keyboard (walk to the
// plate, wait, end the run there), starts run 2, invites run 1 and plays by mouse clicks,
// checks the phone viewport does not overflow, saves screenshots to .smoke/.
//   node tools/smoke.mjs
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fs from 'node:fs'
import * as S from '../src/sim.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 5213, SEED = 'smoke1'
const out = join(root, '.smoke'); fs.mkdirSync(out, { recursive: true })
const fails = []
const must = (cond, msg) => { if (!cond) { fails.push(msg); console.log('  FAIL', msg) } else console.log('  ok  ', msg) }

const server = await createServer({ root, configFile: join(root, 'vite.config.js'), server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = [], badReq = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => badReq.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) badReq.push(r.status() + ' ' + r.url()) })
  const base = `http://127.0.0.1:${PORT}/?seed=${SEED}`
  await page.goto(base)
  await page.evaluate(() => localStorage.clear())
  await page.goto(base)
  await page.waitForFunction(() => window.procession && window.procession.state().turn === 0)
  const st = () => page.evaluate(() => window.procession.state())

  // --- run 1 by keyboard: walk to the plate, wait, end the run there ---
  const hall = S.makeHall(SEED)
  const KEYS = { 0: 'ArrowUp', 1: 'e', 2: 'ArrowRight', 3: 'c', 4: 'ArrowDown', 5: 'z', 6: 'ArrowLeft', 7: 'q' }
  const walk = S.plateRunCmds(hall)
  for (const ch of walk) await page.keyboard.press(KEYS[ch.charCodeAt(0) - 97])
  let s = await st()
  must(S.idx(s.bodies[0].x, s.bodies[0].y) === hall.plate, `walked to the plate by keyboard in ${walk.length} moves`)
  must(s.portUp, 'portcullis is up while you stand on the plate')
  const waits = Math.max(0, 10 - walk.length)
  for (let i = 0; i < waits; i++) await page.keyboard.press('Space')
  s = await st()
  must(s.turn === walk.length + waits && s.turn >= 10, `turn counter moved to ${s.turn} after ${walk.length + waits} keyboard turns`)
  await page.keyboard.press('x'); await page.keyboard.press('x')
  s = await st()
  must(s.status === 'ended', 'X twice ends the run')
  must(await page.isVisible('#card'), 'end card is shown')
  await page.screenshot({ path: join(out, 'run1-end.png') })
  must((await page.evaluate(() => window.procession.runs().length)) === 1, 'run 1 is saved')
  must((await page.evaluate(() => Object.keys(localStorage).every(k => k.startsWith('procession.')))), 'localStorage keys are all procession.*')

  // --- run 2 by mouse: next run, invite run 1, wait and step by clicking tiles ---
  await page.click('#card-next')
  s = await st()
  must(s.run === 2 && s.turn === 0, 'next run starts as run 2')
  await page.click('#runs button[data-run="1"]')
  s = await st()
  must(s.invites.length === 1 && s.bodies.length === 2, 'clicking run 1 invites it as an echo')
  const T = await page.evaluate(() => window.procession.tile())
  const box = await page.locator('#board').boundingBox()
  const clickTile = (x, y) => page.mouse.click(box.x + x * T + T / 2, box.y + y * T + T / 2)
  const you = s.bodies[0]
  await clickTile(you.x, you.y) // tap yourself = wait
  await clickTile(you.x, you.y)
  s = await st()
  must(s.turn === 2 && s.bodies[1].k === 2, `two waits by clicking; echo 1 followed its path (cursor ${s.bodies[1].k})`)
  const legal = await page.evaluate(() => window.procession.legal())
  const mv = legal.find(a => a.type === 'move')
  const [dx, dy] = S.DIRS[mv.d]
  await clickTile(you.x + dx, you.y + dy)
  s = await st()
  must(s.turn === 3 && s.bodies[0].x === you.x + dx && s.bodies[0].y === you.y + dy, 'clicking a neighbouring tile moves there')
  for (let i = 0; i < 4; i++) await page.click('#wait-btn')
  s = await st()
  must(s.turn === 7, 'Wait button passes turns')
  await page.screenshot({ path: join(out, 'desktop.png') })

  // --- phone viewport ---
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(150)
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  must(sw <= 390, `no horizontal overflow at 390 wide (scrollWidth ${sw})`)
  await page.screenshot({ path: join(out, 'phone.png'), fullPage: true })

  must(errors.length === 0, `no console errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`)
  must(badReq.length === 0, `no failed requests${badReq.length ? ': ' + badReq.slice(0, 3).join(' | ') : ''}`)
} catch (e) {
  fails.push(e.message); console.log('  FAIL', e.stack)
} finally {
  await browser.close()
  await server.close()
}
console.log(fails.length ? `${fails.length} failed` : 'smoke passed')
process.exit(fails.length ? 1 : 0)
