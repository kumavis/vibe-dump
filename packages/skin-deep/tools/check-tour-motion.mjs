// node tools/check-tour-motion.mjs <buildDir> <outDir> [--baseline]
// Set CHROMIUM_PATH to use an installed Chrome/Chromium.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { serve } from './serve.mjs'
import { TOUR_STOPS } from '../src/scenarios/anatomy-tour.js'

const [buildDir, outDir, flag] = process.argv.slice(2)
if (!buildDir || !outDir) throw new Error('Usage: node tools/check-tour-motion.mjs <buildDir> <outDir> [--baseline]')
const jumps = []
const problems = []
const positions = []
const delta = (a, b) => {
  const distance = Math.hypot(...b.camera.map((x, i) => x - a.camera[i]))
  const angle = 180 / Math.PI * Math.acos(Math.max(-1, Math.min(1, b.dir.reduce((sum, x, i) => sum + x * a.dir[i], 0))))
  const cutA = a.cut?.pos ?? -5
  const cutB = b.cut?.pos ?? -5
  const cutTravel = a.cut && b.cut && a.cut.axis !== b.cut.axis
    ? Math.max(cutA + 5, cutB + 5)
    : Math.abs(cutB - cutA)
  return {
    distance,
    cutTravel,
    fieldsMoved: distance / Math.min(a.H, b.H),
    angle,
    zoomRatio: Math.max(b.H / a.H, a.H / b.H),
    sec: b.sec - a.sec,
    intoOpaque: b.inside && !b.glass,
  }
}
await mkdir(outDir, { recursive: true })
const server = await serve(buildDir)
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') problems.push(message.text())
  })
  await page.goto(server.url)
  await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
  const labels = await page.locator('#ticks .tick').evaluateAll(elements => elements.map((el, i) => el.title || el.getAttribute('aria-label') || String(i + 1)))
  if (labels.length !== 13) throw new Error(`Expected 13 stops, found ${labels.length}`)
  await page.evaluate(() => {
    window.__skin.toggle('autocam', true)
    window.__skin.toggle('motion', false)
  })

  const arrivals = TOUR_STOPS.map(({ view }) => view.arrival ?? 0.25)
  const { traces, reduced } = await page.evaluate(async arrivals => {
    const skin = window.__skin
    const sample = () => {
      const { H, dir } = skin.getView()
      const { camera, inside } = skin.viewInfo()
      const cut = document.getElementById('toggle-microtome').getAttribute('aria-pressed') === 'true'
      return {
        H, dir, camera, inside, sec: skin.current().sec,
        glass: document.getElementById('toggle-glass').getAttribute('aria-pressed') === 'true',
        cut: cut ? {
          axis: document.querySelector('#microtome-controls [data-axis][aria-pressed="true"]')?.dataset.axis,
          pos: Number(document.getElementById('microtome-slider').value),
        } : null,
      }
    }
    const traces = []
    for (let stop = 1; stop < arrivals.length; stop++) {
      const arrival = arrivals[stop]
      skin.freeze(true)
      const seeks = []
      // Bracket the handoff, the arrival curve and the start of the exit withdrawal.
      const moments = [...Array.from({ length: 6 }, (_, index) => index * arrival / 5), 0.5, 0.75]
      for (const phase of moments) {
        for (const delta of [-0.002, 0, 0.002]) {
          skin.setTime((stop + phase + delta) / arrivals.length)
          await skin.frame(2)
          seeks.push(sample())
        }
      }
      // Cross the same boundary with the actual 1x playback clock and render loop.
      skin.setTime((stop - 0.025) / arrivals.length)
      await skin.frame(2)
      skin.freeze(false)
      skin.play()
      const frames = [sample()]
      const until = performance.now() + 12000
      while (frames.at(-1).sec < stop + arrival + 0.02 && performance.now() < until) {
        await skin.frame(1)
        frames.push(sample())
      }
      skin.freeze(true)
      traces.push({ stop, arrival, seeks, frames })
    }
    skin.toggle('motion', true)
    const reduced = []
    for (let stop = 1; stop < arrivals.length; stop++) {
      skin.setTime((stop + 0.002) / arrivals.length)
      await skin.frame(2)
      const start = sample()
      skin.setTime((stop + 0.55) / arrivals.length)
      await skin.frame(2)
      reduced.push({ stop, start, hold: sample() })
    }
    return { traces, reduced }
  }, arrivals)

  for (const trace of traces) {
    const { stop, arrival, seeks, frames } = trace
    const label = `${stop} → ${stop + 1} (${labels[stop]})`
    positions.push({ label, ...trace })
    if (!(frames[0].sec < stop && frames.at(-1).sec >= stop + arrival)) problems.push(`${label}: playback did not finish the arrival flight`)
    for (const [source, samples] of [['seek', seeks], ['play', frames]]) {
      for (let i = 1; i < samples.length; i++) {
        const [a, b] = [samples[i - 1], samples[i]]
        if (!(b.sec > a.sec && b.sec - a.sec < 0.04)) continue
        const move = delta(a, b)
        jumps.push({ label, source, from: a.sec, to: b.sec, ...move })
        const budget = 1 + 50 * move.sec
        if (move.fieldsMoved > 0.14 * budget || move.angle > 5 * budget || move.zoomRatio > 1 + 0.16 * budget || move.intoOpaque) {
          problems.push(`${label} ${source} at ${b.sec.toFixed(3)}: ${move.fieldsMoved.toFixed(2)} fields, ${move.angle.toFixed(1)}°, ${move.zoomRatio.toFixed(2)}× zoom${move.intoOpaque ? ', camera inside opaque skin' : ''}`)
        }
        if (move.cutTravel > 0.035 + 45 * move.sec) {
          problems.push(`${label} ${source} at ${b.sec.toFixed(3)}: cut plane jumped ${move.cutTravel.toFixed(2)} mm`)
        }
      }
    }
  }
  for (const { stop, start, hold } of reduced) {
    const move = delta(start, hold)
    positions[stop - 1].reducedMotion = { start, hold, move }
    if (move.fieldsMoved > 0.02 || move.angle > 0.5 || move.zoomRatio > 1.02 || move.cutTravel > 0.025) {
      problems.push(`Reduced motion at stop ${stop + 1}: initial pose or cut differed from the authored hold`)
    }
  }

} catch (error) {
  problems.push(error.stack ?? error.message)
} finally {
  try {
    jumps.sort((a, b) => Math.max(b.fieldsMoved, b.angle / 30, b.zoomRatio - 1) - Math.max(a.fieldsMoved, a.angle / 30, a.zoomRatio - 1))
    await writeFile(join(outDir, 'tour-motion.json'), JSON.stringify({ positions, jumps, problems }, null, 2))
    console.log(`${positions.length} boundaries, ${jumps.length} frame pairs, ${problems.length} findings`)
    for (const problem of problems) console.log(problem)
    const worst = positions.map(({ label }) => jumps.find(jump => jump.label === label)).filter(Boolean)
    console.table(worst.map(({ label, source, to, fieldsMoved, angle, zoomRatio }) => ({
      boundary: label, source, time: to.toFixed(3), fields: fieldsMoved.toFixed(2), angle: angle.toFixed(1), zoom: zoomRatio.toFixed(2),
    })))
    if (problems.length && flag !== '--baseline') process.exitCode = 1
  } finally {
    try {
      await browser?.close()
    } finally {
      await server.close()
    }
  }
}
