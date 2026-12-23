// src/core/wound.js — analytic wound cavity SDF and fill classes (SPEC §5.3.4). Pure, Node-importable.
// GLSL twin: glsl/wound.glsl.js (`sd_woundCavity`, `sd_woundFill`). Wound geometry lives in `state.wound`;
// healing quantities are zone fields `f.wound.*`, sampled at the CLOSEST POINT ON THE PATH for the cavity
// shape so both walls share a healing clock when a zone feather crosses the wound.

import { WOUND_FILL } from './contract.js'
import { sampleTissue } from './zones.js'
import { layerStackF } from './layers.js'
import { getLayout } from './layout.js'

const f32 = Math.fround
/** Re-epithelialising sheet: 2-4 cells, 20-40 um (§5.3.4); 30 um used. */
export const EPITHELIUM_SHEET_MM = 0.03
// A flattened leading edge under the crust thickens behind the front.
// Taper length and thickness are visual estimates. Restore the complete
// sheet as the two fronts meet. Open beds retain the usual migration plane.
export function epithelialThickness(bridged, u, hw0, reepi) {
  if (!bridged || reepi >= 1) return EPITHELIUM_SHEET_MM
  const front = hw0 * (1 - reepi)
  const t = Math.max(0, Math.min(1, (u - front) / 0.026))
  const edge = Math.min(1, front / 0.01) * (1 - t * t * (3 - 2 * t))
  return EPITHELIUM_SHEET_MM * (1 - 0.8 * edge)
}
/** Apposed-wound threshold (INT-open a): a cavity whose surface half width hw0 (at the path) is at most this is a
 * closed / apposed wound (sutured laceration 0.01 mm, incision 0.025-0.075 mm; open laceration >= 0.2 mm even fully
 * contracted, graze 2 mm, scratch 0.3 mm). Its narrow cleft fills with clot and the epithelial tongues meet at the
 * SURFACE, beneath the scab / across the apposed edges (robbins "fuse in the midline beneath the surface scab";
 * wounds §5 B/C "epithelium has sealed the surface over the incision"); they never line the cleft floor. Open
 * wounds re-epithelialise over the (granulating) bed from the walls and appendage islands. */
export const EPI_BRIDGE_HALF_MM = 0.1

/** Closest point on the wound segment a-b: { cx, cy, u (distance, mm), t }. */
export function closestOnPath(x, y, w) {
  const ax = w.a[0]
  const ay = w.a[1]
  const dx = w.b[0] - ax
  const dy = w.b[1] - ay
  const l2 = dx * dx + dy * dy
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0
  const cx = ax + t * dx
  const cy = ay + t * dy
  return { cx, cy, u: Math.hypot(x - cx, y - cy), t }
}

// Two parabolic half waves with a quartic correction, in radians.
// Use identical arithmetic in GLSL regardless of device trig precision.
function wallWave(phase) {
  const turns = phase * 0.15915494309
  const t = 2 * (turns - Math.floor(turns + 0.5))
  const b = 4 * t * (1 - Math.abs(t))
  return b * (0.775 + 0.225 * Math.abs(b))
}

// Opposite rims share a small displacement: the measured gape is preserved
// at every station. Relief vanishes with the gap and the blade track stays
// at full depth. These amplitudes are illustrative, not measured anatomy.
export function wallSite(w, x, y) {
  if (w.kind !== 'incision' && w.kind !== 'laceration') return null
  const dx = w.b[0] - w.a[0]
  const dy = w.b[1] - w.a[1]
  const len = Math.max(Math.hypot(dx, dy), 1e-6)
  const a = (dx * (x - w.a[0]) + dy * (y - w.a[1])) / len
  const side = Math.sign(dx * (y - w.a[1]) - dy * (x - w.a[0]))
  const scale = 1 + side * (0.036 * wallWave(3.1 * a) + 0.014 * wallWave(11.7 * a))
  return { a, side, scale }
}

