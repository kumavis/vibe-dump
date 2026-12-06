// garage — "Bronze Valley": the garage workshop of a two-vessel foundry start-up at Yin.
//
// Start-up furniture, translated to 1200 BCE: the whiteboard is a grid of turtle plastrons and ox
// scapulae hung on cords (burn cracks, scratched roadmap, a hockey-stick growth curve incised and
// rubbed with cinnabar); the sticky notes are bamboo slips pegged up in three kanban columns; the
// standing desk is a rammed-earth bench with a clay model, mould sections and the cracked MVP (a
// little fangding that came out of the mould split, one leg off); the beanbags are grain sacks; the
// snack wall is a shelf of millet jars; a hand-painted silk banner (set option `banner`, `motto`)
// hangs over the board; YI stands on a packing crate. A banked furnace glows in the back-left corner
// and a plank door in the right-hand wall opens on daylight and the palace road.
//
// Light: the studio look's family — warm key front-left, cool soft fill, a warm glow pool on the
// wall behind the heads falling off into a dark warm room; two oil-lamp practicals (floor lamp
// left, bench lamp right); the furnace as a warm back-left accent; daylight through the door as a
// cool, low-key counterpoint far from the faces.
//
// Set parameters (state.params, keyframed under direction.set.params): furnace.flare 0…1 and
// door.open 0…1 (default 0.35: ajar, a blade of gold light), mvp.crack 0…1 (rim downward; default 1)
// and mvp.drip 0…1 (a bead of wine wells out and runs down; default 0). The AXE's mark is just inside the door
// (P.mark: x = cx + 2780, z = hostZ + 350, on the floor); shots `axe-door` and `axe` frame it.
//
// Options (direction.style.setOptions): banner (text, default "BRONZE VALLEY"), motto (small line
// under it, default none), crate (false → a plain riser).
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, particles, flicker, noise1, rng, radialTexture, clamp } from '../set-kit.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as F from './foundry/textures.js'
import * as G from './garage/textures.js'
import { buildMVP } from './garage/mvp.js'
import { buildStreet } from './garage/street.js'

const LOOK = {
  exposure: 0.9, bg: '#0c0a08', fogNear: 1.6, fogFar: 7,
  key: '#ffe0bf', keyI: 4.6, keySoft: 5, fill: '#c3cbd6', fillI: 0.9, rim: '#f0dcc4', rimI: 3.2,
  accent: '#ff7a2a', accentI: 0.9, sky: '#3a3631', ground: '#0c0b0a', ambI: 0.35, env: 1,
  lamp: '#ffb060', lampI: 1, flicker: 0.12, wallGlow: '#a35a24', wallGlowI: 0.5,
  wall: '#5e4c3c', floor: '#4a3c30', lacquer: '#0d0b0a', trim: '#7a1d12',
  saturate: 1.04, contrast: 1.06, brightness: 1, vignette: 0.38,
  // this set's own dials
  furnace: '#ff8436', daylight: '#ffcf94',
}

/** world x for a screen fraction sx (−1 left … +1 right) at depth z, as seen by the standard wide */
const SX = (cx, sx, z) => cx + sx * (2750 - z) * 0.477

const place = (L) => {
  const cx = (L.ding.extentL + L.yi.extentR) / 2
  const hostZ = (L.ding.base.z + L.yi.base.z) / 2
  const wallZ = hostZ - 1900
  return {
    cx, hostZ, wallZ,
    board: { x: cx + 230, y: 1010, z: wallZ + 40, w: 980, h: 460 },
    door: { x: cx + 3300, w: 860, h: 1850, z: hostZ + 350 }, // in the right-hand wall, facing the room
    mark: { x: cx + 3300 - 520, z: hostZ + 350 }, // the AXE's standing mark, just inside the door
    bench: { x: SX(cx, 1.0, hostZ - 700), z: hostZ - 700, w: 900, d: 460, h: 800 },
    furnace: { x: SX(cx, -0.93, wallZ + 520), z: wallZ + 520 },
  }
}

