// src/micro/vascular-cells.js — WP4. Cells of the capillary loops and of the wound (SPEC §6 WP4, cell §4.1, §4.4,
// wounds §3): each papilla that carries a loop (86 %, the core papilla lattice + hash, relief.js papillaCell) gets a
// hairpin of 10 / 12 um OD whose apex sits 5 um below the dermal papilla tip (§2.5 capillaryApexDepthUm = tip + 5),
// lined by 25 um endothelial cells with pericytes on ~35 % of the wall and red cells in single file (1 per 9 um of
// lumen, deformed to the 6 um lumen). The loop is written in tissue coordinates of the PAPILLARY layer, so it can
// never rise above the DEJ (RBCs never sit above the DEJ, §7.2). The wound adds the clot (fibrin 0.15 um threads,
// RBCs, platelets), capillary sprouts in granulation tissue and, when infected, neutrophils (pus).
// LOOP PATH: `capillaryLoopPath()` is exported so the L1 loop tubes (WP2) can follow the same hairpin.

import { val } from '../data/anatomy.js'
import { CELL, WOUND_FILL } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { papillaCell, PAPILLA, dejAmplitudeUm } from '../core/relief.js'
import { sampleTissue } from '../core/zones.js'
import { layerStackF } from '../core/layers.js'
import { closestOnPath, woundColumn } from '../core/wound.js'
import { RULE } from './rules.js'
import { UM } from './writer.js'
import { genWoundMicrobes } from './microbes.js'

const U24 = 1 / 16777216
const RBC = val('rbcUm') // [7.8, 2.2]
const LUMEN = val('capillaryLumenUm') // 6
const ART_OD = val('capillaryArterialOdUm') // 10
const VEN_OD = val('capillaryVenousOdUm') // 12
const ENDO_LEN = val('endothelialCellUm') // 25
const PERICYTE = val('pericyteCoverage') // 0.35
const PLATELET = val('plateletUm') // [2.5, 0.8]
const FIBRIN_R = (val('fibrinFibreUm') / 2) * UM
const NEUT_R = (val('neutrophilUm') / 2) * UM
const TIP_GAP_UM = val('capillaryApexDepthUm') - (val('epidermisTotalUm') - val('dejHalfAmplitudeUm')) // 60 - 55 = 5
const LOOP_HALF_SEP = 0.007 // limbs 7 um either side of the papilla axis (WP2 structures.glsl.js LOOP_LIMB_HALF_SEP_MM, design)
const RBC_PITCH = 9 * UM // single file, ~1 per 8-10 um (cell-histology §4.4)

/**
 * capillaryLoopPath(papilla, stack, f) -> polyline of world points [x, y, z, limb] from the arterial foot at the
 * superficial plexus, over the hairpin, down to the venous foot (limb 0 arterial .. 1 venous). Same geometry as
 * WP2's analytic loop (anatomy/glsl/structures.glsl.js sda_loopFrame / sda_loopDist, so the cells line the tube the
 * section and the L1 tiles draw): orientation fract(loopU * 7.31 + 0.137) * 2 pi, limbs 7 um either side of the
 * papilla axis (design, WP2), hairpin arc of that radius whose apex lies 5 um below the dermal papilla tip
 * (capillaryApexDepthUm 60 - papilla tip 55), feet at the superficial plexus depth (0.24 mm below the epidermis).
 */
export function capillaryLoopPath(p, stack, f) {
  const hz = pcg3d(p.i, p.j, PAPILLA.SEED)
  const loopU = Math.fround((hz[2] >>> 8) * U24)
  const w = loopU * 7.31 + 0.137
  const ang = (w - Math.floor(w)) * 2 * Math.PI
  const kx = Math.cos(ang)
  const ky = Math.sin(ang)
  const e = LOOP_HALF_SEP
  const s = stack(p.x, p.y)
  const dermMid = s.dejMid - (s.dej - s.dermTop)
  const tip = dermMid + dejAmplitudeUm(f) / 1000
  const rA = (ART_OD / 2) * UM
  const rV = (VEN_OD / 2) * UM
  const apex = tip - Math.max(TIP_GAP_UM * UM, 0.5 * (rA + rV) + 0.0005)
  const zPlex = dermMid - (val('superficialPlexusDepthMm') - val('epidermisTotalUm') * UM)
  const zc = apex - e
  const pts = []
  const N = 12
  for (let i = 0; i <= N; i++) pts.push([p.x - kx * e, p.y - ky * e, zPlex + ((zc - zPlex) * i) / N, 0])
  for (let k = 1; k < 8; k++) {
    const a = (Math.PI * k) / 8
    pts.push([p.x - kx * e * Math.cos(a), p.y - ky * e * Math.cos(a), zc + e * Math.sin(a), k / 8])
  }
  for (let i = N; i >= 0; i--) pts.push([p.x + kx * e, p.y + ky * e, zPlex + ((zc - zPlex) * i) / N, 1])
  return pts
}

