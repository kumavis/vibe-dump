// src/core/zones.js — zone masks and spatial sampling of TissueState (SPEC §5.5).
// Mask parameters are rounded to float32 before use so the JS twin sees exactly the numbers the GPU sees
// (uStateTex is RGBA32F); GLSL twin: glsl/zones.glsl.js `sd_sampleZones`. Pure, Node-importable.

import { MAX_ZONES, ZONE_MASK_NAMES, ZONE_PROFILE_NAMES } from './contract.js'
import { LEAVES, cloneJson } from './fields.js'
import { blobNoise, domeProfile } from './rng.js'
import { getLayout, follicleIndex } from './layout.js'
import {
  STATE_TEX_W, ZONEF_FLOATS, ZONEF_SLOTS, ZONEF_ENUM, ZONEF_ELEV, MASK_TEXEL, META_TEXEL, ROW5, slotTexel,
} from './pack.js'

const f32 = Math.fround

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0
  const cx = ax + t * dx - px
  const cy = ay + t * dy - py
  return Math.sqrt(cx * cx + cy * cy)
}

let ORIFICES = null
function orifices() {
  if (!ORIFICES) ORIFICES = getLayout().follicles.map((f) => [f32(f.orifice[0]), f32(f.orifice[1])])
  return ORIFICES
}

/**
 * Core mask evaluation on numeric parameters (the packed form, shared by the object and packed paths).
 * kind: mask kind index; p: [p0..p4]; wound: [ax, ay, bx, by, widthMm, present] or null.
 * Returns { dIn, rho }: signed distance inside the boundary (mm, > 0 inside) and the normalised radial position
 * for the 'dome' profile (0 centre .. 1 edge; -1 = no centre, profile factor 1).
 */
function evalMask(kind, p, x, y, wound, out) {
  let dIn = 1e9
  let rho = -1
  switch (ZONE_MASK_NAMES[kind]) {
    case 'all':
      break
    case 'half': {
      const c = p[0] > 0.5 ? y : x
      dIn = p[1] < 0 ? p[2] - c : c - p[2] // sign -1: coordinate < offset
      break
    }
    case 'disc': {
      const d = Math.hypot(x - p[0], y - p[1])
      dIn = p[2] - d
      rho = d / p[2]
      break
    }
    case 'ring': {
      const d = Math.abs(Math.hypot(x - p[0], y - p[1]) - p[2])
      dIn = 0.5 * p[3] - d
      rho = d / (0.5 * p[3])
      break
    }
    case 'band': {
      const d = segDist(x, y, p[0], p[1], p[2], p[3])
      dIn = 0.5 * p[4] - d
      rho = d / (0.5 * p[4])
      break
    }
    case 'blob': {
      const dx = x - p[0]
      const dy = y - p[1]
      const d = Math.hypot(dx, dy)
      const rr = p[2] * (1 + p[3] * blobNoise(dx, dy, p[4] >>> 0))
      dIn = rr - d
      rho = d / rr
      break
    }
    case 'follicles': {
      const lo = p[0]
      const hi = p[1]
      const o = orifices()
      let best = Infinity
      for (let i = 0; i < 30; i++) {
        const bit = i < 15 ? Math.floor(lo / 2 ** i) % 2 : Math.floor(hi / 2 ** (i - 15)) % 2
        if (!bit) continue
        best = Math.min(best, Math.hypot(x - o[i][0], y - o[i][1]))
      }
      dIn = p[2] - best
      rho = best / p[2]
      break
    }
    case 'woundBand': {
      if (!wound || !wound[5]) {
        dIn = -1e9
        break
      }
      // |dist to wound path| < halfW(0) + extraMm, with the static half width 0.5 * widthMm (SPEC-ERRATA WP1a-4)
      const hw = 0.5 * wound[4] + p[0]
      const d = segDist(x, y, wound[0], wound[1], wound[2], wound[3])
      dIn = hw - d
      rho = d / hw
      break
    }
    default:
      throw new Error(`zones: unknown mask kind ${kind}`)
  }
  out.dIn = dIn
  out.rho = rho
  return out
}

function weightFrom(dIn, feather) {
  if (!(feather > 0)) return dIn >= 0 ? 1 : 0
  return smoothstep(-0.5 * feather, 0.5 * feather, dIn)
}
function elevFrom(profileIndex, rho) {
  if (ZONE_PROFILE_NAMES[profileIndex] !== 'dome' || rho < 0) return 1
  return domeProfile(rho) // cos^2-shaped (§5.5), polynomial twin of GLSL sd_dome
}

