// 3D ASCII Tracy (strace), 1.3 m: a thin cream cylinder printed in columns of
// syscalls ('openat(' 'read(' 'write(' '= 0'), a slate '=' collar and mustard
// buttons, a navy head of type (its own strace lines, dark far away) with
// mustard '( )' ring spectacles round the window's eyes and a '==>' pencil
// behind his ear (in his hand while he writes). Eager: high brows.
// Props: the steno pad (spiral, mustard '[=]' clip, lines of type); its tape
// of syscall lines runs where the toon's spools (set({ tape, tapeText,
// scroll })), cream with '= -28' errors in pink; while he is attached
// (set({ clipTo })) a taut dashed '- - -' line runs from his clip to the
// subject, a mustard clip at its far end; root: a pink '#' lapel badge.
// His subject's stop-start motion is the director's cast.jerk(t): it reaches
// that figure as its own t, so its glyph clock (ramp flicker, repaint sweep,
// blink) stutters with it by construction.
// Built on cast/tracy.js through the kit: set(o), points pad / clip,
// calibrate() and every pose are the toon's.
import * as THREE from 'three'
import { makeTracy as toonTracy, TAPE_DEFAULT } from '../cast/tracy.js'
import { poseOf } from '../cast/common.js'
import { bindToToon, FAM, F, G, TXT, arcPts, rAt, revolve, surfaceOf, buttons, stripe, makeFace, fx, ticket, page, paper, BLOCK } from './kit.js'
import { strand, ribbonLine } from './strand.js'

export const C = {
  cream: '#fff1d2',
  face: '#fff8e8',
  head: '#6676a8',
  mustard: '#e9b54a',
  slate: '#8796c4',
  legs: '#5d6c9e',
  pink: '#ff4f7b',
  teal: '#2fd0c6',
  navy: '#141c31',
  line: '#3d4f86',
}
const CALLS = ['openat(', 'read(', 'write(', '= 0', 'close(', 'fstat(', 'mmap(', '= 3', 'brk(', '= 4096']
const HEADTXT = ['+++ exited with 0 +++', 'execve("/bin/ls")', '--- SIGCHLD ---', 'wait4(-1, ...) = 1337', 'strace -p 1312']
const PAD = ['read(3) = 4096', 'write(1) = 12', 'openat() = 3', 'close(3) = 0', 'fstat(3) = 0']

// ---- body plan, in the toon Tracy's joint spaces (rig units): torso (hips;
// the cylinder r 0.165 from -0.14 to 0.56), head (a 0.3 sphere squashed
// 1 / 0.96 / 0.97), arms scaled 0.85 at the shoulder, legs full length
const BODY = [[0.0, 0.565], [0.075, 0.56], [0.14, 0.525], [0.166, 0.45], [0.166, 0.1], [0.166, -0.1], [0.15, -0.14]]
// the type head is fuller than the toon's (DESIGN: about 40% of his height): same crown, deeper jaw
const HEAD = arcPts(0, -0.04, 0.318, 0.33, Math.PI / 2, -Math.PI / 2, 16)
const HEAD_Z = 0.88
const HEAD_EX = 2.5
const WIN = [0, -0.04, 0.195, 0.17]
const FRONT = rAt(HEAD, WIN[1]) * HEAD_Z
const UP = [[0.0, 0.05], [0.055, 0.045], [0.072, 0.0], [0.07, -0.14], [0.066, -0.27]]
const FORE = [[0.066, 0.02], [0.062, -0.12], [0.06, -0.2]]
const HAND = arcPts(0, 0, 0.074, 0.076, Math.PI / 2, -Math.PI / 2, 8)
const LEG = [[0.078, -0.12], [0.076, -0.3], [0.074, -0.42]]
const SHOE = arcPts(0, 0, 0.09, 0.058, Math.PI / 2, -Math.PI / 2, 8)

