// src/core/state.js — TissueState v1 helpers (SPEC §5.4): baselineState, addZone, cloneState, finalizeState,
// diffState, packState, hashZone, stableStringify. Pure, Node-importable.

import { FIELDS, MAX_ZONES, ZONE_MASK_NAMES, ZONE_PROFILE_NAMES, WOUND_KIND_NAMES, WOUND_PROFILE_NAMES, PALETTE_NAMES, MICROTOME_AXIS_NAMES } from './contract.js'
import { defaultFields, LEAVES, cloneJson } from './fields.js'
import { packStateCore, STATE_TEX_FLOATS, SPOTS_MAX } from './pack.js'
import { follicleApm, invalidateFollicleApm } from './bumps.js'
import { follicleIndex } from './layout.js'
import { formatSec } from './timeline-math.js'

export { defaultFields, cloneJson, getPath, setPath } from './fields.js'

/** Dev mode: Vite dev server / Node (true); production bundle (false). */
export const DEV = (() => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.DEV === 'boolean') return import.meta.env.DEV
  } catch {
    // fallthrough
  }
  return true
})()

export const DEFAULT_SETTINGS = Object.freeze({
  hypodermisMm: 3.5, palette: 'living', glass: false, microtome: null, showRare: false, quality: 'auto', reducedMotion: false,
})

/** Only the §5.4 settings keys enter the state (LEAD RESOLUTION LR-9): UI-only settings such as `autoCamera` live in
 * ctx.settings and never reach state.settings, hashes or determinism checks. */
function stateSettings(settings) {
  const out = {}
  for (const k of Object.keys(DEFAULT_SETTINGS)) out[k] = settings && settings[k] !== undefined ? cloneJson(settings[k]) : DEFAULT_SETTINGS[k]
  return out
}

/** baselineState(settings) — exactly the §5.4 defaults; the §5.4 settings keys are copied (read-only for scenarios). */
export function baselineState(settings = {}) {
  return {
    version: 1,
    settings: stateSettings(settings),
    clock: { t: 0, sec: 0, label: '' },
    zones: [{ id: 'Z0', mask: { kind: 'all' }, fields: defaultFields() }],
    wound: null,
    particles: [],
    gauges: [],
    highlights: [],
    props: {},
    view: null,
    magnifier: null,
    overrides: { glass: null, microtome: null, palette: null },
    overlays: { rstl: false },
    caption: '',
    keyframeIndex: -1,
  }
}

/** Append a masked zone with fresh default fields and return it (scenario helper). */
export function addZone(state, { id, label = '', mask, feather = 0, profile = 'flat' }) {
  const zone = { id, label, mask: cloneJson(mask), feather, profile, fields: defaultFields() }
  state.zones.push(zone)
  return zone
}

/** Zone by id (or undefined). */
export const getZone = (state, id) => state.zones.find((z) => z.id === id)

export const cloneState = (s) => cloneJson(s)

/** JSON with sorted object keys (arrays keep order); -0 -> 0; non-finite numbers rejected. */
export function stableStringify(v) {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`stableStringify: non-finite number ${v}`)
    return JSON.stringify(Object.is(v, -0) ? 0 : v)
  }
  if (typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v)
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']'
  if (typeof v === 'object') {
    const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort()
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}'
  }
  throw new Error(`stableStringify: unsupported ${typeof v}`)
}

