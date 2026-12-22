// src/ui/dom.js — WP5. Small DOM and formatting helpers shared by the UI modules. The formatting helpers are pure
// (Node-importable for tools/check-wp5.mjs); the DOM helpers touch `document` only when called.

export const MICRO = '\u00b5' // U+00B5 MICRO SIGN (§6 WP5 acceptance 2: "µm")

/** h('button', { class, text, attrs: {...}, dataset: {...}, on: { click }, hidden }, ...children) -> Element */
export function h(tag, props = {}, ...children) {
  const svg = tag.startsWith('svg:')
  const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag)
  const { class: cls, text, attrs, dataset, on, hidden, id, style } = props
  if (id) el.id = id
  if (cls) el.setAttribute('class', cls)
  if (text !== undefined && text !== null) el.textContent = String(text)
  if (attrs) for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? '' : String(v))
  if (dataset) for (const [k, v] of Object.entries(dataset)) el.dataset[k] = String(v)
  if (on) for (const [k, fn] of Object.entries(on)) el.addEventListener(k, fn)
  if (hidden) el.hidden = true
  if (style) Object.assign(el.style, style)
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c.nodeType ? c : String(c))
  return el
}

export const byId = (id) => document.getElementById(id)

/** Remove all children. */
export function clear(el) {
  while (el && el.firstChild) el.removeChild(el.firstChild)
  return el
}

/** Set text only when it changed (avoids layout work and needless aria-live chatter). */
export function setText(el, text) {
  const s = text === undefined || text === null ? '' : String(text)
  if (el && el.textContent !== s) el.textContent = s
}

/** Toggle a boolean ARIA attribute ('true' / 'false'). */
export function setPressed(el, on, attr = 'aria-pressed') {
  if (!el) return
  const v = on ? 'true' : 'false'
  if (el.getAttribute(attr) !== v) el.setAttribute(attr, v)
}

/** Number with up to `sig` significant digits, no exponent, no trailing zeros (12.3, 0.618, 4000). */
export function fmtNum(v, sig = 3) {
  if (!Number.isFinite(v)) return '\u2013'
  if (v === 0) return '0'
  const a = Math.abs(v)
  if (a >= 10 ** sig) return String(Math.round(v))
  const decimals = Math.max(0, sig - 1 - Math.floor(Math.log10(a)))
  return String(Number(v.toFixed(Math.min(decimals, 12))))
}

/** A length in mm as plain text in mm (>= 1 mm) or µm (< 1 mm), e.g. 10 mm, 0.75 mm -> 750 µm. */
export function formatLength(mm, sig = 2) {
  if (!Number.isFinite(mm)) return ''
  if (Math.abs(mm) >= 1) return `${fmtNum(mm, sig)} mm`
  return `${fmtNum(mm * 1000, sig)} ${MICRO}m`
}

/** Spoken form of a length ("100 micrometres", "2 millimetres"). */
export function speakLength(mm) {
  if (Math.abs(mm) >= 1) return `${fmtNum(mm, 2)} ${mm === 1 ? 'millimetre' : 'millimetres'}`
  const um = mm * 1000
  return `${fmtNum(um, 2)} ${um === 1 ? 'micrometre' : 'micrometres'}`
}

/** Format a §2 anatomy row value with its unit for the info card ("75 µm", "18 x 10 µm", "60 /mm²"). */
export function formatAnatomyValue(row) {
  if (!row) return ''
  const unitRaw = String(row.unit ?? '')
  const unit = unitRaw
    .replace(/^um\b/, `${MICRO}m`)
    .replace(/\bum\b/g, `${MICRO}m`)
    .replace(/\^2/g, '\u00b2')
    .replace(/\^3/g, '\u00b3')
  const v = row.v
  const num = (x) => (typeof x === 'number' ? fmtNum(x, 4) : String(x))
  if (Array.isArray(v)) {
    const m = /^(.*?)\s*\((.*)\)\s*$/.exec(unit)
    return m ? `${v.map(num).join(' \u00d7 ')} ${m[1]}`.trim() : `${v.map(num).join(' \u00d7 ')} ${unit}`.trim()
  }
  if (typeof v === 'boolean') return v ? 'yes' : 'no'
  if (typeof v === 'number' && unit === 'fraction') return `${fmtNum(v * 100, 3)} %`
  if (typeof v === 'number' && /^x /.test(unit)) return `${num(v)} \u00d7 ${unit.slice(2)}`
  return `${num(v)} ${unit}`.trim()
}

/** True when a §2 row is low confidence (conf. L or L/M): the UI shows an "estimate" badge (§7.4). */
export const isEstimate = (row) => !!row && typeof row.conf === 'string' && /^L/.test(row.conf.trim())

/** Words in a string (for the <= 25 / <= 18 word rules). */
export const wordCount = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length

/** Clamp. */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
