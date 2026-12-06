// HTML/CSS overlays over the canvas, driven purely by t: test slate, title
// card, lower thirds, subtitles, ticker, BREAKING banner, graphic cards, bug,
// end card. Each overlay is built once at load; update(t) only writes
// opacity / transforms / text, so the same t always paints the same frame.
import { resolveTime, smooth, clamp, ease } from './timeline.js'

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const el = (tag, cls, html) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html != null) e.innerHTML = html
  return e
}

export const NAMES = {
  ding: { name: 'DING', role: 'Palace insider · fangding, c. 1200 BCE', glyph: '鼎' },
  yi: { name: 'YI', role: 'Wine-side correspondent · fangyi', glyph: '彝' },
  yue: { name: 'YUE', role: 'The axe · ceremonial yue', glyph: '鉞' },
}

// small inline SVG marks
const SVG = {
  // a plastron (turtle under-shell) with scorch hollows and 卜 cracks
  plastron: (seed = 3) => {
    let cracks = ''
    for (let i = 0; i < 10; i++) {
      const x = 52 + (i % 2 ? 26 : -26) + ((seed * (i + 3) * 37) % 13) - 6
      const y = 46 + Math.floor(i / 2) * 26
      const dir = i % 2 ? 1 : -1
      cracks += `<ellipse cx="${x}" cy="${y}" rx="5" ry="8" fill="#3a2414" opacity=".55"/><path d="M${x} ${y - 9} L${x} ${y + 9} M${x} ${y - 2} L${x + dir * 13} ${y - 7}" stroke="#2a170b" stroke-width="1.6" fill="none"/>`
    }
    return `<svg viewBox="0 0 104 190" class="plastron"><path d="M52 6 C80 6 96 22 98 46 C100 62 92 70 96 86 C100 104 100 128 94 146 C88 168 72 184 52 186 C32 184 16 168 10 146 C4 128 4 104 8 86 C12 70 4 62 6 46 C8 22 24 6 52 6Z" fill="#e7d6b4" stroke="#8a6a44" stroke-width="2"/><path d="M52 8 V184 M12 64 H92 M8 110 H96 M14 148 H90" stroke="#b8996c" stroke-width="1.1" fill="none"/>${cracks}</svg>`
  },
  // the show mark: a ding and a yi, a wine arc pouring between them
  mark: () =>
    `<svg viewBox="0 0 120 64" class="mark"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M10 26 H50 V48 H10 Z M14 48 V60 M46 48 V60 M18 26 V16 M42 26 V16 M14 16 H22 M38 16 H46"/><path d="M76 34 H104 V56 H76 Z M72 34 L90 20 L108 34 M90 20 V14"/><path d="M50 30 C58 14 66 12 74 22" stroke-dasharray="3 4"/></g><circle cx="30" cy="37" r="3" fill="currentColor"/><circle cx="90" cy="45" r="2.4" fill="currentColor"/></svg>`,
  jue: () =>
    `<svg viewBox="0 0 80 80" class="jue"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M14 30 C26 24 54 24 70 28 L60 34 C60 44 54 50 44 52 L36 52 C26 50 22 42 22 34 Z"/><path d="M30 52 L24 72 M40 52 V74 M50 52 L56 72 M36 26 V18 M46 26 V18"/></g></svg>`,
}

export class Overlays {
  constructor(root, { voice, direction, speakerColors, refLines }) {
    this.root = root
    root.innerHTML = ''
    const refs = refLines || (voice.lines || []).filter((l) => l.speaker && !l.sfx)
    // captions: direction.lines[i].caption (text, or false = none) and captionUntil (extend the window)
    this.lines = []
    for (const l of voice.lines || []) {
      if (!l.speaker || l.sfx || l.cut) continue
      const d = direction.lines?.[l.i] ?? direction.lines?.[String(l.i)]
      const D = d && typeof d === 'object' ? d : {}
      if (D.caption === false) continue
      if (D.caption == null && D.captionUntil == null) this.lines.push(l)
      else this.lines.push({ ...l, text: typeof D.caption === 'string' ? D.caption : l.text, end: D.captionUntil != null ? resolveTime(D.captionUntil, refs) : l.end })
    }
    this.dir = direction
    this.items = []
    this.dur = direction.duration ?? voice.duration
    const list = direction.overlays || []
    this.subOpts = { enabled: true }
    for (const o of list) {
      const from = resolveTime(o.from ?? o.t ?? 0, refs)
      const to = resolveTime(o.to ?? (o.dur != null ? from + o.dur : this.dur + 1), refs)
      const it = { ...o, from, to, fade: o.fade ?? 0.35 }
      const make = this['make_' + (o.type || '').replace(/-/g, '_')]
      if (o.type === 'subtitles') {
        Object.assign(this.subOpts, it, { enabled: o.enabled !== false })
        continue
      }
      if (!make) {
        console.warn('unknown overlay type', o.type)
        continue
      }
      it.node = make.call(this, it)
      it.node.style.opacity = 0
      root.appendChild(it.node)
      this.items.push(it)
    }
    if (direction.subtitles === false) this.subOpts.enabled = false
    else if (direction.subtitles && typeof direction.subtitles === 'object') Object.assign(this.subOpts, direction.subtitles, { enabled: direction.subtitles.enabled !== false })
    this.subs = el('div', 'ov-subs' + (this.subOpts.style === 'board' ? ' subs-board' : '') + (this.subOpts.position === 'top' ? ' subs-top' : ''))
    root.appendChild(this.subs)
    this.subRows = []
    this.colors = speakerColors
    // extra speakers (an off-screen herald …): direction.speakers.<id> = { name, color, offscreen }
    this.speakers = direction.speakers || {}
    this.castIds = new Set(Object.keys(NAMES))
  }

