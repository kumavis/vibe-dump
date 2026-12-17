// MOTHERBOARD TOWN, the film city: the LIFE on the board (design/BOARD.md §5, §6).
//
// The living board IS the running system. Processes are inhabitants; I/O walks
// the traces; the full disk stalls growth around storage; freeing the space
// at house_down lets it all grow again. Districts (board/*.js) REGISTER life
// at build time; the city calls life.draw(t, sys, camera) once per render
// (scene.onBeforeRender, after the director has set the frame), and every
// instance is rewritten from (t, sys) alone.
//
// Determinism: no Math.random, Date or performance.now, and no accumulated
// state: growth clocks and heap levels are closed-form functions of t and the
// story marks (storyMarks). The camera only picks level of detail and culling,
// and it is itself a function of the frame's state.
//
// ---------------------------------------------------------------- the API
//   const life = makeLife({ root, M, marks })          (board/city.js does this)
//
//   STATE (pure functions)
//     life.sys(state)              -> sys (see filmSys) for this frame
//     life.storage(x, z, r, k=1)    add a storage-pull site (Gaussian, radius r)
//     life.pull(x, z, y)            0..1 how much the full disk weighs on a spot
//     life.stall(x, z, t, sys)      0..1 stalled now (pull x pressure, lifted by the free-wave): behaviour
//     life.stallV(x, z, t, sys)     0..1 the VISUAL stall (sqrt(pull) x pressure): bleach, droop, dark LEDs
//                                   (stall/stallV/growTime take an optional last arg p: a pull to use instead)
//     life.growTime(x, z, t, sys)   seconds of growth a spot has had (growClock)
//     life.freedAt(x, z, sys)       when the free-wave reaches a spot (8 m/s from the deleted house)
//     life.activity(owner, t, sys, seed)   0..1 a process's rhythm (gabbyd, bash, cron, sshd, init, eth0, kernel)
//     life.beat(t)                  0..1 the Y1 crystal's heartbeat envelope (66 bpm)
//
//   REGISTER (build time; each returns its record so a district can keep a handle)
//     life.herd({ cx, cz, ax, az, y, n, dir, seed })                 grazers on a stop-and-go loop
//     life.column({ pts, y, n, v, uq, jam, load, only })             porters in file along a trace
//     life.mites({ curve, sway, n, rate })                           fd 3 mites on gabbyd's bodge wire
//     life.strider({ cx, cz, ax, az, y, rate, ph, s })               a TO-3 kernel daemon on 8 m legs
//     life.nursery({ x, y, z, ry, period, ph, path, sync })          fork: a parent buds a child that walks to a door
//     life.site({ x, y, z, mods, level, builders, store, plot, mound, fw, fd })   an accreting tower (builders on scaffold)
//     life.stack(seed, n, opts)     -> mods for life.site (a fungal stack of modules)
//     life.blossom({ x, y, z, h, hue, owner, seed, s })              an LED blossom on a wire stalk
//     life.bed({ x0, x1, z0, z1, y, n, owner, hmin, hmax, hues })    a bed of blossoms
//     life.vine(pts3, { r, f0, rate, x, z, store })                  enamelled copper creeping to a growth front
//     life.grove({ x0, x1, z0, z1, y, n, seed, hmax, rmax })         a capacitor grove with saplings
//     life.vein({ pts, y, w, speed, spacing, kind })                 light packets along a trace (kind 0 warm, 1 cool)
//     life.heart(x, y, z)           the vein heartbeat's origin (the Y1 crystal)
//     life.drift({ x0, x1, z0, z1, y, n, walls })                     dust drifts where nothing can be written
//     life.onDraw(fn)               fn(t, sys, life) every frame: breathers, pulsing parts, a district's own pools
//     life.tender({ x0, x1, z0, z1, y, home: [x, z], period, owner, pullMin })   a gardener planting seedling LEDs
//                                   in a plot, home a carrier-tape reel and a parts tray (pullMin: its plot is storage)
//                                   (automatic on up to 3 beds of n >= 8 when no district registers one;
//                                    bed({ tender: true | false }) opts a bed in or out, life.autoTenders = false stops it)
//     GPU growth (life-grow.js, baked once, moved by the vertex shader; see the API below):
//       life.reef, staghorn, fan, tubes, puffs, fungus, anemone, barnacles, moss, hedge, caps, breather
//
//   AUTOMATIC (no registration): 0201 moss round every blossom, grove cap and site; kapton leaves on every
//   blossom (brown and droop under the stall); ENOSPC write packets on every vein that ends in the storage
//   field (vein({ write: false }) opts out): chips that queue at the full gate and bounce red, then drain
//   in on the wave; the free-wave as a broken glow on the upper tier and a flush along every vein and
//   over every grown colony.
//   GARDENS: where the director's cameras look (the yard's lanes and walls, the deleted house's ground,
//   the yard's north end with a tender, kernel reef beds by the clock tower, the tag's sweep, west and
//   east), placed round whatever the districts built (an occupancy field from their meshes at finish)
//   and off the cast's marks (KEEP). A garden steps aside wherever a district registered its own
//   growth within its reach; life.autoGardens = false (before finish) turns them off; life.gardens
//   lists the ones made; life.occMap(x0, x1, z0, z1) prints the occupancy (debug).
//
//   DRAW (per render)
//     life.draw(t, sys, camera)     rewrites every pool; LOD beyond 60 m, culls off-frame
//     life.pools                    the shared instanced pools by part (kit.js Pool), for districts' own parts
//     life.b                        the static Build (pcb kit) for growth that never moves (stalks, pads)
//     life.finish()                 merge the static growth (city.js calls it after the districts)
//     life.counts()                 { pool: instances } for perf probes
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Build, G, mat, hash, lin, polyLen, polyAt, Pool, GEO, compose, rodM, smooth, clamp01, frac, lerp, RED, BOARD } from './kit.js'
import { Z, groundY, LIFTS } from '../city/layout.js'
import { makeGrow } from './life-grow.js'

// ================================================================== the story, read as system state
// Marks from the film's timeline (src/timeline.js), once per city. Everything
// below is a function of t and these.
export function storyMarks(timeline) {
  const S = (id) => timeline?.scenes?.find((s) => s.id === id) || null
  const cold = S('cold_open')
  const failed = S('failed_save')
  const books = S('books')
  const jan = S('janitor')
  const hang = S('hangup')
  const down = S('house_down')
  const b = (sc, i) => sc?.beats?.[i] || null
  const order = (timeline?.scenes || []).map((s) => s.id)
  // pressure rises across the cold open and is full from the failed save on
  const pA = cold ? cold.t0 + 0.1 * (cold.t1 - cold.t0) : 0
  const pB = failed ? Math.min(failed.t0, cold ? cold.t0 + 0.95 * (cold.t1 - cold.t0) : failed.t0) : 110
  // gabbyd's fd 3 closes at hangup b9
  const fd3Close = b(hang, 9)?.t0 ?? 550
  // freed: house_down b0, the 0.42..0.51 share city.js flips the tiles on (mid 0.465)
  const d0 = b(down, 0)
  const freeA = d0 ? d0.t0 + 0.42 * (d0.t1 - d0.t0) : 584
  const freeB = d0 ? d0.t0 + 0.51 * (d0.t1 - d0.t0) : 586
  const freeAt = d0 ? d0.t0 + 0.465 * (d0.t1 - d0.t0) : 585
  // fork beats the script names (cold_open b6 logrotate forks gzip; books b0
  // "a fork"; janitor b6 Tracy; janitor b9 rm): a bud starts on each
  const forks = [b(cold, 6), b(books, 0), b(jan, 6), b(jan, 9)].filter(Boolean).map((x) => x.t0 + 1.0)
  return { pA, pB, fd3Close, freeA, freeB, freeAt, forks, crisis: failed?.t0 ?? 122, order, total: timeline?.total ?? 660 }
}

// ∫ pressure dt from -inf to x (pressure = smooth(pA, pB) then 1)
function pressureInt(m, x) {
  if (x <= m.pA) return 0
  const D = m.pB - m.pA
  if (x <= m.pB) {
    const U = (x - m.pA) / D
    return D * (U * U * U - (U * U * U * U) / 2)
  }
  return D * 0.5 + (x - m.pB)
}

// The per-frame system state. state: the Timeline's state; alarm: the city's
// alarm level this frame (U.uAlarm after the plan and the director); traffic:
// 0..1 lift traffic from the plan.
//   pressure  0..1  disk pressure (0 -> 1 across cold_open, 1 from failed_save)
//   freed     0..1  the space freed (house_down b0, 0.42..0.51)
//   freeAt    s     film time of the freeing (the free-wave starts here)
//   alarm     0..1  ENOSPC: blossoms snap shut red, walkers freeze
//   fd3       0/1   gabbyd's held-open fd 3 (closes at hangup b9)
//   activity  0..1  how busy the system is (scene base + lift traffic)
//   mound     0..28 modules in the deleted file's heap (grows while fd 3 is open, dismantled after freeAt)
//   scene, beat     ids for districts that stage a moment
export const SCENE_ACT = { cold_open: 0.8, failed_save: 0.6, books: 0.7, janitor: 0.6, not_its_name: 0.62, newsstand: 0.75, hangup: 0.65, house_down: 0.7, tag: 0.85 }
export function filmSys(state, m, { alarm = 0, traffic = 0 } = {}) {
  const t = state.t
  // guard: a non-number here would turn every LED, vein and blossom NaN (black after the post's scrub).
  // (city.js liftTraffic reads lift.bottom / lift.top, which are Vector3s: it needs .y; see the notes)
  // Until city.js reads l.bottom.y / l.top.y, stand in a lift-like rhythm (closed form in t) so the
  // LEDs still breathe with something rather than a constant.
  if (!Number.isFinite(traffic)) traffic = clamp01(0.5 + 0.3 * Math.sin(t * 0.71) * Math.sin(t * 0.23 + 1.1) + 0.15 * Math.sin(t * 1.9 + 0.4))
  if (!Number.isFinite(alarm)) alarm = 0
  const pressure = smooth(m.pA, m.pB, t)
  const freed = smooth(m.freeA, m.freeB, t)
  const fd3 = t < m.fd3Close ? 1 : 0
  const grown = Math.min(28, 6 + 22 * clamp01(Math.min(t, m.fd3Close) / m.fd3Close))
  const mound = grown * (1 - smooth(m.freeAt, m.freeAt + 6, t))
  const base = SCENE_ACT[state.scene?.id] ?? 0.7
  const activity = clamp01(base * 0.8 + 0.3 * traffic)
  return { t, pressure, freed, freeAt: m.freeAt, alarm, fd3, activity, mound, scene: state.scene?.id, beat: state.beatIndex ?? 0, marks: m }
}

const BPS = 1.1 // the Y1 crystal: 66 bpm
export function beatEnv(t) {
  const f = frac(t * BPS)
  return Math.exp(-f * 9) + (f > 0.2 ? 0.55 * Math.exp(-(f - 0.2) * 11) : 0)
}

// ================================================================== the life
const EYE_OK = lin(0.5, 3.2, 1.0)
const EYE_BUSY = lin(3.4, 1.9, 0.5)
const EYE_DIM = lin(0.35, 0.2, 0.06)
const EYE_ERR = RED.led
const LEGS6 = [0.7, 1.57, 2.44, -0.7, -1.57, -2.44]
const HUES = [lin(1, 0.62, 0.26), lin(0.35, 1, 0.45), lin(0.35, 0.78, 1), lin(1, 0.9, 0.72), lin(1, 0.72, 0.16)]
const PETAL_TINT = [lin(1, 0.72, 0.36), lin(1, 0.6, 0.3), lin(0.86, 0.86, 0.82)] // gold, copper, tin
const CAPCOL = [lin(0.012, 0.018, 0.06), lin(0.012, 0.012, 0.012), lin(0.008, 0.04, 0.04), lin(0.028, 0.014, 0.05), lin(0.02, 0.03, 0.012)]
const FAR = 60 // m: beyond this, creatures are a body and a shell
const MAX_VINES = 64
const BEAD = new THREE.SphereGeometry(1, 8, 5) // blossom root beads (low: there are ~500 of them)

