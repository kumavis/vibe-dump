#!/usr/bin/env node
// tools/smoke.mjs — WP1. Playwright smoke test (SPEC §5.15, WP1 acceptance 3-7).
//   node tools/smoke.mjs <buildDir> <outDir> [--quick] [--only id,id] [--touch] [--dpr N] [--port N]
// Serves the build with tools/serve.mjs and drives it in headless Chromium (SwiftShader WebGL2):
//   boot to __skin.ready (<= 90 s), html.ready, #boot removed; selfTest; inventory vs §2.10; the five presets
//   (H within 5 %, mmPerPx within 1 %, camera outside, near-plane rule); a wheel zoom from H 20 mm to the minimum;
//   the camera 0.05 mm outside the -y face with the target 2 mm inside (acceptance 6); resize; the magnifier
//   viewport; glass / palette / microtome toggles with no program recompiles (acceptance 7); every scenario x
//   variant option x t (t in {0, 1} with --quick, {0, .25, .5, .75, 1} otherwise) with freeze(true) + idle() +
//   frame(2) screenshots, stats within the tier budget, labelsVisible > 0 (warning while the UI is a stub);
//   determinism (same t twice, scrub 0 -> 1 -> 0, variant switch and back, screenshot size within 0.5 %).
//   --touch repeats boot + presets + one scenario at 390 x 844 with hasTouch and checks pinch zoom, a double-tap
//   fly-to and a tap pick (§5.19). Fails on any console error, page error, failed or non-127.0.0.1 request.
// Prints a table; exit code 1 on any failure.

import { mkdirSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { serve } from './serve.mjs'

const args = process.argv.slice(2)
const flag = (n) => args.includes(n)
const opt = (n, d) => {
  const i = args.indexOf(n)
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d
}
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--only', '--dpr', '--port'].includes(args[i - 1])))
const [buildDir, outDir] = positional
if (!buildDir || !outDir) {
  console.error('usage: node tools/smoke.mjs <buildDir> <outDir> [--quick] [--only id,id] [--touch] [--dpr N] [--port N]')
  process.exit(2)
}
const QUICK = flag('--quick')
const TOUCH = flag('--touch')
const ONLY = opt('--only', '') ? opt('--only', '').split(',').filter(Boolean) : null
const DPR = Number(opt('--dpr', '1'))
const PORT = Number(opt('--port', '0'))
const TIMES = QUICK ? [0, 1] : [0, 0.25, 0.5, 0.75, 1]
const PRESET_H = { block: 20, surface: 3.2, layers: 0.75, epidermis: 0.16, cell: 0.025 } // §1.3
// §5.13 budgets per tier: [block draw calls, cell draw calls, triangles]
const BUDGET = [
  { block: 80, cell: 120, tris: 150e3 },
  { block: 150, cell: 200, tris: 600e3 },
  { block: 200, cell: 300, tris: 1.8e6 },
]
const EXPECTED_INVENTORY = (await import(pathToFileURL(resolve(new URL('..', import.meta.url).pathname, 'src/core/contract.js')).href)).EXPECTED_INVENTORY

mkdirSync(outDir, { recursive: true })
const rows = []
let failures = 0
let warnings = 0
const record = (status, name, detail = '') => {
  rows.push({ status, name, detail: String(detail) })
  if (status === 'FAIL') failures++
  if (status === 'WARN') warnings++
  console.log(`${status.padEnd(4)} ${name}${detail ? `  (${detail})` : ''}`)
}
const check = (cond, name, detail = '') => (record(cond ? 'PASS' : 'FAIL', name, detail), !!cond)
const warn = (cond, name, detail = '') => (record(cond ? 'PASS' : 'WARN', name, detail), !!cond)

// ---- Playwright: the global install first (its browsers match /opt/pw-browsers), then the repo copy ----
async function loadChromium() {
  try {
    const groot = execSync('npm root -g', { encoding: 'utf8' }).trim()
    const pw = await import(pathToFileURL(join(groot, 'playwright', 'index.mjs')).href)
    return { chromium: pw.chromium, launch: {} }
  } catch {
    const pw = await import('playwright')
    return { chromium: pw.chromium, launch: { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' } }
  }
}

const server = await serve(buildDir, { port: PORT })
const { chromium, launch } = await loadChromium()
const browser = await chromium.launch(launch)
const t0 = Date.now()

function watch(page, label) {
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText ?? ''}`))
  page.on('request', (r) => {
    const u = r.url()
    if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:') && !u.startsWith('blob:')) errors.push(`external request: ${u}`)
  })
  return {
    errors,
    flush(step) {
      if (errors.length) {
        record('FAIL', `${label}: no console/page errors or external requests (${step})`, errors.slice(0, 4).join(' | '))
        errors.length = 0
      }
    },
  }
}

const shot = async (page, name) => {
  // SwiftShader: a zoned wound view (cut-laceration) renders at ~1 s / frame, and a screenshot waits for several
  // frames, so Playwright's default 30 s can expire late in a long run (SPEC-ERRATA INT-11)
  const buf = await page.screenshot({ path: join(outDir, `${name}.png`), timeout: 180000 })
  return buf.length
}
const settle = (page) => page.evaluate(() => window.__skin.settle())
const ev = (page, fn, arg) => page.evaluate(fn, arg)

async function boot(page, label) {
  const tb = Date.now()
  await page.goto(server.url, { waitUntil: 'load' })
  try {
    await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 90000 })
  } catch {
    check(false, `${label}: __skin.ready within 90 s`)
    return false
  }
  const ms = Date.now() - tb
  const st = await ev(page, () => ({ ready: document.documentElement.classList.contains('ready'), boot: !!document.getElementById('boot'), tier: window.__skin.stats().tier }))
  check(st.ready && !st.boot, `${label}: html.ready and #boot removed`, `${(ms / 1000).toFixed(1)} s to ready, tier ${st.tier}`)
  check(st.tier !== 0 || ms <= 25000, `${label}: boot under SwiftShader <= 25 s (§5.13)`, `${(ms / 1000).toFixed(1)} s`)
  return true
}

async function checkView(page, label, name) {
  const v = await ev(page, () => ({ info: window.__skin.viewInfo(), hostH: document.getElementById('canvas-host').getBoundingClientRect().height, hostW: document.getElementById('canvas-host').getBoundingClientRect().width }))
  const i = v.info
  const nearOk = i.near <= Math.max(0.001, 0.5 * i.dBlock) * 1.06 + 1e-9 && i.near <= 0.2 * i.d * 1.06 + 1e-9
  check(!i.inside && nearOk, `${label}: camera outside tissue, near-plane rule (${name})`, `H ${i.H.toPrecision(3)} d ${i.d.toPrecision(3)} near ${i.near.toPrecision(3)} dBlock ${i.dBlock.toPrecision(3)}`)
  return v
}

async function presets(page, label, names = Object.keys(PRESET_H)) {
  for (const name of [...names, 'block']) {
    await ev(page, (n) => window.__skin.preset(n), name)
    await settle(page)
    const v = await checkView(page, label, `preset ${name}`)
    const H = v.info.H
    // LEAD RESOLUTION LR-11: on a portrait canvas the Block preset keeps >= 25 mm of visible width
    const aspect = v.hostW / v.hostH
    const hMax = 2 * 60 * Math.tan((17.5 * Math.PI) / 180) // orbit max distance 60 mm (§5.7)
    const want = name === 'block' && aspect < 1 ? Math.min(hMax, Math.max(PRESET_H.block, 25 / aspect)) : PRESET_H[name]
    check(Math.abs(H - want) <= 0.05 * want, `${label}: preset ${name} H within 5 % of ${want.toPrecision(4)} mm`, H.toPrecision(4))
    const mm = H / v.hostH
    check(Math.abs(v.info.mmPerPx - mm) <= 0.01 * mm, `${label}: view mmPerPx correct to 1 % (${name})`, v.info.mmPerPx.toExponential(3))
    await shot(page, `${label}-01-preset-${name}`)
  }
}

async function budget(page, label, where, kind) {
  const s = await ev(page, () => window.__skin.stats())
  const b = BUDGET[s.tier]
  // SPEC-ERRATA INT-1: the §5.13 triangle budget is per render pass (main view; the magnifier inset re-renders the
  // scene and gets the same allowance); draw calls stay summed over both passes (§5.15)
  const main = s.trianglesMain ?? s.triangles
  const mag = s.trianglesMag ?? 0
  check(s.drawCalls <= b[kind] && main <= b.tris && mag <= b.tris, `${label}: stats within tier ${s.tier} budget (${where})`, `${s.drawCalls} draws, ${main} + ${mag} tris (main + magnifier), ${s.frameMs} ms`)
  return s
}

async function scenarioMatrix(page, label, ids) {
  for (const id of ids) {
    const d = await ev(page, (i) => window.__skin.describe(i), id)
    if (!check(!!d, `${label}: scenario ${id} registered`)) continue
    const sets = [{}]
    for (const v of d.variants) for (const o of v.options) if (o !== v.default) sets.push({ [v.key]: o })
    for (const vars of sets) {
      const tag = Object.entries(vars).map(([k, v]) => `--${k}-${v}`).join('')
      await ev(page, ([i, v]) => window.__skin.setScenario(i, v), [id, vars])
      for (const t of TIMES) {
        await ev(page, (tt) => window.__skin.setTime(tt), t)
        await settle(page)
        await shot(page, `${label}-scn-${id}${tag}-${t}`)
      }
      const s = await budget(page, label, `${id}${tag}`, 'cell')
      const ui = await ev(page, () => ({ reg: window.__skin.labelsRegistered(), chips: document.querySelectorAll('#labels *').length }))
      if (ui.reg === 0 || (ui.chips === 0 && s.labelsVisible === 0)) warn(false, `${label}: labelsVisible > 0 (${id}${tag})`, `UI stub: ${ui.reg} labels registered, no chips rendered`)
      else check(s.labelsVisible > 0, `${label}: labelsVisible > 0 (${id}${tag})`, s.labelsVisible)
    }
    // determinism (§5.15, WP1 acceptance 4)
    const det = await ev(page, async ([i]) => {
      const S = window.__skin
      S.setScenario(i)
      S.setTime(0)
      const a0 = S.getState()
      S.setTime(1)
      S.setTime(0)
      const b0 = S.getState()
      S.setTime(0.5)
      const a = S.getState()
      S.setTime(0.2)
      S.setTime(0.5)
      const b = S.getState()
      return { scrub: a0 === b0, same: a === b }
    }, [id])
    check(det.scrub, `${label}: ${id} scrub 0 -> 1 -> 0 byte-identical state`)
    check(det.same, `${label}: ${id} same t twice identical state`)
    await settle(page)
    const s1 = await shot(page, `${label}-det-${id}-a`)
    await ev(page, () => window.__skin.setTime(1))
    await ev(page, () => window.__skin.setTime(0.5))
    await settle(page)
    const s2 = await shot(page, `${label}-det-${id}-b`)
    check(Math.abs(s1 - s2) <= 0.005 * s1, `${label}: ${id} screenshots of the same t within 0.5 % byte size`, `${s1} vs ${s2}`)
    if (d.variants.length) {
      const v = d.variants[0]
      const other = v.options.find((o) => o !== v.default)
      const same = await ev(page, ([i, k, o, def]) => {
        const S = window.__skin
        S.setScenario(i)
        S.setTime(0.5)
        const a = S.getState()
        S.setVariant(k, o)
        S.setVariant(k, def)
        return a === S.getState()
      }, [id, v.key, other, v.default])
      check(same, `${label}: ${id} variant switch and back identical state`)
    }
    const leaks = await ev(page, () => window.__skin.leaks())
    check(leaks.length === 0, `${label}: ${id} exit() released everything`, leaks.join('; '))
  }
}

// =========================================================================================================
// Desktop run

{
  const label = 'desktop'
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: DPR })
  const page = await context.newPage()
  const w = watch(page, label)
  if (await boot(page, label)) {
    await page.waitForTimeout(1200)
    await shot(page, `${label}-00-boot`)
    w.flush('boot')

    const st = await ev(page, () => window.__skin.selfTest())
    check(st.status === 'passed' || st.status === 'skipped', `${label}: selfTest GLSL vs JS <= 1e-4 mm (${st.status})`, st.maxErrorMm !== undefined ? `max ${st.maxErrorMm.toExponential(2)} mm on ${st.n} points` : st.reason)
    if (st.status === 'skipped') warn(false, `${label}: selfTest ran`, st.reason)

    const inv = await ev(page, () => ({ counts: window.__skin.inventory(), source: window.__skin.inventorySource() }))
    const bad = Object.entries(EXPECTED_INVENTORY).filter(([k, v]) => (inv.counts[k] ?? 0) !== v)
    check(bad.length === 0, `${label}: inventory() equals §2.10 (source: ${inv.source})`, bad.slice(0, 6).map(([k, v]) => `${k} ${inv.counts[k] ?? 0}/${v}`).join(', '))
    if (inv.source === 'layout') warn(false, `${label}: inventory from builders`, 'no builder registered counts yet (stubs): layout counts checked')

    await budget(page, label, 'block view', 'block')
    await presets(page, label)
    w.flush('presets')

    // wheel zoom from H 20 mm to the minimum at the canvas centre (zoomToCursor)
    await ev(page, () => window.__skin.preset('block'))
    await settle(page)
    await page.mouse.move(640, 400)
    let prevH = Infinity
    let minH = Infinity
    let okAll = true
    for (let k = 0; k < 40; k++) {
      await page.mouse.wheel(0, -300)
      await ev(page, () => window.__skin.frame(2))
      const v = await ev(page, () => window.__skin.viewInfo())
      const nearOk = v.near <= Math.max(0.001, 0.5 * v.dBlock) * 1.06 + 1e-9
      if (v.inside || !nearOk) {
        okAll = false
        record('FAIL', `${label}: zoom step ${k}: camera outside, near rule`, `H ${v.H} near ${v.near} dBlock ${v.dBlock} inside ${v.inside}`)
      }
      minH = Math.min(minH, v.H)
      if (k % 4 === 3) await shot(page, `${label}-02-zoom-${String(k).padStart(2, '0')}`)
      if (v.H >= prevH * 0.999 && k > 3) break
      prevH = v.H
    }
    check(okAll, `${label}: wheel zoom never put the camera inside tissue or the near plane into the block`)
    check(minH <= 0.0127 * 1.25, `${label}: wheel zoom reaches the minimum (d 0.02 mm, H 0.0126 mm)`, `min H ${minH.toPrecision(3)} mm`)
    await shot(page, `${label}-02-zoom-min`)

    // QC UX-1: zoom-to-cursor towards a cut face (cursor off-centre) must keep approaching the face, and the claimed
    // mm/px must match the picture: pick two face points 100 px apart around the centre (face-on: no foreshortening)
    await ev(page, () => window.__skin.view({ target: [0, -5, -0.6], dir: [0, -1, 0], H: 1.5 }))
    await settle(page)
    await page.mouse.move(832, 560)
    let ux1Min = Infinity
    for (let k = 0; k < 40; k++) {
      await page.mouse.wheel(0, -300)
      await ev(page, () => window.__skin.frame(2))
      const v = await ev(page, () => window.__skin.viewInfo())
      if (v.H >= ux1Min * 0.999 && k > 3) break
      ux1Min = Math.min(ux1Min, v.H)
    }
    const ux1 = await ev(page, () => {
      const k = window.__skin
      const host = document.getElementById('canvas-host').getBoundingClientRect()
      const cx = host.left + host.width / 2
      const cy = host.top + host.height / 2
      const a = k.pick(cx - 50, cy)
      const b = k.pick(cx + 50, cy)
      const v = k.viewInfo()
      return { a: a?.point ?? null, b: b?.point ?? null, mmPerPx: v.mmPerPx, H: v.H, target: v.target }
    })
    const ux1True = ux1.a && ux1.b ? Math.hypot(ux1.a[0] - ux1.b[0], ux1.a[1] - ux1.b[1], ux1.a[2] - ux1.b[2]) / 100 : NaN
    check(ux1Min <= 0.05, `${label}: wheel zoom towards a cut face (cursor off-centre) reaches cell scale`, `min H ${ux1Min.toPrecision(3)} mm, target y ${ux1.target[1].toFixed(4)}`)
    check(Number.isFinite(ux1True) && Math.abs(ux1True / ux1.mmPerPx - 1) < 0.2, `${label}: after the zoom the claimed mm/px matches the picture (face-on, within 20 %)`, `picked ${ux1True.toPrecision(3)} vs claimed ${ux1.mmPerPx.toPrecision(3)} mm/px`)
    await shot(page, `${label}-02-zoom-face`)

    // acceptance 6: camera 0.05 mm outside the -y face, target 2 mm inside
    await ev(page, () => window.__skin.view({ target: [0, -3, -3], dir: [0, -1, 0], H: 2 * 2.05 * Math.tan((17.5 * Math.PI) / 180) }))
    await settle(page)
    const a6 = await ev(page, () => window.__skin.viewInfo())
    check(Math.abs(a6.camera[1] + 5.05) < 1e-3 && a6.near <= 0.0251 && !a6.inside, `${label}: camera 0.05 mm outside the -y face keeps the face (near ${a6.near.toPrecision(3)} mm)`, `camera y ${a6.camera[1].toFixed(4)}`)
    await shot(page, `${label}-03-near-face`)

    // resize (ResizeObserver on #canvas-host)
    await page.setViewportSize({ width: 900, height: 640 })
    await ev(page, () => window.__skin.frame(3))
    const rs = await ev(page, () => {
      const c = document.querySelector('#canvas-host canvas')
      const h = document.getElementById('canvas-host').getBoundingClientRect()
      return { cw: c.width, ch: c.height, hw: h.width, hh: h.height, aspect: window.__skin.viewInfo() }
    })
    check(Math.abs(rs.cw / rs.ch - rs.hw / rs.hh) < 0.01, `${label}: resize follows #canvas-host`, `${rs.cw}x${rs.ch} for ${rs.hw}x${rs.hh}`)
    await shot(page, `${label}-04-resized`)
    await page.setViewportSize({ width: 1280, height: 800 })
    await ev(page, () => window.__skin.frame(2))

    // magnifier viewport (second camera, same true-scale scene)
    await ev(page, () => window.__skin.preset('block'))
    await settle(page)
    const d0 = (await ev(page, () => window.__skin.stats())).drawCalls
    const magOn = await ev(page, () => window.__skin.magnifier({ target: 'surf:0,0', dir: [-0.3, -0.5, 0.8], H: 0.75 }, { x: 880, y: 24, w: 380, h: 260 }))
    await settle(page)
    const mi = await ev(page, () => ({ s: window.__skin.stats(), v: window.__skin.viewInfo() }))
    check(magOn && mi.v.magnifier && Math.abs(mi.v.magnifier.H - 0.75) < 0.04 && mi.s.drawCalls > d0, `${label}: magnifier viewport renders the scene at its own H`, `draws ${d0} -> ${mi.s.drawCalls}`)
    await shot(page, `${label}-05-magnifier`)
    await ev(page, () => window.__skin.magnifier(null, null))

    // toggles: no program recompiles after the warm-up (acceptance 7)
    const p0 = await ev(page, () => window.__skin.programs())
    for (const [k, v, name] of [['glass', true, 'glass'], ['glass', false, null], ['palette', 'he', 'he'], ['palette', 'living', null], ['microtome', { axis: 'x', pos: -1 }, 'microtome'], ['microtome', null, null]]) {
      await ev(page, ([kk, vv]) => window.__skin.toggle(kk, vv), [k, v])
      await settle(page)
      if (name) await shot(page, `${label}-06-toggle-${name}`)
    }
    const p1 = await ev(page, () => window.__skin.programs())
    check(p1 === p0, `${label}: no program recompiles when toggling glass / palette / microtome`, `${p0} -> ${p1}`)
    await ev(page, () => window.__skin.freeze(false))
    w.flush('views')

    const all = await ev(page, () => window.__skin.listScenarios())
    check(all.length === 17, `${label}: 17 scenarios registered`, all.length)
    const ids = ONLY ? all.filter((i) => ONLY.includes(i)) : all
    const pBefore = await ev(page, () => window.__skin.programs())
    await scenarioMatrix(page, label, ids)
    const pAfter = await ev(page, () => window.__skin.programs())
    warn(pAfter === pBefore, `${label}: no program recompiles when changing scenario`, `${pBefore} -> ${pAfter}`)
    w.flush('scenarios')
  }
  w.flush('end')
  await context.close()
}

