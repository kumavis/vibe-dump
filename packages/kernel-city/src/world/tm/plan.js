// Text Mode film city: the plan. The Text Mode city has to stand at exactly
// the default city's layout (every scene's camera, walk path and anchor is
// hard-coded against it), so instead of re-deriving ~200 anchors it builds the
// default city once, OFF-SCREEN (a private THREE.Scene that is never
// rendered, so nothing is uploaded to the GPU), and keeps it as the plan:
//
//   plan.paper      the default city's API object. Every positional answer
//                   (anchor, facing, district, lift(n).cagePos/top/bottom/x,
//                   house(k).door/plaquePos/roofTop, sign(n).pos/board,
//                   turnstile, route, groundY, clockTime) and every piece of
//                   story state (lift u, house lit/fold/plaque, sign up/wire/
//                   text, crane, tiles, bells, the ring buffer's tape) lives
//                   there, unchanged. The Text Mode city draws it.
//   plan.statics    the default city's merged static meshes ({ mat, geometry,
//                   material }) — world-space geometry with paper vertex
//                   colours, for the cell skin (kit.js skinGeometry) and for
//                   district builders that want a footprint to trace.
//                   The plate-atlas meshes in the statics group come in as
//                   'text-plates:<page>' (quantised as printed boards); the
//                   clockwork detail materials (DETAIL_MAT) go to plan.detail
//                   instead and are never skinned. Each geometry carries its
//                   key in userData.tmMat (kit.js skinGeometry's default role).
//   plan.plateMaps  the plate atlas pages (a WeakSet of textures)
//   plan.find(name) an object in the paper scene by name ('ring-buffer',
//                   'departures', 'wire:gabby.log', 'house:draft', ...)
//   plan.textMap    the paper canvas atlas (signs/plaques painted at build)
//
// The default city's own geometry is dropped after harvest (only the API
// objects and the few textures we mirror stay referenced).
import * as THREE from 'three'
import { buildCity } from '../city.js'

// The clockwork city's fine detail (iron rails, girders and pipes, brass
// fittings and domes, gas lamps, beacons, glazing, silhouettes): the districts
// build their own rails, lamps and frames, so these are never cell-skinned.
// Kept apart in plan.detail (a footprint to trace), out of plan.statics.
export const DETAIL_MAT = /^(iron|brass|lamp|beacon|glass|sil)/

export function harvestPlan(script) {
  const scene = new THREE.Scene()
  const paper = buildCity(scene, script)
  scene.updateMatrixWorld(true)
  const statics = []
  const detail = []
  // the enamel plate atlas pages (kit.js finishPlates): their maps go through
  // the plate palette in quantFor (city.js), wherever the plate is drawn
  const plateMaps = new WeakSet()
  let textMap = null
  // the merged statics group is the child of paper.root named 'city' (the
  // root itself is named 'city' too, so never getObjectByName('city'))
  let group = paper.root.children.find((o) => o.name === 'city') || null
  paper.root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return
    if (/^plates:\w+$/.test(o.name) && o.material?.map) plateMaps.add(o.material.map)
    // city:<mat> merged groups, and the plate-atlas meshes the statics group
    // holds (signage, gauges, name plates), harvested as text: text-plates:<page>
    const m = /^city:([^:]+)$/.exec(o.name) || (/^plates:\w+$/.test(o.name) && o.parent === group ? [o.name, `text-${o.name}`] : null)
    if (!m) return
    const st = { mat: m[1], geometry: o.geometry, material: o.material }
    if (DETAIL_MAT.test(st.mat)) {
      detail.push(st)
      return
    }
    // the material key rides on the geometry, so every skin (city.js K.skin,
    // kernel.js kernelSkin) gets the material's default role (kit.js skinGeometry)
    o.geometry.userData.tmMat = st.mat
    statics.push(st)
    if (!textMap && o.material?.map && /^text/.test(st.mat) && !plateMaps.has(o.material.map)) textMap = o.material.map
  })
  const byName = new Map()
  paper.root.traverse((o) => {
    if (o.name && !byName.has(o.name)) byName.set(o.name, o)
  })
  return {
    paper,
    scene,
    statics,
    detail,
    plateMaps,
    get textMap() {
      return textMap
    },
    find: (name) => byName.get(name) || null,
    names: () => [...byName.keys()],
    // drop the merged static geometry once the districts have skinned it
    release() {
      if (group && group.parent) {
        group.parent.remove(group)
        group.traverse((o) => {
          if (byName.get(o.name) === o) byName.delete(o.name)
          o.geometry?.dispose()
        })
      }
      // the closures here (find, names, release) share this scope: drop the
      // group from it too, or it keeps every static geometry alive
      group = null
      statics.length = 0
      detail.length = 0
      textMap = null
    },
  }
}
