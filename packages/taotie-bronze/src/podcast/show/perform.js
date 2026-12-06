// The performance layer: voice.json + direction.json → puppet poses at time t.
// Pure: poseAt(who, t) depends only on t and the loaded data (everything that
// looks like state — shaped envelopes, blink schedules, gaze plans — is
// precomputed once at load from seeds; springs are evaluated as convolutions
// over a fixed window of past samples, never integrated frame to frame).
import { EMOTIONS, emotionKey, emotionFor, PUPPET_EMOTIONS } from './emotions.js'
import { GESTURES, gestureKey } from './gestures.js'
import { BLOCKING_VERBS } from './blocking.js'
import { clamp, lerp, smooth, ease, bell, noise1, hash2, strSeed, resolveTime } from './timeline.js'

export const STYLES = {
  full: 'articulated face: jaw + mouth shapes + brow accents on loud syllables + body follow-through',
  relief: 'only the mask islands move; the body is dead-still bronze',
  muppet: 'big flapping: YI talks with its lid, DING with its whole top; bouncy body english',
  stepped: 'full, but poses sampled and held at a low rate (stop-motion); see `step`',
  resonance: 'no mouth at all: the vessel rings — glow and a fine vibration follow the voice; the eyes act',
  cartoon: 'exaggerated squash & stretch, anticipation and springy overshoot',
}

// resonance gains: glow (light & halo), vibe (shimmer), aperture (held jaw opening)
export const RES_DEFAULTS = { glow: 1, vibe: 1, aperture: 0.16 }

const FACE = ['jaw', 'mouthWide', 'smile', 'blinkL', 'blinkR', 'eyeWide', 'gazeX', 'gazeY', 'browL', 'browR', 'browTilt', 'snout']
const BODY = ['lift', 'squash', 'leanX', 'leanZ', 'turn', 'glow', 'earL', 'earR', 'legFL', 'legFR', 'legBL', 'legBR', 'lid', 'lidTilt', 'lidHop', 'knob']
const SPRUNG = ['lift', 'squash', 'leanX', 'leanZ', 'turn', 'earL', 'earR', 'lidTilt', 'knob']
// spring kernels (impulse response of a damped oscillator, sampled every DT over a fixed window)
const DT = 1 / 40
function kernel(f, zeta, n) {
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - zeta * zeta)
  const h = []
  for (let i = 0; i < n; i++) h.push(Math.exp(-zeta * w * i * DT) * Math.sin(wd * (i + 0.5) * DT))
  const s = h.reduce((a, b) => a + b, 0)
  return h.map((x) => x / s)
}
const K_FULL = kernel(3.6, 0.75, 16)
const K_CARTOON = kernel(2.4, 0.28, 34)

export class Performance {
  /**
   * @param voice voice.json
   * @param direction direction.json
   * @param cast { ding: { channels, s }, yi: { channels, s } } — s = +1 if the partner is toward +gazeX
   */
  constructor(voice, direction, cast) {
    this.voice = voice
    this.dir = direction || {}
    this.cast = cast
    this.ids = Object.keys(cast)
    this.seed = this.dir.seed ?? 1
    this.duration = this.dir.duration ?? voice.duration
    this.warnings = []
    this.vfps = voice.fps || 30
    // cut lines (dropped from the build, kept for their index: start == end, cut: true) don't perform
    const lines = (voice.lines || []).filter((l) => l.speaker && !l.sfx && !l.cut)
    this.lines = lines.map((l) => {
      const d = this.dir.lines?.[l.i] ?? this.dir.lines?.[String(l.i)] ?? {}
      const D = typeof d === 'string' ? { emotion: d } : d
      return { ...l, emo: emotionKey(D.emotion ?? l.emotion), intensity: D.intensity ?? 1, listener: D.listener ? emotionKey(D.listener) : null }
    })
    // every timed entry (speech AND sfx) can be a time reference ("L17" on a gong)
    // (an sfx pseudo-line may give `hold` instead of `end`: { sfx: "torch", start, hold })
    this.refLines = (voice.lines || [])
      .map((l) => (Number.isFinite(l.end) || !Number.isFinite(l.hold) ? l : { ...l, end: l.start + l.hold }))
      .filter((l) => Number.isFinite(l.start) && Number.isFinite(l.end))
    this.resonance = { ...RES_DEFAULTS, ...(this.dir.style?.resonance || {}) }
    this._shapeEnvelopes()
    this._planBlinks()
    this._planGaze()
    this._styles()
    this._brows()
    this._cues()
  }

