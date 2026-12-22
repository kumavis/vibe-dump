// src/micro/dermis-cells.js — WP4. Dermal fibroblasts, fibres and glands (SPEC §6 WP4, cell-histology §4-§5):
//   fibroblasts: spindles 35 x 7 um (active 60 x 10 by dermis.fibroActivity, collapsed in aged skin) at 30,000 /mm^3
//     papillary and 8,000 /mm^3 reticular, lying parallel to the surface;
//   reticular collagen: 20 um bundles in a basket weave of 25 um sub-layers, gently crimped (period 50 um), ~60 % of
//     sub-layers within +/-30 deg of the transverse (RSTL, y) direction (cell-histology §4.2); parallel and
//     thinner where dermis.scar (scar collagen runs parallel to the surface along the wound);
//   papillary collagen: loose felt of 1.5 um fibres; elastic fibres 2 um (1 per ~4 bundles), oxytalan 0.3 um
//     vertical threads ending at the DEJ, elaunin 0.8 um horizontal mesh at the papillary/reticular border;
//   solar elastosis: tangled grey-yellow clumps below the grenz zone (never directly under the epidermis);
//   myofibroblasts in healing wounds; eccrine clear / dark / myoepithelial cells and sebocytes placed along the
//   capsules WP2 / WP3 registered for coils and sebaceous lobules (so they sit inside those exact structures).

import { val } from '../data/anatomy.js'
import { CELL, LAYER, WOUND_FILL } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { woundFillAt } from '../core/wound.js'
import { RULE } from './rules.js'
import { UM, hdir } from './writer.js'
import { LAT3, latSeed, forEachSite3 } from './lattice.js'
import { inWound } from './epidermis-cells.js'

const U24 = 1 / 16777216
const FR = val('fibroblastRestingUm') // [35, 7]
const BUNDLE_R = (val('collagenBundleReticularUm') / 2) * UM
const FIBRE_R = (val('collagenFibrePapillaryUm') / 2) * UM
const CRIMP = val('collagenCrimpUm') * UM
const ELASTIC_R = (val('elasticFibreUm') / 2) * UM
const OXY_R = (val('oxytalanUm') / 2) * UM
const ELAUNIN_R = (val('elauninUm') / 2) * UM
const RET_MM = val('reticularDermisMm')
const SUB_MM = 0.025 // basket-weave sub-layer thickness (design: ~1 bundle diameter + interstice)
const SUB_ROWS = Math.round(RET_MM / SUB_MM)
const BUNDLE_SPACING = 0.045 // design: lateral spacing of parallel bundles in a sub-layer
const BUNDLE_LEN = 0.15 // design: bundle segment length before it weaves to another plane
const h01 = (a, b, c) => (pcg3d(a, b, c)[0] >>> 8) * U24

/** Direction (radians from +x) of reticular sub-layer m: 60 % within +/-30 deg of +y (transverse), rest random. */
export function subLayerAngle(m) {
  const u = h01(m, 3, 0x0a51)
  const v = h01(m, 4, 0x0a51)
  return u < 0.6 ? Math.PI / 2 + (v - 0.5) * (Math.PI / 3) : v * Math.PI
}

function fibroblasts(g, out, layer, s0, s1) {
  const L = layer === LAYER.PAPILLARY ? LAT3.FIB_PAP : LAT3.FIB_RET
  const S = latSeed(L.id, 0)
  const span = layer === LAYER.PAPILLARY ? ['dermTop', 'papBot'] : ['papBot', 'dermBot']
  forEachSite3(L, S, g.x0, g.y0, g.x1, g.y1, s0 * L.rows, s1 * L.rows, (o) => {
    const st = g.stackAt(o.x, o.y)
    const z = st[span[0]] + (st[span[1]] - st[span[0]]) * (o.w / L.rows)
    if (inWound(g, o.x, o.y, z)) return
    // same orientation as the mosaic twin (lattice.js: angle u1 * pi in the horizontal plane)
    const d = [Math.cos(o.u1 * Math.PI), Math.sin(o.u1 * Math.PI), 0]
    out.add(CELL.fibroblast, d, [-d[1], d[0], 0], (FR[0] / 2) * UM, (FR[1] / 2) * UM, (FR[1] / 2) * UM, [o.x, o.y, o.w / L.rows, layer], [CELL.fibroblast, o.u1, RULE.ALWAYS, g.birth], [o.u2, o.id, 0.17, 0.28])
  })
}

