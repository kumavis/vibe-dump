// src/anatomy/vessels.js — WP2. Cutaneous vasculature (SPEC §2.5, §2.10), from layout.js placements:
//   superficial plexus   Voronoi-edge net at 0.24 mm (arterioles 20 / venules 25 um OD)
//   deep plexus          Voronoi-edge net at 1.25 mm (60 / 80 um)
//   vertical pairs       50 arteriole + venule pairs between the plexuses (30-45 / 40-60 um), each continuing as a
//                        septal feeder into the nearest SAT septum (deep arteriole / venule ODs)
//   perifollicular       capillary baskets around the inferior segment of the 6 anagen + catagen follicles
//   cutaneous vein       the 1.2 mm SAT tributary at 2.6 mm (flag "may be absent")
//   capillary loops      analytic (86 % of the 7,000 papillae) in the section shader; instanced near each viewport's
//                        target for Glass mode (L1), same geometry function as the shader (sda_loopFrame)
// Capsules (section / pick), anchors (VPxx, VEIN0@x, loop:nearest) and inventory rows.

import { InstancedMesh, BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, Uint32BufferAttribute, Color, DynamicDrawUsage, MeshStandardMaterial } from 'three'
import { val, DERIVED } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD, KIND } from '../core/contract.js'
import { surfaceHeight, layerStackF, nearestPapilla, papillaCell, dejAmplitudeUm, remapDepth } from '../core/layers.js'
import { PAPILLA } from '../core/relief.js'
import { pcg3d } from '../core/rng.js'
import { sampleTissue } from '../core/zones.js'
import { plexusPath, registerPath, createMesher, createTiledMesher, mapToLive, vec, smoothRing } from './tube.js'
import { tubeMaterial, tileMeshes, prelude, bindUniforms, afterCommon, glassDepth } from './materials.js'
import { projectToSeptum, SAT_ZSCALE } from './hypodermis.js'

const SUP_D = val('superficialPlexusDepthMm')
const DEEP_D = val('deepPlexusDepthMm')
const DEEP_A_R = val('deepArterioleOdUm') / 2000
const DEEP_V_R = val('deepVenuleOdUm') / 2000
const CAP_A_R = val('capillaryArterialOdUm') / 2000
const CAP_V_R = val('capillaryVenousOdUm') / 2000
const VEIN_R = val('cutaneousVeinOdMm') / 2
const FOLLICLE_R = val('follicleOuterUm') / 2000
const APEX_BELOW_TIP_MM = (val('capillaryApexDepthUm') - DERIVED.papillaTipDepthUm) / 1000 // 5 um
const HALF = 5

/** Orientation hash of a papilla's loop: twin of sda_papilla's w = fract(loopU * 7.31 + 0.137). */
export function loopHash(i, j) {
  const h = pcg3d(i, j, PAPILLA.SEED)
  const u = Math.fround((h[2] >>> 8) / 16777216)
  const v = u * 7.31 + 0.137
  return v - Math.floor(v)
}

const LOOP_HALF_SEP_MM = 0.007 // twin of structures.glsl.js LOOP_LIMB_HALF_SEP_MM (design)
const LOOP_TORT_AMP_MM = 0.008
const LOOP_TORT_WAVE_MM = 0.068
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * loopFrame(i, j, state) -> the live capillary loop of lattice papilla (i, j), or null if it carries none: pure JS twin of
 * GLSL sda_loopFrame + the loop path of the instanced loop mesh (SPEC-ERRATA WP4-9). { x, y, k (arterial -> venous
 * unit vector), apex, zc (arc centre), zPlex, e (limb half separation), rA, rV, hairpin, tortuosity, hash,
 * point(t) -> { p: [x, y, z], limb } for t in [0, 1] along arterial limb -> arc -> venous limb }.
 */
