// node tools/check-skin-seams.mjs <buildDir> <outDir> [--baseline] [--all-tiers]
// Set CHROMIUM_PATH to use an installed Chrome/Chromium.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { serve } from './serve.mjs'

const [buildDir, outDir, ...flags] = process.argv.slice(2)
if (!buildDir || !outDir) {
  throw new Error('Usage: node tools/check-skin-seams.mjs <buildDir> <outDir> [--baseline] [--all-tiers]')
}

const surface = (name, x, y, H, dir) => ({ name, view: { target: `surf:${x},${y}`, dir, H } })
const cut = (axis, pos, name, H, dir) => ({
  name, cut: { axis, pos }, view: { target: axis === 'x' ? [pos, 0.67, -0.02] : [0.67, pos, -0.02], dir, H },
})
const cases = [
  surface('top-1.49', 0, 0, 1.49, [0.02, -0.02, 1]),
  surface('top-0.05', 0.67, 0.17, 0.05, [0.02, -0.02, 1]),
  surface('top-0.012', 0.67, 0.17, 0.012, [0.02, -0.02, 1]),
  surface('grazing-0.5', 0.67, 0.17, 0.5, [0.14, -1, 0.12]),
  surface('grazing-0.05', 0.67, 0.17, 0.05, [0.14, -1, 0.12]),
  surface('grazing-0.012', 0.67, 0.17, 0.012, [0.14, -1, 0.12]),
  surface('edge-y-0.3', 0.67, -5, 0.3, [0.02, -1, 0.25]),
  surface('edge-y-0.05', 0.67, -5, 0.05, [0.02, -1, 0.25]),
  surface('edge-x-0.05', -5, 0.67, 0.05, [-1, 0.02, 0.25]),
  surface('corner-0.1', -5, -5, 0.1, [-1, -1, 0.25]),
  cut('y', -0.173, 'cut-y-0.5', 0.5, [0.05, -1, 0.24]),
  cut('y', -0.173, 'cut-y-0.05', 0.05, [0.05, -1, 0.24]),
  cut('x', 0.127, 'cut-x-0.05', 0.05, [-1, 0.05, 0.24]),
  cut('x', 0.127, 'cut-x-0.025', 0.025, [-1, 0.05, 0.45]),
]