export default {
  id: 'garage',
  title: 'Bronze Valley: a two-vessel foundry start-up in a garage at Yin',
  look: LOOK,

  // cue-driven dials (direction.set.params): furnace.flare 0…1 (banked → roaring), door.open 0…1
  // (shut → wide open, daylight spilling across the floor)
  params: { furnace: { flare: 0 }, door: { open: 0.35 }, mvp: { crack: 1, drip: 0 } },

  // DING on the floor, YI on a packing crate exactly as tall as the default riser
  staging: (s) => ({ ding: { y: 0 }, yi: { y: s.riser } }),

  shots: (L) => {
    const P = place(L)
    const mid = L.ding.face.clone().lerp(L.yi.face, 0.5)
    const mvp = [P.bench.x - 120, P.bench.h + 150, P.bench.z + 60]
    return {
      // both faces with the oracle-bone roadmap hanging between and above the heads
      'board-two-shot': { target: [mid.x + 40, 740, mid.z], azimuth: 0, elevation: 2, w: 1900, h: 1070, fov: 30 },
      // the cracked minimum viable vessel on the bench (push in on it: { "shot": "mvp", "push": 0.4 })
      'mvp': { target: mvp, azimuth: 6, elevation: 10, w: 520, h: 292, fov: 28 },
      'mvp-wide': { target: [mvp[0] - 100, mvp[1] + 20, mvp[2]], azimuth: -16, elevation: 8, w: 1400, h: 790, fov: 30 },
      // from the left, past DING, to YI and the daylight door behind her
      'doorway': { target: [P.door.x - 1500, 850, P.door.z + 200], azimuth: -52, elevation: 3, w: 3000, h: 1690, fov: 32 },
      // the door itself (the herald's moment)
      'door': { target: [P.door.x - 300, 950, P.door.z + 350], azimuth: -50, elevation: 2, w: 2300, h: 1290, fov: 30 },
      // the AXE on his mark inside the door, the founders in the foreground (both turned toward him)
      'axe-door': { target: [(L.ding.face.x + P.mark.x) / 2 + 200, 700, (L.ding.base.z + P.mark.z) / 2 + 100], azimuth: -42, elevation: 5, w: 4300, h: 2420, fov: 34 },
      // the AXE alone on his mark
      'axe': { target: [P.mark.x - 60, 560, P.mark.z + 150], azimuth: -42, elevation: 3, w: 1800, h: 1100, fov: 30 },
      'furnace': { target: [P.furnace.x + 350, 560, P.furnace.z + 200], azimuth: 22, elevation: 8, w: 2700, h: 1520, fov: 30 },
    }
  },

  safe: (L) => {
    const P = place(L)
    return { min: [P.cx - 3000, 60, P.wallZ + 200], max: [P.cx + 3000, 2550, 9000] }
  },

  build({ renderer, scene, root, layout, options = {} }) {
    scene.environment = environment(renderer)
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('garage')
    const P = place(layout)
    const { wallZ, hostZ } = P
    const roomH = 2700

    // ---------------------------------------------------------------- materials
    const tx = {
      floor: F.earth({ seed: 'garage-floor', repeat: [8, 8], scorch: 0.5 }),
      wall: F.earth({ seed: 'garage-wall', layers: true, repeat: [4, 1] }),
      clay: F.clay({ seed: 'garage-clay', soot: 0.4 }),
      mould: F.clay({ seed: 'garage-mould', soot: 0.2, base: [178, 168, 152] }),
      furnace: F.clay({ seed: 'garage-furnace', soot: 1.1, base: [170, 122, 92] }),
      hemp: F.clay({ seed: 'hemp', soot: 0, base: [160, 140, 104] }),
      wood: F.wood({ seed: 'garage-wood' }),
      plank: F.wood({ seed: 'garage-plank', repeat: [1, 1] }),
      thatch: F.thatch({ seed: 'garage-thatch', repeat: [8, 2] }),
      molten: F.molten({ seed: 'garage-coals', streaks: false }),
      puff: F.puff({}),
    }
    tx.furnace.flipY = false
    const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, envMapIntensity: 0.25, ...o })
    const mat = {
      floor: std({ map: tx.floor, color: LOOK.floor }),
      wall: std({ map: tx.wall, color: LOOK.wall }),
      clay: std({ map: tx.clay, color: '#a8927c' }),
      mould: std({ map: tx.mould, color: '#8e887e' }),
      furnace: std({ map: tx.furnace, color: '#b49680' }),
      hemp: std({ map: tx.hemp, color: '#b8a888', roughness: 1 }),
      wood: std({ map: tx.wood, color: '#9a7c60', roughness: 0.82 }),
      plank: std({ map: tx.plank, color: '#a88a6a', roughness: 0.8 }),
      ceiling: std({ map: tx.thatch, color: '#4a3a2c', side: THREE.DoubleSide }),
      rope: std({ color: '#6a5438' }),
      bamboo: std({ color: '#c8b07a', roughness: 0.6, envMapIntensity: 0.4 }),
      bambooDark: std({ color: '#7a5a34', roughness: 0.6 }),
      pot: std({ map: tx.clay, color: '#8a8278', roughness: 0.75, envMapIntensity: 0.4 }),
      bronze: new THREE.MeshStandardMaterial({ color: '#8a6e4c', roughness: 0.48, metalness: 0.9, envMapIntensity: 1.2 }),
      char: std({ color: '#0e0c0b', roughness: 0.9 }),
    }
    const hot = (k = 1, map = tx.molten) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(2.4 * k, 1.3 * k, 0.5 * k), fog: false })
    const additive = (map, color = '#ffffff', opacity = 1) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })

    // ---------------------------------------------------------------- room: floor, back wall with a door, side walls, roof
    const floor = add(new THREE.PlaneGeometry(14000, 14000), mat.floor, cx, 0, 0, false)
    floor.rotation.x = -Math.PI / 2
    const D = P.door
    add(new THREE.BoxGeometry(10000, roomH, 300), mat.wall, cx, roomH / 2, wallZ - 150, false)
    // side walls; the right one has the door in it
    add(new THREE.BoxGeometry(300, roomH, 7000), mat.wall, cx - 3300, roomH / 2, wallZ + 3500, false)
    const zA = wallZ, zB = D.z - D.w / 2, zC = D.z + D.w / 2, zD = wallZ + 7000
    add(new THREE.BoxGeometry(300, roomH, zB - zA), mat.wall, D.x + 150, roomH / 2, (zA + zB) / 2, false)
    add(new THREE.BoxGeometry(300, roomH, zD - zC), mat.wall, D.x + 150, roomH / 2, (zC + zD) / 2, false)
    add(new THREE.BoxGeometry(300, roomH - D.h, D.w), mat.wall, D.x + 150, D.h + (roomH - D.h) / 2, D.z, false)
    const ceil = add(new THREE.PlaneGeometry(7000, 7000), mat.ceiling, cx, roomH, wallZ + 3500, false)
    ceil.rotation.x = Math.PI / 2
    for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(6800, 160, 180), mat.wood, cx, roomH - 120, wallZ + 300 + k * 900, false)
    // timber posts in the back corners and the door frame
    for (const px of [cx - 2700, cx + 2900]) add(new THREE.CylinderGeometry(90, 105, roomH, 10), mat.wood, px, roomH / 2, wallZ + 120, false)
    for (const sz of [-1, 1]) add(new THREE.BoxGeometry(200, D.h + 60, 110), mat.wood, D.x - 20, (D.h + 60) / 2, D.z + sz * (D.w / 2 + 40), false)
    add(new THREE.BoxGeometry(220, 130, D.w + 300), mat.wood, D.x - 20, D.h + 60, D.z, false)

    // ---------------------------------------------------------------- the door: plank leaf on a hinge, daylight and the palace road beyond
    const street = buildStreet(root, { x0: D.x + 300, z: D.z })
    const hinge = new THREE.Group() // hinged at the door's back edge; the leaf swings into the room
    hinge.position.set(D.x - 30, 0, D.z - D.w / 2 + 10)
    root.add(hinge)
    for (let k = 0; k < 5; k++) {
      const pw = D.w / 5 - 14
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw, D.h - 20, 50), mat.plank)
      p.position.set(10 + k * (D.w / 5) + pw / 2, (D.h - 20) / 2 + 5, 0)
      p.castShadow = p.receiveShadow = true
      hinge.add(p)
    }
    for (const by of [0.22, 0.78]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(D.w - 40, 90, 40), mat.wood)
      b.position.set(D.w / 2, D.h * by, -40)
      hinge.add(b)
    }
    // the AXE's mark: a worn reed mat just inside the threshold
    const M = P.mark
    const matGeo = new RoundedBoxGeometry(560, 16, 760, 1, 6)
    add(matGeo, std({ map: tx.thatch, color: '#8a7656' }), M.x, 8, M.z, false).rotation.y = 0.04
    // late-afternoon sun through the doorway: a low gold shaft raking across the floor, dust in it
    const sun = new THREE.SpotLight('#ffcf94', 0, 0, 0.38, 0.75, 0)
    sun.position.set(D.x + 2600, 1500, D.z + 150)
    sun.target.position.set(D.x - 2400, 0, D.z + 450)
    root.add(sun, sun.target)
    const sunPool = glowCard(root, { w: 4600, h: 1000, x: D.x - 2250, y: 3, z: D.z + 420 })
    sunPool.mesh.rotation.x = -Math.PI / 2
    sunPool.mesh.rotation.z = -0.1
    if (options.axeStandIn) {
      // review stand-in for the AXE (≈1 m): haft + blade + pale face disc, on the mark, turned to the room
      const ax = new THREE.Group()
      ax.position.set(P.mark.x, 0, P.mark.z)
      ax.rotation.y = -0.6
      root.add(ax)
      const bz = new THREE.MeshStandardMaterial({ color: '#7a7a5e', metalness: 0.8, roughness: 0.5, envMapIntensity: 1 })
      const parts = [new THREE.Mesh(new THREE.CylinderGeometry(30, 34, 520, 10), std({ color: '#5a4030' })), new THREE.Mesh(new THREE.BoxGeometry(520, 480, 50), bz), new THREE.Mesh(new THREE.CircleGeometry(150, 24), std({ color: '#e0d6c0' }))]
      parts[0].position.y = 260
      parts[1].position.y = 760
      parts[2].position.set(0, 760, 27)
      for (const m of parts) { m.castShadow = m.receiveShadow = true; ax.add(m) }
    }
    const dust = particles(root, { n: 140, seed: 'garage-dust', box: { min: [D.x - 1600, 100, D.z - 400], max: [D.x - 100, 1900, D.z + 500] }, size: 14, speed: -25, drift: 120, color: '#fff2dc', opacity: 0.5 })

    // ---------------------------------------------------------------- the door end of the room: lit, furnished
    // a wall-bracket oil lamp on the near side of the door: the warm key for whoever stands on the mat
    // (mirrors the hosts' key: theirs comes from front-left, his from front-right), the sky through the
    // doorway as a cool rim from behind his shoulder, and a warm bounce that lets the wall, planks,
    // floor and roof timbers at this end read.
    const lampZ = D.z + D.w / 2 + 420
    add(new THREE.BoxGeometry(160, 40, 220), mat.wood, D.x - 90, 1420, lampZ, false) // bracket
    add(new THREE.BoxGeometry(40, 260, 40), mat.wood, D.x - 30, 1300, lampZ, false)
    add(new THREE.CylinderGeometry(70, 40, 40, 14), mat.clay, D.x - 120, 1460, lampZ, false)
    const doorLamp = oilLamp(root, { x: D.x - 120, z: lampZ, y: 1440, stand: false, seed: 11, add })
    const axeKey = new THREE.SpotLight('#ffd2a0', 0, 0, 0.5, 0.8, 0)
    axeKey.position.set(D.x - 250, 1750, D.z + 1500)
    axeKey.target.position.set(P.mark.x, 520, P.mark.z)
    const skyRim = new THREE.SpotLight('#b8cdea', 0, 0, 0.45, 0.8, 0)
    skyRim.position.set(D.x + 900, 2100, D.z - 250)
    skyRim.target.position.set(P.mark.x - 100, 600, P.mark.z + 60)
    root.add(axeKey, axeKey.target, skyRim, skyRim.target)
    // the door lamp's own point light, reach extended, is the warm bounce for this end of the room
    doorLamp.light.distance = 6500
    // spear rack beyond the door (visitors leave their weapons at the door)
    const rackZ = D.z - D.w / 2 - 700
    for (const sz of [-1, 1]) add(new THREE.BoxGeometry(70, 1300, 70), mat.wood, D.x - 140, 650, rackZ + sz * 330, false)
    add(new THREE.BoxGeometry(70, 70, 760), mat.wood, D.x - 140, 1250, rackZ, false)
    add(new THREE.BoxGeometry(70, 70, 760), mat.wood, D.x - 140, 300, rackZ, false)
    const spearHead = new THREE.ConeGeometry(34, 220, 4)
    for (let k = 0; k < 3; k++) {
      const sz = rackZ - 220 + k * 220
      const shaft = add(new THREE.CylinderGeometry(16, 18, 2200, 7), mat.wood, D.x - 190, 1100, sz, false)
      shaft.rotation.z = -0.08
      const head = add(spearHead, std({ color: '#7a6a4a', metalness: 0.8, roughness: 0.45 }), D.x - 190 - 88, 2300, sz, false)
      head.scale.z = 0.3
      head.rotation.z = -0.08
    }
    // a big water jar with a dipper, and a pair of sandals left by the mat
    const jarP = [[0, 0], [120, 10], [210, 160], [230, 330], [180, 470], [130, 520], [140, 560]].map(([a, b2]) => new THREE.Vector2(a, b2))
    add(new THREE.LatheGeometry(jarP, 20), mat.pot, D.x - 330, 0, lampZ + 260)
    add(new THREE.CylinderGeometry(9, 9, 420, 6), mat.wood, D.x - 300, 600, lampZ + 230, false).rotation.z = 0.5
    for (const sz of [-1, 1]) {
      const sole = add(new RoundedBoxGeometry(110, 18, 270, 1, 8), std({ color: '#6a4a30', roughness: 0.8 }), P.mark.x - 420, 9, P.mark.z + 330 + sz * 70, false)
      sole.rotation.y = 0.3 + sz * 0.1
    }
    // "visitors sign in": a row of notched tally sticks pegged on the wall under the lamp
    for (let k = 0; k < 9; k++) {
      const st = add(new THREE.BoxGeometry(18, 200 + (k % 3) * 30, 14), k === 8 ? mat.bambooDark : mat.bamboo, D.x - 14, 1060, lampZ + 120 + k * 46, false)
      st.rotation.x = (r() - 0.5) * 0.1
    }

    // ---------------------------------------------------------------- the whiteboard: oracle bones on cords in a timber frame
    const B = P.board
    const ob = G.oracleBoard({})
    add(new THREE.PlaneGeometry(B.w, B.h), std({ map: ob.map, bumpMap: ob.bump, bumpScale: 3, color: '#8a7a68', roughness: 0.8 }), B.x, B.y, B.z + 12, false)
    for (const [w, h, x, yy] of [[B.w + 120, 60, B.x, B.y + B.h / 2 + 30], [B.w + 120, 60, B.x, B.y - B.h / 2 - 30], [60, B.h + 120, B.x - B.w / 2 - 30, B.y], [60, B.h + 120, B.x + B.w / 2 + 30, B.y]]) add(new THREE.BoxGeometry(w, h, 70), mat.wood, x, yy, B.z + 10, false)
    // a bone stylus and a fire-rod hanging from the frame (the "markers")
    add(new THREE.BoxGeometry(14, 220, 14), std({ color: '#d8ccb0' }), B.x + B.w / 2 - 80, B.y - B.h / 2 - 150, B.z + 60, false)
    add(new THREE.BoxGeometry(18, 260, 18), mat.char, B.x + B.w / 2 - 140, B.y - B.h / 2 - 170, B.z + 60, false).rotation.z = 0.12

    // ---------------------------------------------------------------- the banner (hand-painted silk) over the board
    const bannerTex = G.banner({ text: options.banner ?? 'BRONZE VALLEY', sub: options.motto ?? '' })
    const bw = 1700, bh = 1700 * (192 / 1024)
    const bannerGeo = new THREE.PlaneGeometry(bw, bh, 24, 1)
    const bp = bannerGeo.attributes.position
    for (let i = 0; i < bp.count; i++) bp.setZ(i, 18 * Math.sin((bp.getX(i) / bw) * Math.PI * 3)) // sags and ripples
    bannerGeo.computeVertexNormals()
    const bannerMesh = add(bannerGeo, std({ map: bannerTex, color: '#b8ac98', roughness: 0.85, side: THREE.DoubleSide }), B.x - 80, B.y + B.h / 2 + 70 + bh / 2, wallZ + 70, false)
    bannerMesh.rotation.z = -0.012
    for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(4, 4, 260, 4), mat.rope, bannerMesh.position.x + sx * (bw / 2 - 30), bannerMesh.position.y + bh / 2 + 120, wallZ + 60, false)

    // ---------------------------------------------------------------- kanban: bamboo slips pegged in three columns
    const kx0 = SX(cx, -0.8, wallZ) + 40
    const kTop = 1450
    const slipGeo = new THREE.BoxGeometry(46, 230, 8)
    const tagGeo = new THREE.BoxGeometry(170, 70, 14)
    const counts = [5, 3, 2] // to do · doing · done
    for (let c = 0; c < 3; c++) {
      const x = kx0 + c * 260
      add(tagGeo, mat.bambooDark, x, kTop + 40, wallZ + 20, false)
      for (let k = 0; k < counts[c]; k++) {
        const s = add(slipGeo, r() < 0.15 ? mat.bambooDark : mat.bamboo, x + ((k % 2) - 0.5) * 70 + (r() - 0.5) * 16, kTop - 160 - Math.floor(k / 2) * 260, wallZ + 18, false)
        s.rotation.z = (r() - 0.5) * 0.18
        add(new THREE.CylinderGeometry(7, 7, 30, 6), mat.wood, s.position.x, s.position.y + 105, wallZ + 30, false).rotation.x = Math.PI / 2
      }
    }

    // ---------------------------------------------------------------- the snack wall: a shelf of millet jars (left, low)
    const sh = { x: SX(cx, 0.74, wallZ), y: 1180, z: wallZ + 170, w: 900 }
    add(new THREE.BoxGeometry(sh.w, 50, 260), mat.plank, sh.x, sh.y, sh.z, false)
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(50, 200, 200), mat.wood, sh.x + sx * (sh.w / 2 - 60), sh.y - 120, sh.z - 20, false)
    const jarProfile = [[0, 0], [70, 5], [110, 70], [118, 150], [96, 220], [66, 245], [70, 265], [58, 270]].map(([a, b]) => new THREE.Vector2(a, b))
    const jarGeo = new THREE.LatheGeometry(jarProfile, 18)
    const lidGeo = new THREE.CylinderGeometry(76, 80, 22, 16)
    for (let k = 0; k < 4; k++) {
      const s = 0.85 + r() * 0.3
      const j = add(jarGeo, mat.pot, sh.x - sh.w / 2 + 130 + k * 210, sh.y + 25, sh.z + (r() - 0.5) * 40)
      j.scale.setScalar(s)
      if (k !== 2) add(lidGeo, mat.hemp, j.position.x, j.position.y + 270 * s + 8, j.position.z, false).scale.setScalar(s)
    }
    // the open one has a ladle in it
    add(new THREE.CylinderGeometry(8, 8, 300, 6), mat.wood, sh.x - sh.w / 2 + 130 + 2 * 210 + 30, sh.y + 330, sh.z, false).rotation.z = 0.35

    // ---------------------------------------------------------------- the furnace, banked, back-left corner
    const Fu = P.furnace
    const fProfile = [[0, 0], [440, 0], [430, 260], [360, 560], [240, 720], [150, 760], [120, 740]].map(([a, b]) => new THREE.Vector2(a, b))
    add(new THREE.LatheGeometry(fProfile, 26), mat.furnace, Fu.x, 0, Fu.z)
    const mouth = add(new THREE.CircleGeometry(130, 20, 0, Math.PI), hot(0.28), Fu.x + 40, 90, Fu.z + 432, false)
    mouth.scale.y = 1.2
    mouth.rotation.y = 0.12
    const top = add(new THREE.CircleGeometry(120, 18), hot(0.6), Fu.x, 745, Fu.z, false)
    top.rotation.x = -Math.PI / 2
    // a clay lip round the stoke-hole and a heap of charcoal in front: it reads as an opening, not an orb
    const lipArch = add(new THREE.TorusGeometry(140, 34, 8, 18, Math.PI), mat.furnace, Fu.x + 40, 60, Fu.z + 440, false)
    lipArch.rotation.y = 0.12
    for (let k = 0; k < 14; k++) {
      const c = add(new THREE.DodecahedronGeometry(30 + r() * 30, 0), mat.char, Fu.x + 40 + (r() - 0.5) * 300, 15 + r() * 25, Fu.z + 520 + r() * 160, false)
      c.rotation.set(r() * 3, r() * 3, r() * 3)
    }
    const fHalo = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), additive(radialTexture([[0, 'rgba(255,180,100,0.8)'], [0.3, 'rgba(255,120,40,0.25)'], [1, 'rgba(255,90,20,0)']])))
    fHalo.position.set(Fu.x + 40, 200, Fu.z + 470)
    root.add(fHalo)
    const fLight = new THREE.PointLight('#ff8436', 0, 6000, 2)
    fLight.position.set(Fu.x + 200, 420, Fu.z + 650)
    root.add(fLight)
    const fGlow = glowCard(root, { w: 2000, h: 1500, x: Fu.x + 300, y: 4, z: Fu.z + 800 })
    fGlow.mesh.rotation.x = -Math.PI / 2
    // bellows bag and a charcoal basket
    const bag = add(new THREE.SphereGeometry(190, 16, 10), std({ color: '#5a3c26', roughness: 0.7 }), Fu.x + 560, 120, Fu.z + 260)
    bag.scale.set(1.2, 0.55, 0.9)
    add(new THREE.CylinderGeometry(30, 34, 420, 8), mat.clay, Fu.x + 330, 150, Fu.z + 300).rotation.set(0, 0.6, Math.PI / 2)
    const basket = add(new THREE.CylinderGeometry(210, 170, 260, 14, 1, true), mat.hemp, Fu.x - 520, 130, Fu.z + 380)
    basket.material = mat.hemp
    add(new THREE.CircleGeometry(200, 14), mat.char, Fu.x - 520, 230, Fu.z + 380, false).rotation.x = -Math.PI / 2
    const embers = particles(root, { n: 90, seed: 'garage-embers', box: { min: [Fu.x - 150, 760, Fu.z - 150], max: [Fu.x + 200, 2500, Fu.z + 200] }, size: 30, speed: 260, drift: 120, color: '#ffa04a' })

    // ---------------------------------------------------------------- the standing desk: a rammed-earth bench with the MVP
    const Bn = P.bench
    add(new THREE.BoxGeometry(Bn.w, Bn.h - 60, Bn.d), std({ map: tx.wall, color: '#7a6450' }), Bn.x, (Bn.h - 60) / 2, Bn.z)
    add(new THREE.BoxGeometry(Bn.w + 80, 60, Bn.d + 60), mat.plank, Bn.x, Bn.h - 30, Bn.z)
    // clay model with its décor half carved (a face on it: the next product)
    const hf = F.halfFace({ seed: 'garage-model' })
    const model = add(new RoundedBoxGeometry(230, 260, 200, 1, 14), [mat.clay, mat.clay, mat.clay, mat.clay, std({ map: hf.color, bumpMap: hf.bump, bumpScale: 4, color: '#b49c84' }), mat.clay], Bn.x + 260, Bn.h + 130, Bn.z - 60)
    model.rotation.y = -0.25
    // mould sections leaning on it
    for (let k = 0; k < 2; k++) {
      const m = add(new RoundedBoxGeometry(200, 240, 50, 1, 8), mat.mould, Bn.x + 30 + k * 70, Bn.h + 118, Bn.z - 150 + k * 20)
      m.rotation.set(-0.25, 0.3 - k * 0.2, 0)
    }
    // the MVP: a freshly cast little fangding (see garage/mvp.js); its snapped-off leg lies beside it
    const mvp = buildMVP({})
    mvp.group.position.set(Bn.x - 120, Bn.h, Bn.z + 60)
    mvp.group.rotation.y = 0.35
    root.add(mvp.group)
    const looseLeg = add(new THREE.CylinderGeometry(15, 17, 56, 10), mvp.bronze, Bn.x + 40, Bn.h + 16, Bn.z + 170)
    looseLeg.rotation.set(0, 0.6, Math.PI / 2)
    // tools: bone knives, a scraper
    for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(140, 6, 14), std({ color: '#8a7e68' }), Bn.x - 330 + k * 30, Bn.h + 4, Bn.z + 160 - k * 12, false).rotation.y = 0.2 + k * 0.5

    // ---------------------------------------------------------------- beanbags: grain sacks slumped by the bench
    const sack = (x, z, s, ry) => {
      const g = new THREE.SphereGeometry(260, 20, 14)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const yy = p.getY(i)
        const sag = yy < 0 ? 1 + 0.25 * (-yy / 260) : 1 - 0.15 * (yy / 260)
        p.setXYZ(i, p.getX(i) * sag, yy * (yy < 0 ? 0.45 : 0.75), p.getZ(i) * sag)
      }
      g.computeVertexNormals()
      const m = add(g, mat.hemp, x, 120 * s, z)
      m.scale.setScalar(s)
      m.rotation.y = ry
      // tied neck
      const neck = add(new THREE.CylinderGeometry(30, 70, 90, 10), mat.hemp, x + 60 * s, 290 * s, z - 40 * s)
      neck.rotation.z = -0.5
      return m
    }
    sack(Bn.x + 120, Bn.z + 620, 1.0, 0.3)
    sack(Bn.x + 520, Bn.z + 420, 0.85, -0.6)

    // ---------------------------------------------------------------- YI's riser: a packing crate
    if (layout.riser > 1) {
      const CW = y.W * 1.5, CD = y.D * 1.6, CH = layout.riser
      if (options.crate === false) add(new THREE.BoxGeometry(CW, CH, CD), mat.plank, y.base.x, CH / 2, y.base.z)
      else {
        add(new THREE.BoxGeometry(CW - 40, CH - 20, CD - 40), std({ color: '#1a120c' }), y.base.x, CH / 2, y.base.z, false)
        const nSl = 3
        for (let k = 0; k < nSl; k++) {
          const sy = 10 + ((CH - 20) * (k + 0.5)) / nSl
          const sh2 = (CH - 20) / nSl - 18
          add(new THREE.BoxGeometry(CW, sh2, 24), mat.plank, y.base.x, sy, y.base.z + CD / 2 - 12)
          add(new THREE.BoxGeometry(24, sh2, CD), mat.plank, y.base.x - CW / 2 + 12, sy, y.base.z)
          add(new THREE.BoxGeometry(24, sh2, CD), mat.plank, y.base.x + CW / 2 - 12, sy, y.base.z)
        }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(60, CH, 60), mat.wood, y.base.x + sx * (CW / 2 - 30), CH / 2, y.base.z + sz * (CD / 2 - 30))
        add(new THREE.BoxGeometry(CW, 24, CD), mat.plank, y.base.x, CH - 12, y.base.z) // lid
      }
    }

    // ---------------------------------------------------------------- practicals, glow, rig
    const contacts = contactShadows(root, layout)
    const wash = glowCard(root, { w: span * 2.4, h: span * 1.4, x: cx + 60, y: d.H * 0.8, z: wallZ + 30 })
    const bronzeDark = new THREE.MeshStandardMaterial({ color: '#6b5132', roughness: 0.5, metalness: 0.9, envMapIntensity: 0.8 })
    const lamps = [
      oilLamp(root, { x: SX(cx, -0.74, hostZ - 550), z: hostZ - 550, seed: 7, material: bronzeDark, add }),
      oilLamp(root, { x: Bn.x + Bn.w / 2 - 90, z: Bn.z - 120, y: Bn.h, stand: false, scale: 1, seed: 3, material: bronzeDark, add }),
    ]
    // a little clay saucer under the bench flame
    add(new THREE.CylinderGeometry(70, 40, 40, 14), mat.clay, Bn.x + Bn.w / 2 - 90, Bn.h + 20, Bn.z - 120, false)
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    const Cf = new THREE.Color(), Cd = new THREE.Color()
    const mouthBase = mouth.material.color.clone(), topBase = top.material.color.clone()
    
    return {
      contacts,
      update(t, state) {
        const L = state.look
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        const prm = state.params || {}
        const flare = clamp(prm.furnace?.flare ?? 0, 0, 1)
        const door = clamp(prm.door?.open ?? 0.35, 0, 1)
        mvp.update(prm.mvp?.crack ?? 1, prm.mvp?.drip ?? 0)
        const loud = Math.max(state.level?.ding ?? 0, state.level?.yi ?? 0)
        // the furnace breathes, roars on a flare, and stirs a little when the room gets loud
        const fk = flicker(t, 41, 0.25) * (1 + 2.2 * flare + 0.2 * loud)
        Cf.set(L.furnace ?? '#ff8436')
        fLight.color.copy(Cf)
        fLight.intensity = 9e5 * fk
        fHalo.material.opacity = Math.min(1, 0.28 * fk)
        fGlow.set(Cf, 0.16 * fk)
        mouth.material.color.copy(mouthBase).multiplyScalar(0.8 + 0.2 * fk)
        top.material.color.copy(topBase).multiplyScalar(0.7 + 0.3 * fk)
        tx.molten.offset.set(t * 0.02, t * 0.015)
        embers.update(t, { wind: 0.1 })
        embers.points.geometry.setDrawRange(0, Math.round(90 * Math.min(1, 0.3 + 0.7 * flare + 0.3 * loud)))
        // the door swings in; daylight spills across the floor and catches the dust
        hinge.rotation.y = -Math.PI / 2 - door * 1.45
        sun.color.set(L.daylight ?? '#ffcf94')
        sun.intensity = 3.2 * door
        doorLamp.update(L, t, { boost: 3.2 })
        axeKey.intensity = 3.2 * flicker(t, 13, 0.06)
        skyRim.intensity = 1.2 + 2.6 * door
        sunPool.set('#ffc884', 0.8 * door)
        street.update(0.82 + 0.18 * door) // bright but warm, never pure white
        dust.update(t, { wind: 0.05 })
        dust.mat.opacity = 0.55 * door
        dust.points.visible = door > 0.02
        // the studio's warm pool on the wall, and the practicals
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8) * (1 + 0.25 * flare))
        for (const l of lamps) l.update(L, t)
        bannerMesh.rotation.x = 0.02 * noise1(t * 0.4, 9) * (0.3 + door) // a draught when the door is open
      },
    }
  },
}