export function loopFrame(i, j, state) {
  const c = papillaCell(i, j)
  if (!c.hasLoop) return null
  const f = sampleTissue(state, c.x, c.y)
  const st = layerStackF(c.x, c.y, f, state)
  const dil = Math.max(0.5, f.vessels.lumen)
  const rA = CAP_A_R * dil
  const rV = CAP_V_R * dil
  const dermMid = st.dejMid - (st.dej - st.dermTop)
  const tip = dermMid + dejAmplitudeUm(f) / 1000
  const apex = tip - Math.max(APEX_BELOW_TIP_MM, 0.5 * (rA + rV) + 0.0005)
  const zPlex = dermMid - (SUP_D - val('epidermisTotalUm') / 1000)
  const hash = loopHash(i, j)
  const ang = hash * 2 * Math.PI
  const k = [Math.cos(ang), Math.sin(ang)]
  const e = LOOP_HALF_SEP_MM
  const zc = apex - e
  const hairpin = (val('capillaryLoopHeightUm') / 1000) * Math.max(0.5, f.vessels.loopHeight)
  const tort = f.vessels.tortuosity
  const H = Math.max(0.001, zc - zPlex)
  const arc = Math.PI * e
  const total = 2 * H + arc
  function point(t) {
    const s = t * total
    let p
    let limb
    if (s < H) {
      p = [c.x - e * k[0], c.y - e * k[1], zPlex + s]
      limb = 0
    } else if (s < H + arc) {
      const a = (s - H) / e
      p = [c.x - Math.cos(a) * e * k[0], c.y - Math.cos(a) * e * k[1], zc + Math.sin(a) * e]
      limb = a / Math.PI
    } else {
      p = [c.x + e * k[0], c.y + e * k[1], zc - (s - H - arc)]
      limb = 1
    }
    // JS twin of sda_loopBend, shared by the section and Glass meshes.
    const phase = (p[2] - apex) * 2 * Math.PI / (LOOP_TORT_WAVE_MM * (0.8 + 0.4 * hash)) + 17 * hash
    const w = tort * smooth(apex - hairpin, apex - 0.5 * hairpin, p[2]) * LOOP_TORT_AMP_MM * Math.sin(phase + 0.53 * Math.sin(0.59 * phase + hash))
    return { p: [p[0] - k[1] * w, p[1] + k[0] * w, p[2]], limb }
  }
  return { i, j, x: c.x, y: c.y, k, apex, zc, zPlex, e, rA, rV, hairpin, tortuosity: tort, hash, tipZ: tip, zTop: st.zTop, point }
}

/** Capillary-loop apex (live) of the papilla nearest (x, y) that carries a loop: JS twin of sda_loopFrame. */
export function loopApex(x, y, state) {
  let p = nearestPapilla(x, y)
  if (!p.hasLoop) {
    // nearest loop-carrying papilla in the 5 x 5 lattice neighbourhood
    let best = null
    for (let dj = -2; dj <= 2; dj++)
      for (let di = -2; di <= 2; di++) {
        const c = papillaCell(p.i + di, p.j + dj)
        if (!c.hasLoop) continue
        const d = Math.hypot(c.x - x, c.y - y)
        if (!best || d < best.d) best = { c, d }
      }
    if (!best) return null
    p = best.c
  }
  const f = sampleTissue(state, p.x, p.y)
  const st = layerStackF(p.x, p.y, f, state)
  const dil = Math.max(0.5, f.vessels.lumen)
  const rA = CAP_A_R * dil
  const rV = CAP_V_R * dil
  const tip = st.dejMid - (st.dej - st.dermTop) + dejAmplitudeUm(f) / 1000
  const apex = tip - Math.max(APEX_BELOW_TIP_MM, 0.5 * (rA + rV) + 0.0005)
  return { x: p.x, y: p.y, z: apex, tipZ: tip, zTop: st.zTop, rA, rV, i: p.i, j: p.j }
}

function verticalPath(x, y, topD, botD, wob, n = 10) {
  const top = surfaceHeight(x, y)
  const out = []
  for (let k = 0; k <= n; k++) {
    const t = k / n
    const s = Math.sin(t * Math.PI)
    const ripple = 0.5 * Math.sin(2 * Math.PI * t)
    out.push([x + wob[0] * s - wob[1] * ripple, y + wob[1] * s + wob[0] * ripple, top - (botD + (topD - botD) * t)])
  }
  return out
}

