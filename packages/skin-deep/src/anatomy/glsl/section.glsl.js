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
import { STYLE } from '../../data/style.js'
import { glf } from '../../core/glsl/hash.glsl.js'
import { SAT_Z_SCALE } from '../fat-grid.js'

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
#define SDA_SAT_ZSCALE ${glf(SAT_Z_SCALE)}
#define SDA_DAT_ZSCALE ${glf(datL[0] / datL[1])}
#define SDA_SAT_SEPTUM_MM ${glf(val('satSeptumUm') / 1000)}
#define SDA_DAT_SEPTUM_MM ${glf(val('datSeptumUm') / 1000)}
#define SDA_MUSCLE_FIBRE_MM ${glf(val('muscleFibreUm') / 1000)}
#define SDA_MUSCLE_FASCICLE_MM ${glf(val('muscleFascicleMm'))}
#define SDA_BM_HALF_MM ${glf(val('basementMembraneUm') / 2000)}
#define SDA_COLLAGEN_MM ${glf(val('collagenBundleReticularUm') / 1000)}
#define SDA_SARCOMERE_MM 0.0025
#ifndef SDA_BLOOD_POOL_MIN_DEPTH_MM
#define SDA_BLOOD_POOL_MIN_DEPTH_MM 0.3 // (also in skin-light.glsl.js)
#endif
#define SDA_RBC_D_UM ${glf(val('rbcUm')[0])}
#define SDA_RBC_LATTICE_MM 0.0062 // design: whole-blood packing (85 % of sites hold a 90 fl cell: ~35-40 % by volume, near the haematocrit)
#define SDA_ELASTIC_MM ${glf(val('elasticFibreUm') / 1000)}
const vec3 SDA_FASCIA_DIR0 = vec3(${glf(Math.cos(fascia[0] * DEG))}, ${glf(Math.sin(fascia[0] * DEG))}, 0.0);
const vec3 SDA_FASCIA_DIR1 = vec3(${glf(Math.cos(fascia[1] * DEG))}, ${glf(Math.sin(fascia[1] * DEG))}, 0.0);
const vec3 SDA_FASCIA_DIR2 = vec3(${glf(Math.cos(fascia[2] * DEG))}, ${glf(Math.sin(fascia[2] * DEG))}, 0.0);

const mat3 SDA_ROT = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);

#ifndef SDA_SECTION_LITE
uniform highp sampler2D uSdaFatTex; // (x, y, z at the live hypodermis, original index) per lobule seed
uniform sampler2D uSdaSectionGrain;
uniform bool uSdaSectionGrainReady;
vec3 sdaFace;

// World-space grain on the three orthogonal cuts. Explicit LOD keeps
// derivatives valid even inside the per-tissue branches. The second
// projection breaks mirror symmetry and supplies detail at closer zoom.
float sda_tile(vec2 q, vec2 tile, float lod) {
  vec2 uv = 0.024 + 0.952 * abs(fract(q * 0.5) * 2.0 - 1.0);
  return textureLod(uSdaSectionGrain, (tile + uv) * 0.5, clamp(lod, 0.0, 4.0)).r;
}
float sda_grain(vec3 p, float px, vec2 tile, vec2 stats, vec2 span) {
  if (!uSdaSectionGrainReady || px <= 0.0009) return 0.0;
  vec2 st = sdaFace.z > 0.5 ? p.xy : vec2(p.x + p.y, p.z);
  vec2 q = st / span + vec2(0.38, 0.27);
  float lod = log2(max(0.001, 428.0 * px / min(span.x, span.y)));
  float a = sda_tile(q, tile, lod);
  float b = sda_tile(mat2(2.16, 0.77, -0.77, 2.16) * q + 0.61, tile, lod + 1.2);
  float grain = (mix(a, b, 0.34) - stats.x) / stats.y;
  return clamp(grain, -2.1, 2.5) * smoothstep(0.0009, 0.004, px) * (1.0 - smoothstep(3.5, 5.0, lod));
}
// Resolve smaller features as the broad tissue grain fades out. Sample in
// millimetres so a strand stays put while zooming or scrubbing the section.
float sda_closeGrain(vec2 mm, float px, vec2 tile, vec2 stats, vec2 span) {
  if (!uSdaSectionGrainReady) return 0.0;
  vec2 uv = mm / span;
  float lod = log2(max(0.001, 428.0 * px / min(span.x, span.y)));
  float a = sda_tile(uv + 0.73, tile, lod);
  float b = sda_tile(mat2(3.7, -1.1, 1.1, 3.7) * uv + 0.19, tile, lod + 1.95);
  return clamp((mix(a, b, 0.37) - stats.x) / stats.y, -2.2, 2.2);
}
#endif

struct SdaSec { vec3 col; float rough; float keep; int layer; };

// ---- small helpers -------------------------------------------------------------------------------------
float sda_hashv(vec3 p, uint salt) { return sd_hash01(uvec3(floatBitsToUint(p.x), floatBitsToUint(p.y), floatBitsToUint(p.z) ^ salt)); }
// 2D jittered-grid Voronoi: (F1, F2 - F1, cell hash). Optional rounded triple junctions for fascicles.
vec3 sda_voronoi2(vec2 q, uint salt, float radius) {
  vec2 c0 = floor(q);
  float d1 = 1e9;
  float d2 = 1e9;
  float d3 = 1e9;
  float hh = 0.0;
  for (int j = -1; j <= 1; j++)
    for (int i = -1; i <= 1; i++) {
      vec2 c = c0 + vec2(float(i), float(j));
      uvec3 hv = sd_pcg3d(uvec3(uint(int(c.x)), uint(int(c.y)), SD_GLOBAL_SEED ^ salt));
      vec2 o = c + 0.15 + 0.7 * vec2(float(hv.x >> 8u), float(hv.y >> 8u)) / 16777216.0;
      float d = length(o - q);
      if (radius > 0.0) d3 = min(d3, max(d2, d));
      if (d < d1) {
        d2 = d1;
        d1 = d;
        hh = float(hv.z >> 8u) / 16777216.0;
      } else if (d < d2) d2 = d;
    }
  if (radius > 0.0) {
    // Polynomial smooth minimum of the two competing neighbours.
    float h = max(0.0, radius - (d3 - d2));
    d2 -= 0.25 * h * h / radius;
  }
  return vec3(d1, max(0.0, d2 - d1), hh);
}
vec3 sda_voronoi2(vec2 q, uint salt) {
  return sda_voronoi2(q, salt, 0.0);
}

// Three signed, decorrelated components per lattice corner. Two oblique
// projections of the volume keep the flow continuous across adjoining cuts.
vec3 sda_flowCorner(ivec2 p, uint salt) {
  return vec3(sd_pcg3d(uvec3(p, SD_GLOBAL_SEED ^ salt)) >> 8u) / 8388608.0 - 1.0;
}
vec3 sda_flow(vec2 q, uint salt) {
  ivec2 i = ivec2(floor(q));
  vec2 t = smoothstep(vec2(0), vec2(1), fract(q));
  return mix(mix(sda_flowCorner(i, salt), sda_flowCorner(i + ivec2(1, 0), salt), t.x),
             mix(sda_flowCorner(i + ivec2(0, 1), salt), sda_flowCorner(i + ivec2(1), salt), t.x), t.y);
}

// ---- fat lobules (3D Voronoi in the anisotropic SAT / DAT metric) ----------------------------------------
// Local packing within a lobule. Eight compact, overlapping kernels at
// the corners of a skew lattice. A dominant kernel gives a plump centre,
// near-equal contributions give a cleft, and triple contacts open out.
// Supports end before the next lattice plane so cells never pop on a cut.
vec3 sda_packing(vec3 q) {
  ivec3 base = ivec3(floor(q));
  vec3 local = fract(q);
  float peak = 0.0;
  float total = 0.0;
  float lift = 0.0;
  float dome = 0.0;
  for (int i = 0; i < 8; i++) {
    ivec3 bit = ivec3(i & 1, (i >> 1) & 1, i >> 2);
    vec3 h = vec3(sd_pcg3d(uvec3(base + bit) ^ uvec3(0xAB21u, 0xAB22u, SD_GLOBAL_SEED)) >> 8u) / 8388608.0 - 1.0;
    vec3 d = local - vec3(bit) - 0.11 * h;
    float k = max(0.0, 1.0 - 1.28 * dot(d, d));
    float w = k * k * k * (1.0 + 0.6 * h.y);
    total += w;
    peak = max(peak, w);
    // Up in the rotated packing lattice is the last column of SDA_ROT.
    lift += w * dot(d, SDA_ROT[2]);
    dome += w * k;
  }
  return vec3(peak, lift, dome) / (total + 0.008);
}

