// src/micro/immune-cells.js — WP4. Immune and inflammatory cells (SPEC §6 WP4, cell-histology §2.2, §2.4, §4.3):
// Langerhans cells (600 /mm^2, spinous rows 0-2 = 2-4 cells above the BM, never basal), epidermal T cells
// (100 /mm^2 + epi.lymphoExo), Munro microabscesses (neutrophils in the SC), Kogoj pustules (upper SS), the
// folliculitis pustule (neutrophils packed in the infundibulum), and the dermal residents (mast cells, macrophages,
// T cells, dermal dendritic cells) plus inflammatory infiltrates from dermis.infiltrate x CELL_MAX (representative
// subsample, true sizes; perivascular band of the upper dermis).

import { val } from '../data/anatomy.js'
import { CELL, LAYER, CELL_MAX } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { layerStack } from '../core/layers.js'
import { layerSpan } from '../core/tissue.js'
import { getLayout } from '../core/layout.js'
import { RULE } from './rules.js'
import { UM, hdir } from './writer.js'
import { LC_FRAC, TCELL_FRAC_PER_MM2, EPI_TCELLS_PER_MM2, LAT3, latSeed, forEachSite3, site3 } from './lattice.js'
import { PATH, PATH_SEEDS, forEachCand2 } from './pathology.js'

const LC_R = val('langerhansDendrites')[1] * UM // 40 um dendrite reach
const LYMPH_R = (val('lymphocyteUm') / 2) * UM
const NEUT_R = (val('neutrophilUm') / 2) * UM
const EOS_R = (val('eosinophilUm') / 2) * UM
const MAST_R = (val('mastCellUm') / 2) * UM
const MAC_R = (val('macrophageUm') / 2) * UM
const DDC_REACH = 30 * UM // dermal DC dendrites 20-40 um (cell-histology §4.3)
const LC_MAX = 2 // FIELDS epi.langerhans max

/** Langerhans / epidermal T-cell candidates at a spinous site of row k (shown live by rules 5 / 6). */
export function genEpidermalImmune(g, out, o, k, t, lv) {
  const lcCap = k < 3 ? Math.min(0.5, LC_FRAC * LC_MAX) : 0
  if (o.u1 < lcCap) {
    const d = hdir(o.u3)
    // star: body 12 um (dendrite reach 40 um gives a 0.15 x 40 = 6 um body radius)
    out.rowCell(CELL.langerhans, d, [-d[1], d[0], 0], LC_R, LC_R, LC_R * 0.8, t, [CELL.langerhans, o.u1, RULE.LANGERHANS, g.birth], [o.u2, o.id, 0.09, 0.11])
  }
  const tCap = k <= 1 ? Math.min(0.5, (EPI_TCELLS_PER_MM2 + lv.lymphoExoCap) * TCELL_FRAC_PER_MM2) : 0
  if (o.u1 < Math.min(1, LC_FRAC * LC_MAX) + tCap && k <= 1) {
    const d = hdir(o.u3)
    out.rowCell(CELL.tcell, d, [-d[1], d[0], 0], LYMPH_R, LYMPH_R, LYMPH_R, t, [CELL.tcell, o.u1, RULE.TCELL_EPI, g.birth], [o.u2, o.id, 0.8, 0.8])
  }
}

/** Neutrophil cluster of `n` cells around (cx, cy) in layer L at tissue depth s0 (spread ds), rule with threshold u. */
function cluster(g, out, cx, cy, rUm, L, s0, ds, n, u, rule, seed) {
  for (let i = 0; i < n; i++) {
    const h = pcg3d(i, seed, 0x0a41)
    const a = ((h[0] >>> 8) / 16777216) * 2 * Math.PI
    const rr = Math.sqrt((h[1] >>> 8) / 16777216) * rUm * UM
    const x = cx + Math.cos(a) * rr
    const y = cy + Math.sin(a) * rr
    if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
    const s = Math.min(0.95, Math.max(0.05, s0 + ((h[2] >>> 8) / 16777216 - 0.5) * ds))
    const d = hdir((h[2] >>> 8) / 16777216)
    out.add(CELL.neutrophil, d, [-d[1], d[0], 0], NEUT_R, NEUT_R, NEUT_R * 0.8, [x, y, s, L], [CELL.neutrophil, u, rule, g.birth], [0.5, (h[0] >>> 8) / 16777216, 0.5, 0.5])
  }
}

