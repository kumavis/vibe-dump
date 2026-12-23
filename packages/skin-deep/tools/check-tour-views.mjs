// node tools/check-tour-views.mjs <buildDir> <outDir> [--baseline]
// CHROMIUM_PATH optionally selects a local Chrome/Chromium executable.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { serve } from './serve.mjs'
import { TOUR_STOPS } from '../src/scenarios/anatomy-tour.js'

const [buildDir, outDir, mode] = process.argv.slice(2)
if (!buildDir || !outDir) throw new Error('Usage: node tools/check-tour-views.mjs <buildDir> <outDir> [--baseline]')
const baseline = mode === '--baseline'
const problems = []
const rows = []
const check = (test, message) => {
  if (!test) problems.push(message)
}
async function checkChapters(page, screen, tap = false) {
  const chapters = page.locator('#chapters')
  if (!await chapters.isVisible()) {
    check(false, `${screen}: chapter controls are unavailable`)
    return
  }
  const activate = async locator => {
    if (tap) await locator.tap({ timeout: 6000 })
    else await locator.click({ timeout: 6000 })
    await page.evaluate(() => window.__skin.frame(2))
  }
  const chapter = id => chapters.locator(`[data-mode="${id}"]`)
  const scenarios = chapters.locator('#scenario-list')
  const checkSelection = async action => {
    const visible = await chapters.evaluate(root => {
      const tabs = root.querySelector('#mode-tabs')
      const tab = tabs.querySelector('[aria-selected="true"]')
      const row = root.querySelector('.scn[aria-current="true"]')
      const inBounds = el => {
        if (!el) return false
        const box = el.getBoundingClientRect()
        const clip = (el.parentElement.clientHeight ? el.parentElement : root).getBoundingClientRect()
        return box.height > 0 && box.top >= clip.top - 1 && box.bottom <= clip.bottom + 1
      }
      return tabs.getAttribute('aria-orientation') === 'vertical' && inBounds(tab) && inBounds(row)
    })
    check(visible, `${screen}: active chapter and item must stay visible after ${action}`)
  }
  const scenario = id => scenarios.locator(`[data-scenario="${id}"]`)
  const stop = index => scenarios.locator(`[data-stop="${index}"]`)
  const previous = page.locator('#timeline #prev-section')
  const next = page.locator('#timeline #next-section')

  const scale = await page.locator('#scalebar').boundingBox()
  const viewport = page.viewportSize()
  const timeline = await page.locator('#timeline').boundingBox()
  const canvas = await page.locator('#canvas-host').boundingBox()
  const subtitle = await page.locator('#info-caption').boundingBox()
  check(scale && scale.x + scale.width >= viewport.width - 48 && scale.y > canvas.height * 0.6 && scale.y + scale.height <= timeline.y,
    `${screen}: scale must sit at the lower right of the canvas (${JSON.stringify(scale)})`)
  check(subtitle && subtitle.y + subtitle.height <= timeline.y + 1 && timeline.y - subtitle.y - subtitle.height < 64,
    `${screen}: caption must be directly above playback (${JSON.stringify(subtitle)})`)
  check(await page.locator('#info-caption').innerText() === TOUR_STOPS[0].caption, `${screen}: opening caption must match the first stop`)
  check(await chapter('anatomy').getAttribute('aria-selected') === 'true', `${screen}: Anatomy is not selected on boot`)
  check(await stop(0).isVisible(), `${screen}: Anatomy stops are not expanded on boot`)
  check(await previous.isDisabled(), `${screen}: Previous is enabled before the first stop`)
  await activate(next)
  check(await stop(1).getAttribute('aria-current') === 'true', `${screen}: Next did not select Anatomy stop 2`)
  await activate(previous)
  check(await stop(0).getAttribute('aria-current') === 'true', `${screen}: Previous did not return to Anatomy stop 1`)

  for (const id of ['care', 'conditions', 'cuts']) {
    await activate(chapter(id))
    const active = scenarios.locator('[data-scenario][aria-current="true"]')
    check(await chapter(id).getAttribute('aria-selected') === 'true' && await active.isVisible(),
      `${screen}: ${id} did not select and expand its current scenario`)
    check(await page.locator('#toggle-panel-right').getAttribute('aria-expanded') === 'false',
      `${screen}: ${id} opened Details instead of the chapter list`)
  }

  const final = scenarios.locator('[data-scenario]').last()
  const browse = chapters.locator('#browse-forward')
  const revealEnd = async () => {
    for (let i = 0; i < 10 && await browse.isEnabled(); i++) await activate(browse)
  }
  await revealEnd()
  await activate(final)
  await checkSelection('selecting the last cut')
  check(await next.isDisabled(), `${screen}: Next is enabled after last Cuts scenario`)

  await activate(chapter('anatomy'))
  await revealEnd()
  await activate(stop(12))
  await checkSelection('selecting the final Anatomy stop')
  check(await stop(12).getAttribute('aria-current') === 'true', `${screen}: selecting the last stop did not update the current chapter item`)
  await activate(next)
  await checkSelection('Next to Skin care')
  check(await chapter('care').getAttribute('aria-selected') === 'true' && await scenario('care-wash').getAttribute('aria-current') === 'true',
    `${screen}: Next did not cross from Anatomy to the first Skin care scenario`)
  await activate(next)
  check(await scenario('care-wash').getAttribute('aria-current') !== 'true', `${screen}: Next did not advance within Skin care`)
  await activate(previous)
  check(await scenario('care-wash').getAttribute('aria-current') === 'true', `${screen}: Previous did not return to the first Skin care scenario`)
  await activate(previous)
  await checkSelection('Previous to Anatomy')
  check(await chapter('anatomy').getAttribute('aria-selected') === 'true' && await stop(12).getAttribute('aria-current') === 'true',
    `${screen}: Previous did not return from Skin care to the last Anatomy stop`)
  const current = await page.evaluate(() => window.__skin.current())
  check(!current.playing, `${screen}: chapter navigation started playback`)
  rows.push({ screen, chapterNavigation: current })
  await page.screenshot({ path: join(outDir, `chapters-${screen}.jpg`), quality: 86 })
  // Start from the beginning after returning with the Previous section control.
  await page.evaluate(() => {
    window.__skin.setTime(0)
    window.__skin.freeze(false)
  })
  await activate(page.locator('#timeline #play'))
  const restarted = await page.evaluate(() => window.__skin.current())
  check(restarted.id === 'anatomy-tour' && restarted.playing && restarted.t < 1 / 13,
    `${screen}: Play did not resume from the returned Anatomy chapter`)
  await activate(page.locator('#timeline #play'))
}