/** vesselsData(layout) -> plexus edges, vertical pairs with feeders, baskets, vein (baseline coordinates). */
export function vesselsData(layout) {
  const edges = (net, depthLabel) =>
    net.edges.map((e) => ({ a: net.nodes[e.a], b: net.nodes[e.b], path: plexusPath(net, e), r: e.odUm / 2000, type: e.type, depth: depthLabel }))
  const pairs = layout.vesselPairs.map((v, i) => {
    const wob = [0.075 * Math.cos(i * 2.4), 0.075 * Math.sin(i * 2.4)] // design: a gentle bow
    const art = verticalPath(v.arteriole.x, v.arteriole.y, v.topDepthMm, v.bottomDepthMm, wob)
    const ven = verticalPath(v.venule.x, v.venule.y, v.topDepthMm, v.bottomDepthMm, [0.78 * wob[0], 0.78 * wob[1]])
    // septal feeder: from the deep plexus down into the nearest SAT septum (retinacula carry the feeders, §2.7)
    const feeder = (p0, dx) => {
      const q1 = projectToSeptum([p0[0] + dx, p0[1], -(DERIVED.skinTotalMm + 0.35)], layout.fatSeedsSat, SAT_ZSCALE)
      const q2 = projectToSeptum([q1[0], q1[1], -(DERIVED.skinTotalMm + 1.1)], layout.fatSeedsSat, SAT_ZSCALE)
      const clampXY = (q) => [Math.max(-HALF, Math.min(HALF, q[0])), Math.max(-HALF, Math.min(HALF, q[1])), q[2]]
      // Cubic sweep around the septal turn, tangent to the parent.
      const mid = clampXY(q1)
      const end = clampXY(q2)
      const start = [p0[0], p0[1], p0[2] - 0.12]
      const pts = [p0]
      for (let j = 1; j <= 6; j++) {
        const t = j / 6
        pts.push(p0.map((v, k) => (1 - t) ** 3 * v + 3 * (1 - t) ** 2 * t * start[k] + 3 * (1 - t) * t ** 2 * mid[k] + t ** 3 * end[k]))
      }
      return pts
    }
    return {
      id: v.id, art, ven,
      artR: v.arteriole.odUm / 2000, venR: v.venule.odUm / 2000,
      artFeeder: feeder(art[0], 0.02), venFeeder: feeder(ven[0], -0.02),
    }
  })
  // perifollicular capillary baskets: rings around the inferior segment (below the bulge) of anagen + catagen follicles
  const baskets = layout.perifollicularBaskets.map((fid) => {
    const f = layout.follicles.find((q) => q.id === fid)
    const ax = f.axisDir
    const u = vec.norm(vec.cross(ax, [0, 0, 1]))
    const w = vec.cross(ax, u)
    const rr = FOLLICLE_R + 0.015
    const rings = []
    const s0 = (val('bulgeAlongAxisUm') / 1000) * 1.6
    for (let s = s0; s <= f.lengthMm - 0.05; s += 0.2) {
      const c = vec.add(f.orifice, vec.scale(ax, s))
      const ring = []
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 2
        ring.push(vec.add(c, vec.add(vec.scale(u, rr * Math.cos(a)), vec.scale(w, rr * Math.sin(a)))))
      }
      rings.push(ring)
    }
    const longi = [0, Math.PI].map((a) => {
      const off = vec.add(vec.scale(u, rr * Math.cos(a)), vec.scale(w, rr * Math.sin(a)))
      return [vec.add(vec.add(f.orifice, vec.scale(ax, s0)), off), vec.add(vec.add(f.orifice, vec.scale(ax, f.lengthMm)), off)]
    })
    return { id: fid, rings, longi }
  })
  return { sup: edges(layout.plexusSup, 'sup'), deep: edges(layout.plexusDeep, 'deep'), pairs, baskets, vein: layout.vein }
}

