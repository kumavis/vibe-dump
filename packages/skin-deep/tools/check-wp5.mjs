#!/usr/bin/env node
// tools/check-wp5.mjs — WP5. Checks for the UI shell, labels, scale bar, timeline, info cards, references and the
// anatomy tour (SPEC §6 WP5 acceptance 1-7, §3, §4.0, §5.9, §5.12, §5.14, §5.19).
//   node tools/check-wp5.mjs                                   Node checks (no browser, no network)
//   node tools/check-wp5.mjs --verbose                         also print every passing assertion
//   node tools/check-wp5.mjs --browser <buildDir> [--port N] [--shots <dir>] [--strict-anchors]
//                                                              + headless Chromium run on a private build
//
// Node: 1 §3.1-3.3 rows verbatim (re-parsed from SPEC.md), <= 25 words, bands, anchors parse and name real layout
//   structures, numbers in descriptions equal §2 values; §3.4 SCENARIO_LABELS verbatim (LR-4) and registered by
//   exactly their scenarios; 2 scale bar 1-2-5 maths; 3 declutter cap / no overlap / dots kept; pick mapping;
//   4 sources = Appendix A verbatim and every id used anywhere exists; 5 anatomy tour = §4.0 (views, highlights,
//   captions, glass stops, stop-6 goosebumps, purity, stops camera); 6 §5.12 DOM ids in index.html, CSS custom
//   properties, no Math.random / Date.now in WP5 files.
// Browser (--browser): boot without console errors, DOM ids, thumbnail view (only the stop-1 highlights, panels
//   collapsed at 1280 px), scale bar within 1 px for 20 random H, declutter in the DOM, keyboard-only operation and
//   the key map, reduced motion, references panel, info card / gauges / magnifier / timeline, touch (390 x 844:
//   chips >= 44 px, tap opens the info card, tap equivalents), preset screenshots.

import { readFileSync, readdirSync, statSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative } from 'node:path'

import { LABELS, SCENARIO_LABELS, BANDS, LABEL_GROUPS } from '../src/data/labels.js'
import { SOURCES } from '../src/data/sources.js'
import { A, val } from '../src/data/anatomy.js'
import { CELL_NAMES, PRESETS } from '../src/core/contract.js'
import { parseFace, parseRef } from '../src/core/anchors.js'
import { createHeadlessContext } from '../src/core/headless.js'
import { createEngine, stopsCameraBlend, keyframesOf } from '../src/core/engine.js'
import { stableStringify } from '../src/core/state.js'
import { getLayout } from '../src/core/layout.js'
import { mulberry32 } from '../src/core/rng.js'
import { registerAll, SCENARIOS, getScenario } from '../src/scenarios/index.js'
import tour, { TOUR_STOPS } from '../src/scenarios/anatomy-tour.js'
import { chooseScaleBar, scaleLabel, SCALE_STEPS_MM, fovText } from '../src/ui/scalebar.js'
import { declutter, chipCap, bandOpacity, labelForPick, MAX_BARE_DOTS, CONTEXT_CHIPS } from '../src/ui/labels.js'
import { magnification } from '../src/ui/magnifier.js'
import { tickPositions, tickTarget } from '../src/ui/timeline.js'
import { sourcesForView, alphabeticalSources } from '../src/ui/references.js'
import { gaugeText, gaugeFrac } from '../src/ui/gauges.js'
import { nearestPreset, sectionPresetView, SECTION_PRESETS } from '../src/ui/shell.js'
import { offsetIntoView } from '../src/ui/viewrect.js'
import { contour, zoneActive, namedZones } from '../src/ui/zones-overlay.js'
import { clockOf } from '../src/core/engine.js'
const namedZonesOf = (st) => namedZones(st).map((z) => z.label)
const clockOf8 = (e, sec) => clockOf(e.get('cut-laceration'), {}).toT(sec)
import { matchRank } from '../src/ui/structure-index.js'
import { LABEL_DISPLAY } from '../src/data/labels.js'
import { wordCount, formatAnatomyValue, isEstimate, MICRO } from '../src/ui/dom.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const VERBOSE = process.argv.includes('--verbose')
const SPEC = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8')

let pass = 0
const failures = []
const warnings = []
function ok(cond, msg) {
  if (cond) {
    pass++
    if (VERBOSE) console.log(`  ok  ${msg}`)
  } else {
    failures.push(msg)
    console.log(`  FAIL ${msg}`)
  }
  return cond
}
function warn(msg) {
  warnings.push(msg)
  console.log(`  WARN ${msg}`)
}
const section = (s) => console.log(`\n# ${s}`)
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const specSection = (a, b) => SPEC.slice(SPEC.indexOf(a), SPEC.indexOf(b, SPEC.indexOf(a) + a.length))

// =================================================================================================
section('1. Labels: §3.1-3.3 verbatim, word counts, bands, anchors, numbers')

const specRows = []
for (const [band, a, b] of [['macro', '### 3.1', '### 3.2'], ['meso', '### 3.2', '### 3.3'], ['cell', '### 3.3', '### 3.4']]) {
  for (const line of specSection(a, b).split('\n')) {
    const m = /^\| ([a-z0-9-]+) \| (.*) \|$/.exec(line)
    if (!m || m[1] === 'id') continue
    const [name, description, anchor, kind, pri, owner] = m[2].split(' | ')
    specRows.push({ id: m[1], text: name, description, anchor: anchor.startsWith('(') ? null : anchor, kind, priority: Number(pri), owner, band })
  }
}
ok(specRows.length === 75 && LABELS.length === specRows.length, `§3.1-3.3 has ${specRows.length} rows; data/labels.js has ${LABELS.length}`)
const byId = new Map(LABELS.map((l) => [l.id, l]))
ok(byId.size === LABELS.length, 'label ids are unique')
for (const r of specRows) {
  const l = byId.get(r.id)
  if (!ok(!!l, `label '${r.id}' present`)) continue
  for (const k of ['text', 'description', 'anchor', 'kind', 'priority', 'owner', 'band']) ok(l[k] === r[k], `${r.id}.${k} verbatim (${JSON.stringify(l[k])} vs SPEC ${JSON.stringify(r[k])})`)
  const o = /\(\[([\d.]+), ([\d.]+)\]\)/.exec(r.owner)
  const [mn, mx] = o ? [Number(o[1]), Number(o[2])] : BANDS[r.band]
  ok(l.minH === mn && l.maxH === mx, `${r.id} band [${l.minH}, ${l.maxH}] = [${mn}, ${mx}]`)
  ok(wordCount(r.description) <= 25, `${r.id} description <= 25 words (${wordCount(r.description)})`)
  ok(LABEL_GROUPS.some((g) => g.id === l.group), `${r.id} has a structure-index group (${l.group})`)
  for (const s of l.sources) ok(!!SOURCES[s], `${r.id} source '${s}' is in Appendix A`)
  for (const [k] of l.values) ok(!!A[k], `${r.id} value key '${k}' is a §2 row`)
}
ok(eq(BANDS, { macro: [3, 60], meso: [0.12, 6], cell: [0.004, 0.6] }), '§3 band ranges macro [3, 60], meso [0.12, 6], cell [0.004, 0.6]')
ok(byId.get('rstl')?.requires === 'rstl' && byId.get('pacinian')?.requires === 'showRare', 'rstl shown only in cut scenarios (overlay), pacinian only with rare structures')

// anchors
const layout = getLayout()
const FOLLICLE_PARTS = ['shaft', 'infundibulum', 'bulb', 'papilla', 'club', 'mid', 'bulge', 'orifice', 'sebaceous', 'apm', 'palisade']
const ECCRINE_PARTS = ['coil', 'duct', 'acro', 'pore']
const BRICK_ALIASES = ['bacteria', 'eccrine']
const singles = new Set([layout.touchDome?.id, layout.ruffini?.id, layout.pacinian?.id, layout.vein?.id, layout.cutNerve?.id, layout.lymphCollectors?.[0]?.id, layout.vesselPairs?.[0]?.id].filter(Boolean))
const hctx = createHeadlessContext()
function anchorCheck(id, ref) {
  if (ref === null) return ok(id === 'truescale', `${id}: only the truescale UI badge has no anchor`)
  const p = parseRef(ref)
  if (p.scheme === 'face') {
    let f = null
    try {
      f = parseFace(p.rest)
    } catch {
      f = null
    }
    if (!ok(!!f, `${id}: '${ref}' parses`)) return
    const pt = hctx.anchors.get(ref)
    ok(!!pt && pt.every(Number.isFinite) && Math.abs(pt[f.axis === 'x' ? 0 : 1] - f.sign * 5) < 1e-9 && pt[2] < 0.1 && pt[2] > -10, `${id}: '${ref}' resolves onto the ${f.sign < 0 ? '-' : '+'}${f.axis} face (${pt?.map((v) => v.toFixed(3)).join(', ')})`)
  } else if (p.scheme === 'surf') {
    const pt = hctx.anchors.get(ref)
    ok(!!pt && Math.abs(pt[2]) < 0.2, `${id}: '${ref}' resolves on the surface`)
  } else if (p.scheme === 'brick') ok(CELL_NAMES.includes(p.rest) || BRICK_ALIASES.includes(p.rest), `${id}: brick kind '${p.rest}' is a CELL kind or group`)
  else if (p.scheme === 'loop') ok(p.rest === 'nearest', `${id}: loop:nearest`)
  else if (p.scheme) ok(false, `${id}: unknown anchor scheme '${p.scheme}'`)
  else {
    const m = /^(F\d\d|E\d\d\d)\.([a-z]+)$/.exec(p.name)
    if (m && m[1].startsWith('F')) ok(layout.follicles.some((x) => x.id === m[1]) && FOLLICLE_PARTS.includes(m[2]), `${id}: '${ref}' names follicle ${m[1]} part '${m[2]}'`)
    else if (m) ok(layout.eccrine.some((x) => x.id === m[1]) && ECCRINE_PARTS.includes(m[2]), `${id}: '${ref}' names eccrine gland ${m[1]} part '${m[2]}'`)
    else ok(singles.has(p.name), `${id}: '${ref}' names a layout structure (${[...singles].join(', ')})`)
  }
}
for (const l of LABELS) anchorCheck(l.id, l.anchor)
// nearest-instance fallbacks (data/labels.js `alt`, SPEC-ERRATA WP5-R1): a layout list, a role filter that keeps the
// tabled instance's kind, a published part, and at least one instance inside the block
{
  const ALT_PARTS = { follicles: FOLLICLE_PARTS, eccrine: ECCRINE_PARTS, vesselPairs: [undefined], lymphCollectors: [undefined] }
  const ROLE = { terminal: (f) => f.terminal, vellus: (f) => !f.terminal, anagen: (f) => f.role.startsWith('anagen'), telogen: (f) => f.role.startsWith('telogen'), catagen: (f) => f.role.startsWith('catagen') }
  const inBlock = (q) => !!q && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 5
  for (const l of LABELS.filter((x) => x.alt)) {
    const a = l.alt
    const list = layout[a.from]
    if (!ok(Array.isArray(list) && a.from in ALT_PARTS, `${l.id}: alt list '${a.from}' exists`)) continue
    ok(ALT_PARTS[a.from].includes(a.part), `${l.id}: alt part '${a.part}' is published for ${a.from}`)
    const keep = a.where ? ROLE[a.where] : () => true
    ok(!!keep, `${l.id}: alt role filter '${a.where ?? '-'}' known`)
    const items = list.filter((it) => keep?.(it))
    const own = /^([A-Z]+\d+)/.exec(l.anchor)?.[1]
    ok(items.some((it) => it.id === own), `${l.id}: alt instances include the tabled ${own} (same kind of structure)`)
    if (a.from === 'follicles' && a.part === 'bulb') ok(items.some((f) => inBlock(f.base)), `${l.id}: at least one ${a.where} follicle ends inside the block (F00's bulb lies outside it, WP3-5)`)
    else if (a.from === 'eccrine') ok(items.some((g) => inBlock(g.coilCentre)), `${l.id}: glands inside the block`)
    else ok(items.length > 0, `${l.id}: ${items.length} instances`)
  }
}

