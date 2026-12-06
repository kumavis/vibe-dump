#!/usr/bin/env node
// Audition page for the POUR DECISIONS voice bake-off: character -> voice -> samples.
//
//   node tools/voice/lab/page/build.mjs            -> podcast/review/voices/index.html
//   options: --out FILE   --root DIR (voices folder, default podcast/review/voices)
//
// Reads lines.json, every <root>/<model>/manifest.json and the WAV headers/samples at build time and
// inlines the data (no fetch(), works from file:// too). One uniform pass makes the labs comparable:
// WER is recomputed from each take's stored ASR transcript (wer.mjs), pace and loudness range are
// computed from the audio itself. Folders without a manifest yet show as "in progress".
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { align, EQUIV_NOTES, NAME_SLOTS } from './wer.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PKG = path.resolve(HERE, '../../../..')
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const ROOT = path.resolve(opt('--root', path.join(PKG, 'podcast/review/voices')))
const OUT = path.resolve(opt('--out', path.join(ROOT, 'index.html')))
// Bronze processing is applied after a voice is chosen, so by default the page leaves out the bronze-synth
// lab and every take that went through the show FX chain. --with-bronze brings them back unchanged.
const WITH_BRONZE = args.includes('--with-bronze')
const PROCESSORS = new Set(['bronze-synth'])
// Voices the client has rejected: tools/voice/lab/page/exclude.json (same stable key as the verdicts).
let EXCLUDE = null
const excluded = (key) => { if (!EXCLUDE) { try { EXCLUDE = new Map((JSON.parse(fs.readFileSync(path.join(HERE, 'exclude.json'), 'utf8')).voices || []).map((x) => [x.key, x.why || 'excluded'])) } catch (e) { EXCLUDE = new Map() } } return EXCLUDE.get(key) }
const isFx = (s) => !!(s && ((s.settings && s.settings.fx === true) || /show-fx|bronze/i.test([s.variant, s.voice, s.file].map(str).join(' '))))

const ORDER = ['kokoro', 'chatterbox', 'orpheus', 'dia', 'fish-s2', 'bronze-synth']
const EXPECTED = ORDER.slice(1)
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v) ? +v : null))
const str = (v) => (v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v))
const mean = (a) => { a = a.filter((x) => x != null); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null }
const median = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 }
const rd = (v, d = 2) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d)
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ------------------------------------------------------------------ lines
const L = readJSON(path.join(ROOT, 'lines.json'))
const LINES = []
for (const l of L.lines) LINES.push({ id: l.id, char: l.speaker, text: l.text, ref: l.say || l.text, direction: l.direction || '' })
for (const d of L.dialogues || []) LINES.push({ id: d.id, char: 'dialogue', text: d.turns.map((t) => `${t.speaker.toUpperCase()}: ${t.text}`).join('  '),
  turns: d.turns, ref: d.turns.map((t) => t.say || t.text).join(' '), direction: d.direction || '' })
const LINE = new Map(LINES.map((l) => [l.id, l]))
const charOf = (speaker, lineId) => (LINE.get(lineId) ? LINE.get(lineId).char : speaker === 'both' ? 'dialogue' : speaker)

// ------------------------------------------------------------------ audio (duration + loudness range from the file)
function audioStats(file) {
  let b
  try { b = fs.readFileSync(file) } catch (e) { return null }
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') return { seconds: null, lr: null }
  let p = 12, fmt = null, data = null
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4)
    if (id === 'fmt ') fmt = { tag: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) }
    if (id === 'data') { data = { off: p + 8, len: Math.min(sz, b.length - p - 8) }; break }
    p += 8 + sz + (sz & 1)
  }
  if (!fmt || !data) return { seconds: null, lr: null }
  const bps = fmt.bits / 8, frame = bps * fmt.ch, n = Math.floor(data.len / frame)
  const rdS = fmt.tag === 3 && fmt.bits === 32 ? (o) => b.readFloatLE(o)
    : fmt.bits === 16 ? (o) => b.readInt16LE(o) / 32768
      : fmt.bits === 24 ? (o) => b.readIntLE(o, 3) / 8388608
        : fmt.bits === 32 ? (o) => b.readInt32LE(o) / 2147483648 : null
  const seconds = n / fmt.sr
  if (!rdS) return { seconds, lr: null }
  // loudness range: 100 ms RMS frames (hop 50 ms), frames within 40 dB of the loudest, p95 - p10
  const W = Math.round(0.1 * fmt.sr), H = Math.round(0.05 * fmt.sr), lv = []
  const sq = new Float64Array(n + 1)
  for (let i = 0; i < n; i++) { const v = rdS(data.off + i * frame); sq[i + 1] = sq[i] + v * v }
  for (let i = 0; i + W <= n; i += H) lv.push(10 * Math.log10((sq[i + W] - sq[i]) / W + 1e-12))
  if (lv.length < 5) return { seconds, lr: null }
  const mx = Math.max(...lv), g = lv.filter((x) => x > mx - 40).sort((x, y) => x - y)
  const q = (f) => g[Math.min(g.length - 1, Math.max(0, Math.round(f * (g.length - 1))))]
  return { seconds, lr: q(0.95) - q(0.1) }
}

