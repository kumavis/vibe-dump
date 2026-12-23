// src/core/pick.js — WP1. Analytic picking (§5.7). three's Raycaster cannot see GPU-displaced or
// tissue-coordinate geometry, so the block is intersected analytically: the five block faces exactly, the top
// surface (layerStack().zTop incl. the wound cavity) by ray marching + bisection, the microtome cut face from its
// plane. Registered providers (WP2 capsules in Glass mode, WP3 hairs/follicles, WP4 live cells) are then asked
// for a nearer hit. Also exports the solid-tissue tests the camera uses for keep-outside and the near plane.

import { Ray, Vector3, Vector2 } from 'three'
import { EVENTS } from './contract.js'
import { layerStack, layerAt } from './layers.js'
import { woundColumn } from './wound.js'
import { LAYER_NAMES } from './contract.js'

const HALF = 5
const BOTTOM = -10

/** Microtome removed half-space: coordinate < pos along its axis (SPEC-ERRATA WP1b-2). */
export function microtomeRemoved(p, microtome) {
  if (!microtome) return false
  const c = microtome.axis === 'y' ? p[1] : p[0]
  return c < microtome.pos
}

/**
 * createSolid(getState, getDisplay) -> solid tests on the current state:
 *   zTop(x, y)             local surface (analytic layer stack)
 *   surfaceZ(x, y)        visible surface including the wound bed and clot
 *   inside(x, y, z)        point in tissue (block minus unfilled cavity minus microtome half-space)
 *   zTopMax                bound on the surface height over the block (recomputed by refresh())
 *   crossing(o, d, t0, t1, wantInside, step) first t in [t0, t1] where inside() == wantInside (march + bisect)
 */
export function createSolid(getState, getDisplay) {
  let zTopMax = 0.05
  const solid = {
    get zTopMax() {
      return zTopMax
    },
    zTop(x, y) {
      return layerStack(x, y, getState()).zTop
    },
    surfaceZ(x, y) {
      const s = getState()
      return s.wound ? woundColumn(x, y, s).surfaceZ : layerStack(x, y, s).zTop
    },
    inside(x, y, z) {
      if (x < -HALF || x > HALF || y < -HALF || y > HALF || z < BOTTOM || z > zTopMax) return false
      const s = getState()
      const micro = getDisplay()?.microtome
      if (micro && (micro.axis === 'y' ? y : x) < micro.pos) return false // microtomeRemoved, inlined (hot path)
      const stack = layerStack(x, y, s)
      if (z > stack.zTop) return false
      return !s.wound || z <= woundColumn(x, y, s, null, stack).surfaceZ
    },
    /** recompute the surface bound after a state change (zones/wound/settings dirty) */
    refresh() {
      const s = getState()
      let m = -1
      const N = 17
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) m = Math.max(m, layerStack(-HALF + (10 * i) / (N - 1), -HALF + (10 * j) / (N - 1), s).zTop)
      // the grid can miss narrow bumps (goosebump papules 1 mm wide, domes): add a margin proportional to the
      // largest elevation any zone asks for, plus the papule height when any zone sets apm
      let elev = 0
      let apm = 0
      for (const z of s.zones) {
        elev = Math.max(elev, z.fields.surface.extraElevUm + z.fields.sc.thicknessUm)
        apm = Math.max(apm, z.fields.hair.apm)
      }
      zTopMax = m + 0.02 + 0.3 * (elev / 1000) + (apm > 0 ? 0.16 : 0)
    },
    crossing(o, d, t0, t1, wantInside, step) {
      const at = (t) => solid.inside(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t) === wantInside
      if (t1 <= t0) return null
      if (at(t0)) return t0
      const n = Math.min(20000, Math.ceil((t1 - t0) / step))
      const dt = (t1 - t0) / n
      let prev = t0
      for (let k = 1; k <= n; k++) {
        const t = t0 + k * dt
        if (at(t)) {
          let a = prev
          let b = t
          for (let it = 0; it < 40 && b - a > 1e-7; it++) {
            const m = 0.5 * (a + b)
            if (at(m)) b = m
            else a = m
          }
          return b
        }
        prev = t
      }
      return null
    },
  }
  return solid
}

