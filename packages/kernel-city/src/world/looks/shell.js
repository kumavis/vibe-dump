// The detective: an interactive shell process (bash). A trench coat with the
// collar up, a fedora whose badge is her prompt — "$", or "#" while she is
// root through sudo — square specs with a cursor blinking in one lens, and the
// .bash_history notebook. A text cursor floats at her shoulder when she waits
// for input.
//
// Her signature move is fork + exec: every external command is a small copy
// of her (fork) that swaps its hat for the program's cap (exec), runs the
// errand, brings back a printed slip, and is reaped. makeShell({ child: true })
// builds that copy; fig.exec('ps') swaps its hat.
//
// Extra set() fields: { root: bool, cursor: bool, notebook: 0..1 (overrides
// the pose), slip: 0..1 (a paper slip in the right hand) }
import * as THREE from 'three'
import { makeFigure, part, rbox, toon, textTexture, decal, INK } from '../rig.js'

export const SHELL_LOOK = {
  id: 'shell',
  skin: '#f3e9d2',
  body: '#d9a441', // coat
  coatDark: '#a9762b',
  legs: '#2b3550',
  shoes: '#2a211b',
  hands: '#f3e9d2',
  hat: '#3b4c7e',
  band: '#d9a441',
  brass: '#f0c96a',
  belt: '#5a3d22',
  cursor: '#a6f5b0',
  rootCursor: '#ff8f7a',
  pid: '1144',
  head: { r: 0.36, squash: [1, 0.93, 0.95] },
  seed: 1,
}

const badgeTex = {}
function badge(ch) {
  return (badgeTex[ch] ||= textTexture(ch, { w: 128, h: 128, fg: '#1b1714', bg: null, font: '900 104px ui-monospace, Menlo, monospace' }))
}

function fedora(L) {
  const g = new THREE.Group()
  const crown = part(
    new THREE.LatheGeometry(
      [[0.272, 0.0], [0.265, 0.05], [0.25, 0.15], [0.215, 0.2], [0.16, 0.215], [0, 0.215]].map(([r, y]) => new THREE.Vector2(r, y)),
      28,
    ),
    L.hat,
  )
  // a pinch along the top, the fedora crease
  const crease = part(rbox(0.05, 0.03, 0.3, 0.012), INK, { ol: 0 })
  crease.position.set(0, 0.212, -0.02)
  crease.material = toon('#2c3a63')
  const brim = part(
    new THREE.LatheGeometry(
      [[0.24, 0.012], [0.4, 0.004], [0.445, 0.035], [0.44, 0.046], [0.4, 0.022], [0.24, 0.03]].map(([r, y]) => new THREE.Vector2(r, y)),
      32,
    ),
    L.hat,
  )
  const band = part(new THREE.CylinderGeometry(0.268, 0.272, 0.055, 28, 1, true), L.band, { ol: 0.006 })
  band.position.y = 0.07
  const plate = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), toon(L.brass))
  plate.position.set(0, 0.07, 0.272)
  plate.rotation.x = -0.08
  const glyph = decal(badge('$'), 0.085, 0.085)
  glyph.position.set(0, 0.07, 0.276)
  glyph.rotation.x = -0.08
  g.add(crown, crease, brim, band, plate, glyph)
  g.userData.glyph = glyph
  return g
}

function cap(L, name) {
  const g = new THREE.Group()
  const top = part(new THREE.SphereGeometry(0.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), L.band)
  top.scale.set(1.05, 0.55, 1.05)
  const peak = part(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 24, 1, false, -Math.PI / 2, Math.PI), L.band)
  peak.position.set(0, 0.01, 0.17)
  peak.scale.set(1.05, 1, 1)
  const label = decal(textTexture(name, { w: 256, h: 96, fg: INK, bg: '#f7f0df', font: '800 64px ui-monospace, Menlo, monospace' }), 0.22, 0.075, { transparent: false })
  label.position.set(0, 0.075, 0.262)
  label.rotation.x = -0.32
  g.add(top, peak, label)
  return g
}

