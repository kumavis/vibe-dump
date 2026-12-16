// Typeset puppets: the face, typed in white on the black screen inside the
// O head. Glyph swaps, never shapes:
//   eyes   o - ^ O and > < (determined)     blink / squint: -
//   mouth  _ ‿ ⌒ and a small soft oval for surprise (m:oh). Talking is calm
//          lip flap, never a round O: the line sags open (m:sag), drops to a
//          small solid bar (m:bar) and, only at the loudest, parts into a
//          flat lens (m:part); a smile (and chatty, the speaking default)
//          talks through the sag and a D (m:grin, m:grin2), a frown through
//          an upturned lip and D (m:pout, m:fret). The top lip stays put
//          and the jaw drops. A line from the film's voice track is held on
//          twos (voice.js). Custom marks in glyph.js.
//   brows  two ▀ bars that raise and tilt from the FACES table
// A profile face sits on the side screens of the head's side card (one eye,
// a > nose, a small mouth), so a figure in profile still looks and talks.
//
// The whole face is ONE mesh: its geometry is rebuilt (and cached, a few
// dozen states per figure) whenever the typed state changes, holding a
// front range and a side range that the turn card picks per camera.
//
//   makeFace(fig, spec) -> { mesh, update(o, t) }   (update runs in onSet)
//   spec: { ink, mouthInk, front: { z, eyeY, sep, eyeW, mouthY, mouthW, browDY, browW },
//           side: { x, eyeY, eyeZ, noseY, noseZ, mouthY, mouthZ, eyeW } }
import * as THREE from 'three'
import { FACES, blinkAt } from '../rig.js'
import { slug } from './glyph.js'
import { rangedGeo, pickRange, sectorOf } from './skel.js'
import { addOnSet } from '../cast/common.js'

export function mixFace(emote) {
  const w = typeof emote === 'string' ? { [emote]: 1 } : emote || { neutral: 1 }
  const out = { bl: [0, 0], br: [0, 0], eye: 0, squint: 0, smile: 0, side: 0, mouth: 'flat', key: 'neutral' }
  let tot = 0
  let best = 0
  for (const [k, v] of Object.entries(w)) {
    const f = FACES[k]
    if (!f || !v) continue
    tot += v
    out.bl[0] += f.bl[0] * v
    out.bl[1] += f.bl[1] * v
    out.br[0] += f.br[0] * v
    out.br[1] += f.br[1] * v
    out.eye += f.eye * v
    out.squint += f.squint * v
    out.smile += f.smile * v
    out.side += (f.side || 0) * v
    if (v > best) {
      best = v
      out.mouth = f.mouth
      out.key = k
    }
  }
  if (!tot) return mixFace('neutral')
  for (const k of ['eye', 'squint', 'smile', 'side']) out[k] /= tot
  out.bl = out.bl.map((x) => x / tot)
  out.br = out.br.map((x) => x / tot)
  return out
}
export function eyeGlyph(F, blink) {
  if (blink > 0.5) return '-'
  if (F.squint > 0.75) return '-'
  if (F.key === 'determined') return '>'
  if (F.smile > 0.45 && F.squint >= 0.3) return '^'
  if (F.eye >= 1.2) return 'O'
  return 'o'
}
// talk: the voice's loudness 0..1 -> 0 shut (the emote's own mouth),
// 1 the line sags open, 2 a small bar, 3 a flat open lens (peaks only)
export function talkLevel(talk) {
  if (talk <= 0.2) return 0
  if (talk <= 0.55) return 1
  if (talk <= 0.82) return 2
  return 3
}
// the emote's mouth at rest, and the shapes it talks through, by level
const REST = { smile: '‿', frown: '⌒', o: 'm:oh' }
const TALK = {
  flat: [null, 'm:sag', 'm:bar', 'm:part'],
  // (chatty, every speaker's default face, is a smile: its quiet talk must
  // move too, so level 1 is the closed sag, not the resting curve again)
  smile: [null, 'm:sag', 'm:grin', 'm:grin2'],
  frown: [null, 'm:pout', 'm:fret', 'm:fret'],
  o: [null, 'm:sag', 'm:bar', 'm:part'],
}
export function mouthGlyph(F, lv) {
  const fam = TALK[F.mouth] ? F.mouth : 'flat'
  return lv > 0 ? TALK[fam][lv] : REST[F.mouth] || '_'
}
// a mouth's size on the front screen (h only where a mark is stretched)
function mouthBox(mg, W) {
  if (mg === '_') return { w: W, h: W * 0.22 }
  if (mg === '‿' || mg === '⌒') return { w: W }
  if (mg === 'm:oh') return { w: W * 0.62 }
  return { w: W * 1.15 }
}
const q = (x, s) => Math.round(x / s)

// a figure's voice (voice.js): (t, talk) -> the loudness its mouth shows,
// held on twos for a line from the film's voice track
const VOICES = new WeakMap()
export function giveVoice(fig, voice) {
  if (voice) VOICES.set(fig, voice)
}

