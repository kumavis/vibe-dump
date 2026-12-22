// src/anatomy/glsl/structures.glsl.js — WP2. STRUCTURES_GLSL (prefix sda_): the shared GLSL of the macro anatomy.
//   - palette constants (Living §2.11 + H&E), generated from data/palette.js and data/style.js as linear RGB
//   - live <-> baseline tissue mapping (dermal structures ride the live dermis, epidermal ones the live epidermis,
//     deep ones follow the hypodermis slider through sd_remapDepth): `sda_live`, `sda_mapToLive`, `sda_toBaseZ`
//   - the dermal-papilla lattice with ids and the 86 % loop hash (`sda_papilla`), and the analytic capillary loop
//     (`sda_loopDist`, §2.5: apex 60 um below the surface, 10 / 12 um OD, hairpin 40 um x loopHeight)
//   - the capsule lookup of the section shader (`sda_capsuleAt`), vessel dilation from TissueState fields
// Include order (§5.1): UNIFORMS, HASH, ZONES, LAYERS, WOUND, TISSUE, DITHER, WP4 chunks, then this chunk.
// Every number below comes from data/anatomy.js (val) or core constants; design constants are marked "design".

import { Color } from 'three'
import { val, DERIVED } from '../../data/anatomy.js'
import { LIVING, HE } from '../../data/palette.js'
import { STYLE } from '../../data/style.js'
import { KIND, KIND_NAMES } from '../../core/contract.js'
import * as RELIEF_JS from '../../core/relief.js'

const { PAPILLA } = RELIEF_JS
// core A1 (QC): the DEJ follows a broad trough under each furrow (relief.js dejRelief / GLSL sd_dejRelief) when present
const DEJ_RELIEF = typeof RELIEF_JS.dejRelief === 'function'
import { glf } from '../../core/glsl/hash.glsl.js'
import { ROW5, PACK_INDEX, slotTexel, META_TEXEL } from '../../core/pack.js'

const VES = (() => {
  const i = PACK_INDEX['surface.vesiclesPerCm2']
  return { texel: slotTexel(Math.floor(i / 4)), ch: 'xyzw'[i % 4] }
})()

/** linear-RGB GLSL vec3 literal of an sRGB hex colour (three r160 Color converts sRGB -> linear working space). */
export function glc(hex) {
  const c = new Color(hex)
  return `vec3(${glf(c.r)}, ${glf(c.g)}, ${glf(c.b)})`
}

const L = (k) => glc(LIVING[k].hex)
const LIVING_KEYS = [
  'stratumCorneum', 'stratumCorneumDry', 'viableEpidermis', 'basalMelaninBand', 'melanosomeEu', 'melanosomePheo',
  'papillaryDermis', 'reticularDermis', 'collagenBundle', 'elasticFibre', 'solarElastosis', 'subcutaneousFat',
  'septumFascia', 'deepFascia', 'muscle', 'arteriole', 'venule', 'capillary', 'rbc', 'lymphatic', 'nerve', 'sweatCoil',
  'sebaceousGland', 'sebum', 'arrectorPili', 'hairRoot', 'hairMid', 'hairBulb', 'hairClub', 'hairPapilla',
  'cellCytoplasm', 'cellNucleus', 'interstitialFluid', 'erythemaTint', 'psoriasisPlaque', 'psoriasisScale',
  'serousCrust', 'clotFresh', 'scab', 'serum', 'fibrinBase', 'pus', 'granulation', 'scarImmature', 'scarMature',
  'naevus', 'akScale', 'hyphae', 'skinSurfaceVolarRef', 'filmHumectant', 'filmOcclusive', 'filmCeramide',
  'filmSunscreen', 'filmLather', 'neutrophilLiving', 'scarMatureSection', 'hairVellus',
]
const macro = (k) => 'SDA_L_' + k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()

