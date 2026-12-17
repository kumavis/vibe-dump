// MOTHERBOARD TOWN, the film city: THE HEIGHTS (user space), the navy daughter card.
//
// User space is a town of process chips that has grown on the card. The plan's
// massing is read off the default city (heights.grid.js) and every ordinary
// house becomes a tenement of stacked packages on its own leads, accreted
// module by module (heights.chips.js), named and numbered by laser marking as
// the plan's enamel plates named them (the daemons of Daemon Row, the editors
// of the Writers' Walk, the shells of Terminal Row, the namespaced tenants of
// the Gated Estates, the town behind). The four hero buildings the scenes put
// cameras in stay the plan's own (Dee's office, Gabby's parlour, Odette's
// study, Rota's yard) and Init House on the hill; they keep the skin and gain
// the board's dress. Streets are trace buses with silkscreen names and cool
// packets running in them; the plan's gas lamps are through-hole LEDs on their
// leads; the plan's plane trees are LED trees (heights.life.js).
//
// OUT-CONTRACT  buildHeights(K) -> {
//   name: 'heights',
//   card,                 the card slab mesh (top at BOARD.card.top, cut edge on Z.edge,
//                         a castellated half-via notch at every lift's x)
//   hill: Mesh[],         init's stacked mezzanine cards (top of ring k at Y.heights + 3k), one merged mesh
//   units,                the process chips ({ cx, cz, w, d, ry, top, name, pid, ... })
//   lamps,                the LED street lamps ([x, y, z] of each LED)
//   update?(state), sync?(), draw?(t, sys, camera)
// }
// Keeps: every anchor the director reads on the Heights standing on a surface
// at groundY (the chips stand only where plan buildings stood; the hero boxes
// below are the plan's own); the lift tops clear (the lane is open card and
// flat traces); Dee's office (anchor 'dee.office*') readable.
// Life (heights.life.js): garden beds by every process's door, LED trees,
// gabbyd's roof garden, the make -j8 tower, rooftop builders, vines up the
// chips, a capacitor grove, a grazer herd on the summit green (well clear of
// Dee's marks), fork nurseries at init, cron and bash's door; the Writers'
// Walk is storage-bound (its editors cannot save while the disk is full).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { slab, fr4Mat } from './kit.js'
import { HILL, LIFTS as LIFT_LIST } from '../city/layout.js'
import { analyse } from './heights.grid.js'
import { buildChips } from './heights.chips.js'
import { houseNames } from './heights.names.js'
import { buildStreets } from './heights.streets.js'
import { heightsLife } from './heights.life.js'
import { dressCard } from './heights.card.js'

