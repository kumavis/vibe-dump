// src/core/pack.js — the PACK table (SPEC §5.4 "State packing"): single source for the JS packer and the
// generated GLSL ZoneF accessors. Hand-written GLSL offsets are a QC failure; everything below is generated.
//
// uStateTex: RGBA32F, STATE_TEX_W (28) x 6 texels, NEAREST, read with texelFetch.
//   rows 0-4: zones Z0..Z4. Texels 0-19 field slots v0..v19, 20-21 mask (m0, m1), 22 (feather, profileIndex,
//   active, 0), 23 field slot v20 (SPEC-ERRATA WP1a-1: surface.film.pooling, wound.gape, wound.crustUm,
//   follicle.halo, which the GLSL layer/wound twins and the surface shader need and the v1.0 table left out),
//   24-26 field slots v21-v23 (SPEC-ERRATA RV-2: dermal share of the elevation '@elevDermUm'; RV-9: the leaves
//   that §5.6 / §5.7 / §6.9 say GPU shaders read per fragment or per cell but the v1.0 table left out).
//   27 field slot v24 (LEAD RESOLUTIONS LR-1 '@elevBlisterUm', the subepidermal-blister share of the elevation;
//   LR-2 wound.regen; neutrophil and eosinophil fractions).
//   The texture is therefore 28 x 6 (STATE_TEX_W); consumers never hard-code the width or the slot count.
//   row 5: 0-7 pigment spots (cx, cy, r, kindIndex + amount * 0.5); 8 wound (ax, ay, bx, by); 9 wound (depthMm,
//   widthMm, gapeMm, profileIndex); 10 wound (kindIndex, present, 0, 0); 11 reserved; 12 settings
//   (hypodermisMm, paletteIndex, glass, showRare); 13 microtome (axisIndex, pos, enabled, 0);
//   14-21 per-follicle goosebump amplitude (follicle i -> texel 14 + (i >> 2), channel i & 3; SPEC-ERRATA
//   WP1a-2); 22 reserved, 23-27 per-zone lymphocytes, macrophages, melanophages.
// uLayoutTex: row 0 follicle orifices, row 1 eccrine pores, row 2 follicle axes.
// Rows 3 onward store the deep interface displacements in specimen coordinates.

import { ENUMS, ZONE_MASK, ZONE_PROFILE_NAMES, WOUND_KIND_NAMES, WOUND_PROFILE_NAMES, PALETTE_NAMES, MICROTOME_AXIS_NAMES, MAX_ZONES } from './contract.js'
import { getPath } from './fields.js'
import { GRID, deepRelief } from './deep-relief.js'

export const STATE_TEX_W = 28
export const STATE_TEX_H = 6
export const STATE_TEX_FLOATS = STATE_TEX_W * STATE_TEX_H * 4
export const ZONEF_SLOTS = 25 // v0..v19, v20..v24 at texels 23..27
export const ZONEF_FLOATS = ZONEF_SLOTS * 4
export const MASK_TEXEL = 20
export const META_TEXEL = 22
export const SPOTS_MAX = 8
export const ROW5 = Object.freeze({ SPOTS: 0, WOUND_A: 8, WOUND_B: 9, WOUND_C: 10, SETTINGS: 12, MICROTOME: 13, FOLLICLE_BUMP: 14, INFILTRATE: 23 })
export const LAYOUT_TEX_W = GRID
export const LAYOUT_TEX_H = 3 + GRID

/** Texel index of a ZoneF slot (v0..v19 -> 0..19, v20..v24 -> 23..27). */
export const slotTexel = (slot) => (slot < 20 ? slot : slot + 3)
export const texelSlot = (texel) => (texel < 20 ? texel : texel >= 23 && texel < STATE_TEX_W ? texel - 3 : -1)

/** [path, texel, channel, kind]; kind: 'num' | 'enum' (index into contract ENUMS) | 'elev' (multiplied by the
 * zone's elevation profile before the lerp) | 'derived' (computed from other fields). Paths starting with '@'
 * are computed by DERIVED_PACK (an '@' path may also be 'elev'). */
