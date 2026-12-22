// src/core/layout.js — every discrete placement of SPEC §2.10 / §5.3.5 as a pure function of the seed.
// Builders (WP2, WP3) read these placements and MUST NOT re-place. Positions are at the default hypodermis
// (h = 3.5 mm); structures below dermBot are mapped to the current h with layers.remapDepth.
// Pure, deterministic, Node-importable; < 200 ms.

import { val, DERIVED } from '../data/anatomy.js'
import { GLOBAL_SEED, FOLLICLE_ROLES } from './contract.js'
import { SALT, hash32, mulberry32, valueNoise2 } from './rng.js'
import { surfaceHeight, furrowNodes } from './relief.js'

const DEG = Math.PI / 180
const HALF = 5 // block half width (mm), §1.5

const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2
function distToSeg2(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0
  return dist2(px, py, ax + t * dx, ay + t * dy)
}
const pad = (n, w) => String(n).padStart(w, '0')
const rngFor = (salt, seed, k = 0) => mulberry32(hash32(salt, k, 0, seed))

// ---------------------------------------------------------------------------------------------
// Hair follicles (§2.3, §2.10, §5.3.5)

/** §2.3 terminalLengthMm "7-14 per hair" (range text, not a numeric range field). */
export const TERMINAL_SHAFT_RANGE_MM = Object.freeze([7, 14])

const ROLE_OF_INDEX = (i) => (i <= 4 ? 'anagenT' : i === 5 ? 'catagenT' : i <= 19 ? 'telogenT' : i <= 22 ? 'anagenV' : 'telogenV')
const LENGTH_KEY = {
  anagenT: 'anagenFollicleLengthMm',
  catagenT: 'catagenFollicleLengthMm',
  telogenT: 'telogenFollicleLengthMm',
  anagenV: 'vellusFollicleLengthMm',
  telogenV: 'vellusTelogenFollicleLengthMm',
}

/** Smooth hair-lay field: HAIR_LAY +/- 10 deg by value noise (§1.5, §2.3 hairLayUlnarDeg). */
export function layAngleDeg(x, y) {
  const LAY_FIELD_SCALE_MM = 3 // design: smooth over a few mm
  const LAY_JITTER_DEG = 10 // §2.3 "jitter +/-10 deg, smooth field"
  return val('hairLayUlnarDeg') + LAY_JITTER_DEG * valueNoise2(x / LAY_FIELD_SCALE_MM, y / LAY_FIELD_SCALE_MM, SALT.LAY)
}

function placeFollicleOrifices(seed) {
  const nodes = furrowNodes(HALF).filter((n) => Math.abs(n.x) <= HALF - 0.05 && Math.abs(n.y) <= HALF - 0.05)
  const order = nodes.map((n, i) => ({ n, h: hash32(i, SALT.FOLLICLE, 1, seed) })).sort((a, b) => a.h - b.h).map((o) => o.n)
  const minD = val('follicleMinSpacingMm')
  const pairD = val('folliclePairSpacingMm')
  const nearest = (x, y) => nodes.reduce((b, n) => (dist2(n.x, n.y, x, y) < dist2(b.x, b.y, x, y) ? n : b), nodes[0])
  const accepted = []
  const clear = (n, d = minD) => accepted.every((a) => dist2(a.x, a.y, n.x, n.y) >= d * d)
  // §2.10: F00 at the node nearest (1.0, -4.6) (sectioned by the -y face), F01 nearest (0.5, 0.5).
  const f00 = nearest(1.0, -4.6)
  accepted.push(f00)
  const f01 = nearest(0.5, 0.5)
  if (!clear(f01)) throw new Error('layout: F01 too close to F00')
  accepted.push(f01)
  // The loose pair (F28-F29): first node in hashed order with a partner node closest to 0.3 mm away.
  let pair = null
  for (const n of order) {
    if (!clear(n)) continue
    let best = null
    for (const m of nodes) {
      if (m === n) continue
      const d = Math.sqrt(dist2(m.x, m.y, n.x, n.y))
      if (Math.abs(d - pairD) <= 0.05 && clear(m) && (!best || Math.abs(d - pairD) < best.e)) best = { m, e: Math.abs(d - pairD) }
    }
    if (best) {
      pair = [n, best.m]
      break
    }
  }
  if (!pair) throw new Error('layout: no follicle pair found')
  const singles = []
  const all = () => [...accepted, ...pair, ...singles]
  for (const n of order) {
    if (singles.length === 26) break
    if (n === pair[0] || n === pair[1]) continue
    if (all().every((a) => dist2(a.x, a.y, n.x, n.y) >= minD * minD)) singles.push(n)
  }
  if (singles.length !== 26) throw new Error('layout: could not place 26 single follicles')
  return [f00, f01, ...singles, pair[0], pair[1]]
}