/** Slab intersection of a ray with the AABB [-5,5]^2 x [-10, top]: [tEnter, tExit] or null. */
export function rayBox(o, d, top) {
  let t0 = 0
  let t1 = Infinity
  const lo = [-HALF, -HALF, BOTTOM]
  const hi = [HALF, HALF, top]
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-12) {
      if (o[a] < lo[a] || o[a] > hi[a]) return null
      continue
    }
    let ta = (lo[a] - o[a]) / d[a]
    let tb = (hi[a] - o[a]) / d[a]
    if (ta > tb) [ta, tb] = [tb, ta]
    t0 = Math.max(t0, ta)
    t1 = Math.min(t1, tb)
    if (t0 > t1) return null
  }
  return [t0, t1]
}

/** Euclidean distance from p to the AABB [-5,5]^2 x [-10, top] (0 inside). */
export function distToBox(p, top) {
  const dx = Math.max(-HALF - p[0], 0, p[0] - HALF)
  const dy = Math.max(-HALF - p[1], 0, p[1] - HALF)
  const dz = Math.max(BOTTOM - p[2], 0, p[2] - top)
  return Math.hypot(dx, dy, dz)
}

/**
 * Analytic hit of a ray (origin o, unit dir d) on the tissue solid: { t, point, normal, kind } or null.
 * `step` is the march step in mm along the ray (about one pixel at the hit distance is plenty).
 */
export function intersectSolid(solid, o, d, { step = 0.005, maxT = Infinity, microtome = null } = {}) {
  const span = rayBox(o, d, solid.zTopMax)
  if (!span) return null
  const t1 = Math.min(span[1], maxT)
  const t = solid.crossing(o, d, span[0], t1, true, Math.max(2e-4, step))
  if (t === null) return null
  const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]
  const tol = Math.max(1e-5, step * 0.01)
  let normal = null
  let kind = 'surface'
  if (microtome) {
    const ax = microtome.axis === 'y' ? 1 : 0
    if (Math.abs(p[ax] - microtome.pos) < tol + 1e-6) {
      normal = ax === 0 ? [-1, 0, 0] : [0, -1, 0]
      kind = 'microtome'
    }
  }
  if (!normal) {
    if (Math.abs(p[0] + HALF) < tol) normal = [-1, 0, 0]
    else if (Math.abs(p[0] - HALF) < tol) normal = [1, 0, 0]
    else if (Math.abs(p[1] + HALF) < tol) normal = [0, -1, 0]
    else if (Math.abs(p[1] - HALF) < tol) normal = [0, 1, 0]
    else if (Math.abs(p[2] - BOTTOM) < tol) normal = [0, 0, -1]
    if (normal) kind = 'face'
  }
  if (!normal) {
    // top surface (or wound bed): gradient of zTop by central differences
    const e = Math.max(1e-4, step * 0.5)
    const height = solid.surfaceZ ?? solid.zTop
    const gx = (height(p[0] + e, p[1]) - height(p[0] - e, p[1])) / (2 * e)
    const gy = (height(p[0], p[1] + e) - height(p[0], p[1] - e)) / (2 * e)
    const n = Math.hypot(gx, gy, 1)
    normal = [-gx / n, -gy / n, 1 / n]
    if (p[2] < solid.zTop(p[0], p[1]) - 1e-4) kind = 'wound'
  }
  return { t, point: p, normal, kind }
}

/**
 * createPick(ctx) -> { addProvider(fn) -> remove, at(clientX, clientY) -> hit | null, ray(clientX, clientY),
 * intersect(ray, opts), solid }. A provider is fn(ray: THREE.Ray, maxT) -> { t | distance | point, normal?,
 * layer?, structureId?, provider? } | null; the nearest hit in front of the analytic one wins.
 */