/** Capsules, anchors, inventory (headless-safe). */
export function registerVessels(ctx, data, addCap) {
  for (const e of data.sup) registerPath(addCap, e.path, { ra: e.r, rb: e.r, kind: e.type === 'arteriole' ? KIND.ARTERIOLE : KIND.VENULE, id: `plexusSup.${e.type}`, priority: 6 })
  for (const e of data.deep) registerPath(addCap, e.path, { ra: e.r, rb: e.r, kind: e.type === 'arteriole' ? KIND.ARTERIOLE : KIND.VENULE, id: `plexusDeep.${e.type}`, priority: 6 })
  for (const p of data.pairs) {
    const seg = (pts, r, kind, id) => {
      for (let i = 0; i + 1 < pts.length; i++) addCap({ a: pts[i], b: pts[i + 1], ra: r, rb: r, kind, id, priority: 7 })
    }
    seg(p.art, p.artR, KIND.VERTICAL_ARTERIOLE, `${p.id}.arteriole`)
    seg(p.ven, p.venR, KIND.VERTICAL_VENULE, `${p.id}.venule`)
    seg(p.artFeeder, DEEP_A_R, KIND.VERTICAL_ARTERIOLE, `${p.id}.arteriole`)
    seg(p.venFeeder, DEEP_V_R, KIND.VERTICAL_VENULE, `${p.id}.venule`)
    ctx.anchors.set(p.id, () => mapToLive(p.art[Math.floor(p.art.length / 2)], ctx.state))
  }
  for (const b of data.baskets) {
    for (const ring of b.rings) for (let i = 0; i + 1 < ring.length; i++) addCap({ a: ring[i], b: ring[i + 1], ra: CAP_A_R, rb: CAP_A_R, kind: KIND.BASKET, id: `basket.${b.id}`, priority: 3 })
    for (const l of b.longi) addCap({ a: l[0], b: l[1], ra: CAP_A_R, rb: CAP_A_R, kind: KIND.BASKET, id: `basket.${b.id}`, priority: 3 })
  }
  const vp = data.vein.path
  for (let i = 0; i + 1 < vp.length; i++) addCap({ a: vp[i], b: vp[i + 1], ra: VEIN_R, rb: VEIN_R, kind: KIND.VEIN, id: 'VEIN0', priority: 9 })
  // VEIN0@x: the point of the vein at x (mm, default 0), at the live hypodermis
  ctx.anchors.set('VEIN0', (x) => {
    const xx = typeof x === 'number' ? x : 0
    for (let i = 0; i + 1 < vp.length; i++) {
      const a = vp[i]
      const b = vp[i + 1]
      if ((a[0] - xx) * (b[0] - xx) <= 0) {
        const t = b[0] === a[0] ? 0 : (xx - a[0]) / (b[0] - a[0])
        const p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]
        if (Math.abs(p[1]) > HALF) return null
        return [p[0], p[1], remapDepth(p[2], ctx.state?.settings?.hypodermisMm ?? 3.5, p[0], p[1])]
      }
    }
    return null
  })
  // loop:nearest -> apex of the capillary loop nearest the viewport target (§5.9)
  ctx.anchors.setResolver('loop', (rest, view) => {
    const t = view?.target ?? ctx.viewports?.main?.target ?? [0, 0, 0]
    const a = loopApex(Math.max(-HALF, Math.min(HALF, t[0])), Math.max(-HALF, Math.min(HALF, t[1])), ctx.state)
    return a ? [a.x, a.y, a.z] : null
  })
  const I = INVENTORY
  ctx.inventory.set(I.supVascularPlexus, 1)
  ctx.inventory.set(I.deepVascularPlexus, 1)
  ctx.inventory.set(I.verticalVesselPairs, data.pairs.length)
  ctx.inventory.set(I.perifollicularBaskets, data.baskets.length)
  ctx.inventory.set(I.dermalPapillae, Math.round(val('papillaDensityPerMm2') * 100))
  ctx.inventory.set(I.capillaryLoops, Math.round(val('capillaryLoopsPerMm2') * 100))
  ctx.inventory.set(I.cutaneousVein, data.vein ? 1 : 0)
  ctx.inventory.set(I.glomus, val('glomusBodies')) // acral only (§7.2)
}

