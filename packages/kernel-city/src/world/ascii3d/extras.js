// The 3D ASCII extras (non-speaking; <= 4k triangles each): one generic small
// body of coarse type on the toon staff rig, with a hat swap and a prop or two.
// Kernel staff (operator, clerk, watchman) wear the '+ - |' staff window and
// take the kernel teal tint (index.js KERNEL).
//
//   operator   teal, a teal peaked cap with a mustard plate, a tealDeep '|'
//              tabard stripe, a rubber stamp '[#]' (set({ stamp }))
//   concierge  (libc) navy-light jacket, cream shirt V and a mustard '><' bow,
//              a striped mustard '=-=-' pillbox cap, a rubber stamp '[#]'
//   clerk      teal, an eyeshade, a strap and a satchel of telegrams printed
//              '.-- ---'; set({ telegram }) is a ticket in his hand
//   watchman   PID 0, the idle task: dim deep teal, a long cream nightcap
//              with a mustard pompom and '0' on it, a moustache, a lantern
//              whose glow is a soft ramp of '*' and '.' (set({ lamp, doze }))
import * as THREE from 'three'
import { makeOperator as toonOperator, makeConcierge as toonConcierge, makeClerk as toonClerk, makeWatchman as toonWatchman } from '../cast/extras.js'
import { bindToToon, FAM, F, G, BLOCK, TXT, glow, fx, ticket, bandText } from './kit.js'
import { stdBones, typeHead, limbs, findChild, capCards, peakCards, boxCards, textOn, moustache } from './body3.js'

const Q = 1.5 // coarse type: extras stay under 4k triangles
const DX = 0.045 * Q
const DY = 0.0675 * Q
export const C = {
  teal: '#35c2bd',
  tealDeep: '#1f8a87',
  tealDim: '#2a8c88',
  mustard: '#e9b54a',
  cream: '#fff1d2',
  navy: '#4a5a8c',
  navyLight: '#8792b6',
  pink: '#ff4f7b',
  ink: '#141c31',
  pinkPale: '#ffc2d1',
}
// the staff box (cast/extras.js staff()): -0.16 .. 0.56, x +-0.26, z +-0.19
const BOX = [[0.0, 0.575], [0.15, 0.572], [0.23, 0.56], [0.265, 0.52], [0.27, 0.4], [0.27, 0.0], [0.265, -0.12], [0.24, -0.175], [0.1, -0.18]]
// the watchman's coat (makeFigure's default coat profile)
const COAT = [[0.0, 0.565], [0.09, 0.56], [0.18, 0.51], [0.255, 0.43], [0.27, 0.3], [0.245, 0.12], [0.25, 0.02], [0.29, -0.2], [0.31, -0.32], [0.25, -0.34]]

function body(fig, { kind, height, seed, extra = [], profile = BOX, az = 0.72, ex = 4, col, paint = null, lines, frame = 'staff', headR = 0.34, squash = [1, 0.94, 0.96], legTop = -0.15, cuff = null, legs = C.navy, face = {} }) {
  const K = bindToToon(fig, { kind, height, seed, bones: [...stdBones(fig), ...extra] })
  K.shell('torso', profile, { az, ex, dx: DX, dy: DY }, (pt, d) => d || (paint && paint(pt)) || { col }, { seg: 12 })
  limbs(K, { C: { sleeve: col, cuff: cuff || col, hand: C.cream, trouser: legs, shoe: '#2a3354' }, q: Q, legTop })
  K.H = typeHead(K, { r: headR, squash, lines, seed, q: Q, frame, dots: true, face: { nose: false, ...face } })
  return K
}
const stampGroup = (fig) => fig.parts.hands.r.children.find((c) => c.isGroup && Math.abs(c.rotation.x - Math.PI) < 1e-3)
// the rubber stamp: a mustard 'o' knob on a '|' stem, a navy '[#]' base, a pink pad
function stampProp(K, fig, base = C.navy) {
  const st = stampGroup(fig)
  if (!st) return
  K.prop(st, 'handR', [
    { p: [0, 0.095, 0], col: C.mustard, fam: FAM.PAGE, g: F('o'), w: 0.07, h: 0.1 },
    { p: [0, 0.045, 0], col: C.mustard, fam: FAM.PAGE, g: F('|'), w: 0.05, h: 0.08 },
    ...[0, Math.PI / 2, Math.PI, -Math.PI / 2].flatMap((a) => textOn('[#]', { at: [Math.sin(a) * 0.04, 0, Math.cos(a) * 0.04], n: [Math.sin(a), 0, Math.cos(a)], cw: 0.035, col: base === C.navy ? C.cream : base })),
    { p: [0, -0.025, 0], n: [0, -1, 0], up: [0, 0, 1], col: C.pink, fam: FAM.PAGE, g: BLOCK, w: 0.12, h: 0.1, mode: 2 },
  ])
}

