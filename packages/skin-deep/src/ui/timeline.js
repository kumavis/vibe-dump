// src/ui/timeline.js — WP5. The timeline (§5.12 #timeline): play / pause (emits `play` {rate} / `pause` {}), the
// scrubber #scrub 0..1000 (emits `time:set` {t}; the engine pauses), keyframe ticks (the 13 stops in the anatomy
// tour), phase bands for cuts (def.phases(variants), SPEC-ERRATA WP8-1) and the clock readout in real units from
// seconds to years (the engine's clock label). The UI never computes scenario time itself: it only mirrors
// `scenario:changed` / `time:changed` (§6 WP5 review changes).

import { EVENTS } from '../core/contract.js'
import { clockOf, keyframesOf } from '../core/engine.js'
import { h, byId, clear, setText, setPressed } from './dom.js'

const PHASE_ROWS = ['haemostasis', 'inflammation', 'proliferation', 'remodelling']

/** Normalised t of each keyframe tick for a def + variants: [{ t, label, index }] (pure). */
export function tickPositions(def, variants) {
  const clock = clockOf(def, variants)
  const kfs = keyframesOf(def, variants)
  if (clock.kind === 'stops') {
    const n = clock.spec.count
    return Array.from({ length: n }, (_, k) => ({ t: k / n, label: kfs.find((kf) => Math.floor(kf.sec + 1e-9) === k)?.label ?? `Stop ${k + 1}`, index: k, sec: k }))
  }
  return kfs.map((kf, index) => ({ t: clock.toT(kf.sec), label: kf.label ?? '', index, sec: kf.sec }))
}

/** Tick jumps land just after a keyframe or at the end of a stop's arrival. */
export function tickTarget(def, variants, tick) {
  const clock = clockOf(def, variants)
  if (clock.kind === 'stops') {
    const arrival = keyframesOf(def, variants)[tick.index]?.view?.arrival ?? 0.25
    return Math.min(1, (tick.sec + arrival) / clock.spec.count)
  }
  const sec = tick.sec + 1e-6 * Math.max(1, Math.abs(tick.sec))
  return Math.min(1, clock.toT(Math.min(clock.endSec, sec)) + 1e-9)
}

