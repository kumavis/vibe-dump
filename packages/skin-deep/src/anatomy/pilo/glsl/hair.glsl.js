// src/anatomy/pilo/glsl/hair.glsl.js — WP3 GLSL (symbol prefix `sdp_`, SPEC §5.1).
//   PILO_POSE_GLSL    per-follicle pose shared by every pilosebaceous material: goosebump rotation about the orifice,
//                     papule lift of the dermis, visibility (twin of hair-state.js posePoint / liftAt).
//   HAIR_VERT/FRAG    the hair shaft: true-size tapered oval tube, §1.2 minimum-coverage rule, strawberry-blonde
//                     fibre shading (Kajiya-Kay diffuse + shifted R and TRT lobes + forward-scatter translucency,
//                     §5.7), root -> mid -> sun-bleached tip colours, cuticle scales and cortex at close zoom, the
//                     hair self-clip of §5.7 (below the skin AND outside the block footprint, plus the microtome).
//   HAIR_DEPTH_FRAG   shadow-map depth for tiers 1 and 2 (same pose and clip).
//   FOLLICLE_*        onBeforeCompile snippets for the MeshStandardMaterial follicle meshes.
//   LENS_BEGIN        pustule lens under the stratum corneum roof, shaped by the live layer stack (sd_layers).

import { glf } from '../../../core/glsl/hash.glsl.js'
import { FLEX_MM, THETA_MAX, PAPULE_RADIUS_MM, PAPULE_HEIGHT_UM, SKIN_MM, EPI_MM } from '../hair-state.js'
import { D } from '../follicle.js'

export const SDP_N = 30
/** APM thickening when it shortens by apmShortening: constant volume -> radius x 1 / sqrt(1 - shortening). */
export const APM_THICKEN = 1 / Math.sqrt(1 - D.apmShortening) - 1
/** Infundibular distension by pus at follicle.pustule = 1 (design, SPEC-ERRATA WP3-4). */
export const PUS_DISTEND = 2.0
/** Radius of the subcorneal pus lens around an orifice (inside the 1.5 mm dome of §4.2.4, design). */
export const LENS_R_MM = 0.8

