// The episode's clock. script.json says what happens; timed.json (written by
// tools/tts.py from the real narration) says when. Without timed.json the
// timing is estimated from word counts, so the film still plays silently.
//
// Everything downstream is a pure function of one number, t (seconds from the
// start of the episode): scrubbing, seeking and frame-by-frame capture all ask
// `timeline.at(t)` and get the same answer every time.

const WPS = 2.6 // estimated speaking rate (at speed 1) when there is no narration yet
const GAP_SAME = 0.2 // default pause between two lines of one speaker
const GAP_SWAP = 0.3 // default pause when the speaker changes
const SCENE_LEAD = 0.8 // quiet seconds at the top of each scene (scene.lead)
const SCENE_TAIL = 0.6 // quiet seconds at the end of each scene (scene.tail)
const TAIL = 2.5 // after the last scene, before the film ends
const VO_SPEED = 0.85 // dee_vo's speed when cast.dee_vo gives none
// Pause marks inside a line (tools/tts.py PAUSE_SHORT / PAUSE_LONG): " | " and
// " || ". tts.py voices the clauses between them separately and joins them
// with this much silence; captions never show the marks.
export const PAUSE_SHORT = 0.5
export const PAUSE_LONG = 1.0
// Breathing room (tts.py BREATHE / BREATHE_MIN / TECH, keep identical): a
// dee_vo beat that introduces a concept (the first time any key in
// script.concepts[].keys is spoken) or names two or more technical terms gets
// BREATHE more hold, unless its hold is already BREATHE_MIN or more.
const BREATHE = 0.4
const BREATHE_MIN = 0.6
const TECH = ['kernel', 'linux', 'process', 'hardware', 'system call', 'log', 'log file', 'daemon',
  'background program', 'fork', 'filesystem', 'd message', 'ess-trace', 'sue-doo', 'kill', 'signal']
const PAGE_MAX = 14 // caption words per page before a long page splits at its short marks
const PAGE_LEAD = 0.15 // a caption page turns this long before its first word

// Speakers heard but not seen: no figure's mouth moves for them (the old
// narrator, the kernel log; and Dee's voice-over, whose figure stays shut).
export const VOICE_OVER = new Set(['narrator', 'dee_vo'])
export const isVoiceOver = (who) => VOICE_OVER.has(who)

const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length

// A line's clauses and the pause after each: [{ text, pause }] (the last one's
// pause is 0). Mirrors tools/tts.py clauses().
export function clauses(line) {
  const parts = (line || '').trim().split(/\s*(\|\|?)\s*/)
  const out = []
  for (let i = 0; i < parts.length; i += 2) {
    const c = parts[i].trim()
    const mark = parts[i + 1] || ''
    const p = mark === '||' ? PAUSE_LONG : mark === '|' ? PAUSE_SHORT : 0
    if (c) out.push({ text: c, pause: p })
    else if (out.length && p) out[out.length - 1].pause = Math.max(out[out.length - 1].pause, p)
  }
  if (out.length) out[out.length - 1].pause = 0
  return out
}

// the line as a caption shows it: no marks
export const unmarked = (line) => clauses(line).map((c) => c.text).join(' ')

// Caption pages: the line breaks at its long marks; a page still longer than
// PAGE_MAX words splits again at the short marks nearest even shares.
// [{ text, first, last }] (clause indices)
export function captionPages(line) {
  const cl = clauses(line)
  const groups = []
  let g = []
  cl.forEach((c, i) => {
    g.push(i)
    if (c.pause >= PAUSE_LONG || i === cl.length - 1) {
      groups.push(g)
      g = []
    }
  })
  const pages = []
  for (const grp of groups) {
    const n = grp.map((i) => words(cl[i].text))
    const W = n.reduce((a, b) => a + b, 0)
    const k = Math.ceil(W / PAGE_MAX)
    const cuts = new Set()
    if (k > 1) {
      const cum = []
      n.reduce((a, b, j) => (cum[j] = a + b), 0)
      for (let p = 1; p < k; p++) {
        let best = -1
        for (let j = 0; j < grp.length - 1; j++) if (!cuts.has(j) && (best < 0 || Math.abs(cum[j] - (W * p) / k) < Math.abs(cum[best] - (W * p) / k))) best = j
        if (best >= 0) cuts.add(best)
      }
    }
    let start = 0
    grp.forEach((i, j) => {
      if (cuts.has(j) || j === grp.length - 1) {
        const idx = grp.slice(start, j + 1)
        pages.push({ text: idx.map((x) => cl[x].text).join(' '), first: idx[0], last: idx[idx.length - 1] })
        start = j + 1
      }
    })
  }
  return pages
}

