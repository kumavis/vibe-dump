// src/scenarios/cond-shared.js — WP7. Helpers shared by the six condition scenarios (SPEC §4.2, §5.10).
// Pure helpers (tracks, zones, keyframes, gauges, AJCC staging) are Node-importable; the prop helpers build
// three.js objects only when a scenario's browser-side enter() calls them (three works in Node too).

import { BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial } from 'three'
import { kf, formatSec, WEEK, MONTH, YEAR } from '../core/timeline-math.js'
import { cloneJson, setPath, getPath } from '../core/fields.js'
import { surfaceHeight } from '../core/layers.js'
import { getLayout, follicleIndex } from '../core/layout.js'
import { LOD } from '../core/contract.js'
import { val, DERIVED } from '../data/anatomy.js'
import { SCENARIO_LABELS } from '../data/labels.js'

// ---------------------------------------------------------------------------------------------
// Baseline numbers every condition reads (§2.1, §2.9)

export const SC_UM = val('scThicknessUm') // 18
export const SC_PITCH_UM = DERIVED.corneocytePitchUm // 1.125 um per corneocyte layer
export const VIABLE_UM = val('viableEpidermisUm') // 57
export const EPIDERMIS_UM = val('epidermisTotalUm') // 75
export const SKIN_TOTAL_MM = DERIVED.skinTotalMm // 1.275 (dermis / fat border)
export const CAPILLARY_APEX_UM = val('capillaryApexDepthUm') // 60

// ---------------------------------------------------------------------------------------------
// Tracks: { 'dotted.path': [[sec, value], ...] | constant | (sec) => value }, evaluated with kf() (smoothstep
// between keyframes, held before the first and after the last; §4 "value AT that time").

/** Evaluate one track at sec. */
export function trackValue(track, sec) {
  if (typeof track === 'function') return track(sec)
  if (Array.isArray(track)) return kf(sec, track)
  return track
}

/** Write every track of `tracks` into TissueFields `fields` at sec. */
export function applyTracks(fields, sec, tracks) {
  for (const path of Object.keys(tracks)) setPath(fields, path, trackValue(tracks[path], sec))
  return fields
}

/** sc.layers consistent with sc.thicknessUm at the baseline corneocyte pitch (§5.4 semantics table). */
export const scLayersFor = (thicknessUm) => Math.max(4, Math.round(thicknessUm / SC_PITCH_UM))

/** Set the SC thickness and its corneocyte count together (§5.4: scenarios set both consistently). */
export function setSc(fields, thicknessUm) {
  fields.sc.thicknessUm = thicknessUm
  fields.sc.layers = scLayersFor(thicknessUm)
}

/** Set surface pigment: kind only while the amount is visible (enum switches never flicker at amount 0). */
export function setPigment(fields, kind, amount, extra = {}) {
  const p = fields.surface.pigment
  p.amount = amount
  if (amount > 0 || extra.mottling > 0) p.kind = kind
  for (const k of Object.keys(extra)) p[k] = cloneJson(extra[k])
}

// ---------------------------------------------------------------------------------------------
// Zones (§5.4, §5.5)

/** Append a masked zone whose fields start as a deep copy of `base` (usually Z0's fields, so a lesion inherits
 * the background, e.g. photoaged dermis under an AK). Returns the zone. */
export function addZoneFrom(state, { id, label = '', mask, feather = 0, profile = 'flat' }, base) {
  const zone = { id, label, mask: cloneJson(mask), feather, profile, fields: cloneJson(base ?? state.zones[0].fields) }
  zone.fields.surface.pigment.spots = [] // spots are global positions, unioned over zones (§5.4): only Z0 keeps them
  state.zones.push(zone)
  return zone
}

// ---------------------------------------------------------------------------------------------
// Keyframes

const CARRY = ['view', 'magnifier', 'highlights', 'overrides']

/** Keyframe metadata applies only from the last keyframe (§5.10 rule 3), so a keyframe without a view would
 * clear the view. Carry view / magnifier / highlights / overrides forward unless a keyframe sets them
 * (explicit null clears). Returns new sorted-by-construction objects. */
export function fillForward(kfs) {
  const out = []
  let prev = {}
  for (const k of kfs) {
    const o = { ...k }
    for (const key of CARRY) if (o[key] === undefined && prev[key] !== undefined) o[key] = prev[key]
    out.push(o)
    prev = o
  }
  return out
}

