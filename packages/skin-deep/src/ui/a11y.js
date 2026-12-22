// src/ui/a11y.js — WP5. Accessibility layer (render-tech §6.4, §5.19): the keyboard map (arrows orbit, +/- zoom,
// 1-5 presets, Space play / pause, [ ] previous / next keyframe, Shift+[ ] fine scrub, G glass, H H&E colours, I
// structure index, ? keys, Esc closes), the polite live region `#live`, the canvas's role="img" aria-label (scenario
// + clock + caption), reduced motion (prefers-reduced-motion and the in-app toggle) and the non-modal dialogs
// (references, structure index, key map) with focus return. The camera is driven only through ctx.cameraApi; every
// keyboard camera input marks a user interaction (§5.19).

import { EVENTS, PRESETS } from '../core/contract.js'
import { byId } from './dom.js'

export const KEYMAP = Object.freeze([
  ['\u2190 \u2192 \u2191 \u2193', 'Turn the block'],
  ['+  \u2212', 'Zoom in / out'],
  ['1 \u2013 5', 'Block, Surface, Layers, Epidermis, Cell'],
  ['Space', 'Play / pause'],
  ['[  ]', 'Previous / next keyframe (Shift: small step)'],
  ['G', 'Glass on / off'],
  ['H', 'Living / H&E colours'],
  ['I', 'Structure index'],
  ['?', 'This list'],
  ['Esc', 'Close a panel or card'],
])

const ORBIT_STEP = (6 * Math.PI) / 180
const PRESET_KEYS = Object.keys(PRESETS) // block, surface, layers, epidermis, cell

/** Live region: polite, de-duplicated, re-announces identical text after a clear. */
export function createAnnouncer() {
  const live = byId('live')
  let timer = 0
  let last = ''
  return function announce(text) {
    if (!live || !text) return
    clearTimeout(timer)
    if (text === last) live.textContent = ''
    last = text
    timer = setTimeout(() => {
      live.textContent = text
    }, 60)
  }
}

/** Non-modal dialogs with focus return. */
export function createDialogs({ onChange } = {}) {
  const openers = new Map()
  function open(panel, focusEl = null) {
    if (!panel) return
    openers.set(panel, document.activeElement)
    panel.hidden = false
    panel.setAttribute('aria-hidden', 'false')
    ;(focusEl ?? panel.querySelector('h2') ?? panel).focus?.({ preventScroll: true })
    onChange?.()
  }
  function close(panel) {
    if (!panel || panel.hidden) return false
    panel.hidden = true
    panel.setAttribute('aria-hidden', 'true')
    const back = openers.get(panel)
    openers.delete(panel)
    if (back && document.contains(back)) back.focus?.({ preventScroll: true })
    onChange?.()
    return true
  }
  const toggle = (panel, focusEl) => (panel.hidden ? open(panel, focusEl) : close(panel))
  function closeTop() {
    for (const p of [...openers.keys()].reverse()) if (close(p)) return true
    return false
  }
  return { open, close, toggle, closeTop, isOpen: (p) => !!p && !p.hidden }
}

function typingTarget(t) {
  if (!t || !t.closest) return false
  if (t.isContentEditable) return true
  const tag = t.tagName
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (tag === 'INPUT') return !['button', 'checkbox', 'radio'].includes(t.type)
  return false
}

/**
 * createA11y(ctx, { timeline, toggles: { glass, palette }, index, help, dialogs, infoCard, announce, onCamera })
 * installs the keyboard map and the canvas label; returns { setCanvasLabel() }.
 */
