// Pose contact sheets for the POUR DECISIONS puppets.
//
//   node tools/pose-sheet.mjs [--p ding,yi,both] [--no-twoshot] [--face] [--q 1] [--out podcast/review]
//
// Runs its own Vite dev server on a free port (no dist/ needed), opens puppets.html?ui=0 in
// Chromium on the real GPU (Metal), and has the page render each pose into a labelled grid
// (window.__lab.sheet). Writes podcast/review/pose-sheet-<id>.jpg (full body at two-shot scale),
// pose-sheet-<id>-face.jpg with --face (close-ups), and pose-sheet-twoshot.jpg (1280×720 cells).

import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PKG = join(HERE, '..')

const argv = process.argv.slice(2)
const opt = (k, d) => {
  const i = argv.indexOf('--' + k)
  if (i < 0) return d
  const n = argv[i + 1]
  return n === undefined || n.startsWith('--') ? true : n
}
const REQ = String(opt('p', 'ding,yi,both')).split(',').filter(Boolean) // 'both' = the two-shot sheet
const IDS = REQ.filter((id) => id === 'ding' || id === 'yi' || id === 'yue')
const OUT = resolve(PKG, opt('out', 'podcast/review'))
const Q = opt('q', '1')
const FACE = !!opt('face', false)
const TWOSHOT = (REQ.includes('both') || !!opt('twoshot', false)) && !opt('no-twoshot', false)
mkdirSync(OUT, { recursive: true })

const EXTRAS = {
  ding: [
    ['earL +1 (splay)', { earL: 1 }],
    ['ears −1 (tip in)', { earL: -1, earR: -1 }],
    ['ears waggle', { earL: 1, earR: -1 }],
    ['legFL lift', { legFL: 1 }],
    ['legFR + legBL', { legFR: 1, legBL: 0.6 }],
    ['stomp (legBR)', { legBR: 1, leanX: 0.3 }],
  ],
  yue: [
    ['chop 0.5', { chop: 0.5 }],
    ['chop 1', { chop: 1 }],
    ['haftTwist +1', { haftTwist: 1 }],
    ['haftTwist −1', { haftTwist: -1 }],
    ['edgeGleam 0.3', { edgeGleam: 0.3 }],
    ['edgeGleam 0.5', { edgeGleam: 0.5 }],
    ['edgeGleam 0.8', { edgeGleam: 0.8 }],
    ['tassel +1', { tassel: 1 }],
    ['tassel −1', { tassel: -1 }],
    ['threat (gleam+chop .3)', { edgeGleam: 0.55, chop: 0.3, browTilt: 0.8, smile: 0.6 }],
  ],
  yi: [
    ['lid 0.5', { lid: 0.5 }],
    ['lid 1 (2nd mouth)', { lid: 1 }],
    ['lid 1 + glow', { lid: 1, glow: 1 }],
    ['lidTilt +1', { lidTilt: 1 }],
    ['lidTilt −1', { lidTilt: -1 }],
    ['lidHop', { lidHop: 1 }],
    ['knob +1', { knob: 1 }],
  ],
}

// the engine's 14 emotion presets (src/podcast/show/emotions.js), filtered to puppet channels
const ENGINE_ONLY = new Set(['jawGain', 'bounce', 'life', 'jitter', 'toPartner'])
function emotionItems(E) {
  return Object.entries(E).map(([k, p]) => ({ label: k, pose: Object.fromEntries(Object.entries(p).filter(([c]) => !ENGINE_ONLY.has(c))) }))
}
function yueItems(E) {
  return [
    ...emotionItems(E),
    ...[
      ['talk jaw 0.3', { jaw: 0.3 }], ['talk jaw 0.7', { jaw: 0.7 }], ['talk jaw 1', { jaw: 1 }],
      ['oo', { jaw: 0.45, mouthWide: -1 }], ['ee', { jaw: 0.3, mouthWide: 1 }],
      ['smile +1 (beam)', { smile: 1 }], ['smile −1 (strain)', { smile: -1 }], ['smile −1 + jaw .3', { smile: -1, jaw: 0.3 }],
      ['blink', { blinkL: 1, blinkR: 1 }], ['wink (L)', { blinkL: 1 }], ['squint', { eyeWide: -1 }], ['bugged', { eyeWide: 1 }],
      ['snout', { snout: 1 }], ['brows up', { browL: 1, browR: 1 }], ['angry brows', { browTilt: 1, browL: -0.5, browR: -0.5 }], ['sad brows', { browTilt: -1 }],
      ['gaze L (+X, scr. right)', { gazeX: 1 }], ['gaze R (−X)', { gazeX: -1 }], ['gaze up', { gazeY: 1 }], ['gaze down', { gazeY: -1 }],
      ['squash', { squash: -1 }], ['stretch', { squash: 1 }], ['hop (lift 1)', { lift: 1, squash: 0.3 }],
      ['leanX +1', { leanX: 1 }], ['leanZ +1 (bow)', { leanZ: 1 }], ['turn +1', { turn: 1 }], ['glow (jaw .6)', { glow: 1, jaw: 0.6 }],
    ].map(([label, pose]) => ({ label, pose })),
    ...EXTRAS.yue.map(([label, pose]) => ({ label, pose })),
  ]
}