// ------------------------------------------------------------------ how each lab used voice / variant
const PRETTY = {
  'fish-s2': { ding: 'clone of bm_lewis', 'ding-george': 'clone of bm_george', yi: 'clone of bf_isabella', 'yi-emma': 'clone of bf_emma' },
  dia: { 'cast-lewis': 'prompted with bm_lewis', 'alt-george': 'prompted with bm_george', 'cast-isabella': 'prompted with bf_isabella',
    'alt-emma': 'prompted with bf_emma', cast: 'cast prompt pair (lewis + isabella)', alt: 'alt prompt pair (george + emma)' },
  orpheus: { leo: 'leo (built-in)', zac: 'zac (built-in)', leah: 'leah (built-in)', mia: 'mia (built-in)', 'leo+leah': 'leo + leah (built-in)' },
  kokoro: { bm_lewis: 'bm_lewis (show cast)', bf_isabella: 'bf_isabella (show cast)', 'bm_lewis+bf_isabella': 'bm_lewis + bf_isabella (show cast)' },
}
// Mandarin-accent experiments: samples with "accent" set. The method slug becomes a plain-words badge.
const ACCENT_METHODS = { 'zh-voice': 'Mandarin voice', 'zh-ref-clone': 'cloned from Mandarin reference', 'zh-names': 'names in Mandarin', 'zh-blend': 'blend' }
const methodLabel = (m) => ACCENT_METHODS[m] || String(m || 'other').replace(/^zh-/, '').replace(/-/g, ' ')
const BRONZE_DESIGN = { 'kokoro-dry': 'no processing (the dry input)', vocoder: 'vocoder design', formant: 'formant design', physical: 'physical design', hybrid: 'hybrid design' }
const MODEL_SHORT = { kokoro: 'Kokoro', chatterbox: 'Chatterbox', orpheus: 'Orpheus', dia: 'Dia', 'fish-s2': 'Fish S2 Pro', 'bronze-synth': 'Bronze synth' }

// -> { engine (column label), name (voice), group: 'tts'|'bronze', chip (variant filter label), extra chips }
function classify(model, s) {
  const voice = str(s.voice), variant = str(s.variant)
  if (model === 'chatterbox') {
    const [eng, ...rest] = variant.split(' / ')
    return { ekey: eng, raw: voice, engine: eng === 'chatterbox-turbo' ? 'Chatterbox Turbo' : 'Chatterbox', name: voice.replace(/^\w+ \((.*)\)$/, '$1').replace(/^ding \+ yi clones$/, 'ding + yi clones').replace(/^clone of Kokoro /, 'clone of ').replace(/ cast clip$/, ' (cast clip)'), group: 'tts', chip: rest.join(' / ') || variant }
  }
  if (model === 'bronze-synth') {
    const m = /^(.*?)-a([\d.]+)(.*)$/.exec(voice)
    const design = m ? m[1] : voice
    const extra = m && m[3] ? m[3].replace(/^-/, '') : ''
    const chip = design === 'kokoro-dry' ? 'amount 0' : `amount ${m ? m[2] : '?'}${extra === 'nolid' ? ' · lid off' : extra ? ' · ' + extra : ''}`
    return { ekey: '', raw: design, engine: 'Bronze over Kokoro', name: BRONZE_DESIGN[design] || design, group: 'bronze', chip, design }
  }
  const pretty = (PRETTY[model] || {})[voice]
  return { ekey: '', raw: voice, engine: MODEL_SHORT[model] || model, name: pretty || voice || '(unnamed voice)', group: 'tts', chip: variant || '—' }
}

