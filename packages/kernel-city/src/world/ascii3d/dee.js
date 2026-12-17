// 3D ASCII Dee: the noir PI as a sculpture of shaded monospace characters
// (the lab's 3D ASCII idea, without the blinking cursor head), built on the
// toon Dee's rig through the kit (kit/rig.js), so set(o) is cast/dee.js's.
//
//   a slate snap-brim fedora: crown in ramp glyphs (dark far away), a mustard
//     '=' band with her '$' badge, a wide brim edged top and under with a
//     cream '_' rim that reads against the head (a thin line far away)
//   her head a soft rounded slab printed with her bash history (cream far
//     away), the face an emoticon puppet in a teal terminal window
//     (kit/face.js: the calm talking mouth)
//   a mustard trench: collar up (follows the neck at half), cream '/ \'
//     lapels, a thin pink tie, double-breasted 'o' buttons, a brown '=' belt
//     with a '[|]' buckle, epaulettes, pocket flaps, a front split and a back
//     vent, 'PID 2048' across the back; the skirt's tails follow the legs
//   sleeves typed in rows of '=' and '-' with a cream silhouette, brown
//     gloves, slate trousers, brown shoes
//   props: the .bash_history notebook, the ps slip, tickets, the glyph
//     magnifier (think / crouch / lookup, or set({ lens })), a steady '$ _'
//     prompt only while set({ cursor }); puff and shimmer in ramp glyphs
// Dee ignores root and keeps '$', like the toon; her copy is never exec'd.
//
// mini-Dee (0.9 m, extra 'mini', <= 4k tris): a short belted mac and a small
// fedora in coarser type, dot eyes, no notebook. exec(name) rebuilds its whole
// copy from the program's name and spells it round the hat band;
// set({ root }) turns every glyph to a pink '#' and the badge to '#'.
import * as THREE from 'three'
import { makeDee as toonDee, makeMini as toonMini } from '../cast/dee.js'
import { addOnSet, poseOf } from '../cast/common.js'
import { bindToToon, FAM, F, G, TXT, arcPts, rAt, revolve, surfaceOf, belt, buttons, lapels, seam, pocket, printBand, makeFace, fx, ticket, prompt, lens, page, paper, bandText } from './kit.js'

export const C = {
  coat: '#e9b54a',
  coatDeep: '#c98f2e',
  sleeve: '#d39a35',
  collar: '#f4d27e',
  belt: '#8a5a26',
  hat: '#aeb8d6',
  band: '#e9b54a',
  head: '#fff1d2',
  trouser: '#8796c4',
  shoe: '#b5733e',
  glove: '#a8673a',
  face: '#fff8e8',
  pink: '#ff4f7b',
  teal: '#2fd0c6',
  cream: '#fff1d2',
  cover: '#3a2418',
  paper: '#fbf3e0',
  navy: '#141c31',
}

// ---- body plan, in the toon Dee's joint spaces (rig units, before calibration):
// torso (origin at the hips; coat hem -0.37, neck 0.53), head (a 0.38 sphere at
// its origin), hat pivot (brim at its origin), arm twist / elbow / hand (bones
// run down -Y, 0.27 each), legs (hip at the origin, sole at -0.5)
const COAT = [[0.0, 0.565], [0.12, 0.56], [0.19, 0.54], [0.235, 0.5], [0.255, 0.44], [0.252, 0.34], [0.24, 0.21], [0.228, 0.1], [0.23, 0.02], [0.262, -0.08], [0.305, -0.2], [0.34, -0.31], [0.358, -0.365], [0.33, -0.38]]
const MAC = [[0.0, 0.6], [0.14, 0.585], [0.21, 0.55], [0.25, 0.47], [0.255, 0.32], [0.245, 0.14], [0.25, 0.02], [0.275, -0.09], [0.295, -0.17], [0.27, -0.2]]
const COLLAR = [[0.25, 0.68], [0.215, 0.6], [0.195, 0.52], [0.19, 0.47]]
const HEAD = [[0.0, 0.3], [0.12, 0.297], [0.2, 0.282], [0.262, 0.245], [0.305, 0.18], [0.33, 0.09], [0.338, 0.0], [0.33, -0.1], [0.305, -0.19], [0.255, -0.26], [0.17, -0.3], [0.08, -0.315]]
const HEAD_Z = 0.86
const HEAD_EX = 3.2
const FRONT = rAt(HEAD, -0.03) * HEAD_Z
const CROWN = [[0.0, 0.225], [0.08, 0.235], [0.17, 0.262], [0.228, 0.248], [0.262, 0.19], [0.28, 0.1], [0.29, 0.005]]
const HAT_Z = 0.9
const BRIM = [[0.27, 0.022], [0.36, 0.016], [0.44, 0.02], [0.48, 0.045]]
const SLEEVE_UP = [[0.0, 0.06], [0.07, 0.055], [0.092, 0.02], [0.09, -0.12], [0.086, -0.28]]
const SLEEVE_FORE = [[0.085, 0.03], [0.082, -0.13], [0.098, -0.17], [0.1, -0.22], [0.07, -0.235]]
const GLOVE = arcPts(0, 0, 0.078, 0.082, Math.PI / 2, -Math.PI / 2, 10)
const TROUSER = [[0.084, -0.2], [0.082, -0.32], [0.08, -0.42]]
const SHOE = arcPts(0, 0, 0.095, 0.06, Math.PI / 2, -Math.PI / 2, 12)

