// Set kit: the shared vocabulary for set modules (src/podcast/show/sets/*.js).
// Lighting rig, environment, practicals (oil lamp with flame + point light),
// microphones, risers, contact shadows, glow cards, deterministic noise and
// flicker. Everything here is factored out of the `studio` set, so a new set
// built from these parts lights the bronzes the same way.
// World units: mm, Y up, the hosts face +Z (toward the camera side).
import * as THREE from 'three'
import { noise1, fbm1, hash, hash2, strSeed, clamp, lerp, smooth, ease } from './timeline.js'
import { mulberry32 } from '../vendor/kit/index.js'

export const DEG = Math.PI / 180
export { THREE, noise1, fbm1, hash, hash2, strSeed, clamp, lerp, smooth, ease, mulberry32 }

/** seeded uniform generator: rng('embers') or rng(42) → () => [0,1). Use it at build time, never per frame. */
export const rng = (seed) => mulberry32(typeof seed === 'string' ? strSeed(seed) : seed >>> 0)

/**
 * Candle / oil-lamp flicker: a pure function of t, ~1 ± amount. The studio's
 * key light, wall glow and lamps all use this shape (slow wander + faster gutter).
 */
export const flicker = (t, seed = 0, amount = 1) => 1 + amount * (0.6 * noise1(t * 7.3, 11 + seed) + 0.4 * noise1(t * 17.1, 12 + seed))

/** the image-based light the bronze reflects: a dim warm room with softbox cards (as src/app/stage.js) */
export function environment(renderer, { tint = null } = {}) {
  const env = new THREE.Scene()
  const tc = (c) => (tint ? new THREE.Color(c).multiply(new THREE.Color(tint)) : new THREE.Color(c))
  const basic = (c, k) => new THREE.MeshBasicMaterial({ color: tc(c).multiplyScalar(k), side: THREE.DoubleSide })
  const roomGeo = new THREE.SphereGeometry(16, 32, 16)
  const cols = []
  const pos = roomGeo.attributes.position
  const lo = tc('#14110e'), mid = tc('#3a3128'), hi = tc('#4a3f33')
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 16
    const c = y < 0 ? lo.clone().lerp(mid, y + 1) : mid.clone().lerp(hi, Math.min(1, y * 1.4))
    cols.push(c.r, c.g, c.b)
  }
  roomGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  env.add(new THREE.Mesh(roomGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })))
  const card = (w, h, color, k, p, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(color, k))
    m.position.set(...p)
    m.lookAt(...look)
    env.add(m)
  }
  card(7, 4.5, '#ffdcb0', 5.5, [-5.5, 7, 6], [0, 0.5, 0]) // key softbox
  card(9, 6, '#ffe6c8', 0.8, [0, 9.5, 0], [0, 0, 0])
  for (let i = 0; i < 5; i++) card(0.5, 0.5, '#fff0dc', 14, [-6 + i * 3, 11, -3 + (i % 2) * 5], [0, 0, 0])
  card(1.3, 8, '#b9cde6', 2.2, [8, 4, -6], [0, 2, 0])
  card(6, 2.2, '#ffcf98', 0.9, [-2, 3.5, -10], [0, 2, 0])
  card(5, 4, '#ffd9b4', 1.6, [9, 3, 5], [0, 1.5, 0])
  card(6, 4, '#ffe0c0', 1.4, [-10, 3, -1], [0, 1.5, 0])
  card(10, 10, '#211d18', 1, [0, -2.5, 0], [0, 0, 0])
  card(18, 7, '#6a5a48', 2.2, [0, 3, 13], [0, 3, 0])
  card(3.5, 2.2, '#ffe4c0', 3, [2.5, 4.5, 11], [0, 1.5, 0])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(env, 0.015).texture
  pmrem.dispose()
  return tex
}

