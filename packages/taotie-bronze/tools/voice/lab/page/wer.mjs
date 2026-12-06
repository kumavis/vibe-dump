// One WER for every lab: the stored ASR transcript vs the spoken reference from lines.json.
// Same normaliser on both sides, then a short, explicit equivalence list for this show.

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function numWords(n) {
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '')
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '')
  if (n < 1e6) return numWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numWords(n % 1000) : '')
  return String(n)
}

// Non-speech the ASR sometimes writes down for a directed laugh/sigh/throat-clear. Dropped from the
// transcript only when the reference does not contain the same word.
export const INTERJECTIONS = ['ha', 'haha', 'hahaha', 'heh', 'hm', 'hmm', 'mm', 'mhm', 'h', 'uh', 'um', 'ah', 'ahh', 'oh', 'ugh', 'huh', 'pfft', 'tsk', 'ahem']

// Equivalences, applied to both sides. Each is something Parakeet cannot hear the difference of,
// or a respelling we fed the TTS on purpose. Kept short; see EQUIV_NOTES on the page.
export const EQUIV = [
  // [canonical, variants...]  (multi-word variants are matched as phrases)
  ['wu', 'woo'],                 // Mother Wu: `say` respells it Woo; ASR writes Wu
  ['zhou', 'joe', 'jo'],         // the Zhou: `say` respells it Joe
  ['meat', 'meet'],              // "Meat side" — homophone
  ['meat side', 'meatside'],     // compound written as one word
  ['every one', 'everyone'],     // "Every one." — homophone
  ['generals', "general's"],     // possessive spelling, same sound
  // "cry into me": Parakeet transcribes the SAME Kokoro audio both ways (kokoro/y3 dry -> "cry into",
  // bronze-synth/y3 kokoro-dry input -> "crying to"), so it can't separate them; not a performance error.
  ['cry into', 'crying to', 'cryin to', 'crying into', 'cryin into'],
]
export const EQUIV_NOTES = [
  'Wu = Woo (the TTS was fed the respelling "Woo")',
  'Zhou = Joe (respelling fed to the TTS)',
  'meat = meet, "meat side" = "meatside" (homophone / compound)',
  'every one = everyone, generals = general\'s (homophones)',
  '"cry into" = "crying to" (the ASR transcribed the same Kokoro y3 recording both ways when it was checked twice, so it cannot tell them apart)',
  'laugh/sigh noises written as words (ha, hm, uh, oh…) are ignored unless the line contains that word',
]

export function tokens(s) {
  s = String(s || '')
  s = s.replace(/\[[^\]]*\]/g, ' ')            // [S1], [pause], [laughing]
  s = s.replace(/<\|[^|]*\|>/g, ' ')            // <|speaker:0|>
  s = s.replace(/<[^>]{1,20}>/g, ' ')           // <laugh>
  s = s.replace(/\((?:laughs?|chuckles?|sighs?|clears throat|exhales?|coughs?|gasps?|inhales?|groans?|whispers?)\)/gi, ' ')
  s = s.toLowerCase().replace(/[’‘`]/g, "'")
  s = s.replace(/(\d),(\d{3})/g, '$1$2')
  s = s.replace(/\d+/g, (d) => ' ' + numWords(+d) + ' ')
  s = s.replace(/(\w)our\b/g, '$1or')           // rumour/rumor
  s = s.replace(/[-–—/]/g, ' ')
  s = s.replace(/[^a-z0-9' ]+/g, ' ')
  let w = s.split(/\s+/).map((x) => x.replace(/^'+|'+$/g, '')).filter(Boolean)
  w = w.join(' ')
  for (const [canon, ...vars] of EQUIV) for (const v of vars) w = (' ' + w + ' ').replace(new RegExp(' ' + v + ' ', 'g'), ' ' + canon + ' ').trim()
  return w.split(' ').filter(Boolean)
}

// "Names in Mandarin" takes: the lab sent these script words as Chinese characters on purpose, so the recogniser
// cannot spell them in English. When the sent text contains the characters, the matching reference words become
// name slots that any single recognised word fills (shown in the transcript, never scored as wrong).
export const NAME_SLOTS = [
  { zh: '母戊', re: /\bmother\s+w(?:oo|u)\b/i, en: 'Mother Wu / Woo (heard as e.g. "Mu Wu")' },
  { zh: '周', re: /\b(?:zhou|joe)\b/i, en: 'Zhou / Joe (heard as e.g. "Jo")' },
  { zh: '鼎', re: /\bding\b/i, en: 'Ding (heard as e.g. "Ling", "being")' },
]
export function nameSlots(refText, sentText) {
  let ref = String(refText || ''), used = []
  for (const n of NAME_SLOTS) if (String(sentText || '').includes(n.zh) && n.re.test(ref)) {
    ref = ref.replace(n.re, (m) => m.split(/\s+/).map((w) => 'zzname' + w.toLowerCase().replace(/[^a-z]/g, '')).join(' '))
    used.push(n.zh)
  }
  return { ref, used }
}

// Levenshtein alignment -> {wer, ops:[{op:'ok'|'sub'|'del'|'ins'|'name', ref, hyp}]}
export function align(refText, hypText, sentText) {
  const ns = nameSlots(refText, sentText)
  refText = ns.ref
  const same = (a, b) => a === b || (a.startsWith('zzname') && !!b)
  const r = tokens(refText)
  let h = tokens(hypText)
  const rs = new Set(r)
  h = h.filter((x) => !(INTERJECTIONS.includes(x) && !rs.has(x)))
  const n = r.length, m = h.length
  const D = Array.from({ length: n + 1 }, (_, i) => { const a = new Array(m + 1).fill(0); a[0] = i; return a })
  for (let j = 0; j <= m; j++) D[0][j] = j
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (same(r[i - 1], h[j - 1]) ? 0 : 1))
  const ops = []
  let i = n, j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (same(r[i - 1], h[j - 1]) ? 0 : 1)) { ops.push({ op: r[i - 1].startsWith('zzname') ? 'name' : r[i - 1] === h[j - 1] ? 'ok' : 'sub', ref: r[i - 1].replace(/^zzname/, ''), hyp: h[j - 1] }); i--; j-- }
    else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { ops.push({ op: 'del', ref: r[i - 1].replace(/^zzname/, '') }); i-- }
    else { ops.push({ op: 'ins', hyp: h[j - 1] }); j-- }
  }
  ops.reverse()
  return { wer: n ? D[n][m] / n : (m ? 1 : 0), ops, nref: n, names: ns.used }
}
