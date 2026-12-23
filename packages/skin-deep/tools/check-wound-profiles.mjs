// node tools/check-wound-profiles.mjs — independent cut walls and the visible picking surface.
import assert from 'node:assert/strict'
import { createEngine, resolveVariants, clockOf } from '../src/core/engine.js'
import { registerAll, getScenario } from '../src/scenarios/index.js'
import { wallSite, halfWidth, floorDepth, woundColumn, woundCavityTop } from '../src/core/wound.js'
import { createSolid, intersectSolid } from '../src/core/pick.js'
import { sampleTissue } from '../src/core/zones.js'

const engine = createEngine({})
registerAll(engine)
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`)
for (const direction of ['along-arm', 'around-arm']) {
  for (const [id, closure] of [['cut-incision'], ['cut-laceration', 'sutured'], ['cut-laceration', 'open']]) {
    const def = getScenario(id)
    const v = resolveVariants(def, closure ? { direction, closure } : { direction })
    const clock = clockOf(def, v)
    for (const sec of [0, 5, 180, 600, 3600, 86400, 864000, 31536000]) {
      const state = engine.evaluate(id, v, clock.toT(sec))
      const w = state.wound
      const solid = createSolid(() => state, () => null)
      solid.refresh()
      const point = (a, u) => direction === 'along-arm' ? [a, w.a[1] + u] : [w.a[0] + u, a]
      const widths = []
      let asymmetric = false
      for (const a of [-5, -4.8, -3, -1, 0.25, 1.3, 2.5, 4.8]) {
        const f = sampleTissue(state, ...point(a, 0))
        const sites = [-1, 1].map(sign => wallSite(w, ...point(a, sign)))
        const rim = sites.map(site => halfWidth(w, f, 0, site))
        near(rim[0] + rim[1], (w.widthMm + w.gapeMm * f.wound.gape) * (1 - f.wound.contraction))
        const middle = sites.map(site => halfWidth(w, f, 0.5 * w.depthMm, site))
        asymmetric ||= Math.abs(middle[0] - middle[1]) > 0.01 * rim[0]
        widths.push(middle[0] / rim[0])
        for (const site of sites) {
          near(floorDepth(w, f, 0, site), w.depthMm)
          let previous = Infinity
          for (let i = 1; i < 40; i++) {
            const d = w.depthMm * i / 40
            const u = halfWidth(w, f, d, site)
            assert.ok(u < previous)
            near(floorDepth(w, f, u, site), d)
            near(woundCavityTop(u, d, w, f, site), 0)
            previous = u
          }
        }
      }
      assert.ok(asymmetric && Math.max(...widths) - Math.min(...widths) > 0.02)
      const p = point(0.25, 0.4 * woundColumn(...point(0.25, 0), state).hw0)
      const col = woundColumn(...p, state)
      const hit = intersectSolid(solid, [...p, 1], [0, 0, -1], { step: 0.025 })
      near(hit.point[2], col.surfaceZ)
      if (sec === 0) near(hit.point[2], col.floorZ)
      if (sec === 600) near(hit.point[2], col.clotTopZ)
      if (sec >= 86400) near(hit.point[2], col.zTop)
    }
    console.log(id, direction, closure ?? '', 'passed')
  }
}
