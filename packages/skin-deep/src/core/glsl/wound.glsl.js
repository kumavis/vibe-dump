// src/core/glsl/wound.glsl.js — WOUND_GLSL: GLSL twin of core/wound.js
// (`float sd_woundCavity(vec3 p, ZoneF fPath)`, `int sd_woundFill(vec3 p, ZoneF f)`). fPath = fields at the
// closest point on the wound path: `sd_woundPathFields(p.xy)`.

import { WOUND_FILL, WOUND_PROFILE_NAMES, WOUND_KIND_NAMES } from '../contract.js'
import { ROW5 } from '../pack.js'
import { EPITHELIUM_SHEET_MM, MIN_CAVITY_MM, EPI_BRIDGE_HALF_MM, SCAR_COLLAGEN } from '../wound.js'
import { glf } from './hash.glsl.js'

const F = WOUND_FILL

export const WOUND_GLSL = /* glsl */ `
// ---- skin-deep wound (core/glsl/wound.glsl.js) ----
#define SD_FILL_NONE ${F.NONE}
#define SD_FILL_CAVITY ${F.CAVITY}
#define SD_FILL_GRANULATION ${F.GRANULATION}
#define SD_FILL_CLOT ${F.CLOT}
#define SD_FILL_CRUST ${F.CRUST}
#define SD_FILL_DESICCATED ${F.DESICCATED}
#define SD_FILL_EPITHELIUM ${F.EPITHELIUM}
#define SD_FILL_SCAR ${F.SCAR}
#define SD_EPI_SHEET_MM ${glf(EPITHELIUM_SHEET_MM)}
#define SD_MIN_CAVITY_MM ${glf(MIN_CAVITY_MM)}
#define SD_EPI_BRIDGE_HALF_MM ${glf(EPI_BRIDGE_HALF_MM)}

struct SdWound { vec2 a; vec2 b; float depth; float width; float gape; int profile; bool present; bool cut; bool deepCut; };

SdWound sd_wound() {
  SdWound w;
  vec4 ta = texelFetch(uStateTex, ivec2(${ROW5.WOUND_A}, 5), 0);
  vec4 tb = texelFetch(uStateTex, ivec2(${ROW5.WOUND_B}, 5), 0);
  vec4 tc = texelFetch(uStateTex, ivec2(${ROW5.WOUND_C}, 5), 0);
  w.a = ta.xy;
  w.b = ta.zw;
  w.depth = tb.x;
  w.width = tb.y;
  w.gape = tb.z;
  w.profile = int(tb.w + 0.5);
  w.present = tc.y > 0.5;
  w.deepCut = int(tc.x + 0.5) == ${WOUND_KIND_NAMES.indexOf('laceration')};
  w.cut = w.deepCut || int(tc.x + 0.5) == ${WOUND_KIND_NAMES.indexOf('incision')};
  return w;
}

// Same corrected parabolas as wallWave. No device-dependent trig.
vec3 sd_wallWave(vec3 phase) {
  vec3 t = 2.0 * fract(phase * 0.15915494309 + 0.5) - 1.0;
  vec3 b = 4.0 * t * (1.0 - abs(t));
  return b * (0.775 + 0.225 * abs(b));
}
// Longitudinal station, side and local half-width multiplier (wound.js wallSite).
vec3 sd_wallSite(SdWound w, vec2 xy) {
  if (!w.cut) return vec3(0.0, 0.0, 1.0);
  vec2 d = w.b - w.a;
  float a = dot(xy - w.a, d) / max(length(d), 1e-6);
  float side = sign(dot(xy - w.a, vec2(-d.y, d.x)));
  vec2 waves = sd_wallWave(vec3(3.1, 11.7, 0.0) * a).xy;
  return vec3(a, side, 1.0 + side * dot(vec2(0.036, 0.014), waves));
}
// Fractional radius in the reference profile and its first derivative.
vec2 sd_radial(float q, vec3 site) {
  vec3 k = vec3(0.36, 0.055, 0.012) * sd_wallWave(site.x * vec3(2.1, 3.7, 8.9) + site.y * vec3(1.75, 2.9, 2.4) - vec3(0.85, 0.0, 0.0));
  vec2 freq = vec2(1.0, 3.0);
  vec2 t = 2.0 * fract(freq * q + 0.5) - 1.0;
  vec2 b = 4.0 * t * (1.0 - abs(t));
  vec2 wave = b * (0.775 + 0.225 * abs(b));
  vec2 slope = 8.0 * freq * (1.0 - 2.0 * abs(t)) * (0.775 + 0.45 * abs(b));
  return vec2(q + dot(k, vec3(q * (1.0 - q), wave)),
              1.0 + dot(k, vec3(1.0 - 2.0 * q, slope)));
}
float sd_profileU(SdWound w, vec3 site, float u, float hw0) {
  float local = u / site.z;
  return w.cut && local < hw0 ? hw0 * sd_radial(local / hw0, site).x : local;
}

// closest point on the path: (cx, cy, u = lateral distance)
vec3 sd_woundClosest(vec2 xy, SdWound w) {
  vec2 d = w.b - w.a;
  float l2 = dot(d, d);
  float t = l2 > 0.0 ? clamp(dot(xy - w.a, d) / l2, 0.0, 1.0) : 0.0;
  vec2 c = w.a + t * d;
  return vec3(c, length(xy - c));
}
ZoneF sd_woundPathFields(vec2 xy) {
  SdWound w = sd_wound();
  return sd_sampleZones(sd_woundClosest(xy, w).xy);
}

float sd_profileShape(int profile, float s) {
  float c = clamp(s, 0.0, 1.0);
  if (profile == ${WOUND_PROFILE_NAMES.indexOf('V')}) return 1.0 - c;
  if (profile == ${WOUND_PROFILE_NAMES.indexOf('U')}) return sqrt(max(0.0, 1.0 - c * c));
  return 1.0;
}
// open cavity depth at the path (wound.js cavityDepth, LR-2): regeneration raises the floor
float sd_cavityDepth(SdWound w, ZoneF fPath) { return w.depth * (1.0 - clamp(ZF_WOUND_REGEN(fPath), 0.0, 1.0)); }
float sd_woundHalfW(SdWound w, ZoneF fPath, float d) {
  float gape = ZF_WOUND_GAPE(fPath) * w.gape;
  float depth = sd_cavityDepth(w, fPath);
  if (!(depth > SD_MIN_CAVITY_MM)) return 0.0;
  return 0.5 * (w.width + gape) * (1.0 - ZF_WOUND_CONTRACTION(fPath)) * (w.deepCut ? sqrt(sqrt(clamp(1.0 - d / depth, 0.0, 1.0))) : sd_profileShape(w.profile, d / depth));
}
float sd_woundFloorDepth(SdWound w, ZoneF fPath, float u) {
  float hw0 = sd_woundHalfW(w, fPath, 0.0);
  if (!(u < hw0)) return -1.0;
  float depth = sd_cavityDepth(w, fPath);
  float q = u / hw0;
  if (w.deepCut) return depth * (1.0 - q * q * q * q);
  if (w.profile == ${WOUND_PROFILE_NAMES.indexOf('V')}) return depth * (1.0 - q);
  if (w.profile == ${WOUND_PROFILE_NAMES.indexOf('U')}) return depth * sqrt(max(0.0, 1.0 - q * q));
  return depth;
}

// signed distance given the local zTop (wound.js woundCavityTop); < 0 inside the open cavity
float sd_woundCavityTop(vec3 p, float zTop, ZoneF fPath) {
  SdWound w = sd_wound();
  if (!w.present) return 1e9;
  float u = sd_woundClosest(p.xy, w).z;
  float d = zTop - p.z;
  float depth = sd_cavityDepth(w, fPath);
  if (!(depth > SD_MIN_CAVITY_MM)) return max(max(u, -d), d);
  float hw = sd_woundHalfW(w, fPath, clamp(d, 0.0, depth));
  float refU = sd_profileU(w, sd_wallSite(w, p.xy), u, sd_woundHalfW(w, fPath, 0.0));
  return max(max(refU - hw, -d), d - depth);
}
float sd_woundCavity(vec3 p, ZoneF fPath) {
  SdWound w = sd_wound();
  if (!w.present) return 1e9;
  LayerStack s = sd_layers(p.xy, sd_sampleZones(p.xy));
  return sd_woundCavityTop(p, s.zTop, fPath);
}

bool sd_epithelialCover(vec2 xy, float u, float hw0, SdWound w, ZoneF f) {
  if (u >= hw0 * (1.0 - ZF_WOUND_REEPI(f))) return true;
  float r = ZF_WOUND_ISLAND_MM(f);
  if (r > 0.0) {
    for (int i = 0; i < 138; i++) {
      vec2 q = i < 30 ? texelFetch(uLayoutTex, ivec2(i, 0), 0).xy : texelFetch(uLayoutTex, ivec2(i - 30, 1), 0).xy;
      vec2 dq = q - xy;
      if (dot(dq, dq) >= r * r) continue;
      if (sd_woundClosest(q, w).z < hw0 * sd_wallSite(w, q).z) return true;
    }
  }
  return false;
}

// scar fill class (wound.js woundIsScar, QC CUT-01): maturity >= 0.5, or a granulation-filled bed with collagen >= 0.6
bool sd_woundIsScar(ZoneF f) {
  return ZF_WOUND_COLLAGEN(f) > 0.0 && (ZF_WOUND_MATURITY(f) >= 0.5 || (ZF_WOUND_COLLAGEN(f) >= ${glf(SCAR_COLLAGEN)} && ZF_WOUND_GRANULATION(f) >= 0.999));
}

// top of the epithelial sheet (wound.js epitheliumTop, INT-open a): scar at zTop; dry under the desiccated layer;
// apposed (hw0 <= SD_EPI_BRIDGE_HALF_MM) at the surface under the crust; open moist on the bed, never above zTop (CUT-04)
float sd_woundEpiTop(bool scar, bool dry, bool bridged, float zTop, float bedZ, float crustBotZ, float loss) {
  if (scar) return zTop;
  if (dry) return bedZ - loss;
  if (bridged) return crustBotZ;
  return min(zTop, bedZ + SD_EPI_SHEET_MM);
}

// Leading edge of an apposed wound (wound.js epithelialThickness).
float sd_epiThickness(bool bridged, float u, float hw0, ZoneF f) {
  float front = hw0 * (1.0 - ZF_WOUND_REEPI(f));
  float edge = min(1.0, front / 0.01) * (1.0 - smoothstep(0.0, 0.026, u - front));
  return SD_EPI_SHEET_MM * (bridged ? 1.0 - 0.8 * edge : 1.0);
}

// fill class at p (wound.js woundFillAt); f = fields at p.xy
int sd_woundFill(vec3 p, ZoneF f) {
  SdWound w = sd_wound();
  if (!w.present) return SD_FILL_NONE;
  vec3 cl = sd_woundClosest(p.xy, w);
  ZoneF fPath = sd_sampleZones(cl.xy);
  float u = cl.z;
  float hw0 = sd_woundHalfW(w, fPath, 0.0);
  vec3 site = sd_wallSite(w, p.xy);
  float dF = sd_woundFloorDepth(w, fPath, sd_profileU(w, site, u, hw0));
  if (dF < 0.0) return SD_FILL_NONE;
  LayerStack s = sd_layers(p.xy, f);
  float zTop = s.zTop;
  float floorZ = zTop - dF;
  float granTopZ = zTop - (1.0 - ZF_WOUND_GRANULATION(f)) * sd_cavityDepth(w, fPath);
  bool scar = sd_woundIsScar(f);
  bool bridged = hw0 <= SD_EPI_BRIDGE_HALF_MM; // apposed: seam clot to the surface, epithelium bridges it (INT-open a)
  float bedZ = scar ? zTop : max(floorZ, min(zTop, granTopZ));
  float clotTopZ = bedZ + (zTop - bedZ) * ZF_WOUND_CLOT(f) * (bridged ? 1.0 : 1.0 - 0.5 * ZF_WOUND_RETRACT(f));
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
`
