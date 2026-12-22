// src/core/testapi.js — WP1. window.__skin (SPEC §5.15): always present (the thumbnail, the smoke test and graders
// drive the app through it). Screenshots are taken after freeze(true) + idle() + frame(2) (= settle()).

import { EVENTS, PRESETS, LAYER_NAMES, WOUND_FILL_NAMES } from './contract.js'
import { stableStringify, cloneJson } from './state.js'
import { layoutInventory } from './inventory.js'
import { layerAt, layerStack } from './layers.js'
import { sampleTissue } from './zones.js'
import { runSelfTest } from './selftest.js'
import { withDitherFade, minCoverageLine } from './lod.js'
import { Mesh, BoxGeometry, CylinderGeometry, BufferAttribute, MeshStandardMaterial, ShaderMaterial } from 'three'

const IDLE_TIMEOUT_MS = 60000

/** installTestApi(ctx) -> window.__skin (§5.15). */
export function installTestApi(ctx) {
  const eng = () => ctx.engine
  const flush = () => eng()?.flush()
  let lastPick = null
  ctx.bus.on(EVENTS.PICK, (p) => (lastPick = p))

  function microIdle() {
    const m = ctx.micro
    if (!m) return true
    if (typeof m.idle === 'function') return !!m.idle()
    const s = m.stats?.() ?? {}
    return !(s.queue > 0 || s.pending > 0 || s.fading > 0)
  }

  function labelsVisible() {
    const L = ctx.labels
    for (const fn of ['visible', 'visibleIds', 'listVisible']) if (typeof L?.[fn] === 'function') return [...L[fn]()]
    const host = document.getElementById('labels')
    if (!host) return []
    return [...host.querySelectorAll('[data-label-id], [data-id]')]
      .filter((el) => !el.hidden && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden')
      .map((el) => el.dataset.labelId ?? el.dataset.id)
  }

  const setSetting = (key, value) => {
    ctx.bus.emit(EVENTS.SETTING_SET, { key, value })
    flush()
    return ctx.settings[key]
  }

  const api = {
    ready: false,
    listScenarios: (mode) => eng().list(mode).map((d) => d.id),
    /** scenario metadata for test drivers: { id, mode, title, priority, clock, variants: [{key, default, options}] } */
    describe(id) {
      const d = eng().get(id)
      if (!d) return null
      return {
        id: d.id, mode: d.mode, title: d.title, priority: d.priority, playSeconds: d.playSeconds ?? 45,
        variants: (d.variants ?? []).map((v) => ({ key: v.key, default: v.default, options: v.options.map((o) => o.value) })),
      }
    },
    setMode(m) {
      eng().setMode(m)
      flush()
    },
    setScenario(id, variants) {
      eng().setScenario(id, variants)
      flush()
      return eng().current.id
    },
    setVariant(k, v) {
      eng().setVariant(k, v)
      flush()
    },
    setTime(t) {
      // through the bus like the timeline (the engine pauses and seeks; the camera treats it as an explicit seek)
      ctx.bus.emit(EVENTS.TIME_SET, { t: Math.min(1, Math.max(0, Number(t) || 0)) })
      flush()
      return eng().current.t
    },
    play: (rate = 1) => eng().play(rate),
    pause: () => eng().pause(),
    current: () => {
      const c = eng().current
      return { id: c.id, variants: c.variants, t: c.t, sec: c.sec, playing: c.playing }
    },
    getState() {
      flush()
      return stableStringify(eng().state)
    },
    // (FF) the Layers / Epidermis / Cell presets are the UI's section presets (ui/shell.js, QC UX-4: a cut face, so the
    // Cell preset shows keratinocytes with nuclei, not the inside of one 38 um corneocyte from above): drive the same
    // button so tests and graders see what a user sees. Block / Surface (and a page without the shell) stay WP1 presets.
    preset(name) {
      const b = ['layers', 'epidermis', 'cell'].includes(name) ? document.querySelector(`#presets [data-preset="${name}"]`) : null
      if (!b) return ctx.cameraApi.preset(name)
      b.click()
      flush()
      return null
    },
    presets: () => ({ ...PRESETS }),
    /** set the main view instantly ({ target: ref | [x,y,z], dir?, H? }); true when the target resolved */
    view(v) {
      const ok = ctx.rig.setView(v)
      ctx.rig.update(0)
      return ok
    },
    flyTo: (v, opts) => ctx.cameraApi.flyTo(v, opts),
    getView: () => ctx.cameraApi.getView(),
    /** camera diagnostics: near/far, dBlock, inside, H, mmPerPx (+ magnifier) */
    viewInfo: () => ctx.rig.info(),
    toggle(key, v) {
      const k = { rare: 'showRare', autocam: 'autoCamera', motion: 'reducedMotion' }[key] ?? key
      const cur = ctx.settings[k]
      let value
      if (k === 'palette') value = v === undefined ? (cur === 'he' ? 'living' : 'he') : v === true ? 'he' : v === false ? 'living' : v
      else if (k === 'microtome') value = v === undefined ? (cur ? null : { axis: 'x', pos: 0 }) : v === true ? { axis: 'x', pos: 0 } : v || null
      else value = v === undefined ? !cur : !!v
      return setSetting(k, value)
    },
    setSetting,
    frame: (n = 1) => ctx.loop.frames(n),
    freeze(b = true) {
      if (ctx.frozen !== !!b) ctx.loop.invalidate()
      ctx.frozen = !!b
      if (ctx.frozen) {
        eng()?.pause()
        ctx.uniforms.uAnimT.value = 0
      }
      return ctx.frozen
    },
    /** Promise resolving when no flight runs, the brick queue is empty, fades are complete and no evaluation is
     * pending (§5.15); resolves false on a 60 s timeout */
    idle() {
      const t0 = performance.now()
      return new Promise((resolve) => {
        const check = () => {
          flush()
          if (!ctx.rig.isBusy() && !ctx.render.glassFading && microIdle()) return resolve(true)
          if (performance.now() - t0 > IDLE_TIMEOUT_MS) return resolve(false)
          ctx.loop.frames(1).then(check)
        }
        check()
      })
    },
    /** screenshot helper: freeze(true) + idle() + frame(2) */
    async settle() {
      api.freeze(true)
      await api.idle()
      await ctx.loop.frames(2)
      return true
    },
    stats() {
      const s = ctx.loop.stats()
      const m = ctx.micro?.stats?.() ?? {}
      return {
        drawCalls: s.drawCalls, triangles: s.triangles, trianglesMain: s.trianglesMain, trianglesMag: s.trianglesMag, instances: m.instances ?? 0, particles: m.particles ?? 0,
        labelsVisible: labelsVisible().length, fps: Math.round(s.fps * 10) / 10, tier: ctx.tier,
        frameMs: Math.round(s.frameMs * 10) / 10, programs: s.programs, renderScale: ctx.quality.renderScale,
      }
    },
    /** §2.10 counts as built by the packages (ctx.inventory); before any builder registered anything, the counts
     * the layout implies (source 'layout') */
    inventory({ source = 'auto' } = {}) {
      const built = ctx.inventory.all()
      if (source === 'built' || (source === 'auto' && Object.keys(built).length)) return built
      return layoutInventory(ctx.layout, { showRare: !!ctx.settings.showRare })
    },
    inventorySource: () => (Object.keys(ctx.inventory.all()).length ? 'built' : 'layout'),
    probe(x, y, z) {
      const s = eng().state ?? ctx.state
      const r = layerAt(x, y, z, s, { capsules: ctx.capsules })
      const st = layerStack(x, y, s)
      return { layer: LAYER_NAMES[r.layer], depthMm: st.zTop - z, structure: r.structureId, woundFill: WOUND_FILL_NAMES[r.woundFill], fields: cloneJson(sampleTissue(s, x, y)) }
    },
    labelsVisible,
    labelsRegistered: () => ctx.labels?.list?.().length ?? 0,
    selfTest: () => runSelfTest(ctx.renderer),
    pick: (x, y) => ctx.pick.at(x, y),
    lastPick: () => lastPick,
    /** test helper: open the magnifier on a view in a CSS-px rect of #canvas-host (null closes it) */
    magnifier(view, rect = null) {
      ctx.bus.emit(EVENTS.MAGNIFIER_RECT, rect)
      ctx.bus.emit(EVENTS.MAGNIFIER_SET, view)
      ctx.rig.update(0)
      return ctx.viewports.magnifier.active
    },
    programs: () => ctx.renderer.info.programs?.length ?? 0,
    /** compiled programs (name + cache key prefix), for tracking recompiles */
    programList: () => (ctx.renderer.info.programs ?? []).map((p) => `${p.name}|${p.cacheKey}`),
    leaks: () => eng()?.leaks ?? [],
  }
  // debug builds of the page (?debug=core) expose ctx for interactive inspection; never used by the app itself
  if (/(^|[?&])debug=core(&|$)/.test(location.search)) {
    api.ctx = ctx
    api.debug = { three: { Mesh, BoxGeometry, CylinderGeometry, BufferAttribute, MeshStandardMaterial, ShaderMaterial }, lod: { withDitherFade, minCoverageLine } }
  }
  window.__skin = api
  return api
}
