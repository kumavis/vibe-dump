// src/anatomy/tube.js — WP2. Geometry helpers for the interior structures: tubes along centrelines (parallel-transport
// frames), ellipsoids and flat polygons, merged into one BufferGeometry per material. Every vertex carries the
// attributes the live mapping of materials.js needs (aLineCenter, aMap, aDil) and an optional colour.
// Also the JS twin of the GLSL mapping (sda_mapToLive) used by anchors and picking. Pure (three math only).

import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Color } from 'three'
import { val, DERIVED } from '../data/anatomy.js'
import { surfaceHeight, remapDepth, layerStackF } from '../core/layers.js'
import { baselineState, finalizeState } from '../core/state.js'
import { defaultFields } from '../core/fields.js'
import { sampleTissue } from '../core/zones.js'

const SKIN_MM = DERIVED.skinTotalMm // 1.275
const EPI_MM = val('epidermisTotalUm') / 1000 // 0.075
const DERMIS_MM = val('dermisTotalMm') // 1.2

// Layout positions use nominal deep depths. The epidermis follows actual surface relief.
const BASE_STATE = finalizeState(baselineState())
const BASE_F = defaultFields()
const baseStack = (x, y) => layerStackF(x, y, BASE_F, BASE_STATE)

/**
 * Mapping mode of a baseline point (layout.js coordinates): [mode, a, b] for sda_mapToLive. mode 0 deep (below the
 * baseline dermBot: sd_remapDepth); 1 dermis, a = baseline dermBot, b = baseline dejMid (dermal top, mid-DEJ);
 * 2 epidermis, a = baseline dejMid, b = baseline zTop. The live position is the same FRACTION of the live column.
 */
export function mapMode(x, y, z) {
  if (z <= -SKIN_MM) return [0, 0, 0]
  const st = baseStack(x, y)
  if (z <= st.dejMid) return [1, -SKIN_MM, st.dejMid]
  return [2, st.dejMid, st.zTop]
}

/** JS twin of sda_mapToLive: live position of a baseline point in a state (f = fields at x, y). */
export function mapToLive(p, state, f = null) {
  const [x, y, z] = p
  const [mode, a, b] = mapMode(x, y, z)
  const h = state?.settings?.hypodermisMm ?? 3.5
  if (mode === 0) return [x, y, remapDepth(z, h, x, y)]
  const F = f ?? sampleTissue(state, x, y)
  const st = layerStackF(x, y, F, state)
  const dejMidDerm = st.dejMid - (st.dej - st.dermTop) // the dermal column stops under a blister cleft (LR-1, QC F3)
  if (mode === 1) {
    const t = (remapDepth(z, h, x, y) - st.dermBot) / (b - st.dermBot)
    return [x, y, st.dermBot + t * (dejMidDerm - st.dermBot)]
  }
  const s = (z - a) / Math.max(1e-6, b - a)
  return [x, y, st.dejMid + s * (st.zTop - st.dejMid)]
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a) => Math.hypot(a[0], a[1], a[2])
const norm = (a) => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
export const vec = { sub, add, scale, dot, cross, len, norm }

/**
 * smoothRing(ring, per = 3) -> a closed ring of points on a (near-)circle resampled `per` x denser along its arcs (each
 * chord replaced by the arc about the ring's centroid), so a capillary basket drawn as a tube reads as a smooth ring,
 * not an octagon (QC A15). The last point repeats the first if the input did.
 */
export function smoothRing(ring, per = 3) {
  const closed = len(sub(ring[0], ring[ring.length - 1])) < 1e-9
  const pts = closed ? ring.slice(0, -1) : ring
  const c = scale(pts.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / pts.length)
  const out = []
  for (let i = 0; i < pts.length; i++) {
    const a = sub(pts[i], c)
    const b = sub(pts[(i + 1) % pts.length], c)
    const ra = len(a)
    const rb = len(b)
    for (let k = 0; k < per; k++) {
      const t = k / per
      const d = norm(add(scale(a, 1 - t), scale(b, t)))
      out.push(add(c, scale(d, ra + (rb - ra) * t)))
    }
  }
  out.push([...out[0]])
  return out
}

/** createMesher({ radial, radialLarge, largeR }) -> { tube, ellipsoid, polygon, build, count }. Tubes of radius >= largeR
 * use radialLarge segments (thin tubes stay cheap, thick ones stay round). */
