// src/core/layers.js — the single analytic layer source (SPEC §5.3): surfaceHeight, layerStack, layerAt, DEJ,
// remapDepth. Pure, Node-importable. GLSL twin: glsl/layers.glsl.js (`sd_surfaceHeight`, `sd_layers`,
// `sd_layerAt`), checked to 1e-4 mm by tools/parity.mjs --gl and __skin.selfTest().

import { val, DERIVED } from '../data/anatomy.js'
import { LAYER, WOUND_FILL } from './contract.js'
import { rawReliefPair, dejOffsetUm, dejAmplitudeUm, RELIEF } from './relief.js'
import { sampleTissue } from './zones.js'
import { follicleBumps } from './bumps.js'
import { sampleDeep } from './deep-relief.js'
import { woundFillAt } from './wound.js' // wound.js imports layerStackF back: both only call at run time

export { surfaceHeight, rawRelief, rawReliefPair, dejRelief, reliefDepthNorm, furrowNodes, dejOffsetUm, dejAmplitudeUm, nearestPapilla, papillaCell, papillaSmoothDist, papillaDists, warp } from './relief.js'

const SKIN_TOTAL_MM = DERIVED.skinTotalMm // 1.275
const SF_MM = val('superficialFasciaMm') // 0.4, fixed under the slider
const DF_MM = val('deepFasciaMm') // 0.7, fixed
const SAT_MM = val('satMm') // 2.3 at h = 3.5
const DAT_MM = val('datMm') // 0.8 at h = 3.5
const H_DEFAULT = val('hypodermisMm') // 3.5
const BLOCK_DEPTH_MM = val('blockDepthMm') // 10
const BASAL_UM = val('basalCellHeightUm') // 12
const GRANULAR_UM = val('granularCellUm')[1] // 3 per layer

/** §5.3.3 slider rule: SAT and DAT share (h - SF) in the baseline ratio 2.3 : 0.8. */
export const sat = (h) => (SAT_MM * (h - SF_MM)) / (SAT_MM + DAT_MM)
export const dat = (h) => (DAT_MM * (h - SF_MM)) / (SAT_MM + DAT_MM)

/** Depths (mm below the surface plane) of dermBot, satBot, sfBot, datBot, dfBot, bottom for hypodermis h. */
export function deepBoundaries(h = H_DEFAULT, x, y) {
  const s = SKIN_TOTAL_MM + sat(h)
  const f = s + SF_MM
  const d = f + dat(h)
  if (x !== undefined && y !== undefined) {
    const [derm, fold, width, muscle] = sampleDeep(x, y)
    // Couple adjacent layers so the deep fat never pinches off. At h=8
    // just 25 µm of muscle remain. Taper the last fold as it meets the
    // floor. Each depth stays affine in h for the packed vessel endpoints.
    const bottomFold = muscle + (0.04 * Math.max(muscle, 0) - muscle) * ((h - 2) / 6)
    return [SKIN_TOTAL_MM - derm, s - fold - width, f - fold + width,
      d - 0.55 * fold - 0.45 * muscle, d + DF_MM - bottomFold, BLOCK_DEPTH_MM]
  }
  return [SKIN_TOTAL_MM, s, f, d, d + DF_MM, BLOCK_DEPTH_MM]
}
const BASE_DEEP = deepBoundaries(H_DEFAULT)
const PAP = DERIVED.papillaryReticularMm

/**
 * Remap a nominal layout depth to the local material column, preserving
 * layer fraction. Omitting xy returns the nominal slider-only transform.
 */
export function remapDepth(zBaseline, h = H_DEFAULT, x, y) {
  const depth = -zBaseline
  if (depth <= PAP || depth >= BLOCK_DEPTH_MM) return zBaseline
  if (x === undefined && (depth <= BASE_DEEP[0] || h === H_DEFAULT)) return zBaseline
  const nb = deepBoundaries(h, x, y)
  if (depth < BASE_DEEP[0]) return -PAP - (depth - PAP) * (nb[0] - PAP) / (BASE_DEEP[0] - PAP)
  for (let k = 0; k < BASE_DEEP.length - 1; k++) {
    if (depth <= BASE_DEEP[k + 1]) {
      const t = (depth - BASE_DEEP[k]) / (BASE_DEEP[k + 1] - BASE_DEEP[k])
      return -(nb[k] + t * (nb[k + 1] - nb[k]))
    }
  }
  return zBaseline // below the block bottom: unchanged
}

/** Mean film thickness (um): mix(dryUm, wetUm, wet) per zone (§5.3.3), blended across zones exactly as the GPU
 * does (sampleTissue attaches the zone-blended value as a non-enumerable `filmUm`; see zones.js). */
export function filmMeanUm(f) {
  if (typeof f.filmUm === 'number') return f.filmUm
  const film = f.surface.film
  return film.dryUm + (film.wetUm - film.dryUm) * film.wet
}

