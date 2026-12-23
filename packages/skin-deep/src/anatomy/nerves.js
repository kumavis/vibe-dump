// src/anatomy/nerves.js — WP2. Dermal nerves (SPEC §2.6, §2.10): the superficial (0.18 mm) and deep (1.2 mm) nerve
// plexuses following the vessels (fascicles 60 um), and the cutaneous nerve branch (posterior antebrachial cutaneous
// n., 0.3 mm, in the SAT at 3.3 mm, along x). Intraepidermal fibres are cell-scale (WP4 bricks); lanceolate palisades
// belong to WP3; the receptor twigs are in receptors.js.

import { val } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD, KIND } from '../core/contract.js'
import { remapDepth } from '../core/layers.js'
import { plexusPath, registerPath, createMesher, createTiledMesher } from './tube.js'
import { tubeMaterial, tileMeshes } from './materials.js'

const FASCICLE_R = val('dermalFascicleUm') / 2000
const CUT_R = val('cutaneousNerveOdMm') / 2
const HALF = 5

export function nervesData(layout) {
  const edges = (net) => net.edges.map((e) => ({ a: net.nodes[e.a], b: net.nodes[e.b], path: plexusPath(net, e), r: e.odUm / 2000 }))
  return { sup: edges(layout.nervePlexusSup), deep: edges(layout.nervePlexusDeep), cut: layout.cutNerve }
}

export function registerNerves(ctx, data, addCap) {
  for (const e of data.sup) registerPath(addCap, e.path, { ra: e.r, rb: e.r, kind: KIND.NERVE_FASCICLE, id: 'nervePlexusSup', priority: 5 })
  for (const e of data.deep) registerPath(addCap, e.path, { ra: e.r, rb: e.r, kind: KIND.NERVE_FASCICLE, id: 'nervePlexusDeep', priority: 5 })
  const p = data.cut.path
  for (let i = 0; i + 1 < p.length; i++) addCap({ a: p[i], b: p[i + 1], ra: CUT_R, rb: CUT_R, kind: KIND.CUTANEOUS_NERVE, id: 'NERVE0', priority: 9 })
  // NERVE0@x: point of the nerve at x (mm, default 0), at the live hypodermis
  ctx.anchors.set('NERVE0', (x) => {
    const xx = Math.max(-HALF, Math.min(HALF, typeof x === 'number' ? x : 0))
    for (let i = 0; i + 1 < p.length; i++) {
      if ((p[i][0] - xx) * (p[i + 1][0] - xx) <= 0) {
        const t = p[i + 1][0] === p[i][0] ? 0 : (xx - p[i][0]) / (p[i + 1][0] - p[i][0])
        const q = [0, 1, 2].map((k) => p[i][k] + t * (p[i + 1][k] - p[i][k]))
        return [q[0], q[1], remapDepth(q[2], ctx.state?.settings?.hypodermisMm ?? 3.5, q[0], q[1])]
      }
    }
    return null
  })
  const I = INVENTORY
  ctx.inventory.set(I.supNervePlexus, 1)
  ctx.inventory.set(I.deepNervePlexus, 1)
  ctx.inventory.set(I.cutaneousNerve, data.cut ? 1 : 0)
}

export function buildNerves(ctx, group, data) {
  const tier = ctx.tier ?? 0
  const plex = createTiledMesher({ radial: tier === 0 ? 3 : 6, radialLarge: tier === 0 ? 4 : 10, largeR: 0.035 })
  // (QC A15) a plexus edge ending at a node no other edge reaches (a branch that leaves the network toward its end
  // organs) tapers to a fine twig instead of a flat cut stub; edges between network nodes keep the joint overlap
  const deg = new Map()
  const key = (p) => p.map((v) => v.toFixed(5)).join(',')
  for (const e of [...data.sup, ...data.deep]) for (const p of [e.a, e.b]) deg.set(key(p), (deg.get(key(p)) ?? 0) + 1)
  const edge = (e) => {
    const ta = deg.get(key(e.a)) === 1
    const tb = deg.get(key(e.b)) === 1
    if (!ta && !tb) return plex.tube(e.path, e.r, { color: LIVING.nerve.hex, caps: true })
    const pts = e.path.length === 2 ? [e.a, e.a.map((v, i) => (v + e.b[i]) / 2), e.b] : e.path
    const radii = []
    for (let i = 0; i < pts.length; i++) {
      const t = i / (pts.length - 1)
      const fa = ta ? Math.min(1, 0.2 + (0.8 * t) / 0.5) : 1
      const fb = tb ? Math.min(1, 0.2 + (0.8 * (1 - t)) / 0.5) : 1
      radii.push(e.r * Math.min(fa, fb))
    }
    plex.tube(pts, radii, { color: LIVING.nerve.hex, caps: true })
  }
  for (const e of data.sup) edge(e)
  for (const e of data.deep) edge(e)
  const cut = createMesher({ radial: tier === 0 ? 8 : 14 })
  cut.tube(data.cut.path, CUT_R, { color: LIVING.nerve.hex })
  const pm = tubeMaterial(ctx, { vertexColors: true, roughness: 0.5, key: 'nerve-plexus' })
  ctx.lod.register(pm, 1)
  const meshes = [...tileMeshes(plex.build(), pm, 'nerve-plexuses', LOD.L1, ctx), ...tileMeshes([cut.build()], tubeMaterial(ctx, { vertexColors: true, roughness: 0.5, key: 'cutaneous-nerve' }), 'cutaneous-nerve', LOD.L0, ctx)]
  for (const m of meshes) group.add(m)
  return { meshes, triangles: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0) }
}