function buildFollicles(seed) {
  const pts = placeFollicleOrifices(seed)
  const tilt = val('follicleTiltDeg')
  // Shaft lengths are stratified (quantile midpoints (k + 0.5) / n, dealt out in hashed order) so the 20 terminal
  // and 10 vellus hairs of this one block have the §2.3 MEAN, not just the expected one (iid draws gave 9.1 mm).
  const strata = (terminal) => {
    const ids = pts.map((_, i) => i).filter((i) => ROLE_OF_INDEX(i).endsWith('T') === terminal)
    const order = ids.map((i) => ({ i, h: hash32(i, SALT.FOLLICLE, 5, seed) })).sort((a, b) => a.h - b.h || a.i - b.i)
    return new Map(order.map((o, k) => [o.i, (k + 0.5) / order.length]))
  }
  const quantile = new Map([...strata(true), ...strata(false)])
  return pts.map((p, i) => {
    const role = ROLE_OF_INDEX(i)
    const terminal = role.endsWith('T')
    const lay = layAngleDeg(p.x, p.y) * DEG
    const layDir = [Math.cos(lay), Math.sin(lay)]
    const lengthMm = val(LENGTH_KEY[role])
    const ct = Math.cos(tilt * DEG)
    const st = Math.sin(tilt * DEG)
    // Axis from the orifice going down at the tilt toward -layDir (§1.5, §5.3.5).
    const axisDir = [-ct * layDir[0], -ct * layDir[1], -st]
    const z = surfaceHeight(p.x, p.y)
    const u = quantile.get(i)
    // terminal shafts: MEAN 10 mm, 7-14 per hair (§2.3 terminalLengthMm, §2.0 "10 mm mean"): uniform on [7, 10]
    // with probability p and on [10, 14] otherwise, p = (12 - 10) / (12 - 8.5) = 4/7 so the mean is exactly
    // 10 mm (a 50/50 split averages 10.25 mm). Vellus 1-2 mm around 1.5 (vellusLengthMm).
    const tl = val('terminalLengthMm')
    const lo = TERMINAL_SHAFT_RANGE_MM[0]
    const hi = TERMINAL_SHAFT_RANGE_MM[1]
    const pLow = ((hi + tl) / 2 - tl) / ((hi + tl) / 2 - (lo + tl) / 2)
    const shaftLengthMm = terminal ? (u < pLow ? lo + ((tl - lo) * u) / pLow : tl + ((hi - tl) * (u - pLow)) / (1 - pLow)) : val('vellusLengthMm') + 0.5 * (2 * u - 1)
    return {
      id: 'F' + pad(i, 2),
      index: i,
      role,
      roleIndex: FOLLICLE_ROLES.indexOf(role),
      terminal,
      orifice: [p.x, p.y, z],
      layDir,
      tiltDeg: tilt,
      lengthMm,
      axisDir,
      base: [p.x + axisDir[0] * lengthMm, p.y + axisDir[1] * lengthMm, z + axisDir[2] * lengthMm],
      baseDepthMm: lengthMm * st,
      shaftUm: terminal ? val('terminalShaftUm') : val('vellusShaftUm'),
      shaftLengthMm,
      sebaceousSide: +1, // downstream (+lay) side, §2.3
      seed: hash32(i, SALT.FOLLICLE, 2, seed),
    }
  })
}

// ---------------------------------------------------------------------------------------------
// Eccrine glands (§2.4, §2.10)

