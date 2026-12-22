// src/main.js — WP1. Boot sequence of SPEC §5.2, in order:
// 0 tier probe -> 1 createContext -> 2 buildMacro, buildPilo -> 3 capsules.pack -> 4 initMicro, initUI ->
// 5 engine + scenarios (anatomy / anatomy-tour / t = 0) -> 6 shader warm-up, 2 frames, html.ready, #boot removed,
// __skin.ready, 'ready'. Builders are called on state:changed / view:changed / per frame (§5.17).

import { probeTier } from './core/quality.js'
import { createContext } from './core/context.js'
import { createEngine } from './core/engine.js'
import { EVENTS } from './core/contract.js'
import { installTestApi } from './core/testapi.js'
import { buildMacro, updateMacro, onViewMacro, onFrameMacro } from './anatomy/index.js'
import { buildPilo, updatePilo, onViewPilo, onFramePilo } from './anatomy/pilo/index.js'
import { initMicro, updateMicro, onViewMicro, onFrameMicro } from './micro/index.js'
import { initUI, updateUI, onViewUI } from './ui/index.js'
import { registerAll } from './scenarios/index.js'

async function boot() {
  // §5.15 "always present": test drivers can poll __skin.ready from the first module tick, even if a builder
  // throws before installTestApi replaces this placeholder
  if (!window.__skin) window.__skin = { ready: false }
  // 0. tier before the renderer exists (MSAA is fixed at context creation)
  const tier = probeTier()

  // 1. context
  const ctx = await createContext(document.getElementById('canvas-host'), { tier })

  // 2. macro anatomy, then hair and pilosebaceous units
  await buildMacro(ctx)
  await buildPilo(ctx)

  // 3. capsule textures (the section material reads them lazily)
  const packed = ctx.capsules.pack({ h: ctx.settings.hypodermisMm })
  ctx.capsuleTex = packed.capsuleTex
  ctx.capsuleGrid = packed.capsuleGrid
  ctx.uniforms.uCapsuleTex.value = packed.capsuleTex
  ctx.uniforms.uCapsuleGrid.value = packed.capsuleGrid

  // 4. cells, UI
  initMicro(ctx)
  initUI(ctx)

  // 5. engine (evaluations coalesced to once per animation frame) + the 17 scenarios
  ctx.engine = createEngine({ env: ctx.env, bus: ctx.bus, ctx, schedule: (fn) => requestAnimationFrame(fn) })
  const scenarios = registerAll(ctx.engine)
  ctx.bus.on(EVENTS.STATE_CHANGED, ({ state, dirty }) => {
    updateMacro(ctx, state, dirty)
    updatePilo(ctx, state, dirty)
    updateMicro(ctx, state, dirty)
    updateUI(ctx, state, dirty)
  })
  // setting:set -> the engine re-evaluates (state.settings changed, dirty.settings): evaluate now so builders update
  ctx.bus.on(EVENTS.SETTING_SET, () => ctx.engine.flush())
  ctx.bus.on(EVENTS.VIEW_CHANGED, (view) => {
    onViewMacro(ctx, view)
    onViewPilo(ctx, view)
    onViewMicro(ctx, view)
    onViewUI(ctx, view)
  })
  ctx.onFrame((dtMs, animT) => {
    onFrameMacro(ctx, dtMs, animT)
    onFramePilo(ctx, dtMs, animT)
    onFrameMicro(ctx, dtMs, animT)
  })
  installTestApi(ctx)
  ctx.engine.setScenario('anatomy-tour') // default mode 'anatomy', t = 0 (stop 1 = default view)

  // 6. shader warm-up, two frames, ready
  // scenario props get compiled too: optional def.warmup(ctx) -> Object3D[] (SPEC-ERRATA WP6-2 / WP8-12)
  const props = scenarios.flatMap((d) => (typeof d.warmup === 'function' ? d.warmup(ctx) ?? [] : []))
  ctx.quality.pause(4000)
  await ctx.render.warmup({ extra: props })
  ctx.loop.start()
  await ctx.loop.frames(2)
  ctx.programsAfterBoot = ctx.renderer.info.programs?.length ?? 0
  document.documentElement.classList.add('ready')
  document.getElementById('boot')?.remove()
  window.__skin.ready = true
  ctx.bus.emit(EVENTS.READY, {})
}

boot().catch((e) => {
  console.error('[skin-deep] boot failed', e)
  const b = document.getElementById('boot')
  if (b) b.textContent = 'The 3D view could not start (WebGL2 is required).'
})
