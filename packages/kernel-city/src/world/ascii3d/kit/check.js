// The 3D ASCII cast's contract with the scenes, checked against the toon
// cast (?lab&still&v=ascii3d-contract -> window.__ascii3dContract; the tool
// tools/ascii3d-contract.mjs runs it and times set()).
//
// For every figure in MAKERS and EXTRAS it builds the toon and the 3D ASCII
// figure, drives both with the same set(o) samples and fails on:
//   missing   a member, part, point or method the toon has and it lacks
//   scale     a calibrated base scale that is not the toon's
//   height    the glyph sculpture's own height > 3% off the DESIGN height
//   points    any named point > 1 cm from the toon's
//   toon      any toon mesh still drawn (the blob shadow is allowed)
//   calls     > 4 glyph draw calls at rest (cores, skin, live, props)
//   tris      > 12k triangles (minis and extras > 4k)
//   emotes    an emote x talk level that throws or does not render a mouth
//   mouth     a talking mouth (talk > 0, level > 0) that is not one of the
//             calm shapes (atlas TALK_OK), is a round 'o' / 'O' / '0' / disc,
//             is less than 2.5x wider than tall (measured from the atlas's
//             own pixels), or opens taller than 0.45 of its width; the mini
//             also: exec / root applied
// runAscii3dContract(MAKERS, EXTRAS) -> { ok, figures: [...], mouths }
import * as THREE from 'three'
import { makeDee, makeMini } from '../../cast/dee.js'
import { makeTracy } from '../../cast/tracy.js'
import { makePip } from '../../cast/pip.js'
import { makeOdette } from '../../cast/odette.js'
import { makeGabby } from '../../cast/gabby.js'
import { makeRota } from '../../cast/rota.js'
import { makeSudo } from '../../cast/sudo.js'
import { makeOperator, makeConcierge, makeClerk, makeWatchman } from '../../cast/extras.js'
import { measure } from '../../cast/common.js'
import { atlas, M, MOUTH_INK, TALK_OK, F, G, DISC, AC, CW, CH } from './atlas.js'
import { EMOTES } from './face.js'

const TOON = { dee: makeDee, tracy: makeTracy, pip: makePip, odette: makeOdette, gabby: makeGabby, rota: makeRota, sudo: makeSudo, mini: makeMini, operator: makeOperator, concierge: makeConcierge, clerk: makeClerk, watchman: makeWatchman }
export const HEIGHT = { dee: 1.9, mini: 0.9, gabby: 1.2, tracy: 1.3, pip: 1.4, odette: 1.6, rota: 1.7, sudo: 1.85, operator: 1.7, concierge: 1.7, clerk: 1.6, watchman: 1.6 }
const SMALL = new Set(['mini', 'operator', 'concierge', 'clerk', 'watchman'])
const NO_BODY = new Set(['watchman'])
const ROUND = new Set([F('o'), F('O'), F('0'), G('o'), G('O'), G('0'), F('Q'), G('Q'), F('@'), G('@'), DISC, M.OH])
const V = (x, y, z) => new THREE.Vector3(x, y, z)
export const SAMPLES = [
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
  { t: 9.0, tags: true, tag3: 'pink', ribbonTo: V(3, 0, 6), skip: 0.7, pen: true, emote: 'chatty', talk: 0.5 },
  { t: 9.6, tags: true, tag3: 'cream', pose: 'write' },
  { t: 10.2, clipTo: V(2, 1, 2), tape: 0.8, tapeText: 'read(3, "", 4096) = -28', root: true, pose: 'notebook' },
  { t: 10.8, paper: 0.7, paperText: '/proc/1312', steam: 0.6, pose: 'counter' },
  { t: 11.4, scatter: 0.6, stamp: '-28', quill: 0.8, pose: 'carry' },
  { t: 12.0, spin: 1, droop: 0, broom: 'sweep', pose: 'sweep', bale: 1 },
  { t: 12.6, droop: 1, broom: 'lean', pose: 'lean', rulebook: true, emote: 'sheepish' },
  { t: 13.2, glove: 1, cursor: true },
  { t: 13.8, stamp: 1, pose: 'stamp', telegram: 'HUP', only: ['operator', 'concierge', 'clerk'] },
  { t: 14.4, lamp: 1, doze: 0.8, pose: 'lantern' },
  { t: 15.0, pages: true, scatter: 1, stamp: '8192', cursor: true, lens: 1 },
  { t: 15.6, pose: 'lookup', emote: 'sad', talk: 0.95, shout: true },
]
const SKIP_KEYS = new Set(['touched', 'key', 'base', 'onSet', 'glyphs', 'mood', 'ascii3d', 'hideToon', 'asciiHeight', 'k3'])

