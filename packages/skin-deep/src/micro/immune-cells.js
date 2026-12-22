// src/micro/immune-cells.js — WP4. Immune and inflammatory cells (SPEC §6 WP4, cell-histology §2.2, §2.4, §4.3):
// Langerhans cells (600 /mm^2, spinous rows 0-2 = 2-4 cells above the BM, never basal), epidermal T cells
// (100 /mm^2 + epi.lymphoExo), Munro microabscesses (neutrophils in the SC), Kogoj pustules (upper SS), the
// folliculitis pustule (neutrophils packed in the infundibulum), and the dermal residents (mast cells, macrophages,
// T cells, dermal dendritic cells) plus inflammatory infiltrates from dermis.infiltrate x CELL_MAX in the upper dermis.

import { val } from '../data/anatomy.js'
import { CELL, LAYER, CELL_MAX } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { layerStack, nearestPapilla } from '../core/layers.js'
import { layerSpan } from '../core/tissue.js'
import { follicleModel } from '../anatomy/pilo/follicle.js'
import { PUS_DISTEND } from '../anatomy/pilo/glsl/hair.glsl.js'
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

// A rotated spiral keeps the members of a microabscess separated. The
// section evaluates the identical cell centres (sdm_neutroCluster).
export function clusterMember(i, count, rUm, phase) {
  const angle = phase * 2 * Math.PI + i * 2.39996323
  const r = Math.sqrt((i + 0.35) / count) * rUm * UM
  return [r * Math.cos(angle), r * Math.sin(angle), (phase + i * 0.381966) % 1]
}

export function genEpidermalNeutrophils(g, out) {
  function cluster(seed, spacing, radius, count, rule, layer, ds) {
    const pad = radius * UM
    forEachCand2(seed, spacing, g.x0 - pad, g.y0 - pad, g.x1 + pad, g.y1 + pad, (o) => {
      const s0 = layer === LAYER.SC ? PATH.MUNRO_S0 + PATH.MUNRO_DS * o.v : 0.2
      for (let i = 0; i < count; i++) {
        const [dx, dy, u] = clusterMember(i, count, radius, o.w)
        const x = o.x + dx, y = o.y + dy
        if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
        const d = hdir(u)
        out.add(CELL.neutrophil, d, [-d[1], d[0], 0], NEUT_R, NEUT_R, NEUT_R * 0.8,
          [x, y, s0 + (u - 0.5) * ds, layer], [CELL.neutrophil, o.u, rule, g.birth], [0.5, u, 0.5, 0.5])
      }
    })
  }
  cluster(PATH_SEEDS.MUNRO, PATH.MUNRO_A, PATH.MUNRO_R_UM, PATH.MUNRO_N, RULE.MUNRO, LAYER.SC, 0.1)
  cluster(PATH_SEEDS.KOGOJ, PATH.KOGOJ_A, PATH.KOGOJ_R_UM, PATH.KOGOJ_N, RULE.KOGOJ, LAYER.SS, 0.25)
}

// Pack successive annuli between the actual shaft and the tapering canal.
// The threshold is the distension required to admit the cell's outer edge.
// Rotations vary by ring and level so adjoining levels do not form columns.
export function canalCells(m, visit) {
  const pitch = 2 * NEUT_R
  for (let k = 0; (k + 1) * pitch <= m.tDuct; k++) {
    const t = (k + 0.5) * pitch
    const lumen = 0.97 * m.lumenAt(t)
    for (let ring = 0; ; ring++) {
      const radius = m.shaftR + (ring + 0.5) * pitch
      const threshold = ((radius + NEUT_R) / lumen - 1) / PUS_DISTEND
      if (threshold >= 1) break
      const n = Math.floor(Math.PI / Math.asin(NEUT_R / radius))
      const phase = (pcg3d(m.index, k, ring)[0] >>> 8) / 16777216
      for (let i = 0; i < n; i++) {
        const u = (phase + i / n) % 1
        const a = 2 * Math.PI * u
        const xyz = m.at(t, radius * Math.cos(a), radius * Math.sin(a))
        if (xyz[2] > m.o[2]) continue
        visit(xyz, Math.max(threshold, 0.08 * u), u)
      }
    }
  }
}

// Each canal crosses several bricks. Compute the fixed positions once and
// keep the cache tied to the layout, independent of timeline and camera.
const canals = new WeakMap()
export function genPustule(g, out) {
  const reach = (val('infundibulumLengthUm') + val('orificeUm') * 0.5 * (1 + PUS_DISTEND)) * UM
  for (const fo of getLayout().follicles) {
    const [ox, oy] = fo.orifice
    if (ox < g.x0 - reach || ox >= g.x1 + reach || oy < g.y0 - reach || oy >= g.y1 + reach) continue
    if (!g.state.zones.some(({ fields: { follicle: f } }) => f.pustule > 0 && (!f.ids?.length || f.ids.includes(fo.id)))) continue
    let cells = canals.get(fo)
    if (!cells) {
      cells = []
      canalCells(follicleModel(fo), (p, rank, u) => cells.push([...p, rank, u]))
      canals.set(fo, cells)
    }
    for (const [x, y, z, threshold, u] of cells) {
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      out.add(CELL.neutrophil, [1, 0, 0], [0, 1, 0], NEUT_R, NEUT_R, NEUT_R,
        g.toTissue(x, y, z), [CELL.neutrophil, threshold, RULE.PUSTULE, g.birth], [0.5, u, 0.5, 0.5])
    }
  }
}

