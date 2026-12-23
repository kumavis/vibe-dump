// src/anatomy/pilo/index.js — WP3. Hair and pilosebaceous units (SPEC §6 WP3, entry points §5.17).
//   buildPilo(ctx)                    models from ctx.layout, capsules, inventory, meshes, anchors, pick provider
//   updatePilo(ctx, state, dirty)     TissueState hair / follicle fields -> per-follicle pose + contents uniforms
//   onViewPilo(ctx, view)             §1.2 true-scale notice (min-coverage rule active for the hair)
//   onFramePilo(ctx, dtMs, animT)     `hair.apmAmbient` goosebump loop on wall-clock time (no allocation)
// Draw calls: hair (L0), follicle shell (L0), follicle inner + canal contents (L1), translucent IRS / canal lining
// (L1), palisades (L1, min-coverage lines), pustule lenses (L1) = 6.

import { Group, Mesh, MeshStandardMaterial, FrontSide, DoubleSide, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector4, Color, DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three'
import { LOD, EVENTS, INVENTORY } from '../../core/contract.js'
import { minCoverageLine } from '../../core/lod.js'
import { UNIFORMS_GLSL } from '../../core/glsl/uniforms.glsl.js'
import { HASH_GLSL } from '../../core/glsl/hash.glsl.js'
import { ZONES_GLSL } from '../../core/glsl/zones.glsl.js'
import { LAYERS_GLSL } from '../../core/glsl/layers.glsl.js'
import { LIVING, HE, hexToRgb, srgbToLinear } from '../../data/palette.js'
import { val } from '../../data/anatomy.js'
import { follicleModel, follicleCapsules, addFollicleShell, addFollicleInner, addCanalContents, GeoAcc, v3 } from './follicle.js'
import { sebaceousModel, addSebaceous, sebaceousCapsules } from './sebaceous.js'
import { apmModel, addApm, apmCapsules } from './arrector.js'
import { palisadeModel, addPalisade, palisadeCapsules } from './palisade.js'
import { shaftModel, shaftStations, buildShaftGeometry, createHairMaterials } from './hair-shaft.js'
import { follicleStates, thetaOf, rotAxis, posePoint, ambientApm, THETA_MAX, STACK_K, stackOf } from './hair-state.js'
import { followerVsDecl, FOLLICLE_VS_NORMAL, FOLLICLE_VS_BEGIN, FOLLICLE_FS_DECL, FOLLICLE_FS_COLOR, LENS_VS_DECL, LENS_VS_BEGIN, LENS_R_MM, SDP_N } from './glsl/hair.glsl.js'

const MAIN_RE = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/
const TERMINAL_WIDTH_MM = val('terminalShaftUm') / 1000
const NOTICE_TEXT = `Hair ${TERMINAL_WIDTH_MM} mm · drawn at least 1 px wide`

/** Module state of the one pilosebaceous system (built once per page). */
const S = {
  built: false,
  models: [], glands: [], apms: [], palisades: [], shafts: [],
  fs: null, // follicleStates of the last state
  cutKey: '',
  stateKey: '',
  anyAmbient: false,
  breezeTick: -1,
  theta: new Float64Array(SDP_N),
  U: null, // shared uniforms
  hair: null, // { mesh, material, depth }
  meshes: [],
  notice: null,
  micro: { axis: -1, pos: NaN, on: false },
  ctx: null,
}

const lin = (hex) => hexToRgb(hex).map(srgbToLinear)

function makeStackTexture() {
  const t = new DataTexture(new Float32Array(SDP_N * 3 * 4), 3, SDP_N, RGBAFormat, FloatType)
  t.minFilter = NearestFilter
  t.magFilter = NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

// ---------------------------------------------------------------------------------------------
// materials

function poseHook(material, U, tag, { declareLineCenter = true } = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uSdpFolA: U.uSdpFolA, uSdpFolB: U.uSdpFolB, uSdpFolC: U.uSdpFolC, uSdpStack: U.uSdpStack, uSdpHE: U.uSdpHE, uSdpErythema: U.uSdpErythema,
    })
    shader.vertexShader = shader.vertexShader
      .replace(MAIN_RE, (m) => `${followerVsDecl(declareLineCenter)}\n${m}`)
      .replace('#include <beginnormal_vertex>', FOLLICLE_VS_NORMAL)
      .replace('#include <begin_vertex>', FOLLICLE_VS_BEGIN)
    shader.fragmentShader = shader.fragmentShader
      .replace(MAIN_RE, (m) => `${FOLLICLE_FS_DECL}\n${m}`)
      .replace('#include <color_fragment>', FOLLICLE_FS_COLOR)
  }
  material.customProgramCacheKey = () => `sdp-pose|${tag}`
  return material
}