export const PILO_POSE_GLSL = /* glsl */ `
// ---- WP3 pilosebaceous pose (anatomy/pilo/glsl/hair.glsl.js) ----
#define SDP_N ${SDP_N}
uniform vec4 uSdpFolA[SDP_N]; // baseline orifice xyz, rotation (rad)
uniform vec4 uSdpFolB[SDP_N]; // rotation axis xy (horizontal), papule amplitude 0..1, unit present (0/1)
uniform vec4 uSdpFolC[SDP_N]; // pustule, plug, halo, hair shown (0/1)
// live layer stack at each orifice (RGBA32F, 3 x SDP_N): baseline z of zTop, dej, papBot, the flat dermis-fat hinge
// (-1.275) | satBot, then the live shift of zTop, dej, papBot | of the hinge (0), satBot (hair-state.js stackZ / stackDz)
uniform highp sampler2D uSdpStack;
const float SDP_PAPULE_R = ${glf(PAPULE_RADIUS_MM)};
const float SDP_PAPULE_H = ${glf(PAPULE_HEIGHT_UM / 1000)};
const float SDP_SKIN = ${glf(SKIN_MM)};
const float SDP_EPI = ${glf(EPI_MM)};
const float SDP_THETA_MAX = ${glf(THETA_MAX)};
float sdp_dome(float t) { t = clamp(t, 0.0, 1.0); return 1.0 - t * t * (3.0 - 2.0 * t); }
vec3 sdp_rot(vec3 v, vec3 k, float th) {
  float c = cos(th);
  float s = sin(th);
  return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
}
// lift (mm) of a rest point at baseline height z onto the live layer stack at the orifice, linear between the
// interfaces; above the skin (rigid: the hair above the skin) the surface's lift. Twin of hair-state.js stackLift.
float sdp_stackLift(int i, float z, float rigid) {
  vec4 t0 = texelFetch(uSdpStack, ivec2(0, i), 0);
  vec4 t1 = texelFetch(uSdpStack, ivec2(1, i), 0);
  vec4 t2 = texelFetch(uSdpStack, ivec2(2, i), 0);
  float zb[5] = float[5](t0.x, t0.y, t0.z, t0.w, t1.x);
  float dz[5] = float[5](t1.y, t1.z, t1.w, t2.x, t2.y);
  if (rigid > 0.5 || z >= zb[0]) return dz[0];
  for (int k = 0; k < 4; k++) {
    if (z >= zb[k + 1]) return mix(dz[k + 1], dz[k], (z - zb[k + 1]) / max(1e-6, zb[k] - zb[k + 1]));
  }
  return dz[4];
}
float sdp_orificeZ(int i) { return uSdpFolA[i].z + texelFetch(uSdpStack, ivec2(1, i), 0).y; }
vec3 sdp_restLive(vec3 p, int i, float rigid) { return vec3(p.xy, p.z + sdp_stackLift(i, p.z, rigid)); }
// papule lift (mm) of a posed point q: the papule lifts the dermis (core/bumps.js, SPEC-ERRATA RV-2): full height
// through the epidermis, falling linearly to 0 at the fixed dermis-fat border. Rigid points take the orifice's lift.
float sdp_lift(int i, vec3 q, float rigid) {
  vec4 A = uSdpFolA[i];
  float h = uSdpFolB[i].z * SDP_PAPULE_H;
  if (h <= 0.0) return 0.0;
  float r = rigid > 0.5 ? 0.0 : length(q.xy - A.xy) / SDP_PAPULE_R;
  float d = sdp_orificeZ(i) - q.z;
  return h * sdp_dome(r) * clamp((SDP_SKIN - d) / (SDP_SKIN - SDP_EPI), 0.0, 1.0);
}
// Weight by rest distance so a changing live stack cannot change the bend.
float sdp_flex(vec3 p, int i, float rigid) {
  vec3 v = p - uSdpFolA[i].xyz;
  float u2 = dot(v, v) * ${glf(1 / (FLEX_MM * FLEX_MM))} * (1.0 - rigid);
  return 1.0 / (1.0 + u2 * u2 * u2);
}
vec3 sdp_posePoint(vec3 p, int i, float w, float rigid) {
  vec4 A = uSdpFolA[i];
  vec3 o = vec3(A.xy, sdp_orificeZ(i));
  vec3 pl = sdp_restLive(p, i, rigid);
  vec3 k = vec3(uSdpFolB[i].xy, 0.0);
  vec3 q = mix(pl, o + sdp_rot(pl - o, k, A.w * sdp_flex(p, i, rigid)), w);
  q.z += sdp_lift(i, q, rigid);
  return q;
}
vec3 sdp_poseDir(vec3 d, int i, float w) { return sdp_rot(d, vec3(uSdpFolB[i].xy, 0.0), uSdpFolA[i].w * w); }
`

// ---------------------------------------------------------------------------------------------
// Hair shaft

