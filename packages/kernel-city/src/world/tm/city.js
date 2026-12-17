// KERNEL CITY in TEXT MODE: the film city rebuilt out of the text console
// (the "Text Mode" setting take, world/sets/textmode/), selected by
// ?world=textmode (film.js). Same layout, same API as world/city.js:
//
//   buildTmCity(scene, script) -> {
//     root, ready(), update(state),
//     district(id), anchor(name), anchors, facing(name),
//     lift(n) -> { top, bottom, set(u), cagePos(u), n, name, x }, lifts(),
//     sign(name) -> { root, set({ up, wire, text }), pos, board },
//     house(key) -> { root, door, plaquePos, roofTop, set({ lit, fold, plaque }) },
//     turnstile(i), ringBuffer, bell(key), crane, tiles, orphanList,
//     focusShadow(center, r), route(a, b, cx), groundY, clockTime, kernelLit,
//     keyLight, sky, fogScale, Y, Z
//   }
//
// How it keeps the layout: world/tm/plan.js builds the default city once,
// off-screen, and keeps its API object as the PLAN. Every positional answer
// and every piece of story state is the plan's, so scenes drive this city
// unchanged (the returned object inherits the plan's API). What this file and
// the district files add is the LOOK, three ways:
//
//   1. district builders (tm/heights.js, tm/kernel.js, tm/yard.js) build the
//      Text Mode geometry of their ground: cell screens, TUI windows, the
//      syscall-table cliff, the symbol-table floor, the ≈ sea ...
//   2. the cell SKIN: the plan's static geometry that a district hasn't
//      replaced yet, recoloured as ANSI cell fills (kit.js skinGeometry), so
//      every wall a camera expects is there from day one;
//   3. MIRRORS: the plan's moving props (hero houses folding, signposts
//      rising, wires, the crane, bells, ships, clocks, plaques, the ring
//      buffer band, the departures board) are drawn by Text Mode twins that
//      copy the plan objects' transforms and state every frame (sync, run
//      from scene.onBeforeRender, i.e. after the director has set them).
//      A district can claim(pred) a plan object to draw it itself instead.
//   Lifts are drawn here (cursor-block cages; one draw call for all 35).
//
// Determinism: update(state) runs the plan's update (which resets every live
// prop to its story default for this moment, then the director overrides
// with set() on the very same objects); the twins read only that state.
// Nothing reads the wall clock; TU.* come from state.t.
import * as THREE from 'three'
import { harvestPlan } from './plan.js'
import { Sheet, VGA, tick, skinGeometry, skinMaterial, quantMaterial, plateMaterial, inkOf, R0, CellAtlas } from './kit.js'
import { Y, Z, LIFTS, CAGE } from '../city/layout.js'
import { buildHeights } from './heights.js'
import { buildKernel } from './kernel.js'
import { buildYard } from './yard.js'
import { buildRisers } from './kernel.walls.js'
import { consoleProps } from './props.js'

export function regionOf(c) {
  if (c.z < Z.edge - 0.25 || (c.y > Y.heights - 0.3 && c.z < Z.edge + 1.6)) return 'heights'
  if (c.x < -165.5 && c.z > Z.edge && c.z < 21) return 'yard'
  return 'kernel'
}

