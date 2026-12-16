// The 2-D layer over the film, in the Paper Section identity (DESIGN §1
// "Overlay cards"): pinned cream index cards, the chapter label, the printed
// caption slip, and the full-frame title plate. DOM rather than WebGL so text
// is crisp; the capture screenshots the page, so it is burned in.
//
// Everything here is a pure function of state.t: the whole card schedule is
// worked out once from the timeline (when each card pins, what it types and
// when, which token the pink circle strokes and when, how long it holds), and
// each frame just draws the schedule at t. Scrubbing backward gives the same
// picture.
//
// A beat's card: { kind: 'terminal'|'diagram'|'title', title, lines: [...] },
// or "keep" to carry the previous beat's card on. Stage/shot text drives the
// extras:
//   pink circle strokes '<token>'            (also: "pink circle on '<a>', the <word> line and '<b>'")
//   a pink hand-lettered note: '<text>'      (written under the card)
//   pins card N beside the first             (the earlier card stays pinned beside it)
//   snaps into register / registration snap / registration wipe   (the post pass's pink plate)
//
// API for the director: overlay.pinTo(p) — pin the newest card near p this
// frame (p: THREE.Vector3 in the world, projected with the film camera, or
// { x, y } in frame fractions 0..1). Cleared after every update; without it the
// card pins at the top right of the frame.
//
// A terminal card may carry outAt: { <line index>: <seconds from the beat's
// start> } — that line (and everything after it) waits until then, so a
// process's output prints when the process in the world produces it. A
// diagram's rows take outAt the same way (each row draws on at its time).
// A beat may carry circleAt: when its pink circle strokes (default 0.35 s in).
// Both take seconds from the beat's start, or a mark on the voiced clauses
// (timed.json segs) that a re-voice keeps in sync: '@2' (clause 2 starts),
// '@2.end' (it ends), '@2+0.3', '@1.end-0.2'.

import { isVoiceOver, clauses } from './timeline.js'

const TYPE_CPS = 40 // typing speed for "$ command" lines
const OUT_DELAY = 0.22 // after a command, before its output prints
const OUT_STEP = 0.07 // between output lines
const FIRST = 0.35 // from the pin to the first character
const DIAG_STEP = 0.42 // diagram rows draw on one after another
const DIAG_DRAW = 0.55 // ...each taking this long
const PIN_IN = 0.24
const CARD_OUT = 0.3
const CUT_OUT = 0.18 // a card still up at a scene cut clears this fast after it
// the chapter strap names the scene's district, unless the scene says where it
// is itself (scene.place) or opens somewhere its district isn't
const PLACE = { cold_open: 'Kernel City' }
const HOLD_AFTER = 1.5 // a card holds at least this long after its line ends
const STROKE = 0.55 // the pink circle's stroke
const TITLE_WIPE = 0.55
const TITLE_OUT = 0.45
const CHAPTER_IN = 0.45
const CHAPTER_HOLD = 3.2
const CHAPTER_OUT = 0.6

// card metrics, in film units (1/1000 of the frame width)
const FONT = 14.5
const CHW = FONT * 0.6 // monospace advance
const LINE = FONT * 1.5
const PADX = 22
const HEAD = 34
const PADY = 16

const INK = { navy: '#1F2A44', pink: '#FF4F7B', teal: '#0E9C9A', mustard: '#E7B03A', navyLight: '#5B6684', paper: '#F2E8D5' }
// a voice-over speaker: dee_vo (or any '<id>_vo', or a cast entry named '... (V.O.)')
const isVO = (who, cast) => (who !== 'narrator' && isVoiceOver(who)) || /_vo$/.test(who) || /\(V\.?O\.?\)/i.test(cast?.[who]?.name || '')
// whose inner voice: 'Dee (V.O.)' -> 'Dee'; else the on-screen character's first name
const voName = (who, cast) => {
  const own = (cast?.[who]?.name || '').replace(/\s*\(V\.?O\.?\)\s*/i, '').trim()
  const base = (cast?.[who.replace(/_vo$/, '')]?.name || who.replace(/_vo$/, '')).split(/\s+/)[0]
  return own || base
}
const SPEAKER = { dee: INK.navy, dee_vo: INK.navy, tracy: INK.mustard, pip: INK.teal, odette: INK.navyLight, gabby: INK.pink, rota: INK.mustard, sudo: INK.navy }

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3))
const easeIO = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
const strHash = (str) => {
  let h = 7
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100003
  return h
}
const f3 = (x) => Math.round(x * 1000) / 1000

