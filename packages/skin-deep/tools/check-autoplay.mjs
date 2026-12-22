// node tools/check-autoplay.mjs <buildDir>
// Set CHROMIUM_PATH to use an installed Chrome/Chromium executable.
import { chromium } from 'playwright'
import { EVENTS, SCENARIO_IDS } from '../src/core/contract.js'
import { serve } from './serve.mjs'

const [buildDir] = process.argv.slice(2)
if (!buildDir) throw new Error('Usage: node tools/check-autoplay.mjs <buildDir>')
const server = await serve(buildDir)
const errors = []
let browser
try {
  const executablePath = process.env.CHROMIUM_PATH
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(new URL('?tier=1&debug=core', server.url).href)
  await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })

  const runs = await page.evaluate(async ({ ids, timeChanged }) => {
    const skin = window.__skin
    const engine = skin.ctx.engine
    const timeline = id => document.getElementById(id)
    const selectedChapter = () => document.querySelector('#mode-tabs [aria-selected="true"]').dataset.mode
    const inBreak = () => timeline('app').classList.contains('section-break')
    const current = () => skin.current()
    const sameTime = (a, b) => Math.abs(a - b) < 1e-9
    let checks = 0
    const check = (test, message) => {
      checks++
      if (!test) throw new Error(message)
    }
    const seek = t => {
      engine.setTime(t)
      engine.flush()
    }
    const finish = id => {
      engine.setScenario(id)
      seek(0.999)
      timeline('play').click()
      engine.tick(1000)
    }
    const stays = ({ id, t, playing }, message) => {
      const now = current()
      check(now.id === id && sameTime(now.t, t) && now.playing === playing, message)
    }

    skin.toggle('motion', false)
    // Frozen rendering prevents the live loop from also ticking the engine.
    skin.freeze(true)

    // Every consecutive scenario, including each change of chapter.
    for (let i = 0; i < ids.length - 1; i++) {
      const [from, to] = [ids[i], ids[i + 1]]
      finish(from)
      const held = { id: from, t: 1, playing: true }
      stays(held, `${from}: keep the last frame playing before handoff`)
      check(inBreak(), `${from}: the player did not enter the between-scenario fade`)
      engine.tick(1999)
      stays(held, `${from}: changed scenario early`)
      engine.tick(1)
      stays({ id: to, t: 0, playing: true }, `${from}: did not start ${to} at 2000 ms`)
      check(selectedChapter() === engine.current.def.mode, `${to}: chapter selection did not follow autoplay`)
      check(!inBreak(), `${to}: fade was not cleared on entry`)
    }

    // Stop boundaries within Anatomy keep the outgoing stop, not a blank break.
    engine.setScenario(ids[0])
    const { count } = engine.current.def.clock
    for (let stop = 1; stop < count; stop++) {
      const boundary = stop / count
      engine.pause()
      seek(boundary - 0.0001)
      timeline('play').click()
      engine.tick(1000)
      const held = current()
      check(held.t < boundary && engine.stopsBlend().stop === stop - 1, `Anatomy ${stop}: left the outgoing stop before the pause`)
      check(!inBreak(), `Anatomy ${stop}: internal stop unexpectedly faded out`)
      engine.tick(1999)
      stays(held, `Anatomy ${stop}: did not wait 1999 ms`)
      engine.tick(1)
      stays({ id: ids[0], t: boundary, playing: true }, `Anatomy ${stop}: failed to cross boundary at 2000 ms`)
      check(engine.stopsBlend().stop === stop, `Anatomy ${stop}: incoming stop was not active`)
    }

    // User actions use the same player and chapter controls as pointer activation.
    finish('care-wash')
    timeline('play').click()
    engine.tick(3000)
    stays({ id: 'care-wash', t: 1, playing: false }, 'Pause must cancel pending autoplay')
    check(!inBreak(), 'Pause must clear the fade')

    finish('care-wash')
    const scrub = timeline('scrub')
    scrub.value = '420'
    scrub.dispatchEvent(new Event('input', { bubbles: true }))
    scrub.dispatchEvent(new Event('change', { bubbles: true }))
    engine.flush()
    engine.tick(3000)
    stays({ id: 'care-wash', t: 0.42, playing: false }, 'Seeking must cancel pending autoplay')
    check(!inBreak(), 'Seek must clear the fade')

    finish(ids[0])
    timeline('prev-section').click()
    engine.flush()

    const manual = current()
    check(manual.id === ids[0] && engine.stopsBlend().stop === count - 2 && !manual.playing,
      'Previous Section must leave the final Anatomy stop and pause')
    engine.tick(3000)
    stays(manual, 'Manual section navigation must cancel pending autoplay')
    check(!inBreak(), 'Manual section navigation must clear the fade')

    finish('care-wash')
    document.querySelector('#mode-tabs [data-mode="cuts"]').click()
    const chapter = current()
    check(engine.current.def.mode === 'cuts' && chapter.t === 0 && !chapter.playing, 'Cuts tab did not open its first scenario paused')
    engine.tick(3000)
    stays(chapter, 'Manual chapter change must cancel pending autoplay')

    const final = ids.at(-1)
    finish(final)
    stays({ id: final, t: 1, playing: false }, 'Final scenario must stop at the end')
    check(!inBreak(), 'Final scenario should end without a fade to a missing successor')
    engine.tick(5000)
    stays({ id: final, t: 1, playing: false }, 'Final scenario must remain stopped')

    // Exercise one actual render-loop delay from Anatomy to Skin Care.
    engine.setScenario(ids[0])
    seek(0.9999)
    await skin.settle()
    let liveStart
    let liveEnd
    // Timestamp the state event before render. A slow first frame may not
    // resolve frame() until long after the hold actually started.
    const unlisten = skin.ctx.bus.on(timeChanged, ({ nextScenario }) => {
      if (nextScenario === ids[1] && liveStart === undefined) liveStart = performance.now()
      if (liveStart !== undefined && liveEnd === undefined && current().id === ids[1]) liveEnd = performance.now()
    })
    skin.freeze(false)
    timeline('play').click()
    const frameUntil = async (test, timeout) => {
      const deadline = performance.now() + timeout
      while (!test() && performance.now() < deadline) await skin.frame(1)
      return test()
    }
    check(await frameUntil(() => liveStart !== undefined, 6000), 'Live playback never reached the end hold')
    check(await frameUntil(() => liveEnd !== undefined, 7000), 'Live playback did not hand off after the hold')
    unlisten()
    const elapsed = liveEnd - liveStart
    check(elapsed >= 1900 && elapsed <= 3500, `Expected a 2 s live hold, measured ${elapsed.toFixed(0)} ms`)
    check(current().playing && selectedChapter() === 'care' && !inBreak(), 'Live handoff did not continue playback in Skin Care')
    skin.freeze(true)
    return { checks, scenarioHandoffs: ids.length - 1, anatomyHandoffs: count - 1, liveHoldMs: Math.round(elapsed) }
  }, { ids: SCENARIO_IDS, timeChanged: EVENTS.TIME_CHANGED })
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(`Autoplay passed ${runs.checks} checks, ${runs.scenarioHandoffs} scenario and ${runs.anatomyHandoffs} Anatomy handoffs, live hold ${runs.liveHoldMs} ms`)
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}
