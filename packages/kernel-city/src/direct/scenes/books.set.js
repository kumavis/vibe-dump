// books helper: Dee's office lit for the clockwork city. The city builds the
// room (heights.js terminalRow) with a banker's lamp and two lamp-map pools,
// but no light reaches the cast and the east (corkboard) end goes to black
// under the 09:35 "London particular". This adds the room's own gas, as
// scene-local practicals (ctx.prop: shown only on frames that call it, so
// nothing leaks into another scene):
//   - a brass gas pendant over the desk, its frosted globe a warm key for
//     the room (and something to hang in the top of the wides);
//   - a brass picture lamp over the corkboard, so the cork, the cards and the
//     slate read as the evidence wall;
//   - a soft fill off the desk lamp, on Dee at her desk;
//   - a brass gas bracket and an enamel plate on the bare wall by the door.
// The lights are called on every frame of the scene (cutaways included), so
// the scene's light count never changes mid-scene; their reach is a few
// metres, so the cutaways far away never see them. Intensities are a pure
// function of t.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
// the clockwork palette (city/kit.js C), copied so the scene needs nothing from the city's internals
const BRASS = '#E0AA52'
const GAS = new THREE.Color(4.2, 2.6, 1.1) // a gas mantle: blooms
const GAS_LIGHT = '#FFC48A' // a gas mantle's light, a touch paler than the city's practicals so the cast's faces keep their own colour

// the room: x 71.75..80.25, z -96.75..-90.25, floor 40, ceiling 43.8
export const DESK_FILL = V(76.7, 41.5, -91.6) // over the desk, in front of Dee
export const PENDANT = V(76.0, 42.92, -92.55) // the globe's centre, over the desk's front edge
export const BOARD_LAMP = V(79.95, 42.68, -93.9) // the picture lamp's tube, over the cork

// brass without the city's env map: mostly metal, a little diffuse so it never goes black
const brass = (o = {}) => new THREE.MeshStandardMaterial({ color: BRASS, metalness: 0.75, roughness: 0.34, ...o })
const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false })
// one mesh per material: each part is a geometry placed by [position, rotation]
export function merged(parts, mat) {
  const o = new THREE.Object3D()
  const geos = parts.map(([geo, p = [0, 0, 0], r = [0, 0, 0]]) => {
    o.position.set(...p)
    o.rotation.set(...r)
    o.updateMatrix()
    const g = geo.clone().applyMatrix4(o.matrix)
    g.deleteAttribute('uv')
    return g
  })
  return new THREE.Mesh(mergeGeometries(geos), mat)
}

function pendant() {
  const g = new THREE.Group()
  const top = 43.8 - PENDANT.y
  // ceiling rose, the gas pipe, a knuckle, the gas tap's cross-bar and balls,
  // the gallery and its ring (one brass draw), the frosted globe and its mantle
  const body = merged(
    [
      [new THREE.CylinderGeometry(0.13, 0.17, 0.05, 20), [0, top - 0.025, 0]],
      [new THREE.CylinderGeometry(0.018, 0.018, top - 0.2, 8), [0, 0.2 + (top - 0.2) / 2, 0]],
      [new THREE.SphereGeometry(0.04, 12, 8), [0, 0.42, 0]],
      [new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), [0, 0.52, 0], [0, 0, Math.PI / 2]],
      [new THREE.SphereGeometry(0.02, 8, 6), [-0.11, 0.52, 0]],
      [new THREE.SphereGeometry(0.02, 8, 6), [0.11, 0.52, 0]],
      [new THREE.CylinderGeometry(0.07, 0.11, 0.09, 20, 1, true), [0, 0.17, 0]],
      [new THREE.TorusGeometry(0.11, 0.012, 6, 24), [0, 0.125, 0], [Math.PI / 2, 0, 0]],
    ],
    brass({ side: THREE.DoubleSide }),
  )
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), glow(GAS.clone().multiplyScalar(0.32)))
  globe.scale.y = 0.9
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glow(GAS))
  mantle.position.y = 0.01
  g.add(body, globe, mantle)
  g.position.copy(PENDANT)
  return g
}

