// src/micro/glsl/pathology.glsl.js — WP4. GLSL twin of micro/pathology.js (SPEC §5.17):
//   vec4 sdm_pathology(vec3 p, int layer, ZoneF f) -> premultiplied (rgb, coverage) in the active palette (uPalette),
// overlaid by the section shader on top of its layer colour and the cell mosaic. Include AFTER MOSAIC_GLSL (it reuses
// the sdm_ lattice helpers). Colours are linear sRGB from data/palette.js.
// Contents: supranuclear melanin caps and melanosome clusters (basal + lower spinous), melanocyte granules, CPD
// marks in nuclei (symbolic), sunburn cells, spongiosis fluid, microvesicles, Kogoj pustules, Munro microabscesses,
// hyphae + spores (SC only), tumour nests / keratin pearls / pagetoid cells, perivascular infiltrate, solar-elastosis
// clumps below the grenz zone, wound clot (RBC + fibrin). Also `vec4 sdm_mosaicShade(vec4 mosaic, int layer)`:
// optional membrane + nucleus colours for a mosaic result (used by WP4's own preview; WP2 may use it).

import { ZONEF_MACROS, MASK_TEXEL, META_TEXEL, ROW5, slotTexel, PACK } from '../../core/pack.js'
import { glf, glu } from '../../core/glsl/hash.glsl.js'
import { PATH, PATH_SEEDS } from '../pathology.js'
import { DERMIS_CONST as D } from '../dermis-cells.js'
import { gl, glHe, v3, lin, mixc, alphaOf } from '../colors.js'

const M = ZONEF_MACROS
const TUMOUR_TEXEL = slotTexel(PACK.find((r) => r[0] === 'tumour.kind')[1])
const hyphaSeedExpr = `sd_pcg3d(uvec3(uint(b), ${glu(PATH_SEEDS.HYPHA)}, 5u)).x`

// melanin of a strawberry-blonde FP II-III phenotype: mixed, pheomelanin-rich (§1.4, cell §2.1)
const MEL_LIVING = v3(mixc(lin('melanosomePheo'), lin('melanosomeEu'), 0.35))
const MEL_DARK = gl('melanosomeEu')

