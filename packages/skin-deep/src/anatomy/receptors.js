// src/anatomy/receptors.js — WP2. Sensory end organs of hairy dorsal forearm skin (SPEC §2.6, §2.10, §7.2):
//   TD0  one Merkel touch dome beside F01 (0.3 mm epidermal disc, raised 5 um, 30 Merkel cells: the cells themselves
//        are WP4 bricks); shown at the basal layer with its afferent twig from the superficial nerve plexus
//   RU0  one Ruffini ending (1.0 x 0.15 mm spindle, reticular dermis 0.8 mm, long axis along y), flagged
//        "sparse / debated"
//   PC0  the Pacinian corpuscle (1.0 x 0.5 mm, DAT 4.6 mm) ONLY with the "rare structures" toggle (default 0)
//   Meissner corpuscles and Krause end bulbs: 0, never drawn (glabrous / mucocutaneous only).

import { Mesh } from 'three'
import { val } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { INVENTORY, LOD, KIND } from '../core/contract.js'
import { surfaceHeight } from '../core/layers.js'
import { createMesher, mapToLive, vec } from './tube.js'
import { tubeMaterial } from './materials.js'

const TD_D = val('touchDomeDiameterMm')
const BASAL_MM = (val('epidermisTotalUm') - val('basalCellHeightUm') / 2) / 1000 // basal layer level below the surface
const TWIG_R = 0.01 // design: afferent twig radius (20 um, the low end of dermalFascicleUm 20-200)

function nearestNode(nodes, p) {
  let best = nodes[0]
  let bd = Infinity
  for (const n of nodes) {
    const d = (n[0] - p[0]) ** 2 + (n[1] - p[1]) ** 2
    if (d < bd) {
      bd = d
      best = n
    }
  }
  return best
}

export function receptorsData(layout) {
  const td = layout.touchDome
  const tdTop = surfaceHeight(td.c[0], td.c[1])
  const tdCentre = [td.c[0], td.c[1], tdTop - BASAL_MM]
  const ru = layout.ruffini
  const [ruL, ruW] = ru.sizeMm
  const pc = layout.pacinian
  const [pcL, pcW] = pc.sizeMm
  const supNode = nearestNode(layout.nervePlexusSup.nodes, tdCentre)
  const deepNode = nearestNode(layout.nervePlexusDeep.nodes, ru.c)
  return {
    touchDome: { id: td.id, centre: tdCentre, r: TD_D / 2, twig: [supNode, [tdCentre[0], tdCentre[1], tdCentre[2] - 0.04], tdCentre] },
    ruffini: { id: ru.id, c: ru.c, half: (ruL - ruW) / 2, r: ruW / 2, axis: ru.axis, twig: [deepNode, vec.add(ru.c, [0, -ruL / 2, 0])], debated: ru.debated },
    pacinian: { id: pc.id, c: pc.c, half: (pcL - pcW) / 2, r: pcW / 2, axis: [1, 0, 0] },
  }
}

export function registerReceptors(ctx, data, addCap) {
  const td = data.touchDome
  // the disc as five horizontal strips at the basal layer (capsules cannot be discs)
  for (let k = -2; k <= 2; k++) {
    const dy = (k / 2.5) * td.r
    const hl = Math.sqrt(Math.max(0, td.r * td.r - dy * dy)) - 0.03
    if (hl <= 0) continue
    addCap({ a: [td.centre[0] - hl, td.centre[1] + dy, td.centre[2]], b: [td.centre[0] + hl, td.centre[1] + dy, td.centre[2]], ra: 0.03, rb: 0.03, kind: KIND.TOUCH_DOME, id: td.id, priority: 8 })
  }
  const ru = data.ruffini
  addCap({ a: vec.sub(ru.c, vec.scale(ru.axis, ru.half)), b: vec.add(ru.c, vec.scale(ru.axis, ru.half)), ra: ru.r, rb: ru.r, kind: KIND.RUFFINI, id: ru.id, priority: 8 })
  const pc = data.pacinian
  // registered once (LR-3); the section shader shows it only when settings.showRare is on
  addCap({ a: vec.sub(pc.c, vec.scale(pc.axis, pc.half)), b: vec.add(pc.c, vec.scale(pc.axis, pc.half)), ra: pc.r, rb: pc.r, kind: KIND.PACINIAN, id: pc.id, priority: 9 })
  ctx.anchors.set(td.id, () => mapToLive([td.centre[0], td.centre[1], surfaceHeight(td.centre[0], td.centre[1])], ctx.state))
  ctx.anchors.set(ru.id, () => mapToLive(ru.c, ctx.state))
  ctx.anchors.set(pc.id, () => (ctx.settings?.showRare ? mapToLive(pc.c, ctx.state) : null))
  const I = INVENTORY
  ctx.inventory.set(I.touchDomes, val('touchDomes'))
  ctx.inventory.set(I.merkelCells, val('merkelPerDome'))
  ctx.inventory.set(I.ruffini, val('ruffiniEndings'))
  ctx.inventory.set(I.pacinian, ctx.settings?.showRare ? 1 : val('pacinianDefault'))
  ctx.inventory.set(I.meissner, val('meissnerCorpuscles'))
  ctx.inventory.set(I.krause, val('krauseBulbs'))
}

export function buildReceptors(ctx, group, data) {
  const tier = ctx.tier ?? 0
  const seg = tier === 0 ? 10 : 18
  // touch dome (L1): a thin disc at the basal layer + its twig
  const tdM = createMesher({ radial: 4 })
  const td = data.touchDome
  tdM.ellipsoid(td.centre, [td.r, td.r, 0.006], { color: LIVING.nerve.hex, seg })
  tdM.tube(td.twig, TWIG_R, { color: LIVING.nerve.hex })
  // Ruffini (L1): spindle along y + twig
  const ru = data.ruffini
  tdM.ellipsoid(ru.c, [ru.r, ru.half + ru.r, ru.r], { color: LIVING.septumFascia.hex, seg })
  tdM.tube(ru.twig, TWIG_R, { color: LIVING.nerve.hex })
  const meso = new Mesh(tdM.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.4, key: 'receptors' }))
  meso.name = 'touch-dome-ruffini'
  meso.layers.set(LOD.L1)
  ctx.lod.register(meso.material, 1)
  // Pacinian (L0, rare toggle only): nested lamellae around the inner core
  const pcM = createMesher()
  const pc = data.pacinian
  for (const k of [1, 0.78, 0.56]) pcM.ellipsoid(pc.c, [(pc.half + pc.r) * k, pc.r * k, pc.r * k], { color: LIVING.septumFascia.hex, seg: seg + 6 })
  const pac = new Mesh(pcM.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.25, transparent: true, opacity: 0.35, depthWrite: false, key: 'pacinian' }))
  pac.name = 'pacinian'
  pac.layers.set(LOD.L0)
  pac.renderOrder = 4
  const coreM = createMesher()
  coreM.ellipsoid(pc.c, [pc.half * 0.7, pc.r * 0.18, pc.r * 0.18], { color: LIVING.nerve.hex, seg })
  const core = new Mesh(coreM.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.4, key: 'receptors-core' }))
  core.name = 'pacinian-core'
  core.layers.set(LOD.L0)
  for (const m of [meso, pac, core]) {
    m.visible = false
    group.add(m)
  }
  return { meshes: [meso], rare: [pac, core], triangles: [meso, pac, core].reduce((s, m) => s + m.geometry.index.count / 3, 0) }
}
