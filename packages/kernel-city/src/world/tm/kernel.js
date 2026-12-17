// Text Mode film city: THE KERNEL — the cliff (the syscall table itself), the
// Undercliff terraces (y = 15 for z -64..18 and y = 6 for z 18..90: the
// Syscall Concourse, VFS Plaza and Pip's /proc kiosk, the Page Cache, the
// Allotments, the Scheduler's Theatre, the Clock Tower and its ring-buffer
// band, Task Hall, the Signal Post, TTY Switch, IPC Tubes, Socket Exchange,
// the Guild Hall) and the harbour (quay y = 1, the sea, nvme0, the IRQ bells,
// the boot lighthouse). DESIGN §2; the take's legend: "the black console
// under the cliff, paved with the kernel's own symbol table (kallsyms) in dim
// ink; paths drawn as tree output across VFS Plaza, a giant extruded '/' on a
// dentry plate, Pip's /proc pigeonholes and the ring-buffer printer beside
// it"; harbour: "a sea of ≈ cells; nvme0 a hull of block glyphs carrying LBA
// containers, eth0 a tug, the boot lighthouse a blinking cursor".
//
// Every building stands on the default city's footprint (city/under.js,
// cliff.js, harbour.js), so every scene camera, walk path and anchor works
// unchanged; each part drops the cell skin where it built its own:
//
//   kernel.cliff.js    the syscall-table face, shafts, dmesg ticker, the
//                      concourse floor and landings, the departures board
//   kernel.clock.js    the Clock Tower drum (SCHEDULER), live CLOCK panel
//   kernel.plaza.js    VFS Plaza (tree floor, the '/' on its dentry plate,
//                      the turnstiles), /dev/null, Pip's /proc kiosk, the
//                      ring-buffer printer, the Signal Post
//   kernel.harbour.js  the ≈ sea, nvme0, the boot lighthouse
//   kernel.halls.js    hall fronts as TUI windows (ps, fork, who, kthreadd,
//                      /proc/interrupts, ss) with drop shadows
//   kernel.kit.js      drop boxes, frames, TUI blocks, drop shadows, floors
//
// Everything else under the lip is the cell skin plus the plan's twins.
import * as THREE from 'three'
import { CellAtlas, R0, VGA, quantMaterial, skinGeometry } from './kit.js'
import { kernelKit } from './kernel.kit.js'
import { buildCliff, kallsymsRow } from './kernel.cliff.js'
import { buildClock } from './kernel.clock.js'
import { buildHarbour } from './kernel.harbour.js'
import { buildPlaza } from './kernel.plaza.js'
import { buildHalls } from './kernel.halls.js'
import { buildRisers, buildPneumatic } from './kernel.walls.js'
import { cylWall } from './kernel.clock.js'

