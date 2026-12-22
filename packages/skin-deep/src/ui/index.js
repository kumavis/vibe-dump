// src/ui/index.js — WP5. Entry points of SPEC §5.17: initUI(ctx) installs ctx.labels (the §5.9 registry; scenarios
// reach it only through ctx) and registers the §3.1-§3.3 labels, then wires the shell, timeline, info card, gauges,
// scale bar, magnifier frame, references, structure index and the accessibility layer. updateUI / onViewUI are
// called by main.js on `state:changed` / `view:changed`. The UI only mirrors the engine (scenario:changed,
// time:changed, state:changed) and emits bus events; it never computes scenario time itself.

import { EVENTS } from '../core/contract.js'
import { LABELS } from '../data/labels.js'
import { byId, h } from './dom.js'
import { createLabels } from './labels.js'
import { createScaleBar } from './scalebar.js'
import { createTimeline } from './timeline.js'
import { createInfoCard } from './infocard.js'
import { createGauges } from './gauges.js'
import { createReferences } from './references.js'
import { createStructureIndex } from './structure-index.js'
import { createMagnifier } from './magnifier.js'
import { createShell } from './shell.js'
import { createZoneOverlay } from './zones-overlay.js'
import { createA11y, createAnnouncer, createDialogs, KEYMAP } from './a11y.js'

const UI = new WeakMap() // ctx -> modules (nothing else is hung on ctx, §5.16)

/** initUI(ctx): installs ctx.labels and registers the §3.1-3.3 labels (§5.2 step 4). */
export function initUI(ctx) {
  if (typeof document === 'undefined' || !byId('labels')) {
    // headless / markup missing: keep a recording registry so scenarios can still register labels
    if (!ctx.labels) installNullLabels(ctx)
    return
  }
  const announce = createAnnouncer()
  const labels = createLabels(ctx)
  ctx.labels = labels.api
  for (const row of LABELS) labels.api.register(row)

  let layoutQueued = false
  const onLayout = () => {
    if (layoutQueued) return
    layoutQueued = true
    requestAnimationFrame(() => {
      layoutQueued = false
      labels.invalidateLayout()
      magnifier.emitRect()
    })
  }
  const dialogs = createDialogs({ onChange: onLayout })
  const magnifier = createMagnifier(ctx, { announce, onLayout: () => labels.invalidateLayout() })
  const refs = createReferences(ctx, { labels, dialogs })
  const info = createInfoCard(ctx, { labels: { get: labels.api.get, select: labels.select }, openRefs: refs.open })
  const gauges = createGauges(ctx)
  const timeline = createTimeline(ctx)
  const index = createStructureIndex(ctx, { labels, dialogs, announce })
  const shell = createShell(ctx, { labels, magnifier, announce, onLayout })
  const scale = createScaleBar({ root: byId('scalebar'), bar: byId('scalebar-bar'), label: byId('scalebar-label'), fov: byId('fov'), ghosts: true, announce })

  // key map dialog
  const help = byId('help')
  const keys = byId('help-keys')
  for (const [k, what] of KEYMAP) keys.append(h('dt', {}, h('kbd', { text: k })), h('dd', { text: what }))
  const toggleHelp = () => dialogs.toggle(help, byId('help-title'))

  createA11y(ctx, {
    timeline,
    toggleSetting: shell.toggleSetting,
    openIndex: () => index.open(),
    toggleHelp,
    dialogs,
    infoCard: info,
    announce,
    onCamera: () => labels.setExploring(true),
    preset: shell.preset,
  })

  byId('refs-button').addEventListener('click', () => (dialogs.isOpen(byId('refs-panel')) ? refs.close() : refs.open()))
  byId('index-button').addEventListener('click', () => (dialogs.isOpen(byId('structure-index')) ? index.close() : index.open()))
  byId('help-button').addEventListener('click', toggleHelp)
  for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', () => dialogs.close(byId(b.dataset.close)))
  const badge = byId('truescale-badge')
  badge.addEventListener('click', (e) => {
    e.stopPropagation() // the scale bar's own click toggles the reference ghosts
    ctx.bus.emit(EVENTS.LABEL_SELECT, { id: 'truescale' })
    if (window.matchMedia('(max-width: 899px)').matches) shell.setSheet('half')
  })
  // the info card lives in the bottom sheet on phones: a selection raises the sheet to half height, 350 ms later and
  // only if no other touch began meanwhile (so the second tap of a double tap still lands on the canvas, §5.19)
  let sheetTimer = 0
  const cancelSheet = () => clearTimeout(sheetTimer)
  byId('canvas-host').addEventListener('pointerdown', cancelSheet, true)
  byId('labels').addEventListener('pointerdown', cancelSheet, true)
  ctx.bus.on(EVENTS.LABEL_SELECT, ({ id, from }) => {
    if (!id) return
    if (window.matchMedia('(max-width: 899px)').matches && byId('sheet').dataset.state === 'peek') {
      cancelSheet()
      sheetTimer = setTimeout(() => byId('sheet').dataset.state === 'peek' && shell.setSheet('half'), 350)
    }
    const d = labels.api.get(id)
    if (d && from === 'pick') announce(`${d.text}. ${d.description}`)
  })
  ctx.bus.on(EVENTS.READY, () => {
    document.documentElement.classList.add('ui-ready')
    onLayout()
  })
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(onLayout)
    for (const id of ['topbar', 'panel-right', 'panel-left', 'timeline', 'sheet', 'presets', 'scalebar']) {
      const el = byId(id)
      if (el) ro.observe(el)
    }
  }
  const zonesOverlay = createZoneOverlay(ctx)
  ctx.bus.on(EVENTS.SETTING_SET, () => zonesOverlay.markDirty(true))
  ctx.bus.on(EVENTS.MAGNIFIER_RECT, () => zonesOverlay.markDirty())
  ctx.onFrame?.(() => {
    if (labels.dirty) labels.update()
    zonesOverlay.update()
  })

  UI.set(ctx, { labels, info, gauges, timeline, shell, scale, magnifier, refs, index, zonesOverlay })
}

/** updateUI(ctx, state, dirty): mirror a new TissueState (§5.17). */
export function updateUI(ctx, state, dirty) {
  const ui = UI.get(ctx)
  if (!ui || !state) return
  if (!dirty || dirty.highlights) ui.labels.api.setHighlights(state.highlights)
  ui.info.update(state, dirty)
  if (!dirty || dirty.gauges) ui.gauges.update(state)
  if (!dirty || dirty.overrides || dirty.settings) ui.shell.syncToggles()
  ui.labels.markDirty()
  ui.zonesOverlay.markDirty(true)
}

/** onViewUI(ctx, view): scale bar, field of view and preset highlight follow the main view (§5.17). */
export function onViewUI(ctx, view) {
  const ui = UI.get(ctx)
  if (!ui || !view) return
  if (view.viewport === 'main') {
    ui.scale.update(view.mmPerPx, view.H)
    ui.shell.markPreset(view.H)
    ui.zonesOverlay.markDirty()
  }
  ui.labels.markDirty()
}

function installNullLabels(ctx) {
  const labels = new Map()
  ctx.labels = {
    register(def) {
      labels.set(def.id, def)
      return { setVisible() {}, highlight() {}, remove: () => labels.delete(def.id) }
    },
    get: (id) => labels.get(id) ?? null,
    list: () => [...labels.keys()],
    setHighlights() {},
    visible: () => [],
  }
}
