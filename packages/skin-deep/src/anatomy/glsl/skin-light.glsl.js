// src/anatomy/glsl/skin-light.glsl.js — WP2. Skin-surface GLSL (prefix sda_):
//   SKIN_LIGHT_GLSL        the visible top of the tissue (`sda_surfaceZ`: layer stack + non-wound crust + wound cavity
//                          and fill classes) and the per-fragment skin colour (`sda_skin`) driven by sd_sampleZones:
//                          melanin / ipd tone, erythema, pallor, perfusion, telangiectasia, follicle halos, pigment
//                          (zone + 8 spots), scale, flakes, crust, film, fissures, vesicles, Auspitz dots, pustule
//                          roofs, scar, wound fill, blood, RSTL overlay (§5.7, §6.9 consumer matrix).
//   wrapSssPhysicalChunk() the lights_physical_pars_fragment chunk with a per-channel wrap diffuse term and a red
//                          terminator tint (fake subsurface scattering, render-tech §5; STYLE.skin.wrapSss).
// Requires the core chunks, STRUCTURES_GLSL and SECTION_GLSL (lite or full) before it.

import { ShaderChunk } from 'three'
import { STYLE } from '../../data/style.js'
import { val } from '../../data/anatomy.js'
import { ROW5, SPOTS_MAX, PACK_INDEX, slotTexel, MASK_TEXEL, META_TEXEL } from '../../core/pack.js'
import { glf } from '../../core/glsl/hash.glsl.js'

const W = STYLE.skin.wrapSss

/** lights_physical_pars_fragment with a wrap-lighting diffuse term (render-tech §5 "fake subsurface scattering"). */
export function wrapSssPhysicalChunk() {
  const src = ShaderChunk.lights_physical_pars_fragment
  const target = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'
  if (!src.includes(target)) throw new Error('skin-light: three lights_physical_pars_fragment changed; wrap-SSS hook not found')
  const wrap = `{
		const vec3 sdaWrap = vec3(${glf(W[0])}, ${glf(W[1])}, ${glf(W[2])});
		float sdaNL = dot( sdaNDiffV, directLight.direction );
		vec3 sdaW = clamp( ( vec3( sdaNL ) + sdaWrap ) / ( 1.0 + sdaWrap ), 0.0, 1.0 );
		sdaW *= sdaW;
		// red terminator tint: light that crossed the skin re-emerges reddened past the shadow line
		vec3 sdaTerm = vec3( 1.0, 0.35, 0.25 ) * smoothstep( 0.0, 0.3, sdaWrap.r + sdaNL ) * ( 1.0 - clamp( sdaNL, 0.0, 1.0 ) ) * 0.12;
		reflectedLight.directDiffuse += ( sdaW + sdaTerm ) * directLight.color * BRDF_Lambert( material.diffuseColor );
	}`
  return 'vec3 sdaNDiffV = vec3( 0.0, 0.0, 1.0 );\n' + src.replace(target, wrap)
}

const texCh = (path) => {
  const i = PACK_INDEX[path]
  return { texel: slotTexel(Math.floor(i / 4)), ch: 'xyzw'[i % 4] }
}
const TK = texCh('tumour.kind')
const TR = texCh('tumour.radiusMm')
const TU = texCh('tumour.ulcer')

const PORE_R_MM = val('sweatPoreUm') / 2000
const ORIFICE_R_MM = val('orificeUm') / 2000

