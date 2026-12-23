// src/core/engine.js — headless scenario engine (SPEC §5.10). No three.js / DOM imports: runs in Node.
//
// Pipeline (rule 2): s = baselineState(settings); s.clock = ...; def.update(s, sec, env, variants);
// applyKeyframeMeta(s); finalizeState(s); dirty = diffState(prev, s); def.pose?.(ctx, s, sec, variants) (browser
// only); emit('state:changed', {state: s, dirty}). evaluate() is the same pipeline minus pose and events.

import { MODES, EVENTS, SCENARIO_IDS } from './contract.js'
import { A, val, DERIVED } from '../data/anatomy.js'
import { P } from '../data/palette.js'
import * as tm from './timeline-math.js'
import { makeClock, smoothstep } from './timeline-math.js'
import { baselineState, finalizeState, diffState, DEV, DEFAULT_SETTINGS, cloneJson } from './state.js'
import { getLayout } from './layout.js'
import { sampleTissue } from './zones.js'
import { layerStack } from './layers.js'

// ---------------------------------------------------------------------------------------------
// Registry (module level; scenarios/index.js re-exports these)

const REGISTRY = new Map()
const SECTION_PAUSE_MS = 2000

function validateDef(def) {
  const bad = (m) => {
    throw new Error(`scenario '${def?.id}': ${m}`)
  }
  if (!def || typeof def.id !== 'string' || !def.id) bad('missing id')
  if (!MODES.includes(def.mode)) bad(`mode must be one of ${MODES.join('|')}`)
  if (typeof def.title !== 'string' || !def.title) bad('missing title')
  if (!['P0', 'P1', 'P2'].includes(def.priority)) bad('priority must be P0|P1|P2')
  if (!def.clock || (typeof def.clock !== 'function' && typeof def.clock.kind !== 'string')) bad('clock must be a ClockSpec or (variants) => ClockSpec')
  if (typeof def.update !== 'function') bad('update(state, sec, env, variants) is required')
  if (!(Array.isArray(def.keyframes) || typeof def.keyframes === 'function')) bad('keyframes must be an array or (variants) => array')
  if (!Array.isArray(def.sources)) bad('sources must be an array of ids')
  if (!Array.isArray(def.caveats)) bad('caveats must be an array of strings')
  if (def.variants !== undefined && !Array.isArray(def.variants)) bad('variants must be an array')
  for (const v of def.variants ?? []) {
    if (!v.key || !Array.isArray(v.options) || !v.options.some((o) => o.value === v.default)) bad(`variant '${v.key}' needs options containing its default`)
  }
}

export function registerScenario(def) {
  validateDef(def)
  const prev = REGISTRY.get(def.id)
  if (prev && prev !== def) throw new Error(`scenario '${def.id}' already registered with a different definition`)
  REGISTRY.set(def.id, def)
  return def
}
export const listScenarios = (mode) => [...REGISTRY.values()].filter((d) => !mode || d.mode === mode)
export const getScenario = (id) => REGISTRY.get(id)

// ---------------------------------------------------------------------------------------------
// Pure helpers

/** env for update(): pure data and functions only, no ctx (§5.10). */
export function makeEnv(layout = getLayout()) {
  return Object.freeze({ layout, val, A, DERIVED, P, tm, sampleTissue, layerStack })
}

/** Resolve variants against the def: defaults for missing keys; `when` false forces the default. */
export function resolveVariants(def, variants = {}) {
  const out = {}
  for (const v of def.variants ?? []) {
    const want = variants[v.key]
    out[v.key] = want !== undefined && v.options.some((o) => o.value === want) ? want : v.default
  }
  for (const v of def.variants ?? []) if (typeof v.when === 'function' && !v.when(out)) out[v.key] = v.default
  return out
}

export const clockOf = (def, variants) => makeClock(typeof def.clock === 'function' ? def.clock(variants) : def.clock)