#ifndef SDA_SECTION_LITE
// returns (distance to the nearest septum mm, lobule hash, 0)
vec3 sda_fat(vec3 p, bool dat) {
  int i0 = dat ? SDA_SAT_SEEDS : 0;
  int n = dat ? SDA_DAT_SEEDS : SDA_SAT_SEEDS;
  ivec3 cell = ivec3(floor(vec3(p.xy + 5.0, -p.z - 1.0)));
  cell.xy = clamp(cell.xy, ivec2(0), ivec2(9)); // include both outer faces
  int row = 0;
  if (!dat && cell.z >= 0 && cell.z < 6) {
    row = 1 + cell.x + 10 * cell.y + 100 * cell.z;
    n = int(texelFetch(uSdaFatTex, ivec2(0, row), 0).r);
    i0 = 1;
  }
  float zs = dat ? SDA_DAT_ZSCALE : SDA_SAT_ZSCALE;
  vec3 q = vec3(p.xy, p.z * zs);
  float b1 = 1e9;
  float b2 = 1e9;
  vec3 s1 = vec3(0.0);
  vec3 s2 = vec3(0.0);
  int k1 = 0;
  for (int i = 0; i < ${FAT_SEEDS}; i++) {
    if (i >= n) break;
    vec4 t = texelFetch(uSdaFatTex, ivec2(i0 + i, row), 0);
    vec3 sq = vec3(t.xy, t.z * zs);
    vec3 d = sq - q;
    float d2 = dot(d, d);
    if (d2 < b1) {
      b2 = b1;
      s2 = s1;
      b1 = d2;
      s1 = sq;
      k1 = int(t.w) - (dat ? SDA_SAT_SEEDS : 0);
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
  float resolve = uPalette == 1 ? 1.0 : 1.0 - smoothstep(0.23, 0.57, px / SDA_MUSCLE_FIBRE_MM);
  // Let fascicles drift and flex together over several mm along x.
  // Smaller transverse deflections bend their shared perimysium; both
  // the fascicle and its fibres use the same material coordinates.
  vec3 q = p;
  vec3 drift = sda_flow(vec2(p.x * 0.41 + p.y * 0.18, p.z * 0.74 + p.y * 0.44), 0xA303u);
  q.yz += 0.29 * drift.xy;
  vec3 bend = sda_flow(mat2(1.8, -1.05, 1.05, 1.8) * q.yz + 0.24 * p.x, 0xA304u);
  q.yz += 0.115 * bend.xy;
  float closeVis = uPalette == 1 ? 0.0 : 1.0 - smoothstep(0.0008, 0.0032, px);
  if (closeVis > 0.0) {
    vec3 ripple = sda_flow(mat2(0.8, 0.6, -0.6, 0.8) * q.yz / 0.052 + p.x / 0.26, 0xA305u);
    q.yz += closeVis * 0.008 * ripple.xy;
  }
  vec3 fib = vec3(0.0, 1.0, 0.5);
  if (resolve > 0.0) fib = sda_voronoi2(q.yz / SDA_MUSCLE_FIBRE_MM, 0xA301u, 0.22 * closeVis);
  vec2 st = mat2(0.77, -0.38, 0.32, 1.14) * (q.yz / SDA_MUSCLE_FASCICLE_MM);
  vec3 fas = sda_voronoi2(st, 0xA302u, 0.19);
  float endo = 1.0 - smoothstep(0.0, max(0.04, px / SDA_MUSCLE_FIBRE_MM), fib.y);
  float peri = 1.0 - smoothstep(0.0, max(0.012, 1.2 * px / SDA_MUSCLE_FASCICLE_MM), fas.y);
  vec3 c = sda_pal(SDA_L_MUSCLE, SDA_H_MUSCLE) * (1.0 + resolve * 0.2 * (fib.z - 0.5));
  float stri = 0.5 + 0.5 * cos((p.x / SDA_SARCOMERE_MM + closeVis * (fib.z + 0.25 * bend.z)) * 6.2831853);
  c *= 1.0 - 0.12 * stri * (1.0 - smoothstep(0.25, 0.6, px / SDA_SARCOMERE_MM));
  c = mix(c, c * 0.8, 0.5 * endo * resolve);
  rough = 0.38;
#ifndef SDA_SECTION_LITE
  if (uPalette != 1) {
    bool crossCut = sdaFace.x > 0.5;
    float grain = crossCut
      ? sda_grain(q, px, vec2(0, 1), vec2(0.172, 0.092), vec2(4.6))
      : sda_grain(q, px, vec2(0, 0), vec2(0.214, 0.116), vec2(7.6, 4.5));
    float core = smoothstep(0.01, 0.37, fas.y) * (1.0 - smoothstep(0.25, 0.95, fas.x));
    float seam = 0.009 + 0.019 * smoothstep(-0.5, 0.84, bend.z);
    peri = sda_line(0.5 * fas.y * SDA_MUSCLE_FASCICLE_MM, seam, px);
    peri *= 0.27 + 0.35 * smoothstep(-0.33, 0.88, bend.z);
    c *= max(vec3(0.12), vec3(0.72, 0.76, 0.78) + 0.26 * core + 0.22 * (fas.z - 0.5) + grain * vec3(0.24, 0.30, 0.31));
    rough -= grain * 0.045;
    if (closeVis > 0.0) {
      // Myofibrils run along x. Their cut ends read as a stipple on a
      // transverse section and fine broken threads along the muscle.
      vec2 st = crossCut ? q.yz : vec2(q.x, q.z);
      float fine = sda_closeGrain(st, px, crossCut ? vec2(0, 1) : vec2(0),
        crossCut ? vec2(0.172, 0.092) : vec2(0.214, 0.116), crossCut ? vec2(0.34) : vec2(0.75, 0.29));
      float rim = 1.0 - smoothstep(0.0, 0.14, fib.y);
      float light = 0.16 * fine - 0.17 * rim + 0.15 * (0.46 - fib.x);
      c *= 1.0 + closeVis * light * vec3(0.82, 1.21, 1.14);
      c += closeVis * rim * (0.4 + 0.3 * fib.z) * vec3(0.046, 0.033, 0.025);
      rough -= 0.04 * closeVis * fine;
    }
  }
#endif
  c = mix(c, sda_pal(mix(SDA_L_SEPTUM_FASCIA, SDA_L_MUSCLE, 0.55), SDA_H_COLLAGEN), 0.3 * peri);
  return c;
}

// ---- intraepidermal vesicles of the surface (§4.2.2): same hash grid as the surface shading ----------------
// sda_vesicle (structures) gives (rho, height factor); here a lens inside the spinous layer

// ---- organic texture noise: two octaves of value noise on a rotated lattice (design helper). Plain value noise on
// the axis-aligned lattice, thresholded, sections into rectangles on the block faces; rotating the lattice off the
// face axes and adding an octave gives rounded, irregular nests and pigment blotches. Stretched to ~[0, 1].
float sda_fbmR(vec3 p, uint salt) {
  vec3 q = SDA_ROT * p;
  float n = 0.62 * sda_vnoise3(q, salt);
  n += 0.38 * sda_vnoise3(SDA_ROT * q * 2.03 + 17.3, salt ^ 0x5BD1u);
  return clamp(0.5 + (n - 0.5) * 1.9, 0.0, 1.0);
}

// ---- red cells in a vessel lumen (QC A4): 7.8 um biconcave discs (rbcUm 7.8 / 2.2 rim) on a jittered 3D lattice
// (6.2 um, 85 % kept: a section through whole blood shows crowded discs and ovals in plasma). Fades to its mean once a pixel
// approaches a red cell. Returns the red-cell coverage at p (0..1).
float sda_rbc(vec3 p, float px) {
  float vis = 1.0 - smoothstep(0.0015, 0.004, px);
  if (vis <= 0.0) return 0.45;
  vec3 q = p / SDA_RBC_LATTICE_MM;
  vec3 b = floor(q - 0.5);
  float cov = 0.0;
  for (int k = 0; k < 8; k++) {
    vec3 cell = b + vec3(float(k & 1), float((k >> 1) & 1), float(k >> 2));
    uvec3 h = sd_pcg3d(uvec3(ivec3(cell)) ^ uvec3(0xA9A1u, 0xA9A2u, SD_GLOBAL_SEED));
    if (float(h.z >> 8u) / 16777216.0 > 0.85) continue;
    vec3 u = vec3(float(h.x >> 8u), float(h.y >> 8u), float((h.x ^ h.y) >> 8u)) / 16777216.0;
    vec3 c = (cell + 0.5 + 0.5 * (u - 0.5)) * SDA_RBC_LATTICE_MM;
    // disc axis: random direction from the hash
    float th = u.x * 6.2831853;
    float cz = 2.0 * u.y - 1.0;
    vec3 ax = vec3(sqrt(1.0 - cz * cz) * cos(th), sqrt(1.0 - cz * cz) * sin(th), cz);
    vec3 d = (p - c) * 1000.0; // um
    float zz = dot(d, ax);
    float rr = length(d - zz * ax);
    float R = SDA_RBC_D_UM * 0.5;
    // biconcave half thickness: 1.1 um at the rim, ~0.5 um at the centre
    float hz = mix(0.5, 1.1, smoothstep(0.0, 0.75 * R, rr));
    float aaUm = max(0.15, 0.5 * px * 1000.0);
    // Round the thick rim back into the disc in oblique cuts.
    float dist = length(vec2(max(0.0, rr - (R - hz)), zz)) - hz;
    float m = 1.0 - smoothstep(-aaUm, aaUm, dist);
    if (uPalette != 1) m *= 0.72 + 0.28 * smoothstep(0.0, 0.80 * R, rr);
    cov = max(cov, m);
  }
  return mix(0.45, cov, vis);
}
// lumen colour with red cells: plasma (straw, nearly clear) between the discs; at macro zoom the mean blood colour
// whole blood at macro zoom; at cell zoom the discs (RBC palette) in clear straw plasma (serum palette)
vec3 sda_lumen(vec3 blood, vec3 p, float px) {
  vec3 b = sda_pal(blood, SDA_H_RBC);
  // (polish 2) the discs need ~4 px each to draw: between 1.5 and 4 um/px (a x10-x20 magnifier over a blood-filled
  // cut) the 7.5 um discs were 2-px red-on-straw static; the pattern is now full below 1.1 um/px and gone by 2.4
  float vis = 1.0 - smoothstep(0.0011, 0.0024, px);
  if (vis <= 0.0) return b;
  float r = sda_rbc(p, min(px, 0.0014)); // raw disc coverage (its own low-pass stays off; vis fades the pattern)
  vec3 plasma = sda_pal(mix(SDA_L_SERUM, blood, 0.12), mix(SDA_H_SERUM, SDA_H_RBC, 0.15));
  vec3 cell = sda_pal(mix(SDA_L_RBC, blood, 0.4), SDA_H_RBC);
  if (uPalette != 1) plasma = mix(plasma, b, 0.43);
  return mix(b, mix(plasma, cell, r), vis);
}

// ---- naevus / tumour nest lattices (QC F8, F14) -----------------------------------------------------------
// nearest jittered 3D lattice site to q (lattice units): returns its centre (lattice units) and a hash in w
vec4 sda_site3(vec3 q, uint salt) {
  vec3 b = floor(q);
  float best = 1e9;
  vec4 r = vec4(0.0);
  for (int k = 0; k < 27; k++) {
    vec3 cell = b + vec3(float(k % 3) - 1.0, float((k / 3) % 3) - 1.0, float(k / 9) - 1.0);
    uvec3 h = sd_pcg3d(uvec3(ivec3(cell)) ^ uvec3(salt, salt * 7u, SD_GLOBAL_SEED));
    vec3 c = cell + 0.5 + 0.6 * (vec3(float(h.x >> 8u), float(h.y >> 8u), float(h.z >> 8u)) / 16777216.0 - 0.5);
    float d = dot(c - q, c - q);
    if (d < best) {
      best = d;
      r = vec4(c, float((h.x ^ h.z) >> 8u) / 16777216.0);
    }
  }
  return r;
}
// naevus cells inside a nest: cell size cs (um) round nuclei (spindle when spindle > 0); returns nucleus mask
float sda_nestCells(vec3 p, float csUm, float spindle, float px) {
  vec3 q = p * 1000.0 / csUm;
  vec4 st = sda_site3(q, 0xA4C1u);
  vec3 d = (q - st.xyz) * csUm; // um from the cell centre
  float rn = 0.27 * csUm;
  vec3 e = d / vec3(rn * (1.0 + 1.6 * spindle), rn / (1.0 + 0.5 * spindle), rn / (1.0 + 0.5 * spindle));
  float aa = max(0.2, px * 1000.0) / rn;
  return 1.0 - smoothstep(1.0 - aa, 1.0 + aa, length(e));
}

// ---- tumour envelope from the zone rows (§5.4 tumour.* centred on the zone's mask centre) -------------------
// returns coverage (0..1) and the colour of the tumour tissue at p
// env: 1 where p lies inside the dermal envelope of an SCC or naevus (WP2 draws its nest / stroma architecture there)
float sda_tumour(vec3 p, LayerStack s, float px, out vec3 col, out float env) {
  col = vec3(0.0);
  env = 0.0;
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
      // SCC (QC F14): separate nests and tongues (~0.1-0.5 mm) of keratinising squamous cells in a desmoplastic,
      // lymphocyte-rich stroma, with a jagged leading edge; tongues stay connected to the epidermis above. Keratin
      // pearls are occasional concentric eosinophilic whorls (100-300 um) at the centres of large nests only.
      if (p.z < s.dej && p.z > zDeep - 0.06) {
        env = max(env, 1.0 - smoothstep(0.9, 1.0, rho));
        float nzS = sda_fbmR(p / 0.28, 0xA404u + uint(z));
        float jag = sda_vnoise3(p / 0.025, 0xA406u) - 0.5; // ragged infiltrative front
        float lpS = smoothstep(0.25, 0.8, px / 0.12);
        float aaS = max(0.03, px / 0.28);
        float conn = 0.16 * (1.0 - smoothstep(0.0, 0.18, s.dej - p.z)); // tongues hang from the epidermis
        float deep = smoothstep(zDeep + 0.15, zDeep - 0.04, p.z); // the leading edge thins out
        float fld = nzS + conn + 0.18 * jag * (1.0 - lpS) - 0.25 * deep;
        float th = 0.66 - 0.1 * nests;
        float nest = mix(smoothstep(th - aaS, th + aaS, fld), 0.38 * nests, lpS);
        // (H&E: the squamous nests are crowded with nuclei, so purpler than the pink collagen of the stroma around them)
        vec3 sq = sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_PSORIASIS_PLAQUE, 0.25), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.3));
        // pearl: nearest site of a 0.45 mm lattice whose centre lies deep inside a large nest
        vec4 ps = sda_site3(p / 0.45, 0xA407u);
        vec3 pc = ps.xyz * 0.45;
        float pr = (0.05 + 0.1 * ps.w) * pearls; // 100-300 um across
        float inNest = sda_fbmR(pc / 0.28, 0xA404u + uint(z)) + 0.16 * (1.0 - smoothstep(0.0, 0.18, s.dej - pc.z));
        float dpc = length(p - pc);
        if (pr > 0.0 && inNest > th + 0.12 && pc.z < s.dej - 0.05 && pc.z > zDeep && dpc < pr) {
          float rr = dpc / pr;
          float lam = 0.5 + 0.5 * cos(dpc * 1000.0 / 7.0 * 6.2831853); // ~7 um laminae
          lam = mix(lam, 0.5, smoothstep(0.3, 0.8, px * 1000.0 / 7.0));
          vec3 ker = sda_pal(mix(SDA_L_AK_SCALE, SDA_L_STRATUM_CORNEUM, 0.3), SDA_H_STRATUMCORNEUM) * (0.9 + 0.12 * lam);
          sq = mix(sq, ker, (1.0 - smoothstep(0.85, 1.0, rr)) * (1.0 - lp));
          nest = max(nest, 1.0 - smoothstep(0.9, 1.0, rr));
        }
        // inflamed stroma: lymphocytes (~7 um dark round nuclei) crowd the stroma just outside the nests
        float rim = smoothstep(th - 0.2, th - 0.02, fld) * (1.0 - nest);
        float lyN = 0.0;
        if (rim > 0.0 && px < 0.004) {
          vec4 ly = sda_site3(p * 1000.0 / 11.0, 0xA408u);
          lyN = (1.0 - smoothstep(0.28, 0.36, length(p * 1000.0 / 11.0 - ly.xyz))) * step(ly.w, 0.75) * (1.0 - smoothstep(0.002, 0.004, px));
        }
        c = mix(sq, sda_pal(SDA_L_CELL_NUCLEUS * 0.55, SDA_H_NUCLEI), 0.0);
        inV = nest;
        if (rim > 0.0) {
          // the lymphocytes are drawn as stroma tint + nuclei (coverage outside the nests)
          float a = rim * mix(0.3, 0.95 * lyN, 1.0 - smoothstep(0.002, 0.004, px));
          if (a > inV) {
            inV = a;
            c = sda_pal(mix(SDA_L_CELL_NUCLEUS * 0.6, SDA_L_PAPILLARY_DERMIS, 0.35), SDA_H_NUCLEI);
          }
        }
      }
    } else if (k >= 3 && k <= 5) {
      // naevus (QC F8): discrete, evenly sized and spaced round nests with stroma between them, in a symmetric wedge.
      // Junctional nests (~50 um) sit at the DEJ (j, c); dermal nests shrink and space out with depth (c, d); the cells
      // mature downward: 14 um epithelioid with pigment at the top, ~8 um paler spindle cells at the base.
      float zNaevBot = k == 3 ? s.dej - 0.03 : min(s.dej - 0.03, zDeep);
      float dz = clamp((s.dej - p.z) / max(0.05, depth), 0.0, 1.0);
      float best0 = 0.0;
      vec3 cc = vec3(0.0);
      float csTop = 14.0;
      // junctional nests: a 2D lattice on the DEJ (0.11 mm), nest radius 25 um, centred 5 um below the junction
      if (k != 5 && abs(p.z - s.dej) < 0.04) {
        vec4 js = sda_site3(vec3(p.xy / 0.11, 0.5), 0xA409u + uint(z));
        vec2 jc = js.xy * 0.11;
        float jr = 0.022 + 0.006 * js.w;
        float d = length(vec3(p.xy - jc, (p.z - (s.dej - 0.004)) * 1.15));
        float aaJ = max(0.0015, px);
        float m = (1.0 - smoothstep(jr - aaJ, jr + aaJ, d)) * step(0.2, js.w) * step(length(jc - m0.yz) / rad, 1.0);
        if (m > best0) {
          best0 = m;
          float nuc = sda_nestCells(p, csTop, 0.0, px);
          cc = mix(sda_pal(mix(SDA_L_NAEVUS, SDA_L_BASAL_MELANIN_BAND, 0.3), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.25)), sda_pal(SDA_L_MELANOSOME_EU, SDA_H_NUCLEI), 0.75 * nuc);
        }
      }
      // dermal nests: 3D lattice whose spacing grows with depth (0.08 -> 0.13 mm), radius shrinking (30 -> 14 um)
      if (k != 3 && p.z < s.dermTop - 0.005 && p.z > zNaevBot) {
        float sp = mix(0.08, 0.13, dz);
        vec4 ds = sda_site3(p / sp, 0xA40Au + uint(z));
        vec3 dc = ds.xyz * sp;
        float dzc = clamp((s.dej - dc.z) / max(0.05, depth), 0.0, 1.0);
        float dr = mix(0.03, 0.014, dzc) * (0.85 + 0.3 * ds.w);
        float aaD = max(0.0015, px);
        float inside = step(dc.z, s.dermTop - 0.01) * step(zNaevBot, dc.z) * step(length(dc.xy - m0.yz) / rad, mix(1.0, 0.55, dzc));
        float m = (1.0 - smoothstep(dr - aaD, dr + aaD, length(p - dc))) * inside * step(0.12, ds.w);
        if (m > best0) {
          best0 = m;
          float mat = matur * dzc;
          float nuc = sda_nestCells(p, mix(csTop, 8.0, mat), smoothstep(0.6, 1.0, mat), px);
          vec3 cyto = sda_pal(mix(mix(SDA_L_NAEVUS, SDA_L_BASAL_MELANIN_BAND, 0.25), mix(SDA_L_PAPILLARY_DERMIS, SDA_L_CELL_NUCLEUS, 0.3), 0.75 * mat), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.25 - 0.15 * mat));
          cc = mix(cyto, sda_pal(mix(SDA_L_MELANOSOME_EU, SDA_L_CELL_NUCLEUS * 0.6, mat), SDA_H_NUCLEI), mix(0.75, 0.6, mat) * nuc);
        }
      }
      // at macro zoom (nest below ~3 px) the pattern fades to a faint mean tint of the wedge
      float lpN = smoothstep(0.004, 0.012, px);
      float wedge = step(p.z, s.dej + 0.01) * step(zNaevBot, p.z);
      env = max(env, wedge * step(p.z, s.dermTop - 0.005) * (1.0 - smoothstep(0.9, 1.0, rho)));
      inV = mix(best0, wedge * (k == 3 ? 0.25 : 0.3) * nests, lpN);
      c = mix(cc, sda_pal(mix(SDA_L_NAEVUS, SDA_L_PAPILLARY_DERMIS, 0.5 * matur * dz), mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.4)), lpN);
      if (inV <= 0.0) c = vec3(0.0);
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
vec3 sda_kindColour(int kind, float rn, float idh, vec3 p, vec3 axis, vec3 bg, float px, float rad, out float rough) {
  rough = 0.5;
  bool he = uPalette == 1;
  bool artery = kind == SDA_K_ARTERIOLE || kind == SDA_K_VERTICAL_ARTERIOLE;
  bool venule = kind == SDA_K_VENULE || kind == SDA_K_VERTICAL_VENULE;
  if (artery || venule || kind == SDA_K_CAPILLARY || kind == SDA_K_BASKET) {
    // Keep the external radius and blood palette. At close range, small
    // variations in wall thickness follow the tissue across adjacent cuts.
    float lum = venule ? 0.78 : 0.55;
    if (venule) rough = 0.35;
    vec3 blood = artery ? SDA_L_ARTERIOLE : (venule ? SDA_L_VENULE : SDA_L_CAPILLARY);
    vec3 wall = sda_pal(mix(blood, venule ? SDA_L_RETICULAR_DERMIS : SDA_L_PAPILLARY_DERMIS, artery ? 0.5 : 0.55), SDA_H_COLLAGEN * (venule ? 0.88 : 0.85));
    float vis = 1.0 - smoothstep(0.00065, 0.0022, px);
    if (vis <= 0.0 || he) return rn < lum ? sda_lumen(blood, p, px) : wall;
    vec2 uv = vec2(p.x + 0.83 * p.y, p.z + 0.32 * p.x - 0.28 * p.y);
    vec3 folds = sda_flow(uv / max(0.003, 0.62 * rad), 0xAD40u);
    vec3 grain = sda_flow(uv / 0.00092, 0xAD41u);
    lum += vis * (0.065 * folds.x + 0.012 * grain.y);
    float depth = (rn - lum) / (1.0 - lum);
    float aa = 0.5 * px / max(rad, 0.0001) + 0.032 * vis;
    vec3 col = wall;
    if (rn < lum + aa) {
      // Reduced transmission against the vessel lining.
      col = sda_lumen(blood, p, px);
      col *= 1.0 + vis * (0.19 * folds.z + 0.12 * grain.x - 0.14 - 0.51 * smoothstep(0.35 * lum, lum, rn));
    }
    if (rn > lum - aa) {
      // Broken circumferential highlights across the wall, blending into
      // the collagen at its outer margin.
      float band = sin(14.0 * depth + folds.y * 2.2 + 0.33 * grain.x);
      float rim = smoothstep(0.40, 1.0, depth + 0.09 * folds.z);
      wall *= 1.0 + vis * (0.16 * grain.z + 0.20 * folds.y + 0.11 * band - 0.43 * (1.0 - smoothstep(0.0, 0.48, depth)));
      wall = mix(wall, bg, vis * 0.88 * rim);
      col = mix(col, wall, smoothstep(lum - aa, lum + aa, rn));
    }
    return col;
  }
  if (kind == SDA_K_VEIN) {
    float lum = 0.88;
    rough = 0.35;
    vec3 wall = sda_pal(mix(SDA_L_VENULE, SDA_L_RETICULAR_DERMIS, 0.55), SDA_H_COLLAGEN * 0.88);
    // Keep the registered vessel diameter. Vary the inner wall in tissue
    // coordinates so neighbouring slices share the same eccentric lumen.
    vec2 uv = vec2(0.27 * p.x + p.y, p.z);
    vec3 bend = sda_flow(uv / 0.51, 0xA525u);
    lum = clamp(lum + 0.115 * bend.x - 0.14 * bend.y * bend.y, 0.68, 0.96);
    if (he) return rn < lum ? sda_lumen(SDA_L_VENULE, p, px) : wall;
    // At block scale the longer optical path through the middle of a
    // blood column absorbs more light. Leave individual red cells intact.
    float vis = smoothstep(0.0024, 0.006, px);
    float rim = smoothstep(0.3, lum, rn);
    vec3 blood = sda_lumen(SDA_L_VENULE, p, px);
    // The meniscus follows the measured wall. Uneven transmission near
    // its rim, with an intermittent wet reflection inside that contour.
    vec3 flow = sda_flow(uv / 0.17, 0xA526u);
    blood *= 1.0 + vis * (0.92 * rim - 0.56 + 0.18 * flow.x);
    float glint = sda_line((rn - lum + 0.095 + 0.035 * flow.y) * rad, 0.016, px);
    blood += vis * glint * smoothstep(0.25, 0.75, flow.z) * vec3(0.12, 0.05, 0.04);
    wall *= 1.0 + vis * (0.34 * flow.y - 0.38 * (1.0 - smoothstep(lum, 1.0, rn)));
    wall = mix(wall, bg, 0.65 * smoothstep(lum, 1.0, rn));
    rough -= vis * (0.13 - 0.1 * rim);
    float aa = max(0.0001, 0.5 * px / max(0.001, rad));
    return mix(blood, wall, smoothstep(lum - aa, lum + aa, rn));
  }
  if (kind == SDA_K_LYMPH_INITIAL || kind == SDA_K_LYMPH_COLLECTOR) {
    // The surrounding stroma remains visible through the clear fluid.
    // Let the thin lining recede into it rather than drawing a white disc.
    vec3 flow = sda_flow(vec2(p.x + p.y, p.z - 0.31 * p.x) / 0.024, 0xA52Au);
    float r = rn + 0.055 * flow.x;
    float wall = smoothstep(0.78, 0.94, r);
    vec3 lumen = mix(bg, sda_pal(SDA_L_LYMPHATIC, SDA_H_SERUM), he ? 0.65 : 0.25 + 0.08 * flow.y);
    vec3 lining = sda_pal(mix(bg, SDA_L_SEPTUM_FASCIA, 0.24), SDA_H_COLLAGEN);
    rough = 0.3;
    return mix(lumen, lining, wall) * (1.0 - 0.14 * wall * (1.0 - smoothstep(0.92, 1.0, r)));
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
    // a vellus shaft (10 um radius) is pale, nearly unpigmented; terminal shafts (22.5 um) mid-brown (QC A16, WP3 request)
    vec3 hc = rad < 0.015 ? SDA_L_HAIR_VELLUS : SDA_L_HAIR_MID;
    if (!he && px < 0.0026) {
      vec3 across = p - axis * dot(p, axis);
      float strand = sda_vnoise3(across / max(0.0024, 2.0 * px), 0xA51Cu);
      float vis = 1.0 - smoothstep(0.00065, 0.0026, px);
      hc *= 1.0 + vis * (0.42 * (strand - 0.5) + 0.17 - 0.31 * rn);
    }
    return rn > 0.85 ? sda_pal(hc * 1.08, SDA_H_STRATUMCORNEUM) : sda_pal(hc, mix(SDA_H_STRATUMCORNEUM, SDA_H_NUCLEI, 0.15));
  }
  if (kind == SDA_K_FOLLICLE || kind == SDA_K_ISTHMUS || kind == SDA_K_BULGE || kind == SDA_K_CATAGEN_CORD) {
    // outer root sheath (pale, glycogen-rich) inside the connective-tissue sheath
    vec3 ors = sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_CELL_CYTOPLASM, 0.35), mix(SDA_H_CYTOPLASM, SDA_H_FAT, 0.35));
    // (FF-V3, shading only) the sac was pale on pale against the dermis: the outermost (basal, palisaded) root-sheath
    // cells and the connective-tissue sheath are toned down so the follicle's outline reads; H&E unchanged
    float seam = he ? 0.0 : smoothstep(0.7, 0.86, rn);
    // (LM, living, shading only) the root sheath a shade deeper (x0.9) so the near-white club it holds, the hair shaft
    // and the gland read against it; it stays lighter than the papillary dermis
    if (!he) ors *= 0.9;
    // (LM) the secondary germ of a resting follicle and the catagen cord (CATAGEN_CORD): small, tightly packed basaloid
    // cells, so a denser, slightly lilac tone with crowded nuclei (~7 um cells) where the ORS is pale and glycogen-clear
    if (kind == SDA_K_CATAGEN_CORD) {
      vec3 cv = sda_voronoi2((p.xz + p.yz) / 0.007, 0xA50Bu);
      float nuc = (1.0 - smoothstep(0.22, 0.34, cv.x)) * (1.0 - smoothstep(0.3, 0.7, px / 0.007));
      ors = mix(ors, sda_pal(SDA_L_CELL_NUCLEUS, SDA_H_NUCLEI), he ? 0.3 : 0.26);
      ors = mix(ors, sda_pal(SDA_L_CELL_NUCLEUS * 0.8, SDA_H_NUCLEI * 0.85), 0.45 * nuc);
    }
    vec3 sheath = sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN) * (he ? 1.0 : 0.74);
    if (!he && px < 0.0026) {
      // Resolve the epithelium under the fibrous outer rim. Use a continuous
      // tissue field so nearby cuts and adjacent capsule segments agree.
      vec2 uv = vec2(p.x - 0.79 * p.y, p.z + 0.2 * p.y);
      vec3 cell = sda_flow(uv / 0.007, 0xA51Eu);
      vec3 grain = sda_flow((uv + cell.xy * 0.001) / 0.0019, 0xA51Fu);
      float vis = 1.0 - smoothstep(0.0008, 0.0026, px);
      float dark = smoothstep(0.28, 0.76, cell.z + 0.13 * grain.y);
      ors *= 1.0 + vis * (0.13 * cell.x + 0.13 * grain.x - (0.29 + 0.25 * seam) * dark);
      sheath *= 1.0 + vis * (0.16 * grain.z + 0.13 * cell.y);
      sheath = mix(sheath, bg, vis * 0.65 * smoothstep(0.91, 1.0, rn));
    }
    return mix(ors * (1.0 - 0.14 * seam), sheath, smoothstep(0.88, 0.94, rn));
  }
  if (kind == SDA_K_INFUNDIBULUM) {
    if (rn < 0.4) return sda_pal(mix(SDA_L_STRATUM_CORNEUM, SDA_L_SEBUM, 0.4), SDA_H_STRATUMCORNEUM);
    return sda_pal(SDA_L_VIABLE_EPIDERMIS, SDA_H_CYTOPLASM);
  }
  if (kind == SDA_K_BULB) {
    // matrix with the pigmented cap (anagen)
    return rn < 0.75 ? sda_pal(SDA_L_HAIR_BULB, mix(SDA_H_CYTOPLASM, SDA_H_NUCLEI, 0.55)) : sda_pal(mix(SDA_L_VIABLE_EPIDERMIS, SDA_L_CELL_CYTOPLASM, 0.3), SDA_H_CYTOPLASM);
  }
  if (kind == SDA_K_HAIR_PAPILLA) {
    // (LM) a compact ball of papilla fibroblasts: their nuclei (~9 um apart) speckle it at meso zoom
    vec3 cv = sda_voronoi2((p.xz + p.yz) / 0.009, 0xA50Cu);
    float nuc = (1.0 - smoothstep(0.24, 0.36, cv.x)) * (1.0 - smoothstep(0.3, 0.7, px / 0.009));
    vec3 pc = sda_pal(SDA_L_HAIR_PAPILLA, mix(SDA_H_COLLAGEN, SDA_H_NUCLEI, 0.2));
    pc = mix(pc, sda_pal(mix(SDA_L_HAIR_PAPILLA, SDA_L_CELL_NUCLEUS, 0.6) * 0.66, SDA_H_NUCLEI), 0.65 * nuc);
    // its basement membrane / glassy sheath: a thin collagen rim (~1.5 px, never under 1.5 um)
    float w = max(1.5 * px, 0.0015) / max(rad, 1e-6);
    return mix(pc, sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN) * (he ? 1.0 : 0.74), smoothstep(1.0 - 1.3 * w, 1.0 - 0.3 * w, rn));
  }
  if (kind == SDA_K_CLUB) {
    vec3 cc = sda_pal(SDA_L_HAIR_CLUB, SDA_H_STRATUMCORNEUM);
    if (he) return cc;
    // (LM, living, shading of the palette's hairClub only) dead, unpigmented keratin: brighter than the glycogen-pale
    // sheath around it (it read grey on peach), with fibrils along the hair axis (~2.5 um, as the cortex it ends) and
    // a crisp 1-2 px trichilemmal-keratin outline instead of FF-V3's broad grey rim
    vec3 u = normalize(cross(axis, abs(axis.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)));
    vec3 v = cross(axis, u);
    float fib = sd_valueNoise2(vec2(dot(p, u), dot(p, v)) / 0.0025, 0xA50Du);
    float fv = 1.0 - smoothstep(0.35, 0.8, px / 0.0025);
    cc *= 1.32 + 0.1 * fv * fib; // > 1 on purpose: the face's tone mapping compresses it to a near-white cream
    float w = max(1.5 * px, 1e-6) / max(rad, 1e-6);
    float rim = smoothstep(1.0 - 1.6 * w, 1.0 - 0.4 * w, rn);
    return mix(cc, sda_pal(SDA_L_HAIR_CLUB * vec3(0.78, 0.74, 0.68), SDA_H_STRATUMCORNEUM), 0.8 * rim);
  }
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