export const SKIN_LIGHT_GLSL = /* glsl */ `
// ---- skin-deep skin surface (anatomy/glsl/skin-light.glsl.js, WP2) ----
#define SDA_PORE_R_MM ${glf(PORE_R_MM)}
#define SDA_ORIFICE_R_MM ${glf(ORIFICE_R_MM)}
#define SDA_SPOTS ${SPOTS_MAX}
#define SDA_BEAD_MAX_HALF_MM 0.15 // design: a cut this fine beads rather than pools at the surface
#define SDA_FILL_BLOOD 50 // WP2-local surface class: liquid blood welling in an open cavity (not a core fill class)
#ifndef SDA_BLOOD_POOL_MIN_DEPTH_MM
#define SDA_BLOOD_POOL_MIN_DEPTH_MM 0.3
#endif

// set by sda_surfaceZ for the fragment / vertex being shaded: the cavity depth at the path (mm) and the thickness of
// the clot over the bed there (mm), so sda_skin can draw a thin clot over a shallow bed as translucent (QC CUT-08)
float sda_gCavMm = 0.0;
float sda_gClotMm = 0.0;
bool sda_woundPresent() { return texelFetch(uStateTex, ivec2(${ROW5.WOUND_C}, 5), 0).y > 0.5; }
// upper bound of the cavity half width at the surface (gape field <= 1, contraction >= 0)
float sda_woundMaxHalfW(SdWound w) { return 0.536 * (w.width + w.gape) + 1e-4; }

// visible top of the solid tissue at xy (mm) and its wound fill class there (SD_FILL_NONE outside a wound):
// zTop + a non-wound crust; inside the wound footprint the bed / granulation / clot / moist epithelium, or zTop where a
// crust bridges it or a mature scar fills it (core/wound.js fill rules, LR-2 regeneration via sd_cavityDepth)
float sda_surfaceZ(vec2 xy, ZoneF f, LayerStack s, out int cls) {
  cls = SD_FILL_NONE;
  float z = s.zTop + sda_crustUm(xy, f) / 1000.0;
  if (!sda_woundPresent()) return z;
  SdWound w = sd_wound();
  vec3 cl = sd_woundClosest(xy, w);
  if (cl.z > sda_woundMaxHalfW(w)) return z; // cheap reject before sampling the path fields
  ZoneF fP = sd_sampleZones(cl.xy);
  float hw0 = sd_woundHalfW(w, fP, 0.0);
  vec3 site = sd_wallSite(w, xy);
  float dF = sd_woundFloorDepth(w, fP, sd_profileU(w, site, cl.z, hw0));
  if (dF < 0.0) return z;
  float zTop = s.zTop;
  float depth = sd_cavityDepth(w, fP);
  if (sd_woundIsScar(f)) { // the one SCAR rule (core woundIsScar, QC CUT-01 / R2-c)
    cls = SD_FILL_SCAR;
    return zTop;
  }
  if (ZF_WOUND_CRUST_UM(f) * ZF_WOUND_CRUST(f) > 0.0) {
    cls = SD_FILL_CRUST;
    return zTop;
  }
  float floorZ = zTop - dF;
  float granTopZ = zTop - (1.0 - ZF_WOUND_GRANULATION(f)) * depth;
  float bedZ = max(floorZ, min(zTop, granTopZ));
  bool bridged = hw0 <= SD_EPI_BRIDGE_HALF_MM; // apposed: seam clot to the surface (core/wound.js, INT-open a)
  float clotTopZ = bedZ + (zTop - bedZ) * ZF_WOUND_CLOT(f) * (bridged ? 1.0 : 1.0 - 0.5 * ZF_WOUND_RETRACT(f));
  sda_gCavMm = depth;
  sda_gClotMm = max(0.0, clotTopZ - bedZ);
  float top = bedZ;
  cls = bedZ > floorZ + 1e-6 ? SD_FILL_GRANULATION : SD_FILL_CAVITY;
  if (clotTopZ > top + 1e-6) {
    top = clotTopZ;
    cls = SD_FILL_CLOT;
  }
  bool dry = int(ZF_WOUND_PLANE(f) + 0.5) == 1;
  if (sd_epithelialCover(xy, cl.z / site.z, hw0, w, f)) {
    // apposed wound: the tongues meet at the surface across the cleft (core/wound.js epitheliumTop, INT-open a);
    // open moist wound: on the bed, where not under a higher clot
    if (!dry && bridged) {
      top = zTop;
      cls = SD_FILL_EPITHELIUM;
    } else if (!dry && bedZ + SD_EPI_SHEET_MM >= top - 1e-6) {
      // the sheet rides on the bed; a bed filled to the surface carries it in its top 30 um (QC CUT-04 / R2-d)
      top = min(zTop, bedZ + SD_EPI_SHEET_MM);
      cls = SD_FILL_EPITHELIUM;
    }
  }
  if (dry && ZF_WOUND_DEPTH_LOSS_UM(f) > 0.0 && (cls == SD_FILL_CAVITY || cls == SD_FILL_GRANULATION)) cls = SD_FILL_DESICCATED;
  // (QC CUT-08) an open cut deeper than the papillary dermis fills with welling blood from the floor: a flat liquid
  // level, brim-full near bleed 0.87 (steady ooze from the cut plexuses, not spurting); a shallow bed (graze) shows
  // pinpoint bleeds instead (surface.js)
  float bleedP = ZF_WOUND_BLEED(fP);
  if (bleedP > 0.0 && !bridged && depth > SDA_BLOOD_POOL_MIN_DEPTH_MM && cls != SD_FILL_EPITHELIUM) {
    float zB = zTop - depth * (1.0 - clamp(bleedP * 1.15, 0.0, 1.0));
    if (zB > top + 1e-6) {
      top = zB;
      cls = SDA_FILL_BLOOD;
    }
  }
  return min(top, zTop);
}

// distance to the nearest follicle orifice of the zone selection (for halos), or 1e9
float sda_nearestOrifice(vec2 xy, float maxD) {
  float best = 1e9;
  for (int i = 0; i < 30; i++) {
    vec2 o = texelFetch(uLayoutTex, ivec2(i, 0), 0).xy;
    vec2 d = abs(o - xy);
    if (d.x > maxD || d.y > maxD) continue;
    best = min(best, length(o - xy));
  }
  return best;
}

vec3 sda_pigmentColour(int kind, vec2 xy, float mottling) {
  // solar lentigo: a light-to-mid brown macule (increased basal melanin), clearly darker than the tanned baseline
  // (scenario QC request: >= dE 10 at the amounts used; the basal-band colour x 0.92 was within ~5 dE of the skin)
  if (kind == 1) return mix(SDA_L_BASAL_MELANIN_BAND, SDA_L_MELANOSOME_EU, 0.3);
  if (kind == 2) return SDA_L_NAEVUS;
  if (kind == 3) {
    float v = 0.5 * (sd_valueNoise2(xy / 0.7, 0xB101u) + 1.0);
    v = mix(0.5, v, mottling);
    return v < 0.3 ? SDA_L_MELANOMA_0 : (v < 0.52 ? SDA_L_MELANOMA_1 : (v < 0.68 ? SDA_L_MELANOMA_2 : (v < 0.82 ? SDA_L_MELANOMA_3 : SDA_L_MELANOMA_4)));
  }
  // post-inflammatory hyperpigmentation: excess epidermal melanin, a brown clearly darker than the tanned baseline
  // (the basal-band colour alone is within a few dE of the skin albedo, so a 'faint brown' PIH could not show; QC F25)
  if (kind == 4) return mix(SDA_L_BASAL_MELANIN_BAND, SDA_L_MELANOSOME_EU, 0.4);
  if (kind == 5) return mix(SDA_L_SKIN_SURFACE_VOLAR_REF, SDA_L_STRATUM_CORNEUM_DRY, 0.25); // hypopigmentation
  if (kind == 6) return SDA_L_STRATUM_CORNEUM_DRY; // guttate hypomelanosis: white spots
  return SDA_SKIN_ALBEDO;
}

// redness of a fragment from the fields (erythema, perfusion, dilated plexus): shared by the intact skin and the
// exposed bed of a shallow abrasion (whose thinned cover shows the dilated loops more strongly, gain > 1)
float sda_eryOf(ZoneF f) {
  return ZF_SURFACE_ERYTHEMA(f) + 0.25 * (ZF_VESSELS_PERFUSION(f) - 1.0) + 0.12 * (ZF_VESSELS_PLEXUS_DILATION(f) - 1.0);
}
vec3 sda_reddenBy(vec3 c, float ery) {
  vec3 k = normalize(SDA_L_ERYTHEMA_TINT + 0.08) * 1.9;
  return mix(c, c * k, 0.62 * clamp(ery, 0.0, 1.0));
}
// psoriatic micaceous lamellae (QC F5): loose flakes on a rotated two-scale lattice, NOT aligned with the skin-line
// polygons; 0 crack .. 1 flake. Shared by the colour (sda_skin) and the flake-edge normal (surface.js).
const mat2 SDA_FLAKE_ROT = mat2(0.80, 0.60, -0.60, 0.80);
float sda_psoFlake(vec2 xy) {
  vec2 q = SDA_FLAKE_ROT * xy;
  // two stacked lamella levels (micaceous: plates on plates) with fractured, angular rims (fine octave)
  float n = sd_valueNoise2(q / 0.21, 0xB20Bu) + 0.5 * sd_valueNoise2(q / 0.075 + 3.7, 0xB20Cu) + 0.22 * sd_valueNoise2(q / 0.022 + 9.1, 0xB212u);
  float n2 = sd_valueNoise2(q.yx / 0.13 + 5.3, 0xB213u) + 0.25 * sd_valueNoise2(q / 0.02 + 1.7, 0xB214u);
  return 0.62 * smoothstep(0.05, 0.16, n) + 0.38 * smoothstep(0.1, 0.2, n2) * smoothstep(-0.25, -0.1, n);
}
// ulcerated tumour (QC F15): 1 inside 0.6 x ulcer x radius of a tumour zone (the section's ulcer rule), feathered
float sda_ulcer(vec2 xy) {
  float m = 0.0;
  for (int z = 1; z < 5; z++) {
    vec4 meta = sd_stateTexel(z, ${META_TEXEL});
    if (meta.z < 0.5) continue;
    float ulcer = sd_stateTexel(z, ${TU.texel}).${TU.ch};
    float rad = sd_stateTexel(z, ${TR.texel}).${TR.ch};
    if (ulcer < 0.5 || rad <= 0.0 || sd_stateTexel(z, ${TK.texel}).${TK.ch} < 0.5) continue;
    vec4 m0 = sd_stateTexel(z, ${MASK_TEXEL});
    float ru = 0.6 * ulcer * rad * (1.0 + 0.12 * sd_valueNoise2(xy / 0.4, 0xB30Au)); // ragged rim
    m = max(m, 1.0 - smoothstep(ru - 0.05, ru + 0.05, length(xy - m0.yz)));
  }
  return m;
}
// bleeding at the wound (QC CUT-08): (pool / bead coverage beyond the cavity, 0..1). Blood wells out of the cut and,
// with bleed near 1, spills a little past the rims (steady venous / capillary ooze, not spurting); an apposed cut
// (incision) beads at the surface, beads ~0.2-0.5 mm apart along the line; an abrasion bed shows pinpoint bleeds.
float sda_bloodOutside(vec2 xy, float px) {
  SdWound w = sd_wound();
  if (!w.present) return 0.0;
  vec3 cl = sd_woundClosest(xy, w);
  if (cl.z > sda_woundMaxHalfW(w) + 0.45) return 0.0;
  ZoneF fP = sd_sampleZones(cl.xy);
  float bleed = ZF_WOUND_BLEED(fP);
  if (bleed <= 0.0) return 0.0;
  float hw = sd_woundHalfW(w, fP, 0.0) * sd_wallSite(w, xy).z;
  vec2 ab = w.b - w.a;
  float L = max(length(ab), 1e-6);
  float along = dot(xy - w.a, ab) / L;
  float n = 0.5 + 0.5 * sd_valueNoise2(vec2(along / 0.35, cl.z / 0.2), 0xB30Bu);
  if (hw <= SDA_BEAD_MAX_HALF_MM) {
    // beads along a fine cut (apposed or barely gaping, incision): one per 0.35 mm cell, radius 0.03-0.12 mm with
    // bleed, sitting over the line and spilling onto the skin beside it
    float cell = 0.4;
    float k = floor(along / cell);
    float jit = sd_hash01(uvec3(uint(int(k)), 0xB30Cu, SD_GLOBAL_SEED));
    float c0 = (k + 0.25 + 0.5 * jit) * cell;
    float r = hw + mix(0.02, 0.08, clamp(bleed, 0.0, 1.0)) * (0.5 + 0.9 * sd_hash01(uvec3(uint(int(k)), 0xB30Du, SD_GLOBAL_SEED)));
    float d = length(vec2(along - c0, cl.z));
    return 1.0 - smoothstep(r - px, r + px, d);
  }
  // open cut: spill past the rims once the cavity is brim-full (bleed > ~0.8), irregular tongues
  float spill = max(0.0, bleed - 0.75) * 4.0 * (0.25 + 0.75 * n) * 0.4; // up to ~0.4 mm past the rim
  return 1.0 - smoothstep(hw + spill - px, hw + spill + px, cl.z);
}

// skin colour, roughness and clearcoat at a surface fragment. xy: surface point; cls: wound fill class there;
// reliefN: 0 plateau .. 1 primary furrow; funnel: 0..1 pore / orifice funnel. Living colours only (a slide has no
// surface; the H&E palette applies to the cut faces).
vec3 sda_skin(vec2 xy, ZoneF f, int cls, float reliefN, float funnel, float px, vec2 ves, float ulc, vec4 grain, float flush, out float rough, out float coat) {
  vec3 c = SDA_SKIN_ALBEDO;
  // Broad warmth from the dermis, finer uneven pigmentation. Modulate the
  // baseline before applying zone colours so opaque lesions keep their palette.
  float mottling = sd_valueNoise2(xy / 1.3, 0xB201u);
  c *= 1.0 + ${glf(STYLE.skin.mottle[0])} * mottling;
  c *= 1.0 + vec3(0.07, -0.13, -0.16) * flush
           + vec3(2.1, 3.1, 4.1) * ${glf(STYLE.skin.mottle[1])} * grain.z;
  // lichenification (surface.reliefDepth > 1, QC F17): the skin lines deepen and WIDEN into a coarse rhombic grid,
  // so the furrow shading spreads and darkens with the relief depth
  float rd = max(1.0, ZF_SURFACE_RELIEF_DEPTH(f));
  float rnL = pow(clamp(reliefN, 0.0, 1.0), 1.0 / rd);
  c *= vec3(1.0) - vec3(${glf(STYLE.skin.furrowWarm[0])}, ${glf(STYLE.skin.furrowWarm[1])}, ${glf(STYLE.skin.furrowWarm[2])}) * rnL * (1.0 + 1.6 * (rd - 1.0));
  // melanin (1 = lightly tanned baseline) and immediate pigment darkening
  // (QC SC-07: gain 1.15 per unit melanin, so the +35 % melanin of a delayed tan at day 7-10 reads as the published
  // dL* ~ -3 / db* ~ +1 for type II-III skin after ~2 MED, and the retinoid's 0.75 lightens by about as much; the old
  // 0.5 gave dE ~1.5, below a just-noticeable difference)
  // the filter is the basal-band / viable-epidermis ratio with its green channel between red and green: tanning raises
  // b* far more than a* (measured +8 d vs +42 d: dL* -4.0, db* > da*), where the raw ratio reddened the skin
  vec3 brown0 = SDA_L_BASAL_MELANIN_BAND / SDA_L_VIABLE_EPIDERMIS;
  vec3 brown = vec3(brown0.r, sqrt(brown0.r * brown0.g), brown0.b);
  c *= pow(clamp(brown, 0.05, 1.0), vec3(clamp(ZF_EPI_MELANIN(f) - 1.0, -0.9, 2.0) * 1.3));
  // immediate pigment darkening: oxidised existing melanin, a grey-brown (not red-brown) darkening; ipd 0.5 ~ dL* -1.5..-2
  c *= vec3(1.0) - clamp(ZF_EPI_IPD(f), 0.0, 1.5) * vec3(0.2, 0.215, 0.225);
  // pigment of the zone (lentigo, naevus, melanoma, PIH, hypopigmentation, guttate), mottled
  int pk = int(ZF_SURFACE_PIGMENT_KIND(f) + 0.5);
  float pa = ZF_SURFACE_PIGMENT_AMOUNT(f);
  float mot = ZF_SURFACE_PIGMENT_MOTTLING(f);
  if (pk > 0 && pa > 0.0) {
    float m = mix(1.0, 0.55 + 0.9 * (0.5 + 0.5 * sd_valueNoise2(xy / 0.45, 0xB202u)), mot);
    c = mix(c, sda_pigmentColour(pk, xy, mot), clamp(pa * m, 0.0, 1.0));
  }
  // discrete pigment spots (row 5, up to 8): lentigines, guttate spots ...
  for (int i = 0; i < SDA_SPOTS; i++) {
    vec4 sp = texelFetch(uStateTex, ivec2(${ROW5.SPOTS} + i, 5), 0);
    if (sp.z <= 0.0) continue;
    float rr = sp.z * (1.0 + 0.12 * sd_valueNoise2((xy - sp.xy) / max(0.15, sp.z * 0.6), 0xB203u + uint(i)));
    float d = length(xy - sp.xy);
    if (d > rr * 1.2) continue;
    int kind = int(floor(sp.w + 1e-4));
    float amt = clamp(fract(sp.w + 1e-4) * 2.0, 0.0, 1.0);
    c = mix(c, sda_pigmentColour(kind, xy, 0.3), amt * (1.0 - smoothstep(rr * 0.85, rr * 1.1, d)));
  }
  // redness: erythema, perfusion, dilated plexus, telangiectasia, follicle halos (§6.9 surface.*, vessels.*)
  float ery = ZF_SURFACE_ERYTHEMA(f) + 0.25 * (ZF_VESSELS_PERFUSION(f) - 1.0) + 0.12 * (ZF_VESSELS_PLEXUS_DILATION(f) - 1.0);
  float halo = ZF_FOLLICLE_HALO(f);
  if (halo > 0.0) {
    float d = sda_nearestOrifice(xy, 1.6);
    ery = max(ery, halo * sd_dome(d / 1.5));
  }
  float tel = ZF_VESSELS_TELANGIECTASIA(f);
  if (tel > 0.0) {
    float n = abs(sd_valueNoise2(xy / 0.6, 0xB204u) + 0.5 * sd_valueNoise2(xy / 0.23, 0xB205u));
    ery += tel * 0.8 * (1.0 - smoothstep(0.02, 0.06 + px * 0.5, n));
  }
  ery = clamp(ery, -0.4, 1.0);
  vec3 sdaRedK = normalize(SDA_L_ERYTHEMA_TINT + 0.08) * 1.9; // per-channel erythema filter (dilated papillary blood)
  vec3 redden = c * sdaRedK;
  c = ery >= 0.0 ? mix(c, redden, 0.62 * ery) : mix(c, mix(c, SDA_L_STRATUM_CORNEUM_DRY, 0.4), -ery);
  // pallor (cryo freeze: frosted white)
  c = mix(c, SDA_L_STRATUM_CORNEUM_DRY, 0.9 * ZF_SURFACE_PALLOR(f));
  // Auspitz sign: pinpoint bleeds on every capillary-loop papilla where the scale was scraped
  float au = ZF_VESSELS_AUSPITZ(f);
  if (au > 0.0) {
    vec4 pap = sda_papilla(xy);
    float d = length(xy - pap.xy);
    c = mix(c, SDA_L_CLOT_FRESH, au * pap.z * (1.0 - smoothstep(0.008, 0.008 + px, d)));
  }
  rough = mix(${glf(STYLE.skin.roughnessDry)}, ${glf(STYLE.skin.roughnessGloss)}, clamp(ZF_SURFACE_GLOSS(f), 0.0, 1.0));
  // Small oil patches catch a much narrower highlight. Fade this variation
  // as individual corneocytes resolve, and preserve glossy scenario fields.
  float oil = smoothstep(-0.18, 1.12, grain.w) * smoothstep(0.0006, 0.003, px)
              * (1.0 - smoothstep(0.012, 0.065, px)) * (1.0 - reliefN);
  rough = mix(rough, max(0.285, rough + 0.035 * grain.z + 0.08 * reliefN - 0.335 * oil), smoothstep(0.35, 0.6, rough));
  coat = 0.0;
  // scale (fine / silvery lamellar / adherent), flakes lifting at polygon edges
  float sc = ZF_SURFACE_SCALE(f);
  float fl = ZF_SC_FLAKES(f);
  if (sc > 0.0 || fl > 0.0) {
    float n = 0.5 + 0.5 * sd_valueNoise2(xy / 0.12, 0xB206u);
    float edge = smoothstep(0.15, 0.6, reliefN);
    int sk = int(ZF_SURFACE_SCALE_KIND(f) + 0.5);
    vec3 scol = sk == 1 ? SDA_L_PSORIASIS_SCALE : (sk == 2 ? SDA_L_AK_SCALE : SDA_L_STRATUM_CORNEUM_DRY);
    float eryP = clamp(ery, 0.0, 1.0);
    float wA;
    if (sk == 1) {
      // psoriasis (QC F5): a sharply demarcated salmon plaque with loose micaceous silvery flakes. The plaque colour
      // reaches the rim before the scale does (salmon border), the flakes cover ~35-45 % with salmon showing in the
      // cracks, flake edges catch the light (surface.js) and the skin-line tiling is lost under thick scale.
      c = mix(c, sda_reddenBy(SDA_L_PSORIASIS_PLAQUE * 0.92, 0.25 * eryP), clamp(sc * 2.5, 0.0, 1.0));
      float flake = sda_psoFlake(xy);
      wA = smoothstep(0.25, 0.6, sc) * mix(0.1, 0.88, flake) * (0.85 + 0.15 * n);
    } else if (sk == 2) {
      // actinic keratosis (QC F12): adherent, gritty, opaque yellow-white scale with a crisp edge on a pink base
      float grit = smoothstep(0.45, 0.62, 0.5 + 0.5 * sd_valueNoise2(xy / 0.045, 0xB20Du)) * 0.55 + 0.45 * smoothstep(0.3, 0.7, 0.5 + 0.5 * sd_valueNoise2(xy / 0.35, 0xB20Eu));
      wA = smoothstep(0.28, 0.36, sc) * clamp(0.12 + 0.72 * grit, 0.0, 0.9);
      scol *= 0.92 + 0.12 * n;
    } else {
      // fine scale: thin and translucent over an inflamed base (INTEGRATION INT-9); a crisper margin where the zone's
      // scale ends (tinea collarette, QC F18)
      // over an inflamed base (erythema > ~0.1) the fine scale of an irritant / retinoid dermatitis is a thin glaze: its
      // cover drops to ~1/3, so 'faint pink, fine scale' reads pink (QC SC-10)
      wA = clamp(smoothstep(0.08, 0.2, sc) * sc * (0.55 + 0.9 * n), 0.0, 1.0) * 0.7 * (1.0 - 0.55 * eryP) * (1.0 - 0.75 * smoothstep(0.05, 0.3, eryP));
    }
    c = mix(c, scol, clamp(wA, 0.0, 1.0));
    float fA = clamp(fl * edge * (0.6 + 0.8 * n), 0.0, 0.85);
    c = mix(c, SDA_L_STRATUM_CORNEUM_DRY, fA);
    // (QC SC-10 / CUT-09) fine scale and lifted flakes are a few corneocyte layers thick and translucent: an inflamed
    // base shines through them, so irritation reads pink-scaly, not ashy (soap / retinoid dermatitis, the scratch's
    // red line, the tinea ring). Thick silvery (psoriasis) and adherent (AK) scale keep their own colour.
    if (sk == 0 && eryP > 0.0) c = mix(c, c * sdaRedK, 0.62 * eryP * clamp(wA + fA, 0.0, 1.0));
    rough = mix(rough, 0.92, clamp(max(wA, fl * edge), 0.0, 1.0));
  }
  // lichenification: a duller, rougher sheen and a few excoriations (thin linear crusted scratch tracks, 1-3 mm)
  if (rd > 1.05) {
    rough = mix(rough, 0.95, 0.6 * (rd - 1.0));
    vec2 cellE = floor(xy / 1.4);
    float exc = 0.0;
    for (int j = 0; j <= 1; j++)
      for (int i = 0; i <= 1; i++) {
        vec2 cc = cellE + vec2(float(i), float(j));
        uvec3 h = sd_pcg3d(uvec3(uint(int(cc.x)), uint(int(cc.y)), SD_GLOBAL_SEED ^ 0xB20Fu));
        if (float(h.z >> 8u) / 16777216.0 > 0.45 * (rd - 1.0)) continue;
        vec2 o = (cc + 0.2 + 0.6 * vec2(float(h.x >> 8u), float(h.y >> 8u)) / 16777216.0) * 1.4;
        float a = float((h.x ^ h.y) >> 8u) / 16777216.0 * 3.14159;
        vec2 dir = vec2(cos(a), sin(a));
        float t = dot(xy - o, dir);
        float len = 0.5 + 0.8 * float(h.y & 255u) / 255.0;
        float dd = abs(dot(xy - o, vec2(-dir.y, dir.x))) + 0.01 * sd_valueNoise2(vec2(t / 0.08, 0.0), 0xB210u);
        exc = max(exc, sda_line(dd, 0.025, px) * (1.0 - smoothstep(len - 0.1, len, abs(t))));
      }
    c = mix(c, mix(SDA_L_SCAB, SDA_L_CLOT_FRESH, 0.4), 0.75 * exc);
  }
  // fissures: fine cracks in the furrow floors (no blood)
  float fis = ZF_SURFACE_FISSURES(f);
  if (fis > 0.0) {
    float n = 0.5 + 0.5 * sd_valueNoise2(xy / 0.4, 0xB207u);
    c = mix(c, mix(SDA_L_SCAB, c, 0.55), fis * smoothstep(0.7, 0.95, reliefN) * step(0.45, n));
  }
  // pustule roof: pus under the stratum corneum of a follicular dome (halo zone with elevation not carried by dermis)
  if (halo > 0.0) {
    float elev = ZF_SURFACE_EXTRA_ELEV_UM(f);
    float roof = smoothstep(50.0, 75.0, elev - ZF_ELEV_DERM_UM(f) - ZF_ELEV_BLISTER_UM(f));
    // The translucent roof stays warm at the thin margins. The thicker
    // centre scatters more light from the pale cellular material below.
    float cloud = sd_valueNoise2(xy / 0.058, 0xB20Au);
    vec3 pus = mix(SDA_L_PUS, SDA_L_STRATUM_CORNEUM, 0.24 + 0.08 * cloud);
    c = mix(c, pus, (0.78 + 0.09 * cloud) * roof);
    rough = mix(rough, 0.32, 0.62 * roof);
  }
  // vesicles: clear glistening domes
  if (ves.y > 0.0) {
    c = mix(c, mix(c, SDA_L_SERUM, 0.35), smoothstep(0.0, 0.3, ves.y));
    rough = mix(rough, 0.18, smoothstep(0.0, 0.2, ves.y));
  }
  // non-wound crust (serous / scab)
  // (opacity grows with the true crust thickness: a crust of a fraction of a micrometre, e.g. while crustUm ramps up
  // from 0, is not yet a visible yellow crust)
  float cr = sda_crustUm(xy, f);
  float crA = smoothstep(0.5, 8.0, cr);
  if (crA > 0.0) {
    vec3 cc = int(ZF_SURFACE_CRUST_KIND(f) + 0.5) == 1 ? SDA_L_SEROUS_CRUST : SDA_L_SCAB;
    cc *= 0.9 + 0.2 * (0.5 + 0.5 * sd_valueNoise2(xy / 0.05, 0xB208u));
    // (polish 2) a dried crust is a translucent sheet: its thin spreading rim is pale and lets light through, its
    // thick middle is deeper and warmer (Beer-Lambert through the same material). Shading by the crust's own true
    // thickness, so a patch reads as a raised, dried drop and not as flat poster paint
    cc *= mix(vec3(1.07, 1.06, 1.02), vec3(0.84, 0.76, 0.62), smoothstep(12.0, 75.0, cr));
    if (int(ZF_SURFACE_CRUST_KIND(f) + 0.5) == 1) {
      // Thin dried serum still transmits the colour of the inflamed skin.
      float fleck = sd_valueNoise2(xy / 0.022, 0xB20Bu);
      cc = mix(cc, SDA_L_SERUM, 0.31 + 0.12 * fleck);
      crA *= 0.63 + 0.26 * smoothstep(8.0, 70.0, cr) + 0.08 * fleck;
    }
    c = mix(c, cc, crA);
    rough = mix(rough, 0.9, crA);
  }
  // dermal scar zone: paler, smoother, no adnexal openings
  float scar = ZF_DERMIS_SCAR(f);
  if (scar > 0.0) {
    c = mix(c, mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE, ZF_WOUND_MATURITY(f)), 0.7 * scar);
    rough = mix(rough, 0.35, scar);
    funnel *= 1.0 - scar;
  }
  // pores and follicle orifices: shadowed funnels
  c *= 1.0 - vec3(0.58, 0.70, 0.76) * funnel * ZF_HAIR_PRESENT(f);
  // ulcerated nodule (QC F15, tumour.ulcer, the 'b' of T3b / T4b): the epidermis is lost over the centre, so no skin
  // lines; a moist red-brown eroded base with dark haemorrhagic crust patches, glossy
  if (ulc > 0.0) {
    float cn = 0.5 + 0.5 * sd_valueNoise2(xy / 0.25, 0xB30Eu) + 0.25 * sd_valueNoise2(xy / 0.07, 0xB30Fu);
    vec3 base = mix(SDA_L_GRANULATION, SDA_L_CLOT_FRESH, 0.45) * (0.85 + 0.25 * cn);
    vec3 crust = mix(SDA_L_SCAB, SDA_L_CLOT_FRESH, 0.35);
    vec3 u = mix(base, crust, smoothstep(0.62, 0.75, cn));
    c = mix(c, u, ulc);
    rough = mix(rough, mix(0.18, 0.85, smoothstep(0.62, 0.75, cn)), ulc);
  }
  // wound fill classes at the top, and blood
  if (cls != SD_FILL_NONE) {
    // (INTEGRATION INT-15: a wound crust / desiccated layer of a fraction of a micrometre, while its thickness ramps up
    // from 0, is not yet a brown scab: opacity follows the true thickness as WP2-R4 does for non-wound crust; the
    // raw, clotting bed shows through. The graze's dry half read as a full dark scab 29 min after the injury.)
    vec3 sdaBed = mix(SDA_L_PAPILLARY_DERMIS, SDA_L_CLOT_FRESH, smoothstep(0.0, 0.15, ZF_WOUND_CLOT(f))); // as the CLOT class draws it
    // (look-dev) a clotting bed is a fibrin gel, not a paint film: uneven depth of colour (fades to its mean at Block zoom)
    float sdaGel = 1.0 + 0.08 * sd_valueNoise2(xy / 0.14, 0xB321u) * (1.0 - smoothstep(0.3, 1.0, px / 0.14));
    sdaBed *= sdaGel;
    if (cls == SD_FILL_CRUST) {
      float crT = ZF_WOUND_CRUST_UM(f) * clamp(ZF_WOUND_CRUST(f), 0.0, 1.0); // the sheet of WP1a-6
      c = mix(sdaBed, int(ZF_SURFACE_CRUST_KIND(f) + 0.5) == 1 ? SDA_L_SEROUS_CRUST : SDA_L_SCAB, smoothstep(0.5, 8.0, crT));
      rough = mix(0.3, 0.9, smoothstep(0.5, 8.0, crT)); // still moist while the crust is a film, matte once it is a scab
    } else if (cls == SDA_FILL_BLOOD) {
      c = mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.3);
      rough = 0.08;
    } else if (cls == SD_FILL_CLOT) {
      // a clot only a few tens of um thick over a shallow bed (graze in its first minutes) is a translucent red film
      // over the raw pink papillary dermis; a deep plug is the full dark-red clot
      c = mix(mix(SDA_L_PAPILLARY_DERMIS, SDA_L_CLOT_FRESH, 0.35), SDA_L_CLOT_FRESH, smoothstep(0.01, 0.08, sda_gClotMm));
      c *= sdaGel;
      // fresh clot is wet (the gloss of the liquid film); it dulls as it dries toward a scab (wound.crust)
      float sdaDry = clamp(ZF_WOUND_CRUST(f), 0.0, 1.0);
      rough = mix(0.2, 0.7, sdaDry);
      coat = max(coat, ${glf(STYLE.skin.clearcoatFilm[1])} * (1.0 - sdaDry));
    } else if (cls == SD_FILL_GRANULATION) {
      c = mix(SDA_L_GRANULATION, SDA_L_SCAR_IMMATURE, clamp(ZF_WOUND_COLLAGEN(f) * (0.35 + 0.65 * ZF_WOUND_MATURITY(f)), 0.0, 1.0)) * (0.85 + 0.3 * (0.5 + 0.5 * sd_valueNoise2(xy / 0.08, 0xB209u)));
      rough = 0.3;
    } else if (cls == SD_FILL_EPITHELIUM) {
      // new epithelium is a thin translucent sheet: red over vascular granulation (open wound 21 d: "epithelialised,
      // red"), pink over an apposed seam, paling as the wound matures and its capillaries regress
      vec3 under = mix(SDA_L_SCAR_IMMATURE, SDA_L_GRANULATION, clamp(ZF_WOUND_GRANULATION(f), 0.0, 1.0) * 0.75);
      c = mix(mix(under, SDA_L_VIABLE_EPIDERMIS, 0.3), mix(SDA_L_SCAR_MATURE, SDA_SKIN_ALBEDO, 0.3), clamp(ZF_WOUND_MATURITY(f), 0.0, 1.0));
      rough = 0.25;
    } else if (cls == SD_FILL_DESICCATED) {
      c = mix(sdaBed, mix(SDA_L_SCAB, SDA_L_PAPILLARY_DERMIS, 0.45), smoothstep(0.5, 10.0, ZF_WOUND_DEPTH_LOSS_UM(f)));
      rough = mix(0.3, 0.85, smoothstep(0.5, 10.0, ZF_WOUND_DEPTH_LOSS_UM(f)));
    } else if (cls == SD_FILL_SCAR) {
      c = mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE, ZF_WOUND_MATURITY(f));
      rough = 0.35;
    } else {
      c = SDA_L_PAPILLARY_DERMIS; // raw open bed (glistening)
      rough = 0.3;
    }
    // pus lies ON the bed / clot / granulation as patchy slough, never in the empty air of the cavity (QC CUT-16)
    float inf = ZF_WOUND_INFECTION(f);
    if (inf > 0.0 && (cls == SD_FILL_CLOT || cls == SD_FILL_GRANULATION || cls == SD_FILL_DESICCATED)) {
      float sl = smoothstep(0.35, 0.6, 0.5 + 0.5 * sd_valueNoise2(xy / 0.15, 0xB311u));
      c = mix(c, SDA_L_PUS, 0.75 * inf * mix(0.45, 1.0, sl));
      rough = mix(rough, 0.35, inf);
    }
  }
  float bleed = ZF_WOUND_BLEED(f);
  if (bleed > 0.0 && cls != SD_FILL_NONE && cls != SD_FILL_SCAR && cls != SD_FILL_CRUST) {
    vec3 blood = mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.3);
    if (sda_gCavMm <= SDA_BLOOD_POOL_MIN_DEPTH_MM) {
      // shallow bed (graze): pinpoint bleeds, a droplet (~0.05-0.15 mm) over about a quarter of the cut capillary
      // loops, and only a thin ooze between them (QC CUT-08; §4.3.4 "pinpoint bleeding from papillary loops")
      vec4 pap = sda_papilla(xy);
      // (radius kept under half the papilla spacing so a droplet never meets its neighbour's lattice cell edge)
      float pr = min(0.045, mix(0.015, 0.04, clamp(bleed * 2.0, 0.0, 1.0)) * (0.6 + 0.8 * fract(pap.w * 13.7)));
      float pin = pap.z * step(pap.w, 0.3) * (1.0 - smoothstep(pr - px, pr + px, length(xy - pap.xy)));
      c = mix(c, blood, clamp(bleed * 0.35, 0.0, 1.0));
      c = mix(c, blood, pin);
      rough = mix(rough, 0.1, max(pin, 0.3 * bleed));
    } else {
      c = mix(c, blood, clamp(bleed * 1.2, 0.0, 1.0));
      rough = mix(rough, 0.12, bleed);
    }
  }
  // blood welling over the rims / beading on an apposed line (QC CUT-08)
  if (cls == SD_FILL_NONE && sda_woundPresent()) {
    float bo = sda_bloodOutside(xy, px);
    if (bo > 0.0) {
      c = mix(c, mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.3), bo);
      rough = mix(rough, 0.1, bo);
      coat = max(coat, 0.8 * bo);
    }
  }
  // film (clearcoat at L0/L1, §5.7): white cast of lather / sunscreen, sheen of occlusives
  float film = ZF_FILM_UM(f);
  if (film > 0.0) {
    float wet = ZF_SURFACE_FILM_WET(f);
    float pool = ZF_SURFACE_FILM_POOLING(f);
    float local = film * max(0.0, 1.0 + pool * (reliefN - 0.5) * 2.0);
    int fk = int(ZF_SURFACE_FILM_KIND(f) + 0.5);
    float a = clamp(local / 25.0, 0.0, 1.0) * (fk == 1 || fk == 2 ? 0.75 : (fk == 6 ? 0.45 : 0.22));
    if (fk == 1 || fk == 2) a *= 0.6 + 0.4 * smoothstep(0.3, 0.7, 0.5 + 0.5 * sd_valueNoise2(xy / 0.06, 0xB20Au));
    c = mix(c, sda_filmColour(f), a);
    coat = clamp(mix(${glf(STYLE.skin.clearcoatFilm[0])}, ${glf(STYLE.skin.clearcoatFilm[1])}, wet) * clamp(local / 3.0, 0.0, 1.0), 0.0, 1.0);
  }
  return c;
}

// RSTL overlay (§3.1 rstl label, cut scenarios): relaxed skin tension lines run around the limb (along y, §1.5)
float sda_rstl(vec2 xy, float px) {
  float d = (fract(xy.x / 1.0 + 0.5) - 0.5) * 1.0;
  float dash = step(0.35, fract(xy.y / 0.6));
  return dash * sda_line(d, 0.012, px);
}
`
