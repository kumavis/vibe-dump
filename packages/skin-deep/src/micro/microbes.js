// src/micro/microbes.js — WP4. Skin microbes at true size (SPEC §2.8 microbiome, cell-histology §7):
//   S. epidermidis: ~100 microcolonies of ~10 cocci (1 um) on the dry forearm surface (layout bacteriaColonies),
//     sitting in furrows and under loose corneocytes; candidates at 5 x (FIELDS microbes.sEpi max), shown live;
//   S. aureus: grape clusters (0.9 um cocci) in follicle canals (folliculitis) and on the wound bed (infection);
//   C. acnes: a few rods (0.5 x 3 um) in follicle canals ONLY (never on the open surface; §2.8 cAcnesSites);
//   dermatophyte hyphae (3 um) between corneocyte layers and 4 um spores on the top layer, confined to the SC.
// No Demodex (§7.2: facial follicles only).

import { CELL, LAYER } from '../core/contract.js'
import { pcg3d } from '../core/rng.js'
import { getLayout } from '../core/layout.js'
import { val } from '../data/anatomy.js'
import { RULE } from './rules.js'
import { UM } from './writer.js'
import { PATH, PATH_SEEDS, forEachCand2, hyphaSeed, hyphaSegment } from './pathology.js'

const U24 = 1 / 16777216
const COCCUS_R = 0.5 * UM // 1 um cocci (§2.8 sEpidermidisPerCm2 note)
const AUREUS_R = 0.45 * UM // 0.5-1.0 um (diseases §0 cell-size line)
const ROD = [0.25 * UM, 1.5 * UM] // C. acnes 0.5 x 3 um (§2.8)
const SEPI_MAX = 5 // FIELDS microbes.sEpi max

function canalPoint(fo, t, ang, r) {
  const ax = fo.axisDir
  const pl = Math.hypot(ax[0], ax[1]) || 1
  const px = -ax[1] / pl
  const py = ax[0] / pl
  const qx = -ax[2] * py
  const qy = ax[2] * px
  const qz = ax[0] * py - ax[1] * px
  return [
    fo.orifice[0] + ax[0] * t + px * Math.cos(ang) * r + qx * Math.sin(ang) * r,
    fo.orifice[1] + ax[1] * t + py * Math.cos(ang) * r + qy * Math.sin(ang) * r,
    fo.orifice[2] + ax[2] * t + qz * Math.sin(ang) * r,
  ]
}

