// src/anatomy/muscle.js — WP2. Extensor muscle under the deep fascia (SPEC §1.4, §2.7): fibres 50 um and fascicles
// 1 mm running along x (proximal-distal). The cut faces show the fibres analytically (section.glsl.js sda_muscle:
// fibre polygons on the x faces, fibre stripes on the y faces, perimysium between fascicles, sarcomere striation
// at cell zoom). In Glass mode the epimysium surface (top of the muscle, at the live deep-fascia bottom) is drawn as
// an opaque floor with its fascicle lines, so the translucent block has a recognisable base. No panniculus carnosus
// (§7.2).

import { Mesh, Color } from 'three'
import { val } from '../data/anatomy.js'
import { LIVING } from '../data/palette.js'
import { LOD } from '../core/contract.js'
import { createMesher } from './tube.js'
import { tubeMaterial } from './materials.js'

const HALF = 5
const FASCICLE_MM = val('muscleFascicleMm') // one floor strip per fascicle

export function buildMuscle(ctx, group) {
  const m = createMesher()
  const steps = ctx.tier === 0 ? 2 : 4
  const N = Math.round(10 / FASCICLE_MM) * steps
  for (let j = 0; j < N; j++) {
    // one strip per fascicle along x; alternate shade so the fascicles read
    const y0 = -HALF + (10 * j) / N
    const y1 = y0 + 10 / N
    const shade = Math.floor(j / steps) % 2 ? new Color(LIVING.muscle.hex) : new Color(LIVING.muscle.hex).multiplyScalar(0.88)
    for (let i = 0; i < N; i++) {
      const x0 = -HALF + (10 * i) / N
      const x1 = x0 + 10 / N
      m.polygon([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { color: shade, mapFn: () => [3, 4, 0], normal: [0, 0, 1] })
    }
  }
  const floor = new Mesh(m.build(), tubeMaterial(ctx, { vertexColors: true, roughness: 0.5, key: 'muscle' }))
  floor.name = 'muscle-epimysium'
  floor.layers.set(LOD.L0)
  floor.visible = false
  group.add(floor)
  return { meshes: [floor], triangles: floor.geometry.index.count / 3 }
}
