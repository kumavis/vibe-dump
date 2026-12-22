// src/scenarios/cut-shared.js — WP8. Helpers shared by the four cut & healing scenarios (SPEC §4.3, §5.10).
// Pure and Node-importable: no window/document/WebGL, no Math.random/Date.now. Scenario modules build a fresh
// TissueState from (sec, variants) only; the helpers here turn keyframe tables into field values, zones, gauges,
// particles, views and label/anchor registrations.

import { kf, clamp, MIN, HOUR, DAY, WEEK } from '../core/timeline-math.js'
import { cloneJson, setPath, getPath } from '../core/fields.js'
import { halfWidth, wallSite, woundColumn, EPITHELIUM_SHEET_MM } from '../core/wound.js'
import { sampleTissue } from '../core/zones.js'
import { layerStack } from '../core/layers.js'
import { PARTICLE } from '../core/contract.js'
import { val, DERIVED } from '../data/anatomy.js'
import { P } from '../data/palette.js'
import { SCENARIO_LABELS } from '../data/labels.js'

export { MIN, HOUR, DAY, WEEK }

const BLOCK_HALF = val('blockDepthMm') / 2 // the block is a 10 mm cube: x, y in [-5, 5] (§1.5)
/** Cut paths run straight across the block and 0.5 mm beyond both side faces (wounds §2: the block sits inside a
 * longer wound, so both side faces show the cross-section). */
export const PATH_HALF_MM = BLOCK_HALF + 0.5

// ---------------------------------------------------------------------------------------------
// Variants (§4.3: `direction` along-arm crosses the RSTL and gapes most; around-arm runs with them)

export const DIRECTION_VARIANT = Object.freeze({
  key: 'direction',
  label: 'Cut direction',
  options: [{ value: 'along-arm', label: 'Along the arm' }, { value: 'around-arm', label: 'Around the arm' }],
  default: 'along-arm',
})
export const isAlong = (variants) => (variants?.direction ?? 'along-arm') === 'along-arm'

/** Path segment for a cut. along-arm: a line along x at y = coord; around-arm: along y at x = coord. */
export function cutPath(variants, coord) {
  return isAlong(variants)
    ? { a: [-PATH_HALF_MM, coord], b: [PATH_HALF_MM, coord] }
    : { a: [coord, -PATH_HALF_MM], b: [coord, PATH_HALF_MM] }
}

// ---------------------------------------------------------------------------------------------
// Views (§5.4: { target, dir, H }; dir = unit vector from target to camera, §1.5)

const fmt = (v) => String(Math.round(v * 1000) / 1000)
const unit = (d) => {
  const l = Math.hypot(d[0], d[1], d[2])
  return [d[0] / l, d[1] / l, d[2] / l].map((v) => Math.round(v * 1e4) / 1e4)
}

/**
 * Anchor ref of the point where the cut leaves the block through the face the default camera sees (§1.5: the
 * distal -x and radial -y faces): along-arm cuts exit the -x face, around-arm cuts the -y face. `offset` moves
 * across the cut (mm), `depthMm` is below the local surface.
 */
export function cutFaceRef(variants, coord, depthMm, offset = 0) {
  const c = fmt(coord + offset)
  return isAlong(variants) ? `face:-x:y=${c}:d=${fmt(depthMm)}` : `face:-y:x=${c}:d=${fmt(depthMm)}`
}

/** Camera direction looking at the cut's exit face, `lift` = how far above the face plane. */
export function cutFaceDir(variants, lift = 0.35, skew = 0.3) {
  return isAlong(variants) ? unit([-1, -skew, lift]) : unit([-skew, -1, lift])
}

export function view(target, dir, H, minWidth) {
  return { target, dir: unit(dir), H, ...(minWidth ? { minWidth } : {}) }
}

/** Default whole-block view (§1.5). */
/** Keyframe meta applies only from the last keyframe (§5.10 rule 3): a keyframe without `magnifier` / `view` clears
 * them, so the cell inset vanished between the keyframes that set it (INTEGRATION, SPEC-ERRATA INT-10). Carry both
 * forward unless a keyframe sets them (explicit null clears), as cond-shared's fillForward does for WP7. */
