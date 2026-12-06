// The gesture library. Each gesture is a pure function of u (0…1 through the
// gesture), amount A and a context { s, t, who, side } and returns pose DELTAS
// (added on top of lip-sync, emotion and automatic life). Special keys:
//   _look: [target, weight]   eyes (and a little body turn) to 'partner' | 'camera' | 'away'
//   _gaze: [x, y, weight]     explicit gaze override, x in the partner's direction (s applied)
//   _spin: degrees            whole-vessel yaw added by the engine (beyond the ±45° `turn`)
// `s` is +1 if the partner is toward +gazeX/+turn (DING looks right at YI), else −1.
// `impact` (fraction of dur) marks a hit that also kicks the camera.
import { bell, envAR, ring, smooth, noise1, clamp, ease } from './timeline.js'

const TAU = Math.PI * 2
const sw = (u, a, b) => smooth((u - a) / (b - a)) // 0→1 between a and b

export const GESTURES = {
  nod: {
    dur: 0.9,
    doc: 'two quick bows; brows lift first',
    fn: (u, A) => ({ leanZ: 0.32 * A * Math.max(0, Math.sin(u * 2 * TAU)) * (1 - u * 0.5), browL: 0.25 * A * bell(u), browR: 0.25 * A * bell(u) }),
  },
  'shake-no': {
    dur: 1.1,
    doc: 'head-shake: three damped yaw swings, eyes narrowed',
    fn: (u, A) => ({ turn: 0.32 * A * Math.sin(u * 3 * TAU) * (1 - u) ** 0.7 * sw(u, 0, 0.08), eyeWide: -0.3 * A * envAR(u), browTilt: 0.3 * A * envAR(u) }),
  },
  'double-take': {
    dur: 1.4,
    doc: 'glance at partner, back, then a wide-eyed snap round',
    fn: (u, A, c) => {
      const glance = bell(clamp(u / 0.32))
      const snap = u > 0.48 ? sw(u, 0.48, 0.56) * (1 - sw(u, 0.85, 1)) : 0
      return {
        turn: c.s * A * (0.18 * glance + 0.5 * snap),
        _look: ['partner', Math.max(glance, snap)],
        eyeWide: A * snap,
        browL: 0.9 * A * snap,
        browR: 0.9 * A * snap,
        jaw: 0.3 * A * snap,
        leanZ: -0.25 * A * snap,
        squash: 0.12 * A * snap,
      }
    },
  },
  'eye-roll': {
    dur: 1.1,
    doc: 'eyes sweep up and over; brows up, a half-blink to finish',
    fn: (u, A, c) => {
      const p = smooth(clamp((u - 0.1) / 0.7))
      const w = envAR(u, 0.12, 0.2)
      return {
        _gaze: [-Math.cos(Math.PI * p) * 0.85 * c.s, 0.25 + Math.sin(Math.PI * p) * 0.75, w],
        browL: 0.45 * A * w,
        browR: 0.45 * A * w,
        blinkL: 0.55 * A * bell(clamp((u - 0.78) / 0.22)),
        blinkR: 0.55 * A * bell(clamp((u - 0.78) / 0.22)),
        leanX: -0.08 * A * c.s * w,
        leanZ: -0.1 * A * w,
        smile: -0.15 * A * w,
      }
    },
  },
  'side-eye': {
    dur: 1.5,
    doc: 'eyes hard toward partner, body turned slightly away, squint',
    fn: (u, A, c) => {
      const w = envAR(u, 0.15, 0.2)
      return { _gaze: [c.s, -0.1, w], turn: -0.15 * c.s * A * w, eyeWide: -0.55 * A * w, browTilt: 0.45 * A * w, smile: -0.2 * A * w }
    },
  },
  'look-to-camera': {
    dur: 1.6,
    doc: 'eyes and a little body to the lens (the Office look)',
    fn: (u, A) => {
      const w = envAR(u, 0.12, 0.2)
      return { _look: ['camera', w], browL: 0.15 * A * w, eyeWide: -0.1 * A * w }
    },
  },
  'lean-in': {
    dur: 1.6,
    doc: 'bow toward camera and turn to partner (confiding); held',
    fn: (u, A, c) => {
      const w = envAR(u, 0.22, 0.3)
      return { leanZ: 0.6 * A * w, turn: 0.2 * c.s * A * w, eyeWide: -0.2 * A * w, browL: -0.2 * A * w, browR: -0.2 * A * w, _look: ['partner', w * 0.7] }
    },
  },
  recoil: {
    dur: 1.0,
    doc: 'rear back from partner, eyes wide',
    fn: (u, A, c) => {
      const w = envAR(u, 0.08, 0.5)
      return { leanZ: -0.7 * A * w, leanX: -0.25 * c.s * A * w, eyeWide: A * w, browL: 0.8 * A * w, browR: 0.8 * A * w, squash: -0.18 * A * bell(clamp(u / 0.2)), jaw: 0.2 * A * w }
    },
  },
  hop: {
    dur: 0.8,
    doc: 'crouch, jump (lift), land with a squash',
    fn: (u, A) => {
      const air = u > 0.2 && u < 0.8 ? Math.sin((Math.PI * (u - 0.2)) / 0.6) : 0
      return { lift: 0.6 * A * air, squash: A * (-0.3 * bell(clamp(u / 0.2)) + 0.2 * air - 0.3 * bell(clamp((u - 0.8) / 0.2))), eyeWide: 0.3 * A * air }
    },
  },
  stomp: {
    dur: 0.9,
    impact: 0.45,
    doc: 'DING lifts a front leg and slams it down (side: "L"|"R"); camera kick',
    fn: (u, A, c) => {
      const L = c.side !== 'R'
      const raise = u < 0.45 ? sw(u, 0, 0.35) : 1 - sw(u, 0.42, 0.47)
      const hit = u >= 0.45 ? ring((u - 0.45) / 0.55, 2, 5) : 0
      return {
        [L ? 'legFL' : 'legFR']: A * raise,
        leanX: (L ? -1 : 1) * 0.25 * A * raise,
        squash: -0.3 * A * Math.abs(hit),
        browTilt: 0.5 * A * envAR(u),
        snout: 0.5 * A * envAR(u),
      }
    },
  },
  'ear-waggle': {
    dur: 1.2,
    doc: 'DING handles flap alternately',
    fn: (u, A) => {
      const w = envAR(u, 0.15, 0.25)
      return { earL: A * w * Math.sin(u * 5 * TAU), earR: A * w * Math.sin(u * 5 * TAU + Math.PI), browL: 0.3 * A * w, browR: 0.3 * A * w }
    },
  },
  'lid-slam': {
    dur: 0.9,
    impact: 0.45,
    doc: 'YI lid swings open then slams shut; camera kick',
    fn: (u, A) => {
      const open = u < 0.4 ? sw(u, 0, 0.35) : 1 - sw(u, 0.4, 0.45)
      const hit = u >= 0.45 ? ring((u - 0.45) / 0.55, 2.5, 5) : 0
      return { lid: A * open, squash: -0.25 * A * Math.abs(hit), knob: 0.8 * A * hit, browTilt: 0.6 * A * envAR(u), eyeWide: 0.3 * A * envAR(u) }
    },
  },
  'lid-pop': {
    dur: 1.0,
    doc: 'YI lid jumps straight up and bounces back down',
    fn: (u, A) => {
      const fly = u < 0.5 ? Math.sin((Math.PI * u) / 0.5) : 0
      const b = u >= 0.5 ? Math.abs(ring((u - 0.5) / 0.5, 1.5, 4)) * 0.35 : 0
      return { lidHop: A * (fly + b), knob: 0.6 * A * ring(u, 3, 3), eyeWide: 0.7 * A * envAR(u), browL: 0.7 * A * envAR(u), browR: 0.7 * A * envAR(u) }
    },
  },
  'hat-tip': {
    dur: 1.3,
    doc: 'YI tips its lid like a hat, with a small bow',
    fn: (u, A, c) => {
      const w = envAR(u, 0.25, 0.35)
      return { lidTilt: 0.85 * A * w * -c.s, lidHop: 0.25 * A * w, leanZ: 0.2 * A * w, smile: 0.4 * A * w, knob: 0.3 * A * ring(u, 2, 3) }
    },
  },
  shiver: {
    dur: 1.2,
    doc: 'fine rattle of the whole vessel (alias: rattle)',
    fn: (u, A, c) => {
      const w = envAR(u, 0.1, 0.25) * A
      const n = (k) => noise1(c.t * 34 + k * 17, 911 + k)
      return { leanX: 0.1 * w * n(1), turn: 0.06 * w * n(2), squash: 0.05 * w * n(3), lidHop: 0.25 * w * Math.abs(n(4)), knob: 0.6 * w * n(5), earL: 0.4 * w * n(6), earR: 0.4 * w * n(7), eyeWide: 0.4 * w, browTilt: -0.4 * w }
    },
  },
  laugh: {
    dur: 1.6,
    doc: 'rhythmic open-mouthed laugh, head back, eyes squeezed, body bouncing',
    fn: (u, A, c) => {
      const w = envAR(u, 0.12, 0.3) * A
      const beat = 0.5 + 0.5 * Math.sin(c.t * 6.5 * TAU)
      return { jaw: w * (0.35 + 0.5 * beat), smile: w, eyeWide: -0.7 * w, blinkL: 0.3 * w, blinkR: 0.3 * w, leanZ: -0.3 * w, squash: 0.1 * w * (beat - 0.5), lift: 0.04 * w * beat, lid: 0.35 * w * beat, earL: 0.3 * w * beat, earR: 0.3 * w * beat, browTilt: -0.3 * w }
    },
  },
  gasp: {
    dur: 1.0,
    doc: 'sharp inhale: mouth to an O, eyes and brows up, rear back',
    fn: (u, A) => {
      const w = envAR(u, 0.08, 0.5) * A
      return { jaw: 0.75 * w, mouthWide: -0.6 * w, eyeWide: w, browL: w, browR: w, leanZ: -0.35 * w, squash: 0.15 * w }
    },
  },
  'slow-blink': {
    dur: 1.3,
    doc: 'unimpressed, long, deliberate blink',
    fn: (u, A) => ({ blinkL: A * bell(u), blinkR: A * bell(u), smile: 0.15 * A * envAR(u), browL: -0.1 * A * envAR(u), browR: -0.1 * A * envAR(u) }),
  },
  wink: {
    dur: 0.7,
    doc: 'one eye (side "L"|"R", default L) closes; half smile',
    fn: (u, A, c) => {
      const w = envAR(u, 0.25, 0.35) * A
      const L = c.side !== 'R'
      return { [L ? 'blinkL' : 'blinkR']: w, smile: 0.5 * w, snout: 0.3 * w, [L ? 'browL' : 'browR']: -0.3 * w, leanX: (L ? 0.06 : -0.06) * w }
    },
  },
  sag: {
    dur: 2.0,
    doc: 'deflate: slump, sad brows, eyes down, handles droop',
    fn: (u, A) => {
      const w = envAR(u, 0.3, 0.3) * A
      return { squash: -0.4 * w, leanZ: 0.3 * w, browTilt: -0.7 * w, smile: -0.6 * w, gazeY: -0.6 * w, eyeWide: -0.3 * w, earL: -0.6 * w, earR: -0.6 * w, lidTilt: 0.2 * w }
    },
  },
  'puff-up': {
    dur: 1.6,
    doc: 'swell with self-importance: stretch, rear back, snout flared',
    fn: (u, A) => {
      const w = envAR(u, 0.25, 0.3) * A
      return { squash: 0.45 * w, leanZ: -0.25 * w, eyeWide: 0.5 * w, snout: 0.5 * w, browL: 0.3 * w, browR: 0.3 * w, smile: 0.3 * w, earL: 0.5 * w, earR: 0.5 * w, lidHop: 0.15 * w }
    },
  },
  spin: {
    dur: 1.2,
    doc: 'a full turn on the spot (amount = turns)',
    fn: (u, A) => {
      const p = smooth(u)
      return { _spin: 360 * A * p, squash: 0.15 * bell(u), lift: 0.08 * bell(u), eyeWide: 0.5 * bell(u) }
    },
  },
  shrug: {
    dur: 1.0,
    doc: 'brows up, small lift, mouth corners down',
    fn: (u, A) => {
      const w = envAR(u, 0.2, 0.35) * A
      return { browL: 0.6 * w, browR: 0.6 * w, lift: 0.06 * w, smile: -0.3 * w, leanX: 0.08 * w, lidHop: 0.2 * w, earL: 0.4 * w, earR: 0.4 * w }
    },
  },
}
// YUE (the axe): the verdict chop — the head drops, bounces once, comes back up
GESTURES.chop = {
  dur: 0.75,
  doc: 'YUE: the verdict nod (chop down, small bounce, back); other hosts ignore it',
  fn: (u, A) => {
    const v = u < 0.22 ? ease('in', u / 0.22) : u < 0.42 ? 1 - 0.2 * Math.sin(((u - 0.22) / 0.2) * Math.PI) : 1 - ease('inOut', (u - 0.42) / 0.58)
    return { chop: A * v, browTilt: 0.5 * A * envAR(u), eyeWide: -0.2 * A * envAR(u) }
  },
}
GESTURES.verdict = GESTURES.chop
GESTURES['edge-gleam'] = {
  dur: 0.6,
  doc: 'YUE: a glint runs along his cutting edge, right tip to left tip',
  fn: (u, A) => ({ edgeGleam: u < 0.98 ? clamp(0.02 + u) * A : 0, browTilt: 0.3 * A * envAR(u), smile: 0.2 * A * envAR(u) }),
}
GESTURES.gleam = GESTURES['edge-gleam']
GESTURES['failed-frown'] = {
  dur: 1.4,
  doc: 'YUE: the grin strains toward a frown (smile ≈ −0.6, trembling), fails, snaps back',
  fn: (u, A, c) => {
    const strain = u < 0.75 ? ease('out', clamp(u / 0.3)) : 1 - ease('out', clamp((u - 0.75) / 0.08)) // snap back
    const tremble = 0.06 * noise1(c.t * 23, 77) * strain
    return { smile: A * (-0.6 * strain + tremble), browTilt: -0.55 * A * strain, browL: 0.15 * A * strain, browR: 0.15 * A * strain, eyeWide: 0.15 * A * strain }
  },
}
GESTURES.rattle = GESTURES.shiver

/** normalise free-text `do` (react hints) to a gesture key */
export function gestureKey(name) {
  if (!name) return null
  const s = String(name).toLowerCase().trim().replace(/[\s_]+/g, '-')
  if (GESTURES[s]) return s
  const alias = { 'eyeroll': 'eye-roll', 'roll-eyes': 'eye-roll', 'head-shake': 'shake-no', 'shake': 'shake-no', 'no': 'shake-no', 'doubletake': 'double-take', 'sideeye': 'side-eye', 'look-at-camera': 'look-to-camera', 'camera': 'look-to-camera', 'jump': 'hop', 'lean': 'lean-in', 'flinch': 'recoil', 'startle': 'recoil', 'giggle': 'laugh', 'chuckle': 'laugh', 'blink': 'slow-blink', 'tremble': 'shiver', 'puff': 'puff-up', 'deflate': 'sag', 'slump': 'sag', 'tip-hat': 'hat-tip', 'waggle': 'ear-waggle' }
  if (alias[s]) return alias[s]
  for (const k of Object.keys(GESTURES)) if (s.includes(k)) return k
  return null
}