function items(id, X) {
  return [
    ['rest', {}],
    ['talk jaw 0.3', { jaw: 0.3 }],
    ['talk jaw 0.7', { jaw: 0.7 }],
    ['talk jaw 1', { jaw: 1 }],
    ['oo', X.oo], ['ee', X.ee], ['smile', X.smile], ['frown', X.frown],
    ['angry', X.angry], ['sad', X.sad], ['surprised', X.surprised], ['skeptical', X.skeptical],
    ['smug', X.smug], ['blink', X.blink], ['wink (L)', X.wink], ['squint', { eyeWide: -1 }],
    ['bugged', { eyeWide: 1 }], ['snout', { snout: 1 }],
    ['gaze L (+X, scr. right)', { gazeX: 1 }], ['gaze R (−X)', { gazeX: -1 }], ['gaze up', { gazeY: 1 }], ['gaze down', { gazeY: -1 }],
    ['squash', { squash: -1 }], ['stretch', { squash: 1 }], ['hop (lift 1)', { lift: 1, squash: 0.3 }],
    ['leanX +1', { leanX: 1 }], ['leanX −1', { leanX: -1 }], ['leanZ +1 (bow)', { leanZ: 1 }], ['leanZ −1', { leanZ: -1 }],
    ['turn +1', { turn: 1 }], ['turn −1', { turn: -1 }], ['glow (jaw .6)', { glow: 1, jaw: 0.6 }],
    ...EXTRAS[id],
  ].map(([label, pose]) => ({ label, pose }))
}

// after a viewport change the stage resizes on the window 'resize' event: wait for it (else a sheet can race it)
async function settle(page) {
  await page.waitForFunction(() => window.__lab.stage.width === window.innerWidth && window.__lab.stage.height === window.innerHeight)
  await page.evaluate(() => window.__lab.frame())
}

// --brows: the opt-in brow gain (direction.style.brows) at off / recommended / over-the-top, per host, across the
// engine emotions — static poses, with the performance layer's emotion scaling (1 + 0.3 (G − 1)) applied as the show does
const BROW_LEVELS = [['off', 1], ['rec', 2.2], ['OTT', 2.8]] // single number n: DING n, YI 1 + 0.6 (n − 1) → rec ≈ DING 2.2 / YI 1.72
const BROW_EMOS = ['neutral', 'smug', 'angry', 'sad', 'surprised', 'skeptical', 'delighted', 'indignant', 'weary']
const browGainFor = (id, n) => (id === 'ding' ? n : 1 + 0.6 * (n - 1))
function browItems(id, E) {
  const out = []
  for (const emo of BROW_EMOS) {
    for (const [lab, n] of BROW_LEVELS) {
      const G = browGainFor(id, n), k = 1 + 0.3 * (G - 1)
      const pose = Object.fromEntries(Object.entries(E[emo]).filter(([c]) => !ENGINE_ONLY.has(c)).map(([c, v]) => [c, /^brow/.test(c) ? v * k : v]))
      if (G !== 1) pose.browGain = G
      out.push({ label: `${emo} · ${lab}${G !== 1 && id === 'yi' ? ` (yi ${G.toFixed(2)})` : ''}`, pose })
    }
  }
  return out
}

