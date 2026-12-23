// node tools/check-fibrin.mjs
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene } from 'three'
import { createFibrin } from '../src/micro/fibrin.js'

import { clockOf, createEngine, resolveVariants } from '../src/core/engine.js'
import { getScenario, registerAll } from '../src/scenarios/index.js'
import { CELL } from '../src/core/contract.js'
import { OFF, STRIDE, genContext, InstanceWriter } from '../src/micro/writer.js'
import { MODE } from '../src/micro/rules.js'
import { genWoundCells } from '../src/micro/vascular-cells.js'

function view(axis, pos, H, sign = -1) {
  const camera = new PerspectiveCamera(35, 1.5)
  const target = [0, 0, -0.15]
  const dir = [0, 0, 0]
  target[axis] = pos
  dir[axis] = sign
  camera.position.fromArray(target).setComponent(axis, pos + sign * H)
  return { camera, target, dir, H, mmPerPx: H / 800 }
}

for (const tier of [0, 1, 2]) {
  const main = view(0, -5, 0.1)
  const magnifier = view(1, 1.2, 0.05)
  const ctx = {
    tier, scene: new Scene(), viewports: { main, magnifier },
    uniforms: { uGlass: { value: 0 } }, state: { wound: {} }, display: {},
  }
  createFibrin(ctx)
  const mesh = ctx.scene.getObjectByName('micro-fibrin')
  const draw = vp => {
    mesh.onBeforeRender(null, ctx.scene, vp.camera)
    return mesh.geometry.instanceCount
  }
  const count = draw(main)
  assert(count > 0)
  assert(count * mesh.geometry.index.count / 3 <= [37000, 208000, 369000][tier])
  assert.equal(draw(magnifier), 0)
  ctx.display.microtome = { axis: 'y', pos: 1.2 }
  assert(draw(magnifier) > 0)
  const { uFace, uLower } = mesh.material.uniforms
  assert.deepEqual(uFace.value.toArray().slice(0, 3), [1, 1.2, 1])
  assert.deepEqual(uLower.value.toArray(), [-5, 1.2])
  assert.equal(draw(main), count)
  Object.assign(main, view(1, 5, 0.1, 1))
  assert(draw(main) > 0)
  assert.deepEqual(uFace.value.toArray().slice(0, 3), [1, 5, -1])
  ctx.uniforms.uGlass.value = 1
  assert.equal(draw(main), 0)
  ctx.uniforms.uGlass.value = 0
  Object.assign(main, view(0, -5, 0.8))
  assert.equal(draw(main), 0)
  ctx.state.wound = null
  assert.equal(draw(magnifier), 0)
}
console.log('Fibrin section selection, tier budgets and glass exclusion passed')

// Verify exact tissue-coordinate agreement across horizontal and depth
// boundaries after transfer to the Float32 instance buffers.
const engine = createEngine({})
registerAll(engine)
const def = getScenario('cut-incision')
const variants = resolveVariants(def)
const state = engine.evaluate(def.id, variants, clockOf(def, variants).toT(601))
const y0 = state.wound.a[1] - 0.05
function links(x0, zLo, zHi) {
  const g = genContext(state, { x0, y0, x1: x0 + 0.1, y1: y0 + 0.1 }, 0)
  const writer = new InstanceWriter()
  genWoundCells(g, writer, zLo, zHi)
  const { data, n } = writer.kinds.get(CELL.fibrin)
  return Array.from({ length: n }, (_, i) => {
    const a = data.slice(i * STRIDE + OFF.T, i * STRIDE + OFF.T + 4)
    const b = data.slice(i * STRIDE + OFF.T2, i * STRIDE + OFF.T2 + 4)
    a[3] -= MODE.SEG
    return [a.join(','), b.join(',')]
  })
}
const left = links(-0.1, -0.2, -0.1)
const right = links(0, -0.2, -0.1)
const above = links(-0.1, -0.1, -0.05)
assert.deepEqual(links(-0.1, -0.2, -0.1), left)
assert.equal(new Set(left.map(e => e.join('|'))).size, left.length)
const ends = new Set(left.map(e => e[1]))
assert(right.some(([a]) => ends.has(a)))
assert(above.some(([a]) => ends.has(a)))
const degree = new Map()
for (const link of left) for (const p of link) degree.set(p, (degree.get(p) ?? 0) + 1)
assert([...degree.values()].filter(n => n === 4).length > 50)
console.log('Glass fibrin determinism and connected junctions passed')
