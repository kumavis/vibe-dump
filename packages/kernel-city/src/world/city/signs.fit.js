// Fittings for the signs district (signs.js, ring.js): one lit material that
// is cast iron, painted iron, brass, porcelain and gutta-percha at once, so a
// signpost or the print head is a single draw call.
//
// How: a tiny metalness/roughness map (MR) with a column of swatches. Every
// vertex of a fitting has its UV parked in the centre of its swatch, so the
// map gives it its metal and roughness; the colour comes from the vertex
// colour (fitMat without a map) or from the same swatch painted on the mesh's
// own canvas (fitMat with a map: the signposts paint their name boards and the
// swatches on one canvas). Swatches sit in the bottom quarter of UV space
// (v 0..0.25); everything above is enamel (glossy, barely metal).
//
// (Candidate for the shared kit: Builder could take a per-part metal/rough
// the same way and fold brass fittings into the 'iron' draw call.)
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { surfMat, C } from './kit.js'

// swatch -> [u centre, colour, metalness, roughness]; 8 cells across
export const SW = {
  ironG: [0.125, C.ironGreen, 0.35, 0.48], // painted cast iron (posts, lamp green)
  iron: [0.375, C.iron, 0.6, 0.4], // bare cast iron, black
  brass: [0.625, C.brass, 0.92, 0.26], // nearly all metal: it reflects the gas-lamp ring in the env map
  porc: [0.8125, '#E9E3D3', 0.0, 0.18], // porcelain insulators
  rubber: [0.9375, '#2B231B', 0.0, 0.45], // gutta-percha, waxed
}
const ENAMEL = [0.04, 0.3]
export const SW_V = 0.125

let _mr = null
export function MR() {
  if (_mr) return _mr
  const W = 8
  const H = 4
  const d = new Uint8Array(W * H * 4)
  const cell = (x, y, metal, rough) => {
    const i = (y * W + x) * 4
    d[i] = 255
    d[i + 1] = Math.round(rough * 255)
    d[i + 2] = Math.round(metal * 255)
    d[i + 3] = 255
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cell(x, y, ...ENAMEL)
  for (const [u, , metal, rough] of Object.values(SW)) {
    const x0 = Math.floor(u * W - (u < 0.75 ? 1 : 0.5))
    const x1 = Math.floor(u * W)
    for (let x = x0; x <= x1; x++) cell(x, 0, metal, rough)
  }
  _mr = new THREE.DataTexture(d, W, H)
  _mr.magFilter = THREE.NearestFilter
  _mr.minFilter = THREE.NearestFilter
  _mr.needsUpdate = true
  return _mr
}

// paint the swatch row onto a canvas (the bottom quarter, same u layout)
export function paintSwatches(g, W, H) {
  const y0 = Math.round(H * 0.75)
  for (const [u, color] of Object.values(SW)) {
    const half = u < 0.75 ? 0.125 : 0.0625
    g.fillStyle = typeof color === 'string' ? color : '#' + color.getHexString()
    g.fillRect(Math.floor((u - half) * W), y0, Math.ceil(half * 2 * W), H - y0)
  }
}

// the material: lit like the city (Heights or kernel), metal/rough per swatch
export function fitMat({ kernel = false, map = null, emissiveI = 0.1, env = 1.1 } = {}) {
  const o = { kernel, map, vertexColors: !map, rough: 1, metal: 1, env }
  if (map) Object.assign(o, { emissive: '#ffffff', emissiveI, emissiveMap: map })
  const m = surfMat(o)
  m.metalnessMap = MR()
  m.roughnessMap = MR()
  return m
}

// ------------------------------------------------------------------ parts
// A part list: geometries normalised to { position, normal, uv, color }.
export class Parts {
  constructor() {
    this.list = []
  }
  // a fitting: every vertex parked on its swatch, coloured with it (or col)
  add(geo, sw, m = null, col = null) {
    const g = norm(geo, m)
    const [u, c0] = SW[sw]
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u, SW_V)
    setCol(g, col ?? c0)
    this.list.push(g)
    return g
  }
  // a face with its own UVs (a board), white vertex colour
  face(geo, m = null) {
    const g = norm(geo, m)
    setCol(g, '#ffffff')
    this.list.push(g)
    return g
  }
  merge() {
    if (!this.list.length) return null
    return mergeGeometries(this.list, false)
  }
}
function norm(geo, m) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone()
  if (m) g.applyMatrix4(m)
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  g.morphAttributes = {}
  g.clearGroups()
  return g
}
function setCol(g, c) {
  const col = new THREE.Color(c)
  const n = g.attributes.position.count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    a[i * 3] = col.r
    a[i * 3 + 1] = col.g
    a[i * 3 + 2] = col.b
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
}