await mkdir(outDir, { recursive: true })
const server = await serve(buildDir)
const results = []
const problems = []
let browser

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1000, height: 720 }, deviceScaleFactor: 1 })
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') problems.push(message.text())
  })
  const canvas = page.locator('#canvas-host canvas').first()
  const skyView = { target: [0, 0, 3], dir: [0.02, -0.02, -1], H: 0.8 }
  const pose = ({ view, cut }) => page.evaluate(async ({ view, cut }) => {
    const skin = window.__skin
    skin.toggle('autocam', false)
    skin.toggle('microtome', cut || false)
    if (cut) {
      const [x, y] = view.target
      view.target[2] = skin.probe(x, y, 0).depthMm
    }
    skin.view(view)
    await skin.settle()
  }, { view, cut })
  const tiers = flags.includes('--all-tiers') ? ['0', '1', '2'] : ['auto']
  for (const tier of tiers) {
    await page.goto(tier === 'auto' ? server.url : new URL(`?tier=${tier}`, server.url).href)
    await page.waitForFunction(() => window.__skin?.ready, null, { timeout: 90000 })
    await page.addStyleTag({ content: 'body * { visibility: hidden !important } body canvas { visibility: visible !important }' })
    await pose({ view: skyView })
    const centerHit = await page.evaluate(() => window.__skin.pick(innerWidth / 2, innerHeight / 2))
    if (centerHit) throw new Error('Sky reference pose intersects the scene')
    const reference = await canvas.screenshot()
    const sky = reference.toString('base64')
    await writeFile(join(outDir, `${tier}-sky-reference.png`), reference)
    for (const scene of cases) {
      await pose(scene)
      const png = await canvas.screenshot()
      const scan = await page.evaluate(async ({ sky, actual }) => {
        const canvas = document.querySelector('#canvas-host canvas')
        const host = canvas.getBoundingClientRect()
        const scratch = document.createElement('canvas')
        const ctx = scratch.getContext('2d', { willReadFrequently: true })
        async function load(raw) {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${raw}`)).blob())
          scratch.width = bitmap.width
          scratch.height = bitmap.height
          ctx.drawImage(bitmap, 0, 0)
          bitmap.close()
          return ctx.getImageData(0, 0, scratch.width, scratch.height).data
        }
        const reference = await load(sky)
        const pixels = await load(actual)
        const { width, height } = scratch
        const mask = new Uint8Array(width * height)
        for (let i = 0; i < mask.length; i++) {
          const p = i * 4
          mask[i] = Number(Math.abs(pixels[p] - reference[p]) <= 1
            && Math.abs(pixels[p + 1] - reference[p + 1]) <= 1
            && Math.abs(pixels[p + 2] - reference[p + 2]) <= 1)
        }
        // Separate holes enclosed by rendered material from silhouette differences.
        const queue = new Uint32Array(mask.length)
        let end = 0
        const markEdge = i => {
          if (mask[i] !== 1) return
          mask[i] = 2
          queue[end++] = i
        }
        for (let x = 0; x < width; x++) {
          markEdge(x)
          markEdge((height - 1) * width + x)
        }
        for (let y = 0; y < height; y++) {
          markEdge(y * width)
          markEdge(y * width + width - 1)
        }
        for (let i = 0; i < end; i++) {
          const p = queue[i]
          if (p >= width) markEdge(p - width)
          if (p < mask.length - width) markEdge(p + width)
          if (p % width > 0) markEdge(p - 1)
          if (p % width < width - 1) markEdge(p + 1)
        }
        const exterior = []
        const interior = []
        // Three renders the sky into the canvas. A pixel that matches the reference
        // and analytically hits skin is a possible leak. Keep checks bounded in sky-heavy views.
        for (let y = 4; y < height - 4; y += 3) {
          for (let x = 4; x < width - 4; x += 3) {
            const kind = mask[y * width + x]
            if (kind === 1) interior.push([x, y, kind])
            if (kind === 2) exterior.push([x, y, kind])
          }
        }
        const skin = window.__skin
        const pick = (x, y) => skin.pick(host.left + x, host.top + y)
        const found = []
        const sample = (points, max) => {
          const stride = Math.max(1, Math.ceil(points.length / max))
          return points.filter((_, index) => index % stride === 0)
        }
        const candidates = [...sample(interior, 75), ...sample(exterior, 25)]
        const viewInfo = skin.viewInfo()
        let silhouette = 0
        let enclosed = 0
        for (const [x, y, kind] of candidates) {
          const hit = pick(x, y)
          if (!hit || hit.provider !== 'analytic') continue
          // The distant horizon can move slightly under the GPU's relief
          // filtering. A near-camera hit is a stronger coverage expectation.
          const eyeDistance = Math.hypot(...hit.point.map((p, i) => p - viewInfo.camera[i]))
          if (eyeDistance > 3 * viewInfo.d + 0.015) continue
          // Skip AA differences at the exterior silhouette. A genuine interior
          // crack has analytic tissue beneath it and on both sides.
          if ([[x - 4, y], [x + 4, y], [x, y - 4], [x, y + 4]]
            .some(([px, py]) => pick(px, py)?.provider !== 'analytic')) {
            silhouette++
            continue
          }
          if (kind === 1) enclosed++
          found.push({ x, y, enclosed: kind === 1, point: hit.point, normal: hit.normal })
        }
        return {
          hits: found.length, enclosed, examples: found.slice(0, 12), silhouette, skySamples: exterior.length + interior.length,
          center: pick(width / 2, height / 2), viewInfo, stats: skin.stats(),
        }
      }, { sky, actual: png.toString('base64') })
      results.push({ tier, scene: scene.name, ...scan })
      if (scan.enclosed > 0) problems.push(`${tier} ${scene.name}: ${scan.enclosed} sampled enclosed background pixels`)
      console.log(tier, scene.name, 'H', scan.viewInfo.H.toFixed(4), 'enclosed', scan.enclosed, 'analytic overlaps', scan.hits, 'silhouette', scan.silhouette)
      await writeFile(join(outDir, `${tier}-${scene.name}.png`), png)
    }
  }
} catch (error) {
  problems.push(error.stack ?? error.message)
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}

await writeFile(join(outDir, 'skin-seams.json'), JSON.stringify({ results, problems }, null, 2))
for (const problem of problems) console.log(problem)
if (problems.length && !flags.includes('--baseline')) process.exitCode = 1
