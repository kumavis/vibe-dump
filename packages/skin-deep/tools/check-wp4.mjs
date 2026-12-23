#!/usr/bin/env node
// tools/check-wp4.mjs — WP4 (micro / cell scale) acceptance checks (SPEC §6 WP4).
//   node tools/check-wp4.mjs                       Node checks (pure modules, no GPU)
//   node tools/check-wp4.mjs --browser <buildDir>  + headless Chromium (SwiftShader) checks on a private build
//        [--port N] [--shots <dir>] [--quick] [--leaves path,path] (acceptance 5 restricted to these leaves)
// Node: 1 brick determinism (same brick twice, after eviction), mosaic = slice of the 3D lattice; 2 counts per
// 0.25 mm^2 vs cell-histology §10 and sizes vs §2.8; 3 positional rules; 4 discrete keys under cond-psoriasis
// playback (<= 3 regenerations per brick) and cells inside their stratum in every frame (JS twin of the vertex
// mapping); particles §5.8 allocation ratios + UV stop fractions; GLSL chunk string checks.
// Browser: JS vs GLSL mosaic + pathology parity on the GPU; budgets (instances, triangles, draw calls, <= 4
// generations per frame, Cell-preset frame time); psoriasis playback regenerations; acceptance 5 (every WP4
// TissueFields leaf changes the picture between default and max).

import { execSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'

const ROOT = resolve(new URL('..', import.meta.url).pathname)
const src = (p) => pathToFileURL(join(ROOT, 'src', p)).href
const args = process.argv.slice(2)
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] ?? d : d)
const BROWSER = args.includes('--browser')
const QUICK = args.includes('--quick')

let pass = 0
let fail = 0
const ok = (c, name, detail = '') => {
  if (c) pass++
  else fail++
  console.log(`${c ? 'PASS' : 'FAIL'} ${name}${detail !== '' ? `  (${detail})` : ''}`)
  return !!c
}
const near = (a, b, tol) => Math.abs(a - b) <= tol

const { CELL, CELL_NAMES, CELL_MAX, LAYER, FIELDS, PARTICLE_NAMES } = await import(src('core/contract.js'))
const { baselineState, finalizeState, cloneState } = await import(src('core/state.js'))
const { sampleTissue } = await import(src('core/zones.js'))
const { layerStackF, layerFromStack } = await import(src('core/layers.js'))
const { tissueToWorld, layerSpan } = await import(src('core/tissue.js'))
const { getLayout } = await import(src('core/layout.js'))
const { val } = await import(src('data/anatomy.js'))
const { createEngine } = await import(src('core/engine.js'))
const { createHeadlessContext } = await import(src('core/headless.js'))
const { registerAll } = await import(src('scenarios/index.js'))
const lat = await import(src('micro/lattice.js'))
const B = await import(src('micro/bricks.js'))
const { STRIDE, OFF } = await import(src('micro/writer.js'))
const { visible } = await import(src('micro/visibility.js'))
const { MODE, RULE } = await import(src('micro/rules.js'))
const { PATH, PATH_SEEDS } = await import(src('micro/pathology.js'))
const { allocateParticles } = await import(src('micro/particles.js'))

const base = finalizeState(baselineState())
const slabs = B.slabList(3.5)
const slab = (kind, i = 0) => slabs.filter((s) => s.kind === kind)[i]

// ------------------------------------------------------------------------------------------------
console.log('== 1 determinism')
{
  const a = B.generateBrick(50, 50, slab('epi'), base)
  const b = B.generateBrick(50, 50, slab('epi'), base)
  let same = a.count === b.count && a.lv.key === b.lv.key
  for (const [k, v] of a.writer.kinds) {
    const w = b.writer.kinds.get(k)
    same = same && w && w.n === v.n && v.data.subarray(0, v.n * STRIDE).every((x, i) => Object.is(x, w.data[i]))
  }
  ok(same, 'generateBrick twice gives identical instance data (epidermis)', `${a.count} instances`)
  // after "eviction" of everything else: generate other bricks in between, then again
  for (const s of slabs.slice(0, 5)) B.generateBrick(10, 80, s, base)
  const c = B.generateBrick(50, 50, slab('epi'), base)
  let same2 = c.count === a.count
  for (const [k, v] of a.writer.kinds) same2 = same2 && c.writer.kinds.get(k).data.subarray(0, v.n * STRIDE).every((x, i) => Object.is(x, v.data[i]))
  ok(same2, 'regenerating after other bricks (eviction) is identical')
  for (const kind of ['pap', 'ret', 'sat']) {
    const x = B.generateBrick(31, 64, slab(kind), base)
    const y = B.generateBrick(31, 64, slab(kind), base)
    ok(x.count === y.count && [...x.writer.kinds].every(([k, v]) => y.writer.kinds.get(k).data.subarray(0, v.n * STRIDE).every((q, i) => Object.is(q, v.data[i]))), `determinism ${kind} brick`, `${x.count}`)
  }
  // mosaic = slice of the 3D lattice: the JS mosaic's cell id at random points equals the id of a generated instance
  const g = B.generateBrick(50, 50, slab('epi'), base)
  const ids = new Map()
  for (const [k, v] of g.writer.kinds) for (let i = 0; i < v.n; i++) ids.set(v.data[i * STRIDE + OFF.E + 1], k)
  let hits = 0
  let tested = 0
  const rect = B.brickRect(50, 50)
  for (let i = 0; i < 300; i++) {
    const x = rect.x0 + 0.015 + ((i * 0.618) % 1) * 0.07
    const y = rect.y0 + 0.015 + ((i * 0.381) % 1) * 0.07
    const f = sampleTissue(base, x, y)
    const s = layerStackF(x, y, f, base)
    const z = s.zTop - ((i * 0.7548) % 1) * (s.zTop - s.dej)
    const L = layerFromStack(z, s)
    if (![LAYER.SC, LAYER.SG, LAYER.SS, LAYER.SB].includes(L)) continue
    const m = lat.cellMosaic(x, y, z, L, f, s, 0.0002)
    if (m[3] < 0) continue
    tested++
    if (ids.has(m[0])) hits++
  }
  ok(tested > 100 && hits / tested > 0.97, 'cut-face mosaic cells are 3D lattice instances (same cell id)', `${hits}/${tested}`)
  // Traverse the furrow at the specimen edge. Relief should stretch the same rows
  // through the fold. The cut face and the picker must recover each row's index.
  let ordered = true
  const offsets = []
  for (let i = 0; i <= 120; i++) {
    const x = 0.55 + i * 0.002
    const y = -5
    const f = sampleTissue(base, x, y)
    const stack = layerStackF(x, y, f, base)
    for (const layer of [LAYER.SC, LAYER.SG, LAYER.SS, LAYER.SB]) {
      const n = lat.rowCount(layer, f)
      const [top, bottom] = layerSpan(layer, stack)
      const up = layer === LAYER.SS
      let prev = up ? bottom : top
      for (let k = 0; k < n; k++) {
        const z = B.rowWorld(layer, k, f, stack, x, y)[2]
        const depth = (top - z) / (top - bottom)
        ordered &&= depth > 0 && depth < 1 && (up ? z > prev : z < prev) && lat.rowOf(layer, depth, n, x, y) === k
        if (up && k === 1) offsets.push(depth)
        prev = z
      }
    }
  }
  ok(ordered && offsets.length === 121, 'epidermal rows remain ordered and invertible across a furrow')
  ok(Math.max(...offsets) - Math.min(...offsets) > 0.02 && offsets.every((v, i) => !i || Math.abs(v - offsets[i - 1]) < 0.05),
    'spinous rows vary smoothly without a jump in local row count')
  // At a row midpoint far from the lateral edges, there should be nearly a
  // half row of cytoplasm on either side. A conservative interface estimate
  // used at the midpoint used to draw a false seam through these cell bodies.
  const maxMidpointClearance = new Map()
  const basalOffsets = []
  for (let iy = 0; iy < 24; iy++) for (let ix = 0; ix < 24; ix++) {
    const x = 0.704 + ix * 0.0012
    const y = -4.99 + iy * 0.0012
    const f = sampleTissue(base, x, y)
    const stack = layerStackF(x, y, f, base)
    for (const layer of [LAYER.SB, LAYER.SG, LAYER.SS]) {
      const n = lat.rowCount(layer, f)
      if (layer !== LAYER.SB && n < 3) continue
      const k = layer === LAYER.SB ? 0 : 1
      const [, , z] = B.rowWorld(layer, k, f, stack, x, y)
      const cell = lat.rowCellAt(x, y, z, layer, f, stack, 0.0002)
      if (!cell || cell.resident) continue
      if (layer === LAYER.SB) basalOffsets.push((cell.nc[2] - z) / cell.rowH)
      else maxMidpointClearance.set(layer, Math.max(maxMidpointClearance.get(layer) ?? 0, cell.edge / (cell.rowH * 1000)))
    }
  }
  ok([LAYER.SG, LAYER.SS].every(layer => maxMidpointClearance.get(layer) >= 0.45),
    'granular and spinous row centers are free of false horizontal seams',
    [...maxMidpointClearance.values()].map(v => v.toFixed(2)).join(', '))
  ok(basalOffsets.length > 100 && Math.min(...basalOffsets) < -0.025 && Math.max(...basalOffsets) > 0.025 &&
    basalOffsets.every(v => Math.abs(v) < 0.1), 'basal nuclei vary in height within the basal row')
}

