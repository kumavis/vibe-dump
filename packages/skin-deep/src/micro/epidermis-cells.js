// src/micro/epidermis-cells.js — WP4. Keratinocytes of every stratum (SPEC §5.6, cell-histology §1), Merkel cells
// (touch dome only, §2.10), intra-epidermal nerve fibres (350 /mm^2, bricks only) and the migrating epithelial
// tongue of a wound. True sizes: basal columns 9 x 12 um on a 9.4 um lattice (10,000 /mm^2 x 1.2 undulation + 1,200
// melanocytes), spinous 18 x 10 / 22 x 8 um, granular 25 x 3 um, corneocytes 38 um x 1.05 um hexagonal plates in
// offset shingled layers with 0.075 um lipid gaps (the plate fills 1.05 / 1.125 of each row).
// Row cells are written in ROW mode: the shader places row k of the live n rows, so thickening never regenerates.

import { val } from '../data/anatomy.js'
import { CELL, LAYER } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { WOUND_FILL } from '../core/contract.js'
import { woundFillAt } from '../core/wound.js'
import {
  rowLattice, forEachRowSite, ROW_LATTICES, SS_LOW_ROWS, MERKEL_FRAC, inTouchDome, MITOTIC_INDEX, relHeight,
  nucleusAxes, LC_FRAC, SS_ROW_H_MM, NUCLEUS,
} from './lattice.js'
import { RULE, MODE } from './rules.js'
import { UM } from './writer.js'
import { genMelanocyte, genPagetoid } from './melanin.js'
import { genEpidermalImmune } from './immune-cells.js'

const R3 = Math.sqrt(3)
const PLATE_FILL = val('corneocyteThicknessUm') / (val('corneocyteThicknessUm') + val('scLipidGapUm')) // 0.933
const IENF_A = Math.sqrt(1 / val('ienfEntryPerMm2')) // one fibre entry per cell of this square lattice
const IENF_R = val('ienfDiameterUm') / 2 / 1000
const ROT = (u) => [Math.cos(u * Math.PI * 2), Math.sin(u * Math.PI * 2), 0]

/** Nucleus axes in local units for a row cell (z relative to the cell's half height in the live row). */
function nucLocal(kind, layer, k, hxUm, hzFrac, rowHUm) {
  const [r, rz] = nucleusAxes(kind, layer, k, rowHUm)
  return [r / hxUm, rz / Math.max(1e-3, hzFrac * rowHUm)]
}

/** Is a world point inside the open wound or a wound fill (cells are not generated there, §5.3.4)? */
export function inWound(g, x, y, z) {
  if (!g.state.wound) return false
  return woundFillAt(x, y, z, g.state, g.fAt(x, y), g.stackNear(x, y)) !== WOUND_FILL.NONE
}

