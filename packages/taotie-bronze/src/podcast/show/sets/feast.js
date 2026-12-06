// feast — the ancestral feast at Yin, at dusk: the forecourt of the temple hall, a feast in
// progress, for clip 24 ("A Succulent Meal") in which DING is hauled across the frame.
//
// Behind: the hall on its rammed-earth platform — red timber posts, daub walls, a deep thatched
// roof — with its doorway glowing (back-left). The guests are bronzes: rows of vessels (gu, jue,
// gui tureens, little tripod ding, a bell on a stand) sitting on reed mats behind low lacquer
// tables of food, watching with round boss eyes; a front row on the camera side, mostly seen from
// behind. Between them a beaten-earth run, 8 m long and parallel to the camera, lit by braziers,
// with YI's lacquer meat stand (the zu) at its near edge and torch posts in the foreground.
// Dusk: deep blue sky and fill, fire for the key, rim and practicals.
//
// Params (direction `set.params` or `param` cues):
//   crowd  { turn −1…1 (all rotate to follow), follow 0…1 (each looks at DING's live position),
//            gasp 0…1 (hop and lean back), murmur 0…1 (idle jostle) }
//   drag   { on 0…1 (scuffs visible; default 0 — key it on for the haul), auto 1 (end at DING's live position) | 0 (end at x, z),
//            x, z (manual end), fromX, fromZ (where the scuffs begin; default the drag-start mark),
//            kick 0…1 (dust kicked up at DING's feet while he is being hauled; 0 = off) }
//   fire   { value: 1 } brazier size / brightness
//   jue    the featured guest, a little wine cup at the run's near edge by drag-mid:
//          { creep 0…1 (hops from its mat toward drag-start, ~1.6 m at 1), cower 0…1 (shrinks down
//            and back from DING, eyes wide), follow 0…1 (turns to watch DING; default 1),
//            look −1…1 (extra turn: − = toward screen-left … + = screen-right) }
// Marks: drag-start, drag-mid, drag-end, yi-spot, axe-lead (and door = the hall doorway).
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, materials, particles, flicker, radialTexture, noise1, rng, clamp } from '../set-kit.js'
import { groundTexture, rammedTexture, daubTexture, thatchTexture, matTexture, patinaTexture, scuffTexture } from './feast/textures.js'
import { guGeometry, jueGeometry, guiGeometry, ding3Geometry, bellStandGeometry, zunGeometry, basinGeometry } from './feast/props.js'

// the stage plan (world mm; the hosts' default homes are DING (−390, 0) and YI (609, 60) on her zu)
const P = {
  path: { z: -650, x0: -4300, x1: 6200 }, // the run, parallel to the camera
  hall: { front: -4300, plat: -4150, door: -3300, platH: 420 },
  backRows: [-2550, -2980],
  tables: -2100,
  front: 1750,
  marks: {
    'drag-start': { x: -3300, z: -1250, y: 0, yaw: 25 },
    'drag-mid': { x: 0, z: -650, y: 0, yaw: 20 },
    'drag-end': { x: 5600, z: -550, y: 0, yaw: 15 },
    'axe-lead': { x: 950, z: -560, y: 0, yaw: -70 },
    'yi-spot': { x: 3100, z: 2100, yaw: -38 }, // y = the riser height (filled in by marks())
    door: { x: -3300, z: -1700, y: 0 },
    'jue-spot': { x: -1250, z: 420, y: 0 },
  },
  tableAisle: 1700, // no tables within this of the door's x (the approach DING is hauled out along)
  seatAisle: 1300, // nor guests
  // beside the route, never on it: the door's fire stands left of the approach, the others behind the run
  braziers: [{ name: 'brazier-door', x: -4650, z: -1450 }, { name: 'brazier-right', x: 5300, z: -1780 }, { name: 'brazier-far-right', x: 7600, z: -1780 }],
  torches: [{ name: 'torch-left', x: -2700, z: 2650 }, { name: 'torch-right', x: 3700, z: 2750 }],
  banner: { x: 3500, z: -1650 },
  povPair: [{ x: -1960, z: 3790 }, { x: -880, z: 3740 }],
}
/** the tables' x positions (shared by build() and obstacles()) */
const tableXs = () => {
  const out = []
  for (let x = -6800; x < 5200; x += 1500) if (Math.abs(x - P.hall.door) >= P.tableAisle) out.push(x)
  return out
}

/**
 * Collision boxes for everything solid near the run, in stage coordinates (world mm, y up):
 * [{ name, min: [x, y, z], max: [x, y, z] }]. Guests are given as row bands (their seats are
 * jittered), tables include what stands on them, braziers and torches their bowls/flames' solid
 * parts. Built from the same plan as build(), so it stays true when props move.
 */
function obstacles(layout) {
  const B = (name, x0, x1, y0, y1, z0, z1) => ({ name, min: [x0, y0, z0], max: [x1, y1, z1] })
  const H = P.hall, out = []
  out.push(B('hall-platform', -9000, -1150, 0, H.platH, -7000, H.plat))
  out.push(B('hall-door-step', H.door - 450, H.door + 450, 0, H.platH / 2, H.plat, H.plat + 380))
  out.push(B('enclosure-wall', -1350, 14060, 0, 1250, -6280, -5820))
  for (const b of P.braziers) out.push(B(b.name, b.x - 240, b.x + 240, 0, 760, b.z - 240, b.z + 240))
  for (const t of P.torches) out.push(B(t.name, t.x - 90, t.x + 90, 0, 2400, t.z - 90, t.z + 90))
  out.push(B('banner-pole', P.banner.x - 60, P.banner.x + 60, 0, 5200, P.banner.z - 60, P.banner.z + 60))
  out.push(B('banner-flag', P.banner.x + 300, P.banner.x + 760, 2600, 4920, P.banner.z - 320, P.banner.z + 320))
  for (const x of tableXs()) out.push(B('table-' + x, x - 560, x + 560, 0, 760, P.tables - 220, P.tables + 220))
  P.backRows.forEach((z, i) => {
    out.push(B(`guests-back-row-${i + 1}-left`, -7800, H.door - P.seatAisle + 220, 0, 620, z - 240, z + 240))
    out.push(B(`guests-back-row-${i + 1}-right`, H.door + P.seatAisle - 220, 5900, 0, 620, z - 240, z + 240))
  })
  out.push(B('guests-near-row-left', -6700, -2700, 0, 620, P.front - 260, P.front + 260))
  out.push(B('guests-near-row-right', 2900, 6700, 0, 620, P.front - 260, P.front + 260))
  P.povPair.forEach((g, i) => out.push(B('guest-pov-' + (i + 1), g.x - 260, g.x + 260, 0, 620, g.z - 260, g.z + 260)))
  const J = P.marks['jue-spot']
  out.push(B('jue-mat', J.x - 350, J.x + 350, 0, 6, J.z - 210, J.z + 210))
  out.push(B('jue-cup', J.x - 200, J.x + 200, 0, 440, J.z - 200, J.z + 200))
  if (layout?.yi) {
    const y = layout.yi, w = y.W * 1.55, dd = y.D * 1.5, c = Math.abs(Math.cos(y.yaw)), sn = Math.abs(Math.sin(y.yaw))
    const hx = (w / 2) * c + (dd / 2) * sn, hz = (w / 2) * sn + (dd / 2) * c
    out.push(B('yi-meat-stand', y.base.x - hx, y.base.x + hx, 0, layout.riser, y.base.z - hz, y.base.z + hz))
    const m = P.marks['yi-spot']
    out.push(B('yi-perch', m.x - y.W * 0.75, m.x + y.W * 0.75, 0, layout.riser, m.z - y.D * 0.75, m.z + y.D * 0.75))
  }
  return out
}

