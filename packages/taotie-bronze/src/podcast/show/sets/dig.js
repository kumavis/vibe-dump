// dig — "Anyang, trench 7, dusk, after the team has gone home".
// A squared excavation trench cut 1.3 m into yellow-brown loess. The back section shows clean
// strata (natural loess, a Shang occupation layer, a band of rammed earth with its pounded
// courses, silt, plough soil, turf), two pit cuts scored round with a trowel and white context
// tags. DING stands half-freed in a block of packed earth; YI is up on a soil pedestal the
// excavators left standing (finds are), which brings her eye line up — with a 50 cm photo scale
// planted beside her. Find tags: "Find 1 (heavy)", "Find 2 (talkative)".
// Light: a work lamp left on in the trench throws a warm pool on the section behind the hosts (the
// studio's back-wall glow, motivated); two hurricane lanterns are the in-frame practicals; the
// key is the warm front-left key of the studio (a work light off-frame); the dusk sky gives a deep
// cool blue rim and fill. Moths round the lanterns, dust in the lamp beam, steam off the tea, and
// loose soil trickles from the section when DING gets loud.
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, materials, particles, flicker, noise1, hash2, rng, clamp, DEG } from '../set-kit.js'
import { sectionTexture, floorTexture, tagTexture, bandsTexture, planTexture } from './dig/textures.js'

const TD = 1100 // trench depth: the ground surface is at y = TD

