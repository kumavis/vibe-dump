// museum-after-hours props: the two label plaques (text is a set option), the "do not touch" sticker on
// the glass, the gift-shop poster with a cartoon DING, a tote bag with the same cartoon, and a visitor's
// forgotten audio-guide handset. Canvas textures at build time, generic font families only.
import { THREE, adder } from '../../set-kit.js'

const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF = 'Georgia, "Times New Roman", serif'

function canvasTex(w, h, draw, { transparent = false } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  if (transparent) g.clearRect(0, 0, w, h)
  draw(g, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** wrap `text` to fit `maxW` at the current font; returns lines */
function wrap(g, text, maxW) {
  const out = []
  for (const para of String(text).split('\n')) {
    let line = ''
    for (const w of para.split(' ')) {
      const t = line ? line + ' ' + w : w
      if (g.measureText(t).width > maxW && line) { out.push(line); line = w } else line = t
    }
    out.push(line)
  }
  return out
}

/**
 * A label plaque on a low angled stand, lower edge at (x, y, z), turned rotY, facing the visitor.
 * text: first line is the title (big serif), the rest smaller sans; `acc` a small accession line above.
 */
export function plaque(group, { x, y, z, rotY = 0, w = 340, h = 150, text, acc = '', mat }) {
  const tex = canvasTex(1020, 450, (g, W, H) => {
    g.fillStyle = '#e9e5db'
    g.fillRect(0, 0, W, H)
    const [title, ...rest] = String(text).split('\n')
    let yy = 58
    if (acc) {
      g.fillStyle = '#77716a'
      g.font = `500 30px ${SANS}`
      g.fillText(acc, 50, yy)
      yy += 30
    }
    g.fillStyle = '#16140f'
    g.font = `600 66px ${SERIF}`
    for (const l of wrap(g, title, W - 100)) { yy += 70; g.fillText(l, 50, yy) }
    g.fillStyle = '#34302a'
    g.font = `400 44px ${SANS}`
    yy += 14
    for (const l of wrap(g, rest.join('\n'), W - 100)) { yy += 54; if (yy < H - 16) g.fillText(l, 50, yy) }
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const a = adder(grp)
  a(new THREE.BoxGeometry(w * 0.6, 30, 40), mat, 0, 15, 0, false)
  const tilt = new THREE.Group()
  tilt.position.set(0, 30, 0)
  tilt.rotation.x = -50 * Math.PI / 180
  grp.add(tilt)
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 10, h + 10, 6), mat)
  back.position.set(0, h / 2, -4)
  tilt.add(back)
  const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, color: '#9a9a9a', roughness: 0.8, metalness: 0, envMapIntensity: 0.2 }))
  card.position.set(0, h / 2, 0)
  card.receiveShadow = true
  tilt.add(card)
  return grp
}

/** white vinyl lettering on the glass */
export function glassSticker(group, { x, y, z, w = 420, lines = ['PLEASE', 'DO NOT TOUCH', 'THE GLASS'] }) {
  const tex = canvasTex(512, 200, (g, W, H) => {
    g.fillStyle = 'rgba(240,240,236,0.9)'
    g.textAlign = 'center'
    g.font = `600 40px ${SANS}`
    lines.forEach((l, k) => g.fillText(l, W / 2, 56 + k * 52))
    // a little hand-in-a-circle pictogram
    g.strokeStyle = 'rgba(240,240,236,0.9)'; g.lineWidth = 6
    g.beginPath(); g.arc(46, 100, 32, 0, Math.PI * 2); g.stroke()
    g.beginPath(); g.moveTo(24, 78); g.lineTo(68, 122); g.stroke()
  }, { transparent: true })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 200) / 512), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.7, metalness: 0, envMapIntensity: 0.1 }))
  m.position.set(x, y, z)
  m.renderOrder = 3
  group.add(m)
  return m
}

