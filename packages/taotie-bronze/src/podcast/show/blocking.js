// Blocking: where the hosts stand, moved over time. Stage transforms per host
// (x, y, z in world mm, yaw °, and a "carried" tilt: roll ° and pitch °),
// separate from the expressive pose channels (lean / squash / lift still layer
// on top). Pure in t: segments are resolved once at load, then sampled.
//
//   direction.blocking = { ding: [ { t, x, z, y, yaw, tilt, pitch, mark, dur, ease } … ] }
//   cues: { t, who, do: "enter" | "exit" | "drag" | "hop-to" | "move-to", from, to, dur, ease, … }
import { resolveTime, ease, lerp, clamp } from './timeline.js'

export const BLOCKING_VERBS = new Set(['enter', 'exit', 'drag', 'hop-to', 'move-to', 'tow'])
const FIELDS = ['x', 'y', 'z', 'yaw', 'tilt', 'pitch']

/** default marks every set gets; a set's `marks(layout)` adds or overrides (values: [x, z] or { x, y, z, yaw }) */
export function defaultMarks(layout, staging) {
  const d = staging.ding, y = staging.yi
  const cx = (d.x + y.x) / 2
  return {
    centre: { x: cx, z: Math.max(d.z, y.z) + 350, y: 0 },
    front: { x: cx, z: 900, y: 0 },
    back: { x: cx, z: -700, y: 0 },
    'left-of-ding': { x: d.x - 950, z: d.z + 100, y: 0 },
    'right-of-yi': { x: y.x + 800, z: y.z + 100, y: 0 },
    'off-left': { x: cx - 3800, z: 300, y: 0 },
    'off-right': { x: cx + 3800, z: 300, y: 0 },
    door: { x: cx + 3800, z: 300, y: 0 }, // sets with a real door override this
  }
}

export class Blocking {
  /**
   * @param direction direction.json
   * @param lines reference lines (time refs)
   * @param staging { <id>: { x, y, z, yaw, height } } — the home positions
   * @param marks { name: [x, z] | { x, y, z, yaw } }
   */
  constructor(direction, lines, staging, marks, ids) {
    this.ids = ids
    this.marks = marks
    this.warnings = []
    this.home = {}
    for (const id of ids) {
      const h = staging[id]
      this.home[id] = { x: h.x, y: h.y, z: h.z, yaw: h.yaw, tilt: 0, pitch: 0 }
    }
    const T = (x) => resolveTime(x, lines)
    const events = {}
    for (const id of ids) events[id] = []
    for (const [id, keys] of Object.entries(direction.blocking || {})) {
      if (!events[id]) continue
      for (const k of keys) events[id].push({ kind: 'key', ...k, t0: T(k.t ?? 0) })
    }
    for (const c of direction.cues || []) {
      if (!BLOCKING_VERBS.has(c.do)) continue
      const ref = c.t ?? (c.line != null ? { line: c.line, at: c.at ?? 0, offset: c.offset ?? 0 } : c.at ?? 0)
      const whos = !c.who || c.who === 'both' || c.who === 'all' ? ids : [c.who]
      for (const id of whos) if (events[id]) events[id].push({ kind: c.do, ...c, t0: T(ref) })
    }
    this.active = new Set()
    this.segs = {}
    // towed hosts are resolved after their leaders
    const leaderOf = (id) => events[id].filter((e) => e.kind === 'tow').map((e) => e.by)
    const order = []
    const visit = (id, seen = new Set()) => {
      if (order.includes(id) || seen.has(id)) return
      seen.add(id)
      for (const l of leaderOf(id)) if (events[l]) visit(l, seen)
      order.push(id)
    }
    for (const id of ids) visit(id)
    for (const id of order) {
      const ev = events[id].sort((a, b) => a.t0 - b.t0)
      if (ev.length) this.active.add(id)
      let state = { ...this.home[id] }
      const segs = []
      // an entrance starts off-stage: the host waits at the entrance mark until it begins
      const firstEnter = ev.find((e) => e.kind === 'enter')
      if (firstEnter && ev[0] === firstEnter) state = this._at(firstEnter.from ?? 'door', state)
      const start = { ...state }
      for (const e of ev) {
        const from = e.from != null && e.kind !== 'key' ? this._at(e.from, state) : { ...state }
        let to
        if (e.kind === 'key') {
          to = e.mark ? this._at(e.mark, state) : { ...state }
          for (const f of FIELDS) if (typeof e[f] === 'number') to[f] = e[f]
        } else if (e.kind === 'tow') {
          // towed by e.by: keep the spacing it had when the tow began (or `offset: [dx, dz]`)
          const L0 = this.at(e.by, e.t0)
          e.off = e.offset ?? [from.x - L0.x, from.z - L0.z]
          e.lead0 = L0
          const dur0 = e.dur ?? 3
          const Le = this.at(e.by, e.t0 + dur0 - (e.slack ?? 0.25))
          to = { ...from, x: Le.x + e.off[0], z: Le.z + e.off[1] }
        } else if (e.kind === 'enter') to = e.to != null ? this._at(e.to, from) : { ...this.home[id] }
        else if (e.kind === 'exit') to = this._at(e.to ?? 'door', from)
        else to = this._at(e.to ?? 'centre', from)
        if (typeof e.yaw === 'number' && e.kind !== 'key') to.yaw = e.yaw
        const dur = e.dur ?? (e.kind === 'key' ? 0 : e.kind === 'hop-to' ? 0.8 : e.kind === 'drag' || e.kind === 'tow' ? 3 : 1.8)
        segs.push({ ...e, t0: e.t0, dur, from, to })
        state = to
      }
      this.segs[id] = { start, segs }
    }
  }