/** Mask object -> float32-rounded numeric parameter array [p0..p4] (the same numbers packState writes). */
export function maskParams(mask) {
  const p = [0, 0, 0, 0, 0]
  switch (mask.kind) {
    case 'half':
      p[0] = mask.axis === 'y' ? 1 : 0
      p[1] = mask.sign < 0 ? -1 : 1
      p[2] = f32(mask.offset ?? 0)
      break
    case 'disc':
      p[0] = f32(mask.c[0]); p[1] = f32(mask.c[1]); p[2] = f32(mask.r)
      break
    case 'ring':
      p[0] = f32(mask.c[0]); p[1] = f32(mask.c[1]); p[2] = f32(mask.r); p[3] = f32(mask.w)
      break
    case 'band':
      p[0] = f32(mask.a[0]); p[1] = f32(mask.a[1]); p[2] = f32(mask.b[0]); p[3] = f32(mask.b[1]); p[4] = f32(mask.w)
      break
    case 'blob':
      p[0] = f32(mask.c[0]); p[1] = f32(mask.c[1]); p[2] = f32(mask.r); p[3] = f32(mask.irregularity ?? 0); p[4] = (mask.seed ?? 0) >>> 0
      break
    case 'follicles': {
      let lo = 0
      let hi = 0
      for (const id of mask.ids) {
        const i = follicleIndex(id)
        if (i < 0) throw new Error(`zones: bad follicle id '${id}'`)
        if (i < 15) lo += 2 ** i
        else hi += 2 ** (i - 15)
      }
      p[0] = lo; p[1] = hi; p[2] = f32(mask.r)
      break
    }
    case 'woundBand':
      p[0] = f32(mask.extraMm)
      break
  }
  return p
}

/** Wound geometry as the packed numbers used by woundBand masks: [ax, ay, bx, by, widthMm, present]. */
export function woundParams(wound) {
  if (!wound) return null
  return [f32(wound.a[0]), f32(wound.a[1]), f32(wound.b[0]), f32(wound.b[1]), f32(wound.widthMm), 1]
}

const tmpMask = { dIn: 0, rho: 0 }

/** { w, elev } of a zone at (x, y): feathered weight and the elevation-profile factor (§5.5). */
export function zoneEval(zone, x, y, wound = null) {
  const kind = ZONE_MASK_NAMES.indexOf(zone.mask.kind)
  if (kind < 0) throw new Error(`zones: unknown mask kind '${zone.mask.kind}'`)
  evalMask(kind, maskParams(zone.mask), x, y, woundParams(wound), tmpMask)
  const w = zone.mask.kind === 'all' ? 1 : weightFrom(tmpMask.dIn, f32(zone.feather ?? 0))
  const elev = elevFrom(ZONE_PROFILE_NAMES.indexOf(zone.profile ?? 'flat'), tmpMask.rho)
  return { w, elev }
}

/** zoneWeight(zone, x, y, wound?) -> 0..1. */
export const zoneWeight = (zone, x, y, wound = null) => zoneEval(zone, x, y, wound).w
/** elevProfile(zone, x, y, wound?) -> height factor ('dome' cos^2, else 1). */
export const elevProfile = (zone, x, y, wound = null) => zoneEval(zone, x, y, wound).elev

/** lerpFields(acc, src, w): numbers lerp, enums/strings/booleans/null switch at w > 0.5, arrays union (§5.5).
 * pigment.spots are global positions and are always unioned; follicle.ids are unioned where w > 0.5. */
export function lerpFields(acc, src, w) {
  for (const leaf of LEAVES) {
    const b = leaf.get(src)
    if (b === undefined) continue
    const a = leaf.get(acc)
    if (leaf.kind === 'array') {
      if (leaf.path === 'surface.pigment.spots' || w > 0.5) {
        const u = [...(a ?? [])]
        for (const v of b) if (!u.some((e) => JSON.stringify(e) === JSON.stringify(v))) u.push(cloneJson(v))
        leaf.set(acc, u)
      }
    } else if (typeof a === 'number' && typeof b === 'number' && leaf.kind === 'num') {
      leaf.set(acc, a + (b - a) * w)
    } else if (w > 0.5) {
      leaf.set(acc, cloneJson(b))
    }
  }
  return acc
}