export function buildTmCity(scene, script) {
  const plan = harvestPlan(script)
  const paper = plan.paper
  const root = new THREE.Group()
  root.name = 'tm-city'
  scene.add(root)
  scene.background = new THREE.Color(0x000000)
  scene.fog = new THREE.Fog(0x000000, 140, 460)
  // the ASCII cast's mood (world/ascii/mood.js): the console is black in every
  // scene, so tell the cast which scenes are night: the film's night scenes,
  // from this table only. (The clockwork sky's LOOKS give almost every look a
  // night >= 0.6, morning and wet included, so its look.night no longer says
  // "night"; reading it dimmed the cast in the day scenes.)
  const NIGHT = { cold_open: 1, tag: 0.85 }
  scene.userData.asciiMood = (state) => {
    const v = NIGHT[state?.scene?.id] || 0
    // gain: the cast's whites under the CRT bloom threshold (post-tm.js 0.92)
    return { night: v >= 0.5 ? 0.75 * v : 0, gain: 0.86 }
  }

  // ---------------------------------------------------------------- the district kit
  const sheets = []
  const syncs = []
  const updates = []
  const claims = []
  const skinMat = skinMaterial()
  const quantCache = new Map()
  const quantFor = (map, side) => {
    const k = `${map.uuid}|${side}`
    // the enamel plate atlas (plan.plateMaps) has its own palette (kit.js PLATE_INKS)
    if (!quantCache.has(k)) quantCache.set(k, plan.plateMaps.has(map) ? plateMaterial(map, side) : quantMaterial(map, { side }))
    return quantCache.get(k)
  }
  // a mesh's triangles whose centre passes keep(center, tri), all attributes kept
  function filterTris(geo, keep) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const P = g.attributes.position
    const keepIdx = []
    const c = new THREE.Vector3()
    const a = new THREE.Vector3()
    for (let i = 0; i + 2 < P.count; i += 3) {
      c.fromBufferAttribute(P, i)
      c.add(a.fromBufferAttribute(P, i + 1)).add(a.fromBufferAttribute(P, i + 2)).multiplyScalar(1 / 3)
      if (keep(c, i)) keepIdx.push(i)
    }
    if (!keepIdx.length) return null
    const out = new THREE.BufferGeometry()
    for (const [name, attr] of Object.entries(g.attributes)) {
      const n = attr.itemSize
      const arr = new Float32Array(keepIdx.length * 3 * n)
      keepIdx.forEach((i, k) => {
        for (let v = 0; v < 3; v++) for (let j = 0; j < n; j++) arr[(k * 3 + v) * n + j] = attr.getComponent(i + v, j)
      })
      out.setAttribute(name, new THREE.BufferAttribute(arr, n))
    }
    out.computeBoundingSphere()
    return out
  }
  const K = {
    THREE,
    root,
    plan,
    paper,
    Y,
    Z,
    LIFTS,
    regionOf,
    anchor: (n) => paper.anchor(n),
    facing: (n) => paper.facing(n),
    sheet(name, cols, rows, opts) {
      const s = new Sheet(name, cols, rows, opts)
      sheets.push(s)
      return s
    },
    onSync: (fn) => syncs.push(fn),
    onUpdate: (fn) => updates.push(fn),
    // plan objects (by name or predicate) a district draws itself: not mirrored
    claim: (p) => claims.push(typeof p === 'string' ? (o) => o.name === p : p),
    // the cell skin for one region of the plan's static geometry.
    // drop(center, tri) -> true removes a triangle (a district has built its own)
    // 'cut' walls (terrace risers, flanks) become the kernel's hexdump risers
    // (kernel.walls.js) instead of blank skinned windows; risers: a Sheet to
    // draw their cyan lip rules on (unbuilt yet), or null for none.
    skin(region, { drop = null, name = region, risers = null } = {}) {
      const keepC = (c) => regionOf(c) === region && !(drop && drop(c))
      const made = []
      const cuts = []
      for (const st of plan.statics) {
        const mat = st.mat
        if (/^cut/.test(mat)) {
          const g = filterTris(st.geometry, keepC)
          if (g) cuts.push(g)
          continue
        }
        if (/^text/.test(mat)) {
          const g = filterTris(st.geometry, keepC)
          if (!g) continue
          made.push(new THREE.Mesh(g, quantFor(st.material.map, THREE.FrontSide)))
          continue
        }
        if (/^glow|outline/.test(mat)) continue
        // (the clockwork detail materials never reach here: plan.js keeps them
        // in plan.detail; sash windows and the textured materials' own roles
        // come from the geometry's tmMat in kit.js skinGeometry)
        const opts = { keep: (tri) => keepC(tri.center, tri), window: /^win/.test(mat) }
        if (/^ink/.test(mat)) opts.defaultInk = 'navy'
        const g = skinGeometry(st.geometry, opts)
        if (!g.attributes.position.count) continue
        made.push(new THREE.Mesh(g, skinMat))
      }
      for (const m of made) {
        m.name = `tm:skin:${name}`
        m.matrixAutoUpdate = false
        root.add(m)
      }
      if (cuts.length) {
        const r = buildRisers(K, cuts, risers)
        if (r) r.name = `tm:risers:${name}`
      }
      return made
    },
    skinMat,
    quantFor,
    filterTris,
  }

  // ---------------------------------------------------------------- districts
  const D = {
    heights: buildHeights(K),
    kernel: buildKernel(K),
    yard: buildYard(K),
  }

  // ---------------------------------------------------------------- lifts: cursor-block cages
  // Built once at u = 0; a per-vertex lift index + "moves" flag, and one
  // uniform array of y offsets, put every cage (and the bottom end of its
  // cable) where the plan's lift says. One draw call opaque, one cut-out.
  const LS = new Sheet('lifts', 160, 48, { cutCols: 16, cutRows: 8 })
  const lattice = LS.CA.alloc(12, 4)
  lattice.fill('┼', 'C', null)
  const liftIdx = { G: [], GC: [] }
  const liftMove = { G: [], GC: [] }
  const topPulley = Y.heights + 4.0
  const mark = (geo, key, i, moveFn) => {
    const n = geo.p.length / 3
    const arrI = liftIdx[key]
    const arrM = liftMove[key]
    for (let v = arrI.length; v < n; v++) {
      arrI.push(i)
      arrM.push(moveFn(geo.p[v * 3 + 1]))
    }
  }
  const { w: CW, h: CH, d: CD } = CAGE
  LIFTS.forEach((L, i) => {
    const p0 = paper.lift(L.n).cagePos(0)
    const G = LS.G.at(p0.x, p0.y, p0.z)
    const GC = LS.GC.at(p0.x, p0.y, p0.z)
    const W = LS.S('W')
    const head = LS.scr(CW, 0.5, CW / 14, 0.25, (s) => {
      s.fill(' ', 'k', 'W')
      const lbl = ` ${L.n} `
      const tot = lbl.length + L.name.length
      const c0 = Math.max(0, Math.floor((s.cols - tot) / 2))
      s.put(c0, 0, lbl, 'Y', 'b')
      s.put(c0 + lbl.length, 0, L.name.slice(0, s.cols - lbl.length - c0), 'k', 'W')
      s.fill('▀', 'K', 'W', 0, 1, s.cols, 1)
    })
    const door = LS.scr(1.5, 1.05, 1.5 / 8, 1.05 / 3, (s) => {
      s.fill(' ', 'k', 'c')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'c')
      s.center(1, String(L.n), 'Y', 'b')
    })
    const hw = CW / 2
    const hd = CD / 2
    // floor, header block (number + name, front and back), roof
    G.box(-hw, 0, -hd, hw, 0.2, hd, { all: LS.S('w'), top: LS.S('K') })
    G.box(-hw, CH - 0.5, -hd, hw, CH, hd, { front: head, back: head, all: W, shade: { front: 1, back: 0.9 } })
    G.box(-hw - 0.1, CH, -hd - 0.1, hw + 0.1, CH + 0.2, hd + 0.1, { all: LS.S('w') })
    G.box(-0.3, CH + 0.2, -0.3, 0.3, CH + 0.8, 0.3, { all: LS.S('K') })
    for (const px of [-hw, hw - 0.1]) for (const pz of [-hd, hd - 0.1]) G.box(px, 0.2, pz, px + 0.1, CH - 0.5, pz + 0.1, { all: W })
    // the door plate (the lift's number, cyan on the south door)
    G.box(-0.75, 0.55, hd - 0.02, 0.75, 1.6, hd + 0.02, { front: door, all: LS.S('c') })
    mark(LS.G, 'G', i, () => 1)
    // ┼ lattice walls
    const yB = 0.2
    const yT = CH - 0.5
    GC.quad([-hw, yB, hd], [hw, yB, hd], [hw, yT, hd], [-hw, yT, hd], lattice, 1, [0, 0, 1, 1])
    GC.quad([hw, yB, -hd], [-hw, yB, -hd], [-hw, yT, -hd], [hw, yT, -hd], lattice, 1, [0, 0, 1, 1])
    GC.quad([hw, yB, hd], [hw, yB, -hd], [hw, yT, -hd], [hw, yT, hd], lattice, 0.85, [0, 0, 0.8, 1])
    GC.quad([-hw, yB, -hd], [-hw, yB, hd], [-hw, yT, hd], [-hw, yT, -hd], lattice, 0.85, [0, 0, 0.8, 1])
    mark(LS.GC, 'GC', i, () => 1)
    // the cable: its foot rides the cage roof, its head stays on the pulley
    LS.G.reset()
    const roof0 = p0.y + CH + 0.8
    LS.G.box(p0.x - 0.04, roof0, p0.z - 0.04, p0.x + 0.04, topPulley, p0.z + 0.04, { all: LS.S('K') })
    mark(LS.G, 'G', i, (y) => (y < roof0 + 0.01 ? 1 : 0))
    LS.GC.reset()
  })
  const liftDY = { value: new Float32Array(LIFTS.length) }
  const liftify = (mat, key) => {
    const prev = mat.onBeforeCompile
    mat.onBeforeCompile = (sh, r) => {
      prev?.call(mat, sh, r)
      sh.uniforms.uLiftDY = liftDY
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float aLift; attribute float aMove; uniform float uLiftDY[${LIFTS.length}];`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += aMove * uLiftDY[int(aLift + 0.5)];')
    }
    const pk = mat.customProgramCacheKey?.() || ''
    mat.customProgramCacheKey = () => `${pk}|lift${key}`
  }
  {
    const meshes = LS.build(root)
    for (const key of ['G', 'GC']) {
      const m = meshes[key]
      if (!m) continue
      m.geometry.setAttribute('aLift', new THREE.Float32BufferAttribute(liftIdx[key], 1))
      m.geometry.setAttribute('aMove', new THREE.Float32BufferAttribute(liftMove[key], 1))
      m.material = m.material.clone()
      liftify(m.material, key)
      m.frustumCulled = false
    }
    syncs.push(() => {
      LIFTS.forEach((L, i) => {
        liftDY.value[i] = paper.lift(L.n).cagePos().y - Y.heights
      })
    })
  }

  // ---------------------------------------------------------------- the sky: the boot log, faint and enormous
  {
    const at = new CellAtlas(160, 40)
    const s = at.alloc(160, 40, 0)
    s.fill(' ', 'K', 'k')
    const boot = [
      '[    0.000000] Linux version 6.8.0 (kernel-city) #1 SMP PREEMPT_DYNAMIC',
      '[    0.000000] Command line: root=/dev/nvme0n1p2 ro quiet splash',
      '[    0.004120] BIOS-provided physical RAM map:',
      '[    0.118342] Memory: 16243712K/16777216K available',
      '[    0.412901] smpboot: Allowing 8 CPUs, 0 hotplug CPUs',
      '[    1.214503] nvme nvme0: pci function 0000:01:00.0',
      '[    1.230118] nvme nvme0: 8/0/0 default/read/poll queues',
      '[    1.262277]  nvme0n1: p1 p2',
      '[    2.004410] EXT4-fs (nvme0n1p2): mounted filesystem r/w',
      '[    2.511800] systemd-journald[412]: started',
      '[    3.100042] e1000e 0000:00:1f.6 eth0: link up 1000 Mbps',
    ]
    for (let r = 0; r < 36; r++) {
      s.put(2, r, boot[r % boot.length], 'K', 'k')
      s.put(84, r, boot[(r * 5 + 3) % boot.length], 'K', 'k')
    }
    const tex = at.texture(THREE, R0, { repeat: true })
    tex.repeat.set(-5, 1.6)
    const g = new THREE.CylinderGeometry(900, 900, 700, 96, 1, true)
    const p = g.attributes.position
    const col = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      // legible only near the horizon: the log fades out as it climbs
      const f = 0.2 * Math.pow(Math.max(0, 1 - (p.getY(i) + 350) / 700), 1.6)
      col.set([f, f, f * 1.25], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, fog: false, side: THREE.BackSide, depthWrite: false }))
    m.material.toneMapped = false
    m.position.set(0, 200, -20)
    m.renderOrder = -10
    m.name = 'tm:sky'
    root.add(m)
  }

  // ---------------------------------------------------------------- lights for the cast
  const hemi = new THREE.HemisphereLight(0xb8c4ff, 0x10102a, 1.6)
  const key = new THREE.DirectionalLight(0xffffff, 1.8)
  key.position.set(-120, 300, 260)
  key.target.position.set(0, 20, -40)
  root.add(hemi, key, key.target)
  const sky = {
    key,
    hemi,
    focus(center, r) {
      key.target.position.copy(center)
      key.position.copy(center).add(new THREE.Vector3(-0.35, 1, 0.75).multiplyScalar(300))
      key.target.updateMatrixWorld()
      void r
    },
  }

  // ---------------------------------------------------------------- mirrors: TM twins of the plan's moving props
  // Every plan object outside the merged statics is twinned unless a district
  // claimed it: meshes with paper vertex colours -> cell skin; meshes with a
  // canvas map -> the console quantiser (the canvas keeps being painted by the
  // plan, e.g. a plaque reprinting); plain colour meshes -> nearest VGA ink,
  // live. Shader-material meshes (outlines, rain, the paper sea, the chimney
  // tape), lines, instanced meshes and lights are not twinned.
  const pairs = [] // [planObj, twin, extra]
  const paintHooks = [] // plan meshes whose canvases are painted in onBeforeRender
  const claimed = (o) => claims.some((p) => p(o))
  const twinMat = (src, mesh) => {
    if (!src || src.isShaderMaterial || src.isLineBasicMaterial || src.isPointsMaterial) return null
    if (src.map) return { mat: quantFor(src.map, src.side), live: null }
    if (mesh.geometry.attributes.color && src.vertexColors) return { mat: skinMat, live: null, skin: true }
    if (src.color) {
      const m = new THREE.MeshBasicMaterial({ side: src.side, transparent: src.transparent, depthWrite: src.depthWrite })
      m.toneMapped = false
      const live = () => {
        const [ink] = inkOf(src.color)
        const roles = { paper: 'w', strata: 'w', strata2: 'w', navy: 'b', pink: 'R', teal: 'c', mustard: 'Y', tealDeep: 'c', navyLight: 'K', pinkPale: 'r', bedrock: 'k', night: 'b', kground: 'k', white: 'W', lamp: 'Y', warm: 'Y' }
        m.color.copy(VGA[roles[ink] || 'w'])
        m.opacity = src.opacity
        m.visible = src.visible
      }
      live()
      return { mat: m, live }
    }
    return null
  }
  const skinCache = new Map()
  function twin(o) {
    if (o.isLight || o.isCamera || o.isInstancedMesh || o.isLine || o.isLineSegments || o.isPoints) return null
    if (o.name === 'city' || claimed(o)) return null
    let t
    if (o.isMesh) {
      const tm = twinMat(Array.isArray(o.material) ? o.material[0] : o.material, o)
      if (!tm) return null
      let geo = o.geometry
      if (tm.skin) {
        if (!skinCache.has(geo.uuid)) skinCache.set(geo.uuid, skinGeometry(geo))
        geo = skinCache.get(geo.uuid)
      }
      t = new THREE.Mesh(geo, tm.mat)
      if (o.morphTargetInfluences) {
        t.updateMorphTargets()
        pairs.push([o, t, () => t.morphTargetInfluences && o.morphTargetInfluences && t.morphTargetInfluences.splice(0, o.morphTargetInfluences.length, ...o.morphTargetInfluences)])
      }
      if (tm.live) pairs.push([o, t, tm.live])
      if (o.onBeforeRender && o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) paintHooks.push(o)
      t.renderOrder = o.renderOrder
      t.frustumCulled = o.frustumCulled
    } else t = new THREE.Group()
    t.name = o.name ? `tm~${o.name}` : ''
    t.matrixAutoUpdate = false
    pairs.push([o, t, null])
    for (const c of o.children) {
      const ct = twin(c)
      if (ct) t.add(ct)
    }
    // an empty group twin is pointless
    if (!t.isMesh && !t.children.length) {
      pairs.pop()
      return null
    }
    return t
  }
  const mirrorRoot = new THREE.Group()
  mirrorRoot.name = 'tm:mirrors'
  root.add(mirrorRoot)
  for (const c of [...paper.root.children]) {
    const t = twin(c)
    if (t) mirrorRoot.add(t)
  }
  function syncMirrors() {
    paper.root.updateMatrixWorld(true)
    for (const o of paintHooks) o.onBeforeRender()
    for (const [o, t, extra] of pairs) {
      if (extra) {
        extra()
        continue
      }
      t.matrix.copy(o.matrix)
      t.matrixWorldNeedsUpdate = true
      t.visible = o.visible
    }
  }
  syncs.unshift(syncMirrors)
  // the director's paper props (kit tickets, tapes, strings, scene canvases, the
  // section tint) through the console palette (tm/props.js)
  syncs.push(consoleProps(scene))

  for (const s of sheets) s.build(root)
  plan.release()

  // ---------------------------------------------------------------- per render: sync twins, fog reach
  const prevSBR = scene.onBeforeRender
  const FOG_C = new THREE.Vector3(0, 20, -50)
  scene.onBeforeRender = function (renderer, sc, camera, rt) {
    prevSBR?.call(this, renderer, sc, camera, rt)
    for (const fn of syncs) fn()
    // WebGLRenderer updates the scene's world matrices BEFORE it calls this
    // hook, so the matrices the syncs just set would only reach the next
    // render (a bare seek would show the twins one frame late). Bring the
    // Text Mode city's world matrices up to date for this render.
    root.updateMatrixWorld()
    const k =Math.max(1, camera.position.distanceTo(FOG_C) / 210)
    if (sc.fog) {
      sc.fog.near = 140 * k * city.fogScale
      sc.fog.far = 460 * k * city.fogScale
    }
  }

  // ---------------------------------------------------------------- the API: the plan's, with the look swapped
  const city = Object.create(paper)
  Object.assign(city, {
    fogScale: 1,
    root,
    plan,
    districts: D,
    async ready() {
      await paper.ready?.()
      return true
    },
    update(state) {
      tick(state.t)
      // the plan resets every live prop to its story default (signs, houses,
      // lifts, bells, crane, tiles, orphan list, the ring buffer's tape); the
      // director then overrides on the same objects
      paper.update(state)
      for (const fn of updates) fn(state)
    },
    focusShadow: (center, r = 40) => sky.focus(center, r),
    keyLight: key,
    sky,
  })
  return city
}