export function createMesher({ radial = 6, radialLarge = null, largeR = 0.025 } = {}) {
  const pos = []
  const nrm = []
  const cen = []
  const map = []
  const dil = []
  const col = []
  const idx = []
  let nv = 0
  const tmpColor = new Color()

  function vertex(p, n, c, m, d, rgb) {
    pos.push(p[0], p[1], p[2])
    nrm.push(n[0], n[1], n[2])
    cen.push(c[0], c[1], c[2])
    map.push(m[0], m[1], m[2])
    dil.push(d)
    col.push(rgb[0], rgb[1], rgb[2])
    return nv++
  }
  const rgbOf = (color) => {
    tmpColor.set(color ?? '#ffffff')
    return [tmpColor.r, tmpColor.g, tmpColor.b]
  }

  /**
   * tube(points, radii, { color, dil, extend, mapFn, radial }) — a tube along a polyline. radii: number or
   * per-point array. extend: lengthen both ends by this much (hides joints of network edges). mapFn(p) -> aMap
   * (defaults to mapMode). colors may be a per-point array.
   */
  function tube(points, radii, { color = '#ffffff', colors = null, dil = 0, extend = 0, mapFn = null, radial: rOpt = null, close = false, caps = false } = {}) {
    const rMax = Array.isArray(radii) ? Math.max(...radii) : radii
    const rr = rOpt ?? (radialLarge && rMax >= largeR ? radialLarge : radial)
    const pts = points.map((p) => [...p])
    const n = pts.length
    if (n < 2) return
    if (extend > 0) {
      const d0 = norm(sub(pts[0], pts[1]))
      const d1 = norm(sub(pts[n - 1], pts[n - 2]))
      pts[0] = add(pts[0], scale(d0, extend))
      pts[n - 1] = add(pts[n - 1], scale(d1, extend))
    }
    const R = (i) => (Array.isArray(radii) ? radii[i] : radii)
    // tangents
    const T = pts.map((p, i) => norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])))
    // initial normal: perpendicular to the first tangent
    const t0 = T[0]
    let N = Math.abs(t0[2]) < 0.9 ? norm(cross(t0, [0, 0, 1])) : norm(cross(t0, [1, 0, 0]))
    const rings = []
    for (let i = 0; i < n; i++) {
      if (i > 0) {
        // parallel transport of N from T[i-1] to T[i]
        const b = cross(T[i - 1], T[i])
        const bl = len(b)
        if (bl > 1e-9) {
          const ax = scale(b, 1 / bl)
          const ang = Math.acos(Math.max(-1, Math.min(1, dot(T[i - 1], T[i]))))
          const c = Math.cos(ang)
          const s = Math.sin(ang)
          // Rodrigues rotation of N about ax
          N = add(add(scale(N, c), scale(cross(ax, N), s)), scale(ax, dot(ax, N) * (1 - c)))
        }
        N = norm(sub(N, scale(T[i], dot(N, T[i]))))
      }
      const B = cross(T[i], N)
      const m = mapFn ? mapFn(pts[i]) : mapMode(pts[i][0], pts[i][1], pts[i][2])
      const rgb = rgbOf(colors ? colors[i] : color)
      const ring = []
      for (let k = 0; k < rr; k++) {
        const a = (k / rr) * Math.PI * 2
        const dir = add(scale(N, Math.cos(a)), scale(B, Math.sin(a)))
        ring.push(vertex(add(pts[i], scale(dir, R(i))), dir, pts[i], m, dil, rgb))
      }
      rings.push(ring)
    }
    const segs = close ? n : n - 1
    for (let i = 0; i < segs; i++) {
      const a = rings[i]
      const b = rings[(i + 1) % n]
      for (let k = 0; k < rr; k++) {
        const k1 = (k + 1) % rr
        // B = T × N, so the angular edge must come before the axial
        // edge. The opposite order culls the near wall of every tube.
        idx.push(a[k], a[k1], b[k1], a[k], b[k1], b[k])
      }
    }
    // At bifurcations, overlap a short rounded end with the neighbouring
    // branch. A clipped boundary is left open for its section.
    if (caps && !close) for (const i of [0, n - 1]) {
      const c = pts[i]
      if (Math.max(Math.abs(c[0]), Math.abs(c[1])) >= 5 - 1e-6) continue
      const dir = scale(T[i], i === 0 ? -1 : 1)
      const tip = vertex(add(c, scale(dir, 0.78 * R(i))), dir, c, mapFn ? mapFn(c) : mapMode(...c), dil, rgbOf(colors ? colors[i] : color))
      for (let k = 0; k < rr; k++) {
        const a = rings[i][k]
        const b = rings[i][(k + 1) % rr]
        if (i === 0) idx.push(b, a, tip)
        else idx.push(a, b, tip)
      }
    }
  }

  /** ellipsoid(centre, [rx, ry, rz] along the unit axes ex, ey, ez) — moves rigidly with its centre. */
  function ellipsoid(c, r, { ex = [1, 0, 0], ey = [0, 1, 0], ez = [0, 0, 1], color = '#ffffff', dil = 0, seg = 10, mapFn = null } = {}) {
    const m = mapFn ? mapFn(c) : mapMode(c[0], c[1], c[2])
    const rgb = rgbOf(color)
    const rows = Math.max(3, Math.round(seg / 2))
    const first = nv
    for (let i = 0; i <= rows; i++) {
      const th = (i / rows) * Math.PI
      for (let k = 0; k <= seg; k++) {
        const ph = (k / seg) * Math.PI * 2
        const u = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]
        const p = add(c, add(add(scale(ex, u[0] * r[0]), scale(ey, u[1] * r[1])), scale(ez, u[2] * r[2])))
        const nn = norm(add(add(scale(ex, u[0] / r[0]), scale(ey, u[1] / r[1])), scale(ez, u[2] / r[2])))
        vertex(p, nn, c, m, dil, rgb)
      }
    }
    for (let i = 0; i < rows; i++)
      for (let k = 0; k < seg; k++) {
        const a = first + i * (seg + 1) + k
        const b = a + seg + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
  }

  /** polygon(points, { color, perVertex: true -> each vertex is its own centre (deforms with the mapping) }) */
  function polygon(points, { color = '#ffffff', mapFn = null, normal = null } = {}) {
    if (points.length < 3) return
    const nn = normal ?? norm(cross(sub(points[1], points[0]), sub(points[2], points[0])))
    const rgb = rgbOf(color)
    const ids = points.map((p) => vertex(p, nn, p, mapFn ? mapFn(p) : mapMode(p[0], p[1], p[2]), 0, rgb))
    for (let i = 1; i < ids.length - 1; i++) idx.push(ids[0], ids[i], ids[i + 1])
  }

  function build() {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new Float32BufferAttribute(nrm, 3))
    g.setAttribute('aLineCenter', new Float32BufferAttribute(cen, 3))
    g.setAttribute('aMap', new Float32BufferAttribute(map, 3))
    g.setAttribute('aDil', new Float32BufferAttribute(dil, 1))
    g.setAttribute('color', new Float32BufferAttribute(col, 3))
    g.setIndex(new Uint32BufferAttribute(idx, 1))
    g.computeBoundingSphere()
    return g
  }

  return {
    tube,
    ellipsoid,
    polygon,
    build,
    get vertices() {
      return nv
    },
    get triangles() {
      return idx.length / 3
    },
  }
}

