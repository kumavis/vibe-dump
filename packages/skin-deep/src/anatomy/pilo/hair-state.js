// src/anatomy/pilo/hair-state.js — WP3. Applies the TissueState hair / follicle fields to the 30 pilosebaceous
// units (SPEC §5.4, §6 WP3, §6.9): goosebump rotation (`hair.apm`, looped on wall-clock time by
// `hair.apmAmbient`), shaving (`hair.cutAtMm`), presence (`hair.present` < 0.5 removes follicle + shaft: scar),
// folliculitis canal contents (`follicle.pustule`, `follicle.plug`) and the perifollicular halo tint
// (`follicle.halo`). Every value is sampled AT THE ORIFICE with the core zone functions, so the hair and WP2's skin
// papule (core/bumps.js follicleBumps, same sampling) agree.
//
// Pure (Node-importable): `follicleStates()` and `posePoint()` are what the vertex shader does
// (glsl/hair.glsl.js PILO_POSE_GLSL), used by anchors, picking and tools/check-wp3.mjs.

import { val, DERIVED } from '../../data/anatomy.js'
import { sampleTissue, zoneWeight } from '../../core/zones.js'
import { follicleApm, PAPULE_RADIUS_MM, PAPULE_HEIGHT_UM } from '../../core/tissue.js'
import { closestOnPath, halfWidth, wallSite } from '../../core/wound.js'
import { pulse } from '../../core/timeline-math.js'
import { domeProfile } from '../../core/rng.js'
import { layerStackF, deepBoundaries } from '../../core/layers.js'
import { baselineState } from '../../core/state.js'

const DEG = Math.PI / 180
const [ANGLE_RELAXED, ANGLE_ERECT] = val('goosebumpAngleDeg') // [25, 60]
/** Follicle rotation about its orifice at apm = 1 (rad): the hair goes from 25 to 60 deg. */
export const THETA_MAX = (ANGLE_ERECT - ANGLE_RELAXED) * DEG
// The upper canal flexes with the muscle. Its influence decays below
// the bulge so the bulb remains embedded in the surrounding tissue.
export const FLEX_MM = 0.58
const TIMING = val('goosebumpTimingSec') // { rise 1.5, hold 3, fall 7 }
/** §4.0 stop 6: the pulse starts 0.5 s into the loop and repeats every 14 s of wall time. */
export const AMBIENT_START_S = 0.5
export const AMBIENT_PERIOD_S = 14
export const SKIN_MM = DERIVED.skinTotalMm
export const EPI_MM = val('epidermisTotalUm') / 1000
export { PAPULE_RADIUS_MM, PAPULE_HEIGHT_UM }

/** apm driven by wall-clock loop time (hair.apmAmbient = 1); frozen screenshots show apm = 1 (§5.4). */
export function ambientApm(animT, frozen) {
  if (frozen) return 1
  const t = ((animT % AMBIENT_PERIOD_S) + AMBIENT_PERIOD_S) % AMBIENT_PERIOD_S
  return pulse(t, AMBIENT_START_S, TIMING.rise, TIMING.hold, TIMING.fall)
}

/** Interfaces of the live layer stack the follicle follows (SPEC §5.3.3): zTop, dej, papBot, the flat dermis-fat
 * hinge of remapDepth (-1.275 mm, never moves) and satBot. */
export const STACK_K = 5
const STACK_KEYS = ['zTop', 'dej', 'papBot']
const baseStacks = new WeakMap() // layout -> Float64Array(N * STACK_K): baseline interface z at each orifice

/** Interface z (STACK_KEYS) at (x, y) for tissue fields f, WITHOUT the goosebump papule (WP3 poses that itself, so it
 * is not counted twice) and with the deep boundaries of hypodermis h (satBot is flat, §5.3.3 / WP1a-5). */
function stackAt(x, y, f, h, out, k0) {
  const s = layerStackF(x, y, f, null)
  const deep = deepBoundaries(h)
  for (let k = 0; k < STACK_KEYS.length; k++) out[k0 + k] = s[STACK_KEYS[k]]
  // The rest geometry uses the nominal layout depths.
  out[k0 + 3] = -deep[0]
  out[k0 + 4] = -deep[1]
}

function baseStackOf(layout) {
  let b = baseStacks.get(layout)
  if (b) return b
  const st = baselineState()
  b = new Float64Array(layout.follicles.length * STACK_K)
  // the geometry is built on the baseline stack at the default hypodermis (layout.js, h = 3.5)
  layout.follicles.forEach((f, i) => stackAt(f.orifice[0], f.orifice[1], sampleTissue(st, f.orifice[0], f.orifice[1]), undefined, b, i * STACK_K))
  baseStacks.set(layout, b)
  return b
}

