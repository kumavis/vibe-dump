// Emotion presets: pose biases held while a line is spoken (or, if directed,
// while listening). Values are deltas added to the rest pose. Modifiers:
//   jawGain  scales lip-sync opening   life   scales automatic motion (blinks/gaze/breath/nods)
//   jitter   adds a nervous tremble    bounce adds a springy bob on loud syllables
export const EMOTIONS = {
  neutral: {},
  smug: { smile: 0.45, browL: 0.35, browR: -0.1, eyeWide: -0.4, blinkL: 0.2, blinkR: 0.2, leanZ: -0.15, leanX: 0.06, snout: 0.1, jawGain: 0.85 },
  angry: { browTilt: 0.9, browL: -0.45, browR: -0.45, eyeWide: 0.2, smile: -0.45, snout: 0.6, leanZ: 0.2, squash: -0.05, jawGain: 1.25, bounce: 0.6 },
  sad: { browTilt: -0.8, browL: 0.1, browR: 0.1, smile: -0.6, eyeWide: -0.15, blinkL: 0.2, blinkR: 0.2, gazeY: -0.3, leanZ: 0.15, squash: -0.08, jawGain: 0.7, life: 0.6 },
  surprised: { browL: 0.9, browR: 0.9, eyeWide: 0.9, jaw: 0.12, leanZ: -0.2, squash: 0.1, mouthWide: -0.4, jawGain: 1.1 },
  skeptical: { browL: 0.7, browR: -0.4, browTilt: 0.2, eyeWide: -0.3, smile: -0.15, leanZ: -0.1, leanX: -0.1, jawGain: 0.85 },
  delighted: { smile: 0.9, browL: 0.4, browR: 0.4, browTilt: -0.2, eyeWide: 0.2, squash: 0.08, mouthWide: 0.4, bounce: 1, jawGain: 1.1 },
  conspiratorial: { leanZ: 0.35, eyeWide: -0.45, browL: -0.2, browR: -0.2, smile: 0.3, snout: 0.15, jawGain: 0.6, life: 0.7, toPartner: 0.2 },
  deadpan: { eyeWide: -0.25, blinkL: 0.35, blinkR: 0.35, browL: -0.1, browR: -0.1, jawGain: 0.6, life: 0.3 },
  panicked: { eyeWide: 1, browL: 0.8, browR: 0.8, browTilt: -0.6, smile: -0.5, mouthWide: 0.6, squash: -0.05, jitter: 0.5, jawGain: 1.3, life: 1.6 },
  pompous: { browL: 0.3, browR: 0.3, eyeWide: -0.2, smile: 0.2, leanZ: -0.25, squash: 0.12, snout: 0.2, jawGain: 1.05 },
  gleeful: { smile: 1, eyeWide: -0.5, browL: 0.3, browR: 0.3, squash: 0.06, mouthWide: 0.6, bounce: 1.2, jawGain: 1.15, life: 1.3 },
  indignant: { browL: 0.6, browR: 0.6, browTilt: 0.5, eyeWide: 0.5, smile: -0.5, leanZ: -0.3, squash: 0.15, snout: 0.4, jawGain: 1.2 },
  weary: { blinkL: 0.45, blinkR: 0.45, browTilt: -0.4, smile: -0.2, squash: -0.12, leanZ: 0.1, gazeY: -0.2, jawGain: 0.7, life: 0.5 },
}

