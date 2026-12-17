// Machine Room 1974: the take's toolkit. Everything static is poured into a
// few merged buckets (one draw call per material), lamps are one InstancedMesh,
// and every printed word lives in one canvas atlas.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const h2 = (a, b) => hash(a * 12.9898 + b * 78.233)

const E = new THREE.Euler()
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  E.set(rx, ry, rz, 'YXZ')
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(E), new THREE.Vector3(sx, sy, sz))
}

// ---------------------------------------------------------------- palette
export const P = {
  concrete: '#a69a86',
  concreteD: '#7d7364',
  concreteL: '#c2b8a4',
  manila: '#d9c79f',
  manilaD: '#bfae88',
  cream: '#e6d8b8',
  beige: '#d3bf96',
  orange: '#c45f24',
  gold: '#d3952a',
  mustard: '#b8862a',
  brown: '#5a3922',
  choc: '#2f1f15',
  olive: '#78743a',
  slate: '#4a5357',
  steel: '#9a958c',
  brass: '#b98a3c',
  tile: '#cdbb96',
  street: '#a49c8e',
  pit: '#6a5240',
  ink: '#22170f',
  // lamps (HDR)
  amber: '#ffa030',
  warm: '#ffe2b0',
  green: '#a8ff70',
  lampOrange: '#ff6a10',
  // THE alarm accent: deleted / error / privilege, and nothing else
  alarm: '#ff0a1c',
  alarmPaint: '#c40f1a',
}

export const FONT = {
  din: '"DIN Condensed", "DIN Alternate", "Arial Narrow", sans-serif',
  fut: 'Futura, "Avenir Next", "Helvetica Neue", sans-serif',
  helv: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: '"Courier New", Courier, monospace',
}

