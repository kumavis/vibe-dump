// tomb — "recorded live from underground". A late-Shang royal shaft tomb on the model of Fu Hao's
// (Anyang M5): sheer rammed-earth walls showing their tamping lifts, the earthen second-level
// ledge (ercengtai) running round the pit at the height of the timber chamber, lamp niches cut in
// the back wall, and the grave goods in orderly ranks — gu/jue pairs, a zun, a graduated set of
// nao bells, jade, heaps and strings of cowries, a basin of bone hairpins, the lacquered coffin at
// the frame's edge. Everything wears a bone tag with the owner's name (母戊, Mother Wu).
// DING stands on the chamber floor; YI is up on the ledge (its top is exactly the studio riser
// height). Light: oil lamps left burning in the niches (the warm look) against one cold shaft of
// moonlight falling near-vertically from the pit mouth far above, dust sifting through it.
// Second looks: the inventory tally scratched on the wall, the single-cowrie tip jar by YI, and
// a trickle of earth from a crack whenever DING gets loud or stomps.
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, materials, particles, flicker, radialTexture, noise1, smooth, rng, DEG } from '../set-kit.js'
import { earthTexture, timberTexture, tagTexture, coffinTexture, tallyTexture, patinaTexture } from './tomb/textures.js'
import { guGeometry, jueGeometry, zunGeometry, naoGeometry, jarGeometry, basinGeometry, cowrieGeometry, biGeometry, geGeometry, congGeometry } from './tomb/props.js'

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