export function carryForward(kfs) {
  let prev = {}
  return kfs.map((k) => {
    const o = { ...k }
    for (const key of ['view', 'magnifier']) if (o[key] === undefined && prev[key] !== undefined) o[key] = prev[key]
    prev = o
    return o
  })
}

export const BLOCK_VIEW = Object.freeze({ target: [0, 0, -2.5], dir: unit([-0.62, -0.55, 0.56]), H: 20 })

// ---------------------------------------------------------------------------------------------
// Keyframe tracks -> field values

/**
 * Value of one track at `sec`. A track is a constant (number | string | boolean | null), an array of
 * [sec, value] pairs (kf() smoothstep between them, held outside), { pairs, ease } or a function of sec.
 */
export function track(sec, spec) {
  if (typeof spec === 'function') return spec(sec)
  if (Array.isArray(spec)) return kf(sec, spec)
  if (spec && typeof spec === 'object' && Array.isArray(spec.pairs)) return kf(sec, spec.pairs, spec.ease ?? 'smooth')
  return spec
}

/** Write every { 'dotted.path': track } into `fields` at `sec`. */
export function applyTracks(fields, tracks, sec) {
  for (const [path, spec] of Object.entries(tracks)) {
    const v = track(sec, spec)
    if (v !== undefined) setPath(fields, path, v)
  }
  return fields
}

/** Number rounded to 4 decimals (keeps states readable and stable; well inside every FIELDS tolerance). */
export const r4 = (v) => Math.round(v * 1e4) / 1e4

/**
 * A zone whose fields start as a copy of `base` (usually Z0 or the zone it nests in), so a zone only overrides the
 * quantities it is about and never resets the wound fields it shares with Z0 (zones lerp whole field sets, §5.5).
 */
export function derivedZone(state, { id, label = '', mask, feather = 0, profile = 'flat' }, base) {
  const zone = { id, label, mask: cloneJson(mask), feather, profile, fields: cloneJson(base) }
  state.zones.push(zone)
  return zone
}

/** §5.4 shorthand masks. */
export const woundBandMask = (extraMm) => ({ kind: 'woundBand', extraMm })
export const scarBandMask = (wound, w) => ({ kind: 'band', a: [...wound.a], b: [...wound.b], w })

/** max(a, b) of a numeric leaf: a zone shows whichever of its own and its parent's value is larger (erythema). */
export function raise(fields, path, v) {
  const cur = getPath(fields, path)
  if (typeof cur === 'number' && cur > v) return
  setPath(fields, path, v)
}

// ---------------------------------------------------------------------------------------------
// Repair numbers shared by the cuts (SPEC §2.8 "Repair (wounds)")

export const REPAIR = Object.freeze({
  bleedStopIncisionSec: val('bleedingStopIncisionMin') * MIN, // 3 min (robbins)
  bleedStopLacerationSec: val('bleedingStopLacerationMin') * MIN, // 8 min (robbins)
  neutrophilPeakSec: val('neutrophilPeakH') * HOUR, // 36 h (robbins, singer1999)
  macrophagePeakSec: val('macrophagePeakH') * HOUR, // 72 h (robbins)
  reepiOnsetSec: val('reepiOnsetH') * HOUR, // 18 h (martin1997)
  reepiDryMmPerDay: val('reepiMmPerDayDry'), // 0.25 (winter1962)
  reepiMoistMmPerDay: val('reepiMmPerDayMoist'), // 0.5 (winter1962, hinman1963)
  bridgeSec: val('incisionBridgeH') * HOUR, // 36 h (robbins)
  granulationOnsetSec: val('granulationOnsetD') * DAY, // 4 d (robbins)
  angiogenesisPeakSec: val('angiogenesisPeakD') * DAY, // 5 d (robbins)
  myofibroblastPeakSec: val('myofibroblastPeakD') * DAY, // 14 d (hinz2007)
  collagenIIIEarly: val('collagenIIIEarlyFraction'), // 0.35 (robbins)
  collagenIIIAdult: val('collagenIIIFraction'), // 0.12 (bolognia)
  suturesOutSec: val('suturesOutForearmD') * DAY, // 8 d (singer1999)
  sutureDiameterMm: val('sutureDiameterMm'), // 0.15, USP 4-0
  /** tensile strength as [sec, fraction] pairs from §2.8 tensileStrength (robbins, levenson1965) */
  tensilePairs: val('tensileStrength').map(([d, f]) => [d * DAY, f]),
})

