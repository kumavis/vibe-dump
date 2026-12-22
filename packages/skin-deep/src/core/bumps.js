// src/core/bumps.js — follicle-centred skin-surface bumps (SPEC §5.3.3 "follicleBumps"), re-exported by
// tissue.js. Kept in its own module so layers.js can use it without an import cycle. Pure, Node-importable.
//
// The goosebump papule (1 mm wide x 0.15 mm high, §2.3 goosebumpPapuleMm) rises around every follicle orifice
// (cos^2-shaped dome, rng.js domeProfile) with `hair.apm` sampled AT THAT ORIFICE (so the hair rotation of WP3 and this bump agree); a follicle whose
// `hair.present` < 0.5 has no papule. Overlapping papules (the 0.3 mm pair) take the max, not the sum.
// The folliculitis pustule dome is carried by the zone's `surface.extraElevUm` with the 'dome' profile (§4.2.4),
// so it is NOT added again here (SPEC-ERRATA WP1a-3). The papule lifts the dermis, not the stratum corneum
// (layers.js, SPEC-ERRATA RV-2).
// GLSL twin: glsl/tissue.glsl.js `sd_follicleBumps(vec2)`, which reads the per-follicle amplitudes that
// packState writes into uStateTex row 5 texels 14-21.

import { val } from '../data/anatomy.js'
import { getLayout } from './layout.js'
import { sampleTissue } from './zones.js'
import { domeProfile } from './rng.js'

const f32 = Math.fround
const PAPULE = val('goosebumpPapuleMm') // [width, height] mm
export const PAPULE_RADIUS_MM = PAPULE[0] / 2
export const PAPULE_HEIGHT_UM = PAPULE[1] * 1000

const cache = new WeakMap()

/** Per-follicle papule amplitude 0..1 (float32-rounded, the value packed for the GPU), cached per state object. */
export function follicleApm(state) {
  let a = cache.get(state)
  if (a) return a
  const L = getLayout()
  a = new Float64Array(L.follicles.length)
  L.follicles.forEach((f, i) => {
    const t = sampleTissue(state, f.orifice[0], f.orifice[1])
    a[i] = t.hair.present >= 0.5 ? f32(Math.min(1, Math.max(0, t.hair.apm))) : 0
  })
  cache.set(state, a)
  return a
}

let ORI = null
function orifices() {
  if (!ORI) ORI = getLayout().follicles.map((f) => [f32(f.orifice[0]), f32(f.orifice[1])])
  return ORI
}

/** Drop the cached amplitudes of a state (finalizeState calls it: `update` may have sampled a half-written state). */
export function invalidateFollicleApm(state) {
  cache.delete(state)
}

/** Papule height (um) at (x, y) from per-follicle amplitudes. */
export function follicleBumpsFrom(x, y, amps) {
  const o = orifices()
  let h = 0
  for (let i = 0; i < o.length; i++) {
    const a = amps[i]
    if (a <= 0) continue
    const dx = x - o[i][0]
    const dy = y - o[i][1]
    const d2 = dx * dx + dy * dy
    if (d2 >= PAPULE_RADIUS_MM * PAPULE_RADIUS_MM) continue
    h = Math.max(h, a * PAPULE_HEIGHT_UM * domeProfile(Math.sqrt(d2) / PAPULE_RADIUS_MM))
  }
  return h
}

/** follicleBumps(x, y, state) -> um (§5.3.3). */
export function follicleBumps(x, y, state) {
  return follicleBumpsFrom(x, y, follicleApm(state))
}
