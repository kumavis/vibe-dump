// src/ui/shell.js — WP5. The app shell (§5.12, render-tech §9, §5.19): mode tabs (emit `mode:set`), the scenario list
// of the current mode (`scenario:set`), variant controls from def.variants honouring `when` (`variant:set`), zoom
// presets (Block / Surface: ctx.cameraApi.preset; Layers / Epidermis / Cell: a section on the nearest cut face; the
// chosen preset is lit while the view is still there), the H&E stain notice, the first-visit coach chip, the View
// panel (Glass, microtome + axis + position,
// Living / H&E palette, hypodermis 2-8 mm, rare structures, auto camera, magnifier, reduced motion, quality: all
// `setting:set`; a scenario override shows as "set by scenario"), side panels collapsed by default
// (the thumbnail), the mobile bottom sheet below 900 px (peek: caption strip, chapters, timeline; half; full; the
// View panel is its last section) and the true-scale
// notice (shown while any `truescale:notice` source is active).

import { EVENTS, PRESETS } from '../core/contract.js'
import { tickPositions, tickTarget } from './timeline.js'
import { resolveVariants } from '../core/engine.js'
import { h, byId, clear, setText, setPressed, fmtNum } from './dom.js'
import { visibleRect, offsetIntoView } from './viewrect.js'

const SHEET_STATES = ['peek', 'half', 'full']

/** QC UX-4: the Layers / Epidermis / Cell presets fly to a SECTION of the skin on the nearest cut face (face-on,
 * slightly from above so the surface edge stays in view), centred at a depth that shows what the name promises:
 * Layers 0.3 mm (epidermis, papillary and upper reticular dermis in a 0.75 mm field), Epidermis 45 um (all four
 * strata in 0.16 mm), Cell 30 um (spinous keratinocytes in 25 um). Block and Surface stay WP1 zoom presets. */
export const SECTION_PRESETS = Object.freeze({ layers: 0.3, epidermis: 0.045, cell: 0.03 })
const FACE_PLANES = Object.freeze([
  { axis: 'x', sign: -1 }, { axis: 'x', sign: 1 }, { axis: 'y', sign: -1 }, { axis: 'y', sign: 1 },
])

/**
 * sectionPresetView(name, view, { microtome, zTop }) -> { target: [x,y,z], dir: [x,y,z], H } (pure).
 * The face whose outward normal best matches the current viewing direction (the microtome cap replaces the face it
 * removed), at the current target's coordinate along that face (kept inside the block and the kept half).
 */
export function sectionPresetView(name, view, { microtome = null, zTop = () => 0 } = {}) {
  const depth = SECTION_PRESETS[name]
  if (depth === undefined || !view) return null
  const T = view.target ?? [0, 0, -2.5]
  const D = view.dir ?? [-0.62, -0.55, 0.56]
  const mt = microtome && microtome.pos > -5 && microtome.pos < 4.7 ? microtome : null
  let best = null
  for (const f of FACE_PLANES) {
    const n = f.axis === 'x' ? [f.sign, 0, 0] : [0, f.sign, 0]
    // the microtome removes the half toward -axis: that face is replaced by the cap at pos (outward normal -axis)
    const c = mt && mt.axis === f.axis && f.sign < 0 ? mt.pos : 5 * f.sign
    const score = D[0] * n[0] + D[1] * n[1]
    if (!best || score > best.score) best = { ...f, n, c, score }
  }
  const lo = (axis) => (mt && mt.axis === axis ? Math.min(4.6, mt.pos + 0.3) : -4.6)
  const clampTo = (v, axis) => Math.min(4.6, Math.max(lo(axis), v))
  const x = best.axis === 'x' ? best.c : clampTo(T[0], 'x')
  const y = best.axis === 'y' ? best.c : clampTo(T[1], 'y')
  const z = zTop(x, y) - depth
  const lift = name === 'cell' ? 0.22 : 0.34
  const k = Math.sqrt(1 - lift * lift)
  return { target: [x, y, z], dir: [best.n[0] * k, best.n[1] * k, lift], H: PRESETS[name], normal: [best.n[0], best.n[1], 0] }
}

