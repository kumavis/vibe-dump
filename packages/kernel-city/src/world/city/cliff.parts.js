// Parts for the boundary (cliff.js): the brass birdcage lift car, its number
// plates (a small atlas of its own, so the cages stay one instanced mesh each
// and off the paper-era label atlas), elliptical tube pieces, arch rings, and
// the split-flap syscall table painter.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { C, P, surfMat, enamel, FONTS, M, box as tbox, cyl } from './kit.js'
import { CAGE } from './layout.js'

// ---------------------------------------------------------------- the pneumatic tube's section
// An ellipse round the cage (semi-axes TA across, TB out from the wall), its
// back cut open against the wall face: the slot the cage's north gate opens
// through at the top, and where the wall brackets hold the tube.
export const TA = 1.8
export const TB = 2.1
export const TG = 0.74 // half-angle of the open back (radians from -z)
export const TEDGE = { x: TA * Math.sin(TG), z: -TB * Math.cos(TG) } // slot edge, relative to the axis

// the open ellipse as a list of points at height y (from one slot edge round the front to the other)
export function ellPts(a, b, y, n = 20, g = TG) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const th = Math.PI + g + ((2 * Math.PI - 2 * g) * i) / n
    pts.push(new THREE.Vector3(a * Math.sin(th), y, b * Math.cos(th)))
  }
  return pts
}
// a round-section band along the open ellipse (brass collars, the red Ring 0 collar)
export function ellBand(a, b, y, r, n = 13, rs = 3) {
  const c = new THREE.CatmullRomCurve3(ellPts(a, b, y, 12), false, 'centripetal')
  return new THREE.TubeGeometry(c, n, r, rs, false)
}
// a round-section band along an elliptic arc from th0 to th1 (th: 0 = straight out from the wall)
export function ellArc(a, b, y, r, th0, th1, n = 12, rs = 4) {
  const closed = Math.abs(th1 - th0) >= Math.PI * 2 - 1e-6
  const pts = []
  for (let i = 0; i < (closed ? 16 : 13); i++) {
    const th = th0 + ((th1 - th0) * i) / (closed ? 16 : 12)
    pts.push(new THREE.Vector3(a * Math.sin(th), y, b * Math.cos(th)))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), n, r, rs, closed)
}
// the glass: an open elliptic shell, height h, base at y0
export function ellShell(a, b, y0, h, seg = 28, flare = 1) {
  const g = new THREE.CylinderGeometry(flare, 1, h, seg, 1, true, Math.PI + TG, 2 * Math.PI - 2 * TG)
  g.scale(a, 1, b)
  g.translate(0, y0 + h / 2, 0)
  return g
}

// ---------------------------------------------------------------- masonry
// a half ring (arch voussoirs) in the xy plane, extruded depth toward +z
export function archRing(r0, r1, depth, seg = 18) {
  const s = new THREE.Shape()
  s.moveTo(r1, 0)
  s.absarc(0, 0, r1, 0, Math.PI, false)
  s.lineTo(-r0, 0)
  s.absarc(0, 0, r0, Math.PI, 0, true)
  s.lineTo(r1, 0)
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg })
}
// an arch-headed panel: a rectangle h0 tall under a half disc of radius r
export function archPanel(r, h0, depth, seg = 18) {
  const s = new THREE.Shape()
  s.moveTo(-r, -h0)
  s.lineTo(r, -h0)
  s.lineTo(r, 0)
  s.absarc(0, 0, r, 0, Math.PI, false)
  s.lineTo(-r, -h0)
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg })
}

