// Text Mode film city, THE KERNEL: two art-direction passes over plan pieces
// the cell skin drew badly.
//
//   · the terrace RISERS (city/ground.js 'cut' walls: the upper -> lower step
//     at z 18, the lower terrace -> quay at z 90, the quay's sea wall and the
//     kernel's flanks at x = ±212). Skinned, each was one huge light-grey
//     window with a frame round its edge, so from the harbour (the film's
//     opening aerial) the Undercliff stood on two blank white bars that
//     bloomed. Here they are the console's own memory: a hexdump in dark ink
//     on black, the paper lips above them the only light rule.
//   · the PNEUMATIC LINE (city/cliff.js: VFS Plaza -> along the concourse ->
//     the Clock Tower drum, radius 0.32 at y 25.2, z -50.6). Skinned, it was a
//     solid brown plank 13 m in front of the syscall table, blanking a row of
//     it in every clock-tower shot. Here it is a see-through cut-out tube:
//     clear glass ringed with yellow ║ collars, so the table reads through it
//     and the books scene's capsules still ride inside it (same curve).
//
//   buildRisers(K, geoms)        geoms: the kernel's kept 'cut' triangles
//   buildPneumatic(K, S, k)      draws the line on S.GC, drops the plan's tube
import * as THREE from 'three'
import { CellAtlas, R0, hh } from './kit.js'

const HEX = '0123456789abcdef'
const hex = (n, w) => {
  let s = ''
  for (let i = 0; i < w; i++) s = HEX[(n >>> (4 * i)) & 15] + s
  return s
}

// a repeat-wrapped hexdump of kernel text (`xxd` of ffffffff81000000 on)
function hexdumpTexture() {
  const COLS = 96
  const ROWS = 32
  const at = new CellAtlas(COLS, ROWS)
  const s = at.alloc(COLS, ROWS, 0)
  s.fill(' ', 'k', 'k')
  const ADDR = [28, 34, 70]
  const BYTE = [64, 64, 72]
  const ASC = [22, 46, 52]
  for (let r = 0; r < ROWS; r++) {
    // two dumps side by side per row so the texture repeats on a 96-cell grid
    for (const c0 of [0, 48]) {
      const line = r * 2 + (c0 ? 1 : 0)
      const addr = 'ffffffff81' + hex((0x0a3c40 + line * 16) & 0xffffff, 6)
      s.put(c0 + 1, r, addr.slice(8), ADDR, 'k')
      let asc = ''
      for (let b = 0; b < 8; b++) {
        const v = Math.floor(hh(line * 8.31 + b * 1.7 + c0) * 256)
        s.put(c0 + 11 + b * 3, r, hex(v, 2), BYTE, 'k')
        asc += v > 32 && v < 127 ? String.fromCharCode(v) : '.'
      }
      s.put(c0 + 36, r, '|' + asc + '|', ASC, 'k')
    }
  }
  const t = at.texture(THREE, R0, { repeat: true })
  return { tex: t, wm: COLS * 0.3, hm: ROWS * 0.6 }
}

