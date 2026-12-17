// Odette (the text editor), typeset on her own toon rig (cast/odette.js): a
// slim light-grey ¶ (pilcrow) with blue arms, a bun, a tall yellow quill (a
// shaft with ≈ barbs) rising from her crown, and an armful of cream
// console-text pages. On the failed save the pages scatter and every one gets
// a red ENOSPC / -28 stamp; on the good save a 8192.
//
// Same set() fields as cast/odette.js: pages, scatter, stamp, quill (droop).
// The pages fly the toon's own deterministic arcs: ours are one instanced
// mesh following the toon's page groups, the stamps a second.
import * as THREE from 'three'
import { makeOdette as toonOdette } from '../cast/odette.js'
import { addOnSet } from '../cast/common.js'
import { makeTypeFigure } from './skel.js'
import { slug, cellTexture } from './glyph.js'
import { headCard, dressArms, dressLegs, R90 } from './parts.js'

const INK = { body: 'w', arm: 'B', hand: 'W', legs: 'b', shoe: 'k', face: 'W', quill: 'Y', shaft: 'y', bun: 'w' }
const PAGE = ['gabbyd.log', '────────────', '03:12 wrote', '4096 bytes', 'to fd 3 ...', 'all chatty', 'still here', '~ 8192 ~']

function pageGeo() {
  const g = new THREE.BoxGeometry(0.21, 0.006, 0.28)
  const P = g.attributes.position
  const N = g.attributes.normal
  const U = g.attributes.uv
  for (let i = 0; i < P.count; i++) {
    if (N.getY(i) > 0.5) U.setXY(i, P.getX(i) / 0.21 + 0.5, -P.getZ(i) / 0.28 + 0.5)
    else U.setXY(i, 0.004, 0.004)
  }
  return g
}
function stampTex(text) {
  const err = String(text).trim().startsWith('-')
  return err ? cellTexture(['ENOSPC', String(text)], { fg: 'R', bg: 'W', pad: 1, border: 'double', borderInk: 'R' }) : cellTexture([String(text)], { fg: 'k', bg: 'Y', pad: 1, border: 'single', borderInk: 'y' })
}

export function makeOdette() {
  const fig = toonOdette()
  makeTypeFigure(fig, { height: 1.6, kind: 'odette' })
  const { torso, head } = fig.parts
  dressLegs(fig, { w: 0.08, color: INK.legs, shoe: INK.shoe })
  fig.turn(
    torso,
    {
      front: [slug('¶', { w: 0.52, h: 0.8, d: 0.3, color: INK.body, res: 2, at: [0, 0.14, 0] })],
      side: [slug('¶', { w: 0.34, h: 0.8, d: 0.3, color: INK.body, res: 2, at: [0, 0.14, 0], rot: [0, R90, 0] })],
    },
    { name: 'body' },
  )
  dressArms(fig, { w: 0.12, color: INK.arm, hand: INK.hand })
  const hc = headCard({ W: 0.64, H: 0.66, D: 0.36, Ws: 0.56, Ds: 0.34, y: 0, ink: INK.face, pid: '1203', pidInk: 'K' })
  fig.turn(head, { front: hc.front, side: hc.side }, { name: 'head' })
  fig.face(hc.face)
  // the bun, where the toon's sits
  const bun = head.children.find((c) => c.isMesh && c.geometry.parameters?.radius === 0.12)
  if (bun) fig.dress(head, [slug('●', { w: 0.2, h: 0.2, d: 0.18, color: INK.bun, at: bun.position.toArray() })])
  // the quill on the toon's bending group: a shaft with ≈ barbs
  const qp = head.children.find((c) => c.isGroup && c.userData.noMeasure)
  const qBend = qp?.children.find((c) => c.isGroup)
  if (qBend)
    fig.prop(qBend, [
      slug('/', { w: 0.1, h: 0.72, d: 0.03, color: INK.shaft, crop: true, at: [0, 0.36, 0], rot: [0, 0, -0.13] }),
      ...[0.18, 0.28, 0.38, 0.48, 0.58].map((y, i) => slug('≈', { w: 0.2 - i * 0.02, h: 0.12, d: 0.03, color: INK.quill, at: [0.01 + (y - 0.36) * 0.13, y, 0] })),
      slug('▲', { w: 0.06, h: 0.07, d: 0.025, color: INK.quill, at: [0, 0.7, 0] }),
    ])

  // the pages: one instanced mesh on the toon's 7 page groups, the stamps another
  const pages = fig.rig.children.filter((c) => c.isGroup && c.userData.stamp)
  const n = pages.length
  const pmat = fig.mood.tex(cellTexture(PAGE, { fg: 'b', bg: 'W', pad: 1, cols: 14 }))
  const pm = new THREE.InstancedMesh(pageGeo(), pmat, n)
  const smat = fig.mood.tex(stampTex('-28'), { side: THREE.DoubleSide })
  const sm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.11), smat, n)
  for (const m of [pm, sm]) {
    Object.assign(m.userData, { ascii: true, noBake: true, noMeasure: true })
    m.frustumCulled = false
    fig.rig.add(m)
    fig.glyphs.push(m)
  }
  const Z = new THREE.Matrix4().makeScale(0, 0, 0)
  const M = new THREE.Matrix4()
  let stampCur = null
  addOnSet(fig, (o) => {
    const stamp = o.stamp || null
    if (stamp && stamp !== stampCur) {
      stampCur = stamp
      smat.map = stampTex(stamp)
      smat.needsUpdate = true
    }
    let any = false
    for (let i = 0; i < n; i++) {
      const g = pages[i]
      if (!g.visible) {
        pm.setMatrixAt(i, Z)
        sm.setMatrixAt(i, Z)
        continue
      }
      any = true
      g.updateMatrix()
      pm.setMatrixAt(i, g.matrix)
      const st = g.userData.stamp
      if (st.visible && stamp) {
        st.updateMatrix()
        M.multiplyMatrices(g.matrix, st.matrix)
        sm.setMatrixAt(i, M)
      } else sm.setMatrixAt(i, Z)
    }
    pm.visible = any
    sm.visible = any && !!stamp
    pm.instanceMatrix.needsUpdate = true
    sm.instanceMatrix.needsUpdate = true
  })
  return fig
}
