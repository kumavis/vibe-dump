// src/micro/particles.js — WP4. Stateless instanced particles (SPEC §5.8). Emitters come from state.particles
// (re-read on state:changed); the tier budget B (600 tier 0, 4,000 tiers 1-2) is split deterministically: every
// particle KIND the scenario declares gets an equal share B_k (so a kind's count never depends on which OTHER kinds
// happen to be active), and within a kind n_i = floor(B_k * rate_i / max(sum(rate), ref_k)) over the emitters active
// at the scenario second. ref_k = 0 (relative: rates are visual) except for water vapour, whose rate is TEWL / 6 g/m2/h
// and whose reference is 3 per emitter (TEWL 18): baseline skin fills a third of the vapour share, petrolatum
// (TEWL 0.16) ~1 %, so the vapour COUNT follows TEWL over time, not just between zones (QC SC-02). Under an occlusive
// film the vapour held back (baseline minus escaping) is drawn rising and falling back inside the film. One InstancedMesh per particle kind; per-frame motion is the vertex
// shader evaluating p(i, seed, sec, animT) (animT = 0 when frozen: screenshots are deterministic). 'surface' and
// 'wound' regions ride the live surface through sd_layers in the shader.
// UV photons: UVB stops 90 % in the epidermis and 15 % of those entering the viable epidermis reach the basal
// layer; UVA reaches the dermis in 45 % (§2.8 uvbEpidermalAbsorbed, uvbReachingBasal, uvaReachingDermis).
// Symbolic markers (photons, vapour, micelles, lipids, cytokines, scissors) are drawn at a size proportional to the
// visible height (declared "symbolic" by the scenarios' info cards); cells (RBCs, platelets, neutrophils,
// macrophages, keratinocytes, the tagged cell) keep their true size.

import {
  InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, ShaderMaterial, OctahedronGeometry, Group, DoubleSide, Vector3, Vector4,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PARTICLE_NAMES, TIER_CAPS, LOD, ENUMS } from '../core/contract.js'
import { ZONEF_MACROS } from '../core/pack.js'
import { getLayout } from '../core/layout.js'
import { val } from '../data/anatomy.js'
import { glf } from '../core/glsl/hash.glsl.js'
import { CORE_CHUNKS } from './material.js'
import { MICRO_GLSL } from './zonetex.js'
import { lin, linHex, v3, mixc } from './colors.js'
import { UV_COLOURS } from '../scenarios/care-shared.js'

const UVB_EPI = val('uvbEpidermalAbsorbed') // 0.90
const UVB_BASAL = val('uvbReachingBasal') // 0.15
const UVA_DERMIS = val('uvaReachingDermis') // 0.45
const FILM_SUNSCREEN = ENUMS['surface.film.kind'].indexOf('sunscreen')
const ZM = ZONEF_MACROS
const KERATINOCYTE_CRAWL = PARTICLE_NAMES.indexOf('keratinocyte-crawl')
// symbolic markers are hidden in the main view above this H (QC UX-16): at block scale a constant-screen-size marker
// is tens of um across and reads as dust; the cell-scale magnifier keeps them
const SYMBOLIC_MAX_H = 3

/** Per-kind visual: [colour (linear), true size um or 0 = symbolic, period s (ambient loop), symbolic size factor]. */
const KIND = {
  // UVB magenta-violet, UVA sky blue: different HUES (FF-2; QC SC-03 had only pushed two violets apart in lightness,
  // which read as one colour). The info-card key uses the same hexes (scenarios/care-shared.js UV_COLOURS).
  'uv-b': [linHex(UV_COLOURS.uvb), 0, 1.6, 1],
  'uv-a': [linHex(UV_COLOURS.uva), 0, 1.6, 1],
  'water-vapour': [lin('waterVapour'), 0, 4, 0.8],
  steam: [mixc(lin('waterVapour'), [1, 1, 1], 0.5), 0, 3, 1.6],
  micelle: [lin('filmLather'), 0, 3, 0.7],
  'lipid-bead': [lin('filmCeramide'), 0, 5, 0.7],
  humectant: [lin('filmHumectant'), 0, 5, 0.6],
  'lamellar-release': [lin('filmCeramide'), 0, 4, 0.5],
  hapten: [lin('serum'), 0, 6, 0.6],
  ros: [lin('erythemaTint'), 0, 2, 0.5],
  'mmp-scissor': [lin('scarImmature'), 0, 6, 0.9],
  histamine: [lin('interstitialFluid'), 0, 3, 0.5],
  il17: [lin('psoriasisPlaque'), 0, 4, 0.5],
  'tagged-cell': [lin('uvaPhoton'), 12, 0, 0],
  ice: [lin('septumFascia'), 0, 8, 0.9],
  'rbc-flow': [lin('rbc'), val('rbcUm')[0], 2.5, 0],
  platelet: [mixc(lin('cellCytoplasm'), lin('rbc'), 0.2), val('plateletUm')[0], 3, 0],
  'neutrophil-crawl': [lin('neutrophilLiving'), val('neutrophilUm'), 30, 0],
  'macrophage-crawl': [lin('cellCytoplasm'), val('macrophageUm'), 40, 0],
  'keratinocyte-crawl': [lin('viableEpidermis'), 12, 40, 0],
}
const REGION = { box: 0, surface: 1, follicle: 2, wound: 3, vessel: 4 }
/** Absolute reference rate per emitter of a kind (allocateParticles); kinds not listed are relative. */
export const PARTICLE_REF = Object.freeze({ 'water-vapour': 3 })
const FILM_OCCLUSIVE = ENUMS['surface.film.kind'].indexOf('occlusive')

