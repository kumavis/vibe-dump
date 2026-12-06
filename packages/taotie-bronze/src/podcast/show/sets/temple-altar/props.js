// temple-altar helpers: procedural canvas textures (packed earth, hangtu layers with rammer
// marks, lime plaster, thatch, smoke, flame, patina mottle) and the low-poly "congregation"
// bronzes (gu, jue, zun, round ding) as single merged geometries with their eye-boss positions.
// Build-time only; everything is seeded, nothing is downloaded.
import { THREE, rng, hash2 } from '../../set-kit.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// ------------------------------------------------------------------ textures
const canvas = (w, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (c, { repeat = [1, 1], srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 4
  return t
}

/** tileable 2D value noise in [0,1] on a `cells`-periodic lattice */
function vnoise(x, y, cells, seed) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const fx = x - xi, fy = y - yi
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const h = (i, j) => hash2(((i % cells) + cells) % cells + seed * 131, ((j % cells) + cells) % cells + seed * 71)
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}
function fbm(u, v, base, seed, oct = 4) {
  let s = 0, a = 0.5, n = 0, f = base
  for (let o = 0; o < oct; o++) {
    s += a * vnoise(u * f, v * f, f, seed + o)
    n += a
    a *= 0.5
    f *= 2
  }
  return s / n
}

/** greyscale-ish luminance field → canvas, coloured by `ramp(k)` → [r,g,b] 0–255 */
function field(size, fn) {
  const [c, g] = canvas(size)
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [r, gg, b, a = 255] = fn(x / size, y / size)
      const i = (y * size + x) * 4
      img.data[i] = r
      img.data[i + 1] = gg
      img.data[i + 2] = b
      img.data[i + 3] = a
    }
  g.putImageData(img, 0, 0)
  return [c, g]
}

/** packed-earth floor: warm loess with darker trodden patches and grit (multiplied by the look's floor colour) */
export function earthTexture(repeat) {
  const [c] = field(256, (u, v) => {
    const n = fbm(u, v, 4, 3), m = fbm(u, v, 16, 9, 3)
    const k = 0.62 + 0.5 * (n - 0.5) + 0.25 * (m - 0.5) + (hash2(u * 9999, v * 7777) - 0.5) * 0.12
    return [255 * k, 236 * k, 205 * k]
  })
  return tex(c, { repeat })
}

/**
 * hangtu (rammed earth) face: horizontal layers ~ one texture-row each 1/layers tall, alternating
 * tone, each layer's top a little darker (the compacted skin), with pebble grit.
 */
export function hangtuTexture(layers, repeat) {
  const [c] = field(256, (u, v) => {
    const L = v * layers, li = Math.floor(L), f = L - li
    const tone = 0.78 + 0.16 * (hash2(li, 5) - 0.5) + 0.12 * (fbm(u, v, 8, 21 + li, 3) - 0.5)
    const skin = f < 0.1 ? 0.55 : f > 0.92 ? 0.8 : 1
    const grit = hash2(Math.floor(u * 256), Math.floor(v * 256)) > 0.985 ? 0.7 : 1
    const k = tone * skin * grit
    return [255 * k, 232 * k, 196 * k]
  })
  return tex(c, { repeat })
}

/** the platform top: earth with clusters of round rammer impressions (the pounding pestles' marks) */
export function rammedTopTexture(repeat) {
  const [c, g] = field(512, (u, v) => {
    const k = 0.7 + 0.3 * (fbm(u, v, 6, 41) - 0.5) + (hash2(u * 9000, v * 9000) - 0.5) * 0.08
    return [255 * k, 236 * k, 205 * k]
  })
  const r = rng('rammer')
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512, rad = 4 + r() * 7
    for (const [dx, dy] of [[0, 0], [512, 0], [0, 512], [-512, 0], [0, -512]]) {
      const grd = g.createRadialGradient(x + dx - rad * 0.25, y + dy - rad * 0.25, rad * 0.2, x + dx, y + dy, rad)
      grd.addColorStop(0, 'rgba(40,28,16,0.09)')
      grd.addColorStop(0.8, 'rgba(40,28,16,0.05)')
      grd.addColorStop(1, 'rgba(255,240,210,0.04)')
      g.fillStyle = grd
      g.beginPath()
      g.arc(x + dx, y + dy, rad, 0, Math.PI * 2)
      g.fill()
    }
  }
  return tex(c, { repeat })
}

