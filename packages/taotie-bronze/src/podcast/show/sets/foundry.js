// foundry — the royal bronze foundry at Yin, at night, mid-pour. The hosts visit the place they were born.
//
// An open-sided thatched casting shed on a rammed-earth floor, its back to the low rammed-earth wall of
// the foundry compound; beyond the wall, the night sky over the Great City Shang and the glow of other
// furnaces. DING stands on the floor among the broken shell of a mould (as if just knocked out of it);
// YI stands on a stack of bound mould sections. Screen-left behind DING: a clay shaft furnace with a
// skin bellows and blowpipes, roaring; the pattern-carvers' bench in front of it, with a mould section
// carrying half a taotie face (theirs). Screen-right behind YI: a clay crucible hung from a timber
// tripod pours a thread of molten bronze into a mould assembly buried in the casting pit; behind that a
// crucible hearth with copper cakes and tin bars. Along the back wall a rack of fresh castings (dull,
// still sprued), charcoal heaps, slag; at the right, the rejects pile.
//
// Light: everything is firelight. The key is the big smelting furnace off-camera front-left (warm, near
// white at the faces); rim and accent are the pour and the furnace behind (orange); a cool, weak
// night fill from the open side keeps the shadow side blue-grey so it is not all orange.
// Reactive: the furnace on each host's side swells (glow, flames, embers) with that host's loudness.
import { THREE, adder, environment, contactShadows, glowCard, lightRig, stageMetrics, particles, flicker, noise1, rng, radialTexture } from '../set-kit.js'
import * as T from './foundry/textures.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const LOOK = {
  exposure: 0.9, bg: '#04060b', fogNear: 1.7, fogFar: 6.5,
  key: '#ffd9b2', keyI: 4.8, keySoft: 6, fill: '#7a94c8', fillI: 1.45, rim: '#ff9a4a', rimI: 3.8,
  accent: '#7a94d0', accentI: 2.6, sky: '#22304c', ground: '#0c0806', ambI: 0.4, env: 1,
  lamp: '#ff9a44', lampI: 1, flicker: 0.2, wallGlow: '#b04a16', wallGlowI: 0.42,
  wall: '#3c3129', floor: '#54463c', lacquer: '#b4aea4', trim: '#5a3a24',
  saturate: 1.05, contrast: 1.1, vignette: 0.44,
  // this set's own fields (blend through look keyframes like any other)
  furnace: '#ff7a26', furnaceI: 1, pour: 1, embers: 1, smoke: 1,
}

/** world x for a screen fraction sx (−1 left … +1 right) at depth z, as seen by the standard wide */
const SX = (cx, sx, z) => cx + sx * (2750 - z) * 0.477