  // ------------------------------------------------------------ builders
  make_slate(o) {
    const n = el('div', 'ov ov-slate')
    const rows = [
      ['Clip', o.clip ?? this.dir.id ?? ''],
      ['Title', o.title ?? ''],
      ['Puppetry', o.style ?? this.dir.style?.puppetry ?? 'full'],
      ['Look', o.look ?? this.dir.style?.look ?? 'studio'],
      ['Take', o.take ?? 1],
      ['Date', o.date ?? ''],
    ].filter((r) => r[1] !== '')
    n.innerHTML = `<div class="slate-top"><span>POUR DECISIONS</span><span>ANIMATION TEST</span></div>
      <div class="slate-stripes"></div>
      <div class="slate-body"><div class="slate-num">${esc(o.clip ?? this.dir.id ?? '00')}</div>
      <table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></div>
      ${o.notes ? `<div class="slate-notes">${esc(o.notes)}</div>` : ''}
      <div class="slate-tc" data-tc></div>`
    return n
  }

  make_title(o) {
    const n = el('div', 'ov ov-title')
    n.innerHTML = `<div class="title-inner">${SVG.mark()}<div class="title-name">${esc(o.title ?? 'POUR DECISIONS')}</div>
      <div class="title-rule"></div><div class="title-sub">${esc(o.subtitle ?? 'Politics from the ancestral temple at Yin')}</div>
      ${o.episode ? `<div class="title-ep">${esc(o.episode)}</div>` : ''}</div>`
    return n
  }

  make_lower_third(o) {
    const who = NAMES[o.who] || {}
    const n = el('div', `ov ov-l3 ${o.side === 'right' ? 'right' : ''} who-${esc(o.who)}`)
    n.innerHTML = `<div class="l3-glyph">${esc(o.glyph ?? who.glyph ?? '')}</div><div class="l3-text"><div class="l3-name">${esc(o.name ?? who.name ?? o.who)}</div><div class="l3-role">${esc(o.role ?? who.role ?? '')}</div></div>`
    return n
  }

  make_ticker(o) {
    const n = el('div', 'ov ov-ticker')
    const items = (Array.isArray(o.text) ? o.text : [o.text]).map((s) => `<span>${esc(s)}</span><i>◆</i>`).join('')
    n.innerHTML = `<div class="tk-label ${o.breaking ? 'breaking' : ''}">${esc(o.label ?? (o.breaking ? 'BREAKING' : 'POUR DECISIONS'))}</div><div class="tk-track"><div class="tk-run">${items}${items}</div></div>`
    return n
  }

  make_breaking(o) {
    const n = el('div', 'ov ov-breaking')
    n.innerHTML = `<div class="bk-tag">${esc(o.label ?? 'BREAKING')}</div><div class="bk-head">${esc(o.headline ?? o.text ?? '')}</div>${o.sub ? `<div class="bk-sub">${esc(o.sub)}</div>` : ''}`
    return n
  }

