// Text Mode film city: the shared kit (palette, cell sheets, materials, painters).
//
// The Text Mode take (world/sets/textmode/) builds everything out of 8x16
// character cells in the 16-colour VGA palette; this kit lifts its machinery
// (cells.js CellAtlas + glyphs, geo.js Geo) into the film city and adds what a
// whole city needs:
//
//   VGA, vga(c)            palette letters (cells.js PAL) as THREE.Color (linear)
//   TU                     shared uniforms: uTime, uBlink (0/1), uPulse (accent)
//   new Sheet(name, cols, rows)
//                          one atlas + its geometry sets, built to a few meshes:
//                          .G opaque · .GB blinking cursors · .GX the red accent
//                          (pulses) · .GC cut-outs (┼ lattices, dithered ghosts,
//                          on the sheet's transparent atlas .CA)
//                          .S(c) a solid cell · .scr(wm, hm, cw, ch, paint) a
//                          screen sized in metres · .build(root) -> meshes
//   paint.*                screen painters lifted from world.js: winRow, door,
//                          title, board (a framed sign), ls (an `ls -li` line)
//   Live screens           new LiveScreen(cols, rows, { transparent }) — its own
//                          small atlas texture you can repaint per frame (signs,
//                          plaques, clipboards); .paint(fn) repaints + uploads
//   skin                   the fallback "cell skin": recolours the default city's
//                          static geometry (world/tm/plan.js harvest) as ANSI
//                          cell fills (░▒▓ in VGA inks, baked face light) —
//                          see skinGeometry / skinMaterial / quantMaterial
//
// Determinism: nothing here reads a clock; TU.* are written by city.update
// from state.t only.
import * as THREE from 'three'
import { PAL, CellAtlas, glyph, hh } from '../sets/textmode/cells.js'
import { Geo, shadeFor } from '../sets/textmode/geo.js'

export { PAL, CellAtlas, glyph, hh, Geo, shadeFor }

// ---------------------------------------------------------------- palette
export const VGA = {}
for (const [k, v] of Object.entries(PAL)) VGA[k] = new THREE.Color().setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace)
export const vga = (c) => (c instanceof THREE.Color ? c : Array.isArray(c) ? new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace) : VGA[c])
// a dim ink for "printed very faintly" text (the kernel's symbol-table floor)
export const DIM = [22, 25, 40]
export const DIM2 = [18, 40, 46]

// the renderer is not passed to buildCity; CellAtlas.texture only asks it for anisotropy
export const R0 = { capabilities: { getMaxAnisotropy: () => 8 } }

// ---------------------------------------------------------------- shared uniforms
export const TU = {
  uTime: { value: 0 },
  uBlink: { value: 1 }, // 1 = cursors on
  uPulse: { value: 1.25 }, // the accent's breathing (1.25 .. 1.7)
}
export function tick(t) {
  TU.uTime.value = t
  TU.uBlink.value = (t * 1.6) % 1 < 0.62 ? 1 : 0
  TU.uPulse.value = 1.25 + 0.45 * Math.max(0, Math.sin(t * 3.0 + 0.4))
}

// ---------------------------------------------------------------- sheets
// Texture memory: cols*8 x rows*16 RGBA (+ mips). 256x256 cells = 2048x4096.
export class Sheet {
  constructor(name, cols = 256, rows = 256, { cutCols = 64, cutRows = 32 } = {}) {
    this.name = name
    this.A = new CellAtlas(cols, rows)
    this.CA = new CellAtlas(cutCols, cutRows, { transparent: true })
    this.G = new Geo()
    this.GB = new Geo()
    this.GX = new Geo()
    this.GC = new Geo()
    this.GXC = new Geo() // accent cut-outs (the ghost's dithered walls)
    this.meshes = {}
  }
  S(c) {
    return this.A.solid(c)
  }
  // a screen sized in metres: wm x hm at cw x ch metres per cell
  scr(wm, hm, cw, ch, paint, atlas = this.A) {
    const s = atlas.alloc(Math.max(1, Math.round(wm / cw)), Math.max(1, Math.round(hm / ch)))
    paint && paint(s)
    return s
  }
  cut(wm, hm, cw, ch, paint) {
    return this.scr(wm, hm, cw, ch, paint, this.CA)
  }
  build(root) {
    const tA = this.A.texture(THREE, R0)
    const tC = this.CA.texture(THREE, R0, { mips: false })
    const add = (geo, mat, key) => {
      if (!geo.p.length) return null
      const m = new THREE.Mesh(geo.build(), mat)
      m.name = `tm:${this.name}:${key}`
      m.matrixAutoUpdate = false
      m.updateMatrix()
      root.add(m)
      this.meshes[key] = m
      return m
    }
    const M = this.mats = cellMats(tA, tC)
    add(this.G, M.opaque, 'G')
    add(this.GB, M.blink, 'GB')
    add(this.GX, M.accent, 'GX')
    add(this.GC, M.cut, 'GC')
    add(this.GXC, M.accentCut, 'GXC')
    this.tex = tA
    this.texCut = tC
    return this.meshes
  }
}