// ---------------------------------------------------------------------------------------------
// The upper hairpin follows the analytic section. In Glass the lower stems
// bend to the nearest superficial arteriole and venule. Include the adjacent
// bins so a result within one bin width is exact even at a bin boundary.
export function plexusAttachments(edges) {
  const bins = new Map()
  const size = 0.3
  const bin = (v) => Math.floor(v / size)
  const key = (i, j) => i + 64 * j
  const segments = []
  for (const { path, type } of edges) {
    for (let k = 1; k < path.length; k++) {
      const a = path[k - 1]
      const b = path[k]
      const seg = { a, b, type }
      segments.push(seg)
      for (let i = bin(Math.min(a[0], b[0])) - 1; i <= bin(Math.max(a[0], b[0])) + 1; i++) {
        for (let j = bin(Math.min(a[1], b[1])) - 1; j <= bin(Math.max(a[1], b[1])) + 1; j++) {
          const id = key(i, j)
          if (!bins.has(id)) bins.set(id, [])
          bins.get(id).push(seg)
        }
      }
    }
  }
  return (x, y, type) => {
    let best = Infinity
    let point
    for (const list of [bins.get(key(bin(x), bin(y))) ?? [], segments]) {
      for (const seg of list) {
        if (seg.type !== type) continue
        const { a, b } = seg
        const dx = b[0] - a[0], dy = b[1] - a[1]
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / Math.max(1e-12, dx * dx + dy * dy)))
        const px = a[0] + dx * t, py = a[1] + dy * t
        const d2 = (x - px) ** 2 + (y - py) ** 2
        if (d2 >= best) continue
        best = d2
        point = [px, py, a[2] + (b[2] - a[2]) * t]
      }
      if (best <= size * size) break
    }
    return point
  }
}