// Strictly increasing deformation of fractional radius. The maximum
// derivative of the perturbation is bounded by 0.36 + 1.01*pi*(2*.055 + 6*.012) < 1.
// Thus each ray from the lip to the floor has exactly one crossing.
function radial(q, site) {
  if (!site || q <= 0 || q >= 1) return q
  const { a, side } = site
  return q + 0.36 * wallWave(2.1 * a - 0.85 + 1.75 * side) * q * (1 - q)
    + 0.055 * wallWave(3.7 * a + 2.9 * side) * wallWave(2 * Math.PI * q)
    + 0.012 * wallWave(8.9 * a + 2.4 * side) * wallWave(6 * Math.PI * q)
}

/** Cavity cross-section shape factor at normalised depth s in [0, 1]. */
export function profileShape(profile, s) {
  const c = Math.min(1, Math.max(0, s))
  if (profile === 'V') return 1 - c
  if (profile === 'U') return Math.sqrt(Math.max(0, 1 - c * c))
  return 1
}

/** Open cavity depth (mm) at the path (LEAD RESOLUTION LR-2): non-scarring regeneration (`wound.regen`, sampled at
 * the closest path point like gape) raises the floor; regen 1 = the defect is gone (normal layer stack). */
export const MIN_CAVITY_MM = 1e-6
export function cavityDepth(w, fPath) {
  return w.depthMm * (1 - Math.min(1, Math.max(0, fPath.wound.regen ?? 0)))
}

/** halfW(d) = 0.5 (widthMm + gape) (1 - contraction) shape(d / depth), gape = fPath.wound.gape * gapeMm,
 * depth = cavityDepth (w.depthMm while regen is 0). */
export function halfWidth(w, fPath, d, site = null) {
  const gape = fPath.wound.gape * w.gapeMm
  const depth = cavityDepth(w, fPath)
  if (!(depth > MIN_CAVITY_MM)) return 0
  const hw = 0.5 * (w.widthMm + gape) * (1 - fPath.wound.contraction)
  const s = Math.max(0, Math.min(1, d / depth))
  // Broad rounded laceration floor and finite slope at the lip.
  const r = w.kind === 'laceration' ? Math.sqrt(Math.sqrt(1 - s)) : profileShape(w.profile, s)
  if (!site || r === 0 || r === 1) return hw * r * (site?.scale ?? 1)
  // Only label placement and the one-time follicle survey need the inverse.
  let lo = 0
  let hi = 1
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) * 0.5
    if (radial(mid, site) < r) lo = mid
    else hi = mid
  }
  return hw * site.scale * (lo + hi) * 0.5
}

/** Depth below the local surface of the cavity floor at lateral distance u (inverse of the shape), or -1. */
export function floorDepth(w, fPath, u, site = null) {
  const hw0 = halfWidth(w, fPath, 0, site)
  if (!(u < hw0)) return -1
  const depth = cavityDepth(w, fPath)
  const q = radial(u / hw0, site)
  if (w.kind === 'laceration') return depth * (1 - q * q * q * q)
  if (w.profile === 'V') return depth * (1 - q)
  if (w.profile === 'U') return depth * Math.sqrt(Math.max(0, 1 - q * q))
  return depth
}

/** Signed distance given the local zTop and path fields (the core shared with GLSL `sd_woundCavityTop`). */
export function woundCavityTop(u, d, w, fPath, site = null) {
  const depth = cavityDepth(w, fPath)
  if (!(depth > MIN_CAVITY_MM)) return Math.max(u, -d, d) // fully regenerated: no open cavity anywhere
  const hw = halfWidth(w, fPath, Math.min(depth, Math.max(0, d)))
  const rim = halfWidth(w, fPath, 0)
  const local = u / (site?.scale ?? 1)
  const adjusted = local < rim ? rim * radial(local / rim, site) : local
  return Math.max(adjusted - hw, -d, d - depth)
}

/** woundCavity(x, y, z, state) -> signed distance (mm), < 0 inside the open cavity (§5.3.4). */
export function woundCavity(x, y, z, state) {
  const w = state.wound
  if (!w) return 1e9
  const p = closestOnPath(x, y, w)
  const fPath = sampleTissue(state, p.cx, p.cy)
  const s = layerStackF(x, y, sampleTissue(state, x, y), state)
  return woundCavityTop(p.u, s.zTop - z, w, fPath, wallSite(w, x, y))
}