/** Capillary loops whose papilla centre lies in the brick (papillary brick). */
export function genLoops(g, out) {
  const A = PAPILLA.A_MM
  const ROW = PAPILLA.ROW_MM
  const j0 = Math.floor(g.y0 / ROW) - 1
  const j1 = Math.ceil(g.y1 / ROW) + 1
  for (let j = j0; j <= j1; j++) {
    const i0 = Math.floor(g.x0 / A - 0.5 * j) - 1
    const i1 = Math.ceil(g.x1 / A - 0.5 * j) + 1
    for (let i = i0; i <= i1; i++) {
      const p = papillaCell(i, j)
      if (p.x < g.x0 || p.x >= g.x1 || p.y < g.y0 || p.y >= g.y1) continue
      genSprouts(g, out, p)
      if (!p.hasLoop) continue
      if (g.state.wound && woundColumn(p.x, p.y, g.state)?.inFootprint) continue // cut loops are part of the wound
      const path = capillaryLoopPath(p, g.stackAt, g.fAt(p.x, p.y))
      // arc length
      const L = [0]
      for (let k = 1; k < path.length; k++) L.push(L[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1], path[k][2] - path[k - 1][2]))
      const total = L[L.length - 1]
      const at = (sArc) => {
        let k = 1
        while (k < L.length - 1 && L[k] < sArc) k++
        const t = (sArc - L[k - 1]) / Math.max(1e-9, L[k] - L[k - 1])
        const P = path[k - 1]
        const Q = path[k]
        const tan = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]
        return { p: [P[0] + tan[0] * t, P[1] + tan[1] * t, P[2] + tan[2] * t], tan, limb: P[3] + (Q[3] - P[3]) * t }
      }
      const uid = (pcg3d(i, j, 0x0a62)[0] >>> 8) * U24
      // red cells in single file, deformed to the lumen ("parachute" in a 6 um capillary)
      const rD = Math.min(RBC[0], LUMEN + 0.5) / 2
      for (let s = RBC_PITCH * (0.3 + 0.6 * uid); s < total; s += RBC_PITCH) {
        const { p: q, tan } = at(s)
        const side = Math.abs(tan[2]) > 0.5 ? [1, 0, 0] : [0, 0, 1]
        out.add(CELL.rbc, side, [tan[1] * side[2] - tan[2] * side[1], tan[2] * side[0] - tan[0] * side[2], tan[0] * side[1] - tan[1] * side[0]], rD * UM, rD * UM, (RBC[1] / 2) * UM * 1.1, g.toTissue(q[0], q[1], q[2]), [CELL.rbc, uid, RULE.ALWAYS, g.birth], [0, uid, 0, 0])
      }
      // endothelium: 25 um cells, two around the circumference, staggered; nucleus bulging into the lumen
      let n = 0
      for (let s = ENDO_LEN * 0.5 * uid; s < total; s += ENDO_LEN * 0.55) {
        const { p: q, tan, limb } = at(s)
        const tl = Math.hypot(...tan) || 1
        const T = tan.map((v) => v / tl)
        const ref = Math.abs(T[2]) > 0.5 ? [1, 0, 0] : [0, 0, 1]
        let e1 = [T[1] * ref[2] - T[2] * ref[1], T[2] * ref[0] - T[0] * ref[2], T[0] * ref[1] - T[1] * ref[0]]
        const l1 = Math.hypot(...e1)
        e1 = e1.map((v) => v / l1)
        const e2 = [T[1] * e1[2] - T[2] * e1[1], T[2] * e1[0] - T[0] * e1[2], T[0] * e1[1] - T[1] * e1[0]]
        const R = (0.5 * (ART_OD + (VEN_OD - ART_OD) * limb) - 0.6) * UM
        for (const side of [0, 1]) {
          const ang = (n % 2) * 1.5708 + side * Math.PI
          const nrm = [e1[0] * Math.cos(ang) + e2[0] * Math.sin(ang), e1[1] * Math.cos(ang) + e2[1] * Math.sin(ang), e1[2] * Math.cos(ang) + e2[2] * Math.sin(ang)]
          const w = [q[0] + nrm[0] * R, q[1] + nrm[1] * R, q[2] + nrm[2] * R]
          out.add(CELL.endothelial, T, [nrm[1] * T[2] - nrm[2] * T[1], nrm[2] * T[0] - nrm[0] * T[2], nrm[0] * T[1] - nrm[1] * T[0]], (ENDO_LEN / 2) * UM, 3.2 * UM, 0.6 * UM, g.toTissue(w[0], w[1], w[2]), [CELL.endothelial, uid, RULE.ALWAYS, g.birth], [0, uid, 0.14, 1.2])
          if (((n * 2 + side) * 0.618 + uid) % 1 < PERICYTE * 0.55) {
            const pw = [q[0] + nrm[0] * (R + 2 * UM), q[1] + nrm[1] * (R + 2 * UM), q[2] + nrm[2] * (R + 2 * UM)]
            out.add(CELL.pericyte, T, nrm, 5 * UM, 1.5 * UM, 4 * UM, g.toTissue(pw[0], pw[1], pw[2]), [CELL.pericyte, uid, RULE.ALWAYS, g.birth], [0, uid, 0.4, 0.4])
          }
        }
        n++
      }
    }
  }
}