function buildEccrine(seed, follicles) {
  const n = val('eccrineDensityPerCm2') // 108 in the 1 cm^2 block
  const minD = val('eccrineMinSpacingMm')
  const clearance = val('eccrinePoreFollicleClearanceMm')
  const coilD = val('eccrineCoilDiameterMm')
  const depth0 = val('eccrineCoilDepthMm')
  const DEPTH_JITTER = 0.12 // §2.4 "jitter +/-0.12"
  const DRIFT = 0.1 // per axis, so |drift| <= 0.141 mm (§5.3.5 lateral drift <= 0.15 mm)
  const PLATEAU = -0.01 // §5.3.5 relief > -10 um
  const r = rngFor(SALT.ECCRINE, seed)
  const out = []
  const poreOk = (x, y) =>
    surfaceHeight(x, y) > PLATEAU &&
    follicles.every((f) => dist2(f.orifice[0], f.orifice[1], x, y) >= clearance * clearance) &&
    out.every((e) => dist2(e.pore[0], e.pore[1], x, y) >= minD * minD)
  const coilOk = (cx, cy, cz) => out.every((e) => (e.coilCentre[0] - cx) ** 2 + (e.coilCentre[1] - cy) ** 2 + (e.coilCentre[2] - cz) ** 2 >= coilD * coilD)
  const make = (x, y, coilY) => {
    for (let attempt = 0; attempt < 8; attempt++) {
      const cx = x + (r() - 0.5) * 2 * DRIFT
      const cy = coilY ?? y + (r() - 0.5) * 2 * DRIFT
      const cz = -(depth0 + DEPTH_JITTER * (2 * r() - 1))
      if (coilOk(cx, cy, cz)) {
        const i = out.length
        out.push({ id: 'E' + pad(i, 3), index: i, pore: [x, y, surfaceHeight(x, y)], coilCentre: [cx, cy, cz], coilSeed: hash32(i, SALT.ECCRINE, 3, seed) })
        return true
      }
    }
    return false
  }
  // E000: coil centre at y = -4.95 (sectioned by the -y face, §2.10); pore 0.1 mm inside so drift <= 0.15 mm.
  for (let k = 0; k < 4000 && out.length === 0; k++) {
    const x = -4.5 + 9 * r()
    if (poreOk(x, -4.85)) make(x, -4.85, -4.95)
  }
  if (out.length !== 1) throw new Error('layout: E000 not placed')
  for (let k = 0; k < 200000 && out.length < n; k++) {
    const x = (2 * r() - 1) * (HALF - 0.02)
    const y = (2 * r() - 1) * (HALF - 0.02)
    if (poreOk(x, y)) make(x, y)
  }
  if (out.length !== n) throw new Error(`layout: placed ${out.length} of ${n} eccrine glands`)
  return out
}

// ---------------------------------------------------------------------------------------------
// Voronoi-edge networks (plexuses, lymphatics) from a jittered grid of seeds.

function clipPoly(poly, nx, ny, c, label) {
  // keep nx*x + ny*y <= c; each vertex carries the label of the edge that starts at it
  const out = []
  const n = poly.length
  for (let k = 0; k < n; k++) {
    const a = poly[k]
    const b = poly[(k + 1) % n]
    const da = nx * a.x + ny * a.y - c
    const db = nx * b.x + ny * b.y - c
    const ain = da <= 0
    const bin = db <= 0
    if (ain) out.push(a)
    if (ain !== bin) {
      const t = da / (da - db)
      const p = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y), lab: ain ? label : a.lab }
      out.push(p)
    }
  }
  return out
}

function clipSegToBlock(ax, ay, bx, by, h) {
  // Liang-Barsky against [-h, h]^2
  let t0 = 0
  let t1 = 1
  const dx = bx - ax
  const dy = by - ay
  const tests = [[-dx, ax + h], [dx, h - ax], [-dy, ay + h], [dy, h - ay]]
  for (const [p, q] of tests) {
    if (p === 0) {
      if (q < 0) return null
    } else {
      const t = q / p
      if (p < 0) {
        if (t > t1) return null
        if (t > t0) t0 = t
      } else {
        if (t < t0) return null
        if (t < t1) t1 = t
      }
    }
  }
  if (t1 - t0 < 1e-9) return null
  return [ax + t0 * dx, ay + t0 * dy, ax + t1 * dx, ay + t1 * dy]
}

