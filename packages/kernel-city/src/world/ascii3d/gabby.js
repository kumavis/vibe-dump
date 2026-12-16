// 3D ASCII Gabby (gabbyd, PID 1312), 1.2 m: a round pink sphere of soft
// glyphs ('o * ~ @', pale-pink #FFC2D1 where the key light falls), a cream
// lace collar, a cream head printed with her own log, her face an emoticon
// window. Below the window a mustard megaphone horn of ring glyphs: it swells
// and tips with her voice (the toon's own horn joint), its rim brightens with
// the loudness and ')))' arcs ripple off the bell while she talks. The mouth
// in the window follows the calm talking rules: the horn carries the volume,
// never the mouth. A pale-pink '>*<' bow, 'PID 1312' across the back.
// Props: a cream diary (out while she writes), the pen ('*' plume, '=' barrel,
// '>' nib) whose pale-pink ribbon of log lines runs wherever the toon's would
// (set({ ribbonTo })), a keyring of tags '0' '1' '2' cream and '3' pink (or
// cream after the reopen), the pen's pink '-28' skip.
// Built on cast/gabby.js through the kit: set(o), points tag0..tag3 and pen,
// calibrate() and every pose are the toon's.
import * as THREE from 'three'
import { makeGabby as toonGabby } from '../cast/gabby.js'
import { poseOf } from '../cast/common.js'
import { hash } from '../rig.js'
import { bindToToon, FAM, F, G, TXT, arcPts, rAt, revolve, surfaceOf, printBand, makeFace, fx, ticket, page, paper, KEY_LIGHT } from './kit.js'
import { strand, ribbonLine } from './strand.js'

export const C = {
  pink: '#ff4f7b',
  pale: '#ffc2d1',
  cream: '#fff1d2',
  face: '#fff8e8',
  mustard: '#e9b54a',
  legs: '#5d6c9e',
  slate: '#8796c4',
  teal: '#2fd0c6',
  navy: '#141c31',
}
const LOG = ['gabbyd[1312]: good morning, disk!', 'gabbyd[1312]: wrote 4096 bytes fd 3', 'gabbyd[1312]: tick 51830', 'gabbyd[1312]: did you hear? inode 7', 'gabbyd[1312]: still writing']
const RIBBON = 'gabbyd[1312]: wrote 4096 bytes to fd 3 ~ '
const DIARY = ['~ dear diary ~', 'wrote 4096 b', 'to fd 3 again', 'tick 51830 :)', 'all chatty']

// ---- body plan, in the toon Gabby's joint spaces (rig units):
// torso (hips; the body a 0.45 sphere at y 0.28, collar 0.69, neck 0.68),
// head (a 0.33 sphere squashed 1.04 / 0.95 / 0.98), arms scaled 0.8 at the
// shoulder, legs scaled 0.5, the horn joint (+Z out of her mouth), the pen
// joint (+Y to the nib), the keyring joint (scaled 1.7)
const BODY = arcPts(0, 0.28, 0.452, 0.452, Math.PI / 2, -Math.PI / 2, 20)
const HEAD = arcPts(0, 0, 0.36, 0.355, Math.PI / 2, -Math.PI / 2, 16)
const HEAD_Z = 0.86
const HEAD_EX = 2.6
const WIN = [0, 0.085, 0.19, 0.15]
const FRONT = rAt(HEAD, WIN[1]) * HEAD_Z
const UP = [[0.0, 0.05], [0.06, 0.045], [0.077, 0.0], [0.074, -0.14], [0.07, -0.27]]
const FORE = [[0.07, 0.02], [0.066, -0.12], [0.064, -0.2]]
const HAND = arcPts(0, 0, 0.076, 0.078, Math.PI / 2, -Math.PI / 2, 8)
const LEG = [[0.082, -0.24], [0.08, -0.33], [0.078, -0.42]]
const SHOE = arcPts(0, 0, 0.095, 0.06, Math.PI / 2, -Math.PI / 2, 8)
// the horn, along +Z of the toon's horn joint, tipped down a little more
const HORN = [[0.028, 0.02], [0.04, 0.055], [0.058, 0.09], [0.078, 0.118]]
const BELL = { z: 0.134, r: 0.088 }
const TIP = 0.55
// and swung to her left, so it reads as a megaphone held at the chin, never as a round mouth
const YAW = 1.15

