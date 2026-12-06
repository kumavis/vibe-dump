// Procedural canvas textures for the foundry set (built once, at set build time).
// No network, no Math.random: every texture is drawn from a seeded rng.
import { THREE, rng } from '../../set-kit.js'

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

/** value noise on a small lattice, tiled (wraps at the canvas edge) */
function tiledNoise(r, w, h, cells) {
  const gx = cells, gy = Math.max(1, Math.round((cells * h) / w))
  const g = Array.from({ length: gx * gy }, () => r())
  const at = (i, j) => g[((j % gy) + gy) % gy * gx + (((i % gx) + gx) % gx)]
  return (x, y) => {
    const fx = (x / w) * gx, fy = (y / h) * gy
    const i = Math.floor(fx), j = Math.floor(fy)
    const u = fx - i, v = fy - j
    const s = (k) => k * k * (3 - 2 * k)
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * s(u)
    const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * s(u)
    return a + (b - a) * s(v)
  }
}

/** rammed earth: mottled loess, tamping pocks, char and slag specks (floor) or horizontal pounded layers (wall) */
export function earth({ seed = 'earth', size = 512, layers = false, repeat = [1, 1], scorch = 0 } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  const n1 = tiledNoise(r, size, size, 6), n2 = tiledNoise(r, size, size, 24), n3 = tiledNoise(r, size, size, 64)
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0.55 * n1(x, y) + 0.3 * n2(x, y) + 0.15 * n3(x, y)
      if (layers) {
        // pounded courses ~ every size/9 px, each a slightly different tone, with a dark seam
        // pounded courses, wavy and soft-edged (not planks): a faint tone step per course
        const yy = y + 6 * Math.sin((x / size) * Math.PI * 6 + y * 0.01) + 10 * n1(x, y * 3)
        const course = Math.floor((yy / size) * 7)
        const fy = ((yy / size) * 7) % 1
        v = v * 0.85 + 0.15 * ((course * 0.37) % 1)
        if (fy < 0.04) v *= 0.85
      }
      const k = 0.62 + 0.5 * v
      const i = (y * size + x) * 4
      img.data[i] = 200 * k
      img.data[i + 1] = 168 * k
      img.data[i + 2] = 128 * k
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  // tamping pocks
  for (let k = 0; k < (layers ? 220 : 420); k++) {
    const x = r() * size, y = r() * size, rad = 3 + r() * (layers ? 7 : 10)
    const grd = g.createRadialGradient(x, y, 0, x, y, rad)
    grd.addColorStop(0, 'rgba(40,28,18,0.22)')
    grd.addColorStop(1, 'rgba(40,28,18,0)')
    g.fillStyle = grd
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  if (!layers) {
    // charcoal dust and slag specks trodden in
    for (let k = 0; k < 1600; k++) {
      const x = r() * size, y = r() * size
      g.fillStyle = r() < 0.8 ? `rgba(14,10,8,${0.25 + r() * 0.5})` : `rgba(70,60,52,${0.4 + r() * 0.4})`
      g.fillRect(x, y, 1 + r() * 2.5, 1 + r() * 2.5)
    }
    // blotches of soot
    for (let k = 0; k < 14 * (1 + scorch); k++) {
      const x = r() * size, y = r() * size, rad = 20 + r() * 70
      const grd = g.createRadialGradient(x, y, 0, x, y, rad)
      grd.addColorStop(0, `rgba(10,7,5,${0.15 + 0.25 * r()})`)
      grd.addColorStop(1, 'rgba(10,7,5,0)')
      g.fillStyle = grd
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    }
  }
  return tex(c, { repeat })
}

/** fired clay (moulds, furnace shells, crucibles): buff to pink-grey, with soot from below */
export function clay({ seed = 'clay', size = 256, soot = 0.5, repeat = [1, 1], base = [196, 150, 112] } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  const n1 = tiledNoise(r, size, size, 5), n2 = tiledNoise(r, size, size, 20), n3 = tiledNoise(r, size, size, 60)
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = 0.5 * n1(x, y) + 0.3 * n2(x, y) + 0.2 * n3(x, y)
      const s = soot * Math.max(0, (y / size) * 1.4 - 0.4) * (0.6 + 0.8 * n1(x * 2, y))
      const k = (0.62 + 0.55 * v) * (1 - Math.min(0.85, s))
      const i = (y * size + x) * 4
      img.data[i] = base[0] * k
      img.data[i + 1] = base[1] * k
      img.data[i + 2] = base[2] * k
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  for (let k = 0; k < 60; k++) {
    g.strokeStyle = `rgba(30,20,14,${0.15 + r() * 0.25})`
    g.lineWidth = 0.6 + r()
    g.beginPath()
    let x = r() * size, y = r() * size
    g.moveTo(x, y)
    for (let s = 0; s < 4; s++) g.lineTo((x += (r() - 0.5) * 24), (y += (r() - 0.5) * 24))
    g.stroke()
  }
  return tex(c, { repeat })
}

/** thatch: millet/reed straw streaks running down the roof slope */
export function thatch({ seed = 'thatch', size = 512, repeat = [6, 3] } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#5a4630'
  g.fillRect(0, 0, size, size)
  for (let k = 0; k < 3200; k++) {
    const x = r() * size, y = r() * size, len = 30 + r() * 90
    const l = 60 + r() * 90
    g.strokeStyle = `rgba(${l + 60},${l + 35},${l},${0.25 + r() * 0.5})`
    g.lineWidth = 0.6 + r() * 1.6
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (r() - 0.5) * 8, y + len)
    g.stroke()
    if (y + len > size) {
      g.beginPath()
      g.moveTo(x, y - size)
      g.lineTo(x + (r() - 0.5) * 8, y + len - size)
      g.stroke()
    }
  }
  // courses (where bundles are tied on)
  for (let y = 0; y < size; y += size / 4) {
    g.fillStyle = 'rgba(20,14,8,0.35)'
    g.fillRect(0, y, size, 5)
  }
  return tex(c, { repeat })
}

