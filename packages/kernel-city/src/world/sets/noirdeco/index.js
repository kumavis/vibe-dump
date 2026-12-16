// Neon Deco Noir: Kernel City as a rain-slicked art deco metropolis at night.
// The Heights (user space) stand on the crest of a monumental dam; the dam
// face is the boundary, crossed only by glass-and-chrome lifts with neon
// syscall numbers; the kernel is a deco power district in the flooded basin
// below; the hardware rides at anchor in the harbour. Red is reserved: the
// deleted inode (the hottest red in any frame), the errno ticket, the 31G
// load line, and a hairline of privilege along the crest.
import * as THREE from 'three'
import { Builder, Atlas, M, G, FONT, rng, facadeTextures, grainTexture, pavingTextures, V3 } from './kit.js'
import { buildCity, TOP, COL, NEON } from './city.js'
import { makeSky, makeRain, makeSteam, makeStreaks, makeBeam, makeWater, makePost, makeEnv } from './fx.js'

export const meta = {
  id: 'noirdeco',
  name: 'Neon Deco Noir',
  pitch:
    'A rain-slicked art deco metropolis at night, built for a detective. Stepped towers line the crest of a monumental fluted dam; the kernel is a power district in the flooded basin below, reached only by glass lifts lit with neon syscall numbers; the hardware rides at anchor under a cold moonlit overcast. One colour is held back: red means deleted, error or privilege, and the hottest red in the city is a ghost house still tied to the Heights by a sagging gold cable.',
  order: 11,
  legend: {
    'user space': 'The Heights: deco towers on the crest of the dam, one per process, PID in neon (gabbyd · 1312 crown sign and blade, D. Private Investigations 2048 with its frosted-glass door, cron 88, sshd 311, init 1)',
    boundary: 'The Dam: a sheer fluted wall with RING 0 · KERNEL SPACE in violet neon on its face and a red privilege hairline along the crest',
    syscall: 'Glass-and-chrome lifts down the dam face; each has a neon marquee at the foot (number over script name: 0 read, 1 write, 257 openat, 62 kill), a head-house with a scissor gate on the crest, and a brass car riding the shaft',
    kernel: 'The flooded Basin at the dam foot: the Task Hall power station with its scheduler clock tower, the VFS rotunda around a leaning "/" monument with path signposts, the Inode Yard',
    inode: 'A deco bungalow in the Inode Yard: fluted pilasters, stepped door surround, lit porthole, enamel plate with inode number and link count',
    'deleted file': 'diary.log: inode 36115, the same bungalow ghosted: faded paint, door hanging open on black, porthole glass broken out, an eviction notice ("still open: PID 1312 fd 3"), outlined in red neon with LINKS 0 and a swinging "(deleted)"',
    hardware: 'The Harbour: the liner nvme0 in raised brass letters, down to her 31G load line; the packet steamer eth0 in mint neon; the interrupt exchange mast; the boot lighthouse',
    'file descriptor': 'A glowing gold cable from the socket board on the process tower (fd 0 1 2 3) to what it holds open; fd 3 runs over the crest pulley, sags across the basin with three "fd 3" tag lanterns and is shackled to the ghost house roof',
    signal: 'Telegrams posted at the brass Signal Post pillar (SIGHUP to 1312, from Dee 2048: REOPEN YOUR LOG)',
    errno: 'A red ticket hanging from the lift ticket machine: -28 ENOSPC, SYSCALL 1 write, PID 1312 fd 3',
    'ring buffer': 'dmesg on a dot-matrix zipper along the dam cornice (the narrator), and a ticker under a glass dome spilling tape',
    '/proc': 'A brass pigeonhole booth on the crest, one slot per PID; 1312 glows in a shaft of gold light with its tag "/proc/1312/fd/3 -> diary.log (deleted)"',
    'disk usage': 'A pressure gauge on a fluted pedestal pinned at 100%, USED 31G OF 31G; and the liner sitting at her 31G mark',
    scheduler: 'The clock tower of the Task Hall',
  },
}

