// The MVP: a little fangding fresh from the mould — bright golden unpatinated bronze, rough cast skin,
// casting fins along the corner seams, a sprue stub, a cast-in mask with two eye bosses, three legs
// (the fourth snapped off: it lies beside it on the bench) — and a crack.
//   crack 0…1: a real split. The right half hinges away at its foot (a V-gap opens at the rim, the dark
//   inside shows) and a jagged dark fissure runs down the front from the rim, its length = crack.
//   drip 0…1: a bead of wine wells out of the fissure (0…0.35), then runs down the face, leaving a
//   wet trail, and hangs at the foot (1).
// Group origin = the bench top under the vessel's centre; local +Z is its front.
import { THREE, rng } from '../../set-kit.js'

const W = 230, H = 135, D = 160, LEG = 82 // body width, height, depth; leg length (mm)

function canvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

/** cast skin: fine granular noise (bump) */
function skinBump(seed) {
  const r = rng(seed)
  const [c, g] = canvas(128)
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 128, 128)
  for (let k = 0; k < 2600; k++) {
    const v = 90 + r() * 80
    g.fillStyle = `rgb(${v},${v},${v})`
    g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  return t
}

/** the cast-in front décor (bump, raised = light): border band, brows, nose ridge, mouth bar, scrolls */
function decorBump() {
  const [c, g] = canvas(256, 160)
  g.fillStyle = '#606060'
  g.fillRect(0, 0, 256, 160)
  g.strokeStyle = '#d0d0d0'
  g.lineCap = g.lineJoin = 'round'
  g.lineWidth = 7
  g.strokeRect(10, 10, 236, 140) // raised border band
  g.lineWidth = 9
  for (const s of [-1, 1]) {
    g.beginPath() // brow
    g.moveTo(128 + s * 18, 40)
    g.quadraticCurveTo(128 + s * 60, 22, 128 + s * 100, 46)
    g.stroke()
    g.beginPath() // C-scroll horn
    g.arc(128 + s * 92, 98, 16, 0, Math.PI * 1.5, s > 0)
    g.stroke()
  }
  g.lineWidth = 12
  g.beginPath() // nose ridge
  g.moveTo(128, 30); g.lineTo(128, 96)
  g.stroke()
  g.lineWidth = 9
  g.beginPath() // mouth bar with turned-up corners
  g.moveTo(70, 112); g.lineTo(186, 112)
  g.moveTo(70, 112); g.lineTo(62, 100)
  g.moveTo(186, 112); g.lineTo(194, 100)
  g.stroke()
  return c
}