// numbers in descriptions equal §2 values (or carry a documented derivation)
const NUM = /\d[\d,]*(?:\.\d+)?/g
function candidates(key) {
  const r = A[key]
  const vs = (Array.isArray(r.v) ? r.v : [r.v]).filter((v) => typeof v === 'number')
  const out = []
  for (const v of vs) {
    out.push(v)
    if (/^um\b/.test(r.unit)) out.push(v / 1000)
    if (/^mm\b/.test(r.unit)) out.push(v * 1000)
    if (r.unit === 'fraction' || r.unit === '') out.push(v * 100)
  }
  return out
}
function numberMatches(tok, keys) {
  const n = Number(tok.replace(/,/g, ''))
  const dec = (tok.split('.')[1] ?? '').length
  return keys.some((k) => candidates(k).some((c) => Math.abs(c - n) <= 0.5 * 10 ** -dec + 1e-12))
}
for (const l of LABELS) {
  const toks = l.description.match(NUM) ?? []
  for (const t of toks) ok(numberMatches(t, l.values.map(([k]) => k)) || !!l.numbers[t], `${l.id}: number ${t} in the description equals a §2 value (${l.values.map(([k]) => k).join(', ') || 'none'}) or has a derivation`)
  for (const k of Object.keys(l.numbers)) ok(toks.includes(k), `${l.id}: number note '${k}' matches the description`)
}

// §3.4 scenario labels (LR-4) and their registration
section('1b. §3.4 scenario labels (LR-4 shape) and registrations')
const spec34 = []
for (const line of specSection('### 3.4', '## 4. Scenario').split('\n')) {
  const m = /^\| ([a-z0-9-]+) \| (.*) \|$/.exec(line)
  if (!m || m[1] === 'id') continue
  const [name, descBand, by] = m[2].split(' | ')
  const bm = /^(.*) \[(macro|meso|cell)\]$/.exec(descBand)
  spec34.push({ id: m[1], text: name, description: bm[1], band: bm[2], by: by.split(', ') })
}
ok(spec34.length === Object.keys(SCENARIO_LABELS).length, `§3.4 has ${spec34.length} rows; SCENARIO_LABELS has ${Object.keys(SCENARIO_LABELS).length}`)
const CUT_IDS = SCENARIOS.filter((d) => d.mode === 'cuts').map((d) => d.id)
// headless registrations over every variant combination
const reg = {}
{
  const ctx = createHeadlessContext()
  const eng = createEngine({ ctx, bus: ctx.bus })
  registerAll(eng)
  for (const d of SCENARIOS) {
    for (const v of combos(d)) {
      const before = ctx.labels.registered().length
      eng.setScenario(d.id, v)
      for (const id of ctx.labels.registered().slice(before)) (reg[id] ??= new Set()).add(d.id)
    }
  }
  eng.setScenario('anatomy-tour')
  ok(ctx.labels.list().length === 0, 'after switching back to the tour no scenario label is left registered')
  ok(eng.leaks.length === 0, `no exit() leaks across all scenarios${eng.leaks.length ? `: ${eng.leaks.join('; ')}` : ''}`)
}
for (const r of spec34) {
  const s = SCENARIO_LABELS[r.id]
  if (!ok(!!s, `SCENARIO_LABELS['${r.id}'] present`)) continue
  ok(s.id === r.id && s.text === r.text && s.description === r.description && s.band === r.band, `${r.id}: text, description and band verbatim`)
  ok(!('anchor' in s) && !('kind' in s) && !('priority' in s), `${r.id}: no anchor / kind / priority in the row (LR-4)`)
  ok(wordCount(s.description) <= 25, `${r.id}: description <= 25 words`)
  const expected = new Set(r.by.flatMap((x) => (x === 'cut-*' ? CUT_IDS : [x])))
  if (r.id === 'sunburn-cell') expected.add('care-sunscreen') // WP6-R2, LR-4
  ok(eq([...expected].sort(), [...s.registeredBy].sort()), `${r.id}: registeredBy = ${[...expected].join(', ')}`)
  ok(eq([...(reg[r.id] ?? [])].sort(), [...s.registeredBy].sort()), `${r.id}: registered in enter() by exactly ${[...s.registeredBy].join(', ')} (got ${[...(reg[r.id] ?? [])].join(', ') || 'none'})`)
  const toks = s.description.match(NUM) ?? []
  ok(r.id === 'suture' ? eq(toks, ['4', '0']) : toks.length === 0, `${r.id}: numbers in the description (${toks.join(', ') || 'none'}; suture "4-0" is the USP size class)`)
}
// a scenario may also register its own on-model measurement labels (QC UX-15: ak-2mm-line, mel-t-lines); they are not
// §3 rows, so they are reported for the lead, and must at least carry a name and a <= 25-word description
for (const id of Object.keys(reg)) {
  if (SCENARIO_LABELS[id] || byId.has(id)) ok(true, `registered label '${id}' is a §3 row`)
  else warn(`registered label '${id}' (${[...reg[id]].join(', ')}) is not a §3 row (scenario-local; not in SPEC §3.4)`)
}
// every highlight of every scenario is a §3 label id
for (const d of SCENARIOS) {
  const ids = new Set()
  for (const v of combos(d)) for (const k of keyframesOf(d, v)) for (const hId of k.highlights ?? []) ids.add(hId)
  const bad = [...ids].filter((x) => !byId.has(x) && !SCENARIO_LABELS[x])
  ok(bad.length === 0, `${d.id}: every highlight is a §3 label id${bad.length ? ` (unknown: ${bad.join(', ')})` : ''}`)
}

// =================================================================================================
section('2. Scale bar (1-2-5, 10 mm ... 1 µm, within 1 px, mm / µm)')
const rnd = mulberry32(20261221)
const HMIN = 0.0126 // d = 0.02 mm
const HMAX = 37.84 // d = 60 mm
for (let i = 0; i < 20; i++) {
  const H = Math.exp(Math.log(HMIN) + rnd() * (Math.log(HMAX) - Math.log(HMIN)))
  const hPx = [800, 844, 1080, 600][i % 4]
  const mmPerPx = H / hPx
  const s = chooseScaleBar(mmPerPx)
  ok(SCALE_STEPS_MM.includes(s.L), `H ${H.toPrecision(3)} mm / ${hPx} px: bar ${s.label} is a 1-2-5 step`)
  ok(Math.abs(s.px - s.L / mmPerPx) < 1e-9, `H ${H.toPrecision(3)}: bar length ${s.px.toFixed(2)} px = L / mmPerPx`)
  ok(s.px <= 200 && (s.px >= 80 || s.L === 0.001 || s.L === 10), `H ${H.toPrecision(3)}: bar ${s.px.toFixed(1)} px within [80, 200] (or an end step)`)
  ok(s.L >= 1 ? /^(10|5|2|1) mm$/.test(s.label) : new RegExp(`^(500|200|100|50|20|10|5|2|1) ${MICRO}m$`).test(s.label), `H ${H.toPrecision(3)}: label '${s.label}' uses mm >= 1 mm else µm (U+00B5)`)
}
ok(scaleLabel(10) === '10 mm' && scaleLabel(0.5) === `500 ${MICRO}m` && scaleLabel(0.001) === `1 ${MICRO}m` && scaleLabel(0.002) === `2 ${MICRO}m`, 'labels 10 mm, 500 µm, 2 µm, 1 µm')
ok(SCALE_STEPS_MM[0] === 10 && SCALE_STEPS_MM.at(-1) === 0.001 && SCALE_STEPS_MM.length === 13, 'steps run 10 mm ... 1 µm (13 steps)')
ok(fovText(0.75) === `Field 750 ${MICRO}m` && fovText(20) === 'Field 20 mm', `field readout (${fovText(0.75)}, ${fovText(20)})`)
for (const [m, mag, n] of [[20, 0.1, 200], [9, 0.18, 50], [20, 2, 10], [1, 0.4, 2.5], [1.5, 0.3, 5]]) ok(magnification(m, mag) === n, `magnifier badge x${magnification(m, mag)} for pitch ${m} / ${mag}`)
ok(nearestPreset(PRESETS.layers * 1.05) === 'layers' && nearestPreset(2) === null, 'preset highlight follows H')

