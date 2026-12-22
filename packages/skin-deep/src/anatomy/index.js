// src/anatomy/index.js — WP2 entry points (SPEC §5.17): buildMacro, updateMacro, onViewMacro, onFrameMacro.
//
// buildMacro(ctx):
//   1. macroData(layout)    pure geometry data of every macro structure, from ctx.layout (never re-placed, §2.10)
//   2. registerMacro(ctx)   capsules (section shader + picking), anchors (§3 references owned by WP2), the `loop:`
//                           resolver and the §2.10 inventory rows. Runs on the headless ctx too (tools/check-wp2.mjs).
//   3. meshes (browser only): block faces + microtome cap (SectionMaterial), the GPU-displaced skin surface + detail
//      patch, and the Glass-mode interior (plexuses, vertical pairs, loops, vein, lymphatics, nerves, receptors,
//      108 eccrine glands, DEJ sheet, fat septa, fasciae, muscle floor), the capsule pick provider.
// updateMacro(ctx, state, dirty): display (glass / microtome / palette via ctx.display), the hypodermis slider (fat
//   seed texture; meshes remap on the GPU through sd_remapDepth), the rare-structures toggle, the RSTL overlay. Every
//   zone / wound field is read on the GPU from uStateTex, so scenario changes cost no CPU work here.

import { Group, Vector3 } from 'three'
import { INVENTORY, KIND, KIND_NAMES } from '../core/contract.js'
import { remapDepth } from '../core/layers.js'
import { buildBlock } from './block.js'
import { createSectionMaterial, createSectionGlassMaterial, createFatTexture } from './section-material.js'
import { buildSurface } from './surface.js'
import { buildDejSheet } from './dej-sheet.js'
import { hypodermisData, registerHypodermis, buildHypodermis } from './hypodermis.js'
import { buildMuscle } from './muscle.js'
import { vesselsData, registerVessels, buildVessels } from './vessels.js'
import { lymphaticsData, registerLymphatics, buildLymphatics } from './lymphatics.js'
import { nervesData, registerNerves, buildNerves } from './nerves.js'
import { receptorsData, registerReceptors, buildReceptors } from './receptors.js'
import { eccrineData, registerEccrine, buildEccrine } from './eccrine.js'

const DATA = new WeakMap()
// per-ctx build results (SPEC §5.16: nothing may be hung on ctx outside the listed slots)
const BUILT = new WeakMap()
/** The WP2 build of a ctx (meshes, materials, capsule list), for tools and debugging. */
export const macroOf = (ctx) => BUILT.get(ctx) ?? null

/** Pure geometry data of the macro anatomy for a layout (cached per layout object). */
export function macroData(layout) {
  let d = DATA.get(layout)
  if (!d) {
    d = {
      eccrine: eccrineData(layout),
      vessels: vesselsData(layout),
      lymph: lymphaticsData(layout),
      nerves: nervesData(layout),
      receptors: receptorsData(layout),
      hypodermis: hypodermisData(layout),
    }
    DATA.set(layout, d)
  }
  return d
}

/**
 * registerMacro(ctx, data?) -> { capsules } : capsules, anchors, inventory of every WP2 structure. Capsules use
 * baseline coordinates (h = 3.5) and are registered once (LEAD RESOLUTION LR-3). Returns WP2's own capsule list
 * (for the pick provider and the check script).
 */
export function registerMacro(ctx, data = macroData(ctx.layout)) {
  const own = []
  const addCap = (c) => {
    ctx.capsules.add(c)
    own.push(c)
  }
  registerEccrine(ctx, data.eccrine, addCap)
  registerVessels(ctx, data.vessels, addCap)
  registerLymphatics(ctx, data.lymph, addCap)
  registerNerves(ctx, data.nerves, addCap)
  registerReceptors(ctx, data.receptors, addCap)
  registerHypodermis(ctx)
  return { capsules: own }
}

// ---------------------------------------------------------------------------------------------
// Pick provider (§5.7): WP2 capsule structures, in Glass mode only (otherwise the faces and surface are opaque and the
// analytic pick already reports the layer and the capsule under the hit).

function rayCapsule(o, d, a, b, r) {
  // closest approach between the ray o + t d (t >= 0) and the segment a-b; hit if the distance <= r
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const w = [o[0] - a[0], o[1] - a[1], o[2] - a[2]]
  const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2]
  const ud = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]
  const uw = u[0] * w[0] + u[1] * w[1] + u[2] * w[2]
  const dw = d[0] * w[0] + d[1] * w[1] + d[2] * w[2]
  const den = uu - ud * ud
  let s = den > 1e-12 ? (uw - ud * dw) / den : 0
  s = Math.max(0, Math.min(1, s))
  const cp = [a[0] + u[0] * s, a[1] + u[1] * s, a[2] + u[2] * s]
  const t = Math.max(0, (cp[0] - o[0]) * d[0] + (cp[1] - o[1]) * d[1] + (cp[2] - o[2]) * d[2])
  const q = [o[0] + d[0] * t - cp[0], o[1] + d[1] * t - cp[1], o[2] + d[2] * t - cp[2]]
  const dist2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2]
  if (dist2 > r * r) return null
  const back = Math.sqrt(Math.max(0, r * r - dist2))
  const th = Math.max(0, t - back)
  const p = [o[0] + d[0] * th, o[1] + d[1] * th, o[2] + d[2] * th]
  return { t: th, point: p, axisPoint: cp }
}

