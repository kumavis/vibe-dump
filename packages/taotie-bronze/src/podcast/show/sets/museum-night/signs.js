// museum-night signage: object labels, the exit sign, the audio-guide marker, the wet-floor sign and the
// gallery title. All drawn on canvases at build time (generic font families only, no downloads).
import { THREE, adder } from '../../set-kit.js'

const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF = 'Georgia, "Times New Roman", serif'

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * An object label on an angled stand (lectern style), its lower edge at (x, y, z), tilted back 35°.
 * lines: [[kind, text]] with kind acc | title | body | warn.
 */
export function labelCard(group, { x, y, z, rotY = 0, w = 300, h = 200, stand = 40, lines, mat }) {
  const tex = canvasTex(900, 600, (g, W, H) => {
    g.fillStyle = '#ece8df'
    g.fillRect(0, 0, W, H)
    let yy = 70
    for (const [kind, text] of lines) {
      if (kind === 'acc') {
        g.fillStyle = '#6a655c'
        g.font = `500 30px ${SANS}`
        g.fillText(text, 54, yy)
        yy += 66
      } else if (kind === 'title') {
        g.fillStyle = '#1a1816'
        g.font = `600 44px ${SERIF}`
        g.fillText(text, 54, yy)
        yy += 64
      } else if (kind === 'body') {
        g.fillStyle = '#2e2b27'
        g.font = `400 33px ${SANS}`
        g.fillText(text, 54, yy)
        yy += 48
      } else if (kind === 'warn') {
        g.fillStyle = '#9a1e14'
        g.font = `700 30px ${SANS}`
        g.fillText(text, 54, H - 50)
      }
    }
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const a = adder(grp)
  // the stand: a small steel wedge
  a(new THREE.BoxGeometry(w * 0.5, stand, 30), mat, 0, stand / 2, 0, false)
  const tilt = new THREE.Group()
  tilt.position.set(0, stand, 0)
  tilt.rotation.x = -55 * Math.PI / 180 // lying back toward the visitor
  grp.add(tilt)
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 12, h + 12, 6), mat)
  back.position.set(0, h / 2, -4)
  tilt.add(back)
  const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, color: '#8c8c8c', roughness: 0.85, metalness: 0, envMapIntensity: 0.2 }))
  card.position.set(0, h / 2, 0)
  card.receiveShadow = true
  tilt.add(card)
  return grp
}

/** the green running-man exit sign (emissive); returns { set(k) } */
export function exitSign(group, { x, y, z }) {
  const tex = canvasTex(512, 200, (g, W, H) => {
    g.fillStyle = '#0b8f3e'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#e9fff0'
    // running man
    g.save()
    g.translate(110, 100)
    g.lineWidth = 16
    g.lineCap = 'round'
    g.strokeStyle = '#e9fff0'
    g.beginPath(); g.arc(18, -58, 15, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.moveTo(8, -36); g.lineTo(-8, 14); g.stroke()
    g.beginPath(); g.moveTo(-8, 14); g.lineTo(-38, 34); g.lineTo(-48, 62); g.stroke()
    g.beginPath(); g.moveTo(-8, 14); g.lineTo(20, 36); g.lineTo(26, 68); g.stroke()
    g.beginPath(); g.moveTo(4, -26); g.lineTo(-30, -14); g.lineTo(-44, 6); g.stroke()
    g.beginPath(); g.moveTo(4, -26); g.lineTo(32, -6); g.lineTo(54, -14); g.stroke()
    g.restore()
    // door frame + arrow
    g.strokeStyle = '#e9fff0'; g.lineWidth = 10
    g.strokeRect(190, 34, 70, 132)
    g.font = `700 70px ${SANS}`
    g.fillText('EXIT', 290, 128)
  })
  const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: true })
  const housing = new THREE.Mesh(new THREE.BoxGeometry(560, 230, 60), new THREE.MeshStandardMaterial({ color: '#d8d8d4', roughness: 0.6 }))
  housing.position.set(x, y, z - 30)
  const face = new THREE.Mesh(new THREE.PlaneGeometry(512, 200), mat)
  face.position.set(x, y, z + 1)
  group.add(housing, face)
  return { set: (k) => mat.color.setScalar(k) }
}