// =========================================================================================================
// Core internals on a ?debug=core page (exposes ctx): mmPerPx measured independently, the stops-clock camera
// (pure function of sec, identical forward/backward), LOD helpers compile and fade by band, context loss.

{
  const label = 'core'
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: DPR })
  const page = await context.newPage()
  const w = watch(page, label)
  await page.goto(server.url + '?debug=core', { waitUntil: 'load' })
  await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 90000 })
  // view:changed mmPerPx against a projected 1 mm segment at the target plane (acceptance 3)
  for (const name of ['surface', 'epidermis']) {
    const r = await ev(page, async (n) => {
      const S = window.__skin
      const ctx = S.ctx
      let last = null
      const off = ctx.bus.on('view:changed', (v) => v.viewport === 'main' && (last = v))
      await S.preset(n)
      await S.settle()
      await S.frame(1)
      off()
      const cam = ctx.camera
      const T = ctx.controls.target.clone()
      const up = cam.up.clone().set(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1).normalize()
      const L = 0.01 * ctx.viewports.main.H
      const a = T.clone().project(cam)
      const b = T.clone().addScaledVector(up, L).project(cam)
      const px = (Math.abs(b.y - a.y) / 2) * ctx.host.getBoundingClientRect().height
      return { event: last?.mmPerPx ?? null, measured: L / px }
    }, name)
    check(r.event && Math.abs(r.event - r.measured) <= 0.01 * r.measured, `${label}: view:changed mmPerPx correct to 1 % (${name})`, `${r.event?.toExponential(4)} vs ${r.measured.toExponential(4)}`)
  }
  // stops-clock camera (§5.10 rule 4, WP1 acceptance 4)
  const sc = await ev(page, async () => {
    const S = window.__skin
    const ctx = S.ctx
    ctx.engine.register({
      id: 'zz-stops-test', mode: 'anatomy', title: 'stops camera test', priority: 'P2', clock: { kind: 'stops', count: 3 },
      keyframes: [
        { sec: 0, caption: 'a', view: { target: [0, 0, -2.5], dir: [-0.62, -0.55, 0.56], H: 20 } },
        { sec: 1, caption: 'b', view: { target: 'surf:1,1', dir: [-0.3, -0.5, 0.8], H: 3.2 } },
        { sec: 2, caption: 'c', view: { target: 'face:-y:x=0:d=0.6', dir: 'face-on', H: 1.5 } },
      ],
      sources: [], caveats: [], update() {},
    })
    S.setScenario('zz-stops-test')
    const pose = () => ctx.camera.position.toArray().concat(ctx.controls.target.toArray())
    S.setTime(0.36)
    const a = pose()
    S.setTime(0.9)
    const c = { H: ctx.rig.info().H, dir: ctx.cameraApi.getView().dir }
    S.setTime(0.36)
    const b = pose()
    S.setTime(0.1)
    S.setTime(0.36)
    const b2 = pose()
    S.setTime(0.5)
    const hold = ctx.rig.info().H
    await S.frame(2)
    const caption = ctx.engine.state.caption
    S.setScenario('anatomy-tour')
    return { same: a.every((v, i) => Math.abs(v - b[i]) < 1e-9 && Math.abs(v - b2[i]) < 1e-9), hold, faceH: c.H, faceDir: c.dir, caption }
  })
  check(sc.same, `${label}: stops-clock camera pose identical when scrubbed forward or backward to the same t`)
  check(Math.abs(sc.hold - 3.2) < 0.01 && sc.caption === 'b', `${label}: stops-clock camera holds the stop's view after the first 25 %`, `H ${sc.hold.toPrecision(4)}`)
  check(Math.abs(sc.faceH - 1.5) < 0.02 && Math.abs(sc.faceDir[1] + 1) < 1e-6, `${label}: 'face-on' view of a face: ref looks straight at the face`, `H ${sc.faceH.toPrecision(3)} dir ${sc.faceDir.map((v) => v.toFixed(2))}`)
  // LOD helpers: withDitherFade (built-in + ShaderMaterial), minCoverageLine, band layers per viewport
  const lod = await ev(page, async () => {
    const S = window.__skin
    const ctx = S.ctx
    const T = S.debug.three
    const errs = []
    const mesh = (geo, mat, layer) => {
      const m = new T.Mesh(geo, mat)
      m.layers.set(layer)
      ctx.scene.add(m)
      return m
    }
    const box = new T.BoxGeometry(0.4, 0.4, 0.4)
    const m1 = mesh(box, new T.MeshStandardMaterial({ color: '#ff00ff' }), 1)
    m1.position.set(0, 0, 0.5)
    ctx.lod.register(m1.material, 1)
    const sh = new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0, 1.0, 1.0, 1.0); }' })
    const m2 = mesh(box, sh, 2)
    m2.position.set(0.5, 0, 0.5)
    ctx.lod.register(sh, 2)
    const cyl = new T.CylinderGeometry(0.0225, 0.0225, 8, 6, 1, true)
    cyl.rotateX(Math.PI / 2)
    const p = cyl.attributes.position
    const c = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) c.set([0, 0, p.getZ(i)], i * 3)
    cyl.setAttribute('aLineCenter', new T.BufferAttribute(c, 3))
    const hair = mesh(cyl, S.debug.lod.minCoverageLine(new T.MeshStandardMaterial({ color: '#ffffff' })), 0)
    hair.position.set(-1, -1, 4.1)
    S.view({ target: [0, 0, -2.5], H: 20 })
    await S.frame(3)
    const far = { calls: ctx.loop.stats().drawCalls, w1: ctx.lod.weight('main', 1), w2: ctx.lod.weight('main', 2) }
    S.view({ target: [0.25, 0, 0.5], dir: [-0.6, -0.6, 0.53], H: 0.5 })
    await S.frame(3)
    const near = { calls: ctx.loop.stats().drawCalls, w1: ctx.lod.weight('main', 1), w2: ctx.lod.weight('main', 2) }
    for (const m of [m1, m2, hair]) ctx.scene.remove(m)
    S.view({ target: [0, 0, -2.5], H: 20 })
    await S.frame(2)
    return { far, near, errs }
  })
  check(lod.far.w1 === 0 && lod.near.w1 === 1 && lod.near.w2 > 0 && lod.near.calls > lod.far.calls, `${label}: LOD bands per viewport (layers mask + uFade) and helpers compile`, JSON.stringify(lod))
  // context loss and restore (§5.7)
  const gl = await ev(page, async () => {
    const S = window.__skin
    const ctx = S.ctx
    const ext = ctx.renderer.getContext().getExtension('WEBGL_lose_context')
    if (!ext) return { skipped: true }
    let lost = false
    let restored = false
    ctx.bus.on('gl:lost', () => (lost = true))
    ctx.bus.on('gl:restored', () => (restored = true))
    ext.loseContext()
    await new Promise((r) => setTimeout(r, 300))
    const shown = !document.getElementById('gl-lost')?.hidden
    ext.restoreContext()
    for (let i = 0; i < 50 && !restored; i++) await new Promise((r) => setTimeout(r, 100))
    await S.frame(2)
    return { lost, restored, shown, hidden: !!document.getElementById('gl-lost')?.hidden, calls: ctx.loop.stats().drawCalls }
  })
  if (gl.skipped) warn(false, `${label}: context loss`, 'WEBGL_lose_context unavailable')
  else check(gl.lost && gl.restored && gl.shown && gl.hidden && gl.calls > 0, `${label}: context loss shows #gl-lost, restore resumes rendering`, JSON.stringify(gl))
  await shot(page, `${label}-after-restore`)
  w.flush('core')
  await context.close()
}

