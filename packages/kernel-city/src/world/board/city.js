// KERNEL CITY on a CIRCUIT BOARD: Motherboard Town, the living board
// (design/BOARD.md), selected by ?world=board (film.js). Same layout, same
// API as world/city.js:
//
//   buildBoardCity(scene, script, { renderer?, timeline? }) -> {
//     root, ready(), update(state),
//     district(id), anchor(name), anchors, facing(name),
//     lift(n), lifts(), sign(name), house(key), turnstile(i), ringBuffer,
//     bell(key), crane, tiles, orphanList, focusShadow(center, r),
//     route(a, b, cx), groundY, clockTime, kernelLit, alarm(u), keyLight, sky,
//     fogScale, Y, Z,
//     // the board's own:
//     plan, districts, life, sys (this frame's system state, set per render)
//   }
//
// How it keeps the layout: exactly Text Mode's way (design/TEXTMODE.md §2).
// world/tm/plan.js builds the default city once, OFF-SCREEN, and keeps its API
// object as the PLAN; the returned object inherits it (Object.create), so the
// director drives this city unchanged. This file and the district files add
// the LOOK, in layers:
//
//   1. district builders (board/heights.js, edge.js, kernel.js, yard.js,
//      harbour.js) build their ground and buildings on the plan's anchors,
//      claim plan objects they draw themselves, and register LIFE (life.js);
//   2. the SKIN: plan statics no district replaced, re-materialled as board
//      parts (walls -> epoxy packages, roofs -> nickel lids, risers -> FR4 in
//      section, signs -> printed labels, windows -> warm LEDs). Ground-level
//      upward faces are dropped: the district's board slab replaces them;
//   3. MIRRORS (board/mirror.js): twins of the plan's unclaimed moving props,
//      synced every render after the director has set them;
//   4. LIFE (board/life.js): the ecosystem, drawn per render from (t, sys);
//   5. the director's props through board/props.js.
//
// Determinism: update(state) runs the plan's update (which resets every live
// prop to its story default for this moment); the director then overrides
// with set(); scene.onBeforeRender syncs the twins and draws the life from
// (state.t, sys). Nothing reads a clock or Math.random.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { harvestPlan } from '../tm/plan.js'
import { U } from '../city/kit.js'
import { Y, Z, LIFTS, groundY } from '../city/layout.js'
import { boardMaterials, sectionMat, BOARD, Build, Atlas, FONTS, decal, studio, clamp01 } from './kit.js'
import { makeLife, storyMarks } from './life.js'
import { makeMirrors } from './mirror.js'
import { boardProps } from './props.js'
import { buildHeights } from './heights.js'
import { buildEdge } from './edge.js'
import { buildKernel } from './kernel.js'
import { buildYard } from './yard.js'
import { buildHarbour } from './harbour.js'

// which district owns a point of the plan (statics are skinned per region)
export function regionOf(c) {
  if (c.z < Z.edge - 0.25 || (c.y > Y.heights - 0.3 && c.z < Z.edge + 1.6)) return 'heights'
  if (c.z < Z.edge + 3 && c.y > Y.upper + 0.3) return 'edge'
  if (c.x < -165.5 && c.z > Z.edge && c.z < 21) return 'yard'
  if (c.z > Z.quay - 0.5) return 'harbour'
  return 'kernel'
}

const BG = new THREE.Color('#0b1012')

