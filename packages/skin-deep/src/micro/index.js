// src/micro/index.js — WP4 entry points (SPEC §5.17): initMicro(ctx) installs ctx.micro (pinRegion, stats, idle),
// the `brick:` anchor resolver and the cell pick provider; updateMicro / onViewMicro / onFrameMicro drive the brick
// streamer, the particle system (§5.8) and the SC-zoom films.

import {
  Group, DataTexture, RGBAFormat, FloatType, ShaderMaterial, BufferGeometry, Float32BufferAttribute, Mesh, Scene,
  WebGLRenderTarget, NearestFilter, OrthographicCamera,
} from 'three'
import { mulberry32 } from '../core/rng.js'
import { CORE_CHUNKS } from './material.js'
import { MOSAIC_GLSL } from './glsl/lattice.glsl.js'
import { PATHOLOGY_GLSL } from './glsl/pathology.glsl.js'
import * as lat from './lattice.js'
import { CELL, CELL_NAMES, EVENTS, INVENTORY, WOUND_FILL } from '../core/contract.js'
import { val } from '../data/anatomy.js'
import { woundFillAt } from '../core/wound.js'
import { sampleTissue } from '../core/zones.js'
import { layerStackF, layerFromStack } from '../core/layers.js'
import { tissueToWorld } from '../core/tissue.js'
import { createGeometries } from './geometries.js'
import { createCellMaterial } from './material.js'
import { createMicroTex, packMicro } from './zonetex.js'
import { createStreamer, rowWorld } from './bricks.js'
import { STRIDE, OFF } from './writer.js'
import { setGlandCapsules } from './dermis-cells.js'
import { createParticles } from './particles.js'
import { createFilms } from './films.js'
import { createFibrin } from './fibrin.js'
import { visible } from './visibility.js'
import { ulcered } from './pathology.js'

let M = null // module state (one ctx per page)

/** initMicro(ctx): installs ctx.micro. Headless contexts (Node) keep a pure stand-in with real pins. */
export function initMicro(ctx) {
  if (!ctx.renderer || !ctx.scene) {
    if (!ctx.micro) {
      const pins = new Map()
      let seq = 0
      ctx.micro = {
        pinRegion({ center, radius, id } = {}) {
          const k = ++seq
          pins.set(k, { center, radius, id })
          return () => pins.delete(k)
        },
        pins: () => [...pins.values()],
        stats: () => ({ bricks: 0, instances: 0, triangles: 0, particles: 0, pins: pins.size }),
        idle: () => true,
      }
    }
    return
  }
  const geometries = createGeometries(ctx.tier)
  const microTex = createMicroTex()
  const clockU = { value: 0 }
  const material = createCellMaterial(ctx, { uSdmZoneTex: { value: microTex.tex }, uSdmClock: clockU })
  ctx.lod.register(material, 2)
  const group = new Group()
  group.name = 'micro-cells'
  ctx.scene.add(group)
  const streamer = createStreamer(ctx, { material, geometries, group })
  const particles = createParticles(ctx, { microTex, clockU })
  const films = createFilms(ctx)
  createFibrin(ctx)
  M = { ctx, streamer, material, microTex, clockU, particles, films, group, clock: 0, anchorCache: new Map(), centres: new WeakMap() }
  // an (empty) pool exists from boot so the warm-up render compiles the shared cell program (§5.2 step 6). Tier 0
  // skips the L2 warm-up (no cells before the first zoom; §5.2 accepts one hitch there) to keep the SwiftShader boot short.
  if (ctx.tier >= 1) streamer.ensurePool(CELL.corneocyte)

  // §2.10 inventory rows only the bricks realise (WP2-12): intra-epidermal nerve fibre entries (350 /mm^2 over the
  // 1 cm^2 block, drawn in bricks only) and the S. epidermidis microcolonies of the layout
  ctx.inventory.add(INVENTORY.ienf, Math.round(val('ienfEntryPerMm2') * 100))
  ctx.inventory.add(INVENTORY.bacteriaColonies, ctx.layout.bacteriaColonies.length)

  try {
    setGlandCapsules(ctx.capsules?.list?.() ?? [])
  } catch {
    setGlandCapsules([])
  }

  ctx.micro = {
    pinRegion: (p) => streamer.pin(p),
    pins: () => streamer.pins(),
    stats: () => ({
      bricks: streamer.live.size,
      instances: streamer.instances(),
      triangles: streamer.triangles(),
      particles: particles.count(),
      pools: [...streamer.pools.values()].filter((p) => p && p.mesh.count > 0).length,
      queue: streamer.stats.queue,
      fading: streamer.stats.fading,
      generated: streamer.stats.generated,
      regenerated: streamer.stats.regenerated,
      cacheHits: streamer.stats.cacheHits,
      maxGenMs: Math.round(streamer.stats.maxGenMs * 10) / 10,
      pins: streamer.pins().length,
    }),
    idle: () => streamer.idle(!!ctx.frozen),
    /** live instances of a kind (world centres, visible ones only): for check scripts and labels */
    instancesOf: (kind, limit = 2000) => liveInstances(typeof kind === 'string' ? CELL[kind] : kind, limit),
    /** reset counters (check scripts) */
    resetStats() {
      Object.assign(streamer.stats, { generated: 0, regenerated: 0, cacheHits: 0, evicted: 0, maxGenMs: 0, maxGensPerFrame: 0 })
    },
    maxGenPerFrame: () => streamer.stats.maxGensPerFrame,
    /** liveRect(viewportId) -> { x0, y0, x1, y1 } (mm) of the epidermis columns around that viewport's target whose
     * epidermal bricks are all live and fully faded in (the footprint where the cells are guaranteed), or null.
     * Lets WP2 fade the opaque surface out exactly there at cell zoom (SPEC-ERRATA WP2-11 / WP4-12). */
    liveRect: (vpId = 'main') => liveRect(ctx, vpId),
    /** test harness only: admission ignores scenario pins while true (tier 0's cap is otherwise all pins) */
    suspendPins: (b = true) => streamer.suspendPins(!!b),
    /** GPU vs JS parity of sdm_cellMosaic (256 points, RGBA32F render target); 'skipped' without float targets */
    selfTest: () => mosaicSelfTest(ctx),
  }
  ctx.anchors.setResolver('brick', (rest, view) => resolveBrick(rest, view))
  // the tier caps change with the governor and with tier 0's first zoom: re-run admission
  ctx.bus.on(EVENTS.QUALITY_CHANGED, () => streamer.markViewDirty())
  ctx.pick.addProvider((ray, maxT) => pickCells(ray, maxT))
}

