// feast — procedural canvas textures: packed-earth courtyard with a beaten path, rammed-earth
// platform, wattle-and-daub, thatch, reed mats, a bronze patina mottle and the drag scuffs.
import { THREE, rng } from '../../set-kit.js'

const canvas = (w, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (c, { repeat = true } = {}) => {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  return t
}
const wrapDots = (g, size, x, y, fn) => {
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) fn(x + dx, y + dy)
}

/** packed earth: loess grit, trodden patches, a few pebbles */
export function groundTexture(seed = 'ground', size = 512) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#7a6448'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 160; i++) {
    const x = r() * size, y = r() * size, rr = 10 + r() * 60
    g.fillStyle = r() < 0.5 ? `rgba(50,36,22,${0.06 + r() * 0.1})` : `rgba(170,140,100,${0.05 + r() * 0.08})`
    wrapDots(g, size, x, y, (a, b) => {
      g.beginPath()
      g.ellipse(a, b, rr, rr * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2)
      g.fill()
    })
  }
  for (let i = 0; i < size * size * 0.06; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(25,16,8,${0.1 + r() * 0.15})` : `rgba(220,190,140,${0.05 + r() * 0.1})`
    g.fillRect(r() * size, r() * size, 1 + r() * 1.5, 1 + r() * 1.5)
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * size, y = r() * size, rr = 2 + r() * 3
    g.fillStyle = `rgba(150,140,125,0.8)`
    g.beginPath()
    g.ellipse(x, y, rr * 1.3, rr, r() * 3, 0, Math.PI * 2)
    g.fill()
  }
  return tex(c)
}

/** rammed-earth lifts for the hall platform */
export function rammedTexture(seed = 'rammed', size = 256) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  let y = 0
  while (y < size) {
    const h = Math.min(size - y, 18 + r() * 12)
    const L = 30 + r() * 12
    g.fillStyle = `hsl(32, 26%, ${L}%)`
    g.fillRect(0, y, size, h)
    g.fillStyle = 'rgba(30,20,10,0.6)'
    g.fillRect(0, y + h - 1.5, size, 1.5)
    for (let i = 0; i < 6; i++) {
      g.fillStyle = 'rgba(30,20,10,0.35)'
      g.beginPath()
      g.arc(r() * size, y + 3 + r() * h * 0.4, 2 + r() * 3, 0, Math.PI * 2)
      g.fill()
    }
    y += h
  }
  return tex(c)
}

/** wattle-and-daub wall, ochre-washed, cracked */
export function daubTexture(seed = 'daub', size = 256) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#8a6a4a'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 120; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(60,40,25,${0.08 + r() * 0.1})` : `rgba(190,150,100,${0.06 + r() * 0.08})`
    const x = r() * size, y = r() * size, rr = 6 + r() * 30
    wrapDots(g, size, x, y, (a, b) => {
      g.beginPath()
      g.arc(a, b, rr, 0, Math.PI * 2)
      g.fill()
    })
  }
  g.strokeStyle = 'rgba(30,20,10,0.5)'
  for (let i = 0; i < 6; i++) {
    let x = r() * size, y = r() * size
    g.beginPath()
    g.moveTo(x, y)
    for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 30), (y += 6 + r() * 14))
    g.stroke()
  }
  return tex(c)
}

/** thatch: dense straw strokes in overlapping courses */
export function thatchTexture(seed = 'thatch', size = 256) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#4a3a24'
  g.fillRect(0, 0, size, size)
  for (let course = 0; course < 8; course++) {
    const y0 = course * (size / 8)
    for (let i = 0; i < 220; i++) {
      const x = r() * size, len = 20 + r() * 20
      g.strokeStyle = `hsla(${36 + r() * 10}, ${30 + r() * 20}%, ${22 + r() * 30}%, 0.8)`
      g.lineWidth = 1 + r()
      g.beginPath()
      g.moveTo(x, y0 + r() * 4)
      g.lineTo(x + (r() - 0.5) * 4, y0 + len)
      g.stroke()
    }
    g.fillStyle = 'rgba(10,6,2,0.35)'
    g.fillRect(0, y0 + size / 8 - 3, size, 3)
  }
  return tex(c)
}