/** FNV-1a 32-bit hash of a string, as 8 hex digits. */
export function hashString(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

/** Stable hash of a zone (id, label, mask, feather, profile, fields). */
export function hashZone(zone) {
  const { hash, ...rest } = zone
  return hashString(stableStringify(rest))
}

/** Stable hash of a whole state (dirty info is never part of a state). */
export const hashState = (state) => hashString(stableStringify(state))

function warn(msg) {
  if (DEV && typeof console !== 'undefined') console.warn(`[skin-deep] ${msg}`)
}
function fail(msg) {
  if (DEV) throw new Error(`finalizeState: ${msg}`)
  warn(msg)
}

function clampField(fields, leaf, zoneId) {
  const v = leaf.get(fields)
  if (leaf.derived) return
  if (v === undefined) {
    leaf.set(fields, cloneJson(leaf.default))
    return
  }
  if (leaf.kind === 'num') {
    if (v === null && leaf.nullable) return
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      fail(`${zoneId}.${leaf.path} is not a finite number (${v})`)
      leaf.set(fields, leaf.default)
      return
    }
    if (v < leaf.min || v > leaf.max) {
      warn(`${zoneId}.${leaf.path} = ${v} clamped to [${leaf.min}, ${leaf.max}]`)
      leaf.set(fields, Math.min(leaf.max, Math.max(leaf.min, v)))
    }
  } else if (leaf.kind === 'enum') {
    if (!leaf.values.includes(v)) {
      fail(`${zoneId}.${leaf.path} = '${v}' is not one of ${leaf.values.join('|')}`)
      leaf.set(fields, leaf.default)
    }
  } else if (leaf.kind === 'bool') {
    if (typeof v !== 'boolean') leaf.set(fields, !!v)
  } else if (leaf.kind === 'array') {
    if (!Array.isArray(v)) {
      fail(`${zoneId}.${leaf.path} is not an array`)
      leaf.set(fields, [])
    } else if (leaf.path === 'follicle.ids') {
      const ok = v.filter((id) => follicleIndex(id) >= 0)
      if (ok.length !== v.length) fail(`${zoneId}.follicle.ids has unknown ids`)
      leaf.set(fields, [...new Set(ok)])
    }
  }
}

function validateMask(z) {
  const m = z.mask
  if (!m || !ZONE_MASK_NAMES.includes(m.kind)) fail(`zone ${z.id}: unknown mask kind '${m?.kind}'`)
  if (m.kind === 'follicles') for (const id of m.ids ?? []) if (follicleIndex(id) < 0) fail(`zone ${z.id}: bad follicle id '${id}'`)
  if (m.kind === 'blob' && (!Number.isInteger(m.seed ?? 0) || (m.seed ?? 0) < 0 || (m.seed ?? 0) >= 2 ** 24)) fail(`zone ${z.id}: blob seed must be an integer in [0, 2^24)`)
  if (z.profile !== undefined && !ZONE_PROFILE_NAMES.includes(z.profile)) fail(`zone ${z.id}: unknown profile '${z.profile}'`)
}

/**
 * finalizeState(state) — pure normalisation after `update` (§5.4): clamps every field to FIELDS, derives
 * epi.spinousLayers, validates zones (unique ids, Z0 first with mask all, <= 5; throws in dev, truncates in
 * production), keeps authored zone order, computes zone.hash, formats clock.label if empty. Returns state.
 */
export function finalizeState(state) {
  if (!Array.isArray(state.zones) || !state.zones.length) fail('state has no zones')
  if (state.zones.length > MAX_ZONES) {
    fail(`${state.zones.length} zones (max ${MAX_ZONES})`)
    state.zones = state.zones.slice(0, MAX_ZONES)
  }
  const z0 = state.zones[0]
  if (z0.id !== 'Z0' || z0.mask?.kind !== 'all') fail("zones[0] must be { id: 'Z0', mask: { kind: 'all' } }")
  const ids = new Set()
  for (const z of state.zones) {
    if (ids.has(z.id)) fail(`duplicate zone id '${z.id}'`)
    ids.add(z.id)
    validateMask(z)
    for (const leaf of LEAVES) clampField(z.fields, leaf, z.id)
    const e = z.fields.epi
    e.spinousLayers = Math.max(2, Math.round((e.viableUm - 12 - 3 * e.granularLayers) / 9)) // §5.3.3
  }
  // pigment spots: at most SPOTS_MAX after the union of all zones (§5.4)
  let spots = 0
  for (const z of state.zones) {
    const sp = z.fields.surface.pigment.spots
    if (spots + sp.length > SPOTS_MAX) {
      warn(`pigment spots beyond ${SPOTS_MAX} dropped`)
      z.fields.surface.pigment.spots = sp.slice(0, Math.max(0, SPOTS_MAX - spots))
    }
    spots += z.fields.surface.pigment.spots.length
  }
  if (state.wound) {
    const w = state.wound
    if (!WOUND_KIND_NAMES.includes(w.kind)) fail(`wound.kind '${w.kind}'`)
    if (!WOUND_PROFILE_NAMES.includes(w.profile)) fail(`wound.profile '${w.profile}'`)
    if (!(w.depthMm > 0) || !(w.widthMm >= 0) || !(w.gapeMm >= 0)) fail('wound depthMm/widthMm/gapeMm invalid')
  }
  const st = state.settings
  if (st) {
    if (!PALETTE_NAMES.includes(st.palette)) fail(`settings.palette '${st.palette}'`)
    if (st.microtome && !MICROTOME_AXIS_NAMES.includes(st.microtome.axis)) fail('settings.microtome.axis')
  }
  if (state.props && hasNonJson(state.props)) fail('state.props must be JSON-serialisable (no THREE objects, no functions)')
  for (const z of state.zones) {
    delete z.hash
    z.hash = hashZone(z)
  }
  if (state.clock && !state.clock.label) state.clock.label = formatSec(state.clock.sec)
  invalidateFollicleApm(state)
  return state
}

