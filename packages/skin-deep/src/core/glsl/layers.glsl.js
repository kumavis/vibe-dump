// src/core/glsl/layers.glsl.js — LAYERS_GLSL: GLSL twin of core/relief.js + core/layers.js
// (`float sd_surfaceHeight(vec2)`, `LayerStack sd_layers(vec2 xy, ZoneF f)`, `int sd_layerAt(vec3 p, LayerStack s)`).
// Every constant is generated from the same JS values (relief.js RELIEF / PAPILLA, anatomy.js via val()).

import { val, DERIVED } from '../../data/anatomy.js'
import { LAYER } from '../contract.js'
import { RELIEF, PAPILLA } from '../relief.js'
import { MIN_VIABLE_UM, MIN_PAPILLARY_UM } from '../layers.js'
import { ROW5 } from '../pack.js'
import { GRID } from '../deep-relief.js'
import { glf, glu } from './hash.glsl.js'
import { GRID_N, CAPSULE_TEX_W, CAPSULE_TEXELS, DEPTH_BINS } from '../capsules.js'
import { deepBoundaries } from '../layers.js'
const DP = PAPILLA.PROFILE

const R = RELIEF
const famPrimaryPair = R.primary
  .map(
    (f) => `  {
    float s = dot(q, vec2(${glf(f.nx)}, ${glf(f.ny)})) / SD_P_MM + ${glf(f.phase)};
    float d = (fract(s) - 0.5) * SD_P_MM;
    h.x -= ${glf(f.w)} * SD_D1_MM * sd_furrowProfile(d, 0.5 * SD_W1_MM);
    h.y -= ${glf(f.w)} * SD_D1_MM * SD_DEJ_DEPTH_FRAC * sd_troughProfile(d, SD_HW1_DEJ_MM);
  }`,
  )
  .join('\n')