/** Reticular collagen bundles + elastic fibres of sub-layers whose centre lies in [s0, s1) of the reticular dermis. */
function reticularFibres(g, out, s0, s1, lv) {
  const scar = lv.scar
  const wa = g.state.wound ? Math.atan2(g.state.wound.b[1] - g.state.wound.a[1], g.state.wound.b[0] - g.state.wound.a[0]) : 0
  for (let m = Math.floor(s0 * SUB_ROWS); m < Math.ceil(s1 * SUB_ROWS); m++) {
    const sm = (m + 0.5) / SUB_ROWS
    if (sm < s0 || sm >= s1) continue
    const ang = scar ? wa + 0.12 * (h01(m, 9, 0x0a52) - 0.5) : subLayerAngle(m)
    const tx = Math.cos(ang)
    const ty = Math.sin(ang)
    const nx = -ty
    const ny = tx
    const sp = scar ? BUNDLE_SPACING * 0.55 : BUNDLE_SPACING
    const rad = scar ? BUNDLE_R * 0.55 : BUNDLE_R
    const ph = h01(m, 5, 0x0a52)
    const corners = [[g.x0, g.y0], [g.x1, g.y0], [g.x0, g.y1], [g.x1, g.y1]]
    const qs = corners.map(([x, y]) => (x * nx + y * ny) / sp - ph)
    const ts = corners.map(([x, y]) => (x * tx + y * ty) / BUNDLE_LEN)
    for (let q = Math.floor(Math.min(...qs)) - 1; q <= Math.ceil(Math.max(...qs)); q++) {
      const ph2 = h01(m, q, 0x0a53)
      for (let p = Math.floor(Math.min(...ts)) - 1; p <= Math.ceil(Math.max(...ts)); p++) {
        const u = h01(m * 7919 + q, p, 0x0a54)
        // bundle segment centre; it belongs to the brick containing its centre
        const tc = (p + 0.5 + 0.4 * (ph2 - 0.5)) * BUNDLE_LEN
        const nc = (q + ph + 0.5) * sp
        const cx = tc * tx + nc * nx
        const cy = tc * ty + nc * ny
        if (cx < g.x0 || cx >= g.x1 || cy < g.y0 || cy >= g.y1) continue
        if (u > 0.95) continue // gaps where bundles dive to another plane
        const half = BUNDLE_LEN * (0.42 + 0.1 * h01(p, q, m))
        const nSub = Math.max(2, Math.round((2 * half) / (CRIMP / 2)))
        const amp = 0.08 * CRIMP // crimp amplitude (design: gentle waviness)
        const phase = h01(q, p, 0x0a55) * 6.28
        let prev = null
        for (let i = 0; i <= nSub; i++) {
          const tt = -half + (2 * half * i) / nSub
          const w = amp * Math.sin((tt / CRIMP) * 2 * Math.PI + phase)
          const x = cx + tx * tt + nx * w
          const y = cy + ty * tt + ny * w
          const sv = Math.min(0.995, Math.max(0.005, sm))
          const P = [x, y, sv, LAYER.RETICULAR]
          if (prev && !(g.state.wound && inWound(g, x, y, g.stackNear(x, y).dermBot + (1 - sv) * (g.stackNear(x, y).papBot - g.stackNear(x, y).dermBot)))) {
            out.seg(CELL.collagen, prev, P, rad, [CELL.collagen, u / 0.95, RULE.COLLAGEN, g.birth], [0, u, 0, 0])
          }
          prev = P
        }
        // one elastic fibre per ~4 bundles, running alongside (Uitto 1979)
        if (!scar && u < 0.25) {
          const off = 0.6 * sp
          const A = [cx - tx * half + nx * off, cy - ty * half + ny * off, sm, LAYER.RETICULAR]
          const M = [cx + nx * (off + 0.004), cy + ny * (off + 0.004), Math.min(0.99, sm + 0.3 / SUB_ROWS), LAYER.RETICULAR]
          const B = [cx + tx * half + nx * off, cy + ty * half + ny * off, sm, LAYER.RETICULAR]
          out.seg(CELL.elastic, A, M, ELASTIC_R, [CELL.elastic, u * 4 * 0.6, RULE.ELASTIC, g.birth], [0, u, 0, 0])
          out.seg(CELL.elastic, M, B, ELASTIC_R, [CELL.elastic, u * 4 * 0.6, RULE.ELASTIC, g.birth], [0, u, 0, 0])
        }
      }
    }
  }
}