/** Preset whose H is nearest the current H (log distance), or null when far from all (> x1.6). */
export function nearestPreset(H) {
  let best = null
  let bd = Infinity
  for (const [name, ph] of Object.entries(PRESETS)) {
    const d = Math.abs(Math.log(H / ph))
    if (d < bd) {
      bd = d
      best = name
    }
  }
  return bd < Math.log(1.6) ? best : null
}

export function createShell(ctx, { labels, magnifier, announce, onLayout }) {
  const app = byId('app')
  const tabs = [...byId('mode-tabs').querySelectorAll('[data-mode]')]
  const list = byId('scenario-list')
  const variantsEl = byId('variant-controls')
  const presetBtns = [...byId('presets').querySelectorAll('[data-preset]')]
  const panelRight = byId('panel-right')
  const panelLeft = byId('panel-left')
  const btnRight = byId('toggle-panel-right')
  const btnLeft = byId('toggle-panel-left')
  const sheet = byId('sheet')
  const grip = byId('sheet-grip')
  const notice = byId('notice-truescale')
  const noticeHe = byId('notice-he')
  const magHe = byId('magnifier-he')
  const narrowMq = matchMedia('(max-width: 899px)')

  let def = null
  let variants = {}
  let mode = 'anatomy'

  // ---- mode tabs (role=tablist: arrows move, Enter/Space/click select) ----------------------------
  function setModeUi(m) {
    mode = m
    for (const b of tabs) {
      const on = b.dataset.mode === m
      b.setAttribute('aria-selected', on ? 'true' : 'false')
      b.tabIndex = on ? 0 : -1
    }
  }
  for (const b of tabs) {
    b.addEventListener('click', () => {
      if (b.dataset.mode === mode && def?.mode === mode) return revealSelection()
      setModeUi(b.dataset.mode)
      ctx.bus.emit(EVENTS.MODE_SET, { mode: b.dataset.mode })
    })
  }
  byId('mode-tabs').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement)
    if (i < 0) return
    let j = -1
    if (e.key === 'ArrowRight') j = (i + 1) % tabs.length
    else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') j = 0
    else if (e.key === 'End') j = tabs.length - 1
    if (j < 0) return
    e.preventDefault()
    tabs[j].focus()
    tabs[j].click()
  })

  // ---- scenario list ----------------------------------------------------------------------------
  // Short names fit the chapter strip. The full title stays in the info card.
  const shortTitle = {
    'care-wash': 'Cleansing',
    'care-sun-unprotected': 'Sunburn and tan',
    'care-sunscreen': 'Sunscreen dose',
    'care-twenty-summers': 'Twenty summers',
    'care-retinoid': 'Tretinoin',
    'care-winter-moisturize': 'Winter dryness',
    'cond-psoriasis': 'Psoriasis',
    'cond-ak-scc': 'Sun damage',
    'cond-melanoma': 'Melanoma',
    'cond-folliculitis': 'Folliculitis',
    'cond-tinea': 'Ringworm',
    'cond-contact-dermatitis': 'Contact dermatitis',
    'cut-incision': 'Incision',
    'cut-laceration': 'Deep laceration',
    'cut-care-compare': 'Graze care',
    'cut-scratch': 'Scratch',
  }
  const back = byId('browse-back')
  const forward = byId('browse-forward')
  let renderedMode = null
  let selected = null
  let stops = []

  function updateBrowse() {
    back.disabled = list.scrollLeft < 1
    forward.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1
  }
  list.addEventListener('scroll', updateBrowse, { passive: true })
  for (const button of [back, forward]) {
    button.addEventListener('click', () => {
      list.scrollBy({ left: (button === back ? -1 : 1) * list.clientWidth * 0.75 })
    })
  }
  function revealSelection() {
    if (!selected) return
    const x = selected.offsetLeft
    if (x < list.scrollLeft + 18 || x + selected.offsetWidth > list.scrollLeft + list.clientWidth - 18) {
      list.scrollLeft = x + (selected.offsetWidth - list.clientWidth) / 2
    }
    updateBrowse()
  }
  new ResizeObserver(revealSelection).observe(list)
  function markItem(item) {
    if (selected === item) return
    selected?.removeAttribute('aria-current')
    selected = item
    selected.setAttribute('aria-current', 'true')
    revealSelection()
  }
  function renderList() {
    // Retain focus and the user's scroll position when the scenario or its variants change.
    if (renderedMode !== mode) {
      renderedMode = mode
      clear(list)
      list.scrollLeft = 0
      const tour = mode === 'anatomy'
      stops = tour ? tickPositions(def, variants) : []
      const items = tour ? stops : ctx.engine.list(mode)
      const chapter = tabs.find((b) => b.dataset.mode === mode).textContent
      list.setAttribute('aria-label', chapter + (tour ? ' tour stops' : ' scenarios'))
      for (const item of items) {
        list.append(h('button', {
          class: 'scn',
          text: tour ? item.label : shortTitle[item.id] ?? item.title,
          attrs: { type: 'button', title: tour ? null : item.title },
          dataset: tour ? { stop: item.index } : { scenario: item.id },
          on: { click: () => {
            if (tour) ctx.bus.emit(EVENTS.TIME_SET, { t: tickTarget(def, variants, item) })
            else if (def.id !== item.id) ctx.bus.emit(EVENTS.SCENARIO_SET, { id: item.id, variants: {} })
            if (narrowMq.matches) setSheet('peek')
          } },
        }))
      }
    }
    if (!stops.length) markItem([...list.children].find((b) => b.dataset.scenario === def.id))
  }
  ctx.bus.on(EVENTS.TIME_CHANGED, ({ t }) => {
    if (stops.length) markItem(list.children[Math.min(stops.length - 1, Math.floor((t + 1e-6) * stops.length))])
  })

  // ---- variants (segmented button groups; `when` false -> disabled, forced default) -------------
  function renderVariants() {
    clear(variantsEl)
    const vs = def?.variants ?? []
    variantsEl.hidden = vs.length === 0
    const resolved = def ? resolveVariants(def, variants) : {}
    for (const v of vs) {
      const enabled = typeof v.when === 'function' ? !!v.when(resolved) : true
      const group = h('div', { class: `variant${enabled ? '' : ' disabled'}`, attrs: { role: 'group', 'aria-label': v.label } }, h('span', { class: 'variant-label', text: v.label }))
      const seg = h('div', { class: 'seg' })
      for (const o of v.options) {
        seg.append(
          h('button', {
            text: o.label,
            attrs: {
              type: 'button',
              'aria-pressed': resolved[v.key] === o.value ? 'true' : 'false',
              disabled: !enabled,
              title: enabled ? null : 'Not available with the other choices',
            },
            dataset: { variant: v.key, value: String(o.value) },
            on: { click: () => resolved[v.key] !== o.value && ctx.bus.emit(EVENTS.VARIANT_SET, { key: v.key, value: o.value }) },
          }),
        )
      }
      group.append(seg)
      variantsEl.append(group)
    }
  }

  ctx.bus.on(EVENTS.SCENARIO_CHANGED, (p) => {
    def = p.def
    variants = p.variants ?? {}
    setModeUi(p.def.mode)
    renderList()
    renderVariants()
    app.dataset.activeMode = p.def.mode
    panelRight.scrollTop = 0
    onLayout?.()
  })

  // ---- presets ----------------------------------------------------------------------------------
  // Block / Surface are WP1 zoom presets; Layers / Epidermis / Cell fly to a section on the nearest cut face (QC
  // UX-4), framed in the part of the canvas the panels leave free. The pressed preset is the one the user chose and
  // stays lit only while the camera is still there (a free zoom no longer lights an anatomy name over fat, UX-4);
  // the Block view also lights when a scenario frames the whole block.
  let activePreset = null
  function preset(name) {
    labels.setExploring(true)
    const pv = SECTION_PRESETS[name] !== undefined ? sectionPresetView(name, ctx.cameraApi?.getView?.(), { microtome: ctx.display?.microtome ?? null, zTop: (x, y) => ctx.solid?.zTop?.(x, y) ?? 0 }) : null
    activePreset = name
    if (!pv) return ctx.cameraApi?.preset(name)
    const vr = visibleRect({ narrow: narrowMq.matches })
    const n = pv.normal
    ctx.bus.emit(EVENTS.FOCUS_REQUEST, { target: offsetIntoView(pv.target, pv.dir, pv.H, vr, n), dir: pv.dir, H: pv.H })
    return null
  }
  for (const b of presetBtns) b.addEventListener('click', () => preset(b.dataset.preset))
  let lastPreset = ''
  function markPreset(H) {
    const busy = !!ctx.rig?.isBusy?.()
    if (activePreset && !busy && Math.abs(Math.log(H / PRESETS[activePreset])) > Math.log(1.3)) activePreset = null
    const p = activePreset ?? (nearestPreset(H) === 'block' ? 'block' : '')
    if (p === lastPreset) return
    lastPreset = p
    for (const b of presetBtns) setPressed(b, b.dataset.preset === p)
  }

  // ---- View panel --------------------------------------------------------------------------------
  const glassBtn = byId('toggle-glass')
  const mtBtn = byId('toggle-microtome')
  const mtSlider = byId('microtome-slider')
  const mtValue = byId('microtome-value')
  const mtControls = byId('microtome-controls')
  const axisBtns = [...mtControls.querySelectorAll('[data-axis]')]
  const palBtn = byId('toggle-palette')
  const hypSlider = byId('hypodermis-slider')
  const hypValue = byId('hypodermis-value')
  const rareBtn = byId('toggle-rare')
  const camBtn = byId('toggle-autocam')
  const magBtn = byId('toggle-magnifier')
  const motionBtn = byId('toggle-motion')
  let mtAxis = 'x'
  let mtRaf = 0

  const set = (key, value) => ctx.bus.emit(EVENTS.SETTING_SET, { key, value })
  /** Toggle a user setting (keyboard G / H use this too). */
  function toggleSetting(key) {
    const s = ctx.settings ?? {}
    if (key === 'glass') {
      const v = !(ctx.display?.glass ?? s.glass)
      set('glass', v)
      announce(v ? 'Glass on' : 'Glass off')
    } else if (key === 'palette') {
      const v = (ctx.display?.palette ?? s.palette) === 'he' ? 'living' : 'he'
      set('palette', v)
      announce(v === 'he' ? 'H and E stain colours (teaching view)' : 'Living colours')
    }
  }
  glassBtn.addEventListener('click', () => toggleSetting('glass'))
  palBtn.addEventListener('click', () => toggleSetting('palette'))
  mtBtn.addEventListener('click', () => {
    const on = !(ctx.display?.microtome ?? ctx.settings?.microtome)
    set('microtome', on ? { axis: mtAxis, pos: Number(mtSlider.value) } : null)
    announce(on ? 'Microtome on: the block is cut open' : 'Microtome off')
  })
  for (const b of axisBtns) {
    b.addEventListener('click', () => {
      mtAxis = b.dataset.axis
      for (const x of axisBtns) setPressed(x, x === b)
      set('microtome', { axis: mtAxis, pos: Number(mtSlider.value) })
    })
  }
  mtSlider.addEventListener('input', () => {
    setText(mtValue, `${Number(mtSlider.value).toFixed(2)} mm`)
    cancelAnimationFrame(mtRaf)
    mtRaf = requestAnimationFrame(() => set('microtome', { axis: mtAxis, pos: Number(mtSlider.value) }))
  })
  hypSlider.addEventListener('input', () => setText(hypValue, `${Number(hypSlider.value).toFixed(1)} mm`))
  // geometry rebuilds on a hypodermis change (§5.2): emit on release, not on every slider step
  hypSlider.addEventListener('change', () => {
    set('hypodermisMm', Number(hypSlider.value))
    announce(`Fat thickness ${Number(hypSlider.value).toFixed(1)} millimetres`)
  })
  rareBtn.addEventListener('click', () => set('showRare', !ctx.settings?.showRare))
  camBtn.addEventListener('click', () => set('autoCamera', ctx.settings?.autoCamera === false))
  motionBtn.addEventListener('click', () => set('reducedMotion', !ctx.settings?.reducedMotion))
  const qualityBtns = [...byId('quality-controls').querySelectorAll('[data-quality]')]
  for (const b of qualityBtns) b.addEventListener('click', () => set('quality', b.dataset.quality))
  magBtn.addEventListener('click', () => {
    if (magnifier.open) magnifier.close()
    else magnifier.openAtTarget()
    queueMicrotask(syncToggles)
  })

  function syncToggles() {
    const s = ctx.settings ?? {}
    const d = ctx.display ?? s
    const ov = ctx.state?.overrides ?? {}
    setPressed(glassBtn, !!d.glass)
    setPressed(palBtn, d.palette === 'he')
    // SPEC §2.11: "H&E stain colours (not living colours)" on screen (and in the inset) while the stain is shown (QC A9)
    const he = d.palette === 'he'
    if (noticeHe.hidden === he) {
      noticeHe.hidden = !he
      magHe.hidden = !he
      onLayout?.()
    }
    const mt = d.microtome
    setPressed(mtBtn, !!mt)
    mtControls.hidden = !mt
    if (mt) {
      if (document.activeElement !== mtSlider) mtSlider.value = String(mt.pos)
      setText(mtValue, `${Number(mt.pos).toFixed(2)} mm`)
      for (const x of axisBtns) setPressed(x, x.dataset.axis === mt.axis)
    }
    if (document.activeElement !== hypSlider) {
      hypSlider.value = String(s.hypodermisMm ?? 3.5)
      setText(hypValue, `${fmtNum(s.hypodermisMm ?? 3.5, 2)} mm`)
    }
    setPressed(rareBtn, !!s.showRare)
    setPressed(camBtn, s.autoCamera !== false)
    setPressed(motionBtn, !!s.reducedMotion)
    setPressed(magBtn, !!magnifier.open)
    for (const b of qualityBtns) setPressed(b, b.dataset.quality === (s.quality ?? 'auto'))
    for (const el of document.querySelectorAll('.override[data-for]')) el.hidden = ov[el.dataset.for] === null || ov[el.dataset.for] === undefined
  }
  ctx.bus.on(EVENTS.PLAY, () => queueMicrotask(syncToggles))
  ctx.bus.on(EVENTS.SETTING_SET, () => queueMicrotask(syncToggles))
  ctx.bus.on(EVENTS.MAGNIFIER_SET, () => queueMicrotask(syncToggles))
  ctx.bus.on(EVENTS.SCENARIO_CHANGED, () => queueMicrotask(syncToggles))

  // ---- first-visit coach chip and Play pulse (QC UX-12) ---------------------------------------------------
  // One dismissible line over the canvas until the first camera gesture (remembered in localStorage). Automated
  // browsers (the gallery thumbnail, smoke and check runs) do not get it unless the URL asks for ?coach=1.
  const coach = byId('coach')
  const COACH_KEY = 'skin-deep.coach-dismissed'
  const store = (() => {
    try {
      return window.localStorage
    } catch {
      return null
    }
  })()
  const wantCoach = /(^|[?&])coach=1(&|$)/.test(location.search) || (!navigator.webdriver && store?.getItem(COACH_KEY) !== '1')
  function dismissCoach() {
    if (coach.hidden) return
    coach.hidden = true
    try {
      store?.setItem(COACH_KEY, '1')
    } catch {
      // private mode: the hint simply returns next visit
    }
    onLayout?.()
  }
  if (wantCoach) {
    const touch = matchMedia('(pointer: coarse)').matches
    setText(byId('coach-text'), touch ? 'Drag to turn \u00b7 pinch to zoom \u00b7 tap a label' : 'Drag to turn \u00b7 scroll to zoom \u00b7 click a label')
    ctx.bus.on(EVENTS.READY, () => {
      coach.hidden = false
      setTimeout(dismissCoach, 6000)
      byId('play').classList.add('pulse')
      onLayout?.()
    })
    ctx.bus.on(EVENTS.PLAY, dismissCoach)
    byId('coach-close').addEventListener('click', dismissCoach)
    byId('canvas-host').addEventListener('pointerdown', () => setTimeout(dismissCoach, 1500), { once: true })
    ctx.controls?.addEventListener?.('start', () => setTimeout(dismissCoach, 1500))
    ctx.bus.on(EVENTS.LABEL_SELECT, ({ id } = {}) => id && setTimeout(dismissCoach, 1500)) // a tapped label counts too
    byId('play').addEventListener('animationend', () => byId('play').classList.remove('pulse'))
  }

  // ---- panels: collapsed by default, toggled from the top bar ------------
  function setPanel(which, open) {
    const panel = which === 'right' ? panelRight : panelLeft
    const btn = which === 'right' ? btnRight : btnLeft
    panel.classList.toggle('open', open)
    btn.setAttribute('aria-expanded', open ? 'true' : 'false')
    app.classList.toggle(`${which}-open`, open)
    app.classList.toggle('panels-collapsed', !panelRight.classList.contains('open') && !panelLeft.classList.contains('open'))
    if (narrowMq.matches && open) setSheet('full')
    onLayout?.()
  }
  btnRight.addEventListener('click', () => setPanel('right', !panelRight.classList.contains('open')))
  btnLeft.addEventListener('click', () => setPanel('left', !panelLeft.classList.contains('open')))
  setPanel('right', false)
  setPanel('left', false)

  ctx.bus.on(EVENTS.PLAY, () => {
    if (narrowMq.matches) {
      setSheet('peek')
    } else {
      setPanel('left', false)
      setPanel('right', false)
    }
  })

  // A single, keyboard-accessible disclosure at a time. Close it before
  // opening a dialog so focus can return to the visible summary.
  const menus = [...byId('topbar').querySelectorAll('.menu')]
  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (menu.open) for (const other of menus) if (other !== menu) other.open = false
      onLayout?.()
    })
  }
  document.addEventListener('click', (e) => {
    for (const menu of menus) {
      if (!menu.open || menu.querySelector('summary').contains(e.target)) continue
      if (menu.contains(e.target)) menu.querySelector('summary').focus({ preventScroll: true })
      menu.open = false
    }
  }, true)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    const menu = menus.find((m) => m.open)
    if (!menu) return
    menu.open = false
    menu.querySelector('summary').focus({ preventScroll: true })
    e.stopPropagation()
    e.preventDefault()
  }, true)

  // ---- mobile bottom sheet (peek / half / full), drag on the grip, tap cycles ------------------------
  function setSheet(st) {
    sheet.dataset.state = st
    if (st === 'peek') sheet.scrollTop = 0
    grip.setAttribute('aria-expanded', st === 'peek' ? 'false' : 'true')
    grip.setAttribute('aria-label', st === 'full' ? 'Collapse panel' : 'Expand panel')
    sheet.style.removeProperty('--drag')
    onLayout?.()
  }
  sheet.addEventListener('transitionend', (e) => e.target === sheet && onLayout?.())
  let gdrag = null
  grip.addEventListener('pointerdown', (e) => {
    gdrag = { id: e.pointerId, y: e.clientY, h: sheet.getBoundingClientRect().height, moved: 0 }
    grip.setPointerCapture(e.pointerId)
  })
  grip.addEventListener('pointermove', (e) => {
    if (!gdrag || e.pointerId !== gdrag.id) return
    const dy = gdrag.y - e.clientY
    gdrag.moved = Math.max(gdrag.moved, Math.abs(dy))
    if (gdrag.moved > 6) sheet.style.setProperty('--drag', `${Math.max(56, gdrag.h + dy)}px`)
  })
  grip.addEventListener('pointerup', (e) => {
    if (!gdrag || e.pointerId !== gdrag.id) return
    const g = gdrag
    gdrag = null
    if (g.moved <= 6) return // a tap: the click handler cycles
    const hNow = sheet.getBoundingClientRect().height
    const vh = window.innerHeight
    setSheet(hNow < vh * 0.3 ? 'peek' : hNow < vh * 0.7 ? 'half' : 'full')
    grip.dataset.dragged = '1'
  })
  grip.addEventListener('click', () => {
    if (grip.dataset.dragged) {
      delete grip.dataset.dragged
      return
    }
    const i = SHEET_STATES.indexOf(sheet.dataset.state)
    setSheet(SHEET_STATES[(i + 1) % SHEET_STATES.length])
  })
  narrowMq.addEventListener?.('change', () => {
    setSheet('peek')
    magnifier.resetPosition()
    onLayout?.()
  })

  // ---- true-scale notice (§1.2): shown while ANY source is active (§5.11) -----------------------------
  const notices = new Map()
  ctx.bus.on(EVENTS.TRUESCALE_NOTICE, ({ source, active, text }) => {
    const key = source ?? 'default'
    if (active) notices.set(key, text || 'Drawn at least 1 px wide; true width shown in the label')
    else notices.delete(key)
    const texts = [...new Set(notices.values())]
    notice.hidden = texts.length === 0
    setText(notice, texts.join(' \u00b7 '))
    onLayout?.()
  })

  return {
    markPreset,
    preset,
    syncToggles,
    toggleSetting,
    setSheet,
    setPanel,
    get mode() {
      return mode
    },
  }
}
