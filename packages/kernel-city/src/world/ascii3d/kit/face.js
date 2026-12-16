// 3D ASCII kit: the emoticon face, a puppet in a terminal window on the head.
//
//   makeFace(K, spec) -> { state, spec }       (call before K.finish())
//   spec = {
//     bone: 'head',
//     z,                         the face plane (head space)
//     window: [x, y, hw, hh],    cut out of the HEAD shell, framed round
//     surf: (x, y) => { z, n },  the head's front surface, for the frame
//     frame: 'round' | 'staff' | null    .--. |  | '--'  or  + - |  (kernel staff)
//     eye: { sep, y, w, h, dots },       dots: the mini's simple dot eyes
//     brow: { sep, y, w, h },  mouth: { y, w },  cheek: { x, y },
//     mark: [x, y, z],  think: [x, y, z],  sweat: [x, y, z],  nose: bool,
//     gaze: [gx, gy]             how far the face slides toward the look
//     col: { face, frame, pink, teal, mark, ink }
//   }
// Every emote of the toon face table (rig.js FACES + cast/common.js) has a
// puppet entry; mixed emotes blend the numbers and swap glyphs past half
// (scrambling only where the top two cross).
// Eyes follow look with pupils, lids drop from blinkAt and the FACES squint,
// brows raise and tilt (and cut holes in the history print round them),
// marks '?' '!' '~', sweat and tears. The cards half turn to the camera, so a
// profile still has an eye, a '>' nose and a mouth on the face's edge.
//
// THE MOUTH (the talking rules, all figures): talk is read through the
// figure's voice (voice.js: held on twos, hysteresis) into 4 levels:
//   L0 the emote's rest mouth   L1 a flat line, thicker, lowered
//   L2 the upper lip stays on the shut line, the lower lip drops a little
//   L3 the lower lip becomes a small flat-topped soft curve (never a ring)
// Every talking shape is >= 2.5x wider than tall and narrows as it opens
// (atlas.js MOUTH_INK). Families: happy / chatty / sheepish talk through a
// smile (L3 a small half-moon no taller than L2); sad / worried flipped;
// skeptical and smug from one side; sleepy at most L1; determined flat lips
// only; surprised rests on a small 'o' and talks in the flat shapes. A shout
// (set({ shout: true }), only where the script marks one) widens L3 by 20%,
// widens the eyes and pops a '!'. Never a round O, teeth or tongue while
// talking. The mouth keeps its distance under the eyes (they slide together).
import * as THREE from 'three'
import { hash, blinkAt } from '../../rig.js'
import { poseOf } from '../../cast/common.js'
import { F, BLOCK, DROP, DISC, RAMP, M } from './atlas.js'
import { FAM } from './shader.js'
import { spow } from './shell.js'
import { voiceOf, heldLevel } from './voice.js'

const H = Math.PI / 2
// per eye [her left, her right]: glyph, size, lid; brows [raiseL, tiltL, raiseR, tiltR]; pupil bias
export const FACE = {
  neutral: { eye: ['o', 'o'], es: [1, 1], lid: [0, 0], brow: [0, 0, 0, 0], pup: [0, 0] },
  happy: { eye: ['^', '^'], es: [1.1, 1.1], lid: [0, 0], brow: [0.03, -0.1, 0.03, -0.1], pup: [0, 0], cheeks: 1, squash: [1.02, 0.98] },
  chatty: { eye: ['^', '^'], es: [1.15, 1.15], lid: [0, 0], brow: [0.04, -0.05, 0.04, -0.05], pup: [0, 0], cheeks: 1 },
  skeptical: { eye: ['o', 'o'], es: [0.85, 1.15], lid: [0.5, 0.05], brow: [-0.03, -0.25, 0.07, 0.3], pup: [-0.8, 0], mark: '?' },
  surprised: { eye: ['O', 'O'], es: [1.25, 1.25], lid: [0, 0], brow: [0.07, 0, 0.07, 0], pup: [0, 0], mark: '!', squash: [0.97, 1.04], startle: 1 },
  worried: { eye: ['o', 'o'], es: [0.9, 0.9], lid: [0, 0], brow: [0.04, -0.45, 0.04, -0.45], pup: [0, 0.8], sweat: 1, squash: [1.02, 0.97], tremble: 1 },
  determined: { eye: ['o', 'o'], es: [0.95, 0.95], lid: [0.3, 0.3], brow: [-0.03, 0.5, -0.03, 0.5], pup: [0, -0.2], squash: [1.03, 0.98] },
  smug: { eye: ['o', 'o'], es: [1, 1], lid: [0.6, 0.6], brow: [0.0, 0.12, 0.05, -0.15], pup: [0.9, 0], mark: '~' },
  sheepish: { eye: ['^', '^'], es: [0.9, 0.9], lid: [0, 0], brow: [0.04, -0.35, 0.04, -0.35], pup: [0, 0], cheeks: 1 },
  sleepy: { eye: ['o', 'o'], es: [0.95, 0.95], lid: [0.72, 0.72], brow: [-0.02, 0, -0.02, 0], pup: [0, -0.6] },
  sad: { eye: ['o', 'o'], es: [0.9, 0.9], lid: [0.15, 0.15], brow: [0.04, -0.5, 0.04, -0.5], pup: [0, -0.8], tear: 1 },
}
export const EMOTES = Object.keys(FACE)
const FNUM = ['es', 'lid', 'brow', 'pup', 'squash']

