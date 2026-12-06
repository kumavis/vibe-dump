// museum-night — the ancient-bronzes gallery after closing time.
// The hosts are exhibits: DING on a low, wide fabric-covered base on the floor (heavy objects are shown
// low), YI on a tall narrow plinth that brings her mask up level with his. Warm track spots carve them
// out of the dark and a warm wall-washer stands in for the studio's glow; the rest of the room is blue
// night ambience from a corridor and a skylight, other vitrines with backlit bronzes receding into the
// dark, a bench, a wet-floor sign, a green exit sign, a security camera whose red light blinks when
// somebody is loud, and now and then a guard's torch sweeping the far wall.
// Present day, so modern materials: painted plaster, brushed steel, grey felt, glass, polished floor.
// Coordinates: mm, Y up; hosts face +Z; the camera lives on the +Z side.
import { THREE, adder, environment, contactShadows, glowCard, microphones, lightRig, stageMetrics, materials, radialTexture, particles, flicker, rng, smooth, noise1, DEG } from '../set-kit.js'
import { labelCard, exitSign, audioGuideSign, wetFloorSign, wallTitle } from './museum-night/signs.js'

const ss = (a, b, x) => smooth((x - a) / (b - a)) // smoothstep a → b
const FLOOR = 150 // the gallery floor is this far below DING's base top (his low plinth)