function settingsSummary(st) {
  if (!st || typeof st !== 'object') return ''
  const keep = ['seed', 'temperature', 'exaggeration', 'cfg_weight', 'cfg_scale', 'top_p', 'speed', 'amount', 'quant', 'emotion_keys']
  const short = { temperature: 'temp', exaggeration: 'exag', cfg_weight: 'cfg', cfg_scale: 'cfg', emotion_keys: 'emotion' }
  return keep.filter((k) => st[k] != null && st[k] !== '' && !(Array.isArray(st[k]) && !st[k].length))
    .slice(0, 4).map((k) => `${short[k] || k} ${Array.isArray(st[k]) ? st[k].join('+') : st[k]}`).join(' · ')
}

function badges(m) {
  const lic = m.license || '', all = [m.title, m.license, m.controls, m.verdict, m.notes].join(' ')
  const out = []
  if (/non-?commercial|research licen[cs]e/i.test(lic)) out.push(['non-commercial', 'bad', 'Commercial use needs a separate paid licence (see licence)'])
  if (/retired/i.test(lic)) out.push(['retired upstream', 'warn', 'Upstream project is no longer maintained'])
  if (/watermark/i.test(lic)) out.push(['watermarked', 'info', 'Every output carries an inaudible watermark'])
  if (/llama/i.test(lic)) out.push(['Llama licence terms', 'warn', 'Fine-tuned from Llama 3.2: its community licence arguably still applies'])
  if (/all American|no British/i.test(all)) out.push(['American voices only', 'warn', 'No British voice in the built-in list'])
  if (/not the official/i.test(m.title || '')) out.push(['unofficial 8-bit build', 'info', 'Community quantisation, not the official checkpoint'])
  if (m.id === 'bronze-synth') out.push(['processor, not a voice', 'info', 'Processes the Kokoro cast voices'])
  if (m.id === 'kokoro') out.push(['current show voice', 'base', 'The baseline everything is compared against'])
  return out
}

// ------------------------------------------------------------------ collect
const rel = (abs) => path.relative(path.dirname(OUT), abs).split(path.sep).map(encodeURIComponent).join('/')
const parseName = (f) => { const m = /^([^_]+)__(.+?)__t(\d+)\.(wav|mp3|flac|ogg|m4a)$/i.exec(f); return m ? { line: m[1], voice: m[2], take: +m[3] } : null }
const AUDIO = /\.(wav|mp3|flac|ogg|m4a)$/i

const dirs = fs.existsSync(ROOT) ? fs.readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[._]/.test(e.name)).map((e) => e.name) : []
dirs.sort((a, b) => ((ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99)) || a.localeCompare(b))

