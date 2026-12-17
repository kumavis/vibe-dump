// 3D ASCII: live glyph cards strung along a path (Gabby's diary ribbon, Tracy's
// syscall tape and his clip line). The path is read every set() in the
// figure's root space (usually straight off the toon's own Ribbon geometry, so
// it runs exactly where the toon's would); the cards are written into K.live
// in rig space. Text steps along the path a whole character at a time (a
// terminal line scrolling), never sliding between cells.
//
//   strand(K, {
//     n,                    cards reserved
//     path(o) -> Vector3[] | null    points in fig.root space (null: hidden)
//     glyph(i, o, t) -> ch | null    the character on card i (after scroll)
//     col(ch, i, o) -> colour
//     step,                 world metres between characters (grows to fit n)
//     size,                 world glyph height
//     roll: bool            billboards rolled along the path (a dashed line)
//                           instead of type lying on the ribbon
//     scroll(o, t) -> metres          how far the text has run
//   })
import * as THREE from 'three'
import { F } from './kit.js'
import { FAM } from './kit.js'

const _m = new THREE.Matrix4()
const _n3 = new THREE.Matrix3()
const _T = new THREE.Vector3()
const _S = new THREE.Vector3()
const _N = new THREE.Vector3()
const _P = new THREE.Vector3()
const _c = new THREE.Color()

// the centre line of a toon Ribbon mesh (pairs of edge vertices), root space,
// kept above the figure's floor (a spline through a drop can dip under it)
export function ribbonLine(mesh, out = [], floor = 0.012) {
  if (!mesh || !mesh.visible) return null
  const P = mesh.geometry.attributes.position
  const n = P.count / 2
  for (let i = 0; i < n; i++) {
    const v = out[i] || (out[i] = new THREE.Vector3())
    v.set((P.getX(2 * i) + P.getX(2 * i + 1)) / 2, (P.getY(2 * i) + P.getY(2 * i + 1)) / 2, (P.getZ(2 * i) + P.getZ(2 * i + 1)) / 2)
    if (v.y < floor) v.y = floor
  }
  out.length = n
  return out
}

export function strand(K, { n = 64, path, glyph, col = () => '#fff1d2', step = 0.05, size = 0.06, roll = false, scroll = () => 0, fam = FAM.PAGE }) {
  const L0 = K.reserveLive(n)
  const cum = []
  K.frame((o, t) => {
    const live = K.live
    const pts = path(o)
    if (!pts || pts.length < 2) {
      for (let i = 0; i < n; i++) live.hide(L0 + i)
      return
    }
    const fig = K.fig
    // root space -> rig space
    _m.copy(fig.rig.matrixWorld).invert().multiply(fig.root.matrixWorld)
    _n3.setFromMatrix4(_m)
    const rs = new THREE.Vector3().setFromMatrixColumn(fig.rig.matrixWorld, 0).length() || 1
    const ws = new THREE.Vector3().setFromMatrixColumn(fig.root.matrixWorld, 0).length() || 1
    cum.length = 0
    cum.push(0)
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]))
    const L = cum[cum.length - 1] * ws // world metres
    const st = Math.max(step, L / n)
    const k = Math.floor((scroll(o, t) || 0) / st)
    let j = 1
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) * st) / ws
      if (s > cum[cum.length - 1]) {
        live.hide(L0 + i)
        continue
      }
      while (j < pts.length - 1 && cum[j] < s) j++
      const a = pts[j - 1]
      const b = pts[j]
      const u = (s - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])
      const ch = glyph(i - k, o, t)
      if (!ch || ch === ' ') {
        live.hide(L0 + i)
        continue
      }
      _P.lerpVectors(a, b, u)
      _T.subVectors(b, a).normalize()
      _S.set(_T.z, 0, -_T.x)
      if (_S.lengthSq() < 1e-8) _S.set(1, 0, 0)
      _S.normalize()
      _N.crossVectors(_T, _S).normalize()
      if (_N.y < 0) _N.negate()
      const flat = !roll && Math.abs(_N.y) > 0.5
      // type lying on the street floats a hair above it (no z-fight with the ground)
      if (flat) _P.addScaledVector(_N, 0.02 / ws)
      _P.applyMatrix4(_m)
      _T.applyMatrix3(_n3).normalize()
      _S.applyMatrix3(_n3).normalize()
      _N.applyMatrix3(_n3).normalize()
      _c.set(col(ch, i - k, o))
      const h = size / rs
      live.put(L0 + i, flat ? { p: _P, n: _N, up: _S, col: _c, fam, g: F(ch), w: h * 0.72, h, mode: 2 } : { p: _P, n: _N, up: _T, col: _c, fam, g: F(ch), w: h * 0.72, h, mode: 1, roll: roll ? 0 : 0 })
    }
  })
  return L0
}