export const PACK = Object.freeze([
  ['sc.thicknessUm', 0, 0, 'num'], ['epi.viableUm', 0, 1, 'num'], ['dej.halfAmpUm', 0, 2, 'num'], ['dej.regularity', 0, 3, 'num'],
  ['dej.flatten', 1, 0, 'num'], ['epi.granularLayers', 1, 1, 'num'], ['sc.parakeratosis', 1, 2, 'num'], ['epi.spongiosis', 1, 3, 'num'],
  ['dermis.papillaryUm', 2, 0, 'num'], ['dermis.reticularMm', 2, 1, 'num'], ['dermis.edema', 2, 2, 'num'], ['dermis.elastosis', 2, 3, 'num'],
  ['dermis.grenzUm', 3, 0, 'num'], ['dermis.collagen', 3, 1, 'num'], ['dermis.scar', 3, 2, 'num'], ['wound.granulation', 3, 3, 'num'],
  ['vessels.lumen', 4, 0, 'num'], ['vessels.loopHeight', 4, 1, 'num'], ['vessels.tortuosity', 4, 2, 'num'], ['surface.erythema', 4, 3, 'num'],
  ['surface.extraElevUm', 5, 0, 'elev'], ['surface.scale', 5, 1, 'num'], ['surface.crustUm', 5, 2, 'num'], ['@filmUm', 5, 3, 'derived'],
  ['surface.pigment.amount', 6, 0, 'num'], ['surface.pigment.kind', 6, 1, 'enum'], ['epi.atypia', 6, 2, 'num'], ['epi.bm', 6, 3, 'num'],
  ['tumour.depthMm', 7, 0, 'num'], ['tumour.kind', 7, 1, 'enum'], ['@infiltrateSum', 7, 2, 'derived'], ['microbes.hyphae', 7, 3, 'num'],
  ['wound.clot', 8, 0, 'num'], ['wound.crust', 8, 1, 'num'], ['wound.reepi', 8, 2, 'num'], ['wound.collagen', 8, 3, 'num'],
  ['wound.maturity', 9, 0, 'num'], ['wound.infection', 9, 1, 'num'], ['wound.bleed', 9, 2, 'num'], ['wound.depthLossUm', 9, 3, 'num'],
  ['epi.melanin', 10, 0, 'num'], ['epi.ipd', 10, 1, 'num'], ['surface.pallor', 10, 2, 'num'], ['surface.gloss', 10, 3, 'num'],
  ['vessels.plexusDilation', 11, 0, 'num'], ['vessels.perfusion', 11, 1, 'num'], ['vessels.telangiectasia', 11, 2, 'num'], ['vessels.auspitz', 11, 3, 'num'],
  ['epi.microvesiclesPerMm2', 12, 0, 'num'], ['epi.microvesicleUm', 12, 1, 'num'], ['epi.neutroSC', 12, 2, 'num'], ['epi.kogoj', 12, 3, 'num'],
  ['epi.sunburnPerMm', 13, 0, 'num'], ['epi.cpd', 13, 1, 'num'], ['sc.flakes', 13, 2, 'num'], ['surface.fissures', 13, 3, 'num'],
  ['tumour.radiusMm', 14, 0, 'num'], ['tumour.nests', 14, 1, 'num'], ['tumour.pagetoid', 14, 2, 'num'], ['tumour.pearls', 14, 3, 'num'],
  ['wound.contraction', 15, 0, 'num'], ['wound.retract', 15, 1, 'num'], ['wound.plane', 15, 2, 'enum'], ['wound.islandMm', 15, 3, 'num'],
  ['microbes.spores', 16, 0, 'num'], ['microbes.sAureus', 16, 1, 'num'], ['surface.vesiclesPerCm2', 16, 2, 'num'], ['surface.vesicleMm', 16, 3, 'num'],
  ['tumour.ulcer', 17, 0, 'num'], ['tumour.maturation', 17, 1, 'num'], ['tumour.exoUm', 17, 2, 'num'], ['tumour.mitoses', 17, 3, 'num'],
  ['surface.scaleKind', 18, 0, 'enum'], ['surface.crustKind', 18, 1, 'enum'], ['surface.film.kind', 18, 2, 'enum'], ['surface.film.spf', 18, 3, 'num'],
  ['wound.typeIII', 19, 0, 'num'], ['wound.myofib', 19, 1, 'num'], ['dermis.verticalStreaks', 19, 2, 'num'], ['hair.present', 19, 3, 'num'],
  ['surface.film.pooling', 23, 0, 'num'], ['wound.gape', 23, 1, 'num'], ['wound.crustUm', 23, 2, 'num'], ['follicle.halo', 23, 3, 'num'],
  ['@elevDermUm', 24, 0, 'elev'], ['sc.swelling', 24, 1, 'num'], ['sc.edgeCurl', 24, 2, 'num'], ['surface.film.wet', 24, 3, 'num'],
  ['sc.layers', 25, 0, 'num'], ['sc.lipidIntegrity', 25, 1, 'num'], ['sc.nmf', 25, 2, 'num'], ['surface.reliefDepth', 25, 3, 'num'],
  ['vessels.leak', 26, 0, 'num'], ['dermis.collagenIII', 26, 1, 'num'], ['dermis.fibroCollapse', 26, 2, 'num'], ['surface.pigment.mottling', 26, 3, 'num'],
  ['@elevBlisterUm', 27, 0, 'elev'], ['wound.regen', 27, 1, 'num'], ['dermis.infiltrate.neut', 27, 2, 'num'], ['dermis.infiltrate.eos', 27, 3, 'num'],
].map((r) => Object.freeze(r)))
/** ZoneF channels with no PACK row (always 0). */
export const ZONEF_SPARE = 0

