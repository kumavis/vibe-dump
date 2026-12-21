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

/** Where a tick jump lands: just past the keyframe (so it applies); for stops, the end of the 25 % flight. */
export function tickTarget(def, variants, tick) {
  const clock = clockOf(def, variants)
  if (clock.kind === 'stops') return Math.min(1, (tick.sec + 0.25) / clock.spec.count)
  const sec = tick.sec + 1e-6 * Math.max(1, Math.abs(tick.sec))
  return Math.min(1, clock.toT(Math.min(clock.endSec, sec)) + 1e-9)
}

export function createTimeline(ctx) {
  const root = byId('timeline')
  const play = byId('play')
  const scrub = byId('scrub')
  const clockEl = byId('clock')
  const endEl = byId('clock-end')
  const ticks = byId('ticks')
  const bands = byId('phase-bands')
  let def = null
  let variants = {}
  let tickList = []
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
    if (!def) return
    tickList = tickPositions(def, variants)
    const stops = clockOf(def, variants).kind === 'stops'
    root.classList.toggle('stops', stops)
    for (const tk of tickList) {
      const b = h('button', {
        class: 'tick',
        text: stops ? String(tk.index + 1) : '',
        attrs: { type: 'button', tabindex: '-1', title: tk.label, 'aria-label': `Jump to ${tk.label || `keyframe ${tk.index + 1}`}` },
        style: { left: `${(tk.t * 100).toFixed(3)}%` },
        dataset: { t: tk.t.toFixed(6) },
        on: { click: () => jumpTo(tk) },
      })
      ticks.append(b)
    }
    const phases = typeof def.phases === 'function' ? def.phases(variants) : Array.isArray(def.phases) ? def.phases : []
    bands.hidden = !(def.mode === 'cuts' && phases.length)
    if (!bands.hidden) {
      const clock = clockOf(def, variants)
      for (const ph of phases) {
        const t0 = clock.toT(Math.max(clock.startSec, ph.fromSec))
        const t1 = clock.toT(Math.min(clock.endSec, ph.toSec))
        if (!(t1 > t0)) continue
        const row = Math.max(0, PHASE_ROWS.indexOf(ph.id))
        bands.append(
          h('span', {
            class: `band band-${ph.id}`,
            text: ph.label,
            attrs: { title: `${ph.label}: ${clock.format(ph.fromSec)} to ${clock.format(Math.min(clock.endSec, ph.toSec))}` },
            style: { left: `${(t0 * 100).toFixed(3)}%`, width: `${((t1 - t0) * 100).toFixed(3)}%`, top: `${row * 25}%` },
          }),
        )
      }
    }
    const clock = clockOf(def, variants)
    setText(endEl, stops ? '' : `\u2192 ${clock.format(clock.endSec)}`)
    scrub.setAttribute('aria-valuetext', '')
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
    if (!dragging || p.playing) scrub.value = String(Math.round(p.t * 1000))
    setText(clockEl, p.label)
    scrub.setAttribute('aria-valuetext', p.label)
    setPlaying(p.playing)
    root.style.setProperty('--t', String(p.t))
  })

  setPlaying(false)
  return { step, togglePlay, get t() { return t }, get playing() { return playing } }
}
