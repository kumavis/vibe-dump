import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters } from '../chapters.js'
import { HAIRLINE, layout, place } from '../sankey.js'

const path = (h, v) => ({ h, v, d: h.slice(1).map(() => null), b: [], n: 0 })
const sets = {
  'a single hop': [path(['A', 'B'], 5)],
  'split and merge': [path(['A', 'B', 'C'], 100), path(['A', 'B', 'D'], 1), path(['E', 'D'], 40), path(['F', 'B', 'D'], 7)],
  'late starters': [path([null, 'M', 'X'], 300), path(['A', 'M'], 20), path([null, 'M', 'Y', 'Z'], 9)],
  'extreme sizes': [path(['Big', 'T'], 16777216), ...Array.from({ length: 40 }, (_, i) => path([`s${i}`, `t${i % 7}`], 256))],
  'back and forth': [path(['A', 'B', 'A', 'B', 'A', 'B'], 10), path(['A', 'B', 'A'], 10), path(['A', 'B', 'C'], 3)],
}
for (const ch of chapters) sets[`chapter ${ch.id}`] = ch.paths

const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} vs ${b}`)
const flat = (view) => JSON.stringify({
  h: view.height, w: view.width, n: view.nodes.map((n) => [n.id, n.y, n.top, n.h, n.x, n.label]),
  r: view.rows.map((r) => [r.w, r.stops.map((s) => [s.node.id, s.yIn, s.yOut])]),
})
const measure = (name, size) => 7 * name.length + (size ? 6 + 7 * size.length : 0)
const sizes = { desktop: { room: 1200, minGap: 120, sideCap: 300, middleCap: 210 }, phone: { room: 370, minGap: 84, sideCap: 190, middleCap: 170, tightGap: 60, tightCap: 150 } }

for (const [name, paths] of Object.entries(sets)) {
  for (const even of [false, true]) {
    const mode = `${name}, ${even ? 'evened out' : 'true to size'}`
    test(`${mode}: nodes`, () => {
      const view = layout(paths, { even })
      assert.equal(flat(view), flat(layout(paths, { even })), 'same input, same drawing')
      for (const r of view.rows) assert.ok(r.w >= HAIRLINE, `row ${r.index} is ${r.w} wide`)
      for (const n of view.nodes) {
        near(n.h, n.rows.reduce((s, r) => s + r.w, 0), `height of ${n.id}`)
        assert.ok(n.y >= 0 && n.y + n.slot <= view.height + 1e-6, `${n.id} is inside the drawing`)
        // Rows tile the bar from top to bottom on both sides.
        for (const key of ['yIn', 'yOut']) {
          let y = n.top
          const stops = n.rows.map((r) => [r.stops.find((s) => s.node === n)[key], r.w]).sort((a, b) => a[0] - b[0])
          for (const [mid, w] of stops) { near(mid - w / 2, y, `${key} in ${n.id}`); y += w }
        }
      }
      for (let c = 0; c < view.columns; c++) {
        const list = view.nodes.filter((n) => n.column === c).sort((a, b) => a.y - b.y)
        for (let i = 1; i < list.length; i++) {
          const a = list[i - 1], b = list[i]
          assert.ok(a.y + a.slot <= b.y + 1e-6, `${a.id} overlaps ${b.id}`)
          assert.ok(a.top + a.h <= b.top + 1e-6, `bar ${a.id} overlaps bar ${b.id}`)
        }
      }
    })
    for (const [device, opts] of Object.entries(sizes)) {
      test(`${mode}: labels on ${device}`, () => {
        const make = () => place(layout(paths, { even }), { ...opts, measure, size: (n) => String(n.v) })
        const view = make()
        assert.equal(flat(view), flat(make()), 'same input, same labels')
        view.xs.slice(1).forEach((x, i) => assert.ok(x - view.xs[i] >= (opts.tightGap ?? opts.minGap) - 1e-6, 'columns keep their distance'))
        const boxes = view.nodes.map((n) => {
          const w = measure(n.label.name, n.label.size), x = n.label.anchor === 'end' ? n.label.x - w : n.label.x
          return { n, x0: x, x1: x + w, y0: n.y + n.slot / 2 - 8.5, y1: n.y + n.slot / 2 + 8.5 }
        })
        for (const a of boxes) {
          assert.ok(a.n.label.name, `${a.n.id} has a label`)
          assert.ok(a.x0 >= 0 && a.x1 <= view.width, `${a.n.id} is not clipped`)
          for (const b of boxes) {
            if (a === b) continue
            const level = a.y0 < b.y1 && b.y0 < a.y1
            assert.ok(!(level && a.x0 < b.x1 && b.x0 < a.x1), `labels ${a.n.id} and ${b.n.id}`)
            const bar = a.y0 < b.n.top + b.n.h && b.n.top < a.y1 && a.x0 < b.n.x + view.nodeWidth && b.n.x < a.x1
            assert.ok(!bar, `label ${a.n.id} on bar ${b.n.id}`)
          }
        }
      })
    }
  }
}

test('a crossing that a swap can remove is removed', () => {
  const view = layout([path(['A', 'X'], 5), path(['B', 'Y'], 5), path(['C', 'Z'], 9), path(['A', 'Z'], 1)])
  const y = (id) => view.nodes.find((n) => n.id === id).y
  const hops = [['A', 'X'], ['B', 'Y'], ['C', 'Z'], ['A', 'Z']].map(([a, b]) => [y(`0|${a}`), y(`1|${b}`)])
  for (const a of hops) for (const b of hops) assert.ok((a[0] - b[0]) * (a[1] - b[1]) >= 0)
})

test('labels drop the number first, then shorten the name', () => {
  const show = (room, name, size = '12345') => place(layout([path(['A', name, 'C'], 1)]), {
    room, measure, size: (n) => (n.column === 1 ? size : ''), minGap: 20, sideCap: 50, middleCap: 50,
  }).nodes.find((n) => n.column === 1).label
  assert.deepEqual([show(900, 'Middle').name, show(900, 'Middle').size], ['Middle', '12345'])
  assert.deepEqual([show(100, 'Middle').name, show(100, 'Middle').size], ['Middle', ''])
  assert.match(show(100, 'A very long holder name').name, /^A .*…$/)
  assert.equal(show(900, 'Middle', '').size, '')
})