  // ------------------------------------------------------------ brows (opt-in)
  /** direction.style.brows: absent / 1 = off (pixel-identical to before). A number n = DING n, YI 1 + 0.6 (n − 1);
   *  { ding, yi } per puppet. Only puppets with a `browGain` channel take part. */
  _brows() {
    const b = this.dir.style?.brows
    this.browG = {}
    for (const id of this.ids) {
      let G = 1
      if (this.cast[id].channels?.browGain) {
        if (typeof b === 'number') G = id === 'ding' ? b : id === 'yi' ? 1 + (b - 1) * 0.6 : 1
        else if (b && typeof b === 'object' && typeof b[id] === 'number') G = b[id]
      }
      this.browG[id] = G
    }
  }

  /** busier brows while talking, scaled by the gain: the emotion / gesture / accent brow values grow, plus anticipation
   *  before a line, a held raise through a question, a flick (one brow leading) on stressed syllables */
  _browActing(id, t, G, P, add) {
    const g = G - 1
    const k = 1 + 0.3 * g
    for (const c of ['browL', 'browR', 'browTilt']) if (P[c]) P[c] *= k
    // a one-brow pose (smug, skeptical …) gets more one-brow: push the pair apart
    const d = (P.browL || 0) - (P.browR || 0)
    if (Math.abs(d) > 0.15) {
      add('browL', 0.35 * g * d)
      add('browR', -0.35 * g * d)
    }
    const seed = strSeed('brows:' + id) ^ this.seed
    for (const l of this.lines) {
      if (l.speaker !== id) continue
      const ua = (t - (l.start - 0.45)) / 0.5
      if (ua > 0 && ua < 1) {
        add('browL', 0.18 * g * bell(ua))
        add('browR', 0.18 * g * bell(ua))
      }
      if (/\?["”’'»)\s]*$/.test(l.text || '')) {
        const L = Math.max(0.3, l.end - l.start)
        const u = (t - (l.start + 0.35 * L)) / (0.65 * L + 0.3)
        if (u > 0 && u < 1) {
          const w = smooth(clamp(u * 3)) * (1 - smooth(clamp((u - 0.8) / 0.2)))
          const left = hash2(l.i ?? 0, seed) < 0.5
          add('browL', 0.32 * g * w * (left ? 1 : 0.6))
          add('browR', 0.32 * g * w * (left ? 0.6 : 1))
        }
      }
    }
    for (const p of this.peaks[id]) {
      const dt = t - p.t
      if (dt < -0.1 || dt > 0.3 || p.v < 0.5) continue
      const u = (dt + 0.08) / 0.3
      const left = p.r < 0.5
      add('browL', (left ? 0.22 : 0.12) * g * p.v * bell(u))
      add('browR', (left ? 0.12 : 0.22) * g * p.v * bell(u))
    }
    add('browGain', g)
  }

  // ------------------------------------------------------------ envelopes
  _shapeEnvelopes() {
    this.env = {}
    this.peaks = {}
    for (const id of this.ids) {
      const raw = this.voice.env?.[id] || []
      const y = new Float32Array(raw.length)
      let v = 0
      for (let i = 0; i < raw.length; i++) {
        const x = clamp(raw[i] || 0)
        v += (x > v ? 0.75 : 0.32) * (x - v) // attack fast, release slower
        y[i] = Math.pow(Math.max(0, (v - 0.04) / 0.96), 0.8)
      }
      this.env[id] = y
      const peaks = []
      for (let i = 3; i < y.length - 3; i++) {
        if (y[i] < 0.38) continue
        let top = true
        for (let k = -4; k <= 4 && top; k++) if (k && y[i + k] > y[i]) top = false
        if (top && (!peaks.length || i / this.vfps - peaks[peaks.length - 1].t > 0.18)) peaks.push({ t: i / this.vfps, v: y[i], r: hash2(i, strSeed(id) ^ this.seed) })
      }
      this.peaks[id] = peaks
    }
  }

  lip(id, t) {
    const y = this.env[id]
    if (!y || !y.length) return 0
    const x = (t + 0.03) * this.vfps // the mouth leads the sound by a frame
    const i = Math.floor(x)
    if (i < 0 || i >= y.length) return 0
    const f = x - i
    return lerp(y[i], y[Math.min(y.length - 1, i + 1)], f)
  }

  // --------------------------------------------------------------- roles
  roleAt(id, t) {
    let r = 'idle'
    for (const l of this.lines) {
      if (t < l.start - 0.15 || t > l.end + 0.1) continue
      if (l.speaker === id) return 'speaking'
      r = 'listening'
    }
    return r
  }

  // --------------------------------------------------------------- blinks
  _planBlinks() {
    this.blinks = {}
    for (const id of this.ids) {
      const s = strSeed('blink:' + id) ^ this.seed
      const out = []
      let t = -2 + hash2(0, s) * 2, k = 1
      while (t < this.duration + 2) {
        out.push(t)
        if (hash2(k, s + 7) < 0.15) out.push(t + 0.24) // double blink
        t += 1.8 + 3.6 * hash2(k, s)
        k++
      }
      this.blinks[id] = out
    }
  }

  blinkAt(id, t) {
    let v = 0
    for (const b of this.blinks[id]) {
      const u = (t - b) / 0.17
      if (u <= 0 || u >= 1) continue
      v = Math.max(v, u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.4) / 0.6))
    }
    return v
  }

  // ----------------------------------------------------------------- gaze
  _planGaze() {
    this.gaze = {}
    const starts = this.lines.map((l) => l.start - 0.12).sort((a, b) => a - b)
    for (const id of this.ids) {
      const s = strSeed('gaze:' + id) ^ this.seed
      const segs = []
      let t = -2, k = 0
      while (t < this.duration + 2) {
        const role = this.roleAt(id, t + 0.05)
        const r = hash2(k, s), r2 = hash2(k, s + 1)
        let target, len
        if (role === 'speaking') {
          target = r < 0.55 ? 'partner' : r < 0.9 ? 'camera' : 'away'
          if (segs.length && segs[segs.length - 1].target === target) target = target === 'partner' ? 'camera' : 'partner'
          len = target === 'away' ? 0.5 + 0.5 * r2 : 1.0 + 1.7 * r2
        } else if (role === 'listening') {
          target = r < 0.82 ? 'partner' : r < 0.92 ? 'away' : 'camera'
          len = target === 'partner' ? 1.6 + 2.5 * r2 : 0.6 + 0.6 * r2
        } else {
          target = r < 0.5 ? 'partner' : r < 0.8 ? 'camera' : 'away'
          len = 1.4 + 1.8 * r2
        }
        const next = starts.find((x) => x > t + 0.3)
        const end = next != null && next < t + len ? next : t + len
        segs.push({ t, target, ax: (hash2(k, s + 2) < 0.5 ? -1 : 1) * (0.4 + 0.3 * hash2(k, s + 3)), ay: hash2(k, s + 4) < 0.5 ? 0.45 : -0.45 })
        t = end
        k++
      }
      this.gaze[id] = segs
    }
  }

  // --------------------------------------------------------------- styles
  _styles() {
    const st = this.dir.style || {}
    this.baseStyle = st.puppetry || 'full'
    this.baseStep = st.step ?? st.steppedFps ?? 10
    this.ranges = (this.dir.styles || []).map((r) => ({
      ...r,
      from: resolveTime(r.from ?? 0, this.refLines),
      to: resolveTime(r.to ?? 1e9, this.refLines),
      blend: r.blend ?? 0.25,
    }))
    for (const r of this.ranges) if (!STYLES[r.puppetry]) this.warnings.push(`unknown puppetry style "${r.puppetry}"`)
  }

  /** [{ style, w, step }] for this puppet at t */
  stylesAt(id, t) {
    let list = [{ style: this.baseStyle, w: 1, step: this.dir.style?.step }]
    for (const r of this.ranges) {
      if (r.who && r.who !== 'both' && r.who !== id) continue
      if (t < r.from - r.blend / 2 || t > r.to + r.blend / 2) continue
      const b = r.blend > 0 ? smooth((t - (r.from - r.blend / 2)) / r.blend) * smooth((r.to + r.blend / 2 - t) / r.blend) : 1
      const w = r.puppetry === 'stepped' || r.step ? (b > 0.5 ? 1 : 0) : b // stepping doesn't crossfade
      if (w <= 0) continue
      list = list.map((x) => ({ ...x, w: x.w * (1 - w) })).filter((x) => x.w > 1e-4)
      list.push({ style: r.puppetry || 'full', w, step: r.step, res: r.resonance })
    }
    return list
  }

  // ----------------------------------------------------------------- cues
  _cues() {
    this.cueList = []
    const push = (c, src) => {
      const t0 = resolveTime(c.t ?? (c.line != null ? { line: c.line, at: c.at ?? 0, offset: c.offset ?? 0 } : 0), this.refLines)
      const whos = !c.who || c.who === 'both' ? this.ids : [c.who === 'speaker' || c.who === 'listener' ? this._whoFor(c, t0) : c.who]
      for (const who of whos) {
        if (!this.cast[who]) continue
        if (c.set || c.add) {
          const dur = c.dur ?? 1
          this.cueList.push({ who, t0, dur, set: c.set, add: c.add, overFreeze: !!c.overFreeze, in: c.in ?? Math.min(0.25, dur * 0.3), out: c.out ?? c.in ?? Math.min(0.3, dur * 0.3), ease: c.ease || 'inOut', hold: !!c.hold })
          continue
        }
        const key = gestureKey(c.do)
        if (!key) {
          ;(this._unknown ||= new Map()).set(c.do, (this._unknown.get(c.do) || 0) + 1)
          continue
        }
        const g = GESTURES[key]
        const speed = c.speed ?? 1
        this.cueList.push({ who, t0, key, g, dur: (c.dur ?? g.dur) / speed, A: c.amount ?? 1, side: c.side })
      }
    }
    this.freezes = []
    for (const c of this.dir.cues || []) {
      if (c.param) continue // set parameters (params.js)
      if (BLOCKING_VERBS.has(c.do)) continue // stage moves (blocking.js)
      if (c.do === 'freeze') {
        this._freeze(c)
        continue
      }
      push(c, 'direction')
    }
    if (this.dir.reacts !== false) {
      for (const l of this.lines) for (const r of l.react || []) push({ t: l.start + (l.end - l.start) * (r.at ?? 0), who: r.who, do: r.do, amount: r.amount }, `react on line ${l.i}`)
    }
    this.cueList.sort((a, b) => a.t0 - b.t0)
    if (this._unknown?.size) {
      // descriptive script reactions ("slow bow toward camera") are harmless: one summary line
      const list = [...this._unknown].map(([k, n]) => (n > 1 ? `"${k}" ×${n}` : `"${k}"`))
      this.warnings.push(`${[...this._unknown.values()].reduce((a, b) => a + b, 0)} cue(s) with no matching gesture, ignored: ${list.join(', ')}`)
    }
  }

  /** { do: "freeze", who, t | at, hold, snap, release, except: { lid: 0.3 }, mode: "rest" | "held" } */
  _freeze(c) {
    const ref = c.t ?? (c.line != null ? { line: c.line, at: c.at ?? 0, offset: c.offset ?? 0 } : c.at ?? 0)
    const t0 = resolveTime(ref, this.refLines)
    const whos = !c.who || c.who === 'both' || c.who === 'all' ? this.ids : [c.who]
    for (const who of whos) {
      if (!this.cast[who]) continue
      this.freezes.push({ who, t0, hold: c.hold ?? 1, snap: c.snap ?? 0.08, release: c.release ?? 0.45, except: c.except || {}, mode: c.mode === 'held' ? 'held' : 'rest' })
    }
  }

  _whoFor(c, t) {
    const l = this.lines.find((l) => t >= l.start - 0.2 && t <= l.end + 0.2)
    const sp = l?.speaker ?? this.ids[0]
    return c.who === 'speaker' ? sp : this.ids.find((x) => x !== sp)
  }

  /** times at which gestures hit the floor (stomp, lid-slam): the camera kicks */
  impacts() {
    return this.cueList.filter((c) => c.g?.impact).map((c) => ({ t: c.t0 + c.dur * c.g.impact, A: c.A, who: c.who }))
  }

  // ------------------------------------------------------------- emotions
  emotionAt(id, t) {
    const bias = {}
    const mod = { jawGain: 1, life: 1, jitter: 0, bounce: 0, toPartner: 0 }
    let wsum = 0
    const addE = (E, w) => {
      for (const [k, v] of Object.entries(E)) {
        if (k in mod) mod[k] += (k === 'jawGain' || k === 'life' ? v - 1 : v) * w
        else bias[k] = (bias[k] || 0) + v * w
      }
      wsum += w
    }
    for (const l of this.lines) {
      const a = l.start - 0.4, b = l.end + 0.6
      if (t < a || t > b) continue
      const w = smooth((t - a) / 0.35) * smooth((b - t) / 0.35)
      if (l.speaker === id) addE(emotionFor(id, l.emo), w * l.intensity)
      else if (l.listener) addE(emotionFor(id, l.listener), w * 0.8)
    }
    const idle = this.dir.cast?.[id]?.emotion
    if (idle && wsum < 1) addE(emotionFor(id, PUPPET_EMOTIONS[id]?.[idle] ? idle : emotionKey(idle)), (1 - wsum) * 0.6)
    return { bias, mod }
  }

  // ------------------------------------------------------------- the pose
  /**
   * @param ctx { aim(id, target, ax, ay) → [gx, gy, yaw] } — geometry from the engine
   * @returns { pose, spin }
   */
  poseAt(id, t, ctx) {
    const live = this._poseLive(id, t, ctx)
    if (!this.freezes?.length) return live
    let { pose, spin, ring } = live
    for (const f of this.freezes) {
      if (f.who !== id) continue
      const u = t - f.t0
      const end = f.snap + f.hold + f.release
      const extra = Math.max(0, ...Object.values(f.except).map((e) => (typeof e === 'number' ? e : (e?.hold ?? 0) + (e?.settle ?? 0))))
      if (u < 0 || u > end + extra) continue
      // weight toward the frozen pose: snap in, hold, release with a little overshoot past live
      const wAt = (snap) => {
        if (u < snap) return ease('out', u / snap)
        if (u < snap + f.hold) return 1
        const r = (u - snap - f.hold) / f.release
        return r < 1 ? 1 - ease('back', r) : 0
      }
      const w = wAt(f.snap)
      const target = f.mode === 'held' ? this._poseLive(id, f.t0, ctx).pose : null
      const out = {}
      for (const k of new Set([...Object.keys(pose), ...Object.keys(this.cast[id].channels || {})])) {
        const goal = target ? (target[k] ?? this._def(id, k)) : this._def(id, k)
        let wk = w
        const ex = f.except[k]
        if (typeof ex === 'number' && u < f.snap + f.hold) wk = ease('bounce', u / Math.max(0.01, f.snap + ex)) // this channel settles late
        else if (ex && typeof ex === 'object') {
          if (ex.follow) wk = 0 // this channel stays live (e.g. the eyes follow the torch)
          else if (ex.settle != null || ex.hold != null) {
            // hold its live value for `hold` s, then settle into the frozen pose over `settle` s
            const h = ex.hold ?? 0, st = ex.settle ?? 0.5
            const ws = u < h ? 0 : ease(ex.ease || 'inOut', (u - h) / st)
            wk = u < f.snap + f.hold ? ws : Math.min(ws, w)
          }
        }
        out[k] = lerp(pose[k] ?? this._def(id, k), goal, wk)
      }
      pose = out
      spin *= 1 - Math.min(1, Math.max(0, w))
      ring *= 1 - Math.min(1, Math.max(0, w))
    }
    // `set` / `add` cues marked "overFreeze": true beat a freeze for the channels they name
    for (const c of this.cueList) {
      if (c.who !== id || !c.overFreeze || (!c.set && !c.add) || t < c.t0) continue
      const u = t - c.t0
      if (!c.hold && u > c.dur) continue
      let w = c.in > 0 ? ease(c.ease, u / c.in) : 1
      if (!c.hold && c.out > 0 && u > c.dur - c.out) w = Math.min(w, ease(c.ease, (c.dur - u) / c.out))
      for (const [k, v] of Object.entries(c.set || {})) pose[k] = lerp(pose[k] ?? this._def(id, k), v, w)
      for (const [k, v] of Object.entries(c.add || {})) pose[k] = (pose[k] ?? this._def(id, k)) + v * w
    }
    return { pose: this._clampPose(id, pose), spin, ring }
  }

  /** freeze weight 0…1 per host at t (for sets: state.frozen) */
  frozenAt(id, t) {
    let w = 0
    for (const f of this.freezes || []) {
      if (f.who !== id) continue
      const u = t - f.t0
      if (u >= 0 && u <= f.snap + f.hold) w = Math.max(w, Math.min(1, u / f.snap))
    }
    return w
  }

  _poseLive(id, t, ctx) {
    const styles = this.stylesAt(id, t)
    let out = null, spin = 0, ring = 0
    for (const { style, w, step, res } of styles) {
      const sf = style === 'stepped' ? (step ?? this.baseStep) : step
      const tq = sf ? Math.floor(t * sf + 1e-6) / sf : t
      this._res = res ? { ...this.resonance, ...res } : this.resonance
      const r = this._styled(id, tq, style, ctx)
      spin += r.spin * w
      if (style === 'resonance') ring += r.ring * w
      if (!out) out = Object.fromEntries(Object.keys(r.P).map((k) => [k, r.P[k] * w]))
      else {
        for (const k of Object.keys(r.P)) out[k] = (out[k] || 0) + r.P[k] * w
      }
    }
    // overrides: exact, after styling
    for (const c of this.cueList) {
      if (c.who !== id || (!c.set && !c.add) || t < c.t0) continue
      const u = t - c.t0
      if (!c.hold && u > c.dur) continue
      let w = c.in > 0 ? ease(c.ease, u / c.in) : 1
      if (!c.hold && c.out > 0 && u > c.dur - c.out) w = Math.min(w, ease(c.ease, (c.dur - u) / c.out))
      for (const [k, v] of Object.entries(c.set || {})) out[k] = lerp(out[k] ?? this._def(id, k), v, w)
      for (const [k, v] of Object.entries(c.add || {})) out[k] = (out[k] ?? this._def(id, k)) + v * w
    }
    return { pose: this._clampPose(id, out), spin, ring }
  }

  /** does any part of this clip use the resonance style? (the engine adds its glow rig only then) */
  usesResonance() {
    return this.baseStyle === 'resonance' || this.ranges.some((r) => r.puppetry === 'resonance')
  }

  _def(id, k) {
    return this.cast[id].channels?.[k]?.default ?? 0
  }

  _clampPose(id, P) {
    const ch = this.cast[id].channels || {}
    const pose = {}
    for (const [k, v] of Object.entries(P)) {
      const c = ch[k]
      pose[k] = c ? clamp(v, c.min, c.max) : v // unknown channels pass straight through
    }
    return pose
  }

  /** absolute pose (defaults + deltas) for one style, springs applied */
  _styled(id, t, style, ctx) {
    const kern = style === 'cartoon' ? K_CARTOON : style === 'full' || style === 'stepped' || style === 'muppet' ? K_FULL : null
    const now = this._raw(id, t, style, ctx)
    if (kern && style !== 'stepped') {
      const acc = {}
      for (const k of SPRUNG) acc[k] = 0
      for (let i = 0; i < kern.length; i++) {
        const r = i === 0 ? now : this._raw(id, t - i * DT, style, ctx, true)
        for (const k of SPRUNG) acc[k] += kern[i] * (r.P[k] || 0)
      }
      for (const k of SPRUNG) now.P[k] = acc[k]
    }
    const ch = this.cast[id].channels || {}
    const P = {}
    for (const k of Object.keys(ch)) P[k] = (ch[k].default ?? 0) + (now.P[k] || 0)
    for (const k of Object.keys(now.P)) if (!(k in P)) P[k] = now.P[k]
    return { P, spin: now.spin, ring: now.ring || 0 }
  }

  /** deltas from rest for one style at t (no springs) */
  _raw(id, t, style, ctx, bodyOnly = false) {
    const P = {}
    const add = (k, v) => {
      if (v) P[k] = (P[k] || 0) + v
    }
    const has = (k) => !!this.cast[id].channels?.[k]
    const s = this.cast[id].s
    const seed = strSeed(id) ^ this.seed
    const cartoon = style === 'cartoon'
    const X = cartoon ? 1.5 : 1 // exaggeration
    const { bias, mod } = this.emotionAt(id, t)
    const life = Math.max(0, mod.life) * (style === 'relief' ? 0.6 : 1)
    const role = this.roleAt(id, t)
    const e = this.lip(id, t)
    let spin = 0, ringLevel = 0

    // emotion
    for (const [k, v] of Object.entries(bias)) add(k, v * X)
    add('turn', s * mod.toPartner)

    // automatic life
    add('squash', 0.016 * life * X * Math.sin((2 * Math.PI * t) / 3.7 + (seed % 7)))
    add('leanZ', 0.012 * life * Math.sin((2 * Math.PI * t) / 3.7 + (seed % 7) + 1.1))
    add('leanX', 0.025 * life * noise1(t * 0.3, seed + 1))
    add('turn', 0.035 * life * noise1(t * 0.22, seed + 2))
    if (mod.jitter) {
      add('leanX', 0.05 * mod.jitter * noise1(t * 23, seed + 3))
      add('turn', 0.03 * mod.jitter * noise1(t * 19, seed + 4))
    }
    for (const l of this.lines) {
      if (l.speaker !== id) continue
      // anticipation: a breath in before the line
      const ua = (t - (l.start - 0.4)) / 0.45
      if (ua > 0 && ua < 1) {
        const b = bell(ua) * X
        add('squash', 0.08 * b)
        add('leanZ', -0.1 * b)
        add('browL', 0.2 * b)
        add('browR', 0.2 * b)
        add('eyeWide', 0.12 * b)
        if (ua > 0.5) add('jaw', 0.08 * bell((ua - 0.5) * 2))
      }
      // settle after
      const us = (t - l.end) / 0.9
      if (us > 0 && us < 1) {
        add('leanZ', 0.07 * X * Math.sin(us * 2 * Math.PI * 1.5) * Math.exp(-4 * us))
        add('squash', -0.04 * X * Math.sin(us * Math.PI) * (1 - us))
      }
    }
    // listener micro-nods on the speaker's strong syllables; brow accents on one's own
    for (const other of this.ids) {
      for (const p of this.peaks[other]) {
        const dt = t - p.t
        if (dt < -0.5 || dt > 1) continue
        if (other !== id && role === 'listening' && p.r < 0.3) {
          const u = (dt - 0.15) / 0.6
          add('leanZ', 0.13 * life * X * bell(u))
          add('browL', 0.12 * life * bell(u))
          add('browR', 0.12 * life * bell(u))
        }
        if (other === id && (style === 'full' || style === 'stepped' || style === 'cartoon' || style === 'resonance' || style === 'relief') && p.r < 0.55) {
          const u = (dt + 0.12) / 0.45
          const k = (style === 'resonance' ? 0.55 : 0.32) * p.v * X
          add('browL', k * bell(u))
          add('browR', k * bell(u) * (p.r < 0.25 ? 0.4 : 1))
          if (mod.bounce) {
            add('squash', 0.07 * mod.bounce * X * bell(u))
            add('leanZ', 0.06 * mod.bounce * bell(u))
          }
        }
      }
    }

    // lip-sync, by style
    const g = mod.jawGain
    if (style === 'full' || style === 'stepped' || style === 'relief' || style === 'cartoon') {
      add('jaw', clamp(e * 0.85 * g * (cartoon ? 1.2 : 1), 0, 1))
      add('mouthWide', e * (0.55 * noise1(t * 4.3, seed + 5) + 0.25 * noise1(t * 9.1, seed + 6)) * X)
      add('smile', -0.15 * e)
      if (style !== 'relief') {
        const lag = this.lip(id, t - 0.1)
        add('leanZ', 0.1 * lag * X)
        if (role === 'speaking') {
          add('turn', 0.06 * noise1(t * 0.9, seed + 7) * X)
          add('leanX', 0.04 * noise1(t * 1.1, seed + 8) * X)
        }
      }
      if (cartoon) {
        add('squash', 0.22 * e)
        for (const p of this.peaks[id]) {
          const u = (t - p.t + 0.1) / 0.35
          if (u > 0 && u < 1 && p.v > 0.6 && p.r < 0.4) add('lift', 0.12 * bell(u))
        }
      }
    } else if (style === 'muppet') {
      const flap = clamp(e * 1.15 * g)
      if (has('lid')) {
        add('lid', flap)
        add('jaw', flap * 0.25)
        add('knob', 0.5 * (e - this.lip(id, t - 0.06)) * 6)
      } else {
        add('jaw', flap)
        add('squash', 0.18 * flap)
        add('earL', 0.45 * flap)
        add('earR', 0.45 * flap)
      }
      add('leanZ', -0.32 * flap)
      if (role === 'speaking') {
        add('leanX', 0.16 * noise1(t * 2.4, seed + 9))
        add('turn', 0.12 * noise1(t * 1.3, seed + 10))
      }
      for (const p of this.peaks[id]) {
        const u = (t - p.t + 0.08) / 0.3
        if (u > 0 && u < 1) add('lift', 0.07 * p.v * bell(u))
      }
    } else if (style === 'resonance') {
      // the vessel rings: light pulses with the voice through a still, slightly open mouth,
      // and a fast shimmer runs through the body on loud syllables (none in silence)
      const R = this._res || this.resonance
      ringLevel = (0.08 + 1.1 * e) * R.glow
      add('glow', clamp(ringLevel))
      const raw = clamp(this.voice.env?.[id]?.[Math.round(t * this.vfps)] ?? 0)
      const v = Math.max(0, Math.min(e, raw + 0.15) - 0.1) ** 1.2 * R.vibe // follows the voice, stops at once
      const ph = (seed % 7) * 0.9
      const s1 = Math.sin(2 * Math.PI * 11.3 * t + ph), s2 = Math.sin(2 * Math.PI * 13.1 * t + ph + 1.7), s3 = Math.sin(2 * Math.PI * 9.7 * t + ph + 2.9)
      add('leanX', 0.09 * v * s1)
      add('turn', 0.05 * v * s2)
      add('squash', 0.06 * v * s3)
      add('leanZ', 0.035 * v * s2)
      if (has('knob')) add('knob', 0.9 * v * s3)
      if (has('lidHop')) add('lidHop', 0.35 * v * (0.5 + 0.5 * s1))
      if (has('lidTilt')) add('lidTilt', 0.12 * v * s2)
      if (has('earL')) {
        add('earL', 0.5 * v * s1)
        add('earR', 0.5 * v * s2)
      }
      add('eyeWide', 0.3 * e)
    }

    // gestures
    const looks = []
    for (const c of this.cueList) {
      if (c.who !== id || !c.g) continue
      const pre = cartoon ? 0.18 : 0
      if (t < c.t0 - pre || t > c.t0 + c.dur) continue
      const u = (t - c.t0) / c.dur
      const ctxG = { s, t, who: id, side: c.side }
      const d = u >= 0 ? c.g.fn(u, c.A * X, ctxG) : {}
      if (cartoon) {
        // anticipation: a small move the other way just before the gesture
        const ua = (t - (c.t0 - pre)) / (pre + c.dur * 0.15)
        if (ua > 0 && ua < 1) {
          const peak = c.g.fn(0.4, c.A, { ...ctxG, t: c.t0 + c.dur * 0.4 })
          for (const k of SPRUNG) if (typeof peak[k] === 'number') add(k, -0.35 * peak[k] * bell(ua))
        }
      }
      for (const [k, v] of Object.entries(d)) {
        if (k === '_spin') spin += v
        else if (k === '_look' || k === '_gaze') looks.push([k, v])
        else add(k, v)
      }
    }
    if (bodyOnly) return { P, spin }

    // gaze: planned segments, saccades, then gesture overrides
    const segs = this.gaze[id]
    let i = 0
    while (i + 1 < segs.length && segs[i + 1].t <= t) i++
    const cur = segs[i], prev = segs[i - 1] || cur
    const A = ctx.aim(id, cur.target, cur.ax, cur.ay)
    const B = ctx.aim(id, prev.target, prev.ax, prev.ay)
    const ke = smooth((t - cur.t) / 0.14), kb = smooth((t - cur.t) / 0.7)
    let gx = lerp(B[0], A[0], ke), gy = lerp(B[1], A[1], ke)
    add('turn', 0.4 * lerp(B[2], A[2], kb) * Math.min(1, life + 0.3))
    if (prev.target !== cur.target && hash2(i, seed + 20) < 0.5) {
      const u = (t - cur.t + 0.02) / 0.17
      if (u > 0 && u < 1) add('blinkL', 0.85 * (u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.4) / 0.6)))
    }
    // saccades: small fixation jumps
    const sb = Math.floor((t + (seed % 13) * 0.1) / 0.45)
    const sk = smooth((t + (seed % 13) * 0.1 - sb * 0.45) / 0.045)
    gx += 0.12 * life * lerp(hash2(sb - 1, seed + 30) - 0.5, hash2(sb, seed + 30) - 0.5, sk)
    gy += 0.08 * life * lerp(hash2(sb - 1, seed + 31) - 0.5, hash2(sb, seed + 31) - 0.5, sk)
    for (const [k, v] of looks) {
      if (k === '_look') {
        const L = ctx.aim(id, v[0], 0.6, -0.4)
        gx = lerp(gx, L[0], v[1])
        gy = lerp(gy, L[1], v[1])
        add('turn', 0.45 * L[2] * v[1])
      } else {
        gx = lerp(gx, v[0], v[2])
        gy = lerp(gy, v[1], v[2])
      }
    }
    add('gazeX', gx)
    add('gazeY', gy)
    // blinks (eyes copy each other; a closed lid from emotion still blinks fully)
    const bl = this.blinkAt(id, t) * Math.min(1, 0.4 + life)
    add('blinkL', bl * (1 - (P.blinkL || 0)))
    add('blinkR', bl * (1 - (P.blinkR || 0)))
    if (style === 'resonance') {
      // a fixed aperture: no syllable movement, but somewhere for the light to come from
      P.jaw = (this._res || this.resonance).aperture
      P.mouthWide = 0
    }
    if (style === 'relief') {
      for (const k of BODY) delete P[k]
      spin = 0
    }
    const G = this.browG?.[id] ?? 1
    if (G !== 1) this._browActing(id, t, G, P, add)
    return { P, spin, ring: ringLevel }
  }
}

export { FACE, BODY }