export function makeLife({ root, M, marks }) {
  const group = new THREE.Group()
  group.name = 'board:life'
  root.add(group)
  const b = new Build()

  // ---------------------------------------------------------------- pools
  const halo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: haloTexture(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  halo.userData.glow = true
  const diamond = new THREE.CylinderGeometry(1, 1, 1, 4)
  // flex leaves: kapton (or green flex) with etched traces and gold fingers at the tip
  const flexI = M.flex.clone()
  flexI.color.set('#ffffff')
  flexI.transparent = false
  flexI.map = leafTexture()
  // spring-contact petals: a little rougher and less metallic than the pcb take's, so copper reads copper, not maroon
  const petalI = M.petal.clone()
  petalI.roughness = 0.42
  petalI.metalness = 0.85
  const mk = (name, geo, material, cap, o = {}) => {
    const p = new Pool(name, geo, material, cap, o)
    group.add(p.mesh)
    return p
  }
  const P = {
    legs: mk('legs', GEO.leg, M.leg, 0, { dyn: 4200 }),
    shell: mk('shell', GEO.hemi, M.shell, 0, { dyn: 520 }),
    brim: mk('brim', GEO.ccyl, M.gold, 0, { dyn: 1100 }),
    flange: mk('flange', diamond, M.nickelBrushed, 0, { dyn: 16 }),
    body: mk('body', GEO.crbox, M.epoxy, 0, { dyn: 1600 }),
    ceramic: mk('ceramic', GEO.crbox, M.ceramic, 0, { dyn: 500 }),
    can: mk('can', GEO.crbox, M.nickelBrushed, 0, { dyn: 300 }),
    paper: mk('paper', GEO.cbox, M.paperI, 0, { dyn: 500, color: true }),
    rod: mk('rod', GEO.cbox, M.tin, 0, { dyn: 1800 }),
    eye: mk('eye', GEO.sphere, M.eye, 0, { dyn: 1400, color: true, shadow: false }),
    led: mk('led', GEO.led, M.led, 900, { dyn: 120, color: true, shadow: false }),
    petal: mk('petal', GEO.petal, petalI, 4500, { color: true, shadow: false }),
    halo: mk('halo', GEO.halo, halo, 900, { color: true, shadow: false }),
    sleeve: mk('sleeve', GEO.ccyl, M.sleeveI, 400, { color: true }),
    capTop: mk('capTop', GEO.ccyl, M.alu, 400),
    dust: mk('dust', GEO.lowSphere, M.dust, 900, { shadow: false }),
    // flex leaves on the blossom stalks (green flex or amber kapton by instance colour)
    leaf: mk('leaf', GEO.leaf, flexI, 2400, { color: true, shadow: false }),
    // tenders' TO-5 heads
    to5: mk('to5', GEO.can, M.nickel, 0, { dyn: 40 }),
    // write packets' lit edges at the storage gates: they bounce red at the full disk (ENOSPC)
    pkt: mk('pkt', GEO.cbox, M.led, 0, { dyn: 400, color: true, shadow: false }),
    // the tenders' carrier-tape reels (flanges and hubs)
    reel: mk('reel', GEO.ccyl, M.sleeveI, 0, { dyn: 48, color: true }),
  }
  const C = new THREE.Matrix4()
  const L = new THREE.Matrix4()
  const col = new THREE.Color()
  const A3 = new THREE.Vector3()
  const B3 = new THREE.Vector3()

  // ---------------------------------------------------------------- the storage field and the clocks
  const STORE = []
  const g2 = (x, z, s) => Math.exp(-((x - s.x) ** 2 + (z - s.z) ** 2) / (s.r * s.r))
  let freeOrigin = { x: 0, z: 0 }
  function pull(x, z, y = 0) {
    let w = 0
    for (const s of STORE) if (y < s.yMax) w = Math.max(w, s.k * g2(x, z, s))
    return clamp01(w)
  }
  function freedAt(x, z, sys) {
    return sys.freeAt + Math.hypot(x - freeOrigin.x, z - freeOrigin.z) / 8
  }
  // (p: a pull to use instead of the field's, e.g. a tender's plot in the yard)
  function stall(x, z, t, sys, y = 0, p = null) {
    const w = (p ?? pull(x, z, y)) * sys.pressure
    if (w <= 0) return 0
    const ta = freedAt(x, z, sys)
    return w * (1 - smooth(ta, ta + 1.2, t))
  }
  // the VISUAL stall: sqrt(pull), so the blight reads across a region in a wide (the GPU growth uses the same)
  function stallV(x, z, t, sys, y = 0, pk = null) {
    const p = pk ?? pull(x, z, y)
    if (p <= 0) return 0
    const ta = freedAt(x, z, sys)
    return Math.sqrt(p) * sys.pressure * (1 - smooth(ta, ta + 1.2, t))
  }
  // growth time near storage runs at 3% while the pressure is up; the lost
  // time is repaid over 5 s once the free-wave arrives (the regrowth flush)
  function growTime(x, z, t, sys, y = 0, p = null) {
    const w = 0.97 * (p ?? pull(x, z, y))
    if (w <= 0) return t
    const ta = freedAt(x, z, sys)
    const lost = w * pressureInt(marks, Math.min(t, ta))
    if (t <= ta) return t - lost
    return t - lost * (1 - smooth(ta, ta + 5, t))
  }
  function activity(owner, t, sys, seed = 0) {
    const ph = hash(seed * 7.13 + 1) * 6.283
    switch (owner) {
      case 'gabbyd': {
        // a write every 1.6 s: healthy it holds open; full, each write flares and snaps shut (ENOSPC)
        const u = frac((t + hash(seed) * 1.6) / 1.6)
        const fail = sys.pressure * (1 - smooth(sys.freeAt, sys.freeAt + 4, t)) * sys.fd3
        const pulse = smooth(0, 0.12, u) * (1 - smooth(0.22, 0.45, u))
        return (1 - fail) * (0.8 + 0.2 * Math.sin(t * 2 + ph)) + fail * (0.25 + 0.75 * pulse)
      }
      case 'bash':
        return 0.7 + 0.3 * Math.sin(t * 0.9 + ph)
      case 'cron': {
        const u = frac((t + hash(seed) * 6) / 6)
        return 0.15 + 0.85 * smooth(0, 0.05, u) * (1 - smooth(0.25, 0.4, u))
      }
      case 'sshd':
        return 0.3 + 0.12 * Math.sin(t * 0.4 + ph)
      case 'init':
        return 0.65 + 0.1 * Math.sin(t * 0.25 + ph)
      case 'eth0':
        return 0.3 + 0.7 * (hash(Math.floor(t * 9 + seed * 3) * 1.7 + seed) > 0.55 ? 1 : 0.25)
      case 'kernel':
        return 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph)) * (0.5 + 0.5 * Math.sin(t * 0.37 + ph * 2))
      default:
        return (0.55 + 0.45 * Math.sin(t * 0.6 + ph)) * (0.6 + 0.4 * sys.activity)
    }
  }

  // growTime at film time t with the film's own freeAt (for build-time marks)
  function growTimeStatic(x, z, t, y = 0, p = null) {
    return growTime(x, z, t, { freeAt: marks.freeAt }, y, p)
  }
  const grow = makeGrow({ M, marks, group })

  // ---------------------------------------------------------------- the free-wave on the board: a soft light ring out of the freed house
  // (8 m/s from freeAt, the same front the growth clocks repay at), on the motherboard's upper tier only
  const ringU = { uT: { value: 0 }, uO: { value: new THREE.Vector2() }, uAt: { value: marks.freeAt }, uZMax: { value: Z.step }, uXW: { value: BOARD.XW - 0.5 } }
  function buildRing() {
    ringU.uO.value.set(freeOrigin.x, freeOrigin.z)
    const y = groundY(freeOrigin.x, freeOrigin.z)
    const g = new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2).translate(freeOrigin.x, y + 0.06, freeOrigin.z)
    const m = new THREE.ShaderMaterial({
      uniforms: ringU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float uT, uAt, uZMax, uXW; uniform vec2 uO; varying vec3 vW;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        void main(){
          float age = uT - uAt;
          if (age < 0.0 || age > 18.0 || vW.z > uZMax || abs(vW.x) > uXW) discard;
          float d = distance(vW.xz, uO);
          float r = age * 8.0;
          // a broken, soft front: its reach wavers with a noise field, and it lights the board in patches
          float wob = (vn(vW.xz * 0.12) - 0.5) * 7.0;
          float q = (d - r + wob) / 4.5;
          float front = exp(-q * q) * (1.0 - smoothstep(7.0, 18.0, age));
          float patchy = smoothstep(0.3, 0.8, vn(vW.xz * 0.8 + 3.1)) * (0.5 + 0.5 * vn(vW.xz * 2.3));
          // a faint after-glow inside the front (the colonies greening again)
          float inside = (1.0 - smoothstep(r - 16.0, r + wob, d)) * (1.0 - smoothstep(3.0, 14.0, age));
          gl_FragColor = vec4(vec3(0.3, 0.8, 0.48) * (front * 0.3 + inside * 0.03) * patchy, 1.0);
        }`,
    })
    const ring = new THREE.Mesh(g, m)
    ring.name = 'board:free-wave'
    ring.renderOrder = 3
    ring.frustumCulled = false
    group.add(ring)
  }

  // ---------------------------------------------------------------- the camera: cull and level of detail
  const cam = { p: new THREE.Vector3(), fr: new THREE.Frustum(), on: false }
  const _sph = new THREE.Sphere()
  const _pm = new THREE.Matrix4()
  // 0 off-frame, 1 near, 2 far
  function vis(x, y, z, r = 2) {
    if (!cam.on) return 1
    _sph.center.set(x, y, z)
    _sph.radius = r
    if (!cam.fr.intersectsSphere(_sph)) return 0
    return cam.p.distanceToSquared(_sph.center) > FAR * FAR ? 2 : 1
  }

  // ---------------------------------------------------------------- creatures (drawn into the push region)
  function legs(Cm, angles, hipR, hipY, sc, phase, amp, fold = 0, scz = sc) {
    for (let k = 0; k < angles.length; k++) {
      const a = angles[k]
      const ph = phase + (k % 2) * Math.PI
      const sw = amp * 0.32 * Math.sin(ph)
      const lift = amp * 0.3 * Math.max(0, Math.cos(ph)) + fold * 1.1
      compose(L, Math.cos(a) * hipR, hipY, -Math.sin(a) * hipR, a + sw * Math.sign(Math.sin(a) || 1), 0, lift, sc, sc, scz)
      P.legs.push(L, Cm)
    }
  }
  // a grazer / builder / bud: a nickel TO-can dome on a gold brim, an epoxy
  // belly, six bent-wire legs in a tripod gait, two lead antennae, one eye.
  // Faces local +x. far: body and dome only.
  function grazer(x, y, z, ry, { s = 1, phase = 0, amp = 0, graze = 0, fold = 0, eye = EYE_OK, arm = null, heave = 0, far = false } = {}) {
    const bob = amp * 0.03 * Math.abs(Math.sin(phase))
    const pitch = -0.28 * graze + amp * 0.03 * Math.sin(phase * 2)
    compose(C, x, y + (bob - fold * 0.3) * s, z, ry, 0, pitch, s, s, s)
    compose(L, 0, 0.46, 0, 0, 0, 0, 0.92, 0.22, 0.78)
    P.body.push(L, C)
    compose(L, 0, 0.61, 0, 0, 0, 0, 0.53 * (1 + heave * 0.08), 0.42 * (1 + heave * 0.12), 0.53 * (1 + heave * 0.08))
    P.shell.push(L, C)
    if (far) return C
    compose(L, 0.5, 0.4 - 0.08 * graze, 0, 0, 0, -0.45 - 0.5 * graze, 0.32, 0.12, 0.2)
    P.body.push(L, C)
    compose(L, 0, 0.585, 0, 0, 0, 0, 0.6, 0.06, 0.6)
    P.brim.push(L, C)
    compose(L, 0, 1.02 + heave * 0.05, 0, 0, 0, 0, 0.09, 0.05, 0.09)
    P.brim.push(L, C)
    for (const sz of [-0.13, 0.13]) {
      compose(L, -0.34, 0.86, sz, 0, sz * 1.5, 0.85, 0.03, 0.62, 0.03)
      P.rod.push(L, C)
    }
    compose(L, 0.54, 0.6, 0, 0, 0, 0, 0.075)
    P.eye.push(L, C, eye)
    legs(C, LEGS6, 0.33, 0.44, 0.92, phase, amp, fold)
    if (arm) {
      // the builder's soldering arm: shoulder on the can, two links, a hot tip
      const { yaw, lift, bend, hot } = arm
      const S = A3.set(0.1, 0.95, 0)
      const ex = Math.cos(lift) * 0.85
      const ey = Math.sin(lift) * 0.85
      const tx = ex + Math.cos(lift + bend) * 0.75
      const ty = ey + Math.sin(lift + bend) * 0.75
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const E = new THREE.Vector3(S.x + ex * cy, S.y + ey, S.z - ex * sy)
      const T = new THREE.Vector3(S.x + tx * cy, S.y + ty, S.z - tx * sy)
      P.rod.push(rodM(L, S, E, 0.07), C)
      P.rod.push(rodM(L, E, T, 0.05), C)
      compose(L, E.x, E.y, E.z, 0, 0, 0, 0.09)
      P.brim.push(L, C)
      compose(L, T.x, T.y, T.z, 0, 0, 0, 0.06 + 0.06 * hot)
      P.eye.push(L, C, col.setRGB(0.6 + 5 * hot, 0.25 + 2.6 * hot, 0.05 + 0.9 * hot))
    }
    return C
  }
  // a porter: a DIP package on its own eight gull-wing legs, its load on its back
  function porter(x, y, z, ry, { s = 1, phase = 0, amp = 1, load = null, eye = EYE_BUSY, pitch = 0, far = false } = {}) {
    compose(C, x, y + amp * 0.025 * Math.abs(Math.sin(phase * 2)) * s, z, ry, 0, pitch, s, s, s)
    compose(L, 0, 0.52, 0, 0, 0, 0, 1.9, 0.46, 0.92)
    P.body.push(L, C)
    if (!far) {
      for (const sz of [-0.22, 0.22]) {
        compose(L, 0.95, 0.58, sz, 0, 0, 0, 0.06)
        P.eye.push(L, C, eye)
      }
      for (let k = 0; k < 8; k++) {
        const side = k < 4 ? 1 : -1
        const i = k % 4
        const ph = phase + (i % 2 === (side > 0 ? 0 : 1) ? 0 : Math.PI)
        compose(L, -0.66 + i * 0.44, 0.42, -side * 0.42, side * (Math.PI / 2) + amp * 0.28 * Math.sin(ph), 0, amp * 0.28 * Math.max(0, Math.cos(ph)), 0.95, 0.95, 0.95)
        P.legs.push(L, C)
      }
    }
    if (load) {
      const k = load.kind
      if (k === 'page' || k === 'ticket') {
        compose(L, 0, 0.93, 0, load.ry || 0, 0, 0, 1.25, 0.06, 0.78)
        P.paper.push(L, C, k === 'ticket' ? RED.slip : col.setRGB(0.95, 0.92, 0.85))
        if (k === 'page' && !far) {
          compose(L, 0.05, 1.0, 0.02, (load.ry || 0) + 0.18, 0, 0, 1.15, 0.06, 0.7)
          P.paper.push(L, C, col.setRGB(0.9, 0.87, 0.8))
        }
      } else if (k === 'chip') {
        compose(L, 0, 0.96, 0, load.ry || 0, 0, 0, 1.15, 0.4, 0.85)
        P.body.push(L, C)
        if (!far) {
          compose(L, 0, 0.79, 0, load.ry || 0, 0, 0, 1.35, 0.06, 1.0)
          P.rod.push(L, C)
        }
      } else if (k === 'seed') {
        // a tender's seedling LED, unlit
        compose(L, 0, 0.78, 0, 0, 0, 0, 0.18, 0.2, 0.18)
        P.led.push(L, C, col.setRGB(0.06, 0.06, 0.065))
      }
    }
    return C
  }
  // a strider: a TO-3 kernel daemon, a diamond flange on 8 m legs, its leads hanging like a proboscis
  function strider(x, y, z, ry, phase, amp, s = 1, far = false) {
    compose(C, x, y + 0.25 * amp * Math.abs(Math.sin(phase)) * s, z, ry, 0.03 * Math.sin(phase), 0, s, s, s)
    compose(L, 0, 8.2, 0, Math.PI / 4, 0, 0, 2.7, 0.3, 1.8)
    P.flange.push(L, C)
    compose(L, 0, 8.35, 0, 0, 0, 0, 1.65, 1.35, 1.65)
    P.shell.push(L, C)
    compose(L, 0, 7.85, 0, 0, 0, 0, 1.3, 0.45, 1.3)
    P.body.push(L, C)
    for (let k = 0; k < 3; k++) {
      compose(L, 1.25, 7.9, (k - 1) * 0.45, 0, 0, 0, 0.13)
      P.eye.push(L, C, EYE_OK)
    }
    for (const sz of [-0.35, 0.35]) {
      A3.set(0.6, 7.7, sz)
      B3.set(1.4 + 0.3 * Math.sin(phase * 0.5), 3.6 + 0.4 * Math.sin(phase * 0.5 + 1), sz * 1.3)
      P.rod.push(rodM(L, A3, B3, 0.09), C)
    }
    // legs even when far: they are what reads in the wide
    legs(C, LEGS6, 1.5, 7.9, 17.4, phase, amp * 0.9, 0, far ? 3 : 5)
  }

  // ---------------------------------------------------------------- registries
  const HERDS = []
  const COLUMNS = []
  const MITES = []
  const STRIDERS = []
  const NURSERIES = []
  const SITES = []
  const BLOSSOMS = []
  const GROVES = []
  const DRIFTS = []
  const DRAWS = []
  const VINES = []
  const vineGeos = []
  const VEINS = []
  const BEDS = []
  let heart = null

  function stopgo(x) {
    const f = frac(x)
    const k = smooth(0.5, 1, f)
    const m = f > 0.5 ? 6 * ((f - 0.5) / 0.5) * (1 - (f - 0.5) / 0.5) : 0
    return [Math.floor(x) + k, m]
  }
  function drawHerds(t, sys) {
    for (const H of HERDS) {
      const v0 = vis(H.cx, H.y + 1, H.cz, Math.max(H.ax, H.az) + 3)
      if (!v0) continue
      const R = (H.ax + H.az) / 2
      for (const g of H.members) {
        const [sg, moving0] = stopgo(t * g.rate + g.ph)
        const th = g.th0 + H.dir * sg * (1.3 / R)
        const ax = H.ax + g.off
        const az = H.az + g.off * (H.az / H.ax)
        const x = H.cx + ax * Math.cos(th)
        const z = H.cz + az * Math.sin(th)
        const st = stall(x, z, t, sys, H.y)
        // in a stalled pasture they stand idle and do not graze
        const moving = moving0 * (1 - st)
        const dx = -ax * Math.sin(th) * H.dir
        const dz = az * Math.cos(th) * H.dir
        const ry = Math.atan2(-dz, dx) + (1 - moving) * 0.5 * Math.sin(t * 0.4 + g.ph * 3)
        const nib = (1 - moving0) * (1 - st) * (0.75 + 0.25 * Math.sin(t * 7 + g.ph * 5))
        const eye = sys.alarm > 0.3 ? EYE_ERR : st > 0.5 ? EYE_DIM : moving > 0.2 ? EYE_BUSY : EYE_OK
        const fz = 1 - sys.alarm
        grazer(x, H.y, z, ry, { s: g.s, phase: ((sg * 1.3) / 0.5) * Math.PI, amp: moving * fz, graze: nib * fz, eye, far: v0 === 2 })
      }
    }
  }
  function drawColumns(t, sys) {
    for (const Cn of COLUMNS) {
      if (Cn.only && !Cn.only(t, sys, life)) continue
      if (!vis(Cn.cx, Cn.y + 1, Cn.cz, Cn.rad)) continue
      const j = Cn.jam ? clamp01(Cn.jam(t, sys, life)) : 0
      const kq = 1 - 0.86 * j
      const Tf = Cn.uq
      const T = Tf + (1 - Cn.uq) / kq
      const period = (T * Cn.len) / Cn.v
      for (let i = 0; i < Cn.n; i++) {
        const tt = frac(t / period + i / Cn.n + hash(i * 1.37) * 0.012) * T
        const inQ = tt > Tf
        const u = inQ ? Tf + (tt - Tf) * kq : tt
        const [x, z, a] = polyAt(Cn.pts, Math.min(u, 0.9999))
        const scl = smooth(0, 0.015, u) * (1 - smooth(0.985, 1, u))
        if (scl < 0.02) continue
        const v = vis(x, Cn.y + 0.6, z, 1.5)
        if (!v) continue
        const st = stall(x, z, t, sys, Cn.y)
        porter(x, Cn.y, z, -a, {
          s: (Cn.s ?? 0.95) * scl,
          phase: ((u * Cn.len) / 0.55) * Math.PI,
          amp: (inQ ? kq : 1) * (1 - sys.alarm * 0.9),
          load: Cn.load ? Cn.load(i, j) : null,
          eye: sys.alarm > 0.3 ? EYE_ERR : st > 0.5 && inQ ? EYE_DIM : EYE_BUSY,
          far: v === 2,
        })
      }
    }
  }
  const _tan = new THREE.Vector3()
  function drawMites(t, sys) {
    if (sys.fd3 < 0.5) return
    for (const W of MITES) {
      const curve = W.curve()
      if (!curve) continue
      for (let i = 0; i < W.n; i++) {
        const u = frac(t * W.rate + i / W.n)
        if (u < 0.02 || u > 0.985) continue
        const p = curve.getPointAt(u, A3)
        W.sway?.(p, u, t)
        const v = vis(p.x, p.y, p.z, 1)
        if (!v) continue
        curve.getTangentAt(u, _tan)
        const ry = Math.atan2(-_tan.z, _tan.x)
        const pitch = Math.atan2(_tan.y, Math.hypot(_tan.x, _tan.z))
        porter(p.x, p.y + 0.16, p.z, ry, { s: 0.42, phase: u * 160, amp: 1 - sys.alarm, pitch, load: { kind: 'page' }, eye: EYE_BUSY, far: v === 2 })
      }
    }
  }
  function drawStriders(t, sys) {
    for (const S of STRIDERS) {
      const th = S.ph + t * S.rate
      const x = S.cx + S.ax * Math.cos(th)
      const z = S.cz + S.az * Math.sin(th)
      const v = vis(x, S.y + 5, z, 12)
      if (!v) continue
      const dx = -S.ax * Math.sin(th) * Math.sign(S.rate)
      const dz = S.az * Math.cos(th) * Math.sign(S.rate)
      const dist = (Math.abs(th) * (S.ax + S.az)) / 2
      strider(x, S.y, z, Math.atan2(-dz, dx), (dist / 3.2) * Math.PI, 1 - sys.alarm, S.s, v === 2)
    }
  }
  function drawNurseries(t, sys) {
    for (const N of NURSERIES) {
      const v = vis(N.x, N.y + 1, N.z, N.rad)
      if (!v) continue
      // a sync mark (a fork the script names) restarts the cycle
      let p = frac(t / N.period + N.ph)
      for (const ts of N.sync || []) if (t >= ts && t < ts + N.period) p = (t - ts) / N.period
      const bud = smooth(0.02, 0.42, p)
      const heave = Math.sin(p * Math.PI * 9) * (p < 0.48 ? 1 : 0) * 0.5
      const far = v === 2
      const Cp = grazer(N.x, N.y, N.z, N.ry, { s: 1.15, heave, eye: p < 0.5 ? col.setRGB(1.2 + 2 * bud, 2.6 + 0.6 * bud, 0.8) : EYE_OK, far }).clone()
      const side = 0.78 + 0.35 * smooth(0.42, 0.56, p)
      if (p < 0.56) {
        const bs = 0.18 + 0.47 * bud
        A3.set(-0.05, 0.62 * 1.15 - 0.3 * bs, -side * 1.15)
        const W = A3.clone().applyMatrix4(Cp)
        grazer(W.x, W.y - (0.62 * 1.15 - 0.3 * bs) + 0.02 * (1 - bud), W.z, N.ry - 0.4, { s: bs, fold: 1 - smooth(0.3, 0.5, p), eye: col.setRGB(0.5, 2.4 * bud, 0.8 * bud), far })
        if (p > 0.3 && !far) {
          // the solder bridge between them, stretching thin, then snapping
          const k = smooth(0.3, 0.55, p)
          A3.set(0, 0.7, -0.45).applyMatrix4(Cp)
          B3.set(-0.05, 0.62, -side * 1.15 + 0.3 * bs).applyMatrix4(Cp)
          P.rod.push(rodM(L, A3, B3, 0.11 * (1 - k) + 0.02))
        }
      } else {
        // the child walks to its door, growing, and goes in: exec
        const w = smooth(0.56, 0.97, p)
        const [x, z, a] = polyAt(N.path, Math.min(0.999, w))
        const s = (0.65 + 0.25 * w) * (1 - smooth(0.95, 1, p))
        if (s > 0.05) grazer(x, N.y, z, -a, { s, phase: w * N.len * 6, amp: 1 - sys.alarm, eye: EYE_OK, far })
      }
    }
  }

  // ---------------------------------------------------------------- accreting sites
  function stackMods(seed, n, { w0 = 3, w1 = 5.5, h0 = 1.0, h1 = 1.9, jitter = 0.9, turn = 0.25, kinds = ['body', 'body', 'ceramic', 'can'], taper = 0.02, shelf = 0.35 } = {}) {
    const mods = []
    let y = 0
    for (let k = 0; k < n; k++) {
      const r = (q) => hash(seed * 13.7 + k * 3.31 + q * 0.917)
      const tk = 1 - taper * k
      const w = lerp(w0, w1, r(1)) * tk
      const d = lerp(w0, w1, r(2)) * tk
      const h = lerp(h0, h1, r(3))
      const x = (r(4) - 0.5) * jitter
      const z = (r(5) - 0.5) * jitter
      const ry = r(6) < 0.5 ? (r(7) - 0.5) * turn * 2 : Math.PI / 2 + (r(7) - 0.5) * turn
      mods.push({ x, y: y + h / 2, z, w, h, d, ry, kind: kinds[Math.floor(r(8) * kinds.length)], frame: true })
      if (r(9) < shelf && k > 1) {
        // an outgrowth jutting off the side, like shelf fungus
        const a = r(10) * Math.PI * 2
        const sw = w * (0.35 + 0.25 * r(11))
        mods.push({ x: x + Math.cos(a) * (w * 0.55), y: y + h * 0.3, z: z + Math.sin(a) * (d * 0.55), w: sw, h: h * 0.45, d: sw * 0.8, ry: a, kind: r(12) < 0.5 ? 'ceramic' : 'body', frame: false })
      }
      y += h * 0.96
    }
    return mods
  }
  const topOf = (mods, k) => {
    let y = 0
    for (let i = 0; i < Math.min(k, mods.length); i++) y = Math.max(y, mods[i].y + mods[i].h / 2)
    return y
  }
  function scaffold(s, top) {
    const fw = s.fw / 2 + 0.5
    const fd = (s.fd || s.fw) / 2 + 0.5
    const ya = Math.max(0, top - 3.2)
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      A3.set(s.x + sx * fw, s.y + ya, s.z + sz * fd)
      B3.set(s.x + sx * fw, s.y + top + 2.2, s.z + sz * fd)
      P.rod.push(rodM(L, A3, B3, 0.12))
    }
    for (const yy of [top - 0.9, top + 1.15]) {
      if (yy < 0) continue
      for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
        A3.set(s.x + ax * fw, s.y + yy, s.z + az * fd)
        B3.set(s.x + bx * fw, s.y + yy, s.z + bz * fd)
        P.rod.push(rodM(L, A3, B3, 0.09))
      }
    }
    compose(L, s.x, s.y + top - 0.85, s.z + fd, 0, 0, 0, fw * 2, 0.12, 1.0)
    P.ceramic.push(L)
  }
  function drawSites(t, sys) {
    for (const s of SITES) {
      const v = vis(s.x, s.y + s.hMax / 2, s.z, s.rad)
      if (!v) continue
      const lv = Math.max(0, Math.min(s.mods.length, s.level(t, sys, life)))
      const k = Math.floor(lv)
      const f = lv - k
      const st = s.store ? stall(s.x, s.z, t, sys, s.y) : 0
      for (let i = 0; i <= Math.min(k, s.mods.length - 1); i++) {
        const m = s.mods[i]
        let dy = 0
        let sc = 1
        if (i === k) {
          if (f < 0.12) continue
          dy = (1 - smooth(0.12, 0.86, f)) * 2.6
          sc = 0.7 + 0.3 * smooth(0.12, 0.5, f)
        }
        compose(L, s.x + m.x, s.y + m.y + dy, s.z + m.z, m.ry, 0, 0, m.w * sc, m.h * sc, m.d * sc)
        if (m.kind === 'paper') P.paper.push(L, null, col.setRGB(0.95 - 0.1 * hash(i), 0.92 - 0.1 * hash(i), 0.85 - 0.08 * hash(i)))
        else (P[m.kind] || P.body).push(L)
        if (m.frame && sc > 0.99 && v === 1) {
          compose(L, s.x + m.x, s.y + m.y - m.h / 2 + 0.06, s.z + m.z, m.ry, 0, 0, m.w + 0.5, 0.12, m.d * 0.82)
          P.rod.push(L)
        }
      }
      const top = topOf(s.mods, k)
      if (s.mound) {
        // the deleted file's heap: a red LED on top while it grows (deleted, still written)
        if (k > 0) {
          compose(L, s.x + s.mods[k - 1].x, s.y + top + 0.05, s.z + s.mods[k - 1].z, 0, 0, 0, 0.32)
          P.led.push(L, null, col.copy(RED.led).multiplyScalar(0.7 + 0.3 * Math.sin(t * 2.2)))
        }
        continue
      }
      if (lv >= s.mods.length - 0.01 || !s.builders) continue
      scaffold(s, top)
      const asleep = st > 0.5
      for (let c = 0; c < s.builders; c++) {
        const a = (c / s.builders) * Math.PI * 2 + 0.6 + (asleep ? 0 : 0.25 * Math.sin(t * 0.5 + c))
        const tm = s.mods[Math.max(0, k - 1)]
        const rr = 0.3 * Math.min(tm.w, tm.d)
        const x = s.x + tm.x + Math.cos(a) * rr
        const z = s.z + tm.z + Math.sin(a) * rr
        const ry = Math.atan2(-(s.z + tm.z - z), s.x + tm.x - x)
        const work = asleep ? 0 : 1 - sys.alarm
        const sw = Math.sin(t * 2.3 + c * 1.9)
        const hot = asleep ? 0 : f > 0.86 ? Math.exp(-(f - 0.86) * 18) * (0.6 + 0.4 * Math.sin(t * 40 + c)) : 0.04
        grazer(x, s.y + top, z, ry, {
          fold: asleep ? 1 : 0,
          eye: sys.alarm > 0.3 ? EYE_ERR : asleep ? EYE_DIM : EYE_BUSY,
          arm: { yaw: 0.25 * sw * work, lift: asleep ? -0.9 : 0.35 + 0.3 * smooth(0.5, 0.86, f) * work + 0.08 * sw, bend: asleep ? -1.9 : -1.1 - 0.35 * sw * work, hot },
          far: v === 2,
        })
      }
    }
  }

  // ---------------------------------------------------------------- blossoms
  const PET = 5
  function drawBlossoms(t, sys) {
    for (const Bl of BLOSSOMS) {
      const v = vis(Bl.x, Bl.y, Bl.z, Bl.s)
      if (!v) continue
      const st = stallV(Bl.x, Bl.z, t, sys, Bl.y0, Bl.pull)
      const act = activity(Bl.owner, t, sys, Bl.seed)
      const breath = 0.5 + 0.5 * Math.sin(t * Bl.w + Bl.ph)
      let open = clamp01((1 - st) * (0.25 + 0.5 * act + 0.25 * breath))
      open *= 1 - sys.alarm
      // a freshly freed district bursts open, then settles
      const ta = freedAt(Bl.x, Bl.z, sys)
      if (Bl.pull > 0.05 && t > ta) open = clamp01(open + 0.6 * Bl.pull * Math.exp(-(t - ta) * 0.5))
      const s = Bl.s
      compose(L, Bl.x, Bl.y, Bl.z, 0, 0, 0, 0.26 * s, 0.3 * s, 0.26 * s)
      if (sys.alarm > 0.05) col.setRGB(0.04 + 3.2 * sys.alarm * (0.6 + 0.4 * Math.sin(t * 18 + Bl.ph)), 0.03, 0.04)
      else {
        // a shut LED is grey glass, never a dim colour (a dim amber would read as red)
        const lit = smooth(0.05, 0.6, open)
        const k = (0.04 + 2.5 * Math.pow(open, 1.6)) * lit
        col.copy(Bl.hue).multiplyScalar(k)
        col.r += 0.045 * (1 - lit)
        col.g += 0.045 * (1 - lit)
        col.b += 0.047 * (1 - lit)
      }
      P.led.put(Bl.iLed, L, null, col)
      // its light on the board: an additive pool, not a point light
      if (v === 1) {
        compose(L, Bl.x, Bl.y0 + 0.04, Bl.z, 0, 0, 0, 1.6 * s * (0.4 + open), 1, 1.6 * s * (0.4 + open))
        P.halo.put(Bl.iHalo, L, null, col.multiplyScalar(0.05))
        // petals: upright and wrapped when shut, spread when open
        const ang = lerp(1.45, 0.22, open)
        for (let q = 0; q < PET; q++) {
          const a = (q / PET) * Math.PI * 2 + Bl.ph
          compose(L, Bl.x + Math.cos(a) * 0.22 * s, Bl.y + 0.05, Bl.z - Math.sin(a) * 0.22 * s, a + Math.PI / 2, Math.PI / 2 - ang, 0, 0.85 * s, 0.85 * s, 0.85 * s)
          // stalled petals bleach toward tin and grey
          P.petal.put(Bl.iPet + q, L, null, col.copy(Bl.tint).lerp(lin(0.32, 0.32, 0.31), st * 0.8))
        }
        // flex leaves on the stalk: up and out when healthy; under the stall they brown and droop
        drawLeaves(Bl, t, st)
      }
    }
  }

  const LEAF_BROWN = lin(0.2, 0.11, 0.04)
  function drawLeaves(Bl, t, st) {
    if (Bl.iLeaf == null) return
    for (let k = 0; k < Bl.leaves.length; k++) {
      const f = Bl.leaves[k]
      const flut = 0.06 * Math.sin(t * 1.7 + f.ph) * (1 - st)
      const th = lerp(f.th, 2.05, st * 0.9) + flut - 0.5 * sys0.alarm
      compose(L, f.x, f.y - 0.12 * st, f.z, f.ry, th, 0, f.s, f.s * (1 - 0.15 * st), f.s)
      P.leaf.put(Bl.iLeaf + k, L, null, col.copy(f.c).lerp(LEAF_BROWN, st * 0.85))
    }
  }
  let sys0 = { alarm: 0 }

  // ---------------------------------------------------------------- tenders: gardeners planting seedling LEDs (design/BOARD.md §5.2 7)
  // A TO-5 head on a QFN body, spider-kneed gull-wing legs. A tender's cycle is
  // constant (continuity): fetch a seedling at home, walk to the next bare pad,
  // kneel and plant it, walk home. The seedling grows on the growth clock, so in
  // the storage field it stays a dark stub until the free-wave, then flushes open.
  const TENDERS = []
  const LEGS8 = [0.5, 1.15, 2.0, 2.65, -0.5, -1.15, -2.0, -2.65]
  function tenderBody(x, y, z, ry, { phase = 0, amp = 0, kneel = 0, carry = false, seed = null, eye = EYE_OK, far = false }) {
    compose(C, x, y - kneel * 0.32, z, ry, 0, -kneel * 0.22, 1, 1, 1)
    compose(L, 0, 0.9, 0, 0, 0, 0, 1.0, 0.2, 1.0)
    P.body.push(L, C)
    compose(L, 0.22, 0.99, 0, 0, 0, 0, 0.34, 0.4, 0.34)
    P.to5.push(L, C)
    if (far) return C
    // the QFN's tin pads round its rim
    for (const [px, pz, sx, sz] of [[0.5, 0, 0.06, 0.82], [-0.5, 0, 0.06, 0.82], [0, 0.5, 0.82, 0.06], [0, -0.5, 0.82, 0.06]]) {
      compose(L, px, 0.83, pz, 0, 0, 0, sx, 0.04, sz)
      P.rod.push(L, C)
    }
    compose(L, 0.5, 1.2, 0, 0, 0, 0, 0.06)
    P.eye.push(L, C, eye)
    for (let k = 0; k < LEGS8.length; k++) {
      const a = LEGS8[k]
      const ph = phase + (k % 2) * Math.PI
      const sw = amp * 0.3 * Math.sin(ph)
      const lift = amp * 0.28 * Math.max(0, Math.cos(ph)) - kneel * 0.5
      compose(L, Math.cos(a) * 0.42, 0.88, -Math.sin(a) * 0.42, a + sw * Math.sign(Math.sin(a) || 1), 0, lift + 0.15, 0.95, 1.85, 0.8)
      P.legs.push(L, C)
    }
    if (carry) {
      // the seedling, held up between the forelegs: a 3 mm LED on bent leads, glowing faintly in its colour
      compose(L, 0.72, 1.0, 0, 0, 0, 0, 0.2, 0.25, 0.2)
      P.led.push(L, C, seed ? col.copy(seed).multiplyScalar(1.6) : col.setRGB(0.06, 0.06, 0.065))
      compose(L, 0.72, 0.8, 0, 0, 0, 0, 0.03, 0.4, 0.03)
      P.rod.push(L, C)
    }
    return C
  }
  const col2 = new THREE.Color()
  const REEL = lin(0.03, 0.06, 0.16)
  function drawDepot(T, t) {
    const c = Math.cos(T.hry)
    const s = Math.sin(T.hry)
    const W = (lx, lz) => [T.hx + lx * c + lz * s, T.hz - lx * s + lz * c]
    // the reel: two flanges and a hub, standing on edge (its axis along local z)
    const [rx, rz] = W(-0.35, 0)
    for (const lz of [-0.2, 0.2]) {
      const [fx, fz] = W(-0.35, lz)
      compose(L, fx, T.y + 1.0, fz, T.hry, Math.PI / 2, 0, 0.95, 0.04, 0.95)
      P.reel.push(L, null, REEL)
    }
    compose(L, rx, T.y + 1.0, rz, T.hry, Math.PI / 2, 0, 0.42, 0.38, 0.42)
    P.reel.push(L, null, col.setRGB(0.5, 0.5, 0.48))
    // the wound tape and the stand
    compose(L, rx, T.y + 1.0, rz, T.hry, Math.PI / 2, 0, 0.78, 0.34, 0.78)
    P.reel.push(L, null, col.setRGB(0.012, 0.012, 0.014))
    compose(L, rx, T.y + 0.02, rz, T.hry, 0, 0, 0.7, 0.04, 0.5)
    P.body.push(L)
    A3.set(rx, T.y + 0.05, rz)
    B3.set(rx, T.y + 0.6, rz)
    P.rod.push(rodM(L, A3, B3, 0.08))
    // the tape running off the reel's foot into the tray
    const [ax, az] = W(0.25, 0)
    const [bx, bz] = W(0.95, 0)
    A3.set(ax, T.y + 0.25, az)
    B3.set(bx, T.y + 0.27, bz)
    P.rod.push(rodM(L, A3, B3, 0.05))
    // the tray, its pockets each holding a dark seedling
    const [tx, tz] = W(1.35, 0)
    compose(L, tx, T.y + 0.12, tz, T.hry, 0, 0, 1.0, 0.24, 0.8)
    P.body.push(L)
    for (let i = 0; i < 6; i++) {
      const [px, pz] = W(1.0 + (i % 3) * 0.33, i < 3 ? -0.18 : 0.18)
      compose(L, px, T.y + 0.25, pz, 0, 0, 0, 0.11, 0.13, 0.11)
      P.led.push(L, null, col.setRGB(0.05, 0.05, 0.055))
    }
  }
  const SEED_TINT = [lin(0.35, 0.95, 0.4), lin(1, 0.62, 0.26), lin(0.35, 0.78, 1), lin(1, 0.9, 0.72)]
  function drawTenders(t, sys) {
    for (const T of TENDERS) {
      const v0 = vis(T.cx, T.y + 1, T.cz, T.rad)
      if (!v0) continue
      // the seedlings already planted
      for (let k = 0; k < T.slots.length; k++) {
        const S = T.slots[k]
        if (t < S.T) continue
        const v = vis(S.x, T.y + 1, S.z, 2)
        if (!v) continue
        const gt = growTime(S.x, S.z, t, sys, T.y, S.pull)
        const g = clamp01((gt - S.gT) / 26)
        const st = stallV(S.x, S.z, t, sys, T.y, S.pull)
        const h = 0.35 + S.h * smooth(0, 1, g)
        const s = 0.45 + 0.4 * g
        const hx = S.x + S.lx * g
        const hz = S.z + S.lz * g
        for (const dx of [-0.08, 0.08]) {
          A3.set(S.x + dx, T.y, S.z)
          B3.set(hx + dx * 0.8, T.y + h, hz)
          P.rod.push(rodM(L, A3, B3, 0.035))
        }
        const act = activity(T.owner, t, sys, S.seed)
        let open = clamp01((1 - st) * smooth(0.25, 0.7, g) * (0.3 + 0.5 * act + 0.2 * Math.sin(t * 0.8 + S.seed)))
        open *= 1 - sys.alarm
        const ta = freedAt(S.x, S.z, sys)
        if (S.pull > 0.05 && t > ta) open = clamp01(open + 0.6 * S.pull * Math.exp(-(t - ta) * 0.5) * smooth(0.2, 0.5, g))
        compose(L, hx, T.y + h + 0.04, hz, 0, 0, 0, 0.2 * s, 0.24 * s, 0.2 * s)
        if (sys.alarm > 0.05) col.setRGB(0.04 + 3.2 * sys.alarm * (0.6 + 0.4 * Math.sin(t * 18 + S.seed)), 0.03, 0.04)
        else {
          const lit = smooth(0.05, 0.6, open)
          col.copy(S.hue).multiplyScalar((0.04 + 2.3 * Math.pow(open, 1.6)) * lit)
          col.r += 0.045 * (1 - lit)
          col.g += 0.045 * (1 - lit)
          col.b += 0.047 * (1 - lit)
        }
        P.led.put(S.iLed, L, null, col)
        if (v === 1 && g > 0.2) {
          compose(L, hx, T.y + 0.04, hz, 0, 0, 0, 1.2 * s * (0.4 + open), 1, 1.2 * s * (0.4 + open))
          P.halo.put(S.iHalo, L, null, col.multiplyScalar(0.05))
          const ang = lerp(1.45, 0.25, open)
          const ps = smooth(0.2, 0.8, g) * 0.6 * s
          for (let q = 0; q < PET; q++) {
            const a = (q / PET) * Math.PI * 2 + S.seed
            compose(L, hx + Math.cos(a) * 0.15 * s, T.y + h + 0.06, hz - Math.sin(a) * 0.15 * s, a + Math.PI / 2, Math.PI / 2 - ang, 0, ps, ps, ps)
            P.petal.put(S.iPet + q, L, null, col.copy(S.tint).lerp(lin(0.32, 0.32, 0.31), st * 0.8))
          }
        }
      }
      // home: a carrier-tape reel on its stand, the tape running down into a parts tray of seedlings
      drawDepot(T, t)
      // the gardener
      const ph = t / T.period + T.ph
      const c = Math.floor(ph)
      const u = ph - c
      const k = c - T.c0
      const S = T.slots[Math.max(0, Math.min(T.slots.length - 1, k))]
      const fz = 1 - sys.alarm
      let x
      let z
      let ry
      let amp = 0
      let kneel = 0
      let carry = false
      const dx = S.x - T.hx
      const dz = S.z - T.hz
      const dist = Math.hypot(dx, dz)
      const head = Math.atan2(-dz, dx)
      if (u < 0.42) {
        const w = u / 0.42
        x = T.hx + dx * w
        z = T.hz + dz * w
        ry = head
        amp = 1
        carry = true
      } else if (u < 0.56) {
        x = S.x - (dx / (dist || 1)) * 0.9
        z = S.z - (dz / (dist || 1)) * 0.9
        ry = head
        kneel = Math.sin(((u - 0.42) / 0.14) * Math.PI)
        carry = u < 0.49
      } else if (u < 0.96) {
        const w = (u - 0.56) / 0.4
        x = S.x + (T.hx - S.x) * w
        z = S.z + (T.hz - S.z) * w
        ry = head + Math.PI
        amp = 1
      } else {
        x = T.hx
        z = T.hz
        ry = head
        kneel = Math.sin(((u - 0.96) / 0.04) * Math.PI) * 0.7
        carry = u > 0.98
      }
      // the seedling it carries is the next slot's (its own colour, dimmed in a stalled field)
      const Sn = T.slots[Math.max(0, Math.min(T.slots.length - 1, u > 0.96 ? k + 1 : k))]
      const st = stall(x, z, t, sys, T.y, T.pullMin ? Math.max(T.pullMin, pull(x, z, T.y)) : null)
      const v = vis(x, T.y + 0.8, z, 1.5)
      if (v) tenderBody(x, T.y, z, ry, { phase: (u * dist * 2.5 * Math.PI) / 0.5, amp: amp * fz, kneel: kneel * fz, carry, seed: col2.copy(Sn.hue).multiplyScalar((1 - 0.85 * stallV(x, z, t, sys, T.y, Sn.pull)) * (1 - sys.alarm)), eye: sys.alarm > 0.3 ? EYE_ERR : st > 0.5 ? EYE_DIM : EYE_OK, far: v === 2 })
    }
  }

  // ---------------------------------------------------------------- ENOSPC: write packets at the storage gates
  // Every vein whose end lies in the storage field is a write trace. Its last
  // stretch carries packets: small black epoxy chips on tin leads, a lit edge
  // on top (riding the shader's own pulses). Healthy they slide into the store.
  // At the full disk the gate takes none: they back up bumper to bumper, the
  // front one blinking red, and each new arrival that meets the full queue
  // flashes red and is thrown off the trace (ENOSPC). When the free-wave
  // reaches the gate the queue drains in, and the stream flows again.
  const PKT_WARM = lin(2.0, 1.35, 0.5)
  const PKT_COOL = lin(0.7, 1.2, 2.2)
  const PKT_AMBER = lin(1.15, 0.4, 0.04)
  const PKT_RED = RED.led.clone().multiplyScalar(0.42)
  const PKT_GAP = 0.85
  const PKT_Q = 6
  const PC = new THREE.Matrix4()
  function chip(x, y, z, ry, roll, sc, c, far) {
    compose(PC, x, y, z, ry, roll, 0, sc, sc, sc)
    compose(L, 0, 0.13, 0, 0, 0, 0, 0.62, 0.15, 0.4)
    P.body.push(L, PC)
    // the lit edge (the only part that glows)
    compose(L, 0, 0.215, 0, 0, 0, 0, 0.5, 0.025, 0.08)
    P.pkt.push(L, PC, c)
    if (far) return
    for (const sz of [-0.235, 0.235]) {
      compose(L, 0, 0.07, sz, 0, 0, 0, 0.5, 0.035, 0.1)
      P.rod.push(L, PC)
    }
  }
  function drawPackets(t, sys) {
    VEINS.forEach((V, kv) => {
      if (!V.write) return
      const v0 = vis(V.ex, V.y + 1, V.ez, V.zone + 4)
      if (!v0) return
      const far = v0 === 2
      const ta = freedAt(V.ex, V.ez, sys)
      // the gate's pressure (ignoring the wave) and whether it is refusing now
      const pre = Math.sqrt(pull(V.ex, V.ez, V.y)) * sys.pressure
      const full = (pre > 0.45 && t < ta) || sys.alarm > 0.5
      const ph = hash(kv * 3.3)
      const sp = V.spacing / 2
      const s0 = (((t * V.speed - ph * sp) % sp) + sp) % sp
      const gate = V.len - 1.0
      const qn = Math.round(PKT_Q * smooth(0.2, 0.55, pre))
      const tail = gate - Math.max(0, qn - 1) * PKT_GAP - PKT_GAP
      const y0 = V.y + 0.04
      // the stream
      for (let s = s0 + Math.floor((V.len - V.zone - s0) / sp) * sp; s < V.len + 3 * V.speed; s += sp) {
        if (s < V.len - V.zone) continue
        if (!full) {
          if (s > V.len) continue
          // after the wave, the stream rides in behind the draining queue
          const sc = 1 - smooth(V.len - 1.2, V.len, s)
          if (sc < 0.03) continue
          const [x, z, a] = polyAt(V.pts, Math.min(0.9999, s / V.len))
          col.copy(V.kind ? PKT_COOL : PKT_WARM).multiplyScalar(0.7 + 0.5 * sys.activity)
          chip(x, y0, z, -a, 0, sc, col, far)
        } else if (s < tail) {
          const [x, z, a] = polyAt(V.pts, Math.min(0.9999, s / V.len))
          chip(x, y0, z, -a, 0, 1, PKT_AMBER, far)
        } else {
          // ENOSPC: it meets the full queue, flashes red and is thrown off the trace
          const dt = (s - tail) / V.speed
          const sc = 1 - smooth(0.4, 0.8, dt)
          if (sc < 0.03) continue
          const [x, z, a] = polyAt(V.pts, Math.min(0.9999, tail / V.len))
          const side = hash(Math.round(s / sp) * 1.3 + kv) < 0.5 ? -1 : 1
          const px = x - Math.sin(a) * side * 1.6 * dt + Math.cos(a) * 0.3 * dt
          const pz = z + Math.cos(a) * side * 1.6 * dt + Math.sin(a) * 0.3 * dt
          const y = y0 + 2.6 * dt - 7 * dt * dt
          col.copy(PKT_RED).multiplyScalar(0.6 + 0.4 * Math.cos(dt * 30))
          chip(px, Math.max(V.y - 0.3, y), pz, -a, dt * 6 * side, sc, col, far)
        }
      }
      // the queue at the gate: builds with the pressure, front one blinking red; drains in after the wave
      if (qn > 0 && t < ta + 6) {
        const drain = t > ta ? (t - ta) * V.speed * 0.5 : 0
        for (let k = 0; k < qn; k++) {
          const s = gate - k * PKT_GAP + drain
          const sc = 1 - smooth(V.len - 0.9, V.len, s)
          if (sc < 0.03) continue
          const [x, z, a] = polyAt(V.pts, Math.min(0.9999, s / V.len))
          if (t > ta) col.copy(V.kind ? PKT_COOL : PKT_WARM)
          else if (k === 0 && full) col.copy(PKT_RED).multiplyScalar(0.35 + 0.65 * (frac(t * 1.6) < 0.5 ? 1 : 0.15))
          else col.copy(PKT_AMBER).multiplyScalar(0.55)
          chip(x, y0, z, -a, 0, sc, col, far)
        }
      }
    })
  }

  // ---------------------------------------------------------------- groves
  function drawGroves(t, sys) {
    for (const p of GROVES) {
      if (!vis(p.x, p.y + p.h / 2, p.z, p.h)) continue
      const gt = growTime(p.x, p.z, t, sys, p.y)
      const g = Math.min(1, p.g0 + p.rate * gt)
      const st = stall(p.x, p.z, t, sys, p.y)
      const h = p.h * g
      const r = p.r * (0.45 + 0.55 * g)
      compose(L, p.x, p.y + 0.4 + h / 2, p.z, 0, 0, 0, r, h, r)
      P.sleeve.put(p.iS, L, null, col.copy(p.col).multiplyScalar(1.6))
      // stalled caps bulge
      compose(L, p.x, p.y + 0.4 + h + 0.08 + 0.12 * st, p.z, 0, 0, 0, r * 0.93, 0.2 + 0.3 * st, r * 0.93)
      P.capTop.put(p.iT, L)
    }
  }
  function drawDrifts(t, sys) {
    for (const D of DRIFTS) {
      if (!vis(D.x, D.y, D.z, 1)) continue
      const st = stall(D.x, D.z, t, sys, D.y)
      // drifts thicken with the time the yard has been stalled
      const age = clamp01((t - sys.marks.pB + 30) / 330)
      const s = st * (0.45 + 0.55 * age)
      if (s < 0.04) continue
      compose(L, D.x, D.y + 0.03, D.z, D.ry, 0, 0, D.r * s * 1.4, D.r * s * 0.45, D.r * s)
      P.dust.put(D.i, L)
    }
  }

  // ---------------------------------------------------------------- vines (one merged mesh, clipped per vine in the shader)
  const uFront = { value: new Array(MAX_VINES).fill(0) }
  const vineMat = M.vine.clone()
  vineMat.onBeforeCompile = (sh) => {
    sh.uniforms.uFront = uFront
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aU;\nattribute float aI;\nvarying float vU;\nvarying float vI;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU; vI = aI;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uFront[${MAX_VINES}];\nvarying float vU;\nvarying float vI;`)
      .replace('void main() {', 'void main() {\n  if (vU > uFront[int(vI + 0.5)]) discard;')
  }
  vineMat.customProgramCacheKey = () => 'boardVine'
  let vineMesh = null
  function drawVines(t, sys) {
    VINES.forEach((V, i) => {
      const gt = V.store ? growTime(V.x, V.z, t, sys, V.y) : t
      const f = Math.min(1, V.f0 + V.rate * gt)
      uFront.value[i] = f
      if (f < 1) {
        const p = V.curve.getPointAt(f, A3)
        if (!vis(p.x, p.y, p.z, 1)) return
        const stl = V.store ? stall(V.x, V.z, t, sys, V.y) : 0
        compose(L, p.x, p.y, p.z, 0, 0, 0, 0.2)
        P.eye.push(L, null, col.setRGB(3.2, 1.3, 0.4).multiplyScalar(1 - 0.85 * stl))
      }
    })
  }

  // ---------------------------------------------------------------- veins (light along the traces)
  const VU = {
    uT: { value: 0 },
    uStress: { value: 0 },
    uAct: { value: 0.6 },
    uRing: { value: 0 },
    uBeatF: { value: 0 },
    uHeart: { value: new THREE.Vector3(0, 0, 0) },
    uSites: { value: [new THREE.Vector4(0, 0, 1, 2), new THREE.Vector4(0, 0, 1, 2), new THREE.Vector4(0, 0, 1, 2), new THREE.Vector4(0, 0, 1, 2)] },
    uFree: { value: new THREE.Vector4(0, 0, 1e9, 0) },
  }
  let veinMesh = null
  function buildVeins() {
    if (!VEINS.length) return
    const pos = []
    const uv = []
    const inf = []
    const phs = []
    const idx = []
    VEINS.forEach((V, k) => {
      const pts = V.pts
      let s = 0
      const base = pos.length / 3
      for (let i = 0; i < pts.length; i++) {
        if (i > 0) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        const a = pts[Math.max(0, i - 1)]
        const c = pts[Math.min(pts.length - 1, i + 1)]
        let nx = -(c[1] - a[1])
        let nz = c[0] - a[0]
        const l = Math.hypot(nx, nz) || 1
        nx /= l
        nz /= l
        for (const side of [-1, 1]) {
          pos.push(pts[i][0] + nx * side * V.w * 0.5, V.y + 0.03, pts[i][1] + nz * side * V.w * 0.5)
          uv.push(s, side < 0 ? 0 : 1)
          inf.push(V.speed, V.spacing, V.kind, 0)
          phs.push(hash(k * 3.3))
        }
        if (i > 0) {
          const q = base + (i - 1) * 2
          idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2)
        }
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(inf, 4))
    g.setAttribute('aPh', new THREE.Float32BufferAttribute(phs, 1))
    g.setIndex(idx)
    g.computeBoundingSphere()
    const m = new THREE.ShaderMaterial({ uniforms: VU, vertexShader: VEIN_VERT, fragmentShader: VEIN_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false })
    veinMesh = new THREE.Mesh(g, m)
    veinMesh.name = 'board:veins'
    veinMesh.renderOrder = 2
    group.add(veinMesh)
  }

  // ---------------------------------------------------------------- occupancy: where the board is already built on
  // A coarse height field (1 m cells: the tallest thing standing in each, above the
  // board) from every static mesh the districts and the skin have built by the time
  // life.finish runs, so the automatic gardens grow round the buildings, never through
  // them. The plan's moving props (hero houses, tiles, the crane, the lift cages) are
  // twinned only after finish; they are kept clear by KEEP below.
  const OCC = new Map()
  const occKey = (ix, iz) => ix * 4096 + iz
  function buildOcc(regions) {
    OCC.clear()
    if (!regions.length) return
    const hit = (x0, x1, z0, z1) => regions.some((g) => x1 > g.x - g.r && x0 < g.x + g.r && z1 > g.z - g.r && z0 < g.z + g.r)
    const mark = (x0, x1, z0, z1, h) => {
      for (let ix = Math.floor(x0); ix <= Math.floor(x1); ix++)
        for (let iz = Math.floor(z0); iz <= Math.floor(z1); iz++) {
          const k = occKey(ix, iz)
          if ((OCC.get(k) ?? 0) < h) OCC.set(k, h)
        }
    }
    const a = new THREE.Vector3()
    const b2 = new THREE.Vector3()
    const c = new THREE.Vector3()
    const im = new THREE.Matrix4()
    const box = new THREE.Box3()
    root.updateMatrixWorld(true)
    const visit = (o) => {
      if (o === group) return
      for (const ch of o.children) visit(ch)
      if (!o.isMesh || !o.geometry?.attributes?.position) return
      const mt = Array.isArray(o.material) ? o.material[0] : o.material
      if (!mt || mt.userData?.glow || mt.transparent || mt.isShaderMaterial) return
      const g = o.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, im)
          im.premultiply(o.matrixWorld)
          box.copy(g.boundingBox).applyMatrix4(im)
          if (!hit(box.min.x, box.max.x, box.min.z, box.max.z)) continue
          if ((box.max.x - box.min.x) * (box.max.z - box.min.z) > 600) continue
          const h = box.max.y - groundY((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2)
          if (h > 0.12) mark(box.min.x, box.max.x, box.min.z, box.max.z, h)
        }
        return
      }
      box.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
      if (!hit(box.min.x, box.max.x, box.min.z, box.max.z)) return
      const pos = g.attributes.position
      const idx = g.index
      const n = idx ? idx.count : pos.count
      const mw = o.matrixWorld
      for (let i = 0; i + 2 < n; i += 3) {
        const i0 = idx ? idx.getX(i) : i
        const i1 = idx ? idx.getX(i + 1) : i + 1
        const i2 = idx ? idx.getX(i + 2) : i + 2
        a.fromBufferAttribute(pos, i0).applyMatrix4(mw)
        b2.fromBufferAttribute(pos, i1).applyMatrix4(mw)
        c.fromBufferAttribute(pos, i2).applyMatrix4(mw)
        const x0 = Math.min(a.x, b2.x, c.x)
        const x1 = Math.max(a.x, b2.x, c.x)
        const z0 = Math.min(a.z, b2.z, c.z)
        const z1 = Math.max(a.z, b2.z, c.z)
        if ((x1 - x0) * (z1 - z0) > 400 || !hit(x0, x1, z0, z1)) continue
        const h = Math.max(a.y, b2.y, c.y) - groundY((x0 + x1) / 2, (z0 + z1) / 2)
        if (h > 0.12) mark(x0, x1, z0, z1, h)
      }
    }
    visit(root)
  }
  const occAt = (x, z) => OCC.get(occKey(Math.floor(x), Math.floor(z))) ?? 0

  // ---------------------------------------------------------------- automatic gardens where the director's cameras look
  // Districts own their life; until one registers growth at a spot, these seed it,
  // placed from the film's camera survey (tools: where each shot frames the board)
  // and kept off the cast's marks and walks, the plan's moving props and anything built.
  // A garden steps aside wherever a district has registered growth within its reach.
  //   life.autoGardens = false   (before finish) turns them all off
  // KEEP: discs [x, z, r] and boxes [x0, x1, z0, z1] the gardens never cover
  const KEEP = [
    // the yard's hero houses (twinned after finish), the freed-block tiles, the orphan list
    [-174, -10, 3.4], [-180, -10, 3.4], [-187, -10, 3.4], [-174, 6, 3.4], [-180, 6, 3.4],
    [-171.6, -167.0, -20.2, -7.4], [-180, -33.8, 2.2],
    // the crane's legs (it runs on rails, z -32..-10) and the hook's reach under the gantry
    [-169.5, -164.8, -33.5, -8.5], [-199.5, -195.5, -33.5, -8.5],
    // the VFS plaza's mosaic dial (a story readout)
    [-136, -26, 17.5],
    // the cast: every lift's foot and threshold (they ride down and step out), the newsstand, the signal post
    ...LIFTS.map((l) => [l.x - 4, l.x + 4, -66, -52]),
    [-124, -42, 5], [92, -24, 5],
  ]
  function kept(x, z, r) {
    for (const k of KEEP) {
      if (k.length === 3) {
        if (Math.hypot(x - k[0], z - k[1]) < r + k[2]) return true
      } else if (x + r > k[0] && x - r < k[1] && z + r > k[2] && z - r < k[3]) return true
    }
    return false
  }
  const busy = [] // [x, z, r] registered life a garden must not cover (blossoms, sites, groves, tenders)
  // free(x, z, r): the same board tier under the whole disc, nothing built, nothing kept
  function free(x, z, r) {
    const y = groundY(x, z)
    for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(groundY(x + dx, z + dz) - y) > 0.05) return false
    if (kept(x, z, r)) return false
    for (const [bx, bz, br] of busy) if (Math.hypot(x - bx, z - bz) < r + br) return false
    const R = Math.ceil(r + 0.3)
    for (let ix = -R; ix <= R; ix++)
      for (let iz = -R; iz <= R; iz++) {
        if (ix * ix + iz * iz > (r + 0.3) * (r + 0.3)) continue
        if (occAt(x + ix, z + iz) > 0.12) return false
      }
    return true
  }
  // a garden's own pull (the yard's storage field reaches it, or not)
  function spot(x, z, r, tries = 24, seed = 1) {
    if (free(x, z, r)) return [x, z]
    for (let i = 0; i < tries; i++) {
      const a = hash(seed * 7.1 + i * 3.7) * 6.283
      const d = r * (0.4 + 0.12 * i)
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      if (free(px, pz, r)) return [px, pz]
    }
    return null
  }
  const GARDENS = []
  // a scatter of small colonies through a disc, each where free() allows (the yard's lanes between houses)
  function scatter({ x, z, r, seed }, n, kinds) {
    const R = (q) => hash(seed * 3.31 + q * 1.713)
    let made = 0
    for (let i = 0; i < n * 14 && made < n; i++) {
      const a = R(i * 3) * 6.283
      const d = Math.sqrt(R(i * 3 + 1)) * r
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      const k = kinds[Math.floor(R(i * 3 + 2) * kinds.length)]
      if (!free(px, pz, k.r)) continue
      busy.push([px, pz, k.r])
      k.make(px, groundY(px, pz), pz, seed * 31 + i)
      made++
    }
    return made
  }
  // bracket fungus up the walls the occupancy finds (tall cells beside a free one, room to grow outward)
  function wallFungus({ x, z, r, seed }, n, o = {}) {
    const R = (q) => hash(seed * 5.17 + q * 2.313)
    let made = 0
    for (let i = 0; i < n * 30 && made < n; i++) {
      const a = R(i * 2) * 6.283
      const d = Math.sqrt(R(i * 2 + 1)) * r
      const px = x + Math.cos(a) * d
      const pz = z + Math.sin(a) * d
      if (occAt(px, pz) > 0.12 || kept(px, pz, 0.5)) continue
      const dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(R(i * 7 + 5) * 4)]
      let wd = -1
      for (let s = 0.25; s <= 2; s += 0.25) if (occAt(px + dir[0] * s, pz + dir[1] * s) > 2.4) {
        wd = s
        break
      }
      if (wd < 0) continue
      // the wall face (to the cell's resolution), and room out from it
      const wx = px + dir[0] * (wd - 0.5)
      const wz = pz + dir[1] * (wd - 0.5)
      if (!free(wx - dir[0] * 1.2, wz - dir[1] * 1.2, 0.7)) continue
      if (busy.some(([bx, bz, br]) => Math.hypot(wx - bx, wz - bz) < br + 1.6)) continue
      busy.push([wx - dir[0] * 0.6, wz - dir[1] * 0.6, 1.2])
      grow.brackets(wx, groundY(wx, wz), wz, Math.atan2(-dir[0], -dir[1]), seed * 41 + i, { n: 2 + Math.floor(R(i * 9) * 3), y0: 0.5 + R(i * 11) * 1.2, scale: 0.7 + R(i * 13) * 0.4, ...o })
      made++
    }
    return made
  }
  // ---- the gardens (x, z, r: the reach a district's own growth displaces them from)
  // The yard is the disk: every garden there reads the full field (pull >= 0.82), so it
  // stalls with the crisis, bleached and half-grown, and flushes when the wave comes.
  const YP = 0.82
  const yardOpt = (R, extra = {}) => ({ pull: YP, owner: 'storage', ...(R < 0.45 ? { tb: -40 + R * 80, dur: 50 + R * 60 } : {}), ...extra })
  const YARD_KINDS = [
    { r: 1.0, make: (x, y, z, sd) => grow.caps(x, y, z, 0.85, sd, yardOpt(hash(sd * 1.3), { hMax: 3, scale: 0.85 })) },
    { r: 1.2, make: (x, y, z, sd) => grow.caps(x, y, z, 1.05, sd, yardOpt(hash(sd * 1.3), { hMax: 3.2, scale: 0.9 })) },
    { r: 0.9, make: (x, y, z, sd) => grow.tubes(x, y, z, sd, yardOpt(hash(sd * 1.7), { n: 5 + Math.floor(hash(sd) * 4), scale: 0.8 })) },
    { r: 0.8, make: (x, y, z, sd) => grow.puffs(x, y, z, sd, yardOpt(hash(sd * 1.9))) },
    { r: 1.1, make: (x, y, z, sd) => grow.anemone(x, y, z, 0.85, sd, yardOpt(hash(sd * 2.3), { h: 1.2 })) },
    { r: 1.0, make: (x, y, z, sd) => grow.moss(x, y, z, 2.0, 140, sd, yardOpt(hash(sd * 2.9))) },
    { r: 1.2, make: (x, y, z, sd) => grow.staghorn(x, y, z, 2.6, sd, yardOpt(hash(sd * 3.1), { depth: 3, trunks: 2 })) },
  ]
  const garden = (name, x, z, r, add) => GARDENS.push({ name, x, z, r, add })
  // the Inode Yard: colonies crowding every lane between the houses, fungus up the walls
  garden('yard-lanes', -183, -14, 23, (g) => scatter(g, 48, YARD_KINDS))
  garden('yard-walls', -183, -14, 25, (g) => wallFungus(g, 22, { pull: YP }))
  // the deleted house's own ground: low colonies in the foreground of the house_down shots,
  // the first the free-wave reaches (it starts at this house)
  garden('yard-front', -167, -3, 6, (g) =>
    scatter(g, 6, [
      { r: 1.5, make: (x, y, z, sd) => grow.caps(x, y, z, 1.2, sd, yardOpt(0.2, { hMax: 2.2, scale: 0.8 })) },
      { r: 1.2, make: (x, y, z, sd) => grow.tubes(x, y, z, sd, yardOpt(0.3, { n: 7, scale: 0.6 })) },
      { r: 1.3, make: (x, y, z, sd) => grow.moss(x, y, z, 2.6, 100, sd, yardOpt(0.9)) },
      { r: 1.4, make: (x, y, z, sd) => grow.anemone(x, y, z, 1.0, sd, yardOpt(0.6, { h: 1.0 })) },
    ]))
  // the yard's north end under the cliff: a young reef caught half-grown, and a tender planting seedlings
  // that stay dark stubs until the wave
  garden('yard-north', -194, -53, 8, ({ x, z, y, r, seed }) => grow.reef({ x, z, y, r, seed, hero: 1, owner: 'storage', free, density: 0.3, young: 0.6, pull: YP, hMax: 5.5 }).length)
  garden('yard-tender', -181, -54, 5, ({ y }) => {
    if (!free(-181, -54, 4) || !free(-175.5, -54, 1.6)) return false
    busy.push([-181, -54, 4.5], [-175.5, -54, 2])
    life.tender({ x0: -185, x1: -177, z0: -57.5, z1: -50.5, y, home: [-175.5, -54], period: 30, owner: 'storage', seed: 77, pullMin: YP })
    return true
  })
  // the kernel: reef beds where the wides and the tag look (under the cliff by the clock tower,
  // the tag's sweep round the ring buffer drum, the west and east reaches)
  const reefAt = (o) => (g) => grow.reef({ ...g, free, owner: 'kernel', density: 0.3, ...o }).length
  garden('kernel-north', 16, -40, 9, reefAt({ hero: 2 }))
  garden('kernel-north-west', -16, -32, 7, reefAt({ hero: 1 }))
  garden('kernel-clock-east', 60, -43, 6, reefAt({ hero: 1 }))
  garden('kernel-tag', 40, 0, 9, (g) => {
    const n = grow.reef({ ...g, free, owner: 'kernel', hero: 2, density: 0.3 }).length
    const sp = spot(g.x + 6, g.z - 9, 2.2, 20, g.seed)
    if (sp) {
      busy.push([sp[0], sp[1], 2.4])
      grow.anemone(sp[0], g.y, sp[1], 1.8, g.seed + 5, { owner: 'kernel' })
    }
    return n
  })
  garden('kernel-west', -60, -43, 5, reefAt({ hero: 1 }))
  garden('kernel-east', 132, -43, 6, reefAt({ hero: 1 }))
  let districtColonies = []
  function autoGardens() {
    for (const Bl of BLOSSOMS) busy.push([Bl.x, Bl.z, 0.8])
    for (const S of SITES) busy.push([S.x, S.z, Math.max(S.fw, S.fd || 0) * 0.75 + 1])
    for (const g of GROVES) busy.push([g.x, g.z, g.r + 0.6])
    for (const T of TENDERS) busy.push([(T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2, Math.hypot(T.x1 - T.x0, T.z1 - T.z0) / 2 + 1], [T.hx, T.hz, 2.5])
    // walkers' loops and files, and the veins' traces
    for (const H of HERDS)
      for (let a = 0; a < 6.283; a += 1.6 / Math.max(H.ax, H.az)) for (const k of [-1.3, 0, 1.3]) busy.push([H.cx + (H.ax + k) * Math.cos(a), H.cz + (H.az + k) * Math.sin(a), 1.3])
    const along = (pts, step, r) => {
      const len = polyLen(pts)
      for (let s = 0; s <= len; s += step) {
        const [x, z] = polyAt(pts, Math.min(0.9999, s / len))
        busy.push([x, z, r])
      }
    }
    for (const Cn of COLUMNS) along(Cn.pts, 1.5, 1.5)
    for (const V of VEINS) along(V.pts, 1.5, 0.9)
    const existing = districtColonies
    buildOcc(GARDENS.map((g) => ({ x: g.x, z: g.z, r: g.r + 6 })))
    life.gardens = []
    GARDENS.forEach((g, i) => {
      if (existing.some((C) => Math.hypot(C.x - g.x, C.z - g.z) < g.r + 4)) return
      const made = g.add({ x: g.x, z: g.z, y: groundY(g.x, g.z), r: g.r, seed: 9001 + i * 37 })
      if (made) life.gardens.push(g.name || i)
    })
  }

  // ---------------------------------------------------------------- the API
  const life = {
    M,
    pools: P,
    b,
    marks,
    group,
    // ---- state
    sys(state, extra) {
      return filmSys(state, marks, extra)
    },
    storage(x, z, r, k = 1, yMax = Infinity) {
      STORE.push({ x, z, r, k, yMax })
    },
    // where the free-wave starts (the deleted house)
    freeOrigin(x, z) {
      freeOrigin = { x, z }
    },
    pull,
    stall,
    stallV,
    growTime,
    freedAt,
    activity,
    beat: beatEnv,
    vis,
    // ---- creatures and growth
    herd({ cx, cz, ax = 6, az = 6, y = 0, n = 6, dir = 1, seed = HERDS.length + 1 }) {
      const H = { cx, cz, ax, az, y, n, dir }
      H.members = Array.from({ length: n }, (_, i) => ({
        th0: (i / n) * Math.PI * 2 * 0.55 + hash(seed * 31 + i * 7.3) * 0.5,
        off: (hash(seed * 17 + i * 3.1) - 0.5) * 2.4,
        rate: 0.16 + hash(seed * 5 + i * 1.7) * 0.12,
        ph: hash(seed * 13 + i * 9.1) * 10,
        s: 0.85 + hash(seed * 3 + i * 2.9) * 0.35,
      }))
      HERDS.push(H)
      return H
    },
    // jam(t, sys, life) 0..1 packs the tail (uq..1) of the route; 'storage' = the stall at the route's end
    column(o) {
      const Cn = { y: 0, n: 10, v: 2.4, uq: 0.6, ...o }
      Cn.len = polyLen(Cn.pts)
      if (Cn.jam === 'storage') {
        const [ex, ez] = Cn.pts[Cn.pts.length - 1]
        Cn.jam = (t, sys) => stall(ex, ez, t, sys, Cn.y)
      }
      let x0 = Infinity
      let x1 = -Infinity
      let z0 = Infinity
      let z1 = -Infinity
      for (const [x, z] of Cn.pts) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        z0 = Math.min(z0, z)
        z1 = Math.max(z1, z)
      }
      Cn.cx = (x0 + x1) / 2
      Cn.cz = (z0 + z1) / 2
      Cn.rad = Math.hypot(x1 - x0, z1 - z0) / 2 + 2
      COLUMNS.push(Cn)
      return Cn
    },
    mites(o) {
      const W = { n: 13, rate: 0.022, ...o }
      MITES.push(W)
      return W
    },
    strider(o) {
      const S = { y: 0, ax: 10, az: 10, rate: 0.045, ph: 0, s: 1, ...o }
      STRIDERS.push(S)
      return S
    },
    nursery(o) {
      const N = { y: 0, ry: 0, period: 8, ph: 0, ...o }
      N.len = polyLen(N.path)
      N.rad = N.len + 2
      NURSERIES.push(N)
      return N
    },
    stack: stackMods,
    site(o) {
      const s = { y: 0, builders: 2, store: false, fw: 5, ...o }
      s.hMax = topOf(s.mods, s.mods.length)
      s.rad = Math.max(s.fw, s.fd || 0) + s.hMax / 2 + 2
      SITES.push(s)
      return s
    },
    blossom({ x, y, z, h = 2.5, hue = 0, owner = 'kernel', seed = BLOSSOMS.length + 1, s = 0.85 + hash(seed * 6.1) * 0.4, tint = Math.floor(hash(seed * 8.3) * 3) }) {
      const lx = (hash(seed * 1.7) - 0.5) * 0.9
      const lz = (hash(seed * 2.3) - 0.5) * 0.9
      const head = new THREE.Vector3(x + lx, y + h, z + lz)
      // two leads, one longer, kinked a third of the way up; a gold pad and a solder bead at the root
      for (const [dx, extra] of [[-0.13, 0], [0.13, 0.25]]) {
        const base = new THREE.Vector3(x + dx, y, z)
        const kink = new THREE.Vector3(x + dx * 1.6 + lx * 0.3, y + h * 0.33 + extra * 0.3, z + lz * 0.3)
        const top = new THREE.Vector3(head.x + dx * 0.9, head.y - 0.02, head.z)
        b.addM('stalk', G.box, rodM(new THREE.Matrix4(), base, kink, 0.045))
        b.addM('stalk', G.box, rodM(new THREE.Matrix4(), kink, top, 0.045))
        b.addM('gold', G.cyl(10), mat(x + dx, y + 0.03, z, 0, 0, 0, 0.3, 0.06, 0.3))
        b.addM('solder', BEAD, mat(x + dx, y + 0.08 * s, z, 0, 0, 0, 0.12 * s, 0.08 * s, 0.12 * s)) // low sphere, scaled with the blossom (heights' note: 16x10 beads were ~270k triangles)
      }
      b.addM('tin', G.cyl(14), mat(head.x, head.y + 0.02, head.z, 0, 0, 0, 0.33 * s, 0.08, 0.33 * s))
      const Bl = { x: head.x, y: head.y + 0.06, y0: y, z: head.z, owner, seed, hue: HUES[hue % HUES.length], tint: PETAL_TINT[tint % 3], ph: hash(seed * 4.1) * 6.28, w: 0.5 + hash(seed * 5.3) * 0.7, s }
      Bl.iLed = P.led.alloc()
      Bl.iHalo = P.halo.alloc()
      Bl.iPet = P.petal.alloc(PET)
      // two flex leaves on the stalk, a third of the way up (green flex or amber kapton)
      Bl.leaves = [0, 1].map((k) => ({
        x: x + (k ? 0.13 : -0.13) * 1.6 + lx * 0.3,
        y: y + h * (0.3 + 0.12 * k),
        z: z + lz * 0.3,
        ry: hash(seed * 3.9 + k) * 6.283,
        th: 0.7 + 0.35 * hash(seed * 5.7 + k),
        s: (0.55 + 0.3 * hash(seed * 2.9 + k)) * s,
        ph: hash(seed * 8.1 + k) * 6.28,
        c: lin(0.9, 0.4 + 0.12 * hash(seed * 4.4 + k), 0.06),
      }))
      Bl.iLeaf = P.leaf.nFixed + 2 <= P.leaf.fixedCap ? P.leaf.alloc(2) : null
      Bl.pull = 0
      BLOSSOMS.push(Bl)
      return Bl
    },
    bed({ x0, x1, z0, z1, y = 0, n = 6, owner = 'kernel', hmin = 1.4, hmax = 3.2, hues = null, seed = BLOSSOMS.length * 7 + 3, tender = null }) {
      const out = []
      BEDS.push({ x0, x1, z0, z1, y, n, owner, seed, tender })
      for (let i = 0; i < n; i++) {
        const s = seed + i * 11
        const hue = hues ? hues[Math.floor(hash(s * 2.21) * hues.length)] : Math.floor(hash(s * 2.21) * 5)
        out.push(life.blossom({ x: lerp(x0, x1, hash(s * 9.13)), y, z: lerp(z0, z1, hash(s * 7.71)), h: lerp(hmin, hmax, hash(s * 3.37)), hue, owner, seed: s }))
      }
      return out
    },
    vine(pts3, { r = 0.11, f0 = 0.2, rate = 0.01, x = null, z = null, store = false, beads = true } = {}) {
      if (VINES.length >= MAX_VINES) throw new Error(`board life: more than ${MAX_VINES} vines`)
      const id = VINES.length
      const curve = new THREE.CatmullRomCurve3(pts3, false, 'centripetal')
      const Lc = curve.getLength()
      const g = new THREE.TubeGeometry(curve, Math.max(16, Math.round(Lc * 3)), r, 6, false)
      const n = g.attributes.position.count
      const aU = new Float32Array(n)
      for (let i = 0; i < n; i++) aU[i] = g.attributes.uv.getX(i)
      g.setAttribute('aU', new THREE.BufferAttribute(aU, 1))
      g.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1))
      const parts = [g.toNonIndexed()]
      if (beads)
        for (let s = 1.6; s < Lc - 0.5; s += 1.8 + hash(id * 7 + s) * 1.4) {
          const u = s / Lc
          const p = curve.getPointAt(u)
          const bg = new THREE.SphereGeometry(r * (1.9 + hash(s * 3 + id)), 7, 5).translate(p.x, p.y, p.z).toNonIndexed()
          const m = bg.attributes.position.count
          bg.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(m).fill(u), 1))
          bg.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(m).fill(id), 1))
          parts.push(bg)
        }
      for (const p of parts) for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'aU', 'aI'].includes(k)) p.deleteAttribute(k)
      vineGeos.push(...parts)
      const mid = curve.getPointAt(0.5)
      const V = { curve, f0, rate, x: x ?? mid.x, z: z ?? mid.z, y: mid.y, store, len: Lc }
      VINES.push(V)
      return V
    },
    grove({ x0, x1, z0, z1, y = 0, n = 8, seed = 101, hmax = 9, rmax = 2.2 }) {
      const pts = []
      for (let i = 0; i < n * 8 && pts.length < n; i++) {
        const x = lerp(x0, x1, hash(seed + i * 3.17))
        const z = lerp(z0, z1, hash(seed + i * 5.71))
        const r = lerp(0.7, rmax, Math.pow(hash(seed + i * 1.93), 1.6))
        if (pts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r + 0.5)) continue
        const h = Math.max(1.6, r * (2.6 + hash(seed + i * 2.2) * 2.2))
        pts.push({ x, z, y, r, h: Math.min(hmax, h), col: CAPCOL[Math.floor(hash(seed + i * 7.3) * CAPCOL.length)], g0: hash(seed + i * 9.1) < 0.3 ? 0.08 : 1, rate: 0.03 + hash(seed + i) * 0.04 })
      }
      for (const p of pts) {
        p.iS = P.sleeve.alloc()
        p.iT = P.capTop.alloc()
        b.addM('rubber', G.cyl(20), mat(p.x, y + 0.2, p.z, 0, 0, 0, p.r * 0.9, 0.4, p.r * 0.9))
        b.addM('gold', G.cyl(20), mat(p.x, y + 0.02, p.z, 0, 0, 0, p.r + 0.5, 0.04, p.r + 0.5))
      }
      GROVES.push(...pts)
      return pts
    },
    vein({ pts, y = 0, w = 0.5, speed = 9, spacing = 14, kind = 0, write = undefined }) {
      VEINS.push({ pts, y, w, speed, spacing, kind, write })
    },
    heart(x, y, z) {
      heart = new THREE.Vector3(x, y, z)
      VU.uHeart.value.copy(heart)
    },
    // drifts pile against walls: walls = [{ x, z, hw, hd }] house footprints to pile against (and stay out of)
    drift({ x0, x1, z0, z1, y = 0, n = 300, walls = [], seed = 5 }) {
      let made = 0
      for (let i = 0; i < n * 10 && made < n; i++) {
        let x = lerp(x0, x1, hash(seed + i * 2.71))
        let z = lerp(z0, z1, hash(seed + i * 3.97))
        if (walls.length && hash(seed + i * 8.3) < 0.7) {
          let best = walls[0]
          let bd = Infinity
          for (const w of walls) {
            const d = Math.hypot(x - w.x, z - w.z)
            if (d < bd) {
              bd = d
              best = w
            }
          }
          if (Math.abs(x - best.x) / best.hw > Math.abs(z - best.z) / best.hd) x = best.x + Math.sign(x - best.x || 1) * (best.hw + 0.2 + hash(seed + i * 4.4) * 1.4)
          else z = best.z + Math.sign(z - best.z || 1) * (best.hd + 0.2 + hash(seed + i * 4.4) * 1.2)
        }
        if (walls.some((w) => Math.abs(x - w.x) < w.hw && Math.abs(z - w.z) < w.hd)) continue
        DRIFTS.push({ x, y, z, r: 0.18 + Math.pow(hash(seed + i * 5.3), 2) * 0.6, ry: hash(seed + i * 7.9) * 6.28, i: P.dust.alloc() })
        made++
      }
    },
    onDraw(fn) {
      DRAWS.push(fn)
    },
    // ---- tenders (gardeners): a plot [x0..x1] x [z0..z1] they keep planting, a seed tray at home [hx, hz]
    tender({ x0, x1, z0, z1, y = 0, home = null, period = 34, owner = 'kernel', seed = TENDERS.length * 17 + 5, ph = null, pullMin = 0 }) {
      const R = (q) => hash(seed * 7.31 + q * 1.913)
      const hx = home ? home[0] : x1 + 1.6
      const hz = home ? home[1] : (z0 + z1) / 2
      const T = { x0, x1, z0, z1, y, hx, hz, period, owner, ph: ph ?? R(0), hry: R(1) * 0.6, pullMin }
      // cycles from four before the film to the end: each one plants a slot
      T.c0 = -4
      const nC = Math.ceil(marks.total / period) + 6
      T.slots = []
      for (let i = 0, tries = 0; T.slots.length < nC && tries < nC * 30; tries++, i++) {
        const sx = lerp(x0, x1, R(10 + i * 2))
        const sz = lerp(z0, z1, R(11 + i * 2))
        if (T.slots.some((q) => Math.hypot(q.x - sx, q.z - sz) < 0.95)) continue
        if (Math.hypot(sx - hx, sz - hz) < 1.4) continue
        const k = T.slots.length
        const tPlant = (T.c0 + k - T.ph + 0.49) * period
        const S = { x: sx, z: sz, T: tPlant, h: 0.8 + R(200 + k) * 1.1, lx: (R(300 + k) - 0.5) * 0.5, lz: (R(400 + k) - 0.5) * 0.5, seed: seed * 3 + k, hue: SEED_TINT[Math.floor(R(500 + k) * 4)], tint: PETAL_TINT[Math.floor(R(600 + k) * 3)] }
        S.iLed = P.led.alloc()
        S.iHalo = P.halo.alloc()
        S.iPet = P.petal.alloc(PET)
        T.slots.push(S)
      }
      T.cx = (x0 + x1 + hx * 2) / 4
      T.cz = (z0 + z1 + hz * 2) / 4
      T.rad = Math.hypot(x1 - x0, z1 - z0) / 2 + Math.hypot(hx - (x0 + x1) / 2, hz - (z0 + z1) / 2) + 3
      TENDERS.push(T)
      return T
    },
    // set false before finish to stop the automatic tenders on the big beds
    autoTenders: true,
    // set false before finish to stop the automatic gardens in the framed regions
    autoGardens: true,
    gardens: [],
    // debug: the occupancy around (x, z) as text ('#' built, '+' kept, '.' free, ' ' another tier)
    occMap(x0, x1, z0, z1, step = 1, rebuild = true) {
      if (rebuild) buildOcc([{ x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(x1 - x0, z1 - z0) / 2 + 2 }])
      const rows = []
      for (let z = z0; z <= z1; z += step) {
        let r = ''
        for (let x = x0; x <= x1; x += step) r += Math.abs(groundY(x + 0.5, z + 0.5) - groundY(x0, z0)) > 0.05 ? ' ' : occAt(x + 0.5, z + 0.5) > 0.12 ? '#' : kept(x + 0.5, z + 0.5, 0) ? '+' : '.'
        rows.push(String(z).padStart(5) + ' ' + r)
      }
      return rows.join('\n')
    },
    // ---- GPU growth (life-grow.js): baked once, moved by the vertex shader from (t, sys)
    //   life.reef({ x, z, y, r, seed, hero, owner, free(x, z, r), young, density })   a reef bed: hero heads then fringe
    //   life.staghorn(x, y, z, size, seed, o) / fan(...) / tubes(x, y, z, seed, o) / puffs(...)
    //   life.fungus(x, y, z, ry, seed, o)     QFN bracket fungus up a wall (ry: the wall's outward heading)
    //   life.anemone(x, y, z, R, seed, o)     a pin-fin heat sink that breathes (VFS lid, nvme0's sink)
    //   life.barnacles(x, y, z, { r, n, nrm, seed, s })   parts settled on a surface (cages, quay, the M.2 hull)
    //   life.moss(x, y, z, r, n, seed)        0201 moss
    //   life.hedge(pts, y, { w, h, seed, owner })   a clipped hedge along a polyline (the sys_call_table)
    //   life.caps(x, y, z, R, seed, o)        a capacitor stand whose vents bulge under the stall
    //   life.breather(x, y, z, { w, d, h, n, ry, rate, depth, pull })   finned heat sink breathing, panting under pressure
    // Every form takes o.tb (when its growth starts, film s) and o.dur, else a hashed
    // window (most grown before the film, some growing through it); o.pull overrides
    // the storage pull (e.g. a breather that should pant: pull 0.6).
    get grow() {
      return grow
    },
    reef: (o) => grow.reef(o),
    staghorn: (...a) => grow.staghorn(...a),
    fan: (...a) => grow.fan(...a),
    tubes: (...a) => grow.tubes(...a),
    puffs: (...a) => grow.puffs(...a),
    fungus: (...a) => grow.brackets(...a),
    anemone: (...a) => grow.anemone(...a),
    barnacles: (...a) => grow.barnacles(...a),
    moss: (...a) => grow.moss(...a),
    hedge: (...a) => grow.hedge(...a),
    caps: (...a) => grow.caps(...a),
    breather: (...a) => grow.breather(...a),
    // ---- build and draw
    finish() {
      // the growth the districts registered (the gardens step aside from it), before any automatic life
      districtColonies = grow.colonies.slice()
      for (const Bl of BLOSSOMS) Bl.pull = Math.max(Bl.pullMin || 0, pull(Bl.x, Bl.z, Bl.y0))
      // 0201 moss round every blossom's and grove cap's pad
      for (const Bl of BLOSSOMS) grow.mossAt(Bl.x, Bl.y0, Bl.z, 0.3, 18, Bl.seed)
      for (const g of GROVES) grow.mossAt(g.x, g.y, g.z, g.r + 0.4, Math.round(16 + g.r * 14), g.x * 3 + g.z)
      for (const s of SITES) if (!s.mound) grow.mossAt(s.x, s.y, s.z, s.fw * 0.55, 60, s.x + s.z)
      // tenders on the big beds when no district placed any (not by bash's door: Dee's marks)
      if (life.autoTenders && !TENDERS.length)
        BEDS.filter((B) => B.tender !== false && (B.tender || (B.n >= 8 && B.owner !== 'bash' && B.owner !== 'gabbyd')))
          .sort((a, c) => (c.x1 - c.x0) * (c.z1 - c.z0) - (a.x1 - a.x0) * (a.z1 - a.z0))
          .slice(0, 3)
          .forEach((B, i) => life.tender({ x0: B.x0 - 0.8, x1: B.x1 + 0.8, z0: B.z0 - 0.8, z1: B.z1 + 0.8, y: B.y, home: [B.x1 + 2.2, (B.z0 + B.z1) / 2], owner: B.owner, seed: B.seed + i }))
      if (life.autoGardens) autoGardens()
      for (const T of TENDERS) for (const S of T.slots) {
        S.pull = Math.max(T.pullMin || 0, pull(S.x, S.z, T.y))
        S.gT = growTimeStatic(S.x, S.z, S.T, T.y, S.pull)
      }
      // the write traces: veins whose end lies in the storage field
      VEINS.forEach((V) => {
        const [ex, ez] = V.pts[V.pts.length - 1]
        V.len = polyLen(V.pts)
        V.ex = ex
        V.ez = ez
        V.write = V.write ?? pull(ex, ez, V.y) > 0.5
        V.zone = Math.min(V.len, 16)
      })
      grow.finish(pull, freeOrigin)
      buildRing()
      if (vineGeos.length) {
        vineMesh = new THREE.Mesh(mergeGeometries(vineGeos), vineMat)
        vineMesh.name = 'board:vines'
        vineMesh.castShadow = false
        vineMesh.receiveShadow = true
        group.add(vineMesh)
      }
      buildVeins()
      // the storage sites the veins clot amber near (the four strongest)
      ;[...STORE].sort((a, c) => c.k * c.r - a.k * a.r).slice(0, 4).forEach((s, i) => VU.uSites.value[i].set(s.x, s.z, s.r * 0.4, s.r * 1.2))
      VU.uFree.value.set(freeOrigin.x, freeOrigin.z, marks.freeAt, 0)
      const keyShadow = new Set(['rubber', 'gold', 'solder', 'tin', 'ceramic', 'epoxy', 'epoxyMid'])
      for (const m of b.meshes({ ...M, stalk: M.stalk })) {
        m.name = `board:growth:${m.name}`
        m.castShadow = keyShadow.has(m.name.split(':').pop()) && m.castShadow
        group.add(m)
      }
    },
    draw(t, sys, camera) {
      if (!Number.isFinite(t)) return
      life.camera = camera || null
      if (camera) {
        cam.on = true
        cam.p.copy(camera.position)
        camera.updateMatrixWorld()
        _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        cam.fr.setFromProjectionMatrix(_pm)
      } else cam.on = false
      sys0 = sys
      grow.update(t, sys, camera)
      ringU.uT.value = t
      for (const p of Object.values(P)) p.begin()
      drawHerds(t, sys)
      drawColumns(t, sys)
      drawMites(t, sys)
      drawStriders(t, sys)
      drawNurseries(t, sys)
      drawSites(t, sys)
      drawBlossoms(t, sys)
      drawGroves(t, sys)
      drawDrifts(t, sys)
      drawVines(t, sys)
      drawTenders(t, sys)
      drawPackets(t, sys)
      for (const fn of DRAWS) fn(t, sys, life)
      for (const p of Object.values(P)) p.flush()
      // veins
      VU.uT.value = t
      VU.uStress.value = sys.pressure
      VU.uAct.value = sys.activity * (1 - 0.7 * sys.alarm)
      const f = frac(t * BPS)
      VU.uRing.value = f * 120
      VU.uBeatF.value = f
    },
    counts() {
      const out = {}
      for (const [k, p] of Object.entries(P)) out[k] = p.mesh.count
      out.growMeshes = grow.meshes.length
      out.growTris = Math.round(grow.tris())
      out.tenders = TENDERS.length
      return out
    },
    tris() {
      let n = grow.tris() * 1.6
      for (const p of Object.values(P)) n += p.tris() * (p.mesh.castShadow ? 2 : 1)
      return n
    },
  }
  return life
}