// =================================================================================================
section('3. Declutter, band fades, pick mapping')
ok(chipCap({ tier: 2, width: 1280 }) === 12 && chipCap({ tier: 0, width: 1280 }) === 6 && chipCap({ tier: 1, width: 390 }) === 6, 'chip cap 12; 6 at tier 0 or below 900 px')
ok(bandOpacity(20, 3, 60) === 1 && bandOpacity(2, 3, 60) === 0 && bandOpacity(3.2, 3, 60) > 0 && bandOpacity(3.2, 3, 60) < 0.2, 'band opacity: 1 inside, 0 outside, fading over the outer 25 % (log H)')
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y
let worst = 0
for (let trial = 0; trial < 60; trial++) {
  const n = 4 + Math.floor(rnd() * 50)
  const W = trial % 2 ? 1280 : 390
  const Hh = trial % 2 ? 800 : 844
  const cap = chipCap({ tier: trial % 3, width: W })
  const cands = Array.from({ length: n }, (_, i) => ({ id: `L${i}`, ax: 20 + rnd() * (W - 40), ay: 20 + rnd() * (Hh - 40), w: 50 + rnd() * 120, h: W < 900 ? 44 : 24, priority: Math.floor(rnd() * 10), highlighted: rnd() < 0.2, chip: rnd() < 0.85 }))
  const obstacles = [{ x: 0, y: 0, w: W, h: 44 }, { x: W - 250, y: 50, w: 250, h: 200 }]
  const res = declutter(cands, { cap, bounds: { x0: 4, y0: 4, x1: W - 4, y1: Hh - 4 }, obstacles })
  const placed = res.filter((r) => r.placed)
  worst = Math.max(worst, placed.length - cap)
  let bad = 0
  for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) if (overlap(placed[i], placed[j])) bad++
  ok(placed.length <= cap, `trial ${trial}: ${placed.length} chips <= cap ${cap}`)
  ok(bad === 0, `trial ${trial}: no overlapping chips`)
  ok(placed.every((p) => p.x >= 4 && p.y >= 4 && p.x + p.w <= W - 4 && p.y + p.h <= Hh - 4 && !obstacles.some((o) => overlap(p, o))), `trial ${trial}: chips inside the view and off the panels`)
  ok(res.length === cands.length && res.every((r) => Number.isFinite(r.ax)), `trial ${trial}: every label keeps its anchor dot`)
  ok(res.filter((r) => r.placed).every((r) => cands.find((c) => c.id === r.id).chip), `trial ${trial}: dot-only labels never take a chip`)
}
const hl = declutter([{ id: 'a', ax: 100, ay: 100, w: 60, h: 24, priority: 1, highlighted: true, chip: true }, { id: 'b', ax: 102, ay: 100, w: 60, h: 24, priority: 9, highlighted: false, chip: true }], { cap: 1, bounds: { x0: 0, y0: 0, x1: 400, y1: 400 } })
ok(hl.find((r) => r.id === 'a').placed && !hl.find((r) => r.id === 'b').placed, 'highlighted labels are placed before higher-priority ones')
// QC UX-8: context labels (neither highlighted nor the scenario's own) take at most ctxCap chips
{
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, ax: 60 + (i % 4) * 300, ay: 80 + Math.floor(i / 4) * 200, w: 90, h: 24, priority: 5, highlighted: i < 2, chip: true, context: i >= 2 }))
  const r = declutter(many, { cap: 12, ctxCap: 3, bounds: { x0: 0, y0: 0, x1: 1280, y1: 800 } })
  ok(r.filter((x) => x.placed && many.find((c) => c.id === x.id).context).length === 3 && r.filter((x) => x.placed && !many.find((c) => c.id === x.id).context).length === 2, 'declutter: context chips capped by ctxCap (3), highlighted chips unaffected')
  const r0 = declutter(many, { cap: 12, ctxCap: 0, bounds: { x0: 0, y0: 0, x1: 1280, y1: 800 } })
  ok(r0.filter((x) => x.placed).length === 2, 'declutter: ctxCap 0 leaves only the highlighted chips')
  ok(MAX_BARE_DOTS === 5 && CONTEXT_CHIPS === 3, 'bare dots capped at 5 in the main view, 3 context chips in a scenario view (QC UX-8)')
}
// QC UX-4: section presets fly face-on to the cut face the camera looks at, at a depth that shows the name
{
  const zTop = () => 0.01
  for (const [name, depth] of Object.entries(SECTION_PRESETS)) {
    const v = sectionPresetView(name, { target: [1.2, -0.7, -2.5], dir: [-0.62, -0.55, 0.56] }, { zTop })
    ok(v && v.target[0] === -5 && Math.abs(v.target[1] + 0.7) < 1e-9 && Math.abs(v.target[2] - (0.01 - depth)) < 1e-9 && v.dir[0] < -0.9 && v.dir[2] > 0 && v.H === PRESETS[name], `${name} preset: -x face section at depth ${depth} mm, face-on, H ${PRESETS[name]}`)
    const m = sectionPresetView(name, { target: [1.2, -0.7, -2.5], dir: [-0.62, -0.55, 0.56] }, { zTop, microtome: { axis: 'x', pos: 0.5 } })
    ok(m && m.target[0] === 0.5, `${name} preset: the microtome cap replaces the face it removed`)
    const y = sectionPresetView(name, { target: [3, 2, 0], dir: [0.1, 0.9, 0.4] }, { zTop })
    ok(y && y.target[1] === 5 && y.dir[1] > 0.9, `${name} preset: +y face when looking from +y`)
  }
  ok(depthOk(), 'section preset depths lie in the structure they name (Layers in the dermis, Epidermis and Cell in the viable epidermis)')
  function depthOk() {
    const epi = A.epidermisTotalUm.v / 1000
    return SECTION_PRESETS.layers > epi && SECTION_PRESETS.layers < 1.275 && SECTION_PRESETS.epidermis < epi && SECTION_PRESETS.cell < epi && SECTION_PRESETS.cell > A.scThicknessUm.v / 1000
  }
}
// QC UX-13 / UX-22: offsetting the target moves the point to the centre of the free rect
{
  const rect = { x0: 0, y0: 44, x1: 390, y1: 405, w: 390, h: 844 }
  const dir = [-0.6, -0.5, 0.62]
  const P = [1, -2, 0.1]
  const T = offsetIntoView(P, dir, 6, rect)
  // P - T in the camera's screen-up direction must equal the vertical offset in mm
  const d = dir.map((x) => x / Math.hypot(...dir))
  let xc = [-d[1], d[0], 0]
  const xl = Math.hypot(xc[0], xc[1])
  xc = [xc[0] / xl, xc[1] / xl, 0]
  const yc = [d[1] * xc[2] - d[2] * xc[1], d[2] * xc[0] - d[0] * xc[2], d[0] * xc[1] - d[1] * xc[0]]
  const up = (P[0] - T[0]) * yc[0] + (P[1] - T[1]) * yc[1] + (P[2] - T[2]) * yc[2]
  const want = (844 / 2 - (44 + 405) / 2) * (6 / 844)
  ok(Math.abs(up - want) < 1e-9 && yc[2] > 0, `fly-to target offset puts the point in the free part of the canvas (${up.toFixed(3)} mm up)`)
}
// QC UX-7: zone borders traced as the 0.5 contour; zones identical to Z0 (but hair) are not listed
{
  const lines = contour((x, y) => (Math.hypot(x - 1, y + 1) < 2 ? 1 : 0))
  const pts = lines.flat()
  ok(lines.length === 1 && pts.length > 40 && pts.every(([x, y]) => Math.abs(Math.hypot(x - 1, y + 1) - 2) < 0.15), `disc border traced as one closed polyline (${pts.length} points, radius 2 +- 0.15 mm)`)
  const half = contour((x) => (x < 0.3 ? 1 : 0))
  ok(half.length === 1 && half[0].every(([x]) => Math.abs(x - 0.3) < 0.07), 'half-block border traced along x = 0.3')
  const z0 = { fields: { hair: { present: 1 }, dermis: { scar: 0, edema: 0 }, surface: { elevDermal: 0 } } }
  const z1 = { fields: { hair: { present: 1 }, dermis: { scar: 0, edema: 0.2 }, surface: { elevDermal: 0 } } }
  ok(!zoneActive({ fields: { hair: { present: 0 }, dermis: { scar: 0, edema: 0 }, surface: { elevDermal: 1 } } }, [z0]) && zoneActive({ fields: { hair: { present: 1 }, dermis: { scar: 0.2, edema: 0 }, surface: { elevDermal: 0 } } }, [z0]), 'a zone differing from Z0 only in hair or an elevation share is not active yet (no "Scar" before the scar)')
  ok(!zoneActive({ fields: { hair: { present: 0 }, dermis: { scar: 0, edema: 0.2 }, surface: { elevDermal: 1 } } }, [z0, z1]), 'a scar band that only copies the wound margin (its parent) is not active yet')
  {
    const e8 = createEngine({})
    registerAll(e8)
    const lac = (h) => namedZonesOf(e8.evaluate('cut-laceration', {}, clockOf8(e8, h * 3600)))
    ok(!lac(8).includes('Scar') && lac(24 * 60).includes('Scar'), `laceration legend: no "Scar" at 8 h (${lac(8).join(', ')}), "Scar" at 60 d (${lac(24 * 60).join(', ')})`)
  }
}
// QC UX-19: name prefix first, then a word of the name, then substrings / descriptions
ok(matchRank({ text: 'Melanocyte', description: '' }, 'mela') === 0 && matchRank({ text: 'Hair shaft', description: 'little melanin' }, 'mela') === 2.5 && matchRank({ text: 'Melanin cap' }, 'cap') === 1, 'structure index ranks name prefix > word prefix > description')
// QC UX-20 / F24 / UX-13 / A8 display metadata
ok(LABEL_DISPLAY['lipid-lamellae'].nudgeUm[0] !== LABEL_DISPLAY.corneodesmosome.nudgeUm[0] && Math.abs(LABEL_DISPLAY['lipid-lamellae'].nudgeUm[0]) <= A.corneocyteFaceUm.v / 2, 'lipid mortar and corneodesmosome dots sit at distinct points of the same 38 um plate (QC UX-20)')
ok(LABEL_DISPLAY.parakeratosis.where.path === 'sc.parakeratosis', 'parakeratosis labels only plaque corneocytes (QC F24)')
{
  // labels sharing one brick: anchor get distinct, in-cell points (half-widths / half-heights of the §2 cell sizes)
  const byAnchor = {}
  for (const l of LABELS) if (l.kind === 'cell') (byAnchor[l.anchor] ??= []).push(l.id)
  const inCell = { 'brick:basal': A.basalCellUm.v, 'brick:spinous': A.spinousLowerCellUm.v, 'brick:granular': A.granularCellUm.v, 'brick:corneocyte': [A.corneocyteFaceUm.v, 2] }
  for (const [anchor, ids] of Object.entries(byAnchor)) {
    if (ids.length < 2) continue
    const pts = ids.map((id) => JSON.stringify(LABEL_DISPLAY[id]?.nudgeUm ?? [0, 0]))
    ok(new Set(pts).size === ids.length, `${anchor}: ${ids.join(', ')} drawn at distinct points (QC UX-20)`)
    const [w, hh] = inCell[anchor] ?? [Infinity, Infinity]
    ok(ids.every((id) => { const n = LABEL_DISPLAY[id]?.nudgeUm ?? [0, 0]; return Math.abs(n[0]) <= w / 2 + 1e-9 && Math.abs(n[1]) <= hh / 2 + 1e-9 }), `${anchor}: every nudged point stays within the cell (${w} x ${hh} um)`)
  }
}
const has = (id) => byId.has(id) || !!SCENARIO_LABELS[id]
ok(labelForPick({ layer: 'SAT', point: [0, 0, -2], normal: [0, -1, 0] }, { H: 20, has }) === 'hypodermis', 'tap on fat at block zoom -> Subcutaneous fat')
ok(labelForPick({ layer: 'SC', point: [0, 0, 0], normal: [0, 0, 1] }, { H: 20, has }) === 'surface', 'tap on the top at block zoom -> Skin surface')
ok(labelForPick({ layer: 'SS', point: [0, -5, -0.04], normal: [0, -1, 0] }, { H: 0.1, has }) === 'spinous-cell', 'tap on the spinous layer at cell zoom -> Spinous keratinocyte')
ok(labelForPick({ layer: 'RETICULAR', structureId: 'E000.coil', point: [0, 0, -1.3] }, { H: 1, has, kindOf: () => 'ECCRINE_COIL' }) === 'eccrine-coil', 'capsule kind -> its label')
ok(labelForPick({ layer: 'AIR', structureId: 'F21.shaft', point: [0, 0, 1] }, { H: 5, has, roleOf: () => 'anagenV' }) === 'hair-vellus', 'vellus shaft -> Vellus hair')

