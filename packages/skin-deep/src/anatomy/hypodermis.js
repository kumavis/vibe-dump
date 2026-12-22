// src/anatomy/hypodermis.js — WP2. Subcutaneous fat, superficial fascia, deep fascia (SPEC §2.7, §2.10).
// Fat lobules are the 3D Voronoi cells of the layout seeds (70 SAT seeds, vertically elongated x1.4; 16 flat DAT
// seeds, 2.5 x 0.6 mm). The section shader evaluates the same Voronoi analytically (lobules + 40 / 20 um septa); here
// the cells are built as convex polyhedra (box clipped by bisector planes in the scaled metric) so that Glass mode can
// show the septa as sheets ("fat shows only septa", §5.7) and the vessel feeders can run in them. The superficial
// fascia (0.4 mm) and the deep fascia (0.7 mm, three crossed sublayers) are drawn in Glass mode as translucent sheets
// at their live depths (hypodermis slider via sd_deepBoundary in the vertex shader).

import { Mesh } from 'three'
import { val, DERIVED } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD } from '../core/contract.js'
import { createMesher, vec } from './tube.js'
import { tubeMaterial } from './materials.js'
import { STYLE } from '../data/style.js'

const HALF = 5
const B = DERIVED.boundaryDepthMm
const DAT_L = val('datLobuleMm')
export const SAT_ZSCALE = 1 / 1.4 // §2.7 satLobuleMm note: vertically elongated x1.4
export const DAT_ZSCALE = DAT_L[0] / DAT_L[1] // flat 2.5 x 0.6

// ---- convex polyhedron clipping (faces as polygons; caps rebuilt on each plane) ----
function clipPolygon(pts, n, c) {
  const out = []
  const cut = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    const da = vec.dot(n, a) - c
    const db = vec.dot(n, b) - c
    if (da <= 0) out.push(a)
    if ((da <= 0) !== (db <= 0)) {
      const t = da / (da - db)
      const p = vec.add(a, vec.scale(vec.sub(b, a), t))
      out.push(p)
      cut.push(p)
    }
  }
  return { out, cut }
}

function clipPoly(faces, n, c, tag) {
  let any = false
  for (const f of faces) for (const p of f.pts) if (vec.dot(n, p) - c > 0) any = true
  if (!any) return faces
  const res = []
  const capPts = []
  for (const f of faces) {
    const { out, cut } = clipPolygon(f.pts, n, c)
    if (out.length >= 3) res.push({ pts: out, tag: f.tag })
    capPts.push(...cut)
  }
  // cap polygon: unique cut points ordered around their centroid in the plane
  const uniq = []
  for (const p of capPts) if (!uniq.some((q) => vec.len(vec.sub(p, q)) < 1e-9)) uniq.push(p)
  if (uniq.length >= 3) {
    const cen = vec.scale(uniq.reduce((s, p) => vec.add(s, p), [0, 0, 0]), 1 / uniq.length)
    const nn = vec.norm(n)
    const u = vec.norm(Math.abs(nn[2]) < 0.9 ? vec.cross(nn, [0, 0, 1]) : vec.cross(nn, [1, 0, 0]))
    const v = vec.cross(nn, u)
    uniq.sort((p, q) => Math.atan2(vec.dot(vec.sub(p, cen), v), vec.dot(vec.sub(p, cen), u)) - Math.atan2(vec.dot(vec.sub(q, cen), v), vec.dot(vec.sub(q, cen), u)))
    res.push({ pts: uniq, tag })
  }
  return res
}

function boxFaces(x0, x1, y0, y1, z0, z1) {
  const P = (x, y, z) => [x, y, z]
  return [
    { pts: [P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), P(x1, y0, z0)], tag: -1 },
    { pts: [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tag: -1 },
    { pts: [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], tag: -1 },
    { pts: [P(x0, y1, z0), P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0)], tag: -1 },
    { pts: [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], tag: -1 },
    { pts: [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], tag: -1 },
  ]
}

/**
 * voronoiCells(seeds, zScale, zTop, zBottom) -> [{ seed, faces: [{ pts (real coords), tag }] }]: 3D Voronoi cells of
 * `seeds` in the metric (x, y, z * zScale), clipped to the block footprint and the layer slab.
 */
export function voronoiCells(seeds, zScale, zTop, zBottom) {
  const S = seeds.map((p) => [p[0], p[1], p[2] * zScale])
  return S.map((si, i) => {
    let faces = boxFaces(-HALF, HALF, -HALF, HALF, zBottom * zScale, zTop * zScale)
    for (let j = 0; j < S.length; j++) {
      if (j === i) continue
      const sj = S[j]
      const n = vec.sub(sj, si)
      const c = (vec.dot(sj, sj) - vec.dot(si, si)) / 2
      faces = clipPoly(faces, n, c, j)
      if (!faces.length) break
    }
    return { seed: i, faces: faces.map((f) => ({ pts: f.pts.map((p) => [p[0], p[1], p[2] / zScale]), tag: f.tag })) }
  })
}

