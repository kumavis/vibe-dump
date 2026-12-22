// node tools/check-immune-packing.mjs
import assert from 'node:assert/strict'
import { getLayout } from '../src/core/layout.js'
import { val } from '../src/data/anatomy.js'
import { follicleModel } from '../src/anatomy/pilo/follicle.js'
import { PUS_DISTEND } from '../src/anatomy/pilo/glsl/hair.glsl.js'
import { canalCells, genEpidermalNeutrophils } from '../src/micro/immune-cells.js'
import { RULE } from '../src/micro/rules.js'
import { createGeometries } from '../src/micro/geometries.js'

const r = val('neutrophilUm') / 2000
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
for (const id of ['F01', 'F02', 'F08', 'F11']) {
  const m = follicleModel(getLayout().follicles.find(f => f.id === id))
  const bins = new Map()
  const thresholds = []
  canalCells(m, (p, rank) => {
    const v = p.map((x, i) => x - m.o[i])
    const t = dot(v, m.a)
    const rho = Math.sqrt(dot(v, v) - t * t)
    assert(t >= r - 1e-9 && t <= m.tDuct - r + 1e-9)
    assert(rho >= m.shaftR + r - 1e-9)
    assert(rho + r <= 0.97 * m.lumenAt(t) * (1 + PUS_DISTEND * rank) + 1e-9)
    const k = Math.floor(t / (2 * r))
    const row = bins.get(k) ?? []
    for (const q of row) assert(Math.hypot(...q.map((x, i) => x - p[i])) > 2 * r - 1e-9)
    row.push(p)
    bins.set(k, row)
    thresholds.push(rank)
  })
  const counts = [0, 0.2, 0.5, 1].map(u => thresholds.filter(t => t < u).length)
  assert.equal(counts[0], 0)
  assert(counts.slice(1).every((n, i) => n > counts[i]))
  console.log(id, 'packed cells at 0%, 20%, 50% and full distension', counts)
}

// Members must neither double nor disappear at brick boundaries.
function clusters(x0, x1) {
  const cells = []
  genEpidermalNeutrophils({ x0, x1, y0: -0.5, y1: 0.5, birth: 0 }, {
    add(kind, d, b, rx, ry, rz, pos, [, rank, rule]) {
      assert([RULE.MUNRO, RULE.KOGOJ].includes(rule))
      assert(pos[2] > 0 && pos[2] < 1)
      cells.push([rule, rank, ...pos].join('/'))
    },
  })
  return cells
}
const all = clusters(-0.5, 0.5)
assert(all.length > 500)
assert.equal(new Set(all).size, all.length)
assert.deepEqual([...clusters(-0.5, 0), ...clusters(0, 0.5)].sort(), all.sort())
for (const tier of [0, 1, 2]) {
  const { disc } = createGeometries(tier)
  const xyz = disc.attributes.position
  let peak = 0
  for (let i = 0; i < xyz.count; i++) peak = Math.max(peak, xyz.getZ(i))
  assert.equal(peak, 1, 'RBC rim receives its physical thickness exactly once')
  assert(xyz.getZ(0) > 0 && xyz.getZ(0) < peak / 2)
}
console.log('Canal packing, cluster partition and red cell thickness passed')