const LOOP_VS_HEAD = /* glsl */ `
attribute vec2 aLoop;   // (t along the loop 0..3, ring angle)
attribute vec4 aPap;    // instanced: papilla centre xy, hash01, 0
attribute vec3 aArteriole;
attribute vec3 aVenule;
varying float vSdaLimb;
`
const LOOP_VS_NORMAL = /* glsl */ `
  ZoneF sdaF = sd_sampleZones(aPap.xy);
  LayerStack sdaS = sd_layers(aPap.xy, sdaF);
  vec4 sdaPap = vec4(aPap.xy, 1.0, aPap.z);
  vec2 sdaK;
  float sdaPlex, sdaRA, sdaRV;
  float sdaApex = sda_loopFrame(sdaPap, sdaS, sdaF, sdaK, sdaPlex, sdaRA, sdaRV);
  float sdaE = SDA_LOOP_HALF_SEP_MM;
  float sdaZc = sdaApex - sdaE;
  float sdaH = max(0.001, sdaZc - sdaPlex);
  float sdaArc = 3.14159265 * sdaE;
  // Reserve a full set of rings for the turn, however short the arc.
  float sdaS1 = clamp(aLoop.x, 0.0, 1.0) * sdaH + clamp(aLoop.x - 1.0, 0.0, 1.0) * sdaArc + max(aLoop.x - 2.0, 0.0) * sdaH;
  vec3 sdaC;
  vec3 sdaT;
  vec2 sdaKp = vec2(-sdaK.y, sdaK.x);
  if (sdaS1 < sdaH) {
    sdaC = vec3(aPap.xy - sdaE * sdaK, sdaPlex + sdaS1);
    sdaT = vec3(0.0, 0.0, 1.0);
    vSdaLimb = 0.0;
  } else if (sdaS1 < sdaH + sdaArc) {
    float a = (sdaS1 - sdaH) / sdaE;
    sdaC = vec3(aPap.xy - cos(a) * sdaE * sdaK, sdaZc + sin(a) * sdaE);
    sdaT = vec3(sin(a) * sdaK, cos(a));
    vSdaLimb = a / 3.14159265;
  } else {
    sdaC = vec3(aPap.xy + sdaE * sdaK, sdaZc - (sdaS1 - sdaH - sdaArc));
    sdaT = vec3(0.0, 0.0, -1.0);
    vSdaLimb = 1.0;
  }
  float sdaHp = SDA_LOOP_HEIGHT_MM * max(0.5, ZF_VESSELS_LOOP_HEIGHT(sdaF));
  float sdaTw = ZF_VESSELS_TORTUOSITY(sdaF) * smoothstep(sdaApex - sdaHp, sdaApex - 0.5 * sdaHp, sdaC.z);
  if (sdaTw > 0.0) sdaC.xy += sdaKp * sdaTw * sda_loopBend(sdaC.z - sdaApex, aPap.z);
  vec3 sdaB = vec3(sdaKp, 0.0);
  float sdaU = min(aLoop.x, 3.0 - aLoop.x) / 0.8;
  if (sdaU < 1.0) {
    vec3 junction = aLoop.x < 1.0 ? aArteriole : aVenule;
    vec3 mapping = vec3(1.0, -SDA_SKIN_TOTAL_MM, sda_baseDejMid(junction.xy));
    vec3 delta = sda_mapToLive(junction, mapping, sd_sampleZones(junction.xy)) - vec3(sdaC.xy, sdaPlex);
    // A quadratic bend meets the straight upper limb with zero slope.
    // Transport the tube frame with its tangent.
    sdaC += delta * (1.0 - sdaU) * (1.0 - sdaU);
    sdaT = normalize(sdaT - sign(sdaT.z) * delta * (2.0 * (1.0 - sdaU) / (0.8 * sdaH)));
    sdaB = normalize(sdaB - sdaT * dot(sdaT, sdaB));
  }
  vec3 sdaN = normalize(cross(sdaB, sdaT));
  vec3 sdaDir = cos(aLoop.y) * sdaN + sin(aLoop.y) * sdaB;
  vec3 sdaPos = sdaC + sdaDir * mix(sdaRA, sdaRV, vSdaLimb);
  vec3 objectNormal = sdaDir;
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif
`

function loopTemplate(limbSegs, arcSegs, radial) {
  // Sample each limb more densely toward its tip, where tortuosity acts.
  const ts = []
  const n = 2 * limbSegs + arcSegs
  for (let i = 0; i < limbSegs; i++) ts.push(1 - (1 - i / limbSegs) ** 2)
  for (let i = 0; i < arcSegs; i++) ts.push(1 + i / arcSegs)
  for (let i = 0; i <= limbSegs; i++) ts.push(2 + (i / limbSegs) ** 2)
  const pos = []
  const lp = []
  const idx = []
  ts.forEach((t) => {
    for (let k = 0; k < radial; k++) {
      pos.push(0, 0, 0)
      lp.push(t, (k / radial) * Math.PI * 2)
    }
  })
  for (let i = 0; i < n; i++)
    for (let k = 0; k < radial; k++) {
      const a = i * radial + k
      const b = i * radial + ((k + 1) % radial)
      idx.push(a, b, b + radial, a, b + radial, a + radial)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(pos.slice(), 3))
  g.setAttribute('aLoop', new Float32BufferAttribute(lp, 2))
  g.setIndex(new Uint32BufferAttribute(idx, 1))
  return g
}

/** Per-tier instance capacity of the near-target loop tiles (design; triangle budget §5.13). */
const LOOP_CAPACITY = [100, 700, 1600]

