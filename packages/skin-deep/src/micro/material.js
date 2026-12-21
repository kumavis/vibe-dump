// src/micro/material.js — WP4. The ONE ShaderMaterial shared by every cell pool (one program for all cell kinds;
// draw calls = one per live kind, §5.6). Shared uniforms are the ctx.uniforms objects; WP4 adds its zone texture
// (`uSdmZoneTex`) and its clock (`uSdmClock`, fade-in). Clipped by the shared 6 planes (§5.7). Registered with
// ctx.lod as band 2 (dithered L2 fade, per viewport).

import { ShaderMaterial, DoubleSide } from 'three'
import { UNIFORMS_GLSL } from '../core/glsl/uniforms.glsl.js'
import { HASH_GLSL } from '../core/glsl/hash.glsl.js'
import { ZONES_GLSL } from '../core/glsl/zones.glsl.js'
import { LAYERS_GLSL } from '../core/glsl/layers.glsl.js'
import { WOUND_GLSL } from '../core/glsl/wound.glsl.js'
import { TISSUE_GLSL } from '../core/glsl/tissue.glsl.js'
import { DITHER_GLSL } from '../core/glsl/dither.glsl.js'
import { MOSAIC_GLSL } from './glsl/lattice.glsl.js'
import { MICRO_GLSL } from './zonetex.js'
import { CELL_PARS, CELL_VS_MAIN, CELL_FS_MAIN } from './glsl/cells.glsl.js'

/** Core + WP4 chunks in the §5.1 include order. */
export const CORE_CHUNKS = [UNIFORMS_GLSL, HASH_GLSL, ZONES_GLSL, LAYERS_GLSL, WOUND_GLSL, TISSUE_GLSL, DITHER_GLSL]

export function cellShaders() {
  const vertexShader = [
    ...CORE_CHUNKS, MOSAIC_GLSL, CELL_PARS, MICRO_GLSL,
    '#include <common>', '#include <clipping_planes_pars_vertex>', CELL_VS_MAIN,
  ].join('\n')
  const fragmentShader = [
    ...CORE_CHUNKS, CELL_PARS, // ZONES + LAYERS: the corneocyte surface guard evaluates sd_layers per fragment
    '#include <common>', '#include <clipping_planes_pars_fragment>', CELL_FS_MAIN,
  ].join('\n')
  return { vertexShader, fragmentShader }
}

/** createCellMaterial(ctx, microUniforms) -> ShaderMaterial. */
export function createCellMaterial(ctx, microUniforms) {
  const { vertexShader, fragmentShader } = cellShaders()
  const m = new ShaderMaterial({
    name: 'sdm-cells',
    uniforms: { ...ctx.uniforms, ...microUniforms },
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    clipping: true,
    lights: false,
    fog: false,
  })
  m.clippingPlanes = ctx.clipPlanes ?? null
  m.customProgramCacheKey = () => 'sdm-cells|v1'
  return m
}
