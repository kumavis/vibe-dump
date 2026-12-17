// Tracy (strace): a thin cream cylinder with a navy head, cream eyes behind
// mustard torus spectacles, a pencil behind his ear, and a steno pad from
// which a paper tape of syscall lines spools onto the ground. A taut navy
// line runs from the clip on his pad to whoever he is tracing.
//
// Extra set() fields:
//   clipTo: Vector3 | null   world point his line is clipped to
//   tape: 0..1               how much tape has spooled out (0 none .. 1 ≈ 2.4 m)
//   tapeText: string         the lines printed on the tape ('\n' separated)
//   scroll: number           tape scroll in metres (default: driven by t while he writes)
//   pad: bool                the steno pad in his left hand (default true)
//   root: bool               a pink '#' lapel badge: this Tracy was forked
//                            from a sudo child (strace on a root process)
// The pencil moves from behind his ear to his hand whenever pose.notebook > 0.35.
import * as THREE from 'three'
import { makeFigure } from '../rig.js'
import { PAL, inkNavy, barMouth, wrap, part, rbox, toon, regeo, moveArms, addOnSet, poseOf, Ribbon, ribbonMat, Line, cachedText, basic, badgeDisc } from './common.js'

export const TAPE_DEFAULT = [
  'execve("/usr/bin/rm", ["rm", "nickname.txt"]) = 0',
  'unlinkat(AT_FDCWD, "nickname.txt", 0)   = 0',
  'exit_group(0)                           = ?',
  '+++ exited with 0 +++',
].join('\n')

