// src/core/glsl/zones.glsl.js — ZONES_GLSL: generated ZoneF accessors (from core/pack.js PACK) and the GLSL twin
// of core/zones.js `sampleZonesPacked` (`ZoneF sd_sampleZones(vec2 xy)`), plus `float sd_follicleBumps(vec2)`
// (twin of core/bumps.js; defined here so sd_layers can call it, include order §5.1).

import { ZONEF_GLSL, MASK_TEXEL, META_TEXEL, ROW5, ZONEF_SLOTS, ZONEF_ENUM, ZONEF_ELEV, slotTexel } from '../pack.js'
import { ZONE_MASK } from '../contract.js'
import { PAPULE_RADIUS_MM, PAPULE_HEIGHT_UM } from '../bumps.js'
import { glf } from './hash.glsl.js'

export { ZONEF_GLSL }

const vec4Of = (mask, slot) => `vec4(${[0, 1, 2, 3].map((k) => (mask[slot * 4 + k] ? '1.0' : '0.0')).join(', ')})`
const anyOf = (mask, slot) => [0, 1, 2, 3].some((k) => mask[slot * 4 + k])
const ZERO_INIT = Array.from({ length: ZONEF_SLOTS }, (_, k) => `  f.v[${k}] = sd_stateTexel(0, ${slotTexel(k)});`).join('\n')
const ZONE_BLEND = Array.from({ length: ZONEF_SLOTS }, (_, k) => {
  const lines = [`    v = sd_stateTexel(z, ${slotTexel(k)});`]
  if (anyOf(ZONEF_ELEV, k)) lines.push(`    v *= mix(vec4(1.0), vec4(elev), ${vec4Of(ZONEF_ELEV, k)});`)
  if (anyOf(ZONEF_ENUM, k)) lines.push(`    f.v[${k}] = mix(f.v[${k}] + (v - f.v[${k}]) * w, w > 0.5 ? v : f.v[${k}], ${vec4Of(ZONEF_ENUM, k)});`)
  else lines.push(`    f.v[${k}] = f.v[${k}] + (v - f.v[${k}]) * w;`)
  return lines.join('\n')
}).join('\n')

export const ZONES_GLSL = /* glsl */ `
// ---- skin-deep zones (core/glsl/zones.glsl.js) ----
${ZONEF_GLSL}
vec4 sd_stateTexel(int row, int texel) { return texelFetch(uStateTex, ivec2(texel, row), 0); }

float sd_segDist(vec2 p, vec2 a, vec2 b) {
  vec2 d = b - a;
  float l2 = dot(d, d);
  float t = l2 > 0.0 ? clamp(dot(p - a, d) / l2, 0.0, 1.0) : 0.0;
  return length(a + t * d - p);
}

// feathered weight of zone row z at xy; elev = 'dome' profile factor (sd_dome), else 1 (zones.js evalMask)
float sd_zoneWeight(int z, vec2 xy, out float elev) {
  vec4 meta = sd_stateTexel(z, ${META_TEXEL});
  vec4 m0 = sd_stateTexel(z, ${MASK_TEXEL});
  vec4 m1 = sd_stateTexel(z, ${MASK_TEXEL + 1});
  int kind = int(m0.x + 0.5);
  float dIn = 1e9;
  float rho = -1.0;
  if (kind == ${ZONE_MASK.half}) {
    float c = m0.y > 0.5 ? xy.y : xy.x;
    dIn = m0.z < 0.0 ? m0.w - c : c - m0.w;
  } else if (kind == ${ZONE_MASK.disc}) {
    float d = length(xy - m0.yz);
    dIn = m0.w - d;
    rho = d / m0.w;
  } else if (kind == ${ZONE_MASK.ring}) {
    float d = abs(length(xy - m0.yz) - m0.w);
    dIn = 0.5 * m1.x - d;
    rho = d / (0.5 * m1.x);
  } else if (kind == ${ZONE_MASK.band}) {
    float d = sd_segDist(xy, m0.yz, vec2(m0.w, m1.x));
    dIn = 0.5 * m1.y - d;
    rho = d / (0.5 * m1.y);
  } else if (kind == ${ZONE_MASK.blob}) {
    vec2 dv = xy - m0.yz;
    float d = length(dv);
    float rr = m0.w * (1.0 + m1.x * sd_blobNoise(dv, uint(m1.y + 0.5)));
    dIn = rr - d;
    rho = d / rr;
  } else if (kind == ${ZONE_MASK.follicles}) {
    uint lo = uint(m0.y + 0.5);
    uint hi = uint(m0.z + 0.5);
    float best = 1e9;
    for (int i = 0; i < 30; i++) {
      uint bit = i < 15 ? (lo >> uint(i)) & 1u : (hi >> uint(i - 15)) & 1u;
      if (bit == 0u) continue;
      best = min(best, length(xy - texelFetch(uLayoutTex, ivec2(i, 0), 0).xy));
    }
    dIn = m0.w - best;
    rho = best / m0.w;
  } else if (kind == ${ZONE_MASK.woundBand}) {
    vec4 wa = sd_stateTexel(5, ${ROW5.WOUND_A});
    vec4 wb = sd_stateTexel(5, ${ROW5.WOUND_B});
    vec4 wc = sd_stateTexel(5, ${ROW5.WOUND_C});
    if (wc.y < 0.5) {
      dIn = -1e9;
    } else {
      float hw = 0.5 * wb.y + m0.y; // static half width 0.5 * widthMm + extraMm
      float d = sd_segDist(xy, wa.xy, wa.zw);
      dIn = hw - d;
      rho = d / hw;
    }
  }
  float w = kind == ${ZONE_MASK.all} ? 1.0 : (meta.x > 0.0 ? smoothstep(-0.5 * meta.x, 0.5 * meta.x, dIn) : step(0.0, dIn));
  elev = 1.0;
  if (int(meta.y + 0.5) == 1 && rho >= 0.0) elev = sd_dome(rho);
  return w;
}

// TissueFields at xy: Z0, then each active zone lerped in authored order; enum slots switch at w > 0.5 (§5.5).
// The slot loop is unrolled at generation time (constant slot indices, no per-slot table lookups; slots without an
// enum / elevation channel skip those no-op mixes, which were exact identities): under SwiftShader the dynamically
// indexed ZoneF array kept every slot in memory, and per-fragment zone sampling dominates zoned views (INT-open b).
ZoneF sd_sampleZones(vec2 xy) {
  ZoneF f;
${ZERO_INIT}
  for (int z = 1; z < 5; z++) {
    if (sd_stateTexel(z, ${META_TEXEL}).z < 0.5) continue;
    float elev;
    float w = sd_zoneWeight(z, xy, elev);
    if (w <= 0.0) continue;
    vec4 v;
${ZONE_BLEND}
  }
  return f;
}

// goosebump papules around follicle orifices (core/bumps.js): per-follicle amplitude from uStateTex row 5
float sd_follicleBumps(vec2 xy) {
  const float R = ${glf(PAPULE_RADIUS_MM)};
  const float H = ${glf(PAPULE_HEIGHT_UM)};
  float h = 0.0;
  for (int i = 0; i < 30; i++) {
    float a = sd_stateTexel(5, ${ROW5.FOLLICLE_BUMP} + i / 4)[i - 4 * (i / 4)];
    if (a <= 0.0) continue;
    vec2 d = xy - texelFetch(uLayoutTex, ivec2(i, 0), 0).xy;
    float d2 = dot(d, d);
    if (d2 >= R * R) continue;
    h = max(h, a * H * sd_dome(sqrt(d2) / R));
  }
  return h;
}
`