/** planar world-space UVs (mm / tile) for an axis-aligned box or plane placed at `at` */
function worldUV(geo, tile, at = [0, 0, 0]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + at[0], y = p.getY(i) + at[1], z = p.getZ(i) + at[2]
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    if (ay >= ax && ay >= az) uv.setXY(i, x / tile, z / tile)
    else if (ax >= az) uv.setXY(i, z / tile, y / tile)
    else uv.setXY(i, x / tile, y / tile)
  }
  uv.needsUpdate = true
  return geo
}

/** a dusk sky dome: warm afterglow at the horizon to deep blue overhead */
function skyDome() {
  const g = new THREE.SphereGeometry(60000, 32, 16)
  const pos = g.attributes.position, cols = []
  const stops = [[-1, '#0b0d12'], [0, '#3a2c3a'], [0.035, '#8a4e3e'], [0.09, '#5a4a66'], [0.22, '#24345a'], [0.5, '#121c36'], [1, '#080d1c']]
  const C = stops.map(([k, c]) => [k, new THREE.Color(c)])
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 60000
    let j = 0
    while (j < C.length - 2 && y > C[j + 1][0]) j++
    const [k0, c0] = C[j], [k1, c1] = C[j + 1]
    c.copy(c0).lerp(c1, clamp((y - k0) / (k1 - k0)))
    // the afterglow is strongest to the west (screen-left, −X)
    const w = Math.max(0, -pos.getX(i) / 60000) * Math.max(0, 1 - Math.abs(y) * 8)
    c.r += 0.12 * w
    c.g += 0.04 * w
    cols.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))
}

