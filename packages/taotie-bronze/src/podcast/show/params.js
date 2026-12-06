// Set parameters: named, keyframed values a direction can drive and a set
// reads in update(t, state) as state.params.<name> — e.g. the museum guard's
// torch: { x: −1…1, y: −1…1, on: 0…1, intensity }. Pure in t.
//
//   direction.set = { params: { torch: [ { t: "L3@0.5", x: -1, on: 0 }, { t: 12, x: 0.8, on: 1, dur: 1.5, ease: "inOut" } ] } }
//   or as cues: { t: 12, param: "torch", x: 0.8, on: 1, dur: 1.5 }
//
// A keyframe holds any numeric fields; fields it doesn't name keep their value (and keep easing if
// an earlier key is still moving them). Each named field eases from its current value over `dur`
// (0 = cut). Before the first keyframe the set's own defaults
// (module `params: { torch: { … } }`) apply. A keyframe may also be a bare number ({ t, value }).
import { resolveTime, ease } from './timeline.js'

const RESERVED = new Set(['t', 'dur', 'ease', 'param', 'at', 'line', 'offset'])

export class ParamTrack {
  constructor(direction, lines, defaults = {}) {
    // per parameter, per field: its own keyframe list — a keyframe takes over only the fields it
    // names, each easing from that field's current (possibly mid-ease) value at the key's start
    this.tracks = {}
    const lists = {}
    for (const [name, keys] of Object.entries(direction.set?.params || {})) lists[name] = [...(Array.isArray(keys) ? keys : [keys])]
    for (const c of direction.cues || []) if (c.param) (lists[c.param] ||= []).push(c)
    const names = new Set([...Object.keys(defaults || {}), ...Object.keys(lists)])
    for (const name of names) {
      const d = defaults?.[name]
      const base = typeof d === 'number' ? { value: d } : { ...(d || {}) }
      const fields = {}
      const ks = (lists[name] || []).map((k) => {
        const tr = k.t ?? (k.line != null ? { line: k.line, at: k.at ?? 0, offset: k.offset ?? 0 } : k.at ?? 0)
        return { ...k, t: resolveTime(tr, lines) }
      })
      ks.sort((a, b) => a.t - b.t)
      for (const k of ks)
        for (const [f, v] of Object.entries(k)) if (!RESERVED.has(f) && typeof v === 'number') (fields[f] ||= []).push({ t: k.t, dur: k.dur ?? 0, ease: k.ease, v })
      this.tracks[name] = { base, fields }
    }
  }

  _field(keys, n, t, dflt) {
    if (n === 0) return dflt
    const k = keys[n - 1]
    if (t < k.t) return this._field(keys, n - 1, t, dflt)
    if (!(k.dur > 0) || t >= k.t + k.dur) return k.v
    const start = this._field(keys, n - 1, k.t, dflt)
    return start === undefined ? k.v : start + (k.v - start) * ease(k.ease || 'inOut', (t - k.t) / k.dur)
  }

  /** { name: { field: value } } at time t */
  at(t) {
    const out = {}
    for (const [name, { base, fields }] of Object.entries(this.tracks)) {
      const v = { ...base }
      for (const [f, keys] of Object.entries(fields)) v[f] = this._field(keys, keys.length, t, base[f])
      out[name] = v
    }
    return out
  }
}
