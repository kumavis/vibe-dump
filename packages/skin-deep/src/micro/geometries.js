// src/micro/geometries.js — WP4. Shared low-poly cell geometries (SPEC §5.6 "Tier geometry"). All indexed (the vertex
// shader evaluates the live layer stack per vertex, so few unique vertices matter) and in a unit frame: cells span
// [-1, 1]^3 and the instance matrix carries the true half-extents in mm. Segment geometry ('fibre') runs along +y
// from 0 to 1 with radius 1 (endpoints are mapped separately in the vertex shader).
// Attribute `aArm` (0 body, 0..1 along a dendrite) lets the shader lengthen dendrites by epi.dendricity.
// Tier 0: icosahedron detail 0 (20 tris), 20-tri plates; tiers 1-2: detail 1 (80 tris).

import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CELL } from '../core/contract.js'

function finish(positions, normals, index, arm = null) {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  g.setAttribute('aArm', new Float32BufferAttribute(arm ?? new Array(positions.length / 3).fill(0), 1))
  g.setIndex(index)
  return g
}

function sphere(detail) {
  const ico = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv'))
  const p = [...ico.attributes.position.array]
  return finish(p, p.slice(), [...ico.index.array])
}

/** Hexagonal prism (corneocyte, granular, basal column): flat-shaded top/bottom, side quads; 20 triangles. */
function hexPrism() {
  const P = []
  const N = []
  const I = []
  const ring = (z) => [0, 1, 2, 3, 4, 5].map((k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3), z])
  for (const z of [1, -1]) {
    const b = P.length / 3
    for (const v of ring(z)) {
      P.push(...v)
      N.push(0, 0, z)
    }
    const fan = z > 0 ? [[0, 1, 2], [0, 2, 3], [0, 3, 5], [3, 4, 5]] : [[0, 2, 1], [0, 3, 2], [0, 5, 3], [3, 5, 4]]
    for (const t of fan) I.push(b + t[0], b + t[1], b + t[2])
  }
  for (let k = 0; k < 6; k++) {
    const a0 = (k * Math.PI) / 3
    const a1 = ((k + 1) * Math.PI) / 3
    const am = (a0 + a1) / 2
    const b = P.length / 3
    P.push(Math.cos(a0), Math.sin(a0), 1, Math.cos(a1), Math.sin(a1), 1, Math.cos(a1), Math.sin(a1), -1, Math.cos(a0), Math.sin(a0), -1)
    for (let i = 0; i < 4; i++) N.push(Math.cos(am), Math.sin(am), 0)
    I.push(b, b + 3, b + 1, b + 1, b + 3, b + 2)
  }
  return finish(P, N, I)
}

/** Fibre segment: hexagonal tube from y = 0 to y = 1, radius 1, open ends; 12 triangles. */
function fibre() {
  const P = []
  const N = []
  const I = []
  const S = 6
  for (let k = 0; k < S; k++) {
    const a = (k / S) * 2 * Math.PI
    P.push(Math.cos(a), 0, Math.sin(a), Math.cos(a), 1, Math.sin(a))
    N.push(Math.cos(a), 0, Math.sin(a), Math.cos(a), 0, Math.sin(a))
  }
  for (let k = 0; k < S; k++) {
    const a = 2 * k
    const b = 2 * ((k + 1) % S)
    I.push(a, a + 1, b, a + 1, b + 1, b)
  }
  return finish(P, N, I)
}

