// src/anatomy/eccrine.js — WP2. The 108 eccrine sweat glands of the block (SPEC §2.4, §2.10), from layout.eccrine:
//   coil      a 4 mm tubule (eccrineTubuleLengthMm) packed in a 0.45 mm glomerulus centred at the layout coil centre
//             (1.30 +/- 0.12 mm): the first half secretory (60 um OD), the second half coiled duct (35 um OD); a
//             deterministic steered walk from the gland's coilSeed, confined so the tubule never leaves the glomerulus
//   duct      straight-ish dermal duct (35 um OD) from the top of the coil to the DEJ under the pore (drift <= 0.15 mm,
//             layout.js), entering at the junction
//   acro      the acrosyringium: 2.5 turns through the viable epidermis + 1 in the stratum corneum (acrosyringiumTurns),
//             drawn as its 12 um lumen, opening at the pore (40 um, on a plateau, >= 0.25 mm from any orifice)
//   basket    the periglandular capillary basket (3 rings around the coil)
// All parts register capsules (section shader, picking), anchors (Exxx.coil / .duct@depth / .acro / .pore) and the
// inventory rows eccrineGlands and periglandularBaskets.

import { val } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD, KIND } from '../core/contract.js'
import { mulberry32 } from '../core/rng.js'
import { surfaceHeight, layerStackF } from '../core/layers.js'
import { defaultFields } from '../core/fields.js'
import { createTiledMesher, mapToLive, vec, smoothRing } from './tube.js'
import { tubeMaterial, tileMeshes } from './materials.js'

const R_GLOM = val('eccrineCoilDiameterMm') / 2 // 0.225
const R_SEC = val('eccrineSecretoryOdUm') / 2000 // 0.030
const R_DUCT = val('eccrineDuctOdUm') / 2000 // 0.0175
const LUMEN_R = 0.006 // duct lumen 12 um (§2.4 eccrineDuctOdUm note "lumen 12")
const TUBULE_MM = val('eccrineTubuleLengthMm') // 4, ~half secretory
const TURNS = val('acrosyringiumTurns') // [2.5 viable, 1 SC]
const SC_MM = val('scThicknessUm') / 1000
const CAP_R = val('capillaryArterialOdUm') / 2000
const WALK_STEP = 0.02 // design: walk step of the coil generator (mm)
const SPIRAL_R = 0.01 // design: radius of the acrosyringium helix (mm)
const BASE_FIELDS = defaultFields()

/** Coil centreline of one gland: [{ p, secretory }] (pure function of the layout gland). */
export function coilPath(e) {
  const rng = mulberry32(e.coilSeed)
  const c = e.coilCentre
  const n = Math.round(TUBULE_MM / WALK_STEP)
  const exit = [c[0], c[1], c[2] + 0.8 * (R_GLOM - R_SEC)]
  const rmax = R_GLOM - R_SEC // tube centre never beyond this: the tubule stays inside the glomerulus
  let p = [c[0] + (rng() - 0.5) * 0.1, c[1] + (rng() - 0.5) * 0.1, c[2] - 0.6 * rmax]
  let d = vec.norm([rng() - 0.5, rng() - 0.5, rng() - 0.5])
  const out = []
  for (let k = 0; k <= n; k++) {
    out.push({ p: [...p], secretory: k < n / 2 })
    const rnd = vec.norm([rng() - 0.5, rng() - 0.5, rng() - 0.5])
    d = vec.norm(vec.add(d, vec.scale(rnd, 0.6)))
    const rel = vec.sub(p, c)
    const dist = vec.len(rel)
    // (QC A14) a soft wall only near the glomerulus envelope and a gentle outward push in its core, so the 4 mm tubule
    // packs the whole 0.45 mm glomerulus (outer envelope ~0.45 mm) instead of a ~0.3 mm ball in its middle
    if (dist > 0.88 * rmax) d = vec.norm(vec.sub(d, vec.scale(rel, (2.4 * (dist - 0.88 * rmax)) / (0.12 * rmax * dist))))
    else if (dist > 1e-6 && dist < 0.6 * rmax) d = vec.norm(vec.add(d, vec.scale(rel, (0.7 * (0.6 * rmax - dist)) / (0.6 * rmax * dist))))
    if (k > 0.85 * n) d = vec.norm(vec.add(d, vec.scale(vec.norm(vec.sub(exit, p)), 2.5)))
    p = vec.add(p, vec.scale(d, WALK_STEP))
    const r2 = vec.sub(p, c)
    const l2 = vec.len(r2)
    if (l2 > rmax) p = vec.add(c, vec.scale(r2, rmax / l2))
  }
  out.push({ p: exit, secretory: false })
  return out
}