/** Clock labels (formatSec covers most; these read better for the condition clocks). */
export const weekLabel = (sec) => {
  const w = Math.floor(sec / WEEK + 1e-9)
  const d = Math.floor((sec - w * WEEK) / (WEEK / 7) + 1e-9)
  return d ? `Week ${w} \u00b7 day ${d}` : `Week ${w}`
}
export const monthLabel = (sec) => `Month ${Math.floor(sec / MONTH + 1e-9)}`
export const ageLabel = (sec) => `Age ${Math.floor(sec / YEAR + 1e-9)}`
export const relLabel = (prefix, t0) => (sec) => (sec < t0 ? formatSec(sec) : `${prefix} + ${formatSec(sec - t0)}`)

// ---------------------------------------------------------------------------------------------
// Gauges (§5.4 shape: { id, label, value, unit, zone?, min, max, marks?: [{v, label}] })

export function gauge(id, label, value, unit, min, max, extra = {}) {
  return { id, label, value, unit, min, max, ...extra }
}

// ---------------------------------------------------------------------------------------------
// Melanoma staging (§4.2.6; AJCC 8th, gershenwald2017) and depth rules

/** AJCC 8th T category from Breslow thickness (mm, recorded to the nearest 0.1 mm) and ulceration. */
export function ajccT(breslowMm, ulcerated) {
  if (!(breslowMm > 0)) return 'Tis'
  const b = Math.round(breslowMm * 10) / 10
  if (b < 0.8) return ulcerated ? 'T1b' : 'T1a'
  if (b <= 1.0) return 'T1b'
  const sub = ulcerated ? 'b' : 'a'
  if (b <= 2.0) return `T2${sub}`
  if (b <= 4.0) return `T3${sub}`
  return `T4${sub}`
}
/** 0 Tis, 1 T1, 2 T2, 3 T3, 4 T4 (for the gauge needle). */
export const ajccOrdinal = (t) => (t === 'Tis' ? 0 : Number(t[1]))

/** §4.2.6 engine rule: deepest tumour cell below the baseline surface plane (mm), non-ulcerated. Breslow runs
 * from the granular-layer top OVER the lesion, which an exophytic nodule raises by exoUm. */
export const deepestCellBelowPlaneMm = (depthMm, exoUm) => SC_UM / 1000 + depthMm - exoUm / 1000

// ---------------------------------------------------------------------------------------------
// Anchor helpers (pure): approximate world points for keyframe targets and brick pins

/** Point `depthMm` below the baseline surface at (x, y). */
export const pointBelow = (x, y, depthMm) => [x, y, surfaceHeight(x, y) - depthMm]

/** Follicle orifice [x, y, z] of 'Fxx'. */
export function orifice(id) {
  const f = getLayout().follicles[follicleIndex(id)]
  return [f.orifice[0], f.orifice[1], f.orifice[2]]
}

/** Point `mm` along the follicle axis below its orifice. */
export function alongFollicle(id, mm) {
  const f = getLayout().follicles[follicleIndex(id)]
  return [f.orifice[0] + f.axisDir[0] * mm, f.orifice[1] + f.axisDir[1] * mm, f.orifice[2] + f.axisDir[2] * mm]
}

/** Approximate world point of a keyframe target (anchor ref or [x, y, z]) for pinning bricks. Only the refs the
 * WP7 scenarios use are understood ('face:', 'surf:', 'Fxx.orifice', 'Fxx.infundibulum'); others give null. */
export function approxPoint(target) {
  if (Array.isArray(target)) return target.slice(0, 3)
  if (typeof target !== 'string') return null
  let m = /^face:([+-]?)([xy]):([xy])=(-?[\d.]+):d=([\d.]+)$/.exec(target)
  if (m) {
    const s = m[1] === '-' ? -1 : 1
    const x = m[2] === 'x' ? s * 5 : Number(m[4])
    const y = m[2] === 'y' ? s * 5 : Number(m[4])
    return pointBelow(x, y, Number(m[5]))
  }
  m = /^surf:(-?[\d.]+),(-?[\d.]+)$/.exec(target)
  if (m) return pointBelow(Number(m[1]), Number(m[2]), 0)
  m = /^(F\d\d)\.(orifice|infundibulum)$/.exec(target)
  if (m) return m[2] === 'orifice' ? orifice(m[1]) : alongFollicle(m[1], val('infundibulumLengthUm') / 2000)
  return null
}

// ---------------------------------------------------------------------------------------------
// Labels (§3.4, §5.9): WP5's SCENARIO_LABELS row wins; the fallback is the §3.4 text so registration works
// before/without the WP5 data file.

