// MOTHERBOARD TOWN, the film city: MIRROR TWINS of the plan's moving props.
//
// The same approach as Text Mode (tm/city.js, "mirrors"), written generic so
// any world drawn on the plan can use it: every object under the plan's root
// outside the merged statics is twinned unless a district claimed it. A twin
// copies its plan object's local matrix and visibility every frame (sync,
// run from scene.onBeforeRender, i.e. after the director has set the plan),
// so hero houses fold, signposts rise, lifts ride and the crane swings in the
// new look without any of it knowing.
//
//   makeMirrors(paper, parent, { claimed(o), twinMat(srcMat, mesh) -> { mat, live?, geo? } | null, instanced(o)? })
//     -> { root, sync(), pairs, count }
//
// twinMat returns the twin's material (and optionally a replacement geometry,
// and a live() run each sync to follow the source material's colour/opacity),
// or null to leave that mesh out (shader materials: rain, steam, outlines).
// Lights, cameras, lines and points are never twinned. Instanced meshes are
// twinned only where instanced(o) says so (Text Mode drew its own lifts and
// tiles; the board twins the lift cages, the freed-block tiles, the harbour
// bells until a district claims them): the twin copies the instance matrices,
// colours and count every sync.
import * as THREE from 'three'

export function makeMirrors(paper, parent, { claimed = () => false, twinMat, instanced = () => false, name = 'board:mirrors' }) {
  const pairs = [] // [planObj, twin, extra]
  const paintHooks = [] // plan meshes whose canvases are painted in onBeforeRender
  function twin(o) {
    if (o.isLight || o.isCamera || o.isLine || o.isLineSegments || o.isPoints) return null
    if (o.name === 'city' || claimed(o)) return null
    let t
    if (o.isInstancedMesh) {
      if (!instanced(o)) return null
      const src = Array.isArray(o.material) ? o.material[0] : o.material
      const tm = src && twinMat(src, o)
      if (!tm) return null
      const im = new THREE.InstancedMesh(tm.geo || o.geometry, tm.mat, o.instanceMatrix.count)
      im.frustumCulled = false
      im.castShadow = tm.shadow ?? !tm.mat.transparent
      im.receiveShadow = true
      if (o.instanceColor) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(o.instanceColor.array.length), 3)
      pairs.push([o, im, () => {
        im.instanceMatrix.array.set(o.instanceMatrix.array)
        im.instanceMatrix.needsUpdate = true
        if (o.instanceColor && im.instanceColor) {
          im.instanceColor.array.set(o.instanceColor.array)
          im.instanceColor.needsUpdate = true
        }
        im.count = o.count
        tm.live?.()
      }])
      t = im
    } else if (o.isMesh) {
      const src = Array.isArray(o.material) ? o.material[0] : o.material
      const tm = src && twinMat(src, o)
      if (!tm) return null
      t = new THREE.Mesh(tm.geo || o.geometry, tm.mat)
      if (o.morphTargetInfluences) {
        t.updateMorphTargets()
        pairs.push([o, t, () => t.morphTargetInfluences && o.morphTargetInfluences && t.morphTargetInfluences.splice(0, o.morphTargetInfluences.length, ...o.morphTargetInfluences)])
      }
      if (tm.live) pairs.push([o, t, tm.live])
      if (o.onBeforeRender && o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) paintHooks.push(o)
      t.renderOrder = o.renderOrder
      t.frustumCulled = o.frustumCulled
      t.castShadow = tm.shadow ?? !tm.mat.transparent
      t.receiveShadow = true
    } else t = new THREE.Group()
    t.name = o.name ? `board~${o.name}` : ''
    t.matrixAutoUpdate = false
    pairs.push([o, t, null])
    for (const c of o.children) {
      const ct = twin(c)
      if (ct) t.add(ct)
    }
    if (!t.isMesh && !t.children.length) {
      pairs.pop()
      return null
    }
    return t
  }
  const root = new THREE.Group()
  root.name = name
  parent.add(root)
  for (const c of [...paper.root.children]) {
    const t = twin(c)
    if (t) root.add(t)
  }
  function sync() {
    paper.root.updateMatrixWorld(true)
    for (const o of paintHooks) o.onBeforeRender()
    for (const [o, t, extra] of pairs) {
      if (extra) {
        extra()
        continue
      }
      t.matrix.copy(o.matrix)
      t.matrixWorldNeedsUpdate = true
      t.visible = o.visible
    }
  }
  let count = 0
  root.traverse((o) => o.isMesh && count++)
  return { root, sync, pairs, count }
}