/** Microbes of an epidermis brick. `lv` = brick levels (hyphae, spores, sAureus flags). */
export function genMicrobes(g, out, lv) {
  const L = getLayout()
  // ---- S. epidermidis microcolonies on the surface ----
  for (const col of L.bacteriaColonies) {
    const [cx, cy] = col.c
    if (cx < g.x0 || cx >= g.x1 || cy < g.y0 || cy >= g.y1) continue
    for (let i = 0; i < col.cocci * SEPI_MAX; i++) {
      const h = pcg3d(i, col.seed, 0x0a71)
      const a = ((h[0] >>> 8) * U24) * 2 * Math.PI
      const r = Math.sqrt((h[1] >>> 8) * U24) * 3.2 * UM
      const u = (h[2] >>> 8) * U24
      out.add(CELL.bacteriaCoccus, [1, 0, 0], [0, 1, 0], COCCUS_R, COCCUS_R, COCCUS_R, [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.03 + 0.04 * u, LAYER.SC], [CELL.bacteriaCoccus, u, RULE.S_EPI, g.birth], [0, u, 0, 0])
    }
  }
  // ---- follicle canals: C. acnes (always), S. aureus clusters (when present) ----
  const infund = val('infundibulumLengthUm') * UM
  const rCanal = (val('orificeUm') / 2) * UM
  for (const fo of L.follicles) {
    // canals reach <= 0.25 mm along the axis from the orifice: skip follicles far from this brick
    if (fo.orifice[0] < g.x0 - 0.3 || fo.orifice[0] > g.x1 + 0.3 || fo.orifice[1] < g.y0 - 0.3 || fo.orifice[1] > g.y1 + 0.3) continue
    for (let i = 0; i < 8; i++) {
      const h = pcg3d(i, fo.index, 0x0a72)
      const t = infund * (0.55 + 0.4 * (h[0] >>> 8) * U24) // deep infundibulum, near the sebaceous duct opening
      const p = canalPoint(fo, t, ((h[1] >>> 8) * U24) * 6.283, rCanal * 0.75)
      if (p[0] < g.x0 || p[0] >= g.x1 || p[1] < g.y0 || p[1] >= g.y1) continue
      const u = (h[2] >>> 8) * U24
      out.add(CELL.bacteriaRod, [Math.cos(u * 6.28), Math.sin(u * 6.28), 0.3], [0, 0, 1], ROD[1], ROD[0], ROD[0], g.toTissue(p[0], p[1], p[2]), [CELL.bacteriaRod, u, RULE.ALWAYS, g.birth], [0, u, 0, 0])
    }
    if (!lv.sAureus) continue
    for (let c = 0; c < 6; c++) {
      const h = pcg3d(c, fo.index, 0x0a73)
      const t = infund * (0.05 + 0.5 * (h[0] >>> 8) * U24)
      const p = canalPoint(fo, t, ((h[1] >>> 8) * U24) * 6.283, rCanal * 0.8)
      if (p[0] < g.x0 || p[0] >= g.x1 || p[1] < g.y0 || p[1] >= g.y1) continue
      const u = (h[2] >>> 8) * U24
      for (let k = 0; k < 20; k++) {
        const q = pcg3d(k, c, fo.index ^ 0x0a74)
        const off = [((q[0] >>> 8) * U24 - 0.5) * 4 * UM, ((q[1] >>> 8) * U24 - 0.5) * 4 * UM, ((q[2] >>> 8) * U24 - 0.5) * 4 * UM]
        out.add(CELL.bacteriaCoccus, [1, 0, 0], [0, 1, 0], AUREUS_R, AUREUS_R, AUREUS_R, g.toTissue(p[0] + off[0], p[1] + off[1], p[2] + off[2]), [CELL.bacteriaCoccus, u, RULE.S_AUREUS, g.birth], [0, u, 0, 0])
      }
    }
  }
  // ---- dermatophyte hyphae between corneocyte layers, spores on top (SC only) ----
  if (lv.hyphae) {
    const n = lv.nSC
    for (let b = 1; b < n; b++) {
      const s = b / n
      forEachCand2(hyphaSeed(b), PATH.HYPHA_A, g.x0, g.y0, g.x1, g.y1, (o) => {
        if (o.u >= 0.7) return // FIELDS microbes.hyphae max 2 x HYPHA_P
        const [ax, ay, bx, by] = hyphaSegment(o)
        // two segments with a slight kink (hyphae are septate, gently wavy)
        const mx = (ax + bx) / 2 + (o.w - 0.5) * 0.004
        const my = (ay + by) / 2 + (o.v - 0.5) * 0.004
        out.seg(CELL.hypha, [ax, ay, s, LAYER.SC], [mx, my, s, LAYER.SC], PATH.HYPHA_R_UM * UM, [CELL.hypha, o.u, RULE.HYPHA, g.birth], [0, o.id, 0, 0])
        out.seg(CELL.hypha, [mx, my, s, LAYER.SC], [bx, by, s, LAYER.SC], PATH.HYPHA_R_UM * UM, [CELL.hypha, o.u, RULE.HYPHA, g.birth], [0, o.id, 0, 0])
        if (o.w > 0.4) {
          // side branch at ~45 deg from the middle (twin of the section overlay)
          const ba = o.v * Math.PI + (o.w > 0.7 ? 0.8 : -0.8)
          const sx = o.x + 0.2 * (bx - o.x)
          const sy = o.y + 0.2 * (by - o.y)
          out.seg(CELL.hypha, [sx, sy, s, LAYER.SC], [sx + Math.cos(ba) * 0.45 * PATH.HYPHA_A, sy + Math.sin(ba) * 0.45 * PATH.HYPHA_A, s, LAYER.SC], PATH.HYPHA_R_UM * UM, [CELL.hypha, o.u, RULE.HYPHA, g.birth], [0, o.id, 0, 0])
        }
      })
    }
  }
  if (lv.spores) {
    forEachCand2(PATH_SEEDS.SPORE, PATH.SPORE_A, g.x0, g.y0, g.x1, g.y1, (o) => {
      if (o.u >= 0.5) return
      const r = PATH.SPORE_R_UM * UM
      // arthroconidia land ON the corneocyte surface (QC F19): the sphere rests on zTop (world offset +1.1 r from the
      // outermost row), so the opaque skin surface does not hide it
      out.add(CELL.spore, [1, 0, 0], [0, 1, 0], r, r, r, [o.x, o.y, 0.0, LAYER.SC], [CELL.spore, o.u, RULE.SPORE, g.birth], [0, o.id, 0, 0], null, [0, 0, 1.1 * r])
    })
  }
}

/** S. aureus cocci on the wound bed / clot surface (infection), shown live by wound.infection. */
export function genWoundMicrobes(g, out, col, x, y, st, i, j) {
  const h = pcg3d(i, j, 0x0a75)
  if ((h[0] >>> 8) * U24 > 0.3) return
  const u = (h[1] >>> 8) * U24
  const z = col.bedZ + 0.002
  for (let k = 0; k < 12; k++) {
    const q = pcg3d(k, i, j ^ 0x0a76)
    const off = [((q[0] >>> 8) * U24 - 0.5) * 3 * UM, ((q[1] >>> 8) * U24 - 0.5) * 3 * UM, ((q[2] >>> 8) * U24 - 0.5) * 3 * UM]
    out.add(CELL.bacteriaCoccus, [1, 0, 0], [0, 1, 0], AUREUS_R, AUREUS_R, AUREUS_R, g.toTissue(x + off[0], y + off[1], z + off[2], st), [CELL.bacteriaCoccus, u, RULE.INFECTION, g.birth], [0, u, 0, 0])
  }
}