const DERIVED_PACK = {
  // §5.3.3 mix(dryUm, wetUm, wet); a sampled TissueFields carries the zone-blended value (zones.js sampleTissue)
  '@filmUm': (f) => (typeof f.filmUm === 'number' ? f.filmUm : f.surface.film.dryUm + (f.surface.film.wetUm - f.surface.film.dryUm) * f.surface.film.wet),
  // SPEC-ERRATA RV-2: the part of extraElevUm (um) that raises the dermis instead of the stratum corneum. A sampled
  // TissueFields carries the zone-blended value as a non-enumerable `elevDermUm` (zones.js), like filmUm.
  '@elevDermUm': (f) => (typeof f.elevDermUm === 'number' ? f.elevDermUm : f.surface.extraElevUm * f.surface.elevDermal),
  // LEAD RESOLUTION LR-1: the part of extraElevUm (um) that is a subepidermal fluid cleft (blister); sampled
  // TissueFields carry the zone-blended value as a non-enumerable `elevBlisterUm` (zones.js).
  '@elevBlisterUm': (f) => (typeof f.elevBlisterUm === 'number' ? f.elevBlisterUm : f.surface.extraElevUm * f.surface.elevBlister),
  '@infiltrateSum': (f) => {
    const i = f.dermis.infiltrate
    return i.lymph + i.neut + i.eos + i.macro + i.melanophage // §5.4: plain sum 0-5
  },
}

/** Read the packed value of one PACK row from a TissueFields object. */
export function packValue(f, path, kind) {
  if (path[0] === '@') return DERIVED_PACK[path](f)
  const v = getPath(f, path)
  if (kind === 'enum') {
    const i = ENUMS[path].indexOf(v)
    return i < 0 ? 0 : i
  }
  return v
}

/** Flat ZoneF index (0..ZONEF_FLOATS-1) of each PACK row, and per-slot flags. */
export const PACK_INDEX = Object.freeze(Object.fromEntries(PACK.map(([p, t, c]) => [p, texelSlot(t) * 4 + c])))
export const ZONEF_ENUM = (() => {
  const a = new Uint8Array(ZONEF_FLOATS)
  for (const [, t, c, k] of PACK) if (k === 'enum') a[texelSlot(t) * 4 + c] = 1
  return a
})()
export const ZONEF_ELEV = (() => {
  const a = new Uint8Array(ZONEF_FLOATS)
  for (const [, t, c, k] of PACK) if (k === 'elev') a[texelSlot(t) * 4 + c] = 1
  return a
})()
export const ZONEF_ELEV_INDEX = PACK_INDEX['surface.extraElevUm']

/** Pack a TissueFields object into a ZoneF float array (offset `o`). Enum slots hold integer indices. */
export function packFields(f, out, o = 0) {
  for (const [path, texel, ch, kind] of PACK) out[o + texelSlot(texel) * 4 + ch] = packValue(f, path, kind)
  return out
}

