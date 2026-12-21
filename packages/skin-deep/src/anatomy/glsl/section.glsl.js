// src/anatomy/glsl/section.glsl.js — WP2. SECTION_GLSL (prefix sda_): the analytic true cross-section of the block
// (SPEC §1.3, §5.7, render-tech §3.2). Given a world point on a cut face (side faces, bottom, microtome cap, wound
// walls) it returns the tissue colour there: layer bands from sd_layers (SC / SG / SS / SB / papillary / reticular /
// SAT / superficial fascia / DAT / deep fascia / muscle / film / crust / blister), the basement membrane by the
// min-coverage rule, rete and papillae (they are in sd_layers), structure cross-sections from the capsule grid,
// analytic capillary loops, fat lobules + septa (3D Voronoi of layout seeds), muscle fibres along x, deep-fascia
// sublayers, wound fill classes, tumour envelopes, then WP4's sdm_cellMosaic / sdm_pathology overlays. Living and
// H&E palettes switch on uPalette with no recompile. Requires STRUCTURES_GLSL and the WP4 chunks before it.
//
// #define SDA_SECTION_LITE (surface wound walls) drops capsules, loops, fat Voronoi and the WP4 overlays.

import { val } from '../../data/anatomy.js'
import { ROW5, PACK_INDEX, slotTexel, MASK_TEXEL, META_TEXEL } from '../../core/pack.js'
import { ZONE_MASK } from '../../core/contract.js'
import { glf } from '../../core/glsl/hash.glsl.js'

const DEG = Math.PI / 180
const fascia = val('deepFasciaSublayerAnglesDeg')
const satLob = val('satLobuleSeeds')
const datLob = val('datLobuleSeeds')
const datL = val('datLobuleMm')

// zone-row texel/channel of a PACK path (per-zone, unblended reads for the tumour envelope)
const texCh = (path) => {
  const i = PACK_INDEX[path]
  return { texel: slotTexel(Math.floor(i / 4)), ch: 'xyzw'[i % 4] }
}
const TK = texCh('tumour.kind')
const TR = texCh('tumour.radiusMm')
const TD = texCh('tumour.depthMm')
const TN = texCh('tumour.nests')
const TX = texCh('tumour.exoUm')
const TU = texCh('tumour.ulcer')
const TM = texCh('tumour.maturation')
const TP = texCh('tumour.pearls')

/** Number of fat-lobule seeds in uSdaFatTex (SAT first, then DAT). */
export const FAT_SEEDS = satLob + datLob