export function makeFace(fig, spec) {
  const ink = spec.ink || 'W'
  const mInk = spec.mouthInk || ink
  const Fr = { z: 0.17, eyeY: 0.05, sep: 0.085, eyeW: 0.075, mouthY: -0.13, mouthW: 0.1, browDY: 0.1, browW: 0.08, ...spec.front }
  const Sd = spec.side ? { eyeY: Fr.eyeY, eyeZ: 0.05, noseY: Fr.eyeY - 0.06, noseZ: 0.17, mouthY: Fr.mouthY, mouthZ: 0.1, eyeW: Fr.eyeW * 0.9, ...spec.side } : null
  const D = 0.03
  const cache = new Map()
  const build = (e, mg, bl, br, shift) => {
    const front = []
    // eyes
    for (const sd of [1, -1]) {
      const ch = e === '>' ? (sd > 0 ? '<' : '>') : e
      const w = e === 'O' ? Fr.eyeW * 1.25 : Fr.eyeW
      front.push(slug(ch, { w, h: ch === '-' ? w * 0.28 : undefined, d: D, color: ink, bake: true, at: [sd * Fr.sep, Fr.eyeY, Fr.z] }))
    }
    // brows
    for (const [sd, [raise, tilt]] of [[1, bl], [-1, br]]) {
      front.push(slug('▀', { w: Fr.browW, h: Fr.browW * 0.24, d: D, color: ink, bake: true, at: [sd * Fr.sep, Fr.eyeY + Fr.browDY + raise, Fr.z], rot: [0, 0, -tilt * sd * 0.9] }))
    }
    // mouth: the shut line and the emote curves sit centred on mouthY as
    // they always have; the talking shapes hang from the shut line's top
    const mb = mouthBox(mg, Fr.mouthW)
    const hang = mg.startsWith('m:') && mg !== 'm:oh'
    const top = Fr.mouthY + Fr.mouthW * 0.11
    front.push(slug(mg, { w: mb.w, h: mb.h, d: D, color: mInk, bake: true, anchor: hang ? [0, 1] : [0, 0], at: [shift, hang ? top : Fr.mouthY, Fr.z] }))
    const side = []
    if (Sd) {
      for (const sx of [1, -1]) {
        const rot = [0, (sx * Math.PI) / 2, 0]
        const x = sx * Sd.x
        const pe = e === '>' ? '-' : e
        const w = pe === 'O' ? Sd.eyeW * 1.2 : Sd.eyeW
        side.push(slug(pe, { w, h: pe === '-' ? w * 0.28 : undefined, d: D, color: ink, bake: true, at: [x, Sd.eyeY, Sd.eyeZ], rot }))
        // the brow over the profile eye: raise only
        const r = (sx > 0 ? bl : br)[0]
        side.push(slug('▀', { w: Sd.eyeW * 1.1, h: Sd.eyeW * 0.26, d: D, color: ink, bake: true, at: [x, Sd.eyeY + Fr.browDY + r, Sd.eyeZ], rot }))
        // the nose points where the figure faces
        side.push(slug(sx > 0 ? '<' : '>', { w: Sd.eyeW * 0.8, d: D, color: ink, bake: true, at: [x, Sd.noseY, Sd.noseZ], rot }))
        // in profile the same shapes, smaller: a lip line that parts
        const pw = mg === 'm:oh' ? Sd.eyeW * 0.6 : mg.startsWith('m:') ? Sd.eyeW * 1.05 : Sd.eyeW * 0.85
        const ph = mg === '_' ? pw * 0.24 : undefined
        const pTop = Sd.mouthY + Sd.eyeW * 0.85 * 0.12
        side.push(slug(mg, { w: pw, h: ph, d: D, color: mInk, bake: true, anchor: hang ? [0, 1] : [0, 0], at: [x, hang ? pTop : Sd.mouthY, Sd.mouthZ], rot }))
      }
    }
    return rangedGeo({ front, side })
  }
  const geoFor = (key, args) => {
    let g = cache.get(key)
    if (g) {
      cache.delete(key)
      cache.set(key, g)
      return g
    }
    g = build(...args)
    cache.set(key, g)
    if (cache.size > 48) {
      const [k0, g0] = cache.entries().next().value
      if (g0 !== mesh.geometry) {
        cache.delete(k0)
        g0.dispose()
      }
    }
    return g
  }
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), fig.mood.flat)
  mesh.userData.ascii = true
  mesh.userData.noBake = true
  mesh.userData.noMeasure = true
  mesh.name = 'face'
  mesh.onBeforeRender = (r, s, cam) => pickRange(mesh.geometry, Sd ? sectorOf(mesh, cam) : 'front')
  fig.parts.head.add(mesh)
  fig.glyphs.push(mesh)
  let cur = null
  const update = (o, t) => {
    const F = mixFace(o.emote)
    const blink = Math.max(blinkAt(t, fig.look?.seed ?? 1), o.blink || 0)
    const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
    const voice = VOICES.get(fig)
    const held = voice ? voice(o.tRaw ?? o.t ?? t, talk) : talk
    const lv = talkLevel(held)
    const e = eyeGlyph(F, blink)
    const mg = mouthGlyph(F, lv)
    const lift = (F.eye - 1) * 0.04
    const bl = [q(F.bl[0] * 1.3 + lift, 0.01) * 0.01, q(F.bl[1], 0.1) * 0.1]
    const br = [q(F.br[0] * 1.3 + lift, 0.01) * 0.01, q(F.br[1], 0.1) * 0.1]
    const shift = q(F.side * 1.2, 0.01) * 0.01
    const key = `${e}|${mg}|${bl}|${br}|${shift}`
    if (key !== cur) {
      cur = key
      mesh.geometry = geoFor(key, [e, mg, bl, br, shift])
    }
  }
  addOnSet(fig, update)
  return { mesh, update, spec: { front: Fr, side: Sd } }
}