function boardLamp() {
  // a brass picture light: a wall plate, two arms out and a trough shade whose
  // underside burns, lighting down the cork
  const g = new THREE.Group()
  const shadeGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.0, 16, 1, true, Math.PI * 0.5, Math.PI * 1.15)
  const body = merged(
    [
      [new THREE.BoxGeometry(0.03, 0.1, 0.8), [80.235 - BOARD_LAMP.x, 0.1, 0]], // on the wall's inner face (x 80.25)
      [new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), [0.14, 0.05, -0.3], [0, 0, Math.PI / 2 - 0.3]],
      [new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), [0.14, 0.05, 0.3], [0, 0, Math.PI / 2 - 0.3]],
      [shadeGeo, [0, 0, 0], [Math.PI / 2, 0, 0]],
      [new THREE.CircleGeometry(0.07, 16), [0, 0, -0.5]],
      [new THREE.CircleGeometry(0.07, 16), [0, 0, 0.5]],
    ],
    brass({ side: THREE.DoubleSide, roughness: 0.3 }),
  )
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8), glow(GAS.clone().multiplyScalar(0.45)))
  tube.rotation.x = Math.PI / 2
  tube.position.y = -0.015
  g.add(body, tube)
  g.position.copy(BOARD_LAMP)
  return g
}


// the bare strip of the west wall south of the door (z -91.18..-90.25; the
// city papers only the wall north of it): a brass gas bracket and a green
// enamel plate, so the doorway shots don't open on a blank panel
export const SCONCE = V(71.8, 42.05, -90.72)
function sconce() {
  const g = new THREE.Group()
  const body = merged(
    [
      [new THREE.BoxGeometry(0.03, 0.22, 0.12), [0.015, -0.05, 0]],
      [new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), [0.1, -0.1, 0], [0, 0, Math.PI / 2 + 0.6]],
      [new THREE.CylinderGeometry(0.045, 0.03, 0.05, 12), [0.17, -0.04, 0]],
    ],
    brass(),
  )
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), glow(GAS.clone().multiplyScalar(0.4)))
  globe.position.set(0.17, 0.05, 0)
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 200
  const x = c.getContext('2d')
  x.fillStyle = '#163A2E'
  x.fillRect(0, 0, 320, 200)
  x.strokeStyle = '#ECE2C6'
  x.lineWidth = 6
  x.strokeRect(10, 10, 300, 180)
  x.fillStyle = '#ECE2C6'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.font = '700 46px Georgia, "Times New Roman", serif'
  x.fillText('PLEASE', 160, 66)
  x.fillText('KNOCK', 160, 118)
  x.font = '600 22px Georgia, serif'
  x.fillText('pts/0 · bash', 160, 160)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.1 }))
  plate.position.set(0.006, -0.55, 0)
  plate.rotation.y = Math.PI / 2
  g.add(body, globe, plate)
  g.position.copy(SCONCE)
  return g
}

// the office practicals; k: 0..1 overall (1 = full gas)
export function officeLights(ctx, t, { k = 1, board = 1 } = {}) {
  const g = ctx.prop('books.office.lights', () => {
    const root = new THREE.Group()
    const p = pendant()
    const b = boardLamp()
    const L1 = new THREE.PointLight(GAS_LIGHT, 3.2, 7.5, 2)
    L1.position.copy(PENDANT).add(V(0, -0.12, 0))
    const L2 = new THREE.PointLight(GAS_LIGHT, 2.2, 3.6, 2)
    L2.position.copy(BOARD_LAMP).add(V(-0.3, -0.1, 0))
    // a soft fill off the desk lamp's pool, on Dee's face and the green leather
    // (high over the desk's front, clear of the in-tray and the lamp's stem)
    const L3 = new THREE.PointLight('#FFC27A', 0.3, 2.4, 2)
    L3.position.copy(DESK_FILL)
    root.add(p, b, sconce(), L1, L2, L3)
    root.userData = { L1, L2, L3, base: [L1.intensity, L2.intensity, L3.intensity] }
    return root
  })
  const { L1, L2, L3, base } = g.userData
  // a slow gas breath, a pure function of t
  const fl = 1 + 0.035 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1.2)
  L1.intensity = base[0] * k * fl
  L2.intensity = base[1] * k * board * fl
  L3.intensity = base[2] * k
  return g
}

// a lit paper material for the cork: it takes the room's light like the
// city's paper does, with a little of its own so the ink always reads
export function paperMat(map) {
  return new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22 })
}
export function inkMat(color, { transparent = false, glowK = 0.25 } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, emissive: color, emissiveIntensity: glowK, transparent })
}
