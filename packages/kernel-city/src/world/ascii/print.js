// Typeset puppets: printed clothing. Dim console text stamped into the BACK
// and SIDE walls of a big body glyph (never the front, which stays a clean
// letterform): Dee's coat carries her .bash_history, the back of Gabby's @ her
// log. The print is laid exactly over the wall's own pixel rectangles, ink
// only (the wall shows through), on a mipmapped texture, so it is legible in
// a close-up and settles into a faint texture everywhere else.
//
//   printTexture(lines, { ink, cols })       -> texture (repeat)
//   printSlug(ch, slugOpts, { face, cell })  -> geometry over one wall of a slug
//        face: 'back' (z-) | 'front' (z+) — in the slug's own space, before rot
//   addPrint(fig, joint, { front, side }, tex) -> a turn-card mesh of print
import * as THREE from 'three'
import { mask } from './glyph.js'
import { glyph as cellGlyph, PAL as CELLPAL } from '../sets/textmode/cells.js'
import { rangedGeo, pickRange, sectorOf } from './skel.js'

const _tx = new Map()
export function printTexture(lines, { ink = 'K', cols = 20 } = {}) {
  const key = JSON.stringify([lines, ink, cols])
  if (_tx.has(key)) return _tx.get(key)
  const R = lines.length
  const W = cols * 8
  const H = R * 16
  const data = new Uint8Array(W * H * 4)
  const I = CELLPAL[ink]
  lines.forEach((l, j) => {
    const chars = [...l.padEnd(cols, ' ')].slice(0, cols)
    chars.forEach((ch, i) => {
      if (ch === ' ') return
      const m = cellGlyph(ch)
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 8; x++) {
          if (!m[y * 8 + x]) continue
          const py = H - 1 - (j * 16 + y)
          data.set([...I, 255], (py * W + i * 8 + x) * 4)
        }
    })
  })
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat)
  t.colorSpace = THREE.SRGBColorSpace
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.needsUpdate = true
  t.userData = { cols, rows: R }
  _tx.set(key, t)
  return t
}

const _e = new THREE.Euler()
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _p = new THREE.Vector3()
// the wall rectangles of a glyph, as quads with planar UVs (cell: metres a text row)
export function printSlug(ch, o = {}, { face = 'back', cell = 0.034, cols = 20, rows = 8 } = {}) {
  const { w, h, d = 0.1, res = 1, crop = true, at = [0, 0, 0], rot = [0, 0, 0], anchor = [0, 0] } = o
  const m = mask(ch, res)
  let x0 = m.w
  let y0 = m.h
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (m.bits[y * m.w + x]) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
  if (!crop) {
    x0 = 0
    y0 = 0
    x1 = m.w - 1
    y1 = m.h - 1
  }
  const pw = x1 - x0 + 1
  const ph = y1 - y0 + 1
  let sx = w != null ? w / pw : null
  let sy = h != null ? h / ph : null
  if (sx == null) sx = sy
  if (sy == null) sy = sx
  const on = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && m.bits[y * m.w + x] === 1
  const used = new Uint8Array(m.w * m.h)
  const pos = []
  const uv = []
  const z = (face === 'back' ? -0.5 : 0.5) * d + (face === 'back' ? -0.003 : 0.003)
  // local metres, origin at the anchor
  const LX = (x) => (x - x0 - pw * (0.5 + anchor[0] / 2)) * sx
  const LY = (y) => (y1 + 1 - y - ph * (0.5 + anchor[1] / 2)) * sy
  const cw = cell / 2
  const U = (x) => x / (cw * cols)
  const V = (y) => y / (cell * rows)
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (!on(x, y) || used[y * m.w + x]) continue
      let x2 = x
      while (x2 + 1 <= x1 && on(x2 + 1, y) && !used[y * m.w + x2 + 1]) x2++
      let y2 = y
      grow: while (y2 + 1 <= y1) {
        for (let i = x; i <= x2; i++) if (!on(i, y2 + 1) || used[(y2 + 1) * m.w + i]) break grow
        y2++
      }
      for (let j = y; j <= y2; j++) for (let i = x; i <= x2; i++) used[j * m.w + i] = 1
      const xa = LX(x)
      const xb = LX(x2 + 1)
      const ya = LY(y2 + 1)
      const yb = LY(y)
      // read from outside: the back wall runs right-to-left in local x
      const quad = face === 'back' ? [[xb, ya], [xa, ya], [xa, yb], [xb, ya], [xa, yb], [xb, yb]] : [[xa, ya], [xb, ya], [xb, yb], [xa, ya], [xb, yb], [xa, yb]]
      for (const [qx, qy] of quad) {
        pos.push(qx, qy, z)
        uv.push(U(face === 'back' ? -qx : qx), V(qy))
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  _m.compose(_p.set(...at), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.set(1, 1, 1))
  g.applyMatrix4(_m)
  return g
}

export function addPrint(fig, joint, parts, tex) {
  const mat = fig.mood.tex(tex, { transparent: true })
  mat.depthWrite = false
  const mesh = new THREE.Mesh(rangedGeo(parts), mat)
  Object.assign(mesh.userData, { ascii: true, noBake: true, noMeasure: true })
  mesh.onBeforeRender = (r, s, cam) => pickRange(mesh.geometry, sectorOf(mesh, cam))
  mesh.name = 'print'
  joint.add(mesh)
  fig.glyphs.push(mesh)
  return mesh
}
