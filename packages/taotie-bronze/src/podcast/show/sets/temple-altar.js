// temple-altar — "on duty on the altar of the ancestral temple at Yin".
// The hosts are where these vessels actually worked: DING stands on the pounded-earth altar
// platform as the centrepiece meat cauldron, YI on a lacquered jin (the wine-set stand), mid-ritual
// lull. Heavy red-lacquered timber posts on stone pads, wattle-and-daub walls with a pale lime skin
// and a red ochre dado, a thatched roof lost in the dark overhead. Light: a liao fire in a bronze
// pan screen-left (the sacrificial burn — its smoke drifts across the back of the hall), an oil
// lamp screen-right, firelit haze behind the heads, and a cool sliver of daylight through a
// half-shut door far behind. The congregation — ranks of gu, jue, zun and round ding on earthen
// tiers — is the studio audience: second look, every one of them is turned to face the hosts, eye
// bosses and all. A turtle plastron with its burn cracks lies on the altar (clip 01: "do we
// believe the turtle?"). Reactive: the fire flares, throws sparks and puffs smoke when a host is loud.
import { THREE, DEG, adder, environment, contactShadows, glowCard, oilLamp, lightRig, stageMetrics, materials, particles, flicker, noise1, rng, radialTexture } from '../set-kit.js'
import * as P from './temple-altar/props.js'

const PH = 260 // altar platform height: the hall floor is at y = −PH