export function makeOperator(seed = 0) {
  const fig = toonOperator(seed)
  const cap = fig.parts.head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.23) < 1e-3)
  const K = body(fig, {
    kind: 'operator', height: 1.7, seed: 23 + seed, extra: [['cap', cap]],
    col: C.teal,
    paint: (pt) => (Math.abs(pt.p.x) < 0.05 && Math.abs(pt.n.z) > 0.8 ? { g: G('|'), col: C.tealDeep, fam: FAM.PRINT } : null),
    lines: ['lift 0..7', 'GOING UP', 'mind the gap', 'floor 3', '[#] OK'],
  })
  capCards(K, 'cap', { crownR: 0.285, crownH: 0.18, topR: 0.33, col: C.teal, q: Q, band: { col: C.tealDeep }, bandY: [-0.01, 0.05], peak: { r: 0.235, y: 0, z: 0.14, col: C.tealDeep, edge: C.teal } })
  K.card({ p: [0, 0.085, 0.3], n: [0, 0, 1], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.BADGE, g: F('*'), w: 0.08, h: 0.11, bone: 'cap' })
  stampProp(K, fig)
  ticket(K, { node: findChild(fig.parts.hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.cream, border: C.teal, err: C.pink, cap: 30 })
  fx(K, { cols: [C.teal, C.cream, C.mustard, C.cream, C.teal] })
  K.finish()
  return fig
}

export function makeConcierge(seed = 0) {
  const fig = toonConcierge(seed)
  const cap = fig.parts.head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.22) < 1e-3)
  const K = body(fig, {
    kind: 'concierge', height: 1.7, seed: 29 + seed, extra: [['cap', cap]],
    col: C.navyLight,
    frame: 'round',
    paint: (pt) => {
      const { p, n } = pt
      const v = 0.1 * ((p.y - 0.34) / 0.22)
      if (n.z > 0.75 && p.y > 0.34 && Math.abs(p.x) < v) return Math.abs(p.y - 0.5) < 0.04 && Math.abs(p.x) < 0.07 ? { g: G(p.x < 0 ? '>' : '<'), col: C.mustard, fam: FAM.PRINT } : { col: C.cream }
      if (n.z > 0.75 && Math.abs(Math.abs(p.x) - 0.2) < 0.035 && p.y > -0.1) return { g: G('|'), col: C.mustard, fam: FAM.PRINT }
      return null
    },
    lines: ['libc.so.6', 'malloc free', 'printf("%s")', 'strlen', 'memcpy'],
    face: { brow: { w: 0.15 } },
  })
  // the striped pillbox: columns of mustard '=' and cream '-'
  capCards(K, 'cap', {
    crownR: 0.28, crownH: 0.17, topR: 0.28, col: C.mustard, q: Q,
    crownPaint: (pt) => (pt.p.y < 0.16 && Math.abs(pt.n.y) < 0.6 ? (Math.abs(pt.col) % 2 ? { g: G('-'), col: C.cream, fam: FAM.PRINT } : { g: G('='), col: C.mustard, fam: FAM.PRINT }) : undefined),
  })
  stampProp(K, fig)
  ticket(K, { node: findChild(fig.parts.hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.cream, border: C.mustard, err: C.pink, cap: 30 })
  fx(K, { cols: [C.navyLight, C.cream, C.mustard, C.cream, C.teal] })
  K.finish()
  return fig
}

