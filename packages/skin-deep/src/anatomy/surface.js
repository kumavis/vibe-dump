// src/anatomy/surface.js — WP2. The living skin surface (SPEC §5.7 "Skin surface", §6.9 surface.*):
//   - Whole-block grid at long range. At close range one connected grid covers the whole block, concentrating the
//     original detail patch's samples in a square of side 3 H. Main and magnifier have independent centres.
//     The wound strip follows the cavity profile. Both surfaces are displaced on the GPU with sd_layers.
//   - normals: smooth macro slope of the elevation field (domes, papules, plaques) from the vertex shader + the
//     microrelief from a baked 1024^2 slope map (base grid) or the analytic gradient (patch); pores and follicle
//     orifices as shaded funnels (shared spatial index).
//   - MeshPhysicalMaterial with a wrap-SSS diffuse, sheen, clearcoat only for films; colour per fragment from
//     sd_sampleZones (skin-light.glsl.js sda_skin). Glass variant: fresnel-edged translucent shell (§5.7).

import {
  DataTexture, FloatType, RepeatWrapping, Mesh, PlaneGeometry, MeshPhysicalMaterial, ShaderMaterial, Color, Vector4, WebGLRenderTarget, Scene,
  OrthographicCamera, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType, DoubleSide, FrontSide,
} from 'three'
import { STYLE } from '../data/style.js'
import { mulberry32 } from '../core/rng.js'
import { GLOBAL_SEED, LOD, WOUND_VERTS } from '../core/contract.js'
import { prelude, bindUniforms, afterCommon } from './materials.js'
import { wrapSssPhysicalChunk } from './glsl/skin-light.glsl.js'
import { glf } from '../core/glsl/hash.glsl.js'
import { val } from '../data/anatomy.js'
import { ROW5 } from '../core/pack.js'

export const PATCH_MAX_H = 1.5 // §5.7: detail patch active when H < 1.5 mm
const PATCH_SIDE_H = 3 // §5.7: square of side 3 H
// Keep several furrows in the dense region even in the Cell preset.
const PATCH_MIN_SIDE = 0.4
const PATCH_VERTS = [128, 192, 192] // §5.7 192^2; tier 0 uses 128^2 to stay inside its 150 k triangle budget
// A single 319² (tier 0: 179²) grid fits within the old base + patch budget.
// The extra rings stretch out to the specimen edges from the detailed centre.
const OUTER_RINGS = [26, 64, 64]
const SLOPE_ENC = 12 // baked slope range +/- 6 (furrow walls reach ~2.7 per family)
const WOUND_RIM_MM = 0.3 // design: intact skin carried by the wound strip on each side of the cavity
const WOUND_RIM_FRAC = 0.15 // share of the strip's across-vertices spent on each rim

const PORE_R = val('sweatPoreUm') / 2000
// base grid: below this pixel footprint (mm) the microrelief gradient is evaluated analytically instead of read from the
// baked slope map (tier-0 texel 19.5 um, tiers 1-2 9.8 um); design
const ANALYTIC_PX_MM = 0.012
const ORIFICE_R = val('orificeUm') / 2000

// ---------------------------------------------------------------------------------------------
// Vertex: displaced position + macro slope. `patch` selects the detail-patch xy mapping.
const SURFACE_VS_HEAD = /* glsl */ `
#define SDA_RIM_MM ${glf(WOUND_RIM_MM)}
#define SDA_RIM_FRAC ${glf(WOUND_RIM_FRAC)}
#define SDA_MICROTOME_SKIRT_MM 0.09 // design: deeper than the furrow nodes (~78 um, SPEC-ERRATA WP1a-9)
uniform vec4 uSdaPatch; // (cx, cy, side, active) of the viewport being rendered
uniform float uSdaRings; // number of transition cells per edge
uniform float uSdaSpacingK; // vertex spacing (mm): base grid / strip absolute, patch: per unit side (x (0.5 + 1.5 u^2))
uniform int uSdaVariant; // 0 base grid, 1 detail patch, 2 wound strip (one program for all three)
varying vec2 vSdaXY;
varying vec3 vSdaWorld;
varying float vSdaElev;
varying float vSdaWoundHw; // grids: live wound half width at the closest path point (per vertex)
`
const surfaceVsBody = () => /* glsl */ `
  vec2 sdaXY = position.xy;
  float sdaSp = uSdaSpacingK;
  if (uSdaVariant == 1) {
    // Parametric coordinates in [-1,1] retain the old central sample density.
    // Each outer band continues at the same pitch, then widens quadratically
    // to reach the exact block edge. The rim vertices belong to both bands.
    vec2 u = clamp(position.xy, -1.0, 1.0);
    vec2 p = uSdaPatch.xy + (u + u * u * u) * (0.25 * uSdaPatch.z);
    vec2 t = max(abs(position.xy) - 1.0, 0.0);
    vec2 gap = max(5.0 - sign(u) * p, 0.0);
    vec2 pitch = uSdaPatch.z * (0.5 + 1.5 * u * u) * uSdaSpacingK;
    vec2 start = min(pitch * uSdaRings, gap);
    p += sign(u) * t * mix(start, gap, t);
    sdaXY = clamp(p, vec2(-5.0), vec2(5.0));
    pitch += 2.0 * t * (gap - start) / uSdaRings;
    sdaSp = min(0.08, max(pitch.x, pitch.y));
  } else if (uSdaVariant == 2) {
  // wound strip: along the path (position.y) and across the cavity profile (position.x): |t| <= 1 samples the cavity
  // (sine-spaced, so the steep walls get most of the vertices), beyond it the rims out to SDA_RIM_MM
  SdWound sdaWd = sd_wound();
  vec2 sdaD = sdaWd.b - sdaWd.a;
  float sdaL = max(length(sdaD), 1e-6);
  sdaD /= sdaL;
  vec2 sdaPp = vec2(sdaD.y, -sdaD.x); // (local x, local y) -> (sdaPp, sdaD) keeps the plane's +z winding
  vec2 sdaCl = clamp(sdaWd.a + sdaD * (position.y + 0.5) * sdaL, vec2(-5.0), vec2(5.0));
  float sdaHw = max(sd_woundHalfW(sdaWd, sd_sampleZones(sdaCl), 0.0), 1e-4);
  float sdaT = position.x * 2.0 * (1.0 + SDA_RIM_FRAC);
  sdaHw *= sd_wallSite(sdaWd, sdaCl + sdaPp * sign(sdaT)).z;
  float sdaUu = abs(sdaT) <= 1.0 ? sdaHw * (sdaWd.profile == 0 ? sdaT : sin(sdaT * 1.5707963)) : sign(sdaT) * (sdaHw + (abs(sdaT) - 1.0) / SDA_RIM_FRAC * SDA_RIM_MM);
  sdaXY = clamp(sdaCl + sdaPp * sdaUu, vec2(-5.0), vec2(5.0));
  }
  // End a cut grid exactly at the section plane, even when it falls between
  // two samples. Only this rim meets the analytic cap, not an entire trench.
  vec4 sdaMt = texelFetch(uStateTex, ivec2(${ROW5.MICROTOME}, 5), 0);
  vec2 sdaMin = vec2(-5.0);
  if (sdaMt.z > 0.5) {
    if (sdaMt.x > 0.5) sdaMin.y = sdaMt.y;
    else sdaMin.x = sdaMt.y;
    sdaXY = max(sdaXY, sdaMin);
  }
  ZoneF sdaF = sd_sampleZones(sdaXY);
  LayerStack sdaS = sd_layers(sdaXY, sdaF);
  int sdaCls;
  float sdaZ = sda_surfaceZ(sdaXY, sdaF, sdaS, sdaCls);
  // relief-free elevation of the skin top (domes, papules, plaques, blisters, thickening): zTop minus the relief-
  // following baseline; the fragment shader takes the smooth macro slope from its screen-space derivatives
  // (relief-free: zTop minus the baseline relief surface, so it stays smooth whatever the deeper interfaces do)
  float sdaR0 = sd_rawRelief(sdaXY);
  vSdaElev = sdaS.zTop - (sdaR0 - SD_RELIEF_MEAN_MM);
  // geometric anti-aliasing of the microrelief (QC A7 / UX-18): the grids sample the V furrows and their sharp
  // shoulders at 6-80 um vertex spacing, and a regular grid crossing an oblique furrow chords it into a saw-tooth
  // along every rim. The displacement uses the relief box-filtered over about one vertex spacing (a few um of
  // rounding at the cusps, true depth on the floors of wide furrows); the shading keeps the exact analytic gradient.
  if (sdaCls == SD_FILL_NONE) {
    float sdaH = 0.9 * sdaSp;
    float sdaLp = (2.0 * sdaR0 + sd_rawRelief(sdaXY + vec2(sdaH, 0.0)) + sd_rawRelief(sdaXY - vec2(sdaH, 0.0)) + sd_rawRelief(sdaXY + vec2(0.0, sdaH)) + sd_rawRelief(sdaXY - vec2(0.0, sdaH))) / 6.0;
    sdaZ += sdaLp - sdaR0;
  }
  // grids: the live half width of the cavity at the closest path point, so the fragment shader can leave the wound
  // strip its footprint without sampling the zones at the path per fragment (it varies only along the path)
  vSdaWoundHw = 0.0;
  if (uSdaVariant != 2 && sda_woundPresent()) {
    SdWound sdaWv = sd_wound();
    vec3 sdaCv = sd_woundClosest(sdaXY, sdaWv);
    if (sdaCv.z < sda_woundMaxHalfW(sdaWv) + 2.0 * SDA_RIM_MM) vSdaWoundHw = sd_woundHalfW(sdaWv, sd_sampleZones(sdaCv.xy), 0.0);
  }
  vSdaXY = sdaXY;
  vSdaWorld = vec3(sdaXY, sdaZ);
  // Cover the maximum chord error at a furrow. Use local pitch so the
  // thin edge stays thin even when the outer grid spans several millimetres.
  vec2 edge = min(sdaXY - sdaMin, 5.0 - sdaXY);
  if (min(edge.x, edge.y) < 1e-6) sdaZ -= min(3.0 * sdaSp, SDA_MICROTOME_SKIRT_MM);
  transformed = vec3(sdaXY, sdaZ);
`