/** sdm_cellMosaic on the GPU vs lattice.js cellMosaic at 256 points of the live state (WP4 acceptance 1). */
function mosaicSelfTest(ctx) {
  const r = ctx.renderer
  if (!r.extensions.has('EXT_color_buffer_float')) return { status: 'skipped', reason: 'no EXT_color_buffer_float' }
  const N = 256
  const st = ctx.state
  const pts = new Float32Array(N * 4)
  const mmPerPx = 0.0003
  const rng = mulberry32(4242)
  for (let i = 0; i < N; i++) {
    const x = -4.9 + 9.8 * rng()
    const y = -4.9 + 9.8 * rng()
    const s = layerStackF(x, y, sampleTissue(st, x, y), st)
    const band = i % 4
    const z = band < 2 ? s.zTop - rng() * (s.zTop - s.dej + 0.004) : band === 2 ? s.dermTop - rng() * (s.dermTop - s.dermBot) : s.dermBot - rng() * (s.dermBot - s.satBot)
    pts.set([x, y, z, 0], i * 4)
  }
  const ptsTex = new DataTexture(pts, N, 1, RGBAFormat, FloatType)
  ptsTex.needsUpdate = true
  const mat = new ShaderMaterial({
    uniforms: { ...ctx.uniforms, uPts: { value: ptsTex }, uPx: { value: mmPerPx } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: [...CORE_CHUNKS, MOSAIC_GLSL, PATHOLOGY_GLSL, `
uniform highp sampler2D uPts;
uniform float uPx;
void main() {
  vec3 p = texelFetch(uPts, ivec2(int(gl_FragCoord.x), 0), 0).xyz;
  ZoneF f = sd_sampleZones(p.xy);
  int layer = sd_layerAt(p, sd_layers(p.xy, f));
  vec4 m = sdm_cellMosaic(p, layer, f, uPx);
  vec4 pa = sdm_pathology(p, layer, f); // compiled and run too (overlay must not be NaN)
  gl_FragColor = vec4(m.x, min(m.y, 1000.0), m.z + (pa.a != pa.a ? 100.0 : 0.0), m.w);
}`].join('\n'),
  })
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const mesh = new Mesh(geo, mat)
  mesh.frustumCulled = false
  const scene = new Scene()
  scene.add(mesh)
  const rt = new WebGLRenderTarget(N, 1, { type: FloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter })
  const out = new Float32Array(N * 4)
  const prev = r.getRenderTarget()
  const viewH = ctx.uniforms.uViewH.value
  ctx.uniforms.uViewH.value = 0.05 // a cell-zoom view (the tier-0 mosaic gate is H > 0.5)
  r.setRenderTarget(rt)
  r.render(scene, new OrthographicCamera())
  r.readRenderTargetPixels(rt, 0, 0, N, 1, out)
  r.setRenderTarget(prev)
  ctx.uniforms.uViewH.value = viewH
  rt.dispose()
  geo.dispose()
  mat.dispose()
  ptsTex.dispose()
  let agree = 0
  let cells = 0
  let worst = 0
  const bad = []
  for (let i = 0; i < N; i++) {
    const [x, y, z] = pts.subarray(i * 4, i * 4 + 3)
    const f = sampleTissue(st, x, y)
    const s = layerStackF(x, y, f, st)
    const L = layerFromStack(z, s)
    const j = lat.cellMosaic(x, y, z, L, f, s, mmPerPx, { tier: ctx.tier, viewH: 0.05, h: st.settings?.hypodermisMm ?? 3.5 })
    const g = out.subarray(i * 4, i * 4 + 4)
    if (j[3] >= 0) cells++
    const same = j[3] === Math.round(g[3]) && (j[3] < 0 || (Math.abs(j[0] - g[0]) < 1e-6 && (Math.abs(j[1] - g[1]) < 0.05 || (j[1] > 30 && g[1] > 30)) && Math.abs(j[2] - g[2]) < 0.05))
    if (same) agree++
    else if (bad.length < 4) bad.push({ i, L, js: j.map((v) => +v.toFixed(4)), gl: [...g].map((v) => +v.toFixed(4)) })
    if (j[3] >= 0 && j[3] === Math.round(g[3])) worst = Math.max(worst, Math.min(Math.abs(j[1] - g[1]), 1000))
  }
  return { status: agree >= N * 0.98 && cells > N / 3 ? 'passed' : 'failed', agree, n: N, cells, worstEdgeUm: worst, bad }
}

/** updateMicro(ctx, state, dirty) */
export function updateMicro(ctx, state, dirty) {
  if (!M) return
  packMicro(state, M.microTex.data)
  M.microTex.tex.needsUpdate = true
  if (!dirty || dirty.any || dirty.zones?.length || dirty.wound || dirty.settings) {
    M.streamer.onState(state)
    M.anchorCache.clear()
  }
  // A new view or highlight can change which cells we query, but only a tissue
  // change can move a given instance or make it invisible.
  if (!dirty || dirty.zones?.length || dirty.wound || dirty.settings) M.centres = new WeakMap()
  M.particles.update(state, dirty)
  M.films.update(state, dirty)
}

/** onViewMicro(ctx, view) */
export function onViewMicro(ctx, view) {
  if (!M) return
  M.streamer.markViewDirty()
  M.anchorCache.clear()
  M.films.onView(view)
}

/** onFrameMicro(ctx, dtMs, animT) */
export function onFrameMicro(ctx, dtMs, animT) {
  if (!M) return
  M.clock += Math.min(0.25, Math.max(0, dtMs / 1000))
  const frozen = !!ctx.frozen
  M.clockU.value = frozen ? M.clock + 1e6 : M.clock
  // Include the last frame of a streaming job or fade, even if it becomes
  // idle during frame(). Particle motion runs independently of playback.
  if (!M.streamer.idle(frozen) || (!frozen && M.particles.count())) ctx.loop.invalidate()
  M.streamer.frame(M.clock, frozen)
  // (FF) a brick placed or evicted changes which instances the `brick:` anchors can find: an anchor resolved while the
  // view's bricks were still streaming had fallen back to a far pinned brick and stayed cached (a label pinned to a
  // cell 0.5 mm away, or a ghost)
  const sts = M.streamer.stats
  const sig = `${M.streamer.live.size}|${sts.generated}|${sts.regenerated}|${sts.evicted}`
  if (sig !== M.liveSig) {
    M.liveSig = sig
    M.anchorCache.clear()
  }
  M.particles.frame(dtMs, animT)
  M.films.frame()
}

// A single label can scan the same brick for its primary anchor, several
// alternate slices and the nearest visible fallback. Memoize the layer and
// visibility calculation, including nulls. Regenerated bricks get fresh writer
// objects, and evicted ones can be collected without a separate cleanup pass.
function instanceWorld(kd, i) {
  let points = M.centres.get(kd)
  if (!points) M.centres.set(kd, (points = new Array(kd.n)))
  if (points[i] === undefined) points[i] = computeWorld(kd, i)
  return points[i]
}

function computeWorld(kd, i) {
  const st = M.ctx.state
  const d = kd.data
  const o = i * STRIDE
  if (d[o + OFF.M] === 0 && d[o + OFF.M + 1] === 0 && d[o + OFF.M + 2] === 0) return null
  const x = d[o + OFF.T]
  const y = d[o + OFF.T + 1]
  const f = sampleTissue(st, x, y)
  const s = layerStackF(x, y, f, st)
  if (!visible(d, o, f, s)) return null
  const mode = d[o + OFF.T + 3]
  const p = mode >= 20 && mode < 40 ? rowWorld(mode - 20, d[o + OFF.T + 2], f, s, x, y) : M.streamer.worldOf(kd, i, f)
  const kind = d[o + OFF.D]
  if (p && (kind === CELL.fibrin || (st.wound && (kind === CELL.collagen || kind === CELL.elastic || kind === CELL.oxytalan)))) {
    const fill = woundFillAt(p[0], p[1], p[2], st)
    if (kind === CELL.fibrin ? fill !== WOUND_FILL.CLOT :
        (fill === WOUND_FILL.CAVITY || fill === WOUND_FILL.CLOT || fill === WOUND_FILL.CRUST)) return null
  }
  if (p && p[2] > s.dej && ulcered(st, p[0], p[1])) return null // epidermis lost over an ulcerated tumour
  return p
}

function bricksByDistance(T) {
  return [...M.streamer.live.values()]
    .map((b) => {
      const cx = -5 + (b.ix + 0.5) * 0.1
      const cy = -5 + (b.iy + 0.5) * 0.1
      return { b, d: Math.hypot(cx - T[0], cy - T[1]) }
    })
    .sort((a, b) => a.d - b.d)
}

/** Visible live instances of a kind: [{ point, brick }] (bounded). */
function liveInstances(kind, limit) {
  const res = []
  for (const b of M.streamer.live.values()) {
    const kd = b.centres.get(kind)
    if (!kd) continue
    for (let i = 0; i < kd.n && res.length < limit; i++) {
      const p = instanceWorld(kd, i)
      if (p) res.push({ point: p.slice(), brick: b.id })
    }
  }
  return res
}

/** brick:<cellKind> -> nearest live, visible instance of that kind to the viewport target (§5.9). */
function liveRect(ctx, vpId) {
  const vp = ctx.viewports?.[vpId]
  if (!vp || !vp.active) return null
  const S = M.streamer
  const ok = (ix, iy) => {
    const b = S.live.get(iy * 128 + ix) // epidermis slab id 0: (0 * 128 + iy) * 128 + ix
    return !!b && (ctx.frozen || M.clock - b.birth >= 0.25)
  }
  const ix0 = Math.floor((vp.target[0] + 5) / 0.1)
  const iy0 = Math.floor((vp.target[1] + 5) / 0.1)
  if (!ok(ix0, iy0)) return null
  let r = 0
  for (; r < 20; r++) {
    let ring = true
    for (let d = -(r + 1); d <= r + 1 && ring; d++) {
      ring = ok(ix0 + d, iy0 - r - 1) && ok(ix0 + d, iy0 + r + 1) && ok(ix0 - r - 1, iy0 + d) && ok(ix0 + r + 1, iy0 + d)
    }
    if (!ring) break
  }
  return { x0: -5 + (ix0 - r) * 0.1, y0: -5 + (iy0 - r) * 0.1, x1: -5 + (ix0 + r + 1) * 0.1, y1: -5 + (iy0 + r + 1) * 0.1 }
}

/** §3.3 label refs that name a group of kinds rather than one CELL kind. */
const BRICK_ALIAS = Object.freeze({ eccrine: ['eccrineClear', 'eccrineDark', 'myoepithelial'], bacteria: ['bacteriaCoccus', 'bacteriaRod'] })

function resolveBrick(rest, view) {
  if (BRICK_ALIAS[rest]) {
    const T = view?.target ?? M.ctx.viewports?.main?.target ?? [0, 0, 0]
    let best = null
    for (const k of BRICK_ALIAS[rest]) {
      const p = resolveBrick(k, view)
      if (p && (!best || Math.hypot(p[0] - T[0], p[1] - T[1], p[2] - T[2]) < Math.hypot(best[0] - T[0], best[1] - T[1], best[2] - T[2]))) best = p
    }
    return best
  }
  const kind = CELL[rest]
  if (kind === undefined) {
    if (!CELL_NAMES.includes(rest)) throw new Error(`anchors: unknown cell kind 'brick:${rest}'`)
    return null
  }
  const T = view?.target ?? M.ctx.viewports?.main?.target ?? [0, 0, 0]
  const plane = cutPlaneAt(T)
  const key = `${kind}|${T.map((v) => Math.round(v * 200)).join(',')}|${plane ? `${plane.k}:${plane.c}` : ''}`
  if (M.anchorCache.has(key)) return M.anchorCache.get(key)
  // (FF) a target on a cut face (block side or microtome cap): the nearest instance that the face actually slices, at
  // the point where it is cut, so the label pin sits on the drawn slice (a melanocyte's clear cell, a mast cell)
  // instead of on a neighbour in front of a cell buried a few um behind the face
  const onFace = plane ? slicedNearest(kind, T, plane) : null
  if (onFace) {
    M.anchorCache.set(key, onFace)
    return onFace
  }
  let best = null
  let bestD = Infinity
  let checks = 0
  for (const { b, d } of bricksByDistance(T)) {
    if (d - 0.08 > bestD || checks > 600) break
    const kd = b.centres.get(kind)
    if (!kd) continue
    // nearest candidates first by their stored xy
    const order = []
    for (let i = 0; i < kd.n; i++) order.push([Math.hypot(kd.data[i * STRIDE + OFF.T] - T[0], kd.data[i * STRIDE + OFF.T + 1] - T[1]), i])
    order.sort((a, c) => a[0] - c[0])
    for (const [dxy, i] of order) {
      if (dxy > bestD || checks > 600) break
      checks++
      const p = instanceWorld(kd, i)
      if (!p) continue
      const dd = Math.hypot(p[0] - T[0], p[1] - T[1], p[2] - T[2])
      if (dd < bestD) {
        bestD = dd
        best = p
      }
    }
  }
  M.anchorCache.set(key, best)
  return best
}

/** (FF) The cut plane a point lies on within `tol` mm (the microtome cap first, then the block side faces):
 * { k: axis index 0 (x) | 1 (y), c: plane coordinate } or null. */
function cutPlaneAt(T, tol = 0.06) {
  const mt = M.ctx.display?.microtome ?? null
  if (mt && mt.pos > -5 && mt.pos < 5) {
    const k = mt.axis === 'y' ? 1 : 0
    if (Math.abs(T[k] - mt.pos) < tol) return { k, c: mt.pos }
  }
  for (const k of [0, 1]) for (const c of [-5, 5]) if (Math.abs(T[k] - c) < tol) return { k, c }
  return null
}

/** (FF) Where the plane slices instance i of a kind block, or null when it does not cut through the body (an
 * ellipsoid at >= ~85 % of its widest slice): ellipsoids by their section centre (A A^T n), fibres by the point where they cross the plane, row
 * cells when their own Voronoi cell of the row lattice holds the projected centre (what the face mosaic draws). */
function sliceOf(kd, i, plane, kind) {
  const d = kd.data
  const o = i * STRIDE
  const p = instanceWorld(kd, i)
  if (!p) return null
  const { k, c } = plane
  const mode = d[o + OFF.T + 3]
  if (mode >= 40) {
    const st = M.ctx.state
    const A = tissueToWorld([d[o + OFF.T], d[o + OFF.T + 1], d[o + OFF.T + 2]], mode - 40, null, st)
    const B = tissueToWorld([d[o + OFF.T2], d[o + OFF.T2 + 1], d[o + OFF.T2 + 2]], d[o + OFF.T2 + 3], null, st)
    const r = Math.hypot(d[o], d[o + 1], d[o + 2])
    const da = A[k] - c
    const db = B[k] - c
    let t
    if (da * db <= 0) t = Math.abs(da - db) > 1e-12 ? da / (da - db) : 0.5
    else if (Math.min(Math.abs(da), Math.abs(db)) < 0.5 * r) t = Math.abs(da) < Math.abs(db) ? 0 : 1
    else return null
    const q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]
    q[k] = c
    return q
  }
  if (mode >= 20 && mode < 40) {
    const layer = mode - 20
    const row = Math.round(d[o + OFF.T + 2])
    const { a, S } = lat.rowLattice(layer, row)
    const q = [...p]
    q[k] = c
    const nb = lat.nearest2(a, S, q[0], q[1])
    // (instance xy is stored as float32: ~0.5 nm at |y| = 5; sites are >= 9 um apart)
    if (Math.abs(nb.site.x - d[o + OFF.T]) > 1e-5 || Math.abs(nb.site.y - d[o + OFF.T + 1]) > 1e-5 || nb.edge < 1.5) return null
    // (LM) the face must cut what the label names: a keratinocyte's nucleus near its middle (the pin sat on cytoplasm
    // of cells whose nucleus lay off the face; the 'DNA damage marker' pin needs a nucleus that carries the marks), a
    // Langerhans cell's body (the face draws it as its own body, lattice.js rowCellAt)
    const dk = Math.abs(p[k] - c) / 0.001
    if (kind === CELL.langerhans) {
      if (dk > 0.6 * lat.LC_BODY_UM[0]) return null
      const st = M.ctx.state
      const f = sampleTissue(st, q[0], q[1])
      if (lat.lcBelow(row, d[o + OFF.T], d[o + OFF.T + 1], lat.mosaicFields(f))) return null // not drawn on the face
      q[2] = lat.lcBody(row, layerStackF(q[0], q[1], f, st)).cz // the body's height (lattice.js lcBody)
    } else {
      const nu = lat.NUCLEUS[kind]
      if (nu && dk > 0.55 * nu[0]) return null
    }
    return q
  }
  // (LM) the melanocyte's instance is a 60 um star: the face draws its 9 um body, so the face must cut that body
  if (kind === CELL.melanocyte) {
    if (Math.abs(p[k] - c) / 0.001 > 0.6 * lat.MEL_BODY_UM) return null
    const q = [...p]
    q[k] = c
    return q
  }
  // ellipsoid: columns of the instance matrix are its semi-axis vectors (mm); Sigma = A A^T
  const col = (j) => [d[o + 4 * j], d[o + 4 * j + 1], d[o + 4 * j + 2]]
  const C = [col(0), col(1), col(2)]
  const sig = [0, 1, 2].map((r) => C.reduce((acc, v) => acc + v[r] * v[k], 0)) // Sigma[:, k]
  const skk = sig[k]
  if (!(skk > 0)) return null
  const dk = c - p[k]
  if (dk * dk > 0.3 * skk) return null // the section is at least ~85 % as wide as the widest slice
  // an elongated cell (fibroblast spindle) is recognisable only when cut along: its long axis within ~35 deg of the plane
  const lens = C.map((v) => Math.hypot(v[0], v[1], v[2]))
  const iL = lens.indexOf(Math.max(...lens))
  if (lens[iL] > 2.5 * Math.min(...lens) && Math.abs(C[iL][k]) / lens[iL] > 0.57) return null
  const q = [p[0] + (sig[0] * dk) / skk, p[1] + (sig[1] * dk) / skk, p[2] + (sig[2] * dk) / skk]
  q[k] = c
  return q
}