// intraspinous vesicle cavity coverage at p (0..1): lens between floor (basal + one spinous row) and roof (granular
// layer) under a surface vesicle dome; the lens fills the column at the dome centre and thins to the rim
float sda_vesicleCavity(vec3 p, LayerStack s, ZoneF f, float px) {
  vec2 ves = sda_vesicle(p.xy, f);
  if (ves.y <= 0.0) return 0.0;
  float flo = min(s.sbTop + 0.006, s.sgBot - 0.004);
  float roof = s.sgBot;
  float zc = 0.5 * (flo + roof);
  float hh = 0.5 * (roof - flo) * smoothstep(0.0, 0.35, ves.y);
  float aa = max(0.0005, 0.5 * px);
  return 1.0 - smoothstep(hh - aa, hh + aa, abs(p.z - zc));
}

// ---- layer colours ------------------------------------------------------------------------------------------
#ifndef SDA_SECTION_LITE
// Soft cross sections of aligned fibres. In bundle coordinates the long
// dimension is along the lay. Shorter, finer strands inherit the same bend,
// so the crests keep their striations as they dive between adjacent bundles.
float sda_collagenLay(vec2 uv, float px, uint seed) {
  vec3 ridge = sda_flow(uv / vec2(3.8, 0.54), seed);
  float fibre = 0.0;
  if (px < 0.13) {
    // A low-amplitude crimp is shared by adjacent strands, but the
    // phase and depth of each fold drift along their course.
    float wave = sin(6.2 * uv.x + ridge.z * 2.3 + 1.7 * uv.y);
    vec2 v = vec2(uv.x, uv.y + 0.09 * ridge.y + wave * (0.034 + 0.018 * ridge.x));
    vec3 strand = sda_flow(v / vec2(1.2, 0.091), seed + 1u);
    fibre = strand.x * (1.0 - smoothstep(0.04, 0.13, px));
    if (px < 0.043) {
      v.y += 0.021 * strand.z + 0.007 * sin(17.0 * v.x + 5.0 * strand.y);
      fibre += 0.74 * sd_valueNoise2(v / vec2(0.26, 0.029), seed + 2u) * (1.0 - smoothstep(0.012, 0.043, px));
    }
  }
  return 0.92 * ridge.x + 0.64 * fibre;
}