// MeshBasicMaterial + vertex colours (the baked face light), with two shared
// hooks: blink (discard when TU.uBlink is 0) and pulse (multiply red).
function patched(mat, { blink = false, pulse = false } = {}) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBlink = TU.uBlink
    sh.uniforms.uPulse = TU.uPulse
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBlink; uniform float uPulse;')
    if (blink) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (uBlink < 0.5) discard;\ndiffuseColor.rgb *= 1.6;')
    if (pulse)
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <map_fragment>',
        // the accent is built from pure reds, so only red is pushed: it blooms red, never pink
        '#include <map_fragment>\ndiffuseColor.rgb *= vec3(4.6 + 3.0 * (uPulse - 1.25), 1.0, 1.0);',
      )
  }
  mat.customProgramCacheKey = () => `tm|${blink ? 'b' : ''}${pulse ? 'p' : ''}`
  mat.toneMapped = false
  return mat
}
export function cellMats(tA, tC) {
  return {
    opaque: patched(new THREE.MeshBasicMaterial({ map: tA, vertexColors: true })),
    blink: patched(new THREE.MeshBasicMaterial({ map: tA, vertexColors: true }), { blink: true }),
    accent: patched(new THREE.MeshBasicMaterial({ map: tA, vertexColors: true }), { pulse: true }),
    cut: patched(new THREE.MeshBasicMaterial({ map: tC, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })),
    accentCut: patched(new THREE.MeshBasicMaterial({ map: tC, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), { pulse: true }),
  }
}

// ---------------------------------------------------------------- live screens
// A small screen with its own texture, for props whose text changes (signs,
// plaques, the orphan list). paint(fn) clears, calls fn(screen), uploads —
// but only when key changes, so per-frame calls are free.
export class LiveScreen {
  constructor(cols, rows, { transparent = false } = {}) {
    this.atlas = new CellAtlas(cols, rows, { transparent })
    this.s = this.atlas.alloc(cols, rows, 0)
    this.tex = this.atlas.texture(THREE, R0, { mips: false })
    this.tex.magFilter = THREE.NearestFilter
    this.tex.minFilter = THREE.LinearFilter
    this.key = null
  }
  paint(key, fn) {
    if (key === this.key) return false
    this.key = key
    fn(this.s)
    this.tex.needsUpdate = true
    return true
  }
  material(opts = {}) {
    const m = new THREE.MeshBasicMaterial({ map: this.tex, side: THREE.DoubleSide, ...opts })
    m.toneMapped = false
    return m
  }
}

// ---------------------------------------------------------------- painters (from world.js)
export const paint = {
  // a row of ANSI windows: lit ███ / dark ▓▓▓, two cells tall
  winRow(s, r, c0, c1, lit, seed, style = {}) {
    for (let c = c0, i = 0; c + 3 <= c1; c += 5, i++) {
      const on = hh(seed * 31 + i * 7 + r) < lit
      const f = on ? style.lit || 'Y' : style.dark || 'b'
      s.put(c, r, on ? '███' : '▓▓▓', f, on ? 'y' : 'k')
      s.put(c, r + 1, on ? '▀▀▀' : '▓▓▓', f, on ? 'y' : 'k')
    }
  },
  door(s, c, r0, plate, pf = 'Y', pb = 'k') {
    for (let r = r0; r < s.rows; r++) s.put(c, r, '█▓█', 'k', 'K')
    s.cell(c + 2, r0 + 1, '▪', 'Y', 'k')
    if (plate) s.center(r0 - 1, ` ${plate} `, pf, pb, c - 4, 11)
  },
  // a TUI window: frame + title bar
  window(s, title, { bg = 'w', fg = 'k', frame = 'W', style = 'double', tfg = 'k', tbg = 'c', fill = ' ' } = {}) {
    s.fill(fill, fg, bg)
    s.frame(0, 0, s.cols, s.rows, style, frame, bg)
    if (title) s.center(0, ` ${title} `, tfg, tbg)
    return s
  },
  // a framed board of centred lines; first line may be a title
  board(s, lines, { bg = 'c', fg = 'k', frame = 'k', style = 'single', title = null, tfg = 'W', tbg = 'b', inks = [] } = {}) {
    s.fill(' ', fg, bg)
    s.frame(0, 0, s.cols, s.rows, style, frame, bg, title, tfg, tbg)
    const n = lines.length
    const top = Math.max(1, Math.floor((s.rows - n) / 2))
    lines.forEach((l, i) => s.center(top + i, l.slice(0, s.cols - 2), inks[i] || fg, bg))
    return s
  },
}

// ---------------------------------------------------------------- the cell skin
// Fallback look for geometry the district builders haven't replaced yet: the
// default city's static meshes (harvested in plan.js), recoloured per triangle
// from its paper inks to a VGA (bg, fg, glyph) triple and drawn as cell fills
// in world space (one 8x16 cell = CELL metres), lit by the take's baked face
// shade. Districts pass a filter so each only skins its own ground.
export const SKIN_GLYPHS = [' ', '░', '▒', '▓', '█', '▀', '▄', '·', '═', '║', '┼', '≈', '▪', '#', '─', '│', '┌', '┐', '└', '┘']
const GI = Object.fromEntries(SKIN_GLYPHS.map((g, i) => [g, i]))
export const CELL = { w: 0.3, h: 0.6 } // metres per cell on walls (x/z by y); floors use w by h along z

// paper inks (city/kit.js P and its common mixes) -> TM role
const INKS = [
  ['paper', '#F2E8D5'],
  ['strata', '#E9DCC2'],
  ['strata2', '#DCCBAE'],
  ['navy', '#1F2A44'],
  ['pink', '#FF4F7B'],
  ['teal', '#0E9C9A'],
  ['mustard', '#E7B03A'],
  ['tealDeep', '#0A6E6C'],
  ['navyLight', '#5B6684'],
  ['pinkPale', '#FFC2D1'],
  ['bedrock', '#2A2A33'],
  ['night', '#1B2140'],
  ['kground', '#33505a'],
  ['white', '#FFFFFF'],
  ['lamp', '#FFE9A8'],
  ['warm', '#F6CF6A'],
].map(([k, h]) => [k, new THREE.Color(h)]) // sRGB-ish triples for matching (Color(hex) is linear; compare in the same space)

// role -> { side: [bg, fg, glyph], top: [...] }; the glyph thickens on shaded faces
const ROLE = {
  paper: { side: ['w', 'W', ' '], top: ['w', 'W', '░'] },
  strata: { side: ['w', 'K', ' '], top: ['K', 'w', '░'] },
  strata2: { side: ['w', 'K', ' '], top: ['k', 'K', '░'] },
  navy: { side: ['b', 'B', ' '], top: ['b', 'B', '░'] },
  pink: { side: ['r', 'R', ' '], top: ['r', 'R', '░'] },
  teal: { side: ['c', 'C', ' '], top: ['c', 'C', '░'] },
  mustard: { side: ['y', 'Y', ' '], top: ['y', 'Y', '░'] },
  tealDeep: { side: ['c', 'k', '▒'], top: ['k', 'c', '·'] },
  navyLight: { side: ['K', 'w', ' '], top: ['K', 'w', '░'] },
  pinkPale: { side: ['w', 'c', ' '], top: ['w', 'c', '░'] },
  bedrock: { side: ['k', 'K', ' '], top: ['k', 'K', '▒'] },
  night: { side: ['b', 'k', '▒'], top: ['b', 'k', '▒'] },
  kground: { side: ['k', 'K', '·'], top: ['k', DIM, '·'] },
  white: { side: ['W', 'w', ' '], top: ['W', 'w', ' '] },
  lamp: { side: ['Y', 'W', ' '], top: ['Y', 'W', ' '] },
  warm: { side: ['Y', 'y', ' '], top: ['Y', 'y', ' '] },
}
const THICKER = { ' ': '░', '░': '▒', '▒': '▓', '▓': '▓', '·': '░' }

// The clockwork city's textured statics (plan.js harvest, geometry.userData.tmMat)
// carry near-white vertex TINTS over their textures (stone #d8d0bc, slate
// #ffffff, brick #c8b49a, sash #fffff9), which inkOf would read as paper,
// white or lamp: glaring W and Y blocks under the CRT bloom. So each material
// gets its own role; the tint only sets the shade (its lightness against ref).
// heights/kernel (the vertex-inked ones) and text-* keep the paper inks.
//   stone   grey ashlar (w on K); in the kernel dark (K on k)
//   brick   navy with black mortar courses; in the kernel the courses alone,
//           dim red on the black console (bright red stays the accent's)
//   slate   roofs: navy with a blue hatch
//   oak     doors, frames, wharf planks: brown grain
//   flags/cobble  pavements: the ground rule on top, grey kerbs
//   sash    windows (the lit / dark window cells)
const MAT_ROLES = [
  [/^stoneK/, 'm:stoneK', '#d8d0bc'],
  [/^stone/, 'm:stone', '#d8d0bc'],
  [/^brickK/, 'm:brickK', '#d9c69c'],
  [/^brick/, 'm:brick', '#d9c69c'],
  [/^slateK/, 'm:slateK', '#ffffff'],
  [/^slate/, 'm:slate', '#ffffff'],
  [/^oak/, 'm:oak', '#d8ccae'],
  [/^(flags|cobble)/, 'm:ground', '#c8c0b0'],
].map(([re, ink, ref]) => [re, ink, lum(new THREE.Color(ref))])
Object.assign(ROLE, {
  'm:stone': { side: ['w', 'K', ' '], top: ['K', 'w', '░'] },
  'm:stoneK': { side: ['K', 'k', ' '], top: ['k', 'K', '░'] },
  'm:brick': { side: ['b', 'k', '─'], top: ['k', 'b', '░'] },
  'm:brickK': { side: ['k', 'r', '─'], top: ['k', 'r', '░'] },
  'm:slate': { side: ['b', 'B', '░'], top: ['b', 'B', '░'] },
  'm:slateK': { side: ['k', 'b', '░'], top: ['k', 'b', '░'] },
  'm:oak': { side: ['y', 'k', '│'], top: ['y', 'k', '═'] },
  'm:ground': { side: ['K', 'k', ' '], top: ['K', 'k', ' '] },
})
const WINDOW_MAT = /^(win|sash)/
function lum(c) {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
}
const matRole = (mat) => (mat ? MAT_ROLES.find(([re]) => re.test(mat)) || null : null)
// big faces never take the bright W / Y backgrounds: their luminance would
// cross post-tm.js's bloom threshold (0.92) and the CRT would flare them
const BIG_FACE = 2.5 // m²
const DIM_BG = { W: 'w', Y: 'y' }
const SHADES = [1, 0.92, 0.9, 0.86, 0.84, 0.8, 0.72, 0.7, 0.6]
const _c = new THREE.Color()
const _n1 = new THREE.Vector3()
const _n2 = new THREE.Vector3()
const _q0 = new THREE.Vector3()
const _q1 = new THREE.Vector3()
const _q2 = new THREE.Vector3()
// nearest paper ink (and the printed shade it was folded to)
export function inkOf(color) {
  let best = null
  let bd = Infinity
  for (const [k, c] of INKS)
    for (const s of SHADES) {
      const d = (c.r * s - color.r) ** 2 + (c.g * s - color.g) ** 2 + (c.b * s - color.b) ** 2
      if (d < bd) {
        bd = d
        best = [k, s]
      }
    }
  return best
}

// world rule for the big grounds: the Heights is a DOS-blue desktop, the
// Undercliff the black console, the quay a brown wharf
function groundRole(y, z) {
  if (z < -64 && y > 39) return ['b', 'B', '░']
  if (y < 2 && z > 88) return ['y', 'k', '▓']
  return ['k', DIM, '·']
}

// skinGeometry(geo, { keep(tri) -> bool, role(tri) -> [bg, fg, glyph] | null })
// geo: a world-space BufferGeometry with position (+ normal, color). Returns a
// new non-indexed geometry with aBg, aFg, aGlyph (+ position, normal).
// mat: the plan material key (defaults to src.userData.tmMat, set by plan.js):
// a clockwork material's own role (MAT_ROLES) instead of its vertex tint's ink.
export function skinGeometry(src, { keep = null, role = null, defaultInk = 'paper', window = false, mat = src.userData?.tmMat } = {}) {
  const mr = matRole(mat)
  if (mat && WINDOW_MAT.test(mat)) window = true
  const g = src.index ? src.toNonIndexed() : src
  const P = g.attributes.position
  const C = g.attributes.color
  const NA = g.attributes.normal
  const n = P.count
  // pass 1: kept triangles with their (bg, fg, glyph, framed)
  const tris = []
  let pairEnd = -1
  let pairCtr = null
  for (let i = 0; i + 2 < n; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(P, i)
    const b = new THREE.Vector3().fromBufferAttribute(P, i + 1)
    const c = new THREE.Vector3().fromBufferAttribute(P, i + 2)
    const N = new THREE.Vector3()
    if (NA) N.fromBufferAttribute(NA, i).add(_n1.fromBufferAttribute(NA, i + 1)).add(_n1.fromBufferAttribute(NA, i + 2)).normalize()
    else N.copy(_n1.subVectors(b, a).cross(_n2.subVectors(c, a)).normalize())
    if (!Number.isFinite(N.x)) continue
    const ctr = a.clone().add(b).add(c).multiplyScalar(1 / 3)
    const tri = { a, b, c, n: N, center: ctr, ink: defaultInk, shade: 1 }
    if (mr) {
      tri.ink = mr[1]
      if (C) {
        // the tint's lightness against the material's own (perceptual), as a printed shade
        const f = Math.min(1, Math.pow(lum(_c.setRGB(C.getX(i), C.getY(i), C.getZ(i))) / mr[2], 1 / 2.2))
        tri.shade = SHADES.reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a))
      }
    } else if (C) {
      _c.setRGB(C.getX(i), C.getY(i), C.getZ(i))
      const [k, sh] = inkOf(_c)
      tri.ink = k
      tri.shade = sh
    }
    if (keep && !keep(tri)) continue
    if (window) {
      // a window lights as one: both triangles of its quad hash the quad's
      // centre (this one and the next, when they share an edge in one plane;
      // the same greedy pairing as pass 2), so no pane splits on its diagonal
      if (i === pairEnd) tri.hashAt = pairCtr
      else {
        tri.hashAt = ctr
        if (i + 5 < n) {
          _q0.fromBufferAttribute(P, i + 3)
          _q1.fromBufferAttribute(P, i + 4)
          _q2.fromBufferAttribute(P, i + 5)
          let shared = 0
          for (const q of [_q0, _q1, _q2]) if (q.distanceToSquared(a) < 1e-8 || q.distanceToSquared(b) < 1e-8 || q.distanceToSquared(c) < 1e-8) shared++
          _n1.subVectors(_q1, _q0).cross(_n2.subVectors(_q2, _q0)).normalize()
          if (shared >= 2 && _n1.dot(N) > 0.999) {
            pairCtr = _q0.add(_q1).add(_q2).multiplyScalar(1 / 3).add(ctr).multiplyScalar(0.5).clone()
            pairEnd = i + 3
            tri.hashAt = pairCtr
          }
        }
      }
    }
    let r = role ? role(tri) : null
    let framed = true
    tri.auto = !r // a role the caller didn't choose: the big-face guard applies
    if (!r) {
      const top = N.y > 0.85
      if (window) {
        const w = tri.hashAt || ctr
        const on = hh(Math.floor(w.x * 3.1) + Math.floor(w.y * 7.3) * 13 + Math.floor(w.z * 1.7) * 7) < 0.45
        r = on ? ['Y', 'y', '▀'] : ['k', 'b', '▓']
        framed = false
      } else if (top && tri.ink === 'm:ground') {
        r = groundRole(ctr.y, ctr.z)
        framed = false
      } else if (top && (tri.ink === 'paper' || tri.ink === 'kground' || tri.ink === 'tealDeep' || tri.ink === 'navyLight' || tri.ink === 'bedrock') && Math.abs(b.x - a.x) + Math.abs(c.x - a.x) > 60) {
        r = groundRole(ctr.y, ctr.z)
        framed = false
      } else if (top && ctr.z > -63 && ctr.y < 16 && /teal|kground|bedrock|navyLight/.test(tri.ink) && Math.max(Math.abs(b.x - a.x), Math.abs(c.x - a.x), Math.abs(b.z - a.z), Math.abs(c.z - a.z)) > 6) {
        // kernel paving: the black console, dotted
        r = ['k', 'c', '·']
        framed = false
      } else {
        const R = ROLE[tri.ink] || ROLE.paper
        r = [...(top ? R.top : R.side)]
        // folds and undersides read as ANSI shading, one step denser
        if (tri.shade < 0.8) r[2] = THICKER[r[2]] ?? r[2]
      }
    }
    tri.r = r
    tri.framed = framed
    tris.push(tri)
  }
  // pass 2: pair coplanar neighbours into faces (box faces are two triangles)
  // and give every vertex its position in its face: aFace = (u, v, W, H) metres
  const pos = []
  const nor = []
  const bg = []
  const fg = []
  const gl = []
  const fc = []
  const T = new THREE.Vector3()
  const Bv = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 1, 0)
  const same = (p, q) => p.n.dot(q.n) > 0.999 && Math.abs(p.n.dot(p.a) - q.n.dot(q.a)) < 1e-3 && p.r[0] === q.r[0] && p.r[1] === q.r[1] && p.r[2] === q.r[2]
  for (let i = 0; i < tris.length; i++) {
    const face = [tris[i]]
    if (i + 1 < tris.length && same(tris[i], tris[i + 1])) face.push(tris[++i])
    const N = face[0].n
    if (Math.abs(N.y) > 0.85) {
      T.set(1, 0, 0)
      Bv.set(0, 0, -Math.sign(N.y) || -1)
    } else {
      T.crossVectors(UP, N).normalize()
      Bv.crossVectors(N, T).normalize()
    }
    let u0 = Infinity
    let v0 = Infinity
    let u1 = -Infinity
    let v1 = -Infinity
    for (const t of face)
      for (const v of [t.a, t.b, t.c]) {
        const u = v.dot(T)
        const w = v.dot(Bv)
        u0 = Math.min(u0, u)
        u1 = Math.max(u1, u)
        v0 = Math.min(v0, w)
        v1 = Math.max(v1, w)
      }
    const big = (u1 - u0) * (v1 - v0) > BIG_FACE
    for (const t of face) {
      // a big face's bright ground dims; type that would vanish into it takes
      // the bright ink instead (a lit window stays yellow, not solid brown)
      const dim = big && t.auto ? DIM_BG[t.r[0]] : null
      const B = vga(dim || t.r[0])
      const F = vga(dim && t.r[1] === dim ? t.r[0] : t.r[1])
      const G = (GI[t.r[2]] ?? 0) + (t.framed ? 0 : 64)
      for (const v of [t.a, t.b, t.c]) {
        pos.push(v.x, v.y, v.z)
        nor.push(N.x, N.y, N.z)
        bg.push(B.r, B.g, B.b)
        fg.push(F.r, F.g, F.b)
        gl.push(G)
        fc.push(v.dot(T) - u0, v.dot(Bv) - v0, u1 - u0, v1 - v0)
      }
    }
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  out.setAttribute('aBg', new THREE.Float32BufferAttribute(bg, 3))
  out.setAttribute('aFg', new THREE.Float32BufferAttribute(fg, 3))
  out.setAttribute('aGlyph', new THREE.Float32BufferAttribute(gl, 1))
  out.setAttribute('aFace', new THREE.Float32BufferAttribute(fc, 4))
  out.computeBoundingSphere()
  return out
}

