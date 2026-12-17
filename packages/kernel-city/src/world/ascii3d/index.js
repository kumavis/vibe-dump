// The 3D ASCII cast ("cast=ascii3d"): every figure a sculpture of shaded
// monospace glyphs with an emoticon face in a terminal window, each built ON
// its toon counterpart's rig (kit/rig.js), so it has the toon's set(o) /
// calibrate / point contract by construction and every scene drives it
// unchanged.
//
//   buildAscii3dCast(scene, script)  same signature and return shape as
//                                    world/characters.js buildCast
//   wantAscii3d()                    true when the URL says ?cast=ascii3d
//   MAKERS, EXTRAS                   the 3D ASCII makers by cast id / extra kind
//   TOON_MAKERS, TOON_EXTRAS         the toon makers a figure falls back to
//                                    while it has no 3D ASCII maker yet
//
// Mood: each figure's material takes the scene's night (scene.userData
// .asciiMood, or the darkness of the background, as the typeset cast reads
// it) and, for kernel staff (KERNEL), the teal tint. A world may override the
// fixed key light with scene.userData.ascii3dLight (a world-space Vector3).
import * as THREE from 'three'
import { isVoiceOver } from '../../timeline.js'
import { makeDee, makeMini } from './dee.js'
import { makeDee as toonDee, makeMini as toonMini } from '../cast/dee.js'
import { makeTracy } from '../cast/tracy.js'
import { makePip } from '../cast/pip.js'
import { makeOdette } from '../cast/odette.js'
import { makeGabby } from '../cast/gabby.js'
import { makeRota } from '../cast/rota.js'
import { makeSudo } from '../cast/sudo.js'
import { makeOperator, makeConcierge, makeClerk, makeWatchman } from '../cast/extras.js'
import { bake } from '../cast/common.js'
import { kernelLit } from '../city/kit.js'
import { makeVoice3, giveVoice3 } from './kit.js'

// the builders add their figures here (dee.js, gabby.js, ...)
export const MAKERS = { dee: makeDee }
export const EXTRAS = { mini: makeMini }
export const TOON_MAKERS = { dee: toonDee, tracy: makeTracy, pip: makePip, odette: makeOdette, gabby: makeGabby, rota: makeRota, sudo: makeSudo }
export const TOON_EXTRAS = { mini: toonMini, operator: makeOperator, concierge: makeConcierge, clerk: makeClerk, watchman: makeWatchman }
export const KERNEL = new Set(['pip', 'operator', 'clerk', 'watchman'])
export const HEIGHT = { dee: 1.9, mini: 0.9, gabby: 1.2, tracy: 1.3, pip: 1.4, odette: 1.6, rota: 1.7, sudo: 1.85, operator: 1.7, concierge: 1.7, clerk: 1.6, watchman: 1.6 }

export function wantAscii3d() {
  return typeof location !== 'undefined' && new URLSearchParams(location.search).get('cast') === 'ascii3d'
}

const _c = new THREE.Color()
export function nightOf(scene, state) {
  const m = scene.userData.asciiMood
  if (m) return typeof m === 'function' ? m(state) : m
  const bg = scene.background?.isColor ? scene.background : scene.fog?.color
  if (!bg) return { night: 0 }
  _c.copy(bg).convertLinearToSRGB()
  const L = 0.2126 * _c.r + 0.7152 * _c.g + 0.0722 * _c.b
  if (L < 0.03) return { night: 0 }
  return { night: THREE.MathUtils.clamp((0.75 - L) / 0.42, 0, 1) }
}