const models = [], takes = [], warnings = [], disagreements = [], hidden = []
for (const id of dirs) {
  const dir = path.join(ROOT, id)
  if (!WITH_BRONZE && PROCESSORS.has(id)) {
    let n = 0
    try { const mm = readJSON(path.join(dir, 'manifest.json')); for (const s of mm.samples || []) if (s && s.file) { hidden.push({ k: `${id}/${s.file}`, model: id, file: s.file, reason: 'bronze processing (hidden until a voice is chosen)' }); n++ } } catch (e) { /* in progress */ }
    continue
  }
  const wavs = fs.readdirSync(dir).filter((f) => AUDIO.test(f))
  const mf = path.join(dir, 'manifest.json')
  const m = { id, short: MODEL_SHORT[id] || id, status: 'ready', title: id, problems: [] }
  let man = null
  if (fs.existsSync(mf)) { try { man = readJSON(mf) } catch (e) { m.status = 'error'; m.problems.push(`manifest.json does not parse: ${e.message}`) } }
  else m.status = 'progress'
  if (man && typeof man === 'object') {
    for (const k of ['title', 'source', 'license', 'runtime', 'controls', 'verdict', 'notes', 'accent_notes']) m[k] = str(man[k]) || (k === 'title' ? id : '')
    // a machine-readable play-first list, if a lab provides one (none do yet): accent_play_first: ["file.wav", ...]
    const pf = man.accent_play_first || man.play_first
    m.playFirst = Array.isArray(pf) ? pf.map((f) => (typeof f === 'string' ? f : f && f.file)).filter(Boolean) : null
    for (const k of ['disk_gb', 'rtf', 'peak_ram_gb']) m[k] = num(man[k])
  }
  m.badges = badges(m)
  models.push(m)
  const listed = new Set()
  const raw = man && Array.isArray(man.samples) ? man.samples : []
  const push = (s, file, fromName) => {
    const abs = path.resolve(dir, file)
    const pn = parseName(path.basename(file)) || {}
    const lineId = str(s.line) || pn.line || '?'
    const ln = LINE.get(lineId)
    const char = charOf(str(s.speaker), lineId)
    const c = classify(id, fromName ? { voice: pn.voice || file, variant: '' } : s)
    const accent = str(s.accent)
    const method = accent ? (str(s.accent_method) || 'zh-other') : ''
    if (accent) { c.group = 'accent'; c.name = c.name.replace(/^zh\s*·\s*/i, '') }
    // accent rows add the method to the stable key (a voice can appear under two methods); main keys are unchanged
    const vkey = [char, id, c.ekey, c.raw].join('|') + (accent ? '|' + method : '')
    const why = excluded(vkey)
    if (why) { hidden.push({ k: `${id}/${file}`, model: id, file, vkey, reason: `voice excluded: ${why}` }); return }
    const au = fs.existsSync(abs) ? audioStats(abs) : null
    const asr = str(s.asr)
    const a = ln && asr ? align(ln.ref, asr, str(s.sent)) : null
    const seconds = (au && au.seconds) || num(s.seconds)
    const labWer = num(s.wer)
    const problems = []
    if (s.ok === false || (Array.isArray(s.issues) && s.issues.length)) problems.push(...(s.issues && s.issues.length ? s.issues : ['lab marked not ok']))
    if (Array.isArray(s.flags)) problems.push(...s.flags)
    else if (s.flags) problems.push(str(s.flags))
    if (s.flag) problems.push(str(s.flag))
    const rtf = num(s.rtf) != null ? num(s.rtf) : num(s.compute_s) != null && seconds ? num(s.compute_s) / seconds : null
    const t = {
      i: takes.length, k: `${id}/${file}`, model: id, file, url: rel(abs), line: lineId, char,
      engine: c.engine, vname: c.name, group: c.group, chip: c.chip, take: pn.take || null,
      vkey,
      settings: s.settings && typeof s.settings === 'object' ? s.settings : null, ss: settingsSummary(s.settings), sent: str(s.sent),
      seconds: rd(seconds, 2), asr, wer: a ? rd(a.wer, 3) : null, labWer,
      ops: a ? a.ops.map((o) => (o.op === 'ok' ? o.hyp : o.op === 'sub' ? ['s', o.ref, o.hyp] : o.op === 'del' ? ['d', o.ref] : o.op === 'name' ? ['n', o.ref, o.hyp] : ['i', o.hyp])) : null,
      accent, method, names: a && a.names.length ? a.names : undefined,
      enIds: [...new Set((str(s.voice) + ' ' + str(s.settings && s.settings.voice)).match(/\b[ab][mf]_[a-z]+/g) || [])],
      wpm: ln && seconds ? rd(60 * (a ? a.nref : ln.ref.split(/\s+/).length) / seconds, 0) : null,
      lr: au && au.lr != null ? rd(au.lr, 1) : null,
      f0: num(s.f0_hz), f0sd: num(s.f0_std_st), rtf: rtf != null ? rd(rtf, 2) : null,
      pick: s.pick === true, problems, rerolls: num(s.rerolls) || 0, missing: !au, unconfirmed: !!fromName, unknownLine: !ln,
    }
    if (t.missing) m.problems.push(`missing file: ${file}`)
    if (!ln) m.problems.push(`unknown line id "${lineId}" (${file})`)
    if (t.wer != null && labWer != null && Math.abs(t.wer - labWer) > 0.15) disagreements.push({ model: id, file, lab: labWer, page: t.wer, asr })
    takes.push(t)
  }
  raw.forEach((s, i) => {
    if (!s || typeof s !== 'object') return
    const file = str(s.file)
    if (!file) { m.problems.push(`sample #${i + 1} has no file`); return }
    listed.add(file)
    if (!WITH_BRONZE && isFx(s)) { hidden.push({ k: `${id}/${file}`, model: id, file, reason: 'show FX applied (hidden until a voice is chosen)' }); return }
    push(s, file, false)
  })
  const orphans = wavs.filter((f) => !listed.has(f))
  if (m.status !== 'ready') for (const f of orphans) push({}, f, true)
  else if (orphans.length) m.problems.push(`${orphans.length} audio file(s) on disk not listed in the manifest`)
  if (m.problems.length) warnings.push(`${id}: ${m.problems.length} problem(s), e.g. ${m.problems[0]}`)
}