/**
 * follicleStates(state, layout, out?) -> per-follicle values from the state, sampled at each orifice:
 * { apm, ambient, papule, present, cutAtMm, pustule, plug, halo, stackZ, stackDz } arrays (length 30; stack* 30 x 5).
 * `papule` is the core per-follicle papule amplitude (0..1, follicleApm: what WP2's surface uses). `stackZ` holds the
 * baseline z of the interfaces zTop, dej, papBot, dermis-fat hinge, satBot at the orifice (the geometry is built there) and
 * `stackDz` how far the live state moves each of them (thickening, zone elevation, oedema, hypodermis slider; the
 * papule excluded): the follicle follows the live layer stack like every other tissue structure. Pure.
 */
export function follicleStates(state, layout, out = null) {
  const N = layout.follicles.length
  const o = out ?? {
    apm: new Float64Array(N), ambient: new Uint8Array(N), papule: new Float64Array(N), present: new Uint8Array(N),
    cutAtMm: new Array(N).fill(null), pustule: new Float64Array(N), plug: new Float64Array(N), halo: new Float64Array(N),
    stackZ: new Float64Array(N * STACK_K), stackDz: new Float64Array(N * STACK_K),
  }
  const papule = follicleApm(state)
  const base = baseStackOf(layout)
  const h = state.settings?.hypodermisMm
  layout.follicles.forEach((f, i) => {
    const t = sampleTissue(state, f.orifice[0], f.orifice[1])
    stackAt(f.orifice[0], f.orifice[1], t, h, o.stackDz, i * STACK_K)
    // Sample the deep hinge beneath the root. The inclined follicle can
    // span nearly 2 mm horizontally between its opening and its bulb.
    const rootX = f.orifice[0] + f.axisDir[0] * f.lengthMm
    const rootY = f.orifice[1] + f.axisDir[1] * f.lengthMm
    const local = deepBoundaries(h, rootX, rootY)
    o.stackDz[i * STACK_K + 3] = -local[0]
    o.stackDz[i * STACK_K + 4] = -local[1]
    for (let k = 0; k < STACK_K; k++) {
      o.stackZ[i * STACK_K + k] = base[i * STACK_K + k]
      o.stackDz[i * STACK_K + k] -= base[i * STACK_K + k]
    }
    // A gaping deep cut can be wider than the eventual scar. Suppress shafts
    // whose orifices lie in the moving gap until the margins come together.
    // A shallow incision splits F01 above its bulge and spares the follicle.
    let present = t.hair.present >= 0.5
    if (present && state.wound?.kind === 'laceration') {
      const { cx, cy, u } = closestOnPath(f.orifice[0], f.orifice[1], state.wound)
      present = u >= halfWidth(state.wound, sampleTissue(state, cx, cy), 0, wallSite(state.wound, ...f.orifice))
    }
    o.present[i] = present ? 1 : 0
    o.apm[i] = present ? Math.min(1, Math.max(0, t.hair.apm)) : 0
    o.ambient[i] = present && t.hair.apmAmbient >= 0.5 ? 1 : 0
    o.papule[i] = papule[i]
    o.cutAtMm[i] = present && typeof t.hair.cutAtMm === 'number' ? Math.max(0, t.hair.cutAtMm) : null
    // follicle.* (§5.4): applies to a follicle whose orifice has zone weight > 0.5 for a zone that sets it, and only
    // to the listed ids when that zone lists any; the value is the zone-blended one at the orifice
    let applies = false
    const zs = state.zones
    for (let z = 0; z < zs.length && present && !applies; z++) {
      const zf = zs[z].fields.follicle
      if (!(zf.pustule > 0 || zf.plug > 0 || zf.halo > 0)) continue
      const w = z === 0 ? 1 : zoneWeight(zs[z], f.orifice[0], f.orifice[1], state.wound)
      if (w > 0.5 && (!zf.ids?.length || zf.ids.includes(f.id))) applies = true
    }
    o.pustule[i] = applies ? Math.min(1, Math.max(0, t.follicle.pustule)) : 0
    o.plug[i] = applies ? Math.min(1, Math.max(0, t.follicle.plug)) : 0
    o.halo[i] = applies ? Math.min(1, Math.max(0, t.follicle.halo)) : 0
  })
  return o
}

/** Effective rotation (rad) of follicle i: max(state apm, wall-clock loop when apmAmbient). */
export function thetaOf(fs, i, animT = 0, frozen = true) {
  const a = Math.max(fs.apm[i], fs.ambient[i] ? ambientApm(animT, frozen) : 0)
  return a * THETA_MAX
}

/** Rotation axis of follicle f (horizontal, perpendicular to the lay: layDir x z). */
export const rotAxis = (f) => [f.layDir[1], -f.layDir[0], 0]

function rot(v, k, th) {
  const c = Math.cos(th)
  const s = Math.sin(th)
  const kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2]
  const cx = k[1] * v[2] - k[2] * v[1]
  const cy = k[2] * v[0] - k[0] * v[2]
  const cz = k[0] * v[1] - k[1] * v[0]
  return [v[0] * c + cx * s + k[0] * kv * (1 - c), v[1] * c + cy * s + k[1] * kv * (1 - c), v[2] * c + cz * s + k[2] * kv * (1 - c)]
}

