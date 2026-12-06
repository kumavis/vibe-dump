// museum-after-hours — the bronzes gallery at night, for "After Hours" (clip 23).
// Built from museum-night (same room, far wall, vitrines, corridor, exit sign, security camera), but
// DING and YI now SHARE one floor-standing vitrine: a low felt deck with a riser for YI, glass on all
// sides and the top, steel corners, and a warm conservation LED strip along the inside of the top front
// edge — that strip is the motivated warm key (the clip-01 firelight DNA, as museum lighting). The
// gallery lights are off: moonlight through a high window, the corridor's blue, the exit sign's green,
// one picture light left on over the gift-shop poster, and the guard's torch, which is a performer:
// it is driven by `state.params.torch = { x, y, on, intensity }` (README "Set parameters"; x −1…1 =
// left…right edge of the vitrine glass, y −1…1 = deck…top of the case, on 0…1) when the direction keys
// it, and by a built-in choreography otherwise (the module default on = −1 means "not keyed"). While
// the hosts are frozen in museum pose (state.frozen) the pool tightens and brightens on them.
// At the default staging the faces sit at: DING x −0.25, y −0.17 · YI x +0.51, y −0.08 (glass coords).
// Props for the script: two label plaques (text = set options), "please do not touch the glass",
// a "MEET DING!" gift-shop poster and tote bag, a forgotten audio-guide handset on the ledge.
// Set options (direction.style.setOptions): plaqueDing, plaqueYi (strings, '\n' = new line; first
// line is the title), accDing, accYi, mics (default false), torch: false (no fallback sweep).
import { THREE, adder, environment, contactShadows, glowCard, microphones, lightRig, stageMetrics, materials, radialTexture, particles, flicker, rng, smooth, noise1, DEG } from '../set-kit.js'
import { exitSign, wetFloorSign, wallTitle } from './museum-night/signs.js'
import { plaque, glassSticker, giftPoster, toteBag, audioHandset, dingSharpener } from './museum-after-hours/props.js'
import { makeTorch, fallbackCue } from './museum-after-hours/torch.js'

const FLOOR = 150 // gallery floor below the vitrine deck top (y = 0)

/** the vitrine box around both hosts (world mm), shared by build, shots and safe */
function vitrine(L) {
  const d = L.ding, y = L.yi
  const x0 = Math.min(d.box.min.x, y.box.min.x) - 260, x1 = Math.max(d.box.max.x, y.box.max.x) + 260
  const z0 = Math.min(d.box.min.z, y.box.min.z) - 260, z1 = Math.max(d.box.max.z, y.box.max.z) + 300
  const top = Math.max(d.box.max.y, y.box.max.y) + 300
  return { x0, x1, z0, z1, top, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 }
}