/** the moonlight shaft: an open cone with a view-angle soft edge and a fade toward the floor */
function shaftMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color('#9fb6d8') }, uI: { value: 0.3 }, uLen: { value: 1 }, uT: { value: 0 } },
    vertexShader: `uniform float uLen; varying vec3 vN; varying vec3 vV; varying float vH; varying float vA;
      void main(){ vH = position.y / uLen + 0.5; vA = atan(position.z, position.x);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalMatrix * normal;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uI; uniform float uT; varying vec3 vN; varying vec3 vV; varying float vH; varying float vA;
      void main(){ float e = abs(dot(normalize(vN), normalize(vV))); e = e * e * e;
        float f = smoothstep(0.0, 0.08, vH) * mix(1.0, 0.25, smoothstep(0.1, 1.0, vH));
        float streak = 0.82 + 0.18 * sin(vA * 7.0 + vH * 9.0 + uT * 0.21) * sin(vA * 3.0 - uT * 0.13);
        gl_FragColor = vec4(uColor * uI * e * f * streak, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  })
}

export default {
  id: 'tomb',
  title: 'Live from underground: a late-Shang royal shaft tomb',

  look: {
    exposure: 0.92, bg: '#080706', fogNear: 1.7, fogFar: 6.5,
    key: '#ffdcb6', keyI: 4.6, keySoft: 5, fill: '#b4c0d2', fillI: 0.75, rim: '#c4d0e4', rimI: 3.0,
    sky: '#3a342e', ground: '#0c0a08', ambI: 0.3,
    lamp: '#ffa850', lampI: 1.1, flicker: 0.18, wallGlow: '#a65420', wallGlowI: 0.5,
    wall: '#4c4036', floor: '#5e4e42', lacquer: '#0d0a09', trim: '#7a1d12',
    saturate: 1.05, contrast: 1.07, vignette: 0.42,
    // this set's own fields (they blend through look keyframes)
    moon: 1, moonCol: '#7cbbe8', dust: 1, trickle: 1, nicheGlow: 0.3,
  },

  // DING on the chamber floor (y = 0); YI keeps the default height — the ledge top is built to it.
  staging: (s) => ({ ding: { z: s.ding.z - 30 } }),

  shots: (L) => {
    const cx = (L.ding.extentL + L.yi.extentR) / 2
    return {
      // looking straight down the shaft from the pit mouth
      'pit-mouth': { target: [cx, 350, -200], azimuth: 4, elevation: 62, w: 3400, h: 2300, fov: 34 },
      // the tally on the wall, past YI
      tally: { target: [cx - 1660, 1330, L.ding.base.z - 1900], azimuth: 12, elevation: 4, w: 1300, h: 760, fov: 30 },
    }
  },

  // the pit walls: x ±2800 around the hosts, back wall 1.9 m behind them (the ledge 450 mm out from it)
  safe: (L) => {
    const cx = (L.ding.extentL + L.yi.extentR) / 2
    const wallZ = Math.min(L.ding.base.z, L.yi.base.z) - 1900
    return { min: [cx - 2050, 120, wallZ + 600], max: [cx + 2050, 6500, 9000] }
  },

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer, { tint: '#f4e6d8' })
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('tomb')

    // ------------------------------------------------------------ materials
    const T = { earth: earthTexture('tomb-earth'), earthTop: earthTexture('tomb-earth-top', 256, { plain: true }), timber: timberTexture('tomb-timber'), tag: tagTexture(), coffin: coffinTexture(), tally: tallyTexture(), patina: patinaTexture() }
    const mat = {
      earth: new THREE.MeshStandardMaterial({ map: T.earth, bumpMap: T.earth, bumpScale: 7, roughness: 0.97, metalness: 0, envMapIntensity: 0.12 }),
      earthTop: new THREE.MeshStandardMaterial({ map: T.earthTop, bumpMap: T.earthTop, bumpScale: 4, roughness: 0.97, metalness: 0, envMapIntensity: 0.12 }),
      niche: new THREE.MeshStandardMaterial({ map: T.earth, roughness: 1, metalness: 0, envMapIntensity: 0.05, side: THREE.BackSide }),
      timber: new THREE.MeshStandardMaterial({ map: T.timber, bumpMap: T.timber, bumpScale: 1.5, roughness: 0.9, metalness: 0, envMapIntensity: 0.15 }),
      floor: new THREE.MeshStandardMaterial({ map: T.timber, roughness: 0.92, metalness: 0, envMapIntensity: 0.12 }),
      patina: new THREE.MeshStandardMaterial({ map: T.patina, color: '#c8ccb2', roughness: 0.42, metalness: 0.55, envMapIntensity: 1.0, side: THREE.DoubleSide }),
      bronzeDark: new THREE.MeshStandardMaterial({ map: T.patina, color: '#b0a684', roughness: 0.4, metalness: 0.65, envMapIntensity: 0.95, side: THREE.DoubleSide }),
      pottery: materials.matte('#5c564e', 0.85, 0.25),
      cowrie: new THREE.MeshStandardMaterial({ color: '#d6c8a6', roughness: 0.28, metalness: 0, envMapIntensity: 0.6 }),
      bone: new THREE.MeshStandardMaterial({ color: '#c8b892', roughness: 0.6, metalness: 0, envMapIntensity: 0.4 }),
      jade: new THREE.MeshStandardMaterial({ color: '#a8c8a2', roughness: 0.22, metalness: 0, envMapIntensity: 1.1 }),
      jadeDark: materials.jade('#7a967a'),
      tag: new THREE.MeshStandardMaterial({ map: T.tag, roughness: 0.7, metalness: 0, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.3 }),
      coffin: new THREE.MeshStandardMaterial({ map: T.coffin, roughness: 0.55, metalness: 0, envMapIntensity: 0.6 }),
      lacquer: materials.lacquer('#0d0a09'),
      cinnabar: materials.cinnabar('#7a1d12'),
      cord: materials.matte('#5a4630', 0.9, 0.1),
      tally: new THREE.MeshStandardMaterial({ map: T.tally, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }),
    }
    for (const t of [T.earth]) t.repeat.set(1, 1)
    const TILE_E = 1300, TILE_T = 1100

    // ------------------------------------------------------------ the pit
    const LH = y.base.y // the ledge top = YI's ground (the studio riser height)
    const wallZ = Math.min(d.base.z, y.base.z) - 1900
    const xL = cx - 2800, xR = cx + 2800, zFar = 9000, TOP = 5600
    const backFront = wallZ + 450
    const box = (x0, x1, y0, y1, z0, z1, mats, tile = TILE_E) => {
      const at = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]
      const g = worldUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), tile, at)
      return add(g, mats, ...at, false)
    }
    // floor of the timber chamber: planks
    const floorGeo = worldUV(new THREE.PlaneGeometry(xR - xL, zFar - wallZ).rotateX(-Math.PI / 2), TILE_T, [cx, 0, (wallZ + zFar) / 2])
    add(floorGeo, mat.floor, cx, 0, (wallZ + zFar) / 2, false)
    // the ledge (earth fill around the chamber; its inner faces are the chamber's timber walls)
    // material order: +x, −x, +y, −y, +z, −z
    const E = mat.earth, Tm = mat.timber, Et = mat.earthTop
    box(xL, xR, 0, LH, wallZ - 10, backFront, [E, E, Et, E, Tm, E], TILE_T) // back
    const rX0 = Math.max(d.extentR + 90, y.extentL - 130)
    const rFront = y.base.z + y.D * 0.5 + 420
    box(rX0, xR, 0, LH, backFront - 20, rFront, [E, E, Et, E, E, E], TILE_E) // YI's broad shoulder of ledge: cut earth
    box(xR - 650, xR, 0, LH, rFront - 20, zFar, [E, Tm, Et, E, E, E], TILE_T) // runs on along the right wall
    box(xL, xL + 650, 0, LH, wallZ - 10, zFar, [Tm, E, Et, E, E, E], TILE_T) // and the left
    // the timber chamber's corner posts and a fallen roof beam
    for (const [px, pz] of [[rX0, backFront], [xL + 650, backFront]]) box(px - 55, px + 55, 0, LH + 40, pz - 55, pz + 55, [Tm, Tm, Tm, Tm, Tm, Tm], TILE_T)
    const beam = box(xL + 300, xL + 2000, LH, LH + 140, wallZ + 120, wallZ + 300, [Tm, Tm, Tm, Tm, Tm, Tm], TILE_T)
    beam.rotation.z = 0.035
    beam.castShadow = false

    // the back wall, with two lamp niches and one dark one (holes cut in a shape)
    const niches = [
      { x: cx - 1720, yb: LH + 470, w: 300, h: 330, dpt: 300, lamp: true, seed: 7 },
      { x: cx + 1700, yb: LH + 430, w: 300, h: 330, dpt: 300, lamp: true, seed: 3 },
      { x: cx - 2380, yb: LH + 1150, w: 280, h: 300, dpt: 280, lamp: false },
    ]
    const ws = new THREE.Shape()
    ws.moveTo(xL, LH)
    ws.lineTo(xR, LH)
    ws.lineTo(xR, TOP)
    ws.lineTo(xL, TOP)
    ws.closePath()
    for (const n of niches) {
      const h = new THREE.Path()
      h.moveTo(n.x - n.w / 2, n.yb)
      h.lineTo(n.x - n.w / 2, n.yb + n.h)
      h.lineTo(n.x + n.w / 2, n.yb + n.h)
      h.lineTo(n.x + n.w / 2, n.yb)
      h.closePath()
      ws.holes.push(h)
    }
    const wallGeo = new THREE.ShapeGeometry(ws)
    {
      const p = wallGeo.attributes.position, uv = wallGeo.attributes.uv
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / TILE_E, p.getY(i) / TILE_E)
    }
    add(wallGeo, mat.earth, 0, 0, wallZ, false)
    // side walls
    box(xL - 200, xL, LH - 10, TOP, wallZ - 10, zFar, mat.earth)
    box(xR, xR + 200, LH - 10, TOP, wallZ - 10, zFar, mat.earth)
    // niche cavities, lamps in the lit ones
    const lamps = []
    const nicheGlows = []
    for (const n of niches) {
      const g = worldUV(new THREE.BoxGeometry(n.w, n.h, n.dpt), TILE_E, [n.x, n.yb + n.h / 2, wallZ - n.dpt / 2])
      add(g, mat.niche, n.x, n.yb + n.h / 2, wallZ - n.dpt / 2, false)
      if (!n.lamp) continue
      // a little pottery lamp dish on the niche floor
      add(new THREE.CylinderGeometry(62, 38, 34, 16), mat.pottery, n.x, n.yb + 17, wallZ - n.dpt * 0.45, false)
      const lamp = oilLamp(root, { x: n.x, z: wallZ - n.dpt * 0.45, y: n.yb - 6, stand: false, scale: 1.1, seed: n.seed, add })
      lamp.light.position.z = wallZ + 170 // pull the light forward so it spills onto the wall face and ledge
      lamp.light.position.y = n.yb + 120
      lamp.light.distance = 3000
      lamps.push(lamp)
      nicheGlows.push(glowCard(root, { w: 1300, h: 1100, x: n.x, y: n.yb + 160, z: wallZ + 6 }))
    }
    // a niche holds a single jue in the dark (far left)
    const jueGeo = jueGeometry()
    {
      const n = niches[2]
      const m = add(jueGeo, mat.bronzeDark, n.x, n.yb, wallZ - n.dpt * 0.5, false)
      m.rotation.y = 0.5
    }

    // the scratched inventory tally, beside the right lamp niche
    const tally = add(new THREE.PlaneGeometry(600, 422), mat.tally, niches[0].x + 60, niches[0].yb + niches[0].h + 250, wallZ + 2, false)
    tally.receiveShadow = false
    tally.rotation.z = -0.02

    // the crack the earth trickles from (above-left of DING), and the little spill it has made
    const crackX = cx - 1720 + 250
    add(new THREE.ConeGeometry(120, 46, 14), mat.earthTop, crackX, LH + 23, wallZ + 70, false).scale.z = 0.6

    // ------------------------------------------------------------ the coffin, lacquered, at frame left
    {
      const cx0 = xL + 660, cx1 = Math.min(d.extentL - 700, cx0 + 640)
      const cz0 = wallZ + 520, cz1 = d.base.z + 420
      const h = 540
      const cw = cx1 - cx0, cl = cz1 - cz0
      // side faces carry the painted coffin texture; top and ends are plain lacquer with a red band
      const side = mat.coffin
      add(new THREE.BoxGeometry(cw, h, cl), [side, side, mat.lacquer, mat.lacquer, side, side], (cx0 + cx1) / 2, h / 2 + 30, (cz0 + cz1) / 2, false)
      add(new THREE.BoxGeometry(cw + 60, 50, cl + 60), mat.lacquer, (cx0 + cx1) / 2, h + 55, (cz0 + cz1) / 2, false)
      add(new THREE.BoxGeometry(cw + 64, 10, cl + 64), mat.cinnabar, (cx0 + cx1) / 2, h + 34, (cz0 + cz1) / 2, false)
      add(new THREE.BoxGeometry(cw - 40, 30, cl - 40), mat.lacquer, (cx0 + cx1) / 2, 15, (cz0 + cz1) / 2, false)
    }

    // ------------------------------------------------------------ grave goods
    const dummy = new THREE.Object3D()
    const instanced = (geo, material, list, shadow = false) => {
      const im = new THREE.InstancedMesh(geo, material, list.length)
      list.forEach((o, i) => {
        dummy.position.set(o.x, o.y, o.z)
        dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0)
        dummy.scale.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)
        dummy.updateMatrix()
        im.setMatrixAt(i, dummy.matrix)
      })
      im.castShadow = shadow
      im.receiveShadow = true
      root.add(im)
      return im
    }
    const tags = [] // every object gets one
    const tagAt = (x, yy, z, ry = 0, lean = -0.25) => tags.push({ x, y: yy, z, ry, rx: lean, s: 1 })

    // moonlight lands on the back ledge between the hosts
    const moonX = cx + 0.24 * span, moonZ = wallZ + 250
    // ranks of gu/jue pairs along the back ledge (the core of a Shang burial set), gap for the moon pool
    const gus = [], jues = []
    for (let x = xL + 820; x < xR - 760; x += 300) {
      if (Math.abs(x - moonX) < 340) continue
      const jit = (r() - 0.5) * 20
      gus.push({ x: x + jit, y: LH, z: wallZ + 150, ry: r() * 6 })
      jues.push({ x: x + 135 + jit, y: LH, z: wallZ + 175, ry: -0.4 + r() * 0.8 })
      tagAt(x + jit + 20, LH + 30, wallZ + 215, 0.2)
    }
    instanced(guGeometry(), mat.patina, gus)
    instanced(jueGeo, mat.patina, jues)

    // on YI's ledge: a zun, a graduated set of five nao bells, a heap of cowries, the tip jar
    const zunX = y.extentR + 640, zunZ = wallZ + 640
    add(zunGeometry(), mat.bronzeDark, zunX, LH, zunZ, false)
    tagAt(zunX + 40, LH + 40, zunZ + 110, -0.2)
    const naoGeo = naoGeometry()
    const naos = []
    for (let k = 0; k < 5; k++) {
      const s = 1.25 - k * 0.13
      naos.push({ x: y.extentR + 700 + k * 190, y: LH, z: wallZ + 820 + k * 30, s, ry: -0.3 })
    }
    instanced(naoGeo, mat.bronzeDark, naos)
    tagAt(y.extentR + 640, LH + 20, wallZ + 920, -0.3)
    // the tip jar: a grey pottery jar at YI's elbow with exactly one cowrie on its lip
    const jarX = y.extentR + 150, jarZ = y.base.z - y.D * 0.05
    add(jarGeometry(), mat.pottery, jarX, LH, jarZ, false).scale.setScalar(0.8)
    tagAt(jarX + 30, LH + 24, jarZ + 42, -0.6, -0.3)

    // cowries: heaps (on the floor by the coffin, and on YI's ledge), strings swagged along the
    // back ledge, the tip — positions drawn once from the seeded generator
    const cows = []
    const heap = (hx, hy, hz, n, rad) => {
      for (let i = 0; i < n; i++) {
        const u = Math.sqrt(r()) * rad, a = r() * Math.PI * 2
        const hgt = (1 - (u / rad) ** 1.6) * rad * 0.55
        cows.push({ x: hx + Math.cos(a) * u, y: hy + 5 + r() * hgt, z: hz + Math.sin(a) * u * 0.8, rx: r() * 6, ry: r() * 6, rz: r() * 6, sx: 11, sy: 6, sz: 8 })
      }
    }
    heap(d.extentL - 400, 0, d.base.z - 640, 220, 150)
    heap(y.extentR + 430, LH, wallZ + 1020, 200, 140)
    // strings of cowries swagged over the back ledge's face
    for (let s = 0; s < 6; s++) {
      const x0 = xL + 760 + s * 640, x1 = x0 + 560
      if (x1 > rX0 - 40) break
      for (let i = 0; i <= 40; i++) {
        const u = i / 40
        const sag = 140 * (1 - (2 * u - 1) ** 2)
        cows.push({ x: x0 + (x1 - x0) * u, y: LH - 8 - sag, z: backFront + 9, rx: 1.2, ry: 0, rz: Math.PI / 2 + (u - 0.5) * 1.2, sx: 10, sy: 6, sz: 7 })
      }
    }
    // the tip
    cows.push({ x: jarX - 6, y: LH + 102, z: jarZ + 24, rx: -0.6, ry: 0.4, rz: 0.2, sx: 11, sy: 6, sz: 8 })
    instanced(cowrieGeometry(), mat.cowrie, cows)
    tagAt(d.extentL - 270, 26, d.base.z - 510, 0.4, -1.2)

    // a basin of bone hairpins (Fu Hao was buried with nearly five hundred)
    {
      const bx = d.extentL - 520, bz = d.base.z + 720
      add(basinGeometry(), mat.pottery, bx, 0, bz, false)
      const pins = []
      for (let i = 0; i < 46; i++) {
        const a = r() * Math.PI * 2, u = r() * 60
        pins.push({ x: bx + Math.cos(a) * u, y: 30 + 80, z: bz + Math.sin(a) * u, rx: (r() - 0.5) * 0.8, rz: (r() - 0.5) * 0.8, ry: 0 })
      }
      const pinGeo = new THREE.CylinderGeometry(2.6, 3.4, 190, 5)
      instanced(pinGeo, mat.bone, pins)
      instanced(new THREE.SphereGeometry(6, 6, 4), mat.bone, pins.map((p) => ({ ...p, x: p.x - Math.sin(p.rz) * 95, y: p.y + Math.cos(p.rz) * Math.cos(p.rx) * 95, z: p.z + Math.sin(p.rx) * 95 })))
      tagAt(bx + 90, 30, bz + 100, 0.5, -1.25)
    }

    // jade: ge blades laid in a rank on the floor by the coffin; in the moon pool, bi discs and a cong
    {
      const blades = []
      for (let k = 0; k < 5; k++) blades.push({ x: d.extentL - 760 + k * 10, y: 3 + k * 0.1, z: d.base.z + 220 + k * 85, ry: -0.08 + (r() - 0.5) * 0.06, s: 1 })
      instanced(geGeometry(240), mat.jadeDark, blades)
      const biGeo = biGeometry(70)
      const bis = [
        { x: moonX - 150, y: LH + 92, z: wallZ + 60, rx: -0.2, ry: 0.1 },
        { x: moonX + 60, y: LH + 80, z: wallZ + 70, rx: -0.22, ry: -0.15, s: 0.88 },
        { x: moonX + 180, y: LH + 8, z: wallZ + 250, rx: -Math.PI / 2, s: 0.8 },
      ]
      instanced(biGeo, mat.jade, bis)
      add(congGeometry(120, 64), mat.jade, moonX - 10, LH, wallZ + 260, false).rotation.y = 0.5
      tagAt(moonX + 80, LH + 6, wallZ + 330, 0.3, -1.3)
    }

    // the hosts are grave goods too: a tag lies at each one's feet
    tagAt(d.base.x - d.W * 0.18, 4, d.base.z + d.D * 0.62 + 40, 0.3, -1.45)
    tagAt(y.base.x + y.W * 0.25, LH + 4, y.base.z + y.D * 0.55 + 50, -0.4, -1.45)

    const tagMesh = instanced(new THREE.PlaneGeometry(34, 60).translate(0, 30, 0), mat.tag, tags)
    tagMesh.receiveShadow = false

    // YI's ledge is cut earth: a crumbled lip along its top edges and loose soil at its foot
    {
      const lumps = [], soil = []
      const edge = (x0, z0, x1, z1, n) => {
        for (let i = 0; i < n; i++) {
          const u = r()
          const s0 = 14 + r() * 26
          lumps.push({ x: x0 + (x1 - x0) * u + (r() - 0.5) * 20, y: LH - s0 * 0.3 - r() * 30, z: z0 + (z1 - z0) * u + (r() - 0.5) * 20, rx: r() * 6, ry: r() * 6, rz: r() * 6, sx: s0 * 1.4, sy: s0, sz: s0 * 1.2 })
        }
      }
      edge(rX0, rFront + 4, xR - 650, rFront + 4, 70)
      edge(rX0 - 4, backFront, rX0 - 4, rFront, 45)
      // spilled clods on the floor under the faces
      for (let i = 0; i < 60; i++) {
        const onFront = r() < 0.55
        const s0 = 8 + r() * 22
        soil.push(onFront
          ? { x: rX0 + r() * (xR - 650 - rX0), y: s0 * 0.3, z: rFront + 20 + r() * 160, rx: r() * 6, ry: r() * 6, sx: s0 * 1.5, sy: s0, sz: s0 * 1.3 }
          : { x: rX0 - 20 - r() * 140, y: s0 * 0.3, z: backFront + r() * (rFront - backFront), rx: r() * 6, ry: r() * 6, sx: s0 * 1.5, sy: s0, sz: s0 * 1.3 })
      }
      const lump = new THREE.IcosahedronGeometry(1, 0)
      instanced(lump, mat.earthTop, lumps)
      instanced(lump, mat.earthTop, soil)
      // low drifts of loose soil against the ledge foot
      for (let k = 0; k < 4; k++) {
        const m = add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat.earthTop, rX0 + 200 + k * 420 + r() * 80, 0, rFront + 10, false)
        m.scale.set(220 + r() * 120, 45 + r() * 30, 110)
      }
    }

    // a rank of gu/jue down the right wall's ledge, receding toward camera (fills ots-yi)
    {
      const g2 = [], j2 = []
      for (let z = rFront + 150; z < d.base.z + 2600; z += 320) {
        g2.push({ x: xR - 260, y: LH, z, ry: r() * 6 })
        j2.push({ x: xR - 470, y: LH, z: z + 120, ry: Math.PI / 2 + (r() - 0.5) * 0.6 })
        tagAt(xR - 300, LH + 30, z + 70, -1.2)
      }
      instanced(guGeometry(), mat.patina, g2)
      instanced(jueGeo, mat.patina, j2)
    }

    // small bronze oil lamps set among the goods: flames in frame, light on the treasure
    const goodsLamps = [
      { x: xL + 560, z: wallZ + 330, y: LH, seed: 11 }, // back-left, by the coffin and the rank of gu/jue
      { x: y.extentR + 1180, z: wallZ + 1250, y: LH, seed: 13 }, // among the bells on YI's ledge
      { x: xR - 330, z: d.base.z + 700, y: LH, seed: 17 }, // on the right ledge
      { x: d.extentL - 230, z: d.base.z - 1050, y: 0, seed: 19 }, // on the floor by the cowrie heap
    ].map((o) => {
      const l = oilLamp(root, { ...o, scale: 0.55, material: mat.bronzeDark, add })
      l.light.distance = 2400
      return l
    })
    // the right lamp's warm pool on the right wall
    const sideGlow = glowCard(root, { w: 1500, h: 1200, x: xR - 6, y: LH + 450, z: d.base.z + 700, rotY: -Math.PI / 2 })

    // ------------------------------------------------------------ moonlight
    const shaftLen = TOP + 600 - LH
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(330, 250, shaftLen, 28, 1, true), shaftMaterial())
    shaft.material.uniforms.uLen.value = shaftLen
    shaft.position.set(moonX - 60, LH + shaftLen / 2, moonZ - 40)
    shaft.rotation.z = -0.02
    shaft.rotation.x = -0.012
    shaft.renderOrder = 2
    root.add(shaft)
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(900, 640).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,0.9)'], [0.45, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    pool.position.set(moonX, LH + 2, moonZ)
    root.add(pool)
    // the moon lights what it lands on (no shadow — the key owns the one shadow map)
    const moon = new THREE.SpotLight('#a6bcdc', 0, 0, Math.atan(420 / 4600), 0.7, 0)
    moon.position.set(moonX - 90, LH + 4600, moonZ - 60)
    moon.target.position.set(moonX, LH, moonZ)
    root.add(moon, moon.target)
    // dust sifting down through the shaft
    const dustG = new THREE.Group()
    dustG.position.set(moonX - 40, 0, moonZ - 20)
    root.add(dustG)
    const dust = particles(dustG, { n: 520, seed: 'tomb-dust', box: { min: [-240, LH + 40, -210], max: [240, LH + 2900, 210] }, size: 28, color: '#cfe0ff', opacity: 0.8, speed: -55, drift: 70 })
    // earth trickling from the crack when DING gets loud
    const trickle = particles(root, { n: 170, seed: 'tomb-trickle', box: { min: [crackX - 20, LH + 30, wallZ + 25], max: [crackX + 20, LH + 1750, wallZ + 70] }, size: 20, color: '#a27c54', opacity: 0, speed: -1500, drift: 10, additive: false })
    // a few warm motes in the lamp-lit air near the hosts
    const motes = particles(root, { n: 36, seed: 'tomb-motes', box: { min: [cx - span * 1.1, LH, wallZ + 300], max: [cx + span * 1.1, 1900, d.base.z - 600] }, size: 8, color: '#ffc890', opacity: 0.4, speed: -18, drift: 120 })

    // ------------------------------------------------------------ the warm look
    const contacts = contactShadows(root, layout)
    const wash = glowCard(root, { w: span * 2.4, h: span * 1.5, x: cx - 0.05 * span, y: d.H * 0.78, z: wallZ + 5 })
    // moon spill: a faint cold wash up the back wall around the shaft, so the pit reads deep
    const spill = glowCard(root, { w: 3400, h: 6400, x: moonX - 80, y: LH + 3000, z: wallZ + 4 })
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    // a raking warm light grazing down the back wall so the tamping courses catch highlight and shadow
    const rake = new THREE.SpotLight('#ffb878', 0, 0, 0.62, 0.85, 0)
    rake.position.set(cx - 400, LH + 4200, wallZ + 650)
    rake.target.position.set(cx - 100, LH + 900, wallZ)
    root.add(rake, rake.target)
    // the pit mouth far above: a pale night-sky rectangle framed by the wall tops
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(xR - xL + 400, zFar - wallZ).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(70,92,130,1)'], [0.5, 'rgba(36,48,70,1)'], [1, 'rgba(20,26,38,1)']]), fog: false }))
    sky.position.set(cx, TOP + 5, (wallZ + zFar) / 2)
    root.add(sky)

    const cMoon = new THREE.Color()
    return {
      contacts,
      update(t, { look: L, level, poses }) {
        const fl = rig.apply(L, t)
        mat.earth.color.set(L.wall)
        mat.earthTop.color.set(L.wall)
        mat.niche.color.set(L.wall).multiplyScalar(0.8)
        mat.floor.color.set(L.floor)
        mat.timber.color.set(L.floor)
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8))
        const lean = 0.5 * ((level?.ding || 0) - (level?.yi || 0))
        lamps.forEach((l, i) => {
          l.update(L, t, { lean })
          nicheGlows[i].set(L.lamp, (L.nicheGlow ?? 0.5) * L.lampI * flicker(t, 5 + i * 4, 0.12))
        })
        // moonlight: slow cloud drift dims it a little
        const M = (L.moon ?? 1) * (0.88 + 0.12 * noise1(t * 0.07, 41))
        cMoon.set(L.moonCol ?? '#a6bcdc')
        shaft.material.uniforms.uColor.value.copy(cMoon)
        shaft.material.uniforms.uI.value = 0.9 * M
        shaft.material.uniforms.uT.value = t
        pool.material.color.copy(cMoon).multiplyScalar(0.9 * M)
        spill.set(L.moonCol ?? '#86aaea', 0.16 * M)
        rake.color.set(L.lamp)
        rake.intensity = 1.6 * L.lampI * (1 + (fl - 1) * 0.6)
        for (const l of goodsLamps) l.update(L, t, { lean, boost: 1.8 })
        sideGlow.set(L.lamp, 0.35 * L.lampI * flicker(t, 17, 0.12))
        moon.color.copy(cMoon)
        moon.intensity = 9 * M
        dust.update(t, { wind: 0.05 * Math.sin(t * 0.1) })
        dust.mat.opacity = 1.0 * (L.dust ?? 1) * M
        motes.update(t)
        motes.mat.opacity = 0.25 * (L.dust ?? 1) * L.lampI
        // the trickle: DING loud, or a leg coming down (a stomp)
        const P = poses?.ding || {}
        const stomp = Math.max(P.legFL || 0, P.legFR || 0, P.legBL || 0, P.legBR || 0, P.lift || 0)
        const k = Math.max(smooth(((level?.ding || 0) - 0.55) / 0.35), smooth((stomp - 0.15) / 0.35))
        trickle.update(t)
        trickle.mat.opacity = 0.9 * k * (L.trickle ?? 1)
        trickle.points.visible = k > 0.01
      },
      dispose() {},
    }
  },
}
void DEG