function voronoiNetwork(cellMm, salt, seed) {
  const r = rngFor(salt, seed)
  const n = Math.ceil((2 * HALF) / cellMm) + 4
  const off = -n * cellMm * 0.5
  const seeds = []
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) seeds.push([off + (i + r()) * cellMm, off + (j + r()) * cellMm])
  const at = (i, j) => (i >= 0 && j >= 0 && i < n && j < n ? j * n + i : -1)
  const nodeKey = new Map()
  const nodes = []
  const nodeId = (x, y) => {
    const k = Math.round(x * 1e6) + ',' + Math.round(y * 1e6)
    let id = nodeKey.get(k)
    if (id === undefined) {
      id = nodes.length
      nodes.push([x, y])
      nodeKey.set(k, id)
    }
    return id
  }
  const edges = []
  const R = 3
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const si = at(i, j)
      const [sx, sy] = seeds[si]
      if (Math.abs(sx) > HALF + 2 * cellMm || Math.abs(sy) > HALF + 2 * cellMm) continue
      const big = 4 * cellMm
      let poly = [
        { x: sx - big, y: sy - big, lab: -1 },
        { x: sx + big, y: sy - big, lab: -1 },
        { x: sx + big, y: sy + big, lab: -1 },
        { x: sx - big, y: sy + big, lab: -1 },
      ]
      for (let dj = -R; dj <= R; dj++) {
        for (let di = -R; di <= R; di++) {
          const sj = at(i + di, j + dj)
          if (sj < 0 || sj === si) continue
          const [tx, ty] = seeds[sj]
          poly = clipPoly(poly, tx - sx, ty - sy, (tx * tx + ty * ty - sx * sx - sy * sy) / 2, sj)
        }
      }
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k]
        const b = poly[(k + 1) % poly.length]
        if (a.lab < 0 || a.lab < si) continue // each shared edge once (from the lower seed index)
        const c = clipSegToBlock(a.x, a.y, b.x, b.y, HALF)
        if (!c) continue
        edges.push([nodeId(c[0], c[1]), nodeId(c[2], c[3])])
      }
    }
  }
  return { nodes, edges }
}

function network(kind, cellMm, depthMm, salt, seed, types) {
  const g = voronoiNetwork(cellMm, salt, seed)
  return {
    kind,
    cellMm,
    depthMm,
    nodes: g.nodes.map(([x, y]) => [x, y, surfaceHeight(x, y) - depthMm]),
    edges: g.edges.map(([a, b], k) => {
      const t = types[hash32(k, salt, 7, seed) % types.length]
      return { a, b, type: t.type, odUm: t.odUm }
    }),
  }
}

function subNetwork(src, kind, depthMm, salt, seed, keepFraction, odUm) {
  const nodes = src.nodes.map(([x, y]) => [x, y, surfaceHeight(x, y) - depthMm])
  const edges = src.edges
    .filter((e, k) => (hash32(k, salt, 9, seed) >>> 8) / 16777216 < keepFraction)
    .map((e) => ({ a: e.a, b: e.b, type: 'fascicle', odUm }))
  return { kind, cellMm: src.cellMm, depthMm, nodes, edges }
}

// ---------------------------------------------------------------------------------------------
// Vertical vessel pairs (§2.5, §2.10): 50, Poisson min 1.0 mm, 60 % within 0.3 mm of a follicle or coil.

