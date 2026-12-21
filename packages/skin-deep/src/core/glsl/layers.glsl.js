// src/core/glsl/layers.glsl.js — LAYERS_GLSL: GLSL twin of core/relief.js + core/layers.js
// (`float sd_surfaceHeight(vec2)`, `LayerStack sd_layers(vec2 xy, ZoneF f)`, `int sd_layerAt(vec3 p, LayerStack s)`).
// Every constant is generated from the same JS values (relief.js RELIEF / PAPILLA, anatomy.js via val()).

import { val, DERIVED } from '../../data/anatomy.js'
import { LAYER } from '../contract.js'
import { RELIEF, PAPILLA } from '../relief.js'
import { ROW5 } from '../pack.js'
import { glf, glu } from './hash.glsl.js'
import { GRID_N, CAPSULE_TEX_W, CAPSULE_TEXELS, DEPTH_BINS } from '../capsules.js'
import { deepBoundaries } from '../layers.js'

const R = RELIEF
const famPrimary = R.primary
  .map(
    (f) => `  {
    float s = dot(q, vec2(${glf(f.nx)}, ${glf(f.ny)})) / SD_P_MM + ${glf(f.phase)};
    float d = (fract(s) - 0.5) * SD_P_MM;
    h -= ${glf(f.w)} * SD_D1_MM * sd_furrowProfile(d, 0.5 * SD_W1_MM);
  }`,
  )
  .join('\n')
const famSecondary = R.secondary
  .map(
    (f) => `    {
      float s = dot(q, vec2(${glf(f.nx)}, ${glf(f.ny)})) / SD_S2_MM + ${glf(f.phase)};
      float d = (fract(s) - 0.5) * SD_S2_MM;
      h -= m * SD_D2_MM * sd_furrowProfile(d, 0.5 * SD_W2_MM);
    }`,
  )
  .join('\n')

const L = LAYER
const SAT = val('satMm')
const DAT = val('datMm')
const BASE_DEEP = deepBoundaries(val('hypodermisMm')) // dermBot, satBot, sfBot, datBot, dfBot, bottom at h = 3.5

