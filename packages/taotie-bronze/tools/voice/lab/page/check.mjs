#!/usr/bin/env node
// Drive the built audition page in headless Chromium and take screenshots.
//   node tools/voice/lab/page/check.mjs [url] [shots-dir]
// Default url: http://127.0.0.1:4317/ (a static server over podcast/review/voices/; start one yourself);
// a file path also works. Screenshots: podcast/review/voices/_shots/*.jpg
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PKG = path.resolve(HERE, '../../../..')
const require = createRequire(path.resolve(PKG, '../../package.json'))
const { chromium } = require('playwright')
let url = process.argv[2] || 'http://127.0.0.1:4317/'
if (!/^(https?|file):/.test(url)) url = pathToFileURL(path.resolve(url)).href
const SHOTS = path.resolve(process.argv[3] || path.join(PKG, 'podcast/review/voices/_shots'))
fs.mkdirSync(SHOTS, { recursive: true })
const results = []
const ok = (name, cond, extra = '') => { results.push([cond ? 'PASS' : 'FAIL', name]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await chromium.launch({ channel: 'chromium', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
const page = await ctx.newPage()
const errors = [], audioResp = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('response', (r) => { if (/\.wav(\?|$)/.test(r.url())) audioResp.push([r.status(), r.url()]); if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
await page.goto(url)
await page.evaluate(() => { try { localStorage.clear() } catch (e) {} })
await page.goto(url.split('#')[0])
await page.waitForSelector('table.voices')
const D = await page.evaluate(() => ({ voices: __bakeoff.D.voices.map((v) => ({ id: v.id, char: v.char, takes: v.takes, f0: v.stats.f0, intel: v.stats.intel, group: v.group, accent: !!v.accent })) }))
const shot = (name, opts = {}) => page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 82, ...opts })
const st = () => page.evaluate(() => { const p = __bakeoff.player; return { cur: __bakeoff.cur, seq: __bakeoff.SEQ, i: p ? +p.dataset.i : null, paused: p ? p.paused : true, dur: p ? p.duration : 0, t: p ? p.currentTime : 0, vis: __bakeoff.visible.length } })

// --- 1. each character lists its voices
for (const c of ['ding', 'yi', 'dialogue']) {
  await page.click(`.char[data-char="${c}"]`)
  const n = await page.locator('tr.v').count()
  const want = D.voices.filter((v) => v.char === c).length  // main + accent rows (accent group shown by default)
  ok(`${c}: lists its ${want} voices`, n === want && n > 0, `${n} rows`)
}

// --- default sort = intelligibility desc (within each group)
await page.click('.char[data-char="ding"]')
const ids = await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))
const tts = ids.filter((id) => D.voices.find((v) => v.id === id).group === 'tts').map((id) => D.voices.find((v) => v.id === id).intel).filter((x) => x != null)
ok('default sort: intelligibility descending', tts.every((x, i) => i === 0 || tts[i - 1] >= x), tts.join(' '))
await shot('desktop-ding-table')

// --- 2. selecting a voice lists exactly its takes
const pickV = D.voices.filter((v) => v.char === 'ding' && v.group === 'tts').sort((a, b) => b.takes.length - a.takes.length)[0]
await page.click(`tr.v[data-v="${pickV.id}"] .vl`)
await sleep(300)
const shown = await page.$$eval('.tk', (els) => els.map((e) => +e.dataset.i))
ok(`select ${pickV.id}: lists its ${pickV.takes.length} takes`, shown.length === pickV.takes.length && shown.every((i) => pickV.takes.includes(i)), `${shown.length}`)
ok('selection in URL hash', (await page.evaluate(() => location.hash)) === `#ding/${pickV.id}`)
ok('selected row highlighted', (await page.locator(`tr.v.on[data-v="${pickV.id}"]`).count()) === 1)

// --- selecting a voice brings its samples to the top; breadcrumb + prev/next voice
const s3top = () => page.evaluate(() => document.getElementById('s3').getBoundingClientRect().top)
const crumbOn = () => page.evaluate(() => document.getElementById('crumb').classList.contains('on'))
const curVoice = () => page.evaluate(() => __bakeoff.U.voice[__bakeoff.U.char])
const order = () => page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))
await sleep(1000)
let top = await s3top()
ok('click on a row scrolls samples to the top', top >= 0 && top < 90, `s3 top ${Math.round(top)}`)
ok('breadcrumb shows once past the table', await crumbOn())
ok('breadcrumb names character › voice', /DING\s*›\s*\S/.test(await page.locator('#crumb .cw').textContent()))
const ord = await order()
await page.keyboard.press(']'); await sleep(900)
let nv = await curVoice()
ok('] selects the next voice in table order', nv === ord[ord.indexOf(pickV.id) + 1], nv)
top = await s3top()
ok('...and lands on its samples', top >= 0 && top < 90 && (await page.locator('.tk').count()) === D.voices.find((v) => v.id === nv).takes.length, `s3 top ${Math.round(top)}`)
await page.click('#crumb [data-act="vprev"]'); await sleep(900)
ok('breadcrumb ‹ goes back to the previous voice', (await curVoice()) === pickV.id)
await page.click('#crumb [data-act="vnext"]'); await sleep(900)
ok('breadcrumb › goes to the next voice', (await curVoice()) === nv)
await page.keyboard.press('['); await sleep(900)
ok('[ selects the previous voice', (await curVoice()) === pickV.id)
await page.click('#crumb [data-act="tovoices"]'); await sleep(900)
const vtTop = await page.evaluate(() => document.getElementById('vt').getBoundingClientRect().top)
ok('"change voice" scrolls back to the table', vtTop >= 0 && vtTop < 200 && !(await crumbOn()), `table top ${Math.round(vtTop)}`)
await page.press(`tr.v[data-v="${ord[0]}"]`, 'Enter'); await sleep(900)
ok('Enter on a focused row selects it and scrolls', (await curVoice()) === ord[0] && (await s3top()) < 90)
await page.click(`tr.v[data-v="${pickV.id}"] .vl`).catch(async () => { await page.evaluate(() => window.scrollTo(0, 0)); await page.click(`tr.v[data-v="${pickV.id}"] .vl`) })
await sleep(900)
// deep link with a voice lands on the samples; character-only hash stays at the top
const p2 = await ctx.newPage()
await p2.goto(url.split('#')[0] + '#ding/' + pickV.id); await sleep(500)
const dl0 = await p2.evaluate(() => document.getElementById('s3').getBoundingClientRect().top)
ok('deep link naming a voice opens at its samples', dl0 >= 0 && dl0 < 90, `s3 top ${Math.round(dl0)}`)
await p2.close()
const p3 = await ctx.newPage()
await p3.goto(url.split('#')[0] + '#yi'); await sleep(400)
ok('character-only link stays at the top', (await p3.evaluate(() => window.scrollY)) === 0)
await p3.close()
await page.evaluate(() => window.scrollTo(0, 0))