/** Biconcave disc (RBC): lathe of the classic Evans-Fung profile, axis z, radius 1, unit rim half-thickness. */
function disc(segments, R) {
  const prof = []
  for (let i = 0; i <= R; i++) {
    const r = Math.sin(0.5 * Math.PI * i / R)
    const r2 = r * r
    // Evans & Fung (1972) shape, normalised: half-thickness ~ sqrt(1 - r^2) (0.207 + 2.003 r^2 - 1.123 r^4) / 2
    const h = 0.5 * Math.sqrt(Math.max(0, 1 - r2)) * (0.207 + 2.003 * r2 - 1.123 * r2 * r2)
    prof.push([Math.min(r, 0.999), Math.max(h, 0.02)])
  }
  // The instance already supplies both the physical radius and the rim
  // half-thickness. Applying the aspect ratio here too made discs paper-thin.
  const peak = Math.max(...prof.map(([, h]) => h))
  for (const row of prof) row[1] /= peak
  prof.push([1, 0])
  const P = []
  const N = []
  const I = []
  const rows = prof.length
  for (const side of [1, -1]) {
    const base = P.length / 3
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * 2 * Math.PI
      const c = Math.cos(a)
      const sn = Math.sin(a)
      for (let i = 0; i < rows; i++) {
        const [r, h] = prof[i]
        P.push(r * c, r * sn, side * h)
        const i0 = Math.max(0, i - 1)
        const i1 = Math.min(rows - 1, i + 1)
        const dr = prof[i1][0] - prof[i0][0]
        const dh = prof[i1][1] - prof[i0][1]
        const nl = Math.hypot(dr, dh) || 1
        // outward normal of the profile curve (perpendicular to (dr, dh)), facing +side
        const nr = (-dh / nl) * side
        const nz = dr / nl
        N.push(nr * c * side, nr * sn * side, nz * side)
      }
    }
    for (let s = 0; s < segments; s++) {
      const s1 = (s + 1) % segments
      for (let i = 0; i < rows - 1; i++) {
        const a = base + s * rows + i
        const b = base + s1 * rows + i
        if (side > 0) I.push(a, a + 1, b, a + 1, b + 1, b)
        else I.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  const g = finish(P, N, I)
  g.computeVertexNormals()
  return g
}

/** Dendritic cell: small body (radius 0.15) + 5 tapered arms reaching radius 1 in a flattened star (z <= 0.35). */
function star(detail) {
  const body = mergeVertices(new IcosahedronGeometry(0.15, detail).deleteAttribute('normal').deleteAttribute('uv'))
  const P = [...body.attributes.position.array]
  const N = []
  for (let i = 0; i < P.length; i += 3) {
    const l = Math.hypot(P[i], P[i + 1], P[i + 2]) || 1
    N.push(P[i] / l, P[i + 1] / l, P[i + 2] / l)
  }
  const I = [...body.index.array]
  const arm = new Array(P.length / 3).fill(0)
  const ARMS = 5
  for (let k = 0; k < ARMS; k++) {
    const a = (k / ARMS) * 2 * Math.PI + 0.3 * Math.sin(k * 2.1)
    const up = 0.18 * Math.sin(k * 1.7 + 0.5) // arms wander up and down between neighbouring cells
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    const px = -dy
    const py = dx
    const b = P.length / 3
    const w0 = 0.022 // dendrites ~1-2 um thick at the base for a 50 um reach
    const pts = [[0.1, w0], [0.55, w0 * 0.55], [1.0, 0.008]]
    for (const [t, w] of pts) {
      const cx = dx * t
      const cy = dy * t
      const cz = up * t * t
      P.push(cx + px * w, cy + py * w, cz, cx, cy, cz + w, cx - px * w, cy - py * w, cz, cx, cy, cz - w)
      N.push(px, py, 0, 0, 0, 1, -px, -py, 0, 0, 0, -1)
      arm.push(t, t, t, t)
    }
    for (let seg = 0; seg < 2; seg++) {
      for (let q = 0; q < 4; q++) {
        const a0 = b + seg * 4 + q
        const a1 = b + seg * 4 + ((q + 1) % 4)
        I.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4)
      }
    }
  }
  return finish(P, N, I, arm)
}

/** Geometry name per CELL kind. */
export const KIND_GEOMETRY = Object.freeze({
  [CELL.corneocyte]: 'plate', [CELL.granular]: 'plate', [CELL.spinous]: 'sphere', [CELL.basal]: 'plate',
  [CELL.mitotic]: 'sphere', [CELL.melanocyte]: 'star', [CELL.langerhans]: 'star', [CELL.merkel]: 'sphere',
  [CELL.tcell]: 'sphere', [CELL.ienf]: 'fibre', [CELL.fibroblast]: 'sphere', [CELL.myofibroblast]: 'sphere',
  [CELL.collagen]: 'fibre', [CELL.elastic]: 'fibre', [CELL.oxytalan]: 'fibre', [CELL.mast]: 'sphere',
  [CELL.macrophage]: 'sphere', [CELL.ddc]: 'star', [CELL.endothelial]: 'sphere', [CELL.pericyte]: 'sphere',
  [CELL.rbc]: 'disc', [CELL.platelet]: 'sphere', [CELL.neutrophil]: 'sphere', [CELL.lymphocyte]: 'sphere',
  [CELL.eosinophil]: 'sphere', [CELL.monocyte]: 'sphere', [CELL.adipocyte]: 'sphere', [CELL.eccrineClear]: 'sphere',
  [CELL.eccrineDark]: 'sphere', [CELL.myoepithelial]: 'sphere', [CELL.sebocyte]: 'sphere',
  [CELL.bacteriaCoccus]: 'sphere', [CELL.bacteriaRod]: 'sphere', [CELL.hypha]: 'fibre', [CELL.spore]: 'sphere',
  [CELL.fibrin]: 'fibre', [CELL.atypicalKeratinocyte]: 'sphere', [CELL.naevusCell]: 'sphere',
  [CELL.melanomaCell]: 'sphere', [CELL.sunburnCell]: 'sphere',
})

/** createGeometries(tier) -> { name: BufferGeometry } (shared bases; pools clone the attributes they need). */
export function createGeometries(tier) {
  const d = tier >= 1 ? 1 : 0
  return {
    sphere: sphere(d),
    plate: hexPrism(),
    fibre: fibre(),
    disc: disc(tier >= 1 ? 14 : 8, tier >= 1 ? 6 : 4),
    star: star(0),
  }
}

/** Triangles of a geometry. */
export const triCount = (g) => (g.index ? g.index.count / 3 : g.attributes.position.count / 3)