// a time in beat b, in seconds from its start: a number, or a clause mark
// ('@2', '@2.end', '@2+0.3'); without voiced clause times (estimated timing),
// the clause's share of the line
function beatSec(b, v) {
  if (typeof v === 'number') return v
  const m = /^@(\d+)(\.end)?\s*([+-]\s*\d*\.?\d+)?$/.exec(String(v).trim())
  if (!m) return Number(v) || 0
  const i = Number(m[1])
  const end = m[2] ? 1 : 0
  const dx = m[3] ? Number(m[3].replace(/\s+/g, '')) : 0
  const sg = b.segs
  if (sg && sg[i]) return sg[i][end] + dx
  const n = Math.max(1, clauses(b.say || b.line).length)
  return (b.speech * Math.min(n, i + end)) / n + dx
}

// ------------------------------------------------------------------ parsing the stage text
const stageOf = (b) => `${b.stage || ''} ${b.shot || ''}`

// tokens the pink circle strokes in this beat, in order: { tok } or { line: word }
function circleSpecs(b) {
  const out = []
  const seen = new Set()
  const clause = /pink circle[^;]*?(?:\.(?=\s|$)|;|$)/gi
  for (const m of stageOf(b).matchAll(clause)) {
    for (const t of m[0].matchAll(/'([^']+)'|the ([\w-]+) line/g)) {
      const key = t[1] != null ? `t:${t[1]}` : `l:${t[2]}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(t[1] != null ? { tok: t[1] } : { line: t[2] })
    }
  }
  return out
}

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// where a token sits in a card: { line, c0, c1 } (char columns), searching from
// line `from`, output lines before commands, a free-standing match before a
// substring
function findToken(lines, spec, from = 0) {
  const order = []
  for (let pass = 0; pass < 2; pass++)
    for (let i = from; i < lines.length; i++) if (lines[i].startsWith('$') === (pass === 1)) order.push(i)
  for (let i = 0; i < from; i++) order.push(i)
  if (spec.line) {
    for (const i of order) {
      if (lines[i].includes(spec.line)) {
        const s = lines[i]
        return { line: i, c0: s.length - s.trimStart().length, c1: s.trimEnd().length }
      }
    }
    return null
  }
  const free = new RegExp(`(^|[^\\w.:/-])(${reEsc(spec.tok)})(?![\\w.:/-])`)
  for (const i of order) {
    const m = lines[i].match(free)
    if (m) {
      const c0 = m.index + m[1].length
      return { line: i, c0, c1: c0 + spec.tok.length }
    }
  }
  for (const i of order) {
    const k = lines[i].lastIndexOf(spec.tok)
    if (k >= 0) return { line: i, c0: k, c1: k + spec.tok.length }
  }
  return null
}

// ------------------------------------------------------------------ the hand-drawn circle
// An ellipse that goes round a little more than once, wobbling, drawn in a
// W x H box (hundredths of an em) laid over the token, so the pen is even.
function circlePath(seed, W, H) {
  const a0 = -2.2 + hash(seed) * 0.8
  const turns = 1.1 + hash(seed + 1) * 0.08
  const s1 = hash(seed + 2) * 6.28
  const s2 = hash(seed + 3) * 6.28
  const N = 44
  let d = ''
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const a = a0 + u * turns * Math.PI * 2
    const r = 1 + 0.05 * Math.sin(2 * a + s1) + 0.035 * Math.sin(3 * a + s2) - 0.09 * u + 0.04
    const x = W / 2 + Math.cos(a) * (W / 2 - 12) * r
    const y = H / 2 + Math.sin(a) * (H / 2 - 12) * r * (1 + 0.04 * Math.sin(a * 1.3 + s2))
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}

// ------------------------------------------------------------------ the overlay
export class Overlay {
  constructor(script, timeline, { camera = null } = {}) {
    this.script = script
    this.tl = timeline
    this.camera = camera
    this.pin = null
    this.cap = document.getElementById('caption')
    this.chapter = document.getElementById('chapter')
    this.cards = document.getElementById('cards')
    this.key = {}
    this.districts = {}
    for (const d of script.districts || []) this.districts[d.id] = d

    // caption: a printed slip with the speaker's tab
    this.cap.innerHTML = '<div class="slip"><span class="who"></span><span class="line"></span></div>'
    this.capSlip = this.cap.querySelector('.slip')
    this.capWho = this.cap.querySelector('.who')
    this.capLine = this.cap.querySelector('.line')

    // chapter: a drawing-sheet title block
    this.chapter.innerHTML = '<div class="lbl"><span class="n"></span><span class="tx"><span class="t"></span><span class="sub"></span></span></div>'
    this.chapLbl = this.chapter.querySelector('.lbl')

    this.dom = new Map() // entry id -> element
    this.schedule()
  }

  // the director may pin this frame's newest card near a point
  pinTo(p) {
    this.pin = p || null
  }

  // ---------------------------------------------------------------- the schedule
  schedule() {
    const entries = []
    const events = []
    for (const sc of this.tl.scenes) {
      const mine = [] // this scene's entries, in order
      let cur = null
      let registerFrom = Infinity
      sc.beats.forEach((b, i) => {
        if (/snaps? into register/i.test(stageOf(b))) registerFrom = Math.min(registerFrom, i)
      })
      for (const b of sc.beats) {
        if (b.card && b.card !== 'keep') {
          cur = this.makeEntry(sc, b)
          mine.push(cur)
          entries.push(cur)
          if (/beside the first/i.test(stageOf(b)) && mine.length > 1) cur.beside = mine[mine.length - 2]
        } else if (b.card === 'keep' && cur) {
          cur.last = b
        } else if (!b.card) {
          // a beat without a card: the last one stays only if the beat refers to it
        }
        // the pink circle: on this beat's card, or one already pinned in the scene
        const specs = circleSpecs(b)
        const target = b.card && b.card !== 'keep' ? cur : mine[mine.length - 1]
        if (specs.length && target && target.kind !== 'title') {
          let from = 0
          let at = b.t0 + (b.circleAt != null ? beatSec(b, b.circleAt) : 0.35)
          const lines = target.card.lines || []
          for (const spec of specs) {
            const where = findToken(lines, spec, from)
            if (!where) {
              console.warn(`pink circle: '${spec.tok || spec.line}' not on card ${target.id}`)
              continue
            }
            from = where.line
            const shown = target.t0 + target.charAt(where.line, where.c1) + 0.25
            at = Math.max(at, shown)
            target.circles.push({ ...where, at, seed: strHash(`${target.id}:${where.line}:${where.c0}`), beat: b })
            at += STROKE + 0.15
          }
          target.refs.push(b)
          if (b.index >= registerFrom && b !== target.beat) {
            const first = target.circles.find((c) => c.beat === b)
            const snapAt = (first ? first.at : b.t0 + 0.4) + STROKE
            events.push({ kind: 'snap', at: snapAt, until: Math.max(b.t1, snapAt + 1.2) })
          }
        }
        if (/registration snap/i.test(stageOf(b)) && !(b.index >= registerFrom)) {
          const at = b.t0 + Math.min(0.9, b.speech * 0.5)
          events.push({ kind: 'snap', at, until: at + 0.7 })
        }
      }
      // how long each card holds
      const sceneEnd = sc.t1
      for (const e of mine) {
        if (e.kind === 'title') {
          const lastScene = sc.index === this.tl.scenes.length - 1
          e.end = lastScene ? this.tl.total + 1 : sceneEnd + 0.35
          events.push({ kind: 'wipe', at: e.t0, dur: TITLE_WIPE, until: e.end - TITLE_OUT, dir: 1 })
          continue
        }
        let end = Math.max(e.last.t1, e.last.t0 + e.last.speech + HOLD_AFTER, e.t0 + e.planEnd + HOLD_AFTER)
        for (const r of e.refs) end = Math.max(end, r.t1, r.t0 + r.speech + HOLD_AFTER)
        for (const c of e.circles) end = Math.max(end, c.at + STROKE + HOLD_AFTER)
        // a card never holds across a cut: one still up at the scene's end
        // clears in a quick fade that starts on the cut
        if (end > sceneEnd) {
          e.end = sceneEnd + CUT_OUT
          e.out = CUT_OUT
        } else e.end = end
      }
      for (const e of mine) {
        if (e.beside && e.end > e.beside.end) {
          e.beside.end = e.end
          e.beside.out = e.out
        }
      }
    }
    this.entries = entries
    this.regEvents = events.sort((a, b) => a.at - b.at)
    // a scene that opens under the previous scene's title plate prints its
    // chapter label once the plate has gone
    this.chapDelay = this.tl.scenes.map((sc) => {
      let d = 0
      for (const e of entries) if (e.kind === 'title' && e.t0 < sc.t0 && e.end > sc.t0) d = Math.max(d, e.end - sc.t0)
      return d
    })
  }

  makeEntry(sc, b) {
    const card = b.card
    const kind = card.kind || 'terminal'
    const lines = card.lines || []
    const e = { id: `${sc.id}:${b.index}`, sc, beat: b, last: b, card, kind, circles: [], refs: [], beside: null }
    e.tilt = (hash(strHash(e.id)) - 0.5) * 3 // degrees
    if (kind === 'title') {
      // a full-frame plate wiped on in register. With a hold after the line it
      // waits for the line to finish; otherwise it comes in on the line's tail.
      e.t0 = (b.hold || 0) >= 1.5 ? b.t0 + b.speech + 0.2 : b.t0 + b.speech * 0.45
      e.plan = []
      e.planEnd = 0
      e.charAt = () => 0
      return e
    }
    e.t0 = b.t0 + 0.1
    // typing plan: when each line starts, in seconds from the pin
    let cps = TYPE_CPS
    const typed = lines.filter((l) => l.startsWith('$')).reduce((n, l) => n + Math.max(0, l.length - 2), 0)
    const room = Math.max(1, b.speech - 0.6 - lines.length * OUT_STEP)
    if (typed / cps > room) cps = Math.min(90, Math.max(TYPE_CPS, typed / room)) // a long card types a little faster
    const plan = []
    let at = FIRST
    lines.forEach((text, i) => {
      // a line that is a process's output waits for the process: outAt[i] is
      // seconds from the beat's start (the pin is at b.t0 + 0.1)
      const w = card.outAt?.[i]
      if (w != null) at = Math.max(at, beatSec(b, w) - 0.1)
      if (text.startsWith('$')) {
        const n = Math.max(0, text.length - 2)
        plan.push({ text, cmd: true, at, dur: n / cps, cps })
        at += n / cps + OUT_DELAY
      } else if (kind === 'diagram') {
        plan.push({ text, at, dur: DIAG_DRAW })
        at += DIAG_STEP
      } else {
        plan.push({ text, at, dur: 0 })
        at += OUT_STEP
      }
    })
    e.plan = plan
    e.planEnd = plan.length ? plan[plan.length - 1].at + plan[plan.length - 1].dur : 0
    // seconds from the pin until column c of line i is on the card
    e.charAt = (i, c) => {
      const p = plan[i]
      if (!p) return 0
      if (p.cmd) return p.at + Math.max(0, c - 2) / p.cps
      return p.at + p.dur * clamp01(c / Math.max(1, p.text.length))
    }
    // the hand-lettered note under the card
    const note = stageOf(b).match(/hand-lettered note:\s*'([^']+)'/i)
    if (note) e.note = { text: note[1], at: e.planEnd + 0.5 }
    // size, in film units
    const maxCh = Math.max(...lines.map((l) => l.length), 12)
    const titleW = (card.title || '').length * (kind === 'diagram' ? 9.4 : 8.1) + 48 // room for the pin
    const gigRows = kind === 'diagram' ? lines.filter((l) => /\.{3,}\s+\S*\d+(?:\.\d+)?G\b/.test(l)).length : 0
    e.bars = gigRows >= 2
    e.w = Math.ceil(Math.max(maxCh * CHW + (e.bars ? 175 : 0), titleW) + PADX * 2)
    e.rowH = kind === 'diagram' ? 1.75 : 1.5 // em
    e.h = HEAD + PADY * 2 + lines.length * FONT * e.rowH + (e.note ? 30 : 0)
    return e
  }

  // the pink plate's events, for the post pass (see post.js registrationAt)
  get registration() {
    return this.regEvents
  }

  // ---------------------------------------------------------------- per frame
  update(s) {
    this.caption(s)
    const live = this.entries.filter((e) => s.t >= e.t0 && s.t < e.end)
    this.titleUp = live.some((e) => e.kind === 'title')
    this.chapterCard(s)
    this.drawCards(s, live)
    this.pin = null
  }

  caption(s) {
    const b = s.beat
    // a line stays up through its hold, so it can be read
    const show = b && s.bt < b.t1 - b.t0 - 0.05 ? b : null
    // a long line pages at its pause marks (timeline.js captionPages): the
    // page whose first clause has been reached; the marks are never shown
    const pages = show && show.pages && show.pages.length ? show.pages : null
    let page = 0
    if (pages) while (page + 1 < pages.length && s.bt >= pages[page + 1].at) page++
    const key = show ? `${s.scene.id}:${b.index}:${page}` : ''
    if (key !== this.key.cap) {
      this.key.cap = key
      if (show) {
        // Three kinds of line: a character on screen (her name on the tab,
        // the line in the slip); Dee's voice-over, her inner voice (the tab
        // "DEE" with a small V.O., the line typed in italics on a night slip);
        // and the retired narrator, if a script still has one (no tab).
        const narr = show.who === 'narrator'
        const vo = !narr && isVO(show.who, this.script.cast)
        const col = SPEAKER[show.who] || INK.navy
        this.capWho.style.background = vo ? '' : col
        this.capWho.style.color = vo ? '' : col === INK.mustard ? INK.navy : INK.paper
        if (vo) this.capWho.innerHTML = `${esc(voName(show.who, this.script.cast))}<small>V.O.</small>`
        else this.capWho.textContent = narr ? '' : this.script.cast?.[show.who]?.name || show.who
        this.capLine.textContent = pages ? pages[page].text : show.text ?? show.line
        this.cap.classList.toggle('narr', narr)
        this.cap.classList.toggle('vo', vo)
      }
      this.cap.classList.toggle('on', !!show)
    }
  }

  chapterCard(s) {
    const sc = s.scene
    if (sc.id !== this.key.chap) {
      this.key.chap = sc.id
      this.chapter.querySelector('.n').textContent = String(sc.chapter ?? sc.index + 1).padStart(2, '0')
      this.chapter.querySelector('.t').textContent = sc.title || ''
      this.chapter.querySelector('.sub').textContent = this.subline(sc)
    }
    const st = s.st - (this.chapDelay[sc.index] || 0)
    const a = st < 0 ? 0 : st < CHAPTER_IN ? st / CHAPTER_IN : st < CHAPTER_IN + CHAPTER_HOLD ? 1 : Math.max(0, 1 - (st - CHAPTER_IN - CHAPTER_HOLD) / CHAPTER_OUT)
    const hidden = a <= 0 || sc.noChapter || this.titleUp
    this.chapter.hidden = hidden
    if (hidden) return
    // printed on: the label wipes in left to right, its pink plate out of
    // register, then snaps in
    const wipe = ease(st / CHAPTER_IN)
    const reg = 1 - ease((st - CHAPTER_IN * 0.7) / 0.12)
    this.chapLbl.style.clipPath = `inset(-20% ${f3((1 - wipe) * 100)}% -20% -5%)`
    this.chapter.style.opacity = st < CHAPTER_IN ? 1 : f3(a)
    this.chapter.style.setProperty('--reg', f3(reg))
  }

  // "DAEMON ROW · 00:00" — the district (or the scene's place) and the hour from the scene's light
  subline(sc) {
    const d = this.districts[sc.district]
    const name = sc.place || PLACE[sc.id] || (d ? d.name : '')
    const light = sc.light || ''
    const hhmm = light.match(/\b\d\d:\d\d\b/)
    let when = hhmm ? hhmm[0] : /^night/.test(light) ? '00:00' : /kernel|lamplight/.test(light) ? 'the lamplit hour' : ''
    return [name, when].filter(Boolean).join('  ·  ')
  }

  // ---------------------------------------------------------------- cards
  drawCards(s, live) {
    const ids = new Set(live.map((e) => e.id))
    for (const [id, el] of this.dom) {
      if (!ids.has(id)) {
        el.remove()
        this.dom.delete(id)
      }
    }
    const cards = live.filter((e) => e.kind !== 'title').sort((a, b) => a.t0 - b.t0)
    const n = cards.length
    const main = this.mainSlot(cards[n - 1])
    // the aside column: older cards stack down the other side, newest on top
    const asideY = []
    let ay = 74
    for (let i = n - 2; i >= 0; i--) {
      asideY[i] = ay
      ay += cards[i].h * 0.8 + 14
    }
    cards.forEach((e, i) => {
      const el = this.elFor(e, i)
      const older = n - 1 - i // 0 = newest
      // newest in the main slot; older ones slide aside as newer ones pin
      let x = main.x
      let y = main.y
      let sc = 1
      let rot = e.tilt
      if (main.e !== e) {
        const prev = { x: 1000 - 34 - e.w, y: 56 }
        const aside = { x: 26 + (older - 1) * 10, y: asideY[i] }
        const newer = cards[i + 1]
        const u = easeIO((s.t - newer.t0) / 0.45)
        // aside on the left, unless the newest is pinned there
        if (main.x < 500 - e.w * 0.4) aside.x = 1000 - 26 - e.w * 0.8 - (older - 1) * 10
        x = prev.x + (aside.x - prev.x) * u
        y = prev.y + (aside.y - prev.y) * u
        sc = 1 - 0.2 * u
        rot = e.tilt - (2.5 + older * 1.2) * u
      }
      this.cardFrame(el, e, s.t, x, y, sc, rot)
      this.cardBody(el, e, s.t - e.t0)
    })
    for (const e of live) if (e.kind === 'title') this.titlePlate(this.elFor(e, 50), e, s.t)
  }

  mainSlot(e) {
    if (!e) return { x: 0, y: 0, e: null }
    let x = 1000 - 34 - e.w
    let y = 56
    const p = this.pin
    if (p) {
      let fx = null
      let fy = null
      if (p.isVector3 && this.camera) {
        const v = p.clone().project(this.camera)
        if (v.z < 1) {
          fx = (v.x + 1) / 2
          fy = (1 - v.y) / 2
        }
      } else if (p.x != null && !p.isVector3) {
        fx = p.x
        fy = p.y
      }
      if (fx != null) {
        x = Math.max(20, Math.min(1000 - 20 - e.w, fx * 1000 - e.w / 2))
        y = Math.max(40, Math.min(562 - 120 - e.h, fy * 562.5 + 10))
      }
    }
    return { x, y, e }
  }

  elFor(e, z) {
    let el = this.dom.get(e.id)
    if (!el) {
      el = document.createElement('div')
      if (e.kind === 'title') {
        el.className = 'plate'
        const lines = e.card.lines || []
        const next = /^next:\s*/i.test(lines[0] || '')
        const sub = next ? 'Next episode' : lines.length > 1 ? lines[0] : ''
        const main = next ? lines[0].replace(/^next:\s*/i, '') : lines[lines.length - 1] || ''
        el.innerHTML = `<div class="pk"></div><div class="sheet"><div class="rule"></div>
          <div class="tp"><div class="ttl" data-t="${esc(e.card.title || '')}">${esc(e.card.title || '')}</div>
          <div class="ground"></div>
          <div class="ep">${esc(sub)}</div><div class="nm">${esc(main)}</div></div>
          <div class="block"><b>SHEET ${esc(String(e.sc.index + 1).padStart(2, '0'))}</b><span>SECTION A–A</span><span>KERNEL CITY · EP. ${esc(this.script.episode ?? 1)}</span></div></div>`
      } else {
        el.className = `card ${e.kind}`
        el.style.width = `calc(var(--u) * ${e.w})`
        // the card is its full size from the moment it pins; text types onto it
        el.innerHTML = `<i class="pin"></i>${e.card.title ? `<div class="ct">${esc(e.card.title)}</div>` : '<div class="ct"></div>'}<div class="cb"></div>${e.note ? `<div class="note">${esc(e.note.text)}</div>` : ''}`
        el._body = el.querySelector('.cb')
        el._body.style.minHeight = `calc(var(--u) * 30 + ${(e.card.lines || []).length * e.rowH}em)`
        el._note = el.querySelector('.note')
        el._pin = el.querySelector('.pin')
      }
      this.cards.appendChild(el)
      this.dom.set(e.id, el)
    }
    el.style.zIndex = z
    return el
  }

  cardFrame(el, e, t, x, y, sc, rot) {
    const local = t - e.t0
    const a = ease(local / PIN_IN)
    const out = clamp01((e.end - t) / (e.out || CARD_OUT))
    const lift = 1 - ease(out)
    const ty = y - (1 - a) * 18 - lift * 12
    const s2 = sc * (1.05 - 0.05 * a)
    const r = rot + (1 - a) * 2.5
    el.style.transform = `translate(calc(var(--u) * ${f3(x)}), calc(var(--u) * ${f3(ty)})) rotate(${f3(r)}deg) scale(${f3(s2)})`
    el.style.opacity = f3(Math.min(a * 1.4, 1) * out)
    // the pushpin goes in just after the card lands
    const p = ease((local - 0.12) / 0.16)
    el._pin.style.transform = `translate(-50%, 0) scale(${f3(1.7 - 0.7 * p)})`
    el._pin.style.opacity = f3(p)
  }

  cardBody(el, e, local) {
    const html = e.kind === 'diagram' ? this.diagramHTML(e, local) : this.terminalHTML(e, local)
    if (html !== el._html) {
      el._html = html
      el._body.innerHTML = html
    }
    if (el._note) {
      const u = clamp01((local - e.note.at) / 0.8)
      el._note.style.clipPath = `inset(-30% ${f3((1 - u) * 100)}% -30% -5%)`
      el._note.style.visibility = u > 0 ? 'visible' : 'hidden'
    }
  }

  // the pink circles on line i, as absolutely placed SVGs in char columns
  circlesHTML(e, i, local) {
    let h = ''
    for (const c of e.circles) {
      if (c.line !== i) continue
      const u = ease(((e.t0 + local) - c.at) / STROKE)
      if (u <= 0) continue
      const w = c.c1 - c.c0
      const padX = 0.55 + Math.min(0.6, 1.2 / Math.max(1, w))
      if (!c.d) {
        c.W = Math.round((w + padX * 2) * 60) // 1ch = 0.6em in the typewriter face
        c.d = circlePath(c.seed, c.W, 192)
      }
      h += `<svg class="circ" viewBox="0 0 ${c.W} 192" preserveAspectRatio="none" style="left:calc(${f3(c.c0 - padX)}ch);width:calc(${f3(w + padX * 2)}ch)"><path pathLength="1" d="${c.d}" style="stroke-dashoffset:${f3(1 - u)}"/></svg>`
    }
    return h
  }

  terminalHTML(e, local) {
    let html = ''
    const plan = e.plan
    const lastShown = (() => {
      let k = -1
      for (let i = 0; i < plan.length; i++) if (local >= plan[i].at) k = i
      return k
    })()
    for (let i = 0; i <= lastShown; i++) {
      const p = plan[i]
      let inner
      let cursor = ''
      if (p.cmd) {
        const rest = p.text.slice(2)
        const n = Math.min(rest.length, Math.floor((local - p.at) * p.cps))
        inner = `<span class="ps">$</span>${p.text.length > 1 ? ' ' : ''}${esc(rest.slice(0, n))}`
        const typing = n < rest.length
        const waiting = !typing && i === lastShown
        if (typing) cursor = '<b class="cur"></b>'
        else if (waiting) {
          // idle at the prompt: the block cursor blinks
          const since = local - (p.at + p.dur)
          if (Math.floor(since * 2) % 2 === 0) cursor = '<b class="cur"></b>'
        }
        html += `<div class="l cmd">${inner}${cursor}${this.circlesHTML(e, i, local)}</div>`
      } else {
        html += `<div class="l out">${esc(p.text) || '&nbsp;'}${this.circlesHTML(e, i, local)}</div>`
      }
    }
    return html
  }

  // diagram rows: "label ...... value" becomes a label, a drawn leader and a
  // value (pink when it is the problem, a rubber stamp when it is an error
  // number, a mustard tick for yes); rows of gigabytes get bars.
  diagramHTML(e, local) {
    if (!e.rows) e.rows = this.diagramRows(e)
    let html = ''
    const R = e.rows
    for (let i = 0; i < R.length; i++) {
      const r = R[i]
      const p = e.plan[i]
      if (local < p.at) break
      const u = clamp01((local - p.at) / p.dur)
      if (p.cmd) {
        const rest = p.text.slice(2)
        const n = Math.min(rest.length, Math.floor((local - p.at) * p.cps))
        const typed = rest.slice(0, n)
        const k = typed.indexOf('#')
        const body = k >= 0 ? `${esc(typed.slice(0, k))}<span class="cm">${esc(typed.slice(k))}</span>` : esc(typed)
        html += `<div class="l cmd"><span class="ps">$</span> ${body}${n < rest.length ? '<b class="cur"></b>' : ''}</div>`
        continue
      }
      if (r.lead) {
        const u1 = ease(u * 1.7)
        const u2 = ease((u - 0.3) * 2.2)
        const u3 = ease((u - 0.7) * 3.3)
        const val = r.stamp
          ? `<span class="val stamp" style="opacity:${f3(u3)};transform:rotate(-4deg) scale(${f3(1.5 - 0.5 * u3)})">${esc(r.value)}</span>`
          : `<span class="val ${r.cls}" style="opacity:${f3(u3)}">${r.mark || ''}${esc(r.value)}</span>`
        const bar = r.bar
          ? `<span class="bar ${r.cls}"><i style="left:${f3(r.bar.from * 100)}%;width:${f3(r.bar.w * 100 * ease((u - 0.5) * 2))}%"></i></span>`
          : ''
        html += `<div class="l row" style="--lab:${r.labW}ch;--val:${r.valW}ch"><span class="lab" style="clip-path:inset(-20% ${f3((1 - u1) * 100)}% -20% 0)">${esc(r.label)}</span><span class="dots"><i style="transform:scaleX(${f3(u2)})"></i></span>${val}${bar}</div>`
      } else {
        html += `<div class="l ${r.cls}" style="clip-path:inset(-30% ${f3((1 - ease(u)) * 100)}% -30% 0)">${r.html}</div>`
      }
    }
    return html
  }

  diagramRows(e) {
    const lines = e.card.lines || []
    const rows = lines.map((text) => {
      const m = text.match(/^(.*?\S)\s+\.{3,}\s+(.*)$/)
      if (!m) {
        const bad = /ENOSPC|No space/i.test(text)
        // inline pink: crossed-out links, counts dropping to zero
        const html = esc(text).replace(/(-X-&gt;|\d+ -&gt; 0\b|links 1 -&gt; 0)/g, '<span class="pk">$1</span>')
        return { lead: false, html, cls: bad ? 'bad' : '' }
      }
      const value = m[2]
      const r = { lead: true, label: m[1], value, cls: '' }
      if (/^-\d/.test(value) || /errno/i.test(value)) r.stamp = true
      else if (/^yes\b/i.test(value)) {
        r.cls = 'ok'
        r.mark = '<b class="tick">✓</b>'
      } else if (/^NO\b/.test(value)) {
        r.cls = 'bad'
        r.mark = '<b class="cross">✗</b>'
      } else if (/\?\s*$/.test(value)) r.cls = 'bad'
      const g = value.match(/(\d+(?:\.\d+)?)G\b/)
      if (g) r.gig = Number(g[1])
      return r
    })
    const leads = rows.filter((r) => r.lead)
    const labW = Math.max(0, ...leads.map((r) => r.label.length)) + 1
    const valW = Math.max(0, ...leads.map((r) => r.value.length + (r.mark ? 2 : 0))) + 1
    for (const r of leads) {
      r.labW = labW
      r.valW = valW
    }
    // bars when two or more rows are sizes; the problem row hangs off the end
    // of the others, as the gap between them
    const gigs = rows.filter((r) => r.gig != null)
    if (gigs.length >= 2) {
      const max = Math.max(...gigs.map((r) => r.gig))
      for (const r of gigs) {
        const w = r.gig / max
        r.bar = r.cls === 'bad' ? { from: 1 - w, w } : { from: 0, w }
      }
    }
    return rows
  }

  // ---------------------------------------------------------------- the title plate
  titlePlate(el, e, t) {
    const u = (t - e.t0) / TITLE_WIPE
    const v = (e.end - t) / TITLE_OUT
    const pk = el.querySelector('.pk')
    const sheet = el.querySelector('.sheet')
    if (v < 1) {
      // out: the sheet slides off to the right, pink plate trailing
      const o = 1 - easeIO(v)
      const o2 = 1 - easeIO(v + 0.12)
      sheet.style.clipPath = `inset(0 0 0 ${f3(o * 100)}%)`
      pk.style.clipPath = `inset(0 0 0 ${f3(o2 * 100)}%)`
      pk.style.opacity = 1
    } else {
      // in: the pink plate leads the paper across, then the paper covers it
      const a = easeIO(u)
      const a2 = easeIO(u + 0.1)
      sheet.style.clipPath = `inset(0 ${f3((1 - a) * 100)}% 0 0)`
      pk.style.clipPath = `inset(0 ${f3((1 - a2) * 100)}% 0 0)`
      pk.style.opacity = u < 1.1 ? 1 : 0
    }
    // the title's pink plate slides into register just after the wipe lands
    const reg = 1 - ease((u - 0.8) / 0.5)
    sheet.style.setProperty('--reg', f3(reg))
  }
}
