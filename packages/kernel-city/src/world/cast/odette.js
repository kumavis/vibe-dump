// Odette, the text editor: slim, navy-light, a tall mustard quill rising from
// her crown and an armful of cream pages. On the failed save her pages
// scatter and get stamped pink '-28'; on the good save they settle with a
// mustard '8192'.
//
// Extra set() fields:
//   pages: bool          the armful (default true); pose 'carry' cradles it
//   scatter: 0..1        the pages fly out of her arms and land around her
//                        (0 held .. 1 all on the floor); deterministic arcs
//   stamp: null | '-28' | '8192' | string   a rubber stamp on every page
//   quill: 0..1          the quill's droop (0 upright .. 1 bent over, for dismay)
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, regeo, moveArms, addOnSet, hash, cachedText, poseOf } from './common.js'

const NPAGES = 7

function stampTex(text) {
  return cachedText(`stamp|${text}`, () => {
    const ink = text.trim().startsWith('-') ? PAL.pink : PAL.mustard
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 160
    const g = c.getContext('2d')
    g.translate(128, 80)
    g.rotate(-0.18)
    g.strokeStyle = ink
    g.lineWidth = 10
    g.strokeRect(-104, -52, 208, 104)
    g.fillStyle = ink
    g.font = '900 76px "Courier New", ui-monospace, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = 76
    while (g.measureText(text).width > 190 && size > 20) {
      size -= 4
      g.font = `900 ${size}px "Courier New", ui-monospace, monospace`
    }
    g.fillText(text, 0, 4)
    // a worn rubber stamp: knock out a few specks
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 60; i++) g.fillRect(-120 + ((i * 97) % 240), -60 + ((i * 53) % 120), 3, 3)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}
let _lines
function pageLines() {
  if (_lines) return _lines
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 176
  const g = c.getContext('2d')
  g.fillStyle = PAL.navyLight
  for (let i = 0; i < 12; i++) g.fillRect(12, 14 + i * 13, 70 + ((i * 37) % 34), 3)
  _lines = new THREE.CanvasTexture(c)
  _lines.colorSpace = THREE.SRGBColorSpace
  return _lines
}

export function makeOdette() {
  const fig = makeFigure({
    id: 'odette',
    skin: PAL.paper,
    body: PAL.navyLight,
    sleeves: PAL.navyLight,
    legs: PAL.navy,
    shoes: PAL.navy,
    hands: PAL.paper,
    eyes: PAL.navy,
    torso: 'capsule',
    head: { r: 0.34, squash: [0.96, 1.0, 0.95] },
    seed: 9,
  })
  const { torso, head, neck } = fig.parts
  const body = torso.children.find((c) => c.isMesh)
  regeo(body, new THREE.CapsuleGeometry(0.19, 0.42, 6, 16))
  body.position.y = 0.24
  moveArms(fig, 0.2, 0.47, 0.92)
  neck.position.y = 0.6
  // a cream collar and a row of navy buttons
  const collar = part(new THREE.TorusGeometry(0.1, 0.03, 6, 16), PAL.paper, { ol: 0.004 })
  collar.rotation.x = Math.PI / 2
  collar.position.y = 0.6
  torso.add(collar)
  for (const y of [0.45, 0.33, 0.21]) {
    const b = part(new THREE.SphereGeometry(0.018, 8, 6), PAL.navy, { ol: 0 })
    b.position.set(0, y, 0.19)
    torso.add(b)
  }
  // a hair bun up on the crown (navy-light: low on the back of the head, in
  // navy, it read as a single eye from behind)
  const bun = part(new THREE.SphereGeometry(0.12, 14, 10), PAL.navyLight)
  bun.position.copy(fig.surf(0, 0.75, -0.7, -0.02).p)
  head.add(bun)

  // the quill: a tall mustard feather rising from her crown
  const qp = new THREE.Group()
  qp.position.copy(fig.surf(0.25, 1, -0.15, -0.02).p)
  qp.rotation.set(-0.3, 0, -0.22)
  qp.userData.noMeasure = true
  head.add(qp)
  const qBend = new THREE.Group()
  qp.add(qBend)
  const vane = new THREE.Shape()
  vane.moveTo(0, 0)
  vane.quadraticCurveTo(0.1, 0.18, 0.075, 0.42)
  vane.quadraticCurveTo(0.045, 0.56, 0.0, 0.64)
  vane.quadraticCurveTo(-0.055, 0.5, -0.06, 0.32)
  vane.quadraticCurveTo(-0.055, 0.12, 0, 0)
  const feather = part(new THREE.ExtrudeGeometry(vane, { depth: 0.012, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.006), PAL.mustard, { ol: 0.006 })
  feather.position.y = 0.05
  const rachis = part(new THREE.CylinderGeometry(0.008, 0.012, 0.72, 6).translate(0, 0.36, 0), PAL.navy, { ol: 0 })
  rachis.position.z = 0.002
  // three notches cut into the vane
  for (const [y, s] of [[0.3, 1], [0.44, -1], [0.22, -1]]) {
    const n = part(new THREE.BoxGeometry(0.06, 0.012, 0.016), PAL.navy, { ol: 0 })
    n.position.set(0.04 * s, y + 0.05, 0)
    n.rotation.z = 0.5 * s
    qBend.add(n)
  }
  qBend.add(feather, rachis)

  // the pages: children of the rig; held against her chest, or scattered
  const pages = []
  const lines = pageLines()
  const pageGeo = rbox(0.21, 0.006, 0.28, 0.002)
  const stampMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
  for (let i = 0; i < NPAGES; i++) {
    const g = new THREE.Group()
    const p = part(pageGeo, i % 3 === 1 ? PAL.white : PAL.paper, { ol: 0.003 })
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24), new THREE.MeshBasicMaterial({ map: lines, transparent: true, depthWrite: false }))
    ln.rotation.x = -Math.PI / 2
    ln.position.y = 0.0045
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), stampMat)
    st.rotation.set(-Math.PI / 2, 0, (hash(i * 3.1) - 0.5) * 0.6)
    st.position.set((hash(i) - 0.5) * 0.04, 0.0055, 0.04 + (hash(i * 2) - 0.5) * 0.06)
    g.add(p, ln, st)
    st.userData.dynamic = true
    g.userData = { stamp: st, noMeasure: true }
    fig.rig.add(g)
    pages.push(g)
  }
  // where the stack sits: in front of her chest, in torso space
  // in her arms (pose 'carry') ...
  const stack = new THREE.Object3D()
  stack.position.set(0, 0.2, 0.34)
  stack.rotation.set(0.45, 0, 0)
  torso.add(stack)
  // ... or tucked upright under her left arm
  const tuck = new THREE.Object3D()
  tuck.position.set(0.27, 0.2, 0.06)
  tuck.rotation.set(0.1, 0.0, Math.PI / 2 - 0.12)
  torso.add(tuck)
  const M2 = new THREE.Matrix4()
  const V2 = new THREE.Vector3()
  const Q2 = new THREE.Quaternion()

  const M = new THREE.Matrix4()
  const S = new THREE.Vector3()
  const Q = new THREE.Quaternion()
  const Qe = new THREE.Quaternion()
  const E = new THREE.Euler()
  const V = new THREE.Vector3()
  const inv = new THREE.Matrix4()
  let stampCur = null
  addOnSet(fig, (o, t) => {
    const show = o.pages ?? true
    const sc = THREE.MathUtils.clamp(o.scatter ?? 0, 0, 1)
    const stamp = o.stamp || null
    if (stamp !== stampCur) {
      stampCur = stamp
      if (stamp) {
        stampMat.map = stampTex(stamp)
        stampMat.needsUpdate = true
      }
    }
    qBend.rotation.x = (o.quill ?? 0) * 1.1
    qBend.rotation.z = Math.sin(t * 1.3 + 0.4) * 0.04
    if (!show) {
      for (const g of pages) g.visible = false
      return
    }
    // stack transform in rig space
    fig.rig.updateMatrixWorld(true)
    inv.copy(fig.rig.matrixWorld).invert()
    const carry = THREE.MathUtils.clamp((poseOf(o).carry || 0) * 1.4 - 0.2, 0, 1)
    M.multiplyMatrices(inv, stack.matrixWorld)
    M2.multiplyMatrices(inv, tuck.matrixWorld)
    M.decompose(V, Q, S)
    M2.decompose(V2, Q2, S)
    V.lerp(V2, 1 - carry)
    Q.slerp(Q2, 1 - carry)
    M.compose(V, Q, S.set(1, 1, 1))
    for (let i = 0; i < NPAGES; i++) {
      const g = pages[i]
      g.visible = true
      g.userData.stamp.visible = !!stamp
      // held
      const hx = (hash(i * 5.1) - 0.5) * 0.025
      const hz = (hash(i * 6.7) - 0.5) * 0.02
      V.set(hx, i * 0.008, hz).applyMatrix4(M)
      // each page leaves at its own moment and flies its own arc
      const d0 = (i / NPAGES) * 0.35
      const e = THREE.MathUtils.clamp((sc - d0) / 0.65, 0, 1)
      if (e <= 0) {
        g.position.copy(V)
        g.quaternion.copy(Q)
        Qe.setFromEuler(E.set(0, (hash(i * 9.1) - 0.5) * 0.15, 0))
        g.quaternion.multiply(Qe)
        continue
      }
      const ang = (hash(i * 2.3) - 0.5) * 2.6 + (i % 2 ? 0.4 : -0.4)
      const dist = 0.5 + hash(i * 4.4) * 0.9
      const gx = Math.sin(ang) * dist
      const gz = 0.25 + Math.cos(ang) * dist
      const k = e * e * (3 - 2 * e)
      g.position.set(
        V.x + (gx - V.x) * k,
        V.y + (0.004 + i * 0.002 - V.y) * k + Math.sin(e * Math.PI) * (0.45 + hash(i) * 0.4),
        V.z + (gz - V.z) * k,
      )
      // tumble while flying, then lie flat
      const fl = Math.sin(e * Math.PI) * (1 - k * 0.3)
      E.set(fl * Math.sin(e * 9 + i) * 1.2, (hash(i * 8.8) - 0.5) * 3 * k, fl * Math.cos(e * 7 + i * 2) * 0.9)
      Qe.setFromEuler(E)
      g.quaternion.copy(Q).slerp(Qe, k < 1 ? Math.min(1, e * 1.6) : 1)
      if (e >= 1) g.quaternion.setFromEuler(E.set(0, (hash(i * 8.8) - 0.5) * 3, 0))
    }
  })
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.6, kind: 'odette' })
  return fig
}