/** Epidermis brick: rows of SB, SS, SG and SC + rare residents + IENF + wound tongue. */
export function genEpidermis(g, out, lv) {
  const { x0, y0, x1, y1, birth } = g
  // ---- stratum basale ----
  {
    const { a, S } = rowLattice(LAYER.SB, 0)
    const hx = (a / R3) * 1.02
    forEachRowSite(a, S, x0, y0, x1, y1, (o) => {
      const f = g.fAt(o.x, o.y)
      const st = g.stackNear(o.x, o.y)
      const rowHUm = (st.sbTop - st.dej) / UM
      if (inWound(g, o.x, o.y, 0.5 * (st.sbTop + st.dej))) return
      const t = [o.x, o.y, 0, MODE.ROW + LAYER.SB]
      if (inTouchDome(o.x, o.y) && o.u1 < MERKEL_FRAC) {
        const n = nucLocal(CELL.merkel, LAYER.SB, 0, 6, 0.45, rowHUm)
        const dm = ROT(o.u3)
        const mr = val('merkelCellUm') / 2 * UM
        out.add(CELL.merkel, dm, [-dm[1], dm[0], 0], mr, mr * 0.8, 0.45, t, [CELL.merkel, o.u1, RULE.ALWAYS, birth], [o.u2, o.id, n[0], n[1]])
        return
      }
      if (o.u1 < lv.melCap) genMelanocyte(g, out, o, t, rowHUm)
      const atyp = f.epi.atypia > 0 && relHeight(LAYER.SB, 0, lv.nSS, lv.nSG) < f.epi.atypia
      const kind = atyp ? CELL.atypicalKeratinocyte : CELL.basal
      const dir = ROT(o.u3)
      const n = nucLocal(atyp ? CELL.atypicalKeratinocyte : CELL.basal, LAYER.SB, 0, hx / UM * 0.866, 0.48, rowHUm)
      out.add(kind, dir, [-dir[1], dir[0], 0], hx * (atyp ? 1.08 : 1), hx * (atyp ? 1.08 : 1), 0.48, t, [kind, o.u1, RULE.BASAL, birth], [o.u2, o.id, n[0], n[1]])
      if (o.u2 < MITOTIC_INDEX * 20) {
        // candidate mitotic figure (shown live when u2 < mitoticIndex x epi.mitosis): the cell rounds up
        const r = a * 0.62
        const nm = NUCLEUS[CELL.mitotic]
        out.rowCell(CELL.mitotic, dir, [-dir[1], dir[0], 0], r, r, r, t, [CELL.mitotic, o.u1, RULE.MITOTIC, birth], [o.u2, o.id, nm[0] * UM / r, nm[1] * UM / r])
      }
    })
  }
  // ---- stratum spinosum (rows from the bottom) ----
  for (let k = 0; k < lv.ssCap; k++) {
    const { a, S } = rowLattice(LAYER.SS, k)
    const hxy = a * 0.56
    forEachRowSite(a, S, x0, y0, x1, y1, (o) => {
      const st = g.stackNear(o.x, o.y)
      const nLoc = Math.max(1, Math.round((st.sgBot - st.sbTop) / SS_ROW_H_MM))
      if (k > nLoc) return // beyond the local rows + one spare row (hidden anyway): skip
      const rowHUm = Math.max(2, (st.sgBot - st.sbTop) / nLoc / UM)
      if (inWound(g, o.x, o.y, st.sbTop + (k + 0.5) * rowHUm * UM)) return
      const f = g.fAt(o.x, o.y)
      const t = [o.x, o.y, k, MODE.ROW + LAYER.SS]
      genEpidermalImmune(g, out, o, k, t, lv)
      if (k >= 1 && o.u2 < lv.sbCap) {
        // apoptotic keratinocyte: shrunken (~60 %), round, pyknotic nucleus
        const r = hxy * 0.6
        const nm = NUCLEUS[CELL.sunburnCell]
        out.rowCell(CELL.sunburnCell, ROT(o.u3), [-ROT(o.u3)[1], ROT(o.u3)[0], 0], r, r, r * 0.8, t, [CELL.sunburnCell, o.u1, RULE.SUNBURN, birth], [o.u2, o.id, nm[0] * UM / r, nm[1] * UM / (r * 0.8)])
      }
      const atyp = f.epi.atypia > 0 && relHeight(LAYER.SS, k, lv.nSS, lv.nSG) < f.epi.atypia
      const kind = atyp ? CELL.atypicalKeratinocyte : CELL.spinous
      const dir = ROT(o.u3)
      const ax = nucLocal(kind, LAYER.SS, k, hxy / UM, 0.52, rowHUm)
      const sx = atyp ? 1.06 : 1
      out.add(kind, dir, [-dir[1], dir[0], 0], hxy * sx, hxy * sx * (0.9 + 0.2 * o.id), 0.52, t, [kind, o.u1, RULE.SPINOUS, birth], [o.u2, o.id, ax[0], ax[1]])
    })
  }
  // ---- stratum granulosum (rows from the top: SG1 = row 0) ----
  for (let k = 0; k < lv.sgCap; k++) {
    const { a, S } = rowLattice(LAYER.SG, k)
    const hx = (a / R3) * 1.04
    forEachRowSite(a, S, x0, y0, x1, y1, (o) => {
      const st = g.stackNear(o.x, o.y)
      if (inWound(g, o.x, o.y, 0.5 * (st.scBot + st.sgBot))) return
      const f = g.fAt(o.x, o.y)
      const ng = Math.max(1, Math.round(f.epi.granularLayers))
      const rowHUm = Math.max(0.5, (st.scBot - st.sgBot) / ng / UM)
      const atyp = f.epi.atypia > 0 && relHeight(LAYER.SG, k, lv.nSS, lv.nSG) < f.epi.atypia
      const kind = atyp ? CELL.atypicalKeratinocyte : CELL.granular
      const dir = ROT(o.u3)
      const ax = nucLocal(kind, LAYER.SG, k, hx * 0.866 / UM, 0.47, rowHUm)
      out.add(kind, dir, [-dir[1], dir[0], 0], hx, hx, 0.47, [o.x, o.y, k, MODE.ROW + LAYER.SG], [kind, o.u1, RULE.GRANULAR, birth], [o.u2, o.id, ax[0], ax[1]])
    })
  }
  // ---- stratum corneum: 38 um plates, offset per row (shingles), slight tilt ----
  for (let k = 0; k < lv.scCap; k++) {
    const { a, S } = rowLattice(LAYER.SC, k)
    const hx = (a / R3) * 1.08
    forEachRowSite(a, S, x0, y0, x1, y1, (o) => {
      const st = g.stackNear(o.x, o.y)
      if (inWound(g, o.x, o.y, 0.5 * (st.zTop + st.scBot))) return
      const f = g.fAt(o.x, o.y)
      const rowHUm = Math.max(0.3, (st.zTop - st.scBot) / Math.max(1, Math.round(f.sc.layers)) / UM)
      // ~ +/- 1 deg shingle tilt inside the layer; the two outer rows lie flat in the live surface (a tilted 38 um plate
      // would lift its rim 0.3 um through the 0.04 um margin under zTop and poke through the skin surface)
      const tilt = k < 2 ? 0 : 0.035 * (o.u1 - 0.5)
      const dir = ROT(o.u3)
      const ax = [dir[0], dir[1], tilt]
      const n = nucLocal(CELL.corneocyte, LAYER.SC, k, hx * 0.866 / UM, PLATE_FILL / 2, rowHUm)
      out.add(CELL.corneocyte, ax, [-dir[1], dir[0], 0], hx, hx * (0.94 + 0.12 * o.id), PLATE_FILL / 2, [o.x, o.y, k, MODE.ROW + LAYER.SC], [CELL.corneocyte, o.u1, RULE.CORNEOCYTE, birth], [o.u3, o.id, n[0], n[1]])
    })
  }
  genIenf(g, out)
  genTongue(g, out)
  if (lv.pagetoid) genPagetoid(g, out, lv)
}

