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
import { val } from '../../data/anatomy.js'
import { CELL_MAX } from '../../core/contract.js'
import { PATH, PATH_SEEDS } from '../pathology.js'
import { DERMIS_CONST as D } from '../dermis-cells.js'
import { gl, glHe, v3, lin, linHe, mixc, alphaOf } from '../colors.js'
import { LATTICE_CONST as LC, ROW_LATTICES, LAT3, MAST_UM, MAC_UM, LC_BODY_UM, MEL_BODY_UM } from '../lattice.js'

const M = ZONEF_MACROS
const TUMOUR_TEXEL = slotTexel(PACK.find((r) => r[0] === 'tumour.kind')[1])
const hyphaSeedExpr = `sd_pcg3d(uvec3(uint(b), ${glu(PATH_SEEDS.HYPHA)}, 5u)).x`

// melanin of a strawberry-blonde FP II-III phenotype: mixed, pheomelanin-rich (§1.4, cell §2.1)
const MEL_LIVING = v3(mixc(lin('melanosomePheo'), lin('melanosomeEu'), 0.35))
const MEL_DARK = gl('melanosomeEu')
// packed leaves that core/pack.js may not carry yet (SPEC-ERRATA QC WP4 requests): baseline when absent
const optM = (path, dflt) => (M[path] ? `${M[path]}(f)` : dflt)
const DENDRICITY = optM('epi.dendricity', '1.0')
const MEL_CPD = optM('epi.cpdMelanocyte', '-1.0') // < 0: not packed (melanocyte nuclei follow epi.cpd)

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

float sdm_segDist3(vec3 p, vec3 a, vec3 b) {
  vec3 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(1e-12, dot(ab, ab)), 0.0, 1.0);
  return length(p - a - ab * t);
}
// normal of the cut face through p (block side faces, else the microtome cap axis)
vec3 sdm_faceNormal(vec3 p) {
  if (abs(abs(p.y) - 5.0) < 1e-3) return vec3(0.0, 1.0, 0.0);
  if (abs(abs(p.x) - 5.0) < 1e-3) return vec3(1.0, 0.0, 0.0);
  vec4 mt = texelFetch(uStateTex, ivec2(${ROW5.MICROTOME}, 5), 0);
  return mt.x > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
}
// CPD marks: short bent dashes (chevrons ~1 um) on a jittered grid of pitch P um, coverage 0..1 (fades to 'mean')
float sdm_kinks(vec3 dUm, float P, float prob, uint salt, float aa, float mean) {
  vec3 q = dUm / P;
  vec3 cell = floor(q);
  float on = step(1.0 - prob, sdm_h01(cell, salt));
  vec3 l = (fract(q) - 0.5) * P;
  float ang = sdm_h01(cell, salt + 1u) * 6.2832;
  vec3 dir = vec3(cos(ang), sin(ang), 0.0) * 0.34 * P;
  vec3 k = vec3(0.0, 0.0, 0.14 * P);
  vec3 lo = vec3(0.0, 0.0, -0.1 * P);
  float d = min(sdm_segDist3(l, lo - dir, k), sdm_segDist3(l, k, lo + dir));
  float w = max(0.15 * P, 0.8 * aa); // a symbolic mark stays >= ~1.5 px wide
  float g = on * (1.0 - smoothstep(w - aa, w + aa, d));
  return mix(g, mean, smoothstep(0.25 * P, 0.6 * P, aa));
}
// CPD marks drawn IN the cut plane (FF-3): the 3D kinks above are thin lines, and a plane slices a thin line only at a
// point, so on a section they read as rare 1-px dots. Here d (um) is projected onto the face (u along the face, z up)
// and each grid cell of pitch P carries one bent dash ("kink", symbolic) with probability prob. Returns (dash, rim).
vec2 sdm_kinksFace(vec3 d, vec3 nf, float P, float prob, uint salt, float aa) {
  vec3 u = normalize(cross(nf, vec3(0.0, 0.0, 1.0)));
  vec2 q = vec2(dot(d, u), d.z) / P;
  vec2 cell = floor(q);
  float on = step(1.0 - prob, sdm_h01(vec3(cell, 7.0), salt));
  vec2 l = (fract(q) - 0.5) * P;
  float ang = sdm_h01(vec3(cell, 8.0), salt) * 6.2832;
  vec2 dir = vec2(cos(ang), sin(ang)) * 0.3 * P;
  vec2 apex = vec2(-dir.y, dir.x) * 0.55;
  vec2 pa = l + dir; vec2 ba = apex + dir;
  float d1 = length(pa - ba * clamp(dot(pa, ba) / max(1e-9, dot(ba, ba)), 0.0, 1.0));
  vec2 pb = l - apex; vec2 bb = dir - apex;
  float d2 = length(pb - bb * clamp(dot(pb, bb) / max(1e-9, dot(bb, bb)), 0.0, 1.0));
  float dd = min(d1, d2);
  float w = max(0.12 * P, 1.1 * aa); // >= ~1.5 px wide
  return on * vec2(1.0 - smoothstep(w - aa, w + aa, dd), 1.0 - smoothstep(w + 0.6 * aa, w + 2.2 * aa, dd));
}
// 3D jittered Voronoi cell of pitch A (um) around e (um): xyz = offset to the cell centre, w = distance to the cell
// border (bisector to the second nearest); id01 = hash of the cell
vec4 sdm_vor3(vec3 e, float A, uint salt, out float id01) {
  vec3 q = e / A;
  vec3 b = floor(q);
  float d1 = 1e9; float d2 = 1e9; vec3 c1 = vec3(0.0); vec3 c2 = vec3(0.0); vec3 k1 = vec3(0.0);
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 cc = b + vec3(float(i), float(j), float(k));
    vec3 c = (cc + 0.5 + 0.7 * (vec3(sdm_h01(cc, salt), sdm_h01(cc, salt + 1u), sdm_h01(cc, salt + 2u)) - 0.5)) * A;
    float d = dot(c - e, c - e);
    if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = c; k1 = cc; } else if (d < d2) { d2 = d; c2 = c; }
  }
  id01 = sdm_h01(k1, salt + 3u);
  float edge = (d2 - d1) / (2.0 * max(1e-6, length(c2 - c1)));
  return vec4(e - c1, edge);
}
// atypical melanocyte / melanoma cell (in a Voronoi cell: d = offset from its centre, edge = distance to the border, um):
// pale-to-pigmented cytoplasm with melanin granules, large vesicular nucleus with a prominent nucleolus, mitoses
vec4 sdm_melanomaCell(vec3 d, float edge, float id, float rNuc, float mitP, bool he, float aa) {
  vec4 acc = vec4(0.0);
  float pig = smoothstep(0.25, 1.0, id); // variable melanin per cell (amelanotic to heavily pigmented)
  vec3 cyto = he ? mix(${glHe('cytoplasm')}, ${MEL_LIVING} * 1.1, 0.25 * pig) : mix(${gl(['melanomaColours', 0])}, ${gl(['melanomaColours', 1])}, 0.6 * pig);
  acc = sdm_over(acc, cyto, 0.9);
  float gran = sdm_granules(d, 0.8, 0.35 + 0.5 * pig, 71u, aa, 0.3 * pig);
  acc = sdm_over(acc, he ? ${MEL_LIVING} * 0.8 : ${MEL_DARK}, 0.8 * pig * gran);
  acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${gl('cellNucleus')} * 0.45, 0.75 * (1.0 - smoothstep(0.3, 0.3 + aa, edge))); // membrane
  vec3 nd = d - vec3(0.8, -0.5, 0.3) * (id - 0.5);
  float r = length(nd);
  if (sdm_h01(vec3(id * 977.0), 72u) < mitP) {
    // mitotic figure: condensed chromosome plate
    float plate = (1.0 - smoothstep(rNuc - aa, rNuc + aa, length(nd.xy))) * (1.0 - smoothstep(0.9 - aa, 0.9 + aa, abs(nd.z)));
    acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.6 : ${gl('cellNucleus')} * 0.3, 0.95 * plate);
    return acc;
  }
  float nuc = 1.0 - smoothstep(rNuc - aa, rNuc + aa, r);
  float rim = smoothstep(rNuc - 1.0 - aa, rNuc - 1.0 + aa, r);
  acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.5, nuc * mix(0.55, 0.95, rim)); // vesicular: dark rim
  float nucleolus = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, length(nd - vec3(0.6, 0.0, 0.4)));
  acc = sdm_over(acc, he ? ${glHe('rbc')} * 0.8 : ${gl('cellNucleus')} * 0.25, 0.9 * nucleolus);
  return acc;
}

// (polish) coverage of a WP2 capsule structure (follicle, gland, vessel, nerve) at the point being shaded, set by the
// section shader before it calls sdm_pathology; 0 elsewhere. The collagen-bundle slices stay out of those structures
// (they were drawn across follicles and glands as pale discs).
float sdm_gStructCov = 0.0;