export default {
  id: 'dig',
  title: 'Excavation trench at Anyang, at dusk',

  look: {
    exposure: 0.92, bg: '#0a0f1c', fogNear: 2.4, fogFar: 11,
    key: '#ffdcb6', keyI: 4.6, keySoft: 5, fill: '#aab4ca', fillI: 0.9, rim: '#86a4e8', rimI: 3.4,
    accent: '#ff7a2a', accentI: 0, sky: '#3a4356', ground: '#1c160e', ambI: 0.38,
    lamp: '#ffb060', lampI: 1.4, flicker: 0.18, wallGlow: '#9c5c2c', wallGlowI: 0.42,
    wall: '#a8916e', floor: '#8c7a5c', lacquer: '#0d0b0a', trim: '#7a1d12',
    saturate: 1.05, contrast: 1.07, vignette: 0.4,
    // the set's own fields (blend through look keyframes)
    skyI: 1, work: '#ffc890', workI: 1, dust: 1, trickle: 1,
  },

  // DING keeps his spot (packed earth round his legs is set geometry); YI stands on a soil
  // pedestal exactly as tall as the studio riser, so clip 01's hand-aimed YI framings still land.
  staging: () => ({}),

  shots: (L) => ({
    // a reveal from the lip of the trench, looking down at the two finds
    'trench-lip': { target: [(L.ding.base.x + L.yi.base.x) / 2, 420, 0], azimuth: -18, elevation: 34, w: 3000, h: 1700, fov: 34 },
  }),

  // the side walls are close: keep the camera inside the trench (or above it)
  safe: (L) => {
    const { cx } = stageMetrics(L)
    return { min: [cx - 2150, 60, Math.min(L.ding.base.z, L.yi.base.z) - 1350], max: [cx + 2250, 6000, 9000] }
  },

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer)
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('dig-dressing')
    const wallZ = Math.min(d.base.z, y.base.z) - 1800
    const xL = cx - 2250, xR = cx + 2350, zF = 9000
    const W = xR - xL

    // ------------------------------------------------------------ materials
    const sec = sectionTexture({ W, depth: TD, seed: 'dig-back', pits: [{ x0: 250, x1: 1050, top: 1030, bottom: 330, ash: true }, { x0: 3700, x1: 4250, top: 800, bottom: 520 }] })
    const side = sectionTexture({ W: 5000, depth: TD, seed: 'dig-side', pits: [{ x0: 1800, x1: 2600, top: 1030, bottom: 420 }], tags: false, repeat: true })
    const floorMap = floorTexture({ seed: 'dig-floor' })
    const mat = {
      wall: new THREE.MeshStandardMaterial({ map: sec.map, bumpMap: sec.bump, bumpScale: 3, roughness: 0.97, metalness: 0, envMapIntensity: 0.15 }),
      side: new THREE.MeshStandardMaterial({ map: side.map, bumpMap: side.bump, bumpScale: 3, roughness: 0.97, metalness: 0, envMapIntensity: 0.15 }),
      floor: new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.96, metalness: 0, envMapIntensity: 0.15 }),
      soil: new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.96, metalness: 0, envMapIntensity: 0.15 }),
      ground: materials.matte('#2a2219', 1, 0.05),
      wood: materials.matte('#5a4632', 0.8, 0.2),
      dark: materials.matte('#141210', 0.7, 0.3),
      rubber: materials.matte('#121212', 0.75, 0.25),
      tin: new THREE.MeshStandardMaterial({ color: '#7a2318', roughness: 0.55, metalness: 0.35, envMapIntensity: 0.6 }),
      steel: new THREE.MeshStandardMaterial({ color: '#8a8a86', roughness: 0.35, metalness: 0.9, envMapIntensity: 0.9 }),
      galv: new THREE.MeshStandardMaterial({ color: '#59605a', roughness: 0.6, metalness: 0.6, envMapIntensity: 0.5 }),
      tarp: new THREE.MeshStandardMaterial({ color: '#25486e', roughness: 0.8, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.2 }),
      foam: materials.matte('#24402f', 0.9, 0.2),
      flagPink: materials.matte('#d23a6e', 0.7, 0.2),
      flagOrange: materials.matte('#e0702a', 0.7, 0.2),
      flask: new THREE.MeshStandardMaterial({ color: '#2f4a36', roughness: 0.4, metalness: 0.2, envMapIntensity: 0.6 }),
      silhouette: new THREE.MeshBasicMaterial({ color: '#080b16', fog: false }),
    }
    mat.floor.map.repeat.set(1, 1)

    // ------------------------------------------------------------ the trench
    // floor (UVs in metres-ish via a repeat on the world-sized plane)
    const floorGeo = new THREE.PlaneGeometry(W, zF - wallZ)
    scaleUV(floorGeo, W / 2000, (zF - wallZ) / 2000)
    const floor = add(floorGeo, mat.floor, cx + (xL + xR) / 2 - cx, 0, (wallZ + zF) / 2, false)
    floor.rotation.x = -Math.PI / 2

    // section walls: displaced planes so the raking lamps find relief; crumbly top edge
    const back = add(sectionGeo(W, TD, 96, 26, 'dig-back'), mat.wall, (xL + xR) / 2, TD / 2, wallZ, false)
    void back
    const sideLen = zF - wallZ
    const sideGeoL = sectionGeo(sideLen, TD, 140, 26, 'dig-left')
    scaleUV(sideGeoL, sideLen / 5000, 1)
    const left = add(sideGeoL, mat.side, xL, TD / 2, (wallZ + zF) / 2, false)
    left.rotation.y = Math.PI / 2
    const sideGeoR = sectionGeo(sideLen, TD, 140, 26, 'dig-right')
    scaleUV(sideGeoR, sideLen / 5000, 1)
    const right = add(sideGeoR, mat.side, xR, TD / 2, (wallZ + zF) / 2, false)
    right.rotation.y = -Math.PI / 2
    const front = add(new THREE.PlaneGeometry(W, TD), mat.ground, (xL + xR) / 2, TD / 2, zF, false)
    front.rotation.y = Math.PI

    // the ground surface around the trench, out to the horizon
    const G = 60000
    const gBack = add(new THREE.PlaneGeometry(2 * G, G), mat.ground, cx, TD, wallZ - G / 2, false)
    gBack.rotation.x = -Math.PI / 2
    const gL = add(new THREE.PlaneGeometry(G, zF - wallZ + 20000), mat.ground, xL - G / 2, TD, (wallZ + zF + 20000) / 2, false)
    gL.rotation.x = -Math.PI / 2
    const gR = add(new THREE.PlaneGeometry(G, zF - wallZ + 20000), mat.ground, xR + G / 2, TD, (wallZ + zF + 20000) / 2, false)
    gR.rotation.x = -Math.PI / 2

    // steps cut into the back-right corner (how the team gets in and out)
    add(lumpyBox(520, 430, 700, 'step1', 0.02), mat.soil, xR - 260, 215, wallZ + 350, false)
    add(lumpyBox(520, 860, 380, 'step2', 0.02), mat.soil, xR - 260, 430, wallZ + 190, false)

    // ------------------------------------------------------------ the hosts' soil
    // DING: a block of unexcavated earth packed round his legs (he is still being freed)
    const dBlockH = 70
    const dBlock = add(lumpyBox(d.W * 1.18, dBlockH, d.D * 1.3, 'ding-block', 0.06, 0.3), mat.soil, d.base.x, dBlockH / 2 - 2, d.base.z, true)
    dBlock.rotation.y = d.yaw
    // and mounds of earth still packed round each leg
    const moundGeo = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)
    jitter(moundGeo, 'mound', 0.09)
    const cyaw = Math.cos(d.yaw), syaw = Math.sin(d.yaw)
    for (const [lx, lz, k] of [[-1, 1, 0], [1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      const ox = lx * d.W * 0.37, oz = lz * d.D * 0.34
      const m = add(moundGeo, mat.soil, d.base.x + ox * cyaw + oz * syaw, dBlockH - 10, d.base.z - ox * syaw + oz * cyaw, true)
      m.scale.set(d.W * (0.17 + 0.03 * k % 2), 150 + 30 * ((k * 7) % 3), d.D * 0.2)
      m.rotation.y = k * 1.3
    }
    // YI: a soil pedestal the excavators left standing, flaring a little toward the floor
    const pH = Math.max(1, y.base.y)
    const ped = add(lumpyBox(y.W * 1.5, pH, y.D * 1.75, 'yi-pedestal', 0.035, 0.12), mat.soil, y.base.x, pH / 2, y.base.z, true)
    ped.rotation.y = y.yaw
    // soil crumbs and spoil round both (instanced lumps)
    const lumpGeo = new THREE.DodecahedronGeometry(1, 0)
    const lumps = new THREE.InstancedMesh(lumpGeo, mat.soil, 90)
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3()
    for (let i = 0; i < 90; i++) {
      const host = i < 50 ? d : y
      const ang = r() * Math.PI * 2
      const rad = (i < 50 ? d.W * 0.62 : y.W * 0.85) + r() * 260
      const onPed = i >= 82 // a few crumbs on YI's pedestal top, at the edge
      const sz = onPed ? 6 + r() * 8 : 8 + r() * 22
      p3.set(host.base.x + Math.cos(ang) * (onPed ? y.W * 0.66 : rad), onPed ? pH + sz * 0.4 : sz * 0.35, host.base.z + Math.sin(ang) * (onPed ? y.D * 0.75 : rad * 0.7))
      if (onPed && p3.z > y.base.z + y.D * 0.3) p3.z = y.base.z - y.D * 0.6 // keep them off the front lip
      if (!onPed && p3.z > host.base.z + host.D * 0.5) p3.z = host.base.z - (p3.z - host.base.z) // keep the foreground (subtitle zone) clean
      e.set(r() * 3, r() * 3, r() * 3)
      s3.set(sz, sz * (0.55 + r() * 0.3), sz * (0.8 + r() * 0.4))
      lumps.setMatrixAt(i, m4.compose(p3, q.setFromEuler(e), s3))
    }
    lumps.castShadow = true
    lumps.receiveShadow = true
    root.add(lumps)

    const contacts = contactShadows(root, layout)
    contacts.ding.position.y = dBlockH + 1
    contacts.ding.scale.multiplyScalar(0.9)

    // ------------------------------------------------------------ the warm pool behind the hosts
    // a work lamp on a stand behind the hosts, turned to the section: it lights the strata warm
    const wl = { x: cx - 40, z: wallZ + 620 }
    const lampStand = add(new THREE.CylinderGeometry(9, 9, 560, 8), mat.dark, wl.x, 280, wl.z, false)
    void lampStand
    for (const a of [0, 2.1, 4.2]) {
      const leg = add(new THREE.CylinderGeometry(7, 7, 300, 6), mat.dark, wl.x + Math.sin(a) * 90, 120, wl.z + Math.cos(a) * 90, false)
      leg.rotation.set(Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55)
    }
    const head = new THREE.Group()
    head.position.set(wl.x, 600, wl.z)
    head.rotation.x = 0.35 // tilted up at the section
    const housing = new THREE.Mesh(new THREE.BoxGeometry(200, 150, 110), mat.galv)
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(170, 120), new THREE.MeshBasicMaterial({ color: '#ffd7a0', fog: false }))
    lens.position.z = -56
    lens.rotation.y = Math.PI
    const cage = new THREE.Mesh(new THREE.BoxGeometry(206, 156, 6), new THREE.MeshStandardMaterial({ color: '#222', wireframe: true }))
    cage.position.z = -60
    // the hot lamp's vented back glows faintly (it is what the camera sees of it)
    const ventMat = new THREE.MeshBasicMaterial({ color: '#ff9a48', fog: false })
    for (let k = 0; k < 4; k++) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(130, 9), ventMat)
      v.position.set(0, -42 + k * 28, 56)
      head.add(v)
    }
    head.add(housing, lens, cage)
    root.add(head)
    const workSpot = new THREE.SpotLight('#ffb070', 1, 4200, 0.8, 1, 2)
    workSpot.position.set(wl.x, 610, wl.z - 70)
    workSpot.target.position.set(wl.x - 80, 760, wallZ)
    root.add(workSpot, workSpot.target)
    // its cable snakes over the floor and up the steps
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wl.x, 560, wl.z + 30), new THREE.Vector3(wl.x + 40, 8, wl.z + 140), new THREE.Vector3(wl.x + 600, 8, wl.z + 60),
      new THREE.Vector3(xR - 700, 8, wallZ + 520), new THREE.Vector3(xR - 300, 440, wallZ + 520), new THREE.Vector3(xR - 260, 870, wallZ + 220), new THREE.Vector3(xR - 200, TD + 10, wallZ - 200),
    ])
    add(new THREE.TubeGeometry(cable, 80, 7, 6), mat.rubber, 0, 0, 0, false)
    // the pool itself (additive), held below the lip so it never glows over the sky
    const glow = glowCard(root, { w: span * 1.8, h: TD * 0.98, x: cx - 60, y: TD * 0.52, z: wallZ + 8 })

    // ------------------------------------------------------------ practicals: hurricane lanterns
    const lanterns = [
      lantern(root, add, mat, { x: cx - 1200, y: 0, z: wallZ + 1020, seed: 5 }),
      lantern(root, add, mat, { x: cx + 1650, y: 0, z: wallZ + 1250, seed: 9 }),
    ]
    // the upturned bucket the right lantern sits on

    // ------------------------------------------------------------ the kit
    // ranging pole (2 m, 50 cm bands) leant on the section behind DING's left
    const pole = add(new THREE.CylinderGeometry(16, 16, 2000, 10), new THREE.MeshStandardMaterial({ map: bandsTexture(4), roughness: 0.6 }), cx - 1720, 960, wallZ + 170)
    pole.rotation.x = -0.17
    pole.rotation.z = 0.12
    // 50 cm photo scale planted on YI's pedestal, right beside her
    const sb = add(new THREE.BoxGeometry(22, 500, 8), new THREE.MeshStandardMaterial({ map: bandsTexture(5), roughness: 0.6 }), y.extentR + 70, pH + 250, y.base.z + 40)
    sb.rotation.y = y.yaw
    sb.rotation.z = -0.04
    // a north arrow on the pedestal top
    const arrow = add(new THREE.ConeGeometry(28, 110, 3), mat.dark, y.extentR + 40, pH + 6, y.base.z + y.D * 0.55, false)
    arrow.rotation.set(-Math.PI / 2, 0, 0.5)
    arrow.scale.y = 1
    arrow.scale.z = 0.2

    // find tags on wire pins
    const tagD = findTag(root, add, mat, 'Find 1 (heavy)', 'Trench 7 · ctx 106', d.extentL + 110, dBlockH, d.base.z + d.D * 0.62, -0.25, 0.7)
    const tlx = -y.W * 0.22, tlz = y.D * 0.875 + 22
    const tagY = findTag(root, add, mat, 'Find 2 (talkative)', 'Trench 7 · ctx 106', y.base.x + tlx * Math.cos(y.yaw) + tlz * Math.sin(y.yaw), pH * 0.68, y.base.z - tlx * Math.sin(y.yaw) + tlz * Math.cos(y.yaw), y.yaw, 0, true)
    void tagD, tagY

    // pin flags marking small finds on the floor
    const flags = []
    for (const [fx, fz, c] of [[cx - 780, wallZ + 330, 'flagPink'], [cx + 380, wallZ + 260, 'flagOrange'], [cx - 1580, wallZ + 1700, 'flagOrange'], [cx + 1750, wallZ + 2050, 'flagPink'], [cx + 950, wallZ + 520, 'flagPink'], [cx - 300, wallZ + 450, 'flagOrange']]) {
      add(new THREE.CylinderGeometry(2, 2, 260, 4), mat.steel, fx, 130, fz, false)
      const f = add(new THREE.PlaneGeometry(70, 46), mat[c], fx + 36, 235, fz, false)
      f.material.side = THREE.DoubleSide
      flags.push(f)
    }

    // string grid: pegs and string along the lip (the site grid) and two lines across the floor
    const strings = []
    const peg = (x, yy, z, h = 260) => add(new THREE.BoxGeometry(24, h, 24), mat.wood, x, yy + h / 2 - 90, z, false)
    for (let x = xL + 250; x <= xR - 200; x += 1000) { peg(x, TD, wallZ - 90); strings.push([x, TD + 140, wallZ - 90]) }
    const S = []
    for (let i = 0; i < strings.length - 1; i++) S.push(...strings[i], ...strings[i + 1])
    const gz = wallZ + 330
    peg(xL + 60, 0, gz, 220); peg(xR - 600, 0, gz, 220)
    S.push(xL + 60, 110, gz, xR - 600, 110, gz)
    peg(xL + 420, 0, wallZ + 60, 220); peg(xL + 420, 0, wallZ + 2600, 220)
    S.push(xL + 420, 110, wallZ + 60, xL + 420, 110, wallZ + 2600)
    peg(xR - 420, 0, wallZ + 60, 220); peg(xR - 420, 0, wallZ + 2600, 220)
    S.push(xR - 420, 110, wallZ + 60, xR - 420, 110, wallZ + 2600)
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.Float32BufferAttribute(S, 3))
    root.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#8a8070' })))

    // planning frame (1 m, 20 cm string grid) leant against the left wall
    const pf = new THREE.Group()
    const bar = (w, h, x, yy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 22), mat.wood); m.position.set(x, yy, 0); m.castShadow = true; pf.add(m) }
    bar(1040, 40, 0, 500); bar(1040, 40, 0, -500); bar(40, 1040, 500, 0); bar(40, 1040, -500, 0)
    const pg = []
    for (let k = -300; k <= 300; k += 200) pg.push(k, -500, 0, k, 500, 0, -500, k, 0, 500, k, 0)
    const pgg = new THREE.BufferGeometry()
    pgg.setAttribute('position', new THREE.Float32BufferAttribute(pg, 3))
    pf.add(new THREE.LineSegments(pgg, new THREE.LineBasicMaterial({ color: '#d8ccb0' })))
    pf.position.set(xL + 140, 520, wallZ + 2200)
    pf.rotation.set(0, Math.PI / 2, -0.2)
    root.add(pf)

    // kneeling mat, trowel, brush and the clipboard, by the left lantern
    const km = { x: cx - 1500, z: wallZ + 1500 }
    const mat0 = add(new THREE.BoxGeometry(440, 24, 320), mat.foam, km.x, 12, km.z)
    mat0.rotation.y = 0.3
    const trowel = new THREE.Group()
    const blade = new THREE.Mesh(new THREE.CircleGeometry(60, 4), mat.steel)
    blade.rotation.x = -Math.PI / 2
    blade.scale.set(0.75, 1.6, 1)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(14, 16, 120, 10), mat.wood)
    handle.rotation.x = Math.PI / 2
    handle.position.set(0, 18, 150)
    trowel.add(blade, handle)
    trowel.position.set(km.x - 60, 26, km.z - 20)
    trowel.rotation.y = 0.9
    root.add(trowel)
    const brushH = add(new THREE.BoxGeometry(34, 26, 160), mat.wood, km.x + 110, 38, km.z + 40)
    brushH.rotation.y = -0.4
    const brushB = add(new THREE.BoxGeometry(40, 30, 50), mat.dark, km.x + 145, 38, km.z + 120)
    brushB.rotation.y = -0.4
    const board = add(new THREE.BoxGeometry(240, 8, 330), mat.wood, cx - 1850, 4, wallZ + 520)
    board.rotation.y = -0.15
    const sheet = add(new THREE.PlaneGeometry(220, 300), new THREE.MeshStandardMaterial({ map: planTexture(), roughness: 0.9 }), cx - 1850, 9, wallZ + 525, false)
    sheet.rotation.set(-Math.PI / 2, 0, -0.15)

    // a rubber bucket of spoil, foreground right; the tea flask and cup by the right lantern
    add(new THREE.CylinderGeometry(150, 120, 270, 24, 1, true), mat.rubber, cx + 1650, 135, wallZ + 2400).material.side = THREE.DoubleSide
    add(new THREE.CircleGeometry(140, 20), mat.soil, cx + 1650, 230, wallZ + 2400, false).rotation.x = -Math.PI / 2
    const fx = cx + 1400, fz = wallZ + 1000
    add(new THREE.CylinderGeometry(45, 45, 280, 20), mat.flask, fx, 140, fz)
    add(new THREE.CylinderGeometry(42, 47, 30, 20), mat.steel, fx, 292, fz)
    add(new THREE.CylinderGeometry(40, 34, 70, 18), mat.steel, fx + 110, 35, fz + 30)
    const tea = add(new THREE.CircleGeometry(36, 16), materials.matte('#3a2010', 0.2, 0.8), fx + 110, 66, fz + 30, false)
    tea.rotation.x = -Math.PI / 2

    // a round sieve leant on the right wall
    const sieve = add(new THREE.TorusGeometry(260, 22, 8, 32), mat.wood, xR - 60, 320, wallZ + 2500)
    sieve.rotation.set(0, Math.PI / 2, 0.25)
    sieve.scale.z = 3.5
    const mesh = add(new THREE.CircleGeometry(250, 24), new THREE.MeshStandardMaterial({ color: '#3a3a36', wireframe: true }), xR - 60, 320, wallZ + 2500, false)
    mesh.rotation.set(0, Math.PI / 2, 0.25)

    // ------------------------------------------------------------ on the lip
    // spoil heap (back left) and a wheelbarrow (back right), buckets, the tarpaulin shelter
    const heapGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    jitter(heapGeo, 'heap', 0.08)
    const heap = add(heapGeo, mat.soil, cx - 2100, TD - 20, wallZ - 1400, false)
    heap.scale.set(1500, 560, 900)
    const wb = new THREE.Group()
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(330, 220, 260, 4, 1, true), mat.galv)
    tray.material = mat.galv.clone()
    tray.material.side = THREE.DoubleSide
    tray.rotation.y = Math.PI / 4
    tray.scale.set(1.3, 1, 0.8)
    tray.position.y = 440
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(180, 180, 70, 20), mat.rubber)
    wheel.position.set(520, 190, 0)
    wheel.rotation.x = Math.PI / 2
    const h1 = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1300, 6), mat.wood)
    h1.rotation.z = Math.PI / 2 + 0.25
    h1.position.set(-80, 400, 170)
    const h2 = h1.clone()
    h2.position.z = -170
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 50, 10), mat.soil)
    sp.position.set(0, 560, 0)
    sp.scale.set(5, 1, 3)
    wb.add(tray, wheel, h1, h2, sp)
    wb.position.set(cx + 950, TD, wallZ - 750)
    wb.rotation.y = -1.0
    root.add(wb)
    add(new THREE.CylinderGeometry(150, 120, 270, 20), mat.rubber, cx - 350, TD + 135, wallZ - 420)
    add(new THREE.CylinderGeometry(150, 120, 270, 20), mat.rubber, cx - 80, TD + 135, wallZ - 600)

    // tarpaulin on four poles over the back-right corner (blue, sagging, a little restless)
    const tp = { x0: cx + 1500, x1: xR + 450, z0: wallZ - 600, z1: wallZ + 1300 }
    for (const [px, pz, base] of [[tp.x0, tp.z1, 0], [tp.x1 - 300, tp.z1, 0], [tp.x0, tp.z0, TD], [tp.x1, tp.z0, TD]]) {
      const top = base === 0 ? 2300 : 2200
      add(new THREE.CylinderGeometry(18, 18, top - base, 8), mat.wood, px, (top + base) / 2, pz, false)
    }
    const tarpGeo = new THREE.PlaneGeometry(tp.x1 - tp.x0, tp.z1 - tp.z0, 14, 10)
    {
      const P = tarpGeo.attributes.position
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) / (tp.x1 - tp.x0) + 0.5, v = P.getY(i) / (tp.z1 - tp.z0) + 0.5
        P.setZ(i, -110 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + 10 * noise1(u * 9 + v * 7, 3))
      }
      tarpGeo.computeVertexNormals()
    }
    const tarp = new THREE.Mesh(tarpGeo, mat.tarp)
    tarp.rotation.x = -Math.PI / 2
    const tarpPivot = new THREE.Group()
    tarpPivot.position.set((tp.x0 + tp.x1) / 2, 2250, (tp.z0 + tp.z1) / 2)
    tarpPivot.add(tarp)
    root.add(tarpPivot)

    // ------------------------------------------------------------ the dusk beyond
    const sky = skyDome(cx)
    root.add(sky)
    const stars = starField()
    root.add(stars)
    // a line of poplars along a field boundary, and a lower hedge line, in silhouette
    const crown = new THREE.SphereGeometry(1, 10, 8)
    const pop = new THREE.InstancedMesh(crown, mat.silhouette, 26)
    for (let i = 0; i < 26; i++) {
      if (i % 4 === 3) { pop.setMatrixAt(i, m4.makeScale(0, 0, 0)); continue }
      const x = -17000 + i * 1250 + (r() - 0.5) * 500 + (i > 9 ? 2600 : 0) + (i > 19 ? 1800 : 0) // gaps between stands
      const h = 1500 + r() * 900
      p3.set(x, TD + 250 + h, -24000 + (r() - 0.5) * 800)
      pop.setMatrixAt(i, m4.compose(p3, q.identity(), s3.set(260 + r() * 140, h, 300)))
    }
    pop.frustumCulled = false
    root.add(pop)
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(80000, 900, 600), mat.silhouette)
    hedge.position.set(cx, TD + 350, -24000)
    root.add(hedge)
    const farHedge = new THREE.Mesh(new THREE.BoxGeometry(90000, 500, 600), mat.silhouette)
    farHedge.position.set(cx, TD + 200, -27500)
    root.add(farHedge)

    // ------------------------------------------------------------ atmosphere
    const moths = lanterns.map((l, k) => particles(root, { n: 9, seed: 'moths' + k, box: { min: [l.x - 260, l.y + 180, l.z - 200], max: [l.x + 260, l.y + 700, l.z + 260] }, size: 70, color: '#ffe8c8', opacity: 0.85, speed: 70, drift: 170 }))
    const dust = particles(root, { n: 260, seed: 'dig-dust', box: { min: [cx - 1100, 80, wallZ + 60], max: [cx + 1000, TD - 50, wallZ + 650] }, size: 40, color: '#ffc98e', opacity: 0.45, speed: 18, drift: 70 })
    const steam = particles(root, { n: 14, seed: 'tea-steam', box: { min: [fx + 90, 80, fz + 15], max: [fx + 130, 360, fz + 45] }, size: 260, color: '#7a6a5a', opacity: 0.12, speed: 90, drift: 22 })
    // loose soil trickling from the section when DING is loud (between the hosts, and to his left)
    const trickles = [cx + 300, d.extentL - 260].map((x, k) => particles(root, { n: 110, seed: 'trickle' + k, box: { min: [x, 0, wallZ + 70], max: [x + 30, TD - 120, wallZ + 90] }, size: 40, color: '#c49a62', opacity: 0, speed: -1100, drift: 3, additive: false }))
    const crumbPile = trickles.map((_, k) => {
      const m = add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat.soil, [cx + 315, d.extentL - 245][k], 0, wallZ + 75, false)
      m.scale.set(90, 40, 60)
      return m
    })
    void crumbPile

    // ------------------------------------------------------------ light rig
    const rig = lightRig(scene, renderer, root, { aim, R, span, rim: [152, 30] })
    const col = new THREE.Color()

    return {
      contacts,
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t)
        col.set(L.wall)
        mat.wall.color.copy(col)
        mat.side.color.copy(col).multiplyScalar(0.8)
        mat.floor.color.set(L.floor)
        mat.soil.color.set(L.floor).multiplyScalar(1.12)
        sky.material.color.setScalar(L.skyI ?? 1)
        stars.material.opacity = 0.9 * (L.skyI ?? 1)
        // the work lamp: steady (it's electric) with a faint generator hum
        const hum = 1 + 0.012 * Math.sin(t * 2 * Math.PI * 3.1) + 0.01 * noise1(t * 4, 77)
        workSpot.color.set(L.work ?? '#ffb070')
        workSpot.intensity = 0.9e6 * (L.workI ?? 1) * hum
        lens.material.color.set(L.work ?? '#ffb070')
        ventMat.color.set(L.work ?? '#ffb070').multiplyScalar(0.55 * (L.workI ?? 1) * hum)
        glow.set(L.wallGlow, L.wallGlowI * hum * (1 + (fl - 1) * 0.4))
        // lantern flames lean away from whoever is loud (DING is screen-left)
        const lean = 0.5 * (level.ding - level.yi)
        for (const l of lanterns) l.update(L, t, { lean, boost: 2 })
        for (const m of moths) m.update(t)
        dust.update(t, { wind: 0.05 })
        dust.mat.opacity = 0.42 * (L.dust ?? 1)
        steam.update(t, { wind: 0.15 })
        // the section sheds a little soil when DING gets loud
        const loud = clamp((level.ding - 0.45) * 2.4) * (L.trickle ?? 1)
        trickles.forEach((p, k) => {
          p.update(t + k * 0.37)
          p.mat.opacity = 0.95 * loud * (k ? 0.7 : 1)
          p.points.visible = loud > 0.01
        })
        // the tarp breathes in the evening air; the pin flags stir
        tarpPivot.rotation.x = 0.012 * Math.sin(t * 0.9) + 0.006 * noise1(t * 0.7, 41)
        tarpPivot.rotation.z = 0.008 * noise1(t * 0.5, 42)
        flags.forEach((f, k) => { f.rotation.y = 0.35 * noise1(t * 0.8 + k * 3.1, 50 + k) })
      },
      dispose() {},
    }

    // ------------------------------------------------------------ local helpers
    function lantern(group, add, m, { x, y: by, z, seed }) {
      // a hurricane lantern: tin fount, glass globe in a wire guard, side tubes, cap and bail
      add(new THREE.CylinderGeometry(72, 80, 70, 24), m.tin, x, by + 35, z)
      add(new THREE.CylinderGeometry(34, 34, 18, 16), m.tin, x, by + 79, z)
      const globe = add(new THREE.SphereGeometry(62, 20, 14), new THREE.MeshStandardMaterial({ color: '#ffd9a8', emissive: '#ff9a3c', emissiveIntensity: 0.35, transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0, depthWrite: false }), x, by + 155, z, false)
      globe.scale.set(1, 1.25, 1)
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4
        add(new THREE.CylinderGeometry(2.5, 2.5, 170, 4), m.dark, x + Math.cos(a) * 70, by + 158, z + Math.sin(a) * 70, false)
      }
      for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(7, 7, 230, 8), m.tin, x + sx * 92, by + 170, z, false)
      add(new THREE.CylinderGeometry(52, 66, 34, 20), m.tin, x, by + 250, z)
      add(new THREE.ConeGeometry(48, 46, 20), m.tin, x, by + 290, z)
      const bail = add(new THREE.TorusGeometry(95, 3, 6, 20, Math.PI), m.steel, x, by + 230, z, false)
      bail.rotation.y = 0.4
      const flame = oilLamp(group, { x, z, y: by + 140 - 50 * 0.55, scale: 0.55, stand: false, seed, add })
      return {
        x, y: by, z,
        update(L, t, o) {
          flame.update(L, t, o)
          const f = flicker(t, seed, 0.12)
          globe.material.emissiveIntensity = 0.35 * f * Math.min(1.5, L.lampI)
        },
      }
    }

    function findTag(group, add, m, l1, l2, x, yy, z, rotY, tilt, onFace = false) {
      const tag = add(new THREE.PlaneGeometry(210, 105), new THREE.MeshStandardMaterial({ map: tagTexture(l1, l2), roughness: 0.85, side: THREE.DoubleSide }), x, yy + (onFace ? 0 : 140), z, false)
      tag.rotation.set(onFace ? 0 : -tilt, rotY, onFace ? 0.06 : 0.08)
      if (!onFace) {
        const pin = add(new THREE.CylinderGeometry(2, 2, 180, 4), m.steel, x - 50, yy + 70, z - 20, false)
        pin.rotation.z = 0.15
      }
      return tag
    }
  },
}