// ------------------------------------------------------------------ voices = (character, model engine, voice name)
const vmap = new Map()
for (const t of takes) {
  if (t.unknownLine) continue
  if (!vmap.has(t.vkey)) {
    let vid = `${t.char}--${slug(t.engine)}--${slug(t.vname)}`
    if (t.accent) vid = `${t.char}--zh--${slug(t.method)}--${slug(t.engine)}--${slug(t.vname)}`
    while ([...vmap.values()].some((x) => x.id === vid)) vid += '-x'
    vmap.set(t.vkey, { id: vid, key: t.vkey, char: t.char, model: t.model, engine: t.engine, name: t.vname, group: t.group, takes: [], ...(t.accent ? { accent: t.accent, method: t.method, methodLabel: methodLabel(t.method) } : {}) })
  }
  const v = vmap.get(t.vkey)
  v.takes.push(t.i)
  t.voice = v.id
}
const lineOrder = new Map(LINES.map((l, i) => [l.id, i]))
const voices = [...vmap.values()]
for (const v of voices) {
  const ts = v.takes.map((i) => takes[i]).filter((t) => !t.missing)
  v.takes.sort((a, b) => (lineOrder.get(takes[a].line) - lineOrder.get(takes[b].line)) || takes[a].chip.localeCompare(takes[b].chip) || (takes[a].take || 0) - (takes[b].take || 0) || takes[a].file.localeCompare(takes[b].file))
  const wers = ts.map((t) => t.wer).filter((x) => x != null)
  const worst = ts.filter((t) => t.wer != null).sort((a, b) => b.wer - a.wer)[0]
  const m = models.find((x) => x.id === v.model)
  // compute seconds / audio seconds over all takes (a plain mean is skewed by sub-second lines)
  const rt = ts.filter((t) => t.rtf != null && t.seconds)
  const takeRtf = rt.length ? rt.reduce((s, t) => s + t.rtf * t.seconds, 0) / rt.reduce((s, t) => s + t.seconds, 0) : null
  const perLine = LINES.filter((l) => l.char === v.char).map((l) => {
    const w = ts.filter((t) => t.line === l.id).map((t) => t.wer).filter((x) => x != null)
    return { line: l.id, n: w.length, intel: w.length ? rd(Math.max(0, 100 * (1 - mean(w))), 1) : null }
  })
  v.stats = {
    n: ts.length, nWer: wers.length,
    intel: wers.length ? rd(Math.max(0, 100 * (1 - mean(wers))), 1) : null,
    werMean: wers.length ? rd(mean(wers), 3) : null,
    worst: worst ? { wer: worst.wer, line: worst.line, i: worst.i } : null,
    f0: v.char === 'dialogue' ? null : rd(median(ts.map((t) => t.f0)), 0),
    f0sd: v.char === 'dialogue' ? null : rd(mean(ts.map((t) => t.f0sd)), 2),
    lr: rd(mean(ts.map((t) => t.lr)), 1), wpm: rd(mean(ts.map((t) => t.wpm)), 0),
    rtf: takeRtf != null ? rd(takeRtf, 2) : m && m.rtf != null ? m.rtf : null, rtfSrc: takeRtf != null ? 'takes' : 'model',
    problems: ts.filter((t) => t.problems.length).length, rerolls: ts.reduce((s, t) => s + t.rerolls, 0),
    picks: ts.filter((t) => t.pick).length, perLine,
    chips: [...new Set(v.takes.map((i) => takes[i].chip))],
  }
  v.status = m ? m.status : 'ready'
  // a row whose takes are mostly flagged by the lab is a failed experiment (kept, marked, sorted last)
  if (v.accent) v.failed = ts.length >= 3 && ts.filter((t) => t.problems.length).length > ts.length / 2
}
// accent row -> plain main voice it is a variant of: same lab, character and engine, sharing an English Kokoro
// voice id (bm_lewis, bf_isabella...) in the manifest voice / settings.voice fields or the row label. Ambiguous -> none.
const enIdsOf = (v) => new Set([...v.takes.flatMap((i) => takes[i].enIds), ...((v.name.match(/\b[ab][mf]_[a-z]+/g)) || [])])
for (const v of voices.filter((x) => x.accent)) {
  const ids = enIdsOf(v)
  if (!ids.size) continue
  const cands = voices.filter((x) => !x.accent && x.group === 'tts' && x.model === v.model && x.char === v.char && x.engine === v.engine && [...enIdsOf(x)].some((i) => ids.has(i)))
  if (cands.length === 1) v.pair = cands[0].id
}