// Cytoplasmic mottling and finer chromatin follow the plane of section
// in micrometres. Fade the finer scales before they can alias.
float sdm_cellGrain(vec2 uv, float aa) {
  float cloud = sd_valueNoise2(uv * 0.92, 0xab51u);
  if (aa < 0.4) cloud += 0.82 * sd_valueNoise2(uv * 3.4, 0xab52u) * (1.0 - smoothstep(0.10, 0.40, aa));
  if (aa < 0.11) cloud += 0.58 * sd_valueNoise2(uv * 11.0, 0xab53u) * (1.0 - smoothstep(0.04, 0.11, aa));
  return cloud * (1.0 - smoothstep(0.4, 1.1, aa));
}

// (FF) granules of a cell drawn on a cut face, on a jittered 2D grid in the face plane (uv, um): a 3D grid sliced by an
// axis-aligned face samples every grid cell at the same offset, so whole cells came out nearly empty (or full)
float sdm_granules2(vec2 uv, float P, float prob, uint salt, float aa, float mean) {
  // Skew and warp the sampling grid so neighbouring rows of granules
  // do not line up, even on a face parallel to a cell's principal axis.
  vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * uv / P;
  q += 0.38 * sin(q.yx * vec2(1.1, 1.43));
  vec2 cell = floor(q);
  float on = step(1.0 - prob, sdm_h01(vec3(cell, 7.0), salt));
  vec2 jit = (vec2(sdm_h01(vec3(cell, 8.0), salt), sdm_h01(vec3(cell, 9.0), salt)) - 0.5) * 0.4;
  float rad = (0.16 + 0.23 * sdm_h01(vec3(cell, 10.0), salt)) * P; // slices of granules cut at random heights
  float r = length(fract(q) - 0.5 - jit) * P;
  float soft = max(aa, 0.14 * P);
  return mix(on * (1.0 - smoothstep(rad - soft, rad + soft, r)), mean, smoothstep(0.25 * P, 0.6 * P, aa));
}
// in-plane coordinates (um) of an offset e on the cut face through p
vec2 sdm_faceUv(vec3 p, vec3 e) {
  vec3 nf = sdm_faceNormal(p);
  return nf.y > 0.5 ? e.xz : e.yz;
}

// (FF) dermal residents on a cut face: the exact slices of WP4's 3D mast cells and macrophages (immune-cells.js
// genDermalImmune: same lattices, the same 12 / 20 um sizes, orientation and centre clamp), drawn on both sides of the
// papillary / reticular border. Mast cell: round-ovoid, central round nucleus, cytoplasm packed with dark granules.
// Macrophage: irregular outline, eccentric bean-shaped nucleus, vacuolated cytoplasm. occ = 1 inside a cell (the
// collagen bundles and ground substance stay out of it). Premultiplied.
vec4 sdm_resident(vec3 p, LayerStack s, float aa, bool he, float degran, out float occ) {
  occ = 0.0;
  vec4 acc = vec4(0.0);
  for (int li = 0; li < 2; li++) {
    bool pap = li == 0;
    vec2 span = pap ? vec2(s.dermTop, s.papBot) : vec2(s.papBot, s.dermBot);
    float T = span.x - span.y;
    // only the layer holding p, and the neighbouring one within one cell radius of the border
    if (!(T > 1e-7) || p.z > span.x + 0.011 || p.z < span.y - 0.011) continue;
    float sv = (span.x - p.z) / T;
    for (int c = 0; c < 2; c++) {
      bool mast = c == 0;
      float a = mast ? (pap ? ${glf(LAT3.MAST_PAP.a)} : ${glf(LAT3.MAST_RET.a)}) : (pap ? ${glf(LAT3.MAC_PAP.a)} : ${glf(LAT3.MAC_RET.a)});
      int rows = mast ? (pap ? ${LAT3.MAST_PAP.rows} : ${LAT3.MAST_RET.rows}) : (pap ? ${LAT3.MAC_PAP.rows} : ${LAT3.MAC_RET.rows});
      int lid = mast ? (pap ? ${LAT3.MAST_PAP.id} : ${LAT3.MAST_RET.id}) : (pap ? ${LAT3.MAC_PAP.id} : ${LAT3.MAC_RET.id});
      float r = mast ? ${glf(MAST_UM / 2)} : ${glf(MAC_UM / 2)};
      uint seed = sdm_latSeed(lid, 0, a).seed;
      float w = sv * float(rows);
      int i0 = int(floor(p.x / a - 0.5));
      int j0 = int(floor(p.y / a - 0.5));
      int k0 = int(floor(w - 0.5));
      for (int dk = 0; dk <= 1; dk++)
        for (int dj = 0; dj <= 1; dj++)
          for (int di = 0; di <= 1; di++) {
            int k = k0 + dk;
            if (k < 0 || k >= rows) continue;
            vec3 cc; vec3 u;
            sdm_site3(a, seed, i0 + di, j0 + dj, k, cc, u);
            float cs = clamp(cc.z / float(rows), 0.02, 0.98); // the vertex shader's centre clamp
            vec3 e = vec3(p.xy - cc.xy, (cs - sv) * T) * 1000.0;
            if (dot(e, e) > 1.6 * r * r) continue;
            float ang = u.x * 6.2831853;
            vec3 X = vec3(cos(ang), sin(ang), 0.0);
            vec3 Y = normalize(vec3(-X.y, X.x, 0.15 * (u.y - 0.5)));
            vec3 Z = cross(X, Y);
            vec3 l = vec3(dot(e, X) / (r * (0.9 + 0.2 * u.z)), dot(e, Y) / r, dot(e, Z) / (0.9 * r));
            float q = length(l);
            vec3 nl = l / max(q, 1e-4);
            if (!mast) {
              // ruffled membrane and short pseudopods (+/- 12 % of the radius)
              float irr = 0.5 * (sd_valueNoise2(nl.xy * 1.8 + u.z * 37.0, 0x0a61u) + sd_valueNoise2(nl.yz * 1.8 - u.z * 23.0, 0x0a62u));
              q *= 1.0 + 0.17 * irr;
            }
            float rUm = r * 0.9;
            float body = 1.0 - smoothstep(1.0 - aa / rUm, 1.0 + aa / rUm, q);
            if (body <= 0.0) continue;
            occ = max(occ, body);
            float rim = smoothstep(1.0 - 1.1 / rUm, 1.0 - 0.2 / rUm, q); // membrane, ~1 um
            vec2 uv = sdm_faceUv(p, e);
            float grain = sdm_cellGrain(uv + u.y * 13.0, aa);
            float membrane = smoothstep(0.0, 0.78, (1.0 - q) * rUm + 0.28 * grain);
            body *= 0.42 + 0.58 * membrane;
            float cytDensity = 1.08 - 0.27 * q * q + 0.16 * nl.z * q + 0.21 * grain;
            float chromatin = max(0.26, 0.80 + 0.39 * grain + 0.19 * nl.z);
            if (mast) {
              // nucleus: central, round, ~0.45 of the cell (cells.glsl aE.z / aE.w)
              float nuc = 1.0 - smoothstep(0.45 - aa / rUm, 0.45 + aa / rUm, q);
              vec3 cyt = he ? mix(${glHe('cytoplasm')}, ${glHe('nuclei')}, 0.2) : ${v3(mixc(lin('cellCytoplasm'), lin('cellNucleus'), 0.35))};
              acc = sdm_over(acc, cyt * cytDensity, 0.87 * body);
              // metachromatic secretory granules (~0.6-0.9 um) packing the cytoplasm; fewer after degranulation
              float g = sdm_granules2(uv, 0.95, 0.9 * (1.0 - 0.7 * degran), 0x0a63u, aa, 0.5);
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.75 : ${gl('cellNucleus')} * 0.36, 0.78 * g * body * (1.0 - nuc));
              acc = sdm_over(acc, (he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.62) * chromatin, 0.92 * nuc);
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${gl('cellNucleus')} * 0.5, 0.25 * rim * body);
            } else {
              // vacuolated, finely granular cytoplasm with a few dark phagosomes
              vec3 cyt = he ? ${glHe('cytoplasm')} * 0.95 : ${v3(mixc(lin('cellCytoplasm'), lin('cellNucleus'), 0.3))} * 0.97;
              acc = sdm_over(acc, cyt * cytDensity, 0.87 * body);
              float fineG = sdm_granules2(uv + u.x * 19.0, 0.9, 0.35, 0x0a68u, aa, 0.1); // lysosomes
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.9 : ${gl('cellNucleus')} * 0.55, 0.45 * fineG * body);
              float vac = sdm_granules2(uv + u.z * 71.0, 3.2, 0.55, 0x0a64u, aa, 0.2);
              acc = sdm_over(acc, he ? vec3(0.98, 0.96, 0.97) : vec3(0.93, 0.9, 0.88), 0.64 * vac * body);
              float ph = sdm_granules2(uv + u.y * 53.0, 2.4, 0.14, 0x0a65u, aa, 0.05);
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${MEL_LIVING} * 0.85, 0.7 * ph * body);
              // eccentric bean-shaped (reniform) nucleus: an ellipsoid with a notch bitten from its concave side
              vec3 nc = vec3(-0.28, 0.05, 0.0);
              float ne = length((l - nc) / vec3(0.40, 0.24, 0.26));
              float notch = length((l - nc - vec3(0.0, 0.27, 0.0)) / vec3(0.15, 0.13, 0.3));
              float nuc = (1.0 - smoothstep(1.0 - aa / (0.24 * rUm), 1.0 + aa / (0.24 * rUm), ne)) * smoothstep(1.0 - aa / (0.13 * rUm), 1.0 + aa / (0.13 * rUm), notch);
              acc = sdm_over(acc, (he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.66) * chromatin, 0.92 * nuc);
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.85 : ${gl('cellNucleus')} * 0.6, 0.22 * rim * body);
            }
          }
    }
  }
  return acc;
}

