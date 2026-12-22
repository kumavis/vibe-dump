// src/ui/magnifier.js — WP5. The magnifier frame (§1.2 mechanism 3): a picture-in-picture of the SAME true-scale scene
// rendered by WP1's second camera into the #magnifier-view rect. WP5 owns the frame, the `× N` badge (N = main H /
// inset H rounded to 1-2-5), the inset's own scale bar, close / re-open, dragging (mouse and touch), the scenario's
// side toggle (state.props.magnifierToggle, LEAD RESOLUTION LR-6) and `magnifier:rect` (CSS px relative to
// #canvas-host, emitted on layout changes only; the renderer never measures the DOM per frame).

import { EVENTS } from '../core/contract.js'
import { h, byId, clear, setText, setPressed } from './dom.js'
import { createScaleBar } from './scalebar.js'

/** Magnification badge value: main H / inset H rounded to the nearest 1-2-5 step (in log space). */
export function magnification(mainH, magH) {
  if (!(mainH > 0) || !(magH > 0)) return null
  const r = mainH / magH
  const e = Math.floor(Math.log10(r))
  const base = 10 ** e
  let best = 1
  let bd = Infinity
  for (const s of [1, 2, 5, 10]) {
    const d = Math.abs(Math.log(r / (s * base)))
    if (d < bd) {
      bd = d
      best = s
    }
  }
  return Number((best * base).toPrecision(3))
}