export function buildBoardCity(scene, script, { renderer = null, timeline = null } = {}) {
  const plan = harvestPlan(script)
  const paper = plan.paper
  const root = new THREE.Group()
  root.name = 'board-city'
  scene.add(root)
  scene.background = BG.clone()
  scene.fog = new THREE.Fog(BG.clone(), 180, 700)
  const M = boardMaterials()
  if (renderer) {
    const pm = new THREE.PMREMGenerator(renderer)
    scene.environment = pm.fromScene(studio(), 0.03).texture
    pm.dispose()
  }
  const marks = storyMarks(timeline)
  const life = makeLife({ root, M, marks })

  // ---------------------------------------------------------------- silkscreen and laser marking (one atlas for every district)
  const atlas = new Atlas(3072) // 2048 filled up once every district had its labels (about 1840 rows in use, December 2026)
  M.decal = new THREE.MeshStandardMaterial({ map: atlas.tex, transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide })
  M.decalGlow = new THREE.MeshBasicMaterial({ map: atlas.tex, transparent: true, depthWrite: false, color: new THREE.Color(1.6, 1.6, 1.6), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  M.decalGlow.userData.glow = true
  const decals = new Build()

  // ---------------------------------------------------------------- the district kit
  const syncs = []
  const updates = []
  const draws = []
  const claims = []
  const builds = []
  const skinCache = new Map()
  const skinBuckets = new Map() // material -> { role, geos } (K.skin), merged after the districts
  const textMat = (map, side = THREE.FrontSide) => {
    const k = `${map.uuid}|${side}`
    if (!skinCache.has(k)) skinCache.set(k, new THREE.MeshStandardMaterial({ map, side, roughness: 0.6, metalness: 0 }))
    return skinCache.get(k)
  }
  const sectionFor = (region) => {
    const k = `section|${region}`
    if (!skinCache.has(k)) {
      const card = region === 'heights' || region === 'edge'
      skinCache.set(k, sectionMat({ mask: card ? '#1b4a8c' : '#1f6e45', top: card ? Y.heights : Y.upper, planes: card ? [Y.heights - 1.1, Y.heights - 2.3, Y.heights - 3.4] : [Y.upper - 1.2, Y.upper - 3.5, Y.lower - 1.2, Y.lower - 3] }))
    }
    return skinCache.get(k)
  }
  const glowWin = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.62, 0.24) })
  glowWin.userData.glow = true
  const redSkin = M.redSoft

  // split a world-space geometry's triangles into buckets by role(tri) (null drops it)
  const _a = new THREE.Vector3()
  const _b = new THREE.Vector3()
  const _c = new THREE.Vector3()
  const _n = new THREE.Vector3()
  const _e1 = new THREE.Vector3()
  const _e2 = new THREE.Vector3()
  const _ctr = new THREE.Vector3()
  function splitTris(geo, role) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const P = g.attributes.position
    const Cc = g.attributes.color
    const UV = g.attributes.uv
    const out = new Map()
    const tri = { center: _ctr, normal: _n, area: 0 }
    for (let i = 0; i + 2 < P.count; i += 3) {
      _a.fromBufferAttribute(P, i)
      _b.fromBufferAttribute(P, i + 1)
      _c.fromBufferAttribute(P, i + 2)
      _e1.subVectors(_b, _a)
      _e2.subVectors(_c, _a)
      _n.crossVectors(_e1, _e2)
      const l = _n.length()
      if (!(l > 1e-9)) continue
      tri.area = l / 2
      _n.multiplyScalar(1 / l)
      _ctr.copy(_a).add(_b).add(_c).multiplyScalar(1 / 3)
      const r = role(tri, i)
      if (!r) continue
      if (!out.has(r)) out.set(r, { p: [], n: [], c: [], uv: [] })
      const B = out.get(r)
      for (let v = 0; v < 3; v++) {
        B.p.push(P.getX(i + v), P.getY(i + v), P.getZ(i + v))
        B.n.push(_n.x, _n.y, _n.z)
        if (Cc) B.c.push(Cc.getX(i + v), Cc.getY(i + v), Cc.getZ(i + v))
        if (UV) B.uv.push(UV.getX(i + v), UV.getY(i + v))
      }
    }
    const geos = new Map()
    for (const [r, B] of out) {
      const ng = new THREE.BufferGeometry()
      ng.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3))
      ng.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3))
      if (B.c.length) ng.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3))
      if (B.uv.length) ng.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2))
      ng.computeBoundingSphere()
      geos.set(r, ng)
    }
    return geos
  }
  // a plan triangle lying on the walking surface (the board slab replaces it)
  const onGround = (tri) => tri.normal.y > 0.9 && Math.abs(tri.center.y - groundY(tri.center.x, tri.center.z)) < 0.2
  // the default role of a plan static's triangle
  function skinRole(mat, tri) {
    if (/^cut/.test(mat)) return 'section'
    if (/^text/.test(mat)) return 'text'
    if (/^(glow|outline)/.test(mat)) return null
    if (/^(win|sash)/.test(mat)) return 'window'
    if (/^red/.test(mat)) return 'red'
    if (tri.normal.y > 0.8) return /^slate/.test(mat) ? 'lid' : 'top'
    return 'body'
  }

  const K = {
    THREE,
    root,
    plan,
    paper,
    M,
    life,
    marks,
    Y,
    Z,
    LIFTS,
    BOARD,
    regionOf,
    groundY,
    anchor: (n) => paper.anchor(n),
    facing: (n) => paper.facing(n),
    // plan objects (by name or predicate) a district draws itself: not mirrored
    claim: (p) => claims.push(typeof p === 'string' ? (o) => o.name === p : p),
    // fn() after the twins are synced, every render (the director has set the plan)
    onSync: (fn) => syncs.push(fn),
    // fn(state) in city.update, after the plan's update
    onUpdate: (fn) => updates.push(fn),
    // fn(t, sys, camera) every render, after life.draw
    onDraw: (fn) => draws.push(fn),
    // a pcb Build for a district's static parts; merged into meshes at the end
    build(opts = {}) {
      const b = new Build()
      builds.push([b, opts])
      return b
    },
    // silkscreen / laser marking decals (one atlas, one draw call)
    silk(s, x, y, z, h, o = {}) {
      return decal(decals, 'decal', atlas.text(s, { px: o.px || 88, font: o.font || FONTS.silk, fg: o.fg || '#e4e4da', weight: o.weight || 700, track: o.track || 0 }), x, y, z, h, o)
    },
    laser(s, x, y, z, h, o = {}) {
      return decal(decals, 'decal', atlas.text(s, { px: o.px || 80, font: o.font || FONTS.laser, fg: o.fg || '#b2b4b8', weight: o.weight || 600 }), x, y, z, h, o)
    },
    atlas,
    // The skin for one region of the plan's statics. drop(center, tri) -> true
    // removes a triangle (a district built its own); role(mat, tri) -> a role
    // overrides skinRole. Ground-level up faces are always dropped. Returns the
    // [{ role, geometry, material }] it made; the city merges every region's
    // skin by material into one mesh each after the districts are built.
    skin(region, { drop = null, role = null, name = region } = {}) {
      const made = []
      for (const st of plan.statics) {
        const mat = st.mat
        const geos = splitTris(st.geometry, (tri) => {
          if (regionOf(tri.center) !== region) return null
          if (onGround(tri) && !/^text/.test(mat)) return null
          if (drop && drop(tri.center, tri)) return null
          return (role && role(mat, tri)) || skinRole(mat, tri)
        })
        for (const [r, g] of geos) {
          let material
          if (r === 'text') material = st.material?.map ? textMat(st.material.map, st.material.side) : M.skinTop
          else if (r === 'section') material = sectionFor(region)
          else if (r === 'window') material = glowWin
          else if (r === 'red') material = redSkin
          else if (r === 'lid') material = M.skinLid
          else if (r === 'top') material = M.skinTop
          else if (r === 'body') material = g.attributes.color ? M.skinBody : M.epoxy
          else material = M[r] || M.epoxy
          if (material !== M.skinBody) g.deleteAttribute('color')
          if (!material.map) g.deleteAttribute('uv')
          // merged per material across every region at the end (one draw call each)
          if (!skinBuckets.has(material)) skinBuckets.set(material, { role: r, geos: [] })
          skinBuckets.get(material).geos.push(g)
          made.push({ role: r, geometry: g, material })
        }
      }
      return made
    },
    splitTris,
  }

  // ---------------------------------------------------------------- districts
  const D = {
    heights: buildHeights(K),
    edge: buildEdge(K),
    kernel: buildKernel(K),
    yard: buildYard(K),
    harbour: buildHarbour(K),
  }
  for (const d of Object.values(D)) {
    if (d?.update) updates.push(d.update)
    if (d?.draw) draws.push(d.draw)
    if (d?.sync) syncs.push(d.sync)
  }
  // every district's Builds pooled into one mesh per material for the whole board: the districts'
  // Builds span their districts anyway, and with five districts plus the life a per-Build merge
  // cost about 120 draw calls in the wide (December 2026 assembly).
  // The shadow pass draws depth only, so every static caster (the pooled Builds and the skin, all
  // world-space and never moved) goes into depth proxies (one per shadow side and 200 m tile)
  // drawn only in the key light's shadow pass, and the visible meshes pool by material alone
  // (casting or not): about 70 fewer draw calls in every frame, the same depth (QA, December 2026).
  const casterGeos = new Map() // shadow side and tile -> { side, geos: [position-only geometries] }
  const FLIP = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }
  // in 200 m tiles, so the key light's narrowed frustum (focusShadow) still culls the far board
  const TILE = 200
  const addCaster = (g, material) => {
    const side = material.shadowSide ?? FLIP[material.side]
    if (!g.boundingSphere) g.computeBoundingSphere()
    const c = g.boundingSphere.center
    const tile = `${side}|${Math.floor(c.x / TILE)},${Math.floor(c.z / TILE)}`
    const p = new THREE.BufferGeometry()
    p.setAttribute('position', g.attributes.position)
    if (g.index) p.setIndex(g.index)
    else p.setIndex([...Array(g.attributes.position.count).keys()])
    if (!casterGeos.has(tile)) casterGeos.set(tile, { side, geos: [] })
    casterGeos.get(tile).geos.push(p)
  }
  const shadowProxies = []
  const pooled = new Build()
  for (const [b, o] of builds) {
    for (const [key, list] of b.b) {
      if (!pooled.b.has(key)) pooled.b.set(key, [])
      const m = M[key]
      const casts = o.shadows !== false && m && !m.transparent && !m.userData.glow
      for (const g of list) {
        pooled.b.get(key).push(g)
        if (casts) addCaster(g, m)
      }
    }
  }
  for (const m of pooled.meshes(M, { shadows: false })) {
    m.name = `board:build:${m.name}`
    root.add(m)
  }
  for (const [material, { role, geos }] of skinBuckets) {
    const g = mergeGeometries(geos, false)
    if (!g) throw new Error(`board skin: cannot merge the ${role} skin (mismatched attributes)`)
    g.computeBoundingSphere()
    const m = new THREE.Mesh(g, material)
    m.name = `board:skin:${role}`
    m.matrixAutoUpdate = false
    m.castShadow = false
    m.receiveShadow = true
    if (!material.userData?.glow && role !== 'text') addCaster(g, material)
    root.add(m)
  }
  // a tile with little in it is not worth its own draw: one leftover proxy per side takes those
  const tris = (geos) => geos.reduce((n, g) => n + g.index.count / 3, 0)
  for (const [tile, T] of [...casterGeos]) {
    if (tile.endsWith('|rest') || tris(T.geos) >= 8000) continue
    const rest = `${T.side}|rest`
    if (!casterGeos.has(rest)) casterGeos.set(rest, { side: T.side, geos: [] })
    casterGeos.get(rest).geos.push(...T.geos)
    casterGeos.delete(tile)
  }
  for (const [tile, { side, geos }] of casterGeos) {
    const g = mergeGeometries(geos, false)
    g.computeBoundingSphere()
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: FLIP[side], shadowSide: side }))
    m.name = `board:shadow-proxy:${tile}`
    m.matrixAutoUpdate = false
    m.visible = false // shown only for the shadow pass (shadowProxies below)
    m.castShadow = true
    m.receiveShadow = false
    root.add(m)
    shadowProxies.push(m)
  }
  if (decals.b.size) for (const m of decals.meshes(M, { shadows: false })) root.add(m)
  life.finish()

  // ---------------------------------------------------------------- lights
  // The pcb take's macro studio: a warm key from the softbox (with the shadow),
  // a cool rim, and a soft top fill that holds the cast's faces against the
  // LED pools. The key's shadow frustum follows focusShadow (the director's
  // shadowAt), reset to the wide every update, like the default sky.
  const hemi = new THREE.HemisphereLight('#9fb8d8', '#0d120e', 0.45)
  const key = new THREE.DirectionalLight('#ffe2bc', 4.2)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.04
  // the static casters' depth proxies exist for the shadow pass only. three r160 has no
  // shadow-only flag (its shadow pass tests layers against the film camera), so they stay hidden
  // through the film camera's object pass (scene.onBeforeRender hides them) and are shown when
  // the shadow pass sets up the key light's frustum, which runs after that pass has been listed
  const keyUpdate = key.shadow.updateMatrices.bind(key.shadow)
  key.shadow.updateMatrices = (light, vp) => {
    for (const m of shadowProxies) m.visible = true
    keyUpdate(light, vp)
  }
  const sc = key.shadow.camera
  sc.near = 10
  sc.far = 1200
  const rim = new THREE.DirectionalLight('#8fb8ff', 1.6)
  rim.position.set(110, 95, -120)
  const fill = new THREE.DirectionalLight('#d8e4ff', 0.9)
  fill.position.set(20, 200, 40)
  root.add(hemi, key, key.target, rim, fill)
  const KEY_DIR = new THREE.Vector3(-60, 120, 130).normalize()
  const focus = { center: new THREE.Vector3(0, 20, -40), r: 250 }
  const sky = {
    key,
    hemi,
    rim,
    fill,
    focus(center, r) {
      focus.center.copy(center)
      focus.r = r
      sky.applyShadow()
    },
    applyShadow() {
      key.target.position.copy(focus.center)
      key.position.copy(focus.center).addScaledVector(KEY_DIR, 500)
      sc.left = -focus.r
      sc.right = focus.r
      sc.top = focus.r
      sc.bottom = -focus.r
      sc.updateProjectionMatrix()
      key.target.updateMatrixWorld()
    },
  }
  sky.applyShadow()

  // ---------------------------------------------------------------- backdrop: the studio beyond the bench
  {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1800, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uFog: { value: BG.clone() } },
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 uFog; varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(uFog, uFog * 0.3, smoothstep(0.02, 0.45, h)), 1.0); }',
      }),
    )
    dome.name = 'board:dome'
    dome.renderOrder = -10
    dome.frustumCulled = false
    root.add(dome)
  }

  // ---------------------------------------------------------------- mirrors: board twins of the plan's moving props
  const claimed = (o) => claims.some((p) => p(o))
  const twinMats = new Map()
  const twinMat = (src, mesh) => {
    if (src.isShaderMaterial || src.isLineBasicMaterial || src.isPointsMaterial || src.isSpriteMaterial) return null
    if (src.map) return { mat: textMat(src.map, src.side), shadow: false }
    if (mesh.geometry.attributes.color && src.vertexColors) return { mat: M.skinBody, shadow: false }
    if (!src.color) return null
    if (src.isMeshBasicMaterial) {
      const m = new THREE.MeshBasicMaterial({ side: src.side, transparent: src.transparent, depthWrite: src.depthWrite })
      m.userData.glow = true
      return { mat: m, shadow: false, live: () => { m.color.copy(src.color); m.opacity = src.opacity } }
    }
    // a plain lit prop: its colour and finish, as a board part
    const k = `${src.uuid}`
    if (!twinMats.has(k)) {
      const m = new THREE.MeshStandardMaterial({ side: src.side, transparent: src.transparent, depthWrite: src.depthWrite, metalness: src.metalness ?? 0, roughness: src.roughness ?? 0.6 })
      twinMats.set(k, m)
    }
    const m = twinMats.get(k)
    return { mat: m, shadow: false, live: () => { m.color.copy(src.color); m.opacity = src.opacity } }
  }
  const mirrors = makeMirrors(paper, root, { claimed, twinMat, instanced: (o) => !/streak/.test(o.name) })
  syncs.unshift(mirrors.sync)
  syncs.push(boardProps(scene))
  plan.release()

  // ---------------------------------------------------------------- per render: twins, life, fog reach
  let lastState = null
  const prevSBR = scene.onBeforeRender
  const FOG_C = new THREE.Vector3(0, 20, -50)
  // debug: ?boardcam=x,y,z,tx,ty,tz[,fov] holds the lens on a free camera (stills of the board)
  const CAMQ = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('boardcam') : null
  const camQ = CAMQ ? CAMQ.split(',').map(Number) : null
  scene.onBeforeRender = function (renderer, sc2, camera, rt) {
    prevSBR?.call(this, renderer, sc2, camera, rt)
    for (const m of shadowProxies) m.visible = false
    if (camQ && camera.isPerspectiveCamera && camQ.length >= 6) {
      camera.position.set(camQ[0], camQ[1], camQ[2])
      camera.up.set(0, 1, 0)
      camera.lookAt(camQ[3], camQ[4], camQ[5])
      if (camQ[6]) camera.fov = camQ[6]
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    for (const fn of syncs) fn()
    if (lastState) {
      // the alarm as the plan and the director left it this frame
      const traffic = liftTraffic()
      city.sys = life.sys(lastState, { alarm: clamp01(U.uAlarm.value), traffic })
      life.draw(lastState.t, city.sys, camera)
      for (const fn of draws) fn(lastState.t, city.sys, camera)
    }
    // WebGLRenderer updated world matrices before this hook; bring the board's up to date
    root.updateMatrixWorld()
    const k = Math.max(1, camera.position.distanceTo(FOG_C) / 210)
    if (sc2.fog) {
      sc2.fog.near = 180 * k * city.fogScale
      sc2.fog.far = 700 * k * city.fogScale
    }
  }
  function liftTraffic() {
    let s = 0
    for (const L of LIFTS) {
      const l = paper.lift(L.n)
      const u = clamp01((l.cagePos().y - l.bottom.y) / Math.max(1e-3, l.top.y - l.bottom.y))
      s += 4 * u * (1 - u)
    }
    return clamp01((s / LIFTS.length) * 3)
  }

  // ---------------------------------------------------------------- the API: the plan's, with the look swapped
  const city = Object.create(paper)
  Object.assign(city, {
    fogScale: 1,
    root,
    plan,
    districts: D,
    life,
    sys: null,
    mirrors,
    async ready() {
      await paper.ready?.()
      return true
    },
    update(state) {
      lastState = state
      paper.update(state)
      // the shadow frustum back to the wide (the director narrows it after)
      focus.center.set(0, 20, -40)
      focus.r = 250
      sky.applyShadow()
      for (const fn of updates) fn(state)
    },
    focusShadow: (center, r = 40) => sky.focus(center, r),
    keyLight: key,
    rimLight: rim,
    sky,
  })
  // debug / probes (tools): the board's per-pool counts and triangle estimate
  if (typeof window !== 'undefined') window.__board = { city, life, plan: () => plan, counts: () => life.counts(), tris: () => life.tris() }
  return city
}
