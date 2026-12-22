// node tools/check-organic.mjs
// Verify the deep layer interfaces and slider mapping without a renderer.
import assert from 'node:assert/strict'
import { val, DERIVED } from '../src/data/anatomy.js'
import { baselineState } from '../src/core/state.js'
import { deepBoundaries, layerStackF, remapDepth } from '../src/core/layers.js'

const interfaces = ['dermBot', 'satBot', 'sfBot', 'datBot', 'dfBot', 'zBottom']
const layerOrder = ['zTop', 'scBot', 'dej', 'papBot', ...interfaces]
const side = 10
const bottom = -val('blockDepthMm')
const defaultH = val('hypodermisMm')
const sfThickness = val('superficialFasciaMm')
const dfThickness = val('deepFasciaMm')
const satShare = val('satMm') / (val('satMm') + val('datMm'))
const steps = 24
const probeStep = 0.001
const fractions = [0, 0.25, 0.5, 0.75, 1]

function nominalColumn(h) {
  const dermBot = -DERIVED.skinTotalMm
  const satBot = dermBot - (h - sfThickness) * satShare
  const sfBot = satBot - sfThickness
  const datBot = dermBot - h
  return [dermBot, satBot, sfBot, datBot, datBot - dfThickness, bottom]
}

function interpolate(a, b, fraction) {
  return a + (b - a) * fraction
}

function close(actual, expected, tolerance, message) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: expected ${expected}, got ${actual}`)
}

const baseline = nominalColumn(defaultH)
for (let h = 2; h <= 8; h += 0.5) {
  const state = baselineState({ hypodermisMm: h })
  const fields = state.zones[0].fields
  const nominal = nominalColumn(h)
  for (const [index, depth] of deepBoundaries(h).entries()) {
    close(-depth, nominal[index], 1e-9, `h=${h} nominal ${interfaces[index]}`)
  }

  for (let layer = 0; layer < baseline.length - 1; layer++) {
    for (const fraction of fractions) {
      const z = interpolate(baseline[layer], baseline[layer + 1], fraction)
      const expected = interpolate(nominal[layer], nominal[layer + 1], fraction)
      close(remapDepth(z, h), expected, 1e-9, `h=${h} nominal ${interfaces[layer]} fraction ${fraction}`)
    }
  }
  for (const z of [0.05, -0.5, bottom - 0.1]) {
    assert.equal(remapDepth(z, h), z, `h=${h} nominal remap outside deep layers`)
  }

  const moments = interfaces.slice(0, -1).map(() => ({ min: Infinity, max: -Infinity, sum: 0 }))
  for (let row = 0; row <= steps; row++) {
    const y = side * (row / steps - 0.5)
    for (let col = 0; col <= steps; col++) {
      const x = side * (col / steps - 0.5)
      const location = `h=${h} at (${x.toFixed(3)}, ${y.toFixed(3)})`
      const stack = layerStackF(x, y, fields, state)
      const nearX = layerStackF(x + (col === steps ? -probeStep : probeStep), y, fields, state)
      const nearY = layerStackF(x, y + (row === steps ? -probeStep : probeStep), fields, state)
      assert.equal(stack.zBottom, bottom, `fixed bottom ${location}`)
      for (let i = 1; i < layerOrder.length; i++) {
        const [upper, lower] = [layerOrder[i - 1], layerOrder[i]]
        assert.ok(stack[upper] > stack[lower], `${upper} must be above ${lower} ${location}`)
      }

      for (let layer = 0; layer < moments.length; layer++) {
        const key = interfaces[layer]
        const depth = stack[key]
        const moment = moments[layer]
        moment.min = Math.min(moment.min, depth)
        moment.max = Math.max(moment.max, depth)
        // Trapezoidal weights let the grid cover both block faces and the full interior evenly.
        const edgeX = col === 0 || col === steps
        const edgeY = row === 0 || row === steps
        moment.sum += depth * (edgeX ? 0.5 : 1) * (edgeY ? 0.5 : 1)
        close(nearX[key], depth, 0.003, `${key} continuity along x ${location}`)
        close(nearY[key], depth, 0.003, `${key} continuity along y ${location}`)

        const lower = stack[interfaces[layer + 1]]
        for (const fraction of fractions) {
          const z = interpolate(baseline[layer], baseline[layer + 1], fraction)
          const expected = interpolate(depth, lower, fraction)
          close(remapDepth(z, h, x, y), expected, 1e-9, `local ${key} fraction ${fraction} ${location}`)
        }
      }
    }
  }

  for (const [index, { min, max, sum }] of moments.entries()) {
    const key = interfaces[index]
    const mean = sum / (steps * steps)
    assert.ok(max - min >= 0.005, `h=${h} ${key} must vary over the block`)
    close(mean, nominal[index], 0.06, `h=${h} mean ${key}`)
  }

  console.log(`h=${h} mm: 625 columns passed layer ordering, continuity, depth and slider checks`)
}