/** a radial-gradient CanvasTexture: stops = [[0, 'rgba(…)'], …, [1, …]] */
export function radialTexture(stops, size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const h = size / 2
  const grd = g.createRadialGradient(h, h, 0, h, h, h)
  for (const [k, col] of stops) grd.addColorStop(k, col)
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** add(geo, mat, x, y, z, castShadow = true) → mesh, parented to `group`, receiving shadows */
export function adder(group) {
  return (geo, mat, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = shadow
    m.receiveShadow = true
    group.add(m)
    return m
  }
}

/** matte / lacquer / bronze materials in the studio's vocabulary */
export const materials = {
  matte: (color, roughness = 0.95, env = 0.2) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, envMapIntensity: env }),
  lacquer: (color = '#0d0b0a') => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0, envMapIntensity: 0.7 }),
  cinnabar: (color = '#7a1d12') => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0, envMapIntensity: 0.5 }),
  bronze: (color = '#6b5132') => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.9, envMapIntensity: 0.8 }),
  jade: (color = '#7d9a7a') => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0, envMapIntensity: 0.9 }),
}

/** a soft dark blot under a host where it meets the floor (the key's shadow alone leaves it floating) */
export function contactShadows(group, layout, texture = null) {
  const tex = texture || radialTexture([[0, 'rgba(0,0,0,0.7)'], [0.45, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0)']])
  const out = {}
  for (const [id, p] of [['ding', layout.ding], ['yi', layout.yi]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    m.rotation.x = -Math.PI / 2
    m.scale.set(p.W * 1.25 + 20, p.D * 1.25 + 20, 1)
    m.position.set(p.base.x, p.base.y + 0.5, p.base.z)
    m.renderOrder = 1
    group.add(m)
    out[id] = m
  }
  return out
}

/**
 * An additive glow card (the studio's warm wash on the back wall): a radial gradient plane whose
 * colour × intensity you set per frame — glow.set('#a35a24', 0.55).
 */
export function glowCard(group, { w, h, x, y, z, rotY = 0 }) {
  const mat = new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: true })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
  mesh.position.set(x, y, z)
  mesh.rotation.y = rotY
  group.add(mesh)
  return { mesh, mat, set: (color, k) => mat.color.set(color).multiplyScalar(k) }
}

/**
 * The studio's oil lamp: a bronze dou stand (height ≈ 500 mm), a flame, an additive halo and a
 * warm point light (no shadow). lamp.update(L, t) drives it from a look (lamp, lampI, flicker).
 * `scale` resizes the stand and flame; `stand: false` gives just the flame on a ledge at y.
 */
export function oilLamp(group, { x, z, y = 0, seed = 7, scale = 1, stand = true, material = null, add = adder(group) }) {
  const mat = material || materials.bronze()
  if (stand) {
    add(new THREE.CylinderGeometry(18 * scale, 60 * scale, 420 * scale, 16), mat, x, y + 210 * scale, z)
    add(new THREE.CylinderGeometry(95 * scale, 40 * scale, 60 * scale, 20), mat, x, y + 440 * scale, z)
  }
  const fy = stand ? y + 498 * scale : y + 50 * scale
  const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb35a', fog: false })
  const flame = add(new THREE.SphereGeometry(18 * scale, 12, 8), flameMat, x, fy, z, false)
  flame.scale.set(1, 2.4, 1)
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(260 * scale, 260 * scale), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,200,130,0.9)'], [0.3, 'rgba(255,150,60,0.25)'], [1, 'rgba(255,120,40,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  halo.position.set(x, fy, z + 5)
  group.add(halo)
  const light = new THREE.PointLight('#ffa050', 0, 4500 * scale, 2)
  light.position.set(x, fy + 42 * scale, z + 60 * scale)
  group.add(light)
  const lamp = {
    flame, flameMat, halo, light, seed,
    /** L: look (lamp colour, lampI, flicker); lean: −1…1 sideways flame lean (e.g. from loudness) */
    update(L, t, { lean = 0, boost = 1 } = {}) {
      const f = 1 + L.flicker * 0.35 * noise1(t * 9 + seed * 13, seed)
      const on = L.lampI > 0.01
      flame.visible = halo.visible = on
      flameMat.color.set(L.lamp)
      flame.scale.set(1, 2.4 * (0.85 + 0.15 * f), 1)
      if (lean) flame.rotation.z = -lean * 0.5
      light.color.set(L.lamp)
      light.intensity = L.lampI * f * 9e5 * boost * scale * scale
      halo.material.opacity = Math.min(1, L.lampI * 0.6 * f * boost)
    },
  }
  return lamp
}

/** a broadcast microphone on a desk stand, below and outside a host's mouth (side −1 = screen-left) */
export function microphone(group, p, side, mats = {}) {
  const black = mats.black || new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55, metalness: 0.5 })
  const grille = mats.grille || new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.35, metalness: 0.9, envMapIntensity: 1.2 })
  const g = new THREE.Group()
  const s = p.H * 0.11
  const mx = p.face.x + side * p.faceW * 0.62
  const my = p.mouth.y - p.H * 0.12
  const mz = p.face.z + p.D * 0.45
  const body = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.22, s * 0.2, s * 1.1, 20), black)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(s * 0.24, 20, 12), grille)
  cap.position.y = s * 0.6
  cap.scale.y = 1.3
  g.add(body, cap)
  g.position.set(mx, my, mz)
  g.rotation.z = -side * 22 * DEG
  g.rotation.x = -18 * DEG
  const baseY = p.base.y
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.05, s * 0.05, my - baseY, 8), black)
  pole.position.set(mx + side * s * 0.25, (my + baseY) / 2 - s * 0.35, mz)
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.45, s * 0.5, s * 0.08, 24), black)
  foot.position.set(mx + side * s * 0.25, baseY + s * 0.04, mz)
  for (const m of [body, cap, pole, foot]) m.castShadow = m.receiveShadow = true
  group.add(g, pole, foot)
  return { group: g, pole, foot, black, grille }
}