export function createA11y(ctx, { timeline, toggleSetting, openIndex, toggleHelp, dialogs, infoCard, announce, onCamera, preset = null }) {
  const host = byId('canvas-host')
  let def = null
  let clockLabel = ''
  let caption = ''

  function setCanvasLabel() {
    const parts = [def?.title ?? 'Skin Deep', clockLabel].filter(Boolean).join(', ')
    const text = `True-scale 1 cm block of forearm skin. ${parts}${caption ? `: ${caption}` : ''}`
    if (host.getAttribute('aria-label') !== text) host.setAttribute('aria-label', text)
  }

  ctx.bus.on(EVENTS.SCENARIO_CHANGED, (p) => {
    def = p.def
    setCanvasLabel()
    announce(`${p.def.title}${p.def.subtitle ? `: ${p.def.subtitle}` : ''}`)
  })
  ctx.bus.on(EVENTS.TIME_CHANGED, (p) => {
    if (p.label !== clockLabel) {
      clockLabel = p.label
      setCanvasLabel()
    }
  })
  ctx.bus.on(EVENTS.STATE_CHANGED, ({ state, dirty }) => {
    if (!dirty || dirty.caption) {
      caption = state.caption ?? ''
      setCanvasLabel()
      if (caption && dirty?.caption) announce(caption)
    }
  })

  // reduced motion: follow the OS setting live; the in-app toggle overrides it (setting:set reducedMotion)
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  const applyMotion = () => document.documentElement.classList.toggle('reduced-motion', !!ctx.settings?.reducedMotion)
  mq?.addEventListener?.('change', (e) => ctx.bus.emit(EVENTS.SETTING_SET, { key: 'reducedMotion', value: e.matches }))
  ctx.bus.on(EVENTS.SETTING_SET, ({ key }) => key === 'reducedMotion' && queueMicrotask(applyMotion))
  applyMotion()

  const cam = () => ctx.cameraApi

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    const t = e.target
    if (e.key === 'Escape') {
      if (dialogs.closeTop()) return e.preventDefault()
      if (infoCard.mode === 'structure') {
        infoCard.close()
        return e.preventDefault()
      }
      return
    }
    if (typingTarget(t)) return
    const inSlider = t?.type === 'range'
    const inTabs = !!t?.closest?.('[role="tablist"]')
    const inList = !!t?.closest?.('#index-list')
    const onButton = t?.tagName === 'BUTTON' || t?.tagName === 'SUMMARY' || t?.tagName === 'A'
    const k = e.key
    if (k.startsWith('Arrow')) {
      if (inSlider || inTabs || inList || t?.closest?.('#magnifier')) return
      e.preventDefault()
      const d = { ArrowLeft: [-ORBIT_STEP, 0], ArrowRight: [ORBIT_STEP, 0], ArrowUp: [0, -ORBIT_STEP], ArrowDown: [0, ORBIT_STEP] }[k]
      cam()?.orbitBy(d[0], d[1])
      onCamera?.()
      return
    }
    if (k === '+' || k === '=' || k === 'Add') {
      e.preventDefault()
      cam()?.zoomBy(0.8)
      onCamera?.()
      return
    }
    if (k === '-' || k === '_' || k === 'Subtract') {
      e.preventDefault()
      cam()?.zoomBy(1.25)
      onCamera?.()
      return
    }
    if (/^[1-5]$/.test(k)) {
      if (inSlider) return
      e.preventDefault()
      const name = PRESET_KEYS[Number(k) - 1]
      if (preset) preset(name) // the shell's presets (Layers / Epidermis / Cell fly to a section, QC UX-4)
      else cam()?.preset(name)
      onCamera?.()
      announce(`${name[0].toUpperCase()}${name.slice(1)} view`)
      return
    }
    if (k === ' ' || k === 'Spacebar') {
      if (onButton || inSlider) return
      e.preventDefault()
      timeline.togglePlay()
      return
    }
    if (k === '[' || k === ']' || k === '{' || k === '}') {
      e.preventDefault()
      timeline.step(k === ']' || k === '}' ? 1 : -1, e.shiftKey || k === '{' || k === '}')
      return
    }
    const lk = k.toLowerCase()
    if (lk === 'g') {
      e.preventDefault()
      toggleSetting('glass')
    } else if (lk === 'h') {
      e.preventDefault()
      toggleSetting('palette')
    } else if (lk === 'i') {
      e.preventDefault()
      openIndex()
    } else if (k === '?') {
      e.preventDefault()
      toggleHelp()
    }
  })

  setCanvasLabel()
  return { setCanvasLabel }
}