function find(fig) {
  const { torso, head, hands } = fig.parts
  const gs = (n) => n.children.filter((c) => c.isGroup)
  return {
    pad: gs(hands.l).find((g) => Math.abs(g.rotation.x + 1.1) < 1e-6),
    held: gs(hands.r).find((g) => Math.abs(g.rotation.x - 1.3) < 1e-6),
    ear: gs(head).find((g) => Math.abs(g.rotation.z - 1.25) < 1e-6),
    sharp: gs(torso).find((g) => Math.abs(g.position.y - 0.42) < 1e-6 && Math.abs(g.position.x + 0.075) < 1e-6),
    ticket: gs(hands.r).find((c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'),
    tape: fig.root.children.find((c) => c.isMesh && c.geometry.attributes.position?.count === 72),
    line: fig.root.children.find((c) => c.isMesh && c.geometry.type === 'CylinderGeometry'),
  }
}

const pencil = () => [
  { p: [0, -0.1, 0], up: [0, 1, 0], col: C.pink, fam: FAM.PAGE, g: F('|'), w: 0.05, h: 0.06, mode: 1 },
  ...[-0.055, -0.01, 0.035].map((y) => ({ p: [0, y, 0], up: [0, 1, 0], col: C.mustard, fam: FAM.PAGE, g: F('='), w: 0.055, h: 0.06, mode: 1 })),
  { p: [0, 0.085, 0], up: [0, 1, 0], col: C.cream, fam: FAM.PAGE, g: F('>'), w: 0.05, h: 0.06, mode: 1 },
]

export function makeTracy() {
  const fig = toonTracy()
  fig.calibrate()
  const u = 1 / fig.base
  const { torso, head, arms, hands, legs } = fig.parts
  const N = find(fig)
  const K = bindToToon(fig, {
    kind: 'tracy',
    height: 1.3,
    seed: 7,
    bones: [['rig', fig.rig], ['torso', torso], ['head', head], ['upL', arms.l.tw], ['foreL', arms.l.e], ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r], ['legL', legs.l], ['legR', legs.r]],
  })
  const dx = 0.035 * u
  const dy = dx * 1.5
  const cw = dx * 1.3
  const chh = dy * 1.15

  // ---- the cylinder: columns of syscalls
  {
    const lines = []
    K.shell('torso', BODY, { az: 1, dx, dy }, ({ row, col }, d) => {
      if (d) return d
      if (!lines[row]) {
        let s = ''
        for (let k = 0; s.length < 40; k++) s += CALLS[(row * 3 + k * 7) % CALLS.length].padEnd(8)
        lines[row] = s
      }
      const s = lines[row]
      return { col: C.cream, g: TXT(s[(((col + 13) % s.length) + s.length) % s.length]) }
    }, { rules: [stripe({ y: 0.53, glyph: '=', col: C.slate }), buttons([[0, 0.32], [0, 0.18]], { col: C.mustard, maxD: 0.05 })], seg: 16 })
  }

  // ---- sleeves, hands, legs, shoes
  for (const [up, fore, hand, leg] of [['upL', 'foreL', 'handL', 'legL'], ['upR', 'foreR', 'handR', 'legR']]) {
    const a = dx / 0.85
    K.shell(up, UP, { dx: a, dy: a * 1.4 }, () => ({ col: C.cream, fam: FAM.SLEEVE }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    K.shell(fore, FORE, { dx: a, dy: a * 1.4 }, (q) => (q.p.y < -0.17 ? { g: G('='), col: C.slate, fam: FAM.PRINT } : { col: C.cream, fam: FAM.SLEEVE }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    K.shell(hand, HAND, { az: 0.9, dx: a * 0.8, dy: a * 1.1, lift: 0.008 }, () => ({ col: C.cream }), { w: cw * 0.85, h: chh * 0.85, inset: 0.012, seg: 10 })
    K.shell(leg, LEG, { dx, dy: dx * 1.4 }, () => ({ col: C.legs }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    const at = new THREE.Vector3(0, -0.455, 0.045)
    for (const q of revolve(SHOE, { az: 1.45, dx: dx * 0.8, dy: dx, lift: 0.008 })) K.card({ p: q.p.add(at), n: q.n, up: [q.col, q.row, 0], col: C.slate, w: cw, h: chh, bone: leg })
    const sc = new THREE.SphereGeometry(1, 10, 6)
    sc.scale(0.08, 0.05, 0.12)
    sc.translate(at.x, at.y, at.z)
    K.core(sc, leg)
  }

  // ---- the navy head: strace lines in dim type (navy far away, like the toon)
  {
    const lines = []
    const [wx, wy, ww, wh] = WIN
    K.shell('head', HEAD, { az: HEAD_Z, ex: HEAD_EX, lift: 0.012, dx, dy }, ({ p, row, col }) => {
      // the window: cut here (a CROWN shell is not cut by the shader)
      const qx = (p.x - wx) / ww
      const qy = (p.y - wy) / wh
      if (p.z > 0 && qx ** 4 + qy ** 4 < 1.25) return null
      if (!lines[row]) lines[row] = HEADTXT[row % HEADTXT.length] + '  '
      const s = lines[row]
      return { col: C.head, fam: FAM.CROWN, g: TXT(s[(((col + 9 + row * 4) % s.length) + s.length) % s.length]) }
    }, { inset: 0.025, seg: 18 })
    makeFace(K, {
      bone: 'head',
      z: FRONT + 0.012,
      window: WIN,
      surf: surfaceOf(HEAD, { az: HEAD_Z, ex: HEAD_EX }),
      frame: 'round',
      eye: { sep: 0.097, y: 0.0, w: 0.13, h: 0.19 },
      brow: { sep: 0.102, y: 0.15, w: 0.16, h: 0.13 },
      mouth: { y: -0.14, w: 0.075 },
      cheek: { x: 0.158, y: -0.085 },
      mark: [-0.38, 0.14, 0.05],
      think: [0.36, 0.34, 0.05],
      sweat: [-0.26, 0.12, 0.15],
      gaze: [0.022, 0.014],
      holes: false,
      col: { face: C.face, frame: C.teal, mark: C.mustard, ink: C.navy },
      nose: true,
    })
    // the '( )' spectacles round the window's eyes, a bridge, arms to the ears
    const fz = FRONT + 0.034
    for (const s of [1, -1]) {
      K.card({ p: [s * 0.097 - 0.077, 0.0, fz], n: [s * 0.45, 0, 1], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.FACE, g: F('('), w: 0.09, h: 0.2, bone: 'head' })
      K.card({ p: [s * 0.097 + 0.077, 0.0, fz], n: [s * 0.45, 0, 1], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.FACE, g: F(')'), w: 0.09, h: 0.2, bone: 'head' })
      for (let i = 0; i < 3; i++) K.card({ p: [s * (0.285 - i * 0.012), 0.03, 0.13 - i * 0.075], n: [s, 0, 0], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.PRINT, g: F('='), w: 0.07, h: 0.07, bone: 'head' })
    }
    K.card({ p: [0, 0.025, fz + 0.005], n: [0, 0, 1], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.FACE, g: F('-'), w: 0.06, h: 0.07, bone: 'head' })
  }

  // ---- props
  if (N.ear) K.prop(N.ear, 'head', pencil())
  if (N.held) K.prop(N.held, 'handR', pencil())
  if (N.sharp) K.prop(N.sharp, 'torso', [{ p: [0, 0, 0.012], n: [0, 0, 1], col: C.pink, fam: FAM.BADGE, g: F('#'), w: 0.085, h: 0.12, mode: 2 }])
  if (N.pad)
    K.prop(N.pad, 'handL', [
      ...paper(0.17, 0.24, { at: [0, 0, 0.0135], col: C.cream, cell: 0.05 }),
      ...paper(0.17, 0.24, { at: [0, 0, -0.0135], n: [0, 0, -1], col: C.cream, cell: 0.05 }),
      ...[-0.06, -0.03, 0, 0.03, 0.06].map((x) => ({ p: [x, 0.118, 0.022], n: [0, 0, 1], up: [0, 1, 0], col: C.slate, fam: FAM.PAGE, g: F('@'), w: 0.03, h: 0.045, mode: 2 })),
      ...page(['[=]'], { at: [0, 0.14, 0.03], cw: 0.022, ch: 0.04, col: C.mustard, centred: true }),
      ...page(['strace'], { at: [0, 0, -0.022], cw: 0.024, ch: 0.045, n: [0, 0, -1], col: C.legs, centred: true, mirror: true }),
    ])
  // the lines of type on the page, wiped while a scene shows the pad blank
  // (set({ padBlank: true }): janitor b6-b7 lays a clean leaf over the pad)
  if (N.pad) K.prop(N.pad, 'handL', page(PAD, { at: [-0.07, 0.07, 0.022], cw: 0.0105, ch: 0.032, colOf: (r) => (r === 0 ? C.pink : C.legs) }), { when: (o) => (o.pad ?? true) && !o.padBlank })
  // the tape of syscall lines, along the toon's own tape
  {
    let key = null
    let S = ''
    let cols = []
    const build = (text) => {
      if (text === key) return
      key = text
      S = ''
      cols = []
      for (const l of text.split('\n')) {
        const c = /= -\d/.test(l) ? C.pink : C.cream
        for (const ch of l.replace(/\s+/g, ' ')) (S += ch), cols.push(c)
        S += ' | '
        cols.push(C.cream, C.mustard, C.cream)
      }
    }
    const line = []
    strand(K, {
      n: 64,
      path: () => ribbonLine(N.tape, line),
      glyph: (i, o) => {
        build(o.tapeText || TAPE_DEFAULT)
        return S[((i % S.length) + S.length) % S.length]
      },
      col: (ch, i) => cols[((i % S.length) + S.length) % S.length],
      step: 0.042,
      size: 0.058,
      scroll: (o, t) => o.scroll ?? ((o.notebook ?? poseOf(o).notebook ?? 0) > 0.35 ? t * 0.35 : 0),
    })
  }
  // the clip line: a taut dashed '- - -' to his subject, a mustard clip on it
  {
    const ab = [new THREE.Vector3(), new THREE.Vector3()]
    const Y = new THREE.Vector3()
    const ends = () => {
      const m = N.line
      if (!m || !m.visible) return null
      ab[0].copy(m.position)
      Y.set(0, 1, 0).applyQuaternion(m.quaternion)
      ab[1].copy(m.position).addScaledVector(Y, m.scale.y)
      return ab
    }
    strand(K, { n: 64, path: ends, glyph: (i) => (i % 2 ? null : '-'), col: () => C.line, step: 0.05, size: 0.085, roll: true })
    const E0 = K.reserveLive(2)
    const m4 = new THREE.Matrix4()
    const p = new THREE.Vector3()
    K.frame(() => {
      const e = ends()
      if (!e) {
        K.live.hide(E0)
        K.live.hide(E0 + 1)
        return
      }
      m4.copy(fig.rig.matrixWorld).invert().multiply(fig.root.matrixWorld)
      const rs = new THREE.Vector3().setFromMatrixColumn(fig.rig.matrixWorld, 0).length()
      p.copy(e[1]).applyMatrix4(m4)
      K.live.put(E0, { p, col: C.mustard, fam: FAM.FX, g: BLOCK, w: 0.06 / rs, h: 0.07 / rs })
      K.live.put(E0 + 1, { p: p.clone().add(new THREE.Vector3(0, 0.02 / rs, 0.02 / rs)), col: C.navy, fam: FAM.FX, g: F('='), w: 0.05 / rs, h: 0.06 / rs })
    })
  }
  ticket(K, { node: N.ticket, bone: 'handR', ink: C.face, border: C.mustard, err: C.pink })
  fx(K, { cols: [C.cream, C.mustard, C.slate, C.cream, C.teal] })
  K.finish()
  return fig
}