/** Munro microabscesses (SC) and Kogoj pustules (upper SS): candidates at the FIELDS maximum, shown live. */
export function genEpidermalNeutrophils(g, out) {
  forEachCand2(PATH_SEEDS.MUNRO, PATH.MUNRO_A, g.x0 - 0.02, g.y0 - 0.02, g.x1 + 0.02, g.y1 + 0.02, (o) => {
    cluster(g, out, o.x, o.y, PATH.MUNRO_R_UM, LAYER.SC, PATH.MUNRO_S0 + PATH.MUNRO_DS * o.v, 0.1, PATH.MUNRO_N, o.u, RULE.MUNRO, Math.floor(o.id * 1e6))
  })
  forEachCand2(PATH_SEEDS.KOGOJ, PATH.KOGOJ_A, g.x0 - 0.02, g.y0 - 0.02, g.x1 + 0.02, g.y1 + 0.02, (o) => {
    cluster(g, out, o.x, o.y, PATH.KOGOJ_R_UM, LAYER.SS, 0.2, 0.25, 12, o.u, RULE.KOGOJ, Math.floor(o.id * 1e6))
  })
}

/** Folliculitis pustule: neutrophils packed in the infundibulum (orifice canal, 250 um along the axis) of every
 * follicle in this brick's column; shown live by follicle.pustule (representative subsample, 18 um lattice). */
export function genPustule(g, out) {
  const L = getLayout()
  const len = val('infundibulumLengthUm') * UM
  const rCanal = (val('orificeUm') / 2) * UM
  const rShaft = 0.5 * 45 * UM // terminal shaft occupies the canal centre (§2.3 terminalShaftUm)
  for (const fo of L.follicles) {
    const [ox, oy, oz] = fo.orifice
    if (ox < g.x0 - 0.15 || ox >= g.x1 + 0.15 || oy < g.y0 - 0.15 || oy >= g.y1 + 0.15) continue
    const ax = fo.axisDir
    const step = 0.018
    for (let t = 0.01; t < len; t += step) {
      for (let a = 0; a < 6; a++) {
        const h = pcg3d(fo.index, Math.round(t * 1e4), a)
        const ang = (a / 6) * 2 * Math.PI + ((h[0] >>> 8) / 16777216) * 0.8
        const rr = rShaft + 4 * UM + ((h[1] >>> 8) / 16777216) * (rCanal - rShaft - 8 * UM)
        // a frame perpendicular to the axis
        const px = -ax[1]
        const py = ax[0]
        const pl = Math.hypot(px, py) || 1
        const qx = ax[1] * 0 - ax[2] * (py / pl)
        const qy = ax[2] * (px / pl) - ax[0] * 0
        const qz = ax[0] * (py / pl) - ax[1] * (px / pl)
        const x = ox + ax[0] * t + (px / pl) * Math.cos(ang) * rr + qx * Math.sin(ang) * rr
        const y = oy + ax[1] * t + (py / pl) * Math.cos(ang) * rr + qy * Math.sin(ang) * rr
        const z = oz + ax[2] * t + qz * Math.sin(ang) * rr
        if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
        const u = (h[2] >>> 8) / 16777216
        out.add(CELL.neutrophil, [1, 0, 0], [0, 1, 0], NEUT_R, NEUT_R, NEUT_R, g.toTissue(x, y, z), [CELL.neutrophil, u * 0.98, RULE.PUSTULE, g.birth], [0.5, u, 0.5, 0.5])
      }
    }
  }
}

const INFIL = [
  // [field idx, cell kind, radius, lattice id, CELL_MAX key]
  [1, CELL.neutrophil, NEUT_R, 40, 'neut'],
  [2, CELL.eosinophil, EOS_R, 41, 'eos'],
  [3, CELL.macrophage, MAC_R, 42, 'macro'],
  [4, CELL.macrophage, MAC_R, 43, 'melanophage'],
]
// Tissue-mode instances clamp their center away from the layer boundaries on the GPU.
const infiltrateDepth = (stack, top, bottom, sv) =>
  stack.zTop - top + (top - bottom) * Math.min(0.98, Math.max(0.02, sv))

const latInf = (id, key, thicknessMm) => {
  const a = Math.cbrt(1 / CELL_MAX[key])
  return { id, a, rows: Math.max(1, Math.round(thicknessMm / a)) }
}

/**
 * Dermal immune cells of a dermal brick (layer PAPILLARY or RETICULAR, s range [s0, s1)): residents + infiltrate
 * candidates up to the brick's key level. `lv.infil` = [lymph, neut, eos, macro, melanophage] candidate fractions.
 */