export default {
  id: 'museum-night',
  title: 'Museum after hours: the bronzes gallery at night',

  look: {
    exposure: 0.92, bg: '#06080c', fogNear: 1.7, fogFar: 7.5,
    key: '#ffe2c2', keyI: 4.8, keySoft: 4, fill: '#a9b9d4', fillI: 0.85, rim: '#c4d2ec', rimI: 2.6,
    accent: '#ff7a2a', accentI: 0, sky: '#2b3850', ground: '#08090c', ambI: 0.4, env: 1,
    lamp: '#ffc890', lampI: 1, flicker: 0.03, wallGlow: '#a6602c', wallGlowI: 0.6,
    wall: '#1b1a19', floor: '#141312', lacquer: '#2b2b2d', trim: '#7a1d12',
    saturate: 1.04, contrast: 1.07, vignette: 0.4,
    night: 1, // the cool blue ambience (corridor, skylight)
    torch: 1, // the guard's torch sweeps
    spots: 1, // the tight top spots on the hosts
  },

  staging: (s) => ({ yi: { y: s.riser + 40 } }),

  shots: (L) => ({
    'gallery-wide': { target: [(L.ding.extentL + L.yi.extentR) / 2, 700, -600], azimuth: -8, elevation: 8, w: 6200, h: 3300, fov: 34 },
    hero: { target: [(L.ding.extentL + L.yi.extentR) / 2 + 80, 520, L.ding.base.z - 200], azimuth: -20, elevation: 4, w: 3300, h: 1650, fov: 32 },
    'label-ding': { target: [L.ding.base.x - L.ding.W * 0.62, 40, L.ding.base.z + L.ding.D * 0.82], azimuth: -10, elevation: 40, w: 520, h: 300, fov: 24 },
  }),

  safe: (L) => ({ min: [-6500, -FLOOR + 80, Math.min(L.ding.base.z, L.yi.base.z) - 1500], max: [6500, 3000, 9000] }),

  build({ renderer, scene, root, layout, options = {} }) {
    scene.environment = environment(renderer, { tint: '#e6e8f0' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const R0 = rng('museum-night')
    const fy = -FLOOR // floor height

    const mat = {
      floor: new THREE.MeshStandardMaterial({ color: '#141312', roughness: 0.2, metalness: 0, envMapIntensity: 0.6 }),
      wall: materials.matte('#1b1a19', 0.96, 0.15),
      felt: materials.matte('#2b2b2d', 0.98, 0.1), // grey fabric plinth covers
      feltDark: materials.matte('#1d1d1f', 0.98, 0.08),
      steel: new THREE.MeshStandardMaterial({ color: '#8a8d92', roughness: 0.38, metalness: 1, envMapIntensity: 0.8 }),
      black: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.5, metalness: 0.4, envMapIntensity: 0.5 }),
      wood: materials.matte('#3a2a1e', 0.6, 0.35),
      velvet: materials.matte('#4a0d12', 1, 0.05),
      glass: new THREE.MeshStandardMaterial({ color: '#a8bcc4', roughness: 0.04, metalness: 0, envMapIntensity: 1.4, transparent: true, opacity: 0.07, depthWrite: false }),
      bronze: new THREE.MeshStandardMaterial({ color: '#3d3526', roughness: 0.55, metalness: 0.8, envMapIntensity: 0.4 }),
      corridor: new THREE.MeshBasicMaterial({ color: '#2a4a78', fog: false }),
    }
    const box = (w, h, dd, m, x, yy, z, shadow = true) => add(new THREE.BoxGeometry(w, h, dd), m, x, yy, z, shadow)

    // ------------------------------------------------------------ room
    const floor = add(new THREE.PlaneGeometry(30000, 30000), mat.floor, 0, fy, 0, false)
    floor.rotation.x = -Math.PI / 2
    const front = Math.max(d.base.z, y.base.z)
    const hostZ = Math.min(d.base.z, y.base.z)
    const wallZ = hostZ - 3600 // a deep gallery: the far wall is 3.6 m behind the hosts
    add(new THREE.PlaneGeometry(16000, 6000), mat.wall, cx, fy + 3000, wallZ, false)
    // skirting
    box(16000, 90, 20, mat.black, cx, fy + 45, wallZ + 10, false)

    // a doorway into the corridor (far left, cool blue light), and the exit door far right
    const doorX = cx - span * 1.45
    const door = (x, w, h, lit) => {
      box(w + 160, 80, 120, mat.wall, x, fy + h + 40, wallZ + 40, false) // lintel return
      const back = add(new THREE.PlaneGeometry(w, h), lit, x, fy + h / 2, wallZ - 6, false) // what's beyond
      for (const s of [-1, 1]) box(70, h, 140, mat.wall, x + s * (w / 2 + 35), fy + h / 2, wallZ + 30, false)
      return back
    }
    const corridorBack = door(doorX, 1300, 2500, mat.corridor)
    const exitX = cx + span * 1.5
    const exitBack = door(exitX, 1000, 1900, new THREE.MeshBasicMaterial({ color: '#03100a', fog: false }))
    void exitBack
    // blue spill from the corridor on the floor (and its soft reflection)
    const spillTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']])
    const floorCard = (w, h, x, z, color, k) => {
      const m = new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color })
      m.color.multiplyScalar(k)
      const c = add(new THREE.PlaneGeometry(w, h), m, x, fy + 1.5, z, false)
      c.rotation.x = -Math.PI / 2
      c.receiveShadow = false
      return c
    }
    // the polished floor's soft reflection of the warm wall-wash
    const washFloor = floorCard(span * 2.8, 1800, cx, wallZ + 700, '#a6602c', 0.16)
    const corridorSpill = floorCard(2000, 3200, doorX, wallZ + 1300, '#3a64a8', 0.55)
    const corridorLight = new THREE.PointLight('#5f86c8', 0, 5200, 2)
    corridorLight.position.set(doorX, fy + 1400, wallZ + 300)
    root.add(corridorLight)

    // the exit sign over the right door: emissive box + green glow on wall and floor
    const exit = exitSign(root, { x: exitX, y: fy + 1900 + 170, z: wallZ + 90 })
    const exitGlow = glowCard(root, { w: 1500, h: 900, x: exitX, y: fy + 2070, z: wallZ + 12 })
    const exitFloor = floorCard(1400, 900, exitX, wallZ + 600, '#1dbf5a', 0.12)

    // the skylight: a cool shaft of night falling behind the hosts (dust drifting in it)
    const shaftMat = new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,0.9)'], [0.55, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#2c4570' })
    const shaft = add(new THREE.PlaneGeometry(2200, 5200), shaftMat, cx - span * 0.92, fy + 2300, hostZ - 1800, false)
    shaft.rotation.z = -10 * DEG
    const skyPool = floorCard(2400, 1700, cx - span * 0.7, hostZ - 1600, '#3a5a90', 0.35)
    const dust = particles(root, { n: 140, seed: 'museum-dust', box: { min: [cx - span * 1.35, fy + 200, hostZ - 2200], max: [cx - span * 0.55, fy + 3000, hostZ - 1400] }, size: 14, color: '#9db8e8', speed: -18, drift: 90, opacity: 0.5 })

    // the warm wall-washer behind the hosts (the studio's glow, as gallery lighting)
    const wash = glowCard(root, { w: span * 3.2, h: span * 1.9, x: cx, y: d.H * 0.8, z: wallZ + 8 })
    // gallery title, high on the wall in the wash
    wallTitle(root, { x: cx, y: fy + 2550, z: wallZ + 4, w: 3000 })

    // ------------------------------------------------------------ track lighting
    const trackZ = front + 700, trackY = fy + 3150
    box(7000, 26, 36, mat.black, cx, trackY, trackZ, false)
    const lensMat = new THREE.MeshBasicMaterial({ color: '#fff1d8', fog: false })
    const spotTargets = [d.face, y.face, aim, new THREE.Vector3(cx - span * 1.2, 300, hostZ - 1250), new THREE.Vector3(cx + span * 1.3, 300, hostZ - 1250)]
    const cans = []
    for (const [k, tg] of spotTargets.entries()) {
      const x = [d.face.x - 120, y.face.x + 80, cx - span * 0.95, cx - span * 1.5, cx + span * 1.45][k]
      const g = new THREE.Group()
      g.position.set(x, trackY - 30, trackZ)
      const can = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 210, 16), mat.black)
      can.rotation.x = Math.PI / 2
      can.position.z = 105
      const lens = new THREE.Mesh(new THREE.CircleGeometry(46, 16), lensMat)
      lens.position.z = 211
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 60, 6), mat.black)
      stem.position.y = 30
      g.add(can, lens, stem)
      root.add(g)
      g.lookAt(tg)
      cans.push(g)
    }
    // tight top spots per host (no shadows: the rig's key casts the one shadow)
    const tight = [d, y].map((p, k) => {
      const s = new THREE.SpotLight('#ffd7a8', 0, 0, 0, 0.5, 0)
      s.position.copy(cans[k].position)
      s.target.position.set(p.base.x, p.base.y + p.H * 0.45, p.base.z + p.D * 0.2)
      const dist = s.position.distanceTo(s.target.position)
      s.angle = Math.atan((Math.max(p.W, p.H) * 0.78) / dist)
      root.add(s, s.target)
      return s
    })

    // ------------------------------------------------------------ the hosts' plinths
    // DING: a low, wide base on the floor, square to the room
    const bD = d.box
    const dW = bD.max.x - bD.min.x + 420, dDp = bD.max.z - bD.min.z + 520
    const dCx = (bD.min.x + bD.max.x) / 2, dCz = (bD.min.z + bD.max.z) / 2 + 60
    box(dW, FLOOR - 12, dDp, mat.felt, dCx, fy + (FLOOR - 12) / 2, dCz)
    box(dW - 30, 12, dDp - 30, mat.feltDark, dCx, -6, dCz) // the top deck
    box(dW + 30, 20, dDp + 30, mat.black, dCx, fy + 10, dCz, false) // shadow-gap plinth foot
    // YI: a tall, narrow plinth turned with her
    const yH = y.base.y - fy
    const yW = y.W * 1.45, yD = y.D * 1.55
    const yp = new THREE.Group()
    yp.position.set(y.base.x, 0, y.base.z)
    yp.rotation.y = y.yaw
    root.add(yp)
    const ypAdd = adder(yp)
    ypAdd(new THREE.BoxGeometry(yW, yH - 20, yD), mat.felt, 0, fy + 20 + (yH - 20) / 2, 0)
    ypAdd(new THREE.BoxGeometry(yW + 24, 20, yD + 24), mat.black, 0, fy + 10, 0, false)
    ypAdd(new THREE.BoxGeometry(yW - 20, 10, yD - 20), mat.feltDark, 0, y.base.y - 5, 0)
    // a glass hood around YI — back and sides only (nothing between the camera and her face)
    const hoodH = y.H * 1.32, hw = yW, hd = yD
    const hood = [
      [hw, hoodH, 0, 0, -hd / 2], // back
      [0, hoodH, hd, -hw / 2, 0],
      [0, hoodH, hd, hw / 2, 0],
    ]
    for (const [w, h, dd, x, z] of hood) {
      const g = dd ? new THREE.PlaneGeometry(dd, h) : new THREE.PlaneGeometry(w, h)
      const m = ypAdd(g, mat.glass, x, y.base.y + h / 2, z, false)
      m.receiveShadow = false
      if (dd) m.rotation.y = Math.PI / 2
      m.renderOrder = 2
    }
    // brushed-steel edges of the hood (the back corners only + a top rim)
    for (const s of [-1, 1]) ypAdd(new THREE.BoxGeometry(8, hoodH, 8), mat.steel, s * hw / 2, y.base.y + hoodH / 2, -hd / 2, false)
    ypAdd(new THREE.BoxGeometry(hw, 8, 8), mat.steel, 0, y.base.y + hoodH, -hd / 2, false)
    for (const s of [-1, 1]) ypAdd(new THREE.BoxGeometry(8, 8, hd), mat.steel, s * hw / 2, y.base.y + hoodH, 0, false)
    for (const s of [-1, 1]) ypAdd(new THREE.BoxGeometry(6, hoodH, 6), mat.steel, s * hw / 2, y.base.y + hoodH / 2, hd / 2, false)
    ypAdd(new THREE.BoxGeometry(hw, 8, 8), mat.steel, 0, y.base.y + hoodH, hd / 2, false)
    const lid = ypAdd(new THREE.PlaneGeometry(hw, hd), mat.glass, 0, y.base.y + hoodH, 0, false)
    lid.rotation.x = -Math.PI / 2
    lid.renderOrder = 2

    const contacts = contactShadows(root, layout)

    // ------------------------------------------------------------ label cards, signs
    // DING's label on an angled stand at the front-left corner of his base
    labelCard(root, {
      x: dCx + dW / 2 - 250, y: 0, z: dCz + dDp / 2 - 170, rotY: -10 * DEG, w: 300, h: 200, stand: 40, mat: mat.black,
      lines: [
        ['acc', '1939.M260.1'],
        ['title', 'Rectangular cauldron (fangding)'],
        ['body', 'Late Shang dynasty, 13th–11th century BCE'],
        ['body', 'Bronze. Wuguancun, Anyang, Henan'],
        ['body', 'Inscribed “Hou Mu Wu”: for Mother Wu'],
        ['body', 'H. 133 cm   Weight 832.84 kg'],
        ['warn', 'PLEASE DO NOT TOUCH'],
      ],
    })
    // YI's label on a floor lectern beside her plinth (screen-right, angled to the visitor)
    const yLx = y.base.x + yW * 0.5 + 300, yLz = y.base.z + yD * 0.5 + 60
    box(36, 760, 36, mat.steel, yLx, fy + 380, yLz)
    box(240, 14, 110, mat.steel, yLx, fy + 7, yLz, false)
    labelCard(root, {
      x: yLx, y: fy + 760, z: yLz, rotY: -18 * DEG, w: 280, h: 190, stand: 20, mat: mat.black,
      lines: [
        ['acc', 'L.2026.12.1  (on loan)'],
        ['title', 'Ritual wine container (fangyi)'],
        ['body', 'Late Shang dynasty, 12th century BCE'],
        ['body', 'Bronze with lid. Anyang, Henan'],
        ['body', 'Weight: undisclosed'],
        ['warn', 'DO NOT TOUCH'],
      ],
    })

    // the broadcast mics stay — the gallery calls them "audio guide 12"
    if (options.mics !== false) microphones(root, layout)
    audioGuideSign(root, { x: dCx - dW / 2 + 90, y: 0, z: dCz + dDp / 2 - 360, rotY: 22 * DEG })

    // rope barrier: low brushed-steel stanchions with a sagging velvet rope across the front
    const ropeZ = front + d.D * 0.55 + 650
    const postsX = [d.extentL - 380, (d.extentR + y.extentL) / 2 + 60, y.extentR + 420]
    const postH = 420 // from the floor
    for (const x of postsX) {
      add(new THREE.CylinderGeometry(18, 18, postH, 12), mat.steel, x, fy + postH / 2, ropeZ)
      add(new THREE.CylinderGeometry(110, 120, 22, 24), mat.steel, x, fy + 11, ropeZ)
      add(new THREE.SphereGeometry(30, 12, 8), mat.steel, x, fy + postH + 10, ropeZ)
    }
    for (let k = 0; k + 1 < postsX.length; k++) {
      const a = new THREE.Vector3(postsX[k], fy + postH - 20, ropeZ), b = new THREE.Vector3(postsX[k + 1], fy + postH - 20, ropeZ)
      const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -170, 25))
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
      add(new THREE.TubeGeometry(curve, 24, 16, 8, false), mat.velvet, 0, 0, 0)
    }

    // ------------------------------------------------------------ the rest of the gallery
    // other vitrines receding into the dark, each with a backlit bronze silhouette
    const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 20)
    const shapes = [
      lathe([[0, 0], [70, 0], [60, 20], [40, 120], [30, 200], [45, 260], [110, 420], [118, 430], [0, 430]]), // gu
      lathe([[0, 0], [90, 0], [80, 40], [120, 160], [150, 240], [120, 300], [100, 330], [170, 420], [0, 420]]), // zun
      lathe([[0, 0], [140, 0], [170, 80], [175, 180], [150, 240], [158, 250], [0, 250]]), // gui / pot
      lathe([[0, 0], [60, 0], [100, 150], [140, 260], [130, 330], [70, 360], [0, 360]]), // hu
    ]
    const vitrineGlowTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']])
    const vitrines = []
    const vit = (x, z, k, rot = 0) => {
      const g = new THREE.Group()
      g.position.set(x, fy, z)
      g.rotation.y = rot
      root.add(g)
      const a = adder(g)
      a(new THREE.BoxGeometry(620, 950, 620), mat.felt, 0, 475, 0, false)
      a(new THREE.BoxGeometry(600, 700, 600), mat.glass, 0, 950 + 350, 0, false).renderOrder = 2
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) a(new THREE.BoxGeometry(10, 700, 10), mat.steel, sx * 300, 1300, sz * 300, false)
      const b = a(shapes[k % shapes.length], mat.bronze, 0, 950, -40, false)
      b.scale.setScalar(0.9 + R0() * 0.3)
      // the case light: a warm backlight card behind the bronze
      const gm = new THREE.MeshBasicMaterial({ map: vitrineGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffbf80' })
      const card = new THREE.Mesh(new THREE.PlaneGeometry(560, 640), gm)
      card.position.set(0, 1260, -280)
      g.add(card)
      vitrines.push({ gm, k: 0.12 + R0() * 0.08 })
      return g
    }
    vit(cx - span * 1.02, hostZ - 1250, 0, 0.15)
    vit(cx - span * 1.55, hostZ - 300, 1, 0.45)
    vit(cx - span * 1.3, wallZ + 650, 2, 0.1)
    vit(cx + span * 1.1, hostZ - 1250, 3, -0.15)
    vit(cx + span * 1.65, hostZ - 300, 2, -0.45)
    vit(cx + span * 1.38, wallZ + 600, 1, -0.1)

    // a gallery bench in the mid-ground right
    const benchX = cx + span * 1.5, benchZ = hostZ - 2300
    const bench = new THREE.Group()
    bench.position.set(benchX, fy, benchZ)
    bench.rotation.y = -0.12
    root.add(bench)
    const ba = adder(bench)
    ba(new THREE.BoxGeometry(1600, 60, 420), mat.wood, 0, 430, 0, false)
    for (const s of [-1, 1]) ba(new THREE.BoxGeometry(40, 400, 380), mat.steel, s * 680, 200, 0, false)

    // the wet-floor sign, mid-ground left (somebody mopped around the cauldron)
    wetFloorSign(root, { x: cx - span * 1.12, y: fy, z: hostZ - 2300, rotY: 0.6, scale: 0.85 })

    // the security camera, high on the back wall at the right, with its red light
    const camG = new THREE.Group()
    camG.position.set(cx + span * 1.0, fy + 1880, wallZ + 20)
    root.add(camG)
    const cAdd = adder(camG)
    cAdd(new THREE.BoxGeometry(60, 60, 200), mat.black, 0, 0, 100, false)
    const camBody = cAdd(new THREE.BoxGeometry(110, 100, 260), new THREE.MeshStandardMaterial({ color: '#c9cbcc', roughness: 0.5, metalness: 0.1, envMapIntensity: 0.4 }), -40, -60, 260, false)
    camBody.rotation.y = -0.5
    camBody.rotation.x = 0.35
    const ledMat = new THREE.MeshBasicMaterial({ color: '#ff1a10', fog: false })
    const led = cAdd(new THREE.SphereGeometry(9, 8, 6), ledMat, -110, -20, 360, false)
    const ledHalo = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,60,40,1)'], [0.3, 'rgba(255,30,20,0.3)'], [1, 'rgba(255,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    ledHalo.position.copy(led.position).add(new THREE.Vector3(0, 0, 8))
    camG.add(ledHalo)

    // ------------------------------------------------------------ the guard's torch
    // a narrow beam from off-screen right sweeping right → left across the far wall every ~23 s
    const torch = new THREE.SpotLight('#e8f0ff', 0, 0, 7 * DEG, 0.55, 0)
    torch.position.set(cx + 5200, fy + 1500, front + 1600)
    root.add(torch, torch.target)
    const torchPool = glowCard(root, { w: 1100, h: 850, x: cx, y: 1200, z: wallZ + 10 })
    const PERIOD = 23, SWEEP = 6.5, OFFSET = 16 // sweeps at t = 7, 30, 53 …

    const rig = lightRig(scene, renderer, root, { aim, R, span })

    const corridorBase = new THREE.Color('#34598f')
    return {
      contacts,
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        mat.felt.color.set(L.lacquer)
        const night = L.night ?? 1
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8))
        washFloor.material.color.set(L.wallGlow).multiplyScalar(0.28 * L.wallGlowI)
        for (const s of tight) {
          s.color.set(L.lamp)
          s.intensity = 1.2 * L.lampI * (L.spots ?? 1)
        }
        lensMat.color.set(L.lamp)
        // the cool night: corridor, skylight, dust in the shaft
        mat.corridor.color.copy(corridorBase).multiplyScalar(night * (0.96 + 0.04 * noise1(t * 0.3, 4)))
        corridorLight.intensity = 3.5e5 * night
        corridorSpill.material.color.set('#3a64a8').multiplyScalar(0.5 * night)
        skyPool.material.color.set('#3a5a90').multiplyScalar(0.45 * night)
        shaftMat.color.set('#3a5a90').multiplyScalar(night * (0.9 + 0.1 * noise1(t * 0.13, 9)))
        dust.update(t, { wind: 0 })
        dust.mat.opacity = 0.45 * night
        // the exit sign hums steadily
        exit.set(1)
        exitGlow.set('#1fa04c', 0.45)
        void exitFloor
        for (const v of vitrines) v.gm.color.set('#ffbf80').multiplyScalar(v.k * flicker(t, 21, 0.01))
        // the security camera's light: a slow blink, rapid when somebody is loud
        const loud = Math.max(level.ding, level.yi)
        const alarm = ss(0.55, 0.8, loud)
        const slow = (t % 2.4) < 0.35 ? 1 : 0.15
        const fast = Math.sin(t * Math.PI * 2 * 6) > 0 ? 1 : 0.1
        const on = slow * (1 - alarm) + fast * alarm
        ledMat.color.set('#ff1a10').multiplyScalar(0.3 + 0.9 * on)
        ledHalo.material.opacity = (0.25 + 0.75 * on) * (0.6 + 0.6 * alarm)
        ledHalo.scale.setScalar(1 + alarm * 0.6)
        // the torch: sweep phase u (0…1) inside each period, eased in and out
        const ph = ((t + OFFSET) % PERIOD + PERIOD) % PERIOD
        const u = ph / SWEEP
        const env = u < 1 ? ss(0, 0.15, u) * (1 - ss(0.82, 1, u)) : 0
        const k = (L.torch ?? 1) * env
        const sx = cx + span * (2.0 - 4.0 * u) + 120 * noise1(t * 1.7, 31)
        const sy = 1100 + 350 * Math.sin(u * 3.1) + 60 * noise1(t * 2.3, 32)
        torch.target.position.set(sx, sy, wallZ)
        torch.target.updateMatrixWorld()
        torch.intensity = 12 * k
        torchPool.mesh.position.set(sx, sy, wallZ + 10)
        torchPool.set('#c8d8ff', 0.5 * k)
      },
      dispose() {},
    }
  },
}