  /** a mark (name, [x, z] or {x, y, z, yaw}) applied over a state; unspecified fields are kept */
  _at(m, state) {
    const v = typeof m === 'string' ? this.marks[m] : m
    if (v == null) {
      this.warnings.push(`unknown mark "${m}"`)
      return { ...state }
    }
    if (Array.isArray(v)) return { ...state, x: v[0], z: v[1] }
    const out = { ...state }
    for (const f of FIELDS) if (typeof v[f] === 'number') out[f] = v[f]
    return out
  }

  /** { x, y, z, yaw, tilt, pitch } of host `id` at t */
  at(id, t) {
    const S = this.segs[id]
    if (!S) return { ...this.home[id] }
    let state = S.start
    for (const s of S.segs) {
      if (t < s.t0) break
      const u = s.dur > 0 ? clamp((t - s.t0) / s.dur) : 1
      if (u >= 1) {
        state = s.to
        continue
      }
      state = this._sample(s, u, t)
    }
    return state
  }

  _sample(s, u, t) {
    const { from: a, to: b } = s
    const out = {}
    const mix = (k) => {
      for (const f of FIELDS) out[f] = lerp(a[f], b[f], k)
    }
    switch (s.kind) {
      case 'tow': {
        // follows the leader `slack` s behind, with a little spring, catching its jolts and tilt
        const t1 = t - (s.slack ?? 0.25)
        const L = this.at(s.by, t1), Lp = this.at(s.by, t1 - 0.12)
        const spring = s.spring ?? 0.5
        let tx = L.x + s.off[0] + (L.x - Lp.x) * spring, tz = L.z + s.off[1] + (L.z - Lp.z) * spring
        if (s.maxSep) {
          // on a tether: never further from the leader than the chain allows
          const dx = tx - L.x, dz = tz - L.z, dd = Math.hypot(dx, dz)
          if (dd > s.maxSep) {
            tx = L.x + (dx * s.maxSep) / dd
            tz = L.z + (dz * s.maxSep) / dd
          }
        }
        const k = Math.min(1, (t - s.t0) / 0.4) // take up the slack at the start
        for (const f of FIELDS) out[f] = a[f]
        out.x = lerp(a.x, tx, k * k * (3 - 2 * k))
        out.z = lerp(a.z, tz, k * k * (3 - 2 * k))
        out.y = a.y + Math.max(0, L.y - s.lead0.y) * (s.jolt ?? 0.6)
        out.tilt = a.tilt + (L.tilt - s.lead0.tilt) * 0.7
        out.pitch = a.pitch + (L.pitch - s.lead0.pitch) * 0.7
        return out
      }
      case 'drag': {
        // hauled in `jolts` heaves: each one surges, then stalls; the host tips back and judders
        const n = Math.max(1, s.jolts ?? 4)
        const k = Math.min(n - 1e-9, u * n), j = Math.floor(k), f = k - j
        const surge = ease('out', clamp(f / 0.55))
        mix((j + surge) / n)
        const tipped = Math.sin(Math.PI * clamp(u * 1.15)) // tilts in, recovers at the end
        const judder = Math.sin(f * Math.PI) * (1 - f)
        out.tilt += (s.tilt ?? 9) * tipped * (s.tiltSide ?? Math.sign(b.x - a.x || 1)) * -1 + 2.5 * judder * Math.sign(b.x - a.x || 1)
        out.pitch += (s.pitch ?? -6) * tipped
        out.y += (s.lift ?? 25) * judder
        return out
      }
      case 'hop-to': {
        mix(ease('inOut', u))
        out.y += (s.height ?? 220) * 4 * u * (1 - u)
        out.pitch += (s.pitch ?? 6) * Math.sin(u * Math.PI * 2)
        return out
      }
      default:
        mix(ease(s.ease || 'inOut', u))
        if (s.kind !== 'key' && (s.bob ?? 1)) out.y += Math.abs(Math.sin(u * Math.PI * (s.steps ?? 6))) * 14 * (s.bob ?? 1) // a little gait
        return out
    }
  }
}
