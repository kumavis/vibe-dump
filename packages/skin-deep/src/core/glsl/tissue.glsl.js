// src/core/glsl/tissue.glsl.js — TISSUE_GLSL: GLSL twin of core/tissue.js
// (`vec3 sd_tissueToWorld(vec3 xys, int layer, ZoneF f)`). xys.z = s in [0, 1]: 0 = upper boundary of the
// layer/stratum, 1 = lower boundary. `sd_follicleBumps(vec2)` lives in ZONES_GLSL (it is needed by sd_layers).

export const TISSUE_GLSL = /* glsl */ `
// ---- skin-deep tissue coordinates (core/glsl/tissue.glsl.js) ----
// (top, bottom) world z of a layer in a stack (tissue.js layerSpan)
vec2 sd_layerSpan(int layer, LayerStack s) {
  if (layer == SD_LAYER_AIR) return vec2(s.filmTop + 1.0, s.filmTop);
  if (layer == SD_LAYER_FILM) return vec2(s.filmTop, s.zTop);
  if (layer == SD_LAYER_SC) return vec2(s.zTop, s.scBot);
  if (layer == SD_LAYER_SG) return vec2(s.scBot, s.sgBot);
  if (layer == SD_LAYER_SS) return vec2(s.sgBot, s.sbTop);
  if (layer == SD_LAYER_SB) return vec2(s.sbTop, s.dej);
  if (layer == SD_LAYER_PAPILLARY) return vec2(s.dermTop, s.papBot);
  if (layer == SD_LAYER_BLISTER) return vec2(s.dej, s.dermTop);
  if (layer == SD_LAYER_RETICULAR) return vec2(s.papBot, s.dermBot);
  if (layer == SD_LAYER_SAT) return vec2(s.dermBot, s.satBot);
  if (layer == SD_LAYER_SF) return vec2(s.satBot, s.sfBot);
  if (layer == SD_LAYER_DAT) return vec2(s.sfBot, s.datBot);
  if (layer == SD_LAYER_DF) return vec2(s.datBot, s.dfBot);
  return vec2(s.dfBot, -SD_BLOCK_DEPTH_MM);
}
vec3 sd_tissueToWorld(vec3 xys, int layer, ZoneF f) {
  LayerStack s = sd_layers(xys.xy, f);
  vec2 span = sd_layerSpan(layer, s);
  return vec3(xys.xy, span.x + (span.y - span.x) * xys.z);
}
`
