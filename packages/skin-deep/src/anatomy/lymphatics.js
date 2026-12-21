// src/anatomy/lymphatics.js — WP2. Lymphatics (SPEC §2.5, §2.10): the initial lymphatic network (Voronoi-edge net at
// 0.28 mm, 40 um, no valves, never in the papillae) and the 4 valved collectors (100 um, from 1.0 mm down along the
// septa, valves every 0.5 mm drawn as the sinus bulge each valve makes). Translucent pale (lymphatic, alpha 0.35).

import { val } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD, KIND } from '../core/contract.js'
import { createTiledMesher, mapToLive, resample, vec } from './tube.js'
import { tubeMaterial, tileMeshes } from './materials.js'

const INIT_R = val('lymphInitialOdUm') / 2000
const COLL_R = val('lymphCollectorOdUm') / 2000
const VALVE_BULGE = 1.25 // design: sinus widening at a valve (x radius)
const VALVE_HALF_MM = 0.04 // design: half length of the bulge

export function lymphaticsData(layout) {
  const net = layout.lymphNet.edges.map((e) => ({ a: layout.lymphNet.nodes[e.a], b: layout.lymphNet.nodes[e.b] }))
  const collectors = layout.lymphCollectors.map((c) => {
    const pts = resample(c.path, 0.02)
    let s = 0
    const along = pts.map((p, i) => (i ? (s += vec.len(vec.sub(p, pts[i - 1]))) : 0))
    const radii = along.map((a) => {
      let r = COLL_R
      for (const v of c.valvesAtMm) {
        const d = Math.abs(a - v)
        if (d < VALVE_HALF_MM) r = Math.max(r, COLL_R * (1 + (VALVE_BULGE - 1) * Math.cos((d / VALVE_HALF_MM) * Math.PI * 0.5)))
      }
      return r
    })
    return { id: c.id, pts, radii, valvesAtMm: c.valvesAtMm }
  })
  return { net, collectors }
}

export function registerLymphatics(ctx, data, addCap) {
  for (const e of data.net) addCap({ a: e.a, b: e.b, ra: INIT_R, rb: INIT_R, kind: KIND.LYMPH_INITIAL, id: 'lymphNet', priority: 5 })
  for (const c of data.collectors) {
    for (let i = 0; i + 1 < c.pts.length; i++) addCap({ a: c.pts[i], b: c.pts[i + 1], ra: c.radii[i], rb: c.radii[i + 1], kind: KIND.LYMPH_COLLECTOR, id: c.id, priority: 6 })
    ctx.anchors.set(c.id, () => mapToLive(c.pts[Math.floor(c.pts.length / 2)], ctx.state))
  }
  ctx.inventory.set(INVENTORY.lymphInitialNetwork, 1)
  ctx.inventory.set(INVENTORY.lymphCollectors, data.collectors.length)
}

export function buildLymphatics(ctx, group, data) {
  const m = createTiledMesher({ radial: (ctx.tier ?? 0) === 0 ? 3 : 6, radialLarge: (ctx.tier ?? 0) === 0 ? 5 : 8 })
  for (const e of data.net) m.tube([e.a, e.b], INIT_R, { color: LIVING.lymphatic.hex, extend: INIT_R })
  for (const c of data.collectors) m.tube(c.pts, c.radii, { color: LIVING.lymphatic.hex })
  const mat = tubeMaterial(ctx, { vertexColors: true, roughness: 0.25, transparent: true, opacity: LIVING.lymphatic.alpha, depthWrite: false, key: 'lymph' })
  ctx.lod.register(mat, 1)
  const meshes = tileMeshes(m.build(), mat, 'lymphatics', LOD.L1, ctx)
  for (const mesh of meshes) {
    mesh.renderOrder = 3
    group.add(mesh)
  }
  return { meshes, triangles: meshes.reduce((s, x) => s + x.geometry.index.count / 3, 0) }
}