// ------------------------------------------------------------ geometry helpers (build time)
function scaleUV(geo, su, sv) {
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv)
}

/** a section wall: a plane with gentle relief and a crumbly top edge (local +Z faces the trench) */
function sectionGeo(w, h, sx, sy, seed) {
  const g = new THREE.PlaneGeometry(w, h, sx, sy)
  const P = g.attributes.position
  const s = rng(seed)()
  const S = Math.floor(s * 1000)
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), yy = P.getY(i)
    const u = x / 400, v = yy / 300
    let dz = 18 * noise1(u + 0.37 * v, S) + 9 * noise1(u * 3.1 - v * 2, S + 1) + 5 * noise1(u * 7 + v * 6, S + 2)
    if (yy > h / 2 - 1) {
      P.setY(i, yy - 25 - 30 * Math.abs(noise1(x / 150, S + 3)))
      dz -= 40 * Math.abs(noise1(x / 200, S + 4)) // the lip has crumbled back a little
    }
    if (yy < -h / 2 + 1) dz += 20 // a little flare at the foot
    P.setZ(i, dz)
  }
  g.computeVertexNormals()
  return g
}

/** a dug block of soil: box with irregular cut faces, optional flare at the foot */
function lumpyBox(w, h, d, seed, amt = 0.04, flare = 0) {
  const g = new THREE.BoxGeometry(w, h, d, 8, 3, 8)
  const P = g.attributes.position
  const S = Math.floor(rng(seed)() * 1000)
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), yy = P.getY(i), z = P.getZ(i)
    const top = yy > h / 2 - 1
    const k = (0.5 - yy / h) // 0 at the top, 1 at the foot
    const f = 1 + flare * Math.max(0, k - 0.3)
    const n = (a) => noise1(a / 60 + x * 0.013 + z * 0.011, S + (top ? 7 : 0))
    if (!top) {
      P.setX(i, x * f + Math.sign(x) * w * amt * n(yy))
      P.setZ(i, z * f + Math.sign(z) * d * amt * n(yy + 31))
    } else {
      P.setY(i, yy + (Math.abs(x) < w / 2 - 1 && Math.abs(z) < d / 2 - 1 ? 6 * n(5) : -4))
    }
  }
  g.computeVertexNormals()
  return g
}