/** (FF) The face draws a WP2 structure (vessel, nerve, gland, follicle) over the cells at q: the cell slice is hidden
 * there (sdm_gStructCov), so an anchor on it would point at the structure. Fat lobules, septa, fasciae and the touch
 * dome keep their cells. Mirrors labels.js siteOk. */
const CELL_KEEPING = new Set(['FAT_LOBULE', 'SEPTUM', 'FASCIA', 'TOUCH_DOME'])
function structureAt(q) {
  const caps = M.ctx.capsules
  if (!caps?.query) return false
  let id = null
  try {
    id = caps.query(q[0], q[1], q[2], M.ctx.state?.settings?.hypodermisMm ?? 3.5)
  } catch {
    return false
  }
  if (id === null || id === undefined) return false
  if (!M.capKinds || M.capKinds.n !== caps.count) M.capKinds = { n: caps.count, map: new Map(caps.list().map((c) => [c.id, c.kind])) }
  return !CELL_KEEPING.has(M.capKinds.map.get(id))
}

/** (FF) Nearest live, visible instance of `kind` sliced by `plane`, measured in the plane from the target. */
function slicedNearest(kind, T, plane) {
  let best = null
  let bestD = Infinity
  let checks = 0
  const inPlane = (x, y, z) => Math.hypot(plane.k === 0 ? 0 : x - T[0], plane.k === 1 ? 0 : y - T[1], z - T[2])
  for (const { b, d } of bricksByDistance(T)) {
    if (d - 0.08 > bestD || checks > 1500) break
    const kd = b.centres.get(kind)
    if (!kd) continue
    const order = []
    for (let i = 0; i < kd.n; i++) {
      const o = i * STRIDE
      // only instances whose stored centre is near the plane (fibres: the segment may reach it from 0.1 mm away)
      const v = kd.data[o + OFF.T + plane.k]
      const near = kd.data[o + OFF.T + 3] >= 40 ? 0.1 : 0.03
      if (Math.abs(v - plane.c) > near && !(kd.data[o + OFF.T + 3] >= 40 && Math.abs(kd.data[o + OFF.T2 + plane.k] - plane.c) <= near)) continue
      order.push([inPlane(kd.data[o + OFF.T], kd.data[o + OFF.T + 1], T[2]), i])
    }
    order.sort((a, c) => a[0] - c[0])
    for (const [, i] of order) {
      if (++checks > 1500) break
      const q = sliceOf(kd, i, plane, kind)
      if (!q || structureAt(q)) continue
      const dd = inPlane(q[0], q[1], q[2])
      if (dd < bestD) {
        bestD = dd
        best = q
      }
    }
  }
  return best
}