/**
 * Live-stack lift (mm) of a rest point at baseline height z: the follicle follows the live layer stack at its orifice
 * (stack = stackOf(fs, i): baseline z of zTop, dej, papBot, hinge, satBot, then how far each moved), linearly between
 * the interfaces, so a thickened epidermis or a raised dome stretches the infundibulum up to the live surface while the
 * deep follicle stays put (and the bulb moves with the hypodermis slider). Above the skin (and `rigid` points: the hair
 * above the skin) the lift of the surface. JS twin of GLSL sdp_stackLift.
 */
export function stackLift(stack, z, rigid = false) {
  if (!stack) return 0
  const K = STACK_K
  if (rigid || z >= stack[0]) return stack[K]
  for (let k = 0; k < K - 1; k++) {
    if (z >= stack[k + 1]) {
      const u = (z - stack[k + 1]) / Math.max(1e-6, stack[k] - stack[k + 1])
      return stack[K + k + 1] + (stack[K + k] - stack[K + k + 1]) * u
    }
  }
  return stack[2 * K - 1]
}

/** The 10 stack numbers of follicle i (baseline interface z, then their live shift), or null. */
export function stackOf(fs, i) {
  if (!fs?.stackZ) return null
  const out = new Array(2 * STACK_K)
  for (let k = 0; k < STACK_K; k++) {
    out[k] = fs.stackZ[i * STACK_K + k]
    out[STACK_K + k] = fs.stackDz[i * STACK_K + k]
  }
  return out
}

/**
 * Papule lift (mm) of a posed point q belonging to follicle f: the papule lifts the dermis (core layers.js, RV-2):
 * full height through the epidermis, falling linearly to 0 at the fixed dermis-fat border. `rigid` points (the
 * hair above the skin) take the orifice's lift. `oz` = the (live) orifice height. JS twin of GLSL sdp_lift.
 */
export function liftAt(f, q, papuleAmp, rigid, oz = f.orifice[2]) {
  if (papuleAmp <= 0) return 0
  const r = rigid ? 0 : Math.hypot(q[0] - f.orifice[0], q[1] - f.orifice[1]) / PAPULE_RADIUS_MM
  const d = oz - q[2]
  const fd = Math.min(1, Math.max(0, (SKIN_MM - d) / (SKIN_MM - EPI_MM)))
  return (papuleAmp * PAPULE_HEIGHT_UM / 1000) * domeProfile(r) * fd
}

/**
 * posePoint(f, p, theta, papuleAmp, { w = 1, rigid = false, anchored = false, lambda = 0, stack = null }) -> posed point
 * (JS twin of sdp_posePoint). The rest point first follows the live layer stack (`stack`, stackLift), then rotates
 * about the (live) orifice and takes the papule lift. `anchored` (the arrector pili): the fully posed point is blended
 * by w with the live rest point raised by `lambda` x the papule there, so the bulge end (w 1) moves and lifts with the
 * follicle while the dermal insertion (w 0) rises less than the skin around it: the contracting muscle draws the
 * dimple of hair-pilosebaceous §4.
 */
export function posePoint(f, p, theta, papuleAmp, { w = 1, rigid = false, anchored = false, lambda = 0, stack = null } = {}) {
  const o = f.orifice
  const oz = o[2] + stackLift(stack, o[2], true)
  const pl = [p[0], p[1], p[2] + stackLift(stack, p[2], rigid)]
  if (anchored) {
    // rest point raised by `lambda` of the papule there (the rest of the papule height is the dimple)
    const q = posePoint(f, p, theta, papuleAmp, { w: 1, rigid, stack })
    const r = [pl[0], pl[1], pl[2] + liftAt(f, pl, papuleAmp, false, oz) * lambda]
    return [r[0] + (q[0] - r[0]) * w, r[1] + (q[1] - r[1]) * w, r[2] + (q[2] - r[2]) * w]
  }
  const v = [pl[0] - o[0], pl[1] - o[1], pl[2] - oz]
  const u2 = rigid ? 0 : ((p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2 + (p[2] - o[2]) ** 2) / (FLEX_MM * FLEX_MM)
  const r = rot(v, rotAxis(f), theta / (1 + u2 * u2 * u2))
  const q = [pl[0] + (o[0] + r[0] - pl[0]) * w, pl[1] + (o[1] + r[1] - pl[1]) * w, pl[2] + (oz + r[2] - pl[2]) * w]
  q[2] += liftAt(f, q, papuleAmp, rigid, oz)
  return q
}

/** Rotate a direction with follicle i (normals, tangents). */
export const poseDir = (f, d, theta) => rot(d, rotAxis(f), theta)
