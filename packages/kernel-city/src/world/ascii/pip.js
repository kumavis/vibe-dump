// Pip, the /proc newsstand, typeset on his own toon rig (cast/pip.js): a squat
// dark-cyan & (the gossip's "and... and..."), a ▀▀▀ flat cap with a short
// peak, cream = sleeve garters. His papers are console-text sheets that slide
// out of his hand warm, a ░ steam puff off the top; the bundle under his arm
// is a stack of ≡ sheets. The kiosk and pigeonholes are the city's, not his.
//
// Same set() fields as cast/pip.js: paper (0..1, rises out of the hand over
// 0..0.4), paperText, steam (0..1), bundle; point 'paper' (the toon's own).
import * as THREE from 'three'
import { makePip as toonPip } from '../cast/pip.js'
import { addOnSet, hash } from '../cast/common.js'
import { makeTypeFigure } from './skel.js'
import { slug, line, cellTexture } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'
import { GlyphSprites, GI } from './wrap.js'

const INK = { body: 'c', arm: 'C', hand: 'W', legs: 'c', shoe: 'k', head: 'W', face: 'W', cap: 'b', garter: 'W' }

function paperLines(text) {
  return [text.slice(0, 14), '──────────────', 'pid 1312 gabbyd', 'fd 3 -> gabbyd', '  .log (deleted)', 'state  S sleep', 'rss    2048 kB', '··············']
}

export function makePip() {
  const fig = toonPip()
  makeTypeFigure(fig, { height: 1.4, kind: 'pip' })
  const { torso, head, hands } = fig.parts
  dressLegs(fig, { w: 0.11, color: INK.legs, shoe: INK.shoe })
  fig.turn(
    torso,
    {
      front: [slug('&', { w: 0.72, h: 0.64, d: 0.46, color: INK.body, res: 2, at: [0, 0.2, 0] })],
      side: [slug('&', { w: 0.5, h: 0.64, d: 0.6, color: INK.body, res: 2, at: [0, 0.2, 0], rot: [0, R90, 0] })],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.14, color: INK.arm, hand: INK.hand, upperExtra: () => slug('=', { w: 0.15, h: 0.1, d: 0.16, color: INK.garter, at: [0, -0.12, 0] }) })
  const hc = headCard({ W: 0.74, H: 0.64, D: 0.4, Ws: 0.64, Ds: 0.38, y: -0.02, ink: INK.face })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
  // the flat cap ▀▀▀ and its peak, on the toon's cap group
  const cap = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.235) < 1e-3)
  if (cap)
    fig.dress(cap, [
      line('▀▀▀', { cw: 0.26, ch: 0.22, d: 0.74, color: INK.cap, at: [0, -0.01, 0.02] }),
      slug('▄', { w: 0.5, h: 0.06, d: 0.24, color: INK.cap, at: [0, -0.06, 0.38] }),
      slug('▪', { w: 0.08, d: 0.06, color: 'c', at: [0, 0.1, 0.02] }),
    ])
  // the bundle under his left arm: ≡ sheets on the toon's bundle group
  const bundle = torso.children.find((c) => c.isGroup && Math.abs(c.rotation.z - 1.35) < 1e-3)
  if (bundle) fig.prop(bundle, [slug('█', { w: 0.3, h: 0.15, d: 0.22, color: 'W', at: [0, 0.06, 0] }), slug('≡', { w: 0.28, h: 0.16, d: 0.24, color: 'w', at: [0, 0.06, 0] })])
  // the held paper: a console-text sheet on the toon's sheet (which rises and steams)
  const held = hands.r.children.find((c) => c.isGroup && c.userData.noMeasure)
  const sheet = held?.children.find((c) => c.isMesh)
  let mat = null
  let cur = null
  if (sheet) {
    mat = fig.mood.tex(cellTexture(paperLines('/proc'), { fg: 'b', bg: 'W', pad: 1 }), { side: THREE.DoubleSide, backFlip: true })
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mat)
    Object.assign(p.userData, { ascii: true, noBake: true, noMeasure: true })
    sheet.add(p)
    fig.glyphs.push(p)
  }
  // steam: ░ ▒ cells rising off the warm paper
  const steam = new GlyphSprites(18)
  fig.root.add(steam.mesh)
  fig.glyphs.push(steam.mesh)
  const top = fig.points.paper
  const T = new THREE.Vector3()
  addOnSet(fig, (o, t) => {
    const u = o.paper ?? 0
    const text = o.paperText || '/proc'
    if (mat && u > 0 && text !== cur) {
      cur = text
      mat.map = cellTexture(paperLines(text), { fg: 'b', bg: 'W', pad: 1 })
      mat.needsUpdate = true
    }
    const st = o.steam ?? 0
    if (st > 0 && u > 0 && top) {
      fig.root.updateMatrixWorld(true)
      top.getWorldPosition(T)
      fig.root.worldToLocal(T)
      steam.set((i, p) => {
        const ph = (t * 0.6 + hash(i * 3.3)) % 1
        p.x = T.x + Math.sin(i * 2.1 + t * 2 + ph * 4) * 0.06 * (1 + ph * 2)
        p.y = T.y + ph * 0.55
        p.z = T.z + Math.cos(i * 1.7) * 0.04
        p.s = 0.07 * (0.6 + hash(i * 7.7) * 0.5) * (1 - ph * 0.6) * st
        p.g = ph < 0.35 ? GI['▒'] : GI['░']
        p.c = ph < 0.5 ? 'W' : 'w'
      })
    } else steam.set(null)
  })
  return fig
}
