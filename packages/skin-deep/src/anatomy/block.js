// src/anatomy/block.js — WP2. The excised block's five cut faces and the microtome cap (SPEC §1.1, §5.7).
// The four side faces span z = -10 .. +2 (room for a 1.5 mm hypertrophic ridge) and the SectionMaterial discards
// above the analytic zTop, so the faces' top edge is pixel-exact with the GPU-displaced surface; the bottom face is
// the muscle at z = -10. The cap is one quad on the microtome plane (axis x or y) with the same material; the
// microtome keeps coordinate >= pos and removes the half toward the default camera (SPEC-ERRATA WP1b-2).

import { Mesh, BufferGeometry, Float32BufferAttribute, PlaneGeometry } from 'three'
import { LOD } from '../core/contract.js'

const HALF = 5
const BOTTOM = -10
const FACE_TOP = 2 // §5.7

function facesGeometry() {
  const pos = []
  const nrm = []
  const quad = (a, b, c, d, n) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    for (let i = 0; i < 6; i++) nrm.push(...n)
  }
  const T = FACE_TOP
  const B = BOTTOM
  const H = HALF
  quad([-H, -H, B], [H, -H, B], [H, -H, T], [-H, -H, T], [0, -1, 0]) // -y (radial)
  quad([H, H, B], [-H, H, B], [-H, H, T], [H, H, T], [0, 1, 0]) // +y (ulnar)
  quad([-H, H, B], [-H, -H, B], [-H, -H, T], [-H, H, T], [-1, 0, 0]) // -x (distal)
  quad([H, -H, B], [H, H, B], [H, H, T], [H, -H, T], [1, 0, 0]) // +x (proximal)
  quad([-H, -H, B], [-H, H, B], [H, H, B], [H, -H, B], [0, 0, -1]) // bottom
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nrm, 3))
  g.computeBoundingSphere()
  return g
}

/** buildBlock(ctx, group, { section, glass }) -> { faces, caps, update(display) } */
export function buildBlock(ctx, group, { section, glass }) {
  const faces = new Mesh(facesGeometry(), section)
  faces.name = 'block-faces'
  faces.layers.set(LOD.L0)
  // The section is a window through the specimen. Only the natural skin receives shaft shadows.
  faces.receiveShadow = false
  group.add(faces)
  // caps: one quad per axis, built in place at coordinate 0 facing the removed side (-x / -y), moved to pos
  const gx = new PlaneGeometry(2 * HALF, FACE_TOP - BOTTOM)
  // local (u, v) -> world (y, z) at x = 0, normal -x
  {
    const p = gx.attributes.position
    const n = gx.attributes.normal
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i)
      const v = p.getY(i) + (FACE_TOP + BOTTOM) / 2
      p.setXYZ(i, 0, -u, v)
      n.setXYZ(i, -1, 0, 0)
    }
  }
  const gy = new PlaneGeometry(2 * HALF, FACE_TOP - BOTTOM)
  {
    const p = gy.attributes.position
    const n = gy.attributes.normal
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i)
      const v = p.getY(i) + (FACE_TOP + BOTTOM) / 2
      p.setXYZ(i, u, 0, v)
      n.setXYZ(i, 0, -1, 0)
    }
  }
  gx.computeBoundingSphere()
  gy.computeBoundingSphere()
  const capX = new Mesh(gx, section)
  const capY = new Mesh(gy, section)
  capX.name = 'microtome-cap-x'
  capY.name = 'microtome-cap-y'
  for (const c of [capX, capY]) {
    c.layers.set(LOD.L0)
    c.visible = false
    c.receiveShadow = false
    group.add(c)
  }
  ctx.lod.register(glass, null, faces)

  function update(display) {
    const g = !!display?.glass
    const mat = g ? glass : section
    faces.material = mat
    capX.material = mat
    capY.material = mat
    faces.renderOrder = g ? 10 : 0
    capX.renderOrder = g ? 10 : 0
    capY.renderOrder = g ? 10 : 0
    const m = display?.microtome
    capX.visible = !!m && m.axis !== 'y'
    capY.visible = !!m && m.axis === 'y'
    if (m) {
      capX.position.set(m.pos, 0, 0)
      capY.position.set(0, m.pos, 0)
      capX.updateMatrixWorld()
      capY.updateMatrixWorld()
    }
  }
  return { faces, caps: [capX, capY], update }
}
