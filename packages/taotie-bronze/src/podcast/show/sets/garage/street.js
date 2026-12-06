// The palace road outside the garage door, late afternoon: layered cards at real depths (so a moving
// camera gets parallax) — a packed-earth road with wheel ruts, two trees, a chariot and two tiny
// figures, the rammed-earth palace wall with a gate tower and banners, a gold sky. All unlit
// (MeshBasic, no fog): it is daylight, exposed bright but warm, not white.
// The door is in a wall facing −X (into the room); "outside" is +X from x0.
import { THREE, rng } from '../../set-kit.js'

function canvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}
const tex = (c) => {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function roadTex() {
  const r = rng('road')
  const [c, g] = canvas(512, 512)
  // u (x) runs away from the door; v (y) across the road
  g.fillStyle = '#b89a66'
  g.fillRect(0, 0, 512, 512)
  for (let k = 0; k < 3000; k++) {
    const v = r()
    g.fillStyle = `rgba(${120 + v * 90},${96 + v * 70},${60 + v * 40},0.35)`
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1 + r() * 3)
  }
  // verges: dry grass either side
  for (const [y0, y1] of [[0, 120], [392, 512]]) {
    g.fillStyle = '#8a7a3e'
    g.fillRect(0, y0, 512, y1 - y0)
    for (let k = 0; k < 900; k++) {
      g.fillStyle = `rgba(${70 + r() * 70},${70 + r() * 50},${20 + r() * 20},0.6)`
      g.fillRect(r() * 512, y0 + r() * (y1 - y0), 1, 3 + r() * 6)
    }
  }
  // two wheel ruts (chariot gauge), darker and smoother
  for (const ry of [205, 307]) {
    const grd = g.createLinearGradient(0, ry - 14, 0, ry + 14)
    grd.addColorStop(0, 'rgba(90,66,40,0)')
    grd.addColorStop(0.5, 'rgba(90,66,40,0.75)')
    grd.addColorStop(1, 'rgba(90,66,40,0)')
    g.fillStyle = grd
    g.fillRect(0, ry - 14, 512, 28)
  }
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

function skyTex() {
  const [c, g] = canvas(256, 512)
  const grd = g.createLinearGradient(0, 0, 0, 512)
  grd.addColorStop(0, '#8fa2b8')
  grd.addColorStop(0.45, '#d9c39a')
  grd.addColorStop(0.75, '#f0c47a')
  grd.addColorStop(1, '#e6a860')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 512)
  // long thin cloud bars lit gold from below
  const r = rng('sky2')
  for (let k = 0; k < 7; k++) {
    g.fillStyle = `rgba(255,${200 + r() * 40},${150 + r() * 40},0.35)`
    g.fillRect(r() * 200 - 60, 120 + r() * 220, 120 + r() * 160, 4 + r() * 5)
  }
  return tex(c)
}

/** palace wall with a gate tower (thatched roof) and three banners; transparent above the skyline */
function wallTex() {
  const r = rng('palace')
  const [c, g] = canvas(1024, 256)
  g.clearRect(0, 0, 1024, 256)
  const wallTop = 150
  // wall: rammed earth, warm in the low sun, with pounded courses
  g.fillStyle = '#c0915c'
  g.fillRect(0, wallTop, 1024, 256 - wallTop)
  for (let y = wallTop + 8; y < 256; y += 12) {
    g.fillStyle = 'rgba(110,70,40,0.25)'
    g.fillRect(0, y, 1024, 2)
  }
  g.fillStyle = '#a07040' // thatch coping
  g.fillRect(0, wallTop - 6, 1024, 8)
  // gate tower in the middle
  const gx = 470, gw = 150
  g.fillStyle = '#b08050'
  g.fillRect(gx, 70, gw, 186)
  g.fillStyle = '#4a2e1c' // gate opening
  g.fillRect(gx + 50, 170, 50, 86)
  g.fillStyle = '#6a4a2c' // hipped thatch roof
  g.beginPath(); g.moveTo(gx - 26, 74); g.lineTo(gx + gw / 2, 26); g.lineTo(gx + gw + 26, 74); g.closePath(); g.fill()
  g.fillStyle = '#3a2416'
  g.fillRect(gx + 20, 90, gw - 40, 22) // gallery shadow
  // banners on poles (red, black, red)
  for (const [k, col] of [[0, '#a8261a'], [1, '#2a1a12'], [2, '#a8261a']]) {
    const px = gx - 60 + k * 135
    g.fillStyle = '#3a2a1a'
    g.fillRect(px, 20 + k * 6, 3, 60)
    g.fillStyle = col
    g.beginPath(); g.moveTo(px + 3, 22 + k * 6); g.lineTo(px + 34, 30 + k * 6); g.lineTo(px + 3, 48 + k * 6); g.closePath(); g.fill()
  }
  // roofs of compounds beyond the wall
  for (let k = 0; k < 9; k++) {
    const x = r() * 1024, w = 60 + r() * 90
    if (x > gx - 60 && x < gx + gw + 60) continue
    g.fillStyle = 'rgba(110,84,56,0.9)'
    g.beginPath(); g.moveTo(x, wallTop); g.lineTo(x + w / 2, wallTop - 18 - r() * 12); g.lineTo(x + w, wallTop); g.closePath(); g.fill()
  }
  return tex(c)
}

