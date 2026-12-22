// src/micro/rules.js — WP4. Per-instance encoding shared by the generators (JS) and the cell shader (GLSL).
//
// Instance attributes (InstancedBufferAttribute, 4 floats each) + instanceMatrix:
//   instanceMatrix  local linear frame: columns = local x, y, z axes times the true half-extents (mm); translation =
//                   extra world offset (mm, usually 0). Row-mode cells: the z column is a FRACTION of the live row
//                   height (the shader multiplies it), so thickening reshapes cells with no regeneration.
//   aT  (x, y, sOrRow, mode)    mode < 20: tissue coordinate (layer = mode, s = aT.z)
//                               20 + layer: epidermal row (row index k = aT.z, live row count n, hidden if k >= n)
//                               40 + layerA: fibre segment from A = (aT.xy, s = aT.z) to B = aT2 (x, y, s, layerB)
//   aT2 (x, y, s, layer)        segment end B (mode 40+)
//   aD  (kind, u1, rule, birth) birth = brick creation time on the WP4 clock (250 ms fade-in, §5.6)
//   aE  (u2, id, p1, p2)        p1/p2 = nucleus semi-axes in local units (cells) or rule parameters
// Visibility RULES are evaluated live in the vertex shader from the zone-blended fields at the instance's xy, so
// field changes that only change WHICH cells show (melanocyte or keratinocyte, mitosis, Langerhans depletion,
// Munro clusters, hyphae, ...) never regenerate a brick (§5.6 discrete keys; WP4 acceptance 4).

export const MODE = Object.freeze({ ROW: 20, SEG: 40 })

export const RULE = Object.freeze({
  ALWAYS: 0,
  MELANOCYTE: 1, // u1 < melProb
  BASAL: 2, // u1 >= melProb && u2 >= mitoticProb && not in a vesicle
  MITOTIC: 3, // u1 >= melProb && u2 < mitoticProb
  SPINOUS: 4, // u1 >= lcProb + tProb && u2 >= sunburnProb && not in a vesicle
  LANGERHANS: 5,
  TCELL_EPI: 6,
  SUNBURN: 7,
  MUNRO: 8, // u1 < neutroSC * A^2
  KOGOJ: 9, // u1 < kogoj
  INFILTRATE: 30, // 30 + i: u1 < dermis.infiltrate[i] (0 lymph, 1 neut, 2 eos, 3 macro, 4 melanophage)
  HYPHA: 11,
  SPORE: 12,
  GRANULAR: 13, // not in a vesicle
  S_EPI: 14, // u1 < sEpi / 5 (candidates at the FIELDS maximum)
  S_AUREUS: 15, // u1 < sAureus
  COLLAGEN: 16, // u1 < 0.7 * collagen
  ELASTIC: 17, // u1 < 0.65 * elastic
  PUSTULE: 18, // u1 < follicle.pustule
  CLOT: 19, // u1 < wound.clot
  BLEED: 20, // u1 < max(wound.bleed, wound.clot)
  MYOFIB: 21, // u1 < wound.myofib
  ANGIO: 22, // u1 < max(wound.angiogenesis, vessels.angiogenesis)
  INFECTION: 23, // u1 < wound.infection
  ELASTOSIS: 24, // u1 < elastosis
  CORNEOCYTE: 25, // row cell of the SC (always while k < n)
})
