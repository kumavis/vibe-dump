// MOTHERBOARD TOWN, the Heights: the process chips (board/heights.js).
//
// Every plan building the grid found (heights.grid.js) becomes a tenement of
// parts that has grown on the card: a base package soldered to the card on its
// own leads (QFP, SOIC, DIP, PLCC or BGA), and stacked on it, package on
// package, the modules the process accreted as it ran: smaller chips on
// interposers and solder columns, offset and turned a little, topped now and
// then by a TO-can, a crystal, a heat sink or a capacitor. Each stands on the
// plan building's footprint and reaches about its height, so the scenes'
// skylines hold. Lit LED bands stand for windows; the plan's name plates come
// back as laser marking (name and PID).
//
//   buildChips(K, comps, grid, { names }) -> { units: [...] }  (each unit: { x, z, w, d, ry, top, front, name, pid, region })
//
// Static: one pcb Build per chunk (front / back), merged by material.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { G, mat, hash } from './kit.js'

// a rounded box with one-segment corners (108 triangles, not the pcb kit's 300)
const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))
const CYL = new Map()
const cyl = (n) => {
  if (!CYL.has(n)) CYL.set(n, new THREE.CylinderGeometry(1, 1, 1, n))
  return CYL.get(n)
}
const HEMI = new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2)

const PITCH = 6.4

// glow inks for the LED windows (HDR; only 'hot' reaches the bloom threshold)
export function heightsInks(M) {
  if (M.hInk) return
  // the LED inks share one unlit material: a float palette, picked per part by its UV
  const pal = new Float32Array(8 * 4)
  INK_COL.forEach((c, i) => pal.set([c[0], c[1], c[2], 1], i * 4))
  const tex = new THREE.DataTexture(pal, 8, 1, THREE.RGBAFormat, THREE.FloatType)
  tex.magFilter = tex.minFilter = THREE.NearestFilter
  tex.needsUpdate = true
  M.hInk = new THREE.MeshBasicMaterial({ map: tex })
  M.hInk.userData.glow = true
  M.hBody = new THREE.MeshPhysicalMaterial({ color: '#141518', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5 }) // moulded epoxy, a shade off M.epoxy
  M.hInter = new THREE.MeshPhysicalMaterial({ color: '#1f6e45', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2 }) // green interposer cards
  M.hTant = new THREE.MeshPhysicalMaterial({ color: '#9a7016', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 }) // tantalum caps
  M.hInterB = new THREE.MeshPhysicalMaterial({ color: '#183f82', roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.15 })
  // tinned leads: bright satin tin that does not mirror the navy and green round it into olive
  M.hLead = new THREE.MeshStandardMaterial({ color: '#d9d6cf', metalness: 0.7, roughness: 0.28, envMapIntensity: 1.6 })
  // kapton floors in the hero interiors (matte: no hot specular under the cast)
  M.hFloor = new THREE.MeshStandardMaterial({ color: '#7a4f1c', roughness: 0.86 })
  // the hero buildings' upper windows: the tenements' warm LED ink, a shade under it
  // (a panel of LED cells: dark seams on a 2 x 2 grid, so a big flat pane reads as a lit array)
  M.hWin = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.44, 0.12), map: cellTexture() })
  M.hWin.userData.glow = true
  // the street lamps' lens: warm translucent epoxy, lit from inside below the bloom threshold
  M.hLens = new THREE.MeshPhysicalMaterial({ color: '#c98a3c', emissive: new THREE.Color(0.9, 0.48, 0.16), emissiveIntensity: 0.22, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false })
  M.hLens.userData.noShadow = true
}
function cellTexture() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 32, 32)
  g.fillStyle = '#0b0b0d'
  g.fillRect(15, 0, 2, 32)
  g.fillRect(0, 15, 32, 2)
  for (let y = 4; y < 32; y += 8) g.fillRect(0, y, 32, 1) // the LED rows
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
// warm amber, cool blue, green, hot (blooms), a shut LED (dark glass)
const INK_COL = [[1.15, 0.52, 0.14], [0.32, 0.72, 1.1], [0.34, 1.05, 0.42], [2.6, 1.5, 0.6], [0.016, 0.017, 0.021]]
const INK = { hWarm: 0, hCool: 1, hGreen: 2, hHot: 3, hDim: 4 }
const INK_GEO = Object.fromEntries(
  Object.entries(INK).map(([k, i]) => {
    const g = new THREE.BoxGeometry(1, 1, 1)
    const uv = g.attributes.uv
    for (let v = 0; v < uv.count; v++) uv.setXY(v, (i + 0.5) / 8, 0.5)
    return [k, g]
  }),
)
// a Build whose box() draws the LED inks through the palette material
function inked(b) {
  const box0 = b.box.bind(b)
  b.box = (key, cx, cy, cz, w, h, d, ry = 0) => (key in INK ? b.addM('hInk', INK_GEO[key], mat(cx, cy, cz, ry, 0, 0, w, h, d)) : box0(key, cx, cy, cz, w, h, d, ry))
  return b
}
const INKS = ['hWarm', 'hWarm', 'hWarm', 'hCool', 'hGreen', 'hWarm', 'hDim', 'hDim']

