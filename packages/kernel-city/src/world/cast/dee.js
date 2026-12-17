// Dee Shell and her forked children (mini-Dees), from the shell look
// (looks/shell.js) recoloured to DESIGN's Dee: navy trench, cream head, navy
// fedora with a mustard band and a cream '$' plate. Dee keeps '$' always —
// only her sudo children wear '#'.
//
// Dee extra set() fields (from shell.js): cursor (bool, the blinking mustard
//   block by her shoulder), notebook (0..1), slip (0..1, a paper slip in the
//   right hand). Any `root` passed to Dee is ignored.
// mini-Dee: fig.exec(name|null) swaps the fedora for a mustard program cap
//   with the name stencilled on it; set({ root: bool }) pins a pink '#' badge
//   on its chest (and the fedora plate reads '#').
import * as THREE from 'three'
import { makeShell } from '../looks/shell.js'
import { bakeTree, PAL, inkNavy, barMouth, wrap, part, rbox, toon, label, badgeDisc, addOnSet, poseOf } from './common.js'

const DEE_LOOK = {
  id: 'dee',
  skin: PAL.paper,
  body: PAL.navy,
  coatDark: '#2E3B5C',
  legs: PAL.navy,
  shoes: '#141B2E',
  hands: PAL.paper,
  hat: PAL.navy,
  band: PAL.mustard,
  brass: PAL.paper,
  belt: PAL.navyLight,
  cursor: PAL.mustard,
  rootCursor: PAL.pink,
  eyes: PAL.navy,
  pid: '2048',
  head: { r: 0.38, squash: [1, 0.93, 0.95] },
  // a trench with a flared cone skirt to the knees
  coatProfile: [[0.0, -0.37], [0.35, -0.37], [0.31, -0.16], [0.255, 0.03], [0.245, 0.12], [0.27, 0.3], [0.255, 0.42], [0.18, 0.5], [0.09, 0.55], [0.0, 0.56]],
}

function hatParts(fig) {
  let hat = null
  fig.parts.head.traverse((o) => {
    if (o.userData.glyph) hat = o
  })
  // the shell's square specs belong to the old prototype; Tracy owns specs now
  for (const c of fig.parts.head.children) {
    let torus = false
    c.traverse((o) => (torus ||= o.geometry?.type === 'TorusGeometry'))
    if (c.isGroup && torus && c !== hat?.parent) c.visible = false
  }
  return { hat, pivot: hat.parent }
}

export function makeDee() {
  const fig = makeShell({ look: DEE_LOOK, seed: 3 })
  fig.id = 'dee'
  const { pivot } = hatParts(fig)
  // tipping the hat: it lifts off her head and tilts toward whoever she greets
  const rest = pivot.rotation.clone()
  const restY = pivot.position.y
  addOnSet(fig, (o) => {
    const w = poseOf(o).tiphat || 0
    pivot.rotation.set(rest.x + w * 0.3, rest.y, rest.z - w * 0.2)
    pivot.position.y = restY + w * 0.07
  })
  // the waiting cursor: a 0.12 m mustard block
  const cursor = fig.rig.children.find((c) => c.isMesh && c.geometry.type === 'BoxGeometry')
  if (cursor) {
    cursor.scale.set(1.9, 1.15, 1)
    cursor.userData.noMeasure = true
    cursor.userData.dynamic = true
  }
  inkNavy(fig.root, { '#7b2f2a': PAL.navyLight, '#2c3a63': '#2E3B5C' })
  barMouth(fig)
  wrap(fig, { height: 1.9, kind: 'dee' })
  const set = fig.set
  fig.set = (o = {}) => set({ ...o, root: false })
  return fig
}

// the program cap a mini-Dee wears after exec: a mustard conductor's cap
// with the name stencilled on a cream plate
function progCap(name) {
  const g = new THREE.Group()
  const crown = part(new THREE.CylinderGeometry(0.27, 0.25, 0.2, 24), PAL.mustard)
  crown.position.y = 0.09
  const top = part(new THREE.CylinderGeometry(0.29, 0.27, 0.035, 24), PAL.mustard, { ol: 0.008 })
  top.position.y = 0.2
  const band = part(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 24, 1, true), PAL.navy, { ol: 0 })
  band.position.y = 0.015
  const peak = part(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 20, 1, false, -Math.PI / 2, Math.PI), PAL.navy, { ol: 0.006 })
  peak.position.set(0, 0.0, 0.12)
  peak.rotation.x = 0.18
  const plate = label(name, 0.4, 0.13, { cw: 320, ch: 104, font: '800 84px "Courier New", ui-monospace, monospace' })
  plate.position.set(0, 0.105, 0.272)
  plate.rotation.x = -0.05
  g.add(crown, top, band, peak, plate)
  g.scale.setScalar(1.3)
  inkNavy(g)
  bakeTree(g)
  g.traverse((o) => (o.castShadow = false))
  return g
}

export function makeMini(seed = 0) {
  const fig = makeShell({ look: { ...DEE_LOOK, id: 'mini', torso: 'capsule', pid: '' }, seed: 11 + seed })
  fig.id = 'mini'
  const { hat, pivot } = hatParts(fig)
  const cursor = fig.rig.children.find((c) => c.isMesh && c.geometry.type === 'BoxGeometry')
  if (cursor) cursor.userData.noMeasure = true
    cursor.userData.dynamic = true
  // the sudo badge
  const sharp = badgeDisc('#', 0.085)
  sharp.position.set(0.11, 0.38, 0.235)
  sharp.rotation.set(-0.1, 0.42, 0)
  sharp.userData.noMeasure = true
  fig.parts.torso.add(sharp)
  inkNavy(fig.root, { '#7b2f2a': PAL.navyLight, '#2c3a63': '#2E3B5C' })
  barMouth(fig)
  const caps = new Map()
  let cur = null
  let capObj = null
  fig.exec = (name) => {
    name = name || null
    if (name === cur) return
    cur = name
    if (capObj) pivot.remove(capObj)
    capObj = null
    hat.visible = !name
    if (name) {
      if (!caps.has(name)) caps.set(name, progCap(name))
      capObj = caps.get(name)
      capObj.position.y = -0.04
      pivot.add(capObj)
    }
  }
  fig.program = () => cur
  addOnSet(fig, (o) => {
    sharp.visible = !!o.root
  })
  wrap(fig, { height: 0.9, kind: 'mini' })
  return fig
}
