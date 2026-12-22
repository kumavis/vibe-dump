// src/micro/adipocytes.js — WP4. Subcutaneous fat cells (SPEC §2.7, cell-histology §6): one 90 um cell per site of a
// 3D jittered lattice at 2,500 /mm^3 (73.7 um spacing), drawn as slightly overlapping spheres so the depth buffer
// cuts them into a polyhedral foam (never floating spheres, §7.2), with a flattened crescent nucleus pressed against
// the membrane. Cells are omitted inside the fibrous septa between fat lobules (lobule seeds from the layout, SAT
// vertically elongated x1.4). Rows follow the live SAT / DAT thickness, so cells keep their true size under the
// hypodermis slider (a slider change regenerates the fat bricks, §5.2 "settings change").

import { val } from '../data/anatomy.js'
import { CELL, LAYER } from '../core/contract.js'
import { getLayout } from '../core/layout.js'
import { remapDepth } from '../core/layers.js'
import { RULE } from './rules.js'
import { UM } from './writer.js'
import { LAT3, latSeed, forEachSite3, fatRows } from './lattice.js'

const R = 0.62 * LAT3.ADIPO.a // half-extent: 45.7 um (adipocyteUm 90 um diameter)
const SAT_SEPTUM = (val('satSeptumUm') / 2) * UM
const DAT_SEPTUM = (val('datSeptumUm') / 2) * UM
const SAT_STRETCH = 1.4 // §2.7 satLobuleMm note: vertically elongated x1.4
const NUC_OFFSET = 0.42 * LAT3.ADIPO.a // same as the mosaic twin (lattice.js adipoMosaic)

let seedHeight
let liveSeedsSat
let liveSeedsDat

function liveSeeds(layer, h) {
  if (h !== seedHeight) {
    const layout = getLayout()
    const transform = ([x, y, z]) => [x, y, remapDepth(z, h, x, y)]
    liveSeedsSat = layout.fatSeedsSat.map(transform)
    liveSeedsDat = layout.fatSeedsDat.map(transform)
    seedHeight = h
  }
  return layer === LAYER.SAT ? liveSeedsSat : liveSeedsDat
}

/** Distance (mm) from a point to the nearest lobule boundary (bisector of the two nearest seeds, stretched metric). */
function septumDist(x, y, z, seeds, stretch) {
  let d1 = Infinity
  let d2 = Infinity
  let s1 = null
  let s2 = null
  for (const s of seeds) {
    const dz = (s[2] - z) / stretch
    const d = (s[0] - x) ** 2 + (s[1] - y) ** 2 + dz * dz
    if (d < d1) {
      d2 = d1
      s2 = s1
      d1 = d
      s1 = s
    } else if (d < d2) {
      d2 = d
      s2 = s
    }
  }
  if (!s2) return Infinity
  const sep = Math.hypot(s2[0] - s1[0], s2[1] - s1[1], (s2[2] - s1[2]) / stretch)
  return (d2 - d1) / (2 * Math.max(1e-9, sep))
}

/** Adipocytes of a fat brick: layer SAT or DAT, s in [s0, s1). */
export function genAdipocytes(g, out, layer, s0, s1) {
  const L = LAT3.ADIPO
  const rows = fatRows(layer, g.h)
  const S = latSeed(L.id, layer)
  const seeds = liveSeeds(layer, g.h)
  const septum = layer === LAYER.SAT ? SAT_SEPTUM : DAT_SEPTUM
  const stretch = layer === LAYER.SAT ? SAT_STRETCH : 1 / 4 // DAT lobules are flat (2.5 x 0.6 mm)
  forEachSite3({ a: L.a }, S, g.x0, g.y0, g.x1, g.y1, s0 * rows, s1 * rows, (o) => {
    const st = g.stackAt(o.x, o.y)
    const top = layer === LAYER.SAT ? st.dermBot : st.sfBot
    const bot = layer === LAYER.SAT ? st.satBot : st.datBot
    const z = top + (bot - top) * (o.w / rows)
    if (septumDist(o.x, o.y, z, seeds, stretch) < septum + 0.3 * R) return
    if (g.state.wound && g.inWound && g.inWound(o.x, o.y, z)) return
    const a = o.u1 * 2 * Math.PI
    const d = [Math.cos(a), Math.sin(a), 0]
    const k = 0.92 + 0.16 * o.u2
    const nuc = [NUC_OFFSET / (R * k), 4 * UM / (R * k), 1.5 * UM / (R * k)]
    out.add(CELL.adipocyte, d, [-d[1], d[0], 0.1 * (o.u3 - 0.5)], R * k, R * k * (0.95 + 0.1 * o.u3), R * k * (layer === LAYER.DAT ? 0.9 : 1.05), [o.x, o.y, o.w / rows, layer], [CELL.adipocyte, o.u1, RULE.ALWAYS, g.birth], [nuc[0], o.id, nuc[1], nuc[2]])
  })
}