export function createMagnifier(ctx, { announce, onLayout }) {
  const root = byId('magnifier')
  const view = byId('magnifier-view')
  const badge = byId('magnifier-badge')
  const close = byId('magnifier-close')
  const reopen = byId('magnifier-reopen')
  const toggles = byId('magnifier-toggle')
  const sb = byId('magnifier-scalebar')
  const sbBar = h('span', { class: 'sb-bar' })
  const sbLabel = h('span', { class: 'sb-label' })
  sb.append(sbBar, sbLabel)
  // the inset's bar leaves room for its label ("200 µm" ~ 50 px at --fs-xs, 6 px gap, 8 px margins each side):
  // at the 156 px mobile inset the bar is <= 80 px, so bar + label stay inside the frame (INT-open g)
  const SB_LABEL_ROOM_PX = 72
  const bar = createScaleBar({ root: sb, bar: sbBar, label: sbLabel, maxPx: () => Math.max(24, Math.min(200, (view.clientWidth || 300) - 8 - SB_LABEL_ROOM_PX)) })

  let scenarioView = null // the view the scenario (engine) asked for
  let current = null // the view shown
  let userClosed = false
  let userOpened = false
  let mainH = 0
  let magH = 0
  let drag = null
  let offset = null // user drag offset (px) from the CSS position
  let lastRect = null
  let toggleKey = ''

  const host = () => ctx.host ?? byId('canvas-host')

  function emitRect() {
    let rect = null
    if (!root.hidden && current) {
      const hr = host().getBoundingClientRect()
      const vr = view.getBoundingClientRect()
      if (vr.width > 4 && vr.height > 4) rect = { x: Math.round(vr.left - hr.left), y: Math.round(vr.top - hr.top), w: Math.round(vr.width), h: Math.round(vr.height) }
    }
    const key = rect ? `${rect.x},${rect.y},${rect.w},${rect.h}` : 'null'
    if (key === lastRect) return
    lastRect = key
    ctx.bus.emit(EVENTS.MAGNIFIER_RECT, rect)
    onLayout?.()
  }

  function show(v, { emit = false } = {}) {
    current = v
    root.hidden = !v
    reopen.hidden = !!v || !scenarioView
    if (emit) ctx.bus.emit(EVENTS.MAGNIFIER_SET, v)
    applyOffset()
    emitRect()
    renderToggles()
  }

  function applyOffset() {
    root.style.transform = offset ? `translate(${offset.x}px, ${offset.y}px)` : ''
  }

  function renderToggles() {
    const opts = ctx.state?.props?.magnifierToggle?.options ?? []
    const key = JSON.stringify(opts.map((o) => o.label))
    if (key !== toggleKey) {
      toggleKey = key
      clear(toggles)
      toggles.hidden = opts.length === 0
      opts.forEach((o, i) => {
        toggles.append(
          h('button', {
            class: 'mag-opt',
            text: o.label,
            attrs: { type: 'button', 'aria-pressed': 'false' },
            dataset: { index: i },
            on: {
              click: () => {
                const opt = ctx.state?.props?.magnifierToggle?.options?.[i]
                if (!opt) return
                userClosed = false
                show(opt.view, { emit: true })
                announce?.(`Magnifier: ${opt.label}`)
              },
            },
          }),
        )
      })
    }
    const cur = JSON.stringify(current)
    for (const b of toggles.children) {
      const o = opts[Number(b.dataset.index)]
      setPressed(b, !!o && JSON.stringify(o.view) === cur)
    }
  }

  // ---- engine / user events ------------------------------------------------------------------
  ctx.bus.on(EVENTS.MAGNIFIER_SET, (v) => {
    // emitted by the engine when state.magnifier changes, and by this module for user choices
    if (v === current) return
    current = v ?? null
    root.hidden = !current
    reopen.hidden = !!current || !scenarioView
    applyOffset()
    emitRect()
    renderToggles()
  })
  ctx.bus.on(EVENTS.STATE_CHANGED, ({ state, dirty }) => {
    if (!dirty || dirty.magnifier) {
      scenarioView = state.magnifier ?? null
      if (userClosed && scenarioView) {
        // a keyframe that changes the magnifier re-opens it (LR-6: the user's choice holds until then)
        userClosed = false
      }
      if (!scenarioView && !userOpened) reopen.hidden = true
    }
    if (!dirty || dirty.any) renderToggles()
  })
  ctx.bus.on(EVENTS.SCENARIO_CHANGED, () => {
    userClosed = false
    userOpened = false
    toggleKey = ''
  })
  ctx.bus.on(EVENTS.VIEW_CHANGED, (v) => {
    if (v.viewport === 'magnifier') {
      magH = v.H
      bar.update(v.mmPerPx, v.H)
    } else mainH = v.H
    const n = magnification(mainH, magH)
    setText(badge, n ? `\u00d7${n}` : '')
    badge.setAttribute('aria-label', n ? `Magnified ${n} times` : '')
  })

  close.addEventListener('click', () => {
    userClosed = true
    userOpened = false
    show(null, { emit: true })
    reopen.hidden = !scenarioView
    announce?.('Magnifier closed')
  })
  reopen.addEventListener('click', () => {
    userClosed = false
    show(scenarioView, { emit: true })
  })

  /** Open the magnifier on what the main camera looks at, ~10x closer (layers panel "Magnifier" button). */
  function openAtTarget() {
    const v = ctx.cameraApi?.getView?.()
    if (!v) return
    userOpened = true
    userClosed = false
    show({ target: v.target, dir: v.dir, H: Math.max(0.02, v.H / 10) }, { emit: true })
  }

  // ---- drag the frame (mouse and touch, §5.19) -----------------------------------------------
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: offset?.x ?? 0, oy: offset?.y ?? 0 }
    root.setPointerCapture(e.pointerId)
    root.classList.add('dragging')
    e.preventDefault()
  })
  root.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    offset = { x: drag.ox + e.clientX - drag.x, y: drag.oy + e.clientY - drag.y }
    applyOffset()
  })
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    root.classList.remove('dragging')
    keepOnScreen()
    emitRect()
  }
  root.addEventListener('pointerup', endDrag)
  root.addEventListener('pointercancel', endDrag)
  root.addEventListener('keydown', (e) => {
    // keyboard move: arrow keys while the frame has focus
    const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]
    if (!d || e.target !== root) return
    e.preventDefault()
    e.stopPropagation()
    offset = { x: (offset?.x ?? 0) + d[0], y: (offset?.y ?? 0) + d[1] }
    applyOffset()
    keepOnScreen()
    emitRect()
  })

  function keepOnScreen() {
    if (!offset) return
    const r = root.getBoundingClientRect()
    const hr = host().getBoundingClientRect()
    let dx = 0
    let dy = 0
    if (r.left < hr.left) dx = hr.left - r.left
    if (r.right > hr.right) dx = hr.right - r.right
    if (r.top < hr.top) dy = hr.top - r.top
    if (r.bottom > hr.bottom) dy = hr.bottom - r.bottom
    offset = { x: offset.x + dx, y: offset.y + dy }
    applyOffset()
  }

  if (typeof ResizeObserver === 'function') new ResizeObserver(() => emitRect()).observe(view)
  window.addEventListener('resize', () => {
    offset = null
    applyOffset()
    emitRect()
  })
  root.hidden = true
  reopen.hidden = true
  toggles.hidden = true

  return {
    emitRect,
    openAtTarget,
    resetPosition() {
      offset = null
      applyOffset()
      emitRect()
    },
    get open() {
      return !!current
    },
    close: () => close.click(),
  }
}