/** Baseline DEJ entry point under the pore (rete level if the pore lies over a papilla). */
function ductEntry(e) {
  const [px, py] = e.pore
  const st = layerStackF(px, py, BASE_FIELDS, null)
  return [px, py, Math.min(st.dej, st.dejMid)]
}

function bezier(p0, p1, p2, p3, n) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    out.push([0, 1, 2].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]))
  }
  return out
}

/** eccrineData(layout) -> per gland { id, pore, coilCentre, coil, duct, acro, basket } (baseline coordinates). */
export function eccrineData(layout) {
  return layout.eccrine.map((e) => {
    const coil = coilPath(e)
    const exit = coil[coil.length - 1].p
    const entry = ductEntry(e)
    const duct = bezier(exit, vec.add(exit, [0, 0, 0.35]), vec.sub(entry, [0, 0, 0.3]), entry, 20)
    // acrosyringium helix: radius tapers to 0 at both ends so it joins the duct and opens at the pore centre
    const top = surfaceHeight(e.pore[0], e.pore[1])
    const scBot = top - SC_MM
    const acro = []
    const perTurn = 12
    const nV = Math.round(TURNS[0] * perTurn)
    const nS = Math.round(TURNS[1] * perTurn)
    const ph0 = ((e.coilSeed >>> 8) / 16777216) * Math.PI * 2
    for (let i = 0; i <= nV + nS; i++) {
      const z = i <= nV ? entry[2] + ((scBot - entry[2]) * i) / nV : scBot + ((top - scBot) * (i - nV)) / nS
      const ang = ph0 + (i / perTurn) * Math.PI * 2
      const taper = Math.min(1, i / 4, (nV + nS - i) / 3)
      acro.push([e.pore[0] + SPIRAL_R * taper * Math.cos(ang), e.pore[1] + SPIRAL_R * taper * Math.sin(ang), z])
    }
    // periglandular basket: 3 capillary rings around the glomerulus
    const basket = []
    const c = e.coilCentre
    for (const hf of [-0.55, 0, 0.55]) {
      const h = hf * R_GLOM
      const rr = Math.sqrt(R_GLOM * R_GLOM - h * h) + 0.012
      const ring = []
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 2 + hf
        ring.push([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + h])
      }
      basket.push(ring)
    }
    return { id: e.id, index: e.index, pore: e.pore, coilCentre: e.coilCentre, coil, duct, acro, basket, entry }
  })
}

const PRIORITY = { coil: 7, duct: 7, acro: 8, basket: 3 }

