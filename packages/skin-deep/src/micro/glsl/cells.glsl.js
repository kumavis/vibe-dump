// src/micro/glsl/cells.glsl.js — WP4. Vertex + fragment shader of the instanced cell pools (SPEC §5.6).
// The vertex shader maps each instance from tissue coordinates through the LIVE layer stack (sd_layers on the
// zone-blended fields at the instance's xy), applies the live visibility rules (micro/rules.js) and the continuous
// per-cell looks (row height, spongiosis, swelling, edge curl, fibroblast activity, dendricity). The fragment shader
// shades a near-transparent living cell as an opaque surface with its nucleus, melanin cap and granules ray-cast
// inside it (sub-cell detail fades in with the L3 band, H < 0.08 mm), so no transparency sorting is needed.

import { CELL, CELL_NAMES } from '../../core/contract.js'
import { ZONEF_MACROS, MASK_TEXEL, META_TEXEL, PACK, slotTexel } from '../../core/pack.js'
import { ZONE_MASK } from '../../core/contract.js'
import { glf } from '../../core/glsl/hash.glsl.js'
import { RULE, MODE } from '../rules.js'
import { MICRO_MACROS as MM } from '../zonetex.js'
import { PATH, PATH_SEEDS } from '../pathology.js'
import { LATTICE_CONST as C } from '../lattice.js'
import { lin, linHe, linHex, v3, mixc } from '../colors.js'
import { HE } from '../../data/palette.js'
import { STYLE } from '../../data/style.js'
import { glu } from '../../core/glsl/hash.glsl.js'
import { DERIVED } from '../../data/anatomy.js'

/** Corneocyte lift above the live zTop (QC SC-01; FF-1), shared with tools/check-wp4.mjs. Both are HINGED, one-sided
 * lifts (a free edge rising, the opposite edge staying down), not radial rim lifts: a radial r^2 lift raised every
 * plate's whole rim above the opaque surface, which from above drew rings and ribbons instead of plates.
 * - edge curl (outermost row, k = 0): tw^2 x CURL_UM x edgeCurl (<= CURL_CAP_UM), tw = 0 at the hinge edge, 1 at the
 *   free edge;
 * - dry-skin flake (a clump of 1-3 neighbouring outer corneocytes that failed to shed, sharing one hinge direction):
 *   the outermost plate rests ON the surface along its hinge edge (centre FLAKE_BASE_UM above zTop: half its ~1.1 um
 *   thickness plus 0.3 um so the triangulated surface's chords never cut it) and its free edge rises by
 *   tw x min(FLAKE_TILT_CAP_UM, FLAKE_TILT_PER_UM x flakes). Deeper rows do not lift (a lifted row-1 plate under an
 *   unlifted outer one poked through the surface as a sliver). The plate top never exceeds TOTAL_CAP_UM above zTop. */
export const LIFT = Object.freeze({
  CURL_UM: 3, CURL_CAP_UM: 4, FLAKE_BASE_UM: 0.85, FLAKE_TILT_PER_UM: 12.5, FLAKE_TILT_CAP_UM: 4.4, TOTAL_CAP_UM: 6,
  CURL_MM: 0.003, CURL_CAP_MM: 0.004, FLAKE_BASE_MM: 0.00085, FLAKE_TILT_PER_MM: 0.0125, FLAKE_TILT_CAP_MM: 0.0044, TOTAL_CAP_MM: 0.006,
  PLATE_UM: 1.1, // plate thickness used for the top-of-plate bound (corneocyteThicknessUm 1.05, rounded up)
})
/** JS twin: lift (um) of the TOP of a corneocyte plate above zTop at edge coordinate tw = sqrt(r2) (0 hinge, 1 free
 * edge) in row k; patch = 1 when the plate belongs to a flake clump. */
export function corneocyteLiftUm(edgeCurl, flakes, k, r2, patch = 1) {
  const tw = Math.sqrt(Math.min(1, Math.max(0, r2)))
  if (flakes > 0 && patch > 0 && k === 0) {
    const tilt = Math.min(LIFT.FLAKE_TILT_CAP_UM, flakes * LIFT.FLAKE_TILT_PER_UM) * tw
    return Math.min(LIFT.TOTAL_CAP_UM, LIFT.FLAKE_BASE_UM + LIFT.PLATE_UM / 2 + tilt)
  }
  if (k !== 0) return 0
  const curl = Math.min(1, Math.max(0, edgeCurl))
  return Math.min(LIFT.CURL_CAP_UM, curl * tw * tw * LIFT.CURL_UM)
}

const M = ZONEF_MACROS
const texCh = (path) => {
  const r = PACK.find((q) => q[0] === path)
  return { texel: slotTexel(r[1]), ch: 'xyzw'[r[2]] }
}
const TK = texCh('tumour.kind')
const TR = texCh('tumour.radiusMm')
const TU = texCh('tumour.ulcer')