export function buildRisers(K, geoms, S = null) {
  if (!geoms.length) return null
  const faces = new Map() // plane -> { n, d, t0, t1, top }
  const { tex, wm, hm } = hexdumpTexture()
  const pos = []
  const uv = []
  const A = new THREE.Vector3()
  const B = new THREE.Vector3()
  const C = new THREE.Vector3()
  const N = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  for (const g of geoms) {
    const P = g.attributes.position
    for (let i = 0; i + 2 < P.count; i += 3) {
      A.fromBufferAttribute(P, i)
      B.fromBufferAttribute(P, i + 1)
      C.fromBufferAttribute(P, i + 2)
      N.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A)).normalize()
      if (Math.abs(N.y) > 0.5) continue // only the vertical cuts
      // text runs left to right as seen from the face's front
      const u = Math.abs(N.x) > Math.abs(N.z) ? (v) => (N.x > 0 ? -v.z : v.z) : (v) => (N.z > 0 ? v.x : -v.x)
      for (const v of [A, B, C]) {
        pos.push(v.x, v.y, v.z)
        uv.push(u(v) / wm, v.y / hm)
      }
      const xf = Math.abs(N.x) > Math.abs(N.z)
      const d = xf ? A.x : A.z
      const key = `${xf ? 'x' : 'z'}${Math.sign(xf ? N.x : N.z)}|${d.toFixed(1)}`
      const f = faces.get(key) || { xf, s: Math.sign(xf ? N.x : N.z), d, t0: Infinity, t1: -Infinity, top: -Infinity }
      for (const v of [A, B, C]) {
        const t = xf ? v.z : v.x
        f.t0 = Math.min(f.t0, t)
        f.t1 = Math.max(f.t1, t)
        f.top = Math.max(f.top, v.y)
      }
      faces.set(key, f)
    }
  }
  // the terrace edge as a TUI rule: a cyan double line under each riser's lip,
  // so the steps still draw in the aerials now the faces are dark
  if (S) {
    const c = S.S('c')
    for (const f of faces.values()) {
      const o = f.d + f.s * 0.03
      const band = (y0, y1) => {
        const P = (t, y) => (f.xf ? [o, y, t] : [t, y, o])
        // front-facing winding: bottom-left, bottom-right as seen from outside
        const [l, r] = (f.xf ? f.s < 0 : f.s > 0) ? [f.t0, f.t1] : [f.t1, f.t0]
        S.G.quad(P(l, y0), P(r, y0), P(r, y1), P(l, y1), c, 1)
      }
      band(f.top - 0.5, f.top - 0.32)
      band(f.top - 0.86, f.top - 0.68)
    }
  }
  if (!pos.length) return null
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.computeBoundingSphere()
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  mat.toneMapped = false
  const m = new THREE.Mesh(geo, mat)
  m.name = 'tm:kernel:risers'
  m.matrixAutoUpdate = false
  K.root.add(m)
  return m
}

// the plan's line (city/cliff.js), point for point
export function pneumaticPoints(Y) {
  const PY = Y.upper + 10.2
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  return [V(-118, Y.upper + 3.2, -40), V(-114, PY - 1.5, -46), V(-108, PY, -50.6), V(-60, PY, -50.6), V(0, PY, -50.6), V(30, PY, -50.6), V(36, PY + 0.4, -47.5), V(38.6, Y.upper + 10.6, -43.4)]
}

export function buildPneumatic(K, S, k) {
  const { Y } = K
  const curve = new THREE.CatmullRomCurve3(pneumaticPoints(Y), false, 'centripetal')
  // the skin loses the plan's tube: anything within 0.6 m of the curve, inside its box
  const samples = curve.getSpacedPoints(900)
  const bb = new THREE.Box3().setFromPoints(samples).expandByScalar(0.6)
  k.dropIf((c) => {
    if (!bb.containsPoint(c)) return false
    for (const p of samples) if (p.distanceToSquared(c) < 0.36) return true
    return false
  })
  // one lattice repeat = 4 cells of 0.5 m along the line: a ║ collar every 2 m and
  // clear glass between (rails, even single ones, struck out a row of the table)
  const lat = S.CA.alloc(4, 1)
  lat.fill(' ', null, null)
  lat.put(0, 0, '   ║', 'Y', null)
  const L = curve.getLength()
  const n = Math.max(8, Math.round(L / 2.0))
  const fr = curve.computeFrenetFrames(n, false)
  const pts = curve.getSpacedPoints(n)
  const R = 0.34
  const SIDES = 6
  const ring = (i, j) => {
    const a = (j / SIDES) * Math.PI * 2
    const p = pts[i]
    const nn = fr.normals[i]
    const bn = fr.binormals[i]
    return [p.x + R * (Math.cos(a) * nn.x + Math.sin(a) * bn.x), p.y + R * (Math.cos(a) * nn.y + Math.sin(a) * bn.y), p.z + R * (Math.cos(a) * nn.z + Math.sin(a) * bn.z)]
  }
  const G = S.GC.reset()
  for (let i = 0; i < n; i++)
    for (let j = 0; j < SIDES; j++) G.quad(ring(i, j), ring(i + 1, j), ring(i + 1, j + 1), ring(i, j + 1), lat, 1)
  return { curve }
}
