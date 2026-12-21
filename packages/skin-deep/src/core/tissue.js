// src/core/tissue.js — tissue coordinates for instanced cells (SPEC §5.6) and follicle bumps (§5.3.3).
// Instances are stored as (x, y, s, layer): s in [0, 1] is the normalised depth inside the layer/stratum,
// 0 = its upper (outer) boundary, 1 = its lower boundary. The cell vertex shader maps them through the live
// layer stack (GLSL `sd_tissueToWorld`), so thickening, oedema and elevation move cells with no CPU work.
// Pure, Node-importable.

import { LAYER } from './contract.js'
import { sampleTissue } from './zones.js'
import { layerStackF, layerFromStack } from './layers.js'

export { follicleBumps, follicleApm, follicleBumpsFrom, PAPULE_RADIUS_MM, PAPULE_HEIGHT_UM } from './bumps.js'

/** [top, bottom] world z of a layer in a stack (AIR: 1 mm above the film top). */
export function layerSpan(layer, s) {
  switch (layer) {
    case LAYER.AIR: return [s.filmTop + 1, s.filmTop]
    case LAYER.FILM: return [s.filmTop, s.zTop]
    case LAYER.SC: return [s.zTop, s.scBot]
    case LAYER.SG: return [s.scBot, s.sgBot]
    case LAYER.SS: return [s.sgBot, s.sbTop]
    case LAYER.SB: return [s.sbTop, s.dej]
    case LAYER.PAPILLARY: return [s.dermTop, s.papBot]
    case LAYER.BLISTER: return [s.dej, s.dermTop]
    case LAYER.RETICULAR: return [s.papBot, s.dermBot]
    case LAYER.SAT: return [s.dermBot, s.satBot]
    case LAYER.SF: return [s.satBot, s.sfBot]
    case LAYER.DAT: return [s.sfBot, s.datBot]
    case LAYER.DF: return [s.datBot, s.dfBot]
    case LAYER.MUSCLE: return [s.dfBot, s.zBottom]
    default: throw new Error(`tissue: unknown layer ${layer}`)
  }
}

/** tissueToWorld([x, y, s], layer, f?, state) -> [x, y, z]; twin of GLSL `sd_tissueToWorld`. */
export function tissueToWorld(xys, layer, f, state) {
  const [x, y, s] = xys
  const st = layerStackF(x, y, f ?? sampleTissue(state, x, y), state)
  const [top, bot] = layerSpan(layer, st)
  return [x, y, top + (bot - top) * s]
}

/** worldToTissue(x, y, z, state) -> { x, y, s, layer } (inverse of tissueToWorld). */
export function worldToTissue(x, y, z, state, f = null) {
  const st = layerStackF(x, y, f ?? sampleTissue(state, x, y), state)
  const layer = layerFromStack(z, st)
  const [top, bot] = layerSpan(layer, st)
  const s = top === bot ? 0 : (top - z) / (top - bot)
  return { x, y, s, layer }
}