/** Papillary dermis: loose felt of fine collagen, oxytalan candelabra under the DEJ, elaunin mesh at the border. */
function papillaryFibres(g, out) {
  const A = 0.025
  const rows = Math.round((val('papillaryDermisUm') * UM) / A)
  for (let k = 0; k < rows; k++) {
    for (let j = Math.floor(g.y0 / A); j < Math.ceil(g.y1 / A); j++) {
      for (let i = Math.floor(g.x0 / A); i < Math.ceil(g.x1 / A); i++) {
        const h = pcg3d(i, j, k ^ 0x0a56)
        const x = (i + (h[0] >>> 8) * U24) * A
        const y = (j + (h[1] >>> 8) * U24) * A
        if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
        const u = (h[2] >>> 8) * U24
        const a = u * 6.283
        const len = 0.012 + 0.008 * h01(i, j, k)
        const s = (k + 0.5) / rows
        const ds = (h01(j, i, k) - 0.5) * 0.25
        out.seg(CELL.collagen, [x - Math.cos(a) * len, y - Math.sin(a) * len, Math.max(0.02, s - ds), LAYER.PAPILLARY], [x + Math.cos(a) * len, y + Math.sin(a) * len, Math.min(0.98, s + ds), LAYER.PAPILLARY], FIBRE_R, [CELL.collagen, u, RULE.COLLAGEN, g.birth], [0, u, 0, 0])
      }
    }
  }
  // oxytalan: vertical threads from the lamina densa down into the papillary dermis
  const O = 0.02
  for (let j = Math.floor(g.y0 / O); j < Math.ceil(g.y1 / O); j++) {
    for (let i = Math.floor(g.x0 / O); i < Math.ceil(g.x1 / O); i++) {
      const h = pcg3d(i, j, 0x0a57)
      const x = (i + (h[0] >>> 8) * U24) * O
      const y = (j + (h[1] >>> 8) * U24) * O
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      const u = (h[2] >>> 8) * U24
      out.seg(CELL.oxytalan, [x, y, 0.02, LAYER.PAPILLARY], [x + 0.003 * (u - 0.5), y, 0.3, LAYER.PAPILLARY], OXY_R, [CELL.oxytalan, u * 0.6, RULE.ELASTIC, g.birth], [0, u, 0, 0])
    }
  }
  // elaunin: horizontal mesh at the papillary / reticular border
  const E = 0.03
  for (let j = Math.floor(g.y0 / E); j < Math.ceil(g.y1 / E); j++) {
    for (let i = Math.floor(g.x0 / E); i < Math.ceil(g.x1 / E); i++) {
      const h = pcg3d(i, j, 0x0a58)
      const x = (i + (h[0] >>> 8) * U24) * E
      const y = (j + (h[1] >>> 8) * U24) * E
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      const u = (h[2] >>> 8) * U24
      const a = u * 6.283
      out.seg(CELL.elastic, [x - Math.cos(a) * 0.018, y - Math.sin(a) * 0.018, 0.93, LAYER.PAPILLARY], [x + Math.cos(a) * 0.018, y + Math.sin(a) * 0.018, 0.95, LAYER.PAPILLARY], ELAUNIN_R, [CELL.elastic, u * 0.6, RULE.ELASTIC, g.birth], [0, u, 0, 0])
    }
  }
}