/** Mask texels (m0, m1) for a zone: [kindIndex, p0, p1, p2, p3, p4, 0, 0] (§5.4). */
export function packMask(mask) {
  const m = new Array(8).fill(0)
  const k = ZONE_MASK[mask.kind]
  if (k === undefined) throw new Error(`pack: unknown mask kind '${mask.kind}'`)
  m[0] = k
  switch (mask.kind) {
    case 'all':
      break
    case 'half':
      m[1] = mask.axis === 'y' ? 1 : 0
      m[2] = mask.sign < 0 ? -1 : 1
      m[3] = mask.offset ?? 0
      break
    case 'disc':
      m[1] = mask.c[0]; m[2] = mask.c[1]; m[3] = mask.r
      break
    case 'ring':
      m[1] = mask.c[0]; m[2] = mask.c[1]; m[3] = mask.r; m[4] = mask.w
      break
    case 'band':
      m[1] = mask.a[0]; m[2] = mask.a[1]; m[3] = mask.b[0]; m[4] = mask.b[1]; m[5] = mask.w
      break
    case 'blob':
      m[1] = mask.c[0]; m[2] = mask.c[1]; m[3] = mask.r; m[4] = mask.irregularity ?? 0; m[5] = mask.seed ?? 0
      break
    case 'follicles': {
      let lo = 0
      let hi = 0
      for (const id of mask.ids) {
        const i = Number(String(id).slice(1))
        if (i < 15) lo += 2 ** i
        else hi += 2 ** (i - 15)
      }
      m[1] = lo; m[2] = hi; m[3] = mask.r
      break
    }
    case 'woundBand':
      m[1] = mask.extraMm
      break
  }
  return m
}