export function genDermalImmune(g, out, layer, s0, s1, lv) {
  const pap = layer === LAYER.PAPILLARY
  const T = pap ? val('papillaryDermisUm') * UM : val('reticularDermisMm')
  const lattices = [
    [pap ? LAT3.MAST_PAP : LAT3.MAST_RET, CELL.mast, MAST_R],
    [pap ? LAT3.MAC_PAP : LAT3.MAC_RET, CELL.macrophage, MAC_R],
    [pap ? LAT3.TC_PAP : LAT3.TC_RET, CELL.tcell, LYMPH_R],
  ]
  if (pap) lattices.push([LAT3.DDC_PAP, CELL.ddc, DDC_REACH])
  for (const [L, kind, r] of lattices) {
    const S = latSeed(L.id, 0)
    forEachSite3(L, S, g.x0, g.y0, g.x1, g.y1, s0 * L.rows, s1 * L.rows, (o) => {
      const d = hdir(o.u1)
      const t = [o.x, o.y, o.w / L.rows, layer]
      const nucl = kind === CELL.ddc ? 0.12 : kind === CELL.tcell ? 0.8 : 0.45
      out.add(kind, d, [-d[1], d[0], 0.15 * (o.u2 - 0.5)], r * (0.9 + 0.2 * o.u3), r, kind === CELL.ddc ? r * 0.6 : r * 0.9, t, [kind, o.u1, RULE.ALWAYS, g.birth], [o.u2, o.id, nucl, nucl])
    })
  }
  // Enumerate the shared absolute-depth lattice, then assign each lymphocyte
  // to one half-open slab using the layer stack at its own lateral position.
  if (lv.infil[0] > 0) {
    const A = PATH.INFIL_A
    const depthLimit = PATH.INFIL_MAX_DEPTH_MM
    const lattice = { a: A }
    const seed = { seed: PATH_SEEDS.INFIL }
    const c = {}
    for (let j = Math.floor(g.y0 / A); j < Math.ceil(g.y1 / A); j++) {
      for (let i = Math.floor(g.x0 / A); i < Math.ceil(g.x1 / A); i++) {
        for (let k = 0; k < Math.ceil(depthLimit / A); k++) {
          site3(lattice, seed, i, j, k, c)
          const depth = c.w * A
          if (c.x < g.x0 || c.x >= g.x1 || c.y < g.y0 || c.y >= g.y1 || depth >= depthLimit) continue
          // Correlate recruitment within small neighbourhoods while preserving
          // uniform marginal thresholds. Mirrored in sdm_pathology.
          const patch = pcg3d(i >> 1, j >> 1, (k >> 1) ^ 0x0a45)
          c.u1 = ((patch[0] >>> 8) / 16777216 + 0.45 * c.u1) % 1
          if (c.u1 >= lv.infil[0]) continue
          const stack = layerStack(c.x, c.y, g.state)
          const [top, bottom] = layerSpan(layer, stack)
          if (top <= bottom) continue
          const sv = (depth - (stack.zTop - top)) / (top - bottom)
          if (sv < s0 || sv >= s1 || infiltrateDepth(stack, top, bottom, sv) >= depthLimit) continue
          out.add(CELL.lymphocyte, [1, 0, 0], [0, 1, 0], LYMPH_R, LYMPH_R, LYMPH_R, [c.x, c.y, sv, layer], [CELL.lymphocyte, c.u1, RULE.INFILTRATE, g.birth], [c.u2, c.id, 0.8, 0.8])
        }
      }
    }
  }
  for (const [idx, kind, r, id, key] of INFIL) {
    const cap = lv.infil[idx]
    if (!(cap > 0)) continue
    const L = latInf(id, key, T)
    const S = latSeed(L.id, pap ? 1 : 2)
    forEachSite3(L, S, g.x0, g.y0, g.x1, g.y1, s0 * L.rows, s1 * L.rows, (o) => {
      if (o.u1 >= cap) return
      const sv = o.w / L.rows
      const stack = layerStack(o.x, o.y, g.state)
      const [top, bottom] = layerSpan(layer, stack)
      if (infiltrateDepth(stack, top, bottom, sv) >= PATH.INFIL_MAX_DEPTH_MM) return
      const d = hdir(o.u3)
      // aE.x = 2 marks a melanophage (macrophage with phagocytosed melanin) for the shader
      out.add(kind, d, [-d[1], d[0], 0], r, r * 0.9, r * 0.85, [o.x, o.y, sv, layer], [kind, o.u1, RULE.INFILTRATE + idx, g.birth], [idx === 4 ? 2 : o.u2, o.id, 0.45, 0.45])
    })
  }
}