// --- row previews in the voice table
{
  const B = () => page.evaluate(() => { const b = __bakeoff, p = b.player, l = b.last; return { kind: l && l.kind, vid: l && l.vid, file: l ? b.D.takes[l.i].file : null, line: l ? b.D.takes[l.i].line : null, playing: p ? !p.paused : false, dur: p ? p.duration : 0, sel: b.U.voice.ding, hash: location.hash, y: window.scrollY, pseq: b.PSEQ, mode: b.mode } })
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  // fixed starting line
  await page.click('.lc[data-cmp="d1"]'); await sleep(100)
  const enabled = await page.$$eval('tr.v', (r) => r.filter((x) => !x.querySelector('.rp.off')).map((x) => x.dataset.v))
  const r0 = enabled.find((id) => id !== pickV.id), r1 = enabled.find((id) => id !== pickV.id && id !== r0)
  const b0 = await B()
  await page.click(`tr.v[data-v="${r0}"] .rp`); await sleep(900)
  let b = await B()
  ok('row ▶ plays a take of that voice', b.kind === 'row' && b.vid === r0 && b.playing && b.dur > 0 && b.line === 'd1', `${b.file}`)
  ok('row ▶ does not select the row, change the hash or scroll', b.sel === b0.sel && b.hash === b0.hash && Math.abs(b.y - b0.y) < 4, `y ${b0.y}->${b.y}`)
  ok('playing row highlighted (distinct from selected)', (await page.locator(`tr.v.pv[data-v="${r0}"]`).count()) === 1 && (await page.locator('tr.v.pv').count()) === 1)
  ok('dock shows the row preview', /row preview · line d1/.test(await page.locator('#dock .dwho').textContent()))
  await page.click(`tr.v[data-v="${r0}"] .rp`); await sleep(200)
  ok('clicking it again pauses', !(await B()).playing)
  await page.click(`tr.v[data-v="${r0}"] .rp`); await sleep(300)
  await page.click(`tr.v[data-v="${r1}"] .rp`); await sleep(600)
  b = await B()
  ok("another row's ▶ switches immediately", b.vid === r1 && b.playing && (await page.locator('tr.v.pv').count()) === 1)
  // compare line changes the file
  const f1 = b.file
  await page.click('.lc[data-cmp="d4"]'); await sleep(700)
  b = await B()
  ok('changing the compare line changes the file played', b.line === 'd4' && b.file !== f1 && b.vid === r1, `${f1} -> ${b.file}`)
  // a voice with no take of a line is disabled, never substituted
  const gap = await page.evaluate(() => { const b = __bakeoff; for (const v of b.D.voices.filter((x) => x.char === 'ding')) for (const l of b.D.lines.filter((x) => x.char === 'ding')) if (b.previewOf(v.id, l.id).i == null) return { v: v.id, l: l.id }; return null })
  if (gap) {
    await page.click(`.lc[data-cmp="${gap.l}"]`); await sleep(150)
    const off = page.locator(`tr.v[data-v="${gap.v}"] .rp`)
    const lastBefore = (await B()).file
    ok(`row without a take of ${gap.l} is disabled`, (await off.getAttribute('aria-disabled')) === 'true' && /no take of/.test(await off.getAttribute('title')), gap.v)
    await off.click({ force: true }); await sleep(300)
    b = await B()
    ok('...and clicking it plays nothing else and selects nothing', b.file === lastBefore && b.sel === b0.sel)
  } else ok('some row lacks a line (to test disabling)', false, 'every voice has every line')
  // ↓ advances and plays (keyboard is the table's after a row play)
  await page.click('.lc[data-cmp="d1"]'); await sleep(100)
  const order = await page.$$eval('tr.v', (r) => r.filter((x) => !x.querySelector('.rp.off')).map((x) => x.dataset.v))
  await page.click(`tr.v[data-v="${order[0]}"] .rp`); await sleep(400)
  await page.keyboard.press('ArrowDown'); await sleep(600)
  b = await B()
  ok('↓ moves to the next row and plays it', b.vid === order[1] && b.playing && b.mode === 'table', b.vid)
  await page.keyboard.press('ArrowUp'); await sleep(500)
  ok('↑ moves back', (await B()).vid === order[0])
  // play down the table
  await page.evaluate(() => { const p = __bakeoff.player; p.defaultPlaybackRate = 4; p.playbackRate = 4; p.addEventListener('loadstart', () => { p.playbackRate = 4 }) })
  await page.keyboard.press('Escape')
  await page.click('thead [data-act="playdown"]')
  const t0 = Date.now(); let moved = 0
  while (Date.now() - t0 < 20000) { b = await B(); moved = order.indexOf(b.vid); if (moved >= 2) break; await sleep(250) }
  ok('play down the table advances row by row', moved >= 2 && b.pseq, `reached row ${moved}`)
  await page.keyboard.press('Escape'); await sleep(150)
  ok('Esc stops it', !(await B()).pseq && !(await B()).playing)
  // sample take stops a row preview, and vice versa
  await page.click(`tr.v[data-v="${order[0]}"] .rp`); await sleep(400)
  await page.click(`tr.v[data-v="${pickV.id}"] .vl`); await sleep(1000)
  await page.locator('.tk .pb').first().click(); await sleep(500)
  b = await B()
  ok('starting a sample take stops the row preview', b.kind === 'take' && b.playing && (await page.locator('tr.v.pv').count()) === 0)
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
  await page.click(`tr.v[data-v="${order[1]}"] .rp`); await sleep(500)
  b = await B()
  ok('starting a row preview stops the sample take', b.kind === 'row' && b.playing && (await page.locator('.tk.playing').count()) === 0)
  await page.keyboard.press('Escape')
  await page.evaluate(() => { const p = __bakeoff.player; p.defaultPlaybackRate = 1; p.playbackRate = 1 })
  await page.click('.lc[data-cmp="d1"]')
  await shot('desktop-row-preview')
  await page.click(`tr.v[data-v="${pickV.id}"] .vl`); await sleep(900)
}

