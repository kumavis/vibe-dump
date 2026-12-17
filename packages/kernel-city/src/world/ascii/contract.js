// The ASCII cast's contract with the scenes, checked against the toon cast.
// For every maker in MAKERS and EXTRAS it builds the toon figure and the ASCII
// figure, drives both with the same set(o) over a sample of poses, faces,
// walks and props, and reports:
//   missing   any key or method the toon figure has that the ASCII one lacks
//             (figure members, parts, points)
//   height    the ASCII type's own height at idle vs the DESIGN height (> 2% fails)
//   points    every named point (crown, hand.l/r, head, chest and each toon
//             point) more than 6 cm from the toon's (fails)
//   toon      any toon mesh still drawn (layers not switched off) — fails
//   draws     glyph meshes drawn at once at worst over the samples (> 20 fails)
//   tris      triangles of those (> 10k fails)
// runContract() -> { ok, figures: [{ id, ok, fails: [...], height, worst, draws, tris }] }
import * as THREE from 'three'
import { makeDee, makeMini } from '../cast/dee.js'
import { makeTracy } from '../cast/tracy.js'
import { makePip } from '../cast/pip.js'
import { makeOdette } from '../cast/odette.js'
import { makeGabby } from '../cast/gabby.js'
import { makeRota } from '../cast/rota.js'
import { makeSudo } from '../cast/sudo.js'
import { makeOperator, makeConcierge, makeClerk, makeWatchman } from '../cast/extras.js'
import { MAKERS, EXTRAS } from './index.js'
import { measure } from '../cast/common.js'

const TOON = { dee: makeDee, tracy: makeTracy, pip: makePip, odette: makeOdette, gabby: makeGabby, rota: makeRota, sudo: makeSudo, mini: makeMini, operator: makeOperator, concierge: makeConcierge, clerk: makeClerk, watchman: makeWatchman }
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const SAMPLES = [
  { t: 0 },
  { t: 1.3, pose: 'point', emote: 'determined' },
  { t: 2.1, pose: 'think', emote: 'skeptical', talk: 0.6 },
  { t: 2.7, walk: 0.37, emote: 'happy' },
  { t: 3.3, walk: 1.81, pose: { point: 0.5 }, facing: 1.2 },
  { t: 4.0, pose: 'offer', ticket: 'ls -l', emote: 'smug' },
  { t: 4.6, pose: 'type', look: V(2, 1.5, 3), talk: 0.9 },
  { t: 5.2, pose: 'crouch', emote: 'worried' },
  { t: 5.9, pose: 'notebook', notebook: 1, slip: 1 },
  { t: 6.4, pose: 'carry', puff: 0.4, emote: 'surprised' },
  { t: 7.1, pose: 'shrug', shimmer: 0.5, scale: 0.8 },
  { t: 7.7, pose: 'raise', ticket: '-28' },
  { t: 8.3, pose: { tiphat: 1 }, emote: 'happy' },
  // props, every figure (each ignores what is not its own)
  { t: 9.0, tags: true, tag3: 'pink', ribbonTo: V(3, 0, 6), skip: 0.7, pen: true, emote: 'chatty', talk: 0.5 },
  { t: 9.6, tags: true, tag3: 'cream', pose: 'write' },
  { t: 10.2, clipTo: V(2, 1, 2), tape: 0.8, tapeText: 'read(3, "", 4096) = -28', root: true, pose: 'notebook' },
  { t: 10.8, paper: 0.7, paperText: '/proc/1312', steam: 0.6, pose: 'counter' },
  { t: 11.4, scatter: 0.6, stamp: '-28', quill: 0.8, pose: 'carry' },
  { t: 12.0, spin: 1, droop: 0, broom: 'sweep', pose: 'sweep', bale: 1 },
  { t: 12.6, droop: 1, broom: 'lean', pose: 'lean', rulebook: true, emote: 'sheepish' },
  { t: 13.2, glove: 1 },
  { t: 13.8, stamp: 1, pose: 'stamp', telegram: 'HUP', only: ['operator', 'concierge', 'clerk'] },
  { t: 14.4, lamp: 1, doze: 0.8, pose: 'lantern' },
  { t: 15.0, pages: true, scatter: 1, stamp: '8192', cursor: true },
]
const HEIGHT = { dee: 1.9, mini: 0.9, gabby: 1.2, tracy: 1.3, pip: 1.4, odette: 1.6, rota: 1.7, sudo: 1.85, operator: 1.7, concierge: 1.7, clerk: 1.6, watchman: 1.6 }
// the watchman has no body (the idle task is nobody): his height is not type
const NO_BODY = new Set(['watchman'])

function keysOf(f) {
  return Object.keys(f).filter((k) => !['touched', 'key', 'base', 'onSet', 'glyphs', 'mood', 'ascii', 'track', 'hideToon', 'asciiHeight', 'dress', 'turn', 'prop', 'face'].includes(k))
}

