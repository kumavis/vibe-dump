// src/micro/melanin.js — WP4. Pigment system (SPEC §6 WP4, cell-histology §2.1): melanocytes on the basement
// membrane (1,200 /mm^2, ~1:10 basal cells) with 5 dendrites of ~60 um that lengthen with epi.dendricity, and the
// melanocytic lesions (naevus nests that mature with depth, melanoma nests without maturation, pagetoid cells).
// Melanin caps over keratinocyte nuclei and melanosome clusters are NOT meshes: they are ray-cast inside each cell
// by the cell shader (density epi.melanin x epi.transfer, darkening with epi.ipd) and drawn on cut faces by
// sdm_pathology, so a tan changes continuously with no regeneration.

import { val } from '../data/anatomy.js'
import { CELL, LAYER } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { RULE } from './rules.js'
import { UM } from './writer.js'
import { PATH, PATH_SEEDS, forEachCand2, nestAt, nestCellKind, tumourOf } from './pathology.js'

const MEL_BODY = val('melanocyteBodyUm') / 2 // 4.5 um
const DENDRITE_REACH = val('melanocyteDendrites')[1] // 60 um
// diseases.md §11 (McKee / Weedon): naevus cells 14 um superficial -> 8 um deep (maturation); epithelioid melanoma
// cells 20 um; SCC nests of atypical keratinocytes ~ spinous size (15 um, design)
const NAEVUS_CELL_UM = [14, 8]
const MELANOMA_CELL_UM = 20
const SCC_CELL_UM = 15

/** Melanocyte candidate at a basal-row site (shown live while u1 < melProb). Star = body + dendrites. */
export function genMelanocyte(g, out, o, t, rowHUm) {
  void rowHUm
  const a = o.u3 * 2 * Math.PI
  const dir = [Math.cos(a), Math.sin(a), 0]
  const reach = DENDRITE_REACH * UM
  // plain tissue coordinate in SB (s = 0.62: on the basement membrane side of the row)
  const tt = [t[0], t[1], 0.62, LAYER.SB]
  const nr = 3 / (DENDRITE_REACH) // nucleus 6 um in a unit of the dendrite reach
  out.add(CELL.melanocyte, dir, [-dir[1], dir[0], 0], reach, reach, reach, tt, [CELL.melanocyte, o.u1, RULE.MELANOCYTE, g.birth], [o.u2, o.id, nr, nr])
}

/** Pagetoid melanoma cells (single cells climbing through SS / SG, pathology.js PAGETOID lattice). */
export function genPagetoid(g, out, lv) {
  const tu = tumourOf(g.state)
  if (!tu || tu.kind !== 'melanoma') return
  forEachCand2(PATH_SEEDS.PAGETOID, PATH.PAGETOID_A, g.x0, g.y0, g.x1, g.y1, (o) => {
    const f = g.fAt(o.x, o.y)
    if (o.u >= 0.5 * lv.pagetoidCap || Math.hypot(o.x - tu.c[0], o.y - tu.c[1]) > f.tumour.radiusMm) return
    const st = g.stackAt(o.x, o.y)
    const z = st.sbTop + (st.scBot - st.sbTop) * (0.15 + 0.7 * o.v)
    const r = (MELANOMA_CELL_UM / 2) * UM
    out.add(CELL.melanomaCell, [1, 0, 0], [0, 1, 0], r, r, r, g.toTissue(o.x, o.y, z, st), [CELL.melanomaCell, o.u / lv.pagetoidCap * 0.5, RULE.ALWAYS, g.birth], [o.v, o.id, 0.55, 0.55])
  })
}

