// src/micro/glsl/lattice.glsl.js — WP4. GLSL twin of micro/lattice.js (SPEC §5.6, §5.17):
//   vec4 sdm_cellMosaic(vec3 p, int layer, ZoneF f, float mmPerPx) -> (cellHash, edgeDistUm, nucleusMask, cellKindIndex)
// cellHash in [0, 1) identifies the cell (same id as the 3D instance), edgeDistUm = distance to the nearest cell
// boundary (exact Voronoi bisector in-plane, row boundary vertically), nucleusMask = anti-aliased slice of the
// nucleus ellipsoid, cellKindIndex = contract CELL index (-1 = no cell: matrix, gaps, or cells < 3 px).
// Include after the core chunks (UNIFORMS, HASH, ZONES, LAYERS, WOUND, TISSUE, DITHER). Every constant is generated
// from lattice.js, so both twins use the same numbers. Also exports small helpers (sdm_*) that the WP4 cell and
// particle shaders reuse.

import { CELL, GLOBAL_SEED } from '../../core/contract.js'
import { ZONEF_MACROS } from '../../core/pack.js'
import { glf, glu } from '../../core/glsl/hash.glsl.js'
import { ROW_LATTICES, LAT3, LATTICE_CONST as C, NUCLEUS, SALT_MICRO, HASH_K2, touchDome, POLY, LC_BODY_UM, MEL_BODY_UM, LC_STACK_UM } from '../lattice.js'

const M = ZONEF_MACROS
const td = touchDome()
const n = (k) => NUCLEUS[CELL[k]]