let ISLAND_PTS = null
function islandPoints() {
  if (!ISLAND_PTS) {
    const L = getLayout()
    ISLAND_PTS = [...L.follicles.map((f) => [f32(f.orifice[0]), f32(f.orifice[1])]), ...L.eccrine.map((e) => [f32(e.pore[0]), f32(e.pore[1])])]
  }
  return ISLAND_PTS
}

/** True when (x, y) is re-epithelialised: wall fronts advanced reepi * halfW(0), or within islandMm of a follicle
 * orifice / eccrine pore that lies inside the cavity footprint (§5.3.4). */
export function epithelialCover(x, y, u, hw0, w, fPath, f) {
  if (u >= hw0 * (1 - f.wound.reepi)) return true
  const r = f.wound.islandMm
  if (r > 0) {
    for (const [px, py] of islandPoints()) {
      if ((px - x) ** 2 + (py - y) ** 2 >= r * r) continue
      if (closestOnPath(px, py, w).u < halfWidth(w, fPath, 0, wallSite(w, px, py))) return true
    }
  }
  return false
}

/** Collagen level from which a FILLED wound bed (granulation 1) is drawn as (immature) scar (QC CUT-01). */
export const SCAR_COLLAGEN = 0.6
/**
 * woundIsScar(f) -> bool: the SCAR fill class replaces the cavity (QC CUT-01; amends SPEC-ERRATA WP1a-6, which drew it
 * from maturity 0.5 only, so a 30-day paper cut was still beefy-red granulation): collagen > 0 and either maturity >=
 * 0.5, or a bed already filled with granulation (>= 0.999) whose collagen has reached SCAR_COLLAGEN. Incision ~10 d,
 * sutured laceration ~2 wk, open laceration 21 d (bed full); immature-to-mature colour stays with `maturity`. GLSL twin
 * `sd_woundIsScar` (core/glsl/wound.glsl.js); every other copy of the rule must call one of the two.
 */
export function woundIsScar(f) {
  const w = f.wound
  return w.collagen > 0 && (w.maturity >= 0.5 || (w.collagen >= SCAR_COLLAGEN && w.granulation >= 0.999))
}

/**
 * Top of the 30 um epithelial sheet (the migration plane, INT-open a): a mature scar is covered at zTop; a dry wound
 * re-epithelialises under its desiccated layer (bedZ - loss); an apposed wound (hw0 <= EPI_BRIDGE_HALF_MM) at the
 * surface directly under the crust (crustBotZ, = zTop without one); an open moist wound on its bed (bedZ + sheet),
 * never above zTop: a bed filled to the surface carries the sheet in its top 30 um (QC CUT-04).
 * The GLSL twin is `sd_woundEpiTop` (core/glsl/wound.glsl.js); keep the branch order identical.
 */
export function epitheliumTop(scar, dry, bridged, zTop, bedZ, crustBotZ, loss) {
  if (scar) return zTop
  if (dry) return bedZ - loss
  if (bridged) return crustBotZ
  return Math.min(zTop, bedZ + EPITHELIUM_SHEET_MM)
}

/**
 * woundColumn(x, y, state, f?) -> { inFootprint, zTop, floorZ, granTopZ, clotTopZ, crustBotZ, desiccatedBotZ,
 * epiFront, covered, bridged, epiTopZ, surfaceZ } (JS only; bricks and probes). `epiFront` = lateral distance from the path at
 * which each wall's epithelial front stands (0 = closed); `epiTopZ` = top of the epithelial sheet where covered.
 */
