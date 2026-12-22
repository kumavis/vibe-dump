// Scale at the focus plane in CSS pixels, updated with the camera.
import { setText, formatLength, speakLength, MICRO } from './dom.js'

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

export function createScaleBar({ root, bar, label, fov, announce, maxPx = 200 }) {
  let lastL = 0
  let speakTimer = 0

  function update(mmPerPx, H) {
    if (!(mmPerPx > 0)) return
    const s = chooseScaleBar(mmPerPx, { maxPx })
    bar.style.width = `${s.px}px`
    setText(label, s.label)
    if (fov && H > 0) setText(fov, fovText(H))
    root.dataset.lengthMm = String(s.L)
    if (announce && s.L !== lastL) {
      lastL = s.L
      clearTimeout(speakTimer)
      // one announcement 1.5 s after zooming stops (render-tech §6.3)
      speakTimer = setTimeout(() => announce(`Scale bar ${speakLength(s.L)}`), 1500)
    }
  }

  return { update }
}
