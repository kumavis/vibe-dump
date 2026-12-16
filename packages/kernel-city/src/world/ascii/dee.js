// Dee Shell, typeset: the classic ASCII figure, set in extruded console type
// on her own toon rig (cast/dee.js: same joints, poses, props and points).
//
//        ▄█▄          a fedora: a stepped crown with a yellow ═ band and a $ plate
//        (O)          an O head; inside it a black terminal screen with her face
//        /A\          typed on it; / \ arms; the trench is an A (its crossbar the
//        | |          belt) with a yellow $ — her prompt — on the chest
//
// Same set(o) and extras as cast/dee.js: cursor (the blinking █ beside her
// head, blooms), notebook (a red █ book with ≡), slip (a ≡ printout), pose
// tiphat (the toon's hat pivot lifts the type hat). `root` is ignored — Dee
// keeps '$'. PID 2048 is typed on the back of her screen; her .bash_history
// is printed, dim, round the back and sides of the coat.
//
// mini-Dee (extra 'mini'): the same figure at 0.9 m. exec(name) swaps the
// fedora for a yellow block cap, the command typed on its plate and round its
// band (one cap per name, cached); set({ root: true }) puts a red # on the
// chest and on the plate (the city's one accent marks privilege).
import * as THREE from 'three'
import { makeDee as toonDee, makeMini as toonMini } from '../cast/dee.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure } from './skel.js'
import { slug, line, typeMesh, place } from './glyph.js'
import { glowMat } from './mood.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'
import { printTexture, printSlug, addPrint } from './print.js'

export const DEE_INK = { coat: 'y', arm: 'Y', hand: 'W', legs: 'K', shoe: 'k', head: 'W', screen: 'k', face: 'W', hat: 'K', band: 'Y', prompt: 'Y', cursor: 'Y', pid: 'K', print: 'K' }
const HISTORY = ['ls -l /proc/1312/fd', 'kill -HUP 1312', 'df -h /', 'du -shx /var/log', 'lsof +L1', 'strace -p 1312', 'cat /etc/logrotate.d/gabbyd', 'tail -f gabbyd.log', 'ps aux | grep gabby']

function hatFind(fig) {
  let hat = null
  fig.parts.head.traverse((o) => {
    if (o.userData.glyph) hat = o
  })
  return { hat, pivot: hat.parent }
}