function lensHook(material, U, ctx) {
  const shared = ctx.uniforms ?? {}
  material.onBeforeCompile = (shader) => {
    for (const k of Object.keys(shared)) shader.uniforms[k] = shared[k]
    Object.assign(shader.uniforms, { uSdpFolA: U.uSdpFolA, uSdpFolB: U.uSdpFolB, uSdpFolC: U.uSdpFolC, uSdpStack: U.uSdpStack, uSdpLensR: U.uSdpLensR, uSdpHE: U.uSdpHE, uSdpPusHE: U.uSdpPusHE })
    shader.vertexShader = shader.vertexShader
      .replace(MAIN_RE, (m) => `${UNIFORMS_GLSL}\n${HASH_GLSL}\n${ZONES_GLSL}\n${LAYERS_GLSL}\n${LENS_VS_DECL}\n${m}`)
      .replace('#include <begin_vertex>', LENS_VS_BEGIN)
    shader.fragmentShader = shader.fragmentShader
      .replace(MAIN_RE, (m) => `uniform float uSdpHE;\nuniform vec3 uSdpPusHE;\n${m}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uSdpPusHE, uSdpHE);')
  }
  material.customProgramCacheKey = () => 'sdp-lens|1'
  return material
}

function makeLensGeometry(n, ranges) {
  const RHO = 8
  const PHI = 24
  const attr = []
  const idx = []
  for (let i = 0; i < n; i++) {
    const i0 = idx.length
    for (let sheet = 0; sheet < 2; sheet++) {
      const base = attr.length / 4
      for (let r = 0; r <= RHO; r++) for (let p = 0; p < PHI; p++) attr.push(i, r / RHO, (p / PHI) * 2 * Math.PI, sheet)
      for (let r = 0; r < RHO; r++) {
        for (let p = 0; p < PHI; p++) {
          const p1 = (p + 1) % PHI
          const a = base + r * PHI + p
          const b = base + (r + 1) * PHI + p
          const c = base + r * PHI + p1
          const d = base + (r + 1) * PHI + p1
          if (sheet === 1) idx.push(a, b, c, c, b, d)
          else idx.push(a, c, b, c, d, b)
        }
      }
    }
    ranges.push([i0, idx.length])
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(new Float32Array((attr.length / 4) * 3), 3))
  g.setAttribute('aSdpLens', new Float32BufferAttribute(attr, 4))
  g.setIndex(new Uint32BufferAttribute(idx, 1))
  return g
}

// ---------------------------------------------------------------------------------------------
// uniforms from state

function writeUniforms(ctx, animT = 0) {
  const fs = S.fs
  const A = S.U.uSdpFolA.value
  const B = S.U.uSdpFolB.value
  const C = S.U.uSdpFolC.value
  const micro = ctx.display?.microtome ?? null
  const frozen = !!ctx.frozen || !!ctx.settings?.reducedMotion
  for (let i = 0; i < S.models.length; i++) {
    const f = S.models[i].f
    const th = thetaOf(fs, i, animT, frozen)
    S.theta[i] = th
    A[i * 4] = f.orifice[0]
    A[i * 4 + 1] = f.orifice[1]
    A[i * 4 + 2] = f.orifice[2]
    A[i * 4 + 3] = th
    const k = rotAxis(f)
    B[i * 4] = k[0]
    B[i * 4 + 1] = k[1]
    B[i * 4 + 2] = fs.papule[i]
    B[i * 4 + 3] = fs.present[i]
    C[i * 4] = fs.pustule[i]
    C[i * 4 + 1] = fs.plug[i]
    C[i * 4 + 2] = fs.halo[i]
    // the hair goes with its root: a microtome that removes the orifice takes the whole hair with it
    const rootGone = micro ? (micro.axis === 'y' ? f.orifice[1] : f.orifice[0]) < micro.pos : false
    C[i * 4 + 3] = fs.present[i] && !rootGone ? 1 : 0
  }
  writeStack(fs)
  if (ctx.renderer?.shadowMap?.enabled) ctx.renderer.shadowMap.needsUpdate = true
}

/** Live layer stack at each orifice -> uSdpStack (3 RGBA texels per follicle, layout of PILO_POSE_GLSL). Re-uploaded
 * only when a value changed (state changes, never per frame). */
function writeStack(fs) {
  const tex = S.U.uSdpStack.value
  const d = tex.image.data
  let changed = false
  for (let i = 0; i < S.models.length; i++) {
    const zb = i * STACK_K
    const row = [fs.stackZ[zb], fs.stackZ[zb + 1], fs.stackZ[zb + 2], fs.stackZ[zb + 3], fs.stackZ[zb + 4], fs.stackDz[zb], fs.stackDz[zb + 1], fs.stackDz[zb + 2], fs.stackDz[zb + 3], fs.stackDz[zb + 4], 0, 0]
    for (let k = 0; k < 12; k++) {
      const v = Math.fround(row[k])
      if (d[i * 12 + k] !== v) {
        d[i * 12 + k] = v
        changed = true
      }
    }
  }
  if (changed) tex.needsUpdate = true
}

function syncDisplay(ctx, d = ctx.display ?? {}) {
  const m = d.microtome
  const u = S.U.uSdpMicro.value
  u.set(m ? (m.axis === 'y' ? 1 : 0) : 0, m ? m.pos : 0, m ? 1 : 0, 0)
  S.U.uSdpHE.value = d.palette === 'he' ? 1 : 0
  // INTEGRATION (SPEC-ERRATA INT-2): the interior follicle meshes lie under the opaque skin surface and behind the
  // analytic cut faces and microtome cap (which section the follicles themselves), so outside Glass they cover no
  // pixel (measured: 0 px difference in scenario, wound, microtome and preset views) but cost ~52 k triangles per
  // pass at tier 0.
  // An empty draw range keeps the program compiled and warm (no recompiles on toggling Glass).
  const interior = !!d.glass
  S.interior = interior
  for (const mesh of S.interiorMeshes ?? []) mesh.geometry.setDrawRange(0, interior ? Infinity : 0)
}

function stateKeyOf(state, ctx) {
  // every zone field can move the live layer stack the follicles follow (thickening, elevation, oedema), plus the
  // hypodermis slider and the microtome
  const z = state.zones.map((q) => [q.id, q.mask, q.feather, q.profile, q.fields])
  const m = ctx.display?.microtome ?? null
  return JSON.stringify([z, m, state.settings?.hypodermisMm ?? null, state.wound ?? null])
}

function cutKeyOf(fs) {
  let k = ''
  for (let i = 0; i < fs.cutAtMm.length; i++) k += fs.cutAtMm[i] === null ? '-;' : `${fs.cutAtMm[i].toFixed(4)};`
  return k
}

// ---------------------------------------------------------------------------------------------
// anchors

function hidden(i) {
  return !S.fs || !S.fs.present[i]
}
function pose(i, p, opts) {
  const m = S.models[i]
  return posePoint(m.f, p, S.theta[i], S.fs ? S.fs.papule[i] : 0, { ...opts, stack: stackOf(S.fs, i) })
}
// Pose the shaft exactly as in HAIR_VERT for anchors and hit testing.
function poseShaft(i, s) {
  const shaft = S.shafts[i]
  const q = pose(i, shaft.pointAt(s), { rigid: s >= 0 })
  if (s > 0) {
    const d = S.U.uSdpBreeze.value[i] * (s / shaft.L) ** 2
    q[0] += d * shaft.f.layDir[1]
    q[1] -= d * shaft.f.layDir[0]
  }
  return q
}
/** An interior anchor exists only inside the excised block (§1.1: tissue crossing a face is sectioned there). */
const inBlock = (q) => (q && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 5 ? q : null)
function poseIn(i, p, opts) {
  return inBlock(pose(i, p, opts))
}
/** (LM) A round structure (radius r) that the microtome cuts although its centre lies a little on the removed side
 * is anchored at its slice (the centre projected onto the cut, just on the kept side), so its label pins the disc the
 * face draws instead of falling back to a buried instance elsewhere (tour stop 5: F15's papilla, 22 um past the cut). */
function onCut(q, r) {
  const mt = S.ctx?.display?.microtome
  if (!q || !mt) return q
  const ax = mt.axis === 'y' ? 1 : 0
  const d = mt.pos - q[ax]
  if (d <= 0 || d >= 0.9 * r) return q
  const out = [...q]
  out[ax] = mt.pos + 1e-5
  return out
}

function publishAnchors(ctx) {
  const off = []
  S.models.forEach((m, i) => {
    const g = S.glands[i]
    const apm = S.apms[i]
    const pal = S.palisades[i]
    const sm = S.shafts[i]
    const at = (t) => () => (hidden(i) ? null : poseIn(i, m.axis(t)))
    const set = (name, fn) => off.push(ctx.anchors.set(`${m.id}.${name}`, fn))
    set('orifice', at(0))
    set('infundibulum', at(m.tDuct / 2))
    set('isthmus', at(m.tIsthmusMid))
    set('bulge', at(m.tBulge))
    set('mid', at(m.len / 2))
    set('base', at(m.len))
    set('bulb', () => (m.phase !== 'anagen' || hidden(i) ? null : poseIn(i, m.axis(m.tBulb))))
    set('papilla', () => (hidden(i) ? null : onCut(poseIn(i, m.axis(m.tPap)), m.phase === 'anagen' ? m.papW / 2 : m.dpR)))
    set('club', () => (m.phase === 'anagen' || hidden(i) ? null : onCut(poseIn(i, m.axis(m.tClub)), m.clubR)))
    set('germ', () => (m.phase !== 'telogen' || hidden(i) ? null : onCut(poseIn(i, m.axis((m.tGermTop + m.tGermBot) / 2)), m.germR)))
    set('cord', () => (m.phase !== 'catagen' || hidden(i) ? null : poseIn(i, m.axis((m.tCordTop + m.tCordBot) / 2))))
    set('sebaceous', () => (hidden(i) ? null : poseIn(i, g.centre)))
    set('duct', () => (hidden(i) ? null : poseIn(i, v3.lerp(g.duct[0], g.duct[1], 0.5))))
    set('apm', () => (hidden(i) ? null : poseIn(i, apm.mid, { w: 0.5, anchored: true, lambda: apm.lambda })))
    set('palisade', () => (hidden(i) ? null : poseIn(i, pal.centre)))
    // shaft@mm: mm along the hair from the orifice (negative: inside the canal); null beyond a shaved end
    set('shaft', (mm) => {
      if (hidden(i)) return null
      const s = typeof mm === 'number' ? mm : 0
      const end = S.fs?.cutAtMm[i] ?? sm.L
      if (s > end + 1e-9 || s < -sm.root) return null
      const q = poseShaft(i, s)
      return s < 0 ? inBlock(q) : q // above the skin a hair may overhang the block (§1.1)
    })
    set('tip', () => (hidden(i) ? null : poseShaft(i, S.fs?.cutAtMm[i] ?? sm.L)))
  })
  return off
}

// ---------------------------------------------------------------------------------------------
// picking (§5.7): hair shafts (posed centrelines) and follicle capsules, nearest hit in front of maxT

function segRay(o, d, a, b) {
  // closest approach between the ray o + t d (t >= 0) and the segment a-b: { t, dist }
  const u = v3.sub(b, a)
  const w = v3.sub(o, a)
  const A = v3.dot(d, d)
  const B = v3.dot(d, u)
  const C = v3.dot(u, u)
  const Dd = v3.dot(d, w)
  const E = v3.dot(u, w)
  const den = A * C - B * B
  let sc = den > 1e-12 ? (B * E - C * Dd) / den : 0
  let tc = den > 1e-12 ? (A * E - B * Dd) / den : E / Math.max(C, 1e-12)
  tc = Math.min(1, Math.max(0, tc))
  sc = Math.max(0, (B * tc - Dd) / A)
  const p = v3.mad(o, d, sc)
  const q = v3.mad(a, u, tc)
  return { t: sc, dist: v3.dist(p, q), tc }
}

function pickProvider(ctx) {
  return (ray, maxT) => {
    if (!S.fs) return null
    const o = [ray.origin.x, ray.origin.y, ray.origin.z]
    const d = [ray.direction.x, ray.direction.y, ray.direction.z]
    const vp = ctx.viewports?.main
    const pxTol = 3 // CSS px of slack so a 1 px hair can be tapped
    const mmPerPxAt = (t) => (vp && vp.d > 0 ? (vp.mmPerPx * t) / vp.d : 0.01)
    let best = null
    const consider = (t, id, layer, point) => {
      if (t >= maxT || (best && t >= best.t)) return
      best = { t, point, structureId: id, layer, provider: 'WP3' }
    }
    const C = S.U.uSdpFolC.value
    S.shafts.forEach((sm, i) => {
      if (!S.fs.present[i] || !C[i * 4 + 3]) return
      const st = shaftStations(sm, S.fs.cutAtMm[i]).filter((s, k, arr) => s >= 0 && (k % 2 === 0 || k === arr.length - 1))
      let prev = null
      for (const s of st) {
        const p = poseShaft(i, s)
        if (prev) {
          const h = segRay(o, d, prev, p)
          const tol = Math.max(sm.radiusAt(s), pxTol * mmPerPxAt(h.t))
          if (h.dist <= tol) consider(h.t, `${sm.f.id}.shaft`, 'AIR', v3.mad(o, d, h.t))
        }
        prev = p
      }
    })
    // interior structures (Glass / cut views where nothing nearer was hit)
    S.models.forEach((m, i) => {
      if (!S.fs.present[i]) return
      for (const c of S.caps[i]) {
        const a = pose(i, c.a)
        const b = pose(i, c.b)
        const h = segRay(o, d, a, b)
        const r = c.ra + (c.rb - c.ra) * h.tc
        if (h.dist <= r) consider(Math.max(0, h.t - Math.sqrt(Math.max(0, r * r - h.dist * h.dist))), c.id, null, null)
      }
    })
    if (best && !best.point) best.point = v3.mad(o, d, best.t)
    return best
  }
}

// ---------------------------------------------------------------------------------------------
// entry points (§5.17)

/** Build hair shafts, follicles, sebaceous glands, APMs and palisades (headless-safe: no scene -> no meshes added). */
export async function buildPilo(ctx) {
  if (S.built) disposeAll()
  S.ctx = ctx
  const layout = ctx.layout
  S.models = layout.follicles.map(follicleModel)
  S.glands = S.models.map(sebaceousModel)
  S.apms = S.models.map((m, i) => apmModel(m, S.glands[i]))
  S.palisades = S.models.map(palisadeModel)
  S.shafts = S.models.map((m) => shaftModel(m.f, m))

  // ---- capsules (baseline coordinates, registered once, LR-3) ----
  S.caps = S.models.map((m, i) => [
    ...follicleCapsules(m), ...sebaceousCapsules(m, S.glands[i]), ...apmCapsules(m, S.apms[i]), ...palisadeCapsules(m, S.palisades[i]),
  ])
  for (const list of S.caps) for (const c of list) ctx.capsules.add(c)

  // ---- inventory: what is actually built (§2.10) ----
  const inv = ctx.inventory
  const count = (r) => S.models.filter((m) => m.role === r).length
  inv.add(INVENTORY.follicles, S.models.length)
  inv.add(INVENTORY.follicleAnagenT, count('anagenT'))
  inv.add(INVENTORY.follicleCatagenT, count('catagenT'))
  inv.add(INVENTORY.follicleTelogenT, count('telogenT'))
  inv.add(INVENTORY.follicleAnagenV, count('anagenV'))
  inv.add(INVENTORY.follicleTelogenV, count('telogenV'))
  inv.add(INVENTORY.hairShafts, S.shafts.length)
  inv.add(INVENTORY.hairShaftsTerminal, S.shafts.filter((s) => s.f.terminal).length)
  inv.add(INVENTORY.hairShaftsVellus, S.shafts.filter((s) => !s.f.terminal).length)
  inv.add(INVENTORY.sebaceousGlands, S.glands.length)
  inv.add(INVENTORY.arrectorPili, S.apms.length)
  inv.add(INVENTORY.palisades, S.palisades.length)

  // ---- shared uniforms ----
  S.breezeTick = -1
  S.U = {
    uSdpBreeze: { value: new Float32Array(SDP_N) },
    uSdpFolA: { value: new Float32Array(SDP_N * 4) },
    uSdpFolB: { value: new Float32Array(SDP_N * 4) },
    uSdpFolC: { value: new Float32Array(SDP_N * 4) },
    uSdpStack: { value: makeStackTexture() },
    uSdpMicro: { value: new Vector4(0, 0, 0, 0) },
    uSdpHE: { value: 0 },
    uSdpErythema: { value: lin(LIVING.erythemaTint.hex) },
    uSdpLensR: { value: LENS_R_MM },
    uSdpPusHE: { value: lin(HE.nuclei) },
    uMmPerPx: ctx.uniforms?.uMmPerPx ?? { value: 0.025 },
  }
  S.fs = follicleStates(ctx.state, layout)
  S.cutKey = cutKeyOf(S.fs)
  S.anyAmbient = S.fs.ambient.some((v) => v)
  writeUniforms(ctx, 0)

  // ---- meshes ----
  const root = new Group()
  root.name = 'pilo'
  const clip = ctx.clipPlanes ?? []
  const hm = createHairMaterials(S.U)
  const hair = new Mesh(buildShaftGeometry(S.shafts, S.fs.cutAtMm), hm.material)
  hair.name = 'pilo-hair'
  hair.frustumCulled = false
  hair.customDepthMaterial = hm.depth
  hair.castShadow = !!ctx.tierCaps?.shadows // fixed for the session (§5.6)
  hair.layers.set(LOD.L0)
  S.hair = { mesh: hair, material: hm.material, depth: hm.depth }

  const shellAcc = new GeoAcc({ alpha: true })
  const innerAcc = new GeoAcc()
  const innerTAcc = new GeoAcc({ alpha: true })
  const contentsAcc = new GeoAcc()
  const palAcc = new GeoAcc()
  const contentsRanges = []
  S.models.forEach((m, i) => {
    addFollicleShell(shellAcc, m)
    addFollicleInner(innerAcc, innerTAcc, m)
    const c0 = contentsAcc.idx.length
    addCanalContents(contentsAcc, m)
    contentsRanges.push([c0, contentsAcc.idx.length])
    addSebaceous(innerAcc, m, S.glands[i])
    addApm(innerAcc, m, S.apms[i])
    addPalisade(palAcc, m, S.palisades[i])
  })
  const std = (opts) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, clippingPlanes: clip, ...opts })
  const shellMat = poseHook(std({ name: 'sdp-shell', transparent: true, depthWrite: false, side: FrontSide }), S.U, 'shell')
  const innerMat = poseHook(std({ name: 'sdp-inner', roughness: 0.5 }), S.U, 'inner')
  const innerTMat = poseHook(std({ name: 'sdp-inner-t', transparent: true, depthWrite: false, side: DoubleSide, roughness: 0.4 }), S.U, 'innerT')
  // transparent: the min-coverage rule then scales alpha by the true coverage (a 0.5 um axon is a faint line, not dither noise)
  const palMat = minCoverageLine(poseHook(std({ name: 'sdp-palisade', roughness: 0.7, transparent: true, depthWrite: false }), S.U, 'palisade', { declareLineCenter: false }))
  const lensMat = lensHook(new MeshStandardMaterial({ name: 'sdp-lens', color: new Color(LIVING.pus.hex), roughness: 0.45, flatShading: true, clippingPlanes: clip, side: DoubleSide }), S.U, ctx)

  const mk = (name, geo, mat, layer) => {
    const mesh = new Mesh(geo, mat)
    mesh.name = name
    mesh.frustumCulled = false
    mesh.layers.set(layer)
    return mesh
  }
  const shell = mk('pilo-shell', shellAcc.toGeometry(), shellMat, LOD.L0)
  const inner = mk('pilo-inner', innerAcc.toGeometry(), innerMat, LOD.L1)
  const innerT = mk('pilo-inner-t', innerTAcc.toGeometry(), innerTMat, LOD.L1)
  const contents = mk('pilo-contents', contentsAcc.toGeometry(), innerMat, LOD.L1)
  const pal = mk('pilo-palisade', palAcc.toGeometry(), palMat, LOD.L1)
  const lensRanges = []
  const lens = mk('pilo-lens', makeLensGeometry(S.models.length, lensRanges), lensMat, LOD.L1)
  shell.renderOrder = 1
  innerT.renderOrder = 2
  hair.renderOrder = 3
  root.add(hair, shell, inner, innerT, contents, pal, lens)
  S.meshes = [hair, shell, inner, innerT, contents, pal, lens]
  S.interiorMeshes = [inner, innerT, pal]
  // canal contents and pustule lenses exist only while a scenario fills a canal ('visible' = not in use, never LOD)
  S.contents = contents
  S.lens = lens
  // only the filled canals are drawn: the index is cut to those follicles when the set changes (the full index stays
  // while none is filled, so the boot warm-up compiles both programs)
  S.subsets = [
    { mesh: contents, ranges: contentsRanges, full: contents.geometry.index, key: '' },
    { mesh: lens, ranges: lensRanges, full: lens.geometry.index, key: '' },
  ]
  // LOD registration (§5.6): L0 materials for the warm-up only, L1 dithered with the band fade
  ctx.lod.register(hm.material, 0)
  ctx.lod.register(shellMat, 0)
  for (const mat of [innerMat, innerTMat, palMat, lensMat]) ctx.lod.register(mat, 1)
  root.userData.pilo = { S, debug: piloDebug }
  ctx.scene?.add(root)
  S.root = root

  // ---- anchors, picking ----
  S.offAnchors = publishAnchors(ctx)
  S.offPick = ctx.pick?.addProvider?.(pickProvider(ctx)) ?? null
  if (ctx.display) syncDisplay(ctx)
  ctx.render?.onDisplayPass?.((display) => syncDisplay(ctx, display))
  S.stateKey = stateKeyOf(ctx.state, ctx)
  S.built = true
  setContentsVisible()
}

/** Apply TissueState hair / follicle fields (§5.4). Idempotent; never allocates geometry unless a cut length changed. */
export function updatePilo(ctx, state, dirty) {
  if (!S.built) return
  if (dirty && !dirty.hair && !dirty.follicle && !dirty.settings && !dirty.overrides && !dirty.zones?.length) return
  syncDisplay(ctx)
  const key = stateKeyOf(state, ctx)
  if (key === S.stateKey) return
  S.stateKey = key
  S.fs = follicleStates(state, ctx.layout, S.fs)
  S.anyAmbient = S.fs.ambient.some((v) => v)
  writeUniforms(ctx, ctx.uniforms?.uAnimT?.value ?? 0)
  setContentsVisible()
  const ck = cutKeyOf(S.fs)
  if (ck !== S.cutKey) {
    // shaving: rebuild the shaft geometry with blunt ends (a discrete scenario change, never per frame)
    S.cutKey = ck
    const old = S.hair.mesh.geometry
    S.hair.mesh.geometry = buildShaftGeometry(S.shafts, S.fs.cutAtMm)
    old.dispose()
  }
}

/** §1.2: while the hair at the target plane is narrower than 1 device px, the min-coverage rule is active and
 * WP5 shows #notice-truescale (bus `truescale:notice`, source 'hair'). */
export function onViewPilo(ctx, view) {
  if (!S.built || !view || view.viewport !== 'main') return
  const pr = ctx.viewports?.main?.pixelRatio ?? 1
  // "active for ANY visible hair" (§1.2): the thinnest shaft still present (a vellus hair, 20 um) decides
  let thinnest = Infinity
  for (let i = 0; i < S.shafts.length; i++) if (!S.fs || S.fs.present[i]) thinnest = Math.min(thinnest, S.shafts[i].f.shaftUm / 1000)
  const active = thinnest < Infinity && view.mmPerPx > 0 && (thinnest / view.mmPerPx) * pr < 1
  if (active !== S.notice) {
    S.notice = active
    ctx.bus?.emit(EVENTS.TRUESCALE_NOTICE, { source: 'hair', active, text: NOTICE_TEXT })
  }
}

// A slow, travelling gust across the patch. The main wave is shared,
// with shorter ripples shifted by follicle. All periods divide the
// animation clock's wrap (8400 s). Only redraw at 12 Hz for this effect.
function updateBreeze(ctx, animT) {
  const vp = ctx.viewports?.main
  const H = vp?.H ?? 0
  const enabled = !ctx.frozen && !ctx.settings?.reducedMotion && H > 1.2 && vp.target[2] > -0.5 * H && vp.dir[2] > 0
  const tick = enabled ? Math.floor(animT * 12) : -1
  if (S.breezeTick === tick) return
  S.breezeTick = tick
  const t = 2 * Math.PI * tick / 12
  const gain = enabled ? Math.min(1, (H - 1.2) / 2, vp.dir[2] * 5, 2 + 4 * vp.target[2] / H) : 0
  const wind = S.U.uSdpBreeze.value
  const mask = S.U.uSdpFolC.value
  let changed = false
  for (let i = 0; i < S.shafts.length; i++) {
    const sm = S.shafts[i]
    const o = sm.f.orifice
    const phase = 0.23 * o[0] - 0.09 * o[1]
    const previous = wind[i]
    const exposed = mask[i * 4 + 3] && (S.fs.cutAtMm[i] ?? sm.L) > 0.5
    wind[i] = gain && exposed ? gain * sm.L * (0.006 * Math.sin(0.25 * t - phase) + 0.002 * Math.sin(0.58 * t - 2 * phase + i)) : 0
    changed ||= previous !== wind[i]
  }
  if (!changed) return
  ctx.loop?.invalidate()
  if (ctx.renderer?.shadowMap?.enabled) ctx.renderer.shadowMap.needsUpdate = true
}

/** hair.apmAmbient: drive the rotation from wall-clock animT (frozen -> apm 1). No allocation. */
export function onFramePilo(ctx, dtMs, animT) {
  if (!S.built) return
  const d = ctx.display
  const m = d?.microtome
  const mu = S.U.uSdpMicro.value
  if (S.interior !== !!d?.glass) syncDisplay(ctx)
  if ((m ? 1 : 0) !== mu.z || (m && (m.pos !== mu.y || (m.axis === 'y' ? 1 : 0) !== mu.x))) {
    syncDisplay(ctx)
    writeUniforms(ctx, animT)
  }
  updateBreeze(ctx, animT)
  if (!S.anyAmbient) return
  const A = S.U.uSdpFolA.value
  const frozen = !!ctx.frozen || !!ctx.settings?.reducedMotion
  for (let i = 0; i < S.models.length; i++) {
    if (!S.fs.ambient[i]) continue
    const th = Math.max(S.fs.apm[i], ambientApm(animT, frozen)) * THETA_MAX
    if (th !== S.theta[i]) {
      ctx.loop?.invalidate()
      if (ctx.renderer?.shadowMap?.enabled) ctx.renderer.shadowMap.needsUpdate = true
    }
    S.theta[i] = th
    A[i * 4 + 3] = th
  }
}

function setContentsVisible() {
  if (!S.contents) return
  const filled = []
  const pusOnly = []
  for (let k = 0; k < S.fs.pustule.length; k++) {
    if (S.fs.pustule[k] > 0 || S.fs.plug[k] > 0) filled.push(k)
    if (S.fs.pustule[k] > 0) pusOnly.push(k)
  }
  S.contents.visible = filled.length > 0
  S.lens.visible = pusOnly.length > 0
  subsetIndex(S.subsets[0], filled)
  subsetIndex(S.subsets[1], pusOnly)
}

/** Draw only follicles `ids` of a per-follicle mesh (allocates only when the set of filled canals changes). */
function subsetIndex(sub, ids) {
  const key = ids.join(',')
  if (key === sub.key) return
  sub.key = key
  const g = sub.mesh.geometry
  if (!ids.length) {
    g.setIndex(sub.full)
    return
  }
  const src = sub.full.array
  let n = 0
  for (const k of ids) n += sub.ranges[k][1] - sub.ranges[k][0]
  const out = new Uint32Array(n)
  let o = 0
  for (const k of ids) {
    out.set(src.subarray(sub.ranges[k][0], sub.ranges[k][1]), o)
    o += sub.ranges[k][1] - sub.ranges[k][0]
  }
  g.setIndex(new Uint32BufferAttribute(out, 1))
}

function disposeAll() {
  S.offAnchors?.forEach((f) => f())
  S.offPick?.()
  for (const m of S.meshes) {
    m.geometry.dispose()
    m.material.dispose()
  }
  S.U?.uSdpStack.value.dispose()
  S.contents = null
  S.lens = null
  S.root?.parent?.remove(S.root)
  S.meshes = []
  S.built = false
}

/** Debug / check helper (reached in the browser via the 'pilo' group's userData; never used by the app). */
export function piloDebug() {
  return {
    models: S.models, glands: S.glands, apms: S.apms, palisades: S.palisades, shafts: S.shafts, caps: S.caps,
    fs: S.fs, theta: [...S.theta], uniforms: S.U, hairUniforms: S.hair?.material.uniforms, meshes: S.meshes, notice: S.notice,
  }
}