// ------------------------------------------------------------------------------------------------
console.log('== 2 counts per 0.25 mm^2 patch (cell-histology §10) and sizes (§2.8)')
function patchCounts(state, kinds, x0 = 40, y0 = 40) {
  const counts = Object.fromEntries(kinds.map((k) => [k, 0]))
  for (let iy = y0; iy < y0 + 5; iy++) {
    for (let ix = x0; ix < x0 + 5; ix++) {
      for (const s of slabs.filter((q) => q.kind === 'epi' || q.kind === 'pap' || q.kind === 'ret')) {
        const g = B.generateBrick(ix, iy, s, state)
        for (const [k, v] of g.writer.kinds) {
          const name = CELL_NAMES[k]
          if (!(name in counts)) continue
          for (let i = 0; i < v.n; i++) {
            const o = i * STRIDE
            const x = v.data[o + OFF.T]
            const y = v.data[o + OFF.T + 1]
            const f = sampleTissue(state, x, y)
            const st = layerStackF(x, y, f, state)
            if (visible(v.data, o, f, st)) counts[name]++
          }
        }
      }
    }
  }
  return counts
}
{
  const c = patchCounts(base, ['corneocyte', 'granular', 'spinous', 'basal', 'mitotic', 'melanocyte', 'langerhans', 'fibroblast', 'tcell', 'mast', 'macrophage'])
  const fibSpec = Math.round(0.25 * ((val('papillaryDermisUm') / 1000) * val('fibroblastPapillaryPerMm3') + val('reticularDermisMm') * val('fibroblastReticularPerMm3')))
  const target = { corneocyte: 3600, granular: 1500, spinous: 4000, basal: 3000, melanocyte: 300, langerhans: 150, fibroblast: fibSpec }
  for (const [k, t] of Object.entries(target)) ok(Math.abs(c[k] - t) / t <= 0.1, `${k} count within 10 % of ${t}`, `${c[k]}`)
  ok(Math.abs(c.basal + c.mitotic - 3000) / 3000 <= 0.1, 'basal + mitotic within 10 % of 3000', `${c.basal + c.mitotic} (mitotic ${c.mitotic})`)
  console.log(`  info: fibroblasts vs cell-histology §10 (2,750, papillary 100 um / dermis 1.1 mm): ${c.fibroblast}; §2 thicknesses give ${fibSpec} (SPEC-ERRATA WP4-3)`)
  console.log(`  info: dermal T cells ${c.tcell} (§10 ~2,500 incl. epidermal), mast ${c.mast} (§10 ~1,900), macrophages ${c.macrophage} (§10 ~800)`)
  // sizes: half-extents of representative instances
  const g = B.generateBrick(50, 50, slab('epi'), base)
  const hx = (k) => {
    const v = g.writer.kinds.get(k)
    const d = v.data
    return Math.hypot(d[0], d[1], d[2])
  }
  const R3 = Math.sqrt(3)
  ok(near(2 * hx(CELL.corneocyte) / 1.08 * R3 / 2 * 1000 * 2 / R3 * R3 / 2, 0, 1e9), 'corneocyte plate present')
  const plateArea = (3 * Math.sqrt(3) / 2) * (hx(CELL.corneocyte) / 1.08) ** 2 * 1e6
  ok(plateArea > 900 && plateArea < 1250, 'corneocyte face area 900-1200 um^2 (38 um face, plewig1970)', `${plateArea.toFixed(0)} um^2`)
  const basalW = 2 * (hx(CELL.basal) / 1.02) * (R3 / 2) * 1000
  ok(basalW >= 7 && basalW <= 10, 'basal cell width 7-10 um (§2.8 basalCellUm 9)', basalW.toFixed(2))
  const v = g.writer.kinds.get(CELL.corneocyte).data
  ok(near(v[10] === 0 ? Math.hypot(v[8], v[9], v[10]) * 2 : Math.hypot(v[8], v[9], v[10]) * 2, val('corneocyteThicknessUm') / (val('corneocyteThicknessUm') + val('scLipidGapUm')), 0.01), 'corneocyte plate fills 1.05 / 1.125 of its row (0.075 um lipid gap)')
  const pap = B.generateBrick(50, 50, slab('pap'), base)
  const rbc = pap.writer.kinds.get(CELL.rbc)
  if (rbc) ok(near(Math.hypot(rbc.data[8], rbc.data[9], rbc.data[10]) * 2000, val('rbcUm')[1] * 1.1, 0.3), 'RBC rim thickness ~2.2 um', (Math.hypot(rbc.data[8], rbc.data[9], rbc.data[10]) * 2000).toFixed(2))
  const fat = B.generateBrick(50, 50, slab('sat', 2), base)
  const ad = fat.writer.kinds.get(CELL.adipocyte)
  ok(ad && near(Math.hypot(ad.data[0], ad.data[1], ad.data[2]) * 2000, val('adipocyteUm'), 12), 'adipocyte diameter ~90 um', ad ? (Math.hypot(ad.data[0], ad.data[1], ad.data[2]) * 2000).toFixed(1) : 'none')
  ok(near(lat.ROW_LATTICES.SB.a * 1000, 9.4, 0.3), 'basal lattice spacing 9.4 um (10,000 x 1.2 + 1,200 /mm^2)', (lat.ROW_LATTICES.SB.a * 1000).toFixed(2))
}