/** Capsules, anchors and inventory (works on the headless ctx). */
export function registerEccrine(ctx, data, addCap) {
  for (const g of data) {
    for (let i = 0; i + 4 < g.coil.length; i += 4) {
      const a = g.coil[i]
      const b = g.coil[Math.min(g.coil.length - 1, i + 4)]
      const sec = a.secretory && b.secretory
      addCap({ a: a.p, b: b.p, ra: sec ? R_SEC : R_DUCT, rb: sec ? R_SEC : R_DUCT, kind: sec ? KIND.ECCRINE_COIL : KIND.ECCRINE_DUCT, id: `${g.id}.coil`, priority: PRIORITY.coil })
    }
    for (let i = 0; i + 1 < g.duct.length; i++) addCap({ a: g.duct[i], b: g.duct[i + 1], ra: R_DUCT, rb: R_DUCT, kind: KIND.ECCRINE_DUCT, id: `${g.id}.duct`, priority: PRIORITY.duct })
    for (let i = 0; i + 1 < g.acro.length; i++) addCap({ a: g.acro[i], b: g.acro[i + 1], ra: LUMEN_R, rb: LUMEN_R, kind: KIND.ACROSYRINGIUM, id: `${g.id}.acro`, priority: PRIORITY.acro })
    for (const ring of g.basket) for (let i = 0; i + 1 < ring.length; i++) addCap({ a: ring[i], b: ring[i + 1], ra: CAP_R, rb: CAP_R, kind: KIND.BASKET, id: `${g.id}.basket`, priority: PRIORITY.basket })
    const st = () => ctx.state
    ctx.anchors.set(`${g.id}.coil`, () => mapToLive(g.coilCentre, st()))
    ctx.anchors.set(`${g.id}.duct`, (depth) => {
      // point on the dermal duct at `depth` mm below the surface (default: halfway up)
      const top = surfaceHeight(g.pore[0], g.pore[1])
      const want = typeof depth === 'number' ? top - depth : (g.duct[0][2] + g.duct[g.duct.length - 1][2]) / 2
      let best = g.duct[0]
      for (const p of g.duct) if (Math.abs(p[2] - want) < Math.abs(best[2] - want)) best = p
      return mapToLive(best, st())
    })
    ctx.anchors.set(`${g.id}.acro`, () => mapToLive(g.acro[Math.round(g.acro.length * 0.4)], st()))
    ctx.anchors.set(`${g.id}.pore`, () => {
      const s = st()
      const top = mapToLive([g.pore[0], g.pore[1], surfaceHeight(g.pore[0], g.pore[1])], s)
      return top
    })
  }
  ctx.inventory.set(INVENTORY.eccrineGlands, data.length)
  ctx.inventory.set(INVENTORY.periglandularBaskets, data.length)
}

/** Glass-mode meshes: coils + ducts (L0), acrosyringia and baskets (L1); smaller tiles keep distant coils out of close views. */
export function buildEccrine(ctx, group, data) {
  const tier = ctx.tier ?? 0
  const T = [
    { radial: 3, radialLarge: 4, every: 6, perTurn: 6, ring: 6 },
    { radial: 6, radialLarge: 8, every: 2, perTurn: 12, ring: 8 },
    { radial: 8, radialLarge: 12, every: 1, perTurn: 12, ring: 8 },
  ][tier]
  const tiles = tier === 0 ? 3 : 6
  const coilM = createTiledMesher({ radial: T.radial, radialLarge: T.radialLarge }, tiles)
  const acroM = createTiledMesher({ radial: tier === 0 ? 3 : 5 }, tiles)
  const basketM = createTiledMesher({ radial: tier === 0 ? 3 : 5 }, tiles)
  const ductEvery = Math.max(1, Math.round(T.every / 2))
  for (const g of data) {
    const pts = g.coil.filter((_, i) => i % T.every === 0 || i === g.coil.length - 1)
    coilM.tube(pts.map((q) => q.p), pts.map((q) => (q.secretory ? R_SEC : R_DUCT)), { color: LIVING.sweatCoil.hex })
    coilM.tube(g.duct.filter((_, i) => i % ductEvery === 0 || i === g.duct.length - 1), R_DUCT, { color: LIVING.sweatCoil.hex })
    const step = Math.max(1, Math.round(12 / T.perTurn))
    acroM.tube(g.acro.filter((_, i) => i % step === 0 || i === g.acro.length - 1), LUMEN_R, { color: LIVING.interstitialFluid.hex })
    for (const ring of g.basket) {
      const pts2 = []
      for (let k = 0; k <= T.ring; k++) pts2.push(ring[Math.round((k / T.ring) * (ring.length - 1))])
      basketM.tube(tier === 0 ? pts2 : smoothRing(pts2, 3), CAP_R, { color: LIVING.capillary.hex, dil: 1 })
    }
  }
  const l1 = (m) => {
    ctx.lod.register(m, 1)
    return m
  }
  const meshes = [
    ...tileMeshes(coilM.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.45, key: 'eccrine' }), 'eccrine-coils', LOD.L0, ctx),
    ...tileMeshes(acroM.build(), l1(tubeMaterial(ctx, { vertexColors: true, roughness: 0.3, key: 'eccrine-acro' })), 'acrosyringia', LOD.L1, ctx),
    ...tileMeshes(basketM.build(), l1(tubeMaterial(ctx, { vertexColors: true, roughness: 0.45, key: 'baskets' })), 'periglandular-baskets', LOD.L1, ctx),
  ]
  for (const m of meshes) group.add(m)
  return { meshes, triangles: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0) }
}