// =========================================================================================================
// Touch run (§5.19)

if (TOUCH) {
  const label = 'touch'
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  const w = watch(page, label)
  if (await boot(page, label)) {
    await page.waitForTimeout(1200)
    await shot(page, `${label}-00-boot`)
    await presets(page, label, ['surface', 'layers'])
    // Centre taps on the visible skin, above the mobile chapters and player.
    const canvas = await page.locator('#canvas-host').boundingBox()
    const cx = Math.round(canvas.x + canvas.width / 2)
    const cy = Math.round(canvas.y + canvas.height / 2)
    // pinch zoom (two touch points spreading) via CDP
    const cdp = await context.newCDPSession(page)
    const H0 = (await ev(page, () => window.__skin.viewInfo())).H
    const pts = (s) => [{ x: cx - s, y: cy, id: 1 }, { x: cx + s, y: cy, id: 2 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(30) })
    for (let s = 40; s <= 150; s += 10) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(s) })
      await ev(page, () => window.__skin.frame(1))
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await ev(page, () => window.__skin.frame(3))
    const H1 = (await ev(page, () => window.__skin.viewInfo())).H
    check(H1 < H0 * 0.8, `${label}: pinch zoom`, `H ${H0.toPrecision(3)} -> ${H1.toPrecision(3)}`)
    await shot(page, `${label}-02-pinch`)
    // double tap = fly to the point at H / 4
    await ev(page, () => window.__skin.preset('block'))
    await settle(page)
    await ev(page, () => window.__skin.freeze(false))
    const Hb = (await ev(page, () => window.__skin.viewInfo())).H
    // two taps 120 ms apart by input timestamp (SwiftShader frames are slower than the 300 ms window, so the
    // events carry explicit timestamps rather than relying on delivery time)
    const ts = Date.now() / 1000
    const touch = (type, dt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: cx, y: cy, id: 7 }], timestamp: ts + dt })
    await touch('touchStart', 0)
    await touch('touchEnd', 0.04)
    await touch('touchStart', 0.12)
    await touch('touchEnd', 0.16)
    await ev(page, () => window.__skin.frame(1))
    await settle(page)
    const Hd = (await ev(page, () => window.__skin.viewInfo())).H
    check(Math.abs(Hd - Hb / 4) < 0.1 * (Hb / 4), `${label}: double tap flies to the point at H / 4`, `H ${Hb.toPrecision(3)} -> ${Hd.toPrecision(3)}`)
    await shot(page, `${label}-03-doubletap`)
    // single tap = pick (WP5 turns it into label:select and opens the info card)
    await ev(page, () => window.__skin.freeze(false))
    await page.waitForTimeout(400)
    await page.touchscreen.tap(cx, cy + 60)
    await page.locator('#info-card[data-mode="structure"]').waitFor({ state: 'visible', timeout: 2500 }).catch(() => {})
    const pk = await ev(page, () => ({ p: window.__skin.lastPick(), card: (() => {
      const c = document.getElementById('info-card')
      return !!c && !c.hidden && c.offsetParent !== null && (c.textContent || '').trim().length > 0
    })(), labels: window.__skin.labelsRegistered() }))
    check(!!pk.p && Array.isArray(pk.p.point), `${label}: tap emits pick`, pk.p ? `${pk.p.layer} at ${pk.p.point.map((v) => v.toFixed(3)).join(',')}` : 'no pick')
    if (pk.labels === 0) warn(false, `${label}: tap opens an info card`, 'UI stub: no labels / info card yet')
    else check(pk.card, `${label}: tap opens an info card`)
    // Restore the same unobstructed viewport as at boot for the matrix.
    const sheet = page.locator('#sheet')
    for (let i = 0; i < 2 && await sheet.getAttribute('data-state') !== 'peek'; i++) {
      await page.locator('#sheet-grip').tap()
    }
    await page.evaluate(() => Promise.all(document.getElementById('sheet').getAnimations().map(a => a.finished)))
    const all = await ev(page, () => window.__skin.listScenarios())
    const one = ONLY?.[0] ?? all[0]
    await scenarioMatrix(page, label, [one])
  }
  w.flush('end')
  await context.close()
}

await browser.close()
await server.close()

// ---- report ----------------------------------------------------------------------------------------
const table = rows.map((r) => `| ${r.status} | ${r.name.replace(/\|/g, '/')} | ${r.detail.replace(/\|/g, '/')} |`).join('\n')
writeFileSync(join(outDir, 'smoke-report.md'), `| status | check | detail |\n|---|---|---|\n${table}\n`)
console.log(`\n${failures ? 'FAILED' : 'PASSED'}: ${rows.length - failures - warnings} passed, ${warnings} warnings, ${failures} failed in ${((Date.now() - t0) / 1000).toFixed(0)} s; screenshots in ${resolve(outDir)}`)
process.exit(failures ? 1 : 0)