// ---------------------------------------------------------------- the lift car
// A brass birdcage on the old cage's footprint (w x d, h to the cornice): oak
// floor, corner columns, open bars east and west (riders are shot through the
// east bars), the south door's solid lower panel for the number plate, the
// north gate folded back to the corners (riders step out that way onto the
// lane), a brass dome with a finial. Floor top at y = 0.1 (riders stand at +0.1).
//
// The car, its two number plates, its oak floor and its lantern are ONE
// instanced mesh (one draw call): every part carries a uv into its instance's
// atlas rect, a vertex colour, and aMet (1 brass, 0 enamel/oak/glass). The
// brass parts point their uv at the rect's pure-white margin, so they read as
// their vertex colour; cageMaterial() turns aMet into metalness.
const U_WHITE = [1.05, 0.8] // the white margin right of the plate (brass, oak)
const U_LAMP = [1.05, 0.4] // ... and the lantern's texel (the same white, lit)
function part(g, m, color, met, uv = U_WHITE) {
  const x = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m || new THREE.Matrix4())
  for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k)
  if (!x.attributes.normal) x.computeVertexNormals()
  const n = x.attributes.position.count
  if (uv) {
    const a = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) a.set(uv, i * 2)
    x.setAttribute('uv', new THREE.BufferAttribute(a, 2))
  }
  const c = new THREE.Color(color)
  const ca = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) ca.set([c.r, c.g, c.b], i * 3)
  x.setAttribute('color', new THREE.BufferAttribute(ca, 3))
  x.setAttribute('aMet', new THREE.BufferAttribute(new Float32Array(n).fill(met), 1))
  x.morphAttributes = {}
  x.clearGroups()
  return x
}
export function cageGeometry() {
  const parts = []
  const add = (g, m, c) => parts.push(part(g, m, c, 1))
  const { w, h, d } = CAGE
  const hx = w / 2
  const hz = d / 2
  const brass = C.brass
  const dark = '#7a5a2c' // aged brass in the recesses
  const green = C.ironGreen
  // floor trim (the floor itself is oak: see cagePlateGeometry)
  for (const s of [-1, 1]) {
    add(tbox(w + 0.04, 0.12, 0.06), M(0, 0.06, s * hz), brass)
    add(tbox(0.06, 0.12, d + 0.04), M(s * hx, 0.06, 0), brass)
  }
  // the underside: a shallow brass bowl and a drop finial
  add(new THREE.SphereGeometry(1, 10, 3, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0, 0.0, 0, 0, 0, 0, hx * 0.9, 0.42, hz * 0.9), dark)
  add(new THREE.ConeGeometry(0.09, 0.32, 6, 1, true).rotateX(Math.PI), M(0, -0.5, 0), brass)
  // corner columns with collars
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      add(cyl(0.055, 0.055, h - 0.1, 6, 0, true), M(sx * (hx - 0.05), 0.1 + (h - 0.1) / 2, sz * (hz - 0.05)), brass)
      add(cyl(0.09, 0.09, 0.1, 6, 0, true), M(sx * (hx - 0.05), 0.17, sz * (hz - 0.05)), brass)
      add(new THREE.ConeGeometry(0.08, 0.14, 4), M(sx * (hx - 0.05), h + 0.1, sz * (hz - 0.05)), brass)
    }
  // east and west: open bars, a handrail at 1.05
  for (const sx of [-1, 1]) {
    for (let k = -3; k <= 3; k++) add(cyl(0.017, 0.017, h - 0.27, 4, 0, true), M(sx * (hx - 0.04), 0.12 + (h - 0.27) / 2, k * 0.31), brass)
    add(tbox(0.05, 0.05, d - 0.1), M(sx * (hx - 0.04), 1.05, 0), brass)
    add(tbox(0.04, 0.08, d - 0.1), M(sx * (hx - 0.04), 0.16, 0), dark)
  }
  // south door: green iron lower panel framed in brass (the number plate goes on it), bars above
  parts.push(part(tbox(w - 0.16, 1.72, 0.05), M(0, 0.12 + 0.86, hz - 0.03), green, 0.35))
  add(tbox(w - 0.1, 0.08, 0.09), M(0, 1.86, hz - 0.03), brass)
  for (const s of [-1, 1]) add(tbox(0.07, 1.72, 0.08), M(s * (hx - 0.12), 0.98, hz - 0.03), brass)
  for (let k = -3; k <= 3; k++) add(cyl(0.017, 0.017, h - 0.15 - 1.9, 4, 0, true), M(k * 0.34, 1.9 + (h - 0.15 - 1.9) / 2, hz - 0.04), brass)
  // north: the folding lattice gate drawn back to the corners
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 4; k++) add(tbox(0.03, h - 0.95, 0.03), M(sx * (hx - 0.14 - k * 0.07), 0.12 + (h - 0.95) / 2, -hz + 0.05), brass)
  }
  // the frieze: two plain brass bands all round, the cornice ring over them
  const fy = h - 0.68
  for (const [len, px, pz, ry] of [[w, 0, hz, 0], [w, 0, -hz, 0], [d, hx, 0, Math.PI / 2], [d, -hx, 0, Math.PI / 2]]) {
    add(tbox(len, 0.06, 0.05), M(px, fy, pz, ry), brass)
    add(tbox(len, 0.05, 0.05), M(px, h - 0.18, pz, ry), brass)
  }
  add(tbox(w + 0.14, 0.12, d + 0.14), M(0, h, 0), brass)
  add(tbox(w + 0.02, 0.05, d + 0.02), M(0, h - 0.08, 0), dark)
  // the dome, ribs, a lantern finial and the eye
  add(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0, h + 0.05, 0, 0, 0, 0, hx * 0.98, 0.62, hz * 0.98), brass)
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4
    const pts = []
    for (let i = 0; i <= 6; i++) {
      const th = (i / 6) * (Math.PI / 2)
      pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(th) * hx * 1.0, h + 0.05 + Math.sin(th) * 0.64, Math.sin(a) * Math.cos(th) * hz * 1.0))
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5, 0.03, 3), null, dark)
  }
  add(cyl(0.12, 0.16, 0.1, 10), M(0, h + 0.68, 0), dark)
  add(new THREE.SphereGeometry(0.075, 8, 5), M(0, h + 0.76, 0), brass)
  add(new THREE.TorusGeometry(0.06, 0.018, 4, 10), M(0, h + 0.85, 0), brass)
  // the lantern's brass gallery under the dome
  add(cyl(0.16, 0.12, 0.08, 8), M(0, h - 0.12, 0), brass)
  return mergeGeometries(parts)
}