// Fixed identity, lineage and recruitment order through the entire course.
// The two staggered sets of columns let a section look up a column's own
// surface height before selecting a depth interval, even on steep relief.
const INFIL = [
  [CELL.lymphocyte, LYMPH_R, CELL_MAX.lymph],
  [CELL.neutrophil, NEUT_R, CELL_MAX.neut],
  [CELL.eosinophil, EOS_R, CELL_MAX.eos],
  [CELL.macrophage, MAC_R, CELL_MAX.macro],
  [CELL.macrophage, MAC_R, CELL_MAX.melanophage],
]
const total = INFIL.reduce((sum, row) => sum + row[2], 0)
export const INFIL_CDF = INFIL.map((_, i) => INFIL.slice(0, i + 1).reduce((sum, row) => sum + row[2], 0) / total)

// Near a perfused papilla's loop or the superficial plexus, recruit earlier.
// More sites are eligible in these cuffs even at peak. Normalize the lattice
// by mean eligibility in the reference dermis (PATH.INFIL_A).
export function recruitRank(u, pap, depth) {
  const cuff = pap.hasLoop ? Math.max(0, 1 - Math.abs(pap.dist - 0.031) / 0.028) : 0
  const plexus = Math.max(0, 1 - Math.abs(depth - 0.24) / 0.085)
  const bias = Math.max(plexus, cuff * Math.max(0, Math.min(1, (0.31 - depth) / 0.07)))
  return u / (0.54 + 0.46 * bias)
}

export function forEachInfiltrate(rect, state, caps, visit) {
  if (!caps.some(x => x > 0)) return
  const a = PATH.INFIL_A
  const L = { a }, S = { seed: PATH_SEEDS.INFIL }
  const c = {}
  // Rotate the grid off both cutting axes. A section along x=0 or y=0
  // would otherwise pass through a continuous gap between columns.
  const i0 = Math.floor((0.8 * rect.x0 + 0.6 * rect.y0) / a)
  const i1 = Math.ceil((0.8 * rect.x1 + 0.6 * rect.y1) / a)
  const j0 = Math.floor((0.8 * rect.y0 - 0.6 * rect.x1) / a)
  const j1 = Math.ceil((0.8 * rect.y1 - 0.6 * rect.x0) / a)
  for (let j = j0; j < j1; j++) {
    for (let i = i0; i < i1; i++) {
      for (let phase = 0; phase < 2; phase++) {
        const column = site3(L, S, i, j, phase - 2)
        const x = 0.8 * column.x - 0.6 * column.y
        const y = 0.6 * column.x + 0.8 * column.y
        if (x < rect.x0 || x >= rect.x1 || y < rect.y0 || y >= rect.y1) continue
        const pap = nearestPapilla(x, y)
        let stack
        for (let k = phase; k * a < PATH.INFIL_MAX_DEPTH_MM; k += 2) {
          site3(L, S, i, j, k, c)
          const depth = c.w * a
          if (depth >= PATH.INFIL_MAX_DEPTH_MM) continue
          const idx = INFIL_CDF.findIndex(t => c.u2 < t)
          if (!caps[idx]) continue
          const rank = recruitRank(c.u1, pap, depth)
          if (rank >= caps[idx]) continue
          stack ??= layerStack(x, y, state)
          const z = stack.zTop - depth
          if (z > stack.dermTop || z <= stack.dermBot) continue
          const layer = z > stack.papBot ? LAYER.PAPILLARY : LAYER.RETICULAR
          const [top, bottom] = layerSpan(layer, stack)
          visit({ x, y, z, depth, layer, sv: (top - z) / (top - bottom), rank, idx, id: c.id })
        }
      }
    }
  }
}

/**
 * Dermal immune cells of a dermal brick (layer PAPILLARY or RETICULAR, s range [s0, s1)): residents + infiltrate
 * candidates up to the brick's key level. `lv.infil` = [lymph, neut, eos, macro, melanophage] candidate fractions.
 */
export function genDermalImmune(g, out, layer, s0, s1, lv) {
  const pap = layer === LAYER.PAPILLARY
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
  forEachInfiltrate(g, g.state, lv.infil, ({ x, y, depth, layer: owner, sv, rank, idx, id }) => {
    if (layer !== owner || sv < s0 || sv >= s1) return
    const [kind, r] = INFIL[idx]
    const d = hdir(id)
    const nucleus = idx === 0 ? 0.8 : 0.45
    out.add(kind, d, [-d[1], d[0], 0], r, r, r, [x, y, sv, layer],
      [kind, rank, RULE.INFILTRATE + idx, g.birth], [idx === 4 ? 2 : id, id, nucleus, nucleus], [0, 0, depth, 0])
  })
}
