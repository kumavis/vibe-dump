// Brass & Pneumatics: Kernel City as a Victorian clockwork-and-tubes city at
// blue dusk. The Heights are a gaslit brick terrace on top of a great retaining
// wall (the boundary); syscalls are numbered pneumatic tubes plunging down its
// face into the Kernel Engine Hall, an iron-and-glass shed of gears; hardware
// is the steam-packet harbour in front. File descriptors are numbered speaking
// tubes; signals go by telegraph; the ring buffer is a printed tape loop.
//
// Modules: kit.js (batching, textures, sign drawing), street.js (user space),
// hall.js (boundary + kernel), harbour.js (hardware). Everything static is
// merged per material; the atlas of signs is packed after the build.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { Batch, M, box, cyl, hash, enamel, planeUV, FONTS, brickTex, stoneTex, flagTex, cobbleTex, slateTex, oakTex, windowTex, glowTex, puffTex, waterNormalTex, merge, tubeAlong } from './kit.js'
import { buildStreet, ST, HZ } from './street.js'
import { buildHall, DELETED, WATER } from './hall.js'
import { buildHarbour } from './harbour.js'

export const meta = {
  id: 'clockwork',
  name: 'Brass & Pneumatics',
  pitch: 'A Victorian clockwork city at blue dusk. Processes keep gaslit brick houses on a terrace; beneath the great retaining wall the kernel runs as an iron-and-glass engine hall of gears, and every crossing between the two is a numbered brass pneumatic tube. Warm gaslight, brass and enamel against a cold sky, with one signal-red enamel kept for what is deleted, wrong or privileged.',
  order: 17,
  legend: {
    'user space': 'The Heights: Process Row, a brick terrace on top of the wall, one house per process with its PID in an enamel oval over the door',
    boundary: 'The great retaining wall with its iron railing: Ring 0 below, no way down but the tubes',
    syscall: 'Numbered brass pneumatic stations on the parapet ("1 write", "257 openat"); a glass tube carries the capsule down the wall to a receiving cage in the hall, and the reply comes back up',
    kernel: 'The Kernel Engine Hall: an iron-and-glass shed of gears under the wall',
    VFS: 'The root rotunda: a column topped by a "/" dial, six brass branches to the directory hoppers, path parts riding a carousel',
    inode: 'A brick house in the Inode Yard with an enamel plate "INO n · LINKS k"; its name is the signpost out front',
    'deleted file': 'Signal-red plate "LINKS 0", the signpost empty and the name board lying struck through in the mud; leaning on raking shores, still lit, held up by speaking tube 3',
    'file descriptor': 'A numbered gutta-percha speaking tube with brass bands, running from the process\'s mouthpiece plate to the house it holds open; fd 3 is hung with inspection lamps so it can be traced from terrace to yard',
    signal: 'A telegram from the Telegraph Office; SIGHUP is a buff form posted down the 62 kill tube',
    scheduler: 'The scheduler clock (two CPU sub-dials), its flyball governor, and the run queue: PID tokens riding an oval rail',
    'ring buffer': 'A printed tape loop the length of the hall wall, and a ticker under a glass dome on the street: the dmesg narrator',
    '/proc': 'The public enquiry kiosk on the parapet: a pigeonhole per PID, kept by the kernel',
    hardware: 'The Device Quay: nvme0 an overladen paddle steamer (tarpaulins stencilled 31G and 100%, Plimsoll bar awash), eth0 a tug towing packet lighters, the interrupt exchange a semaphore mast, the boot lighthouse offshore',
    gears: 'No decorative wheels: every gear wears an enamel boss naming its mechanism (CPU 0, CPU 1, TIMER IRQ 250 Hz, jiffies, dcache)',
    terrace: 'Each process house picks its frontage from its PID: shopfront with a deep gilt fascia, mews arch, or plain sash; gabbyd\'s shop sheds diary pages over the pavement',
    errno: 'A punched return ticket in the station tray: "-28 ENOSPC"',
    'alarm accent': 'Signal-red enamel and red glass: deleted, error, privilege (Ring 0 collars and plates)',
  },
}

const DMESG = [
  '[51840.426295] gabbyd[1312]: write(3, …) = -28 ENOSPC  No space left on device',
  '[51840.426301] EXT4-fs warning (device nvme0n1p2): ext4_da_writepages: -28',
  '[51840.512017] logrotate: unlink("/var/log/gabbyd.log") = 0',
  '[51841.000400] nvme0: 31G of 31G used · 0 free',
  '[51843.118902] bash[2048]: openat(AT_FDCWD, "/proc/1312/fd", O_RDONLY) = 3',
  '[51843.119010] bash[2048]: readlink("/proc/1312/fd/3") = "/var/log/gabbyd.log (deleted)"',
]