/** Septa (each shared Voronoi facet once) of the SAT and DAT lobules at baseline depth. */
export function hypodermisData(layout) {
  const sat = voronoiCells(layout.fatSeedsSat, SAT_ZSCALE, -B.dermBot, -B.satBot)
  const dat = voronoiCells(layout.fatSeedsDat, DAT_ZSCALE, -B.sfBot, -B.datBot)
  const septa = (cells, layer) => cells.flatMap((c) => c.faces.filter((f) => f.tag > c.seed).map((f) => ({ pts: f.pts, layer, a: c.seed, b: f.tag })))
  return { sat, dat, septa: [...septa(sat, 'SAT'), ...septa(dat, 'DAT')] }
}

/** Nearest two seeds of a set and the bisector point of p (scaled metric): used to route vessel feeders into septa. */
export function projectToSeptum(p, seeds, zScale) {
  const q = [p[0], p[1], p[2] * zScale]
  let i1 = -1
  let i2 = -1
  let d1 = Infinity
  let d2 = Infinity
  seeds.forEach((s, i) => {
    const d = (s[0] - q[0]) ** 2 + (s[1] - q[1]) ** 2 + (s[2] * zScale - q[2]) ** 2
    if (d < d1) {
      d2 = d1
      i2 = i1
      d1 = d
      i1 = i
    } else if (d < d2) {
      d2 = d
      i2 = i
    }
  })
  const s1 = [seeds[i1][0], seeds[i1][1], seeds[i1][2] * zScale]
  const s2 = [seeds[i2][0], seeds[i2][1], seeds[i2][2] * zScale]
  const n = vec.sub(s2, s1)
  const c = (vec.dot(s2, s2) - vec.dot(s1, s1)) / 2
  const t = (vec.dot(n, q) - c) / vec.dot(n, n)
  const r = vec.sub(q, vec.scale(n, t))
  return [r[0], r[1], r[2] / zScale]
}

/** Inventory rows owned by the hypodermis (§2.10). */
export function registerHypodermis(ctx) {
  const L = ctx.layout
  ctx.inventory.set(INVENTORY.satLobules, L.fatSeedsSat.length)
  ctx.inventory.set(INVENTORY.datLobules, L.fatSeedsDat.length)
  ctx.inventory.set(INVENTORY.panniculusCarnosus, val('panniculusCarnosus')) // absent in the human forearm
  ctx.inventory.set(INVENTORY.apocrine, 0) // §7.2: never on this block
  ctx.inventory.set(INVENTORY.apoeccrine, 0)
}

/** Glass-mode meshes: septa sheets, superficial and deep fascia sheets, the dermis-fat interface. */
export function buildHypodermis(ctx, group, data) {
  const deep = () => [0, 0, 0]
  const m = createMesher()
  for (const s of data.septa) m.polygon(s.pts, { color: LIVING.septumFascia.hex, mapFn: deep })
  const septa = new Mesh(m.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.35, transparent: true, opacity: 0.45 * STYLE.glass.sheetOpacity[0], depthWrite: false, key: 'septa' }))
  septa.name = 'fat-septa'
  septa.renderOrder = 4
  // fascial sheets at the live deep boundaries (aMap mode 3: k = boundary index of sd_deepBoundary)
  const sheet = (k, color) => {
    const mm = createMesher()
    const N = ctx.tier === 0 ? 16 : 40
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x0 = -HALF + (10 * i) / N
        const y0 = -HALF + (10 * j) / N
        const x1 = x0 + 10 / N
        const y1 = y0 + 10 / N
        mm.polygon([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { color, mapFn: () => [3, k, 0], normal: [0, 0, 1] })
      }
    return mm
  }
  const sf = sheet(1, LIVING.septumFascia.hex)
  const sfGeo = sf.build()
  const sfTop = new Mesh(sfGeo, tubeMaterial(ctx, { vertexColors: true, roughness: 0.3, transparent: true, opacity: STYLE.glass.sheetOpacity[1], depthWrite: false, key: 'fascia' }))
  sfTop.name = 'superficial-fascia'
  const sfBot = new Mesh(sheet(2, LIVING.septumFascia.hex).build(), sfTop.material)
  sfBot.name = 'superficial-fascia-bottom'
  const df = new Mesh(sheet(3, LIVING.deepFascia.hex).build(), sfTop.material)
  df.name = 'deep-fascia'
  // dermis-hypodermis interface (baseline depth 1.275 mm; within the 45-80 um relief of the true interface)
  const di = createMesher()
  const ND = 40
  for (let j = 0; j < ND; j++)
    for (let i = 0; i < ND; i++) {
      const x0 = -HALF + (10 * i) / ND
      const y0 = -HALF + (10 * j) / ND
      const x1 = x0 + 10 / ND
      const y1 = y0 + 10 / ND
      di.polygon([[x0, y0, -B.dermBot], [x1, y0, -B.dermBot], [x1, y1, -B.dermBot], [x0, y1, -B.dermBot]], { color: LIVING.reticularDermis.hex, mapFn: () => [0, 0, 0], normal: [0, 0, 1] })
    }
  const dermFat = new Mesh(di.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.5, transparent: true, opacity: STYLE.glass.sheetOpacity[2], depthWrite: false, key: 'interface' }))
  dermFat.name = 'dermis-fat-interface'
  const meshes = [septa, sfTop, sfBot, df, dermFat]
  for (const mesh of meshes) {
    mesh.layers.set(LOD.L0)
    mesh.renderOrder = mesh.renderOrder || 5
    mesh.visible = false
    group.add(mesh)
  }
  return { meshes, triangles: meshes.reduce((s, x) => s + x.geometry.index.count / 3, 0) }
}