let _glyphTex = null
export function glyphStrip() {
  if (_glyphTex) return _glyphTex
  const N = SKIN_GLYPHS.length
  const W = 8 * N
  const data = new Uint8Array(W * 16 * 4)
  SKIN_GLYPHS.forEach((ch, k) => {
    const m = glyph(ch)
    for (let j = 0; j < 16; j++)
      for (let x = 0; x < 8; x++) {
        // row 0 of the data is v = 0 (the glyph's bottom row)
        const o = ((15 - j) * W + k * 8 + x) * 4
        const v = m[j * 8 + x] ? 255 : 0
        data[o] = data[o + 1] = data[o + 2] = v
        data[o + 3] = 255
      }
  })
  const t = new THREE.DataTexture(data, W, 16, THREE.RGBAFormat)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  _glyphTex = t
  return t
}

const SKIN_VERT = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec3 aBg; attribute vec3 aFg; attribute float aGlyph; attribute vec4 aFace;
varying vec3 vBg; varying vec3 vFg; varying float vGlyph; varying vec4 vFace; varying float vTop; varying float vShade;
void main() {
  vBg = aBg; vFg = aFg; vGlyph = aGlyph; vFace = aFace;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vTop = abs(n.y) > 0.85 ? 1.0 : 0.0;
  // the take's baked face light (geo.js shadeFor)
  vShade = clamp(0.72 + 0.28 * n.y + 0.16 * n.z - 0.1 * n.x, 0.38, 1.0);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`
// Each face is a screen: cells laid from its corner, stretched to fit it
// exactly, and (when it is at least 3x3 cells) framed in single box-drawing
// lines in the fg ink, so every wall and desk top reads as a TUI window.
const SKIN_FRAG = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uGlyphs; uniform float uN; uniform vec2 uCell;
varying vec3 vBg; varying vec3 vFg; varying float vGlyph; varying vec4 vFace; varying float vTop; varying float vShade;
void main() {
  vec2 cs = vTop > 0.5 ? uCell * 2.0 : uCell;
  vec2 nc = max(vec2(1.0), floor(vFace.zw / cs + 0.5));
  vec2 p = vFace.xy / (vFace.zw / nc);
  vec2 ci = clamp(floor(p), vec2(0.0), nc - 1.0);
  vec2 f = fract(p);
  float gi = vGlyph;
  bool framed = gi < 63.5;
  gi = mod(gi, 64.0);
  if (framed && nc.x >= 3.0 && nc.y >= 3.0) {
    bool L = ci.x < 0.5;
    bool R = ci.x > nc.x - 1.5;
    bool B = ci.y < 0.5;
    bool T = ci.y > nc.y - 1.5;
    if (L && T) gi = 16.0;
    else if (R && T) gi = 17.0;
    else if (L && B) gi = 18.0;
    else if (R && B) gi = 19.0;
    else if (L || R) gi = 15.0;
    else if (T || B) gi = 14.0;
  }
  vec2 dx = dFdx(p), dy = dFdy(p);
  vec2 uv = vec2((floor(gi + 0.5) + f.x) / uN, f.y);
  float g = textureGrad(uGlyphs, uv, dx / vec2(uN, 1.0), dy / vec2(uN, 1.0)).r;
  vec3 c = mix(vBg, vFg, g) * vShade;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`
export function skinMaterial() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uN: { value: SKIN_GLYPHS.length }, uCell: { value: new THREE.Vector2(CELL.w, CELL.h) } }]),
    vertexShader: SKIN_VERT,
    fragmentShader: SKIN_FRAG,
    fog: true,
  })
  m.uniforms.uGlyphs = { value: glyphStrip() }
  m.toneMapped = false
  return m
}

