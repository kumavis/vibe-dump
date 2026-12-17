// MOTHERBOARD TOWN, the kernel: the part library the kernel's districts stand on
// the plan's footprints. Every part is static geometry added to the kernel's
// one shared pcb Build (merged by material at the end), so a hundred chips
// cost a dozen draw calls. Base-anchored: y is the board top under the part.
//
//   P.gull(x, y, z, ry, hw, n, pitch, legH)     gull-wing leads along one side
//   P.qfp / P.soic / P.qfn / P.bga / P.sot / P.passive / P.ecap / P.header
//   P.chip(f, o)        the right package for a plan footprint f
//   P.via(x, y, z, r)   a gold via pad
//   P.trace(pts, y, w)  copper under mask (lighter green, the pcb take's maskGT)
//   P.bracket(x, y, z, ry, n, s)   QFN bracket fungus on a wall
// Low-poly on purpose (no 16x10 spheres per solder joint): the parts read at
// macro scale through their materials, not their tessellation.
import * as THREE from 'three'
import { G, mat, hash, trace as pcbTrace, decal, FONTS } from './kit.js'

const fillet = new THREE.CylinderGeometry(0.5, 0.62, 1, 6)
const cyl8 = new THREE.CylinderGeometry(1, 1, 1, 8)
const ball = new THREE.IcosahedronGeometry(1, 0)
const cyl16 = new THREE.CylinderGeometry(1, 1, 1, 16)
const cyl32 = new THREE.CylinderGeometry(1, 1, 1, 32)
const cyl12 = new THREE.CylinderGeometry(1, 1, 1, 12)
const cyl12o = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true)
const disc12 = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2)

