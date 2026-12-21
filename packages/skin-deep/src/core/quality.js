// src/core/quality.js — WP1. Tier detection before the renderer exists (§5.2 step 0) and the frame governor
// (§5.6): steps down render scale, then the L2 instance cap, after a sustained run of slow frames. Never steps
// up; never touches MSAA, shadows or material variants (those would recompile programs).

import { TIER, TIER_CAPS, EVENTS } from './contract.js'

const SOFTWARE_RE = /swiftshader|llvmpipe|softpipe|software/i // §5.6 tier 0
const DISCRETE_RE = /nvidia|radeon|geforce|rtx|arc a/i // §5.6 tier 2
const MOBILE_RE = /mobile|android|iphone|ipad|adreno|mali|powervr|apple gpu/i

/** Details of the last probe (renderer string, reason), for stats and debugging. */
export const lastProbe = { renderer: '', tier: TIER.INTEGRATED, reason: 'not probed', webgl2: false }

/** Pure classification of a renderer string (§5.6, §5.19): software -> 0; touch -> 1 (forced); discrete and
 * not mobile -> 2; otherwise 1. */
export function classifyRenderer(rendererString, { maxTouchPoints = 0, userAgent = '' } = {}) {
  const r = String(rendererString || '')
  if (SOFTWARE_RE.test(r)) return { tier: TIER.SOFTWARE, reason: 'software renderer' }
  if (maxTouchPoints > 0) return { tier: TIER.INTEGRATED, reason: 'touch device (tier 1 forced, §5.19)' }
  if (DISCRETE_RE.test(r) && !MOBILE_RE.test(r) && !MOBILE_RE.test(userAgent)) return { tier: TIER.DISCRETE, reason: 'discrete GPU' }
  return { tier: TIER.INTEGRATED, reason: 'default' }
}

/**
 * probeTier() -> 0 | 1 | 2. Creates a throwaway webgl2 context on a detached canvas, reads
 * WEBGL_debug_renderer_info (falls back to RENDERER), loses the context and classifies. `?tier=N` in the URL
 * overrides the result (debugging on a real GPU).
 */
export function probeTier() {
  let rendererString = ''
  let webgl2 = false
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false })
    if (gl) {
      webgl2 = true
      const dbg = gl.getExtension('WEBGL_debug_renderer_info')
      rendererString = (dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || ''
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    // no WebGL2: classify as software so the lightest path is taken
    rendererString = 'software (no webgl2)'
  }
  const nav = typeof navigator !== 'undefined' ? navigator : {}
  let { tier, reason } = classifyRenderer(rendererString || 'software (no webgl2)', { maxTouchPoints: nav.maxTouchPoints ?? 0, userAgent: nav.userAgent ?? '' })
  const forced = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tier') : null
  if (forced !== null && /^[012]$/.test(forced)) {
    tier = Number(forced)
    reason = 'URL ?tier override'
  }
  Object.assign(lastProbe, { renderer: rendererString, tier, reason, webgl2 })
  return tier
}

// Governor thresholds. §5.6 says "45 consecutive frames > 40 ms"; tier 0 (SwiftShader) has a 400 ms Block budget
// (§5.13), so it uses that instead or it would always step down (SPEC-ERRATA WP1b-3).
const SLOW_RUN = 45
const SLOW_MS = [400, 40, 40]
const SCALE_STEPS = [1, 0.75, 0.5, 0.35] // multipliers on the tier render scale
const CAP_STEPS = [1, 0.5, 0.25]
const QUALITY_SCALE = { low: TIER_CAPS[0].renderScale, medium: TIER_CAPS[1].renderScale, high: TIER_CAPS[2].renderScale }

/**
 * createQuality(ctx) -> { tier, scale, renderScale, instanceCap, triangleCap, onFrame(dtMs), setQuality(q),
 * pause(ms) }. `scale` = governor multiplier; `renderScale` = tier (or user) scale x governor multiplier;
 * the pixel ratio is min(devicePixelRatio, 2) x renderScale (§5.6).
 */
export function createQuality(ctx) {
  const tier = ctx?.tier ?? TIER.INTEGRATED
  const caps = TIER_CAPS[tier]
  let scaleStep = 0
  let capStep = 0
  let slow = 0
  let ignoreUntil = 0
  let userScale = null
  let zoomed = false
  const q = {
    tier,
    caps,
    get scale() {
      return SCALE_STEPS[scaleStep]
    },
    get renderScale() {
      return (userScale ?? caps.renderScale) * SCALE_STEPS[scaleStep]
    },
    /** current L2 instance cap (tier 0: 0 until the user first zooms below the L2 band, §5.6) */
    get instanceCap() {
      const base = tier === TIER.SOFTWARE && zoomed ? caps.l2InstancesAfterZoom : caps.l2Instances
      return Math.floor(base * CAP_STEPS[capStep])
    },
    get triangleCap() {
      return caps.triangles
    },
    get steps() {
      return { scale: scaleStep, cap: capStep }
    },
    /** tier 0 raises its cap once the user zooms into the cell band (§5.6 "1,500 after user zoom") */
    noteZoom(H) {
      if (!zoomed && H < 0.9) {
        zoomed = true
        emit()
      }
    },
    /** ignore frame times for a while (boot, context restore, shader warm-up hitches) */
    pause(ms = 2000) {
      ignoreUntil = performance.now() + ms
      slow = 0
    },
    setQuality(value) {
      const s = QUALITY_SCALE[value]
      userScale = s ?? null
      emit()
    },
    onFrame(dtMs) {
      // per frame: read the clock only while an ignore window is open (performance.now() boxes a double)
      if (ignoreUntil !== 0) {
        if (performance.now() < ignoreUntil) {
          slow = 0
          return false
        }
        ignoreUntil = 0
      }
      // frozen (test screenshots, §5.15): the picture must depend on (scenario, t, view) only, never on how slow
      // the previous frames were, so the one-way governor does not step while frozen (SPEC-ERRATA INT-3)
      if (ctx?.frozen || (typeof document !== 'undefined' && document.hidden)) {
        slow = 0
        return false
      }
      if (dtMs > SLOW_MS[tier]) slow++
      else slow = 0
      if (slow < SLOW_RUN) return false
      slow = 0
      if (scaleStep < SCALE_STEPS.length - 1) scaleStep++
      else if (capStep < CAP_STEPS.length - 1) capStep++
      else return false
      emit()
      return true
    },
  }
  function emit() {
    ctx?.bus?.emit(EVENTS.QUALITY_CHANGED, { tier, scale: q.renderScale, instanceCap: q.instanceCap })
  }
  return q
}