// the body both share: legs, the A trench (front card) and its profile, arms, head
function typeBody(fig, { ink = DEE_INK, pid = '', mini = false }) {
  const { torso, head } = fig.parts
  dressLegs(fig, { w: 0.1, color: ink.legs, shoe: ink.shoe })
  // the trench: an A from the hem to the collar; its crossbar is the belt
  const hem = mini ? -0.18 : -0.37
  const top = mini ? 0.5 : 0.5
  const A = { w: mini ? 0.62 : 0.8, h: top - hem, d: 0.44, res: 2, color: ink.coat, at: [0, hem, 0], anchor: [0, -1] }
  const dollar = slug('$', { w: 0.15, h: 0.26, d: 0.05, color: ink.prompt, at: [0, 0.3, 0.2] })
  const sharp = slug('#', { w: 0.16, h: 0.24, d: 0.05, color: 'R', at: [0, 0.3, 0.2] })
  // in profile: a chest block over a skirt flaring fore and aft, the ═ belt
  const chest = { w: 0.34, h: top - 0.05 - 0.04, d: 0.3, color: ink.coat, at: [0, 0.05, 0], rot: [0, R90, 0], anchor: [0, -1] }
  const skirt = { w: 0.34, h: 0.05 - hem, d: 0.36, color: ink.coat, at: [0, 0.05, 0], rot: [0, R90, 0], anchor: [0, 1] }
  const side = [
    slug('█', chest),
    slug('◢', { w: 0.16, h: 0.05 - hem, d: 0.36, color: ink.coat, at: [0, 0.05, 0.25], rot: [0, R90, 0], anchor: [0, 1] }),
    slug('█', skirt),
    slug('◣', { w: 0.16, h: 0.05 - hem, d: 0.36, color: ink.coat, at: [0, 0.05, -0.25], rot: [0, R90, 0], anchor: [0, 1] }),
    slug('═', { w: 0.36, h: 0.09, d: 0.4, color: ink.band, at: [0, 0.07, 0], rot: [0, R90, 0] }),
  ]
  const coatA = slug('A', A)
  // the mini's root: the $ gives way to a red #
  let root = false
  const body = fig.turn(torso, { front: [coatA, dollar], side, frontRoot: [coatA.clone(), sharp] }, { name: 'coat', pick: (s) => (s === 'front' && root ? 'frontRoot' : s) })
  // her .bash_history, dim on brown, round the back and sides (never the front)
  if (!mini) {
    const tex = printTexture(HISTORY, { ink: ink.print, cols: 22 })
    const P = { cell: 0.034, cols: 22, rows: HISTORY.length }
    addPrint(fig, torso, {
      front: [printSlug('A', A, { face: 'back', ...P })],
      side: [printSlug('█', chest, { face: 'front', ...P }), printSlug('█', chest, { face: 'back', ...P }), printSlug('█', skirt, { face: 'front', ...P }), printSlug('█', skirt, { face: 'back', ...P })],
    }, tex)
  }
  dressArms(fig, { w: 0.15, color: ink.arm, hand: ink.hand })
  const hc = headCard({ W: 0.72, H: 0.66, D: 0.4, Ws: 0.62, Ds: 0.38, y: -0.06, pid, pidInk: ink.pid, ink: ink.face })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
  return { body, setRoot: (r) => (root = r) }
}

// the fedora, in the toon hat group's space (brim at its origin)
function fedora(ink, plate = '$') {
  return [
    slug('▄', { w: 0.74, h: 0.07, d: 0.66, color: ink.hat, crop: false, at: [0, 0.025, 0] }),
    slug('▄', { w: 0.14, h: 0.1, d: 0.4, color: ink.hat, at: [-0.15, 0.06, -0.01], anchor: [0, -1] }),
    slug('█', { w: 0.16, h: 0.16, d: 0.4, color: ink.hat, at: [0, 0.06, -0.01], anchor: [0, -1] }),
    slug('▄', { w: 0.14, h: 0.1, d: 0.4, color: ink.hat, at: [0.15, 0.06, -0.01], anchor: [0, -1] }),
    slug('═', { w: 0.46, h: 0.08, d: 0.44, color: ink.band, at: [0, 0.1, -0.01] }),
    slug('█', { w: 0.09, h: 0.1, d: 0.02, color: 'k', at: [0, 0.1, 0.215] }),
    slug(plate, { w: 0.05, h: 0.085, d: 0.02, color: plate === '#' ? 'R' : ink.band, at: [0, 0.1, 0.228] }),
  ]
}

// Dee's props, on the toon's own prop groups (they show when the toon's would)
function deeProps(fig, ink) {
  const { hands } = fig.parts
  // the waiting cursor: the toon's box rides on the rig and blinks; ours rides inside it
  const tc = fig.rig.children.find((c) => c.isMesh && c.geometry?.type === 'BoxGeometry')
  if (tc) {
    const s = tc.scale
    const cur = typeMesh(slug('█', { w: 0.1, h: 0.2, d: 0.03, color: ink.cursor }), glowMat(1.8))
    cur.scale.set(1 / s.x, 1 / s.y, 1 / s.z)
    cur.userData.noMeasure = true
    tc.add(cur)
    fig.glyphs.push(cur)
  }
  // notebook (left hand) and slip (right hand): the toon's groups
  const nb = hands.l.children.find((c) => c.isGroup && c.children.length >= 3 && c.rotation.x < -1)
  if (nb) fig.prop(nb, [slug('█', { w: 0.15, h: 0.2, d: 0.04, color: 'r' }), slug('≡', { w: 0.09, h: 0.09, d: 0.02, color: 'Y', at: [0, 0.02, 0.027] })])
  const sl = hands.r.children.find((c) => c.isGroup && c.children.length === 2 && Math.abs(c.rotation.x + 0.4) < 1e-3)
  if (sl) fig.prop(sl, [slug('█', { w: 0.12, h: 0.16, d: 0.01, color: 'W' }), slug('≡', { w: 0.09, h: 0.11, d: 0.012, color: 'k', at: [0, 0, 0.006] })])
}