export function buildMVP({ seed = 'mvp' } = {}) {
  const r = rng(seed)
  const group = new THREE.Group()
  const skin = skinBump(seed + '-skin')
  const bronze = new THREE.MeshStandardMaterial({ color: '#d9a85a', metalness: 1, roughness: 0.42, envMapIntensity: 1.25, bumpMap: skin, bumpScale: 1.2 })
  const decorCanvas = decorBump()
  const decorFor = (half) => {
    const t = new THREE.CanvasTexture(decorCanvas)
    t.repeat.set(0.5, 1)
    t.offset.set(half < 0 ? 0 : 0.5, 0)
    return new THREE.MeshStandardMaterial({ color: '#d9a85a', metalness: 1, roughness: 0.38, envMapIntensity: 1.25, bumpMap: t, bumpScale: 2.2 })
  }
  const dark = new THREE.MeshBasicMaterial({ color: '#050302' })
  const mk = (geo, m, x, y, z, parent = group) => {
    const o = new THREE.Mesh(geo, m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    parent.add(o)
    return o
  }
  const by = LEG + H / 2 // body centre height

  // the two halves of the body; the right one hinges at its inner foot so the split can open
  const halves = []
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(0, LEG, 0) // inner bottom edge of the seam
    group.add(pivot)
    const mats = [bronze, bronze, bronze, bronze, decorFor(s), bronze]
    const body = mk(new THREE.BoxGeometry(W / 2 - 1, H, D), mats, s * (W / 4), H / 2, 0, pivot)
    // the rim: a thick lip round the mouth (this half's share)
    for (const [w, d, x, z] of [[W / 2, 14, s * W / 4, D / 2 - 7], [W / 2, 14, s * W / 4, -D / 2 + 7], [14, D, s * (W / 2 - 7), 0]]) mk(new THREE.BoxGeometry(w, 12, d), bronze, x, H + 4, z, pivot)
    // dark inside (seen through the mouth and the opening split)
    const inside = mk(new THREE.BoxGeometry(W / 2 - 16, 4, D - 28), dark, s * (W / 4 - 4), H - 2, 0, pivot)
    inside.castShadow = false
    const wallIn = mk(new THREE.BoxGeometry(2, H - 10, D - 28), dark, s * 2, H / 2, 0, pivot)
    wallIn.castShadow = false
    // casting fins along the two outer corner seams of this half (thin, slightly ragged)
    for (const sz of [-1, 1]) {
      const fin = mk(new THREE.BoxGeometry(1.6, H - 6, 7), bronze, s * (W / 2 + 2), H / 2, sz * (D / 2 + 2), pivot)
      fin.rotation.y = s * sz * Math.PI / 4
      fin.scale.y = 0.92 + r() * 0.08
    }
    // eye boss
    const eye = mk(new THREE.SphereGeometry(15, 14, 10), bronze, s * 40, H * 0.58, D / 2 + 2, pivot)
    eye.scale.z = 0.55
    // upright loop handle on this end of the rim
    const hx = s * (W / 2 - 22)
    for (const sz of [-1, 1]) mk(new THREE.BoxGeometry(14, 52, 12), bronze, hx, H + 34, sz * 30, pivot)
    mk(new THREE.BoxGeometry(14, 12, 72), bronze, hx, H + 60, 0, pivot)
    halves.push({ pivot, body })
  }
  // legs: three whole, one snapped to a stump; each with a seam fin and a slight foot flare
  for (const [lx, lz, whole] of [[-80, -55, 1], [80, -55, 1], [-80, 55, 1], [80, 55, 0]]) {
    const len = whole ? LEG : 26
    const leg = mk(new THREE.CylinderGeometry(15, whole ? 17 : 15, len, 10), bronze, lx, LEG - len / 2, lz)
    if (whole) mk(new THREE.CylinderGeometry(19, 21, 8, 10), bronze, lx, 4, lz)
    else {
      const stump = mk(new THREE.ConeGeometry(15, 12, 7, 1), bronze, lx, LEG - len - 4, lz) // jagged break
      stump.rotation.x = Math.PI
    }
    const fin = mk(new THREE.BoxGeometry(1.4, len - 4, 5), bronze, lx + (lx > 0 ? 15 : -15), LEG - len / 2, lz)
    fin.castShadow = false
    void leg
  }
  // sprue stub: the cut-off pouring channel, on the underside between the legs, and a riser stub on the rim
  mk(new THREE.CylinderGeometry(11, 14, 30, 8), bronze, -20, LEG - 14, 10).rotation.z = 0.15
  mk(new THREE.CylinderGeometry(7, 9, 16, 7), bronze, -W / 2 + 30, LEG + H + 14, -D / 2 + 7)

  // ---- the fissure: a jagged strip down the front, drawn rim-first so crack 0…1 = its length
  const N = 24
  const path = []
  let x = 4
  for (let k = 0; k <= N; k++) {
    const u = k / N
    x += (r() - 0.5) * 8 + (k % 4 === 0 ? (r() - 0.5) * 8 : 0)
    x = Math.max(-26, Math.min(26, x))
    path.push(new THREE.Vector3(x, LEG + H + 10 - u * (H * 0.92), D / 2 + 1.2))
  }
  // three strips per segment: the black void, a bright bent-out lip on its left edge (catching the
  // key) and a brown shaded wall on its right edge — reads as a split with depth, not a drawn line
  const strips = { void: [], lit: [], shade: [] }
  const quad = (arr, ax0, ax1, bx0, bx1, a, b) => arr.push(ax0, a.y, a.z, bx0, b.y, b.z, bx1, b.y, b.z, ax0, a.y, a.z, bx1, b.y, b.z, ax1, a.y, a.z)
  for (let k = 0; k < N; k++) {
    const a = path[k], b = path[k + 1]
    const wa = 3.6 * (1 - k / N) + 0.7, wb = 3.6 * (1 - (k + 1) / N) + 0.7
    quad(strips.void, a.x - wa, a.x + wa, b.x - wb, b.x + wb, a, b)
    quad(strips.lit, a.x - wa - 2.2, a.x - wa, b.x - wb - 1.6, b.x - wb, a, b)
    quad(strips.shade, a.x + wa, a.x + wa + 3.2, b.x + wb, b.x + wb + 2.4, a, b)
  }
  const stripMesh = (arr, material) => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
    geo.computeVertexNormals()
    const o = new THREE.Mesh(geo, material)
    group.add(o)
    return o
  }
  const po = { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }
  const fissure = stripMesh(strips.void, new THREE.MeshBasicMaterial({ color: '#060302', ...po }))
  const lip = stripMesh(strips.lit, new THREE.MeshBasicMaterial({ color: '#ffd890', ...po }))
  const shade = stripMesh(strips.shade, new THREE.MeshBasicMaterial({ color: '#4a2c10', ...po }))
  const crackMeshes = [fissure, lip, shade]

  // ---- wine: a bead that wells out of the fissure and runs down, with a wet trail
  const wine = new THREE.MeshStandardMaterial({ color: '#3c0610', roughness: 0.06, metalness: 0, envMapIntensity: 1.8 })
  const bead = mk(new THREE.SphereGeometry(1, 14, 10), wine, 0, 0, 0)
  bead.castShadow = false
  const trail = mk(new THREE.CylinderGeometry(1, 1, 1, 8), wine, 0, 0, 0)
  trail.castShadow = false
  const well = path[Math.round(N * 0.4)] // where it wells out
  const foot = new THREE.Vector3(well.x + 3, LEG + 6, D / 2 + 3)

  const api = {
    group,
    bronze,
    shotTarget: new THREE.Vector3(0, LEG + H * 0.55, 0),
    update(crack = 0, drip = 0) {
      crack = Math.min(1, Math.max(0, crack))
      drip = Math.min(1, Math.max(0, drip))
      for (const o of crackMeshes) {
        o.geometry.setDrawRange(0, 6 * Math.round(N * crack))
        o.visible = crack > 0.01
      }
      halves[1].pivot.rotation.z = -0.045 * crack // the right half leans out: a V-gap at the rim
      halves[0].pivot.rotation.z = 0.012 * crack
      // the drip only exists once the crack has reached the welling point
      const can = crack >= 0.4 ? drip : 0
      bead.visible = trail.visible = can > 0.01
      if (!bead.visible) return
      const grow = Math.min(1, can / 0.35), run = Math.max(0, (can - 0.35) / 0.65)
      const rad = 3 + 4.5 * grow + 1.5 * run
      bead.scale.set(rad, rad * (1 + 0.5 * run), rad * 0.6)
      const py = well.y - (well.y - foot.y) * run
      bead.position.set(well.x + (foot.x - well.x) * run, py - rad * 0.3 * run, well.z + 2 + (foot.z - well.z) * run)
      const len = Math.max(0.01, well.y - py)
      trail.visible = run > 0.02
      trail.scale.set(2.2, len, 1.2)
      trail.position.set(bead.position.x * 0.5 + well.x * 0.5, well.y - len / 2, well.z + 1.6)
    },
  }
  api.update(0, 0)
  return api
}