export function woundColumn(x, y, state, f = null, stack = null) {
  const w = state.wound
  if (!w) return null
  f = f ?? sampleTissue(state, x, y)
  const s = stack ?? layerStackF(x, y, f, state)
  const p = closestOnPath(x, y, w)
  const fPath = sampleTissue(state, p.cx, p.cy)
  const site = wallSite(w, x, y)
  const hw0 = halfWidth(w, fPath, 0, site)
  const zTop = s.zTop
  const dF = floorDepth(w, fPath, p.u, site)
  const inFootprint = dF >= 0
  const floorZ = inFootprint ? zTop - dF : zTop
  const depth = cavityDepth(w, fPath)
  const granTopZ = zTop - (1 - f.wound.granulation) * depth
  // scar replaces the cavity (SPEC-ERRATA WP1a-6 as amended by QC CUT-01)
  const scar = woundIsScar(f)
  const bedZ = scar ? zTop : Math.max(floorZ, Math.min(zTop, granTopZ))
  // an apposed cleft is a thin fibrin seam between touching walls: its clot fills it to the surface (retraction
  // shrinks an open wound's plug, not a sutured seam), the substrate the bridging epithelium crawls over (INT-open a)
  const bridged = halfWidth(w, fPath, 0) <= EPI_BRIDGE_HALF_MM
  const clotTopZ = bedZ + (zTop - bedZ) * f.wound.clot * (bridged ? 1 : 1 - 0.5 * f.wound.retract)
  const crustBotZ = Math.max(floorZ, zTop - (f.wound.crustUm / 1000) * f.wound.crust)
  const dry = f.wound.plane === 'dry'
  const loss = dry ? f.wound.depthLossUm / 1000 : 0
  const covered = inFootprint && epithelialCover(x, y, p.u, hw0, w, fPath, f)
  const epiTopZ = epitheliumTop(scar, dry, bridged, zTop, bedZ, crustBotZ, loss)
  return {
    inFootprint,
    // Same upper envelope as sda_surfaceZ, including pooled blood. Retain a
    // separate floorZ for the interface between clot and uninjured tissue.
    surfaceZ: !inFootprint || scar || crustBotZ < zTop ? zTop : Math.max(
      clotTopZ,
      !dry && covered ? epiTopZ : bedZ,
      !bridged && depth > 0.3 ? zTop - depth * (1 - Math.min(1, 1.15 * fPath.wound.bleed)) : bedZ,
    ),
    scar,
    zTop,
    floorZ,
    granTopZ,
    bedZ,
    clotTopZ,
    crustBotZ,
    desiccatedBotZ: bedZ - loss,
    bridged,
    epiTopZ,
    epiThickness: epithelialThickness(bridged, p.u, hw0, f.wound.reepi),
    epiFront: hw0 * (1 - f.wound.reepi),
    covered,
    u: p.u,
    hw0,
  }
}

/** woundFillAt(x, y, z, state, f?, stack?) -> WOUND_FILL enum (§5.3.4). */
export function woundFillAt(x, y, z, state, f = null, stack = null) {
  const w = state.wound
  if (!w) return WOUND_FILL.NONE
  const c = woundColumn(x, y, state, f, stack)
  if (!c.inFootprint) return WOUND_FILL.NONE
  f = f ?? sampleTissue(state, x, y)
  return classify(z, c, f)
}

function classify(z, c, f) {
  if (z > c.zTop) return WOUND_FILL.NONE
  if (z >= c.crustBotZ && c.crustBotZ < c.zTop) return WOUND_FILL.CRUST
  const dry = f.wound.plane === 'dry'
  const loss = dry ? f.wound.depthLossUm / 1000 : 0
  if (c.covered) {
    const top = c.epiTopZ
    if (z <= top && z >= top - c.epiThickness) return WOUND_FILL.EPITHELIUM
  }
  if (loss > 0 && !c.scar && z <= c.bedZ && z >= c.bedZ - loss) return WOUND_FILL.DESICCATED
  if (z >= c.floorZ) {
    if (c.scar) return WOUND_FILL.SCAR
    if (z <= c.granTopZ) return WOUND_FILL.GRANULATION
    if (z <= c.clotTopZ) return WOUND_FILL.CLOT
    return WOUND_FILL.CAVITY
  }
  return WOUND_FILL.NONE
}