export function makeClerk(seed = 0) {
  const fig = toonClerk(seed)
  const vis = fig.parts.head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.17) < 1e-3)
  // the strap runs from his left shoulder to the satchel at his right hip
  const ca = Math.cos(0.62)
  const sa = Math.sin(0.62)
  const K = body(fig, {
    kind: 'clerk', height: 1.6, seed: 31 + seed, extra: [['visor', vis]],
    col: C.teal,
    paint: (pt) => (Math.abs(pt.p.x * ca + (pt.p.y - 0.2) * sa) < 0.04 && Math.abs(pt.n.z) > 0.5 ? { g: G(pt.n.z > 0 ? '\\' : '/'), col: C.tealDeep, fam: FAM.PRINT } : null),
    lines: ['SIGHUP', 'SIGTERM', 'kill -1', '.-- ---', 'STOP'],
  })
  // the eyeshade: a '=' band round the head and a half disc of type
  {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      K.card({ p: [Math.sin(a) * 0.345, 0, Math.cos(a) * 0.345], n: [Math.sin(a), 0, Math.cos(a)], up: [0, 1, 0], mode: 2, col: C.tealDeep, fam: FAM.PRINT, g: G('='), w: 0.13, h: 0.09, bone: 'visor' })
    }
    peakCards(K, 'visor', { r: 0.4, y: -0.01, z: 0.1, tip: 0.35, col: '#5fd6b0', edge: C.tealDeep }, Q)
  }
  // the satchel at his right hip: tealDeep type, a flap, telegrams poking out
  K.prop(null, 'torso', [
    ...boxCards(0.3, 0.22, 0.1, { at: [-0.3, -0.05, 0.08], col: C.tealDeep, cell: 0.08 }),
    ...textOn('.-- ---', { at: [-0.3, -0.07, 0.132], cw: 0.034, col: C.cream }),
    ...textOn('=====', { at: [-0.3, 0.035, 0.132], cw: 0.05, col: C.teal }),
    ...[0, 1, 2].map((i) => ({ p: [-0.38 + i * 0.075, 0.1, 0.08 - i * 0.012], n: [0, 0, 1], up: [0, 1, 0], col: i === 1 ? C.pinkPale : C.cream, fam: FAM.PAGE, g: BLOCK, w: 0.09, h: 0.1, roll: (i - 1) * 0.15, mode: 2 })),
  ])
  ticket(K, { node: findChild(fig.parts.hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.pink, border: C.teal, err: C.pink, cap: 30 })
  fx(K, { cols: [C.teal, C.cream, C.pinkPale, C.cream, C.teal] })
  K.finish()
  return fig
}