export default {
  id: 'museum-after-hours',
  title: 'After Hours: the shared vitrine, the guard\'s torch',

  look: {
    exposure: 0.92, bg: '#05070b', fogNear: 1.7, fogFar: 7.5,
    key: '#ffd6a6', keyI: 4.0, keySoft: 4, fill: '#9fb2d2', fillI: 0.7, rim: '#b9c9e8', rimI: 2.3,
    accent: '#ff7a2a', accentI: 0, sky: '#27344c', ground: '#07080b', ambI: 0.34, env: 0.9,
    lamp: '#ffc68a', lampI: 1, flicker: 0.02, wallGlow: '#93531f', wallGlowI: 0.42,
    wall: '#3a3633', floor: '#121110', lacquer: '#29292b', trim: '#7a1d12',
    saturate: 1.04, contrast: 1.07, vignette: 0.42,
    night: 1, // moonlight, corridor
    torch: 1, // scales the guard's torch (cue- or fallback-driven)
    caseLed: 1, // the vitrine's warm LED strip
  },

  // on: −1 is a sentinel: until a direction keys `on`, the built-in sweep plays (first key: dur 0)
  // spill 0…1 = the tell: light round the corner on the room edge the beam enters from (side = sign of x)
  params: { torch: { x: -1.3, y: 0, on: -1, intensity: 1, spill: 0 } },

  staging: (s) => ({ yi: { y: s.riser + 40 } }),

  shots: (L) => {
    const v = vitrine(L)
    const mx = (L.ding.face.x + L.yi.face.x) / 2
    return {
      // the vitrine in the gallery: case, poster, far vitrines, exit sign
      'gallery-wide': { target: [v.cx + 150, 760, v.cz - 900], azimuth: -14, elevation: 7, w: 6400, h: 3200, fov: 34 },
      // low past the label plaques, looking up at both masks
      'low-plaques': { target: [mx, 470, v.cz], azimuth: -7, elevation: -12, w: 2500, h: 1350, fov: 40 },
      hero: { target: [v.cx + 80, 560, v.cz - 200], azimuth: -22, elevation: 5, w: 3300, h: 1650, fov: 32 },
    }
  },

  safe: (L) => ({ min: [-6500, -FLOOR + 20, Math.min(L.ding.base.z, L.yi.base.z) - 1500], max: [6500, 3000, 9000] }),

  build({ renderer, scene, root, layout, options = {} }) {
    scene.environment = environment(renderer, { tint: '#e2e5ee' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const R0 = rng('museum-after-hours')
    const fy = -FLOOR
    const V = vitrine(layout)

    const mat = {
      floor: new THREE.MeshStandardMaterial({ color: '#121110', roughness: 0.2, metalness: 0, envMapIntensity: 0.6 }),
      wall: materials.matte('#191817', 0.96, 0.15),
      felt: materials.matte('#29292b', 0.98, 0.1),
      feltDark: materials.matte('#1c1c1e', 0.98, 0.08),
      steel: new THREE.MeshStandardMaterial({ color: '#8a8d92', roughness: 0.38, metalness: 1, envMapIntensity: 0.8 }),
      black: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.5, metalness: 0.4, envMapIntensity: 0.5 }),
      wood: materials.matte('#3a2a1e', 0.6, 0.35),
      glass: new THREE.MeshStandardMaterial({ color: '#a8bcc4', roughness: 0.04, metalness: 0, envMapIntensity: 1.2, transparent: true, opacity: 0.05, depthWrite: false }),
      bronze: new THREE.MeshStandardMaterial({ color: '#3d3526', roughness: 0.55, metalness: 0.8, envMapIntensity: 0.4 }),
      corridor: new THREE.MeshBasicMaterial({ color: '#34598f', fog: false }),
      led: new THREE.MeshBasicMaterial({ color: '#ffc68a', fog: false }),
    }
    const box = (w, h, dd, m, x, yy, z, shadow = true) => add(new THREE.BoxGeometry(w, h, dd), m, x, yy, z, shadow)
    const spillTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']])
    const floorCard = (w, h, x, z, color, k, yy = fy + 1.5) => {
      const m = new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color })
      m.color.multiplyScalar(k)
      const c = add(new THREE.PlaneGeometry(w, h), m, x, yy, z, false)
      c.rotation.x = -Math.PI / 2
      c.receiveShadow = false
      return c
    }

    // ------------------------------------------------------------ room (as museum-night)
    const floor = add(new THREE.PlaneGeometry(30000, 30000), mat.floor, 0, fy, 0, false)
    floor.rotation.x = -Math.PI / 2
    const hostZ = Math.min(d.base.z, y.base.z)
    const wallZ = hostZ - 3600
    add(new THREE.PlaneGeometry(16000, 6000), mat.wall, cx, fy + 3000, wallZ, false)
    box(16000, 90, 20, mat.black, cx, fy + 45, wallZ + 10, false)
    const door = (x, w, h, lit) => {
      box(w + 160, 80, 120, mat.wall, x, fy + h + 40, wallZ + 40, false)
      add(new THREE.PlaneGeometry(w, h), lit, x, fy + h / 2, wallZ - 6, false)
      for (const s of [-1, 1]) box(70, h, 140, mat.wall, x + s * (w / 2 + 35), fy + h / 2, wallZ + 30, false)
    }
    const doorX = cx - span * 1.45
    door(doorX, 1300, 2500, mat.corridor)
    const exitX = cx + span * 1.5
    door(exitX, 1000, 1900, new THREE.MeshBasicMaterial({ color: '#03100a', fog: false }))
    const washFloor = floorCard(span * 2.8, 1800, cx, wallZ + 700, '#93531f', 0.14)
    const corridorSpill = floorCard(2000, 3200, doorX, wallZ + 1300, '#3a64a8', 0.5)
    const corridorLight = new THREE.PointLight('#5f86c8', 0, 5200, 2)
    corridorLight.position.set(doorX, fy + 1400, wallZ + 300)
    root.add(corridorLight)
    const exit = exitSign(root, { x: exitX, y: fy + 1900 + 170, z: wallZ + 90 })
    const exitGlow = glowCard(root, { w: 1500, h: 900, x: exitX, y: fy + 2070, z: wallZ + 12 })
    floorCard(1400, 900, exitX, wallZ + 600, '#1dbf5a', 0.12)

    // moonlight from a high window (off-frame left): a cool shaft with dust, and its pool on the floor
    const shaftMat = new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,0.9)'], [0.55, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#3a5a90' })
    const shaft = add(new THREE.PlaneGeometry(2200, 5200), shaftMat, cx - span * 0.92, fy + 2300, hostZ - 1800, false)
    shaft.rotation.z = -10 * DEG
    // the window's mullions cast as bars in the pool
    const skyTex = (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 256
      const g = c.getContext('2d')
      const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128)
      grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = grd
      g.fillRect(0, 0, 256, 256)
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = 'rgba(0,0,0,0.75)'
      g.fillRect(124, 0, 10, 256)
      g.fillRect(0, 122, 256, 10)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    })()
    const skyPool = add(new THREE.PlaneGeometry(2300, 1700), new THREE.MeshBasicMaterial({ map: skyTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#3a5a90' }), cx - span * 0.75, fy + 1.5, hostZ - 1600, false)
    skyPool.rotation.x = -Math.PI / 2
    skyPool.rotation.z = 0.25
    const moonDust = particles(root, { n: 140, seed: 'museum-dust', box: { min: [cx - span * 1.35, fy + 200, hostZ - 2200], max: [cx - span * 0.55, fy + 3000, hostZ - 1400] }, size: 14, color: '#9db8e8', speed: -18, drift: 90, opacity: 0.5 })

    // the warm wash behind the hosts: an uplighter someone left on behind the case
    const wash = glowCard(root, { w: span * 3.2, h: span * 1.9, x: cx, y: d.H * 0.8, z: wallZ + 8 })
    wallTitle(root, { x: cx, y: fy + 2550, z: wallZ + 4, w: 3000 })

    // the gift-shop poster, with its own little picture light (the other warm thing left on)
    // (on a freestanding promo totem in the mid-ground right, so it never sits behind a face)
    const posterX = cx + span * 1.3, posterZ = hostZ - 1500, posterY = fy + 1150
    const poster = giftPoster(root, { x: posterX, y: posterY, z: posterZ, w: 640, rotY: -0.35 })
    const totem = new THREE.Group()
    totem.position.set(posterX, fy, posterZ - 20)
    totem.rotation.y = -0.35
    root.add(totem)
    adder(totem)(new THREE.BoxGeometry(700, posterY + poster.h / 2 + 60 - fy, 40), mat.black, 0, (posterY + poster.h / 2 + 60 - fy) / 2, -30, false)
    adder(totem)(new THREE.BoxGeometry(760, 30, 420), mat.black, 0, 15, -30, false)
    const pictureMat = new THREE.MeshBasicMaterial({ color: '#ffd7a0', fog: false })
    const lampArm = adder(totem)(new THREE.BoxGeometry(360, 10, 30), pictureMat, 0, posterY - fy + poster.h / 2 + 40, 120, false)
    void lampArm
    const posterGlow = glowCard(root, { w: 10, h: 10, x: posterX, y: posterY, z: posterZ - 60 })
    const pictureLight = new THREE.SpotLight('#ffcf98', 0, 0, 30 * DEG, 0.9, 0)
    pictureLight.position.set(posterX - 120, posterY + poster.h / 2 + 260, posterZ + 500)
    pictureLight.target.position.set(posterX, posterY - 80, posterZ)
    root.add(pictureLight, pictureLight.target)

    // ------------------------------------------------------------ the dark track (gallery lights off)
    const trackZ = V.z1 + 700, trackY = fy + 3150
    box(7000, 26, 36, mat.black, cx, trackY, trackZ, false)
    for (const x of [d.face.x - 120, y.face.x + 80, cx - span * 0.95, cx - span * 1.5, cx + span * 1.45]) {
      const g = new THREE.Group()
      g.position.set(x, trackY - 30, trackZ)
      const can = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 210, 16), mat.black)
      can.rotation.x = Math.PI / 2
      can.position.z = 105
      g.add(can)
      root.add(g)
      g.lookAt(aim)
    }

    // ------------------------------------------------------------ the shared vitrine
    const ledge = 230 // the deck runs this far in front of the glass
    const deckW = V.x1 - V.x0 + 120, deckD = V.z1 - V.z0 + 120 + ledge
    const deckZ = V.cz + ledge / 2
    box(deckW, FLOOR - 12, deckD, mat.felt, V.cx, fy + (FLOOR - 12) / 2, deckZ)
    box(deckW - 30, 12, deckD - 30, mat.feltDark, V.cx, -6, deckZ)
    box(deckW + 30, 20, deckD + 30, mat.black, V.cx, fy + 10, deckZ, false)
    // YI's riser inside the case, turned with her
    const yW = y.W * 1.35, yD = y.D * 1.45
    const yr = new THREE.Group()
    yr.position.set(y.base.x, 0, y.base.z)
    yr.rotation.y = y.yaw
    root.add(yr)
    adder(yr)(new THREE.BoxGeometry(yW, y.base.y, yD), mat.felt, 0, y.base.y / 2, 0)
    adder(yr)(new THREE.BoxGeometry(yW - 16, 8, yD - 16), mat.feltDark, 0, y.base.y - 4, 0)
    // glass: front, back, sides, top
    const gw = V.x1 - V.x0, gd = V.z1 - V.z0, gh = V.top
    const pane = (w, h, x, yy, z, rx = 0, ry = 0) => {
      const m = add(new THREE.PlaneGeometry(w, h), mat.glass, x, yy, z, false)
      m.rotation.set(rx, ry, 0)
      m.receiveShadow = false
      m.renderOrder = 2
      return m
    }
    pane(gw, gh, V.cx, gh / 2, V.z1)
    pane(gw, gh, V.cx, gh / 2, V.z0)
    pane(gd, gh, V.x0, gh / 2, V.cz, 0, Math.PI / 2)
    pane(gd, gh, V.x1, gh / 2, V.cz, 0, Math.PI / 2)
    pane(gw, gd, V.cx, gh, V.cz, -Math.PI / 2)
    // steel corners and rims
    // (the corner posts cast shadows: the torch rakes them as bars across the deck; the top rims don't,
    // or the case key would draw a bar across YI's lid)
    for (const x of [V.x0, V.x1]) for (const z of [V.z0, V.z1]) box(22, gh, 22, mat.steel, x, gh / 2, z, true)
    for (const z of [V.z0, V.z1]) { box(gw, 14, 14, mat.steel, V.cx, gh, z, false); box(gw, 16, 16, mat.steel, V.cx, 8, z, false) }
    for (const x of [V.x0, V.x1]) { box(14, 14, gd, mat.steel, x, gh, V.cz, false); box(16, 16, gd, mat.steel, x, 8, V.cz, false) }
    // the warm conservation LED strip inside the top front edge (it is the key's motivation)
    add(new THREE.BoxGeometry(gw - 80, 14, 24), mat.black, V.cx, gh - 14, V.z1 - 40, false)
    const ledBar = add(new THREE.BoxGeometry(gw - 100, 4, 14), mat.led, V.cx, gh - 23, V.z1 - 40, false)
    ledBar.castShadow = false
    const ledHalo = add(new THREE.PlaneGeometry(gw - 40, 120), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,0.8)'], [0.4, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#000000' }), V.cx, gh - 30, V.z1 - 30, false)
    ledHalo.scale.x = 1
    const caseLight = new THREE.SpotLight('#ffcf98', 0, 0, 38 * DEG, 1, 0) // the strip's down-wash on the deck
    caseLight.position.set(V.cx, gh - 40, V.z1 - 60)
    caseLight.target.position.set(V.cx, 0, V.cz - 100)
    root.add(caseLight, caseLight.target)
    floorCard(gw * 0.95, gd * 0.9, V.cx, V.cz, '#ffb470', 0.06, 1)
    const contacts = contactShadows(root, layout)

    // ------------------------------------------------------------ props
    const plaqueDing = options.plaqueDing ?? 'Ritual food vessel (ding). Late Shang.\nBronze. Anyang, c. 1200 BCE. 832.84 kg.'
    const plaqueYi = options.plaqueYi ?? 'Wine container (fangyi), possibly.\nBronze, with lid. Late Shang.'
    plaque(root, { x: d.face.x - 40, y: 0, z: V.z1 - 150, rotY: 6 * DEG, w: 360, h: 150, text: plaqueDing, acc: options.accDing ?? '1939.M260.1', mat: mat.black })
    plaque(root, { x: Math.min(y.face.x, V.x1 - 230), y: 0, z: V.z1 - 120, rotY: -8 * DEG, w: 330, h: 140, text: plaqueYi, acc: options.accYi ?? 'L.2026.12.1 (on loan)', mat: mat.black })
    glassSticker(root, { x: V.x1 - 260, y: 120, z: V.z1 + 1.5, w: 360 })
    const handset = audioHandset(root, { x: V.x1 - 150, y: 0, z: V.z1 + ledge * 0.55, rotY: 0.5 })
    // … and the gift shop's DING pencil sharpener someone left next to it
    dingSharpener(root, { x: V.x1 - 420, y: 0, z: V.z1 + ledge * 0.5, rotY: -0.35 })
    // bench with a tote bag, mid-ground right
    const bench = new THREE.Group()
    bench.position.set(cx + span * 1.85, fy, hostZ - 1100)
    bench.rotation.y = -0.35
    root.add(bench)
    const ba = adder(bench)
    ba(new THREE.BoxGeometry(1600, 60, 420), mat.wood, 0, 430, 0, false)
    for (const s of [-1, 1]) ba(new THREE.BoxGeometry(40, 400, 380), mat.steel, s * 680, 200, 0, false)
    toteBag(bench, { x: -380, y: 460, z: 20, rotY: 0.2 })
    wetFloorSign(root, { x: cx - span * 1.12, y: fy, z: hostZ - 2300, rotY: 0.6, scale: 0.85 })
    if (options.mics === true) microphones(root, layout)

    // other vitrines with backlit silhouettes (as museum-night)
    const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 20)
    const shapes = [
      lathe([[0, 0], [70, 0], [60, 20], [40, 120], [30, 200], [45, 260], [110, 420], [118, 430], [0, 430]]),
      lathe([[0, 0], [90, 0], [80, 40], [120, 160], [150, 240], [120, 300], [100, 330], [170, 420], [0, 420]]),
      lathe([[0, 0], [140, 0], [170, 80], [175, 180], [150, 240], [158, 250], [0, 250]]),
      lathe([[0, 0], [60, 0], [100, 150], [140, 260], [130, 330], [70, 360], [0, 360]]),
    ]
    const vGlowTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']])
    const vitrines = []
    const vit = (x, z, k, rot = 0) => {
      const g = new THREE.Group()
      g.position.set(x, fy, z)
      g.rotation.y = rot
      root.add(g)
      const a = adder(g)
      a(new THREE.BoxGeometry(620, 950, 620), mat.felt, 0, 475, 0, false)
      a(new THREE.BoxGeometry(600, 700, 600), mat.glass, 0, 1300, 0, false).renderOrder = 2
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) a(new THREE.BoxGeometry(10, 700, 10), mat.steel, sx * 300, 1300, sz * 300, false)
      a(shapes[k % shapes.length], mat.bronze, 0, 950, -40, false).scale.setScalar(0.9 + R0() * 0.3)
      const gm = new THREE.MeshBasicMaterial({ map: vGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffbf80' })
      const card = new THREE.Mesh(new THREE.PlaneGeometry(560, 640), gm)
      card.position.set(0, 1260, -280)
      g.add(card)
      vitrines.push({ gm, k: 0.08 + R0() * 0.06 })
    }
    vit(cx - span * 1.02, hostZ - 1250, 0, 0.15)
    vit(cx - span * 1.55, hostZ - 300, 1, 0.45)
    vit(cx - span * 1.3, wallZ + 650, 2, 0.1)
    vit(cx + span * 1.7, hostZ - 300, 2, -0.45)
    vit(cx + span * 1.65, wallZ + 600, 1, -0.1)

    // the security camera, with its red light (blinks fast when somebody is loud)
    const camG = new THREE.Group()
    camG.position.set(cx + span * 0.62, fy + 2150, wallZ + 20)
    root.add(camG)
    const cAdd = adder(camG)
    cAdd(new THREE.BoxGeometry(60, 60, 200), mat.black, 0, 0, 100, false)
    const camBody = cAdd(new THREE.BoxGeometry(110, 100, 260), new THREE.MeshStandardMaterial({ color: '#c9cbcc', roughness: 0.5, metalness: 0.1, envMapIntensity: 0.4 }), -40, -60, 260, false)
    camBody.rotation.set(0.35, -0.5, 0)
    const ledMat = new THREE.MeshBasicMaterial({ color: '#ff1a10', fog: false })
    const led = cAdd(new THREE.SphereGeometry(9, 8, 6), ledMat, -110, -20, 360, false)
    const redHalo = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,60,40,1)'], [0.3, 'rgba(255,30,20,0.3)'], [1, 'rgba(255,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    redHalo.position.copy(led.position).add(new THREE.Vector3(0, 0, 8))
    camG.add(redHalo)

    // ------------------------------------------------------------ the torch
    const torch = makeTorch(root, {
      layout,
      origin: [cx + 3000, fy + 1750, V.z1 + 3300], // the guard, off-screen front-right, torch at chest height
      glass: { z: V.z1, x0: V.x0, x1: V.x1, y0: 0, y1: gh },
      dust: { min: [V.x0 - 200, 60, V.z0 - 200], max: [V.x1 + 1400, 1700, V.z1 + 900] },
      floorY: fy,
    })
    const useFallback = options.torch !== false
    const fMidX = (d.face.x + y.face.x) / 2, fHalfX = (y.face.x - d.face.x) / 2, fFaceY = (d.face.y + y.face.y) / 2

    const rig = lightRig(scene, renderer, root, { aim, R, span })
    const corridorBase = new THREE.Color('#34598f')

    return {
      contacts,
      update(t, state) {
        const { look: L, level } = state
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        mat.felt.color.set(L.lacquer)
        const night = L.night ?? 1
        const led = L.caseLed ?? 1
        // the case LED strip: steady (a conservation driver hums, it doesn't flicker)
        mat.led.color.set(L.lamp).multiplyScalar(0.6 + 0.6 * led)
        ledHalo.material.color.set(L.lamp).multiplyScalar(0.35 * led)
        caseLight.color.set(L.lamp)
        caseLight.intensity = 1.1 * led
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8))
        washFloor.material.color.set(L.wallGlow).multiplyScalar(0.26 * L.wallGlowI)
        // night: corridor, moonlight, dust
        mat.corridor.color.copy(corridorBase).multiplyScalar(night * (0.96 + 0.04 * noise1(t * 0.3, 4)))
        corridorLight.intensity = 3.5e5 * night
        corridorSpill.material.color.set('#3a64a8').multiplyScalar(0.45 * night)
        skyPool.material.color.set('#3a5a90').multiplyScalar(0.5 * night)
        shaftMat.color.set('#3a5a90').multiplyScalar(night * (0.9 + 0.1 * noise1(t * 0.13, 9)))
        moonDust.update(t, { wind: 0 })
        moonDust.mat.opacity = 0.45 * night
        exit.set(1)
        exitGlow.set('#1fa04c', 0.45)
        pictureLight.intensity = 0.28 // a glimmer: the totem's lamp is on its night setting
        posterGlow.set('#ffb468', 0.02)
        for (const v of vitrines) v.gm.color.set('#ffbf80').multiplyScalar(v.k * flicker(t, 21, 0.01))
        handset.screenMat.emissiveIntensity = 0.18 + 0.1 * (Math.sin(t * 1.3) > 0.6 ? 1 : 0)
        // the security camera's light
        const loud = Math.max(level.ding, level.yi)
        const alarm = smooth((loud - 0.55) / 0.25)
        const on = ((t % 2.4) < 0.35 ? 1 : 0.15) * (1 - alarm) + (Math.sin(t * Math.PI * 12) > 0 ? 1 : 0.1) * alarm
        ledMat.color.set('#ff1a10').multiplyScalar(0.3 + 0.9 * on)
        redHalo.material.opacity = (0.25 + 0.75 * on) * (0.6 + 0.6 * alarm)
        // the torch: the direction's cue if there is one, else the built-in choreography
        const P = state.params?.torch
        let cue
        if (P && P.on >= -0.5) cue = P
        else if (useFallback) {
          const f = fallbackCue(t) // face units → glass coordinates
          const wx = fMidX + f.x * 2 * fHalfX, wy = fFaceY + f.y * 700
          cue = { x: (2 * (wx - V.x0)) / (V.x1 - V.x0) - 1, y: (2 * wy) / gh - 1, on: f.on, spill: f.spill, intensity: P?.intensity ?? 1 }
        } else cue = { on: 0 }
        const fz = state.frozen ? Math.max(state.frozen.ding || 0, state.frozen.yi || 0) : 0
        const tr = torch.update(t, cue, state.camera ?? { pos: aim, target: aim }, L.torch ?? 1, fz)
        // while the torch is on the eye adapts to it: the warm case key drops by a third, the room barely lifts
        const adapt = 1 - 0.34 * tr.on
        rig.key.intensity *= adapt
        caseLight.intensity *= adapt
        rig.ambient.intensity = L.ambI * (1 + 0.06 * tr.on + 0.12 * tr.spill)
      },
      dispose() {},
    }
  },
}