// Fragment: colour, roughness, clearcoat and the normal (world -> view).
const SURFACE_FS_HEAD = /* glsl */ `
#define SDA_RIM_MM ${glf(WOUND_RIM_MM)}
#define SDA_ANALYTIC_PX ${glf(ANALYTIC_PX_MM)}
#define SDA_VESICLE_H_RATIO 0.125 // design: vesicle dome height / diameter
uniform int uSdaVariant;
uniform vec4 uSdaPatch;
uniform sampler2D uSdaGrain;
uniform sampler2D uSdaReliefTex; // baked (slope x, slope y, relief depth, unused)
uniform sampler2D uSdaPores;
uniform float uSdaRstl;
uniform float uSdaSpacingK;
varying vec2 vSdaXY;
varying vec3 vSdaWorld;
varying float vSdaElev;
varying float vSdaWoundHw;
float sdaCoat = 0.0;
vec3 sdaNW = vec3(0.0, 0.0, 1.0);
vec3 sdaNMacro = vec3(0.0, 0.0, 1.0);
`
const SURFACE_FS_COLOR = /* glsl */ `
  vec3 sdaGeoN = normalize(cross(dFdx(vSdaWorld), dFdy(vSdaWorld)));
  float sdaPx = 0.5 * (length(dFdx(vSdaWorld)) + length(dFdy(vSdaWorld)));
  // plan-view pixel footprint: smooth across triangles (the world footprint above jumps per triangle on steep furrow
  // walls, and anything keyed to it stair-stepped along the furrows, QC A7)
  float sdaPxXY = 0.5 * (length(dFdx(vSdaXY)) + length(dFdy(vSdaXY)));
  // macro slope d(elevation)/d(xy) from screen-space derivatives (solve the 2 x 2 system of the xy derivatives)
  vec2 sdaDx = dFdx(vSdaXY);
  vec2 sdaDy = dFdy(vSdaXY);
  float sdaDet = sdaDx.x * sdaDy.y - sdaDx.y * sdaDy.x;
  vec2 vSdaSlope = abs(sdaDet) > 1e-14 ? vec2(dFdx(vSdaElev) * sdaDy.y - dFdy(vSdaElev) * sdaDx.y, dFdy(vSdaElev) * sdaDx.x - dFdx(vSdaElev) * sdaDy.x) / sdaDet : vec2(0.0);
  vec2 xy = vSdaXY;
  // grids: inside the segment the wound strip draws the cavity and its rims (the grids leave it a slightly smaller
  // footprint, overlap), so a surviving grid fragment there lies beyond the cavity: no wound fill class to evaluate
  bool sdaBeyondCavity = false;
  if (uSdaVariant != 2) {
  if (sda_woundPresent()) {
    SdWound sdaWd = sd_wound();
    vec3 sdaC = sd_woundClosest(xy, sdaWd);
    vec2 sdaAB = sdaWd.b - sdaWd.a;
    float sdaTt = dot(xy - sdaWd.a, sdaAB) / max(dot(sdaAB, sdaAB), 1e-9);
    bool sdaInSeg = sdaTt > 0.0 && sdaTt < 1.0 && vSdaWoundHw > 1e-4;
    if (sdaInSeg && sdaC.z < vSdaWoundHw * sd_wallSite(sdaWd, xy).z + 0.8 * SDA_RIM_MM) discard;
    sdaBeyondCavity = sdaInSeg;
  }
  }
  ZoneF sdaF = sd_sampleZones(xy);
  // microrelief slope, furrow depth and pore / orifice funnels
  vec2 sdaRel = vec2(0.0);
  float sdaRn = 0.0;
  float sdaFun = 0.0;
  float rootShade = 0.0;
  // base grid / wound strip: the baked slope map, cross-faded to the analytic gradient once a pixel is finer than its
  // texels (they would draw the 20-50 um furrows as staircases); the detail patch is always analytic
  float sdaWA = uSdaVariant == 1 ? 1.0 : 1.0 - smoothstep(0.6 * SDA_ANALYTIC_PX, SDA_ANALYTIC_PX, sdaPxXY);
  if (uSdaVariant != 1) {
    vec4 rt = texture(uSdaReliefTex, (xy + 5.0) / 10.0);
    sdaRel = (rt.xy - 0.5) * ${glf(SLOPE_ENC)};
    sdaRn = rt.z;
  }
  if (sdaWA > 0.0) {
    // gradient step: the pixel, but never finer than the mesh's own relief filter (vertex shader), so the shaded
    // cusps of the furrows sit where the filtered geometry puts them (no parallax saw-tooth in oblique views)
    float sdaSpF = uSdaVariant == 1 ? uSdaPatch.z * (0.5 + 1.5 * min(1.0, dot((xy - uSdaPatch.xy) / (0.5 * uSdaPatch.z), (xy - uSdaPatch.xy) / (0.5 * uSdaPatch.z)))) * uSdaSpacingK : uSdaSpacingK;
    float e = clamp(max(sdaPxXY, 0.9 * sdaSpF), 0.0003, 0.012);
    float r0 = sd_rawRelief(xy);
    vec2 gA = vec2(sd_rawRelief(xy + vec2(e, 0.0)) - sd_rawRelief(xy - vec2(e, 0.0)), sd_rawRelief(xy + vec2(0.0, e)) - sd_rawRelief(xy - vec2(0.0, e))) / (2.0 * e);
    sdaRel = mix(sdaRel, gA, sdaWA);
    sdaRn = mix(sdaRn, clamp(-r0 / SD_D1_MM, 0.0, 1.0), sdaWA);
  }
  // vesicle domes (surface.vesiclesPerCm2 / vesicleMm): sd_layers has no vesicle term, so the dome is drawn by its
  // shading slope only (height / diameter design ratio), like the touch-dome rise (SPEC-ERRATA WP2-15 / WP2-R)
  vec2 sdaVes = sda_vesicle(xy, sdaF);
  float sdaVh = max(0.0, 1.0 - sdaVes.x * sdaVes.x) * SDA_VESICLE_H_RATIO * ZF_SURFACE_VESICLE_MM(sdaF); // paraboloid: finite rim slope
  vec2 sdaVesSlope = abs(sdaDet) > 1e-14 ? vec2(dFdx(sdaVh) * sdaDy.y - dFdy(sdaVh) * sdaDx.y, dFdy(sdaVh) * sdaDx.x - dFdx(sdaVh) * sdaDy.x) / sdaDet : vec2(0.0);
  // a mature scar has lost the skin markings (smooth, shiny surface): the microrelief shading fades with dermis.scar
  float sdaScarFlat = 1.0 - 0.85 * clamp(ZF_DERMIS_SCAR(sdaF), 0.0, 1.0);
  // thick (silvery) scale is laminated flat and fills the skin lines (QC F5 / F21); an ulcer has lost them (QC F15)
  float sdaScaleUm = max(0.0, ZF_SURFACE_EXTRA_ELEV_UM(sdaF) - ZF_ELEV_DERM_UM(sdaF) - ZF_ELEV_BLISTER_UM(sdaF));
  float sdaFill = int(ZF_SURFACE_SCALE_KIND(sdaF) + 0.5) == 1 ? 0.85 * smoothstep(15.0, 90.0, sdaScaleUm) : 0.0;
  float sdaUlc = sda_ulcer(xy);
  sdaFill = max(sdaFill, sdaUlc);
  // Work in millimetres on the tissue. Rotate the four bands independently to
  // break up the lattice. Mips filter subpixel detail even at grazing angles.
  const mat2 sdaRot = mat2(0.8, 0.6, -0.6, 0.8);
  vec4 sdaBroad = texture(uSdaGrain, (sdaRot * xy) / (256.0 * 0.43)) * 2.0 - 1.0;
  vec4 sdaFine = texture(uSdaGrain, (xy * sdaRot) / (256.0 * 0.093) + 0.35) * 2.0 - 1.0;
  vec4 sdaDust = texture(uSdaGrain, (sdaRot * sdaRot * xy) / (256.0 * 0.026) + 0.68) * 2.0 - 1.0;
  // Break up uniform highlights on the plateaus. Leave the measured furrow
  // centres in place and let the resolved cell mosaic take over at high zoom.
  float sdaGrainMix = smoothstep(0.0006, 0.003, sdaPxXY);
  vec4 sdaGrain = sdaBroad * 0.5 + sdaFine * 0.85 + sdaDust * sdaGrainMix;
  vec4 sdaMicro = texture(uSdaGrain, (xy * sdaRot * sdaRot) / (256.0 * 0.010) + 0.22) * 2.0 - 1.0;
  sdaGrain += vec4(1.1, 1.1, 0.85, 1.45) * sdaMicro * sdaGrainMix;
  float sdaFold = smoothstep(-0.9, 0.55, sdaGrain.z + sdaFine.x);
  sdaRel *= mix(0.06, 0.85, sdaFold);
  sdaRn *= mix(0.3, 1.0, sdaFold);
  sdaRel += (0.09 + 0.14 * sdaGrainMix) * sdaGrain.xy * (1.0 - sdaRn);
  // One lookup for the nearest pore on all meshes. Soften the inner cone
  // when it projects to a single pixel. The lip rolls over into the plateau.
  vec4 sdaPore = texture(uSdaPores, (xy + 5.0) / 10.0);
  if (sdaPore.z > 0.0) {
    vec2 delta = xy - sdaPore.xy;
    float d = length(delta);
    float radius = min(1.45 * sdaPore.z, max(sdaPore.z, 0.85 * sdaPxXY));
    float rho = d / radius;
    float lip = 1.0 - smoothstep(0.8, 1.65, d / sdaPore.z);
    float coverage = min(1.0, sdaPore.z / max(radius, sdaPxXY));
    float pit = max(0.0, 1.0 - rho * rho);
    sdaFun = (0.82 * pit + 0.18 * lip) * coverage;
    // Contact shadow under the shaft, fading out over the rolled follicle lip.
    if (sdaPore.z > 0.03) rootShade = coverage * (0.31 * pit + 0.105 * lip);
    vec2 radial = delta / max(d, 1e-6);
    sdaRel = mix(sdaRel, radial * (1.9 * rho * pit - 0.15 * lip), lip * coverage);
  }
  sdaRel *= ZF_SURFACE_RELIEF_DEPTH(sdaF) * sdaScarFlat * (1.0 - sdaFill);
  sdaRn *= sdaScarFlat * (1.0 - sdaFill);
  sdaRel += sdaVesSlope;
  // psoriatic flakes: each loose lamella's edge is a small step (~10 um) that catches the light
  if (int(ZF_SURFACE_SCALE_KIND(sdaF) + 0.5) == 1 && ZF_SURFACE_SCALE(sdaF) > 0.25) {
    float sdaE = max(sdaPxXY, 0.002);
    float sdaF0 = sda_psoFlake(xy);
    vec2 sdaFg = vec2(sda_psoFlake(xy + vec2(sdaE, 0.0)) - sdaF0, sda_psoFlake(xy + vec2(0.0, sdaE)) - sdaF0) / sdaE;
    sdaRel += sdaFg * 0.012 * smoothstep(0.25, 0.6, ZF_SURFACE_SCALE(sdaF));
  }
  // wound fill class at this point (the walls of an open cavity show the cut tissue)
  int sdaCls = SD_FILL_NONE;
  vec3 sdaCol;
  float sdaRough;
  bool sdaWall = false;
  float recess = 0.0;
  SdWound sdaWg = sd_wound();
  if (sdaWg.present && !sdaBeyondCavity && sd_woundClosest(xy, sdaWg).z < sda_woundMaxHalfW(sdaWg)) {
    LayerStack sdaS = sd_layers(xy, sdaF);
    float zs = sda_surfaceZ(xy, sdaF, sdaS, sdaCls);
    recess = max(0.0, sdaS.zTop - zs);
    if (sdaCls == SD_FILL_CAVITY) {
      sdaWall = true;
      float rr;
      sdaCol = sda_layerColour(sd_layerAt(vSdaWorld - vec3(0.0, 0.0, 0.002), sdaS), vSdaWorld, sdaS, sdaF, sdaPx, rr);
      // blood from the cut vessels: pools in the bottom of the cavity and runs down the walls in streaks
      float bleed = ZF_WOUND_BLEED(sdaF);
      SdWound sdaWb = sd_wound();
      float sdaDep = max(1e-4, sdaWb.depth * (1.0 - clamp(ZF_WOUND_REGEN(sdaF), 0.0, 1.0)));
      float sdaRel01 = clamp((sdaS.zTop - vSdaWorld.z) / sdaDep, 0.0, 1.0);
      float sdaStreak = smoothstep(0.35, 0.65, 0.5 + 0.5 * sd_valueNoise2(vec2(dot(xy, sdaWb.b - sdaWb.a) / max(length(sdaWb.b - sdaWb.a), 1e-6) / 0.15, vSdaWorld.z / 2.0), 0xB301u));
      float sdaBlood = clamp(bleed * 1.3, 0.0, 1.0) * max(smoothstep(1.0 - 0.7 * bleed, 1.0, sdaRel01 + 0.05), sdaStreak * smoothstep(0.0, 0.1, sdaRel01));
      // the exposed bed of a shallow wound (graze, scratch) is thinly covered: the dilated loops beneath show through
      // it more strongly than through intact skin (QC CUT-09, the scratch's red line)
      int sdaLay = sd_layerAt(vSdaWorld - vec3(0.0, 0.0, 0.002), sdaS);
      if (sdaLay == SD_LAYER_SC || sdaLay == SD_LAYER_SG || sdaLay == SD_LAYER_SS || sdaLay == SD_LAYER_SB || sdaLay == SD_LAYER_PAPILLARY)
        sdaCol = sda_reddenBy(sdaCol, 1.8 * sda_eryOf(sdaF));
      // graze bed in the papillary dermis: pinpoint bleeds from the cut capillary loops (QC CUT-08)
      // (a droplet of ~0.05-0.15 mm wells from each cut loop; about a quarter of the loops of the bed show one at once)
      if (bleed > 0.0 && sdaDep <= SDA_BLOOD_POOL_MIN_DEPTH_MM) {
        vec4 sdaPap = sda_papilla(xy);
        float sdaPd = length(xy - sdaPap.xy);
        float sdaPr = min(0.045, mix(0.015, 0.04, clamp(bleed * 2.0, 0.0, 1.0)) * (0.6 + 0.8 * fract(sdaPap.w * 13.7)));
        float sdaPin = sdaPap.z * step(sdaPap.w, 0.3) * (1.0 - smoothstep(sdaPr - sdaPxXY, sdaPr + sdaPxXY, sdaPd));
        sdaBlood *= 0.3; // the ooze between the droplets stays thin: a raw pink bed
        sdaCol = mix(sdaCol, mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.3), sdaPin);
      }
      sdaCol = mix(sdaCol, mix(SDA_L_ARTERIOLE, SDA_L_CLOT_FRESH, 0.4), sdaBlood);
      sdaRough = mix(0.45, 0.12, sdaBlood);
      sdaCoat = 0.0;
    }
  }
  if (!sdaWall) sdaCol = sda_skin(xy, sdaF, sdaCls, sdaRn, sdaFun, sdaPx, sdaVes, sdaUlc, sdaGrain, sdaBroad.w, sdaRough, sdaCoat);
  // INTEGRATION (SPEC-ERRATA INT-6): at stratum-corneum zoom the outermost corneocytes outline themselves on the skin
  // surface (true 38 um plates, WP4's exact SC lattice sliced 0.3 um under zTop), so the Layers / Epidermis / Cell
  // presets show the cells the labels name instead of a plain brown plane. Fades in from 3 um/px; off in wounds,
  // crusts, films and pore funnels.
  // (QC A5) the plates read at 2-3 px: a dark overlap line (the next plate's edge tucked under), a lighter lifted
  // free edge just inside it (~1 um relief catching the light), and +/-6 % tone per plate
  if (!sdaWall && sdaCls == SD_FILL_NONE && sdaPxXY < 0.003 && sdaFun < 0.5 && sdaUlc < 0.5) {
    LayerStack sdaSm = sd_layers(xy, sdaF);
    vec4 sdaMo = sdm_cellMosaic(vec3(xy, sdaSm.zTop - 0.0003), SD_LAYER_SC, sdaF, sdaPxXY);
    if (sdaMo.w >= 0.0) {
      float sdaFade = (1.0 - smoothstep(0.0015, 0.003, sdaPxXY)) * (1.0 - clamp(ZF_FILM_UM(sdaF) / 8.0, 0.0, 1.0)) * (1.0 - clamp(ZF_SURFACE_CRUST_UM(sdaF) / 8.0, 0.0, 1.0)) * (1.0 - sdaFill);
      // (polish 2) the plate outline is the IN-PLANE distance to the border of the outermost plate. The mosaic's own
      // edge distance also counts the distance to the top / bottom of the ~1 um row, which is < 0.3 um for a sample
      // 0.3 um under the surface: the 'outline' covered whole plates, so the skin lost 6-7 L* (dE ~9) and turned
      // terracotta between the Surface and the Layers preset. Same lattice row, same sites; only the outline term.
      float sdaPlateUm;
      SdmSite sdaPlate = sdm_nearest2(sdm_rowLattice(SD_LAYER_SC, 0), xy, sdaPlateUm);
      float sdaEdge = sda_line(sdaPlateUm / 1000.0, max(0.0006, 0.9 * sdaPxXY), sdaPxXY);
      float sdaLift = (1.0 - sdaEdge) * (1.0 - smoothstep(0.0015, 0.0035, sdaPlateUm / 1000.0 + 0.5 * sdaPxXY));
      // Fine keratin texture breaks up the outlines. Only part of each
      // overlapping plate catches light, depending on the local edge slope.
      float closeUp = 1.0 - smoothstep(0.0007, 0.0024, sdaPxXY);
      vec2 uv = sdaRot * xy + sdaMicro.xy * 0.0015;
      vec4 flake = textureLod(uSdaGrain, uv / vec2(1.9, 0.78), max(0.0, log2(sdaPxXY / 0.003))) * 2.0 - 1.0;
      float grain = sd_valueNoise2((xy * sdaRot) / 0.0012, 0xA113u);
      float overlap = smoothstep(-0.46, 0.75, flake.x + 0.42 * sdaMicro.z + 0.29 * grain);
      float facing = clamp(0.5 + dot(xy - sdaPlate.xy, vec2(13.0, 21.0)), 0.0, 1.0);
      float tone = ${glf(STYLE.skin.plateTone)} * (sdaPlate.u1 - 0.5);
      float dry = 0.07 * flake.y + 0.062 * grain + 0.042 * sdaMicro.x;
      float lip = 0.18 * facing * overlap * sdaLift - (0.07 + 0.22 * overlap) * sdaEdge;
      sdaCol *= 1.0 + sdaFade * (tone + mix(-0.38 * sdaEdge + 0.1 * sdaLift, dry + lip, closeUp));
      sdaCol = mix(sdaCol, SDA_L_CELL_NUCLEUS, sdaFade * 0.5 * sdaMo.z);
    }
  }
  if (uSdaRstl > 0.5 && sdaCls == SD_FILL_NONE) sdaCol = mix(sdaCol, SDA_L_STRATUM_CORNEUM_DRY, 0.4 * sda_rstl(xy, sdaPx));
  // (polish 2) one skin tone at every zoom. Far away the dry-skin specular lobe of the unresolved microrelief adds a
  // pale haze to the tone (the Block view measures #B79177 with it). Close up that lobe is replaced by the matte
  // corneocyte faces (STYLE.skin.roughnessNear), and the plateaus fell 11-14 L* and turned terracotta between the
  // Surface and the Epidermis preset. The lost surface scatter is returned as a diffuse term over the same ramp as the
  // roughness: a gain and a pale haze (STYLE.skin.nearTone), so the plateau tone holds to within ~2 L* from 20 mm to
  // 25 um fields. Intact dry skin only (films, wet fills and gloss fields keep their own response).
  if (!sdaWall && sdaCls == SD_FILL_NONE) {
    float sdaNearT = (1.0 - smoothstep(0.0004, 0.004, sdaPxXY)) * smoothstep(0.45, 0.6, sdaRough);
    sdaCol = sdaCol * (1.0 + ${glf(STYLE.skin.nearTone[0])} * sdaNearT) + ${glf(STYLE.skin.nearTone[1])} * sdaNearT;
  }
  // Sample along the actual wall, including the nearly vertical lips where
  // XY alone stretches a single texel down the entire depth of the cut.
  vec3 woundSlope = vec3(0.0);
  float scab = 0.0;
  if (sdaWall || sdaCls == SD_FILL_CLOT || sdaCls == SDA_FILL_BLOOD || sdaCls == SD_FILL_GRANULATION || sdaCls == SD_FILL_CRUST) {
    vec3 p = vSdaWorld;
    vec2 uv = vec2(dot(xy, normalize(sdaWg.b - sdaWg.a)), p.z);
    if (sdaCls == SD_FILL_CRUST) uv = xy;
    vec3 folds = sda_flow(uv / 0.24 + 2.0 * xy, 0xB328u);
    vec3 fine = sda_flow((uv + 0.037 * folds.xy + 0.67 * xy) / vec2(0.065, 0.041), 0xB329u);
    vec3 speck = sda_flow((uv + 0.53 * xy + 0.007 * fine.xy) / 0.014, 0xB32Au) * (1.0 - smoothstep(0.004, 0.015, sdaPx));
    // Normal of the persisting U or V profile, scaled by the remaining
    // recess above the clot. Geometric triangle normals facet wet reflections.
    if ((sdaWall || sdaCls == SD_FILL_CLOT) && sdaWg.profile < 2) {
      vec3 c = sd_woundClosest(xy, sdaWg);
      vec3 site = sd_wallSite(sdaWg, xy);
      float hw = max(0.0001, site.z * sd_woundHalfW(sdaWg, sdaF, 0.0));
      vec2 radial = sdaWg.cut ? sd_radial(c.z / hw, site) : vec2(c.z / hw, 1.0);
      float q = min(0.99999, radial.x);
      float slope = sdaWg.profile == 1 ? q * recess / (1.0 - q * q) : recess / (1.0 - q);
      if (sdaWg.deepCut) slope = 4.0 * q * q * q * recess / (1.0 - q * q * q * q);
      if (recess + sda_gClotMm <= (1.0 - ZF_WOUND_GRANULATION(sdaF)) * sda_gCavMm - 1e-5 || ZF_WOUND_GRANULATION(sdaF) == 0.0)
        sdaGeoN = normalize(vec3((c.xy - xy) * radial.y * slope / max(c.z, 0.00001), hw));
    }
    float deep = smoothstep(0.15, 0.65, sdaWg.depth);
    float shade = deep * (1.0 - exp(-1.7 * recess));
    float relief = 0.15 * folds.y + 0.18 * fine.x + 0.12 * speck.z;
    sdaCol *= (1.0 + relief) * mix(vec3(1.0), vec3(0.33, 0.21, 0.18), shade);
    if (sdaWall) {
      float ooze = smoothstep(-0.65, 0.71, folds.x + 0.48 * fine.y);
      sdaCol = mix(sdaCol, SDA_L_CLOT_FRESH * 0.62, deep * shade * ooze * 0.58);
    }
    sdaRough = max(sdaRough, sdaCls == SDA_FILL_BLOOD ? 0.13 : 0.27);
    woundSlope = 0.12 * folds + 0.14 * fine + 0.075 * speck;
    if (sdaCls == SD_FILL_CRUST) {
      // A thin new film still shows red clot. The drying surface becomes a
      // broken, matte brown layer, thinnest at the margins of the wound.
      scab = smoothstep(0.5, 8.0, ZF_WOUND_CRUST_UM(sdaF) * ZF_WOUND_CRUST(sdaF));
      float edgeMm = sd_wallSite(sdaWg, xy).z * sd_woundHalfW(sdaWg, sdaF, 0.0) - sd_woundClosest(xy, sdaWg).z;
      float edge = 1.0 - smoothstep(0.0, 0.019, edgeMm + 0.009 * fine.z + 0.005 * speck.y);
      float grain = 0.73 * fine.z + 0.51 * speck.x + 0.34 * folds.y;
      float split = 1.0 - smoothstep(0.01, 0.11, abs(fine.y + 0.23 * speck.z));
      float scale = smoothstep(-0.31, 0.65, grain);
      vec3 dry = sdaCol * (0.59 + 1.32 * scale - 0.46 * split);
      if (int(ZF_SURFACE_CRUST_KIND(sdaF) + 0.5) != 1) {
        dry = mix(dry, SDA_L_CLOT_FRESH, 0.27 * edge + 0.14 * smoothstep(0.4, 0.84, folds.x));
        dry = mix(dry, SDA_L_SEROUS_CRUST, (0.025 + 0.12 * edge) * scale);
      }
      sdaCol = mix(sdaCol, dry, scab);
      sdaRough = mix(sdaRough, 0.68 + 0.23 * scale, scab);
      woundSlope = scab * (0.24 * fine + 0.27 * speck);
    }
  }
  diffuseColor.rgb = sdaWall ? sdaCol : sdaCol * (1.0 - rootShade);
  // normal: macro elevation slope + microrelief; geometric inside a wound (steep walls)
  vec2 sl = vSdaSlope + sdaRel;
  sdaNW = normalize(vec3(-sl, 1.0));
  sdaNMacro = normalize(vec3(-vSdaSlope, 1.0));
  if (sdaCls == SD_FILL_CAVITY) {
    // the open bed and the cut walls: the true (steep) geometry
    sdaNW = sdaGeoN.z < 0.0 ? -sdaGeoN : sdaGeoN;
    sdaNMacro = sdaNW;
    sdaNW = normalize(sdaNW + woundSlope);
  } else if (sdaCls != SD_FILL_NONE) {
    // fill tops (clot, granulation, crust, new epithelium, scar) are smooth: no microrelief
    sdaNW = sdaCls == SD_FILL_CRUST ? normalize(sdaNMacro + woundSlope) : sdaNMacro;
    if (sdaCls == SD_FILL_CLOT || sdaCls == SDA_FILL_BLOOD || sdaCls == SD_FILL_GRANULATION) {
      sdaNMacro = normalize(mix(sdaNMacro, sdaGeoN, 0.76));
      sdaNW = normalize(sdaNMacro + woundSlope);
    }
    // (look-dev) a clotting, drying or granulating bed is wet and uneven: the SPECULAR normal wobbles (glints); the
    // diffuse normal stays close to the macro one (STYLE.skin.diffuseSoften), so no relief is drawn
    if (sdaCls == SD_FILL_CLOT || sdaCls == SD_FILL_GRANULATION || sdaCls == SD_FILL_CRUST || sdaCls == SD_FILL_DESICCATED) {
      float sdaWf = ${glf(STYLE.skin.woundSheen)} * (1.0 - smoothstep(0.3, 1.0, sdaPxXY / 0.07));
      sdaNW = normalize(sdaNW + vec3(sd_valueNoise2(xy / 0.07, 0xB322u), sd_valueNoise2(xy / 0.07, 0xB323u), 0.0) * sdaWf);
    }
  }
`

