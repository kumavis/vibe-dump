// src/ui/viewrect.js — WP5 (QC UX-13, UX-4, UX-22). The part of the canvas the UI leaves free (below the top bar,
// above the timeline or the bottom sheet, between the open side panels and the preset bar), and a camera target
// shifted so a point appears at the centre of that free area instead of the centre of the whole canvas (the canvas
// never resizes for panels, §5.12). The camera itself is WP1's: the UI only chooses the target it asks for.

import { byId } from './dom.js'

/** Fraction of the viewport height the bottom sheet takes in its half state (style.css `#sheet[data-state='half']`). */
export const SHEET_HALF_VH = 0.52

/**
 * visibleRect({ narrow, sheetState? }) -> { x0, y0, x1, y1, w, h } in CSS px relative to #canvas-host (w, h = host).
 * `sheetState` is the state the bottom sheet is about to take (a chip tap raises it to half 350 ms later).
 */
export function visibleRect({ narrow = false, sheetState = null } = {}) {
  const host = byId('canvas-host')?.getBoundingClientRect()
  if (!host || !(host.width > 0)) return null
  const r = (id) => {
    const el = byId(id)
    if (!el || el.hidden || el.offsetParent === null) return null
    const b = el.getBoundingClientRect()
    return b.width > 1 && b.height > 1 ? b : null
  }
  let x0 = 0
  let y0 = 0
  let x1 = host.width
  let y1 = host.height
  const top = r('topbar')
  if (top) y0 = Math.max(y0, top.bottom - host.top)
  if (narrow) {
    const sheet = r('sheet')
    let sTop = sheet ? sheet.top - host.top : host.height
    if (sheetState === 'half') sTop = Math.min(sTop, host.height * (1 - SHEET_HALF_VH))
    y1 = Math.min(y1, sTop)
    const sb = r('scalebar')
    if (sb) y0 = Math.max(y0, Math.min(sb.bottom - host.top, y0 + 0.3 * (y1 - y0)))
  } else {
    const tl = r('timeline')
    if (tl) y1 = Math.min(y1, tl.top - host.top)
    const left = r('panel-left')
    const pre = r('presets')
    if (left) x0 = Math.max(x0, left.right - host.left)
    if (pre) x0 = Math.max(x0, pre.right - host.left)
    const right = r('panel-right')
    if (right) x1 = Math.min(x1, right.left - host.left)
  }
  if (!(x1 - x0 > 80) || !(y1 - y0 > 80)) return null
  return { x0, y0, x1, y1, w: host.width, h: host.height }
}

/**
 * offsetIntoView(P, dir, H, rect, normal?) -> target [x, y, z] such that the camera at (target, dir, H) shows P at the
 * centre of `rect` (pure; dir points from the target to the camera, as in view.dir; three.js lookAt basis with +z up).
 * With `normal`, the target is slid along the view ray back onto the plane through P with that normal (a cut face, the
 * skin top), so it stays on the tissue the camera looks at (cell bricks stream around a target ON the block).
 */
export function offsetIntoView(P, dir, H, rect, normal = null) {
  if (!rect || !Array.isArray(P) || !(H > 0)) return P
  const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1
  const d = [dir[0] / dl, dir[1] / dl, dir[2] / dl]
  // x_cam = normalize(up x d), y_cam = d x x_cam
  let x = [-d[1], d[0], 0]
  const xl = Math.hypot(x[0], x[1])
  x = xl > 1e-6 ? [x[0] / xl, x[1] / xl, 0] : [1, 0, 0]
  const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]]
  const mm = H / rect.h
  const ox = ((rect.x0 + rect.x1) / 2 - rect.w / 2) * mm // right of the canvas centre
  const oy = (rect.h / 2 - (rect.y0 + rect.y1) / 2) * mm // above the canvas centre
  const s = [x[0] * ox + y[0] * oy, x[1] * ox + y[1] * oy, x[2] * ox + y[2] * oy]
  let lam = 0
  if (normal) {
    const nd = normal[0] * d[0] + normal[1] * d[1] + normal[2] * d[2]
    if (Math.abs(nd) > 0.2) lam = (normal[0] * s[0] + normal[1] * s[1] + normal[2] * s[2]) / nd
  }
  const T = [P[0] - s[0] + d[0] * lam, P[1] - s[1] + d[1] * lam, P[2] - s[2] + d[2] * lam]
  // a target on a block face sits 0.1 um inside it: WP4 streams the cell bricks of the target's own column, and a
  // target a rounding error outside the block (x = -5.000000000000001) has no column (no cells at the Epidermis preset)
  if (normal && normal[2] === 0) for (const k of [0, 1]) if (normal[k]) T[k] = Math.sign(normal[k]) * Math.min(Math.abs(T[k]), 5 - 1e-4)
  return T
}

/** Outward normal of the block face (|x| or |y| within 20 um of 5 mm) or skin top (within 20 um below zTop) P lies
 * on, or null (pure). */
export function surfaceNormalAt(P, zTop = null) {
  if (Math.abs(P[0] + 5) < 0.02) return [-1, 0, 0]
  if (Math.abs(P[0] - 5) < 0.02) return [1, 0, 0]
  if (Math.abs(P[1] + 5) < 0.02) return [0, -1, 0]
  if (Math.abs(P[1] - 5) < 0.02) return [0, 1, 0]
  if (zTop && Math.abs(zTop - P[2]) < 0.02) return [0, 0, 1]
  return null
}