/** wattle-and-daub with a pale lime plaster skin: faint wattle ribs, trowel waves, a red ochre dado */
export function plasterTexture(repeat, { dado = 0.17 } = {}) {
  const [c] = field(256, (u, v) => {
    const rib = 0.93 + 0.12 * (fbm(u, v * 2, 6, 61) - 0.5) // the daub's hand-smoothed unevenness
    const n = 0.86 + 0.18 * (fbm(u, v, 8, 63) - 0.5) + 0.06 * (fbm(u, v, 32, 67, 2) - 0.5)
    const stain = v > 1 - dado - 0.05 ? 1 - 0.25 * Math.max(0, (v - (1 - dado - 0.05)) / 0.05) * fbm(u, v, 12, 71) : 1
    const k = rib * n * stain
    if (v > 1 - dado) {
      const kk = 0.85 + 0.2 * (fbm(u, v, 16, 73) - 0.5)
      return [150 * kk, 58 * kk, 38 * kk] // red ochre band along the foot of the wall
    }
    return [255 * k, 246 * k, 228 * k]
  })
  return tex(c, { repeat })
}

/** thatch underside: dense straw streaks along v */
export function thatchTexture(repeat) {
  const [c, g] = canvas(256)
  g.fillStyle = '#5a4a32'
  g.fillRect(0, 0, 256, 256)
  const r = rng('thatch')
  for (let i = 0; i < 1600; i++) {
    const x = r() * 256, y = r() * 256, len = 30 + r() * 80, k = r()
    g.strokeStyle = `rgba(${150 + 90 * k | 0},${120 + 70 * k | 0},${70 + 40 * k | 0},${0.25 + 0.4 * r()})`
    g.lineWidth = 0.6 + r() * 1.2
    for (const dy of [0, 256, -256]) {
      g.beginPath()
      g.moveTo(x, y + dy)
      g.lineTo(x + (r() - 0.5) * 6, y + dy + len)
      g.stroke()
    }
  }
  return tex(c, { repeat })
}

/** soft smoke puff (white, alpha), tinted by material colour; fbm billow inside a round falloff */
export function smokeTexture(seed = 1) {
  const [c] = field(128, (u, v) => {
    const dx = u - 0.5, dy = v - 0.5
    const r = Math.sqrt(dx * dx + dy * dy) * 2
    const fall = Math.max(0, 1 - r) ** 1.6
    const n = fbm(u, v, 4, 90 + seed, 4)
    const a = Math.max(0, fall * (n * 1.6 - 0.35))
    return [255, 255, 255, 255 * Math.min(1, a)]
  })
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}

/** a flame tongue: hot white core → orange → transparent, tapering up */
export function flameTexture() {
  const [c] = field(64, (u, v) => {
    const y = 1 - v // 0 at the bottom
    const sway = 0.04 * Math.sin(y * 7) * y
    const w = 0.42 * Math.pow(1 - y, 0.5) * Math.min(1, y * 6 + 0.3)
    const dx = Math.abs(u - 0.5 - sway)
    const e = Math.max(0, 1 - dx / Math.max(w, 1e-3))
    const a = e * e * (3 - 2 * e) * Math.pow(1 - y, 0.6) * Math.min(1, y * 8 + 0.2)
    const core = Math.max(0, 1 - dx / Math.max(w * 0.4, 1e-3)) * (1 - y) ** 1.5
    return [255, 255 * (0.55 + 0.45 * core), 255 * (0.25 + 0.6 * core), 255 * Math.min(1, a)]
  })
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}

/** glowing coal bed */
export function coalTexture() {
  const [c] = field(128, (u, v) => {
    const n = fbm(u, v, 8, 111), m = fbm(u, v, 24, 113, 2)
    const hot = Math.max(0, n * 1.5 - 0.55) * (0.6 + 0.6 * m)
    return [40 + 215 * Math.min(1, hot * 1.4), 12 + 120 * hot * hot, 6 + 30 * hot * hot * hot]
  })
  return tex(c)
}

/** verdigris mottle for the congregation bronzes (multiplied by the material colour) */
export function patinaTexture() {
  const [c] = field(128, (u, v) => {
    const n = fbm(u, v, 4, 131), m = fbm(u, v, 16, 137, 3)
    const g = n * 0.7 + m * 0.3
    if (g > 0.55) return [150 + 40 * m, 205 + 30 * m, 170 + 20 * m] // pale green crust
    if (g < 0.36) return [190, 150, 105] // warm bronze showing through
    return [140 + 40 * m, 160 + 30 * m, 130]
  })
  return tex(c, { repeat: [2, 1] })
}

// ------------------------------------------------------------------ congregation bronzes
// Each type: { geo, eyes: [[x, y, z], [x, y, z]], h } in mm, base at y = 0, its "face" toward +Z.
const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)
const prep = (g) => {
  const out = g.index ? g : g
  if (!out.attributes.uv) out.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2))
  return out
}
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => {
  g.rotateX(rx).rotateY(ry).rotateZ(rz)
  g.translate(x, y, z)
  return prep(g)
}