function skinMaterial(ctx, { own }) {
  const m = new MeshPhysicalMaterial({
    color: new Color(STYLE.skin.albedo),
    roughness: STYLE.skin.roughnessDry,
    metalness: 0,
    sheen: STYLE.skin.sheen,
    sheenRoughness: STYLE.skin.sheenRoughness,
    sheenColor: new Color(STYLE.skin.albedo).lerp(new Color('#ffffff'), 0.6),
    clearcoat: 1, // compiled in once (USE_CLEARCOAT); the per-fragment amount comes from the film (§5.7)
    clearcoatRoughness: STYLE.skin.clearcoatRoughness,
    clippingPlanes: ctx.clipPlanes,
    side: FrontSide,
  })
  m.polygonOffset = true // wound strip wins where its rim overlaps intact skin
  const vsPre = prelude({ stage: 'vertex', skin: true })
  const fsPre = prelude({ stage: 'fragment', section: 'lite', skin: true })
  const physChunk = wrapSssPhysicalChunk()
  m.onBeforeCompile = (shader) => {
    bindUniforms(shader, ctx, own)
    const def = ''
    shader.vertexShader = afterCommon(shader.vertexShader, `${def}${vsPre}\n${SURFACE_VS_HEAD}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${surfaceVsBody()}`)
    let fs = afterCommon(shader.fragmentShader, `${def}${fsPre}\n${SURFACE_FS_HEAD}`)
    fs = fs.replace('#include <lights_physical_pars_fragment>', physChunk)
    fs = fs.replace('#include <color_fragment>', `#include <color_fragment>\n${SURFACE_FS_COLOR}`)
    // (polish) far away the dry-skin roughness stands for the unresolved microrelief; once the furrows are resolved
    // geometry, what is left is the matte, scattering face of the corneocytes: intact dry skin loses its moulded gloss
    // at close range (films, wet wound fills and gloss fields keep theirs)
    fs = fs.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sdaCls == SD_FILL_NONE ? mix(sdaRough, max(sdaRough, ' + glf(STYLE.skin.roughnessNear) + '), (1.0 - smoothstep(0.0004, 0.004, sdaPxXY)) * smoothstep(0.45, 0.6, sdaRough)) : sdaRough;')
    fs = fs.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize((viewMatrix * vec4(sdaNW, 0.0)).xyz);\n  sdaNDiffV = normalize((viewMatrix * vec4(mix(sdaNW, sdaNMacro, mix(' + glf(STYLE.skin.diffuseSoftenNear) + ', ' + glf(STYLE.skin.diffuseSoften) + ', smoothstep(0.0002, 0.002, sdaPxXY))), 0.0)).xyz);\n  nonPerturbedNormal = normalize((viewMatrix * vec4(sdaNMacro, 0.0)).xyz);')
    fs = fs.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoat = sdaCoat;\n  material.sheenColor *= 1.0 - scab;\n  material.specularColor *= 1.0 - 0.67 * scab;')
    shader.fragmentShader = fs
  }
  m.customProgramCacheKey = () => 'sdaSkin'
  return m
}

