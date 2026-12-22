// src/ui/scalebar.js — WP5. The always-visible 1-2-5 scale bar (10 mm ... 1 µm) with field-of-view readout and
// true-size reference ghosts (a 45 µm terminal hair, a 7.8 µm red blood cell) (§1.2, §5.12, render-tech §6.3).
// `chooseScaleBar` and `fovText` are pure (Node-checked by tools/check-wp5.mjs); `createScaleBar` drives a DOM bar
// from `view:changed` (mmPerPx at the target plane, CSS px). The same widget renders the magnifier's own bar.

import { val } from '../data/anatomy.js'
import { h, setText, formatLength, speakLength, MICRO } from './dom.js'

/** 1-2-5 bar lengths in mm, 10 mm down to 1 µm (§1.2). */
export const SCALE_STEPS_MM = Object.freeze([10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001])

/** Text of a bar length: "mm" when >= 1 mm, else "µm" with U+00B5 (WP5 acceptance 2). */
export function scaleLabel(L) {
  if (L >= 1) return `${Number(L.toPrecision(6))} mm`
  return `${Number((L * 1000).toPrecision(6))} ${MICRO}m`
}

/**
 * chooseScaleBar(mmPerPx, { maxPx = 200 }) -> { L (mm), px, label }
 * The largest 1-2-5 length whose on-screen size fits maxPx; consecutive steps differ by <= 2.5 x, so px lands in
 * [80, 200] px everywhere inside the 10 mm ... 1 µm range (outside it the end step is used). px = L / mmPerPx
 * exactly: the DOM bar is drawn at that width (sub-pixel), so it is true to the view within 1 px.
 */
export function chooseScaleBar(mmPerPx, { maxPx = 200 } = {}) {
  const m = mmPerPx > 0 && Number.isFinite(mmPerPx) ? mmPerPx : 0.025
  let L = SCALE_STEPS_MM[SCALE_STEPS_MM.length - 1]
  for (const s of SCALE_STEPS_MM) {
    if (s / m <= maxPx) {
      L = s
      break
    }
  }
  return { L, px: L / m, label: scaleLabel(L) }
}

/** Field-of-view readout: the visible height H at the focus point. */
export const fovText = (H) => `Field ${formatLength(H, 2)}`

/** Reference ghosts at true size (§5.12: hover ghosts of a 45 µm hair and a 7.8 µm red blood cell). */
export function ghostSizes() {
  return [
    { id: 'hair', name: 'terminal hair', mm: val('terminalShaftUm') / 1000 },
    { id: 'rbc', name: 'red blood cell', mm: val('rbcUm')[0] / 1000 },
  ]
}

const GHOST_MAX_PX = 150

/**
 * createScaleBar({ root, bar, label, fov?, ghosts? (bool), announce? (fn), maxPx? (number | () => number) })
 *   -> { update(mmPerPx, H), toggleGhosts(on?) }
 * root is the container (keyboard/tap target when ghosts are on). maxPx bounds the bar (default 200 px); the
 * magnifier passes a function of its inset width so bar + label stay inside a 156 px mobile inset (INT-open g).
 */
export function createScaleBar({ root, bar, label, fov = null, ghosts = false, announce = null, maxPx = 200 }) {
  let ghostBox = null
  const ghostEls = []
  let lastMm = 0
  let lastL = 0
  let speakTimer = 0
  if (ghosts) {
    ghostBox = h('div', { class: 'sb-ghosts', attrs: { 'aria-hidden': 'true' }, hidden: true })
    for (const g of ghostSizes()) {
      const shape = h('span', { class: `sb-ghost-shape sb-ghost-${g.id}` })
      const text = h('span', { class: 'sb-ghost-text', text: `${g.name} ${formatLength(g.mm, 2)}` })
      const wrap = h('span', { class: 'sb-ghost' }, h('span', { class: 'sb-ghost-frame' }, shape), text)
      ghostBox.append(wrap)
      ghostEls.push({ g, shape, text, wrap })
    }
    root.append(ghostBox)
    const show = () => toggleGhosts(true)
    const hide = () => toggleGhosts(false)
    let lastPointer = -1e9
    root.addEventListener('pointerdown', () => (lastPointer = performance.now()))
    root.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && show())
    root.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hide())
    // keyboard focus shows them; a tap's focus does not (the tap's click toggles them instead)
    root.addEventListener('focusin', () => performance.now() - lastPointer > 400 && show())
    root.addEventListener('focusout', hide)
    // tap equivalent of hover (§5.19): a click / tap toggles the ghosts
    root.addEventListener('click', () => toggleGhosts(ghostBox.hidden))
  }

  function drawGhosts() {
    if (!ghostBox || ghostBox.hidden || !(lastMm > 0)) return
    for (const { g, shape, text } of ghostEls) {
      const px = g.mm / lastMm
      const shown = Math.min(GHOST_MAX_PX, Math.max(1, px))
      if (g.id === 'hair') {
        shape.style.width = `${shown}px`
        shape.style.opacity = px < 1 ? String(Math.max(0.15, px)) : '1' // min-coverage rule: weight = true coverage
      } else {
        shape.style.width = `${shown}px`
        shape.style.height = `${shown}px`
        shape.style.opacity = px < 1 ? String(Math.max(0.15, px)) : '1'
      }
      const note = px < 1 ? ' (under 1 px here)' : px > GHOST_MAX_PX ? ' (cropped)' : ''
      setText(text, `${g.name} ${formatLength(g.mm, 2)}${note}`)
    }
  }

  function toggleGhosts(on) {
    if (!ghostBox) return
    const want = on === undefined ? ghostBox.hidden : !!on
    ghostBox.hidden = !want
    root.classList.toggle('ghosts-on', want)
    if (want) drawGhosts()
  }

  function update(mmPerPx, H) {
    if (!(mmPerPx > 0)) return
    lastMm = mmPerPx
    const s = chooseScaleBar(mmPerPx, { maxPx: typeof maxPx === 'function' ? maxPx() : maxPx })
    bar.style.width = `${s.px}px`
    setText(label, s.label)
    if (fov && H > 0) setText(fov, fovText(H))
    root.dataset.lengthMm = String(s.L)
    drawGhosts()
    if (announce && s.L !== lastL) {
      lastL = s.L
      clearTimeout(speakTimer)
      // one announcement 1.5 s after zooming stops (render-tech §6.3)
      speakTimer = setTimeout(() => announce(`Scale bar ${speakLength(s.L)}`), 1500)
    }
  }

  return { update, toggleGhosts }
}