async function main() {
  const server = await createServer({ root: PKG, configFile: join(PKG, 'vite.config.js'), logLevel: 'error', server: { port: 0, host: '127.0.0.1', strictPort: false, hmr: false } })
  await server.listen()
  const addr = server.httpServer.address()
  const base = `http://127.0.0.1:${addr.port}`
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  const errors = []
  const open = async (p, w, h) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
    page.setDefaultTimeout(300000)
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto(`${base}/puppets.html?ui=0&p=${p}&q=${Q}`)
    await page.waitForFunction(() => ['1', 'error'].includes(document.documentElement.dataset.ready))
    if ((await page.evaluate(() => document.documentElement.dataset.ready)) !== '1') throw new Error('lab failed:\n' + errors.join('\n'))
    return page
  }
  const save = async (page, file, list, o) => {
    const url = await page.evaluate(([l, o2]) => window.__lab.sheet(l, o2), [list, o])
    writeFileSync(join(OUT, file), Buffer.from(url.split(',')[1], 'base64'))
    console.log('wrote', join(OUT, file))
  }
  try {
    if (opt('brows', false)) {
      mkdirSync(join(OUT, 'puppets/brows'), { recursive: true })
      for (const id of ['ding', 'yi']) {
        const page = await open(id, 300, 340)
        const E = await page.evaluate(() => import('/src/podcast/show/emotions.js').then((m) => m.EMOTIONS))
        const list = browItems(id, E)
        await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 5, fov: 28, fit: 1.32 }))
        await save(page, `puppets/brows/brows-${id}-twoshot-scale.jpg`, list, { cols: 3, title: `${id.toUpperCase()} brows — off / recommended (2.2) / over-the-top (2.8), two-shot scale` })
        await page.setViewportSize({ width: 420, height: 300 })
        await settle(page)
        await page.evaluate(() => window.__lab.view('face'))
        await save(page, `puppets/brows/brows-${id}-closeup.jpg`, list, { cols: 3, title: `${id.toUpperCase()} brows — close-up` })
        await page.close()
      }
      return
    }
    for (const id of IDS) {
      const t0 = Date.now()
      const page = await open(id, 300, 340)
      const stats = await page.evaluate(() => ({ build: window.__lab.buildMs, info: Object.fromEntries(Object.entries(window.__lab.puppets).map(([k, p]) => [k, p.info])) }))
      console.log(id, 'built in', stats.build, 'ms', JSON.stringify(stats.info[id]))
      const X = await page.evaluate(() => import('/src/podcast/puppets/expressions.js').then((m) => m.EXPRESSIONS))
      const E = id === 'yue' ? await page.evaluate(() => import('/src/podcast/show/emotions.js').then((m) => m.EMOTIONS)) : null
      const list = id === 'yue' ? yueItems(E) : items(id, X)
      const dir = id === 'yue' ? 'puppets/yue/' : ''
      if (dir) mkdirSync(join(OUT, dir), { recursive: true })
      await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 5, fov: 28, fit: 1.32 }))
      await save(page, `${dir}pose-sheet-${id}.jpg`, list, { cols: 8, title: `${id.toUpperCase()} — full body at two-shot scale (300×340 cells)` })
      if (FACE) {
        await page.setViewportSize({ width: 420, height: 300 }) // (no settle here: these sheets were already deterministic, and stay byte-identical)
        await page.evaluate(() => window.__lab.view('face'))
        await save(page, `${dir}pose-sheet-${id}-face.jpg`, list.filter((it) => !/^(squash|stretch|hop|lean|turn|ear|leg|stomp|lid|knob|haftTwist|tassel)/.test(it.label)), { cols: 6, title: `${id.toUpperCase()} — face close-ups` })
      }
      if (id === 'yue') {
        // the verdict chop from a low, close three-quarter camera (where the pole shows most): 0 → 1 → 0.8 → 0
        await page.setViewportSize({ width: 420, height: 520 })
        await settle(page)
        const target = await page.evaluate(() => { const I = window.__lab.puppets.yue.info; return [0, I.eyeLine - 260, 0] })
        const v = { azimuth: 38, elevation: -9, fov: 30, fit: 0.62, target }
        const strip = [0, 0.45, 1, 0.8, 0.95, 0.3].map((c, k) => ({ label: `chop ${c}` + (k === 3 ? ' (bounce)' : ''), pose: { chop: c, smile: 0.25, browTilt: 0.6 * c }, view: v }))
        await save(page, `${dir}pose-sheet-yue-chop-strip.jpg`, strip, { cols: 6, title: 'AXE — the verdict chop, low three-quarter (pole behind, bracket, haft collars)' })
        await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 5, fov: 28, fit: 1.32 }))
      }
      if (id === 'yi') {
        // the lid as a second mouth, in the range speech uses, from the front, ±25° yaw and a high camera
        await page.setViewportSize({ width: 420, height: 440 })
        await settle(page)
        const views = [['front', 0, 5], ['yaw +25', 25, 6], ['yaw −25', -25, 6], ['high', 0, 28]]
        const lidItems = []
        for (const lid of [0.2, 0.5, 1]) for (const [vn, az, el] of views) lidItems.push({ label: `lid ${lid} · ${vn}`, pose: { lid, jaw: 0.3 }, view: { azimuth: az, elevation: el, fov: 28, fit: 1.2 } })
        await save(page, 'pose-sheet-yi-lid.jpg', lidItems, { cols: 4, title: 'YI — lid open (jaw 0.3) from four cameras' })
        await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 5, fov: 28, fit: 1.32 }))
      }
      const bench = await page.evaluate(() => window.__lab.bench({ n: 300, frames: 40 }))
      console.log(id, 'bench', JSON.stringify(bench), `(${Date.now() - t0} ms total)`)
      await page.close()
    }
    if (REQ.includes('all')) {
      // three on stage, 1280×720: does the AXE's grin / mouth read at this distance?
      const page = await open('all', 1280, 720)
      const E = await page.evaluate(() => import('/src/podcast/show/emotions.js').then((m) => m.EMOTIONS))
      const strip = (p) => Object.fromEntries(Object.entries(p).filter(([c]) => !ENGINE_ONLY.has(c)))
      await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 4, fov: 30, fit: 1.12 }))
      const shots = [
        ['rest', {}, {}, {}],
        ['AXE talks (jaw .7), grinning · DING indignant', strip(E.indignant), { jaw: 0.7, gazeX: -0.6 }, strip(E.surprised)],
        ['AXE beams · DING sad · YI skeptical', strip(E.sad), { smile: 1, eyeWide: -0.3, browL: 0.4, browR: 0.4 }, strip(E.skeptical)],
        ['AXE strains (smile −1), jaw .3 · YI gleeful', { gazeX: 1 }, { smile: -1, jaw: 0.3, browTilt: -0.6 }, strip(E.gleeful)],
        ['AXE chops · edge gleam', strip(E.panicked), { chop: 0.8, edgeGleam: 0.5, browTilt: 0.8, smile: 0.5 }, { lid: 0.4, jaw: 0.5, gazeX: -1 }],
        ['AXE blink · gaze at DING', { jaw: 0.5 }, { blinkL: 1, blinkR: 1, haftTwist: -0.4 }, { gazeX: -1 }],
      ].map(([label, d, a, y]) => ({ label, poses: { ding: d, yue: a, yi: y } }))
      mkdirSync(join(OUT, 'puppets/yue'), { recursive: true })
      await save(page, 'puppets/yue/pose-sheet-threeshot.jpg', shots, { cols: 2, title: 'Three on stage, 1280×720 (lab staging)' })
      console.log('threeshot bench', JSON.stringify(await page.evaluate(() => window.__lab.bench({ n: 100, frames: 40 }))))
      await page.close()
    }
    if (TWOSHOT) {
      const page = await open('both', 1280, 720)
      const X = await page.evaluate(() => import('/src/podcast/puppets/expressions.js').then((m) => m.EXPRESSIONS))
      await page.evaluate(() => window.__lab.view({ azimuth: 0, elevation: 4, fov: 30, fit: 1.3 }))
      const shots = [
        ['rest', {}, {}],
        ['DING angry, talking · YI skeptical', { ...X.angry, jaw: 0.75 }, X.skeptical],
        ['DING smug · YI surprised', X.smug, X.surprised],
        ['DING sad · YI talking, lid up', X.sad, { jaw: 0.6, lid: 0.7, smile: 0.4, gazeX: -1 }],
        ['DING laughs (glow) · YI winks', { jaw: 0.9, smile: 1, eyeWide: -0.6, glow: 0.8, lift: 0.3 }, X.wink],
        ['DING looks at YI · YI looks back', { gazeX: 1, turn: 0.4, browL: 0.4 }, { gazeX: -1, turn: -0.4, jaw: 0.3 }],
      ].map(([label, d, y]) => ({ label, poses: { ding: d, yi: y } }))
      await save(page, 'pose-sheet-twoshot.jpg', shots, { cols: 2, title: 'Two-shot, 1280×720' })
      const bench = await page.evaluate(() => window.__lab.bench({ n: 100, frames: 40 }))
      console.log('twoshot bench', JSON.stringify(bench))
      await page.close()
    }
  } finally {
    if (errors.length) console.log('page messages:\n  ' + [...new Set(errors)].slice(0, 20).join('\n  '))
    await browser.close()
    await server.close()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
