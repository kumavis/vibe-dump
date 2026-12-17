// MOTHERBOARD TOWN, the Heights: streets, lamps and Init's tab (board/heights.js).
//
// Streets are buses of raised traces on the card (the plan's street rectangles,
// world/city/heights.js), named in silkscreen, with cool packets running in
// them (life.vein, kind 1). Every plan gas lamp on the card becomes a
// through-hole LED on its two leads at the plan lamp's position (its pool of
// light on the board is life's additive halo, heights.life.js). On Init Hill
// the manor stays the plan's own and gains the TO-220's tab behind it: the
// nickel plate with its mounting hole, the landmark of every wide of the hill.
//
//   buildStreets(K, { grid }) -> { lamps: [[x, yLed, z], ...], streets }
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { G, mat, trace, hash, lin, smooth, RED } from './kit.js'
import { LIFTS, Z, XW, HILL } from '../city/layout.js'

export function buildStreets(K, { grid }) {
  const { Y, M, life } = K
  const H = Y.heights
  const LIFT1 = LIFTS.find((l) => l.n === 1).x
  const b = K.build({ shadows: false })
  const bs = K.build({ shadows: true })
  // the plan's streets ([x0, x1, z0, z1], world/city/heights.js) and their names
  const STREETS = [
    [-196, -104, -121, -114, 'LOG STREET  ·  /var/log  ·  D[0:4]'],
    [LIFT1 - 3.5, LIFT1 + 3.5, -114, Z.laneN, "GABBY'S STREET"],
    [-74, -66, -140, Z.laneN, "WRITERS' WALK"],
    [-104, -88.2, -93, -86, null],
    [-79.8, -36, -93, -86, null],
    [62, 68, -140, Z.laneN, 'TERMINAL ROW  ·  /dev/pts'],
    [44, 110, -110, -103, null],
    [-4, 4, -136, Z.laneN, 'TO INIT  ·  PID 1'],
    [-40, 44, -93, -86, null],
    [152, 158, -150, Z.laneN, 'THE ESTATES  ·  cgroups'],
    [112, 200, -119, -113, null],
  ]
  const veins = []
  const walkVeins = [] // the Writers' Walk's: drawn by heights.life.js, slowed and clotted amber by the stall
  const TH = 0.07
  for (const [x0, x1, z0, z1, label] of STREETS) {
    const walk = label === "WRITERS' WALK"
    const alongX = x1 - x0 > z1 - z0
    const width = alongX ? z1 - z0 : x1 - x0
    const n = Math.max(2, Math.floor(width / 1.3))
    for (let j = 0; j < n; j++) {
      const o = -((n - 1) * 1.3) / 2 + j * 1.3
      const pts = alongX ? [[x0, (z0 + z1) / 2 + o], [x1, (z0 + z1) / 2 + o]] : [[(x0 + x1) / 2 + o, z0], [(x0 + x1) / 2 + o, z1]]
      // Log Street's two southern traces stop either side of Gabby's doorstep (a kapton forecourt there:
      // the glossy bus under the cast at her door took the key light's hot specular)
      const gab = K.anchor('gabby.house')
      if (label?.startsWith('LOG STREET') && pts[0][1] < gab.z + 9.6) {
        trace(b, 'maskBT', [pts[0], [gab.x - 3.6, pts[0][1]]], H, 0.95, TH)
        trace(b, 'maskBT', [[gab.x + 3.6, pts[0][1]], pts[1]], H, 0.95, TH)
        continue
      }
      trace(b, 'maskBT', pts, H, 0.95, TH)
      if (j === 1 || j === n - 2) (walk ? walkVeins : veins).push(pts)
    }
    if (label) {
      const cx = (x0 + x1) / 2
      const cz = (z0 + z1) / 2
      if (alongX) K.silk(label, cx, H + TH + 0.02, z1 + 1.1, 1.0, { track: 0.1 })
      else K.silk(label, x1 + 0.9, H + TH + 0.02, cz, 0.7, { track: 0.1, ry: Math.PI / 2 })
    }
  }
  // Library Lane: a wide bus along the cliff, broken at the lift booths' mouths
  for (let j = 0; j < 4; j++) {
    const z = Z.laneN + 2.2 + j * 1.3
    trace(b, 'maskBT', [[-XW + 2, z], [XW - 2, z]], H, 0.95, TH)
    if (j === 1) veins.push([[-XW + 2, z], [XW - 2, z]])
  }
  K.silk('LIBRARY LANE  ·  /usr/lib', -30, H + TH + 0.02, Z.laneN + 0.9, 1.0, { track: 0.1 })
  K.silk('LIBRARY LANE  ·  /usr/lib', 110, H + TH + 0.02, Z.laneN + 0.9, 1.0, { track: 0.1 })
  for (const pts of veins) life.vein({ pts, y: H + TH, w: 0.55, speed: 7, spacing: 16, kind: 1 })

  // ---------------------------------------------------------------- LED street lamps where the plan's gas lamps stood
  const lamps = []
  const _m = new THREE.Matrix4()
  const _p = new THREE.Vector3()
  K.paper.root.traverse((o) => {
    if (!o.isInstancedMesh || !o.material?.isShaderMaterial) return
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, _m)
      _p.setFromMatrixPosition(_m)
      if (_p.z > Z.edge - 0.5) continue
      const g = K.groundY(_p.x, _p.z)
      if (Math.abs(_p.y - g - 4.15) > 0.3) continue
      if (lamps.some(([x, , z]) => Math.hypot(x - _p.x, z - _p.z) < 1)) continue
      if (grid.replaced(_p.x, g + 1, _p.z)) continue
      lamps.push([_p.x, g + 4.4, _p.z])
    }
  })
  // a 5 mm through-hole LED at street scale: tinned leads, a warm epoxy lens lit from inside, and only
  // the small hot die in it bright enough to bloom (the lens is not a bulb)
  const DOME = new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2)
  for (const [x, y, z] of lamps) {
    const g = y - 4.4
    for (const dx of [-0.16, 0.16]) {
      bs.box('hLead', x + dx, g + 1.95, z, 0.1, 3.9, 0.1)
      b.addM('gold', G.cyl(8), mat(x + dx, g + 0.03, z, 0, 0, 0, 0.26, 0.06, 0.26))
      b.addM('solder', G.cyl(8), mat(x + dx, g + 0.1, z, 0, 0, 0, 0.16, 0.16, 0.16))
    }
    b.box('hLead', x + 0.16, g + 2.6, z, 0.14, 0.1, 0.14) // the kink in the longer lead
    b.addM('hLens', G.cyl(16), mat(x, g + 3.92, z, 0, 0, 0, 0.3, 0.08, 0.3)) // the flange
    b.addM('hLens', G.cyl(16), mat(x, g + 4.17, z, 0, 0, 0, 0.25, 0.42, 0.25))
    b.addM('hLens', DOME, mat(x, g + 4.38, z, 0, 0, 0, 0.25, 0.25, 0.25))
    // inside: the anvil and post the die sits on, and the die
    b.box('hLead', x - 0.06, g + 4.08, z, 0.1, 0.28, 0.06)
    b.box('hLead', x + 0.08, g + 4.06, z, 0.05, 0.24, 0.05)
    b.box('warm', x - 0.06, g + 4.24, z, 0.06, 0.04, 0.06)
  }

  // ---------------------------------------------------------------- Init House: the TO-220's tab behind the manor
  {
    const top = H + 3 * HILL.rings.length
    const x = 3
    const z = -165.2
    const tab = new THREE.Shape()
    tab.moveTo(-8, 0)
    tab.lineTo(8, 0)
    tab.lineTo(8, 21)
    tab.lineTo(-8, 21)
    tab.closePath()
    const hole = new THREE.Path()
    hole.absarc(0, 16, 2.7, 0, Math.PI * 2, true)
    tab.holes.push(hole)
    bs.addM('nickelBrushed', new THREE.ExtrudeGeometry(tab, { depth: 1.4, bevelEnabled: false, curveSegments: 24 }), mat(x, top, z - 0.7))
    K.laser('init  ·  PID 1', x, top + 9, z + 0.72, 1.6, { face: 'wall', px: 96, fg: '#2a2c30' })
    K.silk('U1  init  ·  7805-1 SYSTEM', x, H + TH + 0.02, -129.4, 1.0, { track: 0.08 })
  }
  // ---------------------------------------------------------------- the libc ticket windows at the lift tops: SOIC chips round the plan's counters
  booths(K, b)
  return { lamps, streets: STREETS, walkVeins }
}

