// node tools/check-scenario-views.mjs <buildDir> <outDir> [--baseline]
// CHROMIUM_PATH optionally selects a local Chrome/Chromium executable.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { SCENARIOS } from '../src/scenarios/index.js'
import { clockOf, keyframesOf, resolveVariants } from '../src/core/engine.js'
import { serve } from './serve.mjs'

const [buildDir, outDir, flag] = process.argv.slice(2)
if (!buildDir || !outDir) throw new Error('Usage: node tools/check-scenario-views.mjs <buildDir> <outDir> [--baseline]')
const results = []
const issues = []
const errors = []
const modes = ['care', 'conditions', 'cuts']
const definitions = SCENARIOS.filter(def => modes.includes(def.mode))
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.reduce((sum, x, i) => sum + x * b[i], 0)))) * 180 / Math.PI
const summary = () => ({
  scenarios: results,
  issues,
  errors,
  framingNotes: results.flatMap(({ id, intervals }) => intervals.flatMap(interval => {
    const { label, settled, centerHit, labels, highlights } = interval
    const notes = []
    if (!centerHit) notes.push('no tissue at camera center')
    if (highlights?.length && !highlights.some(id => labels.includes(id))) notes.push('no authored highlight visible')
    return notes.length ? [{ id, label, H: settled.H, notes }] : []
  })),
})
await mkdir(outDir, { recursive: true })
const server = await serve(buildDir)
let browser