// the cage's non-metal parts: its two plates (one atlas rect each instance: on
// the south door panel and over the north gate, facing the lane), the oak
// floor, and the car's lantern (its uv in the rect's white margin, which
// cageMaterial() turns into gaslight).
export function cagePlateGeometry() {
  const { w, d } = CAGE
  const a = new THREE.PlaneGeometry(1.5, 1.05).translate(0, 1.07, CAGE.d / 2 + 0.005)
  const b = new THREE.PlaneGeometry(0.86, 0.6).rotateY(Math.PI).translate(0, CAGE.h - 0.46, -CAGE.d / 2 - 0.03)
  return mergeGeometries([
    part(a, null, '#ffffff', 0, null),
    part(b, null, '#ffffff', 0, null),
    part(tbox(w - 0.04, 0.1, d - 0.04), M(0, 0.05, 0), '#4a3020', 0),
    part(new THREE.SphereGeometry(0.13, 8, 5), M(0, CAGE.h - 0.3, 0), '#ffffff', 0, U_LAMP),
  ])
}

// A small atlas of its own for the cages' number plates: 5 x 8 slots of
// 360 x 252 px on a 2048² canvas (cream enamel, navy number, the call's name),
// and the one material the whole car is drawn with (cageGeometry above).
export function cagePlateAtlas(lifts) {
  const S = 2048
  const SW = 400
  const SH = 256
  const PW = 360
  const PH = 252
  const cv = document.createElement('canvas')
  cv.width = S
  cv.height = S
  const g = cv.getContext('2d')
  g.fillStyle = C.enamelCream
  g.fillRect(0, 0, S, S)
  const rects = lifts.map((L, i) => {
    const x = (i % 5) * SW + 2
    const y = Math.floor(i / 5) * SH + 2
    g.save()
    g.translate(x, y)
    enamel(g, PW, PH, [{ t: String(L.n), f: FONTS.didot }, { t: L.name, f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyText, sizes: [128, 46], radius: 0.16 })
    // pure white in the margin right of the plate: the brass and oak parts'
    // texel (they read as their vertex colour) and the lantern's
    g.fillStyle = '#ffffff'
    g.fillRect(PW + 4, 4, SW - PW - 10, PH - 8)
    g.restore()
    return [x / S, 1 - (y + PH) / S, PW / S, PH / S]
  })
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  // enamel lit like the plate atlas, plus a little self-light so the number
  // reads mid-face; aMet blends to the brass surface (metal 1, rough 0.27,
  // three times the environment), and the white lantern texel burns as gas
  const mat = surfMat({ map: tex, uvRect: true, vertexColors: true, rough: 0.36, metal: 0.05, env: 0.5 })
  const prev = mat.onBeforeCompile
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aMet;\nvarying float vMet;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vMet = aMet;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vMet;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, 1.0, vMet);\n roughnessFactor = mix(roughnessFactor, 0.27, vMet);')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n radiance *= mix(1.0, 3.0, vMet);\n#endif')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (1.0 - vMet) * (diffuseColor.rgb * 0.16 + smoothstep(0.72, 0.95, diffuseColor.b) * vec3(4.2, 2.6, 1.1));')
  }
  const key = mat.customProgramCacheKey()
  mat.customProgramCacheKey = () => `${key}|cagecar`
  return { tex, mat, rects }
}