export const HAIR_VERT = /* glsl */ `
#include <common>
${PILO_POSE_GLSL}
attribute vec3 aTangent;
attribute vec3 aLineCenter;
attribute vec4 aHair;   // s (mm from the orifice along the hair, < 0 inside the canal), hair index, u = s / uncut length, mm to the natural tip
attribute vec3 aHairB;  // kind (0 terminal, 1 vellus), true radius here (mm, area-equivalent), phi (rad around the shaft)
attribute float aHairClub; // 1 on the unpigmented club end of a catagen / telogen shaft
uniform float uSdpViewportPx;
uniform float uSdpBreeze[SDP_N]; // lateral tip displacement (mm)
varying float vSdpClub;
varying vec3 vSdpWorld;
varying vec3 vSdpNormalV;
varying vec3 vSdpTangentV;
varying vec3 vSdpViewPos;
varying vec4 vSdpHair;
varying float vSdpKind;
varying float vSdpCoverage;
varying vec2 vSdpCirc;
void main() {
  int i = int(aHair.y + 0.5);
  vSdpHair = aHair;
  vSdpKind = aHairB.x;
  // Interpolate on the circle; a scalar phase would run backwards across
  // the last side of every ring and compress all the scales into one seam.
  vSdpCirc = vec2(cos(aHairB.z), sin(aHairB.z));
  vSdpClub = aHairClub;
  if (uSdpFolB[i].w * uSdpFolC[i].w < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vSdpCoverage = 0.0; return; }
  float rigid = aHair.x >= 0.0 ? 1.0 : 0.0;
  vec3 c = sdp_posePoint(aLineCenter, i, 1.0, rigid);
  float flex = sdp_flex(aLineCenter, i, rigid);
  vec3 off = sdp_poseDir(position - aLineCenter, i, flex);
  // Cantilever approximation. Both displacement and slope vanish at the
  // opening, and a cut strand barely moves. JS twin in poseShaft().
  float u = max(0.0, aHair.z);
  vec3 wind = vec3(uSdpFolB[i].xy, 0.0) * uSdpBreeze[i];
  c += wind * (u * u);
  vec3 tangent = sdp_poseDir(aTangent, i, flex) + wind * (2.0 * u / max(0.001, aHair.x + aHair.w));
  // §1.2 minimum-coverage line rule: a shaft narrower than 1 device px is widened to 1 px about its centreline and
  // keeps only its true coverage (alpha = true width in px), so its on-screen weight equals its true coverage
  vec4 cv = modelViewMatrix * vec4(c, 1.0);
  float pxPerMm = projectionMatrix[1][1] * 0.5 * uSdpViewportPx / max(1e-6, -cv.z);
  float rPx = aHairB.y * pxPerMm;
  vSdpCoverage = clamp(2.0 * rPx, 0.0, 1.0);
  // The orthographic light sees the true silhouette, independent of the
  // viewer's pixel ratio and zoom. Only widen in a perspective viewport.
  if (isPerspectiveMatrix(projectionMatrix) && rPx < 0.5) off *= 0.5 / max(rPx, 1e-6);
  vec3 p = c + off;
  vSdpWorld = p;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vSdpViewPos = mv.xyz;
  vSdpNormalV = normalize(normalMatrix * sdp_poseDir(normal, i, flex));
  vSdpTangentV = normalize(normalMatrix * tangent);
  gl_Position = projectionMatrix * mv;
}
`

const HAIR_CLIP = /* glsl */ `
  // §5.7 hair self-clip: inside the tissue (s < 0) the shaft is sectioned by the block faces and the microtome
  // like any excised tissue; above the skin it is never clipped (a 10 mm hair may overhang the block edge).
  if (vSdpHair.x < 0.0) {
    if (abs(vSdpWorld.x) > 5.0 || abs(vSdpWorld.y) > 5.0 || vSdpWorld.z < -10.0) discard;
    if (uSdpMicro.z > 0.5 && (uSdpMicro.x > 0.5 ? vSdpWorld.y : vSdpWorld.x) < uSdpMicro.y) discard;
  }
`