// --- 3. a take's audio really loads and plays
await page.locator('.tk .pb').first().click()
await sleep(1200)
let s = await st()
ok('take audio loads (duration > 0) and plays', s.dur > 0 && (s.t > 0 || !s.paused), JSON.stringify(s))
ok('audio served with HTTP 200', audioResp.length > 0 && audioResp.every(([c]) => c === 200 || c === 206), audioResp.slice(0, 2).map((x) => x[0]).join(','))
ok('playing take highlighted', (await page.locator('.tk.playing').count()) === 1)
await page.keyboard.press('Space'); await sleep(150)
ok('space pauses', (await st()).paused)
await page.keyboard.press('j'); await sleep(400)
const s2 = await st()
ok('j moves to next take and plays', s2.cur === shown[1] && !s2.paused)
await page.keyboard.press('k'); await sleep(300)
ok('k moves back', (await st()).cur === shown[0])
await page.keyboard.press('Escape')
await shot('desktop-ding-voice', { fullPage: false })

// --- play all advances
await page.evaluate(() => { const p = __bakeoff.player; p.defaultPlaybackRate = 4; p.playbackRate = 4; p.addEventListener('loadstart', () => { p.playbackRate = 4 }) })
await page.click('[data-act="playall"]')
const startCur = (await st()).cur
let adv = 0
const t0 = Date.now()
while (Date.now() - t0 < 15000) { const q = await st(); adv = shown.indexOf(q.cur) - shown.indexOf(startCur); if (adv >= 2) break; await sleep(250) }
ok('play all advances through the takes', adv >= 2, `advanced ${adv}`)
await shot('desktop-play-all')
await page.click('[data-act="stop"]')
ok('stop ends play-all', !(await st()).seq)

// --- rating persists
await page.locator('.tk').nth(2).locator('[data-act="play"]').click(); await sleep(200)
await page.keyboard.press('Escape')
await page.keyboard.press('4'); await page.keyboard.press('s')
const k2 = await page.evaluate(() => __bakeoff.D.takes[__bakeoff.cur].k)
await page.reload(); await page.waitForSelector('.tk')
const rr = await page.evaluate((k) => __bakeoff.R.takes[k], k2)
ok('rating + shortlist persist across reload', rr && rr.score === 4 && rr.star, JSON.stringify(rr))
ok('hash restores the voice after reload', (await page.locator(`tr.v.on[data-v="${pickV.id}"]`).count()) === 1)
ok('"Your rating" column appears once rated', (await page.locator('th[data-sort="mine"]').count()) === 1)

// --- sort works
await page.click('th[data-sort="f0"]'); await sleep(100)
const f0s = async () => (await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))).map((id) => D.voices.find((v) => v.id === id)).filter((v) => v.group === 'tts').map((v) => v.f0).filter((x) => x != null)
let a = await f0s()
ok('sort by pitch (descending)', a.every((x, i) => i === 0 || a[i - 1] >= x), a.join(' '))
await page.click('th[data-sort="f0"]'); await sleep(100)
a = await f0s()
ok('sort by pitch again (ascending)', a.every((x, i) => i === 0 || a[i - 1] <= x), a.join(' '))
await page.click('th[data-sort="intel"]')