  make_card(o) {
    const n = el('div', `ov ov-card ${o.layout === 'inset' ? 'inset' : 'full'} kind-${esc(o.kind || 'text')}`)
    let body = ''
    if (o.kind === 'poll') {
      const items = o.items || []
      body = `<div class="poll">${SVG.plastron(o.seed ?? 3)}<div class="poll-bars">${items
        .map((it, i) => `<div class="bar" data-i="${i}" data-v="${+it.value || 0}"><div class="bar-label">${esc(it.label)}</div><div class="bar-track"><div class="bar-fill"></div></div><div class="bar-val">0%</div></div>`)
        .join('')}</div></div>`
    } else if (o.kind === 'sponsor') {
      body = `<div class="sponsor">${SVG.jue()}<div class="sp-name">${esc(o.name ?? '')}</div><div class="sp-tag">${esc(o.tagline ?? '')}</div></div>`
    } else if (o.kind === 'quote') {
      body = `<blockquote>“${esc(o.text ?? '')}”</blockquote><div class="q-by">— ${esc(o.by ?? '')}</div>`
    } else {
      body = `<div class="card-text">${esc(o.text ?? '')}</div>`
    }
    n.innerHTML = `<div class="card-box"><div class="card-kicker">${esc(o.kicker ?? (o.kind === 'poll' ? 'Oracle-bone poll' : o.kind === 'sponsor' ? 'This episode is brought to you by' : ''))}</div>
      ${o.title ? `<div class="card-title">${esc(o.title)}</div>` : ''}${body}${o.footer ? `<div class="card-foot">${esc(o.footer)}</div>` : ''}</div>`
    return n
  }

  make_live(o) {
    // snatched-footage bug, Shang court style: a cinnabar tag, the place, a ten-day-week date
    const n = el('div', 'ov ov-live')
    n.innerHTML = `<div class="lv-tag"><span class="lv-dot"></span>${esc(o.label ?? 'LIVE')}</div><div class="lv-body"><div class="lv-place">${esc(o.place ?? 'Outside the ancestral hall, Yin')}</div><div class="lv-note">${esc(o.note ?? 'xun 5 · day 3 · hour of the ox')}</div></div>`
    return n
  }

  make_chapter(o) {
    // a chapter card in the board palette: numeral, title, a short line
    const n = el('div', `ov ov-chapter ${o.layout === 'lower' ? 'lower' : 'full'}`)
    n.innerHTML = `<div class="ch-inner">${o.number != null ? `<div class="ch-num">${esc(o.number)}</div>` : ''}<div class="ch-title">${esc(o.title ?? '')}</div><div class="ch-rule"></div>${o.sub ? `<div class="ch-sub">${esc(o.sub)}</div>` : ''}</div>`
    return n
  }

  make_end(o) {
    const n = el('div', 'ov ov-end')
    n.innerHTML = `<div class="end-inner">${SVG.mark()}<div class="end-name">${esc(o.title ?? 'POUR DECISIONS')}</div>
      <div class="end-line">${esc(o.text ?? 'New episodes every full moon. Tell your ancestors.')}</div>
      ${o.next ? `<div class="end-next"><span>Next time</span> ${esc(o.next)}</div>` : ''}
      <div class="end-credits">${(o.credits || []).map((c) => `<span>${esc(c)}</span>`).join('')}</div></div>`
    return n
  }

  make_bug(o) {
    const n = el('div', 'ov ov-bug')
    n.innerHTML = `${o.live !== false ? '<span class="live-dot"></span>' : ''}<span>${esc(o.text ?? 'POUR DECISIONS · LIVE FROM YIN')}</span>`
    return n
  }

  make_label(o) {
    // a small location tag, e.g. on each half of a split screen
    const n = el('div', `ov ov-label at-${esc(o.at || 'top-left')}`)
    n.innerHTML = `<span>${esc(o.text ?? '')}</span>`
    return n
  }