// ---------------------------------------------------------------- the syscall table (split-flap)
// rows: [num, name, dest]; flipping: Set of row indices caught mid-flip; step: the flap frame
export function paintTable(g, W, H, rows, flipping, step, hash) {
  g.fillStyle = '#10161f'
  g.fillRect(0, 0, W, H)
  // the enamel header
  g.fillStyle = C.enamelCream
  g.beginPath()
  g.roundRect(10, 8, W - 20, 50, 10)
  g.fill()
  g.strokeStyle = C.navyText
  g.lineWidth = 3
  g.beginPath()
  g.roundRect(16, 13, W - 32, 40, 7)
  g.stroke()
  g.fillStyle = C.navyText
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 30px ${FONTS.didot}`
  g.fillText('DEPARTURES  ·  THE SYSCALL TABLE', W / 2 - 70, 34)
  g.font = `700 20px ${FONTS.gill}`
  g.fillText('x86-64', W - 90, 34)
  // column heads
  g.fillStyle = '#c9a25a'
  g.font = `600 15px ${FONTS.gill}`
  g.textAlign = 'left'
  for (const c0 of [22, 522]) {
    g.fillText('NO.', c0 + 4, 76)
    g.fillText('CALL', c0 + 70, 76)
    g.fillText('TO', c0 + 268, 76)
  }
  const per = Math.ceil(rows.length / 2)
  const cw = 13.2 // character cell
  const tile = (x, y, n, txt, col, flip) => {
    for (let k = 0; k < n; k++) {
      const cx = x + k * cw
      g.fillStyle = flip ? '#2a3240' : '#1c222b'
      g.fillRect(cx, y - 11, cw - 1.6, 22)
      g.fillStyle = 'rgba(0,0,0,0.7)'
      g.fillRect(cx, y - 0.6, cw - 1.6, 1.2)
      const ch = txt[k] || ' '
      if (ch !== ' ') {
        g.fillStyle = col
        g.fillText(ch, cx + 0.6, y + 1)
      }
    }
  }
  g.font = `700 19px "Courier New", Courier, monospace`
  g.textBaseline = 'middle'
  rows.forEach((row, r) => {
    const col = Math.floor(r / per)
    const y = 100 + (r % per) * 27
    const x0 = 22 + col * 500
    const flip = flipping.has(r)
    let num = row[0]
    let name = row[1]
    let dest = row[2]
    if (flip) {
      const chars = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789'
      const sc = (s, o) => s.split('').map((c, j) => (c === ' ' ? ' ' : chars[Math.floor(hash(step * 1.7 + j * 3.3 + r + o) * chars.length)])).join('')
      num = sc(num, 0)
      name = sc(name, 11)
      dest = sc(dest, 23)
    }
    tile(x0, y, 3, num.padStart(3, ' '), flip ? '#f4e2b0' : C.brass, flip)
    tile(x0 + 52, y, 11, name.padEnd(11, ' '), flip ? '#f4e2b0' : C.enamelCream, flip)
    tile(x0 + 262, y, 12, dest.padEnd(12, ' '), flip ? '#f4e2b0' : '#bfcbd6', flip)
  })
  // brass rivets in the frame
  g.fillStyle = '#6d5428'
  for (const [x, y] of [[6, 66], [W - 6, 66], [6, H - 6], [W - 6, H - 6], [W / 2, H - 6]]) {
    g.beginPath()
    g.arc(x, y, 4, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#c9a25a'
  g.fillRect(W / 2 - 1, 64, 2, H - 74)
}

// a pressure gauge face: the ext4 free-space gauge, needle hard on 0
export function paintGauge(g, W, H) {
  const cx = W / 2
  const cy = H / 2
  const R = W / 2
  g.fillStyle = '#0d0b09'
  g.fillRect(0, 0, W, H)
  const gr = g.createRadialGradient(cx, cy * 0.8, R * 0.1, cx, cy, R)
  gr.addColorStop(0, '#f2e8cc')
  gr.addColorStop(1, '#d9cba6')
  g.fillStyle = gr
  g.beginPath()
  g.arc(cx, cy, R * 0.97, 0, Math.PI * 2)
  g.fill()
  // scale: 0 at lower left round to 100 % at lower right (270 degrees)
  const a0 = Math.PI * 0.75
  const a1 = Math.PI * 2.25
  g.strokeStyle = C.navyText
  g.lineWidth = R * 0.012
  for (let i = 0; i <= 50; i++) {
    const a = a0 + ((a1 - a0) * i) / 50
    const r0 = R * (i % 5 ? 0.78 : 0.72)
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
    g.lineTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84)
    g.stroke()
  }
  // the red zone at the empty end
  g.strokeStyle = C.redEnamel
  g.lineWidth = R * 0.06
  g.beginPath()
  g.arc(cx, cy, R * 0.81, a0, a0 + (a1 - a0) * 0.1)
  g.stroke()
  g.fillStyle = C.navyText
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 ${R * 0.12}px ${FONTS.gill}`
  g.fillText('0', cx + Math.cos(a0) * R * 0.6, cy + Math.sin(a0) * R * 0.6)
  g.fillText('100', cx + Math.cos(a1) * R * 0.57, cy + Math.sin(a1) * R * 0.6)
  g.font = `700 ${R * 0.24}px ${FONTS.didot}`
  g.fillText('ext4', cx, cy - R * 0.36)
  g.font = `600 ${R * 0.1}px ${FONTS.gill}`
  g.fillText('FREE SPACE · GiB', cx, cy - R * 0.14)
  // the readout window
  g.fillStyle = '#1a1612'
  g.beginPath()
  g.roundRect(cx - R * 0.3, cy + R * 0.5, R * 0.6, R * 0.24, R * 0.04)
  g.fill()
  g.fillStyle = '#ff5a4a'
  g.font = `700 ${R * 0.15}px ${FONTS.gill}`
  g.fillText('FREE: 0', cx, cy + R * 0.625)
  // the needle, hard against the stop at 0
  const an = a0 - 0.04
  g.strokeStyle = C.redEnamel
  g.lineWidth = R * 0.04
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(cx - Math.cos(an) * R * 0.14, cy - Math.sin(an) * R * 0.14)
  g.lineTo(cx + Math.cos(an) * R * 0.74, cy + Math.sin(an) * R * 0.74)
  g.stroke()
  g.fillStyle = '#2a2420'
  g.beginPath()
  g.arc(cx, cy, R * 0.07, 0, Math.PI * 2)
  g.fill()
}

export { P }
