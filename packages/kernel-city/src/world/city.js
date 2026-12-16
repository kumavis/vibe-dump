// KERNEL CITY: the city in brass and gaslight (design/CLOCKWORK.md; the map is DESIGN §2).
//
//   buildCity(scene, script, { renderer }?) -> {
//     root, ready(), update(state),
//     district(id) -> { center, size: [w, d], y },
//     anchor(name) -> Vector3, anchors: string[], facing(name) -> radians,
//     lift(n) -> { top, bottom, set(u), cagePos(u), n, name, x },
//     sign(name) -> { root, set({ up, wire, text }), pos, board },
//     house(key) -> { root, door, plaquePos, roofTop, set({ lit, fold, plaque }) },
//     turnstile(i) -> Vector3,
//     ringBuffer: { update(state), set(text, u), show(text, { highlight }), boot, lines },
//     // extras: bell(key).set({ ring }), crane.set({ z, x, hook }), tiles.set(u),
//     // orphanList.set({ crossed }), focusShadow(center, r), route(a, b, cx),
//     // clockTime(state) -> [h, m], kernelLit(material), groundY(x, z)
//     // look: setLook(name | null) (a sky.js LOOKS name, overriding the scene's;
//     //   state.look does the same for one frame, but only if it is set before
//     //   city.update: film.js runs the city before the director, so a look a
//     //   scene sets is not applied), look (the current name), looks;
//     // alarm(u) (the alarm cue: gas dims, red beacons; update applies the
//     //   failed save's ENOSPC itself)
//   }
//
// The renderer (optional) lets the city bake an environment map for its brass
// and wet stone; without it metals fall back to their own colour.
//
// Determinism: update(state) first resets every live prop to its story
// default for that moment (so a frame never depends on the one before), then
// the director overrides with set(). Call order: city.update -> director.
import * as THREE from 'three'
import { P, C, U, TEX, mats, textMats, Atlas, Builder, LAMP, LAMP_GLSL, kernelLit, clamp01, smooth, beginPlates, finishPlates, surfMat } from './city/kit.js'
import { Y, Z, LIFTS, Anchors, groundY } from './city/layout.js'
import { buildGround } from './city/ground.js'
import { buildHeights } from './city/heights.js'
import { buildCliff, cliffRoute } from './city/cliff.js'
import { buildUnder } from './city/under.js'
import { buildYard } from './city/yard.js'
import { buildHarbour, updateHarbour } from './city/harbour.js'
import { buildSigns } from './city/signs.js'
import { buildRing } from './city/ring.js'
import { buildSky, lookName, LOOKS } from './city/sky.js'
import { buildWeather } from './city/weather.js'
import { hash } from './rig.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export { kernelLit }