function buildVesselPairs(seed, follicles, eccrine) {
  const total = val('verticalVesselPairs')
  const nearCount = Math.round(total * 0.6)
  const NEAR_MM = 0.3
  const MIN_MM = 1.0
  const r = rngFor(SALT.VESSEL, seed)
  const near = (x, y) =>
    eccrine.some((e) => dist2(e.coilCentre[0], e.coilCentre[1], x, y) <= NEAR_MM * NEAR_MM) ||
    follicles.some((f) => distToSeg2(x, y, f.orifice[0], f.orifice[1], f.base[0], f.base[1]) <= NEAR_MM * NEAR_MM)
  const out = []
  const ok = (x, y) => Math.abs(x) <= HALF - 0.1 && Math.abs(y) <= HALF - 0.1 && out.every((v) => dist2(v.x, v.y, x, y) >= MIN_MM * MIN_MM)
  const push = (x, y, isNear) => {
    const i = out.length
    const ang = r() * 2 * Math.PI
    const sep = 0.04 // arteriole and venule run side by side (design)
    const aOd = 30 + 15 * r() // §2.10 "30-60 um"
    const vOd = 40 + 20 * r()
    out.push({
      id: 'VP' + pad(i, 2), index: i, x, y, near: isNear,
      arteriole: { x: x + Math.cos(ang) * sep, y: y + Math.sin(ang) * sep, odUm: aOd },
      venule: { x: x - Math.cos(ang) * sep, y: y - Math.sin(ang) * sep, odUm: vOd },
      topDepthMm: val('superficialPlexusDepthMm'),
      bottomDepthMm: val('deepPlexusDepthMm'),
      feeder: true, // continues as a feeder into a SAT septum (WP2 routes it to the nearest fat-lobule septum)
    })
  }
  const anchors = [
    ...eccrine.map((e) => ({ x: e.coilCentre[0], y: e.coilCentre[1], f: null })),
    ...follicles.map((f) => ({ x: 0, y: 0, f })),
  ]
  for (let k = 0; k < 20000 && out.length < nearCount; k++) {
    const a = anchors[Math.floor(r() * anchors.length)]
    let ax = a.x
    let ay = a.y
    if (a.f) {
      const t = r()
      ax = a.f.orifice[0] + t * (a.f.base[0] - a.f.orifice[0])
      ay = a.f.orifice[1] + t * (a.f.base[1] - a.f.orifice[1])
    }
    const ang = r() * 2 * Math.PI
    const d = 0.1 + 0.18 * r()
    const x = ax + Math.cos(ang) * d
    const y = ay + Math.sin(ang) * d
    if (ok(x, y) && near(x, y)) push(x, y, true)
  }
  for (let k = 0; k < 200000 && out.length < total; k++) {
    const x = (2 * r() - 1) * HALF
    const y = (2 * r() - 1) * HALF
    if (ok(x, y) && !near(x, y)) push(x, y, false)
  }
  if (out.length !== total) throw new Error(`layout: placed ${out.length} of ${total} vessel pairs`)
  return out
}

// ---------------------------------------------------------------------------------------------
// Fat lobule seeds (best-candidate sampling in an anisotropic metric, §2.7)

function bestCandidate(count, salt, seed, zMin, zMax, zScale) {
  const r = rngFor(salt, seed)
  const pts = []
  const K = 12
  for (let i = 0; i < count; i++) {
    let best = null
    let bestD = -1
    for (let k = 0; k < K; k++) {
      const p = [(2 * r() - 1) * HALF, (2 * r() - 1) * HALF, -(zMin + (zMax - zMin) * r())]
      let d = Infinity
      for (const q of pts) d = Math.min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + ((p[2] - q[2]) * zScale) ** 2)
      if (d > bestD) {
        bestD = d
        best = p
      }
    }
    pts.push(best)
  }
  return pts
}

// ---------------------------------------------------------------------------------------------