// --- filters
const before = await page.locator('.tk').count()
const chips = page.locator('.tools .vc')
if (await chips.count()) {
  await chips.first().click(); await sleep(100)
  const after = await page.locator('.tk').count()
  ok('variant chip hides those takes', after < before, `${before} -> ${after}`)
  await page.locator('.tools .vc').first().click()
}
await page.locator('input[data-f="picks"]').check(); await sleep(100)
const pk = await page.locator('.tk').count()
ok('lab picks only', pk > 0 && pk < before && (await page.locator('.tk .mk.pick').count()) === pk, `${pk}`)
await page.locator('input[data-f="picks"]').uncheck()

// --- deep link to another character/voice
const yv = D.voices.find((v) => v.char === 'yi' && v.group === 'bronze') || D.voices.find((v) => v.char === 'yi')
await page.goto(url.split('#')[0] + '#yi/' + yv.id); await sleep(300)
ok('deep link selects character + voice', (await page.locator('.char.on[data-char="yi"]').count()) === 1 && (await page.locator(`tr.v.on[data-v="${yv.id}"]`).count()) === 1 && (await page.locator('.tk').count()) === yv.takes.length)
await shot('desktop-yi-voice')

// --- export
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="export"]')])
const out = path.join(SHOTS, 'ratings-export-test.json')
await dl.saveAs(out)
const ex = JSON.parse(fs.readFileSync(out, 'utf8')); fs.rmSync(out)
ok('export JSON (same shape + per-voice summary)', ex.kind === 'pour-decisions-voice-bakeoff-ratings' && ex.models.some((m) => m.scored) && ex.voices_by_character.length === 1)

// --- header play button: starts/stops the run, never sorts
{
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  const sort0 = await page.evaluate(() => JSON.stringify(__bakeoff.U.sort))
  const ord0 = await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v).join())
  await page.click('thead [data-act="playdown"]'); await sleep(500)
  const st1 = await page.evaluate(() => ({ p: __bakeoff.PSEQ, s: JSON.stringify(__bakeoff.U.sort), playing: !__bakeoff.player.paused }))
  ok('header ▶ starts playing down the table', st1.p && st1.playing)
  ok('...without changing the sort', st1.s === sort0 && (await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v).join())) === ord0)
  ok('...and turns into a stop button', (await page.getAttribute('thead [data-act="playdown"]', 'aria-label')) === 'Stop playing down the table')
  ok('compare strip has no play button any more', (await page.locator('.cmp [data-act="playdown"]').count()) === 0)
  await page.click('thead [data-act="playdown"]'); await sleep(200)
  ok('clicking it again stops', !(await page.evaluate(() => __bakeoff.PSEQ)) && (await page.evaluate(() => __bakeoff.player.paused)))
}

// --- what is on the page: no bronze, no fx takes, excluded voices gone, counts add up
{
  const info = await page.evaluate(() => {
    const D = __bakeoff.D
    const head = document.querySelector('.top .sub').textContent
    const main = D.voices.filter((v) => !v.accent)
    const perChar = Object.keys(D.chars).map((c) => [c, main.filter((v) => v.char === c).length, main.filter((v) => v.char === c).reduce((a, v) => a + v.takes.length, 0)])
    const chipCounts = [...document.querySelectorAll('.char')].map((b) => +(/(\d+) voices/.exec(b.textContent) || [])[1])
    const mainTakes = D.takes.filter((t) => !t.accent).length
    return {
      head, nv: main.length, nt: mainTakes, perChar, chipCounts,
      bronze: D.voices.filter((v) => v.group === 'bronze').length + D.takes.filter((t) => t.model === 'bronze-synth').length,
      fx: D.takes.filter((t) => (t.settings && t.settings.fx === true) || /show-fx|bronze/i.test(t.chip + ' ' + t.file)).length,
      keys: D.voices.map((v) => v.key), hidden: D.hidden.length,
      grp: [...document.querySelectorAll('tr.grp')].filter((r) => /bronze/i.test(r.textContent) && !r.classList.contains('zhg')).length,
    }
  })
  ok('default build: no bronze group or bronze takes', info.bronze === 0 && info.grp === 0)
  ok('default build: no show-FX takes', info.fx === 0)
  ok('DING: Orpheus zac and leo are gone', !info.keys.includes('ding|orpheus||zac') && !info.keys.includes('ding|orpheus||leo'))
  ok('Dialogue: Orpheus leo + leah is gone', !info.keys.includes('dialogue|orpheus||leo+leah'))
  ok('YI: Orpheus leah and mia stay', info.keys.includes('yi|orpheus||leah') && info.keys.includes('yi|orpheus||mia'))
  const sumV = info.perChar.reduce((a, x) => a + x[1], 0), sumT = info.perChar.reduce((a, x) => a + x[2], 0)
  ok('counts add up (header, character tabs, voices, takes)', sumV === info.nv && sumT === info.nt && info.head.includes(`${info.nv} voices`) && info.head.includes(`${info.nt} takes`) && info.chipCounts.join() === info.perChar.map((x) => x[1]).join(), `${info.perChar.map((x) => x.join(':')).join(' ')} = ${info.nv} voices / ${info.nt} takes; ${info.hidden} hidden`)
  const nb = await page.locator('.notes').textContent()
  ok('footnote says bronze is hidden for now', /Bronze processing is applied after a voice is chosen and is hidden for now/.test(nb))
  // --with-bronze brings the group and the fx takes back (built to a scratch file, the served page is untouched)
  const alt = path.join(PKG, '.work/page/with-bronze.html')
  execFileSync(process.execPath, [path.join(HERE, 'build.mjs'), '--with-bronze', '--out', alt], { stdio: 'ignore' })
  const p4 = await ctx.newPage()
  await p4.goto(pathToFileURL(alt).href + '#ding')
  const wb = await p4.evaluate(() => { const D = __bakeoff.D; return { bronze: D.voices.filter((v) => v.group === 'bronze').length, fx: D.takes.filter((t) => /show-fx/.test(t.file)).length, grp: document.querySelectorAll('tr.grp').length, nt: D.takes.length } })
  await p4.close()
  ok('--with-bronze restores the bronze group and the show-FX takes', wb.bronze > 0 && wb.fx === 14 && wb.grp > 0, JSON.stringify(wb))
}

