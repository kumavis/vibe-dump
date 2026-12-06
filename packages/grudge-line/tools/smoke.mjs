#!/usr/bin/env node
// One short browser check: boots Vite on port 5217, opens the game in system Chrome,
// plays 10+ turns by keyboard and 3 by mouse, checks the saga survives a reload, checks the
// phone viewport does not overflow, saves screenshots to .smoke/. Exits non-zero on failure.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fs from 'node:fs'
import * as S from '../src/sim.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 5217
const outDir = join(root, '.smoke')
fs.mkdirSync(outDir, { recursive: true })

let failed = 0
const fail = msg => { failed++; console.log('  FAIL', msg) }
const ok = msg => console.log('  ok  ', msg)

const server = await createServer({ root, configFile: join(root, 'vite.config.js'), server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = [], badRequests = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => badRequests.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) badRequests.push(r.status() + ' ' + r.url()) })
  const base = `http://127.0.0.1:${PORT}/?seed=smoke1`
  await page.goto(base)
  await page.waitForFunction(() => window.grudgeLine && window.grudgeLine.state().status === 'play')
  const st = () => page.evaluate(() => window.grudgeLine.state())
  const s0 = await st()
  if (s0.seed === 'smoke1') ok('seed from the URL'); else fail('seed ' + s0.seed)

  // keyboard: 10 turns, each a legal step (or a wait)
  const KEYS = ['ArrowUp', 'KeyE', 'ArrowRight', 'KeyC', 'ArrowDown', 'KeyZ', 'ArrowLeft', 'KeyQ']
  let pressed = 0
  for (let k = 0; k < 14 && pressed < 10; k++) {
    const s = await st()
    if (s.status === 'dead') { await page.keyboard.press('Enter'); continue }
    const legal = await page.evaluate(() => window.grudgeLine.legal())
    const moves = legal.filter(a => a.type === 'move')
    const a = moves.length ? moves[(k * 3) % moves.length] : null
    await page.keyboard.press(a ? KEYS[a.d] : 'Space')
    pressed++
  }
  const s1 = await st()
  if (s1.turn - s0.turn >= 10 || s1.heirs.length > 1) ok(`keyboard: ${pressed} keys, turn ${s0.turn} -> ${s1.turn}`)
  else fail(`keyboard turns: ${s0.turn} -> ${s1.turn}`)
  if (s1.life && (s1.life.you.x !== s0.life.you.x || s1.life.you.y !== s0.life.you.y || s1.heirs.length > 1)) ok(`heir moved to ${s1.life.you.x},${s1.life.you.y}`); else fail('heir did not move')

  // mouse: the Wait button, a tap on yourself, a tap on a neighbouring open tile
  const before = (await st()).turn
  await page.click('#wait-btn')
  const box = await page.locator('#board').boundingBox()
  const s2 = await st()
  const W = 15, H = 11, tw = box.width / W, th = box.height / H
  await page.mouse.click(box.x + (s2.life.you.x + 0.5) * tw, box.y + (s2.life.you.y + 0.5) * th)
  const s3 = await st()
  const legal = await page.evaluate(() => window.grudgeLine.legal())
  const mv = legal.find(a => a.type === 'move')
  const D = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]
  await page.mouse.click(box.x + (s3.life.you.x + D[mv.d][0] + 0.5) * tw, box.y + (s3.life.you.y + D[mv.d][1] + 0.5) * th)
  const s4 = await st()
  if (s4.turn - before === 3) ok(`mouse: 3 clicks, turn ${before} -> ${s4.turn}`); else fail(`mouse turns ${before} -> ${s4.turn}`)

  // a use or drop by button, if there is something in hand
  const dropBtn = page.locator('.slot .row button.ghost').first()
  if (await dropBtn.count()) {
    const items = (await st()).life.you.items.length
    await dropBtn.click()
    const s5 = await st()
    if (s5.life.you.items.length === items - 1) ok('Drop button put an item down'); else fail('drop did not change hands')
  }

  await page.screenshot({ path: join(outDir, 'desktop.png') })

  // the saga survives a reload
  const t5 = (await st()).turn
  await page.reload()
  await page.waitForFunction(() => window.grudgeLine && window.grudgeLine.state())
  const s6 = await st()
  if (s6.turn === t5 && s6.seed === 'smoke1') ok('saga restored after reload'); else fail(`reload: turn ${t5} -> ${s6.turn}`)
  const keys = await page.evaluate(() => Object.keys(localStorage))
  if (keys.length && keys.every(k => k.startsWith('grudge-line.'))) ok('localStorage keys: ' + keys.join(', ')); else fail('storage keys ' + keys.join(','))

  // phone
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(150)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (over <= 0) ok('390 wide: no horizontal overflow'); else fail('horizontal overflow ' + over + 'px at 390 wide')
  await page.screenshot({ path: join(outDir, 'phone.png'), fullPage: false })


  // a saga at its first death, played by a plain walk-and-fight policy in Node, loaded from storage
  let sg = S.newSaga('smoke2')
  for (let t = 0; t < 600 && sg.status === 'play'; t++) {
    const L = sg.life, y = L.you, f = sg.floors[L.floor]
    const adj = L.mons.find(m => S.cheb(m.x, m.y, y.x, y.y) === 1)
    let a = adj ? { type: 'move', d: S.dirTo(y.x, y.y, adj.x, adj.y) } : null
    if (!a) {
      const dm = S.distMap(f.tiles, f.stairs[0], f.stairs[1]); let bd = Infinity
      for (const b of S.legalActions(sg)) if (b.type === 'move') { const j = S.idx(y.x + S.DIRS[b.d][0], y.y + S.DIRS[b.d][1]); if (dm[j] < bd) { bd = dm[j]; a = b } }
    }
    sg = S.step(sg, a)
  }
  if (sg.status !== 'dead') fail('scripted heir did not die: ' + sg.status)
  const p2 = await context.newPage()
  p2.on('pageerror', e => errors.push(e.message))
  await p2.setViewportSize({ width: 1280, height: 800 })
  await p2.goto(`http://127.0.0.1:${PORT}/?seed=none`)
  await p2.evaluate(j => { localStorage.setItem('grudge-line.saga.smoke2', j) }, JSON.stringify(sg))
  await p2.goto(`http://127.0.0.1:${PORT}/?seed=smoke2`)
  await p2.waitForFunction(() => window.grudgeLine && window.grudgeLine.state().status === 'dead')
  if (await p2.locator('#card').isVisible()) ok('death card shown'); else fail('no death card')
  await p2.fill('#card-epitaph', 'Never trusted a quiet room')
  await p2.screenshot({ path: join(outDir, 'death.png') })
  await p2.keyboard.press('Enter')
  await p2.waitForFunction(() => window.grudgeLine.state().status === 'play')
  const h = await p2.evaluate(() => window.grudgeLine.state())
  if (h.heirs.length === 2 && h.heirs[0].epitaph === 'Never trusted a quiet room' && h.nemeses.length === 1) ok(`heir 2 sent down; nemesis ${h.nemeses[0].name} on floor ${h.nemeses[0].floor + 1}`)
  else fail('next heir state wrong')
  await p2.screenshot({ path: join(outDir, 'heir2.png') })

  // an aimed trick: hand the heir the floor-1 sling (test setup), aim with the keyboard, then
  // with the Use button and a tap on a tile in line
  const sl = S.newSaga('smoke3')
  const g = sl.ground.findIndex(o => o.floor === 0 && sl.items[o.id].type === 'sling')
  sl.life.you.items.push(sl.ground[g].id); sl.ground.splice(g, 1)
  await p2.evaluate(j => { localStorage.setItem('grudge-line.saga.smoke3', j) }, JSON.stringify(sl))
  await p2.goto(`http://127.0.0.1:${PORT}/?seed=smoke3`)
  await p2.waitForFunction(() => window.grudgeLine && window.grudgeLine.state().status === 'play')
  const slingCharges = st => st.items[st.life.you.items[1]].charges
  const a0 = await p2.evaluate(() => window.grudgeLine.state())
  const dirs = (await p2.evaluate(() => window.grudgeLine.legal())).filter(a => a.type === 'use' && a.slot === 1).map(a => a.d)
  await p2.keyboard.press('Digit2')
  await p2.keyboard.press(['ArrowUp', 'KeyE', 'ArrowRight', 'KeyC', 'ArrowDown', 'KeyZ', 'ArrowLeft', 'KeyQ'][dirs[0]])
  const a1 = await p2.evaluate(() => window.grudgeLine.state())
  if (slingCharges(a1) === slingCharges(a0) - 1 && a1.turn === a0.turn + 1) ok('keyboard aim: sling shot used'); else fail('keyboard aim did not use the sling')
  await p2.click('.slot:nth-child(2) .row button:not(.ghost)')
  const bx = await p2.locator('#board').boundingBox()
  const D2 = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][dirs[0]]
  await p2.mouse.click(bx.x + (a1.life.you.x + D2[0] + 0.5) * bx.width / 15, bx.y + (a1.life.you.y + D2[1] + 0.5) * bx.height / 11)
  const a2 = await p2.evaluate(() => window.grudgeLine.state())
  if (slingCharges(a2) === slingCharges(a1) - 1) ok('Use button + tap in line: sling shot used'); else fail('pointer aim did not use the sling')
  if (errors.length) fail('console errors: ' + errors.join(' | ')); else ok('no console errors')
  if (badRequests.length) fail('failed requests: ' + badRequests.join(' | ')); else ok('no failed requests')
} catch (e) {
  fail(e.stack)
} finally {
  await browser.close()
  await server.close()
}
console.log(failed ? `${failed} failed` : 'smoke passed')
process.exit(failed ? 1 : 0)