function buildLoops(ctx, group, superficial) {
  const tier = ctx.tier ?? 0
  const cap = LOOP_CAPACITY[tier]
  // Preserve the full hairpin arc on the middle tier. The narrow limbs
  // need fewer radial samples than the larger vessels in the same view.
  const geo = tier === 0 ? loopTemplate(4, 6, 4) : loopTemplate(8, 8, tier === 1 ? 5 : 6)
  const papAttr = new InstancedBufferAttribute(new Float32Array(cap * 4), 4)
  papAttr.setUsage(DynamicDrawUsage)
  geo.setAttribute('aPap', papAttr)
  const attach = plexusAttachments(superficial)
  const junctions = new Map()
  const artAttr = new InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(DynamicDrawUsage)
  const venAttr = new InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(DynamicDrawUsage)
  geo.setAttribute('aArteriole', artAttr)
  geo.setAttribute('aVenule', venAttr)
  const mat = new MeshStandardMaterial({ color: new Color(LIVING.capillary.hex), roughness: 0.6, clippingPlanes: ctx.clipPlanes })
  const pre = prelude({ stage: 'vertex' })
  const art = new Color(LIVING.capillary.hex)
  const ven = new Color(LIVING.venule.hex).lerp(art, 0.5)
  mat.onBeforeCompile = (shader) => {
    bindUniforms(shader, ctx, { uSdaArt: { value: art }, uSdaVen: { value: ven } })
    shader.vertexShader = afterCommon(shader.vertexShader, `${pre}\n${LOOP_VS_HEAD}`)
      .replace('#include <beginnormal_vertex>', LOOP_VS_NORMAL)
      .replace('#include <begin_vertex>', 'vec3 transformed = sdaPos;')
    shader.fragmentShader = afterCommon(shader.fragmentShader, 'uniform vec3 uSdaArt;\nuniform vec3 uSdaVen;\nvarying float vSdaLimb;').replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n  diffuseColor.rgb = mix(uSdaArt, uSdaVen, vSdaLimb);',
    )
    glassDepth(shader, ctx, 'loops')
  }
  mat.customProgramCacheKey = () => 'sdaLoops'
  const mesh = new InstancedMesh(geo, mat, cap)
  mesh.name = 'capillary-loops'
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.layers.set(LOD.L1)
  mesh.visible = false
  ctx.lod.register(mat, 1)
  group.add(mesh)
  // instance sets per viewport, unioned into the attribute
  const sets = { main: [], magnifier: [] }
  const last = { main: null, magnifier: null }
  function fill() {
    const a = papAttr.array
    let n = 0
    for (const list of [sets.main, sets.magnifier])
      for (const p of list) {
        if (n >= cap) break
        a[n * 4] = p.x
        a[n * 4 + 1] = p.y
        a[n * 4 + 2] = p.h
        a[n * 4 + 3] = 0
        const id = p.i + 256 * p.j
        if (!junctions.has(id)) {
          const dx = Math.cos(2 * Math.PI * p.h) * LOOP_HALF_SEP_MM
          const dy = Math.sin(2 * Math.PI * p.h) * LOOP_HALF_SEP_MM
          junctions.set(id, [attach(p.x - dx, p.y - dy, 'arteriole'), attach(p.x + dx, p.y + dy, 'venule')])
        }
        const [inlet, outlet] = junctions.get(id)
        artAttr.array.set(inlet, n * 3)
        venAttr.array.set(outlet, n * 3)
        n++
      }
    mesh.count = n
    for (const attr of [papAttr, artAttr, venAttr]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, n * attr.itemSize)
      attr.needsUpdate = true
    }
  }
  function onView(view) {
    const id = view.viewport === 'magnifier' ? 'magnifier' : 'main'
    if (!(view.H < 8 * 1.5)) {
      if (sets[id].length) {
        sets[id] = []
        last[id] = null
        fill()
      }
      return
    }
    const R = Math.min(1.5, Math.max(0.12, 0.6 * view.H))
    const cx = Math.max(-HALF, Math.min(HALF, view.target[0]))
    const cy = Math.max(-HALF, Math.min(HALF, view.target[1]))
    const l = last[id]
    if (l && Math.hypot(l.cx - cx, l.cy - cy) < 0.3 * R && Math.abs(l.R - R) < 0.25 * R) return
    last[id] = { cx, cy, R }
    const out = []
    const A = PAPILLA.A_MM
    const ROW = PAPILLA.ROW_MM
    const j0 = Math.floor((cy - R) / ROW) - 1
    const j1 = Math.ceil((cy + R) / ROW) + 1
    for (let j = j0; j <= j1; j++) {
      const i0 = Math.floor((cx - R) / A - 0.5 * j) - 1
      const i1 = Math.ceil((cx + R) / A - 0.5 * j) + 1
      for (let i = i0; i <= i1; i++) {
        const c = papillaCell(i, j)
        if (!c.hasLoop || Math.abs(c.x) > HALF || Math.abs(c.y) > HALF) continue
        const d = Math.hypot(c.x - cx, c.y - cy)
        if (d > R) continue
        out.push({ i, j, x: c.x, y: c.y, d, h: loopHash(i, j) })
      }
    }
    out.sort((p, q) => p.d - q.d)
    sets[id] = out.slice(0, id === 'main' ? Math.ceil(cap * 0.7) : Math.floor(cap * 0.3))
    fill()
  }
  return { mesh, onView }
}