// --- Mandarin-accent experiments
{
  await page.goto(url.split('#')[0] + '#ding'); await page.waitForSelector('tr.v'); await sleep(600)
  const A = await page.evaluate(() => {
    const D = __bakeoff.D
    const by = (c, acc) => D.voices.filter((v) => v.char === c && !!v.accent === acc)
    return {
      // main voices/takes as they were before any accent samples existed (30 voices / 231 takes: 11/87, 13/124, 6/20)
      main: ['ding', 'yi', 'dialogue'].map((c) => [by(c, false).length, by(c, false).reduce((a, v) => a + v.takes.length, 0)]),
      acc: Object.fromEntries(['ding', 'yi', 'dialogue'].map((c) => [c, by(c, true).length])),
      accT: D.takes.filter((t) => t.accent).length,
      sumAccT: D.voices.filter((v) => v.accent).reduce((a, v) => a + v.takes.length, 0),
      head: document.querySelector('.top .sub').textContent,
      names: D.takes.filter((t) => t.method === 'zh-names' && t.names).map((t) => ({ f: t.model + '/' + t.file, wer: t.wer, n: (t.ops || []).filter((o) => Array.isArray(o) && o[0] === 'n').length })),
      pair: D.voices.filter((v) => v.pair).map((v) => [v.id, v.pair]),
      methods: [...new Set(D.voices.filter((v) => v.accent).map((v) => v.method))],
    }
  })
  ok('main voices and takes unchanged by the accent samples', JSON.stringify(A.main) === JSON.stringify([[11, 87], [13, 124], [6, 20]]), JSON.stringify(A.main))
  ok('accent rows account for every accent take', A.accT === A.sumAccT && A.accT > 0, `${A.accT} takes in ${A.acc.ding + A.acc.yi + A.acc.dialogue} rows`)
  ok('header shows both counts', A.head.includes('30 voices + ' + (A.acc.ding + A.acc.yi + A.acc.dialogue) + ' accent experiments') && A.head.includes('231 takes + ' + A.accT + ' accent takes'), A.head.trim().slice(0, 90))
  for (const c of ['ding', 'yi', 'dialogue']) {
    await page.click(`.char[data-char="${c}"]`); await sleep(150)
    const g = await page.locator('tr.grp.zhg').count(), n = await page.locator('tr.v.zh').count()
    const tab = await page.locator(`.char[data-char="${c}"]`).textContent()
    ok(`${c}: accent group present with ${A.acc[c]} rows`, g === 1 && n === A.acc[c] && tab.includes(`+ ${A.acc[c]} accent`), `${n} rows`)
  }
  // method filter
  await page.click('.char[data-char="ding"]'); await sleep(150)
  const mchips = page.locator('tr.zhg [data-zhm]')
  const m0 = await mchips.first().getAttribute('data-zhm')
  const nBefore = await page.locator('tr.v.zh').count()
  const nOfM = await page.evaluate((m) => __bakeoff.D.voices.filter((v) => v.char === 'ding' && v.method === m).length, m0)
  await mchips.first().click(); await sleep(150)
  ok(`method chip hides "${m0}" rows`, (await page.locator('tr.v.zh').count()) === nBefore - nOfM && (await page.locator('tr.zhg [data-zhm].off').count()) === 1)
  await page.locator('tr.zhg [data-zhm]').first().click(); await sleep(150)
  ok('...and brings them back', (await page.locator('tr.v.zh').count()) === nBefore)
  // show/hide toggle persists
  await page.uncheck('input[data-f="accent"]'); await sleep(150)
  ok('toggle hides the accent group', (await page.locator('tr.v.zh').count()) === 0 && (await page.locator('tr.grp.zhg').count()) === 0 && (await page.locator('tr.v').count()) === 11)
  await page.reload(); await page.waitForSelector('tr.v')
  ok('toggle is remembered across reload', (await page.locator('tr.v.zh').count()) === 0 && !(await page.isChecked('input[data-f="accent"]')))
  await page.check('input[data-f="accent"]'); await sleep(150)
  // failed experiments sort last, whatever the sort
  await page.click('.char[data-char="yi"]'); await sleep(150)
  const failedLast = async () => page.$$eval('tr.v.zh', (r) => { const f = r.map((x) => x.classList.contains('failed')); const first = f.indexOf(true); return { any: first >= 0, last: first < 0 || f.slice(first).every(Boolean) } })
  let fl = await failedLast()
  ok('YI: a failed experiment is marked and sorted last', fl.any && fl.last && (await page.locator('tr.v.zh.failed .bd.bad').count()) >= 1)
  await page.click('th[data-sort="intel"]'); await sleep(100)
  fl = await failedLast()
  ok('...still last when sorting by intelligibility ascending', fl.last)
  await page.click('th[data-sort="intel"]')
  // intelligibility colouring is relaxed in the group
  const redRows = await page.$$eval('tr.v.zh', (r) => r.filter((x) => x.querySelector('.ibar.lo')).map((x) => +x.querySelector('.intel b').textContent))
  ok('accent rows are red only below 70', redRows.every((x) => x < 70), redRows.join(' '))
  // "names in Mandarin" takes score sensibly
  const fishLewis = A.names.find((x) => x.f === 'fish-s2/d1__zh-names-lewis__t1.wav')
  ok('names takes: Mandarin names fill their slots (fish d1 names-lewis WER 0, 3 name slots)', fishLewis && fishLewis.wer === 0 && fishLewis.n === 3, JSON.stringify(fishLewis))
  ok('names takes: real errors still count (fish y4 "Dejo, Daling")', (A.names.find((x) => x.f === 'fish-s2/y4__zh-s2a-names__t1.wav') || {}).wer > 0)
  // lab playlist
  const lp = page.locator('tr.zhg [data-act="labpl"]').first()
  await page.locator('tr.zhg details.zhn').first().locator('summary').click()
  await lp.click(); await sleep(700)
  let pl = await page.evaluate(() => { const P = __bakeoff.PL; return P && { n: P.items.length, playing: !__bakeoff.player.paused } })
  ok('lab playlist plays from the notes panel', pl && pl.n > 0 && pl.playing, JSON.stringify(pl))
  await page.keyboard.press('Escape')
  // A/B against the plain voice
  ok('A/B pairs derived (Kokoro blends, Fish names rows)', A.pair.length === 4, A.pair.map((x) => x[0]).join(', '))
  const [acc, plain] = A.pair.find((x) => x[0].startsWith('ding--zh--zh-blend'))
  await page.click('.char[data-char="ding"]'); await sleep(150)
  await page.click(`tr.v[data-v="${acc}"] .vl`); await sleep(1000)
  await page.click('[data-act="abpair"]'); await sleep(600)
  const abv = async () => page.evaluate(() => __bakeoff.D.takes[+__bakeoff.player.dataset.i].voice)
  const a1 = await abv()
  await page.click('#dock [data-act="next"]'); await sleep(500)
  const a2 = await abv()
  await page.click('#dock [data-act="next"]'); await sleep(500)
  const a3 = await abv()
  ok('compare button alternates accent and plain voice line by line', a1 === acc && a2 === plain && a3 === acc && /A\/B/.test(await page.locator('#dock .dwho').textContent()), [a1, a2, a3].join(' | '))
  await page.keyboard.press('Escape')
  // the names marking shows in the samples view
  const fishNames = await page.evaluate(() => __bakeoff.D.voices.find((v) => v.char === 'ding' && v.method === 'zh-names' && v.model === 'fish-s2' && /bm_lewis/.test(v.name)).id)
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
  await page.click(`tr.v[data-v="${fishNames}"] .vl`); await sleep(900)
  ok('samples view marks Mandarin-spoken names', (await page.locator('.asr .zname').count()) >= 3)
  await page.evaluate(() => document.getElementById('s3').scrollIntoView()); await sleep(200)
  await shot('desktop-accent-voice')
  await page.evaluate(() => window.scrollTo(0, 0))
}