/** Nest cells of naevi / melanoma / SCC whose nest centre lies in this brick column and depth range [d0, d1) mm. */
export function genNests(g, out, d0, d1) {
  const tu = tumourOf(g.state)
  if (!tu) return
  const f = g.f
  const A = PATH.NEST_A
  const kindName = nestCellKind(tu.kind)
  const kind = CELL[kindName]
  for (let k = Math.max(0, Math.floor(d0 / A) - 1); k <= Math.ceil(d1 / A); k++) {
    for (let j = Math.floor(g.y0 / A) - 1; j <= Math.ceil(g.y1 / A); j++) {
      for (let i = Math.floor(g.x0 / A) - 1; i <= Math.ceil(g.x1 / A); i++) {
        const n = nestAt(tu.kind, g.fAt((i + 0.5) * A, (j + 0.5) * A), tu.c, i, j, k)
        if (!n || n.x < g.x0 || n.x >= g.x1 || n.y < g.y0 || n.y >= g.y1 || n.d < d0 || n.d >= d1) continue
        const st = g.stackAt(n.x, n.y)
        const zc = st.zTop - n.d
        const R = n.r * UM
        const depthFrac = Math.min(1, n.d / Math.max(0.1, f.tumour.depthMm))
        const cellUm = kindName === 'naevusCell' ? NAEVUS_CELL_UM[0] + (NAEVUS_CELL_UM[1] - NAEVUS_CELL_UM[0]) * f.tumour.maturation * depthFrac
          : kindName === 'melanomaCell' ? MELANOMA_CELL_UM : SCC_CELL_UM
        const cellA = cellUm * UM * 0.92 // cells abut in a cohesive nest
        const m = Math.ceil(R / cellA)
        for (let c = -m; c <= m; c++) for (let b = -m; b <= m; b++) for (let a2 = -m; a2 <= m; a2++) {
          const h = pcg3d(a2 + 64, b + 64, (c + 64) ^ Math.floor(n.id * 16777216))
          const jx = ((h[0] >>> 8) / 16777216 - 0.5) * 0.3
          const jy = ((h[1] >>> 8) / 16777216 - 0.5) * 0.3
          const jz = ((h[2] >>> 8) / 16777216 - 0.5) * 0.3
          const dx = (a2 + jx) * cellA
          const dy = (b + jy) * cellA
          const dz = (c + jz) * cellA
          const q = Math.hypot(dx, dy, dz) / R
          if (q > 1) continue
          const x = n.x + dx
          const y = n.y + dy
          const z = zc + dz
          if (n.pearl && q < 0.55) {
            // keratin pearl: concentric keratinised (anucleate) lamellae at the nest centre
            if (q > 0.15 && ((a2 + b + c) & 1) === 0) {
              const tdir = [-dy, dx, 0.2 * dz]
              out.add(CELL.corneocyte, Math.hypot(...tdir) > 0 ? tdir : [1, 0, 0], [0, 0, 1], cellA * 0.9, cellA * 0.9, 0.8 * UM, g.toTissue(x, y, z), [CELL.corneocyte, 0, RULE.ALWAYS, g.birth], [0.99, n.id, 0, 0])
            }
            continue
          }
          // naevi mature with depth (smaller deeper cells); melanoma cells stay large and atypical
          const sz = cellUm * UM * 0.5
          const u = (h[0] >>> 8) / 16777216
          // tumour.mitoses: a share of the nest cells are in mitosis (rounded, chromosome plate)
          const k2 = (h[2] >>> 8) / 16777216 < 0.25 * f.tumour.mitoses ? CELL.mitotic : kind
          out.add(k2, [Math.cos(u * 6.28), Math.sin(u * 6.28), 0], [0, 0, 1], sz, sz * 0.9, sz, g.toTissue(x, y, z), [k2, u, RULE.ALWAYS, g.birth], [0.5, (h[1] >>> 8) / 16777216, 0.45, 0.45])
        }
      }
    }
  }
}

/** True when world point (x, y, z) lies inside a tumour nest (keratinocyte / fibroblast sites there are skipped). */
export function inNest(g, x, y, z) {
  const tu = tumourOf(g.state)
  if (!tu) return false
  const A = PATH.NEST_A
  const st = g.stackAt(x, y)
  const d = st.zTop - z
  const i0 = Math.floor(x / A - 0.5)
  const j0 = Math.floor(y / A - 0.5)
  const k0 = Math.floor(d / A - 0.5)
  for (let dk = 0; dk <= 1; dk++) for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) {
    const n = nestAt(tu.kind, g.fAt(x, y), tu.c, i0 + di, j0 + dj, k0 + dk)
    if (n && Math.hypot(x - n.x, y - n.y, d - n.d) < n.r * UM) return true
  }
  return false
}

export const MELANIN_CONST = Object.freeze({ MEL_BODY, DENDRITE_REACH, NAEVUS_CELL_UM, MELANOMA_CELL_UM, SCC_CELL_UM })