/** Dermal share of the elevation (um), blended across zones exactly as the GPU does (zones.js / pack.js
 * '@elevDermUm'); never more than extraElevUm. */
export function elevDermUm(f) {
  const v = typeof f.elevDermUm === 'number' ? f.elevDermUm : f.surface.extraElevUm * f.surface.elevDermal
  return Math.min(Math.max(0, v), f.surface.extraElevUm)
}

/** Subepidermal-blister share of the elevation (um), blended like elevDermUm (pack.js '@elevBlisterUm', LEAD
 * RESOLUTION LR-1); never more than what the dermal share leaves of extraElevUm. */
export function elevBlisterUm(f) {
  const v = typeof f.elevBlisterUm === 'number' ? f.elevBlisterUm : f.surface.extraElevUm * f.surface.elevBlister
  return Math.min(Math.max(0, v), f.surface.extraElevUm - elevDermUm(f))
}

/** Thinnest viable epidermis (um) the DEJ trough may leave under a furrow (smooth guard, QC A1): inactive at baseline
 * (>= ~21 um there), it only bends the trough in thin-epidermis or tall-rete states. */
export const MIN_VIABLE_UM = 15
/** Thinnest papillary dermis (um) under the deepest rete: where a DEJ trough meets tall rete (psoriasis), the flat
 * papillary/reticular border bends smoothly down beneath them (same rule as dejAmplitudeUm's papillary - 10 um). */
export const MIN_PAPILLARY_UM = 10
const GUARD_K_MM = 0.008
const sminMm = (a, b, k) => {
  const hh = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - hh * hh * k * 0.25
}

/**
 * layerStackF(x, y, f, state, out?) — interfaces (world z, descending) for TissueFields `f` sampled at (x, y).
 * Surface: zTop follows the full furrow relief (§5.3.1). DEJ: dejMid follows only the broad, round-bottomed DEJ trough
 * under each furrow (relief.js dejRelief, QC A1), the viable epidermis absorbing the difference. The papillary /
 * reticular border stays independent of the fat lobules. The reticular
 * dermis absorbs their relief without imprinting it onto the epidermis.
 */
export function layerStackF(x, y, f, state, out = {}) {
  const h = state?.settings?.hypodermisMm ?? H_DEFAULT
  const pair = rawReliefPair(x, y)
  const raw = pair[0]
  const rel = raw - RELIEF.MEAN_MM
  const relD0 = pair[1] - RELIEF.DEJ_MEAN_MM
  const edema = f.dermis.edema
  const ret = f.dermis.reticularMm * (1 + 0.3 * edema * 0.5) // edema 1 -> +15 % reticular
  const pap = (f.dermis.papillaryUm / 1000) * (1 + 0.3 * edema) // edema 1 -> +30 % papillary
  // Elevation that is not stratum corneum (SPEC-ERRATA RV-2): the goosebump papule (the whole skin puckers) and the
  // dermal share of extraElevUm (wheal, scar, naevus, blister) lift the dermis, split over papillary and reticular
  // dermis in proportion to their thickness, so the epidermis keeps its true thickness on top of the bump.
  const bumps = state ? follicleBumps(x, y, state) : 0
  const elevDerm = elevDermUm(f)
  const dermLift = (elevDerm + bumps) / 1000
  const papBotFlat = -SKIN_TOTAL_MM + ret + (dermLift * ret) / (ret + pap)
  // LR-1 subepidermal blister: the epidermis (with its rete pattern) lifts off the dermis by the cleft height;
  // the dermis (papillae included) stays put. dermTop = top of the papillary dermis = floor of the cleft; dej and
  // dejMid describe the epidermal underside (the cleft roof), so dej stays within dejMid +/- A.
  const elevBlis = elevBlisterUm(f)
  const blis = elevBlis / 1000
  const offUm = dejOffsetUm(x, y, f)
  const off = offUm / 1000
  // the DEJ trough never leaves less than MIN_VIABLE_UM of viable epidermis under the furrow (smooth min)
  const relD = sminMm(relD0, rel + (f.epi.viableUm - offUm - MIN_VIABLE_UM) / 1000, GUARD_K_MM)
  const dejMidDerm = papBotFlat + pap + (dermLift * pap) / (ret + pap) + relD
  const papBot = sminMm(papBotFlat, dejMidDerm - (dejAmplitudeUm(f) + MIN_PAPILLARY_UM) / 1000, GUARD_K_MM)
  const dermTop = dejMidDerm + off
  const dejMid = dejMidDerm + blis
  const dej = dermTop + blis
  const scBot = dejMid + f.epi.viableUm / 1000 + (rel - relD)
  // strata of the viable epidermis stacked from the DEJ (§5.3.3): basal 12 um, granular 3 um x granularLayers
  let hb = BASAL_UM / 1000
  let hg = (f.epi.granularLayers * GRANULAR_UM) / 1000
  const col = scBot - dej
  if (hb + hg > col) {
    const k = col / (hb + hg)
    hb *= k
    hg *= k
  }
  // §5.3.3 zTop = scBot + sc + extraElevUm + bumps: the bumps and the dermal share are already below scBot
  const zTop = scBot + f.sc.thicknessUm / 1000 + (f.surface.extraElevUm - elevDerm - elevBlis) / 1000
  const film = f.surface.film
  const filmMean = filmMeanUm(f)
  const reliefNorm = Math.min(1, Math.max(0, -raw / RELIEF.D1_MM))
  const filmLocal = Math.max(0, filmMean * (1 + film.pooling * (reliefNorm - 0.5) * 2)) // thin on ridges, thick in furrows
  const deep = deepBoundaries(h, x, y)
  out.zTop = zTop
  out.filmTop = zTop + filmLocal / 1000
  out.scBot = scBot
  out.sgBot = scBot - hg
  out.sbTop = Math.min(dej + hb, out.sgBot)
  out.dej = dej
  out.dejMid = dejMid
  out.dermTop = dermTop
  out.papBot = papBot
  out.dermBot = -deep[0]
  out.satBot = -deep[1]
  out.sfBot = -deep[2]
  out.datBot = -deep[3]
  out.dfBot = -deep[4]
  out.zBottom = -BLOCK_DEPTH_MM
  out.fields = f
  return out
}