export function makeShell(opts = {}) {
  const L = { ...SHELL_LOOK, ...opts.look, seed: opts.seed ?? SHELL_LOOK.seed }
  const fig = makeFigure(L)
  const { torso, head, hands, neck } = fig.parts

  // ---- coat dressing
  const collar = part(new THREE.TorusGeometry(0.15, 0.05, 8, 22, Math.PI * 1.45), L.coatDark)
  collar.rotation.set(Math.PI / 2, 0, Math.PI / 2 + Math.PI * 0.275)
  collar.position.y = 0.5
  collar.scale.set(1, 1, 1.5)
  const belt = part(new THREE.TorusGeometry(0.248, 0.024, 8, 32), L.belt, { ol: 0.006 })
  belt.rotation.x = Math.PI / 2
  belt.position.y = 0.05
  const buckle = part(rbox(0.08, 0.06, 0.02, 0.008), L.brass, { ol: 0.005 })
  buckle.position.set(0, 0.05, 0.27)
  const split = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.36, 0.01), new THREE.MeshBasicMaterial({ color: INK }))
  split.position.set(0, -0.15, 0.272)
  split.rotation.x = -0.17
  torso.add(collar, belt, buckle, split)
  for (const side of [1, -1]) {
    const lapel = new THREE.Shape()
    lapel.moveTo(0, 0)
    lapel.lineTo(0.11 * side, 0.21)
    lapel.lineTo(0.035 * side, 0.24)
    lapel.lineTo(0, 0.08)
    const lp = part(new THREE.ExtrudeGeometry(lapel, { depth: 0.012, bevelEnabled: false }), L.coatDark, { ol: 0.005 })
    lp.position.set(0.01 * side, 0.2, 0.262)
    lp.rotation.x = -0.05
    torso.add(lp)
    for (const y of [0.17, 0.28]) {
      const b = part(new THREE.SphereGeometry(0.018, 10, 8), L.belt, { ol: 0 })
      b.position.set(0.075 * side, y - 0.1, 0.258)
      torso.add(b)
    }
  }

  // ---- head dressing
  const hatPivot = new THREE.Group()
  hatPivot.position.set(0, 0.235, -0.005)
  hatPivot.rotation.set(-0.06, 0, 0.1)
  head.add(hatPivot)
  const hat = fedora(L)
  hatPivot.add(hat)
  let progCap = null

  // square specs, a cursor blinking in the left lens
  const ink = new THREE.MeshBasicMaterial({ color: INK })
  const specs = new THREE.Group()
  const lensMat = new THREE.MeshBasicMaterial({ color: '#d8ecff', transparent: true, opacity: 0.22, depthWrite: false })
  const lensCursor = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.032), new THREE.MeshBasicMaterial({ color: L.cursor, toneMapped: false }))
  for (const side of [1, -1]) {
    const { p, q } = fig.surf(0.31 * side, 0.1, 0.94, 0.035)
    const g = new THREE.Group()
    g.position.copy(p)
    g.quaternion.copy(q)
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.011, 4, 4), ink)
    frame.rotation.z = Math.PI / 4
    frame.scale.set(1.08, 0.92, 1)
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.1), lensMat)
    g.add(frame, lens)
    if (side > 0) {
      lensCursor.position.set(0.028, -0.02, 0.002)
      g.add(lensCursor)
    }
    specs.add(g)
    // arm back toward the ear
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.26, 6), ink)
    arm.rotation.x = Math.PI / 2
    arm.position.set(p.x * 1.08 + 0.05 * side, p.y + 0.01, p.z - 0.15)
    arm.rotation.y = -0.25 * side
    specs.add(arm)
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), ink)
  const bp = fig.surf(0, 0.12, 1, 0.05).p
  bridge.position.copy(bp)
  bridge.rotation.z = Math.PI / 2
  specs.add(bridge)
  head.add(specs)

  // PID stencilled on the back of the head
  const pid = decal(textTexture(L.pid, { w: 256, h: 96, fg: '#8b7f68', font: '800 72px ui-monospace, Menlo, monospace' }), 0.22, 0.08)
  const back = fig.surf(0, 0.0, -1, 0.004)
  pid.position.copy(back.p)
  pid.quaternion.copy(back.q)
  head.add(pid)

  // ---- props
  const notebook = new THREE.Group()
  const cover = part(rbox(0.16, 0.21, 0.03, 0.01), '#7b2f2a', { ol: 0.006 })
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.195, 0.032), toon('#f6efe0'))
  pages.position.x = 0.004
  const title = decal(textTexture('.bash_history', { w: 256, h: 64, fg: '#f0c96a', font: '700 34px ui-monospace, Menlo, monospace' }), 0.14, 0.035)
  title.position.set(0, 0.05, 0.017)
  notebook.add(pages, cover, title)
  notebook.position.set(-0.03, -0.06, 0.06)
  notebook.rotation.set(-1.1, 0.15, 0.25)
  hands.l.add(notebook)

  const slip = new THREE.Group()
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), new THREE.MeshBasicMaterial({ color: '#fbf6ea', side: THREE.DoubleSide }))
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), new THREE.MeshBasicMaterial({ map: slipLines(), transparent: true, side: THREE.DoubleSide }))
  lines.position.z = 0.001
  slip.add(paper, lines)
  slip.position.set(0, -0.1, 0.05)
  slip.rotation.x = -0.4
  hands.r.add(slip)

  // the waiting-for-input cursor, beside her head
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: L.cursor, toneMapped: false }))
  cursor.position.set(0.44, 1.5, 0.1)
  fig.rig.add(cursor)

  let isRoot = null
  fig.exec = (name) => {
    if (progCap) {
      hatPivot.remove(progCap)
      progCap = null
    }
    hat.visible = !name
    if (name) {
      progCap = cap(L, name)
      progCap.position.y = -0.03
      hatPivot.add(progCap)
    }
  }

  fig.onSet = (o, t) => {
    const root = !!o.root
    if (root !== isRoot) {
      isRoot = root
      hat.userData.glyph.material.map = badge(root ? '#' : '$')
      hat.userData.glyph.material.needsUpdate = true
      cursor.material.color.set(root ? L.rootCursor : L.cursor)
      lensCursor.material.color.set(root ? L.rootCursor : L.cursor)
    }
    const on = Math.floor((t + 0.25) * 2) % 2 === 0 // 1 Hz blink
    cursor.visible = !!o.cursor && on
    cursor.position.y = 1.5 + Math.sin(t * 1.7) * 0.02
    lensCursor.visible = on
    const pose = typeof o.pose === 'string' ? { [o.pose]: 1 } : o.pose || {}
    const nb = o.notebook ?? pose.notebook ?? 0
    notebook.visible = nb > 0.35
    slip.visible = (o.slip ?? 0) > 0.5
  }
  fig.set({ t: 0 })
  return fig
}

let _slip
function slipLines() {
  if (_slip) return _slip
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#3a342c'
  for (let i = 0; i < 9; i++) g.fillRect(4, 8 + i * 13, 30 + ((i * 37) % 55), 4)
  _slip = new THREE.CanvasTexture(c)
  return _slip
}