// --- whole-voice verdicts
{
  await page.goto(url.split('#')[0] + '#ding'); await page.waitForSelector('tr.v')
  await sleep(900); await page.evaluate(() => { window.scrollTo(0, 0); __bakeoff.U.rated.ding = false }); await sleep(200)
  const V = () => page.evaluate(() => JSON.parse(localStorage.getItem('pour-decisions-voice-bakeoff:ratings') || '{}').voices || {})
  const rows = await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))
  const keyOf = (id) => D.voices.find((v) => v.id === id) ? null : null
  const K = await page.evaluate(() => Object.fromEntries(__bakeoff.D.voices.map((v) => [v.id, v.key])))
  const A = rows[3], Bv = rows[5], C = rows[1]
  const before = await page.evaluate(() => ({ sel: __bakeoff.U.voice.ding, hash: location.hash, y: window.scrollY }))
  ok('verdict control sits in the pinned first cell of every row', (await page.locator('tr.v td:first-child .vr').count()) === rows.length && (await page.locator('tr.v td.vd').count()) === 0)
  await page.click(`tr.v[data-v="${A}"] td:first-child .vr button[data-n="4"]`); await sleep(200)
  let vv = await V()
  const after = await page.evaluate(() => ({ sel: __bakeoff.U.voice.ding, hash: location.hash, y: window.scrollY }))
  ok('rating in the table stores the verdict', vv[K[A]] && vv[K[A]].score === 4)
  ok('...without selecting the row, changing the hash or scrolling', after.sel === before.sel && after.hash === before.hash && Math.abs(after.y - before.y) < 4, JSON.stringify([before, after]))
  ok('a toast names the rated voice', /Verdict 4 →/.test(await page.locator('#toast').textContent()))
  // the three places stay in sync
  await page.click(`tr.v[data-v="${A}"] .vl`); await sleep(1000)
  ok('header card shows the same verdict', (await page.locator('.vhead .vr-l button.on').textContent()) === '4')
  ok('breadcrumb shows the same verdict', (await page.locator('#crumb .vr button.on').textContent()) === '4')
  await page.click('.vhead .vr-l button[data-n="2"]'); await sleep(200)
  ok('changing it in the card updates table and breadcrumb', (await page.locator(`tr.v[data-v="${A}"] .vr button.on`).textContent()) === '2' && (await page.locator('#crumb .vr button.on').textContent()) === '2')
  await page.fill('.vnote', 'warm, but a touch young for DING'); await page.locator('.vnote').blur(); await sleep(300)
  await page.click('#crumb .vr button[data-n="2"]', { force: true }); await sleep(200)
  vv = await V()
  ok('clicking the current value again clears it (note kept)', vv[K[A]] && !vv[K[A]].score && vv[K[A]].note === 'warm, but a touch young for DING' && (await page.locator(`tr.v[data-v="${A}"] .vr button.on`).count()) === 0)
  await page.click('#crumb .vr button[data-n="5"]', { force: true }); await sleep(200)
  // samples-mode keys: digits rate the take, Shift+digit rates the voice
  await page.locator('.tk .pb').first().click(); await sleep(300)
  await page.keyboard.press('Escape')
  const tk = await page.evaluate(() => __bakeoff.D.takes[__bakeoff.cur].k)
  await page.keyboard.press('3'); await sleep(150)
  vv = await V()
  ok('samples mode: 3 rates the take, not the voice', (await page.evaluate((k) => __bakeoff.R.takes[k] && __bakeoff.R.takes[k].score, tk)) === 3 && vv[K[A]].score === 5)
  await page.keyboard.press('Shift+Digit1'); await sleep(150)
  vv = await V()
  ok('samples mode: Shift+1 rates the whole voice', vv[K[A]].score === 1)
  await page.keyboard.press('Shift+Digit5'); await sleep(150)
  // table-mode keys rate the previewed row's voice
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await page.click('.lc[data-cmp="d1"]')
  const playable = await page.$$eval('tr.v', (r) => r.filter((x) => !x.querySelector('.rp.off')).map((x) => x.dataset.v))
  const Cp = playable.find((x) => x !== A)
  await page.click(`tr.v[data-v="${Cp}"] .rp`); await sleep(300)
  await page.keyboard.press('3'); await sleep(200)
  vv = await V()
  ok('table mode: 3 rates the voice of the playing row', vv[K[Cp]] && vv[K[Cp]].score === 3 && /Verdict 3 →/.test(await page.locator('#toast').textContent()))
  await page.keyboard.press('0'); await sleep(150)
  vv = await V()
  ok('table mode: 0 clears it', !vv[K[Cp]])
  await page.keyboard.press('3'); await page.keyboard.press('Escape')
  // sort by verdict: rated first, unrated last in both directions
  await page.click('[data-vsort]'); await sleep(150)
  let ord = await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))
  ok('sort by verdict ↓: 5 then 3, unrated last', ord[0] === A && ord[1] === Cp && ord.length === rows.length, ord.slice(0, 3).join(' '))
  await page.click('[data-vsort]'); await sleep(150)
  ord = await page.$$eval('tr.v', (r) => r.map((x) => x.dataset.v))
  ok('sort by verdict ↑: 3 then 5, unrated still last', ord[0] === Cp && ord[1] === A)
  await page.check('input[data-f="rated"]'); await sleep(150)
  ok('"Rated only" shows just the rated voices', (await page.locator('tr.v').count()) === 2)
  await page.uncheck('input[data-f="rated"]'); await page.click('th[data-sort="intel"]')
  // survives reload
  await page.reload(); await page.waitForSelector('tr.v')
  vv = await V()
  ok('verdicts and notes survive reload', vv[K[A]].score === 5 && vv[K[A]].note && vv[K[Cp]].score === 3)
  // export (v3) -> clear storage -> import
  await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('pour-decisions-voice-bakeoff:ratings')); r.takes['kokoro/d1__bm_lewis-show-fx__t1.wav'] = { score: 2 }; r.voices['ding|orpheus||leo'] = { score: 1, note: 'rejected', char: 'ding', label: 'Orpheus · leo (built-in)' }; localStorage.setItem('pour-decisions-voice-bakeoff:ratings', JSON.stringify(r)) })
  await page.reload(); await page.waitForSelector('tr.v')
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="export"]')])
  const exf = path.join(PKG, '.work/page/export-v3.json'); await d3.saveAs(exf)
  const ex3 = JSON.parse(fs.readFileSync(exf, 'utf8'))
  ok('export v3 has verdicts, notes and a ranked summary per character', ex3.version === 3 && ex3.voice_verdicts.some((x) => x.key === K[A] && x.score === 5 && x.note) && ex3.ranked_by_character.ding[0].key === K[A] && 'take_avg' in ex3.ranked_by_character.ding[0] && 'intelligibility' in ex3.ranked_by_character.ding[0])
  ok('hidden takes and hidden voices are kept in the export, marked hidden', ex3.hidden_take_ratings.some((x) => x.key === 'kokoro/d1__bm_lewis-show-fx__t1.wav' && x.hidden && x.score === 2) && ex3.voice_verdicts.some((x) => x.key === 'ding|orpheus||leo' && x.hidden))
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('tr.v')
  ok('storage cleared', Object.keys(await V()).length === 0)
  await page.setInputFiles('#importf', exf); await sleep(500)
  vv = await V()
  const rt = await page.evaluate(() => JSON.parse(localStorage.getItem('pour-decisions-voice-bakeoff:ratings')).takes)
  ok('import restores verdicts, notes and hidden take ratings', vv[K[A]] && vv[K[A]].score === 5 && vv[K[A]].note === 'warm, but a touch young for DING' && vv[K[Cp]].score === 3 && vv['ding|orpheus||leo'] && rt['kokoro/d1__bm_lewis-show-fx__t1.wav'] && rt['kokoro/d1__bm_lewis-show-fx__t1.wav'].score === 2)
  ok('restored verdicts show in the table', (await page.locator(`tr.v[data-v="${A}"] .vr button.on`).textContent()) === '5')
  const v2f = path.join(PKG, '.work/page/export-v2.json')
  fs.writeFileSync(v2f, JSON.stringify({ kind: 'pour-decisions-voice-bakeoff-ratings', version: 2, models: [{ model: 'kokoro', rated: [{ file: 'y2__bf_isabella-dry__t1.wav', score: 4, star: true }] }] }))
  await page.setInputFiles('#importf', v2f); await sleep(400)
  const r2 = await page.evaluate(() => JSON.parse(localStorage.getItem('pour-decisions-voice-bakeoff:ratings')).takes['kokoro/y2__bf_isabella-dry__t1.wav'])
  ok('an older (v2) export still imports', r2 && r2.score === 4 && r2.star && Object.keys(await V()).length >= 3)
  fs.rmSync(exf); fs.rmSync(v2f)
}