export function buildHeights(K) {
  const { M, BOARD, Y, paper } = K
  const C = BOARD.card
  const NOTCH = 1.7
  const root = new THREE.Group()
  root.name = 'board:heights'
  K.root.add(root)

  // ---------------------------------------------------------------- the card
  const s = new THREE.Shape()
  s.moveTo(-C.x, -C.edge)
  for (const L of [...LIFT_LIST].sort((a, b) => a.x - b.x)) {
    s.lineTo(L.x - NOTCH, -C.edge)
    s.absarc(L.x, -C.edge, NOTCH, Math.PI, 0, true)
  }
  s.lineTo(C.x, -C.edge)
  s.lineTo(C.x, -C.back)
  s.lineTo(-C.x, -C.back)
  s.closePath()
  const card = slab(s, C.top - C.thick, C.thick, M.maskB, fr4Mat('#1b4a8c', C.thick))
  card.name = 'board:card'
  root.add(card)
  // init's mezzanine stack: one navy card per hill contour, 3 m each
  // (the four cards are merged into one mesh, mask tops and FR4 sides as two groups: 4 draw calls, not 16)
  const hillSlabs = HILL.rings.map(([rx, rz], k) => {
    const e = new THREE.Shape()
    e.absellipse(HILL.x, -HILL.z, rx, rz, 0, Math.PI * 2, false, 0)
    return slab(e, Y.heights + 3 * k, 3, M.maskB, null)
  })
  const byGroup = [[], []]
  for (const m of hillSlabs) {
    const g = m.geometry
    for (const gr of g.groups) {
      const part = new THREE.BufferGeometry()
      for (const [key, at] of Object.entries(g.attributes)) part.setAttribute(key, new THREE.BufferAttribute(at.array.slice(gr.start * at.itemSize, (gr.start + gr.count) * at.itemSize), at.itemSize))
      byGroup[gr.materialIndex].push(part)
    }
    g.dispose()
  }
  const caps = mergeGeometries(byGroup[0], false)
  const sides = mergeGeometries(byGroup[1], false)
  const hillGeo = mergeGeometries([caps, sides], true)
  const hillMesh = new THREE.Mesh(hillGeo, [M.maskB, fr4Mat('#1b4a8c', 3)])
  hillMesh.receiveShadow = true
  hillMesh.castShadow = true
  hillMesh.name = 'board:hill'
  root.add(hillMesh)
  const hill = [hillMesh]

  // ---------------------------------------------------------------- the hero boxes: the plan's own buildings, kept
  const at = (n) => paper.anchor(n)
  const gab = at('gabby.house')
  const rota = at('rota.yard')
  const od = at('odette.house')
  const dee = at('dee.office')
  const KEEP = [
    [gab.x - 3.5, gab.x + 3.5, gab.z - 7, gab.z + 8], // Gabby's shop and parlour
    [rota.x - 9, rota.x + 11, rota.z - 8, rota.z + 7.5], // Rota's yard (cron's)
    [od.x - 4, od.x + 4, od.z - 5, od.z + 5.5], // Odette's study
    [dee.x - 6, dee.x + 13.5, dee.z - 5.5, dee.z + 10], // Dee's office and the switchboard
    [-21, 21, -176, -141], // Init House on the hill top
  ]
  const grid = analyse(K, { keep: KEEP })
  // Library Lane's book barrows (world/city/heights.js's loop): they become shared-library chips
  const libs = []
  {
    let i = 0
    for (let x = -206; x < 206; x += 7.5) {
      i++
      if ((x > -160 && x < -152) || (x > -75 && x < -64) || (x > -5 && x < 5) || (x > 60 && x < 70) || (x > 150 && x < 160)) continue
      const label = i % 5 === 0 ? ['libc.so.6', 'libm.so.6', 'libz.so.1', 'libssl.so.3', 'libpthread', 'ld-linux.so.2'][Math.floor(i / 5) % 6] : null
      libs.push({ x, z: K.Z.laneN + 0.55, label })
    }
  }
  const inLib = (c) => c.z > K.Z.laneN - 0.5 && c.z < K.Z.laneN + 1.7 && c.y < Y.heights + 2.6 && libs.some((l) => Math.abs(c.x - l.x) < 1.85)

  // ---------------------------------------------------------------- the process chips
  const names = houseNames(K)
  const frontOf = (cx, cz, w, d) => {
    // the open side: where the plan stands lowest just outside the footprint
    let best = 0
    let bh = Infinity
    for (const [ry, dx, dz, along] of [[0, 0, 1, w], [Math.PI / 2, 1, 0, d], [Math.PI, 0, -1, w], [-Math.PI / 2, -1, 0, d]]) {
      let h = 0
      let n = 0
      for (let o = 2; o <= 6; o += 2)
        for (let t = -0.4; t <= 0.4; t += 0.2) {
          const x = cx + dx * (w / 2 + o) + (dz ? t * along : 0)
          const z = cz + dz * (d / 2 + o) + (dx ? t * along : 0)
          h += Math.min(12, grid.hAt(x, z))
          n++
        }
      h = h / n - (ry === 0 ? 0.5 : 0) // ties: face the lane
      if (h < bh) {
        bh = h
        best = ry
      }
    }
    return best
  }
  // the marks the scenes talk at: leads keep 4 m off them (they crowded the two-shots as posts)
  const TALK = paper.anchors.filter((n) => /^(odette\.|dee\.|rota\.|gabby\.|writers\.lamp|sign\.|signs\.|init\.door|daemon\.timer|switchboard|talking\.clock)/.test(n)).map(at)
  const quiet = (x, z) => TALK.every((a) => Math.hypot(a.x - x, a.z - z) > 4)
  const chips = buildChips(K, grid.comps, grid, { names, front: frontOf, libs, quiet })
  // the hero buildings: the plan's own, dressed as chips (leads, modules on the roof)
  const heroes = {
    gabby: chips.dressHero(KEEP[0], { doors: [at('gabby.house.door'), at('gabby.doorway')], seed: 1312, mods: 2, label: 'gabbyd  ·  PID 1312' }),
    odette: chips.dressHero(KEEP[2], { doors: [at('odette.door')], seed: 2048 + 17, mods: 1, label: 'odette  ·  editor  ·  PID 1977' }),
    dee: chips.dressHero([dee.x - 6, dee.x + 6, dee.z - 5.5, dee.z + 5], { doors: [at('dee.office.door'), at('dee.office.doorway')], seed: 2048, mods: 2, label: 'bash  ·  PID 2048' }),
  }

  // ---------------------------------------------------------------- the skin: what stays of the plan (the hero buildings, street furniture)
  // The hero buildings' upper windows take the tenements' LED ink (the ground floors the scenes look in through keep the plan's).
  const inKeep = (c) => KEEP.some(([x0, x1, z0, z1]) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1)
  K.skin('heights', {
    drop: (c) => grid.replaced(c.x, c.y, c.z) || grid.tree(c.x, c.y, c.z) || inLib(c),
    role: (m, tri) => (/^(win|sash)/.test(m) && tri.center.y > Y.heights + 3.2 && inKeep(tri.center) ? 'hWin' : null),
  })
  // kapton floors in the hero interiors (the skin drops the plan's floors with every ground-level face;
  // the glossy navy card under the cast took a hot specular there). Gabby's runs out over her doorstep.
  {
    const fb = K.build({ shadows: false })
    const FLOORS = [
      [gab.x - 3.1, gab.x + 3.1, gab.z - 5.95, gab.z + 6.1],
      [gab.x - 3.6, gab.x + 3.6, gab.z + 6.1, gab.z + 9.6], // her forecourt, where Log Street's southern traces stop
      [od.x - 3.25, od.x + 3.25, od.z - 4.15, od.z + 4.15],
      [dee.x - 4.45, dee.x + 4.45, dee.z - 3.45, dee.z + 3.45],
    ]
    for (const [x0, x1, z0, z1] of FLOORS) fb.box('hFloor', (x0 + x1) / 2, Y.heights + 0.011, (z0 + z1) / 2, x1 - x0, 0.02, z1 - z0)
  }

  // ---------------------------------------------------------------- streets, lamps, the hill's TO-220
  const streets = buildStreets(K, { grid })
  // the open card between: via fields, test pads, fiducials, courtyards and designators, 0201 moss
  dressCard(K, { grid, units: chips.units, streets: streets.streets, keep: KEEP })

  // ---------------------------------------------------------------- life
  heightsLife(K, { grid, heroes, libs, units: chips.units, trees: grid.trees, lamps: streets.lamps, walkVeins: streets.walkVeins })

  return { name: 'heights', card, hill, root, units: chips.units, lamps: streets.lamps, grid }
}