// what the renderer would draw for a figure
export function drawn(fig) {
  let calls = 0
  let tris = 0
  let toon = 0
  const U = fig.k3?.U
  const shown = (s) => !U || U.uShow.value[s >> 2].getComponent(s & 3) > 0.5
  const alive = (b) => !U || U.uBones.value[b].elements[15] > 0.5
  const walk = (o, vis) => {
    vis = vis && o.visible
    if (!vis) return
    if ((o.isMesh || o.isSprite || o.isLine || o.isPoints) && o.layers.mask !== 0) {
      if (!o.userData.ascii3d) {
        if (o !== fig.parts.blob) toon++
      } else {
        calls++
        const b = o.userData.batch
        if (b) {
          let n = 0
          for (let i = 0; i < b.n; i++) if (b.g.getY(i) > 0 && shown(Math.floor(b.mode.getX(i) / 4 + 1e-3)) && alive(b.bone.getX(i) | 0)) n++
          tris += n * 2
        } else {
          const g = o.geometry
          tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3
        }
      }
    }
    for (const c of o.children) walk(c, vis)
  }
  walk(fig.root, true)
  return { calls, tris: Math.round(tris), toon }
}

// the ink box of an atlas cell, measured from its pixels (red = ink)
export function inkBox(k) {
  const c = atlas().image
  const g = c.getContext('2d')
  const x0 = (k % AC) * CW
  const y0 = Math.floor(k / AC) * CH
  const d = g.getImageData(x0, y0, CW, CH).data
  let a = CW
  let b = -1
  let t = CH
  let u = -1
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++)
      if (d[(y * CW + x) * 4] > 100) {
        a = Math.min(a, x)
        b = Math.max(b, x)
        t = Math.min(t, y)
        u = Math.max(u, y)
      }
  return b < 0 ? { w: 0, h: 0 } : { w: b - a + 1, h: u - t + 1 }
}