/** layerStack(x, y, state) -> { zTop, filmTop, scBot, sgBot, sbTop, dej, dejMid, dermTop, papBot, dermBot, satBot,
 * sfBot, datBot, dfBot, zBottom: -10, fields } (§5.3.3; dermTop = dej unless a blister cleft lifts the epidermis). */
export function layerStack(x, y, state) {
  return layerStackF(x, y, sampleTissue(state, x, y), state)
}

/** Layer class of world z in a stack; exact twin of GLSL `sd_layerAt` (a boundary belongs to the layer below). */
export function layerFromStack(z, s) {
  if (z > s.filmTop) return LAYER.AIR
  if (z > s.zTop) return LAYER.FILM
  if (z > s.scBot) return LAYER.SC
  if (z > s.sgBot) return LAYER.SG
  if (z > s.sbTop) return LAYER.SS
  if (z > s.dej) return LAYER.SB
  if (z > s.dermTop) return LAYER.BLISTER // empty unless surface.elevBlister > 0 (LR-1)
  if (z > s.papBot) return LAYER.PAPILLARY
  if (z > s.dermBot) return LAYER.RETICULAR
  if (z > s.satBot) return LAYER.SAT
  if (z > s.sfBot) return LAYER.SF
  if (z > s.datBot) return LAYER.DAT
  if (z > s.dfBot) return LAYER.DF
  return LAYER.MUSCLE
}

/** Stratum index inside the layer: SC 0 = outermost corneocyte layer; SG 0 = SG1 (uppermost); SS 0 = lowest
 * spinous row; others 0. */
export function stratumIndex(layer, z, s) {
  const f = s.fields
  if (layer === LAYER.SC) {
    const pitch = (s.zTop - s.scBot) / Math.max(1, f.sc.layers)
    return Math.min(f.sc.layers - 1, Math.max(0, Math.floor((s.zTop - z) / pitch)))
  }
  if (layer === LAYER.SG) {
    const n = Math.max(1, Math.round(f.epi.granularLayers))
    return Math.min(n - 1, Math.max(0, Math.floor(((s.scBot - z) / (s.scBot - s.sgBot)) * n)))
  }
  if (layer === LAYER.SS) {
    const n = f.epi.spinousLayers ?? Math.max(2, Math.round((f.epi.viableUm - BASAL_UM - GRANULAR_UM * f.epi.granularLayers) / 9))
    return Math.min(n - 1, Math.max(0, Math.floor(((z - s.sbTop) / (s.sgBot - s.sbTop)) * n)))
  }
  return 0
}

/**
 * layerAt(x, y, z, state, opts?) -> { layer, stratumIndex, structureId, woundFill } (§5.3.3). Inside the open
 * wound cavity the layer is AIR. `structureId` comes from opts.capsules.query (JS mirror of the shader's capsule
 * grid) when a registry is given, else null.
 */
export function layerAt(x, y, z, state, opts = {}) {
  const f = sampleTissue(state, x, y)
  const s = layerStackF(x, y, f, state)
  let layer = layerFromStack(z, s)
  const woundFill = state.wound ? woundFillAt(x, y, z, state, f, s) : WOUND_FILL.NONE
  if (woundFill === WOUND_FILL.CAVITY) layer = LAYER.AIR
  const structureId = opts.capsules?.query ? opts.capsules.query(x, y, z, state?.settings?.hypodermisMm ?? H_DEFAULT) : null
  return { layer, stratumIndex: stratumIndex(layer, z, s), structureId, woundFill }
}