/** the pair of microphones the studio uses (DING's to screen-left, YI's to screen-right) */
export function microphones(group, layout) {
  const black = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55, metalness: 0.5 })
  const grille = new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.35, metalness: 0.9, envMapIntensity: 1.2 })
  return [microphone(group, layout.ding, -1, { black, grille }), microphone(group, layout.yi, 1, { black, grille })]
}

/** a lacquer box (plinth / riser / altar) with cinnabar bands: top at y = height, centred on host p */
export function riser(group, p, height, { lacquer = materials.lacquer(), trim = materials.cinnabar(), w = p.W * 1.5, d = p.D * 1.7, add = adder(group) } = {}) {
  const box = add(new THREE.BoxGeometry(w, height, d), lacquer, p.base.x, p.base.y - height + height / 2, p.base.z)
  const band = add(new THREE.BoxGeometry(w + 6, 14, d + 6), trim, p.base.x, p.base.y - 26, p.base.z)
  const foot = add(new THREE.BoxGeometry(w * 0.92, 10, d * 0.92), trim, p.base.x, p.base.y - height + 5, p.base.z)
  return { box, band, foot }
}

/**
 * The studio light rig: warm key spot front-upper-left (casts the shadows), cool fill front-right,
 * rim from behind-right, an accent spot from behind-left (off unless a look turns it on), and a
 * hemisphere ambient. Aimed at `aim` from `dist`, cones sized by `R`. rig.apply(L, t) sets colours
 * and intensities from a look, plus exposure, background and fog (fog distances × `span`).
 * Directions are (azimuth°, elevation°) from the aim point; 0° = toward the camera side (+Z).
 */