/** Glass-mode meshes: plexuses (L1), vertical pairs + feeders, vein (L0), baskets (L1), instanced loops (L1). The
 * networks are split into 3 x 3 tiles so frustum culling draws only what a viewport sees. */
export function buildVessels(ctx, group, data) {
  const tier = ctx.tier ?? 0
  const tess = [{ radial: 3, radialLarge: 6 }, { radial: 6, radialLarge: 10 }, { radial: 8, radialLarge: 14 }][tier]
  const supM = createTiledMesher(tess)
  const deepM = createTiledMesher(tess)
  const art = LIVING.arteriole.hex
  const ven = LIVING.venule.hex
  for (const e of data.sup) supM.tube(e.path, e.r, { color: e.type === 'arteriole' ? art : ven, dil: 2, caps: true })
  for (const e of data.deep) deepM.tube(e.path, e.r, { color: e.type === 'arteriole' ? art : ven, dil: 3, caps: true })
  const vertM = createTiledMesher(tess)
  for (const p of data.pairs) {
    vertM.tube(p.art, p.artR, { color: art, dil: 3 })
    vertM.tube(p.ven, p.venR, { color: ven, dil: 3 })
    vertM.tube(p.artFeeder, DEEP_A_R, { color: art, dil: 3, caps: true })
    vertM.tube(p.venFeeder, DEEP_V_R, { color: ven, dil: 3, caps: true })
  }
  const basketM = createMesher({ radial: tier === 0 ? 3 : 5 })
  for (const b of data.baskets) {
    for (const ring of b.rings) basketM.tube(tier === 0 ? ring : smoothRing(ring, 3), CAP_A_R, { color: LIVING.capillary.hex, dil: 1 })
    for (const l of b.longi) basketM.tube(l, CAP_A_R, { color: LIVING.capillary.hex, dil: 1 })
  }
  const veinM = createMesher({ radial: tier === 0 ? 14 : 32 })
  veinM.tube(data.vein.path, VEIN_R, { color: ven })
  const mat = (key) => tubeMaterial(ctx, { vertexColors: true, roughness: 0.38, key })
  const l1 = (m) => {
    ctx.lod.register(m, 1)
    return m
  }
  const meshes = [
    ...tileMeshes(supM.build(), l1(mat('plexus-sup')), 'superficial-plexus', LOD.L1, ctx),
    ...tileMeshes(deepM.build(), l1(mat('plexus-deep')), 'deep-plexus', LOD.L1, ctx),
    ...tileMeshes(vertM.build(), mat('vertical'), 'vertical-vessels', LOD.L0, ctx),
    ...tileMeshes([basketM.build()], l1(mat('perifollicular')), 'perifollicular-baskets', LOD.L1, ctx),
    ...tileMeshes([veinM.build()], mat('vein'), 'cutaneous-vein', LOD.L0, ctx),
  ]
  const loops = buildLoops(ctx, group, data.sup)
  for (const m of meshes) group.add(m)
  meshes.push(loops.mesh)
  return { meshes, onView: loops.onView, triangles: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0) }
}