export const LAYERS_GLSL = /* glsl */ `
// ---- skin-deep layer stack (core/glsl/layers.glsl.js) ----
#define SD_P_MM ${glf(R.P_MM)}
#define SD_D1_MM ${glf(R.D1_MM)}
#define SD_W1_MM ${glf(R.W1_MM)}
#define SD_D2_MM ${glf(R.D2_MM)}
#define SD_S2_MM ${glf(R.S2_MM)}
#define SD_W2_MM ${glf(R.SECONDARY_WIDTH_MM)}
#define SD_WARP_MM ${glf(R.WARP_MM)}
#define SD_WARP_SCALE_MM ${glf(R.WARP_SCALE_MM)}
#define SD_MASK_SCALE_MM ${glf(R.SECONDARY_MASK_SCALE_MM)}
#define SD_RELIEF_MEAN_MM ${glf(R.MEAN_MM)}
#define SD_PAPILLA_A_MM ${glf(PAPILLA.A_MM)}
#define SD_PAPILLA_ROW_MM ${glf(PAPILLA.ROW_MM)}
#define SD_PAPILLA_JITTER ${glf(PAPILLA.JITTER)}
#define SD_PAPILLA_SEED ${glu(PAPILLA.SEED)}
#define SD_SKIN_TOTAL_MM ${glf(DERIVED.skinTotalMm)}
#define SD_SF_MM ${glf(val('superficialFasciaMm'))}
#define SD_DF_MM ${glf(val('deepFasciaMm'))}
#define SD_SAT_FRAC ${glf(SAT / (SAT + DAT))}
#define SD_DAT_FRAC ${glf(DAT / (SAT + DAT))}
#define SD_BLOCK_DEPTH_MM ${glf(val('blockDepthMm'))}
#define SD_BASAL_UM ${glf(val('basalCellHeightUm'))}
#define SD_GRANULAR_UM ${glf(val('granularCellUm')[1])}
#define SD_LAYER_AIR ${L.AIR}
#define SD_LAYER_FILM ${L.FILM}
#define SD_LAYER_SC ${L.SC}
#define SD_LAYER_SG ${L.SG}
#define SD_LAYER_SS ${L.SS}
#define SD_LAYER_SB ${L.SB}
#define SD_LAYER_PAPILLARY ${L.PAPILLARY}
#define SD_LAYER_RETICULAR ${L.RETICULAR}
#define SD_LAYER_SAT ${L.SAT}
#define SD_LAYER_SF ${L.SF}
#define SD_LAYER_DAT ${L.DAT}
#define SD_LAYER_DF ${L.DF}
#define SD_LAYER_MUSCLE ${L.MUSCLE}
#define SD_LAYER_BLISTER ${L.BLISTER}

struct LayerStack {
  float zTop; float filmTop; float scBot; float sgBot; float sbTop; float dej; float dejMid;
  float papBot; float dermBot; float satBot; float sfBot; float datBot; float dfBot;
  float dermTop; // top of the papillary dermis; == dej unless a subepidermal blister cleft lifts the epidermis (LR-1)
};

float sd_furrowProfile(float d, float hw) {
  float t = max(0.0, 1.0 - abs(d) / hw);
  return t * sqrt(t);
}
vec2 sd_warp(vec2 p) {
  vec2 q = p / SD_WARP_SCALE_MM;
  return SD_WARP_MM * vec2(sd_valueNoise2(q, SD_SALT_WARP_X), sd_valueNoise2(q, SD_SALT_WARP_Y));
}
// relief before mean subtraction (<= 0), relief.js rawRelief
float sd_rawRelief(vec2 p) {
  vec2 q = p + sd_warp(p);
  float h = 0.0;
${famPrimary}
  float m = smoothstep(${glf(R.SECONDARY_MASK_EDGES[0])}, ${glf(R.SECONDARY_MASK_EDGES[1])}, 0.5 * (sd_valueNoise2(p / SD_MASK_SCALE_MM, SD_SALT_SECONDARY_MASK) + 1.0));
  if (m > 0.0) {
${famSecondary}
  }
  return h;
}
float sd_surfaceHeight(vec2 p) { return sd_rawRelief(p) - SD_RELIEF_MEAN_MM; }

// jittered hex papilla lattice (relief.js papillaCell / nearestPapilla): returns distance to the nearest centre
vec2 sd_papillaCentre(int i, int j) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), SD_PAPILLA_SEED));
  float jx = (float(h.x >> 8u) / 16777216.0 - 0.5) * SD_PAPILLA_JITTER * SD_PAPILLA_A_MM;
  float jy = (float(h.y >> 8u) / 16777216.0 - 0.5) * SD_PAPILLA_JITTER * SD_PAPILLA_A_MM;
  return vec2(float(i) * SD_PAPILLA_A_MM + float(j) * 0.5 * SD_PAPILLA_A_MM + jx, float(j) * SD_PAPILLA_ROW_MM + jy);
}
float sd_papillaDist(vec2 p) {
  int j0 = int(floor(p.y / SD_PAPILLA_ROW_MM + 0.5));
  int i0 = int(floor(p.x / SD_PAPILLA_A_MM - 0.5 * float(j0) + 0.5));
  float best = 1e9;
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      vec2 c = sd_papillaCentre(i0 + di, j0 + dj);
      best = min(best, dot(c - p, c - p));
    }
  return sqrt(best);
}
float sd_dejAmplitudeUm(ZoneF f) {
  float A = ZF_DEJ_HALF_AMP_UM(f) * (1.0 - ZF_DEJ_FLATTEN(f));
  return max(0.0, min(A, min(ZF_EPI_VIABLE_UM(f) - 10.0, ZF_DERMIS_PAPILLARY_UM(f) - 10.0)));
}
float sd_dejOffsetUm(vec2 p, ZoneF f) {
  float r = min(1.0, sd_papillaDist(p) / (0.55 * SD_PAPILLA_A_MM));
  float A = sd_dejAmplitudeUm(f);
  float w = 0.45 + (0.08 - 0.45) * ZF_DEJ_REGULARITY(f);
  float r0 = ${glf(PAPILLA.R0[0])} + (${glf(PAPILLA.R0[1])} - ${glf(PAPILLA.R0[0])}) * ZF_DEJ_REGULARITY(f); // relief.js dejR0
  return A * (1.0 - 2.0 * smoothstep(r0 - w, r0 + w, r));
}

LayerStack sd_layers(vec2 xy, ZoneF f) {
  LayerStack s;
  float h = texelFetch(uStateTex, ivec2(${ROW5.SETTINGS}, 5), 0).x; // hypodermisMm
  float raw = sd_rawRelief(xy);
  float rel = raw - SD_RELIEF_MEAN_MM;
  float edema = ZF_DERMIS_EDEMA(f);
  s.dermBot = rel - SD_SKIN_TOTAL_MM;
  float ret = ZF_DERMIS_RETICULAR_MM(f) * (1.0 + 0.3 * edema * 0.5);
  float pap = (ZF_DERMIS_PAPILLARY_UM(f) / 1000.0) * (1.0 + 0.3 * edema);
  // goosebump papule + dermal share of the elevation lift the dermis, not the SC (layers.js, SPEC-ERRATA RV-2)
  float elev = ZF_SURFACE_EXTRA_ELEV_UM(f);
  float elevDerm = min(max(0.0, ZF_ELEV_DERM_UM(f)), elev);
  float lift = (elevDerm + sd_follicleBumps(xy)) / 1000.0;
  s.papBot = s.dermBot + ret + lift * ret / (ret + pap);
  // subepidermal blister cleft (LR-1): the epidermis lifts off the dermis by the cleft height
  float elevBlis = min(max(0.0, ZF_ELEV_BLISTER_UM(f)), elev - elevDerm);
  float blis = elevBlis / 1000.0;
  float dejMidDerm = s.papBot + pap + lift * pap / (ret + pap);
  s.dermTop = dejMidDerm + sd_dejOffsetUm(xy, f) / 1000.0;
  s.dejMid = dejMidDerm + blis;
  s.dej = s.dermTop + blis;
  s.scBot = s.dejMid + ZF_EPI_VIABLE_UM(f) / 1000.0;
  float hb = SD_BASAL_UM / 1000.0;
  float hg = (ZF_EPI_GRANULAR_LAYERS(f) * SD_GRANULAR_UM) / 1000.0;
  float col = s.scBot - s.dej;
  if (hb + hg > col) {
    float k = col / (hb + hg);
    hb *= k;
    hg *= k;
  }
  s.sgBot = s.scBot - hg;
  s.sbTop = min(s.dej + hb, s.sgBot);
  s.zTop = s.scBot + ZF_SC_THICKNESS_UM(f) / 1000.0 + (elev - elevDerm - elevBlis) / 1000.0;
  float reliefNorm = clamp(-raw / SD_D1_MM, 0.0, 1.0);
  float filmLocal = max(0.0, ZF_FILM_UM(f) * (1.0 + ZF_SURFACE_FILM_POOLING(f) * (reliefNorm - 0.5) * 2.0));
  s.filmTop = s.zTop + filmLocal / 1000.0;
  // deep interfaces are flat at their baseline depths (SPEC-ERRATA WP1a-5)
  s.satBot = -SD_SKIN_TOTAL_MM - SD_SAT_FRAC * (h - SD_SF_MM);
  s.sfBot = s.satBot - SD_SF_MM;
  s.datBot = s.sfBot - SD_DAT_FRAC * (h - SD_SF_MM);
  s.dfBot = s.datBot - SD_DF_MM;
  return s;
}

// layer class of p.z (layers.js layerFromStack; a boundary belongs to the layer below)
int sd_layerAt(vec3 p, LayerStack s) {
  float z = p.z;
  if (z > s.filmTop) return SD_LAYER_AIR;
  if (z > s.zTop) return SD_LAYER_FILM;
  if (z > s.scBot) return SD_LAYER_SC;
  if (z > s.sgBot) return SD_LAYER_SG;
  if (z > s.sbTop) return SD_LAYER_SS;
  if (z > s.dej) return SD_LAYER_SB;
  if (z > s.dermTop) return SD_LAYER_BLISTER;
  if (z > s.papBot) return SD_LAYER_PAPILLARY;
  if (z > s.dermBot) return SD_LAYER_RETICULAR;
  if (z > s.satBot) return SD_LAYER_SAT;
  if (z > s.sfBot) return SD_LAYER_SF;
  if (z > s.datBot) return SD_LAYER_DAT;
  if (z > s.dfBot) return SD_LAYER_DF;
  return SD_LAYER_MUSCLE;
}

// ---- hypodermis slider helpers (layers.js remapDepth; capsules.js, LEAD RESOLUTION LR-3) ----
float sd_hypodermisMm() { return texelFetch(uStateTex, ivec2(${ROW5.SETTINGS}, 5), 0).x; }
// depth (mm below the surface plane) of deep boundary k (0 dermBot .. 5 bottom) at hypodermis h
float sd_deepBoundary(int k, float h) {
  float sat = SD_SAT_FRAC * (h - SD_SF_MM);
  float dat = SD_DAT_FRAC * (h - SD_SF_MM);
  if (k == 0) return SD_SKIN_TOTAL_MM;
  if (k == 1) return SD_SKIN_TOTAL_MM + sat;
  if (k == 2) return SD_SKIN_TOTAL_MM + sat + SD_SF_MM;
  if (k == 3) return SD_SKIN_TOTAL_MM + sat + SD_SF_MM + dat;
  if (k == 4) return SD_SKIN_TOTAL_MM + sat + SD_SF_MM + dat + SD_DF_MM;
  return SD_BLOCK_DEPTH_MM;
}
// a baseline (h = 3.5) z below dermBot keeps its fractional position inside its layer at hypodermis h
float sd_remapDepth(float zBaseline, float h) {
  const float B[6] = float[6](${BASE_DEEP.map(glf).join(', ')});
  float d = -zBaseline;
  if (d <= B[0]) return zBaseline;
  for (int k = 0; k < 5; k++) {
    if (d <= B[k + 1]) {
      float t = (d - B[k]) / (B[k + 1] - B[k]);
      float n0 = sd_deepBoundary(k, h);
      return -(n0 + t * (sd_deepBoundary(k + 1, h) - n0));
    }
  }
  return zBaseline;
}

// ---- capsule grid lookup (core/capsules.js; capsule coordinates are baseline, remapped here) ----
#define SD_CAPSULE_GRID_N ${GRID_N}
#define SD_CAPSULE_TEX_W ${CAPSULE_TEX_W}
#define SD_CAPSULE_TEXELS ${CAPSULE_TEXELS}
#define SD_CAPSULE_BINS ${DEPTH_BINS}
// depth bin (capsules.js depthBin) of a depth in mm below the surface plane, at hypodermis h
int sd_capsuleBin(float depthMm, float h) {
  if (depthMm < ${glf(DERIVED.papillaryReticularMm)}) return 0;
  if (depthMm < ${glf((DERIVED.papillaryReticularMm + DERIVED.skinTotalMm) / 2)}) return 1;
  if (depthMm < SD_SKIN_TOTAL_MM) return 2;
  if (depthMm < sd_deepBoundary(1, h)) return 3;
  if (depthMm < sd_deepBoundary(4, h)) return 4;
  return 5;
}
// capsule list slots per grid cell (tier's tap count)
int sd_capsuleTaps() { return textureSize(uCapsuleGrid, 0).x / SD_CAPSULE_GRID_N * 4; }
// (ix, iy, bin) of the grid cell holding p (ix = -1 outside the block footprint)
ivec3 sd_capsuleCell(vec3 p, float h) {
  if (abs(p.x) > 5.0 || abs(p.y) > 5.0) return ivec3(-1);
  float cell = 10.0 / float(SD_CAPSULE_GRID_N);
  int ix = min(SD_CAPSULE_GRID_N - 1, int(floor((p.x + 5.0) / cell)));
  int iy = min(SD_CAPSULE_GRID_N - 1, int(floor((p.y + 5.0) / cell)));
  return ivec3(ix, iy, sd_capsuleBin(max(0.0, -p.z), h));
}
// k-th capsule index (priority order) of a cell, -1 = end of list
int sd_capsuleListIndex(ivec3 c, int k) {
  if (c.x < 0) return -1;
  vec4 t = texelFetch(uCapsuleGrid, ivec2(c.x * (sd_capsuleTaps() / 4) + k / 4, c.z * SD_CAPSULE_GRID_N + c.y), 0);
  return int(floor(t[k - 4 * (k / 4)] + 0.5));
}
// capsule i with its endpoint z remapped to hypodermis h; meta = (kindIndex, idIndex, priority, 0)
void sd_capsuleFetch(int i, float h, out vec3 a, out float ra, out vec3 b, out float rb, out vec4 meta) {
  int t = i * SD_CAPSULE_TEXELS;
  vec4 ta = texelFetch(uCapsuleTex, ivec2(t % SD_CAPSULE_TEX_W, t / SD_CAPSULE_TEX_W), 0);
  vec4 tb = texelFetch(uCapsuleTex, ivec2((t + 1) % SD_CAPSULE_TEX_W, (t + 1) / SD_CAPSULE_TEX_W), 0);
  meta = texelFetch(uCapsuleTex, ivec2((t + 2) % SD_CAPSULE_TEX_W, (t + 2) / SD_CAPSULE_TEX_W), 0);
  a = vec3(ta.xy, sd_remapDepth(ta.z, h));
  b = vec3(tb.xy, sd_remapDepth(tb.z, h));
  ra = ta.w;
  rb = tb.w;
}
// signed distance to a tapered capsule (capsules.js segSdf)
float sd_capsuleSdf(vec3 p, vec3 a, float ra, vec3 b, float rb) {
  vec3 d = b - a;
  float l2 = dot(d, d);
  float t = l2 > 0.0 ? clamp(dot(p - a, d) / l2, 0.0, 1.0) : 0.0;
  return length(p - a - t * d) - (ra + (rb - ra) * t);
}
`
