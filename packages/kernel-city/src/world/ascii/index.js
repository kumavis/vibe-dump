// The ASCII cast ("typeset puppets"): every figure the film uses, set in the
// Text Mode city's own console type, each built ON its toon counterpart's rig
// (skel.js), so it has the toon's set(o) / calibrate / point contract by
// construction and every scene drives it unchanged.
//
//   buildAsciiCast(scene, script)   same signature and return shape as
//                                   world/characters.js buildCast
//   wantAscii()                     true when the URL says ?world=textmode
//   MAKERS, EXTRAS                  the makers, by cast id / extra kind
//
// Mood: each figure's material takes the scene's night (bright -> dim VGA
// pairs) and, for kernel staff, the kernelize() teal tint. The night comes
// from scene.userData.asciiMood ({ night, kernel } or (state) => that) when a
// world sets it (the Text Mode city), else from the darkness of the scene's
// background (the paper city's sky looks: day 0 .. night 1).
import * as THREE from 'three'
import { isVoiceOver } from '../../timeline.js'
import { makeDee, makeMini } from './dee.js'
import { makeGabby } from './gabby.js'
import { makeTracy } from './tracy.js'
import { makePip } from './pip.js'
import { makeOdette } from './odette.js'
import { makeRota } from './rota.js'
import { makeSudo } from './sudo.js'
import { makeOperator, makeConcierge, makeClerk, makeWatchman } from './extras.js'
import { giveVoice } from './face.js'
import { makeVoice } from './voice.js'

export const MAKERS = { dee: makeDee, tracy: makeTracy, pip: makePip, odette: makeOdette, gabby: makeGabby, rota: makeRota, sudo: makeSudo }
export const EXTRAS = { mini: makeMini, operator: makeOperator, concierge: makeConcierge, clerk: makeClerk, watchman: makeWatchman }
export const KERNEL = new Set(['pip', 'operator', 'clerk', 'watchman'])
export { makeDee, makeMini, makeGabby, makeTracy, makePip, makeOdette, makeRota, makeSudo, makeOperator, makeConcierge, makeClerk, makeWatchman }

export function wantAscii() {
  return typeof location !== 'undefined' && new URLSearchParams(location.search).get('world') === 'textmode'
}

const _c = new THREE.Color()
function nightOf(scene, state) {
  const m = scene.userData.asciiMood
  if (m) return typeof m === 'function' ? m(state) : m
  const bg = scene.background?.isColor ? scene.background : scene.fog?.color
  if (!bg) return { night: 0 }
  _c.copy(bg).convertLinearToSRGB()
  const L = 0.2126 * _c.r + 0.7152 * _c.g + 0.0722 * _c.b
  // a pure black background is a console, not a night sky (Text Mode)
  if (L < 0.03) return { night: 0 }
  return { night: THREE.MathUtils.clamp((0.75 - L) / 0.42, 0, 1) }
}

export function buildAsciiCast(scene, script) {
  const root = new THREE.Group()
  root.name = 'cast'
  scene.add(root)
  const all = []
  // mouths flap to the film's voice track, held on twos (voice.js)
  const voice = makeVoice(script)
  const add = (fig, kind) => {
    if (voice) giveVoice(fig, voice(kind))
    fig.calibrate()
    fig.root.visible = false
    root.add(fig.root)
    fig.mood.kernel = KERNEL.has(kind) ? 1 : 0
    all.push(fig)
    return fig
  }
  const cast = {}
  const ids = Object.keys(script?.cast || MAKERS).filter((id) => !isVoiceOver(id))
  for (const id of ids) {
    if (!MAKERS[id]) {
      console.error(`ascii cast: no ASCII maker for '${id}'`)
      continue
    }
    cast[id] = add(MAKERS[id](), id)
  }
  const pool = new Map()
  let nExtra = 0
  let mood = { night: 0 }
  return {
    root,
    ascii: true,
    get(id) {
      const f = cast[id]
      if (!f) throw new Error(`cast.get('${id}'): no such figure (have: ${Object.keys(cast).join(', ')})`)
      return f
    },
    extra(kind, key = 0) {
      const k = `${kind}:${key}`
      let f = pool.get(k)
      if (!f) {
        const make = EXTRAS[kind]
        if (!make) throw new Error(`cast.extra('${kind}'): no such kind (have: ${Object.keys(EXTRAS).join(', ')})`)
        f = add(make(nExtra++), kind)
        f.key = k
        pool.set(k, f)
      }
      return f
    },
    update(state) {
      mood = nightOf(scene, state) || mood
      for (const f of all) {
        if (!f.touched) f.root.visible = false
        f.touched = false
        f.mood.set({ night: mood.night ?? 0, kernel: Math.max(mood.kernel ?? 0, f.mood.kernel), gain: mood.gain ?? 1 })
      }
    },
    figures: () => all.slice(),
    jerk(t, rate = 5) {
      const k = Math.floor(t * rate)
      const u = t * rate - k
      return (k + (u < 0.55 ? 0 : (u - 0.55) / 0.45)) / rate
    },
  }
}