  // -------------------------------------------------------------- update
  update(t, { screenH = 720 } = {}) {
    let tickerUp = false
    for (const it of this.items) {
      const u = t - it.from
      const left = it.to - t
      const on = t >= it.from && t <= it.to
      const a = on ? Math.min(smooth(u / it.fade), smooth(left / it.fade)) : 0
      const n = it.node
      n.style.opacity = a.toFixed(4)
      n.style.visibility = a > 0 ? 'visible' : 'hidden'
      if (!(a > 0)) continue
      const kIn = ease('out', u / 0.55), kOut = ease('in', 1 - left / 0.4)
      switch (it.type) {
        case 'slate': {
          const tc = n.querySelector('[data-tc]')
          const f = Math.floor((t * 30) % 30), s = Math.floor(t)
          tc.textContent = `TC 00:00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
          break
        }
        case 'title':
          n.querySelector('.title-inner').style.transform = `translateY(${(1 - kIn) * 1.2}rem) scale(${1 + 0.04 * (1 - kIn)})`
          n.querySelector('.title-rule').style.transform = `scaleX(${ease('inOut', (u - 0.2) / 0.8)})`
          break
        case 'lower-third': {
          const k = Math.min(kIn, 1 - kOut)
          n.style.clipPath = it.side === 'right' ? `inset(0 0 0 ${(1 - k) * 100}%)` : `inset(0 ${(1 - k) * 100}% 0 0)`
          break
        }
        case 'ticker': {
          tickerUp = true
          const run = n.querySelector('.tk-run')
          const w = (it._w ||= run.scrollWidth / 2)
          const speed = (it.speed ?? 110) * (screenH / 720)
          run.style.transform = `translateX(${-((u * speed) % w).toFixed(2)}px)`
          n.style.transform = `translateY(${(1 - kIn) * 100}%)`
          const lab = n.querySelector('.tk-label')
          if (it.breaking) lab.style.filter = `brightness(${1 + 0.35 * (Math.floor(t * 2) % 2)})`
          break
        }
        case 'breaking': {
          n.style.transform = `translateX(${(1 - kIn) * -6}%)`
          n.querySelector('.bk-tag').style.filter = `brightness(${1 + 0.4 * (Math.floor(t * 2.5) % 2)})`
          break
        }
        case 'card': {
          n.querySelector('.card-box').style.transform = `translateY(${(1 - kIn) * 1.5}rem)`
          for (const b of n.querySelectorAll('.bar')) {
            const i = +b.dataset.i, v = +b.dataset.v
            const k = ease('inOut', (u - 0.4 - i * 0.18) / 0.9)
            b.querySelector('.bar-fill').style.transform = `scaleX(${((v / 100) * k).toFixed(4)})`
            b.querySelector('.bar-val').textContent = `${Math.round(v * k)}%`
          }
          break
        }
        case 'live':
          n.querySelector('.lv-dot').style.opacity = Math.floor(t * 1.6) % 2 ? '0.25' : '1'
          n.style.transform = `translateX(${((1 - kIn) * -2).toFixed(3)}rem) rotate(-0.6deg)`
          break
        case 'chapter':
          n.querySelector('.ch-inner').style.transform = `translateY(${((1 - kIn) * 0.8).toFixed(3)}rem)`
          n.querySelector('.ch-rule').style.transform = `scaleX(${ease('inOut', (u - 0.15) / 0.7).toFixed(4)})`
          break
        case 'end':
          n.querySelector('.end-inner').style.transform = `scale(${1.03 - 0.03 * kIn})`
          break
        case 'bug':
          n.querySelector('.live-dot')?.style.setProperty('opacity', String(0.45 + 0.55 * (0.5 + 0.5 * Math.cos(t * Math.PI * 1.6))))
          break
      }
    }
    this.root.classList.toggle('ticker-up', tickerUp)
    this._subtitles(t)
  }

  _subtitles(t) {
    const S = this.subOpts
    const active = []
    if (S.enabled && t >= (S.from ?? -1) && t <= (S.to ?? 1e9)) {
      for (const l of this.lines) {
        const a = l.start - 0.08, b = l.end + 0.35
        if (t < a || t > b) continue
        active.push({ l, chunk: chunkAt(l, t), alpha: Math.min(smooth((t - a) / 0.12), smooth((b - t) / 0.2)) })
      }
    }
    while (this.subRows.length < active.length) {
      const r = el('div', 'sub')
      this.subs.appendChild(r)
      this.subRows.push(r)
    }
    const two = active.length > 1
    this.subs.classList.toggle('two', two)
    this.subRows.forEach((r, i) => {
      const a = active[i]
      if (!a) {
        r.style.display = 'none'
        return
      }
      r.style.display = ''
      r.style.opacity = a.alpha.toFixed(3)
      const sp = a.l.speaker
      const extra = this.speakers[sp]
      const off = extra ? extra.offscreen !== false : !this.castIds.has(sp) // off-screen voices are always named
      const color = this.colors[sp] || extra?.color || '#d9cdf0'
      r.className = `sub who-${sp} ${two ? (sp === 'ding' ? 'side-l' : sp === 'yi' ? 'side-r' : '') : ''}${off ? ' offscreen' : ''}`
      const name = two || S.names || off ? `<b style="color:${color}">${esc((extra?.name ?? NAMES[sp]?.name ?? sp).toUpperCase())}${off && !two ? ' ·' : ''}</b> ` : ''
      const html = `${name}<span style="--c:${color}">${esc(a.chunk)}</span>`
      if (r._html !== html) r.innerHTML = r._html = html
    })
  }
}

/** split a long line into ~2-line chunks, timed by character count */
function chunkAt(l, t) {
  const text = l.text || ''
  const max = 84
  if (text.length <= max) return text
  const words = text.split(/\s+/)
  const chunks = []
  let cur = ''
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) {
      chunks.push(cur)
      cur = w
    } else cur = (cur + ' ' + w).trim()
  }
  if (cur) chunks.push(cur)
  const total = chunks.reduce((a, c) => a + c.length, 0)
  const f = clamp((t - l.start) / Math.max(0.1, l.end - l.start))
  let acc = 0
  for (const c of chunks) {
    acc += c.length / total
    if (f <= acc) return c
  }
  return chunks[chunks.length - 1]
}
