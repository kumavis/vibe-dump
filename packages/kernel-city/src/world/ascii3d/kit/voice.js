// 3D ASCII kit: the voice a mouth flaps to, and its levels.
//
// Same reading of the film's voice track as the typeset cast (ascii/voice.js):
// a line from the track is held on twos (its loudness over this twelfth of a
// second, eased with the twelfths either side). This one also hands back the
// PREVIOUS twelfth, so the level can have hysteresis and still be a pure
// function of t: a mouth that was open at the last step only shuts once the
// loudness falls under the lower thresholds (no L0 <-> L1 flicker).
// A voice-over (dee_vo, the narrator) never moves a mouth.
//
//   makeVoice3(script) -> (id) => (t, talk) => [now, prev], or null (no track)
//   giveVoice3(fig, fn) / voiceOf(fig)
//   talkLevel(x)          0..3 at the typeset face's thresholds 0.2 / 0.55 / 0.82
//   heldLevel(now, prev)  with hysteresis (down at 0.14 / 0.48 / 0.76)
import { Timeline } from '../../../timeline.js'

const timedMod = import.meta.glob('../../../data/timed.json', { eager: true })
const timed = Object.values(timedMod)[0]?.default || null

export const HOLD = 12
export const LV_UP = [0.2, 0.55, 0.82]
export const LV_DOWN = [0.14, 0.48, 0.76]
export const talkLevel = (x, th = LV_UP) => (x <= th[0] ? 0 : x <= th[1] ? 1 : x <= th[2] ? 2 : 3)
export function heldLevel(now, prev = now) {
  const a = talkLevel(now)
  const p = talkLevel(prev)
  return p > a ? Math.min(p, talkLevel(now, LV_DOWN)) : a
}

export function makeVoice3(script) {
  if (!script?.scenes || !timed) return null
  let tl
  try {
    tl = new Timeline(script, timed)
  } catch {
    return null
  }
  if (tl.estimated) return null
  const fps = tl.fps
  let lastT = NaN
  let last = null
  const at = (t) => {
    if (t !== lastT) {
      lastT = t
      last = tl.at(t)
    }
    return last
  }
  const mean = (env, a, b) => {
    const i0 = Math.floor(a * fps)
    const i1 = Math.max(i0 + 1, Math.ceil(b * fps))
    let s = 0
    for (let i = i0; i < i1; i++) s += i >= 0 && i < env.length ? (env.charCodeAt(i) - 48) / 9 : 0
    return s / (i1 - i0)
  }
  return (id) => (t, talk) => {
    const s = at(t)
    if (s.vo && talk === s.talk) return [0, 0]
    const b = s.beat
    if (!b?.env || !s.speaking || s.vo || talk !== s.talk) return [talk, talk]
    if (talk === 0 && s.speaking !== id) return [talk, talk]
    const k = Math.floor(t * HOLD + 1e-6)
    const m = (j) => mean(b.env, j / HOLD - b.t0, (j + 1) / HOLD - b.t0)
    const held = (j) => 0.15 * m(j - 1) + 0.7 * m(j) + 0.15 * m(j + 1)
    return [held(k), held(k - 1)]
  }
}

const VOICES = new WeakMap()
export function giveVoice3(fig, fn) {
  if (fn) VOICES.set(fig, fn)
}
export const voiceOf = (fig) => VOICES.get(fig)