export default {
  id: 'feast',
  title: 'The ancestral feast at Yin, at dusk (forecourt of the temple hall)',

  params: {
    crowd: { turn: 0, follow: 0, gasp: 0, murmur: 0.35 },
    drag: { on: 0, auto: 1, x: -3300, z: -1250, fromX: -3300, fromZ: -1250, kick: 1 },
    fire: { value: 1 },
    jue: { creep: 0, cower: 0, follow: 1, look: 0 },
  },

  look: {
    exposure: 0.95, bg: '#1a2338', fogNear: 3.0, fogFar: 12,
    key: '#ffd2a0', keyI: 4.6, keySoft: 6, fill: '#7a94d0', fillI: 1.3, rim: '#ffae68', rimI: 3.0,
    accent: '#ff7a2a', accentI: 0, sky: '#3c4c78', ground: '#100c0a', ambI: 0.55,
    lamp: '#ffa04a', lampI: 1.15, flicker: 0.22, wallGlow: '#b45a1e', wallGlowI: 0.42,
    wall: '#5e4a3e', floor: '#5c4e42', lacquer: '#0e0a09', trim: '#7a1d12',
    saturate: 1.06, contrast: 1.06, vignette: 0.4,
    dusk: 1, embers: 1, steam: 1,
  },

  // DING on the run at its default home; YI on her zu (meat stand) at the run's near edge, far enough
  // forward that DING hauled along the run misses it by a whisker (see obstacles / the clearance audit).
  staging: (s) => ({ ding: { z: s.ding.z - 60 }, yi: { z: 600 } }),

  marks: (layout) => {
    const m = structuredClone(P.marks)
    m['yi-spot'].y = layout.riser
    return m
  },

  shots: (L) => ({
    // the whole run, from the onlookers' side, a little too far and a little high
    'news-wide': { target: [800, 700, -700], azimuth: 2, elevation: 6, w: 7400, h: 3300, fov: 34 },
    // following position (pair with "follow": "ding"): DING plus the AXE ahead of him
    'news-mid': { target: [250, 650, -650], azimuth: -5, elevation: 5, w: 2900, h: 1650, fov: 32 },
    // past the shoulders of two guests in the near row
    'crowd-pov': { target: [-200, 560, -700], azimuth: -16, elevation: 0, w: 4600, h: 2600, fov: 24, dist: 6200 },
    // back at the glowing doorway he is being removed from
    'hall-door': { target: [-3300, 1050, -2600], azimuth: 14, elevation: 3, w: 3200, h: 1800, fov: 32 },
    // YI's perch at the near right
    'yi-pop': { target: [3100, 680, 2100], azimuth: -12, elevation: 3, w: 1300, h: 820, fov: 30 },
    // DING near drag-mid with the featured wine cup small in the foreground, low from the near-left
    // (pair with "follow": "ding" to keep him framed as he moves)
    'jue-two': { target: [-620, 430, -180], azimuth: 14, elevation: 2, w: 3000, h: 1690, fov: 30 },
  }),

  // the playable extent: the run, the approach from the hall door, YI's spot and the jue's mat
  // collision boxes for the clearance audit: import the module and call obstacles(layout)
  obstacles,

  stage: { xMin: -4300, xMax: 6200, zMin: -1900, zMax: 2500 },

  safe: () => ({ min: [-12000, 90, P.hall.plat + 250], max: [12000, 7000, 16000] }),

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer, { tint: '#e6e2ea' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('feast')
    const LH = layout.riser

    // the hosts' live positions: the engine moves their slots (blocking) before update() runs,
    // so reading them is a pure function of t. Found once, by their staged position.
    const slotOf = (p) => scene.children.find((o) => o !== root && o.isGroup && o.position.distanceTo(p.base) < 1 && Math.abs(o.scale.x - p.scale) < 1e-6) || null
    const slots = { ding: slotOf(d), yi: slotOf(y), ...(layout.yue ? { yue: slotOf(layout.yue) } : {}) }

    // ------------------------------------------------------------ materials
    const T = { ground: groundTexture(), rammed: rammedTexture(), daub: daubTexture(), thatch: thatchTexture(), mat: matTexture(), patina: patinaTexture(), scuff: scuffTexture() }
    const mat = {
      ground: new THREE.MeshStandardMaterial({ map: T.ground, bumpMap: T.ground, bumpScale: 2, roughness: 0.97, metalness: 0, envMapIntensity: 0.1 }),
      path: new THREE.MeshStandardMaterial({ map: T.ground, color: '#d8c8b0', roughness: 0.95, metalness: 0, envMapIntensity: 0.1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
      rammed: new THREE.MeshStandardMaterial({ map: T.rammed, bumpMap: T.rammed, bumpScale: 3, roughness: 0.97, metalness: 0, envMapIntensity: 0.1 }),
      daub: new THREE.MeshStandardMaterial({ map: T.daub, roughness: 0.95, metalness: 0, envMapIntensity: 0.1 }),
      thatch: new THREE.MeshStandardMaterial({ map: T.thatch, bumpMap: T.thatch, bumpScale: 3, roughness: 1, metalness: 0, envMapIntensity: 0.05 }),
      post: materials.matte('#5a1a10', 0.6, 0.3),
      timber: materials.matte('#3a2618', 0.8, 0.2),
      mat: new THREE.MeshStandardMaterial({ map: T.mat, roughness: 0.95, metalness: 0, envMapIntensity: 0.1 }),
      guest: new THREE.MeshStandardMaterial({ map: T.patina, color: '#a4aa92', roughness: 0.48, metalness: 0.55, envMapIntensity: 0.8, side: THREE.DoubleSide }),
      guestWarm: new THREE.MeshStandardMaterial({ map: T.patina, color: '#b8a888', roughness: 0.45, metalness: 0.6, envMapIntensity: 0.8, side: THREE.DoubleSide }),
      eye: new THREE.MeshStandardMaterial({ color: '#d8ccb0', roughness: 0.35, metalness: 0.2, envMapIntensity: 0.6 }),
      pupil: new THREE.MeshStandardMaterial({ color: '#0c0a08', roughness: 0.3, metalness: 0, envMapIntensity: 0.3 }),
      lacquer: materials.lacquer('#0e0a09'),
      cinnabar: materials.cinnabar('#8a2414'),
      pottery: materials.matte('#5c564e', 0.85, 0.25),
      millet: materials.matte('#c8a050', 0.9, 0.1),
      meat: new THREE.MeshStandardMaterial({ color: '#7a3a20', roughness: 0.45, metalness: 0, envMapIntensity: 0.4 }),
      fruit: materials.matte('#9a5a24', 0.6, 0.2),
      cloth: new THREE.MeshStandardMaterial({ color: '#7a1d12', roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.1 }),
      scuff: new THREE.MeshStandardMaterial({ map: T.scuff, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3 }),
    }
    const TILE = 2200

    // ------------------------------------------------------------ ground, run, sky
    const sky = skyDome()
    sky.renderOrder = -10
    root.add(sky)
    const ground = add(worldUV(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), TILE), mat.ground, 0, 0, 0, false)
    ground.receiveShadow = true
    // the beaten run: a paler trodden strip along the path, and the approach from the door
    const runLen = P.path.x1 - P.path.x0
    add(worldUV(new THREE.PlaneGeometry(runLen, 1500).rotateX(-Math.PI / 2), TILE, [(P.path.x0 + P.path.x1) / 2, 0, P.path.z]), mat.path, (P.path.x0 + P.path.x1) / 2, 1, P.path.z, false)
    add(worldUV(new THREE.PlaneGeometry(1300, 1500).rotateX(-Math.PI / 2), TILE, [P.marks.door.x, 0, -1400]), mat.path, P.marks.door.x, 1.2, -1400, false)

    // ------------------------------------------------------------ the hall
    const H = P.hall
    const box = (x0, x1, y0, y1, z0, z1, m, tile = 1200) => {
      const at = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]
      return add(worldUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), tile, at), m, ...at, false)
    }
    const hx0 = -9000, hx1 = -1150
    box(hx0, hx1, 0, H.platH, -7000, H.plat, mat.rammed) // the rammed-earth platform
    // the court's far side, right of the hall: a low rammed-earth enclosure wall with a thatch coping,
    // and the dusk sky above it
    box(hx1 - 200, 14000, 0, 1150, -6200, -5900, mat.rammed, 900)
    box(hx1 - 260, 14060, 1150, 1250, -6280, -5820, mat.thatch, 900)
    box(H.door - 450, H.door + 450, 0, H.platH / 2, H.plat, H.plat + 380, mat.rammed) // a step up to the door
    // daub wall with the doorway cut out
    const dw0 = H.door - 380, dw1 = H.door + 380, dTop = H.platH + 2050
    const ws = new THREE.Shape()
    ws.moveTo(hx0, H.platH)
    ws.lineTo(hx1, H.platH)
    ws.lineTo(hx1, 3300)
    ws.lineTo(hx0, 3300)
    ws.closePath()
    const hole = new THREE.Path()
    hole.moveTo(dw0, H.platH)
    hole.lineTo(dw0, dTop)
    hole.lineTo(dw1, dTop)
    hole.lineTo(dw1, H.platH)
    hole.closePath()
    ws.holes.push(hole)
    const wallGeo = new THREE.ShapeGeometry(ws)
    {
      const p = wallGeo.attributes.position, uv = wallGeo.attributes.uv
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1400, p.getY(i) / 1400)
    }
    add(wallGeo, mat.daub, 0, 0, H.front - 150, false)
    // the doorway: a warm interior (feast lamps inside), door posts and lintel
    const inner = add(new THREE.PlaneGeometry(dw1 - dw0 + 600, dTop - H.platH + 200), new THREE.MeshBasicMaterial({ color: '#8c8c8c', map: radialTexture([[0, 'rgba(255,190,110,1)'], [0.55, 'rgba(200,100,40,1)'], [1, 'rgba(60,24,10,1)']]), fog: false }), H.door, (H.platH + dTop) / 2, H.front - 1300, false)
    inner.receiveShadow = false
    for (const s of [-1, 1]) box(H.door + s * 430 - 50, H.door + s * 430 + 50, H.platH, dTop + 120, H.front - 200, H.front - 80, mat.post)
    box(dw0 - 120, dw1 + 120, dTop, dTop + 140, H.front - 220, H.front - 60, mat.timber)
    // a band of side-wall depth inside the doorway so it isn't a flat sticker
    for (const s of [-1, 1]) add(new THREE.PlaneGeometry(1150, dTop - H.platH).rotateY(s * Math.PI / 2), mat.daub, H.door + s * 380, (H.platH + dTop) / 2, H.front - 720, false)
    // posts along the front (red-lacquered timber on stone-pad bases)
    for (let x = hx0 + 600; x < hx1; x += 1700) {
      if (Math.abs(x - H.door) < 600) continue
      add(new THREE.CylinderGeometry(105, 115, 3000 - H.platH, 14), mat.post, x, H.platH + (3000 - H.platH) / 2, H.front + 150, false)
      add(new THREE.CylinderGeometry(170, 190, 60, 14), mat.rammed, x, H.platH + 30, H.front + 150, false)
    }
    // the eaves: a deep thatched roof over a timber eave beam
    box(hx0, hx1, 2960, 3120, H.front + 50, H.front + 300, mat.timber)
    {
      const depth = 3600, rise = 1800
      const g = new THREE.BoxGeometry(hx1 - hx0 + 800, 180, Math.hypot(depth, rise))
      const roof = add(worldUV(g, 900), mat.thatch, (hx0 + hx1) / 2, 3150 + rise / 2, H.front + 700 - depth / 2, false)
      roof.rotation.x = Math.atan2(rise, depth)
    }
    // the door: where the hall's light falls out onto the court
    const doorGlow = glowCard(root, { w: 1500, h: 1700, x: H.door, y: 1250, z: H.front - 120 })
    const doorLight = new THREE.PointLight('#ffa050', 0, 6500, 2)
    doorLight.position.set(H.door, 1500, H.front + 300)
    root.add(doorLight)

    // ------------------------------------------------------------ the guests (bronzes) and the meal
    const kinds = {
      gu: { geo: guGeometry(), s: [1.5, 1.9], eye: [0.42, 0.62, 0.42], m: mat.guest },
      jue: { geo: jueGeometry(), s: [1.7, 2.1], eye: [0.36, 0.72, 0.4], m: mat.guest },
      gui: { geo: guiGeometry(), s: [1.4, 1.8], eye: [0.38, 0.62, 0.95], m: mat.guestWarm },
      ding3: { geo: ding3Geometry(), s: [1.4, 1.8], eye: [0.34, 0.72, 0.92], m: mat.guestWarm },
      bell: { geo: bellStandGeometry(), s: [1.3, 1.6], eye: [0.28, 0.62, 0.35], m: mat.guest },
    }
    for (const k of Object.values(kinds)) {
      k.geo.computeBoundingBox()
      const bb = k.geo.boundingBox
      k.h = bb.max.y
      k.rx = Math.max(bb.max.x, -bb.min.x)
      k.rz = Math.max(bb.max.z, -bb.min.z)
    }
    const guests = []
    const pick = () => {
      const u = r()
      return u < 0.26 ? 'gu' : u < 0.48 ? 'jue' : u < 0.7 ? 'gui' : u < 0.92 ? 'ding3' : 'bell'
    }
    const seat = (x, z, yaw, kind = pick(), holding = false) => {
      const K = kinds[kind]
      const s = K.s[0] + r() * (K.s[1] - K.s[0])
      guests.push({ kind, x, z, yaw, s, ph: r() * 100, hv: r(), holding })
    }
    // back rows on mats, facing the run, with an aisle at the door
    const mats = []
    P.backRows.forEach((z, row) => {
      for (let x = -7600 + row * 260; x < 5600; x += 520 + r() * 60) {
        if (Math.abs(x - H.door) < P.seatAisle) continue
        seat(x, z + (r() - 0.5) * 60, (r() - 0.5) * 0.3)
      }
      for (let x = -7600; x < 5600; x += 2400) if (Math.abs(x + 1100 - H.door) > P.seatAisle + 1150) mats.push([x + 1100, z, 2300, 420])
    })
    // near row (the onlookers' side), backs to the camera, gap in the middle for the cameras
    for (let x = -6400; x < 6400; x += 560 + r() * 80) {
      if (x > -2900 && x < 3000) continue
      seat(x, P.front + (r() - 0.5) * 80, Math.PI + (r() - 0.5) * 0.4)
    }
    // the crowd-pov pair, close to the near row's gap
    // (the crowd-pov camera sits at about (−1910, 560, 5250) looking back at the run)
    seat(P.povPair[0].x, P.povPair[0].z, Math.PI - 0.35, 'gui', true)
    seat(P.povPair[1].x, P.povPair[1].z, Math.PI + 0.3, 'gu')
    guests[guests.length - 1].s = 2.0
    guests[guests.length - 2].s = 1.9
    mats.push([-1490, 3770, 1700, 520])
    for (let x = -6400; x < 6400; x += 2400) if (x + 1100 < -3000 || x + 1100 > 3300) mats.push([x + 1100, P.front, 2300, 440])
    // two guests are holding food: a heap of millet on a tureen, meat on a tripod
    guests[3].holding = true
    guests.find((g) => g.kind === 'ding3' && g.z < 0 && g.x > 1000) && (guests.find((g) => g.kind === 'ding3' && g.z < 0 && g.x > 1000).holding = true)
    for (const [x, z, w, dd] of mats) add(new THREE.PlaneGeometry(w, dd).rotateX(-Math.PI / 2), mat.mat, x, 3, z, false)

    // instanced bodies, eyes and pupils, re-posed every frame from the crowd params
    const byKind = {}
    for (const [k, K] of Object.entries(kinds)) {
      const list = guests.filter((g) => g.kind === k)
      if (!list.length) continue
      const im = new THREE.InstancedMesh(K.geo, K.m, list.length)
      im.castShadow = false
      im.receiveShadow = true
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      root.add(im)
      byKind[k] = { im, list }
    }
    const eyeGeo = new THREE.SphereGeometry(1, 10, 6)
    const eyes = new THREE.InstancedMesh(eyeGeo, mat.eye, guests.length * 2)
    const pupils = new THREE.InstancedMesh(eyeGeo, mat.pupil, guests.length * 2)
    for (const im of [eyes, pupils]) {
      im.castShadow = false
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      root.add(im)
    }
    // food held by guests (follows its holder)
    const holders = guests.filter((g) => g.holding)
    const heldGeo = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)
    const held = new THREE.InstancedMesh(heldGeo, mat.millet, holders.length)
    held.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    root.add(held)

    // low lacquer tables in front of the back rows, laid with the succulent meal
    const tables = []
    for (let x = -6800; x < 5200; x += 1500) {
      if (!tableXs().includes(x)) continue
      tables.push(x)
      add(new THREE.BoxGeometry(1100, 34, 420), mat.lacquer, x, 210, P.tables, false)
      add(new THREE.BoxGeometry(1104, 10, 424), mat.cinnabar, x, 196, P.tables, false)
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(60, 194, 380), mat.lacquer, x + s * 480, 97, P.tables, false)
    }
    // the dishes: millet in pottery bowls, meat on the bone, fruit, a steaming tureen
    const bowls = [], millets = [], meats = [], fruit = []
    for (const x of tables)
      for (let k = 0; k < 3; k++) {
        const bx = x - 360 + k * 360 + (r() - 0.5) * 60, bz = P.tables + (r() - 0.5) * 140
        const u = r()
        if (u < 0.45) {
          bowls.push({ x: bx, y: 227, z: bz, s: 0.62 })
          millets.push({ x: bx, y: 262, z: bz, sx: 62, sy: 30, sz: 62 })
        } else if (u < 0.8) meats.push({ x: bx, y: 250, z: bz, rx: r() * 0.4, ry: r() * 3, rz: r() * 0.4, sx: 90, sy: 34, sz: 55 })
        else for (let j = 0; j < 4; j++) fruit.push({ x: bx + (r() - 0.5) * 80, y: 245 + j * 6, z: bz + (r() - 0.5) * 70, s: 22 })
      }
    const dummy = new THREE.Object3D()
    const instanced = (geo, material, list) => {
      const im = new THREE.InstancedMesh(geo, material, list.length)
      list.forEach((o, i) => {
        dummy.position.set(o.x, o.y, o.z)
        dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0)
        dummy.scale.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)
        dummy.updateMatrix()
        im.setMatrixAt(i, dummy.matrix)
      })
      im.castShadow = false
      im.receiveShadow = true
      root.add(im)
      return im
    }
    instanced(basinGeometry(), mat.pottery, bowls)
    instanced(heldGeo, mat.millet, millets)
    instanced(new THREE.SphereGeometry(1, 10, 6), mat.meat, meats)
    instanced(new THREE.SphereGeometry(1, 8, 6), mat.fruit, fruit)
    // the steaming tureen: a big zun-sized gui of stew, centre-right behind the run
    const stewX = tables.reduce((a, b) => (Math.abs(b - 1600) < Math.abs(a - 1600) ? b : a)) + 120
    const stew = add(guiGeometry(), mat.guestWarm, stewX, 227, P.tables, false)
    stew.scale.setScalar(1.6)
    add(new THREE.CircleGeometry(150, 20).rotateX(-Math.PI / 2), mat.meat, stewX, 227 + 136 * 1.6, P.tables, false)
    const steam = particles(root, { n: 70, seed: 'feast-steam', box: { min: [stewX - 70, 460, P.tables - 60], max: [stewX + 70, 1300, P.tables + 60] }, size: 120, color: '#d8d4cc', opacity: 0.12, speed: 120, drift: 60, additive: false })
    // a zun of wine on the table nearest the door
    add(zunGeometry(), mat.guest, tables.reduce((a, b) => (Math.abs(b - (H.door + 1300)) < Math.abs(a - (H.door + 1300)) ? b : a)), 227, P.tables, false).scale.setScalar(1.3)

    // ------------------------------------------------------------ YI's perches
    // her home: a zu (the lacquered meat stand) at the run's near edge — the table DING nearly takes
    const zu = (x, z, h, w, dd, yaw = 0) => {
      const g = new THREE.Group()
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 50, dd), mat.lacquer)
      top.position.y = h - 25
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 6, 14, dd + 6), mat.cinnabar)
      band.position.y = h - 44
      g.add(top, band)
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(50, h - 50, dd * 0.86), mat.lacquer)
        leg.position.set(s * (w / 2 - 70), (h - 50) / 2, 0)
        const foot = new THREE.Mesh(new THREE.BoxGeometry(80, 26, dd * 0.92), mat.cinnabar)
        foot.position.set(s * (w / 2 - 70), 13, 0)
        g.add(leg, foot)
      }
      for (const m of g.children) m.castShadow = m.receiveShadow = true
      g.position.set(x, 0, z)
      g.rotation.y = yaw
      root.add(g)
      return g
    }
    if (LH > 1) zu(y.base.x, y.base.z, LH, y.W * 1.55, y.D * 1.5, y.yaw)
    // her bystander's perch at the near right: a stack of lacquer chests at riser height
    {
      const m = P.marks['yi-spot']
      const w = y.W * 1.5, dd = y.D * 1.5
      box(m.x - w / 2, m.x + w / 2, 0, LH * 0.55, m.z - dd / 2, m.z + dd / 2, mat.lacquer)
      box(m.x - w / 2 + 30, m.x + w / 2 - 30, LH * 0.55, LH, m.z - dd / 2 + 30, m.z + dd / 2 - 30, mat.lacquer)
      box(m.x - w / 2 - 3, m.x + w / 2 + 3, LH * 0.55 - 14, LH * 0.55, m.z - dd / 2 - 3, m.z + dd / 2 + 3, mat.cinnabar)
    }

    // ------------------------------------------------------------ fire: braziers, torches, lamps
    const braziers = P.braziers.map((b, i) => {
      const g = new THREE.Group()
      const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [160, 6], [210, 80], [222, 120], [210, 124], [150, 70]].map(([a, b]) => new THREE.Vector2(a, b)), 18), mat.guestWarm)
      bowl.position.y = 520
      g.add(bowl)
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(18, 24, 540, 6), mat.guestWarm)
        leg.position.set(Math.cos(a) * 140, 265, Math.sin(a) * 140)
        leg.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15)
        g.add(leg)
      }
      const coal = new THREE.Mesh(new THREE.CylinderGeometry(195, 150, 30, 18), new THREE.MeshBasicMaterial({ color: '#ff6a20', fog: false }))
      coal.position.y = 630
      g.add(coal)
      // flames: a few additive tongues
      const flameMat = new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,230,170,1)'], [0.35, 'rgba(255,150,50,0.8)'], [1, 'rgba(255,80,10,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
      const tongues = []
      for (let k = 0; k < 4; k++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flameMat)
        g.add(f)
        tongues.push(f)
      }
      g.position.set(b.x, 0, b.z)
      root.add(g)
      const light = new THREE.PointLight('#ff9a40', 0, 4200, 2)
      light.position.set(b.x, 900, b.z + 150)
      root.add(light)
      const glow = glowCard(root, { w: 1000, h: 900, x: b.x, y: 820, z: b.z - 40 })
      const em = particles(root, { n: 50, seed: 'feast-embers-' + i, box: { min: [b.x - 120, 650, b.z - 120], max: [b.x + 120, 2600, b.z + 120] }, size: 22, color: '#ffb060', speed: 260, drift: 90 })
      return { ...b, tongues, flameMat, light, glow, em, seed: 31 + i * 7, coalMat: coal.material }
    })
    // torch posts on the onlookers' side: flames in the foreground corners (no light of their own)
    const torches = P.torches.map(({ x, z }, i) => {
      add(new THREE.CylinderGeometry(55, 70, 2100, 10), mat.timber, x, 1050, z, false)
      const l = oilLamp(root, { x, z, y: 2100, stand: false, scale: 2.2, seed: 41 + i * 5, add })
      l.light.visible = false
      return l
    })
    // small oil lamps on the tables
    const tableLamps = tables.filter((_, i) => i % 2 === 1).map((x, i) => {
      const l = oilLamp(root, { x: x + 420, z: P.tables - 120, y: 227, stand: false, scale: 0.9, seed: 51 + i * 3, add })
      l.light.visible = false
      return l
    })

    // the banner pole: a long red pennant on a tall pole behind the run (sways in the dusk air)
    const bannerX = P.banner.x, bannerZ = P.banner.z
    add(new THREE.CylinderGeometry(40, 50, 5200, 8), mat.timber, bannerX, 2600, bannerZ, false)
    add(new THREE.BoxGeometry(900, 40, 40), mat.timber, bannerX + 400, 4900, bannerZ, false)
    const flagGeo = new THREE.PlaneGeometry(380, 2200, 2, 12)
    const flagBase = Float32Array.from(flagGeo.attributes.position.array)
    const flag = add(flagGeo, mat.cloth, bannerX + 520, 4880 - 1100, bannerZ, false)

    // ------------------------------------------------------------ the featured guest: a little jue
    const JS = P.marks['jue-spot']
    const jueMat = new THREE.MeshStandardMaterial({ map: T.patina, color: '#e0dcbc', roughness: 0.34, metalness: 0.6, envMapIntensity: 1.3, side: THREE.DoubleSide })
    const jueK = kinds.jue
    const fj = new THREE.Group()
    const fjBody = new THREE.Group() // squash/lean pivot at the feet
    fj.add(fjBody)
    const fjMesh = new THREE.Mesh(jueK.geo, jueMat)
    fjMesh.castShadow = false
    fjBody.add(fjMesh)
    // a cast rib round the waist and a little cap on each post: the extra detail the extras lack
    const rib = new THREE.Mesh(new THREE.TorusGeometry(35, 2.5, 5, 24), jueMat)
    rib.rotation.x = Math.PI / 2
    rib.scale.set(1, 0.8, 1)
    rib.position.y = 112
    fjBody.add(rib)
    const fjEyes = [-1, 1].map((sd) => {
      const ex = sd * jueK.rx * 0.34, ey = jueK.h * 0.66, ez = jueK.rz * 0.42 + 6
      const w = new THREE.Mesh(eyeGeo, mat.eye)
      const p = new THREE.Mesh(eyeGeo, mat.pupil)
      w.position.set(ex, ey, ez)
      p.position.set(ex, ey, ez + 6)
      fjBody.add(w, p)
      return { w, p, ex, ey, ez }
    })
    const FJS = 2.0 // a touch bigger than the extras' jue, still small beside DING
    fj.scale.setScalar(FJS)
    root.add(fj)
    add(new THREE.PlaneGeometry(700, 420).rotateX(-Math.PI / 2), mat.mat, JS.x, 3, JS.z, false) // its mat
    const fjBlot = new THREE.Mesh(new THREE.PlaneGeometry(220, 180).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(0,0,0,0.7)'], [0.45, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    fjBlot.renderOrder = 1
    root.add(fjBlot)
    // its own small warm light from front-left above (no shadow), so it reads beside the hosts
    const fjLight = new THREE.SpotLight('#ffcf9a', 0, 0, 0.2, 0.7, 0)
    root.add(fjLight, fjLight.target)
    const creepTo = new THREE.Vector2(P.marks['drag-start'].x - JS.x, P.marks['drag-start'].z - JS.z).normalize().multiplyScalar(1600)

    // ------------------------------------------------------------ drag scuffs
    const scuff = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat.scuff)
    scuff.receiveShadow = true
    scuff.renderOrder = 3 // after the (transparent) beaten-path strip, so the strip never washes it out
    root.add(scuff)
    T.scuff.wrapT = THREE.ClampToEdgeWrapping
    // dust kicked up round DING's feet while he is hauled (rides along with him)
    const kickG = new THREE.Group()
    root.add(kickG)
    const kickDust = particles(kickG, { n: 90, seed: 'feast-kick', box: { min: [-d.W * 0.7, 10, -d.D * 0.6], max: [d.W * 0.7, 420, d.D * 0.6] }, size: 90, color: '#c8ac80', opacity: 0, speed: 260, drift: 110, additive: false })

    // ------------------------------------------------------------ light
    const contacts = contactShadows(root, layout)
    // a third puppet (the AXE) gets a blot too, and every blot follows its host along the run
    if (layout.yue) {
      const c = contacts.ding.clone()
      c.material = contacts.ding.material.clone()
      c.scale.set(layout.yue.W * 1.25 + 20, layout.yue.D * 1.25 + 20, 1)
      c.position.set(layout.yue.base.x, layout.yue.base.y + 0.5, layout.yue.base.z)
      root.add(c)
      contacts.yue = c
    }
    const wash = glowCard(root, { w: span * 2.2, h: span * 1.3, x: cx, y: d.H * 0.8, z: P.backRows[1] - 300 })
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    const keyOff = rig.key.position.clone().sub(aim)
    const keyDist = keyOff.length()
    const fillOff = rig.fill.position.clone().sub(aim)
    const rimOff = rig.rim.position.clone().sub(aim)
    const tmpAim = new THREE.Vector3()
    const mur0 = (t) => 2 * Math.max(0, noise1(t * 2.3, 77))
    const M4 = new THREE.Matrix4(), EM = new THREE.Matrix4(), Q = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E = new THREE.Euler()

    return {
      contacts,
      obstacles: obstacles(layout), // the same boxes, on the built set (for an auditor holding the instance)
      update(t, state) {
        const { look: L, level, params } = state
        const fl = rig.apply(L, t)
        mat.ground.color.set(L.floor)
        mat.daub.color.set(L.wall)
        const dk = L.dusk ?? 1
        sky.material.color.setScalar(dk)
        // the hosts' live positions (the contact blots go with them, staying on the ground they stand on)
        const dpos = slots.ding ? slots.ding.position : d.base
        const ypos = slots.yi ? slots.yi.position : y.base
        for (const [id, sl] of Object.entries(slots)) if (sl && contacts[id]) contacts[id].position.set(sl.position.x, sl.position.y + 0.5, sl.position.z)
        // the fire key and the rim follow the action: aimed between the hosts (clamped to the run)
        const lo = Math.min(dpos.x, ypos.x), hi = Math.max(dpos.x, ypos.x)
        const half = (hi - lo) / 2
        tmpAim.set(clamp((lo + hi) / 2, -6000, 7000), aim.y, (dpos.z + ypos.z) / 2)
        rig.key.position.copy(tmpAim).add(keyOff)
        rig.key.target.position.copy(tmpAim)
        rig.key.angle = Math.min(1.0, Math.atan((Math.max(R * 1.5, half + d.W)) / keyDist))
        rig.fill.position.copy(tmpAim).add(fillOff)
        rig.fill.target.position.copy(tmpAim)
        rig.rim.position.copy(tmpAim).add(rimOff)
        rig.rim.target.position.copy(tmpAim)
        rig.rim.angle = rig.key.angle
        wash.mesh.position.x = tmpAim.x
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8))

        // fire (flame cards turn to face the camera)
        const cp = state.camera?.pos
        const camX = cp ? (cp.x ?? cp[0]) : 0, camZ = cp ? (cp.z ?? cp[2]) : 10000
        const F = params.fire?.value ?? 1
        braziers.forEach((b, i) => {
          const f = flicker(t, b.seed, 0.35)
          b.tongues.forEach((m, k) => {
            const ph = t * (2.2 + k * 0.7) + k * 1.9 + b.seed
            const hgt = (230 + 110 * noise1(ph, b.seed + k)) * F
            m.scale.set(120 + 40 * noise1(ph * 1.3, k), hgt, 1)
            m.position.set(Math.sin(k * 2.1) * 70 + 25 * noise1(ph * 2, k + 9), 640 + hgt / 2, Math.cos(k * 2.1) * 40)
            m.rotation.y = Math.atan2(camX - b.x, camZ - b.z) // face the camera
          })
          b.flameMat.opacity = Math.min(1, L.lampI) * F
          b.light.color.set(L.lamp)
          b.light.intensity = 1.1e6 * L.lampI * f * F
          b.glow.set(L.lamp, 0.2 * L.lampI * f * F)
          b.em.update(t, { wind: 0.4 })
          b.em.mat.opacity = 0.8 * (L.embers ?? 1) * F
          void i
        })
        doorGlow.set(L.lamp, 0.16 * L.lampI * flicker(t, 3, 0.1))
        doorLight.color.set(L.lamp)
        doorLight.intensity = 2.2e6 * L.lampI * flicker(t, 3, 0.15)
        const lean = 0.4 * ((level?.ding || 0) - (level?.yi || 0))
        for (const l of torches) l.update(L, t, { lean: 0.3 + 0.2 * Math.sin(t * 0.7) })
        for (const l of tableLamps) l.update(L, t, { lean })
        steam.update(t, { wind: 0.3 })
        steam.mat.opacity = 0.12 * (L.steam ?? 1)

        // banner sway
        {
          const p = flagGeo.attributes.position
          for (let i = 0; i < p.count; i++) {
            const by = flagBase[i * 3 + 1], bx = flagBase[i * 3]
            const k = (1100 - by) / 2200 // 0 at the top … 1 at the tail
            p.setZ(i, k * k * (220 * Math.sin(t * 1.3 + k * 3) + 80 * Math.sin(t * 2.9 + bx * 0.01 + k * 6)))
            p.setX(i, bx + k * k * 120 * Math.sin(t * 0.8 + 1))
          }
          p.needsUpdate = true
          void flag
        }

        // the crowd
        const C = params.crowd || {}
        const turn = C.turn ?? 0, follow = C.follow ?? 0, gasp = C.gasp ?? 0, murmur = C.murmur ?? 0
        let e = 0, h = 0
        for (const { im, list } of Object.values(byKind)) {
          const K = kinds[list[0].kind]
          list.forEach((g, i) => {
            let yaw = g.yaw + turn * 0.9 * (g.z > 0 ? -1 : 1)
            if (follow > 0) {
              const want = Math.atan2(dpos.x - g.x, dpos.z - g.z)
              let dy = want - yaw
              dy = Math.atan2(Math.sin(dy), Math.cos(dy))
              yaw += clamp(dy, -1.3, 1.3) * follow
            }
            const mur = murmur * (0.6 + 0.4 * g.hv)
            yaw += mur * 0.07 * noise1(t * 1.1 + g.ph, 7)
            const ga = gasp * (0.65 + 0.35 * g.hv)
            const hop = 55 * ga * Math.max(0, Math.sin(Math.min(1, ga * 1.4) * Math.PI)) + mur * 5 * Math.max(0, noise1(t * 3.1 + g.ph, 3))
            const pitch = -0.2 * ga + mur * 0.03 * noise1(t * 1.7 + g.ph, 5)
            const roll = mur * 0.04 * noise1(t * 1.3 + g.ph, 11)
            V3.set(g.x, hop, g.z)
            Q.setFromEuler(E.set(pitch, yaw, roll, 'YXZ'))
            S3.setScalar(g.s)
            M4.compose(V3, Q, S3)
            im.setMatrixAt(i, M4)
            // boss eyes on the front, pupils looking where the body looks (+ a little more toward DING)
            for (const sd of [-1, 1]) {
              const ex = sd * K.rx * K.eye[0], ey = K.h * K.eye[1], ez = K.rz * K.eye[2] + 4
              const er = Math.max(14, K.rx * 0.16)
              dummy.position.set(ex, ey, ez)
              dummy.rotation.set(0, 0, 0)
              dummy.scale.set(er, er, er * 0.55)
              dummy.updateMatrix()
              EM.multiplyMatrices(M4, dummy.matrix)
              eyes.setMatrixAt(e, EM)
              dummy.position.set(ex + (follow > 0 ? clamp((dpos.x - g.x) / 3000, -1, 1) * er * 0.25 : 0), ey + er * 0.05, ez + er * 0.5)
              dummy.scale.set(er * 0.45, er * 0.45, er * 0.3)
              dummy.updateMatrix()
              pupils.setMatrixAt(e, EM.multiplyMatrices(M4, dummy.matrix))
              e++
            }
            if (g.holding) {
              dummy.position.set(0, K.h * 0.96, 0)
              dummy.rotation.set(0, 0, 0)
              dummy.scale.set(K.rx * 0.8, K.h * 0.18, K.rx * 0.8)
              dummy.updateMatrix()
              held.setMatrixAt(h++, EM.multiplyMatrices(M4, dummy.matrix))
            }
          })
          im.instanceMatrix.needsUpdate = true
        }
        eyes.instanceMatrix.needsUpdate = pupils.instanceMatrix.needsUpdate = held.instanceMatrix.needsUpdate = true

        // the featured jue: creep (hops toward the hall end), cower, watch DING
        {
          const J = params.jue || {}
          const creep = clamp(J.creep ?? 0), cower = clamp(J.cower ?? 0), jf = J.follow ?? 1, jl = J.look ?? 0
          const hops = 6
          const hop = Math.abs(Math.sin(creep * hops * Math.PI)) * 70 * (1 - cower * 0.7)
          const x = JS.x + creepTo.x * creep, z = JS.z + creepTo.y * creep
          // cowering pulls it back a little, away from DING
          const ax = dpos.x - x, az = dpos.z - z, al = Math.hypot(ax, az) || 1
          const bx = x - (ax / al) * 90 * cower, bz = z - (az / al) * 90 * cower
          fj.position.set(bx, hop + mur0(t), bz)
          const want = Math.atan2(dpos.x - bx, dpos.z - bz)
          // it turns toward DING but never shows the camera its back (its face stays at least 3/4 on)
          const fy = clamp(Math.atan2(Math.sin(want), Math.cos(want)) * jf + jl * 0.9, -1.15, 1.15)
          fj.rotation.y = fy
          fjBody.scale.set(1 + 0.12 * cower, 1 - 0.3 * cower, 1 + 0.12 * cower)
          fjBody.rotation.x = -0.28 * cower + 0.05 * Math.sin(creep * hops * Math.PI * 2) * (1 - cower)
          fjBody.position.x = 0.6 * Math.sin(t * 40) * cower // a little tremble
          const er = Math.max(14, jueK.rx * 0.16) * (1 + 0.55 * cower)
          for (const E of fjEyes) {
            E.w.scale.set(er, er, er * 0.55)
            E.p.scale.set(er * (0.45 - 0.15 * cower), er * (0.45 - 0.15 * cower), er * 0.3)
            E.p.position.set(E.ex + clamp((dpos.x - bx) / 2500, -1, 1) * er * 0.2 * (1 - jf * 0.5), E.ey + er * (0.08 + 0.25 * cower), E.ez + er * 0.5)
          }
          fjBlot.position.set(bx, 0.6, bz)
          fjBlot.material.opacity = 1 - clamp(hop / 120)
          fjLight.position.set(bx - 900, 1500, bz + 1300)
          fjLight.target.position.set(bx, 200, bz)
          fjLight.intensity = 4.5 * L.lampI
        }

        // drag scuffs: from (fromX, fromZ) to DING's live position (or the keyed x, z)
        const Dg = params.drag || {}
        const ex = (Dg.auto ?? 1) > 0.5 ? dpos.x : Dg.x, ez = (Dg.auto ?? 1) > 0.5 ? dpos.z : Dg.z
        const fx = Dg.fromX ?? P.marks['drag-start'].x, fz = Dg.fromZ ?? P.marks['drag-start'].z
        const len = Math.hypot(ex - fx, ez - fz)
        const on = (Dg.on ?? 1) * clamp((len - 150) / 300)
        scuff.visible = on > 0.01
        if (scuff.visible) {
          const wd = d.D * 1.05
          scuff.position.set((fx + ex) / 2, 2, (fz + ez) / 2)
          scuff.rotation.y = -Math.atan2(ez - fz, ex - fx)
          scuff.scale.set(len, 1, wd)
          T.scuff.repeat.set(len / 900, 1)
          mat.scuff.opacity = on
        }
        // being hauled = the drag verb tips and judders him; use that tip as the "moving" signal
        {
          const sl = slots.ding
          const tip = sl ? (Math.abs(sl.rotation.x) + Math.abs(sl.rotation.z)) * 57.3 + Math.max(0, sl.position.y - d.base.y) * 0.1 : 0
          const k = clamp((tip - 1) / 5) * (Dg.kick ?? 1) * (Dg.on ?? 1)
          kickG.position.set(dpos.x, 0, dpos.z)
          kickG.visible = k > 0.01
          if (kickG.visible) {
            kickDust.update(t, { wind: -0.6 })
            kickDust.mat.opacity = 0.45 * k
          }
        }
      },
      dispose() {},
    }
  },
}
