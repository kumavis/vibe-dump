// Tracy (strace), typeset on his own toon rig (cast/tracy.js): a thin cream
// I-beam of a body, a blue O head whose screen shows yellow o-o spectacles
// round his eyes, a yellow / pencil behind the ear (in his hand while he
// writes), and a ≡ steno pad that spools a cream console-text tape of syscall
// lines (errors in red). The taut trace line to his subject is a chain of
// dark-blue ─ cells, one instanced mesh; the subject's stop-start jerk is the
// director's (cast.jerk), untouched.
//
// Same set() fields as cast/tracy.js: clipTo, tape, tapeText, scroll, pad,
// root (a red # lapel badge); points pad / clip (the toon's own).
import * as THREE from 'three'
import { makeTracy as toonTracy, TAPE_DEFAULT } from '../cast/tracy.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure } from './skel.js'
import { slug, stripTexture } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'

const INK = { body: 'W', arm: 'w', hand: 'W', legs: 'b', shoe: 'k', ring: 'B', screen: 'k', face: 'W', specs: 'Y' }

function tapeSegments(text) {
  const segs = []
  for (const l of String(text).split('\n')) {
    segs.push({ text: l.replace(/\s+/g, ' ') + ' ', fg: /= -\d/.test(l) ? 'R' : 'b' })
    segs.push({ text: '▪ ', fg: 'y' })
  }
  return segs
}