// ---- Glass variant: fresnel-edged translucent shell (§5.7: opacity 0.08 facing, 0.35 grazing) ----
const GLASS_VS = (pre) => /* glsl */ `
#include <common>
${pre}
${SURFACE_VS_HEAD}
#include <clipping_planes_pars_vertex>
void main() {
  vec3 transformed = position;
${surfaceVsBody()}
  vec4 mvPosition = viewMatrix * vec4(transformed, 1.0);
  gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}
`
const GLASS_FS = (pre) => /* glsl */ `
#include <common>
${pre}
uniform int uSdaVariant;
uniform vec4 uSdaPatch;
uniform vec3 uSdaTint;
varying vec2 vSdaXY;
varying vec3 vSdaWorld;
varying float vSdaElev;
#include <clipping_planes_pars_fragment>
void main() {
#include <clipping_planes_fragment>
  vec3 n = normalize(cross(dFdx(vSdaWorld), dFdy(vSdaWorld)));
  if (n.z < 0.0) n = -n;
  // the screen-space normal is constant per triangle (visible fans): keep only a share of it for the fresnel term
  n = normalize(mix(vec3(0.0, 0.0, 1.0), n, ${glf(STYLE.glass.facet)}));
  vec3 v = normalize(cameraPosition - vSdaWorld);
  float fr = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), ${glf(STYLE.glass.fresnelPower)});
  float a = mix(${glf(STYLE.glass.opacityFacing)}, ${glf(STYLE.glass.opacityGrazing)}, fr);
  gl_FragColor = vec4(mix(uSdaTint, SDA_SKIN_ALBEDO, 0.6), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}
`