function jitter(geo, seed, amt) {
  const P = geo.attributes.position
  const S = Math.floor(rng(seed)() * 1000)
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), yy = P.getY(i), z = P.getZ(i)
    const k = 1 + amt * (noise1(x * 3 + z * 5, S) + 0.5 * noise1(z * 9 - x * 7, S + 1)) * (yy > 0.02 ? 1 : 0)
    P.setXYZ(i, x * k, yy * k, z * k)
  }
  geo.computeVertexNormals()
}

/** the dusk sky: deep blue overhead, a dull mauve-amber afterglow low in the west (screen-left) */
function skyDome(cx) {
  const R = 30000
  const g = new THREE.SphereGeometry(R, 48, 24)
  const P = g.attributes.position
  const cols = []
  const zen = new THREE.Color('#070b1a'), high = new THREE.Color('#101c3e'), mid = new THREE.Color('#22325c'), hor = new THREE.Color('#46486a'), warm = new THREE.Color('#8a5a40'), below = new THREE.Color('#06080e')
  const c = new THREE.Color()
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), yy = P.getY(i), z = P.getZ(i)
    const el = Math.asin(clamp((yy - TD) / R, -1, 1)) / DEG
    if (el < -1) c.copy(below)
    else if (el < 4) c.copy(hor).lerp(mid, Math.max(0, el) / 4)
    else if (el < 18) c.copy(mid).lerp(high, (el - 4) / 14)
    else c.copy(high).lerp(zen, Math.min(1, (el - 18) / 50))
    // afterglow: low and to the west (−x), behind the trench (−z)
    const az = Math.atan2(x, -z) // 0 = straight behind the set, − = left
    const west = Math.max(0, Math.cos(az + 0.9))
    const low = Math.exp(-Math.max(0, el) / 6) * (el > -1 ? 1 : 0)
    c.lerp(warm, 0.75 * west * west * low)
    cols.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))
  m.position.set(cx, 0, 0)
  m.renderOrder = -10
  m.frustumCulled = false
  return m
}

/** the first stars, and the evening star low in the west */
function starField() {
  const r = rng('dig-stars')
  const n = 60
  const pos = [], col = []
  const R = 28000
  for (let i = 0; i < n; i++) {
    const first = i === 0
    const el = first ? 11 : 16 + r() * 60
    const az = first ? -0.75 : (r() - 0.5) * 2.4
    const ce = Math.cos(el * DEG)
    pos.push(Math.sin(az) * ce * R, TD + Math.sin(el * DEG) * R, -Math.cos(az) * ce * R)
    const b = first ? 1 : 0.25 + 0.4 * r() * r()
    col.push(b, b, b * 0.95)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  const m = new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, fog: false, depthWrite: false })
  const p = new THREE.Points(g, m)
  p.frustumCulled = false
  void hash2
  return p
}