/** Solar elastosis: tangled clumps of degraded elastic material below the grenz zone (papillary + upper reticular). */
function elastosisClumps(g, out, layer, s0, s1) {
  const A = 0.022
  const T = layer === LAYER.PAPILLARY ? val('papillaryDermisUm') * UM : RET_MM
  const rows = Math.round(T / A)
  for (let k = Math.floor(s0 * rows); k < Math.ceil(s1 * rows); k++) {
    for (let j = Math.floor(g.y0 / A); j < Math.ceil(g.y1 / A); j++) {
      for (let i = Math.floor(g.x0 / A); i < Math.ceil(g.x1 / A); i++) {
        const h = pcg3d(i, j, (k + layer * 97) ^ 0x0a59)
        const x = (i + (h[0] >>> 8) * U24) * A
        const y = (j + (h[1] >>> 8) * U24) * A
        const s = (k + 0.5) / rows
        if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1 || s < s0 || s >= s1) continue
        const f = g.fAt(x, y)
        const st = g.stackAt(x, y)
        const z = layer === LAYER.PAPILLARY ? st.dermTop + (st.papBot - st.dermTop) * s : st.papBot + (st.dermBot - st.papBot) * s
        const below = (st.dej - z) / UM - f.dermis.grenzUm
        if (below < 5 || st.zTop - z > 0.75) continue
        const u = (h[2] >>> 8) * U24
        for (let c = 0; c < 3; c++) {
          const a = h01(i + c, j, k) * 6.283
          const b = h01(j, i + c, k) * 6.283
          const r = 0.006
          const P = [x + Math.cos(a) * r, y + Math.sin(a) * r, Math.min(0.98, s + 0.02 * (c - 1)), layer]
          const Q = [x + Math.cos(b) * r, y + Math.sin(b) * r, Math.max(0.02, s - 0.02 * (c - 1)), layer]
          out.seg(CELL.elastic, P, Q, 2.2 * UM, [CELL.elastic, u, RULE.ELASTOSIS, g.birth], [0, u, 0, 0])
        }
      }
    }
  }
}

/** Myofibroblasts in the healing wound (granulation / below the cavity), shown live by wound.myofib. */
function myofibroblasts(g, out, layer, s0, s1) {
  if (!g.state.wound) return
  const L = LAT3.FIB_PAP
  const S = latSeed(L.id, 7)
  const rows = layer === LAYER.PAPILLARY ? L.rows : Math.round(RET_MM / L.a)
  forEachSite3(L, S, g.x0, g.y0, g.x1, g.y1, s0 * rows, s1 * rows, (o) => {
    const st = g.stackAt(o.x, o.y)
    const z = layer === LAYER.PAPILLARY ? st.dermTop + (st.papBot - st.dermTop) * (o.w / rows) : st.papBot + (st.dermBot - st.papBot) * (o.w / rows)
    const fill = woundFillAt(o.x, o.y, z, g.state, g.fAt(o.x, o.y), st)
    if (fill !== WOUND_FILL.GRANULATION && fill !== WOUND_FILL.SCAR) return
    const d = hdir(o.u1 * 0.5)
    out.add(CELL.myofibroblast, d, [-d[1], d[0], 0], 30 * UM, 6 * UM, 5 * UM, g.toTissue(o.x, o.y, z, st), [CELL.myofibroblast, o.u2, RULE.MYOFIB, g.birth], [o.u3, o.id, 0.17, 0.3])
  })
}

// ---- glands from the registered capsules (WP2 eccrine coils, WP3 sebaceous lobules) ----
let GLANDS = []
/** Snapshot of gland capsules ({ a, b, ra, rb, kind }) in baseline coordinates; set by index.js after boot. */
export function setGlandCapsules(list) {
  GLANDS = (list ?? []).filter((c) => c.kind === 'ECCRINE_COIL' || c.kind === 'SEBACEOUS')
}