// Each lift's ticket counter (world/city/cliff.js booth(): the libc wrapper) is cased in a small
// SOIC: an epoxy body on gull leads with the wrapper's name laser-marked on its face and a
// status LED on its shoulder. The LEDs tick green with the lift traffic; only write()'s goes
// red, and only while the disk is full (ENOSPC), until the freed space reaches it.
function booths(K, b) {
  const { Y, life, LIFTS } = K
  const H = Y.heights
  const RB = new RoundedBoxGeometry(1, 1, 1, 1, 0.06)
  const list = []
  for (const L of LIFTS) {
    const bx = L.x + (L.group === 'file' ? 2.7 : 2.2)
    const z = -68.0
    b.addM('hBody', RB, mat(bx, H + 0.1 + 0.62, z, 0, 0, 0, 1.78, 1.24, 1.22))
    for (const sx of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const lz = z - 0.36 + i * 0.36
        b.box('hLead', bx + sx * 0.95, H + 0.5, lz, 0.14, 0.1, 0.2)
        b.box('hLead', bx + sx * 1.02, H + 0.27, lz, 0.1, 0.46, 0.2)
        b.box('hLead', bx + sx * 1.14, H + 0.06, lz, 0.28, 0.1, 0.2)
        b.box('gold', bx + sx * 1.18, H + 0.02, lz, 0.46, 0.04, 0.3)
      }
    b.addM('epoxyMid', G.cyl(10), mat(bx - 0.62, H + 1.345, z - 0.36, 0, 0, 0, 0.12, 0.01, 0.12)) // pin 1
    if (L.group === 'file') K.laser(`${L.name}()`, bx, H + 0.8, z - 0.625, 0.24, { face: 'wall', px: 44, fg: '#9a9ca2', ry: Math.PI })
    list.push({ n: L.n, x: bx + 0.55, y: H + 1.38, z: z - 0.3 })
  }
  const geo = new THREE.BoxGeometry(0.3, 0.12, 0.2)
  const mat0 = new THREE.MeshBasicMaterial({ color: 0xffffff })
  mat0.userData.glow = true
  const im = new THREE.InstancedMesh(geo, mat0, list.length)
  im.name = 'board:heights:booth-leds'
  im.castShadow = false
  im.frustumCulled = false
  const M4 = new THREE.Matrix4()
  const col = new THREE.Color()
  list.forEach((p, i) => {
    im.setMatrixAt(i, M4.makeTranslation(p.x, p.y, p.z))
    im.setColorAt(i, col.setRGB(0, 0, 0))
  })
  K.root.add(im)
  const GREEN = lin(0.3, 1.0, 0.4)
  K.onDraw((t, sys) => {
    list.forEach((p, i) => {
      if (p.n === 1) {
        // ENOSPC: the disk full and the freed space not yet here
        const ta = life.freedAt(p.x, p.z, sys)
        const full = sys.pressure * (1 - smooth(ta, ta + 0.6, t))
        if (full > 0.5) {
          col.copy(RED.led).multiplyScalar(0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5.2)))
          im.setColorAt(i, col)
          return
        }
      }
      const a = life.activity('kernel', t, sys, p.n * 3.1)
      const tick = hash(Math.floor(t * 3 + p.n * 1.7) * 0.37 + p.n) > 0.8 ? 1.6 : 1
      im.setColorAt(i, col.copy(GREEN).multiplyScalar(0.55 * a * tick))
    })
    im.instanceColor.needsUpdate = true
  })
}