function safe(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 40.0);
      if (gl_FragColor.r != gl_FragColor.r || gl_FragColor.g != gl_FragColor.g || gl_FragColor.b != gl_FragColor.b) gl_FragColor.rgb = vec3(0.0);`,
    )
  }
  return m
}

export function make({ renderer, scene }) {
  const root = new THREE.Group()
  const fogColor = new THREE.Color('#0a1317')
  const fog = new THREE.FogExp2(fogColor, 0.0052)

  // ------------------------------------------------------------ materials
  const env = makeEnv(renderer)
  const fac = facadeTextures(7)
  const fac2 = facadeTextures(19, 0.22)
  const grain = grainTexture(3, 200, 18)
  grain.repeat.set(14, 14)
  const asph = grainTexture(9, 120, 60)
  const pav = pavingTextures(5)
  const A = new Atlas(4096, 4096)
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: env, ...o })
  const mats = {
    facade: std({ map: fac.map, emissiveMap: fac.emissive, emissive: 0xffffff, emissiveIntensity: 2.4, roughnessMap: fac.rough, roughness: 1, metalness: 0.15, envMapIntensity: 0.8 }),
    facadeBg: std({ map: fac2.map, emissiveMap: fac2.emissive, emissive: 0xffffff, emissiveIntensity: 1.6, roughnessMap: fac2.rough, roughness: 1, metalness: 0.15, envMapIntensity: 0.6 }),
    stone: std({ map: grain, roughness: 0.6, metalness: 0.05, envMapIntensity: 0.55 }),
    pave: std({ map: pav.map, roughnessMap: pav.rough, roughness: 1, metalness: 0.15, envMapIntensity: 1.1 }),
    asphalt: std({ map: asph, roughnessMap: pav.rough, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.5 }),
    metal: std({ metalness: 1, roughness: 0.22, envMapIntensity: 1.7 }),
    lacquer: std({ metalness: 0.3, roughness: 0.16, envMapIntensity: 1.0 }),
    glass: std({ transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.7, envMapIntensity: 2.2, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    alarm: new THREE.MeshBasicMaterial({ vertexColors: true }),
    neon: new THREE.MeshBasicMaterial({ map: A.tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    neonAlarm: new THREE.MeshBasicMaterial({ map: A.tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    sign: std({ map: A.tex, emissiveMap: A.tex, emissive: new THREE.Color(0.42, 0.42, 0.42), roughness: 0.35, metalness: 0.1, envMapIntensity: 0.6 }),
    alarmSign: std({ map: A.tex, emissiveMap: A.tex, emissive: new THREE.Color(0.8, 0.8, 0.8), roughness: 0.35, metalness: 0.1, envMapIntensity: 0.6 }),
  }
  mats.glass.side = THREE.DoubleSide
  // half-float safety: a glossy surface next to a point light can overflow to
  // Inf, and the bloom chain spreads that as black blocks. Clamp and drop NaN.
  for (const m of Object.values(mats)) safe(m)

  // ------------------------------------------------------------ the city
  const city = buildCity({ mats, A })
  A.tex.needsUpdate = true
  const flags = {
    facade: { cast: true, receive: true },
    facadeBg: { cast: true, receive: true },
    stone: { cast: true, receive: true },
    metal: { cast: true, receive: true },
    lacquer: { cast: true, receive: true },
    pave: { receive: true },
    asphalt: { receive: true },
    sign: { receive: true },
    glass: { order: 3 },
    neon: { order: 4 },
    neonAlarm: { order: 4 },
  }
  root.add(city.B.build(mats, flags))
  for (const l of city.lights) root.add(l)

  // ------------------------------------------------------------ zippers (scrolling dot-matrix bands)
  const zips = []
  function zipper(text, col, k, pts, y0, h, { reverse = false } = {}) {
    const W = 4096
    const H = 96
    const cv = document.createElement('canvas')
    cv.width = W
    cv.height = H
    const g = cv.getContext('2d')
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    g.fillStyle = col
    g.font = `700 64px ${FONT.type}`
    g.textBaseline = 'middle'
    let x = 0
    while (x < W) {
      g.fillText(text, x, H / 2 + 3)
      x += g.measureText(text).width
    }
    g.fillStyle = '#000'
    for (let i = 0; i < W; i += 5) g.fillRect(i, 0, 2, H)
    for (let j = 0; j < H; j += 5) g.fillRect(0, j, W, 2)
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.anisotropy = 8
    const metres = (W / H) * h
    // strip along a polyline
    const pos = []
    const uv = []
    const idx = []
    let u = 0
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      if (i > 0) u += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) / metres
      pos.push(p[0], y0, p[1], p[0], y0 + h, p[1])
      uv.push(u, 0, u, 1)
      if (i > 0) {
        const a = (i - 1) * 2
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(k, k, k), side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(geo, mat)
    root.add(mesh)
    zips.push({ tex, speed: (reverse ? -1 : 1) * (2.2 / metres) })
  }
  zipper(
    '  [51840.426295] EXT4-fs warning (device nvme0n1p2): ext4_da_writepages: no space left  ◆  [51840.426310] gabbyd[1312]: write(3) = -28 ENOSPC  ◆  [51838.002114] logrotate[1290]: unlink /var/log/gabbyd/diary.log  ◆',
    '#cfe6ff', 1.9,
    [[-80.6, 2.64], [40.6, 2.64]], 27.65, 1.7,
  )
  {
    const x0 = city.GX - 8.4 - 0.75
    const x1 = city.GX + 8.4 + 0.75
    const zf = city.GZF + 0.75
    const zb = city.GZF - 20 - 0.3
    zipper('  DEAR DIARY · 03:14:07 STILL WRITING · 4096 BYTES MORE · NOBODY READS ME BUT I WRITE ANYWAY · DEAR DIARY ·', '#ffd08a', 2.0, [[x0, zb], [x0, zf], [x1, zf], [x1, zb]], TOP + 26.6, 1.3)
  }

  // ------------------------------------------------------------ lift cars
  const cars = []
  for (const c of city.cars) {
    const b = new Builder()
    b.box('metal', 0, 0, 0, 2.7, 0.15, 2.7, COL.brass)
    b.box('metal', 0, 2.75, 0, 2.7, 0.15, 2.7, COL.brass)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box('metal', sx * 1.3, 0, sz * 1.3, 0.1, 2.9, 0.1, COL.brass)
    for (let i = -4; i <= 4; i++) b.box('metal', i * 0.3, 0.15, 1.33, 0.03, 2.6, 0.03, COL.brass)
    b.box('glow', 0, 0.16, 0, 2.4, 2.55, 2.4, G('#ffe2b0', 0.55))
    b.box('glow', 0, 2.6, 0, 1.6, 0.06, 1.6, G('#fff1d8', 3))
    const g = b.build(mats, { metal: { cast: false } })
    g.position.set(c.x, 2, 4.6)
    root.add(g)
    cars.push({ g, ph: c.ph })
  }

  // ------------------------------------------------------------ clock hands
  const handMat = safe(new THREE.MeshStandardMaterial({ color: '#16120e', roughness: 0.4, metalness: 0.5 }))
  const hands = []
  for (const c of city.anim.clocks) {
    const grp = new THREE.Group()
    grp.position.copy(c.pos)
    grp.rotation.y = c.ry
    const hh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.7, 0.06).translate(0, 0.7, 0), handMat)
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.06).translate(0, 1.05, 0.05), handMat)
    grp.add(hh, mh)
    root.add(grp)
    hands.push({ hh, mh })
  }

  // ------------------------------------------------------------ searchlights
  const beams = []
  for (const b of city.anim.beams) {
    const bm = makeBeam({ length: 150, radius: 8, color: [0.78, 0.9, 1.0], k: 0.4 })
    bm.mesh.position.copy(b.pos)
    root.add(bm.mesh)
    beams.push({ ...b, mesh: bm.mesh, mat: bm.mat })
  }
  const lh = []
  for (const s of [0, Math.PI]) {
    const bm = makeBeam({ length: 130, radius: 7, color: [1.0, 0.93, 0.78], k: 1.3 })
    bm.mesh.position.copy(city.anim.lighthouse)
    root.add(bm.mesh)
    lh.push({ mesh: bm.mesh, off: s, mat: bm.mat })
  }

  // ------------------------------------------------------------ blinking bits
  const irqMat = new THREE.MeshBasicMaterial({ color: G(NEON.mint, 5) })
  const irq = city.anim.irq.map((p) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 6), irqMat)
    m.position.copy(p)
    root.add(m)
    return m
  })
  const cursorMat = new THREE.MeshBasicMaterial({ color: G(NEON.gold, 3) })
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.13, 0.05), cursorMat)
  cursor.position.set(city.DXc + 3.3, TOP + 25.55, -17 - 3.0 + 0.05)
  cursor.scale.set(1.5, 1.5, 1)
  root.add(cursor)

  // ------------------------------------------------------------ atmosphere
  const moonDir = new THREE.Vector3(-0.35, 0.42, -1)
  const sky = makeSky({ moonDir, fogColor })
  root.add(sky.mesh)
  const rain = makeRain([
    { min: [-110, -1, -90], size: [230, 100, 200], n: 16000, k: 0.38 },
    { min: [-30, TOP - 1, -22], size: [70, 26, 30], n: 6000, k: 0.5 },
    { min: [-10, -1, 14], size: [60, 26, 72], n: 4000, k: 0.4 },
  ])
  root.add(rain.group)
  const steam = makeSteam(city.steam)
  root.add(steam.mesh)
  const streaks = makeStreaks(city.streaks)
  root.add(streaks.mesh)
  const water = makeWater({ size: [600, 520], center: [0, 0, 120], fog, seaX: 44.5, seaZ: 86 })
  root.add(water.mesh)

  // ------------------------------------------------------------ lights
  const hemi = new THREE.HemisphereLight('#36566a', '#0c1012', 0.42)
  root.add(hemi)
  const moon = new THREE.DirectionalLight('#a9c8f0', 0.9)
  moon.position.set(-40, 140, -170)
  moon.target.position.set(-10, 0, 10)
  moon.castShadow = true
  moon.shadow.mapSize.set(4096, 4096)
  const sc = moon.shadow.camera
  sc.left = -120
  sc.right = 120
  sc.top = 120
  sc.bottom = -120
  sc.near = 10
  sc.far = 420
  moon.shadow.bias = -0.0004
  moon.shadow.normalBias = 0.04
  root.add(moon, moon.target)
  // a low violet fill from the harbour side so the dam face isn't pure black
  const fill = new THREE.DirectionalLight('#3f6a7e', 0.35)
  fill.position.set(120, 40, 140)
  root.add(fill)
  // the hard pool on the props: the lamp by the /proc booth
  const pool = new THREE.SpotLight('#ffc58a', 22, 22, 0.62, 0.5, 2)
  pool.position.set(-9.0, TOP + 6.5, -5.8)
  pool.target.position.set(-7.4, TOP + 0.4, -1.3)
  pool.castShadow = true
  pool.shadow.mapSize.set(1024, 1024)
  pool.shadow.bias = -0.0008
  root.add(pool, pool.target)
  // floodlights at the dam foot washing up the face, between the piers
  for (const x of [-72, -60, -48, -30, -18, 0, 18, 32]) {
    // range stops at the crest: the wash must not climb into the Heights
    const f = new THREE.SpotLight(x === -48 ? '#a99bff' : '#c9d4ff', 3000, 31, 0.8, 1.0, 2)
    f.position.set(x, 0.6, 12)
    f.target.position.set(x, 20, 0.5)
    root.add(f, f.target)
  }
  // uplight on gabbyd's crown
  const up = new THREE.SpotLight('#ffd7a0', 900, 60, 0.32, 0.6, 2)
  up.position.set(city.GX, TOP + 36, -8)
  up.target.position.set(city.GX, TOP + 50, -22)
  root.add(up, up.target)
  // and on Dee's '$ bash'
  const up2 = new THREE.SpotLight('#ffd7a0', 500, 30, 0.4, 0.7, 2)
  up2.position.set(city.DXc, TOP + 20, -17 + 1.5)
  up2.target.position.set(city.DXc, TOP + 27, -17 - 3.2)
  root.add(up2, up2.target)

  // ------------------------------------------------------------ post
  const post = makePost(renderer, scene, { strength: 0.95, radius: 0.6, threshold: 1.45 })

  const Y = TOP
  const shots = {
    wide: { pos: [40, 48, 125], target: [-14, 16, 4], fov: 44 },
    heights: { pos: [5.5, Y + 1.8, -0.9], target: [-6, Y + 5.5, -14], fov: 60 },
    boundary: { pos: [-4, 2.2, 22], target: [-12, 10, 5], fov: 55 },
    kernel: { pos: [-8, 9.5, 86], target: [-3, 7, 36], fov: 58 },
    harbour: { pos: [76, 3.2, 68], target: [53.5, 9, 29], fov: 48 },
    props: { pos: [1.0, Y + 1.65, -6.4], target: [-4.0, Y + 1.3, -1.3], fov: 50 },
    hero: { pos: [11, 2.0, 67], target: [15, 8, 46], fov: 50 },
  }

  const _d = new THREE.Vector3()
  const _up = new THREE.Vector3(0, 1, 0)
  function aim(mesh, yaw, tilt) {
    _d.set(Math.cos(yaw) * Math.sin(tilt), Math.cos(tilt), Math.sin(yaw) * Math.sin(tilt))
    mesh.quaternion.setFromUnitVectors(_up, _d.normalize())
  }

  return {
    root,
    env: { background: fogColor, fog, toneMapping: THREE.ACESFilmicToneMapping, exposure: 1.15, shadows: true },
    shots,
    stands: [city.stand],
    update(t) {
      sky.update(t)
      rain.update(t)
      steam.update(t)
      streaks.update(t)
      water.update(t)
      for (const z of zips) z.tex.offset.x = t * z.speed
      for (const c of cars) c.g.position.y = 0.4 + 27 * (0.5 - 0.5 * Math.cos(t * 0.22 + c.ph))
      // scheduler time: hands sweep fast (a tick per jiffy, sped up)
      for (const h of hands) {
        h.hh.rotation.z = -(t * 0.02 + 1.2)
        h.mh.rotation.z = -(t * 0.24 + 4.1)
      }
      for (const b of beams) aim(b.mesh, b.base + Math.sin(t * b.sp + b.ph) * b.sweep - Math.PI / 2, b.tilt + Math.sin(t * b.sp * 0.7 + b.ph) * 0.12)
      for (const l of lh) aim(l.mesh, t * 0.45 + l.off, Math.PI / 2 - 0.05)
      // the deleted house's neon: a bad ballast
      const ft = Math.floor(t * 9)
      const r = rng(ft * 7 + 3)()
      const f = r < 0.12 ? 0.25 : 0.85 + 0.15 * Math.sin(t * 31)
      mats.neonAlarm.color.setScalar(f)
      mats.alarm.color.setScalar(0.6 + 0.4 * f)
      irqMat.color.copy(G(NEON.mint, Math.sin(t * 3.1) > 0.2 ? 6 : 0.3))
      cursor.visible = Math.floor(t * 1.6) % 2 === 0
    },
    render(r, s, c) {
      post.render(r, s, c, 2)
    },
    resize(w, h) {
      post.resize(w, h)
      water.resize(w, h)
    },
  }
}
