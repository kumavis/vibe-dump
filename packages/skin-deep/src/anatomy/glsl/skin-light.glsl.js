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
import { ROW5, SPOTS_MAX } from '../../core/pack.js'
import { glf } from '../../core/glsl/hash.glsl.js'

const W = STYLE.skin.wrapSss

/** lights_physical_pars_fragment with a wrap-lighting diffuse term (render-tech §5 "fake subsurface scattering"). */
export function wrapSssPhysicalChunk() {
  const src = ShaderChunk.lights_physical_pars_fragment
  const target = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'
  if (!src.includes(target)) throw new Error('skin-light: three lights_physical_pars_fragment changed; wrap-SSS hook not found')
  const wrap = `{
		const vec3 sdaWrap = vec3(${glf(W[0])}, ${glf(W[1])}, ${glf(W[2])});
		float sdaNL = dot( geometryNormal, directLight.direction );
		vec3 sdaW = clamp( ( vec3( sdaNL ) + sdaWrap ) / ( 1.0 + sdaWrap ), 0.0, 1.0 );
		sdaW *= sdaW;
		// red terminator tint: light that crossed the skin re-emerges reddened past the shadow line
		vec3 sdaTerm = vec3( 1.0, 0.35, 0.25 ) * smoothstep( 0.0, 0.3, sdaWrap.r + sdaNL ) * ( 1.0 - clamp( sdaNL, 0.0, 1.0 ) ) * 0.12;
		reflectedLight.directDiffuse += ( sdaW + sdaTerm ) * directLight.color * BRDF_Lambert( material.diffuseColor );
	}`
  return src.replace(target, wrap)
}

const PORE_R_MM = val('sweatPoreUm') / 2000
const ORIFICE_R_MM = val('orificeUm') / 2000