export const PATHOLOGY_GLSL = /* glsl */ `
// ---- skin-deep WP4 pathology overlay (micro/glsl/pathology.glsl.js) ----
vec4 sdm_over(vec4 acc, vec3 rgb, float a) {
  a = clamp(a, 0.0, 1.0);
  return vec4(rgb * a, a) + acc * (1.0 - a);
}
float sdm_h01(vec3 q, uint salt) {
  ivec3 i = ivec3(floor(q));
  return sd_hash01(uvec3(uint(i.x), uint(i.y), uint(i.z) ^ salt));
}
// 2D candidate on a square lattice (pathology.js cand2): xy, (u, v, w)
void sdm_cand2(uint seed, float A, int i, int j, out vec2 c, out vec3 u) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), seed));
  c = vec2((float(i) + 0.5 + 0.6 * (float(h.x >> 8u) * SDM_U24 - 0.5)) * A, (float(j) + 0.5 + 0.6 * (float(h.y >> 8u) * SDM_U24 - 0.5)) * A);
  uvec3 g = sd_pcg3d(uvec3(h.x, h.y, h.z ^ SDM_K2));
  u = vec3(float(h.z >> 8u), float(g.x >> 8u), float(g.y >> 8u)) * SDM_U24;
}
// tumour zone: first active masked zone whose tumour kind is not none / ak; c = mask centre
int sdm_tumourKind(out vec2 c) {
  for (int z = 1; z < 5; z++) {
    if (sd_stateTexel(z, ${META_TEXEL}).z < 0.5) continue;
    int k = int(sd_stateTexel(z, ${TUMOUR_TEXEL}).y + 0.5);
    if (k >= 2) { c = sd_stateTexel(z, ${MASK_TEXEL}).yz; return k; }
  }
  return 0;
}
// round granules (melanosome clusters, ~0.5 um) on a jittered 3D grid of pitch P um: coverage 0..1 at offset dUm.
// Each grid cell holds one sphere (radius 0.26-0.40 P, jittered) with probability prob; once a pixel (aa, um) approaches the
// granule size the result fades to 'mean' (the cap's unresolved density), so the section never shows blocky hash squares or moire.
float sdm_granules(vec3 dUm, float P, float prob, uint salt, float aa, float mean) {
  vec3 q = dUm / P;
  vec3 cell = floor(q);
  float on = step(1.0 - prob, sdm_h01(cell, salt));
  vec3 jit = (vec3(sdm_h01(cell, salt + 1u), sdm_h01(cell, salt + 2u), sdm_h01(cell, salt + 3u)) - 0.5) * 0.36;
  float rad = (0.26 + 0.14 * sdm_h01(cell, salt + 4u)) * P; // irregular clusters, not a dot grid
  float r = length(fract(q) - 0.5 - jit) * P;
  float g = on * (1.0 - smoothstep(rad - aa, rad + aa, r));
  return mix(g, mean, smoothstep(0.25 * P, 0.6 * P, aa));
}
// neutrophil cluster look (Munro / Kogoj / pustule): pale cells with lobed nuclei
vec4 sdm_neutroCluster(vec3 dUm, vec3 axes, bool he, float aa) {
  float q = length(dUm / axes);
  if (q > 1.0) return vec4(0.0);
  vec4 acc = vec4(0.0);
  acc = sdm_over(acc, he ? ${glHe('cytoplasm')} : ${gl('neutrophilLiving')}, 0.75 * (1.0 - smoothstep(0.85, 1.0, q)));
  vec3 cell = floor(dUm / 3.5);
  vec3 lc = (cell + 0.5) * 3.5 + (vec3(sdm_h01(cell, 11u), sdm_h01(cell, 12u), sdm_h01(cell, 13u)) - 0.5) * 1.5;
  float lobe = 1.0 - smoothstep(1.3 - aa, 1.3 + aa, length(dUm - lc)); // segmented (multilobed) nuclei
  acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.6, (he ? 0.9 : 0.8) * lobe);
  return acc;
}

vec4 sdm_pathology(vec3 p, int layer, ZoneF f) {
  vec4 acc = vec4(0.0);
  if (uTier == 0 && uViewH > ${glf(0.5)}) return acc;
  bool he = uPalette == 1;
  float mmPerPx = uMmPerPx;
  float aa = sdm_aaUm(mmPerPx);
  LayerStack s = sd_layers(p.xy, f);
  vec3 fluid = he ? ${glHe('serum')} : ${gl('interstitialFluid')};

  // ---------------- viable epidermis ----------------
  if (layer == SD_LAYER_SB || layer == SD_LAYER_SS || layer == SD_LAYER_SG) {
    SdmRowCell c;
    if (sdm_rowCell(p, layer, f, s, mmPerPx, c)) {
      vec3 d = vec3(p.xy - c.o.xy, p.z - c.zc) * 1000.0;
      vec2 ax = sdm_nucleusAxes(c.kind, layer, c.k, c.rowH * 1000.0);
      float nucIn = sdm_ellipsoidMask(d, ax.x, ax.y, aa);
      float melanin = ${M['epi.melanin']}(f);
      float ipd = ${M['epi.ipd']}(f);
      vec3 mel = mix(${MEL_LIVING}, ${MEL_DARK} * 0.7, 0.85 * ipd); // immediate pigment darkening
      bool kera = c.kind == SDM_CELL_BASAL || c.kind == SDM_CELL_SPINOUS || c.kind == SDM_CELL_MITOTIC || c.kind == SDM_CELL_ATYPICAL;
      if (kera && melanin > 0.0) {
        // supranuclear cap ("parasol") in basal + first two spinous rows, faint dust above (cell-histology §2.1)
        float w = layer == SD_LAYER_SB ? 1.0 : (layer == SD_LAYER_SS ? (c.k == 0 ? 0.7 : (c.k == 1 ? 0.45 : (c.k == 2 ? 0.18 : 0.07))) : 0.04);
        vec3 q = d / vec3(ax.x * 1.5, ax.x * 1.5, ax.y + 1.6);
        float shell = (1.0 - smoothstep(0.92, 1.0, length(q))) * smoothstep(0.15 * ax.y, 0.7 * ax.y, d.z) * (1.0 - nucIn);
        float speck = sdm_granules(d + vec3(c.o.id * 97.0), 0.7, 0.75, 21u, aa, 0.6); // melanosome clusters (~0.6 um)
        acc = sdm_over(acc, mel, clamp(0.65 * melanin * w, 0.0, 0.92) * shell * speck);
      }
      if (c.kind == SDM_CELL_MELANOCYTE && c.edge > 0.6) {
        float speck = sdm_granules(d, 0.6, 0.6, 22u, aa, 0.45);
        acc = sdm_over(acc, mel, 0.35 * min(1.5, melanin) * speck * (1.0 - nucIn));
      }
      float cpd = ${M['epi.cpd']}(f);
      if (cpd > 0.0 && nucIn > 0.5) {
        // CPD marks: symbolic yellow kinks in nuclei (SPEC §3.4 cpd; marker size is symbolic)
        float k = sdm_granules(d, 1.2, 0.9 * min(1.0, cpd), 23u, aa, 0.3 * min(1.0, cpd)); // marks proportional to epi.cpd
        acc = sdm_over(acc, he ? ${gl('serousCrust')} : ${gl('serousCrust')}, 0.9 * k);
      }
      if (c.kind == SDM_CELL_SUNBURN) {
        // apoptotic keratinocyte: shrunken, hypereosinophilic, pulled away from its neighbours
        acc = c.edge < 2.5 ? sdm_over(acc, fluid, 0.5) : sdm_over(acc, he ? ${glHe('cytoplasm')} * 0.8 : ${gl('scarImmature')}, 0.6 * (1.0 - nucIn));
      }
      float sp = ${M['epi.spongiosis']}(f);
      if (sp > 0.0 && c.edge < sp * 3.0) acc = sdm_over(acc, fluid, 0.25 + 0.35 * sp);
    }
    // spongiotic microvesicles (pathology.js inVesicle)
    float vp = min(1.0, ${M['epi.microvesiclesPerMm2']}(f) * ${glf(PATH.VES_A * PATH.VES_A)});
    float vr = 0.5e-3 * ${M['epi.microvesicleUm']}(f);
    if (vp > 0.0 && vr > 0.0) {
      float rz = min(vr, 0.42 * (s.scBot - s.dej));
      float zc = 0.5 * (s.scBot + s.dej);
      int i0 = int(floor(p.x / ${glf(PATH.VES_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.VES_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.VES)}, ${glf(PATH.VES_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= vp) continue;
          vec3 e = vec3((p.xy - cc) / vr, (p.z - zc) / rz);
          if (dot(e, e) < 1.0) acc = sdm_over(acc, fluid, 0.7);
        }
    }
    // Kogoj spongiform pustules: neutrophils in the upper spinous layer
    float kg = min(1.0, ${M['epi.kogoj']}(f));
    if (kg > 0.0 && layer == SD_LAYER_SS) {
      float zc = mix(s.sgBot, s.sbTop, 0.2);
      int i0 = int(floor(p.x / ${glf(PATH.KOGOJ_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.KOGOJ_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.KOGOJ)}, ${glf(PATH.KOGOJ_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= kg) continue;
          vec4 nc = sdm_neutroCluster(vec3(p.xy - cc, p.z - zc) * 1000.0, vec3(${glf(PATH.KOGOJ_R_UM)}, ${glf(PATH.KOGOJ_R_UM)}, ${glf(PATH.KOGOJ_R_UM * 0.6)}), he, aa);
          acc = nc + acc * (1.0 - nc.a);
        }
    }
  }

  // ---------------- surface film: sunscreen filter particles (density follows the SPF) ----------------
  if (layer == SD_LAYER_FILM && int(${M['surface.film.kind']}(f) + 0.5) == 6) {
    float spf = ${M['surface.film.spf']}(f);
    vec3 q = p * 1000.0 / 1.5; // ~1.5 um cells: particle agglomerates, symbolic size
    float dotp = step(1.0 - clamp(0.05 + 0.006 * spf, 0.0, 0.7), sdm_h01(q, 61u));
    float dd = length(fract(q) - 0.5);
    acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.6 + 0.4 : ${gl('cellNucleus')} * 0.9, 0.7 * dotp * (1.0 - smoothstep(0.25, 0.4, dd)));
  }

  // ---------------- stratum corneum ----------------
  if (layer == SD_LAYER_SC) {
    float T = s.zTop - s.scBot;
    int n = sdm_rowCount(SD_LAYER_SC, f, s);
    // lipid mortar between corneocyte layers (ochre lamellae), patchy as sc.lipidIntegrity falls
    if (T > 0.0 && T / float(n) / mmPerPx > 2.0) {
      float rb = fract((s.zTop - p.z) / T * float(n));
      float dUm = min(rb, 1.0 - rb) * T / float(n) * 1000.0;
      float li = ${M['sc.lipidIntegrity']}(f);
      float patchv = step(1.0 - li, sd_hash01(uvec3(uint(int(floor(p.x * 200.0))), uint(int(floor(p.y * 200.0))), uint(int(floor((s.zTop - p.z) / T * float(n) + 0.5))))));
      acc = sdm_over(acc, he ? ${glHe('stratumCorneum')} * 0.85 : ${gl('serousCrust')}, 0.55 * li * patchv * (1.0 - smoothstep(0.12, 0.12 + aa, dUm)));
    }
    // Munro microabscesses
    float mp = min(1.0, ${M['epi.neutroSC']}(f) * ${glf(PATH.MUNRO_A * PATH.MUNRO_A)});
    if (mp > 0.0) {
      float zc = s.zTop - 0.55 * T;
      float rz = min(6.0, 350.0 * T);
      int i0 = int(floor(p.x / ${glf(PATH.MUNRO_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.MUNRO_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.MUNRO)}, ${glf(PATH.MUNRO_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= mp) continue;
          vec4 nc = sdm_neutroCluster(vec3(p.xy - cc, p.z - zc) * 1000.0, vec3(${glf(PATH.MUNRO_R_UM)}, ${glf(PATH.MUNRO_R_UM)}, rz), he, aa);
          acc = nc + acc * (1.0 - nc.a);
        }
    }
    // hyphae between corneocyte layers (never below scBot), spores on the top layer
    float hp = min(1.0, ${M['microbes.hyphae']}(f) * ${glf(PATH.HYPHA_P)});
    if (hp > 0.0 && n >= 2 && T > 0.0) {
      int b = clamp(int(floor((s.zTop - p.z) / T * float(n) + 0.5)), 1, n - 1);
      float dz = abs(p.z - (s.zTop - float(b) / float(n) * T)) * 1000.0;
      if (dz < ${glf(PATH.HYPHA_R_UM)}) {
        uint seed = ${hyphaSeedExpr};
        int i0 = int(floor(p.x / ${glf(PATH.HYPHA_A)}));
        int j0 = int(floor(p.y / ${glf(PATH.HYPHA_A)}));
        for (int dj = -1; dj <= 1; dj++)
          for (int di = -1; di <= 1; di++) {
            vec2 cc; vec3 u;
            sdm_cand2(seed, ${glf(PATH.HYPHA_A)}, i0 + di, j0 + dj, cc, u);
            if (u.x >= hp) continue;
            float ang = u.y * SD_PI;
            vec2 hd = vec2(cos(ang), sin(ang)) * ${glf(0.6 * PATH.HYPHA_A)};
            float dd = sd_segDist(p.xy, cc - hd, cc + hd) * 1000.0;
            float r = length(vec2(dd, dz));
            vec3 hc = mix(${gl('hyphae')}, ${gl('cellNucleus')} * 0.7, smoothstep(${glf(PATH.HYPHA_R_UM * 0.5)}, ${glf(PATH.HYPHA_R_UM)}, r)); // septate wall
            acc = sdm_over(acc, he ? mix(${glHe('nuclei')}, vec3(1.0), 0.5) : hc, ${glf(alphaOf('hyphae'))} * (1.0 - smoothstep(${glf(PATH.HYPHA_R_UM)} - aa, ${glf(PATH.HYPHA_R_UM)} + aa, r)));
          }
      }
    }
    float spp = min(1.0, ${M['microbes.spores']}(f));
    if (spp > 0.0) {
      float zc = s.zTop - ${glf(PATH.SPORE_R_UM / 1000)};
      int i0 = int(floor(p.x / ${glf(PATH.SPORE_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.SPORE_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.SPORE)}, ${glf(PATH.SPORE_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= 0.5 * spp) continue;
          float r = length(vec3(p.xy - cc, p.z - zc)) * 1000.0;
          float inS = 1.0 - smoothstep(${glf(PATH.SPORE_R_UM)} - aa, ${glf(PATH.SPORE_R_UM)} + aa, r);
          acc = sdm_over(acc, he ? ${glHe('nuclei')} : mix(${gl('hyphae')}, ${gl('cellNucleus')} * 0.7, smoothstep(${glf(PATH.SPORE_R_UM * 0.55)}, ${glf(PATH.SPORE_R_UM)}, r)), 0.9 * inS); // refractile wall
        }
    }
  }

  // ---------------- tumour nests, pearls, pagetoid cells ----------------
  vec2 tc;
  int tk = sdm_tumourKind(tc);
  if (tk >= 2 && layer >= SD_LAYER_SG && layer != SD_LAYER_BLISTER) {
    float depth = s.zTop - p.z;
    float rad = ${M['tumour.radiusMm']}(f);
    float nests = ${M['tumour.nests']}(f);
    float dmm = ${M['tumour.depthMm']}(f);
    vec2 env = tk == 3 ? vec2(0.065, 0.11) : (tk == 4 ? vec2(0.065, max(0.11, dmm)) : (tk == 5 ? vec2(0.1, max(0.12, dmm)) :
               (tk == 6 ? vec2(0.065, max(0.11, 0.018 + dmm)) : vec2(0.07, max(0.1, 0.018 + dmm)))));
    if (nests > 0.0 && length(p.xy - tc) < rad + 0.04 && depth > env.x - 0.04 && depth < env.y + 0.04) {
      float A = ${glf(PATH.NEST_A)};
      int i0 = int(floor(p.x / A - 0.5));
      int j0 = int(floor(p.y / A - 0.5));
      int k0 = int(floor(depth / A - 0.5));
      for (int dk = 0; dk <= 1; dk++)
        for (int dj = 0; dj <= 1; dj++)
          for (int di = 0; di <= 1; di++) {
            int i = i0 + di; int j = j0 + dj; int k = k0 + dk;
            uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), uint(k) ^ ${glu(PATH_SEEDS.NEST)}));
            vec3 c = (vec3(float(i), float(j), float(k)) + 0.5 + 0.5 * (vec3(float(h.x >> 8u), float(h.y >> 8u), float(h.z >> 8u)) * SDM_U24 - 0.5)) * A;
            uvec3 g = sd_pcg3d(uvec3(h.x, h.y, h.z ^ SDM_K2));
            float u = float(g.x >> 8u) * SDM_U24;
            if (length(c.xy - tc) > rad || c.z < env.x || c.z > env.y || u > 0.7 * nests) continue;
            float mat = tk <= 5 ? 1.0 - 0.5 * ${M['tumour.maturation']}(f) * min(1.0, (c.z - env.x) / max(0.05, env.y - env.x)) : 1.0;
            float r = (${glf(PATH.NEST_R_UM[0])} + ${glf(PATH.NEST_R_UM[1] - PATH.NEST_R_UM[0])} * float(g.y >> 8u) * SDM_U24) * mat;
            vec3 e = vec3(p.xy - c.xy, depth - c.z) * 1000.0;
            float q = length(e) / r;
            if (q > 1.0) continue;
            vec3 base = tk == 6 ? mix(${gl(['melanomaColours', 1])}, ${gl(['melanomaColours', 0])}, step(0.5, sdm_h01(e / 9.0, 31u))) :
                        (tk == 2 ? ${gl('viableEpidermis')} : ${gl('naevus')});
            if (he) base = tk == 2 ? ${glHe('cytoplasm')} : mix(${glHe('nuclei')}, ${gl('naevus')}, 0.45);
            acc = sdm_over(acc, base, 0.85 * (1.0 - smoothstep(0.9, 1.0, q)));
            // nests are cohesive clusters of cells: cell nuclei on a ~10 um sub-lattice
            vec3 cl = floor(e / 10.0);
            vec3 nc = (cl + 0.5) * 10.0 + (vec3(sdm_h01(cl, 32u), sdm_h01(cl, 33u), sdm_h01(cl, 34u)) - 0.5) * 3.0;
            float nuc = 1.0 - smoothstep(3.2 - aa, 3.2 + aa, length(e - nc));
            // tumour.mitoses: a share of the nest cells in mitosis (condensed chromosome plates)
            bool mit = sdm_h01(cl, 35u) < 0.25 * ${M['tumour.mitoses']}(f);
            if (mit) nuc = (1.0 - smoothstep(3.6 - aa, 3.6 + aa, length((e - nc).xy))) * (1.0 - smoothstep(0.9 - aa, 0.9 + aa, abs((e - nc).z)));
            acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * (mit ? 0.4 : 0.7), (mit ? 0.95 : 0.75) * nuc);
            bool pearl = tk == 2 && ${M['tumour.pearls']}(f) > 0.0 && r > ${glf(PATH.PEARL_MIN_R_UM)} && float(g.z >> 8u) * SDM_U24 < ${M['tumour.pearls']}(f);
            if (pearl && q < 0.6) {
              // keratin pearl: concentric whorl of keratin at the nest centre
              float ring = 0.5 + 0.5 * cos(length(e) * 1.6);
              acc = sdm_over(acc, he ? ${glHe('stratumCorneum')} : ${gl('akScale')}, 0.75 + 0.2 * ring);
            }
          }
    }
    // pagetoid melanoma cells climbing in the spinous / granular layers
    float pg = ${M['tumour.pagetoid']}(f);
    if (tk == 6 && pg > 0.0 && (layer == SD_LAYER_SS || layer == SD_LAYER_SG) && length(p.xy - tc) < rad) {
      float zc = mix(s.scBot, s.sbTop, 0.5);
      int i0 = int(floor(p.x / ${glf(PATH.PAGETOID_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.PAGETOID_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.PAGETOID)}, ${glf(PATH.PAGETOID_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= 0.5 * pg) continue;
          float zz = mix(s.sbTop, s.scBot, 0.15 + 0.7 * u.y);
          float r = length(vec3(p.xy - cc, p.z - zz)) * 1000.0;
          acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl(['melanomaColours', 1])}, 0.85 * (1.0 - smoothstep(10.0 - aa, 10.0 + aa, r)));
        }
    }
  }

  // ---------------- basement membrane (0.1 um, drawn at least ~1 px: min-coverage rule) and plasma leak ----------------
  if (layer == SD_LAYER_SB || layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_BLISTER) {
    float bm = clamp(${M['epi.bm']}(f), 0.0, 1.0);
    float d = abs(p.z - s.dej) * 1000.0;
    float w = max(0.05, 0.6 * aa);
    // a breached membrane (invasive SCC) shows gaps where tumour tongues pass
    float intact = step(1.0 - bm, sd_hash01(uvec3(uint(int(floor(p.x * 120.0))), uint(int(floor(p.y * 120.0))), 0x0a14u)));
    float cov = (1.0 - smoothstep(w, w + aa, d)) * intact * min(1.0, 0.1 / w + 0.35);
    acc = sdm_over(acc, he ? mix(${glHe('nuclei')}, ${glHe('cytoplasm')}, 0.6) : ${gl('septumFascia')} * 0.9, 0.8 * cov);
  }
  if (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) {
    // vessels.leak: plasma in the interstitium (oedema fluid), most in the papillary dermis around the loops
    float lk = clamp(${M['vessels.leak']}(f), 0.0, 1.0);
    if (lk > 0.0) acc = sdm_over(acc, fluid, lk * (layer == SD_LAYER_PAPILLARY ? 0.45 : 0.2));
  }

  // ---------------- reticular collagen bundles: slice of the 3D basket weave (dermis-cells.js) ----------------
  if (layer == SD_LAYER_RETICULAR && ${glf(D.BUNDLE_R * 2)} / mmPerPx >= 3.0) {
    float T = s.papBot - s.dermBot;
    float sv = clamp((s.papBot - p.z) / max(1e-6, T), 0.0, 1.0);
    int m0 = int(floor(sv * ${glf(D.SUB_ROWS)}));
    bool scar = ${M['dermis.scar']}(f) > 0.5;
    vec4 wa = sd_stateTexel(5, ${ROW5.WOUND_A});
    float wAng = atan(wa.w - wa.y, wa.z - wa.x);
    float best = 1e9;
    float coll = 0.7 * ${M['dermis.collagen']}(f);
    for (int dm = -1; dm <= 1; dm++) {
      int m = m0 + dm;
      if (m < 0 || m >= ${D.SUB_ROWS}) continue;
      float ang = scar ? wAng + 0.12 * (sd_hash01(uvec3(uint(m), 9u, 0x0a52u)) - 0.5)
        : (sd_hash01(uvec3(uint(m), 3u, 0x0a51u)) < 0.6 ? SD_HALF_PI + (sd_hash01(uvec3(uint(m), 4u, 0x0a51u)) - 0.5) * (SD_PI / 3.0) : sd_hash01(uvec3(uint(m), 4u, 0x0a51u)) * SD_PI);
      vec2 t = vec2(cos(ang), sin(ang));
      vec2 nn = vec2(-t.y, t.x);
      float sp = scar ? ${glf(D.BUNDLE_SPACING * 0.55)} : ${glf(D.BUNDLE_SPACING)};
      float rad = (scar ? ${glf(D.BUNDLE_R * 0.55)} : ${glf(D.BUNDLE_R)}) * 1000.0;
      float ph = sd_hash01(uvec3(uint(m), 5u, 0x0a52u));
      float zc = s.papBot - (float(m) + 0.5) / ${glf(D.SUB_ROWS)} * T;
      float dz = (p.z - zc) * 1000.0;
      if (abs(dz) > rad) continue;
      int q0 = int(floor(dot(p.xy, nn) / sp - ph - 0.5 + 0.5));
      for (int dq = -1; dq <= 1; dq++) {
        int q = q0 + dq;
        float ph2 = sd_hash01(uvec3(uint(m), uint(q), 0x0a53u));
        int p0 = int(floor(dot(p.xy, t) / ${glf(D.BUNDLE_LEN)} - 0.5));
        for (int dp = -1; dp <= 1; dp++) {
          int pp = p0 + dp;
          float u = sd_hash01(uvec3(uint(m * 7919 + q), uint(pp), 0x0a54u));
          if (u > 0.95 || u / 0.95 >= coll) continue;
          float tc = (float(pp) + 0.5 + 0.4 * (ph2 - 0.5)) * ${glf(D.BUNDLE_LEN)};
          float half_ = ${glf(D.BUNDLE_LEN)} * (0.42 + 0.1 * sd_hash01(uvec3(uint(pp), uint(q), uint(m))));
          float tt = dot(p.xy, t) - tc;
          if (abs(tt) > half_) continue;
          float phase = sd_hash01(uvec3(uint(q), uint(pp), 0x0a55u)) * 6.28;
          float w = ${glf(0.08 * D.CRIMP)} * sin(tt / ${glf(D.CRIMP)} * 6.28318 + phase);
          float dn = (dot(p.xy, nn) - (float(q) + ph + 0.5) * sp - w) * 1000.0;
          best = min(best, length(vec2(dn, dz)) - rad);
        }
      }
    }
    if (best < 1.0) {
      // bundle: silky white, fibrillar striation along the bundle, a soft darker rim
      float cov = 1.0 - smoothstep(-aa, aa, best);
      float rim = smoothstep(-2.5, 0.0, best);
      acc = sdm_over(acc, (he ? ${glHe('collagen')} : ${gl('collagenBundle')}) * (1.0 - 0.12 * rim), 0.85 * cov);
    }
  }

  // ---------------- dermis: infiltrate, elastosis ----------------
  if (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) {
    float depth = s.zTop - p.z;
    float ip = min(1.0, ${M['@infiltrateSum']}(f));
    if (ip > 0.0 && depth < ${glf(PATH.INFIL_MAX_DEPTH_MM)}) {
      float A = ${glf(PATH.INFIL_A)};
      int i0 = int(floor(p.x / A - 0.5));
      int j0 = int(floor(p.y / A - 0.5));
      int k0 = int(floor(depth / A - 0.5));
      for (int dk = 0; dk <= 1; dk++)
        for (int dj = 0; dj <= 1; dj++)
          for (int di = 0; di <= 1; di++) {
            vec3 c; vec3 u;
            sdm_site3(A, ${glu(PATH_SEEDS.INFIL)}, i0 + di, j0 + dj, k0 + dk, c, u);
            if (u.x >= ip) continue;
            float r = length(vec3(p.xy - c.xy, depth - c.z * A)) * 1000.0;
            acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.8, 0.8 * (1.0 - smoothstep(3.6 - aa, 3.6 + aa, r)));
          }
    }
    float el = ${M['dermis.elastosis']}(f);
    float below = (s.dej - p.z) * 1000.0 - ${M['dermis.grenzUm']}(f); // the grenz zone is spared
    if (el > 0.0 && below > 0.0 && depth < 0.75) {
      vec2 q = vec2(p.x * 0.8 + p.y * 0.6, depth * 2.2) / 0.012;
      float nz = 0.5 + 0.5 * sd_valueNoise2(q, 0x0a11u) * 0.6 + 0.2 * sd_valueNoise2(q * 2.7, 0x0a12u);
      float cov = el * smoothstep(0.42 - 0.2 * el, 0.62, nz) * smoothstep(0.0, 15.0, below);
      acc = sdm_over(acc, he ? ${glHe('elastosis')} : ${gl('solarElastosis')}, 0.8 * cov);
    }
  }

  // ---------------- wound clot: fibrin mesh trapping RBCs and platelets ----------------
  if (texelFetch(uStateTex, ivec2(${ROW5.WOUND_C}, 5), 0).y > 0.5 && ${M['wound.clot']}(f) > 0.0) {
    if (sd_woundFill(p, f) == SD_FILL_CLOT) {
      vec3 q = p * 1000.0 / 9.0; // RBC lattice ~9 um
      vec3 cl = floor(q);
      vec3 cc = cl + 0.5 + (vec3(sdm_h01(cl, 41u), sdm_h01(cl, 42u), sdm_h01(cl, 43u)) - 0.5) * 0.4;
      vec3 e = (q - cc) * 9.0;
      float rbc = sdm_h01(cl, 44u) < 0.55 ? 1.0 - smoothstep(3.6, 3.9, length(vec2(length(e.xy), e.z * 3.5))) : 0.0;
      float fib = 1.0 - smoothstep(0.0, 0.12, abs(sd_valueNoise2(p.xz * 1000.0 / 6.0, 0x0a13u)));
      acc = sdm_over(acc, he ? ${glHe('cytoplasm')} : ${gl('fibrinBase')}, 0.45 * fib);
      acc = sdm_over(acc, he ? ${glHe('rbc')} : ${gl('rbc')}, ${glf(alphaOf('rbc'))} * rbc);
    }
  }
  return acc;
}

// optional: membranes and nuclei of a mosaic result in the active palette (premultiplied)
vec4 sdm_mosaicShade(vec4 m, int layer) {
  vec4 acc = vec4(0.0);
  if (m.w < 0.0) return acc;
  bool he = uPalette == 1;
  float aa = sdm_aaUm(uMmPerPx);
  int kind = int(m.w + 0.5);
  float mem = 1.0 - smoothstep(0.35, 0.35 + 2.0 * aa, m.y);
  vec3 memCol = he ? ${glHe('nuclei')} * 0.6 + ${glHe('cytoplasm')} * 0.4 : (layer == SD_LAYER_SC ? ${gl('serousCrust')} * 0.8 : ${gl('cellNucleus')} * 0.75);
  if (kind == SDM_CELL_ADIPOCYTE) memCol = he ? ${glHe('cytoplasm')} : ${gl('septumFascia')};
  acc = sdm_over(acc, memCol, (layer == SD_LAYER_SC ? 0.55 : 0.4) * mem);
  vec3 nucCol = he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * (kind == SDM_CELL_ATYPICAL || kind == SDM_CELL_SUNBURN ? 0.55 : 0.85);
  acc = sdm_over(acc, nucCol, (he ? 0.9 : 0.6) * m.z);
  return acc;
}
`