export function makeTracy() {
  const fig = toonTracy()
  makeTypeFigure(fig, { height: 1.3, kind: 'tracy' })
  const { torso, head, hands } = fig.parts
  dressLegs(fig, { w: 0.08, color: INK.legs, shoe: INK.shoe })
  // the body: a serif I, an I-beam; in profile the beam's web
  fig.turn(
    torso,
    {
      front: [slug('I', { w: 0.36, h: 0.72, d: 0.3, color: INK.body, res: 2, at: [0, -0.15, 0], anchor: [0, -1] }), slug('▀', { w: 0.2, h: 0.05, d: 0.32, color: 'b', at: [0, 0.54, 0] })],
      side: [slug('I', { w: 0.3, h: 0.72, d: 0.24, color: INK.body, res: 2, at: [0, -0.15, 0], rot: [0, R90, 0], anchor: [0, -1] }), slug('▀', { w: 0.2, h: 0.05, d: 0.32, color: 'b', at: [0, 0.54, 0], rot: [0, R90, 0] })],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.12, color: INK.arm, hand: INK.hand, handW: 0.13 })
  const hc = headCard({ W: 0.6, H: 0.58, D: 0.34, Ws: 0.52, Ds: 0.32, y: 0, ring: INK.ring, ink: INK.face, sep: 0.08 })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  const face = fig.face(hc.face)
  // the spectacles: a yellow ring round each eye and a ─ bridge; one lens in profile
  const F = face.spec.front
  const S = face.spec.side
  const lens = (at, rot) => slug('◯', { w: 0.12, h: 0.13, d: 0.025, color: INK.specs, at, rot })
  fig.turn(
    head,
    {
      front: [lens([F.sep, F.eyeY, F.z + 0.01]), lens([-F.sep, F.eyeY, F.z + 0.01]), slug('─', { w: 0.05, h: 0.1, d: 0.02, color: INK.specs, crop: false, at: [0, F.eyeY, F.z + 0.01] })],
      side: [lens([S.x + 0.01, S.eyeY, S.eyeZ], [0, R90, 0]), lens([-S.x - 0.01, S.eyeY, S.eyeZ], [0, -R90, 0])],
    },
    { flat: true, name: 'specs', measure: false },
  )
  // pencils: the toon's two groups (ear, hand) — the toon swaps them
  const pencil = () => [slug('/', { w: 0.05, h: 0.17, d: 0.03, color: 'Y', rot: [0, 0, -0.3] }), slug('▲', { w: 0.03, h: 0.04, d: 0.03, color: 'k', at: [0.02, 0.1, 0] })]
  for (const g of [...head.children, ...hands.r.children]) if (g.isGroup && g.children.length === 4 && g.children[0].geometry?.type === 'CylinderGeometry') fig.prop(g, pencil())
  // the steno pad: a cream █ with ≡ lines and a yellow ▀ clip
  const pad = hands.l.children.find((c) => c.isGroup && c.children.length >= 4)
  if (pad) fig.prop(pad, [slug('█', { w: 0.17, h: 0.24, d: 0.03, color: 'W' }), slug('≡', { w: 0.12, h: 0.14, d: 0.02, color: 'b', at: [0, -0.02, 0.02] }), slug('▀', { w: 0.08, h: 0.04, d: 0.04, color: 'Y', at: [0, 0.13, 0] })])
  // the badge: a red # on the toon's (root-only) badge group
  const badge = torso.children.find((c) => c.isGroup && c.userData.noMeasure && Math.abs(c.position.x + 0.075) < 1e-3)
  if (badge) fig.prop(badge, [slug('#', { w: 0.08, h: 0.11, d: 0.03, color: 'R', at: [0, 0, 0.01] })])

  // the tape: our console strip on the toon tape's live geometry (1 U per 1.6 m)
  const tr = fig.root.children.find((c) => c.isMesh && c.geometry.attributes.position?.count === 72 && c.geometry.attributes.uv)
  let tapeMat = null
  let tapeCur = null
  const tapeTex = (text) => {
    const t = stripTexture(tapeSegments(text), { bg: 'W', key: `tracy-tape|${text}` }).clone()
    t.needsUpdate = true
    t.repeat.set(40 / t.userData.cols, 1) // a 0.08 m tape: cells 0.04 wide, 40 to the 1.6 m
    return t
  }
  if (tr) {
    tapeMat = fig.mood.tex(tapeTex(TAPE_DEFAULT), { side: THREE.DoubleSide })
    tapeCur = TAPE_DEFAULT
    const tape = new THREE.Mesh(tr.geometry, tapeMat)
    Object.assign(tape.userData, { ascii: true, noBake: true, noMeasure: true })
    tape.frustumCulled = false
    tr.add(tape)
    fig.glyphs.push(tape)
  }
  // the trace line: ─ cells along the toon's (switched-off) line
  const ln = fig.root.children.find((c) => c.isMesh && c.geometry.type === 'CylinderGeometry')
  const N = 240
  const dash = new THREE.InstancedMesh(slug('─', { w: 0.05, h: 0.1, d: 0.02, color: 'b', crop: false }), fig.mood.flat, N)
  Object.assign(dash.userData, { ascii: true, noBake: true, noMeasure: true })
  dash.frustumCulled = false
  dash.count = 0
  fig.root.add(dash)
  fig.glyphs.push(dash)
  // the clip at the far end: a yellow ■, inside the toon's clip
  const far = fig.root.children.find((c) => c.isMesh && c.geometry.parameters?.width === 0.06)
  if (far) fig.prop(far, [slug('■', { w: 0.09, h: 0.09, d: 0.06, color: 'Y' })])
  const M = new THREE.Matrix4()
  const Q = new THREE.Quaternion()
  const Q2 = new THREE.Quaternion()
  const D = new THREE.Vector3()
  const P = new THREE.Vector3()
  const X = new THREE.Vector3(1, 0, 0)
  const ONE = new THREE.Vector3(1, 1, 1)
  addOnSet(fig, (o) => {
    const text = o.tapeText || TAPE_DEFAULT
    if (tapeMat && text !== tapeCur) {
      tapeCur = text
      tapeMat.map = tapeTex(text)
      tapeMat.needsUpdate = true
    }
    if (ln && ln.visible) {
      const len = ln.scale.y
      D.set(0, 1, 0).applyQuaternion(ln.quaternion)
      Q.setFromUnitVectors(X, D)
      // keep the cells' faces up-ish: roll so local Y is as near world up as can be
      Q2.copy(Q)
      const n = Math.min(N, Math.floor(len / 0.065))
      for (let i = 0; i < n; i++) {
        P.copy(ln.position).addScaledVector(D, ((i + 0.5) / n) * len)
        M.compose(P, Q2, ONE)
        dash.setMatrixAt(i, M)
      }
      dash.count = n
      dash.instanceMatrix.needsUpdate = true
      dash.visible = n > 0
    } else dash.visible = false
  })
  return fig
}