export function runAscii3dContract(MAKERS, EXTRAS) {
  const out = []
  const ALL = { ...MAKERS, ...EXTRAS }
  // the mouth cells themselves
  const mouths = {}
  for (const [k, v] of Object.entries(M)) {
    const box = inkBox(v)
    mouths[k] = { ...box, declared: MOUTH_INK[v], ratio: +(box.w / Math.max(1, box.h)).toFixed(2), talking: TALK_OK.has(v) }
  }
  for (const [id, make] of Object.entries(ALL)) {
    const fails = []
    const T = TOON[id](0)
    const A = make(0)
    T.calibrate()
    A.calibrate()
    for (const k of Object.keys(T)) if (!SKIP_KEYS.has(k) && !(k in A)) fails.push(`missing member ${k}`)
    for (const k of Object.keys(T.parts)) if (!(k in A.parts)) fails.push(`missing part ${k}`)
    for (const k of Object.keys(T.points || {})) if (!(k in (A.points || {}))) fails.push(`missing point ${k}`)
    for (const k of Object.keys(T)) if (typeof T[k] === 'function' && typeof A[k] !== 'function') fails.push(`missing method ${k}`)
    if (Math.abs(A.base - T.base) > 1e-6) fails.push(`base scale ${A.base.toFixed(5)} vs toon ${T.base.toFixed(5)}`)
    const toonH = measure(T)
    A.set({ t: 0 })
    const h = A.asciiHeight()
    if (!NO_BODY.has(id) && Math.abs(h - HEIGHT[id]) / HEIGHT[id] > 0.03) fails.push(`height ${h.toFixed(3)} vs DESIGN ${HEIGHT[id]} (toon ${toonH.toFixed(3)})`)
    const rest = drawn(A)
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
      const d = drawn(A)
      maxCalls = Math.max(maxCalls, d.calls)
      maxTris = Math.max(maxTris, d.tris)
      toonDrawn = Math.max(toonDrawn, d.toon)
    })
    if (worst > 0.01) fails.push(`point ${worstAt} off by ${(worst * 100).toFixed(2)} cm`)
    if (toonDrawn) fails.push(`${toonDrawn} toon meshes still drawn`)
    if (rest.calls > 4) fails.push(`${rest.calls} draw calls at rest`)
    const triCap = SMALL.has(id) ? 4000 : 12000
    if (maxTris > triCap) fails.push(`${maxTris} triangles (> ${triCap})`)
    // every emote at every talk level: a calm mouth
    const face = A.k3?.face
    const mouthLog = []
    if (!face) fails.push('no face')
    else
      for (const em of EMOTES)
        for (const talk of [0, 0.3, 0.7, 0.95]) {
          for (const shout of talk > 0.9 ? [false, true] : [false]) {
            try {
              A.set({ t: 20 + talk, emote: em, talk, shout })
            } catch (e) {
              fails.push(`emote ${em} talk ${talk}: ${e.message}`)
              continue
            }
            const st = face.state
            if (!(st.w > 0)) fails.push(`emote ${em} talk ${talk}: no mouth`)
            if (talk > 0 && st.lv > 0) {
              const box = inkBox(st.g)
              const inkW = (box.w / CW) * st.w
              const inkH = (box.h / CW) * (st.h / 1.5)
              if (!TALK_OK.has(st.g) || ROUND.has(st.g)) fails.push(`emote ${em} talk ${talk}: round / unlisted mouth ${st.g}`)
              if (box.w < 2.5 * box.h) fails.push(`emote ${em} talk ${talk}: mouth ${st.g} only ${(box.w / box.h).toFixed(2)}x wider than tall`)
              if (inkH > 0.45 * inkW) fails.push(`emote ${em} talk ${talk}: mouth opens ${inkH.toFixed(3)} m on ${inkW.toFixed(3)} m`)
              mouthLog.push(`${em}/${st.lv}${shout ? '!' : ''}:${Object.keys(M).find((k) => M[k] === st.g)} ${(inkW * 100).toFixed(1)}x${(inkH * 100).toFixed(1)}cm`)
            }
          }
        }
    if (id === 'mini') {
      A.exec('ps')
      A.set({ t: 1, root: true, pose: 'carry' })
      const U = A.k3.U
      if (A.program() !== 'ps' || U.uExecLen.value !== 2 || U.uRoot.value !== 1) fails.push('mini: exec / root not applied')
      if (drawn(A).toon) fails.push('mini: toon meshes drawn after exec')
      A.exec(null)
      A.set({ t: 1 })
      if (U.uExecLen.value !== 0 || U.uRoot.value !== 0) fails.push('mini: exec(null) / root off not applied')
    }
    out.push({
      id,
      ok: !fails.length,
      fails: [...new Set(fails)],
      height: +h.toFixed(3),
      design: HEIGHT[id],
      toonHeight: +toonH.toFixed(3),
      base: +A.base.toFixed(5),
      toonBase: +T.base.toFixed(5),
      worstCm: +(worst * 100).toFixed(3),
      restCalls: rest.calls,
      restTris: rest.tris,
      maxCalls,
      maxTris,
      mouths: mouthLog,
    })
  }
  const mouthFails = Object.entries(mouths).filter(([, m]) => m.talking && m.w < 2.5 * m.h)
  return { ok: out.every((f) => f.ok) && !mouthFails.length, figures: out, mouths }
}