const LABEL_FALLBACK = {
  munro: { text: 'Munro microabscess', description: 'Neutrophils trapped in the scale.', band: 'cell' },
  parakeratosis: { text: 'Parakeratosis', description: 'Dead surface cells that kept their nuclei because they matured too fast.', band: 'cell' },
  spongiosis: { text: 'Spongiosis', description: 'Fluid forcing keratinocytes apart, stretching their desmosomes.', band: 'cell' },
  hyphae: { text: 'Fungal hyphae', description: 'Threads of a dermatophyte fungus feeding only on dead keratin.', band: 'cell' },
  pustule: { text: 'Pustule', description: 'Neutrophils packed into the follicle opening, pierced by the hair.', band: 'meso' },
  'solar-elastosis': { text: 'Solar elastosis', description: 'Tangled, degraded elastic material left by years of UV.', band: 'meso' },
  'grenz-zone': { text: 'Grenz zone', description: 'A thin band of normal collagen spared above the sun damage.', band: 'meso' },
  atypia: { text: 'Atypical keratinocytes', description: 'Mutated cells growing in disorder, starting in the basal layer.', band: 'cell' },
  'keratin-pearl': { text: 'Keratin pearl', description: 'Whorl of keratin inside an invasive cancer nest.', band: 'meso' },
  'naevus-nest': { text: 'Naevus nest', description: 'A tidy cluster of benign mole cells.', band: 'cell' },
  pagetoid: { text: 'Pagetoid melanoma cells', description: 'Single melanoma cells climbing toward the surface.', band: 'cell' },
  breslow: { text: 'Breslow depth', description: 'From the top of the granular layer to the deepest tumour cell.', band: 'meso' },
}
export const WP7_LABEL_IDS = Object.freeze(Object.keys(LABEL_FALLBACK))

/** Register §3.4 labels: rows [{ id, anchor, kind, priority? }] -> { [id]: handle }. */
export function registerLabels(ctx, rows, sources = []) {
  const handles = {}
  if (!ctx?.labels?.register) return handles
  for (const r of rows) {
    const base = { id: r.id, ...LABEL_FALLBACK[r.id], ...(SCENARIO_LABELS?.[r.id] ?? {}) }
    // r.def: extra label fields (text/description/band for a scenario-only label, or a minH/maxH widening)
    handles[r.id] = ctx.labels.register({ priority: 6, sources, ...base, ...(r.def ?? {}), id: r.id, anchor: r.anchor, kind: r.kind, ...(r.priority ? { priority: r.priority } : {}) })
  }
  return handles
}

/** Remove every handle (labels: .remove(); pins/anchors: functions). Returns an empty object/array to reassign. */
export function releaseAll(handles) {
  if (!handles) return
  for (const h of Array.isArray(handles) ? handles : Object.values(handles)) {
    if (typeof h === 'function') h()
    else h?.remove?.()
  }
}

/** Pin bricks at the scenario's magnifier targets (§5.6 pinRegion) so the cell view is live. */
export function pinTargets(ctx, scenarioId, kfs) {
  const pins = []
  if (!ctx?.micro?.pinRegion) return pins
  const seen = new Set()
  for (const k of kfs) {
    const m = k.magnifier
    if (!m) continue
    const p = approxPoint(m.target)
    if (!p) continue
    const key = p.map((v) => v.toFixed(3)).join(',')
    if (seen.has(key)) continue
    seen.add(key)
    pins.push(ctx.micro.pinRegion({ center: p, radius: 0.6 * m.H, id: `${scenarioId}:${pins.length}` }))
  }
  return pins
}

/** Toggle label visibility from a predicate map { id: boolean } (browser pose only). */
export function showLabels(handles, vis) {
  for (const id of Object.keys(vis)) handles?.[id]?.setVisible?.(!!vis[id])
}

// ---------------------------------------------------------------------------------------------
// Props (browser: created in enter, posed in pose, disposed in exit; §5.10 rule 6, layers 4)

const MATERIALS = new Map()
/** Shared line material per colour, created once and never disposed, so entering a scenario again never
 * compiles a new program (§6 general acceptance: no material created per scenario switch). */
export function lineMaterial(hex, depthTest = false) {
  const key = `${hex}|${depthTest}`
  let m = MATERIALS.get(key)
  if (!m) {
    m = new LineBasicMaterial({ color: hex, transparent: true, opacity: 0.9, depthTest, depthWrite: false, toneMapped: false })
    MATERIALS.set(key, m)
  }
  return m
}

/** Boot warm-up objects (LEAD RESOLUTION LR-14): one LineSegments per shared line material [hex, depthTest] a
 * scenario uses, so its first entry compiles no program (def.warmup, SPEC-ERRATA WP1b-13). */
export function lineWarmup(list) {
  return list.map(([hex, depthTest]) => {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(new Float32Array(6), 3))
    const obj = new LineSegments(geo, lineMaterial(hex, depthTest))
    obj.layers.set(LOD.PROPS)
    obj.frustumCulled = false
    return obj
  })
}