/** sampleTissue(state, x, y) -> TissueFields at (x, y): Z0, then each zone lerped in authored order (§5.5). */
export function sampleTissue(state, x, y) {
  const zones = state.zones
  const acc = cloneJson(zones[0].fields)
  let film = zoneFilmUm(zones[0].fields)
  let elevDerm = zoneElevDermUm(zones[0].fields)
  let elevBlis = zoneElevBlisterUm(zones[0].fields)
  const n = Math.min(zones.length, MAX_ZONES)
  for (let i = 1; i < n; i++) {
    const z = zones[i]
    const { w, elev } = zoneEval(z, x, y, state.wound)
    if (w <= 0) continue
    const src = elev === 1 ? z.fields : { ...z.fields, surface: { ...z.fields.surface, extraElevUm: z.fields.surface.extraElevUm * elev } }
    lerpFields(acc, src, w)
    film += (zoneFilmUm(z.fields) - film) * w
    elevDerm += (zoneElevDermUm(z.fields) * elev - elevDerm) * w
    elevBlis += (zoneElevBlisterUm(z.fields) * elev - elevBlis) * w
  }
  // The current film thickness is packed per zone and lerped on the GPU (pack.js '@filmUm'); carry the same
  // blend as a non-enumerable property so JS twins agree (it never appears in JSON, hashes or clones).
  Object.defineProperty(acc, 'filmUm', { value: film, enumerable: false })
  // Same for the dermal share of the elevation (pack.js '@elevDermUm', SPEC-ERRATA RV-2): lerped per zone as
  // extraElevUm x elevDermal, so the SC/dermis split stays continuous across a feather.
  Object.defineProperty(acc, 'elevDermUm', { value: elevDerm, enumerable: false })
  // and for the subepidermal-blister share (pack.js '@elevBlisterUm', LEAD RESOLUTION LR-1)
  Object.defineProperty(acc, 'elevBlisterUm', { value: elevBlis, enumerable: false })
  return acc
}

function zoneElevDermUm(f) {
  return f.surface.extraElevUm * f.surface.elevDermal
}

function zoneElevBlisterUm(f) {
  return f.surface.extraElevUm * f.surface.elevBlister
}

function zoneFilmUm(f) {
  const film = f.surface.film
  return film.dryUm + (film.wetUm - film.dryUm) * film.wet
}

const tmpP = [0, 0, 0, 0, 0]
const tmpW = [0, 0, 0, 0, 0, 0]
const acc64 = new Float64Array(ZONEF_FLOATS)

/**
 * sampleZonesPacked(packed, x, y, out) — zero-allocation JS mirror of GLSL `sd_sampleZones` over the packed
 * uStateTex data (§5.4). Writes the ZONEF_FLOATS ZoneF floats (v0..v24) into `out` and returns it.
 */
export function sampleZonesPacked(packed, x, y, out = new Float32Array(ZONEF_FLOATS)) {
  const W = STATE_TEX_W * 4
  const r5 = 5 * W
  const wb = r5 + ROW5.WOUND_A * 4
  tmpW[0] = packed[wb]; tmpW[1] = packed[wb + 1]; tmpW[2] = packed[wb + 2]; tmpW[3] = packed[wb + 3]
  tmpW[4] = packed[wb + 5] // widthMm
  tmpW[5] = packed[r5 + ROW5.WOUND_C * 4 + 1] // present
  for (let s = 0; s < ZONEF_SLOTS; s++) {
    const b = slotTexel(s) * 4
    for (let c = 0; c < 4; c++) acc64[s * 4 + c] = packed[b + c]
  }
  for (let z = 1; z < 5; z++) {
    const row = z * W
    const meta = row + META_TEXEL * 4
    if (packed[meta + 2] < 0.5) continue
    const mb = row + MASK_TEXEL * 4
    const kind = packed[mb]
    tmpP[0] = packed[mb + 1]; tmpP[1] = packed[mb + 2]; tmpP[2] = packed[mb + 3]; tmpP[3] = packed[mb + 4]; tmpP[4] = packed[mb + 5]
    evalMask(kind, tmpP, x, y, tmpW, tmpMask)
    const w = kind === 0 ? 1 : weightFrom(tmpMask.dIn, packed[meta])
    if (w <= 0) continue
    const elev = elevFrom(packed[meta + 1], tmpMask.rho)
    for (let s = 0; s < ZONEF_SLOTS; s++) {
      const b = row + slotTexel(s) * 4
      for (let c = 0; c < 4; c++) {
        const k = s * 4 + c
        let v = packed[b + c]
        if (ZONEF_ELEV[k]) v *= elev
        if (ZONEF_ENUM[k]) {
          if (w > 0.5) acc64[k] = v
        } else {
          acc64[k] += (v - acc64[k]) * w
        }
      }
    }
  }
  for (let k = 0; k < ZONEF_FLOATS; k++) out[k] = acc64[k]
  return out
}