export function buildCity(scene, script, { renderer = null } = {}) {
  const root = new THREE.Group()
  root.name = 'city'
  scene.add(root)
  const A = new Anchors()
  const M = mats()
  const atlas = new Atlas(2048)
  const B = new Builder({ ...M, ...textMats(atlas.tex) })
  B.atlas = atlas
  // lists the district modules fill (CLOCKWORK.md §8): lamps light the lamp
  // map and get a halo; pools are extra light pools in plan; puffs smoke and
  // steam; lights the few real point lights; streaks lamp reflections on the
  // water; gears turn about their own z at speed (turns per second); updates
  // are per-frame hooks (t, state) for moving machinery, pure functions of t
  const out = { chimneys: [], lampsH: [], lampsK: [], halosH: [], halosK: [], pools: [], puffs: [], lights: [], streaks: [], gears: [], updates: [] }
  beginPlates()

  const ground = buildGround(B, root, M)
  buildHeights(B, A, out)
  buildWeather(B, out)
  const cliff = buildCliff(B, root, A, out)
  buildUnder(B, root, A, out)
  buildYard(B, root, A, out)
  buildHarbour(B, root, A, out)
  const signs = buildSigns(root, A, out)
  const ring = buildRing(root, script, A)
  B.build(root, 'city')
  atlas.tex.needsUpdate = true
  const plates = finishPlates()
  const sky = buildSky(scene, root)
  {
    // the hero interiors stay dry: (anchor, half x, height, half z, z offset of the box centre)
    const dry = [['dee.office', 4.5, 3.8, 3.5, 0], ['gabby.parlour', 3.15, 3.6, 6, -0.5], ['odette.study', 3.3, 3.6, 4.2, 0]]
    sky.setDry(dry.map(([n, hx, hy, hz, dz]) => {
      const a = A.get(n)
      return [new THREE.Vector3(a.x - hx, a.y - 0.2, a.z + dz - hz), new THREE.Vector3(a.x + hx, a.y + hy + 1.3, a.z + dz + hz)]
    }))
  }

  // ---------------------------------------------------------------- the lamp map (gaslight pools in plan)
  // One RGB texture over the whole city; every lit city material adds it as
  // light, falling off with height above the ground (kit.js lampAt), scaled by
  // uHLamp on the sky-lit side and uKLamp on the kernel side, times uLampI.
  {
    const W = 1024
    const Hh = Math.round((W * LAMP.d) / LAMP.w)
    const cv = document.createElement('canvas')
    cv.width = W
    cv.height = Hh
    const g = cv.getContext('2d')
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, Hh)
    g.globalCompositeOperation = 'lighter'
    const px = W / LAMP.w
    // The map is one plan for both sides of the wall: a pool below it (z >
    // Z.edge) must not spill up onto the Heights lane, nor a Heights lamp down
    // the face onto the Undercliff. Each pool is clipped to its own side; the
    // wall face itself (z = Z.edge) belongs to the side below.
    const wallY = (Z.edge - LAMP.z0) * px - 1
    const pool = (p, r, a, rgb = [255, 168, 88]) => {
      const x = (p.x - LAMP.x0) * px
      const y = (p.z - LAMP.z0) * px
      const R = Math.max(2, r * px)
      g.save()
      g.beginPath()
      if (p.z > Z.edge) g.rect(0, wallY, W, Hh)
      else g.rect(0, 0, W, wallY)
      g.clip()
      const gr = g.createRadialGradient(x, y, 0, x, y, R)
      const c = (k) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(1, a * k)})`
      gr.addColorStop(0, c(0.6))
      gr.addColorStop(0.35, c(0.32))
      gr.addColorStop(0.7, c(0.09))
      gr.addColorStop(1, c(0))
      g.fillStyle = gr
      g.beginPath()
      g.arc(x, y, R, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    for (const p of out.lampsK) pool(p, 7.5, 1)
    for (const p of out.lampsH) pool(p, 6.5, 1)
    for (const p of out.pools) {
      const c = p.color ? new THREE.Color(p.color) : null
      pool(p, p.r, p.k ?? 1, c ? [c.r * 255, c.g * 255, c.b * 255] : undefined)
    }
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.NoColorSpace
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    U.uLampMap.value = tex

  }
  // ---------------------------------------------------------------- lamp halos (billboards, bloom does the rest)
  // list: lamp positions at size s, plus extra [position, size] pairs (one draw call per side)
  const discs = (list, mat, s, extra = []) => {
    const all = [...list.map((p) => [p, s]), ...extra]
    if (!all.length) return null
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, all.length)
    const _m = new THREE.Matrix4()
    all.forEach(([p, k], i) => {
      _m.makeScale(k, k, k).setPosition(p)
      m.setMatrixAt(i, _m)
    })
    m.frustumCulled = false
    m.renderOrder = 2
    root.add(m)
    return m
  }
  // with the halos that have no pool: the tube stations' head lamps and inspection lamps (cliff.js)
  discs(out.lampsK, M.glowK, 1.8, out.halosK.map((p) => [p, 1.1]))
  discs(out.lampsH, M.glowH, 1.6, out.halosH.map((p) => [p, 1.4]))

  // ---------------------------------------------------------------- reflections of the quay lamps on the water
  {
    const src = [...out.streaks]
    // quay-edge lamps only: lamps out on piers and moles place their own (out.streaks)
    for (const p of out.lampsH) if (p.z > Z.water - 6 && p.z < Z.water + 3) src.push([p.x, Z.water + 0.6, 0.5, 6 + Math.min(10, p.y * 0.6)])
    if (src.length) {
      const sm = new THREE.MeshBasicMaterial({ map: TEX.glow(), color: new THREE.Color(1.0, 0.6, 0.25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 })
      sm.onBeforeCompile = (sh) => {
        sh.uniforms.uHLamp = U.uHLamp
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHLamp;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= uHLamp;')
      }
      const pq = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
      const sMesh = new THREE.InstancedMesh(pq, sm, src.length)
      const _m = new THREE.Matrix4()
      src.forEach(([x, z, w, l], i) => sMesh.setMatrixAt(i, _m.makeScale(w * 2, 1, l * 2).setPosition(x, Y.sea + 0.05, z + l / 2)))
      sMesh.frustumCulled = false
      sMesh.renderOrder = 3
      sMesh.name = 'streaks'
      root.add(sMesh)
    }
  }

  // ---------------------------------------------------------------- the gas mirrored in the wet streets
  let wetMesh = null
  // No reflection pass: every lantern lays an additive streak on the ground
  // between it and the lens, through its mirror point (where a ray from the
  // camera bounces up into the lantern), stretched toward the lens as wet
  // stone stretches it, brightest in the puddles, broken up by the rain, all
  // in the vertex shader from the camera, so it is a function of the frame.
  // Scaled by the look's wet and puddle (nothing on a dry street).
  {
    const src = []
    const add = (p, k) => {
      const g = groundY(p.x, p.z)
      const hl = p.y - g
      if (hl > 1 && hl < 9) src.push([p.x, p.y, p.z, g, k])
    }
    for (const p of out.lampsH) add(p, 0)
    for (const p of out.halosH) add(p, 0)
    for (const p of out.lampsK) add(p, 1)
    const n = src.length
    const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1))
    const aL = new Float32Array(n * 4)
    const aK = new Float32Array(n)
    src.forEach(([x, y, z, g, k], i) => {
      aL.set([x, y, z, g], i * 4)
      aK[i] = k
    })
    geo.setAttribute('aLamp', new THREE.InstancedBufferAttribute(aL, 4))
    geo.setAttribute('aK', new THREE.InstancedBufferAttribute(aK, 1))
    geo.instanceCount = n
    const mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
      vertexShader: /* glsl */ `
        #include <common>
        #include <fog_pars_vertex>
        attribute vec4 aLamp;
        attribute float aK;
        varying vec2 vUv;
        varying vec3 vW;
        varying float vMid, vF, vOn, vK, vG;
        void main() {
          vec3 L = aLamp.xyz;
          float g = aLamp.w;
          float hc = cameraPosition.y - g;
          float hl = L.y - g;
          vec2 d = L.xz - cameraPosition.xz;
          float D = length(d);
          vOn = step(0.25, hc) * step(1.0, D);
          vec2 dir = d / max(D, 1e-3);
          // mirror points for a lantern 2.6x higher (near end) and 0.4x (far end)
          float fN = hc / (hc + hl * 2.6);
          float fF = hc / (hc + hl * 0.4);
          float fM = hc / (hc + hl);
          vec2 pN = cameraPosition.xz + d * fN;
          vec2 pF = cameraPosition.xz + d * fF;
          float along = position.y + 0.5;
          // narrower close to the lens (a near reflection is a thin line, not a floodlit floor)
          float wid = clamp(0.1 * D * fM, 0.12, 0.9);
          vec2 p = mix(pN, pF, along) + vec2(-dir.y, dir.x) * position.x * wid;
          vW = vec3(p.x, g + 0.045, p.y);
          vUv = vec2(position.x * 2.0, along);
          vMid = (fM - fN) / max(fF - fN, 1e-4);
          float dm = D * fM;
          float ry = hc / sqrt(hc * hc + dm * dm);
          vF = 0.03 + 0.97 * pow(1.0 - ry, 5.0);
          vK = aK;
          vG = g;
          vec4 mvPosition = viewMatrix * vec4(vW, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <fog_pars_fragment>
        ${LAMP_GLSL.replace('varying vec3 vCW;', '').replace('varying vec3 vWN;', '')}
        uniform float uPuddle, uRain, uWetT;
        varying vec2 vUv;
        varying vec3 vW;
        varying float vMid, vF, vOn, vK, vG;
        void main() {
          if (vOn < 0.5 || abs(cityGround(vW.z) - vG) > 0.5) discard;
          float a = vUv.y - vMid;
          float prof = exp(-a * a / (a < 0.0 ? 0.14 : 0.035));
          float acr = exp(-vUv.x * vUv.x * 5.0);
          // the rain breaks the streak into dashes (on twelfths)
          float tq = floor(uWetT * 12.0);
          float br = mix(1.0, 0.6 + 0.6 * cityNoise(vW.xz * 2.5 + vec2(tq * 3.1, tq * 1.7)), uRain);
          float wet = uWet * (0.45 + 0.55 * smoothstep(0.35, 0.65, cityNoise(vW.xz * 0.22)));
          float k = wet * 0.6 + uPuddle * cityPuddle(vW.xz) * 1.2;
          float on = vK > 0.5 ? uKLamp : uHLamp;
          float nearK = smoothstep(2.0, 8.0, distance(vW, cameraPosition));
          vec3 c = vec3(1.0, 0.62, 0.3) * prof * acr * br * min(vF, 0.45) * k * on * uLampI * 1.6 * nearK;
          if (max(c.r, max(c.g, c.b)) < 0.002) discard;
          gl_FragColor = vec4(c, 1.0);
          #ifdef USE_FOG
            float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
            gl_FragColor.rgb *= 1.0 - fogFactor;
          #endif
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
    Object.assign(mat.uniforms, {
      uLampMap: U.uLampMap, uHLamp: U.uHLamp, uKLamp: U.uKLamp, uLampI: U.uLampI, uWet: U.uWet,
      uKSky: U.uKSky, uKGround: U.uKGround, uKMoon: U.uKMoon, uKMoonDir: U.uKMoonDir,
      uPuddle: U.uPuddle, uRain: U.uRain, uWetT: U.uTime,
    })
    const wetStreaks = new THREE.Mesh(geo, mat)
    wetStreaks.frustumCulled = false
    wetStreaks.renderOrder = 3
    wetStreaks.name = 'wet-streaks'
    root.add(wetStreaks)
    wetMesh = wetStreaks
  }

  // ---------------------------------------------------------------- smoke and steam
  // Chimneys smoke; district modules add sources to out.puffs (the take's
  // format: { pos, rate, n, rise, size, col, a, seed, wind, kind }). kind
  // 'steam' (street gratings, engines) scales with the look's steam.
  out.chimneys.forEach((p, i) => out.puffs.push({ pos: [p.x, p.y, p.z], rate: 0.12, n: 6, rise: 7, size: 2.4, col: [0.3, 0.31, 0.36], a: 0.4, seed: i * 3.1, wind: [-3, 0, 1.5] }))
  const puffs = makePuffs(out.puffs)
  if (puffs) root.add(puffs.points)

  // ---------------------------------------------------------------- the few real lights (practicals)
  const MAX_LIGHTS = 12
  if (out.lights.length > MAX_LIGHTS) console.warn(`city: ${out.lights.length} point lights asked for, ${MAX_LIGHTS} kept (put the rest in out.pools)`)
  const redLights = []
  const gasLights = []
  for (const L of out.lights.slice(0, MAX_LIGHTS)) {
    const p = new THREE.PointLight(L.color ?? C.gasLight, L.intensity ?? 10, L.distance ?? 12, 2)
    p.position.set(...(L.pos.isVector3 ? L.pos.toArray() : L.pos))
    root.add(p)
    L.light = p
    p.userData.base = p.intensity
    if (L.red) redLights.push(p)
    else gasLights.push(p)
  }

  // ---------------------------------------------------------------- gears (turn at speed, turns per second, about their z)
  const gearMats = {}
  const gm = (c) => (gearMats[c] ??= surfMat({ vertexColors: false, color: c, metal: 1, rough: 0.3, env: 1.5, kernel: true }))
  const gears = out.gears.map((s) => {
    const m = new THREE.Mesh(s.geo || mergeParts(s.parts), gm(s.col ?? C.brass))
    m.position.set(...s.pos)
    if (s.rot) m.rotation.set(...s.rot)
    m.userData.speed = s.speed ?? 0.1
    m.userData.rz = m.rotation.z
    root.add(m)
    return m
  })

  // ---------------------------------------------------------------- the environment (brass and wet stone reflect the sky and a ring of gas lamps)
  // Two bakes: night (a dark blue sky, a ring of gas lamps at and below the
  // horizon, so brass catches them but puddles, which only see the sky above,
  // do not mirror lamps that aren't there) and day (a pale sky over a warm
  // ground, for the day and overcast looks). update() picks by the look.
  const envs = {}
  if (renderer) {
    const pm = new THREE.PMREMGenerator(renderer)
    const bake = (skyC, floorC, lampC) => {
      const es = new THREE.Scene()
      es.background = skyC
      if (lampC) {
        const lampM = new THREE.MeshBasicMaterial({ color: lampC })
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2
          const m = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), lampM)
          m.position.set(Math.cos(a) * 30, -6 + (k % 3) * 2.2, Math.sin(a) * 30)
          es.add(m)
        }
      }
      const skyM = new THREE.Mesh(new THREE.SphereGeometry(80, 16, 8), new THREE.MeshBasicMaterial({ color: skyC, side: THREE.BackSide }))
      es.add(skyM)
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: floorC }))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -10
      es.add(floor)
      return pm.fromScene(es, 0.02, 0.1, 300).texture
    }
    envs.night = bake(new THREE.Color(0.03, 0.055, 0.16), new THREE.Color(0.06, 0.04, 0.03), new THREE.Color(9, 5, 2))
    envs.day = bake(new THREE.Color(0.42, 0.52, 0.68), new THREE.Color(0.16, 0.14, 0.12), null)
    scene.environment = envs.night
    pm.dispose()
  }

  // ---------------------------------------------------------------- clock hands (Talking Clock, Rota's timer)
  // a gas-lit dial: a cream face lit from behind (kept under the bloom
  // threshold so the numerals and hands read), a thin glowing ring of gas at
  // the bezel (HDR, it blooms), iron chapter ring, ticks and hands
  const handMat = new THREE.MeshBasicMaterial({ color: '#15171a' })
  const faceMat = new THREE.MeshBasicMaterial({ vertexColors: true })
  const faceGeo = (r) => {
    const tint = (g, c) => {
      const n = g.attributes.position.count
      const a = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
      g.setAttribute('color', new THREE.BufferAttribute(a, 3))
      return g
    }
    return mergeParts([
      tint(new THREE.CircleGeometry(r, 40), new THREE.Color(0.95, 0.86, 0.66)),
      tint(new THREE.RingGeometry(r * 1.0, r * 1.045, 40).translate(0, 0, 0.004), new THREE.Color(2.4, 1.55, 0.7)),
    ], true)
  }
  const clocks = []
  const mkClock = (c, r, faces) => {
    const hands = []
    for (const side of faces) {
      const face = new THREE.Mesh(faceGeo(r), faceMat)
      const g = new THREE.Group()
      g.position.copy(c)
      g.rotation.y = side < 0 ? Math.PI : 0
      g.add(face)
      const parts = [new THREE.RingGeometry(r * 0.92, r, 40).translate(0, 0, 0.005)]
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        const tick = new THREE.PlaneGeometry(r * 0.06, r * (i % 3 ? 0.1 : 0.2))
        tick.rotateZ(-a)
        tick.translate(Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.006)
        parts.push(tick)
      }
      g.add(new THREE.Mesh(mergeParts(parts), handMat))
      const hh = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.1, r * 0.55).translate(0, r * 0.24, 0), handMat)
      const mh = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.06, r * 0.82).translate(0, r * 0.37, 0), handMat)
      hh.position.z = 0.01
      mh.position.z = 0.012
      g.add(hh, mh)
      root.add(g)
      hands.push([hh, mh])
    }
    clocks.push(hands)
  }
  if (out.talkingClock) {
    const c = out.talkingClock
    mkClock(new THREE.Vector3(c.center.x, c.center.y, c.center.z + 0.37), c.r, [1])
    mkClock(new THREE.Vector3(c.center.x, c.center.y, c.center.z - 0.37), c.r, [-1])
  }
  if (out.timerClock) mkClock(out.timerClock.center, out.timerClock.r, [1])

  // ---------------------------------------------------------------- rain on Dee's window
  let windowRain = null
  if (out.deeWindow) {
    const w = out.deeWindow
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uAmt: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform float uTime; uniform float uAmt;
        float h1(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
        void main(){
          float t = floor(uTime*12.0)/12.0;
          // thin, dim trickles with a brighter head (not pale bars)
          float col = floor(vUv.x*120.0);
          float sp = 0.25 + 0.5*h1(col);
          float y = fract(vUv.y*2.4 + t*sp + h1(col*3.1));
          float streak = step(0.86, y) * step(abs(fract(vUv.x*120.0)-0.5), 0.1) * step(h1(col*7.7), uAmt * 0.7);
          if (streak < 0.5) discard;
          gl_FragColor = vec4(0.13, 0.15, 0.21, 0.22 + 0.3 * smoothstep(0.86, 1.0, y));
        }`,
      transparent: true,
      depthWrite: false,
    })
    windowRain = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), mat)
    windowRain.position.copy(w.center)
    windowRain.position.z += 0.12
    root.add(windowRain)
  }

  // ---------------------------------------------------------------- districts
  const districts = {}
  for (const d of script.districts || []) {
    const [x, z] = d.pos
    let y = groundY(x, z)
    if (d.id === 'boot_lighthouse') y = 6
    if (d.id === 'the_cliff') y = 27.5
    districts[d.id] = { center: new THREE.Vector3(x, y, z), size: d.size || [30, 30], y, name: d.name }
  }
  // camera-friendly overview points
  A.set('aerial.center', new THREE.Vector3(0, 20, -40), 0)
  A.set('heights.overlook', new THREE.Vector3(0, Y.heights, -80), 0)
  A.set('undercliff', new THREE.Vector3(-40, Y.upper, -20), 0)

  // ---------------------------------------------------------------- story defaults
  const houses = out.houses
  const sceneIdx = (id) => script.scenes.findIndex((s) => s.id === id)
  const SI = {
    cold: sceneIdx('cold_open'),
    janitor: sceneIdx('janitor'),
    notName: sceneIdx('not_its_name'),
    hangup: sceneIdx('hangup'),
    down: sceneIdx('house_down'),
  }
  // story position as a number: scene index + beat fraction
  const at = (state) => {
    const si = state.sceneIndex
    const bi = state.beatIndex
    return { si, bi, bu: state.bu || 0 }
  }
  const after = (p, si, bi = -1, bu = 0) => p.si > si || (p.si === si && (p.bi > bi || (p.bi === bi && p.bu >= bu)))
  const CLOCKS = { cold_open: [0, 0], failed_save: [9, 20], books: [9, 35], janitor: [9, 50], not_its_name: [10, 0], newsstand: [10, 10], hangup: [10, 30], house_down: [10, 35], tag: [18, 40] }
  function clockTime(state) {
    const [h, m] = CLOCKS[state.scene?.id] || [10, 0]
    const mins = h * 60 + m + (state.st || 0) / 60
    return [Math.floor(mins / 60) % 24, mins % 60]
  }

  // The ENOSPC alarm cue (CLOCKWORK.md §5, the Mainframe hybrid): on the
  // failed save's stop sting (b0, "...came back with this.") the gas dips and
  // the Ring 0 beacons on the tube stations light red; it holds while the
  // kernel stamps the ticket at the foot of lift 1 (b1's "minus
  // twenty-eight.", its clause 1) and recovers through "Minus means no." and
  // the ride up, before the concierge's booth (clause 3, "Up top...").
  function alarmAt(state) {
    const sc = state.scene
    if (!sc || sc.id !== 'failed_save') return 0
    const [b0, b1] = sc.beats
    if (!b0 || !b1) return 0
    const sting = b0.t0 + b0.speech - 0.35
    const r0 = b1.t0 + (b1.segs?.[1]?.[1] ?? 3.0)
    const r1 = b1.t0 + (b1.segs?.[3]?.[0] ?? 5.8) - 0.3
    return smooth(sting - 0.05, sting + 0.3, state.t) * (1 - smooth(r0, r1, state.t))
  }

  // hangup b9: the start of its last clause ("and opened the new one")
  function hangupReopenAt(state) {
    const b = state.scene?.beats?.[9]
    if (!b) return Infinity
    const last = b.segs?.[b.segs.length - 1]
    return b.t0 + (last ? last[0] : b.speech * 0.9)
  }

  function storyDefaults(state) {
    const p = at(state)
    const t = state.t
    // --- signs
    const rot = p.si === SI.cold && p.bi === 6 ? p.bu : after(p, SI.cold, 6) ? 1 : 0
    const sg = (n, o) => signs.get(n)?.set(o)
    for (const s of signs.values()) s.reset()
    // rename (82): gabby.log repaints to gabby.log.1 -> fresh gabby.log rises (257) -> .gz rises -> .1 drops (87)
    sg('gabby.log', { up: rot < 0.12 ? 1 : 0 })
    sg('gabby.log.1', { up: rot >= 0.12 ? 1 - smooth(0.74, 0.84, rot) : 0, wire: rot >= 0.12 ? 1 - smooth(0.78, 0.92, rot) : 0 })
    sg('gabby.log.fresh', { up: smooth(0.22, 0.32, rot) })
    sg('gabby.log.1.gz', { up: smooth(0.45, 0.55, rot) })
    // the hard-link demo: nickname.txt exists only inside janitor beat 9
    const nick = p.si === SI.janitor && p.bi === 9 ? smooth(0.05, 0.12, p.bu) * (1 - smooth(0.62, 0.7, p.bu)) : 0
    sg('nickname.txt', { up: nick })
    // --- houses
    for (const h of houses.values()) h.reset()
    const hidden = houses.get('gabby.hidden')
    const links = rot < 0.84 ? 1 : 0
    const size = p.si === SI.cold ? (rot < 1 ? '20G' : '20G') : '31G'
    let fold = 0
    let plaque = `INODE 1835021\n${size} · gabby\nlinks ${links}`
    // house_down b0 (the scene stages these on the V.O.'s clauses; these
    // shares of the 18 s beat are the same marks, for a frame without it):
    // it folds on 'folded flat', the tiles flip on 'like a case file', the
    // orphan list crosses it off on 'back in the drawer'
    if (p.si === SI.down && p.bi === 0) fold = smooth(0.33, 0.45, p.bu)
    else if (after(p, SI.down, 1)) fold = 1
    if (fold > 0.5) plaque = 'INODE 1835021\nFREED'
    hidden.set({ lit: 1, fold, plaque })
    // (hangup b9's last clause, "and opened the new one", timed.json segs: the
    // scene's newStr mark; the scene sets the house itself while it plays)
    const reopened = (p.si === SI.hangup && p.bi === 9 && hangupReopenAt(state) <= t) || after(p, SI.hangup, 10)
    houses.get('gabby.fresh').set({ lit: reopened ? 1 : 0, plaque: `INODE 1835102\n${reopened ? '2.0K' : '0'} · gabby\nlinks 1` })
    houses.get('draft').set({ plaque: `INODE 2883614\n9 · juno\nlinks ${nick > 0.5 || (p.si === SI.notName && p.bi === 2 && p.bu < 0.45) ? 2 : 1}` })
    // freed blocks flip back to cream; the orphan list crosses it off
    const freed = p.si === SI.down && p.bi === 0 ? smooth(0.42, 0.51, p.bu) : after(p, SI.down, 1) ? 1 : 0
    out.tiles.set(1 - freed)
    out.orphanList.set({ crossed: p.si === SI.down && p.bi === 0 ? smooth(0.53, 0.58, p.bu) : freed })
    out.crane.reset()
    if (p.si === SI.cold && p.bi === 6) out.crane.set({ z: -12 + 0, x: -173.5, hook: 0.3 + 0.5 * Math.sin(Math.PI * smooth(0.6, 0.9, rot)) })
    // --- lifts: idle traffic, each on its own slow round (the director overrides)
    LIFTS.forEach((L, i) => {
      const per = 26 + hash(i * 3.7) * 22
      const ph = hash(i * 1.3) * per
      const x = ((t + ph) % per) / per
      const u = x < 0.38 ? 0 : x < 0.52 ? smooth(0.38, 0.52, x) : x < 0.84 ? 1 : 1 - smooth(0.84, 0.98, x)
      cliff.lifts.get(L.n).set(u)
    })
    // --- the bells: nvme0 rings once at the very top of the film
    for (const b of out.bells.values()) b.set(0)
    if (p.si === SI.cold && p.bi <= 0) out.bells.get('nvme0').set(clamp01((state.st - 1.2) / 3.2))
    // --- the ring buffer's band: the kernel log printing this scene's lines
    // (city/ring.js); a scene may override it after (books: dmesg read mode)
    ring.update(state)
  }

  // ---------------------------------------------------------------- per-render: outline width, fog reach
  // Both are functions of the camera, which is a function of state: still deterministic.
  const prevSBR = scene.onBeforeRender
  const FOG_C = new THREE.Vector3(0, 20, -50)
  scene.onBeforeRender = function (renderer, sc, camera, rt) {
    prevSBR?.call(this, renderer, sc, camera, rt)
    U.uCam.value.copy(camera.position)
    U.uPx.value = (1.5 / 1080) * 2 * Math.tan(THREE.MathUtils.degToRad((camera.fov || 40) / 2))
    // fog reaches further for the high aerials so the whole model reads
    const k = Math.max(1, camera.position.distanceTo(FOG_C) / 210) * (sky.fogK ?? 1)
    if (sc.fog) {
      sc.fog.near = 120 * k * city.fogScale
      sc.fog.far = 420 * k * city.fogScale
    }
    if (puffs) puffs.setScale(renderer.getDrawingBufferSize(_buf).y / 2)
  }
  const _buf = new THREE.Vector2()

  // ---------------------------------------------------------------- the API
  const city = {
    fogScale: 1,
    root,
    async ready() {
      // Canvas signs are painted once, at build time, with the system font
      // stacks in city/kit.js FONT (no web fonts are loaded), so there is
      // nothing to repaint here. If a web font is ever added, bundle it, await
      // document.fonts.load(...) before buildCity, or have the painters
      // register resets to run after this await.
      await document.fonts?.ready
      return true
    },
    update(state) {
      const t = state.t
      U.uTime.value = t
      const L = sky.update(state, ground.seaM, M)
      if (envs.night) scene.environment = L.night < 0.5 ? envs.day : envs.night
      wetMesh.visible = L.wet > 0.02 && L.hLamp + L.night > 0.05
      if (windowRain) windowRain.material.uniforms.uAmt.value = L.rain
      // clocks
      const [hh, mm] = clockTime(state)
      for (const hands of clocks)
        for (const [h, m] of hands) {
          h.rotation.z = -((hh % 12) + mm / 60) * (Math.PI / 6)
          m.rotation.z = -(mm / 60) * Math.PI * 2
        }
      // the moving clockwork, the gas flicker, the signal-red pulse, smoke
      for (const g of gears) g.rotation.z = g.userData.rz + g.userData.speed * t * Math.PI * 2
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.2)
      U.uRed.value = 0.8 + 0.4 * pulse
      U.uAlarm.value = 0
      for (const l of redLights) l.intensity = l.userData.base * (0.6 + 0.4 * pulse)
      for (const l of gasLights) l.intensity = l.userData.base
      M.lamp.color.setScalar(1 + 0.04 * Math.sin(t * 13.1) * Math.sin(t * 7.3))
      M.lampK.color.setScalar(1)
      M.glowK.uniforms.uOn.value = 1
      puffs?.update(t)
      for (const f of out.updates) f(t, state)
      out.departures.draw(t)
      updateHarbour(out, t)
      storyDefaults(state)
      city.alarm(city.alarmOverride ?? alarmAt(state))
    },
    // a sky.js LOOKS name (or alias: grey, clear, storm) that replaces every
    // scene's look; null goes back to the script's (sky.js SCENE_LOOK).
    // state.look also forces a look for one frame, but only if it is on the
    // state before city.update; film.js updates the city before the director,
    // so scenes pick their look through SCENE_LOOK, not state.look.
    setLook(name) {
      const n = lookName(name)
      if (name && !n) console.warn(`city.setLook: unknown look "${name}". Known: ${Object.keys(LOOKS).join(', ')}`)
      sky.override = n
    },
    get look() {
      return sky.lookName
    },
    looks: Object.keys(LOOKS),
    // the alarm cue (CLOCKWORK.md §5): u 0..1 dims the gas (lamp map, lantern
    // glass, halos, gas practicals), lights the red beacons and swells the
    // signal red. update() resets it and applies the story's own (the failed
    // save's ENOSPC); a director may call it again after update to add one.
    // alarmOverride (a number) replaces the story's, for the set lab.
    alarmOverride: null,
    alarm(u) {
      if (!(u > 0)) return
      U.uAlarm.value = Math.max(U.uAlarm.value, u)
      U.uLampI.value *= 1 - 0.55 * u
      M.lamp.color.multiplyScalar(1 - 0.5 * u)
      M.lampK.color.multiplyScalar(1 - 0.5 * u)
      M.glowH.uniforms.uOn.value *= 1 - 0.5 * u
      M.glowK.uniforms.uOn.value *= 1 - 0.5 * u
      for (const l of gasLights) l.intensity *= 1 - 0.5 * u
      U.uRed.value *= 1 + 1.2 * u
      for (const l of redLights) l.intensity *= 1 + u
      sky.key.intensity *= 1 - 0.3 * u
    },
    district(id) {
      const d = districts[id]
      if (!d) throw new Error(`city.district: unknown "${id}". Known: ${Object.keys(districts).join(', ')}`)
      return { center: d.center.clone(), size: [...d.size], y: d.y, name: d.name }
    },
    anchor: (name) => A.get(name),
    facing: (name) => A.facing(name),
    get anchors() {
      return A.names
    },
    lift(n) {
      const l = cliff.lifts.get(Number(n))
      if (!l) throw new Error(`city.lift: no lift ${n}. Lifts: ${[...cliff.lifts.keys()].join(', ')}`)
      return l
    },
    lifts: () => [...cliff.lifts.values()],
    sign(name) {
      const s = signs.get(name)
      if (!s) throw new Error(`city.sign: unknown "${name}". Known: ${[...signs.keys()].join(', ')}`)
      return s
    },
    house(key) {
      const h = houses.get(key)
      if (!h) throw new Error(`city.house: unknown "${key}". Known: ${[...houses.keys()].join(', ')}`)
      return h
    },
    turnstile(i) {
      const n = out.turnstiles.length
      return out.turnstiles[((i % n) + n) % n].clone()
    },
    ringBuffer: ring,
    bell(key) {
      const b = out.bells.get(key)
      if (!b) throw new Error(`city.bell: unknown "${key}". Known: ${[...out.bells.keys()].join(', ')}`)
      return b
    },
    crane: out.crane,
    tiles: out.tiles,
    orphanList: out.orphanList,
    focusShadow: (center, r = 40) => sky.focus(center, r),
    route: (a, b, cx, o) => cliffRoute(a, b, cx, o),
    groundY,
    clockTime,
    keyLight: sky.key,
    rimLight: sky.rim,
    // the two sign atlases: labelAtlas (B.atlas, 2048x4096, .used 0..1) and the
    // plate atlas pages (B.plate / B.sign): { pages, used, requests }
    labelAtlas: atlas,
    plates,
    sky,
    kernelLit,
    Y,
    Z,
  }
  return city
}

function mergeParts(list, keepColor = false) {
  const keep = keepColor ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv']
  return mergeGeometries(
    list.map((g) => {
      const x = g.index ? g.toNonIndexed() : g.clone()
      for (const k of Object.keys(x.attributes)) if (!keep.includes(k)) x.deleteAttribute(k)
      x.clearGroups()
      return x
    }),
    false,
  )
}

// Smoke and steam: one Points cloud, each puff a pure function of t.
function makePuffs(src) {
  const list = []
  for (const s of src) for (let i = 0; i < s.n; i++) list.push({ s, i })
  const N = list.length
  if (!N) return null
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(N * 3)
  const size = new Float32Array(N)
  const alpha = new Float32Array(N)
  const tint = new Float32Array(N * 3)
  const steam = new Float32Array(N)
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1))
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1))
  geo.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
  geo.setAttribute('steam', new THREE.BufferAttribute(steam, 1))
  list.forEach(({ s }, k) => {
    tint.set(s.col || [0.32, 0.33, 0.38], k * 3)
    steam[k] = s.kind === 'steam' ? 1 : 0
  })
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: TEX.puff() }, halfH: { value: 360 } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float size; attribute float alpha; attribute vec3 tint; attribute float steam;
      uniform float halfH; uniform float uSteam;
      varying float vA; varying vec3 vC;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = min(512.0, size * projectionMatrix[1][1] * halfH / -mvPosition.z);
        vA = alpha * mix(1.0, uSteam, steam);
        vC = tint;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform sampler2D map; varying float vA; varying vec3 vC;
      void main() {
        vec4 t = texture2D(map, gl_PointCoord);
        gl_FragColor = vec4(vC, t.a * vA);
        #include <fog_fragment>
      }`,
  })
  mat.uniforms.uSteam = U.uSteam
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.renderOrder = 5
  points.name = 'puffs'
  return {
    points,
    setScale(h) {
      mat.uniforms.halfH.value = h
    },
    update(t) {
      list.forEach(({ s, i }, k) => {
        const ph = (((t * s.rate + i / s.n + hash(s.seed || 1) * 0.37) % 1) + 1) % 1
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
