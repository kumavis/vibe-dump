// src/anatomy/vesicles.js — WP2. JS twin of the surface-vesicle sites of GLSL `sda_vesicle` (glsl/structures.glsl.js,
// §4.2.2 surface.vesiclesPerCm2 / vesicleMm). A fixed jittered lattice of candidate sites (1.6 mm cells); a site holds a
// vesicle when its hash is below density x cell area, both read at the SITE CENTRE (QC F20), with a radius of
// 0.5 x vesicleMm x (0.75 .. 1.25). Lets a scenario aim a magnifier at a vesicle that a cut face actually crosses (QC F10).
// Pure, Node-importable.

import { pcg3d } from '../core/rng.js'
import { GLOBAL_SEED } from '../core/contract.js'
import { sampleTissue } from '../core/zones.js'

export const VESICLE_CELL_MM = 1.6 // design (structures.glsl.js)
const SALT = 0xa0f1

/** Candidate site of lattice cell (i, j): { c: [x, y], u: hash in [0, 1), sizeU: 0..1 }. */
function site(i, j) {
  const h = pcg3d(i | 0, j | 0, (GLOBAL_SEED ^ SALT) >>> 0)
  const jx = (h[0] >>> 8) / 16777216 - 0.5
  const jy = (h[1] >>> 8) / 16777216 - 0.5
  return {
    c: [(i + 0.5 + 0.6 * jx) * VESICLE_CELL_MM, (j + 0.5 + 0.6 * jy) * VESICLE_CELL_MM],
    u: (h[2] >>> 8) / 16777216,
    sizeU: ((h[0] >>> 3) & 255) / 255,
  }
}

/**
 * vesicleSites(state, rect = [-5, -5, 5, 5]) -> [{ c: [x, y], r }] — every vesicle of the state whose centre lies in
 * rect (mm), as the GPU draws them.
 */
export function vesicleSites(state, rect = [-5, -5, 5, 5]) {
  const out = []
  const [x0, y0, x1, y1] = rect
  for (let j = Math.floor(y0 / VESICLE_CELL_MM) - 1; j <= Math.floor(y1 / VESICLE_CELL_MM) + 1; j++)
    for (let i = Math.floor(x0 / VESICLE_CELL_MM) - 1; i <= Math.floor(x1 / VESICLE_CELL_MM) + 1; i++) {
      const s = site(i, j)
      if (s.c[0] < x0 || s.c[0] > x1 || s.c[1] < y0 || s.c[1] > y1) continue
      const f = sampleTissue(state, s.c[0], s.c[1])
      const dens = f.surface.vesiclesPerCm2 ?? 0
      if (!(dens > 0) || s.u >= (dens * VESICLE_CELL_MM * VESICLE_CELL_MM) / 100) continue
      out.push({ c: s.c, r: 0.5 * f.surface.vesicleMm * (0.75 + 0.5 * s.sizeU) })
    }
  return out
}

/**
 * vesiclesOnPlane(state, axis 'x' | 'y', pos) -> [{ c, r, chord }] — vesicles a cut plane (x = pos or y = pos)
 * passes through, sorted by the chord the plane cuts (widest first).
 */
export function vesiclesOnPlane(state, axis, pos) {
  const k = axis === 'x' ? 0 : 1
  return vesicleSites(state)
    .map((v) => ({ ...v, chord: 2 * Math.sqrt(Math.max(0, v.r * v.r - (v.c[k] - pos) ** 2)) }))
    .filter((v) => v.chord > 0)
    .sort((a, b) => b.chord - a.chord)
}