// Matrix between the explicit WP4 bundle slices. Two crossing populations
// crimp at different wavelengths and trade prominence in patches. All
// projections use world coordinates to keep the weave fixed while orbiting.
float sda_collagenMatrix(vec3 q, float px) {
  vec2 a = vec2(q.x + 0.71 * q.y, q.z + 0.21 * q.x + 0.37 * q.y);
  vec2 b = vec2(0.81 * q.x - q.y, q.z - 0.48 * q.x - 0.23 * q.y);
  vec3 bend = sda_flow(vec2(q.x - 0.85 * q.y, q.z + 0.19 * q.x) / 4.2, 0xAD01u);
  vec3 crimp = sda_flow(vec2(0.69 * q.x + q.y, q.z - 0.31 * q.y) / 1.36, 0xAD02u);
  a.y += 1.04 * bend.x + 0.24 * crimp.y;
  b.y += 1.28 * bend.y + 0.31 * crimp.x;
  float first = sda_collagenLay(a, px, 0xAD10u);
  float second = sda_collagenLay(b, px, 0xAD20u);
  float front = smoothstep(-0.35, 0.35, bend.z + 0.29 * crimp.z + 0.27 * (second - first));
  float grain = 0.0;
  if (px < 0.036) {
    // Irregular cut ends and very fine variations in the ground substance.
    vec2 uv = vec2(q.x + 0.79 * q.y - 0.38 * q.z, q.z + 0.27 * q.x - 0.45 * q.y);
    grain = sd_valueNoise2(uv / 0.021, 0xAD30u) * (1.0 - smoothstep(0.008, 0.036, px));
  }
  float weave = mix(first, second, front) + 0.33 * grain;
  return clamp(weave - 0.12, -1.48, 1.34);
}
#endif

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
      // (QC F21) scale is laminated roughly horizontally and fills the furrows: only the lamellae just above the
      // compact SC follow the skin lines; the imprint fades over ~40 um, higher lamellae lie flat
      float zRef = scaleTop - sd_surfaceHeight(p.xy) * smoothstep(0.0, 0.04, p.z - scaleTop);
      // Overlapping fragments of scale separate unevenly above the SC.
      // At a follicle, show the gradient through the cloudy collection.
      vec2 uv = vec2(p.x + p.y, p.z - zRef);
      vec3 drift = sda_flow(uv / vec2(0.086, 0.037), 0xA61Du);
      float air = int(ZF_SURFACE_SCALE_KIND(f) + 0.5) == 1 ? sda_line(fract((uv.y + 0.004 * drift.x) / 0.006) - 0.5, 0.12, px / 0.006) : 0.0;
      c = extra * (1.0 - air * (0.14 + 0.09 * drift.y));
