// Set-lab scale figures for the Text Mode take, typeset: setlab.js imports
// makeDee from here instead of cast/dee.js when the take is textmode (or
// &ascii). It returns one object that looks like a figure to the lab (root,
// set, calibrate, parts) but stands ASCII Dee at the take's stand and Gabby
// beside her (and, with &mini=ps, a mini-Dee in its program cap).
// Stills can pose them from the URL:
//   &dp=point &de=determined &dt=0.6     Dee's pose, emote, talk
//   &gp=write &ge=chatty &gt=0.8         Gabby's
//   &gs=1.3,0,-0.4                       Gabby's offset from Dee (stand-local x, y, z)
//   &walk                                both walking in place
//   &ticket=ls                           a ticket in Dee's hand
//   &mini=ps                             a mini-Dee in a 'ps' cap at her side (&root: sudo #)
//   &puff=0.4 &shim=0.5                  fork puff on the mini / exec shimmer on Gabby
import * as THREE from 'three'
import { makeDee as asciiDee, makeMini, makeGabby } from './index.js'

const q = new URLSearchParams(location.search)
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d)
const vec = (k, d) => (q.has(k) ? q.get(k).split(',').map(Number) : d)

export function makeDee() {
  const dee = asciiDee()
  const gab = makeGabby()
  const mini = q.has('mini') ? makeMini(1) : null
  for (const f of [dee, gab, mini]) f && f.calibrate()
  const root = new THREE.Group()
  root.add(dee.root, gab.root)
  if (mini) root.add(mini.root)
  const off = new THREE.Vector3(...vec('gs', [1.35, 0, -0.35]))
  const moff = new THREE.Vector3(-0.85, 0, -0.2)
  const p = new THREE.Vector3()
  return {
    root,
    parts: { face: dee.parts.face, blob: dee.parts.blob },
    figures: [dee, gab, mini].filter(Boolean),
    calibrate() {},
    set(o) {
      const t = o.t ?? 0
      const walk = q.has('walk') ? t * 1.6 + 0.25 : null
      const f = o.facing || 0
      dee.set({ ...o, pose: q.get('dp') || o.pose, emote: q.get('de') || o.emote, talk: num('dt', 0), cursor: !q.has('dt') && !q.has('nocursor'), walk, ticket: q.get('ticket') || null, notebook: q.get('dp') === 'notebook' ? 1 : 0 })
      p.copy(off).applyAxisAngle(new THREE.Vector3(0, 1, 0), f).add(o.pos)
      gab.set({ t, pos: p, facing: f + num('gf', -0.35), pose: q.get('gp') || 'idle', emote: q.get('ge') || 'chatty', talk: num('gt', 0.0), walk, tags: true, shimmer: num('shim', 0), ribbonTo: q.has('ribbon') ? [p.clone().add(new THREE.Vector3(-2, 0, 2)), p.clone().add(new THREE.Vector3(-4, 0, 6))] : null })
      if (mini) {
        mini.exec(q.get('mini') || null)
        p.copy(moff).applyAxisAngle(new THREE.Vector3(0, 1, 0), f).add(o.pos)
        mini.set({ t, pos: p, facing: f + 0.4, pose: 'offer', ticket: q.get('mini') + '\n1312', emote: 'happy', root: q.has('root'), puff: num('puff', 0), walk })
      }
    },
  }
}