/** Angiogenic sprouts (vessels.angiogenesis): endothelial cords budding from the plexus toward the papilla,
 * candidates shown live by rule ANGIO (new loops in healing and inflamed skin; psoriasis, wounds). */
function genSprouts(g, out, p) {
  const st = g.stackAt(p.x, p.y)
  for (let k = 0; k < 3; k++) {
    const h = pcg3d(p.i, p.j, 0x0a64 + k)
    const u = (h[0] >>> 8) * U24
    const a = ((h[1] >>> 8) * U24) * 2 * Math.PI
    const r = 0.012 + 0.02 * ((h[2] >>> 8) * U24)
    const x = p.x + Math.cos(a) * r
    const y = p.y + Math.sin(a) * r
    const z = st.papBot + (st.dermTop - st.papBot) * (0.15 + 0.2 * k)
    out.add(CELL.endothelial, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1], [Math.cos(a), Math.sin(a), 0], 11 * UM, 3.5 * UM, 2.5 * UM, g.toTissue(x, y, z, st), [CELL.endothelial, u, RULE.ANGIO, g.birth], [0, u, 0.2, 0.5])
  }
}

// Glass volume. Each junction owns two links to the next plane. Alternate
// their direction between x and y, so every interior node is shared by four
// strands. Global integer addresses, including z, survive slab boundaries.
// Cache exact column samples locally. A brick's coarse fAt grid would give
// different tissue coordinates for the same junction on the other side.
function genFibrin(g, out, zLo, zHi) {
  const pitch = 0.009
  const columns = new Map()
  function column(i, j) {
    const key = i * 2048 + j // 10 mm block spans fewer than 2048 columns
    if (columns.has(key)) return columns.get(key)
    const h = pcg3d(i, j, 0xfa11)
    const x = (i + 0.1 + 0.8 * (h[0] >>> 8) * U24) * pitch
    const y = (j + 0.1 + 0.8 * (h[1] >>> 8) * U24) * pitch
    const f = sampleTissue(g.state, x, y)
    const stack = layerStackF(x, y, f, g.state)
    const c = woundColumn(x, y, g.state, f, stack)
    const value = c.inFootprint && !c.scar && c.bedZ < c.crustBotZ ? { x, y, stack, c } : null
    columns.set(key, value)
    return value
  }
  function junction(i, j, k, col, owner) {
    if (!col) return null
    const h = pcg3d(i, j, k ^ 0xfa12)
    const z = (k + 0.1 + 0.8 * (h[0] >>> 8) * U24) * pitch
    if (owner && (z < zLo || z >= zHi)) return null
    if (z < col.c.bedZ || z >= col.c.crustBotZ) return null
    return g.toTissue(col.x, col.y, z, col.stack)
  }
  for (let j = Math.floor(g.y0 / pitch); j < Math.ceil(g.y1 / pitch); j++) {
    for (let i = Math.floor(g.x0 / pitch); i < Math.ceil(g.x1 / pitch); i++) {
      const col = column(i, j)
      if (!col || col.x < g.x0 || col.x >= g.x1 || col.y < g.y0 || col.y >= g.y1) continue
      const start = Math.floor(Math.max(zLo, col.c.bedZ) / pitch)
      const end = Math.ceil(Math.min(zHi, col.c.crustBotZ) / pitch)
      // Keep even i+j+k. Every link goes upwards exactly once.
      for (let k = start + ((i + j + start) & 1); k < end; k += 2) {
        const a = junction(i, j, k, col, true)
        if (!a) continue
        const h = pcg3d(i, j, k ^ 0xfa13)
        for (const side of [-1, 1]) {
          const ii = k & 1 ? i : i + side
          const jj = k & 1 ? j + side : j
          const b = junction(ii, jj, k + 1, column(ii, jj), false)
          if (!b) continue
          const u = (h[side > 0 ? 1 : 0] >>> 8) * U24
          out.seg(CELL.fibrin, a, b, FIBRIN_R * (0.75 + 0.5 * u), [CELL.fibrin, u, RULE.CLOT, g.birth], [0, u, 0, 0])
        }
      }
    }
  }
}

