// feast — vessel-guest and table geometry (shared shapes first written for the tomb set, plus
// tureens, small tripod cauldrons and a bell on a stand). Small, low-poly, built once; instanced.
// Sizes are world mm at the show scale (DING 1000 mm).
import { THREE } from '../../set-kit.js'

const V = (pts) => pts.map(([r, y]) => new THREE.Vector2(r, y))

/** merge non-indexed copies of geometries (each with an optional matrix) into one geometry */
export function merge(parts) {
  const pos = [], nor = [], uv = []
  for (const [geo0, m] of parts) {
    const geo = geo0.index ? geo0.toNonIndexed() : geo0.clone()
    if (m) geo.applyMatrix4(m)
    pos.push(...geo.attributes.position.array)
    nor.push(...geo.attributes.normal.array)
    if (geo.attributes.uv) uv.push(...geo.attributes.uv.array)
    else uv.push(...new Array(geo.attributes.position.count * 2).fill(0))
    geo.dispose()
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  out.computeBoundingSphere()
  return out
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))

/** gu: the tall trumpet-mouthed wine beaker (~230 mm here), with a flange hint */
export const guGeometry = () => new THREE.LatheGeometry(V([[0, 0], [40, 0], [42, 8], [36, 26], [24, 58], [19, 90], [22, 108], [18, 128], [24, 148], [40, 180], [58, 214], [63, 226], [59, 227], [52, 214]]), 18)

/** jue: the tripod wine pourer — cup, spout, tail, two capped posts, three blade legs */
export function jueGeometry() {
  const body = new THREE.LatheGeometry(V([[0, 70], [20, 71], [30, 80], [34, 100], [35, 130], [37, 146], [34, 147]]), 14)
  const parts = [[body, M(0, 0, 0, 0, 0, 0, 1, 1, 0.8)]]
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6
    parts.push([new THREE.CylinderGeometry(6, 1.5, 92, 5), M(Math.cos(a) * 24, 40, Math.sin(a) * 20, Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18)])
  }
  parts.push([new THREE.BoxGeometry(80, 7, 24), M(-62, 150, 0, 0, 0, 0.2)]) // spout
  parts.push([new THREE.BoxGeometry(46, 6, 18), M(48, 150, 0, 0, 0, -0.25)]) // tail
  for (const s of [-1, 1]) {
    parts.push([new THREE.CylinderGeometry(3.5, 3.5, 34, 5), M(-20, 162, s * 12)])
    parts.push([new THREE.SphereGeometry(7, 6, 4), M(-20, 180, s * 12, 0, 0, 0, 1, 1.4, 1)])
  }
  parts.push([new THREE.TorusGeometry(16, 4, 4, 8, Math.PI), M(0, 112, -30, 0, Math.PI / 2, 0)]) // handle
  return merge(parts)
}

/** zun: the big shouldered wine jar with a flaring mouth (~390 mm) */
export const zunGeometry = () => new THREE.LatheGeometry(V([[0, 0], [72, 0], [74, 12], [62, 58], [70, 140], [112, 198], [110, 232], [64, 270], [54, 300], [82, 360], [98, 388], [92, 390], [78, 360]]), 22)

/** nao: a bell standing mouth-up on its stem (unit size ≈ 180 mm; scale per bell) */
export function naoGeometry() {
  const body = new THREE.LatheGeometry(V([[0, 70], [40, 72], [46, 110], [52, 150], [58, 180], [54, 182], [0, 160]]), 16)
  return merge([[new THREE.CylinderGeometry(12, 15, 74, 8), M(0, 37, 0)], [new THREE.CylinderGeometry(18, 18, 8, 8), M(0, 74, 0)], [body, M(0, 0, 0, 0, 0, 0, 1, 1, 0.66)]])
}

/** grey pottery jar (the tip jar) */
export const jarGeometry = () => new THREE.LatheGeometry(V([[0, 0], [34, 0], [48, 26], [57, 64], [52, 96], [38, 110], [37, 116], [42, 124], [38, 125], [32, 116]]), 18)

/** shallow pottery basin */
export const basinGeometry = () => new THREE.LatheGeometry(V([[0, 0], [60, 0], [96, 30], [120, 64], [124, 70], [116, 70], [90, 34], [0, 12]]), 20)

/** one cowrie (unit ellipsoid; instance-scaled) */
export const cowrieGeometry = () => new THREE.SphereGeometry(1, 7, 5)

/** jade bi disc (flat ring), radius r */
export function biGeometry(r = 90) {
  const g = new THREE.TorusGeometry(r * 0.66, r * 0.34, 8, 28)
  g.scale(1, 1, 0.12)
  return g
}

/** jade ge blade lying flat: a long pointed blade with a short tang (in XZ, thickness y) */
export function geGeometry(len = 260) {
  const s = new THREE.Shape()
  s.moveTo(0, -22)
  s.lineTo(len * 0.78, -18)
  s.lineTo(len, 0)
  s.lineTo(len * 0.78, 18)
  s.lineTo(0, 22)
  s.lineTo(-len * 0.22, 14)
  s.lineTo(-len * 0.22, -14)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false })
  g.rotateX(-Math.PI / 2)
  return g
}

/** a jade cong: square tube with a round collar top and bottom */
export function congGeometry(h = 170, w = 92) {
  return merge([
    [new THREE.BoxGeometry(w, h - 30, w), M(0, h / 2, 0)],
    [new THREE.CylinderGeometry(w * 0.42, w * 0.42, 16, 16), M(0, 8, 0)],
    [new THREE.CylinderGeometry(w * 0.42, w * 0.42, 16, 16), M(0, h - 8, 0)],
  ])
}

/** gui: the squat food tureen on a ring foot, two loop handles */
export function guiGeometry() {
  const body = new THREE.LatheGeometry(V([[0, 0], [52, 0], [56, 10], [50, 26], [70, 40], [92, 70], [96, 108], [90, 132], [94, 140], [88, 141], [80, 132]]), 20)
  const parts = [[body]]
  for (const s of [-1, 1]) parts.push([new THREE.TorusGeometry(26, 7, 5, 10, Math.PI * 1.2), M(s * 98, 92, 0, 0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4)])
  return merge(parts)
}

/** a small tripod ding: round bowl on three column legs, two upright ears */
export function ding3Geometry() {
  const bowl = new THREE.LatheGeometry(V([[0, 90], [50, 92], [78, 120], [88, 160], [92, 196], [86, 198], [80, 192]]), 18)
  const parts = [[bowl]]
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 2
    parts.push([new THREE.CylinderGeometry(11, 13, 100, 6), M(Math.cos(a) * 50, 50, Math.sin(a) * 50)])
  }
  for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(14, 52, 34), M(s * 74, 222, 0)])
  return merge(parts)
}

/** a bo bell hanging from a little two-post frame */
export function bellStandGeometry() {
  const bell = new THREE.LatheGeometry(V([[0, 0], [48, 2], [58, 40], [64, 110], [70, 150], [62, 152]]), 16)
  return merge([
    [new THREE.BoxGeometry(220, 16, 60), M(0, 8, 0)],
    [new THREE.CylinderGeometry(8, 8, 300, 6), M(-95, 158, 0)],
    [new THREE.CylinderGeometry(8, 8, 300, 6), M(95, 158, 0)],
    [new THREE.BoxGeometry(240, 16, 20), M(0, 306, 0)],
    [new THREE.CylinderGeometry(4, 4, 40, 5), M(0, 280, 0)],
    [bell, M(0, 262, 0, Math.PI, 0, 0, 0.9, 0.9, 0.7)],
  ])
}