// (LM) dendrites of one cell on a cut face: ep = in-plane offset (um) of p from the cell centre (x along the face, y up),
// sn = in-plane normal of the nearest cell border, edge = distance to it (um). N processes at angles spread over
// [a0, a1] (jittered), each a straight root out of the body (r0 um) that then follows the seams lying along its
// direction inside a narrow cone, tapering 0.9 -> 0.35 um half-width to its tip (reach x 0.65-1). (core, core + rim).
vec2 sdm_dendrites(vec2 ep, vec2 sn, float edge, float r0, float reach, float a0, float a1, int N, float seed, float aa) {
  vec2 o = vec2(0.0);
  for (int q = 0; q < 5; q++) {
    if (q >= N) break;
    float hq = fract(seed * 97.31 + float(q) * 0.6180339);
    float ph = mix(a0, a1, (float(q) + 0.5) / float(N)) + 0.5 * (hq - 0.5) * (a1 - a0) / float(N);
    vec2 dir = vec2(cos(ph), sin(ph));
    float Rq = reach * (0.65 + 0.35 * fract(hq * 7.13));
    float t = dot(ep, dir);
    if (t < 0.7 * r0 || t > Rq) continue;
    float bend = 0.27 * sin(1.48 * t + 6.28 * hq);
    float perp = abs(ep.x * dir.y - ep.y * dir.x + bend);
    float u = clamp((t - r0) / max(1.0, Rq - r0), 0.0, 1.0);
    float w = max(mix(0.42, 0.2, u), 0.6 * aa);
    float band = 0.9 + 0.12 * max(0.0, t - r0);
    float inBand = 1.0 - smoothstep(0.6 * band, band, perp);
    float follow = 1.0 - smoothstep(0.45, 0.8, abs(dot(sn, dir)));
    float tipFade = 1.0 - smoothstep(0.5 * Rq, Rq, t);
    float seamF = follow * inBand * tipFade;
    // root: a short tapering process out of the body (to ~1.5 um past it)
    float stub = 1.0 - smoothstep(r0, r0 + 1.1 + hq, t);
    float ws = w * (1.2 - 0.6 * clamp((t - 0.7 * r0) / (0.3 * r0 + 1.6), 0.0, 1.0));
    float core = max(seamF * (1.0 - smoothstep(0.55 * w, 0.55 * w + aa, edge)), stub * (1.0 - smoothstep(0.55 * ws, 0.92 * ws + aa, perp)));
    float full = max(seamF * (1.0 - smoothstep(w, w + aa, edge)), stub * (1.0 - smoothstep(0.69 * ws, 1.12 * ws + aa, perp)));
    o = max(o, vec2(core, full));
  }
  return o;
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
    bool cellOk = sdm_rowCell(p, layer, f, s, mmPerPx, c);
    if (cellOk) {
      vec3 d = vec3(p.xy - c.o.xy, p.z - c.zc) * 1000.0;
      vec2 ax = sdm_nucleusAxes(c.kind, layer, c.k, c.rowH * 1000.0);
      float nucIn = sdm_rowNucleus(c, p, layer, aa);
      float melanin = ${M['epi.melanin']}(f);
      float ipd = ${M['epi.ipd']}(f);
      vec3 mel = mix(${MEL_LIVING}, ${MEL_DARK} * 0.7, 0.85 * ipd); // immediate pigment darkening
      bool kera = c.kind == SDM_CELL_BASAL || c.kind == SDM_CELL_SPINOUS || c.kind == SDM_CELL_MITOTIC || c.kind == SDM_CELL_ATYPICAL;
      float capCover = 0.0;
      if (kera && melanin > 0.0) {
        // supranuclear cap ("parasol") in basal + first two spinous rows, faint dust above (cell-histology §2.1)
        float w = layer == SD_LAYER_SB ? 1.0 : (layer == SD_LAYER_SS ? (c.k == 0 ? 0.7 : (c.k == 1 ? 0.45 : (c.k == 2 ? 0.18 : 0.07))) : 0.04);
        vec3 q = d / vec3(ax.x * 1.5, ax.x * 1.5, ax.y + 1.6);
        float shell = (1.0 - smoothstep(0.92, 1.0, length(q))) * smoothstep(0.15 * ax.y, 0.7 * ax.y, d.z) * (1.0 - nucIn);
        // melanosome clusters (~0.6 um), on the face plane (FF: a 3D grid sliced by an axis-aligned face left some caps empty)
        float speck = sdm_granules2(sdm_faceUv(p, d) + c.o.id * 97.0, 0.7, 0.75, 21u, aa, 0.6);
        capCover = clamp(0.65 * melanin * w, 0.0, 0.92);
        acc = sdm_over(acc, mel, capCover * shell * speck);
      }
      bool melc = c.kind == SDM_CELL_MELANOCYTE;
      // (LM) the two residents are their own bodies on the face (lattice rowCellAt), not keratinocyte tiles. Inside the
      // outline (kept: the fill fades in over the first 0.6 um) and around the nucleus (drawn by the mosaic):
      float bodyIn = smoothstep(0.0, 0.6, c.edge) * (1.0 - nucIn);
      float grain = 0.0;
      if (melc || c.kind == SDM_CELL_LANGERHANS || (he && nucIn > 0.0)) grain = sdm_cellGrain(sdm_faceUv(p, d), aa);
      if (he && nucIn > 0.0) acc = sdm_over(acc, ${glHe('nuclei')} * max(0.23, 0.88 + 0.65 * grain), 0.47 * nucIn);
      if (melc) {
        // melanocyte: a rounded pale "clear cell" on the basement membrane; it exports its melanosomes, so its own
        // cytoplasm holds only a sparse scatter of granules (its neighbours' supranuclear caps are much denser)
        acc = sdm_over(acc, (he ? vec3(0.97, 0.94, 0.95) : mix(${gl('viableEpidermis')}, vec3(1.0), 0.5)) * (0.95 + 0.23 * grain), 0.56 * bodyIn);
        float speck = sdm_granules2(sdm_faceUv(p, d) + c.o.id * 61.0, 0.65, 0.16, 22u, aa, 0.08);
        acc = sdm_over(acc, mel, 0.75 * min(1.2, melanin) * speck * bodyIn);
        acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.75, 0.3 * nucIn); // small dark round nucleus
      }
      if (c.kind == SDM_CELL_LANGERHANS) {
        // Langerhans cell: lobulated pale body (Birbeck granules are below light microscopy), indented nucleus
        acc = sdm_over(acc, (he ? vec3(0.96, 0.94, 0.97) : mix(${gl('viableEpidermis')}, vec3(0.96, 0.96, 1.0), 0.55)) * (0.95 + 0.28 * grain), 0.63 * bodyIn);
        acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${gl('cellNucleus')} * 0.6, 0.19 * (1.0 - smoothstep(0.13, 0.69 + aa, c.edge))); // its own outline
        acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.8, 0.3 * nucIn);
      }
      float cpd = ${M['epi.cpd']}(f);
      float melCpd = ${MEL_CPD};
      if ((cpd > 0.0 || (melc && melCpd > 0.0)) && nucIn > 0.5) {
        // CPD marks (symbolic kinks; SPEC §3.4 cpd, §4.1.3): UVB is absorbed on the way down, so the upper layers carry
        // most and the basal layer fewest, and a supranuclear melanin cap shades the nucleus under it (QC SC-04).
        // Melanocytes add "dark" CPDs made chemically for hours after the exposure (epi.cpdMelanocyte, unattenuated).
        float depthFrac = clamp((s.zTop - c.zc) / max(1e-6, s.zTop - s.dej), 0.0, 1.0);
        float w = cpd * mix(1.0, 0.2, depthFrac) * (1.0 - 0.5 * capCover);
        if (melc && melCpd >= 0.0) w = cpd * mix(1.0, 0.2, depthFrac) + max(0.0, melCpd - cpd);
        w = min(1.0, w);
        // in-plane marks on a grid that stays >= ~10 px (symbolic size, label "DNA damage marker"), a dark rim so the
        // yellow reads on the pale nucleus; probability per grid cell = 0.95 x the depth-weighted CPD (FF-3)
        float P = clamp(14.0 * aa, 1.6, 3.2);
        vec2 kf = sdm_kinksFace(d + vec3(c.o.id * 31.0, 0.0, 0.0), sdm_faceNormal(p), P, 0.95 * w, 23u + uint(c.o.id * 977.0), aa);
        acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.35 : ${gl('cellNucleus')} * 0.3, 0.75 * kf.y);
        acc = sdm_over(acc, ${gl('serousCrust')} * 1.15, 0.97 * kf.x);
      }
      float sp = ${M['epi.spongiosis']}(f);
      if (c.kind == SDM_CELL_SUNBURN) {
        // sunburn (apoptotic) cell, QC SC-06: the cell body shrinks to ~60 % around its centre and pulls away from its
        // neighbours (a clear halo inside the old outline), its cytoplasm turns brightly eosinophilic (hot pink) and the
        // nucleus condenses to a small round near-black pyknotic dot (~3 um)
        // the section slices the cell off its centre: shrink in the cut plane (offset along the face normal removed)
        vec3 nf = sdm_faceNormal(p);
        vec3 d2 = d - nf * dot(d, nf);
        float aCell = c.k < SDM_SS_LOW_ROWS ? SDM_A_SS_LOW : SDM_A_SS_UP;
        float qb = length(vec3(d2.xy / (0.5 * aCell * 1000.0), d2.z / max(1.0, 0.5 * c.rowH * 1000.0)));
        float body = (1.0 - smoothstep(0.6, 0.64, qb)) * smoothstep(0.8, 1.6, c.edge);
        acc = sdm_over(acc, he ? vec3(0.98, 0.95, 0.97) : mix(${gl('viableEpidermis')}, vec3(1.0), 0.6), 0.85 * (1.0 - body) * smoothstep(0.15, 0.6, c.edge));
        acc = sdm_over(acc, he ? ${glHe('muscle')} : ${gl('scarImmature')} * vec3(1.0, 0.7, 0.85), 0.95 * body);
        float pyk = 1.0 - smoothstep(1.5 - aa, 1.5 + aa, length(d2));
        acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.45 : ${gl('cellNucleus')} * 0.18, 0.97 * pyk);
      } else if (sp > 0.0) {
        // spongiosis (QC F9): intercellular oedema widens the spaces between keratinocytes by a few um (half gap
        // 1.5 um x spongiosis: 2-3 um gaps at 0.6-0.9) while the cells keep their size and nuclei; stretched desmosomal "spines" bridge it
        vec2 uv = sdm_faceUv(p, d);
        float pool = sd_valueNoise2(sdm_faceUv(p, p * 1000.0) / 27.0, 0xab82u);
        float g = 1.5 * sp * (1.0 + 0.48 * pool);
        if (c.edge < g + aa && layer == SD_LAYER_SS) {
          // Spines radiate out from individual cell bodies. Resolve the strands
          // only when the section can show their submicron separation.
          float strands = sd_valueNoise2(uv * (6.0 / max(2.0, length(uv))) + c.o.id * 43.0, 0xab83u);
          float bridge = smoothstep(0.2, 0.62, strands) * (1.0 - smoothstep(0.28, 0.85, aa));
          float gap = 1.0 - smoothstep(g - aa, g + aa, c.edge);
          acc = sdm_over(acc, fluid, gap * (0.56 + 0.34 * sp) * (1.0 - 0.86 * bridge));
        }
      }
      if (layer == SD_LAYER_SG && c.kind == SDM_CELL_GRANULAR) {
        // keratohyalin granules (0.5-2 um, basophilic: dark purple in H&E, grey-brown living), the granular layer's mark
        vec2 uv = sdm_faceUv(p, d);
        float grain = sdm_cellGrain(uv + c.o.id * 24.0, aa);
        float kh = sdm_granules(d + vec3(c.o.id * 53.0 + 0.31 * grain), 1.6, 0.5, 24u, max(aa, 0.15), 0.2);
        kh *= (0.76 + 0.21 * grain) * smoothstep(0.02, 0.32, c.edge);
        acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.85 : mix(${gl('cellNucleus')}, ${MEL_DARK}, 0.3) * 0.7, 0.85 * kh * (1.0 - nucIn));
      }
    }
    // (LM) dendrites on the face, threading between the keratinocytes along their seams (the old straight 3D segments
    // sliced into dark blobs on the melanocyte's own nucleus and smears across its neighbours). Melanocytes: ~4
    // pigmented processes rising from the basal layer to the mid-spinous layer, reach ~20 um x epi.dendricity (QC SC-11);
    // Langerhans cells (spinous rows 0-2): ~5 pale processes in all directions, ~16 um. Faded by how far the cell centre
    // lies from the face. Only outside the residents' own bodies.
    if (cellOk && c.res == 0) {
      vec3 nf = sdm_faceNormal(p);
      vec3 fu = normalize(cross(nf, vec3(0.0, 0.0, 1.0)));
      vec2 sn = vec2(dot(c.nrm, fu), c.nrm.z);
      sn = dot(sn, sn) > 1e-6 ? normalize(sn) : vec2(0.0);
      float melanin = ${M['epi.melanin']}(f);
      if ((layer == SD_LAYER_SB || layer == SD_LAYER_SS) && p.z < s.sbTop + 0.02) {
        SdmLat Lb = sdm_rowLattice(SD_LAYER_SB, 0);
        int j0 = int(floor(p.y / (SDM_R3 * Lb.a) - Lb.oy / SDM_R3 + 0.5));
        int i0 = int(floor(p.x / Lb.a - Lb.ox - 0.5 * float(j0) + 0.5));
        float reach = min(2.4 * Lb.a * 1000.0, 20.0 * clamp(${DENDRICITY}, 0.5, 3.0));
        float rzM = min(${glf(MEL_BODY_UM)}, 0.46 * (s.sbTop - s.dej) * 1000.0);
        float zb = s.dej + (rzM + 0.3) * 0.001;
        vec3 mel = mix(${MEL_LIVING}, ${MEL_DARK} * 0.7, 0.85 * ${M['epi.ipd']}(f));
        for (int dj = -2; dj <= 2; dj++)
          for (int di = -2; di <= 2; di++) {
            vec3 xyu = sdm_hexXYU(Lb, i0 + di, j0 + dj);
            if (sdm_specialOf(SD_LAYER_SB, 0, xyu) != 1) continue;
            vec3 e = (p - vec3(xyu.xy, zb)) * 1000.0;
            float dn = dot(e, nf);
            vec2 ep = vec2(dot(e, fu), e.z);
            if (abs(dn) > 12.0 || length(ep) > reach + 2.0) continue;
            SdmSite o = sdm_hexSite(Lb, i0 + di, j0 + dj);
            vec2 dd = sdm_dendrites(ep, sn, c.edge, ${glf(MEL_BODY_UM)}, reach, 0.75, 2.39, 3, o.id, aa);
            float fade = exp(-dn * dn / 40.0);
            acc = sdm_over(acc, he ? ${MEL_LIVING} * 0.8 : mel * 0.8, 0.35 * fade * dd.y);
            acc = sdm_over(acc, he ? ${MEL_LIVING} : mel, (0.45 + 0.3 * min(1.0, melanin)) * fade * dd.x);
          }
      }
      if (layer == SD_LAYER_SB || layer == SD_LAYER_SS || layer == SD_LAYER_SG) {
        if (s.sgBot - s.sbTop > 1e-6) for (int k = 0; k < ${LC.LC_ROWS}; k++) {
          vec3 b = sdm_lcBody(k, s);
          if (abs(p.z - b.x) * 1000.0 > 18.0) continue;
          SdmLat L = sdm_rowLattice(SD_LAYER_SS, k);
          int j0 = int(floor(p.y / (SDM_R3 * L.a) - L.oy / SDM_R3 + 0.5));
          int i0 = int(floor(p.x / L.a - L.ox - 0.5 * float(j0) + 0.5));
          for (int dj = -1; dj <= 1; dj++)
            for (int di = -1; di <= 1; di++) {
              vec3 xyu = sdm_hexXYU(L, i0 + di, j0 + dj);
              if (sdm_specialOf(SD_LAYER_SS, k, xyu) != 2) continue;
              vec3 e = (p - vec3(xyu.xy, b.x)) * 1000.0;
              float dn = dot(e, nf);
              vec2 ep = vec2(dot(e, fu), e.z);
              if (abs(dn) > 12.0 || length(ep) > 18.0) continue;
              SdmSite o = sdm_hexSite(L, i0 + di, j0 + dj);
              float a0 = 6.2831853 * o.u3;
              vec2 dd = sdm_dendrites(ep, sn, c.edge, ${glf(LC_BODY_UM[0])}, 16.0, a0, a0 + 6.2831853 * 0.8, 5, o.id, aa);
              float fade = exp(-dn * dn / 50.0);
              acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${gl('cellNucleus')} * 0.55, 0.4 * fade * dd.y);
              acc = sdm_over(acc, he ? vec3(0.96, 0.94, 0.97) : mix(${gl('viableEpidermis')}, vec3(0.96, 0.96, 1.0), 0.55), 0.8 * fade * dd.x);
            }
        }
      }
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
          if (dot(e, e) < 1.21) {
            vec2 uv = sdm_faceUv(p, p * 1000.0);
            float pockets = sd_valueNoise2(uv / 14.0, 0xab84u);
            float rim = (1.0 - length(e)) * rz * 1000.0 + 1.2 * pockets;
            float cavity = smoothstep(-aa, 1.7 + aa, rim);
            float threads = (1.0 - smoothstep(0.0, 0.12 + 0.02 * aa, abs(pockets)))
                          * (1.0 - smoothstep(0.4, 1.8, aa));
            vec3 serum = he ? fluid : mix(fluid, ${gl('serum')}, 0.26 + 0.15 * pockets);
            serum *= 0.85 + 0.15 * smoothstep(0.0, 5.0, rim);
            acc = sdm_over(acc, serum, cavity * (0.96 - 0.29 * threads));
          }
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
    int n = sdm_rowCount(SD_LAYER_SC, f);
    float bend = sdm_rowBend(SD_LAYER_SC, n, p.xy);
    float rowDepth = sdm_unbendRow(clamp((s.zTop - p.z) / max(T, 1e-7), 0.0, 1.0), bend) * float(n);
    // lipid mortar between corneocyte layers (ochre lamellae), patchy as sc.lipidIntegrity falls
    if (T > 0.0 && T / float(n) / mmPerPx > 2.0) {
      float rb = fract(rowDepth);
      float dUm = min(rb, 1.0 - rb) * T / float(n) * 1000.0;
      // Vary the apparent thickness of the lipid film and the texture of
      // keratin along each plate without moving the registered row edges.
      vec2 uv = sdm_faceUv(p, p * 1000.0);
      float lamella = sd_valueNoise2(vec2(uv.x / 4.2, rowDepth * 1.3), 0xab54u);
      float strand = sd_valueNoise2(vec2(uv.x / 0.9, rowDepth * 5.0), 0xab55u);
      float widthUm = 0.16 + 0.075 * lamella + 0.038 * strand;
      float grain = sdm_cellGrain(uv, aa);
      vec3 keratin = he ? ${glHe('stratumCorneum')} : ${gl('stratumCorneum')};
      float tint = clamp(0.95 + 0.29 * lamella + 0.24 * strand + 0.18 * grain, 0.39, 1.5);
      acc = sdm_over(acc, keratin * tint, 0.38 * smoothstep(0.02, 0.28, dUm));
      float li = ${M['sc.lipidIntegrity']}(f);
      float patchv = step(1.0 - li, sd_hash01(uvec3(uint(int(floor(p.x * 200.0))), uint(int(floor(p.y * 200.0))), uint(int(floor(rowDepth + 0.5))))));
      acc = sdm_over(acc, he ? ${glHe('stratumCorneum')} * 0.85 : ${gl('serousCrust')}, 0.48 * li * patchv * (1.0 - smoothstep(0.04, widthUm + aa, dUm)));
      // corneodesmosomes (0.3 um rivets on the plate faces, fewer in the top 3 layers where they are degraded)
      int rowK = int(floor(rowDepth));
      float rv = sdm_granules(vec3(p.xy * 1000.0 + float(rowK) * vec2(17.3, 11.9), dUm * 6.0), 1.0, rowK < 3 ? 0.18 : 0.5, 25u, aa, 0.0);
      acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.8 : ${gl('cellNucleus')} * 0.55, 0.8 * rv * (1.0 - smoothstep(0.25, 0.25 + aa, dUm)));
      // water (QC SC-08): swollen, hydrated outer corneocytes (sc.swelling: soap or soaking +50-100 % while wet,
      // humectant +20-25 %) are paler and translucent; the core stack does not thicken the SC with swelling yet
      float sw = clamp(${M['sc.swelling']}(f) - 1.0, 0.0, 1.0);
      if (sw > 0.0) {
        float wTop = max(0.0, 1.0 - float(rowK) / 5.0);
        acc = sdm_over(acc, he ? mix(${glHe('stratumCorneum')}, vec3(1.0), 0.6) : mix(${gl('stratumCorneum')}, ${gl('waterVapour')}, 0.6), min(0.75, 0.9 * sw) * wTop * smoothstep(0.1, 0.4, dUm));
      }
    }
    // Munro microabscesses: flat neutrophil mounds (~50 um, ~15 cells) carried up at successive tiers of the
    // parakeratotic scale (depth share 0.25-0.85 per candidate: the JS twin's cluster depth)
    float mp = min(1.0, ${M['epi.neutroSC']}(f) * ${glf(PATH.MUNRO_A * PATH.MUNRO_A)});
    if (mp > 0.0) {
      float rz = min(8.0, 150.0 * T);
      int i0 = int(floor(p.x / ${glf(PATH.MUNRO_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.MUNRO_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.MUNRO)}, ${glf(PATH.MUNRO_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= mp) continue;
          float zc = s.zTop - (${glf(PATH.MUNRO_S0)} + ${glf(PATH.MUNRO_DS)} * u.y) * T;
          vec4 nc = sdm_neutroCluster(vec3(p.xy - cc, p.z - zc) * 1000.0, vec3(${glf(PATH.MUNRO_R_UM)}, ${glf(PATH.MUNRO_R_UM)}, rz), he, aa);
          acc = nc + acc * (1.0 - nc.a);
        }
    }
    // hyphae between corneocyte layers (never below scBot), spores on the top layer
    float hp = min(1.0, ${M['microbes.hyphae']}(f) * ${glf(PATH.HYPHA_P)});
    if (hp > 0.0 && n >= 2 && T > 0.0) {
      int b = clamp(int(floor(rowDepth + 0.5)), 1, n - 1);
      float dz = abs(p.z - (s.zTop - sdm_bendRow(float(b) / float(n), bend) * T)) * 1000.0;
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
            // branching (dermatophyte hyphae branch dichotomously at ~45 deg): a side branch from the middle
            if (u.z > 0.4) {
              float ba = ang + (u.z > 0.7 ? 0.8 : -0.8);
              dd = min(dd, sd_segDist(p.xy, cc + 0.2 * hd, cc + 0.2 * hd + vec2(cos(ba), sin(ba)) * ${glf(0.45 * PATH.HYPHA_A)}) * 1000.0);
            }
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
  bool tumourSheet = false; // a melanoma cell drawn here: the tumour replaces the dermis (no collagen bundle / infiltrate dot on top)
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
            // SCC keratin pearls are drawn by WP2's section (100-300 um whorls at the centres of large nests, QC F14)
            bool pearl = false && ${M['tumour.pearls']}(f) > 0.0 && r > ${glf(PATH.PEARL_MIN_R_UM)} && float(g.z >> 8u) * SDM_U24 < ${M['tumour.pearls']}(f);
            if (pearl && q < 0.6) {
              // keratin pearl: concentric whorl of keratin at the nest centre
              float ring = 0.5 + 0.5 * cos(length(e) * 1.6);
              acc = sdm_over(acc, he ? ${glHe('stratumCorneum')} : ${gl('akScale')}, 0.75 + 0.2 * ring);
            }
          }
    }
    // pagetoid melanoma cells climbing in the spinous / granular layers ("buckshot"): large round atypical cells with
    // pale or pigmented cytoplasm, a halo, a big nucleus with a nucleolus (QC F7)
    float pg = ${M['tumour.pagetoid']}(f);
    if (tk == 6 && pg > 0.0 && (layer == SD_LAYER_SS || layer == SD_LAYER_SG) && length(p.xy - tc) < rad) {
      int i0 = int(floor(p.x / ${glf(PATH.PAGETOID_A)}));
      int j0 = int(floor(p.y / ${glf(PATH.PAGETOID_A)}));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec2 cc; vec3 u;
          sdm_cand2(${glu(PATH_SEEDS.PAGETOID)}, ${glf(PATH.PAGETOID_A)}, i0 + di, j0 + dj, cc, u);
          if (u.x >= 0.5 * pg) continue;
          float zz = mix(s.sbTop, s.scBot, 0.15 + 0.7 * u.y);
          vec3 dd = vec3(p.xy - cc, p.z - zz) * 1000.0;
          float r = length(dd);
          if (r > 11.5) continue;
          acc = sdm_over(acc, he ? vec3(0.97, 0.94, 0.96) : mix(${gl('viableEpidermis')}, vec3(1.0), 0.5), 0.8 * (1.0 - smoothstep(10.5, 11.5, r))); // retraction halo
          vec4 mc = sdm_melanomaCell(dd, 9.5 - r, u.z, 4.0, 0.0, he, aa);
          float inC = 1.0 - smoothstep(9.5 - aa, 9.5 + aa, r);
          acc = mc * inC + acc * (1.0 - mc.a * inC);
        }
    }
    // melanoma at cell scale (QC F7): single atypical melanocytes outnumbering nests along the junction (lentiginous),
    // and below the membrane the invasive component (same envelope as WP2's section: central 0.6 of the radius, down to
    // the Breslow depth) as nests and single cells that become a solid sheet without maturation once tumorigenic
    float cellPx = 16.0 / (mmPerPx * 1000.0);
    if (tk == 6 && cellPx > 5.0) {
      float rho = length(p.xy - tc) / max(1e-6, rad);
      float exo = ${M['tumour.exoUm']}(f) / 1000.0;
      float id;
      if (rho < 1.0 && (layer == SD_LAYER_SB || (layer == SD_LAYER_SS && p.z < s.sbTop + 0.004))) {
        vec4 v = sdm_vor3(p * 1000.0, 13.0, 81u, id);
        if (id < 0.5 * (1.0 - smoothstep(0.85, 1.0, rho))) {
          vec4 mc = sdm_melanomaCell(v.xyz, v.w, fract(id * 7.3), 3.6, 0.0, he, aa);
          acc = mc + acc * (1.0 - mc.a);
        }
      }
      float inv = dmm > 0.0 ? sqrt(max(0.0, 1.0 - (rho / 0.6) * (rho / 0.6))) : 0.0;
      float zm = inv > 0.0 ? min(s.dej - 0.012, -(0.018 + dmm - exo) * mix(0.3, 1.0, inv)) : s.dej - 0.012;
      if (inv > 0.0 && p.z < s.dej - 0.002 && p.z > zm && layer != SD_LAYER_BLISTER) {
        float sol = smoothstep(0.7, 1.4, dmm);
        float fz = clamp((s.dej - p.z) / max(1e-4, s.dej - zm), 0.0, 1.0);
        vec4 v = sdm_vor3(p * 1000.0, 16.0, 83u, id);
        float nestOn = sdm_h01(floor(p * 1000.0 / 45.0), 84u) < 0.5 ? 1.0 : 0.0;
        float present = mix(mix(step(id, 0.12), step(id, 0.9), nestOn) * (1.0 - 0.6 * fz) * (1.0 - smoothstep(0.85, 1.0, fz)), step(id, 0.97), sol);
        if (present > 0.5) {
          tumourSheet = true;
          vec4 mc = sdm_melanomaCell(v.xyz, v.w, fract(id * 11.7), 4.6, 0.12 * ${M['tumour.mitoses']}(f), he, aa);
          acc = mc + acc * (1.0 - mc.a);
        }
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

  // ---------------- (FF) dermal cells at cell scale: fibroblasts, mast cells, macrophages ----------------
  // Slices of the 3D cells, composited over the fibres and ground substance at the end of the dermis section (cells
  // push the bundles aside: none is drawn through a cell). The fibroblast is the mosaic's exact spindle (lattice.js),
  // redrawn here because the ground substance below would hide WP2's faint version of it.
  bool sdmDerm = (layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) && !tumourSheet;
  float cellVis = sdmDerm ? smoothstep(4.0, 9.0, 12.0 / (mmPerPx * 1000.0)) * (1.0 - sdm_gStructCov) : 0.0;
  float occ = 0.0;
  vec4 cells = vec4(0.0);
  if (cellVis > 0.0) {
    vec4 fm = sdm_dermisMosaic(p, layer, f, s, mmPerPx);
    if (fm.w > -0.5) {
      float body = smoothstep(0.0, 1.5 * aa, fm.y);
      float rim = 1.0 - smoothstep(0.1, 1.4, fm.y);
      vec2 uv = sdm_faceUv(p, p * 1000.0);
      float grain = sdm_cellGrain(uv, aa);
      body *= smoothstep(-0.13, 0.67, fm.y + 0.21 * grain);
      float density = 0.99 - 0.24 * rim + 0.21 * grain + 0.13 * (fm.x - 0.5);
      cells = sdm_over(cells, (he ? ${glHe('cytoplasm')} : ${v3(mixc(lin('cellCytoplasm'), lin('cellNucleus'), 0.3))}) * density, 0.82 * body);
      cells = sdm_over(cells, he ? ${glHe('nuclei')} * 0.85 : ${gl('cellNucleus')} * 0.55, 0.22 * rim * body);
      cells = sdm_over(cells, (he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.58) * max(0.28, 0.82 + 0.44 * grain), 0.93 * fm.z);
      occ = body;
    }
    float occR;
    vec4 rc = sdm_resident(p, s, aa, he, ${optM('dermis.mastDegran', '0.0')}, occR);
    cells = rc + cells * (1.0 - rc.a);
    occ = max(occ, occR);
    cells *= cellVis;
    occ *= cellVis;
  }

  // ---------------- reticular collagen bundles + elastic fibres: slices of the 3D basket weave (dermis-cells.js) ----------------
  if (layer == SD_LAYER_RETICULAR && !tumourSheet && ${glf(D.BUNDLE_R * 2)} / mmPerPx >= 3.0) {
    float T = s.papBot - s.dermBot;
    float sv = clamp((s.papBot - p.z) / max(1e-6, T), 0.0, 1.0);
    int m0 = int(floor(sv * ${glf(D.SUB_ROWS)}));
    bool scar = ${M['dermis.scar']}(f) > 0.5;
    vec4 wa = sd_stateTexel(5, ${ROW5.WOUND_A});
    float wAng = atan(wa.w - wa.y, wa.z - wa.x);
    float best = 1e9;
    float eBest = 1e9; // distance (um) to the surface of the nearest elastic fibre
    vec4 bInfo = vec4(0.0); // nearest bundle: (dn, dz, tt) in um, crimp phase
    float coll = 0.7 * ${M['dermis.collagen']}(f);
    bool fine = ${glf(2 * D.ELASTIC_R)} / mmPerPx > 1.0; // elastic fibres resolved (>= 1 px)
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
      float sm = (float(m) + 0.5) / ${glf(D.SUB_ROWS)};
      float zc = s.papBot - sm * T;
      float dz = (p.z - zc) * 1000.0;
      if (abs(dz) > rad) continue;
      // elastic fibre bend point: 0.3 sub-layer deeper (dermis-cells.js reticularFibres)
      float zM = s.papBot - min(0.99, sm + ${glf(0.3 / D.SUB_ROWS)}) * T;
      int q0 = int(floor(dot(p.xy, nn) / sp - ph - 0.5 + 0.5));
      for (int dq = -1; dq <= 1; dq++) {
        int q = q0 + dq;
        float ph2 = sd_hash01(uvec3(uint(m), uint(q), 0x0a53u));
        int p0 = int(floor(dot(p.xy, t) / ${glf(D.BUNDLE_LEN)} - 0.5));
        for (int dp = -1; dp <= 1; dp++) {
          int pp = p0 + dp;
          float u = sd_hash01(uvec3(uint(m * 7919 + q), uint(pp), 0x0a54u));
          if (u > 0.95) continue;
          float tc = (float(pp) + 0.5 + 0.4 * (ph2 - 0.5)) * ${glf(D.BUNDLE_LEN)};
          float half_ = ${glf(D.BUNDLE_LEN)} * (0.42 + 0.1 * sd_hash01(uvec3(uint(pp), uint(q), uint(m))));
          float tt = dot(p.xy, t) - tc;
          // one elastic fibre per ~4 bundles, running alongside in an A - M - B polyline (Uitto 1979); the 3D rule
          // (RULE.ELASTIC u1 = 2.4 u < 0.65 x dermis.elastic) shows all of them at baseline (dermis.elastic is not packed)
          if (fine && !scar && u < 0.25 && abs(tt) < half_ + 0.003) {
            vec2 cxy = tc * t + (float(q) + ph + 0.5) * sp * nn;
            float off = 0.6 * sp;
            vec3 eA = vec3(cxy - t * half_ + nn * off, zc);
            vec3 eM = vec3(cxy + nn * (off + 0.004), zM);
            vec3 eB = vec3(cxy + t * half_ + nn * off, zc);
            eBest = min(eBest, min(sdm_segDist3(p, eA, eM), sdm_segDist3(p, eM, eB)) * 1000.0 - ${glf(D.ELASTIC_R * 1000)});
          }
          if (u / 0.95 >= coll || abs(tt) > half_) continue;
          float phase = sd_hash01(uvec3(uint(q), uint(pp), 0x0a55u)) * 6.28;
          float w = ${glf(0.08 * D.CRIMP)} * sin(tt / ${glf(D.CRIMP)} * 6.28318 + phase);
          float dn = (dot(p.xy, nn) - (float(q) + ph + 0.5) * sp - w) * 1000.0;
          // (FF) a bundle that dives to another plane tapers over its last radius (was a flat, sawn-off end on the face)
          float endUm = max(0.0, abs(tt) * 1000.0 - (half_ * 1000.0 - rad));
          float radE = rad * sqrt(max(0.0, 1.0 - (endUm / rad) * (endUm / rad)));
          float bd = length(vec2(dn, dz)) - radE;
          if (bd < best) { best = bd; bInfo = vec4(dn, dz, tt * 1000.0, phase); }
        }
      }
    }
    float bPx = ${glf(D.BUNDLE_R * 2)} / mmPerPx;
    // Keep the multiscale ground matrix from the section shader visible
    // through the interstitium. Resolved bundles add a locally denser weave.
    float gvis = smoothstep(10.0, 40.0, bPx) * (1.0 - sdm_gStructCov);
    if (gvis > 0.0) {
      vec3 ground = he ? ${v3(mixc(linHe('collagen'), [1, 1, 1], 0.55))} : ${v3(mixc(lin('reticularDermis'), lin('papillaryDermis'), 0.55))} * 0.9;
      acc = sdm_over(acc, ground, 0.14 * gvis);
    }
    if (best < 1.0) {
      // Transverse coordinates follow each physical bundle. Staggered,
      // crimped fibres produce spots across it and streaks along its length.
      vec2 xs = bInfo.xy;
      float t = bInfo.z;
      xs.y += 0.78 * sin(t * 0.45 + bInfo.w + 0.24 * xs.x);
      float ripple = sd_valueNoise2(xs * 0.31 + vec2(t * 0.055, bInfo.w), 0x0a67u);
      xs += vec2(ripple, -0.64 * ripple);
      float fib = sd_valueNoise2(xs * 0.82, 0x0a66u);
      float fineFib = 0.0;
      if (aa < 0.45) fineFib = sd_valueNoise2(xs * 2.8 + t * 0.06, 0x0a69u) * (1.0 - smoothstep(0.12, 0.45, aa));
      // Feather the outer fibrils into the matrix within the actual
      // bundle radius. The section and the 3D lattice keep the same axes.
      float edge = best + (0.58 + 0.42 * gvis) * (1.32 * ripple + 0.88 * fib + 0.49 * fineFib);
      float cov = (1.0 - smoothstep(-aa - 5.6, aa, edge)) * smoothstep(3.0, 8.0, bPx) * (1.0 - sdm_gStructCov) * (1.0 - occ);
      vec3 bc = he ? ${glHe('collagen')} : ${gl('collagenBundle')};
      float dome = smoothstep(0.0, 6.0, -best);
      float weave = 0.16 * ripple + 0.24 * fib + 0.17 * fineFib;
      vec3 bcol = bc * (0.85 + 0.20 * dome + weave * gvis);
      // At tissue scale the background weave already carries the bundle
      // contrast. Resolve individual cut ends gradually at cellular zoom.
      float strength = 0.16 + 0.22 * smoothstep(19.0, 98.0, bPx);
      float variation = 0.86 + 0.27 * sin(bInfo.w) + 0.17 * ripple;
      acc = sdm_over(acc, bcol, strength * variation * cov);
    }
    if (eBest < 1.0 && !he) {
      // elastic fibre (2 um): refractile yellowish thread; a dot where cut across, a line where cut along
      float ecov = (1.0 - smoothstep(-aa, aa, eBest)) * smoothstep(1.0, 2.5, ${glf(2 * D.ELASTIC_R)} / mmPerPx) * (1.0 - sdm_gStructCov) * (1.0 - occ);
      vec2 uv = sdm_faceUv(p, p * 1000.0);
      float grain = sdm_cellGrain(uv, aa);
      vec3 ec = ${gl('elasticFibre')} * (1.03 - 0.26 * smoothstep(-0.85, 0.0, eBest) + 0.12 * grain);
      acc = sdm_over(acc, ec, 0.81 * ecov);
    }
  }

  // ---------------- dermis: infiltrate, elastosis ----------------
  if ((layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR) && !tumourSheet) {
    float depth = s.zTop - p.z;
    float total = ${M['@infiltrateSum']}(f);
    float ip = min(1.0, total);
    if (ip > 0.0 && cellVis > 0.0 && depth < ${glf(PATH.INFIL_MAX_DEPTH_MM)}) {
      // Representative section sample. Weight granulocytes by their cell
      // densities, leaving the rest of the aggregate as mononuclear profiles.
      float eos = ${M['dermis.infiltrate.eos']}(f);
      float neut = ${M['dermis.infiltrate.neut']}(f);
      float mono = max(0.0, total - eos - neut);
      eos *= ${glf(CELL_MAX.eos / CELL_MAX.lymph)};
      neut *= ${glf(CELL_MAX.neut / CELL_MAX.lymph)};
      float A = ${glf(PATH.INFIL_A)};
      int i0 = int(floor(p.x / A - 0.5));
      int j0 = int(floor(p.y / A - 0.5));
      int k0 = int(floor(depth / A - 0.5));
      for (int dk = 0; dk <= 1; dk++)
        for (int dj = 0; dj <= 1; dj++)
          for (int di = 0; di <= 1; di++) {
            vec3 c; vec3 u;
            sdm_site3(A, ${glu(PATH_SEEDS.INFIL)}, i0 + di, j0 + dj, k0 + dk, c, u);
            // Shared threshold with genDermalImmune. Group candidates in
            // 2x2x2 neighbourhoods without changing expected recruitment.
            ivec3 block = ivec3(i0 + di, j0 + dj, k0 + dk) >> 1;
            float local = float(sd_pcg3d(uvec3(block) ^ uvec3(0u, 0u, 0x0a45u)).x >> 8u) * SDM_U24;
            if (fract(local + 0.45 * u.x) >= ip) continue;
            vec3 e = vec3(p.xy - c.xy, depth - c.z * A) * 1000.0;
            if (dot(e, e) > 81.0) continue;
            float pick = u.y * (mono + eos + neut);
            bool isEos = pick < eos;
            bool lobed = pick < eos + neut;
            float radius = isEos ? ${glf(val('eosinophilUm') / 2)} : (lobed ? ${glf(val('neutrophilUm') / 2)} : ${glf(val('lymphocyteUm') / 2)});
            float angle = 6.283185 * u.z;
            vec2 dir = vec2(cos(angle), sin(angle));
            vec2 uv = sdm_faceUv(p, e);
            vec2 q = mat2(dir.x, -dir.y, dir.y, dir.x) * uv;
            float off = dot(e, sdm_faceNormal(p));
            float grain = sdm_cellGrain(uv + 43.0 * u.z, aa);
            float r = length(vec3(q * vec2(0.94, 1.06), off)) + 0.23 * grain;
            float body = (1.0 - smoothstep(radius - aa, radius + aa, r)) * cellVis;
            vec3 cyto = he ? ${glHe('cytoplasm')} : ${gl('cellCytoplasm')};
            float nd = length(vec3(q + vec2(0.38, 0.0), off)) - 3.18;
            if (lobed) {
              float side = isEos ? 2.0 : 2.25;
              nd = length(vec3(abs(q.x) - side, q.y + 0.55, off)) - (isEos ? 2.12 : 1.72);
              if (!isEos) nd = min(nd, length(vec3(q.x, q.y - 1.98, off - 0.42)) - 1.65);
              float dots = sdm_granules2(uv + u.z * 21.0, 1.1, 0.84, 0xab85u, aa, 0.25);
              vec3 tint = isEos ? (he ? ${glHe('muscle')} : ${gl('serousCrust')}) : (he ? ${glHe('nuclei')} : ${gl('cellNucleus')});
              cyto = mix(cyto, tint, dots * (isEos ? 0.85 : 0.28));
            }
            float nucleus = 1.0 - smoothstep(-aa, aa, nd + 0.17 * grain);
            vec3 chromatin = he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.53;
            vec3 cellColor = mix(cyto, chromatin, nucleus) * (1.0 + 0.23 * grain);
            cells = sdm_over(cells, cellColor, body * (0.72 + 0.24 * nucleus));
          }
    }
    // papillary dermis (QC SC-12): fine, loosely woven collagen fibrils (~1 um) whose density follows dermis.collagen,
    // so photoaged (sparse, 0.6) and repaired (0.95) papillary dermis differ at cell scale
    if (layer == SD_LAYER_PAPILLARY && 1.2 / (mmPerPx * 1000.0) > 0.8) {
      float coll = clamp(${M['dermis.collagen']}(f), 0.0, 1.5);
      vec3 q = p * 1000.0;
      float fib = 0.0;
      // wavy fibrils = zero isolines of value noise on two oblique projections (irregular, interwoven, ~0.5-1 um)
      for (int k = 0; k < 2; k++) {
        vec3 u1 = k == 0 ? vec3(0.8, 0.6, 0.5) : vec3(-0.6, 0.8, -0.4);
        vec3 u2 = k == 0 ? vec3(-0.3, 0.4, 0.9) : vec3(0.5, 0.3, 0.8);
        float nv = sd_valueNoise2(vec2(dot(q, u1), dot(q, u2)) / 6.0, 0x0a31u + uint(k));
        float wpx = max(0.04, 0.6 * aa / 6.0);
        float line = 1.0 - smoothstep(0.05 * coll * coll, 0.05 * coll * coll + wpx, abs(nv)); // sparse when photoaged, dense when repaired
        // Thin the edges and transmit light through crossing fibrils.
        if (!he) line *= 1.0 - 0.68 * smoothstep(0.0, 0.05 * coll * coll + wpx, abs(nv));
        fib = he ? max(fib, line) : fib + (1.0 - fib) * line;
      }
      fib = mix(fib, 0.12 * coll, smoothstep(0.5, 1.5, aa));
      // Fibrils come into and out of the plane. Avoid long, uniformly
      // white contour lines obscuring the papillary weave below them.
      float coverage = he ? 0.45 : 0.22 + 0.15 * sd_valueNoise2(vec2(q.x - q.y, q.z) / 4.7, 0x0a33u);
      acc = sdm_over(acc, he ? ${glHe('collagen')} * 0.8 : ${gl('collagenBundle')}, coverage * fib);
    }
    float el = ${M['dermis.elastosis']}(f);
    float below = (s.dej - p.z) * 1000.0 - ${M['dermis.grenzUm']}(f); // the grenz zone is spared
    if (el > 0.0 && below > 0.0 && depth < 0.75) {
      // amorphous elastotic material (clumped, tangled fibres): reads from elastosis ~0.3 (QC SC-12)
      vec2 q = vec2(p.x * 0.8 + p.y * 0.6, depth * 2.2) / 0.012;
      float nz = 0.5 + 0.5 * sd_valueNoise2(q, 0x0a11u) * 0.6 + 0.2 * sd_valueNoise2(q * 2.7, 0x0a12u);
      float cov = min(1.0, 0.45 + el) * smoothstep(0.62 - 0.38 * el, 0.66, nz) * smoothstep(0.0, 15.0, below);
      acc = sdm_over(acc, he ? ${glHe('elastosis')} : ${gl('solarElastosis')}, 0.85 * cov);
    }
  }
  if (cells.a > 0.0) acc = cells + acc * (1.0 - cells.a); // (FF) dermal cells over the fibres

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

// Cells of a wound fill class on a cut face (QC CUT-07), premultiplied, for WP2's section wound branch (which returns
// before sdm_pathology): vec4 wc = sdm_woundCells(p, fill, f); col = col * (1.0 - wc.a) + wc.rgb;
//   CLOT: 7.5 um biconcave red cells, 2-3 um platelets, fine fibrin threads, neutrophils (lobed nuclei) by the infiltrate;
//   GRANULATION: capillary loops (vertical, ~60 um apart) with red cells, plump spindle fibroblasts, a few macrophages;
//   SCAR: parallel collagen bundles with sparse flat fibrocyte nuclei; EPITHELIUM: 2-4 rows of flattened keratinocytes.
vec4 sdm_woundCells(vec3 p, int fill, ZoneF f) {
  vec4 acc = vec4(0.0);
  float mmPerPx = uMmPerPx;
  if (6.0 / (mmPerPx * 1000.0) < 3.0) return acc; // cells smaller than ~3 px: leave the fill colour
  bool he = uPalette == 1;
  float aa = sdm_aaUm(mmPerPx);
  vec3 q = p * 1000.0;
  float id;
  float inf = min(1.0, ${M['@infiltrateSum']}(f));
  if (fill == SD_FILL_CLOT) {
    // fibrin: thin threads (~0.3 um) in two crossing families
    float t1 = abs(fract((q.x * 0.6 + q.z * 0.8 + 2.0 * sd_valueNoise2(q.xy / 7.0 + q.z / 11.0, 0x0a91u)) / 3.0) - 0.5);
    float t2 = abs(fract((q.y * 0.7 - q.z * 0.7 + 2.0 * sd_valueNoise2(q.yz / 8.0, 0x0a92u)) / 3.4) - 0.5);
    float fib = 1.0 - smoothstep(0.03, 0.03 + aa / 3.0, min(t1, t2));
    acc = sdm_over(acc, he ? ${glHe('cytoplasm')} * 0.9 : ${gl('fibrinBase')}, 0.55 * fib);
    vec4 v = sdm_vor3(q, 7.0, 91u, id);
    if (id < 0.75) {
      // red cell: 7.5 um disc, 2 um thick, paler centre (biconcave)
      float rr = length(v.xy + 0.0 * v.z);
      vec3 e = v.xyz;
      float disc = (1.0 - smoothstep(3.6 - aa, 3.6 + aa, length(e.xy))) * (1.0 - smoothstep(1.0 - aa, 1.0 + aa, abs(e.z)));
      float ring = mix(0.7, 1.0, smoothstep(1.0, 2.6, rr));
      acc = sdm_over(acc, (he ? ${glHe('rbc')} : ${gl('rbc')}) * ring, 0.92 * disc);
    } else if (id < 0.85) {
      float pl = 1.0 - smoothstep(1.2 - aa, 1.2 + aa, length(v.xyz * vec3(1.0, 1.0, 2.0)));
      acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.7 + 0.3 : mix(${gl('cellCytoplasm')}, ${gl('rbc')}, 0.2), 0.9 * pl);
    }
    vec4 n = sdm_vor3(q, 30.0, 93u, id);
    if (id < 0.35 * inf && length(n.xyz) < 6.0) {
      acc = sdm_over(acc, he ? ${glHe('cytoplasm')} : ${gl('neutrophilLiving')}, 0.9 * (1.0 - smoothstep(5.5, 6.0, length(n.xyz))));
      vec3 lc = n.xyz;
      float lobes = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, min(min(length(lc - vec3(1.6, 0.5, 0.0)), length(lc + vec3(1.5, -0.4, 0.2))), length(lc - vec3(0.0, -1.6, 0.0))));
      acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.45, 0.9 * lobes);
    }
  } else if (fill == SD_FILL_GRANULATION) {
    // capillary loops: vertical vessels ~8 um across on a ~60 um lattice
    vec2 cq = q.xy / 60.0;
    vec2 cb = floor(cq);
    vec2 cc = (cb + 0.5 + 0.6 * (vec2(sdm_h01(vec3(cb, 1.0), 95u), sdm_h01(vec3(cb, 2.0), 95u)) - 0.5)) * 60.0;
    float dv = length(q.xy - cc);
    if (dv < 4.5) {
      acc = sdm_over(acc, he ? ${glHe('muscle')} * 0.9 : ${gl('capillary')}, 0.9 * (1.0 - smoothstep(4.0, 4.5, dv)));
      acc = sdm_over(acc, he ? ${glHe('rbc')} : ${gl('rbc')}, 0.85 * (1.0 - smoothstep(2.6, 3.0, dv)) * step(0.4, fract(q.z / 9.0)));
    } else {
      vec4 v = sdm_vor3(q, 18.0, 96u, id);
      vec3 e = v.xyz;
      float ang = id * 6.2832;
      vec2 t = vec2(cos(ang), sin(ang));
      vec3 l = vec3(dot(e.xy, t), dot(e.xy, vec2(-t.y, t.x)), e.z);
      if (id < 0.85) {
        // plump spindle fibroblast (active, granulation tissue) with an oval nucleus
        float body = 1.0 - smoothstep(1.0, 1.15, length(l / vec3(9.0, 3.0, 3.0)));
        acc = sdm_over(acc, he ? ${glHe('cytoplasm')} * 0.9 : mix(${gl('cellCytoplasm')}, ${gl('collagenBundle')}, 0.3), 0.6 * body);
        float nuc = 1.0 - smoothstep(1.0, 1.0 + aa / 2.0, length(l / vec3(4.5, 1.6, 1.6)));
        acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.55, 0.85 * nuc);
      } else {
        // macrophage: large rounded cell with a kidney-shaped nucleus
        float body = 1.0 - smoothstep(7.5, 8.0, length(e));
        acc = sdm_over(acc, he ? ${glHe('cytoplasm')} : ${gl('cellCytoplasm')}, 0.8 * body);
        float nuc = (1.0 - smoothstep(3.2 - aa, 3.2 + aa, length(e - vec3(1.5, 0.0, 0.0)))) * smoothstep(1.4 - aa, 1.4 + aa, length(e - vec3(3.6, 0.0, 0.0)));
        acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.5, 0.85 * nuc);
      }
    }
  } else if (fill == SD_FILL_SCAR) {
    // parallel bundles (parallel to the surface), sparse flat fibrocyte nuclei
    float b = abs(fract((q.z + 1.2 * sd_valueNoise2(q.xy / 40.0, 0x0a97u)) / 5.0) - 0.5);
    acc = sdm_over(acc, (he ? ${glHe('collagen')} : ${gl('collagenBundle')}) * 0.92, 0.5 * (1.0 - smoothstep(0.32, 0.32 + aa / 5.0, b)));
    vec4 v = sdm_vor3(q * vec3(1.0, 1.0, 3.0), 30.0, 98u, id);
    if (id < 0.4) acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.5, 0.85 * (1.0 - smoothstep(1.0, 1.0 + aa / 3.0, length(v.xyz / vec3(6.0, 6.0, 2.2)))));
  } else if (fill == SD_FILL_EPITHELIUM) {
    // 2-4 rows of flattened migrating keratinocytes (~15 x 6 um)
    vec4 v = sdm_vor3(q * vec3(1.0, 1.0, 2.4), 15.0, 99u, id);
    acc = sdm_over(acc, he ? ${glHe('nuclei')} * 0.5 + ${glHe('cytoplasm')} * 0.5 : ${gl('cellNucleus')} * 0.7, 0.5 * (1.0 - smoothstep(0.4, 0.4 + aa * 2.4, v.w)));
    acc = sdm_over(acc, he ? ${glHe('nuclei')} : ${gl('cellNucleus')} * 0.6, 0.8 * (1.0 - smoothstep(1.0, 1.0 + aa / 2.0, length(v.xyz / vec3(4.0, 4.0, 4.0)))));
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