/** Keyframes for the variants, asserted sorted by sec ascending. */
export function keyframesOf(def, variants) {
  const kfs = typeof def.keyframes === 'function' ? def.keyframes(variants) : def.keyframes
  for (let i = 1; i < kfs.length; i++) {
    if (!(kfs[i].sec >= kfs[i - 1].sec)) throw new Error(`scenario '${def.id}': keyframes not sorted by sec at index ${i}`)
  }
  return kfs
}

/** Index of the last keyframe with kf.sec <= sec (-1 before the first). A relative tolerance of 1e-9 absorbs the
 * 1-ulp error of clock.toSec(clock.toT(kf.sec)), so scrubbing onto a keyframe's own tick shows that keyframe
 * (SPEC-ERRATA WP6-10, fixed by WP1b). */
export function keyframeIndexAt(kfs, sec) {
  const s = sec + 1e-9 * Math.max(1, Math.abs(sec))
  let idx = -1
  for (let i = 0; i < kfs.length; i++) if (kfs[i].sec <= s) idx = i
  return idx
}

/** Rule 3: caption/highlights/view/magnifier/overrides of the last keyframe with kf.sec <= sec. */
export function applyKeyframeMeta(state, kfs, sec) {
  const idx = keyframeIndexAt(kfs, sec)
  state.keyframeIndex = idx
  if (idx < 0) {
    state.caption = ''
    return state
  }
  const k = kfs[idx]
  state.caption = k.caption ?? ''
  if (k.highlights !== undefined) state.highlights = cloneJson(k.highlights)
  if (k.view !== undefined) state.view = cloneJson(k.view)
  if (k.magnifier !== undefined) state.magnifier = cloneJson(k.magnifier)
  if (k.overrides) {
    for (const key of ['glass', 'microtome', 'palette']) if (k.overrides[key] !== undefined) state.overrides[key] = cloneJson(k.overrides[key])
  }
  return state
}

// Approach the next subject before its caption appears. A day of healing
// and a minute of washing can occupy equal screen time on a nonlinear clock.
export function scenarioCameraBlend(def, frames, clock, index, t) {
  const a = frames[index]
  if (!a?.view || clock.kind === 'stops') return null
  const b = frames[index + 1]
  if (!b?.view || b.sec > clock.endSec) return { from: a.view, to: a.view, alpha: 0 }
  const end = clock.toT(b.sec)
  const duration = Math.min((end - clock.toT(a.sec)) * 0.5, 3.8 / (def.playSeconds ?? 45))
  const alpha = duration > 0 ? smoothstep(end - duration, end, t) : 0
  return { from: a.view, to: b.view, alpha }
}

/** Pure evaluation of a def at normalised time t (no events, no ctx). */
export function evaluateScenario(def, variants, t, options) {
  return evaluateFrame(def, variants, t, options).state
}

