// src/micro/zonetex.js — WP4. A small per-zone texture (`uSdmZoneTex`, RGBA32F, MICRO_TEXELS x 5) carrying the
// TissueFields leaves WP4's own shaders read per cell but that have no slot in core/pack.js PACK (SPEC-ERRATA WP4-2).
// Zone weights are taken from the core masks (sd_zoneWeight on uStateTex), so the blend is exactly the one
// sd_sampleZones uses. Written only by WP4 (index.js) on state:changed.

import { DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { getPath } from '../core/fields.js'
import { MAX_ZONES } from '../core/contract.js'
import { META_TEXEL } from '../core/pack.js'

/** [path, texel, channel] — numeric leaves only (lerped). */
export const MICRO_PACK = Object.freeze([
  ['epi.melanocytes', 0, 0], ['epi.langerhans', 0, 1], ['epi.mitosis', 0, 2], ['epi.lymphoExo', 0, 3],
  ['dermis.infiltrate.lymph', 1, 0], ['dermis.infiltrate.neut', 1, 1], ['dermis.infiltrate.eos', 1, 2], ['dermis.infiltrate.macro', 1, 3],
  ['dermis.infiltrate.melanophage', 2, 0], ['microbes.sEpi', 2, 1], ['epi.transfer', 2, 2], ['epi.dendricity', 2, 3],
  ['dermis.mastDegran', 3, 0], ['dermis.fibroActivity', 3, 1], ['sc.desmoRetention', 3, 2], ['follicle.pustule', 3, 3],
  ['dermis.elastic', 4, 0], ['dermis.mmp', 4, 1], ['wound.myofib', 4, 2], ['wound.angiogenesis', 4, 3],
  ['vessels.angiogenesis', 5, 0], ['epi.pp64', 5, 1], ['sc.compaction', 5, 2], ['epi.transitDays', 5, 3],
  // '@props.*': a scenario prop (same value in every zone row): melanocyte CPD incl. the "dark" CPDs made for hours
  // after UV (care-sun-unprotected, QC SC-05); -1 = not set (melanocyte nuclei follow epi.cpd)
  ['@props.melanocyteCpd', 6, 0],
].map((r) => Object.freeze(r)))
export const MICRO_TEXELS = 7
export const MICRO_FLOATS = MICRO_TEXELS * 4

const MACRO = (path) => 'SDM_' + path.replace('@', '').replace(/\./g, '_').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()
export const MICRO_MACROS = Object.freeze(Object.fromEntries(MICRO_PACK.map(([p]) => [p, MACRO(p)])))

/** Pack the zones' micro leaves (row z = zone z; inactive rows zero). */
export function packMicro(state, out = new Float32Array(MICRO_FLOATS * MAX_ZONES)) {
  out.fill(0)
  state.zones.slice(0, MAX_ZONES).forEach((z, r) => {
    for (const [path, t, c] of MICRO_PACK) {
      const v = path.startsWith('@props.') ? state.props?.[path.slice(7)] ?? -1 : getPath(z.fields, path)
      out[r * MICRO_FLOATS + t * 4 + c] = Number(v) || 0
    }
  })
  return out
}

export function createMicroTex() {
  const data = new Float32Array(MICRO_FLOATS * MAX_ZONES)
  const tex = new DataTexture(data, MICRO_TEXELS, MAX_ZONES, RGBAFormat, FloatType)
  tex.magFilter = NearestFilter
  tex.minFilter = NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return { tex, data }
}

const CH = 'xyzw'
/** GLSL: struct SdmMicro { vec4 v[MICRO_TEXELS]; }, accessors, and `SdmMicro sdm_micro(vec2 xy)` (lerped like
 * sd_sampleZones). Requires `uniform highp sampler2D uSdmZoneTex;` (declared by the WP4 material chunks). */
export const MICRO_GLSL = /* glsl */ `
struct SdmMicro { vec4 v[${MICRO_TEXELS}]; };
${MICRO_PACK.map(([p, t, c]) => `#define ${MACRO(p)}(m) m.v[${t}].${CH[c]}`).join('\n')}
SdmMicro sdm_micro(vec2 xy) {
  SdmMicro m;
  for (int t = 0; t < ${MICRO_TEXELS}; t++) m.v[t] = texelFetch(uSdmZoneTex, ivec2(t, 0), 0);
  for (int z = 1; z < 5; z++) {
    if (texelFetch(uStateTex, ivec2(${META_TEXEL}, z), 0).z < 0.5) continue;
    float elev;
    float w = sd_zoneWeight(z, xy, elev);
    if (w <= 0.0) continue;
    for (int t = 0; t < ${MICRO_TEXELS}; t++) m.v[t] += (texelFetch(uSdmZoneTex, ivec2(t, z), 0) - m.v[t]) * w;
  }
  return m;
}
`