export function lightRig(scene, renderer, parent, { aim, R, span, key = [-34, 40], rim = [160, 34], accent = [-150, 22], fill = [60, 12], shadowMap = 2048 }) {
  const S = {}
  S.key = new THREE.SpotLight('#ffeedf', 4.2, 0, 0.5, 0.6, 0)
  S.key.castShadow = true
  S.key.shadow.mapSize.set(shadowMap, shadowMap)
  S.key.shadow.bias = -0.0002
  S.fill = new THREE.DirectionalLight('#c3cbd6', 0.3)
  S.rim = new THREE.SpotLight('#dfe6f0', 2.6, 0, 0.5, 0.9, 0)
  S.accent = new THREE.SpotLight('#ff2020', 0, 0, 0.45, 0.8, 0)
  S.ambient = new THREE.HemisphereLight('#3a3631', '#0c0b0a', 0.3)
  parent.add(S.key, S.key.target, S.fill, S.fill.target, S.rim, S.rim.target, S.accent, S.accent.target, S.ambient)
  const dir = (az, el) => new THREE.Vector3(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG))
  const dist = R * 4.2
  S.key.position.copy(aim).addScaledVector(dir(...key), dist)
  S.key.target.position.copy(aim)
  S.key.angle = Math.atan((R * 1.5) / dist)
  const sc = S.key.shadow.camera
  sc.near = dist * 0.4
  sc.far = dist * 2.2
  S.key.shadow.normalBias = R * 0.0012
  S.rim.position.copy(aim).addScaledVector(dir(...rim), dist)
  S.rim.target.position.copy(aim)
  S.rim.angle = Math.atan((R * 1.4) / dist)
  S.accent.position.copy(aim).addScaledVector(dir(...accent), dist)
  S.accent.target.position.copy(aim)
  S.accent.angle = Math.atan((R * 1.4) / dist)
  S.fill.position.copy(aim).addScaledVector(dir(...fill), dist)
  S.fill.target.position.copy(aim)
  scene.fog = new THREE.Fog('#0c0a08', 1, 2)
  S.dist = dist
  const c = new THREE.Color()
  /** returns the key-light flicker factor it used, so practicals can share it */
  S.apply = (L, t) => {
    renderer.toneMappingExposure = L.exposure
    scene.background = c.set(L.bg).clone()
    scene.fog.color.set(L.bg)
    scene.fog.near = span * L.fogNear
    scene.fog.far = span * L.fogFar
    const fl = 1 + L.flicker * 0.25 * (0.6 * noise1(t * 7.3, 11) + 0.4 * noise1(t * 17.1, 12))
    S.key.color.set(L.key)
    S.key.intensity = L.keyI * (1 + (fl - 1) * 0.5)
    S.key.shadow.radius = L.keySoft
    S.fill.color.set(L.fill)
    S.fill.intensity = L.fillI
    S.rim.color.set(L.rim)
    S.rim.intensity = L.rimI
    S.accent.color.set(L.accent)
    S.accent.intensity = L.accentI
    S.ambient.color.set(L.sky)
    S.ambient.groundColor.set(L.ground)
    S.ambient.intensity = L.ambI
    return fl
  }
  return S
}

/** the standard stage measurements most sets want: centre x, span, aim point, rig radius */
export function stageMetrics(layout) {
  const d = layout.ding, y = layout.yi
  const span = y.extentR - d.extentL
  const cx = (y.extentR + d.extentL) / 2
  const aim = new THREE.Vector3(cx, (d.H + d.base.y) * 0.5, (d.base.z + y.base.z) / 2)
  return { span, cx, aim, R: span * 0.75 }
}

/**
 * Deterministic particles (embers, dust, ash, snow): n points whose positions are a pure
 * function of t. Each particle loops with its own period; motion = rise/fall + drift + wobble.
 * box: { min:[x,y,z], max:[x,y,z] } (mm). Returns { points, update(t, { wind }) }.
 */
export function particles(group, { n = 200, box, seed = 1, size = 14, color = '#ffb060', opacity = 0.9, speed = 120, drift = 40, additive = true, texture = null }) {
  const r = rng(seed)
  const P = Array.from({ length: n }, () => ({ x: r(), y: r(), z: r(), ph: r(), sp: 0.6 + 0.8 * r(), w: r() * 6.28 }))
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(n * 3)
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({
    color, size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false,
    map: texture || radialTexture([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']], 64),
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  group.add(points)
  const [x0, y0, z0] = box.min, [x1, y1, z1] = box.max
  const H = y1 - y0
  return {
    points, mat,
    update(t, { wind = 0 } = {}) {
      for (let i = 0; i < n; i++) {
        const p = P[i]
        const u = (p.ph + (t * Math.abs(speed) * p.sp) / H) % 1 // 0…1 through its loop (t ≥ 0)
        pos[i * 3] = x0 + (x1 - x0) * p.x + drift * Math.sin(t * 0.9 * p.sp + p.w) + wind * u * 300
        pos[i * 3 + 1] = speed >= 0 ? y0 + H * u : y1 - H * u // rising (embers) or falling (ash, dust)
        pos[i * 3 + 2] = z0 + (z1 - z0) * p.z + drift * Math.cos(t * 0.7 * p.sp + p.w)
      }
      geo.attributes.position.needsUpdate = true
    },
  }
}