export function createTimeline(ctx) {
  const root = byId('timeline')
  const play = byId('play')
  const prev = byId('prev-section')
  const next = byId('next-section')
  const scrub = byId('scrub')
  const clockEl = byId('clock')
  const endEl = byId('clock-end')
  const ticks = byId('ticks')
  const bands = byId('phase-bands')
  let def = null
  let variants = {}
  let sections = []
  let first = 0
  let section = 0
  let stops = false
  let tickList = []
  let tickEls = []
  let bandEls = [] // [{ t0, t1, els: [band, name tag] }]
  let paintKey = ''
  let playing = false
  let t = 0
  let dragging = false

  function setPlaying(p) {
    playing = !!p
    root.classList.toggle('playing', playing)
    setPressed(play, playing)
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play')
    play.title = playing ? 'Pause (Space)' : 'Play (Space)'
  }

  function build() {
    clear(ticks)
    clear(bands)
    tickEls = []
    bandEls = []
    paintKey = ''
    if (!def) return
    tickList = tickPositions(def, variants)
    stops = clockOf(def, variants).kind === 'stops'
    // Follow chapter menu order. Only Anatomy has a section per tick.
    sections = ctx.engine.list().flatMap((d) => {
      if (d.mode !== 'anatomy') return [{ id: d.id, label: d.title }]
      const v = d.id === def.id ? variants : {}
      const tour = d.id === def.id ? tickList : tickPositions(d, v)
      return tour.map((tk) => ({ id: d.id, label: tk.label, t: tickTarget(d, v, tk) }))
    })
    first = sections.findIndex((s) => s.id === def.id)
    root.classList.toggle('stops', stops)
    // QC UX-23: on touch the stop ticks were 8-13 px wide; each tick's hit area now runs to the midpoints between
    // its neighbours (at most 10 % of the track each side), its number and mark stay at the stop (--at)
    tickList.forEach((tk, i) => {
      // the first and last ticks reach as far outward as inward (a few px into the timeline's padding)
      const n = tickList.length
      const prev = i > 0 ? tickList[i - 1].t : n > 1 ? 2 * tk.t - tickList[1].t : tk.t - 0.05
      const next = i < n - 1 ? tickList[i + 1].t : n > 1 ? 2 * tk.t - tickList[n - 2].t : tk.t + 0.05
      const a = tk.t - Math.min(0.1, (tk.t - prev) / 2)
      const z = tk.t + Math.min(0.1, (next - tk.t) / 2)
      const w = Math.max(1e-4, z - a)
      const b = h(
        'button',
        {
          class: 'tick wide',
          attrs: { type: 'button', tabindex: '-1', title: tk.label, 'aria-label': `Jump to ${tk.label || `keyframe ${tk.index + 1}`}` },
          style: { left: `${(a * 100).toFixed(3)}%`, width: `${(w * 100).toFixed(3)}%` },
          dataset: { t: tk.t.toFixed(6) },
          on: { click: () => jumpTo(tk) },
        },
        stops ? h('span', { class: 'tk', text: String(tk.index + 1) }) : null,
      )
      b.style.setProperty('--at', `${(((tk.t - a) / w) * 100).toFixed(2)}%`)
      ticks.append(b)
      tickEls.push(b)
    })
    const phases = typeof def.phases === 'function' ? def.phases(variants) : Array.isArray(def.phases) ? def.phases : []
    bands.hidden = !(def.mode === 'cuts' && phases.length)
    if (!bands.hidden) {
      const clock = clockOf(def, variants)
      const spans = []
      for (const ph of phases) {
        const t0 = clock.toT(Math.max(clock.startSec, ph.fromSec))
        const t1 = clock.toT(Math.min(clock.endSec, ph.toSec))
        if (t1 > t0) spans.push({ ph, t0, t1 })
      }
      for (const { ph, t0, t1 } of spans) {
        const row = Math.max(0, PHASE_ROWS.indexOf(ph.id))
        const band = h('span', {
          class: `band band-${ph.id}`,
          text: ph.label,
          attrs: { title: `${ph.label}: ${clock.format(ph.fromSec)} to ${clock.format(Math.min(clock.endSec, ph.toSec))}` },
          style: { left: `${(t0 * 100).toFixed(3)}%`, width: `${((t1 - t0) * 100).toFixed(3)}%`, top: `${row * 25}%` },
        })
        // presentation only: the phase's name above the bands where the phase starts, as wide as the gap to the next
        // phase's start (it ellipsises rather than run into its neighbour); shown on desktop by the stylesheet
        const next = Math.min(1, ...spans.filter((o) => o.t0 > t0 + 1e-9).map((o) => o.t0))
        const tag = h('span', { class: `band-label band-label-${ph.id}`, text: ph.label, style: { left: `${(t0 * 100).toFixed(3)}%`, width: `${((next - t0) * 100).toFixed(3)}%` } })
        bands.append(band, tag)
        bandEls.push({ t0, t1, els: [band, tag] })
      }
    }
    const clock = clockOf(def, variants)
    setText(endEl, stops ? '' : `\u2192 ${clock.format(clock.endSec)}`)
    scrub.setAttribute('aria-valuetext', '')
    paint()
  }

  /** Presentation only: ticks the clock has passed, the stop it is on and the phase band(s) it is in get a class
   * (the DOM is touched only when one of them changes). */
  function paint() {
    let cur = -1
    for (let i = 0; i < tickList.length; i++) if (tickList[i].t <= t + 1e-6) cur = i
    let key = String(cur)
    for (const b of bandEls) key += t >= b.t0 - 1e-9 && t <= b.t1 + 1e-9 ? '1' : '0'
    if (key === paintKey) return
    paintKey = key
    section = first + (stops ? Math.max(0, cur) : 0)
    describe(prev, 'Previous section', sections[section - 1])
    describe(next, 'Next section', sections[section + 1])
    tickEls.forEach((el, i) => {
      el.classList.toggle('passed', i <= cur)
      el.classList.toggle('current', i === cur)
    })
    for (const b of bandEls) {
      const now = t >= b.t0 - 1e-9 && t <= b.t1 + 1e-9
      for (const el of b.els) el.classList.toggle('now', now)
    }
  }

  function emitTime(tt) {
    ctx.bus.emit(EVENTS.TIME_SET, { t: Math.min(1, Math.max(0, tt)) })
  }
  function jumpTo(tk) {
    emitTime(tickTarget(def, variants, tk))
  }

  /** [ / ]: previous / next keyframe; with fine = true a 1 % step. A keyframe counts as current once t has reached
   * its start; ] goes to the next keyframe's landing point, [ to the current one's (if t is well past it) or the
   * previous one's. */
  function step(dir, fine = false) {
    if (!def) return
    if (fine) return emitTime(t + dir * 0.01)
    const eps = 1e-6
    const at = (tk) => tickTarget(def, variants, tk)
    let cur = -1
    for (let i = 0; i < tickList.length; i++) if (tickList[i].t <= t + eps) cur = i
    if (dir > 0) {
      const nx = tickList[cur + 1]
      emitTime(nx ? at(nx) : 1)
    } else if (cur < 0) emitTime(0)
    else if (t - at(tickList[cur]) > 0.02) emitTime(at(tickList[cur]))
    else emitTime(cur > 0 ? at(tickList[cur - 1]) : 0)
  }

  function describe(button, action, target) {
    const label = target ? `${action}, ${target.label}` : action
    button.disabled = !target
    button.title = label
    button.setAttribute('aria-label', label)
  }

  function changeSection(dir) {
    const target = sections[section + dir]
    if (!target) return
    if (target.id !== def.id) ctx.bus.emit(EVENTS.SCENARIO_SET, { id: target.id, variants: {} })
    // Moving back into Anatomy lands at its final stop, after the flight.
    if (target.t !== undefined) emitTime(target.t)
  }

  prev.addEventListener('click', () => changeSection(-1))
  next.addEventListener('click', () => changeSection(1))
  play.addEventListener('click', () => togglePlay())
  function togglePlay() {
    if (playing) ctx.bus.emit(EVENTS.PAUSE, {})
    else ctx.bus.emit(EVENTS.PLAY, { rate: 1 })
  }
  scrub.addEventListener('input', () => {
    dragging = true
    emitTime(Number(scrub.value) / 1000)
  })
  scrub.addEventListener('change', () => (dragging = false))
  scrub.addEventListener('pointerup', () => (dragging = false))

  ctx.bus.on(EVENTS.SCENARIO_CHANGED, (p) => {
    def = p.def
    variants = p.variants ?? {}
    build()
  })
  ctx.bus.on(EVENTS.TIME_CHANGED, (p) => {
    t = p.t
    // The next scenario can be on a different face at a completely
    // different scale. Fade through the background during the hold.
    byId('app').classList.toggle('section-break', !!p.nextScenario && !ctx.settings?.reducedMotion)
    if (!dragging || p.playing) scrub.value = String(Math.round(p.t * 1000))
    setText(clockEl, p.label)
    scrub.setAttribute('aria-valuetext', p.label)
    setPlaying(p.playing)
    root.style.setProperty('--t', String(p.t))
    paint()
  })

  setPlaying(false)
  return { step, togglePlay, get t() { return t }, get playing() { return playing } }
}