#ifndef SDA_SECTION_LITE
      if (!he) {
        float dust = sda_closeGrain(uv + drift.xy * 0.004, px, vec2(1, 0), vec2(0.634, 0.073), vec2(0.47, 0.20));
        c *= 1.0 + (0.085 * dust + 0.07 * drift.z) * (1.0 - smoothstep(0.002, 0.007, px));
        if (halo > 0.0) c = mix(c, SDA_L_VIABLE_EPIDERMIS, 0.21 + 0.12 * drift.y);
      }
#endif
      rough = 0.8;
    }
    return c;
  }
  if (layer == SD_LAYER_BLISTER) {
    rough = 0.1;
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
    // In a cut through the basal row, pigment collects along its lower
    // contour. Anchor the gradient to the undulating junction in mm.
    if (!he) c *= 1.0 - vec3(0.17, 0.23, 0.28) * min(mel, 1.0) * (1.0 - smoothstep(0.004, 0.012, hAbove));
    // spongiosis: intercellular fluid makes the spinous layer paler and bluish
    float sp = ZF_EPI_SPONGIOSIS(f);
    if (sp > 0.0 && layer == SD_LAYER_SS) {
      float pool = sda_vnoise3(p / 0.028, 0xA603u);
      c = mix(c, sda_pal(SDA_L_INTERSTITIAL_FLUID, SDA_H_SERUM), (0.1 + 0.5 * pool) * sp);
    }
    // atypia: from the basal layer up (fraction of the viable thickness): crowded, darker, disordered cells
    float at = ZF_EPI_ATYPIA(f);
    if (at > 0.0 && p.z < s.dej + at * (s.scBot - s.dej)) {
      float n = mix(sda_vnoise3(p / 0.01, 0xA602u), 0.5, smoothstep(0.3, 1.0, px / 0.01));
      c = mix(c, sda_pal(mix(SDA_L_CELL_NUCLEUS, SDA_L_BASAL_MELANIN_BAND, 0.3), SDA_H_NUCLEI), 0.25 + 0.2 * n);
    }
    // Microvesicles use the stable candidate sites in sdm_pathology. A second
    // grid here would slide as density changes and show through intact cells.
    // surface vesicles (QC F10): intraepidermal (never subepidermal, §7.3) fluid cavities inside the spinous layer
    // under each vesicle dome: a floor of basal + suprabasal keratinocytes, a roof of granular cells and SC, thin
    // stretched keratinocyte strands (multilocular). sda_vesicleCavity also keeps the cell mosaic out of the fluid.
    float vcav = sda_vesicleCavity(p, s, f, px);
    if (vcav > 0.0) {
      float strand = sda_line(sda_vnoise3(vec3(p.xy / 0.05, p.z / 0.03), 0xA605u) - 0.5, 0.03, px / 0.05) * 0.6;
      vec3 fluid = sda_pal(mix(SDA_L_INTERSTITIAL_FLUID, SDA_L_SERUM, 0.3), SDA_H_SERUM);
      c = mix(c, mix(fluid, sda_pal(SDA_L_VIABLE_EPIDERMIS, SDA_H_CYTOPLASM), strand), vcav);
    }
    rough = 0.45; // moist, translucent
    return c;
  }
  if (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) {
    bool pap = layer == SD_LAYER_PAPILLARY;
    vec3 c = pap ? sda_pal(SDA_L_PAPILLARY_DERMIS, mix(SDA_H_COLLAGEN, vec3(1.0), 0.3)) : sda_pal(SDA_L_RETICULAR_DERMIS, SDA_H_COLLAGEN);
    float coll = ZF_DERMIS_COLLAGEN(f);
    if (!pap && px < 0.45 * SDA_COLLAGEN_MM) {
      // interwoven collagen bundles (basket weave), visible from ~1 px per bundle
      // (polish) the weave needs ~4 px per 20 um bundle to draw cleanly: between 1 and 3 px it was pixel noise
      // ('sandpaper' dermis at 3-6 mm fields); it now fades in from 9 um/px and is full below 2.4 um/px
      float vis = 1.0 - smoothstep(0.12, 0.45, px / SDA_COLLAGEN_MM);
      vec3 q = p / SDA_COLLAGEN_MM;
      // two bundle families running obliquely in planes parallel to the surface (lattice rotated off the face axes, so
      // a face does not section them into rectangles)
      vec2 r1 = mat2(0.80, 0.60, -0.60, 0.80) * q.xy;
      vec2 r2 = mat2(0.60, -0.80, 0.80, 0.60) * q.xy;
      float b1 = sda_vnoise3(vec3(r1.x * 0.25, r1.y, q.z * 1.2 + 0.37 * r1.x), 0xA701u);
      float b2 = sda_vnoise3(vec3(r2.x * 0.25, r2.y, q.z * 1.2 - 0.29 * r2.x), 0xA702u);
      float bundle = max(b1, b2);
      // (QC A4) bundles 10-40 um with clefts between them: a visible weave at cell zoom (was 7-15 % contrast)
      // (look-dev) the clefts between the bundles hold ground substance and blood: they darken warm, not grey
      if (he) {
        c *= vec3(1.0) - vis * (0.13 + 0.08 * (1.0 - min(coll, 1.0))) * smoothstep(0.3, 0.75, bundle);
        c = mix(c, sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN * 1.06), 0.35 * vis * smoothstep(0.62, 0.8, bundle));
      } else {
        // (polish) living colours: the pearly bundles ARE the tissue colour and the clefts between them (ground
        // substance, capillaries) are the darker, warmer network. The old shading darkened the bundle flanks and
        // whitened their cores, which read as white dots scattered on grey ('snow') instead of a weave.
        float cleft = 1.0 - smoothstep(${glf(STYLE.section.weave[0])}, ${glf(STYLE.section.weave[1])}, bundle);
        // at cell zoom WP4 draws the exact bundle slices (pearly discs and bands) over this layer: the ground between
        // them is then ground substance everywhere, a shade darker and warmer, so the bundles stand off it
        float seamVis = 1.0 - smoothstep(0.03, 0.14, px / SDA_COLLAGEN_MM);
        cleft = mix(cleft, 0.6 + 0.4 * cleft, seamVis);
        c *= vec3(1.0) - vis * (${glf(STYLE.section.weave[2])} + 0.1 * (1.0 - min(coll, 1.0))) * cleft * vec3(0.72, 1.0, 1.15);
        // (a broad dome, not a thresholded core: at cell zoom the old hard-edged highlight drew 20 um 'bubbles')
        c = mix(c, sda_pal(SDA_L_COLLAGEN_BUNDLE, SDA_H_COLLAGEN * 1.06), 0.16 * vis * smoothstep(0.5, 1.0, bundle));
      }
    }
#ifndef SDA_SECTION_LITE
    float fibreSpan = (pap ? 0.42 : 1.0) * SDA_COLLAGEN_MM;
    float resolved = 1.0 - smoothstep(0.055, 0.16, px / fibreSpan);
    if (resolved > 0.0) {
      float strand = sda_collagenMatrix(p / fibreSpan, px / fibreSpan);
      float weight = resolved * min(1.0, coll) * (pap ? 0.61 : 1.0);
      // Pearly crests and warm recesses in living tissue. In stain the
      // denser fibres absorb more eosin. Leave the hue to the palette.
      if (he) c *= 1.0 - weight * 0.19 * strand;
      else c *= vec3(1.0) + weight * (vec3(0.40, 0.48, 0.51) * strand - vec3(0.075, 0.085, 0.071));
    }
#endif
    // elastic fibres (~2 um, wavy, between the bundles; thinner oxytalan fibres rise toward the DEJ in the papillary
    // dermis): visible from ~1 px per fibre; refractile yellowish in living colour, faintly glassy in H&E
    // (H&E does not stain elastic fibres: they stay invisible there, as on a real H&E slide; living tissue shows them
    // as faint refractile yellowish threads; the oxytalan fibres of the papillary dermis are sparse and finer)
    float evis = he ? 0.0 : (1.0 - smoothstep(0.5, 1.2, px / SDA_ELASTIC_MM)) * (1.0 - 0.6 * clamp(ZF_DERMIS_ELASTOSIS(f), 0.0, 1.0)) * (pap ? 0.45 : 1.0);
#ifndef SDA_SECTION_LITE
    // WP4 supplies the resolved elastic fibres. Cross-fade out the
    // approximate network before broad noise contours become visible.
    if (!pap) evis *= smoothstep(0.00065, 0.0019, px);