function drawn(root) {
  // what the renderer would draw for this figure: visible ascii meshes (ancestors visible)
  let calls = 0
  let tris = 0
  let toon = 0
  const walk = (o, vis) => {
    vis = vis && o.visible
    if (!vis) return
    if ((o.isMesh || o.isSprite || o.isLine || o.isPoints) && o.layers.mask !== 0) {
      if (!o.userData.ascii) toon++
      else {
        calls++
        const g = o.geometry
        const n = g.index ? g.index.count : g.attributes.position.count
        const r = g.drawRange
        const c = Math.min(n, r.count === Infinity ? n : r.count)
        tris += (c / 3) * (o.isInstancedMesh ? o.count : 1)
      }
    }
    for (const c of o.children) walk(c, vis)
  }
  walk(root, true)
  return { calls, tris, toon }
}

export function runContract() {
  const out = []
  const ALL = { ...MAKERS, ...EXTRAS }
  for (const [id, toonMake] of Object.entries(TOON)) {
    const fails = []
    const make = ALL[id]
    if (!make) {
      out.push({ id, ok: false, fails: ['no ASCII maker'] })
      continue
    }
    const T = toonMake(0)
    const A = make(0)
    T.calibrate()
    A.calibrate()
    // members
    for (const k of keysOf(T)) if (!(k in A)) fails.push(`missing member ${k}`)
    for (const k of Object.keys(T.parts)) if (!(k in A.parts)) fails.push(`missing part ${k}`)
    for (const k of Object.keys(T.points || {})) if (!(k in (A.points || {}))) fails.push(`missing point ${k}`)
    for (const k of Object.keys(T)) if (typeof T[k] === 'function' && typeof A[k] !== 'function') fails.push(`missing method ${k}`)
    // height: the type against the toon as it actually stands (the toon's
    // calibration is linear in scale except where shortLegs drops the rig, so
    // its real height can sit under DESIGN's; the type must match the toon)
    const toonH = measure(T)
    A.set({ t: 0 })
    const h = A.asciiHeight()
    const want = +toonH.toFixed(3)
    if (!NO_BODY.has(id) && Math.abs(h - want) / want > 0.02) fails.push(`height ${h.toFixed(3)} vs toon ${want} (DESIGN ${HEIGHT[id]})`)
    // where the height goes: top of toon vs type under each joint
    const tops = {}
    const box = new THREE.Box3()
    const top = (node, ascii) => {
      box.makeEmpty()
      node.updateMatrixWorld(true)
      node.traverse((o) => {
        if (!o.isMesh || o.name === 'outline' || !o.visible) return
        if (!!o.userData.ascii !== ascii) return
        if (ascii ? !o.userData.asciiMeasure : o.userData.noMeasure) return
        let p = o.parent
        while (p) {
          if (!p.visible) return
          p = p.parent
        }
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
        box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
      })
      return box.isEmpty() ? null : +box.max.y.toFixed(3)
    }
    T.set({ t: 0 })
    for (const [k, n] of [['head', 'head'], ['torso', 'torso'], ['legs', 'hips']]) tops[k] = [top(T.parts[n], false), top(A.parts[n], true)]
    // points across the samples
    const names = ['crown', 'hand.l', 'hand.r', 'head', 'chest', ...Object.keys(T.points || {}).filter((k) => !['hand.l', 'hand.r', 'head', 'chest'].includes(k))]
    let worst = 0
    let worstAt = ''
    let maxCalls = 0
    let maxTris = 0
    let toonDrawn = 0
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    if (id === 'mini') {
      T.exec('ps')
      A.exec('ps')
    }
    SAMPLES.forEach((s0, i) => {
      if (s0.only && !s0.only.includes(id)) return
      const { only, ...s } = s0
      const o = { pos: V(0.3, 0.1, -0.2), facing: 0.4, ...s }
      try {
        T.set({ ...o })
        A.set({ ...o })
      } catch (e) {
        fails.push(`set threw on sample ${i}: ${e.message}`)
        return
      }
      for (const n of names) {
        try {
          T.point(n, a)
          A.point(n, b)
          const d = a.distanceTo(b)
          if (d > worst) {
            worst = d
            worstAt = `${n}@${i}`
          }
        } catch (e) {
          fails.push(`point ${n}: ${e.message}`)
        }
      }
      A.root.updateMatrixWorld(true)
      const d = drawn(A.root)
      maxCalls = Math.max(maxCalls, d.calls)
      maxTris = Math.max(maxTris, d.tris)
      toonDrawn = Math.max(toonDrawn, d.toon)
    })
    if (worst > 0.06) fails.push(`point ${worstAt} off by ${(worst * 100).toFixed(1)} cm`)
    if (toonDrawn) fails.push(`${toonDrawn} toon meshes still drawn`)
    if (maxCalls > 20) fails.push(`${maxCalls} draw calls`)
    if (maxTris > 10000) fails.push(`${Math.round(maxTris)} triangles`)
    out.push({ id, ok: !fails.length, fails: [...new Set(fails)], height: NO_BODY.has(id) ? null : +h.toFixed(3), want, design: HEIGHT[id], worstCm: +(worst * 100).toFixed(2), draws: maxCalls, tris: Math.round(maxTris), tops })
  }
  return { ok: out.every((f) => f.ok), figures: out }
}