export function buildKernel(K) {
  const { Y, Z, plan } = K
  const S = K.sheet('kernel', 256, 256)
  const k = kernelKit(K, S)
  const XW = 212

  const parts = {
    cliff: buildCliff(K, k),
    clock: buildClock(K, S, k),
    plaza: buildPlaza(K, S, k),
    harbour: buildHarbour(K, S, k),
    halls: buildHalls(K, S, k),
  }
  parts.pneumatic = buildPneumatic(K, S, k)

  // ---------------------------------------------------------------- the console floor: kallsyms in dim ink
  {
    const at = new CellAtlas(128, 48)
    const s = at.alloc(128, 48, 0)
    s.fill(' ', 'K', 'k')
    for (let r = 0; r < s.rows; r++) kallsymsRow(s, r)
    const tex = at.texture(THREE, R0, { repeat: true })
    const mat = new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
    mat.toneMapped = false
    const floor = (z0, z1, y) => {
      const g = new THREE.PlaneGeometry(2 * XW, z1 - z0)
      g.rotateX(-Math.PI / 2)
      // 0.6 x 1.2 m cells
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * XW) / (128 * 0.6), (uv.getY(i) * (z1 - z0)) / (48 * 1.2))
      const m = new THREE.Mesh(g, mat)
      m.position.set(0, y + 0.012, (z0 + z1) / 2)
      m.name = 'tm:kallsyms'
      K.root.add(m)
    }
    // the concourse (z -64..-47) has its own floor (kernel.cliff.js)
    floor(-47, Z.step, Y.upper)
    floor(Z.step, Z.quay, Y.lower)
  }

  // ---------------------------------------------------------------- the ring buffer band: a dmesg ticker
  // The plan's band (city/ring.js) keeps printing the tape onto its canvas and
  // turning; this twin reads that canvas through the console: blue band,
  // fresh ink bright white, timestamps, older ink and the edge rules cyan,
  // read-mode marks a yellow underline (their pale wash stays band), an
  // error line red. ring.js's till roll: paper #E4D6AE with faint brown
  // fibres and tone, ink #1E1610 (alpha ~0.9 fresh, ~0.45 faded), stamps
  // #7A5A2A, marks rgba(232,186,88,.32) over a #A8721E underline, edge rules
  // #A88E62. The canvas blends in sRGB, so the `from` inks are mixed there
  // (mixS); every other ink on the roll lands on one of these seven.
  {
    const band = plan.find('ring-buffer')
    if (band?.material?.map) {
      K.claim('ring-buffer')
      const srgb = (h) => new THREE.Color(h).convertLinearToSRGB()
      const mixS = (a, b, t) => srgb(a).lerp(srgb(b), t).convertSRGBToLinear()
      const P = '#E4D6AE'
      const m = new THREE.Mesh(
        band.geometry,
        quantMaterial(band.material.map, {
          from: [new THREE.Color(P), mixS(P, '#6E502D', 0.08), mixS(P, '#1E1610', 0.91), mixS(P, '#1E1610', 0.455), mixS(P, '#7A5A2A', 0.455), new THREE.Color('#A8721E'), mixS(P, '#C8191E', 0.91)],
          to: [VGA.b, VGA.b, VGA.W, VGA.C, VGA.C, VGA.Y, VGA.R],
        }),
      )
      m.name = 'tm:ring-buffer'
      const grp = new THREE.Group()
      grp.add(m)
      K.root.add(grp)
      K.onSync(() => {
        const p = band.parent
        grp.position.copy(p.position)
        grp.quaternion.copy(p.quaternion)
        grp.visible = p.visible && band.visible
      })
    }
    // the band's brass guide rails, the print-head carriage and the enamel
    // plates (ring-buffer:fittings / :plates) are drawn here in cells instead
    // of mirrored; the head's inspection lamp (ring-buffer:lamp, an HDR globe
    // that bloomed) is not drawn
    K.claim((o) => /^ring-buffer:/.test(o.name))
    buildRingFittings(K, S, k)
  }

  // ---------------------------------------------------------------- the pneumatic stations' glass: not drawn
  // (cliff.js tube-glass: every lift's glass shaft, the arcade canopy and the
  // ext4 gauge's crystal, a 10 % grey veil when mirrored; the lifts are cursor
  // cages and the pneumatic line is kernel.walls.js)
  K.claim('tube-glass')
  // the Undercliff's turning clockwork (under.js under:spin: gears, flywheels,
  // the governor, dial hands): brass and iron detail like the statics the
  // kernel skin skips, so it goes with them
  K.claim('under:spin')

  kernelSkin(K, k.dropFn, S)
  return parts
}

// The kernel's cell skin: K.skin's pass (tm/city.js) with the kernel's own
// inks. Teal walls (the paper kernel's colour) become the take's kernel
// blocks: black windows framed in cyan box lines on the black console; deep
// teal goes dark ░; pink (dirty pages, the OOM desk's roof, the trolley's
// load) is a *marked* thing here, not an error, so it prints yellow — the red
// accent stays for deleted / error / privilege. The concourse arcade keeps
// its cyan arches (its faces don't pair into clean frames).
const _e1 = new THREE.Vector3()
const _e2 = new THREE.Vector3()
function kernelSkin(K, drop, S) {
  const keepC = (c) => K.regionOf(c) === 'kernel' && !drop(c)
  const arcade = (c) => Math.abs(c.z + 47.6) < 0.5 && c.y < K.Y.upper + 8.2
  const role = (tri) => {
    const top = tri.n.y > 0.85
    if (tri.ink === 'pink') return top ? ['y', 'Y', '░'] : ['y', 'Y', ' ']
    if (arcade(tri.center)) return null
    if (tri.ink === 'teal' && !top) return tri.shade < 0.8 ? ['k', 'c', '░'] : ['k', 'C', ' ']
    if (tri.ink === 'tealDeep' && !top) return ['k', 'c', '░']
    return null
  }
  // the clockwork plan's fine detail (iron, brass, lamps, beacons, glass,
  // silhouettes) is not skinned: a cell grid on a 5 cm rail is noise, and it
  // is most of the district's triangles. On the painted 'kernel' surface the
  // same goes for slivers (the Ring 0 collar round every lift station mouth,
  // a 5 cm tube): a triangle under 0.02 m² with an edge under 0.15 m.
  const DETAIL = /^(iron|brass|lamp|beacon|glass|sil)/
  const sliver = (tri) => {
    const ab = tri.a.distanceTo(tri.b)
    const bc = tri.b.distanceTo(tri.c)
    const ca = tri.c.distanceTo(tri.a)
    if (Math.min(ab, bc, ca) >= 0.15) return false
    _e1.subVectors(tri.b, tri.a)
    _e2.subVectors(tri.c, tri.a)
    return 0.5 * _e1.cross(_e2).length() < 0.02
  }
  const made = []
  const cuts = []
  for (const st of K.plan.statics) {
    const mat = st.mat
    if (DETAIL.test(mat)) continue
    // the terrace risers and flanks: a hexdump on black (kernel.walls.js)
    if (/^cut/.test(mat)) {
      const g = K.filterTris(st.geometry, keepC)
      if (g) cuts.push(g)
      continue
    }
    if (/^text/.test(mat)) {
      const g = K.filterTris(st.geometry, keepC)
      if (!g) continue
      const m = new THREE.Mesh(g, K.quantFor(st.material.map, THREE.FrontSide))
      m.userData.mat = mat
      made.push(m)
      continue
    }
    if (/^glow|outline/.test(mat)) continue
    // the clockwork's sashes are windows too
    const win = /^(win|sash)/.test(mat)
    const thin = mat === 'kernel'
    // natural brick and slate are vertex-coloured white (the texture carried
    // the colour), which would skin as bright white walls and roofs that
    // bloom: under the cliff a brick wall is a kernel block like the old teal
    // paint, and a slate roof dark grey
    const light = (tri) => tri.ink === 'white' || tri.ink === 'paper' || tri.ink === 'lamp'
    let r = role
    if (/^brick/.test(mat)) r = (tri) => (tri.n.y > 0.85 ? null : tri.shade < 0.8 ? ['k', 'c', '░'] : ['k', 'C', ' '])
    else if (/^slate/.test(mat)) r = (tri) => (light(tri) ? ['K', 'w', '░'] : role(tri))
    const opts = { keep: (tri) => keepC(tri.center, tri) && !(thin && sliver(tri)), window: win, role: win ? null : r }
    if (/^ink/.test(mat)) opts.defaultInk = 'navy'
    const g = skinGeometry(st.geometry, opts)
    if (!g.attributes.position.count) continue
    const m = new THREE.Mesh(g, K.skinMat)
    m.userData.mat = mat // the plan material it skins (probes)
    made.push(m)
  }
  for (const m of made) {
    m.name = 'tm:skin:kernel'
    m.matrixAutoUpdate = false
    K.root.add(m)
  }
  buildRisers(K, cuts, S)
  return made
}