export function makeDee() {
  const fig = toonDee()
  makeTypeFigure(fig, { height: 1.9, kind: 'dee' })
  typeBody(fig, { pid: '2048' })
  const { hat } = hatFind(fig)
  fig.dress(hat, fedora(DEE_INK), { name: 'fedora' })
  deeProps(fig, DEE_INK)
  return fig
}

// the program cap: a yellow block cap and peak, the command on a black plate in
// front and typed round the band
const _caps = new Map()
function progCap(name, root) {
  const key = `${name}|${root}`
  if (_caps.has(key)) return _caps.get(key)
  const n = [...name].length
  const cw = Math.min(0.1, 0.44 / n)
  const parts = [
    slug('█', { w: 0.52, h: 0.24, d: 0.5, color: 'Y', at: [0, 0, 0], anchor: [0, -1] }),
    slug('▄', { w: 0.5, h: 0.07, d: 0.24, color: 'y', at: [0, 0.03, 0.34] }),
    slug('█', { w: cw * n + 0.06, h: 0.15, d: 0.02, color: 'k', at: [0, 0.12, 0.25] }),
    line(name, { cw, ch: 0.13, d: 0.02, color: 'Y', at: [0, 0.12, 0.265] }),
    // round the band: the name again on each side and behind, dim
    line(name, { cw: Math.min(0.08, 0.4 / n), ch: 0.1, d: 0.02, color: 'y', at: [0.262, 0.07, 0], rot: [0, R90, 0] }),
    line(name, { cw: Math.min(0.08, 0.4 / n), ch: 0.1, d: 0.02, color: 'y', at: [-0.262, 0.07, 0], rot: [0, -R90, 0] }),
    line(name, { cw: Math.min(0.08, 0.4 / n), ch: 0.1, d: 0.02, color: 'y', at: [0, 0.07, -0.252], rot: [0, Math.PI, 0] }),
    root ? slug('#', { w: 0.08, h: 0.12, d: 0.02, color: 'R', at: [cw * n * 0.5 + 0.07, 0.12, 0.258] }) : null,
  ]
  const g = place(parts, {})
  _caps.set(key, g)
  return g
}

export function makeMini(seed = 0) {
  const fig = toonMini(seed)
  makeTypeFigure(fig, { height: 0.9, kind: 'mini' })
  const tb = typeBody(fig, { mini: true })
  const { hat, pivot } = hatFind(fig)
  fig.dress(hat, fedora(DEE_INK), { name: 'fedora' })
  // the cap: ours rides on the toon's pivot, beside the toon's (switched off) cap
  const cap = typeMesh(new THREE.BufferGeometry(), fig.mood.lit)
  cap.position.set(0, -0.04, 0)
  cap.scale.setScalar(1.0)
  cap.visible = false
  pivot.add(cap)
  fig.track(cap)
  cap.userData.asciiMeasure = false
  const exec = fig.exec
  let cur = null
  let isRoot = false
  const show = () => {
    cap.visible = !!cur
    if (cur) cap.geometry = progCap(cur, isRoot)
  }
  fig.exec = (name) => {
    exec(name)
    fig.hideToon()
    name = name || null
    if (name === cur) return
    cur = name
    show()
  }
  addOnSet(fig, (o) => {
    const r = !!o.root
    tb.setRoot(r)
    if (r !== isRoot) {
      isRoot = r
      show()
    }
  })
  return fig
}
