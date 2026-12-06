// diviners-yard — the royal diviners' workshop yard at Yin, at night: home of
// "The Crack Report". Oracle bones are cleaned, hollowed, cracked over the fire,
// read, incised and archived here. A tamped-loess yard under an open night sky;
// a timber-and-thatch shed of bone racks down the left; the fire pit with
// glowing hardwood brands (the warm source); a low carving table where YI
// stands on a stack of plastrons (with the in-tray and the out-tray); tribute
// baskets of fresh shells; storage pits where used bones are archived; and,
// behind the hosts, the RESULTS BOARD — a rack of hung plastrons scored 吉 / 凶
// like election night. Its big centre plastron cracks along its 卜 on loud
// syllables (a pure function of the loudness state and t).
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, materials, particles, flicker, noise1, radialTexture, rng, DEG } from '../set-kit.js'
import { PLASTRON, SCAPULA, slab } from './diviners-yard/bones.js'
import * as T from './diviners-yard/textures.js'

const ss = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

export default {
  id: 'diviners-yard',
  title: "The diviners' yard at night — the Crack Report newsroom",

  look: {
    exposure: 0.92, bg: '#05070d', fogNear: 1.7, fogFar: 7.5,
    key: '#ffd8b0', keyI: 4.7, keySoft: 5, fill: '#9aaed6', fillI: 0.85, rim: '#a6b8dc', rimI: 2.4,
    accent: '#ff9448', accentI: 1.2, sky: '#1e2638', ground: '#120c08', ambI: 0.34, env: 1,
    lamp: '#ffaa58', lampI: 1.1, flicker: 0.16, wallGlow: '#9a5626', wallGlowI: 0.45,
    wall: '#584a3a', floor: '#3c3226', lacquer: '#1c140e', trim: '#7a1d12',
    saturate: 1.05, contrast: 1.08, brightness: 1, vignette: 0.42,
    // this set's own fields (blend through look keyframes)
    fire: 1, sparks: 1, skyI: 1, bone: '#f4eee2', crack: 1,
  },

  // YI stands on a stack of plastrons on the low carving table (together exactly the riser height,
  // so clip 01's hand-aimed YI framings still land); DING stands on the yard floor.
  staging: () => ({}),

  shots: (L) => ({
    // the results board over the hosts' heads
    'board': { target: [L.ding.base.x * 0.2 + L.yi.base.x * 0.4, 1500, -1100], azimuth: -6, elevation: 6, w: 2600, h: 1500, fov: 30 },
    'fire': { target: [L.ding.base.x - 1000, 500, -900], azimuth: 18, elevation: 8, w: 1800, h: 1100, fov: 32 },
  }),

  safe: () => ({ min: [-7000, 60, -2800], max: [9000, 7000, 14000] }),

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer, { tint: '#fff2e6' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const R0 = rng('diviners-yard')
    const z0 = Math.min(d.base.z, y.base.z)

    // ------------------------------------------------------------ materials
    const tx = {
      ground: T.groundTexture(), earth: T.rammedEarthTexture(), thatch: T.thatchTexture(), weave: T.weaveTexture(),
      coals: T.coalsTexture(), flame: T.flameTexture(), sky: T.skyTexture(),
      pl: { fresh: T.plastronTexture('fresh', 1), prepared: T.plastronTexture('prepared', 1), cracked: [1, 2, 3].map((s) => T.plastronTexture('cracked', s)), ji: T.plastronTexture('ji', 1), xiong: T.plastronTexture('xiong', 1) },
      sc: [1, 2].map((s) => T.scapulaTexture('cracked', s)).concat([T.scapulaTexture('prepared', 3)]),
      carapace: [1, 2].map((s) => T.carapaceTexture(s)),
    }
    tx.ground.repeat.set(0.0011, 0.0011)
    const bone = (map, rough = 0.62) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: rough, metalness: 0, envMapIntensity: 0.35 })
    const boneMats = []
    const B = (map) => {
      const m = bone(map)
      boneMats.push(m)
      return m
    }
    const mat = {
      floor: new THREE.MeshStandardMaterial({ map: tx.ground, color: '#4a3b2a', roughness: 0.97, metalness: 0, envMapIntensity: 0.15 }),
      wall: new THREE.MeshStandardMaterial({ map: tx.earth, color: '#6a5842', roughness: 0.98, metalness: 0, envMapIntensity: 0.12 }),
      timber: materials.matte('#3a2618', 0.85, 0.2),
      timberDark: materials.matte('#24170e', 0.9, 0.15),
      thatch: new THREE.MeshStandardMaterial({ map: tx.thatch, color: '#b8a080', roughness: 1, metalness: 0, envMapIntensity: 0.1, side: THREE.DoubleSide }),
      weave: new THREE.MeshStandardMaterial({ map: tx.weave, color: '#ffffff', roughness: 0.9, metalness: 0, envMapIntensity: 0.15, side: THREE.DoubleSide }),
      char: materials.matte('#140d09', 1, 0.1),
      cord: materials.matte('#5a4630', 0.9, 0.1),
      pit: new THREE.MeshStandardMaterial({ map: tx.earth, color: '#3a2e22', roughness: 1, metalness: 0, envMapIntensity: 0.05, side: THREE.BackSide }),
      black: new THREE.MeshBasicMaterial({ color: '#020202' }),
      bronze: materials.bronze('#7a5a34'),
      cinnabar: materials.cinnabar('#a3281a'),
      soot: materials.matte('#121010', 0.6, 0.3),
      pot: materials.matte('#5a4434', 0.8, 0.2),
      lacquer: materials.lacquer('#1c140e'),
      silhouette: new THREE.MeshBasicMaterial({ color: '#020309', fog: false }),
    }
    const mPl = {
      fresh: B(tx.pl.fresh), prepared: B(tx.pl.prepared), cracked: tx.pl.cracked.map(B), ji: B(tx.pl.ji), xiong: B(tx.pl.xiong),
    }
    const mSc = tx.sc.map(B)
    const mCar = tx.carapace.map((map) => new THREE.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0, envMapIntensity: 0.5 }))

    // shared bone geometries (unit size 1 mm long → scale per mesh)
    const gPl = slab(PLASTRON, 0.86, 1, 0.05, { curve: 0.04 })
    const gPlFlat = slab(PLASTRON, 0.86, 1, 0.06)
    const gSc = slab(SCAPULA, 1, 1, 0.035, { curve: 0.05 })
    const bones = (geo, m, l, x, yy, z, rx, ry, rz, shadow = false, parent = root) => {
      const mesh = new THREE.Mesh(geo, m)
      mesh.scale.setScalar(l)
      mesh.position.set(x, yy, z)
      mesh.rotation.set(rx, ry, rz, 'YXZ')
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      parent.add(mesh)
      return mesh
    }
    const pick = (arr) => arr[(R0() * arr.length) | 0]

    // ------------------------------------------------------------ the yard floor (with holes for the archive pits)
    const pits = [
      { x: cx + span * 1.3, z: z0 - 2150, r: 620 },
      { x: cx + span * 2.2, z: z0 - 3000, r: 520 },
    ]
    const gs = new THREE.Shape()
    gs.moveTo(-20000, -20000); gs.lineTo(20000, -20000); gs.lineTo(20000, 20000); gs.lineTo(-20000, 20000); gs.closePath()
    for (const p of pits) {
      const h = new THREE.Path()
      h.absarc(p.x, -p.z, p.r, 0, Math.PI * 2, true)
      gs.holes.push(h)
    }
    const floor = add(new THREE.ShapeGeometry(gs, 48), mat.floor, 0, 0, 0, false)
    floor.rotation.x = -Math.PI / 2

    // ------------------------------------------------------------ night sky, stars, the far city
    const skyMat = new THREE.MeshBasicMaterial({ map: tx.sky, side: THREE.BackSide, fog: false, depthWrite: false })
    const sky = new THREE.Mesh(new THREE.SphereGeometry(26000, 32, 24), skyMat)
    sky.position.set(cx, 0, 0)
    sky.renderOrder = -10
    root.add(sky)
    {
      const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
      const rs = rng('stars')
      for (let i = 0; i < n; i++) {
        const az = rs() * Math.PI * 2, el = (6 + 84 * Math.pow(rs(), 0.8)) * DEG, rr = 24000
        pos.set([cx + Math.sin(az) * Math.cos(el) * rr, Math.sin(el) * rr, Math.cos(az) * Math.cos(el) * rr], i * 3)
        const b = 0.25 + 0.75 * Math.pow(rs(), 3), warm = rs() * 0.2
        col.set([b * (0.85 + warm), b * 0.9, b * (1.05 - warm)], i * 3)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true, opacity: 0.9 }))
      stars.renderOrder = -9
      stars.frustumCulled = false
      root.add(stars)
    }
    // halls of the palace-temple district on their rammed-earth platforms, black against the sky
    const halls = []
    for (const [hx, hz, w, dd, h] of [[-5200, -10500, 5200, 2600, 3000], [1800, -12500, 7500, 3000, 3600], [8200, -10000, 4200, 2400, 2700], [-12000, -12000, 6000, 2600, 3000]]) {
      const plat = add(new THREE.BoxGeometry(w, 900, dd), mat.silhouette, hx, 450, hz, false)
      const body = add(new THREE.BoxGeometry(w * 0.9, h * 0.45, dd * 0.8), mat.silhouette, hx, 900 + h * 0.22, hz, false)
      const roof = add(new THREE.ConeGeometry(1, 1, 4, 1), mat.silhouette, hx, 900 + h * 0.45 + h * 0.3, hz, false)
      roof.rotation.y = Math.PI / 4
      roof.scale.set(w * 0.62, h * 0.6, dd * 0.75)
      halls.push(plat, body, roof)
      for (const o of [plat, body, roof]) o.receiveShadow = false
    }
    // the moon, low behind-right (motivates the cool rim and fill)
    {
      const az = 150 * DEG, el = 15 * DEG, rr = 23000
      const mp = new THREE.Vector3(cx + Math.sin(az) * Math.cos(el) * rr, Math.sin(el) * rr, Math.cos(az) * Math.cos(el) * rr)
      const moon = new THREE.Mesh(new THREE.CircleGeometry(260, 32), new THREE.MeshBasicMaterial({ color: '#e8eef6', fog: false }))
      const mhalo = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(200,215,240,0.5)'], [0.15, 'rgba(150,170,210,0.18)'], [1, 'rgba(100,120,170,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
      for (const m of [moon, mhalo]) {
        m.position.copy(mp)
        m.lookAt(cx, 800, 0)
        m.renderOrder = -8
        root.add(m)
      }
    }
    // a lit doorway far off (someone else is up late)
    const door = add(new THREE.PlaneGeometry(260, 520), new THREE.MeshBasicMaterial({ color: '#ff9a48', fog: false }), 1500, 1150, -12500 + 1210, false)
    door.receiveShadow = false

    // ------------------------------------------------------------ the enclosure wall at the back of the yard
    const backZ = z0 - 5200
    {
      const len = 16000, h = 1250
      const w = add(new THREE.BoxGeometry(len, h, 500), mat.wall, cx + 2400, h / 2, backZ - 250, false)
      const t2 = tx.earth.clone()
      t2.needsUpdate = true
      t2.repeat.set(len / 1600, h / 1600)
      w.material = mat.wall.clone()
      w.material.map = t2
      mat.backWall = w.material
      // a thatch coping on the wall top
      const cap = add(new THREE.BoxGeometry(len + 200, 120, 760), mat.thatch, cx + 2400, h + 40, backZ - 250, false)
      cap.rotation.z = 0
    }

    // the east wall of the yard, with the gate the tribute comes in by
    const eastX = cx + 5200, gateZ = z0 - 1700
    {
      const h = 1250, gw = 1400
      const seg = (za, zb) => {
        const w = add(new THREE.BoxGeometry(500, h, zb - za), mat.backWall, eastX + 250, h / 2, (za + zb) / 2, false)
        add(new THREE.BoxGeometry(760, 120, zb - za + 200), mat.thatch, eastX + 250, h + 40, (za + zb) / 2, false)
        return w
      }
      seg(backZ - 500, gateZ - gw / 2)
      seg(gateZ + gw / 2, z0 + 4000)
      for (const s of [-1, 1]) add(new THREE.CylinderGeometry(90, 100, 2300, 10), mat.timber, eastX + 20, 1150, gateZ + s * (gw / 2 + 60), false)
      add(new THREE.BoxGeometry(240, 180, gw + 600), mat.timberDark, eastX + 20, 2330, gateZ, false)
      // the delivery: baskets of shells stacked just inside the gate
      for (const [dx, dz, k] of [[-500, -350, 0], [-520, 280, 1], [-950, -60, 2]]) {
        add(new THREE.CylinderGeometry(260, 200, 380, 18, 1, true), mat.weave, eastX + dx, 190, gateZ + dz)
        add(new THREE.CircleGeometry(200, 18).rotateX(-Math.PI / 2), mat.weave, eastX + dx, 3, gateZ + dz, false)
        for (let j = 0; j < 4; j++) {
          const c = add(new THREE.SphereGeometry(135, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), mCar[(j + k) % 2], eastX + dx + (j ? Math.cos(j * 2.1) * 110 : 0), 330 + (j ? 0 : 60), gateZ + dz + (j ? Math.sin(j * 2.1) * 110 : 0), false)
          c.scale.set(1, 0.45, 1.25)
          c.rotation.set(0.2 * Math.sin(j * 3 + k), j * 1.7 + k, 0.2 * Math.cos(j * 5 + k))
        }
      }
    }

    // ------------------------------------------------------------ the shed along the left side
    const shedX = cx - span * 1.25 // front post line (faces +X, into the yard)
    const shedZ0 = z0 - 3400, shedZ1 = z0 - 300
    const shedD = 1700
    {
      const n = 5
      for (let k = 0; k < n; k++) {
        const z = shedZ0 + ((shedZ1 - shedZ0) * k) / (n - 1)
        add(new THREE.CylinderGeometry(70, 85, 2300, 10), mat.timber, shedX, 1150, z, false)
        add(new THREE.CylinderGeometry(70, 85, 2800, 10), mat.timber, shedX - shedD, 1400, z, false)
      }
      add(new THREE.BoxGeometry(140, 160, shedZ1 - shedZ0 + 300), mat.timberDark, shedX, 2280, (shedZ0 + shedZ1) / 2, false)
      // back wall of the shed (rammed earth) and the thatched roof sloping down toward the yard
      const bw = add(new THREE.BoxGeometry(260, 2700, shedZ1 - shedZ0 + 600), mat.wall, shedX - shedD - 130, 1350, (shedZ0 + shedZ1) / 2, false)
      void bw
      const rise = 700, run = shedD + 700
      const roofLen = Math.hypot(rise, run)
      const roof = add(new THREE.BoxGeometry(roofLen, 140, shedZ1 - shedZ0 + 900), mat.thatch, shedX - shedD / 2 + 150, 2400 + rise / 2, (shedZ0 + shedZ1) / 2, false)
      roof.rotation.z = -Math.atan2(rise, run)
      // inside: racks of scapulae standing on rails, and piles of plastrons on the floor
      for (const ry of [180, 1050]) {
        add(new THREE.BoxGeometry(70, 70, shedZ1 - shedZ0), mat.timberDark, shedX - shedD + 260, ry + 820, (shedZ0 + shedZ1) / 2, false)
        add(new THREE.BoxGeometry(260, 50, shedZ1 - shedZ0), mat.timberDark, shedX - shedD + 220, ry, (shedZ0 + shedZ1) / 2, false)
        for (let z = shedZ0 + 120; z < shedZ1 - 80; z += 150 + R0() * 60) {
          const l = 640 + R0() * 160
          bones(gSc, pick(mSc), l, shedX - shedD + 330 + R0() * 40, ry + 25 + l / 2, z, -0.2 - R0() * 0.1, Math.PI / 2 - 0.25 + R0() * 0.5, (R0() - 0.5) * 0.12)
        }
      }
      // floor piles of cleaned plastrons
      for (const [px, pz, nPile] of [[shedX - 700, shedZ0 + 700, 14], [shedX - 1100, shedZ0 + 1500, 10], [shedX - 600, shedZ1 - 600, 12]]) {
        for (let k = 0; k < nPile; k++) bones(gPlFlat, k % 3 ? mPl.prepared : pick(mPl.cracked), 380 + R0() * 60, px + (R0() - 0.5) * 50, 14 + k * 24, pz + (R0() - 0.5) * 50, -Math.PI / 2, R0() * 6.28, 0)
      }
    }

    // ------------------------------------------------------------ the fire pit
    const fp = { x: cx - span * 0.78, z: z0 - 1050 }
    const fire = {}
    {
      const rim = add(new THREE.TorusGeometry(470, 110, 10, 36), mat.wall, fp.x, 30, fp.z, false)
      rim.rotation.x = -Math.PI / 2
      rim.scale.z = 0.45
      const coalMat = new THREE.MeshBasicMaterial({ map: tx.coals, color: '#ffffff', fog: false })
      const coals = add(new THREE.CircleGeometry(440, 32), coalMat, fp.x, 22, fp.z, false)
      coals.rotation.x = -Math.PI / 2
      fire.coalMat = coalMat
      // hardwood brands laid in a star, their inner ends glowing
      fire.tips = []
      const tipMat = new THREE.MeshBasicMaterial({ color: '#ff7a24', fog: false })
      fire.tipMat = tipMat
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + 0.3, L = 760 + R0() * 200
        const g = new THREE.Group()
        g.position.set(fp.x + Math.cos(a) * 120, 60, fp.z + Math.sin(a) * 120)
        g.rotation.y = -a
        g.rotation.z = 0.12
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(30, 34, L, 8), mat.char)
        stick.rotation.z = Math.PI / 2
        stick.position.x = L / 2
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(31, 31, 160, 8), tipMat)
        tip.rotation.z = Math.PI / 2
        tip.position.x = 70
        g.add(stick, tip)
        root.add(g)
      }
      // flame tongues (crossed additive cards) — scaled per frame by a pure flicker of t
      fire.flames = []
      const flameMat = new THREE.MeshBasicMaterial({ map: tx.flame, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })
      fire.flameMat = flameMat
      for (let k = 0; k < 7; k++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), flameMat)
        const a = (k / 7) * Math.PI, r = k ? 90 + R0() * 120 : 0
        m.position.set(fp.x + Math.cos(a * 2.3) * r, 30, fp.z + Math.sin(a * 2.3) * r)
        m.rotation.y = a
        m.userData = { s: k ? 0.55 + R0() * 0.4 : 1, seed: k * 3.1 }
        root.add(m)
        fire.flames.push(m)
      }
      // warm halo and the pit's light
      fire.halo = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,190,110,0.85)'], [0.25, 'rgba(255,130,50,0.3)'], [1, 'rgba(255,100,30,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
      fire.halo.position.set(fp.x, 420, fp.z + 60)
      root.add(fire.halo)
      fire.light = new THREE.PointLight('#ff8a3a', 0, 9000, 2)
      fire.light.position.set(fp.x, 650, fp.z)
      root.add(fire.light)
      // spare brands leaning on a timber trestle by the pit, and a plastron warming against the rim
      add(new THREE.BoxGeometry(60, 60, 700), mat.timberDark, fp.x - 650, 380, fp.z - 250, false)
      for (let k = 0; k < 5; k++) {
        const s = add(new THREE.CylinderGeometry(26, 30, 1100, 7), mat.char, fp.x - 820 + k * 20, 430, fp.z - 520 + k * 140, false)
        s.rotation.z = -0.5
      }
      bones(gPl, mPl.prepared, 420, fp.x + 380, 170, fp.z + 420, -0.45, -0.5, 0)
    }
    const sparks = particles(root, { n: 240, seed: 'yard-sparks', box: { min: [fp.x - 260, 250, fp.z - 260], max: [fp.x + 260, 3600, fp.z + 260] }, size: 30, color: '#ffb468', speed: 420, drift: 150 })
    const ash = particles(root, { n: 120, seed: 'yard-ash', box: { min: [cx - span * 1.6, 0, z0 - 3200], max: [cx + span * 1.6, 2600, z0 - 400] }, size: 9, color: '#ff9a50', opacity: 0.5, speed: 70, drift: 90 })

    // ------------------------------------------------------------ the results board (behind the hosts)
    // It is centred on the gap between the hosts as seen from the wide, so the headline plastron
    // (hung low on a long cord) shows between their heads and the rows ride just above them.
    const bz = z0 - 2500
    const gapX = (d.extentR + y.extentL) / 2
    const bx = cx + (gapX - cx) * (3100 - bz) / 3100
    const board = { swing: [], mats: new Map() }
    // the board's bones sit a stop under the rest so they never out-shine the faces in front of them
    const boardMat = (m) => board.mats.get(m) || board.mats.set(m, m.clone()).get(m)
    {
      const half = 1350, topY = 2250, midY = 1720
      for (const s of [-1, 1]) add(new THREE.CylinderGeometry(75, 90, 2700, 10), mat.timber, bx + s * half, 1350, bz, false)
      add(new THREE.BoxGeometry(half * 2 + 420, 150, 150), mat.timberDark, bx, topY, bz, false)
      add(new THREE.BoxGeometry(half * 2 + 120, 110, 120), mat.timberDark, bx, midY, bz, false)
      // the tally pegs on the top beam: cinnabar for 吉, black for 凶 (the running count)
      const pegG = new THREE.CylinderGeometry(22, 22, 110, 8)
      for (let k = 0; k < 7; k++) add(pegG, mat.cinnabar, bx - half + 160 + k * 70, topY + 95, bz + 40, false)
      for (let k = 0; k < 4; k++) add(pegG, mat.soot, bx + half - 160 - k * 70, topY + 95, bz + 40, false)
      const hang = (x, top, l, m, k, cordL = 70) => {
        const pivot = new THREE.Group()
        pivot.position.set(x, top, bz + 70)
        root.add(pivot)
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, cordL, 5), mat.cord)
        cord.position.y = -cordL / 2
        pivot.add(cord)
        const p = bones(gPl, boardMat(m), l, 0, -cordL - l / 2, 0, 0, (R0() - 0.5) * 0.2, 0, false, pivot)
        board.swing.push({ pivot, ph: R0() * 6.28, a: (0.018 + R0() * 0.02) * (70 / cordL) ** 0.5, w: (0.5 + R0() * 0.4) * (70 / cordL) ** 0.3, k })
        return p
      }
      const top = [mPl.ji, mPl.cracked[0], mPl.xiong, mPl.ji, mPl.cracked[2], mPl.ji]
      top.forEach((m, k) => hang(bx + (k - 2.5) * 430, topY - 75, 380, m, k))
      const mid = [mPl.xiong, mPl.ji, mPl.ji, null, mPl.xiong, mPl.ji, mPl.cracked[0]]
      mid.forEach((m, k) => m && hang(bx + (k - 3) * 380, midY - 55, 330, m, k + 6))
      // the headline plastron: big, hung low between the hosts' heads
      board.big = hang(bx, midY - 55, 560, mPl.cracked[1], 13, 260)
    }
    // the reactive crack on the headline plastron: a 卜 that glows out from the burn spot
    const crack = { segs: [] }
    {
      const P = board.big // unit-scaled mesh (scale = 600)
      const g = new THREE.Group()
      g.position.copy(P.position)
      g.rotation.copy(P.rotation)
      g.scale.copy(P.scale)
      P.parent.add(g)
      const glowMat = new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
      const darkMat = new THREE.MeshBasicMaterial({ color: '#2a1a0e', fog: false })
      crack.glowMat = glowMat
      const seg = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
      // polyline paths in unit plastron coords: [points], start fraction of the total propagation
      const paths = [
        { pts: [[0.13, 0.2], [0.14, 0.12], [0.12, 0.03], [0.15, -0.06], [0.13, -0.15], [0.16, -0.24]], w: 0.008, start: 0 }, // the long crack
        { pts: [[0.135, 0.08], [0.07, 0.1], [0.02, 0.085], [-0.05, 0.11], [-0.12, 0.1]], w: 0.007, start: 0.2 }, // the branch (卜)
        { pts: [[0.02, 0.085], [-0.01, 0.15], [-0.04, 0.2]], w: 0.004, start: 0.55 },
        { pts: [[0.15, -0.06], [0.22, -0.1], [0.27, -0.08]], w: 0.004, start: 0.5 },
        { pts: [[-0.05, 0.11], [-0.09, 0.04], [-0.13, -0.02]], w: 0.004, start: 0.7 },
      ]
      const zf = 0.05 / 2 + 0.012 // just proud of the front face
      for (const path of paths) {
        let acc = 0
        const lens = []
        for (let i = 1; i < path.pts.length; i++) {
          const l = Math.hypot(path.pts[i][0] - path.pts[i - 1][0], path.pts[i][1] - path.pts[i - 1][1])
          lens.push(l)
          acc += l
        }
        let s = 0
        for (let i = 1; i < path.pts.length; i++) {
          const [x0, y0] = path.pts[i - 1], [x1, y1] = path.pts[i]
          const ang = Math.atan2(y1 - y0, x1 - x0)
          const dark = new THREE.Mesh(seg, darkMat)
          dark.position.set(x0, y0, zf)
          dark.rotation.z = ang
          dark.scale.set(lens[i - 1], path.w * 0.6, 1)
          const glow = new THREE.Mesh(seg, glowMat)
          glow.position.set(x0, y0, zf + 0.002)
          glow.rotation.z = ang
          glow.renderOrder = 3
          g.add(dark, glow)
          // propagation window for this segment: [a, b] of the 0…1 crack progress
          const a = path.start + (1 - path.start) * 0.85 * (s / acc)
          s += lens[i - 1]
          const b = path.start + (1 - path.start) * 0.85 * (s / acc)
          crack.segs.push({ glow, len: lens[i - 1], w: path.w * 1.8, a, b })
        }
      }
      // the hot spot where the brand touched the hollow
      crack.spot = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,220,160,1)'], [0.3, 'rgba(255,140,60,0.5)'], [1, 'rgba(255,100,30,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
      crack.spot.position.set(0.135, 0.08, zf + 0.004)
      g.add(crack.spot)
    }

    // ------------------------------------------------------------ the carving table, YI's stack of plastrons
    const stackN = 5, stackT = 26
    const stackH = stackN * stackT
    const benchTop = Math.max(60, layout.riser - stackH)
    const bench = { x0: y.base.x - 380, x1: y.base.x + 820, d: 600 }
    const benchCx = (bench.x0 + bench.x1) / 2, benchZ = y.base.z - 40
    {
      const w = bench.x1 - bench.x0
      add(new THREE.BoxGeometry(w, 50, bench.d), mat.timber, benchCx, benchTop - 25, benchZ)
      add(new THREE.BoxGeometry(w + 8, 14, bench.d + 8), mat.timberDark, benchCx, benchTop - 44, benchZ, false)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(70, benchTop - 50, 70), mat.timberDark, benchCx + sx * (w / 2 - 60), (benchTop - 50) / 2, benchZ + sz * (bench.d / 2 - 60), false)
      // the stack under YI (big plastrons, each a little askew)
      const l = Math.max(440, (y.W * 1.15) / 0.72, y.D * 1.2)
      for (let k = 0; k < stackN; k++) {
        const m = bones(gPlFlat, k === stackN - 1 ? mPl.prepared : k % 2 ? pick(mPl.cracked) : mPl.prepared, l, y.base.x + (R0() - 0.5) * 24, benchTop + stackT * k + stackT / 2, y.base.z + (R0() - 0.5) * 24, -Math.PI / 2, y.yaw + Math.PI + (k - 2) * 0.16 + (R0() - 0.5) * 0.12, 0, true)
        m.scale.z = stackT / 0.06
      }
      // in-tray (fresh shells from the tribute) and out-tray (cracked, read and signed)
      const tray = (x, z, label) => {
        const t = add(new THREE.CylinderGeometry(230, 200, 70, 24, 1, true), mat.weave, x, benchTop + 35, z, false)
        add(new THREE.CircleGeometry(205, 24).rotateX(-Math.PI / 2), mat.weave, x, benchTop + 3, z, false)
        for (let k = 0; k < 4; k++) bones(gPlFlat, label === 'in' ? mPl.fresh : pick(mPl.cracked), 300, x + (R0() - 0.5) * 30, benchTop + 15 + k * 20, z + (R0() - 0.5) * 30, -Math.PI / 2, R0() * 6.28, 0)
        return t
      }
      tray(y.base.x + 430, benchZ + 80, 'in')
      tray(y.base.x + 640, benchZ - 120, 'out')
      // bronze knives and burins, brushes in a jar, cinnabar and soot in their dishes
      for (let k = 0; k < 3; k++) {
        const kn = add(new THREE.BoxGeometry(170 + k * 30, 4, 22), mat.bronze, y.base.x - 250 + k * 15, benchTop + 3, benchZ + 190 - k * 50, false)
        kn.rotation.y = 0.4 + k * 0.25
      }
      const jar = add(new THREE.CylinderGeometry(45, 55, 120, 16), mat.pot, y.base.x + 720, benchTop + 60, benchZ + 200, false)
      void jar
      for (let k = 0; k < 4; k++) {
        const br = add(new THREE.CylinderGeometry(5, 5, 240, 5), mat.timber, y.base.x + 720 + (k - 1.5) * 12, benchTop + 200, benchZ + 200 + (k % 2) * 10, false)
        br.rotation.z = (k - 1.5) * 0.12
      }
      for (const [dx, m] of [[250, mat.cinnabar], [330, mat.soot]]) {
        add(new THREE.CylinderGeometry(55, 45, 24, 18), mat.pot, y.base.x + dx, benchTop + 12, benchZ + 220, false)
        add(new THREE.CylinderGeometry(46, 46, 4, 18), m, y.base.x + dx, benchTop + 24, benchZ + 220, false)
      }
      // a scapula half-inscribed on the table, at the back
      bones(gSc, mSc[0], 520, y.base.x + 520, benchTop + 8, benchZ - 10, -Math.PI / 2, 1.2, 0)
    }

    // ------------------------------------------------------------ tribute baskets of fresh turtle shells
    {
      const baskets = [[y.base.x + 1250, z0 - 350, 1], [y.base.x + 1700, z0 - 850, 1.1], [y.base.x + 1050, z0 - 1000, 0.9]]
      for (const [x, z, s] of baskets) {
        add(new THREE.CylinderGeometry(270 * s, 210 * s, 380 * s, 20, 1, true), mat.weave, x, 190 * s, z)
        add(new THREE.CircleGeometry(210 * s, 20).rotateX(-Math.PI / 2), mat.weave, x, 3, z, false)
        for (let k = 0; k < 5; k++) {
          const a = R0() * 6.28, r = k ? 120 * s : 0
          const c = add(new THREE.SphereGeometry(140 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), pick(mCar), x + Math.cos(a) * r, 330 * s + (k ? 0 : 60 * s), z + Math.sin(a) * r, false)
          c.scale.set(1, 0.45, 1.25)
          c.rotation.set((R0() - 0.5) * 0.6, R0() * 6.28, (R0() - 0.5) * 0.6)
        }
      }
      // one basket's worth already spilled for counting
      for (let k = 0; k < 3; k++) {
        const c = add(new THREE.SphereGeometry(130, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), pick(mCar), y.base.x + 1500 + k * 230, 0, z0 - 150 - k * 120, false)
        c.scale.set(1, 0.45, 1.25)
        c.rotation.y = R0() * 6.28
      }
    }

    // ------------------------------------------------------------ the archive pits
    for (const p of pits) {
      const depth = 1600
      add(new THREE.CylinderGeometry(p.r, p.r * 0.92, depth, 32, 1, true), mat.pit, p.x, -depth / 2, p.z, false)
      add(new THREE.CircleGeometry(p.r, 24).rotateX(-Math.PI / 2), mat.black, p.x, -depth + 10, p.z, false)
      const lip = add(new THREE.TorusGeometry(p.r + 40, 60, 6, 32), mat.wall, p.x, 8, p.z, false)
      lip.rotation.x = -Math.PI / 2
      lip.scale.z = 0.35
      // archived bones heaped inside
      for (let k = 0; k < 18; k++) {
        const a = R0() * 6.28, r = R0() * p.r * 0.6
        bones(k % 3 ? gPl : gSc, k % 3 ? pick(mPl.cracked) : pick(mSc), 380 + R0() * 200, p.x + Math.cos(a) * r, -650 + R0() * 300, p.z + Math.sin(a) * r, -0.8 - R0() * 0.8, R0() * 6.28, (R0() - 0.5) * 0.6)
      }
    }
    // a notched-log ladder in the first pit
    {
      const p = pits[0]
      const lad = add(new THREE.CylinderGeometry(55, 60, 2400, 8), mat.timber, p.x - p.r * 0.35, 200, p.z + 100, false)
      lad.rotation.z = -0.32
      lad.rotation.x = -0.08
    }

    // ------------------------------------------------------------ practicals, glow, rig
    const contacts = contactShadows(root, layout)
    const wash = glowCard(root, { w: span * 3.4, h: span * 1.6, x: cx + span * 0.1, y: d.H * 0.9, z: backZ + 20 })
    const haze = glowCard(root, { w: 2400, h: 3200, x: fp.x, y: 1500, z: fp.z - 300 })
    const lamps = [
      oilLamp(root, { x: y.base.x + 1050, z: z0 - 620, seed: 4, material: mat.bronze, add }),
      oilLamp(root, { x: shedX - 900, z: shedZ1 - 1400, seed: 9, material: mat.bronze, add }),
      oilLamp(root, { x: pits[0].x - pits[0].r - 250, z: pits[0].z + 350, seed: 13, material: mat.bronze, add }),
      oilLamp(root, { x: pits[1].x + pits[1].r + 300, z: pits[1].z - 200, seed: 17, material: mat.bronze, add }),
      oilLamp(root, { x: eastX - 350, z: gateZ + 1000, seed: 23, material: mat.bronze, add }),
    ]
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    const boneCol = new THREE.Color()
    const flames = fire.flames

    return {
      contacts,
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        mat.backWall.color.set(L.wall)
        mat.lacquer.color.set(L.lacquer)
        boneCol.set(L.bone ?? '#f4eee2')
        for (const m of boneMats) m.color.copy(boneCol)
        for (const m of board.mats.values()) m.color.copy(boneCol).multiplyScalar(0.62)
        const F = L.fire ?? 1
        // fire: slow wander + faster gutter, plus a breath when someone is loud
        const loud = Math.max(level?.ding || 0, level?.yi || 0)
        const ff = flicker(t * 1.3, 21, 0.22)
        fire.light.intensity = F * 1.7e6 * ff
        fire.light.color.set('#ff9a4c')
        fire.coalMat.color.setScalar(F * (0.75 + 0.25 * ff))
        fire.tipMat.color.set('#ff7a24').multiplyScalar(F * (0.8 + 0.3 * flicker(t, 5, 0.4)))
        fire.halo.material.opacity = Math.min(1, F * 0.55 * ff)
        for (let i = 0; i < flames.length; i++) {
          const f = flames[i], u = f.userData
          const h = (420 + 360 * noise1(t * 3.1 + u.seed, 40 + i) + 160 * noise1(t * 9 + u.seed, 50 + i)) * u.s * F
          f.scale.set(260 * u.s * (0.85 + 0.15 * noise1(t * 6 + u.seed, 60 + i)), Math.max(1, h), 1)
          f.rotation.z = 0.12 * noise1(t * 2.2 + u.seed, 70 + i)
          f.visible = F > 0.01
        }
        sparks.update(t, { wind: 0.4 + 0.3 * noise1(t * 0.3, 3) })
        sparks.mat.opacity = 0.9 * (L.sparks ?? 1) * F
        ash.update(t, { wind: 0.2 })
        ash.mat.opacity = 0.35 * (L.sparks ?? 1) * F
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8) * (0.9 + 0.1 * ff))
        haze.set('#a04a18', 0.32 * F * ff)
        skyMat.color.setScalar(L.skyI ?? 1)
        for (const l of lamps) l.update(L, t)
        // the board sways a little in the night air
        for (const s of board.swing) s.pivot.rotation.z = s.a * Math.sin(t * s.w + s.ph) + 0.004 * Math.sin(t * 2.3 + s.k)
        // the Crack Report: on loud syllables the 卜 on the headline plastron glows out from the burn spot
        const C = L.crack ?? 1
        const p = ss(0.3, 0.85, loud) * C
        const shimmer = 0.85 + 0.15 * noise1(t * 23, 9)
        crack.glowMat.color.set('#ffb060').multiplyScalar((0.6 + 1.6 * p) * shimmer)
        for (const s of crack.segs) {
          const k = Math.min(1, Math.max(0, (p - s.a) / Math.max(1e-4, s.b - s.a)))
          s.glow.visible = k > 0.001
          s.glow.scale.set(s.len * k, s.w * (0.6 + 0.4 * p), 1)
        }
        crack.spot.visible = p > 0.01
        crack.spot.material.opacity = Math.min(1, p * 1.2) * shimmer
        crack.spot.scale.setScalar(0.6 + 0.8 * p)
      },
      dispose() {
        for (const t of [tx.ground, tx.earth, tx.thatch, tx.weave, tx.coals, tx.flame, tx.sky, tx.pl.fresh, tx.pl.prepared, ...tx.pl.cracked, tx.pl.ji, tx.pl.xiong, ...tx.sc, ...tx.carapace]) t.dispose()
      },
    }
  },
}