export function vesselTypes() {
  const T = {}
  // gu: tall trumpet beaker, waisted, with a bulging middle section
  T.gu = {
    geo: lathe([[0, 0], [62, 0], [60, 8], [40, 50], [28, 100], [32, 118], [34, 150], [30, 178], [26, 200], [40, 250], [70, 315], [78, 330], [72, 330]]),
    eyes: [[-12, 150, 30], [12, 150, 30]], h: 330,
  }
  // zun: broad-shouldered wine jar with a flaring mouth
  T.zun = {
    geo: lathe([[0, 0], [92, 0], [90, 10], [84, 60], [112, 120], [128, 175], [116, 230], [78, 270], [74, 300], [104, 380], [132, 430], [124, 430]]),
    eyes: [[-30, 170, 124], [30, 170, 124]], h: 430,
  }
  // jue: ovoid cup on three blade legs, a long spout, a tail, two capped posts and a side handle
  {
    const parts = [at(lathe([[0, 0], [30, 6], [52, 40], [58, 90], [56, 130], [60, 140], [56, 140]], 18), 0, 140, 0)]
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + Math.PI / 2
      parts.push(at(new THREE.ConeGeometry(9, 160, 6), Math.cos(a) * 38, 70, Math.sin(a) * 38, Math.PI, 0, Math.cos(a) * 0.18))
    }
    parts.push(at(new THREE.BoxGeometry(110, 14, 34), 95, 272, 0, 0, 0, 0.32)) // spout (to +X)
    parts.push(at(new THREE.BoxGeometry(70, 10, 26), -78, 270, 0, 0, 0, -0.38)) // tail
    for (const s of [-1, 1]) {
      parts.push(at(new THREE.CylinderGeometry(4, 4, 46, 6), 34, 300, s * 18))
      parts.push(at(new THREE.ConeGeometry(11, 18, 8), 34, 330, s * 18))
    }
    parts.push(at(new THREE.TorusGeometry(24, 6, 6, 10, Math.PI), 0, 215, -58, 0, Math.PI / 2, 0)) // handle at the back
    T.jue = { geo: mergeGeometries(parts.map((g) => g.toNonIndexed())), eyes: [[-16, 220, 54], [16, 220, 54]], h: 340 }
  }
  // round ding: deep bowl on three column legs with two upright loop ears
  {
    const parts = [at(lathe([[0, 0], [90, 6], [170, 60], [196, 140], [200, 210], [214, 222], [206, 222]], 24), 0, 170, 0)]
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + Math.PI / 2 + Math.PI / 3
      parts.push(at(new THREE.CylinderGeometry(24, 28, 200, 8), Math.cos(a) * 120, 100, Math.sin(a) * 120))
    }
    for (const s of [-1, 1]) parts.push(at(new THREE.TorusGeometry(46, 12, 6, 12, Math.PI), s * 150, 392, 0, 0, Math.PI / 2, 0))
    T.ding = { geo: mergeGeometries(parts.map((g) => g.toNonIndexed())), eyes: [[-58, 300, 192], [58, 300, 192]], h: 440 }
  }
  return T
}

/** a lacquered face, `aspect` = width / height: black ground, cinnabar bands top and bottom, a
 *  running band of red squared spirals (leiwen) between them, corner strips; `n` = spiral repeats per metre-ish */
export function jinTexture(n, aspect) {
  const H = 128, W = Math.round(H * aspect)
  const [c, g] = canvas(W, H)
  g.fillStyle = '#16100d'
  g.fillRect(0, 0, W, H)
  const red = '#7a2615'
  g.fillStyle = red
  g.fillRect(0, 8, W, 9)
  g.fillRect(0, H - 17, W, 9)
  g.fillRect(0, 24, W, 3)
  g.fillRect(0, H - 27, W, 3)
  g.fillRect(4, 0, 7, H)
  g.fillRect(W - 11, 0, 7, H)
  // leiwen: squared spirals, alternating direction, in the middle band
  const cell = 34, y0 = H / 2 - cell / 2
  g.strokeStyle = red
  g.lineWidth = 3
  g.lineCap = 'square'
  const cells = Math.max(1, Math.floor((W - 30) / cell))
  const x0 = (W - cells * cell) / 2
  for (let i = 0; i < cells; i++) {
    const f = i % 2 ? -1 : 1
    const cx = x0 + i * cell + cell / 2, cy = y0 + cell / 2
    g.beginPath()
    let x = cx, y = cy, L = 4
    g.moveTo(x, y)
    for (let k = 0; k < 6; k++) {
      const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][k % 4]
      x += d[0] * L * f
      y += d[1] * L
      g.lineTo(x, y)
      if (k % 2) L += 7
    }
    g.stroke()
  }
  void n
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}