#endif
    if (evis > 0.0) {
      vec3 eq = pap ? vec3(p.xy / 0.012, p.z / 0.06) : vec3(p.x / 0.05, p.y / 0.05, p.z / 0.02);
      float en = sda_vnoise3(eq, pap ? 0xA706u : 0xA707u) - 0.5;
      float ew = (pap ? 0.6 : 1.0) * SDA_ELASTIC_MM * 0.5 / (pap ? 0.012 : 0.03); // half width in noise units (approx.)
      float fib = sda_line(en, ew * 0.5, px / (pap ? 0.012 : 0.03) * 0.5) * step(pap ? 0.6 : 0.35, sda_vnoise3(eq * 0.37 + 5.1, 0xA708u));
      c = mix(c, sda_pal(SDA_L_ELASTIC_FIBRE, mix(SDA_H_COLLAGEN, SDA_H_ELASTOSIS, 0.25) * 1.05), 0.55 * evis * fib);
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
    if (wet > 0.0) {
      float pocket = sda_vnoise3(p / vec3(0.046, 0.046, 0.022), 0xA7051u);
      c = mix(c, sda_pal(SDA_L_INTERSTITIAL_FLUID, SDA_H_SERUM), wet * (0.4 + 1.35 * pocket));
    }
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
      vec3 sc = sda_pal(mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE_SECTION, ZF_WOUND_MATURITY(f)), SDA_H_COLLAGEN * 1.03);
      c = mix(c, sc * (0.95 + 0.08 * st), scar);
    }
    rough = pap ? 0.5 : 0.52;
#ifndef SDA_SECTION_LITE
    if (!he) {
      float strands = sda_grain(p, px, vec2(1, 1), vec2(0.218, 0.131), vec2(3.8, 1.9));
      float strength = (pap ? 0.55 : 1.0) * min(coll, 1.0) * (1.0 - scar);
      c *= vec3(1.0) + strength * (strands * vec3(0.14, 0.24, 0.25) - vec3(0.055, 0.23, 0.22));
      rough -= strength * (0.07 + 0.04 * strands);
    }
#endif
    return c;
  }
  if (layer == SD_LAYER_SAT || layer == SD_LAYER_DAT) {
    rough = 0.3; // buttery, wet
#ifdef SDA_SECTION_LITE
    vec3 fat = sda_packing(SDA_ROT * (p / vec3(0.46, 0.46, 0.56)));
    float crease = 1.0 - smoothstep(0.24, 0.82, fat.x);
    return sda_pal(SDA_L_SUBCUTANEOUS_FAT, SDA_H_FAT) * (0.93 + 0.34 * fat.z + 0.4 * fat.y - 0.41 * crease);
#else
    bool dat = layer == SD_LAYER_DAT;
    vec3 q = p;
    // The two palettes share the same displaced septa. Keep boundary
    // points inside the seed index and reduce deflection in flatter DAT.
    vec3 flow = sda_flow(vec2(p.x - 0.83 * p.y, p.z + 0.35 * p.y) / 0.68, 0xA811u);
    vec3 fine = sda_flow(vec2(p.x + 0.75 * p.y + 0.57 * p.z, p.z - 0.52 * p.x) / 0.225, 0xA812u);
    vec3 delta = 0.23 * flow + 0.045 * fine;
    q.xy += delta.xy * smoothstep(vec2(0), vec2(0.4), 5.0 - abs(p.xy));
    q.z += delta.z * (dat ? 0.37 : 1.0);
    vec3 fv = sda_fat(q, dat);
    vec3 fat = sda_pal(mix(SDA_L_FAT_LO, SDA_L_FAT_HI, fv.y), SDA_H_FAT);
    float hw = 0.5 * (dat ? SDA_DAT_SEPTUM_MM : SDA_SAT_SEPTUM_MM);
    float sept = sda_line(fv.x, hw, px);
    if (!he) {
      float grain = sda_grain(q, px, vec2(1, 0), vec2(0.634, 0.073), vec2(5.7, 4.2));
      float edge = dat ? min(s.sfBot - p.z, p.z - s.datBot) : min(s.dermBot - p.z, p.z - s.satBot);
      float rim = 1.0 - smoothstep(0.0, dat ? 0.12 : 0.22, min(edge, fv.x));
      vec3 packedPos = SDA_ROT * (q / (dat ? vec3(0.61, 0.61, 0.34) : vec3(0.46, 0.46, 0.56)));
      vec3 lob = sda_packing(packedPos);
      float fold = 1.0 - smoothstep(0.22, 0.91, lob.x);
      float relief = 0.17 - 0.36 * fold - 0.28 * rim + 0.42 * lob.y + 0.38 * (lob.z - 0.59);
      relief = clamp(relief, -0.59, 0.46);
      fat *= max(vec3(0.14), vec3(1.02, 1.04, 1.38) + relief * vec3(0.77, 1.0, 1.35) + grain * vec3(0.17, 0.21, 0.38));
      sept = sda_line(fv.x, hw * (1.0 + 0.52 * fine.x + 0.58 * fold), px);
      sept *= clamp(0.68 + grain * 0.18 + 0.23 * fine.z, 0.22, 1.0);
      rough = clamp(0.32 - 0.21 * relief - 0.04 * grain, 0.19, 0.52);
      // Collagen from the fascial surfaces fans into the lobular septa.
      // Offset the fibres obliquely with distance, then taper at the tips.
      float gap = dat ? edge : p.z - s.satBot;
      if (gap < 0.47) {
        float along = (p.x - 0.83 * p.y) + gap * (0.87 + fine.y);
        vec3 fan = sda_flow(vec2(along / 0.20, 3.2 * gap + p.y * 0.5), 0xA816u);
        float reach = 0.22 + 0.16 * fan.y + 0.09 * rim;
        float branch = sda_line(0.14 * fan.x, 0.019, px);
        float root = 1.0 - smoothstep(0.0, reach, gap);
        float collagen = root * (0.38 + 0.55 * branch + 0.14 * fine.z);
        fat = mix(fat, SDA_L_SEPTUM_FASCIA * (0.91 + 0.16 * grain), clamp(collagen, 0.0, 1.0));
      }
    }
    return mix(fat, sda_pal(SDA_L_SEPTUM_FASCIA, SDA_H_COLLAGEN), sept);
#endif
  }
  if (layer == SD_LAYER_SF || layer == SD_LAYER_DF) {
    bool deep = layer == SD_LAYER_DF;
    rough = deep ? 0.2 : 0.26;
    vec3 c = deep ? sda_deepFascia(p, s, px) : sda_pal(SDA_L_SEPTUM_FASCIA, SDA_H_COLLAGEN * 0.95);
    float vis = 0.0;
#ifndef SDA_SECTION_LITE
    if (!he) {
      vis = smoothstep(0.0009, 0.004, px);
      float thick = max(0.001, deep ? s.datBot - s.dfBot : s.satBot - s.sfBot);
      float t = ((deep ? s.datBot : s.satBot) - p.z) / thick;
      vec3 drift = sda_flow(vec2((p.x - 0.78 * p.y) / 0.76, 2.2 * t + 0.31 * p.y), 0xA802u);
      // Vary the spacing and length of the loose interfaces. They split
      // into separate strands instead of outlining the slab boundaries.
      float arc = t + 0.68 * t * (1.0 - t) * drift.x;
      vec3 q = vec3(p.xy, -arc * thick);
      float strands = sda_grain(q, px, vec2(0, 0), vec2(0.214, 0.116), vec2(5.2, 2.1));
      if (vis < 1.0) {
        vec2 uv = vec2(p.x - 0.81 * p.y, -arc * thick);
        vec3 wave = sda_flow(uv / vec2(0.19, 0.061), 0xA803u);
        uv.y += 0.013 * wave.x + 0.022 * drift.z;
        float threadGrain = sda_closeGrain(uv, px, vec2(0), vec2(0.214, 0.116), vec2(0.98, 0.33));
        float fibrils = sd_valueNoise2(uv / vec2(0.07, 0.0027), 0xA804u);
        float light = 0.13 * threadGrain + 0.11 * wave.y + 0.10 * fibrils;
        c *= 1.0 + (1.0 - vis) * light * vec3(0.75, 0.96, 1.1);
        rough += (1.0 - vis) * (0.05 - 0.06 * light);
      }
      float seam = min(abs(arc - 0.31 - 0.085 * drift.y), abs(arc - 0.69 - 0.11 * drift.z));
      float split = sda_line(seam * thick, 0.017 + 0.008 * drift.z, px);
      float top = 1.0 - smoothstep(0.0, 0.34 + 0.19 * drift.y, t);
      float bottom = smoothstep(0.66 + 0.21 * drift.z, 1.0, t);
      float thread = 0.45 + 0.28 * drift.x;
      c = mix(c, SDA_L_SUBCUTANEOUS_FAT, vis * thread * (top + (deep ? 0.0 : bottom)));
      if (deep) c = mix(c, SDA_L_MUSCLE, vis * bottom * thread);
      c *= 1.0 - vis * (split * vec3(0.22, 0.36, 0.42) * (0.67 + 0.47 * drift.z) + 0.17 * drift.y);
      rough += 0.04 * vis - 0.032 * strands;
      c *= 1.0 - vis * vec3(0.05, 0.10, 0.12) + 0.26 * strands;
    }
#endif
    if (!deep && vis < 1.0) {
      float st = sda_vnoise3(vec3(p.xy / 0.5, p.z / 0.02), 0xA801u);
      c *= mix(0.96 + 0.05 * st, 1.0, vis);
    }
    return c;
  }
  float rm;
  vec3 mc = sda_muscle(p, px, rm);
#ifndef SDA_SECTION_LITE
  if (!he && s.dfBot - p.z < 0.24) {
    float gap = s.dfBot - p.z;
    vec3 flow = sda_flow(vec2(2.3 * p.x + p.y, 3.3 * p.y + 5.0 * gap), 0xA817u);
    float bridge = 1.0 - smoothstep(0.0, 0.13 + 0.11 * flow.y, gap);
    mc = mix(mc, SDA_L_SEPTUM_FASCIA, bridge * (0.22 + 0.18 * flow.x));
  }
#endif
  rough = rm;
  return mc;
}