// --- dark + widths
await page.goto(url.split('#')[0] + '#ding/' + pickV.id); await sleep(300)
await page.emulateMedia({ colorScheme: 'dark' })
await page.evaluate(() => window.scrollTo(0, 0)); await shot('desktop-dark-table')
await page.locator('.tk .pb').nth(1).click(); await sleep(300)
await page.evaluate(() => document.getElementById('s3').scrollIntoView()); await shot('desktop-dark-voice')
await page.keyboard.press('Escape')
await page.emulateMedia({ colorScheme: 'light' })
for (const w of [900, 708, 390]) {
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 })
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(150)
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  ok(`${w}px: no horizontal page scroll`, sw <= w, `scrollWidth ${sw}`)
  {
    const pip = page.locator('tr.v').nth(2).locator('td:first-child .vr button[data-n="3"]')
    const bb = await pip.boundingBox()
    const id = await page.locator('tr.v').nth(2).getAttribute('data-v')
    const was = await page.evaluate((i) => (__bakeoff.R.voices[__bakeoff.D.voices.find((v) => v.id === i).key] || {}).score || 0, id)
    await pip.click(); await sleep(150)
    const now = await page.evaluate((i) => (__bakeoff.R.voices[__bakeoff.D.voices.find((v) => v.id === i).key] || {}).score || 0, id)
    ok(`${w}px: verdict pips visible in the pinned cell and clickable`, bb && bb.x >= 0 && bb.x + bb.width <= w && now === (was === 3 ? 0 : 3), `x ${bb && Math.round(bb.x)}`)
    if (now !== was) { await pip.click(); await sleep(100) }
    // the header play button sits on the same axis as the row buttons
    const hb = await page.locator('thead [data-act="playdown"]').boundingBox()
    const rb = await page.locator('tr.v .rp').first().boundingBox()
    ok(`${w}px: header ▶ lines up with the row ▶ buttons`, hb && rb && Math.abs((hb.x + hb.width / 2) - (rb.x + rb.width / 2)) <= 2, `Δ ${hb && rb ? ((hb.x + hb.width / 2) - (rb.x + rb.width / 2)).toFixed(1) : '?'} px`)
  }
  await shot(`w${w}-table`)
  await page.evaluate(() => { const g = document.querySelector('tr.grp.zhg'); if (g) window.scrollTo(0, g.getBoundingClientRect().top + window.scrollY - 20) }); await sleep(150)
  await shot(`w${w}-accent`)
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(100)
  await page.evaluate(() => document.getElementById('s3').scrollIntoView()); await sleep(100)
  await shot(`w${w}-voice`)
}
await page.emulateMedia({ colorScheme: 'dark' })
await page.evaluate(() => window.scrollTo(0, 0)); await shot('w390-dark-table')

ok('zero console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
const fails = results.filter((r) => r[0] === 'FAIL').length
console.log(`\n${results.length - fails}/${results.length} checks passed; screenshots in ${SHOTS}`)
process.exit(fails ? 1 : 0)
