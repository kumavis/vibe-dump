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
const PORT = 5214
const SEED = 'smoke1'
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

  await page.goto(`http://127.0.0.1:${PORT}/?seed=${SEED}`)
  await page.waitForFunction(() => window.slopeWarden && window.slopeWarden.state().status === 'playing')
  const get = () => page.evaluate(() => window.slopeWarden.state())
  const idle = () => page.waitForFunction(() => !window.slopeWarden.animating)
  let s = await get()
  check(s.seed === SEED && s.turn === 0, `page loads seed ${SEED} at turn 0`)
  check(await page.locator('#prompt').isVisible(), 'first-run teaching prompt is shown')
  check(/falls/.test(await page.locator('#ro-pass').textContent()), 'the pass readout warns that a house falls on turn 1')

  // keyboard: move the cursor with the arrows, then X / Q / E / Space
  const moveCursorTo = async target => {
    let c = await page.evaluate(() => window.slopeWarden.cursor())
    const W = S.PARAMS.W
    while (c % W < target % W) { await page.keyboard.press('ArrowRight'); c++ }
    while (c % W > target % W) { await page.keyboard.press('ArrowLeft'); c-- }
    while (c < target - (W - 1)) { await page.keyboard.press('ArrowDown'); c += W }
    while (c > target) { await page.keyboard.press('ArrowUp'); c -= W }
  }
  let kb = 0
  for (let t = 0; t < 12; t++) {
    s = await get()
    if (s.status !== 'playing') break
    const a = t === 0 ? { type: 'blast', i: s.lesson.head } : S.plan(s)
    if (a.type !== 'pass') await moveCursorTo(a.i)
    if (t === 0) {
      const pr = await page.locator('#prompt').textContent()
      check(/Blast it/.test(pr), `prompt moves on once the cursor is on the fuse ("${pr.slice(0, 50)}...")`)
      const ro = await page.locator('#ro-act').textContent()
      check(/into rock/.test(ro) && !/falls/.test(ro), `blast preview reads "${ro.slice(0, 70)}..."`)
      await page.screenshot({ path: path.join(outDir, 'slope-warden-preview.png') })
    }
    const key = a.type === 'pass' ? ' ' : a.type === 'blast' ? 'x' : a.d < 0 ? 'q' : 'e'
    await page.keyboard.press(key)
    const s2 = await get()
    check(s2.turn === s.turn + 1 && JSON.stringify(s2.actions.at(-1)) === JSON.stringify(a), `key "${key}" did ${S.describeAction(a)}, turn now ${s2.turn}`)
    if (t === 0) check(s2.log[0].collapsed.length === 0, 'the lesson blast saved the house')
    await idle()
    kb++
  }
  check(kb >= 10, `${kb} turns played by keyboard`)

  // mouse: pick the tool, hover, click the patch (Pass by its button)
  let ms = 0
  for (let t = 0; t < 4; t++) {
    s = await get()
    if (s.status !== 'playing') break
    let a = S.plan(s)
    // the mouse test wants clicks on the board: swap a planned pass for a harmless shovel
    if (a.type === 'pass' && t < 3) a = S.legalActions(s).find(x => x.type === 'shovel' && !S.preview(s, x).collapsed.length) || a
    if (a.type === 'pass') await page.locator('#pass-btn').click()
    else {
      await page.locator(a.type === 'blast' ? '#tool-blast' : '#tool-shovel').click()
      let [cx, cy] = await page.evaluate(i => window.slopeWarden.cellCenter(i), a.i)
      if (a.type === 'shovel') cx += a.d * 6 // the half of the patch picks the shovel direction
      await page.mouse.move(cx, cy)
      await page.mouse.click(cx, cy)
    }
    const s2 = await get()
    check(s2.turn === s.turn + 1 && JSON.stringify(s2.actions.at(-1)) === JSON.stringify(a), `mouse did ${S.describeAction(a)}, turn now ${s2.turn}`)
    await idle()
    ms++
  }
  check(ms >= 3, `${ms} actions by mouse`)

  s = await get()
  let r = S.newGame(SEED)
  for (const a of s.actions) r = S.step(r, a)
  check(JSON.stringify(r) === JSON.stringify(s), 'browser state equals a Node replay of its actions')
  await page.mouse.move(5, 5)
  await page.screenshot({ path: path.join(outDir, 'slope-warden-1280.png') })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(200)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(over <= 0, `no horizontal overflow at 390 px (${over})`)
  await page.screenshot({ path: path.join(outDir, 'slope-warden-390.png'), fullPage: true })

  await page.keyboard.press('r')
  s = await get()
  check(s.turn === 0 && s.seed === SEED, 'R restarts the same mountain')
  // passing every turn loses the village, and the loss card says why (Space also skips slides)
  await page.setViewportSize({ width: 1280, height: 800 })
  for (let t = 0; t < 120; t++) {
    s = await get()
    if (s.status !== 'playing') break
    await page.keyboard.press(' ')
  }
  await idle()
  s = await get()
  check(s.status === 'lost', `passing every turn loses the village (turn ${s.turn})`)
  const cause = await page.locator('#card-cause').textContent(), lesson = await page.locator('#card-lesson').textContent()
  check(await page.locator('#card').isVisible() && cause.length > 20 && lesson.length > 20, `loss card: "${cause}" / "${lesson}"`)
  await page.screenshot({ path: path.join(outDir, 'slope-warden-loss.png') })
  await page.keyboard.press('n')
  s = await get()
  check(s.turn === 0 && s.seed !== SEED, 'N starts a new mountain')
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