function hasNonJson(v) {
  if (v === null) return false
  const t = typeof v
  if (t === 'number') return !Number.isFinite(v)
  if (t === 'string' || t === 'boolean') return false
  if (t !== 'object') return true
  if (Array.isArray(v)) return v.some(hasNonJson)
  const proto = Object.getPrototypeOf(v)
  if (proto !== Object.prototype && proto !== null) return true
  return Object.values(v).some(hasNonJson)
}

const same = (a, b) => stableStringify(a) === stableStringify(b)
const zoneGroupChanged = (pz, nz, key) => !pz || !nz || !same(pz.fields[key], nz.fields[key])

/** diffState(prev, next) -> dirty (§5.11): { zones: [ids], wound, particles, hair, follicle, gauges, highlights,
 * caption, view, magnifier, overrides, overlays, settings, any }. prev may be null (everything dirty). */
export function diffState(prev, next) {
  const all = !prev
  const pz = new Map((prev?.zones ?? []).map((z) => [z.id, z]))
  const nzs = next.zones
  const zones = []
  for (const z of nzs) if (all || pz.get(z.id)?.hash !== z.hash) zones.push(z.id)
  for (const id of pz.keys()) if (!nzs.some((z) => z.id === id)) zones.push(id)
  const anyZone = (key) => all || zones.some((id) => zoneGroupChanged(pz.get(id), nzs.find((z) => z.id === id), key))
  const d = {
    zones,
    wound: all || !same(prev.wound, next.wound) || anyZone('wound'),
    particles: all || !same(prev.particles, next.particles),
    hair: anyZone('hair'),
    follicle: anyZone('follicle'),
    gauges: all || !same(prev.gauges, next.gauges),
    highlights: all || !same(prev.highlights, next.highlights),
    caption: all || prev.caption !== next.caption,
    view: all || !same(prev.view, next.view),
    magnifier: all || !same(prev.magnifier, next.magnifier),
    overrides: all || !same(prev.overrides, next.overrides),
    overlays: all || !same(prev.overlays, next.overlays),
    settings: all || !same(prev.settings, next.settings),
  }
  d.any = d.zones.length > 0 || Object.entries(d).some(([k, v]) => k !== 'zones' && v === true)
  return d
}

/** packState(state, out = new Float32Array(STATE_TEX_FLOATS)) -> uStateTex data (27 x 6 texels, SPEC-ERRATA RV-2 / RV-9) (§5.4; layout documented in pack.js). */
export function packState(state, out = new Float32Array(STATE_TEX_FLOATS)) {
  return packStateCore(state, out, follicleApm(state))
}

/** Every FIELDS leaf path (for coverage checks). */
export const FIELD_PATHS = Object.freeze(FIELDS.map((f) => f.path))
