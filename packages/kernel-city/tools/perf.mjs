// Draw calls and triangles per film frame, counted at the WebGL API (so post
// passes count too):  node tools/perf.mjs --dist DIR [--query q] scene+s ...
import { launch } from './lib/browser.mjs'
import path from 'node:path'
import { startStaticServer } from '../../../scripts/static-server.mjs'
const argv = process.argv.slice(2)
const opt = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v }
const dist = path.resolve(opt('--dist', '.'))
const query = opt('--query', '')
const { url, close } = await startStaticServer(dist)
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
await page.addInitScript(() => {
  window.__dc = { calls: 0, tris: 0 }
  const P = WebGL2RenderingContext.prototype
  const T = 4 // gl.TRIANGLES
  for (const k of ['drawElements', 'drawArrays']) {
    const f = P[k]
    P[k] = function (mode, a, b, c) {
      window.__dc.calls++
      const n = k === 'drawElements' ? a : b
      if (mode === T) window.__dc.tris += n / 3
      return f.apply(this, arguments)
    }
  }
  for (const k of ['drawElementsInstanced', 'drawArraysInstanced']) {
    const f = P[k]
    P[k] = function (mode, a, b, c, d) {
      window.__dc.calls++
      const n = k === 'drawElementsInstanced' ? a : b
      const inst = k === 'drawElementsInstanced' ? d : c
      if (mode === T) window.__dc.tris += (n / 3) * inst
      return f.apply(this, arguments)
    }
  }
})
await page.goto(`${url}/index.html?video${query ? `&${query}` : ''}`, { waitUntil: 'load', timeout: 120000 })
await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 480000 }) // the default film's warm-up runs 3-5 min under SwiftShader
const info = await page.evaluate(() => ({ fps: window.__film.video.load({ fps: 30 }).fps, scenes: window.__film.timeline.scenes.map((s) => ({ id: s.id, t0: s.t0, beats: s.beats.map((b) => b.t0) })) }))
for (const w of argv) {
  const m = w.match(/^([^+@]+)(?:([+@])([\d.]+))?$/)
  const s = info.scenes.find((x) => x.id === m[1])
  const t = m[2] === '@' ? s.beats[Number(m[3])] + 0.8 : s.t0 + (m[2] ? Number(m[3]) : 2)
  const f = Math.round(t * info.fps)
  await page.evaluate((n) => window.__film.video.frame(n - 1), f)
  const r = await page.evaluate((n) => { window.__dc.calls = 0; window.__dc.tris = 0; window.__film.video.frame(n); return { ...window.__dc } }, f)
  console.log(`${w.padEnd(16)} t=${t.toFixed(2)} calls=${r.calls} tris=${Math.round(r.tris)}`)
}
await browser.close(); await close()