// ---- the mouth: rest shapes and talking families (s: size, dx: side offset in mouth widths)
const REST = {
  neutral: { g: M.SHUT },
  happy: { g: M.SMILE, s: 1.05 },
  chatty: { g: M.SMILE },
  sheepish: { g: M.SMILE, s: 0.75, dx: 0.1 },
  smug: { g: M.SMILE, s: 0.9, roll: -0.3, dx: -0.25 },
  skeptical: { g: M.WAVE, s: 0.85, roll: 0.12, dx: 0.25 },
  surprised: { g: M.OH, s: 1.3 },
  worried: { g: M.WAVE, s: 0.9 },
  determined: { g: M.SHUT, s: 0.95 },
  sleepy: { g: M.SHUT, s: 0.8 },
  sad: { g: M.SMILE, s: 0.9, roll: Math.PI },
}
const FAMILY = {
  neutral: 'flat', surprised: 'flat', determined: 'det', sleepy: 'sleepy',
  happy: 'smile', chatty: 'smile', sheepish: 'smile',
  smug: 'smugside', skeptical: 'side', sad: 'frown', worried: 'frown',
}
const SHAPES = {
  flat: { g: [M.L1, M.L2, M.L3] },
  det: { g: [M.L1, M.L2F, M.L2F] },
  sleepy: { g: [M.L1, M.L1, M.L1] },
  smile: { g: [M.SMILE, M.SMILE2, M.SMILE3] },
  frown: { g: [M.SMILE, M.SMILE2, M.SMILE3], roll: Math.PI },
  side: { g: [M.L1, M.L2, M.L3], roll: 0.12, dx: 0.22 },
  smugside: { g: [M.SMILE, M.SMILE2, M.SMILE3], roll: -0.22, dx: -0.22 },
}
// emote (dominant key), level 0..3, shout -> { g, roll, s, sx, dx, dy } (dy in mouth widths, down)
export function mouthShape(key, lv, { shout = false } = {}) {
  if (!lv) {
    const r = REST[key] || REST.neutral
    return { g: r.g, roll: r.roll || 0, s: r.s || 1, sx: 1, dx: r.dx || 0, dy: 0 }
  }
  const f = SHAPES[FAMILY[key] || 'flat']
  const l = Math.min(3, lv)
  return { g: f.g[l - 1], roll: f.roll || 0, s: 1, sx: shout && l === 3 ? 1.2 : 1, dx: f.dx || 0, dy: l === 1 ? 0.03 : 0 }
}

const clamp = THREE.MathUtils.clamp
const _v = new THREE.Vector3()
const _sq = new THREE.Matrix4()