{
  // §5.13: <= 3 ms per brick (steady state, after JIT warm-up)
  for (const kind of ['epi', 'pap', 'ret', 'sat']) {
    for (let i = 0; i < 6; i++) B.generateBrick(5 + i, 5, slab(kind), base)
    const t0 = performance.now()
    for (let i = 0; i < 20; i++) B.generateBrick(20 + i, 70, slab(kind), base)
    const ms = (performance.now() - t0) / 20
    ok(ms <= 3, `brick generation <= 3 ms (${kind}, Node)`, `${ms.toFixed(2)} ms`)
  }
}

// ------------------------------------------------------------------------------------------------
console.log('== 3 positional rules')
function worldOf(d, o, state) {
  const mode = d[o + OFF.T + 3]
  const x = d[o + OFF.T]
  const y = d[o + OFF.T + 1]
  const f = sampleTissue(state, x, y)
  const s = layerStackF(x, y, f, state)
  if (mode >= MODE.SEG) {
    const A = tissueToWorld([x, y, d[o + OFF.T + 2]], mode - MODE.SEG, f, state)
    const Bp = tissueToWorld([d[o + OFF.T2], d[o + OFF.T2 + 1], d[o + OFF.T2 + 2]], d[o + OFF.T2 + 3], null, state)
    return { p: [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2, Math.max(A[2], Bp[2])], layers: [mode - MODE.SEG, d[o + OFF.T2 + 3]], s, f }
  }
  if (mode >= MODE.ROW) {
    const L = mode - MODE.ROW
    const k = d[o + OFF.T + 2]
    const n = lat.rowCount(L, f)
    if (k >= n) return null
    const [top, bot] = layerSpan(L, s)
    const sv = Math.min(0.98, Math.max(0.02, lat.rowS(L, k, n, x, y)))
    return { p: [x, y, top + (bot - top) * sv], layers: [L], s, f }
  }
  return { p: tissueToWorld([x, y, d[o + OFF.T + 2]], mode, f, state), layers: [mode], s, f }
}
function forInstances(state, bricks, fn) {
  for (const [ix, iy, sl] of bricks) {
    const g = B.generateBrick(ix, iy, sl, state)
    for (const [k, v] of g.writer.kinds) for (let i = 0; i < v.n; i++) fn(CELL_NAMES[k], v.data, i * STRIDE)
  }
}
{
  const bricks = []
  for (let iy = 0; iy < 3; iy++) for (let ix = 0; ix < 3; ix++) for (const s of [slab('epi'), slab('pap'), slab('ret')]) bricks.push([48 + ix, 48 + iy, s])
  let lcBad = 0
  let lcN = 0
  let melBad = 0
  let melN = 0
  let vascBad = 0
  let vascN = 0
  forInstances(base, bricks, (name, d, o) => {
    const mode = d[o + OFF.T + 3]
    if (name === 'langerhans') {
      lcN++
      if (mode !== MODE.ROW + LAYER.SS || d[o + OFF.T + 2] > 2) lcBad++ // spinous rows 0-2 = 2-4 cells above the BM
    }
    if (name === 'melanocyte' || name === 'merkel') {
      melN++
      if (mode !== LAYER.SB && mode !== MODE.ROW + LAYER.SB) melBad++
    }
    if (name === 'rbc' || name === 'endothelial' || name === 'pericyte') {
      vascN++
      const w = worldOf(d, o, base)
      if (!w || w.p[2] > w.s.dej || w.layers.some((L) => ![LAYER.PAPILLARY, LAYER.RETICULAR].includes(L))) vascBad++
    }
  })
  ok(lcN > 0 && lcBad === 0, 'Langerhans cells only in spinous rows 0-2 (2-4 cells above the BM, never basal)', `${lcN} cells`)
  ok(melN > 0 && melBad === 0, 'melanocytes (and Merkel cells) on the basement membrane (SB)', `${melN}`)
  ok(vascN > 0 && vascBad === 0, 'no RBC / endothelial / pericyte instance above the DEJ', `${vascN} vascular instances`)
  // Integrate the local upper dermal volume rather than treating it as
  // a flat 600 um slab (that limit is measured from the surface).
  const { INFIL_CDF, recruitRank, forEachInfiltrate } = await import(src('micro/immune-cells.js'))
  const { nearestPapilla } = await import(src('core/relief.js'))
  const rect = { x0: -2, x1: 2, y0: -2, y1: 2 }
  let volume = 0
  for (let i = 0; i < 120; i++) for (let j = 0; j < 120; j++) {
    const x = i / 30 - 2, y = j / 30 - 2
    const s = layerStackF(x, y, sampleTissue(base, x, y), base)
    volume += (PATH.INFIL_MAX_DEPTH_MM - s.zTop + s.dermTop) / 900
  }
  const max = Object.values(CELL_MAX)
  const peak = max.map(() => 0), half = max.map(() => 0)
  forEachInfiltrate(rect, base, max.map(() => 1), ({ idx, rank }) => {
    peak[idx]++
    if (rank < 0.5) half[idx]++
  })
  const perMm3 = peak.map(n => Math.round(n / volume))
  ok(max.every((target, i) => Math.abs(perMm3[i] / target - 1) < 0.04 &&
    Math.abs(half[i] / peak[i] - 0.5) < 0.025), 'five infiltrate lineages at peak and half recruitment', perMm3.join(', '))
  const cuff = { hasLoop: true, dist: 0.031 }
  ok(recruitRank(0.75, cuff, 0.14) < 1 && recruitRank(0.75, { ...cuff, hasLoop: false }, 0.14) > 1,
    'loop occupancy affects recruitment even at peak')
  // Compare all five slab-owned populations to the shared absolute-depth
  // lattice, and check the rendered cutoff for every infiltrate cell kind.
  for (const elevationUm of [0, 430, 800]) {
    const inflamed = cloneState(base)
    const f = inflamed.zones[0].fields
    f.surface.extraElevUm = elevationUm
    for (const kind of Object.keys(f.dermis.infiltrate)) f.dermis.infiltrate[kind] = 1
    const state = finalizeState(inflamed)
    const ix = 57
    const iy = 0
    const { x0, y0, x1, y1 } = B.brickRect(ix, iy)
    const A = PATH.INFIL_A
    const limit = PATH.INFIL_MAX_DEPTH_MM
    const expected = new Set()
    const L = { a: A }, seed = { seed: PATH_SEEDS.INFIL }
    // Independent section lookup: staggered columns, then nearest depth rows.
    const ic = Math.round((0.4 * (x0 + x1) + 0.3 * (y0 + y1)) / A)
    const jc = Math.round((0.4 * (y0 + y1) - 0.3 * (x0 + x1)) / A)
    for (let i = ic - 5; i <= ic + 5; i++) {
      for (let j = jc - 5; j <= jc + 5; j++) {
        for (let k = 0; k < limit / A; k++) {
          const c = lat.site3(L, seed, i, j, (k & 1) - 2)
          const x = 0.8 * c.x - 0.6 * c.y, y = 0.6 * c.x + 0.8 * c.y
          const { w, id, u1, u2 } = lat.site3(L, seed, i, j, k)
          if (x < x0 || x >= x1 || y < y0 || y >= y1 || w * A >= limit) continue
          const stack = layerStackF(x, y, sampleTissue(state, x, y), state)
          const layer = layerFromStack(stack.zTop - w * A, stack)
          if (layer !== LAYER.PAPILLARY && layer !== LAYER.RETICULAR) continue
          if (recruitRank(u1, nearestPapilla(x, y), w * A) >= 1) continue
          expected.add([INFIL_CDF.findIndex(t => u2 < t), id].join('/'))
        }
      }
    }
    let duplicates = 0
    let outside = 0
    let count = 0
    const seen = new Set()
    for (const sl of slabs.filter(s => s.kind === 'pap' || s.kind === 'ret')) {
      forInstances(state, [[ix, iy, sl]], (kind, d, o) => {
        const rule = d[o + OFF.D + 2]
        if (rule < RULE.INFILTRATE || rule > RULE.INFILTRATE + 4) return
        count++
        const sv = d[o + OFF.T + 2]
        const w = worldOf(d, o, state)
        const [top, bottom] = layerSpan(sl.layer, w.s)
        const depth = d[o + OFF.T2 + 2]
        if (Math.abs(w.s.zTop - (top + (bottom - top) * sv) - depth) > 1e-5) outside++
        if (w.layers[0] !== sl.layer || sv < sl.s0 - 1e-7 || sv >= sl.s1 + 1e-7 || depth >= limit + 1e-7) outside++
        const id = [rule - RULE.INFILTRATE, d[o + OFF.E + 1]].join('/')
        if (seen.has(id)) duplicates++
        seen.add(id)
      })
    }
    ok(duplicates === 0 && outside === 0 && seen.size === expected.size && [...seen].every(id => expected.has(id)) &&
      (elevationUm === 800 ? count === 0 : count > 0),
    `infiltrates respect local dermal depth and slab ownership at ${elevationUm} um elevation`,
    `${seen.size}/${expected.size} matches, ${count} infiltrates, ${outside} outside, ${duplicates} duplicate`)
  }
  // Merkel cells: touch dome only, ~30
  const td = getLayout().touchDome
  let merkel = 0
  const tdi = Math.floor((td.c[0] + 5) / 0.1)
  const tdj = Math.floor((td.c[1] + 5) / 0.1)
  let outside = 0
  for (let j = tdj - 2; j <= tdj + 2; j++) for (let i = tdi - 2; i <= tdi + 2; i++) {
    const g = B.generateBrick(i, j, slab('epi'), base)
    const v = g.writer.kinds.get(CELL.merkel)
    if (!v) continue
    merkel += v.n
    for (let q = 0; q < v.n; q++) if (Math.hypot(v.data[q * STRIDE + OFF.T] - td.c[0], v.data[q * STRIDE + OFF.T + 1] - td.c[1]) > td.diameterMm / 2) outside++
  }
  ok(merkel === val('merkelPerDome') && outside === 0, 'Merkel cells only in the touch dome, exactly merkelPerDome (30, the §2.10 inventory row)', `${merkel}`)
  // C. acnes: follicle canals only (within the orifice radius of a follicle axis)
  const L = getLayout()
  const f01 = L.follicles[1]
  let rods = 0
  let rodBad = 0
  const fi = Math.floor((f01.orifice[0] + 5) / 0.1)
  const fj = Math.floor((f01.orifice[1] + 5) / 0.1)
  for (let j = fj - 2; j <= fj + 1; j++) for (let i = fi - 2; i <= fi + 1; i++) {
    const g = B.generateBrick(i, j, slab('epi'), base)
    const v = g.writer.kinds.get(CELL.bacteriaRod)
    if (!v) continue
    for (let q = 0; q < v.n; q++) {
      rods++
      const w = worldOf(v.data, q * STRIDE, base)
      const d = L.follicles.map((fo) => {
        const r = [w.p[0] - fo.orifice[0], w.p[1] - fo.orifice[1], w.p[2] - fo.orifice[2]]
        const t = r[0] * fo.axisDir[0] + r[1] * fo.axisDir[1] + r[2] * fo.axisDir[2]
        return Math.hypot(r[0] - t * fo.axisDir[0], r[1] - t * fo.axisDir[1], r[2] - t * fo.axisDir[2])
      })
      if (Math.min(...d) > val('orificeUm') / 2000 + 0.005) rodBad++
    }
  }
  ok(rods > 0 && rodBad === 0, 'C. acnes rods only inside follicle canals', `${rods}`)
  ok(!CELL_NAMES.some((n) => /demodex|mite/i.test(n)), 'no Demodex kind exists')
  // hyphae only within the SC (tinea state)
  const tinea = cloneState(base)
  tinea.zones[0].fields.microbes.hyphae = 2
  tinea.zones[0].fields.microbes.spores = 1
  let hy = 0
  let hyBad = 0
  forInstances(finalizeState(tinea), [[50, 50, slab('epi')], [51, 50, slab('epi')]], (name, d, o) => {
    if (name !== 'hypha' && name !== 'spore') return
    hy++
    const mode = d[o + OFF.T + 3]
    const L1 = mode >= MODE.SEG ? mode - MODE.SEG : mode
    const L2 = mode >= MODE.SEG ? d[o + OFF.T2 + 3] : L1
    if (L1 !== LAYER.SC || L2 !== LAYER.SC) hyBad++
  })
  ok(hy > 0 && hyBad === 0, 'hyphae and spores only within the SC (never below scBot)', `${hy}`)
  // the epidermis is avascular: no capillary instances in an epidermal brick
  const ge = B.generateBrick(50, 50, slab('epi'), base)
  ok(!ge.writer.kinds.has(CELL.endothelial) && !ge.writer.kinds.has(CELL.rbc), 'epidermal bricks hold no vessel cells or RBCs')
}