const VS = /* glsl */ `
attribute vec4 aP;   // i (instance index within its emitter), seed, region code, zone row
attribute vec4 aA;   // region params A
attribute vec4 aB;   // region params B
attribute vec4 aK;   // kind index, from sec, to sec, n of the emitter
uniform float uPartSec;
uniform vec3 uPWin0; // main viewport window (cx, cy, half size): surface particles are spread where they are seen
uniform vec3 uPWin1; // magnifier window (half size 0 = inactive)
uniform float uPMag; // 1 = the magnifier-only pool (layer MAGNIFIER): draws the symbolic particles of the magnifier window
uniform vec4 uPFace0; // main view on a cut face: (axis 1 = x / 2 = y / 0 none, face coordinate, outward sign, eps mm)
uniform vec4 uPFace1; // the same for the magnifier
varying vec3 vCol;
varying float vAlpha;
varying vec3 vN;
varying float vFace; // 1 = drawn on the cut face (in front of the section, so not clipped by that face's side plane)
varying float vFlat; // 1 = unlit (photon streaks and stop flashes)
const vec3 PCOL[${PARTICLE_NAMES.length}] = vec3[${PARTICLE_NAMES.length}](${PARTICLE_NAMES.map((k) => v3(KIND[k][0])).join(', ')});
const vec4 PVIS[${PARTICLE_NAMES.length}] = vec4[${PARTICLE_NAMES.length}](${PARTICLE_NAMES.map((k) => `vec4(${glf(KIND[k][1])}, ${glf(KIND[k][2])}, ${glf(KIND[k][3])}, 0.0)`).join(', ')});
float ph(float i, float seed, float k) { return sd_hash01(uvec3(uint(i), uint(seed), uint(k))); }
vec2 onFace(vec2 p, vec4 face) {
  if (face.x > 1.5) p.y = face.y;
  else if (face.x > 0.5) p.x = face.y;
  return p;
}
vec2 zonePoint(float i, float seed, int zone, vec4 A, vec4 B, vec4 face) {
  // rejection-sample the block footprint (or A.xy..B.xy) for a point inside the zone (w >= 0.5); on a cut face the
  // point lies on the face line (QC SC-03)
  vec2 lo = A.xy; vec2 hi = B.xy;
  vec2 p = onFace(mix(lo, hi, vec2(ph(i, seed, 1.0), ph(i, seed, 2.0))), face);
  if (zone <= 0) return p;
  for (int t = 0; t < 6; t++) {
    float e;
    if (sd_zoneWeight(zone, p, e) >= 0.5) return p;
    p = onFace(mix(lo, hi, vec2(ph(i, seed, 3.0 + float(t)), ph(i, seed, 13.0 + float(t)))), face);
  }
  return vec2(1e3);
}
// depth fraction with an exponential fall-off (Beer-Lambert: most absorbed near the entry side of the band)
float expDepth(float r, float k) { return -log(1.0 - r * (1.0 - exp(-k))) / k; }
void main() {
  int kind = int(aK.x + 0.5);
  float i = aP.x;
  float seed = aP.y;
  int region = int(aP.z + 0.5);
  int zone = int(aP.w + 0.5);
  vec4 vis = PVIS[kind];
  float H = uViewH;
  float size = vis.x > 0.0 ? 0.5 * vis.x * 1e-3 : 0.004 * H * vis.z;
  float period = max(0.5, vis.y);
  float phase = fract(uAnimT / period + ph(i, seed, 0.0));
  float r1 = ph(i, seed, 21.0);
  float r2 = ph(i, seed, 22.0);
  vec3 c = vec3(0.0);
  vec3 stretch = vec3(1.0);
  float alpha = 1.0;
  bool hide = uPartSec < aK.y || uPartSec > aK.z;
  vFace = 0.0;
  vFlat = 0.0;
  vec4 face = vec4(0.0);
  if (region == ${REGION.box}) {
    c = mix(aA.xyz, aB.xyz, vec3(ph(i, seed, 1.0), ph(i, seed, 2.0), ph(i, seed, 3.0)));
  } else if (region == ${REGION.follicle}) {
    // around a follicle orifice, down the canal (A = orifice, B = axis dir)
    float t = ph(i, seed, 4.0) * 0.25;
    float a = ph(i, seed, 5.0) * 6.2832;
    c = aA.xyz + aB.xyz * t + vec3(cos(a), sin(a), 0.0) * 0.03;
  } else if (region == ${REGION.wound}) {
    vec2 d = aB.xy - aA.xy;
    vec2 n = normalize(vec2(-d.y, d.x) + 1e-9);
    vec2 p = aA.xy + d * ph(i, seed, 1.0) + n * (ph(i, seed, 2.0) - 0.5) * aA.z;
    // The path extends beyond the sample. Clamping those cells onto the
    // section plane piles up clipped particle silhouettes at the cut face.
    if (max(abs(p.x), abs(p.y)) + size >= 5.0) hide = true;
    p = clamp(p, vec2(-5.0), vec2(5.0));
    ZoneF fw = sd_sampleZones(p);
    LayerStack s = sd_layers(p, fw);
    c = vec3(p, s.zTop - ph(i, seed, 3.0) * aA.w);
    if (kind == ${KERATINOCYTE_CRAWL}) {
      // migrating keratinocytes (QC CUT-17): a flattened sheet on the plane the epithelial front crawls in (the bed of an
      // open moist wound, under the desiccated layer of a dry one, under the crust of an apposed one), as core wound.js
      SdWound w = sd_wound();
      vec3 cl = sd_woundClosest(p, w);
      ZoneF fPath = sd_sampleZones(cl.xy);
      float hw0 = sd_woundHalfW(w, fPath, 0.0);
      float dF0 = sd_woundFloorDepth(w, fPath, sd_profileU(w, sd_wallSite(w, p), cl.z, hw0));
      if (dF0 < 0.0 || ${ZM['wound.reepi']}(fw) >= 1.0) hide = true; // outside the wound, or already covered
      float dF = max(0.0, dF0);
      float zTop = s.zTop;
      float floorZ = zTop - dF;
      float granTopZ = zTop - (1.0 - ${ZM['wound.granulation']}(fw)) * sd_cavityDepth(w, fPath);
      bool scar = sd_woundIsScar(fw); // the one SCAR rule (QC-R2 R2-c)
      bool bridged = hw0 <= SD_EPI_BRIDGE_HALF_MM;
      float bedZ = scar ? zTop : max(floorZ, min(zTop, granTopZ));
      float crustBotZ = max(floorZ, zTop - (${ZM['wound.crustUm']}(fw) / 1000.0) * ${ZM['wound.crust']}(fw));
      bool dry = int(${ZM['wound.plane']}(fw) + 0.5) == 1;
      float loss = dry ? ${ZM['wound.depthLossUm']}(fw) / 1000.0 : 0.0;
      float top = sd_woundEpiTop(scar, dry, bridged, zTop, bedZ, crustBotZ, loss);
      c.z = top - 0.0025 - 0.006 * ph(i, seed, 7.0);
      stretch = vec3(1.0, 1.0, 0.3);
    }
    // Keep migrating cells beneath the dried plug, including their radius.
    float crust = ${ZM['wound.crustUm']}(fw) * ${ZM['wound.crust']}(fw) * 0.001;
    if (crust > 0.0 && c.z + size * stretch.z > s.zTop - crust) hide = true;
  } else if (region == ${REGION.vessel}) {
    // capillary loops near (A.xy): a papilla of the core lattice, up the arterial limb and down the venous one
    vec2 q = aA.xy + (vec2(ph(i, seed, 1.0), ph(i, seed, 2.0)) - 0.5) * 0.4;
    int j0 = int(floor(q.y / SD_PAPILLA_ROW_MM + 0.5));
    int i0 = int(floor(q.x / SD_PAPILLA_A_MM - 0.5 * float(j0) + 0.5));
    vec2 pc = sd_papillaCentre(i0, j0);
    LayerStack s = sd_layers(pc, sd_sampleZones(pc));
    float u = fract(phase + ph(i, seed, 6.0));
    float top = s.dermTop - 0.011;
    float side = u < 0.5 ? -1.0 : 1.0;
    float t = u < 0.5 ? u * 2.0 : (1.0 - u) * 2.0;
    c = vec3(pc + vec2(side * 0.0055, 0.0), mix(s.papBot, top, t));
  } else {
    // symbolic emitters are visual: their particles are spread over the visible window of the main view (odd ones
    // over the magnifier's when it is open), so a fixed budget reads the same at every zoom (rates stay in ratio)
    bool magWin = uPWin1.z > 0.0 && mod(i, 2.0) > 0.5;
    if (!magWin && uPMag < 0.5 && H > ${glf(SYMBOLIC_MAX_H)}) hide = true;
    // the magnifier's share is drawn only by the magnifier-only pool, so the main view never shows a dense column of
    // big symbolic markers over the inset's small target
    if (magWin != (uPMag > 0.5)) hide = true;
    vec3 win = magWin ? uPWin1 : uPWin0;
    face = magWin ? uPFace1 : uPFace0;
    vec2 lo = clamp(win.xy - win.z, vec2(-4.98), vec2(4.98));
    vec2 hi = clamp(win.xy + win.z, vec2(-4.98), vec2(4.98));
    vec2 p = zonePoint(i, seed, zone, vec4(lo, 0.0, 0.0), vec4(hi, 0.0, 0.0), face);
    if (p.x > 100.0) hide = true;
    p = clamp(p, vec2(-5.0), vec2(5.0));
    ZoneF zf = sd_sampleZones(p);
    LayerStack s = sd_layers(p, zf);
    c = vec3(p, s.filmTop);
    // kind-specific motion relative to the live surface
    if (kind == 0 || kind == 1) {
      // UV photons: fall from above, stop at a sampled depth (90 % of UVB in the epidermis, 15 % of those reaching
      // the viable epidermis get to the basal layer; 45 % of UVA reaches the dermis)
      float stopZ;
      // a sunscreen film stops all but 1/SPF of the burning (UVB) photons (SPF is an erythemal, UVB-weighted
      // measure); UVA is attenuated by 1/max(1, SPF/3) (design: the broad-spectrum UVA-PF >= SPF/3 convention)
      bool screen = int(${ZM['surface.film.kind']}(zf) + 0.5) == ${FILM_SUNSCREEN} && s.filmTop - s.zTop > 1e-6;
      float spf = max(1.0, ${ZM['surface.film.spf']}(zf));
      float trans = kind == 0 ? 1.0 / spf : 1.0 / max(1.0, spf / 3.0);
      // uneven film (QC SC-17): the zone's SPF is the effective value of the film as applied (its unevenness is
      // already in it), so the photons are only REDISTRIBUTED by the local thickness, T x (mean / here) capped to
      // [1/3, 3]: a thin film over a ridge passes ~2-3 x more, a pooled furrow less, the zone mean stays ~1/SPF (a pure
      // Beer-Lambert T^(here/mean) would raise the mean several-fold where ridges carry 20 % of the film)
      if (screen) {
        float meanUm = max(1e-3, ${ZM['@filmUm']}(zf));
        float hereUm = max(1e-3, (s.filmTop - s.zTop) * 1000.0);
        trans = min(1.0, trans * clamp(meanUm / hereUm, 0.333, 3.0));
      }
      if (screen && ph(i, seed, 24.0) >= trans) stopZ = mix(s.filmTop, s.zTop, expDepth(r2, 2.0));
      else if (kind == 0) {
        if (r1 > ${glf(UVB_EPI)}) stopZ = mix(s.dej, s.papBot, expDepth(r2, 2.0));
        else if (r2 < ${glf(UVB_BASAL)}) stopZ = mix(s.sbTop, s.dej, ph(i, seed, 23.0));
        else stopZ = mix(s.zTop, s.sbTop, expDepth(ph(i, seed, 23.0), 1.5));
      } else {
        // the 45 % that reach the dermis stop in the PAPILLARY dermis (SPEC §4.1.3 "UVA reaches papillary dermis"),
        // Beer-Lambert from the DEJ down to its base; they were drawn to 80 um below it, under the plexus (FF-2)
        if (r1 < ${glf(UVA_DERMIS)}) stopZ = mix(s.dej, s.papBot, expDepth(r2, 1.5));
        else stopZ = mix(s.zTop, s.dej, expDepth(r2, 1.0));
      }
      float startZ = s.filmTop + 0.35 * H;
      float fall = min(1.0, phase * 1.25);
      c.z = mix(startZ, stopZ, fall);
      // shorter streak once inside the tissue, so the stop depths read; on a cut face all markers fall on one line, so
      // only 2 in 5 are drawn there (same density per screen area as the surface view)
      stretch = vec3(0.6, 0.6, c.z < s.zTop ? 2.5 : 6.0);
      if (face.x > 0.5 && ph(i, seed, 31.0) > 0.4) hide = true;
      vFlat = 1.0;
      if (phase > 0.8) {
        // absorbed: a short round flash where the photon stopped
        float fl = (phase - 0.8) * 5.0;
        stretch = vec3(1.0 + 0.8 * (1.0 - fl));
        alpha = 1.0 - fl;
      }
    } else if (kind == 2 && aB.w > 0.5) {
      // vapour held back by an occlusive film: rises from the skin and falls back inside the film
      float th = s.filmTop - s.zTop;
      bool occl = int(${ZM['surface.film.kind']}(zf) + 0.5) == ${FILM_OCCLUSIVE};
      if (!occl || th < 1e-4) hide = true;
      float tri = 1.0 - abs(2.0 * phase - 1.0);
      c.z = s.zTop + th * (0.12 + 0.76 * tri);
      c.xy += vec2(sin(phase * 6.28 + r1 * 6.28), cos(phase * 6.28 + r2 * 6.28)) * 0.3 * th;
    } else if (kind == 2 || kind == 3) {
      c.z = s.filmTop + phase * 0.5 * H;
      c.xy += vec2(sin(phase * 6.0 + r1 * 6.28), cos(phase * 5.0 + r2 * 6.28)) * 0.02 * H;
      alpha = (1.0 - phase) * 0.7;
    } else if (kind == 4) {
      c.z = s.filmTop - 0.002 + 0.004 * sin(phase * 6.28 + r1 * 6.28);
    } else if (kind == 5 || kind == 6 || kind == 8) {
      c.z = mix(s.filmTop + 0.01, mix(s.zTop, s.scBot, 0.6 * r2), min(1.0, phase * 1.5));
      if (kind == 8) c.z = mix(s.filmTop + 0.01, mix(s.zTop, s.dej, r2), min(1.0, phase * 1.2));
    } else if (kind == 7) {
      // lamellar bodies: secreted at the granular / cornified junction, lipid spreading up into the lower SC
      c.z = mix(s.sgBot + 0.3 * (s.scBot - s.sgBot), s.scBot + 0.25 * (s.zTop - s.scBot), phase);
    } else if (kind == 9 || kind == 12) {
      c.z = mix(s.zTop, s.dej, r2) ;
      c.xy += vec2(sin(phase * 12.0 + r1 * 9.0), cos(phase * 11.0 + r2 * 7.0)) * 0.004;
    } else if (kind == 10 || kind == 11) {
      c.z = mix(s.dej - 0.02, s.dermBot + 0.6, r2);
      c.xy += vec2(sin(phase * 6.28), cos(phase * 6.28)) * 0.01;
    } else if (kind == 13) {
      // tagged cell (psoriasis race): rides from the basal layer to the surface over [from, to] (scenario time)
      float prog = clamp((uPartSec - aK.y) / max(1.0, aK.z - aK.y), 0.0, 1.0);
      c.z = mix(s.dej + 0.006, s.zTop - 0.003, prog);
      stretch = vec3(1.0, 1.0, mix(1.0, 0.15, prog));
      hide = uPartSec < aK.y;
    } else if (kind == 14) {
      c.z = s.filmTop + 0.003;
    } else if (kind >= 17) {
      c.z = mix(s.zTop, s.dej, r2);
    }
    if (face.x > 0.5) {
      // on a cut face: draw the marker a hair in FRONT of the section (outside the block, eps along the outward
      // normal), so tracks and stop points read over the section shading instead of hiding behind the opaque face
      float fo = face.y + face.z * (1e-4 + face.w); // face.y is 0.1 um inside the face (stack sampling)
      if (face.x > 1.5) c.y = fo; else c.x = fo;
      vFace = 1.0;
    }
  }
  if (region == ${REGION.box} && kind == 13) {
    // tagged cell in a box region: same race kinematics through the live stack at the box centre
    LayerStack s = sd_layers(c.xy, sd_sampleZones(c.xy));
    float prog = clamp((uPartSec - aK.y) / max(1.0, aK.z - aK.y), 0.0, 1.0);
    c.z = mix(s.dej + 0.006, s.zTop - 0.003, prog);
    stretch = vec3(1.0, 1.0, mix(1.0, 0.15, prog));
    hide = uPartSec < aK.y;
    // QC F6: a tagged cell on a block side face is drawn just in front of that face (not clipped by its plane), so the
    // opaque section does not hide it; its position on the face is its true one
    vec2 out2 = vec2(abs(c.x) > 4.985 ? sign(c.x) : 0.0, abs(c.y) > 4.985 ? sign(c.y) : 0.0);
    if (dot(out2, out2) > 0.0) {
      if (out2.x != 0.0) c.x = out2.x * (5.0 + size + 0.0005);
      if (out2.y != 0.0) c.y = out2.y * (5.0 + size + 0.0005);
      vFace = 1.0;
    }
  }
  if (uPMag > 0.5 && region != ${REGION.surface}) hide = true; // non-symbolic regions: the main pool serves both views
  if (hide) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vAlpha = 0.0; return; }
  vec3 world = c + position * size * stretch;
  vec4 mvPosition = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
  vCol = PCOL[kind];
  if (vFlat > 0.5 && stretch.z < 2.0) vCol = mix(vCol, vec3(1.0), 0.45); // stop flash
  vAlpha = alpha;
  vN = normal;
}
`
const FS = /* glsl */ `
varying vec3 vCol;
varying float vAlpha;
varying vec3 vN;
varying float vFace;
varying float vFlat;
void main() {
  // markers drawn on a cut face sit just outside it: the side plane of that face would clip them
  if (vFace < 0.5) {
  #include <clipping_planes_fragment>
  }
  if (vAlpha <= 0.0 || (vAlpha < 1.0 && vAlpha < sd_bayer4(gl_FragCoord.xy + vec2(2.0, 0.0)))) discard;
  // lit beads: a top-lit body with a darker limb, so pale beads separate from pale tissue (look-dev 3.3); never glowing
  float nz = clamp(normalize(vN).z, 0.0, 1.0);
  float l = vFlat > 0.5 ? 1.0 : (0.72 + 0.28 * nz) * mix(0.78, 1.0, smoothstep(0.0, 0.35, nz));
  gl_FragColor = vec4(vCol * l, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** §5.8 allocation (pure). Each particle kind declared by the scenario gets B / (number of kinds); within a kind the
 * emitters active at `sec` get n_i = floor(B_k * rate_i / max(sum(rate), ref_k x emitters)) (PARTICLE_REF; relative
 * kinds have ref 0). `zones` (optional, state.zones): a water-vapour emitter whose zone wears an occlusive film also
 * gets `bounce` = the vapour held back under it (baseline rate 1 minus the escaping rate), drawn inside the film. */
export function allocateParticles(particles, sec, budget, zones = null) {
  const all = (particles ?? []).filter((e) => PARTICLE_NAMES.includes(e.kind))
  const kinds = [...new Set(all.map((e) => e.kind))]
  const share = budget / Math.max(1, kinds.length)
  const out = []
  for (const kind of kinds) {
    const em = all.filter((e) => e.kind === kind && sec >= (e.from ?? 0) && sec <= (e.to ?? Infinity) && (e.rate ?? 1) > 0)
    if (!em.length) continue
    const sum = em.reduce((a, e) => a + (e.rate ?? 1), 0)
    const ref = (PARTICLE_REF[kind] ?? 0) * em.length
    const den = Math.max(sum, ref)
    for (const e of em) {
      const a = { e, kind: PARTICLE_NAMES.indexOf(kind), n: Math.floor((share * (e.rate ?? 1)) / den), bounce: 0 }
      if (kind === 'water-vapour' && zones) {
        const z = zones.find((q) => q.id === (e.region?.zone ?? e.zone ?? 'Z0'))
        const film = z?.fields?.surface?.film
        if (film?.kind === 'occlusive' && Math.max(film.dryUm ?? 0, film.wetUm ?? 0) > 0) a.bounce = Math.floor((share * Math.max(0, 1 - (e.rate ?? 1))) / den)
      }
      out.push(a)
    }
  }
  return out
}

const FACE_COS = Math.cos((30 * Math.PI) / 180)
/** The cut face a viewport looks at (target on a block side face or on the microtome cap, view direction within 30 deg
 * of its outward normal), or null: { axis 1 = x / 2 = y, coord (mm, a hair inside for the stack), sign (outward) }. */
export function viewFace(vp, microtome = null) {
  if (!vp || !vp.active || !vp.target || !vp.dir) return null
  const T = vp.target
  const d = vp.dir
  const L = Math.hypot(d[0], d[1], d[2]) || 1
  const faces = [[1, -5, -1], [1, 5, 1], [2, -5, -1], [2, 5, 1]]
  if (microtome) faces.push([microtome.axis === 'y' ? 2 : 1, microtome.pos, -1]) // keeps coordinate >= pos
  for (const [axis, c, sign] of faces) {
    if (Math.abs(T[axis - 1] - c) > 0.02) continue
    if ((sign * d[axis - 1]) / L < FACE_COS) continue
    return { axis, coord: c - sign * 1e-4, sign }
  }
  return null
}

export function createParticles(ctx, { microTex }) {
  const budget = TIER_CAPS[ctx.tier ?? 1].particles
  const secU = { value: 0 }
  const win0 = { value: new Vector3(0, 0, 5) }
  const win1 = { value: new Vector3(0, 0, 0) }
  const face0 = { value: new Vector4(0, 0, 0, 0) }
  const face1 = { value: new Vector4(0, 0, 0, 0) }
  // two materials, ONE program (same source and cache key; only the uPMag value differs): main pool + magnifier pool
  const makeMaterial = (mag) => {
    const m = new ShaderMaterial({
      name: 'sdm-particles',
      uniforms: { ...ctx.uniforms, uSdmZoneTex: { value: microTex.tex }, uPartSec: secU, uPWin0: win0, uPWin1: win1, uPFace0: face0, uPFace1: face1, uPMag: { value: mag } },
      vertexShader: [...CORE_CHUNKS, 'uniform highp sampler2D uSdmZoneTex;', MICRO_GLSL, '#include <common>', '#include <clipping_planes_pars_vertex>', VS].join('\n'),
      fragmentShader: [...CORE_CHUNKS.slice(0, 2), CORE_CHUNKS[6], '#include <common>', '#include <clipping_planes_pars_fragment>', FS].join('\n'),
      clipping: true,
      side: DoubleSide,
    })
    m.clippingPlanes = ctx.clipPlanes ?? null
    m.customProgramCacheKey = () => 'sdm-particles|v2'
    ctx.lod.register(m, null)
    return m
  }
  const material = makeMaterial(0)
  const materialMag = makeMaterial(1)
  const geo = mergeVertices(new OctahedronGeometry(1, 0).deleteAttribute('uv'))
  geo.computeVertexNormals()
  const group = new Group()
  group.name = 'micro-particles'
  ctx.scene.add(group)
  const pools = new Map() // kind index -> { mesh, attrs, cap }
  let total = 0

  function pool(k, need) {
    let p = pools.get(k)
    if (p && p.cap >= need) return p
    const cap = Math.max(64, need, p ? p.cap * 2 : 0)
    if (p) {
      group.remove(p.mesh, p.meshMag)
      p.mesh.geometry.dispose()
      p.mesh.dispose()
      p.meshMag.dispose()
    }
    const g = geo.clone()
    const attrs = {}
    for (const n of ['aP', 'aA', 'aB', 'aK']) {
      const a = new InstancedBufferAttribute(new Float32Array(cap * 4), 4)
      a.setUsage(DynamicDrawUsage)
      g.setAttribute(n, a)
      attrs[n] = a
    }
    const mesh = new InstancedMesh(g, material, cap)
    mesh.frustumCulled = false
    mesh.layers.set(LOD.L0)
    mesh.count = 0
    mesh.name = `micro-particles:${PARTICLE_NAMES[k]}`
    // magnifier-only twin over the same attributes (symbolic markers of the inset window)
    const meshMag = new InstancedMesh(g, materialMag, cap)
    meshMag.frustumCulled = false
    meshMag.layers.set(LOD.MAGNIFIER)
    meshMag.count = 0
    meshMag.name = `micro-particles-mag:${PARTICLE_NAMES[k]}`
    group.add(mesh, meshMag)
    p = { mesh, meshMag, attrs, cap }
    pools.set(k, p)
    return p
  }
  pool(0, 64) // one pool from boot: the warm-up compiles the particle program

  function regionParams(e, state) {
    const r = e.region ?? { kind: 'surface' }
    const zoneRow = (id) => Math.max(0, state.zones.findIndex((z) => z.id === id))
    switch (r.kind) {
      case 'box': return [REGION.box, 0, [...r.min, 0], [...r.max, 0]]
      case 'follicle': {
        const f = getLayout().follicles.find((q) => q.id === r.id) ?? getLayout().follicles[0]
        return [REGION.follicle, 0, [...f.orifice, 0], [...f.axisDir, 0]]
      }
      case 'wound': {
        const w = state.wound
        if (!w) return null
        return [REGION.wound, 0, [w.a[0], w.a[1], w.widthMm + w.gapeMm * 0.5, Math.min(w.depthMm, 1.5)], [w.b[0], w.b[1], 0, 0]]
      }
      case 'vessel': {
        const t = ctx.viewports?.main?.target ?? [0, 0, 0]
        return [REGION.vessel, 0, [t[0], t[1], 0, 0], [0, 0, 0, 0]]
      }
      default: return [REGION.surface, zoneRow(r.zone ?? e.zone ?? 'Z0'), [0, 0, 0, 0], [0, 0, 0, 0]]
    }
  }

  let lastSig = ''
  function update(state) {
    const sec = state.clock?.sec ?? 0
    secU.value = sec
    const alloc = allocateParticles(state.particles, sec, budget, state.zones)
    const em = alloc.map((a) => a.e)
    // the allocation (and the attribute upload) only changes with the active emitter set; motion is in the shader
    const sig = JSON.stringify([em, alloc.map((a) => a.n + a.bounce * 1e5), state.wound, state.zones.map((z) => z.id), ctx.viewports?.main?.target?.map((v) => Math.round(v * 20))])
    if (sig === lastSig) return
    lastSig = sig
    const perKind = new Map()
    for (const { e, kind: k, n, bounce } of alloc) {
      const rp = regionParams(e, state)
      if (!rp) continue
      if (!perKind.has(k)) perKind.set(k, [])
      if (n > 0) perKind.get(k).push({ e, n, rp })
      // held-back vapour under an occlusive film (aB.w = 1), its own seed stream
      if (bounce > 0) perKind.get(k).push({ e: { ...e, seed: ((e.seed ?? 1) + 7919) >>> 0 }, n: bounce, rp: [rp[0], rp[1], rp[2], [0, 0, 0, 1]] })
    }
    total = 0
    for (const [k, p] of pools) if (!perKind.has(k)) p.mesh.count = p.meshMag.count = 0
    for (const [k, list] of perKind) {
      const need = list.reduce((a, x) => a + x.n, 0)
      const p = pool(k, need)
      let j = 0
      for (const { e, n, rp } of list) {
        for (let i = 0; i < n; i++, j++) {
          p.attrs.aP.array.set([i, (e.seed ?? 1) >>> 0, rp[0], rp[1]], j * 4)
          p.attrs.aA.array.set(rp[2], j * 4)
          p.attrs.aB.array.set(rp[3], j * 4)
          p.attrs.aK.array.set([k, e.from ?? 0, e.to ?? 1e12, n], j * 4)
        }
      }
      for (const a of Object.values(p.attrs)) {
        a.addUpdateRange(0, need * 4)
        a.needsUpdate = true
      }
      p.mesh.count = p.meshMag.count = need
      total += need
    }
  }

  const setWin = (u, vp) => {
    if (!vp || !vp.active) return u.value.set(0, 0, 0)
    u.value.set(vp.target[0], vp.target[1], Math.min(5, Math.max(0.03, 0.8 * vp.H)))
  }
  const setFace = (u, vp) => {
    const f = viewFace(vp, ctx.display?.microtome)
    if (!f) return u.value.set(0, 0, 0, 0)
    u.value.set(f.axis, f.coord, f.sign, Math.max(2e-5, 0.004 * vp.H))
  }
  return {
    update,
    frame() {
      setWin(win0, ctx.viewports?.main)
      if (win0.value.z === 0) win0.value.set(0, 0, 5)
      setWin(win1, ctx.viewports?.magnifier)
      setFace(face0, ctx.viewports?.main)
      setFace(face1, ctx.viewports?.magnifier)
    },
    count: () => total,
    budget,
    material,
  }
}