// ---------------------------------------------------------------- vein shader (from the organism take)
const VEIN_VERT = /* glsl */ `
attribute vec4 aInfo; attribute float aPh;
varying vec2 vUv; varying vec4 vInfo; varying vec3 vW; varying float vPh;
void main() { vUv = uv; vInfo = aInfo; vPh = aPh; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
const VEIN_FRAG = /* glsl */ `
uniform float uT, uStress, uAct, uRing, uBeatF;
uniform vec3 uHeart;
uniform vec4 uSites[4];
uniform vec4 uFree;
varying vec2 vUv; varying vec4 vInfo; varying vec3 vW; varying float vPh;
void main() {
  float s = vUv.x;
  float y = vUv.y - 0.5;
  // the light sits in the copper and spreads a little into the mask either side
  float core = exp(-y * y / 0.012);
  float halo = exp(-y * y / 0.06) * 0.22;
  float st = 0.0;
  for (int i = 0; i < 4; i++) { float d = distance(vW.xz, uSites[i].xy); st = max(st, 1.0 - smoothstep(uSites[i].z, uSites[i].w, d)); }
  // the free-wave lifts the stress as it passes (8 m/s from the deleted house)
  float ta = uFree.z + distance(vW.xz, uFree.xy) / 8.0;
  st *= uStress * (1.0 - smoothstep(ta, ta + 1.2, uT));
  float speed = vInfo.x, spacing = vInfo.y, kind = vInfo.z;
  float f = fract(s / spacing - uT * speed / spacing + vPh);
  float flow = pow(f, 28.0) * 3.0 + pow(f, 5.0) * 1.1 + pow(f, 1.5) * 0.12;
  // under pressure the flow backs up into a slow amber clot
  float g = fract(s / (spacing * 0.22) - uT * 0.35 + vPh * 3.0);
  float clot = pow(g, 4.0) * (0.6 + 0.4 * sin(uT * 5.0 + s));
  float dh = distance(vW.xz, uHeart.xz);
  float rq = (dh - uRing) / 3.0;
  float ring = exp(-rq * rq) * (1.0 - uBeatF) * (1.0 - smoothstep(60.0, 120.0, dh) * 0.6);
  vec3 warm = vec3(1.7, 1.25, 0.55);
  vec3 cool = vec3(0.55, 0.95, 1.9);
  vec3 col = kind < 0.5 ? warm : cool;
  vec3 amber = vec3(1.3, 0.5, 0.08);
  float act = 0.35 + 0.65 * uAct;
  // the free-wave passing: the traces flush bright as the space comes back
  float wq = (uT - ta - 0.3) * 1.6;
  float wv = exp(-wq * wq) * (1.0 - smoothstep(90.0, 170.0, distance(vW.xz, uFree.xy)));
  vec3 c = col * (0.03 + flow * act * (1.0 - st)) + col * ring * 0.5 + amber * clot * st * 0.9 + vec3(0.7, 1.7, 1.0) * wv;
  gl_FragColor = vec4(c * (core + halo), 1.0);
}`

// a flex leaf's face: kapton over etched copper traces, gold fingers at the tip
// (ShapeGeometry uv = the leaf's own x in -0.5..0.5, y in 0..1; offset by 0.5)
let _leafTex = null
function leafTexture() {
  if (_leafTex) return _leafTex
  const W = 64
  const H = 128
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#f2ede4'
  g.fillRect(0, 0, W, H)
  // traces up the blade (y up = canvas down-flipped by flipY), bending in toward the fingers
  g.strokeStyle = '#9a6a3c'
  g.lineWidth = 2
  for (const x of [22, 28, 36, 42]) {
    g.beginPath()
    g.moveTo(32 + (x - 32) * 0.3, H - 18)
    g.lineTo(x, H - 50)
    g.lineTo(x, 26)
    g.stroke()
  }
  // the gold fingers at the tip
  g.fillStyle = '#ffd77a'
  for (const x of [20, 27, 34, 41]) g.fillRect(x, 8, 4, 16)
  _leafTex = new THREE.CanvasTexture(c)
  _leafTex.colorSpace = THREE.SRGBColorSpace
  _leafTex.wrapS = THREE.RepeatWrapping
  _leafTex.offset.set(0.5, 0)
  return _leafTex
}

// a soft round light pool for the additive halos
let _haloTex = null
function haloTexture() {
  if (_haloTex) return _haloTex
  const S = 64
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.35, 'rgba(255,255,255,0.45)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, S, S)
  _haloTex = new THREE.CanvasTexture(c)
  return _haloTex
}
