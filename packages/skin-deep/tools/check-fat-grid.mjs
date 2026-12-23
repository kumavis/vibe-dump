// node tools/check-fat-grid.mjs — compare the section's two closest SAT
// seeds with an exhaustive scan, including faces and bin boundaries.
import assert from 'node:assert/strict'
import { getLayout } from '../src/core/layout.js'
import { deepBoundaries, remapDepth } from '../src/core/layers.js'
import { GRID_ROWS, binSatSeeds, SAT_Z_SCALE } from '../src/anatomy/fat-grid.js'

const { fatSeedsSat: sat, fatSeedsDat: dat } = getLayout()
const width = sat.length + dat.length
const data = new Float32Array(GRID_ROWS * width * 4)
let seed = 12345
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}

function nearest(x, y, z, base, count) {
  let first = Infinity
  let second = Infinity
  let a, b
  for (let j = base; j < base + count * 4; j += 4) {
    const d = (x - data[j]) ** 2 + (y - data[j + 1]) ** 2 + ((z - data[j + 2]) * SAT_Z_SCALE) ** 2
    if (d < first) {
      second = first
      b = a
      first = d
      a = data[j + 3]
    } else if (d < second) {
      second = d
      b = data[j + 3]
    }
  }
  return [a, b]
}

for (const h of [2, 2.5, 3.5, 5, 6.75, 8]) {
  sat.forEach(([x, y, z], i) => data.set([x, y, remapDepth(z, h, x, y), i], i * 4))
  binSatSeeds(data, width, sat.length)
  const [top, bottom] = deepBoundaries()
  let total = 0
  const samples = 20000
  for (let i = 0; i < samples; i++) {
    const x = i % 5 === 0 ? (i % 2 ? 5 : -5) : 10 * random() - 5
    const y = i % 5 === 1 ? (i % 2 ? 5 : -5) : 10 * random() - 5
    const z = remapDepth(-top - random() * (bottom - top), h, x, y)
    const zCell = Math.floor(-z - 1)
    // The shader keeps the exhaustive row for depths outside the bins.
    const row = zCell >= 0 && zCell < (GRID_ROWS - 1) / 100
      ? 1 + Math.min(9, Math.floor(x + 5)) + 10 * Math.min(9, Math.floor(y + 5)) + 100 * zCell
      : 0
    const base = row * width * 4
    const count = row ? data[base] : sat.length
    total += count
    assert.deepEqual(nearest(x, y, z, row ? base + 4 : 0, count), nearest(x, y, z, 0, sat.length))
  }
  console.log(`${h} mm: ${samples} pairs matched, ${(total / samples).toFixed(2)} of ${sat.length} seeds on average`)
}