const PAGE = ['ps aux | grep 2048', 'ls -la /tmp', 'cat /proc/1312/status', 'kill -0 1312', 'whoami', 'lsof +L1', 'tail -f gabbyd.log', 'du -shx /var/log', 'echo $?', 'cd /proc/self']
const HISTORY = ['.bash_history', '41 df -h /', '42 du -shx /var', '43 lsof +L1', '44 kill -HUP 1312']

function hatPivotOf(fig) {
  let hat = null
  fig.parts.head.traverse((o) => {
    if (o.userData.glyph) hat = o
  })
  return hat.parent
}
// the toon's own prop groups: notebook (left hand), slip and ticket (right)
function propGroups(fig) {
  const { hands } = fig.parts
  return {
    nb: hands.l.children.find((c) => c.isGroup && c.children.length >= 3 && c.rotation.x < -1),
    slip: hands.r.children.find((c) => c.isGroup && c.children.length === 2 && Math.abs(c.rotation.x + 0.4) < 1e-3),
    ticket: hands.r.children.find((c) => c.isGroup && c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'),
  }
}

function sculpt(fig, { seed, mini, root = () => false, exec = () => null }) {
  const { torso, head, arms, hands, legs, neck } = fig.parts
  const hatPivot = hatPivotOf(fig)
  const K = bindToToon(fig, {
    kind: mini ? 'mini' : 'dee',
    height: mini ? 0.9 : 1.9,
    seed,
    bones: [['rig', fig.rig], ['torso', torso], ['head', head], ['hat', hatPivot], ['upL', arms.l.tw], ['foreL', arms.l.e], ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r], ['legL', legs.l], ['legR', legs.r]],
    followers: [
      // the trench's tails swing a little under half as far as the legs
      { name: 'tailL', base: 'torso', of: legs.l, k: 0.45, pivot: [0.11, 0, 0], axes: 'x' },
      { name: 'tailR', base: 'torso', of: legs.r, k: 0.45, pivot: [-0.11, 0, 0], axes: 'x' },
      // the turned-up collar turns half as far as the neck
      { name: 'collar', base: 'torso', of: neck, k: 0.5, pivot: [0, 0.53, 0], axes: 'y' },
    ],
    skirt: { top: 0.0, len: mini ? 0.2 : 0.37 },
  })
  // the mini: fewer, bigger characters
  const q = mini ? 1.5 : 1
  const dx = 0.045 * q
  const dy = 0.0675 * q
  const seg = mini ? 8 : 20
  const lseg = mini ? 5 : 10
  const tails = (p) => {
    const hem = Math.min(1, Math.max(0, (0.02 - p.y) / (mini ? 0.2 : 0.4)))
    return [p.x >= 0 ? 'tailL' : 'tailR', 0.85 * Math.pow(hem, 1.2)]
  }

  // ---- the coat: Dee's trench, or the mini's short mac
  {
    const t = mini ? 1.4 : 1
    K.shell('torso', mini ? MAC : COAT, { az: 0.8, dx, dy }, (pt, d) => (d ? { ...d, fam: pt.p.y < 0.03 ? FAM.SKIRT : d.fam } : { col: C.coat, fam: FAM.SKIRT }), {
      fam: FAM.SKIRT,
      skin: tails,
      seg,
      rules: [
        ...(mini ? [] : [printBand(['PID', '2048'], { y: [0.36, 0.27], back: true, col: C.face })]),
        belt(0.06, { col: C.belt, buckle: C.cream }),
        buttons(mini ? [[0.07, 0.3], [-0.07, 0.3], [0.075, -0.08], [-0.075, -0.08]] : [[0.085, 0.31], [-0.085, 0.31], [0.085, 0.2], [-0.085, 0.2], [0.09, -0.12], [-0.09, -0.12]], { col: C.cream, maxD: 0.05 * t }),
        // the tie: a thin pink line down the opening (it rhymes with sudo pink)
        ...(mini ? [] : [(pt) => (pt.n.z > 0.8 && Math.abs(pt.p.x) < 0.02 && pt.p.y > 0.36 && pt.p.y < 0.53 ? { g: G(pt.p.y > 0.49 ? 'v' : '|'), col: C.pink, fam: FAM.PRINT } : null)]),
        lapels({ col: C.cream, tol: 0.024 * t }),
        seam({ x: 0, below: 0.03, col: C.coatDeep, tol: 0.023 * t }),
        seam({ x: 0, below: 0.03, back: true, col: C.coatDeep, tol: 0.023 * t }),
        ...(mini ? [] : [pocket({ y: -0.06, col: C.coatDeep })]),
      ],
    })
    // the turned-up collar, open in a V at the front, on its follower
    K.shell('collar', mini ? COLLAR.map(([r, y]) => [r, y + 0.03]) : COLLAR, { az: 0.86, dy: 0.06 * q, dx }, (pt) => {
      if (pt.n.z > 0.5 && Math.abs(pt.p.x) < 0.14) return null
      pt.p.y += 0.05 * Math.max(0, -pt.p.z / 0.2) * (Math.max(0, pt.p.y - 0.47) / 0.21)
      return { col: C.collar }
    }, { core: false })
    // epaulettes: a strap of '=' across each shoulder, buttoned at the neck end
    if (!mini)
      for (const s of [1, -1])
        for (let i = 0; i < 4; i++)
          K.card({ p: [s * (0.14 + i * 0.045), 0.535 - i * 0.022, 0.0], n: [s * 0.25, 0.95, 0.1], up: [100 + i, 0, 0], g: i === 0 ? G('o') : G('='), col: i === 0 ? C.cream : C.coatDeep, fam: FAM.PRINT, w: 0.052, h: 0.075, bone: 'torso' })
  }

  // ---- sleeves (rows of '=' and '-', a cream silhouette), gloves, trousers, shoes
  for (const [up, fore, hand, leg] of [['upL', 'foreL', 'handL', 'legL'], ['upR', 'foreR', 'handR', 'legR']]) {
    const lq = mini ? 1.25 : 1
    K.shell(up, SLEEVE_UP, { dx: 0.04 * lq, dy: 0.06 * lq }, () => ({ col: C.sleeve, fam: FAM.SLEEVE }), { w: 0.05 * lq, h: 0.068 * lq, inset: 0.025, seg: lseg })
    K.shell(fore, SLEEVE_FORE, { dx: 0.04 * lq, dy: 0.055 * lq }, (pt) => (pt.p.y < -0.15 ? { g: G('='), col: C.coatDeep, fam: FAM.PRINT } : { col: C.sleeve, fam: FAM.SLEEVE }), { w: 0.05 * lq, h: 0.064 * lq, inset: 0.025, seg: lseg })
    K.shell(hand, GLOVE, { az: 0.85, dx: 0.032 * lq, dy: 0.042 * lq, lift: 0.008 }, () => ({ col: C.glove }), { w: 0.04 * lq, h: 0.052 * lq, inset: 0.012, seg: lseg })
    K.shell(leg, TROUSER, { dx: 0.04 * lq, dy: 0.06 * lq }, () => ({ col: C.trouser }), { w: 0.05 * lq, h: 0.07 * lq, inset: 0.025, seg: lseg })
    const at = new THREE.Vector3(0, -0.455, 0.045)
    for (const pt of revolve(SHOE, { az: 1.45, dx: 0.034 * lq, dy: 0.045 * lq, lift: 0.008 })) K.card({ p: pt.p.add(at), n: pt.n, up: [pt.col, pt.row, 0], col: C.shoe, w: 0.042 * lq, h: 0.056 * lq, bone: leg })
    const sc = new THREE.SphereGeometry(1, lseg + 2, 6)
    sc.scale(0.085, 0.052, 0.13)
    sc.translate(at.x, at.y, at.z)
    K.core(sc, leg)
  }

  // ---- the head: a soft rounded slab printed with her history
  {
    const lines = []
    K.shell('head', HEAD, { az: HEAD_Z, ex: HEAD_EX, lift: 0.012, dx, dy }, ({ row, col }) => {
      if (!lines[row]) lines[row] = '$ ' + PAGE[(row * 3 + seed * 7) % PAGE.length] + '   '
      const s = lines[row]
      const k = (((col + 7 + row * 5) % s.length) + s.length) % s.length
      return { col: C.head, fam: FAM.HEAD, g: TXT(s[k]) }
    }, { inset: 0.025, seg })
    makeFace(K, {
      bone: 'head',
      z: FRONT + 0.012,
      window: [0, -0.05, 0.21, 0.18],
      surf: surfaceOf(HEAD, { az: HEAD_Z, ex: HEAD_EX }),
      frame: 'round',
      eye: mini ? { sep: 0.1, y: -0.01, w: 0.15, h: 0.22, dots: true } : { sep: 0.105, y: -0.005, w: 0.15, h: 0.22 },
      brow: { sep: 0.11, y: 0.125, w: 0.19, h: 0.15 },
      mouth: { y: -0.16, w: mini ? 0.1 : 0.09 },
      col: { face: C.face, frame: C.teal, mark: C.coat, ink: C.navy },
      nose: true,
    })
  }

  // ---- the fedora: crown with a band, a wide snap brim (dips at the front)
  {
    const dip = (p) => (p.y -= 0.045 * Math.pow(Math.max(0, p.z / 0.48), 2))
    K.shell('hat', CROWN.map(([r, y]) => [r, y * (mini ? 0.88 : 0.94)]), { az: HAT_Z, ex: 2.2, dy: 0.06 * q, dx }, (pt) => {
      const band = pt.p.y > 0.035 && pt.p.y < 0.1
      if (band && pt.n.z > 0.9 && Math.abs(pt.p.x) < 0.07) return null // room for the badge
      return band ? { g: G('='), col: C.band, fam: FAM.PRINT } : { col: C.hat, fam: FAM.CROWN }
    }, { seg })
    const bq = { az: HAT_Z, ex: 2.2, dy: 0.05 * q, dx: 0.042 * q, lift: 0.006 }
    const top = revolve(BRIM, bq)
    const last = Math.max(...top.map((p) => p.row))
    for (const pt of top) {
      dip(pt.p)
      const edge = pt.row === last
      K.card({ p: pt.p, n: pt.n, up: [pt.col, pt.row + 40, 0], col: edge ? C.cream : C.hat, fam: edge ? FAM.FRAME : FAM.CROWN, g: edge ? G('_') : -1, w: 0.054 * q, h: 0.07 * q, bone: 'hat' })
    }
    // the underside: a disc of type from below, its outer edge a thick cream line
    const under = revolve(BRIM.slice().reverse().map(([r, y]) => [r, y - 0.012]), bq)
    for (const pt of under) {
      dip(pt.p)
      const edge = pt.row === 0
      K.card({ p: pt.p, n: pt.n, up: [pt.col, pt.row + 60, 0], col: edge ? C.cream : C.hat, fam: edge ? FAM.FRAME : FAM.CROWN, g: edge ? G('_') : -1, w: (edge ? 0.066 : 0.054) * q, h: (edge ? 0.095 : 0.07) * q, bone: 'hat' })
    }
    const brimCore = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0.006), new THREE.Vector2(0.47, 0.012), new THREE.Vector2(0.47, 0.02), new THREE.Vector2(0.001, 0.016)], mini ? 14 : 28)
    const p = brimCore.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i) * HAT_Z
      p.setZ(i, z)
      p.setY(i, p.getY(i) - 0.045 * Math.pow(Math.max(0, z / 0.48), 2))
    }
    K.core(brimCore, 'hat')
    // the badge on the band: '$' (the mini: '#' under sudo, or the program's name)
    bandText(K, { bone: 'hat', y: 0.068, r: 0.29, az: HAT_Z, n: 8, size: 0.1, text: (o) => exec() || (root(o) ? '#' : '$'), col: (o) => (root(o) ? C.pink : C.cream) })
  }

  // ---- props
  const G3 = propGroups(fig)
  if (!mini && G3.nb) {
    const cw = 0.016
    const ch = 0.03
    K.prop(G3.nb, 'handL', [
      ...paper(0.235, 0.175, { at: [0, 0, 0.012], col: C.cover, cell: 0.06 }),
      ...paper(0.235, 0.175, { at: [0, 0, 0.004], n: [0, 0, -1], col: C.cover, cell: 0.06 }),
      ...page(HISTORY, { at: [-0.095, 0.07, 0.024], cw, ch, colOf: (r) => (r === 0 ? C.coat : r === 4 ? C.pink : C.face) }),
      ...page(['.bash_', 'history'], { at: [0, 0.03, -0.006], cw: 0.026, ch: 0.05, n: [0, 0, -1], col: C.coat, centred: true, mirror: true }),
    ])
  }
  if (G3.slip) {
    const sl = ['PID CMD', '2048 bash', '1337 ???']
    const colOf = (r) => (r === 2 ? C.pink : C.navy)
    K.prop(G3.slip, 'handR', [
      ...paper(0.14, 0.12, { at: [0, 0, 0.001], col: C.paper, cell: 0.05 }),
      ...paper(0.14, 0.12, { at: [0, 0, -0.001], n: [0, 0, -1], col: C.paper, cell: 0.05 }),
      ...page(sl, { at: [-0.055, 0.035, 0.004], cw: 0.013, ch: 0.026, colOf }),
      ...page(sl, { at: [0.055, 0.035, -0.004], cw: 0.013, ch: 0.026, colOf, n: [0, 0, -1], mirror: true }),
    ])
  }
  ticket(K, { node: G3.ticket, bone: 'handR', ink: C.face, border: C.coat, err: C.pink })
  if (!mini) {
    prompt(K, { at: [0.64, 1.42, 0.1], col: C.coat, cream: C.cream })
    lens(K, { bone: 'handR', at: [0, -0.2, 0.03], col: C.coat, handle: C.belt })
  }
  fx(K, { cols: [C.coat, C.cream, C.pink, C.coat, C.teal] })
  // the skirt flares a little in a crouch
  K.frame((o) => {
    K.U.uSkirt.value.z = 1 + (poseOf(o).crouch || 0) * 0.12
  })
  return K
}