// ---- wound fill classes (core/wound.js, LR-2) --------------------------------------------------------------
vec3 sda_woundColour(int fill, vec3 p, ZoneF f, LayerStack s, float px, out float rough) {
  rough = 0.6;
  // texture low-pass: fibrin (10 um) and granulation (40 um) mottling fade to their mean once a pixel approaches the
  // feature size (otherwise the macro view shows salt-and-pepper aliasing)
  float inf = ZF_WOUND_INFECTION(f);
  // (QC CUT-16) pus is not a uniform tint of the whole fill: it collects in pockets (microabscesses of dead
  // neutrophils and bacteria, ~0.1-0.3 mm) and as slough over the bed; between them the clot / granulation shows
  float pk = smoothstep(0.5, 0.62, mix(sda_vnoise3(p / 0.18, 0xA903u), 0.5, smoothstep(0.3, 1.0, px / 0.18)));
  inf *= mix(0.25, 1.15, pk);
  if (fill == SD_FILL_GRANULATION) {
    float g = mix(sda_vnoise3(p / 0.04, 0xA901u), 0.5, smoothstep(0.3, 1.0, px / 0.04));
    rough = 0.32; // moist, beefy
    // as collagen is laid down and the new capillaries regress, the beefy red bed turns pink before it becomes scar
    vec3 gr = mix(SDA_L_GRANULATION, SDA_L_SCAR_IMMATURE, clamp(ZF_WOUND_COLLAGEN(f) * (0.35 + 0.65 * ZF_WOUND_MATURITY(f)), 0.0, 1.0));
    return mix(sda_pal(gr, mix(SDA_H_COLLAGEN, SDA_H_NUCLEI, 0.2)) * (0.85 + 0.25 * g), sda_pal(SDA_L_PUS, SDA_H_NUCLEI), 0.5 * inf);
  }
  if (fill == SD_FILL_CLOT) {
    float fib = mix(sda_vnoise3(p / 0.01, 0xA902u), 0.5, smoothstep(0.3, 1.0, px / 0.01));
    // Resolve broad differences in packing before individual red cells become
    // visible. As the clot contracts the exterior becomes enriched in fibrin.
    vec3 q = SDA_ROT * p;
    vec3 drift = sda_flow(q.xy / 0.18 + q.z, 0xA911u);
    float pack = sda_vnoise3((q + 0.051 * drift) / 0.115, 0xA912u);
    float mesh = sda_vnoise3((q + 0.032 * drift) / vec3(0.074, 0.024, 0.057), 0xA913u);
    float density = 0.62 * pack + 0.38 * mesh;
    rough = 0.16 + 0.16 * density;
    vec3 c = sda_pal(SDA_L_CLOT_FRESH, SDA_H_RBC) * (0.9 + 0.2 * fib);
    if (uPalette != 1) c *= (0.43 + 1.04 * density) * mix(1.08, 0.56, smoothstep(0.0, 2.3, s.zTop - p.z));
    float fibres = smoothstep(0.58, 0.86, mesh) * smoothstep(0.39, 0.76, pack);
    c = mix(c, sda_pal(SDA_L_FIBRIN_BASE, SDA_H_COLLAGEN), 0.026 * smoothstep(0.63, 0.89, fib) + fibres * 0.042);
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
    // cut face of a scar: immature pink-red, maturing to glassy white dense collagen, paler than the reticular dermis
    // (QC CUT-14 / R2-e: scarMatureSection; the surface keeps scarMature)
    return sda_pal(mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE_SECTION, ZF_WOUND_MATURITY(f)), SDA_H_COLLAGEN * 1.03) * (0.95 + 0.08 * st);
  }
  return vec3(0.0);
}