/** GLSL palette constants: SDA_L_* (Living), SDA_H_* (H&E), the skin albedo (STYLE, LR-13), melanoma colours. */
export const PALETTE_GLSL = [
  '// ---- palette (data/palette.js §2.11, linear RGB) ----',
  ...LIVING_KEYS.map((k) => `const vec3 ${macro(k)} = ${L(k)};`),
  `const vec3 SDA_L_FAT_LO = ${glc(LIVING.subcutaneousFat.range[0])};`,
  `const vec3 SDA_L_FAT_HI = ${glc(LIVING.subcutaneousFat.range[1])};`,
  ...LIVING.melanomaColours.hex.map((h, i) => `const vec3 SDA_L_MELANOMA_${i} = ${glc(h)};`),
  `const vec3 SDA_SKIN_ALBEDO = ${glc(STYLE.skin.albedo)};`,
  ...Object.entries(HE).map(([k, h]) => `const vec3 SDA_H_${k.toUpperCase()} = ${glc(h)};`),
].join('\n')

const K = (name) => `#define SDA_K_${name} ${KIND[name]}`

// design constants of the analytic capillary loop (not §2 values): half the separation of the arterial and venous
// limbs inside one papilla (they must fit in a ~70 um papilla), and the tortuosity wiggle amplitude and wavelength
const LOOP_LIMB_HALF_SEP_MM = 0.007
const LOOP_TORT_AMP_MM = 0.008
const LOOP_TORT_WAVE_MM = 0.068
// design: lattice cell of the surface-vesicle sites (fits the 1.5 mm vesicles of §4.2.2 at up to ~40 per cm^2)
const VESICLE_CELL_MM = 1.6