export const HAIR_FRAG = /* glsl */ `
#include <common>
#include <lights_pars_begin>
uniform vec3 uHairRoot;
uniform vec3 uHairMid;
uniform vec3 uHairTip;
uniform vec3 uHairVellus;
uniform vec3 uHairClub;
uniform vec3 uHairGlint;
uniform vec3 uHairTrt;
uniform vec3 uHairPheo;
uniform vec2 uHairAlpha;      // vellus alpha, tip alpha (end of the last-mm taper)
uniform vec4 uHairShade;      // roughness, shift R, shift TRT, back-scatter
uniform vec4 uHairShade2;     // TRT strength, R strength, diffuse wrap, ambient
uniform vec4 uHairShade3;     // edge glow (back-lit), core shade (front-lit), shadow-side floor, diffuse gain
uniform vec4 uSdpMicro;       // microtome: axis (0 x, 1 y), pos, enabled
uniform float uSdpTipFade;    // mm of alpha taper at the uncut tip
uniform float uMmPerPx;       // shared (core): mm per CSS px at the viewport target
varying vec3 vSdpWorld;
varying vec3 vSdpNormalV;
varying vec3 vSdpTangentV;
varying vec3 vSdpViewPos;
varying vec4 vSdpHair;
varying float vSdpKind;
varying float vSdpCoverage;
varying vec2 vSdpCirc;
varying float vSdpClub;
float sdp_h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sdp_profile(float row, float fibre, float phi) {
  float h1 = sdp_h1(vec2(row, fibre));
  float h2 = sdp_h1(vec2(fibre, row + 17.0));
  return 0.22 * sin(phi * 2.0 + h1 * 6.283) + 0.12 * sin(phi * 5.0 + h2 * 6.283) + 0.05 * sin(phi * 13.0 + h1 * 40.0);
}
void main() {
${HAIR_CLIP}
  vec3 T = normalize(vSdpTangentV);
  vec3 N = normalize(vSdpNormalV);
  vec3 V = normalize(-vSdpViewPos);
  float s = vSdpHair.x;
  float u = vSdpHair.z;
  float fibre = floor(vSdpHair.y + 0.5);
  float tone = sdp_h1(vec2(fibre, 2.0));
  float gloss = sdp_h1(vec2(fibre, 7.0));
  bool vellus = vSdpKind > 0.5;
  // root -> mid -> sun-bleached distal third (palette hairRoot / hairMid / hairTip); in the canal: root colour
  vec3 alb = vellus ? uHairVellus : (u <= 0.0 ? uHairRoot : mix(mix(uHairRoot, uHairMid, smoothstep(0.0, 0.22, u)), uHairTip, smoothstep(0.6, 0.9, u)));
  // catagen / telogen: the club end is unpigmented keratin (palette hairClub), melanogenesis having stopped
  alb = mix(alb, uHairClub, clamp(vSdpClub, 0.0, 1.0));
  // close zoom: imbricate cuticle scales every ${glf(0.001 * 7)} mm, free edges pointing to the tip; spindle cortex
  // cells (80 x 4 um) with sparse round pheomelanin granules seen through the translucent cuticle
  float pxScale = ${glf(0.007)} / max(uMmPerPx, 1e-7);
  float cut = smoothstep(3.0, 8.0, pxScale);
  float edge = 1.0;
  if (cut > 0.0) {
    // each scale row has its own irregular free edge (SEM: imbricate, jagged, roughly transverse)
    float phi = atan(vSdpCirc.y, vSdpCirc.x);
    // Interpolate neighbouring edge profiles to avoid an extra straight
    // discontinuity at each integral row.
    float scale = s / ${glf(0.001 * 7)};
    float row = floor(scale);
    float wob = mix(sdp_profile(row, fibre, phi), sdp_profile(row + 1.0, fibre, phi), smoothstep(0.0, 1.0, fract(scale)));
    float f = fract(scale + wob);
    float lip = smoothstep(0.77, 0.98, f);
    float under = 1.0 - smoothstep(0.0, 0.17, f);
    edge = mix(1.0, 0.97 + 0.07 * f + 0.08 * lip - 0.25 * under, cut);
    N = normalize(N + T * (cut * (0.07 * (f - 0.5) + 0.19 * lip - 0.08 * under)));
    float ccell = smoothstep(4.0, 12.0, ${glf(0.004)} / max(uMmPerPx, 1e-7));
    if (ccell > 0.0) {
      // spindle cortex cells (80 x 4 um) and sparse round pheomelanosomes (~0.5 um) under the translucent cuticle
      float streak = sdp_h1(vec2(floor(phi * 17.0), floor(s / ${glf(0.08)} + 0.37 * floor(phi * 17.0))));
      // Fine longitudinal variation within the spindle-shaped cortex.
      float fibril = sin(145.0 * phi + 1.5 * sin(s * 48.0 + fibre)) * sin(49.0 * phi + s * 71.0);
      alb *= mix(1.0, 0.92 + 0.16 * streak + 0.11 * fibril, ccell);
      vec2 g = vec2(phi * ${glf(0.0225 / 0.0018)}, s / ${glf(0.0018)});
      float gr = sdp_h1(floor(g) + vSdpHair.y);
      vec2 gc = fract(g) - 0.5 - 0.25 * (vec2(sdp_h1(floor(g) + 3.1), sdp_h1(floor(g) + 7.7)) - 0.5);
      float dotm = (1.0 - smoothstep(0.1, 0.16, length(gc))) * step(0.82, gr);
      alb = mix(alb, uHairPheo, dotm * 0.45 * ccell);
    }
  }
  // The reflected lobe is narrow on a resolved fibre; integrate it over
  // the pixel on distant strands so highlights remain continuous.
  float resolved = 1.0 - smoothstep(0.003, 0.023, uMmPerPx);
  float rough = uHairShade.x * mix(1.0, mix(0.56, 0.88, gloss), resolved);
  float expR = 2.0 / max(1e-3, rough * rough);
  float expT = expR * 0.35;
  vec3 col = vec3(0.0);
  // across-fibre profile: 0 on the fibre axis as seen, 1 at its silhouette
  float sdpEdge = 1.0 - clamp(abs(dot(N, V)), 0.0, 1.0);
  float sdpRound = 1.0 - uHairShade3.y * sdpEdge * sdpEdge;
#if NUM_DIR_LIGHTS > 0
  for (int k = 0; k < NUM_DIR_LIGHTS; k++) {
    vec3 L = directionalLights[k].direction;
    vec3 lc = directionalLights[k].color;
    float TL = dot(T, L);
    float sinTL = sqrt(max(0.0, 1.0 - TL * TL));
    float NL = dot(N, L);
    // Kajiya-Kay diffuse; a thin pale fibre also scatters light through itself (wrap), so it is not darker than
    // its albedo under the same light as the skin
    float diff = mix(sinTL, 1.0, uHairShade2.z) * mix(uHairShade3.z, 1.0, smoothstep(-0.5, 0.5, NL));
    col += alb * lc * diff * sdpRound * uHairShade3.w * RECIPROCAL_PI;
    vec3 H = normalize(L + V);
    // R lobe (surface glint, shifted toward the root by the cuticle tilt)
    vec3 Tr = normalize(T + uHairShade.y * N);
    float hr = dot(Tr, H);
    float sR = pow(max(0.0, 1.0 - hr * hr), 0.5 * expR) * smoothstep(-0.2, 0.2, NL);
    // azimuthal focus of the surface glint: a glossy cylinder shows it as a streak along the fibre, where the fibre's
    // normal meets the half vector (not as a sheet across its whole width)
    vec3 Hp = normalize(H - T * dot(T, H) + 1e-5);
    float azR = clamp(dot(N, Hp), 0.0, 1.0);
    float az4 = azR * azR * azR * azR;
    sR *= mix(0.19 + 1.45 * az4, 0.035 + 2.15 * az4 * az4 * az4, resolved);
    // TRT lobe (light reflected inside the fibre: warm, broader)
    vec3 Tt = normalize(T + uHairShade.z * N);
    float ht = dot(Tt, H);
    float sT = pow(max(0.0, 1.0 - ht * ht), 0.5 * expT);
    // TT forward scattering: light passing through the translucent fibre toward the eye (Marschner TT lobe)
    float sinO = dot(T, V);
    float deviation = (TL + sinO) / 0.55;
    float longi = exp(-deviation * deviation);
    vec3 Lp = normalize(L - T * TL + 1e-5);
    vec3 Vp = normalize(V - T * sinO + 1e-5);
    float tt = longi * smoothstep(0.2, 1.0, -dot(Lp, Vp));
    // back-scatter translucency (§5.7): a pale, low-melanin fibre lit from behind glows with the warm TRT tint
    float bs = pow(clamp(0.5 - 0.5 * dot(V, L), 0.0, 1.0), 2.0);
    col += lc * (uHairGlint * sR * uHairShade2.y + uHairTrt * alb * (sT * uHairShade2.x + tt)) * mix(0.22, 0.135, resolved);
    // the translucent cortex passes the light at the fibre's thin edges first: a bright rim, a quieter core
    col += lc * uHairTrt * alb * bs * uHairShade.w * (0.63 + uHairShade3.x * sdpEdge * sdpEdge) * RECIPROCAL_PI;
  }
#endif
#if NUM_HEMI_LIGHTS > 0
  for (int k = 0; k < NUM_HEMI_LIGHTS; k++) {
    col += alb * getHemisphereLightIrradiance(hemisphereLights[k], N) * RECIPROCAL_PI;
  }
#endif
  col += alb * uHairShade2.w;
  // The follicle lip masks the light near emergence. Slight variation in
  // transmission breaks up the glint along parallel shafts.
  float escape = smoothstep(0.04, 0.44, s);
  vec3 transmission = mix(vec3(0.61, 0.52, 0.48), vec3(1.08, 1.13, 1.19), tone);
  col *= edge * mix(vec3(0.23), transmission, escape);
  // The club end is exposed in transparent and cutaway views.
  col *= mix(1.0, 2.0, smoothstep(0.04, 0.22, -s));
  float a = vSdpCoverage * (vellus ? uHairAlpha.x : 1.0);
  // alpha taper over the last mm of an uncut tip (palette hairTip note); a cut end stays blunt and opaque
  a *= mix(uHairAlpha.y, 1.0, smoothstep(0.0, uSdpTipFade, vSdpHair.w));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export const HAIR_DEPTH_FRAG = /* glsl */ `