// wound fill class at p with the layer stack already computed: the logic of core sd_woundFill (core/glsl/wound.glsl.js,
// core/wound.js woundFillAt), kept identical, minus its second sd_layers evaluation (shader size and cost)
int sda_woundFillS(vec3 p, ZoneF f, LayerStack s, SdWound w, out float clotTopZ, out float wallDist) {
  clotTopZ = s.zTop;
  vec3 cl = sd_woundClosest(p.xy, w);
  ZoneF fPath = sd_sampleZones(cl.xy);
  float u = cl.z;
  float hw0 = sd_woundHalfW(w, fPath, 0.0);
  vec3 site = sd_wallSite(w, p.xy);
  float refU = sd_profileU(w, site, u, hw0);
  wallDist = sd_woundHalfW(w, fPath, s.zTop - p.z) - refU;
  float dF = sd_woundFloorDepth(w, fPath, refU);
  if (dF < 0.0) return SD_FILL_NONE;
  float zTop = s.zTop;
  float floorZ = zTop - dF;
  float granTopZ = zTop - (1.0 - ZF_WOUND_GRANULATION(f)) * sd_cavityDepth(w, fPath);
  bool scar = sd_woundIsScar(f); // the one SCAR rule (core/wound.js woundIsScar, QC CUT-01 / R2-c)
  bool bridged = hw0 <= SD_EPI_BRIDGE_HALF_MM; // apposed: seam clot to the surface, epithelium bridges it (INT-open a)
  float bedZ = scar ? zTop : max(floorZ, min(zTop, granTopZ));
  clotTopZ = bedZ + (zTop - bedZ) * ZF_WOUND_CLOT(f) * (bridged ? 1.0 : 1.0 - 0.5 * ZF_WOUND_RETRACT(f));
  float crustBotZ = max(floorZ, zTop - (ZF_WOUND_CRUST_UM(f) / 1000.0) * ZF_WOUND_CRUST(f));
  bool dry = int(ZF_WOUND_PLANE(f) + 0.5) == 1;
  float loss = dry ? ZF_WOUND_DEPTH_LOSS_UM(f) / 1000.0 : 0.0;
  float z = p.z;
  if (z > zTop) return SD_FILL_NONE;
  if (z >= crustBotZ && crustBotZ < zTop) return SD_FILL_CRUST;
  if (sd_epithelialCover(p.xy, u / site.z, hw0, w, f)) {
    float top = sd_woundEpiTop(scar, dry, bridged, zTop, bedZ, crustBotZ, loss);
    if (z <= top && z >= top - sd_epiThickness(bridged, u, hw0 * site.z, f)) return SD_FILL_EPITHELIUM;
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
  if (sdaW.present && sd_woundClosest(p.xy, sdaW).z < 0.536 * (sdaW.width + sdaW.gape) + 1e-4) {
    float clotTopZ, wallDist;
    int fill = sda_woundFillS(p, f, s, sdaW, clotTopZ, wallDist);
    if (fill == SD_FILL_CAVITY) {
      // (QC CUT-08) welling blood fills an open deep cut from the floor (skin-light sda_surfaceZ, same level)
      vec3 clB = sd_woundClosest(p.xy, sdaW);
      ZoneF fB = sd_sampleZones(clB.xy);
      float bleedB = ZF_WOUND_BLEED(fB);
      float depB = sd_cavityDepth(sdaW, fB);
      if (bleedB > 0.0 && depB > SDA_BLOOD_POOL_MIN_DEPTH_MM && sd_woundHalfW(sdaW, fB, 0.0) > SD_EPI_BRIDGE_HALF_MM && p.z < s.zTop - depB * (1.0 - clamp(bleedB * 1.15, 0.0, 1.0))) {
        o.col = sda_lumen(mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.3), p, px);
        // (polish 2) a pool, not a paint fill: light reaches only the top of a column of blood, so the section of the
        // pool deepens toward the floor of the cut (shading only, up to ~30 % over 3 mm; the surface colour is unchanged)
        float sdaPoolMm = s.zTop - depB * (1.0 - clamp(bleedB * 1.15, 0.0, 1.0)) - p.z;
        o.col *= mix(vec3(1.0), vec3(0.74, 0.6, 0.6), smoothstep(0.0, 3.0, sdaPoolMm));
        o.rough = 0.1;
        o.layer = SD_LAYER_PAPILLARY;
        return o;
      }
      o.keep = 0.0;
      return o;
    }
    if (fill != SD_FILL_NONE) {
      o.col = sda_woundColour(fill, p, f, s, px, o.rough);
#ifndef SDA_SECTION_LITE
      // Sub-resolution fibres and pockets in the cut plane. Use the existing
      // filtered tissue atlas to avoid a second volume search per fragment.
      // Keep the cavity, picking and layer guards on the analytic profile.
      vec2 uv = sdaFace.z > 0.5 ? p.xy : vec2(p.x + p.y, p.z);
      float detail = 1.0 - smoothstep(0.002, 0.008, px);
      vec3 folds = sda_flow(uv / 0.027, 0xA927u);
      vec2 sampleAt = uv + 0.006 * folds.xy;
      float stroma = sda_closeGrain(mat2(0.87, -0.49, 0.49, 0.87) * sampleAt, px, vec2(0), vec2(0.214, 0.116), vec2(0.36, 0.21));
      float cells = sda_closeGrain(sampleAt, px, vec2(0, 1), vec2(0.172, 0.092), vec2(0.29));
      float contact = 1.0 - smoothstep(0.0, 0.012 + 0.005 * folds.x, wallDist + 0.003 * stroma);
      if (fill == SD_FILL_CLOT || fill == SD_FILL_GRANULATION) {
        float matrix = smoothstep(0.32, 2.1, stroma + 0.38 * folds.y);
        o.col *= 1.0 + detail * (0.12 * cells + 0.16 * stroma + 0.16 * folds.z);
        o.col = mix(o.col, sda_pal(SDA_L_FIBRIN_BASE, SDA_H_COLLAGEN), detail * (0.046 * matrix + contact * (0.18 + 0.24 * matrix)));
        // Resolve the same biconcave profiles as in whole blood, embedded in
        // a darker matrix. Fade at the wall, where fibrin predominates.
        if (fill == SD_FILL_CLOT && px < 0.0016) {
          float disc = sda_rbc(SDA_ROT * p, px);
          float visibility = (1.0 - smoothstep(0.0004, 0.0016, px)) * (1.0 - 0.7 * contact);
          vec3 serum = mix(o.col, sda_pal(SDA_L_SERUM, SDA_H_SERUM), uPalette == 1 ? 0.48 : 0.043);
          vec3 packed = sda_pal(mix(SDA_L_RBC, o.col, 0.41), SDA_H_RBC);
          packed *= 0.86 + 0.19 * disc + 0.11 * cells + 0.10 * folds.y;
          o.col = mix(o.col, mix(serum, packed, disc), 0.79 * visibility);
        }
      } else if (fill == SD_FILL_CRUST || fill == SD_FILL_DESICCATED) {
        // Dried blood and serum form broken laminae above the moist bed.
        float fissure = smoothstep(0.46, 1.96, stroma + 0.49 * folds.x);
        o.col *= 1.0 + detail * (0.29 * cells + 0.16 * folds.z);
        o.col = mix(o.col, sda_pal(SDA_L_SEROUS_CRUST, SDA_H_SERUM), detail * (0.014 + 0.085 * fissure));
      } else if (fill == SD_FILL_EPITHELIUM) {
        vec3 sites = sda_flow(sampleAt / vec2(0.011, 0.0045), 0xA929u);
        float nuclei = smoothstep(0.29, 0.78, sites.z) * (1.0 - smoothstep(0.001, 0.003, px));
        o.col = mix(o.col, sda_pal(SDA_L_CELL_NUCLEUS, SDA_H_NUCLEI), 0.63 * nuclei);
        o.col *= 1.0 + detail * (0.08 * cells + 0.14 * sites.x);
      } else {
        o.col *= 1.0 + detail * (0.085 * stroma + 0.065 * cells);
      }
#endif
      if (fill == SD_FILL_CLOT) {
        float rim = 1.0 - smoothstep(0.0, 0.055, abs(clotTopZ - p.z));
        float fleck = sda_vnoise3(p / 0.044, 0xA914u);
        o.col = mix(o.col, sda_pal(SDA_L_FIBRIN_BASE, SDA_H_COLLAGEN), rim * fleck * ZF_WOUND_RETRACT(f) * 0.36);
      }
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
  float tEnv;
  float ta = sda_tumour(p, s, px, tc, tEnv);
  c = mix(c, tc, ta);
#ifndef SDA_SECTION_LITE
  float h = sd_hypodermisMm();
  float sdaStructCov = 0.0; // a capsule structure or capillary loop covers p: the layer's cell mosaic stays out of it
  // structures from the capsule grid (vessels, glands, nerves, receptors, follicles), at baseline coordinates. A tumour
  // encases vessels and nerves (they stay visible in its cut); adnexa inside it fade with the tumour coverage
  // (a subepidermal blister cleft is serous fluid between the lifted epidermis and the dermis that stayed put: no
  // structure is mapped into it, QC F3 / LR-1)
  if (layer != SD_LAYER_AIR && layer != SD_LAYER_FILM && layer != SD_LAYER_BLISTER) {
    vec3 pb = vec3(p.xy, sda_toBaseZ(p, s));
    float rn, idh;
    vec3 axis;
    float cov, crad;
    int kind = sda_capsuleAt(pb, h, f, px, rn, idh, axis, cov, crad);
    if (kind >= 0) {
      float kr;
      vec3 kc = sda_kindColour(kind, rn, idh, p, axis, c, px, crad, kr);
      // contact shading at the structure rim
      cov *= (sda_isVascular(kind) || kind == SDA_K_NERVE_FASCICLE || kind == SDA_K_CUTANEOUS_NERVE || kind == SDA_K_LYMPH_INITIAL || kind == SDA_K_LYMPH_COLLECTOR) ? 1.0 : 1.0 - ta;
      c = mix(c, kc * (1.0 - 0.08 * smoothstep(0.85, 1.0, rn)), cov);
      rough = mix(rough, kr, cov);
      sdaStructCov = kind == SDA_K_TOUCH_DOME ? 0.0 : cov; // (the touch dome is basal epidermis: its cells stay)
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
        // (QC A4) a 6 um lumen passes red cells single file: the discs show in the lumen at cell zoom
        vec3 wall = sda_pal(mix(SDA_L_CAPILLARY, SDA_L_PAPILLARY_DERMIS, 0.55), SDA_H_COLLAGEN * 0.85);
        float blur = clamp(px / max(r, 1e-6), 0.06, 0.4);
        if (rn < 0.55 + blur) lc = sda_lumen(mix(SDA_L_CAPILLARY, SDA_L_VENULE, 0.35 * limb), p, px);
        if (uPalette != 1) {
          wall *= 0.78 + 0.32 * smoothstep(0.52, 0.95, rn);
          lc *= 0.86 + 0.20 * smoothstep(0.0, 0.52, rn);
          if (px < 0.0012) {
            float vis = 1.0 - smoothstep(0.00032, 0.0012, px);
            vec3 grain = sda_flow(vec2(p.x + 0.8 * p.y, p.z - 0.2 * p.x) / 0.00087, 0xAD42u);
            wall *= 1.0 + vis * (0.18 * grain.x - 0.34 * (1.0 - smoothstep(0.53, 0.75, rn)));
            wall = mix(wall, c, vis * 0.82 * smoothstep(0.75, 1.0, rn + 0.04 * grain.z));
            lc *= 1.0 + vis * (0.15 * grain.y - 0.54 * smoothstep(0.18, 0.57, rn));
          }
        }
        c = mix(c, mix(lc, wall, smoothstep(0.55 - blur, 0.55 + blur, rn)), cov);
        sdaStructCov = max(sdaStructCov, cov);
      }
    }
  }
  // WP4: cell mosaic (exact slice of the 3D cell lattices) and pathology overlays
  if (!(uTier == 0 && uViewH > 0.5)) {
    vec3 nucOffset;
    vec4 mo = sdm_mosaicAt(p, layer, f, s, px, nucOffset);
    if ((layer == SD_LAYER_SS || layer == SD_LAYER_SG || layer == SD_LAYER_SB) && sda_vesicleCavity(p, s, f, px) > 0.5) mo.w = -1.0; // fluid: no cells
    if (sdaStructCov > 0.5) mo.w = -1.0; // (e.g. adipocyte outlines across the cutaneous vein's lumen)
    if (mo.w >= 0.0) {
      float edge = sda_line(mo.y / 1000.0, 0.0003, px);
      bool lipid = uPalette != 1 && (layer == SD_LAYER_SAT || layer == SD_LAYER_DAT);
      float lipidVis = lipid ? 1.0 - smoothstep(0.0009, 0.003, px) : 0.0;
      edge *= 1.0 - 0.74 * lipidVis;
      bool viable = layer == SD_LAYER_SS || layer == SD_LAYER_SB || layer == SD_LAYER_SG;
      float cellVis = uPalette != 1 && viable ? 1.0 - smoothstep(0.00019, 0.00065, px) : 0.0;
      edge *= 1.0 - 0.54 * cellVis;
      vec3 mem = sda_pal(c * ${glf(STYLE.section.membrane[0])}, mix(c, SDA_H_NUCLEI, 0.25));
      c = mix(c, mem, ${glf(STYLE.section.membrane[1])} * edge);
      // (polish) a dermal fibroblast is a lone pale spindle in pale matrix: outline + faint nucleus left the 'Dermis
      // cells' stop with nothing to see. Living colours: its cell body takes a share of the membrane tone (a darker
      // shade of the tissue it lies in, no new hue) and its nucleus reads at full weight. H&E is untouched.
      // (polish 2) fat reads as fat: each adipocyte is one translucent oil droplet, so light pools in its middle and
      // the packed rims between droplets (membranes, rim cytoplasm, capillaries) sit deeper and warmer. A hairline
      // membrane alone vanished below ~2 um/px and left the lobules flat mustard paint at 3-12 mm fields. Shading of
      // the exact cell slice the mosaic already returns (distance to the cell border); mean-preserving, so the fat
      // keeps its tone at every zoom, and faded out before the Block view (cells 3-4 px: it would only be moire).
      if (lipid) {
        float sdaGlob = 1.0 - smoothstep(0.0, ${glf(STYLE.section.adipocyte[1])}, mo.y);
        if (lipidVis > 0.0) {
          // Broad translucent centres, warmer margins and an off-axis glint
          // within the same cell. Smooth the linear ridges at triple points.
          vec2 uv = sdaFace.z > 0.5 ? p.xy : vec2(p.x + p.y, p.z);
          vec3 wave = sda_flow(mat2(0.76, 0.65, -0.65, 0.76) * uv / 0.021, 0xA819u);
          float fine = sda_closeGrain(uv + 0.004 * wave.xy, px, vec2(1, 0), vec2(0.634, 0.073), vec2(0.44, 0.36));
          vec3 offset = nucOffset + 0.028 * wave;
          float rim = 1.0 - smoothstep(0.0, 7.0 + 3.0 * wave.y, mo.y);
          float centre = 1.0 - smoothstep(0.09, 0.76, length(offset));
          vec3 spot = offset - vec3(0.12, 0.16, 0.21);
          float glint = exp(-16.0 * dot(spot, spot)) * (1.0 - rim);
          sdaGlob = mix(sdaGlob, 0.39 + 0.54 * rim - 0.62 * centre, lipidVis);
          c *= 1.0 + lipidVis * (0.095 * fine + 0.05 * wave.z + 0.11 * (mo.x - 0.5)) * vec3(0.65, 1.0, 1.6);
          c += lipidVis * vec3(0.12, 0.09, 0.056) * glint;
        }
        float sdaGlobVis = 1.0 - smoothstep(0.012, 0.024, px);
        c *= vec3(1.0) + sdaGlobVis * ${glf(STYLE.section.adipocyte[0])} * (${glf(STYLE.section.adipocyte[2])} - sdaGlob) * vec3(0.75, 1.0, 1.6);
      }
      bool sdaDermCell = uPalette != 1 && (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR);
      if (sdaDermCell) c = mix(c, mem, ${glf(STYLE.section.dermalCellBody)});
      vec3 nucleus = sda_pal(SDA_L_CELL_NUCLEUS, SDA_H_NUCLEI);
      float opacity = uPalette == 1 ? 0.85 : (sdaDermCell ? ${glf(STYLE.section.dermalNucleus)} : 0.4);
      if (cellVis > 0.0) {
        // Soft transmission through cytoplasm, with an optically denser
        // cortex at each measured membrane. Resolve the fine grain only
        // when the field of view is small enough to distinguish it.
        vec2 uv = (sdaFace.z > 0.5 ? p.xy : vec2(p.x + p.y, p.z)) * 1000.0;
        float fold = sd_valueNoise2(uv / 2.4, 0xAB03u);
        float thickness = (layer == SD_LAYER_SG ? 0.92 : 1.87) * (1.0 + 0.43 * fold);
        float cortex = (1.0 - smoothstep(0.0, thickness, mo.y)) * (0.76 + 0.27 * fold);
        float cloud = sd_valueNoise2(mat2(0.85, 0.54, -0.54, 0.85) * uv / 0.58, 0xAB01u);
        float dust = 0.0;
        if (px < 0.00015) dust = sd_valueNoise2(uv / 0.105, 0xAB02u) * (1.0 - smoothstep(0.000045, 0.00015, px));
        // Narrow contacts inside a broader scattering margin. Use the same
        // distance on either side, including where a cut grazes a cell.
        float contact = 1.0 - smoothstep(0.0, 0.27 + px * 650.0, mo.y);
        float relief = 0.10 * cloud + 0.10 * dust + 0.10 * fold;
        float transmission = smoothstep(0.1, 2.9, mo.y) * (0.11 + 0.055 * cloud);
        c *= 1.0 + cellVis * (0.032 + 0.24 * (mo.x - 0.5) + transmission + relief
                             - cortex * vec3(0.24, 0.39, 0.46) - contact * (0.16 + 0.08 * cloud));
        if (mo.z > 0.0) {
          // Peripheral chromatin and coarser clumps inside a translucent
          // nuclear profile, sampled in tissue coordinates to avoid shimmer.
          float radial = length(nucOffset);
          float rim = smoothstep(0.77, 0.99, radial + 0.046 * cloud);
          float clumps = smoothstep(-0.08, 0.85, cloud + 0.72 * dust);
          float density = max(0.23, 1.02 - 0.42 * rim + 0.26 * nucOffset.z - 0.43 * clumps - 0.18 * dust + 0.16 * fold);
          nucleus *= mix(1.0, density, cellVis);
          opacity += cellVis * (0.38 + 0.15 * max(rim, clumps));
        }
      }
      c = mix(c, nucleus, opacity * mo.z);
    }
  }
  sdm_gStructCov = clamp(sdaStructCov, 0.0, 1.0);
  vec4 pa = sdm_pathology(p, layer, f);
  // inside an SCC / naevus envelope the tissue architecture (nests vs stroma, QC F8 / F14) is WP2's: WP4's cell-scale
  // nest overlay shows only where WP2 draws a nest (its cells then fill the nest), not as a uniform field in the stroma
  pa *= mix(1.0, clamp(1.3 * ta, 0.0, 1.0), tEnv);
  c = c * (1.0 - pa.a) + pa.rgb;
  // Fine matrix variation across the fibrils, vessel walls and ground substance.
  if (layer == SD_LAYER_PAPILLARY && uPalette != 1 && px < 0.0015) {
    vec2 uv = vec2(p.x + p.y, p.z) * 1000.0;
    float cloud = sd_valueNoise2(uv / 4.6, 0xab03u);
    float fibre = sd_valueNoise2(mat2(0.6, 0.8, -0.8, 0.6) * uv / vec2(0.46, 1.6), 0xab04u);
    c *= 1.0 + 0.12 * cloud * (1.0 - smoothstep(0.0006, 0.0015, px))
             + 0.14 * fibre * (1.0 - smoothstep(0.00015, 0.0005, px));
  }
#endif
  o.col = c;
  o.rough = rough;
  return o;
}
`