const famSecondaryPair = R.secondary
  .map(
    (f) => `    {
      float s = dot(q, vec2(${glf(f.nx)}, ${glf(f.ny)})) / SD_S2_MM + ${glf(f.phase)};
      float d = (fract(s) - 0.5) * SD_S2_MM;
      h.x -= m * SD_D2_MM * sd_furrowProfile(d, 0.5 * SD_W2_MM);
      h.y -= m * SD_D2_MM * SD_DEJ_DEPTH_FRAC * sd_troughProfile(d, SD_HW2_DEJ_MM);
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
#define SD_DEJ_DEPTH_FRAC ${glf(R.DEJ_DEPTH_FRAC)}
#define SD_HW1_DEJ_MM ${glf(R.HW1_DEJ_MM)}
#define SD_HW2_DEJ_MM ${glf(R.HW2_DEJ_MM)}
#define SD_DEJ_RELIEF_MEAN_MM ${glf(R.DEJ_MEAN_MM)}
#define SD_PAPILLA_SMIN_MM ${glf(PAPILLA.SMIN_MM)}
#define SD_MIN_VIABLE_UM ${glf(MIN_VIABLE_UM)}
#define SD_MIN_PAPILLARY_UM ${glf(MIN_PAPILLARY_UM)}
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
  return t * t * t * (4.0 - 3.0 * t);
}
// relief.js drift: use all three PCG channels at each lattice corner.
vec3 sd_drift(vec2 p, uint salt) {
  ivec2 i = ivec2(floor(p));
  uint s = SD_GLOBAL_SEED ^ salt;
  vec3 a = vec3(sd_pcg3d(uvec3(i, s)) >> 8u);
  vec3 b = vec3(sd_pcg3d(uvec3(i + ivec2(1, 0), s)) >> 8u);
  vec3 c = vec3(sd_pcg3d(uvec3(i + ivec2(0, 1), s)) >> 8u);
  vec3 d = vec3(sd_pcg3d(uvec3(i + ivec2(1, 1), s)) >> 8u);
  vec2 f = smoothstep(vec2(0.0), vec2(1.0), fract(p));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y) / 8388608.0 - 1.0;
}
vec3 sd_displacement(vec2 p) {
  vec2 q = p / SD_WARP_SCALE_MM;
  vec2 large = SD_WARP_MM * vec2(sd_valueNoise2(q, SD_SALT_WARP_X), sd_valueNoise2(q, SD_SALT_WARP_Y));
  vec3 fine = ${R.BANDS.map(({scale, dx, dz, cos, sin, salt}) =>
    `vec3(${glf(dx)}, ${glf(dx)}, ${glf(dz)}) * sd_drift(mat2(${glf(cos)}, ${glf(sin)}, ${glf(-sin)}, ${glf(cos)}) * p / ${glf(scale)}, ${glu(salt)})`
  ).join(' +\n              ')};
  float edge = 1.0 - smoothstep(4.2, 4.82, max(abs(p.x), abs(p.y)));
  return vec3(large + edge * fine.xy, fine.z);
}
// DEJ trough under the furrows (relief.js troughProfile / rawReliefPair, QC A1)
float sd_troughProfile(float d, float hw) {
  float t = max(0.0, 1.0 - (d / hw) * (d / hw));
  return t * t;
}
// (raw surface relief, raw DEJ relief), relief.js rawReliefPair
vec2 sd_rawReliefPair(vec2 p) {
  vec3 drift = sd_displacement(p);
  vec2 q = p + drift.xy;
  float fine = ${glf(R.FINE_HEIGHT_MM)} * sd_valueNoise2(mat2(0.96, -0.28, 0.28, 0.96) * p / ${glf(R.FINE_SCALE_MM)}, SD_SALT_PLATEAU);
  vec2 h = vec2(drift.z) + vec2(1.0, 0.35) * fine;
${famPrimaryPair}
  float m = smoothstep(${glf(R.SECONDARY_MASK_EDGES[0])}, ${glf(R.SECONDARY_MASK_EDGES[1])}, 0.5 * (sd_valueNoise2(p / SD_MASK_SCALE_MM, SD_SALT_SECONDARY_MASK) + 1.0));
  if (m > 0.0) {
${famSecondaryPair}
  }
  float excess = max(0.0, drift.z + fine - h.x - ${glf(R.CROSSING_MM)});
  h.x += excess * excess / (excess + ${glf(R.CROSSING_EASE_MM)});
  return h;
}
float sd_rawRelief(vec2 p) { return sd_rawReliefPair(p).x; }
float sd_surfaceHeight(vec2 p) { return sd_rawRelief(p) - SD_RELIEF_MEAN_MM; }
// mean-free DEJ trough relief (relief.js dejRelief)
float sd_dejRelief(vec2 p) { return sd_rawReliefPair(p).y - SD_DEJ_RELIEF_MEAN_MM; }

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
// polynomial smooth min (relief.js smin)
float sd_smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
// (smoothed, nearest) distance to the papilla lattice, taps in the same order as relief.js papillaDists
vec2 sd_papillaDists(vec2 p) {
  int j0 = int(floor(p.y / SD_PAPILLA_ROW_MM + 0.5));
  int i0 = int(floor(p.x / SD_PAPILLA_A_MM - 0.5 * float(j0) + 0.5));
  float d = 1e9;
  float n = 1e9;
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      float e = length(sd_papillaCentre(i0 + di, j0 + dj) - p);
      d = sd_smin(d, e, SD_PAPILLA_SMIN_MM);
      n = min(n, e);
    }
  return vec2(d, n);
}
// relief.js papillaProfileS: dome (low regularity, smoothed distance rs) blended into the club profile (high
// regularity, nearest distance rn)
float sd_papillaProfileS(float rs, float rn, float reg) {
  float u = rs * rs;
  float lo = ${glf(DP.a)} * u + ${glf(3 - 2 * DP.a)} * u * u + ${glf(DP.a - 2)} * u * u * u;
  float hi = ${glf(1 - DP.b)} * smoothstep(${glf(DP.r0 - DP.w)}, ${glf(DP.r0 + DP.w)}, rn) + ${glf(DP.b)} * smoothstep(0.0, ${glf(DP.hB)}, rn);
  return lo + (hi - lo) * smoothstep(${glf(DP.regLo)}, ${glf(DP.regHi)}, reg);
}
float sd_dejAmplitudeUm(ZoneF f) {
  float A = ZF_DEJ_HALF_AMP_UM(f) * (1.0 - ZF_DEJ_FLATTEN(f));
  return max(0.0, min(A, min(ZF_EPI_VIABLE_UM(f) - 10.0, ZF_DERMIS_PAPILLARY_UM(f) - 10.0)));
}
float sd_dejOffsetUm(vec2 p, ZoneF f) {
  vec2 r = min(vec2(1.0), sd_papillaDists(p) / (0.55 * SD_PAPILLA_A_MM));
  return sd_dejAmplitudeUm(f) * (1.0 - 2.0 * sd_papillaProfileS(r.x, r.y, ZF_DEJ_REGULARITY(f)));
}

// Shared 3D material coordinates. Match deep-relief.js without relying on
// optional floating-point linear filtering or a separate texture unit.
vec4 sd_deepRelief(vec2 xy) {
  const float n = ${glf(GRID - 1)};
  vec2 q = clamp((xy + 5.0) * (n / 10.0), 0.0, n);
  vec2 base = min(floor(q), vec2(n - 1.0));
  ivec2 p = ivec2(base) + ivec2(0, 3);
  vec2 t = q - base;
  return mix(mix(texelFetch(uLayoutTex, p, 0), texelFetch(uLayoutTex, p + ivec2(1,0), 0), t.x),
             mix(texelFetch(uLayoutTex, p + ivec2(0,1), 0), texelFetch(uLayoutTex, p + ivec2(1,1), 0), t.x), t.y);
}
void sd_deepLayers(vec2 xy, float h, inout LayerStack s) {
  vec4 d = sd_deepRelief(xy);
  float sat = -SD_SKIN_TOTAL_MM - SD_SAT_FRAC * (h - SD_SF_MM);
  float dat = -SD_SKIN_TOTAL_MM - h;
  s.dermBot = -SD_SKIN_TOTAL_MM + d.x;
  s.satBot = sat + d.y + d.z;
  s.sfBot = sat - SD_SF_MM + d.y - d.z;
  s.datBot = dat + mix(d.y, d.w, 0.45);
  s.dfBot = dat - SD_DF_MM + mix(d.w, 0.04 * max(d.w, 0.0), (h - 2.0) / 6.0);
}

LayerStack sd_layers(vec2 xy, ZoneF f) {
  LayerStack s;
  float h = texelFetch(uStateTex, ivec2(${ROW5.SETTINGS}, 5), 0).x; // hypodermisMm
  vec2 pair = sd_rawReliefPair(xy);
  float raw = pair.x;
  float rel = raw - SD_RELIEF_MEAN_MM;
  float edema = ZF_DERMIS_EDEMA(f);
  float ret = ZF_DERMIS_RETICULAR_MM(f) * (1.0 + 0.3 * edema * 0.5);
  float pap = (ZF_DERMIS_PAPILLARY_UM(f) / 1000.0) * (1.0 + 0.3 * edema);
  // goosebump papule + dermal share of the elevation lift the dermis, not the SC (layers.js, SPEC-ERRATA RV-2)
  float elev = ZF_SURFACE_EXTRA_ELEV_UM(f);
  float elevDerm = min(max(0.0, ZF_ELEV_DERM_UM(f)), elev);
  float lift = (elevDerm + sd_follicleBumps(xy)) / 1000.0;
  float papBotFlat = -SD_SKIN_TOTAL_MM + ret + lift * ret / (ret + pap);
  // subepidermal blister cleft (LR-1): the epidermis lifts off the dermis by the cleft height
  float elevBlis = min(max(0.0, ZF_ELEV_BLISTER_UM(f)), elev - elevDerm);
  float blis = elevBlis / 1000.0;
  float offUm = sd_dejOffsetUm(xy, f);
  // DEJ trough (QC A1), guarded so at least SD_MIN_VIABLE_UM of viable epidermis remains (layers.js)
  float relD = sd_smin(pair.y - SD_DEJ_RELIEF_MEAN_MM, rel + (ZF_EPI_VIABLE_UM(f) - offUm - SD_MIN_VIABLE_UM) / 1000.0, ${glf(0.008)});
  float dejMidDerm = papBotFlat + pap + lift * pap / (ret + pap) + relD;
  s.papBot = sd_smin(papBotFlat, dejMidDerm - (sd_dejAmplitudeUm(f) + SD_MIN_PAPILLARY_UM) / 1000.0, ${glf(0.008)});
  s.dermTop = dejMidDerm + offUm / 1000.0;
  s.dejMid = dejMidDerm + blis;
  s.dej = s.dermTop + blis;
  s.scBot = s.dejMid + ZF_EPI_VIABLE_UM(f) / 1000.0 + (rel - relD);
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
  sd_deepLayers(xy, h, s);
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
// Nominal layout z to the local column, preserving depth fraction.
float sd_remapDepth(float z, float h, vec2 xy) {
  const float B[6] = float[6](${BASE_DEEP.map(glf).join(', ')});
  const float pap = ${glf(DERIVED.papillaryReticularMm)};
  if (-z <= pap || -z >= SD_BLOCK_DEPTH_MM) return z;
  LayerStack s;
  sd_deepLayers(xy, h, s);
  if (-z < B[0]) return mix(-pap, s.dermBot, (-z - pap) / (B[0] - pap));
  float live[6] = float[6](s.dermBot, s.satBot, s.sfBot, s.datBot, s.dfBot, -SD_BLOCK_DEPTH_MM);
  for (int k = 0; k < 5; k++) {
    if (-z <= B[k+1]) return mix(live[k], live[k+1], (-z - B[k]) / (B[k+1] - B[k]));
  }
  return z;
}

// ---- capsule grid lookup (core/capsules.js) ----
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
  vec4 bounds = texelFetch(uCapsuleTex, ivec2((t + 3) % SD_CAPSULE_TEX_W, (t + 3) / SD_CAPSULE_TEX_W), 0);
  vec2 z = mix(bounds.xy, bounds.zw, (h - 2.0) / 6.0);
  a = vec3(ta.xy, z.x);
  b = vec3(tb.xy, z.y);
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