export function buildChips(K, comps, grid, opts) {
  const { names, front: frontOf } = opts
  // leads stay out of the two-shots: none within 4 m of a dialogue mark (doors, desks, the scenes' stands)
  const quiet = opts.quiet || (() => true)
  const { M } = K
  heightsInks(M)
  // near: the streets the scenes walk (fine leads, solder fillets, labels); back: the town behind
  // one pair of builds (casting / not casting) for the whole card: two draw calls per material
  const near = { a: K.build({ shadows: true }), s: inked(K.build({ shadows: false })) }
  const back = near
  const units = []
  let nLabels = 0

  for (const cm of comps) {
    const W = cm.x1 - cm.x0
    const D = cm.z1 - cm.z0
    // tall and thin (works chimneys): a capacitor
    if (cm.area < 24 && cm.hMax > 9) {
      units.push(cap(cm))
      continue
    }
    const alongX = W >= D
    const L = alongX ? W : D
    const S = alongX ? D : W
    const n = L > S * 1.45 ? Math.max(1, Math.round(L / PITCH)) : 1
    for (let k = 0; k < n; k++) {
      // the slice, tightened to the cells the block really fills
      const a0 = (alongX ? cm.x0 : cm.z0) + (L * k) / n
      const a1 = a0 + L / n
      let s0 = Infinity
      let s1 = -Infinity
      const hs = []
      for (let a = a0 + 0.25; a < a1; a += 0.5)
        for (let s = (alongX ? cm.z0 : cm.x0) + 0.25; s < (alongX ? cm.z1 : cm.x1); s += 0.5) {
          const x = alongX ? a : s
          const z = alongX ? s : a
          if (grid.lab(x, z) !== cm.id) continue
          s0 = Math.min(s0, s - 0.25)
          s1 = Math.max(s1, s + 0.25)
          hs.push(grid.hAt(x, z))
        }
      if (hs.length < 8) continue
      hs.sort((p, q) => p - q)
      const h = hs[Math.floor(hs.length * 0.62)]
      const cx = alongX ? (a0 + a1) / 2 : (s0 + s1) / 2
      const cz = alongX ? (s0 + s1) / 2 : (a0 + a1) / 2
      const w = alongX ? a1 - a0 : s1 - s0 // x extent
      const d = alongX ? s1 - s0 : a1 - a0 // z extent
      const seed = Math.round(cx * 13.1 + cz * 7.7)
      // the front: the open side (the street), by where the plan stands lowest just outside
      const nm = names(cx, cz)
      const fr = nm.ry ?? (frontOf ? frontOf(cx, cz, w, d) : 0)
      units.push({ cx, cz, w, d, h, seed, front: fr, ...nm, comp: cm.id, terrace: n > 1 })
    }
  }

  // ---------------------------------------------------------------- build each unit
  for (const u of units) {
    if (u.cap) continue
    const isNear = u.cz > -142
    const B = isNear ? near : back
    tenement(B, u, isNear)
  }
  for (const u of units) if (u.cap) capacitor(u.cz > -142 ? near : back, u)
  // sheds and outhouses: small SMD parts (SOT-23, 1206 chips, tantalum caps)
  for (const sh of grid.sheds || []) smallPart(sh.cz > -142 ? near : back, sh)

  // Library Lane's book barrows: shared libraries, SOIC-8s on the lane's kerb
  for (const lb of opts.libs || []) {
    const gy = K.groundY(lb.x, lb.z)
    const B = near
    B.a.addM('hBody', RB(3.0, 1.0, 1.4, 0.12), mat(lb.x, gy + 0.35 + 0.5, lb.z))
    for (const sz of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = lb.x - 1.0 + i * 0.66
        B.s.box('hLead', x, gy + 0.62, lb.z + sz * 0.8, 0.3, 0.1, 0.24)
        B.s.box('hLead', x, gy + 0.35, lb.z + sz * 0.92, 0.3, 0.54, 0.1)
        B.s.box('hLead', x, gy + 0.06, lb.z + sz * 1.1, 0.3, 0.1, 0.4)
        B.s.box('gold', x, gy + 0.03, lb.z + sz * 1.15, 0.46, 0.06, 0.62)
      }
    B.s.addM('epoxyMid', cyl(8), mat(lb.x - 1.15, gy + 1.36, lb.z - 0.35, 0, 0, 0, 0.16, 0.02, 0.16))
    if (lb.label) K.laser(lb.label, lb.x, gy + 1.37, lb.z + 0.1, 0.42, { px: 44, fg: '#c3c5ca' })
  }

  function smallPart(B, sh) {
    const gy = K.groundY(sh.cx, sh.cz)
    const q = (p) => hash(sh.id * 3.17 + p * 11.3)
    const long = sh.w >= sh.d
    const ry = long ? 0 : Math.PI / 2
    const L = Math.max(sh.w, sh.d) - 0.6
    const Wd = Math.min(sh.w, sh.d) - 0.6
    const h = Math.min(2.6, Math.max(1.2, sh.h * 0.7))
    const k = q(1)
    B.a.at(sh.cx, gy, sh.cz, ry, () => {
      B.s.at(sh.cx, gy, sh.cz, ry, () => {
        if (k < 0.45) {
          // a 1206 chip: ceramic body, tinned end caps, on two pads
          B.a.addM('ceramic', RB(L * 0.62, h * 0.8, Wd, 0.08), mat(0, h * 0.4, 0))
          for (const sx of [-1, 1]) {
            B.a.addM('tin', RB(L * 0.2, h * 0.84, Wd * 1.02, 0.1), mat(sx * L * 0.4, h * 0.42, 0))
            B.s.box('gold', sx * L * 0.42, 0.03, 0, L * 0.3, 0.06, Wd * 1.2)
          }
          B.s.box('epoxy', 0, h * 0.8 + 0.01, 0, L * 0.5, 0.02, Wd * 0.85)
        } else if (k < 0.62) {
          // a tantalum cap: yellow moulding, a polarity band
          B.a.addM('hTant', RB(L * 0.8, h, Wd, 0.14), mat(0, h / 2 + 0.1, 0))
          B.s.box('epoxyMid', -L * 0.3, h + 0.11, 0, L * 0.1, 0.02, Wd * 0.85)
          for (const sx of [-1, 1]) {
            B.s.box('tin', sx * L * 0.42, 0.12, 0, L * 0.12, 0.24, Wd * 0.5)
            B.s.box('gold', sx * L * 0.44, 0.03, 0, L * 0.18, 0.06, Wd * 0.6)
          }
        } else {
          // a SOT-23: three gull legs, a lit slot (a tiny daemon)
          B.a.addM('hBody', RB(L * 0.7, h * 0.7, Wd * 0.6, 0.1), mat(0, 0.35 + h * 0.35, 0))
          for (const [lx, sz] of [[-L * 0.22, 1], [L * 0.22, 1], [0, -1]]) {
            B.s.box('hLead', lx, 0.35, sz * (Wd * 0.3 + 0.3), 0.36, 0.1, 0.6)
            B.s.box('hLead', lx, 0.1, sz * (Wd * 0.3 + 0.6), 0.36, 0.12, 0.5)
            B.s.box('gold', lx, 0.03, sz * (Wd * 0.3 + 0.65), 0.6, 0.06, 0.8)
          }
          B.s.box(q(2) < 0.6 ? 'hWarm' : 'hGreen', 0, 0.35 + h * 0.4, Wd * 0.3 + 0.015, Math.min(1.2, L * 0.4), 0.35, 0.03)
        }
      })
    })
  }

  // a hero building the plan keeps (the interiors the scenes shoot): its leads
  // along the base (not at doors, not against a neighbour), a pin-1 dimple, and
  // modules accreted on its roof. box: [x0, x1, z0, z1] round the building.
  function dressHero(box, { doors = [], seed = 1, mods = 2, front = 0, label = null } = {}) {
    const [bx0, bx1, bz0, bz1] = box
    let x0 = Infinity
    let x1 = -Infinity
    let z0 = Infinity
    let z1 = -Infinity
    const hs = []
    for (let z = bz0 + 0.25; z < bz1; z += 0.5)
      for (let x = bx0 + 0.25; x < bx1; x += 0.5) {
        const h = grid.hAt(x, z)
        if (h < 3.8) continue
        x0 = Math.min(x0, x - 0.25)
        x1 = Math.max(x1, x + 0.25)
        z0 = Math.min(z0, z - 0.25)
        z1 = Math.max(z1, z + 0.25)
        hs.push(h)
      }
    if (!hs.length) return null
    hs.sort((a, b) => a - b)
    const top = hs[Math.floor(hs.length * 0.8)]
    const cx = (x0 + x1) / 2
    const cz = (z0 + z1) / 2
    const gy = K.groundY(cx, cz)
    const B = near
    // leads, face by face
    const faces = [
      [x0, z1, x1, z1, 0, 1],
      [x1, z1, x1, z0, 1, 0],
      [x1, z0, x0, z0, 0, -1],
      [x0, z0, x0, z1, -1, 0],
    ]
    for (const [ax, az, bx, bz, nx, nz] of faces) {
      if (nz > 0.5) continue // the fronts: the scenes look in through them
      const Lf = Math.hypot(bx - ax, bz - az)
      const n = Math.floor((Lf - 1.2) / 1.27)
      for (let i = 0; i < n; i++) {
        const t = (0.6 + 1.27 * (i + 0.5) + (Lf - 1.2 - 1.27 * n) / 2) / Lf
        const x = ax + (bx - ax) * t
        const z = az + (bz - az) * t
        // against a neighbour: no lead
        if (grid.hAt(x + nx * 1.2, z + nz * 1.2) > 2.5) continue
        if (doors.some((d) => Math.hypot(d.x - x, d.z - z) < 2.0)) continue
        if (!quiet(x + nx * 0.6, z + nz * 0.6)) continue
        const ry = Math.atan2(nx, nz)
        B.s.at(x, gy, z, ry, () => {
          B.s.box('hLead', 0, 0.9, 0.12, 0.48, 0.12, 0.3)
          B.s.box('hLead', 0, 0.48, 0.3, 0.48, 0.84, 0.12)
          B.s.box('hLead', 0, 0.08, 0.75, 0.48, 0.12, 0.9)
          B.s.box('gold', 0, 0.03, 0.85, 0.8, 0.06, 1.3)
          B.s.box('solder', 0, 0.1, 1.2, 0.36, 0.16, 0.34)
        })
      }
    }
    // modules accreted on the roof
    const u = { cx, cz, seed, gy }
    let y = gy + top
    let mw = (x1 - x0) * 0.7
    let md = (z1 - z0) * 0.7
    let ox = 0
    let oz = 0
    for (let k = 0; k < mods; k++) {
      const q = (p) => hash(seed * 1.37 + k * 7.1 + p * 3.3)
      const sw = mw * (0.68 + 0.25 * q(1))
      const sd = md * (0.68 + 0.25 * q(2))
      const nx = ox + (q(3) - 0.5) * (mw - sw) * 0.8
      const nz = oz + (q(4) - 0.5) * (md - sd) * 0.8
      const turn = (q(5) - 0.5) * 0.24
      const ph = 0.6
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.s.box('solder', cx + nx + sx * (sw / 2), y + ph / 2 - 0.6, cz + nz + sz * (sd / 2), 0.34, ph + 1.2, 0.34, turn)
      B.a.box(k % 2 ? 'hInterB' : 'hInter', cx + nx, y + ph + 0.11, cz + nz, sw + 0.6, 0.22, sd + 0.6, turn)
      y += ph + 0.22
      const mh = 1.6 + 1.2 * q(6)
      B.a.addM(k === mods - 1 && q(7) < 0.4 ? 'ceramic' : 'hBody', RB(sw, mh, sd, 0.16), mat(cx + nx, y + mh / 2, cz + nz, turn))
      B.s.box(q(8) < 0.5 ? 'hWarm' : 'hCool', cx + nx + Math.sin(turn + front) * (sd / 2 + 0.02), y + mh * 0.55, cz + nz + Math.cos(turn + front) * (sd / 2 + 0.02), Math.min(2.4, sw - 0.6), 0.4, 0.03, turn + front)
      // the process's name, laser-marked on the top module's face (the plan's enamel plate, in the board's hand)
      if (label && k === mods - 1) K.laser(label, cx + nx + Math.sin(turn + front) * (sd / 2 + 0.03), y + mh * 0.24, cz + nz + Math.cos(turn + front) * (sd / 2 + 0.03), 0.42, { face: 'wall', px: 44, fg: '#c3c5ca', ry: turn + front })
      y += mh
      mw = sw
      md = sd
      ox = nx
      oz = nz
    }
    // pin 1: the dimple on the roof's front-left corner (the side the wides see)
    B.s.addM('epoxyMid', cyl(12), mat(x0 + 0.9, gy + top + 0.02, z1 - 0.9, 0, 0, 0, 0.45, 0.02, 0.45))
    return { x0, x1, z0, z1, top: gy + top, roof: y, cx: cx + ox, cz: cz + oz, w: mw, d: md }
  }

  // ---------------------------------------------------------------- parts
  function cap(cm) {
    return { cap: true, cx: (cm.x0 + cm.x1) / 2, cz: (cm.z0 + cm.z1) / 2, r: Math.max(1.4, Math.min(cm.x1 - cm.x0, cm.z1 - cm.z0) / 2 + 0.3), h: cm.hMax, seed: cm.id }
  }
  function capacitor(B, u) {
    const gy = K.groundY(u.cx, u.cz)
    const { cx, cz, r, h } = u
    B.a.addM('rubber', cyl(16), mat(cx, gy + 0.35, cz, 0, 0, 0, r * 0.94, 0.7, r * 0.94))
    B.a.addM('sleeve', cyl(16), mat(cx, gy + 0.7 + (h - 0.9) / 2, cz, 0, 0, 0, r, h - 0.9, r))
    B.a.addM('sleeveBand', new THREE.CylinderGeometry(r * 1.004, r * 1.004, (h - 0.9) * 0.98, 8, 1, true, Math.PI * 0.85, Math.PI * 0.3), mat(cx, gy + 0.7 + (h - 0.9) / 2, cz))
    B.a.addM('alu', cyl(16), mat(cx, gy + h - 0.1, cz, 0, 0, 0, r * 0.93, 0.26, r * 0.93))
    for (const a of [0, Math.PI / 3, -Math.PI / 3]) B.s.box('epoxyMid', cx, gy + h + 0.04, cz, r * 1.5, 0.04, 0.12, a)
    B.s.addM('gold', cyl(16), mat(cx, gy + 0.03, cz, 0, 0, 0, r + 0.5, 0.06, r + 0.5))
  }

  // a stacked tenement: base package on the card, modules accreted on top
  function tenement(B, u, isNear) {
    const gy = K.groundY(u.cx, u.cz)
    const r = (q) => hash(u.seed * 0.731 + q * 17.13)
    // local frame: +z is the front (the street); w across, d deep
    const ry = u.front
    const turned = Math.abs(Math.sin(ry)) > 0.5
    const Wd = turned ? u.d : u.w
    const Dd = turned ? u.w : u.d
    const bw = Math.max(2.4, Wd - 1.5)
    const bd = Math.max(2.4, Dd - 1.5)
    const kinds = bw > bd * 1.5 || bd > bw * 1.5 || u.terrace ? ['soic', 'dip', 'soic', 'bga'] : ['qfp', 'plcc', 'qfp', 'bga', 'dip']
    const kind = kinds[Math.floor(r(1) * kinds.length)]
    const target = Math.max(4, u.h)
    const lift = kind === 'dip' ? 0.9 : kind === 'bga' ? 0.7 : 0.45
    const hb = Math.min(5.2, Math.max(2.6, target * (0.34 + 0.12 * r(2))))
    B.a.at(u.cx, gy, u.cz, ry, () => {
      B.s.at(u.cx, gy, u.cz, ry, () => {
        // ---- the base package
        if (isNear) B.a.addM('hBody', RB(bw, hb, bd, 0.22), mat(0, lift + hb / 2, 0))
        else B.a.box('hBody', 0, lift + hb / 2, 0, bw, hb, bd)
        leads(B, kind, bw, bd, lift, hb, isNear, r(3), (lx, lz) => quiet(u.cx + Math.cos(ry) * lx + Math.sin(ry) * lz, u.cz - Math.sin(ry) * lx + Math.cos(ry) * lz))
        // a status LED (0805) on the top front corner: the process's state, in its colour
        B.s.box(u.owner === 'cron' ? 'hHot' : r(5) < 0.5 ? 'hGreen' : r(5) < 0.8 ? 'hCool' : 'hWarm', bw / 2 - 0.7, lift + hb + 0.12, bd / 2 - 0.5, 0.5, 0.24, 0.3)
        // pin-1 dimple and laser marking on the front
        B.s.addM('epoxyMid', cyl(12), mat(-bw / 2 + 0.9, lift + hb + 0.005, -bd / 2 + 0.9, 0, 0, 0, 0.45, 0.02, 0.45))
        // LED windows: a band (or two) on the front and back faces
        const ink = INKS[Math.floor(r(4) * INKS.length)]
        const nb = Math.max(1, Math.floor((bw - 1.2) / 1.7))
        const rows = hb > 4 ? 2 : 1
        for (const side of [1, -1])
          for (let row = 0; row < rows; row++)
            for (let i = 0; i < nb; i++) {
              const x = -bw / 2 + 0.6 + (i + 0.5) * ((bw - 1.2) / nb)
              if (side > 0 && u.door && Math.abs(x - u.doorX * bw) < 1.1 && row === 0) continue
              const lit = hash(u.seed + i * 3.1 + row * 7 + side) < 0.72
              const key = lit ? (hash(u.seed * 1.3 + i + row) < 0.08 ? 'hHot' : ink === 'hDim' ? 'hWarm' : ink) : 'hDim'
              B.s.box(key, x, lift + hb * (rows === 2 ? (row ? 0.74 : 0.36) : 0.58), side * (bd / 2 + 0.015), 0.95, 0.55, 0.03)
            }
        // the door (only where the scenes walk)
        if (u.door) door(B, u.doorX * bw, lift - 0.45, bd / 2)
        if (u.name && isNear && nLabels < 70) {
          nLabels++
          const o = bd / 2 + 0.03
          const lx = u.door ? -u.doorX * bw * 0.6 : 0
          const ly = gy + lift + hb * (rows === 2 ? 0.55 : 0.86)
          K.laser(u.pid ? `${u.name}  ·  ${u.pid}` : u.name, u.cx + Math.sin(ry) * o + Math.cos(ry) * lx, ly, u.cz + Math.cos(ry) * o - Math.sin(ry) * lx, 0.5, { face: 'wall', px: 44, fg: '#c3c5ca', ry })
        }
        // ---- the accreted modules
        let y = lift + hb
        let mw = bw
        let md = bd
        let ox = 0
        let oz = 0
        let k = 0
        while (y < target - 1.2 && k < 6) {
          k++
          const q = (p) => r(10 + k * 7 + p)
          const sw = mw * (0.62 + 0.3 * q(1))
          const sd = md * (0.62 + 0.3 * q(2))
          if (sw < 1.6 || sd < 1.6) break
          const nx = ox + (q(3) - 0.5) * (mw - sw) * 0.9
          const nz = oz + (q(4) - 0.5) * (md - sd) * 0.9
          const turn = (q(5) - 0.5) * 0.3
          // interposer: a thin card on solder columns
          const ph = 0.55 + 0.4 * q(6)
          const iw = Math.min(mw, sw + 0.7)
          const id = Math.min(md, sd + 0.7)
          for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.s.box('solder', nx + sx * (iw / 2 - 0.35), y + ph / 2, nz + sz * (id / 2 - 0.35), 0.32, ph, 0.32, turn)
          B.a.box(q(7) < 0.55 ? 'hInter' : 'hInterB', nx, y + ph + 0.11, nz, iw, 0.22, id, turn)
          y += ph + 0.22
          const left = target - y
          const top = left < 3.4 || k >= 5
          const mh = Math.min(left, 1.5 + 1.8 * q(8))
          if (top && q(9) < 0.55) {
            topper(B, nx, y, nz, Math.min(sw, sd), Math.max(1.5, Math.min(left + 1, 4.5)), q(10), isNear)
            y += 3
            break
          }
          const moduleKind = q(11) < 0.14 ? 'ceramic' : 'hBody'
          B.a.box(moduleKind, nx, y + mh / 2, nz, sw, mh, sd, turn)
          // short gull legs down to the interposer on the long sides
          if (isNear && moduleKind === 'hBody') {
            const nl = Math.max(2, Math.floor(sw / 1.3))
            for (const side of [1, -1])
              for (let i = 0; i < nl; i++) {
                const lx = -sw / 2 + (i + 0.5) * (sw / nl)
                const c = Math.cos(turn)
                const s = Math.sin(turn)
                const px = nx + c * lx + s * side * (sd / 2 + 0.18)
                const pz = nz - s * lx + c * side * (sd / 2 + 0.18)
                B.s.box('hLead', px, y + 0.14, pz, 0.42, 0.12, 0.4, turn)
              }
          }
          // a lit slot or two
          if (q(12) < 0.7 && mh > 1.4) {
            const c = Math.cos(turn)
            const s = Math.sin(turn)
            const ws = Math.min(sw - 0.8, 2.6)
            B.s.box(q(13) < 0.75 ? ink === 'hDim' ? 'hWarm' : ink : 'hDim', nx + s * (sd / 2 + 0.015), y + mh * 0.55, nz + c * (sd / 2 + 0.015), ws, 0.45, 0.03, turn)
          }
          y += mh
          mw = sw
          md = sd
          ox = nx
          oz = nz
        }
        u.top = gy + y
        u.topX = ox
        u.topZ = oz
        u.topW = mw
        u.topD = md
      })
    })
    u.ry = ry
    u.bw = bw
    u.bd = bd
    u.hb = hb
    u.lift = lift
    u.gy = gy
  }

  function leads(B, kind, bw, bd, lift, hb, isNear, rr, ok = () => true) {
    const pitch = isNear ? 1.27 : 2.2
    let sides = kind === 'qfp' || kind === 'plcc' ? [0, 1, 2, 3] : [0, 2] // 0:+z (the street) 1:+x 2:-z 3:-x; two-sided parts lead to the street and the back, never into a party wall
    if (!isNear) sides = sides.filter((s) => s === 0 || s === 1).slice(0, 1) // the town behind: one row, toward the lens
    if (kind === 'bga') {
      // a ball grid under the body: the outer ring shows
      const nx = Math.max(2, Math.floor(bw / 1.1))
      const nz = Math.max(2, Math.floor(bd / 1.1))
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          if (i > 0 && j > 0 && i < nx - 1 && j < nz - 1) continue
          const x = -bw / 2 + 0.55 + (i * (bw - 1.1)) / (nx - 1)
          const z = -bd / 2 + 0.55 + (j * (bd - 1.1)) / (nz - 1)
          B.s.addM('solder', cyl(6), mat(x, lift / 2, z, 0, 0, 0, 0.32, lift, 0.32))
        }
      B.a.box('hInter', 0, lift - 0.12, 0, bw + 0.2, 0.24, bd + 0.2)
      return
    }
    for (const sd of sides) {
      const along = sd % 2 === 0 ? bw : bd
      const half = sd % 2 === 0 ? bd / 2 : bw / 2
      const n = Math.max(2, Math.floor((along - 1.0) / pitch))
      const a = (sd * Math.PI) / 2
      const c = Math.cos(a)
      const s = Math.sin(a)
      // local lead frame: out = (s, c) in (x, z)
      for (let i = 0; i < n; i++) {
        const t = -((n - 1) * pitch) / 2 + i * pitch
        if (!ok(s * (half + 0.6) + c * t, c * (half + 0.6) - s * t)) continue
        const P = (o, ty, w, h, dout) => {
          // o: distance out from the body face; along t
          const x = s * (half + o) + c * t
          const z = c * (half + o) - s * t
          return [x, z]
        }
        if (kind === 'dip') {
          const [x1, z1] = P(0.3)
          B.s.box('hLead', x1, lift + 0.6, z1, sd % 2 ? 0.6 : 0.48, 0.12, sd % 2 ? 0.48 : 0.6)
          const [x2, z2] = P(0.62)
          B.s.box('hLead', x2, (lift + 0.6) / 2, z2, sd % 2 ? 0.12 : 0.3, lift + 0.6, sd % 2 ? 0.3 : 0.12)
          if (isNear) B.s.addM('solder', cyl(8), mat(x2, 0.2, z2, 0, 0, 0, 0.45, 0.4, 0.45))
          B.s.addM('gold', cyl(8), mat(x2, 0.03, z2, 0, 0, 0, 0.75, 0.06, 0.75))
        } else if (kind === 'plcc') {
          // J-lead: down the face and tucked under
          const [x1, z1] = P(0.12)
          B.s.box('hLead', x1, (lift + 0.9) / 2, z1, sd % 2 ? 0.12 : 0.48, lift + 0.9, sd % 2 ? 0.48 : 0.12)
          const [x3, z3] = P(0.1)
          B.s.box('gold', x3, 0.03, z3, sd % 2 ? 1.0 : 0.75, 0.06, sd % 2 ? 0.75 : 1.0)
        } else {
          // gull wing: out of the body, down, out along the pad
          // the knee sits a fixed 0.9 m up whatever the body's height: a lead, not a post
          const y1 = lift + 0.9
          const [x1, z1] = P(0.2)
          B.s.box('hLead', x1, y1, z1, sd % 2 ? 0.44 : 0.48, 0.12, sd % 2 ? 0.48 : 0.44)
          const [x2, z2] = P(0.42)
          B.s.box('hLead', x2, (y1 + 0.06) / 2, z2, sd % 2 ? 0.12 : 0.48, y1 - 0.06, sd % 2 ? 0.48 : 0.12)
          const [x3, z3] = P(0.85)
          B.s.box('hLead', x3, 0.08, z3, sd % 2 ? 0.9 : 0.48, 0.12, sd % 2 ? 0.48 : 0.9)
          const [x4, z4] = P(0.95)
          B.s.box('gold', x4, 0.03, z4, sd % 2 ? 1.4 : 0.8, 0.06, sd % 2 ? 0.8 : 1.4)
          if (isNear) {
            const [x5, z5] = P(1.25)
            B.s.box('solder', x5, 0.1, z5, sd % 2 ? 0.34 : 0.36, 0.16, sd % 2 ? 0.36 : 0.34)
          }
        }
      }
    }
  }

  function door(B, x, y, z) {
    B.s.box('dark', x, y + 1.25, z + 0.02, 1.3, 2.5, 0.1)
    B.s.box('gold', x - 0.73, y + 1.25, z + 0.06, 0.16, 2.58, 0.14)
    B.s.box('gold', x + 0.73, y + 1.25, z + 0.06, 0.16, 2.58, 0.14)
    B.s.box('gold', x, y + 2.58, z + 0.06, 1.62, 0.16, 0.14)
    B.s.box('hWarm', x, y + 1.0, z - 0.01, 1.1, 1.7, 0.05)
    B.s.box('hHot', x, y + 3.0, z + 0.12, 0.42, 0.2, 0.2)
  }

  // what a stack ends in: a TO-can, a crystal, a finned sink, a little electrolytic
  function topper(B, x, y, z, s, h, q, isNear) {
    if (q < 0.3) {
      const r = Math.min(1.6, s * 0.36)
      B.a.addM('nickelBrushed', cyl(16), mat(x, y + 0.1, z, 0, 0, 0, r * 1.18, 0.2, r * 1.18))
      B.a.addM('nickelBrushed', cyl(16), mat(x, y + 0.2 + h * 0.35, z, 0, 0, 0, r, h * 0.7, r))
      B.a.addM('nickelBrushed', HEMI, mat(x, y + 0.2 + h * 0.7, z, 0, 0, 0, r, r * 0.45, r))
    } else if (q < 0.5) {
      // HC-49 crystal: an oval can
      const r = Math.min(1.2, s * 0.26)
      B.a.addM('nickel', cyl(16), mat(x, y + h * 0.45, z, 0, 0, 0, r * 2, h * 0.9, r))
      B.s.box('tin', x, y + 0.08, z, r * 4.4, 0.16, r * 2.2)
    } else if (q < 0.8) {
      // a finned heat sink
      const w = Math.min(4.5, s * 0.85)
      B.a.box('alu', x, y + 0.2, z, w, 0.4, w)
      const nf = isNear ? 7 : 4
      for (let i = 0; i < nf; i++) B.a.box('alu', x - w / 2 + (i + 0.5) * (w / nf), y + 0.4 + h * 0.4, z, 0.18, h * 0.8, w)
    } else {
      const r = Math.min(1.5, s * 0.32)
      B.a.addM('sleeve', cyl(16), mat(x, y + h * 0.45, z, 0, 0, 0, r, h * 0.9, r))
      B.a.addM('alu', cyl(16), mat(x, y + h * 0.92, z, 0, 0, 0, r * 0.93, 0.18, r * 0.93))
    }
  }
  return { units, labels: () => nLabels, dressHero }
}