// =================================================================================================
section('4. Sources: Appendix A verbatim; every id used anywhere exists')
const app = []
{
  const a = specSection('## Appendix A', '*End of SPEC')
  let sec = null
  for (const line of a.split('\n')) {
    if (/^[A-Z][a-z]/.test(line) && !line.startsWith('Only') && !line.startsWith('Text in')) sec = line.trim()
    const m = /^\| ([A-Za-z0-9]+) \| (.*) \|$/.exec(line)
    if (!m || m[1] === 'id') continue
    const c = m[2].split(' | ')
    app.push(c.length === 3 ? { id: m[1], cite: c[0], kind: c[1], verified: c[2], sec } : { id: m[1], cite: c[0], kind: 'paper', verified: c[1], sec })
  }
}
ok(app.length === Object.keys(SOURCES).length && app.length > 150, `Appendix A has ${app.length} ids; sources.js has ${Object.keys(SOURCES).length}`)
for (const r of app) {
  const s = SOURCES[r.id]
  ok(!!s && s.cite === r.cite && s.kind === r.kind && s.verified === r.verified && s.topics[0] === r.sec, `source ${r.id} verbatim`)
}
const used = new Map() // id -> where
const use = (id, where) => used.set(id, [...(used.get(id) ?? []), where])
for (const [k, r] of Object.entries(A)) for (const s of r.src ?? []) use(s, `anatomy.${k}`)
for (const d of SCENARIOS) for (const s of d.sources) use(s, d.id)
for (const l of LABELS) for (const s of l.sources) use(s, `label ${l.id}`)
for (const l of Object.values(SCENARIO_LABELS)) for (const s of l.sources ?? []) use(s, `label ${l.id}`)
// citation-like string literals and "src <id>" comments anywhere in src/
for (const file of walk(join(ROOT, 'src'))) {
  if (!file.endsWith('.js') || file.endsWith('sources.js')) continue
  const text = readFileSync(file, 'utf8')
  for (const m of text.matchAll(/['"`]([a-z][a-zA-Z]*(?:19|20)\d\d[a-z]?)['"`]/g)) use(m[1], relative(ROOT, file))
  for (const m of text.matchAll(/\bsrc:? ([a-z][a-zA-Z]+(?:19|20)\d\d[a-z]?)\b/g)) use(m[1], relative(ROOT, file))
}
const unknown = [...used.keys()].filter((id) => !SOURCES[id])
ok(unknown.length === 0, `every source id used anywhere is in sources.js (${used.size} ids checked)${unknown.length ? `: ${unknown.map((u) => `${u} (${used.get(u)[0]})`).join(', ')}` : ''}`)
const v = sourcesForView(getScenario('care-wash'), [byId.get('epidermis'), byId.get('stratum-corneum')])
ok(eq(v.scenario, getScenario('care-wash').sources) && v.labels.every((x) => !v.scenario.includes(x)), "references: 'sources for this view' starts with exactly the scenario's sources")
const alpha = alphabeticalSources()
ok(alpha.length === app.length && alpha.every((id, i) => i === 0 || SOURCES[alpha[i - 1]].cite.localeCompare(SOURCES[id].cite, 'en', { sensitivity: 'base' }) <= 0), 'references: full list is alphabetical')

// =================================================================================================
section('5. Anatomy tour (§4.0)')
const tourRows = []
for (const line of specSection('### 4.0', '### 4.1').split('\n')) {
  const m = /^\| (\d+) \| (.*) \|$/.exec(line)
  if (!m) continue
  const [view, changes, highlights, caption] = m[2].split(' | ')
  tourRows.push({ k: Number(m[1]), view, changes, highlights: highlights.split(', '), caption })
}
ok(tourRows.length === 13 && tour.keyframes.length === 13 && TOUR_STOPS.length === 13, `13 stops (SPEC ${tourRows.length}, keyframes ${tour.keyframes.length})`)
ok(eq(tour.clock, { kind: 'stops', count: 13 }), "clock { kind: 'stops', count: 13 }")
const eng = createEngine({})
registerAll(eng)
// Stops whose view / display override the scenario QC amended (SPEC-ERRATA '## QC': A3, A12, UX-10): a stop entry in
// anatomy-tour.js preceded by a comment citing "QC" is checked for a resolvable view only, and the deviation from the
// §4.0 view column is reported as a warning (captions and highlights stay verbatim)
const tourSrc = readFileSync(join(ROOT, 'src/scenarios/anatomy-tour.js'), 'utf8').split('\n')
const QC_AMENDED = new Set()
tourSrc.forEach((line, i) => {
  const m = /^\s*\{ label: '([^']+)'/.exec(line)
  if (!m) return
  for (let j = i - 1; j >= 0 && /^\s*\/\//.test(tourSrc[j]); j--) if (/\bQC\b/.test(tourSrc[j])) QC_AMENDED.add(TOUR_STOPS.findIndex((st) => st.label === m[1]) + 1)
})
for (const r of tourRows) {
  const k = r.k - 1
  const kf = tour.keyframes[k]
  const amended = QC_AMENDED.has(r.k)
  const okView = (cond, msg) => (amended ? cond || warn(`stop ${r.k} (QC-amended view): ${msg.replace(/^stop \d+: /, '')} differs from §4.0`) : ok(cond, msg))
  ok(kf.sec === k, `stop ${r.k}: keyframe at sec ${k}`)
  ok(kf.caption === r.caption, `stop ${r.k}: caption verbatim`)
  ok(wordCount(kf.caption) <= 18, `stop ${r.k}: caption <= 18 words (${wordCount(kf.caption)})`)
  // (LM) a QC-amended stop may add pins after the §4.0 highlights (stop 5: the papilla under the club)
  ok(amended ? eq(kf.highlights.slice(0, r.highlights.length), r.highlights) : eq(kf.highlights, r.highlights), `stop ${r.k}: highlights ${kf.highlights.join(', ')}`)
  // view column: "target[ dir words], H n[, dir (a,b,c) | face-on | side view | glass[ on]]"
  const parts = r.view.split(', ')
  const glass = parts.some((p) => /^glass( on)?$/.test(p)) || /glass/.test(r.changes)
  if (r.view.startsWith('default')) {
    ok(eq(kf.view.target, [0, 0, -2.5]) && kf.view.dir === undefined && (kf.view.H === undefined || kf.view.H === 20), 'stop 1: the default view (target (0, 0, -2.5); dir and H from the base view, LR-11)')
  } else {
    const [target, ...dirWords] = parts[0].split(' ')
    okView(kf.view.target === target, `stop ${r.k}: target ${target}`)
    const H = Number(parts.find((p) => p.startsWith('H '))?.slice(2))
    okView(kf.view.H === H, `stop ${r.k}: H ${H}`)
    const dirPart = parts.find((p) => p.startsWith('dir ') || p === 'face-on' || p === 'side view')
    const want = dirWords.length ? dirWords.join(' ') : dirPart?.startsWith('dir ') ? JSON.parse(dirPart.slice(4).replace('(', '[').replace(')', ']')) : dirPart
    okView(eq(kf.view.dir, want), `stop ${r.k}: dir ${JSON.stringify(want)}`)
    if (amended) ok((typeof kf.view.target === 'string' || Array.isArray(kf.view.target)) && kf.view.H > 0, `stop ${r.k} (QC-amended): a target and an H`)
  }
  if (amended) ok(!kf.overrides || Object.keys(kf.overrides).every((key) => ['glass', 'microtome', 'palette'].includes(key)), `stop ${r.k} (QC-amended): display overrides only (${JSON.stringify(kf.overrides ?? null)})`)
  else ok(eq(kf.overrides ?? null, glass ? { glass: true } : null), `stop ${r.k}: ${glass ? 'glass on (keyframe override)' : 'no display override'}`)
  for (const t of [(k + 0.5) / 13, k / 13]) {
    const s = eng.evaluate('anatomy-tour', {}, t)
    ok(s.keyframeIndex === k && s.caption === r.caption && eq(s.highlights, kf.highlights), `stop ${r.k} at t = ${t.toFixed(4)}: keyframe ${k} meta applied`)
    ok(s.overrides.glass === (kf.overrides?.glass ?? null), `stop ${r.k} at t = ${t.toFixed(4)}: overrides.glass = ${kf.overrides?.glass ?? 'null'}`)
    const hair = s.zones[0].fields.hair
    const gb = r.k === 6
    // (LM) stop 6 plays the goosebump pulse on its own clock: relaxed as the stop starts, erect from mid-stop (frozen shots)
    const wantApm = gb && t > k / 13 + 1e-9 ? 1 : 0
    ok(hair.apm === wantApm && hair.apmAmbient === 0, `stop ${r.k}: hair.apm ${hair.apm}, apmAmbient ${hair.apmAmbient}${gb ? ' (goosebumps: 0 at the stop start, 1 mid-stop)' : ''}`)
    ok(s.zones.length === 1 && s.wound === null && s.gauges.length === 0, `stop ${r.k}: no other state change`)
  }
}
const srcLine = /Sources: (.*)\./.exec(specSection('### 4.0', '### 4.1'))[1].split(', ')
ok(eq(tour.sources, srcLine), `tour sources = §4.0 (${srcLine.join(', ')})`)
ok(tour.caveats.every((c) => wordCount(c) <= 30), 'tour caveats <= 30 words')
ok(/hair-stream direction varies/i.test(tour.caveats.join(' ')) && /touch dome and Ruffini/i.test(tour.caveats.join(' ')), 'tour caveats carry the §4.0 caveats')
// purity, determinism, stops camera
{
  const a = stableStringify(eng.evaluate('anatomy-tour', {}, 0.437))
  const ctx = createHeadlessContext()
  const e2 = createEngine({ ctx, bus: ctx.bus })
  registerAll(e2)
  e2.setScenario('anatomy-tour')
  const s0 = stableStringify(e2.state)
  e2.setTime(1)
  e2.setTime(0.437)
  const mid = stableStringify(e2.state)
  e2.setTime(0)
  ok(stableStringify(e2.state) === s0 && mid === a, 'scrub 0 -> 1 -> 0 identical; same t identical to a fresh evaluation')
  e2.setScenario('care-wash')
  ok(e2.leaks.length === 0 && ctx.micro.pins().every((pp) => pp.id !== 'anatomy-tour'), 'tour exit releases its brick pins')
  for (let k = 1; k < 13; k++) {
    const arrival = tour.keyframes[k].view.arrival ?? 0.25
    const crossing = stopsCameraBlend(tour, {}, k + arrival / 2)
    const holding = stopsCameraBlend(tour, {}, k + arrival + 1e-6)
    ok(crossing.stop === k && Math.abs(crossing.alpha - 0.5) < 1e-8 && crossing.from === tour.keyframes[k - 1].view && crossing.to === tour.keyframes[k].view && holding.alpha === 1, `stops camera: stop ${k + 1} flies for its first ${arrival * 100} % then holds`)
  }
}

// =================================================================================================
section('6. Markup, CSS custom properties, timeline / gauge helpers, purity')
const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
const ids512 = [...new Set([...specSection('### 5.12', '### 5.13').matchAll(/#([a-z][a-z0-9-]*)/g)].map((m) => m[1]))]
for (const id of ids512) ok(new RegExp(`id="${id}"`).test(html), `index.html has #${id}`)
for (const m of ['anatomy', 'care', 'conditions', 'cuts']) ok(html.includes(`data-mode="${m}"`), `mode tab [data-mode=${m}]`)
for (const p of Object.keys(PRESETS)) ok(html.includes(`data-preset="${p}"`), `preset [data-preset=${p}]`)
ok(/id="scrub" type="range" min="0" max="1000"/.test(html), '#scrub is a range 0..1000')
ok(/id="live"[^>]*aria-live="polite"/.test(html) && /id="canvas-host" role="img"/.test(html), '#live is polite; #canvas-host is role="img"')
ok(/id="hypodermis-slider" type="range" min="2" max="8"/.test(html), 'hypodermis slider 2-8 mm')
const css = readFileSync(join(ROOT, 'src/ui/style.css'), 'utf8')
const rootEnd = css.indexOf('\n}\n', css.indexOf(':root {'))
const after = css.slice(rootEnd)
ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(after), 'every colour is a custom property in the :root block of style.css')
ok(!/font-family:(?! var\()/.test(after) && !/font-size: \d+(px|rem|em)/.test(after), 'typography (family, sizes) are custom properties')
ok(/prefers-reduced-motion/.test(css) && /html\.reduced-motion/.test(css), 'reduced motion: OS setting and in-app toggle')
ok(/@media \(pointer: coarse\)[\s\S]*\.chip \{ min-height: var\(--touch\)/.test(css) && /--touch: 44px/.test(css), 'chips >= 44 px on touch')
const ticks = tickPositions(tour, {})
ok(ticks.length === 13 && ticks.every((t, i) => Math.abs(t.t - i / 13) < 1e-12), 'tour timeline: 13 stop ticks')
ok(ticks.every((tick) => {
  const arrival = tour.keyframes[tick.index].view.arrival ?? 0.25
  return Math.abs(tickTarget(tour, {}, tick) - (tick.index + arrival) / 13) < 1e-12
}), 'tick jump on every stop lands after its authored arrival')
const lac = getScenario('cut-laceration')
const lacV = combos(lac)[0]
const tk = tickPositions(lac, lacV)
ok(tk.length === keyframesOf(lac, lacV).length && tk.every((t, i) => i === 0 || t.t >= tk[i - 1].t), 'cut-laceration ticks follow its keyframes')
for (const t of tk) {
  const s = eng.evaluate('cut-laceration', lacV, tickTarget(lac, lacV, t))
  if (!ok(s.keyframeIndex >= t.index, `tick '${t.label}' lands on its keyframe (${s.keyframeIndex} >= ${t.index})`)) break
}
const ph = typeof lac.phases === 'function' ? lac.phases(lacV) : lac.phases
ok(Array.isArray(ph) && ph.length >= 4, 'cuts carry phase bands for the timeline (WP8-1)')
ok(gaugeText({ value: 0.618, unit: 'mm' }) === '0.618 mm' && gaugeText({ value: 62, unit: '%' }) === '62 %' && gaugeText({ value: 2, unit: '', text: 'T2a' }) === 'T2a' && gaugeText({ value: 12, unit: 'um' }) === `12 ${MICRO}m`, 'gauge value text')
ok(gaugeFrac(5, 0, 10) === 0.5 && gaugeFrac(20, 0, 10) === 1, 'gauge fraction clamps')
ok(formatAnatomyValue(A.epidermisTotalUm) === `75 ${MICRO}m` && isEstimate(A.satMm) && !isEstimate(A.scThicknessUm), 'info-card values and estimate badges (conf. L)')
const owned = ['index.html', 'src/data/labels.js', 'src/data/sources.js', 'src/scenarios/anatomy-tour.js', ...walk(join(ROOT, 'src/ui')).map((f) => relative(ROOT, f))]
for (const f of owned) {
  const t = readFileSync(join(ROOT, f), 'utf8')
  ok(!/Math\.random|Date\.now/.test(t), `${f}: no Math.random / Date.now`)
  ok(!/TODO|FIXME/.test(t), `${f}: no TODO placeholders`)
}

// =================================================================================================
const argVal = (k) => {
  const i = process.argv.indexOf(k)
  return i >= 0 ? process.argv[i + 1] : null
}
if (argVal('--browser')) await browserChecks(argVal('--browser'))

console.log(`\ncheck-wp5: ${pass} passed, ${failures.length} failed, ${warnings.length} warnings`)
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join('\n'))
  process.exitCode = 1
}

// =================================================================================================
// helpers

function combos(def) {
  let out = [{}]
  for (const vv of def.variants ?? []) {
    const n = []
    for (const c of out) for (const o of vv.options) n.push({ ...c, [vv.key]: o.value })
    out = n
  }
  return out
}

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p))
    else out.push(p)
  }
  return out
}

async function loadPlaywright() {
  try {
    return await import('playwright')
  } catch {
    // The browser suite can also use the shared global installation.
  }
  const { createRequire } = await import('node:module')
  const { execSync } = await import('node:child_process')
  const roots = []
  try {
    roots.push(execSync('npm root -g', { encoding: 'utf8' }).trim() + '/')
  } catch {
    // no global npm
  }
  roots.push(join(ROOT, 'package.json'))
  for (const r of roots) {
    try {
      return createRequire(r)('playwright')
    } catch {
      // next
    }
  }
  throw new Error('playwright not found (npm root -g or the repo)')
}

// =================================================================================================
// Browser checks (§6 WP5 acceptance in a real page)

async function browserChecks(buildDir) {
  section(`7. Browser (${buildDir})`)
  const { serve } = await import('./serve.mjs')
  const { chromium } = await loadPlaywright()
  const port = Number(argVal('--port') ?? 4705)
  const shots = argVal('--shots')
  const strictAnchors = process.argv.includes('--strict-anchors')
  if (shots) mkdirSync(shots, { recursive: true })
  const srv = await serve(buildDir, { port })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const errorsOf = (page, url) => {
    const errors = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    page.on('request', (r) => {
      const u = r.url()
      if (!u.startsWith(url.replace(/\/$/, '')) && !u.startsWith('data:') && !u.startsWith('blob:')) errors.push(`external request ${u}`)
    })
    return errors
  }
  const boot = async (page) => {
    await page.goto(srv.url, { timeout: 120000, waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 120000 })
  }
  const ev = (page, fn, arg) => page.evaluate(fn, arg)
  const settle = (page) => ev(page, () => window.__skin.settle())
  const chipsInfo = (page) =>
    ev(page, () =>
      [...document.querySelectorAll('#labels .chip')]
        .filter((c) => !c.hidden)
        .map((c) => {
          const r = c.getBoundingClientRect()
          return { id: c.dataset.labelId, x: r.left, y: r.top, w: r.width, h: r.height, dot: !document.querySelector(`#labels .dot[data-dot-id="${c.dataset.labelId}"]`).hidden }
        }),
    )
  try {
    // ---------------------------------------------------------------- desktop 1280 x 800
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = errorsOf(page, srv.url)
    await boot(page)
    await page.waitForTimeout(1200) // the thumbnail is shot 1200 ms after the page settles
    ok(errors.length === 0, `boot without console errors or external requests${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`)
    const missing = await ev(page, (ids) => ids.filter((id) => !document.getElementById(id) && id !== 'boot'), ids512)
    ok(missing.length === 0, `all §5.12 DOM ids exist after boot${missing.length ? ` (missing ${missing.join(', ')})` : ''}`)
    ok(await ev(page, () => !document.getElementById('boot') && document.documentElement.classList.contains('ready')), '#boot removed, html.ready')
    const stops = await ev(page, () => [...document.querySelectorAll('#chapters #scenario-list [data-stop]')].map((button) => Number(button.dataset.stop)))
    ok(eq(stops, TOUR_STOPS.map((_, index) => index)), `Anatomy chapter lists its ${stops.length} stops`)

    // thumbnail view (acceptance 6)
    const thumb = await ev(page, () => ({
      vis: window.__skin.labelsVisible(),
      cur: window.__skin.current(),
      leftHidden: getComputedStyle(document.getElementById('panel-left')).display === 'none',
      listVisible: document.querySelector('#chapters #scenario-list').offsetParent !== null,
      moreHidden: document.getElementById('info-more').offsetParent === null,
    }))
    const stop1 = tour.keyframes[0].highlights
    ok(thumb.cur.id === 'anatomy-tour' && thumb.cur.t === 0, 'default: anatomy tour at t = 0 (stop 1)')
    ok(thumb.vis.length > 0 && thumb.vis.length <= 5 && thumb.vis.every((id) => stop1.includes(id)), `thumbnail chips are only the stop-1 highlights (${thumb.vis.join(', ')})`)
    if (thumb.vis.length < 5) warn(`thumbnail shows ${thumb.vis.length}/5 stop-1 chips (${stop1.filter((id) => !thumb.vis.includes(id)).join(', ')}: anchor not published yet or occluded)`)
    ok(thumb.leftHidden && thumb.listVisible && thumb.moreHidden, 'View and Details collapsed while the chapter list stays visible at 1280 px')
    if (shots) await page.screenshot({ path: join(shots, 'thumbnail-1280.png') })

    // scale bar within 1 px for 20 random H (acceptance 2)
    for (let i = 0; i < 20; i++) {
      const H = Math.exp(Math.log(0.02) + rnd() * (Math.log(30) - Math.log(0.02)))
      const r = await ev(page, async (Hh) => {
        window.__skin.view({ target: [0, -5, -0.5], dir: [-0.3, -0.9, 0.3], H: Hh })
        await window.__skin.frame(2)
        const info = window.__skin.viewInfo()
        const bar = document.getElementById('scalebar-bar').getBoundingClientRect().width
        return { mmPerPx: info.mmPerPx, H: info.H, bar, label: document.getElementById('scalebar-label').textContent, L: Number(document.getElementById('scalebar').dataset.lengthMm), fov: document.getElementById('fov').textContent }
      }, H)
      const want = chooseScaleBar(r.mmPerPx)
      ok(r.L === want.L && r.label === want.label && Math.abs(r.bar - r.L / r.mmPerPx) <= 1, `scale bar at H ${r.H.toPrecision(3)}: ${r.label}, ${r.bar.toFixed(1)} px vs L / mmPerPx ${(r.L / r.mmPerPx).toFixed(1)} px`)
      ok(r.fov === fovText(r.H), `field readout '${r.fov}'`)
    }

    // declutter in the DOM at several views (acceptance 4)
    const views = [['block', 'anatomy-tour', 0], ['layers', 'anatomy-tour', 0], ['epidermis', 'anatomy-tour', 0], [null, 'anatomy-tour', 2.5 / 13], [null, 'anatomy-tour', 12.5 / 13], [null, 'cut-laceration', 0.6], [null, 'care-wash', 0.5]]
    for (const [preset, id, t] of views) {
      await ev(page, ([p, i, tt]) => {
        if (window.__skin.current().id !== i) window.__skin.setScenario(i)
        window.__skin.setTime(tt)
        if (p) window.__skin.preset(p)
      }, [preset, id, t])
      await settle(page)
      await ev(page, () => window.__skin.frame(2))
      const chips = await chipsInfo(page)
      let ovl = 0
      for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (domOverlap(chips[i], chips[j])) ovl++
      const tag = `${id}${preset ? ` @${preset}` : ''} t=${t.toFixed(3)}`
      ok(chips.length <= 12, `${tag}: ${chips.length} chips <= cap 12`)
      ok(ovl === 0, `${tag}: no overlapping chips`)
      ok(chips.every((c) => c.dot), `${tag}: every chip keeps its anchor dot`)
      const vis = await ev(page, () => window.__skin.labelsVisible())
      ok(vis.every((x) => chips.some((c) => c.id === x)), `${tag}: labelsVisible() reports the chips shown`)
      if (shots && preset) await page.screenshot({ path: join(shots, `preset-${preset}.png`) })
    }
    for (const p of ['surface', 'cell']) {
      await ev(page, (pp) => window.__skin.preset(pp), p)
      await settle(page)
      if (shots) await page.screenshot({ path: join(shots, `preset-${p}.png`) })
    }

    // keyboard-only operation (acceptance 3)
    await ev(page, () => {
      window.__skin.setScenario('anatomy-tour')
      window.__skin.freeze(false)
    })
    await page.evaluate(() => document.activeElement?.blur())
    const seen = []
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab')
      const f = await ev(page, () => {
        const a = document.activeElement
        if (!a || a === document.body) return null
        const name = a.getAttribute('aria-label') || a.textContent.trim() || a.getAttribute('title') || (a.id && document.querySelector(`label[for="${a.id}"]`)?.textContent) || ''
        return { id: a.id || a.dataset.mode || a.dataset.preset || a.dataset.labelId || a.dataset.scenario || a.tagName, name: name.trim() }
      })
      if (f) seen.push(f)
    }
    const seenIds = new Set(seen.map((s) => s.id))
    for (const menu of ['more-menu', 'zoom-menu']) {
      await page.locator('#' + menu + ' summary').focus()
      await page.keyboard.press('Enter')
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab')
        seenIds.add(await ev(page, () => document.activeElement.id || document.activeElement.dataset.preset))
      }
      await page.keyboard.press('Escape')
      ok(await ev(page, (id) => !document.getElementById(id).open, menu), 'Esc dismisses ' + menu)
    }
    for (const want of ['refs-button', 'index-button', 'help-button', 'toggle-panel-right', 'toggle-panel-left', 'anatomy', 'play', 'next-section', 'scrub', 'block', 'layers', 'cell', 'scalebar']) ok(seenIds.has(want), `Tab reaches ${want}`)
    ok(seen.every((s) => s.name.length > 0), `every focusable control has an accessible name${seen.filter((s) => !s.name).map((s) => ` ${s.id}`).join('')}`)
    // open the View panel by keyboard and reach its controls
    await ev(page, () => document.getElementById('toggle-panel-left').focus())
    await page.keyboard.press('Enter')
    await page.locator('#toggle-microtome').press('Enter')
    await page.locator('#toggle-panel-left').focus()
    const seen2 = []
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      seen2.push(await ev(page, () => document.activeElement?.id || ''))
    }
    for (const want of ['toggle-glass', 'toggle-microtome', 'microtome-slider', 'toggle-palette', 'hypodermis-slider', 'toggle-rare', 'toggle-autocam']) ok(seen2.includes(want), `Tab reaches #${want} in the View panel`)
    await page.locator('#toggle-microtome').press('Enter')
    await ev(page, () => document.getElementById('toggle-panel-left').click())
    // key map
    await ev(page, () => document.activeElement?.blur())
    const H0 = (await ev(page, () => window.__skin.viewInfo())).H
    await page.keyboard.press('3')
    await settle(page)
    const H3 = (await ev(page, () => window.__skin.viewInfo())).H
    ok(Math.abs(H3 / PRESETS.layers - 1) < 0.05, `key 3 -> Layers preset (H ${H3.toPrecision(3)})`)
    await page.keyboard.press('1')
    await settle(page)
    await ev(page, () => window.__skin.freeze(false))
    const H1 = (await ev(page, () => window.__skin.viewInfo())).H
    ok(Math.abs(H1 / PRESETS.block - 1) < 0.05, `key 1 -> Block preset (H ${H1.toPrecision(3)}, from ${H0.toPrecision(3)})`)
    await page.keyboard.press('+')
    await ev(page, () => window.__skin.frame(2))
    const Hp = (await ev(page, () => window.__skin.viewInfo())).H
    ok(Hp < H1 * 0.9, `+ zooms in (H ${Hp.toPrecision(3)})`)
    const d0 = (await ev(page, () => window.__skin.getView())).dir
    await page.keyboard.press('ArrowLeft')
    await ev(page, () => window.__skin.frame(2))
    const d1 = (await ev(page, () => window.__skin.getView())).dir
    ok(Math.hypot(d1[0] - d0[0], d1[1] - d0[1], d1[2] - d0[2]) > 0.05, 'arrow keys orbit')
    await page.keyboard.press(' ')
    const pl = (await ev(page, () => window.__skin.current())).playing
    await page.keyboard.press(' ')
    const pl2 = (await ev(page, () => window.__skin.current())).playing
    ok(pl && !pl2, 'Space plays and pauses')
    await ev(page, () => window.__skin.setTime(0))
    await page.keyboard.press(']')
    await ev(page, () => window.__skin.frame(1))
    const t1 = (await ev(page, () => window.__skin.current())).t
    await page.keyboard.press(']')
    await ev(page, () => window.__skin.frame(1))
    const t2 = (await ev(page, () => window.__skin.current())).t
    await page.keyboard.press('[')
    await ev(page, () => window.__skin.frame(1))
    const t3 = (await ev(page, () => window.__skin.current())).t
    ok(Math.abs(t1 - 1.25 / 13) < 1e-6 && Math.abs(t2 - 2.25 / 13) < 1e-6 && Math.abs(t3 - 1.25 / 13) < 1e-6, `] and [ step between stops (t ${t1.toFixed(4)}, ${t2.toFixed(4)}, ${t3.toFixed(4)})`)
    const g0 = await ev(page, () => document.getElementById('toggle-glass').getAttribute('aria-pressed'))
    await page.keyboard.press('g')
    await ev(page, () => window.__skin.frame(1))
    const g1 = await ev(page, () => document.getElementById('toggle-glass').getAttribute('aria-pressed'))
    await page.keyboard.press('g')
    ok(g0 !== g1, 'G toggles Glass')
    await page.keyboard.press('?')
    const helpOpen = await ev(page, () => !document.getElementById('help').hidden && document.querySelectorAll('#help-keys dt').length >= 8)
    await page.keyboard.press('Escape')
    const helpClosed = await ev(page, () => document.getElementById('help').hidden)
    ok(helpOpen && helpClosed, '? opens the key map, Esc closes it')
    await page.keyboard.press('i')
    const idx = await ev(page, () => ({ open: !document.getElementById('structure-index').hidden, n: document.querySelectorAll('#index-list .index-item').length }))
    ok(idx.open && idx.n >= 70, `I opens the structure index (${idx.n} structures)`)
    await page.keyboard.type('melano')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await ev(page, () => window.__skin.frame(2))
    const sel = await ev(page, () => ({ title: document.getElementById('info-title').textContent, mode: document.getElementById('info-card').dataset.mode, live: document.getElementById('live').textContent }))
    ok(sel.mode === 'structure' && sel.title === 'Melanocyte', `index entry opens the structure card (${sel.title})`)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    ok((await ev(page, () => document.getElementById('info-card').dataset.mode)) === 'scenario', 'Esc returns the card to the scenario')
    await page.waitForTimeout(200)
    ok(/Melanocyte/.test(sel.live) || (await ev(page, () => document.getElementById('live').textContent)).length > 0, '#live announces')
    const aria = await ev(page, () => document.getElementById('canvas-host').getAttribute('aria-label'))
    ok(/Anatomy tour/.test(aria) && /Stop \d+ of 13/.test(aria), `canvas aria-label carries scenario and clock ('${aria.slice(0, 80)}...')`)

    // mode tabs / scenario list / variants by bus
    await ev(page, () => document.querySelector('[data-mode="cuts"]').click())
    await ev(page, () => window.__skin.frame(1))
    const cuts = await ev(page, () => ({ cur: window.__skin.current().id, list: [...document.querySelectorAll('#scenario-list [data-scenario]')].map((b) => b.dataset.scenario), sel: document.querySelector('[data-mode="cuts"]').getAttribute('aria-selected'), variants: document.querySelectorAll('#variant-controls button').length, bands: document.querySelectorAll('#phase-bands .band').length, bandsShown: !document.getElementById('phase-bands').hidden }))
    ok(cuts.sel === 'true' && cuts.list.length === 4 && cuts.cur === cuts.list[0], `Cuts tab: 4 scenarios, first P0 selected (${cuts.cur})`)
    {
      const d = getScenario(cuts.cur)
      const vv = combos(d)[0]
      const clk = (await import('../src/core/engine.js')).clockOf(d, vv)
      const phs = (typeof d.phases === 'function' ? d.phases(vv) : d.phases).filter((p) => Math.min(clk.endSec, p.toSec) > Math.max(clk.startSec, p.fromSec))
      ok(cuts.bandsShown && cuts.bands === phs.length && phs.length >= 2, `cuts timeline shows the scenario's phase bands (${cuts.bands} of ${phs.length} inside the clock span)`)
    }
    ok(cuts.variants > 0, `variant controls rendered (${cuts.variants} buttons)`)
    // a `when`-disabled variant
    const vd = await ev(page, () => {
      window.__skin.setScenario('cut-laceration', { closure: 'open' })
      return [...document.querySelectorAll('#variant-controls .variant')].map((g) => ({ label: g.getAttribute('aria-label'), disabled: g.classList.contains('disabled') }))
    })
    const lacDef = getScenario('cut-laceration')
    const whenVar = (lacDef.variants ?? []).find((x) => typeof x.when === 'function')
    if (whenVar) ok(vd.some((g) => g.label === whenVar.label), `variant '${whenVar.label}' rendered with its when() state`)
    // scrub
    await ev(page, () => {
      const s = document.getElementById('scrub')
      s.value = '500'
      s.dispatchEvent(new Event('input', { bubbles: true }))
    })
    ok(Math.abs((await ev(page, () => window.__skin.current().t)) - 0.5) < 1e-9, 'scrubbing #scrub emits time:set')
    // getState() first: it flushes the engine's pending evaluation (time:set defers it to the next frame), whose
    // time:changed updates #clock synchronously; reading #clock first raced the frame loop under SwiftShader
    const tl = await ev(page, () => {
      const state = JSON.parse(window.__skin.getState()).clock.label
      return { clock: document.getElementById('clock').textContent, state }
    })
    ok(tl.clock === tl.state && tl.clock.length > 0, `clock readout mirrors the engine label (${tl.clock})`)

    // gauges (melanoma: Breslow marks 0.8 / 1 / 2 / 4), tensile 100 % tick (incision)
    await ev(page, () => {
      window.__skin.setScenario('cond-melanoma', { course: 'melanoma' })
      window.__skin.setTime(0.8)
    })
    const gm = await ev(page, () => ({ n: document.querySelectorAll('#gauges .gauge').length, st: JSON.parse(window.__skin.getState()).gauges, marks: [...document.querySelectorAll('#gauges .gauge[data-gauge-id="breslow"] .g-mark')].map((m) => m.title) }))
    ok(gm.n === gm.st.length && gm.n > 0, `gauges rendered from state.gauges (${gm.n})`)
    if (gm.st.some((g) => g.id === 'breslow')) ok(eq(gm.marks, ['0.8 mm', '1 mm', '2 mm', '4 mm']), `Breslow marks ${gm.marks.join(' / ')}`)
    await ev(page, () => {
      window.__skin.setScenario('cut-incision')
      window.__skin.setTime(0.7)
    })
    const ten = await ev(page, () => [...document.querySelectorAll('#gauges .gauge[data-gauge-id="tensile"] .g-mark')].map((m) => m.style.left))
    ok(ten.length === 1 && Math.abs(parseFloat(ten[0]) - 100) < 1e-6, `tensile gauge carries the grey 100 % tick (${ten.join(', ')})`)

    // magnifier (badge, own scale bar, rect, toggle, close / reopen)
    await ev(page, () => {
      window.__skin.setScenario('care-wash')
      window.__skin.setTime(0.5)
    })
    await settle(page)
    ok(await ev(page, () => !window.__skin.viewInfo().magnifier && !document.getElementById('magnifier-reopen').hidden), 'care-wash offers a close-up without a second camera by default')
    await page.click('#magnifier-reopen')
    await settle(page)
    const mg = await ev(page, () => {
      const info = window.__skin.viewInfo()
      const host = document.getElementById('canvas-host').getBoundingClientRect()
      const v = document.getElementById('magnifier-view').getBoundingClientRect()
      return {
        shown: !document.getElementById('magnifier').hidden,
        badge: document.getElementById('magnifier-badge').textContent,
        mainPitch: info.mmPerPx,
        mag: info.magnifier,
        rect: { x: Math.round(v.left - host.left), y: Math.round(v.top - host.top), w: Math.round(v.width), h: Math.round(v.height) },
        sb: document.querySelector('#magnifier-scalebar .sb-label')?.textContent,
        toggles: [...document.querySelectorAll('#magnifier-toggle button')].map((b) => b.textContent),
        opts: JSON.parse(window.__skin.getState()).props?.magnifierToggle?.options?.length ?? 0,
      }
    })
    ok(mg.shown && !!mg.mag, 'care-wash: magnifier shown and rendered')
    if (mg.mag) {
      ok(mg.badge === `\u00d7${magnification(mg.mainPitch, mg.mag.H / mg.rect.h)}`, `badge ${mg.badge} = relative size on screen`)
      ok(eq(mg.rect, mg.mag.rect), `magnifier:rect matches #magnifier-view (${JSON.stringify(mg.rect)})`)
    }
    ok(/^\d+ (mm|\u00b5m)$/.test(mg.sb ?? ''), `magnifier has its own scale bar (${mg.sb})`)
    ok(mg.toggles.length === mg.opts && mg.opts > 0, `magnifier side toggle (LR-6): ${mg.toggles.join(' / ')}`)
    if (mg.toggles.length > 1) {
      await ev(page, () => document.querySelectorAll('#magnifier-toggle button')[1].click())
      ok((await ev(page, () => document.querySelectorAll('#magnifier-toggle button')[1].getAttribute('aria-pressed'))) === 'true', 'toggle switches the magnifier side')
    }
    await ev(page, () => document.getElementById('magnifier-close').click())
    await ev(page, () => window.__skin.frame(1))
    const closed = await ev(page, () => ({ hidden: document.getElementById('magnifier').hidden, active: !!window.__skin.viewInfo().magnifier, reopen: !document.getElementById('magnifier-reopen').hidden }))
    ok(closed.hidden && !closed.active && closed.reopen, 'close hides the magnifier (camera inactive) and offers re-open')
    await ev(page, () => document.getElementById('magnifier-reopen').click())
    await ev(page, () => window.__skin.frame(1))
    ok(await ev(page, () => !document.getElementById('magnifier').hidden && !!window.__skin.viewInfo().magnifier), 're-open restores it')

    // references panel (acceptance 5)
    await ev(page, () => document.getElementById('refs-button').click())
    const refs = await ev(page, () => ({ view: [...document.querySelectorAll('#refs-view [data-source-id]')].map((li) => li.dataset.sourceId), all: [...document.querySelectorAll('#refs-all [data-source-id]')].map((li) => li.dataset.sourceId), note: document.getElementById('refs-note').textContent }))
    ok(eq(refs.view, getScenario('care-wash').sources), `references: 'Sources for this view' = care-wash sources exactly (${refs.view.length})`)
    ok(refs.all.length === Object.keys(SOURCES).length && refs.all.every((id) => SOURCES[id]), `references: full list of ${refs.all.length} Appendix A sources`)
    ok(/estimate/.test(refs.note) && /dorsal-forearm/.test(refs.note), 'references: fixed note on estimates and dorsal-forearm data')
    await page.keyboard.press('Escape')

    // chip click -> info card + focus; estimate badge
    await ev(page, () => window.__skin.setScenario('anatomy-tour'))
    await settle(page)
    const clicked = await ev(page, async () => {
      const chip = [...document.querySelectorAll('#labels .chip')].find((c) => !c.hidden && c.dataset.labelId === 'hypodermis') ?? [...document.querySelectorAll('#labels .chip')].find((c) => !c.hidden)
      if (!chip) return null
      chip.click()
      await window.__skin.frame(1)
      return { id: chip.dataset.labelId, title: document.getElementById('info-title').textContent, mode: document.getElementById('info-card').dataset.mode, badges: document.querySelectorAll('#info-values .estimate').length, srcs: document.querySelectorAll('#info-sources .src').length }
    })
    ok(!!clicked && clicked.mode === 'structure' && clicked.title.length > 0, `chip click opens the structure card (${clicked?.title})`)
    if (clicked?.id === 'hypodermis') ok(clicked.badges === 0 && clicked.srcs > 0, 'hypodermis card: values (M/L, no badge) and sources')
    await page.keyboard.press('Escape')
    await ev(page, () => document.activeElement?.blur())
    await page.keyboard.press('i')
    await page.keyboard.type('superficial fascia')
    await page.keyboard.press('Enter')
    await ev(page, () => window.__skin.frame(1))
    const sf = await ev(page, () => ({ title: document.getElementById('info-title').textContent, badges: document.querySelectorAll('#info-values .estimate').length, srcs: document.querySelectorAll('#info-sources .src').length }))
    ok(sf.title === 'Superficial fascia' && sf.badges === 1 && sf.srcs === 0, 'superficial fascia: value with an estimate badge, never cited (§7.4)')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.close()

    // anchors resolve (acceptance 1): per owner group, all or (builder not landed yet) none. ctx is only exposed on
    // ?debug=core pages, so this runs in a second page.
    {
      const dbg = await browser.newPage({ viewport: { width: 1280, height: 800 } })
      await dbg.goto(`${srv.url}?debug=core`, { timeout: 120000, waitUntil: 'domcontentloaded' })
      await dbg.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 120000 })
      const anchorReport = await ev(dbg, () => {
        const out = []
        const ctx = window.__skin.ctx
        window.__skin.toggle('rare', true) // PC0 exists only with "rare structures" on (§3.2 pacinian)
        for (const id of ctx.labels.list()) {
          const d = ctx.labels.get(id)
          if (typeof d.anchor !== 'string') continue
          let p = null
          try {
            p = ctx.anchors.get(d.anchor, { viewport: 'main', target: ctx.viewports.main.target, H: ctx.viewports.main.H })
          } catch {
            p = null
          }
          // a tabled instance that is not in the block (F00's bulb, WP3-5) is labelled at another instance (WP5-R1)
          let viaAlt = 0
          if (!p && d.alt && Array.isArray(ctx.layout?.[d.alt.from])) {
            const role = { terminal: (f) => f.terminal, vellus: (f) => !f.terminal }[d.alt.where] ?? ((f) => !d.alt.where || String(f.role).startsWith(d.alt.where))
            for (const it of ctx.layout[d.alt.from].filter(role))
              for (const pr of d.alt.params ?? [undefined]) {
                try {
                  if (ctx.anchors.get(`${it.id}${d.alt.part ? `.${d.alt.part}` : ''}${pr === undefined ? '' : `@${pr}`}`)) viaAlt++
                } catch {
                  // part not published for this instance
                }
              }
          }
          out.push({ id, anchor: d.anchor, ok: !!p || viaAlt > 0, viaAlt })
        }
        return out
      })
      await dbg.close()
      const group = (a) => (a.startsWith('face:') || a.startsWith('surf:') ? 'core' : a.startsWith('brick:') ? 'WP4 bricks' : a.startsWith('loop:') ? 'WP2 loops' : /^F\d/.test(a) ? 'WP3 follicles' : 'WP2 structures')
      const groups = {}
      for (const r of anchorReport) (groups[group(r.anchor)] ??= []).push(r)
      for (const [g, rs] of Object.entries(groups)) {
        const good = rs.filter((r) => r.ok)
        const bad = rs.filter((r) => !r.ok)
        if (g === 'core') ok(bad.length === 0, `face: / surf: anchors resolve (${good.length}/${rs.length})${bad.length ? `: ${bad.map((b) => b.anchor).join(', ')}` : ''}`)
        else if (g === 'WP4 bricks') warn(`brick: anchors resolve only near live cells (${good.length}/${rs.length} live at the Block view)`)
        else if (strictAnchors) ok(bad.length === 0, `${g} anchors resolve (${good.length}/${rs.length}${good.some((r) => r.viaAlt) ? `; via another instance: ${good.filter((r) => r.viaAlt).map((r) => `${r.anchor} (${r.viaAlt})`).join(', ')}` : ''})${bad.length ? `: ${bad.map((b) => b.anchor).join(', ')}` : ''}`)
        else if (bad.length) warn(`${g}: ${good.length}/${rs.length} anchors resolve; not published (yet) by their builder: ${bad.map((b) => b.anchor).join(', ')} (use --strict-anchors on the integrated build)`)
        else ok(true, `${g} anchors resolve (${good.length}/${rs.length})`)
      }
    }

    // ---------------------------------------------------------------- reduced motion
    const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const errRm = errorsOf(rm, srv.url)
    await boot(rm)
    const rmr = await ev(rm, async () => {
      const cls = document.documentElement.classList.contains('reduced-motion')
      window.__skin.preset('layers')
      await window.__skin.frame(1)
      const busy = window.__skin.viewInfo().H
      return { cls, H: busy, chipTransition: getComputedStyle(document.querySelector('#labels .chip')).transitionDuration }
    })
    ok(rmr.cls, 'prefers-reduced-motion -> html.reduced-motion')
    ok(Math.abs(rmr.H / PRESETS.layers - 1) < 0.05, `reduced motion: presets cut instantly (H ${rmr.H.toPrecision(3)} after 1 frame)`)
    ok(/^0s/.test(rmr.chipTransition), `reduced motion: no UI transitions (${rmr.chipTransition})`)
    ok(errRm.length === 0, 'reduced-motion boot without errors')
    await rm.close()

    // ---------------------------------------------------------------- touch 390 x 844 (acceptance 7)
    const tctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
    const tp = await tctx.newPage()
    const errT = errorsOf(tp, srv.url)
    await boot(tp)
    await tp.waitForTimeout(800)
    await settle(tp)
    const tchips = await chipsInfo(tp)
    ok(tchips.length > 0 && tchips.length <= 6, `touch: ${tchips.length} chips <= cap 6`)
    ok(tchips.every((c) => c.h >= 44 - 0.5), `touch: chips >= 44 px tall (${tchips.map((c) => c.h.toFixed(0)).join(', ')})`)
    const smallTargets = await ev(tp, () =>
      [...document.querySelectorAll('#app button, #app input')]
        .filter((b) => b.offsetParent !== null && !b.closest('#labels') && b.id !== 'sheet-grip' && !b.classList.contains('tick'))
        .map((b) => ({ id: b.id || b.dataset.mode || b.dataset.preset || b.className, h: b.getBoundingClientRect().height }))
        .filter((b) => b.h < 43.5 && b.id !== 'scrub'),
    )
    ok(smallTargets.length === 0, `touch: visible buttons >= 44 px${smallTargets.length ? ` (${smallTargets.map((b) => `${b.id} ${b.h.toFixed(0)}`).join(', ')})` : ''}`)
    if (tchips.length) {
      const c = tchips[0]
      await tp.touchscreen.tap(c.x + c.w / 2, c.y + c.h / 2)
      await tp.waitForTimeout(700) // the sheet rises 350 ms after a selection (double-tap window)
      // ... and slides up with a CSS transition, which a loaded SwiftShader machine can stretch past 700 ms
      await tp.waitForFunction(() => document.getElementById('info-card').getBoundingClientRect().top < innerHeight - 20, null, { timeout: 4000 }).catch(() => {})
      const tc = await ev(tp, () => ({ title: document.getElementById('info-title').textContent, mode: document.getElementById('info-card').dataset.mode, visible: document.getElementById('info-card').getBoundingClientRect().top < innerHeight - 20 }))
      ok(tc.mode === 'structure' && tc.visible, `touch: tapping a chip opens its info card (${tc.title})`)
      await ev(tp, () => document.getElementById('info-back').click())
    }
    // gestures that start on a chip go to the canvas: a pinch with one finger on a chip zooms (§5.19)
    {
      await ev(tp, () => window.__skin.preset('block'))
      await settle(tp)
      await ev(tp, () => window.__skin.freeze(false))
      const chips2 = await chipsInfo(tp)
      const c = chips2.find((k) => k.y > 120 && k.y < 600) ?? chips2[0]
      if (c) {
        const cdp = await tctx.newCDPSession(tp)
        const H0 = (await ev(tp, () => window.__skin.viewInfo())).H
        const ax = c.x + c.w / 2
        const ay = c.y + c.h / 2
        const pts = (sp) => [{ x: ax, y: ay, id: 1 }, { x: Math.min(380, ax + 20 + sp), y: Math.min(700, ay + 20 + sp), id: 2 }]
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) })
        for (let sp = 10; sp <= 120; sp += 10) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(sp).map((q, i) => (i === 0 ? { ...q, x: ax - sp / 2, y: ay - sp / 2 } : q)) })
          await ev(tp, () => window.__skin.frame(1))
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await ev(tp, () => window.__skin.frame(3))
        const H1 = (await ev(tp, () => window.__skin.viewInfo())).H
        ok(H1 < H0 * 0.85, `touch: a pinch starting on the '${c.id}' chip zooms the view (H ${H0.toPrecision(3)} -> ${H1.toPrecision(3)})`)
        await cdp.detach()
      }
    }
    // tap on tissue (pick -> label:select -> card)
    await ev(tp, () => window.__skin.preset('block'))
    await settle(tp)
    await ev(tp, () => {
      window.__skin.freeze(false)
      document.getElementById('sheet').dataset.state = 'peek'
    })
    const target = await ev(tp, () => {
      for (const [x, y] of [[195, 470], [195, 520], [240, 560], [150, 500], [195, 420]]) {
        const hit = window.__skin.pick(x, y)
        if (hit) return { x, y, layer: hit.layer }
      }
      return null
    })
    if (target) {
      await tp.waitForTimeout(400)
      await tp.touchscreen.tap(target.x, target.y)
      await tp.waitForTimeout(700)
      const tc = await ev(tp, () => ({ pick: window.__skin.lastPick(), mode: document.getElementById('info-card').dataset.mode, title: document.getElementById('info-title').textContent }))
      ok(!!tc.pick && tc.mode === 'structure', `touch: tap on the tissue (${target.layer}) opens its info card (${tc.title})`)
    } else warn('touch: no tissue under the test taps (3D builders not landed)')
    // tap equivalents of hover: scale-bar ghosts, label dots
    await ev(tp, () => document.getElementById('info-back').click())
    const ghost0 = await ev(tp, () => document.querySelector('#scalebar .sb-ghosts').hidden)
    const sbr = await ev(tp, () => {
      const r = document.querySelector('#scalebar .sb-row').getBoundingClientRect()
      return { x: r.left + 10, y: r.top + r.height / 2 }
    })
    await tp.touchscreen.tap(sbr.x, sbr.y)
    await tp.waitForTimeout(200)
    const ghost1 = await ev(tp, () => ({ hidden: document.querySelector('#scalebar .sb-ghosts').hidden, text: document.querySelector('#scalebar .sb-ghosts').textContent }))
    ok(ghost0 && !ghost1.hidden && /hair 45/.test(ghost1.text) && /red blood cell 7.8/.test(ghost1.text), `touch: tapping the scale bar shows the true-size ghosts (${ghost1.text.slice(0, 60)})`)
    // collapse the sheet to its peek height, then tap a dot-only label (its dot is the topmost element there)
    for (let i = 0; i < 3 && (await ev(tp, () => document.getElementById('sheet').dataset.state)) !== 'peek'; i++) await ev(tp, () => document.getElementById('sheet-grip').click())
    await tp.waitForTimeout(400)
    await ev(tp, () => window.__skin.frame(3))
    const dot = await ev(tp, () => {
      const d = [...document.querySelectorAll('#labels .dot')].find((x) => {
        if (x.hidden || !document.querySelector(`#labels .chip[data-label-id="${x.dataset.dotId}"]`).hidden) return false
        const r = x.getBoundingClientRect()
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === x
      })
      if (!d) return null
      const r = d.getBoundingClientRect()
      return { id: d.dataset.dotId, x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })
    const covered = await ev(tp, () => [...document.querySelectorAll('#labels .dot, #labels .chip')].filter((x) => {
      if (x.hidden) return false
      const r = x.getBoundingClientRect()
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return top && !x.contains(top) && !top.closest('#labels')
    }).map((x) => {
      const r = x.getBoundingClientRect()
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return `${x.dataset.dotId ?? x.dataset.labelId} (${x.className} under ${top.id || top.className} at ${r.x}, ${r.y})`
    }))
    if (covered.length && shots) await tp.screenshot({ path: join(shots, 'touch-covered.png') })
    ok(covered.length === 0, `touch: no label dot or chip sits under a panel${covered.length ? ` (${covered.join(', ')})` : ''}`)
    if (dot) {
      await tp.touchscreen.tap(dot.x, dot.y)
      await tp.waitForTimeout(700)
      ok((await ev(tp, () => document.getElementById('info-card').dataset.mode)) === 'structure', `touch: tapping a label dot opens its card (no hover-only tooltip): ${dot.id}`)
    }
    // bottom sheet states
    const states = []
    for (let i = 0; i < 4; i++) {
      states.push(await ev(tp, async () => {
        await new Promise((r) => setTimeout(r, 250)) // height transition
        const sh = document.getElementById('sheet')
        return { st: sh.dataset.state, h: Math.round(sh.getBoundingClientRect().height) }
      }))
      if (states.at(-1).st === 'half' && shots) await tp.screenshot({ path: join(shots, 'touch-sheet-half.png') })
      await ev(tp, () => document.getElementById('sheet-grip').click())
    }
    const order = ['peek', 'half', 'full']
    const hOf = (st) => states.find((x) => x.st === st)?.h
    ok(states.every((x, i) => i === 0 || order.indexOf(x.st) === (order.indexOf(states[i - 1].st) + 1) % 3), `bottom sheet: the grip cycles peek -> half -> full (${states.map((x) => `${x.st} ${x.h}`).join(', ')})`)
    ok(hOf('peek') < 230 && hOf('half') > 300 && hOf('full') > hOf('half'), 'bottom sheet heights: peek = caption strip + timeline + mode tabs (QC UX-6), half, full')
    ok(errT.length === 0, `touch run without console errors${errT.length ? `: ${errT.slice(0, 3).join(' | ')}` : ''}`)
    await tctx.close()
  } finally {
    await browser.close()
    await srv.close()
  }
}

function domOverlap(a, b) {
  return a.x < b.x + b.w - 0.5 && a.x + a.w - 0.5 > b.x && a.y < b.y + b.h - 0.5 && a.y + a.h - 0.5 > b.y
}
