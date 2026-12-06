(() => {
  'use strict'
  const D = JSON.parse(document.getElementById('data').textContent)
  const app = document.getElementById('app')
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s))
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const fmt = (v, d = 1) => (v == null ? '—' : (+v).toFixed(d))
  const ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.2v11.6L13.6 8z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2h3.2v12H3.5zM9.3 2h3.2v12H9.3z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h2v12H3zM14 2.2v11.6L5.5 8z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2h2v12h-2zM2 2.2v11.6L10.5 8z" fill="currentColor"/></svg>',
  }
  const SHORT_BADGE = { 'non-commercial': 'non-comm.', 'retired upstream': 'retired', watermarked: 'watermark', 'Llama licence terms': 'Llama lic.',
    'American voices only': 'US voices', 'unofficial 8-bit build': 'unofficial', 'current show voice': 'show voice', 'processor, not a voice': 'processor' }
  function verdictCtl(v, size) {
    const sc = verdict(v).score || 0
    return `<span class="vr vr-${size}" data-vkey="${esc(v.key)}" role="group" aria-label="your verdict on ${esc(vlabel(v))}">${[1, 2, 3, 4, 5].map((n) => `<button data-act="vrate" data-n="${n}" class="${sc === n ? 'on' : sc > n ? 'lit' : ''}" title="${sc === n ? `verdict ${n} — click again to clear` : `verdict ${n} for this voice`}" tabindex="-1">${n}</button>`).join('')}</span>`
  }
  const LOWN = 4 // aggregates over fewer takes than this are greyed

  // ------------------------------------------------------------ storage (same key/shape as the first page)
  const LS = 'pour-decisions-voice-bakeoff:'
  const load = (k, d) => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d } catch (e) { return d } }
  const save = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)) } catch (e) { /* private mode */ } }
  const R = Object.assign({ takes: {}, notes: {}, voices: {} }, load('ratings', {}))
  if (!R.voices || typeof R.voices !== 'object') R.voices = {}  // whole-voice verdicts, keyed by the stable voice key
  const U = Object.assign({ char: 'ding', voice: {}, sort: { k: 'intel', dir: -1 }, off: {}, picks: false, cmp: {}, rated: {} }, load('ui2', {}))
  if (!U.rated || typeof U.rated !== 'object') U.rated = {}
  if (typeof U.accent !== 'boolean') U.accent = true      // show the Mandarin-accent group
  if (!U.zhm || typeof U.zhm !== 'object') U.zhm = {}     // per character: accent methods filtered out
  if (!U.cmp || typeof U.cmp !== 'object') U.cmp = {}
  const saveR = () => save('ratings', R)
  const saveU = () => save('ui2', U)

  // ------------------------------------------------------------ indexes
  const T = D.takes
  const MODEL = new Map(D.models.map((m) => [m.id, m]))
  const LINE = new Map(D.lines.map((l) => [l.id, l]))
  const VOICE = new Map(D.voices.map((v) => [v.id, v]))
  const VKEY = new Map(D.voices.map((v) => [v.key, v]))
  const HIDDEN = new Map((D.hidden || []).map((h) => [h.k, h]))
  const verdict = (v) => (v && R.voices[v.key]) || {}
  const anyVerdict = (c) => D.voices.some((v) => v.char === c && verdict(v).score)
  const rating = (k) => R.takes[k] || {}
  const anyRatings = () => Object.values(R.takes).some((r) => r.score)
  const myMean = (v) => { const s = v.takes.map((i) => rating(T[i].k).score).filter(Boolean); return s.length ? { mean: s.reduce((a, b) => a + b, 0) / s.length, n: s.length } : null }
  const vlabel = (v) => `${v.engine} · ${v.name}`

  // ------------------------------------------------------------ state
  let cur = null // take index under the cursor
  let visible = [] // take indices shown in step 3, in order
  let SEQ = false // play-all running (samples)
  let PSEQ = false // play-down-the-table running (row previews)
  let pv = null // voice id of the last row preview
  let last = null // { kind: 'take' | 'row', i, vid } — what the audio element holds
  let PL = null // a playlist (A/B compare, lab picks): { name, items: [{ i, tag }], pos }
  let mode = 'samples' // where the last interaction was: 'table' (row previews) or 'samples'
  let player = null // created on first play (373 takes: no audio elements up front)
  const P = () => {
    if (player) return player
    player = new Audio(); player.preload = 'none'
    player.addEventListener('play', () => { paint(); renderDock() }); player.addEventListener('pause', () => { paint(); renderDock() })
    player.addEventListener('ended', () => { paint(); if (SEQ) setTimeout(() => SEQ && step(1, true), 350); else if (PSEQ) setTimeout(() => PSEQ && rowStep(1, true), 450); else if (PL) setTimeout(() => PL && plStep(1, true), 450) })
    player.addEventListener('error', () => { toast('Could not play ' + (T[+player.dataset.i] || {}).file); if (SEQ) step(1, true); else if (PSEQ) rowStep(1, true); else if (PL) plStep(1, true) })
    window.__bakeoff.player = player
    return player
  }
  const playingIdx = () => (player && !player.paused && !(last && last.kind === 'row') ? +player.dataset.i : -1)

  // ------------------------------------------------------------ routing: #<char>/<voice id>
  function readHash() {
    const h = decodeURIComponent(location.hash.slice(1))
    if (!h) return
    const [c, vid] = h.split('/')
    if (D.chars[c]) U.char = c
    if (vid && VOICE.has(vid) && VOICE.get(vid).char === U.char) U.voice[U.char] = vid
  }
  const writeHash = () => { const v = U.voice[U.char]; const h = '#' + U.char + (v ? '/' + v : ''); if (location.hash !== h) history.replaceState(null, '', h) }
  const hashNamesVoice = /^#[a-z]+\/./.test(location.hash)
  readHash()

  // ------------------------------------------------------------ shell
  const nTakes = T.length
  const MAINV = D.voices.filter((v) => !v.accent), ACCV = D.voices.filter((v) => v.accent)
  const MAINT = T.filter((t) => !t.accent).length
  const AMETH = D.accentMethods || {}
  const methodWords = (m) => AMETH[m] || String(m || 'other').replace(/^zh-/, '').replace(/-/g, ' ')
  const loCut = (v) => (v && v.accent ? 70 : 90) // an accent is meant to move the recogniser: red only when really broken
  app.innerHTML = `
    <div class="wrap">
      <div class="top">
        <div>
          <h1>Voice bake-off <span>·</span> POUR DECISIONS</h1>
          <div class="sub">${MAINV.length} voices${ACCV.length ? ` + ${ACCV.length} accent experiments` : ''} from ${D.models.length} labs, ${MAINT} takes${ACCV.length ? ` + ${nTakes - MAINT} accent takes` : ''}. Pick a character, pick a voice, listen. Built ${esc(new Date(D.built).toLocaleString())}.</div>
        </div>
        <div class="grow"></div>
        <div class="actions">
          <span class="muted" style="font-size:12px" id="mytally"></span>
          <button class="btn primary" data-act="export">Export my ratings</button>
          <button class="btn" data-act="copy">Copy JSON</button>
          <button class="btn ghost" data-act="import">Import…</button>
          <input type="file" id="importf" accept="application/json,.json" hidden>
        </div>
      </div>
      <div class="step"><b>1 · Character</b></div>
      <div class="chars" id="chars"></div>
      <div class="step"><b>2 · Voice</b><span>Click a row. Click a column header to sort.</span></div>
      <div id="vt"></div>
      <div class="step" id="s3"><b>3 · Samples</b><span id="s3sub"></span></div>
      <div id="vp"></div>
      <div class="notes" id="notes"></div>
    </div>
    <div id="dock"><div class="wrap" id="dockin"></div></div>
    <div class="toast" id="toast"></div>`
  let toastT
  const toast = (msg) => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200) }

  // ------------------------------------------------------------ 1 character
  function renderChars() {
    $('#chars').innerHTML = Object.entries(D.chars).map(([k, c]) => {
      const n = D.voices.filter((v) => v.char === k && !v.accent).length, na = D.voices.filter((v) => v.char === k && v.accent).length
      return `<button class="char ${U.char === k ? 'on' : ''}" data-char="${k}" title="${esc(c.full || '')}"><span class="cn">${esc(c.name)}<small><span class="nv">${n} voices</span>${na ? ` + ${na} accent` : ''}</small></span><span class="cd">${esc(c.blurb)}</span></button>`
    }).join('')
  }

  // ------------------------------------------------------------ 2 voice table
  const COLS = [
    { k: 'name', label: 'Voice', sub: 'model · voice (clones/prompts are of Kokoro voices)', val: (v) => vlabel(v).toLowerCase(), dir: 1 },
    { k: 'verdict', label: 'Your verdict', hide: true, val: (v) => verdict(v).score ?? null },  // shown inside the pinned name cell
    { k: 'n', label: 'Takes', sub: 'n', val: (v) => v.stats.n },
    { k: 'intel', label: 'Intelligibility', sub: '100 × (1 − mean WER)', val: (v) => v.stats.intel },
    { k: 'worst', label: 'Worst take', sub: 'max WER', val: (v) => (v.stats.worst ? v.stats.worst.wer : null), dir: 1 },
    { k: 'f0', label: 'Pitch', sub: 'median F0', val: (v) => v.stats.f0 },
    { k: 'f0sd', label: 'Pitch movement', sub: 'mean F0 std', val: (v) => v.stats.f0sd },
    { k: 'lr', label: 'Loudness range', sub: 'p95 − p10', val: (v) => v.stats.lr },
    { k: 'wpm', label: 'Pace', sub: 'words / min', val: (v) => v.stats.wpm },
    { k: 'rtf', label: 'Gen. speed', sub: 'RTF, lower = faster', val: (v) => v.stats.rtf, dir: 1 },
    { k: 'prob', label: 'Problems', sub: 'flagged · rerolls', val: (v) => v.stats.problems + v.stats.rerolls / 100, dir: 1 },
    { k: 'mine', label: 'Take avg', sub: 'your take ratings', val: (v) => (myMean(v) || {}).mean ?? null, only: anyRatings },
  ]
  const lowCls = (v) => (v.stats.n < LOWN ? 'lown' : '')
  const nn = (v) => (v.stats.n < LOWN ? `<span class="nn">n=${v.stats.n}</span>` : '')
  function cellHTML(c, v) {
    const s = v.stats
    switch (c.k) {
      case 'name': {
        const m = MODEL.get(v.model)
        const bd = (m ? m.badges : []).filter((b) => !(v.accent && b[1] === 'base')).map(([t, cls, tip]) => `<span class="bd ${cls}" title="${esc(t + ' — ' + tip)}"><span class="bl">${esc(t)}</span><span class="bs">${esc(SHORT_BADGE[t] || t)}</span></span>`).join('')
        const pr = previewOf(v.id, cmpLine())
        const pt = pr.i != null ? T[pr.i] : null
        const ptip = pt ? `Play ${vlabel(v)} on ${pt.line}: ${takeLabel(pt)} (${pr.why})` : `${vlabel(v)} has no take of ${cmpLine()}`
        return `<td class="vn" title="${esc(vlabel(v))}"><div class="vnw"><button class="rp ${pt ? '' : 'off'}" data-act="rowplay" ${pt ? '' : 'aria-disabled="true"'} title="${esc(ptip)}" aria-label="${esc(ptip)}" tabindex="-1">${ICON.play}</button><div class="vnt"><span class="vl"><span class="eng">${esc(v.engine)}</span><span class="dot"> · </span><span class="nm">${esc(v.name)}</span></span><span class="vrw ${verdict(v).score ? 'has' : ''}">${verdictCtl(v, 's')}</span>${bd || v.status !== 'ready' || v.accent ? `<div class="badges">${v.accent ? `<span class="bd zh" title="accent method: ${esc(v.method)}">${esc(methodWords(v.method))}</span>` : ''}${v.failed ? '<span class="bd bad" title="most of these takes were flagged by the lab: a failed experiment, kept for reference">failed experiment</span>' : ''}${v.status === 'progress' ? '<span class="bd prog">in progress</span>' : ''}${bd}</div>` : ''}</div></div></td>`
      }
      case 'n': return `<td class="${lowCls(v)}">${s.n}</td>`
      case 'intel': {
        if (s.intel == null) return '<td class="nil">—</td>'
        const w = Math.max(0, Math.min(100, (s.intel - 50) * 2))
        return `<td class="${lowCls(v)}" ${v.accent ? 'title="Accent experiment: a Mandarin accent is meant to move the recogniser, so a lower score here is expected, not a fault. Red only below 70."' : ''}><span class="intel"><b>${fmt(s.intel, 1)}</b><span class="ibar ${s.intel < loCut(v) ? 'lo' : ''}" title="bar spans 50 → 100"><i style="width:${w}%"></i></span></span>${nn(v)}</td>`
      }
      case 'worst': return s.worst ? `<td class="${lowCls(v)}">${Math.round(s.worst.wer * 100)}%<span class="wl">${esc(s.worst.line)}</span></td>` : '<td class="nil">—</td>'
      case 'f0': return s.f0 == null ? '<td class="nil">—</td>' : `<td class="${lowCls(v)}">${Math.round(s.f0)} Hz</td>`
      case 'f0sd': return s.f0sd == null ? '<td class="nil">—</td>' : `<td class="${lowCls(v)}">${fmt(s.f0sd, 1)} st</td>`
      case 'lr': return s.lr == null ? '<td class="nil">—</td>' : `<td class="${lowCls(v)}">${fmt(s.lr, 1)} dB</td>`
      case 'wpm': return s.wpm == null ? '<td class="nil">—</td>' : `<td class="${lowCls(v)}">${Math.round(s.wpm)}</td>`
      case 'rtf': return s.rtf == null ? '<td class="nil">—</td>' : `<td title="${s.rtfSrc === 'model' ? 'model-level figure from the manifest' : 'compute time ÷ audio time over these takes'}">${fmt(s.rtf, 2)}${s.rtfSrc === 'model' ? '<span class="nn">model</span>' : ''}</td>`
      case 'prob': return `<td>${s.problems ? `<span class="prob">${s.problems} flagged</span>` : '<span class="nil">0</span>'}${s.rerolls ? `<span class="nn"> · ${s.rerolls} rerolls</span>` : ''}</td>`
      case 'mine': { const mm = myMean(v); return mm ? `<td class="tav">${mm.mean.toFixed(1)}<span class="nn">n=${mm.n}</span></td>` : '<td class="nil">—</td>' }
    }
    return '<td></td>'
  }
  function sorted(vs) {
    const c = COLS.find((x) => x.k === U.sort.k) || COLS[2]
    const d = U.sort.dir
    return vs.slice().sort((a, b) => {
      const x = c.val(a), y = c.val(b)
      if (x == null && y == null) return 0
      if (x == null) return 1
      if (y == null) return -1
      return (x < y ? -1 : x > y ? 1 : 0) * d || b.stats.n - a.stats.n
    })
  }
  // the line every row plays: remembered per character, default its first line
  const charLines = (c) => D.lines.filter((l) => l.char === c)
  const cmpLine = () => { const ls = charLines(U.char); return ls.some((l) => l.id === U.cmp[U.char]) ? U.cmp[U.char] : (ls[0] || {}).id }
  const amountOf = (t) => { const m = /amount ([\d.]+)/.exec(t.chip); return m ? +m[1] : null }
  // which take a row plays for the compare line: the lab's pick; else (bronze, several amounts) the middle
  // amount; else the most intelligible take; ties -> lowest take number. Never another line.
  const PREV = new Map()
  function previewOf(vid, lid) {
    const key = vid + '|' + lid
    if (PREV.has(key)) return PREV.get(key)
    const v = VOICE.get(vid)
    let ts = v.takes.map((i) => T[i]).filter((t) => t.line === lid && !t.missing)
    let why = ''
    const byIntel = (a, b) => ((a.wer ?? 9) - (b.wer ?? 9)) || ((a.take || 99) - (b.take || 99)) || a.file.localeCompare(b.file)
    let pick = null
    if (!ts.length) why = `no take of ${lid}`
    else if (ts.some((t) => t.pick)) { pick = ts.filter((t) => t.pick).sort(byIntel)[0]; why = 'lab pick' }
    else {
      const amts = [...new Set(ts.map(amountOf).filter((x) => x != null))].sort((a, b) => a - b)
      if (v.group === 'bronze' && amts.length > 1) {
        const mid = amts[Math.floor((amts.length - 1) / 2)]
        pick = ts.filter((t) => amountOf(t) === mid).sort(byIntel)[0]
        why = `middle amount (${mid} of ${amts.join(' / ')}); no lab pick`
      } else { pick = ts.slice().sort(byIntel)[0]; why = ts.length > 1 ? 'most intelligible take; no lab pick' : 'only take' }
    }
    const r = { i: pick ? pick.i : null, why }
    PREV.set(key, r)
    return r
  }
  const takeLabel = (t) => `${t.chip}${t.take ? ' t' + t.take : ''}`
  const ratedOnly = () => !!U.rated[U.char]
  const zhOff = () => new Set(U.zhm[U.char] || [])
  const accentAll = () => D.voices.filter((v) => v.char === U.char && v.accent && (!ratedOnly() || verdict(v).score))
  const tableVoices = () => { const off = zhOff(); return D.voices.filter((v) => v.char === U.char && (!ratedOnly() || verdict(v).score) && (!v.accent || (U.accent && !off.has(v.method)))) }
  // within the accent group, failed experiments always sort last
  const groupSorted = (list, g) => { const r = sorted(list); return g === 'accent' ? [...r.filter((v) => !v.failed), ...r.filter((v) => v.failed)] : r }
  function tableOrder() {
    const vs = tableVoices()
    return ['tts', 'bronze', 'accent'].flatMap((g) => groupSorted(vs.filter((v) => v.group === g), g)).map((v) => v.id)
  }
  function renderTable() {
    const cols = COLS.filter((c) => !c.hide && (!c.only || c.only()))
    const vs = tableVoices()
    const keepX = ($('.tablewrap') || {}).scrollLeft || 0
    const groups = [['tts', 'Voices', ''], ['bronze', 'Bronze processing over Kokoro', 'one row per design over the Kokoro cast voice; the processing amount is a filter chip in step 3'], ['accent', 'Mandarin-accent experiments', '']]
    let body = ''
    const accAll = accentAll()
    for (const [g, name, sub] of groups) {
      const rows = groupSorted(vs.filter((v) => v.group === g), g)
      if (g === 'accent') { if (U.accent && accAll.length) body += `<tr class="grp zhg"><td colspan="${cols.length}">${accentHeader(accAll, rows)}</td></tr>`; else continue }
      else if (!rows.length) continue
      else if (vs.some((v) => v.group !== g) || g !== 'tts') body += `<tr class="grp"><td colspan="${cols.length}">${esc(name)}<span>${esc(sub)}</span></td></tr>`
      body += rows.map((v) => `<tr class="v ${U.voice[U.char] === v.id ? 'on' : ''} ${v.accent ? 'zh' : ''} ${v.failed ? 'failed' : ''}" data-v="${esc(v.id)}" tabindex="0">${cols.map((c) => cellHTML(c, v)).join('')}</tr>`).join('')
    }
    const pdLabel = PSEQ ? 'Stop playing down the table' : 'Play down the table'
    const pdBtn = `<button class="rp hp ${PSEQ ? 'run' : ''}" data-act="playdown" title="${pdLabel} (each voice's take of ${esc(cmpLine())}, in this order)" aria-label="${pdLabel}">${PSEQ ? ICON.stop : ICON.play}</button>`
    const vsBtn = `<button class="vsort ${U.sort.k === 'verdict' ? 'on' : ''}" data-vsort="1" title="sort by your verdict (unrated voices last)">Your verdict ${U.sort.k === 'verdict' ? (U.sort.dir < 0 ? '↓' : '↑') : '↕'}</button>`
    const head = cols.map((c) => `<th data-sort="${c.k}" class="${U.sort.k === c.k ? 'sorted' : ''}" data-dir="${U.sort.dir < 0 ? '↓' : '↑'}">${c.k === 'name' ? `<div class="thw">${pdBtn}<div class="tht"><span class="thn">${esc(c.label)}${vsBtn}</span><small>${esc(c.sub)}</small></div></div>` : `${esc(c.label)}<small>${esc(c.sub)}</small>`}</th>`).join('')
    const prog = D.models.filter((m) => m.status !== 'ready').map((m) => m.id)
    const cl = cmpLine(), L0 = LINE.get(cl)
    const ltext = L0 ? (L0.turns ? L0.turns.map((x) => x.text).join(' / ') : L0.text) : ''
    const strip = `<div class="cmp"><span class="cl">Compare on line</span><div class="lchips">${charLines(U.char).map((l) => `<button class="lc ${l.id === cl ? 'on' : ''}" data-cmp="${esc(l.id)}" title="${esc(l.turns ? l.turns.map((x) => x.text).join(' / ') : l.text)}">${esc(l.id)}</button>`).join('')}</div>
      <span class="ctext" title="${esc(ltext + (L0 && L0.direction ? ' — ' + L0.direction : ''))}">“${esc(ltext)}”${L0 && L0.direction ? ` <i>${esc(L0.direction)}</i>` : ''}</span>
      <label class="chk ronly" title="show only the voices you have given a verdict, for ${esc(D.chars[U.char].name)}"><input type="checkbox" data-f="rated" ${ratedOnly() ? 'checked' : ''}> Rated only</label>${D.voices.some((v) => v.char === U.char && v.accent) ? `<label class="chk" title="show the Mandarin-accent experiments below the main voices"><input type="checkbox" data-f="accent" ${U.accent ? 'checked' : ''}> Accent experiments</label>` : ''}</div>`
    $('#vt').innerHTML = strip + `<div class="tablewrap"><table class="voices"><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${cols.length}" class="empty">${ratedOnly() ? `No verdicts yet for ${esc(D.chars[U.char].name)}. Give a voice 1–5 in the “Your verdict” column, or untick “Rated only”.` : 'No voices for this character yet.'}</td></tr>`}</tbody></table></div>
      <p class="below">Greyed figures rest on fewer than ${LOWN} takes. ${prog.length ? `Still landing: ${prog.map((p) => `<code>${esc(p)}</code>`).join(', ')}. ` : ''}${D.pending.length ? `Not delivered: ${D.pending.map((p) => `<code>${esc(p)}</code>`).join(', ')}. ` : ''}Pitch values are lab-reported; everything else is measured the same way for every lab (see the notes at the bottom).</p>`
    paintRows()
    if (keepX) $('.tablewrap').scrollLeft = keepX
  }

  function accentHeader(all, shown) {
    const off = zhOff()
    const meths = [...new Set(all.map((v) => v.method))]
    const count = (m) => all.filter((v) => v.method === m).length
    const labs = [...new Set(all.map((v) => v.model))]
    const panels = labs.map((mid) => {
      const m = MODEL.get(mid) || {}
      const pl = labPlaylist(mid)
      const pf = m.playFirst && m.playFirst.length
      return `<details class="zhn"><summary><b>${esc(m.short || mid)}</b> · what the lab tried${pl.length ? '' : ''}</summary>
        ${pl.length ? `<button class="btn play zpl" data-act="labpl" data-m="${esc(mid)}" title="${pf ? 'the lab’s own play-first list' : 'the lab’s per-line picks among its accent takes for this character (the lab gives its play-first advice only as prose, below)'}">${ICON.play} ${pf ? 'Play the lab’s “play first”' : 'Play the lab’s picks'} (${pl.length})</button>` : ''}
        <p>${esc(m.accent_notes || 'No accent notes in the manifest.')}</p></details>`
    }).join('')
    return `<div class="zhh"><div class="zht">Mandarin-accent experiments <span>${shown.length} of ${all.length} rows · an accent is meant to move the recogniser, so intelligibility is red only below 70 · nobody has listened yet</span></div>
      <div class="zhm"><span class="cl">Method</span>${meths.map((mm) => `<button class="vc ${off.has(mm) ? 'off' : ''}" data-zhm="${esc(mm)}">${esc(methodWords(mm))}<small>${count(mm)}</small></button>`).join('')}</div>
      <div class="zhp">${panels}</div></div>`
  }
  // the lab's machine-readable play-first list if it has one, else its picks among the accent takes for this character
  function labPlaylist(mid) {
    const m = MODEL.get(mid) || {}
    const ok = (t) => t.model === mid && t.accent && t.char === U.char && !t.missing
    if (m.playFirst && m.playFirst.length) return m.playFirst.map((f) => T.find((t) => t.model === mid && t.file === f)).filter((t) => t && t.char === U.char)
    const order = new Map(D.lines.map((l, i) => [l.id, i]))
    return T.filter((t) => ok(t) && t.pick).sort((a, b) => order.get(a.line) - order.get(b.line) || a.voice.localeCompare(b.voice))
  }

  // ------------------------------------------------------------ 3 samples
  const offSet = (vid) => new Set(U.off[vid] || [])
  function takeVisible(t, v) {
    if (U.picks && !t.pick) return false
    return !offSet(v.id).has(t.chip)
  }
  function asrHTML(t) {
    if (!t.asr) return `<span class="none">${t.unconfirmed ? 'not in a manifest yet' : 'no transcript'}</span>`
    if (!t.ops) return esc(t.asr)
    return t.ops.map((o) => typeof o === 'string' ? esc(o)
      : o[0] === 's' ? `<mark title="script: ${esc(o[1])}">${esc(o[2])}</mark>`
        : o[0] === 'd' ? `<del title="missing from what the ASR heard">${esc(o[1])}</del>`
          : o[0] === 'n' ? `<span class="zname" title="name spoken in Mandarin on purpose (script: ${esc(o[1])}) — not scored">${esc(o[2])}</span>`
          : `<ins title="extra word">${esc(o[1])}</ins>`).join(' ')
  }
  function takeHTML(t) {
    const r = rating(t.k)
    const intel = t.wer == null ? null : Math.max(0, 100 * (1 - t.wer))
    const marks = [
      t.pick ? '<span class="mk pick" title="the lab marked this as its best take for the line">lab pick</span>' : '',
      t.problems.length ? `<span class="mk flag" title="${esc(t.problems.join('\n'))}">⚑ ${esc(t.problems.length === 1 ? String(t.problems[0]).slice(0, 26) : t.problems.length + ' flags')}</span>` : '',
      t.rerolls ? `<span class="mk rr" title="regenerated ${t.rerolls}× before this take was kept">↻${t.rerolls}</span>` : '',
      t.missing ? '<span class="mk miss">file missing</span>' : '',
    ].join('')
    const tip = [t.file, t.sent ? 'sent: ' + t.sent : '', t.settings ? 'settings: ' + JSON.stringify(t.settings) : '', t.labWer != null ? `lab's own WER: ${t.labWer}` : ''].filter(Boolean).join('\n')
    return `<div class="tk ${t.missing ? 'missing' : ''} ${cur === t.i ? 'cur' : ''} ${playingIdx() === t.i ? 'playing' : ''}" data-i="${t.i}">
      <button class="pb" data-act="play" aria-label="play" tabindex="-1">${playingIdx() === t.i ? ICON.pause : ICON.play}</button>
      <div class="tm" title="${esc(tip)}"><span class="vv">${esc(t.chip)}</span>${t.take ? `<span class="tn">t${t.take}</span>` : ''}${marks}${t.ss ? `<span class="ss">${esc(t.ss)}</span>` : ''}</div>
      <div class="dur">${t.seconds != null ? fmt(t.seconds, 1) + 's' : '—'}</div>
      <div class="ti ${intel != null && intel < (t.accent ? 70 : 85) ? 'lo' : ''}" title="intelligibility of this take (100 × (1 − WER))">${intel == null ? '—' : Math.round(intel)}</div>
      <div class="asr" title="${esc(t.asr ? 'ASR heard: ' + t.asr : '')}">${asrHTML(t)}</div>
      <div class="rt"><button class="st ${r.star ? 'on' : ''}" data-act="star" title="shortlist (S)" tabindex="-1">★</button>${[1, 2, 3, 4, 5].map((n) => `<button data-act="score" data-n="${n}" class="${r.score === n ? 'on' : r.score > n ? 'lit' : ''}" title="rate ${n} (key ${n})" tabindex="-1">${n}</button>`).join('')}</div>
    </div>`
  }
  function renderPanel() {
    const vid = U.voice[U.char]
    const v = vid && VOICE.get(vid)
    const vp = $('#vp')
    if (!v) { $('#s3sub').textContent = ''; vp.innerHTML = '<p class="empty">Choose a voice above to hear its takes.</p>'; visible = []; return }
    const m = MODEL.get(v.model) || {}
    const s = v.stats
    $('#s3sub').textContent = `everything ${vlabel(v)} recorded for ${D.chars[v.char].name}`
    const low = s.n < LOWN ? 'lown' : ''
    const big = [
      ['Intelligibility', s.intel == null ? '—' : fmt(s.intel, 1), `n=${s.nWer}`],
      ['Worst take', s.worst ? Math.round(s.worst.wer * 100) + '%' : '—', s.worst ? s.worst.line : ''],
      ['Pitch', s.f0 == null ? '—' : Math.round(s.f0), s.f0 == null ? '' : 'Hz'],
      ['Pitch movement', s.f0sd == null ? '—' : fmt(s.f0sd, 1), s.f0sd == null ? '' : 'st'],
      ['Loudness range', s.lr == null ? '—' : fmt(s.lr, 1), 'dB'],
      ['Pace', s.wpm == null ? '—' : Math.round(s.wpm), 'wpm'],
      ['Gen. speed', s.rtf == null ? '—' : fmt(s.rtf, 2), 'RTF'],
      ['Problems', s.problems, s.rerolls ? `${s.rerolls} rerolls` : 'flagged'],
      ['Lab picks', s.picks, `of ${s.n}`],
    ]
    const mm = myMean(v)
    const pl = s.perLine.map((p) => `<button class="pl ${p.intel != null && p.intel < (v.accent ? 70 : 85) ? 'lo' : ''}" data-act="jump" data-line="${esc(p.line)}" title="${esc(p.line)}: ${p.intel == null ? 'no takes' : p.intel + ' over ' + p.n + ' take(s)'} — ${esc((LINE.get(p.line) || {}).text || '')}">
        <span class="pv">${p.intel == null ? '—' : Math.round(p.intel)}</span><span class="pc"><i style="height:${p.intel == null ? 0 : Math.max(2, (p.intel - 50) * 2)}%"></i></span><span class="pid">${esc(p.line)}</span></button>`).join('')
    const chips = s.chips
    const off = offSet(v.id)
    const counts = {}
    for (const i of v.takes) counts[T[i].chip] = (counts[T[i].chip] || 0) + 1
    const ts = v.takes.map((i) => T[i]).filter((t) => takeVisible(t, v))
    visible = ts.map((t) => t.i)
    if (cur != null && !visible.includes(cur)) cur = null
    let groups = ''
    for (const l of D.lines.filter((x) => x.char === v.char)) {
      const lt = ts.filter((t) => t.line === l.id)
      if (!lt.length) continue
      const p = s.perLine.find((x) => x.line === l.id)
      const text = l.turns ? l.turns.map((t) => `<b style="font-size:11px;color:var(--muted)">${esc(t.speaker.toUpperCase())}</b> ${esc(t.text)}`).join(' &nbsp; ') : esc(l.text)
      groups += `<div class="lg" id="g-${esc(l.id)}"><div class="lh"><span class="lid">${esc(l.id)}</span><span class="lt">${text}</span>${l.direction ? `<span class="emo">${esc(l.direction)}</span>` : ''}<span class="ls">${lt.length} take${lt.length > 1 ? 's' : ''}${p && p.intel != null ? ` · intelligibility ${Math.round(p.intel)}` : ''}</span></div>${lt.map(takeHTML).join('')}</div>`
    }
    vp.innerHTML = `<div class="vpanel">
      <div class="vhead">
        <div class="vt"><h2>${esc(v.engine)} <span>· ${esc(v.name)}</span></h2>${v.accent ? `<div class="badges"><span class="bd zh">Mandarin accent · ${esc(methodWords(v.method))}</span>${v.failed ? '<span class="bd bad">failed experiment</span>' : ''}</div>` : ''}${v.pair && VOICE.get(v.pair) ? `<button class="btn ab" data-act="abpair" title="alternate this voice and ${esc(vlabel(VOICE.get(v.pair)))} line by line, starting at ${esc(cmpLine())}">⇄ Compare with ${esc(VOICE.get(v.pair).name)}</button>` : ''}<div class="badges">${(m.badges || []).map(([t, cls, tip]) => `<span class="bd ${cls}" title="${esc(tip)}">${esc(t)}</span>`).join('')}</div></div>
        <div class="vbox"><span class="vlab">Your verdict on this voice for ${esc(D.chars[v.char].name)}</span>${verdictCtl(v, 'l')}
          <span class="tavg" data-tavg="${esc(v.key)}" title="mean of your 1–5 ratings on individual takes">take avg <b>${mm ? mm.mean.toFixed(1) : '—'}</b>${mm ? ` n=${mm.n}` : ''}</span>
          <input class="vnote" data-vnote="${esc(v.key)}" maxlength="240" placeholder="Why? (one line, optional)" value="${esc(verdict(v).note || '')}"></div>
        <dl class="big">${big.map(([a, b, c]) => `<div><dt>${a}</dt><dd class="${a !== 'Problems' && a !== 'Lab picks' && a !== 'Your rating' ? low : ''}">${b}<small>${esc(c)}</small></dd></div>`).join('')}</dl>
        <div class="pltitle">Intelligibility by line (click to jump)</div>
        <div class="perline">${pl}</div>
        ${m.verdict ? `<p class="verdict clamp">${esc(m.verdict)}</p><button class="more" data-act="clamp">more</button>` : ''}
        <details class="ctl"><summary>Controls, licence and lab notes (${esc(m.title || v.model)})</summary>
          ${m.controls ? `<p><b>Controls.</b> ${esc(m.controls)}</p>` : ''}${m.license ? `<p><b>Licence.</b> ${esc(m.license)}</p>` : ''}${m.runtime ? `<p><b>Runtime.</b> ${esc(m.runtime)}${m.disk_gb != null ? ` · ${m.disk_gb} GB on disk` : ''}${m.peak_ram_gb != null ? ` · peak RAM ${m.peak_ram_gb} GB` : ''}</p>` : ''}${m.notes ? `<p class="muted">${esc(m.notes)}</p>` : ''}
          ${m.problems && m.problems.length ? `<p style="color:var(--warn)">Build warnings: ${esc(m.problems.slice(0, 8).join('; '))}</p>` : ''}</details>
      </div>
      <div class="tools">
        ${chips.length > 1 ? `<div class="vchips">${chips.map((c) => `<button class="vc ${off.has(c) ? 'off' : ''}" data-chip="${esc(c)}" title="show/hide these takes">${esc(c)}<small>${counts[c]}</small></button>`).join('')}</div>` : ''}
        <label class="chk"><input type="checkbox" data-f="picks" ${U.picks ? 'checked' : ''}> Lab picks only</label>
        <span class="grow"></span>
        <span class="count">${ts.length} of ${v.takes.length} takes</span>
        <button class="btn play" data-act="playall">${SEQ ? ICON.stop + ' Stop' : ICON.play + ' Play all'}</button>
      </div>
      ${groups || '<p class="empty">No takes match these filters.</p>'}
    </div>`
  }

  // ------------------------------------------------------------ playback
  function setCur(i, scroll) {
    const prev = cur
    cur = i
    if (prev != null) { const el = $(`.tk[data-i="${prev}"]`); if (el) el.classList.remove('cur') }
    const el = $(`.tk[data-i="${i}"]`)
    if (el) { el.classList.add('cur'); if (scroll) el.scrollIntoView({ block: 'nearest' }) }
    renderDock()
  }
  function startAudio(i) {
    const t = T[i]
    const a = P()
    if (a.dataset.i !== String(i)) { a.dataset.i = String(i); a.src = t.url }
    try { a.currentTime = 0 } catch (e) { /* not loaded */ }
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => {})
  }
  function play(i, scroll = true) {
    const t = T[i]
    if (!t) return
    PSEQ = false; PL = null; mode = 'samples'
    last = { kind: 'take', i }
    setCur(i, scroll)
    if (t.missing) { toast('File missing: ' + t.file); if (SEQ) setTimeout(() => step(1, true), 200); return }
    startAudio(i)
    paint(); paintRows()
  }
  // ---- row previews (voice table)
  function rowPlay(vid, o = {}) {
    const pr = previewOf(vid, cmpLine())
    mode = 'table'
    if (pr.i == null) { toast(`${vlabel(VOICE.get(vid))} has no take of ${cmpLine()}`); return false }
    const a = P()
    if (!o.seq && last && last.kind === 'row' && last.vid === vid && a.dataset.i === String(pr.i)) {
      if (a.paused) a.play().catch(() => {}); else a.pause()
      return true
    }
    if (!o.seq) PSEQ = false
    PL = null
    SEQ = false
    pv = vid; last = { kind: 'row', i: pr.i, vid }
    startAudio(pr.i)
    const tr = $(`tr.v[data-v="${cssq(vid)}"]`)
    if (tr && o.scroll) tr.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' })
    paintAll()
    return true
  }
  function playList(name, items) {
    items = items.filter((x) => x.i != null && !T[x.i].missing)
    if (!items.length) { toast('Nothing to play'); return }
    SEQ = false; PSEQ = false
    PL = { name, items, pos: 0 }
    plGo(0)
  }
  function plGo(pos) {
    if (!PL) return
    PL.pos = pos
    const it = PL.items[pos]
    last = { kind: 'pl', i: it.i }
    startAudio(it.i)
    const el = $(`.tk[data-i="${it.i}"]`); if (el) { $$('.tk.cur').forEach((x) => x.classList.remove('cur')); el.classList.add('cur') }
    paintAll()
  }
  function plStep(d, auto) {
    if (!PL) return
    const n = PL.pos + d
    if (n < 0 || n >= PL.items.length) { if (auto) { const nm = PL.name; PL = null; paintAll(); toast(`Finished: ${nm}`) } return }
    plGo(n)
  }
  // A/B: this accent voice and its plain main voice, alternating line by line from the compare line
  function abPair() {
    const v = VOICE.get(U.voice[U.char]); const w = v && VOICE.get(v.pair)
    if (!v || !w) return
    const ls = charLines(v.char).map((l) => l.id)
    const start = Math.max(0, ls.indexOf(cmpLine()))
    const items = []
    for (const lid of [...ls.slice(start), ...ls.slice(0, start)]) {
      const a = previewOf(v.id, lid).i, b = previewOf(w.id, lid).i
      if (a == null || b == null) continue
      items.push({ i: a, tag: `${lid} · accent` }, { i: b, tag: `${lid} · plain` })
    }
    playList(`A/B ${v.name} ⇄ ${w.name}`, items)
  }
  function rowStep(d, auto) {
    const order = tableOrder().filter((id) => previewOf(id, cmpLine()).i != null)
    if (!order.length) return
    const p = pv ? order.indexOf(pv) : -1
    const n = p < 0 ? (d > 0 ? 0 : order.length - 1) : p + d
    if (n < 0 || n >= order.length) { if (auto) { PSEQ = false; paintAll(); toast('Played down the whole table') } return }
    rowPlay(order[n], { seq: auto || PSEQ, scroll: true })
  }
  function playDown() {
    if (PSEQ) { stop(); return }
    const order = tableOrder().filter((id) => previewOf(id, cmpLine()).i != null)
    if (!order.length) return
    PSEQ = true
    rowPlay(pv && order.includes(pv) && !(player && player.ended) ? pv : order[0], { seq: true, scroll: true })
  }
  function paintRows() {
    const playingRow = last && last.kind === 'row' && player && !player.paused && player.dataset.i === String(last.i) ? last.vid : null
    $$('tr.v').forEach((tr) => {
      const on = tr.dataset.v === playingRow
      const was = tr.classList.contains('pv')
      if (on !== was) { tr.classList.toggle('pv', on); const b = $('.rp', tr); if (b) b.innerHTML = on ? ICON.pause : ICON.play }
      tr.classList.toggle('pvlast', !!(last && last.kind === 'row' && tr.dataset.v === last.vid))
    })
    const b = $('[data-act="playdown"]')
    if (b) { const lb = PSEQ ? 'Stop playing down the table' : 'Play down the table'; b.innerHTML = PSEQ ? ICON.stop : ICON.play; b.classList.toggle('run', PSEQ); b.setAttribute('aria-label', lb); b.title = `${lb} (each voice's take of ${cmpLine()}, in this order)` }
  }
  const cssq = (x) => (window.CSS && CSS.escape ? CSS.escape(x) : x)
  function toggle() {
    if (mode === 'table') {
      if (last && last.kind === 'row') { const a = P(); if (a.dataset.i !== String(last.i)) rowPlay(last.vid); else if (a.paused) a.play().catch(() => {}); else a.pause() }
      else rowStep(1)
      return
    }
    if (cur == null) { if (visible.length) play(visible[0]); return }
    const a = P()
    if (a.dataset.i !== String(cur)) { play(cur); return }
    if (a.paused) a.play().catch(() => {}); else a.pause()
  }
  function step(d, auto) {
    if (!visible.length) return
    const p = cur == null ? -1 : visible.indexOf(cur)
    const n = p + d
    if (n < 0 || n >= visible.length) { if (auto) { stop(); toast('Played all ' + visible.length + ' takes') } return }
    play(visible[n])
  }
  function playAll() { if (SEQ) { stop(); return } if (!visible.length) return; SEQ = true; play(cur != null && visible.includes(cur) ? cur : visible[0]); paintAll() }
  function stop() { SEQ = false; PSEQ = false; PL = null; if (player) player.pause(); paintAll() }
  function paint() {
    const pi = playingIdx()
    $$('.tk.playing').forEach((el) => { if (+el.dataset.i !== pi) { el.classList.remove('playing'); $('.pb', el).innerHTML = ICON.play } })
    if (pi >= 0) { const el = $(`.tk[data-i="${pi}"]`); if (el) { el.classList.add('playing'); $('.pb', el).innerHTML = ICON.pause } }
    const pp = $('#pp'); if (pp) pp.innerHTML = pi >= 0 ? ICON.pause : ICON.play
    paintRows()
  }
  function paintAll() { const b = $('[data-act="playall"]'); if (b) b.innerHTML = SEQ ? ICON.stop + ' Stop' : ICON.play + ' Play all'; paint(); renderDock() }

  // ------------------------------------------------------------ dock
  const dockIdx = () => (last && (last.kind === 'row' || last.kind === 'pl') ? last.i : cur)
  function renderDock() {
    const di = dockIdx()
    const row = !!(last && last.kind === 'row')
    const t = di != null ? T[di] : null
    const v = t && VOICE.get(t.voice)
    const l = t && LINE.get(t.line)
    const rorder = row ? tableOrder().filter((id) => previewOf(id, cmpLine()).i != null) : []
    const inPl = !!(PL && last && last.kind === 'pl')
    const pos = inPl ? PL.pos : row ? rorder.indexOf(last.vid) : t ? visible.indexOf(cur) : -1
    const n = inPl ? PL.items.length : row ? rorder.length : visible.length
    const isPlaying = player && !player.paused && t && player.dataset.i === String(di)
    const q = inPl ? `<span class="q">${esc(PL.name)} · ${esc(PL.items[PL.pos].tag || '')} · ${pos + 1}/${n}</span>` : row ? `<span class="q">${PSEQ ? `playing down the table · ${pos + 1}/${n}` : `row preview · line ${esc(t.line)}`}</span>` : SEQ ? `<span class="q">playing all · ${pos + 1}/${n}</span>` : ''
    $('#dockin').innerHTML = `<button class="pp" id="pp" data-act="pp" title="play / pause (Space)">${isPlaying ? ICON.pause : ICON.play}</button>
      <div class="dnav"><button data-act="prev" title="${row ? 'previous voice in the table (↑)' : 'previous take (k)'}" ${pos <= 0 ? 'disabled' : ''}>${ICON.prev}</button><button data-act="stop" title="stop (Esc)">${ICON.stop}</button><button data-act="next" title="${row ? 'next voice in the table (↓)' : 'next take (j)'}" ${pos < 0 || pos >= n - 1 ? 'disabled' : ''}>${ICON.next}</button></div>
      <div class="dwho">${t ? `<div class="a">${esc(vlabel(v))} · ${esc(t.chip)}${t.take ? ' t' + t.take : ''}${q}</div><div class="b"><b>${esc(t.line)}</b> ${esc(l ? (l.turns ? l.turns.map((x) => x.text).join(' / ') : l.text) : '')}</div>`
        : '<div class="a muted">Nothing playing</div><div class="b">Choose a voice and press ▶ or Play all</div>'}<div class="track" id="track"><i id="pbar"></i></div></div>
      <div class="keys">${mode === 'table'
        ? '<span class="km">table:</span> <kbd>Space</kbd> play · <kbd>↓</kbd>/<kbd>↑</kbd> next/prev voice · <kbd>1</kbd>–<kbd>5</kbd> verdict on the playing voice · <kbd>0</kbd> clear · <kbd>Enter</kbd> open its samples · <kbd>Esc</kbd> stop'
        : '<kbd>Space</kbd> play · <kbd>j</kbd>/<kbd>k</kbd> next/prev take · <kbd>1</kbd>–<kbd>5</kbd> rate take · <kbd>⇧1</kbd>–<kbd>5</kbd> rate voice · <kbd>S</kbd> shortlist · <kbd>P</kbd> play all · <kbd>[</kbd>/<kbd>]</kbd> prev/next voice · <kbd>Esc</kbd> stop'}</div>`
    tick()
  }
  function tick() {
    const b = $('#pbar'); if (!b) return
    const di = dockIdx()
    const same = player && di != null && player.dataset.i === String(di)
    const d = same && isFinite(player.duration) ? player.duration : 0
    b.style.width = d ? Math.min(100, 100 * player.currentTime / d) + '%' : '0'
  }
  ;(function loop() { if (player && !player.paused) tick(); requestAnimationFrame(loop) })()

  // ------------------------------------------------------------ ratings
  function setRating(i, patch) {
    const t = T[i]; if (!t) return
    const r = Object.assign({}, R.takes[t.k], patch)
    if (!r.star) delete r.star
    if (!r.score) delete r.score
    delete r.at
    if (Object.keys(r).length) R.takes[t.k] = Object.assign(r, { at: new Date().toISOString() }); else delete R.takes[t.k]
    saveR()
    const el = $(`.tk[data-i="${i}"]`)
    if (el) { const nr = rating(t.k); $$('.rt button[data-n]', el).forEach((b) => { const n = +b.dataset.n; b.className = nr.score === n ? 'on' : nr.score > n ? 'lit' : '' }); $('.rt .st', el).classList.toggle('on', !!nr.star) }
    renderTable(); updateTally()
  }
  const score = (i, n) => { if (i != null) setRating(i, { score: rating(T[i].k).score === n ? 0 : n }) }
  const star = (i) => { if (i != null) setRating(i, { star: !rating(T[i].k).star }) }
  function setVerdict(v, n, how) {
    if (!v) return
    const old = verdict(v).score || 0
    const nv = n === 0 || n === old ? 0 : n
    const r = Object.assign({}, R.voices[v.key])
    if (nv) r.score = nv; else delete r.score
    if (r.score || r.note) R.voices[v.key] = Object.assign(r, { at: new Date().toISOString(), char: v.char, label: vlabel(v) }); else delete R.voices[v.key]
    saveR()
    syncVerdict(v)
    toast(nv ? `Verdict ${nv} → ${vlabel(v)} (${D.chars[v.char].name})` : `Verdict cleared → ${vlabel(v)}`)
    const tr = $(`tr.v[data-v="${cssq(v.id)}"]`)
    if (tr) { tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash') }
    if (how === 'crumb') { const c = $('#crumb'); if (c) c.classList.remove('open') }
  }
  // keep the table, the header card and the breadcrumb in step without re-rendering the note field
  function syncVerdict(v) {
    renderTable(); renderCrumb()
    $$(`.vhead [data-vkey="${cssq(v.key)}"]`).forEach((el) => { el.outerHTML = verdictCtl(v, 'l') })
    updateTally()
  }
  function updateTally() {
    const vals = Object.values(R.takes)
    const n = vals.filter((r) => r.star).length, s = vals.filter((r) => r.score).length
    const vv = Object.values(R.voices).filter((r) => r.score).length
    $('#mytally').textContent = n || s || vv ? `you: ${vv} voice verdict${vv === 1 ? '' : 's'} · ${s} takes rated · ★ ${n}` : ''
    $$('[data-tavg]').forEach((el) => { const v = VKEY.get(el.dataset.tavg); const mm = v && myMean(v); el.innerHTML = `take avg <b>${mm ? mm.mean.toFixed(1) : '—'}</b>${mm ? ` n=${mm.n}` : ''}` })
  }
  function summary() {
    const byModel = D.models.map((m) => {
      const ts = T.filter((t) => t.model === m.id)
      const rated = ts.filter((t) => R.takes[t.k]).map((t) => ({ line: t.line, file: t.file, voice: VOICE.get(t.voice) ? vlabel(VOICE.get(t.voice)) : t.vname, variant: t.chip, pick: t.pick, star: !!rating(t.k).star, score: rating(t.k).score || null }))
        .sort((a, b) => (b.score || 0) - (a.score || 0) || b.star - a.star)
      const sc = rated.filter((r) => r.score)
      return { model: m.id, title: m.title, note: R.notes[m.id] || '', shortlisted: rated.filter((r) => r.star).length, scored: sc.length,
        mean_score: sc.length ? +(sc.reduce((a, r) => a + r.score, 0) / sc.length).toFixed(2) : null, rated }
    })
    const voices = D.voices.map((v) => { const mm = myMean(v); return mm ? { character: v.char, voice: vlabel(v), id: v.id, mean_score: +mm.mean.toFixed(2), scored: mm.n, intelligibility: v.stats.intel, takes: v.stats.n } : null })
      .filter(Boolean).sort((a, b) => a.character.localeCompare(b.character) || b.mean_score - a.mean_score)
    const best = {}
    for (const l of D.lines) {
      let top = null
      for (const t of T) {
        if (t.line !== l.id) continue
        const r = rating(t.k); const s = (r.score || 0) + (r.star ? 0.5 : 0)
        if (s && (!top || s > top.s)) top = { s, model: t.model, voice: VOICE.get(t.voice) ? vlabel(VOICE.get(t.voice)) : t.vname, file: t.file, score: r.score || null, star: !!r.star }
      }
      if (top) { delete top.s; best[l.id] = top }
    }
    const verdicts = Object.entries(R.voices).map(([key, r]) => {
      const v = VKEY.get(key)
      return { key, character: r.char || key.split('|')[0], voice: v ? vlabel(v) : r.label || key, score: r.score || null, note: r.note || '', at: r.at || null, ...(v ? {} : { hidden: true }) }
    })
    const byChar = {}
    for (const c of Object.keys(D.chars)) {
      byChar[c] = D.voices.filter((v) => v.char === c && (verdict(v).score || verdict(v).note || myMean(v))).map((v) => {
        const mm = myMean(v)
        return { voice: vlabel(v), key: v.key, verdict: verdict(v).score || null, note: verdict(v).note || '', take_avg: mm ? +mm.mean.toFixed(2) : null, takes_rated: mm ? mm.n : 0, intelligibility: v.stats.intel }
      }).sort((a, b) => (b.verdict || 0) - (a.verdict || 0) || (b.take_avg || 0) - (a.take_avg || 0))
    }
    const hiddenTakes = Object.entries(R.takes).filter(([k]) => !T.some((t) => t.k === k)).map(([k, r]) => {
      const h = HIDDEN.get(k); const [model, ...f] = k.split('/')
      return { key: k, model, file: f.join('/'), star: !!r.star, score: r.score || null, hidden: true, reason: h ? h.reason : 'not on this page' }
    })
    return { kind: 'pour-decisions-voice-bakeoff-ratings', version: 3, exported: new Date().toISOString(), page_built: D.built,
      ranked_by_character: byChar, voice_verdicts: verdicts,
      ranking_by_mean_score: byModel.filter((m) => m.scored || m.shortlisted || m.note).sort((a, b) => (b.mean_score || 0) - (a.mean_score || 0)).map((m) => m.model),
      voices_by_character: voices, best_take_per_line: best, models: byModel, hidden_take_ratings: hiddenTakes }
  }
  function download() {
    const s = JSON.stringify(summary(), null, 1)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' }))
    a.download = 'voice-bakeoff-ratings-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '') + '.json'
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    toast('Ratings downloaded')
  }
  function copy() {
    const s = JSON.stringify(summary(), null, 1)
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select()
      let ok = false; try { ok = document.execCommand('copy') } catch (e) {}
      ta.remove(); toast(ok ? 'Ratings JSON copied' : 'Copy blocked — use Export instead')
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(() => toast('Ratings JSON copied'), fallback); else fallback()
  }
  function importFile(f) {
    const rd = new FileReader()
    rd.onload = () => {
      try {
        const j = JSON.parse(rd.result); let n = 0, nv = 0
        if (!j || j.kind !== 'pour-decisions-voice-bakeoff-ratings') throw new Error('kind')
        // takes (v1, v2, v3): visible takes and takes hidden on this build (bronze off) are both kept
        const known = new Set([...T.map((t) => t.k), ...HIDDEN.keys()])
        const putTake = (k, t) => { if (!known.has(k)) return; R.takes[k] = Object.assign({}, R.takes[k], t.star ? { star: true } : {}, t.score ? { score: t.score } : {}); n++ }
        for (const m of j.models || []) {
          if (m.note && !R.notes[m.model]) R.notes[m.model] = m.note
          for (const t of m.rated || []) putTake(m.model + '/' + t.file, t)
        }
        for (const t of j.hidden_take_ratings || []) putTake(t.key, t)
        // whole-voice verdicts (v3); kept even for voices not on this build, so nothing is lost
        for (const x of j.voice_verdicts || []) {
          if (!x || !x.key || !(x.score || x.note)) continue
          R.voices[x.key] = Object.assign({}, R.voices[x.key], x.score ? { score: x.score } : {}, x.note ? { note: x.note } : {}, { at: x.at || new Date().toISOString(), char: x.character || x.key.split('|')[0], label: x.voice || '' })
          nv++
        }
        saveR(); renderAll(); toast(`Imported ${n} take ratings and ${nv} voice verdicts (export v${j.version || 1})`)
      } catch (e) { toast('Not a ratings export') }
    }
    rd.readAsText(f)
  }

  // ------------------------------------------------------------ notes
  function renderNotes() {
    $('#notes').innerHTML = `<h3>How these numbers were made</h3><ul>
      <li><b>Nobody has listened yet.</b> Every figure is from a machine: a local speech recogniser (Parakeet TDT 0.6b v2) and signal measurements. Trust your ears over the table.</li>
      <li><b>Intelligibility</b> = 100 × (1 − mean word error rate). WER is recomputed here for every take, from the transcript each lab stored, against the script line as it was meant to be spoken (the respelled <code>say</code> text in lines.json), with one normaliser for all labs: lowercase, punctuation and stage directions/tags stripped, digits spelled out. Equivalences used: ${D.equivNotes.map(esc).join('; ')}. Labs' own WERs differ mostly because they scored against the written text (Wu/Zhou) and counted laughs as words. The recogniser is far more forgiving than a listener.</li>
      <li><b>Worst take</b> = the take with the highest WER for that voice. <b>Pace</b> = words in the script line ÷ the file's duration (files are trimmed of silence; directed pauses and laughs make it slower). <b>Loudness range</b> = spread (95th − 10th percentile) of 100 ms loudness over the speech in each file, measured here for every lab; the labs' own <code>loud_dr_db</code> / <code>loud_range_db</code> fields used different methods, so they are not used.</li>
      <li><b>Pitch</b> (median F0) and <b>pitch movement</b> (std of F0 in semitones, a rough proxy for expressiveness, not a score) are lab-reported and not quite comparable: some labs dropped octave errors, which are common on DING's low voice. Not shown for dialogues (two voices mixed).</li>
      <li><b>Gen. speed</b> = seconds of compute per second of audio on this Mac (lower is faster), mostly measured while other jobs shared the GPU.</li>
      ${D.withBronze ? '' : '<li>Bronze processing is applied after a voice is chosen and is hidden for now; every take here is the dry voice.</li>'}
      ${ACCV.length ? `<li><b>Mandarin-accent experiments</b> are in their own group. Their intelligibility is expected to be lower (an accent moves the recogniser) and is only marked red below 70. In takes that speak names in real Mandarin (“names in Mandarin”), these script words were sent as Chinese characters on purpose and any single recognised word in their place counts as correct: ${(D.nameSlots || []).map(esc).join('; ')}. They are shown dotted in the transcript.</li>` : ''}
      <li>Small samples: some voices have only 1–3 takes per character. Those figures are greyed with their n. <b>Problems</b> counts takes a lab flagged (ok / issues / flags); rerolls are takes regenerated before one was kept. Dia's x2 "interrupting" take is scored against the full uncut text, so its WER is inflated by design.</li>
    </ul>`
  }

  // ------------------------------------------------------------ events
  const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } }
  const crumbH = () => { const c = $('#crumb'); return c && c.classList.contains('on') ? c.offsetHeight : 0 }
  // scroll so the samples header sits at the top (under the breadcrumb, which appears once we are past the table)
  function toSamples(force, instant) {
    const el = $('#s3'); if (!el) return
    const top = el.getBoundingClientRect().top
    const dock = ($('#dock') || {}).offsetHeight || 0
    if (!force && top >= 0 && top < window.innerHeight - dock - 80) return // header already in view
    const crumbAfter = $('#crumb') ? $('#crumb').offsetHeight || 44 : 0
    const y = window.scrollY + top - crumbAfter - 4
    // after the click's own focus handling, so nothing cancels the smooth scroll
    requestAnimationFrame(() => window.scrollTo({ top: Math.max(0, y), behavior: instant || reduceMotion() ? 'auto' : 'smooth' }))
  }
  function selectVoice(vid, scroll, force) {
    mode = 'samples'
    if (U.voice[U.char] !== vid) { U.voice[U.char] = vid; if (!(last && last.kind === 'row')) stop(); SEQ = false; cur = null }
    saveU(); writeHash()
    $$('table.voices tr.v').forEach((r) => r.classList.toggle('on', r.dataset.v === vid))
    renderPanel(); renderDock(); renderCrumb()
    if (scroll) toSamples(force)
  }
  function stepVoice(d) {
    const order = tableOrder()
    if (!order.length) return
    const p = order.indexOf(U.voice[U.char])
    const n = p < 0 ? (d > 0 ? 0 : order.length - 1) : p + d
    if (n < 0 || n >= order.length) { toast(d > 0 ? 'Last voice in the table' : 'First voice in the table'); return }
    selectVoice(order[n], true, true)
  }
  function renderCrumb() {
    let c = $('#crumb')
    if (!c) { c = document.createElement('div'); c.id = 'crumb'; document.body.appendChild(c) }
    const v = VOICE.get(U.voice[U.char] || '')
    if (!v) { c.innerHTML = ''; c.classList.remove('has'); return }
    const order = tableOrder(), p = order.indexOf(v.id)
    const s = v.stats
    c.classList.add('has')
    c.innerHTML = `<div class="wrap"><button class="cv" data-act="tovoices" title="back to the voice table">‹ change voice</button>
      <div class="cw" title="${esc(D.chars[v.char].name + ' › ' + vlabel(v))}"><b>${esc(D.chars[v.char].name)}</b> <span class="sep">›</span> <span class="ce">${esc(v.engine)}</span> <span class="cn2">· ${esc(v.name)}</span></div>
      <div class="cvr"><button class="cvn ${verdict(v).score ? 'has' : ''}" data-act="cvopen" title="your verdict (tap to change)">${verdict(v).score ? '★ ' + verdict(v).score : '★ –'}</button>${verdictCtl(v, 's')}</div>
      <div class="ci ${s.n < LOWN ? 'lown' : ''}" title="intelligibility, n = takes">${s.intel == null ? '—' : fmt(s.intel, 1)}<small>n=${s.n}</small></div>
      <div class="cnav"><button data-act="vprev" title="previous voice in the table ( [ )" ${p <= 0 ? 'disabled' : ''}>‹</button><span class="cp">${p + 1}/${order.length}</span><button data-act="vnext" title="next voice in the table ( ] )" ${p >= order.length - 1 ? 'disabled' : ''}>›</button></div></div>`
  }
  function crumbVisibility() {
    const c = $('#crumb'), vt = $('#vt'); if (!c || !vt) return
    const on = c.classList.contains('has') && vt.getBoundingClientRect().bottom < 64
    if (on !== c.classList.contains('on')) { c.classList.toggle('on', on); document.body.classList.toggle('crumbing', on) }
  }
  window.addEventListener('scroll', crumbVisibility, { passive: true })
  window.addEventListener('resize', crumbVisibility)
  const onClick = (e) => {
    const vb = e.target.closest('[data-act="vrate"]')
    if (vb) { const v = VKEY.get(vb.closest('[data-vkey]').dataset.vkey); setVerdict(v, +vb.dataset.n, vb.closest('#crumb') ? 'crumb' : vb.closest('table') ? 'table' : 'card'); vb.blur(); return }
    const co = e.target.closest('[data-act="cvopen"]')
    if (co) { $('#crumb').classList.toggle('open'); return }
    const rp = e.target.closest('[data-act="rowplay"]')
    if (rp) { rowPlay(rp.closest('tr').dataset.v); rp.blur(); return }
    const lc = e.target.closest('[data-cmp]')
    if (lc) {
      U.cmp[U.char] = lc.dataset.cmp; saveU(); mode = 'table'
      const wasPlaying = last && last.kind === 'row' && player && !player.paused
      renderTable()
      if (wasPlaying && !PSEQ) rowPlay(last.vid, { seq: true }); else renderDock()
      return
    }
    const ch = e.target.closest('[data-char]')
    if (ch) { U.char = ch.dataset.char; stop(); cur = null; pv = null; last = null; saveU(); writeHash(); renderAll(); return }
    const pdb = e.target.closest('[data-act="playdown"]')
    if (pdb) { playDown(); pdb.blur(); return }
    const zm = e.target.closest('[data-zhm]')
    if (zm) { const o = zhOff(), m = zm.dataset.zhm; o.has(m) ? o.delete(m) : o.add(m); U.zhm[U.char] = [...o]; saveU(); renderTable(); renderCrumb(); return }
    const vsb = e.target.closest('[data-vsort]')
    if (vsb) { U.sort = U.sort.k === 'verdict' ? { k: 'verdict', dir: -U.sort.dir } : { k: 'verdict', dir: -1 }; saveU(); renderTable(); renderCrumb(); return }
    const th = e.target.closest('th[data-sort]')
    if (th) { const k = th.dataset.sort; const c = COLS.find((x) => x.k === k); U.sort = U.sort.k === k ? { k, dir: -U.sort.dir } : { k, dir: c.dir || -1 }; saveU(); renderTable(); renderCrumb(); return }
    const tr = e.target.closest('tr.v')
    if (tr) { selectVoice(tr.dataset.v, true); return }
    const chip = e.target.closest('[data-chip]')
    if (chip) {
      const vid = U.voice[U.char], c = chip.dataset.chip, s = offSet(vid)
      s.has(c) ? s.delete(c) : s.add(c)
      U.off[vid] = [...s]; saveU(); renderPanel(); return
    }
    const b = e.target.closest('[data-act]')
    if (!b) return
    const tk = b.closest('.tk')
    const i = tk ? +tk.dataset.i : null
    switch (b.dataset.act) {
      case 'play': if (playingIdx() === i) player.pause(); else { if (SEQ && !visible.includes(i)) SEQ = false; play(i, false) } break
      case 'score': score(i, +b.dataset.n); setCur(i); break
      case 'star': star(i); break
      case 'playall': playAll(); break
      case 'pp': toggle(); break
      case 'prev': if (PL) plStep(-1); else if (last && last.kind === 'row') rowStep(-1); else step(-1); break
      case 'next': if (PL) plStep(1); else if (last && last.kind === 'row') rowStep(1); else step(1); break
      case 'abpair': abPair(); break
      case 'labpl': { const mid = b.dataset.m; playList(`${(MODEL.get(mid) || {}).short || mid} ${(MODEL.get(mid) || {}).playFirst ? 'play-first' : 'picks'} · ${D.chars[U.char].name} accent`, labPlaylist(mid).map((t) => ({ i: t.i, tag: `${vlabel(VOICE.get(t.voice))} · ${t.line}` }))); break }
      case 'stop': stop(); break
      case 'tovoices': { const t = $('#vt'); window.scrollTo({ top: Math.max(0, window.scrollY + t.getBoundingClientRect().top - 60), behavior: reduceMotion() ? 'auto' : 'smooth' }); break }
      case 'vprev': stepVoice(-1); break
      case 'vnext': stepVoice(1); break
      case 'jump': { const g = $('#g-' + b.dataset.line); if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' }); break }
      case 'clamp': { const p = b.previousElementSibling; p.classList.toggle('open'); b.textContent = p.classList.contains('open') ? 'less' : 'more'; break }
      case 'export': download(); break
      case 'copy': copy(); break
      case 'import': $('#importf').click(); break
    }
    if (b.blur) b.blur()
  }
  document.addEventListener('click', onClick)
  let vnoteT
  document.addEventListener('input', (e) => {
    const key = e.target.dataset && e.target.dataset.vnote
    if (key == null) return
    const v = VKEY.get(key)
    const r = Object.assign({}, R.voices[key])
    const val = e.target.value.replace(/\s+/g, ' ').trimStart()
    if (val) r.note = val; else delete r.note
    if (r.score || r.note) R.voices[key] = Object.assign(r, { at: new Date().toISOString(), char: v.char, label: vlabel(v) }); else delete R.voices[key]
    clearTimeout(vnoteT); vnoteT = setTimeout(saveR, 250)
  })
  document.addEventListener('focusout', (e) => { if (e.target.dataset && e.target.dataset.vnote != null) { clearTimeout(vnoteT); saveR() } })
  const setMode = (m) => { if (mode !== m) { mode = m; renderDock() } }
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('#vt')) setMode('table'); else if (e.target.closest('#vp')) setMode('samples') }, true)
  document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('#vt')) setMode('table') })
  app.addEventListener('change', (e) => {
    if (e.target.dataset.f === 'picks') { U.picks = e.target.checked; saveU(); renderPanel(); e.target.blur() }
    if (e.target.dataset.f === 'accent') { U.accent = e.target.checked; saveU(); renderTable(); renderCrumb(); e.target.blur() }
    if (e.target.dataset.f === 'rated') { U.rated[U.char] = e.target.checked; saveU(); renderTable(); renderCrumb(); e.target.blur() }
    if (e.target.id === 'importf' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = '' }
  })
  app.addEventListener('mousedown', (e) => {
    const tr = e.target.closest('#track')
    if (!tr || !player || cur == null || player.dataset.i !== String(cur) || !isFinite(player.duration)) return
    const rc = tr.getBoundingClientRect()
    player.currentTime = Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)) * player.duration
  })
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase()
    if (tag === 'textarea' || (tag === 'input' && e.target.type !== 'checkbox')) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key
    if (k === 'Enter' && e.target.matches && e.target.matches('tr.v')) { mode = 'samples'; selectVoice(e.target.dataset.v, true); e.preventDefault(); return }
    const dig = /^(?:Digit|Numpad)([0-5])$/.exec(e.code || '')
    if (dig && (mode === 'table' || e.shiftKey)) {
      const n = +dig[1]
      const vid = mode === 'table' && !e.shiftKey ? ((last && last.kind === 'row' && last.vid) || pv) : U.voice[U.char]
      const v = vid && VOICE.get(vid)
      if (!v) toast(mode === 'table' ? 'Play a row (▶) first: the keys rate the voice that is playing' : 'Choose a voice first')
      else setVerdict(v, n, 'key')
      e.preventDefault(); return
    }
    let used = true
    if (mode === 'table' && (k === 'ArrowDown' || k === 'j')) rowStep(1)
    else if (mode === 'table' && (k === 'ArrowUp' || k === 'k')) rowStep(-1)
    else if (mode === 'table' && k === 'Enter') { const vid = (last && last.kind === 'row' && last.vid) || pv; if (vid) { mode = 'samples'; selectVoice(vid, true, true) } else used = false }
    else if (k === ' ') toggle()
    else if (k === 'j' || k === 'ArrowDown' || k === 'ArrowRight') step(1)
    else if (k === 'k' || k === 'ArrowUp' || k === 'ArrowLeft') step(-1)
    else if (/^[1-5]$/.test(k)) score(cur, +k)
    else if (k === '0') { if (cur != null) setRating(cur, { score: 0 }) }
    else if (k === 's' || k === 'S') star(cur)
    else if (k === 'p' || k === 'P') playAll()
    else if (k === '[') stepVoice(-1)
    else if (k === ']') stepVoice(1)
    else if (k === 'Escape') stop()
    else used = false
    if (used) e.preventDefault()
  })
  document.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault() })
  window.addEventListener('hashchange', () => { const c = U.char, v = U.voice[c]; readHash(); if (U.char !== c || U.voice[U.char] !== v) { stop(); cur = null; saveU(); renderAll(); if (U.voice[U.char] && /^#[a-z]+\/./.test(location.hash)) toSamples(false) } })

  function renderAll() { renderChars(); renderTable(); renderPanel(); renderDock(); renderCrumb(); updateTally(); crumbVisibility() }
  window.__bakeoff = { D, R, U, VKEY, setVerdict, get PL() { return PL }, get cur() { return cur }, get SEQ() { return SEQ }, get PSEQ() { return PSEQ }, get last() { return last }, get mode() { return mode }, previewOf, cmpLine, get visible() { return visible }, player: null, summary }
  writeHash()
  renderAll()
  renderNotes()
  if (hashNamesVoice && U.voice[U.char]) toSamples(true, true)
})()