export const SECTION_GLSL = /* glsl */ `
// ---- skin-deep section shader (anatomy/glsl/section.glsl.js, WP2) ----
#define SDA_SAT_SEEDS ${satLob}
#define SDA_DAT_SEEDS ${datLob}
#define SDA_SAT_ZSCALE ${glf(1 / 1.4)}
#define SDA_DAT_ZSCALE ${glf(datL[0] / datL[1])}
#define SDA_SAT_SEPTUM_MM ${glf(val('satSeptumUm') / 1000)}
#define SDA_DAT_SEPTUM_MM ${glf(val('datSeptumUm') / 1000)}
#define SDA_MUSCLE_FIBRE_MM ${glf(val('muscleFibreUm') / 1000)}
#define SDA_MUSCLE_FASCICLE_MM ${glf(val('muscleFascicleMm'))}
#define SDA_BM_HALF_MM ${glf(val('basementMembraneUm') / 2000)}
#define SDA_COLLAGEN_MM ${glf(val('collagenBundleReticularUm') / 1000)}
#define SDA_SARCOMERE_MM 0.0025
const vec3 SDA_FASCIA_DIR0 = vec3(${glf(Math.cos(fascia[0] * DEG))}, ${glf(Math.sin(fascia[0] * DEG))}, 0.0);
const vec3 SDA_FASCIA_DIR1 = vec3(${glf(Math.cos(fascia[1] * DEG))}, ${glf(Math.sin(fascia[1] * DEG))}, 0.0);
const vec3 SDA_FASCIA_DIR2 = vec3(${glf(Math.cos(fascia[2] * DEG))}, ${glf(Math.sin(fascia[2] * DEG))}, 0.0);

#ifndef SDA_SECTION_LITE
uniform highp sampler2D uSdaFatTex; // (x, y, z at the live hypodermis, 0 SAT | 1 DAT) per lobule seed
#endif

struct SdaSec { vec3 col; float rough; float keep; int layer; };

// ---- small helpers -------------------------------------------------------------------------------------
float sda_hashv(vec3 p, uint salt) { return sd_hash01(uvec3(floatBitsToUint(p.x), floatBitsToUint(p.y), floatBitsToUint(p.z) ^ salt)); }
// 2D jittered-grid Voronoi: (F1, F2 - F1, cell hash)
vec3 sda_voronoi2(vec2 q, uint salt) {
  vec2 c0 = floor(q);
  float d1 = 1e9;
  float d2 = 1e9;
  float hh = 0.0;
  for (int j = -1; j <= 1; j++)
    for (int i = -1; i <= 1; i++) {
      vec2 c = c0 + vec2(float(i), float(j));
      uvec3 hv = sd_pcg3d(uvec3(uint(int(c.x)), uint(int(c.y)), SD_GLOBAL_SEED ^ salt));
      vec2 o = c + 0.15 + 0.7 * vec2(float(hv.x >> 8u), float(hv.y >> 8u)) / 16777216.0;
      float d = length(o - q);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        hh = float(hv.z >> 8u) / 16777216.0;
      } else if (d < d2) d2 = d;
    }
  return vec3(d1, d2 - d1, hh);
}

// ---- fat lobules (3D Voronoi in the anisotropic SAT / DAT metric) ----------------------------------------
#ifndef SDA_SECTION_LITE
// returns (distance to the nearest septum mm, lobule hash, 0)
vec3 sda_fat(vec3 p, bool dat) {
  int i0 = dat ? SDA_SAT_SEEDS : 0;
  int n = dat ? SDA_DAT_SEEDS : SDA_SAT_SEEDS;
  float zs = dat ? SDA_DAT_ZSCALE : SDA_SAT_ZSCALE;
  vec3 q = vec3(p.xy, p.z * zs);
  float b1 = 1e9;
  float b2 = 1e9;
  vec3 s1 = vec3(0.0);
  vec3 s2 = vec3(0.0);
  int k1 = 0;
  for (int i = 0; i < ${FAT_SEEDS}; i++) {
    if (i >= n) break;
    vec4 t = texelFetch(uSdaFatTex, ivec2(i0 + i, 0), 0);
    vec3 sq = vec3(t.xy, t.z * zs);
    vec3 d = sq - q;
    float d2 = dot(d, d);
    if (d2 < b1) {
      b2 = b1;
      s2 = s1;
      b1 = d2;
      s1 = sq;
      k1 = i;
    } else if (d2 < b2) {
      b2 = d2;
      s2 = sq;
    }
  }
  vec3 nq = 2.0 * (s2 - s1);
  float c = dot(s2, s2) - dot(s1, s1);
  vec3 nr = vec3(nq.xy, nq.z * zs); // bisector plane in real coordinates
  float dist = abs(dot(nr, p) - c) / max(length(nr), 1e-6);
  return vec3(dist, fract(float(k1) * 0.61803 + (dat ? 0.37 : 0.11)), 0.0);
}
#endif

// ---- deep fascia: three crossed collagen sublayers (§2.7 deepFasciaSublayerAnglesDeg) ----------------------
vec3 sda_deepFascia(vec3 p, LayerStack s, float px) {
  float t = (s.datBot - p.z) / max(1e-6, s.datBot - s.dfBot); // 0 top .. 1 bottom
  int sub = int(min(2.0, floor(t * 3.0)));
  vec3 dir = sub == 0 ? SDA_FASCIA_DIR0 : (sub == 1 ? SDA_FASCIA_DIR1 : SDA_FASCIA_DIR2);
  vec2 perp = vec2(-dir.y, dir.x);
  float w = dot(p.xy, perp) / SDA_COLLAGEN_MM + 0.6 * sd_valueNoise2(vec2(dot(p.xy, dir.xy) / 0.4, p.z / 0.05), 0xA201u);
  float bundles = 0.5 + 0.5 * cos(w * 3.14159);
  float vis = 1.0 - smoothstep(0.3, 1.0, px / SDA_COLLAGEN_MM);
  float gap = sda_line(fract(t * 3.0 + 0.5) - 0.5, 0.015, px * 3.0 / max(1e-6, s.datBot - s.dfBot)); // loose layers between
  vec3 c = sda_pal(SDA_L_DEEP_FASCIA, SDA_H_COLLAGEN * 0.92);
  c *= 1.0 - 0.05 * vis * bundles;
  return mix(c, sda_pal(SDA_L_SEPTUM_FASCIA * 0.93, SDA_H_COLLAGEN), 0.5 * gap);
}

// ---- skeletal muscle: fibres along x (§1.4), fascicles, striation at high zoom ------------------------------
vec3 sda_muscle(vec3 p, float px, out float rough) {
  vec3 fib = sda_voronoi2(p.yz / SDA_MUSCLE_FIBRE_MM, 0xA301u);
  vec3 fas = sda_voronoi2(p.yz / SDA_MUSCLE_FASCICLE_MM, 0xA302u);
  float endo = 1.0 - smoothstep(0.0, max(0.04, px / SDA_MUSCLE_FIBRE_MM), fib.y);
  float peri = 1.0 - smoothstep(0.0, max(0.012, 1.2 * px / SDA_MUSCLE_FASCICLE_MM), fas.y);
  vec3 c = sda_pal(SDA_L_MUSCLE, SDA_H_MUSCLE) * (0.9 + 0.2 * fib.z);
  float stri = 0.5 + 0.5 * cos(p.x / SDA_SARCOMERE_MM * 6.2831853);
  c *= 1.0 - 0.12 * stri * (1.0 - smoothstep(0.25, 0.6, px / SDA_SARCOMERE_MM));
  c = mix(c, c * 0.8, 0.5 * endo);
  c = mix(c, sda_pal(mix(SDA_L_SEPTUM_FASCIA, SDA_L_MUSCLE, 0.55), SDA_H_COLLAGEN), 0.3 * peri);
  rough = 0.5;
  return c;
}

// ---- intraepidermal vesicles of the surface (§4.2.2): same hash grid as the surface shading ----------------
// sda_vesicle (structures) gives (rho, height factor); here a lens inside the spinous layer

// ---- organic texture noise: two octaves of value noise on a rotated lattice (design helper). Plain value noise on
// the axis-aligned lattice, thresholded, sections into rectangles on the block faces; rotating the lattice off the
// face axes and adding an octave gives rounded, irregular nests and pigment blotches. Stretched to ~[0, 1].
const mat3 SDA_ROT = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float sda_fbmR(vec3 p, uint salt) {
  vec3 q = SDA_ROT * p;
  float n = 0.62 * sda_vnoise3(q, salt);
  n += 0.38 * sda_vnoise3(SDA_ROT * q * 2.03 + 17.3, salt ^ 0x5BD1u);
  return clamp(0.5 + (n - 0.5) * 1.9, 0.0, 1.0);
}

// ---- tumour envelope from the zone rows (§5.4 tumour.* centred on the zone's mask centre) -------------------
// returns coverage (0..1) and the colour of the tumour tissue at p
float sda_tumour(vec3 p, LayerStack s, float px, out vec3 col) {
  col = vec3(0.0);
  float best = 0.0;
  for (int z = 1; z < 5; z++) {
    vec4 meta = sd_stateTexel(z, ${META_TEXEL});
    if (meta.z < 0.5) continue;
    float kind = sd_stateTexel(z, ${TK.texel}).${TK.ch};
    if (kind < 0.5) continue;
    vec4 m0 = sd_stateTexel(z, ${MASK_TEXEL});
    int mk = int(m0.x + 0.5);
    if (mk != ${ZONE_MASK.disc} && mk != ${ZONE_MASK.blob}) continue;
    float rad = sd_stateTexel(z, ${TR.texel}).${TR.ch};
    float depth = sd_stateTexel(z, ${TD.texel}).${TD.ch};
    float nests = sd_stateTexel(z, ${TN.texel}).${TN.ch};
    float exo = sd_stateTexel(z, ${TX.texel}).${TX.ch} / 1000.0;
    float ulcer = sd_stateTexel(z, ${TU.texel}).${TU.ch};
    float matur = sd_stateTexel(z, ${TM.texel}).${TM.ch};
    float pearls = sd_stateTexel(z, ${TP.texel}).${TP.ch};
    if (rad <= 0.0) continue;
    float rho = length(p.xy - m0.yz) / rad;
    if (rho >= 1.0) continue;
    int k = int(kind + 0.5); // 1 ak, 2 scc, 3 naevus-j, 4 naevus-c, 5 naevus-d, 6 melanoma
    // vertical extent: from the granular-layer top (scBot) to the deepest cell (engine rule §4.2.6:
    // 0.018 + depthMm - exoUm/1000 below the baseline plane, reached at the lesion centre); in situ lesions stay at
    // the junction
    float lens = sqrt(max(0.0, 1.0 - rho * rho));
    // SCC depth is measured from the granular layer of the adjacent normal epidermis (Brantsch 2008, §4.2.5): its
    // exophytic part does not count; melanoma Breslow from the granular layer over the lesion (§4.2.6)
    float zDeep = -(0.018 + depth - (k == 2 ? 0.0 : exo)) * mix(0.35, 1.0, lens);
    float inV = 0.0;
    vec3 c = vec3(0.0);
    // nests: rounded clusters ~0.09 mm (rotated two-octave noise, so a face never sections them into rectangles);
    // low-pass: where a pixel approaches the nest scale the pattern fades to its mean coverage (no aliasing)
    float nz = sda_fbmR(p / 0.09, 0xA401u + uint(z));
    float lp = smoothstep(0.25, 0.8, px / 0.09);
    float aa = max(0.03, px / 0.09);
    if (k == 1) {
      // actinic keratosis: atypical lower epidermis only (drawn by the atypia tint); nothing extra here
      continue;
    } else if (k == 2) {
      // SCC: nests and tongues of keratinising squamous cells below the breached membrane, keratin pearls
      if (p.z < s.dej && p.z > zDeep) {
        // nests and tongues 0.1-0.5 mm (design scale 0.15 mm)
        float nzS = sda_fbmR(p / 0.15, 0xA404u + uint(z));
        float lpS = smoothstep(0.25, 0.8, px / 0.15);
        float aaS = max(0.03, px / 0.15);
        float th = 0.62 - 0.22 * nests;
        inV = mix(smoothstep(th - aaS, th + aaS, nzS), 0.45 + 0.2 * nests, lpS);
        vec3 sq = sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_PSORIASIS_PLAQUE, 0.25), SDA_H_CYTOPLASM * 1.05);
        float r = sda_fbmR(p / 0.03, 0xA402u);
        float pearl = pearls * smoothstep(0.8, 0.86, r) * (0.5 + 0.5 * cos(r * 90.0)) * (1.0 - lp);
        c = mix(sq, sda_pal(SDA_L_AK_SCALE, SDA_H_STRATUMCORNEUM), pearl);
      }
    } else if (k >= 3 && k <= 5) {
      // naevus: nests at the junction (j), in epidermis + dermis (c), dermal only (d); cells smaller and paler deeper
      float zNaevTop = k == 5 ? s.dermTop : s.sbTop + 0.01;
      float zNaevBot = k == 3 ? s.dej - 0.03 : min(s.dej - 0.03, zDeep);
      if (p.z < zNaevTop && p.z > zNaevBot) {
        // naevus nests: discrete rounded clusters of a few to ~20 cells (~0.06 mm, design) with stroma between them
        float nzN = sda_fbmR(p / 0.06, 0xA405u + uint(z));
        float lpN = smoothstep(0.25, 0.8, px / 0.06);
        float aaN = max(0.03, px / 0.06);
        float th = 0.66 - 0.14 * nests;
        float nest = mix(smoothstep(th - aaN, th + aaN, nzN), 0.2 + 0.2 * nests, lpN);
        float dz = clamp((s.dej - p.z) / max(0.05, depth), 0.0, 1.0);
        inV = nest * mix(1.0, 0.55, matur * dz);
        c = sda_pal(mix(SDA_L_NAEVUS, SDA_L_PAPILLARY_DERMIS, 0.55 * matur * dz), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.45));
      }
    } else {
      // melanoma: junctional nests and single cells along the basal layer (pagetoid cells above are WP4 cells), then
      // the invasive (vertical growth) component in the centre of the lesion down to the Breslow depth; a thin
      // invasion is nests and single cells in the papillary / upper reticular dermis, a tumorigenic one (from ~1 mm,
      // design) a solid expansile nodule. Pigment variegated tan / dark brown / black / blue-grey / pink (§2.11).
      float rN = 0.6; // design: radius share of the invasive component; the periphery is the in situ radial phase
      float inv = depth > 0.0 ? sqrt(max(0.0, 1.0 - (rho / rN) * (rho / rN))) : 0.0;
      float zm = inv > 0.0 ? min(s.dej - 0.012, -(0.018 + depth - exo) * mix(0.3, 1.0, inv)) : s.dej - 0.012;
      if (p.z < s.scBot && p.z > zm) {
        bool epi = p.z > s.dej;
        float sol = smoothstep(0.7, 1.4, depth);
        float nest = mix(smoothstep(0.55 - aa, 0.55 + aa, nz), 0.42, lp);
        // in the epidermis: nests hugging the basal layer, sparse higher up
        float epiCov = nest * mix(0.35, 0.95, 1.0 - smoothstep(0.0, 0.03, p.z - s.dej));
        // thin invasion: nests and single cells, thinning out with depth (a few cells reach the deepest level)
        float fz = clamp((s.dej - p.z) / max(1e-4, s.dej - zm), 0.0, 1.0);
        float sparse = mix(smoothstep(0.62 - aa, 0.62 + aa, nz), 0.3, lp) * (1.0 - 0.6 * fz) * (1.0 - smoothstep(0.85, 1.0, fz));
        float dermCov = mix(sparse, 0.9 + 0.1 * nest, sol);
        inV = epi ? epiCov : dermCov;
        // a cut face shows the pigment itself: tan / dark-brown / black with pink amelanotic areas. The blue-grey of
        // §2.11 is the clinical (Tyndall) colour of deep melanin seen THROUGH the skin, drawn on the surface only.
        float v = mix(sda_fbmR(p / 0.5, 0xA403u), 0.45, smoothstep(0.25, 0.8, px / 0.5));
        float bw = max(0.08, px / 0.5);
        vec3 a = mix(SDA_L_MELANOMA_0, SDA_L_MELANOMA_1, smoothstep(0.35 - bw, 0.35 + bw, v));
        a = mix(a, SDA_L_MELANOMA_2, 0.7 * smoothstep(0.62 - bw, 0.62 + bw, v));
        a = mix(a, SDA_L_MELANOMA_4, smoothstep(0.86 - bw, 0.86 + bw, v));
        c = sda_pal(a, mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.5));
      }
    }
    // ulcer: the epidermis over the nodule is lost and replaced by crust / serum
    if (ulcer > 0.5 && rho < 0.6 * ulcer && p.z > s.dej) {
      inV = 1.0;
      c = sda_pal(mix(SDA_L_CLOT_FRESH, SDA_L_SEROUS_CRUST, 0.4), SDA_H_RBC);
    }
    float a = inV * (1.0 - smoothstep(0.9, 1.0, rho));
    if (a > best) {
      best = a;
      col = c;
    }
  }
  return best;
}

// ---- capsule structure cross-section colours (WP2 + WP3 kinds) ------------------------------------------------
vec3 sda_kindColour(int kind, float rn, float idh, vec3 p, vec3 axis, vec3 bg, float px, out float rough) {
  rough = 0.5;
  bool he = uPalette == 1;
  if (kind == SDA_K_ARTERIOLE || kind == SDA_K_VERTICAL_ARTERIOLE) {
    // thick muscular wall, lumen with blood
    return rn < 0.55 ? sda_pal(SDA_L_ARTERIOLE, SDA_H_RBC) : sda_pal(mix(SDA_L_ARTERIOLE, SDA_L_PAPILLARY_DERMIS, 0.5), SDA_H_COLLAGEN * 0.85);
  }
  if (kind == SDA_K_VENULE || kind == SDA_K_VERTICAL_VENULE || kind == SDA_K_VEIN) {
    float lum = kind == SDA_K_VEIN ? 0.88 : 0.78;
    rough = 0.35;
    return rn < lum ? sda_pal(SDA_L_VENULE, SDA_H_RBC * 0.9) : sda_pal(mix(SDA_L_VENULE, SDA_L_RETICULAR_DERMIS, 0.55), SDA_H_COLLAGEN * 0.88);
  }
  if (kind == SDA_K_CAPILLARY || kind == SDA_K_BASKET) {
    return rn < 0.55 ? sda_pal(SDA_L_CAPILLARY, SDA_H_RBC) : sda_pal(mix(SDA_L_CAPILLARY, SDA_L_PAPILLARY_DERMIS, 0.55), SDA_H_COLLAGEN * 0.85);
  }
  if (kind == SDA_K_LYMPH_INITIAL || kind == SDA_K_LYMPH_COLLECTOR) {
    // thin-walled, nearly clear lymph (alpha 0.35)
    float wall = smoothstep(0.86, 0.94, rn);
    vec3 lumen = mix(bg, sda_pal(SDA_L_LYMPHATIC, SDA_H_SERUM), 0.35 + (he ? 0.3 : 0.0));
    rough = 0.3;
    return mix(lumen, sda_pal(mix(SDA_L_LYMPHATIC, SDA_L_SEPTUM_FASCIA, 0.5), SDA_H_COLLAGEN), wall);
  }
  if (kind == SDA_K_NERVE_FASCICLE || kind == SDA_K_CUTANEOUS_NERVE) {
    // perineurium ring and axon speckle
    float peri = smoothstep(0.86, 0.93, rn);
    vec3 v = sda_voronoi2((p.xy + p.yz) / 0.006, 0xA501u);
    float ax = (1.0 - smoothstep(0.05, 0.25, v.x)) * (1.0 - smoothstep(0.4, 1.0, px / 0.006));
    vec3 c = sda_pal(SDA_L_NERVE, mix(SDA_H_CYTOPLASM, SDA_H_FAT, 0.45));
    c *= 1.0 - 0.06 * ax;
    if (kind == SDA_K_CUTANEOUS_NERVE) {
      vec3 fas = sda_voronoi2((p.yz + p.xz) / 0.1, 0xA502u);
      c = mix(c, sda_pal(SDA_L_SEPTUM_FASCIA * 0.95, SDA_H_COLLAGEN), 0.7 * (1.0 - smoothstep(0.0, 0.06, fas.y)));
    }
    return mix(c, sda_pal(SDA_L_SEPTUM_FASCIA * 0.92, SDA_H_COLLAGEN), peri);
  }
  if (kind == SDA_K_ECCRINE_COIL) {
    // secretory tubule: clear and dark cells around a small lumen, myoepithelium at the rim
    if (rn < 0.33) return mix(sda_pal(SDA_L_SWEAT_COIL, SDA_H_CYTOPLASM), sda_pal(SDA_L_INTERSTITIAL_FLUID, vec3(1.0)), 0.55);
    float cells = sda_voronoi2((p.xy + p.yz) / 0.012, 0xA503u).z;
    vec3 c = sda_pal(SDA_L_SWEAT_COIL, SDA_H_CYTOPLASM) * (cells < 0.5 ? 1.0 : 0.9);
    return mix(c, c * 0.8, smoothstep(0.9, 0.97, rn));
  }
  if (kind == SDA_K_ECCRINE_DUCT) {
    // two layers of cuboidal cells around the lumen (12 um)
    if (rn < 0.34) return mix(sda_pal(SDA_L_SWEAT_COIL, SDA_H_CYTOPLASM), sda_pal(SDA_L_INTERSTITIAL_FLUID, vec3(1.0)), 0.5);
    return rn < 0.67 ? sda_pal(SDA_L_SWEAT_COIL * 0.88, mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.25)) : sda_pal(SDA_L_SWEAT_COIL, SDA_H_CYTOPLASM);
  }
  if (kind == SDA_K_ACROSYRINGIUM) return mix(bg, sda_pal(SDA_L_INTERSTITIAL_FLUID, vec3(1.0)), 0.55);
  if (kind == SDA_K_TOUCH_DOME) return mix(bg, bg * 1.04, 0.6);
  if (kind == SDA_K_RUFFINI) {
    float wall = smoothstep(0.82, 0.9, rn);
    float fib = 0.5 + 0.5 * cos(dot(p, vec3(axis.y, -axis.x, 0.7)) / 0.004);
    vec3 c = mix(sda_pal(SDA_L_NERVE, SDA_H_CYTOPLASM), sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN), 0.4 + 0.2 * fib);
    return mix(c, sda_pal(SDA_L_SEPTUM_FASCIA * 0.9, SDA_H_COLLAGEN * 0.9), wall);
  }
  if (kind == SDA_K_PACINIAN) {
    // concentric lamellae around an inner core with the nerve terminal
    if (rn < 0.12) return sda_pal(SDA_L_NERVE, SDA_H_CYTOPLASM);
    float lam = sda_line(fract(rn * 14.0) - 0.5, 0.12, px * 14.0 / 0.25);
    return mix(sda_pal(mix(SDA_L_INTERSTITIAL_FLUID, SDA_L_SEPTUM_FASCIA, 0.6), SDA_H_SERUM), sda_pal(SDA_L_SEPTUM_FASCIA * 0.9, SDA_H_COLLAGEN), lam);
  }
  // ---- WP3 pilosebaceous kinds ----
  if (kind == SDA_K_HAIR_SHAFT) {
    rough = 0.35;
    return rn > 0.85 ? sda_pal(SDA_L_HAIR_MID * 1.08, SDA_H_STRATUMCORNEUM) : sda_pal(SDA_L_HAIR_MID, mix(SDA_H_STRATUMCORNEUM, SDA_H_NUCLEI, 0.15));
  }
  if (kind == SDA_K_FOLLICLE || kind == SDA_K_ISTHMUS || kind == SDA_K_BULGE || kind == SDA_K_CATAGEN_CORD) {
    // outer root sheath (pale, glycogen-rich) inside the connective-tissue sheath
    vec3 ors = sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_CELL_CYTOPLASM, 0.35), mix(SDA_H_CYTOPLASM, SDA_H_FAT, 0.35));
    return mix(ors, sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN), smoothstep(0.88, 0.94, rn));
  }
  if (kind == SDA_K_INFUNDIBULUM) {
    if (rn < 0.4) return sda_pal(mix(SDA_L_STRATUM_CORNEUM, SDA_L_SEBUM, 0.4), SDA_H_STRATUMCORNEUM);
    return sda_pal(SDA_L_VIABLE_EPIDERMIS, SDA_H_CYTOPLASM);
  }
  if (kind == SDA_K_BULB) {
    // matrix with the pigmented cap (anagen)
    return rn < 0.75 ? sda_pal(SDA_L_HAIR_BULB, mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.55)) : sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_CELL_CYTOPLASM, 0.3), SDA_H_CYTOPLASM);
  }
  if (kind == SDA_K_HAIR_PAPILLA) return sda_pal(SDA_L_HAIR_PAPILLA, mix(SDA_H_COLLAGEN, SDA_H_NUCLEI, 0.2));
  if (kind == SDA_K_CLUB) return sda_pal(SDA_L_HAIR_CLUB, SDA_H_STRATUMCORNEUM);
  if (kind == SDA_K_SEBACEOUS) {
    float lob = sda_voronoi2((p.xy + p.yz) / 0.015, 0xA504u).y;
    vec3 c = sda_pal(SDA_L_SEBACEOUS_GLAND, mix(SDA_H_FAT, SDA_H_CYTOPLASM, 0.4));
    return mix(c, c * 0.9, 1.0 - smoothstep(0.0, 0.08, lob));
  }
  if (kind == SDA_K_SEBACEOUS_DUCT) return sda_pal(SDA_L_SEBUM, SDA_H_STRATUMCORNEUM);
  if (kind == SDA_K_APM) {
    float st = 0.5 + 0.5 * cos(dot(p, cross(axis, vec3(0.0, 0.0, 1.0))) / 0.004);
    return sda_pal(SDA_L_ARRECTOR_PILI, SDA_H_MUSCLE * 1.05) * (0.95 + 0.05 * st);
  }
  if (kind == SDA_K_PALISADE) return sda_pal(SDA_L_NERVE, SDA_H_CYTOPLASM);
  return bg;
}

// ---- layer colours ------------------------------------------------------------------------------------------
vec3 sda_layerColour(int layer, vec3 p, LayerStack s, ZoneF f, float px, out float rough) {
  rough = 0.7;
  bool he = uPalette == 1;
  if (layer == SD_LAYER_FILM) {
    rough = 0.2;
    return sda_pal(sda_filmColour(f), mix(SDA_H_FAT, SDA_H_STRATUMCORNEUM, 0.3));
  }
  if (layer == SD_LAYER_SC) {
    // compact 16-layer stratum corneum; the part above scBot + thickness is scale / pustule roof (elevation)
    float scaleTop = s.scBot + ZF_SC_THICKNESS_UM(f) / 1000.0;
    vec3 c = sda_pal(mix(SDA_L_STRATUM_CORNEUM, SDA_L_STRATUM_CORNEUM_DRY, clamp(ZF_SURFACE_SCALE(f) + ZF_SC_FLAKES(f), 0.0, 1.0)), SDA_H_STRATUMCORNEUM);
    float pitch = ZF_SC_THICKNESS_UM(f) / max(1.0, ZF_SC_LAYERS(f)) / 1000.0;
    // corneocyte lamellae (1.1 um pitch); fade to their mean before a pixel reaches half a pitch (moire otherwise)
    float lam = sda_line(fract((s.zTop - p.z) / pitch) - 0.5, 0.1, px / pitch) * (1.0 - smoothstep(0.25, 0.5, px / pitch));
    c *= 1.0 - 0.07 * lam;
    // parakeratosis: retained nuclei in the stratum corneum
    float pk = ZF_SC_PARAKERATOSIS(f);
    if (pk > 0.0) {
      vec3 v = sda_voronoi2(vec2(p.x + p.y, (s.zTop - p.z) * 4.0) / 0.012, 0xA601u);
      float nuc = (1.0 - smoothstep(0.08, 0.16, v.x)) * step(v.z, pk);
      c = mix(c, sda_pal(SDA_L_CELL_NUCLEUS * 0.8, SDA_H_NUCLEI), 0.7 * nuc);
    }
    if (p.z > scaleTop + 1e-6) {
      float halo = ZF_FOLLICLE_HALO(f);
      vec3 extra = halo > 0.0 ? sda_pal(SDA_L_PUS, mix(SDA_H_NUCLEI, SDA_H_CYTOPLASM, 0.4)) : sda_scaleColour(f);
      float air = int(ZF_SURFACE_SCALE_KIND(f) + 0.5) == 1 ? sda_line(fract((p.z - scaleTop) / 0.006) - 0.5, 0.12, px / 0.006) : 0.0;
      c = mix(extra, extra * 0.86, air);
      rough = 0.85;
    }
    return c;
  }
  if (layer == SD_LAYER_BLISTER) {
    rough = 0.15;
    return sda_pal(mix(SDA_L_SERUM, SDA_L_INTERSTITIAL_FLUID, 0.25), SDA_H_SERUM);
  }
  if (layer == SD_LAYER_SG || layer == SD_LAYER_SS || layer == SD_LAYER_SB) {
    vec3 viable = sda_pal(SDA_L_VIABLE_EPIDERMIS, SDA_H_CYTOPLASM);
    vec3 c = viable;
    if (layer == SD_LAYER_SG) c = sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_STRATUM_CORNEUM, 0.3), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.4));
    // melanin: basal band (lightly tanned baseline = 1), fading upward through the lower spinous rows; ipd darkens
    float mel = ZF_EPI_MELANIN(f);
    float hAbove = max(0.0, p.z - s.dej);
    float m = clamp(0.62 * mel, 0.0, 1.0) * exp(-hAbove / (0.012 + 0.004 * mel));
    vec3 melC = sda_pal(mix(SDA_L_BASAL_MELANIN_BAND, SDA_L_MELANOSOME_EU, 0.35 * ZF_EPI_IPD(f)), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.35));
    c = mix(c, melC, he ? 0.6 * step(p.z, s.sbTop) : m);
    // spongiosis: intercellular fluid makes the spinous layer paler and bluish
    float sp = ZF_EPI_SPONGIOSIS(f);
    if (sp > 0.0) c = mix(c, sda_pal(SDA_L_INTERSTITIAL_FLUID, SDA_H_SERUM), 0.45 * sp);
    // atypia: from the basal layer up (fraction of the viable thickness): crowded, darker, disordered cells
    float at = ZF_EPI_ATYPIA(f);
    if (at > 0.0 && p.z < s.dej + at * (s.scBot - s.dej)) {
      float n = mix(sda_vnoise3(p / 0.01, 0xA602u), 0.5, smoothstep(0.3, 1.0, px / 0.01));
      c = mix(c, sda_pal(mix(SDA_L_CELL_NUCLEUS, SDA_L_BASAL_MELANIN_BAND, 0.3), SDA_H_NUCLEI), 0.25 + 0.2 * n);
    }
    // microvesicles (spongiotic, §4.2.2 48 h): fluid spheres in the spinous layer
    float mv = ZF_EPI_MICROVESICLES_PER_MM2(f);
    float mvr = ZF_EPI_MICROVESICLE_UM(f) / 2000.0;
    if (mv > 0.0 && mvr > 0.0) {
      float cell = 1.0 / sqrt(mv);
      vec2 g = floor(p.xy / cell);
      vec2 c0 = (g + 0.25 + 0.5 * vec2(sd_hash01(uvec3(uint(int(g.x)), uint(int(g.y)), 0xA603u)), sd_hash01(uvec3(uint(int(g.x)), uint(int(g.y)), 0xA604u)))) * cell;
      float zc = mix(s.sbTop, s.sgBot, 0.45);
      float r = min(mvr, 0.45 * (s.sgBot - s.sbTop) + 0.5 * mvr);
      if (length(vec3(p.xy - c0, (p.z - zc) * 1.4)) < r) c = sda_pal(mix(SDA_L_INTERSTITIAL_FLUID, SDA_L_SERUM, 0.3), SDA_H_SERUM);
    }
    // surface vesicles: intraepidermal (never subepidermal, §7.3) fluid lenses under the vesicle domes
    vec2 ves = sda_vesicle(p.xy, f);
    if (ves.y > 0.0 && p.z > s.sbTop && p.z < s.sbTop + ves.y * (s.zTop - s.sbTop)) c = sda_pal(mix(SDA_L_INTERSTITIAL_FLUID, SDA_L_SERUM, 0.3), SDA_H_SERUM);
    rough = 0.55;
    return c;
  }
  if (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) {
    bool pap = layer == SD_LAYER_PAPILLARY;
    vec3 c = pap ? sda_pal(SDA_L_PAPILLARY_DERMIS, mix(SDA_H_COLLAGEN, vec3(1.0), 0.3)) : sda_pal(SDA_L_RETICULAR_DERMIS, SDA_H_COLLAGEN);
    float coll = ZF_DERMIS_COLLAGEN(f);
    if (!pap) {
      // interwoven collagen bundles (basket weave), visible from ~1 px per bundle
      float vis = 1.0 - smoothstep(0.35, 1.2, px / SDA_COLLAGEN_MM);
      vec3 q = p / SDA_COLLAGEN_MM;
      float b1 = sda_vnoise3(vec3(q.x * 0.25, q.y, q.z * 1.2), 0xA701u);
      float b2 = sda_vnoise3(vec3(q.x, q.y * 0.25, q.z * 1.2), 0xA702u);
      float bundle = max(b1, b2);
      c *= 1.0 - vis * (0.07 + 0.08 * (1.0 - min(coll, 1.0))) * smoothstep(0.35, 0.75, bundle);
    }
    // collagen loss (photoageing) pales and opens the dermis; new type III collagen and collapse tint it
    c = mix(c, c * 1.04 + 0.015, 0.4 * max(0.0, 1.0 - coll));
    c = mix(c, sda_pal(SDA_L_PAPILLARY_DERMIS, SDA_H_COLLAGEN * 1.05), 0.25 * clamp(ZF_DERMIS_COLLAGEN_III(f) - 0.12, 0.0, 1.0));
    c = mix(c, c * 0.93, 0.4 * ZF_DERMIS_FIBRO_COLLAPSE(f));
    // solar elastosis: grey-yellow amorphous material in the upper dermis below a spared grenz zone (§4.1.6)
    float el = ZF_DERMIS_ELASTOSIS(f);
    if (el > 0.0) {
      float below = (s.dermTop - p.z) * 1000.0; // um below the papilla surface
      float grenz = ZF_DERMIS_GRENZ_UM(f);
      float span = 150.0 + 450.0 * el;
      float band = smoothstep(grenz, grenz + 20.0, below) * (1.0 - smoothstep(grenz + span, grenz + span + 120.0, below));
      float clump = 0.6 + 0.4 * sda_vnoise3(p / 0.03, 0xA703u);
      c = mix(c, sda_pal(SDA_L_SOLAR_ELASTOSIS, SDA_H_ELASTOSIS), min(1.0, el * 1.1) * band * clump);
    }
    // oedema and plasma leak: paler, watery papillary dermis
    float wet = pap ? 0.4 * ZF_DERMIS_EDEMA(f) + 0.25 * ZF_VESSELS_LEAK(f) : 0.2 * ZF_DERMIS_EDEMA(f);
    if (wet > 0.0) c = mix(c, sda_pal(SDA_L_INTERSTITIAL_FLUID, SDA_H_SERUM), wet);
    // lichenification: vertical collagen streaks in the papillary dermis
    float vs = ZF_DERMIS_VERTICAL_STREAKS(f);
    if (vs > 0.0 && pap) {
      float st = sda_vnoise3(vec3(p.xy / 0.006, p.z / 0.2), 0xA704u);
      c = mix(c, sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN * 0.9), vs * 0.5 * smoothstep(0.55, 0.75, st));
    }
    // scar: parallel (horizontal) dense collagen, paler with maturity
    float scar = ZF_DERMIS_SCAR(f);
    if (scar > 0.0) {
      float st = mix(sda_vnoise3(vec3(p.x / 0.4, p.y / 0.4, p.z / 0.006), 0xA705u), 0.5, smoothstep(0.3, 1.0, px / 0.006));
      vec3 sc = sda_pal(mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE, ZF_WOUND_MATURITY(f)), SDA_H_COLLAGEN * 1.03);
      c = mix(c, sc * (0.95 + 0.08 * st), scar);
    }
    rough = 0.65;
    return c;
  }
  if (layer == SD_LAYER_SAT || layer == SD_LAYER_DAT) {
    rough = 0.42;
#ifdef SDA_SECTION_LITE
    return sda_pal(SDA_L_SUBCUTANEOUS_FAT, SDA_H_FAT);
#else
    bool dat = layer == SD_LAYER_DAT;
    vec3 fv = sda_fat(p, dat);
    vec3 fat = sda_pal(mix(SDA_L_FAT_LO, SDA_L_FAT_HI, fv.y), SDA_H_FAT);
    float sept = sda_line(fv.x, 0.5 * (dat ? SDA_DAT_SEPTUM_MM : SDA_SAT_SEPTUM_MM), px);
    return mix(fat, sda_pal(SDA_L_SEPTUM_FASCIA, SDA_H_COLLAGEN), sept);
#endif
  }
  if (layer == SD_LAYER_SF) {
    rough = 0.35;
    float st = sda_vnoise3(vec3(p.xy / 0.5, p.z / 0.02), 0xA801u);
    return sda_pal(SDA_L_SEPTUM_FASCIA, SDA_H_COLLAGEN * 0.95) * (0.96 + 0.05 * st);
  }
  if (layer == SD_LAYER_DF) {
    rough = 0.3;
    return sda_deepFascia(p, s, px);
  }
  float rm;
  vec3 mc = sda_muscle(p, px, rm);
  rough = rm;
  return mc;
}

// ---- wound fill classes (core/wound.js, LR-2) --------------------------------------------------------------
vec3 sda_woundColour(int fill, vec3 p, ZoneF f, LayerStack s, float px, out float rough) {
  rough = 0.6;
  // texture low-pass: fibrin (10 um) and granulation (40 um) mottling fade to their mean once a pixel approaches the
  // feature size (otherwise the macro view shows salt-and-pepper aliasing)
  float inf = ZF_WOUND_INFECTION(f);
  if (fill == SD_FILL_GRANULATION) {
    float g = mix(sda_vnoise3(p / 0.04, 0xA901u), 0.5, smoothstep(0.3, 1.0, px / 0.04));
    rough = 0.4;
    return mix(sda_pal(SDA_L_GRANULATION, mix(SDA_H_COLLAGEN, SDA_H_NUCLEI, 0.2)) * (0.85 + 0.25 * g), sda_pal(SDA_L_PUS, SDA_H_NUCLEI), 0.5 * inf);
  }
  if (fill == SD_FILL_CLOT) {
    float fib = mix(sda_vnoise3(p / 0.01, 0xA902u), 0.5, smoothstep(0.3, 1.0, px / 0.01));
    rough = 0.3;
    vec3 c = sda_pal(SDA_L_CLOT_FRESH, SDA_H_RBC) * (0.9 + 0.2 * fib);
    c = mix(c, sda_pal(SDA_L_FIBRIN_BASE, SDA_H_COLLAGEN), 0.12 * smoothstep(0.7, 0.8, fib));
    return mix(c, sda_pal(SDA_L_PUS, SDA_H_NUCLEI), 0.6 * inf);
  }
  if (fill == SD_FILL_CRUST) {
    rough = 0.9;
    return sda_crustColour(f);
  }
  if (fill == SD_FILL_DESICCATED) {
    rough = 0.85;
    return sda_pal(mix(SDA_L_SCAB, SDA_L_PAPILLARY_DERMIS, 0.45), SDA_H_COLLAGEN * 0.8);
  }
  if (fill == SD_FILL_EPITHELIUM) return sda_pal(SDA_L_VIABLE_EPIDERMIS, SDA_H_CYTOPLASM);
  if (fill == SD_FILL_SCAR) {
    float st = mix(sda_vnoise3(vec3(p.x / 0.4, p.y / 0.4, p.z / 0.006), 0xA705u), 0.5, smoothstep(0.3, 1.0, px / 0.006));
    return sda_pal(mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE, ZF_WOUND_MATURITY(f)), SDA_H_COLLAGEN * 1.03) * (0.95 + 0.08 * st);
  }
  return vec3(0.0);
}

// wound fill class at p with the layer stack already computed: the logic of core sd_woundFill (core/glsl/wound.glsl.js,
// core/wound.js woundFillAt), kept identical, minus its second sd_layers evaluation (shader size and cost)
int sda_woundFillS(vec3 p, ZoneF f, LayerStack s, SdWound w) {
  vec3 cl = sd_woundClosest(p.xy, w);
  ZoneF fPath = sd_sampleZones(cl.xy);
  float u = cl.z;
  float hw0 = sd_woundHalfW(w, fPath, 0.0);
  float dF = sd_woundFloorDepth(w, fPath, u);
  if (dF < 0.0) return SD_FILL_NONE;
  float zTop = s.zTop;
  float floorZ = zTop - dF;
  float granTopZ = zTop - (1.0 - ZF_WOUND_GRANULATION(f)) * sd_cavityDepth(w, fPath);
  bool scar = ZF_WOUND_COLLAGEN(f) > 0.0 && ZF_WOUND_MATURITY(f) >= 0.5;
  float bedZ = scar ? zTop : max(floorZ, min(zTop, granTopZ));
  float clotTopZ = bedZ + (zTop - bedZ) * ZF_WOUND_CLOT(f) * (1.0 - 0.5 * ZF_WOUND_RETRACT(f));
  float crustBotZ = max(floorZ, zTop - (ZF_WOUND_CRUST_UM(f) / 1000.0) * ZF_WOUND_CRUST(f));
  bool dry = int(ZF_WOUND_PLANE(f) + 0.5) == 1;
  float loss = dry ? ZF_WOUND_DEPTH_LOSS_UM(f) / 1000.0 : 0.0;
  float z = p.z;
  if (z > zTop) return SD_FILL_NONE;
  if (z >= crustBotZ && crustBotZ < zTop) return SD_FILL_CRUST;
  if (sd_epithelialCover(p.xy, u, hw0, w, f)) {
    float top = scar ? zTop : (dry ? bedZ - loss : bedZ + SD_EPI_SHEET_MM);
    if (z <= top && z >= top - SD_EPI_SHEET_MM) return SD_FILL_EPITHELIUM;
  }
  if (loss > 0.0 && !scar && z <= bedZ && z >= bedZ - loss) return SD_FILL_DESICCATED;
  if (z >= floorZ) {
    if (scar) return SD_FILL_SCAR;
    if (z <= granTopZ) return SD_FILL_GRANULATION;
    if (z <= clotTopZ) return SD_FILL_CLOT;
    return SD_FILL_CAVITY;
  }
  return SD_FILL_NONE;
}

// ---- the section ------------------------------------------------------------------------------------------
// p: world point on a cut face; px: pixel footprint in mm (computed in uniform control flow by the caller)
SdaSec sda_section(vec3 p, float px) {
  SdaSec o;
  o.col = vec3(0.0);
  o.rough = 0.7;
  o.keep = 1.0;
  o.layer = SD_LAYER_AIR;
  // microtome: keeps coordinate >= pos (SPEC-ERRATA WP1b-2); the cap sits exactly at pos
  vec4 mt = texelFetch(uStateTex, ivec2(${ROW5.MICROTOME}, 5), 0);
  if (mt.z > 0.5 && (mt.x > 0.5 ? p.y : p.x) < mt.y - 2e-5) {
    o.keep = 0.0;
    return o;
  }
  ZoneF f = sd_sampleZones(p.xy);
  LayerStack s = sd_layers(p.xy, f);
  float crust = sda_crustUm(p.xy, f) / 1000.0;
  float top = s.filmTop + crust;
  if (p.z > top) {
    o.keep = 0.0;
    return o;
  }
  if (p.z > s.zTop) {
    // above the skin: a non-wound crust, then the film
    o.layer = p.z > s.zTop + crust ? SD_LAYER_FILM : SD_LAYER_SC;
    o.col = p.z > s.zTop + crust ? sda_pal(sda_filmColour(f), SDA_H_FAT) : sda_crustColour(f);
    o.rough = p.z > s.zTop + crust ? 0.2 : 0.9;
    return o;
  }
  // wound
  SdWound sdaW = sd_wound();
  if (sdaW.present && sd_woundClosest(p.xy, sdaW).z < 0.5 * (sdaW.width + sdaW.gape) + 1e-4) {
    int fill = sda_woundFillS(p, f, s, sdaW);
    if (fill == SD_FILL_CAVITY) {
      o.keep = 0.0;
      return o;
    }
    if (fill != SD_FILL_NONE) {
      o.col = sda_woundColour(fill, p, f, s, px, o.rough);
      o.layer = SD_LAYER_PAPILLARY;
      return o;
    }
  }
  int layer = sd_layerAt(p, s);
  o.layer = layer;
  // anti-aliased interfaces: blend with the layer half a pixel away along z where it differs. One call site in a
  // loop of dynamic length, so the large layer-colour function is compiled once (shader size and compile time)
  int l2 = sd_layerAt(p + vec3(0.0, 0.0, 0.5 * px), s);
  if (l2 == layer) l2 = sd_layerAt(p - vec3(0.0, 0.0, 0.5 * px), s);
  int nl = (l2 != layer && l2 != SD_LAYER_AIR && l2 != SD_LAYER_FILM) ? 2 : 1;
  vec3 c = vec3(0.0);
  float rough = 0.0;
  for (int i = 0; i < 2; i++) {
    if (i >= nl) break;
    float ri;
    vec3 ci = sda_layerColour(i == 0 ? layer : l2, p, s, f, px, ri);
    c += ci / float(nl);
    if (i == 0) rough = ri;
  }
  // basement membrane: 0.1 um, drawn by the min-coverage rule; gaps where bm < 1 (breached)
  float bmLine = sda_line(p.z - s.dej, SDA_BM_HALF_MM, px);
  float bm = ZF_EPI_BM(f);
  if (bm < 1.0) bmLine *= step(1.0 - bm, sda_vnoise3(p / 0.05, 0xAA01u));
  c = mix(c, sda_pal(mix(SDA_L_PAPILLARY_DERMIS, SDA_L_BASAL_MELANIN_BAND, 0.5), SDA_H_COLLAGEN * 0.7), 0.8 * bmLine);
  // tumour envelope
  vec3 tc;
  float ta = sda_tumour(p, s, px, tc);
  c = mix(c, tc, ta);
#ifndef SDA_SECTION_LITE
  float h = sd_hypodermisMm();
  // structures from the capsule grid (vessels, glands, nerves, receptors, follicles), at baseline coordinates. A tumour
  // encases vessels and nerves (they stay visible in its cut); adnexa inside it fade with the tumour coverage
  if (layer != SD_LAYER_AIR && layer != SD_LAYER_FILM) {
    vec3 pb = vec3(p.xy, sda_toBaseZ(p, s));
    float rn, idh;
    vec3 axis;
    float cov;
    int kind = sda_capsuleAt(pb, h, f, px, rn, idh, axis, cov);
    if (kind >= 0) {
      float kr;
      vec3 kc = sda_kindColour(kind, rn, idh, p, axis, c, px, kr);
      // contact shading at the structure rim
      cov *= (sda_isVascular(kind) || kind == SDA_K_NERVE_FASCICLE || kind == SDA_K_CUTANEOUS_NERVE || kind == SDA_K_LYMPH_INITIAL || kind == SDA_K_LYMPH_COLLECTOR) ? 1.0 : 1.0 - ta;
      c = mix(c, kc * (1.0 - 0.08 * smoothstep(0.85, 1.0, rn)), cov);
      rough = mix(rough, kr, cov);
    }
  }
  // analytic capillary loops (86 % of papillae) between the superficial plexus and the papilla tips
  if (layer == SD_LAYER_PAPILLARY || (layer == SD_LAYER_RETICULAR && p.z > s.papBot - 0.04)) {
    vec4 pap = sda_papilla(p.xy);
    if (pap.z > 0.5) {
      float limb;
      float d = sda_loopDist(p, pap, s, f, limb);
      if (d < 0.5 * px) {
        float r = mix(SDA_CAP_ART_R_MM, SDA_CAP_VEN_R_MM, limb) * sda_capDilation(f);
        float rn = clamp(1.0 + d / max(r, 1e-6), 0.0, 1.0);
        float cov = clamp(0.5 - d / max(px, 1e-7), 0.0, 1.0) * min(1.0, 2.0 * r / max(px, 1e-7));
        vec3 lc = sda_pal(mix(SDA_L_CAPILLARY, SDA_L_VENULE, 0.35 * limb), SDA_H_RBC);
        c = mix(c, rn < 0.55 ? lc : sda_pal(mix(SDA_L_CAPILLARY, SDA_L_PAPILLARY_DERMIS, 0.55), SDA_H_COLLAGEN * 0.85), cov);
      }
    }
  }
  // WP4: cell mosaic (exact slice of the 3D cell lattices) and pathology overlays
  if (!(uTier == 0 && uViewH > 0.5)) {
    vec4 mo = sdm_cellMosaic(p, layer, f, px);
    if (mo.w >= 0.0) {
      float edge = sda_line(mo.y / 1000.0, 0.0003, px);
      vec3 mem = sda_pal(c * 0.86, mix(c, SDA_H_NUCLEI, 0.25));
      c = mix(c, mem, 0.6 * edge);
      c = mix(c, sda_pal(SDA_L_CELL_NUCLEUS, SDA_H_NUCLEI), (uPalette == 1 ? 0.85 : 0.4) * mo.z);
    }
  }
  vec4 pa = sdm_pathology(p, layer, f);
  c = c * (1.0 - pa.a) + pa.rgb;
#endif
  o.col = c;
  o.rough = rough;
  return o;
}
`