function glassMaterial(ctx, { own }) {
  const pre = prelude({ stage: 'vertex', skin: true })
  const m = new ShaderMaterial({
    uniforms: {},
    vertexShader: GLASS_VS(pre),
    fragmentShader: GLASS_FS(pre),
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    clipping: true,
    clippingPlanes: ctx.clipPlanes,
  })
  bindUniforms(m, ctx, { ...own, uSdaTint: { value: new Color(STYLE.glass.tint) } })
  m.customProgramCacheKey = () => 'sdaSkinGlass'
  return m
}

// ---------------------------------------------------------------------------------------------
// At 128² the half-diagonal of a tile is 55.3 um. The largest lip (66 um)
// plus that distance stays below half the 250 um minimum spacing, so storing
// just the closest centre per tile covers every funnel, including at edges.
function poreTexture(layout) {
  const size = 128
  const data = new Float32Array(size * size * 4)
  function add([x, y], radius) {
    const cx = (x + 5) * size / 10
    const cy = (y + 5) * size / 10
    const reach = 1.65 * radius * size / 10
    for (let j = Math.max(0, Math.floor(cy - reach)); j <= Math.min(size - 1, cy + reach); j++) {
      for (let i = Math.max(0, Math.floor(cx - reach)); i <= Math.min(size - 1, cx + reach); i++) {
        const k = 4 * (j * size + i)
        const distance = Math.hypot(cx - i - 0.5, cy - j - 0.5)
        if (!data[k + 2] || distance < data[k + 3]) data.set([x, y, radius, distance], k)
      }
    }
  }
  for (const f of layout.follicles) add(f.orifice, ORIFICE_R)
  for (const e of layout.eccrine) add(e.pore, PORE_R)
  const tex = new DataTexture(data, size, size, RGBAFormat, FloatType)
  tex.needsUpdate = true
  return tex
}