function evaluateFrame(def, variants, t, { env = makeEnv(), settings = DEFAULT_SETTINGS } = {}) {
  const vars = resolveVariants(def, variants)
  const clock = clockOf(def, vars)
  const tc = Math.min(1, Math.max(0, Number(t) || 0))
  const sec = clock.toSec(tc)
  const s = baselineState(settings)
  s.clock = { t: tc, sec, label: clock.format(sec) }
  def.update(s, sec, env, vars)
  const frames = keyframesOf(def, vars)
  applyKeyframeMeta(s, frames, sec)
  const blend = scenarioCameraBlend(def, frames, clock, s.keyframeIndex, tc)
  if (blend?.alpha > 0 && !settings.reducedMotion && settings.autoCamera !== false) {
    const prev = s.overrides.microtome
    const next = frames[s.keyframeIndex + 1].overrides?.microtome
    if ((prev || next) && (!prev || !next || prev.axis === next.axis)) {
      // Expose a new section before descending into it. On the return,
      // withdraw the camera before filling the section back in.
      const phase = smoothstep(prev ? 0.56 : 0, next ? (prev ? 0.96 : 0.44) : 1, blend.alpha)
      const pos = (prev?.pos ?? -5) * (1 - phase) + (next?.pos ?? -5) * phase
      s.overrides.microtome = pos > -5 ? { axis: (prev ?? next).axis, pos } : null
    }
  }
  if (clock.kind === 'stops' && !settings.reducedMotion && s.keyframeIndex > 0) {
    // Move the section with the camera. Write the live plane into state so
    // the clipping planes, packed GPU data, picker and labels always agree.
    const prev = frames[s.keyframeIndex - 1].overrides?.microtome
    const next = s.overrides.microtome
    const phase = (sec - frames[s.keyframeIndex].sec) / (s.view?.arrival ?? 0.25)
    if (phase < 1 && (prev || next) && (!prev || !next || prev.axis === next.axis)) {
      const a = prev?.pos ?? -5
      const b = next?.pos ?? -5
      // For a new section wait for the pullback before exposing the interior.
      const t = smoothstep(prev ? 0 : 0.2, next ? 0.85 : 1, phase)
      const pos = a + (b - a) * t
      s.overrides.microtome = pos > -5 ? { axis: (prev ?? next).axis, pos } : null
    }
  }
  return { state: finalizeState(s), blend }
}

/**
 * Stops-clock camera (rule 4 exception). The arrival defaults to a quarter
 * of the stop. Microscope flights allow extra time for the change of scale.
 * -> { stop, from, to, alpha } (from/to are keyframe `view`s; alpha 0..1, smoothstep eased).
 */
export function stopsCameraBlend(def, variants, sec) {
  const vars = resolveVariants(def, variants)
  const clock = clockOf(def, vars)
  if (clock.kind !== 'stops') return null
  const kfs = keyframesOf(def, vars)
  const viewAt = (k) => {
    let v = null
    for (const kf of kfs) if (kf.sec <= k + 1e-9 && kf.view !== undefined) v = kf.view
    return v
  }
  const k = clock.stop(sec)
  const frac = sec - k
  const to = viewAt(k)
  const from = k > 0 ? viewAt(k - 1) : to
  return { stop: k, from, to, alpha: k > 0 ? smoothstep(0, to?.arrival ?? 0.25, frac) : 1 }
}

/** Effective display settings (§5.4 / §5.16): overrides.X ?? settings.X, written into ctx.display in place so
 * consumers holding the object see the change. */
export function resolveDisplay(ctx, state) {
  const d = ctx.display ?? (ctx.display = {})
  const st = ctx.settings ?? state.settings ?? DEFAULT_SETTINGS
  for (const k of ['glass', 'microtome', 'palette']) d[k] = state?.overrides?.[k] ?? st[k] ?? DEFAULT_SETTINGS[k]
  return d
}

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o)
    for (const v of Object.values(o)) deepFreeze(v)
  }
  return o
}

// ---------------------------------------------------------------------------------------------
// Scenario-scoped ctx: tracks labels, pins and anchors so exit() leaks are caught (rule 5).

function scopedCtx(ctx) {
  const handles = { labels: new Set(), pins: new Set(), anchors: new Set() }
  const s = Object.create(ctx)
  if (ctx.labels) {
    s.labels = {
      ...ctx.labels,
      register(def) {
        const h = ctx.labels.register(def)
        const tracked = {
          ...h,
          remove() {
            handles.labels.delete(tracked)
            return h.remove()
          },
        }
        handles.labels.add(tracked)
        return tracked
      },
    }
  }
  if (ctx.micro) {
    s.micro = {
      ...ctx.micro,
      pinRegion(o) {
        const un = ctx.micro.pinRegion(o)
        const tracked = () => {
          handles.pins.delete(tracked)
          return un()
        }
        handles.pins.add(tracked)
        return tracked
      },
    }
  }
  if (ctx.anchors) {
    s.anchors = {
      ...ctx.anchors,
      set(name, fn) {
        const r = ctx.anchors.set(name, fn)
        const tracked = () => {
          handles.anchors.delete(tracked)
          return r()
        }
        handles.anchors.add(tracked)
        return tracked
      },
    }
  }
  return { ctx: s, handles }
}