/** a little tent card "AUDIO GUIDE 12" with a headphones pictogram, standing on a surface at y */
export function audioGuideSign(group, { x, y, z, rotY = 0 }) {
  const tex = canvasTex(256, 320, (g, W, H) => {
    g.fillStyle = '#1b1c1f'
    g.fillRect(0, 0, W, H)
    g.strokeStyle = '#f2efe8'
    g.fillStyle = '#f2efe8'
    g.lineWidth = 12
    g.beginPath(); g.arc(128, 110, 58, Math.PI, 0); g.stroke()
    g.fillRect(58, 104, 26, 54)
    g.fillRect(172, 104, 26, 54)
    g.font = `700 108px ${SANS}`
    g.textAlign = 'center'
    g.fillText('12', 128, 272)
    g.font = `600 22px ${SANS}`
    g.fillText('AUDIO GUIDE', 128, 196)
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  group.add(grp)
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0, envMapIntensity: 0.2 })
  const card = new THREE.Mesh(new THREE.PlaneGeometry(80, 100), m)
  card.position.set(0, 46, 0)
  card.rotation.x = -0.25
  const back = new THREE.Mesh(new THREE.BoxGeometry(84, 104, 4), new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.6 }))
  back.position.set(0, 46, -12)
  back.rotation.x = 0.25
  grp.add(card, back)
  return grp
}

/** the yellow A-frame "CAUTION — WET FLOOR" sign */
export function wetFloorSign(group, { x, y, z, rotY = 0, scale = 1 }) {
  const tex = canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#e8b912'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#141414'
    g.textAlign = 'center'
    g.font = `800 38px ${SANS}`
    g.fillText('CAUTION', W / 2, 70)
    // a slipping figure in a triangle
    g.lineWidth = 9
    g.strokeStyle = '#141414'
    g.beginPath(); g.moveTo(W / 2, 110); g.lineTo(W - 34, 300); g.lineTo(34, 300); g.closePath(); g.stroke()
    g.lineCap = 'round'
    g.beginPath(); g.arc(W / 2 + 22, 170, 12, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.moveTo(W / 2 + 14, 186); g.lineTo(W / 2 - 4, 240); g.lineTo(W / 2 - 40, 262); g.stroke()
    g.beginPath(); g.moveTo(W / 2 - 4, 240); g.lineTo(W / 2 + 34, 270); g.stroke()
    g.beginPath(); g.moveTo(W / 2 + 10, 200); g.lineTo(W / 2 - 30, 196); g.stroke()
    g.beginPath(); g.moveTo(W / 2 + 10, 200); g.lineTo(W / 2 + 46, 214); g.stroke()
    g.font = `800 46px ${SANS}`
    g.fillText('WET', W / 2, 370)
    g.fillText('FLOOR', W / 2, 424)
  })
  const grp = new THREE.Group()
  grp.position.set(x, y, z)
  grp.rotation.y = rotY
  grp.scale.setScalar(scale)
  group.add(grp)
  const m = new THREE.MeshStandardMaterial({ map: tex, color: '#9a9a9a', roughness: 0.55, metalness: 0, envMapIntensity: 0.3, side: THREE.DoubleSide })
  const h = 640, w = 300, a = 0.2
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)
    p.position.set(0, (h / 2) * Math.cos(a), s * (h / 2) * Math.sin(a))
    p.rotation.x = -s * a
    if (s < 0) p.rotation.y = Math.PI
    p.castShadow = true
    grp.add(p)
  }
  return grp
}

/** the gallery title lettered on the wall */
export function wallTitle(group, { x, y, z, w = 2400 }) {
  const tex = canvasTex(1600, 260, (g, W, H) => {
    g.clearRect(0, 0, W, H)
    g.fillStyle = 'rgba(210,200,185,1)'
    g.textAlign = 'center'
    g.font = `400 92px ${SERIF}`
    g.fillText('BRONZES  OF  THE  LATE  SHANG', W / 2, 110)
    g.font = `400 46px ${SANS}`
    g.fillText('Anyang, c. 1250 – 1046 BCE   ·   Gallery 12', W / 2, 200)
  })
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.1, depthWrite: false })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 260) / 1600), m)
  mesh.position.set(x, y, z)
  group.add(mesh)
  return mesh
}