export function makeFace(K, spec) {
  const S = {
    bone: 'head',
    z: 0.3,
    window: [0, -0.05, 0.21, 0.18],
    frame: 'round',
    eye: { sep: 0.105, y: -0.005, w: 0.15, h: 0.22, dots: false },
    brow: { sep: 0.11, y: 0.125, w: 0.19, h: 0.15 },
    mouth: { y: -0.16, w: 0.09 },
    cheek: { x: 0.175, y: -0.095 },
    mark: [-0.42, 0.12, 0.05],
    think: [0.4, 0.36, 0.05],
    sweat: [-0.29, 0.12, 0.16],
    nose: true,
    gaze: [0.04, 0.025],
    holes: true,
    ...spec,
  }
  S.col = { face: '#fff8e8', frame: '#2fd0c6', pink: '#ff4f7b', teal: '#2fd0c6', mark: '#e9b54a', ink: '#141c31', ...spec.col }
  const C = Object.fromEntries(Object.entries(S.col).map(([k, v]) => [k, new THREE.Color(v)]))
  const hb = K.B[S.bone]
  const [sx0, sy0, sw, shh] = S.window
  K.U.uScreen.value.set(sx0, sy0, sw, shh)

  // ---- the window frame: static cards on the skin
  if (S.frame && S.surf) {
    const N = S.frame === 'staff' ? 28 : 36
    const sp = (i) => {
      const a = (i / N) * Math.PI * 2
      const k = S.frame === 'staff' ? 0.25 : 0.5
      return [sx0 + sw * 1.1 * spow(Math.cos(a), k), sy0 + shh * 1.12 * spow(Math.sin(a), k)]
    }
    for (let i = 0; i < N; i++) {
      const [x, y] = sp(i)
      const [x0, y0] = sp(i - 0.5)
      const [x1, y1] = sp(i + 0.5)
      const m = Math.abs(Math.atan2(Math.abs(y1 - y0), Math.abs(x1 - x0)))
      let ch = m < 0.4 ? '-' : m > 1.17 ? '|' : y > sy0 ? '.' : "'"
      if (S.frame === 'staff' && m >= 0.4 && m <= 1.17) ch = '+'
      const { z, n } = S.surf(x, y)
      K.card({ p: [x, y, z + 0.01], n, up: [0, 1, 0], mode: 2, col: C.frame, fam: FAM.FRAME, g: F(ch), w: 0.055, h: 0.082, bone: hb })
    }
  }

  const L0 = K.reserveLive(17)
  const live = () => K.live
  const put = (i, o) => live().put(L0 + i, { n: [0, 0, 1], up: [0, 1, 0], mode: 2, fam: FAM.FACE, bone: hb, ...o })
  const hide = (i) => live().hide(L0 + i)
  const FB = { es: [0, 0], lid: [0, 0], brow: [0, 0, 0, 0], pup: [0, 0], squash: [0, 0] }
  const state = { key: 'neutral', lv: 0, g: M.SHUT, talk: 0, held: 0, roll: 0, w: 0, h: 0 }
  const seed = K.seed
  const cw = (S.mouth.w * 64) / 54 // a mouth card whose SHUT ink is mouth.w wide

  K.frame((o, t, { M: Bm }) => {
    const pose = poseOf(o)
    const em = typeof o.emote === 'string' ? { [o.emote]: 1 } : o.emote || { neutral: 1 }
    let tot = 0
    let top = 'neutral'
    let topW = 0
    let nextW = 0
    for (const k in em) {
      if (!FACE[k] || !(em[k] > 0)) continue
      tot += em[k]
      if (em[k] > topW) (nextW = topW), (topW = em[k]), (top = k)
      else if (em[k] > nextW) nextW = em[k]
    }
    for (const k of FNUM) FB[k].fill(0)
    let cheeks = 0
    let sweat = 0
    let tremble = 0
    let startle = 0
    let tear = 0
    const wsum = tot > 0 ? tot : 1
    const ems = tot > 0 ? em : { neutral: 1 }
    for (const k in ems) {
      const f = FACE[k]
      if (!f || !(ems[k] > 0)) continue
      const w = ems[k] / wsum
      for (const n of FNUM) {
        const v = f[n] || [1, 1]
        for (let j = 0; j < FB[n].length; j++) FB[n][j] += v[j] * w
      }
      cheeks += (f.cheeks || 0) * w
      sweat += (f.sweat || 0) * w
      tremble += (f.tremble || 0) * w
      startle += (f.startle || 0) * w
      tear += (f.tear || 0) * w
    }
    const dom = topW / wsum
    const key = dom > 0.5 ? top : 'neutral'
    const Fg = FACE[key]
    // glyphs scramble only at the crossing of a cross-fade (the top two within
    // 10%); a held blend ({ neutral: 0.55, worried: 0.45 }, a think) keeps the
    // dominant emote's glyphs and blends the numbers, as the toon does
    const scramble = tot > 0 && nextW > topW * 0.9
    K.U.uStartle.value = startle
    // the voice: held on twos, with hysteresis
    const talk = clamp(o.talk || 0, 0, 1)
    const vf = voiceOf(K.fig)
    const [now, prev] = vf ? vf(o.tRaw ?? o.t ?? t, talk) : [talk, talk]
    const lv = talk > 0 ? heldLevel(now, prev) : 0
    const shout = !!o.shout && lv > 0

    // the head squashes with the face (and a little as it talks)
    const sqx = FB.squash[0]
    const sqy = FB.squash[1] + (lv ? 0.004 * lv : 0)
    Bm[hb].multiply(_sq.makeScale(sqx, sqy, sqx))
    const tx = tremble > 0.3 ? Math.sin(t * 47) * 0.006 * tremble : 0

    // gaze: where the look target sits in head space
    let gx = 0
    let gy = 0
    if (o.look) {
      _v.copy(o.look)
      K.fig.parts.head.worldToLocal(_v)
      gx = clamp(Math.atan2(_v.x, _v.z) / 0.7, -1, 1)
      gy = clamp(Math.atan2(_v.y, Math.hypot(_v.x, _v.z)) / 0.5, -1, 1)
    } else {
      const k = Math.floor(t * 0.8 + seed * 0.3)
      if (hash(k * 1.7 + seed) > 0.45) {
        gx += (hash(k * 3.1 + seed) - 0.5) * 1.2
        gy += (hash(k * 5.3 + seed) - 0.5) * 0.6
      }
    }
    if (pose.notebook || pose.type || pose.write) gy = Math.min(gy, -0.8)
    if (pose.lookup) gy = Math.max(gy, 0.9)
    const fsx = gx * S.gaze[0] + tx
    const fsy = gy * S.gaze[1]
    const fz = S.z
    const blink = Math.max(blinkAt(t, seed), o.blink || 0)
    const scr = (i, ch) => (scramble ? F(RAMP[Math.floor(hash(Math.floor(t * 24) + i * 7.7 + seed) * RAMP.length)]) : F(ch))
    const detBeat = key === 'determined' && t / 3.2 - Math.floor(t / 3.2) > 0.55 && t / 3.2 - Math.floor(t / 3.2) < 0.68
    const E = S.eye
    for (const s of [0, 1]) {
      const side = s === 0 ? 1 : -1
      const en = [side * 0.45, 0, 1] // turned out a little, so the far eye drops away in profile
      let ch = Fg.eye[s]
      if (detBeat) ch = s === 0 ? '<' : '>'
      const es = FB.es[s] * (shout ? 1.12 : 1)
      const round = ch === 'o' || ch === 'O'
      const ex = side * E.sep + fsx
      const ey = E.y + fsy
      const w = E.w * es
      const h = E.h * es
      let lid = clamp(FB.lid[s], 0, 1)
      if (blink > 0.5) {
        if (round && !E.dots) lid = 1
        else ch = '-'
      }
      if (E.dots && round) {
        // the mini's dot eyes: a disc that squashes shut
        const d = w * 0.55 * (ch === 'O' ? 1.2 : 1)
        put(s, { n: en, p: [ex + gx * 0.01, ey + gy * 0.008, fz], col: C.face, g: DISC, w: (d * 64) / 48, h: ((d * 96) / 48) * Math.max(0.25, 1 - lid * 0.75) })
        hide(8 + s)
        hide(10 + s)
        hide(12 + s)
      } else {
        put(s, { n: en, p: [ex, ey, fz], col: C.face, g: scr(s, ch), w, h })
        const eh = h * (ch === 'O' ? 0.3 : 0.22)
        const ew = w * (ch === 'O' ? 0.33 : 0.27)
        if (round && !scramble && lid < 0.9) {
          const px = clamp(gx * 0.7 + FB.pup[0], -1, 1)
          const py = clamp(gy * 0.7 + FB.pup[1], -1, 1)
          const pr = (ch === 'O' ? 0.022 : 0.018) * es * (E.w / 0.15)
          put(8 + s, { n: en, p: [ex + px * Math.max(0, ew - pr * 1.6), ey + py * Math.max(0, eh - pr * 1.6) - lid * eh * 0.3, fz + 0.006], col: C.face, g: DISC, w: (pr * 2 * 64) / 48, h: (pr * 2 * 96) / 48 })
        } else hide(8 + s)
        if (round && lid > 0.04) {
          const topE = ey + eh + 0.012
          const edge = topE - lid * (2 * eh + 0.024)
          const LH = topE - edge + 0.012
          put(10 + s, { n: en, p: [ex, edge + LH / 2, fz + 0.012], col: C.ink, g: BLOCK, w: ((ew * 2 + 0.03) * 64) / 52, h: (LH * 96) / 80 })
          if (lid > 0.25) put(12 + s, { n: en, p: [ex, edge, fz + 0.016], col: C.face, g: F('-'), w: w * 1.2, h: h * 0.65 })
          else hide(12 + s)
        } else {
          hide(10 + s)
          hide(12 + s)
        }
      }
      const ra = clamp(FB.brow[s * 2], -0.05, 0.08)
      const ti = FB.brow[s * 2 + 1]
      const Bw = S.brow
      const by = Bw.y + ra * 1.1 + (es - 1) * 0.1 + fsy
      put(2 + s, { n: en, p: [side * Bw.sep + fsx, by, fz + 0.02], col: C.face, g: scr(2 + s, '-'), w: Bw.w, h: Bw.h, roll: ti * side })
      if (S.holes) K.U.uHole.value[s].set(side * Bw.sep + fsx, by, fz, 0.06 * (Bw.w / 0.19))
    }
    // ---- the mouth (never scrambled; slides with the eyes)
    {
      const ms = mouthShape(key, lv, { shout })
      const my = S.mouth.y + fsy - ms.dy * S.mouth.w
      const mx = fsx + ms.dx * S.mouth.w
      const w = cw * ms.s * ms.sx
      const h = cw * 1.5 * ms.s
      put(4, { p: [mx, my, fz], col: C.face, g: ms.g, w, h, roll: ms.roll })
      Object.assign(state, { key, lv, g: ms.g, talk, held: now, roll: ms.roll, w, h, shout })
    }
    for (const s of [0, 1]) {
      if (cheeks > 0.5 && S.cheek) {
        const side = s === 0 ? 1 : -1
        put(5 + s, { n: [side * 0.45, 0, 1], p: [side * S.cheek.x + fsx * 0.5, S.cheek.y, fz - 0.004], col: C.pink, g: F('*'), w: 0.09 * (E.w / 0.15), h: 0.13 * (E.w / 0.15) })
      } else hide(5 + s)
    }
    if (sweat > 0.5 && S.sweat) put(7, { p: [S.sweat[0], S.sweat[1] - ((t * 0.15) % 0.08), S.sweat[2]], col: C.teal, g: DROP, w: 0.08, h: 0.12, mode: 0 })
    else hide(7)
    if (tear > 0.5) put(14, { p: [E.sep * 0.95 + fsx, E.y - 0.07 - ((t * 0.12) % 0.05), fz + 0.01], col: C.teal, g: DROP, w: 0.05, h: 0.075 })
    else hide(14)
    const thinking = (pose.think || 0) > 0.5
    const mark = shout ? '!' : thinking ? '?' : Fg.mark
    if (mark && !scramble && S.mark) {
      const pop = 1 + Math.sin(t * 6) * 0.06
      const big = thinking ? 1.4 : 1
      const at = thinking ? S.think : S.mark
      put(15, { p: at, col: mark === '!' ? C.pink : C.mark, fam: FAM.FX, g: F(mark), w: 0.14 * pop * big, h: 0.21 * pop * big, roll: thinking ? -0.2 : 0.25, mode: 0 })
    } else hide(15)
    if (S.nose) put(16, { p: [fsx, (E.y + S.mouth.y) / 2 + fsy, fz + 0.01], col: C.face, fam: FAM.NOSE, g: F('>'), w: E.w * 0.6, h: E.w * 0.9 })
    else hide(16)
  })
  K.face = { state, spec: S }
  return K.face
}