/** buildLayout(seed) -> Layout (pure, deterministic). */
export function buildLayout(seed = GLOBAL_SEED) {
  const follicles = buildFollicles(seed)
  const eccrine = buildEccrine(seed, follicles)
  const vesselPairs = buildVesselPairs(seed, follicles, eccrine)

  const plexusSup = network('plexusSup', val('superficialPlexusCellMm'), val('superficialPlexusDepthMm'), SALT.PLEXUS, seed, [
    { type: 'arteriole', odUm: val('supArterioleOdUm') },
    { type: 'venule', odUm: val('supVenuleOdUm') },
  ])
  const plexusDeep = network('plexusDeep', val('deepPlexusCellMm'), val('deepPlexusDepthMm'), (SALT.PLEXUS + 1) >>> 0, seed, [
    { type: 'arteriole', odUm: val('deepArterioleOdUm') },
    { type: 'venule', odUm: val('deepVenuleOdUm') },
  ])
  const LYMPH_DEPTH_MM = 0.28 // §2.5 lymphInitialOdUm note "at 0.28 mm"
  const lymphNet = network('lymphNet', val('lymphInitialCellMm'), LYMPH_DEPTH_MM, SALT.LYMPH, seed, [
    { type: 'lymphatic', odUm: val('lymphInitialOdUm') },
  ])
  // Nerve plexuses follow the vessels (§2.10): half of the plexus edges at the nerve-plexus depth.
  const nervePlexusSup = subNetwork(plexusSup, 'nervePlexusSup', val('superficialNervePlexusDepthMm'), SALT.NERVE, seed, 0.5, val('dermalFascicleUm'))
  const nervePlexusDeep = subNetwork(plexusDeep, 'nervePlexusDeep', val('deepNervePlexusDepthMm'), (SALT.NERVE + 1) >>> 0, seed, 0.5, val('dermalFascicleUm'))

  // Lymphatic collectors: 4, from 1.0 mm down into the SAT septa, valves every 0.5 mm (§2.5, §2.10).
  const rl = rngFor(SALT.LYMPH, seed, 1)
  const lymphCollectors = []
  for (let k = 0; k < 10000 && lymphCollectors.length < 4; k++) {
    const x = (2 * rl() - 1) * (HALF - 0.5)
    const y = (2 * rl() - 1) * (HALF - 0.5)
    if (lymphCollectors.some((c) => dist2(c.path[0][0], c.path[0][1], x, y) < 4)) continue
    const dx = (rl() - 0.5) * 0.6
    const dy = (rl() - 0.5) * 0.6
    const dTop = 1.0
    const dSeptum = DERIVED.skinTotalMm + 0.6
    const path = [
      [x, y, -dTop],
      [x + dx * 0.5, y + dy * 0.5, -DERIVED.skinTotalMm],
      [x + dx, y + dy, -dSeptum],
    ]
    let len = 0
    for (let i = 1; i < path.length; i++) len += Math.hypot(...path[i].map((v, j) => v - path[i - 1][j]))
    const valves = []
    for (let s = 0.5; s < len; s += 0.5) valves.push(s)
    lymphCollectors.push({ id: 'LYC' + lymphCollectors.length, odUm: val('lymphCollectorOdUm'), path, valvesAtMm: valves })
  }

  // Cutaneous vein tributary: 1.2 mm OD at 2.6 mm depth, straight-ish at 20 deg to x, crossing the block (§2.5).
  const rv = rngFor(SALT.MISC, seed, 1)
  const VEIN_DEPTH_MM = 2.6
  const VEIN_ANGLE_DEG = 20
  const veinOd = val('cutaneousVeinOdMm')
  const cy = (2 * rv() - 1) * 1.5
  const va = VEIN_ANGLE_DEG * DEG
  const veinPts = []
  for (let s = -7; s <= 7 + 1e-9; s += 0.25) {
    const wob = 0.1 * valueNoise2(s / 2, 0.5, SALT.MISC) // straight-ish (design)
    veinPts.push([s * Math.cos(va) - wob * Math.sin(va), cy + s * Math.sin(va) + wob * Math.cos(va), -VEIN_DEPTH_MM])
  }
  const vein = { id: 'VEIN0', odMm: veinOd, depthMm: VEIN_DEPTH_MM, angleDeg: VEIN_ANGLE_DEG, path: veinPts, mayBeAbsent: true }

  // Cutaneous nerve branch: 0.3 mm at 3.3 mm, along x, just above the superficial fascia (§2.6); its y keeps it
  // clear of the vein in plan view so the two never intersect.
  const nerveOd = val('cutaneousNerveOdMm')
  const NERVE_DEPTH_MM = 3.3
  const excl = HALF * Math.tan(va) + veinOd / 2 / Math.cos(va) + 0.1 /* vein wobble */ + nerveOd / 2 + 0.05 /* nerve wobble */ + 0.1
  const lo = [-HALF + 0.3, cy - excl]
  const hi = [cy + excl, HALF - 0.3]
  const span = lo[1] - lo[0] >= hi[1] - hi[0] ? lo : hi
  const ny = (span[0] + span[1]) / 2 + (rv() - 0.5) * 0.3 * (span[1] - span[0])
  const nervePts = []
  for (let x = -6; x <= 6 + 1e-9; x += 0.5) nervePts.push([x, ny + 0.05 * valueNoise2(x / 2, 3.5, SALT.NERVE), -NERVE_DEPTH_MM])
  const cutNerve = { id: 'NERVE0', odMm: nerveOd, depthMm: NERVE_DEPTH_MM, path: nervePts }

  // Merkel touch dome beside F01, downstream side, 0.25 mm from the orifice (§2.10).
  const f01 = follicles[1]
  const TD_OFFSET_MM = 0.25
  const tdx = f01.orifice[0] + f01.layDir[0] * TD_OFFSET_MM
  const tdy = f01.orifice[1] + f01.layDir[1] * TD_OFFSET_MM
  const touchDome = {
    id: 'TD0', c: [tdx, tdy, surfaceHeight(tdx, tdy)], diameterMm: val('touchDomeDiameterMm'), raisedUm: 5,
    merkelCells: val('merkelPerDome'), follicle: f01.id,
  }
  const ruffini = { id: 'RU0', c: [-2.0, 2.0, -0.8], sizeMm: val('ruffiniSizeMm'), axis: [0, 1, 0], debated: true }
  const pacinian = { id: 'PC0', c: [2.5, -1.5, -4.6], sizeMm: val('pacinianSizeMm'), defaultCount: val('pacinianDefault'), rare: true }

  const fatSeedsSat = bestCandidate(val('satLobuleSeeds'), SALT.FAT, seed, DERIVED.boundaryDepthMm.dermBot, DERIVED.boundaryDepthMm.satBot, 1 / 1.4)
  const datL = val('datLobuleMm')
  const fatSeedsDat = bestCandidate(val('datLobuleSeeds'), (SALT.FAT + 1) >>> 0, seed, DERIVED.boundaryDepthMm.sfBot, DERIVED.boundaryDepthMm.datBot, datL[0] / datL[1])

  // S. epidermidis microcolonies: ~100 of ~10 cocci, mostly in furrows (§2.8 microbiome).
  const rb = rngFor(SALT.BACTERIA, seed)
  const bacteriaColonies = []
  for (let k = 0; k < 100000 && bacteriaColonies.length < 100; k++) {
    const x = (2 * rb() - 1) * HALF
    const y = (2 * rb() - 1) * HALF
    const h = surfaceHeight(x, y)
    const inFurrow = h < -0.01
    if (!inFurrow && rb() > 0.3) continue
    bacteriaColonies.push({ c: [x, y, h], cocci: 8 + Math.floor(5 * rb()), seed: hash32(bacteriaColonies.length, SALT.BACTERIA, 4, seed) })
  }

  return {
    seed,
    follicles,
    eccrine,
    vesselPairs,
    plexusSup,
    plexusDeep,
    lymphNet,
    lymphCollectors,
    nervePlexusSup,
    nervePlexusDeep,
    vein,
    cutNerve,
    touchDome,
    ruffini,
    pacinian,
    fatSeedsSat,
    fatSeedsDat,
    bacteriaColonies,
    perifollicularBaskets: follicles.filter((f) => f.role === 'anagenT' || f.role === 'catagenT').map((f) => f.id),
  }
}

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o)
    for (const v of Object.values(o)) deepFreeze(v)
  }
  return o
}

let cached = null
/** buildLayout(GLOBAL_SEED), computed once (it is a pure function of the seed). The shared instance (ctx.layout,
 * env.layout) is deep-frozen: builders and scenarios read placements and MUST NOT re-place (§2.10, §5.3.5), so an
 * accidental sort or write throws instead of silently desynchronising JS, GPU (uLayoutTex) and other packages. */
export function getLayout() {
  if (!cached) cached = deepFreeze(buildLayout(GLOBAL_SEED))
  return cached
}

/** Index of a follicle id 'F07' -> 7 (or -1). */
export const follicleIndex = (id) => (/^F\d\d$/.test(id) ? Number(id.slice(1)) : -1)