/** Living albedo per CELL kind (palette rows only, §2.11; mixes stay inside the named hue families). */
function livingColour(name) {
  const cyto = lin('cellCytoplasm')
  const epi = lin('viableEpidermis')
  switch (name) {
    case 'corneocyte': return lin('stratumCorneum')
    case 'granular': return mixc(cyto, epi, 0.7)
    case 'spinous': return mixc(cyto, epi, 0.75)
    case 'basal': case 'mitotic': return mixc(epi, lin('basalMelaninBand'), 0.12) // the tan sits in the basal layer (cell §8)
    case 'melanocyte': return mixc(epi, lin('basalMelaninBand'), 0.45)
    case 'langerhans': case 'merkel': case 'ddc': case 'monocyte': case 'macrophage': return cyto
    case 'tcell': case 'lymphocyte': return mixc(cyto, lin('cellNucleus'), 0.45)
    case 'ienf': return lin('nerve')
    case 'fibroblast': return mixc(cyto, lin('collagenBundle'), 0.4)
    case 'myofibroblast': return mixc(cyto, lin('arrectorPili'), 0.6)
    case 'collagen': return lin('collagenBundle')
    case 'elastic': case 'oxytalan': return lin('elasticFibre')
    case 'mast': return mixc(cyto, lin('cellNucleus'), 0.25)
    case 'endothelial': return mixc(cyto, lin('capillary'), 0.35)
    case 'pericyte': return lin('arrectorPili')
    case 'rbc': return lin('rbc')
    case 'platelet': return mixc(cyto, lin('rbc'), 0.15)
    case 'neutrophil': return lin('neutrophilLiving')
    case 'eosinophil': return mixc(lin('neutrophilLiving'), lin('serousCrust'), 0.35)
    case 'adipocyte': return lin('subcutaneousFat')
    case 'eccrineClear': return mixc(lin('sweatCoil'), cyto, 0.5)
    case 'eccrineDark': return lin('sweatCoil')
    case 'myoepithelial': return lin('arrectorPili')
    case 'sebocyte': return lin('sebaceousGland')
    case 'bacteriaCoccus': case 'bacteriaRod': return mixc(lin('hyphae'), lin('cellNucleus'), 0.25)
    case 'hypha': case 'spore': return lin('hyphae')
    case 'fibrin': return lin('fibrinBase')
    case 'atypicalKeratinocyte': return mixc(epi, lin('cellNucleus'), 0.3)
    case 'naevusCell': return lin('naevus')
    case 'melanomaCell': return lin(['melanomaColours', 1])
    case 'sunburnCell': return lin('scarImmature')
    default: return cyto
  }
}
/** H&E teaching colours per kind (§2.11 H&E row; melanin stays brown in H&E, as on real slides). */
function heColour(name) {
  const cyt = linHe('cytoplasm')
  switch (name) {
    case 'corneocyte': return linHe('stratumCorneum')
    case 'rbc': return linHe('rbc')
    case 'fibrin': return linHe('collagen')
    case 'adipocyte': return linHe('fat')
    case 'tcell': case 'lymphocyte': case 'neutrophil': case 'eosinophil': return mixc(cyt, linHe('nuclei'), 0.35)
    case 'naevusCell': case 'melanocyte': return mixc(cyt, lin('naevus'), 0.5)
    case 'melanomaCell': return mixc(linHe('nuclei'), lin(['melanomaColours', 1]), 0.5)
    case 'hypha': case 'spore': case 'bacteriaCoccus': case 'bacteriaRod': return mixc(linHe('nuclei'), [1, 1, 1], 0.4)
    case 'elastic': case 'oxytalan': return linHe('elastosis')
    case 'sunburnCell': return mixc(cyt, linHex(HE.stratumCorneum), 0.5)
    case 'pericyte': case 'myoepithelial': case 'myofibroblast': return linHe('muscle')
    default: return cyt
  }
}
const table = (fn) => `vec3[${CELL_NAMES.length}](${CELL_NAMES.map((n) => v3(fn(n))).join(', ')})`

const KEY = STYLE.lights.key
const FILL = STYLE.lights.fill
const nrm = (d) => {
  const l = Math.hypot(...d)
  return d.map((v) => v / l)
}
const MEL = v3(mixc(lin('melanosomePheo'), lin('melanosomeEu'), 0.35)) // II-III strawberry-blonde phenotype (§1.4)

export const CELL_PARS = /* glsl */ `
uniform highp sampler2D uSdmZoneTex;
uniform float uSdmClock;
`