/** timber: dark, split grain along v */
export function wood({ seed = 'wood', size = 128, repeat = [1, 4] } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#4a3828'
  g.fillRect(0, 0, size, size)
  for (let k = 0; k < 140; k++) {
    const x = r() * size
    const l = 40 + r() * 50
    g.strokeStyle = `rgba(${l},${l * 0.75},${l * 0.5},${0.3 + r() * 0.5})`
    g.lineWidth = 0.5 + r() * 2.5
    g.beginPath()
    g.moveTo(x, 0)
    g.bezierCurveTo(x + (r() - 0.5) * 10, size * 0.3, x + (r() - 0.5) * 10, size * 0.7, x, size)
    g.stroke()
  }
  return tex(c, { repeat })
}

/** the night sky beyond the shed: deep indigo, a faint warm horizon (the other fires of Yin), dim stars */
export function sky({ seed = 'sky', w = 1024, h = 512 } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(w, h)
  const grd = g.createLinearGradient(0, 0, 0, h)
  grd.addColorStop(0, '#020309')
  grd.addColorStop(0.55, '#060a16')
  grd.addColorStop(0.8, '#0d1220')
  grd.addColorStop(0.92, '#1c1412')
  grd.addColorStop(1, '#2a160b')
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  for (let k = 0; k < 420; k++) {
    const x = r() * w, y = r() * h * 0.75
    const a = (0.15 + r() * 0.6) * (1 - y / (h * 0.8))
    g.fillStyle = `rgba(${200 + r() * 55},${205 + r() * 50},255,${a})`
    const s = r() < 0.06 ? 2 : 1
    g.fillRect(x, y, s, s)
  }
  // drifting smoke bands low over the city
  for (let k = 0; k < 10; k++) {
    const x = r() * w, y = h * (0.6 + r() * 0.25), rw = 120 + r() * 260
    const gg = g.createRadialGradient(x, y, 0, x, y, rw)
    gg.addColorStop(0, 'rgba(40,26,20,0.35)')
    gg.addColorStop(1, 'rgba(40,26,20,0)')
    g.save()
    g.translate(x, y)
    g.scale(1, 0.25)
    g.translate(-x, -y)
    g.fillStyle = gg
    g.fillRect(x - rw, y - rw, rw * 2, rw * 2)
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** molten bronze: bright streaks with darker cooling skin; scroll its offset for flow */
export function molten({ seed = 'molten', size = 128, streaks = true } = {}) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  const n1 = tiledNoise(r, size, size, 4), n2 = tiledNoise(r, size, size, 12)
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = streaks ? 0.6 * n1(x * 3, y * 0.4) + 0.4 * n2(x * 2, y * 0.6) : 0.6 * n1(x, y) + 0.4 * n2(x, y)
      const k = Math.min(1, Math.max(0, (v - 0.25) * 1.6))
      const i = (y * size + x) * 4
      img.data[i] = 255
      img.data[i + 1] = 120 + 135 * k
      img.data[i + 2] = 30 + 170 * k * k
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  return tex(c, { srgb: true })
}

/** a vertical flame tongue (additive): white-yellow core fading to orange and nothing */
export function flame({ size = 128 } = {}) {
  const [c, g] = canvas(size, size * 2)
  const grd = g.createRadialGradient(size / 2, size * 1.7, 2, size / 2, size * 1.3, size * 1.1)
  grd.addColorStop(0, 'rgba(255,240,200,1)')
  grd.addColorStop(0.25, 'rgba(255,170,70,0.8)')
  grd.addColorStop(0.6, 'rgba(220,80,20,0.3)')
  grd.addColorStop(1, 'rgba(120,30,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size * 2)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** a soft puff (smoke sprites) */
export function puff({ size = 128 } = {}) {
  const [c, g] = canvas(size)
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, 'rgba(255,255,255,0.55)')
  grd.addColorStop(0.5, 'rgba(255,255,255,0.22)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * A mould section's inner face: the NEGATIVE of half a taotie mask (DING's own — round goggle eye,
 * hooked brow, C-horn, half a fanged mouth, leiwen scrolls), as a bump map (dark = carved deeper)
 * and a colour map (carved hollows darker and sootier). The face's nose axis runs down the
 * section's left edge: the other half is on the next section, somewhere else in the foundry.
 */
export function halfFace({ seed = 'half-face', w = 256, h = 256 } = {}) {
  const r = rng(seed)
  const [bc, b] = canvas(w, h)
  b.fillStyle = '#c8c8c8'
  b.fillRect(0, 0, w, h)
  b.lineCap = b.lineJoin = 'round'
  const cut = (lw, shade, path) => {
    b.strokeStyle = shade
    b.lineWidth = lw
    b.beginPath()
    path(b)
    b.stroke()
  }
  // frame margin (the section's flat joint face)
  b.fillStyle = '#e8e8e8'
  b.fillRect(0, 0, w, 10)
  b.fillRect(0, h - 10, w, 10)
  b.fillRect(w - 10, 0, 10, h)
  // nose ridge groove at the left edge (the seam runs through the nose)
  cut(14, '#5a5a5a', (g) => { g.moveTo(8, 18); g.lineTo(8, h * 0.72) })
  for (let y = 26; y < h * 0.7; y += 14) cut(3, '#9a9a9a', (g) => { g.moveTo(2, y); g.lineTo(16, y) })
  // the eye: a deep round socket with a ring (DING's goggle)
  const ex = w * 0.36, ey = h * 0.4, er = w * 0.13
  let grd = b.createRadialGradient(ex, ey, 0, ex, ey, er)
  grd.addColorStop(0, '#202020')
  grd.addColorStop(0.75, '#383838')
  grd.addColorStop(1, '#8a8a8a')
  b.fillStyle = grd
  b.beginPath()
  b.arc(ex, ey, er, 0, Math.PI * 2)
  b.fill()
  cut(6, '#4a4a4a', (g) => g.arc(ex, ey, er * 1.35, 0, Math.PI * 2))
  // hooked brow and C-horn
  cut(10, '#4c4c4c', (g) => { g.moveTo(16, ey - er * 1.7); g.quadraticCurveTo(ex, ey - er * 2.6, w * 0.7, ey - er * 1.5); g.quadraticCurveTo(w * 0.8, ey - er * 1.3, w * 0.76, ey - er * 0.8) })
  cut(9, '#4c4c4c', (g) => { g.moveTo(w * 0.62, h * 0.14); g.bezierCurveTo(w * 0.95, h * 0.08, w * 0.95, h * 0.36, w * 0.74, h * 0.32); g.bezierCurveTo(w * 0.66, h * 0.3, w * 0.68, h * 0.22, w * 0.75, h * 0.22) })
  // half the mouth: a deep slot from the nose axis out, with fangs left standing
  const my = h * 0.68
  b.fillStyle = '#262626'
  b.beginPath()
  b.moveTo(16, my - 18)
  b.lineTo(w * 0.62, my - 14)
  b.quadraticCurveTo(w * 0.72, my, w * 0.62, my + 16)
  b.lineTo(16, my + 18)
  b.closePath()
  b.fill()
  b.fillStyle = '#b0b0b0'
  for (const fx of [0.2, 0.34, 0.48]) {
    b.beginPath()
    b.moveTo(w * fx - 6, my - 15)
    b.lineTo(w * fx + 6, my - 15)
    b.lineTo(w * fx, my + 6)
    b.closePath()
    b.fill()
  }
  // leiwen squared spirals in the ground
  const spiral = (x0, y0, s) => cut(2.5, '#6a6a6a', (g) => {
    let x = x0, y = y0, d = s
    g.moveTo(x, y)
    for (let k = 0; k < 6; k++) {
      const dir = k % 4
      if (dir === 0) x += d
      else if (dir === 1) y += d
      else if (dir === 2) x -= d
      else y -= d
      g.lineTo(x, y)
      if (k % 2) d -= s * 0.22
    }
  })
  for (let k = 0; k < 16; k++) {
    const x = 20 + r() * (w - 50), y = 14 + r() * (h - 40)
    const dx = x - ex, dy = y - ey
    if (dx * dx + dy * dy < (er * 2) ** 2) continue
    if (Math.abs(y - my) < 30 && x < w * 0.7) continue
    spiral(x, y, 16 + r() * 8)
  }
  const bump = new THREE.CanvasTexture(bc)
  // colour: buff clay, the carved hollows sooty (from the pour)
  const [cc, c] = canvas(w, h)
  c.drawImage(bc, 0, 0)
  const img = c.getImageData(0, 0, w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = img.data[i] / 255
    const k = 0.35 + 0.65 * v
    img.data[i] = 205 * k
    img.data[i + 1] = 150 * k
    img.data[i + 2] = 108 * k
  }
  c.putImageData(img, 0, 0)
  const color = new THREE.CanvasTexture(cc)
  color.colorSpace = THREE.SRGBColorSpace
  return { bump, color }
}