/** Intra-epidermal nerve fibres: beaded 0.5 um fibres from the DEJ through the spinous layer, ending in SS / lower SG
 * (up to ~10 um below the SC, §2.6). One entry per cell of a square lattice at ienfEntryPerMm2. */
function genIenf(g, out) {
  const seed = pcg3d(9, 9, 0x0a31)[0]
  for (let j = Math.floor(g.y0 / IENF_A) - 1; j <= Math.ceil(g.y1 / IENF_A); j++) {
    for (let i = Math.floor(g.x0 / IENF_A) - 1; i <= Math.ceil(g.x1 / IENF_A); i++) {
      const h = pcg3d(i, j, seed)
      const x = (i + (h[0] >>> 8) / 16777216) * IENF_A
      const y = (j + (h[1] >>> 8) / 16777216) * IENF_A
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      const st = g.stackAt(x, y)
      if (inWound(g, x, y, st.sbTop)) continue
      const u = (h[2] >>> 8) / 16777216
      const ang = u * 2 * Math.PI
      const wob = 0.006
      const pts = [
        [x, y, 0.95, LAYER.SB],
        [x + Math.cos(ang) * wob, y + Math.sin(ang) * wob, 0.75, LAYER.SS],
        [x + Math.cos(ang + 0.7) * 2 * wob, y + Math.sin(ang + 0.7) * 2 * wob, 0.4, LAYER.SS],
        [x + Math.cos(ang + 1.1) * 2.6 * wob, y + Math.sin(ang + 1.1) * 2.6 * wob, 0.05 + 0.5 * u * 0.1, LAYER.SS],
        [x + Math.cos(ang + 1.3) * 3 * wob, y + Math.sin(ang + 1.3) * 3 * wob, 0.8, LAYER.SG],
      ]
      for (let s = 0; s < pts.length - 1; s++) out.seg(CELL.ienf, pts[s], pts[s + 1], IENF_R, [CELL.ienf, u, RULE.ALWAYS, g.birth], [0, u, 0, 0])
    }
  }
}

/** Migrating epithelial tongue / re-epithelialised sheet (wound fill class EPITHELIUM): keratinocytes on a 10 um
 * lattice inside the sheet. */
function genTongue(g, out) {
  if (!g.state.wound) return
  const A = 0.011
  for (let j = Math.floor(g.y0 / A); j < Math.ceil(g.y1 / A); j++) {
    for (let i = Math.floor(g.x0 / A); i < Math.ceil(g.x1 / A); i++) {
      const h = pcg3d(i, j, 0x0a32)
      const x = (i + 0.5) * A
      const y = (j + 0.5) * A
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue
      const st = g.stackAt(x, y)
      for (let k = 0; k < 6; k++) {
        const z = st.zTop - (0.005 + k * 0.011 + ((h[k % 3] >>> 8) / 16777216) * 0.004)
        if (woundFillAt(x, y, z, g.state, g.fAt(x, y), st) !== WOUND_FILL.EPITHELIUM) continue
        const t = g.toTissue(x, y, z, st)
        const u = (h[(k + 1) % 3] >>> 8) / 16777216
        // crawling cells are flattened and elongated toward the wound (cell-histology §1; wounds §3)
        // (INTEGRATION INT-13: the y axis argument was missing, so every wound brick with a tongue threw in add())
        out.add(CELL.basal, [1, u - 0.5, 0], [0.5 - u, 1, 0], 0.0075, 0.005, 0.0035, t, [CELL.basal, 0.99, RULE.ALWAYS, g.birth], [0.99, u, 0.4, 0.6])
      }
    }
  }
}

export const EPI_CONST = Object.freeze({ PLATE_FILL, IENF_A, LC_FRAC, SS_LOW_ROWS, ROW_LATTICES })