for (const m of models) if (m.playFirst) m.playFirst = m.playFirst.filter((f) => takes.some((t) => t.model === m.id && t.file === f))
const data = {
  built: new Date().toISOString(), withBronze: WITH_BRONZE, hidden, nameSlots: NAME_SLOTS.map((n) => `${n.zh} ↔ ${n.en}`), accentMethods: ACCENT_METHODS, lines: LINES, models, voices, takes, equivNotes: EQUIV_NOTES,
  pending: EXPECTED.filter((id) => !models.some((m) => m.id === id) && (WITH_BRONZE || !PROCESSORS.has(id)) && !fs.existsSync(path.join(ROOT, id))),
  chars: {
    ding: { name: 'DING', blurb: 'The cauldron — slow, pompous palace insider; deep, grand, older male.', full: L.characters && L.characters.ding },
    yi: { name: 'YI', blurb: 'The wine box — quick, gossipy, sharp; bright, fast female.', full: L.characters && L.characters.yi },
    dialogue: { name: 'Dialogue', blurb: 'Both hosts together: the x1 / x2 two-voice scenes.', full: '' },
  },
}

// ------------------------------------------------------------------ emit
const css = fs.readFileSync(path.join(HERE, 'style.css'), 'utf8')
const js = fs.readFileSync(path.join(HERE, 'client.js'), 'utf8')
const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16))
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="data:,">
<title>Voice Bake-off — POUR DECISIONS</title>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script id="data" type="application/json">${json}</script>
<script>${js}</script>
</body>
</html>
`
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, html)

console.log(`${path.relative(PKG, OUT)}  ${(html.length / 1024).toFixed(0)} KB  ${models.length} model folder(s), ${takes.length} takes, ${voices.length} voice rows`)
for (const ch of ['ding', 'yi', 'dialogue']) {
  console.log(`\n${ch.toUpperCase()}`)
  for (const v of voices.filter((x) => x.char === ch).sort((a, b) => (a.group > b.group) - (a.group < b.group) || (b.stats.intel ?? -1) - (a.stats.intel ?? -1))) {
    const s = v.stats
    console.log(`  ${(v.engine + ' · ' + v.name).padEnd(62)} n${String(s.n).padStart(3)}  intel ${s.intel == null ? '  —  ' : s.intel.toFixed(1).padStart(5)}  worst ${s.worst ? (s.worst.wer * 100).toFixed(0).padStart(3) + '% ' + s.worst.line : '—'}  f0 ${s.f0 ?? '—'}  mov ${s.f0sd ?? '—'}  lr ${s.lr ?? '—'}  wpm ${s.wpm ?? '—'}  rtf ${s.rtf ?? '—'}  prob ${s.problems}${s.rerolls ? ' reroll ' + s.rerolls : ''}`)
  }
}
if (data.pending.length) console.log(`\nnot yet delivered: ${data.pending.join(', ')}`)
if (hidden.length) {
  const by = {}
  for (const h of hidden) { const r = h.reason.replace(/ \(.*$/, ''); const k = `${h.model} — ${r}`; by[k] = (by[k] || 0) + 1 }
  console.log('\nhidden from the page:'); for (const [k, n] of Object.entries(by)) console.log(`  ${n.toString().padStart(3)}  ${k}`)
}
for (const ch of ['ding', 'yi', 'dialogue']) {
  const main = voices.filter((v) => v.char === ch && !v.accent), acc = voices.filter((v) => v.char === ch && v.accent)
  console.log(`${ch}: ${main.length} voices, ${main.reduce((a, v) => a + v.takes.length, 0)} takes  +  ${acc.length} accent rows, ${acc.reduce((a, v) => a + v.takes.length, 0)} takes${acc.some((v) => v.failed) ? ` (${acc.filter((v) => v.failed).length} failed)` : ''}`)
}
for (const v of voices.filter((x) => x.pair)) console.log(`  A/B pair: ${v.engine} · ${v.name} [${v.method}] <-> ${voices.find((x) => x.id === v.pair).name}`)
for (const m of models.filter((x) => x.accent_notes)) console.log(`  ${m.id}: accent notes ${m.accent_notes.length} chars; machine-readable play-first: ${m.playFirst ? m.playFirst.length + ' takes' : 'none'}`)
for (const w of warnings) console.log('warning: ' + w)
if (args.includes('--disagreements')) for (const d of disagreements) console.log(`WER differs: ${d.model} ${d.file} lab ${d.lab} page ${d.page} | ${d.asr}`)
else if (disagreements.length) console.log(`${disagreements.length} takes where the recomputed WER differs from the lab's by > 0.15 (run with --disagreements)`)