try {
  const executablePath = process.env.CHROMIUM_PATH
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(new URL('?tier=1&debug=inspect', server.url).href)
  await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
  const registered = await page.evaluate(modes => modes.flatMap(mode => window.__skin.listScenarios(mode)), modes)
  if (registered.length !== 16 || definitions.some(def => !registered.includes(def.id))) throw new Error(`Mismatched non-Anatomy scenarios: ${registered.join(', ')}`)

  await page.evaluate(() => {
    const skin = window.__skin
    skin.toggle('autocam', true)
    skin.toggle('motion', false)
    skin.freeze(true)
  })
  // Keep labels visible as a framing signal while removing the controls from audit captures.
  await page.addStyleTag({ content: 'body * { visibility: hidden !important } body canvas, #labels [data-label-id]:not([hidden]), #labels [data-dot-id]:not([hidden]), #leaders * { visibility: visible !important }' })

  for (const def of definitions) {
    const variants = resolveVariants(def)
    const clock = clockOf(def, variants)
    const duration = def.playSeconds ?? 45
    const frames = keyframesOf(def, variants).map((kf, index) => ({ ...kf, index, start: clock.toT(kf.sec) }))
      .filter(kf => kf.sec >= clock.startSec && kf.sec <= clock.endSec)
    const checks = []
    if (frames[0]?.start > 1e-8) checks.push({ index: -1, start: 0, label: 'Opening' })
    checks.push(...frames)
    const scenario = { id: def.id, variants, intervals: [] }
    results.push(scenario)
    const actualVariants = await page.evaluate(async id => {
      const skin = window.__skin
      skin.setScenario(id)
      await skin.settle()
      return skin.current().variants
    }, def.id)
    if (Object.keys(variants).length !== Object.keys(actualVariants).length
      || Object.entries(variants).some(([key, value]) => actualVariants[key] !== value)) {
      issues.push(`${def.id}: build default variants differ from the source plan`)
    }
    for (const [i, item] of checks.entries()) {
      const next = checks[i + 1]?.start ?? 1
      const quarter = item.start + 0.25 * (next - item.start)
      const late = item.start + 0.9 * (next - item.start)
      const preceding = item.start - (checks[i - 1]?.start ?? item.start)
      const arrivalSeconds = Math.min(3.8, 0.5 * duration * preceding)
      const begin = Math.max(0, item.start - Math.min(0.35, arrivalSeconds || 0.07) / duration)
      const mark = `${def.id} ${item.label ?? item.index}`
      const capture = await page.evaluate(async ({ start, next, quarter, late, begin, index, arrival, duration }) => {
        const skin = window.__skin
        const snapshot = () => {
          const view = skin.getView()
          const { camera, inside, near } = skin.viewInfo()
          return {
            ...view, camera, inside, near, t: skin.current().t, ms: performance.now(),
            glass: document.getElementById('toggle-glass').getAttribute('aria-pressed') === 'true',
            cut: skin.ctx.display.microtome,
          }
        }
        const expectedPose = () => {
          const view = skin.ctx.state.view
          const pose = view ? skin.ctx.rig.resolveView(view) : null
          return pose ? { target: pose.target.toArray(), dir: pose.dir.toArray(), d: pose.d } : null
        }
        const sampleSeek = async t => {
          skin.setTime(t)
          await skin.frame(2)
          return snapshot()
        }
        const seeks = []
        if (arrival > 0) {
          // Probe closely spaced views near both ends and the midpoint of the
          // deterministic arrival, including the exact keyframe edge.
          for (const ratio of [0, 0.5, 1]) {
            const middle = start - (1 - ratio) * arrival / duration
            for (const delta of [-0.016, 0.016]) {
              const t = Math.max(0, Math.min(1, middle + delta / duration))
              seeks.push(await sampleSeek(t))
            }
          }
        }
        const motion = [await sampleSeek(begin)]
        if (start > 0 && begin < start) {
          skin.freeze(false)
          skin.play()
          const deadline = performance.now() + 5000
          // Observe actual playback on the last part of the flight and land at
          // each keyframe, without replaying the whole simulated interval.
          const finish = Math.min(next, start + 0.12 / duration)
          while (skin.current().t < finish && performance.now() < deadline) {
            await skin.frame(1)
            motion.push(snapshot())
          }
          skin.freeze(true)
        }
        const reached = snapshot()
        const exact = await sampleSeek(start)
        const exactExpected = expectedPose()
        const end = await sampleSeek(late)
        skin.setTime(quarter)
        await skin.settle()
        const settled = snapshot()
        const state = JSON.parse(skin.getState())
        return {
          motion, seeks, reached, exact, end, settled, stateIndex: state.keyframeIndex,
          exactExpected, expected: expectedPose(),
          labels: skin.labelsVisible(), highlights: state.highlights, caption: state.caption,
          centerHit: skin.pick(innerWidth / 2, innerHeight / 2), expectedIndex: index,
        }
      }, { start: item.start, next, quarter, late, begin, index: item.index, arrival: arrivalSeconds, duration })
      if (capture.stateIndex !== capture.expectedIndex) issues.push(`${mark}: sampled keyframe ${capture.stateIndex}, expected ${capture.expectedIndex}`)
      if (item.start > 0 && capture.reached.t < item.start) issues.push(`${mark}: playback did not cross keyframe`)
      if (capture.settled.inside && !capture.settled.glass) issues.push(`${mark}: settled camera inside opaque tissue`)
      const playbackLanding = capture.motion.find(pose => pose.t >= item.start)
      const poses = [['exact seek', capture.exact, capture.exactExpected], ['quarter seek', capture.settled, capture.expected]]
      if (item.start > 0 && playbackLanding) poses.push(['playback landing', playbackLanding, capture.exactExpected])
      for (const [stage, pose, expected] of poses) {
        if (!expected) {
          if (item.view) issues.push(`${mark}: authored view did not resolve at ${stage}`)
          continue
        }
        const expectedH = 2 * Math.tan(35 * Math.PI / 360) * expected.d
        const targetOffset = distance(pose.target, expected.target)
        if (targetOffset > Math.max(0.025, expectedH * 0.15) || pose.H > 1.2 * expectedH || pose.H < 0.8 * expectedH
          || angle(pose.dir, expected.dir) > 10) {
          issues.push(`${mark}: ${stage} framing differs from authored pose by ${targetOffset.toFixed(3)} mm, H ${pose.H.toFixed(3)} vs ${expectedH.toFixed(3)} mm`)
        }
      }
      const jumps = []
      for (const [origin, samples] of [['playback', capture.motion], ['seek', capture.seeks]]) {
        for (let j = 1; j < samples.length; j++) {
          const [a, b] = [samples[j - 1], samples[j]]
          // Seek samples in each pair are adjacent in timeline time. Gaps
          // between the three pairs deliberately skip most of the flight.
          if (origin === 'seek' && j % 2 === 0) continue
          const millis = origin === 'seek' ? (b.t - a.t) * duration * 1000 : b.ms - a.ms
          if (millis <= 0) continue
          const movement = distance(a.camera, b.camera) / Math.min(a.H, b.H)
          const yaw = angle(a.dir, b.dir)
          const zoom = Math.max(a.H / b.H, b.H / a.H)
          const timeScale = Math.max(1, millis / 18)
          if (movement > 0.22 * timeScale || yaw > 8 * timeScale || zoom > 1 + 0.25 * timeScale) {
            jumps.push({ origin, t: b.t, millis, movement, yaw, zoom })
          }
        }
      }
      if (jumps.length) issues.push(`${mark}: ${jumps.length} fast camera steps`)

      const filename = `${def.id}-${String(i).padStart(2, '0')}.jpg`
      await page.screenshot({ path: join(outDir, filename), quality: 90, timeout: 90000 })
      scenario.intervals.push({
        label: item.label, start: item.start, quarter, late, next, arrivalSeconds,
        authoredView: item.view, filename, jumps, ...capture,
      })
    }
    console.log(`${def.id}: ${scenario.intervals.length} intervals`)
    await writeFile(join(outDir, 'scenario-views.json'), JSON.stringify(summary(), null, 2))
  }
} catch (error) {
  errors.push(error.stack ?? error.message)
} finally {
  try {
    await writeFile(join(outDir, 'scenario-views.json'), JSON.stringify(summary(), null, 2))
    console.log(`${results.length} scenarios, ${results.reduce((n, scene) => n + scene.intervals.length, 0)} views, ${issues.length} findings, ${errors.length} errors`)
    for (const message of [...issues, ...errors]) console.log(message)
    if (errors.length || (issues.length && flag !== '--baseline')) process.exitCode = 1
  } finally {
    try {
      await browser?.close()
    } finally {
      await server.close()
    }
  }
}