// ---------------------------------------------------------------------------------------------

/**
 * createEngine({ env, bus?, ctx?, settings?, schedule? }) -> engine (§5.10). `schedule(fn)` (e.g.
 * requestAnimationFrame) coalesces evaluations to once per frame; without it evaluation is synchronous.
 */
export function createEngine({ env = null, bus = null, ctx = null, settings = null, schedule = null } = {}) {
  const ENV = env ?? ctx?.env ?? makeEnv(ctx?.layout)
  const settingsObj = ctx?.settings ?? settings ?? { ...DEFAULT_SETTINGS }
  const cur = { id: null, def: null, variants: {}, t: 0, sec: 0, playing: false, rate: 1 }
  let scope = null
  let state = null
  let pending = false
  let seeking = false
  let handoff = null
  let scheduled = false
  let lastKf = -2
  const offs = []
  const leaks = []
  const browserCtx = () => ctx && !ctx.headless
  let engineRef = null

  const emit = (type, payload) => bus?.emit(type, payload)

  function enterCurrent() {
    if (!ctx) return
    scope = scopedCtx(ctx)
    cur.def.enter?.(scope.ctx, cur.variants)
  }

  // Runs def.exit and releases leaked handles; returns a leak message (thrown by the caller after the switch).
  function exitCurrent() {
    if (!ctx || !cur.def || !scope) return null
    cur.def.exit?.(scope.ctx)
    const left = []
    if (ctx.scenarioLayer && ctx.scenarioLayer.children?.length) left.push(`${ctx.scenarioLayer.children.length} object(s) in scenarioLayer`)
    if (scope.handles.labels.size) left.push(`${scope.handles.labels.size} label(s)`)
    if (scope.handles.pins.size) left.push(`${scope.handles.pins.size} pin(s)`)
    if (scope.handles.anchors.size) left.push(`${scope.handles.anchors.size} anchor(s)`)
    // release anything left so one leaky scenario does not poison the next (rule 5: the next enter() must start
    // from an empty scenarioLayer; leaked props are detached, not disposed, since their owner may still hold them)
    if (ctx.scenarioLayer?.children?.length) ctx.scenarioLayer.clear?.() ?? (ctx.scenarioLayer.children.length = 0)
    for (const h of [...scope.handles.labels]) h.remove()
    for (const un of [...scope.handles.pins]) un()
    for (const rm of [...scope.handles.anchors]) rm()
    scope = null
    if (!left.length) return null
    const msg = `scenario '${cur.id}' exit() leaked: ${left.join(', ')}`
    leaks.push(msg)
    console.warn(`[skin-deep] ${msg}`)
    return msg
  }
  const raise = (msg) => {
    if (msg && DEV) throw new Error(msg)
  }

  function evaluate(id, variants = {}, t = 0) {
    const def = REGISTRY.get(id)
    if (!def) throw new Error(`engine: unknown scenario '${id}'`)
    return evaluateScenario(def, variants, t, { env: ENV, settings: settingsObj })
  }

  // A fresh run starts in the authored view, even after a manual section,
  // stain or Glass inspection. Keyframe overrides are applied on top as usual.
  function resetInspection() {
    settingsObj.glass = DEFAULT_SETTINGS.glass
    settingsObj.microtome = DEFAULT_SETTINGS.microtome
    settingsObj.palette = DEFAULT_SETTINGS.palette
  }

  function evaluateNow(opening = false) {
    pending = false
    if (!cur.def) return null
    const { state: s, blend } = evaluateFrame(cur.def, cur.variants, cur.t, { env: ENV, settings: settingsObj })
    const seek = seeking
    seeking = false
    const advanced = state?.clock.t !== cur.t
    cur.sec = s.clock.sec
    const dirty = diffState(state, s)
    // ctx.display and ctx.state are resolved BEFORE pose, so pose sees this evaluation's overrides (LEAD RESOLUTION
    // LR-10, from WP7-R3)
    if (ctx) {
      ctx.state = s
      resolveDisplay(ctx, s)
    }
    if (browserCtx()) cur.def.pose?.(scope?.ctx ?? ctx, s, cur.sec, cur.variants)
    state = DEV ? deepFreeze(s) : s
    if (ctx) ctx.state = state
    emit(EVENTS.STATE_CHANGED, { state, dirty, opening })
    // Resolve moving targets only after the state listeners have posed
    // the tissue. Play/pause-only time notifications have no camera cue.
    emit(EVENTS.TIME_CHANGED, { t: cur.t, sec: cur.sec, label: s.clock.label, playing: cur.playing, nextScenario: handoff?.id, camera: { opening, seek, advanced, blend } })
    if (s.keyframeIndex !== lastKf) {
      lastKf = s.keyframeIndex
      if (s.keyframeIndex >= 0) emit(EVENTS.SCENARIO_KEYFRAME, { index: s.keyframeIndex, kf: keyframesOf(cur.def, cur.variants)[s.keyframeIndex] })
    }
    return state
  }

  function request() {
    pending = true
    if (!schedule) return evaluateNow()
    if (!scheduled) {
      scheduled = true
      schedule(() => {
        scheduled = false
        if (pending) evaluateNow()
      })
    }
    return null
  }

  function setScenario(id, variants = {}, autoplay = false) {
    const def = REGISTRY.get(id)
    if (!def) throw new Error(`engine: unknown scenario '${id}'`)
    const leak = exitCurrent()
    cur.id = id
    cur.def = def
    cur.variants = resolveVariants(def, variants)
    cur.t = 0
    handoff = null
    cur.playing = autoplay
    lastKf = -2
    resetInspection()
    enterCurrent()
    emit(EVENTS.SCENARIO_CHANGED, { id, def, variants: { ...cur.variants }, clock: clockOf(def, cur.variants).spec })
    const s = evaluateNow(true)
    raise(leak)
    return s
  }

  function setVariant(key, value) {
    if (!cur.def) return null
    if (handoff) pause()
    const next = resolveVariants(cur.def, { ...cur.variants, [key]: value })
    const leak = exitCurrent()
    cur.variants = next
    lastKf = -2
    enterCurrent() // same normalised t (rule 5)
    emit(EVENTS.SCENARIO_CHANGED, { id: cur.id, def: cur.def, variants: { ...cur.variants }, clock: clockOf(cur.def, cur.variants).spec })
    const s = evaluateNow()
    raise(leak)
    return s
  }

  function setTime(t) {
    if (handoff) pause()
    seeking = true
    cur.t = Math.min(1, Math.max(0, Number(t) || 0))
    return request()
  }

  function play(rate = 1) {
    if (!cur.def) return
    cur.rate = rate
    const opening = !cur.playing && (cur.t <= 0 || cur.t >= 1)
    cur.playing = true
    if (opening) {
      cur.t = 0
      resetInspection()
      evaluateNow(true) // synchronise display, pose and clock before the first tick
      return
    }
    emit(EVENTS.TIME_CHANGED, { t: cur.t, sec: cur.sec, label: state?.clock.label ?? '', playing: true })
  }

  function pause() {
    if (!cur.playing) return
    handoff = null
    cur.playing = false
    emit(EVENTS.TIME_CHANGED, { t: cur.t, sec: cur.sec, label: state?.clock.label ?? '', playing: false })
  }

  /** Advance playback by wall-clock dtMs (rule 6a); returns true when a new state was evaluated. */
  function tick(dtMs) {
    if (!cur.playing || !cur.def) return false
    // Advance only from playback. Pausing, seeking or manual navigation
    // cancels the handoff, with no timer left behind in another scenario.
    if (handoff) {
      handoff.remaining -= dtMs
      if (handoff.remaining > 0) return false
      const { id, t } = handoff
      handoff = null
      if (id) setScenario(id, {}, true)
      else {
        cur.t = t
        evaluateNow()
      }
      return true
    }
    const span = cur.def.playSeconds ?? 45
    const next = cur.t + (dtMs / 1000 / span) * cur.rate
    const count = cur.def.clock.kind === 'stops' ? cur.def.clock.count : 0
    const boundary = count ? (Math.floor(cur.t * count + 1e-9) + 1) / count : 1
    if (boundary < 1 && next >= boundary - 1e-9) {
      // Hold the outgoing caption and camera one nominal frame before the
      // boundary. The incoming stop owns the exact boundary value.
      cur.t = Math.max(cur.t, boundary - 1 / (60 * span))
      handoff = { remaining: SECTION_PAUSE_MS, t: boundary }
    } else {
      cur.t = next >= 1 - 1e-9 ? 1 : next
      if (cur.t >= 1) {
        const index = SCENARIO_IDS.indexOf(cur.id)
        const id = index >= 0 && SCENARIO_IDS[index + 1]
        if (id && REGISTRY.has(id)) handoff = { remaining: SECTION_PAUSE_MS, id }
        else cur.playing = false
      }
    }
    evaluateNow()
    return true
  }

  function setSetting(key, value) {
    settingsObj[key] = value
    if (ctx) resolveDisplay(ctx, state)
    if (cur.def) request()
  }

  function setMode(mode) {
    const defs = listScenarios(mode)
    const first = defs.find((d) => d.priority === 'P0') ?? defs[0]
    if (first) setScenario(first.id)
  }

  if (bus) {
    offs.push(bus.on(EVENTS.MODE_SET, ({ mode }) => setMode(mode)))
    offs.push(bus.on(EVENTS.SCENARIO_SET, ({ id, variants }) => setScenario(id, variants)))
    offs.push(bus.on(EVENTS.VARIANT_SET, ({ key, value }) => setVariant(key, value)))
    offs.push(bus.on(EVENTS.TIME_SET, ({ t }) => {
      pause()
      setTime(t)
    }))
    offs.push(bus.on(EVENTS.PLAY, (p) => play(p?.rate ?? 1)))
    offs.push(bus.on(EVENTS.PAUSE, () => pause()))
    offs.push(bus.on(EVENTS.SETTING_SET, ({ key, value }) => setSetting(key, value)))
  }

  const engine = {
    register: registerScenario,
    list: listScenarios,
    get: getScenario,
    evaluate,
    setScenario,
    setVariant,
    setTime,
    setMode,
    setSetting,
    play,
    pause,
    tick,
    flush: () => (pending ? evaluateNow() : state),
    stopsBlend: (sec = cur.sec) => (cur.def ? stopsCameraBlend(cur.def, cur.variants, sec) : null),
    get state() {
      return state
    },
    get current() {
      return { id: cur.id, def: cur.def, variants: { ...cur.variants }, t: cur.t, sec: cur.sec, playing: cur.playing }
    },
    get env() {
      return ENV
    },
    get settings() {
      return settingsObj
    },
    get leaks() {
      return [...leaks]
    },
    dispose() {
      const leak = exitCurrent()
      cur.def = null
      raise(leak)
      for (const off of offs) off()
      offs.length = 0
      if (ctx && ctx.engine === engineRef) ctx.engine = null
    },
  }
  engineRef = engine
  if (ctx && !ctx.engine) ctx.engine = engine // §5.16 ctx.engine (main.js also assigns it)
  return engine
}