/** the cartoon DING, as the gift shop draws him: a grinning box on four legs with big googly eyes */
function drawCartoonDing(g, cx, cy, s, body = '#6fa58f') {
  g.save()
  g.translate(cx, cy)
  g.scale(s, s)
  g.lineJoin = 'round'
  g.lineWidth = 6
  g.strokeStyle = '#1b2a26'
  // handles
  g.fillStyle = body
  for (const hx of [-70, 46]) { g.beginPath(); g.roundRect(hx, -128, 24, 52, 6); g.fill(); g.stroke() }
  // legs
  for (const lx of [-78, -40, 22, 58]) { g.beginPath(); g.roundRect(lx, 40, 22, 62, 8); g.fill(); g.stroke() }
  // body
  g.beginPath(); g.roundRect(-104, -84, 208, 132, 18); g.fill(); g.stroke()
  // eyes
  for (const ex of [-40, 40]) {
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex, -28, 26, 0, Math.PI * 2); g.fill(); g.stroke()
    g.fillStyle = '#111'; g.beginPath(); g.arc(ex + 7, -24, 11, 0, Math.PI * 2); g.fill()
  }
  // grin with teeth
  g.fillStyle = '#3a1410'
  g.beginPath(); g.moveTo(-56, 6); g.quadraticCurveTo(0, 46, 56, 6); g.closePath(); g.fill(); g.stroke()
  g.fillStyle = '#fff'
  for (const tx of [-30, -6, 18]) { g.beginPath(); g.moveTo(tx, 12); g.lineTo(tx + 10, 12); g.lineTo(tx + 5, 22); g.fill() }
  // blush
  g.fillStyle = 'rgba(255,120,120,0.45)'
  for (const bx of [-78, 78]) { g.beginPath(); g.ellipse(bx, 0, 14, 8, 0, 0, Math.PI * 2); g.fill() }
  g.restore()
}

/** the gift-shop poster: DING, the pencil sharpener. Muted print (it's night; the totem lamp is low) */
export function giftPoster(group, { x, y, z, w = 900, rotY = 0 }) {
  const tex = canvasTex(600, 840, (g, W, H) => {
    g.fillStyle = '#b8a76a'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#9a5a4c'
    g.beginPath(); g.arc(W / 2, 370, 220, 0, Math.PI * 2); g.fill()
    // the pencil, going in at his mouth, with shavings curling out of the side
    g.save()
    g.translate(W / 2 - 10, 384)
    g.rotate(-0.32)
    g.fillStyle = '#d8b04a'; g.fillRect(-280, -16, 230, 32)          // yellow body
    g.fillStyle = '#e8cf9a'; g.beginPath(); g.moveTo(-50, -16); g.lineTo(-10, 0); g.lineTo(-50, 16); g.fill() // bare wood
    g.fillStyle = '#c98b8b'; g.fillRect(-300, -16, 22, 32)            // eraser
    g.fillStyle = '#9a9a9a'; g.fillRect(-282, -16, 10, 32)
    g.restore()
    drawCartoonDing(g, W / 2 + 40, 372, 1.25, '#6f8f80')
    g.strokeStyle = '#d9c08a'; g.lineWidth = 7
    for (const [sx, sy, r] of [[W / 2 + 190, 420, 22], [W / 2 + 215, 455, 16], [W / 2 + 180, 480, 12]]) { g.beginPath(); g.arc(sx, sy, r, 0.3, 4.6); g.stroke() }
    g.fillStyle = '#1b2a26'
    g.textAlign = 'center'
    g.font = `900 66px ${SANS}`
    g.fillText('DING', W / 2, 92)
    g.font = `800 40px ${SANS}`
    g.fillText('THE PENCIL SHARPENER', W / 2, 140)
    g.font = `700 32px ${SANS}`
    g.fillText('3,000 years of sharp opinions', W / 2, 650)
    g.font = `600 28px ${SANS}`
    g.fillText('Die-cast. Fits most pencils. Mostly.', W / 2, 706)
    g.fillStyle = '#7a3e34'
    g.fillRect(0, 756, W, 84)
    g.fillStyle = '#e8e2d4'
    g.font = `800 38px ${SANS}`
    g.fillText('NOW IN THE GIFT SHOP  →', W / 2, 812)
  })
  const h = (w * 840) / 600
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 40, h + 40, 24), new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.5, metalness: 0.3 }))
  frame.position.z = -12
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, color: '#6a6a6a', roughness: 0.55, metalness: 0, envMapIntensity: 0.15 }))
  face.position.z = 1
  grp.add(frame, face)
  return { group: grp, face, h }
}