/** Wound row texels 8-10 of row 5: [[ax, ay, bx, by], [depthMm, widthMm, gapeMm, profileIndex], [kindIndex, present, 0, 0]]. */
export function packWound(w) {
  if (!w) return [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
  return [
    [w.a[0], w.a[1], w.b[0], w.b[1]],
    [w.depthMm, w.widthMm, w.gapeMm, Math.max(0, WOUND_PROFILE_NAMES.indexOf(w.profile))],
    [Math.max(0, WOUND_KIND_NAMES.indexOf(w.kind)), 1, 0, 0],
  ]
}

/** Union of all zones' pigment spots, first SPOTS_MAX kept (§5.4). */
export function unionSpots(state) {
  const spots = []
  for (const z of state.zones.slice(0, MAX_ZONES)) for (const s of z.fields.surface.pigment.spots ?? []) spots.push(s)
  return spots.slice(0, SPOTS_MAX)
}

/**
 * packStateCore(state, out, follicleBump) -> Float32Array(STATE_TEX_FLOATS). `follicleBump` is the 30-entry
 * per-follicle goosebump amplitude (core/bumps.js follicleApm); state.js `packState` supplies it.
 */
export function packStateCore(state, out = new Float32Array(STATE_TEX_FLOATS), follicleBump = null) {
  out.fill(0)
  const rowBase = (row, texel) => (row * STATE_TEX_W + texel) * 4
  const zones = state.zones.slice(0, MAX_ZONES)
  const tmp = new Float64Array(ZONEF_FLOATS)
  zones.forEach((z, r) => {
    tmp.fill(0)
    packFields(z.fields, tmp)
    for (let s = 0; s < ZONEF_SLOTS; s++) {
      const b = rowBase(r, slotTexel(s))
      for (let c = 0; c < 4; c++) out[b + c] = tmp[s * 4 + c]
    }
    const inf = z.fields.dermis.infiltrate
    out.set([inf.lymph, inf.macro, inf.melanophage], rowBase(5, ROW5.INFILTRATE + r))
    const m = packMask(z.mask)
    const mb = rowBase(r, MASK_TEXEL)
    for (let c = 0; c < 8; c++) out[mb + c] = m[c]
    const meta = rowBase(r, META_TEXEL)
    out[meta] = z.feather ?? 0
    out[meta + 1] = Math.max(0, ZONE_PROFILE_NAMES.indexOf(z.profile ?? 'flat'))
    out[meta + 2] = 1
  })
  unionSpots(state).forEach((s, i) => {
    const b = rowBase(5, ROW5.SPOTS + i)
    const kind = Math.max(0, ENUMS['surface.pigment.kind'].indexOf(s.kind))
    out[b] = s.c[0]; out[b + 1] = s.c[1]; out[b + 2] = s.r
    out[b + 3] = kind + Math.min(1, Math.max(0, s.amount)) * 0.5
  })
  packWound(state.wound).forEach((t, i) => {
    const b = rowBase(5, ROW5.WOUND_A + i)
    for (let c = 0; c < 4; c++) out[b + c] = t[c]
  })
  const st = state.settings ?? {}
  const sb = rowBase(5, ROW5.SETTINGS)
  const glass = state.overrides?.glass ?? st.glass
  const palette = state.overrides?.palette ?? st.palette
  const microtome = state.overrides?.microtome ?? st.microtome
  out[sb] = st.hypodermisMm ?? 3.5
  out[sb + 1] = Math.max(0, PALETTE_NAMES.indexOf(palette ?? 'living'))
  out[sb + 2] = glass ? 1 : 0
  out[sb + 3] = st.showRare ? 1 : 0
  const mt = rowBase(5, ROW5.MICROTOME)
  if (microtome) {
    out[mt] = Math.max(0, MICROTOME_AXIS_NAMES.indexOf(microtome.axis))
    out[mt + 1] = microtome.pos
    out[mt + 2] = 1
  }
  if (follicleBump) {
    const fb = rowBase(5, ROW5.FOLLICLE_BUMP)
    for (let i = 0; i < follicleBump.length && i < 32; i++) out[fb + i] = follicleBump[i]
  }
  return out
}

/** uLayoutTex data from a Layout (§5.4). */
export function packLayout(layout, out = new Float32Array(LAYOUT_TEX_W * LAYOUT_TEX_H * 4)) {
  out.fill(0)
  layout.follicles.forEach((f, i) => {
    out.set([f.orifice[0], f.orifice[1], f.orifice[2], f.roleIndex], (0 * LAYOUT_TEX_W + i) * 4)
    out.set([f.axisDir[0], f.axisDir[1], f.axisDir[2], f.lengthMm], (2 * LAYOUT_TEX_W + i) * 4)
  })
  layout.eccrine.forEach((e, i) => out.set([e.pore[0], e.pore[1], 0, 0], (1 * LAYOUT_TEX_W + i) * 4))
  out.set(deepRelief(layout), 3 * LAYOUT_TEX_W * 4)
  return out
}

// ---------------------------------------------------------------------------------------------
// GLSL generation (ZONEF_GLSL): struct + accessor macros + enum/elev slot tables, all from PACK.

const macroName = (path) =>
  'ZF_' + path.replace(/^@/, '').replace(/\./g, '_').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()
const CH = 'xyzw'

export function buildZoneFGlsl() {
  const lines = [
    '// generated from core/pack.js PACK; do not edit',
    `#define SD_ZONEF_SLOTS ${ZONEF_SLOTS}`,
    `struct ZoneF { vec4 v[${ZONEF_SLOTS}]; };`,
  ]
  for (const [path, texel, ch] of PACK) lines.push(`#define ${macroName(path)}(f) f.v[${texelSlot(texel)}].${CH[ch]}`)
  const enumMask = []
  for (let s = 0; s < ZONEF_SLOTS; s++) {
    const c = [0, 1, 2, 3].map((k) => (ZONEF_ENUM[s * 4 + k] ? '1.0' : '0.0'))
    enumMask.push(`vec4(${c.join(', ')})`)
  }
  lines.push(`const vec4 SD_ZONEF_ENUM[${ZONEF_SLOTS}] = vec4[${ZONEF_SLOTS}](${enumMask.join(', ')});`)
  const elevMask = []
  for (let s = 0; s < ZONEF_SLOTS; s++) {
    const c = [0, 1, 2, 3].map((k) => (ZONEF_ELEV[s * 4 + k] ? '1.0' : '0.0'))
    elevMask.push(`vec4(${c.join(', ')})`)
  }
  lines.push(`const vec4 SD_ZONEF_ELEV[${ZONEF_SLOTS}] = vec4[${ZONEF_SLOTS}](${elevMask.join(', ')});`)
  lines.push('int sd_slotTexel(int s) { return s < 20 ? s : s + 3; }')
  return lines.join('\n') + '\n'
}

export const ZONEF_GLSL = buildZoneFGlsl()
export const ZONEF_MACROS = Object.freeze(Object.fromEntries(PACK.map(([p]) => [p, macroName(p)])))