/**
 * Wound contents in a brick's z range [zLo, zHi): clot (fibrin threads, trapped RBCs, platelets; rule CLOT / BLEED),
 * capillary sprouts in granulation tissue (rule ANGIO) and pus neutrophils when infected (rule INFECTION).
 * Representative subsample on a 9 um lattice (§4 rule "representative subsamples").
 */
export function genWoundCells(g, out, zLo, zHi) {
  const w = g.state.wound
  if (!w) return
  // Skip both wound lattices in distant bricks. The fully open width
  // bounds the plug, including the 5% lateral displacement of either lip.
  const radius = 0.5 * Math.hypot(g.x1 - g.x0, g.y1 - g.y0)
  if (closestOnPath(g.cx, g.cy, w).u > radius + 0.525 * (w.widthMm + w.gapeMm)) return
  // The epidermis slab overlaps the papillary slab by a small margin.
  // Give that interval to papillary tissue to avoid duplicate strands.
  const center = g.stackAt(g.cx, g.cy)
  genFibrin(g, out, zHi === center.filmTop ? center.dermTop : zLo, zHi)
  const A = 0.009
  for (let j = Math.floor(g.y0 / A); j < Math.ceil(g.y1 / A); j++) {
    for (let i = Math.floor(g.x0 / A); i < Math.ceil(g.x1 / A); i++) {
      const x = (i + 0.5) * A
      const y = (j + 0.5) * A
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      const col = woundColumn(x, y, g.state, g.fAt(x, y), g.stackAt(x, y))
      if (!col || !col.inFootprint) continue
      const f = g.fAt(x, y)
      const st = g.stackAt(x, y)
      if (col.bedZ >= zLo && col.bedZ < zHi && !col.scar) genWoundMicrobes(g, out, col, x, y, st, i, j)
      // clot between the bed and its (max) top; candidates at clot = 1, shown live by wound.clot / wound.bleed
      const clotTop = col.bedZ + (col.zTop - col.bedZ) * 1.0
      for (let z = Math.max(col.floorZ, zLo) + A * 0.5; z < Math.min(clotTop, zHi); z += A) {
        if (col.scar) break
        const h = pcg3d(i, j, Math.round(z / A) ^ 0x0a63)
        const u = (h[0] >>> 8) * U24
        const v = (h[1] >>> 8) * U24
        const jz = ((h[2] >>> 8) * U24 - 0.5) * A * 0.6
        if (z < col.bedZ) {
          // granulation tissue below the clot: capillary sprouts (endothelial cords) and fibroblasts handled by
          // dermis-cells; here the sprouts, rule ANGIO
          if (v < 0.25) out.add(CELL.endothelial, [0, 0, 1], [1, 0, 0], 12 * UM, 3 * UM, 2 * UM, g.toTissue(x, y, z + jz, st), [CELL.endothelial, u, RULE.ANGIO, g.birth], [0, u, 0.15, 0.5])
          continue
        }
        const tt = g.toTissue(x + (v - 0.5) * A * 0.5, y + (u - 0.5) * A * 0.5, z + jz, st)
        if (v < 0.55) {
          const d = [Math.cos(u * 6.28), Math.sin(u * 6.28), (v - 0.3)]
          out.add(CELL.rbc, d, [-d[1], d[0], 0.3], (RBC[0] / 2) * UM, (RBC[0] / 2) * UM, (RBC[1] / 2) * UM, tt, [CELL.rbc, u, RULE.BLEED, g.birth], [0, u, 0, 0])
        } else if (v < 0.75) {
          out.add(CELL.platelet, [1, u - 0.5, 0], [0, 0, 1], (PLATELET[0] / 2) * UM, (PLATELET[0] / 2) * UM, (PLATELET[1] / 2) * UM, tt, [CELL.platelet, u, RULE.CLOT, g.birth], [0, u, 0, 0])
        } else if (f.wound.infection > 0 || g.state.wound) {
          // pus: neutrophils (live only while infected)
          out.add(CELL.neutrophil, [1, 0, 0], [0, 1, 0], NEUT_R, NEUT_R, NEUT_R, tt, [CELL.neutrophil, u, RULE.INFECTION, g.birth], [0.5, u, 0.5, 0.5])
        }
      }
    }
  }
}

export const VASC_CONST = Object.freeze({ RBC_PITCH, LOOP_HALF_SEP, TIP_GAP_UM, WOUND_FILL })