function find(fig) {
  const { torso, head, hands, mouth } = fig.parts
  const gs = (n) => n.children.filter((c) => c.isGroup)
  return {
    horn: gs(mouth).find((g) => Math.abs(g.position.z + 0.03) < 1e-6),
    pen: gs(hands.r).find((g) => Math.abs(g.rotation.x - 1.7) < 1e-6),
    ring: gs(torso).find((g) => Math.abs(g.scale.x - 1.7) < 1e-6),
    ticket: gs(hands.r).find((c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'),
    ribbon: fig.root.children.find((c) => c.isMesh && c.geometry.attributes.position?.count === 144),
    puff: fig.root.children.find((c) => c.isSprite),
  }
}
// tipped horn space: rotate (y, z) by TIP about X, then (z, x) by YAW about Y
const tip = (x, y0, z0) => {
  const y = y0 * Math.cos(TIP) - z0 * Math.sin(TIP)
  const z = y0 * Math.sin(TIP) + z0 * Math.cos(TIP)
  return [x * Math.cos(YAW) + z * Math.sin(YAW), y, -x * Math.sin(YAW) + z * Math.cos(YAW)]
}

export function makeGabby() {
  const fig = toonGabby()
  fig.calibrate()
  const u = 1 / fig.base // rig units per metre
  const { torso, head, arms, hands, legs } = fig.parts
  const N = find(fig)
  const K = bindToToon(fig, {
    kind: 'gabby',
    height: 1.2,
    seed: 13,
    bones: [['rig', fig.rig], ['torso', torso], ['head', head], ['horn', N.horn], ['upL', arms.l.tw], ['foreL', arms.l.e], ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r], ['legL', legs.l], ['legR', legs.r], ['pen', N.pen], ['ring', N.ring]],
    palette: { cream: C.cream },
  })
  const dx = 0.038 * u
  const dy = dx * 1.5
  const cw = dx * 1.3
  const chh = dy * 1.15

  // ---- the body: a sphere of soft glyphs, pale pink where it catches the light
  const soft = 'o*~@*o~*'
  K.shell('torso', BODY, { az: 0.98, dx, dy }, (q, d) => {
    if (d) return d
    const lit = q.n.dot(KEY_LIGHT) > 0.5
    return { col: lit ? C.pale : C.pink, g: TXT(soft[Math.floor(hash(q.row * 7.1 + q.col * 3.3) * soft.length)]) }
  }, { rules: [printBand(['PID', '1312'], { y: [0.5, 0.41], back: true, col: C.face })], seg: 20 })
  // the lace collar: a ring of cream '~' and '*'
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    K.card({ p: [Math.sin(a) * 0.17, 0.695, Math.cos(a) * 0.105], n: [Math.sin(a), 0.4, Math.cos(a)], up: [200 + i, 0, 0], col: C.cream, fam: FAM.PRINT, g: G(i % 2 ? '*' : '~'), w: cw, h: chh, bone: 'torso' })
  }

  // ---- sleeves, hands, legs, shoes (the arms are scaled 0.8, the legs 0.5)
  for (const [up, fore, hand, leg] of [['upL', 'foreL', 'handL', 'legL'], ['upR', 'foreR', 'handR', 'legR']]) {
    const a = dx / 0.8
    K.shell(up, UP, { dx: a, dy: a * 1.4 }, () => ({ col: C.pink, fam: FAM.SLEEVE }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    K.shell(fore, FORE, { dx: a, dy: a * 1.4 }, (q) => (q.p.y < -0.17 ? { g: G('='), col: C.pale, fam: FAM.PRINT } : { col: C.pink, fam: FAM.SLEEVE }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    K.shell(hand, HAND, { az: 0.9, dx: a * 0.8, dy: a * 1.1, lift: 0.008 }, () => ({ col: C.cream }), { w: cw * 0.85, h: chh * 0.85, inset: 0.012, seg: 10 })
    const l = dx / 0.5
    K.shell(leg, LEG, { dx: l, dy: l * 1.3 }, () => ({ col: C.legs }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    const at = new THREE.Vector3(0, -0.455, 0.045)
    for (const q of revolve(SHOE, { az: 1.45, dx: l * 0.8, dy: l, lift: 0.008 })) K.card({ p: q.p.add(at), n: q.n, up: [q.col, q.row, 0], col: C.slate, w: cw, h: chh, bone: leg })
    const sc = new THREE.SphereGeometry(1, 10, 6)
    sc.scale(0.085, 0.052, 0.13)
    sc.translate(at.x, at.y, at.z)
    K.core(sc, leg)
  }

  // ---- the head: cream, printed with her log
  {
    const lines = []
    K.shell('head', HEAD, { az: HEAD_Z, ex: HEAD_EX, lift: 0.012, dx, dy }, ({ row, col }) => {
      if (!lines[row]) lines[row] = LOG[(row * 2) % LOG.length] + '  '
      const s = lines[row]
      return { col: C.cream, fam: FAM.HEAD, g: TXT(s[(((col + 11 + row * 3) % s.length) + s.length) % s.length]) }
    }, { inset: 0.025, seg: 18 })
    makeFace(K, {
      bone: 'head',
      z: FRONT + 0.012,
      window: WIN,
      surf: surfaceOf(HEAD, { az: HEAD_Z, ex: HEAD_EX }),
      frame: 'round',
      eye: { sep: 0.092, y: 0.125, w: 0.135, h: 0.2 },
      brow: { sep: 0.1, y: 0.235, w: 0.165, h: 0.13 },
      mouth: { y: 0.0, w: 0.08 },
      cheek: { x: 0.162, y: 0.03 },
      mark: [-0.42, 0.25, 0.05],
      think: [0.4, 0.42, 0.05],
      sweat: [-0.29, 0.22, 0.16],
      col: { face: C.face, frame: C.teal, mark: C.mustard, ink: C.navy },
      nose: true,
    })
    // the bow: '>*<' in pale pink, perched on top (where the toon's sits, a little higher)
    const ca = Math.cos(-0.35)
    const sa = Math.sin(-0.35)
    for (const [x, ch, col, w, h] of [[-0.085, '>', C.pale, 0.12, 0.2], [0, '*', C.pink, 0.09, 0.13], [0.085, '<', C.pale, 0.12, 0.2]])
      K.card({ p: [0.1 + x * ca, 0.39 + x * sa, 0.03], col, fam: FAM.BADGE, g: F(ch), w, h, roll: -0.35, bone: 'head' })
  }

  // ---- the megaphone horn: rings of mustard ramp type round a navy cone
  {
    let row = 0
    for (const [r, z] of HORN) {
      const n = Math.max(6, Math.round((2 * Math.PI * r) / (dx * 0.7)))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const nn = tip(Math.cos(a) * 0.85, Math.sin(a) * 0.85, -0.5)
        K.card({ p: tip(Math.cos(a) * r, Math.sin(a) * r, z), n: nn, up: [i, 300 + row, 0], col: C.mustard, w: cw * 0.8, h: chh * 0.7, bone: 'horn' })
      }
      row++
    }
    const pts = [[0.001, 0.0], [0.022, 0.02], [0.034, 0.055], [0.052, 0.09], [0.078, BELL.z], [0.001, BELL.z]].map(([r, y]) => new THREE.Vector2(r, y))
    const core = new THREE.LatheGeometry(pts, 14).rotateX(Math.PI / 2).rotateX(TIP).rotateY(YAW)
    K.core(core, 'horn')
  }
  const RIM = 18
  const R0 = K.reserveLive(RIM + 12)
  const rimC = new THREE.Color()
  const cMust = new THREE.Color(C.mustard)
  const cCream = new THREE.Color('#ffe7a6') // a hotter gold, never white: the bell must not read as a round mouth
  K.frame((o, t) => {
    const talk = THREE.MathUtils.clamp(o.talk || 0, 0, 1)
    rimC.copy(cMust).lerp(cCream, Math.min(1, talk * 1.2))
    for (let i = 0; i < RIM; i++) {
      const a = (i / RIM) * Math.PI * 2
      K.live.put(R0 + i, { p: tip(Math.cos(a) * BELL.r, Math.sin(a) * BELL.r, BELL.z), n: tip(0, 0, 1), up: tip(-Math.sin(a), Math.cos(a), 0), col: rimC, fam: FAM.FRAME, g: F('='), w: 0.042, h: 0.05 + talk * 0.015, bone: K.B.horn, mode: 1 })
    }
    // ')))' sound arcs ripple off the bell while she talks
    for (let k = 0; k < 6; k++) {
      const ph = (t * 1.8 + (k % 3) / 3) % 1
      const side = k < 3 ? 1 : -1
      if (talk < 0.15) {
        K.live.hide(R0 + RIM + k)
        continue
      }
      const d = BELL.z + 0.03 + ph * 0.2
      const s = (0.07 + ph * 0.07) * (0.6 + talk * 0.6) * (1 - ph * 0.5)
      K.live.put(R0 + RIM + k, { p: tip(side * (BELL.r * 0.7 + ph * 0.1), 0, d), col: ph < 0.5 ? rimC : cMust, fam: FAM.FX, g: F(side > 0 ? ')' : '('), w: s * 0.6, h: s, bone: K.B.horn })
    }
    for (let k = 6; k < 12; k++) K.live.hide(R0 + RIM + k)
  })

  // ---- props
  // the pen: plume, barrel, nib along its +Y
  K.prop(N.pen, 'pen', [
    { p: [0, -0.12, 0], col: C.pale, fam: FAM.PAGE, g: F('*'), w: 0.07, h: 0.1 },
    ...[-0.06, -0.01, 0.04, 0.085].map((y) => ({ p: [0, y, 0], up: [0, 1, 0], col: C.slate, fam: FAM.PAGE, g: F('='), w: 0.06, h: 0.07, mode: 1 })),
    { p: [0, 0.13, 0], up: [0, 1, 0], col: C.mustard, fam: FAM.PAGE, g: F('>'), w: 0.05, h: 0.07, mode: 1 },
  ].map((c) => ({ ...c, p: c.p })), {})
  // the diary in her left hand while she writes
  {
    const g = new THREE.Group()
    g.position.set(0, -0.08, 0.07)
    g.rotation.set(-1.1, 0.1, 0.15)
    hands.l.add(g)
    K.prop(g, 'handL', [
      ...paper(0.17, 0.21, { at: [0, 0, 0.012], col: C.cream, cell: 0.05 }),
      ...paper(0.17, 0.21, { at: [0, 0, 0.0], n: [0, 0, -1], col: C.pink, cell: 0.05 }),
      ...page(DIARY, { at: [-0.07, 0.075, 0.022], cw: 0.012, ch: 0.034, colOf: (r) => (r === 0 ? C.pink : C.legs) }),
      ...page(['diary'], { at: [0, 0.0, -0.01], cw: 0.03, ch: 0.05, n: [0, 0, -1], col: C.cream, centred: true, mirror: true }),
    ], { when: (o) => { const p = poseOf(o); return (p.write || 0) > 0.35 || (p.notebook || 0) > 0.35 } })
  }
  // the keyring: tags '0' '1' '2' cream, '3' pink (cream after the reopen)
  if (N.ring) {
    const tag = (i) => {
      const a = (i - 1.5) * 0.35
      return [(i - 1.5) * 0.02 + Math.sin(a) * 0.07, -0.045 - Math.cos(a) * 0.07, 0.015]
    }
    const cards = [{ p: [0, 0, 0.01], col: C.mustard, fam: FAM.PAGE, g: F('o'), w: 0.06, h: 0.09 }]
    for (let i = 0; i < 3; i++) cards.push({ p: tag(i), col: C.cream, fam: FAM.PAGE, g: F(String(i)), w: 0.06, h: 0.085, roll: -(i - 1.5) * 0.35 })
    K.prop(N.ring, 'ring', cards)
    for (const [k, col] of [['pink', C.pink], ['cream', C.cream]])
      K.prop(N.ring, 'ring', [{ p: tag(3), col, fam: FAM.PAGE, g: F('3'), w: 0.06, h: 0.085, roll: -0.52 }], { when: (o) => !!o.tags && (o.tag3 || 'pink') === k })
  }
  // the diary ribbon: pale-pink log lines along the toon's own ribbon
  const line = []
  strand(K, {
    n: 170,
    path: () => ribbonLine(N.ribbon, line),
    glyph: (i) => RIBBON[((i % RIBBON.length) + RIBBON.length) % RIBBON.length],
    col: (ch) => (ch === '~' ? C.pink : C.pale),
    step: 0.055,
    size: 0.075,
    scroll: (o, t) => o.flow ?? t * 0.6,
  })
  // the pen skips: a pink '-28' typed off its nib
  {
    const P0 = K.reserveLive(3)
    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    K.frame(() => {
      const s = N.puff
      if (!s || !s.visible) {
        for (let i = 0; i < 3; i++) K.live.hide(P0 + i)
        return
      }
      m.copy(fig.rig.matrixWorld).invert().multiply(fig.root.matrixWorld)
      const rs = new THREE.Vector3().setFromMatrixColumn(fig.rig.matrixWorld, 0).length()
      const k = s.scale.y * (s.material.opacity > 0.15 ? 1 : 0)
      for (let i = 0; i < 3; i++) {
        p.set(s.position.x + (i - 1) * k * 0.3, s.position.y, s.position.z).applyMatrix4(m)
        K.live.put(P0 + i, { p, col: C.pink, fam: FAM.FX, g: F('-28'[i]), w: (k * 0.32) / rs, h: (k * 0.48) / rs })
      }
    })
  }
  ticket(K, { node: N.ticket, bone: 'handR', ink: C.face, border: C.pink, err: C.pink })
  fx(K, { cols: [C.pink, C.cream, C.pale, C.mustard, C.teal] })
  K.finish()
  return fig
}