// free-text emotions from scripts / voice.json → the nearest preset
const SYNONYMS = {
  smug: ['wry', 'sly', 'self-satisfied', 'knowing', 'superior', 'arch', 'teasing', 'sardonic', 'sarcastic', 'snide'],
  angry: ['furious', 'outraged', 'irate', 'annoyed', 'irritated', 'cross', 'heated', 'snappy', 'livid'],
  sad: ['mournful', 'melancholy', 'wistful', 'dejected', 'hurt', 'gloomy', 'sorrowful', 'lament'],
  surprised: ['shocked', 'astonished', 'amazed', 'stunned', 'startled', 'aghast'],
  skeptical: ['doubtful', 'dubious', 'unconvinced', 'suspicious', 'incredulous', 'wary'],
  delighted: ['happy', 'cheerful', 'excited', 'thrilled', 'enthusiastic', 'warm', 'bright', 'upbeat', 'chipper', 'giddy'],
  conspiratorial: ['whisper', 'whispering', 'secretive', 'hushed', 'gossipy', 'confidential', 'sotto'],
  deadpan: ['dry', 'flat', 'matter-of-fact', 'droll', 'unimpressed', 'bored', 'monotone'],
  panicked: ['panic', 'frantic', 'anxious', 'nervous', 'scared', 'afraid', 'alarmed', 'flustered', 'hysterical'],
  pompous: ['grand', 'grandiose', 'stately', 'ceremonial', 'lofty', 'authoritative', 'portentous', 'solemn', 'official', 'magisterial', 'booming'],
  gleeful: ['laughing', 'mischievous', 'cackling', 'impish', 'playful'],
  indignant: ['offended', 'affronted', 'scandalised', 'scandalized', 'huffy', 'defensive'],
  weary: ['tired', 'resigned', 'exasperated', 'sighing', 'fed up'],
}

/** Map a preset name or free-text emotion to a preset key. */
export function emotionKey(text) {
  if (!text) return 'neutral'
  const s = String(text).toLowerCase()
  if (EMOTIONS[s]) return s
  for (const t of Object.values(PUPPET_EMOTIONS)) if (t[s]) return s // a puppet-specific preset (e.g. YUE's "bad-news")
  for (const k of Object.keys(EMOTIONS)) if (s.includes(k)) return k
  for (const [k, words] of Object.entries(SYNONYMS)) if (words.some((w) => s.includes(w))) return k
  return 'neutral'
}

// Per-puppet overrides: a puppet whose channels mean something different gets its own versions.
// YUE (the axe): smile 0 is his permanent grin and −1 a strained, failing frown, so negative moods
// mostly use the eyes and brows over the grin rather than erasing it.
export const PUPPET_EMOTIONS = {
  yue: {
    deadpan: { smile: 0, eyeWide: -0.35, blinkL: 0.3, blinkR: 0.3, browL: -0.1, browR: -0.1, jawGain: 0.6, life: 0.3 },
    smug: { smile: 0.65, eyeWide: -0.45, blinkL: 0.25, blinkR: 0.25, browL: 0.45, browR: -0.1, haftTwist: 0.12, jawGain: 0.85 },
    angry: { ...EMOTIONS.angry, smile: 0.25, edgeGleam: 0.3 },
    indignant: { ...EMOTIONS.indignant, smile: 0.15 },
    sad: { ...EMOTIONS.sad, smile: -0.35 },
    skeptical: { ...EMOTIONS.skeptical, smile: 0.1 },
    panicked: { ...EMOTIONS.panicked, smile: -0.25 },
    weary: { ...EMOTIONS.weary, smile: 0 },
    delighted: { ...EMOTIONS.delighted, smile: 0.9 },
    'bad-news': { smile: 0.3, eyeWide: -0.15, browL: 0.3, browR: 0.3, browTilt: -0.35, gazeY: -0.1 },
    'failed-frown': { smile: -1, browTilt: -0.55, browL: 0.15, browR: 0.15, eyeWide: 0.15 },
    threat: { edgeGleam: 0.5, smile: 0.5, browTilt: 0.7, eyeWide: -0.3 },
  },
}

/** a rig's own presets (puppet.presets) layered over the engine's overrides for it */
export function registerPuppetEmotions(who, presets) {
  const T = (PUPPET_EMOTIONS[who] ||= {})
  for (const [k, v] of Object.entries(presets)) T[k] = { ...(T[k] || {}), ...v }
}

/** the preset for this puppet (its override if it has one) */
export const emotionFor = (who, key) => PUPPET_EMOTIONS[who]?.[key] ?? EMOTIONS[key] ?? EMOTIONS.neutral
