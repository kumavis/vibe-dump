// Tethers: a real chain in the 3D scene between two anchor points on the
// puppets (e.g. the AXE's haft end → DING's handle). Pure in t: each frame the
// chain is laid along a sagging curve between the two live anchor positions —
// parabolic sag whose arc length equals the chain's `length`, lying on the
// ground where the sag would go under it, straight and taut (with a fine
// shiver) when the anchors are a chain-length apart. Never stretches.
//
//   direction.tethers = [{ id: "chain", kind: "chain", from: { who: "yue", at: "haftL", attach: "loop" },
//                          to: { who: "ding", at: "handleR", attach: "loop" }, length: 1600, linkSize: 75,
//                          t: "L2", until: "L9", tension: [{ t, value, dur }], visible: [{ t, value }] }]
import * as THREE from 'three'
import { resolveTime, ease, clamp, smooth, noise1, hash2 } from './timeline.js'

const UP = new THREE.Vector3(0, 1, 0)

function keyed(keys, t, dflt) {
  let v = dflt
  for (const k of keys || []) {
    if (t < k.t) break
    const u = k.dur ? ease(k.ease || 'inOut', (t - k.t) / k.dur) : 1
    v = v + (k.value - v) * u
  }
  return v
}

/** one bronze chain link: an elongated torus (long axis = local x) */
function linkGeometry(size) {
  const r = size * 0.3, tube = size * 0.085
  const g = new THREE.TorusGeometry(r, tube, 10, 28)
  g.scale((size / 2 - tube) / r, 1, 1) // outer length = size along x
  return g
}