export const STRUCTURES_GLSL = /* glsl */ `
// ---- skin-deep macro anatomy shared chunk (anatomy/glsl/structures.glsl.js, WP2) ----
${PALETTE_GLSL}
${KIND_NAMES.map(K).join('\n')}
#define SDA_SKIN_TOTAL_MM ${glf(DERIVED.skinTotalMm)}
#define SDA_DERMIS_MM ${glf(val('dermisTotalMm'))}
#define SDA_EPI_MM ${glf(val('epidermisTotalUm') / 1000)}
#define SDA_SUP_PLEXUS_MM ${glf(val('superficialPlexusDepthMm'))}
#define SDA_CAP_ART_R_MM ${glf(val('capillaryArterialOdUm') / 2000)}
#define SDA_CAP_VEN_R_MM ${glf(val('capillaryVenousOdUm') / 2000)}
#define SDA_LOOP_HEIGHT_MM ${glf(val('capillaryLoopHeightUm') / 1000)}
#define SDA_LOOP_APEX_BELOW_TIP_MM ${glf((val('capillaryApexDepthUm') - DERIVED.papillaTipDepthUm) / 1000)}
#define SDA_LOOP_FRACTION ${glf(PAPILLA.LOOP_FRACTION)}
#define SDA_LOOP_HALF_SEP_MM ${glf(LOOP_LIMB_HALF_SEP_MM)}
#define SDA_LOOP_TORT_AMP_MM ${glf(LOOP_TORT_AMP_MM)}
#define SDA_LOOP_TORT_WAVE_MM ${glf(LOOP_TORT_WAVE_MM)}

vec3 sda_pal(vec3 living, vec3 he) { return uPalette == 1 ? he : living; }
float sda_lin2(float a, float b, float x) { return clamp((x - a) / (b - a), 0.0, 1.0); }

// 3D value noise in [0, 1) on a lattice hashed with pcg3d (design texture helper)
float sda_vnoise3(vec3 p, uint salt) {
  vec3 fl = floor(p);
  ivec3 i = ivec3(fl);
  vec3 f = p - fl;
  vec3 u = f * f * (3.0 - 2.0 * f);
  uint s = SD_GLOBAL_SEED ^ salt;
  float n000 = sd_hash01(uvec3(uint(i.x), uint(i.y), uint(i.z) ^ s));
  float n100 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y), uint(i.z) ^ s));
  float n010 = sd_hash01(uvec3(uint(i.x), uint(i.y + 1), uint(i.z) ^ s));
  float n110 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y + 1), uint(i.z) ^ s));
  float n001 = sd_hash01(uvec3(uint(i.x), uint(i.y), uint(i.z + 1) ^ s));
  float n101 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y), uint(i.z + 1) ^ s));
  float n011 = sd_hash01(uvec3(uint(i.x), uint(i.y + 1), uint(i.z + 1) ^ s));
  float n111 = sd_hash01(uvec3(uint(i.x + 1), uint(i.y + 1), uint(i.z + 1) ^ s));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y), mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}
// anti-aliased band of half width hw (mm) about d = 0, px = pixel footprint (mm). Never thinner than ~1 px: the
// min-coverage rule of §1.2 (a sub-pixel structure is widened to 1 px and its coverage scaled by true width / px)
float sda_line(float d, float hw, float px) {
  float pxs = max(px, 1e-7);
  float cov = clamp(2.0 * hw / pxs, 0.0, 1.0);
  float w = max(hw, 0.5 * pxs);
  return cov * (1.0 - smoothstep(w - 0.5 * pxs, w + 0.5 * pxs, abs(d)));
}
// surface vesicles (§4.2.2 72 h: pinhead vesicles, surface.vesiclesPerCm2 / vesicleMm): a fixed jittered lattice of
// candidate sites kept with probability density x cell area, so the pattern is continuous across zone feathers.
// Returns (rho = distance / radius, dome height factor 0..1; 0 outside a vesicle).
#define SDA_VESICLE_CELL_MM ${glf(VESICLE_CELL_MM)}
// (QC F20) a vesicle is a whole dome or nothing: whether a site carries one and its size are decided from the zone
// fields at the SITE CENTRE (one extra zone sample for the nearest candidate), not per fragment, so a dome near a
// zone's feather is never sliced by a straight seam where the fragment's density crosses the site's threshold.
// any zone of the state carrying vesicles (unblended zone rows): domes centred inside a zone reach past its outer
// feather, so the per-fragment density cannot be the early-out
bool sda_anyVesicles() {
  for (int z = 0; z < 5; z++) {
    if (z > 0 && sd_stateTexel(z, ${META_TEXEL}).z < 0.5) continue;
    if (sd_stateTexel(z, ${VES.texel}).${VES.ch} > 0.0) return true;
  }
  return false;
}
vec2 sda_vesicle(vec2 xy, ZoneF f) {
  if (!sda_anyVesicles()) return vec2(9.0, 0.0);
  float rMax = 0.5 * max(${glf(1.5)}, ZF_SURFACE_VESICLE_MM(f)) * 1.25 * 1.05; // largest dome (x 1.25 size jitter), margin
  vec2 g = floor(xy / SDA_VESICLE_CELL_MM);
  vec2 best = vec2(9.0, 0.0);
  int samples = 0;
  for (int j = -1; j <= 1; j++)
    for (int i = -1; i <= 1; i++) {
      vec2 c = g + vec2(float(i), float(j));
      uvec3 h = sd_pcg3d(uvec3(uint(int(c.x)), uint(int(c.y)), SD_GLOBAL_SEED ^ 0xA0F1u));
      // jitter 0.6 of the cell: scattered, sometimes grouped vesicles rather than a visible lattice
      vec2 o = (c + 0.5 + 0.6 * (vec2(float(h.x >> 8u), float(h.y >> 8u)) / 16777216.0 - 0.5)) * SDA_VESICLE_CELL_MM;
      float d = length(xy - o);
      if (d >= rMax || samples >= 3) continue;
      samples++;
      ZoneF fc = sd_sampleZones(o);
      if (float(h.z >> 8u) / 16777216.0 >= ZF_SURFACE_VESICLES_PER_CM2(fc) * SDA_VESICLE_CELL_MM * SDA_VESICLE_CELL_MM / 100.0) continue;
      float r = 0.5 * ZF_SURFACE_VESICLE_MM(fc) * (0.75 + 0.5 * float((h.x >> 3u) & 255u) / 255.0);
      float rho = d / max(r, 1e-4);
      if (rho < best.x) best = vec2(rho, sqrt(max(0.0, 1.0 - rho * rho)));
    }
  return best.x < 1.0 ? best : vec2(9.0, 0.0);
}

// ---- surface coverings (crust, film, scale) shared by the section and the surface ----
// non-wound crust thickness (um) at xy: surface.crustUm on patches (serous / scab crusts, §4.2.2 day 5)
float sda_crustUm(vec2 xy, ZoneF f) {
  float c = ZF_SURFACE_CRUST_UM(f);
  if (c <= 0.0) return 0.0;
  // a non-wound crust is serous (§4.2.2, §4.2.4); a 'scab' kind here is the enum of the zone around it (switches at
  // w = 0.5 while the thickness lerps), so outside a wound the crust shows only where its own kind applies
  if (int(ZF_SURFACE_CRUST_KIND(f) + 0.5) != 1 && texelFetch(uStateTex, ivec2(${ROW5.WOUND_C}, 5), 0).y < 0.5) return 0.0;
  float n = 0.5 * (sd_valueNoise2(xy / 0.12, 0xA101u) + 1.0);
  // a thin early crust is sparse; patches spread as it thickens (full cover from ~60 um)
  float thr = mix(0.85, 0.32, smoothstep(10.0, 60.0, c));
  return c * smoothstep(thr, thr + 0.18, n);
}

vec3 sda_filmColour(ZoneF f) {
  int k = int(ZF_SURFACE_FILM_KIND(f) + 0.5);
  if (k == 1 || k == 2) return SDA_L_FILM_LATHER;
  if (k == 3) return SDA_L_FILM_HUMECTANT;
  if (k == 4) return SDA_L_FILM_OCCLUSIVE;
  if (k == 5) return SDA_L_FILM_CERAMIDE;
  if (k == 6) return SDA_L_FILM_SUNSCREEN;
  return SDA_L_FILM_HUMECTANT;
}
vec3 sda_crustColour(ZoneF f) {
  return int(ZF_SURFACE_CRUST_KIND(f) + 0.5) == 1 ? sda_pal(SDA_L_SEROUS_CRUST, SDA_H_SERUM) : sda_pal(SDA_L_SCAB, mix(SDA_H_RBC, SDA_H_COLLAGEN, 0.4));
}
vec3 sda_scaleColour(ZoneF f) {
  int k = int(ZF_SURFACE_SCALE_KIND(f) + 0.5);
  vec3 c = k == 1 ? SDA_L_PSORIASIS_SCALE : (k == 2 ? SDA_L_AK_SCALE : SDA_L_STRATUM_CORNEUM_DRY);
  return sda_pal(c, SDA_H_STRATUMCORNEUM);
}

// ---- live <-> baseline tissue mapping ---------------------------------------------------------------
// Baseline geometry (layout.js, h = 3.5, baseline fields) is mapped onto the live layer stack: below dermBot by
// sd_remapDepth (hypodermis slider), in the dermis by the fraction of the live dermal column [dermBot, dejMid minus a
// blister cleft] (oedema, dermal elevation; a subepidermal blister never stretches it, QC F3 / LR-1), in the epidermis
// by the fraction of the live dejMid..zTop column. The baseline interfaces travel with each vertex (aMap: anatomy/
// tube.js mapMode). The reticular dermis also follows the underlying fat lobules.
// m = (mode, a, b): mode 0 deep, 1 dermis (a = baseline dermBot, b = baseline dejMid), 2 epidermis (a = baseline
// dejMid, b = baseline zTop). Returns the live position of baseline centre c (tube.js mapToLive is the JS twin).
vec3 sda_mapToLive(vec3 c, vec3 m, ZoneF f) {
  int mode = int(m.x + 0.5);
  if (mode == 0) return vec3(c.xy, sd_remapDepth(c.z, sd_hypodermisMm(), c.xy));
  LayerStack s = sd_layers(c.xy, f);
  float t = (c.z - m.y) / max(1e-6, m.z - m.y);
  if (mode == 1) {
    const float SDA_PAP = ${glf(DERIVED.papillaryReticularMm)};
    float z = c.z + (s.dermBot - m.y) * max(0.0, (-c.z - SDA_PAP) / (-m.y - SDA_PAP));
    t = (z - s.dermBot) / (m.z - s.dermBot);
    return vec3(c.xy, s.dermBot + t * (s.dejMid - (s.dej - s.dermTop) - s.dermBot));
  }
  return vec3(c.xy, s.dejMid + t * (s.zTop - s.dejMid));
}
// baseline interfaces at xy for the section's inverse mapping: dermBot is field-independent (live == baseline);
// baseline zTop is the relief surface; baseline mid-DEJ ${DEJ_RELIEF ? 'follows core\'s DEJ trough (sd_dejRelief, QC A1)' : 'lies 75 um under the surface'}
float sda_baseDejMid(vec2 xy) { return ${DEJ_RELIEF ? '-SDA_EPI_MM + sd_dejRelief(xy)' : 'sd_surfaceHeight(xy) - SDA_EPI_MM'}; }
// inverse for a live point in a known stack: baseline z for capsule lookups (deep z stays live: sd_capsuleFetch
// remaps the capsules instead)
float sda_toBaseZ(vec3 p, LayerStack s) {
  if (p.z <= s.dermBot) return p.z;
  float dejMidDerm = s.dejMid - (s.dej - s.dermTop); // without the blister cleft
  float bMid = sda_baseDejMid(p.xy);
  if (p.z <= dejMidDerm) return s.dermBot + (p.z - s.dermBot) / max(1e-6, dejMidDerm - s.dermBot) * (bMid - s.dermBot);
  return bMid + (p.z - s.dejMid) / max(1e-6, s.zTop - s.dejMid) * (sd_surfaceHeight(p.xy) - bMid);
}

// ---- dermal papillae and capillary loops ---------------------------------------------------------------
// nearest lattice papilla: (cx, cy, hasLoop 0/1, hash01) (relief.js nearestPapilla / papillaCell twin)
vec4 sda_papilla(vec2 p) {
  int j0 = int(floor(p.y / SD_PAPILLA_ROW_MM + 0.5));
  int i0 = int(floor(p.x / SD_PAPILLA_A_MM - 0.5 * float(j0) + 0.5));
  float best = 1e9;
  vec4 r = vec4(0.0);
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      ivec2 ij = ivec2(i0 + di, j0 + dj);
      uvec3 h = sd_pcg3d(uvec3(uint(ij.x), uint(ij.y), SD_PAPILLA_SEED));
      vec2 c = vec2(float(ij.x) * SD_PAPILLA_A_MM + float(ij.y) * 0.5 * SD_PAPILLA_A_MM + (float(h.x >> 8u) / 16777216.0 - 0.5) * SD_PAPILLA_JITTER * SD_PAPILLA_A_MM,
                    float(ij.y) * SD_PAPILLA_ROW_MM + (float(h.y >> 8u) / 16777216.0 - 0.5) * SD_PAPILLA_JITTER * SD_PAPILLA_A_MM);
      float d2 = dot(c - p, c - p);
      if (d2 < best) {
        best = d2;
        float loopU = float(h.z >> 8u) / 16777216.0;
        r = vec4(c, loopU < SDA_LOOP_FRACTION ? 1.0 : 0.0, fract(loopU * 7.31 + 0.137));
      }
    }
  return r;
}
// vessel dilation factors from the fields (§6.9 vessels.*): capillaries by lumen (+ angiogenesis), plexus vessels by
// plexusDilation (superficial ones also by telangiectasia)
float sda_capDilation(ZoneF f) { return max(0.5, ZF_VESSELS_LUMEN(f)); }
float sda_plexusDilation(ZoneF f, bool superficial) {
  float d = max(0.5, ZF_VESSELS_PLEXUS_DILATION(f));
  return superficial ? d * (1.0 + 0.6 * ZF_VESSELS_TELANGIECTASIA(f)) : d;
}
// geometry of the loop of papilla pap (from sda_papilla) under the live stack s: returns the apex z; k = unit
// direction arterial -> venous limb; zPlex = level of the superficial plexus
float sda_loopFrame(vec4 pap, LayerStack s, ZoneF f, out vec2 k, out float zPlex, out float rA, out float rV) {
  float ang = pap.w * 6.2831853;
  k = vec2(cos(ang), sin(ang));
  float dil = sda_capDilation(f);
  rA = SDA_CAP_ART_R_MM * dil;
  rV = SDA_CAP_VEN_R_MM * dil;
  float tip = s.dejMid - (s.dej - s.dermTop) + sd_dejAmplitudeUm(f) / 1000.0; // papilla tip (dermal side)
  // apex 5 um below the tip (§2.5 capillaryApexDepthUm 60 = tip 55 + 5), or deeper so the arc wall stays below the DEJ
  float apex = tip - max(SDA_LOOP_APEX_BELOW_TIP_MM, 0.5 * (rA + rV) + 0.0005); // vessels.js loopApex twin
  zPlex = s.dejMid - (s.dej - s.dermTop) - (SDA_SUP_PLEXUS_MM - SDA_EPI_MM);
  return apex;
}
// Stagger bends between neighbouring loops and vary curvature along each
// limb. The short-wave model produced a repeated sawtooth in thick plaques.
float sda_loopBend(float dz, float seed) {
  float phase = dz * 6.2831853 / (SDA_LOOP_TORT_WAVE_MM * (0.8 + 0.4 * seed)) + 17.0 * seed;
  return SDA_LOOP_TORT_AMP_MM * sin(phase + 0.53 * sin(0.59 * phase + seed));
}
// signed distance (mm) from p to the capillary loop of papilla pap; limb = 0 arterial .. 1 venous
float sda_loopDist(vec3 p, vec4 pap, LayerStack s, ZoneF f, out float limb) {
  vec2 k;
  float zPlex, rA, rV;
  float apex = sda_loopFrame(pap, s, f, k, zPlex, rA, rV);
  float e = SDA_LOOP_HALF_SEP_MM;
  float zc = apex - e; // centre of the hairpin arc
  vec2 kp = vec2(-k.y, k.x);
  vec2 q = p.xy - pap.xy;
  float u = dot(q, k);
  float v = dot(q, kp);
  // tortuosity: a lateral wiggle of both limbs inside the hairpin region (40 um x loopHeight below the apex)
  float hairpin = SDA_LOOP_HEIGHT_MM * max(0.5, ZF_VESSELS_LOOP_HEIGHT(f));
  float t = ZF_VESSELS_TORTUOSITY(f) * smoothstep(apex - hairpin, apex - 0.5 * hairpin, p.z);
  if (t > 0.0) v -= t * sda_loopBend(p.z - apex, pap.w);
  float dA, dV;
  if (p.z > zc) {
    float w = p.z - zc;
    float ring = length(vec2(u, w)) - e;
    float d = length(vec2(ring, v));
    limb = clamp(0.5 + 0.5 * atan(u, max(w, 1e-6)) / 1.5707963, 0.0, 1.0);
    return d - mix(rA, rV, limb);
  }
  float below = max(0.0, zPlex - p.z);
  dA = length(vec3(u + e, v, below)) - rA;
  dV = length(vec3(u - e, v, below)) - rV;
  limb = dV < dA ? 1.0 : 0.0;
  return min(dA, dV);
}

// ---- capsules (core/capsules.js grid, LR-3) ----------------------------------------------------------
bool sda_isVascular(int k) { return k >= SDA_K_ARTERIOLE && k <= SDA_K_BASKET; }
// radius scale of a capsule kind under the live fields
float sda_kindDilation(int k, vec3 pb, ZoneF f) {
  if (k == SDA_K_CAPILLARY || k == SDA_K_BASKET) return sda_capDilation(f);
  if (k == SDA_K_ARTERIOLE || k == SDA_K_VENULE) return sda_plexusDilation(f, pb.z > -0.6);
  if (k == SDA_K_VERTICAL_ARTERIOLE || k == SDA_K_VERTICAL_VENULE) return sda_plexusDilation(f, false);
  return 1.0;
}
// highest-priority capsule containing the baseline point pb (live deep z is remapped inside sd_capsuleFetch);
// returns its kind (-1 none), rn = distance from the axis / radius (0 axis .. 1 wall), id hash, axis direction and
// the pixel coverage (px = pixel footprint in mm). Among the containing capsules of that priority the one whose axis
// is nearest (smallest rn) wins, so the joints of a polyline (vein, coils, plexus edges) section as one round tube
// instead of overlapping rings of two segments.
// rad: the winning capsule's (dilated) radius at pb (mm): tells a vellus shaft (10 um) from a terminal one (22.5 um)
int sda_capsuleAt(vec3 pb, float h, ZoneF f, float px, out float rn, out float idh, out vec3 axis, out float cov, out float rad) {
  rn = 1.0;
  rad = 0.0;
  cov = 0.0;
  idh = 0.0;
  axis = vec3(0.0, 0.0, 1.0);
  // the side faces lie exactly on x, y = +/-5: interpolated positions land a few ulp outside the block footprint on
  // alternate pixel rows, and sd_capsuleCell rejects those (striped cross-sections); keep the lookup inside
  pb.xy = clamp(pb.xy, vec2(-4.99999), vec2(4.99999));
  ivec3 cell = sd_capsuleCell(pb, h);
  if (cell.x < 0) return -1;
  int taps = sd_capsuleTaps();
  bool rare = texelFetch(uStateTex, ivec2(${ROW5.SETTINGS}, 5), 0).w > 0.5; // row 5 settings: showRare
  int found = -1;
  float foundPri = -1.0;
  for (int k = 0; k < 64; k++) {
    if (k >= taps) break;
    int i = sd_capsuleListIndex(cell, k);
    if (i < 0) break;
    vec3 a, b;
    float ra, rb;
    vec4 meta;
    sd_capsuleFetch(i, h, a, ra, b, rb, meta);
    if (found >= 0 && meta.z < foundPri) break; // lists are sorted by priority: nothing below can win
    int kind = int(meta.x + 0.5);
    if (kind == SDA_K_PACINIAN && !rare) continue;
    float dil = sda_kindDilation(kind, pb, f);
    vec3 d = b - a;
    float l2 = dot(d, d);
    float t = l2 > 0.0 ? clamp(dot(pb - a, d) / l2, 0.0, 1.0) : 0.0;
    float r = (ra + (rb - ra) * t) * dil;
    float dist = length(pb - a - t * d);
    float q = dist / max(r, 1e-6);
    if (dist <= r + 0.5 * px && (found < 0 || q < rn)) {
      // anti-aliased edge; a structure thinner than a pixel keeps only its true coverage (min-coverage rule, §1.2)
      cov = clamp((r - dist) / max(px, 1e-7) + 0.5, 0.0, 1.0) * min(1.0, 2.0 * r / max(px, 1e-7));
      rn = min(1.0, q);
      idh = fract(meta.y * 0.6180339 + 0.31);
      axis = l2 > 0.0 ? d / sqrt(l2) : vec3(0.0, 0.0, 1.0);
      found = kind;
      foundPri = meta.z;
      rad = r;
    }
  }
  return found;
}
`