// The ring buffer's hardware in cells (city/ring.js geometry, same numbers):
// the two guide rails round the band (r 6.23, y 26 ± 0.735), the print-head
// carriage (two housings over and under the tape, the yoke rods either side
// of the slot being typed, 'printk' on the lower housing) at HEAD + 0.012 rad
// right of the drum's south face, and the curved KERNEL RING BUFFER plate
// under the band. All static: the band turns, the head stays.
function buildRingFittings(K, S, k) {
  const CX = 40
  const CY = 26
  const CZ = -38
  const R = 6.2
  const H = 1.4
  const TH = 0.32 + 0.012
  // the rails: a thin W-over-K strip each
  const rail = S.scr(2 * Math.PI * 6.23, 0.08, 0.4, 0.08, (s) => s.fill('▀', 'W', 'K'))
  for (const sy of [-1, 1]) {
    const y = CY + sy * (H / 2 + 0.035)
    cylWall(S.G, CX, CZ, 6.23, y - 0.04, y + 0.04, 96, rail)
  }
  // the carriage, in the head's frame (local +z out from the drum)
  const Fr = k.F(CX + Math.sin(TH) * R, CY, CZ + Math.cos(TH) * R, TH)
  const housing = S.scr(0.64, 0.4, 0.08, 0.16, (s) => {
    s.fill('▓', 'K', 'k')
    s.fill('═', 'w', 'K', 0, Math.floor(s.rows / 2), s.cols, 1)
  })
  const side = S.scr(0.4, 0.4, 0.1, 0.2, (s) => s.fill('▒', 'K', 'k'))
  for (const sy of [-1, 1]) {
    Fr.box(0, sy * 1.06 - 0.2, 0.27, 0.64, 0.4, 0.4, { front: housing, all: side, top: S.S('K') })
    for (const sx of [-1, 1]) Fr.box(sx * 0.37, sy * 1.06 - 0.12, 0.27, 0.06, 0.24, 0.24, { all: S.S('y'), front: S.S('Y') })
  }
  // the yoke rods, housing to housing, clear of the slot
  for (const sx of [-1, 1]) Fr.box(sx * 0.235, -0.86, 0.11, 0.06, 1.72, 0.06, { all: S.S('w') })
  // 'printk' on the lower housing's face
  const pk = S.scr(0.5, 0.2, 0.5 / 6, 0.2, (s) => s.put(0, 0, 'printk', 'W', 'g'))
  Fr.plate(pk, 0, -1.06, 0.475, 0.5, 0.2)
  // the plate under the band, its top a hand under the lower rail
  const PW = 0.75
  const PH = 0.78
  const y1 = CY - H / 2 - 0.16
  const plate = S.scr(PW * 6.06, PH, 0.13, 0.26, (s) => {
    s.fill(' ', 'W', 'b')
    s.center(0, 'KERNEL RING BUFFER', 'W', 'b')
    s.center(1, 'printk writes · dmesg reads', 'C', 'b')
    s.fill('─', 'B', 'b', 0, 2, s.cols, 1)
  })
  cylWall(S.G, CX, CZ, 6.06, y1 - PH, y1, 12, plate, { a0: -0.3 - PW / 2, a1: -0.3 + PW / 2 })
}