await mkdir(outDir, { recursive: true })

const server = await serve(buildDir)
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 })
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') problems.push(message.text())
  })
  await page.goto(server.url)
  await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
  const dismiss = page.locator('#coach-close')
  if (await dismiss.isVisible()) await dismiss.click()

  if (!baseline) await checkChapters(page, 'desktop')
  const play = page.locator('#play')
  const ticks = page.locator('#ticks .tick')
  const viewPanel = page.locator('#toggle-panel-left')
  check(await viewPanel.getAttribute('aria-expanded') === 'false', 'View panel must start closed')
  await viewPanel.click()
  check(await viewPanel.getAttribute('aria-expanded') === 'true', 'View panel did not open')
  await viewPanel.click()
  const before = await page.evaluate(async () => {
    await window.__skin.settle()
    return window.__skin.getView()
  })

  for (const mode of ['care', 'conditions', 'cuts']) {
    await page.locator(`#mode-tabs [data-mode="${mode}"]`).click()
    await page.evaluate(() => {
      const skin = window.__skin
      skin.toggle('autocam', false)
      skin.toggle('glass', true)
      skin.toggle('microtome', { axis: 'y', pos: -1 })
      skin.view({ target: [1, 1, -1], dir: [-0.2, 0.7, 0.7], H: 4 })
    })
    await page.locator('#mode-tabs [data-mode="anatomy"]').click()
    await page.evaluate(async () => {
      window.__skin.freeze(false)
      await window.__skin.frame(4)
    })
    await play.click()
    await page.evaluate(() => window.__skin.frame(5))
    const result = await page.evaluate(async () => {
      const skin = window.__skin
      await skin.settle()
      return {
        ...skin.current(), view: skin.getView(),
        glass: document.getElementById('toggle-glass').getAttribute('aria-pressed'),
        microtome: document.getElementById('toggle-microtome').getAttribute('aria-pressed'),
      }
    })
    rows.push({ mode, result })
    check(result.id === 'anatomy-tour' && result.t > 0 && result.t < 1 / 13, `From ${mode}: start did not select the first tour stop`)
    check(Math.abs(result.view.H - before.H) < 0.05, `From ${mode}: tour left the previous zoom (${result.view.H} mm)`)
    check(Math.hypot(...result.view.target.map((v, i) => v - before.target[i])) < 0.05, `From ${mode}: tour left the previous target`)
    check(result.glass === 'false' && result.microtome === 'false', `From ${mode}: tour retained Glass or microtome`)
  }

  if (baseline) {
    // Set up the old controls so the rest of the baseline can still be measured.
    await page.evaluate(() => {
      window.__skin.toggle('autocam', true)
      window.__skin.toggle('glass', false)
      window.__skin.toggle('microtome', false)
      window.__skin.setTime(0)
    })
  }
  for (const t of [0, 1]) {
    await page.evaluate(async t => {
      const skin = window.__skin
      skin.setTime(t)
      await skin.settle()
      skin.view({ target: [1, 1, -1], dir: [-0.2, 0.7, 0.7], H: 4 })
      skin.freeze(false)
    }, t)
    await play.click()
    const result = await page.evaluate(async () => {
      const skin = window.__skin
      await skin.frame(5)
      await skin.settle()
      return { ...skin.current(), view: skin.getView() }
    })
    rows.push({ playFrom: t, result })
    check(result.t > 0 && result.t < 1 / 13, `Play from t=${t}: did not start the first tour stop`)
    check(Math.abs(result.view.H - before.H) < 0.05, `Play from t=${t}: retained arbitrary zoom of ${result.view.H} mm`)
    check(Math.hypot(...result.view.target.map((v, i) => v - before.target[i])) < 0.05, `Play from t=${t}: retained arbitrary target`)
  }

  await page.evaluate(() => window.__skin.toggle('autocam', true))

  const count = await ticks.count()
  check(count === 13, `Expected 13 tour stops, got ${count}`)
  for (let i = 0; i < count; i++) {
    await ticks.nth(i).evaluate(el => el.click())
    const result = await page.evaluate(async () => {
      const skin = window.__skin
      await skin.settle()
      const view = skin.getView()
      const labels = skin.labelsVisible()
      const pip = !!document.querySelector('#magnifier:not([hidden])')
      const insetTriangles = skin.stats().trianglesMag
      const nudge = 0.005 * view.H
      skin.view({ ...view, target: view.target.map((value, index) => index === 0 ? value + nudge : value) })
      await skin.frame(5)
      const nudged = skin.labelsVisible()
      skin.view(view)
      await skin.frame(5)
      const enabled = id => document.getElementById(id).getAttribute('aria-pressed') === 'true'
      return { view, labels, nudged, pip, insetTriangles, glass: enabled('toggle-glass'), microtome: enabled('toggle-microtome'), ...skin.current() }
    })
    rows.push({ stop: i + 1, ...result })
    check(Math.min(count - 1, Math.floor(result.t * count + 1e-6)) === i, `Stop ${i + 1}: progression landed at t=${result.t}`)
    const stop = TOUR_STOPS[i]
    const expectedH = stop.view.H ?? before.H
    check(result.glass === !!stop.glass && result.microtome === !!stop.microtome, `Stop ${i + 1}: unexpected Glass or microtome setting`)
    if (expectedH) check(Math.abs(result.view.H / expectedH - 1) < 0.05, `Stop ${i + 1}: expected ${expectedH} mm field, got ${result.view.H}`)
    check(result.labels.length > 0, `Stop ${i + 1}: no labels at rest`)
    const kept = result.labels.filter(id => result.nudged.includes(id))
    check(kept.length >= Math.ceil(result.labels.length * 0.75), `Stop ${i + 1}: small camera movement retained ${kept.length}/${result.labels.length} labels`)
    check(result.pip === false && result.insetTriangles === 0, `Stop ${i + 1}: anatomy tour opened a PIP`)
    await page.screenshot({ path: join(outDir, `tour-stop-${String(i + 1).padStart(2, '0')}.jpg`), quality: 92, timeout: 90000 })
  }

  await page.locator('#mode-tabs [data-mode="care"]').click()
  await page.evaluate(async () => {
    window.__skin.setScenario('care-wash')
    await window.__skin.settle()
  })
  const singleView = await page.evaluate(async () => {
    const skin = window.__skin
    skin.setTime(1)
    await skin.settle()
    return {
      H: skin.getView().H, secondary: skin.viewInfo().magnifier,
      controls: document.querySelectorAll('#magnifier, #magnifier-reopen, #toggle-magnifier').length,
    }
  })
  check(singleView.H < 0.5 && !singleView.secondary && !singleView.controls, 'Care wash: expected a main-camera close-up')
  rows.push({ scenario: 'care-wash', ...singleView })

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })
  phone.on('pageerror', error => problems.push(error.message))
  phone.on('console', message => {
    if (message.type() === 'error') problems.push(message.text())
  })
  await phone.goto(server.url)
  await phone.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
  if (!baseline) await checkChapters(phone, 'phone', true)
  for (const preset of ['block', 'surface', 'layers', 'epidermis', 'cell']) {
    if (!baseline) await phone.locator('#zoom-menu summary').tap()
    await phone.locator(`#presets [data-preset="${preset}"]`).tap()
    const result = await phone.evaluate(async () => {
      const skin = window.__skin
      await skin.settle()
      const view = skin.getView()
      const snapshot = () => skin.labelsVisible().flatMap(id => {
        const el = document.querySelector(`#labels [data-label-id="${CSS.escape(id)}"]`)
        if (!el) return []
        const { x, y, width, height } = el.getBoundingClientRect()
        return [{ id, x, y, width, height }]
      })
      const frames = [snapshot()]
      for (const fraction of [0.004, 0.008, 0.012]) {
        const target = [view.target[0] + fraction * view.H, view.target[1], view.target[2]]
        skin.view({ ...view, target })
        await skin.frame(5)
        frames.push(snapshot())
      }
      return { frames, view }
    })
    const collisions = new Set()
    let maxJumpPx = 0
    for (const [index, frame] of result.frames.entries()) {
      for (const [j, a] of frame.entries()) {
        for (const b of frame.slice(j + 1)) {
          const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
          const down = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
          if (across > 2 && down > 2) collisions.add(`${a.id} / ${b.id}`)
        }
        const previous = result.frames[index - 1]?.find(b => a.id === b.id)
        if (previous) maxJumpPx = Math.max(maxJumpPx, Math.hypot(a.x - previous.x, a.y - previous.y))
      }
    }
    rows.push({ phonePreset: preset, ...result, collisions: [...collisions], maxJumpPx })
    check(result.frames.every(frame => frame.length > 0), `Phone ${preset}: no label chips in a sampled frame`)
    check(collisions.size === 0, `Phone ${preset}: overlapping labels ${[...collisions].join(', ')}`)
    check(maxJumpPx <= 32, `Phone ${preset}: label jumped ${maxJumpPx.toFixed(1)} px during a 0.4%-of-H camera nudge`)
    await phone.screenshot({ path: join(outDir, `tour-phone-${preset}.jpg`), quality: 82, timeout: 90000 })
  }

} catch (error) {
  problems.push(error.stack ?? error.message)
} finally {
  try {
    await writeFile(join(outDir, 'tour-views.json'), JSON.stringify({ rows, problems }, null, 2))
    console.log(`${rows.length} observations, ${problems.length} findings`)
    for (const problem of problems) console.log(problem)
    if (problems.length && !baseline) process.exitCode = 1
  } finally {
    try {
      await browser?.close()
    } finally {
      await server.close()
    }
  }
}