// the technical terms spoken in text, longest first, each stretch counted
// once (tools/tts.py terms_in)
const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function termsIn(text, keys) {
  let t = ` ${unmarked(text).toLowerCase().replace(/\u2019/g, "'").replace(/\s+/g, ' ')} `
  const found = new Set()
  const sorted = [...keys].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0))
  for (const k of sorted) {
    const rx = new RegExp(`(?<![a-z0-9-])${esc(k)}(?:'s|s)?(?![a-z0-9-])`, 'g')
    if (rx.test(t)) {
      found.add(k)
      rx.lastIndex = 0
      t = t.replace(rx, (m) => ' '.repeat(m.length))
    }
  }
  return found
}

// extra hold for each beat: { 'i:j': BREATHE } (tools/tts.py breathing())
function breathing(script) {
  const conceptKeys = (script.concepts || []).flatMap((c) => (c.keys || []).map((k) => k.toLowerCase()))
  const tech = new Set([...conceptKeys, ...TECH])
  const seen = new Set()
  const out = {}
  script.scenes.forEach((sc, i) =>
    sc.beats.forEach((b, j) => {
      const got = termsIn(b.say || b.line, tech)
      const fresh = [...got].some((k) => conceptKeys.includes(k) && !seen.has(k))
      for (const k of got) seen.add(k)
      if (b.who === 'dee_vo' && (fresh || got.size >= 2) && (b.hold ?? 0) < BREATHE_MIN) out[`${i}:${j}`] = BREATHE
    }),
  )
  return out
}

// Silence before a beat: its own gap, else the default between lines (none
// before a scene's first line, which follows the lead; a gap there adds to it).
export function gapBefore(prev, b) {
  if (prev == null) return b.gap || 0
  if (b.gap != null) return b.gap
  return prev === b.who ? GAP_SAME : GAP_SWAP
}

function speedOf(script, who) {
  const c = script.cast || {}
  if (who === 'narrator') return (script.narrator || c.narrator || {}).speed ?? 1
  if (who === 'dee_vo') return (c.dee_vo || {}).speed ?? VO_SPEED
  return (c[who] || {}).speed ?? 1
}

// Estimated layout, mirroring tools/tts.py exactly (lead, gap, hold, tail,
// TAIL) so a silent cut paces like a voiced one; only the speech lengths are
// guessed, from word counts at the speaker's speed.
function estimate(script) {
  const breathe = breathing(script)
  let t = 0
  const scenes = script.scenes.map((sc, i) => {
    const t0 = t
    t += sc.lead ?? SCENE_LEAD
    let prev = null
    const beats = sc.beats.map((b, j) => {
      t += gapBefore(prev, b)
      // each clause at the speaker's rate, the pause marks as silence
      const rate = WPS * speedOf(script, b.who)
      let p = 0
      const segs = clauses(b.say || b.line).map((c) => {
        const seg = [p, p + words(c.text) / rate]
        p = seg[1] + c.pause
        return seg
      })
      const d = Math.max(1.2, p)
      const extra = breathe[`${i}:${j}`] || 0
      const bt = { who: b.who, t0: t, t1: t + d, speech: d }
      if (segs.length > 1) bt.segs = segs
      if (extra) bt.breathe = extra
      t += d + (b.hold || 0) + extra
      bt.t1 = t
      prev = b.who
      return bt
    })
    t += sc.tail ?? SCENE_TAIL
    return { id: sc.id, t0, t1: t, beats }
  })
  return { fps: 30, total: t + TAIL, scenes, estimated: true }
}

// timed.json fits the script when it has the same scenes, in order, with the
// same number of beats each, spoken by the same speakers where it records
// them (a stale timed.json would misplace every line)
function fits(script, timed) {
  if (!timed || !Array.isArray(timed.scenes) || timed.scenes.length !== script.scenes.length) return false
  return script.scenes.every((sc, i) => {
    const ts = timed.scenes[i]
    return (
      ts &&
      (ts.id == null || ts.id === sc.id) &&
      ts.beats &&
      ts.beats.length === sc.beats.length &&
      ts.beats.every((tb, j) => tb.who == null || tb.who === sc.beats[j].who)
    )
  })
}