export function make({ renderer, scene }) {
  const C = {
    iron: 0x1b1d20,
    ironGreen: 0x1f3a30,
    brass: 0xe0aa52,
    copper: 0xd08250,
    cream: '#efe3c2',
    gold: '#e6c27a',
    navyT: '#1b2a4a',
    redT: '#c8191e',
    enamelCream: '#ece2c6',
    enamelGreen: '#163a2e',
    enamelNavy: '#1b2a4a',
    redEnamel: '#b3161c',
  }
  const B = new Batch()
  const root = new THREE.Group()
  const requests = [] // deferred atlas drawings
  const ctx = {
    C,
    B,
    root,
    add: (k, g, m, col) => B.add(k, g, m, col),
    puffs: [],
    lights: [],
    pool: [],
    spill: [],
    gears: [],
    tapes: [],
    capsuleRuns: [],
    paddles: [],
    streaks: [],
  }
  const cap = (v, a, b) => Math.max(a, Math.min(b, v))
  ctx.plate = (w, h, fn, m, { ppm = 200, back = true, both = false, key = 'sign', target = null, circle = false } = {}) => {
    const pw = Math.round(cap(w * ppm, 48, 2048))
    const ph = Math.round(cap((pw * h) / w, 24, 2048))
    requests.push({ pw, ph, fn, w, h, m, both, key, target, circle })
    if (back && !target) B.add('iron', box(w + 0.05, h + 0.05, both ? 0.016 : 0.03), m.clone().multiply(M(0, 0, both ? 0 : -0.018)), C.iron)
  }
  ctx.sign = (w, h, lines, opts = {}, m, both = false) => {
    ctx.plate(
      w,
      h,
      (g, W, H) => {
        let sizes = null
        if (opts.sizes) {
          const mm = Math.min(W, H) * 0.08
          const tot = opts.sizes.reduce((a, b) => a + b * 1.12, 0)
          const k = ((H - mm * 3) * 0.95) / tot
          sizes = opts.sizes.map((s) => s * k)
        }
        enamel(g, W, H, lines, { ...opts, sizes })
      },
      m,
      { ppm: opts.ppm || 200, both },
    )
  }
  const warm = new THREE.Color(4.2, 2.6, 1.1)
  const warmSmall = new THREE.Color(2.4, 1.5, 0.65)
  ctx.globe = (x, y, z, r, col = null) => {
    B.add('glow', new THREE.SphereGeometry(r, 12, 8), M(x, y, z), col || (r <= 0.16 ? warmSmall : warm))
  }
  ctx.lamp = (x, y0, z, ry = 0, light = false) => {
    const { add } = ctx
    add('iron', cyl(0.2, 0.26, 0.5, 8), M(x, y0 + 0.25, z), C.ironGreen)
    add('iron', cyl(0.07, 0.11, 3.4, 8), M(x, y0 + 2.1, z), C.ironGreen)
    add('iron', box(0.7, 0.05, 0.05), M(x, y0 + 3.45, z, ry), C.ironGreen)
    add('iron', cyl(0.13, 0.1, 0.12, 4), M(x, y0 + 3.85, z, Math.PI / 4), C.ironGreen)
    add('glow', cyl(0.18, 0.12, 0.5, 4), M(x, y0 + 4.15, z, Math.PI / 4), warm)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4
      add('iron', box(0.025, 0.55, 0.025), M(x + Math.cos(a) * 0.2, y0 + 4.15, z + Math.sin(a) * 0.2), C.ironGreen)
    }
    add('iron', new THREE.ConeGeometry(0.34, 0.3, 4), M(x, y0 + 4.55, z, Math.PI / 4), C.ironGreen)
    add('brass', new THREE.SphereGeometry(0.05, 6, 4), M(x, y0 + 4.75, z), C.brass)
    ctx.pool.push([x, y0 + 0.2, z, 5.5, 1])
  }

  // ---------------------------------------------------------------- build the world
  buildStreet(ctx)
  buildHall(ctx)
  buildHarbour(ctx)
  fdTubeStatics(ctx)

  // ---------------------------------------------------------------- pack and draw the atlas
  const S = 4096
  const cv = document.createElement('canvas')
  cv.width = S
  cv.height = S
  const g2 = cv.getContext('2d')
  g2.fillStyle = '#777'
  g2.fillRect(0, 0, S, S)
  const order = requests.map((r, i) => i).sort((a, b) => requests[b].ph - requests[a].ph)
  // skyline packing in 8 px columns
  const G = 8
  const NB = S / G
  const skyl = new Int32Array(NB)
  let maxY = 0
  for (const i of order) {
    const r = requests[i]
    const nb = Math.ceil((r.pw + 3) / G)
    let best = 1e9
    let bx = 0
    for (let b = 0; b + nb <= NB; b++) {
      let y = 0
      for (let k = b; k < b + nb; k++) if (skyl[k] > y) y = skyl[k]
      if (y < best) {
        best = y
        bx = b
      }
    }
    r.x = bx * G + 1
    r.y = best + 1
    for (let k = bx; k < bx + nb; k++) skyl[k] = best + r.ph + 3
    maxY = Math.max(maxY, best + r.ph + 3)
    g2.save()
    g2.translate(r.x, r.y)
    g2.beginPath()
    g2.rect(0, 0, r.pw, r.ph)
    g2.clip()
    r.fn(g2, r.pw, r.ph)
    g2.restore()
  }
  if (maxY > S) console.error('clockwork atlas overflow', maxY)
  const atlas = new THREE.CanvasTexture(cv)
  atlas.colorSpace = THREE.SRGBColorSpace
  atlas.anisotropy = 16
  const carouselGeos = []
  for (const r of requests) {
    const uv = [(r.x + 0.5) / S, 1 - (r.y + r.ph - 0.5) / S, (r.x + r.pw - 0.5) / S, 1 - (r.y + 0.5) / S]
    let geo = planeUV(r.w, r.h, uv)
    if (r.circle) {
      geo = new THREE.CircleGeometry(r.w / 2, 64)
      const a = geo.attributes.uv
      for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1]))
    }
    if (r.target) {
      r.target.push(geo.applyMatrix4(r.m))
      if (r.both) r.target.push(planeUV(r.w, r.h, uv).applyMatrix4(r.m.clone().multiply(M(0, 0, -0.01, Math.PI))))
      continue
    }
    B.add(r.key, geo, r.both ? r.m.clone().multiply(M(0, 0, 0.012)) : r.m)
    if (r.both) B.add(r.key, planeUV(r.w, r.h, uv), r.m.clone().multiply(M(0, 0, -0.012, Math.PI)))
  }

  // ---------------------------------------------------------------- materials
  const [brickMap, brickBump] = brickTex()
  const T = (t, r = 1) => (t.repeat.set(r, r), t)
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  const tapeTex = makeTapeTex()
  const fdTex = makeFdTex()
  const mats = {
    brick: std({ map: brickMap, bumpMap: brickBump, bumpScale: 2, roughness: 0.92 }),
    stone: std({ map: stoneTex(), roughness: 0.85 }),
    flags: std({ map: flagTex(), roughness: 0.6, metalness: 0.05 }),
    cobble: std({ map: cobbleTex(), roughness: 0.5, metalness: 0.12 }),
    slate: std({ map: slateTex(), roughness: 0.5, metalness: 0.1 }),
    oak: std({ map: oakTex(), roughness: 0.68 }),
    paint: std({ roughness: 0.55 }),
    rubber: std({ roughness: 0.75 }),
    iron: std({ metalness: 0.55, roughness: 0.42 }),
    brass: std({ metalness: 1.0, roughness: 0.27, envMapIntensity: 1.5 }),
    glassy: std({ roughness: 0.04, metalness: 0.5 }),
    sil: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
    silwin: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
    window: new THREE.MeshBasicMaterial({ map: windowTex(), vertexColors: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    red: new THREE.MeshStandardMaterial({ color: 0x9a1014, emissive: 0xff2010, emissiveIntensity: 1.6, roughness: 0.3, side: THREE.DoubleSide }),
    sign: new THREE.MeshStandardMaterial({ map: atlas, emissiveMap: atlas, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.36, metalness: 0.05 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xb8d0e0, transparent: true, opacity: 0.14, roughness: 0.22, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
    tape: new THREE.MeshStandardMaterial({ map: tapeTex, emissiveMap: tapeTex, emissive: 0xffffff, emissiveIntensity: 0.1, roughness: 0.8, side: THREE.DoubleSide }),
  }
  // tapes (flat loops on the wall and the ticker ribbon)
  for (const tp of ctx.tapes) {
    if (tp.flat) {
      const len = tp.x1 - tp.x0
      const g = new THREE.PlaneGeometry(len, tp.h)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * tp.rep * tp.dir)
      B.add('tape', g, M((tp.x0 + tp.x1) / 2, tp.y, tp.z), 0xffffff)
    } else B.add('tape', ribbon(tp.pts, tp.w, tp.rep), null, 0xffffff)
  }
  const statics = B.build(mats, { shadow: { glass: [false, false], glow: [false, false], window: [false, false], sign: [false, true], tape: [false, true], sil: [false, false], silwin: [false, false] } })
  root.add(statics)

  // ---------------------------------------------------------------- sky, fog, water, light
  const sky = makeSky()
  root.add(sky)
  const fogCol = new THREE.Color().setRGB(0.055, 0.075, 0.14, THREE.LinearSRGBColorSpace)
  const env = { background: new THREE.Color(0x0a1020), fog: new THREE.FogExp2(fogCol, 0.0042), toneMapping: THREE.ACESFilmicToneMapping, exposure: 1.15, shadows: true }
  // environment map for the brass: the sky plus a ring of gaslights
  {
    const pm = new THREE.PMREMGenerator(renderer)
    const es = new THREE.Scene()
    es.add(makeSky(80))
    const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5, 2) })
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), lampM)
      m.position.set(Math.cos(a) * 30, -4 + (k % 3) * 5, Math.sin(a) * 30)
      es.add(m)
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.04, 0.03) }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -10
    es.add(floor)
    scene.environment = pm.fromScene(es, 0.02, 0.1, 300).texture
    pm.dispose()
  }
  const waterN = waterNormalTex()
  waterN.repeat.set(60, 60)
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 900),
    new THREE.MeshStandardMaterial({ color: 0x0a141c, roughness: 0.16, metalness: 0.35, normalMap: waterN, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.9 }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.set(0, WATER, 400)
  water.receiveShadow = true
  root.add(water)

  const hemi = new THREE.HemisphereLight(0x5a70b0, 0x2a1a10, 0.7)
  root.add(hemi)
  const moon = new THREE.DirectionalLight(0x9ab0ea, 1.1)
  moon.position.set(-80, 140, 120)
  moon.target.position.set(0, 0, 0)
  moon.castShadow = true
  moon.shadow.mapSize.set(4096, 4096)
  Object.assign(moon.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 400 })
  moon.shadow.bias = -0.0004
  moon.shadow.normalBias = 0.04
  root.add(moon, moon.target)
  // the sunset glow behind the city: a warm low rim
  const rim = new THREE.DirectionalLight(0xff9a60, 0.5)
  rim.position.set(30, 30, -200)
  root.add(rim)
  const redLights = []
  for (const L of ctx.lights) {
    const p = new THREE.PointLight(L.color, L.intensity, L.distance, 2)
    p.position.set(...L.pos)
    root.add(p)
    if (L.red) {
      p.userData.base = L.intensity
      redLights.push(p)
    }
  }
  for (const [x, y, z, i] of [[-3, ST + 5, -28, 12], [18, ST + 4.4, -31, 18], [-24, ST + 4.4, -31, 18], [40, ST + 4.4, -22, 14], [-30, ST + 4.4, -31, 14]]) {
    const p = new THREE.PointLight(0xffa850, i, 16, 2)
    p.position.set(x, y, z)
    root.add(p)
  }

  // light pools on the ground (additive), and reflections streaked on the water
  const gt = glowTex()
  const poolMat = new THREE.MeshBasicMaterial({ map: gt, color: new THREE.Color(0.55, 0.3, 0.12), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  const pools = [...ctx.pool.map((p) => [...p]), ...ctx.spill.map(([x, y, z, r]) => [x, y, z, r, 0.35])]
  const pq = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const poolMesh = new THREE.InstancedMesh(pq, poolMat, pools.length)
  pools.forEach(([x, y, z, r, k], i) => {
    poolMesh.setMatrixAt(i, M(x, y + 0.03, z, 0, 0, 0, r * 2, 1, r * 2))
    poolMesh.setColorAt(i, new THREE.Color(k, k, k))
  })
  poolMesh.renderOrder = 2
  root.add(poolMesh)
  // red pool at the deleted house
  {
    const m = new THREE.Mesh(pq, new THREE.MeshBasicMaterial({ map: gt, color: new THREE.Color(1.2, 0.08, 0.04), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
    m.position.set(DELETED.x - 0.7, 0.08, DELETED.z + 3.4)
    m.scale.set(7, 1, 7)
    root.add(m)
  }
  const streakMat = new THREE.MeshBasicMaterial({ map: gt, color: new THREE.Color(1.0, 0.6, 0.25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 })
  const streakSrc = [...ctx.streaks]
  for (const x of [-40, -20, 0, 20, 40]) streakSrc.push([x, 36.5, 0.6, 7])
  const streakMesh = new THREE.InstancedMesh(pq, streakMat, streakSrc.length)
  streakSrc.forEach(([x, z, w, l], i) => streakMesh.setMatrixAt(i, M(x, WATER + 0.05, z + l / 2, 0, 0, 0, w * 2, 1, l * 2)))
  root.add(streakMesh)

  // ---------------------------------------------------------------- moving parts
  const gearMats = {}
  const gm = (col) => (gearMats[col] ??= new THREE.MeshStandardMaterial({ color: col, metalness: 1, roughness: 0.3, envMapIntensity: 1.5 }))
  const gears = ctx.gears.map((s) => {
    const m = new THREE.Mesh(s.geo || merge(s.parts), gm(s.col))
    m.position.set(...s.pos)
    m.castShadow = true
    root.add(m)
    return { m, speed: s.speed }
  })
  // clock hands
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.6, roughness: 0.4 })
  const handGeo = (len, wid) => {
    const s = new THREE.Shape()
    s.moveTo(-wid / 2, -len * 0.18)
    s.lineTo(wid / 2, -len * 0.18)
    s.lineTo(wid * 0.3, len * 0.8)
    s.lineTo(wid * 1.1, len * 0.86)
    s.lineTo(0, len)
    s.lineTo(-wid * 1.1, len * 0.86)
    s.lineTo(-wid * 0.3, len * 0.8)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false })
  }
  const hourH = new THREE.Mesh(handGeo(2.3, 0.22), ironMat)
  const minH = new THREE.Mesh(handGeo(3.4, 0.15), ironMat)
  hourH.position.set(...ctx.hands.pos)
  minH.position.set(ctx.hands.pos[0], ctx.hands.pos[1], ctx.hands.pos[2] + 0.08)
  root.add(hourH, minH)
  // governor: spindle, two arms, two brass balls
  const gov = new THREE.Group()
  gov.position.set(...ctx.governor.pos)
  {
    const brassM = gm(C.brass)
    gov.add(new THREE.Mesh(cyl(0.06, 0.06, 2.6, 8).translate(0, 1.3, 0), ironMat))
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(cyl(0.035, 0.035, 1.6, 6).translate(0, -0.8, 0), ironMat)
      arm.position.set(0, 2.4, 0)
      arm.rotation.z = s * 0.7
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), brassM)
      ball.position.set(-s * Math.sin(0.7) * 1.6, 2.4 - Math.cos(0.7) * 1.6, 0)
      gov.add(arm, ball)
    }
    const collar = new THREE.Mesh(cyl(0.16, 0.16, 0.3, 12), brassM)
    collar.position.y = 1.3
    gov.add(collar)
  }
  gov.traverse((o) => (o.castShadow = true))
  root.add(gov)
  // run queue tokens
  const RQ = ctx.runq
  const tok = new THREE.InstancedMesh(cyl(0.36, 0.36, 0.07, 18).rotateX(Math.PI / 2), gm(C.brass), RQ.n)
  tok.castShadow = true
  root.add(tok)
  // capsules in the glass tubes
  const capsN = ctx.capsuleRuns.length * 2
  const caps = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.14, 0.32, 4, 10), gm(C.copper), capsN)
  root.add(caps)
  // VFS carousel of path parts
  const carousel = new THREE.Group()
  {
    const cr = ctx.carousel
    carousel.position.set(cr.cx, cr.y, cr.cz)
    root.add(carousel)
  }
  // paddle wheels
  const paddleGeo = (() => {
    const parts = [cyl(0.4, 0.4, 2.0, 12).rotateX(Math.PI / 2)]
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      parts.push(box(0.12, 3.8, 0.12).translate(0, 1.9, 0.7).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)))
      parts.push(box(0.12, 3.8, 0.12).translate(0, 1.9, -0.7).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)))
      parts.push(box(0.9, 0.12, 1.9).translate(0, 3.7, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)))
    }
    parts.push(new THREE.TorusGeometry(3.4, 0.08, 4, 32).translate(0, 0, 0.7), new THREE.TorusGeometry(3.4, 0.08, 4, 32).translate(0, 0, -0.7))
    return merge(parts)
  })()
  const paddleMat = new THREE.MeshStandardMaterial({ color: 0x3a1a14, roughness: 0.6, metalness: 0.2 })
  const paddles = ctx.paddles.map((p) => {
    const m = new THREE.Mesh(paddleGeo, paddleMat)
    m.position.set(...p.pos)
    root.add(m)
    return m
  })
  // semaphore arms
  const armMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.5 })
  const arms = ctx.semaphore.ys.map((y, i) => {
    const g = new THREE.Group()
    g.position.set(ctx.semaphore.x + (i % 2 ? 0.3 : -0.3), y, ctx.semaphore.z - 0.65)
    const b = new THREE.Mesh(box(3.2, 0.42, 0.06).translate(i % 2 ? 1.7 : -1.7, 0, 0), armMat)
    const band = new THREE.Mesh(box(0.35, 0.44, 0.07).translate(i % 2 ? 2.6 : -2.6, 0, 0), ironMat)
    g.add(b, band)
    g.userData.side = i % 2 ? 1 : -1
    root.add(g)
    return g
  })
  // fd 3: the live speaking tube (sways)
  const fdMat = new THREE.MeshStandardMaterial({ map: fdTex, roughness: 0.55, metalness: 0.25 })
  const FD = fdTube()
  const fdMesh = new THREE.Mesh(FD.geo, fdMat)
  fdMesh.castShadow = true
  root.add(fdMesh)
  // steam and smoke
  const puffs = makePuffs(ctx.puffs, puffTex())
  root.add(puffs.points)

  // ---------------------------------------------------------------- post
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, rt)
  composer.setPixelRatio(1)
  composer.setSize(size.x, size.y)
  const rp = new RenderPass(scene, null)
  composer.addPass(rp)
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.65, 0.55, 0.92)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec4 c = texture2D(tDiffuse, vUv);
        vec2 d = vUv - 0.5; d.x *= 1.2;
        float v = smoothstep(0.85, 0.25, length(d));
        c.rgb *= mix(0.62, 1.0, v);
        c.rgb += (h(vUv*913.0) - 0.5) * 0.018;
        gl_FragColor = c;
      }`,
  })
  composer.addPass(grade)
  puffs.setScale(size.y / 2)

  // ---------------------------------------------------------------- update
  const glowBase = new THREE.Color(1, 1, 1)
  function update(t) {
    for (const g of gears) g.m.rotation.z = g.speed * t * Math.PI * 2
    const mins = 10 * 60 + 47 + t / 60
    minH.rotation.z = -(mins / 60) * Math.PI * 2
    hourH.rotation.z = -(mins / 720) * Math.PI * 2
    gov.rotation.y = t * 5.5
    const tmp = new THREE.Matrix4()
    for (let i = 0; i < RQ.n; i++) {
      const a = (i / RQ.n) * Math.PI * 2 + t * 0.18
      const x = RQ.cx + Math.cos(a) * RQ.rx
      const z = RQ.cz + Math.sin(a) * RQ.rz
      const tang = Math.atan2(-Math.sin(a) * RQ.rx, Math.cos(a) * RQ.rz)
      tok.setMatrixAt(i, tmp.copy(M(x, RQ.y + 0.06 * Math.sin(a * 3 + t), z, tang + Math.PI / 2)))
    }
    tok.instanceMatrix.needsUpdate = true
    ctx.capsuleRuns.forEach((r, j) => {
      for (let k = 0; k < 2; k++) {
        let f = (t * 0.22 + k * 0.5 + hash(j) * 0.7) % 1
        if (r.up) f = 1 - f
        const y = r.y0 + (r.y1 - r.y0) * f
        caps.setMatrixAt(j * 2 + k, tmp.copy(M(r.x, y, r.z)))
      }
    })
    caps.instanceMatrix.needsUpdate = true
    carousel.rotation.y = t * 0.35
    for (const p of paddles) p.rotation.z = -t * 0.6
    arms.forEach((g, i) => {
      const step = Math.floor(t * 0.5 + i * 1.7 + 0.3)
      const target = [0, 0.75, 0.4][Math.floor(hash(step * 3.1 + i) * 3)]
      g.rotation.z = g.userData.side * target
    })
    // speaking tube sway
    FD.update(t)
    puffs.update(t)
    waterN.offset.set(t * 0.004, t * 0.007)
    tapeTex.offset.x = t * 0.035
    const fl = 1 + 0.04 * Math.sin(t * 13.1) * Math.sin(t * 7.3)
    mats.glow.color.copy(glowBase).multiplyScalar(fl)
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2)
    mats.red.emissiveIntensity = 1.2 + 0.8 * pulse
    for (const l of redLights) l.intensity = l.userData.base * (0.6 + 0.4 * pulse)
  }

  // carousel cards need the atlas: built here from the deferred list
  buildCarousel()
  function buildCarousel() {
    // drawn into the main atlas would need a re-pack; instead a small atlas of its own
    const cr = ctx.carousel
    const cw = 256
    const ch = 110
    const c2 = document.createElement('canvas')
    c2.width = cw
    c2.height = ch * cr.parts.length
    const g = c2.getContext('2d')
    const geos = []
    cr.parts.forEach((p, i) => {
      g.save()
      g.translate(0, i * ch)
      enamel(g, cw, ch, [{ t: p.t, f: FONTS.type }], { bg: '#ece2c6', fg: '#1b2a4a', rivets: false })
      g.restore()
      const uv = [0, 1 - ((i + 1) * ch) / c2.height, 1, 1 - (i * ch) / c2.height]
      const w = 0.8
      const h = (w * ch) / cw
      const mm = M(Math.sin(p.a) * cr.r, 0, Math.cos(p.a) * cr.r, p.a)
      geos.push(planeUV(w, h, uv).applyMatrix4(mm))
      geos.push(planeUV(w, h, uv).applyMatrix4(mm.clone().multiply(M(0, 0, -0.01, Math.PI))))
      geos.push(cyl(0.012, 0.012, 0.4, 4).translate(0, 0.37, 0).applyMatrix4(M(Math.sin(p.a) * cr.r, 0, Math.cos(p.a) * cr.r)))
    })
    const t2 = new THREE.CanvasTexture(c2)
    t2.colorSpace = THREE.SRGBColorSpace
    const m = new THREE.Mesh(merge(geos), new THREE.MeshStandardMaterial({ map: t2, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.4 }))
    carousel.add(m)
  }

  update(2)

  const v = (a) => a
  return {
    root,
    env,
    shots: {
      wide: { pos: [-14, 46, 122], target: [8, 6, 0], fov: 40 },
      heights: { pos: [15.8, ST + 2.1, -23.4], target: [-2, ST + 3.4, -33.5], fov: 50 },
      boundary: { pos: [-6, 26, 3], target: [-9.3, 23.6, -19.8], fov: 56 },
      kernel: { pos: [-25, 9.5, 28], target: [14, 2.0, 6], fov: 46 },
      harbour: { pos: [46, 3.6, 70], target: [4, 2.5, 44], fov: 46 },
      props: { pos: [9.9, ST + 1.75, -27.0], target: [11.0, ST + 1.25, -21.6], fov: 50 },
      hero: { pos: [4.2, 1.6, 22.5], target: [10.5, 3.4, 13.5], fov: 46 },
    },
    stands: [{ pos: [10.6, ST + 0.18, -23.6], facing: Math.PI + 0.55 }],
    update,
    render(r, s, cam) {
      rp.camera = cam
      composer.render()
    },
    resize(w, h) {
      composer.setPixelRatio(1)
      composer.setSize(w, h)
      puffs.setScale(h / 2)
    },
  }
}

// ------------------------------------------------------------------ helpers
function makeSky(R = 1800) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec3 d = normalize(vD);
        float y = d.y;
        vec2 hz = normalize(d.xz + 1e-5);
        float az = max(0.0, dot(hz, normalize(vec2(0.25, -1.0))));
        vec3 top = vec3(0.006, 0.012, 0.045);
        vec3 mid = vec3(0.03, 0.055, 0.16);
        vec3 hor = vec3(0.16, 0.13, 0.22);
        vec3 col = mix(mid, top, smoothstep(0.02, 0.55, y));
        float lowb = exp(-max(y, 0.0) * 9.0);
        col = mix(col, hor, lowb * 0.85);
        col += vec3(1.0, 0.42, 0.16) * pow(az, 5.0) * exp(-max(y, 0.0) * 11.0) * 0.9;
        col += vec3(0.5, 0.2, 0.18) * pow(az, 2.0) * exp(-max(y, 0.0) * 4.0) * 0.12;
        // a few stars high up
        vec2 g = floor(vec2(atan(d.z, d.x) * 180.0, y * 260.0));
        float s = step(0.9965, h(g)) * smoothstep(0.25, 0.6, y);
        col += vec3(0.9, 0.9, 1.0) * s * 0.9;
        if (y < 0.0) col = mix(hor * 0.4, vec3(0.01, 0.015, 0.03), smoothstep(0.0, -0.2, y));
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
  const s = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16), m)
  s.frustumCulled = false
  s.renderOrder = -10
  return s
}

function ribbon(pts, w, rep) {
  const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
  const N = 40
  const pos = []
  const uv = []
  const idx = []
  const L = cu.getLength()
  for (let i = 0; i <= N; i++) {
    const p = cu.getPoint(i / N)
    const tn = cu.getTangent(i / N)
    let side = new THREE.Vector3(1, 0, 0).sub(tn.clone().multiplyScalar(tn.x)).normalize()
    pos.push(...p.clone().addScaledVector(side, -w / 2).toArray(), ...p.clone().addScaledVector(side, w / 2).toArray())
    const u = ((i / N) * L * rep) / 1
    uv.push(u * 0.25, 0, u * 0.25, 1)
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function makeTapeTex() {
  const c = document.createElement('canvas')
  c.width = 4096
  c.height = 96
  const g = c.getContext('2d')
  g.fillStyle = '#d9c99c'
  g.fillRect(0, 0, 4096, 96)
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(120,90,50,${hash(i * 3.3) * 0.06})`
    g.fillRect(hash(i) * 4096, hash(i * 7.7) * 96, 3 + hash(i * 1.9) * 10, 1 + hash(i * 2.9) * 3)
  }
  g.fillStyle = '#b8a27a'
  g.fillRect(0, 0, 4096, 4)
  g.fillRect(0, 92, 4096, 4)
  g.font = `600 40px "American Typewriter", "Courier New", monospace`
  g.textBaseline = 'middle'
  let x = 20
  for (const line of DMESG) {
    const ts = line.slice(0, 15)
    const rest = line.slice(15)
    g.fillStyle = '#7a5a2a'
    g.fillText(ts, x, 50)
    x += g.measureText(ts).width
    g.fillStyle = line.includes('ENOSPC') || line.includes('deleted') ? '#b3161c' : '#1e1610'
    g.fillText(rest, x, 50)
    x += g.measureText(rest).width + 70
    if (x > 4000) break
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  t.anisotropy = 16
  return t
}
function makeFdTex() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#2a211c'
  g.fillRect(0, 0, 256, 32)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(0,0,0,${hash(i) * 0.3})`
    g.fillRect(hash(i * 3) * 256, 0, 2, 32)
  }
  g.fillStyle = '#d8a048'
  g.fillRect(0, 0, 12, 32)
  g.fillStyle = '#f0c878'
  g.fillRect(2, 0, 3, 32)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// the route of fd 3: gabbyd's mouthpiece, across the street, through the
// parapet grommet, down the wall face, over the hanger post, into the deleted house
const FD_Z = { mouth: -33.55, grommet: -20.45, wallFoot: -18.7, post: -4 }
function fdCurve() {
  const e = DELETED.coupling
  const pts = [
    [0.2, ST + 5.9, -33.55],
    [0.5, ST + 5.75, -33.0],
    [1.9, ST + 4.55, -28.5],
    [4.0, ST + 3.65, -23.5],
    [5, ST + 2.25, -20.45],
    [5, ST + 1.4, -19.3],
    [5, ST + 0.2, -19.05],
    [5, 17, -19.0],
    [5, 13.5, -19.0],
    [5, 11.5, -18.7],
    [5.2, 9.6, -11.5],
    [5.6, 9.4, -4],
    [6.6, 7.0, 3],
    [7.6, 4.8, 9.5],
    [e.x - 0.8, e.y + 0.5, e.z],
    [e.x, e.y, e.z],
  ].map((p) => new THREE.Vector3(...p))
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35)
}
// built once; update() sways the two free spans in place (no reallocation)
function fdTube() {
  const cu = fdCurve()
  const g = new THREE.TubeGeometry(cu, 220, 0.16, 8, false)
  const L = cu.getLength()
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * L) / 2.2)
  const pos = g.attributes.position
  const rest = Float32Array.from(pos.array)
  const endZ = DELETED.coupling.z
  const bump = (v, a, b) => (v <= a || v >= b ? 0 : Math.sin((Math.PI * (v - a)) / (b - a)))
  const wS = new Float32Array(pos.count)
  const wH = new Float32Array(pos.count)
  for (let i = 0; i < pos.count; i++) {
    const y = rest[i * 3 + 1]
    const z = rest[i * 3 + 2]
    wS[i] = y > ST - 0.5 ? bump(z, FD_Z.mouth, FD_Z.grommet) : 0
    wH[i] = y < ST ? bump(z, FD_Z.wallFoot, FD_Z.post) * 0.6 + bump(z, FD_Z.post, endZ) : 0
  }
  return {
    geo: g,
    update(t) {
      const s1 = Math.sin(t * 0.9) * 0.18
      const s2 = Math.sin(t * 0.7 + 1.3) * 0.12
      const a = pos.array
      for (let i = 0; i < pos.count; i++) {
        a[i * 3] = rest[i * 3] + s1 * 0.4 * wS[i] + s2 * 0.4 * wH[i]
        a[i * 3 + 1] = rest[i * 3 + 1] + s1 * 0.2 * wS[i] + s2 * 0.3 * wH[i]
      }
      pos.needsUpdate = true
    },
  }
}
function fdTubeStatics(c) {
  const { add, sign, C } = c
  // the grommet post in the railing, with the "fd 3" tag
  add('brass', cyl(0.07, 0.09, 2.2, 10), M(5, ST + 1.1, -20.45), C.brass)
  add('brass', new THREE.TorusGeometry(0.22, 0.06, 8, 16), M(5, ST + 2.25, -20.45, Math.PI / 2), C.brass)
  sign(0.5, 0.5, [{ t: 'fd 3', f: FONTS.didot }], { bg: '#b8903e', fg: '#2a1a08', ppm: 400, rivets: false }, M(5.45, ST + 1.7, -20.98, Math.PI), true)
  // brackets on the wall
  for (const y of [ST - 0.6, 20, 16.5, 13]) {
    add('brass', box(0.08, 0.08, 1.0), M(5, y, -19.5), C.brass)
    add('brass', new THREE.TorusGeometry(0.17, 0.04, 6, 12), M(5, y, -19.0, Math.PI / 2, Math.PI / 2), C.brass)
  }
  // the hanger post in the hall
  add('iron', cyl(0.14, 0.2, 9.6, 10), M(5.6, 4.8, -4), C.ironGreen)
  add('iron', cyl(0.4, 0.5, 0.5, 10), M(5.6, 0.25, -4), C.ironGreen)
  add('brass', new THREE.TorusGeometry(0.24, 0.06, 8, 16, Math.PI), M(5.6, 9.45, -4, 0, 0, Math.PI), C.brass)
  add('brass', new THREE.SphereGeometry(0.12, 10, 8), M(5.6, 9.75, -4), C.brass)
  sign(0.9, 0.9, [{ t: '3', f: FONTS.didot }, { t: 'gabbyd', f: FONTS.gill }], { bg: '#b8903e', fg: '#2a1a08', sizes: [60, 24], ppm: 300, rivets: false }, M(5.6, 8.3, -3.78), true)
  // inspection lamps on brass brackets every few metres: fd 3 reads as a lit line from terrace to yard
  const cu = fdCurve()
  const L = cu.getLength()
  const lampCol = new THREE.Color(3.2, 2.0, 0.85)
  for (let d = 3.5; d < L - 2.5; d += 3.6) {
    const u = cu.getUtoTmapping(0, d)
    const p = cu.getPoint(u)
    const tn = cu.getTangent(u)
    if (Math.abs(p.z - FD_Z.post) < 1.2) continue
    const off = Math.abs(tn.y) > 0.8 ? new THREE.Vector3(0, 0, 0.42) : new THREE.Vector3(0, 0.42, 0)
    const q = p.clone().add(off)
    add('brass', cyl(0.022, 0.022, 0.42, 5), new THREE.Matrix4().compose(p.clone().addScaledVector(off, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), off.clone().normalize()), new THREE.Vector3(1, 1, 1)), C.brass)
    add('brass', new THREE.TorusGeometry(0.18, 0.03, 5, 12), new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tn), new THREE.Vector3(1, 1, 1)), C.brass)
    add('brass', cyl(0.09, 0.06, 0.06, 8), M(q.x, q.y + 0.13, q.z), C.brass)
    c.globe(q.x, q.y, q.z, 0.13, lampCol)
  }
}

function makePuffs(src, map) {
  const list = []
  for (const s of src) for (let i = 0; i < s.n; i++) list.push({ s, i })
  const N = list.length
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(N * 3)
  const size = new Float32Array(N)
  const alpha = new Float32Array(N)
  const tint = new Float32Array(N * 3)
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1))
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1))
  geo.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
  list.forEach(({ s }, k) => tint.set(s.col, k * 3))
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: map }, halfH: { value: 360 } },
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 tint; uniform float halfH;
      varying float vA; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = size * projectionMatrix[1][1] * halfH / -mv.z; vA = alpha; vC = tint; }`,
    fragmentShader: `uniform sampler2D map; varying float vA; varying vec3 vC;
      void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a * vA); }`,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.renderOrder = 5
  return {
    points,
    setScale(h) {
      mat.uniforms.halfH.value = h
    },
    update(t) {
      list.forEach(({ s, i }, k) => {
        const ph = (t * s.rate + i / s.n + hash(s.seed || 1) * 0.37) % 1
        const w = s.wind || [-3, 0, 1.5]
        const j = hash(i * 7.1 + (s.seed || 0))
        pos[k * 3] = s.pos[0] + w[0] * ph + (j - 0.5) * 0.6 * ph * s.size
        pos[k * 3 + 1] = s.pos[1] + s.rise * ph
        pos[k * 3 + 2] = s.pos[2] + w[2] * ph + (hash(i * 3.3) - 0.5) * 0.5 * ph * s.size
        size[k] = s.size * (0.35 + ph * 1.3)
        alpha[k] = s.a * Math.min(1, ph * 6) * (1 - ph)
      })
      geo.attributes.position.needsUpdate = true
      geo.attributes.size.needsUpdate = true
      geo.attributes.alpha.needsUpdate = true
    },
  }
}
