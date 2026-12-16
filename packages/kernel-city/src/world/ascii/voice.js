// Typeset puppets: the voice a mouth flaps to. The film hands the speaker
// talk = the voice track's loudness at this instant (timeline.js, a 30 fps
// envelope); typed straight onto a face that flickers between shapes every
// frame. Real lip flap holds each shape at least two frames, so for a line
// from the voice track the mouth reads the track itself: its loudness over
// this twelfth of a second (two frames at 24 fps), eased a little with the
// twelfths either side: ~4.6 shape changes a second over the pilot's speech,
// a third of it shut, a sixth at the open peak. Still a pure function of t
// (the real t, o.tRaw: the pose clock o.t is already on twos).
//
//   makeVoice(script) -> (id) => (t, talk) => loudness 0..1, or null when the
//   film has no timed voice track (the lab: its talk passes straight through)
//
// A figure's talk is taken as the track's only when it IS the track's value
// at t (the speaker, or a mini the scene hands the speaker's talk); a scene's
// own chatter (a sine on twos) or a held-open mouth passes through untouched.
import { Timeline } from '../../timeline.js'

const timedMod = import.meta.glob('../../data/timed.json', { eager: true })
const timed = Object.values(timedMod)[0]?.default || null

export const HOLD = 12 // shapes per second: on twos at 24 fps

export function makeVoice(script) {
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
  // the envelope's mean over [a, b) seconds into the beat (silence outside it)
  const mean = (env, a, b) => {
    const i0 = Math.floor(a * fps)
    const i1 = Math.max(i0 + 1, Math.ceil(b * fps))
    let s = 0
    for (let i = i0; i < i1; i++) s += i >= 0 && i < env.length ? (env.charCodeAt(i) - 48) / 9 : 0
    return s / (i1 - i0)
  }
  return (id) => (t, talk) => {
    const s = at(t)
    const b = s.beat
    if (!b?.env || !s.speaking || s.vo || talk !== s.talk) return talk
    if (talk === 0 && s.speaking !== id) return talk
    const k = Math.floor(t * HOLD + 1e-6)
    const m = (j) => mean(b.env, j / HOLD - b.t0, (j + 1) / HOLD - b.t0)
    return 0.15 * m(k - 1) + 0.7 * m(k) + 0.15 * m(k + 1)
  }
}