/** a canvas tote bag slumped on a bench, the same cartoon on it */
export function toteBag(group, { x, y, z, rotY = 0 }) {
  const tex = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#e6dfcf'
    g.fillRect(0, 0, W, H)
    drawCartoonDing(g, W / 2, 120, 0.72, '#7aa996')
    g.fillStyle = '#1b2a26'
    g.textAlign = 'center'
    g.font = `800 24px ${SANS}`
    g.fillText('I MET DING', W / 2, 228)
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const cloth = new THREE.MeshStandardMaterial({ color: '#7d786d', roughness: 1, metalness: 0, envMapIntensity: 0.1 })
  const bag = new THREE.Mesh(new THREE.BoxGeometry(380, 380, 90), [cloth, cloth, cloth, cloth, new THREE.MeshStandardMaterial({ map: tex, color: '#7a7a7a', roughness: 1, envMapIntensity: 0.1 }), cloth])
  bag.position.y = 190
  bag.rotation.x = -0.18
  bag.castShadow = true
  const strap = new THREE.Mesh(new THREE.TorusGeometry(95, 9, 6, 24, Math.PI), cloth)
  strap.position.set(0, 380, 12)
  grp.add(bag, strap)
  return grp
}

/** a visitor's forgotten audio-guide handset, lying on a ledge, its little screen still on */
export function audioHandset(group, { x, y, z, rotY = 0 }) {
  const tex = canvasTex(64, 256, (g, W, H) => {
    g.fillStyle = '#16171a'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#5f8fd6'
    g.fillRect(8, 10, 48, 50)
    g.fillStyle = '#0d1a30'
    g.font = `700 26px ${SANS}`
    g.textAlign = 'center'
    g.fillText('12', 32, 46)
    g.fillStyle = '#4a4c52'
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(9 + c * 17, 82 + r * 34, 13, 24)
    g.fillStyle = '#7a7c82'
    g.fillRect(14, 228, 36, 8)
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const black = new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.4, metalness: 0.2 })
  const body = new THREE.Mesh(new THREE.BoxGeometry(48, 22, 190), [black, black, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 }), black, black, black])
  body.position.y = 11
  body.castShadow = true
  // the lanyard trailing off the ledge
  const pts = [[0, 14, -95], [10, 10, -160], [-30, 6, -220], [-70, 4, -200], [-60, -40, -170], [-50, -140, -150]].map(([a, b, c]) => new THREE.Vector3(a, b, c))
  const lanyard = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 4, 5), new THREE.MeshStandardMaterial({ color: '#2a5ea8', roughness: 0.8 }))
  grp.add(body, lanyard)
  const screenMat = body.material[2]
  return { group: grp, screenMat }
}

/** the souvenir: a tiny bronze-green DING (≈ 60 mm) with a pencil stuck in his mouth, on its side of the ledge */
export function dingSharpener(group, { x, y, z, rotY = 0 }) {
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const metal = new THREE.MeshStandardMaterial({ color: '#5f7d6e', roughness: 0.45, metalness: 0.7, envMapIntensity: 0.8 })
  const a = adder(grp)
  a(new THREE.BoxGeometry(64, 40, 46), metal, 0, 34, 0)
  for (const sx of [-22, 22]) for (const sz of [-15, 15]) a(new THREE.CylinderGeometry(5, 5, 16, 8), metal, sx, 8, sz)
  for (const sx of [-20, 20]) a(new THREE.BoxGeometry(8, 16, 6), metal, sx, 60, 0)
  const white = new THREE.MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.4 })
  for (const sx of [-12, 12]) a(new THREE.SphereGeometry(6, 10, 8), white, sx, 42, 23, false)
  // the pencil, in his mouth
  const pencil = new THREE.Group()
  pencil.position.set(0, 28, 24)
  pencil.rotation.set(-0.25, 0.5, 0)
  grp.add(pencil)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 120, 6), new THREE.MeshStandardMaterial({ color: '#d8b04a', roughness: 0.6 }))
  body.rotation.x = Math.PI / 2
  body.position.z = 66
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 10, 8), new THREE.MeshStandardMaterial({ color: '#c98b8b', roughness: 0.8 }))
  eraser.rotation.x = Math.PI / 2
  eraser.position.z = 130
  body.castShadow = eraser.castShadow = true
  pencil.add(body, eraser)
  // shavings
  const shav = new THREE.MeshStandardMaterial({ color: '#cfae78', roughness: 0.9, side: THREE.DoubleSide })
  for (const [sx, sz, r] of [[40, 30, 9], [48, 12, 7], [30, 44, 6]]) {
    const m = a(new THREE.TorusGeometry(r, 1.6, 4, 12, 4.4), shav, sx, 3, sz, false)
    m.rotation.x = -Math.PI / 2
  }
  return grp
}