export function createPick(ctx) {
  const providers = new Set()
  const solid = ctx.solid ?? createSolid(() => ctx.state, () => ctx.display)
  const ndc = new Vector2()
  const tmp = new Vector3()

  /** Viewport under a client point (the magnifier when active and under it) and the ray through it. */
  function rayAt(clientX, clientY) {
    const host = ctx.host ?? ctx.renderer?.domElement
    const r = host.getBoundingClientRect()
    const x = clientX - r.left
    const y = clientY - r.top
    const mag = ctx.viewports?.magnifier
    let vp = ctx.viewports?.main
    if (mag?.active && mag.rect && x >= mag.rect.x && x <= mag.rect.x + mag.rect.w && y >= mag.rect.y && y <= mag.rect.y + mag.rect.h) vp = mag
    const rect = vp.rect
    ndc.set(((x - rect.x) / rect.w) * 2 - 1, -((y - rect.y) / rect.h) * 2 + 1)
    const cam = vp.camera
    const ray = new Ray()
    ray.origin.setFromMatrixPosition(cam.matrixWorld)
    tmp.set(ndc.x, ndc.y, 0.5).unproject(cam)
    ray.direction.copy(tmp).sub(ray.origin).normalize()
    return { ray, vp }
  }

  function intersect(ray, { vp = ctx.viewports?.main, providersToo = true } = {}) {
    const o = ray.origin.toArray()
    const d = ray.direction.toArray()
    const mmPerDevPx = vp ? vp.mmPerPx / (vp.pixelRatio ?? 1) : 0.01
    // march step ~ one pixel at the target distance, bounded so a grazing ray across the block stays < ~20k steps
    const step = Math.min(0.01, Math.max(2e-4, mmPerDevPx * 1.5))
    const micro = ctx.display?.microtome ?? null
    const a = intersectSolid(solid, o, d, { step, microtome: micro })
    let best = null
    if (a) {
      const below = a.point.map((v, i) => v - a.normal[i] * 1e-5)
      const la = ctx.state ? layerAt(below[0], below[1], below[2], ctx.state, { capsules: ctx.capsules }) : null
      best = { t: a.t, point: a.point, normal: a.normal, layer: la ? LAYER_NAMES[la.layer] : null, structureId: la?.structureId ?? null, provider: 'analytic', kind: a.kind }
    }
    if (providersToo) {
      // Glass mode (INT-open f, SPEC-ERRATA WP2-9): the analytic shell is translucent, so structures seen through it
      // must win. Providers are offered the whole ray through the block (to its far side) and any provider hit
      // beats the shell, which stays the fallback; hits in the microtome's removed half are not drawn, so skipped.
      const glass = !!ctx.display?.glass && !!a
      const shell = best
      let maxT = best ? best.t : Infinity
      if (glass) {
        const span = rayBox(o, d, solid.zTopMax)
        maxT = span ? span[1] : Infinity
        best = null
      }
      for (const fn of providers) {
        let h = null
        try {
          h = fn(ray, best ? best.t : maxT)
        } catch (e) {
          console.error('[skin-deep] pick provider failed', e)
        }
        if (!h) continue
        const p = h.point ? (Array.isArray(h.point) ? h.point : h.point.toArray()) : null
        const t = h.t ?? h.distance ?? (p ? Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) : null)
        if (t === null || !(t >= 0) || t >= (best ? best.t : maxT)) continue
        const point = p ?? [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]
        if (glass && microtomeRemoved(point, micro)) continue
        const n = h.normal ? (Array.isArray(h.normal) ? h.normal : h.normal.toArray()) : d.map((v) => -v)
        best = { t, point, normal: n, layer: h.layer ?? null, structureId: h.structureId ?? null, provider: h.provider ?? 'provider' }
      }
      if (glass && !best) best = shell
    }
    return best
  }

  return {
    solid,
    addProvider(fn) {
      if (typeof fn !== 'function') throw new TypeError('pick.addProvider: fn required')
      providers.add(fn)
      return () => providers.delete(fn)
    },
    ray: rayAt,
    intersect,
    /** pick(clientX, clientY) -> { point, normal, layer, structureId, provider } | null (§5.7) */
    at(clientX, clientY) {
      if (!ctx.viewports?.main) return null
      const { ray, vp } = rayAt(clientX, clientY)
      const h = intersect(ray, { vp })
      if (!h) return null
      return { point: h.point, normal: h.normal, layer: h.layer, structureId: h.structureId, provider: h.provider, viewport: vp.id }
    },
    /** emits the `pick` event for a tap/click (§5.11); returns the hit */
    emitAt(clientX, clientY) {
      const h = this.at(clientX, clientY)
      if (h) ctx.bus.emit(EVENTS.PICK, { ...h, clientX, clientY })
      return h
    },
  }
}