// Printed boards (the default city's canvas atlas text) seen through the
// console: each texel snapped to its nearest paper ink, then to that ink's
// VGA board colours (cream boards go grey, navy ink black, pink red, ...).
// srgb: match in sRGB (the texel and the inks gamma-encoded first), so the
// dark inks (navy, enamel green, red) don't crowd together as they do in linear.
const QUANT_FRAG = (n, srgb) => /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uMap; uniform vec3 uFrom[${n}]; uniform vec3 uTo[${n}];
varying vec2 vUv;
vec3 tmEnc(vec3 c) { return ${srgb ? 'mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c))' : 'c'}; }
void main() {
  vec3 c = tmEnc(texture2D(uMap, vUv).rgb);
  float bd = 1e9; vec3 o = vec3(0.0);
  for (int i = 0; i < ${n}; i++) { vec3 d = c - uFrom[i]; float e = dot(d, d); if (e < bd) { bd = e; o = uTo[i]; } }
  gl_FragColor = vec4(o, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`
// The clockwork city's enamel plates (plate atlas, kit.js finishPlates) as
// console boards: navy and green enamel go DOS blue, the cream lettering and
// cream boards grey, gold and brass lettering yellow, red enamel red, the iron
// keylines and the page's grey gutter black / dark grey. Matched in sRGB.
export const PLATE_INKS = [
  ['#1B2A4A', 'b'], // navy enamel
  ['#14352B', 'b'], // green enamel (tex.js enamel default)
  ['#163A2E', 'b'], // green enamel (C.enamelGreen)
  ['#2F5D4F', 'c'], // teal-green
  ['#ECE2C6', 'w'], // cream enamel / lettering
  ['#EFE3C2', 'w'], // cream
  ['#DCD0B6', 'w'], // paper
  ['#FFFFFF', 'W'],
  ['#B3161C', 'R'], // red enamel
  ['#C8191E', 'R'], // red lettering
  ['#E6C27A', 'Y'], // gold
  ['#E0AA52', 'Y'], // brass
  ['#C8963E', 'y'], // dark brass
  ['#0D0B09', 'k'], // iron surround
  ['#26252B', 'k'], // bedrock
  ['#777777', 'K'], // atlas gutter
  ['#4B5470', 'K'], // navy light
]
const sRGBof = (h) => new THREE.Color(h).convertLinearToSRGB()
export function quantMaterial(map, { side = THREE.FrontSide, from = null, to = null, srgb = false } = {}) {
  // FROM in the space the match runs in: linear (texture2D decodes the sRGB
  // canvas) or, with srgb, gamma-encoded both sides
  const enc = srgb ? sRGBof : (h) => new THREE.Color(h)
  const F = (from || ['#F2E8D5', '#1F2A44', '#FF4F7B', '#E7B03A', '#0E9C9A', '#0A6E6C', '#5B6684']).map((c) => (c instanceof THREE.Color ? c : enc(c)))
  const T = (to || ['w', 'k', 'R', 'Y', 'c', 'c', 'K']).map((k) => (k instanceof THREE.Color ? k : VGA[k].clone()))
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      varying vec2 vUv;
      void main() { vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: QUANT_FRAG(F.length, srgb),
    fog: true,
    side,
  })
  m.uniforms.uMap = { value: map }
  m.uniforms.uFrom = { value: F }
  m.uniforms.uTo = { value: T }
  m.toneMapped = false
  return m
}
// the plate atlas through PLATE_INKS
export const plateMaterial = (map, side = THREE.FrontSide) => quantMaterial(map, { side, srgb: true, from: PLATE_INKS.map(([h]) => h), to: PLATE_INKS.map(([, k]) => k) })

// ---------------------------------------------------------------- misc
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z)

// a repeat-wrapped one-screen texture (ticker tapes, the sea, the sky drum)
export function tapeTexture(cols, rows, paintFn, { repeat = true } = {}) {
  const at = new CellAtlas(cols, rows)
  const s = at.alloc(cols, rows, 0)
  paintFn(s)
  const t = at.texture(THREE, R0, { repeat })
  return t
}