export const MOSAIC_GLSL = /* glsl */ `
// ---- skin-deep WP4 cell lattices + mosaic (micro/glsl/lattice.glsl.js) ----
#define SDM_R3 ${glf(C.R3)}
#define SDM_U24 (1.0 / 16777216.0)
#define SDM_SEED ${glu((GLOBAL_SEED ^ SALT_MICRO) >>> 0)}
#define SDM_K2 ${glu(HASH_K2)}
#define SDM_ROW_JITTER ${glf(C.ROW_JITTER)}
#define SDM_LAT3_JITTER ${glf(C.LAT3_JITTER)}
#define SDM_SS_ROW_H_MM ${glf(C.SS_ROW_H_MM)}
#define SDM_SS_LOW_ROWS ${C.SS_LOW_ROWS}
#define SDM_A_SC ${glf(ROW_LATTICES.SC.a)}
#define SDM_A_SG ${glf(ROW_LATTICES.SG.a)}
#define SDM_A_SS_LOW ${glf(ROW_LATTICES.SS_LOW.a)}
#define SDM_A_SS_UP ${glf(ROW_LATTICES.SS_UP.a)}
#define SDM_A_SB ${glf(ROW_LATTICES.SB.a)}
#define SDM_A_FIB_PAP ${glf(LAT3.FIB_PAP.a)}
#define SDM_A_FIB_RET ${glf(LAT3.FIB_RET.a)}
#define SDM_ROWS_FIB_PAP ${LAT3.FIB_PAP.rows}
#define SDM_ROWS_FIB_RET ${LAT3.FIB_RET.rows}
#define SDM_A_ADIPO ${glf(LAT3.ADIPO.a)}
#define SDM_CELL_CORNEOCYTE ${CELL.corneocyte}
#define SDM_CELL_GRANULAR ${CELL.granular}
#define SDM_CELL_SPINOUS ${CELL.spinous}
#define SDM_CELL_BASAL ${CELL.basal}
#define SDM_CELL_MITOTIC ${CELL.mitotic}
#define SDM_CELL_MELANOCYTE ${CELL.melanocyte}
#define SDM_CELL_LANGERHANS ${CELL.langerhans}
#define SDM_CELL_MERKEL ${CELL.merkel}
#define SDM_CELL_TCELL ${CELL.tcell}
#define SDM_CELL_FIBROBLAST ${CELL.fibroblast}
#define SDM_CELL_ADIPOCYTE ${CELL.adipocyte}
#define SDM_CELL_ATYPICAL ${CELL.atypicalKeratinocyte}
#define SDM_CELL_SUNBURN ${CELL.sunburnCell}

struct SdmLat { uint seed; float ox; float oy; float a; };
struct SdmSite { vec2 xy; float u1; float u2; float u3; float id; };

SdmLat sdm_latSeed(int id, int row, float a) {
  uvec3 h = sd_pcg3d(uvec3(uint(id), uint(row), SDM_SEED));
  SdmLat L;
  L.seed = h.x;
  L.ox = float(h.y >> 8u) * SDM_U24;
  L.oy = float(h.z >> 8u) * SDM_U24;
  L.a = a;
  return L;
}
// row lattice of an epidermal stratum (lattice.js rowLattice)
SdmLat sdm_rowLattice(int layer, int k) {
  if (layer == SD_LAYER_SC) return sdm_latSeed(${ROW_LATTICES.SC.id}, k, SDM_A_SC);
  if (layer == SD_LAYER_SG) return sdm_latSeed(${ROW_LATTICES.SG.id}, k, SDM_A_SG);
  if (layer == SD_LAYER_SS) {
    if (k < SDM_SS_LOW_ROWS) return sdm_latSeed(${ROW_LATTICES.SS_LOW.id}, k, SDM_A_SS_LOW);
    return sdm_latSeed(${ROW_LATTICES.SS_UP.id}, k, SDM_A_SS_UP);
  }
  return sdm_latSeed(${ROW_LATTICES.SB.id}, 0, SDM_A_SB);
}
SdmSite sdm_hexSite(SdmLat L, int i, int j) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), L.seed));
  float jx = float(h.x >> 8u) * SDM_U24 - 0.5;
  float jy = float(h.y >> 8u) * SDM_U24 - 0.5;
  SdmSite o;
  o.xy = vec2((float(i) + 0.5 * float(j) + SDM_ROW_JITTER * jx + L.ox) * L.a, (float(j) * SDM_R3 + SDM_ROW_JITTER * jy + L.oy) * L.a);
  o.u1 = float(h.z >> 8u) * SDM_U24;
  uvec3 g = sd_pcg3d(uvec3(h.x, h.y, h.z ^ SDM_K2));
  o.u2 = float(g.x >> 8u) * SDM_U24;
  o.u3 = float(g.y >> 8u) * SDM_U24;
  o.id = float(g.z >> 8u) * SDM_U24;
  return o;
}
// nearest site + exact bisector distance (um) to the second nearest (lattice.js nearest2)
SdmSite sdm_nearest2(SdmLat L, vec2 p, out float edgeUm) {
  int j0 = int(floor(p.y / (SDM_R3 * L.a) - L.oy / SDM_R3 + 0.5));
  int i0 = int(floor(p.x / L.a - L.ox - 0.5 * float(j0) + 0.5));
  SdmSite b1; SdmSite b2;
  float d1 = 1e20; float d2 = 1e20;
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      SdmSite o = sdm_hexSite(L, i0 + di, j0 + dj);
      vec2 e = o.xy - p;
      float d = dot(e, e);
      if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = o; }
      else if (d < d2) { d2 = d; b2 = o; }
    }
  float sep = max(1e-9, length(b2.xy - b1.xy));
  edgeUm = (d2 - d1) / (2.0 * sep) * 1000.0;
  return b1;
}
// 3D jittered cubic lattice site (lattice.js site3): xyz = (x, y, w); u = (u1, u2, u3 = id)
void sdm_site3(float a, uint seed, int i, int j, int k, out vec3 c, out vec3 u) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), uint(k) ^ seed));
  float jitter = a == SDM_A_ADIPO ? ${glf(C.ADIPO_JITTER)} : SDM_LAT3_JITTER;
  c = vec3((float(i) + 0.5 + jitter * (float(h.x >> 8u) * SDM_U24 - 0.5)) * a,
           (float(j) + 0.5 + jitter * (float(h.y >> 8u) * SDM_U24 - 0.5)) * a,
           float(k) + 0.5 + jitter * (float(h.z >> 8u) * SDM_U24 - 0.5));
  uvec3 g = sd_pcg3d(uvec3(h.x, h.y, h.z ^ SDM_K2));
  u = vec3(float(g.x >> 8u), float(g.y >> 8u), float(g.z >> 8u)) * SDM_U24;
}

// live row structure (lattice.js rowCount / rowS / rowOf)
vec2 sdm_spanZ(int layer, LayerStack s) {
  if (layer == SD_LAYER_SC) return vec2(s.zTop, s.scBot);
  if (layer == SD_LAYER_SG) return vec2(s.scBot, s.sgBot);
  if (layer == SD_LAYER_SS) return vec2(s.sgBot, s.sbTop);
  if (layer == SD_LAYER_SB) return vec2(s.sbTop, s.dej);
  if (layer == SD_LAYER_PAPILLARY) return vec2(s.dermTop, s.papBot);
  if (layer == SD_LAYER_RETICULAR) return vec2(s.papBot, s.dermBot);
  if (layer == SD_LAYER_SAT) return vec2(s.dermBot, s.satBot);
  if (layer == SD_LAYER_DAT) return vec2(s.sfBot, s.datBot);
  return vec2(0.0);
}
int sdm_rowCount(int layer, ZoneF f) {
  if (layer == SD_LAYER_SC) return max(1, int(floor(${M['sc.layers']}(f) + 0.5)));
  if (layer == SD_LAYER_SG) return max(0, int(floor(${M['epi.granularLayers']}(f) + 0.5)));
  if (layer == SD_LAYER_SS) {
    float um = ${M['epi.viableUm']}(f) - ${glf(C.BASAL_UM)} - ${glf(C.GRANULAR_UM)} * ${M['epi.granularLayers']}(f);
    return max(2, int(floor(um / (SDM_SS_ROW_H_MM * 1000.0) + 0.5)));
  }
  return 1;
}
float sdm_rowBend(int layer, int n, vec2 xy) {
  if (n <= 1) return 0.0;
  bool sc = layer == SD_LAYER_SC;
  float w = sc ? 0.021 : 0.015;
  return min(0.45, (sc ? 4.4 : 1.68) / float(n)) *
    (0.73 * sd_valueNoise2(xy / w, 0xac21u) + 0.27 * sd_valueNoise2(xy / 0.008, 0xac22u));
}
float sdm_bendRow(float t, float a) { return t + a * t * (1.0 - t); }
float sdm_unbendRow(float u, float a) {
  return 2.0 * u / (1.0 + a + sqrt((1.0 + a) * (1.0 + a) - 4.0 * a * u));
}
float sdm_rowS(int layer, int k, int n, float bend) {
  float c = (float(k) + 0.5) / float(max(1, n));
  return sdm_bendRow(layer == SD_LAYER_SS ? 1.0 - c : c, bend);
}
float sdm_relHeight(int layer, int k, int nSS, int nSG) {
  float total = float(1 + nSS + nSG);
  if (layer == SD_LAYER_SB) return 0.5 / total;
  if (layer == SD_LAYER_SS) return (1.0 + float(k) + 0.5) / total;
  if (layer == SD_LAYER_SG) return (1.0 + float(nSS) + float(nSG - 1 - k) + 0.5) / total;
  return 1.0;
}
float sdm_sunburnProb(float perMm, int k, int n) {
  if (!(perMm > 0.0) || k < 1 || (n > 2 && k > n - 2)) return 0.0;
  float dens = k < SDM_SS_LOW_ROWS ? ${glf(C.ROW_DENSITY_LOW)} : ${glf(C.ROW_DENSITY_UP)};
  return min(0.9, perMm / ${glf(C.SUNBURN_SECTION_MM)} / (dens * float(max(1, n - 2))));
}
bool sdm_inTouchDome(vec2 p) {
  ${td ? `vec2 d = p - vec2(${glf(td.c[0])}, ${glf(td.c[1])}); return dot(d, d) < ${glf(td.r * td.r)};` : 'return false;'}
}
// site kind (lattice.js siteKind); mul = (melanocytes, langerhans, mitosis, lymphoExo) multipliers
int sdm_siteKind(int layer, int k, int nSS, int nSG, SdmSite o, ZoneF f, vec4 mul) {
  if (layer == SD_LAYER_SC) return SDM_CELL_CORNEOCYTE;
  float atypia = ${M['epi.atypia']}(f);
  bool atyp = atypia > 0.0 && sdm_relHeight(layer, k, nSS, nSG) < atypia;
  if (layer == SD_LAYER_SB) {
    if (sdm_inTouchDome(o.xy) && o.u1 < ${glf(C.MERKEL_FRAC)}) return SDM_CELL_MERKEL;
    if (o.u1 < min(0.5, ${glf(C.MEL_FRAC)} * mul.x)) return SDM_CELL_MELANOCYTE;
    if (o.u2 < min(0.5, ${glf(C.MITOTIC_INDEX)} * mul.z)) return SDM_CELL_MITOTIC;
    return atyp ? SDM_CELL_ATYPICAL : SDM_CELL_BASAL;
  }
  if (layer == SD_LAYER_SS) {
    float pl = k < ${C.LC_ROWS} ? min(0.5, ${glf(C.LC_FRAC)} * mul.y) : 0.0;
    if (o.u1 < pl) return SDM_CELL_LANGERHANS;
    float pt = k <= 1 ? min(0.5, (${glf(C.EPI_TCELLS_PER_MM2)} + mul.w) * ${glf(C.TCELL_FRAC_PER_MM2)}) : 0.0;
    if (o.u1 < pl + pt) return SDM_CELL_TCELL;
    if (o.u2 < sdm_sunburnProb(${M['epi.sunburnPerMm']}(f), k, nSS)) return SDM_CELL_SUNBURN;
    return atyp ? SDM_CELL_ATYPICAL : SDM_CELL_SPINOUS;
  }
  return atyp ? SDM_CELL_ATYPICAL : SDM_CELL_GRANULAR;
}
// nucleus semi-axes (um) of a row cell (lattice.js nucleusAxes)
vec2 sdm_nucleusAxes(int kind, int layer, int k, float rowHUm) {
  vec2 n = vec2(0.0);
  if (kind == SDM_CELL_BASAL) n = vec2(${glf(n('basal')[0])}, ${glf(n('basal')[1])});
  else if (kind == SDM_CELL_MITOTIC) n = vec2(${glf(n('mitotic')[0])}, ${glf(n('mitotic')[1])});
  else if (kind == SDM_CELL_SPINOUS) n = vec2(${glf(n('spinous')[0])}, ${glf(n('spinous')[1])});
  else if (kind == SDM_CELL_GRANULAR) n = vec2(${glf(n('granular')[0])}, ${glf(n('granular')[1])});
  else if (kind == SDM_CELL_MELANOCYTE) n = vec2(${glf(n('melanocyte')[0])}, ${glf(n('melanocyte')[1])});
  else if (kind == SDM_CELL_LANGERHANS) n = vec2(${glf(n('langerhans')[0])}, ${glf(n('langerhans')[1])});
  else if (kind == SDM_CELL_MERKEL) n = vec2(${glf(n('merkel')[0])}, ${glf(n('merkel')[1])});
  else if (kind == SDM_CELL_TCELL) n = vec2(${glf(n('tcell')[0])}, ${glf(n('tcell')[1])});
  else if (kind == SDM_CELL_SUNBURN) n = vec2(${glf(n('sunburnCell')[0])}, ${glf(n('sunburnCell')[1])});
  else if (kind == SDM_CELL_ATYPICAL) n = vec2(${glf(n('atypicalKeratinocyte')[0])}, ${glf(n('atypicalKeratinocyte')[1])});
  else if (kind == SDM_CELL_CORNEOCYTE) n = vec2(${glf(n('corneocyte')[0])}, ${glf(n('corneocyte')[1])});
  float rz = n.y;
  if (layer == SD_LAYER_SS || layer == SD_LAYER_SG || layer == SD_LAYER_SB) rz = min(rz, 0.38 * rowHUm);
  if (kind == SDM_CELL_GRANULAR && k == 0) return vec2(n.x * 0.6, rz * 0.6);
  return vec2(n.x, rz);
}
float sdm_aaUm(float mmPerPx) { return max(0.05, 750.0 * mmPerPx); }
float sdm_ellipsoidMask(vec3 d, float r, float rz, float aa) {
  if (!(r > 0.0) || !(rz > 0.0)) return 0.0;
  float q = length(vec3(d.xy / r, d.z / rz));
  return 1.0 - smoothstep(-aa, aa, (q - 1.0) * min(r, rz));
}
int sdm_fatRows(int layer, float h) {
  float T = layer == SD_LAYER_SAT ? SD_SAT_FRAC * (h - SD_SF_MM) : SD_DAT_FRAC * (h - SD_SF_MM);
  return max(1, int(floor(T / SDM_A_ADIPO + 0.5)));
}

// (LM) row cells on a cut face (lattice.js rowCellAt): polygonal keratinocytes (each row's cells dome into the
// neighbouring rows: boundary m at v = m + A (hAbove - hBelow), h = min(1, d / (HS a))) and the two residents
// (melanocyte, Langerhans cell) drawn as their own bodies, outside the keratinocyte Voronoi.
struct SdmRowNear { SdmSite n1; vec2 n2; float edge; float h; vec2 g; SdmSite sp; int spKind; float a; };
// site xy + u1 only (the first hash of sdm_hexSite)
vec3 sdm_hexXYU(SdmLat L, int i, int j) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), L.seed));
  float jx = float(h.x >> 8u) * SDM_U24 - 0.5;
  float jy = float(h.y >> 8u) * SDM_U24 - 0.5;
  return vec3((float(i) + 0.5 * float(j) + SDM_ROW_JITTER * jx + L.ox) * L.a, (float(j) * SDM_R3 + SDM_ROW_JITTER * jy + L.oy) * L.a, float(h.z >> 8u) * SDM_U24);
}
// (LM) a Langerhans site of row k with another one in a lower LC row closer than LC_STACK_UM in xy is not drawn
bool sdm_lcBelow(int k, vec2 xy) {
  for (int kb = 0; kb < ${C.LC_ROWS}; kb++) {
    if (kb >= k) break;
    SdmLat L = sdm_rowLattice(SD_LAYER_SS, kb);
    int j0 = int(floor(xy.y / (SDM_R3 * L.a) - L.oy / SDM_R3 + 0.5));
    int i0 = int(floor(xy.x / L.a - L.ox - 0.5 * float(j0) + 0.5));
    for (int dj = -1; dj <= 1; dj++)
      for (int di = -1; di <= 1; di++) {
        vec3 o = sdm_hexXYU(L, i0 + di, j0 + dj);
        vec2 e = o.xy - xy;
        if (o.z < min(0.5, ${glf(C.LC_FRAC)}) && dot(e, e) < ${glf((LC_STACK_UM / 1000) ** 2)}) return true;
      }
  }
  return false;
}
// 1 melanocyte, 2 Langerhans cell, -1 a Langerhans cell hidden by one below, 0 keratinocyte (lattice.js specialOf)
int sdm_specialOf(int layer, int k, vec3 xyu) {
  if (layer == SD_LAYER_SB) {
    if (sdm_inTouchDome(xyu.xy) && xyu.z < ${glf(C.MERKEL_FRAC)}) return 0;
    return xyu.z < min(0.5, ${glf(C.MEL_FRAC)}) ? 1 : 0;
  }
  if (layer == SD_LAYER_SS) return (k < ${C.LC_ROWS} && xyu.z < min(0.5, ${glf(C.LC_FRAC)})) ? (sdm_lcBelow(k, xyu.xy) ? -1 : 2) : 0;
  return 0;
}
SdmRowNear sdm_rowNearest(int layer, int k, vec2 p) {
  SdmLat L = sdm_rowLattice(layer, k);
  int j0 = int(floor(p.y / (SDM_R3 * L.a) - L.oy / SDM_R3 + 0.5));
  int i0 = int(floor(p.x / L.a - L.ox - 0.5 * float(j0) + 0.5));
  ivec2 c1 = ivec2(0); ivec2 cs = ivec2(0);
  vec2 x1 = vec2(0.0); vec2 x2 = vec2(1e9);
  float d1 = 1e20; float d2 = 1e20; float ds = 1e20;
  int spKind = 0;
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      vec3 o = sdm_hexXYU(L, i0 + di, j0 + dj);
      vec2 e = o.xy - p;
      float d = dot(e, e);
      int sk = sdm_specialOf(layer, k, o);
      if (sk == 2 || sk < 0) continue; // Langerhans bodies: sdm_rowCell, independent of the row slots
      if (sk > 0) {
        if (d < ds) { ds = d; cs = ivec2(i0 + di, j0 + dj); spKind = sk; }
      } else if (d < d1) { d2 = d1; x2 = x1; d1 = d; x1 = o.xy; c1 = ivec2(i0 + di, j0 + dj); }
      else if (d < d2) { d2 = d; x2 = o.xy; }
    }
  SdmRowNear r;
  r.a = L.a;
  r.n1 = sdm_hexSite(L, c1.x, c1.y);
  r.n2 = x2;
  r.spKind = spKind;
  r.sp = r.n1;
  if (spKind > 0) r.sp = sdm_hexSite(L, cs.x, cs.y);
  float sep = max(1e-9, length(x2 - x1));
  r.edge = min(1000.0, (d2 - d1) / (2.0 * sep) * 1000.0);
  float hs = ${glf(POLY.HS)} * L.a;
  r.h = min(1.0, r.edge * 0.001 / hs);
  r.g = r.edge * 0.001 < hs ? (x1 - x2) / (hs * sep) : vec2(0.0);
  return r;
}
// melanocyte body in the basal row: (centre z mm, rxy um, rz um), on the basement membrane
vec3 sdm_melBody(vec2 span, float rowH) {
  float rz = min(${glf(MEL_BODY_UM)}, 0.46 * rowH * 1000.0);
  return vec3(span.y + (rz + 0.3) * 0.001, ${glf(MEL_BODY_UM)}, rz);
}
// Langerhans body of spinous lattice row k (lattice.js lcBody): height from the continuous stratum borders
vec3 sdm_lcBody(int k, LayerStack s) {
  float T = s.sgBot - s.sbTop;
  float rz = min(${glf(LC_BODY_UM[1])}, 0.45 * T * 1000.0);
  float lo = s.sbTop + (rz + 0.3) * 0.001;
  float hi = s.sgBot - (rz + 0.3) * 0.001;
  float z = s.sbTop + (float(k) + 0.5) * SDM_SS_ROW_H_MM;
  return vec3(hi < lo ? 0.5 * (s.sbTop + s.sgBot) : min(hi, max(lo, z)), ${glf(LC_BODY_UM[0])}, rz);
}
float sdm_bodyQ(bool lc, SdmSite sp, vec3 d, vec3 b) {
  float q = length(vec3(d.xy / b.y, d.z / b.z));
  if (lc) {
    float az = atan(d.y, d.x);
    float el = atan(d.z * (b.y / b.z), length(d.xy));
    q *= 1.0 + 0.09 * cos(3.0 * az + 6.2831853 * sp.u3) + 0.06 * cos(2.0 * el + 5.0 * az + 6.2831853 * sp.id);
  }
  return q;
}

// the row cell containing p: site, row centre z, row k of n, row height (mm), edge distance (um), kind, nucleus
// centre nc (mm), resident (0 / 1 melanocyte / 2 Langerhans), nrm = normal of the nearest cell border (pathology's
// seam-following dendrites); false = none
struct SdmRowCell { SdmSite o; float zc; int k; int n; float rowH; float edge; int kind; vec3 nc; int res; vec3 nrm; };
bool sdm_rowCell(vec3 p, int layer, ZoneF f, LayerStack s, float mmPerPx, out SdmRowCell c) {
  vec2 span = sdm_spanZ(layer, s);
  float T = span.x - span.y;
  if (!(T > 1e-7)) return false;
  int n = sdm_rowCount(layer, f);
  if (n < 1) return false;
  float bend = sdm_rowBend(layer, n, p.xy);
  float u = clamp((span.x - p.z) / T, 0.0, 1.0);
  float v = sdm_unbendRow(u, bend) * float(n);
  int r = min(n - 1, int(floor(v)));
  bool ss = layer == SD_LAYER_SS;
  int kr = ss ? n - 1 - r : r;
  if (sdm_rowLattice(layer, kr).a / mmPerPx < ${glf(C.MOSAIC_MIN_PX)}) return false;
  float rowH = T / float(n) * (1.0 + bend * (1.0 - float(2 * r + 1) / float(n)));
  float vEdge = 1e9;
  vec3 nrm = vec3(0.0, 0.0, 1.0);
  c.n = n;
  // Langerhans bodies (spinous rows 0-2), before the row slots
  if (ss) {
    for (int k = 0; k < ${C.LC_ROWS}; k++) {
      vec3 b = sdm_lcBody(k, s);
      if (abs(p.z - b.x) * 1000.0 > b.z + 0.6) continue;
      SdmLat L = sdm_rowLattice(SD_LAYER_SS, k);
      int j0 = int(floor(p.y / (SDM_R3 * L.a) - L.oy / SDM_R3 + 0.5));
      int i0 = int(floor(p.x / L.a - L.ox - 0.5 * float(j0) + 0.5));
      for (int dj = -1; dj <= 1; dj++)
        for (int di = -1; di <= 1; di++) {
          vec3 xyu = sdm_hexXYU(L, i0 + di, j0 + dj);
          if (sdm_specialOf(SD_LAYER_SS, k, xyu) != 2) continue;
          SdmSite o = sdm_hexSite(L, i0 + di, j0 + dj);
          vec3 d = vec3(p.xy - o.xy, p.z - b.x) * 1000.0;
          float q = sdm_bodyQ(true, o, d, b);
          float bm = min(b.y, b.z);
          vec3 bn = normalize(d / vec3(b.y * b.y, b.y * b.y, b.z * b.z) + 1e-6);
          if (q < 1.0) {
            c.o = o; c.kind = SDM_CELL_LANGERHANS; c.k = k; c.zc = b.x; c.rowH = SDM_SS_ROW_H_MM;
            c.edge = (1.0 - q) * bm; c.nc = vec3(o.xy, b.x); c.res = 2; c.nrm = bn;
            return true;
          }
          float be = (q - 1.0) * bm;
          if (be < vEdge) { vEdge = be; nrm = bn; }
        }
    }
  }
  float A = n > 1 ? (ss ? ${glf(POLY.A_SS)} : (layer == SD_LAYER_SG ? ${glf(POLY.A_SG)} : 0.0)) : 0.0;
  // Same tissue-space displacement as rowCellAt, shared by the two rows.
  vec2 xy = p.xy;
  if (layer != SD_LAYER_SC) {
    vec2 uv = (p.xy + vec2(p.z, -p.z)) / 0.0048;
    xy += 0.00084 * vec2(sd_valueNoise2(uv, 0xac23u), sd_valueNoise2(uv, 0xac24u));
  }
  SdmRowNear own = sdm_rowNearest(layer, kr, xy);
  SdmRowNear res = own;
  int rf = r;
  float frac = v - float(r);
  int m = frac < 0.5 ? r : r + 1;
  int exact = -1;
  if (A > 0.0 && m > 0 && m < n && abs(v - float(m)) < ${glf(POLY.ZONE)}) {
    int other = m == r ? r - 1 : r + 1;
    SdmRowNear oth = sdm_rowNearest(layer, ss ? n - 1 - other : other, xy);
    bool othUp = m == r;
    float hU = othUp ? oth.h : own.h;
    float hL = othUp ? own.h : oth.h;
    vec2 gU = othUp ? oth.g : own.g;
    vec2 gL = othUp ? own.g : oth.g;
    float vb = float(m) + A * (hU - hL);
    if (other < r ? v < vb : v > vb) { rf = other; res = oth; }
    vec2 g = A * (gU - gL) * rowH;
    float dv = abs(v - float(m));
    float dist = abs(v - vb) / sqrt(1.0 + dot(g, g));
    float ve = mix(dist, dv, smoothstep(A, ${glf(POLY.ZONE)}, dv)) * rowH * 1000.0;
    if (ve < vEdge) { vEdge = ve; nrm = normalize(vec3(g, 1.0)); }
    exact = m;
  }
  for (int t = 0; t < 2; t++) {
    int mm = rf + t;
    if (mm == exact) continue;
    float dv = abs(v - float(mm));
    if (dv * rowH * 1000.0 < vEdge) { vEdge = dv * rowH * 1000.0; nrm = vec3(0.0, 0.0, 1.0); }
  }
  c.k = ss ? n - 1 - rf : rf;
  c.rowH = rowH;
  c.zc = span.x - sdm_bendRow((float(rf) + 0.5) / float(n), bend) * T;
  if (layer == SD_LAYER_SB) c.zc += 0.19 * (res.n1.u3 - 0.5) * rowH;
  c.res = 0;
  if (res.spKind > 0) {
    // melanocyte (basal row)
    vec3 b = sdm_melBody(span, rowH);
    vec3 d = vec3(p.xy - res.sp.xy, p.z - b.x) * 1000.0;
    float q = sdm_bodyQ(false, res.sp, d, b);
    float bm = min(b.y, b.z);
    vec3 bn = normalize(d / vec3(b.y * b.y, b.y * b.y, b.z * b.z) + 1e-6);
    if (q < 1.0) {
      c.o = res.sp; c.kind = SDM_CELL_MELANOCYTE; c.edge = (1.0 - q) * bm; c.nc = vec3(res.sp.xy, b.x); c.res = 1; c.nrm = bn;
      return true;
    }
    float be = (q - 1.0) * bm;
    if (be < vEdge) { vEdge = be; nrm = bn; }
  }
  int nSS = ss ? n : sdm_rowCount(SD_LAYER_SS, f);
  int nSG = max(0, int(floor(${M['epi.granularLayers']}(f) + 0.5)));
  c.o = res.n1;
  c.kind = sdm_siteKind(layer, c.k, nSS, nSG, c.o, f, vec4(1.0, 1.0, 1.0, 0.0));
  c.edge = min(res.edge, vEdge);
  c.nc = vec3(c.o.xy, c.zc);
  c.nrm = res.edge <= vEdge ? vec3(normalize(res.n1.xy - res.n2 + 1e-12), 0.0) : nrm;
  return true;
}
// nucleus of a row cell (lattice.js rowNucleusMask): the Langerhans nucleus is indented (reniform)
float sdm_rowNucleus(SdmRowCell c, vec3 p, int layer, float aa) {
  vec2 ax = sdm_nucleusAxes(c.kind, layer, c.k, c.rowH * 1000.0);
  vec3 d = (p - c.nc) * 1000.0;
  float m = sdm_ellipsoidMask(d, ax.x, ax.y, aa);
  if (c.kind == SDM_CELL_LANGERHANS && m > 0.0) {
    float t = 6.2831853 * c.o.id;
    m *= 1.0 - sdm_ellipsoidMask(d - vec3(2.6 * cos(t), 2.6 * sin(t), 0.0), 1.6, 4.0, aa);
  }
  return c.res != 0 ? m : m * smoothstep(0.0, max(0.65, aa), c.edge);
}

vec4 sdm_rowMosaic(vec3 p, int layer, ZoneF f, LayerStack s, float mmPerPx, out vec3 nucleusOffset) {
  nucleusOffset = vec3(0.0);
  SdmRowCell c;
  if (!sdm_rowCell(p, layer, f, s, mmPerPx, c)) return vec4(0.0, 1000.0, 0.0, -1.0);
  float nuc = 0.0;
  if (layer != SD_LAYER_SC || c.o.u3 < ${M['sc.parakeratosis']}(f)) nuc = sdm_rowNucleus(c, p, layer, sdm_aaUm(mmPerPx));
  // Offset in nuclear radii for shading. Keep the coverage mask identical
  // to rowNucleusMask, including the indentation of Langerhans nuclei.
  if (nuc > 0.0) {
    vec2 axes = sdm_nucleusAxes(c.kind, layer, c.k, c.rowH * 1000.0);
    nucleusOffset = (p - c.nc) * 1000.0 / max(axes.xxy, vec3(0.001));
  }
  return vec4(c.o.id, c.edge, nuc, float(c.kind));
}

vec4 sdm_dermisMosaic(vec3 p, int layer, ZoneF f, LayerStack s, float mmPerPx) {
  vec4 none = vec4(0.0, 1000.0, 0.0, -1.0);
  vec2 span = sdm_spanZ(layer, s);
  float T = span.x - span.y;
  if (!(T > 1e-7)) return none;
  bool pap = layer == SD_LAYER_PAPILLARY;
  float a = pap ? SDM_A_FIB_PAP : SDM_A_FIB_RET;
  int rows = pap ? SDM_ROWS_FIB_PAP : SDM_ROWS_FIB_RET;
  if (a / mmPerPx < ${glf(C.MOSAIC_MIN_PX)}) return none;
  uint seed = sdm_latSeed(pap ? ${LAT3.FIB_PAP.id} : ${LAT3.FIB_RET.id}, 0, a).seed;
  float sv = clamp((span.x - p.z) / T, 0.0, 1.0);
  float w = sv * float(rows);
  float dz = T / float(rows);
  float col = clamp(${M['dermis.fibroCollapse']}(f), 0.0, 1.0);
  float fl = ${glf(C.FR[0])} * (1.0 - 0.45 * col);
  float fw = ${glf(C.FR[1])} * (1.0 + 0.2 * col);
  float aa = sdm_aaUm(mmPerPx);
  int i0 = int(floor(p.x / a - 0.5));
  int j0 = int(floor(p.y / a - 0.5));
  int k0 = int(floor(w - 0.5));
  for (int dk = 0; dk <= 1; dk++) {
    int k = k0 + dk;
    if (k < 0 || k >= rows) continue;
    for (int dj = 0; dj <= 1; dj++)
      for (int di = 0; di <= 1; di++) {
        vec3 c; vec3 u;
        sdm_site3(a, seed, i0 + di, j0 + dj, k, c, u);
        vec3 e = vec3(p.xy - c.xy, (w - c.z) * dz);
        float cs = cos(u.x * SD_PI);
        float sn = sin(u.x * SD_PI);
        vec3 l = vec3(e.x * cs + e.y * sn, -e.x * sn + e.y * cs, e.z) * 1000.0;
        float q = length(vec3(l.x / (0.5 * fl), l.y / (0.5 * fw), l.z / (0.5 * fw)));
        if (q >= 1.0) continue;
        float nq = length(vec3(l.x / (fl * 0.17), l.y / (fw * 0.28), l.z / (fw * 0.28)));
        return vec4(u.z, (1.0 - q) * fw * 0.5, 1.0 - smoothstep(-aa, aa, (nq - 1.0) * fw * 0.28), float(SDM_CELL_FIBROBLAST));
      }
  }
  return none;
}

vec4 sdm_adipoMosaic(vec3 p, int layer, LayerStack s, float mmPerPx, out vec3 lipidOffset) {
  lipidOffset = vec3(0.0);
  vec4 none = vec4(0.0, 1000.0, 0.0, -1.0);
  vec2 span = sdm_spanZ(layer, s);
  float T = span.x - span.y;
  if (!(T > 1e-7)) return none;
  if (SDM_A_ADIPO / mmPerPx < ${glf(C.MOSAIC_MIN_PX)}) return none;
  int rows = sdm_fatRows(layer, sd_hypodermisMm());
  float w = clamp((span.x - p.z) / T, 0.0, 1.0) * float(rows);
  float dz = T / float(rows);
  uint seed = sdm_latSeed(${LAT3.ADIPO.id}, layer, SDM_A_ADIPO).seed;
  int i0 = int(floor(p.x / SDM_A_ADIPO));
  int j0 = int(floor(p.y / SDM_A_ADIPO));
  int k0 = int(floor(w));
  vec3 c1 = vec3(0.0); vec3 c2 = vec3(0.0); vec3 u1 = vec3(0.0);
  float d1 = 1e20; float d2 = 1e20;
  for (int dk = -1; dk <= 1; dk++)
    for (int dj = -1; dj <= 1; dj++)
      for (int di = -1; di <= 1; di++) {
        vec3 c; vec3 u;
        sdm_site3(SDM_A_ADIPO, seed, i0 + di, j0 + dj, k0 + dk, c, u);
        vec3 e = vec3(c.xy - p.xy, (c.z - w) * dz);
        float d = dot(e, e);
        if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = e; u1 = u; }
        else if (d < d2) { d2 = d; c2 = e; }
      }
  float edge = (d2 - d1) / (2.0 * max(1e-9, length(c2 - c1))) * 1000.0;
  // Centre of the lipid droplet in units of cell pitch. Keep the true
  // bisector and the peripheral nucleus independent of optical relief.
  lipidOffset = vec3(-c1.xy, c1.z) / SDM_A_ADIPO;
  float ang = u1.x * 2.0 * SD_PI;
  vec2 site = p.xy + c1.xy;
  vec2 nc = site + vec2(cos(ang), sin(ang)) * ${glf(0.42 * LAT3.ADIPO.a)};
  float nuc = sdm_ellipsoidMask(vec3((p.xy - nc) * 1000.0, c1.z * 1000.0), 4.0, 4.0, sdm_aaUm(mmPerPx)) * (edge < 6.0 ? 1.0 : 0.0);
  return vec4(u1.z, edge, nuc, float(SDM_CELL_ADIPOCYTE));
}

vec4 sdm_mosaicAt(vec3 p, int layer, ZoneF f, LayerStack s, float mmPerPx, out vec3 nucleusOffset) {
  nucleusOffset = vec3(0.0);
  vec4 none = vec4(0.0, 1000.0, 0.0, -1.0);
  if (uTier == 0 && uViewH > ${glf(C.MOSAIC_TIER0_MAX_H)}) return none;
  bool row = layer == SD_LAYER_SC || layer == SD_LAYER_SG || layer == SD_LAYER_SS || layer == SD_LAYER_SB;
  bool derm = layer == SD_LAYER_PAPILLARY || layer == SD_LAYER_RETICULAR;
  bool fat = layer == SD_LAYER_SAT || layer == SD_LAYER_DAT;
  if (!row && !derm && !fat) return none;
  if (row) return sdm_rowMosaic(p, layer, f, s, mmPerPx, nucleusOffset);
  if (derm) return sdm_dermisMosaic(p, layer, f, s, mmPerPx);
  return sdm_adipoMosaic(p, layer, s, mmPerPx, nucleusOffset);
}

vec4 sdm_cellMosaic(vec3 p, int layer, ZoneF f, float mmPerPx) {
  vec3 unused;
  return sdm_mosaicAt(p, layer, f, sd_layers(p.xy, f), mmPerPx, unused);
}
`
