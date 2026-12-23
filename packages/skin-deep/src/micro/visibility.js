// src/micro/visibility.js — WP4. JS twin of the live visibility rules of the cell vertex shader (micro/rules.js),
// used by the brick: anchor resolver, the cell pick provider and tools/check-wp4.mjs (counts, positional rules).
// Pure, Node-importable.

import { LAYER } from '../core/contract.js'
import { OFF } from './writer.js'
import { RULE } from './rules.js'
import { MEL_FRAC, MITOTIC_INDEX, LC_FRAC, EPI_TCELLS_PER_MM2, TCELL_FRAC_PER_MM2, sunburnProb, rowCount, rowS } from './lattice.js'
import { PATH, inVesicle } from './pathology.js'

/** visible(data, offset, fields at the instance xy, stack at the instance xy) -> boolean (twin of the vertex shader). */
export function visible(d, o, f, s) {
  const mode = d[o + OFF.T + 3]
  const rule = Math.round(d[o + OFF.D + 2])
  const u1 = d[o + OFF.D + 1]
  const u2 = d[o + OFF.E]
  let k = 0
  let n = 1
  if (mode >= 20 && mode < 40) {
    k = Math.round(d[o + OFF.T + 2])
    n = rowCount(mode - 20, f)
    if (k >= n) return false
  }
  const melP = Math.min(0.5, MEL_FRAC * f.epi.melanocytes)
  const mitP = Math.min(0.5, MITOTIC_INDEX * f.epi.mitosis)
  const lcP = k < 3 ? Math.min(0.5, LC_FRAC * f.epi.langerhans) : 0
  const tP = k <= 1 ? Math.min(0.5, (EPI_TCELLS_PER_MM2 + f.epi.lymphoExo) * TCELL_FRAC_PER_MM2) : 0
  const sbP = sunburnProb(f, k, n)
  const inf = f.dermis.infiltrate
  if ((rule === RULE.BASAL || rule === RULE.SPINOUS || rule === RULE.GRANULAR) && f.epi.microvesiclesPerMm2 > 0 && mode >= 20 && mode < 40) {
    const w = rowWorldZ(mode - 20, k, n, s, d[o + OFF.T], d[o + OFF.T + 1])
    if (inVesicle(d[o + OFF.T], d[o + OFF.T + 1], w, f, s)) return false
  }
  switch (rule) {
    case RULE.MELANOCYTE: return u1 < melP
    case RULE.BASAL: return u1 >= melP && u2 >= mitP
    case RULE.MITOTIC: return u1 >= melP && u2 < mitP
    case RULE.SPINOUS: return u1 >= lcP + tP && u2 >= sbP
    case RULE.LANGERHANS: return u1 < lcP
    case RULE.TCELL_EPI: return u1 >= lcP && u1 < lcP + tP
    case RULE.SUNBURN: return u1 >= lcP + tP && u2 < sbP
    case RULE.MUNRO: return u1 < Math.min(1, f.epi.neutroSC * PATH.MUNRO_A ** 2)
    case RULE.KOGOJ: return u1 < Math.min(1, f.epi.kogoj)
    case RULE.HYPHA: return u1 < Math.min(1, f.microbes.hyphae * PATH.HYPHA_P)
    case RULE.SPORE: return u1 < 0.5 * f.microbes.spores
    case RULE.S_EPI: return u1 < f.microbes.sEpi / 5
    case RULE.S_AUREUS: return u1 < f.microbes.sAureus
    case RULE.COLLAGEN: return u1 < 0.7 * f.dermis.collagen * (1 - 0.6 * Math.min(1, Math.max(0, f.dermis.mmp))) // MMPs cut bundles
    case RULE.ELASTIC: return u1 < 0.65 * f.dermis.elastic
    case RULE.PUSTULE: return u1 < f.follicle.pustule
    case RULE.CLOT: return u1 < f.wound.clot
    case RULE.BLEED: return u1 < Math.max(f.wound.bleed, f.wound.clot)
    case RULE.MYOFIB: return u1 < f.wound.myofib
    case RULE.ANGIO: return u1 < Math.max(f.wound.angiogenesis, f.vessels.angiogenesis)
    case RULE.INFECTION: return u1 < f.wound.infection
    case RULE.ELASTOSIS: return u1 < f.dermis.elastosis
    default:
      if (rule >= RULE.INFILTRATE && rule < RULE.INFILTRATE + 5) return u1 < [inf.lymph, inf.neut, inf.eos, inf.macro, inf.melanophage][rule - RULE.INFILTRATE]
      return true
  }
}


function rowWorldZ(layer, k, n, s, x, y) {
  const c = rowS(layer, k, n, x, y)
  if (layer === LAYER.SC) return s.zTop + (s.scBot - s.zTop) * c
  if (layer === LAYER.SG) return s.scBot + (s.sgBot - s.scBot) * c
  if (layer === LAYER.SS) return s.sgBot + (s.sbTop - s.sgBot) * c
  return s.sbTop + (s.dej - s.sbTop) * 0.5
}