// ---------------------------------------------------------------------------------------------
// Gauges (§5.4 { id, label, value, unit, zone?, min, max, marks? })

/** Tensile strength in % of unwounded skin, with the grey 100 % mark it never reaches (wounds §8.9). */
export function tensileGauge(fraction) {
  return { id: 'tensile', label: 'Tensile strength', value: Math.round(fraction * 1000) / 10, unit: '%', min: 0, max: 100, marks: [{ v: 100, label: '100 %' }] }
}

export function coverGauge(id, label, fraction, zone) {
  const g = { id, label, value: Math.round(clamp(fraction, 0, 1) * 1000) / 10, unit: '%', min: 0, max: 100 }
  if (zone) g.zone = zone
  return g
}

// ---------------------------------------------------------------------------------------------
// Particles (§5.8). Emitters are only listed while active; rates are relative and their ratios physical.

export function emitter(kind, region, rate, seed, from, to, zone) {
  const e = { kind, region, rate: Math.round(rate * 100) / 100, seed, from, to }
  if (zone) e.zone = zone
  return e
}
export const PK = PARTICLE

/** Push the emitter if `sec` lies in its window and its rate is positive. */
export function pushActive(list, sec, e) {
  if (sec >= e.from && sec <= e.to && e.rate > 0) list.push(e)
}

// ---------------------------------------------------------------------------------------------
// Timeline phase bands (WP8 deliverable for the WP5 timeline; SPEC-ERRATA WP8-1: def.phases)

export const PHASE_LABELS = Object.freeze({
  haemostasis: 'Haemostasis',
  inflammation: 'Inflammation',
  proliferation: 'Proliferation',
  remodelling: 'Remodelling',
})
export const phase = (id, fromSec, toSec) => ({ id, label: PHASE_LABELS[id], fromSec, toSec })

// ---------------------------------------------------------------------------------------------
// Scenario labels (§3.4) — rows come from data/labels.js SCENARIO_LABELS (WP5); until WP5 lands its table the
// §3.4 text below (verbatim) is used so registration works headless and in partial builds.

const FALLBACK_LABELS = Object.freeze({
  clot: { id: 'clot', text: 'Fibrin clot', description: 'Platelets and fibrin threads trapping red cells.', band: 'cell' },
  scab: { id: 'scab', text: 'Scab', description: 'Dried clot and dead tissue; new skin grows underneath it.', band: 'meso' },
  'epithelial-tongue': { id: 'epithelial-tongue', text: 'Migrating epidermis', description: 'Keratinocytes crawling across the wound bed.', band: 'cell' },
  granulation: { id: 'granulation', text: 'Granulation tissue', description: 'New capillaries, fibroblasts and loose collagen filling the gap.', band: 'meso' },
  myofibroblast: { id: 'myofibroblast', text: 'Myofibroblast', description: 'A fibroblast with muscle-like fibres that pulls wound edges together.', band: 'cell' },
  scar: { id: 'scar', text: 'Scar', description: 'Parallel collagen with no hair, glands or papillae.', band: 'meso' },
  suture: { id: 'suture', text: 'Suture', description: '4-0 monofilament thread.', band: 'macro' },
})

