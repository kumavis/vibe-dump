// The night guard's hand torch, as a performer. The guard is never seen: the lamp is off-screen to the
// front-right at chest height, and everything below is a pure function of (t, cue, camera).
//   light   a soft wide POOL that casts its own shadows (1024² map, rendered only while the torch is
//           on), so the hosts' silhouettes and the case's corner posts slide across the back wall, the
//           deck and each other; a gentle hot CORE inside it; a broad dim spill. (The set dims its warm
//           key by up to a third while the torch is on, so the pool has an edge.)
//   air     a faint beam cone and dust motes that light up only inside it
//   glass   a cheated, dependable glare streak + a lit fingerprint smudge that travel across the front
//           glass with the beam in every framing (held faint over the faces, never over a mouth), and a
//           brief bloom when the beam sweeps through the middle of the frame between faces
//   tell    `spill` 0…1 (part of the same cue): light from round the corner washing the room edge the
//           beam will enter from (side = sign of x), before `on` rises and as a slow bounce after
// Cue coordinates are glass coordinates (README "Set parameters"): x −1…1 = left…right edge of the
// vitrine glass (beyond = off the glass), y −1…1 = deck…top of the case.
import { THREE, noise1, radialTexture, rng, clamp, smooth } from '../../set-kit.js'

const DEG = Math.PI / 180

/** the built-in choreography (used when the direction keys no torch): [t, x, y, on, spill], 24 s loop.
 *  Units are FACE units (x −0.5 = DING's face, +0.5 = YI's face; y 0 = face height, ±1 = ±700 mm);
 *  the set converts them to glass coordinates, so the choreography survives restaging. */
export const FALLBACK = [
  [0.0, -1.9, 0.35, 0, 0], [0.1, -1.9, 0.35, 0, 0.9], [0.5, -1.7, 0.3, 1, 1], // the guard rounds the corner (left)
  [4.2, 1.7, 0.0, 1, 0.6], [4.7, 1.95, 0.0, 0, 0.5], [6.2, 1.95, 0.0, 0, 0], // slow pass left → right, bounce fades
  [6.6, 1.9, 0.1, 0, 0.9], [7.3, 1.6, 0.1, 1, 1], // a tell on the right, back on …
  [8.5, -0.3, 0.05, 1, 0.5], [9.3, -1.3, 0.1, 1, 0.4], // … passes DING …
  [9.9, -0.55, -0.05, 1, 0.4], [10.6, -0.5, 0.0, 1, 0.3], // … double take: comes back to his face
  [14.6, -0.5, 0.0, 1, 0.3], [15.2, -1.8, 0.2, 1, 0.5], [15.5, -1.9, 0.2, 0, 0.5], [17.0, -1.9, 0.2, 0, 0], // a long hold, then gone
  [17.3, -1.9, -0.6, 0, 0.9], [17.8, -1.6, -0.6, 1, 1], [19.4, 1.2, -0.55, 1, 0.5], // near-miss: low along the deck
  [20.0, 1.9, -0.4, 1, 0.5], [20.3, 1.9, -0.4, 0, 0.5], [21.8, 1.9, -0.4, 0, 0], [24, -1.9, 0.35, 0, 0],
]
const LOOP = 24

/** sample the fallback choreography at t (smooth between keys) → { x, y, on, spill } */
export function fallbackCue(t) {
  const u = ((t % LOOP) + LOOP) % LOOP
  let i = 0
  while (i + 1 < FALLBACK.length && FALLBACK[i + 1][0] <= u) i++
  const a = FALLBACK[i], b = FALLBACK[Math.min(i + 1, FALLBACK.length - 1)]
  const k = b[0] > a[0] ? smooth((u - a[0]) / (b[0] - a[0])) : 0
  const m = (j) => a[j] + (b[j] - a[j]) * k
  return { x: m(1), y: m(2), on: m(3), spill: m(4) }
}

const beamVert = /* glsl */ `
  varying float vAlong; varying float vFacing;
  void main() {
    vAlong = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vFacing = abs(dot(n, normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }`
const beamFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uOn;
  varying float vAlong; varying float vFacing;
  void main() {
    float core = pow(vFacing, 2.5);
    float len = smoothstep(0.0, 0.35, vAlong) * (1.0 - smoothstep(0.82, 1.0, vAlong));
    gl_FragColor = vec4(uColor * core * len * uOn, 1.0);
  }`

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * makeTorch(root, { layout, origin, glass: { z, x0, x1, y0, y1 }, dust: { min, max }, floorY })
 * update(t, cue, cam, k, tighten) → { on, spill }   cue = { x, y, on, intensity, spill }, cam = { pos, target }
 */
export function makeTorch(root, { layout, origin, glass, dust: dustBox, floorY = -150, seed = 'torch' }) {
  const d = layout.ding, y = layout.yi
  const color = new THREE.Color('#e8eeff') // a white LED torch, a touch cool against the warm case light
  const POOL = 4.4, CORE = 1.7 // cone half-angles (°)

  // lights stay in the scene at all times (intensity 0 when off) so the shader never recompiles
  const spot = (angle, pen) => {
    const s = new THREE.SpotLight(color, 0, 0, angle, pen, 0)
    root.add(s, s.target)
    return s
  }
  const pool = spot(POOL * DEG, 1)
  // the pool shadows too (a small map): the relief and the hosts self-shadow inside the hot spot
  pool.castShadow = true
  pool.shadow.mapSize.set(512, 512)
  pool.shadow.bias = -0.0005
  pool.shadow.normalBias = 1.5
  pool.shadow.radius = 2
  pool.shadow.camera.near = 1500
  pool.shadow.camera.far = 16000
  pool.shadow.autoUpdate = false
  // the torch's wide dim halo is the light that casts shadows (a real torch's spill ring): wide enough
  // to throw both hosts and the case posts onto the back wall, the deck and each other
  const halo = spot(16 * DEG, 0.9)
  halo.castShadow = true
  halo.shadow.mapSize.set(1024, 1024)
  halo.shadow.bias = -0.0004
  halo.shadow.normalBias = 1.5
  halo.shadow.radius = 3
  halo.shadow.camera.near = 1500
  halo.shadow.camera.far = 16000
  halo.shadow.autoUpdate = false
  const core = spot(CORE * DEG, 1)
  const spill = spot(24 * DEG, 1)
  // the tell: light from round the corner on the room edge the beam will come from
  const edge = spot(34 * DEG, 1)
  edge.color.set('#c9d6f0')

  // the beam cone
  const coneGeo = new THREE.CylinderGeometry(1, 0.04, 1, 32, 1, true)
  coneGeo.translate(0, 0.5, 0)
  const beamMat = new THREE.ShaderMaterial({
    vertexShader: beamVert, fragmentShader: beamFrag,
    uniforms: { uColor: { value: new THREE.Color('#9fb2d6').multiplyScalar(0.3) }, uOn: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  })
  const beam = new THREE.Mesh(coneGeo, beamMat)
  beam.frustumCulled = false
  beam.renderOrder = 3
  root.add(beam)

  // dust motes that light up only inside the beam
  const N = 420
  const r = rng(seed)
  const P = Array.from({ length: N }, () => ({ x: r(), y: r(), z: r(), sp: 0.5 + r(), w: r() * 6.28, s: 0.4 + 0.6 * r() }))
  const dGeo = new THREE.BufferGeometry()
  const dPos = new Float32Array(N * 3), dCol = new Float32Array(N * 3)
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3))
  const dMat = new THREE.PointsMaterial({ size: 10, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, map: radialTexture([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']], 32) })
  const motes = new THREE.Points(dGeo, dMat)
  motes.frustumCulled = false
  root.add(motes)

  // glass cards (additive, on the front pane; unit-sized, scaled per frame to the camera's distance)
  const card = (tex) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#000000' }))
    m.renderOrder = 4
    m.frustumCulled = false
    root.add(m)
    return m
  }
  const streak = card(canvasTex(512, 64, (g) => {
    const grd = g.createLinearGradient(0, 0, 512, 0)
    grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(0.35, 'rgba(255,255,255,0.7)'); grd.addColorStop(0.5, 'rgba(255,255,255,1)'); grd.addColorStop(0.65, 'rgba(255,255,255,0.7)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    for (let k = 0; k < 64; k++) { g.globalAlpha = Math.exp(-(((k - 32) / 8) ** 2)); g.fillRect(0, k, 512, 1) }
  }))
  const streak2 = card(streak.material.map) // a thinner companion streak (double-glazing ghost)
  const smudge = card(canvasTex(256, 256, (g) => {
    const rr = rng(seed + '-smudge')
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grd.addColorStop(0, 'rgba(255,255,255,0.35)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = 'rgba(255,255,255,0.32)'
    g.lineWidth = 1
    for (let f = 0; f < 6; f++) {
      const fx = 50 + rr() * 156, fy = 50 + rr() * 156, a = rr() * 3
      for (let k = 1; k < 7; k++) { g.beginPath(); g.ellipse(fx, fy, k * 1.2, k * 1.6, a, 0, Math.PI * 2); g.stroke() }
    }
    // a palm smear
    g.fillStyle = 'rgba(255,255,255,0.08)'
    g.beginPath(); g.ellipse(150, 160, 34, 22, 0.6, 0, Math.PI * 2); g.fill()
  }))
  const bloom = card(radialTexture([[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(230,238,255,0.55)'], [0.5, 'rgba(200,215,255,0.12)'], [1, 'rgba(200,215,255,0)']], 128))

  // the edge wash on the floor beside the case (the guard's torch spilling round the corner)
  const edgeCard = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2200), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#000000' }))
  edgeCard.rotation.x = -Math.PI / 2
  root.add(edgeCard)

  // scratch vectors
  const O = new THREE.Vector3(), T = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Vector3(), G = new THREE.Vector3(), H = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 1, 0)
  const faceZ = (d.face.z + y.face.z) / 2
  const hosts = [d, y]

  /** glass coordinates → world point on the hosts' face plane */
  const aimPoint = (x, yy, out) => out.set(glass.x0 + ((x + 1) / 2) * (glass.x1 - glass.x0), glass.y0 + ((yy + 1) / 2) * (glass.y1 - glass.y0), faceZ)
  /** where the camera sees world point p on the front glass → out (returns the scale glass/p distance) */
  const onGlass = (cam, p, out) => {
    const s = (glass.z - cam.z) / (p.z - cam.z)
    out.copy(cam).lerp(p, s)
    return s
  }

  return {
    pool, core, halo, spill, edge, beam, aimPoint,
    update(t, cue, cam, k = 1, tighten = 0) {
      const on = clamp(cue.on ?? 0, 0, 1) * k * (cue.intensity ?? 1)
      const sp = clamp(cue.spill ?? 0, 0, 1) * k
      const camPos = cam.pos
      // ---- the tell (independent of on)
      const side = (cue.x ?? 1) < 0 ? -1 : 1
      const ex = side > 0 ? glass.x1 + 900 : glass.x0 - 900
      edge.position.set(ex + side * 2600, floorY + 1500, glass.z + 1900)
      edge.target.position.set(ex, floorY, glass.z - 300)
      edge.target.updateMatrixWorld()
      edge.intensity = 1.1 * sp * (0.9 + 0.1 * noise1(t * 2.1, 61))
      edgeCard.position.set(ex + side * 300, floorY + 2, glass.z + 300)
      edgeCard.material.color.setRGB(0.55, 0.62, 0.8).multiplyScalar(0.22 * sp)
      edgeCard.visible = sp > 0.002

      const vis = on > 0.002
      beam.visible = motes.visible = streak.visible = streak2.visible = smudge.visible = bloom.visible = vis
      halo.shadow.autoUpdate = pool.shadow.autoUpdate = vis
      halo.shadow.needsUpdate = pool.shadow.needsUpdate = vis
      if (!vis) {
        pool.intensity = core.intensity = halo.intensity = spill.intensity = 0
        return { on: 0, spill: sp }
      }
      // the guard's hand: a slow sway, a faster tremor
      O.set(origin[0] + 60 * noise1(t * 0.31, 51), origin[1] + 30 * noise1(t * 0.43, 52) + 12 * Math.sin(t * 5.2), origin[2])
      aimPoint(cue.x ?? 0, cue.y ?? 0, T)
      T.x += 22 * noise1(t * 1.9, 53) + 8 * noise1(t * 7.3, 54)
      T.y += 16 * noise1(t * 2.3, 55) + 6 * noise1(t * 8.1, 56)
      const surge = 1 + 0.12 * smooth(1 - Math.abs(on - 0.6) / 0.4)
      // held faces: the beam settles and tightens
      pool.angle = POOL * DEG * (1 - 0.3 * tighten)
      core.angle = CORE * DEG * (1 - 0.25 * tighten)
      const tb = 1 + 0.25 * tighten
      for (const [s, I] of [[pool, 3.3 * tb], [core, 2.0 * tb], [halo, 1.7], [spill, 0.1]]) {
        s.position.copy(O)
        s.target.position.copy(T)
        s.target.updateMatrixWorld()
        s.intensity = I * on * surge
      }
      // ---- the cone and motes
      D.copy(T).sub(O)
      const L = D.length() * 1.08
      D.normalize()
      beam.position.copy(O)
      beam.quaternion.setFromUnitVectors(UP, D)
      const tanB = Math.tan(POOL * 0.6 * DEG)
      beam.scale.set(L * tanB, L, L * tanB)
      beamMat.uniforms.uOn.value = on
      const [x0, y0, z0] = dustBox.min, [x1, y1, z1] = dustBox.max
      for (let i = 0; i < N; i++) {
        const p = P[i]
        const px = x0 + (x1 - x0) * p.x + 70 * Math.sin(t * 0.21 * p.sp + p.w)
        const py = y0 + (y1 - y0) * ((((p.y - t * 0.006 * p.sp) % 1) + 1) % 1)
        const pz = z0 + (z1 - z0) * p.z + 70 * Math.cos(t * 0.17 * p.sp + p.w)
        dPos[i * 3] = px, dPos[i * 3 + 1] = py, dPos[i * 3 + 2] = pz
        Q.set(px - O.x, py - O.y, pz - O.z)
        const along = Q.dot(D)
        let b = 0
        if (along > 0 && along < L) {
          const off = Math.sqrt(Math.max(0, Q.lengthSq() - along * along))
          b = Math.max(0, 1 - off / (along * tanB)) ** 1.5 * on * p.s * (0.6 + 0.4 * Math.sin(t * 3 * p.sp + p.w))
        }
        dCol[i * 3] = 0.85 * b, dCol[i * 3 + 1] = 0.9 * b, dCol[i * 3 + 2] = b
      }
      dGeo.attributes.position.needsUpdate = true
      dGeo.attributes.color.needsUpdate = true

      // ---- the glass (cheated so every framing gets it)
      // anchor: where the camera sees the lit spot on the glass, nudged toward the lamp's side
      const camGlass = Math.max(150, camPos.z - glass.z) // camera ↔ glass distance → card scale
      onGlass(camPos, T, G)
      G.x += Math.min(camGlass * 0.22, 500)
      G.y += Math.min(camGlass * 0.12, 260)
      // stay on the pane
      const gW = glass.x1 - glass.x0, gH = glass.y1 - glass.y0
      G.x = clamp(G.x, glass.x0 + gW * 0.1, glass.x1 - gW * 0.1)
      G.y = clamp(G.y, glass.y0 + gH * 0.15, glass.y1 - gH * 0.1)
      const cs = Math.min(camGlass, gW * 0.55) // card scale: the camera's distance, but never wider than the pane
      // keep the streak off the faces: distance (on the glass) from each host's mouth / face centre
      let near = 1e9, mouthNear = 1e9
      for (const h of hosts) {
        const s = onGlass(camPos, h.face, H)
        const rf = h.faceW * 0.55 * s
        near = Math.min(near, (G.distanceTo(H) - rf) / Math.max(1, rf))
        onGlass(camPos, h.mouth, H)
        mouthNear = Math.min(mouthNear, G.distanceTo(H) / Math.max(1, h.faceH * 0.3 * s))
      }
      const clear = smooth(near) * smooth(mouthNear - 0.6) // 0 over a face / mouth … 1 in the clear
      const ang = -0.42 + 0.08 * noise1(t * 0.7, 57) + 0.25 * ((cue.x ?? 0) * 0.3)
      const sk = on * (0.07 + 0.3 * clear)
      streak.position.set(G.x, G.y, glass.z + 2)
      streak.rotation.z = ang
      streak.scale.set(cs * 1.15, cs * 0.055, 1)
      streak.material.color.setRGB(0.82, 0.88, 1).multiplyScalar(sk)
      streak2.position.set(G.x + cs * 0.08, G.y + cs * 0.05, glass.z + 2)
      streak2.rotation.z = ang + 0.05
      streak2.scale.set(cs * 0.7, cs * 0.02, 1)
      streak2.material.color.setRGB(0.82, 0.88, 1).multiplyScalar(sk * 0.6)
      smudge.position.set(G.x - cs * 0.06, G.y - cs * 0.04, glass.z + 1)
      smudge.scale.setScalar(cs * 0.32)
      smudge.material.color.setRGB(0.75, 0.8, 0.9).multiplyScalar(on * (0.06 + 0.12 * clear))
      // bloom: the beam sweeping through the middle of the frame, between faces
      const tgt = cam.target || T
      const mid = Math.exp(-(((T.x - tgt.x) / Math.max(120, camGlass * 0.12)) ** 2))
      const bk = on * mid * smooth(near - 0.3)
      bloom.position.set(G.x, G.y, glass.z + 3)
      bloom.scale.setScalar(cs * 0.9)
      bloom.material.color.setRGB(0.9, 0.94, 1).multiplyScalar(0.3 * bk)
      return { on, spill: sp }
    },
  }
}
