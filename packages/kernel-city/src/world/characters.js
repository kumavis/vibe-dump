// The cast of Kernel City (DESIGN §3), every one a rig figure (world/rig.js)
// dressed from world/cast/*.js.
//
//   buildCast(scene, script) -> {
//     get(id)            dee, tracy, pip, odette, gabby, rota, sudo
//     extra(kind, key)   pooled non-speaking figures, made on first use and
//                        reused by key: 'mini', 'operator', 'concierge',
//                        'clerk', 'watchman'
//     update(state)      hides every figure that was not set() this frame —
//                        call it AFTER the director has set the figures
//     figures()          every figure made so far
//     jerk(t, rate)      the stop-start clock of a figure under Tracy's clip:
//                        pass jerk(t) as its t, and jerk(walk) for its stride
//   }
//
// Every figure's set() takes the rig's fields { t, pos, facing, walk, pose,
// emote, talk, look, lookWeight, scale, visible, blink } plus, for all:
//   puff: 0..1      halftone dot burst (fork pop-in / reap pop-out)
//   shimmer: 0..1   a band of dots sweeping up the figure (exec)
//   ticket: string | { text, ink, bg } | null   a card in the right hand
//   twos: bool      pose time on 12 fps (default true)
// and its own extras (see each file in world/cast/). Heights are calibrated
// to DESIGN; set({ scale }) multiplies on top. fig.point(name) gives world
// positions of named spots ('hand.l', 'hand.r', 'head', 'chest', 'crown',
// plus each figure's own).
import * as THREE from 'three'
import { makeDee, makeMini } from './cast/dee.js'
import { makeTracy } from './cast/tracy.js'
import { makePip } from './cast/pip.js'
import { makeOdette } from './cast/odette.js'
import { makeGabby } from './cast/gabby.js'
import { makeRota } from './cast/rota.js'
import { makeSudo } from './cast/sudo.js'
import { bake } from './cast/common.js'
import { makeOperator, makeConcierge, makeClerk, makeWatchman } from './cast/extras.js'
import { kernelLit } from './city/kit.js'
import { isVoiceOver } from '../timeline.js'
import { buildAsciiCast } from './ascii/index.js'
import { buildAscii3dCast } from './ascii3d/index.js'
import { castStyle } from './casts.js'

// Kernel staff live below the cliff, at the Undercliff's fixed lamplit hour:
// their lit materials drop the Heights sun and take the city's kernel light
// (city/kit.js kernelLit). One clone per source material, shared across figures.
const KERNEL = new Set(['pip', 'operator', 'clerk', 'watchman'])
const _klit = new Map()
function kernelize(fig) {
  fig.root.traverse((o) => {
    const m = o.isMesh && o.material
    if (!m || Array.isArray(m)) return
    if (!(m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return
    if (!_klit.has(m)) _klit.set(m, kernelLit(m))
    o.material = _klit.get(m)
  })
}

const MAKERS = { dee: makeDee, tracy: makeTracy, pip: makePip, odette: makeOdette, gabby: makeGabby, rota: makeRota, sudo: makeSudo }
const EXTRAS = { mini: makeMini, operator: makeOperator, concierge: makeConcierge, clerk: makeClerk, watchman: makeWatchman }

export function buildCast(scene, script) {
  // ?cast= (world/casts.js; default: typeset in Text Mode, toon elsewhere):
  // the typeset ASCII cast (world/ascii/) and the 3D ASCII cast
  // (world/ascii3d/) keep this same contract
  const style = castStyle()
  if (style === 'typeset') return buildAsciiCast(scene, script)
  if (style === 'ascii3d') return buildAscii3dCast(scene, script)
  const root = new THREE.Group()
  root.name = 'cast'
  scene.add(root)
  const all = []
  const add = (fig, kind) => {
    fig.calibrate()
    bake(fig)
    if (KERNEL.has(kind)) kernelize(fig)
    fig.root.visible = false
    root.add(fig.root)
    all.push(fig)
    return fig
  }
  const cast = {}
  // voice-only cast entries (narrator, dee_vo) have no figure of their own
  const ids = Object.keys(script?.cast || MAKERS).filter((id) => !isVoiceOver(id))
  for (const id of ids) {
    if (!MAKERS[id]) continue
    cast[id] = add(MAKERS[id](), id)
  }
  const pool = new Map()
  let nExtra = 0
  return {
    root,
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
    update() {
      for (const f of all) {
        if (!f.touched) f.root.visible = false
        f.touched = false
      }
    },
    figures: () => all.slice(),
    jerk(t, rate = 5) {
      // hold, then catch up: a traced process runs in stop-start bursts
      const k = Math.floor(t * rate)
      const u = t * rate - k
      return (k + (u < 0.55 ? 0 : (u - 0.55) / 0.45)) / rate
    },
  }
}