/** Register §3.4 labels; rows = [{ id, anchor, kind }]. Returns the handles (remove them in exit). */
export function registerLabels(ctx, rows, sources = []) {
  const out = []
  if (!ctx?.labels?.register) return out
  for (const r of rows) {
    const row = SCENARIO_LABELS?.[r.id] ?? FALLBACK_LABELS[r.id]
    if (!row) throw new Error(`cut scenarios: no §3.4 label row '${r.id}'`)
    // r.def overrides the row's wording where the scenario's structure differs (scratch: a serous crust, QC CUT-13)
    out.push(ctx.labels.register({ priority: 5, sources, ...row, ...(r.def ?? {}), id: r.id, anchor: r.anchor, kind: r.kind }))
  }
  return out
}

export function removeAll(handles) {
  for (const h of handles.splice(0)) h?.remove?.()
}

// ---------------------------------------------------------------------------------------------
// Named anchors for the scenario labels (§5.9: published in enter, removed in exit). They read the live state
// (ctx.state) so they follow gape, closure and the epithelial front.

/**
 * Publish:
 *   CUT.face@d    point on the cut's exit face, on the path line, d mm below the surface (default 0.05)
 *   CUT.wall@d    the near wall of the open cavity at depth d on the exit face
 *   CUT.front     the epithelial front on the exit face (on the bed, or under the crust)
 *   CUT.crust     top of the crust/scab over the path, on the exit face
 * `coord` = the path's fixed coordinate. Returns the remove functions.
 */
export function publishCutAnchors(ctx, variants, coord) {
  if (!ctx?.anchors?.set) return []
  const along = isAlong(variants)
  const facePoint = (off) => (along ? [-BLOCK_HALF, coord + off] : [coord + off, -BLOCK_HALF])
  const stateNow = () => ctx.state
  const zTopAt = (x, y) => layerStack(x, y, stateNow()).zTop
  const pathFields = () => {
    const s = stateNow()
    const z = s?.zones?.[0]
    return z ? z.fields : null
  }
  const at = (off, depth) => {
    const [x, y] = facePoint(off)
    return [x, y, zTopAt(x, y) - depth]
  }
  const removers = []
  removers.push(ctx.anchors.set('CUT.face', (d) => at(0, typeof d === 'number' ? d : 0.05)))
  removers.push(
    ctx.anchors.set('CUT.wall', (d) => {
      const s = stateNow()
      const f = pathFields()
      if (!s?.wound || !f) return null
      const depth = typeof d === 'number' ? d : 0.5 * s.wound.depthMm
      return at(-halfWidth(s.wound, f, Math.min(depth, s.wound.depthMm), wallSite(s.wound, ...facePoint(-1))), depth)
    }),
  )
  removers.push(
    ctx.anchors.set('CUT.front', () => {
      const s = stateNow()
      const f = pathFields()
      if (!s?.wound || !f) return null
      // the front stands where woundFill draws the sheet (core/wound.js epitheliumTop, INT-open a): at the surface
      // under the crust in an apposed wound (sutured laceration, incision), on the bed of an open moist wound, under
      // the desiccated layer of a dry one. Sampled just inside the front so the column is covered.
      const hw0 = halfWidth(s.wound, f, 0, wallSite(s.wound, ...facePoint(-1)))
      const [x, y] = facePoint(-hw0 * (1 - f.wound.reepi))
      const fl = sampleTissue(s, x, y)
      const c = woundColumn(x, y, s, fl)
      const half = c.inFootprint ? c.epiThickness / 2 : EPITHELIUM_SHEET_MM / 2
      const z = !c.inFootprint ? c.zTop - half : c.epiTopZ - half
      return [x, y, z]
    }),
  )
  removers.push(ctx.anchors.set('CUT.crust', () => at(0, 0)))
  return removers
}

// ---------------------------------------------------------------------------------------------
// Follicles cut by a wound (incision / laceration): pure geometry on the layout (§2.10, §5.3.4).

const TERMINAL_OUTER_MM = val('follicleOuterUm') / 1000 / 2 // 0.07 mm radius (terminal)
const VELLUS_OUTER_MM = TERMINAL_OUTER_MM / 2 // vellus 70 um outer diameter (§2.3 note)

