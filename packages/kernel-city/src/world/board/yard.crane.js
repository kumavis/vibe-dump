// MOTHERBOARD TOWN, the film city: THE YARD'S MACHINES (helpers for board/yard.js).
//
//   buildTiles(K, { root })   the 31 freed-block tiles as tiny flash blocks: a
//                             red top while the blocks are held (deleted, still
//                             open), gold lands underneath; they turn over with
//                             the plan's own instance matrices (city/yard.js
//                             tiles.set), so a freed block shows its bare lands
//   buildCrane(K, { root, b, M, laser })   the yard crane as a pick-and-place
//                             gantry: an aluminium bridge on carriages riding
//                             two linear guides, a placement head with a ring
//                             light and a vacuum nozzle that pays out where the
//                             plan's hook does (paper.crane z / x / hook)
//
// Claims: yard:tiles, yard:crane. Determinism: reads the plan after the director.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { G, mat, RED, Build } from './kit.js'
import { aliasBuild, SHADOW_KEYS } from './yard.house.js'

// city/yard.js: the rails and the crane's numbers
export const RAIL_W = -197.2
export const RAIL_E = -167.2
export const RAIL_Z = [-33.4, 16.3]
const GY0 = 9.0
const GY1 = 10.15

export function buildTiles(K, { root }) {
  const src = K.plan.find('yard:tiles')
  if (!src) return null
  K.claim('yard:tiles')
  // a 0.8 x 0.12 x 0.8 block: the top face (group 0) red, the rest (group 1) by vertex colour
  const g = new THREE.BoxGeometry(0.8, 0.12, 0.8).toNonIndexed()
  const P = g.attributes.position
  const N = g.attributes.normal
  const top = []
  const rest = []
  for (let f = 0; f < P.count / 3; f++) (N.getY(f * 3) > 0.9 ? top : rest).push(f)
  const order = [...top, ...rest]
  const pos = []
  const nor = []
  const col = []
  const tin = new THREE.Color('#b9b5ac')
  const redTop = new THREE.Color('#7d0c16')
  const side = new THREE.Color('#1a1b1e')
  for (const f of order)
    for (let v = 0; v < 3; v++) {
      const i = f * 3 + v
      pos.push(P.getX(i), P.getY(i), P.getZ(i))
      nor.push(N.getX(i), N.getY(i), N.getZ(i))
      // the underside: its tinned land, bare once the block is freed
      const c = N.getY(i) > 0.9 ? redTop : N.getY(i) < -0.9 ? tin : side
      col.push(c.r, c.g, c.b)
    }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  // one material: the red top (red solder mask over a faint glow: held, deleted
  // but still open) told apart from the tinned land and the epoxy by its colour
  const body = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.38 })
  body.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
  float redK = clamp((vColor.r - vColor.g) * 2.5, 0.0, 1.0);
  totalEmissiveRadiance += vec3(0.36, 0.012, 0.02) * redK;`,
    )
    sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor *= 1.0 - clamp((vColor.r - vColor.g) * 2.5, 0.0, 1.0);')
  }
  body.customProgramCacheKey = () => 'boardYardTile'
  const tiles = new THREE.InstancedMesh(geo, body, src.instanceMatrix.count)
  tiles.name = 'board:yard:tiles'
  tiles.instanceMatrix = src.instanceMatrix
  tiles.count = src.count
  tiles.frustumCulled = false
  tiles.castShadow = false
  tiles.receiveShadow = true
  root.add(tiles)
  return {
    mesh: tiles,
    sync() {
      tiles.count = src.count
      tiles.visible = src.visible
    },
  }
}

export function buildCrane(K, { root, b, M, laser, decalMat }) {
  const U15 = K.Y.upper
  const src = K.plan.find('yard:crane')
  if (src) K.claim((o) => o === src)
  const cr = K.paper.crane
  // ---- the linear guides (static, into the yard's build)
  const zc = (RAIL_Z[0] + RAIL_Z[1]) / 2
  const len = RAIL_Z[1] - RAIL_Z[0]
  for (const x of [RAIL_W, RAIL_E]) {
    b.blk('extr', x, U15, zc, 0.8, 0.28, len)
    b.box('epoxyMid', x, U15 + 0.2, zc, 0.06, 0.05, len - 0.2)
    b.blk('steel', x, U15 + 0.28, zc, 0.34, 0.2, len - 0.6)
    for (let z = RAIL_Z[0] + 1; z < RAIL_Z[1]; z += 2.5) b.addM('epoxyMid', G.cyl(10), mat(x, U15 + 0.485, z, 0, 0, 0, 0.07, 0.02, 0.07))
    for (const [z, s] of [[RAIL_Z[0], -1], [RAIL_Z[1], 1]]) {
      b.blk('plastic', x, U15, z + s * 0.1, 1.0, 0.9, 0.4)
      b.blk('rubber', x, U15 + 0.3, z - s * 0.15, 0.5, 0.4, 0.12)
    }
  }
  // ---- the bridge (rides in z)
  const x0 = RAIL_W - 0.45
  const x1 = RAIL_E + 0.45
  const span = x1 - x0
  const xc = (x0 + x1) / 2
  const grp = new THREE.Group()
  grp.name = 'board:yard:crane'
  root.add(grp)
  const gb = new Build()
  for (const x of [RAIL_W, RAIL_E]) {
    // the carriage on its guide, an upright extrusion, a gusset
    gb.blk('anod', x, 0.36, 0, 0.9, 0.42, 1.7)
    gb.blk('epoxyMid', x, 0.3, 0, 0.6, 0.1, 1.9)
    gb.blk('extr', x, 0.78, 0, 0.62, GY0 - 0.78, 0.62)
    for (const s of [-1, 1]) gb.box('epoxyMid', x + s * 0.315, (GY0 + 0.78) / 2, 0, 0.02, GY0 - 1.2, 0.12)
    gb.blk('anod', x, GY0 - 0.5, 0, 0.8, 0.5, 1.4)
  }
  // the beam: a deep aluminium extrusion with its T-slots, the drag chain on top
  gb.box('extr', xc, (GY0 + GY1) / 2, 0, span, GY1 - GY0, 0.95)
  for (const s of [-1, 1]) gb.box('epoxyMid', xc, (GY0 + GY1) / 2, s * 0.48, span - 0.2, 0.07, 0.02)
  gb.box('plastic', xc + 3, GY1 + 0.14, -0.15, span - 6, 0.28, 0.42)
  for (let i = 0; i < 46; i++) gb.box('epoxyMid', xc + 3 - (span - 6) / 2 + (i + 0.5) * ((span - 6) / 46), GY1 + 0.29, -0.15, 0.08, 0.02, 0.44)
  for (const xe of [x0 + 0.3, x1 - 0.3]) gb.box('anod', xe, (GY0 + GY1) / 2, 0, 0.14, GY1 - GY0 + 0.2, 1.05)
  const name = laser('PNP1  · INODE YARD GANTRY', 0.34)
  const nameW = 0.34 * name.aspect
  const decal = (e, x, y, z, ry) => {
    const g = new THREE.PlaneGeometry(nameW, 0.34)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, e.u0 + uv.getX(i) * (e.u1 - e.u0), e.v0 + uv.getY(i) * (e.v1 - e.v0))
    return g.applyMatrix4(mat(x, y, z, ry))
  }
  gb.addM('decal', decal(name, xc, (GY0 + GY1) / 2, 0.5, 0), new THREE.Matrix4())
  gb.addM('decal', decal(name, xc, (GY0 + GY1) / 2, -0.5, Math.PI), new THREE.Matrix4())
  for (const m of aliasBuild(gb).meshes(M)) {
    m.castShadow = SHADOW_KEYS.has(m.name)
    grp.add(m)
  }
  // ---- the head (rides in x along the beam): carriage, camera, ring light, nozzle
  const head = new THREE.Group()
  grp.add(head)
  const hb = new Build()
  hb.blk('anod', 0, GY0 - 1.45, 0, 1.5, 1.45, 1.4)
  hb.blk('epoxyMid', 0, GY0 - 0.12, 0, 1.7, 0.18, 1.2)
  hb.box('extr', 0, GY0 - 0.75, 0.72, 1.2, 0.7, 0.05)
  hb.addM('plastic', G.cyl(16), mat(0.48, GY0 - 1.75, 0.45, 0, 0, 0, 0.2, 0.32, 0.2))
  hb.addM('nickelBrushed', G.cyl(16), mat(0, GY0 - 1.62, 0, 0, 0, 0, 0.34, 0.2, 0.34))
  hb.addM('warm', G.cyl(24), mat(0, GY0 - 1.66, 0, 0, 0, 0, 0.3, 0.04, 0.3))
  for (const m of aliasBuild(hb).meshes(M)) {
    m.castShadow = SHADOW_KEYS.has(m.name)
    head.add(m)
  }
  // the nozzle shaft: unit length downwards, scaled with the hook's drop
  const shaft = new THREE.Mesh(G.cyl(12).clone().translate(0, -0.5, 0), M.nickel)
  shaft.scale.set(0.09, 1, 0.09)
  head.add(shaft)
  const tip = new THREE.Group()
  head.add(tip)
  const tb = new Build()
  tb.addM('gold', G.cyl(12), mat(0, 0.12, 0, 0, 0, 0, 0.13, 0.22, 0.13))
  tb.addM('rubber', G.cyl(16), mat(0, 0, 0, 0, 0, 0, 0.24, 0.12, 0.24))
  for (const m of aliasBuild(tb).meshes(M)) {
    m.castShadow = false
    tip.add(m)
  }
  function sync() {
    grp.visible = src ? src.visible : true
    grp.position.set(0, U15, cr.z)
    head.position.x = cr.x
    // city/yard.js: the cable 1 + hook x 6.2 down from 8.4, the hook's loop 0.3 under it
    const drop = 1 + cr.hook * 6.2
    const top = GY0 - 1.72
    const bottom = 8.4 - drop - 0.3
    shaft.position.y = top
    shaft.scale.y = Math.max(0.05, top - bottom - 0.12)
    tip.position.y = bottom
    grp.updateMatrixWorld(true)
  }
  sync()
  return { sync, group: grp }
}