export const CELL_VS_MAIN = /* glsl */ `
attribute vec4 aT;
attribute vec4 aT2;
attribute vec4 aD;
attribute vec4 aE;
attribute float aArm;
varying vec3 vLocal;
varying vec3 vViewL;
varying vec3 vN;
varying vec4 vK;     // kind, u2, id, fade
varying vec4 vLook;  // melanin weight, cpd, show nucleus, L3 weight
varying vec4 vLook2; // nucleus rxy, nucleus rz (local), ipd, row k
varying vec4 vLook3; // swelling/curl, nmf, desmo factor, lipidIntegrity
varying vec4 vW;     // world position, allowed lift above zTop (mm; curl / flakes) for the surface guard
varying float vBend; // > 0 where a draped plate bends (its flat faces may chord above the skin): surface guard on
varying float vZc;   // zTop - relief height at this vertex: the guard rebuilds zTop from the relief alone per fragment

// candidate on a square lattice (pathology.js cand2)
void sdm_cCand2(uint seed, float A, int i, int j, out vec2 c, out float u) {
  uvec3 h = sd_pcg3d(uvec3(uint(i), uint(j), seed));
  c = vec2((float(i) + 0.5 + 0.6 * (float(h.x >> 8u) * SDM_U24 - 0.5)) * A, (float(j) + 0.5 + 0.6 * (float(h.y >> 8u) * SDM_U24 - 0.5)) * A);
  u = float(h.z >> 8u) * SDM_U24;
}
bool sdm_inVesicle(vec3 p, ZoneF f, LayerStack s) {
  float vp = min(1.0, ${M['epi.microvesiclesPerMm2']}(f) * ${glf(PATH.VES_A * PATH.VES_A)});
  float r = 0.5e-3 * ${M['epi.microvesicleUm']}(f);
  if (!(vp > 0.0) || !(r > 0.0)) return false;
  float rz = min(r, 0.42 * (s.scBot - s.dej));
  float zc = 0.5 * (s.scBot + s.dej);
  int i0 = int(floor(p.x / ${glf(PATH.VES_A)}));
  int j0 = int(floor(p.y / ${glf(PATH.VES_A)}));
  for (int dj = -1; dj <= 1; dj++)
    for (int di = -1; di <= 1; di++) {
      vec2 c; float u;
      sdm_cCand2(${glu(PATH_SEEDS.VES)}, ${glf(PATH.VES_A)}, i0 + di, j0 + dj, c, u);
      if (u >= vp) continue;
      vec3 e = vec3((p.xy - c) / r, (p.z - zc) / rz);
      if (dot(e, e) < 1.0) return true;
    }
  return false;
}

// ulcerated tumour (WP2 section rule, pathology.js ulcered): the epidermis inside 0.6 x ulcer x radius is lost
bool sdm_ulcered(vec2 xy) {
  for (int z = 1; z < 5; z++) {
    if (sd_stateTexel(z, ${META_TEXEL}).z < 0.5) continue;
    if (sd_stateTexel(z, ${TK.texel}).${TK.ch} < 0.5) continue;
    float ulcer = sd_stateTexel(z, ${TU.texel}).${TU.ch};
    float rad = sd_stateTexel(z, ${TR.texel}).${TR.ch};
    vec4 m0 = sd_stateTexel(z, ${MASK_TEXEL});
    int mk = int(m0.x + 0.5);
    if (ulcer <= 0.5 || rad <= 0.0 || (mk != ${ZONE_MASK.disc} && mk != ${ZONE_MASK.blob})) continue;
    if (length(xy - m0.yz) / rad < 0.6 * ulcer) return true;
  }
  return false;
}

void main() {
  int mode = int(aT.w + 0.5);
  int kind = int(aD.x + 0.5);
  int rule = int(aD.z + 0.5);
  float u1 = aD.y;
  float u2 = aE.x;
  vec2 xy = aT.xy;
  ZoneF f = sd_sampleZones(xy);
  SdmMicro m = sdm_micro(xy);
  LayerStack s = sd_layers(xy, f);
  bool hide = false;
  mat3 Bm = mat3(instanceMatrix);
  vec3 pos = position;
  vec3 world;
  vec3 nrm = normal;
  int k = 0; int n = 1;
  float melW = 0.0;
  float rowH = 0.0;
  float sdmLift = 0.0; // scenario-driven lift of a corneocyte above the live surface (edge curl, flakes)
  float curlLift = 0.0; // world-space free-edge lift of a curling corneocyte (mm)
  float curlAmt = 0.0; // edge curl of an outermost corneocyte that is not part of a flake (0..1)
  float flakeOn = 0.0; // 1 = this outermost corneocyte belongs to a lifting flake clump
  float flakeTilt = 0.0; // free-edge lift of a flake plate (mm)
  vec2 hingeDir = vec2(1.0, 0.0); // world xy direction from the hinge edge to the free edge
  float bend = 0.0;
  float cz = 0.0; // instance centre z (ulcer rule, same point as the JS twin)
  vZc = 0.0;
  if (mode >= ${MODE.SEG}) {
    // fibre segment between two tissue points (both follow the live stack)
    vec3 A = sd_tissueToWorld(vec3(aT.xy, clamp(aT.z, 0.0, 1.0)), mode - ${MODE.SEG}, f);
    vec3 B = sd_tissueToWorld(vec3(aT2.xy, clamp(aT2.z, 0.0, 1.0)), int(aT2.w + 0.5), sd_sampleZones(aT2.xy));
    vec3 d = B - A;
    float len = max(1e-6, length(d));
    vec3 ey = d / len;
    vec3 ex = normalize(cross(ey, abs(ey.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)));
    vec3 ez = cross(ex, ey);
    float r = length(instanceMatrix[0].xyz);
    // collagen III (fine, wavy reticulin-like fibres; early scar): thinner fibres as its fraction rises
    if (kind == ${CELL.collagen}) r *= 1.0 - 0.6 * clamp(max(${M['dermis.collagenIII']}(f), ${M['wound.typeIII']}(f)) - 0.12, 0.0, 0.8);
    world = A + ey * (pos.y * len) + (ex * pos.x + ez * pos.z) * r;
    cz = A.z;
    Bm = mat3(ex * r, ey * len, ez * r);
    nrm = ex * normal.x + ez * normal.z;
  } else {
    int layer = mode;
    float sv = aT.z;
    if (mode >= ${MODE.ROW}) {
      layer = mode - ${MODE.ROW};
      k = int(aT.z + 0.5);
      n = sdm_rowCount(layer, f);
      if (k >= n) hide = true;
      float bend = sdm_rowBend(layer, n, xy);
      sv = sdm_rowS(layer, k, n, bend);
      vec2 sp = sd_layerSpan(layer, s);
      float t = (float(k) + 0.5) / float(max(1, n));
      if (layer == SD_LAYER_SS) t = 1.0 - t;
      rowH = (sp.x - sp.y) / float(max(1, n)) * (1.0 + bend * (1.0 - 2.0 * t));
      if (instanceMatrix[3].w < 1.5) Bm[2] *= rowH; // w = 2: hz already in mm (round cells in a row)
      if (layer == SD_LAYER_SB) melW = 1.0;
      else if (layer == SD_LAYER_SS) melW = k == 0 ? 0.7 : (k == 1 ? 0.45 : (k == 2 ? 0.18 : 0.07));
      else if (layer == SD_LAYER_SG) melW = 0.04;
    }
    vec2 span = sd_layerSpan(layer, s);
    vec3 centre = vec3(xy, span.x + (span.y - span.x) * clamp(sv, 0.02, 0.98));
    // Absolute depth, identical to the section, even as the layer heights change.
    if (rule >= ${RULE.INFILTRATE} && rule < ${RULE.INFILTRATE + 5}) {
      centre.z = s.zTop - aT2.z;
      hide = centre.z > s.dermTop || centre.z <= s.dermBot;
    }
    // continuous per-cell looks
    float sp = ${M['epi.spongiosis']}(f);
    if (layer == SD_LAYER_SS || layer == SD_LAYER_SB || layer == SD_LAYER_SG) { Bm[0] *= 1.0 - 0.15 * sp; Bm[1] *= 1.0 - 0.15 * sp; } // cells keep their size; the gap widens by ~1.5 um x spongiosis per side (QC F9)
    if (kind == ${CELL.corneocyte}) {
      float sw = ${M['sc.swelling']}(f);
      // swelling thickens each plate; compaction closes the lipid gaps (compact orthokeratosis)
      // (FF-4) a scenario that also thickens the SC for the swelling (care-wash: thicknessUm = layers x swollen pitch)
      // already carries it in the row height: only the part the rows do not express is applied, so plates never double
      float swRow = rowH / ${glf(DERIVED.corneocytePitchUm / 1000)};
      float swEff = sw > 1.0 ? max(1.0, sw / max(1.0, swRow)) : sw;
      Bm[2] *= clamp(swEff, 0.6, 1.3) * (1.0 + 0.07 * ${MM['sc.compaction']}(m));
      // shedding failure (FF-1): small clumps of 1-3 neighbouring outermost corneocytes (value noise over ~50 um, cover
      // ~0.9 x flakes) fail to shed singly and lift TOGETHER at their free edges, sharing one hinge direction (noise
      // over ~90 um); the lift itself is applied after draping (below, JS twin corneocyteLiftUm)
      float fl = ${M['sc.flakes']}(f);
      if (k == 0) {
        float pn = 0.5 + 0.5 * sd_valueNoise2(xy / 0.05, 0x0a21u);
        flakeOn = fl > 0.0 && pn > 1.0 - 0.9 * fl ? 1.0 : 0.0;
        float ha = 12.566 * (0.5 + 0.5 * sd_valueNoise2((flakeOn > 0.5 ? xy / 0.09 : xy / 0.02), 0x0a23u));
        hingeDir = vec2(cos(ha), sin(ha));
        flakeTilt = flakeOn * min(${glf(LIFT.FLAKE_TILT_CAP_MM)}, fl * ${glf(LIFT.FLAKE_TILT_PER_MM)});
      }
      // edge curl of the outermost row: a WORLD-space lift of the free edge (tw^2 x ${LIFT.CURL_UM} um x curl, <= ${LIFT.CURL_CAP_UM} um),
      // applied after draping (QC SC-01: a local z offset went through the instance rotation / shear and the drape's
      // span ratio, and blew plates up into shards tens of um above the skin). Total lift above zTop <= ${LIFT.TOTAL_CAP_UM} um.
      curlAmt = k == 0 && flakeOn < 0.5 ? clamp(${M['sc.edgeCurl']}(f), 0.0, 1.0) : 0.0;
    }
    if (kind == ${CELL.fibroblast} || kind == ${CELL.myofibroblast}) {
      float act = clamp(${MM['dermis.fibroActivity']}(m) - 1.0, 0.0, 1.0);
      float col = clamp(${M['dermis.fibroCollapse']}(f), 0.0, 1.0);
      float L = (${glf(C.FR[0])} + ${glf(C.FA[0] - C.FR[0])} * act) * (1.0 - 0.45 * col) / ${glf(C.FR[0])};
      float W = (${glf(C.FR[1])} + ${glf(C.FA[1] - C.FR[1])} * act) * (1.0 + 0.2 * col) / ${glf(C.FR[1])};
      Bm[0] *= L; Bm[1] *= W; Bm[2] *= W;
    }
    if (kind == ${CELL.melanocyte}) pos *= aArm > 0.0 ? 1.0 + (${MM['epi.dendricity']}(m) - 1.0) * aArm : 0.75; // body 9 um, dendrites x dendricity
    vec3 off = Bm * pos + instanceMatrix[3].xyz;
    cz = centre.z + instanceMatrix[3].z;
    world = centre + off;
    nrm = transpose(inverse(Bm)) * nrm;
    if (mode >= ${MODE.ROW} && (kind == ${CELL.corneocyte} || kind == ${CELL.granular})) {
      // thin plates (38 x 1.05 um corneocytes, 25 x 3 um granular cells) lie IN their stratum: each vertex is draped
      // onto the live row surface at its own xy (furrow walls, papilla domes), so a plate never pokes out of the skin
      // or across a furrow; the plate's normal follows the row surface's secant slope over the plate radius.
      float sc = clamp(sv, 0.02, 0.98);
      float zDelta = centre.z - (span.x + (span.y - span.x) * sc);
      vec2 vxy = xy + off.xy;
      sc = clamp(sdm_rowS(layer, k, n, sdm_rowBend(layer, n, vxy)), 0.02, 0.98);
      LayerStack s2 = sd_layers(vxy, f);
      vec2 sp2 = sd_layerSpan(layer, s2);
      vZc = s2.zTop - sd_surfaceHeight(vxy);
      // span ratio from spans clamped to >= 1 um and to [0.25, 4]: near pores and orifices the SC span collapses
      float hzs = instanceMatrix[3].w < 1.5 ? clamp(max(1e-3, sp2.x - sp2.y) / max(1e-3, span.x - span.y), 0.25, 4.0) : 1.0;
      world = vec3(vxy, sp2.x + (sp2.y - sp2.x) * sc + zDelta + off.z * hzs);
      if (kind == ${CELL.corneocyte}) {
        // FF-1: hinged lifts (JS twin corneocyteLiftUm). tw = 0 at the hinge edge .. 1 at the free edge of this plate
        vec2 loc = (Bm * pos).xy;
        float tw = clamp(0.5 + 0.5 * dot(loc, hingeDir) / max(1e-4, length(Bm[0].xy)), 0.0, 1.0);
        if (flakeOn > 0.5) {
          float tilt = flakeTilt * tw;
          // the outer plate of a flake rests ON the skin along its hinge edge (bottom face at zTop) and its free edge
          // stands up: from above a whole true-size plate (38 um, ~1 um thick) with one raised edge, anchored
          world.z = s2.zTop + ${glf(LIFT.FLAKE_BASE_MM)} + off.z * hzs + tilt;
          // the surface guard is for plates that should stay IN the stratum; a flake plate is meant to sit on top, and
          // a furrow dipping under its flat fan between rim vertices punched holes in it, so its guard is lifted clear
          sdmLift = ${glf(LIFT.TOTAL_CAP_MM + 0.006)};
        } else if (curlAmt > 0.0) {
          curlLift = min(${glf(LIFT.CURL_CAP_MM)}, curlAmt * tw * tw * ${glf(LIFT.CURL_MM)});
          sdmLift = curlLift;
        }
      }
      float e = max(0.002, 0.5 * length(Bm[0].xy));
      vec2 spx = sd_layerSpan(layer, sd_layers(xy + vec2(e, 0.0), f));
      vec2 spy = sd_layerSpan(layer, sd_layers(xy + vec2(0.0, e), f));
      float z0 = span.x + (span.y - span.x) * sc;
      vec2 g = vec2(spx.x + (spx.y - spx.x) * sc - z0, spy.x + (spy.y - spy.x) * sc - z0) / e;
      // how far this vertex's drape departs from the plate's mean plane (furrow walls, V floors, papilla domes)
      bend = abs(world.z - (centre.z + dot(g, off.xy) + off.z * hzs));
      nrm = vec3(nrm.xy - g * nrm.z, nrm.z);
      Bm = mat3(vec3(1.0, 0.0, g.x), vec3(0.0, 1.0, g.y), vec3(0.0, 0.0, 1.0)) * Bm; // local frame for the ray casts
      // a rigid 38 um plate cannot follow a pore funnel or a steep furrow wall: there it stood up as a vertical ribbon
      // above the skin (QC SC-01, visible once dry scale whitens it). Plates whose stratum slopes > 50 deg over their
      // radius, or where the stratum thins below 3 um (funnel lip), are left to the surface shading / face mosaic.
      // Per instance (g and span are sampled at the instance centre), so no triangle is half hidden.
      if (dot(g, g) > 1.42 || span.x - span.y < 0.003) hide = true;
    }
    world.z += curlLift;
  }
  // ---- live visibility rules (micro/rules.js) ----
  float melP = min(0.5, ${glf(C.MEL_FRAC)} * ${MM['epi.melanocytes']}(m));
  float mitP = min(0.5, ${glf(C.MITOTIC_INDEX)} * ${MM['epi.mitosis']}(m));
  float lcP = k < ${C.LC_ROWS} ? min(0.5, ${glf(C.LC_FRAC)} * ${MM['epi.langerhans']}(m)) : 0.0;
  float tP = k <= 1 ? min(0.5, (${glf(C.EPI_TCELLS_PER_MM2)} + ${MM['epi.lymphoExo']}(m)) * ${glf(C.TCELL_FRAC_PER_MM2)}) : 0.0;
  float sbP = sdm_sunburnProb(${M['epi.sunburnPerMm']}(f), k, n);
  if (rule == ${RULE.MELANOCYTE}) hide = hide || u1 >= melP;
  else if (rule == ${RULE.BASAL}) hide = hide || u1 < melP || u2 < mitP || sdm_inVesicle(world, f, s);
  else if (rule == ${RULE.MITOTIC}) hide = hide || u1 < melP || u2 >= mitP;
  else if (rule == ${RULE.SPINOUS}) hide = hide || u1 < lcP + tP || u2 < sbP || sdm_inVesicle(world, f, s);
  else if (rule == ${RULE.LANGERHANS}) hide = hide || u1 >= lcP;
  else if (rule == ${RULE.TCELL_EPI}) hide = hide || u1 < lcP || u1 >= lcP + tP;
  else if (rule == ${RULE.SUNBURN}) hide = hide || u1 < lcP + tP || u2 >= sbP;
  else if (rule == ${RULE.MUNRO}) hide = hide || u1 >= min(1.0, ${M['epi.neutroSC']}(f) * ${glf(PATH.MUNRO_A * PATH.MUNRO_A)});
  else if (rule == ${RULE.KOGOJ}) hide = hide || u1 >= min(1.0, ${M['epi.kogoj']}(f));
  else if (rule >= ${RULE.INFILTRATE} && rule < ${RULE.INFILTRATE + 5}) {
    int idx = rule - ${RULE.INFILTRATE};
    float fi = idx == 0 ? ${MM['dermis.infiltrate.lymph']}(m) : (idx == 1 ? ${MM['dermis.infiltrate.neut']}(m) : (idx == 2 ? ${MM['dermis.infiltrate.eos']}(m) : (idx == 3 ? ${MM['dermis.infiltrate.macro']}(m) : ${MM['dermis.infiltrate.melanophage']}(m))));
    hide = hide || u1 >= fi;
  }
  else if (rule == ${RULE.HYPHA}) hide = hide || u1 >= min(1.0, ${M['microbes.hyphae']}(f) * ${glf(PATH.HYPHA_P)});
  else if (rule == ${RULE.SPORE}) hide = hide || u1 >= 0.5 * ${M['microbes.spores']}(f);
  else if (rule == ${RULE.GRANULAR}) hide = hide || sdm_inVesicle(world, f, s);
  else if (rule == ${RULE.S_EPI}) hide = hide || u1 >= ${MM['microbes.sEpi']}(m) / 5.0;
  else if (rule == ${RULE.S_AUREUS}) hide = hide || u1 >= ${M['microbes.sAureus']}(f);
  else if (rule == ${RULE.COLLAGEN}) hide = hide || u1 >= 0.7 * ${M['dermis.collagen']}(f) * (1.0 - 0.6 * clamp(${MM['dermis.mmp']}(m), 0.0, 1.0)); // MMPs cut bundles
  else if (rule == ${RULE.ELASTIC}) hide = hide || u1 >= 0.65 * ${MM['dermis.elastic']}(m);
  else if (rule == ${RULE.PUSTULE}) hide = hide || u1 >= ${MM['follicle.pustule']}(m);
  else if (rule == ${RULE.CLOT}) hide = hide || u1 >= ${M['wound.clot']}(f);
  else if (rule == ${RULE.BLEED}) hide = hide || u1 >= max(${M['wound.bleed']}(f), ${M['wound.clot']}(f));
  else if (rule == ${RULE.MYOFIB}) hide = hide || u1 >= ${MM['wound.myofib']}(m);
  else if (rule == ${RULE.ANGIO}) hide = hide || u1 >= max(${MM['wound.angiogenesis']}(m), ${MM['vessels.angiogenesis']}(m));
  else if (rule == ${RULE.INFECTION}) hide = hide || u1 >= ${M['wound.infection']}(f);
  else if (rule == ${RULE.ELASTOSIS}) hide = hide || u1 >= ${M['dermis.elastosis']}(f);
  if (!hide && cz > s.dej && sdm_ulcered(xy)) hide = true;
  if (hide) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vK = vec4(0.0); return; }

  vec4 mv = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;
  vec4 mvPosition = mv;
  #include <clipping_planes_vertex>
  vLocal = pos;
  vec3 viewW = normalize(cameraPosition - world);
  vViewL = inverse(Bm) * viewW;
  vN = normalize(nrm);
  float fade = clamp((uSdmClock - aD.w) / 0.25, 0.0, 1.0);
  vK = vec4(float(kind), u2, aE.y, fade);
  float l3 = 1.0 - smoothstep(0.08, 0.128, uViewH);
  bool para = kind == ${CELL.corneocyte} && u2 < ${M['sc.parakeratosis']}(f);
  // CPD marks (QC SC-04): UVB is absorbed on the way down (upper layers most, basal fewest) and a supranuclear melanin
  // cap shades the nucleus under it; melanocytes add the "dark" CPDs made for hours after the exposure (QC SC-05)
  float melAmt = melW * ${M['epi.melanin']}(f) * ${MM['epi.transfer']}(m);
  float depthFrac = clamp((s.zTop - cz) / max(1e-6, s.zTop - s.dej), 0.0, 1.0);
  float cpdW = ${M['epi.cpd']}(f) * mix(1.0, 0.2, depthFrac) * (1.0 - 0.5 * clamp(0.7 * melAmt, 0.0, 0.92));
  float melCpd = ${MM['@props.melanocyteCpd']}(m);
  if (kind == ${CELL.melanocyte} && melCpd >= 0.0) cpdW = ${M['epi.cpd']}(f) * mix(1.0, 0.2, depthFrac) + max(0.0, melCpd - ${M['epi.cpd']}(f));
  vLook = vec4(melAmt, min(1.0, cpdW + ${MM['epi.pp64']}(m)), (kind != ${CELL.corneocyte} || para) ? 1.0 : 0.0, l3);
  vLook2 = vec4(aE.z, aE.w, kind == ${CELL.corneocyte} ? ${MM['sc.compaction']}(m) : ${M['epi.ipd']}(f), float(k));
  vW = vec4(world, sdmLift);
  vBend = bend > 1e-4 ? 1.0 : 0.0;
  vLook3 = vec4(${M['sc.edgeCurl']}(f), kind == ${CELL.mast} ? ${MM['dermis.mastDegran']}(m) : (kind == ${CELL.granular} ? clamp(${MM['epi.transitDays']}(m) / 40.0, 0.1, 1.5) : ${M['sc.nmf']}(f)), ${MM['sc.desmoRetention']}(m), ${M['sc.lipidIntegrity']}(f));
}
`