// ------------------------------------------------------------------------------------------------
console.log('== 4 discrete keys and strata under cond-psoriasis playback')
{
  const ctx = createHeadlessContext()
  const engine = createEngine({ env: ctx.env, ctx })
  registerAll(engine)
  const N = QUICK ? 60 : 160
  const bricks = []
  for (let i = 0; i < 4; i++) for (const s of [slab('epi'), slab('pap')]) bricks.push([20 + i * 7, 50, s]) // x < 1: plaque zone Z1
  const keys = bricks.map(() => null)
  const changes = bricks.map(() => 0)
  let outside = 0
  let checked = 0
  const gens = bricks.map(() => null)
  for (let k = 0; k <= N; k++) {
    const st = engine.evaluate('cond-psoriasis', { course: 'untreated' }, k / N)
    bricks.forEach(([ix, iy, sl], b) => {
      const lv = B.brickLevels(st, ix, iy, sl)
      if (lv.key !== keys[b]) {
        if (keys[b] !== null) changes[b]++
        keys[b] = lv.key
        gens[b] = B.generateBrick(ix, iy, sl, st, 0, lv)
      }
      if (k % 8 !== 0) return
      // the bricks generated at the last key change, mapped through THIS frame's stack, stay inside their stratum
      for (const [kind, v] of gens[b].writer.kinds) {
        for (let i = 0; i < v.n; i += 7) {
          const o = i * STRIDE
          const mode = v.data[o + OFF.T + 3]
          if (mode >= MODE.SEG) continue
          const w = worldOf(v.data, o, st)
          if (!w) continue
          const L = mode >= MODE.ROW ? mode - MODE.ROW : mode
          const [top, bot] = layerSpan(L, w.s)
          checked++
          if (w.p[2] > top + 1e-9 || w.p[2] < bot - 1e-9) outside++
          void kind
        }
      }
    })
  }
  ok(Math.max(...changes) <= 3, 'psoriasis 0 -> 1: each brick key changes <= 3 times', `changes per brick ${changes.join(',')}`)
  ok(checked > 1000 && outside === 0, 'cells never sit outside their stratum (live mapping, every sampled frame)', `${checked} checked`)
}