export function makeDee() {
  const fig = toonDee()
  const K = sculpt(fig, { seed: 3, mini: false })
  K.finish()
  return fig
}

// the lab's sudo Dee: the prototype that shows root on the turntable (the
// film's Dee never does)
export function makeSudoDee() {
  const fig = toonDee()
  let rootOn = false
  const K = sculpt(fig, { seed: 3, mini: false, root: () => rootOn })
  K.finish()
  const set = fig.set
  fig.set = (o = {}) => {
    rootOn = !!o.root
    K.setRoot(rootOn)
    set(o)
  }
  return fig
}

export function makeAscii3dMini(seed = 0) {
  const fig = toonMini(seed)
  const toonExec = fig.exec
  let name = null
  let rootOn = false
  const K = sculpt(fig, { seed: 11 + seed, mini: true, root: () => rootOn, exec: () => name })
  // root: every glyph a pink '#', the badge '#'
  addOnSet(fig, (o) => {
    rootOn = !!o.root
    K.setRoot(rootOn)
  })
  K.finish()
  fig.exec = (n) => {
    toonExec(n)
    fig.hideToon() // the toon's program cap is a toon mesh
    name = n ? String(n).slice(0, 8) : null
    K.setExec(name)
  }
  return fig
}
export { makeAscii3dMini as makeMini }
