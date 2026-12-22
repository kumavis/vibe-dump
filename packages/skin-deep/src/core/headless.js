// src/core/headless.js — createHeadlessContext() for Node check scripts (SPEC §5.16).
// The pure part of ctx plus recording, GPU-free registries: labels.register returns a no-op handle and records
// ids (check-wp6/7/8 assert §3.4 registrations), micro.pinRegion returns an unpin, and scenarioLayer is a plain
// THREE.Group. No window/document/WebGL.

import { Group } from 'three'
import { GLOBAL_SEED, LOD } from './contract.js'
import { getLayout } from './layout.js'
import { createBus } from './bus.js'
import { makeEnv } from './engine.js'
import { baselineState, finalizeState, DEFAULT_SETTINGS } from './state.js'
import { createCapsuleRegistry } from './capsules.js'
import { createAnchors } from './anchors.js'
import { createInventory } from './inventory.js'

/** createHeadlessContext({ settings? }) -> ctx without GPU resources. */
export function createHeadlessContext({ settings = {} } = {}) {
  const layout = getLayout()
  const bus = createBus()
  const liveSettings = { ...DEFAULT_SETTINGS, ...settings }
  const ctx = {
    headless: true,
    seed: GLOBAL_SEED,
    layout,
    env: makeEnv(layout),
    bus,
    settings: liveSettings,
    display: { glass: liveSettings.glass, microtome: liveSettings.microtome, palette: liveSettings.palette },
    state: finalizeState(baselineState(liveSettings)),
    engine: null,
    tier: 0,
    capsules: createCapsuleRegistry({ tier: 0 }),
    anchors: null,
    inventory: createInventory(),
    lod: { register: () => {}, weight: () => 0, applyViewport: () => {} },
    pick: { addProvider: () => () => {}, at: () => null },
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    scenarioLayer: new Group(),
    clipPlanes: [],
    uniforms: {},
    cameraApi: {
      orbitBy() {},
      zoomBy() {},
      panBy() {},
      flyTo: () => Promise.resolve(),
      preset() {},
      getView: () => ({ target: [0, 0, -2.5], dir: [-0.62, -0.55, 0.56], H: 20, d: 0 }),
      markUserInteraction() {},
    },
    viewports: { main: null, magnifier: null },
    onFrame: () => () => {},
  }
  ctx.scenarioLayer.layers.set(LOD.PROPS)
  ctx.anchors = createAnchors({ getState: () => ctx.state })

  const pins = new Map()
  let pinSeq = 0
  ctx.micro = {
    pinRegion({ center, radius, id } = {}) {
      const key = ++pinSeq
      pins.set(key, { center, radius, id })
      return () => pins.delete(key)
    },
    pins: () => [...pins.values()],
    stats: () => ({ bricks: 0, instances: 0, triangles: 0, pins: pins.size }),
  }

  const labels = new Map()
  const registered = []
  ctx.labels = {
    register(def) {
      if (!def || !def.id) throw new Error('labels.register: def.id required')
      const entry = { def, visible: true, highlighted: false }
      labels.set(def.id, entry)
      registered.push(def.id)
      return {
        setVisible(b) {
          entry.visible = !!b
        },
        highlight(b) {
          entry.highlighted = !!b
        },
        remove() {
          if (labels.get(def.id) === entry) labels.delete(def.id)
        },
      }
    },
    get: (id) => labels.get(id)?.def ?? null,
    list: () => [...labels.keys()],
    setHighlights(ids) {
      for (const [id, e] of labels) e.highlighted = ids.includes(id)
    },
    /** every id ever registered (in order), for check scripts */
    registered: () => [...registered],
  }
  return ctx
}
