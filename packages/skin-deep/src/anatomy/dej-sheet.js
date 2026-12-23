// src/anatomy/dej-sheet.js — WP2. The translucent dermo-epidermal junction sheet with its dermal papillae (Glass mode,
// L1 meso band; SPEC §1.3, render-tech §3.4). A per-viewport patch grid around the target, displaced on the GPU to the
// live top of the papillary dermis (sd_layers dermTop: papillae from the jittered hex lattice, rete between them, so
// psoriatic elongation, flattening with age and a blister cleft all show). Where the grid is too coarse to resolve
// the 128 um papilla lattice the bumps fade to the mean junction instead of aliasing.

import { Mesh, PlaneGeometry, MeshStandardMaterial, Color, Vector4, DoubleSide } from 'three'
import { LIVING } from '../data/palette.js'
import { LOD } from '../core/contract.js'
import { PAPILLA } from '../core/relief.js'
import { prelude, bindUniforms, afterCommon } from './materials.js'
import { glf } from '../core/glsl/hash.glsl.js'

const VERTS_BY_TIER = [72, 160, 160] // design: grid of the sheet patch (tier 0 triangle budget)

export function buildDejSheet(ctx, group) {
  const VERTS = VERTS_BY_TIER[ctx.tier ?? 0]
  const st = { main: new Vector4(0, 0, 10.4, 1), magnifier: new Vector4(0, 0, 10.4, 1) }
  const own = { uSdaDej: { value: new Vector4(0, 0, 10.4, 1) }, uSdaDejDiv: { value: VERTS - 1 } }
  const mat = new MeshStandardMaterial({ color: new Color(LIVING.papillaryDermis.hex), roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false, side: DoubleSide, clippingPlanes: ctx.clipPlanes })
  // One two-sided sheet. Avoid drawing the whole grid once per face.
  mat.forceSinglePass = true
  const pre = prelude({ stage: 'vertex' })
  mat.onBeforeCompile = (shader) => {
    bindUniforms(shader, ctx, own)
    shader.vertexShader = afterCommon(shader.vertexShader, `${pre}\nuniform vec4 uSdaDej;\nuniform float uSdaDejDiv;\nvarying vec3 vSdaW;`).replace(
      '#include <begin_vertex>',
      /* glsl */ `#include <begin_vertex>
  vec2 sdaXY = clamp(uSdaDej.xy + position.xy * uSdaDej.z, vec2(-5.0), vec2(5.0));
  ZoneF sdaF = sd_sampleZones(sdaXY);
  LayerStack sdaS = sd_layers(sdaXY, sdaF);
  float sdaMid = sdaS.dejMid - (sdaS.dej - sdaS.dermTop);
  float sdaSpacing = uSdaDej.z / uSdaDejDiv;
  float sdaK = 1.0 - smoothstep(${glf(PAPILLA.A_MM / 4)}, ${glf(PAPILLA.A_MM / 2)}, sdaSpacing);
  transformed = vec3(sdaXY, sdaMid + (sdaS.dermTop - sdaMid) * sdaK);
  vSdaW = transformed;`,
    )
    shader.fragmentShader = afterCommon(shader.fragmentShader, 'varying vec3 vSdaW;').replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n  vec3 sdaGN = normalize(cross(dFdx(vSdaW), dFdy(vSdaW)));\n  if (sdaGN.z < 0.0) sdaGN = -sdaGN;\n  normal = normalize((viewMatrix * vec4(sdaGN, 0.0)).xyz) * faceDirection;',
    )
  }
  mat.customProgramCacheKey = () => 'sdaDejSheet'
  const geo = new PlaneGeometry(1, 1, VERTS - 1, VERTS - 1)
  const mesh = new Mesh(geo, mat)
  mesh.name = 'dej-sheet'
  mesh.frustumCulled = false
  mesh.layers.set(LOD.L1)
  mesh.renderOrder = 6
  mesh.visible = false
  mesh.onBeforeRender = (renderer, scene, camera) => {
    const v = ctx.viewports?.magnifier?.camera === camera ? st.magnifier : st.main
    own.uSdaDej.value.copy(v)
    // PlaneGeometry runs from +y to -y. Skip rows clamped to zero area
    // outside the block or wholly behind the section plane.
    const cut = ctx.display?.microtome
    const lo = cut?.axis === 'y' ? cut.pos : -5
    const n = VERTS - 1
    const start = Math.max(0, Math.floor(n * (0.5 + (v.y - 5) / v.z)))
    const end = Math.min(n, Math.ceil(n * (0.5 + (v.y - lo) / v.z)))
    geo.setDrawRange(start * n * 6, Math.max(0, end - start) * n * 6)
  }
  ctx.lod.register(mat, 1)
  group.add(mesh)

  function onView(view) {
    const v = st[view.viewport === 'magnifier' ? 'magnifier' : 'main']
    const side = Math.min(10.4, Math.max(0.3, 2.5 * view.H))
    const cx = side >= 10 ? 0 : Math.max(-5, Math.min(5, view.target[0]))
    const cy = side >= 10 ? 0 : Math.max(-5, Math.min(5, view.target[1]))
    if (Math.hypot(cx - v.x, cy - v.y) < 0.2 * side && Math.abs(side - v.z) < 0.2 * side) return
    v.set(cx, cy, side, 1)
  }
  return { meshes: [mesh], onView, triangles: (VERTS - 1) * (VERTS - 1) * 2 }
}