function glands(g, out, zLo, zHi) {
  if (!GLANDS.length) return
  const clearDark = val('eccrineClearDarkRatio')
  for (const c of GLANDS) {
    const minx = Math.min(c.a[0], c.b[0]) - c.ra
    const maxx = Math.max(c.a[0], c.b[0]) + c.ra
    const miny = Math.min(c.a[1], c.b[1]) - c.ra
    const maxy = Math.max(c.a[1], c.b[1]) + c.ra
    if (maxx < g.x0 || minx >= g.x1 || maxy < g.y0 || miny >= g.y1) continue
    const a = [c.a[0], c.a[1], g.remap(c.a[2], c.a[0], c.a[1])]
    const b = [c.b[0], c.b[1], g.remap(c.b[2], c.b[0], c.b[1])]
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const len = Math.hypot(...d)
    if (!(len > 1e-6)) continue
    const ax = d.map((v) => v / len)
    const p = Math.abs(ax[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
    let e1 = [ax[1] * p[2] - ax[2] * p[1], ax[2] * p[0] - ax[0] * p[2], ax[0] * p[1] - ax[1] * p[0]]
    const l1 = Math.hypot(...e1)
    e1 = e1.map((v) => v / l1)
    const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]]
    const eccrine = c.kind === 'ECCRINE_COIL'
    const step = eccrine ? 0.011 : 0.02
    for (let t = step / 2; t < len; t += step) {
      const r = c.ra + (c.rb - c.ra) * (t / len)
      const ring = eccrine ? 8 : Math.max(4, Math.round((2 * Math.PI * r) / 0.022))
      const layers = eccrine ? [[0.62, 'clear'], [0.92, 'myo']] : [[0.3, 'seb'], [0.65, 'seb'], [0.88, 'seb']]
      for (const [fr, role] of layers) {
        for (let q = 0; q < ring; q++) {
          if (role === 'myo' && q % 2) continue // discontinuous myoepithelium
          const ang = ((q + (role === 'myo' ? 0.5 : 0)) / ring) * 2 * Math.PI
          const rr = r * fr
          const x = a[0] + ax[0] * t + (e1[0] * Math.cos(ang) + e2[0] * Math.sin(ang)) * rr
          const y = a[1] + ax[1] * t + (e1[1] * Math.cos(ang) + e2[1] * Math.sin(ang)) * rr
          const z = a[2] + ax[2] * t + (e1[2] * Math.cos(ang) + e2[2] * Math.sin(ang)) * rr
          if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1 || z < zLo || z >= zHi) continue
          const u = h01(Math.round(x * 1e5), Math.round(y * 1e5), q)
          let kind
          let hx
          let hy
          let hz
          if (role === 'myo') {
            kind = CELL.myoepithelial
            hx = 9 * UM
            hy = 1.5 * UM
            hz = 2 * UM
          } else if (role === 'clear') {
            kind = u < clearDark ? CELL.eccrineClear : CELL.eccrineDark
            hx = hy = 6 * UM
            hz = kind === CELL.eccrineClear ? 7 * UM : 5 * UM
          } else {
            // sebocytes mature toward the lobule centre: small basal cells at the rim, large lipid-laden inside
            kind = CELL.sebocyte
            const sz = fr > 0.8 ? 5 : fr > 0.5 ? 9 : 13
            hx = hy = hz = sz * UM
          }
          const tan = [ax[0], ax[1], ax[2]]
          const rad = [e1[0] * Math.cos(ang) + e2[0] * Math.sin(ang), e1[1] * Math.cos(ang) + e2[1] * Math.sin(ang), e1[2] * Math.cos(ang) + e2[2] * Math.sin(ang)]
          out.add(kind, role === 'myo' ? tan : rad, role === 'myo' ? rad : tan, hx, hy, hz, g.toTissue(x, y, z), [kind, u, RULE.ALWAYS, g.birth], [u, u, 0.45, 0.45])
        }
      }
    }
  }
}

/** Dermal brick (layer PAPILLARY, or RETICULAR s in [s0, s1)). */
export function genDermis(g, out, layer, s0, s1, lv) {
  fibroblasts(g, out, layer, s0, s1)
  if (layer === LAYER.PAPILLARY) papillaryFibres(g, out)
  else reticularFibres(g, out, s0, s1, lv)
  if (lv.elastosis) elastosisClumps(g, out, layer, s0, s1)
  if (lv.myofib) myofibroblasts(g, out, layer, s0, s1)
  const st = g.stackAt(g.cx, g.cy)
  const top = layer === LAYER.PAPILLARY ? st.dermTop : st.papBot + (st.dermBot - st.papBot) * s0
  const bot = layer === LAYER.PAPILLARY ? st.papBot : st.papBot + (st.dermBot - st.papBot) * s1
  glands(g, out, bot, top + (layer === LAYER.PAPILLARY ? 0.05 : 0))
}

/** Gland cells reaching into the upper fat (eccrine coils straddle the dermis-fat border, §2.4). */
export function genFatGlands(g, out, zLo, zHi) {
  glands(g, out, zLo, zHi)
}

export const DERMIS_CONST = Object.freeze({ SUB_ROWS, BUNDLE_SPACING, BUNDLE_LEN, BUNDLE_R, FIBRE_R, ELASTIC_R, CRIMP })