#include <common>
#include <packing>
uniform vec4 uSdpMicro;
varying vec3 vSdpWorld;
varying vec4 vSdpHair;
varying float vSdpKind;
varying float vSdpCoverage;
void main() {
${HAIR_CLIP}
  if (vSdpHair.x < 0.0) discard;
  gl_FragColor = packDepthToRGBA(gl_FragCoord.z);
}
`

// ---------------------------------------------------------------------------------------------
// Follicle structures (MeshStandardMaterial + onBeforeCompile)

/** Vertex declarations; `declareLineCenter` false when minCoverageLine (core/lod.js) already declares aLineCenter. */
export const followerVsDecl = (declareLineCenter) => /* glsl */ `
${PILO_POSE_GLSL}
const float SDP_APM_THICKEN = ${glf(APM_THICKEN)};
const float SDP_PUS_DISTEND = ${glf(PUS_DISTEND)};
attribute vec4 aSdp;      // follicle index, rigid weight (1 moves with the follicle, 0 only lifted), flag, halo weight
attribute vec3 aColorHE;  // H&E teaching colour of the same vertex
${declareLineCenter ? 'attribute vec3 aLineCenter;' : ''}
varying vec3 vSdpHE;
varying float vSdpHalo;
`

export const FOLLICLE_VS_NORMAL = /* glsl */ `
#include <beginnormal_vertex>
int sdpI = int(aSdp.x + 0.5);
float sdpTurn = aSdp.y * sdp_flex(aLineCenter, sdpI, 0.0);
objectNormal = sdp_poseDir(objectNormal, sdpI, sdpTurn);
`

/** begin_vertex replacement: pose about the orifice, per-follicle contents, hide removed units. After this block
 * `aLineCenter` names the POSED centreline point (so core minCoverageLine widens about the right centre). */
export const FOLLICLE_VS_BEGIN = /* glsl */ `
#include <begin_vertex>
vec3 sdpCtr = aLineCenter;
{
  vec4 sdpC = uSdpFolC[sdpI];
  float sdpScale = 1.0;
  float sdpFlag = aSdp.z;
  if (sdpFlag > 0.5 && sdpFlag < 1.5) sdpScale = 1.0 + SDP_APM_THICKEN * clamp(uSdpFolA[sdpI].w / SDP_THETA_MAX, 0.0, 1.0);
  else if (sdpFlag > 1.5 && sdpFlag < 2.5) sdpScale = sdpC.y;
  else if (sdpFlag > 2.5) sdpScale = sdpC.x > 0.001 ? 1.0 + SDP_PUS_DISTEND * sdpC.x : 0.0;
  if (uSdpFolB[sdpI].w < 0.5) sdpScale = 0.0;
  vSdpHE = aColorHE;
  vSdpHalo = aSdp.w * sdpC.z;
  if (sdpFlag > 0.5 && sdpFlag < 1.5) {
    // arrector pili: blend the fully posed point with the rest point (insertion held in place: the papule's dimple)
    // (aSdp.w = lambda: the insertion rises lambda x the papule there; the rest is the dimple, arrector.js)
    vec3 sdpRest = sdp_restLive(aLineCenter, sdpI, 0.0);
    sdpCtr = mix(sdpRest + vec3(0.0, 0.0, sdp_lift(sdpI, sdpRest, 0.0) * aSdp.w), sdp_posePoint(aLineCenter, sdpI, 1.0, 0.0), aSdp.y);
    vSdpHalo = 0.0;
  } else {
    sdpCtr = sdp_posePoint(aLineCenter, sdpI, aSdp.y, 0.0);
  }
  transformed = sdpCtr + sdp_poseDir(transformed - aLineCenter, sdpI, sdpTurn) * sdpScale;
  if (sdpScale <= 0.0) transformed = sdpCtr;
}
#define aLineCenter sdpCtr
`

export const FOLLICLE_FS_DECL = /* glsl */ `
uniform float uSdpHE;
uniform vec3 uSdpErythema;
varying vec3 vSdpHE;
varying float vSdpHalo;
`

export const FOLLICLE_FS_COLOR = /* glsl */ `
#if NUM_CLIPPING_PLANES > 0
// (LM) a follicle mesh cut by a section plane stops 0.6 um + 1.5 px behind it: the sheath, club and germ surfaces met
// the opaque face at its own depth and z-fought through it as dotted lines along the sac edges (tour stop 5). The face
// draws the exact section of the same structures (capsules), so nothing is lost.
{
  float sdpPx = max(length(dFdx(vClipPosition)), length(dFdy(vClipPosition)));
  for (int i = 0; i < UNION_CLIPPING_PLANES; i++) {
    if (dot(vClipPosition, clippingPlanes[i].xyz) > clippingPlanes[i].w - (0.0006 + 1.5 * sdpPx)) discard;
  }
}
#endif
#include <color_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, vSdpHE, uSdpHE);
diffuseColor.rgb = mix(diffuseColor.rgb, uSdpErythema, clamp(vSdpHalo, 0.0, 1.0) * 0.45 * (1.0 - uSdpHE));
`

// ---------------------------------------------------------------------------------------------
// Pustule lens (subcorneal pus under the stratum corneum roof, §4.2.4 / SPEC-ERRATA WP7-4): the "extra stratum
// corneum" part of the zone elevation is pus. Its top follows zTop minus the SC, its floor the SC base (sd_layers).

export const LENS_VS_DECL = /* glsl */ `
${PILO_POSE_GLSL}
attribute vec4 aSdpLens; // follicle index, rho (0..1), phi, sheet (0 floor, 1 roof)
uniform float uSdpLensR;
`

export const LENS_VS_BEGIN = /* glsl */ `
#include <begin_vertex>
{
  int li = int(aSdpLens.x + 0.5);
  float pus = uSdpFolC[li].x * uSdpFolB[li].w;
  if (pus <= 0.001) {
    transformed = vec3(uSdpFolA[li].xy, -1000.0);
  } else {
    vec2 xy = uSdpFolA[li].xy + vec2(cos(aSdpLens.z), sin(aSdpLens.z)) * aSdpLens.y * uSdpLensR;
    ZoneF f = sd_sampleZones(xy);
    LayerStack st = sd_layers(xy, f);
    float roof = st.zTop - ZF_SC_THICKNESS_UM(f) * 0.001;
    float floorZ = st.scBot;
    roof = max(roof, floorZ);
    roof = mix(roof, floorZ, smoothstep(0.7, 1.0, aSdpLens.y));
    transformed = vec3(xy, aSdpLens.w > 0.5 ? roof : floorZ);
  }
}
`