export function kernelParts(K, b, bs = b) {
  const P = {}
  // the kernel's metals, rougher than the pcb take's mirror tin and gold: at
  // macro scale a lead or a pad catches the softbox as a satin sheen, never as
  // a highlight over the bloom threshold (BOARD.md §3: bloom is for LEDs)
  const M = K.M
  if (!M.kLead) {
    M.kLead = new THREE.MeshStandardMaterial({ color: '#a9a69e', metalness: 1, roughness: 0.56, envMapIntensity: 0.5 })
    // pads lie flat under the softbox: a matte immersion gold, never a mirror
    M.kPad = new THREE.MeshStandardMaterial({ color: '#b98d48', metalness: 1, roughness: 0.62, envMapIntensity: 0.28 })
    M.kPin = new THREE.MeshStandardMaterial({ color: '#d9ad5c', metalness: 1, roughness: 0.4, envMapIntensity: 0.55 })
    M.kSolder = new THREE.MeshStandardMaterial({ color: '#c4c7cc', metalness: 1, roughness: 0.34, envMapIntensity: 0.6 })
    M.kCopper = new THREE.MeshPhysicalMaterial({ color: '#b86a35', metalness: 1, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.55 })
    // electrolytic sleeves: the pcb take's lacquer, its clearcoat softened
    M.kSleeve = new THREE.MeshPhysicalMaterial({ color: '#1a2140', roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 0.45 })
    M.kSleeveB = new THREE.MeshPhysicalMaterial({ color: '#141a14', roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 0.45 })
    M.kBand = new THREE.MeshPhysicalMaterial({ color: '#8b94a2', roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 0.45 })
    M.kAlu = new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 1, roughness: 0.52, envMapIntensity: 0.5 })
    // a tape reel's smoke-blue polystyrene, see-through
    M.kReel = new THREE.MeshPhysicalMaterial({ color: '#3a5f8c', roughness: 0.28, transparent: true, opacity: 0.5, clearcoat: 0.6, depthWrite: false, side: THREE.DoubleSide })
  }
  P.b = b
  P.bs = bs
  // silkscreen and laser marking on the kernel's own build, one atlas entry per
  // distinct string and style (the city's atlas is shared by every district)
  const cache = new Map()
  const entry = (s, o) => {
    const k = `${s}|${o.px}|${o.font}|${o.fg}|${o.weight}|${o.track || 0}`
    if (!cache.has(k)) cache.set(k, K.atlas.text(s, o))
    return cache.get(k)
  }
  P.silk = (s, x, y, z, h, o = {}) => decal(bs, 'decal', entry(s, { px: o.px || 52, font: o.font || FONTS.silk, fg: o.fg || '#e4e4da', weight: o.weight || 700, track: o.track || 0 }), x, y, z, h, o)
  P.laser = (s, x, y, z, h, o = {}) => decal(bs, 'decal', entry(s, { px: o.px || 50, font: o.font || FONTS.laser, fg: o.fg || '#b2b4b8', weight: o.weight || 600 }), x, y, z, h, o)
  // gull-wing leads along local +x of a frame at (x, y, z) turned ry: body half-width hw
  P.gull = (x, y, z, ry, hw, n, pitch, legH, { legW = 0.42, out = 1.2, skip = null, pad = true } = {}) => {
    // (on the shadowless build: a lead's shadow is below the shadow map's texel)
    const base = b.base
    bs.base = base
    bs.at(x, y, z, ry, () => {
      const y1 = legH
      const dx = 0.42
      const ang = Math.atan2(y1 - 0.09, dx)
      const dl = Math.hypot(y1 - 0.09, dx)
      for (let i = 0; i < n; i++) {
        if (skip && skip(i)) continue
        const zz = (i - (n - 1) / 2) * pitch
        bs.box('kLead', hw + 0.12, y1, zz, 0.3, 0.17, legW)
        bs.addM('kLead', G.box, mat(hw + 0.27 + dx / 2, (y1 + 0.09) / 2, zz, 0, 0, -ang + Math.PI / 2, 0.17, dl, legW))
        bs.box('kLead', hw + 0.27 + dx + (out - 0.27 - dx) / 2, 0.09, zz, out - 0.27 - dx + 0.1, 0.17, legW)
        if (pad) bs.box('kPad', hw + out * 0.62, 0.025, zz, out * 0.8 + 0.3, 0.05, legW + 0.24)
      }
    })
    bs.base = new THREE.Matrix4()
  }
  // a quad flat pack (legs on all four sides) w x d, body height h
  P.qfp = (x, y, z, ry, w, d, h, { lift = 0.35, pitch = 1.3, name = null, sub = null, pin1 = true } = {}) => {
    b.at(x, y, z, ry, () => {
      b.addM('epoxy', G.rbox(w, h, d, Math.min(0.3, h * 0.25)), mat(0, lift + h / 2, 0))
      const nW = Math.max(2, Math.floor((d - 1.2) / pitch))
      const nD = Math.max(2, Math.floor((w - 1.2) / pitch))
      P.gull(0, 0, 0, 0, w / 2, nW, pitch, lift + h * 0.42)
      P.gull(0, 0, 0, Math.PI, w / 2, nW, pitch, lift + h * 0.42)
      P.gull(0, 0, 0, Math.PI / 2, d / 2, nD, pitch, lift + h * 0.42)
      P.gull(0, 0, 0, -Math.PI / 2, d / 2, nD, pitch, lift + h * 0.42)
      if (pin1) b.addM('epoxyMid', cyl16, mat(-w / 2 + 1.0, lift + h + 0.004, -d / 2 + 1.0, 0, 0, 0, 0.45, 0.02, 0.45))
      label(name, sub, 0, lift + h + 0.02, 0, Math.min(w, d))
    })
  }
  // a small-outline package (legs on the two long sides, along local x)
  P.soic = (x, y, z, ry, L, w, h, { lift = 0.3, pitch = 1.27, name = null, sub = null, legW = 0.42 } = {}) => {
    b.at(x, y, z, ry, () => {
      b.addM('epoxy', G.rbox(L, h, w, Math.min(0.22, h * 0.25)), mat(0, lift + h / 2, 0))
      const n = Math.max(2, Math.floor((L - 0.6) / pitch))
      P.gull(0, 0, 0, Math.PI / 2, w / 2, n, pitch, lift + h * 0.42, { legW })
      P.gull(0, 0, 0, -Math.PI / 2, w / 2, n, pitch, lift + h * 0.42, { legW })
      b.addM('epoxyMid', new THREE.CylinderGeometry(0.5, 0.5, 0.02, 12, 1, false, 0, Math.PI), mat(-L / 2, lift + h + 0.004, 0, Math.PI / 2))
      label(name, sub, 0, lift + h + 0.02, 0, Math.min(L * 0.5, w * 1.6), true)
    })
  }
  // a leadless QFN: flat body, tin pads peeking at the rim, a thermal pad halo
  P.qfn = (x, y, z, ry, w, d, h, { name = null, sub = null } = {}) => {
    b.at(x, y, z, ry, () => {
      b.addM('epoxy', G.rbox(w, h, d, Math.min(0.15, h * 0.3)), mat(0, 0.12 + h / 2, 0))
      b.box('kPad', 0, 0.025, 0, w + 0.7, 0.05, d + 0.7)
      const pads = (len, nn, fn) => {
        for (let i = 0; i < nn; i++) fn((i - (nn - 1) / 2) * (len / nn))
      }
      bs.base = b.base
      pads(d * 0.9, Math.max(2, Math.floor(d / 1.1)), (t) => {
        bs.box('kLead', w / 2 + 0.05, 0.2, t, 0.14, 0.34, 0.38)
        bs.box('kLead', -w / 2 - 0.05, 0.2, t, 0.14, 0.34, 0.38)
      })
      pads(w * 0.9, Math.max(2, Math.floor(w / 1.1)), (t) => {
        bs.box('kLead', t, 0.2, d / 2 + 0.05, 0.38, 0.34, 0.14)
        bs.box('kLead', t, 0.2, -d / 2 - 0.05, 0.38, 0.34, 0.14)
      })
      bs.base = new THREE.Matrix4()
      b.addM('epoxyMid', cyl16, mat(-w / 2 + 0.6, 0.12 + h + 0.004, -d / 2 + 0.6, 0, 0, 0, 0.28, 0.02, 0.28))
      label(name, sub, 0, 0.12 + h + 0.02, 0, Math.min(w, d))
    })
  }
  // a lidded BGA: substrate on a visible ball rim, a nickel lid
  P.bga = (x, y, z, ry, w, lid, h, { balls = 0.6, name = null, sub = null, caps = true } = {}) => {
    b.at(x, y, z, ry, () => {
      b.addM('substrate', G.rbox(w, 0.7, w, 0.08), mat(0, balls + 0.35, 0))
      const n = Math.floor(w / 1.0)
      for (let i = 0; i < n; i++) {
        const p = (i - (n - 1) / 2) * 1.0
        const q = w / 2 - 0.55
        for (const [bx, bz] of [[p, q], [p, -q], [q, p], [-q, p]]) b.addM('kSolder', ball, mat(bx, balls * 0.5, bz, 0, 0, 0, 0.4, balls * 0.5, 0.4))
      }
      b.addM('nickelBrushed', G.rbox(lid, h, lid, 0.6), mat(0, balls + 0.7 + h / 2, 0))
      if (caps) for (let i = 0; i < Math.floor(lid / 2.4); i++) for (const s of [-1, 1]) b.addM('ceramic', G.box, mat((i - (Math.floor(lid / 2.4) - 1) / 2) * 2.4, balls + 0.7 + 0.25, s * (lid / 2 + (w - lid) / 4), 0, 0, 0, 0.7, 0.5, 1.2))
    })
    return y + balls + 0.7 + h
  }
  // SOT-23: a tiny transistor, three legs
  P.sot = (x, y, z, ry, s = 1, { name = null } = {}) => {
    b.at(x, y, z, ry, () => {
      b.box('epoxy', 0, 0.75 * s, 0, 2.9 * s, 1.0 * s, 1.6 * s)
      for (const [lx, lz] of [[-0.95, 1], [0.95, 1], [0, -1]]) {
        bs.base = b.base
        bs.box('kLead', lx * s, 0.3 * s, lz * 1.05 * s, 0.4 * s, 0.14 * s, 0.6 * s)
        bs.box('kPad', lx * s, 0.025, lz * 1.25 * s, 0.8 * s, 0.05, 0.9 * s)
        bs.base = new THREE.Matrix4()
      }
      if (name) P.laser(name, x, y + 1.27 * s, z, 0.5 * s, { ry })
    })
  }
  // an 0805-style passive: a body with tin end caps on gold pads
  P.passive = (x, y, z, ry, L, w, h, kind = 'ceramic') => {
    b.at(x, y, z, ry, () => {
      b.box(kind, 0, h / 2 + 0.04, 0, L * 0.64, h, w)
      for (const s of [-1, 1]) {
        b.box('kLead', s * L * 0.41, h / 2 + 0.04, 0, L * 0.18, h * 1.02, w * 1.02)
        bs.base = b.base
        bs.box('kPad', s * L * 0.42, 0.025, 0, L * 0.3, 0.05, w * 1.15)
        bs.base = new THREE.Matrix4()
      }
    })
  }
  // an electrolytic: rubber foot, clear-coated sleeve, vent cross on the alu top
  P.ecap = (x, y, z, r, h, { label: lab = null, sub = null, band = true, sleeve = 'kSleeve', lo = false } = {}) => {
    const cS = lo ? cyl12o : cyl32
    b.addM('rubber', lo ? cyl12o : cyl16, mat(x, y + 0.3, z, 0, 0, 0, r * 0.94, 0.6, r * 0.94))
    b.addM(sleeve, cS, mat(x, y + 0.6 + h / 2, z, 0, 0, 0, r, h, r))
    if (band) b.addM('kBand', new THREE.CylinderGeometry(r * 1.004, r * 1.004, h * 0.98, lo ? 4 : 8, 1, true, Math.PI * 0.85, Math.PI * 0.3), mat(x, y + 0.6 + h / 2, z))
    b.addM('kAlu', lo ? cyl12 : cyl32, mat(x, y + 0.6 + h + 0.1, z, 0, 0, 0, r * 0.93, 0.22, r * 0.93))
    for (const a of [0, Math.PI / 2]) b.box('epoxyMid', x, y + 0.6 + h + 0.22, z, r * 1.4, 0.04, 0.12, a + Math.PI / 4)
    bs.addM('kPad', lo ? disc12 : cyl32, mat(x, y + 0.02, z, 0, 0, 0, r + 0.45, lo ? 1 : 0.04, r + 0.45))
    if (lab) P.laser(lab, x, y + 0.6 + h * 0.6, z + r + 0.03, Math.min(1, r * 0.45), { face: 'wall', fg: '#c8ccd8' })
    if (sub) P.laser(sub, x, y + 0.6 + h * 0.45, z + r + 0.03, Math.min(0.6, r * 0.28), { face: 'wall', fg: '#c8ccd8' })
  }
  // a pin header (male), n pins in a row along x
  P.header = (x, y, z, ry, n, { pitch = 1.3, pinH = 3.2, rows = 1 } = {}) => {
    b.at(x, y, z, ry, () => {
      b.blk('plastic', 0, 0, 0, n * pitch, 1.0, rows * pitch)
      for (let i = 0; i < n; i++)
        for (let r = 0; r < rows; r++) b.blk('kPin', (i - (n - 1) / 2) * pitch, 0, (r - (rows - 1) / 2) * pitch, 0.32, pinH, 0.32)
    })
  }
  // a via: a gold annulus round a plugged (tented) barrel, never a pit
  P.via = (x, y, z, r = 0.6) => {
    bs.addM('kLead', new THREE.CircleGeometry(r, 16).rotateX(-Math.PI / 2), mat(x, y + 0.03, z))
    bs.addM('silk', new THREE.RingGeometry(r + 0.06, r + 0.16, 16).rotateX(-Math.PI / 2), mat(x, y + 0.03, z))
  }
  P.trace = (pts, y, w = 0.6) => pcbTrace(bs, 'maskGT', pts, y, w, 0.06)
  // QFN bracket fungus: flat parts jutting from a wall (local +z out of it), in a staggered shelf
  P.bracket = (x, y, z, ry, n, s = 1, seed = 1) => {
    b.at(x, y, z, ry, () => {
      for (let i = 0; i < n; i++) {
        const r = (q) => hash(seed * 7.7 + i * 3.1 + q)
        const w = s * (1.6 - i * 0.18) * (0.8 + 0.4 * r(1))
        const yy = 0.6 + i * 0.55 * s + r(2) * 0.2
        const xx = (r(3) - 0.5) * s * 1.4
        b.addM('epoxy', G.box, mat(xx, yy, w * 0.35, (r(4) - 0.5) * 0.4, 0, 0, w, 0.22 * s, w * 0.7))
        b.box('kLead', xx, yy, w * 0.7 + 0.02, w * 0.8, 0.12 * s, 0.06)
      }
    })
  }
  // laser marking on top of a part (name big, sub small)
  function label(name, sub, x, y, z, span, along = false) {
    if (!name && !sub) return
    const base = b.base.clone()
    const p = new THREE.Vector3(x, y, z).applyMatrix4(base)
    const q = new THREE.Quaternion()
    base.decompose(new THREE.Vector3(), q, new THREE.Vector3())
    const ry = new THREE.Euler().setFromQuaternion(q, 'YXZ').y
    const h = Math.max(0.5, Math.min(2.2, span * 0.16))
    if (name) P.laser(name, p.x, p.y, p.z - (sub ? h * 0.35 : 0), h, { ry: ry + (along ? 0 : 0) })
    if (sub) {
      const o = new THREE.Vector3(0, 0, h * 0.75).applyQuaternion(q)
      P.laser(sub, p.x + o.x, p.y, p.z + o.z + (name ? 0 : 0), h * 0.42, { ry })
    }
  }
  P.label = label
  return P
}
export { cyl8, cyl16, cyl32 }
