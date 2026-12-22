// src/ui/gauges.js — WP5. Gauges (§4 "Gauges show quantities": TEWL, pH, UV dose, Breslow, tensile strength, ...)
// drawn from the scenario-written `state.gauges` ({ id, label, value, unit, zone?, min, max, marks?: [{v, label}] },
// §5.4). Each is a horizontal bar with the value marker and grey tick marks (e.g. Breslow 0.8 / 1 / 2 / 4 mm,
// tensile 100 %); zone gauges carry the zone's name. role="meter" with aria values. DOM nodes are reused by key.

import { h, byId, setText, fmtNum, clamp, MICRO } from './dom.js'

/** Display text of a gauge value with its unit ("6.5 g/m²/h", "5.5", "62 %"). */
export function gaugeText(g) {
  if (typeof g.text === 'string' && g.text) return g.text // e.g. the AJCC category 'T2a'
  return withUnit(fmtNum(g.value, Math.abs(g.value) >= 100 ? 4 : 3), g.unit)
}
/** '12 µm', '62 %', '1.2×', '5.5 pH' (unit 'um' is shown as µm). */
export function withUnit(v, unit) {
  if (!unit) return v
  if (unit === '\u00d7' || unit === 'x') return `${v}\u00d7`
  return `${v} ${unit === 'um' ? `${MICRO}m` : unit}`
}

/** Fraction of the track for a value (clamped). */
export const gaugeFrac = (v, min, max) => (max > min ? clamp((v - min) / (max - min), 0, 1) : 0)

export function createGauges(ctx) {
  const root = byId('gauges')
  root.setAttribute('aria-label', 'Measurements')
  const nodes = new Map() // key -> { wrap, name, value, track, fill, marks }
  let lastKey = ''

  function zoneName(state, zid) {
    if (!zid) return ''
    return state.zones?.find((z) => z.id === zid)?.label ?? ''
  }

  function build(key, g) {
    const keyEl = h('span', { class: 'g-key', attrs: { 'aria-hidden': 'true' } })
    const name = h('span', { class: 'g-name' })
    const value = h('span', { class: 'g-value' })
    const fill = h('span', { class: 'g-fill' })
    const needle = h('span', { class: 'g-needle' })
    const marks = h('span', { class: 'g-marks' })
    const track = h('span', { class: 'g-track', attrs: { role: 'meter' } }, fill, marks, needle)
    const ends = h('span', { class: 'g-ends' }, h('span', { class: 'g-min' }), h('span', { class: 'g-max' }))
    const wrap = h('div', { class: 'gauge', dataset: { gaugeId: g.id } }, h('div', { class: 'g-head' }, keyEl, name, value), track, ends)
    const n = { wrap, key: keyEl, name, value, track, fill, needle, marks, ends, marksKey: '' }
    nodes.set(key, n)
    return n
  }

  function render(state) {
    const gs = state?.gauges ?? []
    root.hidden = gs.length === 0
    const keys = gs.map((g) => `${g.id}|${g.zone ?? ''}`)
    const key = keys.join(',')
    if (key !== lastKey) {
      lastKey = key
      for (const [k, n] of nodes) if (!keys.includes(k)) {
        n.wrap.remove()
        nodes.delete(k)
      }
    }
    gs.forEach((g, i) => {
      const k = keys[i]
      const n = nodes.get(k) ?? build(k, g)
      if (root.children[i] !== n.wrap) root.insertBefore(n.wrap, root.children[i] ?? null)
      // zone gauges: a colour key matching the info-card zone legend; the zone's name is in the tooltip and aria label
      const zn = zoneName(state, g.zone)
      const label = zn ? `${g.label} (${zn})` : g.label
      setText(n.name, g.label)
      if (g.zone) n.key.dataset.zone = g.zone
      else delete n.key.dataset.zone
      n.wrap.title = zn ? `${g.label}: ${zn}` : ''
      setText(n.value, gaugeText(g))
      const f = gaugeFrac(g.value, g.min, g.max)
      n.fill.style.transform = `scaleX(${f.toFixed(4)})`
      n.needle.style.left = `${(f * 100).toFixed(2)}%`
      n.track.setAttribute('aria-label', label)
      n.track.setAttribute('aria-valuemin', String(g.min))
      n.track.setAttribute('aria-valuemax', String(g.max))
      n.track.setAttribute('aria-valuenow', String(g.value))
      n.track.setAttribute('aria-valuetext', gaugeText(g))
      const [emin, emax] = n.ends.children
      setText(emin, fmtNum(g.min, 3))
      setText(emax, withUnit(fmtNum(g.max, 3), g.unit))
      // an end label is dropped where a labelled mark sits near it (tensile: the grey 100 % tick)
      // (the max label carries the unit and is the wider one, so it needs more room than the bare minimum: at 0.12 the
      // Breslow gauge read "4 mm 5 mm" with no gap)
      // (polish) the room a mark needs grows with its label: a centred label reaches half its width past the tick
      // (~1.2 % of the track per character), so "high risk above 2 mm" at 67 % no longer runs into the "3 mm" end label
      const near = (v, room) => (g.marks ?? []).some((m) => m.label && Math.abs(gaugeFrac(m.v, g.min, g.max) - gaugeFrac(v, g.min, g.max)) < room + 0.012 * Math.max(0, String(m.label).length - 6))
      emin.hidden = near(g.min, 0.12)
      emax.hidden = near(g.max, 0.22)
      const mk = JSON.stringify(g.marks ?? [])
      if (mk !== n.marksKey) {
        n.marksKey = mk
        n.marks.textContent = ''
        let lastPct = -100
        for (const m of g.marks ?? []) {
          const pct = gaugeFrac(m.v, g.min, g.max) * 100
          const tick = h('span', { class: 'g-mark', style: { left: `${pct.toFixed(2)}%` }, attrs: { title: m.label ?? String(m.v) } })
          // label under the tick when there is room (ticks closer than ~18 % keep only the tooltip)
          if (m.label && pct - lastPct > 18) {
            // labels at the ends align inward so they stay inside the panel
            tick.append(h('span', { class: `g-mark-label${pct > 88 ? ' at-end' : pct < 12 ? ' at-start' : ''}`, text: m.label }))
            lastPct = pct
          }
          n.marks.append(tick)
        }
      }
      n.wrap.classList.toggle('below-mark', (g.marks ?? []).some((m) => g.value < m.v))
    })
  }

  return { update: render }
}