export class Tethers {
  /**
   * @param show the engine (for anchor resolution: show.anchorWorld(anchor) → { p: Vector3, axis?: Vector3, loopR? })
   * @param defs direction.tethers
   * @param lines reference lines (time refs)
   */
  constructor(show, defs, lines) {
    this.show = show
    this.group = new THREE.Group()
    this.group.name = 'tethers'
    show.scene.add(this.group)
    this.warned = new Set()
    this.warnings = []
    const T = (x) => (x == null ? null : resolveTime(x, lines))
    this.mat = new THREE.MeshStandardMaterial({ color: '#6b5636', metalness: 0.88, roughness: 0.42, envMapIntensity: 1.0 })
    this.ringMat = new THREE.MeshStandardMaterial({ color: '#7a6340', metalness: 0.9, roughness: 0.36, envMapIntensity: 1.1 })
    this.items = (defs || []).map((d, k) => {
      const linkSize = d.linkSize ?? 75
      const pitch = linkSize * 0.74 // interlocking: each link overlaps the next by its wire
      const length = d.length ?? 1500
      const n = Math.max(2, Math.round(length / pitch))
      const geo = linkGeometry(linkSize)
      const mesh = new THREE.InstancedMesh(geo, this.mat, n)
      mesh.castShadow = mesh.receiveShadow = true
      mesh.frustumCulled = false
      this.group.add(mesh)
      // end rings (shackles) for attach: "loop"
      const rings = ['from', 'to'].map((end) => {
        if (d[end]?.attach !== 'loop') return null
        const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 12, 36), this.ringMat)
        r.castShadow = r.receiveShadow = true
        this.group.add(r)
        return r
      })
      return {
        ...d, id: d.id ?? `tether${k}`, linkSize, pitch, length, n, mesh, rings,
        t0: T(d.t ?? d.from?.t) ?? -1e9, t1: T(d.until) ?? 1e9,
        tensionKeys: (d.tension || []).map((x) => ({ ...x, t: T(x.t) })).sort((a, b) => a.t - b.t),
        visKeys: (d.visible || []).map((x) => ({ ...x, t: T(x.t) })).sort((a, b) => a.t - b.t),
        seed: hash2(k, 4242) * 1000,
      }
    })
    this._m = new THREE.Matrix4()
    this._q = new THREE.Quaternion()
    this._s = new THREE.Vector3()
  }

  dispose() {
    this.group.removeFromParent()
    this.group.traverse((o) => o.geometry?.dispose())
    this.mat.dispose()
    this.ringMat.dispose()
  }

  /** lay every chain for time t (call after the puppets are posed and matrices updated) */
  update(t, ctx = {}) {
    for (const it of this.items) {
      const vis = t >= it.t0 && t < it.t1 && keyed(it.visKeys, t, 1) > 0.5
      it.mesh.visible = vis
      for (const r of it.rings) if (r) r.visible = vis
      if (!vis) continue
      // a "Near" anchor picks the end that faces the other host
      const A0 = this.show.anchorWorld(it.from.at?.endsWith('Near') ? { ...it.from, at: 'top' } : it.from)
      const B = this.show.anchorWorld(it.to, A0?.p)
      const A = this.show.anchorWorld(it.from, B?.p)
      if (!A || !B) {
        it.mesh.visible = false
        for (const r of it.rings) if (r) r.visible = false
        continue
      }
      this._lay(it, A, B, t, ctx)
    }
  }

  _lay(it, A, B, t, ctx) {
    const L = it.length
    let a = A.p.clone(), b = B.p.clone()
    // the chain runs from the bottom of each end ring (where it hangs from the loop)
    if (A.axis && it.from.attach === 'loop') a.y -= A.loopR * 0.85
    if (B.axis && it.to.attach === 'loop') b.y -= B.loopR * 0.85
    const chord = b.clone().sub(a)
    let d = chord.length()
    if (d > L) {
      // never stretch: the chain stops short, straight, and we say when
      const key = Math.floor(t * 2) / 2
      if (!this.warned.has(it.id + key)) {
        this.warned.add(it.id + key)
        const msg = `tether "${it.id}" overstretched at t = ${t.toFixed(2)} s (anchors ${Math.round(d)} mm apart, chain ${L} mm)`
        this.warnings.push(msg)
        console.warn('[pod]', msg)
      }
      b = a.clone().addScaledVector(chord, L / d)
      d = L
    }
    // tension: 0 slack … 1 taut — from the geometry, or keyed by the animator
    const geoTaut = smooth((d / L - 0.93) / 0.07)
    const tension = it.tensionKeys.length ? keyed(it.tensionKeys, t, geoTaut) : geoTaut
    // sag of a parabola with this chord and arc length L: L ≈ d + 8h²/(3d)
    const h = d > 1 ? Math.sqrt(Math.max(0, (3 * d * (L - d)) / 8)) * (1 - 0.85 * (it.tensionKeys.length ? tension : 0)) : L / 2
    const ground = (it.ground ?? 0) + it.linkSize * 0.12
    const N = 64
    const pts = []
    for (let i = 0; i <= N; i++) {
      const s = i / N
      const p = a.clone().lerp(b, s)
      p.y -= h * 4 * s * (1 - s)
      if (p.y < ground) p.y = ground // lies on the ground rather than sinking into it
      pts.push(p)
    }
    // shiver when taut: a fine deterministic tremor along the links, scaled by how fast the ends separate
    const vel = Math.max(0, ctx.separating?.(it, t) ?? 0)
    const shiver = tension * Math.min(1, 0.25 + vel / 800) * it.linkSize * 0.12 * (it.shiver ?? 1)
    const side = new THREE.Vector3().crossVectors(chord.clone().normalize(), UP).normalize()
    if (shiver > 0.01) {
      for (let i = 1; i < N; i++) {
        const s = i / N, env = Math.sin(Math.PI * s)
        pts[i].y += shiver * env * noise1(t * 31 + s * 9, it.seed)
        pts[i].addScaledVector(side, shiver * 0.6 * env * noise1(t * 27 + s * 7, it.seed + 5))
      }
    }
    // cumulative arc length, then links spread evenly along it
    const cum = [0]
    for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]))
    const arc = cum[N]
    const at = (u) => {
      const target = u * arc
      let i = 1
      while (i < N && cum[i] < target) i++
      const f = (target - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])
      return { p: pts[i - 1].clone().lerp(pts[i], f), tan: pts[i].clone().sub(pts[i - 1]).normalize() }
    }
    const m = this._m, q = this._q
    for (let k = 0; k < it.n; k++) {
      const { p, tan } = at((k + 0.5) / it.n)
      // long axis along the curve; every other link turned 90° about it (interlocking)
      const ref = Math.abs(tan.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : UP
      const zAxis = new THREE.Vector3().crossVectors(tan, ref).normalize()
      const yAxis = new THREE.Vector3().crossVectors(zAxis, tan).normalize()
      m.makeBasis(tan, yAxis, zAxis)
      q.setFromRotationMatrix(m)
      if (k % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2))
      m.compose(p, q, this._s.set(1, 1, 1))
      it.mesh.setMatrixAt(k, m)
    }
    it.mesh.instanceMatrix.needsUpdate = true
    // end rings around the handle bar / haft: axis along the bar, centred on it
    for (const [end, info] of [[0, A], [1, B]]) {
      const r = it.rings[end]
      if (!r) continue
      const R = info.loopR ?? it.linkSize * 0.5
      r.position.copy(info.p)
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), info.axis || new THREE.Vector3(0, 0, 1))
      r.scale.setScalar(R)
    }
  }
}