// ---------------------------------------------------------------- text atlas
export class Atlas {
  constructor(size = 4096) {
    this.size = size
    this.c = document.createElement('canvas')
    this.c.width = this.c.height = size
    this.g = this.c.getContext('2d')
    this.x = 2
    this.y = 2
    this.row = 0
    this.tex = new THREE.CanvasTexture(this.c)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 8
  }
  rect(w, h, draw) {
    w = Math.ceil(w)
    h = Math.ceil(h)
    // shelf packing: reuse a shelf of similar height with room, else open a new one
    this.shelves = this.shelves || []
    let sh = this.shelves.find((s) => s.h >= h && s.h <= h * 1.4 + 8 && s.x + w + 4 <= this.size)
    if (!sh) {
      const y = this.shelves.reduce((m, s) => Math.max(m, s.y + s.h + 4), 2)
      if (y + h > this.size) console.warn('atlas full', w, h)
      sh = { y, h, x: 2 }
      this.shelves.push(sh)
    }
    const X = sh.x, Y = sh.y
    sh.x += w + 4
    const { g } = this
    g.save()
    g.translate(X, Y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    draw(g, w, h)
    g.restore()
    const s = this.size
    return { u0: (X + 0.5) / s, u1: (X + w - 0.5) / s, v0: 1 - (Y + h - 0.5) / s, v1: 1 - (Y + 0.5) / s }
  }
  used() {
    return (this.shelves || []).reduce((m, s) => Math.max(m, s.y + s.h), 0) / this.size
  }
}

// draw text, shrinking to fit maxW
export function txt(g, s, x, y, size, { font = FONT.din, weight = 'bold', color = P.ink, align = 'center', base = 'middle', maxW = 0, spacing = 0 } = {}) {
  g.font = `${weight} ${size}px ${font}`
  g.fillStyle = color
  g.textAlign = align
  g.textBaseline = base
  if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`
  const w = g.measureText(s).width
  if (maxW && w > maxW) {
    g.save()
    g.translate(x, y)
    g.scale(maxW / w, 1)
    g.fillText(s, 0, 0)
    g.restore()
  } else g.fillText(s, x, y)
  if ('letterSpacing' in g) g.letterSpacing = '0px'
}

export function grime(g, w, h, seed = 1, k = 0.08) {
  for (let i = 0; i < 40; i++) {
    const x = hash(seed * 31 + i) * w
    const y = hash(seed * 17 + i * 3.3) * h
    const r = (0.05 + hash(seed + i * 7.1) * 0.25) * Math.min(w, h)
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, `rgba(40,25,10,${k * hash(i + seed * 2.7)})`)
    grd.addColorStop(1, 'rgba(40,25,10,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, w, h)
  }
}

// a printed enamel / stencil plate
export function plate(g, w, h, lines, { bg = P.cream, fg = P.ink, border = true, rule = false, seed = 1, dirt = 0.06 } = {}) {
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
  }
  if (border) {
    g.strokeStyle = fg
    g.lineWidth = Math.max(2, h * 0.04)
    const b = g.lineWidth * 1.4
    g.strokeRect(b, b, w - 2 * b, h - 2 * b)
  }
  const tot = lines.reduce((a, l) => a + l[1] * (l[3]?.lead ?? 1.12), 0)
  let y = h / 2 - tot / 2
  for (const [s, size, font, o = {}] of lines) {
    const lh = size * (o.lead ?? 1.12)
    txt(g, s, o.x ?? w / 2, y + lh / 2 + size * 0.06, size, { font: font || FONT.din, color: o.color || fg, maxW: w * 0.9, align: o.align || 'center', weight: o.weight || 'bold', spacing: o.spacing || 0 })
    y += lh
  }
  if (rule) {
    g.fillStyle = fg
    g.fillRect(w * 0.08, h * 0.5 - 1, w * 0.84, 2)
  }
  if (dirt) grime(g, w, h, seed, dirt)
}

// ---------------------------------------------------------------- the kit
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1)
export class Kit {
  constructor(uvScale = {}) {
    this.b = new Map()
    this.uv = uvScale
    this.stack = [new THREE.Matrix4()]
    this.lamps = []
    this.atlas = null
  }
  push(m) {
    this.stack.push(this.stack.at(-1).clone().multiply(m))
  }
  pop() {
    this.stack.pop()
  }
  add(bucket, geo, color = '#ffffff', m = null, { keepUV = false, k = 1 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    const Mx = this.stack.at(-1).clone()
    if (m) Mx.multiply(m)
    g.applyMatrix4(Mx)
    if (!g.attributes.normal) g.computeVertexNormals()
    const n = g.attributes.position.count
    const pos = g.attributes.position.array
    const nor = g.attributes.normal.array
    if (!keepUV || !g.attributes.uv) {
      const s = this.uv[bucket] || 1
      const uv = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) {
        const ax = Math.abs(nor[i * 3]), ay = Math.abs(nor[i * 3 + 1]), az = Math.abs(nor[i * 3 + 2])
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]
        let u, v
        if (ay >= ax && ay >= az) { u = x; v = -z }
        else if (ax >= az) { u = nor[i * 3] > 0 ? -z : z; v = y }
        else { u = nor[i * 3 + 2] > 0 ? x : -x; v = y }
        uv[i * 2] = u / s
        uv[i * 2 + 1] = v / s
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    }
    const c = new THREE.Color(color)
    const col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r * k
      col[i * 3 + 1] = c.g * k
      col[i * 3 + 2] = c.b * k
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a)
    g.morphAttributes = {}
    if (!this.b.has(bucket)) this.b.set(bucket, [])
    this.b.get(bucket).push(g)
    return g
  }
  // axis-aligned block by extents
  blk(bucket, x0, y0, z0, x1, y1, z1, color, o) {
    return this.add(bucket, UNIT_BOX, color, M((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), o)
  }
  // centred box with rotation
  box(bucket, w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0, o) {
    return this.add(bucket, UNIT_BOX, color, M(x, y, z, rx, ry, rz, w, h, d), o)
  }
  cyl(bucket, r0, r1, h, x, y, z, color, { seg = 16, rx = 0, ry = 0, rz = 0, open = false, k = 1 } = {}) {
    return this.add(bucket, new THREE.CylinderGeometry(r0, r1, h, seg, 1, open), color, M(x, y, z, rx, ry, rz), { k })
  }
  // a flat label facing +z (in the current frame), centred at x,y,z
  sign(bucket, w, h, draw, x, y, z, { ppm = 110, rx = 0, ry = 0, rz = 0, k = 1, color = '#ffffff', maxPx = 800 } = {}) {
    ppm *= 0.8
    let W = w * ppm, H = h * ppm
    const f = Math.min(1, maxPx / Math.max(W, H))
    W = Math.max(8, Math.round(W * f))
    H = Math.max(8, Math.round(H * f))
    const r = this.atlas.rect(W, H, draw)
    const g = new THREE.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, r.u0 + uv.getX(i) * (r.u1 - r.u0), r.v0 + uv.getY(i) * (r.v1 - r.v0))
    return this.add(bucket, g, color, M(x, y, z, rx, ry, rz), { keepUV: true, k })
  }
  // a lamp lens facing +z in the current frame
  lamp(x, y, z, r, color, mode = 'blink', { rx = 0, ry = 0, rate = 1, seed = 0, dim = 0.07, k = 3 } = {}) {
    // the alarm red must stay scarlet under ACES: never drive it hot
    if (color === P.alarm) k = Math.min(k, 1.15)
    const m = this.stack.at(-1).clone().multiply(M(x, y, z, rx, ry, 0, r, r, 1))
    this.lamps.push({ m, color: new THREE.Color(color), mode, rate, seed: seed || this.lamps.length * 1.618, dim, k })
  }
  build(mats, { shadows = true } = {}) {
    const group = new THREE.Group()
    for (const [k, list] of this.b) {
      if (!mats[k]) {
        console.warn('no material for bucket', k)
        continue
      }
      const geo = mergeGeometries(list, false)
      for (const g of list) g.dispose()
      const mesh = new THREE.Mesh(geo, mats[k])
      mesh.name = k
      const ns = mats[k].userData.noShadow
      mesh.castShadow = shadows && !ns && !mats[k].userData.noCast
      mesh.receiveShadow = shadows && !ns
      group.add(mesh)
    }
    this.b.clear()
    return group
  }
  buildLamps() {
    const L = this.lamps
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 0.14, 14)
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0, 0.04)
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
    const im = new THREE.InstancedMesh(geo, mat, L.length)
    L.forEach((l, i) => {
      im.setMatrixAt(i, l.m)
      im.setColorAt(i, l.color)
    })
    im.instanceMatrix.needsUpdate = true
    const tmp = new THREE.Color()
    im.update = (t) => {
      for (let i = 0; i < L.length; i++) {
        const l = L[i]
        let on = 1
        if (l.mode === 'blink') on = hash(l.seed * 3.1 + Math.floor(t * 0.7 * l.rate + l.seed)) > 0.42 ? 1 : 0
        else if (l.mode === 'busy') on = hash(l.seed * 5.7 + Math.floor(t * 4.5 * l.rate + l.seed * 2)) > 0.5 ? 1 : 0
        else if (l.mode === 'chase') on = (Math.floor(t * 6 * l.rate) - Math.round(l.seed)) % 8 === 0 ? 1 : 0.12
        else if (l.mode === 'alarm') on = 0.55 + 0.45 * Math.max(0, Math.sin(t * 5 + l.seed))
        else if (l.mode === 'off') on = 0
        const v = on ? on * l.k : l.dim
        tmp.copy(l.color).multiplyScalar(v)
        im.setColorAt(i, tmp)
      }
      im.instanceColor.needsUpdate = true
    }
    return im
  }
}

// ---------------------------------------------------------------- materials & textures
function canvasTex(w, h, draw, { repeat = true, srgb = true } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

// board-marked concrete: 512 px = 4 m. Faint vertical boards, aggregate, tie holes, a pour line.
export function concreteTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#dedbd6'
    g.fillRect(0, 0, w, h)
    const bw = 16 // 0.125 m boards
    for (let i = 0; i < w / bw; i++) {
      const v = 0.95 + hash(i * 3.7) * 0.05
      g.fillStyle = `rgb(${222 * v},${219 * v},${214 * v})`
      g.fillRect(i * bw, 0, bw, h)
      for (let j = 0; j < 3; j++) {
        const x = i * bw + hash(i * 11 + j) * bw
        g.fillStyle = `rgba(90,85,78,${0.025 + hash(i + j * 9) * 0.03})`
        g.fillRect(x, 0, 1, h)
      }
      g.fillStyle = 'rgba(70,64,58,0.16)'
      g.fillRect(i * bw, 0, 1, h)
    }
    // aggregate and pores
    for (let k = 0; k < 5000; k++) {
      const x = hash(k * 1.7) * w, y = hash(k * 9.3 + 2) * h
      const d = hash(k * 4.1)
      g.fillStyle = d < 0.5 ? `rgba(60,55,50,${0.08 + d * 0.2})` : `rgba(255,255,250,${0.05 + (d - 0.5) * 0.2})`
      g.fillRect(x, y, d < 0.15 ? 2 : 1, d < 0.15 ? 2 : 1)
    }
    // weather staining running down
    for (let i = 0; i < 14; i++) {
      const x = hash(i * 5.3) * w
      const grd = g.createLinearGradient(0, 0, 0, h)
      grd.addColorStop(0, 'rgba(70,62,52,0.0)')
      grd.addColorStop(hash(i) * 0.6 + 0.2, `rgba(70,62,52,${0.05 + hash(i * 2) * 0.07})`)
      grd.addColorStop(1, 'rgba(70,62,52,0.0)')
      g.fillStyle = grd
      g.fillRect(x, 0, 6 + hash(i * 3) * 20, h)
    }
    // pour joint
    g.fillStyle = 'rgba(50,45,40,0.3)'
    g.fillRect(0, h / 2 - 1, w, 2)
    g.fillStyle = 'rgba(255,255,255,0.18)'
    g.fillRect(0, h / 2 + 1, w, 1)
    // tie holes on a 1 m grid
    for (let x = 64; x < w; x += 128)
      for (let y = 32; y < h; y += 128) {
        g.fillStyle = 'rgba(40,36,32,0.6)'
        g.beginPath()
        g.arc(x, y, 3.2, 0, 7)
        g.fill()
        g.strokeStyle = 'rgba(255,255,255,0.22)'
        g.lineWidth = 1
        g.beginPath()
        g.arc(x, y, 5.5, 0, 7)
        g.stroke()
      }
  })
}

// precast paving flags for the terrace: 512 px = 2.4 m, 1.2 m flags
export function pavingTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const s = w / 2
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const v = 0.88 + hash(i * 3 + j * 7 + 1) * 0.12
        g.fillStyle = `rgb(${215 * v},${210 * v},${200 * v})`
        g.fillRect(i * s, j * s, s, s)
      }
    for (let k = 0; k < 6000; k++) {
      const d = hash(k * 2.3)
      g.fillStyle = d < 0.5 ? `rgba(60,52,44,${0.1 + d * 0.25})` : `rgba(255,250,240,${0.06 + (d - 0.5) * 0.2})`
      g.fillRect(hash(k * 1.1) * w, hash(k * 7.7) * h, d < 0.1 ? 3 : 2, d < 0.1 ? 3 : 2)
    }
    // exposed-aggregate border on every flag
    g.strokeStyle = 'rgba(60,50,40,0.25)'
    g.lineWidth = 14
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.strokeRect(i * s + 12, j * s + 12, s - 24, s - 24)
    g.strokeStyle = 'rgba(30,24,18,0.8)'
    g.lineWidth = 4
    for (let i = 0; i <= 2; i++) {
      g.beginPath()
      g.moveTo(i * s, 0)
      g.lineTo(i * s, h)
      g.moveTo(0, i * s)
      g.lineTo(w, i * s)
      g.stroke()
    }
  })
}

// raised floor tiles: 512 px = 2.4 m, four 0.6 m tiles a side, some perforated
export function tileTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const n = 4, s = w / n
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = 0.9 + hash(i * 7 + j * 13) * 0.1
        g.fillStyle = `rgb(${236 * v},${232 * v},${222 * v})`
        g.fillRect(i * s, j * s, s, s)
        // speckle vinyl
        for (let k = 0; k < 90; k++) {
          g.fillStyle = `rgba(90,70,50,${0.12 * hash(k + i * 100 + j * 1000)})`
          g.fillRect(i * s + hash(k * 3.1 + i) * s, j * s + hash(k * 7.7 + j) * s, 2, 2)
        }
        if ((i + j * 3) % 5 === 1) {
          // perforated vent tile
          g.fillStyle = 'rgba(40,30,20,0.55)'
          for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) g.fillRect(i * s + 14 + a * 8.4, j * s + 14 + b * 8.4, 3.2, 3.2)
        }
        // lifter marks
        if ((i * 5 + j) % 7 === 3) {
          g.strokeStyle = 'rgba(60,45,30,0.25)'
          g.lineWidth = 2
          g.beginPath()
          g.arc(i * s + s * 0.3, j * s + s * 0.5, 9, 0, 7)
          g.arc(i * s + s * 0.7, j * s + s * 0.5, 9, 0, 7)
          g.stroke()
        }
      }
    g.strokeStyle = 'rgba(40,30,20,0.75)'
    g.lineWidth = 3
    for (let i = 0; i <= n; i++) {
      g.beginPath()
      g.moveTo(i * s, 0)
      g.lineTo(i * s, h)
      g.moveTo(0, i * s)
      g.lineTo(w, i * s)
      g.stroke()
    }
  })
}

// painted steel cabinet skin: 256 px = 1.2 m, a faint seam and orange-peel
export function panelTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f2f0ec'
    g.fillRect(0, 0, w, h)
    for (let k = 0; k < 900; k++) {
      g.fillStyle = `rgba(80,60,40,${0.05 * hash(k * 1.3)})`
      g.fillRect(hash(k * 3.1) * w, hash(k * 7.9) * h, 2, 2)
    }
    g.fillStyle = 'rgba(40,30,20,0.35)'
    g.fillRect(0, 0, 2, h)
    g.fillStyle = 'rgba(255,255,255,0.3)'
    g.fillRect(2, 0, 1, h)
  })
}

// green-bar fanfold: 512 x 1024 = one sheet; bands, sprocket margins, Courier lines
export function greenbarTex(lines, { lineEvery = 1 } = {}) {
  return canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#f3efe2'
    g.fillRect(0, 0, w, h)
    const band = 64
    for (let y = 0; y < h; y += band * 2) {
      g.fillStyle = '#c9dfc0'
      g.fillRect(34, y, w - 68, band)
    }
    // sprocket margins
    g.fillStyle = '#e8e2cf'
    g.fillRect(0, 0, 34, h)
    g.fillRect(w - 34, 0, 34, h)
    g.fillStyle = 'rgba(60,50,35,0.7)'
    for (let y = 10; y < h; y += 26) {
      g.beginPath()
      g.arc(17, y, 6, 0, 7)
      g.arc(w - 17, y, 6, 0, 7)
      g.fill()
    }
    g.fillStyle = 'rgba(80,70,50,0.5)'
    g.fillRect(34, 0, 1, h)
    g.fillRect(w - 35, 0, 1, h)
    // perforation fold at the sheet edge
    g.fillStyle = 'rgba(60,50,35,0.45)'
    for (let x = 0; x < w; x += 10) g.fillRect(x, h - 2, 6, 2)
    // lines
    let y = 30
    let i = 0
    while (y < h - 20) {
      const s = lines[i % lines.length]
      if (s != null) {
        const red = s.startsWith('!')
        txt(g, red ? s.slice(1) : s, 46, y, 21, { font: FONT.mono, weight: 'bold', color: red ? '#b0140a' : '#2a2219', align: 'left', maxW: w - 92 })
      }
      y += 32 * lineEvery
      i++
    }
  })
}

// a ribbon of paper along a path in the y-z plane, width along x. u across, v along (in sheets)
export function ribbonGeo(pts, width, sheet) {
  const n = pts.length
  const pos = [], uv = [], idx = []
  let len = 0
  for (let i = 0; i < n; i++) {
    if (i) len += pts[i].distanceTo(pts[i - 1])
    const p = pts[i]
    pos.push(p.x - width / 2, p.y, p.z, p.x + width / 2, p.y, p.z)
    uv.push(0, len / sheet, 1, len / sheet)
    if (i) {
      const a = (i - 1) * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// zig-zag fanfold pile: points for a ribbon that lies down in folds
export function foldPile(x0, y0, z0, dz, sheet, folds, rise = 0.012) {
  const pts = []
  for (let f = 0; f <= folds; f++) {
    const z = f % 2 ? z0 + dz : z0
    pts.push(new THREE.Vector3(x0, y0 + f * rise, z))
    if (f < folds) {
      // a soft fold radius
      const zn = f % 2 ? z0 : z0 + dz
      pts.push(new THREE.Vector3(x0, y0 + f * rise + rise * 0.5, z + (zn - z) * 0.02))
    }
  }
  void sheet
  return pts
}