export default {
  id: 'foundry',
  title: 'The royal bronze foundry at Yin, at night, mid-pour',
  look: LOOK,

  // DING on the rammed-earth floor; YI keeps her default spot and height, on a stack of mould sections.
  staging: (s) => ({ ding: { y: 0 }, yi: { y: s.riser } }),

  shots: (L) => ({
    'pour': { target: [SX(-20, 0.8, -1700), 650, -1700], azimuth: -8, elevation: 4, w: 1500, h: 900, fov: 30 },
    'furnace': { target: [SX(-20, -0.84, -2050), 900, -2050], azimuth: 12, elevation: 6, w: 1700, h: 1000, fov: 30 },
    'foundry-hero': { target: [(L.ding.face.x + L.yi.face.x) / 2 + 60, 560, 0], azimuth: -16, elevation: 3, w: 2700, h: 1500, fov: 34 },
  }),

  // the back wall is ~2.75 m behind the hosts, the thatch eave ~2.4 m up over the front
  safe: (L) => ({ min: [-3300, 60, -2300], max: [3300, 3000, 9000] }),

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer, { tint: '#ffd9b8' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('foundry')
    const X = (sx, z) => SX(cx, sx, z)
    const hostZ = (d.base.z + y.base.z) / 2

    // ---------------------------------------------------------------- materials
    const tx = {
      floor: T.earth({ seed: 'floor', repeat: [9, 9], scorch: 1 }),
      wall: T.earth({ seed: 'wall', layers: true, repeat: [5, 1] }),
      clay: T.clay({ seed: 'clay', soot: 0.6 }),
      claySoot: T.clay({ seed: 'clay-soot', soot: 1.2, base: [170, 120, 92] }),
      mould: T.clay({ seed: 'mould', soot: 0.25, base: [178, 168, 152] }),
      thatch: T.thatch({}),
      wood: T.wood({}),
      molten: T.molten({}),
      moltenPool: T.molten({ seed: 'pool', streaks: false }),
      flame: T.flame({}),
      puff: T.puff({}),
    }
    tx.claySoot.flipY = false // soot at the top of furnaces
    const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.25, ...o })
    const mat = {
      floor: std({ map: tx.floor, color: LOOK.floor }),
      wall: std({ map: tx.wall, color: LOOK.wall }),
      clay: std({ map: tx.clay, color: '#d8c0a8' }),
      furnace: std({ map: tx.claySoot, color: '#c8a890' }),
      mould: std({ map: tx.mould, color: LOOK.lacquer }),
      thatch: std({ map: tx.thatch, color: '#9a8468', side: THREE.DoubleSide }),
      wood: std({ map: tx.wood, color: '#8a7058', roughness: 0.85 }),
      rope: std({ color: '#5a4630' }),
      char: std({ color: '#0e0c0b', roughness: 0.9, envMapIntensity: 0.5 }),
      slag: std({ color: '#1c1a1a', roughness: 0.35, metalness: 0.3, envMapIntensity: 0.9 }),
      // fresh castings: dull pinkish bronze with clay still in the recesses
      fresh: new THREE.MeshStandardMaterial({ color: '#9a7458', roughness: 0.72, metalness: 0.65, envMapIntensity: 0.8 }),
      reject: new THREE.MeshStandardMaterial({ color: '#6a7564', roughness: 0.6, metalness: 0.45, envMapIntensity: 1.0 }),
      rejectYi: new THREE.MeshStandardMaterial({ color: '#a08a5a', roughness: 0.45, metalness: 0.8, envMapIntensity: 1.0 }),
      copper: new THREE.MeshStandardMaterial({ color: '#a2583a', roughness: 0.55, metalness: 0.8, envMapIntensity: 0.9 }),
      tin: new THREE.MeshStandardMaterial({ color: '#8e8e8a', roughness: 0.5, metalness: 0.75, envMapIntensity: 0.9 }),
      bone: std({ color: '#cfc2a4', roughness: 0.6 }),
      silhouette: new THREE.MeshBasicMaterial({ color: '#05060a', fog: false }),
    }
    const hot = (k = 1, map = tx.molten) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(2.4 * k, 1.35 * k, 0.55 * k), fog: false })
    const additive = (map, color = '#ffffff', opacity = 1) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })

    // ---------------------------------------------------------------- ground, wall, sky
    const floor = add(new THREE.PlaneGeometry(16000, 16000), mat.floor, cx, 0, 0, false)
    floor.rotation.x = -Math.PI / 2
    const wallZ = hostZ - 2750, wallH = 1000
    add(new THREE.BoxGeometry(10000, wallH, 420), mat.wall, cx, wallH / 2, wallZ - 210, false)
    // a little thatch coping on the wall top
    const cope = add(new THREE.BoxGeometry(10000, 70, 620), mat.thatch, cx, wallH + 30, wallZ - 210, false)
    cope.rotation.x = 0.04
    const skyMat = new THREE.MeshBasicMaterial({ map: T.sky({}), fog: false, depthWrite: false })
    const skyM = new THREE.Mesh(new THREE.PlaneGeometry(52000, 16000), skyMat)
    skyM.position.set(cx, 5200, -16000)
    skyM.renderOrder = -10
    root.add(skyM)
    // the rest of the royal foundry beyond the wall: sheds in silhouette, other fires
    const far = []
    for (let k = 0; k < 7; k++) {
      const fx = cx - 9000 + k * 3000 + (r() - 0.5) * 1200, fz = -5200 - r() * 3000, fw = 2200 + r() * 1600, fh = 1500 + r() * 900
      add(new THREE.BoxGeometry(fw, fh, 1500), mat.silhouette, fx, fh / 2, fz, false)
      const roof = add(new THREE.CylinderGeometry(10, fw * 0.62, 900, 4, 1), mat.silhouette, fx, fh + 380, fz, false)
      roof.rotation.y = Math.PI / 4
      roof.scale.z = 0.5
      far.push({ x: fx + (r() - 0.5) * fw * 0.6, y: 200 + r() * 600, z: fz + 800, s: 400 + r() * 500, seed: k })
    }
    const farGlow = far.map((f) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(f.s * 2, f.s * 1.2), additive(radialTexture([[0, 'rgba(255,150,60,0.9)'], [0.35, 'rgba(255,90,20,0.25)'], [1, 'rgba(255,60,0,0)']]), '#ffffff', 0.7))
      m.position.set(f.x, f.y, f.z)
      root.add(m)
      return { m, f }
    })

    // ---------------------------------------------------------------- the shed: posts, beams, thatch
    const postGeo = new THREE.CylinderGeometry(85, 100, 1, 9)
    const post = (x, z, h = 2500) => {
      const p = add(postGeo, mat.wood, x, h / 2, z, true)
      p.scale.y = h
      p.rotation.y = r() * 6
      return p
    }
    const backZ = wallZ + 420, frontZ = hostZ + 1950
    for (const sx of [-1, 1]) {
      post(cx + sx * 2050, backZ, 2600)
      post(cx + sx * 3600, backZ, 2600)
      post(cx + sx * 3600, frontZ, 2500)
      post(cx + sx * 3600, (frontZ + backZ) / 2, 2600)
    }
    const beam = (x, y0, z, len, rotY = 0) => {
      const b = add(new THREE.BoxGeometry(len, 150, 170), mat.wood, x, y0, z, false)
      b.rotation.y = rotY
      return b
    }
    beam(cx, 2560, backZ, 7600)
    beam(cx, 2480, frontZ, 7600)
    // the two thatch slopes (ridge running along x)
    const ridgeZ = (frontZ + backZ) / 2, ridgeY = 3500
    for (const [z0, y0] of [[frontZ + 350, 2380], [backZ - 350, 2460]]) {
      const dz = ridgeZ - z0, dy = ridgeY - y0, len = Math.hypot(dz, dy)
      const s = add(new THREE.BoxGeometry(8000, 110, len), mat.thatch, cx, (y0 + ridgeY) / 2, (z0 + ridgeZ) / 2, false)
      s.rotation.x = dz > 0 ? -Math.atan2(dy, dz) : Math.atan2(dy, -dz)
      // rafters under the thatch
      for (let k = -5; k <= 5; k++) {
        const rf = add(new THREE.BoxGeometry(70, 70, len), mat.wood, cx + k * 720, (y0 + ridgeY) / 2 - 85, (z0 + ridgeZ) / 2, false)
        rf.rotation.x = s.rotation.x
      }
    }

    // ---------------------------------------------------------------- YI's perch: a stack of bound mould sections
    const stackH = y.base.y
    const SW = y.W * 1.5, SD = y.D * 1.7
    const hfY = T.halfFace({ seed: 'stack-face' })
    const stackFace = std({ map: hfY.color, bumpMap: hfY.bump, bumpScale: 5, color: '#cdbca8' })
    // [width, depth, height fraction, x offset, z offset, rotY, relief on the front?]
    const pile = [
      [SW * 1.12, SD * 1.08, 0.42, 30, 10, 0.05, false],
      [SW * 0.62, SD * 0.98, 0.3, -SW * 0.2, -10, -0.06, false],
      [SW * 0.5, SD * 0.9, 0.3, SW * 0.27, 20, 0.09, false],
      [SW * 1.02, SD * 1.0, 0.28, 0, 0, 0, false],
    ]
    let yy = 0
    for (const [k, [w, dd, hf, ox, oz, ry, face]] of pile.entries()) {
      const h = stackH * hf
      const blk = add(new RoundedBoxGeometry(w, h - 4, dd, 1, 12), face ? [mat.mould, mat.mould, mat.mould, mat.mould, stackFace, mat.mould] : mat.mould, y.base.x + ox, yy + h / 2, y.base.z + oz)
      blk.rotation.y = ry
      if (k !== 1) yy += h // the two middle sections sit side by side
    }
    // a rope binding round the middle pair
    add(new THREE.BoxGeometry(SW * 1.18, 14, SD * 1.06), mat.rope, y.base.x, stackH * 0.57, y.base.z, false)

    // ---------------------------------------------------------------- DING's broken-out mould: sections knocked off round his feet
    const hfS = T.halfFace({ seed: 'shard-face' })
    const reliefMat = std({ map: hfS.color, bumpMap: hfS.bump, bumpScale: 5, color: '#d9c8b4' })
    const shards = [
      // [x frac, z frac, w, h, rotY, tiltX, tiltZ, relief face up?]
      [-0.92, 0.35, 330, 260, 0.6, -1.3, 0.1, 1], [0.86, 0.45, 280, 220, -0.5, -1.5, 0.0, 0], [0.98, -0.35, 360, 280, -1.2, -0.4, 0.05, 1],
      [-1.0, -0.45, 320, 250, 1.3, 0.35, -0.05, 0], [0.05, 0.75, 180, 140, 0.3, -1.57, 0, 0],
    ]
    for (const [fx, fz, w, h, ry, tx_, tz, face] of shards) {
      const geo = new RoundedBoxGeometry(w, h, 75, 1, 14)
      const m = add(geo, face ? [mat.mould, mat.mould, mat.mould, mat.mould, reliefMat, mat.mould] : mat.mould, d.base.x + fx * d.W * 0.62, 0, d.base.z + fz * d.D * 0.8)
      m.rotation.order = 'YXZ'
      m.rotation.set(tx_, ry, tz)
      // rest it on the floor: lowest point of the tilted slab at y = 0
      m.updateMatrixWorld(true)
      m.geometry.computeBoundingBox()
      const bb = new THREE.Box3().setFromObject(m)
      m.position.y -= bb.min.y - 1
    }
    const clayDS = mat.mould
    // clay core crumbs and spacer scraps on the floor
    for (let k = 0; k < 9; k++) {
      const c = add(new THREE.DodecahedronGeometry(25 + r() * 45, 0), clayDS, d.base.x + (r() - 0.5) * d.W * 1.6, 12, d.base.z + (r() - 0.2) * d.D * 1.4)
      c.rotation.set(r() * 3, r() * 3, r() * 3)
      c.scale.y = 0.5
    }

    // ---------------------------------------------------------------- furnace L: clay shaft furnace with bellows (DING's side)
    const fL = { x: X(-0.86, hostZ - 2050), z: hostZ - 2050 }
    const FH = 0.8
    const shaftProfile = [[0, 0], [520, 0], [510, 300], [470, 760], [400, 1150], [360, 1260], [300, 1280], [270, 1240], [260, 1150]].map(([a, b]) => new THREE.Vector2(a, b * FH))
    add(new THREE.LatheGeometry(shaftProfile, 28), mat.furnace, fL.x, 0, fL.z)
    const mouthL = add(new THREE.CircleGeometry(262, 24), hot(1.1, tx.moltenPool), fL.x, 1180 * FH, fL.z, false)
    mouthL.rotation.x = -Math.PI / 2
    // the stoke-hole at the front, glowing
    const holeL = add(new THREE.CircleGeometry(95, 20), hot(1.0, tx.moltenPool), fL.x + 120, 230, fL.z + 512, false)
    holeL.scale.y = 0.8
    holeL.rotation.y = 0.24
    // flames licking out of the top: three crossed additive tongues
    const flameMatL = additive(tx.flame, '#ffffff', 0.9)
    const tonguesL = []
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(520, 1040), flameMatL)
      m.position.set(fL.x, 1240 * FH + 420, fL.z)
      m.rotation.y = (k * Math.PI) / 3
      root.add(m)
      tonguesL.push(m)
    }
    // blowpipes (clay tuyères) and a pair of skin bellows on the camera side
    const bellows = []
    for (const [k, ang] of [[0, 0.75], [1, 1.25]]) {
      const ex = fL.x + Math.sin(ang) * 520, ez = fL.z + Math.cos(ang) * 520
      const bx = fL.x + Math.sin(ang) * 1180, bz = fL.z + Math.cos(ang) * 1180
      const len = Math.hypot(bx - ex, bz - ez)
      const pipe = add(new THREE.CylinderGeometry(34, 40, len + 80, 10), mat.clay, (ex + bx) / 2, 240, (ez + bz) / 2)
      pipe.rotation.z = Math.PI / 2
      pipe.rotation.y = -Math.atan2(bz - ez, bx - ex)
      pipe.rotation.order = 'YZX'
      const bag = add(new THREE.SphereGeometry(220, 18, 12), std({ color: '#5a3c26', roughness: 0.7, envMapIntensity: 0.5 }), bx + Math.sin(ang) * 140, 150, bz + Math.cos(ang) * 140)
      bag.scale.set(1.2, 0.65, 0.9)
      bellows.push({ bag, phase: k * Math.PI })
    }
    // charcoal heap and a basket-load of ore by the furnace
    const heap = (x, z, rad, h, m = mat.char) => {
      const g = new THREE.ConeGeometry(rad, h, 14, 3)
      const p = g.attributes.position
      const hr = rng('heap' + x)
      for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2 - 1) p.setXYZ(i, p.getX(i) * (0.85 + hr() * 0.3), p.getY(i) + (hr() - 0.5) * 30, p.getZ(i) * (0.85 + hr() * 0.3))
      g.computeVertexNormals()
      return add(g, m, x, h / 2 - 10, z)
    }
    heap(fL.x + 820, fL.z - 300, 520, 360)
    heap(fL.x - 900, fL.z + 250, 420, 300)
    // slag lumps along the wall
    for (let k = 0; k < 14; k++) {
      const s = add(new THREE.IcosahedronGeometry(40 + r() * 90, 0), mat.slag, fL.x + 700 + r() * 900, 20, wallZ + 120 + r() * 300)
      s.rotation.set(r() * 3, r() * 3, r() * 3)
      s.scale.y = 0.55
    }

    // ---------------------------------------------------------------- the pattern-carvers' bench (front of furnace L)
    const bench = { x: X(-0.86, hostZ - 650), z: hostZ - 650, w: 1100, h: 430 }
    add(new THREE.BoxGeometry(bench.w, 70, 420), mat.wood, bench.x, bench.h - 35, bench.z)
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(70, bench.h - 70, 360), mat.wood, bench.x + sx * (bench.w / 2 - 80), (bench.h - 70) / 2, bench.z, true)
    // the joke: a mould section bearing half a taotie face — DING's own (goggle eye, fangs)
    const hf = T.halfFace({})
    const faceMould = add(new THREE.BoxGeometry(400, 400, 90), [mat.mould, mat.mould, mat.mould, mat.mould, std({ map: hf.color, bumpMap: hf.bump, bumpScale: 6, color: '#e2cbb2' }), mat.mould], bench.x + 140, bench.h + 195, bench.z + 40)
    faceMould.rotation.set(-0.22, 0.32, 0)
    // a clay core and a pattern model with its décor half carved, bone carving knives
    const core = add(new THREE.CapsuleGeometry(90, 160, 6, 14), mat.clay, bench.x - 330, bench.h + 95, bench.z - 30)
    core.rotation.z = Math.PI / 2
    const model = add(new THREE.BoxGeometry(200, 230, 200), mat.mould, bench.x - 330, bench.h + 115 + 90, bench.z - 50)
    model.rotation.y = 0.5
    for (let k = 0; k < 3; k++) {
      const knife = add(new THREE.BoxGeometry(150, 6, 16), mat.bone, bench.x - 80 + k * 40, bench.h + 4, bench.z + 120 + k * 20, false)
      knife.rotation.y = 0.3 + k * 0.4
    }

    // ---------------------------------------------------------------- the pour (YI's side, mid-ground)
    const P = { x: X(0.82, hostZ - 1650), z: hostZ - 1650 }
    // the crucible: a thick 'general's helmet' crucible, tipped, hung from a timber tripod
    const crucProfile = [[0, 0], [70, 30], [140, 110], [175, 230], [185, 360], [178, 420], [150, 430], [140, 380]].map(([a, b]) => new THREE.Vector2(a, b))
    const cru = new THREE.Group()
    cru.position.set(P.x - 330, 1020, P.z)
    cru.rotation.order = 'YZX'
    cru.rotation.set(0, -0.55, -1.2)
    cru.scale.setScalar(1.3)
    root.add(cru)
    const cruMesh = new THREE.Mesh(new THREE.LatheGeometry(crucProfile, 24), std({ map: tx.claySoot, color: '#6a5448' }))
    cruMesh.castShadow = cruMesh.receiveShadow = true
    cru.add(cruMesh)
    const cruMelt = new THREE.Mesh(new THREE.CircleGeometry(150, 20), hot(1.2, tx.moltenPool))
    cruMelt.position.y = 395
    cruMelt.rotation.x = -Math.PI / 2
    cruMelt.rotation.z = 0
    cru.add(cruMelt)
    cru.updateMatrixWorld(true)
    const lip = new THREE.Vector3(175, 428, 0).applyMatrix4(cru.matrixWorld)
    // tripod + rope
    const apex = new THREE.Vector3(cru.position.x + 40, 2150, P.z)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5
      const foot = new THREE.Vector3(apex.x + Math.cos(a) * 900, 0, P.z + Math.sin(a) * 700)
      const len = apex.distanceTo(foot)
      const leg = add(new THREE.CylinderGeometry(40, 55, len, 8), mat.wood, (apex.x + foot.x) / 2, apex.y / 2, (apex.z + foot.z) / 2)
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), apex.clone().sub(foot).normalize())
    }
    for (const sz of [-1, 1]) {
      const att = new THREE.Vector3(0, 250, sz * 190).applyMatrix4(cru.matrixWorld)
      const len = apex.distanceTo(att)
      const rope = add(new THREE.CylinderGeometry(9, 9, len, 5), mat.rope, (apex.x + att.x) / 2, (apex.y + att.y) / 2, (apex.z + att.z) / 2, false)
      rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), apex.clone().sub(att).normalize())
    }
    // the casting pit: an earth berm round a mould assembly buried mouth-down, its pouring cup above ground
    const pit = { x: lip.x + 6, z: lip.z }
    const berm = add(new THREE.TorusGeometry(520, 120, 8, 28), mat.floor, pit.x, 0, pit.z, false)
    berm.rotation.x = Math.PI / 2
    berm.scale.z = 0.7
    const pitHole = add(new THREE.CircleGeometry(520, 28), std({ color: '#0a0705' }), pit.x, 3, pit.z, false)
    pitHole.rotation.x = -Math.PI / 2
    add(new THREE.CylinderGeometry(330, 360, 240, 22), mat.mould, pit.x, 110, pit.z)
    for (const by of [70, 170]) add(new THREE.CylinderGeometry(366, 366, 20, 22), mat.rope, pit.x, by, pit.z, false)
    const cupProfile = [[0, 0], [70, 0], [80, 40], [150, 120], [160, 140], [130, 140], [60, 60]].map(([a, b]) => new THREE.Vector2(a, b))
    add(new THREE.LatheGeometry(cupProfile, 18), mat.clay, pit.x, 230, pit.z)
    const cupMelt = add(new THREE.CircleGeometry(128, 18), hot(1.3, tx.moltenPool), pit.x, 362, pit.z, false)
    cupMelt.rotation.x = -Math.PI / 2
    // a second pouring cup on the same mould (the vent), with a little bronze rising in it
    // the stream
    const streamLen = lip.y - 362
    const streamMat = hot(1.6, tx.molten)
    tx.molten.repeat.set(1, 2.5)
    const stream = add(new THREE.CylinderGeometry(15, 19, streamLen, 10, 1, true), streamMat, lip.x + 3, 362 + streamLen / 2, lip.z, false)
    const sheath = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.puff, color: '#ff8a30', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    sheath.position.copy(stream.position)
    sheath.scale.set(260, streamLen * 1.2, 1)
    root.add(sheath)
    const splash = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture([[0, 'rgba(255,240,190,1)'], [0.3, 'rgba(255,150,50,0.45)'], [1, 'rgba(255,90,20,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    splash.position.set(pit.x, 390, pit.z + 20)
    const lipGlow = new THREE.Sprite(splash.material)
    lipGlow.position.copy(lip).add(new THREE.Vector3(0, -10, 30))
    lipGlow.scale.set(150, 120, 1)
    root.add(lipGlow)
    splash.scale.set(420, 300, 1)
    root.add(splash)

    // ---------------------------------------------------------------- furnace R: crucible hearth, copper cakes, tin (YI's side)
    const fR = { x: X(1.02, wallZ + 650), z: wallZ + 650 }
    const hearthProfile = [[0, 0], [560, 0], [560, 280], [520, 440], [470, 460], [440, 420]].map(([a, b]) => new THREE.Vector2(a, b))
    add(new THREE.LatheGeometry(hearthProfile, 26), mat.furnace, fR.x, 0, fR.z)
    const coalsR = add(new THREE.CircleGeometry(445, 24), hot(0.75, tx.moltenPool), fR.x, 420, fR.z, false)
    coalsR.rotation.x = -Math.PI / 2
    const cru2 = add(new THREE.LatheGeometry(crucProfile, 20), mat.furnace, fR.x - 60, 300, fR.z + 40)
    cru2.scale.setScalar(0.85)
    const cru2Melt = add(new THREE.CircleGeometry(128, 18), hot(1.2, tx.moltenPool), fR.x - 60, 300 + 395 * 0.85, fR.z + 40, false)
    cru2Melt.rotation.x = -Math.PI / 2
    const flameMatR = additive(tx.flame, '#ffffff', 0.7)
    const tonguesR = []
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(700, 900), flameMatR)
      m.position.set(fR.x + 60, 440 + 330, fR.z)
      m.rotation.y = k * Math.PI / 2 + 0.3
      root.add(m)
      tonguesR.push(m)
    }
    // ingots: plano-convex copper cakes stacked, tin bars
    for (let k = 0; k < 5; k++) {
      const cake = add(new THREE.SphereGeometry(150, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2.6), mat.copper, fR.x - 700 + (k % 3) * 40, 10 + k * 46, fR.z + 520 + (k % 2) * 30)
      cake.scale.y = 0.45
      cake.rotation.x = Math.PI
      cake.position.y += 30
    }
    for (let k = 0; k < 6; k++) {
      const bar = add(new THREE.BoxGeometry(260, 45, 70), mat.tin, fR.x - 330 + (k % 3) * 85, 22 + Math.floor(k / 3) * 46, fR.z + 640)
      bar.rotation.y = Math.floor(k / 3) ? Math.PI / 2 : 0
    }
    heap(fR.x + 700, fR.z - 250, 450, 330)

    // ---------------------------------------------------------------- the rack of fresh castings (back wall, centre)
    const rack = { x: cx + 120, z: wallZ + 260, w: 1500 }
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(80, 1750, 80), mat.wood, rack.x + sx * rack.w / 2, 875, rack.z)
    for (const ry of [1080, 1640]) add(new THREE.BoxGeometry(rack.w + 160, 60, 300), mat.wood, rack.x, ry, rack.z)
    const guProfile = [[55, 0], [50, 20], [30, 120], [25, 160], [32, 200], [30, 240], [70, 380], [80, 400]].map(([a, b]) => new THREE.Vector2(a, b))
    const guGeo = new THREE.LatheGeometry(guProfile, 18)
    const castings = []
    for (let k = 0; k < 5; k++) {
      const g = add(guGeo, mat.fresh, rack.x - rack.w / 2 + 170 + k * 290, 1110, rack.z + (k % 2) * 40)
      g.scale.setScalar(0.9 + r() * 0.2)
      castings.push(g)
      // the sprue stub still on the foot
      add(new THREE.CylinderGeometry(10, 14, 60, 6), mat.fresh, g.position.x, 1110 - 20, g.position.z, false).rotation.z = 0.3
    }
    // ge dagger-axe blades hanging from the top bar, and a small ding upside down
    for (let k = 0; k < 4; k++) {
      const blade = add(new THREE.BoxGeometry(70, 330, 14), mat.fresh, rack.x - rack.w / 2 + 220 + k * 160, 1440, rack.z + 140)
      blade.rotation.z = (r() - 0.5) * 0.12
    }
    const smallDing = add(new THREE.CylinderGeometry(190, 150, 200, 20), mat.fresh, rack.x + 420, 1780, rack.z)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2
      add(new THREE.CylinderGeometry(22, 26, 200, 8), mat.fresh, smallDing.position.x + Math.cos(a) * 110, 1780 + 190, rack.z + Math.sin(a) * 110, false)
    }
    // mould sections leaning against the wall, waiting to be assembled
    for (let k = 0; k < 6; k++) {
      const m = add(new THREE.BoxGeometry(320 + r() * 160, 420 + r() * 200, 90), mat.mould, X(-0.4 + k * 0.08, wallZ + 120) - 500, 230, wallZ + 120 + r() * 40)
      m.rotation.x = -0.18
      m.rotation.y = (r() - 0.5) * 0.3
    }

    // ---------------------------------------------------------------- the rejects pile (right, mid-ground)
    const rj = { x: cx - 120, z: wallZ + 700 } // under the rack: good castings up top, the failures in a heap below
    heap(rj.x + 40, rj.z - 60, 460, 200, mat.mould)
    // a little fangding that came out with one leg short, lying on its back, legs in the air
    const rd = new THREE.Group()
    rd.position.set(rj.x - 60, 215, rj.z + 60)
    rd.rotation.set(0.25, -0.35, 1.95)
    root.add(rd)
    const rdBody = new THREE.Mesh(new THREE.BoxGeometry(280, 190, 200), mat.reject)
    rd.add(rdBody)
    for (const ex of [-60, 60]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(26, 12, 8), mat.reject)
      eye.position.set(ex, 25, 100)
      eye.scale.z = 0.6
      rd.add(eye)
    }
    const slot = new THREE.Mesh(new THREE.BoxGeometry(150, 30, 10), mat.char)
    slot.position.set(0, -40, 98)
    rd.add(slot)
    for (const [lx, lz, lh] of [[-100, -70, 170], [100, -70, 170], [-100, 70, 170], [100, 70, 75]]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(20, 24, lh, 8), mat.reject)
      l.position.set(lx, -95 - lh / 2, lz)
      rd.add(l)
    }
    for (const hx of [-90, 90]) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(40, 12, 6, 12, Math.PI), mat.reject)
      h.position.set(hx, 95, 0)
      rd.add(h)
    }
    // a box vessel (YI's family) whose lid got cast on crooked — fused shut
    const ry = new THREE.Group()
    ry.position.set(rj.x + 260, 170, rj.z - 120)
    ry.rotation.set(-0.12, 0.5, -0.18)
    root.add(ry)
    const ryBody = new THREE.Mesh(new THREE.BoxGeometry(170, 190, 140), mat.rejectYi)
    const ryLid = new THREE.Mesh(new THREE.ConeGeometry(140, 120, 4, 1), mat.rejectYi)
    ryLid.position.set(28, 140, 0)
    ryLid.rotation.set(0, Math.PI / 4, 0.42)
    ry.add(ryBody, ryLid)
    // a gu that came out bent
    const rg = add(guGeo, mat.reject, rj.x - 320, 70, rj.z + 120)
    rg.rotation.set(0.2, 0.3, 1.5)
    rg.scale.set(1, 1, 1.25)
    for (const o of [rdBody, ...rd.children, ryBody, ryLid]) o.castShadow = o.receiveShadow = true

    // ---------------------------------------------------------------- glows, practicals' lights
    const contacts = contactShadows(root, layout)
    const wash = glowCard(root, { w: span * 2.4, h: span * 1.15, x: cx + 60, y: 650, z: wallZ + 10 })
    const floorGlow = (x, z, w, h) => {
      const g = glowCard(root, { w, h, x, y: 4, z })
      g.mesh.rotation.x = -Math.PI / 2
      return g
    }
    const pitGlow = floorGlow(pit.x, pit.z + 100, 2200, 1600)
    const fLGlow = floorGlow(fL.x + 200, fL.z + 700, 2400, 1700)
    const fRGlow = floorGlow(fR.x - 200, fR.z + 600, 2000, 1500)
    const haloTex = radialTexture([[0, 'rgba(255,190,110,0.85)'], [0.25, 'rgba(255,130,50,0.3)'], [1, 'rgba(255,90,20,0)']])
    const halo = (x, yy, z, s) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), additive(haloTex))
      m.position.set(x, yy, z)
      root.add(m)
      return m
    }
    const haloL = halo(fL.x, 1300 * FH, fL.z + 300, 1400)
    const haloHole = halo(fL.x + 120, 230, fL.z + 560, 500)
    const haloR = halo(fR.x, 560, fR.z + 300, 1100)

    const plight = (x, yy, z, dist) => {
      const l = new THREE.PointLight('#ff8030', 0, dist, 2)
      l.position.set(x, yy, z)
      root.add(l)
      return l
    }
    const lightL = plight(fL.x + 150, 1500 * FH, fL.z + 350, 8000)
    const lightP = plight(pit.x - 80, 600, pit.z + 250, 7000)
    const lightR = plight(fR.x - 100, 800, fR.z + 300, 6000)

    // ---------------------------------------------------------------- embers, sparks, smoke
    const embersL = particles(root, { n: 220, seed: 'foundry-embers-L', box: { min: [fL.x - 350, 1250 * FH, fL.z - 300], max: [fL.x + 450, 3600, fL.z + 400] }, size: 44, speed: 380, drift: 160, color: '#ffa04a' })
    const embersR = particles(root, { n: 160, seed: 'foundry-embers-R', box: { min: [fR.x - 450, 480, fR.z - 300], max: [fR.x + 350, 3000, fR.z + 350] }, size: 40, speed: 300, drift: 140, color: '#ffa04a' })
    const sparks = particles(root, { n: 90, seed: 'foundry-sparks', box: { min: [pit.x - 260, 360, pit.z - 160], max: [pit.x + 260, 1000, pit.z + 200] }, size: 24, speed: 650, drift: 90, color: '#ffd080' })
    const drift = particles(root, { n: 90, seed: 'foundry-drift', box: { min: [cx - span * 1.3, 300, wallZ + 300], max: [cx + span * 1.3, 2400, hostZ - 600] }, size: 30, speed: 70, drift: 220, color: '#ff9a50', opacity: 0.6 })
    const smokeMat = []
    const smoke = []
    const smokeSrc = [[fL.x, 1500 * FH, fL.z, 1.3], [fR.x, 700, fR.z, 1.0], [pit.x - 100, 700, pit.z, 0.8]]
    for (const [si, [sx, sy, sz, sc]] of smokeSrc.entries()) {
      for (let k = 0; k < 7; k++) {
        const m = new THREE.SpriteMaterial({ map: tx.puff, color: '#3a2a20', transparent: true, depthWrite: false, opacity: 0.3 })
        const s = new THREE.Sprite(m)
        root.add(s)
        smokeMat.push(m)
        smoke.push({ s, m, x: sx, y: sy, z: sz, sc, ph: (k + r() * 0.5) / 7, sp: 0.06 + r() * 0.03, w: r() * 6, si })
      }
    }

    // ---------------------------------------------------------------- rig
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    const C = new THREE.Color(), Ck = new THREE.Color(), Cw = new THREE.Color()
    const hotBase = [mouthL, holeL, cruMelt, cupMelt, coalsR, cru2Melt].map((m) => ({ m, c: m.material.color.clone() }))
    const streamBase = streamMat.color.clone()

    return {
      contacts,
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        mat.mould.color.set(L.lacquer)
        const fI = L.furnaceI ?? 1, pI = L.pour ?? 1, eI = L.embers ?? 1, smI = L.smoke ?? 1
        C.set(L.furnace ?? '#ff7a26')
        // each host's furnace swells with that host's voice (smoothly: level is already an envelope)
        const swD = 1 + 0.7 * (level?.ding ?? 0), swY = 1 + 0.7 * (level?.yi ?? 0)
        // bellows: the skin bags breathe; each push brightens the furnace a little
        const blow = 0.5 + 0.5 * Math.sin(t * 2.4)
        for (const b of bellows) b.bag.scale.set(1.2, 0.4 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4 + b.phase)), 0.9)
        const fLk = fI * swD * flicker(t, 21, 0.3) * (0.92 + 0.12 * blow)
        const fRk = fI * swY * flicker(t, 33, 0.3)
        const pk = pI * flicker(t * 1.3, 45, 0.18)
        lightL.color.copy(C)
        lightL.intensity = 2.4e6 * fLk
        lightR.color.copy(C)
        lightR.intensity = 1.8e6 * fRk
        lightP.color.copy(C).lerp(Cw.set('#ffb060'), 0.4)
        lightP.intensity = 1.8e6 * pk
        haloL.material.opacity = Math.min(1, 0.55 * fLk)
        haloHole.material.opacity = Math.min(1, 0.6 * fLk)
        haloR.material.opacity = Math.min(1, 0.5 * fRk)
        flameMatL.opacity = Math.min(1, 0.8 * fLk)
        flameMatR.opacity = Math.min(1, 0.6 * fRk)
        for (const [k, m] of tonguesL.entries()) m.scale.set(1 + 0.15 * noise1(t * 3 + k, 70 + k), (0.85 + 0.3 * noise1(t * 5.1 + k * 3, 80 + k)) * Math.min(1.6, swD * 0.9), 1)
        for (const [k, m] of tonguesR.entries()) m.scale.set(1, (0.8 + 0.3 * noise1(t * 5.7 + k * 3, 90 + k)) * Math.min(1.6, swY * 0.9), 1)
        for (const { m, c } of hotBase) m.material.color.copy(c).multiplyScalar(0.85 + 0.15 * (m === mouthL || m === holeL ? fLk : m === coalsR || m === cru2Melt ? fRk : pk))
        tx.moltenPool.offset.set(t * 0.02, t * 0.013)
        // the stream flows; it wavers a hair
        tx.molten.offset.set(0, t * 2.2)
        streamMat.color.copy(streamBase).multiplyScalar(pI)
        stream.visible = sheath.visible = splash.visible = lipGlow.visible = pI > 0.02
        stream.rotation.z = 0.012 * noise1(t * 4, 5)
        sheath.material.opacity = 0.35 * pk
        splash.material.opacity = Math.min(1, 0.7 * pk * (0.8 + 0.4 * noise1(t * 11, 6)))
        splash.scale.set(380 + 80 * noise1(t * 9, 7), 260 + 60 * noise1(t * 8, 8), 1)
        // glows
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8) * (0.85 + 0.15 * pk))
        pitGlow.set(C, 0.35 * pk)
        fLGlow.set(C, 0.3 * fLk)
        fRGlow.set(C, 0.22 * fRk)
        for (const { m, f } of farGlow) m.material.opacity = 0.55 * flicker(t * 0.6, f.seed, 0.4)
        // embers: the furnace on the speaker's side throws more
        embersL.update(t, { wind: 0.15 })
        embersR.update(t, { wind: -0.1 })
        sparks.update(t, { wind: 0.2 })
        drift.update(t, { wind: 0.25 })
        embersL.points.geometry.setDrawRange(0, Math.round(220 * Math.min(1, 0.45 + 0.55 * (level?.ding ?? 0)) * Math.min(1, eI)))
        embersR.points.geometry.setDrawRange(0, Math.round(160 * Math.min(1, 0.45 + 0.55 * (level?.yi ?? 0)) * Math.min(1, eI)))
        embersL.mat.opacity = 0.9 * Math.min(1, eI)
        embersR.mat.opacity = 0.9 * Math.min(1, eI)
        sparks.mat.opacity = 0.9 * pI * Math.min(1, eI)
        drift.mat.opacity = 0.5 * Math.min(1, eI)
        // smoke: puffs rise, swell and fade, lit warm from below, grey above
        for (const p of smoke) {
          const u = (p.ph + t * p.sp) % 1
          const h = 2600 * u
          p.s.position.set(p.x + 300 * Math.sin(t * 0.3 + p.w) * u + 200 * u, p.y + h, p.z + 120 * Math.cos(t * 0.25 + p.w))
          const sz = (500 + 1500 * u) * p.sc
          p.s.scale.set(sz, sz, 1)
          p.m.opacity = 0.26 * smI * Math.sin(Math.PI * u) * (p.si === 0 ? 1 : 0.8)
          Ck.set('#ff7a30').lerp(Cw.set('#2a2626'), Math.min(1, u * 3))
          p.m.color.copy(Ck).multiplyScalar(0.4)
        }
      },
      dispose() {},
    }
  },
}