function makePickProvider(ctx, caps) {
  return (ray, maxT) => {
    if (!ctx.display?.glass) return null
    const o = ray.origin.toArray()
    const d = ray.direction.toArray()
    const h = ctx.state?.settings?.hypodermisMm ?? 3.5
    const rare = !!ctx.settings?.showRare
    let best = null
    for (const c of caps) {
      if (c.kind === KIND.PACINIAN && !rare) continue
      const a = [c.a[0], c.a[1], remapDepth(c.a[2], h, c.a[0], c.a[1])]
      const b = [c.b[0], c.b[1], remapDepth(c.b[2], h, c.b[0], c.b[1])]
      const hit = rayCapsule(o, d, a, b, Math.max(c.ra, c.rb))
      if (!hit || hit.t >= maxT || (best && hit.t >= best.t)) continue
      best = { ...hit, c }
    }
    if (!best) return null
    const n = new Vector3(...best.point).sub(new Vector3(...best.axisPoint)).normalize().toArray()
    return { t: best.t, point: best.point, normal: n, layer: null, structureId: best.c.id, kind: KIND_NAMES[best.c.kind], provider: 'WP2' }
  }
}

// ---------------------------------------------------------------------------------------------

/** async buildMacro(ctx) (§5.17). */
export async function buildMacro(ctx) {
  const data = macroData(ctx.layout)
  const reg = registerMacro(ctx, data)
  if (!ctx.renderer || !ctx.scene) return
  const group = new Group()
  group.name = 'macro-anatomy'
  ctx.scene.add(group)
  const fat = createFatTexture(ctx.layout)
  const section = createSectionMaterial(ctx, { fat })
  const glass = createSectionGlassMaterial(ctx)
  const block = buildBlock(ctx, group, { section, glass })
  const surface = buildSurface(ctx, group)
  const dej = buildDejSheet(ctx, group)
  const hyp = buildHypodermis(ctx, group, data.hypodermis)
  const muscle = buildMuscle(ctx, group)
  const vessels = buildVessels(ctx, group, data.vessels)
  const lymph = buildLymphatics(ctx, group, data.lymph)
  const nerves = buildNerves(ctx, group, data.nerves)
  const receptors = buildReceptors(ctx, group, data.receptors)
  const eccrine = buildEccrine(ctx, group, data.eccrine)
  const interior = [...dej.meshes, ...hyp.meshes, ...muscle.meshes, ...vessels.meshes, ...lymph.meshes, ...nerves.meshes, ...receptors.meshes, ...eccrine.meshes]
  const removePick = ctx.pick.addProvider(makePickProvider(ctx, reg.capsules))
  BUILT.set(ctx, {
    group, block, surface, dej, vessels, fat, interior, rare: receptors.rare, removePick,
    capsules: reg.capsules,
    triangles: { surface: surface.triangles, hypodermis: hyp.triangles, vessels: vessels.triangles, lymph: lymph.triangles, nerves: nerves.triangles, receptors: receptors.triangles, eccrine: eccrine.triangles },
    last: { glass: null, h: null, rare: null },
  })
  ctx.render?.onDisplayPass?.((display) => applyDisplay(ctx, ctx.state, display))
  applyDisplay(ctx, ctx.state)
}

function applyDisplay(ctx, state, d = ctx.display ?? {}) {
  const M = BUILT.get(ctx)
  if (!M) return
  const glass = !!d.glass
  const rare = !!ctx.settings?.showRare
  const h = state?.settings?.hypodermisMm ?? ctx.settings?.hypodermisMm ?? 3.5
  const L = M.last
  M.block.update(d)
  M.surface.update(state, d)
  if (glass !== L.glass || rare !== L.rare) {
    for (const m of M.interior) m.visible = glass
    for (const m of M.rare) m.visible = glass && rare
  }
  if (rare !== L.rare) ctx.inventory.set(INVENTORY.pacinian, rare ? 1 : 0)
  if (h !== L.h) M.fat.update(h)
  L.glass = glass
  L.rare = rare
  L.h = h
}

/** updateMacro(ctx, state, dirty) (§5.17): display, slider and overlay changes; idempotent, allocation-free. */
export function updateMacro(ctx, state, dirty) {
  if (!BUILT.has(ctx)) return
  if (!dirty || dirty.settings || dirty.overrides || dirty.overlays || dirty.any) applyDisplay(ctx, state)
}

/** onViewMacro(ctx, view) (§5.17): detail patch, DEJ sheet patch and near-target capillary loops per viewport. */
export function onViewMacro(ctx, view) {
  const M = BUILT.get(ctx)
  if (!M || !view?.target) return
  M.surface.onView(view)
  M.dej.onView(view)
  M.vessels.onView(view)
}

/** onFrameMacro(ctx, dtMs, animT) (§5.17): nothing animates on the CPU (all state is on the GPU). */
export function onFrameMacro(ctx, dtMs, animT) {}
