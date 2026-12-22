#!/usr/bin/env node
// node tools/bench-presets.mjs <buildDir> [--pan]
// Set CHROMIUM_PATH to use a local Chromium or Chrome executable.
import { chromium } from 'playwright'
import { serve } from './serve.mjs'

const [buildDir] = process.argv.slice(2)
if (!buildDir) {
  console.error('Usage: node tools/bench-presets.mjs <buildDir> [--pan]')
  process.exit(2)
}

function percentile(samples, fraction) {
  const sorted = [...samples].sort((a, b) => a - b)
  const index = (sorted.length - 1) * fraction
  const lower = Math.floor(index)
  return Number((sorted[lower] + (sorted[Math.ceil(index)] - sorted[lower]) * (index - lower)).toFixed(1))
}

const server = await serve(buildDir)
let browser
try {
  const executablePath = process.env.CHROMIUM_PATH || undefined
  browser = await chromium.launch({ executablePath })
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 })
  // Older builds omit an icon. Keep Chrome's implicit request out of the error log.
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }))
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    const content = message.text()
    if (message.type() === 'error' || /shader error|compile_status\s+false|link_status\s+false/i.test(content)) {
      errors.push(content)
    }
  })

  try {
    await page.goto(server.url)
    await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 90000 })

    const results = []
    const presets = ['initial', 'surface', 'layers', 'epidermis', 'cell']
    if (process.argv.includes('--pan')) presets.push('cell pan')
    for (const preset of presets) {
      const { wall, cpu, stats, idleDraws } = await page.evaluate(async preset => {
        const skin = window.__skin
        const pan = preset === 'cell pan'
        let idleDraws
        if (pan) {
          // Continue from the Cell preset with animation enabled.
          skin.freeze(false)
        } else {
          if (preset !== 'initial') skin.preset(preset)
          await skin.settle()
          const first = await skin.frame(5)
          for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame)
          idleDraws = (await skin.frame(1)) - first - 1
        }

        const { target: [x, y, z], dir, H } = skin.getView()
        const wall = []
        const cpu = []
        let stats
        for (let i = 1; i <= 30; i++) {
          const start = performance.now()
          // Move +/-10 micrometres along the -X face so labels must track the view.
          if (pan) skin.view({ target: [x, y + 0.01 * Math.sin(i * Math.PI / 15), z], dir, H })
          await skin.frame(1)
          wall.push(performance.now() - start)
          stats = skin.stats()
          cpu.push(stats.frameMs)
        }
        return { wall, cpu, stats, idleDraws }
      }, preset)

      if (errors.length) break
      results.push({
        preset,
        wallMedianMs: percentile(wall, 0.5),
        wallP90Ms: percentile(wall, 0.9),
        cpuMedianMs: percentile(cpu, 0.5),
        idleDraws: idleDraws ?? '—',
        renderScale: stats.renderScale,
        tier: stats.tier,
        triangles: stats.triangles,
        drawCalls: stats.drawCalls,
        labels: stats.labelsVisible,
      })
    }
    if (!errors.length) console.table(results)
  } finally {
    if (errors.length) throw new Error(errors.join('\n'))
  }
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}