function treeTex(seed) {
  const r = rng(seed)
  const [c, g] = canvas(256, 512)
  g.clearRect(0, 0, 256, 512)
  g.strokeStyle = '#4a3420'
  g.lineWidth = 12
  g.beginPath(); g.moveTo(128, 512); g.quadraticCurveTo(120, 380, 132, 260); g.stroke()
  g.lineWidth = 5
  for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(128, 300 + k * 20); g.lineTo(60 + r() * 140, 200 + r() * 60); g.stroke() }
  for (let k = 0; k < 70; k++) {
    const x = 50 + r() * 156, y = 60 + r() * 200, rad = 14 + r() * 26
    const v = r()
    g.fillStyle = `rgba(${80 + v * 60},${90 + v * 50},${40 + v * 20},0.85)`
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill()
  }
  // sunlit edge
  for (let k = 0; k < 20; k++) {
    g.fillStyle = 'rgba(220,190,110,0.5)'
    g.beginPath(); g.arc(120 + r() * 90, 70 + r() * 150, 8 + r() * 10, 0, Math.PI * 2); g.fill()
  }
  return tex(c)
}

/** a two-horse chariot and two walking figures, in silhouette against the low sun */
function figuresTex() {
  const [c, g] = canvas(512, 128)
  g.clearRect(0, 0, 512, 128)
  g.fillStyle = 'rgba(50,34,22,0.95)'
  // chariot: wheel, box, pole, two horses
  g.beginPath(); g.arc(120, 96, 26, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = g.fillStyle; g.stroke()
  g.fillRect(100, 60, 46, 22)
  g.fillRect(146, 70, 90, 3)
  for (const hx of [190, 214]) {
    g.fillRect(hx, 56, 46, 18) // body
    g.fillRect(hx + 40, 40, 8, 22) // neck
    g.fillRect(hx + 4, 74, 4, 32); g.fillRect(hx + 38, 74, 4, 32) // legs
  }
  g.fillRect(118, 34, 10, 28) // driver
  g.beginPath(); g.arc(123, 30, 6, 0, Math.PI * 2); g.fill()
  // two walkers
  for (const fx of [380, 410]) {
    g.fillRect(fx, 56, 10, 34)
    g.beginPath(); g.arc(fx + 5, 50, 6, 0, Math.PI * 2); g.fill()
    g.fillRect(fx + 1, 90, 3, 22); g.fillRect(fx + 6, 90, 3, 22)
  }
  return tex(c)
}

export function buildStreet(root, { x0, z }) {
  const unlit = (map, k = 1, transparent = false) => new THREE.MeshBasicMaterial({ map, transparent, alphaTest: transparent ? 0.05 : 0, fog: false, color: new THREE.Color(k, k * 0.97, k * 0.9), depthWrite: !transparent || true })
  const facing = (m) => { m.rotation.y = -Math.PI / 2; return m } // cards face −X (into the room)
  const parts = []
  const add = (geo, mat, x, y, zz) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, zz)
    root.add(m)
    parts.push(m)
    return m
  }
  // sky (far), palace wall (middle distance), figures, trees, the road (a real ground plane)
  facing(add(new THREE.PlaneGeometry(40000, 14000), unlit(skyTex(), 1.0), x0 + 16000, 5000, z))
  facing(add(new THREE.PlaneGeometry(18000, 4500), unlit(wallTex(), 0.95, true), x0 + 9000, 2250, z + 600))
  facing(add(new THREE.PlaneGeometry(2400, 600), unlit(figuresTex(), 0.95, true), x0 + 5600, 300, z - 500))
  facing(add(new THREE.PlaneGeometry(2600, 5200), unlit(treeTex('tree-a'), 0.9, true), x0 + 3200, 2600, z + 2300))
  facing(add(new THREE.PlaneGeometry(2000, 4000), unlit(treeTex('tree-b'), 0.85, true), x0 + 6200, 2000, z - 3200))
  const roadT = roadTex()
  roadT.repeat.set(4, 1)
  const ground = add(new THREE.PlaneGeometry(16000, 6000), unlit(roadT, 0.95), x0 + 8150, 2, z)
  ground.rotation.x = -Math.PI / 2
  // a grassy apron either side of the road out to the wall
  const field = add(new THREE.PlaneGeometry(16000, 30000), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7e6e3a'), fog: false }), x0 + 8150, 1, z)
  field.rotation.x = -Math.PI / 2
  const base = parts.map((m) => m.material.color.clone())
  return {
    /** k: exposure of the outside (door-open makes the inside adapt a little: bright when shut slit) */
    update(k) {
      for (const [i, m] of parts.entries()) m.material.color.copy(base[i]).multiplyScalar(k)
    },
  }
}