/** Cell pick provider: nearest live visible instance whose bounding sphere the ray hits (JS twin positions). */
function pickCells(ray, maxT) {
  if (!M || !M.streamer.live.size) return null
  const o = ray.origin
  const dv = ray.direction
  let best = null
  let bestT = Math.min(maxT ?? Infinity, Infinity)
  let tests = 0
  for (const b of M.streamer.live.values()) {
    // brick column AABB quick reject (xy only)
    const x0 = -5 + b.ix * 0.1
    const y0 = -5 + b.iy * 0.1
    if (!rayHitsColumn(o, dv, x0, y0, x0 + 0.1, y0 + 0.1)) continue
    for (const [kind, kd] of b.centres) {
      for (let i = 0; i < kd.n; i++) {
        if (++tests > 6000) break
        const off = i * STRIDE
        const d = kd.data
        const r = Math.max(Math.hypot(d[off], d[off + 1], d[off + 2]), Math.hypot(d[off + 4], d[off + 5], d[off + 6]), d[off + OFF.T + 3] >= 20 && d[off + OFF.T + 3] < 40 ? 0.004 : Math.hypot(d[off + 8], d[off + 9], d[off + 10]))
        const p = instanceWorld(kd, i)
        if (!p) continue
        const wx = p[0] - o.x
        const wy = p[1] - o.y
        const wz = p[2] - o.z
        const t = wx * dv.x + wy * dv.y + wz * dv.z
        if (t <= 0 || t >= bestT) continue
        const d2 = wx * wx + wy * wy + wz * wz - t * t
        if (d2 > r * r) continue
        bestT = t
        best = { t, point: [o.x + dv.x * t, o.y + dv.y * t, o.z + dv.z * t], layer: null, structureId: `cell:${CELL_NAMES[kind]}`, provider: 'WP4', kind: CELL_NAMES[kind] }
      }
    }
  }
  return best
}

function rayHitsColumn(o, d, x0, y0, x1, y1) {
  let t0 = 0
  let t1 = Infinity
  for (const [oa, da, lo, hi] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1]]) {
    if (Math.abs(da) < 1e-12) {
      if (oa < lo || oa > hi) return false
      continue
    }
    let a = (lo - oa) / da
    let b = (hi - oa) / da
    if (a > b) [a, b] = [b, a]
    t0 = Math.max(t0, a)
    t1 = Math.min(t1, b)
    if (t0 > t1) return false
  }
  return true
}