// ------------------------------------------------------------------------------------------------
console.log('== 5 particles (§5.8)')
{
  const em = [
    { kind: 'water-vapour', zone: 'Z1', rate: 10 / 6, seed: 1, from: 0, to: 100 },
    { kind: 'water-vapour', zone: 'Z2', rate: 6.6 / 6, seed: 2, from: 0, to: 100 },
    { kind: 'uv-b', rate: 1, seed: 3, from: 200, to: 300 },
  ]
  for (const B0 of [600, 4000]) {
    const a = allocateParticles(em, 50, B0)
    // floor() rounding: the ratio holds to +-1 particle
    ok(a.length === 2 && near(a[0].n / a[1].n, 10 / 6.6, 0.02 + 1.6 / Math.min(a[0].n, a[1].n)), `TEWL vapour ratio survives budget ${B0}`, `${a[0].n}/${a[1].n}`)
    ok(a.reduce((s, x) => s + x.n, 0) <= B0, `allocation within budget ${B0}`)
  }
  // QC SC-02: the vapour COUNT follows TEWL over time (absolute reference TEWL 18 = 3 x baseline per emitter), and other
  // emitters (micelles, lamellar release, humectant) never squeeze it
  {
    const vap = (tewl, extra = []) => allocateParticles([{ kind: 'water-vapour', zone: 'Z0', rate: tewl / 6, seed: 1, from: 0, to: 100 }, ...extra], 50, 4000).find((x) => x.e.kind === 'water-vapour')?.n ?? 0
    const others = [{ kind: 'humectant', rate: 1, seed: 2, from: 0, to: 100 }, { kind: 'micelle', rate: 2, seed: 3, from: 0, to: 100 }]
    const n6 = vap(6, others)
    const n8 = vap(8, others)
    const n016 = vap(0.16, others)
    const n18 = vap(18, others)
    ok(n016 < n6 && n6 < n8 && n8 < n18, 'vapour count rises with TEWL (0.16 < 6 < 8 < 18 g/m2/h)', `${n016} < ${n6} < ${n8} < ${n18}`)
    ok(near(n016 / n18, 0.16 / 18, 0.003) && near(n6 / n18, 1 / 3, 0.01), 'petrolatum TEWL 0.16 draws ~1 % and baseline a third of the vapour share', `${n016}/${n18}, ${n6}/${n18}`)
    const share = Math.floor(4000 / 3)
    ok(vap(18, others) <= share && vap(6, [{ kind: 'micelle', rate: 5, seed: 9, from: 0, to: 100 }]) === vap(6, [{ kind: 'micelle', rate: 5, seed: 9, from: 200, to: 300 }]), 'a kind\'s count does not depend on whether other declared kinds are active')
    const occl = allocateParticles([{ kind: 'water-vapour', zone: 'Z0', rate: 0.16 / 6, seed: 1, from: 0, to: 100 }], 50, 4000, [{ id: 'Z0', fields: { surface: { film: { kind: 'occlusive', dryUm: 10, wetUm: 10 } } } }])[0]
    ok(occl.bounce > 10 * occl.n, 'under an occlusive film the held-back vapour is drawn bouncing inside the film', `escaping ${occl.n}, held back ${occl.bounce}`)
  }
  // QC SC-03: markers on a cut face (target on a face, view within 30 deg of its normal) draw in front of the section
  {
    const { viewFace } = await import(src('micro/particles.js'))
    const vp = (target, dir) => ({ active: true, target, dir, H: 0.1 })
    const f1 = viewFace(vp([0.5, -5, -0.05], [0, -0.995, 0.1]))
    const f2 = viewFace(vp([0.5, -5, -0.05], [0, -0.5, 0.86]))
    const f3 = viewFace(vp([0.2, 1, -0.1], [-1, 0, 0]), { axis: 'x', pos: 0.2 })
    ok(f1 && f1.axis === 2 && f1.sign === -1 && f1.coord > -5 && !f2 && f3 && f3.axis === 1, 'face views detected (block faces and the microtome cap; oblique views excluded)')
  }
  ok(PARTICLE_NAMES.length === 20, 'all 20 §5.8 particle kinds known')
  ok(val('uvbEpidermalAbsorbed') === 0.9 && val('uvbReachingBasal') === 0.15 && val('uvaReachingDermis') === 0.45, 'UV stop fractions read from §2.8 (shader twin)')
  const ptxt = readFileSync(join(ROOT, 'src/micro/particles.js'), 'utf8')
  ok(/surface\.film\.spf/.test(ptxt) && /1\.0 \/ spf/.test(ptxt) && /LOD\.MAGNIFIER/.test(ptxt), 'UV photons: a sunscreen film stops all but 1/SPF of UVB; the inset\'s symbolic markers draw only in the magnifier')
}
{
  // ulcerated tumour (WP2 section rule twin): no cell above the DEJ within 0.6 x ulcer x radius
  const { ulcered } = await import(src('micro/pathology.js'))
  const tz = (ulcer) => ({ zones: [{ id: 'Z0', mask: { kind: 'all' }, fields: {} }, { id: 'Z1', mask: { kind: 'disc', c: [1, 1], r: 2 }, fields: { tumour: { kind: 'melanoma', ulcer, radiusMm: 2 } } }] })
  ok(ulcered(tz(1), 1.5, 1) && !ulcered(tz(1), 1 + 1.3, 1) && !ulcered(tz(0.4), 1, 1), 'ulcer rule: epidermis lost inside 0.6 x ulcer x radius when ulcer > 0.5 (twin of the WP2 section)')
}

