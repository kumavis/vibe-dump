// node tools/check-tissue-views.mjs <buildDir> <outDir> [tier]
// Reproducible, UI-free views for matching tissue detail across builds.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { serve } from './serve.mjs'
import { SCENARIOS } from '../src/scenarios/index.js'
import { clockOf, keyframesOf, resolveVariants } from '../src/core/engine.js'

const [dir, output, tier = '1'] = process.argv.slice(2)
if (!dir || !output || !['0', '1', '2'].includes(tier)) throw Error('Usage: node tools/check-tissue-views.mjs <buildDir> <outDir> [tier]')
const views = [
  ['cut-laceration', 2], ['cut-laceration', 3], ['cut-laceration', 5], ['cut-laceration', 7],
  ['cut-incision', 3], ['cut-incision', 5], ['cut-care-compare', 2],
  ['anatomy-tour', 8], ['anatomy-tour', 9], ['anatomy-tour', 10],
  ['cond-contact-dermatitis', 1], ['cond-contact-dermatitis', 3], ['cond-contact-dermatitis', 4],
  ['cond-psoriasis', 3], ['cond-folliculitis', 1], ['cond-folliculitis', 2],
  ['anatomy-tour', 8, 'he'], ['cond-contact-dermatitis', 3, 'he'], ['cut-incision', 3, 'he'],
]
await mkdir(output, { recursive: true })
const server = await serve(dir)
const frames = []
const errors = []
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 })
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(new URL(`?tier=${tier}`, server.url).href)
  await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
  await page.addStyleTag({ content: 'body * { visibility: hidden !important } body canvas { visibility: visible !important }' })
  for (const [id, index, palette = 'living'] of views) {
    const def = SCENARIOS.find(s => s.id === id)
    const variants = resolveVariants(def)
    const clock = clockOf(def, variants)
    const keys = keyframesOf(def, variants)
    const key = keys[index]
    const start = clock.toT(key.sec)
    const end = keys[index + 1] ? clock.toT(keys[index + 1].sec) : 1
    const t = start + (end - start) * 0.5
    const name = `${id}-${index}-${palette}`
    const result = await page.evaluate(async ({ id, t, palette }) => {
      const s = window.__skin
      s.freeze(true)
      s.setSetting('quality', 'high')
      s.setScenario(id)
      s.setTime(t)
      s.toggle('palette', palette)
      await s.settle()
      const { tier, renderScale, drawCalls, triangles } = s.stats()
      return { view: s.getView(), tier, renderScale, drawCalls, triangles, inside: s.viewInfo().inside }
    }, { id, t, palette })
    if (result.inside || result.tier !== Number(tier) || !(result.view.H > 0)) errors.push(`Invalid view: ${name}`)
    if (errors.length) throw Error(errors.join('\n'))
    await page.screenshot({ path: join(output, name + '.png'), timeout: 90000 })
    frames.push({ name, t, label: key.label, caption: key.caption, ...result })
    console.log(name, key.label, result.view.H.toFixed(3), 'mm')
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await writeFile(join(output, 'views.json'), JSON.stringify({ frames, errors }, null, 2))
  await browser?.close()
  await server.close()
}