/** a woven reed mat with a dark border */
export function matTexture(seed = 'mat') {
  const r = rng(seed)
  const W = 256, H = 128
  const [c, g] = canvas(W, H)
  g.fillStyle = '#a08454'
  g.fillRect(0, 0, W, H)
  const s = 8
  for (let y = 0; y < H; y += s)
    for (let x = 0; x < W; x += s) {
      const k = ((x / s) + (y / s)) % 2
      g.fillStyle = k ? `rgba(70,50,25,${0.25 + r() * 0.1})` : `rgba(230,200,140,${0.12 + r() * 0.1})`
      g.fillRect(x, y, k ? s : s, k ? s / 2 : s)
    }
  g.strokeStyle = '#3a2a16'
  g.lineWidth = 8
  g.strokeRect(4, 4, W - 8, H - 8)
  return tex(c, { repeat: false })
}

/** mottled bronze patina for the guests */
export function patinaTexture(seed = 'patina', size = 256) {
  const r = rng(seed)
  const [c, g] = canvas(size)
  g.fillStyle = '#6f7a62'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) {
    const x = r() * size, y = r() * size, rr = 3 + r() * 22
    const k = r()
    g.fillStyle = k < 0.45 ? `rgba(70,120,90,${0.15 + r() * 0.25})` : k < 0.75 ? `rgba(90,70,45,${0.15 + r() * 0.25})` : `rgba(150,160,130,${0.1 + r() * 0.2})`
    wrapDots(g, size, x, y, (a, b) => {
      g.beginPath()
      g.arc(a, b, rr, 0, Math.PI * 2)
      g.fill()
    })
  }
  return tex(c)
}

/**
 * Drag scuffs along a strip (u = along the drag, v = across): two pairs of gouged leg tracks with
 * churned pale dust between and a scatter of kicked-up clods. Transparent background; repeats in u.
 */
export function scuffTexture(seed = 'scuff') {
  const r = rng(seed)
  const W = 512, H = 256
  const [c, g] = canvas(W, H)
  g.clearRect(0, 0, W, H)
  // churned dust band: pale, scraped-up loess between and beside the tracks
  for (let i = 0; i < 900; i++) {
    const x = r() * W, y = H * (0.12 + r() * 0.76)
    g.fillStyle = `rgba(214,186,140,${0.1 + r() * 0.16})`
    g.beginPath()
    g.ellipse(x, y, 6 + r() * 18, 3 + r() * 7, 0, 0, Math.PI * 2)
    g.fill()
  }
  // leg tracks: deep dark gouges with a pale ploughed-up lip on the outer side
  for (const v of [0.22, 0.31, 0.69, 0.78]) {
    const y0 = H * v
    g.lineCap = 'round'
    const wob = (x) => y0 + Math.sin(x * 0.031 + v * 20) * 3 + Math.sin(x * 0.11) * 1.2
    for (const [col, w, dy] of [['rgba(232,206,160,0.85)', 5, v < 0.5 ? -6 : 6], ['rgba(16,10,5,0.95)', 9, 0], ['rgba(60,40,22,0.6)', 15, 0]].reverse()) {
      g.strokeStyle = col
      g.lineWidth = w
      g.beginPath()
      for (let x = 0; x <= W; x += 6) (x ? g.lineTo : g.moveTo).call(g, x, wob(x) + dy)
      g.stroke()
    }
  }
  // kicked clods along the trail
  for (let i = 0; i < 140; i++) {
    g.fillStyle = r() < 0.6 ? `rgba(40,26,14,${0.5 + r() * 0.4})` : `rgba(225,198,150,${0.5 + r() * 0.3})`
    g.beginPath()
    g.arc(r() * W, H * (0.06 + r() * 0.88), 1.5 + r() * 3.5, 0, Math.PI * 2)
    g.fill()
  }
  return tex(c)
}
