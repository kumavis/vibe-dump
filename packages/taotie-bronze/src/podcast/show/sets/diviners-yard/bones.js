// diviners-yard — oracle-bone geometry: a trimmed turtle plastron (bridges cut
// off, rounded front lobe, notched hind lobe) and an ox scapula (wide blade,
// narrow neck, glenoid socket). Unit outlines, x ∈ [−0.5, 0.5], y ∈ [−0.5, 0.5]
// (+y = front lobe / blade top); the textures in ./textures.js use the same frame.
import { THREE } from '../../set-kit.js'

const half = [
  [0, 0.5], [0.12, 0.49], [0.22, 0.45], [0.3, 0.38], [0.34, 0.29], [0.355, 0.18], // front lobe
  [0.41, 0.15], [0.42, 0.06], [0.42, -0.06], [0.39, -0.12], // the trimmed bridge
  [0.35, -0.16], [0.33, -0.27], [0.28, -0.37], [0.21, -0.45], [0.15, -0.5], [0.1, -0.47], [0.05, -0.43], [0, -0.42], // hind lobe + anal notch
]
export const PLASTRON = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]

export const SCAPULA = [
  [-0.24, 0.47], [-0.08, 0.5], [0.1, 0.5], [0.27, 0.45], [0.25, 0.3], [0.19, 0.12], [0.13, -0.08], [0.09, -0.26],
  [0.08, -0.33], [0.13, -0.38], [0.14, -0.45], [0.08, -0.5], [-0.02, -0.51], [-0.11, -0.47], [-0.12, -0.4], [-0.07, -0.33],
  [-0.08, -0.26], [-0.13, -0.08], [-0.18, 0.12], [-0.22, 0.3],
]

/**
 * Extrude a unit outline into a thin slab, sized w × l (mm) and t thick, lying in the XY plane
 * (front face toward +Z). UVs map the outline's unit square to [0,1]² so the textures line up.
 */
export function slab(outline, w, l, t, { bevel = 0.012, curve = 0 } = {}) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
  const geo = new THREE.ExtrudeGeometry(shape, { depth: t / l, bevelEnabled: true, bevelThickness: bevel * 0.6, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 })
  // UVs: the generator uses raw x,y for caps; shift to [0,1]
  const uv = geo.attributes.uv, pos = geo.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) + 0.5, pos.getY(i) + 0.5)
  geo.translate(0, 0, -t / l / 2)
  // a gentle dome across the width (plastrons and blades are not flat)
  if (curve) for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - curve * pos.getX(i) ** 2 * 4)
  geo.scale(w, l, l)
  geo.computeVertexNormals()
  return geo
}