/** A LineSegments prop with `n` segments on the props layer; set(i, a, b) moves segment i. depthTest false = an
 * x-ray ruler drawn through the tissue (the Breslow probe); true = a mark on a block face. */
export function makeSegments(n, hex, name, { depthTest = false } = {}) {
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(new Float32Array(n * 6), 3))
  const obj = new LineSegments(geo, lineMaterial(hex, depthTest))
  obj.name = name
  obj.layers.set(LOD.PROPS)
  obj.renderOrder = 10
  obj.frustumCulled = false
  const pos = geo.getAttribute('position')
  return {
    obj,
    set(i, a, b) {
      pos.setXYZ(2 * i, a[0], a[1], a[2])
      pos.setXYZ(2 * i + 1, b[0], b[1], b[2])
      pos.needsUpdate = true
    },
    dispose() {
      obj.removeFromParent()
      geo.dispose()
    },
  }
}

/** Effective microtome for `state` (overrides ?? settings, §5.4). Equal to ctx.display.microtome since LEAD
 * RESOLUTION LR-10 (the engine now resolves ctx.display before pose); kept as a pure function of the state. */
export const microtomeOf = (ctx, state) => state?.overrides?.microtome ?? (ctx?.settings ?? state?.settings)?.microtome ?? null

const HALF = 5 // block half-size (mm, §1.1)
// lines sit 10 um in front of the face they mark: the section faces use polygonOffset (-1, -1, §5.7), which at
// grazing views pulls them more than a 2 um gap toward the camera and broke the lines into dashes. 10 um is
// below one pixel at block zoom.
const FACE_GAP_MM = 0.01

/** Horizontal depth lines, `depthsMm` below the granular-layer top of the adjacent normal epidermis (the §2.1
 * baseline plane minus the SC), drawn 10 um in front of a visible face. `fit(microtome, { preferCap })` (call it
 * from pose with `ctx.display.microtome`) keeps them on tissue: without a cut they cross the radial (-y) face; an
 * x cut (which keeps x >= pos) trims them to the kept part of that face, or with `preferCap` moves them onto the
 * cut face itself; a y cut removes the radial face, so they move onto the cap. Never left hanging in air. */
export function makeFaceDepthLines(depthsMm, hex, name) {
  const s = makeSegments(depthsMm.length, hex, name, { depthTest: true })
  const zs = depthsMm.map((d) => -(SC_UM / 1000 + d))
  let ends = null
  let onCut = null // { axis, pos } while the lines sit on a microtome cut (their air gap is in the removed half)
  const draw = (a, b, cut = null) => {
    ends = [a, b]
    onCut = cut
    zs.forEach((z, i) => s.set(i, [a[0], a[1], z], [b[0], b[1], z]))
  }
  /** World point a fraction `u` along line i (an on-model label anchor, QC UX-15), or null when not drawn. */
  // On a cut the lines float 10 um in the REMOVED half, where labels are culled: the anchor moves onto the kept side.
  s.pointOn = (i, u = 0.9) => {
    if (!visible || !ends || s.obj.visible === false) return null
    const p = [ends[0][0] + (ends[1][0] - ends[0][0]) * u, ends[0][1] + (ends[1][1] - ends[0][1]) * u, zs[i]]
    if (onCut) p[onCut.axis === 'x' ? 0 : 1] = onCut.pos + 0.0005
    return p
  }
  let key = null
  let visible = true
  // returns whether the lines have a face to sit on; the caller ANDs it into obj.visible
  s.fit = (microtome, { preferCap = false } = {}) => {
    const m = microtome && (microtome.axis === 'x' || microtome.axis === 'y') && Number.isFinite(microtome.pos) ? microtome : null
    const k = m ? `${m.axis}:${m.pos}:${preferCap}` : 'none'
    if (k === key) return visible
    key = k
    visible = true
    const pos = m ? Math.min(HALF, Math.max(-HALF, m.pos)) : -HALF
    if (!m || (m.axis === 'y' && pos <= -HALF)) {
      draw([-HALF, -HALF - FACE_GAP_MM], [HALF, -HALF - FACE_GAP_MM])
    } else if (m.axis === 'y') {
      visible = pos < HALF
      draw([-HALF, pos - FACE_GAP_MM], [HALF, pos - FACE_GAP_MM], { axis: 'y', pos })
    } else if (preferCap && pos > -HALF) {
      visible = pos < HALF
      draw([pos - FACE_GAP_MM, -HALF], [pos - FACE_GAP_MM, HALF], { axis: 'x', pos })
    } else {
      visible = pos < HALF
      draw([pos, -HALF - FACE_GAP_MM], [HALF, -HALF - FACE_GAP_MM])
    }
    return visible
  }
  s.fit(null)
  return s
}

export { getPath }