export function makeWatchman(seed = 0) {
  const fig = toonWatchman(seed)
  const { head, hands } = fig.parts
  const cap = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.2) < 1e-3)
  const lantern = hands.l.children.find((c) => c.isGroup && c.userData.noMeasure)
  const K = body(fig, {
    kind: 'watchman', height: 1.6, seed: 37 + seed, extra: [['cap', cap], ['lantern', lantern]],
    profile: COAT, az: 0.9, ex: 2.4,
    col: C.tealDim,
    paint: (pt) => (Math.abs(pt.p.x) < 0.03 && pt.n.z > 0.8 && pt.p.y < 0.45 ? { g: G('o'), col: C.mustard, fam: FAM.PRINT } : null),
    lines: ['idle', 'PID 0', 'hlt', 'zzz', 'cpu_idle'],
    headR: 0.35,
    squash: [1.02, 0.93, 0.96],
    legTop: -0.3,
    face: { eye: { y: 0.015 }, brow: { w: 0.15 }, mouth: { y: -0.15 } },
  })
  // the moustache, in the window
  moustache(K, { y: -0.07, z: K.H.front + 0.026, w: 0.2, col: '#c9cfe0' })
  // the nightcap: a cream brim ring and a long cone flopped over, '0' on it
  {
    const cone = cap.children.find((c) => c.isMesh && c.geometry.type === 'ConeGeometry')
    const M = new THREE.Matrix4().makeRotationFromEuler(cone ? cone.rotation : new THREE.Euler(-0.5, 0, 0.6))
    const v = new THREE.Vector3()
    const nv = new THREE.Vector3()
    let row = 0
    for (let h = 0.04; h < 0.6; h += DY * 0.8, row++) {
      const r = 0.31 * (1 - h / 0.62) + 0.012
      const n = Math.max(3, Math.round((2 * Math.PI * r) / DX))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        v.set(Math.sin(a) * r, h, Math.cos(a) * r).applyMatrix4(M)
        nv.set(Math.sin(a), 0.45, Math.cos(a)).normalize().transformDirection(M)
        K.card({ p: v.clone(), n: nv.clone(), up: [i, row, 0], col: C.cream, fam: FAM.SHELL, w: DX * 1.3, h: DY * 1.15, bone: 'cap' })
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      K.card({ p: [Math.sin(a) * 0.33, 0.0, Math.cos(a) * 0.33], n: [Math.sin(a), 0, Math.cos(a)], up: [0, 1, 0], mode: 2, col: C.cream, fam: FAM.PRINT, g: G('='), w: 0.15, h: 0.1, bone: 'cap' })
    }
    const g = new THREE.ConeGeometry(0.29, 0.6, 10, 1, true).translate(0, 0.3, 0)
    g.applyMatrix4(M)
    K.core(g, 'cap')
    K.card({ p: [-0.36, 0.42, -0.3], col: C.mustard, fam: FAM.BADGE, g: F('@'), w: 0.13, h: 0.18, bone: 'cap' })
    K.card({ p: [0.0, 0.1, 0.31], n: [0, 0.2, 1], up: [0, 1, 0], mode: 2, col: C.mustard, fam: FAM.BADGE, g: F('0'), w: 0.09, h: 0.13, bone: 'cap' })
  }
  // the lantern (hangs plumb from his hand: the toon's lantern group)
  {
    const cage = [
      { p: [0, 0.03, 0], col: C.navy, fam: FAM.PAGE, g: F('o'), w: 0.05, h: 0.07 },
      { p: [0, -0.04, 0], col: C.navy, fam: FAM.PAGE, g: F('^'), w: 0.14, h: 0.12 },
      { p: [0, -0.235, 0], col: C.navy, fam: FAM.PAGE, g: F('='), w: 0.16, h: 0.08 },
      ...[0, 1, 2].map((i) => ({ p: [Math.cos((i / 3) * Math.PI * 2) * 0.08, -0.15, Math.sin((i / 3) * Math.PI * 2) * 0.08], col: C.navy, fam: FAM.PAGE, g: F('|'), w: 0.04, h: 0.16 })),
    ]
    K.prop(null, 'lantern', cage)
    const glass = (col) => [
      { p: [0, -0.15, 0], col, fam: FAM.PAGE, g: BLOCK, w: 0.13, h: 0.15 },
      { p: [0, -0.15, 0.01], col: C.ink, fam: FAM.PAGE, g: F('0'), w: 0.05, h: 0.075 },
    ]
    K.prop(null, 'lantern', glass(C.mustard), { when: (o) => (o.lamp ?? 1) > 0.3 })
    K.prop(null, 'lantern', glass('#8c6e2c'), { when: (o) => (o.lamp ?? 1) <= 0.3 })
    K.prop(null, 'lantern', glow({ at: [0, -0.15, 0], r: 0.26, n: 18, col: '#ffd98a', seed: 37 }), { when: (o) => (o.lamp ?? 1) > 0.01 })
  }
  fx(K, { cols: [C.tealDim, C.cream, C.mustard, C.cream, C.teal] })
  K.finish()
  return fig
}