// The envelope for a beat: a string of digits 0-9, one per frame of speech at
// timed.fps (tools/tts.py writes it). Used for mouth flaps.
function envAt(beat, local, fps) {
  const e = beat.env
  if (!e) return local >= 0 && local < (beat.speech ?? beat.t1 - beat.t0) ? 0.5 + 0.5 * Math.sin(local * 22) * Math.sin(local * 7.3) : 0
  const i = Math.floor(local * fps)
  if (i < 0 || i >= e.length) return 0
  return (e.charCodeAt(i) - 48) / 9
}

// a beat's caption pages with the second (from the beat's start) each turns
// on: at its first clause's voice (segs, when the caption and the spoken text
// have the same marks), else by its share of the words
function pagesAt(b, segs, speech) {
  const pages = captionPages(b.line)
  const n = clauses(b.say || b.line).length
  const same = segs && segs.length === n && n === clauses(b.line).length
  const total = words(unmarked(b.line)) || 1
  let before = 0
  return pages.map((pg, k) => {
    const at = k === 0 ? 0 : Math.max(0, (same ? segs[pg.first][0] : (speech * before) / total) - PAGE_LEAD)
    before += words(pg.text)
    return { text: pg.text, at }
  })
}

export class Timeline {
  constructor(script, timed) {
    this.script = script
    const T = fits(script, timed) ? timed : estimate(script)
    if (timed && T !== timed) console.warn('timed.json does not match script.json; using estimated timing')
    this.fps = T.fps || 30
    this.total = T.total
    this.estimated = !!T.estimated
    // the file the player plays (soundtrack.mp3 once tools/music.py has
    // scored the voice, else voice.mp3), and the bare voice as a fallback
    this.audio = T.audio || null
    this.voice = T.voice || null
    // flat, absolute
    this.scenes = script.scenes.map((sc, i) => {
      const ts = T.scenes[i]
      return {
        ...sc,
        index: i,
        t0: ts.t0,
        t1: ts.t1,
        beats: sc.beats.map((b, j) => {
          const tb = ts.beats[j] || ts.beats[ts.beats.length - 1]
          const speech = tb.speech ?? tb.t1 - tb.t0
          return { ...b, index: j, t0: tb.t0, t1: tb.t1, speech, env: tb.env, segs: tb.segs, text: unmarked(b.line), pages: pagesAt(b, tb.segs, speech) }
        }),
      }
    })
  }

  sceneAt(t) {
    const s = this.scenes
    for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].t0) return s[i]
    return s[0]
  }

  // Everything a frame needs to know about where it is in the story.
  // state.beat is the line being spoken or the one most recently finished
  // (null in a scene's lead-in); state.next the one coming up.
  at(t) {
    t = Math.max(0, Math.min(this.total, t))
    const scene = this.sceneAt(t)
    let beat = null
    let next = scene.beats[0] || null
    for (const b of scene.beats) {
      if (t >= b.t0) {
        beat = b
        next = scene.beats[b.index + 1] || null
      }
    }
    const st = t - scene.t0
    const sd = scene.t1 - scene.t0
    const bt = beat ? t - beat.t0 : 0
    const bd = beat ? beat.t1 - beat.t0 : 0
    const speaking = beat && bt < beat.speech ? beat.who : null
    const talk = speaking ? envAt(beat, bt, this.fps) : 0
    const vo = !!speaking && isVoiceOver(speaking)
    return {
      t,
      total: this.total,
      scene,
      sceneIndex: scene.index,
      st, // seconds into the scene
      sd, // scene duration
      su: sd > 0 ? Math.min(1, st / sd) : 0,
      beat,
      beatIndex: beat ? beat.index : -1,
      next,
      bt, // seconds into the current beat
      bd, // beat duration (speech + hold)
      bu: bd > 0 ? Math.min(1, bt / bd) : 0,
      speaking, // cast id (or 'dee_vo' / 'narrator') whose line is being voiced right now, else null
      talk, // 0..1 loudness of that voice this frame (mouths: only the figure whose id === speaking)
      vo, // the voice now speaking is a voice-over (no mouth moves)
      // seconds since beat k of this scene started (negative before); handy for
      // staging an action "two lines from now"
      since: (k) => (scene.beats[k] ? t - scene.beats[k].t0 : -Infinity),
    }
  }
}
