// Run with node tools/check-label-motion.mjs. Sweep projections across slot
// boundaries and past a panel without requiring a WebGL context.
import assert from 'node:assert/strict'
import { declutter } from '../src/ui/labels.js'

const bounds = { x0: 0, y0: 0, x1: 800, y1: 600 }
const label = (id, ax, ay) => ({ id, ax, ay, w: 90, h: 26, chip: true, priority: 5 })
let last = new Map()
function frame(cands, options = {}) {
  const result = declutter(cands.map((k) => ({ ...k, previous: last.get(k.id) })), { bounds, ...options })
  const visible = result.filter((r) => r.placed)
  last = new Map(visible.map((r, rank) => [r.id, { ...r, rank }]))
  return visible
}

// Once placed, crossing the screen centre should never flip the leader.
for (let x = 260; x <= 550; x++) {
  const [r] = frame([label('a', x, 300)])
  assert.equal(r.x - x, -112)
  assert.equal(r.y, 287)
}

// Equal-priority challengers should not steal a slot as distances swap.
// A highlight still wins immediately.
const pair = [label('a', 550, 300), label('b', 399, 300)]
assert.equal(frame(pair, { cap: 1 })[0].id, 'a')
pair[1].highlighted = true
assert.equal(frame(pair, { cap: 1 })[0].id, 'b')

// A label tracks its pin until the panel edge, then slides along it.
last.clear()
const panel = { x: 720, y: 0, w: 80, h: 600 }
let prev
for (let x = 550; x <= 610; x++) {
  const [a, b] = frame([label('a', x, 300), label('b', x, 350)], { obstacles: [panel] })
  assert.ok(a.x + a.w < panel.x && b.x + b.w < panel.x)
  assert.ok(a.y + a.h <= b.y || b.y + b.h <= a.y || a.x + a.w <= b.x || b.x + b.w <= a.x)
  if (prev) assert.ok(Math.hypot(a.x - prev.x, a.y - prev.y) <= 4)
  prev = a
}
// A diagonal leader shortens as a phone label reaches the left edge.
// Keep the label on this edge instead of re-centring it under the pin.
last.set('pore', { ax: 110, ay: 336, x: 4, y: 351.5 })
const [pore] = frame([{ ...label('pore', 108, 337), w: 96, h: 44 }], {
  bounds: { x0: 4, y0: 4, x1: 386, y1: 570 },
})
assert.equal(pore.x, 4)
assert.ok(Math.abs(pore.y - 351.5) < 10)
console.log('Label motion, priority, panel clearance and collision checks passed')