export default {
  id: 'temple-altar',
  title: 'On the altar of the ancestral temple at Yin',

  look: {
    exposure: 0.9, bg: '#0b0806', fogNear: 1.7, fogFar: 6.5,
    key: '#ffdfbc', keyI: 4.6, keySoft: 5, fill: '#c3cbd6', fillI: 0.85, rim: '#f2d2a6', rimI: 3.2,
    sky: '#3a3028', ground: '#0c0a08', ambI: 0.32,
    lamp: '#ffab55', lampI: 0.85, flicker: 0.16, wallGlow: '#a8561f', wallGlowI: 0.3,
    wall: '#7a6a56', floor: '#2e241a', lacquer: '#0d0b0a', trim: '#7a1d12',
    saturate: 1.05, contrast: 1.07, vignette: 0.42,
    // this set's own dials (blend through look keyframes)
    fire: 1, smoke: 1, daylight: 1, embers: 1, post: '#6a1a0e', earth: '#5e4630',
  },

  // the walls and roof are close: keep every standard camera inside the hall
  safe: (L) => {
    const cx = (L.ding.extentL + L.yi.extentR) / 2
    return { min: [cx - 3000, -PH + 60, -2900], max: [cx + 3000, 2500, 9000] }
  },

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer)
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const r = rng('temple-altar')

    // ---------------------------------------------------------------- materials
    const T = {
      earth: P.earthTexture([18, 18]),
      top: P.rammedTopTexture([2.2, 1.4]),
      thatch: P.thatchTexture([6, 3]),
      patina: P.patinaTexture(),
    }
    const hangtu = P.hangtuTexture(3, [1, 1])
    const plaster = P.plasterTexture([1, 1])
    const rep = (t, u, v) => {
      const c = t.clone()
      c.needsUpdate = true
      c.repeat.set(u, v)
      return c
    }
    const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.15, ...o })
    const mat = {
      floor: std({ map: T.earth }),
      top: std({ map: T.top, roughness: 0.9 }),
      lacquer: materials.lacquer('#0d0b0a'),
      trim: materials.cinnabar('#7a1d12'),
      post: std({ color: '#5a140c', roughness: 0.4, envMapIntensity: 0.6 }),
      postBand: materials.lacquer('#0d0b0a'),
      timber: std({ color: '#2a1810', roughness: 0.8 }),
      stone: std({ color: '#4a4640', roughness: 0.9 }),
      thatch: std({ map: T.thatch, color: '#5a4a38' }),
      wall: [], // plaster pieces (each its own repeat)
      earthSide: [],
      bronze: new THREE.MeshStandardMaterial({ map: T.patina, color: '#5a6650', metalness: 0.45, roughness: 0.6, envMapIntensity: 0.6 }),
      eye: new THREE.MeshStandardMaterial({ color: '#d9b679', metalness: 1, roughness: 0.22, envMapIntensity: 1.3, emissive: '#3a2408', emissiveIntensity: 0.16 }),
      pan: materials.bronze('#5b4a32'),
      jinTop: new THREE.MeshStandardMaterial({ color: '#0d0b0a', roughness: 0.62, envMapIntensity: 0.35 }),
    }
    // plaster piece w wide covering the fraction [v0, v0 + vk] of the full wall height
    const wallMat = (w, vk = 1, v0 = 0) => {
      const m = std({ map: rep(plaster, w / 2400, vk), color: '#5a4c3c', bumpScale: 6 })
      m.map.offset.y = v0
      m.bumpMap = m.map
      mat.wall.push(m)
      return m
    }
    // hangtu face w wide, h tall: ~87 mm pounded layers
    const earthMat = (w, h = PH) => {
      const m = std({ map: rep(hangtu, w / 1100, h / PH) })
      mat.earthSide.push(m)
      return m
    }

    // ---------------------------------------------------------------- floor & altar platform
    const floor = add(new THREE.PlaneGeometry(14000, 16000), mat.floor, cx, -PH, 1000, false)
    floor.rotation.x = -Math.PI / 2
    const PW = span * 1.62, PZ0 = -1300, PZ1 = Math.max(d.base.z, y.base.z) + 820, PD = PZ1 - PZ0
    const pz = (PZ0 + PZ1) / 2
    const sideF = earthMat(PW), sideS = earthMat(PD)
    add(new THREE.BoxGeometry(PW, PH, PD), [sideS, sideS, mat.top, mat.top, sideF, sideF], cx, -PH / 2, pz, false)
    // a low step at the front of the platform, slightly worn, one hangtu layer high
    const stepW = PW * 0.34
    add(new THREE.BoxGeometry(stepW, PH * 0.5, 320), [earthMat(320, PH / 2), earthMat(320, PH / 2), mat.top, mat.top, earthMat(stepW, PH / 2), earthMat(stepW, PH / 2)], cx + 80, -PH * 0.75, PZ1 + 160, false)

    // ---------------------------------------------------------------- YI's jin (lacquered wine-set stand)
    const jinW = y.W * 2.25, jinD = y.D * 1.75, jinH = Math.max(80, layout.riser)
    const jx = y.base.x + y.W * 0.38, jz = y.base.z - 30
    {
      const g = new THREE.Group()
      g.position.set(jx, y.base.y - jinH, jz)
      g.rotation.y = -10 * DEG
      root.add(g)
      const a = adder(g)
      // a closed lacquered box like the (later, bronze) jin wine stands: black ground, cinnabar borders,
      // a row of rectangular openings on each face, small hooked scrolls painted between them
      const sideL = new THREE.MeshStandardMaterial({ map: P.jinTexture(3, jinW / jinH), roughness: 0.34, envMapIntensity: 0.6 })
      const sideS = new THREE.MeshStandardMaterial({ map: P.jinTexture(1, jinD / jinH), roughness: 0.34, envMapIntensity: 0.6 })
      a(new THREE.BoxGeometry(jinW, jinH - 36, jinD), [sideS, sideS, mat.lacquer, mat.lacquer, sideL, sideL], 0, (jinH - 36) / 2, 0)
      a(new THREE.BoxGeometry(jinW + 30, 36, jinD + 30), mat.jinTop, 0, jinH - 18, 0)
      a(new THREE.BoxGeometry(jinW + 36, 10, jinD + 36), mat.trim, 0, jinH - 30, 0)
      a(new THREE.BoxGeometry(jinW + 16, 16, jinD + 16), mat.lacquer, 0, 8, 0)
    }

    // ---------------------------------------------------------------- the congregation (instanced)
    const types = P.vesselTypes()
    const slots = { gu: [], zun: [], jue: [], ding: [] }
    const focus = new THREE.Vector3(cx, 500, (d.base.z + y.base.z) / 2)
    const place = (kind, x, yy, z, s = 1, lookAt = focus) => slots[kind].push({ x, y: yy, z, s, yaw: Math.atan2(lookAt.x - x, lookAt.z - z) })
    const pick = (back) => {
      const u = r()
      if (back && u < 0.3) return 'ding'
      return u < 0.42 ? 'gu' : u < 0.72 ? 'jue' : u < 0.92 ? 'zun' : 'ding'
    }
    // earthen tiers on both flanks, stepping up and out, rows running back into the dark
    const tierX0 = PW / 2 + 260, tierStep = 380, tierRise = 120
    const WZ = -3400 // the back wall
    const SX = 3400 // the side walls (± from cx)
    // posts (x from cx, z): on the left a row receding from the fire into the dark, placed to fall
    // between DING's edge and the frame edge in the wide; on the right fewer, so the doorway reads
    const posts = [[-1720, -1300], [-1940, -2300], [-2080, WZ + 170], [2000, -700], [2350, -2000]]
    const doorRel = 2290 // the doorway: right of YI in the wide, clear of both silhouettes
    const tierZ0 = WZ + 500, tierZ1 = PZ0 + 1100
    const nearPost = (x, z) => posts.some(([px, pz]) => Math.abs(z - pz) < 260 && Math.abs(x - cx - px) < 260)
    for (const s of [-1, 1]) {
      const z0 = s > 0 ? WZ + 1300 : tierZ0 // the right tiers stop short of the doorway: its light falls on bare floor
      for (let k = 1; k <= 3; k++) {
        const x0 = cx + s * (tierX0 + (k - 0.5) * tierStep), x1 = cx + s * 3300
        const w = Math.abs(x1 - x0)
        const th = k * tierRise
        add(new THREE.BoxGeometry(w, th, tierZ1 - z0), [earthMat(tierZ1 - z0, th), earthMat(tierZ1 - z0, th), mat.top, mat.top, earthMat(w, th), earthMat(w, th)], (x0 + x1) / 2, -PH + (k * tierRise) / 2, (z0 + tierZ1) / 2, false)
      }
      for (let k = 0; k <= 3; k++) {
        const x = cx + s * (tierX0 + k * tierStep)
        for (let z = z0 + 200 + (k % 2) * 140; z < tierZ1 - 120; z += 300 + r() * 40) if (!nearPost(x, z)) place(pick(k === 3), x + (r() - 0.5) * 60, -PH + k * tierRise, z, 0.95 + r() * 0.2)
      }
    }
    // low rows on the floor behind the altar (below the faces' eye line)
    for (let k = 0; k < 3; k++) {
      const z = PZ0 - 330 - k * 520
      for (let x = cx - PW / 2 + 120 + (k % 2) * 160; x < cx + PW / 2 - 60; x += 330 + r() * 50) place(pick(k === 2), x, -PH, z + (r() - 0.5) * 80, 0.9 + r() * 0.2)
    }
    // YI's wine set on the jin, turned to her
    const yiFace = new THREE.Vector3(y.face.x, y.face.y, y.face.z)
    {
      const c = Math.cos(-10 * DEG), sn = Math.sin(-10 * DEG)
      const onJin = (lx, lz) => [jx + lx * c + lz * sn, jz - lx * sn + lz * c]
      const [gx, gz] = onJin(jinW / 2 - 110, -jinD * 0.18)
      place('gu', gx, y.base.y, gz, 0.62, yiFace)
      const [kx, kz] = onJin(jinW / 2 - 250, jinD * 0.22)
      place('jue', kx, y.base.y, kz, 0.6, yiFace)
    }
    const inst = {}
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Vector3()
    const UP = new THREE.Vector3(0, 1, 0)
    const eyeGeo = new THREE.SphereGeometry(1, 10, 6)
    const nEyes = Object.values(slots).reduce((n, a) => n + a.length * 2, 0)
    const eyes = new THREE.InstancedMesh(eyeGeo, mat.eye, nEyes)
    let ei = 0
    for (const [kind, list] of Object.entries(slots)) {
      if (!list.length) continue
      const im = new THREE.InstancedMesh(types[kind].geo, mat.bronze, list.length)
      im.castShadow = false
      im.receiveShadow = true
      list.forEach((p, i) => {
        Q.setFromAxisAngle(UP, p.yaw)
        S.setScalar(p.s)
        M.compose(V.set(p.x, p.y, p.z), Q, S)
        im.setMatrixAt(i, M)
        for (const e of types[kind].eyes) {
          E.set(...e).multiplyScalar(p.s).applyQuaternion(Q).add(V)
          M.compose(E, Q, S.setScalar(9 * p.s * (kind === 'ding' ? 1.6 : kind === 'zun' ? 1.3 : 1)))
          eyes.setMatrixAt(ei++, M)
          S.setScalar(p.s)
        }
      })
      im.instanceMatrix.needsUpdate = true
      root.add(im)
      inst[kind] = im
    }
    eyes.count = ei
    eyes.receiveShadow = true
    root.add(eyes)

    // ---------------------------------------------------------------- posts, beams, walls, roof
    const postR = 160, postTop = 2800
    // a row of heavy posts down each flank, receding to posts engaged in the back wall: the timber
    // frame the wattle-and-daub is built around. Placed just outside the hosts in the wide.
    const postAt = []
    for (const [px, z] of posts) postAt.push([cx + px, z])
    postAt.push([cx + doorRel + 650, WZ + 170])
    const postGeo = new THREE.CylinderGeometry(postR * 0.92, postR, postTop + PH, 16)
    const bandGeo = new THREE.CylinderGeometry(postR * 1.03, postR * 1.03, 120, 16)
    const padGeo = new THREE.DodecahedronGeometry(postR * 1.9, 0)
    for (const [px, z] of postAt) {
      const p = add(postGeo, mat.post, px, (postTop - PH) / 2, z, false)
      p.rotation.y = r() * 6
      for (const by of [-PH + 360, 1150, 1330, postTop - 260]) add(bandGeo, mat.postBand, px, by, z, false)
      const pad = add(padGeo, mat.stone, px, -PH + 20, z, false)
      pad.scale.set(1, 0.3, 1)
      pad.rotation.y = r() * 6
    }
    // tie beams along the post rows and across the hall
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(280, 300, 9000), mat.timber, cx + s * 2000, postTop + 150, WZ + 4500, false)
    for (const z of [-1300, -2300, WZ + 170]) add(new THREE.BoxGeometry(SX * 2 + 400, 280, 260), mat.timber, cx, postTop + 420, z, false)
    // back wall with a doorway placed so its light falls between the two hosts in the wide
    // where the wide camera sees things on the wall: project a point at host depth onto z = WZ
    const tall = Math.max(d.H + d.base.y, y.H + y.base.y)
    const cam = new THREE.Vector3(cx, tall * 0.47 + 300, (d.face.z + y.face.z) / 2 + 2880)
    const onWall = (p) => {
      const k = (cam.z - (WZ + 150)) / (cam.z - p.z)
      return { x: cam.x + (p.x - cam.x) * k, y: cam.y + (p.y - cam.y) * k, k }
    }
    const doorW = 460, doorH = 1900, doorX = cx + doorRel
    const wallTop = postTop + 600, wallH = wallTop + PH, wallT = 280
    const wl = doorX - doorW / 2 - (cx - SX), wr = cx + SX - (doorX + doorW / 2)
    add(new THREE.BoxGeometry(wl, wallH, wallT), wallMat(wl), cx - SX + wl / 2, -PH + wallH / 2, WZ, false)
    add(new THREE.BoxGeometry(wr, wallH, wallT), wallMat(wr), doorX + doorW / 2 + wr / 2, -PH + wallH / 2, WZ, false)
    add(new THREE.BoxGeometry(doorW, wallH - doorH, wallT), wallMat(doorW, (wallH - doorH) / wallH, doorH / wallH), doorX, -PH + doorH + (wallH - doorH) / 2, WZ, false)
    add(new THREE.BoxGeometry(doorW + 300, 170, wallT + 80), mat.timber, doorX, -PH + doorH + 95, WZ + 20, false) // lintel
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(120, doorH + 10, wallT + 80), mat.timber, doorX + s * (doorW / 2 + 60), -PH + doorH / 2, WZ + 20, false) // jambs
    add(new THREE.BoxGeometry(doorW + 300, 60, wallT + 120), mat.timber, doorX, -PH + 30, WZ + 20, false) // sill
    // side walls
    for (const s of [-1, 1]) {
      const L = 9000
      add(new THREE.BoxGeometry(wallT, wallH, L), wallMat(L), cx + s * SX, -PH + wallH / 2, WZ + L / 2, false)
    }
    // daylight beyond the door: a cool sky-lit courtyard wall + the half-shut door leaf
    const dayMat = new THREE.MeshBasicMaterial({ color: '#c4d0dc', fog: false })
    add(new THREE.PlaneGeometry(doorW * 3, doorH * 1.6), dayMat, doorX, -PH + doorH * 0.7, WZ - 900, false)
    const leafGap = 95
    const leafA = Math.acos((doorW - leafGap) / doorW)
    const hinge = new THREE.Group()
    hinge.position.set(doorX - doorW / 2, -PH, WZ - wallT / 2 + 20) // hinged on the left: the gap is on the right
    hinge.rotation.y = leafA
    root.add(hinge)
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH + 40, 60), mat.timber)
    leaf.position.set(doorW / 2, doorH / 2, -30)
    hinge.add(leaf)
    // the spill on the floor and a faint shaft through the haze: bright at the door, fading into the hall
    const beamTex = (alongU) => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const g = c.getContext('2d')
      const lg = alongU ? g.createLinearGradient(128, 0, 0, 0) : g.createLinearGradient(0, 0, 0, 128)
      lg.addColorStop(0, 'rgba(255,255,255,1)')
      lg.addColorStop(0.3, 'rgba(255,255,255,0.4)')
      lg.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = lg
      g.fillRect(0, 0, 128, 128)
      const sg = alongU ? g.createLinearGradient(0, 0, 0, 128) : g.createLinearGradient(0, 0, 128, 0)
      sg.addColorStop(0, 'rgba(0,0,0,1)')
      sg.addColorStop(0.4, 'rgba(0,0,0,0)')
      sg.addColorStop(0.6, 'rgba(0,0,0,0)')
      sg.addColorStop(1, 'rgba(0,0,0,1)')
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = sg
      g.fillRect(0, 0, 128, 128)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    const addMat = (map) => new THREE.MeshBasicMaterial({ map, color: '#000000', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
    const spillLen = 1150
    const beamA = 0.12 // the daylight comes in a little from the right, toward the camera
    const lightX = doorX + doorW / 2 - leafGap / 2
    const spillGeo = new THREE.PlaneGeometry(1, 1)
    {
      const p = spillGeo.attributes.position // trapezoid: narrow at the door (+y), wider into the hall
      for (let i = 0; i < p.count; i++) {
        p.setX(i, p.getX(i) * (p.getY(i) > 0 ? leafGap * 1.2 : leafGap * 4.5))
        p.setY(i, p.getY(i) * spillLen)
      }
    }
    const spill = new THREE.Mesh(spillGeo, addMat(beamTex(false)))
    spill.rotation.set(-Math.PI / 2, 0, -beamA)
    spill.position.set(lightX - (spillLen / 2) * Math.sin(beamA), -PH + 2, WZ + wallT / 2 + spillLen / 2)
    spill.renderOrder = 2
    root.add(spill)
    const shaftLen = spillLen * 0.8
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(shaftLen, doorH * 0.85), addMat(beamTex(true)))
    shaft.rotation.y = Math.PI / 2 - beamA
    shaft.position.set(lightX - (shaftLen / 2) * Math.sin(beamA), -PH + doorH * 0.45, WZ + wallT / 2 + shaftLen / 2)
    shaft.material.side = THREE.DoubleSide
    shaft.renderOrder = 2
    root.add(shaft)
    // roof: thatch on rafters, ridge across the hall, eaves well beyond the walls
    const ridgeY = 4500, ridgeZ = -900
    const slope = (z0, y0, z1, y1) => {
      const len = Math.hypot(z1 - z0, y1 - y0), ang = Math.atan2(y1 - y0, z1 - z0)
      const m = add(new THREE.PlaneGeometry(SX * 2 + 1200, len), mat.thatch, cx, (y0 + y1) / 2, (z0 + z1) / 2, false)
      m.rotation.x = -Math.PI / 2 - ang
      m.material.side = THREE.DoubleSide
      for (let x = cx - SX; x <= cx + SX; x += 620) {
        const rf = add(new THREE.BoxGeometry(110, 110, len), mat.timber, x, (y0 + y1) / 2 - 70, (z0 + z1) / 2, false)
        rf.rotation.x = -ang
      }
    }
    slope(6500, wallTop - 300, ridgeZ, ridgeY)
    slope(WZ - 600, wallTop + 300, ridgeZ, ridgeY)
    add(new THREE.BoxGeometry(SX * 2 + 1200, 300, 300), mat.timber, cx, ridgeY - 200, ridgeZ, false)

    // ---------------------------------------------------------------- props on the altar
    // the turtle plastron with its burn cracks, laid out on a mat for the next consultation
    {
      const px = (d.extentR + y.extentL) / 2 - 60, pz = d.base.z - 120
      const g = new THREE.Group()
      g.position.set(px, 0, pz)
      g.rotation.y = 0.5
      root.add(g)
      const mt = add(new THREE.BoxGeometry(330, 6, 260), std({ color: '#3a2c1c' }), px, 3, pz, false)
      mt.rotation.y = 0.5
      const shellTex = (() => {
        const c = document.createElement('canvas')
        c.width = c.height = 128
        const gg = c.getContext('2d')
        gg.fillStyle = '#7c6e54'
        gg.fillRect(0, 0, 128, 128)
        gg.strokeStyle = 'rgba(70,45,25,0.8)'
        gg.lineWidth = 1.2
        gg.beginPath()
        gg.moveTo(64, 0)
        gg.lineTo(64, 128)
        for (const yy of [30, 58, 88, 110]) {
          gg.moveTo(10, yy)
          gg.lineTo(118, yy + (yy % 3) * 2)
        }
        gg.stroke()
        const rr = rng('cracks')
        for (let i = 0; i < 18; i++) {
          const x = 18 + rr() * 92, yy = 14 + rr() * 100
          gg.fillStyle = 'rgba(40,22,10,0.9)'
          gg.beginPath()
          gg.ellipse(x, yy, 3, 4.5, 0, 0, Math.PI * 2)
          gg.fill()
          gg.strokeStyle = 'rgba(30,15,8,0.9)'
          gg.beginPath()
          gg.moveTo(x, yy - 7)
          gg.lineTo(x, yy + 7)
          gg.moveTo(x, yy)
          gg.lineTo(x + (x < 64 ? 7 : -7), yy - 4)
          gg.stroke()
        }
        const t = new THREE.CanvasTexture(c)
        t.colorSpace = THREE.SRGBColorSpace
        return t
      })()
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), std({ map: shellTex, roughness: 0.6, envMapIntensity: 0.3 }))
      shell.scale.set(85, 10, 115)
      shell.position.set(0, 6, 0)
      shell.receiveShadow = shell.castShadow = true
      g.add(shell)
      // a string of cowries beside it (the offering fee)
      const cow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), std({ color: '#a89c84', roughness: 0.35, envMapIntensity: 0.5 }), 14)
      for (let i = 0; i < 14; i++) {
        const a = i * 0.42
        M.compose(V.set(125 + Math.cos(a) * 30, 6, -60 + i * 10 + Math.sin(a) * 12), Q.identity(), S.set(8, 5, 11))
        cow.setMatrixAt(i, M)
      }
      g.add(cow)
    }

    // ---------------------------------------------------------------- practicals
    // the liao fire: a bronze pan on three legs, a coal bed, flame tongues, its own warm light
    const bx = d.extentL - 380, bz = d.base.z - 560
    const panY = 300
    add(new THREE.LatheGeometry([[0, 0], [150, 10], [240, 60], [270, 110], [282, 118], [275, 118]].map(([a, b]) => new THREE.Vector2(a, b)), 28), mat.pan, bx, panY - 110, bz)
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.4
      const lg = add(new THREE.CylinderGeometry(22, 30, panY - 90, 8), mat.pan, bx + Math.cos(a) * 170, (panY - 90) / 2, bz + Math.sin(a) * 170)
      lg.rotation.z = Math.cos(a) * 0.12
      lg.rotation.x = -Math.sin(a) * 0.12
    }
    const coalMat = new THREE.MeshBasicMaterial({ map: P.coalTexture(), color: '#ffffff', fog: false })
    const coals = add(new THREE.CircleGeometry(255, 28), coalMat, bx, panY - 2, bz, false)
    coals.rotation.x = -Math.PI / 2
    const flameTex = P.flameTexture()
    const flames = []
    // many thin additive tongues in three layers: deep red-orange outer licks, orange body, a small
    // pale-gold core. Overlap builds the brightness, so each one stays translucent.
    const tongue = (n, col, w0, w1, h0, h1, r0, r1, op, core = false) => {
      for (let i = 0; i < n; i++) {
        const sm = new THREE.SpriteMaterial({ map: flameTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
        const sp = new THREE.Sprite(sm)
        sp.center.set(0.5, 0.04)
        const a = r() * 6.28, rr = r0 + r() * (r1 - r0)
        sp.position.set(bx + Math.cos(a) * rr, panY - 10, bz + Math.sin(a) * rr * 0.7)
        sp.renderOrder = 4
        root.add(sp)
        flames.push({ sp, sm, w: w0 + r() * (w1 - w0), h: h0 + r() * (h1 - h0), op, core, seed: flames.length * 7 + 3, base: sm.color.clone() })
      }
    }
    tongue(8, '#c8401a', 110, 180, 110, 240, 80, 210, 0.45)
    tongue(10, '#ff8a30', 90, 150, 150, 330, 10, 150, 0.5)
    tongue(4, '#ffd890', 90, 130, 90, 190, 0, 70, 0.6, true)
    const fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture([[0, 'rgba(255,190,110,0.8)'], [0.35, 'rgba(255,120,40,0.22)'], [1, 'rgba(255,90,20,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    fireHalo.position.set(bx, panY + 230, bz + 20)
    fireHalo.scale.set(1300, 1100, 1)
    root.add(fireHalo)
    const fireLight = new THREE.PointLight('#ff8838', 0, 4800, 2)
    fireLight.position.set(bx + 60, panY + 420, bz + 150)
    root.add(fireLight)
    const sparks = particles(root, { n: 70, seed: 'altar-sparks', box: { min: [bx - 200, panY + 100, bz - 150], max: [bx + 200, 2900, bz + 150] }, size: 18, speed: 420, drift: 90, color: '#ffb060' })

    // the oil lamp screen-right, on the platform beyond the jin
    // the oil lamp: a small bronze dish at the front corner of the wine stand, beside YI
    const lampAt = (() => {
      const c = Math.cos(-10 * DEG), sn = Math.sin(-10 * DEG), lx = jinW / 2 - 80, lz = jinD * 0.3
      return [jx + lx * c + lz * sn, jz - lx * sn + lz * c]
    })()
    add(new THREE.CylinderGeometry(62, 30, 40, 18), mat.pan, lampAt[0], y.base.y + 60, lampAt[1])
    add(new THREE.CylinderGeometry(20, 34, 44, 12), mat.pan, lampAt[0], y.base.y + 22, lampAt[1])
    const lamp = oilLamp(root, { x: lampAt[0], z: lampAt[1], y: y.base.y + 50, stand: false, seed: 5, scale: 0.95, add, material: mat.pan })
    // tiny lamps far back on the tiers: sparkles in the dark (no lights)
    const farHaloTex = radialTexture([[0, 'rgba(255,200,130,0.9)'], [0.3, 'rgba(255,150,60,0.25)'], [1, 'rgba(255,120,40,0)']], 64)
    const farLamps = []
    for (const [s, k, z] of [[-1, 3, -2950], [1, 3, -2700], [-1, 2, -1650], [1, 3, -1900]]) {
      const sm = new THREE.SpriteMaterial({ map: farHaloTex, color: '#ffb060', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
      const sp = new THREE.Sprite(sm)
      sp.position.set(cx + s * (tierX0 + k * tierStep + 90), -PH + k * tierRise + 90, z)
      sp.scale.set(170, 170, 1)
      root.add(sp)
      const cup = add(new THREE.CylinderGeometry(40, 26, 40, 10), mat.pan, sp.position.x, -PH + k * tierRise + 20, z, false)
      void cup
      farLamps.push({ sp, sm, seed: farLamps.length * 5 + 2 })
    }

    // ---------------------------------------------------------------- air: smoke, haze, dust
    const smokeTex = [P.smokeTexture(1), P.smokeTexture(2), P.smokeTexture(3)]
    const puffs = []
    const puff = (o) => {
      const sm = new THREE.SpriteMaterial({ map: smokeTex[puffs.length % 3], color: '#000000', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
      const sp = new THREE.Sprite(sm)
      sp.renderOrder = 3
      root.add(sp)
      puffs.push({ sp, sm, r0: r() * 6.28, ...o })
    }
    // the fire's column: rises, swells, leans toward the centre of the hall as it goes
    for (let i = 0; i < 7; i++) puff({ kind: 'col', ph: i / 7, x: bx, z: bz - 60, y0: panY + 350, y1: 3600, s0: 420, s1: 1900, drift: 1300, period: 11, spin: 0.08 * (i % 2 ? 1 : -1), warm: 1 })
    // haze hanging across the back of the hall, above and behind the hosts
    for (let i = 0; i < 8; i++) puff({ kind: 'hang', ph: r(), x: cx - 2400 + i * 680 + (r() - 0.5) * 300, z: -1900 - r() * 1100, y0: 1100 + r() * 1100, s0: 1700 + r() * 900, amp: 300 + r() * 250, period: 24 + r() * 14, spin: 0.03, warm: 0.7 })

    // dust motes in the daylight shaft
    const motes = particles(root, { n: 110, seed: 'altar-motes', box: { min: [lightX - 260, -PH + 50, WZ + 200], max: [lightX + 120, doorH - PH, WZ + 1150] }, size: 10, speed: -18, drift: 60, color: '#d4dde6', opacity: 0.55 })

    // the warm pool behind the heads: firelight on the plaster of the back wall …
    const pD = onWall(d.face), pY = onWall(y.face)
    const washes = [
      glowCard(root, { w: 900 * pD.k, h: 750 * pD.k, x: pD.x - 150, y: pD.y + 100, z: WZ + wallT / 2 + 5 }),
      glowCard(root, { w: 700 * pY.k, h: 650 * pY.k, x: pY.x + 150, y: pY.y + 100, z: WZ + wallT / 2 + 6 }),
    ]
    // low haze behind the back rows: the congregation reads as silhouettes against it
    const floorHaze = glowCard(root, { w: span * 3.2, h: 1300, x: cx, y: -PH + 250, z: WZ + 700 })
    // … and on the haze in front of it (the separation behind the faces)
    const haze = glowCard(root, { w: span * 2.5, h: span * 1.3, x: cx, y: d.H * 0.78, z: PZ0 - 600 })

    // firelight bouncing around the back of the hall (no shadows): gives the plaster, posts and the
    // congregation some form without touching the faces
    const backLight = new THREE.PointLight('#ff9a52', 0, 2600, 2)
    backLight.position.set(cx + 200, 120, WZ + 650) // low, behind the back rows: rims the vessels toward camera
    root.add(backLight)
    // the fire rakes the back wall from the left: a soft spot (no shadow) skimming along the plaster
    const rake = new THREE.SpotLight('#ff9448', 0, 9000, 0.5, 1, 1.4)
    rake.position.set(cx - SX + 500, 350, WZ + 900)
    rake.target.position.set(cx + 1600, 1100, WZ)
    root.add(rake, rake.target)
    const contacts = contactShadows(root, layout)
    const rig = lightRig(scene, renderer, root, { aim, R, span })

    const cTmp = new THREE.Color(), cWarm = new THREE.Color('#ff9a50'), cCool = new THREE.Color('#c4d0dc')
    return {
      contacts,
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t)
        const loud = Math.max(level.ding, level.yi)
        // materials the look drives
        mat.floor.color.set(L.floor)
        mat.top.color.set(L.floor).lerp(cTmp.set(L.earth ?? '#6a5238'), 0.5)
        for (const m of mat.earthSide) m.color.set(L.earth ?? '#6a5238')
        for (const m of mat.wall) m.color.set(L.wall)
        mat.lacquer.color.set(L.lacquer)
        mat.jinTop.color.set(L.lacquer)
        mat.trim.color.set(L.trim)
        mat.post.color.set(L.post ?? '#5a140c')

        // the fire: flicker + a flare when a host is loud (pure functions of t and level)
        const F = L.fire ?? 1
        const ff = flicker(t * 1.3, 21, 0.22 * (0.4 + L.flicker * 4))
        const flare = 1 + 0.3 * Math.min(loud, 0.8)
        fireLight.color.set(L.lamp).lerp(cWarm, 0.6)
        fireLight.intensity = 1.3e6 * F * ff * flare
        backLight.intensity = 3.2e5 * F * (0.85 + 0.15 * ff) * (L.lampI / 0.85)
        rake.color.set(L.wallGlow).lerp(cWarm, 0.5)
        rake.intensity = 7e5 * F * L.wallGlowI / 0.3 * (0.88 + 0.12 * ff)
        fireHalo.material.opacity = Math.min(0.75, 0.45 * F * ff * flare)
        coalMat.color.setScalar(F * (0.75 + 0.25 * flicker(t, 31, 0.6)))
        const lift = 1 + 0.22 * Math.min(loud, 0.8)
        for (const f of flames) {
          // each tongue licks up and dies on its own short cycle (a pure function of t)
          const u = (t * (1.6 + (f.seed % 5) * 0.23) + f.seed * 0.137) % 1
          const lick = Math.sin(Math.PI * u) ** 0.7
          const m = noise1(t * 8.3 + f.seed * 3, f.seed + 1)
          f.sp.scale.set(f.w * (0.8 + 0.2 * m), f.h * (0.45 + 0.65 * lick + 0.1 * m) * (f.core ? 1 : lift) * F, 1)
          f.sm.rotation = 0.12 * noise1(t * 2.2 + f.seed, 9)
          f.sm.color.copy(f.base).multiplyScalar(f.op * (0.6 + 0.4 * lick) * F * (f.core ? 1 : 0.9 + 0.1 * ff))
          f.sp.visible = F > 0.01
        }
        sparks.update(t, { wind: 0.6 + 0.6 * loud })
        sparks.mat.opacity = Math.min(1, (0.35 + 1.1 * loud) * (L.embers ?? 1) * F)

        lamp.update(L, t, { lean: 0.5 * (level.ding - level.yi) })
        for (const fp of farLamps) {
          const k = flicker(t, fp.seed, 0.4)
          fp.sm.opacity = Math.min(1, 0.7 * L.lampI * k)
        }

        // the walls' warm pool, the haze glow
        for (const w of washes) w.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8) * (0.9 + 0.1 * ff))
        floorHaze.set(L.wallGlow, L.wallGlowI * 0.6 * (L.smoke ?? 1) * (0.9 + 0.1 * ff))
        haze.set(L.wallGlow, L.wallGlowI * 0.4 * (L.smoke ?? 1) * (0.92 + 0.08 * ff))

        // daylight sliver
        const D = L.daylight ?? 1
        dayMat.color.copy(cCool).multiplyScalar(0.4 * D)
        spill.material.color.copy(cCool).multiplyScalar(0.16 * D)
        shaft.material.color.copy(cCool).multiplyScalar(0.07 * D * (L.smoke ?? 1))
        motes.update(t, { wind: 0.15 })
        motes.mat.opacity = 0.5 * D

        // smoke: every puff a pure function of t (looping), tinted by the fire and the glow
        const Sm = L.smoke ?? 1
        cTmp.set(L.wallGlow).lerp(cWarm, 0.35)
        for (const p of puffs) {
          if (p.kind === 'col') {
            const u = (p.ph + t / p.period) % 1
            const h = u * u * (3 - 2 * u)
            const s = p.s0 + (p.s1 - p.s0) * u
            p.sp.position.set(p.x + p.drift * u * u + 90 * noise1(t * 0.4 + p.ph * 9, 3), p.y0 + (p.y1 - p.y0) * h, p.z + 400 * u)
            p.sp.scale.set(s, s, 1)
            const a = Math.sin(Math.PI * u) ** 1.2 * (1 - 0.5 * u)
            p.sm.color.copy(cTmp).multiplyScalar(0.34 * a * Sm * (0.85 + 0.3 * ff) * (1 + 0.6 * loud))
          } else {
            const u = t / p.period + p.ph
            p.sp.position.set(p.x + p.amp * Math.sin(u * 2 * Math.PI), p.y0 + 120 * Math.sin(u * 4.4), p.z)
            p.sp.scale.set(p.s0, p.s0 * 0.75, 1)
            p.sm.color.copy(cTmp).multiplyScalar(0.24 * Sm * (0.8 + 0.2 * Math.sin(u * 5.1)))
          }
          p.sm.rotation = p.r0 + p.spin * t
        }
      },
      dispose() {},
    }
  },
}