function tapeTex(text) {
  return cachedText(`tape|${text}`, () => {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = 64
    const g = c.getContext('2d')
    g.fillStyle = PAL.white
    g.fillRect(0, 0, 2048, 64)
    // sprocket dots along both edges, like ticker tape
    g.fillStyle = '#D8CCB4'
    for (let x = 8; x < 2048; x += 22) {
      g.fillRect(x, 4, 8, 6)
      g.fillRect(x, 54, 8, 6)
    }
    g.fillStyle = PAL.navy
    g.font = '700 30px "Courier New", ui-monospace, monospace'
    g.textBaseline = 'middle'
    let x = 12
    const lines = text.split('\n')
    let i = 0
    while (x < 2048) {
      const l = lines[i++ % lines.length]
      g.fillStyle = /= -\d/.test(l) ? PAL.pink : PAL.navy
      g.fillText(l, x, 33)
      x += g.measureText(l).width + 28
      g.fillStyle = PAL.mustard
      g.fillRect(x - 18, 26, 8, 14)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 4
    return t
  })
}

export function makeTracy() {
  const fig = makeFigure({
    id: 'tracy',
    skin: PAL.navy,
    body: PAL.paper,
    legs: PAL.navy,
    shoes: '#141B2E',
    hands: PAL.paper,
    sleeves: PAL.paper,
    eyes: PAL.paper,
    torso: 'capsule',
    head: { r: 0.3, squash: [1, 0.96, 0.97] },
    seed: 7,
  })
  const { torso, head, hands, neck } = fig.parts
  // a thin cylinder body, rounded at the shoulders
  const body = torso.children.find((c) => c.isMesh)
  regeo(
    body,
    new THREE.LatheGeometry(
      [[0, -0.14], [0.15, -0.14], [0.165, -0.11], [0.165, 0.44], [0.14, 0.52], [0.07, 0.555], [0, 0.56]].map(([r, y]) => new THREE.Vector2(r, y)),
      20,
    ),
  )
  body.position.y = 0
  moveArms(fig, 0.2, 0.42, 0.85)
  neck.position.y = 0.55
  // a navy collar ring and two buttons, so the cylinder reads as a body
  const collar = part(new THREE.TorusGeometry(0.11, 0.025, 6, 18), PAL.navy, { ol: 0 })
  collar.rotation.x = Math.PI / 2
  collar.position.y = 0.545
  torso.add(collar)
  for (const y of [0.32, 0.18]) {
    const b = part(new THREE.SphereGeometry(0.02, 8, 6), PAL.navy, { ol: 0 })
    b.position.set(0, y, 0.163)
    torso.add(b)
  }
  // the sudo badge: a pink '#' on his right breast (the pad hand is his left),
  // only when traced under root
  const sharp = badgeDisc('#', 0.062)
  sharp.position.set(-0.075, 0.42, 0.152)
  sharp.rotation.set(-0.05, -0.47, 0)
  sharp.userData.noMeasure = true
  sharp.visible = false
  torso.add(sharp)

  // mustard torus spectacles
  const specs = new THREE.Group()
  for (const side of [1, -1]) {
    const { p, q } = fig.surf(0.31 * side, 0.1, 0.94, 0.03)
    const ring = part(new THREE.TorusGeometry(0.078, 0.014, 8, 22), PAL.mustard, { ol: 0.005, shadow: false })
    ring.position.copy(p)
    ring.quaternion.copy(q)
    specs.add(ring)
    const arm = part(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), PAL.mustard, { ol: 0, shadow: false })
    arm.rotation.x = Math.PI / 2
    arm.position.set(p.x * 1.15 + 0.03 * side, p.y + 0.01, p.z - 0.14)
    arm.rotation.y = -0.2 * side
    specs.add(arm)
  }
  const bridge = part(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 6), PAL.mustard, { ol: 0, shadow: false })
  bridge.position.copy(fig.surf(0, 0.12, 1, 0.035).p)
  bridge.rotation.z = Math.PI / 2
  specs.add(bridge)
  head.add(specs)

  // the pencil: one behind the right ear, one in the hand while writing
  const pencil = () => {
    const g = new THREE.Group()
    const shaft = part(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 6), PAL.mustard, { ol: 0.004, shadow: false })
    const wood = part(new THREE.ConeGeometry(0.014, 0.035, 6), PAL.paper, { ol: 0.004, shadow: false })
    wood.position.y = 0.1
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.012, 6), basic(PAL.navy))
    lead.position.y = 0.122
    const eraser = part(new THREE.CylinderGeometry(0.015, 0.015, 0.025, 6), PAL.pink, { ol: 0.004, shadow: false })
    eraser.position.y = -0.095
    g.add(shaft, wood, lead, eraser)
    return g
  }
  const ear = pencil()
  const ep = fig.surf(-0.95, 0.2, -0.1, 0.0).p
  ear.position.copy(ep)
  ear.rotation.set(0.2, 0, 1.25)
  head.add(ear)
  const held = pencil()
  held.position.set(0, -0.04, 0.05)
  held.rotation.set(1.3, 0, 0)
  hands.r.add(held)

  // the steno pad in the left hand, a mustard clip on top
  const pad = new THREE.Group()
  const board = part(rbox(0.17, 0.24, 0.025, 0.01), PAL.paper, { ol: 0.006 })
  const spiral = part(new THREE.CylinderGeometry(0.012, 0.012, 0.17, 8), PAL.navy, { ol: 0 })
  spiral.rotation.z = Math.PI / 2
  spiral.position.set(0, 0.12, 0.004)
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.17), new THREE.MeshBasicMaterial({ map: padLines(), transparent: true }))
  lines.position.set(0, -0.01, 0.0135)
  const clip = part(rbox(0.07, 0.035, 0.035, 0.008), PAL.mustard, { ol: 0.005 })
  clip.position.set(0, 0.135, 0.0)
  pad.add(board, spiral, lines, clip)
  pad.position.set(0.0, -0.08, 0.07)
  pad.rotation.set(-1.1, 0.1, 0.15)
  hands.l.add(pad)
  const clipEnd = new THREE.Object3D()
  clipEnd.position.set(0, 0.15, 0.0)
  pad.add(clipEnd)
  const padFoot = new THREE.Object3D()
  padFoot.position.set(0, -0.12, 0.0)
  pad.add(padFoot)
  fig.points = { pad: clipEnd, clip: clipEnd }

  // the tape, spooling from the bottom of the pad to the floor
  const tapeMat = ribbonMat(tapeTex(TAPE_DEFAULT))
  let tapeCur = TAPE_DEFAULT
  const tape = new Ribbon(36, 0.08, tapeMat)
  fig.root.add(tape.mesh)
  // the line to his subject, with a little mustard clip at the far end
  const line = new Line(0.011, PAL.navy)
  fig.root.add(line.mesh)
  const farClip = part(rbox(0.06, 0.05, 0.05, 0.01), PAL.mustard, { ol: 0.005 })
  farClip.userData.noMeasure = true
  farClip.userData.dynamic = true
  fig.root.add(farClip)

  const A = new THREE.Vector3()
  const B = new THREE.Vector3()
  const pts = Array.from({ length: 36 }, () => new THREE.Vector3())
  addOnSet(fig, (o, t) => {
    const P = poseOf(o)
    const writing = (o.notebook ?? P.notebook ?? 0) > 0.35
    held.visible = writing
    ear.visible = !writing
    pad.visible = o.pad ?? true
    sharp.visible = !!o.root
    fig.root.updateMatrixWorld(true)
    // ---- tape
    const amt = THREE.MathUtils.clamp(o.tape ?? 0, 0, 1)
    if (amt > 0.001 && pad.visible) {
      const text = o.tapeText || TAPE_DEFAULT
      if (text !== tapeCur) {
        tapeCur = text
        tapeMat.map = tapeTex(text)
        tapeMat.needsUpdate = true
      }
      padFoot.getWorldPosition(A)
      fig.root.worldToLocal(A)
      const total = amt * 2.4
      const drop = Math.max(0.01, A.y - 0.012)
      // hang straight down, then run forward along the floor with a lazy S
      for (let i = 0; i < 36; i++) {
        const s = (i / 35) * total
        const p = pts[i]
        if (s <= drop) p.set(A.x, A.y - s, A.z + Math.sin((s / drop) * Math.PI) * 0.04)
        else {
          const g = s - drop
          p.set(A.x + Math.sin(g * 2.2) * 0.12 * Math.min(1, g * 2), 0.012, A.z + 0.03 + g * 0.9)
        }
      }
      const scroll = o.scroll ?? (writing ? t * 0.35 : 0)
      tape.set(pts, 1 / 1.6, -scroll / 1.6)
    } else tape.set(null)
    // ---- the clip line
    if (o.clipTo) {
      clipEnd.getWorldPosition(A)
      fig.root.worldToLocal(A)
      B.copy(o.clipTo)
      fig.root.worldToLocal(B)
      line.set(A, B)
      farClip.visible = true
      farClip.position.copy(B)
    } else {
      line.set(null)
      farClip.visible = false
    }
  })
  // cream eyes on a navy head: give them navy pupils where the glints were
  fig.parts.face.traverse((o) => {
    if (o.isMesh && o.geometry.type === 'CircleGeometry' && o.material.color?.getHex() === 0xffffff) {
      o.material = basic(PAL.navy)
      o.scale.setScalar(2.2)
      o.position.set(0.004, 0.0, 0.075)
    }
  })
  inkNavy(fig.root)
  barMouth(fig)
  wrap(fig, { height: 1.3, kind: 'tracy' })
  return fig
}

let _pl
function padLines() {
  if (_pl) return _pl
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = PAL.navy
  for (let i = 0; i < 8; i++) g.fillRect(6, 10 + i * 14, 24 + ((i * 41) % 60), 4)
  _pl = new THREE.CanvasTexture(c)
  _pl.colorSpace = THREE.SRGBColorSpace
  return _pl
}