/**
 * For each follicle: the deepest point (mm below the orifice, vertical) at which the wound cavity crosses the
 * follicle AXIS (u <= halfW(d)), using the full gape (fPath.wound.gape = 1). A follicle is "transected" (WP8
 * acceptance) when that depth lies below its bulge (§2.9 bulgeDepthMm = 0.258 mm, terminal; vellus follicles use
 * half their own depth), i.e. it is cut across below the stem-cell niche and cannot regrow. Returns
 * [{ id, cutDepthMm, nicked, transected }] for follicles the cavity touches.
 */
export function cutFollicles(layout, wound) {
  const fPath = { wound: { gape: 1, contraction: 0 } }
  const ax = wound.a[0]
  const ay = wound.a[1]
  const dx = wound.b[0] - ax
  const dy = wound.b[1] - ay
  const l2 = dx * dx + dy * dy
  const out = []
  for (const fol of layout.follicles) {
    const terminal = fol.terminal
    const rOuter = terminal ? TERMINAL_OUTER_MM : VELLUS_OUTER_MM
    const bulgeDepth = terminal ? DERIVED.bulgeDepthMm : 0.5 * fol.baseDepthMm
    let deepestAxis = -1
    let nicked = false
    const n = 64
    for (let i = 0; i <= n; i++) {
      const s = (fol.lengthMm * i) / n
      const px = fol.orifice[0] + fol.axisDir[0] * s
      const py = fol.orifice[1] + fol.axisDir[1] * s
      const d = -fol.axisDir[2] * s // vertical depth below the orifice
      if (d > wound.depthMm) break
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1)
      const u = Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
      const hw = halfWidth(wound, fPath, d, wallSite(wound, px, py))
      if (u <= hw) deepestAxis = d
      if (u <= hw + rOuter) nicked = true
    }
    if (nicked) out.push({ id: fol.id, cutDepthMm: Math.max(0, deepestAxis), nicked, transected: deepestAxis >= bulgeDepth })
  }
  return out
}

/**
 * Follicles a zero-kerf blade cuts across below the bulge: the follicle AXIS crosses the blade plane (the vertical
 * plane through the path) at a depth between its bulge and the wound floor, inside the path's span. Used for the
 * laceration, whose cavity is the gape of the sprung edges rather than removed tissue, so the cavity footprint
 * test of cutFollicles would count follicles the blade never touched. Returns ids.
 */
export function bladeTransected(layout, wound) {
  const ax = wound.a[0]
  const ay = wound.a[1]
  const dx = wound.b[0] - ax
  const dy = wound.b[1] - ay
  const len = Math.hypot(dx, dy)
  const nx = -dy / len // unit normal of the blade plane
  const ny = dx / len
  const out = []
  for (const fol of layout.follicles) {
    const bulgeDepth = fol.terminal ? DERIVED.bulgeDepthMm : 0.5 * fol.baseDepthMm
    const n = 128
    let prev = null
    for (let i = 0; i <= n; i++) {
      const s = (fol.lengthMm * i) / n
      const px = fol.orifice[0] + fol.axisDir[0] * s
      const py = fol.orifice[1] + fol.axisDir[1] * s
      const d = -fol.axisDir[2] * s
      const side = (px - ax) * nx + (py - ay) * ny
      const along = ((px - ax) * dx + (py - ay) * dy) / (len * len)
      if (prev !== null && side * prev <= 0 && d >= bulgeDepth && d <= wound.depthMm && along >= 0 && along <= 1) {
        out.push(fol.id)
        break
      }
      prev = side
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------
// Props colours: palette rows `suture` / `gauze` (data/palette.js, LEAD RESOLUTION LR-12 adopting SPEC-ERRATA WP8-6).

export const PROP_COLOURS = Object.freeze({
  suture: P.suture, // #1F2A44 blue-black 4-0 monofilament
  gauze: P.gauze, // #F7F5F0 white cotton gauze
})

/** Word count of a caption (§4: <= 18 words). */
export const words = (s) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0)