// One 256 KiB tile supplies independent slope, pigmentation and oil variation.
// Keeping it separate from the slope bake lets the detail patch use it too.
function grainTexture() {
  const random = mulberry32(GLOBAL_SEED ^ 0xb2f1)
  const data = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < data.length; i++) data[i] = random() * 256
  const tex = new DataTexture(data, 256, 256)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

// Slope map and depth of the analytic microrelief, rendered once.
function bakeRelief(ctx, size) {
  const rt = new WebGLRenderTarget(size, size, { format: RGBAFormat, type: UnsignedByteType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false })
  rt.texture.generateMipmaps = true
  const pre = prelude({ stage: 'vertex' })
  const mat = new ShaderMaterial({
    uniforms: {},
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
#include <common>
${pre}
uniform float uSdaBakeSize;
varying vec2 vUv;
void main() {
  vec2 xy = -5.0 + 10.0 * vUv;
  // texel-averaged (box-filtered) slope: the difference quotient across the texel IS the mean gradient over it, so a
  // 20 um secondary furrow narrower than a texel keeps its two walls in the neighbouring texels instead of cancelling
  // (point-sampled slopes averaged inside one texel left the furrows as dotted lines); depth 2 x 2 supersampled
  float tx = 10.0 / uSdaBakeSize;
  vec2 g = vec2(0.0);
  float rn = 0.0;
  for (int k = 0; k < 2; k++) {
    float o = (float(k) - 0.5) * 0.5 * tx;
    g.x += sd_rawRelief(xy + vec2(0.5 * tx, o)) - sd_rawRelief(xy + vec2(-0.5 * tx, o));
    g.y += sd_rawRelief(xy + vec2(o, 0.5 * tx)) - sd_rawRelief(xy + vec2(o, -0.5 * tx));
  }
  g /= 2.0 * tx;
  for (int k = 0; k < 4; k++) {
    vec2 q = xy + (vec2(float(k & 1), float(k >> 1)) - 0.5) * 0.5 * tx;
    rn += clamp(-sd_rawRelief(q) / SD_D1_MM, 0.0, 1.0);
  }
  rn *= 0.25;
  gl_FragColor = vec4(clamp(g / ${glf(SLOPE_ENC)} + 0.5, 0.0, 1.0), rn, 1.0);
}`,
    depthTest: false,
    depthWrite: false,
  })
  bindUniforms(mat, ctx, { uSdaBakeSize: { value: size } })
  const scene = new Scene()
  const quad = new Mesh(new PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  scene.add(quad)
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const r = ctx.renderer
  const prevTarget = r.getRenderTarget()
  const prevTone = r.toneMapping
  r.toneMapping = 0 // NoToneMapping: raw data
  r.setRenderTarget(rt)
  r.render(scene, cam)
  r.setRenderTarget(prevTarget)
  r.toneMapping = prevTone
  quad.geometry.dispose()
  mat.dispose()
  return rt
}

// ---------------------------------------------------------------------------------------------

// Encode both axes once. The centre occupies [-1,1], and each outer
// band occupies one further unit. Adjacent quads share their vertex index.
function adaptiveGrid(inner, rings) {
  const n = inner + 2 * rings
  const grid = new PlaneGeometry(1, 1, n, n)
  const axis = (i) => i < rings ? i / rings - 2
    : i > rings + inner ? 2 - (n - i) / rings
      : 2 * (i - rings) / inner - 1
  const pos = grid.attributes.position
  for (let y = 0; y <= n; y++) {
    for (let x = 0; x <= n; x++) pos.setXY(y * (n + 1) + x, axis(x), axis(n - y))
  }
  return grid
}

/**
 * buildSurface(ctx, group) -> { base, patch, wound, onView(view), update(state, display), materials } — the top
 * skin surface. Each viewport chooses either the regular or the adaptive grid in onBeforeRender.
 * While a wound is open, a separate strip samples the cavity profile across the path.
 */
export function buildSurface(ctx, group) {
  const tier = ctx.tier ?? 0
  const N = tier === 0 ? 128 : 256 // §5.7 base grid
  const reliefRT = bakeRelief(ctx, tier === 0 ? 512 : 1024)
  const vpState = { main: new Vector4(0, 0, 1, 0), magnifier: new Vector4(0, 0, 1, 0) }
  const own = {
    uSdaPatch: { value: new Vector4(0, 0, 1, 0) },
    uSdaReliefTex: { value: reliefRT.texture },
    uSdaGrain: { value: grainTexture() },
    uSdaPores: { value: poreTexture(ctx.layout) },
    uSdaRstl: { value: 0 },
  }
  // three material instances (base grid, detail patch, wound strip) with the same program cache key: the heavy skin
  // program compiles once, while each instance keeps its own mesh-kind and skirt uniforms (three uploads a material's
  // uniforms only when the material changes between draws, so one shared instance could not vary them per mesh)
  const ownOf = (variant) => ({ ...own, uSdaVariant: { value: variant }, uSdaRings: { value: OUTER_RINGS[tier] }, uSdaSpacingK: { value: 0 } })
  const ownBase = ownOf(0)
  const ownPatch = ownOf(1)
  const ownWound = ownOf(2)
  const baseMat = skinMaterial(ctx, { own: ownBase })
  baseMat.addEventListener('dispose', () => {
    reliefRT.dispose()
    own.uSdaGrain.value.dispose()
    own.uSdaPores.value.dispose()
  })
  const patchMat = skinMaterial(ctx, { own: ownPatch })
  const woundMat = skinMaterial(ctx, { own: ownWound })
  patchMat.polygonOffset = false
  woundMat.polygonOffsetFactor = woundMat.polygonOffsetUnits = -2 // the wound strip wins over both
  baseMat.polygonOffset = false
  // The translucent shell only contributes a grazing tint. Concentrate
  // its smaller grid around the subject and retain a connected outer rim.
  const glassInner = [64, 96, 160][tier]
  const glassRings = [12, 24, 48][tier]
  const ownGlass = ownOf(1)
  ownGlass.uSdaRings.value = glassRings
  ownGlass.uSdaSpacingK.value = 1 / glassInner
  const baseGlass = glassMaterial(ctx, { own: ownGlass })
  const shell = new Mesh(adaptiveGrid(glassInner, glassRings), baseGlass)
  shell.name = 'skin-glass'
  shell.renderOrder = 10
  shell.visible = false
  shell.onBeforeRender = (renderer, scene, camera) => {
    const vp = ctx.viewports?.magnifier?.camera === camera ? ctx.viewports.magnifier : ctx.viewports.main
    const side = Math.min(7, Math.max(PATCH_MIN_SIDE, vp.H * 2.4))
    const limit = 5 - side * 0.5
    const centre = (v) => Math.max(-limit, Math.min(limit, v))
    ownGlass.uSdaPatch.value.set(centre(vp.target[0]), centre(vp.target[1]), side, 1)
  }

  const baseGeo = new PlaneGeometry(10, 10, N, N) // boundary rows exactly on +/-5 (§5.7)
  const PV = PATCH_VERTS[tier]
  const patchGeo = adaptiveGrid(PV - 1, OUTER_RINGS[tier])
  const base = new Mesh(baseGeo, baseMat)
  base.name = 'skin-surface'
  const patch = new Mesh(patchGeo, patchMat)
  patch.name = 'skin-surface-patch'
  // wound strip: the cavity and its rims along the wound path, only while a wound exists
  const [WA, WL] = WOUND_VERTS[tier]
  const woundGeo = new PlaneGeometry(1, 1, WA - 1, WL - 1)
  const wound = new Mesh(woundGeo, woundMat)
  wound.name = 'skin-surface-wound'
  for (const m of [base, patch, wound, shell]) {
    m.frustumCulled = false // positions are computed on the GPU
    m.layers.set(LOD.L0)
    m.receiveShadow = true
    m.castShadow = false // displaced on the GPU: the default depth material would cast the flat plane
    group.add(m)
  }

  const vpOf = (camera) => (ctx.viewports?.magnifier?.camera === camera ? vpState.magnifier : vpState.main)
  ownPatch.uSdaSpacingK.value = 1 / (PV - 1)
  ownBase.uSdaSpacingK.value = 10 / N
  ownWound.uSdaSpacingK.value = 11 / (WL - 1)

  // A viewport always draws exactly one whole sheet. No ray-plane coverage
  // guess or depth offset is needed to join disjoint tessellations.
  patch.onBeforeRender = (renderer, scene, camera) => {
    const st = vpOf(camera)
    own.uSdaPatch.value.copy(st)
    patchGeo.setDrawRange(0, st.w ? Infinity : 0)
  }
  base.onBeforeRender = (renderer, scene, camera) => {
    baseGeo.setDrawRange(0, vpOf(camera).w ? 0 : Infinity)
  }
  wound.onBeforeRender = () => {
    woundGeo.setDrawRange(0, ctx.state?.wound ? Infinity : 0)
  }
  ctx.lod.register(baseGlass, null, shell)

  function onView(view) {
    const st = vpState[view.viewport] ?? vpState.main
    if (!(view.H < PATCH_MAX_H)) {
      st.w = 0
      return
    }
    const cx = Math.max(-5, Math.min(5, view.target[0]))
    const cy = Math.max(-5, Math.min(5, view.target[1]))
    const side = Math.max(PATCH_SIDE_H * view.H, PATCH_MIN_SIDE)
    if (st.w && Math.hypot(cx - st.x, cy - st.y) <= 0.25 * view.H && Math.abs(side - st.z) <= 0.2 * side) return
    st.set(cx, cy, side, 1)
  }

  function update(state, display) {
    const glass = !!display?.glass
    shell.visible = glass
    base.visible = patch.visible = wound.visible = !glass
    own.uSdaRstl.value = state?.overlays?.rstl ? 1 : 0
  }

  return { base, patch, wound, onView, update, reliefTexture: reliefRT.texture, materials: [baseMat, patchMat, woundMat, baseGlass], triangles: N * N * 2 }
}