// a toon stand-in (no 3D ASCII maker yet): dressed as characters.js does
const _klit = new Map()
function toonStandIn(fig) {
  fig.mood = { kernel: 0, set() {} }
  fig.ascii3dStandIn = true
  return fig
}
function dressStandIn(fig, kind) {
  bake(fig)
  if (KERNEL.has(kind))
    fig.root.traverse((o) => {
      const m = o.isMesh && o.material
      if (!m || Array.isArray(m)) return
      if (!(m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return
      if (!_klit.has(m)) _klit.set(m, kernelLit(m))
      o.material = _klit.get(m)
    })
}

const warned = new Set()
export function buildAscii3dCast(scene, script) {
  const root = new THREE.Group()
  root.name = 'cast'
  scene.add(root)
  const all = []
  const voice = makeVoice3(script)
  const make = (kind, mk, toon, arg) => {
    if (mk) return mk(arg)
    if (!warned.has(kind)) {
      warned.add(kind)
      console.warn(`ascii3d cast: no 3D ASCII maker for '${kind}' yet; using the toon`)
    }
    return toonStandIn(toon(arg))
  }
  const add = (fig, kind) => {
    if (voice && fig.ascii3d) giveVoice3(fig, voice(kind))
    fig.calibrate()
    if (fig.ascii3dStandIn) dressStandIn(fig, kind)
    fig.root.visible = false
    root.add(fig.root)
    fig.mood.kernel = KERNEL.has(kind) ? 1 : 0
    all.push(fig)
    return fig
  }
  const cast = {}
  const ids = Object.keys(script?.cast || TOON_MAKERS).filter((id) => !isVoiceOver(id))
  for (const id of ids) {
    if (!TOON_MAKERS[id]) {
      console.error(`ascii3d cast: no maker for '${id}'`)
      continue
    }
    cast[id] = add(make(id, MAKERS[id], TOON_MAKERS[id]), id)
  }
  const pool = new Map()
  let nExtra = 0
  let mood = { night: 0 }
  return {
    root,
    ascii3d: true,
    get(id) {
      const f = cast[id]
      if (!f) throw new Error(`cast.get('${id}'): no such figure (have: ${Object.keys(cast).join(', ')})`)
      return f
    },
    extra(kind, key = 0) {
      const k = `${kind}:${key}`
      let f = pool.get(k)
      if (!f) {
        if (!TOON_EXTRAS[kind]) throw new Error(`cast.extra('${kind}'): no such kind (have: ${Object.keys(TOON_EXTRAS).join(', ')})`)
        f = add(make(kind, EXTRAS[kind], TOON_EXTRAS[kind], nExtra++), kind)
        f.key = k
        pool.set(k, f)
      }
      return f
    },
    update(state) {
      mood = nightOf(scene, state) || mood
      const light = scene.userData.ascii3dLight
      for (const f of all) {
        if (!f.touched) f.root.visible = false
        f.touched = false
        f.mood.set({ night: mood.night ?? 0, kernel: Math.max(mood.kernel ?? 0, f.mood.kernel), gain: mood.gain ?? 1 })
        if (light && f.k3) f.k3.U.uLight.value.copy(light).normalize()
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

// Gabby, Tracy and Pip (gabby.js, tracy.js, pip.js)
import { makeGabby as makeGabby3 } from './gabby.js'
import { makeTracy as makeTracy3 } from './tracy.js'
import { makePip as makePip3 } from './pip.js'
Object.assign(MAKERS, { gabby: makeGabby3, tracy: makeTracy3, pip: makePip3 })

// the rest of the cast: Odette, Rota, Sudo and the extras (operator,
// concierge, clerk, watchman)
import { makeOdette as a3Odette } from './odette.js'
import { makeRota as a3Rota } from './rota.js'
import { makeSudo as a3Sudo } from './sudo.js'
import { makeOperator as a3Operator, makeConcierge as a3Concierge, makeClerk as a3Clerk, makeWatchman as a3Watchman } from './extras.js'
Object.assign(MAKERS, { odette: a3Odette, rota: a3Rota, sudo: a3Sudo })
Object.assign(EXTRAS, { operator: a3Operator, concierge: a3Concierge, clerk: a3Clerk, watchman: a3Watchman })