export const CELL_FS_MAIN = /* glsl */ `
varying vec3 vLocal;
varying vec3 vViewL;
varying vec3 vN;
varying vec4 vK;
varying vec4 vLook;
varying vec4 vLook2;
varying vec4 vLook3;
varying vec4 vW;
varying float vBend;
varying float vZc;
const vec3 SDM_LIV[${CELL_NAMES.length}] = ${table(livingColour)};
const vec3 SDM_HEC[${CELL_NAMES.length}] = ${table(heColour)};

float sdm_fh(vec3 q, uint salt) {
  ivec3 i = ivec3(floor(q));
  return sd_hash01(uvec3(uint(i.x), uint(i.y), uint(i.z) ^ salt));
}
// ray (o, d) vs ellipsoid (c, r): entry/exit t, or (-1, -1)
vec2 sdm_rayEll(vec3 o, vec3 d, vec3 c, vec3 r) {
  vec3 oo = (o - c) / r;
  vec3 dd = d / r;
  float a = dot(dd, dd);
  float b = dot(oo, dd);
  float cc = dot(oo, oo) - 1.0;
  float disc = b * b - a * cc;
  if (disc < 0.0) return vec2(-1.0);
  float sq = sqrt(disc);
  return vec2((-b - sq) / a, (-b + sq) / a);
}

void main() {
  #include <clipping_planes_fragment>
  #if NUM_CLIPPING_PLANES > 0
  // (FF) a cell cut by a section plane stops a hair (0.6 um + 1.5 px) behind it: its walls met the opaque face at the
  // face's own depth and z-fought through it as dotted hexagon / circle outlines (collagen tubes at tour stop 12). The
  // face draws the exact slice of the same cell (section mosaic + sdm_pathology), so nothing is lost.
  for (int i = 0; i < UNION_CLIPPING_PLANES; i++) {
    if (dot(vClipPosition, clippingPlanes[i].xyz) > clippingPlanes[i].w - (0.0006 + 1.5 * uMmPerPx)) discard;
  }
  #endif
  if (vK.w < 1.0 && vK.w < sd_bayer4(gl_FragCoord.xy + vec2(1.0, 3.0))) discard;
  int kind = int(vK.x + 0.5);
  // Bricks cache candidates between wound key changes. Clip the actual
  // segment against the live plug, including retraction and the new sheet.
  bool matrix = kind == ${CELL.collagen} || kind == ${CELL.elastic} || kind == ${CELL.oxytalan};
  if (kind == ${CELL.fibrin} || (matrix && sd_wound().present)) {
    int fill = sd_woundFill(vW.xyz, sd_sampleZones(vW.xy));
    if (kind == ${CELL.fibrin} ? fill != SD_FILL_CLOT :
        (fill == SD_FILL_CAVITY || fill == SD_FILL_CLOT || fill == SD_FILL_CRUST)) discard;
  }
  // surface guard: a draped 38 um corneocyte (25 um granular cell) is flat between its rim vertices, so over a furrow
  // (concave relief) its faces would chord ABOVE the skin, even from rows several um deep; wherever a plate bends
  // (vBend), it is cut exactly at the live zTop (+ any scenario curl / flake lift)
  // (QC SC-01: applied to every plate, not only where the drape bends: plate faces also chorded above the furrow V
  // floors and funnel rims where the per-vertex bend test missed them; whitened dry scale showed them as ribbons)
  if (kind == ${CELL.corneocyte} || kind == ${CELL.granular}) {
    // zTop = relief + a term that varies only with the zone fields and the 1 mm goosebump papules (constant across a
    // plate, interpolated from the vertices): no per-fragment zone sampling
    float zt = sd_surfaceHeight(vW.xy) + vZc;
    // outside Glass the opaque skin surface (WP2) is a triangulated mesh whose chords sag up to ~1 um below the true
    // zTop over convex crests and funnel rims: plates there poked through it as white ribbons once dry scale whitened
    // them (QC SC-01). From above the top row is hidden by that surface anyway (INT-6 draws the corneocyte outlines on
    // it), so the guard keeps a 1.2 um margin under zTop; scenario lift beyond it (flakes) still shows.
    float margin = uGlass == 1 ? 0.0 : 0.0012;
    // a lifted free edge (curl, flake: vW.w >= margin) is cut at zTop + its own lift, not 1.2 um under it (FF-1)
    if (vW.z > zt + max(0.0, vW.w) - margin * (1.0 - smoothstep(0.0, max(margin, 1e-6), vW.w)) + 2e-5) discard;
  }
  bool he = uPalette == 1;
  vec3 base = he ? SDM_HEC[kind] : SDM_LIV[kind];
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 lp = vLocal;
  float l3 = vLook.w;
  float spec = 0.0;
  if (kind == ${CELL.corneocyte}) {
    // dry, curling cells whiten (scale); lipid mortar (ochre) coats the faces, patchy when lipidIntegrity falls;
    // corneodesmosome rivets near the rims, fewer in the top layers; NMF sparkle
    base = mix(base, ${v3(lin('stratumCorneumDry'))}, clamp(vLook3.x, 0.0, 1.0) * 0.8);
    // NMF holds water in the corneocytes: well hydrated (NMF high) they are translucent and look darker, NMF-poor dry
    // cells scatter more and look whiter; compaction makes them denser
    float nmf = clamp(vLook3.y, 0.0, 1.5);
    base = mix(base, ${v3(lin('stratumCorneumDry'))}, 0.6 * clamp(1.0 - nmf, 0.0, 1.0));
    base *= (1.0 - 0.3 * clamp(nmf - 1.0, 0.0, 0.5)) * (1.0 - 0.12 * vLook2.z);
    float face = smoothstep(0.75, 0.95, abs(lp.z));
    float rr = length(lp.xy);
    float patchy = smoothstep(0.35, 0.65, (0.5 + 0.5 * sd_valueNoise2(lp.xy * 3.0 + vK.z * 37.0, 0x0a22u)) * 0.6 + 0.4 * vLook3.w);
    float lip = vLook3.w * patchy;
    base = mix(base, he ? ${v3(linHe('stratumCorneum'))} * 0.9 : ${v3(mixc(lin('filmCeramide'), lin('serousCrust'), 0.35))}, 0.45 * face * lip);
    // where the lipid mortar is lost, the plate rims stand bare and open: dark gaps
    base *= 1.0 - 0.45 * (1.0 - vLook3.w) * smoothstep(0.72, 0.95, rr) * (1.0 - vLook2.z);
    float topRows = vLook2.w < 3.0 ? ${glf(0.2)} : 1.0;
    float dens = clamp(topRows + max(0.0, vLook3.z) * 0.8 - max(0.0, -vLook3.z) * 0.6, 0.05, 1.0);
    vec2 cell = floor(lp.xy * 9.0);
    float riv = step(1.0 - 0.35 * dens, sdm_fh(vec3(cell, 2.0), 52u)) * smoothstep(0.55, 0.85, rr);
    float rd = length(fract(lp.xy * 9.0) - 0.5);
    base = mix(base, he ? ${v3(linHe('nuclei'))} : ${v3(lin('cellNucleus'))}, 0.6 * face * riv * (1.0 - smoothstep(0.18, 0.3, rd)) * max(l3, 0.4));
    // NMF sparkle: tiny round glints (density follows sc.nmf)
    vec2 gq = lp.xy * 22.0;
    float gd = length(fract(gq) - 0.5);
    spec = 0.5 * face * step(1.0 - 0.012 * clamp(vLook3.y, 0.0, 1.5), sdm_fh(vec3(floor(gq), 3.0), 53u)) * (1.0 - smoothstep(0.12, 0.2, gd));
  } else if (kind == ${CELL.granular} || kind == ${CELL.mast} || kind == ${CELL.eosinophil} || kind == ${CELL.melanocyte} || kind == ${CELL.macrophage}) {
    // keratohyalin granules / mast-cell and eosinophil granules / melanin granules (phagocytosed in melanophages)
    float gth = kind == ${CELL.granular} ? 1.0 - 0.2 * vLook3.y : 0.62; // keratohyalin needs time: fast transit, fewer granules
    float g = step(gth, sdm_fh(lp * (kind == ${CELL.granular} ? 7.0 : 11.0), 54u));
    vec3 gc = kind == ${CELL.granular} ? (he ? ${v3(linHe('nuclei'))} : ${v3(lin('cellNucleus'))} * 0.8) :
              (kind == ${CELL.eosinophil} ? ${v3(lin('serousCrust'))} : (kind == ${CELL.mast} ? (he ? ${v3(linHe('nuclei'))} : ${v3(lin('cellNucleus'))}) : ${MEL}));
    float amt = kind == ${CELL.macrophage} ? (vK.y > 1.5 ? 0.6 : 0.0) : 0.55; // melanophage: phagocytosed melanin
    if (kind == ${CELL.mast}) amt *= 1.0 - 0.7 * vLook3.y; // degranulation (vLook3.y carries mastDegran for mast cells)
    base = mix(base, gc, amt * g * max(l3, 0.35));
  } else if (kind == ${CELL.mitotic}) {
    // metaphase: rounded, refractile cell with a dark chromosome plate across its middle (visible without L3)
    float plate = 1.0 - smoothstep(0.18, 0.28, abs(lp.z));
    base = mix(base * 1.08, he ? ${v3(linHe('nuclei'))} : ${v3(lin('cellNucleus'))} * 0.5, 0.75 * plate * (1.0 - smoothstep(0.55, 0.75, length(lp.xy))));
  } else if (kind == ${CELL.adipocyte}) {
    spec = 0.18 * pow(max(0.0, dot(reflect(-normalize(vViewL), N), N)), 24.0); // a small wet glint, not a plastic sheen
  }
  // lighting: wrap key + fill + hemispheric ambient + rim (cells are translucent: soft terminator)
  vec3 Lk = vec3(${nrm(KEY.dir).map(glf).join(', ')});
  vec3 Lf = vec3(${nrm(FILL.dir).map(glf).join(', ')});
  float wk = clamp((dot(N, Lk) + 0.5) / 1.5, 0.0, 1.0);
  float wf = clamp((dot(N, Lf) + 0.5) / 1.5, 0.0, 1.0);
  float amb = 0.30 + 0.10 * N.z;
  vec3 col = base * (amb + 0.70 * wk + 0.22 * wf);
  // membrane rim: a translucent bead brightens toward its silhouette (STYLE.cells.rimLight)
  col += base * ${glf(STYLE.cells.rimLight)} * pow(1.0 - max(dot(N, normalize(vViewL)), 0.0), 3.0);
  col += spec * vec3(1.0);
  // ---- sub-cell detail (L3): nucleus, melanin cap, CPD marks, ray-cast inside the cell ----
  if (l3 > 0.0 && vLook.z > 0.5 && vLook2.x > 0.0) {
    vec3 d = -normalize(vViewL);
    vec3 nc = kind == ${CELL.adipocyte} ? vec3(vK.y, 0.0, 0.0) : vec3(0.0); // adipocyte: crescent nucleus at the rim
    vec3 nr = vec3(vLook2.x, vLook2.x, vLook2.y);
    if (kind == ${CELL.adipocyte}) nr = vec3(vLook2.y, vLook2.x, vLook2.x);
    vec2 tn = sdm_rayEll(lp, d, nc, nr);
    if (vLook.x > 0.0) {
      // supranuclear melanin cap ("parasol"), melanosome clusters as speckle (cell-histology §2.1)
      vec3 cr = vec3(nr.x * 1.5, nr.y * 1.5, nr.z + 0.25);
      vec2 tc = sdm_rayEll(lp, d, nc + vec3(0.0, 0.0, 0.35 * nr.z), cr);
      if (tc.y > 0.0) {
        vec3 hp = lp + d * max(0.0, tc.x);
        float above = smoothstep(0.1, 0.5, (hp.z - nc.z) / max(1e-3, nr.z));
        float speck = step(0.35, sdm_fh(hp * 16.0, 55u));
        vec3 melc = mix(${MEL}, ${v3(lin('melanosomeEu'))} * 0.7, 0.85 * vLook2.z); // IPD: oxidised, darker grey-brown
        col = mix(col, melc * (amb + 0.5 * wk), clamp(0.7 * vLook.x, 0.0, 0.92) * above * speck * l3);
      }
    }
    if (tn.y > 0.0) {
      float th = clamp((tn.y - max(0.0, tn.x)) * 0.8, 0.0, 1.0);
      bool dark = kind == ${CELL.atypicalKeratinocyte} || kind == ${CELL.sunburnCell} || kind == ${CELL.mitotic};
      vec3 ncol = he ? ${v3(linHe('nuclei'))} : ${v3(lin('cellNucleus'))} * (dark ? 0.55 : 0.85);
      float na = (he ? 0.92 : ${glf(STYLE.cells.nucleusAlpha)}) * th;
      col = mix(col, ncol * (amb + 0.5 * wk), na * l3);
      if (vLook.y > 0.0) {
        // CPD marks: symbolic yellow kinks in the nucleus (SPEC §3.4)
        vec3 hp = lp + d * max(0.0, tn.x);
        // short kinks: elongated hash cells (bent dashes, not round dots), density proportional to the weighted CPD
        vec3 kq = (hp - nc) / nr * vec3(3.0, 6.0, 3.0);
        float kpd = step(1.0 - 0.9 * min(1.0, vLook.y), sdm_fh(kq, 56u)) * step(0.25, abs(fract(kq.y + 0.5 * sin(kq.x * 3.0)) - 0.5));
        col = mix(col, ${v3(lin('serousCrust'))}, 0.9 * kpd * l3);
      }
    }
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