/**
 * createTiledMesher(opts, tiles = 3) — like createMesher, but each primitive goes to one of tiles x tiles column
 * meshers over the block footprint (by its first point). build() -> [BufferGeometry] (empty tiles dropped). Lets three's
 * per-camera frustum culling skip the tiles a viewport cannot see (§5.13 triangle budget at meso zoom) without ever
 * toggling `visible` for LOD.
 */
export function createTiledMesher(opts = {}, tiles = 3) {
  const ms = Array.from({ length: tiles * tiles }, () => createMesher(opts))
  const pick = (p) => {
    const ix = Math.min(tiles - 1, Math.max(0, Math.floor(((p[0] + 5) / 10) * tiles)))
    const iy = Math.min(tiles - 1, Math.max(0, Math.floor(((p[1] + 5) / 10) * tiles)))
    return ms[iy * tiles + ix]
  }
  return {
    tube: (points, radii, o) => pick(points[0]).tube(points, radii, o),
    ellipsoid: (c, r, o) => pick(c).ellipsoid(c, r, o),
    polygon: (points, o) => pick(points[0]).polygon(points, o),
    build: () => ms.filter((m) => m.triangles > 0).map((m) => m.build()),
    get triangles() {
      return ms.reduce((s, m) => s + m.triangles, 0)
    },
  }
}

/** Resample a polyline to roughly `step` mm spacing (keeps the endpoints). */
export function resample(points, step) {
  const out = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const l = len(sub(b, a))
    const n = Math.max(1, Math.ceil(l / step))
    for (let k = 1; k <= n; k++) out.push(add(a, scale(sub(b, a), k / n)))
  }
  return out
}

// Bend long plexus edges between the fixed anatomical nodes. The
// companion nerve shares its vessel's horizontal course. Every sample
// tracks local relief at the network's specified depth. Mesh and capsule
// builders consume the same points, including the original edge ends.
export function plexusPath(net, edge) {
  const a = net.nodes[edge.a]
  const b = net.nodes[edge.b]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length = Math.hypot(dx, dy)
  const n = Math.min(5, Math.ceil(length / 0.21))
  if (n < 2) return [a, b]
  const sign = (edge.a + edge.b) & 1 ? 1 : -1
  const bow = sign * Math.min(0.115, 0.085 / length)
  const skew = Math.sin(edge.a * 2.38 + edge.b * 0.72)
  const path = [a]
  for (let i = 1; i < n; i++) {
    const t = i / n
    const offset = bow * Math.sin(Math.PI * t) * (0.74 + skew * (t - 0.5))
    const x = a[0] + t * dx - offset * dy
    const y = a[1] + t * dy + offset * dx
    if (Math.max(Math.abs(x), Math.abs(y)) >= 5) continue
    path.push([x, y, surfaceHeight(x, y) - net.depthMm])
  }
  path.push(b)
  return path
}

/** Each bend becomes a capsule with the same radius and structure ID. */
export function registerPath(addCap, path, props) {
  for (let i = 1; i < path.length; i++) addCap({ a: path[i - 1], b: path[i], ...props })
}