export const SKIN_LIGHT_GLSL = /* glsl */ `
// ---- skin-deep skin surface (anatomy/glsl/skin-light.glsl.js, WP2) ----
#define SDA_PORE_R_MM ${glf(PORE_R_MM)}
#define SDA_ORIFICE_R_MM ${glf(ORIFICE_R_MM)}
#define SDA_SPOTS ${SPOTS_MAX}

bool sda_woundPresent() { return texelFetch(uStateTex, ivec2(${ROW5.WOUND_C}, 5), 0).y > 0.5; }
// upper bound of the cavity half width at the surface (gape field <= 1, contraction >= 0)
float sda_woundMaxHalfW(SdWound w) { return 0.5 * (w.width + w.gape) + 1e-4; }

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
  float dF = sd_woundFloorDepth(w, fP, cl.z);
  if (dF < 0.0) return z;
  float zTop = s.zTop;
  float depth = sd_cavityDepth(w, fP);
  if (ZF_WOUND_COLLAGEN(f) > 0.0 && ZF_WOUND_MATURITY(f) >= 0.5) {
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
  float clotTopZ = bedZ + (zTop - bedZ) * ZF_WOUND_CLOT(f) * (1.0 - 0.5 * ZF_WOUND_RETRACT(f));
  float top = bedZ;
  cls = bedZ > floorZ + 1e-6 ? SD_FILL_GRANULATION : SD_FILL_CAVITY;
  if (clotTopZ > top + 1e-6) {
    top = clotTopZ;
    cls = SD_FILL_CLOT;
  }
  bool dry = int(ZF_WOUND_PLANE(f) + 0.5) == 1;
  float hw0 = sd_woundHalfW(w, fP, 0.0);
  if (sd_epithelialCover(xy, cl.z, hw0, w, f)) {
    if (!dry && bedZ + SD_EPI_SHEET_MM >= top) {
      top = bedZ + SD_EPI_SHEET_MM;
      cls = SD_FILL_EPITHELIUM;
    }
  }
  if (dry && ZF_WOUND_DEPTH_LOSS_UM(f) > 0.0 && (cls == SD_FILL_CAVITY || cls == SD_FILL_GRANULATION)) cls = SD_FILL_DESICCATED;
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
  if (kind == 1) return SDA_L_BASAL_MELANIN_BAND * 0.92; // lentigo: light-brown macule
  if (kind == 2) return SDA_L_NAEVUS;
  if (kind == 3) {
    float v = 0.5 * (sd_valueNoise2(xy / 0.7, 0xB101u) + 1.0);
    v = mix(0.5, v, mottling);
    return v < 0.3 ? SDA_L_MELANOMA_0 : (v < 0.52 ? SDA_L_MELANOMA_1 : (v < 0.68 ? SDA_L_MELANOMA_2 : (v < 0.82 ? SDA_L_MELANOMA_3 : SDA_L_MELANOMA_4)));
  }
  if (kind == 4) return SDA_L_BASAL_MELANIN_BAND; // post-inflammatory hyperpigmentation
  if (kind == 5) return mix(SDA_L_SKIN_SURFACE_VOLAR_REF, SDA_L_STRATUM_CORNEUM_DRY, 0.25); // hypopigmentation
  if (kind == 6) return SDA_L_STRATUM_CORNEUM_DRY; // guttate hypomelanosis: white spots
  return SDA_SKIN_ALBEDO;
}

// skin colour, roughness and clearcoat at a surface fragment. xy: surface point; cls: wound fill class there;
// reliefN: 0 plateau .. 1 primary furrow; funnel: 0..1 pore / orifice funnel. Living colours only (a slide has no
// surface; the H&E palette applies to the cut faces).
vec3 sda_skin(vec2 xy, ZoneF f, int cls, float reliefN, float funnel, float px, out float rough, out float coat) {
  vec3 c = SDA_SKIN_ALBEDO;
  // natural variation: faint mottling and darker furrow floors (cavity shading at the true furrow depth)
  c *= 0.97 + 0.06 * (0.5 + 0.5 * sd_valueNoise2(xy / 1.3, 0xB201u));
  c *= 1.0 - 0.08 * reliefN;
  // melanin (1 = lightly tanned baseline) and immediate pigment darkening
  vec3 brown = SDA_L_BASAL_MELANIN_BAND / SDA_L_VIABLE_EPIDERMIS;
  c *= pow(clamp(brown, 0.05, 1.0), vec3(clamp(ZF_EPI_MELANIN(f) - 1.0, -0.9, 2.0) * 0.5));
  c = mix(c, c * mix(vec3(1.0), SDA_L_MELANOSOME_EU / max(SDA_L_MELANOSOME_EU.r, 1e-3) * 0.7 + 0.3, 0.6), 0.25 * ZF_EPI_IPD(f));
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
  vec3 redden = c * normalize(SDA_L_ERYTHEMA_TINT + 0.08) * 1.9;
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
  coat = 0.0;
  // scale (fine / silvery lamellar / adherent), flakes lifting at polygon edges
  float sc = ZF_SURFACE_SCALE(f);
  float fl = ZF_SC_FLAKES(f);
  if (sc > 0.0 || fl > 0.0) {
    float n = 0.5 + 0.5 * sd_valueNoise2(xy / 0.12, 0xB206u);
    float edge = smoothstep(0.15, 0.6, reliefN);
    int sk = int(ZF_SURFACE_SCALE_KIND(f) + 0.5);
    // silvery lamellar scale lies in loose plates: the salmon plaque shows through the cracks between them
    float plates = smoothstep(0.08, 0.3, abs(sd_valueNoise2(xy / 0.35, 0xB20Bu)));
    float cover = sk == 1 ? smoothstep(0.1, 0.4, sc + 0.25 * n) * mix(0.55, 1.0, plates) : clamp(sc * (0.55 + 0.9 * n), 0.0, 1.0);
    vec3 scol = sk == 1 ? SDA_L_PSORIASIS_SCALE : (sk == 2 ? SDA_L_AK_SCALE : SDA_L_STRATUM_CORNEUM_DRY);
    if (sk == 1) c = mix(c, SDA_L_PSORIASIS_PLAQUE * 0.9, clamp(sc * 1.2, 0.0, 1.0)); // the plaque under the scale
    // (INTEGRATION INT-9: fine scale over an inflamed base is thin and translucent, so the redness still reads, e.g.
    // the tinea ring's pink scaly edge; dry, non-inflamed scale keeps its full ashy cover)
    c = mix(c, scol, clamp(cover * (sk == 1 ? 0.92 : 0.7 * (1.0 - 0.55 * clamp(ery, 0.0, 1.0))), 0.0, 1.0));
    c = mix(c, SDA_L_STRATUM_CORNEUM_DRY, clamp(fl * edge * (0.6 + 0.8 * n), 0.0, 0.85));
    rough = mix(rough, 0.92, clamp(max(cover, fl * edge), 0.0, 1.0));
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
    c = mix(c, SDA_L_PUS, 0.85 * roof);
  }
  // vesicles: clear glistening domes
  vec2 ves = sda_vesicle(xy, f);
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
  c *= 1.0 - 0.45 * funnel * ZF_HAIR_PRESENT(f);
  // wound fill classes at the top, and blood
  if (cls != SD_FILL_NONE) {
    // (INTEGRATION INT-15: a wound crust / desiccated layer of a fraction of a micrometre, while its thickness ramps up
    // from 0, is not yet a brown scab: opacity follows the true thickness as WP2-R4 does for non-wound crust; the
    // raw, clotting bed shows through. The graze's dry half read as a full dark scab 29 min after the injury.)
    vec3 sdaBed = mix(SDA_L_PAPILLARY_DERMIS, SDA_L_CLOT_FRESH, smoothstep(0.0, 0.15, ZF_WOUND_CLOT(f))); // as the CLOT class draws it
    if (cls == SD_FILL_CRUST) {
      float crT = ZF_WOUND_CRUST_UM(f) * clamp(ZF_WOUND_CRUST(f), 0.0, 1.0); // the sheet of WP1a-6
      c = mix(sdaBed, int(ZF_SURFACE_CRUST_KIND(f) + 0.5) == 1 ? SDA_L_SEROUS_CRUST : SDA_L_SCAB, smoothstep(0.5, 8.0, crT));
      rough = 0.9;
    } else if (cls == SD_FILL_CLOT) {
      c = SDA_L_CLOT_FRESH;
      rough = 0.25;
    } else if (cls == SD_FILL_GRANULATION) {
      c = SDA_L_GRANULATION * (0.85 + 0.3 * (0.5 + 0.5 * sd_valueNoise2(xy / 0.08, 0xB209u)));
      rough = 0.3;
    } else if (cls == SD_FILL_EPITHELIUM) {
      c = mix(SDA_L_SCAR_IMMATURE, SDA_SKIN_ALBEDO, 0.4);
      rough = 0.3;
    } else if (cls == SD_FILL_DESICCATED) {
      c = mix(sdaBed, mix(SDA_L_SCAB, SDA_L_PAPILLARY_DERMIS, 0.45), smoothstep(0.5, 10.0, ZF_WOUND_DEPTH_LOSS_UM(f)));
      rough = 0.85;
    } else if (cls == SD_FILL_SCAR) {
      c = mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE, ZF_WOUND_MATURITY(f));
      rough = 0.35;
    } else {
      c = SDA_L_PAPILLARY_DERMIS; // raw open bed (glistening)
      rough = 0.3;
    }
    float inf = ZF_WOUND_INFECTION(f);
    if (inf > 0.0 && cls != SD_FILL_CRUST && cls != SD_FILL_SCAR) c = mix(c, SDA_L_PUS, 0.7 * inf);
  }
  float bleed = ZF_WOUND_BLEED(f);
  if (bleed > 0.0 && cls != SD_FILL_NONE && cls != SD_FILL_SCAR && cls != SD_FILL_CRUST) {
    c = mix(c, mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.4), clamp(bleed * 1.2, 0.0, 1.0));
    rough = mix(rough, 0.12, bleed);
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