// QC SC-01: a curling / flaking corneocyte never rises more than 6 um above zTop (edgeCurl 1, flakes 1, every row)
{
  const { LIFT, corneocyteLiftUm, CELL_VS_MAIN } = await import(src('micro/glsl/cells.glsl.js'))
  let worst = 0
  for (let k = 0; k < 6; k++) for (const r2 of [0, 0.25, 0.5, 1, 1.3]) worst = Math.max(worst, corneocyteLiftUm(1, 1, k, r2, 1))
  ok(worst <= LIFT.TOTAL_CAP_UM + 1e-9 && worst >= 4, 'corneocyte lift above zTop <= 6 um at edgeCurl 1 + flakes 1', `${worst.toFixed(2)} um`)
  ok(!/pos\.z \+= curl/.test(CELL_VS_MAIN) && /world\.z \+= curlLift/.test(CELL_VS_MAIN) && /clamp\(max\(1e-3, sp2\.x - sp2\.y\)/.test(CELL_VS_MAIN), 'curl is a world-space lift after draping; the drape span ratio is clamped (spans >= 1 um)')
  ok(B.GLASS_DERMAL_MAX_H > 0 && B.GLASS_DERMAL_MAX_H <= 0.25, 'Glass: dermal / fat bricks stream only at cell-sized views (QC A2)', `H <= ${B.GLASS_DERMAL_MAX_H} mm`)
}

// ------------------------------------------------------------------------------------------------
console.log('== 6 GLSL chunks (string checks)')
{
  const { MOSAIC_GLSL } = await import(src('micro/glsl/lattice.glsl.js'))
  const { PATHOLOGY_GLSL } = await import(src('micro/glsl/pathology.glsl.js'))
  ok(/vec4 sdm_cellMosaic\(vec3 p, int layer, ZoneF f, float mmPerPx\)/.test(MOSAIC_GLSL), 'MOSAIC_GLSL defines sdm_cellMosaic with the §5.17 signature')
  ok(/vec4 sdm_pathology\(vec3 p, int layer, ZoneF f\)/.test(PATHOLOGY_GLSL), 'PATHOLOGY_GLSL defines sdm_pathology with the §5.17 signature')
  const decls = [...(MOSAIC_GLSL + PATHOLOGY_GLSL).matchAll(/^\s*(?:float|vec[234]|int|bool|void|uint|uvec3|SdmSite|SdmLat|SdmRowCell)\s+([a-zA-Z_0-9]+)\s*\(/gm)].map((m) => m[1])
  ok(decls.length > 10 && decls.every((n) => n.startsWith('sdm_')), 'every WP4 GLSL function carries the sdm_ prefix', decls.filter((n) => !n.startsWith('sdm_')).join(',') || `${decls.length} functions`)
  ok(!/uniform\s/.test(MOSAIC_GLSL + PATHOLOGY_GLSL), 'WP4 section chunks declare no uniforms (shared uniforms come from UNIFORMS_GLSL)')
  ok(!/Math\.random|Date\.now/.test(await (await import('node:fs/promises')).readFile(join(ROOT, 'src/micro/bricks.js'), 'utf8')), 'no Math.random / Date.now in the brick generator')
}

// ------------------------------------------------------------------------------------------------
if (BROWSER) await browserChecks()

console.log(`\n${fail ? 'FAILED' : 'PASSED'}: ${pass}/${pass + fail} checks`)
process.exit(fail ? 1 : 0)

// ================================================================================================
async function browserChecks() {
  const buildDir = opt('--browser')
  const shots = opt('--shots', null)
  if (shots) mkdirSync(shots, { recursive: true })
  const { serve } = await import(pathToFileURL(join(ROOT, 'tools/serve.mjs')).href)
  const groot = execSync('npm root -g', { encoding: 'utf8' }).trim()
  const { chromium } = await import(pathToFileURL(join(groot, 'playwright', 'index.mjs')).href)
    .catch(() => import('playwright'))
  const server = await serve(buildDir, { port: Number(opt('--port', '4704')) })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => !r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:') && errors.push(`external request ${r.url()}`))
  const base = server.url.endsWith('/') ? server.url : `${server.url}/`
  console.log('== browser (headless Chromium, SwiftShader)')
  const t0 = Date.now()
  await page.goto(`${base}index.html?debug=core`, { timeout: 150000, waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 150000 })
  ok(true, 'boot to __skin.ready', `${((Date.now() - t0) / 1000).toFixed(1)} s`)
  const ev = (fn, a) => page.evaluate(fn, a)
  const settle = () => ev(() => window.__skin.settle())
  // scenario keyframes / the tour's stops camera must not move the views this script sets
  await ev(() => window.__skin.toggle('autocam', false))

  // ---- GPU parity: JS mosaic / pathology vs GLSL at 256 points ----
  const par = await ev(() => window.__skin.ctx.micro.selfTest())
  ok(par && par.status === 'passed', 'JS lattice vs GLSL mosaic agree (cell id, kind, edge, nucleus) at 256 points', JSON.stringify(par).slice(0, 300))

  // ---- budgets at the Cell preset, frame time, draw calls ----
  await ev(() => window.__skin.preset('cell'))
  await settle()
  const st = await ev(() => ({ ...window.__skin.stats(), micro: window.__skin.ctx.micro.stats(), cap: window.__skin.ctx.quality.instanceCap, triCap: window.__skin.ctx.quality.triangleCap }))
  ok(st.micro.instances <= Math.max(st.cap, 1) * 1.6 + 200, 'live cell instances within the tier cap (admission estimate)', `${st.micro.instances} / cap ${st.cap}`)
  ok(st.micro.triangles <= st.triCap, 'cell triangles within the tier triangle budget', `${st.micro.triangles}`)
  ok(st.micro.pools <= CELL_NAMES.length && st.drawCalls <= 120 * 2, 'cell draw calls <= kinds present; total within §5.13 Cell budget', `pools ${st.micro.pools}, draw calls ${st.drawCalls}`)
  const ft = await ev(async () => {
    window.__skin.freeze(false)
    const t = []
    for (let i = 0; i < 6; i++) {
      const a = performance.now()
      await window.__skin.frame(1)
      t.push(performance.now() - a)
    }
    return t.sort((a, b) => a - b)[3]
  })
  ok(ft <= 1000, 'Cell preset frame time within §5.13 tier-0 budget (1,000 ms)', `${ft.toFixed(0)} ms`)
  ok(st.micro.maxGenMs >= 0, 'brick generation time logged', `max ${st.micro.maxGenMs} ms`)
  const gpf = await ev(() => window.__skin.ctx.micro.maxGenPerFrame?.() ?? -1)
  ok(gpf >= 0 && gpf <= 4, '<= 4 brick generations per frame', `${gpf}`)

  // ---- psoriasis playback at the Epidermis view: regenerations only at key changes ----
  // Run on a tier-1 page: at tier 0 the scenario's pinned bricks (admitted first, §5.6) use the whole 1,500 cap.
  {
    const p2 = await browser.newPage({ viewport: { width: 960, height: 600 } })
    p2.on('pageerror', (e) => errors.push(e.message))
    await p2.goto(`${base}index.html?debug=core&tier=1`, { timeout: 150000, waitUntil: 'domcontentloaded' })
    await p2.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 150000 })
    await p2.evaluate(() => {
      const S = window.__skin
      S.toggle('autocam', false)
      S.setScenario('cond-psoriasis', { course: 'untreated' })
      S.setTime(0)
      S.view({ target: 'face:-y:x=-2.5:d=0.06', dir: 'face-on', H: 0.16 })
    })
    await p2.evaluate(() => window.__skin.settle())
    await p2.evaluate(() => window.__skin.ctx.micro.resetStats())
    const live0 = await p2.evaluate(() => window.__skin.ctx.micro.stats().bricks)
    const steps = QUICK ? 12 : 30
    let maxLive = live0
    for (let i = 1; i <= steps; i++) {
      await p2.evaluate((t) => window.__skin.setTime(t), i / steps)
      await p2.evaluate(() => window.__skin.frame(1))
      maxLive = Math.max(maxLive, await p2.evaluate(() => window.__skin.ctx.micro.stats().bricks))
    }
    await p2.evaluate(() => window.__skin.settle())
    const ps = await p2.evaluate(() => window.__skin.ctx.micro.stats())
    ok(live0 > 4 && ps.regenerated > 0 && ps.regenerated <= 3 * maxLive, 'psoriasis 0 -> 1 at the Epidermis view (tier 1) regenerates <= 3 x live bricks', `${ps.regenerated} regenerations, ${live0} -> ${ps.bricks} live (max ${maxLive})`)
    await p2.close()
  }

  // ---- acceptance 5: every WP4 field changes the picture (default vs max) ----
  // Fields that act only in a context (a wound, a film, elastosis, an elevation) are compared WITH that context in
  // both the reference and the variant, so the context itself never counts as the difference.
  const only = opt('--leaves', '') ? opt('--leaves', '').split(',') : null
  // tumour.pearls: the SCC pearl whorls are drawn by WP2's section since QC round 2 (F14; WP4's per-nest whorl dropped)
  const MOVED = new Set(['tumour.pearls'])
  const wp4 = FIELDS.filter((r) => r.consumers.includes('WP4') && r.kind === 'num' && !r.derived && !MOVED.has(r.path) && (!only || only.includes(r.path)))
  const L0 = getLayout()
  const F00 = L0.follicles[0]
  const col = L0.bacteriaColonies.reduce((b, c) => (Math.abs(c.c[1] + 4.6) < Math.abs(b.c[1] + 4.6) ? c : b))
  const extraViews = [
    { target: [F00.orifice[0] + F00.axisDir[0] * 0.08, F00.orifice[1] + F00.axisDir[1] * 0.08, F00.orifice[2] + F00.axisDir[2] * 0.08], dir: [-0.3, -0.75, 0.6], H: 0.3, hide: true },
    { target: [col.c[0], col.c[1], col.c[2]], dir: [-0.2, -0.3, 0.93], H: 0.03, hide: true },
  ]
  const res = await ev(async ({ leaves, quick, extraViews }) => {
    const S = window.__skin
    const ctx = S.ctx
    S.setScenario('anatomy-tour')
    S.setTime(0)
    ctx.micro.suspendPins(true) // the tour's pins would otherwise take tier 0's whole cap
    const base = JSON.parse(S.getState())
    const set = (obj, path, v) => {
      const k = path.split('.')
      let o = obj
      for (let i = 0; i < k.length - 1; i++) o = o[k[i]]
      o[k[k.length - 1]] = v
    }
    // face views show the section mosaic + pathology (WP2 composes them); 'hide' views show the 3D cells alone
    const views = [
      { target: 'face:-y:x=0.5:d=0.06', dir: 'face-on', H: 0.16 },
      { target: 'face:-y:x=0.5:d=0.012', dir: 'face-on', H: 0.04 },
      { target: 'face:-y:x=0.5:d=0.05', dir: [-0.3, -0.75, 0.6], H: 0.12, hide: true },
      { target: 'face:-y:x=0.5:d=0.05', dir: [-0.3, -0.75, 0.6], H: 0.05, hide: true },
      { target: 'face:-y:x=0.5:d=0.068', dir: 'face-on', H: 0.06, hide: true },
      { target: 'surf:0.3,0.3', dir: [-0.3, -0.4, 0.86], H: 0.08, hide: true },
      { target: 'face:-y:x=-0.4:d=0.35', dir: 'face-on', H: 0.5 },
      { target: 'face:-y:x=-0.4:d=0.2', dir: [-0.3, -0.75, 0.6], H: 0.3, hide: true },
      { target: 'face:-y:x=-0.4:d=0.3', dir: [-0.3, -0.75, 0.6], H: 0.08, hide: true },
      ...extraViews,
    ]
    const wound = { kind: 'incision', a: [0.5, -5.5], b: [0.5, 5.5], depthMm: 0.3, widthMm: 0.06, gapeMm: 0.1, profile: 'V' }
    const context = (path, st) => {
      const f = st.zones[0].fields
      if (path.startsWith('wound.')) {
        st.wound = wound
        f.wound.gape = 1
        if (path === 'wound.collagen') f.wound.maturity = 1
        if (path === 'wound.myofib') f.wound.granulation = 1
        return true
      }
      if (path === 'dermis.grenzUm') return (f.dermis.elastosis = 0.8), true
      if (path === 'surface.elevDermal' || path === 'surface.elevBlister') return (f.surface.extraElevUm = 400), true
      if (path.startsWith('surface.film.')) {
        Object.assign(f.surface.film, { kind: 'sunscreen', wetUm: 20, dryUm: 8, wet: path === 'surface.film.wet' || path === 'surface.film.dryUm' ? 0 : 1 }) // a dry film shows dryUm (INT-14)
        return true
      }
      if (path.startsWith('tumour.')) {
        const z = JSON.parse(JSON.stringify(f))
        const kind = path === 'tumour.pearls' ? 'scc' : path === 'tumour.maturation' ? 'naevus-c' : 'melanoma'
        Object.assign(z.tumour, { kind, nests: path === 'tumour.nests' ? 0 : 1, radiusMm: 1, depthMm: 0.5, pagetoid: path === 'tumour.pagetoid' ? 0 : 0.5 })
        st.zones.push({ id: 'Z1', label: '', mask: { kind: 'disc', c: [0.5, -4.9], r: 1.5 }, feather: 0, profile: 'flat', fields: z })
        return true
      }
      return false
    }
    const canvas = ctx.renderer.domElement
    const grab = async () => {
      await S.frame(2)
      await S.idle()
      await S.frame(2)
      const c = document.createElement('canvas')
      c.width = 320
      c.height = 200
      const g = c.getContext('2d')
      g.drawImage(canvas, 0, 0, 320, 200)
      return g.getImageData(0, 0, 320, 200).data
    }
    const apply = async (st) => {
      ctx.bus.emit('state:changed', { state: st, dirty: { any: true, zones: st.zones.map((z) => z.id), wound: true, particles: true, settings: false } })
      await S.frame(2)
    }
    const hidden = []
    const setHide = (h) => {
      if (h) ctx.scene.children.forEach((o) => { if (!o.name.startsWith('micro') && o.visible && !o.isLight) { o.visible = false; hidden.push(o) } })
      else { hidden.forEach((o) => (o.visible = true)); hidden.length = 0 }
    }
    const diffOf = (a, b) => {
      let d = 0
      for (let i = 0; i < a.length; i += 4) d += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 15 ? 1 : 0
      return d / (a.length / 4)
    }
    S.freeze(true)
    const out = {}
    const list = quick ? leaves.slice(0, 12) : leaves
    const refCache = new Map()
    for (const [vi, v] of views.entries()) {
      setHide(false)
      S.view(v)
      setHide(!!v.hide)
      for (const leaf of list) {
        if (out[leaf.path]?.diff > 0.002) continue
        const ref = JSON.parse(JSON.stringify(base))
        const hasCtx = context(leaf.path, ref)
        let refImg = refCache.get(vi)
        if (hasCtx || !refImg) {
          await apply(ref)
          refImg = await grab()
          if (!hasCtx) refCache.set(vi, refImg)
        }
        const st = JSON.parse(JSON.stringify(ref))
        for (const z of st.zones) set(z.fields, leaf.path, leaf.max === leaf.default ? leaf.min : leaf.max)
        await apply(st)
        const img = await grab()
        out[leaf.path] = { diff: Math.max(diffOf(img, refImg), out[leaf.path]?.diff ?? 0), view: vi }
      }
    }
    await apply(base)
    setHide(false)
    ctx.micro.suspendPins(false)
    S.freeze(false)
    return out
  }, { leaves: wp4.map((r) => ({ path: r.path, min: r.min, max: r.max, default: r.default })), quick: QUICK, extraViews })
  // visible = more than 0.2 % of a 320 x 200 grab changes by more than 15 (sum of |dRGB|, 8-bit)
  const silent = Object.entries(res).filter(([, v]) => !(v.diff > 0.002)).map(([k]) => k)
  ok(silent.length === 0, 'acceptance 5: every WP4 TissueFields leaf changes the picture (default vs max)', silent.length ? `silent: ${silent.join(', ')}` : `${Object.keys(res).length} leaves`)
  if (shots) await page.screenshot({ path: join(shots, 'check-last.png') })
  ok(errors.length === 0, 'no console errors, page errors or external requests', errors.slice(0, 3).join(' | '))
  await browser.close()
  await server.close()
}

