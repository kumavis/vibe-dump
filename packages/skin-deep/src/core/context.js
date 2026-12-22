// src/core/context.js — WP1. createContext(host, { tier }) -> the browser ctx of SPEC §5.16: pure data and
// registries (same as the headless twin), GPU resources (renderer, scene, cameras, controls), the shared
// uniforms, clip planes, viewports, cameraApi, the render loop and onFrame hooks. Builders install ctx.micro
// (WP4) and ctx.labels (WP5) during boot.

import { Group, Plane, Vector3, DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { GLOBAL_SEED, LOD, EVENTS, TIER_CAPS } from './contract.js'
import { getLayout } from './layout.js'
import { createBus } from './bus.js'
import { makeEnv } from './engine.js'
import { baselineState, finalizeState, packState, DEFAULT_SETTINGS } from './state.js'
import { STATE_TEX_W, STATE_TEX_H, STATE_TEX_FLOATS, LAYOUT_TEX_W, LAYOUT_TEX_H, packLayout } from './pack.js'
import { createCapsuleRegistry } from './capsules.js'
import { createAnchors } from './anchors.js'
import { createInventory } from './inventory.js'
import { createQuality } from './quality.js'
import { createRenderer } from './renderer.js'
import { createLod } from './lod.js'
import { createPick, createSolid } from './pick.js'
import { createCameraRig } from './camera.js'

const ANIM_PERIOD_S = 8400 // uAnimT wraps here (a multiple of the 14 s goosebump loop) to keep float precision

function dataTex(data, w, h) {
  const t = new DataTexture(data, w, h, RGBAFormat, FloatType)
  t.magFilter = NearestFilter
  t.minFilter = NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

function initialSettings() {
  const s = { ...DEFAULT_SETTINGS }
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) s.reducedMotion = true
  return s
}

/** async createContext(host, { tier }) -> ctx (§5.16). The render loop starts with ctx.loop.start() (main.js,
 * after the warm-up of §5.2 step 6). */
export async function createContext(host, { tier = 1 } = {}) {
  const layout = getLayout()
  const bus = createBus()
  const settings = initialSettings()
  const ctx = {
    headless: false,
    seed: GLOBAL_SEED,
    host,
    layout,
    env: makeEnv(layout),
    bus,
    settings,
    display: { glass: settings.glass, microtome: settings.microtome, palette: settings.palette },
    state: finalizeState(baselineState(settings)),
    engine: null,
    tier,
    capsules: createCapsuleRegistry({ tier }),
    anchors: null,
    inventory: createInventory(),
    frozen: false,
  }
  ctx.anchors = createAnchors({ getState: () => ctx.state })
  ctx.quality = createQuality(ctx)

  // ---- shared uniforms (§5.16): ONE object; every material references these exact uniform objects ----
  const stateData = new Float32Array(STATE_TEX_FLOATS)
  packState(ctx.state, stateData)
  const placeholder = (v) => dataTex(new Float32Array([v, v, v, v]), 1, 1)
  ctx.uniforms = {
    uStateTex: { value: dataTex(stateData, STATE_TEX_W, STATE_TEX_H) },
    uLayoutTex: { value: dataTex(packLayout(layout), LAYOUT_TEX_W, LAYOUT_TEX_H) },
    uCapsuleTex: { value: placeholder(0) }, // replaced by ctx.capsules.pack() at boot step 3
    uCapsuleGrid: { value: placeholder(-1) },
    uTime: { value: 0 },
    uAnimT: { value: 0 },
    uMmPerPx: { value: 0.025 },
    uViewH: { value: 20 },
    uPalette: { value: 0 },
    uGlass: { value: 0 },
    uTier: { value: tier },
    uCameraPosLocal: { value: new Vector3() },
  }
  // §5.7: exactly 6 shared planes (4 sides, bottom, microtome); the microtome plane is moved far away when off
  ctx.clipPlanes = [
    new Plane(new Vector3(-1, 0, 0), 5),
    new Plane(new Vector3(1, 0, 0), 5),
    new Plane(new Vector3(0, -1, 0), 5),
    new Plane(new Vector3(0, 1, 0), 5),
    new Plane(new Vector3(0, 0, 1), 10),
    new Plane(new Vector3(1, 0, 0), 1e4),
  ]

  ctx.solid = createSolid(() => ctx.state, () => ctx.display)
  // ---- state -> textures and uniforms (WP1 is the only writer of uStateTex, §5.4) ---------------------
  bus.on(EVENTS.STATE_CHANGED, ({ state, dirty }) => {
    ctx.state = state
    packState(state, stateData)
    ctx.uniforms.uStateTex.value.needsUpdate = true
    ctx.uniforms.uTime.value = state.clock.sec
    if (!dirty || dirty.zones.length || dirty.wound || dirty.settings || dirty.overrides) ctx.solid.refresh()
  })
  bus.on(EVENTS.SETTING_SET, ({ key, value }) => {
    if (key === 'quality') ctx.quality.setQuality(value) // emits QUALITY_CHANGED
  })
  bus.on(EVENTS.QUALITY_CHANGED, () => resize())
  ctx.solid.refresh()

  // ---- GPU side ------------------------------------------------------------------------------------
  const R = createRenderer(ctx, { tier })
  ctx.renderer = R.renderer
  ctx.scene = R.scene
  ctx.scenarioLayer = new Group()
  ctx.scenarioLayer.name = 'scenarioLayer'
  ctx.scenarioLayer.layers.set(LOD.PROPS)
  ctx.scene.add(ctx.scenarioLayer)
  ctx.viewports = { main: null, magnifier: null }
  ctx.lod = createLod(ctx)
  ctx.pick = createPick(ctx)
  const rig = createCameraRig(ctx)
  ctx.camera = rig.camera
  ctx.controls = rig.controls
  ctx.cameraApi = rig.api
  ctx.viewports = rig.viewports
  ctx.rig = rig

  // ---- size (ResizeObserver on #canvas-host, §5.12) ---------------------------------------------------
  let needsRender = true
  function invalidate() {
    needsRender = true
  }
  for (const event of [EVENTS.STATE_CHANGED, EVENTS.VIEW_CHANGED, EVENTS.MAGNIFIER_SET, EVENTS.MAGNIFIER_RECT, EVENTS.GL_RESTORED]) {
    bus.on(event, invalidate)
  }
  function resize() {
    invalidate()
    const r = host.getBoundingClientRect()
    const w = r.width || host.clientWidth || 1
    const h = r.height || host.clientHeight || 1
    const pr = R.resize(w, h)
    rig.resize(R.size.w, R.size.h, pr)
  }
  resize()
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => resize()).observe(host)

  // ---- render loop + onFrame hooks ---------------------------------------------------------------------
  const hooks = [] // array, not Set: iterating a Set allocates an iterator every frame
  const frameWaiters = []
  let frameNo = 0
  let running = false
  let paused = false
  let raf = 0
  // float loop state in a typed array: mutable doubles held in closure slots are boxed (a heap number per write)
  const F = new Float64Array(4) // [last rAF timestamp, animT, fps EMA, last frame ms]
  const lastStats = { drawCalls: 0, triangles: 0, trianglesMain: 0, trianglesMag: 0, programs: 0 }

  ctx.onFrame = (fn) => {
    if (!hooks.includes(fn)) hooks.push(fn)
    return () => {
      const i = hooks.indexOf(fn)
      if (i >= 0) hooks.splice(i, 1)
    }
  }

  function frame(tNow) {
    raf = requestAnimationFrame(frame)
    const dt = F[0] ? Math.min(1000, tNow - F[0]) : 16
    F[0] = tNow
    if (paused) return
    const t0 = performance.now()
    if (!ctx.frozen) {
      ctx.engine?.tick(dt) // playback by wall clock (§5.10 rule 6a)
      F[1] = (F[1] + dt / 1000) % ANIM_PERIOD_S
    } else F[1] = 0
    const animT = F[1]
    ctx.uniforms.uAnimT.value = animT
    rig.update(dt)
    R.syncDisplay()
    ctx.quality.noteZoom(ctx.viewports.main.H)
    for (let i = 0; i < hooks.length; i++) {
      try {
        hooks[i](dt, animT)
      } catch (e) {
        console.error('[skin-deep] onFrame hook failed', e)
      }
    }
    // Keep controls and DOM updates responsive, but leave a settled canvas
    // with the compositor. Explicit frame requests still perform real draws.
    if (!needsRender && !frameWaiters.length) return
    needsRender = false
    R.render()
    const info = ctx.renderer.info
    lastStats.drawCalls = info.render.calls
    lastStats.triangles = info.render.triangles
    lastStats.trianglesMain = R.passStats?.mainTriangles ?? info.render.triangles
    lastStats.trianglesMag = info.render.triangles - lastStats.trianglesMain
    lastStats.programs = info.programs?.length ?? 0
    F[3] = performance.now() - t0
    F[2] = F[2] ? F[2] * 0.9 + (1000 / Math.max(1, dt)) * 0.1 : 1000 / Math.max(1, dt)
    ctx.quality.onFrame(dt)
    frameNo++
    for (let i = frameWaiters.length - 1; i >= 0; i--) {
      if (frameNo >= frameWaiters[i].at) {
        frameWaiters[i].resolve(frameNo)
        frameWaiters.splice(i, 1)
      }
    }
  }

  ctx.loop = {
    invalidate,
    start() {
      if (running) return
      running = true
      F[0] = 0
      raf = requestAnimationFrame(frame)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    pause() {
      paused = true
    },
    resume() {
      invalidate()
      paused = false
      F[0] = 0
    },
    /** Promise resolving after n more rendered frames */
    frames(n = 1) {
      return new Promise((resolve) => frameWaiters.push({ at: frameNo + Math.max(1, n), resolve }))
    },
    /** render one frame synchronously (boot), outside the rAF loop */
    renderNow() {
      rig.update(0)
      R.syncDisplay()
      R.render()
    },
    get frame() {
      return frameNo
    },
    get running() {
      return running && !paused
    },
    stats: () => ({ ...lastStats, fps: F[2], frameMs: F[3] }),
  }
  ctx.render = R
  ctx.tierCaps = TIER_CAPS[tier]
  return ctx
}
