// The model's landform in the clockwork city (design/CLOCKWORK.md §6): the
// Heights plateau in dark stone flags with Init Hill's ashlar tiers, the great
// retaining wall (the Cliff) and every other cut face in masonry ('cut'), the
// two Undercliff terraces (stone flags above, setts below, kernel-lit), the
// granite quay with its coping and iron bollards, and the sea: dark water with
// a moving normal map that catches the gaslight and the sky.
import * as THREE from 'three'
import { P, C, U, TEX, surfMat, mix, shade, placed, boxGeo } from './kit.js'
import { Y, Z, XW, HILL } from './layout.js'
// a flat quad as geometry (normal +y), x0..x1, z0..z1 at height y
export function quad(x0, x1, z0, z1, y) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0)
  g.rotateX(-Math.PI / 2)
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2)
  return g
}
// a vertical quad facing +z (or -z with flip), spanning x0..x1, y0..y1 at z
export function wallZ(x0, x1, y0, y1, z, flip = false) {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0)
  if (flip) g.rotateY(Math.PI)
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, z)
  return g
}
export function wallX(z0, z1, y0, y1, x, faceEast = true) {
  const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0)
  g.rotateY(faceEast ? Math.PI / 2 : -Math.PI / 2)
  g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2)
  return g
}

// The sea: dark, glossy, its normal map drifting with uTime (a pure function
// of t). userData.uSea / uFoam stay for callers that tint it (sky.update).
export function seaMaterial() {
  const n = TEX.water().clone()
  n.needsUpdate = true
  n.wrapS = n.wrapT = THREE.RepeatWrapping
  n.repeat.set(58, 14)
  const m = new THREE.MeshStandardMaterial({ color: P.seaNight, roughness: 0.16, metalness: 0.35, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35) })
  m.envMapIntensity = 0.9
  m.userData.uSea = { value: new THREE.Color(P.seaNight) }
  m.userData.uFoam = { value: new THREE.Color(C.cream) }
  m.userData.normal = n
  // the swell: offset the normal map in time (called from sky.update)
  m.userData.tick = (t) => {
    m.color.copy(m.userData.uSea.value)
    n.offset.set(t * 0.004, t * 0.007)
  }
  return m
}

export function buildGround(B, root, M) {
  // ---------------------------------------------------- Heights plateau (dark stone flags)
  B.geo('flags', quad(-XW, XW, Z.back, Z.edge, Y.heights), '#9a9384', { shadow: false })
  // cut faces of the Heights block: the great retaining wall (south), the west/east sides, the back
  B.geo('cut', wallZ(-XW, XW, Y.upper, Y.heights, Z.edge), null)
  B.geo('cut', wallX(Z.back, Z.edge, Y.base, Y.heights, XW, true), null)
  B.geo('cut', wallX(Z.back, Z.edge, Y.base, Y.heights, -XW, false), null)
  B.geo('cut', wallZ(-XW, XW, Y.base, Y.heights, Z.back, true), null)
  // the wall's coping: a Portland stone lip along the edge
  B.box('stone', 0, Y.heights - 0.35, Z.edge + 0.25, XW * 2, 0.4, 0.6, C.stoneTrim, { fold: null, shadow: false })

  // Init Hill: four ashlar tiers, 3 m each (the mound PID 1's manor stands on)
  HILL.rings.forEach(([rx, rz], i) => {
    const s = new THREE.Shape()
    s.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false, curveSegments: 40 })
    g.rotateX(-Math.PI / 2) // extrude goes +y; shape y -> -z
    g.translate(HILL.x, Y.heights + i * 3, HILL.z)
    B.geo('stone', g, i % 2 ? '#c9c0ae' : '#b9b09e')
  })

  // ---------------------------------------------------- Undercliff terraces (kernel-lit)
  B.geo('flagsK', quad(-XW, XW, Z.edge, Z.step, Y.upper), '#a39c8e', { shadow: false })
  B.geo('cobbleK', quad(-XW, XW, Z.step, Z.quay, Y.lower), '#ffffff', { shadow: false })
  B.geo('cut', wallZ(-XW, XW, Y.lower, Y.upper, Z.step), null)
  B.geo('cut', wallZ(-XW, XW, Y.quay, Y.lower, Z.quay), null)
  for (const s of [1, -1]) {
    B.geo('cut', wallX(Z.edge, Z.step, Y.base, Y.upper, s * XW, s > 0), null)
    B.geo('cut', wallX(Z.step, Z.quay, Y.base, Y.lower, s * XW, s > 0), null)
    B.geo('cut', wallX(Z.quay, Z.water, Y.base, Y.quay, s * XW, s > 0), null)
  }
  // terrace lips: stone kerbs
  B.box('stoneK', 0, Y.upper - 0.1, Z.step - 0.2, XW * 2, 0.3, 0.4, C.stoneTrim, { fold: null })
  B.box('stoneK', 0, Y.lower - 0.1, Z.quay - 0.2, XW * 2, 0.3, 0.4, C.stoneTrim, { fold: null })

  // ---------------------------------------------------- the quay (hardware: lit by the sky)
  B.geo('flags', quad(-XW, XW, Z.quay, Z.water, Y.quay), '#b4ac9c', { shadow: false })
  B.geo('cut', wallZ(-XW, XW, Y.base, Y.quay, Z.water), null)
  // granite coping on the quay edge with iron bollards
  B.box('stone', 0, Y.quay, Z.water - 0.6, XW * 2, 0.25, 1.2, C.stoneDark, { fold: null })
  for (let x = -XW + 6; x < XW; x += 12) {
    B.put('iron', new THREE.CylinderGeometry(0.22, 0.28, 0.7, 10), placedM(x, Y.quay + 0.6, Z.water - 0.7), C.iron)
    B.put('iron', new THREE.SphereGeometry(0.27, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), placedM(x, Y.quay + 0.95, Z.water - 0.7), C.iron)
  }

  // ---------------------------------------------------- the sea
  const seaM = seaMaterial()
  const sea = new THREE.Mesh(quad(-XW - 20, XW + 20, Z.water, Z.seaEnd, Y.sea), seaM)
  sea.name = 'sea'
  sea.matrixAutoUpdate = false
  sea.receiveShadow = true
  root.add(sea)
  // the sea in section, down to the base: dark water
  const sideM = new THREE.MeshBasicMaterial({ color: '#060b12' })
  const sideG = [
    wallZ(-XW - 20, XW + 20, Y.base, Y.sea, Z.seaEnd),
    wallX(Z.water, Z.seaEnd, Y.base, Y.sea, XW + 20, true),
    wallX(Z.water, Z.seaEnd, Y.base, Y.sea, -XW - 20, false),
  ]
  for (const g of sideG) {
    const m = new THREE.Mesh(g, sideM)
    m.matrixAutoUpdate = false
    root.add(m)
  }
  return { sea, seaM, sideM }
}
const placedM = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z)

export { boxGeo, placed }
